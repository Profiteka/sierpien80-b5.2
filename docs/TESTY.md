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

### Wdrożona strona po cyklu 2, 25 grudnia 2026 r., ok. 1.55

| Kontrola | Jak | Wynik |
| --- | --- | --- |
| Pliki pod adresem aplikacji a lokalne budowanie commita `e6b7211` | Pobranie każdego pliku i porównanie bajt po bajcie | 47 z 47 plików aplikacji identycznych. |
| Wdrożona strona w przeglądarce na komputerze, okno 1280 × 670 | Automat: 21 kontroli z listy „Zbudowana strona” wyżej | 21 z 21. Stopka pokazuje „wydanie v0.2” i `e6b7211`. |

### Po teście pierwszej części K1, przed testem drugiej części, 25 grudnia 2026 r.

Stan kodu: commit `b33a805`, wydanie v0.3. Wszystkie kontrole z tabeli powtórzyłem po ostatniej zmianie kodu. Emulator gogli rysuje obraz programowo, ok. 20 kl./s, więc liczby klatek z tych przebiegów pomijam. Z tego samego powodu aplikacja schodzi w emulatorze na 80 Hz po 25 s sceny i na 72 Hz po 45 s (D-40).

| Kontrola | Jak | Wynik |
| --- | --- | --- |
| Teksty aplikacji a `03_SCENY.md`, znak po znaku | `npm run sprawdz` w ramach `npm run build` | ZGODNE, porównano 4703 znaki. 7 i 12 kwestii, 19 nagrań mowy, 34 teksty scen w rejestrze faktów. |
| Budowanie | `npm run build` | Bez błędów. Folder `dist/` ma 6,1 MB przy limicie 80 MB, 50 plików. Trzy wcześniejsze commity tego cyklu (`c138547`, `3158578`, `cdf44a0`) zbudowane osobno, też bez błędów. |
| Formatowanie kodu | `npx prettier --check .` | Wszystkie pliki zgodne. |
| Scena 1 z dźwigniami, od wejścia do „Jeszcze raz” | Automat w emulatorze, który steruje głową i kontrolerami | 9 z 9 kontroli, lista pod tabelą. Konsola bez błędów. |
| Scena 1 bez żadnego ruchu gracza | Automat w emulatorze: gracz potwierdza gotowość i potem nic nie robi | 9 z 9 kontroli, lista pod tabelą. Scena dochodzi do planszy sama w 205 s. |
| Parametr `?skip=` | Automat w emulatorze, sześć adresów | 6 z 6: `S1-2`, `S1-3`, `S1-4`, `S1-5`, nieznany etap `S9-9` (scena zaczyna od S1-1) i `s1-3` małymi literami. Żuraw i ładunek mają stan opisany w D-41. |
| Scena testowa: komunikat „Zanim zaczniesz” i dźwignia przy dłoni | Automat w emulatorze: gracz siedzący, który pokazuje miejsce dłonią, i gracz stojący, który nie naciska spustu | 7 z 7 kontroli, lista pod tabelą. |
| Wybór częstotliwości odświeżania (D-40) | Konsola i wiersz do raportu w tych samych przebiegach | Po 25 s sceny sesja schodzi z 90 na 80 Hz, po 45 s na 72 Hz. Wiersz do raportu podaje wtedy „80 Hz (obniżone z 90 Hz)” albo „72 Hz (obniżone z 90 Hz)”. W emulatorze to oczekiwane, bo rysuje on ok. 20 kl./s. |
| Przerwy między zdaniami (D-38) | Skrypt na 19 nagraniach mowy | 19 z 19. W 18 kwestiach znaleziony koniec każdego zdania; N2-01 gra bez zmiany. Każde cięcie wypada w ciszy trwającej od 0,24 do 0,82 s. Odcinki pokrywają nagranie bez dziur i bez powtórzeń. Przykład L1-01 (11,68 s): odcinki od 0,00 s, 5,00 s i 9,38 s. |
| Zbudowana strona w podkatalogu, okno 1280 × 670 | Automat w przeglądarce bez gogli | 35 z 35 kontroli, lista pod tabelą. |
| Wywołania rysowania i trójkąty | Tryb diagnostyczny w emulatorze, wartości dla obu oczu razem | Scena 1: do 56 wywołań i ok. 58 tys. trójkątów w klatce. Scena testowa: do 50 wywołań i ok. 22 tys. trójkątów. Wymóg: mniej niż 100 wywołań. |
| Zdarzenie `reset` po wyśrodkowaniu widoku | Dokumentacja: specyfikacja WebXR (W3C) i MDN; wyszukiwanie w dokumentacji Mety | Zdarzenie jest w specyfikacji i w MDN. W dokumentacji Mety nie znalazłem potwierdzenia, że przeglądarka gogli zgłasza je po przytrzymaniu przycisku Meta. Dlatego aplikacja wykrywa także sam skok położenia głowy (D-37). |
| Neutralność nazw | Wyszukiwanie w treści plików, nazwach plików i komunikatach commitów | Bez wystąpień. |

