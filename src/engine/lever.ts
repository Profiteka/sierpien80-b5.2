/**
 * Dźwignia chwytana dłonią: jedna oś, powrót do położenia środkowego po puszczeniu.
 *
 * Chwyt: dłoń przy gałce i zaciśnięcie (przycisk chwytu albo spust). Dźwignia podąża
 * za dłonią w granicach wychylenia; nie przesuwa ani nie obraca gracza.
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
/** Rozjaśnienie całego ramienia: dłoń w zasięgu i dźwignia w dłoni. */
const GLOW_NEAR = new Color(0x4a3a12);
const GLOW_HELD = new Color(0x8f7f55);
const GLOW_NONE = new Color(0x000000);
/** Wychylenia mniejsze od tej wartości liczą się jako zero. */
const DEAD_ZONE = 0.08;
/** Szybkość powrotu do środka po puszczeniu (1/s). */
const RETURN_RATE = 9;
/** Dłoń dalej niż tyle metrów od gałki puszcza dźwignię. */
const BREAK_DISTANCE = 0.35;

export class Lever {
  /** Podstawa dźwigni. Oś obrotu ramienia leży w początku układu, ramię wskazuje +Y. */
  readonly object = new Group();

  private readonly arm: Mesh<BufferGeometry, MeshLambertMaterial>;
  private readonly options: Required<LeverOptions>;
  private readonly local = new Vector3();
  private readonly knobWorld = new Vector3();
  private angle = 0;
  private grabOffset = 0;
  private holder: Hand | null = null;
  private atLimit = false;

  constructor(options: LeverOptions) {
    this.options = {
      length: 0.22,
      maxAngle: Math.PI / 6,
      grabRadius: 0.1,
      base: true,
      ...options,
    };
    const { length } = this.options;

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

  update(deltaSeconds: number, hands: Hands): void {
    this.arm.updateWorldMatrix(true, false);
    this.knobWorld.set(0, this.options.length, 0);
    this.arm.localToWorld(this.knobWorld);

    if (this.holder) {
      const hand = this.holder;
      const tooFar = hand.position.distanceTo(this.knobWorld) > BREAK_DISTANCE;
      if (!hand.connected || !hand.holding || tooFar) {
        this.release();
      }
    }

    let near = false;
    for (const hand of hands.both) {
      // Dłoń, która trzyma inną dźwignię, nie podświetla ani nie chwyta następnej.
      if (!hand.connected || (hand.busy && hand !== this.holder)) {
        continue;
      }
      const inReach = hand.position.distanceTo(this.knobWorld) < this.options.grabRadius;
      near ||= inReach;
      if (!this.holder && inReach && hand.holdStarted) {
        this.holder = hand;
        hand.busy = true;
        this.grabOffset = this.angle - this.handAngle(hand);
        hand.pulse(0.6, 40);
      }
    }

    const { maxAngle } = this.options;
    if (this.holder) {
      const wanted = this.handAngle(this.holder) + this.grabOffset;
      this.angle = Math.min(maxAngle, Math.max(-maxAngle, wanted));
      const atLimit = Math.abs(this.angle) >= maxAngle;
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
    this.arm.material.emissive.copy(this.holder ? GLOW_HELD : near ? GLOW_NEAR : GLOW_NONE);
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

  /** Kąt, pod jakim dłoń widać z osi obrotu, w płaszczyźnie ruchu dźwigni. */
  private handAngle(hand: Hand): number {
    this.object.worldToLocal(this.local.copy(hand.position));
    const sideways = this.options.axis === 'z' ? -this.local.z : this.local.x;
    return Math.atan2(sideways, Math.max(0.02, this.local.y));
  }
}
