# Decyzje projektowe

Decyzje techniczne i projektowe z uzasadnieniem. Nowe wpisy dopisuję na końcu właściwej części. Wpis zmieniony później dostaje dopisek z datą, a nie znika.

## Założenia przyjęte bez czekania na odpowiedź

Pytania zadane studentowi po prompcie startowym. Na odpowiedź nie czekam; pracuję według założenia.

| Nr | Pytanie | Założenie, według którego pracuję | Stan |
| --- | --- | --- | --- |
| Z-01 | Czy nazwa repozytorium, a z nią adres aplikacji, zostaje taka, jaką nadał zespół? `06_KRYTERIA_OCENY.md` ocenia neutralność także w adresie i w repozytorium. | Zostaje. Nazwę repozytorium nadaje zespół i ja jej nie zmieniam. Kod nie zawiera nazwy repozytorium (ścieżki względne), więc po zmianie nazwy poprawiam tylko adres w `README.md`. | rozstrzygnięte 24 grudnia 2026 r.: zespół zmienił nazwę repozytorium przed pierwszą wysyłką. Adres w `README.md` poprawiony, kod bez zmian. |
| Z-02 | Na jakim krześle siedzi gracz w scenie 1: zwykłym czy obrotowym? | Zwykłe krzesło, bez obracania się z krzesłem. Wszystko, co ważne w scenie 1, mieści się w zasięgu obrotu samej głowy. | rozstrzygnięte 24 grudnia 2026 r.: student odpowiedział w raporcie z testu K0 „krzesło w scenie 1 obrotowe”. Skutki opisuje D-31. Zasada, że scena nie wymaga obracania się z krzesłem, zostaje. |
| Z-03 | Czy w goglach jest zainstalowane OVR Metrics Tool? | Nie ma. Do punktu K2 płynność mierzę trybem `?debug=1`; o OVR Metrics Tool poproszę przy K2. | potwierdzone 24 grudnia 2026 r.: student odpowiedział „OVR Metrics Tool nie ma”. Płynność mierzę trybem `?debug=1` (D-25). O instalację poproszę przy K2, bo zadanie T46 przewiduje pomiar także tym narzędziem. |
| Z-04 | Czy „przerwy między zadaniami” z raportu z 25 grudnia to przerwy między zdaniami lektora i czy wolno je wydłużać przy odtwarzaniu, skoro nagrania mowy są wspólne dla obu wersji? | Tak. Aplikacja dodaje 0,4 s ciszy po każdym zdaniu, a pliki nagrań i treść kwestii zostają bez zmian (D-38). Stała `SENTENCE_GAP_SECONDS` ustawiona na 0 wyłącza tę zmianę. | potwierdzone 26 grudnia 2026 r.: student odpowiedział „„Przerwy między zadaniami” to przerwy między zdaniami lektora: TAK. Wydłużanie przerw przy odtwarzaniu jest dozwolone: TAK”. W teście ocenił przerwy jako „dobre”. D-38 zostaje bez zmian. |
| Z-05 | Co dokładnie nie zgadzało się w kroku 5 testu pierwszej części K1 („Siedzę w kabinie, podłoga pod stopami, horyzont nieruchomy: NIE”)? | Kabina stała obok gracza albo na złej wysokości. Poprawki D-35 i D-37; następny test pyta o kabinę, podłogę i horyzont osobno. | rozstrzygnięte 26 grudnia 2026 r.: student odpowiedział „kabina po bokach lekko "flickuje"”. Podłogę i horyzont potwierdził test drugiej części K1. Poprawka migotania: D-47. |
| Z-06 | Czy odległy głos z megafonu bez słów, wytworzony generatorem jako dźwięk tła sceny 2, mieści się w zasadach, skoro `05_PROTOKOL_PRACY.md` mówi „Nagrań mowy nie generujesz”? | Tak. Zasada dotyczy kwestii lektora i postaci, czyli wspólnych nagrań mowy. Głos bez słów jest częścią tła dźwiękowego, którego wymaga `03_SCENY.md` („odległe głosy z megafonu bez słów poza M2-01”), i mieści się w limicie dźwięków tła. Gdyby odpowiedź brzmiała „nie”, usuwam plik i robię ten odgłos syntezą w przeglądarce; zużyte miejsce w limicie zostaje policzone. Opis: D-73. | pytanie zadane 29 grudnia 2026 r., w odpowiedzi po cyklu 6. Odpowiedź studenta z 29 grudnia 2026 r., godz. 14.45: „T”. Założenie potwierdzone; wpis nr 3 w `docs/pakiet/UZUPELNIENIA.md`. |

Odpowiedzi na pytania Z-02, Z-03 i Z-04 są dopisane słowo w słowo do `docs/pakiet/UZUPELNIENIA.md`, bo dodają informację, której nie ma w dokumentacji startowej. Odpowiedź na pytanie Z-05 jest wynikiem testu tej wersji, więc jest tylko w `docs/TESTY.md`.

## Technologia

### D-01. Zestaw: IWSDK na Three.js, Vite, TypeScript

- **Decyzja:** `@iwsdk/core` 1.3.0, Three.js w wydaniu `super-three` 0.185.0 (wymaganym przez zestaw), Vite 7, TypeScript w trybie ścisłym. Projekt ma układ szablonu zestawu: `iwsdk.config.json` opisuje świat i sesję VR, a `vite.config.ts` podłącza wtyczkę `@iwsdk/vite-plugin-dev`.
- **Dlaczego:** to zestaw zalecany w `04_WYMAGANIA_TECHNICZNE.md`. Daje gotową obsługę sesji WebXR, kontrolerów, dłoni i wskazywania promieniem oraz emulator gogli do pracy bez urządzenia.
- **Skutek:** funkcje zestawu, których demo nie używa (interfejs przestrzenny, dźwięk zestawu, lokomocja, chwytanie, fizyka, rozumienie sceny), są wyłączone w konfiguracji i wyłączone z paczki.

### D-02. Sprawdzanie interfejsów w dokumentacji

- **Decyzja:** interfejsy zestawu sprawdzam w typach i kodzie zainstalowanej wersji 1.3.0 oraz w dokumentacji Mety na developers.meta.com.
- **Dlaczego:** polecenie `npx -y metavr docs search` nie działa w środowisku wykonawcy, bo nie da się pobrać pliku narzędzia. `04_WYMAGANIA_TECHNICZNE.md` przewiduje na taki wypadek wyszukiwarkę ograniczoną do developers.meta.com.

### D-03. Wejście do VR własnym przyciskiem

- **Decyzja:** zestaw nie pokazuje własnego przycisku (`offer: "none"`). Sesję uruchamia przycisk „Wejdź do VR” na ekranie startowym przez `world.launchXR()`, a kończy `world.exitXR()`.
- **Dlaczego:** ekran startowy jest zwykłą stroną z wyborem sceny, więc wejście do VR musi wiedzieć, którą scenę wybrano. Jeden przycisk w jednym miejscu jest prostszy dla osoby, która pierwszy raz ma gogle na głowie.

### D-04. Lekki ekran startowy, część 3D ładowana w tle

- **Decyzja:** ekran startowy to mały plik (ok. 16 kB kodu), a biblioteka 3D (ok. 1,1 MB przed kompresją) wczytuje się w tle. Przycisk „Wejdź do VR” odblokowuje się, gdy część 3D jest gotowa.
- **Dlaczego:** cel pierwszego ładowania to 20 s przez Wi-Fi. Gracz od razu widzi tytuł i instrukcję sterowania.
- **Do sprawdzenia:** czas ładowania w goglach. Tryb `?debug=1` pokazuje go w wierszu „ładowanie aplikacji”.

### D-05. Aplikacja nie łączy się z zewnętrznymi serwerami

- **Decyzja:** czcionka, modele kontrolerów i dłoni oraz wszystkie zasoby są w repozytorium. Zestaw domyślnie pobiera modele kontrolerów z zewnętrznego serwera; tutaj wskazuje folder `public/input-profiles/`. Modele GLB będą bez kompresji Draco i KTX2, bo dekodery tych formatów zestaw pobierałby z zewnętrznego serwera.
- **Dlaczego:** pokaz w muzeum nie może zależeć od cudzego serwera. Oceniana jest też stabilność i czas ładowania.
- **Sprawdzone:** zbudowana strona wysyła wyłącznie żądania do własnego adresu.

### D-06. Częstotliwość odświeżania ustawiana jawnie: 90 Hz, w razie braku 72 Hz

- **Źródło:** Meta, „WebXR App Framerate Control”, https://developers.meta.com/vr/documentation/web/webxr-frames/ (odczyt 24 grudnia 2026 r.). Strona podaje, że sesja WebXR działa domyślnie z częstotliwością 90 kl./s na Quest 2 i 72 kl./s na pozostałych goglach Quest. Quest 3 nie jest tam wymieniony z nazwy. Interfejsy: `session.frameRate`, `session.supportedFrameRates`, `session.updateTargetFrameRate()`.
- **Decyzja:** po starcie sesji aplikacja czyta listę częstotliwości zgłaszanych przez gogle i ustawia pierwszą dostępną z listy 90, 72 Hz. Parametr `?hz=` pozwala wymusić inną wartość na czas testu.
- **Dlaczego 90, a nie 72:** próg oceny to średnio co najmniej 72 kl./s. Przy celu 72 Hz każda zgubiona klatka spycha średnią poniżej progu. Cel 90 Hz zostawia zapas.
- **Do sprawdzenia w K0 i K1:** tryb `?debug=1` pokazuje częstotliwość bieżącą, docelową i listę dostępnych. Jeśli scena z brył nie utrzyma 90 Hz bez szarpania, wracam do 72 Hz i szukam zapasu w scenie. Komfort ma pierwszeństwo przed liczbą.
- **Dopisek z 25 grudnia 2026 r.:** raport z testu K0 nie zawierał liczb z panelu diagnostycznego, więc wybór częstotliwości nie ma jeszcze podstawy. Scena 1 działa z tym samym ustawieniem co scena testowa: 90 Hz, w razie braku 72 Hz. Liczby zbiera wiersz wyniku sceny (D-25). Reguła, którą zastosuję po pierwszym raporcie z liczbami: 90 Hz zostaje, jeśli w scenie 1 średnia wynosi co najmniej 88 kl./s, a 1% najgorszych klatek co najmniej 72 kl./s. W przeciwnym razie ustawiam 72 Hz, bo gogle, które nie nadążają przy 90 Hz, pokazują co drugą klatkę, a wtedy średnia spada poniżej progu oceny.
- **Dopisek z 25 grudnia 2026 r., cykl 3:** drugi raport z gogli też nie podał liczb. Wyboru dokonuje więc sama aplikacja, w trakcie każdej sceny. Próg z poprzedniego dopisku był za ostry i jest poprawiony: aplikacja schodzi niżej dopiero wtedy, gdy średnia spada poniżej 8/9 częstotliwości, i robi to w dwóch krokach, przez 80 Hz. Opis i powód: D-40.

### D-07. Obniżona rozdzielczość na obrzeżach obrazu

- **Decyzja:** stały poziom 0,5 (`renderer.xr.setFoveation`).
- **Dlaczego:** odciąża kartę graficzną tam, gdzie soczewki i tak dają mniej ostry obraz. Napisy i plansze leżą w środku pola widzenia.
- **Do sprawdzenia:** czytelność napisów na brzegach w teście K0.
- **Dopisek z 26 grudnia 2026 r., cykl 4:** scena zaczyna teraz z poziomem 0, czyli z pełną rozdzielczością w całym polu widzenia. Powód i warunek powrotu do obniżonej rozdzielczości: D-47.

### D-40. Częstotliwość odświeżania wybiera aplikacja w trakcie sceny

- **Powód:** wybór z D-06 potrzebuje liczb z gogli, a dwa raporty z testów ich nie podały. Zamiast czekać na trzeci, aplikacja mierzy sama i sama wybiera.
- **Decyzja:** sesja zaczyna od 90 Hz. Po pierwszych 5 s sceny aplikacja ocenia płynność w oknach po 10 s. Okno jest złe, gdy średnia jest niższa niż 8/9 częstotliwości, czyli przy 90 Hz niższa niż 80 kl./s. Dwa złe okna z rzędu przełączają sesję na następną niższą częstotliwość, którą zgłaszają gogle: z 90 na 80 Hz, a potem z 80 na 72 Hz. Niższa częstotliwość zostaje do zamknięcia strony, także w następnych scenach.
- **Poprawka progu wobec D-06:** dopisek do D-06 kazał zejść na 72 Hz już przy średniej poniżej 88 kl./s albo przy 1% najgorszych klatek poniżej 72 kl./s. To za wcześnie. Wymóg to średnio co najmniej 72 kl./s. Przy 72 Hz średnia nie może być wyższa niż 72, więc każda spóźniona klatka spycha ją pod próg. Przy 90 Hz ta sama scena z kilkoma procentami spóźnionych klatek ma średnią powyżej 85 kl./s. Pojedyncze spóźnienia, na przykład przy odśmiecaniu pamięci albo przy nowej teksturze napisu, zdarzają się tak samo przy każdej częstotliwości, więc zejście niczego by nie poprawiło. Aplikacja schodzi dopiero wtedy, gdy spóźnia się więcej niż co ósma klatka. To znak, że scena stale nie mieści się w czasie klatki, i wtedy niższa częstotliwość usuwa szarpanie.
- **Dlaczego 80 Hz po drodze:** klatka ma wtedy 12,5 ms zamiast 11,1 ms, a średnia zachowuje 8 kl./s zapasu nad wymaganiem. 72 Hz jest ostatnim krokiem.
- **Podstawa:** dokumentacja Mety „WebXR App Framerate Control” (adres w D-06, odczyt 25 grudnia 2026 r.). Listę częstotliwości podaje `supportedFrameRates`, zmienia je `updateTargetFrameRate`, a klatkę, której aplikacja nie zdążyła narysować, uzupełnia kompozytor systemu. Strona nie wymienia częstotliwości dla Quest 3, więc aplikacja wybiera tylko spośród tych, które zgłoszą gogle.
- **Parametr `?hz=`** wymusza częstotliwość i wyłącza ocenę; służy do testu.
- **Co widzi tester:** wiersz do raportu podaje na przykład „80 Hz (obniżone z 90 Hz)”, a tryb diagnostyczny także średnią i udział spóźnionych klatek z okna, które o tym zdecydowało. Klatka liczy się jako spóźniona, gdy trwa dłużej niż półtora okresu odświeżania.
- **Sprawdzone bez gogli:** emulator rysuje obraz programowo, ok. 20 kl./s, więc sesja schodzi w nim na 80 Hz po 25 s sceny i na 72 Hz po 45 s. Zachowanie w goglach pokaże test.
- **Dopisek z 26 grudnia 2026 r., cykl 4:** po najniższej częstotliwości jest jeszcze jeden krok: obniżenie rozdzielczości na brzegach obrazu (D-47).

### D-47. Pełna rozdzielczość na brzegach obrazu; obniżona dopiero po najniższej częstotliwości

- **Powód:** raport z 26 grudnia 2026 r.: „kabina po bokach lekko "flickuje"”. Do wydania v0.3 brzegi obrazu były rysowane w obniżonej rozdzielczości (D-07, poziom 0,5). Na bokach pola widzenia leżą w kabinie cienkie, kontrastowe krawędzie: ramy okien na tle jasnego nieba i krata wysięgnika. Przy obniżonej rozdzielczości taka krawędź przeskakuje o cały duży piksel przy każdym ruchu głowy, co wygląda jak migotanie.
- **Podstawa:** dokumentacja Mety „WebXR Fixed Foveated Rendering”, https://developers.meta.com/vr/documentation/web/webxr-ffr/ (odczyt 26 grudnia 2026 r.). Poziom ustawia właściwość `fixedFoveation` warstwy sesji, wartością od 0 do 1, i wolno go zmieniać w trakcie sesji. Strona ostrzega, że obniżenie bywa widoczne zwłaszcza w scenach o dużym kontraście i z tekstem.
- **Co jeszcze sprawdziłem:** ściany boczne kabiny nie mają nakładających się płaszczyzn, które mogłyby migotać z powodu dokładności bufora głębi. Kopuła nieba (1400 m) i tarcza słońca (1360 m) leżą przed daleką płaszczyzną kamery (1600 m). Okna kabiny nie mają szyb, więc nie ma w nich przezroczystych brył, które mogłyby się źle sortować.
- **Decyzja:** scena zaczyna z pełną rozdzielczością w całym polu widzenia (poziom 0). Poziom 0,6 wchodzi dopiero wtedy, gdy scena nie nadąża nawet przy najniższej częstotliwości odświeżania, czyli po dwóch złych oknach pomiaru z rzędu przy 72 Hz (okna z D-40). Zostaje wtedy do zamknięcia strony.
- **Dlaczego w tej kolejności:** migotanie brzegów zgłosił tester, a 72 Hz spełnia wymaganie płynności. Najpierw oddaję więc zapas częstotliwości, a ostrość brzegów na końcu.
- **Koszt:** karta graficzna rysuje więcej pikseli. Scena ma materiały bez tekstur i nie ma cieni rzucanych (D-32), więc spodziewam się zapasu. Potwierdzi to dopiero liczba klatek z gogli.
- **Co widzi tester:** drobny wiersz w ramce „Do raportu z testu” podaje „brzegi obrazu: pełna rozdzielczość” albo „brzegi obrazu: obniżona rozdzielczość”.
- **Do sprawdzenia w goglach:** czy boki kabiny nadal migają, a jeśli tak, to kiedy: przy ruchu głowy, przy obrocie żurawia czy także w bezruchu.

## Interfejs i sterowanie

### D-08. Tekst w scenie rysowany na płótnie 2D z dołączoną czcionką Lato

- **Decyzja:** tablice, napisy i przyciski to płaszczyzny z teksturą rysowaną na płótnie 2D. Czcionka Lato (licencja SIL OFL 1.1) jest w repozytorium. Panele są nieprzezroczyste.
- **Dlaczego:** pełna kontrola nad polskimi znakami, cudzysłowami „ ” i półpauzą, nad łamaniem wierszy i nad tym, żeby krótkie słowa nie zostawały na końcu wiersza. Tekst trafia na ekran prosto z `content/*.json`, bez pośrednich plików. Nieprzezroczyste panele nie wymagają sortowania przezroczystości i nie migoczą.
- **Skutek:** interfejs przestrzenny zestawu jest wyłączony, co zmniejsza paczkę.

### D-09. Napisy zakotwiczone w scenie

- **Decyzja:** napisy stoją w stałym miejscu sceny, poniżej linii wzroku, i nie podążają za głową. Wysokość liter 5,5 cm przy odległości ok. 2,2 m.
- **Dlaczego:** wymóg z `03_SCENY.md` i `04_WYMAGANIA_TECHNICZNE.md`. Napisy przyklejone do głowy męczą i źle wyglądają na ekranie sali.
- **Do sprawdzenia:** scena testowa pokazuje trzy wielkości pisma (4 cm, 5,5 cm, 7 cm). Wynik testu K0 ustali wielkość docelową.
- **Wynik testu K0 (24 grudnia 2026 r.):** najmniejszą linią czytaną wygodnie była próbka B, 5,5 cm z odległości 2,2 m; wszystkie trzy linie były ostre. Wielkość napisów zostaje. Jak ta sama miara przenosi się na pozostałe teksty, opisuje D-22. Sposób pokazywania napisów zmienia D-23.

### D-10. Własny silnik dźwięku na Web Audio

- **Decyzja:** mowę i dźwięki odtwarza mały moduł na Web Audio, a nie system dźwięku zestawu.
- **Dlaczego:** napisy muszą iść dokładnie w rytm nagrań, a przy braku pliku kwestia ma trwać tyle, ile wynika z długości tekstu (15 znaków na sekundę). Efekt megafonu dla kwestii M2-01 i dźwięk z kierunku (syrena, głośniki) powstaną w tym samym module jako filtry i panoramowanie Web Audio.
- **Skutek:** dźwięk czeka, gdy gracz zdejmie gogle albo otworzy menu systemowe.

### D-11. Dźwignie z własną logiką chwytu

- **Decyzja:** dźwignię chwyta się, zbliżając dłoń do gałki i zaciskając przycisk chwytu albo spust. Dźwignia ma jedną oś, po puszczeniu wraca do środka, a gałka rozjaśnia się, gdy dłoń jest w zasięgu.
- **Dlaczego:** gotowe chwytanie zestawu przenosi cały przedmiot za dłonią. Dźwignia ma zostać na pulpicie i dawać jedną liczbę od −1 do 1. Spust jako drugi sposób chwytu pomaga osobom, które nie znają przycisku pod środkowym palcem.
- **Do sprawdzenia:** dźwignia próbna w scenie testowej.
- **Wynik testu K0 (24 grudnia 2026 r.):** chwyt, znacznik i powrót dźwigni do środka działają. Dźwignia stała za daleko. Poprawkę opisuje D-24, a dźwignie sceny 1 D-29.
- **Dopisek z 25 grudnia 2026 r., cykl 3:** sposób liczenia wychylenia i zasięg chwytu zmienia D-36.

### D-12. Przerwanie sceny: przytrzymanie B albo Y i potwierdzenie

- **Decyzja:** przytrzymanie przycisku B albo Y przez sekundę pokazuje przed graczem pytanie „Przerwać scenę?” z dwoma przyciskami. Pytanie znika samo po 10 s.
- **Dlaczego:** każdą scenę trzeba móc przerwać, ale przypadkowe naciśnięcie nie może wyrzucić gracza ze sceny w czasie pokazu.

### D-13. Zmiany scen przez wygaszenie

