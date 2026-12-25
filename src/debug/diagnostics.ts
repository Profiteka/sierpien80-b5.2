/**
 * Wspólny stan trybu diagnostycznego (?debug=1): ostatnie błędy JavaScript
 * i wiersze informacji pokazywane w nakładce na stronie oraz na panelu w scenie.
 */

const MAX_ERRORS = 4;
const MAX_ERROR_LENGTH = 160;

export class Diagnostics {
  /** Ostatnie błędy, od najnowszego. */
  readonly errors: string[] = [];
  private readonly values = new Map<string, string>();

  constructor(readonly enabled: boolean) {
    window.addEventListener('error', (event) => {
      const where = event.filename ? ` (${event.filename.split('/').pop()}:${event.lineno})` : '';
      this.addError(`${event.message}${where}`);
    });
    window.addEventListener('unhandledrejection', (event) => {
      this.addError(`Odrzucona obietnica: ${describe(event.reason)}`);
    });
    if (enabled) {
      // W goglach nie ma wygodnego podglądu konsoli, więc błędy zgłaszane przez
      // biblioteki trafiają także do nakładki.
      const original = console.error.bind(console);
      console.error = (...args: unknown[]) => {
        original(...args);
        this.addError(args.map(describe).join(' '));
      };
    }
  }

  /** Ustawia wiersz informacji; pusty napis usuwa wiersz. */
  set(key: string, value: string): void {
    if (value) {
      this.values.set(key, value);
    } else {
      this.values.delete(key);
    }
  }

  /** Wiersze do wyświetlenia, w kolejności dodania. */
  lines(): string[] {
    const lines = [...this.values.values()];
    if (this.errors.length === 0) {
      lines.push('błędy JavaScript: brak');
    } else {
      lines.push(`błędy JavaScript (${this.errors.length}):`, ...this.errors);
    }
    return lines;
  }

  private addError(message: string): void {
    const text =
      message.length > MAX_ERROR_LENGTH ? `${message.slice(0, MAX_ERROR_LENGTH)}…` : message;
    this.errors.unshift(text);
    this.errors.length = Math.min(this.errors.length, MAX_ERRORS);
  }
}

function describe(value: unknown): string {
  if (value instanceof Error) {
    return `${value.name}: ${value.message}`;
  }
  if (typeof value === 'string') {
    return value;
  }
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}
