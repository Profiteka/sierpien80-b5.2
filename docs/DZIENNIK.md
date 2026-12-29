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

## Cykl 3, 25 grudnia 2026 r.: raport z testu pierwszej części K1, poprawki, druga część punktu K1

**Stan po cyklu:** wydanie v0.3. K0 jest nadal niepotwierdzony, bo drugi raport też nie podał liczb klatek; tagu `k0` nie ma. K1 w toku: T13 jest zaliczone, a T10, T11 i T14–T18 czekają na test w goglach.

**Raport studenta z testu pierwszej części K1 (25 grudnia, 19.45):**

- Scena testowa: dźwignia za daleko. Napisy idą razem z głosem; uwaga: „mogą być o 0,4s dłuższe przerwy między zadaniami”. Liczb klatek brak.
- Scena 1, krok „siedzę w kabinie, podłoga pod stopami, horyzont nieruchomy”: NIE. Dźwignie za daleko. Student użył przycisku Meta.
- Chwyt bez pomocy: TAK. Tablica i tabliczki czytelne: TAK. Pola o tym, co robi każda dźwignia, zostały puste.
- Obrót płynny, kabina nieruchoma, nudności 0, prędkość dobra.
- Nic nie miga i nie znika. Pytania o bramę i o pulpity przy obrocie z krzesłem: brak informacji.
- Liczb ze sceny 1 brak. Samopoczucie: „3 - dobre”. Komunikatów błędów brak.

Wyniki krok po kroku, ocena zadań i punktu K0 są w `docs/TESTY.md`.

**Poprawione po raporcie:**

- Komunikat „Zanim zaczniesz”: scena staje wokół gracza po naciśnięciu spustu, a dźwignie tam, gdzie gracz trzyma dłonie. Położenie domyślne jest o 7 cm bliżej (D-35).
- Dłoń chwyta gałkę z 16 cm, a wychylenie liczy się od miejsca chwytu (D-36).
- Skok położenia głowy, na przykład po wyśrodkowaniu widoku przyciskiem Meta, ustawia scenę na nowo (D-37).
- Przerwy między zdaniami lektora są dłuższe o 0,4 s; pliki nagrań zostają bez zmian (D-38).
- Liczby do raportu: ramka na stronie, tablica w scenie testowej, wiersz na planszy końcowej i odnośnik trybu diagnostycznego w stopce (D-39).
- Częstotliwość odświeżania wybiera aplikacja w trakcie sceny: zaczyna od 90 Hz i schodzi na 80, a potem na 72 Hz, gdy scena stale nie nadąża. Próg zapisany wcześniej w D-06 był za ostry; poprawka i powód są w D-40.

**Zrobione z punktu K1, zadania T10 i T15–T18:**

- Automat etapów czytany z `content/scena*.json`, zmiany etapów przez wygaszenie, parametr `?skip=` (D-41).
- Sekcja kadłuba na czterech zawiesiach, przenoszona z placu na podpory: wysokość bezpieczna, znacznik celu, ślad pod ładunkiem, potwierdzenie odłożenia (D-42, D-45).
- Pomoc: podpowiedź następnego ruchu po 15 s, powtórka polecenia przez lektora po kolejnych 15 s, dokończenie przez scenę po 75 s (D-43).
- Sygnalista z tarczami i strzałki na placu (D-44).
- Pomiar płynności całej sceny, z liczbami na planszy końcowej (D-39, D-40).

**Zrobione przed czasem z punktu K2:** kwestie L1-01–L1-07 z napisami w stałym miejscu kabiny, syrena z sąsiedniego żurawia i plansza końcowa z przyciskami (D-45, D-46). Automat etapów i pomoc nie działają bez lektora, więc nie było sensu tego rozdzielać. Ludzi, pochodu i odgłosów pracy jeszcze nie ma.

**Decyzje:** D-35–D-46 i dopiski do D-06, D-11, D-13, D-18, D-22, D-24, D-25, D-29 i D-33.

**Poprawione po własnych kontrolach w trakcie cyklu:**

- Sygnalista stał przed wiszącą sekcją i nie było go widać z fotela. Stoi teraz za miejscem startu ładunku, a obok niego leżą strzałki (D-44).
- Spust naciśnięty przy komunikacie „Zanim zaczniesz” mógł od razu chwycić dźwignię. Scena czeka teraz, aż stanie wokół gracza (D-35).
- Podpowiedzi miały mniejsze pismo niż napisy. Mają teraz to samo, liczone dla 1,5 m (D-45).
- Pierwsza wersja wyboru częstotliwości schodziła na 72 Hz już przy 1% spóźnionych klatek. Przy 72 Hz średnia nie ma zapasu nad wymaganymi 72 kl./s, więc próg jest teraz dużo wyższy, a po drodze jest 80 Hz (D-40).
- Wpis w ramce „Do raportu z testu” był jednym długim wierszem. Jest teraz krótki wiersz do przepisania i drobny wiersz szczegółów (D-39).

**Sprawdzone bez gogli, po ostatniej zmianie kodu:** kontrola tekstów zgodna (4703 znaki), budowanie każdego z commitów kodu, scena 1 z dźwigniami od wejścia do „Jeszcze raz” (9 z 9 kontroli), scena 1 bez ruchu gracza (9 z 9), sześć adresów z `?skip=` (6 z 6), scena testowa z komunikatem gotowości (7 z 7), przerwy między zdaniami na 19 nagraniach, zbudowana strona w podkatalogu (35 z 35), neutralność nazw. Do `docs/TESTY.md` dopisałem też kontrolę wdrożonej strony po cyklu 2 (47 z 47 plików, 21 z 21 kontroli).

**Zasoby:** obrazy 0/6, modele 3D 0/6, dźwięki 0/6. Syrena i dźwięk potwierdzenia są syntetyzowane w przeglądarce, a nowe bryły powstają w kodzie.

**Czas studenta:** 0:20 według raportu z 25 grudnia. Limit dla K0: 0:45, dla K1: 1:45.

**Commity cyklu:**

| Skrót | Opis |
| --- | --- |
| `c138547` | Silnik: automat etapów, kolejka lektora, plansza końcowa, przerwy między zdaniami, chwyt dźwigni liczony od miejsca chwytu |
| `3158578` | Scena 1: sygnalista z tarczami i strzałkami na placu, najniższe dozwolone położenie haka |
| `cdf44a0` | Druga część K1: komunikat gotowości, ładunek z placu na podpory, pomoc, etapy z parametrem ?skip=, liczby do raportu |
| `b33a805` | Częstotliwość odświeżania: kroki 90, 80 i 72 Hz, zejście dopiero wtedy, gdy scena stale nie nadąża |
| ten commit | Dokumenty cyklu 3: wyniki testu pierwszej części K1, decyzje D-35–D-46, plan, dziennik, rejestry |