Scena 1 z dźwigniami, kontrole:

1. Scena zaczyna w etapie S1-1.
2. Sekcja stoi na placu, a wolny hak wisi 12 m nad ziemią.
3. Po użyciu trzech dźwigni scena przechodzi do S1-2.
4. W S1-2 żuraw jest znowu nad placem (−60°, wysięg 28 m), a sekcja wisi 6 m nad ziemią.
5. Scena przechodzi do S1-3 w połowie drogi; pierwszy odczyt po zmianie etapu pokazuje obrót 5°.
6. Sekcja daje się odłożyć na podpory: obrót 59°, wysięg 31,0 m, czyli 1,1 m od środka podpór przy tolerancji 1,5 m.
7. S1-3 kończy się po odłożeniu i po kwestiach lektora.
8. S1-4 kończy się po kwestii L1-07.
9. „Jeszcze raz” zaczyna scenę od S1-1, bez komunikatu gotowości i z tym samym ustawieniem pulpitów.

Scena 1 bez ruchu gracza, kontrole:

1. Scena zaczyna w etapie S1-1.
2. S1-1 kończy się po 40 s (zmierzone 39,0 s).
3. S1-2 kończy się po 60 s (zmierzone 60,9 s).
4. S1-3 zaczyna z ładunkiem tam, gdzie zostawił go gracz, czyli nad placem.
5. S1-3 kończy się po 75 s z pomocą sceny (zmierzone 76,3 s razem z wygaszeniem).
6. Scena sama położyła sekcję na podporach (obrót 60°, wysięg 30,0 m).
7. S1-4 kończy się po kwestii L1-07 (20,4 s).
8. „Dalej” bez sceny 2 wraca na ekran startowy.
9. Ramka „Do raportu z testu” ma wpis sceny 1 z etapem S1-5.

Na zrzutach ekranu z tego przebiegu obejrzane: napisy kwestii L1-01, a po niej tablica „Wypróbuj trzy dźwignie”; podpowiedź „OBRÓT w prawo” i pulsująca dźwignia w 18. sekundzie etapu S1-2; powtórka kwestii L1-02 w 33. sekundzie; napisy L1-03 i L1-04; podpowiedź w etapie S1-3 i powtórka kwestii L1-05; sekcja na podporach z zielonym znacznikiem; plansza końcowa z wierszem „Pomiar sceny”.

Scena testowa, kontrole:

1. Wybrana jest scena testowa.
2. Przed sceną stoi komunikat gotowości, a scena jeszcze nie biegnie.
3. Po naciśnięciu spustu gałka stoi tam, gdzie była prawa dłoń: 0,31 m w prawo, 0,32 m przed głową, 0,78 m nad podłogą.
4. Przycisk sceny wraca na ekran startowy.
5. Ramka „Do raportu z testu” ma wpis sceny testowej.
6. Bez naciśnięcia spustu scena zaczyna się sama (32,1 s od kliknięcia „Wejdź do VR”).
7. Bez pokazania dłonią gałka stoi w miejscu domyślnym: 0,30 m w prawo, 0,27 m przed głową, 1,23 m nad podłogą przy oczach na wysokości 1,68 m.

