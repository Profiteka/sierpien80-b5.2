/**
 * Scena 2: pod bramą nr 2 o zmierzchu (03_SCENY.md).
 *
 * Gracz stoi ok. 5 m przed zamkniętą bramą i się nie przemieszcza. Szuka strajkującego
 * brata: pyta ludzi, wskazując ich promieniem z kontrolera, trafia do stoczniowca przy
 * bramie, słyszy wezwanie przez megafon i podaje bratu paczkę przez kratę.
 *
 * Przebieg prowadzi automat stanów z content/scena2.json (etapy S2-1 do S2-5). Zmiany
 * etapów odbywają się przez wygaszenie obrazu. W tym samym wygaszeniu scena przesuwa się
 * wokół gracza: na etap S2-3 tak, że gracz stoi pod bramą, na etap S2-4 tak, że stoi przy
 * samej kracie, a na planszę końcową z powrotem tak, że stoi na placu. Scena tylko się
 * przesuwa i nigdy nie obraca: brama zostaje w tym samym kierunku pokoju przez całą scenę.
 * Gracz przez cały czas zostaje w swoim miejscu w pokoju.
 *
 * Układ sceny: początek na ziemi pod graczem w chwili startu, oś −Z wskazuje bramę.
 */
import {
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type Entity,
  type Object3D,
  type Scene,
} from '@iwsdk/core';
import ui from '../../../content/interfejs.json';
import sceneJson from '../../../content/scena2.json';
import { SOUND_PATH } from '../../config';
import { formatFps } from '../../debug/frame-stats';
import { describeRefresh } from '../../debug/refresh';
import type { VoiceRoute } from '../../engine/audio';
import { findBackdrop } from '../../engine/backdrop';
import { EndBoard } from '../../engine/end-board';
import type { Hand } from '../../engine/hands';
import type { HeadPose } from '../../engine/head-pose';
import { Narration } from '../../engine/narration';
import { UI_COLORS } from '../../engine/palette';
import { readableSize } from '../../engine/readability';
import { StageMachine, type HelpLevel } from '../../engine/stage-machine';
import { Subtitles } from '../../engine/subtitles';
import { fill } from '../../engine/template';
import { TextPanel } from '../../engine/text-panel';
import type { SceneData, StageData } from '../../types/content';
import type { GameScene, Placement, SceneContext } from '../scene';
import { GateCrowd } from './crowd';
import { DuskSky } from './dusk-sky';
import { GateSound } from './gate-sound';
import { Halos } from './halo';
import { DEGREES, GATE, LAYOUT } from './layout';
import { figureLight } from './light';
import { Parcel } from './parcel';
import { buildPlaceGeometry } from './place';
import { Pointing, type MarkState } from './pointing';
import { PassingSheets } from './sheets';

const data: SceneData = sceneJson;
const texts = ui.scena2;

const PLAYER = LAYOUT.gracz;
const CAPTIONS = PLAYER.napisy;
const BOARD = PLAYER.plansza;
const POINTING = LAYOUT.wskazywanie;
const BROTHER = LAYOUT.brat;
const PARCEL = LAYOUT.paczka;
const SOUND = LAYOUT.dzwieki;
const SPEAKERS = LAYOUT.glosniki;

/**
 * Miejsce gracza w układzie sceny: na placu ok. 5 m przed bramą (S2-1, S2-2 i plansza),
 * pod bramą, o duży krok od prętów (S2-3), albo przy samej kracie, na wyciągnięcie ręki (S2-4).
 */
interface Spot {
  readonly x: number;
  readonly z: number;
}
const SQUARE: Spot = { x: 0, z: 0 };
const GATE_SIDE: Spot = PLAYER.pod_brama;
const BARS: Spot = PLAYER.przy_kracie;
const SPOT_NAMES = new Map<Spot, string>([
  [SQUARE, 'na placu'],
  [GATE_SIDE, 'pod bramą'],
  [BARS, 'przy kracie'],
]);
const STAGE_SPOTS: Readonly<Record<string, Spot>> = { 'S2-3': GATE_SIDE, 'S2-4': BARS };
/**
 * Pod bramą scena staje tak, że gracz ma przed sobą słup z głośnikami i ludzi z kartkami,
 * a bramę z lewej: tyle radianów w prawo od kierunku bramy (content/scena2-uklad.json).
 * W pozostałych miejscach gracz ma bramę przed sobą.
 */
const GATE_SIDE_VIEW = PLAYER.pod_brama.patrzy_w_prawo * DEGREES;

/** Czas ściemnienia i rozjaśnienia obrazu przy zmianie etapu (s). */
const STAGE_FADE_SECONDS = 0.4;
/** Cisza przed pierwszą kwestią etapu (s): gracz ma chwilę, żeby się rozejrzeć. */
const BEFORE_FIRST_LINE = { 'S2-1': 1.2, 'S2-3': 3, 'S2-4': 2.4 } as const;
/**
 * Cisza między wezwaniem przez megafon a kwestią lektora (s): gracz ma czas zobaczyć kartki
 * w tłumie, zanim lektor powie, czym są.
 */
