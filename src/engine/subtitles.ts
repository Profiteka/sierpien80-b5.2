/**
 * Napisy: panel zakotwiczony w scenie (nie przyklejony do głowy) i odtwarzanie kwestii.
 * Każda wypowiedź ma napisy (03_SCENY.md).
 */
import { FALLBACK_CHARS_PER_SECOND } from '../config';
import type { SpokenLine } from '../types/content';
import type { AudioEngine, Playback } from './audio';
import { UI_COLORS } from './palette';
import { TextPanel } from './text-panel';

/** Wysokość pisma napisów w metrach, dobrana do czytania z 1,5–2 m. */
export const SUBTITLE_FONT_SIZE = 0.055;
const SUBTITLE_WIDTH = 1.7;
/** Miejsce na podpis mówiącego i cztery linie tekstu. */
const SUBTITLE_HEIGHT = 0.46;
/** Napisy zostają jeszcze chwilę po końcu nagrania (s). */
const LINGER_SECONDS = 0.5;

export class Subtitles {
  private readonly panel = new TextPanel({
    width: SUBTITLE_WIDTH,
    height: SUBTITLE_HEIGHT,
    padding: 0.035,
    background: UI_COLORS.panel,
    radius: 0.025,
    anchor: 'bottom',
    contentAlign: 'bottom',
    fitBackground: true,
  });
  private current: Playback | null = null;
  private hideTimer = 0;

  constructor(private readonly audio: AudioEngine) {
    this.panel.object.visible = false;
  }

  /** Obiekt panelu. Dolna krawędź leży w początku układu; tekst widać od strony +Z. */
  get object() {
    return this.panel.object;
  }

  /**
   * Wypowiada kwestię: pokazuje napisy i odtwarza nagranie.
   * Zwrócona obietnica spełnia się po zakończeniu kwestii.
   */
  async say(id: string, line: SpokenLine): Promise<void> {
    this.stop();
    this.show(line);
    const playback = this.audio.playSpeech(id, line.tekst.length / FALLBACK_CHARS_PER_SECOND);
    this.current = playback;
    await playback.finished;
    if (this.current === playback) {
      this.current = null;
      this.hideTimer = window.setTimeout(() => this.hide(), LINGER_SECONDS * 1000);
    }
  }

  /** Przerywa bieżącą kwestię i chowa napisy. */
  stop(): void {
    const playback = this.current;
    this.current = null;
    playback?.stop();
    this.hide();
  }

  dispose(): void {
    this.stop();
    this.panel.dispose();
  }

  private show(line: SpokenLine): void {
    window.clearTimeout(this.hideTimer);
    this.panel.setBlocks([
      {
        text: line.kto.toLocaleUpperCase('pl'),
        size: SUBTITLE_FONT_SIZE * 0.6,
        weight: 700,
        color: UI_COLORS.accent,
        tracking: 0.08,
        align: 'center',
      },
      {
        text: line.tekst,
        size: SUBTITLE_FONT_SIZE,
        weight: 700,
        align: 'center',
        gapBefore: SUBTITLE_FONT_SIZE * 0.2,
      },
    ]);
    this.panel.object.visible = true;
  }

  private hide(): void {
    window.clearTimeout(this.hideTimer);
    this.panel.object.visible = false;
  }
}
