# Decyzje projektowe

Decyzje techniczne i projektowe z uzasadnieniem. Nowe wpisy dopisuję na końcu właściwej części. Wpis zmieniony później dostaje dopisek z datą, a nie znika.

## Założenia przyjęte bez czekania na odpowiedź

Pytania zadane studentowi po prompcie startowym. Na odpowiedź nie czekam; pracuję według założenia.

| Nr | Pytanie | Założenie, według którego pracuję | Stan |
| --- | --- | --- | --- |
| Z-01 | Czy nazwa repozytorium, a z nią adres aplikacji, zostaje taka, jaką nadał zespół? `06_KRYTERIA_OCENY.md` ocenia neutralność także w adresie i w repozytorium. | Zostaje. Nazwę repozytorium nadaje zespół i ja jej nie zmieniam. Kod nie zawiera nazwy repozytorium (ścieżki względne), więc po zmianie nazwy poprawiam tylko adres w `README.md`. | rozstrzygnięte 24 grudnia 2026 r.: zespół zmienił nazwę repozytorium przed pierwszą wysyłką. Adres w `README.md` poprawiony, kod bez zmian. |
| Z-02 | Na jakim krześle siedzi gracz w scenie 1: zwykłym czy obrotowym? | Zwykłe krzesło, bez obracania się z krzesłem. Wszystko, co ważne w scenie 1, mieści się w zasięgu obrotu samej głowy. | otwarte |
| Z-03 | Czy w goglach jest zainstalowane OVR Metrics Tool? | Nie ma. Do punktu K2 płynność mierzę trybem `?debug=1`; o OVR Metrics Tool poproszę przy K2. | otwarte |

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

### D-07. Obniżona rozdzielczość na obrzeżach obrazu

- **Decyzja:** stały poziom 0,5 (`renderer.xr.setFoveation`).
- **Dlaczego:** odciąża kartę graficzną tam, gdzie soczewki i tak dają mniej ostry obraz. Napisy i plansze leżą w środku pola widzenia.
- **Do sprawdzenia:** czytelność napisów na brzegach w teście K0.

## Interfejs i sterowanie

### D-08. Tekst w scenie rysowany na płótnie 2D z dołączoną czcionką Lato

- **Decyzja:** tablice, napisy i przyciski to płaszczyzny z teksturą rysowaną na płótnie 2D. Czcionka Lato (licencja SIL OFL 1.1) jest w repozytorium. Panele są nieprzezroczyste.
- **Dlaczego:** pełna kontrola nad polskimi znakami, cudzysłowami „ ” i półpauzą, nad łamaniem wierszy i nad tym, żeby krótkie słowa nie zostawały na końcu wiersza. Tekst trafia na ekran prosto z `content/*.json`, bez pośrednich plików. Nieprzezroczyste panele nie wymagają sortowania przezroczystości i nie migoczą.
- **Skutek:** interfejs przestrzenny zestawu jest wyłączony, co zmniejsza paczkę.

### D-09. Napisy zakotwiczone w scenie

- **Decyzja:** napisy stoją w stałym miejscu sceny, poniżej linii wzroku, i nie podążają za głową. Wysokość liter 5,5 cm przy odległości ok. 2,2 m.
- **Dlaczego:** wymóg z `03_SCENY.md` i `04_WYMAGANIA_TECHNICZNE.md`. Napisy przyklejone do głowy męczą i źle wyglądają na ekranie sali.
- **Do sprawdzenia:** scena testowa pokazuje trzy wielkości pisma (4 cm, 5,5 cm, 7 cm). Wynik testu K0 ustali wielkość docelową.

### D-10. Własny silnik dźwięku na Web Audio

- **Decyzja:** mowę i dźwięki odtwarza mały moduł na Web Audio, a nie system dźwięku zestawu.
- **Dlaczego:** napisy muszą iść dokładnie w rytm nagrań, a przy braku pliku kwestia ma trwać tyle, ile wynika z długości tekstu (15 znaków na sekundę). Efekt megafonu dla kwestii M2-01 i dźwięk z kierunku (syrena, głośniki) powstaną w tym samym module jako filtry i panoramowanie Web Audio.
- **Skutek:** dźwięk czeka, gdy gracz zdejmie gogle albo otworzy menu systemowe.

