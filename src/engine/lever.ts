/**
 * Dźwignia chwytana dłonią: jedna oś, powrót do położenia środkowego po puszczeniu.
 *
 * Chwyt: dłoń w pobliżu gałki i zaciśnięcie (przycisk chwytu albo spust). Dłoń nie musi
 * trafić dokładnie w gałkę: liczy się ruch dłoni od chwili chwytu, a nie jej położenie
 * względem dźwigni. Dźwignia nie przesuwa ani nie obraca gracza.
 */
import {
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshLambertMaterial,
  Vector3,
  type BufferGeometry,
} from '@iwsdk/core';
import { disposeObject } from './dispose';
import type { Hand, Hands } from './hands';
import { ShapeBatch } from './shape-batch';

export interface LeverOptions {
  /** Kierunek ruchu gałki w układzie podstawy: 'z' = od siebie / do siebie, 'x' = w lewo / w prawo. */
  axis: 'x' | 'z';
  /** Długość ramienia w metrach. */
  length?: number;
  /** Największe wychylenie w radianach. */
  maxAngle?: number;
  /** Zasięg chwytu wokół gałki w metrach. */
  grabRadius?: number;
  /** Czy dźwignia rysuje własną podstawę. Bez niej podstawę rysuje pulpit, na którym stoi. */
  base?: boolean;
}

const ROD_COLOR = 0x9aa6b4;
const KNOB_COLOR = 0xf2b441;
const BASE_COLOR = 0x2b3442;
/** Rozjaśnienie całego ramienia: dłoń w zasięgu, dźwignia w dłoni, podpowiedź sceny. */
const GLOW_NEAR = new Color(0x4a3a12);
const GLOW_HELD = new Color(0x8f7f55);
const GLOW_HINT = new Color(0x7a5c14);
const GLOW_NONE = new Color(0x000000);
/** Częstość pulsowania podpowiedzi (Hz). */
const HINT_PULSE_HZ = 1.4;
/** Wychylenia mniejsze od tej wartości liczą się jako zero. */
const DEAD_ZONE = 0.08;
/** Szybkość powrotu do środka po puszczeniu (1/s). */
const RETURN_RATE = 9;
/** Dłoń dalej niż tyle metrów od gałki puszcza dźwignię. */
const BREAK_DISTANCE = 0.45;

export class Lever {
  /** Podstawa dźwigni. Oś obrotu ramienia leży w początku układu, ramię wskazuje +Y. */
  readonly object = new Group();
  /** Podpowiedź sceny: nietrzymana dźwignia pulsuje światłem. */
  attention = false;

  private readonly arm: Mesh<BufferGeometry, MeshLambertMaterial>;
  private readonly options: Required<LeverOptions>;
  private readonly local = new Vector3();
  private readonly knobWorld = new Vector3();
  private readonly glow = new Color();
  /** Droga dłoni, która daje pełne wychylenie (m): tyle, ile przesuwa się sama gałka. */
  private readonly travel: number;
  private angle = 0;
  /** Położenie dłoni wzdłuż osi ruchu, które odpowiada środkowi dźwigni. */
  private anchor = 0;
  private holder: Hand | null = null;
  private near = false;
  private atLimit = false;
  private pulse = 0;

  constructor(options: LeverOptions) {
    this.options = {
      length: 0.22,
      maxAngle: Math.PI / 6,
      grabRadius: 0.16,
      base: true,
      ...options,
    };
    const { length, maxAngle } = this.options;
    this.travel = length * Math.sin(maxAngle);

    // Pręt i gałka to jedna siatka: jedno wywołanie rysowania na dźwignię.
    const shape = new ShapeBatch()
      .cylinder(0.011, 0.011, length, [0, length / 2, 0], ROD_COLOR, 10)
      .sphere(0.034, [0, length, 0], KNOB_COLOR, 16);
    this.arm = new Mesh(shape.build(), new MeshLambertMaterial({ vertexColors: true }));
    this.object.add(this.arm);

    if (this.options.base) {
      const base = new Mesh(
        new CylinderGeometry(0.05, 0.06, 0.03, 20),
        new MeshLambertMaterial({ color: BASE_COLOR }),
      );
      base.position.y = -0.015;
      this.object.add(base);
    }
  }

  /** Wychylenie od −1 do 1 po odjęciu strefy martwej. Dodatnie: od siebie albo w prawo. */
  get value(): number {
    const raw = this.angle / this.options.maxAngle;
    const magnitude = Math.abs(raw);
    if (magnitude < DEAD_ZONE) {
      return 0;
    }
    return (Math.sign(raw) * (magnitude - DEAD_ZONE)) / (1 - DEAD_ZONE);
  }

  /** Czy dźwignia jest teraz trzymana. */
  get held(): boolean {
    return this.holder !== null;
  }

  /** Dłoń, która trzyma dźwignię (do wibracji), albo `null`. */
  get holdingHand(): Hand | null {
    return this.holder;
  }

  /** Zasięg chwytu wokół gałki (m). */
  get grabRadius(): number {
    return this.options.grabRadius;
  }

