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

## Cykl 2, 24–25 grudnia 2026 r.: raport z testu K0, poprawki, pierwsza część punktu K1

**Stan po cyklu:** wydanie v0.2. K0 jest niepotwierdzony, bo raport nie podał liczb klatek; tagu `k0` nie ma. K1 w toku: zadania T11–T14 czekają na test w goglach.

**Raport studenta z testu K0 (24 grudnia, 23.59):**

- Ekran startowy, wejście do VR i przerwanie sceny: bez uwag.
- Najmniejsza linia pisma czytana wygodnie: B. Wszystkie linie ostre.
- Próba dźwięku działa, głośność mowy dobra. Uwaga: „napisy pojawiały się za szybko”.
- Dźwignia działa, ale stoi za daleko.
- Liczb z panelu diagnostycznego brak. Samopoczucie „dobre”. Komunikatów błędów brak.
- Odpowiedzi na pytania: krzesło w scenie 1 obrotowe, OVR Metrics Tool nie ma.

Wyniki krok po kroku i ocena punktu K0 są w `docs/TESTY.md`.

**Poprawione po raporcie:**

- Napisy pokazują się porcjami po jednym albo dwóch zdaniach i zmieniają się w pauzach nagrania (D-23).
- Każda scena ustawia się względem głowy gracza, po chwili bez ruchu głowy, i staje na nowo po wyśrodkowaniu widoku. Dźwignia próbna stoi bliżej (D-24).
- Po wyjściu ze sceny strona pokazuje jeden wiersz z wynikiem, zapamiętany do następnego przebiegu (D-25).
- Wielkość każdego tekstu w scenie wynika z jednej miary, z próbki B (D-22).

**Zrobione z punktu K1, zadania T11–T14:**

- Kabina żurawia z brył, oczy siedzącego gracza 32,4 m nad ziemią (D-30).
- Otoczenie stoczni z brył: plac składowy, pochylnia z kadłubem i podporami, hale, drogi, brama z placem 250 m od żurawia, nabrzeże i woda, trzy sąsiednie żurawie, niebo o świcie (D-27, D-32).
- Obrót żurawia: obraca się otoczenie, kabina stoi nieruchomo względem gracza, najwyżej 6° na sekundę. Uzasadnienie w D-28.
- Trzy dźwignie, OBRÓT, WYSIĘG i HAK, z tabliczkami, podświetleniem i tablicą „Wypróbuj trzy dźwignie” (D-29). Wysięg i hak już działają.
- Szum silników i wibracja dłoni przy ruchu (D-34).
- Dane układu sceny w `content/scena1-uklad.json`.

Sekcja kadłuba leży na placu pod hakiem. Zawiesia i przenoszenie to zadanie T15.

**Decyzje:** D-22–D-34 i dopiski do D-06, D-09, D-11 i D-14. Założenia Z-02 i Z-03 zamknęła odpowiedź studenta; trafiła też do `docs/pakiet/UZUPELNIENIA.md`. Nowe pytanie do konsultanta: K-13.

**Poprawione po własnych kontrolach w trakcie cyklu:**

- Scena była prześwietlona: oświetlenie z otoczenia zapisane w pliku poziomu działało na materiał brył. Usunięte (D-32).
- Wysięgnik zasłaniał prawe okno. Jego przegub jest teraz za kabiną.
- Pierwszy układ, z żurawiem zwróconym na początku w stronę bramy, nie pozwalał zobaczyć ładunku z fotela i zostawiał pusty hak nad drogą. Zmieniony na układ z D-27.
- Panel diagnostyczny zasłaniał bramę widzianą znad pochylni. Stoi teraz w tylnym rogu kabiny (D-26).
- Gracz, który siada dopiero po naciśnięciu „Wejdź do VR”, trafiał obok fotela. Aplikacja czeka teraz na spokojną głowę (D-24).

**Sprawdzone bez gogli:** kontrola tekstów zgodna (4703 znaki), budowanie każdego z commitów kodu, podział napisów na 19 nagraniach (34 porcje, każda granica w pauzie), scena 1 w emulatorze (15 z 15 kontroli), scena testowa na siedząco i na stojąco (6 z 6), siadanie po wejściu do VR, zbudowana strona w podkatalogu (21 z 21), kolejność scen z testu studenta w jednym otwarciu strony (14 z 14), neutralność nazw. Do `docs/TESTY.md` dopisałem też kontrolę wdrożonej strony po cyklu 1 (47 z 47 plików, 14 z 14 kontroli).

**Zasoby:** obrazy 0/6, modele 3D 0/6, dźwięki 0/6. Cała scena 1 w tym wydaniu powstaje w kodzie.

**Czas studenta:** w raporcie „0:5”. Zapis jest niejednoznaczny, więc w następnym raporcie proszę o postać g:mm. Limit dla K0: 0:45.

**Commity cyklu:**

| Skrót | Opis |
| --- | --- |
| `d01fd89` | Silnik: bryły w jednej siatce, położenie głowy, wielkość pisma z odległości, podział kwestii na porcje |
| `dad7d65` | Po teście K0: napisy porcjami w rytm nagrania, sceny ustawiane względem głowy, dźwignia bliżej, wynik sceny w jednym wierszu |
| `fefbcb5` | Scena 1, wersja robocza: kabina na wysokości, otoczenie stoczni, obrót żurawia i trzy dźwignie |
| ten commit | Dokumenty cyklu 2: wyniki testu K0, decyzje D-22–D-34, plan, dziennik, rejestr zasobów |

**Otwarte sprawy:**

- Liczby klatek ze sceny testowej, potrzebne do zaliczenia K0, i pierwsze liczby ze sceny 1.
- Ocena nudności przy obrocie żurawia. D-28 podaje, co zmienię przy ocenie 2 albo 3.
- Czy obracanie się z krzesłem przy nieruchomych pulpitach nie przeszkadza (D-31).
- Czy napisy po zmianie nadążają za lektorem i nie wyprzedzają go.
- Odpowiedź o krześle i OVR Metrics Tool jest w `UZUPELNIENIA.md` tej wersji. Przekazanie jej drugiej wersji należy do studenta.
- Etap S1-4: z położenia nad pochylnią pochód będzie widać 60° w lewo. Sposób pokazania wybiorę w punkcie K2.
- Śledzenie dłoni nadal nie było testowane. Podstawą są kontrolery.
- Nakładka diagnostyczna na stronie z dwoma wierszami „wynik” sięga górnej krawędzi karty „Scena testowa”. Skrócę wiersze, zanim dojdzie wiersz sceny 2.
- Ostrzeżenie biblioteki graficznej przy końcu sesji w emulatorze nadal się pojawia; w goglach student nie zgłosił błędów.

**Następny krok:** po raporcie z testu tag `k0`, jeśli liczby go potwierdzą, i druga część K1: T10 oraz T15–T18.
