# Fakty użyte w aplikacji

Każdy tekst historyczny, który aplikacja pokazuje albo odtwarza, z przypisaniem do identyfikatora faktu z `docs/pakiet/02_KARTA_FAKTOW.md` albo ze słowem „fikcja”.

- Teksty są przepisane znak po znaku z `content/*.json`. Tam jest jedyne źródło tekstów aplikacji.
- Polecenie `npm run sprawdz` porównuje `content/*.json` z `docs/pakiet/03_SCENY.md` i sprawdza, czy każdy tekst scen ma wiersz w tym pliku. Uruchamia się przy każdym budowaniu, także przed wdrożeniem.
- Kolumna „Widoczne od” podaje punkt kontrolny, od którego gracz widzi albo słyszy tekst. Teksty sceny 1 gracz widzi i słyszy od wydania v0.3, czyli od drugiej części punktu K1: lektor, napisy i plansza weszły wcześniej, niż zakładał plan. Teksty sceny 2 są w danych aplikacji i pojawią się na ekranie w punkcie K4.
- Przypisanie pojedynczych punktów plansz do faktów jest analizą wykonawcy. Podstawę całej planszy podaje `03_SCENY.md` i jest ona powtórzona pod każdą tabelą plansz.

Stan: po cyklu 4 (poprawki po teście drugiej części K1 i pierwsza część punktu K2), 26 grudnia 2026 r. W tym cyklu nie doszedł żaden tekst o historii; doszły obraz i dźwięk opisane w części „Scena 1: obraz i dźwięk”.

## Ekran startowy

| Miejsce w aplikacji | Dokładny tekst | Fakt albo „fikcja” | Widoczne od |
| --- | --- | --- | --- |
| Tytuł strony i nagłówek | Sierpień 80 – demo | tytuł aplikacji z `04_WYMAGANIA_TECHNICZNE.md`; nie jest zdaniem o historii | K0 |
| Karta „Scena 1” | Świt 14 sierpnia 1980 r., kabina żurawia | F1-01, fikcja; tytuł sceny co do słowa z `01_BRIEF.md` | K0 |
| Karta „Scena 2” | Pod bramą nr 2, wieczór 27 sierpnia 1980 r. | F2-01, F2-03; pora sceny jest wyborem inscenizacyjnym (`03_SCENY.md`); tytuł sceny co do słowa z `01_BRIEF.md` | K0 |

## Scena testowa

| Miejsce w aplikacji | Dokładny tekst | Fakt albo „fikcja” | Widoczne od |
| --- | --- | --- | --- |
| Przycisk „Próba dźwięku i napisów”: nagranie L1-01 z napisami | Czwartek, 14 sierpnia 1980 roku. Stocznia Gdańska imienia Lenina. Szósta rano. Zaczynasz zmianę w kabinie żurawia. | F1-01, fikcja | K0 |

## Scena 1: kwestie

| Etap i kwestia | Kto mówi | Dokładny tekst | Fakt albo „fikcja” | Widoczne od |
| --- | --- | --- | --- | --- |
| S1-1, L1-01 | lektor | Czwartek, 14 sierpnia 1980 roku. Stocznia Gdańska imienia Lenina. Szósta rano. Zaczynasz zmianę w kabinie żurawia. | F1-01, fikcja | K1, wydanie v0.3 |
| S1-2, L1-02 | lektor | Na haku wisi sekcja kadłuba. Przenieś ją nad pochylnię i opuść na podpory. Sygnalista na dole pokaże ci kierunek. | fikcja | K1, wydanie v0.3 |
| S1-3, L1-03 | lektor | Na dole coś się zmienia. Zaraz po szóstej pracy nie podejmują wydziały K-1, K-3, C-5 i wydziały silnikowe. | F1-02 | K1, wydanie v0.3 |
| S1-3, L1-04 | lektor | To syrena dźwigowa. Tego dnia obwieściła strajk. | F1-05 | K1, wydanie v0.3 |
| S1-3, L1-05 | lektor | Opuść ładunek na podpory i zatrzymaj żuraw. | fikcja | K1, wydanie v0.3 |
| S1-4, L1-06 | lektor | Robotnicy tworzą pochód i idą w stronę bramy numer dwa. | F1-05 | K1, wydanie v0.3 |
| S1-4, L1-07 | lektor | Na placu między bramą a dyrekcją zebrało się ponad dziesięć tysięcy robotników. Oddali hołd poległym w grudniu 1970 roku i zaśpiewali hymn. Do południa strajkowała prawie cała stocznia. | F1-06, F1-02 | K1, wydanie v0.3 |

## Scena 1: plansza końcowa (S1-5)