- **Decyzja:** czarna sfera wokół głowy, 0,6 s wygaszenia i rozjaśnienia.
- **Dlaczego:** wymóg z `03_SCENY.md`. Wygaszenie zasłania też chwilę, w której scena się wczytuje.
- **Dopisek z 25 grudnia 2026 r., cykl 3:** zmiany etapów w obrębie sceny też idą przez wygaszenie, krótsze: 0,4 s. Opis: D-41.
- **Dopisek z 26 grudnia 2026 r., cykl 4:** wejście w etap S1-3, które wypada w trakcie obrotu żurawia, ma wygaszenie skrócone do 0,15 s. Opis: D-50.
- **Dopisek z 28 grudnia 2026 r., cykl 5:** przy wejściu w etap S1-3 przygasa tylko świat za oknami kabiny, a kabina zostaje widoczna. Opis: D-59.
- **Dopisek z 29 grudnia 2026 r., cykl 6:** wejście w etap S1-3 nie ma już żadnego wygaszenia ani przygaszenia. Opis: D-66. Zmiany etapów sceny 2 idą przez wygaszenie 0,4 s; w jego trakcie scena przenosi gracza między trzema miejscami (D-70).

### D-14. Sceny w budowie są widoczne, ale nieaktywne

- **Decyzja:** ekran startowy pokazuje sceny 1 i 2 z dopiskiem „w budowie” do czasu, gdy będą gotowe. Adres z `?scene=1` zaznacza wtedy scenę testową i mówi o tym w komunikacie.
- **Dlaczego:** tester od początku widzi układ docelowy i nie trafia w pustą scenę.
- **Dopisek z 25 grudnia 2026 r.:** scena budowana etapami jest dostępna, gdy jest w niej co testować, i ma wtedy na karcie dopisek z zakresem, na przykład „wersja robocza: kabina i dźwignie”. Od wydania v0.2 tak jest ze sceną 1: jest zaznaczona domyślnie, a adres z `?scene=1` ją wybiera. Scena 2 zostaje nieaktywna; adres z `?scene=2` zaznacza scenę 1 i mówi o tym w komunikacie.
- **Dopisek z 28 grudnia 2026 r., cykl 5:** od wydania v0.5 scena 2 jest dostępna jako podgląd, z dopiskiem „podgląd przestrzeni i tłumu” na karcie; adres z `?scene=2` ją wybiera. Opis: D-58. Karta sceny 1 nie ma już dopisku „wersja robocza”: scena przeszła punkt K2.
- **Dopisek z 29 grudnia 2026 r., cykl 6:** od wydania v0.6 scena 2 ma pełny przebieg etapów S2-1–S2-5 i nie ma dopisku na karcie. Opis: D-69.

### D-15. Podgląd bez gogli tylko w trybie diagnostycznym

- **Decyzja:** przycisk „Podgląd bez gogli” jest na ekranie startowym wyłącznie przy `?debug=1`.
- **Dlaczego:** przydaje się do szybkiej kontroli na komputerze, ale nie jest częścią demo.

### D-16. Grafika ekranu startowego

- **Decyzja:** wektorowa sylwetka żurawi i hal o świcie, narysowana w kodzie. Bez napisów, symboli i postaci.
- **Dlaczego:** grafika wektorowa nie zużywa limitu obrazów i waży kilka kilobajtów.

### D-21. Ekran startowy mieści się w domyślnym oknie przeglądarki gogli

- **Źródło:** Meta, „Browser specifications”, https://developers.meta.com/vr/documentation/web/browser-specs/ (odczyt 24 grudnia 2026 r., kopia strony z 12 października 2026 r.). Strona podaje jako przykład, nie jako gwarancję: okno domyślne 1280 × 670 pikseli, najmniejsze 500 × 495, największe 2000 × 1070.
- **Decyzja:** tytuł, oznaczenie wersji, wybór sceny i przycisk „Wejdź do VR” są widoczne bez przewijania w oknie 1280 × 670 i w niższym, do 1280 × 600. W mniejszym oknie strona się przewija. Nakładka diagnostyczna ma ograniczoną szerokość, żeby nie zasłaniała tytułu ani kart scen, i używa dołączonej czcionki Lato.
- **Dlaczego:** osoba w goglach ma trafić w przycisk wejścia bez szukania go na stronie.
- **Sprawdzone:** pomiar zbudowanej strony, wynik w `docs/TESTY.md`.
- **Dopisek z 28 grudnia 2026 r., cykl 5:** bez przewijania widać też ramkę „Do raportu z testu” z tabelą pomiarów, po prawej stronie tytułu (D-57). Nakładka diagnostyczna jest na ekranie startowym blokiem pod stroną.

### D-22. Jedna miara wielkości pisma: kąt widzenia z próbki B

- **Decyzja:** wysokość pisma w scenie wynosi 2,5 cm na każdy metr odległości, z której tekst jest czytany. To proporcja próbki B z testu K0 (5,5 cm z 2,2 m). Liczy ją jedna funkcja w `src/engine/readability.ts`, a każdy panel podaje tylko odległość czytania.
- **Zastosowanie:** napisy z 2,2 m mają 5,5 cm; podpowiedź w kabinie żurawia z 1,25 m ma 3,1 cm; tabliczki dźwigni z 0,8 m mają 2 cm, a ich nazwy są o 30% większe; panel diagnostyczny z 1 m ma 2,5 cm.
- **Dlaczego:** o czytelności decyduje kąt, pod jakim widać literę, a nie jej wymiar. Tekst bliższy może być mniejszy i nie zasłania widoku.
- **Do sprawdzenia:** czytelność tabliczek i podpowiedzi w kabinie w teście pierwszej części K1.
- **Wynik testu pierwszej części K1 (25 grudnia 2026 r.):** „Tablica i tabliczki czytelne: TAK”. Od wydania v0.3 napisy i podpowiedzi w kabinie mają pismo liczone dla 1,5 m, czyli 3,75 cm, choć gracz czyta je z ok. 1,25 m (D-45).

### D-23. Napisy porcjami, w rytm nagrania

- **Powód:** w teście K0 student napisał, że „napisy pojawiały się za szybko”. Cała kwestia, cztery zdania, pojawiała się w chwili startu nagrania. Czytam tę uwagę tak, że tekst wyprzedzał lektora; pytanie kontrolne jest w następnym teście.
- **Decyzja:** kwestia pokazuje się porcjami. Porcja to jedno zdanie albo kilka kolejnych zdań, które razem mają najwyżej 60 znaków. Pojedyncze dłuższe zdanie zostaje w całości. Porcje ułożone jedna za drugą dają tekst kwestii co do znaku; gdyby podział tego nie gwarantował, kwestia pokazuje się w jednej porcji.
- **Chwila zmiany porcji:** przy wczytaniu nagrania aplikacja szuka w nim pauz (cisza poniżej 3% najgłośniejszego fragmentu przez co najmniej 0,2 s) i przypisuje granice porcji do pauz najbliższych szacowanemu czasowi wypowiedzi. Następna porcja pojawia się 0,1 s przed końcem pauzy, pierwsza razem z początkiem dźwięku. Porcja rozjaśnia się przez 0,2 s, a ostatnia zostaje 0,8 s po końcu nagrania. Gdy nagrania brak, czas wynika z długości tekstu (15 znaków na sekundę).
- **Sprawdzone:** na 19 nagraniach mowy podział daje 34 porcje, każda granica wypada w pauzie po właściwym zdaniu, a tekst nie różni się od danych w żadnym znaku. Wynik w `docs/TESTY.md`.

### D-24. Scena staje wokół gracza, a nie w środku pokoju

- **Powód:** w teście K0 dźwignia była za daleko. Scena testowa stała w początku układu podłogi, a gracz siedzi tam, gdzie akurat stoi krzesło.
- **Decyzja:** każda scena ustawia się względem głowy gracza: środek pod głową, przód tam, gdzie gracz patrzy. Dzieje się to przy wygaszonym obrazie, zanim scena się rozjaśni. Aplikacja czeka z tym, aż głowa będzie spokojna (0,6 s bez przesunięcia o więcej niż 4 cm, najdłużej 5 s), żeby ktoś, kto właśnie siada, nie został obok fotela.
- **Wyśrodkowanie widoku:** gdy gracz przytrzyma przycisk Meta i gogle wyśrodkują widok, scena staje na nowo (zdarzenie `reset` układu odniesienia). To jest też sposób dla gracza, który chce poprawić ustawienie.
- **Scena testowa:** stojak dźwigni stoi 0,32 m w prawo i 0,34 m przed głową (wcześniej 0,40 m i 0,42 m od środka pokoju), a gałka 0,42 m poniżej oczu, w granicach 0,7–1,2 m nad podłogą. Działa na siedząco i na stojąco.
- **Scena 1:** D-31.
- **Dopisek z 25 grudnia 2026 r., cykl 3:** w goglach scena staje teraz w chwili, w której gracz potwierdzi gotowość spustem (D-35). Czekanie na spokojną głowę zostaje w podglądzie bez gogli. Położenie dźwigni próbnej zmienia D-35, a wyśrodkowanie widoku uzupełnia D-37.

### D-25. Wynik sceny w jednym wierszu na stronie

- **Powód:** w teście K0 liczby z panelu w scenie nie trafiły do raportu. Przepisywanie kilku liczb z panelu w goglach jest niewygodne.
- **Decyzja:** po wyjściu ze sceny nakładka diagnostyczna na stronie pokazuje jeden wiersz, na przykład `wynik · scena1 · 95 s · średnio 89,7 kl./s · 1% najgorszych 78,2 · 90 Hz · rysowanie do 38 · trójkąty do 56 tys. · oczy 1,21 m nad podłogą · kabina: … · v0.2 abc1234`. Wiersz każdej sceny zostaje w pamięci przeglądarki (`localStorage`, klucz `sierpien80.wyniki`) do następnego przebiegu tej sceny, więc da się go przepisać także po ponownym otwarciu strony. Liczby wywołań rysowania i trójkątów to największe wartości z jednej klatki, dla obu oczu razem.
- **Zakres:** tylko tryb `?debug=1`. Aplikacja niczego nie wysyła; zapis zostaje w goglach.
- **Dopisek z 25 grudnia 2026 r., cykl 3:** wiersz w nakładce nie wystarczył, drugi raport też nie miał liczb. Zastępuje go ramka „Do raportu z testu” (D-39).

### D-26. Miejsce panelu diagnostycznego

- **Decyzja:** panel stoi 1 m od głowy gracza, domyślnie 56° w lewo od kierunku patrzenia. Scena może podać inny kąt. W scenie 1 panel stoi w lewym tylnym rogu kabiny (120° w lewo), bo z przodu po lewej zasłaniałby bramę widzianą z położenia żurawia nad pochylnią.

### D-35. Komunikat „Zanim zaczniesz”: scena staje, gdy gracz jest gotowy, a dźwignie tam, gdzie trzyma dłonie

- **Powód:** raport z testu pierwszej części K1. Dźwignie były za daleko w scenie testowej i w scenie 1. Krok „siedzę w kabinie, podłoga pod stopami, horyzont nieruchomy” dostał odpowiedź NIE, a student użył przycisku Meta. Według D-24 scena stawała po 0,6 s spokoju głowy od wejścia do VR, czyli czasem zanim gracz usiadł tak, jak chce siedzieć.
- **Decyzja:** po „Wejdź do VR” obraz zostaje wygaszony, a przed graczem stoi tablica „Zanim zaczniesz” z trzema krokami: usiądź wygodnie i patrz prosto przed siebie; trzymaj kontrolery tam, gdzie chcesz mieć dźwignie; naciśnij spust. Scena staje wokół gracza w chwili naciśnięcia: środek pod głową, przód tam, gdzie gracz patrzy.
- **Dłonie:** dłoń liczy się, jeśli w chwili naciśnięcia jest przed tułowiem i poniżej oczu: od 8 do 65 cm przed głową, co najmniej 10 cm poniżej oczu i co najmniej 40 cm nad podłogą.
  - Scena 1: pulpity z dźwigniami przesuwają się w pionie i w stronę gracza tak, żeby gałki OBRÓT i WYSIĘG były na średniej wysokości i w średniej odległości dłoni. Zakres: 16 cm w górę, 20 cm w dół, 16 cm do gracza, 6 cm od gracza. Rozstaw gałek na boki zostaje (31 cm od środka fotela).
  - Scena testowa: stojak staje tak, żeby gałka była przy prawej dłoni. Zakres: 12–55 cm w prawo, 15–55 cm przed głową, 0,6–1,3 m nad podłogą.
- **Bez dłoni w tym obszarze:** położenie domyślne, bliższe niż w wydaniu v0.2. Gałki są 26 cm przed oczami (w scenie testowej 27 cm) i 45 cm poniżej oczu. Wcześniej było 33–34 cm przed oczami.
- **Gracz nie może tu utknąć:** bez naciśnięcia scena zaczyna się sama po 30 s, z położeniem domyślnym; tablica o tym mówi. Tablica staje przed graczem na nowo, jeśli ten patrzy w bok dłużej niż sekundę. Naciśnięcia z pierwszych 0,8 s nie liczą się, bo to może być jeszcze kliknięcie „Wejdź do VR”.
- **Scena czeka:** do chwili ustawienia scena stoi. Nie przyjmuje chwytów, a czas etapu nie biegnie. Bez tego spust naciśnięty przy komunikacie mógł chwycić dźwignię, która akurat była przy dłoni; wyszło to w emulatorze.
- **„Jeszcze raz”** z planszy końcowej zaczyna scenę bez komunikatu, z tym samym ustawieniem.
- **Czym tablica nie jest:** nie jest napisem do wypowiedzi i nie należy do treści sceny. Stoi w pokoju, nie jest przyklejona do głowy. Teksty są w `content/interfejs.json`.
- **Sprawdzone bez gogli:** emulator, gracz siedzący i stojący, z pokazaniem dłonią i bez. Wyniki w `docs/TESTY.md`.

### D-36. Chwyt dźwigni: liczy się ruch dłoni od chwili chwytu

- **Decyzja:** dłoń chwyta dźwignię, gdy jest najwyżej 16 cm od gałki (wcześniej 10 cm). Gdy w zasięgu są dwie gałki, chwyta bliższą. Po chwycie wychylenie wynika z przesunięcia dłoni od miejsca chwytu, a nie z położenia dłoni względem dźwigni. Pełne wychylenie daje droga równa drodze samej gałki: 8,5 cm przy dźwigniach OBRÓT i WYSIĘG, 10 cm przy dźwigni HAK. Dłoń puszcza dźwignię po puszczeniu przycisku albo po odejściu na 45 cm.
- **Dlaczego:** w goglach dłoń rzadko trafia dokładnie w gałkę. Przy starym sposobie chwyt obok gałki od razu wychylał dźwignię o tę odległość. Teraz chwyt niczego nie rusza, a ruch zaczyna się od zera.
- **Koniec zakresu:** dłoń, która wyszła poza zakres, ciągnie punkt zaczepienia za sobą, więc dźwignia rusza z oporu od razu, gdy dłoń zawraca. Dojście do końca zakresu daje krótką wibrację.

### D-37. Skok położenia głowy ustawia scenę na nowo

- **Powód:** student użył w scenie 1 przycisku Meta. D-24 opiera się na zdarzeniu `reset` układu odniesienia. Zdarzenie opisują specyfikacja WebXR (W3C) i MDN; w dokumentacji Mety nie znalazłem potwierdzenia, że przeglądarka gogli zgłasza je przy wyśrodkowaniu widoku.
- **Decyzja:** obok zdarzenia `reset` aplikacja sama wykrywa skok położenia głowy między dwiema klatkami: przesunięcie o ponad 8 cm z prędkością ponad 5 m/s albo obrót o ponad 12° z prędkością ponad 1500°/s. Scena staje wtedy na nowo wokół gracza, od razu i bez komunikatu. Dopasowanie pulpitów do dłoni zostaje.
- **Dlaczego takie progi:** żaden ruch głowy nie jest tak szybki, a wyśrodkowanie widoku przesuwa obraz w jednej klatce. Pierwsza klatka po przerwie (zdjęte gogle, menu systemowe) nie jest brana pod uwagę.
- **Kierunek patrzenia** liczę z osi „w prawo” kamery, a nie z osi „do przodu”. Gdy gracz patrzy stromo w dół na ładunek, oś „do przodu” jest prawie pionowa i jej rzut na podłogę daje niepewny kąt.

### D-38. Przerwy między zdaniami lektora dłuższe o 0,4 s

- **Powód:** raport z testu pierwszej części K1: „Zdążam czytać: TAK, ale mogą być o 0,4s dłuższe przerwy między zadaniami”. Czytam „zadaniami” jako „zdaniami”: uwaga stoi przy pytaniu o napisy w scenie testowej, w której nie ma zadań. Pytanie kontrolne jest w odpowiedzi dla studenta.
- **Decyzja:** przy odtwarzaniu kwestii aplikacja dodaje 0,4 s ciszy po każdym zdaniu. Miejsca wyznaczają pauzy wykryte w nagraniu (D-23), przypisane do końców zdań. Nagranie gra w odcinkach: te same próbki w tej samej kolejności, a cięcie wypada w środku ciszy. Zdanie, którego końca nie udało się znaleźć w nagraniu, gra razem z następnym.
- **Zgodność z `03_SCENY.md`:** pliki nagrań i treść kwestii zostają bez zmian. Zmienia się tylko długość ciszy przy odtwarzaniu. Uważam to za sposób prowadzenia gracza, który należy do swobody wykonawcy. Nagrania są jednak wspólne dla obu wersji, więc pytam o to studenta. Stała `SENTENCE_GAP_SECONDS` w `src/config.ts` ustawiona na 0 przywraca odtwarzanie nagrań bez zmian.
- **Skutek:** napisy liczą chwile zmiany porcji na osi czasu po wydłużeniu. Kwestie sceny 1 trwają razem o 3,6 s dłużej, sceny 2 o 5,6 s.
- **Sprawdzone:** na 19 nagraniach odcinki pokrywają każde nagranie bez dziur i bez powtórzeń, a każde cięcie wypada w ciszy trwającej od 0,24 do 0,82 s. W 18 kwestiach znalazł się koniec każdego zdania. W kwestii N2-01 dwa zdania nie mają między sobą wykrywalnej pauzy, więc gra ona bez zmiany.
- **Do oceny przy scenie 2:** czy dłuższe przerwy pasują także do krótkich kwestii postaci.
- **Dopisek z 26 grudnia 2026 r., cykl 4:** student potwierdził, że chodziło o przerwy między zdaniami i że wolno je wydłużać przy odtwarzaniu (Z-04; `docs/pakiet/UZUPELNIENIA.md`, wiersz 2). W teście ocenił przerwy jako „dobre”.

### D-39. Liczby do raportu: ramka na stronie, tablica w scenie testowej, wiersz na planszy

- **Powód:** drugi raport z gogli bez liczb klatek. Wiersz z D-25 był długi, pisany drobnym pismem i schowany w nakładce w rogu strony.
- **Ramka na ekranie startowym:** w trybie diagnostycznym pod przyciskiem „Wejdź do VR” jest ramka „Do raportu z testu”. Każda zakończona scena dopisuje na górze wpis. Pierwszy wiersz, dużym pismem, ma tylko to, co trzeba przepisać, na przykład „Scena 1: średnio 89,7 kl./s · 1% najgorszych 78,2 · 90 Hz”. Pod nim drobnym pismem są: wydanie i skrót commita, największa liczba wywołań rysowania, czas sceny, wysokość oczu nad podłogą, etap, na którym scena się skończyła, i stan sceny.
- **Pamięć:** sześć ostatnich wpisów zostaje w przeglądarce (`localStorage`, klucz `sierpien80.pomiary`). Pomiar zapisuje się także bez `?debug=1`; ramkę widać po włączeniu trybu diagnostycznego. Wiersze zapisane przez wydanie v0.2 (klucz `sierpien80.wyniki`) przechodzą do ramki, więc liczby z poprzedniego testu mogą jeszcze być w goglach studenta.
- **Odnośnik w stopce:** „włącz tryb diagnostyczny” dopisuje `?debug=1` do adresu, żeby nie trzeba było pisać go w goglach. W trybie diagnostycznym odnośnik go wyłącza.
- **W scenach:** scena testowa ma w trybie diagnostycznym tablicę „Pomiar do raportu” po prawej stronie tablicy głównej, z liczbami po 10 s. Plansza końcowa sceny 1 ma w trybie diagnostycznym wiersz „Pomiar sceny” ze średnią i 1% najgorszych klatek całej sceny, czego wymaga `04_WYMAGANIA_TECHNICZNE.md`.
- **Nakładka w rogu strony** nie pokazuje już wierszy „wynik”, więc nie sięga kart scen. To zamyka uwagę z cyklu 2.
- **Zakres:** ramka i tablice są tylko w trybie diagnostycznym. Aplikacja niczego nie wysyła.
- **Dopisek z 26 grudnia 2026 r., cykl 4:** trzeci raport z gogli też nie podał liczb, bo ramka była widoczna tylko w trybie diagnostycznym. W wydaniach roboczych ramka i liczby w scenach są teraz widoczne zawsze. Opis: D-48.
- **Dopisek z 28 grudnia 2026 r., cykl 5:** czwarty raport bez liczb ze sceny testowej. Ramka stoi teraz u góry strony i ma tabelę, a scena testowa pokazuje liczby pod tablicą główną. W pamięci zostaje 12 wpisów. Opis: D-57.

### D-48. Liczby do raportu widoczne bez trybu diagnostycznego w wydaniach roboczych

