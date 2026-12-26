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
import { ShapeBatch } from './shape-batch';

/** Kolory postaci. */
export interface FigureLook {
  suit: ColorRepresentation;
  legs: ColorRepresentation;
  skin: ColorRepresentation;
  helmet: ColorRepresentation;
  boots: ColorRepresentation;
}

/** Wysokość bioder i barków postaci (m): osie wahania nóg i rąk. */
const HIP_HEIGHT = 0.9;
const SHOULDER_HEIGHT = 1.46;
/** Połowa szerokości tułowia (m): wierzchołki dalej od osi ciała należą do rąk. */
const TORSO_HALF_WIDTH = 0.2;
/** Największe wychylenie nogi i ręki w chodzie (rad) oraz uniesienie ciała przy kroku (m). */
const SWING_ANGLE = 0.55;
const STEP_LIFT = 0.03;
/** Pełnych cykli chodu na sekundę: dwa kroki na cykl. */
const GAIT_HZ = 0.95;

/** Postać z brył, twarzą w stronę +Z, stopy na wysokości 0. Wysokość ok. 1,8 m z kaskiem. */
function buildFigureGeometry(look: FigureLook): BufferGeometry {
  const shapes = new ShapeBatch();
  for (const side of [-1, 1]) {
    // Noga z butem i ręka z dłonią.
    shapes.box([0.15, 0.78, 0.17], [side * 0.1, 0.51, 0], look.legs);
    shapes.box([0.16, 0.12, 0.27], [side * 0.1, 0.06, 0.04], look.boots);
    shapes.box([0.11, 0.5, 0.12], [side * 0.27, 1.21, 0], look.suit);
    shapes.box([0.1, 0.11, 0.11], [side * 0.27, 0.905, 0], look.skin);
  }
  shapes.box([0.4, 0.58, 0.23], [0, 1.19, 0], look.suit);
  // Głowa bez rysów twarzy i kask z rondem.
  shapes.box([0.19, 0.22, 0.2], [0, 1.6, 0], look.skin);
  shapes.box([0.25, 0.1, 0.28], [0, 1.745, 0.012], look.helmet);
  const geometry = shapes.build();

  // Które wierzchołki wahają się w chodzie: znak wahania i wysokość osi obrotu.
  // Wierzchołki leżące na osi (góra nogi, góra ręki) zostają w miejscu razem z tułowiem.
  const position = geometry.getAttribute('position');
  const swing = new Float32Array(position.count * 2);
  for (let index = 0; index < position.count; index += 1) {
    const x = position.getX(index);
    const y = position.getY(index);
    const side = x < 0 ? -1 : 1;
    if (Math.abs(x) > TORSO_HALF_WIDTH + 0.001) {
      // Ręka idzie w przeciwną stronę niż noga po tej samej stronie ciała.
      swing[index * 2] = -side;
      swing[index * 2 + 1] = SHOULDER_HEIGHT;
    } else if (y < HIP_HEIGHT - 0.001) {
      swing[index * 2] = side;
      swing[index * 2 + 1] = HIP_HEIGHT;
    }
  }
  geometry.setAttribute('aSwing', new BufferAttribute(swing, 2));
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
  private readonly step = { value: 0 };
  private dirtyMatrices = false;
  private dirtyGait = false;

  constructor(capacity: number, look: FigureLook, random: () => number) {
    this.capacity = capacity;
    const geometry = buildFigureGeometry(look);
    const gait = new Float32Array(capacity * 2);
    for (let index = 0; index < capacity; index += 1) {
      gait[index * 2] = random() * Math.PI * 2;
    }
    this.gait = new InstancedBufferAttribute(gait, 2);
    this.gait.setUsage(DynamicDrawUsage);
    geometry.setAttribute('aGait', this.gait);

    const material = new MeshLambertMaterial({ vertexColors: true });
    const step = this.step;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uStep = step;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
attribute vec2 aSwing;
attribute vec2 aGait;
uniform float uStep;`,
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
    };
    material.customProgramCacheKey = () => 'figure-gait';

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
    if (this.dirtyMatrices) {
      this.mesh.instanceMatrix.needsUpdate = true;
      this.dirtyMatrices = false;
    }
    if (this.dirtyGait) {
      this.gait.needsUpdate = true;
      this.dirtyGait = false;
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
