/**
 * Otoczenie sceny 1 z prostych brył, w układzie stoczni (oś żurawia gracza w początku,
 * −Z wskazuje bramę, +X pochylnię).
 *
 * Układ według 03_SCENY.md: plac składowy po lewej, pochylnia z kadłubem po prawej,
 * hale ok. 80 m po lewej, woda w oddali, brama i plac ok. 250 m na wprost. Układ stoczni
 * jest poglądowy, nie odtwarza planu prawdziwego zakładu. Wygląd według obrazów R1, R2, R4 i R9.
 *
 * Teren jest opisany we własnym układzie, w którym oś pochylni leży na Z = 0. Żuraw gracza
 * stoi na swoim torze tak, żeby podpory na pochylni wypadały w kierunku celu ładunku, więc
 * teren jest przesunięty wzdłuż toru o `SITE_SHIFT`. Położenia z danych (ładunek, sąsiednie
 * żurawie) są podane w układzie stoczni.
 *
 * Wszystko, co nieruchome, trafia do jednej siatki: jedno wywołanie rysowania na całe otoczenie.
 * Powierzchnie leżące na sobie mają różne wysokości, żeby z daleka nie migotały.
 */
import type { BufferGeometry, ColorRepresentation } from '@iwsdk/core';
import { ShapeBatch, type Triple } from '../../engine/shape-batch';
import { CABIN_FLOOR_HEIGHT, DEGREES, LOAD, SURROUNDINGS } from './layout';
import { DAWN } from './palette';

const UP: Triple = [0, 1, 0];
/** Zasięg terenu i wody od osi żurawia (m). Dalej wszystko ginie we mgle. */
const EXTENT = 1500;
const QUAY = SURROUNDINGS.quayRight;
/** Przesunięcie terenu wzdłuż toru żurawia: oś pochylni przechodzi przez cel ładunku. */
const SITE_SHIFT = LOAD.target.z;
/** Mur z bramą w układzie terenu: po przesunięciu stoi w odległości z 03_SCENY.md. */
const GATE = -SURROUNDINGS.gateAhead - SITE_SHIFT;
/** Krawędź placu przed bramą od strony stoczni. */
const SQUARE_EDGE = GATE + 45;
const HALLS = -SURROUNDINGS.hallsLeft;
/** Poziom wody względem nabrzeża (m). */
const WATER = -1.4;

/** Wysokość, na której obrotowe nadwozie żurawia gracza styka się z portalem. */
export const PORTAL_TOP = CABIN_FLOOR_HEIGHT - 9.2;

export interface ShipyardOptions {
  /** Kierunek słońca w stopniach od kierunku na bramę, w prawo: tam leży pas światła na wodzie. */
  sunDirection: number;
  /** Czy na placu stoi nieruchoma sekcja w miejscu startu ładunku. */
  loadAtStart: boolean;
}

export function buildShipyardGeometry(options: ShipyardOptions): BufferGeometry {
  const shapes = new ShapeBatch();
  const random = seededRandom(1980);

  addGround(shapes, options.sunDirection);
  addPortal(shapes, 0, 0, 5, PORTAL_TOP, DAWN.ownBody);

  shapes.setShift(0, 0, SITE_SHIFT);
  addSurfaces(shapes);
  addYard(shapes, options.loadAtStart);
  addSlipway(shapes);
  addHalls(shapes);
  addGateAndCity(shapes, random);
  addSouthSide(shapes);
  shapes.setShift(0, 0, 0);

  addFarShore(shapes, random);
  for (const crane of SURROUNDINGS.cranes) {
    addCrane(shapes, crane.x, crane.z, crane.obrot, crane.wysieg);
  }
  return shapes.build();
}

/** Powtarzalny generator liczb z zakresu 0–1: sylwetki w oddali wyglądają zawsze tak samo. */
function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Płaska płyta na wysokości `y`, widoczna z góry. */
function slab(
  shapes: ShapeBatch,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  y: number,
  color: ColorRepresentation,
): void {
  shapes.quadFacing([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], UP, color);
}

