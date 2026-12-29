/**
 * Poświata lamp sceny 2: jasny krąg wokół każdej latarni, lampy i żarówki, który rozmywa się
 * w ciemność. Bez niej świecące bryły wyglądałyby jak jasne klocki, a nie jak światło.
 *
 * Wszystkie kręgi są jedną siatką rysowaną z dodawaniem jasności: jedno wywołanie rysowania.
 * Każdy krąg jest zwrócony do oczu gracza i leży na prostej między okiem a lampą. Scena stawia
 * gracza w trzech miejscach (plac, pod bramą, przy kracie), a gracz rusza głową: kręgi idą za
 * jego oczami (`follow`), więc poświata nie odstaje od lampy z żadnego miejsca. Jasność
 * poświaty się nie zmienia: nic nie błyska.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  Mesh,
  MeshBasicMaterial,
  Vector3,
  type ColorRepresentation,
} from '@iwsdk/core';
import { GATE, LAYOUT, POST_X } from './layout';
import { DUSK } from './palette';

/** Liczba odcinków na obwodzie kręgu. */
const SEGMENTS = 18;
/**
 * Pierścienie kręgu od środka: część promienia i część jasności środka. Jasność opada coraz
 * wolniej, więc krąg nie ma widocznej krawędzi.
 */
const RINGS = [
  [0.22, 0.46],
  [0.52, 0.13],
  [1, 0],
] as const;
/** Punkt, do którego kręgi są zwrócone na początku: oczy stojącego gracza w miejscu startu (m). */
const START_VIEWER = new Vector3(0, 1.6, 0);
/**
 * Krąg przysunięty do gracza stoi bliżej niż lampa, więc każde oko widzi go w nieco innym
 * miejscu względem lampy. Przysunięcie rośnie najwyżej z kwadratem odległości (m na m²):
 * przesunięcie widziane jednym okiem zostaje wtedy poniżej ok. 0,05°, także z bliska.
 */
const PULL_PER_SQUARE_METER = 0.027;
/** Kręgi ustawiają się na nowo, gdy oczy gracza przesuną się o tyle metrów. */
const FOLLOW_STEP = 0.03;
/** Kosinusy i sinusy kątów na obwodzie kręgu. */
const AROUND = Array.from({ length: SEGMENTS }, (_, step) => {
  const angle = (step / SEGMENTS) * Math.PI * 2;
  return [Math.cos(angle), Math.sin(angle)] as const;
});

interface Halo {
  position: Vector3;
  radius: number;
  color: ColorRepresentation;
  strength: number;
  /**
   * O tyle metrów krąg jest przysunięty do gracza: lampa wisi na ścianie, a krąg nie może
   * w niej utonąć. Promień maleje tak, żeby krąg wyglądał na tak samo duży.
   */
  pull: number;
}

/** Kręgi poświaty: latarnie bramy, lampa nad płytami, okno, latarnie na słupach i żarówki wianka. */
function halos(): Halo[] {
  const list: Halo[] = [];
  const lanternZ = GATE.z + GATE.post.bok / 2 + 0.15;
  for (const side of [-1, 1]) {
    list.push({
      position: new Vector3(side * POST_X, 2.56, lanternZ),
      radius: 1.2,
      color: DUSK.lightWarm,
      strength: 0.68,
      pull: 0.7,
    });
  }
  for (const lamp of LAYOUT.lampy) {
    if ('slup' in lamp && lamp.slup) {
      list.push({
        position: new Vector3(lamp.x, lamp.y, lamp.z),
        radius: 2.1,
        color: lamp.barwa === 'ulica' ? DUSK.lightStreet : DUSK.lightWarm,
        strength: 0.6,
        pull: 0,
      });
    } else if (lamp.nazwa === 'lampa nad płytami') {
      list.push({
        position: new Vector3(lamp.x, lamp.y, lamp.z),
        radius: 0.7,
        color: DUSK.lightWarm,
        strength: 0.5,
        pull: 0.5,
      });
    } else if (lamp.nazwa === 'okno biura przepustek') {
      list.push({
        position: new Vector3(lamp.x, lamp.y, lamp.z - 0.3),
        radius: 1.7,
        color: DUSK.lightWindow,
        strength: 0.22,
        pull: 0.8,
      });
    }
  }
  const wreath = LAYOUT.wianek_zarowek;
  for (let index = 0; index < wreath.zarowek; index += 1) {
    const angle = (index / wreath.zarowek) * Math.PI * 2;
    list.push({
      position: new Vector3(
        wreath.x + Math.sin(angle) * wreath.promien,
        wreath.y + Math.cos(angle) * wreath.promien,
        GATE.z + 0.11,
      ),
      radius: 0.15,
      color: DUSK.bulbs[index % DUSK.bulbs.length],
      strength: 0.42,
      pull: 0.25,
    });
  }
  return list;
}