Zbudowana strona, kontrole: komunikat o braku VR; oznaczenie wersji i tytuł; trzy karty scen; scena 1 zaznaczona domyślnie, z dopiskiem „wersja robocza: bez ludzi i dźwięków stoczni”; scena 2 „w budowie” i nieaktywna; scena testowa dostępna; stopka „wydanie v0.3” ze skrótem commita i odnośnikiem trybu diagnostycznego; przycisk „Wejdź do VR” widoczny bez przewijania (dolna krawędź na 587 z 670 pikseli, bez trybu diagnostycznego 580), także z dwoma wpisami w ramce; ramka „Do raportu z testu” najpierw pusta; nakładka diagnostyczna nie zasłania przycisku; podgląd sceny 1 pokazuje etap S1-1 i wiersz kabiny; po scenie ramka ma wpis „Scena 1” z liczbami; wpis zostaje po ponownym otwarciu strony; `?scene=test` zaznacza scenę testową; podgląd sceny testowej pokazuje etap TEST i położenie dźwigni; dwa wpisy, nowszy na górze; `?skip=S1-3` zaznacza scenę 1 i zaczyna ją od etapu S1-3 z sekcją na haku w połowie drogi; `?scene=2` zostawia zaznaczoną scenę 1; bez `?debug=1` nie ma nakładki, przycisku podglądu ani ramki; odnośnik ze stopki włącza tryb diagnostyczny i pokazuje zapisane wpisy; wiersze zapisane przez wydanie v0.2 przechodzą do ramki; żądania tylko do własnego adresu i tylko w podkatalogu aplikacji; konsola bez błędów.

Błąd znaleziony tymi kontrolami i poprawiony przed commitem: spust naciśnięty przy komunikacie „Zanim zaczniesz” mógł od razu chwycić dźwignię, która akurat była przy dłoni, bo scena przyjmowała chwyty, zanim stanęła wokół gracza. Teraz scena czeka (D-35).

Uwaga do zrzutów ekranu: przy patrzeniu w dół emulator rysuje na obrazie biały okrąg. Rysuje go nakładka emulatora, a nie aplikacja: okrąg zostaje po schowaniu płótna aplikacji i nie ma go w zbudowanej stronie.

