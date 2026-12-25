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
- wejście do VR w przeglądarce Meta Quest.

W chwili pisania tej listy środowisko wykonawcy nie miało dostępu do adresu aplikacji. Od 24 grudnia 2026 r. ma, więc wdrożoną stronę sprawdzam sam; wynik jest niżej.

Uwaga do obserwacji: przy końcu sesji emulator wypisuje w konsoli ostrzeżenie biblioteki graficznej o zmianie rozmiaru obrazu w czasie sesji VR. To ostrzeżenie, nie błąd, i nie wpływa na działanie. Sprawdzę je ponownie, gdy będzie raport z gogli.

### Wdrożona strona, 24 grudnia 2026 r., ok. 13.58

| Kontrola | Jak | Wynik |
| --- | --- | --- |
| Pliki pod adresem aplikacji a lokalne budowanie commita `8319c99` | Pobranie każdego pliku i porównanie bajt po bajcie | 47 z 47 plików aplikacji identycznych. Trzy pliki `.gitkeep`, które tylko podtrzymują puste foldery, nie są publikowane. |
| Wdrożona strona w przeglądarce na komputerze, okno 1280 × 670 | Automat: 14 kontroli ekranu startowego, parametrów adresu i konsoli | 14 z 14. Stopka pokazuje `8319c99`. |

### Po teście K0, przed testem pierwszej części K1, 25 grudnia 2026 r.

Stan kodu: commit `fefbcb5`, wydanie v0.2. Emulator gogli rysuje obraz programowo, więc liczby klatek z tych przebiegów pomijam.

| Kontrola | Jak | Wynik |
| --- | --- | --- |
| Teksty aplikacji a `03_SCENY.md`, znak po znaku | `npm run sprawdz` w ramach `npm run build` | ZGODNE, porównano 4703 znaki. 7 i 12 kwestii, 19 nagrań mowy, 34 teksty scen w rejestrze faktów. |
| Budowanie | `npm run build` | Bez błędów. Folder `dist/` ma 6,0 MB przy limicie 80 MB. Dwa wcześniejsze commity tego cyklu zbudowane osobno, też bez błędów. |
| Formatowanie kodu | `npx prettier --check` | Wszystkie pliki zgodne. |
| Podział kwestii na porcje napisów (D-23) | Skrypt na wszystkich 19 nagraniach mowy | 34 porcje, 0 różnic w tekście, każda granica porcji wypada w wykrytej pauzie. Przykład L1-01: porcje od 0,00 s, 4,60 s i 8,18 s. Najdłuższa porcja ma 94 znaki; to jedno zdanie w L2-04. |
| Scena 1 w emulatorze gogli | Automat, który steruje głową i kontrolerami | 15 z 15 kontroli, lista pod tabelą. Konsola bez błędów. |
| Prędkość obrotu żurawia | Odczyt kąta w emulatorze przy pełnym wychyleniu dźwigni | Ok. 6°/s w ruchu ustalonym. Po puszczeniu dźwigni żuraw staje. |
| Scena testowa w emulatorze | Automat, w dwóch wariantach: gracz siedzący (oczy 1,20 m, przesunięty i obrócony o 30° względem środka pokoju) i stojący (oczy 1,68 m) | 6 z 6 kontroli w obu wariantach. Na zrzutach: tablica przed graczem, dźwignia w zasięgu ręki, znacznik zielony przy pełnym wychyleniu, napisy w trzech porcjach. Konsola bez błędów. |
| Gracz, który siada dopiero po naciśnięciu „Wejdź do VR” | Automat: głowa przechodzi w 2,5 s z pozycji stojącej na miejsce siedzące 0,6 m dalej | Kabina staje w końcowym położeniu głowy, a nie w miejscu, z którego gracz ruszył (D-24). Bez błędów. |
| Zbudowana strona w podkatalogu, okno 1280 × 670 | Automat w przeglądarce bez gogli | 21 z 21 kontroli, lista pod tabelą. |
| Kolejność z testu studenta w jednym otwarciu strony: scena testowa, ekran startowy, scena 1, ekran startowy, znowu scena testowa | Automat w emulatorze, adres z samym `?debug=1` | 14 z 14 kontroli. Karty scen dają się przełączać po zakończonej scenie, przycisk sceny „Wróć do ekranu startowego” kończy sesję, obrót żurawia działa w drugim przebiegu, oba wiersze „wynik” zostają na stronie, a scena testowa po scenie 1 wygląda tak samo jak przed nią. Konsola bez błędów. Zauważone: z dwoma wierszami „wynik” nakładka diagnostyczna na stronie sięga kilka pikseli na górną krawędź karty „Scena testowa”. Nakładka nie przechwytuje kliknięć, więc kartę da się wybrać. |
| Wywołania rysowania i trójkąty | Wiersz wyniku sceny w emulatorze, wartości dla obu oczu razem | Scena 1: do 38 wywołań i ok. 56 tys. trójkątów w klatce. Scena testowa: do 52 wywołań i ok. 22 tys. trójkątów. Wymóg: mniej niż 100 wywołań. |
| Emulator poza wydaniem | Przeszukanie plików `dist/` | Kod emulatora nie trafia do zbudowanej aplikacji. |
| Neutralność nazw | Wyszukiwanie w treści plików, nazwach plików i komunikatach commitów | Bez wystąpień. |