**Otwarte sprawy:**

- Liczby klatek ze sceny testowej, potrzebne do zaliczenia K0, i pierwsze liczby ze sceny 1.
- Czy „przerwy między zadaniami” to przerwy między zdaniami lektora i czy wolno je wydłużać przy odtwarzaniu, skoro nagrania są wspólne dla obu wersji (D-38). Pytanie zadałem studentowi.
- Co dokładnie nie przeszło w kroku „siedzę w kabinie, podłoga pod stopami, horyzont nieruchomy”. Pytanie zadałem studentowi; następny test rozdziela ten krok na trzy odpowiedzi.
- Czy wygaszenie przy zmianie etapu S1-2 na S1-3, które wypada w trakcie obrotu, nie myli gracza (D-41).
- Czy sygnalistę i strzałki widać z fotela w goglach (D-44).
- Lektor mówi w tym wydaniu o pochodzie, którego jeszcze nie widać. Ludzie i odgłosy pracy to cykl 4.
- Etap S1-4: z położenia nad pochylnią pochód będzie widać 60° w lewo. Sposób pokazania wybiorę razem z pochodem.
- Pytania o bramę i o pulpity przy obrocie z krzesłem zostały bez odpowiedzi; wracają w teście K2.
- Dłuższe przerwy między zdaniami a krótkie kwestie postaci w scenie 2 (D-38).
- Przeglądarka gogli a zdarzenie `reset`: bez potwierdzenia w dokumentacji Mety (D-37).
- Śledzenie dłoni nadal nie było testowane. Komunikat gotowości czeka na spust; bez kontrolerów scena zaczyna się sama po 30 s.
- Ostrzeżenie biblioteki graficznej przy końcu sesji w emulatorze nadal się pojawia; w goglach student nie zgłosił błędów.

**Następny krok:** po raporcie z testu tag `k0`, jeśli średnia w scenie testowej wyniesie co najmniej 72 kl./s, i tag `k1`, jeśli test potwierdzi kabinę, dźwignie i przeniesienie ładunku. Potem cykl 4: ludzie w etapach S1-3 i S1-4 oraz odgłosy pracy.

## Cykl 4, 26 grudnia 2026 r.: raport z testu drugiej części K1, poprawki, pierwsza część punktu K2

**Stan po cyklu:** wydanie v0.4. K1 jest zaliczony; tagu `k1` nie udało się wysłać ze środowiska wykonawcy, więc commit tego punktu jest zapisany niżej. K0 jest nadal niepotwierdzony, bo trzeci raport też nie podał liczby klatek; tagu `k0` nie ma. K2 w toku: scena 1 ma wszystkie etapy, z ludźmi i dźwiękiem tła, i czeka na test w goglach.

**Raport studenta z testu drugiej części K1 (26 grudnia, 11.59):**

- Scena testowa: tablica „Zanim zaczniesz” czytelna, gałka przy dłoni, przerwy między zdaniami dobre, napisy razem z głosem. Wiersz z liczbami się nie pojawił.
- Scena 1: podłoga kabiny na wysokości prawdziwej podłogi: TAK. Horyzont nieruchomy: TAK. Gałki przy dłoniach: TAK. Pole „Kabina wokół mnie” zostało bez wyboru. Student użył przycisku Meta.
- Trzy dźwignie opisane trafnie własnymi słowami. Napisy lektora czytelne.
- Sygnalista i strzałki: „NIE, mało intuicyjne”. Podpowiedź po kilkunastu sekundach: TAK.
- Wygaszenie w połowie drogi: „przeszkadza”. Syrena: „dobra”.
- Sekcję student odłożył sam. Potwierdzenie odłożenia: „nie wiem”. Plansza końcowa czytelna, ale za wysoko.
- Liczb ze sceny 1 brak. Oczy 1 m nad podłogą. Nudności 0. Komunikatów błędów brak.
- Pole „stopka strony”: „nie rozumiem o co chodzi”, z prośbą o krótką wiadomość, jak to ustawić.
- Odpowiedzi na pytania: przerwy między zdaniami wolno wydłużać przy odtwarzaniu; w kroku 5 poprzedniego testu „kabina po bokach lekko "flickuje"”.

Wyniki krok po kroku, ocena zadań oraz punktów K0 i K1 są w `docs/TESTY.md`.

**Poprawione po raporcie:**

- Liczby do raportu widać bez dopisków w adresie. Ramka pod przyciskiem „Wejdź do VR” jest w wydaniach roboczych widoczna zawsze, a jej pierwszy wiersz to numer wydania i skrót commita (D-48).
- Migotanie boków kabiny: scena rysuje pełną rozdzielczość w całym polu widzenia. Obniżona rozdzielczość brzegów wraca dopiero wtedy, gdy scena nie nadąża nawet przy 72 Hz (D-47).
- Prowadzenie ładunku: sygnalista stoi po lewej stronie wiszącej sekcji, a od niego do ramy na pochylni biegnie rząd żółtych strzałek (D-49).
- Zmiana etapu w połowie drogi: wygaszenie skrócone z 0,4 s do 0,15 s (D-50).
- Potwierdzenie odłożenia: zielony znak nad sekcją, zielona rama, dźwięk, którego lektor nie ścisza, dłuższa wibracja i napis od razu (D-51).
- Plansza końcowa stoi w kabinie, na wysokości oczu gracza (D-52).

**Zrobione z punktu K2, zadania T21, T22, T24 i T25:**

- Postacie rysowane instancjami: jedna siatka postaci bez twarzy i jedna siatka dalekich sylwetek, razem dwa wywołania rysowania na oko. Chód liczy karta graficzna (D-53).
- Etapy S1-1 i S1-2: 39 ludzi przy pracy. Etap S1-3: ludzie odchodzą od pracy i zbierają się w siedmiu grupach, a z hal dochodzą 22 osoby (D-54).
- Etap S1-4: żuraw staje zwrócony w stronę bramy, drogą idzie pochód, z siedmiu miejsc dochodzą do niego ludzie, a na placu przed bramą rośnie tłum dalekich sylwetek (D-55).
- Odgłosy stoczni syntetyzowane w przeglądarce: praca z dziewięciu kierunków, wyciszenie w etapie S1-3, głos z głośników bez słów, kroki i gwar pochodu (D-56).
- Dane ludzi są w `content/scena1-ludzie.json`, a dane prowadzenia w `content/scena1-uklad.json`.

