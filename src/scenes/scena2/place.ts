/**
 * Otoczenie sceny 2 z prostych brył (03_SCENY.md, obraz R5): plac przed bramą nr 2, brama
 * z prętów między słupami z latarniami, kwiaty i dwie ramy na bramie (gate-decor.ts), mur,
 * biuro przepustek z dwiema jasnymi płytami, słup z głośnikami tubowymi, latarnie oraz
 * sylwetki stoczni i miasta w tle.
 *
 * Całe otoczenie jest jedną siatką z kolorem w wierzchołkach: jedno wywołanie rysowania.
 * Światło zmierzchu jest zapisane w wierzchołkach (light.ts), dlatego duże płaszczyzny są
 * pocięte na kratkę: między wierzchołkami światło zmienia się liniowo.
 *
 * Układ jest poglądowy. Na płytach są tylko kreski różnej długości: nie da się z nich
 * niczego przeczytać i nie odtwarzają wyglądu eksponatu (02_KARTA_FAKTOW.md).
 */
import { Color, type BufferGeometry, type ColorRepresentation } from '@iwsdk/core';
import { seededRandom } from '../../engine/random';
import { ShapeBatch, type Triple } from '../../engine/shape-batch';
import { addGateDecor } from './gate-decor';
import { DEGREES, FIRST_BAR, GATE, GATE_FRAME, LAYOUT, POST_X } from './layout';
import { lightAt } from './light';
import { DUSK } from './palette';

const OFFICE = LAYOUT.biuro_przepustek;
const WALL = LAYOUT.mur;
const BOARDS = LAYOUT.plyty;
const SPEAKERS = LAYOUT.glosniki;
const WREATH = LAYOUT.wianek_zarowek;

/** Granice placu i terenu stoczni rysowanych jako ziemia (m). */
const GROUND = { halfWidth: 66, front: 70, back: -66 } as const;
/** Część ziemi z gęstą kratką: tu stoją ludzie i tu padają kręgi światła lamp. */
const NEAR = { halfWidth: 18, front: 34, back: -18 } as const;
/** Brukowany pas przed bramą: od płaszczyzny bramy tyle metrów w stronę placu. */
const PAVING_DEPTH = 2;

/** Latarnia na słupie bramy: środek szkła przed przednią ścianą słupa. */
const LANTERN = { y: 2.56, ahead: 0.15 } as const;
/** Słup latarni ulicznej stoi o tyle metrów od lampy, po stronie dalszej od osi placu. */
const LAMP_ARM = 1.3;

export function buildPlaceGeometry(): BufferGeometry {
  const shapes = new ShapeBatch();
  const random = seededRandom(27081980);

  addGround(shapes, random);
  addGate(shapes);
  addGateDecor(shapes);
  addPosts(shapes);
  addWalls(shapes);
  addOffice(shapes);
  addBoards(shapes, random);
  addSpeakers(shapes);
  addLampPosts(shapes);

  // Światło zmierzchu trafia do wierzchołków wszystkiego, co zebrane do tej pory.
  const light = new Color();
  shapes.repaint((position, normal, color) => {
    color.multiply(lightAt(position, normal, light));
  });

  // Dalej to, co rysuje się bez cieniowania: sylwetki w tle i elementy, które same świecą.
  addYardSilhouettes(shapes, random);
  addCitySilhouettes(shapes, random);
  addGlowing(shapes);
  return shapes.build();
}

/** Kolor rozjaśniony albo przyciemniony o losowy ułamek: powierzchnia nie jest jednolita. */
function toned(color: ColorRepresentation, random: () => number, amount: number): Color {
  return new Color(color).multiplyScalar(1 + (random() * 2 - 1) * amount);
}

