/**
 * Tło dźwiękowe sceny 1, w całości syntetyzowane w przeglądarce (05_PROTOKOL_PRACY.md:
 * dźwięk syntetyzowany w przeglądarce nie zużywa limitu zasobów):
 *
 * - odgłosy pracy stoczni: szum maszyn, uderzenia młotów o blachę, serie nitownicy, szlifierka;
 *   w etapie S1-3 cichną,
 * - odległy głos z głośników bez słów (03_SCENY.md dopuszcza go w etapie S1-3): bełkot
 *   o melodii mowy, przepuszczony przez wąskie pasmo megafonu i echo. Nie zawiera żadnego
 *   słowa ani nagrania,
 * - kroki i gwar idącego tłumu w etapie S1-4,
 * - cichy szum wiatru na wysokości kabiny, żeby cisza po ustaniu pracy nie była martwa,
 * - odgłos osadzenia sekcji na podporach.
 *
 * Źródła mają kierunek w układzie stoczni. Scena podaje, z której strony głowy gracza
 * leży dany kierunek, więc odgłosy zostają na swoich miejscach, gdy żuraw się obraca.
 */
import type { AudioEngine, SynthOutput } from '../../engine/audio';
import { seededRandom } from '../../engine/random';
import { DEGREES } from './layout';

/** Skąd słychać dany kierunek stoczni: `side` od −1 (lewa) do 1 (prawa), `behind` od 0 do 1. */
export type Listen = (bearing: number) => { side: number; behind: number };

/** Miejsca pracy: kierunek w stopniach od bramy i głośność zależna od odległości. */
const WORK_PLACES = [
  { bearing: -72, level: 0.9 },
  { bearing: -52, level: 1 },
  { bearing: -34, level: 0.7 },
  { bearing: 48, level: 0.8 },
  { bearing: 66, level: 1 },
  { bearing: 84, level: 0.8 },
  { bearing: 112, level: 0.5 },
  { bearing: -120, level: 0.45 },
  { bearing: 168, level: 0.4 },
] as const;

/** Średni odstęp między zdarzeniami pracy przy pełnym natężeniu (s). */
const EVENT_GAP = 1.15;
/** Poniżej tego natężenia zdarzenia pracy już nie padają. */
const WORK_SILENCE = 0.06;
/**
 * Głośności składników przed szyną efektów. Dobrane pomiarem: tło jest o kilkanaście
 * decybeli cichsze od mowy lektora, a jego główna część leży powyżej 250 Hz, bo niższych
 * tonów małe głośniki gogli prawie nie oddają.
 */
const LEVEL = {
  bed: 0.4,
  hum: 0.035,
  wind: 0.045,
  blow: 0.42,
  rivet: 0.26,
  grinder: 0.13,
  voice: 0.27,
  steps: 0.7,
  murmur: 0.3,
  landing: 0.55,
} as const;
/** Głośność całego tła względem pozostałych efektów (syrena, potwierdzenia). */
const BUS_LEVEL = 1.4;
/** Gdy mówi lektor, tło jest ściszone do tej części głośności, a zmiana trwa tyle sekund. */
const DUCK = { level: 0.55, seconds: 0.25 } as const;
/** Głośniki stoją przy bramie: kierunek 0° w układzie stoczni. Pochód idzie w tę samą stronę. */
const GATE_BEARING = 0;
/** Długości pętli kroków i gwaru (s): różne, żeby złożenie nie powtarzało się słyszalnie. */
const STEPS_SECONDS = 4.3;
const MURMUR_SECONDS = 5.9;

export class Soundscape {
  private readonly synth: SynthOutput | null;
  private readonly random = seededRandom(801408);
  private readonly noise: AudioBuffer | null = null;
  /** Wspólne wyjście tła: tu ścisza się je, gdy mówi lektor. */
  private readonly bus: GainNode | null = null;
  private readonly workBus: GainNode | null = null;
  private readonly marchGain: GainNode | null = null;
  private readonly marchPan: StereoPannerNode | null = null;
  private readonly voiceChain: { input: GainNode; pan: StereoPannerNode } | null = null;
  private readonly sources: AudioScheduledSourceNode[] = [];

  private work = 0;
  private workTarget = 0;
  private workRate = 0;
  private nextEvent = 0.6;
  private marchLevel = 0;
  private speaking = false;
  private nextPhrase = 0;
  private ducked = false;
  private stopped = false;

