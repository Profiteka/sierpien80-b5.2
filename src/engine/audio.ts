/**
 * Dźwięk: mały silnik na Web Audio.
 *
 * Przeglądarka pozwala uruchomić dźwięk dopiero po geście użytkownika, dlatego
 * `unlock()` jest wywoływane w obsłudze kliknięcia „Wejdź do VR”.
 */
import { FALLBACK_CHARS_PER_SECOND, SENTENCE_GAP_SECONDS, SPEECH_PATH } from '../config';
import { seamlessLoop } from './loop-buffer';
import { findPauses, planSpeech, type Pause, type SpeechSegment } from './speech-timing';

export interface Playback {
  /** Spełnia się, gdy dźwięk dobiegnie końca albo zostanie zatrzymany. */
  readonly finished: Promise<void>;
  stop(): void;
}

/** Przebieg kwestii w czasie: potrzebny napisom, które idą w rytm nagrania. */
export interface SpeechTiming {
  /** Chwila startu na zegarze dźwięku (`AudioEngine.now()`). */
  startTime: number;
  /** Długość kwestii w sekundach. */
  duration: number;
  /** Pauzy w nagraniu. Bez nagrania lista jest pusta. */
  pauses: readonly Pause[];
}

export interface SpeechPlayback extends Playback {
  /** Spełnia się, gdy kwestia zaczyna grać. `null`, jeśli zatrzymano ją wcześniej. */
  readonly started: Promise<SpeechTiming | null>;
}

/** Ciągły dźwięk syntetyzowany w przeglądarce, na przykład praca silnika. */
export interface Hum {
  /** Ustawia głośność (`level`) i wysokość tonu (`pitch`), obie od 0 do 1. */
  set(level: number, pitch: number): void;
  stop(): void;
}

/** Coś, co słychać z kierunku: scena podaje, z której strony głowy leży źródło. */
export interface Aimable {
  /**
   * `side`: od −1 (z lewej) przez 0 (na wprost albo za plecami) do 1 (z prawej).
   * `behind`: od 0 (źródło przed graczem) do 1 (dokładnie za plecami).
   */
  aim(side: number, behind: number): void;
}

/** Dźwięk dochodzący z kierunku. */
export interface DirectedPlayback extends Playback, Aimable {}

/**
 * Droga, którą kwestia postaci dochodzi do gracza: głos z kierunku albo głos z megafonu
 * (03_SCENY.md: efekt megafonu nakłada aplikacja). Kwestie lektora idą bez drogi, wprost.
 */
export interface VoiceRoute extends Aimable {
  /** Tu silnik podłącza nagranie kwestii. */
  readonly input: AudioNode;
  dispose(): void;
}

/** Sposób przetwarzania głosu na drodze do gracza. */
export type VoiceKind = 'voice' | 'megaphone';

/** Wejście dla dźwięków, które scena syntetyzuje sama: kontekst dźwięku i szyna efektów. */
export interface SynthOutput {
  readonly context: AudioContext;
  readonly output: AudioNode;
}

type Bus = 'speech' | 'effects';
/** Rodzaj pobieranego pliku: nagranie kwestii, pojedynczy dźwięk tła albo pętla tła. */
type SoundKind = 'speech' | 'sound' | 'loop';

/** Opóźnienie startu kwestii względem chwili wywołania (s): zapas na ułożenie odcinków w kolejce. */
const SPEECH_LEAD_SECONDS = 0.03;
/** Czas ściszenia na brzegach odcinków kwestii (s). Cięcia wypadają w ciszy; to tylko zabezpieczenie. */
const SEGMENT_EDGE_SECONDS = 0.008;

/** Zmiana głośności albo tonu mniejsza od tej wartości nie jest wysyłana do syntezatora. */
const HUM_STEP = 0.02;
/** Składowe brzmienia silnika: wielokrotności tonu podstawowego. */
const HUM_PARTIALS = [1, 1.5, 2.02] as const;
/** Głośność syreny przed szyną efektów: wyraźna, ale cichsza od mowy. */
const SIREN_LEVEL = 0.5;

