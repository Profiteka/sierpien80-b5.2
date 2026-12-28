/**
 * Paczka z jedzeniem (03_SCENY.md: gracz trzyma ją w dłoni i przekazuje, wsuwając dłoń
 * z paczką między pręty przy bracie).
 *
 * Paczka z brył: papier pakowy i dwie opaski sznurka, bez napisów. Scena podaje jej miejsce
 * w dłoni gracza. Gdy przód paczki dotknie płaszczyzny prętów przy bracie, paczka przelatuje
 * przez najbliższą przerwę między prętami do jego rąk i tam zostaje.
 */
import { Color, Group, Mesh, MeshLambertMaterial, Quaternion, Vector3 } from '@iwsdk/core';
import { ShapeBatch } from '../../engine/shape-batch';
import { GATE, GATE_FRAME, LAYOUT, gateGap } from './layout';

const PARCEL = LAYOUT.paczka;
const [WIDTH, HEIGHT, LENGTH] = PARCEL.wymiary;

const PAPER = 0xb98f5e;
const STRING = 0xe9dcc0;
/** Miejsce każdej z dwóch opasek sznurka: odległość od środka paczki jako część jej długości. */
const STRING_AT = 0.24;
/** Paczka w dłoni nie jest ciemniejsza niż tyle, żeby gracz widział ją także z dala od lamp. */
const LIGHT_FLOOR = 0.5;
const LIGHT_GAIN = 1.5;
/** Pierwsza część przelotu prowadzi do przerwy między prętami; reszta do rąk brata. */
const TO_GAP_SHARE = 0.35;
/** Środkowa poprzeczka bramy i dolna: paczka przechodzi nad nimi albo między nimi (m). */
const CROSSBARS = { middle: 1.02, low: 0.16 } as const;
const CLEARANCE = 0.03;

export type ParcelState = 'held' | 'flying' | 'given';

export class Parcel {
  /** Paczka; dziecko układu sceny. */
  readonly object = new Group();
  state: ParcelState = 'held';

  private readonly material = new MeshLambertMaterial({ vertexColors: true });
  private readonly mesh: Mesh;
  private readonly from = new Vector3();
  private readonly gap = new Vector3();
  private readonly to = new Vector3();
  private readonly fromTurn = new Quaternion();
  private readonly toTurn = new Quaternion();
  private readonly point = new Vector3();
  private flight = 0;

  constructor() {
    const shapes = new ShapeBatch();
    // Długa oś paczki to oś Z: przód paczki wskazuje −Z, tak jak promień kontrolera.
    shapes.box([WIDTH, HEIGHT, LENGTH], [0, 0, 0], PAPER);
    // Sznurek: dwie równoległe opaski w poprzek paczki, odrobinę większe od pudełka. Opaski
    // się nie krzyżują, więc paczka nie niesie żadnego znaku (docs/DECYZJE.md, D-75).
    for (const along of [-1, 1]) {
      shapes.box(
        [WIDTH + 0.006, HEIGHT + 0.006, 0.012],
        [0, 0, along * LENGTH * STRING_AT],
        STRING,
      );
    }
    this.mesh = new Mesh(shapes.build(), this.material);
    this.object.add(this.mesh);
  }

  /** Barwa światła w miejscu, w którym jest paczka. */
  setLight(light: Color): void {
    this.material.color.setRGB(
      Math.max(LIGHT_FLOOR, light.r * LIGHT_GAIN),
      Math.max(LIGHT_FLOOR, light.g * LIGHT_GAIN),
      Math.max(LIGHT_FLOOR, light.b * LIGHT_GAIN),
    );
  }

  /** Paczka w dłoni gracza: położenie środka i obrót w układzie sceny. */
  hold(position: Vector3, turn: Quaternion): void {
    if (this.state !== 'held') {
      return;
    }
    this.object.position.copy(position);
    this.object.quaternion.copy(turn);
  }

  /** Środek przedniej ściany paczki w układzie sceny. */
  front(target: Vector3): Vector3 {
    return target
      .set(0, 0, -LENGTH / 2)
      .applyQuaternion(this.object.quaternion)
      .add(this.object.position);
  }

  /**
   * Paczka rusza do rąk brata: najpierw do najbliższej przerwy między prętami, potem
   * do punktu `to`. `facing`: kierunek, w którym brat stoi (rad wokół osi Y).
   */
  give(to: Vector3, facing: number): void {
    if (this.state !== 'held') {
      return;
    }
    this.state = 'flying';
    this.flight = 0;
    this.from.copy(this.object.position);
    this.fromTurn.copy(this.object.quaternion);
    this.to.copy(to);
    this.toTurn.setFromAxisAngle(this.point.set(0, 1, 0), facing);
    this.gap.set(gateGap(this.from.x), passHeight(this.from.y), GATE.z);
  }

  /** Paczka od razu u brata (start sceny od późniejszego etapu). */
  placeGiven(to: Vector3, facing: number): void {
    this.state = 'given';
    this.object.position.copy(to);
    this.object.quaternion.setFromAxisAngle(this.point.set(0, 1, 0), facing);
  }

  /** Raz na klatkę. Zwraca `true` w klatce, w której paczka trafiła do rąk brata. */
  update(deltaSeconds: number): boolean {
    if (this.state !== 'flying') {
      return false;
    }
    this.flight = Math.min(1, this.flight + deltaSeconds / PARCEL.przelot_s);
    const eased = this.flight * this.flight * (3 - 2 * this.flight);
    if (eased < TO_GAP_SHARE) {
      this.object.position.lerpVectors(this.from, this.gap, eased / TO_GAP_SHARE);
    } else {
      this.object.position.lerpVectors(
        this.gap,
        this.to,
        (eased - TO_GAP_SHARE) / (1 - TO_GAP_SHARE),
      );
    }
    this.object.quaternion.slerpQuaternions(this.fromTurn, this.toTurn, eased);
    if (this.flight >= 1) {
      this.state = 'given';
      return true;
    }
    return false;
  }

  dispose(): void {
    this.object.removeFromParent();
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}

/**
 * Wysokość, na której paczka przechodzi między prętami: nad środkową poprzeczką bramy
 * albo pod nią, zależnie od tego, gdzie była dłoń gracza.
 */
function passHeight(y: number): number {
  const half = GATE_FRAME.size / 2 + HEIGHT / 2 + CLEARANCE;
  if (y >= CROSSBARS.middle) {
    return Math.max(y, CROSSBARS.middle + half);
  }
  return Math.min(Math.max(y, CROSSBARS.low + half), CROSSBARS.middle - half);
}
