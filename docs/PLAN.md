# Plan pracy

Zadania T01–T48 na całą pracę, pogrupowane w punkty kontrolne K0–K5 z `docs/pakiet/05_PROTOKOL_PRACY.md`. Każde zadanie ma test odbioru i szacowany czas studenta. Plan aktualizuję po każdym cyklu.

- **Czas studenta** przy zadaniu to minuty testu w goglach. Zadania z czasem 0 sprawdzam sam, bez gogli.
- **Stan:** `zrobione` (sprawdzone przeze mnie), `do testu` (gotowe, czeka na gogle), `zaliczone` (potwierdzone w goglach), `w toku`, `do zrobienia`.
- Jeden test w goglach trwa najwyżej 10 minut. Kilka zadań łączę w jeden przebieg i proszę o test dopiero wtedy, gdy jest co oglądać.

## Budżet czasu i cykli

Limit pierwszej rundy: 5 godzin czasu studenta i najwyżej 12 cykli. Na jeden cykl liczę ok. 22 minuty studenta: 6 minut czytania odpowiedzi, do 10 minut testu, 6 minut raportu.

| Punkt | Co musi działać na Quest 3 | Limit narastająco | Planowane cykle | Planowany czas narastająco |
| --- | --- | --- | --- | --- |
| K0 | Adres HTTPS, ekran startowy, wejście do VR, pusta scena testowa | 0:45 | 1 | 0:30 |
| K1 | Scena 1 z prostych brył: kabina na wysokości, dźwignie, ładunek z placu na podpory | 1:45 | 2 i 3 | 1:15 |
| K2 | Scena 1 w całości: etapy S1-1 do S1-5, mowa, syrena, pochód, plansza | 2:45 | 4 i 5 | 2:00 |
| K3 | Scena 2 z prostych brył: brama, tłum, wskazywanie rozmówców | 3:30 | 6 i 7 | 2:45 |
| K4 | Scena 2 w całości: etapy S2-1 do S2-5 | 4:15 | 8 i 9 | 3:30 |
| K5 | Wersja do oceny: zasoby docelowe, płynność, komplet `docs/`, tag `v-ocena` | 5:00 | 10 i 11 | 4:15 |

Cykl 12 i 45 minut zostają w zapasie na poprawki po testach. Czas faktycznie zużyty podaje student w każdym raporcie; wpisuję go do `docs/DZIENNIK.md`.

Stan faktyczny po cyklu 7: czas studenta 3:20 z 5:00, cykle 7 z 12, punkty K0–K3 zaliczone. Sześć testów zajęło średnio ok. 33 minuty, a nie 22 minuty z rachunku wyżej. Plan na pozostałe 1:40 jest w następnym rozdziale.

## Stan po cyklu 7, 29 grudnia 2026 r.

