/**
 * Ludzie sceny 2 (03_SCENY.md: przed bramą 150–300 postaci, za bramą 15–25 stoczniowców
 * w kaskach i kombinezonach; postacie stylizowane, bez rysów twarzy).
 *
 * Trzy siatki instancji, czyli trzy wywołania rysowania na cały tłum: kobiety i mężczyźni
 * przed bramą oraz stoczniowcy za bramą. Każda postać przed bramą ma własne kolory ubrania.
 * Światło zmierzchu postać dostaje jako barwę zależną od miejsca, w którym stoi (light.ts).
 *
 * Miejsca postaci wyznacza spots.ts: rozstawienie jest powtarzalne, bo to samo ziarno
 * z content/scena2-uklad.json daje zawsze ten sam tłum.
 */
import { Color, Group } from '@iwsdk/core';
import { FigureCrowd, type FigureLook } from '../../engine/figure-crowd';
import { seededRandom } from '../../engine/random';
import { LAYOUT } from './layout';
import { figureLight } from './light';
import { DUSK } from './palette';
import { crowdSpots, workerSpots, type Spot } from './spots';

const CROWD = LAYOUT.tlum;
const WORKERS = LAYOUT.stoczniowcy;

/** Stojące postacie kołyszą się lekko: największe wychylenie głowy (m). */
const SWAY = 0.016;

const WOMAN: FigureLook = {
  suit: 0xffffff,
  legs: 0xffffff,
  skin: DUSK.skin,
  helmet: DUSK.hairBrown,
  boots: DUSK.shoes,
  calves: DUSK.stockings,
};
const MAN: FigureLook = {
  suit: 0xffffff,
  legs: 0xffffff,
  skin: DUSK.skin,
  helmet: DUSK.hairDark,
  boots: DUSK.shoes,
};
const WORKER: FigureLook = {
  suit: DUSK.workerSuit,
  legs: DUSK.workerLegs,
  skin: DUSK.skin,
  helmet: DUSK.workerHelmet,
  boots: DUSK.workerBoots,
};

export class GateCrowd {
  /** Siatki postaci; dziecko układu sceny. */
  readonly object = new Group();
  /** Liczba postaci przed bramą i za bramą. */
  readonly before: number;
  readonly behind: number;
  /** Odległość najbliższej postaci od miejsca gracza (m). */
  readonly nearest: number;

  private readonly meshes: FigureCrowd[] = [];

  constructor() {
    const random = seededRandom(CROWD.ziarno);
    const spots = crowdSpots(random);
    const women = spots.filter((spot) => spot.woman);
    const men = spots.filter((spot) => !spot.woman);
    this.before = spots.length;
    this.nearest = Math.min(...spots.map((spot) => Math.hypot(spot.x, spot.z)));

    const light = new Color();
    const top = new Color();
    const bottom = new Color();
    const dress = (crowd: FigureCrowd, list: readonly Spot[], bottoms: readonly number[]): void => {
      list.forEach((spot, index) => {
        const scale = (spot.woman ? 0.9 : 0.95) + random() * 0.11;
        crowd.place(index, spot.x, 0, spot.z, spot.heading, scale);
        crowd.setTint(index, figureLight(spot.x, spot.z, light));
        top.set(pick(DUSK.tops, random)).multiplyScalar(0.85 + random() * 0.3);
        bottom.set(pick(bottoms, random)).multiplyScalar(0.85 + random() * 0.3);
        crowd.setClothes(index, top, bottom);
      });
      crowd.used = list.length;
      this.meshes.push(crowd);
      this.object.add(crowd.mesh);
    };
    dress(
      new FigureCrowd(women.length, WOMAN, random, { shape: 'woman', clothes: true, sway: SWAY }),
      women,
      DUSK.skirts,
    );
    dress(
      new FigureCrowd(men.length, MAN, random, { shape: 'man', clothes: true, sway: SWAY }),
      men,
      DUSK.bottoms,
    );

    const workerRandom = seededRandom(WORKERS.ziarno);
    const workers = workerSpots(workerRandom);
    this.behind = workers.length;
    const crowd = new FigureCrowd(workers.length, WORKER, workerRandom, { sway: SWAY });
    workers.forEach((spot, index) => {
      crowd.place(index, spot.x, 0, spot.z, spot.heading, 0.95 + workerRandom() * 0.1);
      crowd.setTint(index, figureLight(spot.x, spot.z, light));
    });
    crowd.used = workers.length;
    this.meshes.push(crowd);
    this.object.add(crowd.mesh);
  }

  update(deltaSeconds: number): void {
    for (const crowd of this.meshes) {
      crowd.update(deltaSeconds);
    }
  }

  dispose(): void {
    this.object.removeFromParent();
    for (const crowd of this.meshes) {
      crowd.dispose();
    }
  }
}

function pick<T>(list: readonly T[], random: () => number): T {
  return list[Math.floor(random() * list.length)];
}