/** Kręgi poświaty jako jedna siatka; `follow` trzyma je zwrócone do oczu gracza. */
export class Halos {
  /** Siatka kręgów; dziecko układu sceny. */
  readonly object: Mesh<BufferGeometry, MeshBasicMaterial>;

  private readonly list = halos();
  private readonly positions: BufferAttribute;
  private readonly toViewer = new Vector3();
  private readonly right = new Vector3();
  private readonly up = new Vector3();
  private readonly center = new Vector3();
  private readonly point = new Vector3();
  private readonly worldUp = new Vector3(0, 1, 0);
  /** Punkt, do którego kręgi są teraz zwrócone. */
  private readonly facedFrom = new Vector3();

  constructor() {
    const perHalo = 1 + RINGS.length * SEGMENTS;
    const colors: number[] = [];
    const indices: number[] = [];
    const color = new Color();
    this.list.forEach((halo, haloIndex) => {
      const first = haloIndex * perHalo;
      color.set(halo.color).multiplyScalar(halo.strength);
      colors.push(color.r, color.g, color.b);
      for (const [, strength] of RINGS) {
        for (let step = 0; step < SEGMENTS; step += 1) {
          colors.push(color.r * strength, color.g * strength, color.b * strength);
        }
      }
      for (let step = 0; step < SEGMENTS; step += 1) {
        const next = (step + 1) % SEGMENTS;
        indices.push(first, first + 1 + step, first + 1 + next);
        for (let ring = 0; ring < RINGS.length - 1; ring += 1) {
          const inner = first + 1 + ring * SEGMENTS;
          const outer = inner + SEGMENTS;
          indices.push(inner + step, outer + step, outer + next);
          indices.push(inner + step, outer + next, inner + next);
        }
      }
    });

    this.positions = new BufferAttribute(new Float32Array(this.list.length * perHalo * 3), 3);
    this.positions.setUsage(DynamicDrawUsage);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', this.positions);
    geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
    geometry.setIndex(indices);
    this.object = new Mesh(
      geometry,
      new MeshBasicMaterial({
        vertexColors: true,
        blending: AdditiveBlending,
        transparent: true,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      }),
    );
    // Po niebie i otoczeniu, przed napisami.
    this.object.renderOrder = 1100;
    this.object.frustumCulled = false;
    this.face(START_VIEWER);
  }

  /** Kręgi idą za oczami gracza (`viewer` w układzie sceny); drobne ruchy głowy pomija. */
  follow(viewer: Vector3): void {
    if (viewer.distanceToSquared(this.facedFrom) > FOLLOW_STEP * FOLLOW_STEP) {
      this.face(viewer);
    }
  }

  /** Zwraca każdy krąg do punktu `viewer` (oczy gracza w układzie sceny). */
  face(viewer: Vector3): void {
    const { toViewer, right, up, center, point } = this;
    this.facedFrom.copy(viewer);
    let vertex = 0;
    for (const halo of this.list) {
      toViewer.copy(viewer).sub(halo.position);
      const distance = Math.max(0.2, toViewer.length());
      toViewer.normalize();
      right.crossVectors(this.worldUp, toViewer);
      if (right.lengthSq() < 1e-6) {
        // Gracz dokładnie pod lampą albo nad nią: dowolny kierunek poziomy.
        right.set(1, 0, 0);
      }
      right.normalize();
      up.crossVectors(toViewer, right);
      const pull = Math.min(halo.pull, distance * 0.5, PULL_PER_SQUARE_METER * distance * distance);
      center.copy(halo.position).addScaledVector(toViewer, pull);
      const radius = (halo.radius * (distance - pull)) / distance;

      this.positions.setXYZ(vertex, center.x, center.y, center.z);
      vertex += 1;
      for (const [share] of RINGS) {
        for (const [cos, sin] of AROUND) {
          point
            .copy(center)
            .addScaledVector(right, cos * radius * share)
            .addScaledVector(up, sin * radius * share);
          this.positions.setXYZ(vertex, point.x, point.y, point.z);
          vertex += 1;
        }
      }
    }
    this.positions.needsUpdate = true;
  }

  dispose(): void {
    this.object.removeFromParent();
    this.object.geometry.dispose();
    this.object.material.dispose();
  }
}
