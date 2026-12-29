/**
 * Tło dźwiękowe sceny 2 (03_SCENY.md: gwar tłumu, kroki, odległe głosy z megafonu bez słów
 * poza M2-01).
 *
 * Gwar i kroki to dwa nagrania odtwarzane w pętli. Odległy megafon to trzecie nagranie,
 * w którym nie da się rozróżnić słów: odzywa się co kilkadziesiąt sekund z głębi stoczni,
 * ściszone i przytłumione, i tylko w cichej chwili, gdy nikt nie mówi ani zaraz nie zacznie.
 * Gdy ktoś mówi, całe tło cichnie, żeby mowa była zrozumiała.
 * Nazwy plików i głośności podaje content/scena2-uklad.json.
 */
import type { AudioEngine } from '../../engine/audio';
import { CrowdSound, type CrowdLoops } from '../../engine/crowd-sound';
import { LAYOUT } from './layout';

const SOUND = LAYOUT.dzwieki;
const LEVEL = SOUND.glosnosc;

/** Stała czasu, z jaką tło cichnie pod mową i wraca (s). */
const DUCK_SECONDS = 0.25;
/** Stała czasu, z jaką tłum narasta po starcie sceny (s). */
const RISE_SECONDS = 1.2;
/** Odległy megafon, któremu etap odbiera głos, cichnie w tyle sekund. */
const DISTANT_FADE_SECONDS = 0.6;
/** Jak daleko w bok odchodzi w panoramie odległy megafon. */
const DISTANT_PAN = 0.6;

/** Kierunek źródła względem głowy gracza: `side` od −1 (z lewej) do 1 (z prawej). */
export type Hear = (x: number, z: number) => { side: number; behind: number };

export class GateSound {
  private readonly context: AudioContext;
  private readonly bus: GainNode;
  private readonly crowd: CrowdSound;
  private distantSource: AudioBufferSourceNode | null = null;
  private distantPan: StereoPannerNode | null = null;
  private distantLevel: GainNode | null = null;
  /** Od tylu sekund nikt nie mówi i lektor niczego nie zapowiada. */
  private quietSeconds = 0;
  private untilDistant: number;
  private distantAllowed = true;
  private distantPlayed = 0;
  private ducked = false;
  private stopped = false;

  /** `null`, gdy dźwięk nie został jeszcze uruchomiony gestem użytkownika. */
  static create(
    audio: AudioEngine,
    loops: CrowdLoops,
    distant: AudioBuffer | null,
    hear: Hear,
  ): GateSound | null {
    const synth = audio.synth();
    return synth ? new GateSound(synth.context, synth.output, loops, distant, hear) : null;
  }

  private constructor(
    context: AudioContext,
    output: AudioNode,
    loops: CrowdLoops,
    private readonly distant: AudioBuffer | null,
    private readonly hear: Hear,
  ) {
    this.context = context;
    this.bus = context.createGain();
    this.bus.gain.value = LEVEL.szyna;
    this.bus.connect(output);
    this.crowd = new CrowdSound(context, this.bus, loops, {
      murmur: LEVEL.gwar,
      steps: LEVEL.kroki,
    });
    this.untilDistant = between(SOUND.megafon_w_tle_pierwszy_po_s);
  }

  /** Tłum zaczyna być słyszalny. */
  start(): void {
    this.crowd.set(1, 1, RISE_SECONDS);
  }

  /** Ściszenie tła, gdy ktoś mówi. */
  duck(on: boolean): void {
    if (on === this.ducked || this.stopped) {
      return;
    }
    this.ducked = on;
    this.bus.gain.setTargetAtTime(
      LEVEL.szyna * (on ? LEVEL.pod_mowa : 1),
      this.context.currentTime,
      DUCK_SECONDS / 3,
    );
  }

  /**
   * Czy odległy megafon może się teraz odezwać (nie w etapie z wezwaniem M2-01). Komunikat,
   * który jeszcze trwa, cichnie: nie może nałożyć się na wezwanie.
   */
  allowDistant(on: boolean): void {
    this.distantAllowed = on;
    if (!on && this.distantSource && this.distantLevel) {
      const now = this.context.currentTime;
      this.distantLevel.gain.setTargetAtTime(0, now, DISTANT_FADE_SECONDS / 3);
      this.distantSource.stop(now + DISTANT_FADE_SECONDS);
    }
  }

  /** `quiet`: nikt teraz nie mówi i żadna kwestia nie czeka w kolejce. */
  update(deltaSeconds: number, quiet: boolean): void {
    if (this.stopped) {
      return;
    }
    this.quietSeconds = quiet ? this.quietSeconds + deltaSeconds : 0;
    if (this.distantPan) {
      const heard = this.hear(SOUND.megafon_w_tle_skad.x, SOUND.megafon_w_tle_skad.z);
      this.distantPan.pan.setTargetAtTime(heard.side * DISTANT_PAN, this.context.currentTime, 0.1);
      return;
    }
    this.untilDistant -= deltaSeconds;
    if (this.untilDistant > 0) {
      return;
    }
    if (
      !this.distantAllowed ||
      !this.distant ||
      this.quietSeconds < SOUND.megafon_w_tle_po_ciszy_s
    ) {
      // Czeka na cichą chwilę w etapie, w którym wolno mu się odezwać.
      return;
    }
    this.playDistant(this.distant);
    this.untilDistant = between(SOUND.megafon_w_tle_co_s);
  }

  /** Stan do wiersza diagnostycznego. */
  get note(): string {
    return `dźwięk: ${this.crowd.note}, odległy megafon ${this.distantPlayed} razy`;
  }

  stop(): void {
    if (this.stopped) {
      return;
    }
    this.stopped = true;
    this.crowd.stop();
    try {
      this.distantSource?.stop();
    } catch {
      // Źródło mogło już samo skończyć grać.
    }
    window.setTimeout(() => this.bus.disconnect(), 700);
  }

  /** Jeden komunikat z głębi stoczni: wąskie pasmo, cicho, z kierunku bramy. */
  private playDistant(buffer: AudioBuffer): void {
    const context = this.context;
    const source = context.createBufferSource();
    source.buffer = buffer;
    const [lowCut, highCut] = SOUND.megafon_w_tle_pasmo_hz;
    const low = context.createBiquadFilter();
    low.type = 'highpass';
    low.frequency.value = lowCut;
    const high = context.createBiquadFilter();
    high.type = 'lowpass';
    high.frequency.value = highCut;
    const level = context.createGain();
    level.gain.value = LEVEL.megafon_w_tle;
    const pan = context.createStereoPanner();
    source.connect(low).connect(high).connect(level).connect(pan).connect(this.bus);
    source.onended = () => {
      pan.disconnect();
      if (this.distantSource === source) {
        this.distantSource = null;
        this.distantPan = null;
        this.distantLevel = null;
      }
    };
    source.start();
    this.distantSource = source;
    this.distantPan = pan;
    this.distantLevel = level;
    this.distantPlayed += 1;
  }
}

/** Liczba losowa z przedziału [od, do]. */
function between(range: readonly number[]): number {
  const [from, to] = range;
  return from + (to - from) * Math.random();
}