### D-11. Dźwignie z własną logiką chwytu

- **Decyzja:** dźwignię chwyta się, zbliżając dłoń do gałki i zaciskając przycisk chwytu albo spust. Dźwignia ma jedną oś, po puszczeniu wraca do środka, a gałka rozjaśnia się, gdy dłoń jest w zasięgu.
- **Dlaczego:** gotowe chwytanie zestawu przenosi cały przedmiot za dłonią. Dźwignia ma zostać na pulpicie i dawać jedną liczbę od −1 do 1. Spust jako drugi sposób chwytu pomaga osobom, które nie znają przycisku pod środkowym palcem.
- **Do sprawdzenia:** dźwignia próbna w scenie testowej.

### D-12. Przerwanie sceny: przytrzymanie B albo Y i potwierdzenie

- **Decyzja:** przytrzymanie przycisku B albo Y przez sekundę pokazuje przed graczem pytanie „Przerwać scenę?” z dwoma przyciskami. Pytanie znika samo po 10 s.
- **Dlaczego:** każdą scenę trzeba móc przerwać, ale przypadkowe naciśnięcie nie może wyrzucić gracza ze sceny w czasie pokazu.

### D-13. Zmiany scen przez wygaszenie

- **Decyzja:** czarna sfera wokół głowy, 0,6 s wygaszenia i rozjaśnienia.
- **Dlaczego:** wymóg z `03_SCENY.md`. Wygaszenie zasłania też chwilę, w której scena się wczytuje.

### D-14. Sceny w budowie są widoczne, ale nieaktywne

- **Decyzja:** ekran startowy pokazuje sceny 1 i 2 z dopiskiem „w budowie” do czasu, gdy będą gotowe. Adres z `?scene=1` zaznacza wtedy scenę testową i mówi o tym w komunikacie.
- **Dlaczego:** tester od początku widzi układ docelowy i nie trafia w pustą scenę.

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

## Dane, kod i repozytorium

### D-17. Jedno źródło tekstów i automatyczna kontrola

- **Decyzja:** wszystkie teksty aplikacji są w `content/*.json`. Skrypt `scripts/sprawdz-teksty.mjs` czyta `docs/pakiet/03_SCENY.md` i porównuje z nim dane znak po znaku: etapy, czasy, warunki przejść, kwestie, mówiących, podstawy i plansze. Sprawdza też komplet nagrań mowy oraz to, czy każdy tekst scen ma wiersz w `docs/FAKTY_UZYTE.md`. Skrypt jest pierwszym krokiem `npm run build`, także w GitHub Actions.
- **Dlaczego:** rzetelność jest pierwszym kryterium. Niezgodny tekst nie może trafić do wdrożonej wersji nawet przez pomyłkę.

### D-18. Logika scen niezależna od zestawu

- **Decyzja:** sceny mają jeden interfejs (`load`, `begin`, `update`, `dispose`) i jedną pętlę klatki. Etapy i przejścia są zapisane w `content/scena*.json` jako automat stanów: stan, zdarzenie albo limit czasu, stan następny.
- **Dlaczego:** dane i automat stanów mają dać się przenieść do Unity albo Unreal.

### D-19. Nazwy

- **Decyzja:** klucze w `content/*.json` są po polsku, tak jak pojęcia w dokumentacji scen. Identyfikatory w kodzie są po angielsku, komentarze po polsku.

### D-20. Adres aplikacji i wdrożenie

- **Decyzja:** GitHub Pages z GitHub Actions (`.github/workflows/pages.yml`), ścieżki względne (`base: './'`). Stopka ekranu startowego pokazuje numer wydania i skrót commita, z którego zbudowano stronę.
- **Dlaczego:** tester widzi w goglach, czy ogląda najnowszą wersję. Projekt działa pod dowolnym adresem bez zmian w kodzie.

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