Scena 1 w emulatorze, kontrole:

1. Ekran startowy zgłasza gotowość.
2. Wyśrodkowanie widoku dociera do aplikacji.
3. „Wejdź do VR” chowa ekran startowy.
4. Diagnostyka pokazuje scenę 1 i etap „S1-1 · Początek zmiany”.
5. Oczy gracza są 32,4 m nad ziemią; wymóg to 30–35 m.
6. Żuraw zaczyna zwrócony w stronę ładunku (−60°).
7. Dźwignia OBRÓT w prawo zwiększa kąt.
8. Żuraw przechodzi przez kierunek na bramę i dochodzi nad pochylnię (65°).
9. Po puszczeniu dźwigni żuraw staje.
10. Dźwignia OBRÓT w lewo zmniejsza kąt.
11. Dźwignia WYSIĘG od siebie zwiększa wysięg (z 28 do 32,2 m).
12. Dźwignia HAK w dół opuszcza hak (z 12 do 7,7 m).
13. Dźwignia HAK w górę podnosi hak (do 11,5 m).
14. Przytrzymanie B i „Wróć do ekranu startowego” kończy sesję.
15. Nakładka pokazuje wiersz „wynik · scena1”.

Zbudowana strona, kontrole: komunikat o braku VR; oznaczenie wersji i tytuł; trzy karty scen; scena 1 zaznaczona domyślnie, z dopiskiem „wersja robocza: kabina i dźwignie”; scena 2 „w budowie” i nieaktywna; scena testowa dostępna; stopka „wydanie v0.2” ze skrótem commita; przycisk „Wejdź do VR” widoczny bez przewijania (dolna krawędź na 587 z 670 pikseli); podgląd sceny 1 chowa ekran startowy, pokazuje scenę, etap S1-1 i wiersz kabiny; powrót z podglądu; wiersz „wynik · scena1” po scenie; ten sam wiersz po ponownym otwarciu strony; `?scene=test` zaznacza scenę testową; podgląd sceny testowej pokazuje etap TEST; `?scene=2` zostawia zaznaczoną scenę 1; bez `?debug=1` nie ma nakładki ani przycisku podglądu; żądania tylko do własnego adresu i tylko w podkatalogu aplikacji; konsola bez błędów.

Na zrzutach ekranu z emulatora obejrzane: widok z góry na cały teren (brama na wprost, plac z czerwoną sekcją pod hakiem po lewej, pochylnia z kadłubem i pustymi podporami po prawej, żurawie na torach), widok z fotela na początku, droga do bramy 60° w prawo od położenia początkowego, widok w połowie obrotu z bramą na wprost, widok nad pochylnią z niskim słońcem nad wodą, brama widziana 60° w lewo z położenia końcowego, panel diagnostyczny w lewym tylnym rogu, okno w dachu z głowicą wysięgnika.

