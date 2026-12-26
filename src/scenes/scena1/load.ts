/**
 * Ładunek sceny 1: sekcja kadłuba na zawiesiach, jej cień na ziemi i znacznik celu.
 * Wszystko w układzie stoczni, więc obraca się razem z otoczeniem, gdy żuraw się obraca.
 *
 * Sekcja zachowuje kierunek względem stoczni (D-33): wisi zawsze tak samo zwrócona, a obrót
 * żurawia przenosi ją po łuku. Gracz ma trzy funkcje żurawia i żadna nie obraca ładunku,
 * dlatego kąt odłożenia zgadza się z podporami sam, a pilnować trzeba tylko miejsca.
 *
 * Hak z ładunkiem nie schodzi wszędzie. Nad podporami celu sekcja może siąść na podporach;
 * im dalej od nich, tym wyżej zostaje, a poza ich okolicą wisi na wysokości bezpiecznej
 * dla wszystkiego, co stoi na placu i na pochylni.
 */
import {
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  type BufferGeometry,
  type Material,
} from '@iwsdk/core';
import { ShapeBatch } from '../../engine/shape-batch';
import type { Crane } from './crane';
import { AXIS_IN_CABIN, CABIN_FLOOR_HEIGHT, DEGREES, LOAD } from './layout';
import { DAWN, MARKER } from './palette';
import { SUPPORT_TOP, addSection } from './shipyard';

/** Stan ładunku: czeka na placu, wisi na haku albo leży na podporach celu. */
export type LoadState = 'waiting' | 'hanging' | 'placed';

/** Wygląd znacznika celu. */
export type MarkerMode = 'hidden' | 'target' | 'help' | 'done';

/** Co gracz ma zrobić, żeby sekcja trafiła na podpory. */
export type Guidance =
  | 'slew-right'
  | 'slew-left'
  | 'reach-out'
  | 'reach-in'
  | 'stop'
  | 'lower'
  | 'none';

/** Odległość od dolnej krawędzi haka do górnej krawędzi sekcji (m): wysokość zawiesi. */
const SLING_HEIGHT = 6;
/** Odległość od dolnej krawędzi haka do spodu sekcji (m). */
export const HOOK_ABOVE_LOAD_BOTTOM = SLING_HEIGHT + LOAD.height;
/** Najniższe położenie spodu sekcji poza okolicą podpór celu (m nad ziemią). */
const CARRY_HEIGHT = 6;
/** Spód sekcji na początku etapu transportu (m nad ziemią). */
const START_HEIGHT = 6;
/** Najniższe położenie wolnego haka (m nad ziemią): ponad sekcjami stojącymi na placu. */
const FREE_HOOK_FLOOR = 7;
/** O tyle metrów rośnie dozwolona wysokość na każdy metr oddalenia od tolerancji celu. */
const APPROACH_SLOPE = 2.5;
/** Sekcja zatrzymuje się tyle nad podporami, dopóki żuraw się nie uspokoi (m). */
const HOVER_HEIGHT = 0.4;
/** Żuraw jest spokojny, gdy obraca się i zmienia wysięg wolniej niż te wartości. */
const CALM_SLEW = 1.5 * DEGREES;
const CALM_REACH = 0.4;
/** Odchyłka od celu, od której podpowiedź każe poprawić obrót albo wysięg (m). */
const GUIDE_MARGIN = 1;
/**
 * Znak potwierdzenia nad odłożoną sekcją: środek znaku tyle metrów nad górą sekcji,
 * a znak rośnie do pełnej wielkości przez `pop` sekund.
 */
const CHECK = { above: 3.4, pop: 0.45, eyeHeight: 1.1 } as const;

const TARGET_BEARING = Math.atan2(LOAD.target.x, -LOAD.target.z);
const START_BEARING = Math.atan2(LOAD.start.x, -LOAD.start.z);
const TARGET_REACH = Math.hypot(LOAD.target.x, LOAD.target.z);
const START_REACH = Math.hypot(LOAD.start.x, LOAD.start.z);