/** Pozioma płaszczyzna z kratki czworokątów, zwrócona w górę. */
function floorGrid(
  shapes: ShapeBatch,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  step: number,
  paint: (x: number, z: number) => ColorRepresentation,
): void {
  const columns = Math.max(1, Math.round((x1 - x0) / step));
  const rows = Math.max(1, Math.round((z1 - z0) / step));
  const dx = (x1 - x0) / columns;
  const dz = (z1 - z0) / rows;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const xa = x0 + column * dx;
      const za = z0 + row * dz;
      shapes.quadFacing(
        [xa, 0, za],
        [xa + dx, 0, za],
        [xa + dx, 0, za + dz],
        [xa, 0, za + dz],
        [0, 1, 0],
        paint(xa + dx / 2, za + dz / 2),
      );
    }
  }
}

/** Pionowa ściana z kratki czworokątów w płaszczyźnie `z`, zwrócona w stronę +Z. */
function wallGrid(
  shapes: ShapeBatch,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  step: number,
  color: ColorRepresentation,
): void {
  const columns = Math.max(1, Math.round((x1 - x0) / step));
  const rows = Math.max(1, Math.round((y1 - y0) / step));
  const dx = (x1 - x0) / columns;
  const dy = (y1 - y0) / rows;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const xa = x0 + column * dx;
      const ya = y0 + row * dy;
      shapes.quadFacing(
        [xa, ya, z],
        [xa + dx, ya, z],
        [xa + dx, ya + dy, z],
        [xa, ya + dy, z],
        [0, 0, 1],
        color,
      );
    }
  }
}

/** Słup z kilku brył ustawionych jedna na drugiej: światło lampy ma na nim gdzie się zapisać. */
function column(
  shapes: ShapeBatch,
  x: number,
  z: number,
  width: number,
  depth: number,
  height: number,
  pieces: number,
  color: ColorRepresentation,
): void {
  const piece = height / pieces;
  for (let index = 0; index < pieces; index += 1) {
    shapes.box([width, piece, depth], [x, piece * (index + 0.5), z], color);
  }
}

// ── Ziemia ──────────────────────────────────────────────────────────────────────────────

function addGround(shapes: ShapeBatch, random: () => number): void {
  const gate = GATE.z;
  // Plac i droga stoczni w pobliżu: kratka co metr, każda płyta w nieco innym odcieniu.
  floorGrid(shapes, -NEAR.halfWidth, NEAR.halfWidth, NEAR.back, NEAR.front, 1, (x, z) => {
    if (z < gate) {
      // Za bramą: droga na szerokość bramy, po bokach ubita ziemia.
      return toned(
        Math.abs(x) < GATE.halfWidth + 1 ? DUSK.yardRoad : DUSK.yardGround,
        random,
        0.05,
      );
    }
    if (z < gate + PAVING_DEPTH && Math.abs(x) < GATE.halfWidth + 1) {
      return toned(DUSK.paving, random, 0.08);
    }
    return toned(DUSK.asphalt, random, 0.05);
  });

  // Dalej wystarczy rzadka kratka: tam nie sięga już żadna lampa bramy.
  const far = 8;
  const { halfWidth, front, back } = GROUND;
  const plaza = (): Color => toned(DUSK.asphalt, random, 0.04);
  const yard = (): Color => toned(DUSK.yardGround, random, 0.04);
  floorGrid(shapes, -NEAR.halfWidth, NEAR.halfWidth, NEAR.front, front, far, plaza);
  floorGrid(shapes, -NEAR.halfWidth, NEAR.halfWidth, back, NEAR.back, far, yard);
  for (const [x0, x1] of [
    [-halfWidth, -NEAR.halfWidth],
    [NEAR.halfWidth, halfWidth],
  ] as const) {
    floorGrid(shapes, x0, x1, gate, front, far, plaza);
    floorGrid(shapes, x0, x1, back, gate, far, yard);
  }
}

// ── Brama i słupy ───────────────────────────────────────────────────────────────────────