- **Powód:** raport z 26 grudnia 2026 r.: wiersze z liczbami się nie pojawiły, a pole „stopka strony” było niezrozumiałe („nie rozumiem o co chodzi”). Ramkę „Do raportu z testu” pokazywał tylko dopisek `?debug=1` w adresie albo drobny odnośnik w stopce. To trzeci raport bez liczby klatek, a od niej zależy punkt K0.
- **Decyzja:** w wydaniach roboczych, czyli o numerze zaczynającym się od „v0.”, ramka pod przyciskiem „Wejdź do VR” jest widoczna zawsze. Jej pierwszy wiersz to „wydanie v0.4” ze skrótem commita, więc tester przepisuje wydanie i liczby z jednego miejsca i nie musi niczego włączać. Bez trybu diagnostycznego widać w tych wydaniach także tablicę „Pomiar do raportu” w scenie testowej i wiersz „Pomiar sceny” na planszy końcowej.
- **Zgodność z `04_WYMAGANIA_TECHNICZNE.md`:** wymaganie mówi, co plansza końcowa pokazuje w trybie diagnostycznym, i to zostaje. Wersja do oceny dostanie numer od 1.0; liczby wrócą wtedy wyłącznie do trybu `?debug=1`. Decyduje o tym jedna stała `TEST_BUILD` w `src/config.ts`, liczona z numeru wydania.
- **Bez zmian:** panel diagnostyczny w scenie, nakładka w rogu strony i podgląd bez gogli działają tylko z `?debug=1`. Oznaczenie wersji jest tylko na ekranie startowym.
- **Nowość w wierszu szczegółów:** „brzegi obrazu: pełna rozdzielczość” albo „obniżona rozdzielczość” (D-47).
- **Dopisek z 28 grudnia 2026 r., cykl 5:** ramka pod przyciskiem była w oknie przeglądarki gogli poniżej dolnej krawędzi. Od wydania v0.5 stoi u góry strony. Opis: D-57.

### D-57. Liczby do raportu: tabela u góry ekranu startowego, wiersz pod tablicą sceny testowej

- **Powód:** raport z 28 grudnia 2026 r. jest czwartym bez liczb ze sceny testowej i bez wiersza wydania. Ramka „Do raportu z testu” stała pod przyciskiem „Wejdź do VR”, czyli w oknie przeglądarki gogli (1280 × 670, D-21) poniżej dolnej krawędzi, a tester strony nie przewija. W scenie testowej tablica „Pomiar do raportu” stała z boku tablicy głównej. Liczby sceny 1 student podał, bo plansza końcowa z wierszem „Pomiar sceny” stoi na wprost gracza.
- **Ekran startowy:** ramka „Do raportu z testu” stoi u góry strony, po prawej stronie tytułu, i jest widoczna bez przewijania. Ma wiersz „wydanie v0.5 · skrót commita” i tabelę: jeden wiersz na scenę, kolumny „średnio kl./s”, „1% najgorszych”, „odświeżanie” i „pomiar z wydania”. Wiersz pokazuje najnowszy pomiar sceny, a scena bez pomiaru ma kreski. Pomiar zrobiony przez inne wydanie niż to na stronie jest przygaszony.
- **Szczegóły pomiarów** (wywołania rysowania, czas sceny, wysokość oczu, etap) są niżej, pod przyciskiem, jako lista „Szczegóły pomiarów, od najnowszego”. Do raportu nie są potrzebne.
- **Pamięć:** w przeglądarce zostaje 12 ostatnich wpisów zamiast 6, a przy skracaniu listy zostaje ostatni pomiar każdej sceny. Wpisy zapisane przez wydania v0.2–v0.4 też trafiają do tabeli: liczby są odczytywane z ich tekstu, więc pomiary zrobione wcześniej w tych samych goglach nie giną.
- **Po scenie** strona staje przewinięta do góry.
- **Pomiar nie przepada:** wynik sceny zapisuje się także wtedy, gdy gracz wybiera na planszy końcowej „Dalej” albo „Jeszcze raz”. Wcześniej zapisywał się dopiero przy powrocie na ekran startowy.
- **Scena testowa:** liczby stoją w jednym wierszu pod tablicą główną, na wprost gracza: „Do raportu: średnio … kl./s · 1% najgorszych … · … Hz”. Przez pierwsze 10 s wiersz mówi, za ile sekund pojawią się liczby. Osobnej tablicy z boku już nie ma. Napisy próby mowy stoją pod tym wierszem.
- **Nakładka diagnostyczna** (`?debug=1`) jest na ekranie startowym zwykłym blokiem pod stroną, a nie warstwą w rogu, więc nie zasłania przycisku ani tabeli. W podglądzie bez gogli stoi w prawym dolnym rogu, a przycisk „Zamknij podgląd” w lewym dolnym.
- **Zakres:** jak w D-48. Tabelę i wiersze pomiaru widać w wydaniach roboczych i w trybie diagnostycznym; wersja do oceny pokaże je tylko z `?debug=1`.
- **Sprawdzone bez gogli:** w oknie 1280 × 670 ramka leży między 23. a 204. pikselem od góry, a przycisk „Wejdź do VR” kończy się najdalej na 569. pikselu. Wyniki: `docs/TESTY.md`.
- **Do sprawdzenia w goglach:** czy tester widzi tabelę bez szukania i przepisuje z niej liczby.

### D-58. Scena jako podgląd: dopisek na karcie, pulpit z pomiarem i przyciskiem powrotu

- **Powód:** pierwsza część punktu K3 to przestrzeń, światło i tłum sceny 2 (T28–T30), jeszcze bez przebiegu. Tester ma je obejrzeć w goglach i zmierzyć płynność, zanim dojdą rozmowy i paczka.
- **Decyzja:** scena może być dostępna jako podgląd. Karta sceny 2 ma wtedy dopisek „podgląd przestrzeni i tłumu”, a tablica „Zanim zaczniesz” mówi jednym zdaniem, czego w podglądzie jeszcze nie ma. W podglądzie nie ma lektora, etapów ani planszy końcowej.
- **Pulpit:** 1,15 m przed graczem, poniżej linii wzroku na bramę, stoi pochylony pulpit z tytułem „Podgląd sceny 2”, wierszem pomiaru „Do raportu:” i przyciskiem „Wróć do ekranu startowego”, wybieranym promieniem i spustem. Liczby pojawiają się po 10 s i odświeżają co sekundę. Przerwanie przyciskiem B albo Y działa jak w każdej scenie (D-12).
- **„Dalej” po scenie 1** otwiera podgląd sceny 2 zamiast wracać na ekran startowy. Docelowe przejście między scenami to zadanie T45.
- **Zakres:** pulpit zniknie, gdy scena 2 dostanie przebieg i planszę końcową (K4). Wiersz pomiaru podlega zasadzie z D-48.
- **Dane:** teksty w `content/interfejs.json`, część `scena2`; znacznik podglądu w `src/scenes/catalog.ts`.
- **Dopisek z 29 grudnia 2026 r., cykl 6:** scena 2 ma od wydania v0.6 pełny przebieg i planszę końcową, więc pulpit podglądu, dopisek na karcie i teksty podglądu zniknęły (D-69). Test z 28 grudnia potwierdził, że przycisk na pulpicie działał i że liczby sceny 2 trafiły do tabeli.

### D-68. Kolumna „odświeżanie” zawsze ma wartość

- **Powód:** raport z 28 grudnia 2026 r.: „Scena testowa, kolumna „odświeżanie”: brak info”. Przeglądarka gogli nie zawsze podaje częstotliwość odświeżania sesji; komórka zostawała wtedy pusta.
- **Decyzja:** wartość ma trzy źródła, w tej kolejności. Gdy sesja podaje częstotliwość: „90 Hz”. Gdy jej nie podaje: częstotliwość oceniona z czasów klatek, z dopiskiem: „ok. 90 Hz (z czasu klatek)”. Gdy nie da się jej ocenić: „gogle nie podały”. W podglądzie bez gogli: „bez gogli”. Gdy aplikacja obniżyła częstotliwość w trakcie sceny (D-40): „72 Hz (obniżone z 90 Hz)”, a w tabeli krócej: „72 Hz (z 90)”.
- **Ocena z czasów klatek:** gogle pokazują obraz w stałym rytmie, więc klatka trwa jeden takt, a spóźniona dwa albo więcej. Aplikacja liczy, ile klatek trwało tyle, ile takt każdej z częstotliwości 60, 72, 80, 90 i 120 Hz, z tolerancją 4,5%, i wybiera tę, do której pasuje ich najwięcej, o ile jest to co najmniej dziesiąta część klatek. Potrzeba do tego 150 klatek. Gdy większość klatek się spóźnia, rozstrzyga to, czy dość klatek trwało o połowę krócej.
- **Dane i kod:** teksty w `content/interfejs.json`, część `odswiezanie`. Ocena: `src/debug/frame-stats.ts`. Wybór tekstu: `src/debug/refresh.ts`, jedno miejsce dla tabeli na ekranie startowym, wiersza w scenie testowej, plansz końcowych i panelu diagnostycznego.
- **Sprawdzone bez gogli:** 22 przypadki rachunkiem: czasy klatek dla każdej z pięciu częstotliwości, ze spóźnionymi klatkami i bez, za mało klatek, brak danych, obniżenie częstotliwości. Wszystkie zgodne z oczekiwaniem.
- **Do sprawdzenia w goglach:** co stoi w kolumnie „odświeżanie” po scenie testowej.

## Dane, kod i repozytorium

### D-17. Jedno źródło tekstów i automatyczna kontrola

- **Decyzja:** wszystkie teksty aplikacji są w `content/*.json`. Skrypt `scripts/sprawdz-teksty.mjs` czyta `docs/pakiet/03_SCENY.md` i porównuje z nim dane znak po znaku: etapy, czasy, warunki przejść, kwestie, mówiących, podstawy i plansze. Sprawdza też komplet nagrań mowy oraz to, czy każdy tekst scen ma wiersz w `docs/FAKTY_UZYTE.md`. Skrypt jest pierwszym krokiem `npm run build`, także w GitHub Actions.
- **Dlaczego:** rzetelność jest pierwszym kryterium. Niezgodny tekst nie może trafić do wdrożonej wersji nawet przez pomyłkę.

### D-18. Logika scen niezależna od zestawu

- **Decyzja:** sceny mają jeden interfejs (`load`, `begin`, `update`, `dispose`) i jedną pętlę klatki. Etapy i przejścia są zapisane w `content/scena*.json` jako automat stanów: stan, zdarzenie albo limit czasu, stan następny.
- **Dlaczego:** dane i automat stanów mają dać się przenieść do Unity albo Unreal.
- **Dopisek z 25 grudnia 2026 r., cykl 3:** automat działa od wydania v0.3. Opis: D-41.

### D-19. Nazwy

- **Decyzja:** klucze w `content/*.json` są po polsku, tak jak pojęcia w dokumentacji scen. Identyfikatory w kodzie są po angielsku, komentarze po polsku.

### D-20. Adres aplikacji i wdrożenie

- **Decyzja:** GitHub Pages z GitHub Actions (`.github/workflows/pages.yml`), ścieżki względne (`base: './'`). Stopka ekranu startowego pokazuje numer wydania i skrót commita, z którego zbudowano stronę.
- **Dlaczego:** tester widzi w goglach, czy ogląda najnowszą wersję. Projekt działa pod dowolnym adresem bez zmian w kodzie.

### D-41. Automat etapów czytany z danych, zmiana etapu przez wygaszenie, parametr `?skip=`

- **Decyzja:** `src/engine/stage-machine.ts` czyta etapy, przejścia, limity czasu i progi pomocy z `content/scena*.json`. Nie zna grafiki ani dźwięku. Scena zgłasza mu zdarzenia (`uzyto_kazdej_dzwigni`, `ladunek_w_polowie_drogi`, `ladunek_odlozony`, `koniec_kwestii:L1-07`, `wybrano:Dalej`) i postęp gracza. Automat mówi scenie, kiedy wejść w etap, kiedy pokazać podpowiedź (15 s bez postępu), kiedy lektor ma powtórzyć polecenie (kolejne 15 s) i kiedy scena ma dokończyć krok za gracza (limit czasu z dopiskiem `pomoc_sceny`).
- **Lektor a koniec etapu:** etap kończy się dopiero wtedy, gdy lektor skończył jego kwestie. Kwestie nie nakładają się na siebie i żadna nie jest ucinana. `src/engine/narration.ts` ustawia kwestie, przerwy i działania sceny (na przykład syrenę) w jedną kolejkę.
- **Wygaszenie:** każda zmiana etapu idzie przez wygaszenie obrazu, 0,4 s ściemnienia i 0,4 s rozjaśnienia, bo `03_SCENY.md` mówi: „Zmiany etapów i scen odbywają się przez wygaszenie obrazu.” Zegar etapu stoi w tym czasie. Dotyczy to także zmiany S1-2 → S1-3, która wypada w trakcie obrotu żurawia: żuraw jedzie dalej, a obraz ciemnieje na niecałą sekundę. Pytam o to w teście. Jeśli okaże się mylące, skrócę wygaszenie; nie usuwam go, bo to zapis dokumentacji.
- **Parametr `?skip=S1-3`:** scena zaczyna od podanego etapu, a żuraw i ładunek dostają stan, z jakim gracz doszedłby do tego etapu sam. S1-2: sekcja na haku nad placem. S1-3: sekcja na haku w połowie drogi. S1-4 i S1-5: sekcja na podporach. Parametr działa przy wejściu z ekranu startowego; „Jeszcze raz” zaczyna od S1-1. Nieznany etap oznacza etap początkowy. Wielkość liter nie ma znaczenia.
- **Przenośność:** dane etapów i automat nie zależą od zestawu (D-18), więc przenoszą się do innego silnika bez zmian w logice.
- **Dopisek z 26 grudnia 2026 r., cykl 4:** test w goglach: wygaszenie w połowie drogi „przeszkadza”. Etap może teraz mieć własny czas wygaszenia (`wygaszenie_s` w danych etapu); wejście w S1-3 ma 0,15 s (D-50). Od etapu S1-4 żuraw staje przy wygaszonym obrazie zwrócony w stronę bramy (D-55), więc `?skip=S1-4` i `?skip=S1-5` zaczynają z tym ustawieniem, a `?skip=S1-5` także z pochodem po 45 s marszu.
- **Dopisek z 28 grudnia 2026 r., cykl 5:** etap może mieć w danych także pole `wygaszenie_swiata` i własny czas rozjaśnienia (`rozjasnienie_s`). Używa ich etap S1-3. Opis: D-59.
- **Dopisek z 29 grudnia 2026 r., cykl 6:** pola `wygaszenie_swiata` i `rozjasnienie_s` zniknęły. Etap może mieć pole `bez_wygaszenia`: zaczyna się wtedy bez zmiany obrazu. Używa go tylko etap S1-3 (D-66). Ten sam automat prowadzi scenę 2: zdarzenia `koniec_kwestii:L2-02`, `koniec_kwestii:N2-04`, `koniec_kwestii:L2-04`, `koniec_kwestii:L2-06`, `wybrano:Zakończ` i `wybrano:Jeszcze raz`, limit 75 s z pomocą sceny w etapie S2-2 i 45 s w etapie S2-4 (D-75). Adresy `?scene=2&skip=S2-2` do `?skip=S2-5` zaczynają scenę 2 od podanego etapu (D-69).
- **Dopisek z 29 grudnia 2026 r., cykl 7:** błąd znaleziony w próbie bez działania gracza: poziom pomocy z etapu, który się kończył, obowiązywał jeszcze przez czas wygaszania obrazu, gdy automat był już w następnym etapie. Przy przejściu z S2-3 do S2-4 przez 0,4 s wygaszania mogły mignąć podpowiedź „Podaj paczkę” i ramka na kracie, a przy przejściu z S1-1 do S1-2 podpowiedź kierunku. Obie sceny zerują teraz poziom pomocy w chwili, gdy etap się kończy.

## Scena 1

### D-27. Układ sceny i kierunek żurawia na początku

- **Układ współrzędnych:** początek w osi obrotu żurawia gracza na poziomie ziemi. Kierunki liczę od kierunku na bramę, dodatnie w prawo. Dane są w `content/scena1-uklad.json`.
- **Położenia z `03_SCENY.md`:** brama i plac 250 m na wprost (0°), hale 80 m po lewej, start ładunku 28 m od osi po lewej, cel na pochylni 30 m od osi po prawej, pochylnia z kadłubem po prawej, woda za nabrzeżem 170 m po prawej. Oczy siedzącego gracza są 32,4 m nad ziemią (podłoga kabiny 31,2 m).
- **Decyzja 1, kierunki startu i celu:** start ładunku leży 60° w lewo od kierunku na bramę, a cel 60° w prawo.
- **Decyzja 2, początek sceny:** żuraw zaczyna zwrócony w stronę startu ładunku, z hakiem nad sekcją (obrót −60°, wysięg 28 m, hak 12 m nad ziemią).
- **Dlaczego żuraw zaczyna nad ładunkiem:** według `03_SCENY.md` w etapie S1-2 „Na haku wisi sekcja kadłuba”, a gracz „przenosi sekcję znad placu składowego nad pochylnię”. Kabina obraca się razem z żurawiem, więc gracz zawsze patrzy tam, gdzie wisi hak. Określenia „po lewej”, „po prawej” i „na wprost” z opisu przestrzeni odnoszę dlatego do kierunku na bramę, czyli do środkowego położenia żurawia, a nie do pierwszego widoku gracza.
- **Dlaczego 60°, a nie 90°:**
  - cała droga ładunku to 120° obrotu zamiast 180°, czyli ok. 20 s ruchu otoczenia zamiast 30 s;
  - z obu skrajnych położeń brama jest 60° w bok i widać ją przez przednią część okna bocznego. W etapie S1-4 gracz zobaczy pochód po obróceniu samej głowy;
  - w połowie drogi gracz patrzy prosto na bramę i drogę między halami. Tam, według `03_SCENY.md`, zaczyna się etap S1-3.
- **Teren:** oś pochylni przechodzi przez cel ładunku, więc puste podpory stoją w osi kadłuba, przed jego dziobem. Żuraw gracza stoi na swoim torze 15 m od tej osi.
- **Sąsiednie żurawie:** trzy, w odległości 105, 127 i 92 m od gracza. Syrena ma się odezwać z żurawia odległego o 80–150 m.
- **Słońce:** 72° w prawo od kierunku na bramę, 6,5° nad horyzontem. Na początku jest za plecami gracza, więc plac i sekcja są oświetlone od strony kabiny. W czasie obrotu w prawo wchodzi w pole widzenia, a nad pochylnią stoi nisko nad wodą, prawie na wprost.
- **Czego nie rozstrzygam:** układ stron świata i plan zakładu są umowne. Pytania K-05 i K-13 w `docs/DO_KONSULTANTA.md`.

### D-28. Obrót żurawia: obraca się otoczenie, kabina stoi nieruchomo względem gracza

`03_SCENY.md` wymaga, żeby obrót nie wywoływał nudności, i każe uzasadnić wybrany sposób.

- **Decyzja:** wolny, ciągły obrót ze stałym odniesieniem w postaci kabiny. Kabina, pulpity, wysięgnik i hak stoją nieruchomo w układzie gracza. Wokół osi żurawia obraca się całe otoczenie razem z niebem i światłem słońca. Gracz widzi dokładnie to, co operator obracającego się żurawia.
- **Prędkość:** najwyżej 6° na sekundę, proporcjonalnie do wychylenia dźwigni. Rozruch z przyspieszeniem 5°/s², hamowanie 8°/s². Po puszczeniu dźwigni żuraw staje w ciągu sekundy.
- **Dlaczego ten sposób:**
  - aplikacja w ogóle nie rusza kamerą. Położenie głowy i kontrolerów pochodzi wprost z gogli, więc kabina i dłonie nie drgają, a zasada z `04_WYMAGANIA_TECHNICZNE.md` (kamera rusza się tylko wtedy, gdy rusza się głowa) jest spełniona bez korzystania z wyjątku;
  - duży nieruchomy układ odniesienia: podłoga, ramy okien, pulpity, sufit i własny wysięgnik zajmują stałą część pola widzenia, także na jego obrzeżach, gdzie ruch obrazu najmocniej działa na błędnik;
  - ruch ma jedną oś, pionową. Horyzont nie przechyla się i nie zmienia wysokości;
  - obrót zaczyna i kończy sam gracz, a ruch narasta łagodnie, więc jest przewidywalny;
  - obrót jest wolny: pełna droga ładunku trwa ok. 20 s.
- **Odrzucone:** obrót skokowy, bo zrywa ciągłość ruchu, po której gracz ocenia, gdzie jest ładunek, i nie wygląda jak praca żurawia. Zostaje jako rozwiązanie zapasowe.
- **Jeśli test pokaże nudności 2 albo 3:** kolejno obniżam prędkość do 4°/s, dodaję przysłonę zawężającą widok przez okna na czas obrotu, a na końcu przechodzę na obrót skokowy co 15°.
- **Sprawdzone bez gogli:** pomiar w emulatorze daje ok. 6°/s w ruchu ustalonym i zatrzymanie po puszczeniu dźwigni. Ocenę nudności da dopiero test w goglach (zadanie T13).

### D-29. Trzy dźwignie, każda z jedną funkcją

- **Decyzja:** trzy dźwignie chwytane kontrolerami, zgodnie z `03_SCENY.md` (najwyżej trzy funkcje):
  - OBRÓT na lewym pulpicie, wychylana w lewo albo w prawo;
  - WYSIĘG na prawym pulpicie, od siebie: dalej, do siebie: bliżej;
  - HAK na słupku przy prawym pulpicie, z poziomym ramieniem; gałka idzie w górę albo w dół.