const AFTER_CALL_SECONDS = 8;
/** Kwestia lektora o kartkach; etap S2-3 kończy się chwilę po niej. */
const SHEETS_LINE = 'L2-04';
/** Po tej kwestii gracz jeszcze przez chwilę patrzy na kartki, zanim obraz zgaśnie (s). */
const AFTER_SHEETS_SECONDS = 2.5;
/** Brat macha przez `on` sekund, opuszcza rękę na `off` sekund i macha znowu. */
const WAVING = { on: 2.6, off: 1.7 } as const;
/** Wielkość pisma podpowiedzi. */
const HINT_SIZE = readableSize(CAPTIONS.litery_z_odleglosci);
/** Napisy stają na nowo przy początku kwestii, gdy gracz patrzy obok nich o więcej niż tyle (rad). */
const REANCHOR_AT_LINE = 20 * DEGREES;
/** Stała czasu, z jaką rozmówca jaśnieje i obraca się do gracza (s). */
const TALKER_EASE_SECONDS = 0.15;
/** Rozjaśnienie rozmówcy: zwykłe w etapie pytań, wskazywanego, mówiącego i już zapytanego. */
const TALKER_GLOW = { open: 0.4, pointed: 0.8, speaking: 1, asked: 0.12 } as const;
/** Ramka podpowiedzi na kracie pulsuje powoli: przezroczystość od–do i tempo (rad/s). */
const FRAME_PULSE = { from: 0.45, to: 0.95, rate: 3.6 } as const;

/**
 * Światło postaci. Barwę i ilość światła postać dostaje z miejsca, w którym stoi (light.ts);
 * te dwa białe światła dodają tylko kształt: bryły zwrócone w stronę bramy, gdzie są latarnie
 * i żarówki, są jaśniejsze niż te zwrócone od niej.
 */
const FIGURE_LIGHT = {
  around: 1.15,
  ground: 0x8c8c8c,
  fromGate: 2.5,
  /** Skąd świeci światło od bramy i dokąd jest skierowane (układ sceny, m). */
  from: [0, 7, -14],
  to: [0, 1, 6],
} as const;

/** Kwestie, które wypowiada postać w scenie, a nie lektor. */
const TALKER_LINES = { woman: 'N2-01', man: 'N2-02' } as const;
const GATE_LINES = ['N2-03', 'N2-04'] as const;
const CALL_LINE = 'M2-01';
const BROTHER_LINE = 'N2-05';
/** Polecenia lektora powtarzane, gdy gracz długo nic nie robi. */
const INSTRUCTION: Readonly<Record<string, string>> = { 'S2-2': 'L2-03', 'S2-4': 'L2-05' };

type HintKey = '' | keyof typeof texts.podpowiedzi;

export class Scene2 implements GameScene {
  readonly id = 'scena2' as const;
  readonly readyPrompt = texts.gotowosc;
  /** Panel diagnostyczny stoi z lewej strony, z dala od bramy. */
  readonly debugPanelAngle = 75;
  /** Gracz stoi i mógł się obrócić: po „Jeszcze raz” brama staje tam, gdzie teraz patrzy. */
  readonly restartFacing = true;

  private readonly group = new Group();
  private readonly root: Entity;
  private readonly surroundings: Mesh<BufferGeometry, MeshBasicMaterial>;
  private readonly sky = new DuskSky();
  private readonly halos = new Halos();
  private readonly crowd = new GateCrowd();
  private readonly pointing: Pointing;
  private readonly parcel = new Parcel();
  private readonly sheets: PassingSheets;
  /** Ramka na kracie: podpowiedź, gdzie wsunąć dłoń z paczką. */
  private readonly frame: Mesh<BufferGeometry, MeshBasicMaterial>;
  /** Wspólne miejsce napisów i podpowiedzi przed graczem. */
  private readonly slot = new Group();
  private readonly subtitles: Subtitles;
  private readonly hint: TextPanel;
  private readonly narration: Narration;
  private readonly machine: StageMachine;
  private readonly firstStage: string;
  private readonly world: Scene;
  private readonly previousFog: Scene['fog'];
  private readonly backdrop: Object3D | null;
  /** Indeks stoczniowca przy bramie na liście rozmówców. */
  private readonly gateWorker: number;

  private board: EndBoard | null = null;
  private sound: GateSound | null = null;
  private voice: VoiceRoute | null = null;
  private megaphone: VoiceRoute | null = null;
  /** Skąd dochodzi kwestia wypowiadana w tej chwili (układ sceny); `null`: mówi lektor. */
  private voiceFrom: Spot | null = null;

  /** Miejsce gracza w układzie sceny. */
  private spot: Spot = SQUARE;
  /** O tyle metrów ziemia sceny leży poniżej podłogi pokoju (gracz siedzi). */
  private lift = 0;
  /** Głowa gracza w układzie sceny i kierunek patrzenia (rad; 0 = w stronę bramy, dodatni w lewo). */
  private readonly head = new Vector3();
  private gaze = 0;
  private slotAwaySeconds = 0;
  /** Czy napisy stoją w stałym miejscu za prętami. */
  private slotBehindBars = false;
  /** Płaszczyzna tuż przed kratą w układzie świata: napisy zza prętów są rysowane na niej. */
  private readonly barsPlane = { point: new Vector3(), normal: new Vector3(0, 0, 1) };

  private helpLevel: HelpLevel = 0;
  private hintKey: HintKey = '';
  /** Rozmówca, który mówi albo ma zaraz mówić; −1: nikt. */
  private talking = -1;
  private readonly asked = new Set<number>();
  /** Ktoś z tłumu odesłał już gracza do stoczniowców przy bramie. */
  private referred = false;
  /** Rozmowa ze stoczniowcem przy bramie już się zaczęła (albo zaczęła ją scena). */
  private gateTalk = false;
  /** Scena pomaga po limicie czasu: funkcja, którą trzeba wywołać, gdy krok jest zrobiony. */
  private assistDone: (() => void) | null = null;
  private readonly talkerGlow: number[];
  private readonly talkerTurn: number[];
  private waveSeconds = 0;
  private parcelHand: Hand | null = null;
  private seconds = 0;
  private disposed = false;

  private readonly point = new Vector3();
  private readonly offset = new Vector3();
  private readonly turn = new Quaternion();
  private readonly groupTurn = new Quaternion();
  private readonly color = new Color();