Czego te kontrole nie mówią i co potwierdzi dopiero test w goglach: czy komunikat „Zanim zaczniesz” jest zrozumiały, czy gałki są przy dłoniach, czy odłożenie sekcji jest wykonalne bez pomocy, czy sygnalistę i strzałki widać z fotela, głośność syreny, odbiór przerw między zdaniami i płynność.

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
| 1 | Otwórz adres aplikacji z dopiskiem `?debug=1`. Przeczytaj stopkę. | Zaznaczona jest karta „Scena 1” z dopiskiem „wersja robocza: kabina i dźwignie”. Stopka: „wydanie v0.2” i siedmioznakowy skrót commita. | Wydanie v0.2. W polu skrótu commita raport ma „k1”, a nie skrót ze stopki. |
| 2 | Wybierz kartę „Scena testowa” i naciśnij „Wejdź do VR”. Sięgnij do żółtej gałki dźwigni po prawej, pchnij ją i puść. | Tablica stoi przed tobą. Do gałki sięgasz bez pochylania się. Znacznik robi się zielony, dźwignia wraca do środka. | „Dźwignia w zasięgu bez pochylania się: za daleko” |
| 3 | Wskaż przycisk „Próba dźwięku i napisów” i naciśnij spust. | Napisy pojawiają się w trzech porcjach, każda razem ze zdaniami, które lektor właśnie mówi. | „Napisy: razem z głosem. Zdążam czytać: TAK, ale mogą być o 0,4s dłuższe przerwy między zadaniami” |
| 4 | Odczekaj 20 s, potem wybierz przycisk „Wróć do ekranu startowego”. Z nakładki w prawym górnym rogu strony przepisz wiersz „wynik · test”. | Wiersz podaje średnią liczbę klatek, 1% najgorszych, częstotliwość odświeżania i wywołania rysowania. Średnio co najmniej 72 kl./s. | „BRAK”. Bez liczb. |
| 5 | Usiądź prosto. Wybierz kartę „Scena 1” i naciśnij „Wejdź do VR”. Przez sekundę nie ruszaj głową. | Siedzisz w kabinie żurawia wysoko nad stocznią. Podłoga jest pod stopami, wokół ramy okien, po bokach dwa pulpity z żółtymi gałkami w zasięgu dłoni. Horyzont stoi nieruchomo. W dole przed tobą plac z czerwoną sekcją kadłuba pod hakiem. | „Siedzę w kabinie, podłoga pod stopami, horyzont nieruchomy: NIE. Dźwignie przy dłoniach: za daleko. Użyłem przycisku Meta: TAK” |
| 6 | Przeczytaj tablicę „Wypróbuj trzy dźwignie” na dolnej ramie okna przed tobą i tabliczki przy dźwigniach. Wypróbuj po kolei OBRÓT, WYSIĘG i HAK. | Gałka jaśnieje przy dłoni. Licznik na tablicy dochodzi do „Sprawdzone: 3 z 3”. Bez pomocy wiesz, co robi każda dźwignia. Przy ruchu słychać cichy szum silnika. | „Chwyt bez pomocy: TAK. Tablica i tabliczki czytelne: TAK”. Pola o tym, co robi każda dźwignia, zostały puste. |
| 7 | Trzymaj OBRÓT w prawo, aż pod hakiem zobaczysz pochylnię z kadłubem i puste podpory. Wróć w lewo i jeszcze raz w prawo, razem ok. minuty. | Otoczenie przesuwa się powoli i płynnie, kabina stoi w miejscu. W połowie drogi na wprost widać drogę do bramy. Po puszczeniu dźwigni żuraw staje w ciągu sekundy. Nudności 0 albo 1 w skali 0–3. | „Obrót płynny, kabina nieruchoma: TAK. Nudności 0–3: 0. Prędkość obrotu: dobrze” |
| 8 | Zostań nad pochylnią i rozejrzyj się: w lewo, w stronę bramy, i w górę przez okno w dachu. Potem obróć się z krzesłem i wróć. | Nic nie miga i nie znika. W dachu widać żółty wysięgnik i liny. Pulpity zostają z przodu kabiny. | „Coś miga albo znika: NIE. Brama widoczna: brak informacji. Nieruchome pulpity przy obrocie z krzesłem: brak informacji” |
| 9 | Przytrzymaj B albo Y przez sekundę i wybierz „Wróć do ekranu startowego”. Przepisz wiersz „wynik · scena1”. | Wiersz podaje klatki, częstotliwość, wywołania rysowania i „kabina: oczy … m nad ziemią” z wartością między 30 a 35. | „Brak informacji”. Bez liczb. |
| 10 | Oceń samopoczucie w skali 0–3. | 0 albo 1. | „3 - dobre” |

Jeśli po wejściu do sceny 1 dźwignie nie są przy dłoniach, usiądź prosto i przytrzymaj przycisk Meta na prawym kontrolerze: gogle wyśrodkują widok, a kabina ustawi się na nowo.

W tym wydaniu sekcja kadłuba leży na placu i nie daje się podnieść. Lektor i dźwięki stoczni wejdą w następnych cyklach.

**Raport studenta z 25 grudnia 2026 r., godz. 19.45**, wydanie v0.2:

- Czas studenta zużyty do tej pory: „20 minut”, czyli 0:20. Zapis „0:5” z raportu K0 czytam więc jako 5 minut. Limity z protokołu: K0 do 0:45, K1 do 1:45.
- Komunikaty błędów: brak. Inne uwagi: brak.
- Wdrożony był commit `e6b7211`; to jedyne wdrożenie wydania v0.2.
- Samopoczucie „3 - dobre”: lista testu nie mówiła, który koniec skali jest dobry. Nudności przy obrocie student ocenił na 0, a przy samopoczuciu dopisał „dobre”, więc czytam tę odpowiedź jako brak dolegliwości. Następny test pyta o nudności i podaje, że 0 to brak, a 3 to silne.

**Wynik K0: nadal niepotwierdzony, bez tagu `k0`.** Raport nie podaje liczby klatek ze sceny testowej (krok 4: „BRAK”). Pozostałe warunki K0 są potwierdzone od testu z 24 grudnia. Liczby zbiera następny test, z ramki „Do raportu z testu” (D-39).

Ocena zadań pierwszej części K1:

| Zadanie | Co mówi raport | Stan |
| --- | --- | --- |
| T11, kabina i wysokość oczu | Krok 5: NIE. Krok 9: bez liczb. | Niezaliczone. Poprawki D-35 i D-37, ponowny test w drugiej części K1. |
| T12, otoczenie | Nic nie miga i nie znika. Pytanie o bramę bez odpowiedzi. | Potwierdzone w części. Brama wraca w teście K2, przy pochodzie. |
| T13, obrót żurawia | Płynny, kabina nieruchoma, nudności 0, prędkość dobra. | Zaliczone. |
| T14, dźwignie | Chwyt bez pomocy: TAK. Tabliczki czytelne: TAK. Dźwignie za daleko. Co robi każda dźwignia: pola puste. | Niezaliczone w całości. Poprawki D-35 i D-36, ponowny test w drugiej części K1. |
| T08, liczby ze sceny testowej | Brak. | Do ponownego testu. Poprawka D-39. |

Co poprawiłem po tym raporcie:

| Uwaga | Poprawka | Decyzja |
| --- | --- | --- |
| Dźwignia próbna i dźwignie w kabinie za daleko | Przed sceną gracz trzyma kontrolery tam, gdzie chce mieć dźwignie, i naciska spust; dźwignie stają w tym miejscu. Położenie domyślne jest o 7 cm bliżej. Dłoń chwyta gałkę z 16 cm, a wychylenie liczy się od miejsca chwytu. | D-35, D-36 |
| Krok 5: NIE, użyty przycisk Meta | Scena staje wokół gracza dopiero wtedy, gdy ten potwierdzi spustem, że siedzi. Wyśrodkowanie widoku przyciskiem Meta ustawia scenę na nowo także wtedy, gdy przeglądarka tego nie zgłosi. | D-35, D-37 |
| Przerwy dłuższe o 0,4 s | Po każdym zdaniu lektora jest 0,4 s ciszy więcej. Pliki nagrań zostają bez zmian. | D-38 |
| Brak liczb w krokach 4 i 9 | Ramka „Do raportu z testu” pod przyciskiem „Wejdź do VR”, tablica „Pomiar do raportu” w scenie testowej, wiersz pomiaru na planszy końcowej. | D-39 |
| Wybór częstotliwości z D-06 nie ma na czym się oprzeć | Aplikacja sama mierzy płynność w scenie. Zaczyna od 90 Hz i schodzi na 80, a potem na 72 Hz, gdy spóźnia się więcej niż co ósma klatka. Próg z D-06 był za ostry i jest poprawiony. | D-40 |
| Puste pola „co robi każda dźwignia” | Bez zmiany w dźwigniach. Pytanie wraca w teście drugiej części K1, po przeniesieniu ładunku. | D-29 |
| Brama i pulpity przy obrocie z krzesłem: brak informacji | Bez zmiany. Oba pytania wracają w teście K2. | D-27, D-31 |

Pytania do studenta po tym raporcie, zadane w odpowiedzi z cyklu 3:

1. Czy „przerwy między zadaniami” to przerwy między zdaniami lektora i czy wolno je wydłużać przy odtwarzaniu, skoro nagrania są wspólne dla obu wersji?
2. Co dokładnie było nie tak w kroku 5: kabina, podłoga czy horyzont?

