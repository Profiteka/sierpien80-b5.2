/**
 * Wskazywanie rozmówców (03_SCENY.md: promień z kontrolera i spust; rozmówca, którego można
 * wskazać, wyraźnie się wyróżnia).
 *
 * Każdy rozmówca ma nad głową dymek zwrócony do gracza i niewidoczny obszar wskazywania
 * wokół postaci. Obszar jest obiektem ze znacznikiem `RayInteractable`: zestaw sam prowadzi
 * promień z kontrolera i zgłasza najechanie oraz naciśnięcie spustu, także od myszy
 * w podglądzie bez gogli. Dymki rysuje jedno wywołanie rysowania.
 *
 * Moduł pokazuje stan i zgłasza wybór. O tym, co rozmówca mówi, decyduje scena.
 */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  RayInteractable,
  Vector3,
  type Entity,
  type World,
} from '@iwsdk/core';
import { UI_COLORS } from '../../engine/palette';
import type { Talker } from './crowd';
import { LAYOUT } from './layout';

const POINTING = LAYOUT.wskazywanie;
const MARK = POINTING.znacznik;

/**
 * Stan dymka: `hidden` nie ma go, `open` można pytać, `asked` ta osoba już odpowiedziała,
 * `urged` scena zachęca do wskazania (dymek powoli pulsuje), `speaking` ta osoba mówi.
 */
export type MarkState = 'hidden' | 'open' | 'asked' | 'urged' | 'speaking';

/** Wielkość i jasność dymka w każdym stanie. */
const LOOK: Readonly<Record<MarkState, { size: number; light: number }>> = {
  hidden: { size: 0, light: 1 },
  open: { size: 1, light: 1 },
  asked: { size: 0.78, light: 0.5 },
  urged: { size: 1.12, light: 1.1 },
  speaking: { size: 1.2, light: 1.25 },
};
/** Dymek wskazywanej postaci jest większy i jaśniejszy. */
const HOVER = { size: 1.22, light: 1.3 } as const;
/** Gdy wskazywanie jest wyłączone, bo ktoś mówi, pozostałe dymki przygasają. */
const MUTED_LIGHT = 0.3;
/** Pulsowanie zachęty: udział zmiany wielkości i tempo (rad/s; ok. 0,6 cyklu na sekundę). */
const PULSE = { share: 0.16, rate: 3.8 } as const;
/** Dymek unosi się lekko w górę i w dół: wychylenie (m) i tempo (rad/s). */
const BOB = { height: 0.018, rate: 1.7 } as const;
/** Stała czasu, z jaką dymek dochodzi do nowej wielkości i jasności (s). */
const EASE_SECONDS = 0.12;
/** Najkrótszy odstęp między dwoma wyborami (s): chroni przed podwójnym naciśnięciem. */
const REPEAT_GUARD_SECONDS = 0.5;

export interface PointingEvents {
  /** Gracz wskazał rozmówcę i nacisnął spust. */
  onPick(index: number): void;
}

interface Mark {
  readonly talker: Talker;
  readonly entity: Entity;
  readonly area: Mesh;
  /** Miejsce dymka i jego wielkość przy stanie `open`. */
  readonly position: Vector3;
  readonly baseSize: number;
  readonly turn: Quaternion;
  state: MarkState;
  size: number;
  light: number;
}

/**
 * Dymek jako płaska siatka o szerokości 1: ośmiokąt z ogonkiem skierowanym w dół i trzy
 * ciemniejsze kropki. Nie ma na nim liter ani znaków. Przód dymka wskazuje oś +Z.
 */
function buildMarkGeometry(): BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const triangle = (points: readonly (readonly [number, number])[], z: number, shade: number) => {
    for (const [x, y] of points) {
      positions.push(x, y, z);
      colors.push(shade, shade, shade);
    }
  };
  // Ośmiokąt: wachlarz trójkątów wokół pierwszego wierzchołka.
  const cut = 0.16;
  const bottom = 0.2;
  const top = 0.86;
  const outline: (readonly [number, number])[] = [
    [-0.5 + cut, bottom],
    [0.5 - cut, bottom],
    [0.5, bottom + cut],
    [0.5, top - cut],
    [0.5 - cut, top],
    [-0.5 + cut, top],
    [-0.5, top - cut],
    [-0.5, bottom + cut],
  ];
  for (let index = 1; index + 1 < outline.length; index += 1) {
    triangle([outline[0], outline[index], outline[index + 1]], 0, 1);
  }
  // Ogonek wskazuje postać pod dymkiem.
  triangle(
    [
      [-0.16, bottom],
      [-0.03, 0],
      [0.1, bottom],
    ],
    0,
    1,
  );
  // Trzy kropki tuż przed dymkiem.
  const dot = 0.065;
  const middle = (bottom + top) / 2;
  for (const x of [-0.24, 0, 0.24]) {
    triangle(
      [
        [x - dot, middle - dot],
        [x + dot, middle - dot],
        [x + dot, middle + dot],
      ],
      0.012,
      0.16,
    );
    triangle(
      [
        [x - dot, middle - dot],
        [x + dot, middle + dot],
        [x - dot, middle + dot],
      ],
      0.012,
      0.16,
    );
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
  return geometry;
}

export class Pointing {
  /** Dymki; dziecko układu sceny. */
  readonly object: InstancedMesh<BufferGeometry, MeshBasicMaterial>;