- **Wydanie:** v0.7.
- **K0: zaliczony 28 grudnia 2026 r., commit `e013b73`.** Tag `k0` założył student 29 grudnia; sprawdziłem, że wskazuje ten commit. Limit 0:45 był przekroczony: T04–T07 są potwierdzone od 24 grudnia, ale liczba ze sceny testowej dotarła dopiero w piątym raporcie, bo stała w miejscach, których tester nie widział (D-57).
- **K1: zaliczony 26 grudnia 2026 r., commit `b35baaa`.** Tag `k1` założył student 26 grudnia.
- **K2: zaliczony 28 grudnia 2026 r., commit `be1e799`.** Tag `k2` założył student 28 grudnia; sprawdziłem, że wskazuje ten commit.
- **K3: zaliczony 29 grudnia 2026 r. Commit punktu kontrolnego: `0ee1bde`** (wydanie v0.6, które student testował). Raport z godz. 14.45 potwierdza wskazywanie rozmówców (T31) oraz paczkę i kratę (T32); T28–T30 są zaliczone od 28 grudnia. Czas studenta 3:20 przy limicie 3:30. Tagu nie mogę wysłać ze swojego środowiska; według `05_PROTOKOL_PRACY.md` zakłada go na tym commicie student.
- **K4: w toku, w limicie.** Student przeszedł scenę 2 w wydaniu v0.6 od początku do planszy bez pomocy, na siedząco: sam zapytał ludzi i stoczniowca, sam podał paczkę; nudności 0; średnio 89,9 kl./s i 1% najgorszych 69,2 przy 90 Hz. Trzy rzeczy nie przeszły: kartek nie zauważył, odległego megafonu nie słyszał, a napisy przy kracie czytał „średnio”. Wydanie v0.7 je poprawia i dodaje wystrój bramy (T38). K4 zamknie test tego wydania: pełne przejście z listą „Test odbioru sceny 2” (T40) i liczby (T41). Limit dla K4 to 4:15.
- **Poprawki po raporcie z 29 grudnia, godz. 14.45:** poświaty lamp trzymają się lamp z każdego miejsca (D-78); pod bramą gracz stoi zwrócony do ludzi z kartkami i do głośników (D-77); kartki są większe, stoją wyżej i krążą od pierwszej sekundy etapu (D-79); napisy przy kracie są rysowane na wierzchu prętów (D-80); odległy megafon bez słów jest głośniejszy i odzywa się w cichych chwilach (D-83); w scenie 1 czekanie po odłożeniu sekcji jest krótsze, a etap S1-4 trwa ok. 35 s zamiast ok. 46 s (D-81).
- **Wystrój bramy (T38):** 37 bukietów z brył i dwie ramy z rozmytymi, ukośnymi pasmami barw, w których nie ma żadnego wizerunku (D-82). Bez generatora.
- **Zmiana etapu w połowie drogi w scenie 1:** od wydania v0.6 nie zmienia obrazu (D-66). Raport: obraz „mrugnał”, a zmiana „nie przeszkadza”. Przyczyny mrugnięcia nie znalazłem; następny formularz pyta, co dokładnie mruga.
- **Nudności:** 0 po scenie 2 i 0 po scenie 1. Wynik 1.5 z 28 grudnia nie wrócił po poprawce fryzur (D-62).
- **Dźwięki z nagrań (D-67, D-73):** gwar „dobry”, dźwięk przy zbieraniu się ludzi „dobrze”, kroki „jak chod”. Założenie Z-06 potwierdzone odpowiedzią „T”: odległy głos z megafonu bez słów, wytworzony generatorem jako dźwięk tła, jest dozwolony (wpis nr 3 w `docs/pakiet/UZUPELNIENIA.md`).
- **Zasoby:** bez zmian: obrazy 0 z 6, modele 3D 0 z 6, dźwięki 3 z 6 (`docs/ZASOBY.md`).
- **Czas studenta:** 3:20 z 5:00, podany w raporcie z 29 grudnia.
- **Cykle:** 7 z 12.
- **Plan na pozostałe 1:40:** trzy cykle, każdy najwyżej ok. 30 minut studenta.
  1. Cykl 7, to wydanie: test K4.
  2. Cykl 8: poprawki po raporcie i commit punktu K4, a potem praca do K5: zasoby docelowe w limitach (T42), światło i nastrój (T43), przejścia (T45), płynność, rozmiar i ładowanie (T46), komplet dokumentacji z `docs/PRZENOSZENIE.md` (T47). Jeden test obu scen.
  3. Cykl 9: prompt „ZAMROŻENIE”, poprawki błędów blokujących, lista znanych błędów i commit wersji do oceny (T48).
  4. Cykle 10–12 zostają w zapasie na błędy blokujące.
- **Częstotliwość odświeżania i rozdzielczość:** bez zmian (D-40, D-47). W obu scenach kolumna „odświeżanie” pokazuje w raporcie „90Hz”, czyli aplikacja nie musiała schodzić niżej.

## K0. Adres, ekran startowy, wejście do VR, scena testowa