/** Ląd, woda i pas światła na wodzie: w układzie stoczni, bez przesunięcia terenu. */
function addGround(shapes: ShapeBatch, sunDirection: number): void {
  // Ląd, woda i krawędź nabrzeża.
  slab(shapes, -EXTENT, QUAY, -EXTENT, EXTENT, 0, DAWN.ground);
  slab(shapes, QUAY, EXTENT, -EXTENT, EXTENT, WATER, DAWN.water);
  shapes.block([QUAY - 1, WATER - 1, -EXTENT], [QUAY, 0.4, EXTENT], DAWN.slipway);

  // Pas światła na wodzie w stronę słońca: trapez od nabrzeża po horyzont.
  const angle = sunDirection * DEGREES;
  const along: [number, number] = [Math.sin(angle), -Math.cos(angle)];
  const across: [number, number] = [-along[1], along[0]];
  const glint = (distance: number, half: number): Triple[] => [
    [along[0] * distance - across[0] * half, WATER + 0.25, along[1] * distance - across[1] * half],
    [along[0] * distance + across[0] * half, WATER + 0.25, along[1] * distance + across[1] * half],
  ];
  const [nearLeft, nearRight] = glint((QUAY + 12) / along[0], 9);
  const [farLeft, farRight] = glint(1180, 60);
  shapes.quadFacing(nearLeft, nearRight, farRight, farLeft, UP, DAWN.waterGlint);
}

/** Punkt z układu stoczni przeliczony na układ terenu. */
function onSite(point: { x: number; z: number }): { x: number; z: number } {
  return { x: point.x, z: point.z - SITE_SHIFT };
}

/** Nawierzchnie i tory w układzie terenu. */
function addSurfaces(shapes: ShapeBatch): void {
  // Nawierzchnie: plac składowy, pochylnia, drogi, plac przed bramą.
  shapes.block([-70, 0, -40], [-14, 0.12, 40], DAWN.yard);
  shapes.block([14, 0, -24], [QUAY - 2, 0.18, 24], DAWN.slipway);
  shapes.quadFacing(
    [QUAY - 2, 0.18, -24],
    [QUAY - 2, 0.18, 24],
    [QUAY + 16, WATER - 0.4, 24],
    [QUAY + 16, WATER - 0.4, -24],
    UP,
    DAWN.slipway,
  );
  // Droga do bramy przechodzi w utwardzony pas pod torem żurawia gracza.
  shapes.block([-12, 0, SQUARE_EDGE], [12, 0.1, 48], DAWN.road);
  shapes.block([-70, 0, -58], [QUAY - 4, 0.1, -42], DAWN.road);
  shapes.block([-48, 0, GATE + 1], [46, 0.3, SQUARE_EDGE], DAWN.square);

  // Spoiny płyt w pobliżu żurawia; dalej byłyby cieńsze od piksela i migotałyby.
  for (let x = -62; x <= -22; x += 8) {
    shapes.block([x - 0.1, 0.12, -40], [x + 0.1, 0.15, 40], DAWN.joint);
  }
  for (let z = -32; z <= 32; z += 8) {
    shapes.block([-70, 0.12, z - 0.1], [-14, 0.15, z + 0.1], DAWN.joint);
  }
  for (let x = 22; x <= 70; x += 8) {
    shapes.block([x - 0.1, 0.18, -24], [x + 0.1, 0.21, 24], DAWN.joint);
  }
  for (const z of [-16, -8, 8, 16]) {
    shapes.block([14, 0.18, z - 0.1], [70, 0.21, z + 0.1], DAWN.joint);
  }

  // Tor żurawia gracza i tory żurawi wzdłuż pochylni.
  for (const x of [-5, 5]) {
    shapes.block([x - 0.16, 0, -36], [x + 0.16, 0.24, 62], DAWN.rail);
    for (const z of [-36.5, 62.5]) {
      shapes.block([x - 0.6, 0, z - 0.5], [x + 0.6, 1.1, z + 0.5], DAWN.craneRust);
    }
  }
  for (const center of [-30, 30]) {
    for (const z of [center - 4, center + 4]) {
      shapes.block([20, 0, z - 0.16], [QUAY - 6, 0.26, z + 0.16], DAWN.rail);
    }
  }
}

/** Portal żurawia: cztery nogi z wózkami, stężenia i pomost. */
function addPortal(
  shapes: ShapeBatch,
  x: number,
  z: number,
  spread: number,
  top: number,
  color: ColorRepresentation,
): void {
  const upper = spread * 0.62;
  const deck = top - 1.3;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      shapes.beam(
        [x + sx * spread, 1, z + sz * spread],
        [x + sx * upper, deck, z + sz * upper],
        1,
        color,
      );
      shapes.box([1.7, 1.1, 3.4], [x + sx * spread, 0.75, z + sz * spread], DAWN.craneRust);
    }
  }
  // Stężenia w połowie wysokości i skosy na dwóch ścianach.
  const mid = deck * 0.5;
  const girth = spread - (spread - upper) * (mid / deck);
  for (const side of [-1, 1]) {
    shapes.beam([x - girth, mid, z + side * girth], [x + girth, mid, z + side * girth], 0.5, color);
    shapes.beam([x + side * girth, mid, z - girth], [x + side * girth, mid, z + girth], 0.5, color);
    shapes.beam(
      [x + side * spread, 1.2, z - spread],
      [x + side * girth, mid, z + girth],
      0.36,
      color,
    );
  }
  shapes.block(
    [x - upper - 1.2, deck, z - upper - 1.2],
    [x + upper + 1.2, top - 0.2, z + upper + 1.2],
    color,
  );
  shapes.cylinder(3.3, 3.3, 0.2, [x, top - 0.1, z], DAWN.craneRust, 20);
}