### K1, część druga: komunikat gotowości, dźwignie przy dłoniach, ładunek, pomoc, sygnalista, liczby (T10, T15–T18, ponownie T08, T11, T14)

Test do 10 minut, wydanie v0.3. Adres aplikacji z dopiskiem `?debug=1`. Ten sam tryb włącza odnośnik „włącz tryb diagnostyczny” w stopce strony.

| Nr | Krok w goglach | Oczekiwany wynik | Wynik |
| --- | --- | --- | --- |
| 1 | Otwórz adres aplikacji z dopiskiem `?debug=1`. Przeczytaj stopkę. Jeśli w ramce „Do raportu z testu” pod przyciskiem „Wejdź do VR” są wiersze zaczynające się od „wynik ·”, przepisz z nich liczby. | Stopka: „wydanie v0.3” i siedmioznakowy skrót commita. Pod przyciskiem jest ramka „Do raportu z testu”. Wiersze „wynik · test” i „wynik · scena1” to liczby z poprzedniego testu, o ile gogle je zachowały. | czeka na raport |
| 2 | Wybierz kartę „Scena testowa” i naciśnij „Wejdź do VR”. Przeczytaj tablicę „Zanim zaczniesz”. Trzymaj prawy kontroler tam, gdzie chcesz mieć dźwignię, i naciśnij spust. Potem chwyć żółtą gałkę i pchnij ją od siebie. | Tablica „Zanim zaczniesz” jest czytelna i stoi przed tobą. Po naciśnięciu spustu obraz się rozjaśnia, a gałka jest przy prawej dłoni. Sięgasz do niej bez pochylania się. Znacznik robi się zielony. | czeka na raport |
| 3 | Wskaż przycisk „Próba dźwięku i napisów” i naciśnij spust. | Lektor robi po każdym zdaniu wyraźną przerwę, a napisy zmieniają się razem z głosem. Oceń przerwy: za krótkie, dobre albo za długie. | czeka na raport |
| 4 | Zostań w scenie co najmniej 30 s. Spójrz na tablicę „Pomiar do raportu” po prawej stronie tablicy głównej. Potem wybierz przycisk „Wróć do ekranu startowego” i przepisz pierwszy wiersz z ramki „Do raportu z testu”. | Wiersz ma postać „Scena testowa: średnio … kl./s · 1% najgorszych … · … Hz”. Średnio co najmniej 72 kl./s. | czeka na raport |
| 5 | Usiądź na krześle. Wybierz kartę „Scena 1” i naciśnij „Wejdź do VR”. Przy tablicy „Zanim zaczniesz” usiądź prosto, trzymaj oba kontrolery tam, gdzie chcesz mieć dźwignie, i naciśnij spust. | Siedzisz w kabinie żurawia wysoko nad stocznią. Podłoga kabiny jest na wysokości prawdziwej podłogi, horyzont stoi nieruchomo, a żółte gałki OBRÓT i WYSIĘG są przy dłoniach. Odpowiedz osobno: kabina, podłoga, gałki (dobrze, za daleko, za blisko, za nisko albo za wysoko). | czeka na raport |
| 6 | Posłuchaj lektora. Potem wypróbuj po kolei OBRÓT, WYSIĘG i HAK. | Napisy stoją na progu okna przed tobą. Po lektorze jest tam tablica „Wypróbuj trzy dźwignie” z licznikiem do „Sprawdzone: 3 z 3”. Potem obraz na chwilę ciemnieje i sekcja kadłuba wisi na haku. Na placu, za sekcją, stoi sygnalista z pomarańczowymi tarczami, a obok niego żółte strzałki pokazują w prawo. | czeka na raport |
| 7 | Przez 20 s nie ruszaj dźwigni. | Po kilkunastu sekundach na progu okna pojawia się tablica „OBRÓT w prawo”, a gałka OBRÓT pulsuje światłem. | czeka na raport |
| 8 | Trzymaj OBRÓT w prawo. | W połowie drogi, gdy brama jest na wprost, obraz na chwilę ciemnieje. Lektor mówi dalej, a z oddali słychać syrenę. Oceń syrenę: za cicha, dobra albo za głośna. | czeka na raport |
| 9 | Ustaw sekcję nad żółtą ramą na pochylni: OBRÓT, w razie potrzeby WYSIĘG od siebie. Potem HAK w dół, aż sekcja siądzie, i puść dźwignie. | Dwa tony, krótka wibracja, rama robi się zielona, na progu okna stoi „Sekcja leży na podporach.” Po wypowiedziach lektora pojawia się plansza końcowa. Jeśli nie zdążysz w 75 s, scena kładzie sekcję sama. | czeka na raport |
| 10 | Na planszy wybierz „Dalej”. Z ramki „Do raportu z testu” przepisz pierwszy wiersz i, z drobnego wiersza pod nim, wartość „oczy … m nad podłogą”. Oceń nudności w skali 0–3, gdzie 0 to brak, a 3 to silne. | Wiersz ma postać „Scena 1: średnio … kl./s · 1% najgorszych … · … Hz”. Średnio co najmniej 72 kl./s. Nudności 0 albo 1. | czeka na raport |

