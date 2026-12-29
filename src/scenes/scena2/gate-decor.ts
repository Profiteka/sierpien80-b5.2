/**
 * Wystrój bramy (03_SCENY.md: „Na bramie: kwiaty, wianek z kolorowych żarówek i dwie ramy
 * z uproszczonym, nieczytelnym wypełnieniem”; 02_KARTA_FAKTOW.md F2-06, F2-07).
 *
 * Kwiaty to bukiety z prostych brył wetknięte między pręty, od strony placu. Ramy mają
 * w środku tylko rozmyte, ukośne pasma kilku stonowanych barw: nie ma w nich owalu, sylwetki,
 * twarzy, znaków ani liter i nie odtwarzają żadnego wizerunku (02_KARTA_FAKTOW.md: żadnych
 * czytelnych portretów ani czytelnych wizerunków religijnych). Wianek żarówek rysuje place.ts.
 *
 * Miejsca i wymiary opisuje content/scena2-uklad.json (sekcje kwiaty i ramy). Wszystko trafia
 * do siatki otoczenia: wystrój nie dodaje ani jednego wywołania rysowania.
 */
import { Color } from '@iwsdk/core';
import { seededRandom } from '../../engine/random';
import type { ShapeBatch, Triple } from '../../engine/shape-batch';
import { GATE, LAYOUT } from './layout';
import { DUSK } from './palette';

const FLOWERS = LAYOUT.kwiaty;
const PICTURES = LAYOUT.ramy;

/** Bukiet: połowa szerokości i wysokość kwiatów ponad ich środkiem (m). */
const BOUQUET = { halfWidth: 0.16, above: 0.14 } as const;
/** Wypełnienie ramy: liczba pól w poziomie i w pionie; kolor zmienia się płynnie między narożnikami. */
const FILL_GRID = { columns: 6, rows: 8 } as const;

interface Field {
  readonly x_od: number;
  readonly x_do: number;
  readonly y_od: number;
  readonly y_do: number;
}

export function addGateDecor(shapes: ShapeBatch): void {
  const taken: Field[] = [...FLOWERS.wolne];
  for (const picture of PICTURES.lista) {
    addPicture(shapes, picture);
    const margin = FLOWERS.odstep_od_ram + PICTURES.listwa;
    taken.push({
      x_od: picture.x - picture.szerokosc / 2 - margin,
      x_do: picture.x + picture.szerokosc / 2 + margin,
      y_od: picture.y - picture.wysokosc / 2 - margin,
      y_do: picture.y + picture.wysokosc / 2 + margin,
    });
  }

  const random = seededRandom(FLOWERS.ziarno);
  for (const row of FLOWERS.pasy) {
    for (let x = row.x_od; x <= row.x_do; x += row.odstep) {
      // Losowanie także dla pominiętych miejsc: zmiana pola wolnego nie przestawia reszty.
      const at = x + (random() - 0.5) * row.odstep * 0.5;
      const y = row.y + (random() - 0.5) * 0.1;
      const look = random();
      const outline: Field = {
        x_od: at - BOUQUET.halfWidth,
        x_do: at + BOUQUET.halfWidth,
        y_od: y - row.lodygi - 0.05,
        y_do: y + BOUQUET.above,
      };
      if (!taken.some((field) => overlaps(field, outline))) {
        addBouquet(shapes, seededRandom(Math.floor(look * 1e9)), at, y, row.lodygi);
      }
    }
  }
}

function overlaps(a: Field, b: Field): boolean {
  return a.x_od < b.x_do && b.x_od < a.x_do && a.y_od < b.y_do && b.y_od < a.y_do;
}