  constructor(
    audio: AudioEngine,
    private readonly listen: Listen,
  ) {
    this.synth = audio.synth();
    const synth = this.synth;
    if (!synth) {
      return;
    }
    const { context } = synth;
    this.noise = noiseBuffer(context, 2.7);
    const output = context.createGain();
    output.gain.value = BUS_LEVEL;
    output.connect(synth.output);
    this.bus = output;

    // Praca stoczni: szum maszyn i buczenie; zdarzenia (młoty, nitownica) dochodzą osobno.
    this.workBus = context.createGain();
    this.workBus.gain.value = 0;
    this.workBus.connect(output);
    const rumble = this.loop(this.noise);
    const rumbleFilter = context.createBiquadFilter();
    rumbleFilter.type = 'bandpass';
    rumbleFilter.frequency.value = 330;
    rumbleFilter.Q.value = 0.7;
    const rumbleGain = context.createGain();
    rumbleGain.gain.value = LEVEL.bed;
    rumble.connect(rumbleFilter).connect(rumbleGain).connect(this.workBus);
    const hiss = this.loop(this.noise, 1.31);
    const hissFilter = context.createBiquadFilter();
    hissFilter.type = 'bandpass';
    hissFilter.frequency.value = 950;
    hissFilter.Q.value = 0.5;
    const hissGain = context.createGain();
    hissGain.gain.value = LEVEL.bed * 0.16;
    hiss.connect(hissFilter).connect(hissGain).connect(this.workBus);
    const humGain = context.createGain();
    humGain.gain.value = LEVEL.hum;
    humGain.connect(this.workBus);
    for (const frequency of [98.6, 147.3, 197.1]) {
      const oscillator = context.createOscillator();
      oscillator.type = 'triangle';
      oscillator.frequency.value = frequency;
      oscillator.connect(humGain);
      oscillator.start();
      this.sources.push(oscillator);
    }

    // Wiatr: cichy szum o wolno zmieniającej się barwie, obecny przez całą scenę.
    const wind = this.loop(this.noise, 0.77);
    const windFilter = context.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 420;
    windFilter.Q.value = 0.35;
    const windGain = context.createGain();
    windGain.gain.value = LEVEL.wind;
    wind.connect(windFilter).connect(windGain).connect(output);
    const gust = context.createOscillator();
    gust.frequency.value = 0.07;
    const gustDepth = context.createGain();
    gustDepth.gain.value = 170;
    gust.connect(gustDepth).connect(windFilter.frequency);
    gust.start();
    this.sources.push(gust);

    // Pochód: dwie pętle (kroki i gwar) z jednym regulatorem głośności i kierunkiem.
    this.marchGain = context.createGain();
    this.marchGain.gain.value = 0;
    this.marchPan = context.createStereoPanner();
    this.marchGain.connect(this.marchPan).connect(output);
    const steps = this.loop(stepsBuffer(context, STEPS_SECONDS));
    const stepsGain = context.createGain();
    stepsGain.gain.value = LEVEL.steps;
    steps.connect(stepsGain).connect(this.marchGain);
    const murmur = this.loop(murmurBuffer(context, MURMUR_SECONDS));
    const murmurGain = context.createGain();
    murmurGain.gain.value = LEVEL.murmur;
    murmur.connect(murmurGain).connect(this.marchGain);

    // Głos z głośników: wąskie pasmo megafonu, lekkie przesterowanie i echo placu.
    const input = context.createGain();
    const high = context.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 430;
    const low = context.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 1900;
    const drive = context.createWaveShaper();
    drive.curve = softClip();
    const echo = context.createDelay(1);
    echo.delayTime.value = 0.34;
    const feedback = context.createGain();
    feedback.gain.value = 0.38;
    const echoTone = context.createBiquadFilter();
    echoTone.type = 'lowpass';
    echoTone.frequency.value = 1200;
    const level = context.createGain();
    level.gain.value = LEVEL.voice;
    const pan = context.createStereoPanner();
    input.connect(high).connect(low).connect(drive).connect(level);
    drive.connect(echo);
    echo.connect(echoTone).connect(feedback).connect(echo);
    echoTone.connect(level);
    level.connect(pan).connect(output);
    this.voiceChain = { input, pan };
  }

