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

/** Częstotliwości odświeżania, z jakimi pracują gogle (Hz). */
const DISPLAY_RATES = [60, 72, 80, 90, 120] as const;
/**
 * Ocena częstotliwości z czasów klatek: ile klatek trzeba zmierzyć, jak daleko od długości
 * taktu może leżeć czas klatki, żeby liczyć się dla danej częstotliwości (ułamek; przy tej
 * wartości zakresy sąsiednich częstotliwości na siebie nie nachodzą), i jaki udział
 * wszystkich klatek musi mieć częstotliwość, żeby ją przyjąć.
 */
const ESTIMATE = { minFrames: 150, tolerance: 0.045, minShare: 0.1 } as const;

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

  /**
   * Częstotliwość odświeżania oceniona z czasów klatek, w Hz; 0, gdy nie da się jej ocenić.
   *
   * Gogle pokazują obraz w stałym rytmie: klatka trwa jeden takt, a spóźniona dwa albo więcej.
   * Funkcja liczy, ile klatek trwało tyle, ile takt każdej z częstotliwości, z jakimi pracują
   * gogle, i wybiera tę, do której pasuje ich najwięcej.
   */
  refreshEstimate(): number {
    if (this.frames < ESTIMATE.minFrames) {
      return 0;
    }
    const enough = this.frames * ESTIMATE.minShare;
    const matching = DISPLAY_RATES.map((rate) => this.framesNear(1000 / rate));
    let best = 0;
    for (let index = 1; index < matching.length; index += 1) {
      if (matching[index] > matching[best]) {
        best = index;
      }
    }
    if (matching[best] < enough) {
      return 0;
    }
    // Gdy spóźnia się większość klatek, najwięcej jest klatek dwutaktowych. Rozstrzyga to,
    // czy dość klatek trwało o połowę krócej.
    const doubled = DISPLAY_RATES.findIndex((rate) => rate === DISPLAY_RATES[best] * 2);
    return doubled >= 0 && matching[doubled] >= enough
      ? DISPLAY_RATES[doubled]
      : DISPLAY_RATES[best];
  }

  /** Liczba klatek, których czas leży przy podanej długości taktu (ms). */
  private framesNear(tickMs: number): number {
    const from = Math.floor((tickMs * (1 - ESTIMATE.tolerance)) / BIN_MS);
    const to = Math.min(BIN_COUNT - 1, Math.floor((tickMs * (1 + ESTIMATE.tolerance)) / BIN_MS));
    let frames = 0;
    for (let bin = from; bin <= to; bin += 1) {
      frames += this.bins[bin];
    }
    return frames;
  }
}

/** Liczba z przecinkiem dziesiętnym, jak w polskim zapisie. */
export function formatFps(value: number): string {
  return value > 0 ? value.toFixed(1).replace('.', ',') : '–';
}