/** Dwa skrzydła z prętów: rama, trzy poprzeczki i pionowe pręty w równych odstępach. */
function addGate(shapes: ShapeBatch): void {
  const { z, halfWidth, height, barStep, barSize } = GATE;
  const frame = GATE_FRAME.size;
  const half = frame / 2;
  /** Szczelina między skrzydłami i luz przy słupach (m). */
  const gap = GATE_FRAME.gap;
  const top = height - 0.28;

  for (const side of [-1, 1]) {
    const inner = gap;
    const outer = halfWidth - gap;
    // Poprzeczki: dolna, środkowa i górna.
    for (const y of [0.16, 1.02, top]) {
      shapes.box(
        [outer - inner, frame, frame],
        [(side * (inner + outer)) / 2, y, z],
        DUSK.gateFrame,
      );
    }
    // Ramiaki: przy styku skrzydeł i przy słupie.
    for (const x of [inner + half, outer - half]) {
      shapes.box(
        [frame, top + half - 0.1, frame],
        [side * x, (top + half + 0.1) / 2, z],
        DUSK.gateFrame,
      );
    }
    // Pręty od dolnej poprzeczki ponad górną.
    for (let x = FIRST_BAR; x < outer - frame - barStep / 2; x += barStep) {
      shapes.box(
        [barSize, height - 0.16, barSize],
        [side * x, (height + 0.16) / 2, z],
        DUSK.gateSteel,
      );
    }
    // Zawiasy przy słupie.
    for (const y of [0.5, 2.2]) {
      shapes.box([0.1, 0.16, 0.1], [side * (halfWidth - 0.01), y, z], DUSK.gateFrame);
    }
  }
  // Zamek na styku skrzydeł.
  shapes.box([0.22, 0.26, 0.1], [0, 1.02, z], DUSK.gateFrame);
}

/** Betonowe słupy bramy z cokołem i czapą. Latarnia wisi na przedniej ścianie słupa. */
function addPosts(shapes: ShapeBatch): void {
  const { bok, wysokosc } = GATE.post;
  for (const side of [-1, 1]) {
    const x = side * POST_X;
    column(shapes, x, GATE.z, bok, bok, wysokosc, 5, DUSK.post);
    shapes.box([bok + 0.1, 0.4, bok + 0.1], [x, 0.2, GATE.z], DUSK.postCap);
    shapes.box([bok + 0.12, 0.14, bok + 0.12], [x, wysokosc + 0.07, GATE.z], DUSK.postCap);

    const face = GATE.z + bok / 2;
    const lantern = face + LANTERN.ahead;
    shapes.beam([x, LANTERN.y + 0.3, face], [x, LANTERN.y + 0.3, lantern], 0.04, DUSK.lanternMetal);
    shapes.beam(
      [x, LANTERN.y + 0.3, lantern],
      [x, LANTERN.y + 0.2, lantern],
      0.03,
      DUSK.lanternMetal,
    );
    shapes.box([0.26, 0.05, 0.26], [x, LANTERN.y + 0.2, lantern], DUSK.lanternMetal);
    shapes.box([0.2, 0.04, 0.2], [x, LANTERN.y - 0.2, lantern], DUSK.lanternMetal);
  }
}

// ── Mur, biuro przepustek, płyty, głośniki ──────────────────────────────────────────────

/** Mur po obu stronach bramy: przęsła z czapą, na tyle krótkie, żeby światło latarni było na nich widać. */
function addWalls(shapes: ShapeBatch): void {
  const { wysokosc, grubosc } = WALL;
  const run = (from: number, to: number): void => {
    const length = Math.abs(to - from);
    const spans = Math.max(1, Math.round(length / (length > 20 ? 4 : 1.4)));
    const step = (to - from) / spans;
    for (let index = 0; index < spans; index += 1) {
      const x = from + step * (index + 0.5);
      shapes.box([Math.abs(step), wysokosc, grubosc], [x, wysokosc / 2, GATE.z], DUSK.wall);
      shapes.box([Math.abs(step), 0.1, grubosc + 0.1], [x, wysokosc + 0.05, GATE.z], DUSK.wallCap);
    }
  };
  const postEdge = POST_X + GATE.post.bok / 2;
  // Z lewej: gęste przęsła przy bramie, dalej rzadkie.
  run(-postEdge, -postEdge - 14);
  run(-postEdge - 14, WALL.lewy_koniec);
  // Z prawej: krótki odcinek za słupem z głośnikami, potem mur za biurem przepustek.
  run(postEdge, OFFICE.x_od);
  run(OFFICE.x_do, OFFICE.x_do + 14);
  run(OFFICE.x_do + 14, WALL.prawy_koniec);
}

