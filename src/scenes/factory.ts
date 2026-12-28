/**
 * Tworzenie scen po identyfikatorze.
 */
import type { SceneId } from '../params';
import { Scene1 } from './scena1/scene1';
import { Scene2 } from './scena2/scene2';
import type { GameScene, SceneContext } from './scene';
import { TestScene } from './test-scene';

export function createScene(id: SceneId, context: SceneContext): GameScene {
  switch (id) {
    case 'test':
      return new TestScene(context);
    case 'scena1':
      return new Scene1(context);
    case 'scena2':
      return new Scene2(context);
  }
}
