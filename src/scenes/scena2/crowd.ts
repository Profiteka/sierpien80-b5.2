/**
 * Ludzie sceny 2 (03_SCENY.md: przed bramą 150–300 postaci, za bramą 15–25 stoczniowców
 * w kaskach i kombinezonach; postacie stylizowane, bez rysów twarzy).
 *
 * Cztery siatki instancji, czyli cztery wywołania rysowania na wszystkich ludzi: kobiety
 * i mężczyźni przed bramą, stoczniowcy za bramą oraz brat gracza. Każda postać przed bramą
 * ma własne kolory ubrania. Światło zmierzchu postać dostaje jako barwę zależną od miejsca,
 * w którym stoi (light.ts).
 *
 * Miejsca postaci wyznacza spots.ts: rozstawienie jest powtarzalne, bo to samo ziarno
 * z content/scena2-uklad.json daje zawsze ten sam tłum.
 *
 * Rozmówcy to dwanaście osób z danych układu i stoczniowiec przy kracie. Scena może każdego
 * z nich rozjaśnić i obrócić twarzą do gracza. Brat przychodzi z głębi stoczni do kraty,
 * macha i staje twarzą do gracza.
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
const BROTHER = LAYOUT.brat;

/** Stojące postacie kołyszą się lekko: największe wychylenie głowy (m). */
const SWAY = 0.016;
/** Wysokość postaci o skali 1 (m): wierzch włosów albo kasku. */
const FIGURE_HEIGHT = 1.79;
/** Rozjaśnienie wyróżnionego rozmówcy: tyle razy jaśniejszy przy pełnym wyróżnieniu. */
const GLOW = 1.75;
/** Ziarno wyglądu brata: jego faza kroku i odcień nie zależą od reszty stoczniowców. */
const BROTHER_SEED = 31;
/** Czas, w którym ręka brata unosi się do machania i opada (s). */
const WAVE_SECONDS = 0.45;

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

/** Kto mówi: od tego zależy kwestia rozmówcy. */
export type TalkerKind = 'woman' | 'man' | 'worker';

/** Rozmówca: postać, którą gracz może wskazać i zapytać. */
export interface Talker {
  /** Miejsce stóp w układzie sceny (m). */
  readonly x: number;
  readonly z: number;
  /** Wzrost postaci (m). */
  readonly height: number;
  readonly kind: TalkerKind;
}

/** Rozmówca razem z tym, czego trzeba, żeby zmienić jego wygląd. */
interface TalkerFigure extends Talker {
  readonly mesh: FigureCrowd;
  readonly index: number;
  readonly scale: number;
  /** Kierunek, w którym postać stoi sama z siebie (rad). */
  readonly heading: number;
  /** Barwa światła w miejscu postaci. */
  readonly light: Color;
}

export class GateCrowd {
  /** Siatki postaci; dziecko układu sceny. */
  readonly object = new Group();
  /** Liczba postaci przed bramą i za bramą (bez brata). */
  readonly before: number;
  readonly behind: number;
  /** Odległość najbliższej postaci od miejsca gracza (m). */
  readonly nearest: number;
  /** Rozmówcy: dwanaście osób z tłumu w kolejności z danych układu, na końcu stoczniowiec. */
  readonly talkers: readonly Talker[];
  /** Miejsca wszystkich postaci przed bramą. */
  readonly spots: readonly Spot[];

  private readonly meshes: FigureCrowd[] = [];
  private readonly figures: TalkerFigure[] = [];
  private readonly brother: FigureCrowd;
  private readonly tint = new Color();
  /** Droga brata: 0 = jeszcze go nie ma, potem przebyta część drogi od 0 do 1. */
  private brotherWalk = -1;
  private brotherFacing = 0;
  private waving = false;
  private wave = 0;

  constructor() {
    const random = seededRandom(CROWD.ziarno);
    const spots = crowdSpots(random);
    const women = spots.filter((spot) => spot.woman);
    const men = spots.filter((spot) => !spot.woman);
    this.spots = spots;
    this.before = spots.length;
    this.nearest = Math.min(...spots.map((spot) => Math.hypot(spot.x, spot.z)));
    // Rozmówcy z danych stoją na początku listy miejsc, więc także na początku swoich siatek.
    const listed = new Set(spots.slice(0, CROWD.rozmowcy.length));
    const talkers = new Map<Spot, TalkerFigure>();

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
        if (listed.has(spot)) {
          talkers.set(spot, {
            x: spot.x,
            z: spot.z,
            height: FIGURE_HEIGHT * scale,
            kind: spot.woman ? 'woman' : 'man',
            mesh: crowd,
            index,
            scale,
            heading: spot.heading,
            light: light.clone(),
          });
        }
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
    for (const spot of spots.slice(0, CROWD.rozmowcy.length)) {
      const figure = talkers.get(spot);
      if (figure) {
        this.figures.push(figure);
      }
    }

    const workerRandom = seededRandom(WORKERS.ziarno);
    const workers = workerSpots(workerRandom);
    this.behind = workers.length;
    const crowd = new FigureCrowd(workers.length, WORKER, workerRandom, { sway: SWAY });
    workers.forEach((spot, index) => {
      const scale = 0.95 + workerRandom() * 0.1;
      crowd.place(index, spot.x, 0, spot.z, spot.heading, scale);
      crowd.setTint(index, figureLight(spot.x, spot.z, light));
      const item = WORKERS.przy_kracie[index];
      if (item && 'rozmowca' in item && item.rozmowca) {
        this.figures.push({
          x: spot.x,
          z: spot.z,
          height: FIGURE_HEIGHT * scale,
          kind: 'worker',
          mesh: crowd,
          index,
          scale,
          heading: spot.heading,
          light: light.clone(),
        });
      }
    });
    crowd.used = workers.length;
    this.meshes.push(crowd);
    this.object.add(crowd.mesh);
    this.talkers = this.figures;

    // Brat: osobna siatka z jedną postacią, bo tylko on chodzi i macha.
    this.brother = new FigureCrowd(1, WORKER, seededRandom(BROTHER_SEED), {
      sway: SWAY,
      wave: true,
    });
    this.brother.used = 1;
    this.meshes.push(this.brother);
    this.object.add(this.brother.mesh);
  }