/** Dwie drewniane podpory pod sekcję: belki wzdłuż osi Z na klockach. */
function addSupports(shapes: ShapeBatch, x: number, z: number, length: number): void {
  for (const offset of [-2, 2]) {
    shapes.block(
      [x + offset - 0.4, 0.15, z - length / 2],
      [x + offset + 0.4, 1, z + length / 2],
      DAWN.timber,
    );
    for (const end of [-1, 0, 1]) {
      shapes.block(
        [x + offset - 0.7, 0.12, z + (end * (length - 1.4)) / 2 - 0.5],
        [x + offset + 0.7, 0.55, z + (end * (length - 1.4)) / 2 + 0.5],
        DAWN.timber,
      );
    }
  }
}

/**
 * Otwarta sekcja kadłuba: dno, dwie burty i wręgi. Szerokość (wzdłuż Z) × długość (wzdłuż X) × wysokość.
 * `quarterTurn` obraca sekcję o 90°.
 */
function addSection(
  shapes: ShapeBatch,
  x: number,
  z: number,
  base: number,
  size: { width: number; length: number; height: number },
  color: ColorRepresentation,
  quarterTurn = false,
): void {
  const along = quarterTurn ? size.width : size.length;
  const across = quarterTurn ? size.length : size.width;
  const halfX = along / 2;
  const halfZ = across / 2;
  const top = base + size.height;
  const plate = 0.35;

  shapes.block([x - halfX, base, z - halfZ], [x + halfX, base + plate, z + halfZ], color);
  if (quarterTurn) {
    for (const side of [-1, 1]) {
      shapes.block(
        [x + side * halfX - (side > 0 ? plate : 0), base, z - halfZ],
        [x + side * halfX + (side > 0 ? 0 : plate), top, z + halfZ],
        color,
      );
    }
    for (const offset of [-0.3, 0.3]) {
      const frame = z + offset * across;
      shapes.block([x - halfX, base, frame - 0.15], [x + halfX, top - 0.5, frame + 0.15], color);
    }
  } else {
    for (const side of [-1, 1]) {
      shapes.block(
        [x - halfX, base, z + side * halfZ - (side > 0 ? plate : 0)],
        [x + halfX, top, z + side * halfZ + (side > 0 ? 0 : plate)],
        color,
      );
    }
    for (const offset of [-0.3, 0.3]) {
      const frame = x + offset * along;
      shapes.block([frame - 0.15, base, z - halfZ], [frame + 0.15, top - 0.5, z + halfZ], color);
    }
  }
}

function addYard(shapes: ShapeBatch, loadAtStart: boolean): void {
  const section = { width: LOAD.width, length: LOAD.length, height: LOAD.height };

  // Miejsce startu ładunku: podpory i, do czasu budowy ładunku, nieruchoma sekcja.
  const start = onSite(LOAD.start);
  addSupports(shapes, start.x, start.z, LOAD.width + 0.6);
  if (loadAtStart) {
    addSection(shapes, start.x, start.z, 1, section, DAWN.sectionRed);
  }

  // Inne sekcje czekające na placu.
  addSupports(shapes, -44, 22, 10.6);
  addSection(shapes, -44, 22, 1, section, DAWN.sectionGrey);
  addSupports(shapes, -46, -24, 9);
  addSection(shapes, -46, -24, 1, { width: 8.4, length: 6, height: 3.2 }, DAWN.sectionRed);
  addSection(shapes, -60, 2, 0.15, { width: 7, length: 9, height: 2.6 }, DAWN.sectionRed, true);
  addSection(shapes, -24, 27, 0.15, { width: 6, length: 5, height: 2.2 }, DAWN.sectionGrey);

  // Stosy blach i wiązki kształtowników.
  const stacks: [number, number, number, number, number][] = [
    [-22, -31, 9, 4, 1.4],
    [-33, -33, 7, 3, 0.9],
    [-62, -30, 8, 5, 1.8],
    [-63, 30, 9, 4, 1.1],
    [-30, 12, 6, 3, 0.7],
  ];
  for (const [x, z, width, depth, height] of stacks) {
    shapes.block(
      [x - width / 2, 0.12, z - depth / 2],
      [x + width / 2, height, z + depth / 2],
      DAWN.steel,
    );
    shapes.block(
      [x - width / 2 + 0.3, height, z - depth / 2 + 0.2],
      [x + width / 2 - 0.5, height + 0.25, z + depth / 2 - 0.3],
      DAWN.sectionRed,
    );
  }
  for (const [x, z] of [
    [-20, -14],
    [-21, 13],
    [-56, -14],
  ] as const) {
    for (let index = 0; index < 4; index += 1) {
      shapes.block(
        [x - 5 + index * 0.2, 0.12, z + index * 0.7],
        [x + 5, 0.5, z + index * 0.7 + 0.45],
        index % 2 === 0 ? DAWN.sectionRed : DAWN.steel,
      );
    }
  }
}

