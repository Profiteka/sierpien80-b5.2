/**
 * Poświata lamp sceny 2: jasny krąg wokół każdej latarni, lampy i żarówki, który rozmywa się
 * w ciemność. Bez niej świecące bryły wyglądałyby jak jasne klocki, a nie jak światło.
 *
 * Wszystkie kręgi są jedną siatką rysowaną z dodawaniem jasności: jedno wywołanie rysowania.
 * Każdy krąg jest zwrócony do miejsca, w którym stoi gracz; gracz się nie przemieszcza, więc
 * kręgi nie muszą się obracać. Poświata się nie zmienia: nic nie błyska.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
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
/** Punkt, do którego zwrócone są kręgi: oczy stojącego gracza w miejscu startu (m). */
const VIEWER = new Vector3(0, 1.6, 0);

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

export function buildHaloMesh(): Mesh<BufferGeometry, MeshBasicMaterial> {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const toViewer = new Vector3();
  const right = new Vector3();
  const up = new Vector3();
  const center = new Vector3();
  const point = new Vector3();
  const color = new Color();
  const worldUp = new Vector3(0, 1, 0);

  for (const halo of halos()) {
    toViewer.copy(VIEWER).sub(halo.position);
    const distance = toViewer.length();
    toViewer.divideScalar(distance);
    right.crossVectors(worldUp, toViewer).normalize();
    up.crossVectors(toViewer, right);
    const pull = Math.min(halo.pull, distance * 0.5);
    center.copy(halo.position).addScaledVector(toViewer, pull);
    const radius = (halo.radius * (distance - pull)) / distance;

    const first = positions.length / 3;
    color.set(halo.color).multiplyScalar(halo.strength);
    positions.push(center.x, center.y, center.z);
    colors.push(color.r, color.g, color.b);
    for (const [share, strength] of RINGS) {
      for (let step = 0; step < SEGMENTS; step += 1) {
        const angle = (step / SEGMENTS) * Math.PI * 2;
        point
          .copy(center)
          .addScaledVector(right, Math.cos(angle) * radius * share)
          .addScaledVector(up, Math.sin(angle) * radius * share);
        positions.push(point.x, point.y, point.z);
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
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
  geometry.setIndex(indices);
  const mesh = new Mesh(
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
  // Po niebie i otoczeniu; kręgi są zwrócone do gracza z każdej strony tak samo.
  mesh.renderOrder = 1100;
  mesh.frustumCulled = false;
  return mesh;
}