Czego te kontrole nie mówią i co potwierdzi dopiero test w goglach: nudności przy obrocie, zasięg i zrozumiałość dźwigni, czytelność tabliczek, tempo napisów w odbiorze, płynność.

## Testy w goglach

### K0: adres, ekran startowy, wejście do VR, scena testowa

Test do 10 minut. Adres aplikacji jest w `README.md`; do testu z dopiskiem `?debug=1`.

| Nr | Krok w goglach | Oczekiwany wynik | Wynik |
| --- | --- | --- | --- |
| 1 | Otwórz adres aplikacji z dopiskiem `?debug=1` w przeglądarce Meta Quest. | Ekran startowy: „Wersja B”, tytuł „Sierpień 80 – demo”, trzy karty scen (sceny 1 i 2 z dopiskiem „w budowie”, zaznaczona scena testowa), przycisk „Wejdź do VR” widoczny bez przewijania, cztery wiersze o sterowaniu. W prawym górnym rogu nakładka diagnostyczna z czasem ładowania i wierszem „VR w tej przeglądarce: tak”. W stopce numer wydania i skrót commita. | TAK. Czas ładowania z nakładki: „0 s”. Skrótu commita ze stopki raport nie podaje; w tym polu wpisano „k0”. |
| 2 | Naciśnij „Wejdź do VR”. Jeśli przeglądarka zapyta o zgodę, zezwól. | Obraz się rozjaśnia. Jesteś na okrągłym podeście z kratką, podłoga jest na wysokości prawdziwej podłogi. Ok. 2 m przed tobą stoi tablica „Scena testowa”. Widzisz swoje kontrolery. | TAK |
| 3 | Przeczytaj na tablicy linie A, B i C. | Wszystkie trzy linie są ostre. Podaj najmniejszą, którą czytasz wygodnie. | Linia B (5,5 cm). Ostrość: TAK. |
| 4 | Wskaż promieniem lewy przycisk pod tablicą, „Próba dźwięku i napisów”, i naciśnij spust. | Krótki dźwięk i wibracja, potem głos lektora przez ok. 10 s i napisy pod tablicą. Napisy stoją w miejscu, gdy ruszasz głową. | TAK, z uwagą: „napisy pojawiały się za szybko”. Głośność mowy: dobrze. |
| 5 | Dźwignia stoi po prawej stronie, w zasięgu ręki. Zbliż dłoń do żółtej gałki, przytrzymaj przycisk chwytu albo spust, pchnij od siebie i pociągnij do siebie. Puść. | Gałka jaśnieje, gdy dłoń jest blisko. Znacznik na listwie za dźwignią przesuwa się, a przy pełnym wychyleniu robi się zielony. Po puszczeniu dźwignia wraca do środka. | TAK. Położenie dźwigni: za daleko. |
| 6 | Spójrz w lewo na panel diagnostyczny i odczekaj 20 s. | Panel pokazuje klatki na sekundę (teraz, średnio, 1% najgorszych), częstotliwość odświeżania, wywołania rysowania, trójkąty, etap TEST i „błędy JavaScript: brak”. | Bez liczb: „brak danych, zostaną uzupełnione przy następnym kroku”. |
| 7 | Przytrzymaj przez sekundę przycisk B albo Y. Wybierz „Zostań w scenie”. Przytrzymaj jeszcze raz i wybierz „Wróć do ekranu startowego”. | Przed tobą pojawia się pytanie „Przerwać scenę?”. Pierwszy wybór zamyka pytanie. Drugi kończy VR i pokazuje ekran startowy z komunikatem „Scena zakończona. Możesz wybrać następną.” oraz wierszem „ostatnia scena” w nakładce. | „Zostań w scenie”: TAK. „Wróć do ekranu startowego”: TAK. Wiersz „ostatnia scena”: TAK. |
| 8 | Oceń samopoczucie w skali 0–3. | 0 albo 1. | „dobre”, bez liczby |

Liczby do zapisania w raporcie: czas ładowania, skrót commita ze stopki, klatki na sekundę (teraz, średnio, 1% najgorszych), częstotliwość odświeżania z listą dostępnych, wywołania rysowania.

**Raport studenta z 24 grudnia 2026 r., godz. 23.59**, wydanie v0.1:

