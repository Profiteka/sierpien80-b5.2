# Fakty użyte w aplikacji

Każdy tekst historyczny, który aplikacja pokazuje albo odtwarza, z przypisaniem do identyfikatora faktu z `docs/pakiet/02_KARTA_FAKTOW.md` albo ze słowem „fikcja”.

- Teksty są przepisane znak po znaku z `content/*.json`. Tam jest jedyne źródło tekstów aplikacji.
- Polecenie `npm run sprawdz` porównuje `content/*.json` z `docs/pakiet/03_SCENY.md` i sprawdza, czy każdy tekst scen ma wiersz w tym pliku. Uruchamia się przy każdym budowaniu, także przed wdrożeniem.
- Kolumna „Widoczne od” podaje punkt kontrolny, od którego gracz widzi albo słyszy tekst. Teksty sceny 1 gracz widzi i słyszy od wydania v0.3, czyli od drugiej części punktu K1: lektor, napisy i plansza weszły wcześniej, niż zakładał plan. Teksty sceny 2 gracz widzi i słyszy od wydania v0.6, czyli od drugiej części punktu K3: przebieg sceny wszedł wcześniej, niż zakładał plan.
- Przypisanie pojedynczych punktów plansz do faktów jest analizą wykonawcy. Podstawę całej planszy podaje `03_SCENY.md` i jest ona powtórzona pod każdą tabelą plansz.

Stan: po cyklu 6 (poprawki po teście pierwszej części K3 i druga część punktu K3), 29 grudnia 2026 r. W tym cyklu nie doszedł żaden nowy tekst o historii: kwestie i plansza sceny 2 były już w danych i w tym rejestrze, a od wydania v0.6 są widoczne i słyszalne w aplikacji. Doszły elementy obrazu i dźwięku sceny 2 opisane w części „Scena 2: obraz i dźwięk”.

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
| Odległy głos z głośników, bez słów | S1-3 | dopuszczony w `03_SCENY.md` z podstawą F1-07; syntetyczny, bez treści i bez nagrania (K-16) | tylko wydania v0.4 i v0.5; od wydania v0.6 nie ma go w scenie (D-67 w `docs/DECYZJE.md`) |
| Gwar ludzi zbierających się w grupach; gwar i kroki pochodu | S1-3, S1-4 | F1-02, F1-05; nagrania tła bez słów, wytworzone generatorem (`docs/ZASOBY.md`, S-4 i S-5). Nie niosą treści | K3, wydanie v0.6; w wydaniach v0.4 i v0.5 dźwięk syntetyczny |
| Pochód idzie w stronę bramy nr 2 | S1-4 | F1-05; trasa i wygląd postaci: inscenizacja (K-15, K-17) | K2, wydanie v0.4 |
| Tłum na placu przed bramą, w oddali | S1-4 | F1-06; scena nie pokazuje liczby ludzi, liczba pada tylko w kwestii L1-07 | K2, wydanie v0.4 |
| Sygnalista, zlecenie transportu, rząd strzałek do miejsca odłożenia | S1-2, S1-3 | fikcja, nazwana na planszy końcowej; strzałki są podpowiedzią sceny | K1, wydanie v0.3; strzałki do celu od v0.4 |

W scenie nie ma hymnu ani żadnej melodii, transparentów, flag, znaków ani postaci wyróżnionych z tłumu.

## Scena 2: obraz i dźwięk

Od wydania v0.5 scenę 2 można było obejrzeć jako podgląd: przestrzeń, światło i tłum. Od wydania v0.6 scena ma pełny przebieg, z kwestiami i dźwiękiem. Od wydania v0.7 brama ma pełny wystrój: kwiaty, wianek żarówek i dwie ramy. Elementy obrazu i dźwięku, które niosą treść historyczną, mają przypisanie jak w scenie 1. Żaden z nich nie dodaje informacji spoza karty faktów.