  constructor(private readonly context: SceneContext) {
    this.root = context.world.createTransformEntity(this.group);

    // Otoczenie: jedna siatka z gotowymi kolorami, bez liczenia światła na karcie graficznej.
    this.surroundings = new Mesh(
      buildPlaceGeometry(),
      new MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    );
    this.surroundings.frustumCulled = false;

    const around = new HemisphereLight(0xffffff, FIGURE_LIGHT.ground, FIGURE_LIGHT.around);
    // Kierunek światła nieba wyznacza położenie w układzie świata: wysoko nad sceną.
    around.position.set(0, 1000, 0);
    const fromGate = new DirectionalLight(0xffffff, FIGURE_LIGHT.fromGate);
    fromGate.position.set(...FIGURE_LIGHT.from);
    fromGate.target.position.set(...FIGURE_LIGHT.to);

    this.gateWorker = this.crowd.talkers.findIndex((talker) => talker.kind === 'worker');
    this.talkerGlow = this.crowd.talkers.map(() => 0);
    this.talkerTurn = this.crowd.talkers.map(() => 0);
    this.pointing = new Pointing(context.world, this.root, this.crowd.talkers, SQUARE, {
      onPick: (index) => this.onPick(index),
    });
    this.sheets = new PassingSheets(this.crowd.spots);
    this.frame = buildFrame();
    this.frame.visible = false;

    this.subtitles = new Subtitles(context.audio, {
      distance: CAPTIONS.litery_z_odleglosci,
      width: CAPTIONS.szerokosc,
      seeThrough: true,
    });
    this.hint = new TextPanel({
      width: CAPTIONS.szerokosc,
      padding: 0.04,
      background: UI_COLORS.panel,
      radius: 0.02,
      anchor: 'bottom',
      pixelsPerMeter: 1400,
      seeThrough: true,
    });
    this.hint.object.visible = false;
    this.slot.add(this.subtitles.object, this.hint.object);

    this.group.add(
      this.surroundings,
      this.sky.object,
      this.halos.object,
      this.crowd.object,
      this.pointing.object,
      this.sheets.object,
      this.parcel.object,
      this.frame,
      this.slot,
      around,
      fromGate,
      fromGate.target,
    );

    this.narration = new Narration(
      context.audio,
      this.subtitles,
      data.teksty,
      (line) => this.onLineEnd(line),
      (line) => this.onLineStart(line),
    );
    this.machine = new StageMachine(data, {
      enter: (stage, previous, ready) => this.enterStage(stage, previous, ready),
      help: (level, stage) => this.onHelp(level, stage),
      assist: (stage, done) => this.assist(stage, done),
      special: (target) => this.onSpecial(target),
      canLeave: () => !this.narration.busy,
    });

    // Mgła i tło należą do całej sceny 3D: po zakończeniu sceny wracają do stanu sprzed niej.
    this.world = context.world.scene;
    this.previousFog = this.world.fog;
    this.world.fog = this.sky.fog;
    this.backdrop = findBackdrop(this.world);
    if (this.backdrop) {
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
    const [murmur, steps, distant] = await Promise.all([
      audio.loadSound(SOUND_PATH + SOUND.gwar, true),
      audio.loadSound(SOUND_PATH + SOUND.kroki, true),
      audio.loadSound(SOUND_PATH + SOUND.megafon_w_tle),
      audio.preloadSpeech(Object.keys(data.teksty)),
    ]);
    if (!this.disposed) {
      this.sound = GateSound.create(audio, { murmur, steps }, distant, (x, z) => this.hear(x, z));
    }
  }

  place(placement: Placement): void {
    this.stand(placement.head);
  }

  begin(): void {
    this.sound?.start();
    this.machine.start(this.firstStage);
  }

  update(deltaSeconds: number): void {
    this.seconds += deltaSeconds;
    this.readHead();
    this.halos.follow(this.head);
    this.holdParcel();
    this.crowd.update(deltaSeconds);
    if (this.parcel.update(deltaSeconds)) {
      this.onGiven();
    }
    this.sheets.update(deltaSeconds, this.head);

    this.narration.update(deltaSeconds);
    this.machine.update(deltaSeconds);
    this.watchStage(deltaSeconds);
    this.showTalkers(deltaSeconds);
    this.pointing.update(deltaSeconds);
    this.updateHint();
    this.followGaze(deltaSeconds);
    this.aimVoice();
    this.sound?.duck(this.narration.speaking !== null);
    this.sound?.update(deltaSeconds, !this.narration.busy);
  }

  describe(): string {
    const stage = this.machine.current.id;
    const front = this.parcel.front(this.point);
    const parcelNote =
      this.parcel.state === 'held'
        ? `w dłoni (${this.parcelHand ? (this.parcelHand.side === 'left' ? 'lewa' : 'prawa') : 'bez kontrolera'}), ` +
          `do krat ${decimal(front.z - GATE.z, 2)} m, x ${decimal(front.x, 2)}, y ${decimal(front.y, 2)}`
        : this.parcel.state === 'flying'
          ? 'w locie'
          : 'u brata';
    const brother = this.crowd.brotherAt;
    const brotherNote = !brother ? 'nie ma' : this.crowd.brotherArrived ? 'przy kracie' : 'idzie';
    const pointed = this.pointing.pointed;
    return (
      `scena 2: etap trwa ${Math.round(this.machine.stageSeconds)} s · ` +
      `miejsce: ${SPOT_NAMES.get(this.spot) ?? ''} · ` +
      `oczy ${decimal(this.head.y)} m nad ziemią sceny` +
      (this.lift > 0 ? ` (ziemia ${decimal(this.lift)} m poniżej podłogi)` : '') +
      ` · patrzy ${Math.round(-this.gaze / DEGREES)}° w prawo od bramy · ` +
      `ludzie: ${this.crowd.before} przed bramą, ${this.crowd.behind} za bramą, ` +
      `najbliżej ${decimal(this.crowd.nearest)} m · ` +
      `rozmówcy: zapytani ${this.asked.size} z ${this.crowd.talkers.length}, ` +
      `wskazywany ${pointed < 0 ? 'żaden' : pointed + 1}` +
      (stage === 'S2-2' ? `, mówi ${this.talking < 0 ? 'nikt' : this.talking + 1}` : '') +
      ` · paczka: ${parcelNote} · brat: ${brotherNote} · ` +
      `napisy: ${this.slotBehindBars ? 'za prętami' : 'przed graczem'} · ` +
      `kartki: ${this.sheets.count} · pomoc ${this.helpLevel}${this.hintKey ? ` (${this.hintKey})` : ''} · ` +
      (this.sound?.note ?? 'dźwięk: brak')
    );
  }

  dispose(): void {
    this.disposed = true;
    this.narration.stop();
    this.sound?.stop();
    this.voice?.dispose();
    this.megaphone?.dispose();
    this.world.fog = this.previousFog;
    if (this.backdrop) {
      this.backdrop.visible = true;
    }
    this.board?.dispose();
    this.pointing.dispose();
    this.parcel.dispose();
    this.sheets.dispose();
    this.hint.dispose();
    this.subtitles.dispose();
    this.crowd.dispose();
    this.sky.dispose();
    this.root.destroy();
    this.group.removeFromParent();
    this.surroundings.geometry.dispose();
    this.surroundings.material.dispose();
    this.halos.dispose();
    this.frame.traverse((child) => {
      if (child instanceof Mesh) {
        child.geometry.dispose();
      }
    });
    this.frame.material.dispose();
  }

  // ── Miejsce gracza ───────────────────────────────────────────────────────────────────

  /**
   * Stawia scenę wokół gracza: jego głowa trafia w bieżące miejsce (`spot`), a to, co w tym
   * miejscu ważne, staje tam, gdzie gracz właśnie patrzy. Na placu i przy kracie jest to
   * brama; pod bramą słup z głośnikami i ludzie z kartkami, z bramą po lewej. Gracz nie musi
   * się więc obracać po zmianie miejsca, także na krześle, które się nie obraca. Gracz,
   * który siedzi, ma oczy niżej niż stojący wokół ludzie: ziemia sceny leży wtedy
   * odpowiednio niżej niż podłoga pokoju i gracz patrzy z wysokości stojącego człowieka.
   * Wywoływane tylko przy wygaszonym obrazie.
   */
  private stand(head: HeadPose): void {
    const { x, z } = this.spot;
    const yaw = head.yaw + (this.spot === GATE_SIDE ? GATE_SIDE_VIEW : 0);
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    this.lift = Math.max(0, PLAYER.oczy_min - head.position.y);
    this.group.rotation.y = yaw;
    this.group.position.set(
      head.position.x - (x * cos + z * sin),
      -this.lift,
      head.position.z - (-x * sin + z * cos),
    );
    this.group.updateMatrixWorld(true);
    this.readHead();
    this.halos.face(this.head);
    this.anchorSlot();
    this.placeBoard();
  }

  /** Przelicza położenie głowy gracza na układ sceny. */
  private readHead(): void {
    const pose = this.context.head();
    this.group.worldToLocal(this.head.copy(pose.position));
    const gaze = pose.yaw - this.group.rotation.y;
    this.gaze = Math.atan2(Math.sin(gaze), Math.cos(gaze));
  }

  /**
   * Z której strony głowy gracza leży punkt (x, z) układu sceny: `side` od −1 (z lewej)
   * do 1 (z prawej), `behind` od 0 (przed graczem) do 1 (za plecami).
   */
  private hear(x: number, z: number): { side: number; behind: number } {
    const dx = x - this.head.x;
    const dz = z - this.head.z;
    const length = Math.hypot(dx, dz) || 1;
    const sin = Math.sin(this.gaze);
    const cos = Math.cos(this.gaze);
    // Kierunek patrzenia to (−sin, −cos), a prawa strona gracza to (cos, −sin).
    const ahead = (-dx * sin - dz * cos) / length;
    const side = (dx * cos - dz * sin) / length;
    return { side, behind: Math.max(0, -ahead) };
  }

  // ── Napisy i podpowiedzi ─────────────────────────────────────────────────────────────

  /**
   * Stawia napisy przed graczem, poniżej linii wzroku: tam, gdzie gracz patrzy. Przy samej
   * kracie nie ma na nie miejsca przed prętami, więc stają za prętami albo po stronie gracza
   * (`anchorAtBars`). Napisy zostają potem w tym miejscu sceny i nie jadą za głową.
   */
  private anchorSlot(): void {
    this.slotAwaySeconds = 0;
    this.slotBehindBars = false;
    if (this.spot === BARS) {
      this.anchorAtBars();
    } else {
      const place = this.spot === GATE_SIDE ? CAPTIONS.pod_brama : CAPTIONS.na_placu;
      this.setSlot(this.gaze, place.odleglosc, place.ponizej_oczu);
    }
    this.showThroughBars(this.slotBehindBars);
  }

  /**
   * Napisy stojące za prętami są rysowane tak, jakby leżały tuż przed kratą: pręty i poprzeczki
   * bramy ich nie przecinają, a dłoń gracza z paczką dalej je zasłania. Stoją tam, gdzie stały.
   */
  private showThroughBars(on: boolean): void {
    let plane = null;
    if (on) {
      const near = CAPTIONS.przy_kracie;
      this.group.localToWorld(this.barsPlane.point.set(0, 0, GATE.z + near.rysowane_przed_pretami));
      this.barsPlane.normal.set(0, 0, 1).transformDirection(this.group.matrixWorld);
      plane = this.barsPlane;
    }
    this.subtitles.showThrough(plane);
    this.hint.showThrough(plane);
  }

  /**
   * Napisy w kierunku `direction` od głowy gracza (rad; 0 = ku bramie, dodatni w lewo),
   * zwrócone do niego. Napisy stojące dalej, niż sięga czytelność liter, są większe.
   */
  private setSlot(direction: number, distance: number, below: number): void {
    this.slot.position.set(
      this.head.x - Math.sin(direction) * distance,
      this.head.y - below,
      this.head.z - Math.cos(direction) * distance,
    );
    this.slot.rotation.y = direction;
    this.slot.scale.setScalar(Math.max(1, distance / CAPTIONS.litery_z_odleglosci));
  }

  /**
   * Napisy przy kracie: w jednym z miejsc za prętami albo po stronie gracza, wzdłuż kraty
   * lub dalej od niej. Wybierane jest miejsce najbliższe kierunkowi patrzenia.
   */
  private anchorAtBars(): void {
    const near = CAPTIONS.przy_kracie;
    const beside =
      (this.gaze < 0 ? -1 : 1) *
      Math.max(Math.abs(this.gaze), near.po_stronie_gracza.kat * DEGREES);
    let best = Math.abs(turnBetween(this.gaze, beside));
    let behind: number | null = null;
    const z = BARS.z - near.za_pretami;
    for (const x of near.za_pretami_x) {
      const away = Math.abs(turnBetween(this.gaze, Math.atan2(this.head.x - x, this.head.z - z)));
      if (away < best) {
        best = away;
        behind = x;
      }
    }
    if (behind === null) {
      this.setSlot(beside, near.po_stronie_gracza.odleglosc, near.ponizej_oczu);
      return;
    }
    // Miejsce za prętami jest stałe w scenie i zwrócone do miejsca gracza przy kracie.
    this.slotBehindBars = true;
    this.slot.position.set(behind, this.head.y - near.ponizej_oczu, z);
    this.slot.rotation.y = Math.atan2(BARS.x - behind, BARS.z - z);
    const distance = Math.hypot(BARS.x - behind, BARS.z - z);
    this.slot.scale.setScalar(Math.max(1, distance / CAPTIONS.litery_z_odleglosci));
  }

  /** Kąt między kierunkiem patrzenia a kierunkiem do napisów (rad, bez znaku). */
  private angleToSlot(): number {
    const toSlot = Math.atan2(
      this.head.x - this.slot.position.x,
      this.head.z - this.slot.position.z,
    );
    return Math.abs(turnBetween(toSlot, this.gaze));
  }

  /** Gracz odwrócił się od napisów na dłużej: napisy stają przed nim na nowo. */
  private followGaze(deltaSeconds: number): void {
    const shown = this.subtitles.visible || this.hint.object.visible;
    const away = shown && this.angleToSlot() > CAPTIONS.za_spojrzeniem_od_kata * DEGREES;
    this.slotAwaySeconds = away ? this.slotAwaySeconds + deltaSeconds : 0;
    if (this.slotAwaySeconds >= CAPTIONS.za_spojrzeniem_po_s) {
      this.anchorSlot();
    }
  }

  private updateHint(): void {
    const stage = this.machine.current.id;
    const holding = this.parcel.state === 'held';
    let key: HintKey = '';
    if (this.helpLevel > 0) {
      if (stage === 'S2-2' && this.talking < 0 && !this.gateTalk) {
        key = this.referred ? 'do_bramy' : 'pytaj';
      } else if (stage === 'S2-4' && holding) {
        key = 'paczka';
      }
    }
    if (key !== this.hintKey) {
      this.hintKey = key;
      if (key) {
        const text = texts.podpowiedzi[key];
        this.hint.setBlocks([
          {
            text: text.tytul,
            size: HINT_SIZE * 1.25,
            weight: 900,
            color: UI_COLORS.accent,
            align: 'center',
          },
          {
            text: text.opis,
            size: HINT_SIZE,
            weight: 700,
            align: 'center',
            gapBefore: HINT_SIZE * 0.3,
          },
        ]);
        if (!this.subtitles.visible && this.angleToSlot() > REANCHOR_AT_LINE) {
          this.anchorSlot();
        }
      }
    }
    // Jedno miejsce na napisy i podpowiedź: gdy ktoś mówi, podpowiedź czeka.
    this.hint.object.visible = key !== '' && !this.subtitles.visible && !this.board;

    const framed = stage === 'S2-4' && holding && this.helpLevel > 0;
    this.frame.visible = framed;
    if (framed) {
      const wave = 0.5 + 0.5 * Math.sin(this.seconds * FRAME_PULSE.rate);
      this.frame.material.opacity = FRAME_PULSE.from + (FRAME_PULSE.to - FRAME_PULSE.from) * wave;
    }
  }

  // ── Etapy ────────────────────────────────────────────────────────────────────────────

  /**
   * Wejście w etap. Pierwszy etap zaczyna się na rozjaśnionym już obrazie; następne przez
   * wygaszenie (03_SCENY.md: zmiany etapów odbywają się przez wygaszenie obrazu).
   */
  private enterStage(stage: StageData, previous: StageData | null, ready: () => void): void {
    if (!previous) {
      this.openStage(stage);
      ready();
      return;
    }
    // Pomoc należała do etapu, który się skończył: jej podpowiedź nie może mignąć przy wygaszaniu.
    this.helpLevel = 0;
    const changed = this.context.transition(
      () => this.arrange(stage.id, false),
      stage.wygaszenie_s ?? STAGE_FADE_SECONDS,
    );
    void changed.then(() => {
      if (this.disposed) {
        return;
      }
      this.openStage(stage);
      ready();
    });
  }

  /**
   * Ustawia scenę na początek etapu; dzieje się to przy wygaszonym obrazie. `fresh`: scena
   * zaczyna od tego etapu (start albo ?skip=), więc dostaje stan, z jakim gracz doszedłby tu
   * sam, a wokół gracza stawia ją potem aplikacja.
   */
  private arrange(stageId: string, fresh: boolean): void {
    if (this.disposed) {
      return;
    }
    const before = this.spot;
    this.spot = STAGE_SPOTS[stageId] ?? SQUARE;
    this.helpLevel = 0;
    this.talking = -1;
    this.pointing.setEnabled(false);
    this.pointing.setAll('hidden');
    this.sound?.allowDistant(stageId !== 'S2-3');
    if (stageId === 'S2-3' || (fresh && stageId === 'S2-4')) {
      // Kartki krążą w tłumie od etapu S2-3; ruszają przy wygaszonym obrazie.
      this.sheets.start();
    } else if (stageId !== 'S2-4') {
      this.sheets.stop();
    }
    if (fresh) {
      if (stageId === 'S2-5') {
        this.crowd.placeBrother(BARS);
        this.parcel.placeGiven(this.brotherHands(), this.brotherFacing());
        this.showBoard();
      }
      return;
    }
    if (this.spot !== before) {
      this.stand(this.context.head());
    }
    if (stageId === 'S2-5') {
      this.showBoard();
    }
  }

  /** Start etapu po rozjaśnieniu obrazu: kwestie i to, co gracz ma do zrobienia. */
  private openStage(stage: StageData): void {
    switch (stage.id) {
      case 'S2-1':
        this.narration.add(
          { wait: BEFORE_FIRST_LINE['S2-1'] },
          { line: 'L2-01' },
          { line: 'L2-02' },
        );
        break;
      case 'S2-2':
        this.pointing.setEnabled(true);
        this.markTalkers();
        this.narration.add({ line: 'L2-03' });
        break;
      case 'S2-3':
        // Kartki krążą od początku etapu w tłumie, który gracz ma przed sobą; po wezwaniu
        // i po kwestii lektora zostaje chwila, żeby im się przyjrzeć.
        this.narration.add(
          { wait: BEFORE_FIRST_LINE['S2-3'] },
          { line: CALL_LINE },
          { wait: AFTER_CALL_SECONDS },
          { line: SHEETS_LINE },
          { wait: AFTER_SHEETS_SECONDS },
          { run: () => this.machine.emit(`koniec_kwestii:${SHEETS_LINE}`) },
        );
        break;
      case 'S2-4':
        this.waveSeconds = 0;
        this.crowd.startBrother(BARS);
        this.narration.add({ wait: BEFORE_FIRST_LINE['S2-4'] }, { line: 'L2-05' });
        break;
    }
  }

  /** Raz na klatkę: to, co w etapie zależy od ruchu gracza i od czasu. */
  private watchStage(deltaSeconds: number): void {
    if (this.machine.current.id !== 'S2-4' || this.parcel.state !== 'held') {
      return;
    }
    const brother = this.crowd.brotherAt;
    if (!brother) {
      return;
    }
    // Brat macha, gdy jest już blisko kraty, z przerwami na opuszczenie ręki.
    const left = Math.hypot(BROTHER.do.x - brother.x, BROTHER.do.z - brother.z);
    if (left <= BROTHER.macha_od_odleglosci) {
      this.waveSeconds += deltaSeconds;
      this.crowd.setBrotherWaving(this.waveSeconds % (WAVING.on + WAVING.off) < WAVING.on);
    }
    if (this.crowd.brotherArrived && this.parcelAtBars()) {
      this.giveParcel(true);
    }
  }

  /** Pomoc po bezczynności: 1 = podpowiedź wizualna, 2 = lektor powtarza polecenie. */
  private onHelp(level: HelpLevel, stage: StageData): void {
    this.helpLevel = level;
    if (stage.id === 'S2-2') {
      this.markTalkers();
    }
    const instruction = INSTRUCTION[stage.id];
    if (level !== 2 || !instruction || this.narration.busy) {
      return;
    }
    const waiting =
      stage.id === 'S2-2' ? !this.gateTalk : stage.id === 'S2-4' && this.parcel.state === 'held';
    if (waiting) {
      this.narration.add({ line: instruction });
    }
  }

  /**
   * Limit czasu etapu minął: scena pomaga i idzie dalej (03_SCENY.md). W etapie pytań
   * stoczniowiec przy bramie sam odzywa się do gracza; w etapie paczki paczka sama trafia
   * do brata. Etap kończy się po kwestiach, które po tym następują.
   */
  private assist(stage: StageData, done: () => void): void {
    if (stage.id === 'S2-2') {
      this.assistDone = done;
      if (!this.gateTalk) {
        this.startGateTalk();
      }
      return;
    }
    if (stage.id === 'S2-4') {
      this.assistDone = done;
      if (this.parcel.state === 'held') {
        this.giveParcel(false);
      }
      return;
    }
    done();
  }

  private onSpecial(target: string): void {
    if (target === '@od_poczatku') {
      this.context.restart();
    } else if (target === '@ekran_startowy') {
      this.context.exit();
    } else {
      this.context.next();
    }
  }

  // ── Rozmowy ──────────────────────────────────────────────────────────────────────────

  /** Gracz wskazał rozmówcę promieniem i nacisnął spust. */
  private onPick(index: number): void {
    const talker = this.crowd.talkers[index];
    if (!talker || this.machine.current.id !== 'S2-2' || this.talking >= 0 || this.gateTalk) {
      return;
    }
    this.context.confirm();
    this.machine.progress();
    if (index === this.gateWorker) {
      this.startGateTalk();
      return;
    }
    // Jeśli lektor jeszcze mówi, rozmówca odpowiada zaraz po nim.
    this.talking = index;
    this.pointing.setEnabled(false);
    this.markTalkers();
    this.narration.add({ line: TALKER_LINES[talker.kind === 'woman' ? 'woman' : 'man'] });
  }

  /** Stoczniowiec przy bramie pyta o nazwisko, czeka na odpowiedź i potwierdza. */
  private startGateTalk(): void {
    this.gateTalk = true;
    this.pointing.setEnabled(false);
    this.narration.add(
      { line: GATE_LINES[0] },
      { wait: POINTING.przerwa_na_odpowiedz_s },
      { line: GATE_LINES[1] },
    );
  }

  /** Stan dymków nad rozmówcami w etapie pytań. */
  private markTalkers(): void {
    this.crowd.talkers.forEach((_talker, index) => {
      let state: MarkState = 'open';
      if (index === this.talking) {
        state = 'speaking';
      } else if (this.asked.has(index)) {
        state = 'asked';
      } else if (this.referred ? index === this.gateWorker : this.helpLevel > 0) {
        // Po odesłaniu do bramy zachęta wskazuje stoczniowca; wcześniej każdego.
        state = 'urged';
      }
      this.pointing.setMark(index, state);
    });
  }

  /** Rozjaśnia rozmówców i obraca mówiącego twarzą do gracza. */
  private showTalkers(deltaSeconds: number): void {
    const asking = this.machine.current.id === 'S2-2';
    const pointed = this.pointing.pointed;
    const ease = 1 - Math.exp(-deltaSeconds / TALKER_EASE_SECONDS);
    this.crowd.talkers.forEach((_talker, index) => {
      const speaking = index === this.talking && this.narration.speaking !== null;
      let glow = 0;
      if (asking) {
        glow = speaking
          ? TALKER_GLOW.speaking
          : index === pointed
            ? TALKER_GLOW.pointed
            : this.asked.has(index)
              ? TALKER_GLOW.asked
              : TALKER_GLOW.open;
      }
      const turn = asking && index === this.talking ? 1 : 0;
      if (this.talkerGlow[index] === glow && this.talkerTurn[index] === turn) {
        return;
      }
      this.talkerGlow[index] = approach(this.talkerGlow[index], glow, ease);
      this.talkerTurn[index] = approach(this.talkerTurn[index], turn, ease);
      this.crowd.showTalker(index, this.talkerGlow[index], this.talkerTurn[index], SQUARE);
    });
  }

  /**
   * Tuż przed kwestią: napisy stają przed graczem, a kwestia postaci dostaje drogę głosu
   * z kierunku mówiącego (wezwanie: przez megafon, z kierunku głośników).
   */
  private onLineStart(line: string): VoiceRoute | null {
    if (this.angleToSlot() > REANCHOR_AT_LINE) {
      this.anchorSlot();
    }
    const { audio } = this.context;
    this.voiceFrom = null;
    if (line === CALL_LINE) {
      this.voiceFrom = SPEAKERS;
      this.megaphone ??= audio.createVoiceRoute('megaphone');
      this.aimVoice();
      return this.megaphone;
    }
    if (line === GATE_LINES[0] || line === GATE_LINES[1]) {
      // Stoczniowiec przy bramie mówi także wtedy, gdy rozmowę zaczęła scena.
      this.talking = this.gateWorker;
      this.markTalkers();
    }
    if (line === BROTHER_LINE) {
      this.voiceFrom = BROTHER.do;
    } else if (this.talking >= 0 && data.teksty[line]?.kto !== 'lektor') {
      this.voiceFrom = this.crowd.talkers[this.talking] ?? null;
    }
    if (!this.voiceFrom) {
      return null;
    }
    this.voice ??= audio.createVoiceRoute('voice');
    this.aimVoice();
    return this.voice;
  }

  private onLineEnd(line: string): void {
    this.voiceFrom = null;
    if (line === TALKER_LINES.woman || line === TALKER_LINES.man) {
      // Mieszkaniec odesłał gracza do stoczniowców przy bramie.
      if (this.talking >= 0) {
        this.asked.add(this.talking);
      }
      this.talking = -1;
      this.referred = true;
      if (!this.gateTalk) {
        this.pointing.setEnabled(true);
      }
      this.markTalkers();
      this.machine.progress();
    }
    if (line !== SHEETS_LINE) {
      // Po kwestii o kartkach etap kończy się z opóźnieniem (openStage).
      this.machine.emit(`koniec_kwestii:${line}`);
    }
    if (line === GATE_LINES[1] || line === 'L2-06') {
      const done = this.assistDone;
      this.assistDone = null;
      done?.();
    }
  }

  /** Kierunek głosu postaci względem głowy gracza, raz na klatkę. */
  private aimVoice(): void {
    const from = this.voiceFrom;
    if (!from) {
      return;
    }
    const heard = this.hear(from.x, from.z);
    (from === SPEAKERS ? this.megaphone : this.voice)?.aim(heard.side, heard.behind);
  }

  // ── Paczka ───────────────────────────────────────────────────────────────────────────

  /** Paczka leży w dłoni gracza: przed kontrolerem, zwrócona tam, gdzie on wskazuje. */
  private holdParcel(): void {
    if (this.parcel.state !== 'held') {
      return;
    }
    const { hands, world } = this.context;
    const hand = hands.left.connected ? hands.left : hands.right.connected ? hands.right : null;
    this.parcelHand = hand;
    if (hand) {
      world.player.raySpaces[hand.side].getWorldQuaternion(this.turn);
      this.offset.set(0, 0, -PARCEL.przed_dlonia).applyQuaternion(this.turn);
      this.point.copy(hand.position).add(this.offset);
      this.point.y += PARCEL.nad_dlonia;
      this.group.worldToLocal(this.point);
      this.turn.premultiply(this.groupTurn.copy(this.group.quaternion).invert());
    } else {
      // Bez kontrolera paczka wisi przed graczem, żeby scenę dało się obejrzeć do końca.
      const free = PARCEL.bez_kontrolera;
      const sin = Math.sin(this.gaze);
      const cos = Math.cos(this.gaze);
      this.point.set(
        this.head.x - sin * free.przed_graczem + cos * free.w_bok,
        this.head.y - free.ponizej_oczu,
        this.head.z - cos * free.przed_graczem - sin * free.w_bok,
      );
      this.turn.setFromAxisAngle(this.offset.set(0, 1, 0), this.gaze);
    }
    this.parcel.hold(this.point, this.turn);
    this.parcel.setLight(figureLight(this.point.x, this.point.z, this.color));
  }

  /** Czy przód paczki dotknął płaszczyzny prętów w pasie przy bracie. */
  private parcelAtBars(): boolean {
    const front = this.parcel.front(this.point);
    const zone = PARCEL.przy_bracie;
    return (
      front.z <= GATE.z &&
      front.x >= BROTHER.do.x - zone.w_lewo &&
      front.x <= BROTHER.do.x + zone.w_prawo &&
      front.y >= zone.y_od &&
      front.y <= zone.y_do
    );
  }

  /** Kierunek, w którym brat stoi przy kracie: twarzą do miejsca gracza (rad). */
  private brotherFacing(): number {
    return Math.atan2(BARS.x - BROTHER.do.x, BARS.z - BROTHER.do.z);
  }

  /** Miejsce paczki w rękach brata (układ sceny). */
  private brotherHands(): Vector3 {
    const facing = this.brotherFacing();
    const held = PARCEL.u_brata;
    return new Vector3(
      BROTHER.do.x + Math.sin(facing) * held.przed_nim,
      held.wysokosc,
      BROTHER.do.z + Math.cos(facing) * held.przed_nim,
    );
  }

  /** Paczka rusza do brata. `byPlayer`: podał ją gracz, a nie scena po limicie czasu. */
  private giveParcel(byPlayer: boolean): void {
    this.parcel.give(this.brotherHands(), this.brotherFacing());
    this.crowd.setBrotherWaving(false);
    this.narration.drop(INSTRUCTION['S2-4']);
    this.machine.progress();
    if (byPlayer) {
      // Wyraźne potwierdzenie: dźwięk i wibracja w dłoni, która podała paczkę.
      this.context.confirm();
      this.parcelHand?.pulse(0.9, 160);
    }
  }

  /** Paczka jest w rękach brata: brat dziękuje, potem mówi lektor. */
  private onGiven(): void {
    this.narration.add({ line: BROTHER_LINE }, { line: 'L2-06' });
  }

  // ── Plansza ──────────────────────────────────────────────────────────────────────────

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
      distance: BOARD.litery_z_odleglosci,
      width: BOARD.szerokosc,
      measurement,
      confirm: () => this.context.confirm(),
      onChoice: (event) => this.machine.emit(event),
    });
    this.placeBoard();
  }

  /**
   * Stawia planszę przed graczem, w wolnym miejscu między nim a bramą: środek nieco poniżej
   * oczu, a przyciski nie niżej niż `najnizej` nad ziemią sceny.
   */
  private placeBoard(): void {
    const board = this.board;
    if (!board) {
      return;
    }
    const center = Math.max(
      this.head.y - BOARD.ponizej_oczu,
      BOARD.najnizej + board.below + board.height / 2,
    );
    board.object.position.set(
      this.head.x - Math.sin(this.gaze) * BOARD.odleglosc,
      center,
      this.head.z - Math.cos(this.gaze) * BOARD.odleglosc,
    );
    board.object.rotation.y = this.gaze;
  }
}

