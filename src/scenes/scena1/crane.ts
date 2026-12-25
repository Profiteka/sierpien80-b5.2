/**
 * Żuraw gracza: stan trzech funkcji (obrót, wysięg, hak) i ruchome części widoczne z kabiny
 * (wysięgnik kratowy, liny, zblocze z hakiem). Wszystko w układzie kabiny.
 *
 * Ruch jest płynny: prędkość narasta i maleje z ograniczonym przyspieszeniem, a przy końcach
 * zakresu żuraw sam zwalnia. Obrót zmienia tylko kierunek żurawia; obraz przesuwa scena,
 * obracając otoczenie wokół osi żurawia.
 */
import { Group, Mesh, type BufferGeometry, type Material } from '@iwsdk/core';
import { ShapeBatch } from '../../engine/shape-batch';
import type { ControlInput } from './controls';
import { AXIS_IN_CABIN, JIB, MOTION } from './layout';
import { DAWN } from './palette';

/** Szerokość kratownicy wysięgnika (m). */
const JIB_WIDTH = 1.3;
/** Odstęp węzłów kratownicy (m). */
const JIB_PANEL = 2.75;
/** Rozstaw dwóch lin haka (m). */
const ROPE_SPACING = 0.44;
/** Wysokość zblocza od dolnej krawędzi haka do zaczepu lin (m). */
const HOOK_BLOCK_HEIGHT = 2.1;
/** Odległość od końca zakresu, na której żuraw zaczyna zwalniać (m). */
const SOFT_STOP = 1.5;
/** Prędkość, z jaką hak sam wraca nad najniższe dozwolone położenie (m/s). */
const CLEARANCE_SPEED = 6;

export class Crane {
  /** Ruchome części żurawia; dziecko układu kabiny. */
  readonly object = new Group();

  /** Kierunek żurawia w radianach: 0 = na bramę, dodatni w prawo. */
  heading = MOTION.start.heading;
  /** Wysięg: odległość haka od osi obrotu (m). */
  reach = MOTION.start.reach;
  /** Wysokość dolnej krawędzi haka nad ziemią (m). */
  hookHeight = MOTION.start.hookHeight;

  /**
   * Najniższe położenie haka dozwolone w tej chwili (m nad ziemią). Ustawia je scena:
   * hak z ładunkiem nie schodzi tam, gdzie ładunek wszedłby w ziemię albo w inne bryły.
   */
  hookFloor = MOTION.hook.min;

  /** Bieżące prędkości: obrót (rad/s), wysięg i hak (m/s). */
  slewRate = 0;
  reachRate = 0;
  hookRate = 0;

  private readonly jib: Mesh;
  private readonly rope: Mesh;
  private readonly hook: Mesh;

  constructor(material: Material) {
    this.jib = new Mesh(buildJibGeometry(), material);
    this.jib.position.set(JIB.pivot.x, JIB.pivot.y, JIB.pivot.z);
    this.rope = new Mesh(buildRopeGeometry(), material);
    this.hook = new Mesh(buildHookGeometry(), material);
    // Ruchome części zmieniają położenie co klatkę; liny bywają bardzo długie i cienkie.
    this.rope.frustumCulled = false;
    this.object.add(this.jib, this.rope, this.hook);
    this.place();
  }

  /** Prędkości jako ułamek prędkości największej, od 0 do 1 (do dźwięku i wibracji). */
  get activity(): { slew: number; reach: number; hook: number } {
    return {
      slew: Math.abs(this.slewRate) / MOTION.slew.speed,
      reach: Math.abs(this.reachRate) / MOTION.reach.speed,
      hook: Math.abs(this.hookRate) / MOTION.hook.speed,
    };
  }

  /** Ustawia żuraw w podanym stanie i zatrzymuje ruch (start etapu). */
  reset(heading: number, reach: number, hookHeight: number): void {
    this.heading = heading;
    this.reach = reach;
    this.hookHeight = hookHeight;
    this.slewRate = 0;
    this.reachRate = 0;
    this.hookRate = 0;
    this.place();
  }

  update(deltaSeconds: number, input: ControlInput): void {
    const { slew, reach, hook } = MOTION;

    // Obrót: łagodny rozruch i nieco szybsze hamowanie.
    const slewTarget = input.slew * slew.speed;
    const speedingUp =
      Math.abs(slewTarget) > Math.abs(this.slewRate) && slewTarget * this.slewRate >= 0;
    this.slewRate = approach(
      this.slewRate,
      slewTarget,
      (speedingUp ? slew.acceleration : slew.braking) * deltaSeconds,
    );
    this.heading = wrapAngle(this.heading + this.slewRate * deltaSeconds);

    // Wysięg i hak: zwalnianie przed końcem zakresu.
    this.reachRate = approach(
      this.reachRate,
      input.reach * reach.speed * softStop(this.reach, input.reach, reach.min, reach.max),
      reach.acceleration * deltaSeconds,
    );
    this.reach = clamp(this.reach + this.reachRate * deltaSeconds, reach.min, reach.max);

    const floor = clamp(this.hookFloor, hook.min, hook.max);
    this.hookRate = approach(
      this.hookRate,
      input.hook * hook.speed * softStop(this.hookHeight, input.hook, floor, hook.max),
      hook.acceleration * deltaSeconds,
    );
    let height = this.hookHeight + this.hookRate * deltaSeconds;
    if (height < floor) {
      // Hak znalazł się za nisko, bo dozwolona wysokość wzrosła: wraca nad nią płynnie.
      height = Math.min(floor, Math.max(height, this.hookHeight + CLEARANCE_SPEED * deltaSeconds));
      this.hookRate = Math.max(0, this.hookRate);
    }
    this.hookHeight = Math.min(hook.max, height);

    this.place();
  }