/**
 * Głos z kierunku: jak daleko w bok odchodzi w panoramie i jak ciemnieje za plecami gracza
 * (górna granica pasma w Hz przed graczem i za nim). Panorama o stałej mocy ścisza głos
 * ustawiony na wprost o 3 dB w każdym uchu; `level` wyrównuje to tak, żeby postać mówiła
 * ok. 1 dB ciszej niż lektor i żeby głos odsunięty do końca w bok nie był przesterowany.
 */
const VOICE = { pan: 0.7, openHz: 16000, behindHz: 5200, level: 1.25 } as const;
/**
 * Megafon: wąskie pasmo tuby (Hz), podbicie jej rezonansu (dB), przesterowanie wzmacniacza,
 * pojedyncze echo placu (opóźnienie w s, głośność, barwa w Hz) i głośność całości. Głośność
 * jest dobrana pomiarem (docs/TESTY.md, cykl 6): wezwanie ustawione na wprost jest równie
 * głośne jak kwestie lektora.
 */
const MEGAPHONE = {
  lowCut: 480,
  highCut: 2900,
  resonance: { hz: 1650, gain: 5, q: 1.1 },
  drive: 2.2,
  echo: { seconds: 0.27, level: 0.3, repeat: 0.22, tone: 1500 },
  level: 0.78,
  pan: 0.8,
} as const;

export class AudioEngine {
  private context: AudioContext | null = null;
  private buses: Record<Bus, GainNode> | null = null;
  private readonly buffers = new Map<string, Promise<AudioBuffer | null>>();
  private readonly pauses = new WeakMap<AudioBuffer, Pause[]>();
  private readonly playing = new Set<Playback>();

  /** Tworzy kontekst dźwięku i wznawia go. Wywołaj w obsłudze gestu użytkownika. */
  unlock(): void {
    if (!this.context) {
      const context = new AudioContext({ latencyHint: 'interactive' });
      const master = context.createGain();
      master.gain.value = 0.9;
      master.connect(context.destination);
      const speech = context.createGain();
      const effects = context.createGain();
      effects.gain.value = 0.5;
      speech.connect(master);
      effects.connect(master);
      this.context = context;
      this.buses = { speech, effects };
    }
    void this.context.resume();
  }

  /** Wstrzymuje albo wznawia cały dźwięk, na przykład gdy gogle zostały zdjęte. */
  setPaused(paused: boolean): void {
    if (!this.context) {
      return;
    }
    if (paused && this.context.state === 'running') {
      void this.context.suspend();
    } else if (!paused && this.context.state === 'suspended') {
      void this.context.resume();
    }
  }

  /**
   * Wejście dla dźwięków syntetyzowanych przez scenę (tło, odgłosy). `null`, dopóki dźwięk
   * nie został uruchomiony gestem użytkownika.
   */
  synth(): SynthOutput | null {
    return this.context && this.buses
      ? { context: this.context, output: this.buses.effects }
      : null;
  }

  /**
   * Zegar dźwięku w sekundach. Stoi, gdy dźwięk jest wstrzymany, więc to, co odmierza
   * czas tym zegarem, czeka razem z nagraniem.
   */
  now(): number {
    return this.context?.currentTime ?? performance.now() / 1000;
  }

  /** Pobiera nagrania mowy z wyprzedzeniem, żeby kwestie startowały bez opóźnienia. */
  preloadSpeech(ids: readonly string[]): Promise<void> {
    return Promise.all(
      ids.map(async (id) => {
        const buffer = await this.load(speechUrl(id), 'speech');
        if (buffer) {
          // Pauzy liczymy od razu, przy wygaszonym obrazie, a nie w chwili startu kwestii.
          this.pausesOf(buffer);
        }
      }),
    ).then(() => undefined);
  }