- **Zasada:** kierunek ruchu dźwigni jest kierunkiem ruchu haka widzianego z kabiny. Jedna dźwignia ma jedną oś i jedną funkcję, więc ruch ręki nie miesza dwóch funkcji, jak w dźwigni dwuosiowej.
- **Podpowiedzi:** żółte gałki, rozjaśnienie gałki przy zbliżeniu dłoni i przy chwycie, tabliczka z nazwą i kierunkami przy każdej dźwigni, strzałki z brył przy podstawie. Na dolnej ramie okna przedniego stoi tablica „Wypróbuj trzy dźwignie” z opisem chwytu i licznikiem „Sprawdzone: 0 z 3”. Dźwignia liczy się jako sprawdzona od połowy wychylenia. Po trzech tablica to potwierdza i znika po 5 s. Teksty są w `content/interfejs.json`; nie zawierają zdań o historii.
- **Chwyt:** przycisk chwytu albo spust przy gałce (D-11). Jedna dłoń trzyma jedną dźwignię.
- **Położenie:** gałki OBRÓT i WYSIĘG są 31 cm w lewo i w prawo od środka fotela, 33 cm przed głową i ok. 0,4 m poniżej oczu. Wysokość pulpitów dopasowuje się do wysokości oczu siedzącego gracza w granicach 12 cm w górę i w dół.
- **Zakresy:** wysięg 16–40 m z prędkością 2 m/s, hak 2–30 m nad ziemią z prędkością 3 m/s. Przy końcach zakresu ruch sam zwalnia.
- **Do sprawdzenia:** zadanie T14, czyli czy gracz bez pomocy chwyta dźwignie i po pół minucie wie, co robi każda.
- **Wynik testu pierwszej części K1 (25 grudnia 2026 r.):** „Chwyt bez pomocy: TAK. Tablica i tabliczki czytelne: TAK”. Dźwignie były za daleko, a pola o tym, co robi każda dźwignia, zostały puste. Położenie zmienia D-35, chwyt D-36. Po sprawdzeniu trzech dźwigni tablica potwierdza to przez 1,5 s i scena idzie do etapu S1-2.

### D-30. Kabina

- **Decyzja:** kabina z brył według obrazu R2: fotel, dwa pulpity boczne, grube ramy okien, zegary bez cyfr. Wnętrze ma 2 m szerokości i 2,2 m długości.
- **Okna:** otwory bez szyb, czyli bez odbić i bez sortowania przezroczystości. Okno przednie, pochylone okno dolne między pulpitami (przez nie widać hak i ładunek, ziemię od 20 do 80 m przed żurawiem), okna boczne i okno w dachu, przez które widać głowicę wysięgnika i liny. Ściana tylna jest pełna, z drzwiami.
- **Wysięgnik:** żółta kratownica własnego żurawia zaczyna się za kabiną, po jej prawej stronie, i wznosi się ponad dach, więc okno przednie i okna boczne zostają wolne. Widać ją przez okno w dachu. Jest stałym odniesieniem, tak jak na obrazie R2.
- **Linka syreny:** czerwona rączka pod sufitem jest elementem wystroju i nie reaguje na dłoń, zgodnie z `03_SCENY.md`.

### D-31. Krzesło obrotowe i fotel w kabinie

- **Fakt:** gracz w scenie 1 siedzi na krześle obrotowym (odpowiedź na pytanie Z-02).
- **Decyzja:** kabina nie podąża za obrotem krzesła. Gracz może się obrócić i rozejrzeć, a pulpity zostają z przodu kabiny, tak jak zostałyby w prawdziwej. Scena nie wymaga obracania się z krzesłem: wszystko, co ważne, leży w zasięgu obrotu głowy (D-27).
- **Dlaczego:** kabina jest stałym układem odniesienia (D-28). Pulpity idące za głową albo za krzesłem odebrałyby jej tę rolę.
- **Przesunięcie krzesła:** jeśli głowa gracza jest dalej niż 0,5 m od fotela przez 4 s, a gracz nie trzyma dźwigni, kabina ustawia się pod nim na nowo. Odbywa się to przez wygaszenie obrazu, a kierunek kabiny zostaje bez zmian. Wychylenie się do okna na chwilę tego nie wywołuje.
- **Do sprawdzenia:** czy obrót z krzesłem i nieruchome pulpity nie przeszkadzają (pytanie w teście pierwszej części K1).

### D-32. Rysowanie sceny 1

- **Decyzja:** wszystkie nieruchome bryły otoczenia są jedną siatką z kolorem zapisanym w wierzchołkach; kabina i pulpity to dwie kolejne. Jeden materiał bez tekstur. Zbiera je `src/engine/shape-batch.ts`.
- **Liczby z emulatora:** do 38 wywołań rysowania i ok. 56 tys. trójkątów w klatce, dla obu oczu razem, z kontrolerami, tablicami i panelem diagnostycznym. Wymóg to mniej niż 100 wywołań.
- **Niebo:** własna kopuła z gradientem świtu, tarczą słońca i poświatą, rysowana po wszystkich bryłach, więc karta graficzna pomija zasłonięte piksele. Domyślne tło zestawu jest na czas sceny wyłączone.
- **Głębia:** mgła liniowa od 140 do 1380 m w kolorze horyzontu, bliska płaszczyzna kamery 0,1 m, daleka 1600 m.
- **Światło:** światło nieba i jedno światło słońca. Bez cieni rzucanych, bo kosztują klatki, a z tej wysokości mało wnoszą. Oświetlenie z otoczenia zapisane w pliku poziomu usunąłem: w używanym wydaniu Three.js materiał Lambert bierze je pod uwagę, więc scena była prześwietlona, a obliczenie kosztowało dodatkowy czas na każdy piksel. Scena testowa dostała w zamian jaśniejsze światło nieba.
- **Do sprawdzenia:** płynność na Quest 3 (zadanie T18) i to, czy nic nie miga przy ruchu głową (T12).
- **Dopisek z 26 grudnia 2026 r., cykl 4:** z ludźmi, rzędem strzałek i znakiem potwierdzenia scena ma w emulatorze do 58 wywołań rysowania i do 259 tys. trójkątów w klatce, dla obu oczu razem. Ludzie to dwa wywołania na oko (D-53).

### D-33. Ładunek zachowuje kierunek względem stoczni

- **Decyzja dla zadania T15:** sekcja na haku nie obraca się razem z żurawiem. Hak obraca się swobodnie w zbloczu, więc ładunek zachowuje kierunek, w jakim leżał na placu. Podpory na placu i na pochylni są dlatego równoległe.
- **Skutek:** przy trzech funkcjach gracz nie steruje kierunkiem ładunku. Tolerancja obrotu 10° z `03_SCENY.md` jest spełniona zawsze, a o odłożeniu decyduje tolerancja położenia 1,5 m. Sprawdzenie obu tolerancji zostaje w kodzie.
- **Stan:** w wydaniu v0.2 sekcja leży nieruchomo na placu. Zawiesia i przenoszenie to zadanie T15.
- **Dopisek z 25 grudnia 2026 r., cykl 3:** zawiesia i przenoszenie są w wydaniu v0.3. Opis: D-42.

### D-34. Szum silników i drżenie dźwigni

- **Decyzja:** gdy żuraw się obraca albo pracuje wysięg lub hak, słychać niski szum silnika, osobny dla obrotu i dla wciągarki, a dłoń trzymająca dźwignię czuje lekką wibrację. Głośność i wysokość szumu rosną z prędkością.
- **Dlaczego:** gracz dostaje potwierdzenie ruchu także wtedy, gdy nie patrzy na hak. Dźwięk jest syntetyzowany w przeglądarce, więc nie zużywa limitu dźwięków.

### D-42. Ładunek: zawiesia, wysokość bezpieczna, odłożenie

- **Etap S1-1:** sekcja stoi na podporach na placu, a wolny hak wisi nad nią. Gracz uczy się dźwigni z pustym hakiem, który nie schodzi niżej niż 7 m nad ziemię, czyli ponad sekcje stojące na placu.
- **Wejście w etap S1-2:** przy wygaszonym obrazie żuraw wraca nad plac (obrót −60°, wysięg 28 m), a sekcja wisi na czterech zawiesiach, spodem 6 m nad ziemią. Zgadza się to z kwestią L1-02: „Na haku wisi sekcja kadłuba.”
- **Ruch:** sekcja wisi zawsze dokładnie pod hakiem, bez kołysania, i zachowuje kierunek względem stoczni (D-33). Kołysanie utrudniałoby trafienie i mogłoby męczyć wzrok.
- **Wysokość bezpieczna:** poza okolicą celu spód sekcji nie schodzi poniżej 6 m, więc ładunkiem nie da się w nic uderzyć. Bliżej celu wolno zejść niżej: na każdy metr poza tolerancją 1,5 m przypada 2,5 m wysokości nad podporami. W tolerancji sekcja schodzi do 0,4 m nad podpory, dopóki żuraw się rusza (obrót szybszy niż 1,5°/s albo wysięg szybszy niż 0,4 m/s), i siada, gdy żuraw stoi.
- **Odłożenie:** środek sekcji najwyżej 1,5 m od środka podpór, spód na wysokości podpór, żuraw spokojny. Tolerancja kąta 10° jest spełniona zawsze (D-33). Po odłożeniu sekcja zostaje na podporach, a hak jest wolny.
- **Połowa drogi**, która kończy etap S1-2, to połowa kąta obrotu między startem a celem: żuraw zwrócony w stronę bramy.
- **Co pomaga trafić:** ciemny ślad na nawierzchni pod wiszącą sekcją, bo z 32 m bez niego nie widać, nad czym wisi ładunek, oraz znacznik celu: żółta rama na nawierzchni i obrys sekcji nad podporami. Po odłożeniu znacznik robi się zielony.

### D-43. Pomoc przy transporcie

`03_SCENY.md`: po 15 s bez postępu podpowiedź wizualna, po kolejnych 15 s lektor powtarza polecenie, po limicie czasu kroku scena sama pomaga i idzie dalej.

- **Postęp** to droga ładunku do celu krótsza o co najmniej 0,5 m (po łuku, wzdłuż wysięgu i w dół), a w etapie S1-1 kolejna sprawdzona dźwignia. Postęp chowa podpowiedź i zeruje licznik.
- **Po 15 s:** na tablicy na progu okna pojawia się następny ruch, na przykład „OBRÓT w prawo”, „WYSIĘG od siebie”, „HAK w dół” albo „Puść dźwignie”, z jednym zdaniem opisu. Właściwa dźwignia pulsuje światłem, a znacznik celu pulsuje jaśniej. Podpowiedź liczy się na bieżąco z położenia żurawia, więc po wykonaniu ruchu pokazuje następny. W etapie S1-1 pulsują dźwignie, których gracz jeszcze nie użył.
- **Po kolejnych 15 s:** lektor powtarza polecenie etapu, L1-02 w etapie S1-2 i L1-05 w etapie S1-3, o ile akurat nie mówi.
- **Limit czasu:** etapy S1-1 (40 s) i S1-2 (60 s) idą dalej same. W etapie S1-3 po 75 s scena sama kładzie sekcję na podpory. Robi to w tym samym wygaszeniu, które zmienia etap na S1-4, więc ładunek nie przeskakuje na oczach gracza.

### D-44. Sygnalista i strzałki na placu

- **Decyzja:** postać z brył, bez rysów twarzy: kask, żółta kamizelka i dwie pomarańczowe tarcze sygnałowe o boku 55 cm. Stoi na placu za miejscem startu ładunku, 51 m od osi żurawia i 7° w prawo od kierunku startu, twarzą do żurawia. W etapie S1-2 jedną ręką wskazuje kierunek obrotu w prawo, a drugą zatacza łuk nad głową w tę samą stronę. Stoi w jasnym pierścieniu na nawierzchni, a obok niego leżą trzy żółte strzałki zwrócone w tę samą stronę, które jaśnieją w rytm ruchu rąk.
- **Dlaczego w tym miejscu:** z fotela widać ziemię tylko przez okno dolne, w wąskim polu, a wisząca sekcja zasłania jego środek. Sygnalista stojący pod ładunkiem albo przed nim był niewidoczny; tak wyszło w pierwszej próbie, 36 m od osi. Za ładunkiem i nieco w prawo widać go ponad sekcją.
- **Dlaczego strzałki:** z ok. 60 m postać zajmuje niecałe 2° pola widzenia i gest rąk jest ledwo czytelny. Strzałki powtarzają ten sam kierunek jako podpowiedź wizualną sceny. Są dodatkiem do sygnalisty, którego wymaga `03_SCENY.md`, a nie jego zamiennikiem, i widać je tylko wtedy, gdy sygnalista daje znak.
- **Po połowie drogi** sygnalista opuszcza ręce, a strzałki znikają: w etapie S1-3 praca na dole ustaje.
- **Fikcja:** sygnalista jest postacią fikcyjną, co mówi plansza końcowa sceny. Kamizelka i tarcze są wyborem inscenizacyjnym, a nie rekonstrukcją: bez nich postaci nie widać z kabiny. Pytanie K-14 w `docs/DO_KONSULTANTA.md`.
- **Dopisek z 26 grudnia 2026 r., cykl 4:** test w goglach: „Sygnalista i strzałki widoczne i zrozumiałe: NIE, mało intuicyjne”. Trzy strzałki obok sygnalisty zastąpił rząd strzałek prowadzący do ramy celu, a sygnalista stoi teraz po lewej stronie wiszącej sekcji. Postać, strój i gest zostają. Opis: D-49.

### D-45. Napisy i podpowiedzi w jednym miejscu kabiny, potwierdzenie odłożenia

- **Miejsce:** nad progiem okna przedniego, 1,2 m przed fotelem, pochylone do gracza. To miejsce leży poniżej horyzontu i bramy, tuż nad oknem dolnym, przez które gracz patrzy na ładunek. Szerokość 1,3 m. Napisy są zakotwiczone w kabinie.
- **Pierwszeństwo:** gdy lektor mówi, w tym miejscu są napisy, a podpowiedź czeka. Pismo napisów i podpowiedzi jest liczone dla 1,5 m (3,75 cm), bo `04_WYMAGANIA_TECHNICZNE.md` wymaga liter czytelnych z 1,5–2 m.
- **Potwierdzenie odłożenia:** dwa tony, krótka wibracja obu kontrolerów, znacznik celu zmienia kolor na zielony, a na tablicy stoi „Sekcja leży na podporach.” Etap S1-3 kończy się dopiero wtedy, gdy ten napis był widoczny co najmniej 2,5 s i lektor skończył mówić.
- **Dopisek z 26 grudnia 2026 r., cykl 4:** na pytanie o potwierdzenie odłożenia student odpowiedział „nie wiem”. Potwierdzenie jest teraz mocniejsze i nie czeka na koniec kwestii lektora. Opis: D-51.
- **Polecenie już wykonane:** jeśli gracz odłożył sekcję, zanim lektor zaczął kwestię L1-05 („Opuść ładunek na podpory i zatrzymaj żuraw.”), ta kwestia nie pada. Polecenie zrobienia czegoś, co już jest zrobione, myliłoby gracza. Zdarza się to tylko przy bardzo sprawnym przejściu: lektor dochodzi do L1-05 po ok. 18 s etapu.

### D-46. Lektor, syrena i plansza sceny 1 zrobione przed punktem K2

- **Powód:** automat etapów potrzebuje końca kwestii jako zdarzenia (etap S1-4 kończy się po L1-07), a pomoc z zadania T16 wymaga powtórki polecenia przez lektora. Kwestie L1-01–L1-07 z napisami są więc podłączone już teraz. To zadania T19, T20 i T23 oraz części T21 i T22 z punktu K2.
- **Syrena:** syntetyzowana w przeglądarce, więc nie zużywa limitu dźwięków. Dwa lekko rozstrojone tony narastają od 150 do 400 Hz przez 1,6 s, trwają i opadają przez 2,2 s; całość ma 7 s i przechodzi przez filtr, który tłumi wysokie tony. Jest wyraźnie cichsza od mowy. Lektor zaczyna kwestię L1-04 po 3,6 s, na tle cichnącej syreny. Brzmienie jest umowne: pytanie K-09 w `docs/DO_KONSULTANTA.md`.
- **Kierunek syreny:** źródłem jest sąsiedni żuraw nr 1 z danych układu, 105 m od osi żurawia gracza (wymóg: 80–150 m). Dźwięk jest panoramowany w lewo albo w prawo według tego, gdzie ten żuraw jest względem głowy gracza, a źródło za plecami brzmi ciemniej. Gracz syreny nie uruchamia; rączka pod sufitem zostaje elementem wystroju.
- **Plansza końcowa:** stoi przed oknem przednim, 2,4 m od oczu, szeroka na 2,3 m, z pismem 6 cm (D-22) i przyciskami „Dalej” i „Jeszcze raz” wybieranymi promieniem. Dopóki scena 2 jest w budowie, „Dalej” wraca na ekran startowy.
- **Czego jeszcze nie ma:** ludzi (grupy w etapie S1-3, pochód w S1-4), odgłosów pracy i ich cichnięcia oraz odległego głosu z głośników. To zadania T21, T22, T24 i T25 z punktu K2. Lektor mówi więc w tym wydaniu o pochodzie, którego jeszcze nie widać; karta sceny na ekranie startowym ma dopisek „wersja robocza: bez ludzi i dźwięków stoczni”.
- **Dopisek z 26 grudnia 2026 r., cykl 4:** ludzie, pochód, odgłosy pracy i głos z głośników są w wydaniu v0.4 (D-53–D-56). Plansza końcowa stoi teraz w kabinie, na wysokości oczu (D-52). Karta sceny ma dopisek „wersja robocza: wygląd i dźwięk w dopracowaniu”.

### D-49. Prowadzenie do miejsca odłożenia: sygnalista obok sekcji i rząd strzałek do ramy

- **Powód:** raport z 26 grudnia 2026 r.: „Sygnalista i strzałki widoczne i zrozumiałe: NIE, mało intuicyjne”. Trzy strzałki obok sygnalisty mówiły „w prawo”, ale nie pokazywały dokąd, a sygnalista stał w wąskim skrawku pola widzenia za sekcją.
- **Decyzja:** od sygnalisty do ramy celu biegnie po nawierzchni rząd żółtych strzałek. Idzie łukiem wokół żurawia, 49 m od jego osi, a na końcu skręca do ramy na pochylni. Strzałki stoją w miejscu, a wzdłuż rzędu biegnie w stronę celu fala jasności, jedna co 1,8 s. Strzałka ma 3,6 m rozpiętości i 2,8 m długości; odstęp to 4,4 m. Sygnalista stoi na początku rzędu, 49 m od osi i 10° w lewo od kierunku startu, czyli po lewej stronie wiszącej sekcji, i pokazuje rękami wzdłuż rzędu.
- **Dlaczego 49 m:** z fotela ziemię widać tylko przez okno dolne, między pulpitami, a wisząca sekcja zasłania to, co leży bliżej niż ok. 43 m od osi. Rząd położony dalej widać ponad sekcją przez całą drogę. Bufory torów żurawia są 51,7 m od osi, więc pas między 47 a 51 m jest wolny. Jeden stos blach i jedną grupę ludzi przesunąłem poza ten pas.
- **Jak to prowadzi:** gracz widzi rząd strzałek wychodzący w prawo poza pole widzenia. Gdy obraca żuraw w prawo, rząd przesuwa się w oknie w lewo, a z prawej strony wjeżdża rama celu. Rząd jest widoczny, dopóki sekcja wisi na haku, także w etapie S1-3, gdy sygnalista opuścił już ręce.
- **Sygnalista a strzałki:** `03_SCENY.md` wymaga sygnalisty, który pokazuje kierunek rękami, i lektor na niego wskazuje; to zostaje. Strzałki są podpowiedzią wizualną sceny, a ta należy do swobody wykonawcy.
- **Dane:** kierunki i odległości są w `content/scena1-uklad.json`, w części `prowadzenie`. Rysowanie: `src/scenes/scena1/trail.ts`.
- **Sprawdzone bez gogli:** na zrzutach z fotela rząd i sygnalistę widać ponad sekcją; mapa z góry potwierdza, że pas strzałek nie przecina sekcji, stosów ani buforów.
- **Do sprawdzenia w goglach:** czy rząd strzałek i sygnalista są zrozumiałe bez podpowiedzi.

### D-50. Zmiana S1-2 → S1-3: wygaszenie skrócone do mgnienia

- **Powód:** raport z 26 grudnia 2026 r.: „Wygaszenie obrazu w połowie drogi: przeszkadza”. Ta zmiana etapu wypada w trakcie obrotu żurawia, gdy gracz prowadzi ładunek. Ściemnienie i rozjaśnienie po 0,4 s przerywały mu pracę.
- **Decyzja:** przy wejściu w etap S1-3 ściemnienie i rozjaśnienie trwają po 0,15 s. Żuraw i dźwignie działają przez cały czas, a w scenie nic się w tej chwili nie przestawia. Pozostałe zmiany etapów zostają przy 0,4 s, bo zasłaniają przestawienie żurawia, ładunku albo ludzi.
- **Dlaczego nie usuwam wygaszenia:** `03_SCENY.md` mówi: „Zmiany etapów i scen odbywają się przez wygaszenie obrazu.” Skracam je więc do najkrótszego, które jeszcze jest wygaszeniem. Pojedyncze mgnienie mieści się w wymaganiu o błyskach (najwyżej trzy na sekundę).
- **Dane:** czas jest zapisany przy etapie w `content/scena1.json` (`wygaszenie_s`). Etap bez tego pola ma 0,4 s.
- **Do sprawdzenia w goglach:** czy mgnienie jeszcze przeszkadza.
- **Dopisek z 28 grudnia 2026 r., cykl 5:** test w goglach: mgnienie 0,15 s nadal „przeszkadza”. Decyzję zastępuje D-59: przygasa tylko świat za oknami kabiny.
- **Dopisek z 29 grudnia 2026 r., cykl 6:** także przygaszenie samego świata „przeszkadza”. Obowiązuje D-66: zmiana etapu bez wygaszenia.

### D-51. Potwierdzenie odłożenia sekcji

- **Powód:** raport z 26 grudnia 2026 r.: student odłożył sekcję sam, ale na pytanie o potwierdzenie (dwa tony, zielona rama, napis) odpowiedział „nie wiem”. Potwierdzenie było za słabe: rama leży 32 m niżej, a napis czekał, aż lektor skończy mówić.
- **Decyzja:** w chwili, gdy sekcja siada na podporach, dzieje się naraz pięć rzeczy:
  1. nad sekcją wyskakuje zielony znak „✓” zwrócony do kabiny, szeroki na ok. 5 m i wysoki na ok. 3,5 m,
  2. rama celu zmienia kolor na zielony,
  3. słychać głuche uderzenie stali i dwa wznoszące się tony; ten dźwięk nie jest ściszany, gdy mówi lektor,
  4. oba kontrolery drżą przez 0,22 s,
  5. nad progiem okna pojawia się napis „Sekcja leży na podporach.”, zielony i półtora raza większy od podpowiedzi. Jeśli w tej chwili są tam napisy lektora, napis staje tuż nad nimi.
