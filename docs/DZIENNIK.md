# Dziennik pracy

Co zrobiono w każdym cyklu. Najnowszy cykl jest na końcu.

## Cykl 1, 24 grudnia 2026 r.: prompt startowy, punkt kontrolny K0

**Stan po cyklu:** wydanie v0.1. Punkt K0 jest gotowy do testu w goglach. Zadania T01–T03 i T09 zrobione, T04–T08 czekają na test.

**Przeczytane i obejrzane:** `AGENTS.md`, całe `docs/pakiet/` (pliki 01–07 i `UZUPELNIENIA.md`), `docs/ref/POCHODZENIE.md` i dziewięć obrazów R1–R9. Nowych obrazów nie generowałem.

**Zrobione:**

- Projekt: IWSDK 1.3.0, Vite, TypeScript, struktura repozytorium z `04_WYMAGANIA_TECHNICZNE.md`.
- Teksty obu scen w `content/scena1.json` i `content/scena2.json` razem z etapami, czasami i warunkami przejść zapisanymi jako automat stanów. Teksty interfejsu w `content/interfejs.json`.
- Kontrola tekstów `npm run sprawdz`: porównanie z `03_SCENY.md` znak po znaku, komplet nagrań mowy, rejestr faktów. Jest pierwszym krokiem budowania.
- Ekran startowy: tytuł, oznaczenie „Wersja B” z jednej stałej w `src/config.ts`, wybór sceny, przycisk „Wejdź do VR”, informacja o sterowaniu, stopka z numerem wydania i skrótem commita.
- Scena testowa: podłoga ze skalą, tablica z trzema wielkościami pisma, dwa przyciski wybierane promieniem, próba mowy z napisami, dźwignia próbna, przerwanie sceny przyciskiem B albo Y z potwierdzeniem.
- Tryb `?debug=1`: nakładka na stronie i panel w scenie; pomiar średniej i 1% najgorszych klatek całej sceny.
- Jawne ustawianie częstotliwości odświeżania sesji i parametr `?hz=`.
- Automatyczne wdrożenie na GitHub Pages: `.github/workflows/pages.yml`.
- `README.md` z adresem, uruchomieniem, wdrożeniem i licencjami bibliotek; polecenia w `AGENTS.md`.
- Pliki robocze: `PLAN.md` (T01–T48), `DECYZJE.md` (D-01–D-21, założenia Z-01–Z-03), `ZASOBY.md`, `FAKTY_UZYTE.md`, `DO_KONSULTANTA.md` (K-01–K-12), `TESTY.md`.

**Sprawdzone bez gogli:** kontrola tekstów zgodna (4703 znaki, 34 teksty w rejestrze faktów), dwie próby negatywne kontroli tekstów, kontrola typów, budowanie (`dist/` 6,0 MB), zbudowana strona w podkatalogu jak na GitHub Pages, ekran startowy w oknie przeglądarki gogli 1280 × 670, przebieg w emulatorze gogli (10 z 10 kontroli), neutralność nazw. Szczegóły i lista tego, czego nie da się sprawdzić bez gogli: `docs/TESTY.md`.

**Poprawione po własnych kontrolach:** łamanie wierszy na ekranie startowym (liczby i skróty odrywały się od swoich słów) oraz nakładka diagnostyczna, która po zakończonej scenie zasłaniała koniec tytułu.

**Przebieg pracy:**

- 0.48: prompt startowy.
- 1.59: student wstrzymał pracę. Zmiany zostały zapisane lokalnie.
- 11.26: student wznowił pracę i wskazał repozytorium tej wersji. Cała dotychczasowa historia zmian trafiła do niego bez zmian w kodzie.
- Wysyłka do repozytorium wymagała nadania wykonawcy prawa zapisu, a pierwsze wdrożenie włączenia GitHub Pages w ustawieniach repozytorium. Oba kroki wykonuje student; drugi jest opisany w `README.md`.
- 13.45: student nadał prawo zapisu, włączył GitHub Pages i zmienił nazwę repozytorium. Adres w `README.md` poprawiony, wszystkie commity wysłane na `main`.

**Zasoby:** obrazy 0/6, modele 3D 0/6, dźwięki 0/6.

**Czas studenta:** poda student w raporcie z testu K0. Limit dla K0: 0:45.

**Commity cyklu:**

| Skrót | Opis |
| --- | --- |
| `dd2a61d` | Konfiguracja projektu: Vite, TypeScript i zestaw IWSDK |
| `318a41e` | Teksty scen i interfejsu w content/ oraz ich porównanie z 03_SCENY.md |
| `1ae3e52` | Czcionka Lato i modele kontrolerów z bibliotek na otwartych licencjach |
| `a49c4b5` | Silnik: tekst w scenie, dźwięk, napisy, dłonie, dźwignia i wygaszanie obrazu |
| `8ede463` | Tryb diagnostyczny ?debug=1 |
| `464ce8c` | Scena testowa, uruchamianie scen i przerwanie sceny |
| `9701c5c` | Ekran startowy z wyborem sceny i wejściem do VR |
| `681d81e` | Wdrożenie na GitHub Pages przez GitHub Actions |
| `7a76531` | README: adres, uruchomienie, wdrożenie i licencje; polecenia w AGENTS.md |
| `da28ec9` | Rejestr faktów i jego kontrola przy budowaniu |
| `0b0ec16` | Plan zadań T01–T48 i decyzje projektowe |
| `a1dc51e` | Łamanie wierszy: krótkie liczby i skróty zostają przy swoich słowach |
| `3f0f50b` | Rejestr zasobów, pytania do konsultanta, testy i dziennik cyklu 1 |
| `5288db6` | Nakładka diagnostyczna: węższa, z dołączoną czcionką, nie zasłania tytułu |
| `e4251a1` | Okno przeglądarki gogli: decyzja D-21 i wynik pomiaru w testach |
| ten commit | README: adres aplikacji po zmianie nazwy repozytorium |

**Otwarte sprawy:**

- Test K0 w goglach. Od wyniku zależą: wielkość pisma napisów (próbki A, B, C), częstotliwość odświeżania (90 albo 72 Hz) i wygoda chwytu dźwigni.
- Założenia Z-02 i Z-03 w `docs/DECYZJE.md` czekają na odpowiedź studenta. Z-01 jest rozstrzygnięte: zespół zmienił nazwę repozytorium.
- Śledzenie dłoni jest włączone jako opcja sesji, ale nie było testowane. Podstawą są kontrolery.
- Ostrzeżenie biblioteki graficznej przy końcu sesji w emulatorze, opisane w `docs/TESTY.md`.

**Następny krok:** po raporcie z testu K0 poprawki i tag `k0`, potem punkt K1: zadania T10–T18.