- Czas studenta zużyty do tej pory: w raporcie „0:5”. Zapis jest niejednoznaczny (5 albo 50 minut), więc w następnym raporcie proszę o postać g:mm.
- Komunikaty błędów: brak. Inne uwagi: brak.
- Odpowiedzi na pytania: „krzesło w scenie 1 obrotowe. OVR Metrics Tool nie ma”. Dopisane do `docs/pakiet/UZUPELNIENIA.md`.
- Wdrożony był wtedy commit `8319c99`; to jedyne wdrożenie wydania v0.1 po zmianie nazwy repozytorium.

**Wynik K0: niepotwierdzony, bez tagu `k0`.** Warunek z `docs/PLAN.md` to T04–T08 potwierdzone w goglach, średnio co najmniej 72 kl./s w scenie testowej i brak błędów JavaScript.

- Potwierdzone: adres HTTPS i ekran startowy (T04, T05), wejście do VR i scena testowa (T06), przerwanie sceny (T07), brak komunikatów błędów.
- Brakuje: liczb z panelu diagnostycznego, czyli średniej liczby klatek w scenie testowej, 1% najgorszych, częstotliwości odświeżania i wywołań rysowania (T08).
- Liczby zbiera następny test, z wiersza „wynik · test” na stronie (D-25). Jeśli średnia wyniesie co najmniej 72 kl./s, K0 jest zaliczony i dostaje tag.

Co poprawiłem po tym raporcie:

| Uwaga | Poprawka | Decyzja |
| --- | --- | --- |
| „napisy pojawiały się za szybko” | Napisy pokazują się porcjami po jednym albo dwóch zdaniach, w rytm nagrania. | D-23 |
| Dźwignia za daleko | Scena ustawia się względem głowy gracza; dźwignia próbna stoi bliżej i na wysokości dopasowanej do oczu. | D-24 |
| Brak liczb z panelu | Po wyjściu ze sceny strona pokazuje jeden wiersz z wynikiem, który zostaje do następnego przebiegu. | D-25 |
| Linia B czytana wygodnie | Wielkość każdego tekstu w scenie liczona z tej samej miary. | D-22 |

### K1, część pierwsza: kabina, otoczenie, obrót, dźwignie (T11–T14) i liczby brakujące do K0

Test do 10 minut, wydanie v0.2. Adres aplikacji z dopiskiem `?debug=1`. Usiądź na krześle, zanim naciśniesz „Wejdź do VR”.