function addSlipway(shapes: ShapeBatch): void {
  // Puste podpory: cel ładunku, w osi pochylni przed dziobem kadłuba.
  const target = onSite(LOAD.target);
  addSupports(shapes, target.x, target.z, LOAD.width + 0.6);

  // Kadłub w budowie: dziób w stronę żurawia, rufa przy wodzie. Dół w czerwonym podkładzie.
  const outline: [number, number][] = [
    [44, 0],
    [52, -5.6],
    [63, -9],
    [140, -9],
    [150, -7],
    [150, 7],
    [140, 9],
    [63, 9],
    [52, 5.6],
  ];
  shapes.prism(outline, 1.7, 7.6, DAWN.hullRed);
  shapes.prism(outline, 7.6, 13, DAWN.hullGrey, DAWN.hullInside);
  // Wręgi i grodzie wystające ponad burty: kadłub jest jeszcze otwarty.
  for (let x = 66; x <= 144; x += 13) {
    shapes.block([x - 0.25, 13, -8.6], [x + 0.25, 14.1, 8.6], DAWN.hullRed);
  }
  shapes.block([56, 13, -0.3], [148, 13.7, 0.3], DAWN.hullRed);
  shapes.block([128, 13, -8.6], [149.5, 13.4, 8.6], DAWN.hullGrey);
  // Klocki stępkowe.
  for (let x = 48; x <= 148; x += 10) {
    shapes.block([x - 0.8, 0.18, -2], [x + 0.8, 1.7, 2], DAWN.timber);
  }

  // Rusztowania przy burtach.
  for (let x = 58; x <= 146; x += 22) {
    for (const side of [-1, 1]) {
      const z = side * (x < 62 ? 9.4 : 11.4);
      for (const dx of [-1.5, 1.5]) {
        for (const dz of [-1.1, 1.1]) {
          shapes.beam([x + dx, 0.18, z + dz], [x + dx, 13.4, z + dz], 0.22, DAWN.scaffold);
        }
      }
      for (const level of [4.4, 8.8, 13.2]) {
        shapes.block([x - 1.8, level, z - 1.4], [x + 1.8, level + 0.2, z + 1.4], DAWN.timber);
      }
    }
  }
}

interface HallSpec {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  eave: number;
  ridge: number;
  /** Kalenica biegnie wzdłuż tej osi. */
  along: 'x' | 'z';
  /** Ściana z bramami i pasem okien: zachodnia, wschodnia, północna albo południowa. */
  front?: 'w' | 'e' | 'n' | 's';
}

