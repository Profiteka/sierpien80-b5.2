/**
 * Kabina żurawia z prostych brył (układ kabiny: podłoga na wysokości 0, przód w stronę −Z).
 *
 * Kabina jest stałym punktem odniesienia: podłoga, grube ramy okien i pulpity są
 * w polu widzenia przez cały czas (03_SCENY.md). Okna nie mają szyb, są otworami.
 * Układ według obrazu R2: fotel, dwa pulpity boczne, okno dolne między pulpitami,
 * okno w dachu, linka syreny pod sufitem jako nieczynny element wystroju.
 */
import type { BufferGeometry } from '@iwsdk/core';
import { ShapeBatch, type Triple } from '../../engine/shape-batch';
import { AXIS_IN_CABIN, JIB } from './layout';
import { DAWN } from './palette';

/** Wymiary wnętrza kabiny w metrach. */
export const CABIN = {
  /** Odległość ścian bocznych od środka. */
  halfWidth: 1.0,
  /** Ściana tylna. */
  back: 0.9,
  /** Płaszczyzna okna przedniego. */
  front: -1.3,
  /** Przednia krawędź podłogi; dalej jest pochylone okno dolne. */
  floorFront: -0.62,
  ceiling: 2.15,
  /** Poprzeczka między oknem przednim a dolnym. */
  sill: 0.66,
  /** Dolna krawędź okien bocznych. */
  sideSill: 0.8,
  /** Górna krawędź okien. */
  head: 1.92,
  wall: 0.06,
  /** Okno w dachu nad pulpitami: przez nie widać głowicę wysięgnika i liny. */
  roofWindow: { halfWidth: 0.78, front: -1.16, back: -0.2 },
} as const;

/** Położenia pulpitów i dźwigni w układzie kabiny, przy wzorcowej wysokości oczu. */
export const CONTROLS = {
  /** Wysokość oczu siedzącego gracza, dla której zaprojektowano pulpity. */
  referenceEyeHeight: 1.2,
  consoleTop: 0.6,
  /** Podstawa dźwigni obrotu (lewy pulpit). */
  slewLever: [-0.31, 0.61, -0.33] as Triple,
  /** Podstawa dźwigni wysięgu (prawy pulpit). */
  reachLever: [0.31, 0.61, -0.33] as Triple,
  /** Oś dźwigni haka na przedniej ścianie słupka prawego pulpitu; ramię wskazuje gracza. */
  hookLever: [0.53, 0.8, -0.52] as Triple,
  uprightLeverLength: 0.17,
  hookLeverLength: 0.2,
} as const;

/**
 * Tabliczki z opisami dźwigni: środek, szerokość, wysokość podkładki oraz odchylenie
 * do tyłu (`tilt`) i obrót w stronę gracza (`yaw`), w radianach.
 */
export const LABEL_PLATES = {
  slew: {
    position: [-0.44, 0.705, -0.57] as Triple,
    width: 0.36,
    backing: 0.15,
    tilt: 0.6,
    yaw: 0.3,
  },
  reach: {
    position: [0.335, 0.705, -0.57] as Triple,
    width: 0.2,
    backing: 0.17,
    tilt: 0.6,
    yaw: -0.2,
  },
  hook: {
    position: [0.53, 1.0, -0.565] as Triple,
    width: 0.19,
    backing: 0.12,
    tilt: 0.27,
    yaw: -0.3,
  },
} as const;

