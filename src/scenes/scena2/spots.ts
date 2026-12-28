/**
 * Miejsca postaci sceny 2: gdzie kto stoi i w którą stronę patrzy. Sam rachunek, bez grafiki.
 *
 * Rozstawienie jest powtarzalne: to samo ziarno z content/scena2-uklad.json daje zawsze
 * ten sam tłum. Wolne zostają: miejsca gracza (na placu, pod bramą i przy kracie), przejście
 * między nimi, otoczenie budynku i słupy latarni. Nikt nie stoi tam, gdzie stoi gracz. Za bramą wolna
 * zostaje droga, którą brat przychodzi do kraty.
 *
 * Dwunastu rozmówców (03_SCENY.md: w promieniu 2–6 m od gracza) ma miejsca zapisane w danych.
 * Między graczem a każdym z nich nie staje nikt inny, więc każdego widać w całości.
 * Tak samo widać stoczniowca przy kracie, do którego odsyłają.
 */
import { DEGREES, GATE, LAYOUT, figureHeading } from './layout';

const CROWD = LAYOUT.tlum;
const WORKERS = LAYOUT.stoczniowcy;
const PLAYER = LAYOUT.gracz;
const OFFICE = LAYOUT.biuro_przepustek;
const BROTHER = LAYOUT.brat;

/** Tyle prób rozstawienia robi generator, zanim uzna, że więcej postaci się nie zmieści. */
const MAX_ATTEMPTS = 60_000;
/** Część postaci stoi bokiem do bramy, jakby rozmawiała z sąsiadem. */
const TURNED_SHARE = 0.12;
/** Odstęp ludzi od ściany biura przepustek i od słupów latarni (m). */
const CLEARANCE = 0.7;

export interface Spot {
  x: number;
  z: number;
  /** Obrót siatki postaci (rad). */
  heading: number;
  woman: boolean;
}

/** Odległość punktu (x, z) od odcinka a–b. */
function distanceToSegment(
  x: number,
  z: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const dx = bx - ax;
  const dz = bz - az;
  const along = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - ax - dx * along, z - az - dz * along);
}

/** Rozmówcy, których gracz ma widzieć w całości: ludzie z danych i stoczniowiec przy kracie. */
export const IN_SIGHT: readonly { x: number; z: number }[] = [
  ...CROWD.rozmowcy,
  ...WORKERS.przy_kracie.filter((item) => 'rozmowca' in item && item.rozmowca),
];

/** Czy w punkcie (x, z) nie wolno postawić postaci. */
function blocked(x: number, z: number): boolean {
  // Miejsca gracza (na placu, pod bramą, przy kracie) i przejście między nimi aż do samej bramy.
  if (Math.hypot(x, z) < PLAYER.wolne_miejsce) {
    return true;
  }
  const bars = PLAYER.przy_kracie;
  for (const place of [PLAYER.pod_brama, bars]) {
    if (Math.hypot(x - place.x, z - place.z) < place.wolne_miejsce) {
      return true;
    }
  }
  if (distanceToSegment(x, z, 0, 0, bars.x, GATE.z) < PLAYER.przejscie_do_bramy.polowa_szerokosci) {
    return true;
  }
  // Pasy widoczności: nikt nie zasłania rozmówcy.
  for (const target of IN_SIGHT) {
    if (distanceToSegment(x, z, 0, 0, target.x, target.z) < CROWD.pas_widocznosci) {
      return true;
    }
  }
  // Ściana biura przepustek ze schodkiem przy drzwiach.
  if (x > OFFICE.x_od - CLEARANCE && z < OFFICE.z_przod + CLEARANCE + 0.4) {
    return true;
  }
  // Słupy latarni ulicznych.
  for (const lamp of LAYOUT.lampy) {
    if ('slup' in lamp && lamp.slup) {
      const poleX = lamp.x + (lamp.x < 0 ? -1 : 1) * 1.3;
      if (Math.hypot(x - poleX, z - lamp.z) < CLEARANCE) {
        return true;
      }
    }
  }
  return false;
}