- **Czas:** napis jest widoczny co najmniej 3,5 s (wcześniej 2,5 s), zanim etap pójdzie dalej.
- **Kolor:** zielony znaczy w scenie „zrobione”. Cel, strzałki i podpowiedzi są żółte.
- **Do sprawdzenia w goglach:** czy gracz zauważa chwilę odłożenia.
- **Dopisek z 29 grudnia 2026 r., cykl 7:** napis jest znowu widoczny co najmniej 2,5 s, bo czekanie po odłożeniu sekcji było za długie. Opis: D-81.

### D-52. Plansza końcowa w kabinie, na wysokości oczu

- **Powód:** raport z 26 grudnia 2026 r.: „Plansza końcowa czytelna: TAK, za wysoko”. Plansza stała 2,4 m od oczu, przed oknem przednim, na wysokości ustalonej z góry. Ten sam raport podaje oczy testera 1 m nad podłogą, czyli niżej, niż zakładałem.
- **Decyzja:** plansza stoi w kabinie, 1,22 m przed fotelem, tuż przed oknem przednim. Jej środek leży 6 cm poniżej oczu gracza, zmierzonych wtedy, gdy scena staje wokół niego. Szerokość 1,13 m; pismo liczone tą samą miarą co pozostałe teksty (D-22), dla 1,3 m. Plansza zajmuje ok. 51° pola widzenia w poziomie i 41° w pionie, więc mieści się w nim bez ruszania głową. Przyciski „Dalej” i „Jeszcze raz” są pod planszą i nie schodzą niżej niż 0,36 m nad podłogę.
- **Błąd znaleziony po drodze:** przy starcie od etapu S1-5 plansza była ustawiana, zanim scena stanęła wokół gracza, więc brała złą wysokość oczu. Ustawia się teraz także po każdym ustawieniu sceny.
- **Co zasłania:** plansza zakrywa środek okna przedniego. Pochód widać nadal w oknie dolnym i po bokach, a etap S1-5 zaczyna się dopiero po ostatniej kwestii lektora.
- **Do sprawdzenia w goglach:** wysokość i wielkość planszy.

### D-53. Postacie: jedna siatka rysowana instancjami

- **Wymóg:** `04_WYMAGANIA_TECHNICZNE.md`: tłum rysowany instancjami (`THREE.InstancedMesh`) albo równoważną techniką. `03_SCENY.md`: postacie stylizowane, bez rysów twarzy.
- **Decyzja:** `src/engine/figure-crowd.ts` ma dwie siatki. Postać bliska składa się z 11 brył (132 trójkąty): nogi z butami, tułów, ręce z dłońmi, gładka głowa bez twarzy i kask. Do 520 takich postaci rysuje jedno wywołanie. Sylwetka daleka to 2 bryły (24 trójkąty), ok. 1400 sztuk w drugim wywołaniu. Wszyscy ludzie kosztują więc dwa wywołania rysowania na oko.
- **Chód** liczy karta graficzna w programie wierzchołków: nogi i ręce wahają się wokół bioder i barków, a ciało lekko unosi się przy kroku. Każda postać ma własną fazę kroku i znacznik, czy idzie, czy stoi. Procesor ustawia tylko położenie i kierunek postaci.
- **Wygląd:** granatowy kombinezon i żółty kask, bez oznaczeń. Sześć odcieni mnoży kolor postaci, a wzrost różni się o kilka procent, żeby tłum nie wyglądał jak kopie jednej figury. Nie ma transparentów, flag ani znaków. Kolory są umowne: pytanie K-07 w `docs/DO_KONSULTANTA.md`.
- **Liczby z emulatora:** scena 1 ma do 58 wywołań rysowania i do 259 tys. trójkątów w klatce w etapie S1-5, dla obu oczu razem, z panelem diagnostycznym. Wymóg: mniej niż 100 wywołań.
- **Przenośność:** miejsca, liczby i czasy są w `content/scena1-ludzie.json`. Logika faz w `src/scenes/scena1/people.ts` nie zależy od sposobu rysowania.
- **Do sprawdzenia w goglach:** płynność w etapie S1-4, gdy widać najwięcej postaci.
- **Dopisek z 28 grudnia 2026 r., cykl 5:** siatka postaci ma trzy sylwetki (stoczniowiec, mężczyzna, kobieta), własne kolory ubrania dla każdej postaci i lekkie kołysanie stojących. Używa ich scena 2 (D-62). Test w goglach z 28 grudnia: scena 1 z ludźmi i pochodem ma średnio 89,9 kl./s i 1% najgorszych 68,3.

### D-54. Etap S1-3: ludzie przerywają pracę i zbierają się w grupach

- **Wymóg:** `03_SCENY.md`: „Ludzie odkładają narzędzia i zbierają się w grupach”, kilkadziesiąt postaci.
- **Etapy S1-1 i S1-2:** 39 ludzi przy pracy. 34 stoi w 14 miejscach przy sekcjach na placu, przy kadłubie i przy drogach, zwróconych do tego, przy czym pracują; 5 chodzi tam i z powrotem. Miejsca leżą tam, gdzie widać je z fotela podczas obrotu żurawia.
- **Etap S1-3:** każdy rusza po własnej zwłoce, od 2 do 16 s, i idzie do jednej z siedmiu grup. Staje w kręgu, twarzą do środka. Z bram hal dochodzą 22 osoby, więc w grupach zbiera się ok. 60 postaci. Największa grupa stoi na skrzyżowaniu dróg przed żurawiem, w stronę bramy, czyli tam, gdzie gracz patrzy w połowie drogi.
- **Narzędzia:** postacie nie trzymają narzędzi, bo z 30–60 m nie byłoby ich widać. „Odkładają narzędzia” pokazuję tym, że ludzie odchodzą od miejsc pracy, a słychać to w cichnących odgłosach (D-56).
- **Drogi** mają punkty pośrednie tam, gdzie linia prosta przecinałaby sekcję albo stos. Sprawdziłem je na mapie z góry.
- **`?skip=S1-3`** zaczyna od ludzi przy pracy, którzy zaraz ruszają do grup.
- **Znane ograniczenie:** gdy gracz skończy etap S1-3 bardzo szybko, ludzie, którzy jeszcze idą do grup, skręcają prosto w stronę pochodu i mogą przejść przez przeszkodę.

### D-55. Etap S1-4: żuraw zwrócony w stronę bramy, pochód i tłum na placu

- **Wymóg:** `03_SCENY.md`: „Ludzie tworzą pochód i idą w stronę bramy nr 2. Tłum rośnie.” Pochód kilkuset postaci i wrażenie tysięcy w oddali. Gracz „patrzy z góry”.
- **Żuraw:** przy wygaszeniu przed etapem S1-4 żuraw staje zwrócony 10° w prawo od kierunku na bramę, z wysięgiem 36 m i hakiem wysoko. Gracz ma wtedy drogę do bramy przed sobą: bliższą część w oknie dolnym, dalszą i plac przed bramą w oknie przednim. Bez tego żuraw stałby po odłożeniu sekcji zwrócony w stronę pochylni, a pochód byłby 60° w lewo, za pulpitem. Obrót dzieje się przy wygaszonym obrazie, więc nie łamie zasady, że kamera rusza się tylko z głową gracza. To zamyka otwartą sprawę z cyklu 3.
- **Pochód:** kolumna po siedem osób w poprzek drogi idzie w stronę bramy z prędkością 1,25 m/s. Na początku etapu ma ok. 130 m długości i ok. 270 postaci, bo scena skraca czas. Grupy z etapu S1-3 ruszają po kolei do drogi i zajmują wolne miejsca w kolumnie. Z siedmiu miejsc, czyli z drogi zza żurawia i z bram hal, dochodzą następni. W pobliżu jest naraz do 520 postaci, z czego w kolumnie i w drodze do niej do ok. 470.
- **Tłum w oddali:** na placu przed bramą staje ok. 1400 nieruchomych sylwetek. Na początku etapu widać 12% z nich, a po 36 s wszystkie; przybywa ich od wejść w głąb placu. Postać, która dojdzie drogą do placu, znika z kolumny i zwalnia miejsce następnej.
- **Rytm etapu:** 5 s patrzenia, kwestia L1-06, 22 s patrzenia, kwestia L1-07, plansza. Etap trwa ok. 50 s, tyle co w `03_SCENY.md`.
- **Czego nie ma:** transparentów, flag, znaków, postaci wyróżnionych z tłumu i hymnu. Liczba „ponad dziesięć tysięcy” pada tylko w kwestii lektora; scena daje wrażenie tłumu, a nie liczy ludzi.
- **Fikcja i skrót:** trasa pochodu między halami, miejsca grup i tempo, w jakim zapełnia się plac, są inscenizacją. Plansza końcowa mówi, że układ stoczni jest poglądowy i że scena skraca kilka godzin do czterech minut. Pytania K-15 i K-17.
- **Do sprawdzenia w goglach:** czy pochód widać z fotela bez wychylania się i czy płynność nie spada.
- **Dopisek z 29 grudnia 2026 r., cykl 7:** nowy rytm etapu: 3 s patrzenia, kwestia L1-06, 12 s patrzenia, kwestia L1-07, plansza. Tłum na placu zapełnia się w 26 s. Etap trwa ok. 35 s. Powód i opis: D-81.

### D-56. Odgłosy stoczni: praca, wyciszenie, głos z głośników, pochód

- **Wymóg:** `03_SCENY.md`: w etapie S1-1 odgłosy pracy, w S1-3 „odgłosy pracy cichną”; dopuszczalny odległy, niezrozumiały głos z głośników, bez słów; bez nagrania hymnu. `04_WYMAGANIA_TECHNICZNE.md`: głośność mowy wyrównana, syrena nie jest boleśnie głośna.
- **Decyzja:** całe tło syntetyzuje przeglądarka (`src/scenes/scena1/soundscape.ts`). Nie zużywa to limitu dźwięków i nie dodaje plików. Składniki: szum maszyn z niskim buczeniem; zdarzenia pracy mniej więcej co sekundę z dziewięciu kierunków stoczni (serie uderzeń młota o blachę, nitownica, szlifierka); cichy wiatr przez całą scenę; kroki i gwar pochodu; głos z głośników.
- **Kierunek:** każde zdarzenie pracy ma kierunek w układzie stoczni i jest panoramowane według tego, gdzie ten kierunek leży względem głowy gracza. Gdy żuraw się obraca, odgłosy zostają na swoich miejscach. Pochód i głośniki słychać od strony bramy.
- **Wyciszenie w etapie S1-3:** odgłosy pracy gasną w 9 s od początku etapu: zdarzenia rzedną, a szum cichnie. Lektor zaczyna kwestię L1-03 dopiero po 3 s, żeby gracz najpierw usłyszał, że robi się ciszej. Syrena odzywa się w ciszy, w której został sam wiatr.
- **Głos z głośników:** ciąg sylab o melodii mowy, złożony z samych samogłosek, w wąskim paśmie megafonu, z echem. Nie zawiera żadnego słowa ani nagrania. Odzywa się tylko w etapie S1-3, po ostatniej kwestii lektora w tym etapie, i milknie przy zmianie etapu. `03_SCENY.md` dopuszcza taki głos w S1-3 i wskazuje fakt F1-07. Gdzie stały głośniki i od kiedy nadawały, nie wiem: pytanie K-16.
- **Pochód:** kroki wielu osób i gwar bez słów, tym głośniejsze, im więcej postaci idzie w kolumnie.
- **Głośność:** zmierzona bez gogli na wyjściu silnika dźwięku, średnio w oknach po 2 s, w dB względem pełnej skali. Mowa lektora: od −17 do −24 dB. Odgłosy pracy: ok. −28 dB. Syrena: ok. −19,5 dB. Głos z głośników: ok. −30 dB. Pochód: ok. −30,5 dB. Gdy mówi lektor, całe tło jest ściszane o 5 dB w ćwierć sekundy.
- **Wyrównanie mowy:** 19 nagrań mowy ma głośność zintegrowaną od −19,4 do −18,4 LUFS (pomiar plików według zalecenia EBU R 128), czyli rozrzut 1 dB. Aplikacja odtwarza wszystkie kwestie z tym samym wzmocnieniem i nie koryguje ich osobno.
- **Barwa:** główna część tła leży powyżej 250 Hz. Przyjmuję, że małe głośniki gogli słabo oddają niższe tony; to założenie, a nie pomiar.
- **Hymn:** w scenie nie ma żadnej melodii ani śpiewu.
- **Plan zasobów:** pozycje S-1, S-3 i S-5 z `docs/ZASOBY.md` (odgłosy pracy, głos z głośników, kroki) zostają jako możliwość, gdyby test pokazał, że synteza brzmi źle.
- **Do sprawdzenia w goglach:** czy słychać, że odgłosy pracy cichną, i czy tło nie zagłusza lektora.
- **Dopisek z 29 grudnia 2026 r., cykl 6:** raport z 28 grudnia: dźwięk przy zbieraniu się ludzi „brzmi jak kosmita”, a chód tłumu „jak nieprzyjemne stukanie”. Syntetyczny głos z głośników zniknął ze sceny 1, a gwar i kroki pochodzą z nagrań wytworzonych generatorem. Opis: D-67. Odgłosy pracy, wiatr, syrena i dźwięk odłożenia sekcji zostają syntetyzowane.

### D-59. Zmiana S1-2 → S1-3: przygasa tylko świat za oknami kabiny

- **Powód:** raport z 28 grudnia 2026 r.: „Mrugnięcie obrazu w połowie drogi: przeszkadza”. To druga taka odpowiedź: przy 0,4 s w wydaniu v0.3 i przy 0,15 s w wydaniu v0.4 (D-50). Krótsze wygaszenie nie pomogło, więc przeszkadza samo zniknięcie obrazu w chwili, gdy gracz trzyma dźwignię i prowadzi ładunek.
- **Decyzja:** przy wejściu w etap S1-3 przygasa tylko to, co widać przez okna. Kabina, dźwignie, dłonie, podpowiedzi i napisy zostają widoczne przez cały czas. Świat ciemnieje przez 0,3 s do jednej dziesiątej jasności, zostaje taki przez 0,1 s i rozjaśnia się przez 0,5 s. Zarys ładunku i strzałek widać także w najciemniejszej chwili.
- **Jak:** ciemna powłoka 12 cm za ścianami, podłogą i dachem kabiny, rysowana od środka, bez zapisu głębi (`src/scenes/scena1/veil.ts`). To, co stoi w kabinie, jest przed nią. Żuraw i dźwignie działają bez przerwy. W ciemnej chwili sygnalista opuszcza ręce, znika podpowiedź kierunku, a ludzie zaczynają odchodzić od pracy. Do grup idą stopniowo, więc poza postawą sygnalisty nic nie przeskakuje.
- **Zgodność z `03_SCENY.md`:** dokument mówi „Zmiany etapów i scen odbywają się przez wygaszenie obrazu.” Ta zmiana etapu nadal jest zaznaczona wygaszeniem, ale wygaszany jest obraz świata, a nie całe pole widzenia. To świadome złagodzenie zasady w jednym miejscu: `05_PROTOKOL_PRACY.md` nie pozwala upraszczać komfortu, a tester dwa razy zgłosił, że pełne wygaszenie w trakcie ruchu przeszkadza. Kabina jest stałym punktem odniesienia gracza (D-28), więc nie znika. Pozostałe zmiany etapów i zmiany scen zostają przy pełnym wygaszeniu.
- **Błyski:** jedno przygaszenie trwa 0,9 s i nie powtarza się; mieści się w wymaganiu o błyskach.
- **Dane:** pola `wygaszenie_swiata`, `wygaszenie_s` i `rozjasnienie_s` przy etapie S1-3 w `content/scena1.json`. Usunięcie pola `wygaszenie_swiata` przywraca pełne wygaszenie bez zmiany kodu.
- **Sprawdzone bez gogli:** seria zrzutów ekranu z emulatora, średnia jasność obrazu w skali 0–255: 125 przed zmianą, 68 i 65 w najciemniejszych klatkach, 119 i 125 po niej. Kabina i tabliczki dźwigni są na wszystkich zrzutach jednakowo jasne.
- **Do sprawdzenia w goglach:** czy przygaszenie świata przeszkadza. Jeśli tak, następnym krokiem jest zmiana etapu bez żadnego przygaszenia, zapisana jako odstępstwo, do decyzji prowadzącego test.
- **Dopisek z 29 grudnia 2026 r., cykl 6:** test w goglach: „przygaszenie świata za oknami w połowie drogi: przeszkadza”, przy kabinie i dźwigniach widocznych przez cały czas. Decyzję zastępuje D-66. Plik `src/scenes/scena1/veil.ts` i pola `wygaszenie_swiata`, `wygaszenie_s` i `rozjasnienie_s` przy etapie S1-3 zniknęły.

### D-66. Zmiana S1-2 → S1-3 bez wygaszenia obrazu

- **Powód:** raport z 28 grudnia 2026 r., godz. 22.10: „przygaszenie świata za oknami w połowie drogi: przeszkadza”, choć kabina i dźwignie były wtedy cały czas widoczne. To trzecia taka odpowiedź: przy wygaszeniu 0,4 s w wydaniu v0.3, przy 0,15 s w wydaniu v0.4 (D-50) i przy przygaszeniu samego świata w wydaniu v0.5 (D-59). Przeszkadza więc każda zmiana jasności w chwili, gdy gracz trzyma dźwignię i prowadzi ładunek.
- **Decyzja:** wejście w etap S1-3 nie zmienia obrazu. Żuraw, dźwignie i ładunek działają bez przerwy. Etap zaznacza to, co dzieje się w scenie: sygnalista opuszcza ręce, znika podpowiedź kierunku, odgłosy pracy cichną, ludzie odchodzą od pracy i zbierają się w grupach, a lektor mówi kwestię L1-03.
- **Odstępstwo od `03_SCENY.md`:** dokument mówi „Zmiany etapów i scen odbywają się przez wygaszenie obrazu.” W tym jednym miejscu świadomie od tego odstępuję. `05_PROTOKOL_PRACY.md` nie pozwala upraszczać komfortu, a trzy kolejne testy pokazały, że każda postać wygaszenia w trakcie ruchu przeszkadza. Wygaszenie ma zasłonić przestawienie sceny, a tutaj nic się nie przestawia. Pozostałe zmiany etapów obu scen i zmiany scen zostają przy wygaszeniu. Odstępstwo jest opisane tutaj i w `docs/TESTY.md`, żeby oceniający mógł je rozstrzygnąć; pytanie o tę zmianę wraca w następnym teście.
- **Dane:** pole `bez_wygaszenia` przy etapie S1-3 w `content/scena1.json`. Usunięcie pola przywraca wygaszenie 0,4 s bez zmiany kodu.
- **Sprawdzone bez gogli:** przebieg sceny 1 z dźwigniami w emulatorze. Pierwszy odczyt po zmianie etapu pokazuje „etap trwa 0 s” przy obrocie 1°, czyli etap zaczyna się w tej samej chwili, w której ładunek mija połowę drogi, bez przerwy na wygaszenie.
- **Do sprawdzenia w goglach:** czy zmiana etapu nie przeszkadza i czy mimo braku wygaszenia widać i słychać, że praca ustaje.
- **Dopisek z 29 grudnia 2026 r., cykl 7:** test w goglach z 29 grudnia, wydanie v0.6: zmiana etapu w połowie drogi „nie przeszkadza”; to pierwsza taka odpowiedź po trzech „przeszkadza”. W tym samym raporcie: w połowie drogi obraz „mrugnał”. W klatce zmiany etapu scena nie pokazuje ani nie chowa żadnej bryły i nie zmienia światła. Zmierzyłem w emulatorze czas pracy skryptu w 310 klatkach wokół zmiany: mediana 1,6 ms, 99% klatek do 8,5 ms; klatka ze zmianą etapu trwa 2 ms, a najdłuższa, 29,7 ms, wypada ok. 4,6 s później, gdy pojawia się pierwszy napis kwestii L1-03. Przyczyny mrugnięcia nie znalazłem. Możliwe, że w goglach ta jedna dłuższa klatka wypada w chwili, gdy świat za oknami się obraca, i widać ją jako szarpnięcie; to domysł, a nie pomiar. Następny formularz pyta, czy mrugnięcie się powtarza i co dokładnie mruga.

### D-67. Gwar i kroki tłumu z nagrań; scena 1 bez syntetycznego głosu z głośników

