/**
 * Ślad strzałek na nawierzchni: podpowiedź wizualna sceny, która prowadzi gracza od miejsca,
 * w którym stoi sygnalista, łukiem wokół żurawia do ramy celu na pochylni.
 *
 * Ślad leży dalej od żurawia niż droga ładunku: z fotela widać go wtedy w oknie dolnym jako
 * rząd strzałek ponad wiszącą sekcją. Strzałki stoją w miejscu; wzdłuż śladu przesuwa się
 * fala jasności w stronę celu. Gdy żuraw obraca się w prawo, rząd przesuwa się w oknie
 * w lewo, aż z prawej strony wjedzie w pole widzenia rama celu.
 *
 * Wszystko w układzie stoczni: początek w osi żurawia, kierunki w stopniach od bramy.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
} from '@iwsdk/core';
import layout from '../../../content/scena1-uklad.json';
import { DEGREES } from './layout';
import { MARKER } from './palette';

const data = layout.prowadzenie;

/** Strzałka: połowa rozpiętości w poprzek śladu, długość wzdłuż śladu i szerokość ramienia (m). */
const CHEVRON = { halfSpan: 1.8, depth: 2.8, bar: 1 } as const;
/** Wysokość strzałek nad ziemią (m): ponad nawierzchniami i szynami. */
const HEIGHT = 0.34;
/** Fala jasności: długość w strzałkach i czas, po którym strzałka znów jest najjaśniejsza (s). */
const WAVE = { chevrons: 6, seconds: 1.8 } as const;
/** Jasność strzałki poza falą, jako część pełnego koloru. */
const DIM = 0.38;
const VERTICES_PER_CHEVRON = 8;

export class GuideTrail {
  /** Siatka śladu; dziecko układu stoczni. */
  readonly object: Mesh<BufferGeometry, MeshBasicMaterial>;

  private readonly colors: BufferAttribute;
  private readonly bright = new Color(MARKER.target);
  private count = 0;
  private time = 0;

  constructor() {
    const positions: number[] = [];
    const indices: number[] = [];
    for (const point of samplePath(data.odstep)) {
      const base = positions.length / 3;
      // Dwa ukośne pasy schodzące się w grocie; grot wskazuje kierunek śladu.
      const { x, z, alongX, alongZ } = point;
      const acrossX = -alongZ;
      const acrossZ = alongX;
      const back = -CHEVRON.depth / 2;
      const tip = CHEVRON.depth / 2;
      for (const side of [-1, 1]) {
        const corners: [number, number][] = [
          [back, side * CHEVRON.halfSpan],
          [back + CHEVRON.bar, side * CHEVRON.halfSpan],
          [tip, 0],
          [tip - CHEVRON.bar, 0],
        ];
        for (const [along, across] of corners) {
          positions.push(
            x + alongX * along + acrossX * across,
            HEIGHT,
            z + alongZ * along + acrossZ * across,
          );
        }
      }
      // Materiał rysuje obie strony, więc kolejność wierzchołków pasa nie ma znaczenia.
      for (const start of [base, base + 4]) {
        indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
      }
      this.count += 1;
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
    this.colors = new BufferAttribute(new Float32Array(positions.length), 3);
    geometry.setAttribute('color', this.colors);
    geometry.setIndex(indices);
    this.object = new Mesh(
      geometry,
      new MeshBasicMaterial({ vertexColors: true, fog: false, side: DoubleSide }),
    );
    this.object.visible = false;
    this.paint();
  }

  /** Pokazuje albo chowa ślad. */
  show(visible: boolean): void {
    this.object.visible = visible;
  }

  update(deltaSeconds: number): void {
    if (!this.object.visible) {
      return;
    }
    this.time += deltaSeconds;
    this.paint();
  }

  dispose(): void {
    this.object.geometry.dispose();
    this.object.material.dispose();
  }

  /** Przelicza kolory strzałek: fala jasności biegnie w stronę celu. */
  private paint(): void {
    const { bright } = this;
    const array = this.colors.array as Float32Array;
    for (let index = 0; index < this.count; index += 1) {
      const phase = index / WAVE.chevrons - this.time / WAVE.seconds;
      const wave = 0.5 + 0.5 * Math.cos(phase * Math.PI * 2);
      // Wąski grzbiet fali: większość strzałek jest przygaszona, a jasna plama biegnie do celu.
      const level = DIM + (1 - DIM) * wave * wave * wave;
      const offset = index * VERTICES_PER_CHEVRON * 3;
      for (let vertex = 0; vertex < VERTICES_PER_CHEVRON; vertex += 1) {
        array[offset + vertex * 3] = bright.r * level;
        array[offset + vertex * 3 + 1] = bright.g * level;
        array[offset + vertex * 3 + 2] = bright.b * level;
      }
    }
    this.colors.needsUpdate = true;
  }
}

interface PathPoint {
  x: number;
  z: number;
  /** Jednostkowy kierunek śladu w tym miejscu. */
  alongX: number;
  alongZ: number;
}

/** Punkty co `step` metrów wzdłuż śladu opisanego kierunkami i odległościami od osi żurawia. */
function samplePath(step: number): PathPoint[] {
  // Gęsta łamana: między punktami z danych kierunek i odległość zmieniają się liniowo.
  const fine: { x: number; z: number }[] = [];
  for (let index = 0; index + 1 < data.slad.length; index += 1) {
    const from = data.slad[index];
    const to = data.slad[index + 1];
    const pieces = Math.max(1, Math.ceil(Math.abs(to.kierunek - from.kierunek) * 2));
    for (let piece = index === 0 ? 0 : 1; piece <= pieces; piece += 1) {
      const share = piece / pieces;
      const direction = from.kierunek + (to.kierunek - from.kierunek) * share;
      const distance = from.odleglosc + (to.odleglosc - from.odleglosc) * share;
      fine.push({
        x: Math.sin(direction * DEGREES) * distance,
        z: -Math.cos(direction * DEGREES) * distance,
      });
    }
  }

  const points: PathPoint[] = [];
  let next = step / 2;
  let travelled = 0;
  for (let index = 0; index + 1 < fine.length; index += 1) {
    const from = fine[index];
    const to = fine[index + 1];
    const length = Math.hypot(to.x - from.x, to.z - from.z);
    while (length > 0 && next <= travelled + length) {
      const share = (next - travelled) / length;
      points.push({
        x: from.x + (to.x - from.x) * share,
        z: from.z + (to.z - from.z) * share,
        alongX: (to.x - from.x) / length,
        alongZ: (to.z - from.z) / length,
      });
      next += step;
    }
    travelled += length;
  }
  return points;
}
