/**
 * Powtarzalny generator liczb z zakresu 0–1. To samo ziarno daje zawsze ten sam ciąg, więc
 * elementy rozstawiane losowo (zabudowa w oddali, ludzie) wyglądają przy każdym uruchomieniu
 * tak samo.
 */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
