/**
 * Część 3D aplikacji: świat, sesja VR, uruchamianie scen i pomiary.
 * Ten moduł wczytuje się w tle, kiedy ekran startowy jest już widoczny.
 */
import { Vector3, VisibilityState, World } from '@iwsdk/core';
import projectOptions from 'virtual:iwsdk-project';
import { FADE_SECONDS, FOVEATION, PREFERRED_FRAME_RATES } from '../config';
import { DebugPanel } from '../debug/debug-panel';
import type { Diagnostics } from '../debug/diagnostics';
import { FrameStats, formatFps, type FrameSummary } from '../debug/frame-stats';
import { AudioEngine } from '../engine/audio';
import { Fade } from '../engine/fade';
import { installFrameLoop } from '../engine/frame-loop';
import { Hands } from '../engine/hands';
import { readHeadPose } from '../engine/head-pose';
import { loadPanelFonts } from '../engine/text-panel';
import type { LaunchParams, SceneId } from '../params';
import { createScene } from '../scenes/factory';
import type { GameScene, SceneContext } from '../scenes/scene';
import { AbortControl } from './abort-control';

/** Wynik pomiaru po zakończeniu sceny. */
export interface SceneReport {
  scene: SceneId;
  seconds: number;
  frames: FrameSummary;
  /** Częstotliwość odświeżania sesji w Hz; 0, gdy scena szła bez gogli. */
  refreshRate: number;
  /** Największa liczba wywołań rysowania i trójkątów w jednej klatce (oba oczy razem). */
  maxDrawCalls: number;
  maxTriangles: number;
  /** Wysokość oczu gracza nad podłogą w metrach. */
  eyeHeight: number;
  /** Ostatni opis stanu podany przez scenę. */
  note: string;
}

/**
 * Tyle klatek aplikacja czeka na świeże położenie głowy, zanim ustawi względem niego scenę.
 * W pierwszych klatkach sesji gogle potrafią jeszcze nie podawać położenia.
 */
const HEAD_SETTLE_FRAMES = 4;
/**
 * Scena staje wokół gracza dopiero wtedy, gdy jego głowa jest spokojna: przez tyle sekund
 * nie odsunęła się dalej niż o podaną odległość. Ktoś, kto właśnie siada, nie zostanie obok
 * fotela. Po upływie limitu scena staje mimo ruchu.
 */
const HEAD_STILL_SECONDS = 0.6;
const HEAD_STILL_RADIUS = 0.04;
const HEAD_WAIT_LIMIT_SECONDS = 5;

/** Oczekujące ustawienie sceny względem głowy gracza. */
interface PendingPlacement {
  /** Klatki pozostałe do pierwszego wiarygodnego odczytu głowy. */
  frames: number;
  /** Czy czekać, aż głowa będzie spokojna (start sceny przy wygaszonym obrazie). */
  waitForStillHead: boolean;
  /** Położenie głowy, od którego liczy się spokój. */
  anchor: Vector3 | null;
  stillSeconds: number;
  waitedSeconds: number;
}

export interface AppEvents {
  onSessionStarted(): void;
  /** Sesja VR albo podgląd dobiegły końca. */
  onSessionEnded(report: SceneReport | null): void;
  /** Gogle odmówiły uruchomienia sesji VR. */
  onEnterFailed(): void;
}

export class App {
  private readonly audio = new AudioEngine();
  private readonly hands: Hands;
  private readonly fade: Fade;
  private readonly abort: AbortControl;
  private readonly debugPanel: DebugPanel | null;
  private readonly sceneStats = new FrameStats();
  private readonly context: SceneContext;

  private scene: GameScene | null = null;
  private sceneRunning = false;
  private sceneSeconds = 0;
  private maxDrawCalls = 0;
  private maxTriangles = 0;
  private eyeHeight = 0;
  private refreshRate = 0;
  private sceneNote = '';
  private placement: PendingPlacement | null = null;
  private afterPlacement: (() => void) | null = null;
  private watchedSpace: XRReferenceSpace | null = null;
  /** Rośnie przy każdym starcie i końcu sceny; unieważnia spóźnione kroki asynchroniczne. */
  private runToken = 0;
  private pendingScene: SceneId = 'test';
  private previewing = false;

  private lastFrameTime = performance.now();
  private secondFrames = 0;
  private secondMs = 0;
  private currentFps = 0;
  private frameRateNote = '';

