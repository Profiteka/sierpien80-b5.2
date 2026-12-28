/**
 * Część 3D aplikacji: świat, sesja VR, uruchamianie scen i pomiary.
 * Ten moduł wczytuje się w tle, kiedy ekran startowy jest już widoczny.
 */
import { Vector3, VisibilityState, World } from '@iwsdk/core';
import projectOptions from 'virtual:iwsdk-project';
import { FADE_SECONDS, FOVEATION, PREFERRED_FRAME_RATES, TEST_BUILD } from '../config';
import { DebugPanel } from '../debug/debug-panel';
import type { Diagnostics } from '../debug/diagnostics';
import { FrameStats, formatFps, type FrameSummary } from '../debug/frame-stats';
import type { RefreshInfo } from '../debug/refresh';
import { AudioEngine } from '../engine/audio';
import { Fade } from '../engine/fade';
import { installFrameLoop } from '../engine/frame-loop';
import { Hands, type Hand } from '../engine/hands';
import { readHeadPose, type HeadPose } from '../engine/head-pose';
import { loadPanelFonts } from '../engine/text-panel';
import type { LaunchParams, SceneId } from '../params';
import { isSceneAvailable } from '../scenes/catalog';
import { createScene } from '../scenes/factory';
import type { GameScene, Placement, SceneContext } from '../scenes/scene';
import { AbortControl } from './abort-control';
import { ReadyPrompt } from './ready-prompt';

/** Wynik pomiaru po zakończeniu sceny. */
export interface SceneReport {
  scene: SceneId;
  seconds: number;
  frames: FrameSummary;
  /** Częstotliwość odświeżania pod koniec sceny i to, skąd ją znamy. */
  refresh: RefreshInfo;
  /** Częstotliwość, z której aplikacja zeszła w trakcie sceny, w Hz; 0, gdy nie zmieniała. */
  loweredFrom: number;
  /** Czy scena kończyła z obniżoną rozdzielczością na brzegach obrazu (odciążenie karty graficznej). */
  edgeRelief: boolean;
  /** Największa liczba wywołań rysowania i trójkątów w jednej klatce (oba oczy razem). */
  maxDrawCalls: number;
  maxTriangles: number;
  /** Wysokość oczu gracza nad podłogą w metrach. */
  eyeHeight: number;
  /** Etap, na którym scena się skończyła. */
  stage: string;
  /** Ostatni opis stanu podany przez scenę. */
  note: string;
}

/** Kolejność scen w opowieści: po pierwszej idzie druga. */
const STORY_ORDER: readonly SceneId[] = ['scena1', 'scena2'];

/**
 * Tyle klatek aplikacja czeka na świeże położenie głowy, zanim ustawi względem niego scenę.
 * W pierwszych klatkach sesji gogle potrafią jeszcze nie podawać położenia.
 */
const HEAD_SETTLE_FRAMES = 4;
/**
 * Scena bez komunikatu startowego staje wokół gracza dopiero wtedy, gdy jego głowa jest
 * spokojna: przez tyle sekund nie odsunęła się dalej niż o podaną odległość. Po upływie
 * limitu scena staje mimo ruchu.
 */
const HEAD_STILL_SECONDS = 0.6;
const HEAD_STILL_RADIUS = 0.04;
const HEAD_WAIT_LIMIT_SECONDS = 5;

/**
 * Skok położenia głowy między dwiema klatkami: tak wygląda wyśrodkowanie widoku przyciskiem
 * Meta, gdy gogle nie zgłoszą go zdarzeniem. Żaden ruch głowy nie jest tak szybki.
 */
const JUMP = {
  /** Przesunięcie (m) i prędkość (m/s), które razem oznaczają skok. */
  distance: 0.08,
  speed: 5,
  /** Obrót (rad) i prędkość obrotu (rad/s), które razem oznaczają skok. */
  angle: (12 * Math.PI) / 180,
  turnRate: (1500 * Math.PI) / 180,
} as const;

