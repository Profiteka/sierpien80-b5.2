/**
 * Zasady polskiego składu wspólne dla tekstu w scenie i na stronie:
 * czego nie zostawia się na końcu linii.
 */

/** Jednoliterowe spójniki i przyimki oraz skróty, po których nie łamie się linii. */
const NO_BREAK_AFTER = /^(?:[aiouwzAIOUWZ]|nr|im\.|ok\.)$/;
const NUMBER = /^\d+(?:[.,]\d+)?$/;
const SHORT_UNIT = /^[a-ząćęłńóśźż]{1,8}[.,;:]*$/;
/** Krótka liczba, która należy do poprzedniego słowa („Quest 3”, „scenę 2”). */
const SHORT_NUMBER = /^\d{1,2}[.,;:!?]*$/;
const ENDS_WITH_PUNCTUATION = /[.,;:!?]$/;

/**
 * Czy słowo ma zostać w jednej linii z następnym
 * („w kabinie”, „nr 2”, „14 sierpnia”, „1980 r.,”, „Quest 3”).
 */
export function keepsWithNext(word: string, next: string | undefined): boolean {
  return (
    next !== undefined &&
    (NO_BREAK_AFTER.test(word) ||
      (NUMBER.test(word) && SHORT_UNIT.test(next)) ||
      (SHORT_NUMBER.test(next) && !ENDS_WITH_PUNCTUATION.test(word)))
  );
}

/** Tekst na stronie: spacje, na których nie wolno łamać, zamienione na niełamliwe. */
export function withNonBreakingSpaces(text: string): string {
  const words = text.split(' ');
  return words.reduce(
    (result, word, index) =>
      result +
      word +
      (index === words.length - 1 ? '' : keepsWithNext(word, words[index + 1]) ? '\u00a0' : ' '),
    '',
  );
}