| ID | Zadanie | Test odbioru | Czas studenta | Stan |
| --- | --- | --- | --- | --- |
| T01 | Obejrzenie obrazów referencyjnych R1–R9 i wnioski dla obu scen | Wnioski są w `docs/DECYZJE.md`. Nie powstał żaden nowy obraz. | 0 min | zrobione |
| T02 | Projekt: zestaw IWSDK, Vite, TypeScript i struktura repozytorium z `04_WYMAGANIA_TECHNICZNE.md` | `npm ci` i `npm run build` kończą się bez błędów na czystej kopii repozytorium. | 0 min | zrobione |
| T03 | Teksty obu scen w `content/*.json` i automatyczne porównanie z `03_SCENY.md` | `npm run sprawdz` wypisuje „WYNIK: ZGODNE”. Zmiana jednego znaku w danych daje „WYNIK: RÓŻNICE” i zatrzymuje budowanie. | 0 min | zrobione |
| T04 | Automatyczne wdrożenie na GitHub Pages i adres w `README.md` | Po pushu do `main` zadanie „Budowanie i wdrożenie” kończy się powodzeniem. Adres z `README.md` otwiera w goglach ekran startowy przez HTTPS, a stopka pokazuje skrót najnowszego commita. | 2 min | zaliczone 24 grudnia. Skrót w stopce wdrożonej strony sprawdziłem sam, bo raport go nie podał. |
| T05 | Ekran startowy: tytuł, oznaczenie wersji, wybór sceny, przycisk wejścia do VR, informacja o sterowaniu | W przeglądarce gogli widać tytuł „Sierpień 80 – demo”, oznaczenie „Wersja B”, trzy karty scen (sceny 1 i 2 z dopiskiem „w budowie”), przycisk „Wejdź do VR” i cztery wiersze o sterowaniu. Przycisk jest widoczny bez przewijania. | 1 min | zaliczone 24 grudnia |
| T06 | Wejście do VR i scena testowa: podłoga ze skalą, tablica z próbkami pisma, przyciski wybierane promieniem, próba mowy z napisami, dźwignia próbna | Po „Wejdź do VR” obraz się rozjaśnia, podłoga jest pod stopami, tablica stoi ok. 2 m przed graczem. Próbki pisma A, B i C dają się ocenić. Przycisk „Próba dźwięku i napisów” odtwarza kwestię lektora z napisami pod tablicą. Dźwignia daje się chwycić, znacznik przy pełnym wychyleniu robi się zielony, a po puszczeniu dźwignia wraca do środka. | 4 min | zaliczone 24 grudnia, z dwiema uwagami: napisy za szybko, dźwignia za daleko. Test z 25 grudnia: napisy idą razem z głosem; dźwignia nadal za daleko, poprawka D-35 do sprawdzenia w następnym teście. |
| T07 | Przerwanie sceny i powrót do ekranu startowego | Przytrzymanie B albo Y przez sekundę pokazuje pytanie „Przerwać scenę?”. „Zostań w scenie” zamyka pytanie. „Wróć do ekranu startowego” kończy sesję i pokazuje ekran startowy z komunikatem „Scena zakończona. Możesz wybrać następną.”. | 1 min | zaliczone 24 grudnia |
| T08 | Tryb diagnostyczny `?debug=1` | Panel po lewej stronie gracza pokazuje klatki na sekundę (teraz, średnio, 1% najgorszych), częstotliwość odświeżania z listą dostępnych, wywołania rysowania, trójkąty, etap i błędy JavaScript. Po wyjściu ze sceny ramka „Do raportu z testu” na stronie pokazuje wiersz z liczbami całej sceny (od wydania v0.3; wcześniej wiersz w nakładce). | 2 min | zaliczone 28 grudnia: scena testowa średnio 89,9 kl./s, 1% najgorszych 77,7; wiersz „Do raportu:” stał pod tablicą. Wcześniejsze cztery raporty nie podały liczb (D-57). W kolumnie „odświeżanie” stało „brak info”; od wydania v0.6 komórka zawsze ma wartość (D-68), a raport z 29 grudnia podaje „90Hz” w obu scenach. |
| T09 | Pliki robocze w `docs/`: PLAN, DZIENNIK, DECYZJE, ZASOBY, FAKTY_UZYTE, DO_KONSULTANTA, TESTY | Pliki są w repozytorium. `npm run sprawdz` potwierdza, że każdy tekst scen ma wiersz w `docs/FAKTY_UZYTE.md`. | 0 min | zrobione |

Zaliczenie K0: T04–T08 potwierdzone w goglach, średnio co najmniej 72 kl./s w scenie testowej, brak błędów JavaScript. Po zaliczeniu tag `k0`.

Stan 29 grudnia 2026 r., po cyklu 7: **K0 zaliczony 28 grudnia 2026 r.; commit punktu kontrolnego: `e013b73`** (wydanie v0.5, które student testował). Scena testowa ma średnio 89,9 kl./s. Tag `k0` założył student 29 grudnia 2026 r.; sprawdziłem, że wskazuje ten commit. Wyniki raportów są w `docs/TESTY.md`.

## K1. Scena 1 z prostych brył

