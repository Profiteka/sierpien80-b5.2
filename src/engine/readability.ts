/**
 * Wielkość pisma w scenie, dobrana do odległości czytania.
 *
 * Miarą jest kąt, pod jakim widać literę. W teście K0 na Quest 3 najmniejszą linią
 * czytaną wygodnie była próbka B: 5,5 cm z odległości 2,2 m. Ten sam kąt obowiązuje
 * wszystkie napisy, tablice i podpisy w scenach.
 */

/** Wysokość pisma podzielona przez odległość czytania (próbka B z testu K0). */
export const READABLE_RATIO = 0.055 / 2.2;

/** Najmniejsza wygodna wysokość pisma (m) dla tekstu czytanego z podanej odległości (m). */
export function readableSize(distanceMeters: number): number {
  return distanceMeters * READABLE_RATIO;
}
