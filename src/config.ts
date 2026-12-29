/**
 * Stałe konfiguracyjne aplikacji.
 */

/** Tytuł aplikacji. */
export const APP_TITLE = 'Sierpień 80 – demo';

/**
 * Oznaczenie wersji w teście porównawczym.
 * To jedyne miejsce, w którym jest ustawiane. Pokazuje je tylko ekran startowy.
 */
export const VERSION_LABEL = 'Wersja B';

/** Numer wydania: stopka ekranu startowego i tryb diagnostyczny. */
export const RELEASE = 'v0.7';

/**
 * Wydanie robocze (numer zaczyna się od „v0.”): liczby do raportu z testu są widoczne bez
 * trybu diagnostycznego, na stronie startowej, na planszy końcowej i w scenie testowej.
 * Od wydania 1.0 pokazuje je tylko tryb diagnostyczny (?debug=1).
 */
export const TEST_BUILD = RELEASE.startsWith('v0.');

/** Skrót commita, z którego zbudowano stronę. */
export const BUILD_ID: string = __BUILD_ID__;

/**
 * Częstotliwości odświeżania sesji VR w kolejności prób (Hz).
 * Wybierana jest pierwsza, którą zgłaszają gogle. Gdy scena jej nie utrzymuje, aplikacja
 * schodzi na następną z listy. Parametr ?hz= ma pierwszeństwo.
 */
export const PREFERRED_FRAME_RATES: readonly number[] = [90, 80, 72];

/**
 * Obniżenie rozdzielczości na obrzeżach obrazu (fixed foveation), które odciąża kartę graficzną:
 * 0 = pełna rozdzielczość w całym polu widzenia, 1 = najmocniejsze obniżenie na brzegach.
 * Scena zaczyna z pełną rozdzielczością, bo obniżona daje migotanie cienkich, kontrastowych
 * krawędzi na bokach pola widzenia (ramy okien kabiny, krata wysięgnika). Wartość `relief`
 * wchodzi dopiero wtedy, gdy scena nie nadąża nawet przy najniższej częstotliwości odświeżania.
 */
export const FOVEATION = { normal: 0, relief: 0.6 } as const;

/** Czas wygaszenia i rozjaśnienia obrazu przy zmianie sceny lub etapu (s). */
export const FADE_SECONDS = 0.6;

/** Tempo odmierzania kwestii bez nagrania: znaków na sekundę (03_SCENY.md). */
export const FALLBACK_CHARS_PER_SECOND = 15;

/**
 * Cisza dodawana przy odtwarzaniu po każdym zdaniu kwestii (s), żeby gracz zdążył doczytać
 * napisy przed następnym zdaniem. Pliki nagrań zostają bez zmian. Wartość 0 przywraca
 * odtwarzanie nagrań bez wydłużonych przerw.
 */
export const SENTENCE_GAP_SECONDS = 0.4;

/** Folder ze wspólnymi nagraniami mowy, względem adresu strony. */
export const SPEECH_PATH = './assets/audio/mowa/';

/** Folder z dźwiękami tła, względem adresu strony. */
export const SOUND_PATH = './assets/audio/tlo/';
