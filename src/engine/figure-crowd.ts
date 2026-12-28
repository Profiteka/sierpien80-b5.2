/**
 * Tłum rysowany instancjami (04_WYMAGANIA_TECHNICZNE.md): jedna siatka stylizowanej postaci,
 * którą karta graficzna powiela w jednym wywołaniu rysowania (`THREE.InstancedMesh`).
 *
 * Postać jest złożona z prostych brył i nie ma rysów twarzy (03_SCENY.md). Chód pokazuje
 * program wierzchołków: nogi i ręce wahają się wokół bioder i barków, a ciało lekko unosi
 * się przy każdym kroku. Każda postać ma własną fazę kroku i to, czy idzie, czy stoi.
 *
 * Dwie siatki: `FigureCrowd` dla postaci w pobliżu (ruchome, z chodem) i `FarCrowd`
 * dla tłumu w oddali (nieruchome sylwetki z dwóch brył, pokazywane po kolei).
 */
import {
  BufferAttribute,
  Color,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  MeshLambertMaterial,
  type BufferGeometry,
  type ColorRepresentation,
} from '@iwsdk/core';
import { ShapeBatch, type Triple } from './shape-batch';

/** Kolory postaci. */
export interface FigureLook {
  /** Góra ubrania: kombinezon, koszula, sweter. */
  suit: ColorRepresentation;
  /** Dół ubrania: spodnie albo spódnica. */
  legs: ColorRepresentation;
  skin: ColorRepresentation;
  /** Kask robotnika albo włosy postaci bez kasku. */
  helmet: ColorRepresentation;
  boots: ColorRepresentation;
  /** Nogi poniżej spódnicy; brak oznacza kolor skóry. */
  calves?: ColorRepresentation;
}

/** Sylwetka postaci: robotnik w kasku, mężczyzna albo kobieta w zwykłym ubraniu. */
export type FigureShape = 'worker' | 'man' | 'woman';

export interface FigureCrowdOptions {
  /** Sylwetka wszystkich postaci tej siatki; domyślnie robotnik w kasku. */
  shape?: FigureShape;
  /**
   * Każda postać ma własny kolor góry i dołu ubrania (`setClothes`). Kolory `suit` i `legs`
   * mnożą się wtedy przez kolory postaci, więc zwykle są białe.
   */
  clothes?: boolean;
  /**
   * Stojące postacie lekko się kołyszą, każda we własnym rytmie: największe wychylenie
   * głowy w metrach. 0 albo brak: postacie stoją nieruchomo.
   */
  sway?: number;
}

/** Wysokość bioder i barków postaci (m): osie wahania nóg i rąk. */
const HIP_HEIGHT = 0.9;
const SHOULDER_HEIGHT = 1.46;
/** Największe wychylenie nogi i ręki w chodzie (rad) oraz uniesienie ciała przy kroku (m). */
const SWING_ANGLE = 0.55;
const STEP_LIFT = 0.03;
/** Pełnych cykli chodu na sekundę: dwa kroki na cykl. */
const GAIT_HZ = 0.95;

/** Wysokość głowy postaci (m): do niej odnosi się wychylenie kołysania. */
const HEAD_HEIGHT = 1.7;

/** Jedna bryła postaci. */
interface Piece {
  size: Triple;
  center: Triple;
  color: ColorRepresentation;
  /** Ręka i noga wahają się w chodzie; pozostałe bryły nie. */
  limb?: 'arm' | 'leg';
  /** Która część ubrania: 1 = góra, 2 = dół; brak = bryła bez własnego koloru postaci. */
  part?: 1 | 2;
}