  /**
   * Pobiera i dekoduje plik dźwięku tła. `loop`: nagranie wraca jako pętla bez szwu
   * (loop-buffer.ts). `null`, gdy pliku nie da się pobrać albo dźwięk nie został jeszcze
   * uruchomiony gestem użytkownika; scena gra wtedy bez tego dźwięku.
   */
  loadSound(url: string, loop = false): Promise<AudioBuffer | null> {
    return this.load(url, loop ? 'loop' : 'sound');
  }

  /**
   * Tworzy drogę głosu postaci. Kierunek podaje scena przez `aim`, raz na klatkę.
   * `null`, dopóki dźwięk nie został uruchomiony.
   */
  createVoiceRoute(kind: VoiceKind): VoiceRoute | null {
    const context = this.context;
    const buses = this.buses;
    if (!context || !buses) {
      return null;
    }
    const input = context.createGain();
    const shade = context.createBiquadFilter();
    shade.type = 'lowpass';
    shade.frequency.value = VOICE.openHz;
    const panner = context.createStereoPanner();
    shade.connect(panner).connect(buses.speech);
    let reach: number = VOICE.pan;
    let echo: DelayNode | null = null;

    if (kind === 'megaphone') {
      reach = MEGAPHONE.pan;
      const lowCut = context.createBiquadFilter();
      lowCut.type = 'highpass';
      lowCut.frequency.value = MEGAPHONE.lowCut;
      const horn = context.createBiquadFilter();
      horn.type = 'peaking';
      horn.frequency.value = MEGAPHONE.resonance.hz;
      horn.gain.value = MEGAPHONE.resonance.gain;
      horn.Q.value = MEGAPHONE.resonance.q;
      const highCut = context.createBiquadFilter();
      highCut.type = 'lowpass';
      highCut.frequency.value = MEGAPHONE.highCut;
      const drive = context.createWaveShaper();
      drive.curve = softClip(MEGAPHONE.drive);
      const level = context.createGain();
      level.gain.value = MEGAPHONE.level;
      // Echo placu: jedno wyraźne odbicie i cichnące powtórzenia, ciemniejsze od głosu.
      echo = context.createDelay(1);
      echo.delayTime.value = MEGAPHONE.echo.seconds;
      const echoTone = context.createBiquadFilter();
      echoTone.type = 'lowpass';
      echoTone.frequency.value = MEGAPHONE.echo.tone;
      const echoLevel = context.createGain();
      echoLevel.gain.value = MEGAPHONE.echo.level;
      const repeat = context.createGain();
      repeat.gain.value = MEGAPHONE.echo.repeat;
      input.connect(lowCut).connect(horn).connect(highCut).connect(drive).connect(level);
      level.connect(shade);
      level.connect(echo);
      echo.connect(echoTone).connect(echoLevel).connect(shade);
      echoTone.connect(repeat).connect(echo);
    } else {
      input.gain.value = VOICE.level;
      input.connect(shade);
    }

    return {
      input,
      aim: (side, behind) => {
        const at = context.currentTime;
        panner.pan.setTargetAtTime(Math.min(1, Math.max(-1, side)) * reach, at, 0.05);
        const back = Math.min(1, Math.max(0, behind));
        shade.frequency.setTargetAtTime(
          VOICE.openHz + (VOICE.behindHz - VOICE.openHz) * back,
          at,
          0.05,
        );
      },
      dispose: () => {
        input.disconnect();
        echo?.disconnect();
        panner.disconnect();
      },
    };
  }