  /** Natężenie odgłosów pracy (0–1), do którego tło dochodzi w podanym czasie. */
  setWork(level: number, seconds: number): void {
    this.workTarget = level;
    this.workRate = seconds > 0 ? Math.abs(level - this.work) / seconds : Infinity;
    if (seconds <= 0) {
      this.work = level;
      this.applyWork(0.05);
    }
  }

  /** Włącza albo wyłącza odległy głos z głośników. */
  setLoudspeaker(on: boolean): void {
    this.speaking = on;
    this.nextPhrase = on ? 0.4 : 0;
  }

  /** Ścisza tło, gdy mówi lektor, i przywraca je, gdy lektor milknie. */
  duck(on: boolean): void {
    if (on === this.ducked) {
      return;
    }
    this.ducked = on;
    if (this.synth && this.bus) {
      this.bus.gain.setTargetAtTime(
        BUS_LEVEL * (on ? DUCK.level : 1),
        this.synth.context.currentTime,
        DUCK.seconds / 3,
      );
    }
  }

  /** Głośność kroków i gwaru pochodu (0–1). */
  setMarch(level: number): void {
    const next = Math.min(1, Math.max(0, level));
    if (Math.abs(next - this.marchLevel) < 0.02 && !(next === 0 && this.marchLevel !== 0)) {
      return;
    }
    this.marchLevel = next;
    if (this.synth && this.marchGain) {
      this.marchGain.gain.setTargetAtTime(next, this.synth.context.currentTime, 0.6);
    }
  }

  /** Sekcja siadła na podporach: głuche uderzenie, krótki dźwięk stali i dwa tony potwierdzenia. */
  landed(): void {
    const synth = this.synth;
    if (!synth) {
      return;
    }
    const { context, output } = synth;
    const now = context.currentTime;
    const thump = context.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(92, now);
    thump.frequency.exponentialRampToValueAtTime(41, now + 0.32);
    const thumpGain = envelope(context, now, 0.008, 0.42, LEVEL.landing);
    thump.connect(thumpGain).connect(output);
    thump.start(now);
    thump.stop(now + 0.5);
    this.blow(now + 0.02, 310, 1.5, 0.5, 0, output);
    [523.25, 783.99].forEach((frequency, index) => {
      const start = now + 0.34 + index * 0.17;
      const tone = context.createOscillator();
      tone.type = 'sine';
      tone.frequency.value = frequency;
      const toneGain = envelope(context, start, 0.02, 0.8, LEVEL.landing);
      tone.connect(toneGain).connect(output);
      tone.start(start);
      tone.stop(start + 0.9);
    });
  }

  update(deltaSeconds: number): void {
    const synth = this.synth;
    if (!synth || this.stopped) {
      return;
    }
    if (this.work !== this.workTarget) {
      const step = this.workRate * deltaSeconds;
      this.work =
        this.work < this.workTarget
          ? Math.min(this.workTarget, this.work + step)
          : Math.max(this.workTarget, this.work - step);
      this.applyWork(0.15);
    }
    if (this.work > WORK_SILENCE) {
      this.nextEvent -= deltaSeconds * this.work;
      if (this.nextEvent <= 0) {
        this.nextEvent = EVENT_GAP * (0.35 + this.random() * 1.3);
        this.workEvent();
      }
    }
    if (this.speaking) {
      this.nextPhrase -= deltaSeconds;
      if (this.nextPhrase <= 0) {
        this.nextPhrase = this.phrase();
      }
    }
    // Pochód i głośniki są w stronie bramy; kierunek względem głowy zmienia się z obrotem żurawia.
    const gate = this.listen(GATE_BEARING * DEGREES);
    const now = synth.context.currentTime;
    this.marchPan?.pan.setTargetAtTime(gate.side * 0.6, now, 0.1);
    this.voiceChain?.pan.pan.setTargetAtTime(gate.side * 0.75, now, 0.1);
  }

  /** Zatrzymuje wszystkie źródła; po tym obiekt jest do wyrzucenia. */
  stop(): void {
    if (this.stopped) {
      return;
    }
    this.stopped = true;
    const synth = this.synth;
    if (!synth) {
      return;
    }
    const now = synth.context.currentTime;
    for (const node of [this.bus, this.workBus, this.marchGain, this.voiceChain?.input]) {
      node?.gain.cancelScheduledValues(now);
      node?.gain.setTargetAtTime(0, now, 0.05);
    }
    for (const source of this.sources) {
      try {
        source.stop(now + 0.4);
      } catch {
        // Źródło już się zakończyło.
      }
    }
    window.setTimeout(() => this.bus?.disconnect(), 600);
  }

