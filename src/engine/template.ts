/**
 * Teksty z content/*.json z miejscami na wartości, na przykład „Sprawdzone: {ile} z 3”.
 */

/** Wstawia wartości w miejsca oznaczone klamrami. Brakująca wartość daje pusty napis. */
export function fill(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
}
