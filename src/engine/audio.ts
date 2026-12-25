/**
 * Dźwięk: mały silnik na Web Audio.
 *
 * Przeglądarka pozwala uruchomić dźwięk dopiero po geście użytkownika, dlatego
 * `unlock()` jest wywoływane w obsłudze kliknięcia „Wejdź do VR”.
 */
import { SPEECH_PATH } from '../config';
import { findPauses, type Pause } from './speech-timing';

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

type Bus = 'speech' | 'effects';

/** Zmiana głośności albo tonu mniejsza od tej wartości nie jest wysyłana do syntezatora. */
const HUM_STEP = 0.02;
/** Składowe brzmienia silnika: wielokrotności tonu podstawowego. */
const HUM_PARTIALS = [1, 1.5, 2.02] as const;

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
        const buffer = await this.load(speechUrl(id));
        if (buffer) {
          // Pauzy liczymy od razu, przy wygaszonym obrazie, a nie w chwili startu kwestii.
          this.pausesOf(buffer);
        }
      }),
    ).then(() => undefined);
  }

  /**
   * Odtwarza kwestię o podanym identyfikatorze.
   * Gdy nagrania brakuje, odmierza `fallbackSeconds` w ciszy (03_SCENY.md).
   */
  playSpeech(id: string, fallbackSeconds: number): SpeechPlayback {
    let stopped = false;
    let stopCurrent: (() => void) | null = null;
    let announce: (timing: SpeechTiming | null) => void = () => undefined;
    const started = new Promise<SpeechTiming | null>((resolve) => {
      announce = resolve;
    });

    const finished = this.load(speechUrl(id)).then((buffer) => {
      if (stopped) {
        announce(null);
        return;
      }
      const inner = buffer ? this.playBuffer(buffer, 'speech') : this.wait(fallbackSeconds);
      stopCurrent = inner.stop;
      announce({
        startTime: this.now(),
        duration: buffer?.duration ?? fallbackSeconds,
        pauses: buffer ? this.pausesOf(buffer) : [],
      });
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

  private load(url: string): Promise<AudioBuffer | null> {
    const context = this.context;
    if (!context) {
      return Promise.resolve(null);
    }
    let pending = this.buffers.get(url);
    if (!pending) {
      pending = this.fetchBuffer(context, url);
      this.buffers.set(url, pending);
      // Nieudane pobranie nie zostaje w pamięci: następna próba pobierze plik ponownie.
      void pending.then((buffer) => {
        if (!buffer) {
          this.buffers.delete(url);
        }
      });
    }
    return pending;
  }

  private async fetchBuffer(context: AudioContext, url: string): Promise<AudioBuffer | null> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await context.decodeAudioData(await response.arrayBuffer());
    } catch (error) {
      console.warn(`Brak nagrania ${url}; kwestia zostanie odmierzona z długości tekstu.`, error);
      return null;
    }
  }

  private playBuffer(buffer: AudioBuffer, bus: Bus): Playback {
    const context = this.context;
    const buses = this.buses;
    if (!context || !buses) {
      return this.wait(buffer.duration);
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(buses[bus]);
    const finished = new Promise<void>((resolve) => {
      source.onended = () => resolve();
    });
    source.start();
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

  /** Cisza o zadanej długości, liczona zegarem dźwięku (stoi razem z nim podczas pauzy). */
  private wait(seconds: number): Playback {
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