W tym wydaniu nie ma jeszcze ludzi ani odgłosów stoczni, choć lektor mówi o pochodzie. Wejdą w następnym cyklu. Obraz ciemnieje na chwilę przy każdej zmianie etapu; tak ma być.

### K2: lista „Test odbioru sceny 1” z `03_SCENY.md`

| Punkt listy | Wynik |
| --- | --- |
| Po wejściu siedzę w kabinie, podłoga jest pod stopami, horyzont stoi nieruchomo. | test z 25 grudnia 2026 r.: NIE. Poprawione (D-35, D-37), ponowny test w drugiej części K1. |
| Rozumiem bez pomocy, jak chwycić dźwignie i co robi każda z nich. | chwyt bez pomocy: TAK (25 grudnia 2026 r.). Co robi każda dźwignia: bez odpowiedzi, pytanie wraca w drugiej części K1. |
| Ładunek daje się przenieść i odłożyć. Gdy mi nie wychodzi, scena pomaga i idzie dalej. | zrobione w wydaniu v0.3, do testu w drugiej części K1 |
| Słyszę, jak cichną odgłosy pracy, a potem syrenę z oddali. | syrena jest w wydaniu v0.3; odgłosy pracy w budowie |
| Widzę pochód idący w stronę bramy. | scena w budowie |
| Lektor i plansza zgadzają się co do słowa z tym dokumentem. Wszystko ma napisy. | lektor, napisy i plansza są w wydaniu v0.3; dane zgodne według kontroli automatycznej; do testu K2 |
| Przez całą scenę nie mam nudności i obraz nie szarpie. | obrót żurawia: nudności 0 (25 grudnia 2026 r.); cała scena do testu K2 |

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
| Każde zdanie lektora i każda plansza zgadzają się co do słowa z `03_SCENY.md`. | dane zgodne (kontrola automatyczna); scena 1 na ekranie od wydania v0.3, scena 2 od K4 |
| Plik `docs/FAKTY_UZYTE.md` przypisuje każdy tekst historyczny w aplikacji do identyfikatora faktu. | spełnione dla tekstów w danych aplikacji |
| Średnio co najmniej 72 klatki na sekundę w obu scenach na Quest 3. | sceny w budowie |
| W aplikacji, repozytorium i komunikatach commitów nie pada nazwa asystenta AI, który buduje tę wersję, ani jego producenta. | patrz kontrola neutralności; nazwę repozytorium zespół zmienił 24 grudnia 2026 r. (Z-01) |
| Repozytorium ma strukturę z `04_WYMAGANIA_TECHNICZNE.md` i komplet plików w `docs/`. | struktura zgodna; `docs/PRZENOSZENIE.md` powstanie przy K5 |
| Wersja do oceny jest oznaczona tagiem `v-ocena`. | przy K5 |