| ID | Zadanie | Test odbioru | Czas studenta | Stan |
| --- | --- | --- | --- | --- |
| T10 | Automat stanów scen: etapy, przejścia, limity czasu i pomoc czytane z `content/scena*.json`; parametr `?skip=` | Adres z `?scene=1&skip=S1-3&debug=1` zaczyna scenę od etapu S1-3 i panel pokazuje tę nazwę. Scena zostawiona bez ruchu sama przechodzi przez kolejne etapy w czasach z danych. | 1 min | potwierdzone w części 26 grudnia: scena przeszła z etapu do etapu aż do planszy. Sześć adresów z `?skip=` i przebieg bez ruchu gracza sprawdzone w emulatorze, także w wydaniu v0.4 (D-41). |
| T11 | Kabina z brył na wysokości: podłoga, ramy okien, pulpit, fotel; oczy siedzącego gracza 30–35 m nad ziemią | Siedzę w kabinie, podłoga jest pod stopami, ramy okien i pulpit widzę przez cały czas, horyzont stoi nieruchomo. Panel diagnostyczny i wiersz wyniku sceny pokazują wysokość oczu nad ziemią między 30 a 35 m. | 2 min | zaliczone 28 grudnia: siedzę w kabinie, podłoga pod stopami, horyzont nieruchomy: T; ramy okien po bokach już nie migają (D-47). Wysokości oczu nad ziemią raport nie podał; w emulatorze to 32,4 m. |
| T12 | Otoczenie z brył: plac składowy po lewej, pochylnia z kadłubem po prawej, hale ok. 80 m po lewej, woda w oddali, brama i plac ok. 250 m na wprost. Strony liczę od kierunku na bramę (D-27). | Na początku widzę w dole plac składowy z sekcją pod hakiem. Po obrocie w prawo mijam drogę do bramy, która jest wtedy daleko na wprost, i dochodzę nad pochylnię z kadłubem; za nią jest woda. Nic nie miga i nie znika przy ruchu głową. Opis zmieniony 25 grudnia 2026 r., bo żuraw zaczyna zwrócony w stronę ładunku. | 1 min | zaliczone: 25 grudnia nic nie miga i nie znika; 28 grudnia student widzi ludzi w dole i pochód idący w stronę bramy. |
| T13 | Żuraw: obrót, wysięg, hak w górę i w dół; obrót bezpieczny dla błędnika | Po minucie obracania żurawia oceniam nudności na 0 albo 1 w skali 0–3. Obraz nie szarpie. Uzasadnienie sposobu obrotu jest w `docs/DECYZJE.md` (D-28). | 2 min | zaliczone 25 grudnia: obrót płynny, nudności 0, prędkość dobra |
| T14 | Dźwignie w kabinie chwytane kontrolerami, najwyżej trzy funkcje, z podpisami i podświetleniem | Bez pomocy z zewnątrz chwytam każdą dźwignię i po pół minucie wiem, co robi każda z nich. | 2 min | zaliczone 26 grudnia: trzy trafne opisy dźwigni własnymi słowami, gałki przy dłoniach. Chwyt bez pomocy i czytelne tabliczki potwierdzone 25 grudnia. |
| T15 | Ładunek: sekcja kadłuba ok. 10 × 6 × 4 m na zawiesiach; start na placu ok. 28 m od osi żurawia po lewej, cel na podporach ok. 30 m od osi po prawej; tolerancja 1,5 m i 10°. Ładunek zachowuje kierunek względem stoczni (D-33). | Przenoszę sekcję z placu nad pochylnię i odkładam ją na podpory. Scena wyraźnie potwierdza odłożenie. | 3 min | zaliczone 26 grudnia: „Odłożenie sekcji: sam”. Potwierdzenie odłożenia, wzmocnione po tamtym teście (D-51), student zauważył 28 grudnia. |
| T16 | Pomoc przy transporcie: znacznik celu, podpowiedź kierunku po 15 s, powtórka polecenia po kolejnych 15 s, dokończenie przez scenę po limicie czasu | Gdy puszczę dźwignie w etapie S1-3, po 15 s widzę podpowiedź, a po 75 s scena sama odkłada ładunek i idzie dalej. | 2 min | zaliczone: podpowiedź 26 grudnia, punkt listy o pomocy sceny T 28 grudnia. Powtórka polecenia i dokończenie przez scenę potwierdzone w emulatorze: 15, 30 i 75 s (D-43). |
| T17 | Sygnalista na dole z brył pokazuje rękami kierunek | Widzę sygnalistę z kabiny i rozumiem, w którą stronę mam prowadzić ładunek. | 1 min | zaliczone 28 grudnia, po poprawce D-49: „Sygnalista i strzałki: bez pomocy wiem, dokąd prowadzić sekcję: T”. Wcześniej, 26 grudnia: „NIE, mało intuicyjne”. |
| T18 | Pomiar płynności sceny z brył i wybór częstotliwości odświeżania | Po dwóch minutach w scenie panel pokazuje średnio co najmniej 72 kl./s, 1% najgorszych co najmniej 60 i mniej niż 100 wywołań rysowania. | 2 min | zaliczone 28 grudnia, w scenie z ludźmi i pochodem: średnio 89,9 kl./s, 1% najgorszych 68,3, do 27 wywołań rysowania. Aplikacja sama wybiera częstotliwość w trakcie sceny (D-40) i zaczyna z pełną rozdzielczością brzegów (D-47). |

Zaliczenie K1: kabina na wysokości bez nudności, dźwignie zrozumiałe bez pomocy, ładunek przeniesiony z placu na podpory. Test w dwóch cyklach: T11–T14, potem T10 i T15–T18. Po zaliczeniu tag `k1`.

Stan 28 grudnia 2026 r., po cyklu 5: **K1 zaliczony; commit punktu kontrolnego: `b35baaa`; tag `k1` założył student 26 grudnia 2026 r.** Zadania, które po teście K1 zostały otwarte (T11, T12, T16, T17, T18), potwierdził test z 28 grudnia.

## K2. Scena 1 w całości

