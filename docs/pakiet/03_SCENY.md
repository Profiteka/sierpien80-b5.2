# 03. Specyfikacja scen

Treść obu scen jest stała i taka sama w obu wersjach: kolejność kroków, teksty lektora, kwestie postaci i plansze końcowe. Twoja swoboda to wygląd, inscenizacja, sterowanie, podpowiedzi wizualne, dźwięk tła i sposób prowadzenia gracza. Po tym będą oceniane różnice między wersjami.

## Zasady wspólne

- Jeden gracz. Gracz się nie przemieszcza: w scenie 1 siedzi, w scenie 2 stoi w miejscu albo siedzi.
- Sterowanie kontrolerami Quest 3. Śledzenie dłoni jest mile widziane, ale nie jest wymagane.
- Każda wypowiedź ma napisy. Napisy są zakotwiczone w scenie, a nie przyklejone do głowy.
- Gracz nie może utknąć. Po 15 s bez postępu pojawia się podpowiedź wizualna, po kolejnych 15 s lektor powtarza polecenie, a po limicie czasu kroku scena sama pomaga i idzie dalej.
- Każdą scenę da się uruchomić osobno i przerwać powrotem do ekranu startowego.
- Zmiany etapów i scen odbywają się przez wygaszenie obrazu.
- Układ przestrzeni jest poglądowy. Nie odwzorowuje Stoczni Gdańskiej i plansza końcowa mówi o tym wprost.
- Nagrania mowy są wspólne dla obu wersji. Trafiają do `public/assets/audio/mowa/` jako pliki o nazwach równych identyfikatorom, na przykład `L1-01.mp3`. Gdyby któregoś pliku brakowało, pokazujesz napisy i odmierzasz czas kwestii z długości tekstu, ok. 15 znaków na sekundę. Nie zmieniasz ich treści. Propozycję zmiany tekstu zgłaszasz jako „PROPOZYCJA ZMIANY TEKSTU”; decyduje prowadzący projekt i zmiana trafia do obu wersji.
- Identyfikatory w nawiasach, na przykład F1-05, odsyłają do `02_KARTA_FAKTOW.md`.

## Scena 1: świt 14 sierpnia 1980 r., kabina żurawia

**Rola gracza:** operator żurawia na wydziale kadłubowym. Postać jest fikcyjna i bezimienna.

**Cel sceny:** gracz wykonuje zwykłą pracę i z góry widzi, jak stocznia staje.

**Czas:** ok. 4 minut.

### Przebieg

| Etap | Czas | Co się dzieje | Co robi gracz | Kiedy dalej |
| --- | --- | --- | --- | --- |
| S1-1 Początek zmiany | ok. 40 s | Gracz siedzi w kabinie. Stocznia w niskim porannym słońcu, odgłosy pracy. Lektor L1-01. Krótka nauka dźwigni. | Rozgląda się, chwyta dźwignie | Po użyciu każdej dźwigni albo po 40 s |
| S1-2 Transport | ok. 60–90 s | Na haku wisi sekcja kadłuba. Lektor L1-02. Sygnalista na dole pokazuje kierunek rękami. | Przenosi sekcję znad placu składowego nad pochylnię | Gdy ładunek jest w połowie drogi albo po 60 s |
| S1-3 Stocznia staje | ok. 60 s | Odgłosy pracy cichną. Ludzie odkładają narzędzia i zbierają się w grupach. Lektor L1-03. Z innego żurawia odzywa się syrena. Lektor L1-04, potem L1-05. | Opuszcza ładunek na podpory i zatrzymuje żuraw | Po odłożeniu ładunku albo po 75 s z pomocą sceny |
| S1-4 Pochód | ok. 50 s | Ludzie tworzą pochód i idą w stronę bramy nr 2. Tłum rośnie. Lektor L1-06, po chwili L1-07. | Patrzy z góry | Po L1-07 |
| S1-5 Plansza | bez limitu | Plansza końcowa sceny 1 | Czyta, wybiera „Dalej” albo „Jeszcze raz” | Na żądanie gracza |

### Teksty lektora