/** Hala: ściany, dach dwuspadowy ze świetlikiem, bramy i pas okien na ścianie frontowej. */
function addHall(shapes: ShapeBatch, hall: HallSpec): void {
  const { x0, x1, z0, z1, eave, ridge, along, front } = hall;
  shapes.block([x0, 0, z0], [x1, eave, z1], DAWN.hallWall);

  const roof = DAWN.hallRoof;
  if (along === 'z') {
    const middle = (x0 + x1) / 2;
    shapes.quadFacing(
      [x0 - 0.6, eave, z0],
      [middle, ridge, z0],
      [middle, ridge, z1],
      [x0 - 0.6, eave, z1],
      [-1, 1, 0],
      roof,
    );
    shapes.quadFacing(
      [x1 + 0.6, eave, z0],
      [middle, ridge, z0],
      [middle, ridge, z1],
      [x1 + 0.6, eave, z1],
      [1, 1, 0],
      roof,
    );
    shapes.triangleFacing(
      [x0, eave, z0],
      [x1, eave, z0],
      [middle, ridge, z0],
      [0, 0, -1],
      DAWN.hallWall,
    );
    shapes.triangleFacing(
      [x0, eave, z1],
      [x1, eave, z1],
      [middle, ridge, z1],
      [0, 0, 1],
      DAWN.hallWall,
    );
    shapes.block(
      [middle - 2.2, ridge - 0.6, z0 + 6],
      [middle + 2.2, ridge + 1.1, z1 - 6],
      DAWN.hallLantern,
    );
  } else {
    const middle = (z0 + z1) / 2;
    shapes.quadFacing(
      [x0, eave, z0 - 0.6],
      [x0, ridge, middle],
      [x1, ridge, middle],
      [x1, eave, z0 - 0.6],
      [0, 1, -1],
      roof,
    );
    shapes.quadFacing(
      [x0, eave, z1 + 0.6],
      [x0, ridge, middle],
      [x1, ridge, middle],
      [x1, eave, z1 + 0.6],
      [0, 1, 1],
      roof,
    );
    shapes.triangleFacing(
      [x0, eave, z0],
      [x0, eave, z1],
      [x0, ridge, middle],
      [-1, 0, 0],
      DAWN.hallWall,
    );
    shapes.triangleFacing(
      [x1, eave, z0],
      [x1, eave, z1],
      [x1, ridge, middle],
      [1, 0, 0],
      DAWN.hallWall,
    );
    shapes.block(
      [x0 + 6, ridge - 0.6, middle - 2.2],
      [x1 - 6, ridge + 1.1, middle + 2.2],
      DAWN.hallLantern,
    );
  }

  if (!front) {
    return;
  }
  // Bramy i pas okien wystają ze ściany o 0,3 m, żeby powierzchnie się nie pokrywały.
  const out = 0.3;
  const doorHeight = Math.min(9, eave - 3.5);
  const bandLow = eave - 2.6;
  const bandHigh = eave - 0.9;
  if (front === 'e' || front === 'w') {
    const face = front === 'e' ? x1 : x0;
    const outside = front === 'e' ? face + out : face - out;
    const count = Math.max(1, Math.round((z1 - z0) / 44));
    for (let index = 0; index < count; index += 1) {
      const center = z0 + ((index + 0.5) * (z1 - z0)) / count;
      shapes.block(
        [Math.min(face, outside), 0, center - 5.5],
        [Math.max(face, outside), doorHeight, center + 5.5],
        DAWN.hallDoor,
      );
    }
    shapes.block(
      [Math.min(face, outside), bandLow, z0 + 3],
      [Math.max(face, outside), bandHigh, z1 - 3],
      DAWN.hallBand,
    );
  } else {
    const face = front === 's' ? z1 : z0;
    const outside = front === 's' ? face + out : face - out;
    const count = Math.max(1, Math.round((x1 - x0) / 44));
    for (let index = 0; index < count; index += 1) {
      const center = x0 + ((index + 0.5) * (x1 - x0)) / count;
      shapes.block(
        [center - 5.5, 0, Math.min(face, outside)],
        [center + 5.5, doorHeight, Math.max(face, outside)],
        DAWN.hallDoor,
      );
    }
    shapes.block(
      [x0 + 3, bandLow, Math.min(face, outside)],
      [x1 - 3, bandHigh, Math.max(face, outside)],
      DAWN.hallBand,
    );
  }
}

function addHalls(shapes: ShapeBatch): void {
  const halls: HallSpec[] = [
    // Hale po lewej, ok. 80 m od osi żurawia, bramami do placu składowego.
    { x0: HALLS - 46, x1: HALLS, z0: -62, z1: 34, eave: 15, ridge: 20, along: 'z', front: 'e' },
    { x0: HALLS - 46, x1: HALLS, z0: 44, z1: 140, eave: 15, ridge: 20, along: 'z', front: 'e' },
    { x0: HALLS - 112, x1: HALLS - 56, z0: -44, z1: 120, eave: 18, ridge: 24, along: 'z' },
    // Hale po obu stronach drogi do bramy.
    {
      x0: -70,
      x1: -17,
      z0: SQUARE_EDGE + 10,
      z1: -64,
      eave: 14,
      ridge: 19,
      along: 'z',
      front: 'e',
    },
    { x0: 17, x1: 72, z0: SQUARE_EDGE + 10, z1: -64, eave: 14, ridge: 19, along: 'z', front: 'w' },
    { x0: 84, x1: 160, z0: SQUARE_EDGE + 29, z1: -66, eave: 12, ridge: 16, along: 'x', front: 's' },
    {
      x0: -150,
      x1: -84,
      z0: SQUARE_EDGE + 9,
      z1: -80,
      eave: 13,
      ridge: 17,
      along: 'x',
      front: 's',
    },
  ];
  for (const hall of halls) {
    addHall(shapes, hall);
  }
  // Kominy za halami.
  shapes.cylinder(1.8, 2.6, 68, [HALLS - 84, 34, -84], DAWN.brick, 10);
  shapes.cylinder(1.6, 2.3, 54, [HALLS - 140, 27, 44], DAWN.brick, 10);

  // Latarnie wzdłuż drogi do bramy.
  for (let z = -30; z >= SQUARE_EDGE + 5; z -= 34) {
    for (const x of [-13.5, 13.5]) {
      addLamp(shapes, x, z, 9);
    }
  }
}

