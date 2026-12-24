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
import { loadPanelFonts } from '../engine/text-panel';
import type { LaunchParams, SceneId } from '../params';
import { createScene } from '../scenes/factory';
import type { GameScene, SceneContext } from '../scenes/scene';
import { AbortControl } from './abort-control';

/** Wynik pomiaru płynności po zakończeniu sceny. */
export interface SceneReport {
  scene: SceneId;
  seconds: number;
  frames: FrameSummary;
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
  private readonly headPosition = new Vector3();

  private scene: GameScene | null = null;
  private sceneRunning = false;
  private sceneSeconds = 0;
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

    this.sceneStats.reset();
    this.sceneSeconds = 0;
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
      ? { scene: scene.id, seconds: this.sceneSeconds, frames: this.sceneStats.summary() }
      : null;
    this.scene = null;
    this.sceneRunning = false;
    scene.dispose();
    return report;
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
      if (this.sceneRunning) {
        this.sceneStats.add(frameMs);
        this.sceneSeconds += deltaSeconds;
      }
      this.scene?.update(deltaSeconds);
      this.abort.update(deltaSeconds);
    }

    if (this.diagnostics.enabled) {
      this.updateDiagnostics(frameMs);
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

  /** Raz na sekundę odświeża wiersze nakładki diagnostycznej. */
  private updateDiagnostics(frameMs: number): void {
    this.secondFrames += 1;
    this.secondMs += frameMs;
    if (this.secondMs < 1000) {
      return;
    }
    this.currentFps = (this.secondFrames * 1000) / this.secondMs;
    this.secondFrames = 0;
    this.secondMs = 0;

    const { diagnostics, world } = this;
    const summary = this.sceneStats.summary();
    const info = world.renderer.info.render;
    const session = world.renderer.xr.getSession();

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
    if (session) {
      world.camera.getWorldPosition(this.headPosition);
      const controller = this.hands.right.profile || this.hands.left.profile || 'brak albo dłonie';
      diagnostics.set(
        'gracz',
        `oczy: ${this.headPosition.y.toFixed(2).replace('.', ',')} m nad podłogą · kontroler: ${controller}`,
      );
    } else {
      diagnostics.set('gracz', '');
    }
  }
}