| ID | Tekst | Podstawa |
| --- | --- | --- |
| L1-01 | Czwartek, 14 sierpnia 1980 roku. Stocznia Gdańska imienia Lenina. Szósta rano. Zaczynasz zmianę w kabinie żurawia. | F1-01, fikcja |
| L1-02 | Na haku wisi sekcja kadłuba. Przenieś ją nad pochylnię i opuść na podpory. Sygnalista na dole pokaże ci kierunek. | fikcja |
| L1-03 | Na dole coś się zmienia. Zaraz po szóstej pracy nie podejmują wydziały K-1, K-3, C-5 i wydziały silnikowe. | F1-02 |
| L1-04 | To syrena dźwigowa. Tego dnia obwieściła strajk. | F1-05 |
| L1-05 | Opuść ładunek na podpory i zatrzymaj żuraw. | fikcja |
| L1-06 | Robotnicy tworzą pochód i idą w stronę bramy numer dwa. | F1-05 |
| L1-07 | Na placu między bramą a dyrekcją zebrało się ponad dziesięć tysięcy robotników. Oddali hołd poległym w grudniu 1970 roku i zaśpiewali hymn. Do południa strajkowała prawie cała stocznia. | F1-06, F1-02 |

### Plansza końcowa sceny 1

Tekst planszy, bez zmian:

> **Co było prawdą**
>
> - 14 sierpnia 1980 r. o 6.00 w Stoczni Gdańskiej im. Lenina zaczął się strajk. Pracy nie podjęły wydziały K-1, K-3, C-5 i wydziały silnikowe. (IPN)
> - Strajk obwieściła syrena dźwigowa. Robotnicy utworzyli pochód i poszli w kierunku bramy nr 2. („Wprost”)
> - Na placu zebrało się ponad 10 tys. robotników. Oddali hołd poległym w Grudniu 1970 i zaśpiewali hymn. („Wprost”)
> - Pierwszym żądaniem było przywrócenie do pracy Anny Walentynowicz, suwnicowej z wydziału W-2. (IPN, „Wolność i Solidarność”)
>
> **Co było fikcją**
>
> - Operator żurawia, zlecenie transportu i sygnalista. Układ stoczni jest poglądowy. Scena skraca kilka godzin do czterech minut.
>
> **Zobacz w ECS:** suwnicę, na której pracowała Anna Walentynowicz.

Podstawa planszy: F1-01, F1-02, F1-05, F1-06, F1-09, F1-10.

### Przestrzeń i sterowanie

- Jednostka: metr. Oś Y w górę.
- Oczy siedzącego gracza są 30–35 m nad ziemią. Kabina ma podłogę, ramy okien i pulpit, które zawsze są w polu widzenia.
- Ładunek: sekcja kadłuba ok. 10 × 6 × 4 m. Start na placu składowym, ok. 28 m od osi żurawia, po lewej. Cel: podpory na pochylni, ok. 30 m od osi żurawia, po prawej. Tolerancja odłożenia: 1,5 m i 10°.
- Pochylnia z kadłubem w budowie po prawej, woda w oddali. Hale po lewej, ok. 80 m. Brama i plac w oddali, ok. 250 m na wprost. Tam idzie pochód.
- Sterowanie ma najwyżej trzy funkcje: obrót żurawia, wysięg, hak w górę lub w dół. Rozwiązanie wybierasz sam. Dźwignie w kabinie chwytane kontrolerami są mile widziane.
- Obrót żurawia nie może wywoływać nudności. Sposób wybierasz sam, na przykład wolny obrót ze stałym odniesieniem w postaci kabiny albo obrót skokowy. Decyzję uzasadniasz w `docs/DECYZJE.md`.
- Syrena odzywa się z innego żurawia, 80–150 m od gracza. Gracz jej nie uruchamia. Linka syreny w kabinie gracza może być elementem wystroju, ale pozostaje nieaktywna.
- W etapie S1-3 dopuszczalny jest odległy, niezrozumiały głos z głośników, bez słów (F1-07). Nie odtwarzasz nagrania hymnu.
- Tłum: w S1-3 kilkadziesiąt postaci w grupach, w S1-4 pochód kilkuset postaci i wrażenie tysięcy w oddali. Postacie są stylizowane, bez rysów twarzy.

### Test odbioru sceny 1

- [ ] Po wejściu siedzę w kabinie, podłoga jest pod stopami, horyzont stoi nieruchomo.
- [ ] Rozumiem bez pomocy, jak chwycić dźwignie i co robi każda z nich.
- [ ] Ładunek daje się przenieść i odłożyć. Gdy mi nie wychodzi, scena pomaga i idzie dalej.
- [ ] Słyszę, jak cichną odgłosy pracy, a potem syrenę z oddali.
- [ ] Widzę pochód idący w stronę bramy.
- [ ] Lektor i plansza zgadzają się co do słowa z tym dokumentem. Wszystko ma napisy.
- [ ] Przez całą scenę nie mam nudności i obraz nie szarpie.