| ID | Zadanie | Test odbioru | Czas studenta | Stan |
| --- | --- | --- | --- | --- |
| T19 | Etap S1-1: lektor L1-01 z napisami zakotwiczonymi w kabinie, krótka nauka dźwigni | Słyszę L1-01 i czytam napisy w stałym miejscu kabiny. Po użyciu każdej dźwigni albo po 40 s scena idzie dalej. | 1 min | zaliczone 26 grudnia: napisy lektora czytelne, przerwy między zdaniami dobre, scena idzie dalej po użyciu dźwigni. |
| T20 | Etap S1-2: lektor L1-02 i transport z sygnalistą | Po L1-02 wiem, co przenieść i dokąd. Scena idzie dalej, gdy ładunek jest w połowie drogi, albo po 60 s. | 2 min | zaliczone 28 grudnia: sygnalista i strzałki zrozumiałe bez pomocy. Zmiana etapu w połowie drogi: trzy razy „przeszkadza”, także gdy przygasał tylko świat za oknami (D-59). Od wydania v0.6 nie zmienia obrazu (D-66); 29 grudnia: „nie przeszkadza”. W tym samym raporcie obraz w połowie drogi „mrugnał”; przyczyny nie znalazłem, pytanie wraca w teście K4. |
| T21 | Etap S1-3: cichną odgłosy pracy, kilkadziesiąt postaci odkłada narzędzia i zbiera się w grupach, L1-03, syrena z innego żurawia 80–150 m od gracza, L1-04, L1-05 | Słyszę, jak cichną odgłosy pracy, a potem syrenę z wyraźnego kierunku. Syrena nie jest boleśnie głośna. Widzę ludzi zbierających się w grupach. | 2 min | zaliczone 28 grudnia: słychać, jak cichną odgłosy pracy, potem syrenę; ludzie zbierają się w grupach. Syrena „dobra” już 26 grudnia. W scenie: 39 ludzi przy pracy, ok. 60 w siedmiu grupach (D-54, D-56). Uwaga z 28 grudnia, godz. 22.10: dźwięk przy zbieraniu się ludzi „brzmi jak kosmita”; od wydania v0.6 słychać wtedy cichy gwar z nagrania, a syntetycznego głosu z głośników nie ma (D-67); 29 grudnia: „dobrze”. |
| T22 | Etap S1-4: pochód kilkuset postaci w stronę bramy i wrażenie tysięcy w oddali, L1-06, L1-07 | Widzę pochód idący w stronę bramy. Płynność nie spada. | 2 min | zaliczone 28 grudnia: pochód widoczny, słychać kroki i gwar, obraz nie szarpie. W scenie: pochód od ok. 270 do ok. 470 postaci i tłum ok. 1400 sylwetek na placu w oddali (D-55). Uwaga z 28 grudnia, godz. 22.10: chód tłumu „brzmi jak nieprzyjemne stukanie”; od wydania v0.6 kroki i gwar pochodzą z nagrań (D-67); 29 grudnia: kroki brzmią „jak chod”. Od wydania v0.7 etap trwa ok. 35 s zamiast ok. 46 s, po uwadze o za długim czekaniu po odłożeniu sekcji (D-81); do testu. |
| T23 | Etap S1-5: plansza końcowa sceny 1 z przyciskami „Dalej” i „Jeszcze raz”; w trybie diagnostycznym średnia i 1% najgorszych klatek całej sceny | Plansza jest czytelna z miejsca, a oba przyciski działają. Zgodność tekstu z `03_SCENY.md` potwierdza `npm run sprawdz`. | 2 min | zaliczone 28 grudnia: plansza stoi „dobrze” (po poprawce D-52), teksty zgodne, wszystko ma napisy. Od wydania v0.6 „Dalej” zaczyna scenę 2 (D-69). |
| T24 | Dźwięk sceny 1: odgłosy pracy, wyciszenie, syrena, gwar i kroki tłumu; wyrównana głośność | Mowa lektora jest zrozumiała na tle każdego dźwięku. Nie ma nagrania hymnu ani zrozumiałych słów z głośników. | 0 min | zrobione; potwierdzone w teście 28 grudnia, godz. 17.20: odgłosy pracy cichną, kroki i gwar słychać. Po uwagach z godz. 22.10 zmienione w wydaniu v0.6: gwar i kroki tłumu pochodzą z dwóch nagrań z generatora, a syntetyczny głos z głośników zniknął ze sceny 1; `03_SCENY.md` go dopuszcza, ale nie wymaga (D-67). Odgłosy pracy, wiatr i syrena zostają syntetyzowane. Pomiar: nagrania mowy od −19,4 do −18,4 LUFS; pochód w pełni −32,2 LUFS, gwar zbierających się ludzi −42,5 LUFS. Brzmienie potwierdzone 29 grudnia: dźwięk przy zbieraniu się ludzi „dobrze”, kroki „jak chod”. |
| T25 | Postacie tłumu: stylizowane, bez rysów twarzy, rysowane instancjami | Z kabiny odróżniam ludzi od tła. Żadna postać nie ma twarzy. Liczba wywołań rysowania zostaje poniżej 100. | 0 min | zrobione; potwierdzone w teście 28 grudnia: ludzi widać z kabiny, a scena ma w goglach do 27 wywołań rysowania. Postać ze 132 trójkątów, bez twarzy; do 520 postaci i ok. 1400 sylwetek w dwóch wywołaniach rysowania na oko (D-53). |
| T26 | Pełne przejście sceny 1 bez pomocy, z wygaszeniami między etapami | Przechodzę scenę 1 od ekranu startowego do planszy bez pomocy z zewnątrz w ok. 4 minuty. Wszystkie punkty listy „Test odbioru sceny 1” z `03_SCENY.md` mają odpowiedź „tak”. | 5 min | zaliczone 28 grudnia, wydanie v0.4: pełne przejście bez pomocy, sekcja odłożona przez studenta, siedem punktów listy „Test odbioru sceny 1” z odpowiedzią T. |
| T27 | Płynność sceny 1 w całości | Plansza końcowa w trybie `?debug=1` pokazuje średnio co najmniej 72 kl./s i 1% najgorszych co najmniej 60. | 1 min | zaliczone 28 grudnia, wydanie v0.4: średnio 89,9 kl./s i 1% najgorszych 68,3, przepisane z planszy końcowej. |

