/**
 * Ekran startowy (zwykła strona): tytuł, oznaczenie wersji, wybór sceny,
 * przycisk wejścia do VR i krótka informacja o sterowaniu.
 */
import ui from '../../content/interfejs.json';
import scene1 from '../../content/scena1.json';
import scene2 from '../../content/scena2.json';
import { APP_TITLE, BUILD_ID, RELEASE, TEST_BUILD, VERSION_LABEL } from '../config';
import { fill } from '../engine/template';
import { withNonBreakingSpaces } from '../engine/typography';
import type { LaunchParams, SceneId } from '../params';
import { SCENE_CATALOG, defaultScene, isSceneAvailable } from '../scenes/catalog';
import { startArtMarkup } from './start-art';

const texts = ui.start;

export type StartState =
  | 'loading'
  | 'ready'
  | 'unsupported'
  | 'entering'
  | 'enterFailed'
  | 'loadFailed'
  | 'afterScene';

export interface StartScreenOptions {
  params: LaunchParams;
  /** Kliknięto „Wejdź do VR”. */
  onEnter(scene: SceneId): void;
  /** Kliknięto podgląd bez gogli (przycisk jest tylko w trybie diagnostycznym). */
  onPreview(scene: SceneId): void;
  onPreviewEnd(): void;
}

/** Liczby jednego pomiaru do tabeli „Do raportu z testu” u góry strony. */
export interface ReportRow {
  scene: SceneId;
  average: string;
  low: string;
  /** Odświeżanie w skrócie, na przykład „90 Hz” albo „72 Hz (z 90)” po obniżeniu. */
  rate: string;
  /** Wydanie, które zrobiło pomiar; pusty napis, gdy nie jest znane. */
  release: string;
}

/** Pomiar jednej sceny do przepisania do raportu z testu. */
export interface ReportEntry {
  /** Wiersz z liczbami. */
  text: string;
  /** Stan sceny w chwili wyjścia; pusty napis, gdy scena go nie podaje. */
  note: string;
  /** Te same liczby do tabeli; brak, gdy zapisu ze starszego wydania nie dało się odczytać. */
  row?: ReportRow;
}

export interface StartScreen {
  setState(state: StartState): void;
  /**
   * Pomiary ostatnich scen, od najnowszego. Widać je w wydaniach roboczych i w trybie
   * diagnostycznym: najnowszy pomiar każdej sceny w tabeli u góry, całą listę niżej.
   */
  setReport(entries: readonly ReportEntry[]): void;
  /** Pokazuje ekran startowy po zakończeniu sceny, od samej góry. */
  show(): void;
  /** Chowa ekran startowy na czas sceny. W podglądzie bez gogli zostaje przycisk zamknięcia. */
  hide(preview: boolean): void;
}

interface SceneCopy {
  label: string;
  title: string;
  note: string;
}

function sceneCopy(id: SceneId): SceneCopy {
  const label = texts.etykiety_scen[id];
  if (id === 'test') {
    return { label, title: texts.scena_testowa.tytul, note: texts.scena_testowa.opis };
  }
  const data = id === 'scena1' ? scene1 : scene2;
  return {
    label,
    title: data.tytul,
    note: fill(texts.opis_sceny, { min: data.czas_orientacyjny_min, postawa: data.postawa }),
  };
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) {
    node.textContent = withNonBreakingSpaces(text);
  }
  return node;
}