function addLamp(shapes: ShapeBatch, x: number, z: number, height: number): void {
  shapes.beam([x, 0, z], [x, height, z], 0.28, DAWN.lamp);
  shapes.box([1.5, 0.3, 0.6], [x - Math.sign(x) * 0.6, height, z], DAWN.lampHead);
}

function addGateAndCity(shapes: ShapeBatch, random: () => number): void {
  // Mur z bramą: dwa skrzydła między słupami. Z tej odległości widać tylko zarys.
  shapes.block([-170, 0, GATE - 0.9], [-4.7, 3.2, GATE - 0.3], DAWN.brick);
  shapes.block([4.7, 0, GATE - 0.9], [QUAY - 6, 3.2, GATE - 0.3], DAWN.brick);
  for (const side of [-1, 1]) {
    shapes.block(
      [Math.min(side * 3.9, side * 4.7), 0, GATE - 1.1],
      [Math.max(side * 3.9, side * 4.7), 4.6, GATE - 0.1],
      DAWN.office,
    );
    shapes.box([0.6, 0.6, 0.6], [side * 4.3, 5, GATE - 0.6], DAWN.lampHead);
    shapes.block(
      [Math.min(side * 0.1, side * 3.9), 0.2, GATE - 0.7],
      [Math.max(side * 0.1, side * 3.9), 3, GATE - 0.5],
      DAWN.hallDoor,
    );
  }
  // Biuro przepustek przy bramie.
  shapes.block([-14.5, 0, GATE], [-5.4, 3.7, GATE + 7], DAWN.office);
  shapes.block([-14, 1.4, GATE + 7], [-6, 2.7, GATE + 7.2], DAWN.officeWindow);
  shapes.block([-14.9, 3.7, GATE - 0.4], [-5, 4, GATE + 7.4], DAWN.cityRoof);

  // Budynek dyrekcji przy placu: trzy pasy okien od strony stoczni.
  shapes.block([-102, 0, GATE + 4], [-58, 15, GATE + 36], DAWN.office);
  for (const level of [3.2, 7.2, 11.2]) {
    shapes.block([-100, level, GATE + 36], [-60, level + 1.7, GATE + 36.25], DAWN.officeWindow);
    shapes.block([-58, level, GATE + 6], [-57.75, level + 1.7, GATE + 34], DAWN.officeWindow);
  }
  shapes.block([-103, 15, GATE + 3], [-57, 15.6, GATE + 37], DAWN.cityRoof);

  // Latarnie na placu.
  for (const x of [-40, -20, 20, 40]) {
    addLamp(shapes, x, GATE + 10, 8);
    addLamp(shapes, x, SQUARE_EDGE - 7, 8);
  }

  // Ulica i zabudowa miasta za murem: same bryły, bez szczegółów.
  shapes.block([-170, 0, GATE - 26], [QUAY - 6, 0.3, GATE - 4], DAWN.road);
  for (let x = -160; x <= 150; x += 23) {
    const trunk = 3 + random() * 1.5;
    const tx = x + random() * 8;
    shapes.beam([tx, 0, GATE - 6], [tx, trunk, GATE - 6], 0.5, DAWN.lamp);
    shapes.sphere(2.6 + random() * 1.2, [tx, trunk + 2.2, GATE - 6], DAWN.tree, 7);
  }
  for (let row = 0; row < 4; row += 1) {
    let x = -420 + random() * 30;
    const z = GATE - 34 - row * 62;
    while (x < 150) {
      const width = 26 + random() * 46;
      const depth = 16 + random() * 22;
      const height = 11 + random() * (16 + row * 7);
      shapes.block([x, 0, z - depth], [x + width, height, z], DAWN.city);
      shapes.block(
        [x - 0.4, height, z - depth - 0.4],
        [x + width + 0.4, height + 0.9, z + 0.4],
        DAWN.cityRoof,
      );
      x += width + 10 + random() * 24;
    }
  }
}

