/**
 * Grafika ekranu startowego: wektorowa sylwetka żurawi i hal o świcie.
 * Rysunek jest umowny i nie odwzorowuje Stoczni Gdańskiej. Bez napisów i znaków.
 */

/** Dach hali: ciąg „zębów” o podanej szerokości. */
function sawtoothHall(
  left: number,
  right: number,
  ground: number,
  wall: number,
  tooth: number,
): string {
  const rise = tooth * 0.45;
  let path = `M${left},${ground} V${ground - wall}`;
  for (let x = left; x + tooth <= right + 0.01; x += tooth) {
    path += ` L${x + tooth},${ground - wall - rise} V${ground - wall}`;
  }
  return `${path} V${ground} Z`;
}

const CRANE = `
  <symbol id="zuraw" viewBox="0 0 120 160">
    <g fill="currentColor" stroke="currentColor" stroke-linecap="round">
      <polygon points="28,160 36,160 46,104 40,104" stroke="none"/>
      <polygon points="84,160 92,160 80,104 74,104" stroke="none"/>
      <rect x="36" y="98" width="48" height="7" stroke="none"/>
      <line x1="34" y1="150" x2="77" y2="106" stroke-width="1.4"/>
      <line x1="86" y1="150" x2="43" y2="106" stroke-width="1.4"/>
      <rect x="54" y="70" width="12" height="28" stroke="none"/>
      <polygon points="40,70 84,70 84,48 46,48 40,56" stroke="none"/>
      <rect x="30" y="58" width="12" height="12" stroke="none"/>
      <polygon points="62,48 68,48 66,22 64,22" stroke="none"/>
      <rect x="80" y="52" width="12" height="14" stroke="none"/>
      <g fill="none" stroke-width="1.6">
        <line x1="47" y1="50" x2="4" y2="6"/>
        <line x1="53" y1="46" x2="6" y2="3"/>
        <polyline points="47,50 47.1,40.6 36.3,39 35.4,29.9 25.5,28 23.6,19.1 14.8,17 11.9,8.4 4,6" stroke-width="1.1"/>
        <line x1="65" y1="22" x2="5" y2="4.5" stroke-width="1.1"/>
        <line x1="65" y1="22" x2="84" y2="48" stroke-width="1.1"/>
        <line x1="5" y1="5" x2="5" y2="82" stroke-width="0.9"/>
      </g>
      <rect x="2.5" y="82" width="5" height="6" stroke="none"/>
    </g>
    <rect x="32" y="60" width="6" height="5" fill="#f2b872" opacity="0.85"/>
  </symbol>`;

export function startArtMarkup(): string {
  const width = 1600;
  const height = 360;
  const ground = 326;
  // Kolor sylwetek jest kolorem tła strony: budynki i żurawie wyrastają wprost ze strony.
  const silhouette = '#0d1522';
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMaxYMax slice"
     role="presentation" focusable="false">
  <defs>
    <linearGradient id="niebo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d1522" stop-opacity="0"/>
      <stop offset="0.4" stop-color="#27304f"/>
      <stop offset="0.72" stop-color="#8a5a6b"/>
      <stop offset="0.9" stop-color="#e0976e"/>
      <stop offset="1" stop-color="#f2b872"/>
    </linearGradient>
    <radialGradient id="swit" cx="0.5" cy="1" r="1">
      <stop offset="0" stop-color="#ffd9a0" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/>
    </radialGradient>
    ${CRANE}
  </defs>
  <rect x="0" y="0" width="${width}" height="${ground}" fill="url(#niebo)"/>
  <ellipse cx="1270" cy="${ground}" rx="440" ry="150" fill="url(#swit)"/>
  <g color="${silhouette}" fill="${silhouette}">
    <path d="${sawtoothHall(660, 885, ground, 46, 45)}"/>
    <path d="${sawtoothHall(905, 1135, ground, 34, 46)}"/>
    <rect x="1370" y="${ground - 28}" width="230" height="28"/>
    <use href="#zuraw" x="1150" y="${ground - 250}" width="187.5" height="250"/>
    <use href="#zuraw" x="-1575" y="${ground - 196}" width="147" height="196" transform="scale(-1 1)"/>
    <use href="#zuraw" x="-1113" y="${ground - 124}" width="93" height="124" transform="scale(-1 1)"/>
    <rect x="0" y="${ground}" width="${width}" height="${height - ground + 20}"/>
  </g>
</svg>`;
}
