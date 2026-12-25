# Decyzje projektowe

Decyzje techniczne i projektowe z uzasadnieniem. Nowe wpisy dopisuję na końcu właściwej części. Wpis zmieniony później dostaje dopisek z datą, a nie znika.

## Założenia przyjęte bez czekania na odpowiedź

Pytania zadane studentowi po prompcie startowym. Na odpowiedź nie czekam; pracuję według założenia.

| Nr | Pytanie | Założenie, według którego pracuję | Stan |
| --- | --- | --- | --- |
| Z-01 | Czy nazwa repozytorium, a z nią adres aplikacji, zostaje taka, jaką nadał zespół? `06_KRYTERIA_OCENY.md` ocenia neutralność także w adresie i w repozytorium. | Zostaje. Nazwę repozytorium nadaje zespół i ja jej nie zmieniam. Kod nie zawiera nazwy repozytorium (ścieżki względne), więc po zmianie nazwy poprawiam tylko adres w `README.md`. | rozstrzygnięte 24 grudnia 2026 r.: zespół zmienił nazwę repozytorium przed pierwszą wysyłką. Adres w `README.md` poprawiony, kod bez zmian. |
| Z-02 | Na jakim krześle siedzi gracz w scenie 1: zwykłym czy obrotowym? | Zwykłe krzesło, bez obracania się z krzesłem. Wszystko, co ważne w scenie 1, mieści się w zasięgu obrotu samej głowy. | rozstrzygnięte 24 grudnia 2026 r.: student odpowiedział w raporcie z testu K0 „krzesło w scenie 1 obrotowe”. Skutki opisuje D-31. Zasada, że scena nie wymaga obracania się z krzesłem, zostaje. |
| Z-03 | Czy w goglach jest zainstalowane OVR Metrics Tool? | Nie ma. Do punktu K2 płynność mierzę trybem `?debug=1`; o OVR Metrics Tool poproszę przy K2. | potwierdzone 24 grudnia 2026 r.: student odpowiedział „OVR Metrics Tool nie ma”. Płynność mierzę trybem `?debug=1` (D-25). O instalację poproszę przy K2, bo zadanie T46 przewiduje pomiar także tym narzędziem. |

Obie odpowiedzi są dopisane słowo w słowo do `docs/pakiet/UZUPELNIENIA.md`, bo dodają informację, której nie ma w dokumentacji startowej.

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

### D-40. Częstotliwość odświeżania wybiera aplikacja w trakcie sceny

- **Powód:** wybór z D-06 potrzebuje liczb z gogli, a dwa raporty z testów ich nie podały. Zamiast czekać na trzeci, aplikacja mierzy sama i sama wybiera.
- **Decyzja:** sesja zaczyna od 90 Hz. Po pierwszych 5 s sceny aplikacja ocenia płynność w oknach po 10 s. Okno jest złe, gdy średnia jest niższa niż 8/9 częstotliwości, czyli przy 90 Hz niższa niż 80 kl./s. Dwa złe okna z rzędu przełączają sesję na następną niższą częstotliwość, którą zgłaszają gogle: z 90 na 80 Hz, a potem z 80 na 72 Hz. Niższa częstotliwość zostaje do zamknięcia strony, także w następnych scenach.
- **Poprawka progu wobec D-06:** dopisek do D-06 kazał zejść na 72 Hz już przy średniej poniżej 88 kl./s albo przy 1% najgorszych klatek poniżej 72 kl./s. To za wcześnie. Wymóg to średnio co najmniej 72 kl./s. Przy 72 Hz średnia nie może być wyższa niż 72, więc każda spóźniona klatka spycha ją pod próg. Przy 90 Hz ta sama scena z kilkoma procentami spóźnionych klatek ma średnią powyżej 85 kl./s. Pojedyncze spóźnienia, na przykład przy odśmiecaniu pamięci albo przy nowej teksturze napisu, zdarzają się tak samo przy każdej częstotliwości, więc zejście niczego by nie poprawiło. Aplikacja schodzi dopiero wtedy, gdy spóźnia się więcej niż co ósma klatka. To znak, że scena stale nie mieści się w czasie klatki, i wtedy niższa częstotliwość usuwa szarpanie.
- **Dlaczego 80 Hz po drodze:** klatka ma wtedy 12,5 ms zamiast 11,1 ms, a średnia zachowuje 8 kl./s zapasu nad wymaganiem. 72 Hz jest ostatnim krokiem.
- **Podstawa:** dokumentacja Mety „WebXR App Framerate Control” (adres w D-06, odczyt 25 grudnia 2026 r.). Listę częstotliwości podaje `supportedFrameRates`, zmienia je `updateTargetFrameRate`, a klatkę, której aplikacja nie zdążyła narysować, uzupełnia kompozytor systemu. Strona nie wymienia częstotliwości dla Quest 3, więc aplikacja wybiera tylko spośród tych, które zgłoszą gogle.
- **Parametr `?hz=`** wymusza częstotliwość i wyłącza ocenę; służy do testu.
- **Co widzi tester:** wiersz do raportu podaje na przykład „80 Hz (obniżone z 90 Hz)”, a tryb diagnostyczny także średnią i udział spóźnionych klatek z okna, które o tym zdecydowało. Klatka liczy się jako spóźniona, gdy trwa dłużej niż półtora okresu odświeżania.
- **Sprawdzone bez gogli:** emulator rysuje obraz programowo, ok. 20 kl./s, więc sesja schodzi w nim na 80 Hz po 25 s sceny i na 72 Hz po 45 s. Zachowanie w goglach pokaże test.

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

