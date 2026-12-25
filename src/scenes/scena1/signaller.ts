/**
 * Sygnalista na placu: stylizowana postać z brył, bez rysów twarzy (03_SCENY.md).
 * Stoi twarzą do żurawia i pokazuje rękami, w którą stronę prowadzić ładunek: jedna ręka
 * z tarczą sygnałową wskazuje kierunek, druga zatacza łuk nad głową w tę samą stronę.
 * Z kabiny widać go z ok. 60 m, dlatego ten sam kierunek powtarzają strzałki na nawierzchni
 * obok niego: to podpowiedź wizualna sceny, widoczna tylko wtedy, gdy sygnalista daje znak.
 *
 * Postać stoi w układzie stoczni i jest fikcyjna, tak jak mówi plansza końcowa sceny.
 */
import {
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  type BufferGeometry,
  type Material,
} from '@iwsdk/core';
import { ShapeBatch } from '../../engine/shape-batch';
import { DAWN, MARKER } from './palette';

/** Co pokazuje sygnalista: nic albo kierunek, w którym ma jechać ładunek. */
export type SignalPose = 'idle' | 'direction';

/** Wysokość barków nad ziemią i ich odległość od osi ciała (m). */
const SHOULDER_HEIGHT = 1.46;
const SHOULDER_OFFSET = 0.27;
/** Szybkość przechodzenia rąk między pozami (1/s) i częstość machania (Hz). */
const ARM_SPEED = 4;
const WAVE_HZ = 0.7;
/** Ręce opuszczone: lekko odchylone od ciała, żeby tarcze nie wchodziły w nogi (rad). */
const REST_ANGLE = 0.3;
/** Bok kwadratowej tarczy sygnałowej (m). Z kabiny widać ją z ok. 60 m, stąd jej wielkość. */
const PADDLE = 0.55;
/** Strzałki na nawierzchni: odległość pierwszej od postaci, odstęp, głębokość, połowa rozpiętości i szerokość ramienia (m). */
const ARROWS = { first: 3.7, step: 2.5, depth: 1.7, halfSpan: 1.5, bar: 0.6, count: 3 } as const;
const ARROW_DIM = new Color(MARKER.target).multiplyScalar(0.55);

export class Signaller {
  /** Postać; dziecko układu stoczni. Przód postaci to oś +Z jej układu. */
  readonly object = new Group();
  pose: SignalPose = 'idle';

  private readonly body: Mesh;
  /** Ręka po stronie +X postaci wskazuje kierunek; druga macha. */
  private readonly pointing: Mesh;
  private readonly waving: Mesh;
  private readonly arrows: Mesh<BufferGeometry, MeshBasicMaterial>;
  private time = 0;

  /**
   * `x`, `z`: miejsce w układzie stoczni. Postać staje twarzą do osi żurawia, więc jej
   * strona +X wskazuje kierunek obrotu żurawia w prawo.
   */
  constructor(material: Material, x: number, z: number) {
    this.body = new Mesh(buildBodyGeometry(), material);
    this.pointing = new Mesh(buildArmGeometry(), material);
    this.waving = new Mesh(buildArmGeometry(), material);
    this.pointing.position.set(SHOULDER_OFFSET, SHOULDER_HEIGHT, 0);
    this.waving.position.set(-SHOULDER_OFFSET, SHOULDER_HEIGHT, 0);
    this.arrows = new Mesh(
      buildArrowGeometry(),
      new MeshBasicMaterial({ color: MARKER.target, fog: false }),
    );
    this.arrows.visible = false;
    this.object.add(this.body, this.pointing, this.waving, this.arrows);

    this.object.position.set(x, 0, z);
    this.object.rotation.y = Math.atan2(-x, -z);
    this.settle(1);
  }

  update(deltaSeconds: number): void {
    this.time += deltaSeconds;
    this.settle(Math.min(1, ARM_SPEED * deltaSeconds));
    const signalling = this.pose === 'direction';
    this.arrows.visible = signalling;
    if (signalling) {
      // Strzałki jaśnieją w rytm ruchu rąk.
      const wave = 0.5 - 0.5 * Math.cos(this.time * Math.PI * 2 * WAVE_HZ);
      this.arrows.material.color.copy(ARROW_DIM).lerp(ARROW_BRIGHT, wave);
    }
  }

  dispose(): void {
    this.body.geometry.dispose();
    this.pointing.geometry.dispose();
    this.waving.geometry.dispose();
    this.arrows.geometry.dispose();
    this.arrows.material.dispose();
  }