export function createStartScreen(root: HTMLElement, options: StartScreenOptions): StartScreen {
  const { params } = options;

  // Scena z adresu (?scene=) albo pierwsza dostępna. Scena w budowie nie daje się wybrać.
  const requested = params.scene;
  let selected: SceneId = requested && isSceneAvailable(requested) ? requested : defaultScene();
  const fallbackNote =
    requested && !isSceneAvailable(requested)
      ? fill(texts.stan.scena_w_budowie, {
          scena: texts.etykiety_scen[requested],
          wybrana: texts.etykiety_scen[selected],
        })
      : '';

  root.replaceChildren();
  root.classList.add('start');

  // Pas nagłówka: tytuł z lewej, grafika z prawej.
  const hero = element('div', 'start__hero');
  const art = element('div', 'start__art');
  art.setAttribute('aria-hidden', 'true');
  art.innerHTML = startArtMarkup();
  const header = element('header', 'start__header');
  header.append(
    element('p', 'start__badge', VERSION_LABEL),
    element('h1', 'start__title', APP_TITLE),
    element('p', 'start__lead', texts.wprowadzenie),
  );

  // Ramka „Do raportu z testu”: wydanie i najnowszy pomiar każdej sceny. Stoi w pasie
  // nagłówka obok tytułu, bo okno przeglądarki w goglach jest niskie, a to, co leży pod
  // przyciskiem wejścia, widać dopiero po przewinięciu strony. W wydaniach roboczych jest
  // zawsze, potem tylko w trybie diagnostycznym.
  const showReport = params.debug || TEST_BUILD;
  const summary = element('aside', 'start__summary');
  const table = element('table', 'report-table');
  const tableHead = document.createElement('tr');
  tableHead.append(
    element('th', ''),
    element('th', '', texts.do_raportu.kolumny.srednio),
    element('th', '', texts.do_raportu.kolumny.najgorsze),
    element('th', '', texts.do_raportu.kolumny.odswiezanie),
    element('th', '', texts.do_raportu.kolumny.wydanie),
  );
  const tableBody = document.createElement('tbody');
  const thead = document.createElement('thead');
  thead.append(tableHead);
  table.append(thead, tableBody);
  const summaryHead = element('div', 'start__summary-head');
  summaryHead.append(
    element('h2', 'start__heading', texts.do_raportu.tytul),
    element(
      'p',
      'start__summary-build',
      fill(texts.do_raportu.wydanie, { wydanie: RELEASE, commit: BUILD_ID }),
    ),
  );
  summary.append(summaryHead, table);
  summary.hidden = !showReport;
  root.classList.toggle('start--with-summary', showReport);

  const heroRow = element('div', 'start__hero-row');
  heroRow.append(header, summary);
  hero.append(art, heroRow);

  const content = element('div', 'start__content');

  const scenes = element('section', 'start__scenes');
  const scenesHeading = element('h2', 'start__heading', texts.naglowek_scen);
  scenesHeading.id = 'naglowek-scen';
  const list = element('div', 'start__scene-list');
  list.setAttribute('role', 'radiogroup');
  list.setAttribute('aria-labelledby', scenesHeading.id);

  for (const entry of SCENE_CATALOG) {
    const copy = sceneCopy(entry.id);
    const card = element('label', 'scene-card');
    const input = element('input', 'scene-card__input');
    input.type = 'radio';
    input.name = 'scena';
    input.value = entry.id;
    input.checked = entry.id === selected;
    input.disabled = !entry.available;
    input.addEventListener('change', () => {
      selected = entry.id;
    });
    const body = element('span', 'scene-card__body');
    body.append(
      element('span', 'scene-card__label', copy.label),
      element('span', 'scene-card__title', copy.title),
      element('span', 'scene-card__note', copy.note),
    );
    if (!entry.available) {
      card.classList.add('scene-card--unavailable');
      body.append(element('span', 'scene-card__chip', texts.w_budowie));
    } else if (entry.preview) {
      body.append(element('span', 'scene-card__chip', texts.podglad_sceny));
    }
    card.append(input, body);
    list.append(card);
  }
  scenes.append(scenesHeading, list);

  const enter = element('section', 'start__enter');
  const enterButton = element('button', 'start__button', texts.przycisk_wejscia);
  enterButton.type = 'button';
  enterButton.disabled = true;
  enterButton.addEventListener('click', () => options.onEnter(selected));
  const status = element('p', 'start__status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  enter.append(enterButton, status);

  if (params.debug) {
    const preview = element('button', 'start__preview', texts.podglad);
    preview.type = 'button';
    preview.disabled = true;
    preview.addEventListener('click', () => options.onPreview(selected));
    enter.append(preview);
  }

  const controls = element('section', 'start__controls');
  const controlList = element('ul', 'start__control-list');
  for (const line of texts.sterowanie) {
    controlList.append(element('li', 'start__control', line));
  }
  controls.append(element('h2', 'start__heading', texts.naglowek_sterowania), controlList);

  // Lista wszystkich zapisanych pomiarów ze szczegółami, pod przyciskiem wejścia: do wyjaśniania
  // wyników. Liczby do raportu są w tabeli u góry strony.
  const report = element('section', 'start__report');
  const reportList = element('ul', 'start__report-list');
  report.append(element('h2', 'start__heading', texts.do_raportu.szczegoly_tytul), reportList);
  report.hidden = !showReport;

  // Stopka: wydanie, skrót commita i przełącznik trybu diagnostycznego (parametr ?debug=1).
  const footer = element('footer', 'start__footer');
  const debugUrl = new URL(window.location.href);
  if (params.debug) {
    debugUrl.searchParams.delete('debug');
  } else {
    debugUrl.searchParams.set('debug', '1');
  }
  const debugLink = element(
    'a',
    'start__footer-link',
    params.debug ? texts.diagnostyka.wylacz : texts.diagnostyka.wlacz,
  );
  debugLink.href = debugUrl.toString();
  footer.append(
    element('span', 'start__build', fill(texts.stopka, { wydanie: RELEASE, commit: BUILD_ID })),
    debugLink,
  );

  content.append(scenes, enter, report, controls, footer);
  root.append(hero, content);

  // Przycisk zamknięcia podglądu leży poza ekranem startowym: widać go nad sceną.
  const closePreview = element('button', 'preview-close', texts.koniec_podgladu);
  closePreview.type = 'button';
  closePreview.hidden = true;
  closePreview.addEventListener('click', () => options.onPreviewEnd());
  document.body.append(closePreview);

  const messages: Record<StartState, string> = {
    loading: texts.stan.ladowanie,
    ready: texts.stan.gotowe,
    unsupported: texts.stan.brak_vr,
    entering: texts.stan.uruchamianie,
    enterFailed: texts.stan.blad_wejscia,
    loadFailed: texts.stan.blad_ladowania,
    afterScene: texts.stan.po_scenie,
  };

  const screen: StartScreen = {
    setState(state) {
      const canEnter = state === 'ready' || state === 'enterFailed' || state === 'afterScene';
      enterButton.disabled = !canEnter;
      const canPreview = canEnter || state === 'unsupported';
      for (const button of root.querySelectorAll<HTMLButtonElement>('.start__preview')) {
        button.disabled = !canPreview;
      }
      const showFallback = fallbackNote && (state === 'ready' || state === 'loading');
      status.textContent = withNonBreakingSpaces(
        showFallback ? `${fallbackNote} ${messages[state]}` : messages[state],
      );
      root.dataset.state = state;
    },
    setReport(entries) {
      // Tabela u góry: najnowszy pomiar każdej sceny i wydanie, które go zrobiło.
      // Pomiar z innego wydania niż to na stronie jest przygaszony.
      const none = texts.do_raportu.bez_pomiaru;
      tableBody.replaceChildren();
      for (const scene of SCENE_CATALOG) {
        const newest = entries.find((entry) => entry.row?.scene === scene.id)?.row;
        const row = document.createElement('tr');
        if (newest && newest.release !== RELEASE) {
          row.className = 'report-table__older';
        }
        row.append(
          element('th', '', texts.etykiety_scen[scene.id]),
          element('td', '', newest?.average ?? none),
          element('td', '', newest?.low ?? none),
          element('td', '', newest?.rate ?? none),
          element('td', '', newest ? newest.release || texts.do_raportu.starsze_wydanie : none),
        );
        tableBody.append(row);
      }

      reportList.replaceChildren();
      if (entries.length === 0) {
        reportList.append(element('li', 'start__report-empty', texts.do_raportu.brak));
        return;
      }
      for (const entry of entries) {
        const item = element('li', 'start__report-item');
        item.append(element('span', 'start__report-line', entry.text));
        if (entry.note) {
          item.append(element('span', 'start__report-note', entry.note));
        }
        reportList.append(item);
      }
    },
    show() {
      root.hidden = false;
      closePreview.hidden = true;
      // Po scenie strona staje od góry: tam jest ramka z liczbami do raportu.
      window.scrollTo(0, 0);
    },
    hide(preview) {
      root.hidden = true;
      closePreview.hidden = !preview;
    },
  };

  screen.setState('loading');
  screen.setReport([]);
  return screen;
}