Scena 1 ma tym samym wszystkie etapy z `03_SCENY.md`. Test tego cyklu jest jej pełnym przejściem.

**Decyzje:** D-47–D-56 i dopiski do D-07, D-13, D-32, D-38, D-39, D-40, D-41, D-44, D-45 i D-46. Założenia Z-04 i Z-05 zamknęła odpowiedź studenta; odpowiedź o przerwach trafiła też do `docs/pakiet/UZUPELNIENIA.md`. Nowe pytania do konsultanta: K-15, K-16 i K-17; K-07 uzupełnione o kolory postaci.

**Poprawione po własnych kontrolach w trakcie cyklu:**

- Przy starcie od etapu S1-5 plansza końcowa brała wysokość oczu sprzed ustawienia sceny wokół gracza. Ustawia się teraz także po każdym ustawieniu sceny (D-52).
- Pas strzałek przecinał stos blach i miejsce jednej grupy ludzi. Oba przesunięte (D-49).
- W etapie S1-4 liny i hak zasłaniały plac przed bramą. Żuraw staje 10° w prawo od kierunku na bramę, z hakiem wysoko (D-55).
- Napis potwierdzenia odłożenia czekał na koniec kwestii lektora. Staje teraz nad napisami (D-51).

**Sprawdzone bez gogli, po ostatniej zmianie kodu:** kontrola tekstów zgodna (4703 znaki), budowanie każdego z pięciu commitów kodu, ekran startowy i liczby bez dopisków w adresie (5 z 5 kontroli), scena testowa (7 z 7), scena 1 z dźwigniami od wejścia do „Jeszcze raz” (12 z 12), scena 1 bez ruchu gracza (11 z 11), sześć adresów z `?skip=` (6 z 6), zbudowana strona w podkatalogu (40 z 40), głośność nagrań mowy i tła, mapa tras ludzi, neutralność nazw. Do `docs/TESTY.md` dopisałem też kontrolę wdrożonej strony po cyklu 3 (47 z 47 plików, 35 z 35 kontroli).

**Zasoby:** obrazy 0/6, modele 3D 0/6, dźwięki 0/6. Postacie, strzałki i znak potwierdzenia powstają w kodzie, a całe tło dźwiękowe syntetyzuje przeglądarka.

**Czas studenta:** 0:30 według raportu z 26 grudnia. Limit dla K0: 0:45, dla K1: 1:45, dla K2: 2:45.

**Punkt kontrolny K1:** commit `b35baaa`, wydanie v0.3. Wysłanie tagu `k1` serwer odrzucił (odpowiedź 403), a środowisko wykonawcy nie pozwoliło założyć go inną drogą. Zgodnie z `05_PROTOKOL_PRACY.md` zapisuję więc skrót commita tego punktu. Tag `k1` na tym commicie zakłada student albo, po jego zgodzie, wykonawca.

**Commity cyklu:**

| Skrót | Opis |
| --- | --- |
| `b9a6376` | Liczby do raportu widoczne bez ?debug=1 w wydaniach roboczych, pełna rozdzielczość brzegów obrazu, wydanie v0.4 |
| `1c6b934` | Silnik: postacie rysowane instancjami, losowość z ziarnem, wyjście dla dźwięków syntetyzowanych, odstęp przycisków planszy |
| `b16d7fc` | Scena 1: dane i moduły ludzi, tła dźwiękowego i śladu strzałek |
| `b4d1a03` | Scena 1: grupy ludzi w S1-3, pochód w S1-4, odgłosy stoczni z wyciszeniem, ślad strzałek, potwierdzenie odłożenia, plansza na wysokości oczu |
| `588b8e9` | Silnik dźwięku: usunięty nieużywany sygnał dwóch tonów |
| ten commit | Dokumenty cyklu 4: wyniki testu drugiej części K1, decyzje D-47–D-56, plan, dziennik, rejestry |

**Otwarte sprawy:**

- Liczby klatek ze sceny testowej, potrzebne do zaliczenia K0, i pierwsze liczby ze sceny 1. Od nich zależy też, czy pełna rozdzielczość brzegów oraz do 520 postaci i ok. 1400 sylwetek mieszczą się w 72 kl./s.
- Chód postaci liczy program wierzchołków, a gogle rysują oba oczy naraz. Emulator tego trybu nie używa, więc pierwsze potwierdzenie da test w goglach.
- Czy boki kabiny przestały migać. Jeśli nie, to kiedy migają.
- Po co student użył przycisku Meta (D-37) i czy kabina stoi wokół niego ze wszystkich stron.
- Czy rząd strzałek i sygnalista są zrozumiałe, czy mgnienie jeszcze przeszkadza, czy potwierdzenie odłożenia jest zauważalne i czy plansza stoi na dobrej wysokości.
- Czy słychać, że odgłosy pracy cichną, i czy głos z głośników jest słyszalny, a zarazem niezrozumiały.
- Znane ograniczenie: gdy gracz skończy etap S1-3 bardzo szybko, część ludzi idzie do pochodu po prostej i może przejść przez przeszkodę (D-54).
- Odpowiedź o przerwach między zdaniami jest w `UZUPELNIENIA.md` tej wersji. Przekazanie jej drugiej wersji należy do studenta.
- Pytanie o pulpity przy obrocie z krzesłem nadal bez odpowiedzi. Brama wraca w teście przy pochodzie.
- Dłuższe przerwy między zdaniami a krótkie kwestie postaci w scenie 2 (D-38).
- Przeglądarka gogli a zdarzenie `reset`: bez potwierdzenia w dokumentacji Mety (D-37).
- Śledzenie dłoni nadal nie było testowane.
- Ostrzeżenie biblioteki graficznej przy końcu sesji w emulatorze nadal się pojawia; w goglach student nie zgłosił błędów.

**Następny krok:** po raporcie z testu tag `k0`, jeśli średnia w scenie testowej wyniesie co najmniej 72 kl./s, i tag `k2`, jeśli test potwierdzi listę „Test odbioru sceny 1” i płynność sceny 1. Potem pierwsza część K3: przestrzeń sceny 2 z brył, światło zmierzchu i tłum (T28–T30).

## Między cyklami, 28 grudnia 2026 r.: instrukcja testu krok po kroku