  /** Przesuwa ręce w stronę bieżącej pozy o część `share` pozostałej drogi. */
  private settle(share: number): void {
    let point = REST_ANGLE;
    let wave = -REST_ANGLE;
    if (this.pose === 'direction') {
      const phase = this.time * Math.PI * 2 * WAVE_HZ;
      // Ręka wskazująca: poziomo w bok, z lekkim pompowaniem.
      point = Math.PI / 2 + 0.14 * Math.sin(phase);
      // Druga ręka: od pionu nad głową do skosu w stronę wskazanego kierunku i z powrotem.
      const swing = 0.5 - 0.5 * Math.cos(phase);
      wave = Math.PI - 0.1 - swing * 1.05;
    }
    this.pointing.rotation.z += (point - this.pointing.rotation.z) * share;
    this.waving.rotation.z += (wave - this.waving.rotation.z) * share;
  }
}

const ARROW_BRIGHT = new Color(MARKER.target);

/**
 * Strzałki na nawierzchni po stronie +X postaci, zwrócone grotami w tę stronę.
 * Każda to dwa ukośne pasy; kolor nadaje materiał.
 */
function buildArrowGeometry(): BufferGeometry {
  const shapes = new ShapeBatch();
  const { first, step, depth, halfSpan, bar, count } = ARROWS;
  const bottom = 0.2;
  const top = 0.27;
  for (let index = 0; index < count; index += 1) {
    const back = first + index * step - depth / 2;
    const tip = back + depth;
    for (const side of [-1, 1]) {
      shapes.prism(
        [
          [back, side * halfSpan],
          [back + bar, side * halfSpan],
          [tip, 0],
          [tip - bar, 0],
        ],
        bottom,
        top,
        0xffffff,
      );
    }
  }
  return shapes.build();
}

/** Tułów, nogi, głowa bez twarzy, kask i jasne koło na ziemi, na którym stoi sygnalista. */
function buildBodyGeometry(): BufferGeometry {
  const shapes = new ShapeBatch();
  // Jasne koło na nawierzchni: po nim widać z kabiny, gdzie stoi sygnalista.
  shapes.cylinder(2.1, 2.1, 0.06, [0, 0.19, 0], DAWN.signalSpot, 32);
  shapes.cylinder(1.7, 1.7, 0.07, [0, 0.2, 0], DAWN.yard, 32);
  for (const side of [-1, 1]) {
    shapes.box([0.17, 0.86, 0.2], [side * 0.11, 0.66, 0], DAWN.workerLegs);
    shapes.box([0.19, 0.1, 0.3], [side * 0.11, 0.28, 0.04], DAWN.hook);
  }
  // Kamizelka w kolorze ostrzegawczym na kombinezonie.
  shapes.box([0.46, 0.62, 0.26], [0, 1.4, 0], DAWN.signalVest);
  shapes.box([0.5, 0.1, 0.28], [0, 1.12, 0], DAWN.workerLegs);
  shapes.cylinder(0.06, 0.07, 0.1, [0, 1.75, 0], DAWN.workerSkin, 8);
  shapes.sphere(0.125, [0, 1.87, 0], DAWN.workerSkin, 12);
  // Kask: czasza i rondo.
  shapes.cylinder(0.11, 0.135, 0.11, [0, 1.955, 0], DAWN.workerHelmet, 14);
  shapes.cylinder(0.165, 0.165, 0.025, [0, 1.9, 0.02], DAWN.workerHelmet, 14);
  return shapes.build();
}

/**
 * Ręka: początek układu w barku, ramię zwisa w dół. Obrót wokół osi Z unosi ją w bok.
 * W dłoni kwadratowa tarcza sygnałowa bez żadnych znaków, zwrócona płaską stroną do żurawia.
 */
function buildArmGeometry(): BufferGeometry {
  const shapes = new ShapeBatch();
  shapes.box([0.12, 0.62, 0.12], [0, -0.31, 0], DAWN.workerSuit);
  shapes.box([0.14, 0.15, 0.14], [0, -0.68, 0], DAWN.workerGlove);
  shapes.box([0.04, 0.3, 0.04], [0, -0.88, 0], DAWN.timber);
  shapes.box([PADDLE, PADDLE, 0.03], [0, -0.98 - PADDLE / 2, 0], DAWN.signalFlag);
  return shapes.build();
}