- **Powód:** raport z 28 grudnia 2026 r.: „dzwiek przy zbieraniu sie ludzi brzmi jak kosmita” i „chód tłumu brzmi jak nieprzyjemne stukanie a nie jak chód”. W etapie S1-3, poza cichnącą pracą, wiatrem i syreną, słychać było tylko syntetyczny głos z głośników, czyli ciąg samogłosek (D-56), więc pierwszą uwagę odnoszę do niego. Kroki i gwar pochodu też syntetyzowała przeglądarka.
- **Decyzja:** gwar i kroki tłumu to dwa nagrania wytworzone generatorem dźwięku, w limicie z `05_PROTOKOL_PRACY.md` (pozycje S-4 i S-5 planu; wpisy w `docs/ZASOBY.md`). Te same nagrania grają w obu scenach. Syntetyczny głos z głośników zniknął ze sceny 1: `03_SCENY.md` taki głos dopuszcza, ale go nie wymaga. Odgłosy pracy, wiatr, syrena, szum silników i dźwięk odłożenia sekcji zostają syntetyzowane; raporty ich nie krytykują, a syrenę oceniły jako „dobrą”.
- **Scena 1:** w etapie S1-3, gdy cichnie praca, w kilka sekund narasta cichy gwar ludzi zbierających się w grupach (55% pełnej głośności gwaru). W etapie S1-4 gwar i kroki rosną z liczbą idących: od 40% na początku pochodu do pełnej głośności przy 420 postaciach. Słychać je od strony bramy. Liczby są w `content/scena1-uklad.json`, część `dzwieki`.
- **Pętla bez szwu:** nagranie jest przycinane z obu końców, a koniec nakłada się na początek na 1,2 s (`src/engine/loop-buffer.ts`).
- **Kroki bez stukania:** w nagraniu kroków są pojedyncze ostre uderzenia, ok. dwóch na sekundę, w równym rytmie, o 30 dB głośniejsze od średniej. W pętli znowu brzmiałyby jak stukanie. Aplikacja miękko ogranicza szczyty nagrania i odtwarza je w pięciu warstwach o różnych prędkościach i początkach, a gwar w dwóch (`src/engine/crowd-sound.ts`). Po tej zmianie szczyty wystają ponad średnią o 16 dB zamiast 30 i nie ma uderzeń głośniejszych od średniej o więcej niż 18 dB. Pojedynczy krok ginie wśród wielu.
- **Głośność, zmierzona bez gogli** na wyjściu silnika dźwięku, jako głośność zintegrowana według EBU R 128: pochód w pełni −32,2 LUFS, czyli ok. 15 dB ciszej od mowy lektora (ok. −17 LUFS); gwar zbierających się ludzi −42,5 LUFS. Gdy mówi lektor, tło jest ściszane jak dotąd (D-56).
- **Bez słów:** oba nagrania sprawdziłem automatycznym rozpoznawaniem mowy. Nie zwróciło żadnego słowa.
- **Do sprawdzenia w goglach:** czy gwar brzmi jak ludzie, a kroki jak chód wielu osób, i czy nie są za ciche ani za głośne.
- **Dopisek z 29 grudnia 2026 r., cykl 7:** test w goglach z 29 grudnia, wydanie v0.6: dźwięk przy zbieraniu się ludzi brzmi „dobrze”, a kroki pochodu „jak chod”. Gwar tłumu w scenie 2: „dobry”. Nagrania zostają.

## Scena 2

Stan po cyklu 6: scena ma pełny przebieg etapów S2-1–S2-5: rozmówcy wskazywani promieniem, megafon, kartki, brat, paczka podawana przez kratę, plansza i tło dźwiękowe (D-69–D-76). Przestrzeń, światło i tłum potwierdził test w goglach z 28 grudnia 2026 r. (T28–T30). Na bramie brakuje jeszcze kwiatów i dwóch ram (T38).

### D-60. Układ sceny 2 i jego dane

- **Wymóg:** `03_SCENY.md`: gracz stoi ok. 5 m przed bramą, twarzą do niej, i może się obracać w miejscu. Brama dwuskrzydłowa, ze stalowych prętów, ok. 8 m szerokości i 3 m wysokości, zamknięta. Po prawej budynek biura przepustek, przy nim dwie jasne płyty z nieczytelnymi liniami. Na słupie głośniki tubowe. Układ jest poglądowy.
- **Układ:** początek leży na ziemi pod graczem, brama jest 5 m przed nim. Scena staje tam, gdzie gracz patrzy w chwili potwierdzenia gotowości (D-24, D-35).
- **Brama:** dwa skrzydła z pionowych prętów co 20 cm, razem 8 × 3 m, z zamkiem na styku skrzydeł, między słupami o boku 0,7 m i wysokości 3,5 m. Na słupach latarnie. W obie strony odchodzi mur wysokości 2,5 m.
- **Biuro przepustek:** po prawej, 5,2–13,6 m od osi bramy, parterowe, z czterospadowym dachem, oknem, w którym pali się światło, i drzwiami ze schodkiem.
- **Dwie jasne płyty** wiszą na frontowej ścianie biura, od strony bramy: każda 1,25 × 1,85 m, dolna krawędź 1,4 m nad ziemią. Mają po 15 rzędów kresek różnej długości. Nie ma na nich liter ani cyfr i nie odtwarzają wyglądu eksponatu (F2-10 i zakaz z karty faktów). Nad płytami świeci lampa.
- **Głośniki:** dwa głośniki tubowe na słupie wysokości ok. 6 m, między prawym słupem bramy a biurem przepustek. Stamtąd przyjdzie kwestia M2-01.
- **Tło:** za bramą droga stoczni z dwiema latarniami, kadłub na pochylni z rusztowaniem, suwnica, żurawie portalowe i hala z kilkoma oświetlonymi oknami. Za plecami gracza i po bokach placu ciemne sylwetki zabudowy. Wszystko to są płaskie bryły bez szczegółów.
- **Dane:** wymiary, położenia, lampy i miejsca postaci są w `content/scena2-uklad.json`. Kod: `src/scenes/scena2/layout.ts` (odczyt danych) i `place.ts` (bryły).
- **Czego nie wiem:** położenie biura, płyt, głośników i muru jest umowne, tak jak wygląd tła. Pytania K-10, K-12, K-18 i K-20 w `docs/DO_KONSULTANTA.md`.
- **Do sprawdzenia w goglach:** czy proporcje wyglądają naturalnie i czy na płytach nie da się niczego przeczytać (T28).
- **Dopisek z 29 grudnia 2026 r., cykl 6:** test w goglach z 28 grudnia: proporcje naturalne, na płytach nie da się niczego przeczytać (T28 zaliczone). Pręty bramy mają 2,4 cm grubości, więc prześwit między nimi ma 17,6 cm; dłoń z paczką szerokości 13 cm mieści się w nim (D-75).

### D-61. Światło zmierzchu zapisane w wierzchołkach; poświaty lamp; niebo

- **Wymóg:** `03_SCENY.md`: granatowe niebo, ciepłe światło lamp i żarówek. `04_WYMAGANIA_TECHNICZNE.md`: mniej niż 100 wywołań rysowania, żadnych błysków częstszych niż trzy na sekundę.
- **Decyzja:** światło w tej scenie się nie zmienia, więc otoczenie dostaje je raz, przy budowaniu sceny. Kolor każdego wierzchołka jest mnożony przez światło nieba, słabą łunę od strony stoczni i światło 11 lamp z danych układu (miejsce, moc, zasięg, barwa). Karta graficzna rysuje gotowe kolory i nie liczy żadnego światła.
- **Jedno wywołanie rysowania:** całe otoczenie jest jedną siatką. Duże płaszczyzny są pocięte na kratkę, przy graczu co metr, żeby kręgi światła lamp miały miękkie brzegi.
- **To, co samo świeci** (szkła latarni, żarówki wianka, okna), ma pełną jasność. Wokół każdej lampy i żarówki jest nieruchoma poświata: krążek dodający światło, zwrócony w stronę miejsca gracza. Gracz się nie przemieszcza, więc krążki nie muszą się obracać. Wszystkie poświaty to jedna siatka i jedno wywołanie rysowania.
- **Niebo:** sfera z kolorem w wierzchołkach, od granatu w zenicie do jaśniejszego pasa nad horyzontem, z ciepłą łuną nad stocznią, za bramą. Bez tekstury, gwiazd i chmur. Mgła od 45 do 330 m sprawia, że sylwetki w tle giną w mroku.
- **Postacie** dostają to samo światło jako barwę całej postaci, zależną od miejsca, w którym stoją. Dwa białe światła sceny dodają im tylko kształt: strona zwrócona do bramy jest jaśniejsza.
- **Nic nie błyska:** żadna wartość światła nie zmienia się w czasie. Żarówki wianka świecą stale.
- **Liczby z emulatora:** podgląd sceny 2 ma od 18 do 26 wywołań rysowania i ok. 141 tys. trójkątów w klatce, dla obu oczu razem, z pulpitem i panelem diagnostycznym.
- **Przenośność:** lampy są danymi, a wynik to zwykłe kolory wierzchołków. W innym silniku ten sam układ lamp może posłużyć do wypalenia mapy światła.
- **Do sprawdzenia w goglach:** czy scena jest wieczorna, a zarazem wszystko, co ważne, widać wyraźnie (T29).
- **Dopisek z 29 grudnia 2026 r., cykl 6:** test w goglach z 28 grudnia: jest wieczór, a wszystko, co ważne, widać wyraźnie (T29 zaliczone). W pełnym przebiegu sceny jest od 28 do 32 wywołań rysowania w etapach i do 40 na planszy końcowej.
- **Dopisek z 29 grudnia 2026 r., cykl 7:** test w goglach z 29 grudnia, wydanie v0.6: „efekt światełek odstaje od lampek” po przeniesieniu pod bramę i do kraty. Krążki poświaty były zwrócone do miejsca startu, a gracz stoi od wydania v0.6 w trzech miejscach. Poświaty idą teraz za oczami gracza. Opis: D-78. Z wystrojem bramy scena ma w emulatorze nadal od 26 do 32 wywołań rysowania w etapach i ok. 150 tys. trójkątów w klatce, dla obu oczu razem.

### D-62. Tłum sceny 2: trzy siatki instancji, własne kolory ubrań, lekkie kołysanie

- **Wymóg:** `03_SCENY.md`: przed bramą 150–300 postaci, za bramą 15–25 stoczniowców w kaskach i kombinezonach; postacie stylizowane, bez rysów twarzy. `04_WYMAGANIA_TECHNICZNE.md`: tłum rysowany instancjami.
- **Decyzja:** przed bramą stoi 290 postaci, 137 kobiet i 153 mężczyzn, a za bramą 20 stoczniowców. To trzy siatki instancji z `src/engine/figure-crowd.ts`, czyli trzy wywołania rysowania na oko na wszystkich ludzi.
- **Sylwetki:** mężczyzna w spodniach (12 brył, 144 trójkąty), kobieta w spódnicy (13 brył, 156 trójkątów) i stoczniowiec w kasku, ten sam co w scenie 1 (11 brył, 132 trójkąty). Głowa jest gładką bryłą bez twarzy; mieszkańcy mają na niej bryłę włosów. Wzrost różni się o kilka procent.
- **Kolory:** każda postać przed bramą ma własny kolor góry i dołu ubrania, losowany z kilkunastu stonowanych barw i zapisany przy instancji. Stoczniowcy mają żółte kaski i granatowe kombinezony jak w scenie 1. Nikt nie ma oznaczeń, napisów, flag ani niczego w rękach. Kolory są umowne: pytania K-07 i K-19.
- **Ruch:** stojące postacie lekko się kołyszą, każda we własnym rytmie, do 1,6 cm na wysokości głowy. Liczy to program wierzchołków, tak jak chód w scenie 1 (D-53). Nikt nie chodzi: gracz stoi w tłumie, a ruch wielu postaci na skraju pola widzenia mógłby męczyć.
- **Rozstawienie** jest powtarzalne: to samo ziarno z danych daje zawsze ten sam tłum. Najgęściej jest na osi bramy, od kraty do 5 m za graczem; ku bokom placu i dalej w tył tłum rzednie. Co ósma postać stoi bokiem, jakby rozmawiała z sąsiadem. Za bramą sześciu stoczniowców stoi przy samej kracie, a czternastu w luźnych grupach do 5,5 m za nią. Nikt nie stoi w ścianie budynku ani w słupie latarni. Zasady miejsc opisuje D-63.
- **Liczba 290** leży przy górnej granicy wymagania. Gdy pomiar w goglach pokaże mniej niż 72 kl./s, zmniejszam ją w danych, najdalej do 150 (zasada cięć w `docs/PLAN.md`).
- **Do sprawdzenia w goglach:** płynność z tłumem i to, czy nikt nie stoi w miejscu gracza (T30).
- **Dopisek z 29 grudnia 2026 r., cykl 6:** test w goglach z 28 grudnia: nikt nie stoi w miejscu gracza, najbliżsi ludzie stoją „dobrze”, scena ma średnio 89,9 kl./s i 1% najgorszych 72,8 (T30 zaliczone). Liczba postaci zostaje. Uwaga z testu: „migają fryzury mężczyzn”. Przyczyna: w sylwetce mężczyzny przód bryły włosów leżał w jednej płaszczyźnie z czołem i nakładał się na nie pasem 19 × 1 cm. Dwie ściany w różnych kolorach w tym samym miejscu karta graficzna rysuje na zmianę, stąd migotanie na linii włosów. Dwie dalsze takie pary, po bokach włosów, miały jeden kolor, więc nie było ich widać; tak samo u kobiety. Głowa kończy się teraz tam, gdzie zaczynają się włosy, a bryły włosów wystają poza nią o co najmniej 5 mm; poprawiłem obie sylwetki. Rachunek na bryłach wszystkich trzech sylwetek: przed poprawką trzy takie pary u mężczyzny i dwie u kobiety, po poprawce zero. Stoczniowiec z siatki z bratem potrafi unieść rękę i pomachać; liczy to ten sam program wierzchołków co chód (D-75).
- **Dopisek z 29 grudnia 2026 r., cykl 7:** test w goglach z 29 grudnia, wydanie v0.6: „Fryzury ludzi nadal migają: N”. Poprawka brył włosów potwierdzona.

### D-63. Miejsca dwunastu rozmówców i wolne pasy widoczności

- **Wymóg:** `03_SCENY.md`: wśród postaci 12 rozmówców w promieniu 2–6 m od gracza. Rozmówcę wskazuje się promieniem z kontrolera, więc musi być widoczny.
- **Decyzja:** dwanaście miejsc rozmówców jest zapisanych w danych, w `tlum.rozmowcy`: sześć kobiet i sześciu mężczyzn, od 2,3 do 4,1 m od gracza, dookoła niego. Stoczniowiec przy kracie, który zada pytanie N2-03, ma w danych znacznik `rozmowca`.
- **Pasy widoczności:** generator tłumu nie stawia nikogo bliżej niż 0,45 m od prostej między graczem a rozmówcą. Każdego rozmówcę widać więc w całości i promień do niego nie trafia w kogoś innego.
- **Wolne miejsce gracza:** w promieniu 1,9 m od gracza nie stoi nikt; najbliższa postać jest 2,2 m od niego. To granica z wymagania o rozmówcach (od 2 m) i zarazem odstęp, przy którym tłum nie stoi graczowi przed twarzą.
- **Przejście do bramy:** wolny jest też pas szerokości 1,5 m od gracza do kraty i miejsce przy kracie, pół metra w prawo od osi bramy. W etapach S2-3 i S2-4 gracz ma czekać przy kracie i podać paczkę między prętami, a przemieszczać się nie może. Scena przeniesie go tam przez wygaszenie obrazu. Pas jest wolny, żeby brama była widoczna od pierwszej chwili i żeby po przeniesieniu gracz nie stał w nikim.
- **W tym wydaniu** rozmówcy nie różnią się jeszcze od reszty tłumu. Wyróżnienie i wskazywanie to zadanie T31.
- **Dopisek z 29 grudnia 2026 r., cykl 6:** rozmówcy są wyróżnieni i dają się wskazać (D-71). Gracz ma w scenie trzy miejsca: na placu, pod bramą (0,2 m w prawo od osi bramy, 1,3 m przed kratą) i przy kracie (0,39 m w prawo od osi, 0,55 m przed prętami). Wokół obu miejsc przy bramie tłum zostawia wolne 1,35 i 1,25 m (D-70).
- **Sprawdzone rachunkiem:** najbliższe postacie stoją 2,25, 2,30, 2,30, 2,40 i 2,40 m od gracza. W promieniu 3 m jest 11 postaci, 4 m: 29, 6 m: 72, 8 m: 118, 12 m: 201. Żadna postać nie stoi bliżej niż 0,55 m od prostej do któregoś rozmówcy. Najmniejszy odstęp między dwiema postaciami to 0,65 m.

### D-64. Gracz stojący albo siedzący: ziemia sceny dopasowana do wysokości oczu

- **Powód:** karta sceny mówi „na siedząco albo na stojąco”. Siedzący gracz ma oczy ok. 1,2 m nad podłogą i patrzyłby stojącym ludziom w plecy.
- **Decyzja:** gdy oczy gracza są niżej niż 1,55 m nad podłogą, ziemia sceny leży o tyle niżej niż podłoga pokoju, żeby oczy były 1,55 m nad ziemią sceny. Gracz stojący ma ziemię sceny na wysokości podłogi.
- **Komfort:** przesunięcie jest stałe od wejścia do sceny i nie zmienia się w jej trakcie. Scena 1 robi to samo, gdy sadza gracza w kabinie wysoko nad ziemią.
- **Pulpit podglądu** i panel diagnostyczny ustawiają się według prawdziwej wysokości oczu, więc są w zasięgu wzroku także na siedząco.
- **Sprawdzone bez gogli:** emulator z oczami 1,15 m nad podłogą: wiersz diagnostyczny podaje „oczy 1,6 m nad ziemią sceny (ziemia 0,4 m poniżej podłogi)”.
- **Dopisek z 29 grudnia 2026 r., cykl 6:** student oglądał scenę 2 na stojąco i na siedząco („oba”) i nie zgłosił różnicy. Pełne przejście sceny na siedząco, z oczami 1,2 m nad podłogą, sprawdzone w emulatorze: rozmówcy, krata i paczka są w zasięgu (`docs/TESTY.md`).
- **Dopisek z 29 grudnia 2026 r., cykl 7:** test w goglach z 29 grudnia, wydanie v0.6: student przeszedł całą scenę 2 na siedząco, zapytał ludzi i podał paczkę sam. Jedyna uwaga do pozycji siedzącej dotyczy napisów przy kracie, które przecinała środkowa poprzeczka bramy; opis i poprawka: D-80.

### D-65. Podgląd sceny 2: czego jeszcze nie ma i czego nie będzie

- **Wystrój bramy:** w tym wydaniu na bramie jest tylko wianek z 14 kolorowych żarówek, bo jest źródłem światła. Kwiaty i dwie ramy z uproszczonym, nieczytelnym wypełnieniem dojdą w zadaniu T38, przed pełnym przejściem sceny.
- **Dźwięk:** podgląd jest niemy. Gwar, kroki i odległe głosy z megafonu to zadanie T39.
- **Bez flag:** jak w D-53 i w odstępstwach od obrazów referencyjnych (K-06).
- **Bez sylwetek podobnych do krzyża:** karta faktów zakazuje czytelnych wizerunków religijnych. Dwie bryły z pierwszej wersji mogły taki znak przypominać z daleka: maszt statku z poprzeczką i słup głośników wystający ponad poprzeczkę. Maszt ma teraz ukośny bom zamiast poprzeczki, a słup kończy się na poprzeczce, którą podpierają od dołu dwa zastrzały. Przeglądam pod tym kątem każdą nową bryłę z pionem i poprzeczką.
- **Bez twarzy i bez osób historycznych:** wszystkie postacie są anonimowe i jednakowo uproszczone; żadna nie jest wyróżniona.
- **Dopisek z 29 grudnia 2026 r., cykl 6:** dźwięk i przebieg sceny są od wydania v0.6 (D-69, D-73). Rozmówców wyróżnia dymek nad głową i jaśniejsza sylwetka, a brata to, że podchodzi do kraty i macha (D-71, D-75); nadal nikt nie ma twarzy. Kwiaty i dwie ramy na bramie zostają do zadania T38. Przegląd nowych brył pod kątem sylwetki krzyża: sznurek paczki miał w pierwszej wersji dwie opaski na krzyż; zamieniłem je na dwie równoległe (D-75).
- **Dopisek z 29 grudnia 2026 r., cykl 7:** kwiaty i dwie ramy z nieczytelnym wypełnieniem są na bramie od wydania v0.7. Opis: D-82. Przegląd nowych brył pod kątem sylwetki krzyża, liter i znaków: bez znalezisk.

### D-69. Scena 2 dostaje pełny przebieg już w drugiej części K3

- **Powód:** zadania T31 i T32, czyli wskazywanie rozmówców oraz paczka i krata, da się ocenić tylko w biegu sceny: rozmówca musi coś odpowiedzieć, a paczka musi do kogoś trafić. Zamiast budować próbne odpowiedzi, które potem bym wyrzucił, zrobiłem od razu etapy zapisane w `content/scena2.json`.
- **Decyzja:** od wydania v0.6 scena 2 przechodzi etapy S2-1–S2-5 według danych, tym samym automatem co scena 1 (D-41). To wyprzedza plan: zadania T33–T37 i T39 z punktu K4 są gotowe do testu razem z T31 i T32. Do K4 zostają wystrój bramy (T38), pełne przejście bez pomocy (T40) i płynność całej sceny (T41).
- **Etapy:** S2-1: gracz stoi na placu z paczką w dłoni; L2-01 i L2-02. S2-2: L2-03, rozmówcy z dymkami, kwestie N2-01–N2-04 (D-71). S2-3: gracz czeka pod bramą; M2-01 z megafonu, kartki w tłumie, L2-04 (D-73, D-74). S2-4: gracz stoi przy kracie; brat podchodzi i macha, L2-05, przekazanie paczki, N2-05, L2-06 (D-75). S2-5: plansza z przyciskami „Zakończ” i „Jeszcze raz” (D-76).
- **Wejścia do sceny:** karta „Scena 2” na ekranie startowym, już bez dopisku; „Dalej” na planszy sceny 1 (T45); adresy `?scene=2&skip=S2-2` do `?skip=S2-5`, które zaczynają od podanego etapu z graczem, paczką i bratem w stanie tego etapu. Pulpit podglądu (D-58) zniknął.
- **Tablica „Zanim zaczniesz”** przed sceną 2 ma trzy kroki: „Stań albo usiądź wygodnie i patrz prosto przed siebie.”, „W lewej dłoni będziesz trzymać paczkę, a prawą wskazywać ludzi.”, „Naciśnij spust pod palcem wskazującym.”
- **Liczby z emulatora:** od 26 do 32 wywołań rysowania w etapach i na planszy, do 40 w etapie S2-4 z podpowiedzią i ramką na kracie; ok. 142 tys. trójkątów w klatce. Wartości dla obu oczu razem.
- **Sprawdzone bez gogli:** pełne przejście na stojąco i na siedząco, przejście bez żadnego działania gracza, adresy `?skip=`, oba przyciski planszy. Wyniki: `docs/TESTY.md`.
- **Dopisek z 29 grudnia 2026 r., cykl 7:** test w goglach z 29 grudnia, wydanie v0.6: pełny przebieg sceny 2 przeszedł w goglach bez pomocy z zewnątrz, na siedząco, z nudnościami 0. Wystrój bramy (T38) jest od wydania v0.7 (D-82). Do K4 zostaje test pełnego przejścia z kwiatami i ramami (T40) oraz liczby płynności (T41).

