/**
 * Kartki w tłumie (03_SCENY.md, etap S2-3: w tłumie przechodzą z rąk do rąk kartki bez
 * czytelnej treści).
 *
 * Kartka to gładki, jasny prostokąt bez żadnych znaków. Każda wędruje własną drogą z danych
 * układu, od postaci do postaci. Po ostatnim przejściu znika, a od początku drogi rusza
 * następna. Kartki zostają w tłumie przed bramą: żadna nie przechodzi przez kratę.
 * Wszystkie rysuje jedno wywołanie rysowania.
 */
import {
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Euler,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3,
} from '@iwsdk/core';
import { LAYOUT } from './layout';
import { figureLight } from './light';
import type { Spot } from './spots';

const SHEETS = LAYOUT.kartki;
const [WIDTH, HEIGHT] = SHEETS.wymiary;

const PAPER = 0xf3ecd8;
/** Kartka jest trzymana przed postacią, w tej odległości od jej osi (m). */
const HELD_AHEAD = 0.2;
/** W połowie przejścia kartka unosi się o tyle (m). */
const ARC = 0.1;
/** Pochylenie kartki w dłoniach (rad): zwrócona w górę i ku trzymającemu. */
const TILT = -0.95;
/** Czas, w którym kartka pojawia się i znika (s). */
const APPEAR_SECONDS = 0.35;
/** Kartka jest nieco jaśniejsza niż ubrania wokół, żeby było ją widać w półmroku. */
const LIGHT_GAIN = 1.35;

/** Miejsce, w którym kartkę trzyma jedna postać, i kierunek tej postaci. */
interface Hold {
  readonly position: Vector3;
  readonly heading: number;
}

/**
 * Droga jednej kartki przez tłum: postacie stojące najbliżej kolejnych punktów z danych.
 * Punkt, przy którym nikt nie stoi, jest pomijany; droga kończy się wcześniej, gdy do
 * następnej postaci jest za daleko, żeby podać kartkę z ręki do ręki.
 */
function buildPath(spots: readonly Spot[], points: readonly { x: number; z: number }[]): Hold[] {
  const path: Hold[] = [];
  const used = new Set<Spot>();
  let previous: Spot | undefined;
  for (const point of points) {
    let holder: Spot | undefined;
    let nearest: number = SHEETS.przyciaganie;
    for (const spot of spots) {
      const distance = Math.hypot(spot.x - point.x, spot.z - point.z);
      if (distance < nearest) {
        nearest = distance;
        holder = spot;
      }
    }
    if (!holder || used.has(holder)) {
      continue;
    }
    if (
      previous &&
      Math.hypot(holder.x - previous.x, holder.z - previous.z) > SHEETS.najdalej_do_sasiada
    ) {
      break;
    }
    used.add(holder);
    previous = holder;
    path.push({
      position: new Vector3(
        holder.x + Math.sin(holder.heading) * HELD_AHEAD,
        SHEETS.wysokosc,
        holder.z + Math.cos(holder.heading) * HELD_AHEAD,
      ),
      heading: holder.heading,
    });
  }
  return path;
}

export class PassingSheets {
  /** Kartki; dziecko układu sceny. */
  readonly object: InstancedMesh<PlaneGeometry, MeshBasicMaterial>;

  private readonly paths: Hold[][];
  /** Czas każdej kartki na jej drodze (s); ujemny: kartka jeszcze nie ruszyła. */
  private readonly clocks: number[];
  private readonly matrix = new Matrix4();
  private readonly position = new Vector3();
  private readonly turn = new Quaternion();
  private readonly euler = new Euler(0, 0, 0, 'YXZ');
  private readonly scale = new Vector3();
  private readonly color = new Color();
  private readonly paper = new Color(PAPER);
  private running = false;

  constructor(spots: readonly Spot[]) {
    this.paths = SHEETS.drogi
      .map((points) => buildPath(spots, points))
      .filter((path) => path.length > 1);
    this.clocks = this.paths.map((_path, index) => -index * SHEETS.odstep_startu_s);
    this.object = new InstancedMesh(
      new PlaneGeometry(WIDTH, HEIGHT),
      new MeshBasicMaterial({ side: DoubleSide, toneMapped: false }),
      Math.max(1, this.paths.length),
    );
    this.object.instanceMatrix.setUsage(DynamicDrawUsage);
    this.object.frustumCulled = false;
    this.object.visible = false;
  }

  /** Liczba dróg, którymi wędrują kartki. */
  get count(): number {
    return this.paths.length;
  }

  /** Kartki ruszają od początku swoich dróg. */
  start(): void {
    this.running = true;
    this.paths.forEach((_path, index) => {
      this.clocks[index] = -index * SHEETS.odstep_startu_s;
    });
  }

  stop(): void {
    this.running = false;
    this.object.visible = false;
  }

  update(deltaSeconds: number): void {
    if (!this.running) {
      return;
    }
    const leg = SHEETS.postoj_s + SHEETS.przelot_s;
    this.paths.forEach((path, index) => {
      const total = (path.length - 1) * leg + SHEETS.postoj_s;
      let clock = this.clocks[index] + deltaSeconds;
      if (clock > total + APPEAR_SECONDS) {
        // Kartka doszła do końca drogi: następna rusza od początku.
        clock = -SHEETS.odstep_startu_s;
      }
      this.clocks[index] = clock;

      let size = 0;
      if (clock >= 0) {
        const step = Math.min(path.length - 2, Math.floor(clock / leg));
        const within = clock - step * leg;
        const share = Math.min(1, Math.max(0, (within - SHEETS.postoj_s) / SHEETS.przelot_s));
        const eased = share * share * (3 - 2 * share);
        const from = path[step];
        const to = path[step + 1];
        this.position.lerpVectors(from.position, to.position, eased);
        this.position.y += ARC * Math.sin(Math.PI * eased);
        const heading = from.heading + turnBetween(from.heading, to.heading) * eased;
        this.euler.set(TILT, heading, 0);
        this.turn.setFromEuler(this.euler);
        size = Math.min(
          1,
          clock / APPEAR_SECONDS,
          (total + APPEAR_SECONDS - clock) / APPEAR_SECONDS,
        );
        figureLight(this.position.x, this.position.z, this.color)
          .multiplyScalar(LIGHT_GAIN)
          .multiply(this.paper);
        this.object.setColorAt(index, this.color);
      }
      this.matrix.compose(this.position, this.turn, this.scale.setScalar(Math.max(0, size)));
      this.object.setMatrixAt(index, this.matrix);
    });
    this.object.visible = this.paths.length > 0;
    this.object.instanceMatrix.needsUpdate = true;
    if (this.object.instanceColor) {
      this.object.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    this.object.removeFromParent();
    this.object.geometry.dispose();
    this.object.material.dispose();
    this.object.dispose();
  }
}

/** Najkrótszy obrót z kierunku `from` do `to` (rad). */
function turnBetween(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}
