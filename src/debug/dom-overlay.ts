/**
 * Nakładka diagnostyczna na zwykłej stronie (poza goglami).
 * W sesji VR te same wiersze pokazuje panel w scenie (debug-panel.ts).
 */
import type { Diagnostics } from './diagnostics';

const REFRESH_MS = 500;

export function installDomOverlay(diagnostics: Diagnostics): void {
  if (!diagnostics.enabled) {
    return;
  }
  const overlay = document.createElement('pre');
  overlay.className = 'debug-overlay';
  overlay.setAttribute('aria-label', 'Diagnostyka');
  document.body.append(overlay);

  const refresh = () => {
    overlay.textContent = diagnostics.lines().join('\n');
  };
  refresh();
  window.setInterval(refresh, REFRESH_MS);
}
