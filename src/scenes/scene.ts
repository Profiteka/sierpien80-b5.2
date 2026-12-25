/**
 * Wspólny interfejs scen i to, co aplikacja im udostępnia.
 */
import type { World } from '@iwsdk/core';
import type { Diagnostics } from '../debug/diagnostics';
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
  /** Potwierdzenie wyboru: krótki dźwięk i wibracja kontrolera. */
  confirm(): void;
  /** Kończy scenę i wraca do ekranu startowego. */
  exit(): void;
  /** Położenie głowy gracza w tej chwili. */
  head(): HeadPose;
  /**
   * Zmiana przez wygaszenie: obraz ciemnieje, scena wykonuje `change`, obraz się rozjaśnia.
   * Tak odbywa się każda zmiana, która przestawia otoczenie względem gracza.
   */
  transition(change: () => void): Promise<void>;
}

export interface GameScene {
  readonly id: SceneId;
  /** Nazwa bieżącego etapu, pokazywana w trybie diagnostycznym. */
  readonly stageName: string;
  /**
   * Kąt w stopniach, pod jakim panel diagnostyczny stoi po lewej stronie kierunku patrzenia.
   * Scena podaje go, gdy domyślne miejsce panelu zasłaniałoby coś ważnego.
   */
  readonly debugPanelAngle?: number;
  /** Pobiera to, czego scena potrzebuje przed startem (obraz jest wtedy wygaszony). */
  load(): Promise<void>;
  /**
   * Ustawia scenę względem głowy gracza. Aplikacja wywołuje to przy wygaszonym obrazie
   * przed startem sceny oraz po wyśrodkowaniu widoku w goglach.
   */
  place(head: HeadPose): void;
  /** Start po rozjaśnieniu obrazu. */
  begin(): void;
  update(deltaSeconds: number): void;
  /** Wiersz o stanie sceny dla trybu diagnostycznego i podsumowania. Pusty napis: brak. */
  describe(): string;
  /** Usuwa obiekty sceny i zwalnia zasoby. */
  dispose(): void;
}
