/**
 * Lektor sceny: kolejka kwestii, przerw i działań wykonywanych jedno po drugim.
 * Kwestie nie nakładają się na siebie, a każda ma napisy (03_SCENY.md).
 */
import type { SpokenLine } from '../types/content';
import type { AudioEngine, VoiceRoute } from './audio';
import type { Subtitles } from './subtitles';

/** Krok kolejki: kwestia, cisza o podanej długości albo działanie sceny (na przykład syrena). */
export type NarrationStep =
  | { line: string }
  | { wait: number }
  | { run: () => Promise<void> | void };

/** Oddech między dwiema kwestiami idącymi jedna po drugiej (s). */
const LINE_GAP_SECONDS = 0.5;

export class Narration {
  private readonly queue: NarrationStep[] = [];
  private readonly spoken = new Set<string>();
  private running = false;
  /** Rośnie przy każdym przerwaniu; unieważnia kroki, które jeszcze czekają. */
  private token = 0;
  private currentLine: string | null = null;
  private stopWaiting: (() => void) | null = null;

  constructor(
    private readonly audio: AudioEngine,
    private readonly subtitles: Subtitles,
    private readonly lines: Readonly<Record<string, SpokenLine>>,
    /** Wywoływane po każdej kwestii wypowiedzianej do końca. */
    private readonly onLineEnd: (id: string) => void,
    /**
     * Wywoływane tuż przed każdą kwestią: scena ustawia wtedy napisy przy mówiącym i podaje
     * drogę jego głosu. Bez tej funkcji albo z wynikiem `null` kwestia brzmi wprost.
     */
    private readonly onLineStart?: (id: string) => VoiceRoute | null,
  ) {}

  /** Czy lektor mówi albo ma jeszcze coś w kolejce. */
  get busy(): boolean {
    return this.running || this.queue.length > 0;
  }

  /** Identyfikator kwestii wypowiadanej w tej chwili albo `null`. */
  get speaking(): string | null {
    return this.currentLine;
  }

  /** Czy kwestia została już wypowiedziana do końca. */
  hasSpoken(id: string): boolean {
    return this.spoken.has(id);
  }

  /** Dopisuje kroki na koniec kolejki. */
  add(...steps: NarrationStep[]): void {
    this.queue.push(...steps);
    void this.run();
  }

  /** Usuwa z kolejki kroki, które jeszcze się nie zaczęły. Bieżąca kwestia brzmi do końca. */
  dropWaiting(): void {
    this.queue.length = 0;
  }

  /**
   * Usuwa z kolejki jedną kwestię, która jeszcze się nie zaczęła, na przykład polecenie,
   * które gracz zdążył już wykonać. Kwestia, która właśnie brzmi, brzmi do końca.
   */
  drop(id: string | undefined): void {
    for (let index = this.queue.length - 1; index >= 0; index -= 1) {
      const step = this.queue[index];
      if (step && 'line' in step && step.line === id) {
        this.queue.splice(index, 1);
      }
    }
  }

  /** Przerywa bieżącą kwestię i czyści kolejkę. */
  stop(): void {
    this.token += 1;
    this.queue.length = 0;
    this.running = false;
    this.currentLine = null;
    this.stopWaiting?.();
    this.stopWaiting = null;
    this.subtitles.stop();
  }

  update(deltaSeconds: number): void {
    this.subtitles.update(deltaSeconds);
  }

  private async run(): Promise<void> {
    if (this.running) {
      return;
    }
    this.running = true;
    const token = this.token;
    while (token === this.token) {
      const step = this.queue.shift();
      if (!step) {
        break;
      }
      if ('line' in step) {
        const line = this.lines[step.line];
        if (!line) {
          continue;
        }
        this.currentLine = step.line;
        await this.subtitles.say(step.line, line, this.onLineStart?.(step.line) ?? null);
        if (token !== this.token) {
          return;
        }
        this.currentLine = null;
        this.spoken.add(step.line);
        this.onLineEnd(step.line);
        await this.wait(LINE_GAP_SECONDS);
      } else if ('wait' in step) {
        await this.wait(step.wait);
      } else {
        await step.run();
      }
    }
    if (token === this.token) {
      this.running = false;
    }
  }

  /** Cisza odmierzana zegarem dźwięku: czeka razem z nim, gdy gogle są zdjęte. */
  private async wait(seconds: number): Promise<void> {
    const silence = this.audio.pause(seconds);
    this.stopWaiting = silence.stop;
    await silence.finished;
    this.stopWaiting = null;
  }
}