Zaliczenie K2: T26 i T27. Test w dwóch cyklach: etapy z parametrem `?skip=`, potem jedno pełne przejście. Po zaliczeniu tag `k2`.

Stan 29 grudnia 2026 r., po cyklu 6: **K2 zaliczony; commit punktu kontrolnego: `be1e799`** (wydanie v0.4). Tag `k2` założył student 28 grudnia 2026 r.; sprawdziłem, że wskazuje ten commit. Punkt zamknął się w jednym teście, pełnym przejściem sceny, bez adresów z `?skip=`.

## K3. Scena 2 z prostych brył

| ID | Zadanie | Test odbioru | Czas studenta | Stan |
| --- | --- | --- | --- | --- |
| T28 | Przestrzeń sceny 2 z brył: brama dwuskrzydłowa z prętów ok. 8 × 3 m, słupy, biuro przepustek po prawej, dwie jasne płyty z nieczytelnymi liniami, głośniki tubowe na słupie; gracz ok. 5 m przed bramą | Stoję ok. 5 m przed zamkniętą bramą i mogę się obracać w miejscu. Proporcje wyglądają naturalnie. Na płytach nie da się niczego przeczytać. | 2 min | zaliczone 28 grudnia, wydanie v0.5: stoję ok. 5 m przed zamkniętą bramą i mogę się obracać w miejscu, proporcje naturalne, na płytach nie da się niczego przeczytać: T (D-60). |
| T29 | Światło zmierzchu: granatowe niebo, ciepłe światło lamp i żarówek | Scena jest wieczorna, ale wszystko, co ważne, widać wyraźnie. Nic nie błyska. | 1 min | zaliczone 28 grudnia, wydanie v0.5: jest wieczór, a wszystko, co ważne, widać wyraźnie: T (D-61). Jedyna uwaga do migania: „migają fryzury mężczyzn”; to błąd brył postaci, poprawiony w wydaniu v0.6 (D-62); 29 grudnia: fryzury nie migają. Poświaty lamp, które po przeniesieniu pod bramę odstawały od lamp, idą od wydania v0.7 za oczami gracza (D-78); do testu. |
| T30 | Tłum instancjami: 150–300 postaci przed bramą, 15–25 stoczniowców w kaskach i kombinezonach za bramą | Stoję w tłumie i nikt nie stoi w moim miejscu. Średnio co najmniej 72 kl./s. | 2 min | zaliczone 28 grudnia, wydanie v0.5: nikt nie stoi w miejscu gracza, najbliżsi ludzie stoją „dobrze”; średnio 89,9 kl./s i 1% najgorszych 72,8 z 310 postaciami (D-62, D-63). |
| T31 | Dwunastu rozmówców w promieniu 2–6 m od gracza: wyraźne wyróżnienie, wskazywanie promieniem i spustem | Bez podpowiedzi widzę, kogo mogę wskazać. Wskazanie i spust dają potwierdzenie: podświetlenie, dźwięk i wibrację. | 3 min | zaliczone 29 grudnia, wydanie v0.6: „Bez podpowiedzi widziałem, kogo mogę wskazać: T”; „Po wskazaniu i spuście było wyraźne potwierdzenie: T”. Dwanaście osób w tłumie, 2,3–4,1 m od gracza, i stoczniowiec za kratą mają nad głową jasny dymek z trzema kropkami. Wskazana osoba jaśnieje, a jej dymek rośnie; spust daje dźwięk, wibrację i odpowiedź (D-71). |
| T32 | Paczka w dłoni gracza i krata bramy | Trzymam paczkę w dłoni. Dłoń z paczką mieści się między prętami. | 2 min | zaliczone 29 grudnia, wydanie v0.6: „Trzymam paczkę w lewej dłoni: T”; „Dłoń z paczką mieści się między prętami: T”; paczkę student podał sam. Paczka 13 × 10 × 19 cm leży przed kontrolerem w lewej dłoni; prześwit między prętami ma 17,6 cm (D-75). |

Zaliczenie K3: T28–T32 potwierdzone w goglach. Po zaliczeniu tag `k3`.

