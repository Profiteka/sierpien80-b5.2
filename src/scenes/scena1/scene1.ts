/**
 * Scena 1: kabina żurawia o świcie.
 *
 * Przebieg prowadzi automat stanów czytany z content/scena1.json: etapy S1-1 do S1-5,
 * przejścia po zdarzeniach albo po czasie, podpowiedź po bezczynności, powtórka polecenia
 * i pomoc sceny (03_SCENY.md). Ta klasa łączy automat z kabiną, żurawiem, ładunkiem,
 * sygnalistą i śladem strzałek, ludźmi, tłem dźwiękowym, lektorem i planszą.
 *
 * Obrót żurawia: kabina, pulpity, wysięgnik i hak stoją nieruchomo w układzie gracza,
 * a wokół osi żurawia obraca się otoczenie razem z niebem i światłem. Gracz widzi to samo,
 * co operator obracającego się żurawia, a jego kamera rusza się tylko wtedy, gdy rusza głową
 * (uzasadnienie w docs/DECYZJE.md).
 */
import {
  Group,
  Mesh,
  MeshLambertMaterial,
  type Entity,
  type Object3D,
  type Scene,
} from '@iwsdk/core';
import ui from '../../../content/interfejs.json';
import layoutJson from '../../../content/scena1-uklad.json';
import sceneJson from '../../../content/scena1.json';
import { SOUND_PATH } from '../../config';
import { formatFps } from '../../debug/frame-stats';
import { describeRefresh } from '../../debug/refresh';
import type { DirectedPlayback, Hum } from '../../engine/audio';
import { findBackdrop } from '../../engine/backdrop';
import { EndBoard } from '../../engine/end-board';
import { Narration, type NarrationStep } from '../../engine/narration';
import { UI_COLORS } from '../../engine/palette';
import { readableSize } from '../../engine/readability';
import { StageMachine, type HelpLevel } from '../../engine/stage-machine';
import { Subtitles } from '../../engine/subtitles';
import { fill } from '../../engine/template';
import { TextPanel, type TextBlock } from '../../engine/text-panel';
import type { SceneData, StageData } from '../../types/content';
import type { GameScene, Placement, SceneContext } from '../scene';
import { buildCabinGeometry } from './cabin';
import { CraneControls, type CraneFunction } from './controls';
import { Crane } from './crane';
import {
  AXIS_IN_CABIN,
  CABIN_FLOOR_HEIGHT,
  DEGREES,
  MOTION,
  SURROUNDINGS,
  yardPoint,
} from './layout';
import { CRANE_AT, Load, type Guidance } from './load';
import { People } from './people';
import { buildShipyardGeometry } from './shipyard';
import { Signaller } from './signaller';
import { Sky } from './sky';
import { Soundscape } from './soundscape';
import { GuideTrail } from './trail';

const data: SceneData = sceneJson;
const texts = ui.scena1;

/** Słońce nisko nad wodą, po prawej stronie kierunku na bramę (stopnie). */
const SUN_DIRECTION = 72;
const SUN_ELEVATION = 6.5;
const LIGHT_ELEVATION = 18;

/**
 * Miejsce na napisy i podpowiedzi w kabinie: nad progiem okna przedniego, poniżej linii
 * horyzontu i bramy, tuż nad oknem dolnym, przez które gracz patrzy na ładunek.
 * Napisy mają pierwszeństwo; podpowiedź wraca, gdy lektor skończy.
 */
const SLOT = { x: 0, y: 0.77, z: -1.2, width: 1.3, tilt: 0.22 } as const;
/**
 * Napisy i podpowiedzi mają litery czytelne z tej odległości (04_WYMAGANIA_TECHNICZNE.md:
 * z 1,5–2 m), choć gracz czyta je z ok. 1,25 m.
 */
const SLOT_READING_DISTANCE = 1.5;
const HINT_SIZE = readableSize(SLOT_READING_DISTANCE);
/** Potwierdzenie odłożenia sekcji staje nad napisami lektora, o tyle wyżej wzdłuż tablicy (m). */
const HINT_ABOVE_SUBTITLES = 0.34;
/**
 * Plansza końcowa wisi w kabinie tuż przed oknem przednim, ze środkiem nieco poniżej oczu
 * gracza. `distance`: odległość od fotela; `reading`: odległość, dla której dobrana jest
 * wielkość pisma (nieco większa od rzeczywistej); `belowEyes`: o ile środek planszy leży
 * poniżej oczu; `lowest`: najniższe położenie dolnej krawędzi przycisków, ponad pulpitami (m).
 */
const BOARD = { distance: 1.22, reading: 1.3, width: 1.13, belowEyes: 0.06, lowest: 0.36 } as const;

