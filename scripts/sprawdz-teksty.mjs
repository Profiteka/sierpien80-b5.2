// Porównuje teksty aplikacji (content/*.json) z dokumentacją scen znak po znaku.
//
// Źródłem prawdy jest docs/pakiet/03_SCENY.md: teksty lektora, kwestie postaci,
// plansze końcowe, nazwy etapów i warunki przejść. Skrypt sprawdza też, czy każdy tekst scen
// ma wiersz w rejestrze docs/FAKTY_UZYTE.md. Uruchamia się przed każdym budowaniem
// (npm run build) i kończy błędem, gdy cokolwiek się różni.
//
// Użycie: node scripts/sprawdz-teksty.mjs

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const readJson = (path) => JSON.parse(read(path));

const spec = read('docs/pakiet/03_SCENY.md');
const brief = read('docs/pakiet/01_BRIEF.md');

const problems = [];
let comparedCharacters = 0;

/** Porównanie dwóch napisów znak po znaku z opisem pierwszej różnicy. */
function same(where, actual, expected) {
  comparedCharacters += expected.length;
  if (actual === expected) {
    return;
  }
  if (typeof actual !== 'string') {
    problems.push(`${where}: brak tekstu w danych aplikacji`);
    return;
  }
  let index = 0;
  while (index < expected.length && actual[index] === expected[index]) {
    index += 1;
  }
  problems.push(
    `${where}: różnica od znaku ${index + 1}\n` +
      `    dokumentacja: …${expected.slice(Math.max(0, index - 20), index + 30)}…\n` +
      `    aplikacja:    …${actual.slice(Math.max(0, index - 20), index + 30)}…`,
  );
}

function sameList(where, actual, expected) {
  same(where, JSON.stringify(actual ?? null), JSON.stringify(expected));
}

/** Fragment dokumentu od nagłówka `from` do nagłówka `to` (albo do końca). */
function section(text, from, to) {
  const start = text.indexOf(from);
  if (start < 0) {
    throw new Error(`W 03_SCENY.md nie ma fragmentu „${from}”.`);
  }
  const end = to ? text.indexOf(to, start + from.length) : -1;
  return text.slice(start, end < 0 ? undefined : end);
}

/** Wiersze tabeli Markdown bez nagłówka i linii oddzielającej. */
function tableRows(text) {
  return text
    .split('\n')
    .filter((line) => line.startsWith('|') && !/^\|\s*-/.test(line))
    .slice(1)
    .map((line) =>
      line
        .trim()
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((cell) => cell.trim()),
    );
}

/** Plansza końcowa: cytat Markdown rozłożony na sekcje, punkty i wiersz „Zobacz…”. */
function parseBoard(text) {
  const sections = [];
  let see = null;
  for (const raw of text.split('\n')) {
    if (!raw.startsWith('>')) {
      continue;
    }
    const line = raw.slice(1).trim();
    if (!line) {
      continue;
    }
    const heading = /^\*\*([^*]+)\*\*$/.exec(line);
    const labelled = /^\*\*([^*]+)\*\*\s+(.+)$/.exec(line);
    if (heading) {
      sections.push({ naglowek: heading[1], punkty: [] });
    } else if (line.startsWith('- ')) {
      sections.at(-1).punkty.push(line.slice(2));
    } else if (labelled) {
      see = { etykieta: labelled[1], tekst: labelled[2] };
    } else {
      throw new Error(`Nieznany wiersz planszy w 03_SCENY.md: ${line}`);
    }
  }
  return { sections, see };
}

const splitList = (text) => text.split(',').map((item) => item.trim());

