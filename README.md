# Sierpień 80 – demo

Aplikacja WebXR na gogle Meta Quest 3. Dokumentacja startowa jest w `docs/pakiet/`, zasady pracy w `AGENTS.md`.

## Adres aplikacji

https://profiteka.github.io/sierpien80-b5.2/

Otwórz adres w przeglądarce Meta Quest na goglach Meta Quest 3, wybierz scenę i naciśnij „Wejdź do VR”. Na zwykłym komputerze ekran startowy działa, a przycisk wejścia do VR jest wyłączony.

Stan prac: wydanie v0.7. Działają ekran startowy, wejście do VR, scena testowa i obie sceny ze wszystkimi etapami. Scena 1: kabina żurawia na wysokości, otoczenie stoczni, trzy dźwignie, przeniesienie sekcji kadłuba z placu na podpory, pomoc dla gracza, sygnalista i rząd strzałek, lektor z napisami, ludzie przy pracy i w grupach, odgłosy stoczni z wyciszeniem, syrena, pochód w stronę bramy i plansza końcowa. Scena 2: tłum pod zamkniętą bramą o zmierzchu, na bramie kwiaty, wianek z kolorowych żarówek i dwie ramy z nieczytelnym wypełnieniem, rozmówcy wskazywani promieniem i spustem, wezwanie przez megafon, kartki w tłumie, brat przy kracie, paczka podawana między prętami i plansza końcowa. Ludzie i otoczenie obu scen są z prostych brył. Gwar i kroki tłumu oraz odległy megafon to nagrania z generatora dźwięku; pozostałe dźwięki tła syntetyzuje przeglądarka. Plan zadań: `docs/PLAN.md`.

### Parametry adresu

| Parametr | Działanie |
| --- | --- |
| `?scene=1`, `?scene=2`, `?scene=test` | Zaznacza scenę na ekranie startowym. Sceny w budowie nie da się zaznaczyć; zaznaczona zostaje wtedy pierwsza dostępna |
| `?debug=1` | Tryb diagnostyczny: klatki na sekundę (teraz, średnio, 1% najgorszych), częstotliwość odświeżania, wywołania rysowania, trójkąty, etap, ostatnie błędy JavaScript. W goglach to panel po lewej stronie gracza (w scenie 1 w lewym tylnym rogu kabiny), na ekranie startowym blok pod stroną, a w podglądzie bez gogli nakładka w rogu. Po wyjściu ze sceny ramka „Do raportu z testu” u góry strony, obok tytułu, pokazuje w tabeli średnią i 1% najgorszych klatek całej sceny oraz częstotliwość odświeżania, po jednym wierszu na scenę; dwanaście ostatnich wpisów zostaje w przeglądarce, a ich szczegóły są na liście pod przyciskiem „Wejdź do VR”. Plansze końcowe obu scen i wiersz pod tablicą sceny testowej pokazują te same liczby. Tryb włącza też odnośnik w stopce strony. W wydaniach roboczych, czyli o numerze zaczynającym się od „v0.”, ramka „Do raportu z testu” i wiersze pomiaru w scenach są widoczne także bez tego parametru |
| `?skip=S1-3` | Scena zaczyna od etapu o podanym identyfikatorze, ze stanem, z jakim gracz doszedłby do niego sam. Działa w obu scenach, na przykład `?scene=2&skip=S2-4`; nieznany identyfikator oznacza etap początkowy |
| `?hz=72`, `?hz=80`, `?hz=90` | Żądana częstotliwość odświeżania sesji VR. Bez parametru aplikacja zaczyna od najwyższej z częstotliwości 90, 80 i 72 Hz, którą zgłaszają gogle, i sama schodzi na następną, jeśli scena jej nie utrzymuje; po najniższej obniża rozdzielczość na brzegach obrazu. Z parametrem częstotliwość i rozdzielczość zostają bez zmian |

