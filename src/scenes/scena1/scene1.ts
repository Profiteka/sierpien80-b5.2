/**
 * Scena 1: kabina żurawia o świcie.
 *
 * Wersja robocza (zadania T11–T14): kabina na wysokości, otoczenie stoczni, trzy funkcje
 * żurawia i nauka dźwigni. Ładunek, kolejne etapy, mowa i tłum dochodzą w następnych zadaniach.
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
import sceneJson from '../../../content/scena1.json';
import type { Hum } from '../../engine/audio';
import type { HeadPose } from '../../engine/head-pose';
import { UI_COLORS } from '../../engine/palette';
import { readableSize } from '../../engine/readability';
import { TextPanel } from '../../engine/text-panel';
import type { SceneData } from '../../types/content';
import type { GameScene, SceneContext } from '../scene';
import { buildCabinGeometry } from './cabin';
import { CraneControls } from './controls';
import { Crane } from './crane';
import { AXIS_IN_CABIN, CABIN_FLOOR_HEIGHT, DEGREES } from './layout';
import { buildShipyardGeometry } from './shipyard';
import { Sky } from './sky';

const data: SceneData = sceneJson;
const texts = ui.scena1.nauka;

/** Słońce nisko nad wodą, po prawej stronie kierunku na bramę (stopnie). */
const SUN_DIRECTION = 72;
const SUN_ELEVATION = 6.5;
const LIGHT_ELEVATION = 18;

/**
 * Tablica z podpowiedzią stoi w kabinie nad progiem okna przedniego: poniżej linii
 * horyzontu i bramy, powyżej okna dolnego, przez które widać hak.
 */
const HINT = { x: 0, y: 0.77, z: -1.2, width: 1.3, tilt: 0.22 } as const;
/** Odległość oczu od tablicy z podpowiedzią (m): od niej zależy wielkość pisma. */
const HINT_DISTANCE = 1.25;
/** Po sprawdzeniu trzech dźwigni podpowiedź zostaje jeszcze tyle sekund. */
const HINT_LINGER_SECONDS = 5;

/** Co ile sekund scena sprawdza, czy gracz nadal siedzi w fotelu. */
const SEAT_CHECK_SECONDS = 0.5;
/** Głowa dalej niż tyle metrów od fotela oznacza, że gracz się przesiadł. */
const SEAT_RADIUS = 0.5;
/** Po tylu sekundach poza fotelem kabina ustawia się na nowo pod graczem (przez wygaszenie). */
const RESEAT_AFTER_SECONDS = 4;

/** Odstęp między wibracjami dźwigni podczas ruchu żurawia (s). */
const RUMBLE_SECONDS = 0.09;

export class Scene1 implements GameScene {
  readonly id = 'scena1' as const;
  readonly stageName: string;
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
  private readonly sky: Sky;
  private readonly hint: TextPanel;
  private readonly world: Scene;
  private readonly previousFog: Scene['fog'];
  private readonly backdrop: Object3D | null;

  private slewHum: Hum | null = null;
  private liftHum: Hum | null = null;
  private hintCount = -1;
  private hintLinger = 0;
  private rumble = 0;
  private seatCheck = 0;
  private awaySeconds = 0;
  private reseating = false;
  private disposed = false;

  constructor(private readonly context: SceneContext) {
    const stage = data.etapy.find((item) => item.id === data.etap_poczatkowy) ?? data.etapy[0];
    this.stageName = `${stage.id} · ${stage.nazwa}`;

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
      buildShipyardGeometry({ sunDirection: SUN_DIRECTION, loadAtStart: true }),
      this.material,
    );
    this.yard.position.set(AXIS_IN_CABIN.x, AXIS_IN_CABIN.y, AXIS_IN_CABIN.z);
    this.yard.add(shipyard, this.sky.object);
    this.cabin.add(this.yard, this.sky.ambient);

    this.hint = new TextPanel({
      width: HINT.width,
      padding: 0.04,
      background: UI_COLORS.panel,
      radius: 0.02,
      anchor: 'bottom',
      pixelsPerMeter: 1400,
    });
    this.hint.object.position.set(HINT.x, HINT.y, HINT.z);
    this.hint.object.rotation.x = -HINT.tilt;
    this.cabin.add(this.hint.object);
    this.refreshHint();

