/**
 * Napisy w rytm mowy: podział kwestii na porcje i chwile, w których porcje się zmieniają.
 *
 * Kwestia pokazuje się porcjami po jednym albo dwóch zdaniach, a nie cała naraz.
 * Tekst nie jest zmieniany: porcje ułożone jedna za drugą dają kwestię co do znaku.
 * Chwile zmiany wynikają z pauz w nagraniu; bez nagrania z długości tekstu.
 * Ten sam podział służy do wydłużenia przerw między zdaniami przy odtwarzaniu.
 */

/** Cisza w nagraniu, w sekundach od jego początku. */
export interface Pause {
  start: number;
  end: number;
}

/** Najdłuższa porcja złożona z kilku zdań (znaki). Pojedyncze dłuższe zdanie zostaje w całości. */
const MAX_CUE_CHARACTERS = 60;
/** Cyfra czytana na głos trwa tyle, co kilka liter („1980” to cztery długie słowa). */
const DIGIT_WEIGHT = 7;
/** Pauza po zdaniu przeliczona na znaki. */
const SENTENCE_PAUSE_WEIGHT = 6;

/** Okno pomiaru głośności (s). */
const WINDOW_SECONDS = 0.02;
/** Najkrótsza cisza uznawana za pauzę (s). */
const MIN_PAUSE_SECONDS = 0.2;
/** Próg ciszy jako ułamek najgłośniejszego okna nagrania. */
const SILENCE_RATIO = 0.03;
/** Następna porcja pojawia się tuż przed końcem pauzy (s). */
const LEAD_SECONDS = 0.1;

/**
 * Dzieli kwestię na porcje napisów: całe zdania, łączone, dopóki porcja jest krótka.
 * Gdy podział nie odtwarza tekstu co do znaku, zwraca kwestię w jednej porcji.
 */
export function splitIntoCues(text: string): string[] {
  const sentences = splitIntoSentences(text);
  const cues: string[] = [];
  for (const sentence of sentences) {
    const last = cues.length - 1;
    if (last >= 0 && cues[last].length + 1 + sentence.length <= MAX_CUE_CHARACTERS) {
      cues[last] = `${cues[last]} ${sentence}`;
    } else {
      cues.push(sentence);
    }
  }
  return cues.join(' ') === text ? cues : [text];
}

/** Zdania kwestii w kolejności, bez odstępów między nimi. */
function splitIntoSentences(text: string): string[] {
  return text.split(/(?<=[.!?…])\s+/).filter((part) => part.length > 0);
}

/** Szacowany czas wypowiedzenia tekstu w umownych znakach. */
function spokenWeight(text: string): number {
  const digits = text.replace(/\D/g, '').length;
  const sentenceEnds = text.match(/[.!?…](?=\s|$)/g)?.length ?? 0;
  return text.length + digits * (DIGIT_WEIGHT - 1) + sentenceEnds * SENTENCE_PAUSE_WEIGHT;
}

/** Znajduje pauzy w nagraniu. Cisza na początku i na końcu nie jest pauzą. */
export function findPauses(samples: Float32Array, sampleRate: number): Pause[] {
  const windowSize = Math.max(1, Math.round(sampleRate * WINDOW_SECONDS));
  const windowCount = Math.floor(samples.length / windowSize);
  if (windowCount < 3) {
    return [];
  }
  const levels = new Float32Array(windowCount);
  let peak = 0;
  for (let index = 0; index < windowCount; index += 1) {
    let sum = 0;
    const offset = index * windowSize;
    for (let sample = 0; sample < windowSize; sample += 1) {
      const value = samples[offset + sample];
      sum += value * value;
    }
    levels[index] = Math.sqrt(sum / windowSize);
    peak = Math.max(peak, levels[index]);
  }
  const threshold = peak * SILENCE_RATIO;

  const pauses: Pause[] = [];
  let quietFrom = -1;
  let heardSpeech = false;
  for (let index = 0; index < windowCount; index += 1) {
    const quiet = levels[index] < threshold;
    if (quiet && quietFrom < 0) {
      quietFrom = index;
    } else if (!quiet) {
      if (quietFrom >= 0 && heardSpeech) {
        const start = quietFrom * WINDOW_SECONDS;
        const end = index * WINDOW_SECONDS;
        if (end - start >= MIN_PAUSE_SECONDS) {
          pauses.push({ start, end });
        }
      }
      quietFrom = -1;
      heardSpeech = true;
    }
  }
  return pauses;
}

/** Granice między częściami tekstu według samej długości tekstu, w sekundach od początku kwestii. */
function expectedBoundaries(parts: readonly string[], duration: number): number[] {
  const weights = parts.map(spokenWeight);
  const total = weights.reduce((sum, weight) => sum + weight, 0) || 1;
  const expected: number[] = [];
  let elapsed = 0;
  for (let index = 0; index < parts.length - 1; index += 1) {
    elapsed += weights[index];
    expected.push((elapsed / total) * duration);
  }
  return expected;
}

/**
 * Wyznacza chwilę pojawienia się każdej porcji, w sekundach od początku kwestii.
 * Granice porcji trafiają w pauzy nagrania leżące najbliżej chwil wynikających z długości tekstu.
 */