/** Nieruchoma część kabiny i nadwozie żurawia za nią. */
export function buildCabinGeometry(): BufferGeometry {
  const shapes = new ShapeBatch();
  const { halfWidth: w, back, front, floorFront, ceiling, sill, sideSill, head, wall } = CABIN;
  const outer = w + wall;

  // Podłoga i próg okna dolnego.
  shapes.block([-outer, -0.08, floorFront], [outer, 0, back + wall], DAWN.cabinFloor);
  shapes.block([-outer, 0, floorFront - 0.05], [outer, 0.07, floorFront + 0.02], DAWN.cabinFrame);

  // Poprzeczka nad oknem dolnym i pochylone ramy po jego bokach.
  shapes.block(
    [-outer, sill - 0.04, front - 0.06],
    [outer, sill + 0.06, front + 0.06],
    DAWN.cabinFrame,
  );
  for (const side of [-1, 1]) {
    shapes.beam(
      [side * (w - 0.03), 0.03, floorFront - 0.02],
      [side * (w - 0.03), sill, front],
      0.1,
      DAWN.cabinFrame,
    );
  }

  for (const side of [-1, 1]) {
    const inner = side * w;
    const outside = side * outer;
    const facingIn: Triple = [-side, 0, 0];
    const facingOut: Triple = [side, 0, 0];

    // Ściana boczna pod oknem: prostokąt nad podłogą i trapez wzdłuż okna dolnego.
    shapes.block(
      [Math.min(inner, outside), -0.08, floorFront],
      [Math.max(inner, outside), sideSill, back],
      DAWN.cabinWall,
    );
    for (const [x, toward] of [
      [inner, facingIn],
      [outside, facingOut],
    ] as const) {
      shapes.quadFacing(
        [x, sill, front],
        [x, sideSill, front],
        [x, sideSill, floorFront],
        [x, 0, floorFront],
        toward,
        DAWN.cabinWall,
      );
    }

    // Słupek narożny przy oknie przednim, słupek środkowy i tylny okna bocznego.
    shapes.block(
      [Math.min(side * (w - 0.08), outside), sill, front - 0.06],
      [Math.max(side * (w - 0.08), outside), ceiling, front + 0.08],
      DAWN.cabinFrame,
    );
    for (const z of [-0.2, back - 0.05]) {
      shapes.block(
        [Math.min(inner, outside), sideSill, z - 0.05],
        [Math.max(inner, outside), head, z + 0.05],
        DAWN.cabinFrame,
      );
    }
    // Parapet i nadproże okna bocznego.
    shapes.block(
      [Math.min(side * (w - 0.03), outside), sideSill - 0.04, front],
      [Math.max(side * (w - 0.03), outside), sideSill + 0.02, back],
      DAWN.cabinFrame,
    );
    shapes.block(
      [Math.min(inner, outside), head, front],
      [Math.max(inner, outside), ceiling, back],
      DAWN.cabinFrame,
    );
  }

  // Nadproże okna przedniego.
  shapes.block([-outer, head, front - 0.06], [outer, ceiling, front + 0.06], DAWN.cabinFrame);

  // Ściana tylna z drzwiami.
  shapes.block([-outer, -0.08, back], [outer, ceiling, back + wall], DAWN.cabinWall);
  shapes.block([-0.38, 0.04, back - 0.015], [0.38, 1.96, back], DAWN.cabinDoor);
  shapes.block([0.24, 0.98, back - 0.04], [0.3, 1.06, back - 0.015], DAWN.consoleDark);

  // Sufit z oknem w dachu: cztery pasy wokół otworu.
  const roof = CABIN.roofWindow;
  const top = ceiling + 0.08;
  shapes.block([-outer, ceiling, front - 0.06], [outer, top, roof.front], DAWN.cabinCeiling);
  shapes.block([-outer, ceiling, roof.back], [outer, top, back + wall], DAWN.cabinCeiling);
  for (const side of [-1, 1]) {
    shapes.block(
      [Math.min(side * roof.halfWidth, side * outer), ceiling, roof.front],
      [Math.max(side * roof.halfWidth, side * outer), top, roof.back],
      DAWN.cabinCeiling,
    );
    // Rama okna w dachu wzdłuż boków.
    shapes.block(
      [side * roof.halfWidth - 0.04, ceiling - 0.07, roof.front],
      [side * roof.halfWidth + 0.04, top + 0.02, roof.back],
      DAWN.cabinFrame,
    );
  }
  // Rama okna w dachu z przodu i z tyłu, szczeblina w połowie oraz belka nad fotelem.
  for (const z of [roof.front, roof.back, 0.42]) {
    shapes.block([-w, ceiling - 0.07, z - 0.05], [w, top + 0.02, z + 0.05], DAWN.cabinFrame);
  }
  shapes.block(
    [-roof.halfWidth, ceiling - 0.03, -0.7],
    [roof.halfWidth, top, -0.66],
    DAWN.cabinFrame,
  );
  shapes.block([-0.16, ceiling - 0.05, 0.04], [0.16, ceiling, 0.16], DAWN.lampGlass);

  // Linka syreny z czerwoną rączką: element wystroju, nieczynny.
  shapes.cylinder(0.008, 0.008, 0.52, [-0.88, ceiling - 0.26, -1.0], DAWN.rope, 6);
  shapes.box([0.05, 0.13, 0.05], [-0.88, ceiling - 0.58, -1.0], DAWN.sirenHandle);

  // Fotel: podstawa, siedzisko i oparcie za plecami gracza.
  shapes.block([-0.17, 0, -0.04], [0.17, 0.36, 0.3], DAWN.seatBase);
  shapes.block([-0.24, 0.36, -0.18], [0.24, 0.45, 0.32], DAWN.seat);
  shapes.block([-0.23, 0.45, 0.3], [0.23, 1.02, 0.4], DAWN.seat);

  addSuperstructure(shapes);
  return shapes.build();
}