function checkScene({ file, heading, nextHeading, textsHeading, speakerColumn, briefTitle }) {
  const data = readJson(file);
  const block = section(spec, heading, nextHeading);

  // Tytuł sceny, którego używa ekran startowy, pochodzi z 01_BRIEF.md.
  same(`${file} tytuł`, data.tytul, briefTitle);
  if (!brief.includes(`„${briefTitle}”`)) {
    problems.push(`${file}: tytułu „${briefTitle}” nie ma w 01_BRIEF.md`);
  }

  // Etapy: identyfikator, nazwa, czas i warunek przejścia z tabeli „Przebieg”.
  const stageRows = tableRows(section(block, '### Przebieg', textsHeading));
  sameList(
    `${file} lista etapów`,
    data.etapy.map((stage) => stage.id),
    stageRows.map((row) => row[0].split(' ')[0]),
  );
  stageRows.forEach((row, index) => {
    const stage = data.etapy[index] ?? {};
    const [id, ...name] = row[0].split(' ');
    same(`${file} ${id} nazwa`, stage.nazwa, name.join(' '));
    same(`${file} ${id} czas`, stage.czas_orientacyjny, row[1]);
    same(`${file} ${id} kiedy dalej`, stage.kiedy_dalej, row[4]);
  });

  // Kwestie: tekst, mówiący i podstawa z tabeli tekstów.
  const textRows = tableRows(section(block, textsHeading, '### Plansza końcowa'));
  sameList(
    `${file} lista kwestii`,
    Object.keys(data.teksty),
    textRows.map((row) => row[0]),
  );
  for (const row of textRows) {
    const id = row[0];
    const expected = speakerColumn
      ? { kto: row[1], tekst: row[2], podstawa: splitList(row[3]) }
      : { kto: 'lektor', tekst: row[1], podstawa: splitList(row[2]) };
    const line = data.teksty[id] ?? {};
    same(`${file} ${id} tekst`, line.tekst, expected.tekst);
    same(`${file} ${id} kto mówi`, line.kto, expected.kto);
    sameList(`${file} ${id} podstawa`, line.podstawa, expected.podstawa);
    // Drugie, niezależne sprawdzenie: dokładny wiersz musi istnieć w dokumencie.
    if (typeof line.tekst === 'string' && !spec.includes(`| ${id} | `)) {
      problems.push(`${file} ${id}: brak wiersza w 03_SCENY.md`);
    } else if (typeof line.tekst === 'string' && !spec.includes(` ${line.tekst} |`)) {
      problems.push(`${file} ${id}: tekstu z aplikacji nie ma w 03_SCENY.md w tym samym brzmieniu`);
    }
    if (!existsSync(join(root, 'public/assets/audio/mowa', `${id}.mp3`))) {
      problems.push(`${file} ${id}: brak nagrania public/assets/audio/mowa/${id}.mp3`);
    }
  }

  // Każda kwestia jest przypisana do dokładnie jednego etapu.
  const scheduled = data.etapy.flatMap((stage) => stage.kwestie);
  sameList(`${file} kwestie w etapach`, [...scheduled].sort(), Object.keys(data.teksty).sort());

  // Plansza końcowa.
  const boardBlock = section(block, '### Plansza końcowa', '### Przestrzeń i sterowanie');
  const board = parseBoard(boardBlock);
  sameList(
    `${file} plansza nagłówki`,
    data.plansza.sekcje.map((part) => part.naglowek),
    board.sections.map((part) => part.naglowek),
  );
  board.sections.forEach((part, sectionIndex) => {
    const actual = data.plansza.sekcje[sectionIndex]?.punkty ?? [];
    same(
      `${file} plansza „${part.naglowek}” liczba punktów`,
      String(actual.length),
      String(part.punkty.length),
    );
    part.punkty.forEach((point, pointIndex) => {
      same(`${file} plansza „${part.naglowek}” punkt ${pointIndex + 1}`, actual[pointIndex], point);
    });
  });
  same(`${file} plansza etykieta „Zobacz”`, data.plansza.zobacz?.etykieta, board.see.etykieta);
  same(`${file} plansza tekst „Zobacz”`, data.plansza.zobacz?.tekst, board.see.tekst);

  const basis = /Podstawa planszy: (.+?)\.\n/.exec(boardBlock);
  sameList(`${file} plansza podstawa`, data.plansza.podstawa, splitList(basis[1]));

  // Napisy przycisków planszy występują w opisie ostatniego etapu.
  const lastStage = stageRows.at(-1).join(' | ');
  for (const button of data.plansza.przyciski) {
    if (!lastStage.includes(`„${button.napis}”`)) {
      problems.push(`${file}: przycisku „${button.napis}” nie ma w opisie etapu planszy`);
    }
  }

  const points = board.sections.reduce((sum, part) => sum + part.punkty.length, 0);
  return `${file}: ${textRows.length} kwestii, ${stageRows.length} etapów, plansza (${points} punktów)`;
}

