/**
 * Sygnalista na placu: stylizowana postać z brył, bez rysów twarzy (03_SCENY.md).
 * Stoi twarzą do żurawia i pokazuje rękami, w którą stronę prowadzić ładunek: jedna ręka
 * z tarczą sygnałową wskazuje kierunek, druga zatacza łuk nad głową w tę samą stronę.
 * Z kabiny widać go z ok. 55 m, dlatego ten sam kierunek powtarza ślad strzałek na
 * nawierzchni, który zaczyna się przy nim (trail.ts).
 *
 * Postać stoi w układzie stoczni i jest fikcyjna, tak jak mówi plansza końcowa sceny.
 */
import { Group, Mesh, type BufferGeometry, type Material } from '@iwsdk/core';
import { ShapeBatch } from '../../engine/shape-batch';
import { DAWN } from './palette';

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
/** Bok kwadratowej tarczy sygnałowej (m). Z kabiny widać ją z ok. 55 m, stąd jej wielkość. */
const PADDLE = 0.55;

export class Signaller {
  /** Postać; dziecko układu stoczni. Przód postaci to oś +Z jej układu. */
  readonly object = new Group();
  pose: SignalPose = 'idle';

  private readonly body: Mesh;
  /** Ręka po stronie +X postaci wskazuje kierunek; druga macha. */
  private readonly pointing: Mesh;
  private readonly waving: Mesh;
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
    this.object.add(this.body, this.pointing, this.waving);

    this.object.position.set(x, 0, z);
    this.object.rotation.y = Math.atan2(-x, -z);
    this.settle(1);
  }

  update(deltaSeconds: number): void {
    this.time += deltaSeconds;
    this.settle(Math.min(1, ARM_SPEED * deltaSeconds));
  }

  dispose(): void {
    this.body.geometry.dispose();
    this.pointing.geometry.dispose();
    this.waving.geometry.dispose();
  }

  /** Przesuwa ręce w stronę bieżącej pozy o część `share` pozostałej drogi. */
  private settle(share: number): void {
    let point = REST_ANGLE;
    let wave = -REST_ANGLE;
    if (this.pose === 'direction') {
      const phase = this.time * Math.PI * 2 * WAVE_HZ;
      // Ręka wskazująca: poziomo w bok, z lekkim pompowaniem.
      point = Math.PI / 2 + 0.14 * Math.sin(phase);
      // Druga ręka: od pionu nad głową szerokim łukiem w stronę wskazanego kierunku i z powrotem.
      const swing = 0.5 - 0.5 * Math.cos(phase);
      wave = Math.PI - 0.1 - swing * 1.3;
    }
    this.pointing.rotation.z += (point - this.pointing.rotation.z) * share;
    this.waving.rotation.z += (wave - this.waving.rotation.z) * share;
  }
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