  /** Odległość dłoni od gałki (m). Ważna po `prepare` w tej samej klatce. */
  distanceTo(hand: Hand): number {
    return hand.position.distanceTo(this.knobWorld);
  }

  /** Jedna dźwignia bez sąsiadek. Kilka dźwigni obok siebie obsługuje `updateLevers`. */
  update(deltaSeconds: number, hands: Hands): void {
    updateLevers([this], deltaSeconds, hands);
  }

  /** @internal Początek klatki: położenie gałki i puszczenie, gdy dłoń odeszła. */
  prepare(): void {
    this.arm.updateWorldMatrix(true, false);
    this.knobWorld.set(0, this.options.length, 0);
    this.arm.localToWorld(this.knobWorld);
    this.near = false;

    const hand = this.holder;
    if (hand && (!hand.connected || !hand.holding || this.distanceTo(hand) > BREAK_DISTANCE)) {
      this.release();
    }
  }

  /** @internal Dłoń jest w zasięgu tej dźwigni i żadna inna nie jest bliżej. */
  markNear(): void {
    this.near = true;
  }

  /** @internal Dłoń chwyta dźwignię w jej bieżącym położeniu. */
  grab(hand: Hand): void {
    this.holder = hand;
    hand.busy = true;
    this.anchor = this.alongAxis(hand) - (this.angle / this.options.maxAngle) * this.travel;
    hand.pulse(0.6, 40);
  }

  /** @internal Koniec klatki: ruch za dłonią albo powrót do środka, obrót ramienia i światło. */
  finish(deltaSeconds: number): void {
    const { maxAngle } = this.options;
    if (this.holder) {
      const offset = this.alongAxis(this.holder) - this.anchor;
      const limited = Math.min(this.travel, Math.max(-this.travel, offset));
      // Dłoń, która wyszła poza zakres, ciągnie punkt zaczepienia za sobą: dźwignia
      // rusza z oporu od razu, gdy dłoń zawraca.
      this.anchor += offset - limited;
      this.angle = (limited / this.travel) * maxAngle;
      const atLimit = Math.abs(limited) >= this.travel;
      if (atLimit && !this.atLimit) {
        this.holder.pulse(0.35, 25);
      }
      this.atLimit = atLimit;
    } else {
      this.angle *= Math.exp(-RETURN_RATE * deltaSeconds);
      if (Math.abs(this.angle) < 0.001) {
        this.angle = 0;
      }
      this.atLimit = false;
    }

    // Obrót o kąt ujemny pochyla ramię w stronę −Z (oś 'z') albo +X (oś 'x').
    if (this.options.axis === 'z') {
      this.arm.rotation.x = -this.angle;
    } else {
      this.arm.rotation.z = -this.angle;
    }

    if (this.holder) {
      this.glow.copy(GLOW_HELD);
    } else if (this.near) {
      this.glow.copy(GLOW_NEAR);
    } else if (this.attention) {
      this.pulse += deltaSeconds;
      const wave = 0.5 - 0.5 * Math.cos(this.pulse * HINT_PULSE_HZ * Math.PI * 2);
      this.glow.copy(GLOW_NONE).lerp(GLOW_HINT, wave);
    } else {
      this.pulse = 0;
      this.glow.copy(GLOW_NONE);
    }
    this.arm.material.emissive.copy(this.glow);
  }

  dispose(): void {
    this.release();
    disposeObject(this.object);
  }

  private release(): void {
    if (this.holder) {
      this.holder.busy = false;
      this.holder = null;
    }
  }

  /** Położenie dłoni wzdłuż osi ruchu gałki, w układzie podstawy (m). */
  private alongAxis(hand: Hand): number {
    this.object.worldToLocal(this.local.copy(hand.position));
    return this.options.axis === 'z' ? -this.local.z : this.local.x;
  }
}

/**
 * Obsługuje w jednej klatce grupę dźwigni stojących obok siebie. Wolna dłoń podświetla
 * i chwyta tę dźwignię, której gałka jest najbliżej, więc zasięgi chwytu mogą na siebie
 * zachodzić.
 */
export function updateLevers(levers: readonly Lever[], deltaSeconds: number, hands: Hands): void {
  for (const lever of levers) {
    lever.prepare();
  }
  for (const hand of hands.both) {
    // Dłoń, która trzyma dźwignię, nie podświetla ani nie chwyta następnej.
    if (!hand.connected || hand.busy) {
      continue;
    }
    let nearest: Lever | null = null;
    let nearestDistance = Infinity;
    for (const lever of levers) {
      if (lever.held) {
        continue;
      }
      const distance = lever.distanceTo(hand);
      if (distance < lever.grabRadius && distance < nearestDistance) {
        nearest = lever;
        nearestDistance = distance;
      }
    }
    if (nearest) {
      nearest.markNear();
      if (hand.holdStarted) {
        nearest.grab(hand);
      }
    }
  }
  for (const lever of levers) {
    lever.finish(deltaSeconds);
  }
}