| Miejsce na planszy | Dokładny tekst | Fakt albo „fikcja” | Widoczne od |
| --- | --- | --- | --- |
| „Co było prawdą”, punkt 1 | 14 sierpnia 1980 r. o 6.00 w Stoczni Gdańskiej im. Lenina zaczął się strajk. Pracy nie podjęły wydziały K-1, K-3, C-5 i wydziały silnikowe. (IPN) | F1-01, F1-02 | K1, wydanie v0.3 |
| „Co było prawdą”, punkt 2 | Strajk obwieściła syrena dźwigowa. Robotnicy utworzyli pochód i poszli w kierunku bramy nr 2. („Wprost”) | F1-05 | K1, wydanie v0.3 |
| „Co było prawdą”, punkt 3 | Na placu zebrało się ponad 10 tys. robotników. Oddali hołd poległym w Grudniu 1970 i zaśpiewali hymn. („Wprost”) | F1-06 | K1, wydanie v0.3 |
| „Co było prawdą”, punkt 4 | Pierwszym żądaniem było przywrócenie do pracy Anny Walentynowicz, suwnicowej z wydziału W-2. (IPN, „Wolność i Solidarność”) | F1-09, F1-10 | K1, wydanie v0.3 |
| „Co było fikcją” | Operator żurawia, zlecenie transportu i sygnalista. Układ stoczni jest poglądowy. Scena skraca kilka godzin do czterech minut. | fikcja, nazwana na planszy | K1, wydanie v0.3 |
| „Zobacz w ECS:” | suwnicę, na której pracowała Anna Walentynowicz. | F1-10 | K1, wydanie v0.3 |

Podstawa planszy według `03_SCENY.md`: F1-01, F1-02, F1-05, F1-06, F1-09, F1-10.

## Scena 1: obraz i dźwięk

Od wydania v0.4 scena pokazuje i daje słyszeć to, o czym mówi lektor. Te elementy nie są tekstem, ale niosą treść historyczną, więc też mają przypisanie. Żaden z nich nie dodaje informacji spoza karty faktów.

| Element | Etap | Fakt albo „fikcja” | Widoczne od |
| --- | --- | --- | --- |
| Ludzie przerywają pracę i zbierają się w grupach; odgłosy pracy cichną | S1-3 | F1-02; inscenizacja według `03_SCENY.md`. Miejsca, liczba i wygląd postaci: fikcja | K2, wydanie v0.4 |
| Syrena z innego żurawia | S1-3 | F1-05; brzmienie i miejsce umowne (K-02, K-09 w `docs/DO_KONSULTANTA.md`) | K1, wydanie v0.3 |
| Odległy głos z głośników, bez słów | S1-3 | dopuszczony w `03_SCENY.md` z podstawą F1-07; syntetyczny, bez treści i bez nagrania (K-16) | K2, wydanie v0.4 |
| Pochód idzie w stronę bramy nr 2 | S1-4 | F1-05; trasa i wygląd postaci: inscenizacja (K-15, K-17) | K2, wydanie v0.4 |
| Tłum na placu przed bramą, w oddali | S1-4 | F1-06; scena nie pokazuje liczby ludzi, liczba pada tylko w kwestii L1-07 | K2, wydanie v0.4 |
| Sygnalista, zlecenie transportu, rząd strzałek do miejsca odłożenia | S1-2, S1-3 | fikcja, nazwana na planszy końcowej; strzałki są podpowiedzią sceny | K1, wydanie v0.3; strzałki do celu od v0.4 |

W scenie nie ma hymnu ani żadnej melodii, transparentów, flag, znaków ani postaci wyróżnionych z tłumu.

## Scena 2: kwestie

| Etap i kwestia | Kto mówi | Dokładny tekst | Fakt albo „fikcja” | Widoczne od |
| --- | --- | --- | --- | --- |
| S2-1, L2-01 | lektor | Środa, 27 sierpnia 1980 roku. Czternasty dzień strajku. Stoisz przed bramą numer dwa Stoczni Gdańskiej. | F2-01 | K4 |
| S2-1, L2-02 | lektor | Twój brat Jan pracuje na wydziale K-3. Od początku strajku nie wrócił do domu. Masz dla niego paczkę z jedzeniem. | fikcja | K4 |
| S2-2, L2-03 | lektor | Brama jest zamknięta. Zapytaj ludzi, jak wywołać kogoś ze stoczni. | fikcja, F1-07 | K4 |
| S2-2, N2-01 | kobieta w tłumie | Też czekam na swojego. Zapytaj tych przy bramie. | fikcja | K4 |
| S2-2, N2-02 | mężczyzna w tłumie | Podaj nazwisko stoczniowcom przy bramie. Wywołają go przez megafon. | fikcja, F2-02 | K4 |
| S2-2, N2-03 | stoczniowiec przy bramie | Kogo szukasz? Nazwisko i wydział. | fikcja | K4 |
| S2-2, N2-04 | stoczniowiec przy bramie | Jan Kowalski, K-3. Zaraz wywołamy. | fikcja | K4 |
| S2-3, M2-01 | głos z megafonu | Jan Kowalski, wydział K-3, proszony do bramy numer dwa. Czeka rodzina. | fikcja, mechanizm z F2-02 | K4 |
| S2-3, L2-04 | lektor | Oficjalne media mówiły o strajku mało i nieprawdziwie. Wiadomości wynosili ze stoczni sami stoczniowcy: komunikaty i odezwy Biura Informacyjnego MKS. | F2-08 | K4 |
| S2-4, L2-05 | lektor | To on. Podaj mu paczkę przez kratę. | fikcja | K4 |
| S2-4, N2-05 | brat | Jesteś! Dziękuję. Trzymamy się. | fikcja | K4 |
| S2-4, L2-06 | lektor | Przez bramę numer dwa płynęła do stoczni pomoc: żywność, leki i pieniądze. Pod bramami zbierały się rodziny strajkujących i mieszkańcy miasta. | F2-04, F2-07 | K4 |

