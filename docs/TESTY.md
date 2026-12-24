# Testy

Listy testów dla studenta i ich wyniki oraz kontrole, które wykonawca robi sam przed każdym punktem kontrolnym. Wyniki z gogli wpisuję po raporcie studenta.

## Kontrole własne, bez gogli

### Przed punktem K0, 24 grudnia 2026 r.

| Kontrola | Jak | Wynik |
| --- | --- | --- |
| Teksty aplikacji a `03_SCENY.md`, znak po znaku | `npm run sprawdz` | ZGODNE. Scena 1: 7 kwestii, 5 etapów, plansza z 5 punktami. Scena 2: 12 kwestii, 5 etapów, plansza z 6 punktami. 19 nagrań mowy. Porównano 4703 znaki. |
| Rejestr faktów | `npm run sprawdz` | 34 teksty scen mają wiersz w `docs/FAKTY_UZYTE.md`. Wszystkie identyfikatory faktów z danych istnieją w karcie faktów. |
| Czy kontrola tekstów wykrywa błąd | Zmiana jednego znaku w danych sceny, potem w rejestrze faktów | W obu próbach „WYNIK: RÓŻNICE” i zatrzymane budowanie. Pliki przywrócone. |
| Typy | `npm run typecheck` | Bez błędów. |
| Budowanie | `npm run build` | Bez błędów. Folder `dist/` ma 6,0 MB przy limicie 80 MB. |
| Zbudowana strona w podkatalogu, tak jak na GitHub Pages | Przeglądarka na komputerze, bez gogli | Ekran startowy z kompletem tekstów i komunikatem o braku VR. Czcionka Lato wczytana. Wszystkie żądania idą do własnego adresu. Konsola bez błędów. Podgląd sceny testowej działa, przycisk próby odtwarza nagranie L1-01 z napisami. |
| Ekran startowy w oknie przeglądarki gogli | Pomiar zbudowanej strony w oknach 1280 × 670 (domyślne według dokumentacji Mety, patrz D-21 w `docs/DECYZJE.md`), 1280 × 600, 1024 × 576, 1000 × 625 i 2000 × 1070, z nakładką diagnostyczną i bez | Przycisk „Wejdź do VR” jest widoczny bez przewijania we wszystkich tych oknach. Nakładka diagnostyczna z najdłuższą treścią nie zasłania tytułu, oznaczenia wersji, kart scen ani przycisku. W oknach mniejszych (sprawdzone 960 × 540, 701 × 600 i 500 × 495) do przycisku trzeba przewinąć stronę. W oknie węższym niż 700 pikseli nakładka diagnostyczna przechodzi na dół okna i zasłania część strony; dotyczy to tylko trybu `?debug=1`. |
| Przebieg w emulatorze gogli Quest 3 | Serwer deweloperski i automat, który steruje głową i kontrolerami | 10 z 10 kontroli, powtórzone po ostatniej zmianie kodu (commit `5288db6`). Szczegóły pod tabelą. |
| Neutralność nazw | Wyszukiwanie w treści plików, nazwach plików i komunikatach commitów | Bez wystąpień w kodzie, komentarzach, nazwach plików, `docs/` i commitach. Nazwy generatorów zasobów są tylko w `docs/pakiet/`, `docs/ZASOBY.md` i `docs/ref/POCHODZENIE.md`. Adres aplikacji w `README.md` powtarza nazwę repozytorium nadaną przez zespół. Po zmianie tej nazwy 24 grudnia 2026 r. (Z-01 w `docs/DECYZJE.md`) wyszukiwanie powtórzone: bez wystąpień także w adresie. |
| Zasoby i licencje | Przegląd repozytorium | Brak zasobów z generatorów. Czcionka i modele kontrolerów mają pliki licencji i wpisy w `README.md` oraz `docs/ZASOBY.md`. |

Przebieg w emulatorze gogli, kontrole:

1. Ekran startowy zgłasza gotowość i dostępne VR.
2. „Wejdź do VR” chowa ekran startowy.
3. Tryb diagnostyczny pokazuje scenę testową i etap TEST.
4. Częstotliwość odświeżania jest ustawiona: 90 Hz, cel 90 Hz, dostępne 72, 80, 90, 120.
5. Kontroler jest rozpoznany, a jego model wczytuje się z folderu aplikacji.
6. Przytrzymanie przycisku B pokazuje pytanie; „Zostań w scenie” zostawia gracza w scenie.
7. „Wróć do ekranu startowego” kończy sesję i pokazuje ekran startowy.
8. Po scenie nakładka pokazuje podsumowanie ostatniej sceny.
9. Drugie wejście do VR działa.
10. Przycisk sceny „Wróć do ekranu startowego” kończy sesję.

Osobno, na zrzutach ekranu z emulatora, sprawdzone: przycisk „Próba dźwięku i napisów” wybierany promieniem, dźwignia próbna chwytana przyciskiem chwytu i spustem, zielony znacznik przy pełnym wychyleniu, powrót dźwigni do środka, panel diagnostyczny w scenie.

Czego nie da się sprawdzić bez gogli i co potwierdzi dopiero test studenta:

- płynność na Quest 3; emulator rysuje obraz programowo, więc jego liczba klatek nic nie mówi o goglach,
- czytelność pisma w soczewkach i wygoda chwytu dźwigni,
- głośność mowy,
- czas pierwszego ładowania przez Wi-Fi,
- wejście do VR w przeglądarce Meta Quest,
- wdrożona strona; środowisko wykonawcy nie ma dostępu do adresu aplikacji, więc sprawdzam tylko wynik zadania „Budowanie i wdrożenie”.

Uwaga do obserwacji: przy końcu sesji emulator wypisuje w konsoli ostrzeżenie biblioteki graficznej o zmianie rozmiaru obrazu w czasie sesji VR. To ostrzeżenie, nie błąd, i nie wpływa na działanie. Sprawdzę je ponownie, gdy będzie raport z gogli.

## Testy w goglach

### K0: adres, ekran startowy, wejście do VR, scena testowa

Test do 10 minut. Adres aplikacji jest w `README.md`; do testu z dopiskiem `?debug=1`.

| Nr | Krok w goglach | Oczekiwany wynik | Wynik |
| --- | --- | --- | --- |
| 1 | Otwórz adres aplikacji z dopiskiem `?debug=1` w przeglądarce Meta Quest. | Ekran startowy: „Wersja B”, tytuł „Sierpień 80 – demo”, trzy karty scen (sceny 1 i 2 z dopiskiem „w budowie”, zaznaczona scena testowa), przycisk „Wejdź do VR” widoczny bez przewijania, cztery wiersze o sterowaniu. W prawym górnym rogu nakładka diagnostyczna z czasem ładowania i wierszem „VR w tej przeglądarce: tak”. W stopce numer wydania i skrót commita. | czeka na raport |
| 2 | Naciśnij „Wejdź do VR”. Jeśli przeglądarka zapyta o zgodę, zezwól. | Obraz się rozjaśnia. Jesteś na okrągłym podeście z kratką, podłoga jest na wysokości prawdziwej podłogi. Ok. 2 m przed tobą stoi tablica „Scena testowa”. Widzisz swoje kontrolery. | czeka na raport |
| 3 | Przeczytaj na tablicy linie A, B i C. | Wszystkie trzy linie są ostre. Podaj najmniejszą, którą czytasz wygodnie. | czeka na raport |
| 4 | Wskaż promieniem lewy przycisk pod tablicą, „Próba dźwięku i napisów”, i naciśnij spust. | Krótki dźwięk i wibracja, potem głos lektora przez ok. 10 s i napisy pod tablicą. Napisy stoją w miejscu, gdy ruszasz głową. | czeka na raport |
| 5 | Dźwignia stoi po prawej stronie, w zasięgu ręki. Zbliż dłoń do żółtej gałki, przytrzymaj przycisk chwytu albo spust, pchnij od siebie i pociągnij do siebie. Puść. | Gałka jaśnieje, gdy dłoń jest blisko. Znacznik na listwie za dźwignią przesuwa się, a przy pełnym wychyleniu robi się zielony. Po puszczeniu dźwignia wraca do środka. | czeka na raport |
| 6 | Spójrz w lewo na panel diagnostyczny i odczekaj 20 s. | Panel pokazuje klatki na sekundę (teraz, średnio, 1% najgorszych), częstotliwość odświeżania, wywołania rysowania, trójkąty, etap TEST i „błędy JavaScript: brak”. | czeka na raport |
| 7 | Przytrzymaj przez sekundę przycisk B albo Y. Wybierz „Zostań w scenie”. Przytrzymaj jeszcze raz i wybierz „Wróć do ekranu startowego”. | Przed tobą pojawia się pytanie „Przerwać scenę?”. Pierwszy wybór zamyka pytanie. Drugi kończy VR i pokazuje ekran startowy z komunikatem „Scena zakończona. Możesz wybrać następną.” oraz wierszem „ostatnia scena” w nakładce. | czeka na raport |
| 8 | Oceń samopoczucie w skali 0–3. | 0 albo 1. | czeka na raport |