/** Czas ściemnienia i rozjaśnienia przy zmianie etapu (s), gdy dane etapu nie podają własnego. */
const STAGE_FADE_SECONDS = 0.4;
/** Po sprawdzeniu trzech dźwigni potwierdzenie zostaje tyle sekund, zanim etap się skończy. */
const LEARNED_SECONDS = 1.5;
/** Potwierdzenie odłożenia ładunku jest widoczne co najmniej tyle sekund, zanim etap się skończy. */
const PLACED_NOTE_SECONDS = 2.5;
/** O tyle metrów musi zmaleć droga ładunku do celu, żeby liczyło się to jako postęp. */
const PROGRESS_STEP = 0.5;

/** Kwestie, które są poleceniem dla gracza: lektor powtarza je, gdy gracz stoi w miejscu. */
const INSTRUCTION: Readonly<Record<string, string>> = { 'S1-2': 'L1-02', 'S1-3': 'L1-05' };
/** Syrena: długość, czas przed następną kwestią i żuraw, z którego dochodzi (indeks w danych układu). */
const SIREN = { seconds: 7, alone: 3.6, crane: 0 } as const;
/**
 * Etap S1-4 (03_SCENY.md: lektor L1-06, „po chwili” L1-07): tyle sekund gracz patrzy na
 * pochód przed pierwszą kwestią i między kwestiami. Przerwy są krótsze niż w pierwszych
 * wydaniach: w kabinie nie ma wtedy nic do zrobienia (docs/DECYZJE.md, D-81).
 */
const MARCH_PAUSES = { beforeFirst: 3, beforeLast: 12 } as const;
/**
 * Etap S1-4: żuraw stoi zwrócony w stronę drogi do bramy, żeby gracz widział pochód przez
 * okno przednie i dolne. Żuraw ustawia się tak przy wygaszonym obrazie, razem ze zmianą etapu.
 * Kierunek jest lekko w prawo od bramy: liny i hak nie zasłaniają wtedy placu przed bramą.
 */
const WATCH = { heading: 10 * DEGREES, reach: 36, hookHeight: MOTION.hook.max } as const;
/** Tyle sekund pochodu ma już być za ludźmi, gdy scena zaczyna od planszy (?skip=S1-5). */
const MARCH_BEFORE_BOARD = 35;
/**
 * Etap S1-3 (03_SCENY.md: „Odgłosy pracy cichną… Lektor L1-03”): odgłosy pracy cichną przez
 * `fade` sekund od początku etapu, a lektor odzywa się po `beforeLine` sekundach, żeby gracz
 * najpierw usłyszał, że stocznia milknie.
 */
const WORK_STOPS = { fade: 9, beforeLine: 3 } as const;
/**
 * Nagrania tłumu i ich głośność (content/scena1-uklad.json): pochód słychać tym głośniej,
 * im więcej ludzi idzie, a gwar zbierających się ludzi w etapie S1-3 jest cichszy od pochodu.
 */
const CROWD_SOUND = layoutJson.dzwieki;

/**
 * Sygnalista stoi na placu przy początku śladu strzałek, po lewej stronie sekcji wiszącej
 * nad miejscem startu: widać go przez okno dolne ponad sekcją (content/scena1-uklad.json).
 */
const SIGNALLER = layoutJson.prowadzenie.sygnalista;

/** Co ile sekund scena sprawdza, czy gracz nadal siedzi w fotelu. */
const SEAT_CHECK_SECONDS = 0.5;
/** Głowa dalej niż tyle metrów od fotela oznacza, że gracz się przesiadł. */
const SEAT_RADIUS = 0.5;
/** Po tylu sekundach poza fotelem kabina ustawia się na nowo pod graczem (przez wygaszenie). */
const RESEAT_AFTER_SECONDS = 4;

/** Odstęp między wibracjami dźwigni podczas ruchu żurawia (s). */
const RUMBLE_SECONDS = 0.09;

/** Która dźwignia wykonuje ruch z podpowiedzi i który tekst go opisuje. */
const GUIDES: Readonly<
  Record<Exclude<Guidance, 'none'>, { lever: CraneFunction | null; text: keyof typeof texts.pomoc }>
> = {
  'slew-right': { lever: 'slew', text: 'obrot_w_prawo' },
  'slew-left': { lever: 'slew', text: 'obrot_w_lewo' },
  'reach-out': { lever: 'reach', text: 'wysieg_od_siebie' },
  'reach-in': { lever: 'reach', text: 'wysieg_do_siebie' },
  lower: { lever: 'hook', text: 'hak_w_dol' },
  stop: { lever: null, text: 'stop' },
};