    // Mgła i tło należą do całej sceny 3D: po zakończeniu sceny wracają do stanu sprzed niej.
    this.world = context.world.scene;
    this.previousFog = this.world.fog;
    this.world.fog = this.sky.fog;
    this.backdrop = findBackdrop(this.world);
    if (this.backdrop) {
      // Scena rysuje własne niebo; domyślne tło tylko zabierałoby czas karcie graficznej.
      this.backdrop.visible = false;
    }
  }

  load(): Promise<void> {
    return Promise.resolve();
  }

  place(head: HeadPose): void {
    // Fotel staje pod głową gracza, a przód kabiny tam, gdzie gracz patrzy.
    this.cabin.position.set(head.position.x, 0, head.position.z);
    this.cabin.rotation.y = head.yaw;
    this.controls.fitTo(head.position.y);
    this.awaySeconds = 0;
  }

  begin(): void {
    this.slewHum = this.context.audio.createHum(62);
    this.liftHum = this.context.audio.createHum(88);
  }

  update(deltaSeconds: number): void {
    const { hands } = this.context;
    this.controls.update(deltaSeconds, hands);
    this.crane.update(deltaSeconds, this.controls.input);
    // Żuraw obrócony w prawo to otoczenie obrócone w lewo wokół osi żurawia.
    this.yard.rotation.y = this.crane.heading;

    const activity = this.crane.activity;
    this.slewHum?.set(activity.slew, activity.slew);
    this.liftHum?.set(Math.max(activity.reach, activity.hook), activity.hook);
    this.rumble += deltaSeconds;
    if (this.rumble >= RUMBLE_SECONDS) {
      this.rumble = 0;
      this.controls.pulse(activity, RUMBLE_SECONDS * 1000 + 20);
    }

    this.updateHint(deltaSeconds);
    this.watchSeat(deltaSeconds);
  }

  describe(): string {
    const eyes = CABIN_FLOOR_HEIGHT + this.context.head().position.y;
    const heading = Math.round(this.crane.heading / DEGREES);
    return (
      `kabina: oczy ${decimal(eyes)} m nad ziemią · obrót ${heading}° · ` +
      `wysięg ${decimal(this.crane.reach)} m · hak ${decimal(this.crane.hookHeight)} m`
    );
  }

  dispose(): void {
    this.disposed = true;
    this.slewHum?.stop();
    this.liftHum?.stop();
    this.world.fog = this.previousFog;
    if (this.backdrop) {
      this.backdrop.visible = true;
    }
    this.controls.dispose();
    this.hint.dispose();
    this.sky.dispose();
    this.root.destroy();
    this.cabin.removeFromParent();
    this.cabin.traverse((child) => {
      if (child instanceof Mesh) {
        child.geometry.dispose();
      }
    });
    this.material.dispose();
  }

  /** Podpowiedź: jak chwycić dźwignię i ile dźwigni gracz już sprawdził. */
  private refreshHint(): void {
    const count = this.controls.used.size;
    if (count === this.hintCount) {
      return;
    }
    this.hintCount = count;
    const size = readableSize(HINT_DISTANCE);
    if (count >= 3) {
      this.hint.setBlocks([{ text: texts.gotowe, size, weight: 700, align: 'center' }]);
      this.hintLinger = HINT_LINGER_SECONDS;
      this.context.confirm();
      return;
    }
    this.hint.setBlocks([
      {
        text: texts.tytul,
        size: size * 1.25,
        weight: 900,
        color: UI_COLORS.accent,
        align: 'center',
      },
      { text: texts.jak, size, align: 'center', gapBefore: size * 0.35 },
      {
        text: texts.postep.replace('{ile}', String(count)),
        size,
        weight: 700,
        align: 'center',
        gapBefore: size * 0.35,
      },
    ]);
  }

  private updateHint(deltaSeconds: number): void {
    this.refreshHint();
    if (this.hintLinger > 0) {
      this.hintLinger -= deltaSeconds;
      if (this.hintLinger <= 0) {
        this.hint.object.visible = false;
      }
    }
  }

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
        this.controls.fitTo(now.y);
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

/**
 * Domyślne tło sceny 3D: kopuła z gradientem dodawana przez zestaw na samym początku
 * kolejki rysowania. Brak takiego obiektu niczego nie zmienia.
 */
function findBackdrop(scene: Scene): Object3D | null {
  return scene.children.find((child) => child instanceof Mesh && child.renderOrder < -1e6) ?? null;
}