/**
 * Nadwozie za kabiną: pomost ze wspornikami przegubu wysięgnika, maszynownia, przeciwwaga
 * i wieniec obrotu. Obraca się razem z kabiną. Wysięgnik wychodzi zza kabiny i biegnie
 * nad jej dachem, więc okna boczne zostają wolne.
 */
function addSuperstructure(shapes: ShapeBatch): void {
  const axis = AXIS_IN_CABIN;
  const front = CABIN.back + CABIN.wall + 0.04;
  const houseFront = JIB.pivot.z + 0.6;
  const houseBack = axis.z + 5.6;
  const left = axis.x - 3.4;
  const right = axis.x + 3.4;
  const deck = -0.1;

  // Korpus pod pomostem i maszynownia za przegubem wysięgnika.
  shapes.block([left, -7.2, front], [right, deck, houseBack], DAWN.ownBody);
  shapes.block([left, deck, houseFront], [right, 3.3, houseBack], DAWN.ownBody);
  shapes.block(
    [left - 0.15, 3.3, houseFront - 0.15],
    [right + 0.15, 3.5, houseBack + 0.15],
    DAWN.hallRoof,
  );
  // Przeciwwaga z tyłu.
  shapes.block(
    [axis.x - 2.6, -6.4, houseBack],
    [axis.x + 2.6, -1.2, houseBack + 2.4],
    DAWN.craneRust,
  );
  // Wieniec obrotu pod korpusem.
  shapes.cylinder(3, 3, 2, [axis.x, -8.2, axis.z], DAWN.craneRust, 20);
  // Wsporniki przegubu wysięgnika na pomoście.
  for (const side of [-1, 1]) {
    const x = JIB.pivot.x + side * 0.85;
    shapes.prism(
      [
        [x - 0.09, JIB.pivot.z - 1.1],
        [x + 0.09, JIB.pivot.z - 1.1],
        [x + 0.09, houseFront],
        [x - 0.09, houseFront],
      ],
      deck,
      JIB.pivot.y - 0.2,
      DAWN.craneRust,
    );
    shapes.block(
      [x - 0.09, JIB.pivot.y - 0.2, JIB.pivot.z - 0.35],
      [x + 0.09, JIB.pivot.y + 0.35, houseFront],
      DAWN.craneRust,
    );
  }
  // Barierka pomostu od strony wolnej od kabiny.
  for (const z of [front + 0.1, houseFront - 0.1]) {
    shapes.beam([right - 0.1, deck, z], [right - 0.1, deck + 1.1, z], 0.07, DAWN.scaffold);
  }
  shapes.beam(
    [right - 0.1, deck + 1.1, front + 0.1],
    [right - 0.1, deck + 1.1, houseFront - 0.1],
    0.07,
    DAWN.scaffold,
  );
}

/**
 * Pulpity boczne z podstawami dźwigni, słupkiem dźwigni haka, strzałkami kierunku ruchu
 * i zegarami bez cyfr. Osobna siatka: jej wysokość dopasowuje się do wzrostu siedzącego gracza.
 */
