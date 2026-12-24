/**
 * Zwalnianie zasobów karty graficznej po obiektach usuwanych ze sceny.
 */
import { Mesh, type Material, type Object3D, type Texture } from '@iwsdk/core';

/** Usuwa obiekt z rodzica i zwalnia geometrie, materiały i tekstury całego poddrzewa. */
export function disposeObject(root: Object3D): void {
  root.removeFromParent();
  root.traverse((child) => {
    if (!(child instanceof Mesh)) {
      return;
    }
    child.geometry.dispose();
    const materials: Material[] = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of materials) {
      const map = (material as Material & { map?: Texture | null }).map;
      map?.dispose();
      material.dispose();
    }
  });
}