function addSouthSide(shapes: ShapeBatch): void {
  // Drugi plac i warsztat za plecami gracza.
  shapes.block([-70, 0, 48], [10, 0.1, 150], DAWN.yard);
  addHall(shapes, {
    x0: -62,
    x1: -12,
    z0: 108,
    z1: 152,
    eave: 8,
    ridge: 11,
    along: 'x',
    front: 'n',
  });
  addSection(shapes, -20, 70, 0.12, { width: 8, length: 6, height: 3 }, DAWN.sectionGrey);
  addSection(shapes, -4, 84, 0.12, { width: 6, length: 7, height: 2.4 }, DAWN.sectionRed, true);
  shapes.block([-58, 0.1, 58], [-46, 1.6, 64], DAWN.steel);
  shapes.block([-36, 0.1, 124 - 60], [-26, 1.1, 70], DAWN.steel);

  // Druga pochylnia z położonym dnem kadłuba.
  shapes.block([20, 0, 60], [QUAY - 2, 0.18, 104], DAWN.slipway);
  shapes.quadFacing(
    [QUAY - 2, 0.18, 60],
    [QUAY - 2, 0.18, 104],
    [QUAY + 16, WATER - 0.4, 104],
    [QUAY + 16, WATER - 0.4, 60],
    UP,
    DAWN.slipway,
  );
  shapes.prism(
    [
      [56, 82],
      [66, 75],
      [136, 75],
      [136, 89],
      [66, 89],
    ],
    1.4,
    3.6,
    DAWN.hullRed,
    DAWN.hullInside,
  );
  for (let x = 70; x <= 130; x += 12) {
    shapes.block([x - 0.25, 3.6, 75.4], [x + 0.25, 7.2, 88.6], DAWN.hullRed);
  }

  // Hale i zbiorniki dalej na południu.
  addHall(shapes, {
    x0: -120,
    x1: -20,
    z0: 196,
    z1: 262,
    eave: 16,
    ridge: 21,
    along: 'x',
    front: 'n',
  });
  addHall(shapes, { x0: 0, x1: 96, z0: 170, z1: 236, eave: 14, ridge: 18, along: 'x', front: 'n' });
  for (const [x, z] of [
    [124, 190],
    [146, 214],
    [122, 236],
  ] as const) {
    shapes.cylinder(9, 9, 13, [x, 6.5, z], DAWN.hallLantern, 14);
    shapes.cylinder(1, 9.1, 2.2, [x, 14.1, z], DAWN.hallRoof, 14);
  }

  // Statek przy nabrzeżu na północ od pochylni.
  shapes.prism(
    [
      [QUAY + 4, -176],
      [QUAY + 12, -186],
      [QUAY + 20, -176],
      [QUAY + 20, -84],
      [QUAY + 4, -84],
    ],
    WATER,
    7,
    DAWN.hullGrey,
    DAWN.hallRoof,
  );
  shapes.block([QUAY + 6, 7, -112], [QUAY + 18, 15, -90], DAWN.office);
  shapes.block([QUAY + 7.5, 15, -108], [QUAY + 16.5, 18.4, -94], DAWN.office);
  shapes.cylinder(1.9, 2.2, 7, [QUAY + 12, 21.4, -99], DAWN.craneRust, 10);
}

/** Drugi brzeg po prawej: niski ląd i sylwetki w porannej mgle. */
function addFarShore(shapes: ShapeBatch, random: () => number): void {
  shapes.block([1040, WATER, -EXTENT], [EXTENT, 1.4, EXTENT], DAWN.farShore);
  for (let z = -1150; z < 1150; z += 30 + random() * 70) {
    const width = 24 + random() * 60;
    const height = 8 + random() * 26;
    const x = 1050 + random() * 60;
    shapes.block([x, 1.4, z], [x + 40, 1.4 + height, z + width], DAWN.farShore);
    if (random() < 0.22) {
      shapes.cylinder(2.6, 3.6, 70 + random() * 50, [x + 20, 50, z + width / 2], DAWN.farShore, 8);
    }
    if (random() < 0.18) {
      // Odległy żuraw: sama sylwetka.
      const base = z + width / 2;
      shapes.block([x - 14, 1.4, base - 4], [x - 6, 36, base + 4], DAWN.farShore);
      shapes.beam([x - 10, 34, base], [x - 34, 62, base + 16], 2.4, DAWN.farShore);
    }
  }
}