Parametry można łączyć, na przykład `?scene=test&debug=1`.

## Uruchomienie na własnym komputerze

Potrzebny jest Node.js 20.19 lub nowszy (zalecaną wersję podaje plik `.nvmrc`) oraz npm.

```bash
git clone <adres tego repozytorium>
cd <folder repozytorium>
npm ci
npm run dev
```

Serwer deweloperski działa pod adresem `https://localhost:8081`. Używa lokalnego certyfikatu, więc przeglądarka poprosi o potwierdzenie. W przeglądarce na komputerze zestaw IWSDK wstawia emulator gogli Quest 3: przycisk „Wejdź do VR” jest aktywny, a głową i kontrolerami steruje się z panelu emulatora. Gogle w tej samej sieci otwierają adres „Network”, który Vite wypisuje po starcie.

### Polecenia

| Polecenie | Co robi |
| --- | --- |
| `npm ci` | Instaluje zależności w wersjach z `package-lock.json` |
| `npm run dev` | Serwer deweloperski z emulatorem gogli: `https://localhost:8081` |
| `npm run sprawdz` | Porównuje teksty z `content/*.json` z `docs/pakiet/03_SCENY.md` znak po znaku i sprawdza rejestr `docs/FAKTY_UZYTE.md` |
| `npm run typecheck` | Kontrola typów TypeScript |
| `npm run format` | Formatowanie kodu |
| `npm run build` | Kontrola tekstów, kontrola typów i budowanie statycznej strony do folderu `dist/` |
| `npm run preview` | Podgląd zbudowanej strony: `https://localhost:8082` |

## Wdrożenie

Wdrożenie jest automatyczne. Każdy push do gałęzi `main` uruchamia `.github/workflows/pages.yml`: instalacja zależności, kontrola tekstów, kontrola typów, budowanie i publikacja folderu `dist/` na GitHub Pages. Gdy teksty różnią się od dokumentacji, budowanie kończy się błędem i nowa wersja się nie publikuje.

Jednorazowa konfiguracja repozytorium: Settings → Pages → Build and deployment → Source: „GitHub Actions”.

Wdrożenie kopii projektu w innym repozytorium:

1. Skopiuj repozytorium na swoje konto i włącz w nim GitHub Pages jak wyżej.
2. Zrób push do `main` albo uruchom zadanie ręcznie: zakładka Actions → „Budowanie i wdrożenie” → „Run workflow”.
3. Po kilku minutach aplikacja jest pod adresem `https://<właściciel>.github.io/<repozytorium>/`.

Aplikacja używa wyłącznie ścieżek względnych i nie łączy się z żadnym zewnętrznym serwerem, więc działa pod dowolnym adresem bez zmian w kodzie. Na innym hostingu wystarczy `npm run build` i skopiowanie zawartości `dist/` na serwer z HTTPS. WebXR wymaga HTTPS.

## Struktura repozytorium

