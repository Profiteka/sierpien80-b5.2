/**
 * Lista scen i ich dostępność. Mały moduł bez zależności od biblioteki 3D:
 * korzysta z niego ekran startowy, zanim wczyta się reszta aplikacji.
 */
import type { SceneId } from '../params';

export interface SceneEntry {
  readonly id: SceneId;
  /** Czy scenę można już uruchomić. Sceny w budowie są widoczne, ale nieaktywne. */
  readonly available: boolean;
  /**
   * Scena daje się uruchomić, ale pokazuje na razie tylko część tego, co będzie w niej docelowo:
   * karta dostaje dopisek o podglądzie.
   */
  readonly preview?: boolean;
}

export const SCENE_CATALOG: readonly SceneEntry[] = [
  { id: 'scena1', available: true },
  { id: 'scena2', available: true, preview: true },
  { id: 'test', available: true },
];

export function isSceneAvailable(id: SceneId): boolean {
  return SCENE_CATALOG.some((entry) => entry.id === id && entry.available);
}

/** Scena wybrana domyślnie, gdy adres nie wskazuje innej albo wskazana jest w budowie. */
export function defaultScene(): SceneId {
  return SCENE_CATALOG.find((entry) => entry.available)?.id ?? 'test';
}