export class Scene1 implements GameScene {
  readonly id = 'scena1' as const;
  readonly readyPrompt = texts.gotowosc;
  /**
   * Panel diagnostyczny stoi w lewym tylnym rogu kabiny: nie zasłania widoku na plac,
   * bramę ani pochylnię w żadnym położeniu żurawia z drogi ładunku.
   */
  readonly debugPanelAngle = 120;

  /** Układ kabiny: wszystko, co stoi nieruchomo względem gracza. */
  private readonly cabin = new Group();
  /** Układ stoczni: otoczenie, niebo i światło słońca; obraca się wokół osi żurawia. */
  private readonly yard = new Group();
  private readonly root: Entity;
  /** Jeden materiał na wszystkie bryły: kolor w wierzchołkach, bez tekstur. */
  private readonly material = new MeshLambertMaterial({ vertexColors: true });
  private readonly controls: CraneControls;
  private readonly crane: Crane;
  private readonly cargo: Load;
  private readonly signaller: Signaller;
  private readonly trail: GuideTrail;
  private readonly people: People;
  private readonly sky: Sky;
  private readonly hint: TextPanel;
  private readonly subtitles: Subtitles;
  private readonly narration: Narration;
  private readonly machine: StageMachine;
  private readonly firstStage: string;
  private readonly world: Scene;
  private readonly previousFog: Scene['fog'];
  private readonly backdrop: Object3D | null;

  private board: EndBoard | null = null;
  private soundscape: Soundscape | null = null;
  private slewHum: Hum | null = null;
  private liftHum: Hum | null = null;
  private siren: DirectedPlayback | null = null;
  /** Treść tablicy podpowiedzi; pusty napis oznacza brak podpowiedzi. */
  private hintKey = '';
  private helpLevel: HelpLevel = 0;
  private usedLevers = 0;
  private learnedSeconds = 0;
  /** Jak długo gracz widział już potwierdzenie odłożenia ładunku (s). */
  private placedNoteSeconds = 0;
  private bestRemaining = Infinity;
  private rumble = 0;
  private seatCheck = 0;
  private awaySeconds = 0;
  private reseating = false;
  private disposed = false;

  constructor(private readonly context: SceneContext) {
    this.root = context.world.createTransformEntity(this.cabin);

    this.cabin.add(new Mesh(buildCabinGeometry(), this.material));
    this.controls = new CraneControls(this.material);
    this.crane = new Crane(this.material);
    this.cabin.add(this.controls.object, this.crane.object);

    this.sky = new Sky({
      sunDirection: SUN_DIRECTION,
      sunElevation: SUN_ELEVATION,
      lightElevation: LIGHT_ELEVATION,
    });
    const shipyard = new Mesh(
      buildShipyardGeometry({ sunDirection: SUN_DIRECTION }),
      this.material,
    );
    this.cargo = new Load(this.material);
    const post = yardPoint(SIGNALLER.kierunek, SIGNALLER.odleglosc);
    this.signaller = new Signaller(this.material, post.x, post.z);
    this.trail = new GuideTrail();
    this.people = new People();
    this.yard.position.set(AXIS_IN_CABIN.x, AXIS_IN_CABIN.y, AXIS_IN_CABIN.z);
    this.yard.add(
      shipyard,
      this.cargo.object,
      this.signaller.object,
      this.trail.object,
      this.people.object,
      this.sky.object,
    );
    this.cabin.add(this.yard, this.sky.ambient);

    this.hint = new TextPanel({
      width: SLOT.width,
      padding: 0.04,
      background: UI_COLORS.panel,
      radius: 0.02,
      anchor: 'bottom',
      pixelsPerMeter: 1400,
    });
    this.hint.object.visible = false;
    this.subtitles = new Subtitles(context.audio, {
      distance: SLOT_READING_DISTANCE,
      width: SLOT.width,
    });
    for (const panel of [this.hint.object, this.subtitles.object]) {
      panel.position.set(SLOT.x, SLOT.y, SLOT.z);
      panel.rotation.x = -SLOT.tilt;
      this.cabin.add(panel);
    }

    this.narration = new Narration(context.audio, this.subtitles, data.teksty, (line) => {
      this.machine.emit(`koniec_kwestii:${line}`);
    });
    this.machine = new StageMachine(data, {
      enter: (stage, previous, ready) => this.enterStage(stage, previous, ready),
      help: (level, stage) => this.onHelp(level, stage),
      assist: (_stage, done) => this.assist(done),
      special: (target) => this.onSpecial(target),
      canLeave: () => !this.narration.busy,
    });

    // Mgła i tło należą do całej sceny 3D: po zakończeniu sceny wracają do stanu sprzed niej.
    this.world = context.world.scene;
    this.previousFog = this.world.fog;
    this.world.fog = this.sky.fog;
    this.backdrop = findBackdrop(this.world);
    if (this.backdrop) {
      // Scena rysuje własne niebo; domyślne tło tylko zabierałoby czas karcie graficznej.
      this.backdrop.visible = false;
    }

    // Etap z adresu (?skip=) albo początkowy. Scena stoi gotowa, zanim obraz się rozjaśni.
    const skip = context.startStage();
    this.firstStage = skip && this.machine.has(skip) ? skip : data.etap_poczatkowy;
    this.arrange(this.firstStage, true);
  }