/**
 * Wybór częstotliwości odświeżania w trakcie sceny (D-06 i D-40 w docs/DECYZJE.md):
 * aplikacja zostaje przy wyższej częstotliwości, dopóki gogle ją utrzymują, i schodzi
 * na niższą, gdy przez dwa okna z rzędu średnia jest wyraźnie za niska.
 *
 * Pojedyncze spóźnione klatki nie są powodem do zejścia: przy niższej częstotliwości
 * spóźniałyby się tak samo, a średnia nie miałaby już zapasu nad wymaganymi 72 kl./s.
 */
const RATE_CHECK = {
  /** Pierwsze sekundy sceny nie liczą się do oceny. */
  warmupSeconds: 5,
  windowSeconds: 10,
  /**
   * Okno jest złe, gdy średnia spada poniżej tej części częstotliwości (80 z 90 kl./s),
   * czyli gdy spóźnia się więcej niż co ósma klatka.
   */
  minAverageShare: 8 / 9,
  badWindows: 2,
} as const;

/** Po tylu klatkach aplikacja na nowo ocenia częstotliwość odświeżania z czasów klatek. */
const REFRESH_PROBE_FRAMES = 300;

/** Oczekujące ustawienie sceny względem głowy gracza. */
interface PendingPlacement {
  /** Klatki pozostałe do pierwszego wiarygodnego odczytu głowy. */
  frames: number;
  /**
   * `prompt`: gracz potwierdza gotowość spustem; `still`: scena czeka na spokojną głowę;
   * `now`: scena już trwa i staje na nowo od razu.
   */
  mode: 'prompt' | 'still' | 'now';
  /** Położenie głowy, od którego liczy się spokój. */
  anchor: Vector3 | null;
  stillSeconds: number;
  waitedSeconds: number;
  /** Start sceny, który czeka na ustawienie; `null`, gdy scena już trwa. */
  resolve: ((placement: Placement) => void) | null;
}

export interface AppEvents {
  onSessionStarted(): void;
  /**
   * Scena skończyła się w trakcie sesji, bo gracz wybrał „Dalej” albo „Jeszcze raz”:
   * jej pomiar nie może przepaść razem z nią.
   */
  onSceneMeasured(report: SceneReport): void;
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
  private readonly prompt: ReadyPrompt;
  private readonly debugPanel: DebugPanel | null;
  private readonly sceneStats = new FrameStats();
  /** Czasy ostatnich klatek: z nich aplikacja ocenia częstotliwość odświeżania, gdy gogle jej nie podają. */
  private readonly refreshProbe = new FrameStats();
  private estimatedRate = 0;
  private readonly context: SceneContext;

  private scene: GameScene | null = null;
  private sceneRunning = false;
  private sceneSeconds = 0;
  private maxDrawCalls = 0;
  private maxTriangles = 0;
  private eyeHeight = 0;
  private refresh: RefreshInfo = { rate: 0, source: 'none', inHeadset: false };
  private sceneNote = '';
  private placement: PendingPlacement | null = null;
  /** Ostatnie ustawienie sceny: wraca przy „Jeszcze raz” i po wyśrodkowaniu widoku. */
  private lastPlacement: Placement | null = null;
  /** Głowa w poprzedniej klatce sceny, do wykrywania skoku położenia. */
  private previousHead: HeadPose | null = null;
  private watchedSpace: XRReferenceSpace | null = null;
  /** Rośnie przy każdym starcie i końcu sceny; unieważnia spóźnione kroki asynchroniczne. */
  private runToken = 0;
  private pendingScene: SceneId = 'test';
  /** Etap, od którego zaczyna tworzona właśnie scena (parametr ?skip=); `null` = od początku. */
  private startStage: string | null = null;
  private previewing = false;

  private lastFrameTime = performance.now();
  private wasActive = false;
  private secondFrames = 0;
  private secondMs = 0;
  private currentFps = 0;