const lines = [
  checkScene({
    file: 'content/scena1.json',
    heading: '## Scena 1:',
    nextHeading: '## Scena 2:',
    textsHeading: '### Teksty lektora',
    speakerColumn: false,
    briefTitle: 'Świt 14 sierpnia 1980 r., kabina żurawia',
  }),
  checkScene({
    file: 'content/scena2.json',
    heading: '## Scena 2:',
    nextHeading: '## Wspólne nagrania mowy',
    textsHeading: '### Teksty',
    speakerColumn: true,
    briefTitle: 'Pod bramą nr 2, wieczór 27 sierpnia 1980 r.',
  }),
];

// Nagrania mowy: komplet plików z manifestu i żadnych nadmiarowych kwestii w danych.
const manifest = readJson('public/assets/audio/mowa/manifest.json');
const recorded = manifest.pliki.map((entry) => entry.id).sort();
const used = [
  ...Object.keys(readJson('content/scena1.json').teksty),
  ...Object.keys(readJson('content/scena2.json').teksty),
].sort();
sameList('nagrania mowy a kwestie w danych', used, recorded);
for (const entry of manifest.pliki) {
  if (!existsSync(join(root, 'public/assets/audio/mowa', entry.plik))) {
    problems.push(`brak pliku nagrania ${entry.plik} z manifestu`);
  }
}
lines.push(`nagrania mowy: ${recorded.length} plików`);

// Kwestia próbna sceny testowej musi istnieć w danych sceny 1.
const ui = readJson('content/interfejs.json');
if (!readJson('content/scena1.json').teksty[ui.test.kwestia_probna]) {
  problems.push(`content/interfejs.json: kwestia próbna ${ui.test.kwestia_probna} nie istnieje`);
}

// Rejestr faktów: każdy tekst scen ma wiersz w docs/FAKTY_UZYTE.md w tym samym brzmieniu,
// a każdy identyfikator faktu użyty w danych istnieje w karcie faktów.
const register = read('docs/FAKTY_UZYTE.md');
const factCard = read('docs/pakiet/02_KARTA_FAKTOW.md');
let registered = 0;
for (const file of ['content/scena1.json', 'content/scena2.json']) {
  const data = readJson(file);
  const sceneTexts = [
    data.tytul,
    ...Object.values(data.teksty).map((line) => line.tekst),
    ...data.plansza.sekcje.flatMap((part) => part.punkty),
    data.plansza.zobacz.tekst,
  ];
  for (const text of sceneTexts) {
    if (register.includes(`| ${text} |`)) {
      registered += 1;
    } else {
      problems.push(`docs/FAKTY_UZYTE.md: brak wiersza z tekstem „${text}” (${file})`);
    }
  }
  const basis = [
    ...Object.values(data.teksty).flatMap((line) => line.podstawa),
    ...data.plansza.podstawa,
  ];
  for (const id of new Set(basis.join(' ').match(/F\d-\d\d/g))) {
    if (!factCard.includes(`| ${id} |`)) {
      problems.push(`${file}: identyfikatora ${id} nie ma w 02_KARTA_FAKTOW.md`);
    }
  }
}
lines.push(`docs/FAKTY_UZYTE.md: ${registered} tekstów scen ma wiersz w rejestrze`);

console.log('Porównanie tekstów aplikacji z docs/pakiet/03_SCENY.md (znak po znaku)');
for (const line of lines) {
  console.log(`  ${line}`);
}
if (problems.length > 0) {
  console.error(`\nWYNIK: RÓŻNICE (${problems.length})`);
  for (const problem of problems) {
    console.error(`  - ${problem}`);
  }
  process.exit(1);
}
console.log(`WYNIK: ZGODNE (porównano ${comparedCharacters} znaków)`);