## Scena 2: pod bramą nr 2, wieczór 27 sierpnia 1980 r.

**Rola gracza:** mieszkanka lub mieszkaniec Gdańska. Postać jest fikcyjna i bezimienna. Teksty nie zdradzają płci gracza.

**Cel sceny:** gracz szuka strajkującego brata i podaje mu paczkę przez kratę.

**Czas:** ok. 3 minut.

**Pora:** późny zmierzch, po mszy przy bramie (F2-03). Źródło nie podaje godziny wyczytywania nazwisk (F2-02), dlatego pora jest wyborem inscenizacyjnym i plansza to mówi.

### Przebieg

| Etap | Czas | Co się dzieje | Co robi gracz | Kiedy dalej |
| --- | --- | --- | --- | --- |
| S2-1 W tłumie | ok. 30 s | Tłum przed zamkniętą bramą, kwiaty i kolorowe żarówki na bramie, gwar. Lektor L2-01, L2-02. | Rozgląda się; trzyma paczkę | Po L2-02 |
| S2-2 Kogo zapytać | ok. 60 s | Lektor L2-03. Kilkanaście osób można wskazać i zapytać. Mieszkańcy odsyłają do stoczniowców przy bramie (N2-01, N2-02). Stoczniowiec przy bramie pyta o nazwisko (N2-03) i potwierdza (N2-04). | Wskazuje ludzi i pyta | Po N2-04 albo po 75 s z pomocą sceny |
| S2-3 Wywołanie | ok. 40 s | Megafon M2-01. W tłumie przechodzą z rąk do rąk kartki bez czytelnej treści (F2-08). Lektor L2-04. | Czeka przy kracie | Po L2-04 |
| S2-4 Paczka | ok. 50 s | Brat podchodzi do kraty i macha. Lektor L2-05. Po przekazaniu paczki brat N2-05, lektor L2-06. | Podaje paczkę przez kratę | Po L2-06 |
| S2-5 Plansza | bez limitu | Plansza końcowa sceny 2 | Czyta, wybiera „Zakończ” albo „Jeszcze raz” | Na żądanie gracza |

### Teksty

| ID | Kto mówi | Tekst | Podstawa |
| --- | --- | --- | --- |
| L2-01 | lektor | Środa, 27 sierpnia 1980 roku. Czternasty dzień strajku. Stoisz przed bramą numer dwa Stoczni Gdańskiej. | F2-01 |
| L2-02 | lektor | Twój brat Jan pracuje na wydziale K-3. Od początku strajku nie wrócił do domu. Masz dla niego paczkę z jedzeniem. | fikcja |
| L2-03 | lektor | Brama jest zamknięta. Zapytaj ludzi, jak wywołać kogoś ze stoczni. | fikcja, F1-07 |
| N2-01 | kobieta w tłumie | Też czekam na swojego. Zapytaj tych przy bramie. | fikcja |
| N2-02 | mężczyzna w tłumie | Podaj nazwisko stoczniowcom przy bramie. Wywołają go przez megafon. | fikcja, F2-02 |
| N2-03 | stoczniowiec przy bramie | Kogo szukasz? Nazwisko i wydział. | fikcja |
| N2-04 | stoczniowiec przy bramie | Jan Kowalski, K-3. Zaraz wywołamy. | fikcja |
| M2-01 | głos z megafonu | Jan Kowalski, wydział K-3, proszony do bramy numer dwa. Czeka rodzina. | fikcja, mechanizm z F2-02 |
| L2-04 | lektor | Oficjalne media mówiły o strajku mało i nieprawdziwie. Wiadomości wynosili ze stoczni sami stoczniowcy: komunikaty i odezwy Biura Informacyjnego MKS. | F2-08 |
| L2-05 | lektor | To on. Podaj mu paczkę przez kratę. | fikcja |
| N2-05 | brat | Jesteś! Dziękuję. Trzymamy się. | fikcja |
| L2-06 | lektor | Przez bramę numer dwa płynęła do stoczni pomoc: żywność, leki i pieniądze. Pod bramami zbierały się rodziny strajkujących i mieszkańcy miasta. | F2-04, F2-07 |