28 grudnia o 16.02 student poprosił o opis testu krok po kroku i o szablon raportu do uzupełnienia. Odpowiedziałem instrukcją, w której każdy krok to jedna czynność nazwana słowami z ekranu, i formularzem, w którym każde pole to T, N, liczba albo jedno z podanych słów. Niczego nie zmieniłem w repozytorium ani we wdrożonej stronie, więc nie liczę tej wymiany jako cyklu. Raport z 17.20 jest wypełnionym formularzem. Wniosek na następne cykle: blok TEST DLA STUDENTA i formularz w bloku NASTĘPNY PROMPT mają tę samą, prostą postać.

## Cykl 5, 28 grudnia 2026 r.: raport z testu pierwszej części K2, poprawki, pierwsza część punktu K3

**Stan po cyklu:** wydanie v0.5. K2 jest zaliczony; commit tego punktu jest zapisany niżej, a tag `k2` zakłada student. K0 jest nadal niepotwierdzony, bo czwarty raport też nie podał liczby klatek ze sceny testowej; tagu `k0` nie ma. K3 w toku: podgląd sceny 2 z przestrzenią, światłem i tłumem czeka na test w goglach.

**Raport studenta z testu pierwszej części K2 (28 grudnia, 17.20), wydanie v0.4:**

- Scena 1 przeszła w całości: wszystkie siedem punktów listy „Test odbioru sceny 1” ma odpowiedź T. Sekcję student odłożył sam i zauważył potwierdzenie.
- Liczby z planszy końcowej: średnio 89,9 kl./s, 1% najgorszych 68,3, „rysowanie do 27”.
- Ramy okien po bokach już nie migają. Sygnalista i strzałki są zrozumiałe bez pomocy. Plansza końcowa stoi „dobrze”. Głos z głośników: „słyszę bez słów”.
- Mrugnięcie obrazu w połowie drogi: „przeszkadza”, drugi raz.
- Wiersz wydania, wcześniejsze liczby i liczby sceny testowej: „brak”. Pole czasu studenta puste.
- Nudności 0, komunikatów błędów brak, przycisk Meta nieużyty.

Wyniki krok po kroku, ocena zadań oraz punktów K0 i K2 są w `docs/TESTY.md`.

**Poprawione po raporcie:**

- Liczby do raportu stoją tam, gdzie tester patrzy: tabela w ramce „Do raportu z testu” u góry ekranu startowego i wiersz pod tablicą główną sceny testowej. Po scenie strona staje przewinięta do góry. Pomiar zapisuje się też przy „Dalej” i „Jeszcze raz”, a pomiary starszych wydań zostają w tabeli (D-57).
- Zmiana etapu w połowie drogi: przygasa tylko świat za oknami kabiny; kabina, dźwignie i napisy zostają widoczne (D-59).

**Zrobione z punktu K3, zadania T28, T29 i T30:**

- Scena 2 jest dostępna jako podgląd, z dopiskiem na karcie, pulpitem z pomiarem i przyciskiem powrotu. „Dalej” po scenie 1 otwiera ten podgląd (D-58).
- Przestrzeń z brył: brama z prętów między słupami z latarniami, mur, biuro przepustek z dwiema płytami z samych kresek, słup z głośnikami tubowymi, wianek kolorowych żarówek, sylwetki stoczni i miasta w tle. Wymiary i położenia są w `content/scena2-uklad.json` (D-60).
- Światło zmierzchu zapisane w wierzchołkach: niebo, łuna i 11 lamp, do tego poświaty lamp i granatowe niebo. Całe otoczenie to jedno wywołanie rysowania i nic nie zmienia się w czasie (D-61).
- Tłum instancjami: 290 postaci przed bramą, kobiety i mężczyźni z własnymi kolorami ubrań, i 20 stoczniowców za bramą; trzy wywołania rysowania na oko (D-62).
- Miejsca dwunastu rozmówców, wolne pasy widoczności i wolne przejście do kraty są już w danych (D-63). Gracz siedzący patrzy z wysokości stojącego człowieka (D-64).

**Decyzje:** D-57–D-65 i dopiski do D-13, D-14, D-21, D-39, D-41, D-48, D-50 i D-53. Nowe pytania do konsultanta: K-18, K-19 i K-20; K-04, K-07, K-10 i K-12 uzupełnione o stan sceny 2.

**Poprawione po własnych kontrolach w trakcie cyklu:**

- Nakładka diagnostyczna zasłaniała na ekranie startowym przycisk „Wejdź do VR”, a po przesunięciu przycisk podglądu. Jest teraz blokiem pod stroną (D-57).
- Wiersz pomiaru na pulpicie sceny 2 łamał się w połowie liczb.
- Najbliższe postacie stały 1,3–1,8 m od gracza. Miejsca rozmówców są teraz w danych, 2,3–4,1 m od gracza (D-63).
- Światło było płaskie, a lampy wyglądały jak jasne klocki. Doszły poświaty i ciemniejsze niebo (D-61).
- Maszt statku w tle i słup głośników przypominały z daleka krzyż. Obie bryły mają nowy kształt (D-65).

**Sprawdzone bez gogli, po ostatniej zmianie kodu:** kontrola tekstów zgodna (4703 znaki), budowanie i formatowanie każdego z czterech commitów kodu osobno, zbudowana strona w podkatalogu (48 z 48), scena testowa (3 z 3), scena 1 z dźwigniami i „Dalej” (13 z 14; czternasty warunek zawiódł z winy automatu), scena 1 bez ruchu gracza z „Dalej” i przerwaniem sceny 2 (13 z 13), sześć adresów z `?skip=` (6 z 6), scena 2 na stojąco i na siedząco, podgląd sceny 2 bez gogli, rachunek rozstawienia tłumu, neutralność nazw. Do `docs/TESTY.md` dopisałem też kontrolę wdrożonej strony po cyklu 4 (47 z 47 plików, 40 z 40 kontroli).

**Zasoby:** obrazy 0/6, modele 3D 0/6, dźwięki 0/6. Cała scena 2 powstaje w kodzie: bryły, światło w wierzchołkach, postacie.

**Czas studenta:** nieznany; raport z 28 grudnia zostawił to pole puste. Ostatnia wartość: 0:30 z 26 grudnia. Limit dla K0: 0:45, dla K2: 2:45, dla K3: 3:30.

**Punkt kontrolny K2:** commit `be1e799`, wydanie v0.4. Środowisko wykonawcy nie może wysłać tagu, więc zgodnie z `05_PROTOKOL_PRACY.md` zapisuję skrót commita tego punktu, a tag `k2` zakłada na nim student. Tag `k1` na commicie `b35baaa` student założył 26 grudnia 2026 r.

