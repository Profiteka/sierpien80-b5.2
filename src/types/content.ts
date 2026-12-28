/**
 * Typy danych z content/*.json. Klucze są po polsku, tak jak w dokumentacji scen.
 */

/** Kwestia lektora albo postaci. Tekst co do słowa z 03_SCENY.md. */
export interface SpokenLine {
  /** Kto mówi, na przykład „lektor”. */
  kto: string;
  tekst: string;
  /** Identyfikatory faktów z karty faktów albo słowo „fikcja”. */
  podstawa: string[];
}

/** Przejście automatu stanów: po zdarzeniu albo po upływie czasu. */
export interface StageTransition {
  zdarzenie?: string;
  po_s?: number;
  /** Po limicie czasu scena sama wykonuje krok za gracza. */
  pomoc_sceny?: boolean;
  /** Identyfikator następnego etapu albo cel specjalny zaczynający się od „@”. */
  do: string;
}

export interface StageData {
  id: string;
  nazwa: string;
  czas_orientacyjny: string;
  /** Identyfikatory kwestii w kolejności wypowiadania. */
  kwestie: string[];
  /** Warunek przejścia słowami dokumentacji. */
  kiedy_dalej: string;
  /**
   * Czas ściemnienia obrazu przy wejściu w ten etap (s); rozjaśnienie trwa tyle samo.
   * Brak oznacza czas domyślny.
   */
  wygaszenie_s?: number;
  /**
   * `true`: etap zaczyna się bez wygaszenia obrazu. Tak wchodzi etap, który zaczyna się
   * w trakcie ruchu gracza i niczego nie przestawia w jego otoczeniu (docs/DECYZJE.md, D-66).
   */
  bez_wygaszenia?: boolean;
  przejscia: StageTransition[];
}

export interface BoardSection {
  naglowek: string;
  punkty: string[];
}

export interface BoardData {
  sekcje: BoardSection[];
  zobacz: { etykieta: string; tekst: string };
  podstawa: string[];
  przyciski: { napis: string; zdarzenie: string }[];
}

export interface SceneData {
  format: string;
  id: string;
  numer: number;
  tytul: string;
  czas_orientacyjny_min: number;
  postawa: string;
  pomoc: { podpowiedz_po_s: number; powtorka_lektora_po_s: number };
  etap_poczatkowy: string;
  etapy: StageData[];
  teksty: Record<string, SpokenLine>;
  plansza: BoardData;
}
