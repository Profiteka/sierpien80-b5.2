/**
 * Układ sceny 2 czytany z content/scena2-uklad.json (metry).
 *
 * Początek układu leży na ziemi pod graczem w chwili startu sceny; oś −Z wskazuje bramę,
 * oś +X prawą stronę gracza, oś Y górę. Układ jest poglądowy (03_SCENY.md).
 */
import layoutJson from '../../../content/scena2-uklad.json';

export const LAYOUT = layoutJson;

export const DEGREES = Math.PI / 180;

/** Brama: płaszczyzna prętów i połowa szerokości przejazdu. */
export const GATE = {
  z: LAYOUT.brama.z,
  halfWidth: LAYOUT.brama.szerokosc / 2,
  height: LAYOUT.brama.wysokosc,
  barStep: LAYOUT.brama.odstep_pretow,
  barSize: LAYOUT.brama.grubosc_preta,
  post: LAYOUT.brama.slup,
} as const;

/** Rama skrzydła bramy: grubość ramiaków i poprzeczek oraz szczelina między skrzydłami (m). */
export const GATE_FRAME = { size: 0.07, gap: 0.02 } as const;

/** Odległość pierwszego pręta skrzydła od osi bramy (m); następne stoją co `GATE.barStep`. */
export const FIRST_BAR = GATE_FRAME.gap + GATE_FRAME.size + GATE.barStep;

/**
 * Środek przerwy między prętami, w którą trafia punkt `x` na płaszczyźnie bramy (m).
 * Tędy przechodzi paczka podawana przez kratę.
 */
export function gateGap(x: number): number {
  const side = x < 0 ? -1 : 1;
  const fromAxis = Math.abs(x);
  if (fromAxis < FIRST_BAR) {
    // Przerwa między ramiakiem przy styku skrzydeł a pierwszym prętem.
    const stile = GATE_FRAME.gap + GATE_FRAME.size;
    return (side * (stile + FIRST_BAR - GATE.barSize / 2)) / 2;
  }
  const index = Math.floor((fromAxis - FIRST_BAR) / GATE.barStep);
  return side * (FIRST_BAR + (index + 0.5) * GATE.barStep);
}

/** Środki słupów bramy na osi X (po lewej wartość ujemna). */
export const POST_X = GATE.halfWidth + GATE.post.bok / 2;

/**
 * Kierunek postaci z danych układu (stopnie; 0 = twarzą do bramy, wartości dodatnie = obrót
 * w prawą stronę gracza) jako obrót siatki postaci, której przód wskazuje oś +Z.
 * `behindGate`: postać stoi za bramą, więc brama jest od niej w stronę +Z.
 */
export function figureHeading(degrees: number, behindGate: boolean): number {
  const turn = degrees * DEGREES;
  return behindGate ? turn : Math.PI - turn;
}