  static async create(
    container: HTMLElement,
    params: LaunchParams,
    diagnostics: Diagnostics,
    events: AppEvents,
  ): Promise<App> {
    const [world] = await Promise.all([World.create(container, projectOptions), loadPanelFonts()]);
    return new App(world, params, diagnostics, events);
  }

  private constructor(
    private readonly world: World,
    private readonly params: LaunchParams,
    private readonly diagnostics: Diagnostics,
    private readonly events: AppEvents,
  ) {
    this.hands = new Hands(world);
    this.fade = new Fade(world);
    this.debugPanel = diagnostics.enabled ? new DebugPanel(world, diagnostics) : null;
    this.abort = new AbortControl(
      world,
      this.hands,
      () => this.leave(),
      () => this.confirm(),
    );
    this.context = {
      world,
      audio: this.audio,
      hands: this.hands,
      params,
      diagnostics,
      confirm: () => this.confirm(),
      exit: () => this.leave(),
      head: () => readHeadPose(world.camera),
      transition: (change) => this.transition(change),
    };

    world.renderer.xr.setFoveation(FOVEATION);
    world.renderer.xr.addEventListener('sessionstart', () => this.onSessionStart());
    world.renderer.xr.addEventListener('sessionend', () => this.onSessionEnd());
    world.visibilityState.subscribe((state) => {
      // Zdjęte gogle albo menu systemowe: dźwięk czeka razem ze sceną.
      const immersive = state !== VisibilityState.NonImmersive;
      this.audio.setPaused(immersive && state !== VisibilityState.Visible);
    });

    installFrameLoop(world).add((delta) => this.onFrame(delta));
  }

  /** Wejście do VR. Musi być wywołane w obsłudze kliknięcia. */
  enterVr(scene: SceneId): void {
    if (this.previewing) {
      this.stopPreview();
    }
    this.pendingScene = scene;
    this.audio.unlock();
    this.fade.set(1);
    this.world.launchXR();

    // Zestaw zgłasza odmowę tylko w konsoli, więc wynik żądania sprawdzamy sami.
    const watch = window.setInterval(() => {
      if (this.world.sessionRequestPending) {
        return;
      }
      window.clearInterval(watch);
      if (!this.world.renderer.xr.isPresenting) {
        this.fade.set(0);
        this.events.onEnterFailed();
      }
    }, 150);
  }

  /** Podgląd sceny na zwykłym ekranie, bez gogli (tylko diagnostyka). */
  startPreview(scene: SceneId): void {
    if (this.world.renderer.xr.isPresenting || this.previewing) {
      return;
    }
    this.previewing = true;
    this.audio.unlock();
    this.debugPanel?.setVisible(true);
    this.events.onSessionStarted();
    void this.runScene(scene);
  }

  stopPreview(): void {
    if (!this.previewing) {
      return;
    }
    this.previewing = false;
    this.finishSession();
  }

  private onSessionStart(): void {
    this.configureFrameRate();
    this.debugPanel?.setVisible(true);
    this.events.onSessionStarted();
    void this.runScene(this.pendingScene);
  }

  private onSessionEnd(): void {
    this.finishSession();
  }

  private finishSession(): void {
    const report = this.endScene();
    this.watchedSpace?.removeEventListener('reset', this.onSpaceReset);
    this.watchedSpace = null;
    this.abort.close();
    this.audio.stopAll();
    this.debugPanel?.setVisible(false);
    this.fade.set(0);
    this.frameRateNote = '';
    this.events.onSessionEnded(report);
  }

  /** Wyjście na ekran startowy: koniec sesji VR albo podglądu. */
  private leave(): void {
    if (this.previewing) {
      this.stopPreview();
    } else {
      this.world.exitXR();
    }
  }

  private confirm(): void {
    this.audio.click();
    this.hands.pulseActive(0.5, 30);
  }

  private async runScene(id: SceneId): Promise<void> {
    this.endScene();
    const token = this.runToken;
    this.fade.set(1);

    const scene = createScene(id, this.context);
    this.scene = scene;
    await scene.load();
    if (token !== this.runToken) {
      return;
    }
    // Scena staje wokół gracza tam, gdzie on naprawdę siedzi albo stoi.
    await this.requestPlacement();
    if (token !== this.runToken) {
      return;
    }

    this.sceneStats.reset();
    this.sceneSeconds = 0;
    this.maxDrawCalls = 0;
    this.maxTriangles = 0;
    this.sceneNote = '';
    this.sceneRunning = true;
    await this.fade.to(0, FADE_SECONDS);
    if (token !== this.runToken) {
      return;
    }
    scene.begin();
  }