/** Bryły postaci, twarzą w stronę +Z, stopy na wysokości 0. Wysokość ok. 1,8 m. */
function figurePieces(look: FigureLook, shape: FigureShape): Piece[] {
  const pieces: Piece[] = [];
  if (shape === 'woman') {
    const calves = look.calves ?? look.skin;
    for (const side of [-1, 1]) {
      // Noga poniżej spódnicy z butem i ręka z dłonią.
      pieces.push(
        { size: [0.105, 0.5, 0.115], center: [side * 0.085, 0.3, 0], color: calves, limb: 'leg' },
        {
          size: [0.12, 0.09, 0.24],
          center: [side * 0.085, 0.045, 0.03],
          color: look.boots,
          limb: 'leg',
        },
        {
          size: [0.095, 0.48, 0.105],
          center: [side * 0.235, 1.2, 0],
          color: look.suit,
          limb: 'arm',
          part: 1,
        },
        { size: [0.09, 0.1, 0.1], center: [side * 0.235, 0.91, 0], color: look.skin, limb: 'arm' },
      );
    }
    pieces.push(
      { size: [0.37, 0.46, 0.25], center: [0, 0.76, 0], color: look.legs, part: 2 },
      { size: [0.36, 0.5, 0.21], center: [0, 1.22, 0], color: look.suit, part: 1 },
      // Głowa bez rysów twarzy i włosy: wierzch i tył głowy.
      { size: [0.185, 0.215, 0.195], center: [0, 1.6, 0], color: look.skin },
      { size: [0.205, 0.08, 0.215], center: [0, 1.73, -0.005], color: look.helmet },
      { size: [0.205, 0.27, 0.06], center: [0, 1.6, -0.095], color: look.helmet },
    );
    return pieces;
  }

  for (const side of [-1, 1]) {
    // Noga z butem i ręka z dłonią.
    pieces.push(
      {
        size: [0.15, 0.78, 0.17],
        center: [side * 0.1, 0.51, 0],
        color: look.legs,
        limb: 'leg',
        part: 2,
      },
      {
        size: [0.16, 0.12, 0.27],
        center: [side * 0.1, 0.06, 0.04],
        color: look.boots,
        limb: 'leg',
      },
      {
        size: [0.11, 0.5, 0.12],
        center: [side * 0.27, 1.21, 0],
        color: look.suit,
        limb: 'arm',
        part: 1,
      },
      { size: [0.1, 0.11, 0.11], center: [side * 0.27, 0.905, 0], color: look.skin, limb: 'arm' },
    );
  }
  pieces.push(
    { size: [0.4, 0.58, 0.23], center: [0, 1.19, 0], color: look.suit, part: 1 },
    // Głowa bez rysów twarzy.
    { size: [0.19, 0.22, 0.2], center: [0, 1.6, 0], color: look.skin },
  );
  if (shape === 'worker') {
    // Kask z rondem.
    pieces.push({ size: [0.25, 0.1, 0.28], center: [0, 1.745, 0.012], color: look.helmet });
  } else {
    // Włosy: wierzch i tył głowy.
    pieces.push(
      { size: [0.2, 0.07, 0.21], center: [0, 1.735, -0.005], color: look.helmet },
      { size: [0.2, 0.15, 0.05], center: [0, 1.655, -0.09], color: look.helmet },
    );
  }
  return pieces;
}

/** Liczba wierzchołków jednego prostopadłościanu w siatce. */
const BOX_VERTICES = 24;

/**
 * Siatka postaci z brył. Atrybut `aSwing` mówi, które wierzchołki wahają się w chodzie
 * (znak wahania i wysokość osi obrotu), a `aPart`, do której części ubrania należą.
 */
function buildFigureGeometry(look: FigureLook, shape: FigureShape): BufferGeometry {
  const pieces = figurePieces(look, shape);
  const shapes = new ShapeBatch();
  for (const piece of pieces) {
    shapes.box(piece.size, piece.center, piece.color);
  }
  const geometry = shapes.build();

  const position = geometry.getAttribute('position');
  const swing = new Float32Array(position.count * 2);
  const part = new Float32Array(position.count);
  pieces.forEach((piece, pieceIndex) => {
    for (let item = 0; item < BOX_VERTICES; item += 1) {
      const index = pieceIndex * BOX_VERTICES + item;
      part[index] = piece.part ?? 0;
      const side = position.getX(index) < 0 ? -1 : 1;
      if (piece.limb === 'arm') {
        // Ręka idzie w przeciwną stronę niż noga po tej samej stronie ciała.
        swing[index * 2] = -side;
        swing[index * 2 + 1] = SHOULDER_HEIGHT;
      } else if (piece.limb === 'leg' && position.getY(index) < HIP_HEIGHT - 0.001) {
        // Wierzchołki na osi bioder zostają w miejscu razem z tułowiem.
        swing[index * 2] = side;
        swing[index * 2 + 1] = HIP_HEIGHT;
      }
    }
  });
  geometry.setAttribute('aSwing', new BufferAttribute(swing, 2));
  geometry.setAttribute('aPart', new BufferAttribute(part, 1));
  return geometry;
}

/** Sylwetka do tłumu w oddali: tułów z nogami jako jedna bryła i głowa w kasku. */
function buildFarFigureGeometry(look: FigureLook): BufferGeometry {
  const shapes = new ShapeBatch();
  shapes.box([0.44, 1.46, 0.26], [0, 0.73, 0], look.suit);
  shapes.box([0.25, 0.3, 0.26], [0, 1.62, 0], look.helmet);
  return shapes.build();
}

/** Odcienie, przez które mnożony jest kolor postaci: tłum nie wygląda jak kopie jednej figury. */
const TINTS = [0xffffff, 0xd9e2f2, 0xf7ead6, 0xc9cdd6, 0xe6f0e2, 0xf0d9cf].map(
  (value) => new Color(value),
);