/** Stan żurawia, w którym sekcja wisi nad miejscem startu, i ten, w którym leży na podporach. */
export const CRANE_AT = {
  start: {
    heading: START_BEARING,
    reach: START_REACH,
    hookHeight: START_HEIGHT + HOOK_ABOVE_LOAD_BOTTOM,
  },
  halfway: {
    heading: (START_BEARING + TARGET_BEARING) / 2,
    reach: (START_REACH + TARGET_REACH) / 2,
    hookHeight: CARRY_HEIGHT + HOOK_ABOVE_LOAD_BOTTOM,
  },
  target: {
    heading: TARGET_BEARING,
    reach: TARGET_REACH,
    hookHeight: SUPPORT_TOP + HOOK_ABOVE_LOAD_BOTTOM,
  },
} as const;

export class Load {
  /** Sekcja z zawiesiami, cień i znacznik celu; dziecko układu stoczni. */
  readonly object = new Group();
  state: LoadState = 'waiting';

  private readonly section: Mesh;
  private readonly slings: Mesh;
  private readonly shadow: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private readonly marker: Mesh<BufferGeometry, MeshBasicMaterial>;
  private readonly check: Mesh<BufferGeometry, MeshBasicMaterial>;
  private markerMode: MarkerMode = 'hidden';
  private pulse = 0;
  /** Ile sekund temu pojawił się znak potwierdzenia; wartość ujemna, gdy go nie ma. */
  private checkAge = -1;
  /** Położenie środka spodu sekcji w układzie stoczni. */
  private x: number = LOAD.start.x;
  private z: number = LOAD.start.z;
  private bottom: number = SUPPORT_TOP;

