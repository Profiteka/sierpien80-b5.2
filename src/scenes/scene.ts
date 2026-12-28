/**
 * Wspólny interfejs scen i to, co aplikacja im udostępnia.
 */
import type { Vector3, World } from '@iwsdk/core';
import type { ReadyTexts } from '../app/ready-prompt';
import type { Diagnostics } from '../debug/diagnostics';
import type { RefreshInfo } from '../debug/refresh';
import type { AudioEngine } from '../engine/audio';
import type { Hands } from '../engine/hands';
import type { HeadPose } from '../engine/head-pose';
import type { LaunchParams, SceneId } from '../params';

export interface SceneContext {
  readonly world: World;
  readonly audio: AudioEngine;
  readonly hands: Hands;
  readonly params: LaunchParams;
  readonly diagnostics: Diagnostics;
  /**
   * Czy scena pokazuje graczowi liczby pomiaru płynności: w trybie diagnostycznym zawsze,
   * a w wydaniach roboczych także bez niego, żeby dało się je przepisać do raportu z testu.
   */
  readonly showMeasure: boolean;
  /** Potwierdzenie wyboru: krótki dźwięk i wibracja kontrolera. */
  confirm(): void;
  /** Kończy scenę i wraca do ekranu startowego. */
  exit(): void;
  /** Położenie głowy gracza w tej chwili. */
  head(): HeadPose;
  /**
   * Etap, od którego scena ma zacząć: parametr ?skip= przy wejściu z ekranu startowego.
   * `null` oznacza początek sceny; tak jest też po „Jeszcze raz” i po przejściu z innej sceny.
   */
  startStage(): string | null;
  /**
   * Zmiana przez wygaszenie: obraz ciemnieje, scena wykonuje `change`, obraz się rozjaśnia.
   * Tak odbywa się każda zmiana etapu i każda zmiana, która przestawia otoczenie względem
   * gracza. `seconds` to czas ściemnienia i tyle samo rozjaśnienia; domyślnie jak przy
   * zmianie sceny.
   */
  transition(change: () => void, seconds?: number): Promise<void>;
  /** Zaczyna bieżącą scenę od początku, bez ponownego ustawiania jej wokół gracza. */
  restart(): void;
  /** Przechodzi do następnej sceny. Gdy jej nie ma albo jest w budowie, wraca do ekranu startowego. */
  next(): void;
  /** Pomiar płynności bieżącej sceny od jej początku. */
  measure(): SceneMeasure;
}

/** Liczby do planszy końcowej (04_WYMAGANIA_TECHNICZNE.md); kiedy są widoczne: `showMeasure`. */
export interface SceneMeasure {
  averageFps: number;
  onePercentLowFps: number;
  /** Częstotliwość odświeżania i to, skąd ją znamy. */
  refresh: RefreshInfo;
  /** Największa liczba wywołań rysowania w jednej klatce (oba oczy razem). */
  maxDrawCalls: number;
}

/**
 * Ustawienie sceny wokół gracza. Układ ustawienia: początek na podłodze pod głową gracza,
 * −Z w kierunku patrzenia, Y w górę.
 */
export interface Placement {
  readonly head: HeadPose;
  /**
   * Punkty chwytu dłoni w układzie ustawienia, z chwili, w której gracz potwierdził gotowość.
   * `null`: gracz niczego nie potwierdzał albo dłoni nie było widać; scena zostawia swoje
   * dotychczasowe dopasowanie do dłoni.
   */
  readonly hands: { readonly left: Vector3 | null; readonly right: Vector3 | null } | null;
}

export interface GameScene {
  readonly id: SceneId;
  /** Nazwa bieżącego etapu, pokazywana w trybie diagnostycznym. */
  readonly stageName: string;
  /**
   * Komunikat pokazywany przed startem sceny. Gracz potwierdza go spustem i scena staje
   * wokół niego w tej właśnie chwili. Bez komunikatu scena staje, gdy głowa jest spokojna.
   */
  readonly readyPrompt?: ReadyTexts;
  /**
   * Kąt w stopniach, pod jakim panel diagnostyczny stoi po lewej stronie kierunku patrzenia.
   * Scena podaje go, gdy domyślne miejsce panelu zasłaniałoby coś ważnego.
   */
  readonly debugPanelAngle?: number;
  /**
   * Gracz w tej scenie stoi i może się obrócić: po „Jeszcze raz” scena staje przed nim tam,
   * gdzie teraz patrzy. Bez tego scena wraca na miejsce, w którym stała (gracz w fotelu).
   */
  readonly restartFacing?: boolean;
  /** Pobiera to, czego scena potrzebuje przed startem (obraz jest wtedy wygaszony). */
  load(): Promise<void>;
  /**
   * Ustawia scenę względem głowy gracza. Aplikacja wywołuje to przy wygaszonym obrazie
   * przed startem sceny oraz po wyśrodkowaniu widoku w goglach.
   */
  place(placement: Placement): void;
  /** Start po rozjaśnieniu obrazu. */
  begin(): void;
  update(deltaSeconds: number): void;
  /** Wiersz o stanie sceny dla trybu diagnostycznego i podsumowania. Pusty napis: brak. */
  describe(): string;
  /** Usuwa obiekty sceny i zwalnia zasoby. */
  dispose(): void;
}