| Element | Fakt albo „fikcja” | Widoczne od |
| --- | --- | --- |
| Zamknięta brama nr 2 z tłumem przed nią | F2-07: pod bramami zbierały się rodziny strajkujących i mieszkańcy miasta. Wymiary i wygląd bramy według `03_SCENY.md`, układ poglądowy (K-04, K-18, K-20 w `docs/DO_KONSULTANTA.md`) | K3, wydanie v0.5 |
| 290 postaci przed bramą | F2-03 i F2-07. Scena nie pokazuje liczb z meldunków; liczba postaci wynika z wymagania `03_SCENY.md` (150–300). Wygląd postaci: stylizacja (K-19) | K3, wydanie v0.5 |
| Stoczniowcy w kaskach i kombinezonach za bramą | wymóg `03_SCENY.md`; wygląd umowny (K-04, K-07) | K3, wydanie v0.5 |
| Wianek z kolorowych żarówek na bramie | F2-06 | K3, wydanie v0.5 |
| Kwiaty na bramie | F2-06: kwiaty przynoszono i wieszano na bramie od 15 sierpnia. Rodzaj kwiatów, ich liczba i miejsca na bramie: stylizacja (K-24). Bez wstążek, napisów i znaków | K4, wydanie v0.7 |
| Dwie ramy na bramie z nieczytelnym wypełnieniem | F2-06 i F2-07; wymóg `03_SCENY.md`. Wypełnienie to rozmyte pasma barw: nie odtwarza żadnego wizerunku, zgodnie z zakazem czytelnych portretów i czytelnych wizerunków religijnych z karty faktów. Co zawisło na bramie, mówi tylko plansza końcowa, słowami `03_SCENY.md`. Miejsca ram umowne (K-04, K-08) | K4, wydanie v0.7 |
| Biuro przepustek po prawej stronie bramy i dwie jasne płyty z nieczytelnymi liniami | F2-10: tablice umieszczono na zewnątrz, przy biurze przepustek przy bramie nr 2. Płyty nie mają treści i nie odtwarzają wyglądu eksponatu, zgodnie z zakazem z karty faktów. Wygląd budynku umowny (K-12) | K3, wydanie v0.5 |
| Głośniki tubowe na słupie | F2-02: nazwiska wyczytywano przez megafony. Miejsce i wygląd umowne (K-10) | K3, wydanie v0.5 |
| Pora: zmierzch, granatowe niebo, światło lamp | wybór inscenizacyjny z `03_SCENY.md` (K-03); oświetlenie umowne (K-18) | K3, wydanie v0.5 |
| Paczka z jedzeniem w dłoni gracza | fikcja (kwestia L2-02); F2-04: przez bramę nr 2 płynęła do stoczni pomoc. Paczka nie ma napisów ani znaków | K3, wydanie v0.6 |
| Dwanaście osób w tłumie i stoczniowiec za kratą, których można zapytać; dymki nad ich głowami | fikcja, nazwana na planszy końcowej („rozmowy w tłumie”); dymki są podpowiedzią sceny i nie mają liter (K-23) | K3, wydanie v0.6 |
| Wezwanie przez megafon słyszane z kierunku głośników | mechanizm z F2-02; treść wezwania i nazwisko: fikcja, nazwana na planszy końcowej (K-03, K-10) | K3, wydanie v0.6 |
| Kartki bez treści przechodzące w tłumie z rąk do rąk | F2-08; wymóg `03_SCENY.md`. Kartki są gładkie, bez znaków, i krążą tylko przed bramą; droga, jaką wiadomości wychodziły ze stoczni, nie jest pokazana (K-21). Od wydania v0.7 mają format A4 i przechodzą z rąk do rąk ponad ramionami; format umowny (K-11) | K3, wydanie v0.6; widoczniejsze od v0.7 |
| Brat podchodzi do kraty i macha; paczka podana między prętami | fikcja, nazwana na planszy końcowej; F2-04. Sposób przekazania według `03_SCENY.md` (K-22). Brat jest anonimowym stoczniowcem bez twarzy | K3, wydanie v0.6 |
| Tło dźwiękowe: gwar, kroki, odległy głos z megafonu bez słów | wymóg `03_SCENY.md`; F2-07 i F2-02. Nagrania bez słów, wytworzone generatorem (`docs/ZASOBY.md`). Nie niosą treści | K3, wydanie v0.6 |

W scenie nie ma flag, transparentów, napisów, wstążek, twarzy ani brył, których sylwetka przypominałaby krzyż. W ramach na bramie nie ma żadnego wizerunku.

## Scena 2: kwestie

