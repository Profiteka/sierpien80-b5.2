/**
 * Dźwięk: mały silnik na Web Audio.
 *
 * Przeglądarka pozwala uruchomić dźwięk dopiero po geście użytkownika, dlatego
 * `unlock()` jest wywoływane w obsłudze kliknięcia „Wejdź do VR”.
 */
import { SPEECH_PATH } from '../config';

export interface Playback {
  /** Spełnia się, gdy dźwięk dobiegnie końca albo zostanie zatrzymany. */
  readonly finished: Promise<void>;
  stop(): void;
}

type Bus = 'speech' | 'effects';

export class AudioEngine {
  private context: AudioContext | null = null;
  private buses: Record<Bus, GainNode> | null = null;
  private readonly buffers = new Map<string, Promise<AudioBuffer | null>>();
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

  /** Pobiera nagrania mowy z wyprzedzeniem, żeby kwestie startowały bez opóźnienia. */
  preloadSpeech(ids: readonly string[]): Promise<void> {
    return Promise.all(ids.map((id) => this.load(speechUrl(id)))).then(() => undefined);
  }

  /**
   * Odtwarza kwestię o podanym identyfikatorze.
   * Gdy nagrania brakuje, odmierza `fallbackSeconds` w ciszy (03_SCENY.md).
   */
  playSpeech(id: string, fallbackSeconds: number): Playback {
    let stopped = false;
    let stopCurrent: (() => void) | null = null;

    const finished = this.load(speechUrl(id)).then((buffer) => {
      if (stopped) {
        return;
      }
      const inner = buffer ? this.playBuffer(buffer, 'speech') : this.wait(fallbackSeconds);
      stopCurrent = inner.stop;
      return inner.finished;
    });

    const playback: Playback = {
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

  /** Zatrzymuje wszystko, co gra. */
  stopAll(): void {
    for (const playback of [...this.playing]) {
      playback.stop();
    }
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
