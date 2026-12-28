/**
 * Dźwięk tłumu z dwóch nagrań odtwarzanych w pętli: gwar i kroki. Każde ma własną głośność,
 * a oba wspólny kierunek. Scena 1 słyszy tak ludzi na placu i pochód, scena 2 tłum pod bramą.
 *
 * Każde nagranie gra w kilku warstwach: to samo nagranie, w nieco innym tempie i od innego
 * miejsca. Z kilku osób robi się wtedy wiele, a pętla nie powtarza się słyszalnie. Nagranie
 * kroków ma na pierwszym planie pojedyncze, ostre stuknięcia; przed odtworzeniem ich szczyty
 * są łagodnie ścinane, żeby zostało szuranie wielu stóp, a nie stukanie jednej pary butów.
 */

/** Nagrania tłumu jako pętle bez szwu. `null`: nagrania nie udało się pobrać. */
export interface CrowdLoops {
  murmur: AudioBuffer | null;
  steps: AudioBuffer | null;
}

type Part = keyof CrowdLoops;

/** Zmiana głośności mniejsza od tej wartości nie jest wysyłana do karty dźwiękowej. */
const LEVEL_STEP = 0.02;
/** Tempo odtwarzania kolejnych warstw każdego nagrania (1 = bez zmiany). */
const LAYERS: Readonly<Record<Part, readonly number[]>> = {
  murmur: [1, 0.94],
  steps: [1, 0.93, 1.08, 0.87, 1.15],
};
/**
 * Kroki: próg, do którego ścinane są szczyty (część pełnej skali, ok. −31 dB), i wzmocnienie,
 * które wyrównuje głośność po ścięciu. Wartości z pomiaru nagrania: docs/TESTY.md, cykl 6.
 */
const STEPS_CEILING = 0.028;
const STEPS_MAKEUP = 1.19;

export class CrowdSound {
  private readonly panner: StereoPannerNode;
  private readonly gains: Record<Part, GainNode>;
  private readonly sources: AudioBufferSourceNode[] = [];
  private readonly levels: Record<Part, number> = { murmur: 0, steps: 0 };
  /** Ile nagrań udało się uruchomić (do wiersza diagnostycznego). */
  private loaded = 0;
  private pan = 0;
  private stopped = false;

  /**
   * `output`: dokąd trafia dźwięk tłumu. `full`: wzmocnienie każdego nagrania przy pełnej
   * głośności (poziom 1 w `set`).
   */
  constructor(
    private readonly context: AudioContext,
    output: AudioNode,
    loops: CrowdLoops,
    private readonly full: Readonly<Record<Part, number>>,
  ) {
    this.panner = context.createStereoPanner();
    this.panner.connect(output);
    this.gains = {
      murmur: this.start('murmur', loops.murmur),
      steps: this.start(
        'steps',
        loops.steps ? softLimit(context, loops.steps, STEPS_CEILING) : null,
        STEPS_MAKEUP,
      ),
    };
  }

  /**
   * Głośność gwaru i kroków, od 0 do 1 pełnej głośności. Tłum dochodzi do niej łagodnie,
   * ze stałą czasu `seconds`.
   */
  set(murmur: number, steps: number, seconds = 0.6): void {
    this.setPart('murmur', murmur, seconds);
    this.setPart('steps', steps, seconds);
  }

  /** Kierunek tłumu w panoramie: od −1 (z lewej) przez 0 (dookoła) do 1 (z prawej). */
  aim(pan: number): void {
    const next = Math.min(1, Math.max(-1, pan));
    if (this.stopped || Math.abs(next - this.pan) < LEVEL_STEP) {
      return;
    }
    this.pan = next;
    this.panner.pan.setTargetAtTime(next, this.context.currentTime, 0.1);
  }

  /** Stan do wiersza diagnostycznego: ile nagrań gra i z jaką głośnością (0–1). */
  get note(): string {
    const level = (part: Part): string => this.levels[part].toFixed(2).replace('.', ',');
    return `nagrania tłumu ${this.loaded} z 2, gwar ${level('murmur')}, kroki ${level('steps')}`;
  }

  /** Wycisza i zatrzymuje pętle; po tym obiekt jest do wyrzucenia. */
  stop(): void {
    if (this.stopped) {
      return;
    }
    this.stopped = true;
    const now = this.context.currentTime;
    for (const gain of Object.values(this.gains)) {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0, now, 0.05);
    }
    for (const source of this.sources) {
      source.stop(now + 0.4);
    }
    window.setTimeout(() => this.panner.disconnect(), 600);
  }

  private setPart(part: Part, level: number, seconds: number): void {
    const next = Math.min(1, Math.max(0, level));
    const current = this.levels[part];
    // Pełne wyciszenie przechodzi zawsze, żeby tłum nie szumiał po końcu etapu.
    if (this.stopped || (Math.abs(next - current) < LEVEL_STEP && !(next === 0 && current !== 0))) {
      return;
    }
    this.levels[part] = next;
    this.gains[part].gain.setTargetAtTime(
      next * this.full[part],
      this.context.currentTime,
      Math.max(0.01, seconds),
    );
  }

  /**
   * Puszcza nagranie w pętli, w kilku warstwach, na razie bezgłośnie; zwraca regulator jego
   * głośności. `makeup`: stałe wzmocnienie nagrania.
   */
  private start(part: Part, buffer: AudioBuffer | null, makeup = 1): GainNode {
    const gain = this.context.createGain();
    gain.gain.value = 0;
    gain.connect(this.panner);
    if (buffer) {
      const rates = LAYERS[part];
      // Warstwy nie są ze sobą zgrane, więc ich moce się dodają: razem brzmią tak głośno
      // jak jedno nagranie.
      const trim = this.context.createGain();
      trim.gain.value = makeup / Math.sqrt(rates.length);
      trim.connect(gain);
      for (const rate of rates) {
        const source = this.context.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.playbackRate.value = rate;
        source.connect(trim);
        // Losowy punkt startu: warstwy się rozmijają, a dwa podejścia do sceny nie zaczynają
        // się tym samym dźwiękiem.
        source.start(0, Math.random() * buffer.duration);
        this.sources.push(source);
      }
      this.loaded += 1;
    }
    return gain;
  }
}

/** Kopia nagrania ze szczytami łagodnie ściętymi do `ceiling` (część pełnej skali). */
function softLimit(context: BaseAudioContext, buffer: AudioBuffer, ceiling: number): AudioBuffer {
  const limited = context.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const from = buffer.getChannelData(channel);
    const to = limited.getChannelData(channel);
    for (let index = 0; index < from.length; index += 1) {
      to[index] = ceiling * Math.tanh(from[index] / ceiling);
    }
  }
  return limited;
}
