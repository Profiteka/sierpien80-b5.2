/**
 * Napisy: panel zakotwiczony w scenie (nie przyklejony do głowy) i odtwarzanie kwestii.
 * Każda wypowiedź ma napisy (03_SCENY.md). Kwestia pokazuje się porcjami po jednym albo
 * dwóch zdaniach, w rytm nagrania; treść zostaje co do słowa.
 */
import type { SpokenLine } from '../types/content';
import type { AudioEngine, SpeechPlayback, SpeechTiming, VoiceRoute } from './audio';
import { UI_COLORS } from './palette';
import { readableSize } from './readability';
import { splitIntoCues, timeCues } from './speech-timing';
import { TextPanel, type ThroughPlane } from './text-panel';

export interface SubtitleOptions {
  /**
   * Odległość, z której napisy mają być czytelne, w metrach. Od niej zależy wielkość pisma
   * (04_WYMAGANIA_TECHNICZNE.md: wysokość liter czytelna z 1,5–2 m).
   */
  distance: number;
  /** Szerokość panelu w metrach. Domyślnie proporcjonalna do wielkości pisma. */
  width?: number;
  /** Napisy da się pokazać przez cienką przeszkodę, na przykład przez pręty (`showThrough`). */
  seeThrough?: boolean;
}

/** Napisy zostają jeszcze chwilę po końcu nagrania (s). */
const LINGER_SECONDS = 0.8;
/** Czas łagodnego pojawienia się porcji (s). */
const APPEAR_SECONDS = 0.2;
/** Jasność panelu na początku pojawiania się porcji. */
const APPEAR_FROM = 0.35;

export class Subtitles {
  private readonly panel: TextPanel;
  private readonly fontSize: number;
  private current: SpeechPlayback | null = null;
  private timing: SpeechTiming | null = null;
  private speaker = '';
  private cues: string[] = [];
  private cueStarts: number[] = [];
  private cueIndex = -1;
  private appear = 1;
  private hideTimer = 0;

  constructor(
    private readonly audio: AudioEngine,
    options: SubtitleOptions,
  ) {
    this.fontSize = readableSize(options.distance);
    this.panel = new TextPanel({
      width: options.width ?? this.fontSize * 31,
      // Miejsce na podpis mówiącego i cztery linie tekstu.
      height: this.fontSize * 8.4,
      padding: this.fontSize * 0.64,
      background: UI_COLORS.panel,
      radius: this.fontSize * 0.45,
      anchor: 'bottom',
      contentAlign: 'bottom',
      fitBackground: true,
      seeThrough: options.seeThrough ?? false,
    });
    this.panel.object.visible = false;
  }

  /** Pokazuje napisy przez przeszkodę stojącą na płaszczyźnie `plane`; `null`: zwyczajnie. */
  showThrough(plane: ThroughPlane | null): void {
    this.panel.showThrough(plane);
  }

  /** Obiekt panelu. Dolna krawędź leży w początku układu; tekst widać od strony +Z. */
  get object() {
    return this.panel.object;
  }

  /** Czy napisy są teraz na ekranie. */
  get visible(): boolean {
    return this.panel.object.visible;
  }

  /**
   * Wypowiada kwestię: odtwarza nagranie i pokazuje napisy.
   * Zwrócona obietnica spełnia się po zakończeniu kwestii. `route`: droga głosu postaci
   * (kierunek, megafon); bez niej kwestia brzmi wprost, jak głos lektora.
   */
  async say(id: string, line: SpokenLine, route: VoiceRoute | null = null): Promise<void> {
    this.stop();
    const playback = this.audio.playSpeech(id, line.tekst, route);
    this.current = playback;

    // Napisy startują razem z dźwiękiem, a nie z chwilą wywołania.
    const timing = await playback.started;
    if (this.current !== playback || !timing) {
      return;
    }
    this.speaker = line.kto.toLocaleUpperCase('pl');
    this.cues = splitIntoCues(line.tekst);
    this.cueStarts = timeCues(this.cues, timing.duration, timing.pauses);
    this.timing = timing;
    this.showCue(0);

    await playback.finished;
    if (this.current === playback) {
      this.current = null;
      this.timing = null;
      this.hideTimer = window.setTimeout(() => this.hide(), LINGER_SECONDS * 1000);
    }
  }

  /** Raz na klatkę: zmienia porcję napisów w rytm nagrania. */
  update(deltaSeconds: number): void {
    if (this.appear < 1) {
      this.appear = Math.min(1, this.appear + deltaSeconds / APPEAR_SECONDS);
      this.panel.setBrightness(APPEAR_FROM + (1 - APPEAR_FROM) * this.appear);
    }
    if (!this.timing) {
      return;
    }
    const elapsed = this.audio.now() - this.timing.startTime;
    let index = this.cueIndex;
    while (index + 1 < this.cues.length && elapsed >= this.cueStarts[index + 1]) {
      index += 1;
    }
    if (index !== this.cueIndex) {
      this.showCue(index);
    }
  }

  /** Przerywa bieżącą kwestię i chowa napisy. */
  stop(): void {
    const playback = this.current;
    this.current = null;
    this.timing = null;
    playback?.stop();
    this.hide();
  }

  dispose(): void {
    this.stop();
    this.panel.dispose();
  }

  private showCue(index: number): void {
    window.clearTimeout(this.hideTimer);
    this.cueIndex = index;
    this.panel.setBlocks([
      {
        text: this.speaker,
        size: this.fontSize * 0.6,
        weight: 700,
        color: UI_COLORS.accent,
        tracking: 0.08,
        align: 'center',
      },
      {
        text: this.cues[index],
        size: this.fontSize,
        weight: 700,
        align: 'center',
        gapBefore: this.fontSize * 0.2,
      },
    ]);
    this.appear = 0;
    this.panel.setBrightness(APPEAR_FROM);
    this.panel.object.visible = true;
  }

  private hide(): void {
    window.clearTimeout(this.hideTimer);
    this.cueIndex = -1;
    this.panel.object.visible = false;
  }
}
