/**
 * Wejście aplikacji „Sierpień 80 – demo”.
 *
 * Ekran startowy pokazuje się od razu. Część 3D (biblioteka i świat) wczytuje się
 * w tle; przycisk „Wejdź do VR” odblokowuje się, gdy jest gotowa.
 */
import './start/start-screen.css';
import type { App, SceneReport } from './app/app';
import { BUILD_ID, RELEASE } from './config';
import { Diagnostics } from './debug/diagnostics';
import { installDomOverlay } from './debug/dom-overlay';
import { formatFps } from './debug/frame-stats';
import { readLaunchParams } from './params';
import { createStartScreen } from './start/start-screen';

const startedAt = performance.now();
const params = readLaunchParams();

const diagnostics = new Diagnostics(params.debug);
diagnostics.set('tytul', `DIAGNOSTYKA · ${RELEASE} · ${BUILD_ID}`);
installDomOverlay(diagnostics);

const container = document.getElementById('scene-container') as HTMLDivElement;
const startRoot = document.getElementById('start') as HTMLElement;

let app: App | null = null;
let vrSupported = false;
let previewing = false;

const startScreen = createStartScreen(startRoot, {
  params,
  onEnter(scene) {
    if (!app) {
      return;
    }
    startScreen.setState('entering');
    app.enterVr(scene);
  },
  onPreview(scene) {
    if (!app) {
      return;
    }
    previewing = true;
    app.startPreview(scene);
  },
  onPreviewEnd() {
    app?.stopPreview();
  },
});

/** Czy przeglądarka potrafi uruchomić sesję VR (w goglach: tak; na zwykłym komputerze: nie). */
async function detectVr(): Promise<boolean> {
  try {
    return (await navigator.xr?.isSessionSupported('immersive-vr')) === true;
  } catch {
    return false;
  }
}

function describeReport(report: SceneReport): string {
  const seconds = Math.round(report.seconds);
  const { averageFps, onePercentLowFps } = report.frames;
  return (
    `ostatnia scena: ${report.scene} · ${seconds} s · średnio ${formatFps(averageFps)} kl./s · ` +
    `1% najgorszych ${formatFps(onePercentLowFps)} kl./s`
  );
}

async function boot(): Promise<void> {
  const [{ App }, supported] = await Promise.all([import('./app/app'), detectVr()]);
  vrSupported = supported;

  app = await App.create(container, params, diagnostics, {
    onSessionStarted() {
      startScreen.hide(previewing);
    },
    onSessionEnded(report) {
      previewing = false;
      if (report) {
        diagnostics.set('ostatnia', describeReport(report));
      }
      startScreen.show();
      startScreen.setState(vrSupported ? 'afterScene' : 'unsupported');
    },
    onEnterFailed() {
      startScreen.show();
      startScreen.setState('enterFailed');
    },
  });

  const loadSeconds = ((performance.now() - startedAt) / 1000).toFixed(1).replace('.', ',');
  diagnostics.set('ladowanie', `ładowanie aplikacji: ${loadSeconds} s`);
  diagnostics.set('vr', `VR w tej przeglądarce: ${vrSupported ? 'tak' : 'nie'}`);
  startScreen.setState(vrSupported ? 'ready' : 'unsupported');
}

boot().catch((error: unknown) => {
  console.error(error);
  startScreen.setState('loadFailed');
});
