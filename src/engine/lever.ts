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
  SphereGeometry,
  Vector3,
} from '@iwsdk/core';
import { disposeObject } from './dispose';
import type { Hand, Hands } from './hands';

export interface LeverOptions {
  /** Kierunek ruchu gałki w układzie podstawy: 'z' = od siebie / do siebie, 'x' = w lewo / w prawo. */
  axis: 'x' | 'z';
  /** Długość ramienia w metrach. */
  length?: number;
  /** Największe wychylenie w radianach. */
  maxAngle?: number;
  /** Zasięg chwytu wokół gałki w metrach. */
  grabRadius?: number;
}

const KNOB_COLOR = new Color(0xf2b441);
const KNOB_COLOR_NEAR = new Color(0xfff3c4);
const KNOB_COLOR_HELD = new Color(0xffffff);
/** Wychylenia mniejsze od tej wartości liczą się jako zero. */
const DEAD_ZONE = 0.08;
/** Szybkość powrotu do środka po puszczeniu (1/s). */
const RETURN_RATE = 9;
/** Dłoń dalej niż tyle metrów od gałki puszcza dźwignię. */
const BREAK_DISTANCE = 0.35;

export class Lever {
  /** Podstawa dźwigni. Oś obrotu ramienia leży w początku układu. */
  readonly object = new Group();

  private readonly arm = new Group();
  private readonly knob: Mesh<SphereGeometry, MeshLambertMaterial>;
  private readonly options: Required<LeverOptions>;
  private readonly local = new Vector3();
  private readonly knobWorld = new Vector3();
  private angle = 0;
  private grabOffset = 0;
  private holder: Hand | null = null;
  private atLimit = false;

  constructor(options: LeverOptions) {
    this.options = { length: 0.22, maxAngle: Math.PI / 6, grabRadius: 0.12, ...options };
    const { length } = this.options;

    const metal = new MeshLambertMaterial({ color: 0x9aa6b4 });
    const dark = new MeshLambertMaterial({ color: 0x2b3442 });

    const base = new Mesh(new CylinderGeometry(0.05, 0.06, 0.03, 20), dark);
    base.position.y = -0.015;
    const rod = new Mesh(new CylinderGeometry(0.011, 0.011, length, 10), metal);
    rod.position.y = length / 2;
    this.knob = new Mesh(
      new SphereGeometry(0.034, 20, 14),
      new MeshLambertMaterial({ color: KNOB_COLOR.clone() }),
    );
    this.knob.position.y = length;

    this.arm.add(rod, this.knob);
    this.object.add(base, this.arm);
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

  update(deltaSeconds: number, hands: Hands): void {
    this.knob.getWorldPosition(this.knobWorld);

    if (this.holder) {
      const hand = this.holder;
      const tooFar = hand.position.distanceTo(this.knobWorld) > BREAK_DISTANCE;
      if (!hand.connected || !hand.holding || tooFar) {
        this.holder = null;
      }
    }

    let near = false;
    for (const hand of hands.both) {
      if (!hand.connected) {
        continue;
      }
      const inReach = hand.position.distanceTo(this.knobWorld) < this.options.grabRadius;
      near ||= inReach;
      if (!this.holder && inReach && hand.holdStarted) {
        this.holder = hand;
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
    this.knob.material.color.copy(
      this.holder ? KNOB_COLOR_HELD : near ? KNOB_COLOR_NEAR : KNOB_COLOR,
    );
  }

  dispose(): void {
    disposeObject(this.object);
  }

  /** Kąt, pod jakim dłoń widać z osi obrotu, w płaszczyźnie ruchu dźwigni. */
  private handAngle(hand: Hand): number {
    this.object.worldToLocal(this.local.copy(hand.position));
    const sideways = this.options.axis === 'z' ? -this.local.z : this.local.x;
    return Math.atan2(sideways, Math.max(0.02, this.local.y));
  }
}