  /** Kończy bieżącą scenę i zwraca jej pomiar płynności. */
  private endScene(): SceneReport | null {
    this.runToken += 1;
    const scene = this.scene;
    if (!scene) {
      return null;
    }
    const report: SceneReport | null = this.sceneRunning
      ? {
          scene: scene.id,
          seconds: this.sceneSeconds,
          frames: this.sceneStats.summary(),
          refreshRate: this.refreshRate,
          maxDrawCalls: this.maxDrawCalls,
          maxTriangles: this.maxTriangles,
          eyeHeight: this.eyeHeight,
          note: this.sceneNote,
        }
      : null;
    this.scene = null;
    this.sceneRunning = false;
    this.placement = null;
    this.afterPlacement = null;
    scene.dispose();
    return report;
  }

  /** Zmiana przez wygaszenie: ściemnienie, `change`, rozjaśnienie. */
  private async transition(change: () => void): Promise<void> {
    const token = this.runToken;
    await this.fade.to(1, FADE_SECONDS);
    if (token !== this.runToken) {
      return;
    }
    change();
    await this.fade.to(0, FADE_SECONDS);
  }

  /**
   * Ustawi scenę i panel diagnostyczny względem głowy gracza, gdy tylko głowa będzie spokojna.
   * Obraz jest w tym czasie wygaszony.
   */
  private requestPlacement(): Promise<void> {
    this.placement = newPlacement(true);
    return new Promise((resolve) => {
      const earlier = this.afterPlacement;
      this.afterPlacement = () => {
        earlier?.();
        resolve();
      };
    });
  }

  private placeScene(): void {
    const head = readHeadPose(this.world.camera);
    this.scene?.place(head);
    this.debugPanel?.place(head, this.scene?.debugPanelAngle);
    this.watchReferenceSpace();
  }

  /**
   * Wyśrodkowanie widoku w goglach przesuwa początek układu odniesienia pod gracza.
   * Scena ustawiona względem poprzedniego położenia głowy musi wtedy stanąć na nowo.
   */
  private watchReferenceSpace(): void {
    const space = this.world.renderer.xr.getReferenceSpace();
    if (!space || space === this.watchedSpace) {
      return;
    }
    this.watchedSpace?.removeEventListener('reset', this.onSpaceReset);
    space.addEventListener('reset', this.onSpaceReset);
    this.watchedSpace = space;
  }

  private readonly onSpaceReset = (): void => {
    // Scena jest wtedy widoczna, więc staje na nowo od razu, bez czekania na spokojną głowę.
    if (this.scene && !this.placement) {
      this.placement = newPlacement(false);
    }
  };

  /** Krok oczekującego ustawienia sceny; po ustawieniu budzi tego, kto na nie czekał. */
  private stepPlacement(deltaSeconds: number): void {
    const placement = this.placement;
    if (!placement) {
      return;
    }
    if (placement.frames > 0) {
      placement.frames -= 1;
      return;
    }
    if (placement.waitForStillHead && !this.headIsStill(placement, deltaSeconds)) {
      return;
    }
    this.placement = null;
    this.placeScene();
    const done = this.afterPlacement;
    this.afterPlacement = null;
    done?.();
  }

  private headIsStill(placement: PendingPlacement, deltaSeconds: number): boolean {
    const position = readHeadPose(this.world.camera).position;
    if (!placement.anchor) {
      placement.anchor = position;
      return false;
    }
    placement.waitedSeconds += deltaSeconds;
    if (position.distanceTo(placement.anchor) > HEAD_STILL_RADIUS) {
      placement.anchor = position;
      placement.stillSeconds = 0;
    } else {
      placement.stillSeconds += deltaSeconds;
    }
    return (
      placement.stillSeconds >= HEAD_STILL_SECONDS ||
      placement.waitedSeconds >= HEAD_WAIT_LIMIT_SECONDS
    );
  }