### D-70. Trzy miejsca gracza w scenie 2; przeniesienie tylko przy wygaszonym obrazie

- **Wymóg:** `03_SCENY.md`: gracz stoi ok. 5 m przed bramą i się nie przemieszcza; w etapie S2-3 „czeka przy kracie”, a w S2-4 podaje paczkę, „wsuwając dłoń z paczką między pręty przy bracie”. `04_WYMAGANIA_TECHNICZNE.md`: bez lokomocji; kamera rusza się tylko wtedy, gdy rusza się głowa gracza.
- **Decyzja:** scena ma trzy miejsca gracza, zapisane w danych: na placu, 5 m przed bramą (S2-1, S2-2 i plansza); pod bramą, 1,3 m przed kratą (S2-3); przy kracie, 0,55 m przed prętami (S2-4). Gracz sam nigdzie nie idzie. Scena przesuwa się pod nim przy zmianie etapu, gdy obraz jest wygaszony: 0,4 s ściemnienia i 0,4 s rozjaśnienia, tak jak `03_SCENY.md` każe zmieniać etapy.
- **Tylko przesunięcie:** przy zmianie etapu scena się nie obraca. Kierunek „na bramę” zostaje tam, gdzie był, więc po rozjaśnieniu gracz patrzy w tę samą stronę świata co przed wygaszeniem. Scena ustawia się na nowo tylko na początku, po ponownym wyśrodkowaniu widoku (D-37) i po „Jeszcze raz”.
- **Dlaczego dwa miejsca przy bramie:** spod samej kraty nie widać kartek w tłumie ani głośników, a do słuchania wezwania nie trzeba stać z twarzą przy prętach. W S2-3 gracz stoi więc krok dalej i widzi bramę, głośniki po prawej i ludzi po bokach. Do krat staje dopiero wtedy, gdy ma podać paczkę.
- **Wolne miejsce:** nikt z tłumu nie stoi bliżej niż 1,35 m od miejsca pod bramą i 1,25 m od miejsca przy kracie. Pas od placu do kraty był wolny już w wydaniu v0.5 (D-63).
- **Dane:** `gracz.pod_brama` i `gracz.przy_kracie` w `content/scena2-uklad.json`.
- **Do sprawdzenia w goglach:** czy przeniesienie pod bramę i do kraty jest zrozumiałe i nie powoduje dyskomfortu.
- **Dopisek z 29 grudnia 2026 r., cykl 7:** test w goglach z 29 grudnia, wydanie v0.6: przeniesienie bliżej bramy i do kraty „nie przeszkadza”. Punkt „Tylko przesunięcie” przestał obowiązywać: przy każdej zmianie miejsca scena staje według spojrzenia gracza, a pod bramą jest obrócona tak, że gracz patrzy 65° w prawo od bramy, na ludzi z kartkami i na głośniki. Dzieje się to nadal tylko przy wygaszonym obrazie. Opis: D-77.

### D-71. Rozmówcy: dymek nad głową, wskazanie promieniem i spustem, odpowiedź

- **Wymóg:** `03_SCENY.md`: „Wskazywanie rozmówcy: promień z kontrolera i spust. Rozmówca, którego można wskazać, wyraźnie się wyróżnia.” Zadanie T31: wskazanie i spust dają potwierdzenie: podświetlenie, dźwięk i wibrację.
- **Kogo można wskazać:** dwanaście osób w tłumie, sześć kobiet i sześciu mężczyzn, od 2,3 do 4,1 m od gracza (D-63), oraz stoczniowca za kratą, po prawej stronie osi bramy.
- **Wyróżnienie:** nad głową każdego rozmówcy unosi się jasny dymek z trzema kropkami, zwrócony do gracza, a sama postać jest jaśniejsza od sąsiadów. Dymek nie ma liter. Dymki dalszych osób są większe, żeby z miejsca gracza wszystkie wyglądały podobnie. Wszystkie dymki to jedno wywołanie rysowania.
- **Wskazanie:** promień z kontrolera prowadzi zestaw (znacznik `RayInteractable`). Obszar wskazywania to niewidoczna bryła wokół postaci, szersza dla dalszych osób: 0,55 m i 6 cm na każdy metr odległości, wysokość 2,2 m. Wskazywana osoba jaśnieje, a jej dymek rośnie.
- **Spust:** krótki dźwięk, wibracja kontrolera, osoba obraca się do gracza i odpowiada; jej dymek jest większy przez czas wypowiedzi. Wskazywanie jest w tym czasie wyłączone, a pozostałe dymki przygasają, więc kwestie nie nakładają się na siebie.
- **Kto co mówi:** kobieta w tłumie N2-01, mężczyzna w tłumie N2-02, jak w `03_SCENY.md`. Głos słychać z kierunku tej osoby (D-73). Osoba, która już odpowiedziała, ma dymek mniejszy i przygaszony; zapytana ponownie powtarza swoją kwestię.
- **Po pierwszej odpowiedzi** dymek stoczniowca przy bramie powoli pulsuje, ok. 0,6 raza na sekundę, bo obie kwestie mieszkańców odsyłają do bramy. Stoczniowca można też wskazać od razu, nie pytając nikogo w tłumie.
- **Stoczniowiec przy bramie** pyta N2-03, po 1,3 s ciszy mówi N2-04 i etap się kończy. Cisza stoi w miejscu odpowiedzi gracza. Scena jej nie wypowiada: `03_SCENY.md` nie ma kwestii gracza, a teksty nie zdradzają jego płci.
- **Pomoc** według zasady z `03_SCENY.md`: po 15 s bez wskazania dymki zaczynają pulsować i pojawia się podpowiedź „Zapytaj kogoś” z opisem, jak wskazać osobę z dymkiem (po odesłaniu do bramy: „Zapytaj stoczniowca przy bramie”); po kolejnych 15 s lektor powtarza L2-03; po 75 s stoczniowiec przy bramie odzywa się sam i scena idzie dalej.
- **Bez kontrolerów** wskazywania nie sprawdzałem: śledzenie dłoni jest poza zakresem (`docs/PLAN.md`, kolejność cięć). Gdy nikt nie zostanie wskazany, scena idzie dalej sama po 75 s.
- **Czego nie wiem:** czy tak właśnie pytano przy bramie o ludzi ze stoczni. Kwestie są fikcją z `03_SCENY.md` i plansza końcowa to mówi. Pytanie K-23 w `docs/DO_KONSULTANTA.md`.
- **Kod i dane:** `src/scenes/scena2/pointing.ts`; wymiary w `content/scena2-uklad.json`, część `wskazywanie`; teksty podpowiedzi w `content/interfejs.json`.
- **Do sprawdzenia w goglach:** czy bez podpowiedzi widać, kogo można wskazać; czy potwierdzenie wskazania jest wyraźne; czy gracz sam trafia do stoczniowca przy bramie.
- **Dopisek z 29 grudnia 2026 r., cykl 7:** test w goglach z 29 grudnia, wydanie v0.6: „Bez podpowiedzi widziałem, kogo mogę wskazać: T”; „Po wskazaniu i spuście było wyraźne potwierdzenie: T”; stoczniowca przy bramie student zapytał „sam”. Zadanie T31 zaliczone.

### D-72. Napisy w scenie 2

- **Wymóg:** `03_SCENY.md`: każda wypowiedź ma napisy; napisy są zakotwiczone w scenie, a nie przyklejone do głowy. `04_WYMAGANIA_TECHNICZNE.md`: litery czytelne z 1,5–2 m, dobry kontrast.
- **Kłopot:** gracz obraca się w miejscu i wskazuje ludzi dookoła. Jedno stałe miejsce napisów, jak w kabinie sceny 1, byłoby często za jego plecami.
- **Decyzja:** napisy stają w scenie przed graczem w chwili, gdy zaczyna się kwestia, poniżej linii wzroku, i stoją tam nieruchomo. Nie podążają za głową. Gdy gracz odwróci się od nich o więcej niż 45° na dłużej niż sekundę, stają na nowo przed nim. Podpowiedzi pomocy pojawiają się w tym samym miejscu, gdy nikt nie mówi.
- **Odległości:** na placu 1,5 m od gracza i 0,42 m poniżej oczu; pod bramą 0,9 m, żeby nie dotykały prętów ani ludzi. Wielkość liter wynika z miary z próbki B (D-22) dla 1,5 m; bliższe napisy są odpowiednio mniejsze, więc litery widać pod tym samym kątem.
- **Przy kracie** do prętów jest 0,55 m, za mało, żeby napisy stanęły przed nimi w wygodnej odległości. Stają więc metr od gracza, za prętami, w jednym z trzech miejsc: tuż obok brata albo dalej w prawo lub w lewo. Gdy gracz patrzy w bok albo w tył, stają po jego stronie krat. Wybierane jest miejsce najbliższe kierunkowi patrzenia.
- **Znana niedoskonałość:** napisy za prętami przecinają dwa albo trzy pręty grubości 2,4 cm. W goglach każde oko widzi pręt na tle innego miejsca tekstu, więc słowa powinny dać się przeczytać; na zrzucie ekranu z jednego oka pręt zasłania pojedyncze litery. Rozważyłem trzy inne rozwiązania: napisy po stronie gracza w odległości pół metra (za blisko dla oczu), napisy rysowane na wierzchu prętów (tekst wyglądałby jak przyklejony do krat, wbrew głębi) i napisy z boku (gracz musiałby odwrócić wzrok od brata). Zostaję przy napisach za prętami i pytam o nie w teście.
- **Dane:** `gracz.napisy` w `content/scena2-uklad.json`.
- **Do sprawdzenia w goglach:** czy napisy są czytelne w każdym z trzech miejsc gracza, a zwłaszcza przez pręty.
- **Dopisek z 29 grudnia 2026 r., cykl 7:** test w goglach z 29 grudnia, wydanie v0.6: „Napisy za prętami dają się przeczytać: średnio”. Napisy przy kracie zostają na swoim miejscu, ale są rysowane na wierzchu prętów, co poprzednio odrzuciłem. Opis i uzasadnienie zmiany: D-80.

### D-73. Dźwięk sceny 2: głosy z kierunków, megafon, tło

- **Wymóg:** `03_SCENY.md`: tło to gwar tłumu, kroki i odległe głosy z megafonu bez słów poza M2-01; efekt megafonu dla M2-01 nakłada aplikacja; lista odbioru: „Słyszę wezwanie przez megafon z kierunku głośników.” `04_WYMAGANIA_TECHNICZNE.md`: głośność mowy wyrównana.
- **Głosy postaci** (N2-01–N2-05) słychać z kierunku mówiącego: panorama stereo według tego, gdzie postać stoi względem głowy gracza; głos zza pleców jest lekko przytłumiony. Lektor brzmi centralnie, jak w scenie 1.
- **Megafon M2-01:** wspólne, czyste nagranie przechodzi w aplikacji przez wąskie pasmo tuby (480–2900 Hz z podbiciem przy 1650 Hz), lekkie przesterowanie i pojedyncze echo 0,27 s. Głos przychodzi z kierunku słupa z głośnikami, po prawej stronie bramy. Efekt powstaje w silniku dźwięku (`src/engine/audio.ts`), a plik nagrania zostaje bez zmian (D-10).
- **Tło:** gwar i kroki z tych samych nagrań co w scenie 1 (D-67), przez całą scenę. Co 38–52 s odzywa się odległy głos z megafonu bez słów, z głębi stoczni, cichy i w wąskim paśmie. Milczy w etapie S2-3, żeby nie mieszał się z wezwaniem M2-01.
- **Odległy megafon, pochodzenie:** nagranie z generatora dźwięku, pozycja S-3 planu zasobów. Kontrola automatycznym rozpoznawaniem mowy znalazła w nim pojedyncze angielskie słowa, więc pliku w tej postaci nie użyłem. W repozytorium jest postać przetworzona: nagranie pocięte na 58 kawałków po 90–150 ms, krótszych od sylaby, przetasowanych w stałej kolejności i złożonych w pięć fraz z pogłosem. Słowa nie da się z nich złożyć. Tej postaci nie mogłem sprawdzić tym samym narzędziem, bo przyjmuje ono tylko własne nagrania generatora; pytam o nią w teście. Zasadę „Nagrań mowy nie generujesz” rozumiem jako zasadę o kwestiach lektora i postaci: założenie Z-06.
- **Głośność, zmierzona bez gogli** na wyjściu silnika dźwięku, jako głośność zintegrowana według EBU R 128: lektor od −17,3 do −16,4 LUFS; wezwanie M2-01 przez megafon −16,9 LUFS; kwestie postaci od −18,2 do −17,3 LUFS; tło sceny −29,4 LUFS, a gdy ktoś mówi, −34,7 LUFS; odległy megafon −34,8 LUFS. Żaden tor nie przesterowuje: najwyższy szczyt to −0,6 dB pełnej skali, przy głosie stoczniowca słyszanym z boku.
- **Dane i kod:** nazwy plików, głośności i odstępy odległego megafonu w `content/scena2-uklad.json`, część `dzwieki`; `src/scenes/scena2/gate-sound.ts`.
- **Do sprawdzenia w goglach:** czy wezwanie słychać z kierunku głośników; czy mowa jest zrozumiała na tle gwaru; czy w odległym megafonie nie da się rozróżnić słów.
- **Dopisek z 29 grudnia 2026 r., cykl 7:** test w goglach z 29 grudnia, wydanie v0.6: wezwanie słychać „z prawej”, od głośników; głosy ludzi i lektora są zrozumiałe na tle gwaru: T; gwar jest „dobry”. Na pytanie, czy w odległym głosie z megafonu w tle da się rozróżnić słowa, odpowiedź brzmi: „jeżeli chodzi o wywołanie to tak, innego nie”. Rozumiem ją tak: słowa da się rozróżnić w wezwaniu M2-01, a innego głosu z megafonu student nie słyszał. Odległy megafon odzywa się co 38–52 s i milczy w etapie S2-3, więc w przebiegu trwającym ok. trzech minut mógł paść dwa albo trzy razy, cicho. Odległy megafon jest od wydania v0.7 głośniejszy i odzywa się tylko w cichej chwili. Opis: D-83. Założenie Z-06 student potwierdził („T”).

### D-74. Kartki w tłumie

- **Wymóg:** `03_SCENY.md`, etap S2-3: „W tłumie przechodzą z rąk do rąk kartki bez czytelnej treści (F2-08).”
- **Decyzja:** kartka to gładki, jasny prostokąt 15 × 21 cm bez żadnych znaków. Cztery kartki wędrują czterema drogami zapisanymi w danych, od postaci do postaci: dwie przy bramie, po obu stronach miejsca gracza, i dwie w głębi tłumu. Kartka przelatuje do sąsiada w 0,9 s, zostaje u niego 0,7 s i idzie dalej. Po końcu drogi znika, a od początku rusza następna. Kartki ruszają razem z wezwaniem M2-01 i krążą do końca etapu S2-4. Między wezwaniem a kwestią L2-04, która mówi o komunikatach i odezwach, lektor milczy 6 s: gracz ma czas zobaczyć kartki, zanim usłyszy, czym są. Etap S2-3 trwa wtedy ok. 26 s przy „ok. 40 s” w `03_SCENY.md`; dłuższej ciszy nie dodaję, dopóki test nie pokaże, że kartki umykają uwadze.
- **Nie przez kratę:** żadna kartka nie przechodzi między prętami ani nie zaczyna drogi w rękach stoczniowca. Karta faktów mówi (F2-08), że wiadomości wynosili ze stoczni sami stoczniowcy, ale nie mówi, czy podawano je przez bramę nr 2 ani jak. Nie zgaduję: pytanie K-21 w `docs/DO_KONSULTANTA.md`.
- **Uproszczenie na etapie brył:** postacie nie wyciągają rąk; kartka przelatuje łukiem między nimi na wysokości 1,3 m. Wszystkie kartki to jedno wywołanie rysowania.
- **Dane i kod:** `kartki` w `content/scena2-uklad.json`; `src/scenes/scena2/sheets.ts`.
- **Do sprawdzenia w goglach:** czy gracz zauważa kartki i czy nie da się na nich niczego przeczytać.
- **Dopisek z 29 grudnia 2026 r., cykl 7:** test w goglach z 29 grudnia, wydanie v0.6: kartki w tłumie „nie zauwazylem”. Kartki są teraz większe, stoją wyżej i przechodzą z rąk do rąk łukiem ponad ramionami, a gracz pod bramą ma je przed sobą. Opis: D-77 i D-79. Zasada „nie przez kratę” zostaje.

### D-75. Brat i paczka

- **Wymóg:** `03_SCENY.md`: „Paczkę gracz trzyma w dłoni. Przekazuje ją, wsuwając dłoń z paczką między pręty przy bracie.” Etap S2-4: „Brat podchodzi do kraty i macha. Lektor L2-05. Po przekazaniu paczki brat N2-05, lektor L2-06.”
- **Paczka:** prostopadłościan 13 × 10 × 19 cm w kolorze papieru pakowego, z dwiema równoległymi opaskami sznurka, bez napisów. Pierwsza wersja miała sznurek na krzyż i z góry mogła przypominać znak, więc ją zmieniłem (zasada z D-65). Paczka leży przed kontrolerem w lewej dłoni; prawą gracz wskazuje ludzi. Gdy gogle widzą tylko prawy kontroler, paczka jest w prawej dłoni, a bez kontrolerów wisi przed graczem.
- **Krata:** pręty mają 2,4 cm grubości i stoją co 20 cm, więc prześwit ma 17,6 cm. Paczka szerokości 13 cm mieści się w nim.
- **Brat:** stoczniowiec w kasku i kombinezonie, bez twarzy, taki sam jak pozostali. Wyróżnia go to, co robi: po rozjaśnieniu obrazu idzie z głębi stoczni wolnym pasem prosto do kraty (5,75 m w 4,6 s), staje za prętami pół kroku w lewo od gracza, twarzą do niego, i macha uniesioną ręką: 2,6 s machania, 1,7 s przerwy, aż dostanie paczkę. Lektor mówi L2-05.
- **Przekazanie:** gdy brat stoi przy kracie, a przód paczki dotknie płaszczyzny prętów w pasie przy nim (od 0,6 m w lewo do 0,85 m w prawo od brata, od 0,65 do 2,05 m nad ziemią), paczka przelatuje przez najbliższy prześwit do jego rąk w 0,7 s. Potwierdzenie: dźwięk, wibracja kontrolera, brat przestaje machać i mówi N2-05; potem lektor L2-06. Gracz nie musi trafić dłonią dokładnie w prześwit: wystarczy, że wyciągnie rękę z paczką do krat.
- **Odległość:** gracz stoi 0,55 m od prętów, a paczka wystaje 11 cm przed dłoń. Ręka zgięta w łokciu zostawia paczkę kilka albo kilkanaście centymetrów przed prętami, więc wystarcza lekkie wyciągnięcie ręki. Kto trzyma rękę wysuniętą, poda paczkę w chwili, gdy brat dojdzie do kraty; uznaję to za naturalne.
- **Pomoc:** po 15 s podpowiedź „Podaj paczkę” i pulsująca ramka na kracie, która pokazuje, gdzie wsunąć dłoń; po kolejnych 15 s lektor powtarza L2-05; po 45 s paczka sama trafia do brata i scena idzie dalej.
- **Limit 45 s to moje założenie.** `03_SCENY.md` nie podaje limitu czasu dla etapu S2-4, a zasada wspólna mówi, że gracz nie może utknąć i że po limicie czasu kroku scena pomaga. Z kwestiami N2-05 i L2-06 etap trwa wtedy najwyżej ok. minuty, przy „ok. 50 s” w dokumencie. Limit jest w danych: przejście `po_s` z dopiskiem `pomoc_sceny` w `content/scena2.json`.
- **Głos brata** słychać z jego kierunku, zza prętów (D-73).
- **Czego nie wiem:** jak naprawdę przekazywano paczki przy bramie nr 2 i czy wezwany stoczniowiec podchodził do samej kraty. Scena pokazuje to tak, jak opisuje `03_SCENY.md`. Pytanie K-22 w `docs/DO_KONSULTANTA.md`.
- **Dane i kod:** `brat` i `paczka` w `content/scena2-uklad.json`; `src/scenes/scena2/parcel.ts`, `crowd.ts`; machanie w `src/engine/figure-crowd.ts`.
- **Do sprawdzenia w goglach:** czy widać, kto jest bratem; czy dłoń z paczką mieści się między prętami; czy przekazanie jest wyraźnie potwierdzone.
- **Dopisek z 29 grudnia 2026 r., cykl 7:** test w goglach z 29 grudnia, wydanie v0.6: paczka w lewej dłoni: T; „Od razu wiedziałem, kto jest bratem: T”; paczkę student podał „sam”; „Dłoń z paczką mieści się między prętami: T”. Zadanie T32 zaliczone.

### D-76. Plansza końcowa sceny 2, „Zakończ” i „Jeszcze raz”