```
AGENTS.md                    zasady pracy i polecenia
README.md                    ten plik
index.html                   strona startowa
iwsdk.config.json            konfiguracja świata i sesji VR
vite.config.ts               budowanie
src/                         kod aplikacji
  index.ts                   wejście: ekran startowy i ładowanie części 3D w tle
  config.ts                  stałe, w tym oznaczenie wersji
  params.ts                  parametry adresu
  start/                     ekran startowy
  app/                       sesja VR, uruchamianie scen, komunikat gotowości, przerwanie sceny
  scenes/                    sceny; scena1/ to kabina, żuraw, dźwignie, ładunek, sygnalista, rząd strzałek, ludzie, tło dźwiękowe, otoczenie i niebo sceny 1;
                             scena2/ to otoczenie bramy, kwiaty i ramy na bramie, światło zmierzchu, niebo, poświaty lamp, tłum, rozmówcy i wskazywanie, paczka, kartki,
                             brat i tło dźwiękowe sceny 2
  engine/                    automat etapów, kolejka lektora, plansza końcowa, tekst w scenie, napisy, dźwięk, nagrania tłumu w pętli, dłonie, dźwignia, wygaszanie, bryły w jednej siatce, postacie rysowane instancjami
  debug/                     tryb diagnostyczny
  types/                     typy danych z content/
content/scena1.json          etapy, czasy, teksty i warunki przejść sceny 1
content/scena1-uklad.json    wymiary i położenia sceny 1: żuraw, ładunek, otoczenie, prowadzenie ładunku
content/scena1-ludzie.json   ludzie sceny 1: miejsca pracy, grupy, pochód, tłum na placu
content/scena2.json          to samo dla sceny 2
content/scena2-uklad.json    wymiary i położenia sceny 2: brama, kwiaty i ramy, budynki, lampy, miejsca ludzi i rozmówców, miejsca gracza, napisy,
                             wskazywanie, paczka, brat, kartki, dźwięki
content/interfejs.json       teksty ekranu startowego i interfejsu
scripts/sprawdz-teksty.mjs   kontrola tekstów
public/assets/models/        modele GLB
public/assets/textures/      tekstury
public/assets/audio/mowa/    wspólne nagrania mowy
public/assets/audio/tlo/     dźwięki tła tej wersji: gwar tłumu, kroki tłumu, odległy megafon bez słów
public/assets/fonts/         czcionka Lato z licencją
public/input-profiles/       modele kontrolerów i dłoni z licencją
docs/pakiet/                 pakiet startowy, bez zmian
docs/ref/                    obrazy referencyjne i ich pochodzenie
docs/                        PLAN, DZIENNIK, DECYZJE, ZASOBY, FAKTY_UZYTE, DO_KONSULTANTA, TESTY
```

## Biblioteki i licencje

Biblioteki, które trafiają do zbudowanej aplikacji:

| Biblioteka | Wersja | Licencja | Do czego służy |
| --- | --- | --- | --- |
| `@iwsdk/core` z modułami `@iwsdk/xr-input`, `@iwsdk/scene-composition` i `@iwsdk/locomotor` | 1.3.0 | MIT | Świat, sesja WebXR, kontrolery i dłonie |
| `three` w wydaniu `super-three` | 0.185.0 | MIT | Grafika 3D |
| `three-mesh-bvh` | 0.9.18 | MIT | Wskazywanie promieniem, zależność zestawu |
| `@pmndrs/pointer-events`, `@pmndrs/handle` | 6.6.32 | MIT | Zdarzenia wskaźnika, zależność zestawu |
| `elics` | 3.4.2 | MIT | Encje i systemy, zależność zestawu |
| `@preact/signals-core` | 1.15.0 | MIT | Sygnały stanu, zależność zestawu |

Narzędzia potrzebne tylko do pracy nad projektem:

| Narzędzie | Wersja | Licencja |
| --- | --- | --- |
| `vite` | 7.3.8 | MIT |
| `@iwsdk/vite-plugin-dev` | 1.3.0 | MIT |
| `typescript` | 5.9.3 | Apache-2.0 |
| `prettier` | 3.8.1 | MIT |
| `@types/three` | 0.185.4 | MIT |

Pliki z otwartych bibliotek dołączone do repozytorium:

| Pliki | Pochodzenie | Licencja |
| --- | --- | --- |
| `public/assets/fonts/*.woff2`, czcionka Lato | pakiet `@fontsource/lato` 5.3.1 | SIL Open Font License 1.1, tekst w `public/assets/fonts/LICENCJA-Lato-OFL.txt` |
| `public/input-profiles/`, modele kontrolerów i dłoni | pakiet `@webxr-input-profiles/assets` 1.0.20 | MIT, tekst w `public/input-profiles/LICENSE.md` |

Zasoby wytworzone w projekcie i wspólne nagrania mowy opisuje `docs/ZASOBY.md`.