**Commity cyklu:**

| Skrót | Opis |
| --- | --- |
| `322d5b7` | Silnik: trzy sylwetki postaci, własne kolory ubrań i kołysanie stojących, przemalowanie brył, wspólne wyszukiwanie tła sceny |
| `db92b64` | Scena 1: przy wejściu w etap S1-3 przygasa tylko świat za oknami kabiny |
| `5d2ff67` | Liczby do raportu: tabela u góry ekranu startowego, wiersz pod tablicą sceny testowej, pomiar zapisywany także przy „Dalej”; wydanie v0.5 |
| `dab8a14` | Scena 2: podgląd przestrzeni z brył, światło zmierzchu zapisane w wierzchołkach, tłum rysowany instancjami |
| ten commit | Dokumenty cyklu 5: wyniki testu pierwszej części K2, decyzje D-57–D-65, plan, dziennik, rejestry |

**Otwarte sprawy:**

- Średnia liczba klatek w scenie testowej, potrzebna do zaliczenia K0.
- Pierwszy pomiar sceny 2 w goglach: 310 postaci, światło w wierzchołkach, poświaty. Gdy średnia spadnie poniżej 72 kl./s, zmniejszam liczbę postaci w danych.
- Czy przygaszenie świata za oknami przeszkadza mniej niż wygaszenie całego obrazu. To złagodzenie zasady z `03_SCENY.md` w jednym miejscu, opisane w D-59.
- Czy proporcje bramy, odległość ludzi i światło wieczoru wyglądają naturalnie i czy kołysanie postaci nie męczy.
- Własne kolory ubrań i kołysanie liczy program wierzchołków, a gogle rysują oba oczy naraz. Emulator tego trybu nie używa. Chód w scenie 1, zrobiony tym samym sposobem, test z 28 grudnia potwierdził; nowe atrybuty potwierdzi dopiero test sceny 2.
- Czas studenta od 26 grudnia.
- Znane ograniczenie z D-54, czyli ludzie idący do pochodu po prostej: bez zmian.
- Odpowiedź o przerwach między zdaniami jest w `UZUPELNIENIA.md` tej wersji. Przekazanie jej drugiej wersji należy do studenta.
- Dłuższe przerwy między zdaniami a krótkie kwestie postaci w scenie 2 (D-38).
- Przeglądarka gogli a zdarzenie `reset` (D-37) i śledzenie dłoni: nadal nietestowane.
- Ostrzeżenie biblioteki graficznej przy końcu sesji w emulatorze nadal się pojawia; w goglach student nie zgłosił błędów.

**Następny krok:** po raporcie z testu tag `k0`, jeśli średnia w scenie testowej wyniesie co najmniej 72 kl./s. Potem druga część K3: dwunastu rozmówców wskazywanych promieniem i spustem (T31) oraz paczka w dłoni i krata bramy (T32).

## Między cyklami, 28 grudnia 2026 r.: odnośnik i instrukcja założenia tagu

28 grudnia o 18.59, dwie minuty po odpowiedzi z cyklu 5, student poprosił o odnośnik i instrukcję założenia tagu. Odnośnik i trzy kroki były w tamtej odpowiedzi, ale w środku bloku PLIKI. Odpowiedziałem krótką wiadomością z odnośnikiem do formularza wydania na GitHubie i z ponumerowanymi krokami na samej górze. Niczego nie zmieniłem w repozytorium ani we wdrożonej stronie, więc nie liczę tej wymiany jako cyklu. Tag `k2` student założył tego samego wieczoru; sprawdziłem, że wskazuje commit `be1e799`. Wniosek na następne cykle: to, co student ma zrobić sam poza testem w goglach, stoi na początku odpowiedzi jako osobne, ponumerowane kroki z odnośnikiem.

## Cykl 6, 29 grudnia 2026 r.: raport z testu pierwszej części K3, poprawki, druga część punktu K3

**Stan po cyklu:** wydanie v0.6. K0 jest zaliczony; commit tego punktu jest zapisany niżej, a tag `k0` zakłada student. K3 w toku: pierwsza część (T28–T30) jest zaliczona, druga (T31, T32) czeka na test w goglach razem z pierwszym pełnym przebiegiem sceny 2.

**Raport studenta z testu pierwszej części K3 (28 grudnia, 22.10), wydanie v0.5:**

- Scena testowa: średnio 89,9 kl./s, 1% najgorszych 77,7. To liczba, której brakowało do K0. W kolumnie „odświeżanie” stało „brak info”.
- Scena 2, oglądana na stojąco i na siedząco: średnio 89,9 kl./s, 1% najgorszych 72,8. Brama, proporcje, żarówki, nieczytelne płyty, wieczorne światło i odległość ludzi: wszystko T albo „dobrze”. Jedna uwaga: „migają fryzury mężczyzn”.
- Scena 1: przygaszenie świata za oknami w połowie drogi „przeszkadza”, choć kabina i dźwignie były cały czas widoczne. To trzecia taka odpowiedź.
- Uwagi do dźwięku sceny 1: „dzwiek przy zbieraniu sie ludzi brzmi jak kosmita” i „chód tłumu brzmi jak nieprzyjemne stukanie a nie jak chód”.
- Nudności: 1.5, po trzech raportach z 0. Komunikatów błędów brak.
- Tag `k2` założony. Pole czasu studenta puste.

Wyniki krok po kroku, ocena zadań oraz punktów K0 i K3 są w `docs/TESTY.md`.

**Poprawione po raporcie:**

- Fryzury: przód bryły włosów leżał w jednej płaszczyźnie z czołem, więc karta graficzna rysowała obie ściany na zmianę. Głowa kończy się teraz tam, gdzie zaczynają się włosy (dopisek do D-62).
- Kolumna „odświeżanie” zawsze ma wartość: częstotliwość podaną przez gogle, ocenioną z czasów klatek albo napis „gogle nie podały” (D-68).
- Zmiana etapu S1-2 → S1-3 nie zmienia już obrazu. To świadome odstępstwo od `03_SCENY.md` w jednym miejscu, po trzech testach z odpowiedzią „przeszkadza” (D-66).
- Gwar i kroki tłumu pochodzą z dwóch nagrań z generatora dźwięku zamiast z syntezy. Syntetyczny głos z głośników zniknął ze sceny 1 (D-67).

**Zrobione z punktu K3, zadania T31 i T32, oraz z wyprzedzeniem z punktu K4, zadania T33–T37 i T39:**