  /**
   * Wyróżnienie rozmówcy: `glow` od 0 (jak reszta tłumu) do 1 (wyraźnie jaśniejszy),
   * `turn` od 0 (stoi jak stał) do 1 (twarzą do punktu `toward` w układzie sceny).
   */
  showTalker(index: number, glow: number, turn: number, toward: { x: number; z: number }): void {
    const figure = this.figures[index];
    if (!figure) {
      return;
    }
    figure.mesh.setTint(
      figure.index,
      this.tint.copy(figure.light).multiplyScalar(1 + (GLOW - 1) * glow),
    );
    const facing = Math.atan2(toward.x - figure.x, toward.z - figure.z);
    figure.mesh.place(
      figure.index,
      figure.x,
      0,
      figure.z,
      turnToward(figure.heading, facing, turn),
      figure.scale,
    );
  }

  /** Brat rusza z głębi stoczni do kraty. `toward`: miejsce gracza, do którego się zwróci. */
  startBrother(toward: { x: number; z: number }): void {
    this.brotherWalk = 0;
    this.brotherFacing = Math.atan2(toward.x - BROTHER.do.x, toward.z - BROTHER.do.z);
    this.waving = false;
    this.wave = 0;
  }

  /** Stawia brata od razu przy kracie (start sceny od późniejszego etapu). */
  placeBrother(toward: { x: number; z: number }): void {
    this.startBrother(toward);
    this.brotherWalk = 1;
  }

  /** Czy brat stoi już przy kracie. */
  get brotherArrived(): boolean {
    return this.brotherWalk >= 1;
  }

  /** Miejsce brata w układzie sceny (m) albo `null`, gdy jeszcze go nie ma. */
  get brotherAt(): { x: number; z: number } | null {
    if (this.brotherWalk < 0) {
      return null;
    }
    const share = Math.min(1, this.brotherWalk);
    return {
      x: BROTHER.od.x + (BROTHER.do.x - BROTHER.od.x) * share,
      z: BROTHER.od.z + (BROTHER.do.z - BROTHER.od.z) * share,
    };
  }

  /** Czy brat ma machać uniesioną ręką. */
  setBrotherWaving(on: boolean): void {
    this.waving = on;
  }

  update(deltaSeconds: number): void {
    this.moveBrother(deltaSeconds);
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

  private moveBrother(deltaSeconds: number): void {
    const brother = this.brother;
    if (this.brotherWalk < 0) {
      brother.hide(0);
      return;
    }
    const length = Math.hypot(BROTHER.do.x - BROTHER.od.x, BROTHER.do.z - BROTHER.od.z);
    const walking = this.brotherWalk < 1;
    if (walking) {
      this.brotherWalk = Math.min(1, this.brotherWalk + (BROTHER.predkosc * deltaSeconds) / length);
    }
    const at = this.brotherAt;
    if (!at) {
      return;
    }
    // W drodze patrzy tam, dokąd idzie; przy kracie zwraca się do gracza.
    const along = Math.atan2(BROTHER.do.x - BROTHER.od.x, BROTHER.do.z - BROTHER.od.z);
    brother.place(0, at.x, 0, at.z, walking ? along : this.brotherFacing, 1);
    brother.setWalking(0, walking ? 1 : 0);
    brother.setTint(0, figureLight(at.x, at.z, this.tint));
    const target = this.waving ? 1 : 0;
    const step = deltaSeconds / WAVE_SECONDS;
    this.wave += Math.max(-step, Math.min(step, target - this.wave));
    brother.setWave(0, this.wave);
  }
}

/** Kierunek pośredni między `from` a `to` (rad), krótszą drogą; `share` od 0 do 1. */
function turnToward(from: number, to: number, share: number): number {
  const turn = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + turn * share;
}

function pick<T>(list: readonly T[], random: () => number): T {
  return list[Math.floor(random() * list.length)];
}