  get stageName(): string {
    return this.machine.name;
  }

  async load(): Promise<void> {
    // Nagrania i tło dźwiękowe powstają przy wygaszonym obrazie, zanim scena ruszy.
    const { audio } = this.context;
    const [murmur, steps] = await Promise.all([
      audio.loadSound(SOUND_PATH + CROWD_SOUND.gwar, true),
      audio.loadSound(SOUND_PATH + CROWD_SOUND.kroki, true),
      audio.preloadSpeech(Object.keys(data.teksty)),
    ]);
    if (!this.disposed) {
      this.soundscape = new Soundscape(audio, (bearing) => this.hear(bearing), { murmur, steps });
    }
  }

  place(placement: Placement): void {
    // Fotel staje pod głową gracza, a przód kabiny tam, gdzie gracz patrzy.
    const { head, hands } = placement;
    this.cabin.position.set(head.position.x, 0, head.position.z);
    this.cabin.rotation.y = head.yaw;
    this.controls.fit(head.position.y, hands);
    this.awaySeconds = 0;
    this.placeBoard();
  }

  begin(): void {
    this.slewHum = this.context.audio.createHum(62);
    this.liftHum = this.context.audio.createHum(88);
    this.tuneSound(this.firstStage, true);
    this.machine.start(this.firstStage);
  }

  update(deltaSeconds: number): void {
    const { hands } = this.context;
    this.controls.update(deltaSeconds, hands);
    this.crane.hookFloor = this.cargo.hookFloor(this.crane);
    this.crane.update(deltaSeconds, this.controls.input);
    // Żuraw obrócony w prawo to otoczenie obrócone w lewo wokół osi żurawia.
    this.yard.rotation.y = this.crane.heading;
    if (this.cargo.update(deltaSeconds, this.crane)) {
      this.onLanded();
    }
    this.signaller.update(deltaSeconds);
    // Ślad strzałek prowadzi, dopóki sekcja wisi na haku w etapach transportu.
    const stage = this.machine.current.id;
    const guided = this.cargo.state === 'hanging' && (stage === 'S1-2' || stage === 'S1-3');
    this.trail.show(guided);
    this.trail.update(deltaSeconds);
    this.people.update(deltaSeconds);
    if (stage === 'S1-4' || stage === 'S1-5') {
      const share = Math.min(1, this.people.marching / CROWD_SOUND.pelny_pochod);
      const level = CROWD_SOUND.pochod_od + (1 - CROWD_SOUND.pochod_od) * share;
      this.soundscape?.setCrowd(level, level);
    }
    this.soundscape?.duck(this.narration.speaking !== null);
    this.soundscape?.update(deltaSeconds);

    const activity = this.crane.activity;
    this.slewHum?.set(activity.slew, activity.slew);
    this.liftHum?.set(Math.max(activity.reach, activity.hook), activity.hook);
    this.rumble += deltaSeconds;
    if (this.rumble >= RUMBLE_SECONDS) {
      this.rumble = 0;
      this.controls.pulse(activity, RUMBLE_SECONDS * 1000 + 20);
    }

    this.narration.update(deltaSeconds);
    this.machine.update(deltaSeconds);
    this.watchStage(deltaSeconds);
    this.updateHint();
    this.aimSiren();
    this.watchSeat(deltaSeconds);
  }

  describe(): string {
    const eyes = CABIN_FLOOR_HEIGHT + this.context.head().position.y;
    const heading = Math.round(this.crane.heading / DEGREES);
    const loadNote =
      this.cargo.state === 'hanging'
        ? `wisi ${decimal(this.cargo.height)} m nad ziemią, do celu ${decimal(this.cargo.remaining(this.crane))} m`
        : this.cargo.state === 'placed'
          ? 'na podporach'
          : 'na placu';
    return (
      `kabina: oczy ${decimal(eyes)} m nad ziemią · obrót ${heading}° · ` +
      `wysięg ${decimal(this.crane.reach)} m · hak ${decimal(this.crane.hookHeight)} m · ` +
      `ładunek: ${loadNote} · etap trwa ${Math.round(this.machine.stageSeconds)} s · ` +
      `ludzie: ${this.people.visible}, w pochodzie ${this.people.marching}, ` +
      `plac ${Math.round(this.people.squareShare * 100)}% · ` +
      `${this.soundscape?.note ?? 'dźwięk: brak'} · ` +
      this.controls.fitNote
    );
  }