- **Wymóg:** etap S2-5: plansza końcowa; gracz „czyta, wybiera „Zakończ” albo „Jeszcze raz””. Tekst planszy co do słowa z `03_SCENY.md`.
- **Decyzja:** po kwestii L2-06 obraz gaśnie i gracz wraca na plac, 5 m przed bramę. Plansza stoi 1,6 m przed nim, tam, gdzie patrzy w chwili rozjaśnienia, na wysokości oczu, i ma 1,5 m szerokości. To ten sam moduł co plansza sceny 1 (`src/engine/end-board.ts`). Pod planszą są dwa przyciski wybierane promieniem i spustem: „Zakończ” po lewej, „Jeszcze raz” po prawej. Brat stoi przy kracie z paczką w rękach, tłum zostaje.
- **„Zakończ”** kończy sesję VR i wraca na ekran startowy z komunikatem „Scena zakończona. Możesz wybrać następną.”; tabela pomiarów dostaje wiersz sceny 2.
- **„Jeszcze raz”** zaczyna scenę od etapu S2-1 przez wygaszenie: paczka wraca do dłoni, nikt nie jest jeszcze zapytany, brata nie ma. Scena ustawia się wtedy przodem do kierunku, w którym gracz właśnie patrzy.
- **Wiersz pomiaru** na planszy („Pomiar sceny: średnio … kl./s · 1% najgorszych … · … · rysowanie do …”) podlega zasadzie z D-48: w wydaniach roboczych widać go zawsze, w wersji do oceny tylko z `?debug=1`.
- **Sprawdzone bez gogli:** oba przyciski w emulatorze, z trybem diagnostycznym i bez niego (`docs/TESTY.md`).
- **Dopisek z 29 grudnia 2026 r., cykl 7:** test w goglach z 29 grudnia, wydanie v0.6: „Plansza końcowa jest czytelna, a „Zakończ” zadziałał: T”.

### D-77. Scena 2 staje według spojrzenia gracza przy każdej zmianie miejsca; pod bramą widok w prawo

- **Powód:** raport z 29 grudnia 2026 r.: kartki w tłumie „nie zauwazylem”. W wydaniu v0.6 scena przy zmianie etapu tylko się przesuwała (D-70), więc pod bramą gracz patrzył prosto na kratę, 1,3 m przed sobą. Ludzie z kartkami i słup z głośnikami zostawali 75–95° z boku.
- **Decyzja:** przy każdej zmianie miejsca, zawsze przy wygaszonym obrazie, scena ustawia się według tego, gdzie gracz patrzy w tej chwili. Na placu i przy kracie brama staje na wprost spojrzenia. Pod bramą, w etapie S2-3, scena jest obrócona tak, że gracz patrzy 65° w prawo od bramy: ma przed sobą ludzi po prawej stronie, nad nimi słup z głośnikami, a po lewej stronie pola widzenia prawe skrzydło bramy z kwiatami.
- **Dlaczego wolno:** obrót dzieje się w tej samej chwili co przesunięcie, pod czarnym obrazem, jak cięcie. Przy widocznym obrazie scena stoi nieruchomo i kamera rusza się tylko z głową gracza. Gracz, który w trakcie etapu obrócił się w bok, po zmianie miejsca nie musi szukać bramy za plecami.
- **Skutek dla etapu S2-4:** po następnym wygaszeniu gracz stoi przy kracie i ma brata na wprost, bez obracania się.
- **Zastępuje** punkt „Tylko przesunięcie” z D-70.
- **Dane:** `gracz.pod_brama.patrzy_w_prawo` w `content/scena2-uklad.json`.
- **Sprawdzone bez gogli:** wiersz diagnostyczny pokazuje „patrzy 65° w prawo od bramy” po wejściu w etap S2-3 i „patrzy 0° w prawo od bramy” po wejściu w etapy S2-4 i S2-5, także przy starcie z adresów `?skip=`.
- **Do sprawdzenia w goglach:** czy po przeniesieniu pod bramę gracz wie, gdzie jest brama, i czy widzi kartki oraz głośniki bez szukania.

### D-78. Poświaty lamp idą za oczami gracza

- **Powód:** raport z 29 grudnia 2026 r.: przeniesienie bliżej bramy i do kraty „nie przeszkadza, tylko efekt światełek odstaje od lampek”. Poświata to krążek przysunięty do gracza i zwrócony do miejsca startu (D-61). Od wydania v0.6 gracz stoi w trzech miejscach, a krążki były ustawione na pierwsze z nich. Spod bramy wianek widać stromo z dołu, więc krążki żarówek wisiały obok żarówek.
- **Decyzja:** każdy krążek leży na prostej między okiem gracza a lampą i jest zwrócony do oka. Krążki ustawiają się na nowo przy każdym ustawieniu sceny i zawsze wtedy, gdy oczy gracza przesuną się o więcej niż 3 cm.
- **Przysunięcie do gracza** jest ograniczone: najwyżej 0,027 m na każdy metr kwadratowy odległości i najwyżej połowa odległości do lampy. Z bliska krążek stoi więc prawie w lampie, a każde oko widzi go w tym samym miejscu co lampę; różnica zostaje poniżej ok. 0,05°.
- **Koszt:** wszystkie krążki to nadal jedna siatka i jedno wywołanie rysowania. Położenia wierzchołków są przeliczane tylko wtedy, gdy głowa się przesunie.
- **Nic nie błyska:** jasność poświat się nie zmienia.
- **Kod:** `src/scenes/scena2/halo.ts`.
- **Sprawdzone bez gogli:** zrzut spod kraty z widokiem w górę na wianek: każda poświata ma żarówkę w środku.
- **Do sprawdzenia w goglach:** czy poświaty trzymają się lamp z każdego miejsca i przy ruchu głową.

### D-79. Kartki w tłumie: większe, wyżej, łukiem ponad ramionami, przed graczem

- **Powód:** raport z 29 grudnia 2026 r.: kartki w tłumie „nie zauwazylem”. Znalazłem cztery przyczyny. Gracz patrzył na kratę, a kartki krążyły z boku (D-77). Kartka 15 × 21 cm leżała prawie płasko na wysokości 1,3 m, więc z miejsca gracza była wąską kreską. Postacie stojące bliżej zasłaniały te, które trzymały kartki. Kartki ruszały dopiero razem z wezwaniem przez megafon.
- **Decyzja:**
  1. Arkusz ma format A4, 21 × 29,7 cm. Jest gładki, bez żadnych znaków.
  2. Trzymana kartka stoi prawie pionowo na wysokości 1,45 m, zwrócona do trzymającego jak do czytania, ale nigdy bokiem do gracza: jest od niego odwrócona najwyżej o 50°, więc widać co najmniej dwie trzecie jej szerokości.
  3. Z rąk do rąk kartka przechodzi łukiem 0,42 m ponad ramionami, w 1,2 s, i zostaje u każdej osoby 1,6 s.
  4. Papier ma co najmniej 0,6 pełnej jasności, także z dala od lamp. Jest najjaśniejszą rzeczą w tłumie, ale nie świeci.
  5. Krąży siedem kartek na pięciu drogach. Dwie drogi biegną po prawej stronie bramy, pod słupem z głośnikami; każdą idą dwie kartki, jedna za drugą. Pierwsza z tych dróg kończy się u dwóch osób stojących najbliżej gracza, 1,3 i 1,8 m od niego, więc kartka przechodzi z rąk do rąk tuż przed nim. Jedna droga biegnie po lewej stronie bramy, dwie przez plac.
  6. Kartki krążą już w chwili, gdy obraz się rozjaśnia: pierwsza jest w drodze od 5,6 s, każda następna o 1,6 s krócej.
- **Rytm etapu S2-3:** 3 s, wezwanie M2-01 (5,3 s), 8 s bez lektora, kwestia L2-04 (11 s), 2,5 s. Etap trwa ok. 31 s przy „ok. 40 s” w `03_SCENY.md`; w wydaniu v0.6 trwał ok. 26 s. Gracz ma kartki przed oczami od pierwszej sekundy, a kwestia L2-04, która mówi, czym są, pada wtedy, gdy już je widział.
- **Bez zmian z D-74:** żadna kartka nie przechodzi przez kratę ani nie zaczyna drogi w rękach stoczniowca (pytanie K-21). Postacie nie wyciągają rąk. Wszystkie kartki to jedno wywołanie rysowania.
- **Dane i kod:** `kartki` w `content/scena2-uklad.json`; `src/scenes/scena2/sheets.ts`.
- **Sprawdzone bez gogli:** seria zrzutów z miejsca pod bramą: jasne prostokąty widać ponad ramionami ludzi i przy dwóch najbliższych osobach w większości klatek. Na żadnej kartce nie ma znaków.
- **Do sprawdzenia w goglach:** czy gracz zauważa kartki bez podpowiedzi i czy nadal nie da się na nich niczego przeczytać.

### D-80. Napisy za prętami rysowane na wierzchu prętów

- **Powód:** raport z 29 grudnia 2026 r.: „Napisy za prętami dają się przeczytać: średnio”. Student przeszedł scenę na siedząco. Znalazłem dwie przyczyny. Pręty stoją 0,55 m od oczu, a napisy metr, więc każde oko widzi inne litery zasłonięte prętem; D-72 zakładał, że obraz z dwojga oczu złoży się w całość, a test pokazał, że czyta się to tylko „średnio”. U siedzącego gracza dochodzi środkowa poprzeczka bramy, 1,02 m nad ziemią, która przecinała napisy w poziomie.
- **Decyzja:** napisy i tablica podpowiedzi stojące za prętami zostają w tym samym miejscu, ale karta graficzna rysuje je z głębią płaszczyzny leżącej 5,5 cm przed osią kraty, po stronie gracza. Pręty, poprzeczki i zamek bramy już ich nie przecinają. Wszystko, co jest bliżej gracza niż ta płaszczyzna, zasłania je jak dotąd: dłoń, kontroler, paczka i ramka podpowiedzi na kracie. Ramkę przesunąłem z 4,5 na 7 cm przed pręty.
- **Cena:** oczy widzą napisy metr od siebie, a pręty, które powinny je zasłaniać, pół metra bliżej. D-72 odrzucał to rozwiązanie właśnie z tego powodu. Wybieram je teraz, bo czytelność napisów jest wymogiem z `04_WYMAGANIA_TECHNICZNE.md`, a przecięte prętami czytało się je „średnio”. Panel napisów ma ciemne tło, więc pręty po prostu znikają na jego powierzchni; brat i ludzie za prętami wyglądają jak dotąd.
- **Inne rozwiązania, które rozważyłem:** napisy po stronie gracza (do prętów jest 0,55 m, za blisko dla oczu); gracz dalej od kraty (ręka z paczką nie sięgnęłaby prętów); napisy ponad poprzeczką albo z boku (gracz musiałby odwracać wzrok od brata).
- **Jak to działa:** panel tekstu ma opcję `seeThrough` i metodę `showThrough` z płaszczyzną. Program wierzchołków zostawia położenie na ekranie bez zmian, a głębię bierze z punktu, w którym promień od oka do wierzchołka przecina płaszczyznę. Działa tak samo, gdy oba oczy są rysowane naraz.
- **Tylko przy kracie:** na placu i pod bramą napisy stoją przed wszystkim i opcja jest wyłączona.
- **Dane i kod:** `gracz.napisy.przy_kracie.rysowane_przed_pretami` i `paczka.wskaznik.przed_pretami` w `content/scena2-uklad.json`; `src/engine/text-panel.ts`.
- **Sprawdzone bez gogli:** zrzuty z etapu S2-4 na stojąco i na siedząco: napisy są w całości widoczne na tle krat, a dłoń z paczką je zasłania.
- **Do sprawdzenia w goglach:** czy napisy przy kracie czyta się wygodnie i czy to, że leżą na wierzchu prętów, nie przeszkadza.

### D-81. Scena 1: krótsze czekanie po odłożeniu sekcji

- **Powód:** raport z 29 grudnia 2026 r.: „za długa przerwa między odłożeniem towaru, a kolejnym komunikatem. Siedzę w kabinie z 20 sekund, widzę jak ludzie się zbierają, ale nic nie mogę zrobić, co najwyżej pobawić się dźwigiem.”
- **Co było:** po odłożeniu sekcji napis potwierdzenia stał 3,5 s (D-51), potem wygaszenie, 5 s patrzenia, kwestia L1-06 (4 s), 22 s patrzenia i dopiero kwestia L1-07 (D-55). Od odłożenia do L1-06 mijało ok. 10 s, a między L1-06 i L1-07 były 22 s bez żadnego zadania.
- **Decyzja:** potwierdzenie stoi 2,5 s; do kwestii L1-06 mijają 3 s; między L1-06 a L1-07 mija 12 s. Tłum na placu w oddali zapełnia się w 26 s zamiast w 36 s, żeby był w komplecie, gdy lektor mówi o robotnikach zebranych na placu. Etap S1-4 trwa ok. 35 s przy „ok. 50 s” w `03_SCENY.md`.
- **Dlaczego nie krócej:** `03_SCENY.md` każe pokazać pochód (gracz „patrzy z góry”) i mówi „Lektor L1-06, po chwili L1-07”. W 12 s kolumna przechodzi pod kabiną i widać, jak rośnie tłum na placu. Kwestii nie skracam i nie zmieniam.
- **Moje odczytanie uwagi:** raport mówi o przerwie po odłożeniu sekcji i o ok. 20 s; najdłuższa cisza po odłożeniu to 22 s przed L1-07. Skróciłem obie przerwy. Jeśli student miał na myśli inne miejsce, pokaże to następny test: formularz pyta o tę przerwę osobno.
- **Dane i kod:** `PLACED_NOTE_SECONDS`, `MARCH_PAUSES` i `MARCH_BEFORE_BOARD` w `src/scenes/scena1/scene1.ts`; `plac.narastanie_s` w `content/scena1-ludzie.json`.
- **Do sprawdzenia w goglach:** czy czekanie po odłożeniu sekcji przestało się dłużyć.

### D-82. Wystrój bramy: kwiaty i dwie ramy z nieczytelnym wypełnieniem (T38)

- **Wymóg:** `03_SCENY.md`: „Na bramie: kwiaty, wianek z kolorowych żarówek i dwie ramy z uproszczonym, nieczytelnym wypełnieniem (F2-06, F2-07).” Karta faktów: żadnych logotypów, czytelnych portretów ani czytelnych wizerunków religijnych.
- **Kwiaty:** 37 bukietów z prostych brył, wetkniętych między pręty od strony placu, w trzech rzędach: pod górną krawędzią bramy (2,9 m nad ziemią), niżej (2,3 m) i na wysokości pasa (1,2 m). Bukiet to od 5 do 8 kwiatów w jednej albo dwóch barwach z sześciu (czerwona, biała, różowa, żółta, pomarańczowa, fioletowa), zielone łodygi i, w 20 bukietach, papier. Układ jest losowany ze stałego ziarna, więc zawsze jest taki sam.
- **Wolne pola:** kwiatów nie ma tam, gdzie gracz patrzy przez kratę na stoczniowca i brata, podaje paczkę i czyta napisy (od 0,95 m w lewo do 1,95 m w prawo od osi bramy, do wysokości 2,4 m), ani wokół wianka żarówek i wokół ram.
- **Ramy:** dwie, w drewnianych listwach: 50 × 68 cm po lewej stronie wianka, 0,9 m w lewo od osi bramy, i 46 × 62 cm na prawym skrzydle, 2,65 m w prawo od osi. Środki obu leżą ok. 2,2 m nad ziemią. Ramy wiszą tam, gdzie z miejsca startu nie zasłaniają ich dymki rozmówców.
- **Wypełnienie ram:** szerokie, rozmyte, ukośne pasma w czterech stonowanych barwach, w każdej ramie ułożone inaczej. Barwa zależy tylko od położenia wzdłuż skosu i od łagodnej fali. Nie ma w nim owalu, sylwetki, twarzy, znaku ani litery, więc wypełnienie nie odtwarza żadnego wizerunku i niczego nie przypomina także z daleka. Ramy mówią tylko tyle, że coś na bramie wisiało. Co wisiało, mówi plansza końcowa słowami `03_SCENY.md` (F2-06).
- **Czego nie ma:** wstążek, szarf, napisów, flag, zniczy ani żadnych znaków. Karta faktów wymienia kwiaty, obraz, zdjęcie i wianek z żarówek; niczego nie dodaję. Jakie to były kwiaty, jak je mocowano i gdzie dokładnie wisiały ramy, nie wiem: pytania K-04, K-08 i K-24 w `docs/DO_KONSULTANTA.md`.
- **Bez generatora:** wystrój powstaje w kodzie, z brył i kolorów w wierzchołkach. Obraz z generatora w ramie niósłby ryzyko czytelnego wizerunku; rozmyte pasma go nie mają. Limit obrazów zostaje nietknięty: 0 z 6.
- **Koszt:** wystrój trafia do siatki otoczenia i dostaje światło sceny jak reszta bramy. Nie dodaje wywołań rysowania; trójkątów przybywa ok. 4 tys. na oko.
- **Przegląd znaków:** obejrzałem bramę z placu i obie ramy z bliska. Żadna bryła ani układ kwiatów nie tworzy krzyża, litery ani znaku.
- **Dane i kod:** `kwiaty` i `ramy` w `content/scena2-uklad.json`; `src/scenes/scena2/gate-decor.ts`.
- **Do sprawdzenia w goglach:** czy widać kwiaty i czy w ramach nie da się rozpoznać żadnego wizerunku.

### D-83. Odległy megafon w tle: głośniej i tylko w cichej chwili

- **Powód:** raport z 29 grudnia 2026 r.: na pytanie, czy w odległym głosie z megafonu w tle da się rozróżnić słowa, student odpowiedział: „jeżeli chodzi o wywołanie to tak, innego nie”. Rozumiem to tak: słowa słychać w wezwaniu M2-01, a innego głosu z megafonu student nie słyszał. `03_SCENY.md` wymienia „odległe głosy z megafonu bez słów” jako część tła, więc tło, w którym ich nie słychać, jest niepełne.
- **Przyczyny:** odległy megafon miał −34,8 LUFS, o 5 dB mniej niż gwar (−29,4 LUFS). Pierwszy raz odzywał się po 9–14 s sceny, czyli w czasie kwestii lektora L2-01 i L2-02, gdy całe tło jest ściszone o kolejne 5 dB.
- **Decyzja:**
  1. Wzmocnienie nagrania rośnie z 0,2 do 0,34, czyli o 4,6 dB. Poziom wychodzi ok. −30 LUFS: tyle co gwar tłumu i ok. 13 dB poniżej mowy. To wynik rachunku ze wzmocnienia, a nie nowy pomiar.
  2. Megafon odzywa się dopiero wtedy, gdy od 1,5 s nikt nie mówi i żadna kwestia nie czeka w kolejce lektora. Pierwszy raz słychać go więc w etapie S2-2, chwilę po poleceniu L2-03, a potem co 30–40 s, w następnej cichej chwili.
  3. W etapie S2-3 nadal milczy. Komunikat, który jeszcze trwa przy wejściu w ten etap, cichnie w 0,6 s, żeby nie nałożył się na wezwanie M2-01.
- **Bez zmian:** nagranie w postaci przetworzonej, z której nie da się złożyć słowa (D-73), wąskie pasmo, kierunek z głębi stoczni i ściszanie tła pod mową.
- **Dane i kod:** `dzwieki.glosnosc.megafon_w_tle`, `dzwieki.megafon_w_tle_co_s` i `dzwieki.megafon_w_tle_po_ciszy_s` w `content/scena2-uklad.json`; `src/scenes/scena2/gate-sound.ts`.
- **Do sprawdzenia w goglach:** czy odległy megafon słychać w tle, czy nie przeszkadza i czy nie da się w nim rozróżnić słów. Dźwięku z emulatora nie słyszę.

## Wnioski z obrazów referencyjnych

Obrazy R1–R9 z `docs/ref/` obejrzane 24 grudnia 2026 r. Pokazują kierunek wizualny, nie są rekonstrukcją.

| Obraz | Co z niego biorę |
| --- | --- |
| R1 | Sylwetka sąsiednich żurawi: portal na szynach, maszynownia, kabina pod wysięgnikiem, wysięgnik kratowy. Kolory: stalowy błękit z rdzą. |
| R2 | Układ kabiny gracza: fotel, dwa pulpity boczne, po jednej dźwigni na każdym, grube ramy okien, żółta kratownica własnego wysięgnika widoczna przez szybę jako stałe odniesienie. Rączka syreny na lince jest tylko elementem wystroju. Zegary bez cyfr. |
| R3 | Ładunek: otwarta sekcja kadłuba w czerwonym podkładzie, cztery zawiesia, zblocze haka. |
| R4 | Otoczenie sceny 1: pochylnia z kadłubem i rusztowaniami, rząd pustych podpór jako cel, plac składowy z sekcjami jako start, hale, woda i płaski horyzont. |
| R5 | Układ bramy: dwa skrzydła z prętów między słupami z lampami, girlanda żarówek, wianek pośrodku, dwie ramy wśród kwiatów, biuro przepustek po prawej, dwie jasne płyty, głośniki tubowe na słupie. |
| R6 | Styl postaci: płaskie cieniowanie, gładkie twarze, sześć typów ubioru jako warianty kolorystyczne tłumu. |
| R7 | Rekwizyty sceny 2: siatka z paczką, głośnik tubowy, plik kartek bez treści, bukiet, kask, papierowy worek, skrzynka. |
| R8 | Nastrój sceny 2: granatowe niebo, ciepłe punkty światła, tłum od tyłu, stoczniowcy w kaskach za kratą. |
| R9 | Etap S1-4: pochód między halami w stronę odległej bramy, długie cienie, różowo-fioletowe niebo. |

Odstępstwa od obrazów:

- **Flagi z R5 pomijam.** `docs/ref/POCHODZENIE.md` nazywa je elementem tła, a karta faktów ich nie wymienia. Pytanie K-06 w `docs/DO_KONSULTANTA.md`.
- **Kolory kasków i kombinezonów są umowne** (uwaga w `POCHODZENIE.md`). Używam stonowanych, bez oznaczeń. Pytanie K-07.
- **Ramy na bramie** mają uproszczone, nieczytelne wypełnienie, a płyty przy biurze przepustek nieczytelne linie, zgodnie z kartą faktów.