| Etap i kwestia | Kto mówi | Dokładny tekst | Fakt albo „fikcja” | Widoczne od |
| --- | --- | --- | --- | --- |
| S2-1, L2-01 | lektor | Środa, 27 sierpnia 1980 roku. Czternasty dzień strajku. Stoisz przed bramą numer dwa Stoczni Gdańskiej. | F2-01 | K3, wydanie v0.6 |
| S2-1, L2-02 | lektor | Twój brat Jan pracuje na wydziale K-3. Od początku strajku nie wrócił do domu. Masz dla niego paczkę z jedzeniem. | fikcja | K3, wydanie v0.6 |
| S2-2, L2-03 | lektor | Brama jest zamknięta. Zapytaj ludzi, jak wywołać kogoś ze stoczni. | fikcja, F1-07 | K3, wydanie v0.6 |
| S2-2, N2-01 | kobieta w tłumie | Też czekam na swojego. Zapytaj tych przy bramie. | fikcja | K3, wydanie v0.6 |
| S2-2, N2-02 | mężczyzna w tłumie | Podaj nazwisko stoczniowcom przy bramie. Wywołają go przez megafon. | fikcja, F2-02 | K3, wydanie v0.6 |
| S2-2, N2-03 | stoczniowiec przy bramie | Kogo szukasz? Nazwisko i wydział. | fikcja | K3, wydanie v0.6 |
| S2-2, N2-04 | stoczniowiec przy bramie | Jan Kowalski, K-3. Zaraz wywołamy. | fikcja | K3, wydanie v0.6 |
| S2-3, M2-01 | głos z megafonu | Jan Kowalski, wydział K-3, proszony do bramy numer dwa. Czeka rodzina. | fikcja, mechanizm z F2-02 | K3, wydanie v0.6 |
| S2-3, L2-04 | lektor | Oficjalne media mówiły o strajku mało i nieprawdziwie. Wiadomości wynosili ze stoczni sami stoczniowcy: komunikaty i odezwy Biura Informacyjnego MKS. | F2-08 | K3, wydanie v0.6 |
| S2-4, L2-05 | lektor | To on. Podaj mu paczkę przez kratę. | fikcja | K3, wydanie v0.6 |
| S2-4, N2-05 | brat | Jesteś! Dziękuję. Trzymamy się. | fikcja | K3, wydanie v0.6 |
| S2-4, L2-06 | lektor | Przez bramę numer dwa płynęła do stoczni pomoc: żywność, leki i pieniądze. Pod bramami zbierały się rodziny strajkujących i mieszkańcy miasta. | F2-04, F2-07 | K3, wydanie v0.6 |

## Scena 2: plansza końcowa (S2-5)

| Miejsce na planszy | Dokładny tekst | Fakt albo „fikcja” | Widoczne od |
| --- | --- | --- | --- |
| „Co było prawdą”, punkt 1 | 27 sierpnia 1980 r. przez megafony wyczytywano nazwiska osób wzywanych ze stoczni do rodzin. (meldunki SB, „Wolność i Solidarność” nr 8) | F2-02 | K3, wydanie v0.6 |
| „Co było prawdą”, punkt 2 | Tego wieczoru przy bramie odprawiono mszę. Po niej rozchodziło się ok. 5 tys. osób. (tamże) | F2-03 | K3, wydanie v0.6 |
| „Co było prawdą”, punkt 3 | Przez bramę nr 2 płynęła do stoczni pomoc: żywność, leki i pieniądze. (ECS) | F2-04 | K3, wydanie v0.6 |
| „Co było prawdą”, punkt 4 | Od 15 sierpnia na bramie wieszano kwiaty. W nocy z 16 na 17 sierpnia zawisły na niej obraz Matki Boskiej, zdjęcie papieża i wianek z kolorowych żarówek. (meldunki SB) | F2-06 | K3, wydanie v0.6 |
| „Co było prawdą”, punkt 5 | Oficjalne media mówiły o strajku mało i nieprawdziwie. Wiadomości wynosili stoczniowcy. (IPN) | F2-08 | K3, wydanie v0.6 |
| „Co było fikcją” | Postać gracza, brat i jego nazwisko oraz rozmowy w tłumie. Scena łączy zdarzenia z kilku dni strajku. Meldunek nie podaje godziny wyczytywania nazwisk. Liczby z meldunków SB są szacunkowe. | fikcja, nazwana na planszy; zastrzeżenia z karty faktów: F2-02 (meldunek nie podaje godziny) i „Rozbieżności źródeł” (liczby szacunkowe) | K3, wydanie v0.6 |
| „Zobacz:” | historyczną Bramę nr 2 Stoczni Gdańskiej i tablice z 21 postulatami na wystawie stałej ECS. | F2-13, F2-10 | K3, wydanie v0.6 |