  dispose(): void {
    this.disposed = true;
    this.narration.stop();
    this.siren?.stop();
    this.soundscape?.stop();
    this.slewHum?.stop();
    this.liftHum?.stop();
    this.world.fog = this.previousFog;
    if (this.backdrop) {
      this.backdrop.visible = true;
    }
    this.board?.dispose();
    this.controls.dispose();
    this.hint.dispose();
    this.subtitles.dispose();
    this.sky.dispose();
    this.root.destroy();
    this.cabin.removeFromParent();
    this.cargo.dispose();
    this.signaller.dispose();
    this.trail.dispose();
    this.people.dispose();
    this.cabin.traverse((child) => {
      if (child instanceof Mesh) {
        child.geometry.dispose();
      }
    });
    this.material.dispose();
  }

  // ── Etapy ────────────────────────────────────────────────────────────────────────────

  /**
   * Wejście w etap. Pierwszy etap zaczyna się na rozjaśnionym już obrazie; następne przez
   * wygaszenie (03_SCENY.md: zmiany etapów odbywają się przez wygaszenie obrazu). Wyjątkiem
   * jest etap oznaczony w danych jako `bez_wygaszenia`: zaczyna się, gdy gracz trzyma dźwignie
   * i prowadzi ładunek, a w otoczeniu nic nie zmienia miejsca, więc obraz zostaje bez zmian
   * (docs/DECYZJE.md, D-66).
   */
  private enterStage(stage: StageData, previous: StageData | null, ready: () => void): void {
    if (!previous || stage.bez_wygaszenia) {
      if (previous) {
        this.arrange(stage.id, false);
      }
      this.openStage(stage);
      ready();
      return;
    }
    // Pomoc należała do etapu, który się skończył: jej podpowiedź nie może mignąć przy wygaszaniu.
    this.helpLevel = 0;
    const change = (): void => this.arrange(stage.id, false);
    const changed = this.context.transition(change, stage.wygaszenie_s ?? STAGE_FADE_SECONDS);
    void changed.then(() => {
      if (this.disposed) {
        return;
      }
      this.openStage(stage);
      ready();
    });
  }

  /**
   * Ustawia scenę na początek etapu; dzieje się to przy wygaszonym obrazie.
   * `fresh`: scena zaczyna od tego etapu (start albo ?skip=), więc żuraw i ładunek dostają
   * stan, z jakim gracz doszedłby tu sam. Inaczej zostaje stan, do którego gracz doprowadził.
   */
  private arrange(stageId: string, fresh: boolean): void {
    const { cargo, crane } = this;
    cargo.clearCelebration();
    switch (stageId) {
      case 'S1-1':
        crane.reset(CRANE_AT.start.heading, CRANE_AT.start.reach, MOTION.start.hookHeight);
        cargo.restAtStart();
        cargo.setMarker('hidden');
        this.signaller.pose = 'idle';
        this.people.setPhase('work', fresh);
        break;
      case 'S1-2':
        // Sekcja wisi na haku nad placem, niezależnie od tego, gdzie gracz zostawił żuraw.
        crane.reset(CRANE_AT.start.heading, CRANE_AT.start.reach, CRANE_AT.start.hookHeight);
        cargo.attach(crane);
        cargo.setMarker('target');
        this.signaller.pose = 'direction';
        this.people.setPhase('work', fresh);
        break;
      case 'S1-3':
        if (fresh) {
          crane.reset(
            CRANE_AT.halfway.heading,
            CRANE_AT.halfway.reach,
            CRANE_AT.halfway.hookHeight,
          );
          cargo.attach(crane);
        }
        cargo.setMarker(cargo.state === 'placed' ? 'done' : 'target');
        this.signaller.pose = 'idle';
        this.people.setPhase('gather', fresh);
        break;
      default:
        // Od etapu S1-4 sekcja leży na podporach. Gdy gracz jej nie odłożył (limit czasu
        // etapu S1-3 albo start od późniejszego etapu), scena kładzie ją sama.
        if (cargo.state !== 'placed') {
          cargo.placeAtTarget();
        }
        if (stageId === 'S1-4' || fresh) {
          // Żuraw staje zwrócony w stronę drogi do bramy, z hakiem wysoko, poza widokiem.
          crane.reset(WATCH.heading, WATCH.reach, WATCH.hookHeight);
        }
        cargo.setMarker(stageId === 'S1-4' ? 'done' : 'hidden');
        this.signaller.pose = 'idle';
        this.people.setPhase('march', fresh, fresh && stageId === 'S1-5' ? MARCH_BEFORE_BOARD : 0);
        break;
    }
    if (!fresh) {
      this.tuneSound(stageId, false);
    }
    this.yard.rotation.y = crane.heading;
    this.controls.setAttention([]);
    this.setHint('', []);
    this.helpLevel = 0;
    this.learnedSeconds = 0;
    this.placedNoteSeconds = 0;
    this.usedLevers = this.controls.used.size;
    this.bestRemaining = cargo.remaining(crane);
    if (stageId === 'S1-5') {
      this.showBoard();
    }
  }