  constructor(material: Material) {
    const body = new ShapeBatch();
    addSection(
      body,
      0,
      0,
      0,
      { width: LOAD.width, length: LOAD.length, height: LOAD.height },
      DAWN.sectionRed,
    );
    this.section = new Mesh(body.build(), material);

    // Cztery zawiesia od haka do narożników sekcji. Hak wisi zawsze nad środkiem sekcji,
    // więc zawiesia są sztywną bryłą przyczepioną do sekcji.
    const ropes = new ShapeBatch();
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        ropes.beam(
          [0, HOOK_ABOVE_LOAD_BOTTOM + 0.15, 0],
          [sx * (LOAD.length / 2 - 0.3), LOAD.height, sz * (LOAD.width / 2 - 0.4)],
          0.08,
          DAWN.rope,
        );
      }
    }
    this.slings = new Mesh(ropes.build(), material);
    this.section.add(this.slings);

    // Ciemny ślad pod sekcją: bez niego z wysokości kabiny nie widać, nad czym wisi ładunek.
    this.shadow = new Mesh(
      new PlaneGeometry(LOAD.length, LOAD.width),
      new MeshBasicMaterial({
        color: 0x1c1a22,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
        side: DoubleSide,
      }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.renderOrder = 2;

    this.marker = new Mesh(
      buildMarkerGeometry(),
      new MeshBasicMaterial({ color: MARKER.target, fog: false }),
    );
    this.marker.position.set(LOAD.target.x, 0, LOAD.target.z);
    this.marker.visible = false;

    // Znak potwierdzenia stoi nad podporami celu, zwrócony do kabiny w chwili odłożenia sekcji.
    this.check = new Mesh(
      buildCheckGeometry(),
      new MeshBasicMaterial({ color: MARKER.done, fog: false }),
    );
    this.check.position.set(LOAD.target.x, SUPPORT_TOP + LOAD.height + CHECK.above, LOAD.target.z);
    this.check.lookAt(
      Math.sin(TARGET_BEARING) * AXIS_IN_CABIN.z,
      CABIN_FLOOR_HEIGHT + CHECK.eyeHeight,
      -Math.cos(TARGET_BEARING) * AXIS_IN_CABIN.z,
    );
    this.check.visible = false;

    this.object.add(this.section, this.shadow, this.marker, this.check);
    this.restAtStart();
  }

  /** Wysokość spodu sekcji nad ziemią (m). */
  get height(): number {
    return this.bottom;
  }

  /** Sekcja stoi na podporach na placu, hak jest wolny. */
  restAtStart(): void {
    this.state = 'waiting';
    this.x = LOAD.start.x;
    this.z = LOAD.start.z;
    this.bottom = SUPPORT_TOP;
    this.apply();
  }

  /** Sekcja wisi na haku żurawia w jego bieżącym położeniu. */
  attach(crane: Crane): void {
    this.state = 'hanging';
    this.update(0, crane);
  }

  /** Sekcja leży na podporach celu dokładnie w osi (pomoc sceny albo start od późniejszego etapu). */
  placeAtTarget(): void {
    this.state = 'placed';
    this.x = LOAD.target.x;
    this.z = LOAD.target.z;
    this.bottom = SUPPORT_TOP;
    this.apply();
  }

  setMarker(mode: MarkerMode): void {
    this.markerMode = mode;
    this.marker.visible = mode !== 'hidden';
    if (mode === 'target') {
      this.marker.material.color.set(MARKER.target);
    } else if (mode === 'done') {
      this.marker.material.color.set(MARKER.done);
    }
  }

  /** Pokazuje nad sekcją duży znak potwierdzenia: sekcja leży na podporach. */
  celebrate(): void {
    this.checkAge = 0;
    this.check.scale.setScalar(0.01);
    this.check.visible = true;
  }

  /** Chowa znak potwierdzenia. */
  clearCelebration(): void {
    this.checkAge = -1;
    this.check.visible = false;
  }

  /** Najniższe położenie haka dozwolone przy bieżącym stanie żurawia (m nad ziemią). */
  hookFloor(crane: Crane): number {
    if (this.state !== 'hanging') {
      return FREE_HOOK_FLOOR;
    }
    const distance = this.distanceToTarget(crane);
    const beyond = Math.max(0, distance - LOAD.positionTolerance);
    let lowest = Math.min(CARRY_HEIGHT, SUPPORT_TOP + beyond * APPROACH_SLOPE);
    if (beyond === 0 && !isCalm(crane)) {
      lowest = SUPPORT_TOP + HOVER_HEIGHT;
    }
    return lowest + HOOK_ABOVE_LOAD_BOTTOM;
  }

  /**
   * Raz na klatkę, po ruchu żurawia. Zwraca `true` w klatce, w której sekcja siadła
   * na podporach celu w granicach tolerancji.
   */
  update(deltaSeconds: number, crane: Crane): boolean {
    if (this.markerMode === 'help') {
      this.pulse += deltaSeconds;
      const wave = 0.5 - 0.5 * Math.cos(this.pulse * Math.PI * 2.4);
      this.marker.material.color.set(MARKER.target).lerp(HELP_COLOR, wave);
    }
    if (this.checkAge >= 0 && this.checkAge < CHECK.pop) {
      // Znak wyskakuje nieco ponad pełną wielkość i wraca do niej.
      this.checkAge = Math.min(CHECK.pop, this.checkAge + deltaSeconds);
      const share = this.checkAge / CHECK.pop - 1;
      this.check.scale.setScalar(Math.max(0.01, 1 + 2.7 * share ** 3 + 1.7 * share ** 2));
    }
    if (this.state !== 'hanging') {
      return false;
    }
    this.x = Math.sin(crane.heading) * crane.reach;
    this.z = -Math.cos(crane.heading) * crane.reach;
    this.bottom = crane.hookHeight - HOOK_ABOVE_LOAD_BOTTOM;

    const landed =
      this.distanceToTarget(crane) <= LOAD.positionTolerance &&
      this.bottom <= SUPPORT_TOP + 0.02 &&
      isCalm(crane);
    if (landed) {
      this.state = 'placed';
      this.bottom = SUPPORT_TOP;
    }
    this.apply();
    return landed;
  }

  /** Część drogi z placu nad podpory, od 0 do 1, liczona kątem obrotu żurawia. */
  routeProgress(crane: Crane): number {
    if (this.state === 'placed') {
      return 1;
    }
    if (this.state === 'waiting') {
      return 0;
    }
    const share = (crane.heading - START_BEARING) / (TARGET_BEARING - START_BEARING);
    return Math.min(1, Math.max(0, share));
  }

  /** Droga, jaka została do odłożenia sekcji (m): po łuku, wzdłuż wysięgu i w dół. */
  remaining(crane: Crane): number {
    if (this.state === 'placed') {
      return 0;
    }
    return (
      Math.abs(wrapAngle(TARGET_BEARING - crane.heading)) * TARGET_REACH +
      Math.abs(TARGET_REACH - crane.reach) +
      Math.max(0, crane.hookHeight - HOOK_ABOVE_LOAD_BOTTOM - SUPPORT_TOP)
    );
  }

  /** Następny ruch, który przybliża sekcję do podpór. */
  guidance(crane: Crane): Guidance {
    if (this.state !== 'hanging') {
      return 'none';
    }
    const sideways = wrapAngle(TARGET_BEARING - crane.heading) * TARGET_REACH;
    if (Math.abs(sideways) > GUIDE_MARGIN) {
      return sideways > 0 ? 'slew-right' : 'slew-left';
    }
    const along = TARGET_REACH - crane.reach;
    if (Math.abs(along) > GUIDE_MARGIN) {
      return along > 0 ? 'reach-out' : 'reach-in';
    }
    return isCalm(crane) ? 'lower' : 'stop';
  }

  dispose(): void {
    this.section.geometry.dispose();
    this.slings.geometry.dispose();
    this.shadow.geometry.dispose();
    this.shadow.material.dispose();
    this.marker.geometry.dispose();
    this.marker.material.dispose();
    this.check.geometry.dispose();
    this.check.material.dispose();
  }

  /** Odległość środka sekcji od środka podpór celu, mierzona w poziomie (m). */
  private distanceToTarget(crane: Crane): number {
    const x = Math.sin(crane.heading) * crane.reach;
    const z = -Math.cos(crane.heading) * crane.reach;
    return Math.hypot(x - LOAD.target.x, z - LOAD.target.z);
  }

  private apply(): void {
    this.section.position.set(this.x, this.bottom, this.z);
    this.slings.visible = this.state === 'hanging';
    // Cień leży tuż nad nawierzchnią; pod sekcją stojącą na podporach jest zbędny.
    this.shadow.position.set(this.x, 0.32, this.z);
    this.shadow.visible = this.state === 'hanging';
  }
}