/** Biuro przepustek: parterowy budynek z czterospadowym dachem, oknem, drzwiami i schodkiem. */
function addOffice(shapes: ShapeBatch): void {
  const { x_od: x0, x_do: x1, z_przod: front, glebokosc, wysokosc, okno, drzwi } = OFFICE;
  const back = front - glebokosc;

  // Bryła budynku tuż za ścianą frontową, która jest osobną kratką.
  shapes.block([x0, 0, back], [x1, wysokosc, front - 0.02], DUSK.office);
  wallGrid(shapes, x0, x1, 0.5, wysokosc, front, 0.7, DUSK.office);
  wallGrid(shapes, x0, x1, 0, 0.5, front + 0.04, 0.7, DUSK.officePlinth);
  shapes.block([x0, 0.44, front], [x1, 0.5, front + 0.04], DUSK.officePlinth);

  // Dach czterospadowy z okapem.
  const eaves = 0.35;
  const ex0 = x0 - eaves;
  const ex1 = x1 + eaves;
  const ez0 = back - eaves;
  const ez1 = front + eaves;
  const ridgeY = wysokosc + 1.15;
  const ridgeZ = (front + back) / 2;
  const rx0 = x0 + 2.6;
  const rx1 = x1 - 2.6;
  shapes.block([ex0, wysokosc - 0.08, ez0], [ex1, wysokosc, ez1], DUSK.officeRoof);
  shapes.quadFacing(
    [ex0, wysokosc, ez1],
    [ex1, wysokosc, ez1],
    [rx1, ridgeY, ridgeZ],
    [rx0, ridgeY, ridgeZ],
    [0, 1, 1],
    DUSK.officeRoof,
  );
  shapes.quadFacing(
    [ex1, wysokosc, ez0],
    [ex0, wysokosc, ez0],
    [rx0, ridgeY, ridgeZ],
    [rx1, ridgeY, ridgeZ],
    [0, 1, -1],
    DUSK.officeRoof,
  );
  shapes.triangleFacing(
    [ex0, wysokosc, ez0],
    [ex0, wysokosc, ez1],
    [rx0, ridgeY, ridgeZ],
    [-1, 1, 0],
    DUSK.officeRoof,
  );
  shapes.triangleFacing(
    [ex1, wysokosc, ez1],
    [ex1, wysokosc, ez0],
    [rx1, ridgeY, ridgeZ],
    [1, 1, 0],
    DUSK.officeRoof,
  );

  // Rama okna z dwoma słupkami; szyby świecą (addGlowing).
  const frame = 0.08;
  const glassZ = front + 0.03;
  shapes.block(
    [okno.x_od - frame, okno.y_do, front],
    [okno.x_do + frame, okno.y_do + frame, glassZ + 0.03],
    DUSK.officeFrame,
  );
  shapes.block(
    [okno.x_od - frame, okno.y_od - frame, front],
    [okno.x_do + frame, okno.y_od, glassZ + 0.05],
    DUSK.officeFrame,
  );
  for (const x of [okno.x_od - frame, okno.x_do]) {
    shapes.block([x, okno.y_od, front], [x + frame, okno.y_do, glassZ + 0.03], DUSK.officeFrame);
  }
  const pane = (okno.x_do - okno.x_od) / 3;
  for (const index of [1, 2]) {
    const x = okno.x_od + pane * index;
    shapes.block(
      [x - 0.03, okno.y_od, front],
      [x + 0.03, okno.y_do, glassZ + 0.03],
      DUSK.officeFrame,
    );
  }

  // Drzwi ze schodkiem; nad drzwiami małe okno, które świeci.
  shapes.block([drzwi.x_od, 0.18, front], [drzwi.x_do, drzwi.wysokosc, front + 0.05], DUSK.door);
  shapes.block(
    [drzwi.x_od - frame, 0.18, front],
    [drzwi.x_od, drzwi.wysokosc + 0.5, front + 0.07],
    DUSK.officeFrame,
  );
  shapes.block(
    [drzwi.x_do, 0.18, front],
    [drzwi.x_do + frame, drzwi.wysokosc + 0.5, front + 0.07],
    DUSK.officeFrame,
  );
  shapes.block(
    [drzwi.x_od - frame, drzwi.wysokosc + 0.5, front],
    [drzwi.x_do + frame, drzwi.wysokosc + 0.5 + frame, front + 0.07],
    DUSK.officeFrame,
  );
  shapes.block([drzwi.x_od - 0.25, 0, front], [drzwi.x_do + 0.25, 0.18, front + 0.55], DUSK.step);

  // Lampa nad płytami: wysięgnik i klosz. Żarówka świeci (addGlowing).
  const lamp = LAYOUT.lampy.find((item) => item.nazwa === 'lampa nad płytami');
  if (lamp) {
    shapes.beam(
      [lamp.x, lamp.y + 0.12, front],
      [lamp.x, lamp.y + 0.12, lamp.z],
      0.04,
      DUSK.lanternMetal,
    );
    shapes.box([0.34, 0.06, 0.3], [lamp.x, lamp.y + 0.09, lamp.z], DUSK.lanternMetal);
  }
}