  /** Początek etapu na rozjaśnionym obrazie: kwestie lektora w kolejności z danych. */
  private openStage(stage: StageData): void {
    const steps: NarrationStep[] = [];
    for (const line of stage.kwestie) {
      if (line === INSTRUCTION[stage.id] && this.cargo.state === 'placed') {
        // Polecenie, które gracz już wykonał, nie pada.
        continue;
      }
      if (line === 'L1-03') {
        steps.push({ wait: WORK_STOPS.beforeLine });
      }
      if (line === 'L1-04') {
        steps.push({ run: () => this.soundSiren() });
      }
      if (line === 'L1-06') {
        steps.push({ wait: MARCH_PAUSES.beforeFirst });
      }
      if (line === 'L1-07') {
        steps.push({ wait: MARCH_PAUSES.beforeLast });
      }
      steps.push({ line });
    }
    this.narration.add(...steps);
  }

  /**
   * Tło dźwiękowe etapu. `fresh`: scena zaczyna od tego etapu, więc tło od razu ma jego
   * brzmienie; inaczej przechodzi do niego płynnie.
   */
  private tuneSound(stageId: string, fresh: boolean): void {
    const sound = this.soundscape;
    if (!sound) {
      return;
    }
    if (stageId === 'S1-1' || stageId === 'S1-2') {
      sound.setWork(1, fresh ? 1.5 : 0);
    } else if (stageId === 'S1-3') {
      // Odgłosy pracy cichną na oczach gracza, także wtedy, gdy scena zaczyna od tego etapu.
      if (fresh) {
        sound.setWork(1, 0);
      }
      sound.setWork(0, WORK_STOPS.fade);
    } else {
      sound.setWork(0, fresh ? 0 : 2);
    }
    if (stageId === 'S1-3') {
      // Gdy cichnie praca, narasta cichy gwar ludzi, którzy zbierają się w grupach.
      sound.setCrowd(CROWD_SOUND.zbieranie, 0, CROWD_SOUND.narastanie_s);
    } else if (stageId !== 'S1-4' && stageId !== 'S1-5') {
      sound.setCrowd(0, 0);
    }
  }

  /** Zdarzenia i postęp gracza w bieżącym etapie. */
  private watchStage(deltaSeconds: number): void {
    const stage = this.machine.current.id;
    if (stage === 'S1-1') {
      const used = this.controls.used.size;
      if (used > this.usedLevers) {
        this.usedLevers = used;
        this.machine.progress();
        if (used >= 3) {
          this.context.confirm();
        }
      }
      if (used >= 3) {
        this.learnedSeconds += deltaSeconds;
        if (this.learnedSeconds >= LEARNED_SECONDS) {
          this.machine.emit('uzyto_kazdej_dzwigni');
        }
      }
      return;
    }
    if (stage !== 'S1-2' && stage !== 'S1-3') {
      return;
    }
    const remaining = this.cargo.remaining(this.crane);
    if (remaining < this.bestRemaining - PROGRESS_STEP) {
      this.bestRemaining = remaining;
      this.machine.progress();
    }
    if (stage === 'S1-2' && this.cargo.routeProgress(this.crane) >= 0.5) {
      this.machine.emit('ladunek_w_polowie_drogi');
    }
    if (stage === 'S1-3' && this.cargo.state === 'placed') {
      // Gracz najpierw widzi potwierdzenie, dopiero potem etap się kończy.
      if (this.hintKey === 'odlozono' && this.hint.object.visible) {
        this.placedNoteSeconds += deltaSeconds;
      }
      if (this.placedNoteSeconds >= PLACED_NOTE_SECONDS) {
        this.machine.emit('ladunek_odlozony');
      }
    }
  }