- Scena 2 przechodzi etapy S2-1–S2-5 według danych, tym samym automatem co scena 1. Rozmówców i paczkę da się ocenić tylko w biegu sceny, więc zamiast próbnych odpowiedzi powstał od razu cały przebieg (D-69).
- Trzy miejsca gracza: na placu, pod bramą i przy kracie. Scena przesuwa się pod graczem tylko przy wygaszonym obrazie (D-70).
- Rozmówcy: dwanaście osób w tłumie i stoczniowiec za kratą mają nad głową jasny dymek. Wskazanie promieniem i spust dają podświetlenie, dźwięk, wibrację i odpowiedź. Pomoc po 15, 30 i 75 s (D-71).
- Napisy stają przed graczem w chwili, gdy zaczyna się kwestia; przy kracie stoją za prętami (D-72).
- Dźwięk: głosy postaci z kierunku mówiącego, wezwanie M2-01 przez efekt megafonu od strony głośników, gwar i kroki w tle, co kilkadziesiąt sekund odległy megafon bez słów (D-73).
- Kartki: cztery gładkie prostokąty wędrują w tłumie od postaci do postaci. Po wezwaniu lektor milczy 6 s, żeby gracz zdążył je zobaczyć (D-74).
- Brat podchodzi do kraty i macha. Paczka w lewej dłoni przechodzi do niego, gdy dotknie prętów; po 45 s scena podaje ją sama (D-75).
- Plansza końcowa z przyciskami „Zakończ” i „Jeszcze raz” (D-76). „Dalej” po scenie 1 zaczyna scenę 2.

**Decyzje:** D-66–D-76 i dopiski do D-13, D-14, D-41, D-50, D-56 i D-58–D-65. Nowe założenie Z-06: odległy głos z megafonu bez słów, wytworzony generatorem jako tło, nie jest „nagraniem mowy” w rozumieniu `05_PROTOKOL_PRACY.md`; pytanie o to jest w odpowiedzi dla studenta. Nowe pytania do konsultanta: K-21 (jak wiadomości wychodziły przez bramę), K-22 (jak przekazywano paczki) i K-23 (jak pytano o ludzi ze stoczni); K-04, K-07, K-10 i K-16 uzupełnione o stan wydania v0.6.

**Poprawione po własnych kontrolach w trakcie cyklu:**

- Sznurek paczki, zawiązany na krzyż, tworzył na jej wierzchu znak. Paczka ma dwie równoległe opaski (D-75).
- Nagranie odległego megafonu z generatora zawierało pojedyncze zrozumiałe słowa. W repozytorium jest postać przetworzona, z której nie da się złożyć słowa (D-73).
- Nagranie kroków ma pojedyncze ostre uderzenia. Aplikacja ogranicza szczyty i odtwarza nagranie w warstwach (D-67).
- Pliki dźwięku z generatora miały zapisane opisy pochodzenia; w repozytorium jest sam dźwięk, a pochodzenie opisuje `docs/ZASOBY.md`.
- Serwer kopii roboczej do prób w emulatorze nie zatrzymywał się między próbami. Żeby wynik nie zależał od jego pamięci, komplet prób powtórzyłem po ostatniej zmianie kodu na serwerze uruchomionym od nowa.

**Sprawdzone bez gogli, po ostatniej zmianie kodu:** kontrola tekstów zgodna (4703 znaki), budowanie i formatowanie każdego z czterech commitów kodu osobno, a w emulatorze gogli, na kopii końcowego kodu i na serwerze uruchomionym od nowa: scena 2 na stojąco (19 z 19) i na siedząco (19 z 19), scena 2 bez działania gracza (2 z 2; plansza po 3 min 15 s), adresy z `?skip=` w scenie 2 i przyciski planszy (10 z 10), scena 2 bez `?debug=1` (3 z 3), scena 1 z dźwigniami, „Dalej” i przerwaniem sceny 2 (16 z 16), scena 1 bez działania gracza (13 z 13), sześć adresów z `?skip=` w scenie 1 (6 z 6), scena testowa (3 z 3), zbudowana strona w podkatalogu (50 z 50), głośność nagrań mowy i tła, neutralność nazw w plikach i w nagraniach. Do `docs/TESTY.md` dopisałem też kontrolę wdrożonej strony po cyklu 5 (47 z 47 plików, 48 z 48 kontroli).

**Zasoby:** obrazy 0/6, modele 3D 0/6, dźwięki 3/6. Trzy pierwsze zasoby z generatora: gwar tłumu, kroki tłumu i odległy megafon bez słów, każdy z jednej generacji. Generator dał pliki MP3; źródeł WAV nie udostępnił. Wpisy z promptami i identyfikatorami są w `docs/ZASOBY.md`.

**Czas studenta:** nieznany; dwa ostatnie raporty zostawiły to pole puste. Ostatnia wartość: 0:30 z 26 grudnia. Limit dla K3: 3:30.

**Punkt kontrolny K0:** commit `e013b73`, wydanie v0.5. Środowisko wykonawcy nie może wysłać tagu, więc zgodnie z `05_PROTOKOL_PRACY.md` zapisuję skrót commita tego punktu, a tag `k0` zakłada na nim student. Tagi `k1` (commit `b35baaa`) i `k2` (commit `be1e799`) student już założył.

**Commity cyklu:**

| Skrót | Opis |
| --- | --- |
| `d54894a` | Dźwięki tła z generatora: gwar tłumu, kroki tłumu, odległy megafon bez słów; wpisy w rejestrze zasobów |
| `ec0ae92` | Silnik: fryzury postaci bez nakładających się ścian, machanie uniesioną ręką |
| `51787cd` | Silnik dźwięku: głos z kierunku, efekt megafonu, nagrania tła w pętli bez szwu, tłum z warstw nagrań |
| `9d1550d` | Scena 2: pełny przebieg S2-1–S2-5 z rozmówcami, megafonem, kartkami, bratem, paczką i planszą; scena 1: gwar i kroki z nagrań, zmiana S1-2 → S1-3 bez wygaszenia; kolumna „odświeżanie” zawsze z wartością; wydanie v0.6 |
| ten commit | Wyniki testu pierwszej części K3 i dokumenty cyklu 6: K0 zaliczony, decyzje D-66–D-76, plan, dziennik, rejestry |

**Otwarte sprawy:**

