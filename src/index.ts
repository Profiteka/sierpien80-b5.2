/**
 * Wejście aplikacji „Sierpień 80 – demo”.
 *
 * Ekran startowy pokazuje się od razu. Część 3D (biblioteka i świat) wczytuje się
 * w tle; przycisk „Wejdź do VR” odblokowuje się, gdy jest gotowa.
 */
import './start/start-screen.css';
import ui from '../content/interfejs.json';
import type { App, SceneReport } from './app/app';
import { BUILD_ID, RELEASE } from './config';
import { Diagnostics } from './debug/diagnostics';
import { installDomOverlay } from './debug/dom-overlay';
import { formatFps } from './debug/frame-stats';
import { fill } from './engine/template';
import { readLaunchParams } from './params';
import { SCENE_CATALOG } from './scenes/catalog';
import { createStartScreen, type ReportEntry, type ReportRow } from './start/start-screen';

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

/** Pomiary ostatnich scen zostają w przeglądarce: da się je przepisać także po odświeżeniu strony. */
const RESULTS_KEY = 'sierpien80.pomiary';
/** Klucz używany przez wydania do v0.2 (jeden wiersz na scenę); jego wiersze przechodzą na nową listę. */
const OLD_RESULTS_KEY = 'sierpien80.wyniki';
const MAX_RESULTS = 12;

/** Pomiar sceny jako wiersz do przepisania do raportu z testu. */
function describeReport(report: SceneReport): ReportEntry {
  const texts = ui.start.do_raportu;
  const { averageFps, onePercentLowFps } = report.frames;
  let rate = texts.bez_gogli;
  if (report.refreshRate > 0) {
    rate = report.loweredFrom
      ? fill(texts.obnizone, { hz: report.refreshRate, z: report.loweredFrom })
      : fill(texts.hz, { hz: report.refreshRate });
  }
  // Pierwszy wiersz ma tylko liczby do przepisania; reszta idzie drobnym pismem pod nim.
  const text = fill(texts.wiersz, {
    scena: ui.start.etykiety_scen[report.scene],
    srednio: formatFps(averageFps),
    najgorsze: formatFps(onePercentLowFps),
    hz: rate,
  });
  const details = fill(texts.szczegoly, {
    wydanie: RELEASE,
    commit: BUILD_ID,
    rysowanie: report.maxDrawCalls,
    czas: Math.round(report.seconds),
    oczy: report.eyeHeight.toFixed(2).replace('.', ','),
    brzegi: report.edgeRelief ? texts.brzegi_obnizone : texts.brzegi_pelne,
    etap: report.scene === 'test' ? '' : fill(texts.etap, { etap: report.stage }),
  });
  return {
    text,
    note: report.note ? `${details} · ${report.note}` : details,
    row: {
      scene: report.scene,
      average: formatFps(averageFps),
      low: formatFps(onePercentLowFps),
      rate: report.loweredFrom
        ? fill(texts.tabela_obnizone, { hz: report.refreshRate, z: report.loweredFrom })
        : rate,
      release: RELEASE,
    },
  };
}

function isReportRow(value: unknown): value is ReportRow {
  const row = value as Partial<ReportRow> | null;
  return (
    typeof row?.scene === 'string' &&
    row.scene in ui.start.etykiety_scen &&
    typeof row.average === 'string' &&
    typeof row.low === 'string' &&
    typeof row.rate === 'string' &&
    typeof row.release === 'string'
  );
}

/**
 * Wydania do v0.4 zapisywały pomiar tylko jako gotowy wiersz tekstu. Liczby do tabeli
 * da się z niego odczytać, więc pomiary zrobione wcześniej w tych samych goglach nie giną.
 */
const STORED_LINE = /^(.+?): średnio ([\d,]+) kl\.\/s · 1% najgorszych ([\d,]+) · (.+)$/;
const STORED_RELEASE = /^wydanie (\S+) /;

function rowFromText(text: string, note: string): ReportRow | undefined {
  const line = STORED_LINE.exec(text);
  const scene = SCENE_CATALOG.find((entry) => ui.start.etykiety_scen[entry.id] === line?.[1])?.id;
  if (!line || !scene) {
    return undefined;
  }
  return {
    scene,
    average: line[2],
    low: line[3],
    rate: line[4].replace(/\(obniżone z (\d+) Hz\)/, '(z $1)'),
    release: STORED_RELEASE.exec(note)?.[1] ?? '',
  };
}

/** Wpis z pamięci przeglądarki: poprawny zostaje, a starszy dostaje liczby odczytane z tekstu. */
function readEntry(value: unknown): ReportEntry | null {
  const entry = value as Partial<ReportEntry> | null;
  if (typeof entry?.text !== 'string' || typeof entry.note !== 'string') {
    return null;
  }
  const row = isReportRow(entry.row) ? entry.row : rowFromText(entry.text, entry.note);
  return row ? { text: entry.text, note: entry.note, row } : { text: entry.text, note: entry.note };
}

/** Skraca listę do najnowszych wpisów, ale zostawia ostatni pomiar każdej sceny. */
function trimResults(entries: readonly ReportEntry[]): ReportEntry[] {
  const kept = entries.slice(0, MAX_RESULTS);
  for (const scene of SCENE_CATALOG) {
    if (!kept.some((entry) => entry.row?.scene === scene.id)) {
      const older = entries.find((entry) => entry.row?.scene === scene.id);
      if (older) {
        kept.push(older);
      }
    }
  }
  return kept;
}

function readStoredResults(): ReportEntry[] {
  const entries: ReportEntry[] = [];
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(RESULTS_KEY) ?? '[]');
    if (Array.isArray(stored)) {
      for (const item of stored) {
        const entry = readEntry(item);
        if (entry) {
          entries.push(entry);
        }
      }
    }
    const old: unknown = JSON.parse(window.localStorage.getItem(OLD_RESULTS_KEY) ?? 'null');
    if (old && typeof old === 'object') {
      for (const line of Object.values(old)) {
        const entry = readEntry({ text: line, note: '' });
        if (entry) {
          entries.push(entry);
        }
      }
      window.localStorage.setItem(RESULTS_KEY, JSON.stringify(trimResults(entries)));
      window.localStorage.removeItem(OLD_RESULTS_KEY);
    }
  } catch {
    // Brak dostępu do pamięci przeglądarki albo uszkodzony zapis: zostaje to, co udało się odczytać.
  }
  return trimResults(entries);
}

let results = readStoredResults();
startScreen.setReport(results);

function storeResult(report: SceneReport): void {
  results = trimResults([describeReport(report), ...results]);
  startScreen.setReport(results);
  try {
    window.localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
  } catch {
    // Pomiar zostaje na stronie do jej zamknięcia.
  }
}

async function boot(): Promise<void> {
  const [{ App }, supported] = await Promise.all([import('./app/app'), detectVr()]);
  vrSupported = supported;

  app = await App.create(container, params, diagnostics, {
    onSessionStarted() {
      startScreen.hide(previewing);
    },
    onSceneMeasured(report) {
      storeResult(report);
    },
    onSessionEnded(report) {
      previewing = false;
      if (report) {
        storeResult(report);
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
