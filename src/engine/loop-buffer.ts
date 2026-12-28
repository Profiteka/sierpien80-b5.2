/**
 * Pętla bez szwu z nagrania tła.
 *
 * Plik skompresowany ma na brzegach kilkadziesiąt milisekund ciszy dodanej przez koder,
 * więc zapętlony wprost dawałby słyszalną przerwę. Funkcja odcina brzegi nagrania i nakłada
 * jego koniec na początek: gdy pętla wraca na start, gra dalej ten sam dźwięk.
 */

/**
 * `trimSeconds`: tyle sekund odpada z każdego brzegu nagrania.
 * `overlapSeconds`: tyle sekund końca przenika się z początkiem (pętla jest o tyle krótsza).
 */
export function seamlessLoop(
  context: BaseAudioContext,
  buffer: AudioBuffer,
  trimSeconds = 0.08,
  overlapSeconds = 1.2,
): AudioBuffer {
  const rate = buffer.sampleRate;
  const skip = Math.min(Math.floor(trimSeconds * rate), Math.floor(buffer.length / 8));
  const usable = buffer.length - 2 * skip;
  const overlap = Math.min(Math.floor(overlapSeconds * rate), Math.floor(usable / 4));
  const length = usable - overlap;
  const loop = context.createBuffer(buffer.numberOfChannels, length, rate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const source = buffer.getChannelData(channel);
    const target = loop.getChannelData(channel);
    target.set(source.subarray(skip, skip + length));
    // Początek pętli narasta, a koniec nagrania w tym samym czasie gaśnie. Oba kawałki są
    // od siebie niezależne, więc przenikanie zachowuje moc, a nie sumę amplitud.
    for (let index = 0; index < overlap; index += 1) {
      const turn = ((index / overlap) * Math.PI) / 2;
      target[index] =
        source[skip + index] * Math.sin(turn) + source[skip + length + index] * Math.cos(turn);
    }
  }
  return loop;
}
