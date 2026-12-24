/**
 * Wspólny interfejs scen i to, co aplikacja im udostępnia.
 */
import type { World } from '@iwsdk/core';
import type { Diagnostics } from '../debug/diagnostics';
import type { AudioEngine } from '../engine/audio';
import type { Hands } from '../engine/hands';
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
}

export interface GameScene {
  readonly id: SceneId;
  /** Nazwa bieżącego etapu, pokazywana w trybie diagnostycznym. */
  readonly stageName: string;
  /** Pobiera to, czego scena potrzebuje przed startem (obraz jest wtedy wygaszony). */
  load(): Promise<void>;
  /** Start po rozjaśnieniu obrazu. */
  begin(): void;
  update(deltaSeconds: number): void;
  /** Usuwa obiekty sceny i zwalnia zasoby. */
  dispose(): void;
}