  private onFrame(deltaSeconds: number): void {
    const now = performance.now();
    const frameMs = now - this.lastFrameTime;
    this.lastFrameTime = now;

    const state = this.world.visibilityState.value;
    const active =
      state === VisibilityState.Visible ||
      (this.previewing && state === VisibilityState.NonImmersive);

    this.hands.update();
    this.fade.update(deltaSeconds);

    if (active) {
      this.stepPlacement(deltaSeconds);
      if (this.sceneRunning) {
        this.sceneStats.add(frameMs);
        this.sceneSeconds += deltaSeconds;
        // Licznik obejmuje poprzednią klatkę w całości: w goglach oba oczy razem.
        const info = this.world.renderer.info.render;
        this.maxDrawCalls = Math.max(this.maxDrawCalls, info.calls);
        this.maxTriangles = Math.max(this.maxTriangles, info.triangles);
      }
      this.scene?.update(deltaSeconds);
      this.abort.update(deltaSeconds);
    }

    this.everySecond(frameMs);
    if (this.diagnostics.enabled) {
      this.debugPanel?.update(deltaSeconds);
    }
  }

  /**
   * Ustawia docelową częstotliwość odświeżania sesji jawnie, zamiast polegać na
   * wartości domyślnej przeglądarki (04_WYMAGANIA_TECHNICZNE.md).
   */
  private configureFrameRate(): void {
    const session = this.world.renderer.xr.getSession();
    if (!session) {
      return;
    }
    const supported = Array.from(session.supportedFrameRates ?? []).map(Math.round);
    const wanted = this.params.hz
      ? [this.params.hz, ...PREFERRED_FRAME_RATES]
      : PREFERRED_FRAME_RATES;
    const target = wanted.find((rate) => supported.includes(rate)) ?? null;

    const available = supported.length > 0 ? supported.join(', ') : 'brak listy';
    this.frameRateNote = `cel ${target ?? '–'} Hz · dostępne: ${available}`;
    if (target !== null && typeof session.updateTargetFrameRate === 'function') {
      session.updateTargetFrameRate(target).catch((error: unknown) => {
        console.warn('Gogle nie przyjęły częstotliwości odświeżania', target, error);
      });
    }
  }

  /** Raz na sekundę zapisuje stan do podsumowania sceny i odświeża wiersze diagnostyczne. */
  private everySecond(frameMs: number): void {
    this.secondFrames += 1;
    this.secondMs += frameMs;
    if (this.secondMs < 1000) {
      return;
    }
    this.currentFps = (this.secondFrames * 1000) / this.secondMs;
    this.secondFrames = 0;
    this.secondMs = 0;

    const { diagnostics, world } = this;
    const session = world.renderer.xr.getSession();
    if (this.scene && this.sceneRunning) {
      this.eyeHeight = readHeadPose(world.camera).position.y;
      this.refreshRate = session?.frameRate ? Math.round(session.frameRate) : 0;
      this.sceneNote = this.scene.describe();
    }
    if (!diagnostics.enabled) {
      return;
    }

    const summary = this.sceneStats.summary();
    const info = world.renderer.info.render;

    diagnostics.set(
      'klatki',
      `kl./s: teraz ${formatFps(this.currentFps)} · średnio ${formatFps(summary.averageFps)} · ` +
        `1% najgorszych ${formatFps(summary.onePercentLowFps)}`,
    );
    diagnostics.set(
      'odswiezanie',
      session
        ? `odświeżanie: ${session.frameRate ? Math.round(session.frameRate) : '?'} Hz · ${this.frameRateNote}`
        : '',
    );
    diagnostics.set(
      'rysowanie',
      `wywołania rysowania: ${info.calls} · trójkąty: ${info.triangles.toLocaleString('pl')}`,
    );
    diagnostics.set(
      'etap',
      this.scene ? `scena: ${this.scene.id} · etap: ${this.scene.stageName}` : 'scena: brak',
    );
    diagnostics.set('scena', this.scene ? this.sceneNote : '');
    if (session) {
      const controller = this.hands.right.profile || this.hands.left.profile || 'brak albo dłonie';
      diagnostics.set(
        'gracz',
        `oczy: ${this.eyeHeight.toFixed(2).replace('.', ',')} m nad podłogą · kontroler: ${controller}`,
      );
    } else {
      diagnostics.set('gracz', '');
    }
  }
}

function newPlacement(waitForStillHead: boolean): PendingPlacement {
  return {
    frames: HEAD_SETTLE_FRAMES,
    waitForStillHead,
    anchor: null,
    stillSeconds: 0,
    waitedSeconds: 0,
  };
}