/** Zagęszczenie tłumu w punkcie (x, z), od 0 do 1: najgęściej przy bramie, rzadziej z tyłu i po bokach. */
function density(x: number, z: number): number {
  const across = Math.exp(-((x / CROWD.polowa_szerokosci) ** 2));
  const { z_do: far } = CROWD.obszar;
  const along =
    z <= CROWD.gesto_do_z
      ? 1
      : Math.max(0.1, 1 - (0.9 * (z - CROWD.gesto_do_z)) / (far - CROWD.gesto_do_z));
  return across * along;
}

/** Miejsca postaci przed bramą: najpierw te wymienione w danych, potem losowane. */
export function crowdSpots(random: () => number): Spot[] {
  const spots: Spot[] = CROWD.rozmowcy.map((item) => ({
    x: item.x,
    z: item.z,
    heading: figureHeading(item.kierunek, false),
    woman: item.rodzaj === 'kobieta',
  }));
  const { x_od: x0, x_do: x1, z_od: z0, z_do: z1 } = CROWD.obszar;
  for (let attempt = 0; attempt < MAX_ATTEMPTS && spots.length < CROWD.liczba; attempt += 1) {
    const x = x0 + (x1 - x0) * random();
    const z = z0 + (z1 - z0) * random();
    if (random() > density(x, z) || blocked(x, z)) {
      continue;
    }
    // Im dalej od bramy, tym luźniej stoją ludzie.
    const spacing = CROWD.odstep * (1 + 0.5 * random() + Math.max(0, z) * 0.035);
    if (spots.some((spot) => Math.hypot(spot.x - x, spot.z - z) < spacing)) {
      continue;
    }
    // Twarzą w stronę bramy: ku jej bliższej części, z niewielkim rozrzutem.
    const aimX = Math.max(-GATE.halfWidth + 1, Math.min(GATE.halfWidth - 1, x * 0.5));
    let turn = Math.atan2(aimX - x, z - GATE.z) / DEGREES + (random() * 2 - 1) * 16;
    if (random() < TURNED_SHARE) {
      turn += (random() < 0.5 ? -1 : 1) * (50 + random() * 60);
    }
    spots.push({
      x,
      z,
      heading: figureHeading(turn, false),
      woman: random() < CROWD.udzial_kobiet,
    });
  }
  return spots;
}

/** Miejsca stoczniowców za bramą: kilku przy samej kracie, reszta w luźnych grupach dalej. */
export function workerSpots(random: () => number): Spot[] {
  const spots: Spot[] = WORKERS.przy_kracie.map((item) => ({
    x: item.x,
    z: item.z,
    heading: figureHeading(item.kierunek, true),
    woman: false,
  }));
  const { x_od: x0, x_do: x1, z_od: z0, z_do: z1 } = WORKERS.obszar;
  for (let attempt = 0; attempt < MAX_ATTEMPTS && spots.length < WORKERS.liczba; attempt += 1) {
    const x = x0 + (x1 - x0) * random();
    const z = z0 + (z1 - z0) * random();
    // Droga brata do kraty zostaje wolna.
    const fromPath = distanceToSegment(
      x,
      z,
      BROTHER.od.x,
      BROTHER.od.z,
      BROTHER.do.x,
      BROTHER.do.z,
    );
    if (
      fromPath < BROTHER.wolny_pas ||
      spots.some((spot) => Math.hypot(spot.x - x, spot.z - z) < WORKERS.odstep)
    ) {
      continue;
    }
    // Większość patrzy w stronę bramy i ludzi za nią; część rozmawia między sobą.
    let turn = (random() * 2 - 1) * 25;
    if (random() < 0.3) {
      turn += (random() < 0.5 ? -1 : 1) * (70 + random() * 70);
    }
    spots.push({ x, z, heading: figureHeading(turn, true), woman: false });
  }
  return spots;
}
