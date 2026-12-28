/**
 * Częstotliwość odświeżania jako tekst w wierszach pomiaru. Jedno miejsce dla ekranu
 * startowego i dla scen: ta sama sytuacja jest wszędzie opisana tymi samymi słowami.
 */
import ui from '../../content/interfejs.json';
import { fill } from '../engine/template';

/** Częstotliwość odświeżania i to, skąd ją znamy. */
export interface RefreshInfo {
  /** Częstotliwość w Hz; 0, gdy nie da się jej podać. */
  rate: number;
  /**
   * `reported`: podały ją gogle; `estimated`: gogle jej nie podały i została oceniona
   * z czasów klatek; `none`: nie da się jej podać.
   */
  source: 'reported' | 'estimated' | 'none';
  /** Czy trwa sesja w goglach. Bez niej obraz idzie w oknie przeglądarki. */
  inHeadset: boolean;
}

const texts = ui.odswiezanie;

/**
 * Tekst do wiersza pomiaru. `loweredFrom`: częstotliwość, z której aplikacja zeszła w trakcie
 * sceny (Hz), albo 0. `short`: krótsza postać do wąskiej kolumny tabeli.
 */
export function describeRefresh(info: RefreshInfo, loweredFrom = 0, short = false): string {
  if (info.source === 'none') {
    return info.inHeadset ? texts.nieznane : texts.bez_gogli;
  }
  const rate = fill(info.source === 'reported' ? texts.podane : texts.wyliczone, {
    hz: info.rate,
  });
  if (!loweredFrom) {
    return rate;
  }
  return fill(short ? texts.obnizone_krotko : texts.obnizone, { hz: rate, z: loweredFrom });
}