export function timeCues(
  cues: readonly string[],
  duration: number,
  pauses: readonly Pause[],
): number[] {
  const expected = expectedBoundaries(cues, duration);
  if (expected.length === 0) {
    return [0];
  }

  const matched = matchPauses(expected, pauses, duration);
  const starts = [0];
  expected.forEach((estimate, index) => {
    const pause = matched[index];
    const moment = pause ? Math.max(pause.start, pause.end - LEAD_SECONDS) : estimate;
    // Chwile muszą rosnąć, także gdy części granic nie udało się dopasować do pauz.
    starts.push(Math.max(moment, starts[starts.length - 1] + 0.3));
  });
  return starts;
}

/** Odcinek nagrania odtwarzany w jednym kawałku. */
export interface SpeechSegment {
  /** Początek odcinka w nagraniu (s). */
  offset: number;
  /** Długość odcinka (s). */
  duration: number;
  /** Chwila startu odcinka, w sekundach od początku odtwarzania kwestii. */
  at: number;
}

/** Plan odtwarzania kwestii z wydłużonymi przerwami między zdaniami. */
export interface SpeechPlan {
  segments: SpeechSegment[];
  /** Długość kwestii razem z dodanymi przerwami (s). */
  duration: number;
  /** Pauzy na osi odtwarzania, czyli już po wydłużeniu. */
  pauses: Pause[];
}

/**
 * Dzieli nagranie w pauzach między zdaniami i rozsuwa odcinki o `gapSeconds` ciszy.
 * Nagranie nie jest zmieniane: te same próbki grają w tej samej kolejności, tylko cisza
 * po zdaniu trwa dłużej. Zdanie, którego końca nie udało się znaleźć w nagraniu, zostaje
 * połączone z następnym.
 */
export function planSpeech(
  text: string,
  duration: number,
  pauses: readonly Pause[],
  gapSeconds: number,
): SpeechPlan {
  const sentences = splitIntoSentences(text);
  const breaks =
    gapSeconds > 0 && sentences.length > 1
      ? matchPauses(expectedBoundaries(sentences, duration), pauses, duration).filter(
          (pause): pause is Pause => pause !== null,
        )
      : [];
  const cuts = breaks.map((pause) => (pause.start + pause.end) / 2);

  const segments: SpeechSegment[] = [];
  let from = 0;
  cuts.forEach((cut, index) => {
    segments.push({ offset: from, duration: cut - from, at: from + index * gapSeconds });
    from = cut;
  });
  segments.push({ offset: from, duration: duration - from, at: from + cuts.length * gapSeconds });

  const stretched = pauses.map((pause) => {
    const before = cuts.filter((cut) => cut < pause.start).length;
    const extended = breaks.includes(pause) ? 1 : 0;
    return {
      start: pause.start + before * gapSeconds,
      end: pause.end + (before + extended) * gapSeconds,
    };
  });
  return { segments, duration: duration + cuts.length * gapSeconds, pauses: stretched };
}

/**
 * Przypisuje granicom pauzy w rosnącej kolejności tak, żeby suma odchyleń była najmniejsza.
 * Granica bez pauzy w pobliżu zostaje bez przypisania.
 */
function matchPauses(
  expected: readonly number[],
  pauses: readonly Pause[],
  duration: number,
): (Pause | null)[] {
  const tolerance = Math.max(1.5, duration * 0.3);
  const skipCost = tolerance * tolerance;
  const rows = expected.length;
  const columns = pauses.length;

  // cost[i][j]: najmniejszy koszt dla pierwszych i granic i pierwszych j pauz.
  const cost: number[][] = Array.from({ length: rows + 1 }, () =>
    new Array<number>(columns + 1).fill(0),
  );
  const choice: ('skip-boundary' | 'skip-pause' | 'match')[][] = Array.from(
    { length: rows + 1 },
    () => new Array<'skip-boundary' | 'skip-pause' | 'match'>(columns + 1).fill('skip-pause'),
  );
  for (let i = 1; i <= rows; i += 1) {
    cost[i][0] = cost[i - 1][0] + skipCost;
    choice[i][0] = 'skip-boundary';
  }
  for (let i = 1; i <= rows; i += 1) {
    for (let j = 1; j <= columns; j += 1) {
      const pause = pauses[j - 1];
      const middle = (pause.start + pause.end) / 2;
      const distance = Math.abs(middle - expected[i - 1]);
      const matchCost =
        distance <= tolerance ? cost[i - 1][j - 1] + distance * distance : Number.POSITIVE_INFINITY;
      const skipBoundary = cost[i - 1][j] + skipCost;
      const skipPause = cost[i][j - 1];
      const best = Math.min(matchCost, skipBoundary, skipPause);
      cost[i][j] = best;
      choice[i][j] =
        best === matchCost ? 'match' : best === skipPause ? 'skip-pause' : 'skip-boundary';
    }
  }

  const result: (Pause | null)[] = new Array<Pause | null>(rows).fill(null);
  let i = rows;
  let j = columns;
  while (i > 0) {
    const step = choice[i][j];
    if (step === 'match') {
      result[i - 1] = pauses[j - 1];
      i -= 1;
      j -= 1;
    } else if (step === 'skip-pause') {
      j -= 1;
    } else {
      i -= 1;
    }
  }
  return result;
}
