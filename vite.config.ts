import { execSync } from 'node:child_process';
import { iwsdkDev } from '@iwsdk/vite-plugin-dev';
import { defineConfig } from 'vite';

/** Skrót commita, z którego powstało wydanie. Pokazuje go stopka ekranu startowego. */
function buildId(): string {
  const fromCi = process.env.GITHUB_SHA;
  if (fromCi) {
    return fromCi.slice(0, 7);
  }
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'lokalnie';
  }
}

// Serwer deweloperski nie uruchamia własnej przeglądarki zestawu (pobierałby ją przy pierwszym
// starcie). Aplikację otwiera się zwykłą przeglądarką pod adresem, który wypisuje Vite.
process.env.IWSDK_DEV_OPEN ??= 'false';

// Konfiguracja świata (sesja VR, wejście, funkcje zestawu) jest w iwsdk.config.json.
// Ten plik podłącza wtyczkę zestawu i ustawia budowanie statycznej strony.
export default defineConfig({
  plugins: [
    iwsdkDev({
      bundle: {
        // Funkcje zestawu, których aplikacja nie używa, nie trafiają do paczki.
        exclude: [
          'spatialUI',
          'audio',
          'locomotion',
          'grabbing',
          'physics',
          'sceneUnderstanding',
          'environmentRaycast',
          'camera',
          'gaze',
        ],
      },
    }),
  ],
  define: {
    __BUILD_ID__: JSON.stringify(buildId()),
  },
  server: { host: '0.0.0.0', port: 8081, open: false },
  preview: { host: '0.0.0.0', port: 8082 },
  build: {
    outDir: 'dist',
    // Zbudowany kod trafia do dist/app/, żeby nie mieszał się z zasobami z public/assets/.
    assetsDir: 'app',
    sourcemap: false,
    target: 'esnext',
    // Biblioteka 3D to jeden duży plik (ok. 1,1 MB przed kompresją); ładuje się w tle.
    chunkSizeWarningLimit: 1500,
    rollupOptions: { input: './index.html' },
  },
  esbuild: { target: 'esnext' },
  resolve: { dedupe: ['three'] },
  optimizeDeps: {
    // Silnik fizyki zestawu (nieużywany) nie nadaje się do wstępnego pakowania przez Vite.
    exclude: ['@babylonjs/havok'],
    include: ['three'],
    esbuildOptions: { target: 'esnext' },
  },
  publicDir: 'public',
  // Ścieżki względne: strona działa pod dowolnym podkatalogiem GitHub Pages.
  base: './',
});