/**
 * Dwie jasne płyty na ścianie biura przepustek. Na każdej są tylko poziome kreski różnej
 * długości, pocięte na odcinki: z daleka wyglądają jak wiersze pisma, ale niczego nie zapisują.
 */
function addBoards(shapes: ShapeBatch, random: () => number): void {
  const front = OFFICE.z_przod;
  const { dol, wysokosc, szerokosc, wierszy } = BOARDS;
  const faceZ = front + 0.07;
  const margin = 0.11;
  for (const center of BOARDS.x) {
    const x0 = center - szerokosc / 2;
    shapes.block([x0, dol, front], [x0 + szerokosc, dol + wysokosc, front + 0.05], DUSK.boardEdge);
    wallGrid(
      shapes,
      x0 + 0.02,
      x0 + szerokosc - 0.02,
      dol + 0.02,
      dol + wysokosc - 0.02,
      faceZ - 0.01,
      0.45,
      DUSK.board,
    );

    const rowStep = (wysokosc - 2 * margin) / (wierszy + 1);
    for (let row = 0; row <= wierszy; row += 1) {
      const y = dol + wysokosc - margin - row * rowStep;
      const thickness = row === 0 ? 0.034 : 0.02;
      // Pierwsza kreska jest krótsza i grubsza; pozostałe mają różne długości.
      const length = (szerokosc - 2 * margin) * (row === 0 ? 0.5 : 0.55 + random() * 0.45);
      let x = x0 + margin + (row === 0 ? (szerokosc - 2 * margin - length) / 2 : 0);
      const end = x + length;
      while (x < end - 0.03) {
        const piece = Math.min(end - x, 0.07 + random() * 0.2);
        shapes.quadFacing(
          [x, y - thickness / 2, faceZ],
          [x + piece, y - thickness / 2, faceZ],
          [x + piece, y + thickness / 2, faceZ],
          [x, y + thickness / 2, faceZ],
          [0, 0, 1],
          DUSK.boardLine,
        );
        x += piece + 0.025 + random() * 0.03;
      }
    }
  }
}

/**
 * Słup z dwoma głośnikami tubowymi zwróconymi w stronę placu. Słup kończy się na poprzeczce,
 * a zastrzały podpierają ją od dołu: sylwetka nie może przypominać krzyża.
 */