### D-14. Sceny w budowie są widoczne, ale nieaktywne

- **Decyzja:** ekran startowy pokazuje sceny 1 i 2 z dopiskiem „w budowie” do czasu, gdy będą gotowe. Adres z `?scene=1` zaznacza wtedy scenę testową i mówi o tym w komunikacie.
- **Dlaczego:** tester od początku widzi układ docelowy i nie trafia w pustą scenę.
- **Dopisek z 25 grudnia 2026 r.:** scena budowana etapami jest dostępna, gdy jest w niej co testować, i ma wtedy na karcie dopisek z zakresem, na przykład „wersja robocza: kabina i dźwignie”. Od wydania v0.2 tak jest ze sceną 1: jest zaznaczona domyślnie, a adres z `?scene=1` ją wybiera. Scena 2 zostaje nieaktywna; adres z `?scene=2` zaznacza scenę 1 i mówi o tym w komunikacie.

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

### D-39. Liczby do raportu: ramka na stronie, tablica w scenie testowej, wiersz na planszy

- **Powód:** drugi raport z gogli bez liczb klatek. Wiersz z D-25 był długi, pisany drobnym pismem i schowany w nakładce w rogu strony.
- **Ramka na ekranie startowym:** w trybie diagnostycznym pod przyciskiem „Wejdź do VR” jest ramka „Do raportu z testu”. Każda zakończona scena dopisuje na górze wpis. Pierwszy wiersz, dużym pismem, ma tylko to, co trzeba przepisać, na przykład „Scena 1: średnio 89,7 kl./s · 1% najgorszych 78,2 · 90 Hz”. Pod nim drobnym pismem są: wydanie i skrót commita, największa liczba wywołań rysowania, czas sceny, wysokość oczu nad podłogą, etap, na którym scena się skończyła, i stan sceny.
- **Pamięć:** sześć ostatnich wpisów zostaje w przeglądarce (`localStorage`, klucz `sierpien80.pomiary`). Pomiar zapisuje się także bez `?debug=1`; ramkę widać po włączeniu trybu diagnostycznego. Wiersze zapisane przez wydanie v0.2 (klucz `sierpien80.wyniki`) przechodzą do ramki, więc liczby z poprzedniego testu mogą jeszcze być w goglach studenta.
- **Odnośnik w stopce:** „włącz tryb diagnostyczny” dopisuje `?debug=1` do adresu, żeby nie trzeba było pisać go w goglach. W trybie diagnostycznym odnośnik go wyłącza.
- **W scenach:** scena testowa ma w trybie diagnostycznym tablicę „Pomiar do raportu” po prawej stronie tablicy głównej, z liczbami po 10 s. Plansza końcowa sceny 1 ma w trybie diagnostycznym wiersz „Pomiar sceny” ze średnią i 1% najgorszych klatek całej sceny, czego wymaga `04_WYMAGANIA_TECHNICZNE.md`.
- **Nakładka w rogu strony** nie pokazuje już wierszy „wynik”, więc nie sięga kart scen. To zamyka uwagę z cyklu 2.
- **Zakres:** ramka i tablice są tylko w trybie diagnostycznym. Aplikacja niczego nie wysyła.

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

