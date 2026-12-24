/**
 * Tworzenie scen po identyfikatorze.
 */
import type { SceneId } from '../params';
import type { GameScene, SceneContext } from './scene';
import { TestScene } from './test-scene';

export function createScene(id: SceneId, context: SceneContext): GameScene {
  switch (id) {
    case 'test':
      return new TestScene(context);
    case 'scena1':
    case 'scena2':
      throw new Error(`Scena „${id}” jest w budowie.`);
  }
}