function addSpeakers(shapes: ShapeBatch): void {
  const { x, z, wysokosc_slupa: poleHeight, wysokosc_tub: hornHeight } = SPEAKERS;
  column(shapes, x, z, 0.16, 0.16, poleHeight, 4, DUSK.pole);
  shapes.beam([x - 0.5, hornHeight, z], [x + 0.5, hornHeight, z], 0.08, DUSK.pole);
  shapes.beam([x, hornHeight - 0.45, z], [x - 0.45, hornHeight, z], 0.04, DUSK.pole);
  shapes.beam([x, hornHeight - 0.45, z], [x + 0.45, hornHeight, z], 0.04, DUSK.pole);

  /** Tuba: wąski koniec przy poprzeczce, wylot w stronę placu, lekko w dół i na bok. */
  const horn = (offset: number, yawDegrees: number): void => {
    const pitch = 98 * DEGREES;
    const yaw = yawDegrees * DEGREES;
    // Kierunek osi tuby po obrocie: z osi Y na oś Z, w dół i na bok.
    const axis: Triple = [
      Math.sin(yaw) * Math.sin(pitch),
      Math.cos(pitch),
      Math.cos(yaw) * Math.sin(pitch),
    ];
    const at = (distance: number): Triple => [
      x + offset + axis[0] * distance,
      hornHeight + axis[1] * distance,
      z + 0.05 + axis[2] * distance,
    ];
    const rotation: Triple = [pitch, yaw, 0];
    shapes.cylinder(0.09, 0.09, 0.2, at(0.06), DUSK.pole, 8, rotation);
    shapes.cylinder(0.27, 0.06, 0.52, at(0.42), DUSK.horn, 10, rotation);
    shapes.cylinder(0.22, 0.22, 0.02, at(0.675), DUSK.hornInside, 10, rotation);
  };
  horn(-0.45, -32);
  horn(0.45, 26);
}

/** Słupy latarni ulicznych i latarni na drodze stoczni: słup, wysięgnik i oprawa. */
function addLampPosts(shapes: ShapeBatch): void {
  for (const lamp of LAYOUT.lampy) {
    if (!('slup' in lamp) || !lamp.slup) {
      continue;
    }
    const side = lamp.x < 0 ? -1 : 1;
    const poleX = lamp.x + side * LAMP_ARM;
    column(shapes, poleX, lamp.z, 0.18, 0.18, lamp.y + 0.25, 4, DUSK.pole);
    shapes.beam([poleX, lamp.y + 0.2, lamp.z], [lamp.x, lamp.y + 0.2, lamp.z], 0.1, DUSK.pole);
    shapes.box([0.62, 0.12, 0.3], [lamp.x, lamp.y + 0.1, lamp.z], DUSK.lanternMetal);
  }
}

// ── Tło bez cieniowania ─────────────────────────────────────────────────────────────────

/** Żuraw portalowy jako sylwetka: portal, wieża, kabina i wysięgnik. */
function addCraneSilhouette(
  shapes: ShapeBatch,
  x: number,
  z: number,
  height: number,
  jibYawDegrees: number,
  color: ColorRepresentation,
): void {
  const leg = height * 0.36;
  const span = height * 0.22;
  const beam = height * 0.035;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      shapes.beam(
        [x + sx * span, 0, z + sz * span],
        [x + sx * span * 0.55, leg, z + sz * span * 0.55],
        beam,
        color,
      );
    }
  }
  shapes.box([span * 1.5, beam * 1.6, span * 1.5], [x, leg, z], color);
  shapes.box([span * 0.5, height * 0.34, span * 0.5], [x, leg + height * 0.17, z], color);
  shapes.box([span * 0.95, height * 0.1, span * 0.8], [x, leg + height * 0.37, z], color);
  const yaw = jibYawDegrees * DEGREES;
  const reach = height * 0.75;
  const root: Triple = [x, leg + height * 0.42, z];
  const tip: Triple = [x + Math.sin(yaw) * reach, height, z - Math.cos(yaw) * reach * 0.4];
  shapes.beam(root, tip, beam * 1.1, color);
  shapes.beam([x, leg + height * 0.6, z], tip, beam * 0.5, color);
  shapes.beam(root, [x, leg + height * 0.6, z], beam * 0.9, color);
  shapes.beam(tip, [tip[0], height * 0.45, tip[2]], beam * 0.25, color);
}