  /**
   * Odtwarza kwestię o podanym identyfikatorze. Przerwy między zdaniami są dłuższe
   * o `SENTENCE_GAP_SECONDS`. Gdy nagrania brakuje, odmierza w ciszy czas wynikający
   * z długości tekstu (03_SCENY.md). `route`: droga głosu postaci; bez niej kwestia brzmi
   * wprost, jak głos lektora.
   */
  playSpeech(id: string, text: string, route: VoiceRoute | null = null): SpeechPlayback {
    const fallbackSeconds = text.length / FALLBACK_CHARS_PER_SECOND;
    let stopped = false;
    let stopCurrent: (() => void) | null = null;
    let announce: (timing: SpeechTiming | null) => void = () => undefined;
    const started = new Promise<SpeechTiming | null>((resolve) => {
      announce = resolve;
    });

    const finished = this.load(speechUrl(id), 'speech').then((buffer) => {
      if (stopped) {
        announce(null);
        return;
      }
      if (!buffer || !this.context) {
        const silence = this.pause(fallbackSeconds);
        stopCurrent = silence.stop;
        announce({ startTime: this.now(), duration: fallbackSeconds, pauses: [] });
        return silence.finished;
      }
      const plan = planSpeech(text, buffer.duration, this.pausesOf(buffer), SENTENCE_GAP_SECONDS);
      const startTime = this.context.currentTime + SPEECH_LEAD_SECONDS;
      const inner = this.playSegments(buffer, plan.segments, startTime, route);
      stopCurrent = inner.stop;
      announce({ startTime, duration: plan.duration, pauses: plan.pauses });
      return inner.finished;
    });

    const playback: SpeechPlayback = {
      started,
      finished: finished.finally(() => this.playing.delete(playback)),
      stop: () => {
        stopped = true;
        stopCurrent?.();
      },
    };
    this.playing.add(playback);
    return playback;
  }

  /** Krótki sygnał potwierdzenia wyboru (synteza w przeglądarce). */
  click(): void {
    if (!this.context || !this.buses) {
      return;
    }
    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(620, now);
    oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.07);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(0.35, now + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    oscillator.connect(envelope).connect(this.buses.effects);
    oscillator.start(now);
    oscillator.stop(now + 0.14);
  }

  /**
   * Syrena z oddali (synteza w przeglądarce): ton narasta, trwa i opada. Dźwięk jest
   * przytłumiony i cichszy od mowy. Kierunek ustawia scena przez `aim`.
   */
  playSiren(seconds: number): DirectedPlayback {
    const context = this.context;
    const buses = this.buses;
    if (!context || !buses) {
      return { ...this.pause(seconds), aim: () => undefined };
    }
    const now = context.currentTime;
    const rise = 1.6;
    const fall = 2.2;
    const hold = Math.max(0.5, seconds - rise - fall);
    const end = now + rise + hold + fall;

    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1500;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(SIREN_LEVEL, now + rise);
    envelope.gain.setValueAtTime(SIREN_LEVEL, now + rise + hold);
    envelope.gain.exponentialRampToValueAtTime(0.0001, end);
    const panner = context.createStereoPanner();
    filter.connect(envelope).connect(panner).connect(buses.effects);

    // Dwa lekko rozstrojone tony dają dudnienie typowe dla syreny mechanicznej.
    const oscillators = [1, 1.012].map((detune, index) => {
      const oscillator = context.createOscillator();
      oscillator.type = index === 0 ? 'sawtooth' : 'triangle';
      oscillator.frequency.setValueAtTime(150 * detune, now);
      oscillator.frequency.exponentialRampToValueAtTime(400 * detune, now + rise);
      oscillator.frequency.setValueAtTime(400 * detune, now + rise + hold);
      oscillator.frequency.exponentialRampToValueAtTime(170 * detune, end);
      oscillator.connect(filter);
      oscillator.start(now);
      oscillator.stop(end + 0.05);
      return oscillator;
    });

    const finished = new Promise<void>((resolve) => {
      oscillators[0].onended = () => resolve();
    });
    const playback: DirectedPlayback = {
      finished: finished.finally(() => {
        this.playing.delete(playback);
        panner.disconnect();
      }),
      stop: () => {
        for (const oscillator of oscillators) {
          try {
            oscillator.stop();
          } catch {
            // Syrena już się zakończyła.
          }
        }
      },
      aim: (side, behind) => {
        const at = context.currentTime;
        panner.pan.setTargetAtTime(Math.min(1, Math.max(-1, side)) * 0.85, at, 0.05);
        // Źródło za plecami brzmi ciemniej: uszy zasłaniają wysokie tony.
        filter.frequency.setTargetAtTime(1500 - 800 * Math.min(1, Math.max(0, behind)), at, 0.05);
      },
    };
    this.playing.add(playback);
    return playback;
  }