  // ── Składniki ────────────────────────────────────────────────────────────────────────

  private applyWork(timeConstant: number): void {
    if (this.synth && this.workBus) {
      this.workBus.gain.setTargetAtTime(this.work, this.synth.context.currentTime, timeConstant);
    }
  }

  /** Pętla z bufora, grająca do końca sceny. `rate` zmienia barwę tego samego szumu. */
  private loop(buffer: AudioBuffer, rate = 1): AudioBufferSourceNode {
    const source = this.synth!.context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.playbackRate.value = rate;
    source.start(0, this.random() * buffer.duration);
    this.sources.push(source);
    return source;
  }

  /** Jedno zdarzenie pracy z losowego miejsca: seria uderzeń, nitownica albo szlifierka. */
  private workEvent(): void {
    const synth = this.synth;
    if (!synth) {
      return;
    }
    const { random } = this;
    const place = WORK_PLACES[Math.floor(random() * WORK_PLACES.length)];
    const heard = this.listen(place.bearing * DEGREES);
    const level = place.level * (0.55 + random() * 0.45) * (1 - 0.35 * heard.behind);
    const pan = heard.side * 0.85;
    const now = synth.context.currentTime + 0.02;
    const kind = random();
    if (kind < 0.58) {
      const blows = 1 + Math.floor(random() * 4);
      const pitch = 380 + random() * 520;
      const gap = 0.32 + random() * 0.3;
      for (let index = 0; index < blows; index += 1) {
        this.blow(
          now + index * gap,
          pitch * (0.97 + random() * 0.06),
          level,
          0.75,
          pan,
          this.workBus ?? synth.output,
        );
      }
    } else if (kind < 0.84) {
      this.rivet(now, 0.7 + random() * 1.3, 17 + random() * 8, level, pan);
    } else {
      this.grinder(now, 1.2 + random() * 2, level, pan);
    }
  }

  /**
   * Uderzenie stali o stal: kilka niestrojących tonów i krótki trzask. `ring` (0–1) wydłuża
   * wybrzmienie, `target` to miejsce, do którego trafia dźwięk.
   */
  private blow(
    at: number,
    pitch: number,
    level: number,
    ring: number,
    pan: number,
    target: AudioNode,
  ): void {
    const synth = this.synth;
    if (!synth || !this.noise) {
      return;
    }
    const { context } = synth;
    const out = context.createStereoPanner();
    out.pan.value = pan;
    out.connect(target);
    const decay = 0.16 + ring * 0.42;
    [1, 2.76, 5.4, 8.93].forEach((ratio, index) => {
      const tone = context.createOscillator();
      tone.type = 'sine';
      tone.frequency.value = pitch * ratio;
      const gain = envelope(
        context,
        at,
        0.003,
        decay / (1 + index * 0.7),
        (LEVEL.blow * level) / (1 + index),
      );
      tone.connect(gain).connect(out);
      tone.start(at);
      tone.stop(at + decay + 0.1);
    });
    const click = context.createBufferSource();
    click.buffer = this.noise;
    const clickFilter = context.createBiquadFilter();
    clickFilter.type = 'bandpass';
    clickFilter.frequency.value = 2400;
    clickFilter.Q.value = 0.8;
    const clickGain = envelope(context, at, 0.002, 0.05, LEVEL.blow * level * 0.9);
    click.connect(clickFilter).connect(clickGain).connect(out);
    click.start(at, this.random() * 2);
    click.stop(at + 0.09);
    click.onended = () => out.disconnect();
  }

