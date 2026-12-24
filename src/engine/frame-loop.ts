/**
 * Jedna pętla klatki dla całej aplikacji.
 *
 * Zestaw wywołuje systemy ECS w każdej klatce, także w sesji VR. Ten system
 * przekazuje klatkę zarejestrowanym odbiorcom, dzięki czemu logika scen nie
 * zależy od ECS i daje się przenieść do innego silnika.
 */
import { createSystem, type World } from '@iwsdk/core';

export type FrameListener = (deltaSeconds: number, timeSeconds: number) => void;

export interface FrameLoop {
  /** Dodaje odbiorcę klatki. Zwraca funkcję, która go usuwa. */
  add(listener: FrameListener): () => void;
}

class FrameLoopSystem extends createSystem() {
  readonly listeners = new Set<FrameListener>();

  override update(delta: number, time: number): void {
    for (const listener of this.listeners) {
      listener(delta, time);
    }
  }
}

export function installFrameLoop(world: World): FrameLoop {
  world.registerSystem(FrameLoopSystem);
  const system = world.getSystem(FrameLoopSystem);
  if (!system) {
    throw new Error('Nie udało się zarejestrować pętli klatki.');
  }
  return {
    add(listener) {
      system.listeners.add(listener);
      return () => system.listeners.delete(listener);
    },
  };
}