  private readonly marks: Mark[] = [];
  private readonly areaGeometry = new BoxGeometry(1, 1, 1);
  /** Obszar wskazywania nie jest rysowany; promień trafia w niego mimo to. */
  private readonly areaMaterial = new MeshBasicMaterial({ visible: false });
  private readonly matrix = new Matrix4();
  private readonly scale = new Vector3();
  private readonly place = new Vector3();
  private readonly color = new Color();
  private readonly accent = new Color(UI_COLORS.accent);
  private enabled = false;
  private hovered = -1;
  private lastPick = -Infinity;
  private seconds = 0;

  /** `parent`: obiekt układu sceny; `player`: miejsce gracza, do którego zwracają się dymki. */
  constructor(
    world: World,
    parent: Entity,
    talkers: readonly Talker[],
    player: { x: number; z: number },
    events: PointingEvents,
  ) {
    this.object = new InstancedMesh(
      buildMarkGeometry(),
      new MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false }),
      talkers.length,
    );
    this.object.instanceMatrix.setUsage(DynamicDrawUsage);
    this.object.frustumCulled = false;

    talkers.forEach((talker, index) => {
      const distance = Math.hypot(talker.x - player.x, talker.z - player.z);
      const facing = Math.atan2(player.x - talker.x, player.z - talker.z);
      const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), facing);

      const area = new Mesh(this.areaGeometry, this.areaMaterial);
      area.scale.set(
        POINTING.szerokosc + POINTING.szerokosc_na_metr * distance,
        POINTING.wysokosc,
        POINTING.glebokosc,
      );
      area.position.set(talker.x, POINTING.wysokosc / 2, talker.z);
      area.quaternion.copy(turn);
      area.visible = false;
      const entity = world.createTransformEntity(area, { parent });
      entity.addComponent(RayInteractable);
      const target = entity.object3D;
      target?.addEventListener('pointerenter', () => {
        this.hovered = index;
      });
      target?.addEventListener('pointerleave', () => {
        if (this.hovered === index) {
          this.hovered = -1;
        }
      });
      target?.addEventListener('pointerdown', () => {
        const now = performance.now() / 1000;
        if (!this.enabled || now - this.lastPick < REPEAT_GUARD_SECONDS) {
          return;
        }
        this.lastPick = now;
        events.onPick(index);
      });

      this.marks.push({
        talker,
        entity,
        area,
        position: new Vector3(talker.x, talker.height + MARK.nad_glowa, talker.z),
        baseSize: MARK.szerokosc * (1 + MARK.wiekszy_na_metr * Math.max(0, distance - 2)),
        turn,
        state: 'hidden',
        size: 0,
        light: 1,
      });
      this.object.setColorAt(index, this.accent);
    });
    this.update(0);
  }

  /** Rozmówca, na którego wskazuje teraz promień, albo −1. */
  get pointed(): number {
    return this.enabled ? this.hovered : -1;
  }

  /**
   * Włącza albo wyłącza wskazywanie. Wyłączone obszary nie łapią promienia, a dymki
   * przygasają; widać je dalej, dopóki scena ich nie schowa.
   */
  setEnabled(on: boolean): void {
    this.enabled = on;
    for (const mark of this.marks) {
      mark.area.visible = on && mark.state !== 'hidden';
    }
    if (!on) {
      this.hovered = -1;
    }
  }

  setMark(index: number, state: MarkState): void {
    const mark = this.marks[index];
    if (mark) {
      mark.state = state;
      mark.area.visible = this.enabled && state !== 'hidden';
    }
  }

  /** Ustawia ten sam stan wszystkim dymkom. */
  setAll(state: MarkState): void {
    this.marks.forEach((_mark, index) => this.setMark(index, state));
  }

  markOf(index: number): MarkState {
    return this.marks[index]?.state ?? 'hidden';
  }

  update(deltaSeconds: number): void {
    this.seconds += deltaSeconds;
    const ease = deltaSeconds <= 0 ? 1 : 1 - Math.exp(-deltaSeconds / EASE_SECONDS);
    let shown = false;
    this.marks.forEach((mark, index) => {
      const look = LOOK[mark.state];
      const hover = this.enabled && this.hovered === index && mark.state !== 'hidden';
      let size = look.size * (hover ? HOVER.size : 1);
      if (mark.state === 'urged' && !hover) {
        size *= 1 + PULSE.share * Math.sin(this.seconds * PULSE.rate + index);
      }
      let light = hover ? HOVER.light : look.light;
      if (!this.enabled && mark.state !== 'speaking') {
        light = Math.min(light, MUTED_LIGHT);
      }
      mark.size += (size - mark.size) * ease;
      mark.light += (light - mark.light) * ease;
      shown ||= mark.size > 0.01;

      const scale = mark.baseSize * mark.size;
      this.place.copy(mark.position);
      this.place.y += BOB.height * Math.sin(this.seconds * BOB.rate + index * 1.3);
      this.matrix.compose(this.place, mark.turn, this.scale.set(scale, scale, scale));
      this.object.setMatrixAt(index, this.matrix);
      this.object.setColorAt(index, this.color.copy(this.accent).multiplyScalar(mark.light));
    });
    this.object.visible = shown;
    this.object.instanceMatrix.needsUpdate = true;
    if (this.object.instanceColor) {
      this.object.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const mark of this.marks) {
      mark.entity.destroy();
    }
    this.object.removeFromParent();
    this.object.geometry.dispose();
    this.object.material.dispose();
    this.object.dispose();
    this.areaGeometry.dispose();
    this.areaMaterial.dispose();
  }
}