/** Stocznia za bramą: kadłub na pochylni, suwnica, żurawie i hala z oknami. */
function addYardSilhouettes(shapes: ShapeBatch, random: () => number): void {
  const near = DUSK.silhouette;
  const far = DUSK.silhouetteFar;

  // Kadłub na pochylni po lewej, dziobem w stronę bramy, z nadbudówką, kominem i masztem
  // z ukośnym bomem. Maszt nie ma poprzeczki: sylwetka nie może przypominać krzyża.
  shapes.prism(
    [
      [-58, -44],
      [-26, -44],
      [-15, -53],
      [-26, -62],
      [-58, -62],
    ],
    1.5,
    17,
    DUSK.hull,
    DUSK.hullTop,
  );
  shapes.block([-52, 17, -58], [-40, 23, -48], DUSK.hullTop);
  shapes.block([-49, 23, -56], [-43, 26.5, -50], DUSK.hullTop);
  shapes.block([-52, 23, -55.5], [-50, 28.5, -52.5], DUSK.hullTop);
  shapes.beam([-46, 26.5, -53], [-46, 33, -53], 0.5, DUSK.hullTop);
  shapes.beam([-46, 27.5, -53], [-39, 31.5, -53], 0.35, DUSK.hullTop);
  // Rusztowania przy burcie.
  for (let x = -56; x <= -28; x += 7) {
    shapes.beam([x, 0, -41.5], [x, 15, -41.5], 0.35, near);
  }
  for (const y of [5, 10, 15]) {
    shapes.beam([-56, y, -41.5], [-28, y, -41.5], 0.3, near);
  }

  // Suwnica bramowa na wprost, daleko za bramą.
  for (const x of [-9, 21]) {
    shapes.beam([x - 3, 0, -96], [x, 31, -96], 1.3, far);
    shapes.beam([x + 3, 0, -96], [x, 31, -96], 1.3, far);
  }
  shapes.block([-15, 31, -98], [27, 34.5, -94], far);
  shapes.block([2, 28.5, -97.5], [7, 31, -94.5], far);
  shapes.beam([4.5, 28.5, -96], [4.5, 20, -96], 0.35, far);

  // Żurawie portalowe.
  addCraneSilhouette(shapes, 44, -72, 46, -40, near);
  addCraneSilhouette(shapes, -6, -128, 52, 35, far);
  addCraneSilhouette(shapes, 78, -118, 44, -25, far);

  // Hala po prawej, za biurem przepustek; część okien świeci.
  shapes.block([17, 0, -58], [64, 11.5, -36], near);
  shapes.block([17, 11.5, -52], [64, 14, -42], near);
  for (let column = 0; column < 15; column += 1) {
    for (let row = 0; row < 2; row += 1) {
      if (random() < 0.42) {
        continue;
      }
      const x = 19.5 + column * 3;
      const y = 3.2 + row * 4;
      shapes.quadFacing(
        [x, y, -35.9],
        [x + 1.7, y, -35.9],
        [x + 1.7, y + 2, -35.9],
        [x, y + 2, -35.9],
        [0, 0, 1],
        DUSK.farWindow,
      );
    }
  }
}