  /**
   * Buczenie silnika o podanym tonie podstawowym (Hz). Gra przez cały czas, a słychać je
   * tylko wtedy, gdy `set` poda głośność większą od zera.
   */
  createHum(baseFrequency: number): Hum {
    const context = this.context;
    const buses = this.buses;
    if (!context || !buses) {
      return { set: () => undefined, stop: () => undefined };
    }
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    const volume = context.createGain();
    volume.gain.value = 0;
    filter.connect(volume).connect(buses.effects);

    const oscillators = HUM_PARTIALS.map((partial, index) => {
      const oscillator = context.createOscillator();
      oscillator.type = index === 0 ? 'sawtooth' : 'triangle';
      oscillator.frequency.value = baseFrequency * partial;
      oscillator.connect(filter);
      oscillator.start();
      return oscillator;
    });

    let level = 0;
    let pitch = 0;
    let stopped = false;
    return {
      set: (nextLevel, nextPitch) => {
        if (stopped) {
          return;
        }
        const now = context.currentTime;
        const wantedLevel = Math.min(1, Math.max(0, nextLevel));
        // Pełne wyciszenie przechodzi zawsze, żeby silnik nie buczał po zatrzymaniu żurawia.
        if (Math.abs(wantedLevel - level) >= HUM_STEP || (wantedLevel === 0 && level !== 0)) {
          level = wantedLevel;
          volume.gain.cancelScheduledValues(now);
          volume.gain.setTargetAtTime(level * 0.42, now, 0.07);
        }
        const wantedPitch = Math.min(1, Math.max(0, nextPitch));
        if (Math.abs(wantedPitch - pitch) >= HUM_STEP) {
          pitch = wantedPitch;
          oscillators.forEach((oscillator, index) => {
            oscillator.frequency.cancelScheduledValues(now);
            oscillator.frequency.setTargetAtTime(
              baseFrequency * HUM_PARTIALS[index] * (1 + 0.3 * pitch),
              now,
              0.1,
            );
          });
        }
      },
      stop: () => {
        if (stopped) {
          return;
        }
        stopped = true;
        const now = context.currentTime;
        volume.gain.cancelScheduledValues(now);
        volume.gain.setTargetAtTime(0, now, 0.04);
        for (const oscillator of oscillators) {
          oscillator.stop(now + 0.3);
        }
        window.setTimeout(() => volume.disconnect(), 500);
      },
    };
  }

  /** Zatrzymuje wszystko, co gra. */
  stopAll(): void {
    for (const playback of [...this.playing]) {
      playback.stop();
    }
  }

  /** Pauzy w nagraniu; liczone raz na nagranie. */
  private pausesOf(buffer: AudioBuffer): Pause[] {
    let pauses = this.pauses.get(buffer);
    if (!pauses) {
      pauses = findPauses(buffer.getChannelData(0), buffer.sampleRate);
      this.pauses.set(buffer, pauses);
    }
    return pauses;
  }

  private load(url: string, kind: SoundKind): Promise<AudioBuffer | null> {
    const context = this.context;
    if (!context) {
      return Promise.resolve(null);
    }
    // To samo nagranie jako pętla i jako pojedynczy dźwięk to dwa różne bufory.
    const key = `${kind === 'loop' ? 'loop' : 'file'}|${url}`;
    let pending = this.buffers.get(key);
    if (!pending) {
      pending = this.fetchBuffer(context, url, kind).then((buffer) =>
        buffer && kind === 'loop' ? seamlessLoop(context, buffer) : buffer,
      );
      this.buffers.set(key, pending);
      // Nieudane pobranie nie zostaje w pamięci: następna próba pobierze plik ponownie.
      void pending.then((buffer) => {
        if (!buffer) {
          this.buffers.delete(key);
        }
      });
    }
    return pending;
  }