const HELP_COLOR = new Color(MARKER.help);

function isCalm(crane: Crane): boolean {
  return Math.abs(crane.slewRate) < CALM_SLEW && Math.abs(crane.reachRate) < CALM_REACH;
}

/** Kąt sprowadzony do zakresu od −π do π. */
function wrapAngle(angle: number): number {
  const turn = Math.PI * 2;
  return angle - turn * Math.round(angle / turn);
}

/**
 * Znak potwierdzenia: dwie belki w kształcie „ptaszka”, w płaszczyźnie XY, widziane od
 * strony +Z. Środek znaku leży w początku układu.
 */
function buildCheckGeometry(): BufferGeometry {
  const shapes = new ShapeBatch();
  const thick = 0.85;
  const color = 0xffffff;
  shapes.beam([-2.5, 0.4, 0], [-0.9, -1.5, 0], thick, color);
  shapes.beam([-0.9, -1.5, 0], [2.6, 1.9, 0], thick, color);
  return shapes.build();
}

/**
 * Znacznik celu: obrys sekcji stojącej na podporach i rama na nawierzchni pod nią.
 * Początek układu leży na ziemi w środku podpór.
 */
function buildMarkerGeometry(): BufferGeometry {
  const shapes = new ShapeBatch();
  const halfX = LOAD.length / 2;
  const halfZ = LOAD.width / 2;
  const low = SUPPORT_TOP;
  const high = SUPPORT_TOP + LOAD.height;
  const thick = 0.16;
  const color = 0xffffff;

  for (const y of [low, high]) {
    for (const side of [-1, 1]) {
      shapes.beam([-halfX, y, side * halfZ], [halfX, y, side * halfZ], thick, color);
      shapes.beam([side * halfX, y, -halfZ], [side * halfX, y, halfZ], thick, color);
    }
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      shapes.beam([sx * halfX, low, sz * halfZ], [sx * halfX, high, sz * halfZ], thick, color);
    }
  }
  // Rama na nawierzchni, szersza o tolerancję odłożenia.
  const outerX = halfX + LOAD.positionTolerance;
  const outerZ = halfZ + LOAD.positionTolerance;
  const ground = 0.3;
  for (const side of [-1, 1]) {
    shapes.box([outerX * 2, 0.06, 0.3], [0, ground, side * outerZ], color);
    shapes.box([0.3, 0.06, outerZ * 2], [side * outerX, ground, 0], color);
  }
  return shapes.build();
}