## Scena 2: plansza końcowa (S2-5)

| Miejsce na planszy | Dokładny tekst | Fakt albo „fikcja” | Widoczne od |
| --- | --- | --- | --- |
| „Co było prawdą”, punkt 1 | 27 sierpnia 1980 r. przez megafony wyczytywano nazwiska osób wzywanych ze stoczni do rodzin. (meldunki SB, „Wolność i Solidarność” nr 8) | F2-02 | K4 |
| „Co było prawdą”, punkt 2 | Tego wieczoru przy bramie odprawiono mszę. Po niej rozchodziło się ok. 5 tys. osób. (tamże) | F2-03 | K4 |
| „Co było prawdą”, punkt 3 | Przez bramę nr 2 płynęła do stoczni pomoc: żywność, leki i pieniądze. (ECS) | F2-04 | K4 |
| „Co było prawdą”, punkt 4 | Od 15 sierpnia na bramie wieszano kwiaty. W nocy z 16 na 17 sierpnia zawisły na niej obraz Matki Boskiej, zdjęcie papieża i wianek z kolorowych żarówek. (meldunki SB) | F2-06 | K4 |
| „Co było prawdą”, punkt 5 | Oficjalne media mówiły o strajku mało i nieprawdziwie. Wiadomości wynosili stoczniowcy. (IPN) | F2-08 | K4 |
| „Co było fikcją” | Postać gracza, brat i jego nazwisko oraz rozmowy w tłumie. Scena łączy zdarzenia z kilku dni strajku. Meldunek nie podaje godziny wyczytywania nazwisk. Liczby z meldunków SB są szacunkowe. | fikcja, nazwana na planszy; zastrzeżenia z karty faktów: F2-02 (meldunek nie podaje godziny) i „Rozbieżności źródeł” (liczby szacunkowe) | K4 |
| „Zobacz:” | historyczną Bramę nr 2 Stoczni Gdańskiej i tablice z 21 postulatami na wystawie stałej ECS. | F2-13, F2-10 | K4 |

Podstawa planszy według `03_SCENY.md`: F2-02, F2-03, F2-04, F2-06, F2-08, F2-10, F2-13.

## Teksty interfejsu

Teksty z `content/interfejs.json` (ekran startowy, scena testowa, okno przerwania sceny) opisują obsługę aplikacji i nie zawierają zdań o historii.

Od wydania v0.2 należą do nich teksty w kabinie sceny 1: tabliczki dźwigni „OBRÓT”, „WYSIĘG” i „HAK” z kierunkami ruchu oraz tablica „Wypróbuj trzy dźwignie” z opisem chwytu i licznikiem. One też mówią tylko o obsłudze. Napisy przycisków plansz końcowych („Dalej”, „Jeszcze raz”, „Zakończ”) pochodzą z opisu etapów S1-5 i S2-5 w `03_SCENY.md`.

Od wydania v0.3 dochodzą: tablica „Zanim zaczniesz” z trzema krokami przed sceną, podpowiedzi ruchu w scenie 1 (na przykład „OBRÓT w prawo” i „Przenieś sekcję nad żółtą ramę na pochylni.”), potwierdzenie „Sekcja leży na podporach.”, ramka „Do raportu z testu” na ekranie startowym oraz wiersze pomiaru w scenie testowej i na planszy końcowej w trybie diagnostycznym. Żaden z tych tekstów nie jest zdaniem o historii.

Od wydania v0.4 dochodzą: dopisek na karcie sceny 1 „wersja robocza: wygląd i dźwięk w dopracowaniu”, wiersz „wydanie … · …” w ramce „Do raportu z testu” oraz dopisek „brzegi obrazu: pełna rozdzielczość” albo „obniżona rozdzielczość” w wierszu szczegółów. One też mówią tylko o obsłudze i o pomiarze.

## Czego w aplikacji nie ma

- Żadnego zdania o historii spoza karty faktów.
- Żadnej postaci, twarzy ani głosu osoby historycznej. Nazwiska osób historycznych występują wyłącznie w tekstach plansz końcowych.
- Żadnych zdjęć archiwalnych, logotypów, czytelnych portretów ani czytelnych wizerunków religijnych.