export class FigureCrowd {
  /** Siatka do wstawienia w scenę. Miejsca postaci są w układzie rodzica tej siatki. */
  readonly mesh: InstancedMesh<BufferGeometry, MeshLambertMaterial>;
  readonly capacity: number;

  private readonly matrices: Float32Array;
  private readonly gait: InstancedBufferAttribute;
  private readonly tops: InstancedBufferAttribute | null = null;
  private readonly bottoms: InstancedBufferAttribute | null = null;
  private readonly step = { value: 0 };
  /** Czas kołysania stojących postaci (s). */
  private readonly idle = { value: 0 };
  private dirtyMatrices = false;
  private dirtyGait = false;
  private dirtyTint = false;
  private dirtyClothes = false;

  constructor(
    capacity: number,
    look: FigureLook,
    random: () => number,
    options: FigureCrowdOptions = {},
  ) {
    this.capacity = capacity;
    const clothes = options.clothes === true;
    const sway = options.sway ?? 0;
    const geometry = buildFigureGeometry(look, options.shape ?? 'worker');
    const gait = new Float32Array(capacity * 2);
    for (let index = 0; index < capacity; index += 1) {
      gait[index * 2] = random() * Math.PI * 2;
    }
    this.gait = new InstancedBufferAttribute(gait, 2);
    this.gait.setUsage(DynamicDrawUsage);
    geometry.setAttribute('aGait', this.gait);
    if (clothes) {
      this.tops = new InstancedBufferAttribute(new Float32Array(capacity * 3).fill(1), 3);
      this.bottoms = new InstancedBufferAttribute(new Float32Array(capacity * 3).fill(1), 3);
      geometry.setAttribute('aTop', this.tops);
      geometry.setAttribute('aBottom', this.bottoms);
    }

    const material = new MeshLambertMaterial({ vertexColors: true });
    const step = this.step;
    const idle = this.idle;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uStep = step;
      shader.uniforms.uIdle = idle;
      let vertex = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
attribute vec2 aSwing;
attribute vec2 aGait;
attribute float aPart;
attribute vec3 aTop;
attribute vec3 aBottom;
uniform float uStep;
uniform float uIdle;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
float gaitWave = sin(uStep + aGait.x);
float gaitAngle = aSwing.x * aGait.y * gaitWave * ${SWING_ANGLE.toFixed(2)};
float gaitCos = cos(gaitAngle);
float gaitSin = sin(gaitAngle);
vec2 gaitArm = vec2(transformed.y - aSwing.y, transformed.z);
transformed.y = aSwing.y + gaitArm.x * gaitCos + gaitArm.y * gaitSin;
transformed.z = gaitArm.y * gaitCos - gaitArm.x * gaitSin;
transformed.y += abs(gaitWave) * aGait.y * ${STEP_LIFT.toFixed(3)};`,
        );
      if (sway > 0) {
        // Kołysanie: całe ciało pochyla się wokół stóp, każda postać we własnym rytmie.
        vertex = vertex.replace(
          '#include <project_vertex>',
          `float idleRate = 0.5 + fract(aGait.x * 5.3) * 0.6;
vec2 idleLean = vec2(sin(uIdle * idleRate + aGait.x), sin(uIdle * idleRate * 0.71 + aGait.x * 2.3));
transformed.xz += transformed.y * idleLean * vec2(1.0, 0.6) * ${(sway / HEAD_HEIGHT).toFixed(5)};
#include <project_vertex>`,
        );
      }
      if (clothes) {
        // Kolor postaci dla góry i dołu ubrania; pozostałe bryły zostają przy swoim kolorze.
        vertex = vertex.replace(
          '#include <color_vertex>',
          `#include <color_vertex>
vColor.xyz *= aPart > 1.5 ? aBottom : (aPart > 0.5 ? aTop : vec3(1.0));`,
        );
      }
      shader.vertexShader = vertex;
    };
    material.customProgramCacheKey = () =>
      `figure-gait|${clothes ? 'clothes' : 'plain'}|${sway.toFixed(5)}`;

    this.mesh = new InstancedMesh(geometry, material, capacity);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.matrices = this.mesh.instanceMatrix.array as Float32Array;
    // Postacie stoją w całej scenie, a kula ograniczająca liczona jest z jednej figury.
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    for (let index = 0; index < capacity; index += 1) {
      this.mesh.setColorAt(index, TINTS[Math.floor(random() * TINTS.length)]);
      this.hide(index);
    }
  }

  /** Ile pierwszych miejsc jest rysowanych. Miejsca dalej nie kosztują karty graficznej nic. */
  set used(count: number) {
    this.mesh.count = Math.min(this.capacity, Math.max(0, count));
  }

  /** Ustawia postać: miejsce stóp, kierunek (rad, 0 = twarzą w stronę +Z) i wzrost jako skalę. */
  place(index: number, x: number, y: number, z: number, heading: number, scale: number): void {
    const offset = index * 16;
    const matrices = this.matrices;
    const cos = Math.cos(heading) * scale;
    const sin = Math.sin(heading) * scale;
    matrices[offset] = cos;
    matrices[offset + 1] = 0;
    matrices[offset + 2] = -sin;
    matrices[offset + 3] = 0;
    matrices[offset + 4] = 0;
    matrices[offset + 5] = scale;
    matrices[offset + 6] = 0;
    matrices[offset + 7] = 0;
    matrices[offset + 8] = sin;
    matrices[offset + 9] = 0;
    matrices[offset + 10] = cos;
    matrices[offset + 11] = 0;
    matrices[offset + 12] = x;
    matrices[offset + 13] = y;
    matrices[offset + 14] = z;
    matrices[offset + 15] = 1;
    this.dirtyMatrices = true;
  }

  /** Chowa postać: bryła o zerowej wielkości nie zostawia na ekranie żadnego piksela. */
  hide(index: number): void {
    this.matrices.fill(0, index * 16, index * 16 + 15);
    this.matrices[index * 16 + 15] = 1;
    this.dirtyMatrices = true;
  }

  /**
   * Barwa całej postaci: mnoży kolory wszystkich jej brył. Tak postać dostaje światło
   * zależne od miejsca, w którym stoi.
   */
  setTint(index: number, color: Color): void {
    this.mesh.setColorAt(index, color);
    this.dirtyTint = true;
  }

  /** Kolor góry i dołu ubrania postaci; działa w siatce utworzonej z opcją `clothes`. */
  setClothes(index: number, top: Color, bottom: Color): void {
    if (!this.tops || !this.bottoms) {
      return;
    }
    top.toArray(this.tops.array, index * 3);
    bottom.toArray(this.bottoms.array, index * 3);
    this.dirtyClothes = true;
  }

  /** Czy postać idzie (1), czy stoi (0); wartości pośrednie dają krótszy krok. */
  setWalking(index: number, amount: number): void {
    const array = this.gait.array as Float32Array;
    if (array[index * 2 + 1] !== amount) {
      array[index * 2 + 1] = amount;
      this.dirtyGait = true;
    }
  }

  /** Raz na klatkę, po ustawieniu postaci: wysyła zmiany do karty graficznej. */
  update(deltaSeconds: number): void {
    this.step.value = (this.step.value + deltaSeconds * GAIT_HZ * Math.PI * 2) % (Math.PI * 2);
    this.idle.value += deltaSeconds;
    if (this.dirtyMatrices) {
      this.mesh.instanceMatrix.needsUpdate = true;
      this.dirtyMatrices = false;
    }
    if (this.dirtyGait) {
      this.gait.needsUpdate = true;
      this.dirtyGait = false;
    }
    if (this.dirtyTint && this.mesh.instanceColor) {
      this.mesh.instanceColor.needsUpdate = true;
      this.dirtyTint = false;
    }
    if (this.dirtyClothes && this.tops && this.bottoms) {
      this.tops.needsUpdate = true;
      this.bottoms.needsUpdate = true;
      this.dirtyClothes = false;
    }
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.dispose();
  }
}