/**
 * Sąsiedni żuraw portalowy według obrazu R1: portal, maszynownia z kabiną, wysięgnik kratowy,
 * odciągi i hak. `heading` w stopniach od kierunku na bramę, w prawo.
 */
function addCrane(shapes: ShapeBatch, x: number, z: number, heading: number, reach: number): void {
  const top = 18;
  addPortal(shapes, x, z, 4.6, top, DAWN.craneBlue);

  const yaw = -heading * DEGREES;
  const cosine = Math.cos(yaw);
  const sine = Math.sin(yaw);
  /** Punkt z układu żurawia (−Z to przód) w układzie stoczni. */
  const at = (lx: number, y: number, lz: number): Triple => [
    x + lx * cosine + lz * sine,
    y,
    z - lx * sine + lz * cosine,
  ];
  const turned: Triple = [0, yaw, 0];

  shapes.cylinder(2.7, 2.7, 1.4, [x, top + 0.7, z], DAWN.craneRust, 16);
  shapes.box([6.2, 6.6, 9.4], at(0, top + 4.7, 1.6), DAWN.craneBlue, turned);
  shapes.box([6.3, 1.1, 9.5], at(0, top + 1.95, 1.6), DAWN.craneRust, turned);
  shapes.box([5.4, 0.5, 8.6], at(0, top + 8.2, 1.6), DAWN.hallRoof, turned);
  // Kabina operatora z jasnym pasem okien.
  shapes.box([2.4, 2.6, 2.3], at(-1.5, top + 3.6, -4.2), DAWN.craneRust, turned);
  shapes.box([2.1, 1.2, 0.2], at(-1.5, top + 4, -5.4), DAWN.craneGlass, turned);

  // Wysięgnik: cztery pasy zbieżne ku końcowi i skratowanie.
  const length = 38;
  const pivotAhead = 3.2;
  const angle = Math.acos(Math.min(1, Math.max(0, (reach - pivotAhead) / length)));
  const pivotY = top + 6.4;
  const along = (distance: number, lx: number, lift: number): Triple =>
    at(
      lx,
      pivotY + distance * Math.sin(angle) + lift * Math.cos(angle),
      -pivotAhead - distance * Math.cos(angle) + lift * Math.sin(angle),
    );
  const half = (distance: number): number => 0.95 - 0.55 * (distance / length);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      shapes.beam(
        along(0, sx * half(0), sy * half(0)),
        along(length, sx * half(length), sy * half(length)),
        0.3,
        DAWN.craneBlue,
      );
    }
  }
  const panels = 8;
  for (let index = 0; index < panels; index += 1) {
    const from = (length * index) / panels;
    const to = (length * (index + 1)) / panels;
    const flip = index % 2 === 0 ? 1 : -1;
    for (const sy of [-1, 1]) {
      shapes.beam(
        along(from, -flip * half(from), sy * half(from)),
        along(to, flip * half(to), sy * half(to)),
        0.2,
        DAWN.craneBlue,
      );
    }
    for (const sx of [-1, 1]) {
      shapes.beam(
        along(from, sx * half(from), -flip * half(from)),
        along(to, sx * half(to), flip * half(to)),
        0.2,
        DAWN.craneBlue,
      );
    }
  }
  const tip = along(length, 0, 0);
  shapes.cylinder(0.9, 0.9, 0.5, tip, DAWN.craneRust, 12, [0, yaw, Math.PI / 2]);

  // Maszt na dachu i odciągi do końca wysięgnika.
  const apex = at(0, top + 14.5, 1.2);
  for (const sx of [-1, 1]) {
    shapes.beam(at(sx * 1.6, top + 8.2, 3.4), apex, 0.3, DAWN.craneBlue);
    shapes.beam(at(sx * 1.6, top + 8.2, -1.4), apex, 0.3, DAWN.craneBlue);
  }
  shapes.beam(apex, tip, 0.16, DAWN.rope);

  // Lina, zblocze i hak.
  const hookY = 9 + ((((x * 7 + z * 3) % 7) + 7) % 7);
  shapes.beam(tip, [tip[0], hookY + 1.6, tip[2]], 0.16, DAWN.rope);
  shapes.box([1, 1.4, 0.6], [tip[0], hookY + 0.9, tip[2]], DAWN.craneRust, turned);
  shapes.box([0.3, 0.7, 0.3], [tip[0], hookY, tip[2]], DAWN.hook);
}