| Nr | Krok w goglach | Oczekiwany wynik | Wynik |
| --- | --- | --- | --- |
| 1 | Otwórz adres aplikacji z dopiskiem `?debug=1`. Przeczytaj stopkę. | Zaznaczona jest karta „Scena 1” z dopiskiem „wersja robocza: kabina i dźwignie”. Stopka: „wydanie v0.2” i siedmioznakowy skrót commita. | czeka na raport |
| 2 | Wybierz kartę „Scena testowa” i naciśnij „Wejdź do VR”. Sięgnij do żółtej gałki dźwigni po prawej, pchnij ją i puść. | Tablica stoi przed tobą. Do gałki sięgasz bez pochylania się. Znacznik robi się zielony, dźwignia wraca do środka. | czeka na raport |
| 3 | Wskaż przycisk „Próba dźwięku i napisów” i naciśnij spust. | Napisy pojawiają się w trzech porcjach, każda razem ze zdaniami, które lektor właśnie mówi. | czeka na raport |
| 4 | Odczekaj 20 s, potem wybierz przycisk „Wróć do ekranu startowego”. Z nakładki w prawym górnym rogu strony przepisz wiersz „wynik · test”. | Wiersz podaje średnią liczbę klatek, 1% najgorszych, częstotliwość odświeżania i wywołania rysowania. Średnio co najmniej 72 kl./s. | czeka na raport |
| 5 | Usiądź prosto. Wybierz kartę „Scena 1” i naciśnij „Wejdź do VR”. Przez sekundę nie ruszaj głową. | Siedzisz w kabinie żurawia wysoko nad stocznią. Podłoga jest pod stopami, wokół ramy okien, po bokach dwa pulpity z żółtymi gałkami w zasięgu dłoni. Horyzont stoi nieruchomo. W dole przed tobą plac z czerwoną sekcją kadłuba pod hakiem. | czeka na raport |
| 6 | Przeczytaj tablicę „Wypróbuj trzy dźwignie” na dolnej ramie okna przed tobą i tabliczki przy dźwigniach. Wypróbuj po kolei OBRÓT, WYSIĘG i HAK. | Gałka jaśnieje przy dłoni. Licznik na tablicy dochodzi do „Sprawdzone: 3 z 3”. Bez pomocy wiesz, co robi każda dźwignia. Przy ruchu słychać cichy szum silnika. | czeka na raport |
| 7 | Trzymaj OBRÓT w prawo, aż pod hakiem zobaczysz pochylnię z kadłubem i puste podpory. Wróć w lewo i jeszcze raz w prawo, razem ok. minuty. | Otoczenie przesuwa się powoli i płynnie, kabina stoi w miejscu. W połowie drogi na wprost widać drogę do bramy. Po puszczeniu dźwigni żuraw staje w ciągu sekundy. Nudności 0 albo 1 w skali 0–3. | czeka na raport |
| 8 | Zostań nad pochylnią i rozejrzyj się: w lewo, w stronę bramy, i w górę przez okno w dachu. Potem obróć się z krzesłem i wróć. | Nic nie miga i nie znika. W dachu widać żółty wysięgnik i liny. Pulpity zostają z przodu kabiny. | czeka na raport |
| 9 | Przytrzymaj B albo Y przez sekundę i wybierz „Wróć do ekranu startowego”. Przepisz wiersz „wynik · scena1”. | Wiersz podaje klatki, częstotliwość, wywołania rysowania i „kabina: oczy … m nad ziemią” z wartością między 30 a 35. | czeka na raport |
| 10 | Oceń samopoczucie w skali 0–3. | 0 albo 1. | czeka na raport |

Jeśli po wejściu do sceny 1 dźwignie nie są przy dłoniach, usiądź prosto i przytrzymaj przycisk Meta na prawym kontrolerze: gogle wyśrodkują widok, a kabina ustawi się na nowo.

W tym wydaniu sekcja kadłuba leży na placu i nie daje się podnieść. Lektor i dźwięki stoczni wejdą w następnych cyklach.

### K2: lista „Test odbioru sceny 1” z `03_SCENY.md`

| Punkt listy | Wynik |
| --- | --- |
| Po wejściu siedzę w kabinie, podłoga jest pod stopami, horyzont stoi nieruchomo. | do testu w pierwszej części K1 |
| Rozumiem bez pomocy, jak chwycić dźwignie i co robi każda z nich. | do testu w pierwszej części K1 |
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
| Aplikacja działa pod publicznym adresem HTTPS i wchodzi w tryb VR na Quest 3. | potwierdzone w teście K0 24 grudnia 2026 r., kroki 1 i 2 |
| Scenę 1 i scenę 2 da się przejść od początku do planszy końcowej bez pomocy z zewnątrz. | sceny w budowie |
| Każde zdanie lektora i każda plansza zgadzają się co do słowa z `03_SCENY.md`. | dane zgodne (kontrola automatyczna); na ekranie od K2 i K4 |
| Plik `docs/FAKTY_UZYTE.md` przypisuje każdy tekst historyczny w aplikacji do identyfikatora faktu. | spełnione dla tekstów w danych aplikacji |
| Średnio co najmniej 72 klatki na sekundę w obu scenach na Quest 3. | sceny w budowie |
| W aplikacji, repozytorium i komunikatach commitów nie pada nazwa asystenta AI, który buduje tę wersję, ani jego producenta. | patrz kontrola neutralności; nazwę repozytorium zespół zmienił 24 grudnia 2026 r. (Z-01) |
| Repozytorium ma strukturę z `04_WYMAGANIA_TECHNICZNE.md` i komplet plików w `docs/`. | struktura zgodna; `docs/PRZENOSZENIE.md` powstanie przy K5 |
| Wersja do oceny jest oznaczona tagiem `v-ocena`. | przy K5 |