  /** Częstotliwość, o którą aplikacja poprosiła gogle, i lista zgłoszona przez gogle (Hz). */
  private rateTarget: number | null = null;
  private supportedRates: number[] = [];
  /** Najwyższa częstotliwość, o jaką aplikacja prosi do zamknięcia strony; `null` = bez ograniczenia. */
  private rateCap: number | null = null;
  private loweredFrom = 0;
  /** Obniżenie rozdzielczości na brzegach obrazu; raz podniesione zostaje do zamknięcia strony. */
  private foveation: number = FOVEATION.normal;
  private rateWindow = { ms: 0, frames: 0, late: 0 };
  private badWindows = 0;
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
    this.prompt = new ReadyPrompt(world);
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
      showMeasure: params.debug || TEST_BUILD,
      confirm: () => this.confirm(),
      exit: () => this.leave(),
      head: () => readHeadPose(world.camera),
      startStage: () => this.startStage,
      transition: (change, seconds) => this.transition(change, seconds),
      restart: () => this.restart(),
      next: () => this.next(),
      measure: () => {
        const summary = this.sceneStats.summary();
        return {
          averageFps: summary.averageFps,
          onePercentLowFps: summary.onePercentLowFps,
          refresh: this.readRefresh(),
          maxDrawCalls: this.maxDrawCalls,
        };
      },
    };

    world.renderer.xr.setFoveation(this.foveation);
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
    void this.runScene(scene, { skip: this.params.skip });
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
    void this.runScene(this.pendingScene, { skip: this.params.skip });
  }

  private onSessionEnd(): void {
    this.finishSession();
  }

  private finishSession(): void {
    const report = this.endScene();
    this.watchedSpace?.removeEventListener('reset', this.onSpaceReset);
    this.watchedSpace = null;
    this.lastPlacement = null;
    this.abort.close();
    this.audio.stopAll();
    this.debugPanel?.setVisible(false);
    this.fade.set(0);
    this.frameRateNote = '';
    this.rateTarget = null;
    this.refreshProbe.reset();
    this.estimatedRate = 0;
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

  /** „Jeszcze raz”: ta sama scena od początku, w tym samym miejscu wokół gracza. */
  private restart(): void {
    const scene = this.scene;
    if (scene) {
      void this.runScene(scene.id, { keepPlacement: true });
    }
  }

  /** „Dalej”: następna scena opowieści albo ekran startowy, gdy jej nie ma. */
  private next(): void {
    const current = this.scene?.id;
    const following = current ? STORY_ORDER[STORY_ORDER.indexOf(current) + 1] : undefined;
    if (following && isSceneAvailable(following)) {
      void this.runScene(following);
    } else {
      this.leave();
    }
  }

  /**
   * Uruchamia scenę. `keepPlacement`: scena staje tam, gdzie stała poprzednia, bez pytania
   * gracza o gotowość. `skip`: etap, od którego scena zaczyna.
   */
  private async runScene(
    id: SceneId,
    options: { keepPlacement?: boolean; skip?: string | null } = {},
  ): Promise<void> {
    const kept = options.keepPlacement ? this.lastPlacement : null;
    const finished = this.endScene();
    if (finished) {
      this.events.onSceneMeasured(finished);
    }
    const token = this.runToken;
    this.fade.set(1);

    this.startStage = options.skip ?? null;
    const scene = createScene(id, this.context);
    this.scene = scene;
    await scene.load();
    if (token !== this.runToken) {
      return;
    }
    // Scena staje wokół gracza tam, gdzie on naprawdę siedzi albo stoi.
    // Scena, w której gracz stoi, staje po „Jeszcze raz” tam, gdzie on teraz patrzy.
    const again =
      kept && scene.restartFacing
        ? { head: readHeadPose(this.world.camera), hands: kept.hands }
        : kept;
    const placement = again ?? (await this.requestPlacement(scene));
    if (token !== this.runToken) {
      return;
    }
    this.lastPlacement = placement;
    this.applyPlacement(placement);

    this.sceneStats.reset();
    this.sceneSeconds = 0;
    this.maxDrawCalls = 0;
    this.maxTriangles = 0;
    this.sceneNote = '';
    this.loweredFrom = 0;
    this.resetRateWindow();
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
    this.placement = null;
    this.previousHead = null;
    this.prompt.hide();
    const scene = this.scene;
    if (!scene) {
      return null;
    }
    const report: SceneReport | null = this.sceneRunning
      ? {
          scene: scene.id,
          seconds: this.sceneSeconds,
          frames: this.sceneStats.summary(),
          refresh: this.refresh,
          loweredFrom: this.loweredFrom,
          edgeRelief: this.foveation > FOVEATION.normal,
          maxDrawCalls: this.maxDrawCalls,
          maxTriangles: this.maxTriangles,
          eyeHeight: this.eyeHeight,
          stage: scene.stageName,
          note: this.sceneNote,
        }
      : null;
    this.scene = null;
    this.sceneRunning = false;
    scene.dispose();
    return report;
  }

  /** Zmiana przez wygaszenie: ściemnienie, `change`, rozjaśnienie. */
  private async transition(change: () => void, seconds = FADE_SECONDS): Promise<void> {
    const token = this.runToken;
    await this.fade.to(1, seconds);
    if (token !== this.runToken) {
      return;
    }
    change();
    await this.fade.to(0, seconds);
  }

  /**
   * Czeka na ustawienie sceny wokół gracza przy wygaszonym obrazie. Scena z komunikatem
   * startowym staje w chwili, w której gracz naciśnie spust; pozostałe, gdy głowa jest spokojna.
   */
  private requestPlacement(scene: GameScene): Promise<Placement> {
    const withPrompt = scene.readyPrompt !== undefined && this.world.renderer.xr.isPresenting;
    return new Promise((resolve) => {
      this.placement = newPlacement(withPrompt ? 'prompt' : 'still', resolve);
    });
  }

  private applyPlacement(placement: Placement): void {
    this.scene?.place(placement);
    this.debugPanel?.place(placement.head, this.scene?.debugPanelAngle);
    this.previousHead = null;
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
    this.placeAgain();
  };

  /** Scena, która już trwa, staje na nowo wokół gracza: od razu, bez komunikatu. */
  private placeAgain(): void {
    if (this.scene && this.sceneRunning && !this.placement) {
      this.placement = newPlacement('now', null);
    }
  }

  /** Krok oczekującego ustawienia sceny; po ustawieniu budzi start sceny, który na nie czekał. */
  private stepPlacement(deltaSeconds: number): void {
    const pending = this.placement;
    if (!pending) {
      return;
    }
    if (pending.frames > 0) {
      pending.frames -= 1;
      return;
    }
    const head = readHeadPose(this.world.camera);
    let hands: Placement['hands'] = null;

    if (pending.mode === 'still') {
      if (!this.headIsStill(pending, head, deltaSeconds)) {
        return;
      }
    } else if (pending.mode === 'prompt') {
      const texts = this.scene?.readyPrompt;
      if (texts && !this.prompt.shown) {
        this.prompt.show(texts, head);
        return;
      }
      const state = texts ? this.prompt.update(deltaSeconds, this.hands, head) : 'timeout';
      if (state === 'waiting') {
        return;
      }
      if (state === 'confirmed') {
        hands = this.handsAround(head);
        this.confirm();
      }
      this.prompt.hide();
    }

    this.placement = null;
    if (pending.resolve) {
      pending.resolve({ head, hands });
      return;
    }
    // Scena już trwa: dopasowanie do dłoni z chwili potwierdzenia zostaje.
    this.lastPlacement = { head, hands: this.lastPlacement?.hands ?? null };
    this.applyPlacement({ head, hands: null });
  }

  /** Punkty chwytu dłoni w układzie ustawienia: początek pod głową, −Z w kierunku patrzenia. */
  private handsAround(head: HeadPose): Placement['hands'] {
    const cosine = Math.cos(head.yaw);
    const sine = Math.sin(head.yaw);
    const local = (hand: Hand): Vector3 | null => {
      if (!hand.connected) {
        return null;
      }
      const dx = hand.position.x - head.position.x;
      const dz = hand.position.z - head.position.z;
      return new Vector3(dx * cosine - dz * sine, hand.position.y, dx * sine + dz * cosine);
    };
    return { left: local(this.hands.left), right: local(this.hands.right) };
  }

  private headIsStill(placement: PendingPlacement, head: HeadPose, deltaSeconds: number): boolean {
    if (!placement.anchor) {
      placement.anchor = head.position;
      return false;
    }
    placement.waitedSeconds += deltaSeconds;
    if (head.position.distanceTo(placement.anchor) > HEAD_STILL_RADIUS) {
      placement.anchor = head.position;
      placement.stillSeconds = 0;
    } else {
      placement.stillSeconds += deltaSeconds;
    }
    return (
      placement.stillSeconds >= HEAD_STILL_SECONDS ||
      placement.waitedSeconds >= HEAD_WAIT_LIMIT_SECONDS
    );
  }

  /**
   * Wykrywa skok położenia głowy między dwiema klatkami i ustawia wtedy scenę na nowo.
   * Uzupełnia zdarzenie `reset` układu odniesienia, na wypadek gdyby gogle go nie zgłosiły.
   */
  private watchForJump(deltaSeconds: number): void {
    const head = readHeadPose(this.world.camera);
    const previous = this.previousHead;
    this.previousHead = head;
    if (!previous || this.placement) {
      return;
    }
    const seconds = Math.max(deltaSeconds, 1 / 240);
    const moved = head.position.distanceTo(previous.position);
    const turned = Math.abs(wrapAngle(head.yaw - previous.yaw));
    const jumped =
      (moved > JUMP.distance && moved / seconds > JUMP.speed) ||
      (turned > JUMP.angle && turned / seconds > JUMP.turnRate);
    if (jumped) {
      this.placeAgain();
    }
  }

  private onFrame(deltaSeconds: number): void {
    const now = performance.now();
    const frameMs = now - this.lastFrameTime;
    this.lastFrameTime = now;

    const state = this.world.visibilityState.value;
    const active =
      state === VisibilityState.Visible ||
      (this.previewing && state === VisibilityState.NonImmersive);
    // Pierwsza klatka po przerwie (zdjęte gogle, menu systemowe) obejmuje całą przerwę:
    // nie trafia do pomiaru ani do wykrywania skoku głowy.
    const steady = active && this.wasActive;
    this.wasActive = active;

    this.hands.update();
    this.fade.update(deltaSeconds);

    if (active) {
      this.stepPlacement(deltaSeconds);
      if (this.sceneRunning) {
        if (steady) {
          this.sceneStats.add(frameMs);
          this.refreshProbe.add(frameMs);
          this.watchFrameRate(frameMs);
          this.watchForJump(deltaSeconds);
        } else {
          this.previousHead = null;
        }
        this.sceneSeconds += deltaSeconds;
        // Licznik obejmuje poprzednią klatkę w całości: w goglach oba oczy razem.
        const info = this.world.renderer.info.render;
        this.maxDrawCalls = Math.max(this.maxDrawCalls, info.calls);
        this.maxTriangles = Math.max(this.maxTriangles, info.triangles);
        // Scena, która jeszcze czeka na ustawienie wokół gracza, stoi: naciśnięcie spustu
        // przy komunikacie gotowości nie może chwycić dźwigni ani ruszyć czasu sceny.
        this.scene?.update(deltaSeconds);
      }
      this.abort.update(deltaSeconds);
    }

    this.everySecond(frameMs);
    if (this.diagnostics.enabled) {
      this.debugPanel?.update(deltaSeconds);
    }
  }

  /** Częstotliwość odświeżania podana przez gogle, w Hz; 0, gdy jej nie podają albo sesji nie ma. */
  private sessionRate(): number {
    const rate = this.world.renderer.xr.getSession()?.frameRate;
    return rate ? Math.round(rate) : 0;
  }

  /**
   * Częstotliwość odświeżania do wierszy pomiaru. Gdy gogle jej nie podają, aplikacja
   * ocenia ją z czasów ostatnich klatek.
   */
  private readRefresh(): RefreshInfo {
    if (!this.world.renderer.xr.getSession()) {
      return { rate: 0, source: 'none', inHeadset: false };
    }
    const reported = this.sessionRate();
    if (reported > 0) {
      return { rate: reported, source: 'reported', inHeadset: true };
    }
    return this.estimatedRate > 0
      ? { rate: this.estimatedRate, source: 'estimated', inHeadset: true }
      : { rate: 0, source: 'none', inHeadset: true };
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
    this.supportedRates = Array.from(session.supportedFrameRates ?? []).map(Math.round);
    const cap = this.rateCap;
    const preferred = PREFERRED_FRAME_RATES.filter((rate) => cap === null || rate <= cap);
    const wanted = this.params.hz ? [this.params.hz, ...preferred] : preferred;
    this.rateTarget = wanted.find((rate) => this.supportedRates.includes(rate)) ?? null;
    this.describeFrameRate(cap === null ? '' : 'obniżone wcześniej w tej wizycie');
    this.requestFrameRate();
  }

  private requestFrameRate(): void {
    const session = this.world.renderer.xr.getSession();
    const target = this.rateTarget;
    if (session && target !== null && typeof session.updateTargetFrameRate === 'function') {
      session.updateTargetFrameRate(target).catch((error: unknown) => {
        console.warn('Gogle nie przyjęły częstotliwości odświeżania', target, error);
      });
    }
  }

  private describeFrameRate(reason: string): void {
    const available =
      this.supportedRates.length > 0 ? this.supportedRates.join(', ') : 'brak listy';
    const why = reason ? ` (${reason})` : '';
    this.frameRateNote = `cel ${this.rateTarget ?? '–'} Hz${why} · dostępne: ${available}`;
  }

  private resetRateWindow(): void {
    this.rateWindow = { ms: 0, frames: 0, late: 0 };
    this.badWindows = 0;
  }

  /**
   * Ocena płynności w oknach czasu. Dwa złe okna z rzędu przełączają sesję na niższą
   * częstotliwość z listy; zostaje ona do zamknięcia strony. Gdy niższej już nie ma,
   * aplikacja obniża rozdzielczość na brzegach obrazu. Parametr ?hz= wyłącza ocenę.
   */
  private watchFrameRate(frameMs: number): void {
    const rate = this.rateTarget;
    if (rate === null || this.params.hz || this.sceneSeconds < RATE_CHECK.warmupSeconds) {
      return;
    }
    const lower = PREFERRED_FRAME_RATES.find(
      (candidate) => candidate < rate && this.supportedRates.includes(candidate),
    );
    if (lower === undefined && this.foveation >= FOVEATION.relief) {
      return;
    }
    const window = this.rateWindow;
    window.ms += frameMs;
    window.frames += 1;
    if (frameMs > 1500 / rate) {
      window.late += 1;
    }
    if (window.ms < RATE_CHECK.windowSeconds * 1000) {
      return;
    }
    const average = (window.frames * 1000) / window.ms;
    const lateShare = window.late / window.frames;
    const bad = average < rate * RATE_CHECK.minAverageShare;
    const badWindows = bad ? this.badWindows + 1 : 0;
    this.resetRateWindow();
    this.badWindows = badWindows;
    if (badWindows < RATE_CHECK.badWindows) {
      return;
    }

    this.badWindows = 0;
    const share = (lateShare * 100).toFixed(1).replace('.', ',');
    const why = `średnio ${formatFps(average)} kl./s, spóźnione klatki ${share}%`;
    if (lower === undefined) {
      // Niższej częstotliwości już nie ma: karta graficzna dostaje mniej pikseli na brzegach.
      this.foveation = FOVEATION.relief;
      this.world.renderer.xr.setFoveation(this.foveation);
      this.describeFrameRate(`brzegi obrazu w niższej rozdzielczości: ${why}`);
      return;
    }
    this.loweredFrom = this.loweredFrom || rate;
    this.rateCap = lower;
    this.rateTarget = lower;
    this.describeFrameRate(`obniżone z ${rate} Hz: ${why}`);
    this.requestFrameRate();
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
      if (this.refreshProbe.summary().frames >= REFRESH_PROBE_FRAMES) {
        // Okno bez czytelnego rytmu (seria spóźnionych klatek) zostawia poprzednią ocenę.
        this.estimatedRate = this.refreshProbe.refreshEstimate() || this.estimatedRate;
        this.refreshProbe.reset();
      }
      this.refresh = this.readRefresh();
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
      session ? `odświeżanie: ${this.sessionRate() || '?'} Hz · ${this.frameRateNote}` : '',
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

function newPlacement(
  mode: PendingPlacement['mode'],
  resolve: PendingPlacement['resolve'],
): PendingPlacement {
  return {
    frames: HEAD_SETTLE_FRAMES,
    mode,
    anchor: null,
    stillSeconds: 0,
    waitedSeconds: 0,
    resolve,
  };
}

/** Kąt sprowadzony do zakresu od −π do π. */
function wrapAngle(angle: number): number {
  const turn = Math.PI * 2;
  return angle - turn * Math.round(angle / turn);
}