- Brzmienie nagrań: czy gwar brzmi jak ludzie, a kroki jak chód. Zmierzyłem głośność i szczyty; dźwięku z emulatora nie słyszę.
- Nudności 1.5 z ostatniego raportu: która scena je wywołała i czy znikły razem z migotaniem fryzur.
- Czy zmiana etapu w połowie drogi bez wygaszenia przestała przeszkadzać. Odstępstwo od `03_SCENY.md` z D-66 rozstrzyga oceniający.
- Scena 2 w goglach pierwszy raz z dźwiękiem, dymkami i kartkami: płynność, kierunek megafonu, czytelność napisów za prętami, komfort przeniesienia pod bramę i do kraty.
- Czy dłoń z paczką mieści się między prętami i czy podanie paczki jest naturalne.
- Czy w odległym megafonie nie da się rozróżnić słów; odpowiedź na założenie Z-06.
- Etap S2-3 trwa ok. 26 s przy „ok. 40 s” w `03_SCENY.md`. Wydłużę ciszę po wezwaniu, jeśli test pokaże, że kartki umykają uwadze.
- Wystrój bramy: kwiaty i dwie ramy (T38).
- Dłuższe przerwy między zdaniami a krótkie kwestie postaci w scenie 2 (D-38): pierwszy raz do usłyszenia w goglach.
- Czas studenta od 26 grudnia.
- Znane ograniczenie z D-54, czyli ludzie idący do pochodu po prostej: bez zmian.
- Odpowiedź o przerwach między zdaniami jest w `UZUPELNIENIA.md` tej wersji. Przekazanie jej drugiej wersji należy do studenta.
- Przeglądarka gogli a zdarzenie `reset` (D-37) i śledzenie dłoni: nadal nietestowane.
- Ostrzeżenie biblioteki graficznej przy końcu sesji w emulatorze nadal się pojawia; w goglach student nie zgłosił błędów.

**Następny krok:** po raporcie z testu tag `k3`, jeśli raport potwierdzi wskazywanie rozmówców (T31) oraz paczkę i kratę (T32). Potem wystrój bramy (T38) i przygotowanie pełnego przejścia sceny 2 do punktu K4 (T40, T41).

## Cykl 7, 29 grudnia 2026 r.: raport z testu drugiej części K3, poprawki, wystrój bramy, scena 2 do punktu K4

**Stan po cyklu:** wydanie v0.7. K3 jest zaliczony; commit tego punktu jest zapisany niżej, a tag `k3` zakłada student. K4 w toku: scena 2 z wystrojem bramy i z poprawkami czeka na test pełnego przejścia.

**Raport studenta z testu drugiej części K3 (29 grudnia, 14.45), wydanie v0.6:**

- Czas studenta: 3:20. Tag `k0` założony na commicie `e013b73`: T.
- Scena 2, na siedząco, od początku do planszy bez pomocy: paczka w lewej dłoni, rozmówców widać bez podpowiedzi, potwierdzenie wskazania wyraźne, stoczniowiec zapytany samodzielnie, brat rozpoznany od razu, paczka podana samodzielnie, dłoń mieści się między prętami, plansza czytelna, „Zakończ” działa. Fryzury nie migają. Gwar „dobry”, głosy zrozumiałe na jego tle.
- Trzy rzeczy nie przeszły: kartek w tłumie student nie zauważył; z megafonu słyszał tylko wezwanie, a odległego głosu w tle nie; napisy za prętami czytał „średnio”. Jedna uwaga: po przeniesieniu pod bramę „efekt światełek odstaje od lampek”.
- Scena 1: w połowie drogi obraz „mrugnał”, a zmiana etapu „nie przeszkadza”; dźwięk przy zbieraniu się ludzi „dobrze”; kroki „jak chod”. Uwaga: „za długa przerwa między odłożeniem towaru, a kolejnym komunikatem. Siedzę w kabinie z 20 sekund, widzę jak ludzie się zbierają, ale nic nie mogę zrobić, co najwyżej pobawić się dźwigiem.”
- Liczby: scena 2 średnio 89,9 kl./s, 1% najgorszych 69,2, odświeżanie „90Hz”; scena 1 średnio 89,8 kl./s, 1% najgorszych 69,6, odświeżanie „90Hz”.
- Nudności 0 po obu scenach. Komunikatów błędów brak.
- Odpowiedź na założenie Z-06: odległy głos z megafonu bez słów, wytworzony generatorem jako dźwięk tła, jest dozwolony: T. Odpowiedź dodaje nową informację, więc jest w `docs/pakiet/UZUPELNIENIA.md` jako wpis nr 3.

Wyniki krok po kroku i ocena punktu K3 są w `docs/TESTY.md`.

**Punkt kontrolny K3:** zaliczony 29 grudnia 2026 r. Commit: `0ee1bde`, wydanie v0.6, które student testował. Środowisko wykonawcy nie może wysłać tagu, więc zgodnie z `05_PROTOKOL_PRACY.md` zapisuję skrót commita tego punktu, a tag `k3` zakłada na nim student. Tagi `k0` (commit `e013b73`), `k1` (commit `b35baaa`) i `k2` (commit `be1e799`) są założone; sprawdziłem, że każdy wskazuje swój commit.

**Poprawione po raporcie:**

- Poświaty lamp i żarówek idą za oczami gracza, więc trzymają się lamp z każdego z trzech miejsc (D-78).
- Scena staje wokół gracza na nowo przy każdej zmianie miejsca. Pod bramą gracz stoi zwrócony w prawo, do ludzi z kartkami i do słupa z głośnikami (D-77).
- Kartki: format A4, wyżej, nigdy bokiem do gracza, z rąk do rąk łukiem ponad ramionami; siedem kartek na pięciu drogach, w ruchu od pierwszej sekundy etapu. Etap S2-3 trwa ok. 31 s zamiast ok. 26 s (D-79).
- Napisy przy kracie są rysowane na wierzchu prętów i poprzeczek; dłoń i paczka nadal je zasłaniają (D-80).
- Odległy megafon bez słów: o 4,6 dB głośniej, tylko w cichej chwili, co 30–40 s (D-83).
- Scena 1: krótsze czekanie po odłożeniu sekcji. Etap S1-4 trwa ok. 35 s zamiast ok. 46 s (D-81).
- Mrugnięcie w połowie drogi w scenie 1: przyczyny nie znalazłem. W chwili zmiany etapu scena niczego nie pokazuje ani nie chowa, a pomiar czasu klatek w emulatorze nie pokazuje w niej przestoju (dopisek do D-66). Formularz następnego testu pyta, co dokładnie mruga.