### Plansza końcowa sceny 2

Tekst planszy, bez zmian:

> **Co było prawdą**
>
> - 27 sierpnia 1980 r. przez megafony wyczytywano nazwiska osób wzywanych ze stoczni do rodzin. (meldunki SB, „Wolność i Solidarność” nr 8)
> - Tego wieczoru przy bramie odprawiono mszę. Po niej rozchodziło się ok. 5 tys. osób. (tamże)
> - Przez bramę nr 2 płynęła do stoczni pomoc: żywność, leki i pieniądze. (ECS)
> - Od 15 sierpnia na bramie wieszano kwiaty. W nocy z 16 na 17 sierpnia zawisły na niej obraz Matki Boskiej, zdjęcie papieża i wianek z kolorowych żarówek. (meldunki SB)
> - Oficjalne media mówiły o strajku mało i nieprawdziwie. Wiadomości wynosili stoczniowcy. (IPN)
>
> **Co było fikcją**
>
> - Postać gracza, brat i jego nazwisko oraz rozmowy w tłumie. Scena łączy zdarzenia z kilku dni strajku. Meldunek nie podaje godziny wyczytywania nazwisk. Liczby z meldunków SB są szacunkowe.
>
> **Zobacz:** historyczną Bramę nr 2 Stoczni Gdańskiej i tablice z 21 postulatami na wystawie stałej ECS.

Podstawa planszy: F2-02, F2-03, F2-04, F2-06, F2-08, F2-10, F2-13.

### Przestrzeń i sterowanie

- Gracz stoi ok. 5 m przed bramą, twarzą do niej. Może się obracać w miejscu.
- Brama: dwuskrzydłowa, ze stalowych prętów, ok. 8 m szerokości i 3 m wysokości, zamknięta. Po prawej budynek biura przepustek. Przy nim dwie jasne płyty z nieczytelnymi liniami (F2-10).
- Na bramie: kwiaty, wianek z kolorowych żarówek i dwie ramy z uproszczonym, nieczytelnym wypełnieniem (F2-06, F2-07). Na słupie głośniki tubowe.
- Przed bramą 150–300 postaci, w tym 12 rozmówców w promieniu 2–6 m od gracza. Za bramą 15–25 stoczniowców w kaskach i kombinezonach. Postacie są stylizowane, bez rysów twarzy.
- Światło: granatowe niebo, ciepłe światło lamp i żarówek.
- Wskazywanie rozmówcy: promień z kontrolera i spust. Rozmówca, którego można wskazać, wyraźnie się wyróżnia.
- Paczkę gracz trzyma w dłoni. Przekazuje ją, wsuwając dłoń z paczką między pręty przy bracie.
- Tło dźwiękowe: gwar tłumu, kroki, odległe głosy z megafonu bez słów poza M2-01.

### Test odbioru sceny 2

- [ ] Stoję w tłumie przed zamkniętą bramą i widzę kwiaty oraz kolorowe żarówki.
- [ ] Rozumiem bez pomocy, że mam pytać ludzi, i widzę, kogo mogę wskazać.
- [ ] Trafiam do stoczniowca przy bramie. Gdy mi nie wychodzi, scena pomaga.
- [ ] Słyszę wezwanie przez megafon z kierunku głośników.
- [ ] Brat podchodzi, a paczkę daje się podać przez kratę.
- [ ] Wszystkie kwestie i plansza zgadzają się co do słowa z tym dokumentem. Wszystko ma napisy.
- [ ] Nie mam nudności, a tłum nie powoduje spadku płynności.

## Wspólne nagrania mowy

Są w repozytorium od pierwszego commita, takie same dla obu wersji: 19 plików MP3 w `public/assets/audio/mowa/` (mono, 44,1 kHz, wyrównana głośność). Czas trwania każdego pliku podaje `public/assets/audio/mowa/manifest.json`. Nie nagrywasz ich ponownie i nie podmieniasz.

| Głos | Pliki |
| --- | --- |
| Lektor | L1-01 do L1-07, L2-01 do L2-06 |
| Kobieta w tłumie | N2-01 |
| Mężczyzna w tłumie | N2-02 |
| Stoczniowiec przy bramie | N2-03, N2-04, M2-01 |
| Brat | N2-05 |

Efekt megafonu dla M2-01 nakładasz w aplikacji, żeby obie wersje dostały ten sam czysty plik.