Podstawa planszy według `03_SCENY.md`: F2-02, F2-03, F2-04, F2-06, F2-08, F2-10, F2-13.

## Teksty interfejsu

Teksty z `content/interfejs.json` (ekran startowy, scena testowa, okno przerwania sceny) opisują obsługę aplikacji i nie zawierają zdań o historii.

Od wydania v0.2 należą do nich teksty w kabinie sceny 1: tabliczki dźwigni „OBRÓT”, „WYSIĘG” i „HAK” z kierunkami ruchu oraz tablica „Wypróbuj trzy dźwignie” z opisem chwytu i licznikiem. One też mówią tylko o obsłudze. Napisy przycisków plansz końcowych („Dalej”, „Jeszcze raz”, „Zakończ”) pochodzą z opisu etapów S1-5 i S2-5 w `03_SCENY.md`.

Od wydania v0.3 dochodzą: tablica „Zanim zaczniesz” z trzema krokami przed sceną, podpowiedzi ruchu w scenie 1 (na przykład „OBRÓT w prawo” i „Przenieś sekcję nad żółtą ramę na pochylni.”), potwierdzenie „Sekcja leży na podporach.”, ramka „Do raportu z testu” na ekranie startowym oraz wiersze pomiaru w scenie testowej i na planszy końcowej w trybie diagnostycznym. Żaden z tych tekstów nie jest zdaniem o historii.

Od wydania v0.4 dochodzą: dopisek na karcie sceny 1 „wersja robocza: wygląd i dźwięk w dopracowaniu”, wiersz „wydanie … · …” w ramce „Do raportu z testu” oraz dopisek „brzegi obrazu: pełna rozdzielczość” albo „obniżona rozdzielczość” w wierszu szczegółów. One też mówią tylko o obsłudze i o pomiarze.

Od wydania v0.5 dochodzą: dopisek na karcie sceny 2 „podgląd przestrzeni i tłumu”, nagłówki tabeli w ramce „Do raportu z testu”, wiersz „Do raportu:” w scenie testowej, trzy kroki tablicy „Zanim zaczniesz” przed sceną 2 oraz pulpit „Podgląd sceny 2” z opisem „Brama jest przed tobą. Rozejrzyj się, obracając się w miejscu.” i przyciskiem „Wróć do ekranu startowego”. Żaden z tych tekstów nie jest zdaniem o historii. Dopisek „wersja robocza: wygląd i dźwięk w dopracowaniu” zniknął z karty sceny 1.

Od wydania v0.6 dochodzą: drugi krok tablicy „Zanim zaczniesz” przed sceną 2 („W lewej dłoni będziesz trzymać paczkę, a prawą wskazywać ludzi.”), podpowiedzi sceny 2 („Zapytaj kogoś”, „Zapytaj stoczniowca przy bramie” i „Podaj paczkę”, każda z jednym zdaniem o tym, jak to zrobić) oraz teksty kolumny „odświeżanie” („ok. … Hz (z czasu klatek)”, „gogle nie podały”). Żaden z tych tekstów nie jest zdaniem o historii i żaden nie zdradza płci gracza. Zniknęły: dopisek „podgląd przestrzeni i tłumu” na karcie sceny 2 i pulpit „Podgląd sceny 2”.

Wydanie v0.7 nie dodaje ani nie zmienia żadnego tekstu.

## Czego w aplikacji nie ma

- Żadnego zdania o historii spoza karty faktów.
- Żadnej postaci, twarzy ani głosu osoby historycznej. Nazwiska osób historycznych występują wyłącznie w tekstach plansz końcowych.
- Żadnych zdjęć archiwalnych, logotypów, czytelnych portretów ani czytelnych wizerunków religijnych.
