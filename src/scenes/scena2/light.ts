/**
 * Światło zmierzchu sceny 2 (03_SCENY.md: granatowe niebo, ciepłe światło lamp i żarówek).
 *
 * Światło w tej scenie się nie zmienia, więc otoczenie dostaje je raz, przy budowaniu sceny:
 * kolor każdego wierzchołka jest mnożony przez światło nieba, łuny nad stocznią i lamp,
 * a karta graficzna rysuje gotowe kolory i nie liczy żadnego światła. Postacie dostają to
 * samo światło jako barwę całej postaci, zależną od miejsca, w którym stoją.
 *
 * Lampy opisuje content/scena2-uklad.json: miejsce, moc, zasięg i barwa. Nic nie błyska:
 * żadna wartość nie zmienia się w czasie.
 */
import { Color, Vector3 } from '@iwsdk/core';
import { LAYOUT } from './layout';
import { DUSK } from './palette';

interface Lamp {
  readonly position: Vector3;
  /** Barwa światła pomnożona przez moc lampy. */
  readonly color: Color;
  /** Kwadrat odległości, na której światło lampy słabnie o połowę (m²). */
  readonly half2: number;
  /** Kwadrat odległości, za którą lampa nie świeci wcale (m²). */
  readonly end2: number;
}

const LAMP_COLORS: Readonly<Record<string, number>> = {
  ciepla: DUSK.lightWarm,
  ulica: DUSK.lightStreet,
  okno: DUSK.lightWindow,
  zarowki: DUSK.lightBulbs,
};

/** Światło lampy gaśnie do zera na odległości tyle razy większej od jej zasięgu. */
const END_FACTOR = 2.6;

const LAMPS: readonly Lamp[] = LAYOUT.lampy.map((lamp) => ({
  position: new Vector3(lamp.x, lamp.y, lamp.z),
  color: new Color(LAMP_COLORS[lamp.barwa] ?? DUSK.lightWarm).multiplyScalar(lamp.moc),
  half2: lamp.zasieg * lamp.zasieg,
  end2: (lamp.zasieg * END_FACTOR) ** 2,
}));

/** Światło nieba: granatowe, najmocniejsze na powierzchniach zwróconych w górę. */
const SKY = new Color(DUSK.lightSky).multiplyScalar(0.62);
/** Tyle światła nieba dostaje powierzchnia zwrócona w dół. */
const SKY_FLOOR = 0.42;
/** Łuna znad stoczni: słabe, ciepłe światło od strony bramy, nisko nad horyzontem. */
const GLOW = new Color(DUSK.lightGlow).multiplyScalar(0.3);
const GLOW_FROM = new Vector3(0, 0.3, -1).normalize();
/** Tyle światła lampy dostaje powierzchnia, która jest do niej bokiem albo tyłem. */
const LAMP_WRAP = 0.28;

/**
 * Światło padające na punkt powierzchni o podanej normalnej. Wynik trafia do `target`;
 * kolor powierzchni mnoży się przez niego.
 */
export function lightAt(position: Vector3, normal: Vector3, target: Color): Color {
  const sky = SKY_FLOOR + (1 - SKY_FLOOR) * (0.5 + 0.5 * normal.y);
  const glow = Math.max(0, normal.dot(GLOW_FROM));
  target.setRGB(
    SKY.r * sky + GLOW.r * glow,
    SKY.g * sky + GLOW.g * glow,
    SKY.b * sky + GLOW.b * glow,
  );
  for (const lamp of LAMPS) {
    const dx = lamp.position.x - position.x;
    const dy = lamp.position.y - position.y;
    const dz = lamp.position.z - position.z;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= lamp.end2) {
      continue;
    }
    const distance = Math.sqrt(d2);
    const facing = distance > 1e-4 ? (normal.x * dx + normal.y * dy + normal.z * dz) / distance : 1;
    const amount = lampAmount(lamp, d2) * (LAMP_WRAP + (1 - LAMP_WRAP) * Math.max(0, facing));
    target.r += lamp.color.r * amount;
    target.g += lamp.color.g * amount;
    target.b += lamp.color.b * amount;
  }
  return target;
}

/** Tyle światła nieba i lamp dostaje postać, niezależnie od tego, w którą stronę stoi. */
const FIGURE_SKY = 0.85;
const FIGURE_LAMP = 0.6;
/** Wysokość, na której liczone jest światło postaci (m): pierś stojącego człowieka. */
const FIGURE_HEIGHT = 1.3;

/**
 * Barwa światła dla postaci stojącej w miejscu (x, z). Kierunek światła na postaci dodaje
 * osobno cieniowanie tłumu; tu liczy się tylko to, ile światła i jakiej barwy jest w tym miejscu.
 */
export function figureLight(x: number, z: number, target: Color): Color {
  target.copy(SKY).multiplyScalar(FIGURE_SKY);
  for (const lamp of LAMPS) {
    const dx = lamp.position.x - x;
    const dy = lamp.position.y - FIGURE_HEIGHT;
    const dz = lamp.position.z - z;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= lamp.end2) {
      continue;
    }
    const amount = lampAmount(lamp, d2) * FIGURE_LAMP;
    target.r += lamp.color.r * amount;
    target.g += lamp.color.g * amount;
    target.b += lamp.color.b * amount;
  }
  return target;
}

/** Ile światła lampy dociera na odległość, której kwadrat wynosi `d2`: od 1 przy lampie do 0. */
function lampAmount(lamp: Lamp, d2: number): number {
  const edge = 1 - d2 / lamp.end2;
  return (edge * edge) / (1 + d2 / lamp.half2);
}