export function buildConsoleGeometry(): BufferGeometry {
  const shapes = new ShapeBatch();
  const top = CONTROLS.consoleTop;
  const near = 0.02;
  const far = -0.6;

  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -0.64 : 0.24;
    const x1 = side < 0 ? -0.24 : 0.64;
    // Korpus sięga pod podłogę, żeby po podniesieniu pulpitu nie powstała szczelina.
    shapes.block([x0, -0.3, far], [x1, top, near], DAWN.console);
    shapes.block([x0 - 0.005, top, far], [x1 + 0.005, top + 0.012, near + 0.005], DAWN.consoleTop);

    // Dwa zegary bez cyfr na zewnętrznej stronie blatu.
    const dialX = side < 0 ? -0.56 : 0.34;
    const dialZ = side < 0 ? [-0.2, -0.08] : [-0.12, -0.02];
    dialZ.forEach((z, index) => {
      shapes.cylinder(0.05, 0.05, 0.012, [dialX, top + 0.018, z], DAWN.dialRim, 14);
      shapes.cylinder(0.041, 0.041, 0.004, [dialX, top + 0.026, z], DAWN.dialFace, 14);
      shapes.box([0.005, 0.003, 0.036], [dialX, top + 0.03, z], DAWN.consoleDark, [
        0,
        0.6 + index * 1.4 * side,
        0,
      ]);
    });
  }

  // Podstawy dźwigni stojących.
  for (const [x, , z] of [CONTROLS.slewLever, CONTROLS.reachLever]) {
    shapes.cylinder(0.05, 0.058, 0.022, [x, top + 0.023, z], DAWN.consoleDark, 16);
  }

  // Strzałki na blacie: kierunek ruchu dźwigni obrotu (w lewo, w prawo) i wysięgu (od siebie, do siebie).
  const y = top + 0.013;
  const [slewX, , slewZ] = CONTROLS.slewLever;
  for (const direction of [-1, 1]) {
    const tip = slewX + direction * 0.135;
    const base = slewX + direction * 0.09;
    shapes.prism(
      [
        [tip, slewZ],
        [base, slewZ - 0.032],
        [base, slewZ + 0.032],
      ],
      y,
      y + 0.005,
      DAWN.arrow,
    );
  }
  const [reachX, , reachZ] = CONTROLS.reachLever;
  for (const direction of [-1, 1]) {
    const tip = reachZ + direction * 0.135;
    const base = reachZ + direction * 0.09;
    shapes.prism(
      [
        [reachX, tip],
        [reachX - 0.032, base],
        [reachX + 0.032, base],
      ],
      y,
      y + 0.005,
      DAWN.arrow,
    );
  }

  // Słupek dźwigni haka: dźwignia wystaje z niego w stronę gracza i chodzi w górę i w dół.
  const [hookX, hookY, hookZ] = CONTROLS.hookLever;
  shapes.block([hookX - 0.09, top, far], [hookX + 0.09, hookY + 0.14, hookZ], DAWN.console);
  shapes.cylinder(0.05, 0.05, 0.02, [hookX, hookY, hookZ + 0.01], DAWN.consoleDark, 16, [
    Math.PI / 2,
    0,
    0,
  ]);
  // Strzałki w górę i w dół na przedniej ścianie słupka.
  const face = hookZ + 0.002;
  const facing: Triple = [0, 0, 1];
  for (const direction of [-1, 1]) {
    const tip = hookY + direction * 0.125;
    const base = hookY + direction * 0.08;
    shapes.triangleFacing(
      [hookX + 0.062, tip, face],
      [hookX + 0.034, base, face],
      [hookX + 0.09, base, face],
      facing,
      DAWN.arrow,
    );
  }

  // Podkładki pod tabliczki z opisami dźwigni, odchylone w stronę oczu gracza.
  for (const plate of Object.values(LABEL_PLATES)) {
    const [x, plateY, z] = plate.position;
    shapes.box([plate.width + 0.02, plate.backing, 0.02], [x, plateY, z], DAWN.consoleDark, [
      -plate.tilt,
      plate.yaw,
      0,
    ]);
  }

  return shapes.build();
}
