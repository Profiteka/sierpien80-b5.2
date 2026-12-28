/**
 * Tło dźwiękowe sceny 1.
 *
 * Syntetyzowane w przeglądarce (05_PROTOKOL_PRACY.md: taki dźwięk nie zużywa limitu zasobów):
 *
 * - odgłosy pracy stoczni: szum maszyn, uderzenia młotów o blachę, serie nitownicy, szlifierka;
 *   w etapie S1-3 cichną,
 * - cichy szum wiatru na wysokości kabiny, żeby cisza po ustaniu pracy nie była martwa,
 * - odgłos osadzenia sekcji na podporach.
 *
 * Z nagrań wytworzonych generatorem dźwięku (docs/ZASOBY.md):
 *
 * - gwar ludzi, którzy w etapie S1-3 zbierają się w grupach, a w S1-4 idą w pochodzie,
 * - kroki pochodu w etapie S1-4.
 *
 * Źródła mają kierunek w układzie stoczni. Scena podaje, z której strony głowy gracza
 * leży dany kierunek, więc odgłosy zostają na swoich miejscach, gdy żuraw się obraca.
 */
import type { AudioEngine, SynthOutput } from '../../engine/audio';
import { CrowdSound, type CrowdLoops } from '../../engine/crowd-sound';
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
  landing: 0.55,
} as const;
/**
 * Głośność nagrań tłumu przy pełnym pochodzie, przed wspólnym wyjściem tła. Dobrane pomiarem
 * głośności plików: kroki wypadają ok. 14 dB poniżej mowy lektora, gwar ok. 17 dB.
 */
const CROWD_LEVEL = { murmur: 1.8, steps: 3.5 } as const;
/** Pochód idzie w stronę bramy i stamtąd go słychać: tak daleko w bok odchodzi w panoramie. */
const CROWD_PAN = 0.6;
/** Głośność całego tła względem pozostałych efektów (syrena, potwierdzenia). */
const BUS_LEVEL = 1.4;
/** Gdy mówi lektor, tło jest ściszone do tej części głośności, a zmiana trwa tyle sekund. */
const DUCK = { level: 0.55, seconds: 0.25 } as const;
/** Brama leży w kierunku 0° układu stoczni. Pochód idzie w jej stronę. */
const GATE_BEARING = 0;

export class Soundscape {
  private readonly synth: SynthOutput | null;
  private readonly random = seededRandom(801408);
  private readonly noise: AudioBuffer | null = null;
  /** Wspólne wyjście tła: tu ścisza się je, gdy mówi lektor. */
  private readonly bus: GainNode | null = null;
  private readonly workBus: GainNode | null = null;
  private readonly crowd: CrowdSound | null = null;
  private readonly sources: AudioScheduledSourceNode[] = [];

  private work = 0;
  private workTarget = 0;
  private workRate = 0;
  private nextEvent = 0.6;
  /** Udział kroków w dźwięku tłumu (0–1): od niego zależy, jak mocno tłum słychać od bramy. */
  private marching = 0;
  private ducked = false;
  private stopped = false;

  /** `loops`: nagrania tłumu jako pętle; brakujące nagranie oznacza scenę bez tego dźwięku. */
  constructor(
    audio: AudioEngine,
    private readonly listen: Listen,
    loops: CrowdLoops,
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

    this.crowd = new CrowdSound(context, output, loops, CROWD_LEVEL);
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

  /**
   * Głośność gwaru i kroków tłumu (0–1 pełnej głośności pochodu); dochodzi do niej łagodnie,
   * ze stałą czasu `seconds`. Sam gwar, bez kroków, to ludzie zbierający się w grupach.
   */
  setCrowd(murmur: number, steps: number, seconds = 0.6): void {
    this.marching = Math.min(1, Math.max(0, steps));
    this.crowd?.set(murmur, steps, seconds);
  }

  /** Stan tła do wiersza diagnostycznego. */
  get note(): string {
    const work = this.work.toFixed(2).replace('.', ',');
    return `dźwięk: praca ${work}, ${this.crowd?.note ?? 'bez dźwięku'}`;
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
    // Pochód słychać od strony bramy; kierunek względem głowy zmienia się z obrotem żurawia.
    // Ludzie zbierający się w grupach stoją wokół żurawia, więc ich gwar nie ma kierunku.
    const gate = this.listen(GATE_BEARING * DEGREES);
    this.crowd?.aim(gate.side * CROWD_PAN * this.marching);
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
    for (const node of [this.bus, this.workBus]) {
      node?.gain.cancelScheduledValues(now);
      node?.gain.setTargetAtTime(0, now, 0.05);
    }
    this.crowd?.stop();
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
}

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