Stan 29 grudnia 2026 r., po cyklu 7: **K3 zaliczony 29 grudnia 2026 r.; commit punktu kontrolnego: `0ee1bde`** (wydanie v0.6, które student testował). T28–T30 zaliczone 28 grudnia w wydaniu v0.5, T31 i T32 29 grudnia w wydaniu v0.6. Czas studenta 3:20 przy limicie 3:30. Tag `k3` zakłada na tym commicie student. Test w dwóch cyklach: przestrzeń, światło i tłum, potem rozmówcy i paczka.

## K4. Scena 2 w całości

| ID | Zadanie | Test odbioru | Czas studenta | Stan |
| --- | --- | --- | --- | --- |
| T33 | Etap S2-1: gwar, L2-01, L2-02 | Słyszę i czytam obie kwestie. Po L2-02 scena idzie dalej. | 1 min | zaliczone 29 grudnia, wydanie v0.6: student przeszedł etap; gwar „dobry”, głos lektora zrozumiały na tle gwaru. Gracz stoi na placu z paczką; L2-01 i L2-02 z napisami przed graczem (D-72, D-73). |
| T34 | Etap S2-2: L2-03, rozmowy N2-01 i N2-02 w tłumie, N2-03 i N2-04 przy bramie; pomoc po 75 s | Rozumiem, że mam pytać ludzi. Mieszkańcy odsyłają mnie do stoczniowców przy bramie. Gdy nikogo nie wskażę, scena pomaga i idzie dalej. | 2 min | zaliczone 29 grudnia, wydanie v0.6: student bez podpowiedzi widział, kogo może wskazać, a stoczniowca przy bramie zapytał „sam” (D-71). Kobieta w tłumie mówi N2-01, mężczyzna N2-02, stoczniowiec przy bramie N2-03 i N2-04. Pomoc sceny sprawdzona w emulatorze: podpowiedź po 15 s, powtórzone L2-03 po 31 s, po 75 s stoczniowiec odzywa się sam. |
| T35 | Etap S2-3: wezwanie M2-01 z efektem megafonu z kierunku głośników, kartki bez czytelnej treści przechodzące z rąk do rąk, L2-04 | Słyszę wezwanie z kierunku głośników. Na kartkach nie da się niczego przeczytać. | 1 min | w części; do testu w wydaniu v0.7. 29 grudnia, wydanie v0.6: wezwanie słychać „z prawej”, czyli od słupa z głośnikami (D-73); kartek student nie zauważył. Od wydania v0.7 gracz stoi pod bramą zwrócony do ludzi z kartkami i do głośników (D-77), a siedem gładkich kartek A4 krąży ponad ramionami ludzi od pierwszej sekundy etapu (D-79). |
| T36 | Etap S2-4: brat podchodzi do kraty i macha, L2-05, przekazanie paczki przez kratę, N2-05, L2-06 | Widzę, kto jest bratem. Podaję paczkę, wsuwając dłoń między pręty, i scena to potwierdza. | 2 min | zaliczone 29 grudnia, wydanie v0.6: „Od razu wiedziałem, kto jest bratem: T”; paczkę student podał „sam” (D-75). Uwaga: napisy za prętami czyta się „średnio”; od wydania v0.7 są rysowane na wierzchu prętów (D-80); do testu. Pomoc sceny sprawdzona w emulatorze: podpowiedź po 16 s, powtórzone L2-05 po 30 s, po 45 s scena podaje paczkę sama. |
| T37 | Etap S2-5: plansza końcowa sceny 2 z przyciskami „Zakończ” i „Jeszcze raz” | Plansza jest czytelna z miejsca, a oba przyciski działają. Zgodność tekstu potwierdza `npm run sprawdz`. | 1 min | zaliczone 29 grudnia, wydanie v0.6: plansza czytelna, „Zakończ” działa (D-76). „Jeszcze raz” sprawdzone w emulatorze; tekst planszy zgodny znak po znaku. |
| T38 | Wystrój bramy: kwiaty, wianek z kolorowych żarówek, dwie ramy z uproszczonym, nieczytelnym wypełnieniem | Widzę kwiaty i kolorowe żarówki. W ramach nie da się rozpoznać żadnego wizerunku. | 1 min | do testu, wydanie v0.7 (D-82). 37 bukietów z brył w trzech rzędach i dwie ramy z rozmytymi, ukośnymi pasmami barw. Wianek z 14 kolorowych żarówek jest na bramie od wydania v0.5 (D-65) i student go widzi (28 grudnia). |
| T39 | Dźwięk sceny 2: gwar tłumu, kroki, odległe głosy z megafonu bez słów poza M2-01 | Mowa jest zrozumiała na tle gwaru. Poza M2-01 z megafonu nie padają zrozumiałe słowa. | 0 min | w części; do testu w wydaniu v0.7. 29 grudnia, wydanie v0.6: gwar „dobry”, głosy ludzi i lektora zrozumiałe na tle gwaru. Odległego megafonu bez słów student nie słyszał; od wydania v0.7 jest o 4,6 dB głośniejszy i odzywa się w cichej chwili, co 30–40 s (D-83). Pomiar z wydania v0.6: mowa od −18,2 do −16,4 LUFS, tło −29,4 LUFS, a gdy ktoś mówi, −34,7 LUFS. Założenie Z-06 potwierdzone odpowiedzią „T”. |
| T40 | Pełne przejście sceny 2 bez pomocy | Przechodzę scenę 2 od ekranu startowego do planszy bez pomocy z zewnątrz w ok. 3 minuty. Wszystkie punkty listy „Test odbioru sceny 2” z `03_SCENY.md` mają odpowiedź „tak”. | 4 min | do testu, wydanie v0.7. 29 grudnia student przeszedł scenę w wydaniu v0.6 od początku do planszy bez pomocy, na siedząco; z listy „Test odbioru sceny 2” otwarte zostały kwiaty na bramie i czytelność napisów przy kracie. W emulatorze przebieg trwa ok. 2 min z działaniem gracza i ok. 3 min 25 s bez niego. |
| T41 | Płynność sceny 2 w całości | Plansza końcowa w trybie `?debug=1` pokazuje średnio co najmniej 72 kl./s i 1% najgorszych co najmniej 60. | 1 min | do testu, wydanie v0.7. Pełny przebieg w wydaniu v0.6 miał 29 grudnia średnio 89,9 kl./s i 1% najgorszych 69,2 przy 90 Hz. Wystrój bramy dodaje ok. 4 tys. trójkątów na oko i żadnego wywołania rysowania. |