  /** Seria nitownicy: szybkie, równe uderzenia przez sekundę albo dwie. */
  private rivet(at: number, seconds: number, rate: number, level: number, pan: number): void {
    const synth = this.synth;
    if (!synth || !this.noise || !this.workBus) {
      return;
    }
    const { context } = synth;
    const source = context.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1500 + this.random() * 900;
    filter.Q.value = 1.4;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, at);
    const peak = LEVEL.rivet * level;
    const count = Math.floor(seconds * rate);
    for (let index = 0; index < count; index += 1) {
      const hit = at + index / rate;
      gain.gain.setValueAtTime(peak, hit);
      gain.gain.exponentialRampToValueAtTime(peak * 0.04, hit + 0.6 / rate);
    }
    gain.gain.setValueAtTime(0, at + count / rate);
    const out = context.createStereoPanner();
    out.pan.value = pan;
    source.connect(filter).connect(gain).connect(out).connect(this.workBus);
    source.start(at, this.random() * 2);
    source.stop(at + count / rate + 0.05);
    source.onended = () => out.disconnect();
  }

  /** Szlifierka: wysoki, wąski szum, który narasta, trwa i gaśnie. */
  private grinder(at: number, seconds: number, level: number, pan: number): void {
    const synth = this.synth;
    if (!synth || !this.noise || !this.workBus) {
      return;
    }
    const { context } = synth;
    const source = context.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    const tone = 2600 + this.random() * 1500;
    filter.frequency.setValueAtTime(tone * 0.8, at);
    filter.frequency.linearRampToValueAtTime(tone, at + 0.3);
    filter.frequency.linearRampToValueAtTime(tone * 0.9, at + seconds);
    filter.Q.value = 3;
    const gain = context.createGain();
    const peak = LEVEL.grinder * level;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(peak, at + 0.25);
    gain.gain.setValueAtTime(peak, at + seconds - 0.3);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    const out = context.createStereoPanner();
    out.pan.value = pan;
    source.connect(filter).connect(gain).connect(out).connect(this.workBus);
    source.start(at, this.random() * 2);
    source.stop(at + seconds + 0.05);
    source.onended = () => out.disconnect();
  }

  /**
   * Jedna fraza głosu z głośników: ciąg sylab o melodii mowy, bez słów. Zwraca czas do
   * następnej frazy (s).
   */
  private phrase(): number {
    const synth = this.synth;
    const chain = this.voiceChain;
    if (!synth || !chain) {
      return 1;
    }
    const { context } = synth;
    const { random } = this;
    const start = context.currentTime + 0.05;
    const syllables = 5 + Math.floor(random() * 8);
    const voice = context.createOscillator();
    voice.type = 'sawtooth';
    const formants = [0, 1, 2].map((index) => {
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = index === 0 ? 5 : 7;
      return filter;
    });
    const loudness = context.createGain();
    loudness.gain.setValueAtTime(0, start);
    for (const filter of formants) {
      voice.connect(filter).connect(loudness);
    }
    loudness.connect(chain.input);

    // Melodia frazy opada jak w zdaniu oznajmującym; każda sylaba ma inną samogłoskę.
    let at = start;
    const base = 108 + random() * 22;
    for (let index = 0; index < syllables; index += 1) {
      const length = 0.13 + random() * 0.12;
      const share = index / syllables;
      const pitch = base * (1.18 - 0.3 * share + (random() - 0.5) * 0.12);
      voice.frequency.setTargetAtTime(pitch, at, 0.03);
      const [first, second] = VOWELS[Math.floor(random() * VOWELS.length)];
      formants[0].frequency.setTargetAtTime(first, at, 0.025);
      formants[1].frequency.setTargetAtTime(second, at, 0.025);
      formants[2].frequency.setTargetAtTime(2500 + random() * 300, at, 0.025);
      const peak = 0.55 + random() * 0.45;
      loudness.gain.setTargetAtTime(peak, at, 0.018);
      loudness.gain.setTargetAtTime(0.03, at + length * 0.72, 0.02);
      at += length;
    }
    loudness.gain.setTargetAtTime(0, at, 0.03);
    voice.start(start);
    voice.stop(at + 0.3);
    voice.onended = () => loudness.disconnect();
    return at - start + 0.9 + random() * 2.2;
  }
}

/** Pary formantów (Hz) dla kilku samogłosek: bez spółgłosek z ciągu sylab nie powstają słowa. */
const VOWELS: readonly (readonly [number, number])[] = [
  [730, 1090],
  [530, 1840],
  [390, 1990],
  [570, 840],
  [440, 1020],
  [300, 870],
  [660, 1720],
];

/** Wzmacniacz z szybkim narastaniem i wykładniczym zanikiem. */
function envelope(
  context: AudioContext,
  at: number,
  attack: number,
  decay: number,
  peak: number,
): GainNode {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
  return gain;
}