/** Miasto za plecami gracza i po bokach placu: sylwetki kamienic z kilkoma jasnymi oknami. */
function addCitySilhouettes(shapes: ShapeBatch, random: () => number): void {
  const block = (
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    height: number,
    facing: 'back' | 'left' | 'right',
  ): void => {
    shapes.block([x0, 0, z0], [x1, height, z1], DUSK.city);
    // Okna na ścianie zwróconej w stronę placu; świeci tylko co któreś.
    const floors = Math.floor((height - 3) / 3.1);
    const along = facing === 'back' ? x1 - x0 : z1 - z0;
    const columns = Math.floor(along / 2.6);
    for (let floor = 0; floor < floors; floor += 1) {
      for (let item = 0; item < columns; item += 1) {
        if (random() > 0.16) {
          continue;
        }
        const y = 3.4 + floor * 3.1;
        const offset = 0.8 + item * 2.6;
        const color = random() < 0.5 ? DUSK.farWindow : DUSK.windowDim;
        if (facing === 'back') {
          const x = x0 + offset;
          shapes.quadFacing(
            [x, y, z0 - 0.1],
            [x + 1.1, y, z0 - 0.1],
            [x + 1.1, y + 1.5, z0 - 0.1],
            [x, y + 1.5, z0 - 0.1],
            [0, 0, -1],
            color,
          );
        } else {
          const wallX = facing === 'left' ? x1 + 0.1 : x0 - 0.1;
          const z = z0 + offset;
          shapes.quadFacing(
            [wallX, y, z],
            [wallX, y, z + 1.1],
            [wallX, y + 1.5, z + 1.1],
            [wallX, y + 1.5, z],
            [facing === 'left' ? 1 : -1, 0, 0],
            color,
          );
        }
      }
    }
  };

  // Pierzeja za plecami gracza.
  let x = -72;
  while (x < 72) {
    const width = 13 + random() * 9;
    block(x, x + width, 52, 66, 12.5 + random() * 7, 'back');
    x += width + (random() < 0.25 ? 5 : 0.4);
  }
  // Zabudowa po bokach placu.
  let z = 2;
  while (z < 50) {
    const depth = 12 + random() * 8;
    block(-66, -54, z, z + depth, 11 + random() * 6, 'left');
    block(54, 66, z, z + depth, 11 + random() * 6, 'right');
    z += depth + 0.4;
  }
}

// ── Elementy, które same świecą ─────────────────────────────────────────────────────────

function addGlowing(shapes: ShapeBatch): void {
  const front = OFFICE.z_przod;

  // Szkła latarni na słupach bramy.
  for (const side of [-1, 1]) {
    const z = GATE.z + GATE.post.bok / 2 + LANTERN.ahead;
    shapes.box([0.18, 0.36, 0.18], [side * POST_X, LANTERN.y, z], DUSK.lampGlass);
  }

  // Wianek kolorowych żarówek na styku skrzydeł bramy: obręcz i żarówki dookoła niej.
  const ringZ = GATE.z + 0.08;
  for (let index = 0; index < WREATH.zarowek; index += 1) {
    const angle = (index / WREATH.zarowek) * Math.PI * 2;
    const next = ((index + 1) / WREATH.zarowek) * Math.PI * 2;
    const at = (a: number): Triple => [
      WREATH.x + Math.sin(a) * WREATH.promien,
      WREATH.y + Math.cos(a) * WREATH.promien,
      ringZ,
    ];
    shapes.beam(at(angle), at(next), 0.02, DUSK.lanternMetal);
    const [bx, by, bz] = at(angle);
    shapes.box([0.075, 0.075, 0.075], [bx, by, bz + 0.03], DUSK.bulbs[index % DUSK.bulbs.length], [
      0,
      0,
      Math.PI / 4,
    ]);
  }

  // Okno biura przepustek: trzy szyby; nad drzwiami małe okno.
  const { okno, drzwi } = OFFICE;
  shapes.quadFacing(
    [okno.x_od, okno.y_od, front + 0.02],
    [okno.x_do, okno.y_od, front + 0.02],
    [okno.x_do, okno.y_do, front + 0.02],
    [okno.x_od, okno.y_do, front + 0.02],
    [0, 0, 1],
    DUSK.window,
  );
  shapes.quadFacing(
    [drzwi.x_od, drzwi.wysokosc + 0.06, front + 0.02],
    [drzwi.x_do, drzwi.wysokosc + 0.06, front + 0.02],
    [drzwi.x_do, drzwi.wysokosc + 0.5, front + 0.02],
    [drzwi.x_od, drzwi.wysokosc + 0.5, front + 0.02],
    [0, 0, 1],
    DUSK.windowDim,
  );

  // Żarówki pozostałych lamp: nad płytami i w oprawach latarni.
  for (const lamp of LAYOUT.lampy) {
    if ('slup' in lamp && lamp.slup) {
      shapes.box([0.5, 0.06, 0.2], [lamp.x, lamp.y + 0.02, lamp.z], DUSK.lampGlass);
    } else if (lamp.nazwa === 'lampa nad płytami') {
      shapes.box([0.2, 0.05, 0.16], [lamp.x, lamp.y + 0.04, lamp.z], DUSK.lampGlass);
    }
  }
}
