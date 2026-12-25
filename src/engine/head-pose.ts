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

const right = new Vector3();

/**
 * Odczytuje położenie i poziomy kierunek kamery. Kierunek wynika z osi „w prawo” głowy,
 * która zostaje pozioma przy patrzeniu w dół i w górę, więc odczyt jest pewny także wtedy,
 * gdy gracz patrzy na hak pod kabiną albo na wysięgnik nad nią.
 */
export function readHeadPose(camera: Object3D): HeadPose {
  const position = camera.getWorldPosition(new Vector3());
  right.setFromMatrixColumn(camera.matrixWorld, 0);
  right.y = 0;
  // Głowa przechylona o 90° na bok nie wyznacza kierunku: zostaje kierunek −Z.
  const yaw = right.lengthSq() < 1e-6 ? 0 : Math.atan2(-right.z, right.x);
  return { position, yaw };
}
