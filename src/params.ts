/**
 * Parametry adresu strony (04_WYMAGANIA_TECHNICZNE.md):
 *   ?scene=1 | 2 | test   start od wskazanej sceny
 *   ?debug=1              tryb diagnostyczny
 *   ?skip=S1-3            skok do etapu o podanym identyfikatorze
 *   ?hz=72 | 80 | 90 | 120  żądana częstotliwość odświeżania sesji
 */

export type SceneId = 'test' | 'scena1' | 'scena2';

export interface LaunchParams {
  /** Scena wskazana parametrem ?scene= albo wynikająca z ?skip=. */
  readonly scene: SceneId | null;
  /** Tryb diagnostyczny. */
  readonly debug: boolean;
  /** Identyfikator etapu z ?skip=, na przykład „S1-3”. */
  readonly skip: string | null;
  /** Żądana częstotliwość odświeżania w Hz. */
  readonly hz: number | null;
}

const SCENE_BY_PARAM: Readonly<Record<string, SceneId>> = {
  '1': 'scena1',
  '2': 'scena2',
  test: 'test',
};

const STAGE_PATTERN = /^S([12])-\d$/;

export function readLaunchParams(search: string = window.location.search): LaunchParams {
  const query = new URLSearchParams(search);

  const skipRaw = query.get('skip')?.trim().toUpperCase() ?? '';
  const skipMatch = STAGE_PATTERN.exec(skipRaw);
  const skip = skipMatch ? skipRaw : null;

  const sceneRaw = query.get('scene')?.trim().toLowerCase() ?? '';
  let scene: SceneId | null = SCENE_BY_PARAM[sceneRaw] ?? null;
  if (!scene && skipMatch) {
    // Etap jednoznacznie wskazuje scenę: S1-… to scena 1, S2-… to scena 2.
    scene = skipMatch[1] === '1' ? 'scena1' : 'scena2';
  }

  const hzRaw = Number(query.get('hz'));
  const hz = Number.isFinite(hzRaw) && hzRaw >= 60 && hzRaw <= 120 ? hzRaw : null;

  return { scene, debug: query.get('debug') === '1', skip, hz };
}