  /** Pomoc po bezczynności: 1 = podpowiedź wizualna, 2 = lektor powtarza polecenie. */
  private onHelp(level: HelpLevel, stage: StageData): void {
    this.helpLevel = level;
    if (stage.id === 'S1-1') {
      const unused = (['slew', 'reach', 'hook'] as const).filter(
        (name) => !this.controls.used.has(name),
      );
      this.controls.setAttention(level > 0 ? unused : []);
      return;
    }
    if (stage.id !== 'S1-2' && stage.id !== 'S1-3') {
      return;
    }
    if (this.cargo.state === 'hanging') {
      this.cargo.setMarker(level > 0 ? 'help' : 'target');
    }
    if (level === 0) {
      this.controls.setAttention([]);
      return;
    }
    const instruction = INSTRUCTION[stage.id];
    if (level === 2 && instruction && !this.narration.busy && this.cargo.state === 'hanging') {
      this.narration.add({ line: instruction });
    }
  }

  /**
   * Limit czasu etapu minął: scena pomaga i idzie dalej. Sekcję kładzie na podporach
   * wejście w następny etap, w tym samym wygaszeniu, które zmienia etap.
   */
  private assist(done: () => void): void {
    this.narration.dropWaiting();
    done();
  }

  /** Sekcja siadła na podporach: wyraźne potwierdzenie obrazem, dźwiękiem i wibracją. */
  private onLanded(): void {
    this.cargo.setMarker('done');
    this.cargo.celebrate();
    this.controls.setAttention([]);
    this.helpLevel = 0;
    this.soundscape?.landed();
    for (const hand of this.context.hands.both) {
      hand.pulse(1, 220);
    }
    this.narration.drop(INSTRUCTION['S1-3']);
    this.setHint('odlozono', [
      {
        text: texts.odlozono,
        size: HINT_SIZE * 1.5,
        weight: 900,
        color: UI_COLORS.done,
        align: 'center',
      },
    ]);
  }

  private onSpecial(target: string): void {
    if (target === '@od_poczatku') {
      this.context.restart();
    } else {
      this.context.next();
    }
  }

  // ── Tablica podpowiedzi, plansza, syrena ───────────────────────────────────────────────

  /**
   * Ustawia treść tablicy podpowiedzi. `key` rozróżnia treści, żeby tablica nie rysowała się
   * na nowo co klatkę.
   */
  private setHint(key: string, blocks: TextBlock[]): void {
    if (key !== this.hintKey) {
      this.hintKey = key;
      if (key) {
        this.hint.setBlocks(blocks);
      }
    }
  }

  private updateHint(): void {
    const stage = this.machine.current.id;
    const size = HINT_SIZE;

    if (this.hintKey === 'odlozono') {
      // Potwierdzenie odłożenia zostaje do końca etapu.
    } else if (stage === 'S1-1') {
      const count = this.controls.used.size;
      if (count >= 3) {
        this.setHint('nauka-gotowe', [
          { text: texts.nauka.gotowe, size, weight: 700, align: 'center' },
        ]);
      } else {
        this.setHint(`nauka-${count}`, [
          {
            text: texts.nauka.tytul,
            size: size * 1.25,
            weight: 900,
            color: UI_COLORS.accent,
            align: 'center',
          },
          { text: texts.nauka.jak, size, align: 'center', gapBefore: size * 0.35 },
          {
            text: fill(texts.nauka.postep, { ile: count }),
            size,
            weight: 700,
            align: 'center',
            gapBefore: size * 0.35,
          },
        ]);
      }
    } else if ((stage === 'S1-2' || stage === 'S1-3') && this.helpLevel > 0) {
      const guidance = this.cargo.guidance(this.crane);
      if (guidance === 'none') {
        this.setHint('', []);
      } else {
        const guide = GUIDES[guidance];
        const text = texts.pomoc[guide.text];
        this.controls.setAttention(guide.lever ? [guide.lever] : []);
        this.setHint(`pomoc-${guidance}`, [
          {
            text: text.tytul,
            size: size * 1.5,
            weight: 900,
            color: UI_COLORS.accent,
            align: 'center',
          },
          { text: text.opis, size, weight: 700, align: 'center', gapBefore: size * 0.3 },
        ]);
      }
    } else {
      this.setHint('', []);
    }

    // Jedno miejsce na napisy i podpowiedź: gdy lektor mówi, podpowiedź czeka. Wyjątkiem jest
    // potwierdzenie odłożenia sekcji: staje nad napisami, żeby gracz zobaczył je od razu.
    const confirming = this.hintKey === 'odlozono';
    const raised = confirming && this.subtitles.visible ? HINT_ABOVE_SUBTITLES : 0;
    this.hint.object.position.set(
      SLOT.x,
      SLOT.y + raised * Math.cos(SLOT.tilt),
      SLOT.z - raised * Math.sin(SLOT.tilt),
    );
    this.hint.object.visible =
      this.hintKey !== '' && (confirming || !this.subtitles.visible) && !this.board;
  }