/** Krzywa łagodnego przesterowania. */
function softClip() {
  const curve = new Float32Array(257);
  for (let index = 0; index < curve.length; index += 1) {
    const x = (index / (curve.length - 1)) * 2 - 1;
    curve[index] = Math.tanh(x * 2.4);
  }
  return curve;
}

/** Biały szum. Do dźwięku wystarcza generator przeglądarki: powtarzalność nie jest tu potrzebna. */
function noiseBuffer(context: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(seconds * context.sampleRate);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * Pętla kroków wielu ludzi na twardej nawierzchni: setki krótkich, głuchych stuknięć
 * rozrzuconych w czasie i w panoramie. Stuknięcia zawijają się przez koniec bufora,
 * więc pętla nie ma szwu.
 */
function stepsBuffer(context: AudioContext, seconds: number): AudioBuffer {
  const random = Math.random;
  const rate = context.sampleRate;
  const length = Math.floor(seconds * rate);
  const buffer = context.createBuffer(2, length, rate);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);
  const steps = Math.floor(seconds * 62);
  const grain = Math.floor(0.085 * rate);
  for (let step = 0; step < steps; step += 1) {
    const start = Math.floor(random() * length);
    const level = 0.12 + random() * random() * 0.5;
    const pan = random();
    // Głuche stuknięcie: szum przez filtr dolnoprzepustowy o losowej barwie i krótki trzask.
    const smooth = 0.03 + random() * 0.07;
    const thudDecay = rate * (0.012 + random() * 0.016);
    const clickDecay = rate * 0.003;
    let low = 0;
    for (let index = 0; index < grain; index += 1) {
      const white = random() * 2 - 1;
      low += (white - low) * smooth;
      const sample =
        level *
        (low * 3.2 * Math.exp(-index / thudDecay) + white * 0.22 * Math.exp(-index / clickDecay));
      const at = (start + index) % length;
      left[at] += sample * (1 - pan * 0.7);
      right[at] += sample * (0.3 + pan * 0.7);
    }
  }
  return buffer;
}

/**
 * Pętla gwaru: kilkanaście „głosów” z szumu przepuszczonego przez wąskie filtry, każdy
 * z własnym rytmem sylab. Słychać, że wielu ludzi mówi, ale nie pada żadne słowo.
 */
function murmurBuffer(context: AudioContext, seconds: number): AudioBuffer {
  const random = Math.random;
  const rate = context.sampleRate;
  const length = Math.floor(seconds * rate);
  // Koniec każdego głosu nachodzi na jego początek i przenika się z nim: pętla nie ma szwu.
  const overlap = Math.floor(0.05 * rate);
  const buffer = context.createBuffer(2, length, rate);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);
  const voice = new Float32Array(length + overlap);
  const voices = 12;
  for (let number = 0; number < voices; number += 1) {
    const frequency = 260 + random() * 760;
    const omega = (Math.PI * 2 * frequency) / rate;
    const alpha = Math.sin(omega) / (2 * 5);
    const b0 = alpha / (1 + alpha);
    const a1 = (-2 * Math.cos(omega)) / (1 + alpha);
    const a2 = (1 - alpha) / (1 + alpha);
    // Rytm sylab: losowe poziomy co ok. 0,2 s, zawinięte w pętlę i wygładzone.
    const slots = Math.max(4, Math.round(seconds * (4 + random() * 2)));
    const levels = Array.from({ length: slots }, () => (random() < 0.3 ? 0 : random()));
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    let loudness = levels[0];
    for (let index = 0; index < voice.length; index += 1) {
      const white = random() * 2 - 1;
      const y = b0 * white - b0 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = white;
      y2 = y1;
      y1 = y;
      const wanted = levels[Math.floor((index / length) * slots) % slots];
      loudness += (wanted - loudness) * 0.0006;
      voice[index] = y * loudness;
    }
    const pan = random();
    const gain = (0.5 + random() * 0.5) * 2.4;
    for (let index = 0; index < length; index += 1) {
      let sample = voice[index];
      if (index < overlap) {
        const share = index / overlap;
        sample = sample * share + voice[length + index] * (1 - share);
      }
      left[index] += sample * gain * (1 - pan * 0.8);
      right[index] += sample * gain * (0.2 + pan * 0.8);
    }
  }
  return buffer;
}
