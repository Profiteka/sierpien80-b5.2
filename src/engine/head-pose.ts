/**
 * Położenie głowy gracza w układzie świata. Sceny ustawiają się względem niego,
 * żeby dźwignie, tablice i panele były w zasięgu niezależnie od tego, gdzie w pokoju
 * siedzi albo stoi gracz.
 */
import { Vector3, type Object3D } from '@iwsdk/core';

export interface HeadPose {
  /** Położenie oczu w metrach. Y to wysokość nad podłogą. */
  readonly position: Vector3;
  /** Kierunek patrzenia w poziomie: kąt obrotu wokół osi Y w radianach. */
  readonly yaw: number;
}

const forward = new Vector3();

/** Odczytuje położenie i poziomy kierunek kamery. */
export function readHeadPose(camera: Object3D): HeadPose {
  const position = camera.getWorldPosition(new Vector3());
  camera.getWorldDirection(forward);
  forward.y = 0;
  // Głowa skierowana pionowo w dół albo w górę nie wyznacza kierunku: zostaje kierunek −Z.
  const yaw = forward.lengthSq() < 1e-6 ? 0 : Math.atan2(-forward.x, -forward.z);
  return { position, yaw };
}