/** Ramka na płaszczyźnie prętów, po stronie gracza: cztery cienkie listwy. */
function buildFrame(): Mesh<BufferGeometry, MeshBasicMaterial> {
  const mark = PARCEL.wskaznik;
  const width = mark.x_do - mark.x_od;
  const height = mark.y_do - mark.y_od;
  const thickness = mark.grubosc;
  const frame = new Mesh<BufferGeometry, MeshBasicMaterial>(
    new BoxGeometry(width + thickness, thickness, thickness),
    new MeshBasicMaterial({
      color: UI_COLORS.accent,
      transparent: true,
      toneMapped: false,
      fog: false,
    }),
  );
  // Dolna listwa jest siatką główną; pozostałe trzy korzystają z tego samego materiału.
  frame.position.set((mark.x_od + mark.x_do) / 2, mark.y_od, GATE.z + mark.przed_pretami);
  const top = new Mesh(frame.geometry, frame.material);
  top.position.y = height;
  const sideGeometry = new BoxGeometry(thickness, height, thickness);
  for (const side of [-1, 1]) {
    const post = new Mesh(sideGeometry, frame.material);
    post.position.set((side * width) / 2, height / 2, 0);
    frame.add(post);
  }
  frame.add(top);
  return frame;
}

/** Najkrótszy obrót z kierunku `from` do `to` (rad, ze znakiem). */
function turnBetween(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

/** Krok od `from` w stronę `to`; blisko celu wartość staje dokładnie na nim. */
function approach(from: number, to: number, share: number): number {
  const next = from + (to - from) * share;
  return Math.abs(next - to) < 0.002 ? to : next;
}

/** Liczba z podaną liczbą miejsc po przecinku, w polskim zapisie. */
function decimal(value: number, digits = 1): string {
  return value.toFixed(digits).replace('.', ',');
}