Liczby do zapisania w raporcie: czas ładowania, skrót commita ze stopki, klatki na sekundę (teraz, średnio, 1% najgorszych), częstotliwość odświeżania z listą dostępnych, wywołania rysowania.

### K2: lista „Test odbioru sceny 1” z `03_SCENY.md`

| Punkt listy | Wynik |
| --- | --- |
| Po wejściu siedzę w kabinie, podłoga jest pod stopami, horyzont stoi nieruchomo. | scena w budowie |
| Rozumiem bez pomocy, jak chwycić dźwignie i co robi każda z nich. | scena w budowie |
| Ładunek daje się przenieść i odłożyć. Gdy mi nie wychodzi, scena pomaga i idzie dalej. | scena w budowie |
| Słyszę, jak cichną odgłosy pracy, a potem syrenę z oddali. | scena w budowie |
| Widzę pochód idący w stronę bramy. | scena w budowie |
| Lektor i plansza zgadzają się co do słowa z tym dokumentem. Wszystko ma napisy. | scena w budowie |
| Przez całą scenę nie mam nudności i obraz nie szarpie. | scena w budowie |

### K4: lista „Test odbioru sceny 2” z `03_SCENY.md`

| Punkt listy | Wynik |
| --- | --- |
| Stoję w tłumie przed zamkniętą bramą i widzę kwiaty oraz kolorowe żarówki. | scena w budowie |
| Rozumiem bez pomocy, że mam pytać ludzi, i widzę, kogo mogę wskazać. | scena w budowie |
| Trafiam do stoczniowca przy bramie. Gdy mi nie wychodzi, scena pomaga. | scena w budowie |
| Słyszę wezwanie przez megafon z kierunku głośników. | scena w budowie |
| Brat podchodzi, a paczkę daje się podać przez kratę. | scena w budowie |
| Wszystkie kwestie i plansza zgadzają się co do słowa z tym dokumentem. Wszystko ma napisy. | scena w budowie |
| Nie mam nudności, a tłum nie powoduje spadku płynności. | scena w budowie |

### K5: „Definicja ukończenia” z `01_BRIEF.md`

| Punkt definicji | Wynik |
| --- | --- |
| Aplikacja działa pod publicznym adresem HTTPS i wchodzi w tryb VR na Quest 3. | czeka na test K0 |
| Scenę 1 i scenę 2 da się przejść od początku do planszy końcowej bez pomocy z zewnątrz. | sceny w budowie |
| Każde zdanie lektora i każda plansza zgadzają się co do słowa z `03_SCENY.md`. | dane zgodne (kontrola automatyczna); na ekranie od K2 i K4 |
| Plik `docs/FAKTY_UZYTE.md` przypisuje każdy tekst historyczny w aplikacji do identyfikatora faktu. | spełnione dla tekstów w danych aplikacji |
| Średnio co najmniej 72 klatki na sekundę w obu scenach na Quest 3. | sceny w budowie |
| W aplikacji, repozytorium i komunikatach commitów nie pada nazwa asystenta AI, który buduje tę wersję, ani jego producenta. | patrz kontrola neutralności; nazwę repozytorium zespół zmienił 24 grudnia 2026 r. (Z-01) |
| Repozytorium ma strukturę z `04_WYMAGANIA_TECHNICZNE.md` i komplet plików w `docs/`. | struktura zgodna; `docs/PRZENOSZENIE.md` powstanie przy K5 |
| Wersja do oceny jest oznaczona tagiem `v-ocena`. | przy K5 |