  private async fetchBuffer(
    context: AudioContext,
    url: string,
    kind: SoundKind,
  ): Promise<AudioBuffer | null> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await context.decodeAudioData(await response.arrayBuffer());
    } catch (error) {
      console.warn(
        kind === 'speech'
          ? `Brak nagrania ${url}; kwestia zostanie odmierzona z długości tekstu.`
          : `Brak pliku dźwięku ${url}; scena zagra bez niego.`,
        error,
      );
      return null;
    }
  }

  /**
   * Odtwarza odcinki nagrania mowy w chwilach z planu. Zegar dźwięku stoi, gdy dźwięk jest
   * wstrzymany, więc zaplanowane odcinki czekają razem z nim.
   */
  private playSegments(
    buffer: AudioBuffer,
    segments: readonly SpeechSegment[],
    startTime: number,
    route: VoiceRoute | null,
  ): Playback {
    const context = this.context;
    const buses = this.buses;
    if (!context || !buses) {
      return this.pause(buffer.duration);
    }
    const sources = segments.map((segment, index) => {
      const source = context.createBufferSource();
      source.buffer = buffer;
      const edge = context.createGain();
      const from = startTime + segment.at;
      const to = from + segment.duration;
      if (index > 0) {
        edge.gain.setValueAtTime(0, from);
        edge.gain.linearRampToValueAtTime(1, from + SEGMENT_EDGE_SECONDS);
      }
      if (index < segments.length - 1) {
        edge.gain.setValueAtTime(1, to - SEGMENT_EDGE_SECONDS);
        edge.gain.linearRampToValueAtTime(0, to);
      }
      source.connect(edge).connect(route?.input ?? buses.speech);
      source.start(from, segment.offset, segment.duration);
      return source;
    });
    // Ostatni odcinek kończy się jako ostatni i dopiero on zamyka kwestię.
    let finish: () => void = () => undefined;
    const finished = new Promise<void>((resolve) => {
      finish = resolve;
      sources[sources.length - 1].onended = () => resolve();
    });
    return {
      finished,
      stop: () => {
        for (const source of sources) {
          try {
            source.stop();
          } catch {
            // Odcinek już się zakończył.
          }
        }
        // Odcinek zatrzymany przed swoim startem nie musi zgłosić końca: kwestia kończy się tutaj.
        finish();
      },
    };
  }

  /** Cisza o zadanej długości, liczona zegarem dźwięku (stoi razem z nim, gdy dźwięk jest wstrzymany). */
  pause(seconds: number): Playback {
    const context = this.context;
    if (!context) {
      let timer = 0;
      let finish: () => void = () => undefined;
      const finished = new Promise<void>((resolve) => {
        finish = resolve;
        timer = window.setTimeout(resolve, seconds * 1000);
      });
      return {
        finished,
        stop: () => {
          window.clearTimeout(timer);
          finish();
        },
      };
    }
    const source = context.createConstantSource();
    source.offset.value = 0;
    source.connect(context.destination);
    const finished = new Promise<void>((resolve) => {
      source.onended = () => resolve();
    });
    source.start();
    source.stop(context.currentTime + seconds);
    return {
      finished,
      stop: () => {
        try {
          source.stop();
        } catch {
          // Źródło już się zakończyło.
        }
      },
    };
  }
}

function speechUrl(id: string): string {
  return `${SPEECH_PATH}${id}.mp3`;
}

/** Krzywa łagodnego przesterowania: im większe `drive`, tym mocniej spłaszcza głośne miejsca. */
function softClip(drive: number): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(257);
  for (let index = 0; index < curve.length; index += 1) {
    const x = (index / (curve.length - 1)) * 2 - 1;
    curve[index] = Math.tanh(x * drive);
  }
  return curve;
}