export class FarCrowd {
  readonly mesh: InstancedMesh<BufferGeometry, MeshLambertMaterial>;
  readonly capacity: number;

  /** `spots`: miejsca stóp w układzie rodzica siatki, w kolejności pojawiania się. */
  constructor(
    spots: readonly { x: number; y: number; z: number; heading: number }[],
    look: FigureLook,
    random: () => number,
  ) {
    this.capacity = spots.length;
    const material = new MeshLambertMaterial({ vertexColors: true });
    this.mesh = new InstancedMesh(buildFarFigureGeometry(look), material, spots.length);
    const matrices = this.mesh.instanceMatrix.array as Float32Array;
    spots.forEach((spot, index) => {
      const scale = 0.94 + random() * 0.12;
      const cos = Math.cos(spot.heading) * scale;
      const sin = Math.sin(spot.heading) * scale;
      matrices.set(
        [cos, 0, -sin, 0, 0, scale, 0, 0, sin, 0, cos, 0, spot.x, spot.y, spot.z, 1],
        index * 16,
      );
      this.mesh.setColorAt(index, TINTS[Math.floor(random() * TINTS.length)]);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
  }

  /** Ile sylwetek widać: tłum rośnie, gdy ta liczba rośnie. */
  set shown(count: number) {
    const next = Math.min(this.capacity, Math.max(0, Math.round(count)));
    if (next !== this.mesh.count) {
      this.mesh.count = next;
    }
    this.mesh.visible = next > 0;
  }

  get shown(): number {
    return this.mesh.count;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.dispose();
  }
}
