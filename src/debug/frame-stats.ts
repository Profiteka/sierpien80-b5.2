/**
 * Statystyka klatek: średnia liczba klatek na sekundę i „1% najgorszych”.
 *
 * Czasy klatek trafiają do histogramu o stałej pamięci, więc pomiar całej sceny
 * nie rośnie z jej długością i sam nie obciąża klatki.
 */

/** Szerokość przedziału histogramu w milisekundach. */
const BIN_MS = 0.25;
/** Klatki dłuższe niż ten czas trafiają do ostatniego przedziału. */
const MAX_MS = 250;
const BIN_COUNT = Math.ceil(MAX_MS / BIN_MS) + 1;

export interface FrameSummary {
  /** Liczba zmierzonych klatek. */
  frames: number;
  /** Średnia liczba klatek na sekundę. */
  averageFps: number;
  /** Liczba klatek na sekundę wyliczona ze średniego czasu 1% najdłuższych klatek. */
  onePercentLowFps: number;
}

export class FrameStats {
  private readonly bins = new Uint32Array(BIN_COUNT);
  private frames = 0;
  private totalMs = 0;

  reset(): void {
    this.bins.fill(0);
    this.frames = 0;
    this.totalMs = 0;
  }

  /** Dodaje czas jednej klatki w milisekundach. */
  add(frameMs: number): void {
    if (!(frameMs > 0)) {
      return;
    }
    const bin = Math.min(BIN_COUNT - 1, Math.floor(frameMs / BIN_MS));
    this.bins[bin] += 1;
    this.frames += 1;
    this.totalMs += frameMs;
  }

  summary(): FrameSummary {
    if (this.frames === 0) {
      return { frames: 0, averageFps: 0, onePercentLowFps: 0 };
    }
    // Średni czas 1% najdłuższych klatek: idziemy histogramem od najdłuższych.
    const worstCount = Math.max(1, Math.round(this.frames * 0.01));
    let remaining = worstCount;
    let worstMs = 0;
    for (let bin = BIN_COUNT - 1; bin >= 0 && remaining > 0; bin -= 1) {
      const taken = Math.min(remaining, this.bins[bin]);
      worstMs += taken * (bin + 0.5) * BIN_MS;
      remaining -= taken;
    }
    return {
      frames: this.frames,
      averageFps: 1000 / (this.totalMs / this.frames),
      onePercentLowFps: 1000 / (worstMs / worstCount),
    };
  }
}

/** Liczba z przecinkiem dziesiętnym, jak w polskim zapisie. */
export function formatFps(value: number): string {
  return value > 0 ? value.toFixed(1).replace('.', ',') : '–';
}