/** Bukiet wetknięty między pręty: kwiaty u góry, pod nimi łodygi, czasem owinięte papierem. */
function addBouquet(
  shapes: ShapeBatch,
  random: () => number,
  x: number,
  y: number,
  stems: number,
): void {
  const z = GATE.z + FLOWERS.przed_pretami;
  const lean = (random() - 0.5) * 0.6;
  const length = stems * (0.85 + random() * 0.3);
  // Oś łodyg: od środka kwiatów w dół, pochylona w bok o `lean`.
  const along = (distance: number): Triple => [
    x + Math.sin(lean) * distance,
    y - 0.03 - Math.cos(lean) * distance,
    z,
  ];
  shapes.cylinder(0.07, 0.012, length, along(length / 2), DUSK.flowerStems, 5, [0, 0, lean]);
  if (random() < 0.45) {
    const wrap = length * 0.7;
    shapes.cylinder(0.088, 0.02, wrap, along(length - wrap / 2), DUSK.flowerPaper, 5, [
      0,
      random() * Math.PI,
      lean,
    ]);
  }

  const colors = DUSK.flowers;
  const main = colors[Math.floor(random() * colors.length)];
  const accent = colors[Math.floor(random() * colors.length)];
  const count = 5 + Math.floor(random() * 4);
  for (let index = 0; index < count; index += 1) {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random());
    const size = 0.065 + random() * 0.035;
    shapes.box(
      [size, size, size],
      [
        x + Math.cos(angle) * radius * 0.11,
        y + 0.02 + Math.sin(angle) * radius * 0.085,
        z + 0.02 + random() * 0.05,
      ],
      random() < 0.7 ? main : accent,
      [random() * Math.PI, random() * Math.PI, random() * Math.PI],
    );
  }
}

/**
 * Rama z nieczytelnym wypełnieniem. Barwa wypełnienia zależy tylko od położenia wzdłuż skosu
 * i od łagodnej fali: wychodzą z tego szerokie, rozmyte pasma bez żadnego kształtu w środku.
 */
function addPicture(shapes: ShapeBatch, picture: (typeof PICTURES.lista)[number]): void {
  const { x, y, szerokosc: width, wysokosc: height } = picture;
  const border = PICTURES.listwa;
  const face = GATE.z + PICTURES.przed_pretami;
  const x0 = x - width / 2;
  const y0 = y - height / 2;

  // Plecy ramy i cztery listwy.
  shapes.block([x0, y0, face - 0.02], [x0 + width, y0 + height, face - 0.004], DUSK.pictureBack);
  shapes.block(
    [x0 - border, y0 - border, face - 0.02],
    [x0 + width + border, y0, face + 0.025],
    DUSK.pictureFrame,
  );
  shapes.block(
    [x0 - border, y0 + height, face - 0.02],
    [x0 + width + border, y0 + height + border, face + 0.025],
    DUSK.pictureFrame,
  );
  shapes.block([x0 - border, y0, face - 0.02], [x0, y0 + height, face + 0.025], DUSK.pictureFrame);
  shapes.block(
    [x0 + width, y0, face - 0.02],
    [x0 + width + border, y0 + height, face + 0.025],
    DUSK.pictureFrame,
  );

  const tones = DUSK.pictureFill.map((tone) => new Color(tone));
  const tint = (u: number, v: number): Color => {
    const across = picture.skos > 0 ? u : 1 - u;
    const wave = Math.sin((v * 1.7 + picture.pasma) * Math.PI * 2) * 0.16;
    const place = (across * 0.9 + v * 1.3 + wave + picture.pasma) * 1.6;
    const index = Math.floor(place);
    const share = place - index;
    const eased = share * share * (3 - 2 * share);
    const from = tones[((index % tones.length) + tones.length) % tones.length];
    const to = tones[(((index + 1) % tones.length) + tones.length) % tones.length];
    return from.clone().lerp(to, eased);
  };
  const { columns, rows } = FILL_GRID;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const u0 = column / columns;
      const u1 = (column + 1) / columns;
      const v0 = row / rows;
      const v1 = (row + 1) / rows;
      shapes.quadShaded(
        [
          [x0 + u0 * width, y0 + v0 * height, face],
          [x0 + u1 * width, y0 + v0 * height, face],
          [x0 + u1 * width, y0 + v1 * height, face],
          [x0 + u0 * width, y0 + v1 * height, face],
        ],
        [tint(u0, v0), tint(u1, v0), tint(u1, v1), tint(u0, v1)],
      );
    }
  }
}