  private showBoard(): void {
    if (this.board) {
      return;
    }
    let measurement = '';
    if (this.context.showMeasure) {
      const measure = this.context.measure();
      measurement = fill(texts.pomiar, {
        srednio: formatFps(measure.averageFps),
        najgorsze: formatFps(measure.onePercentLowFps),
        hz: describeRefresh(measure.refresh),
        rysowanie: measure.maxDrawCalls,
      });
    }
    this.board = new EndBoard(this.context.world, this.root, data.plansza, {
      distance: BOARD.reading,
      width: BOARD.width,
      measurement,
      confirm: () => this.context.confirm(),
      onChoice: (event) => this.machine.emit(event),
    });
    this.placeBoard();
  }

  /**
   * Stawia planszę na wysokości oczu gracza: środek nieco poniżej oczu, a przyciski pod nią
   * ponad pulpitami. Wywoływane, gdy plansza się pojawia i gdy scena staje wokół gracza.
   */
  private placeBoard(): void {
    if (!this.board) {
      return;
    }
    const eyes = this.context.head().position.y;
    const center = Math.max(
      eyes - BOARD.belowEyes,
      BOARD.lowest + this.board.below + this.board.height / 2,
    );
    this.board.object.position.set(0, center, -BOARD.distance);
  }

  /**
   * Syrena odzywa się z innego żurawia (03_SCENY.md: 80–150 m od gracza; gracz jej nie
   * uruchamia). Lektor czeka chwilę, a potem mówi na tle cichnącej syreny.
   */
  private async soundSiren(): Promise<void> {
    this.siren = this.context.audio.playSiren(SIREN.seconds);
    this.aimSiren();
    await this.context.audio.pause(SIREN.alone).finished;
  }

  /** Kierunek syreny względem głowy gracza: żuraw-źródło obraca się razem z otoczeniem. */
  private aimSiren(): void {
    const source = SURROUNDINGS.cranes[SIREN.crane];
    if (!this.siren || !source) {
      return;
    }
    const heard = this.hear(Math.atan2(source.x, -source.z));
    this.siren.aim(heard.side, heard.behind);
  }

  /**
   * Z której strony głowy gracza leży kierunek podany w układzie stoczni (radiany od bramy,
   * w prawo): otoczenie obraca się razem z żurawiem, a gracz obraca głowę w kabinie.
   */
  private hear(bearing: number): { side: number; behind: number } {
    const headTurn = this.context.head().yaw - this.cabin.rotation.y;
    // Kąt źródła na prawo od kierunku patrzenia gracza.
    const angle = bearing - this.crane.heading + headTurn;
    return { side: Math.sin(angle), behind: Math.max(0, -Math.cos(angle)) };
  }

  // ── Fotel ────────────────────────────────────────────────────────────────────────────

  /**
   * Gracz, który przesunął krzesło albo wstał i odszedł, zostałby poza kabiną na wysokości.
   * Po kilku sekundach kabina ustawia się pod nim na nowo. Odbywa się to przez wygaszenie,
   * a kierunek kabiny zostaje bez zmian.
   */
  private watchSeat(deltaSeconds: number): void {
    this.seatCheck += deltaSeconds;
    if (this.seatCheck < SEAT_CHECK_SECONDS) {
      return;
    }
    const elapsed = this.seatCheck;
    this.seatCheck = 0;
    if (this.reseating) {
      return;
    }
    const head = this.context.head().position;
    const away =
      Math.hypot(head.x - this.cabin.position.x, head.z - this.cabin.position.z) > SEAT_RADIUS;
    this.awaySeconds = away && !this.controls.anyHeld ? this.awaySeconds + elapsed : 0;
    if (this.awaySeconds < RESEAT_AFTER_SECONDS) {
      return;
    }
    this.reseating = true;
    void this.context
      .transition(() => {
        if (this.disposed) {
          return;
        }
        const now = this.context.head().position;
        this.cabin.position.set(now.x, 0, now.z);
      })
      .finally(() => {
        this.reseating = false;
        this.awaySeconds = 0;
      });
  }
}

/** Liczba z jednym miejscem po przecinku, w polskim zapisie. */
function decimal(value: number): string {
  return value.toFixed(1).replace('.', ',');
}