  /** Ustawia wysięgnik, liny i hak według bieżącego stanu. */
  private place(): void {
    const cosine = clamp((this.reach - JIB.pivotAhead) / JIB.length, 0, 1);
    const angle = Math.acos(cosine);
    this.jib.rotation.x = angle;

    const tipY = JIB.pivot.y + JIB.length * Math.sin(angle);
    const hookY = this.hookHeight + AXIS_IN_CABIN.y;
    const z = AXIS_IN_CABIN.z - this.reach;

    this.hook.position.set(JIB.pivot.x, hookY, z);
    this.rope.position.set(JIB.pivot.x, tipY, z);
    this.rope.scale.y = Math.max(0.1, tipY - (hookY + HOOK_BLOCK_HEIGHT));
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Przesuwa wartość w stronę celu najwyżej o `maxStep`. */
function approach(value: number, target: number, maxStep: number): number {
  return value + clamp(target - value, -maxStep, maxStep);
}

/** Kąt sprowadzony do zakresu od −π do π. */
function wrapAngle(angle: number): number {
  const turn = Math.PI * 2;
  return angle - turn * Math.round(angle / turn);
}

/** Mnożnik prędkości: 1 daleko od końca zakresu, 0 na końcu, do którego prowadzi ruch. */
function softStop(position: number, direction: number, min: number, max: number): number {
  if (direction > 0) {
    return clamp((max - position) / SOFT_STOP, 0, 1);
  }
  if (direction < 0) {
    return clamp((position - min) / SOFT_STOP, 0, 1);
  }
  return 1;
}

/** Wysięgnik kratowy: przegub w początku układu, oś wzdłuż −Z. Obrót wokół X podnosi koniec. */
function buildJibGeometry(): BufferGeometry {
  const shapes = new ShapeBatch();
  const half = JIB_WIDTH / 2;
  const length = JIB.length;
  const color = DAWN.ownJib;

  // Cztery pasy.
  for (const x of [-half, half]) {
    for (const y of [-half, half]) {
      shapes.beam([x, y, 0], [x, y, -length], 0.16, color);
    }
  }
  // Poprzeczki w węzłach i skratowanie czterech ścian zygzakiem.
  const panels = Math.round(length / JIB_PANEL);
  for (let index = 0; index <= panels; index += 1) {
    const z = (-length * index) / panels;
    shapes.beam([-half, -half, z], [half, -half, z], 0.09, color);
    shapes.beam([-half, half, z], [half, half, z], 0.09, color);
    shapes.beam([-half, -half, z], [-half, half, z], 0.09, color);
    shapes.beam([half, -half, z], [half, half, z], 0.09, color);
    if (index === panels) {
      break;
    }
    const next = (-length * (index + 1)) / panels;
    const flip = index % 2 === 0 ? 1 : -1;
    shapes.beam([-half * flip, -half, z], [half * flip, -half, next], 0.08, color);
    shapes.beam([-half * flip, half, z], [half * flip, half, next], 0.08, color);
    shapes.beam([-half, -half * flip, z], [-half, half * flip, next], 0.08, color);
    shapes.beam([half, -half * flip, z], [half, half * flip, next], 0.08, color);
  }
  // Krążek linowy na końcu i oś przegubu.
  shapes.cylinder(0.75, 0.75, 0.36, [0, 0, -length], DAWN.craneRust, 16, [0, 0, Math.PI / 2]);
  shapes.cylinder(0.22, 0.22, JIB_WIDTH + 0.5, [0, 0, 0], DAWN.craneRust, 10, [0, 0, Math.PI / 2]);
  return shapes.build();
}

/** Dwie liny: od początku układu w dół na długość 1 m; skala Y ustawia długość. */
function buildRopeGeometry(): BufferGeometry {
  const shapes = new ShapeBatch();
  for (const x of [-ROPE_SPACING / 2, ROPE_SPACING / 2]) {
    shapes.box([0.07, 1, 0.07], [x, -0.5, 0], DAWN.rope);
  }
  return shapes.build();
}

/** Zblocze z hakiem. Początek układu: dolna krawędź haka. */
function buildHookGeometry(): BufferGeometry {
  const shapes = new ShapeBatch();
  // Hak: trzon i zagięcie z trzech odcinków.
  shapes.box([0.2, 0.55, 0.2], [0, 0.5, 0], DAWN.hook);
  shapes.box([0.5, 0.18, 0.2], [0.15, 0.09, 0], DAWN.hook);
  shapes.box([0.18, 0.42, 0.2], [0.4, 0.26, 0], DAWN.hook);
  // Obudowa zblocza z krążkiem.
  shapes.box([0.95, 1.1, 0.5], [0, 1.32, 0], DAWN.hookBlock);
  shapes.cylinder(0.42, 0.42, 0.56, [0, 1.5, 0], DAWN.hook, 14, [Math.PI / 2, 0, 0]);
  shapes.box([0.7, 0.24, 0.3], [0, 1.98, 0], DAWN.hook);
  return shapes.build();
}