**Zrobione z punktu K4, zadanie T38:** na bramie wisi 37 bukietów z brył w trzech rzędach i dwie ramy z rozmytymi, ukośnymi pasmami barw, w których nie ma żadnego wizerunku (D-82). Wystrój powstaje w kodzie, bez generatora, i nie dodaje wywołań rysowania. Scena 2 jest gotowa do testu pełnego przejścia (T40, T41).

**Decyzje:** D-77–D-83 i dopiski z cyklu 7 do D-41, D-51, D-55, D-61, D-62, D-64–D-67 i D-69–D-76. Założenie Z-06 potwierdzone odpowiedzią studenta. Nowe pytanie do konsultanta: K-24 (jak wyglądały kwiaty na bramie i jak je mocowano); K-04, K-08, K-11 i K-21 uzupełnione o stan wydania v0.7.

**Poprawione po własnych kontrolach w trakcie cyklu:**

- Podpowiedź z etapu, który się skończył, mogła mignąć w czasie wygaszania obrazu między etapami: w scenie 2 „Podaj paczkę” z ramką na kracie, w scenie 1 podpowiedź kierunku. Scena zeruje teraz poziom pomocy w chwili, gdy etap się kończy (dopisek do D-41).
- Etap S2-3 kończył się równo z ostatnim słowem kwestii L2-04; kończy się teraz 2,5 s później.
- Ramy na bramie w pierwszym układzie zasłaniały z miejsca startu dymki rozmówców; wiszą teraz 0,9 m w lewo i 2,65 m w prawo od osi bramy.
- Pierwszy komplet prób przerwałem po znalezieniu migającej podpowiedzi; po ostatniej zmianie kodu powtórzyłem wszystkie próby na serwerze uruchomionym od nowa.

**Sprawdzone bez gogli, po ostatniej zmianie kodu:** kontrola tekstów zgodna (4703 znaki), budowanie i formatowanie każdego z czterech commitów kodu osobno, a w emulatorze gogli, na kopii końcowego kodu: scena 2 na stojąco (24 z 24) i na siedząco (24 z 24), scena 2 bez działania gracza (2 z 2; plansza po 3 min 25 s), adresy z `?skip=` w scenie 2 i przyciski planszy (16 z 16), scena 2 bez `?debug=1` (3 z 3), scena 1 z dźwigniami, „Dalej” i przerwaniem sceny 2 (17 z 17; etap S1-4 trwa 35,5 s), scena 1 bez działania gracza (13 z 13), sześć adresów z `?skip=` w scenie 1 (6 z 6), scena testowa (3 z 3), zbudowana strona w podkatalogu (50 z 50), liczba brył wystroju bramy, przegląd znaków na zrzutach, neutralność nazw. Do `docs/TESTY.md` dopisałem też kontrolę wdrożonej strony po cyklu 6 (50 z 50 plików, 50 z 50 kontroli).

**Zasoby:** obrazy 0/6, modele 3D 0/6, dźwięki 3/6. W tym cyklu nie użyłem żadnego generatora: wystrój bramy powstaje w kodzie.

**Czas studenta:** 3:20 z 5:00, według raportu z 29 grudnia. Limit dla K3 to 3:30, dla K4 4:15. Sześć testów zajęło średnio ok. 33 minuty, więcej niż 22 minuty z planu; plan na pozostałe 1:40 jest w `docs/PLAN.md`.

**Commity cyklu:**

| Skrót | Opis |
| --- | --- |
| `5c6a21c` | Silnik: napisy rysowane na wierzchu wskazanej płaszczyzny, czworokąt z barwą w każdym narożniku |
| `b68b069` | Scena 2: kwiaty i dwie ramy z nieczytelnym wypełnieniem na bramie |
| `139cd40` | Scena 2: poświaty przy lampach z każdego miejsca, pod bramą widok na ludzi z kartkami i głośniki, większe kartki, napisy na wierzchu prętów, odległy megafon w cichych chwilach, podpowiedź nie miga przy zmianie etapu |
| `7a27005` | Scena 1: krótsze czekanie po odłożeniu sekcji, podpowiedź nie miga przy zmianie etapu; wydanie v0.7 |
| ten commit | Dokumenty cyklu 7: K3 zaliczony, wyniki testu drugiej części K3, decyzje D-77–D-83, plan, dziennik, rejestry |

**Otwarte sprawy:**

- Kwiaty i ramy w goglach: czy widać je z miejsca gracza i czy w ramach niczego nie da się rozpoznać.
- Czy gracz zauważa kartki i czy widok pod bramą, bokiem do bramy, nie myli.
- Czy odległy megafon słychać w tle i czy nie da się w nim rozróżnić słów. Dźwięku z emulatora nie słyszę.
- Napisy przy kracie leżą na wierzchu prętów, choć stoją za nimi. Czy czyta się je wygodnie, pokaże test; cena tego rozwiązania jest opisana w D-80.
- Co mruga w połowie drogi w scenie 1 i czy mrugnięcie się powtarza.
- Która przerwa po odłożeniu sekcji się dłużyła. Skróciłem obie: do kwestii L1-06 i do kwestii L1-07 (D-81).
- Etap S1-4 trwa ok. 35 s przy „ok. 50 s” w `03_SCENY.md`, a etap S2-3 ok. 31 s przy „ok. 40 s”. Czasy w tym dokumencie są orientacyjne; kwestii nie skracam.
- Odstępstwo od `03_SCENY.md` z D-66, czyli zmiana etapu S1-2 → S1-3 bez wygaszenia: bez zmian; rozstrzyga oceniający.
- Wpisy nr 2 i 3 w `UZUPELNIENIA.md` tej wersji: przekazanie ich drugiej wersji należy do studenta.
- Do K5: zasoby docelowe w limitach, modele w GLB, `docs/PRZENOSZENIE.md`, pomiar pierwszego ładowania w goglach.
- Znane ograniczenie z D-54, czyli ludzie idący do pochodu po prostej: bez zmian.
- Przeglądarka gogli a zdarzenie `reset` (D-37) i śledzenie dłoni: nadal nietestowane.
- Ostrzeżenie biblioteki graficznej przy końcu sesji w emulatorze nadal się pojawia; w goglach student nie zgłosił błędów.

**Następny krok:** po raporcie z testu K4 poprawki i commit punktu K4. Potem praca do K5: zasoby docelowe w limitach (T42), światło i nastrój (T43), przejścia (T45), płynność, rozmiar i ładowanie (T46), komplet dokumentacji z `docs/PRZENOSZENIE.md` (T47).
