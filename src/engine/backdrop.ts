/**
 * Domyślne tło sceny 3D: kopuła z gradientem dodawana przez zestaw na samym początku kolejki
 * rysowania. Scena, która rysuje własne niebo, chowa ją na swój czas: tło tylko zabierałoby
 * czas karcie graficznej. Brak takiego obiektu niczego nie zmienia.
 */
import { Mesh, type Object3D, type Scene } from '@iwsdk/core';

export function findBackdrop(scene: Scene): Object3D | null {
  return scene.children.find((child) => child instanceof Mesh && child.renderOrder < -1e6) ?? null;
}