Zaliczenie K4: T40 i T41. Po zaliczeniu tag `k4`.

Stan 29 grudnia 2026 r., po cyklu 7: wszystkie zadania K4 są w wydaniu v0.7. T33, T34, T36 i T37 potwierdził test wydania v0.6. Test K4 obejmuje T35, T38, T39, T40 i T41 oraz napisy przy kracie.

## K5. Wersja do oceny

| ID | Zadanie | Test odbioru | Czas studenta | Stan |
| --- | --- | --- | --- | --- |
| T42 | Zasoby docelowe w limitach z `05_PROTOKOL_PRACY.md`: modele GLB, tekstury i dźwięki według planu w `docs/ZASOBY.md` | Każdy zasób ma wpis w `docs/ZASOBY.md`. Modele są w GLB: metry, oś Y w górę, materiały PBR. Tekstury mają najwyżej 2048 × 2048. Nigdzie nie ma napisów, logotypów ani twarzy. | 3 min | do zrobienia |
| T43 | Światło i nastrój według obrazów referencyjnych: świt w scenie 1, zmierzch w scenie 2 | Obie sceny oceniam jako spójne wizualnie. Napisy i plansze pozostają czytelne. | 2 min | do zrobienia |
| T44 | Zrozumiałość dla osoby bez doświadczenia w VR | Osoba, która nie zna aplikacji, przechodzi obie sceny bez podpowiedzi z zewnątrz. | 8 min | do zrobienia |
| T45 | Przejścia: „Dalej” po scenie 1 uruchamia scenę 2, każda scena startuje osobno i daje się przerwać | Każda ścieżka kończy się planszą albo ekranem startowym. Nigdzie nie utknąłem. | 2 min | w części. Od wydania v0.6 „Dalej” po scenie 1 zaczyna scenę 2; scena 2 startuje też osobno, daje się przerwać, a jej plansza ma „Zakończ” i „Jeszcze raz”. Sprawdzone w emulatorze. W goglach 29 grudnia: scena 2 uruchomiona osobno, „Zakończ” działa. |
| T46 | Płynność, rozmiar i ładowanie | Obie sceny średnio co najmniej 72 kl./s w `?debug=1` i w OVR Metrics Tool, mniej niż 100 wywołań rysowania, aplikacja do 80 MB, pierwsze ładowanie do 20 s. | 4 min | do zrobienia |
| T47 | Komplet dokumentacji: `README.md`, wszystkie pliki w `docs/`, `docs/PRZENOSZENIE.md` z automatem stanów, listą zasobów i mapowaniem interakcji na Unity i Unreal | Osoba trzecia uruchamia i wdraża projekt według `README.md` w 15 minut. Lista „Definicja ukończenia” z `01_BRIEF.md` jest odhaczona w `docs/TESTY.md`. | 0 min | do zrobienia |
| T48 | Zamrożenie po prompcie „ZAMROŻENIE”: lista znanych błędów, kontrola tekstów i neutralności nazw, tag `v-ocena` | Tag `v-ocena` jest w repozytorium, a wdrożona wersja pochodzi z tego commita. | 1 min | do zrobienia |

## Co uproszczę, gdy punkt się spóźni

Nie upraszczam faktów, napisów ani komfortu. Kolejność cięć:

1. Modele z generatora zastępuję bryłami w tym samym stylu.
2. Liczbę postaci tłumu obniżam do dolnej granicy z `03_SCENY.md`.
3. Wystrój i dźwięk tła ograniczam do elementów wymienionych w `03_SCENY.md`.
4. Śledzenie dłoni zostaje poza zakresem; kontrolery są podstawą.