### D-45. Napisy i podpowiedzi w jednym miejscu kabiny, potwierdzenie odłożenia

- **Miejsce:** nad progiem okna przedniego, 1,2 m przed fotelem, pochylone do gracza. To miejsce leży poniżej horyzontu i bramy, tuż nad oknem dolnym, przez które gracz patrzy na ładunek. Szerokość 1,3 m. Napisy są zakotwiczone w kabinie.
- **Pierwszeństwo:** gdy lektor mówi, w tym miejscu są napisy, a podpowiedź czeka. Pismo napisów i podpowiedzi jest liczone dla 1,5 m (3,75 cm), bo `04_WYMAGANIA_TECHNICZNE.md` wymaga liter czytelnych z 1,5–2 m.
- **Potwierdzenie odłożenia:** dwa tony, krótka wibracja obu kontrolerów, znacznik celu zmienia kolor na zielony, a na tablicy stoi „Sekcja leży na podporach.” Etap S1-3 kończy się dopiero wtedy, gdy ten napis był widoczny co najmniej 2,5 s i lektor skończył mówić.
- **Polecenie już wykonane:** jeśli gracz odłożył sekcję, zanim lektor zaczął kwestię L1-05 („Opuść ładunek na podpory i zatrzymaj żuraw.”), ta kwestia nie pada. Polecenie zrobienia czegoś, co już jest zrobione, myliłoby gracza. Zdarza się to tylko przy bardzo sprawnym przejściu: lektor dochodzi do L1-05 po ok. 18 s etapu.

### D-46. Lektor, syrena i plansza sceny 1 zrobione przed punktem K2

- **Powód:** automat etapów potrzebuje końca kwestii jako zdarzenia (etap S1-4 kończy się po L1-07), a pomoc z zadania T16 wymaga powtórki polecenia przez lektora. Kwestie L1-01–L1-07 z napisami są więc podłączone już teraz. To zadania T19, T20 i T23 oraz części T21 i T22 z punktu K2.
- **Syrena:** syntetyzowana w przeglądarce, więc nie zużywa limitu dźwięków. Dwa lekko rozstrojone tony narastają od 150 do 400 Hz przez 1,6 s, trwają i opadają przez 2,2 s; całość ma 7 s i przechodzi przez filtr, który tłumi wysokie tony. Jest wyraźnie cichsza od mowy. Lektor zaczyna kwestię L1-04 po 3,6 s, na tle cichnącej syreny. Brzmienie jest umowne: pytanie K-09 w `docs/DO_KONSULTANTA.md`.
- **Kierunek syreny:** źródłem jest sąsiedni żuraw nr 1 z danych układu, 105 m od osi żurawia gracza (wymóg: 80–150 m). Dźwięk jest panoramowany w lewo albo w prawo według tego, gdzie ten żuraw jest względem głowy gracza, a źródło za plecami brzmi ciemniej. Gracz syreny nie uruchamia; rączka pod sufitem zostaje elementem wystroju.
- **Plansza końcowa:** stoi przed oknem przednim, 2,4 m od oczu, szeroka na 2,3 m, z pismem 6 cm (D-22) i przyciskami „Dalej” i „Jeszcze raz” wybieranymi promieniem. Dopóki scena 2 jest w budowie, „Dalej” wraca na ekran startowy.
- **Czego jeszcze nie ma:** ludzi (grupy w etapie S1-3, pochód w S1-4), odgłosów pracy i ich cichnięcia oraz odległego głosu z głośników. To zadania T21, T22, T24 i T25 z punktu K2. Lektor mówi więc w tym wydaniu o pochodzie, którego jeszcze nie widać; karta sceny na ekranie startowym ma dopisek „wersja robocza: bez ludzi i dźwięków stoczni”.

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
