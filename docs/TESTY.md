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

### Wdrożona strona po cyklu 3, 25 grudnia 2026 r., ok. 21.55

| Kontrola | Jak | Wynik |
| --- | --- | --- |
| Pliki pod adresem aplikacji a lokalne budowanie commita `b35baaa` | Pobranie każdego pliku i porównanie bajt po bajcie | 47 z 47 plików aplikacji identycznych. |
| Wdrożona strona w przeglądarce na komputerze, okno 1280 × 670 | Automat: 35 kontroli z listy „Zbudowana strona” wyżej | 35 z 35. Stopka pokazuje „wydanie v0.3” i `b35baaa`. |

Ten wpis dopisałem w cyklu 4. Wdrożoną stronę sprawdzam po pushu, a każdy następny commit zmieniłby skrót, który student ma przepisać z ekranu. Dlatego wynik takiej kontroli trafia do repozytorium dopiero z następnym cyklem.

### Po teście drugiej części K1, przed testem pierwszej części K2, 26 grudnia 2026 r.

Stan kodu: commit `588b8e9`, wydanie v0.4. Przebiegi w emulatorze zrobiłem na kodzie commita `b4d1a03`. Commit `588b8e9` usuwa tylko z silnika dźwięku funkcję, której nic już nie wywoływało; po nim powtórzyłem budowanie, kontrolę zbudowanej strony i scenę 1 z dźwigniami. Emulator gogli rysuje obraz programowo, 15–27 kl./s, więc liczby klatek z tych przebiegów pomijam. Z tego samego powodu aplikacja schodzi w emulatorze na 80 Hz, potem na 72 Hz, a na końcu obniża rozdzielczość na brzegach obrazu (D-40, D-47).

| Kontrola | Jak | Wynik |
| --- | --- | --- |
| Teksty aplikacji a `03_SCENY.md`, znak po znaku | `npm run sprawdz` w ramach `npm run build` | ZGODNE, porównano 4703 znaki. 7 i 12 kwestii, 19 nagrań mowy, 34 teksty scen w rejestrze faktów. Teksty scen nie zmieniły się w tym cyklu. |
| Budowanie | `npm run build` | Bez błędów. Folder `dist/` ma 6,1 MB przy limicie 80 MB, 50 plików. Pięć commitów kodu tego cyklu (`b9a6376`, `1c6b934`, `b16d7fc`, `b4d1a03`, `588b8e9`) zbudowanych osobno, każdy bez błędów. |
| Formatowanie kodu | `npx prettier --check .` | Wszystkie pliki zgodne, także w każdym z pięciu commitów osobno. |
| Ekran startowy i liczby do raportu bez dopisków w adresie | Automat w emulatorze, adres bez `?debug=1` | 5 z 5, lista pod tabelą. |
| Scena testowa | Automat w emulatorze: gracz siedzący, który pokazuje miejsce dłonią, i gracz stojący, który nie naciska spustu | 7 z 7, te same kontrole co 25 grudnia. |
| Scena 1 z dźwigniami, od wejścia do „Jeszcze raz” | Automat w emulatorze, który steruje głową i kontrolerami | 12 z 12, lista pod tabelą. Powtórzone po ostatnim commicie kodu: 12 z 12. Konsola bez błędów. |
| Scena 1 bez żadnego ruchu gracza | Automat w emulatorze: gracz potwierdza gotowość i potem nic nie robi | 11 z 11, lista pod tabelą. Scena dochodzi do planszy sama w 230 s. |
| Parametr `?skip=` | Automat w emulatorze, sześć adresów | 6 z 6, liczby pod tabelą. |
| Zbudowana strona w podkatalogu, okno 1280 × 670 | Automat w przeglądarce bez gogli | 40 z 40, lista pod tabelą. Powtórzone po ostatnim commicie kodu: 40 z 40. |
| Wywołania rysowania i trójkąty | Tryb diagnostyczny w emulatorze, wartości dla obu oczu razem | Scena 1: do 58 wywołań i do 259 tys. trójkątów w klatce, w etapie S1-5, z panelem diagnostycznym. Scena testowa: do 48 wywołań i ok. 22 tys. trójkątów. Wymóg: mniej niż 100 wywołań. |
| Głośność nagrań mowy | Pomiar 19 plików: głośność zintegrowana według zalecenia EBU R 128 | Od −19,4 do −18,4 LUFS, czyli rozrzut 1 dB. Aplikacja odtwarza wszystkie kwestie z tym samym wzmocnieniem, więc mowa jest wyrównana bez osobnej korekty. |
| Głośność tła wobec mowy | Pomiar w emulatorze, osobno na szynie mowy i na szynie tła silnika dźwięku, średnie w oknach po 2 s, w dB względem pełnej skali | Mowa lektora: od −17 do −24 dB. Odgłosy pracy: ok. −28 dB. Syrena: ok. −19,5 dB. Głos z głośników: ok. −30 dB. Pochód: ok. −30,5 dB. Gdy mówi lektor, tło jest ściszane o 5 dB. Tło jest więc cichsze od lektora, a syrena nie jest głośniejsza od najgłośniejszych zdań lektora. |
| Wyciszenie odgłosów pracy w etapie S1-3 | Ten sam pomiar, start od etapu S1-3 | W ciągu 8 s pomiaru poziom tła spada z ok. −30 dB do ok. −48 dB. Syrena odzywa się w tej ciszy. Po kwestiach lektora słychać cichy głos z głośników, ok. −30 dB. |
| Trasy ludzi i pas strzałek | Mapa terenu z góry, rysowana z danych układu i danych ludzi | Pas strzałek nie przecina sekcji, stosów ani buforów torów. Drogi ludzi do grup i do pochodu omijają sekcje i stosy; wyjątek jest opisany w D-54. |
| Migotanie boków kabiny: inne możliwe przyczyny | Przegląd brył kabiny i ustawień kamery | Ściany kabiny nie mają nakładających się płaszczyzn. Kopuła nieba i słońce leżą przed daleką płaszczyzną kamery. W oknach nie ma przezroczystych brył. Zostaje przyczyna opisana w D-47. |
| Rozdzielczość na brzegach obrazu w dokumentacji Mety | Strona „WebXR Fixed Foveated Rendering”, odczyt 26 grudnia 2026 r. | Poziom wolno zmieniać w trakcie sesji. Obniżenie bywa widoczne w scenach o dużym kontraście. Adres strony jest w D-47. |
| Neutralność nazw | Wyszukiwanie w treści plików, nazwach plików i komunikatach commitów | Bez wystąpień. Nazwy generatorów zasobów są tylko w `docs/pakiet/`, `docs/ZASOBY.md` i `docs/ref/POCHODZENIE.md`. |

Ekran startowy i liczby do raportu bez dopisków w adresie, kontrole:

1. Ramka „Do raportu z testu” jest widoczna. Jej pierwszy wiersz to „wydanie v0.4” i skrót commita, a pod nim stoi „Liczby pojawią się tutaj po wyjściu ze sceny.”
2. Nie ma nakładki diagnostycznej.
3. Wyjście ze sceny testowej wraca na ekran startowy.
4. Ramka ma wiersz „Scena testowa: średnio … kl./s · 1% najgorszych … · 90 Hz”.
5. Drobny wiersz pod nim podaje wydanie, skrót commita i „brzegi obrazu: pełna rozdzielczość”.

Na zrzutach ekranu z tego przebiegu obejrzane: tablica „Pomiar do raportu” w scenie testowej i wiersz „Pomiar sceny” na planszy końcowej są widoczne bez `?debug=1`.

Scena 1 z dźwigniami, kontrole:

1. Scena zaczyna w etapie S1-1.
2. Sekcja stoi na placu, a wolny hak wisi 12 m nad ziemią.
3. Po użyciu trzech dźwigni scena przechodzi do S1-2.
4. W S1-2 żuraw jest znowu nad placem (−60°, wysięg 28 m), a sekcja wisi 6 m nad ziemią.
5. W S1-2 przy pracy jest 39 ludzi i nikt nie idzie w pochodzie.
6. Scena przechodzi do S1-3 w połowie drogi; pierwszy odczyt po zmianie etapu pokazuje obrót 5°.
7. Sekcja daje się odłożyć na podpory: obrót 60°, wysięg 30,1 m, czyli 0,1 m od środka podpór.
8. W S1-3 na terenie jest 61 ludzi: 39 z miejsc pracy i 22, którzy doszli z hal. Nikt jeszcze nie idzie w pochodzie.
9. S1-3 kończy się po odłożeniu i po kwestiach lektora.
10. W S1-4 żuraw stoi zwrócony 10° w prawo od bramy, a w pochodzie idzie 277 postaci.
11. S1-4 kończy się po kwestii L1-07.
12. „Jeszcze raz” zaczyna scenę od S1-1, z 39 ludźmi przy pracy.

Ten przebieg zrobiłem trzy razy. Za pierwszym razem automat puścił dźwignię WYSIĘG przy 31,6 m, czyli 1,6 m za środkiem podpór przy tolerancji 1,5 m. Scena nie przyjęła odłożenia i po 75 s położyła sekcję sama, zgodnie z zasadą pomocy. Przyczyna leżała w automacie, który odczytuje położenie raz na sekundę. Dostał korektę położenia i drugi przebieg dał 12 z 12; liczby na liście pochodzą z niego. Trzeci przebieg, po commicie `588b8e9`, też dał 12 z 12, z odłożeniem przy obrocie 61° i wysięgu 30,0 m.

Scena 1 bez ruchu gracza, kontrole:

1. Scena zaczyna w etapie S1-1.
2. S1-1 kończy się po 40 s (zmierzone 39,8 s).
3. S1-2 kończy się po 60 s (zmierzone 61,0 s).
4. S1-3 zaczyna z ładunkiem tam, gdzie zostawił go gracz, czyli nad placem; na terenie jest 39 ludzi.
5. W 50. sekundzie etapu S1-3 na terenie jest 61 ludzi i nikt nie idzie w pochodzie.
6. S1-3 kończy się po 75 s z pomocą sceny (zmierzone 75,3 s).
7. Scena sama położyła sekcję na podporach, a żuraw stoi zwrócony 10° w prawo od bramy (wysięg 36,0 m, hak 30,0 m).
8. W pierwszej sekundzie etapu S1-4 widać 363 postacie, z czego 264 w pochodzie; plac przed bramą jest zapełniony w 16%.
9. S1-4 kończy się po kwestii L1-07 (45,5 s).
10. „Dalej” bez sceny 2 wraca na ekran startowy.
11. Ramka „Do raportu z testu” ma wiersz sceny 1 z etapem S1-5.

Na planszy końcowej tego przebiegu: 520 postaci, z czego 471 w pochodzie, plac zapełniony w 100%, 40 wywołań rysowania i 257 592 trójkąty w klatce bez panelu diagnostycznego w polu widzenia.

Parametr `?skip=`, odczyty dwie sekundy po starcie etapu:

- `S1-2`: sekcja wisi 6 m nad placem, 39 ludzi przy pracy.
- `S1-3`: obrót 0°, wysięg 29,0 m, sekcja wisi; 40 ludzi, czyli pierwsza osoba z hal już wyszła.
- `S1-4`: obrót 10°, wysięg 36,0 m, hak 30,0 m, sekcja na podporach; 365 postaci, 269 w pochodzie, plac w 19%.
- `S1-5`: to samo położenie żurawia; 511 postaci, 465 w pochodzie, plac w 100%.
- `S9-9` (nieznany etap): scena zaczyna od S1-1.
- `s1-3` małymi literami: scena zaczyna od S1-3.

Na zrzutach ekranu z tych przebiegów obejrzane: ludzie przy sekcjach na placu i przy kadłubie; sygnalista po lewej stronie wiszącej sekcji i rząd strzałek wychodzący w prawo; grupy na skrzyżowaniu dróg w połowie obrotu; zielony znak „✓” nad sekcją, zielona rama i zielony napis „Sekcja leży na podporach.”; pochód na drodze do bramy w oknie dolnym i przednim, z tłumem na placu w oddali; plansza końcowa na wysokości oczu, z przyciskami pod nią.

Zbudowana strona, kontrole: komunikat o braku VR; oznaczenie wersji i tytuł; trzy karty scen; scena 1 zaznaczona domyślnie, z dopiskiem „wersja robocza: wygląd i dźwięk w dopracowaniu”; scena 2 „w budowie” i nieaktywna; scena testowa dostępna; stopka „wydanie v0.4” ze skrótem commita i odnośnikiem trybu diagnostycznego; przycisk „Wejdź do VR” widoczny bez przewijania, także z dwoma wierszami w ramce i bez trybu diagnostycznego; ramka „Do raportu z testu” z wierszem wydania, najpierw bez liczb; nakładka diagnostyczna nie zasłania przycisku; podgląd sceny 1 pokazuje etap S1-1, wiersz kabiny z oczami 30–35 m nad ziemią, ludzi przy pracy, mniej niż 100 wywołań rysowania i brak błędów; po scenie ramka ma wiersz „Scena 1” z liczbami i z informacją o brzegach obrazu; wiersz zostaje po ponownym otwarciu strony; `?scene=test` zaznacza scenę testową; podgląd sceny testowej pokazuje etap TEST i położenie dźwigni; dwa wiersze, nowszy na górze; `?skip=S1-3` zaznacza scenę 1 i zaczyna ją od etapu S1-3 z sekcją na haku w połowie drogi; `?skip=S1-4` pokazuje pochód i żuraw zwrócony w stronę bramy, z mniej niż 100 wywołaniami rysowania; `?scene=2` zostawia zaznaczoną scenę 1; bez `?debug=1` nie ma nakładki ani przycisku podglądu, a ramka jest widoczna z wierszem wydania i zapisanymi liczbami; odnośnik ze stopki włącza tryb diagnostyczny; wiersze zapisane przez wydanie v0.2 przechodzą do ramki; żądania tylko do własnego adresu i tylko w podkatalogu aplikacji; konsola bez błędów.

Błąd znaleziony tymi kontrolami i poprawiony przed commitem: przy starcie od etapu S1-5 plansza końcowa brała wysokość oczu sprzed ustawienia sceny wokół gracza (D-52).

Czego te kontrole nie mówią i co potwierdzi dopiero test w goglach: liczba klatek z pełną rozdzielczością brzegów i z ludźmi; chód postaci liczony przez kartę graficzną w trybie rysowania obu oczu naraz, którego emulator nie używa; czy boki kabiny przestały migać; czy rząd strzałek i sygnalista są zrozumiałe; czy mgnienie w połowie drogi jeszcze przeszkadza; czy potwierdzenie odłożenia jest zauważalne; wysokość planszy końcowej; czy słychać, że odgłosy pracy cichną, i czy słychać głos z głośników.

### Wdrożona strona po cyklu 4, 26 grudnia 2026 r., ok. 14.15

| Kontrola | Jak | Wynik |
| --- | --- | --- |
| Zadanie „Budowanie i wdrożenie” dla commita `be1e799` | Odczyt stanu zadania | Zakończone powodzeniem o 14.11. |
| Pliki pod adresem aplikacji a lokalne budowanie commita `be1e799` | Pobranie każdego pliku i porównanie bajt po bajcie | 47 z 47 plików aplikacji identycznych. |
| Wdrożona strona w przeglądarce na komputerze, okno 1280 × 670 | Automat: 40 kontroli z listy „Zbudowana strona” wyżej | 40 z 40. Ramka „Do raportu z testu” pokazuje „wydanie v0.4” i `be1e799`. |

Ten wpis dopisałem w cyklu 5, z tego samego powodu co poprzedni wpis o wdrożonej stronie.

### Po teście pierwszej części K2, przed testem pierwszej części K3, 28 grudnia 2026 r.

Stan kodu: commit `dab8a14`, wydanie v0.5. Przebiegi w emulatorze i kontrolę zbudowanej strony zrobiłem na tym samym kodzie tuż przed podziałem na commity; potem każdy z czterech commitów kodu zbudowałem osobno. Emulator gogli rysuje obraz programowo, 12–25 kl./s, więc liczby klatek z tych przebiegów pomijam. Z tego samego powodu aplikacja schodzi w emulatorze na 80 Hz, potem na 72 Hz, a na końcu obniża rozdzielczość na brzegach obrazu (D-40, D-47).

| Kontrola | Jak | Wynik |
| --- | --- | --- |
| Teksty aplikacji a `03_SCENY.md`, znak po znaku | `npm run sprawdz` w ramach `npm run build` | ZGODNE, porównano 4703 znaki. Teksty scen nie zmieniły się w tym cyklu. |
| Budowanie | `npm run build` | Bez błędów. Folder `dist/` ma 6,1 MB przy limicie 80 MB, 50 plików. Cztery commity kodu tego cyklu (`322d5b7`, `db92b64`, `5d2ff67`, `dab8a14`) zbudowane osobno, każdy w czystej kopii, bez błędów. |
| Formatowanie kodu | `npx prettier --check .` | Wszystkie pliki zgodne, także w każdym z czterech commitów osobno. |
| Zbudowana strona w podkatalogu, okno 1280 × 670 | Automat w przeglądarce bez gogli | 48 z 48, lista pod tabelą. |
| Ekran startowy z nakładką diagnostyczną | Automat: okna 1280 × 670, 1280 × 600 i 1024 × 600, adres z `?debug=1` | Nakładka nie zasłania przycisku „Wejdź do VR”, przycisku podglądu ani ramki „Do raportu z testu”. |
| Scena testowa | Automat w emulatorze: 33 s w scenie, wyjście przyciskiem | 3 z 3: wyjście wraca na ekran startowy; strona stoi przewinięta do góry; tabela ma wiersz „Scena testowa” z liczbami i z wydaniem v0.5. Na zrzutach wiersz „Do raportu: średnio … kl./s · 1% najgorszych … · … Hz” stoi pod tablicą główną, a napisy próby mowy pod nim. |
| Scena 1 z dźwigniami, od wejścia do planszy, potem „Dalej” i powrót ze sceny 2 | Automat w emulatorze, który steruje głową i kontrolerami | 13 z 14, lista pod tabelą. Czternasty warunek zawiódł z winy automatu, nie aplikacji; opis pod listą. Konsola bez błędów. |
| Zmiana etapu S1-2 → S1-3 | Seria zrzutów ekranu w połowie drogi, w osobnym przebiegu | Średnia jasność obrazu w skali 0–255: 125 przed zmianą, 68 i 65 w najciemniejszych klatkach, 119 i 125 po niej. Kabina, dźwignie i tabliczki są na wszystkich zrzutach jednakowo jasne; zarys ładunku i strzałek widać także w najciemniejszej klatce. |
| Scena 1 bez żadnego ruchu gracza, potem „Dalej” i przerwanie sceny 2 | Automat w emulatorze: gracz potwierdza gotowość i potem nic nie robi | 13 z 13, lista pod tabelą. |
| Parametr `?skip=` | Automat w emulatorze, sześć adresów | 6 z 6, te same odczyty co 26 grudnia. |
| Scena 2, gracz stojący | Automat w emulatorze, oczy 1,65 m nad podłogą, jedenaście kierunków patrzenia | Bez błędów JavaScript. Wiersz diagnostyczny: „przed bramą 290 postaci, za bramą 20, najbliższa 2,2 m od gracza”. Tablica „Zanim zaczniesz” pokazuje trzy kroki sceny 2. Pulpit czytelny, wiersz „Do raportu:” i liczby w osobnych wierszach. |
| Scena 2, gracz siedzący | Automat w emulatorze, oczy 1,15 m nad podłogą | Bez błędów JavaScript. Wiersz diagnostyczny: „oczy 1,6 m nad ziemią sceny (ziemia 0,4 m poniżej podłogi)”. Gracz patrzy z wysokości stojącego człowieka. |
| Scena 2 w podglądzie bez gogli | Automat w przeglądarce, okno 1280 × 670 | Bez błędów. Nakładka diagnostyczna stoi w prawym dolnym rogu, przycisk „Zamknij podgląd” w lewym dolnym. Po zamknięciu tabela ma wiersz „Scena 2” z dopiskiem „bez gogli”. |
| Rozstawienie ludzi sceny 2 | Rachunek na danych układu, bez grafiki | 290 postaci przed bramą (137 kobiet, 153 mężczyzn) i 20 za bramą. Najbliższe stoją 2,25, 2,30, 2,30, 2,40 i 2,40 m od gracza; w promieniu 2 m nie ma nikogo. W promieniu 3 m: 11 postaci, 4 m: 29, 6 m: 72, 8 m: 118, 12 m: 201. Dwunastu rozmówców stoi od 2,3 do 4,1 m od gracza. Żadna postać nie stoi bliżej niż 0,55 m od prostej między graczem a rozmówcą. Najmniejszy odstęp między dwiema postaciami: 0,65 m. |
| Wygląd sceny 2 | Zrzuty ekranu z emulatora we wszystkich kierunkach, na stojąco i na siedząco | Brama z prętów między słupami z latarniami, wianek kolorowych żarówek, stoczniowcy w kaskach za kratą, tłum dookoła, po prawej biuro przepustek z dwiema płytami, na których są same kreski, słup z dwoma głośnikami, granatowe niebo z łuną za bramą, ciemne sylwetki w tle. Żadna postać nie ma twarzy. |
| Sylwetki podobne do krzyża | Przegląd tych samych zrzutów | Dwie bryły poprawione przed commitem: maszt statku w tle i słup głośników (D-65). Po poprawce nie ma w scenie pionu z poprzeczką poniżej wierzchołka. |
| Wywołania rysowania i trójkąty | Tryb diagnostyczny w emulatorze, wartości dla obu oczu razem | Scena 2: od 18 do 26 wywołań i ok. 141 tys. trójkątów w klatce. Scena 1: do 56 wywołań i do 259 tys. trójkątów. Scena testowa: do 40 wywołań. Wymóg: mniej niż 100 wywołań. |
| Pomiary zapisane przez starsze wydania | Automat: wpisy w postaci z wydań v0.4 i v0.2 wstawione do pamięci przeglądarki przed otwarciem strony | Tabela pokazuje je jako przygaszone wiersze z numerem wydania, na przykład „Scena 1 · 89,9 · 68,3 · 90 Hz · v0.4”. Pomiar zrobiony wcześniej w tych samych goglach nie ginie. |
| Neutralność nazw | Wyszukiwanie w treści plików, nazwach plików i komunikatach commitów | Bez wystąpień. Nazwy generatorów zasobów są tylko w `docs/pakiet/`, `docs/ZASOBY.md` i `docs/ref/POCHODZENIE.md`. |

Zbudowana strona, kontrole: komunikat o braku VR; oznaczenie wersji i tytuł; trzy karty scen; scena 1 zaznaczona domyślnie, bez dopisku; scena 2 dostępna, z dopiskiem „podgląd przestrzeni i tłumu”; scena testowa dostępna; stopka „wydanie v0.5” ze skrótem commita i odnośnikiem trybu diagnostycznego; przycisk „Wejdź do VR” widoczny bez przewijania (dolna krawędź najdalej na 569. pikselu z 670); ramka „Do raportu z testu” u góry po prawej (od 23. do 204. piksela od góry), z nagłówkiem, wierszem wydania i trzema wierszami tabeli; lista szczegółów pusta przed pierwszą sceną; nakładka diagnostyczna nie zasłania przycisku ani ramki; podgląd sceny 1, sceny testowej i sceny 2 bez błędów, a po każdym tabela dostaje wiersz tej sceny; podgląd sceny 2 pokazuje 290 i 20 postaci, najbliższą 2,2 m od gracza, 9 wywołań rysowania i ok. 62 tys. trójkątów dla jednego oka; `?scene=test` i `?scene=2` zaznaczają swoje sceny; `?skip=S1-3` i `?skip=S1-4` zaczynają od tych etapów; strona bez `?debug=1` nie ma nakładki ani przycisku podglądu; odnośnik w stopce włącza tryb diagnostyczny; wpisy w postaci z wydań v0.4 i v0.2 trafiają do tabeli jako przygaszone wiersze; przeglądarka pobiera pliki wyłącznie spod adresu aplikacji (142 żądania); konsola bez błędów. Pierwszy przebieg dał 46 z 48: dwa warunki automatu były nieaktualne (szukał dopisku na karcie sceny 1, którego już nie ma, i porównywał nazwę sceny bez spacji nierozdzielającej). Po poprawieniu automatu: 48 z 48.

Scena 1 z dźwigniami, kontrole:

1. Scena zaczyna w etapie S1-1.
2. Sekcja stoi na placu, a wolny hak wisi 12 m nad ziemią.
3. Po użyciu trzech dźwigni scena przechodzi do S1-2.
4. W S1-2 żuraw jest znowu nad placem (−60°, wysięg 28 m), a sekcja wisi 6 m nad ziemią.
5. W S1-2 przy pracy jest 39 ludzi i nikt nie idzie w pochodzie.
6. Scena przechodzi do S1-3 w połowie drogi; pierwszy odczyt po zmianie etapu pokazuje obrót 6°.
7. Sekcja daje się odłożyć na podpory: obrót 60°, wysięg 29,5 m.
8. W S1-3 na terenie jest 61 ludzi i nikt jeszcze nie idzie w pochodzie.
9. S1-3 kończy się po odłożeniu i po kwestiach lektora.
10. W S1-4 żuraw stoi zwrócony 10° w prawo od bramy, a w pochodzie idzie 278 postaci.
11. S1-4 kończy się po kwestii L1-07.
12. „Dalej” na planszy końcowej otwiera podgląd sceny 2.
13. Przycisk „Wróć do ekranu startowego” na pulpicie sceny 2 kończy sesję i pokazuje ekran startowy.
14. Tabela ma wiersze sceny 1 i sceny 2.

Warunek 14 automat uznał za niespełniony, choć tabela wypisana w jego dzienniku ma oba wiersze: „Scena 1 · 16,0 · 8,8 · 72 Hz (z 90) · v0.5” i „Scena 2 · 17,4 · 11,2 · 72 Hz · v0.5”. Automat szukał napisu „Scena 1” ze zwykłą spacją, a strona wstawia tam spację nierozdzielającą, żeby numer nie odrywał się od słowa. Ten sam warunek, zapisany poprawnie, przeszedł w przebiegu bez ruchu gracza.

Scena 1 bez ruchu gracza, kontrole:

1. Scena zaczyna w etapie S1-1.
2. S1-1 kończy się po 40 s (zmierzone 39,9 s).
3. S1-2 kończy się po 60 s (zmierzone 60,1 s).
4. S1-3 zaczyna z ładunkiem tam, gdzie zostawił go gracz, czyli nad placem; na terenie jest 39 ludzi.
5. W 51. sekundzie etapu S1-3 na terenie jest 61 ludzi i nikt nie idzie w pochodzie.
6. S1-3 kończy się po 75 s z pomocą sceny (zmierzone 76,2 s).
7. Scena sama położyła sekcję na podporach, a żuraw stoi zwrócony 10° w prawo od bramy.
8. W pierwszej sekundzie etapu S1-4 widać 361 postaci, z czego 261 w pochodzie.
9. S1-4 kończy się po kwestii L1-07 (45,9 s).
10. Po wyborze „Dalej” pomiar sceny 1 jest zapisany od razu, z etapem S1-5.
11. „Dalej” otwiera podgląd sceny 2.
12. Przytrzymanie przycisku B w scenie 2 i wybór „Wróć do ekranu startowego” kończą sesję.
13. Tabela ma wiersze sceny 1 i sceny 2.

Błędy znalezione tymi kontrolami i poprawione przed commitem:

- Nakładka diagnostyczna zasłaniała na ekranie startowym przycisk „Wejdź do VR”, a po przesunięciu przycisk podglądu. Jest teraz blokiem pod stroną (D-57).
- Wiersz pomiaru na pulpicie sceny 2 łamał się w połowie liczb. Tytuł „Do raportu:” i liczby stoją w osobnych wierszach.
- Najbliższe postacie tłumu stały 1,3–1,8 m od gracza, a miejsca przyszłych rozmówców wypadały bliżej niż 2 m. Rozmówcy mają miejsca w danych, 2,3–4,1 m od gracza, a wolny promień wokół gracza to 1,9 m (D-63).
- Pierwsza wersja światła była płaska i jasna, a lampy wyglądały jak jasne klocki. Niebo świeci słabiej, a lampy i żarówki dostały poświaty (D-61).
- Dwie bryły przypominały z daleka krzyż (D-65).

Czego te kontrole nie mówią i co potwierdzi dopiero test w goglach: liczba klatek w scenie 2 z 310 postaciami; czy tabela u góry strony i wiersz pod tablicą sceny testowej wystarczą, żeby liczby trafiły do raportu; czy przygaszenie świata za oknami przeszkadza mniej niż wygaszenie całego obrazu; czy proporcje bramy i odległość ludzi wyglądają naturalnie; czy scena jest wieczorna, a zarazem czytelna; czy kołysanie postaci nie męczy.

### Wdrożona strona po cyklu 5, 28 grudnia 2026 r., ok. 18.55

| Kontrola | Jak | Wynik |
| --- | --- | --- |
| Zadanie „Budowanie i wdrożenie” dla commita `e013b73` | Odczyt stanu zadania | Zakończone powodzeniem o 18.52. |
| Pliki pod adresem aplikacji a lokalne budowanie commita `e013b73` | Pobranie każdego pliku i porównanie bajt po bajcie | 47 z 47 plików aplikacji identycznych. Pierwsze pobranie pliku `M2-01.mp3` urwało się w trakcie; pobrany drugi raz jest identyczny. |
| Wdrożona strona w przeglądarce na komputerze, okno 1280 × 670 | Automat: 48 kontroli z listy „Zbudowana strona” wyżej | 48 z 48. Ramka „Do raportu z testu” pokazuje „wydanie v0.5” i `e013b73`. |

Ten wpis dopisałem w cyklu 6, z tego samego powodu co poprzednie wpisy o wdrożonej stronie.

### Po teście pierwszej części K3, przed testem drugiej części K3, 29 grudnia 2026 r.

Stan kodu: commit `9d1550d`, wydanie v0.6. Wszystkie przebiegi w emulatorze i kontrolę zbudowanej strony zrobiłem na kodzie tego commita, po ostatniej zmianie, na świeżej kopii roboczej z serwerem uruchomionym od nowa; wyniki w tabeli pochodzą z tych przebiegów. Każdy z czterech commitów kodu zbudowałem też osobno. Emulator gogli rysuje obraz programowo, 11–30 kl./s, więc liczby klatek z tych przebiegów pomijam. Z tego samego powodu aplikacja schodzi w emulatorze na 80 Hz, potem na 72 Hz, a na końcu obniża rozdzielczość na brzegach obrazu (D-40, D-47). Dźwięku z emulatora nie słyszę: zmierzyłem głośność i szczyty na wyjściu silnika dźwięku, a brzmienie oceni dopiero test w goglach.

| Kontrola | Jak | Wynik |
| --- | --- | --- |
| Teksty aplikacji a `03_SCENY.md`, znak po znaku | `npm run sprawdz` w ramach `npm run build` | ZGODNE, porównano 4703 znaki. 7 i 12 kwestii, 19 nagrań mowy, 34 teksty scen w rejestrze faktów. Teksty scen nie zmieniły się w tym cyklu. Scena 2 pierwszy raz pokazuje swoje kwestie i planszę i bierze je z tych samych danych. |
| Teksty scen poza danymi | Wyszukiwanie każdego zdania z `content/scena1.json` i `content/scena2.json` w kodzie w `src/` | 0 wystąpień. Kwestie i plansze są tylko w danych, więc napisy nie mogą się rozejść z porównanym tekstem. |
| Budowanie | `npm run build` | Bez błędów. Folder `dist/` ma 7,2 MB przy limicie 80 MB, 52 pliki. Cztery commity kodu tego cyklu (`d54894a`, `ec0ae92`, `51787cd`, `9d1550d`) zbudowane osobno, każdy w czystej kopii, bez błędów. |
| Formatowanie kodu | `npx prettier --check .` | Wszystkie pliki zgodne, także w każdym z czterech commitów osobno. |
| Scena 2 z działaniem gracza, na stojąco | Automat w emulatorze, który steruje głową i kontrolerami; oczy 1,65 m nad podłogą | 19 z 19, lista pod tabelą. Konsola bez błędów. |
| Scena 2 z działaniem gracza, na siedząco | Ten sam automat, oczy 1,20 m nad podłogą | 19 z 19. Wiersz diagnostyczny: „oczy 1,6 m nad ziemią sceny (ziemia 0,3 m poniżej podłogi)”. Siedzący gracz wskazuje rozmówców i podaje paczkę tak samo jak stojący. |
| Scena 2 bez żadnego działania gracza | Automat w emulatorze: gracz potwierdza gotowość i potem nic nie robi | 2 z 2: scena sama dochodzi do planszy; na planszy gracz stoi na placu, a paczka jest u brata. Przebieg w czasie pod tabelą. |
| Scena 2 bez trybu diagnostycznego | Automat w emulatorze, adres bez dopisków: etap przy kracie, plansza, „Zakończ” | 3 z 3: nie ma panelu diagnostycznego; „Zakończ” kończy sesję i pokazuje ekran startowy; tabela ma wiersz „Scena 2” z liczbami i z wydaniem v0.6. |
| Parametr `?skip=` w scenie 2 i przyciski planszy | Automat w emulatorze: sześć adresów, potem „Jeszcze raz” i „Zakończ” | 10 z 10, lista pod tabelą. |
| Scena 1 z dźwigniami, od wejścia do planszy, potem „Dalej” i przerwanie sceny 2 | Automat w emulatorze, który steruje głową i kontrolerami | 16 z 16, lista pod tabelą. Konsola bez błędów. |
| Zmiana etapu S1-2 → S1-3 bez wygaszenia | Ten sam przebieg, odczyt w chwili zmiany | Pierwszy odczyt po zmianie pokazuje „etap trwa 0 s” przy obrocie 0°; ładunek wisi dalej 6 m nad ziemią, a odgłosy pracy mają jeszcze pełny poziom. Etap zaczyna się w chwili, gdy ładunek mija połowę drogi, bez przerwy w sterowaniu (D-66). |
| Scena 1 bez żadnego ruchu gracza, potem „Dalej” i przerwanie sceny 2 | Automat w emulatorze: gracz potwierdza gotowość i potem nic nie robi | 13 z 13: te same kontrole co 28 grudnia (lista w poprzednim wpisie), z jedną zmianą: „Dalej” zaczyna scenę 2 od etapu S2-1. Czasy etapów: S1-1 39,2 s, S1-2 60,5 s, S1-3 75,6 s z pomocą sceny, S1-4 46,5 s. Tabela na końcu: „Scena 1 · 28,5 · 13,6 · 72 Hz (z 90) · v0.6” i „Scena 2 · 24,8 · 14,6 · 72 Hz · v0.6”. |
| Parametr `?skip=` w scenie 1 | Automat w emulatorze, sześć adresów | 6 z 6, te same odczyty co 26 grudnia. W etapie S1-4 wiersz dźwięku pokazuje „nagrania tłumu 2 z 2, gwar 0,79, kroki 0,79”. |
| Scena testowa | Automat w emulatorze: 33 s w scenie, wyjście przyciskiem | 3 z 3: wyjście wraca na ekran startowy; strona stoi przewinięta do góry; tabela ma wiersz „Scena testowa · 19,4 · 10,8 · 80 Hz (z 90) · v0.6”, czyli kolumna „odświeżanie” ma wartość. |
| Kolumna „odświeżanie”: ocena z czasów klatek | Rachunek na 22 zestawach czasów klatek, bez grafiki | 22 z 22 zgodne z oczekiwaniem. Częstotliwości 60, 72, 80, 90 i 120 Hz są rozpoznawane bez spóźnionych klatek, z co ósmą klatką spóźnioną i z drganiami czasu 1 ms; 90 Hz także wtedy, gdy spóźnia się 85% klatek. Gdy spóźnia się 95% klatek, gdy klatek jest mniej niż 150 i przy rytmie spoza listy (20 kl./s w emulatorze, monitor 144 Hz) ocena brzmi „gogle nie podały” (D-68). |
| Fryzury: ściany brył w jednej płaszczyźnie | Rachunek na bryłach trzech sylwetek | Przed poprawką trzy pary takich ścian u mężczyzny (jedna w dwóch kolorach, pasem 19 × 1 cm na linii włosów) i dwie u kobiety. Po poprawce zero u mężczyzny, kobiety i stoczniowca (D-62). |
| Nagrania tła: słowa | Automatyczne rozpoznawanie mowy na trzech nagraniach z generatora | Gwar i kroki: żadnego słowa. Odległy megafon: pojedyncze angielskie słowa, więc do repozytorium trafiła postać przetworzona (D-73). Tej postaci narzędzie nie przyjmuje; o słowa pyta test w goglach. |
| Nagrania tła: opisy zapisane w plikach | Odczyt napisów z trzech plików MP3 | Tylko nazwa kodera, tak jak we wspólnych nagraniach mowy. Bez opisów i bez nazw narzędzi. Usunięcie opisów nie zmieniło dźwięku: suma kontrolna strumienia dźwięku w plikach gwaru i kroków jest taka sama przed i po. |
| Głośność mowy na drogach głosu sceny 2 | Pomiar na wyjściu silnika dźwięku, głośność zintegrowana według zalecenia EBU R 128 | Lektor od −17,3 do −16,4 LUFS; wezwanie M2-01 przez megafon −16,9 LUFS; kwestie postaci od −18,2 do −17,3 LUFS. Najwyższy szczyt: −0,6 dB pełnej skali, przy głosie stoczniowca słyszanym z boku. Mowa jest wyrównana w granicach 2 dB i żadna droga nie przesterowuje. |
| Głośność tła | Ten sam pomiar | Scena 2: tło −29,4 LUFS, a gdy ktoś mówi, −34,7 LUFS; odległy megafon −34,8 LUFS. Scena 1: pochód w pełni −32,2 LUFS, gwar zbierających się ludzi −42,5 LUFS. Tło jest o 12–25 dB cichsze od mowy. |
| Kroki: ostre uderzenia | Stosunek szczytu do średniej, w samym nagraniu i na wyjściu silnika dźwięku | 29,8 dB w nagraniu, 15,8 dB po ograniczeniu szczytów i złożeniu warstw (D-67). |
| Wywołania rysowania i trójkąty | Tryb diagnostyczny w emulatorze, wartości dla obu oczu razem | Scena 2: od 26 do 32 wywołań w etapach i na planszy, do 40 w etapie S2-4 z podpowiedzią i ramką na kracie; do 143 tys. trójkątów w klatce. Scena 1: do 46 wywołań w przebiegu z dźwigniami i do 259 tys. trójkątów. Wymóg: mniej niż 100 wywołań. |
| Zbudowana strona w podkatalogu, okno 1280 × 670 | Automat w przeglądarce bez gogli | 50 z 50, lista pod tabelą. Przeglądarka pobiera pliki wyłącznie spod adresu aplikacji (190 żądań); konsola bez błędów. |
| Wygląd sceny 2 | Zrzuty ekranu z emulatora z każdego etapu, na stojąco i na siedząco | Dymki z trzema kropkami nad rozmówcami, bez liter; wskazywana osoba jaśniejsza i z większym dymkiem; stoczniowiec z dymkiem za prętami po prawej; paczka w lewej dłoni; gładkie kartki bez znaków przy postaciach w tłumie; brat przy kracie z uniesioną ręką; ramka podpowiedzi na kracie; napisy za prętami; plansza z przyciskami „Zakończ” i „Jeszcze raz”. Żadna postać nie ma twarzy. |
| Znaki na bryłach | Przegląd tych samych zrzutów | Sznurek paczki tworzył na jej wierzchu krzyż. Paczka ma teraz dwie równoległe opaski (D-75). Poza tym bez znalezisk. |
| Neutralność nazw | Wyszukiwanie w treści plików, nazwach plików, plikach dźwięku i komunikatach commitów | Bez wystąpień. Nazwy generatorów zasobów są tylko w `docs/pakiet/`, `docs/ZASOBY.md` i `docs/ref/POCHODZENIE.md`. |

Scena 2 z działaniem gracza, kontrole:

1. Scena zaczyna w etapie S2-1.
2. W S2-1 gracz stoi na placu, z oczami 1,6 m nad ziemią sceny.
3. Scena przechodzi do S2-2 po kwestii L2-02.
4. Obrót gracza w tył nie przestawia sceny: wiersz diagnostyczny pokazuje „patrzy 180° w prawo od bramy”.
5. Promień z prawego kontrolera skierowany na pierwszą rozmówczynię: scena pokazuje ją jako wskazywaną.
6. Po spuście rozmówczyni mówi, a wskazywanie jest na ten czas wyłączone.
7. Po jej odpowiedzi licznik pokazuje jedną zapytaną osobę.
8. Promień skierowany na drugiego rozmówcę: scena pokazuje go jako wskazywanego.
9. Po jego odpowiedzi licznik pokazuje dwie zapytane osoby.
10. Promień skierowany na stoczniowca za kratą: scena pokazuje go jako wskazywanego.
11. Po kwestiach N2-03 i N2-04 scena przechodzi do S2-3.
12. W S2-3 gracz stoi pod bramą.
13. Po kwestii L2-04 scena przechodzi do S2-4.
14. W S2-4 gracz stoi przy kracie.
15. Brat dochodzi do kraty.
16. Paczka jest jeszcze w lewej dłoni, 9 cm przed prętami.
17. Po wyciągnięciu ręki paczka przechodzi do brata.
18. Po kwestii L2-06 scena przechodzi do S2-5.
19. W S2-5 gracz stoi znowu na placu.

Scena 2 bez działania gracza, przebieg w czasie:

- Etap S2-1 trwa 22 s: kwestie L2-01 i L2-02.
- Etap S2-2: po 15 s podpowiedź „Zapytaj kogoś” i pulsujące dymki; po 31 s lektor powtarza L2-03; po 75 s stoczniowiec przy bramie odzywa się sam (N2-03, N2-04). Etap kończy się po 86 s.
- Etap S2-3: gracz stoi pod bramą; wezwanie M2-01, 6 s ciszy lektora, kwestia L2-04. Etap trwa 25 s.
- Etap S2-4: gracz stoi przy kracie; po 16 s podpowiedź „Podaj paczkę” i ramka na kracie; po 30 s lektor powtarza L2-05; po 45 s paczka sama przelatuje do brata; potem N2-05 i L2-06. Etap trwa 62 s.
- Plansza pojawia się po 195 s od początku sceny, czyli po 3 min 15 s.

Parametr `?skip=` w scenie 2 i przyciski planszy, kontrole:

1. `?scene=2&skip=S2-2`: etap S2-2, gracz na placu, paczka w lewej dłoni.
2. `?scene=2&skip=S2-3`: etap S2-3, gracz pod bramą, paczka w dłoni.
3. `?scene=2&skip=S2-4`: etap S2-4, gracz przy kracie, paczka w dłoni, 9 cm przed prętami.
4. `?scene=2&skip=S2-5`: etap S2-5, gracz na placu, paczka u brata.
5. `?scene=2&skip=S9-9`, czyli etap, którego nie ma: scena zaczyna od S2-1.
6. `?scene=2&skip=s2-3`, małymi literami: etap S2-3.
7. „Jeszcze raz” na planszy zaczyna scenę od S2-1: paczka wraca do dłoni, nikt nie jest zapytany, brata nie ma.
8. Po „Jeszcze raz” scena idzie dalej: z S2-1 do S2-2.
9. „Zakończ” kończy sesję i pokazuje ekran startowy.
10. Tabela pomiarów ma wiersz „Scena 2” z liczbami i z wydaniem v0.6.

Scena 1 z dźwigniami: czternaście kontroli z 28 grudnia (lista w poprzednim wpisie) i dwie nowe. Zmienione odczyty: pierwszy odczyt po zmianie etapu S1-2 → S1-3 pokazuje obrót 0°; sekcja leży na podporach przy obrocie 60° i wysięgu 29,4 m; w pierwszych sekundach etapu S1-4 w pochodzie idzie 271 postaci. Warunek 12 brzmi teraz: „Dalej” zaczyna scenę 2 od etapu S2-1. Nowe kontrole: po wyborze „Dalej” pomiar sceny 1 jest zapisany od razu, z etapem S1-5; w scenie 2 po „Dalej” gracz stoi na placu, paczkę ma w lewej dłoni, a bramę przed sobą („patrzy 0° w prawo od bramy”). Tabela na końcu: „Scena 1 · 18,0 · 11,4 · 72 Hz (z 90) · v0.6” i „Scena 2 · 22,0 · 14,1 · 72 Hz · v0.6”.

Zbudowana strona, kontrole: te same co 28 grudnia, z czterema zmianami. Karta sceny 2 nie ma już dopisku. Podgląd sceny 2 bez gogli pokazuje etap S2-1 z graczem na placu i z paczką. Przeglądarka pobiera trzy nagrania tła. Nowy warunek: adres `?scene=2&skip=S2-4` zaczyna podgląd od etapu S2-4 z graczem przy kracie. Przycisk „Wejdź do VR” jest widoczny bez przewijania (dolna krawędź na 533. pikselu z 670), a ramka „Do raportu z testu” stoi od 23. do 204. piksela od góry. Strona jest zbudowana z commita `9d1550d` i pokazuje „wydanie v0.6 · 9d1550d”. Wdrożona strona będzie miała skrót commita z dokumentami tego cyklu; sprawdzę go po wdrożeniu i dopiszę w następnym cyklu, tak jak poprzednio.

Błędy znalezione tymi kontrolami i poprawione przed commitem:

- Sznurek paczki, zawiązany na krzyż, tworzył na jej wierzchu znak. Paczka ma dwie równoległe opaski (D-75).
- Nagranie odległego megafonu z generatora zawierało pojedyncze zrozumiałe słowa. W repozytorium jest postać przetworzona, z której nie da się złożyć słowa (D-73).
- Nagranie kroków ma pojedyncze ostre uderzenia, o 30 dB głośniejsze od średniej; w pętli znowu brzmiałyby jak stukanie. Aplikacja ogranicza szczyty i odtwarza nagranie w warstwach (D-67).
- Pliki dźwięku z generatora miały zapisane opisy pochodzenia. Nazwy generatorów wolno podawać tylko w `docs/ZASOBY.md` i `docs/ref/POCHODZENIE.md`, więc pliki w repozytorium mają sam dźwięk; pochodzenie jest w `docs/ZASOBY.md`.
- Pierwszy przebieg sceny 2 na siedząco dał 18 z 19 z winy automatu: odczytał wiersz diagnostyczny sprzed sekundy, bo wiersze odświeżają się raz na sekundę. Po wydłużeniu oczekiwania w automacie: 19 z 19.
- Serwer kopii roboczej, na której robię próby, nie zatrzymywał się między próbami: nowa kopia plików trafiała do serwera uruchomionego wcześniej. Zmiany kodu było widać na zrzutach z kolejnych prób, ale żeby wynik nie zależał od pamięci starego serwera, po ostatniej zmianie kodu uruchomiłem serwer od nowa i powtórzyłem komplet przebiegów. Wyniki są takie same jak przed powtórką.

Czego te kontrole nie mówią i co potwierdzi dopiero test w goglach: czy gwar brzmi jak ludzie, a kroki jak chód; czy bez podpowiedzi widać, kogo można wskazać, i czy potwierdzenie wskazania jest wyraźne; czy wezwanie słychać od strony głośników; czy w odległym megafonie nie da się rozróżnić słów; czy dłoń z paczką mieści się między prętami; czy napisy za prętami czyta się obojgiem oczu; czy przeniesienie pod bramę i do kraty nie przeszkadza; czy fryzury przestały migać; płynność sceny 2 z dymkami, kartkami i dźwiękiem; czy zmiana etapu w połowie drogi bez wygaszenia nie przeszkadza; co stoi w kolumnie „odświeżanie”.

### Wdrożona strona po cyklu 6, 29 grudnia 2026 r., ok. 1.30

| Kontrola | Jak | Wynik |
| --- | --- | --- |
| Zadanie „Budowanie i wdrożenie” dla commita `0ee1bde` | Odczyt stanu zadania | Zakończone powodzeniem o 1.26. |
| Pliki pod adresem aplikacji a lokalne budowanie commita `0ee1bde` | Pobranie każdego pliku i porównanie bajt po bajcie | 50 z 50 plików aplikacji identycznych. |
| Wdrożona strona w przeglądarce na komputerze, okno 1280 × 670 | Automat: 50 kontroli z listy „Zbudowana strona” wyżej | 50 z 50. Ramka „Do raportu z testu” pokazuje „wydanie v0.6” i `0ee1bde`. Konsola bez błędów. |

Ten wpis dopisałem w cyklu 7, z tego samego powodu co poprzednie wpisy o wdrożonej stronie.

### Po teście drugiej części K3, przed testem K4, 29 grudnia 2026 r.

Stan kodu: commit `7a27005`, wydanie v0.7. Wszystkie przebiegi w emulatorze zrobiłem po ostatniej zmianie kodu, na świeżej kopii roboczej z serwerem uruchomionym od nowa; po commicie porównałem tę kopię z repozytorium plik po pliku: kod, dane i pliki strony są identyczne. Wyniki w tabeli pochodzą z tych przebiegów. Każdy z czterech commitów kodu zbudowałem też osobno. Emulator gogli rysuje obraz programowo, 10–30 kl./s, więc liczby klatek z tych przebiegów pomijam. Z tego samego powodu aplikacja schodzi w emulatorze na 80 Hz, potem na 72 Hz, a na końcu obniża rozdzielczość na brzegach obrazu (D-40, D-47). Dźwięku z emulatora nie słyszę.

| Kontrola | Jak | Wynik |
| --- | --- | --- |
| Teksty aplikacji a `03_SCENY.md`, znak po znaku | `npm run sprawdz` w ramach `npm run build` | ZGODNE, porównano 4703 znaki. 7 i 12 kwestii, 19 nagrań mowy, 34 teksty scen w rejestrze faktów. Wydanie v0.7 nie dodaje ani nie zmienia żadnego tekstu. |
| Teksty scen poza danymi | Wyszukiwanie każdego zdania kwestii i plansz z `content/scena1.json` i `content/scena2.json` w kodzie w `src/` | 0 wystąpień na 80 zdań. Kwestie i plansze są tylko w danych. |
| Budowanie | `npm run build` | Bez błędów. Folder `dist/` ma 7,3 MB (7 287 972 bajty) przy limicie 80 MB, 52 pliki. Cztery commity kodu tego cyklu (`5c6a21c`, `b68b069`, `139cd40`, `7a27005`) zbudowane osobno, każdy w czystej kopii, bez błędów. |
| Formatowanie kodu | `npx prettier --check .` | Wszystkie pliki zgodne, także w każdym z czterech commitów osobno. |
| Scena 2 z działaniem gracza, na stojąco | Automat w emulatorze, który steruje głową i kontrolerami; oczy 1,65 m nad podłogą | 24 z 24, lista pod tabelą. Konsola bez błędów. |
| Scena 2 z działaniem gracza, na siedząco | Ten sam automat, oczy 1,20 m nad podłogą | 24 z 24. Wiersz diagnostyczny: „oczy 1,6 m nad ziemią sceny (ziemia 0,3 m poniżej podłogi)”. |
| Scena 2 bez żadnego działania gracza | Automat w emulatorze: gracz potwierdza gotowość i potem nic nie robi | 2 z 2: scena sama dochodzi do planszy; na planszy gracz stoi na placu, a paczka jest u brata. Przebieg w czasie pod tabelą. |
| Podpowiedź przy zmianie etapu | Ten sam przebieg: odczyt poziomu pomocy w chwili każdej zmiany etapu | Przed poprawką odczyt przy przejściu z S2-3 do S2-4 pokazywał podpowiedź „Podaj paczkę” przy „etap trwa 0 s”, czyli w czasie wygaszania obrazu. Po poprawce każda zmiana etapu zaczyna się od poziomu pomocy 0 (dopisek do D-41). |
| Widok po zmianie miejsca | Przebiegi z działaniem gracza i adresy z `?skip=`: odczyt kierunku patrzenia | Na placu i przy kracie „patrzy 0° w prawo od bramy”, pod bramą „patrzy 65° w prawo od bramy”. Obrót gracza w tył na placu nie przestawia sceny (D-77). |
| Scena 2 bez trybu diagnostycznego | Automat w emulatorze, adres bez dopisków: etap przy kracie, plansza, „Zakończ” | 3 z 3: nie ma panelu diagnostycznego; „Zakończ” kończy sesję i pokazuje ekran startowy; tabela ma wiersz „Scena 2” z liczbami i z wydaniem v0.7. |
| Parametr `?skip=` w scenie 2 i przyciski planszy | Automat w emulatorze: sześć adresów, potem „Jeszcze raz” i „Zakończ” | 16 z 16, lista pod tabelą. |
| Odległy megafon bez słów | Licznik w wierszu diagnostycznym sceny 2 | Przebieg z działaniem gracza: do końca etapu S2-2 raz; w etapie S2-3 ani razu; drugi raz w etapie S2-4. Przebieg bez działania gracza: cztery razy w 205 s (D-83). |
| Scena 1 z dźwigniami, od wejścia do planszy, potem „Dalej” i przerwanie sceny 2 | Automat w emulatorze, który steruje głową i kontrolerami | 17 z 17: szesnaście kontroli z poprzedniego wpisu i jedna nowa, czas etapu S1-4. Od odłożenia sekcji do etapu S1-4 mija 3,4 s; etap S1-4 trwa 35,5 s (D-81). Konsola bez błędów. |
| Scena 1 bez żadnego ruchu gracza, potem „Dalej” i przerwanie sceny 2 | Automat w emulatorze: gracz potwierdza gotowość i potem nic nie robi | 13 z 13, te same kontrole co w poprzednim wpisie. Czasy etapów: S1-1 38,6 s, S1-2 61,2 s, S1-3 75,3 s z pomocą sceny, S1-4 34,3 s. Tabela na końcu: „Scena 1 · 28,5 · 15,7 · 72 Hz (z 90) · v0.7” i „Scena 2 · 25,8 · 16,0 · 72 Hz · v0.7”. |
| Parametr `?skip=` w scenie 1 | Automat w emulatorze, sześć adresów | 6 z 6, te same odczyty co 26 grudnia. |
| Scena testowa | Automat w emulatorze: 32 s w scenie, wyjście przyciskiem | 3 z 3: wyjście wraca na ekran startowy; strona stoi przewinięta do góry; tabela ma wiersz „Scena testowa · 19,3 · 12,2 · 80 Hz (z 90) · v0.7”. |
| Wystrój bramy: liczba brył | Rachunek na danych bramy, bez grafiki | 37 bukietów, od 3,84 m w lewo do 3,77 m w prawo od osi bramy: 243 kwiaty z kostek, 37 wiązek łodyg i 20 rożków papieru. Dwie ramy: 10 brył i 96 pól wypełnienia. W wolnych polach i przy ramach nie ma żadnego bukietu (D-82). |
| Wywołania rysowania i trójkąty | Tryb diagnostyczny w emulatorze, wartości dla obu oczu razem | Scena 2: od 26 do 32 wywołań w etapach i na planszy, do 38 w etapie S2-4 z podpowiedzią i ramką na kracie; do 151 tys. trójkątów w klatce, o 8 tys. więcej niż w wydaniu v0.6. Scena 1: na planszy 46 wywołań i 251 tys. trójkątów w przebiegu z dźwigniami; najwięcej w całej scenie 56 wywołań, w przebiegu bez ruchu gracza, w którym scena pokazuje podpowiedzi. Wymóg: mniej niż 100 wywołań. |
| Zbudowana strona w podkatalogu, okno 1280 × 670 | Automat w przeglądarce bez gogli, na stronie zbudowanej z commita `7a27005` | 50 z 50, te same kontrole co w poprzednim wpisie. Strona pokazuje „wydanie v0.7 · 7a27005”. Przeglądarka pobiera pliki wyłącznie spod adresu aplikacji (190 żądań); konsola bez błędów. |
| Wygląd sceny 2 | Zrzuty ekranu z emulatora z każdego etapu, na stojąco i na siedząco | Z placu: kwiaty wzdłuż górnej krawędzi bramy i niżej po bokach, wianek żarówek, dwie ramy z rozmytymi plamami barw. Pod bramą: brama z lewej, przed graczem ludzie z jasnymi kartkami, nad nimi głośniki. Przy kracie, także na siedząco: napisy lektora i brata w całości czytelne na tle prętów; dłoń z paczką je zasłania. Z dołu, spod kraty: każda poświata ma żarówkę w środku. Żadna postać nie ma twarzy. |
| Znaki na bryłach | Przegląd zrzutów: brama z placu, obie ramy z bliska, bukiety z bliska, kartki | Bez znalezisk. Żadna bryła ani układ kwiatów nie tworzy krzyża, litery ani znaku. Wypełnienie ram to rozmyte, ukośne pasma barw; nie ma w nim owalu, sylwetki ani twarzy. Kartki są gładkie. |
| Neutralność nazw | Wyszukiwanie w treści plików, nazwach plików i komunikatach commitów | Bez wystąpień. Nazwy generatorów zasobów są tylko w `docs/pakiet/`, `docs/ZASOBY.md` i `docs/ref/POCHODZENIE.md`. |

Scena 2 z działaniem gracza: dziewiętnaście kontroli z poprzedniego wpisu i pięć nowych.

1. W S2-3 gracz stoi zwrócony 65° w prawo od bramy.
2. Etap S2-3 trwa od 28 do 40 s; w obu przebiegach 31 s.
3. W S2-4 brama jest przed graczem: „patrzy 0° w prawo od bramy”.
4. W S2-4 napisy stoją za prętami.
5. W S2-5 brama jest znowu przed graczem.

Scena 2 bez działania gracza, przebieg w czasie:

- Etap S2-1 trwa 22 s: kwestie L2-01 i L2-02.
- Etap S2-2: po 15 s podpowiedź „Zapytaj kogoś” i pulsujące dymki; po 31 s lektor powtarza L2-03; po 75 s stoczniowiec przy bramie odzywa się sam (N2-03, N2-04). Etap kończy się po 86 s.
- Etap S2-3: gracz stoi pod bramą, zwrócony do ludzi z kartkami; wezwanie M2-01, 8 s bez lektora, kwestia L2-04. Etap trwa 32 s.
- Etap S2-4: gracz stoi przy kracie; po 16 s podpowiedź „Podaj paczkę” i ramka na kracie; po 31 s lektor powtarza L2-05; po 45 s paczka sama przelatuje do brata; potem N2-05 i L2-06. Etap trwa 65 s.
- Plansza pojawia się po 205 s od początku sceny, czyli po 3 min 25 s.

Parametr `?skip=` w scenie 2 i przyciski planszy: dziesięć kontroli z poprzedniego wpisu i sześć nowych, po jednej na każdy z sześciu adresów: kierunek patrzenia po ustawieniu sceny. Adresy z etapem S2-3 dają „patrzy 65° w prawo od bramy”, pozostałe „patrzy 0° w prawo od bramy”. Tabela pomiarów po „Zakończ” ma wiersz „Scena 2” z wydaniem v0.7.

Błędy znalezione tymi kontrolami i poprawione przed commitem:

- Podpowiedź z etapu, który się skończył, mogła mignąć w czasie wygaszania obrazu: w scenie 2 „Podaj paczkę” z ramką na kracie przy przejściu z S2-3 do S2-4, a w scenie 1 podpowiedź kierunku przy przejściu z S1-1 do S1-2 u gracza, który nic nie robi. Scena zeruje teraz poziom pomocy w chwili, gdy zaczyna się wygaszanie (dopisek do D-41).
- Etap S2-3 kończył się równo z ostatnim słowem kwestii L2-04, więc gracz nie miał już chwili, żeby spojrzeć na kartki po zdaniu, które mówi, czym są. Etap kończy się teraz 2,5 s po tej kwestii (D-79).
- W pierwszym układzie ramy wisiały tam, gdzie z miejsca startu zasłaniały je dymki rozmówców. Wiszą teraz 0,9 m w lewo i 2,65 m w prawo od osi bramy (D-82).
- Automat ustawiał głowę emulatora skokiem, żeby zrobić zbliżenie. Aplikacja brała to za przestawienie gogli i ustawiała scenę na nowo, więc zbliżenia pokazywały co innego niż zamierzałem. Automat przesuwa teraz głowę małymi krokami. To błąd narzędzia, nie aplikacji.
- Kontrola „patrzy 65° w prawo” miała w automacie zły znak kąta i raz podała fałszywy błąd. Poprawione w automacie.
- Pierwszy komplet przebiegów przerwałem po znalezieniu podpowiedzi migającej przy zmianie etapu. Po tej poprawce i po zmianie odległego megafonu (D-83) uruchomiłem serwer od nowa i powtórzyłem wszystkie przebiegi. Wyniki w tabeli pochodzą z powtórki.

Czego te kontrole nie mówią i co potwierdzi dopiero test w goglach: czy kwiaty i ramy widać z miejsca gracza i czy w ramach niczego nie da się rozpoznać; czy poświaty trzymają się lamp także przy ruchu głową; czy gracz zauważa kartki bez podpowiedzi; czy widok pod bramą, bokiem do bramy, nie myli; czy wezwanie słychać od strony głośników; czy odległy megafon słychać w tle i czy nie da się w nim rozróżnić słów; czy napisy przy kracie czyta się wygodnie, choć leżą na wierzchu prętów; czy czekanie po odłożeniu sekcji przestało się dłużyć; co mruga w połowie drogi w scenie 1; płynność sceny 2 z wystrojem bramy.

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
| 1 | Otwórz adres aplikacji z dopiskiem `?debug=1`. Przeczytaj stopkę. Jeśli w ramce „Do raportu z testu” pod przyciskiem „Wejdź do VR” są wiersze zaczynające się od „wynik ·”, przepisz z nich liczby. | Stopka: „wydanie v0.3” i siedmioznakowy skrót commita. Pod przyciskiem jest ramka „Do raportu z testu”. Wiersze „wynik · test” i „wynik · scena1” to liczby z poprzedniego testu, o ile gogle je zachowały. | Stopka: „nie rozumiem o co chodzi, przy skończeniu następnej wersji napisz krótką wiadomość jak to ustawić”. Wiersze „wynik ·”: pole puste. |
| 2 | Wybierz kartę „Scena testowa” i naciśnij „Wejdź do VR”. Przeczytaj tablicę „Zanim zaczniesz”. Trzymaj prawy kontroler tam, gdzie chcesz mieć dźwignię, i naciśnij spust. Potem chwyć żółtą gałkę i pchnij ją od siebie. | Tablica „Zanim zaczniesz” jest czytelna i stoi przed tobą. Po naciśnięciu spustu obraz się rozjaśnia, a gałka jest przy prawej dłoni. Sięgasz do niej bez pochylania się. Znacznik robi się zielony. | „Tablica „Zanim zaczniesz” czytelna: TAK. Gałka przy dłoni po naciśnięciu spustu: TAK” |
| 3 | Wskaż przycisk „Próba dźwięku i napisów” i naciśnij spust. | Lektor robi po każdym zdaniu wyraźną przerwę, a napisy zmieniają się razem z głosem. Oceń przerwy: za krótkie, dobre albo za długie. | „Przerwy między zdaniami lektora: dobre. Napisy: razem z głosem” |
| 4 | Zostań w scenie co najmniej 30 s. Spójrz na tablicę „Pomiar do raportu” po prawej stronie tablicy głównej. Potem wybierz przycisk „Wróć do ekranu startowego” i przepisz pierwszy wiersz z ramki „Do raportu z testu”. | Wiersz ma postać „Scena testowa: średnio … kl./s · 1% najgorszych … · … Hz”. Średnio co najmniej 72 kl./s. | „Wiersz z ramki: Scena testowa: nie pojawiła się”. Bez liczb. |
| 5 | Usiądź na krześle. Wybierz kartę „Scena 1” i naciśnij „Wejdź do VR”. Przy tablicy „Zanim zaczniesz” usiądź prosto, trzymaj oba kontrolery tam, gdzie chcesz mieć dźwignie, i naciśnij spust. | Siedzisz w kabinie żurawia wysoko nad stocznią. Podłoga kabiny jest na wysokości prawdziwej podłogi, horyzont stoi nieruchomo, a żółte gałki OBRÓT i WYSIĘG są przy dłoniach. Odpowiedz osobno: kabina, podłoga, gałki (dobrze, za daleko, za blisko, za nisko albo za wysoko). | „Kabina wokół mnie: TAK / NIE]. Podłoga kabiny na wysokości prawdziwej podłogi: TAK. Horyzont nieruchomy: TAK. Gałki OBRÓT i WYSIĘG przy dłoniach: TAK. Użyłem przycisku Meta: TAK”. W polu „Kabina wokół mnie” nie ma wyboru. |
| 6 | Posłuchaj lektora. Potem wypróbuj po kolei OBRÓT, WYSIĘG i HAK. | Napisy stoją na progu okna przed tobą. Po lektorze jest tam tablica „Wypróbuj trzy dźwignie” z licznikiem do „Sprawdzone: 3 z 3”. Potem obraz na chwilę ciemnieje i sekcja kadłuba wisi na haku. Na placu, za sekcją, stoi sygnalista z pomarańczowymi tarczami, a obok niego żółte strzałki pokazują w prawo. | „Co robi każda dźwignia, własnymi słowami: OBRÓT [ steruje całością prawo lewo], WYSIĘG [ przesuwa przód tył ], HAK [ przesuwa góra dół]. Napisy lektora czytelne: TAK. Sygnalista i strzałki widoczne i zrozumiałe: NIE, mało intuicyjne” |
| 7 | Przez 20 s nie ruszaj dźwigni. | Po kilkunastu sekundach na progu okna pojawia się tablica „OBRÓT w prawo”, a gałka OBRÓT pulsuje światłem. | „Podpowiedź „OBRÓT w prawo” i pulsująca gałka po kilkunastu sekundach: TAK” |
| 8 | Trzymaj OBRÓT w prawo. | W połowie drogi, gdy brama jest na wprost, obraz na chwilę ciemnieje. Lektor mówi dalej, a z oddali słychać syrenę. Oceń syrenę: za cicha, dobra albo za głośna. | „Wygaszenie obrazu w połowie drogi: przeszkadza. Syrena: dobra” |
| 9 | Ustaw sekcję nad żółtą ramą na pochylni: OBRÓT, w razie potrzeby WYSIĘG od siebie. Potem HAK w dół, aż sekcja siądzie, i puść dźwignie. | Dwa tony, krótka wibracja, rama robi się zielona, na progu okna stoi „Sekcja leży na podporach.” Po wypowiedziach lektora pojawia się plansza końcowa. Jeśli nie zdążysz w 75 s, scena kładzie sekcję sama. | „Odłożenie sekcji: sam. Potwierdzenie (dwa tony, zielona rama, napis): nie wiem. Plansza końcowa czytelna: TAK, za wysoko” |
| 10 | Na planszy wybierz „Dalej”. Z ramki „Do raportu z testu” przepisz pierwszy wiersz i, z drobnego wiersza pod nim, wartość „oczy … m nad podłogą”. Oceń nudności w skali 0–3, gdzie 0 to brak, a 3 to silne. | Wiersz ma postać „Scena 1: średnio … kl./s · 1% najgorszych … · … Hz”. Średnio co najmniej 72 kl./s. Nudności 0 albo 1. | „Wiersz z ramki: brak informacji. Z drobnego wiersza: oczy [ 1 ] m nad podłogą · pulpity [ ]. Nudności 0–3: [ 0 ]” |

W tym wydaniu nie ma jeszcze ludzi ani odgłosów stoczni, choć lektor mówi o pochodzie. Wejdą w następnym cyklu. Obraz ciemnieje na chwilę przy każdej zmianie etapu; tak ma być.

**Raport studenta z 26 grudnia 2026 r., godz. 11.59**, wydanie v0.3:

- Czas studenta zużyty do tej pory: 0:30. Limity z protokołu: K0 do 0:45, K1 do 1:45.
- Komunikaty błędów: brak. Inne uwagi: brak.
- Wdrożony był commit `b35baaa`; to jedyne wdrożenie wydania v0.3.
- Odpowiedzi na pytania z cyklu 3. Pierwsza: „„Przerwy między zadaniami” to przerwy między zdaniami lektora: TAK. Wydłużanie przerw przy odtwarzaniu jest dozwolone: TAK”. Ta odpowiedź dodaje nową informację, więc jest w `docs/pakiet/UZUPELNIENIA.md` (Z-04 w `docs/DECYZJE.md`). Druga: w kroku 5 poprzedniego testu „kabina po bokach lekko "flickuje"” (Z-05).
- Pole „Stopka strony”: student napisał, że nie rozumie, o co chodzi, i poprosił o krótką wiadomość, jak to ustawić. Niczego nie trzeba ustawiać. Od wydania v0.4 numer wydania i skrót commita stoją w pierwszym wierszu ramki „Do raportu z testu” (D-48), a lista następnego testu nie używa słowa „stopka”.
- „oczy [ 1 ] m nad podłogą”: raport nie mówi, skąd pochodzi ta liczba, bo wiersza w ramce nie było. Przyjmuję ją jako przybliżoną. Kabina i pulpity ustawiają się według zmierzonej wysokości oczu i miejsca dłoni (D-35), więc niższa pozycja nie wymaga zmiany w kabinie. Według oczu ustawia się teraz także plansza końcowa (D-52).
- „Użyłem przycisku Meta: TAK”: raport nie mówi, po co. Następny test o to pyta.

**Wynik K0: nadal niepotwierdzony, bez tagu `k0`.** To trzeci raport bez liczby klatek ze sceny testowej (krok 4: „nie pojawiła się”). Przyczyna leży po mojej stronie: ramkę z liczbami pokazywał tylko dopisek `?debug=1` w adresie albo drobny odnośnik w stopce. Od wydania v0.4 ramka jest widoczna zawsze (D-48). Pomiary zapisywały się w przeglądarce gogli także bez trybu diagnostycznego, więc liczby z testu wydania v0.3 mogą się pokazać w ramce po otwarciu wydania v0.4. Następny test prosi o ich przepisanie.

**Wynik K1: zaliczony 26 grudnia 2026 r. Commit punktu kontrolnego: `b35baaa`**, czyli wydanie v0.3, które student testował. Wysłanie tagu `k1` ze środowiska wykonawcy serwer odrzucił, więc według `05_PROTOKOL_PRACY.md` tag na tym commicie zakłada student albo, po jego zgodzie, wykonawca. Warunek z `docs/PLAN.md`: „kabina na wysokości bez nudności, dźwignie zrozumiałe bez pomocy, ładunek przeniesiony z placu na podpory”.

- Kabina na wysokości bez nudności: podłoga kabiny na wysokości prawdziwej podłogi TAK, horyzont nieruchomy TAK, nudności 0.
- Dźwignie zrozumiałe bez pomocy: student opisał własnymi słowami, co robi każda z trzech dźwigni, i wszystkie trzy opisy są trafne. Gałki przy dłoniach: TAK.
- Ładunek przeniesiony z placu na podpory: „Odłożenie sekcji: sam”.

Sprawy, które zostają otwarte mimo zaliczenia: pole „Kabina wokół mnie” jest bez wyboru; boki kabiny migały (poprawka D-47); sygnalista i strzałki były niezrozumiałe (T17, poprawka D-49); nie ma liczb płynności (T18). Wszystkie cztery wracają w teście pierwszej części K2.

Ocena zadań po tym raporcie:

| Zadanie | Co mówi raport | Stan |
| --- | --- | --- |
| T08, liczby ze sceny testowej | „nie pojawiła się” | Do testu po raz czwarty. Poprawka D-48. |
| T10, automat etapów | Scena przeszła z etapu do etapu aż do planszy. Adresu z `?skip=` test nie obejmował. | Potwierdzone w części. `?skip=` i przebieg bez ruchu gracza sprawdzone w emulatorze. |
| T11, kabina i wysokość oczu | Podłoga TAK, horyzont TAK, nudności 0. „Kabina wokół mnie” bez wyboru. Boki kabiny migały. Wysokości oczu nad ziemią raport nie podaje. | Zaliczone w części potrzebnej do K1. Migotanie poprawione (D-47); pytanie o kabinę i o wysokość wraca w następnym teście. |
| T14, dźwignie | Trzy trafne opisy. Gałki przy dłoniach: TAK. | Zaliczone. |
| T15, ładunek | „Odłożenie sekcji: sam”. Potwierdzenie: „nie wiem”. | Przeniesienie i odłożenie zaliczone. Potwierdzenie poprawione (D-51), do ponownego testu. |
| T16, pomoc | Podpowiedź „OBRÓT w prawo” i pulsująca gałka: TAK. Powtórki polecenia i dokończenia przez scenę test nie pokazał, bo student odłożył sekcję sam. | Podpowiedź zaliczona. Powtórka i dokończenie sprawdzone w emulatorze. |
| T17, sygnalista | „NIE, mało intuicyjne” | Niezaliczone. Poprawka D-49, ponowny test. |
| T18, płynność | Bez liczb. | Do ponownego testu (D-48). |
| T19, lektor i napisy w etapie S1-1 | Napisy lektora czytelne: TAK. Przerwy między zdaniami: dobre. | Zaliczone. |
| T20, transport | Student przeniósł sekcję sam, ale sygnalista go nie prowadził. | Potwierdzone w części. Prowadzenie poprawione (D-49). |
| T21, część z syreną | „Syrena: dobra” | Syrena zaliczona. Ludzie i cichnące odgłosy pracy są w wydaniu v0.4, do testu. |
| T23, plansza końcowa | „TAK, za wysoko” | Czytelność potwierdzona. Wysokość poprawiona (D-52), do ponownego testu. |

Co poprawiłem po tym raporcie:

| Uwaga | Poprawka | Decyzja |
| --- | --- | --- |
| Liczby się nie pojawiły; pole „stopka” niezrozumiałe | Ramka „Do raportu z testu” jest widoczna zawsze, a jej pierwszy wiersz to numer wydania i skrót commita. Tablica pomiaru w scenie testowej i wiersz pomiaru na planszy końcowej też są widoczne bez dopisków w adresie. | D-48 |
| „kabina po bokach lekko "flickuje"” | Pełna rozdzielczość w całym polu widzenia. Obniżona rozdzielczość brzegów wraca dopiero wtedy, gdy scena nie nadąża nawet przy 72 Hz. | D-47 |
| Sygnalista i strzałki „mało intuicyjne” | Sygnalista stoi po lewej stronie wiszącej sekcji. Od niego do ramy na pochylni biegnie po ziemi rząd żółtych strzałek z falą jasności w stronę celu. | D-49 |
| Wygaszenie w połowie drogi „przeszkadza” | Ściemnienie i rozjaśnienie przy tej jednej zmianie etapu trwają po 0,15 s zamiast 0,4 s. | D-50 |
| Potwierdzenie odłożenia: „nie wiem” | Zielony znak „✓” nad sekcją, zielona rama, uderzenie stali i dwa tony, których lektor nie ścisza, dłuższa wibracja i zielony napis od razu, także gdy mówi lektor. | D-51 |
| Plansza końcowa „za wysoko” | Plansza stoi w kabinie, 1,22 m przed fotelem, ze środkiem 6 cm poniżej zmierzonych oczu gracza. | D-52 |
| Przerwy między zdaniami „dobre”; wydłużanie dozwolone | Bez zmiany. Odpowiedź wpisana do `docs/pakiet/UZUPELNIENIA.md`. | D-38, Z-04 |
| Syrena „dobra” | Bez zmiany. | D-46 |
| „Użyłem przycisku Meta: TAK” | Bez zmiany. Następny test pyta, po co. | D-37 |

### K2, część pierwsza: ludzie, pochód, odgłosy stoczni (T21, T22, T24, T25), pełne przejście sceny 1 (T26, T27), poprawki po teście K1 i liczby brakujące do K0

Test do 10 minut, wydanie v0.4. Adres aplikacji bez żadnych dopisków. Usiądź na krześle obrotowym.

| Nr | Krok w goglach | Oczekiwany wynik | Wynik |
| --- | --- | --- | --- |
| 1 | Otwórz adres aplikacji. Pod przyciskiem „Wejdź do VR” jest ramka „Do raportu z testu”. Przepisz jej pierwszy wiersz. Jeśli niżej są już wiersze z liczbami, przepisz te, które zaczynają się od „Scena testowa:” i „Scena 1:”. | Pierwszy wiersz: „wydanie v0.4” i siedem znaków. Wiersze z liczbami, jeśli są, to pomiary z poprzedniego testu. | Pierwszy wiersz ramki: „brak”. Liczby sprzed testu: „brak”. Ramka była w oknie przeglądarki gogli poniżej dolnej krawędzi (D-57). |
| 2 | Wybierz kartę „Scena testowa” i naciśnij „Wejdź do VR”. Przy tablicy „Zanim zaczniesz” naciśnij spust. Zostań w scenie 30 s. Potem wybierz przycisk „Wróć do ekranu startowego” i przepisz z ramki górny wiersz z liczbami. | Wiersz ma postać „Scena testowa: średnio … kl./s · 1% najgorszych … · … Hz”. Średnio co najmniej 72 kl./s. | „brak” |
| 3 | Usiądź. Wybierz kartę „Scena 1” i naciśnij „Wejdź do VR”. Trzymaj kontrolery tam, gdzie chcesz mieć dźwignie, i naciśnij spust. Słuchając lektora, rozejrzyj się w lewo i w prawo, a potem spójrz w dół. | Kabina jest wokół ciebie ze wszystkich stron, jej podłoga jest na wysokości prawdziwej podłogi, a horyzont stoi nieruchomo. Ramy okien po bokach nie migają, ani przy nieruchomej głowie, ani w ruchu. W dole, przy sekcjach na placu, stoją i chodzą ludzie w żółtych kaskach. Słychać stukanie młotów i szum maszyn. Jeśli użyjesz przycisku Meta, napisz po co. | Siedzę w kabinie, podłoga pod stopami, horyzont nieruchomy: T. Ramy okien po bokach migają: N. W dole widać ludzi przy pracy: T. Przycisk Meta: N. |
| 4 | Wypróbuj trzy dźwignie. Po krótkim ściemnieniu sekcja wisi na haku. Spójrz w dół przez okno między pulpitami. | Po lewej stronie sekcji stoi sygnalista z pomarańczowymi tarczami i pokazuje rękami w prawo. Od niego w prawo biegnie po ziemi rząd żółtych strzałek. Bez pomocy wiesz, dokąd prowadzić sekcję. | Rozumiem bez pomocy, jak chwycić dźwignie i co robi każda z nich: T. Sygnalista i strzałki, bez pomocy wiem, dokąd prowadzić sekcję: T. |
| 5 | Trzymaj OBRÓT w prawo i prowadź sekcję wzdłuż strzałek. | W połowie drogi obraz mrugnie, krócej niż w poprzednim teście. Odgłosy pracy cichną, ludzie odchodzą od pracy i zbierają się w grupach, z oddali słychać syrenę. Oceń mrugnięcie: przeszkadza albo nie przeszkadza. | Mrugnięcie: „przeszkadza”. Słyszę, jak cichną odgłosy pracy, a potem syrenę z oddali: T. Ludzie zbierają się w grupach: T. |
| 6 | Doprowadź sekcję nad żółtą ramę na pochylni, tam gdzie kończy się rząd strzałek. Poczekaj, aż lektor powie „…i zatrzymaj żuraw”, i posłuchaj jeszcze ok. 10 s. Potem opuść sekcję dźwignią HAK i puść dźwignie. | Po słowach lektora z lewej strony, od bramy, dochodzi cichy głos z głośników; nie da się w nim zrozumieć żadnego słowa. Gdy sekcja siada: nad nią wyskakuje duży zielony znak „✓”, rama robi się zielona, słychać uderzenie i dwa tony, kontrolery drżą, a nad progiem okna stoi zielony napis „Sekcja leży na podporach.” Jeśli nie zdążysz w 75 s, scena kładzie sekcję sama. | Głos z głośników: „słyszę bez słów”. Sekcję odłożyłem: „sam”. Zauważyłem potwierdzenie odłożenia: T. Ładunek daje się przenieść i odłożyć, a gdy nie wychodzi, scena pomaga: T. |
| 7 | Po ściemnieniu żuraw stoi zwrócony w stronę bramy. Przez ok. 45 s patrz przed siebie i w dół. Niczego nie musisz robić. | Drogą w stronę bramy idzie pochód. Z boków dochodzą do niego ludzie, a na placu przed bramą, w oddali, rośnie tłum. Słychać kroki i gwar. Obraz nie szarpie. | Widzę pochód idący w stronę bramy: T. Słychać kroki i gwar: T. |
| 8 | Przeczytaj planszę końcową. Potem wybierz „Dalej”. | Plansza stoi przed tobą na wysokości oczu i czytasz ją bez zadzierania głowy. Oceń wysokość: dobrze, za wysoko albo za nisko. Każda wypowiedź lektora w scenie miała napisy. | Plansza końcowa stoi: „dobrze”. Lektor i plansza zgodne co do słowa, wszystko ma napisy: T. |
| 9 | Z ramki „Do raportu z testu” przepisz górny wiersz z liczbami i, z drobnego wiersza pod nim, słowa po „brzegi obrazu:”. | Wiersz ma postać „Scena 1: średnio … kl./s · 1% najgorszych … · … Hz”. Średnio co najmniej 72 kl./s. „brzegi obrazu: pełna rozdzielczość”. | W raporcie trzy wiersze: „Scena 1: srednio 89,9”, „1% najgorszych 68,3”, „rysowanie do 27”. Częstotliwości odświeżania i słów po „brzegi obrazu:” raport nie podaje. |
| 10 | Oceń nudności w skali 0–3, gdzie 0 to brak, a 3 to silne. Zapisz komunikaty błędów, jeśli były. | Nudności 0 albo 1. Bez komunikatów błędów. | Nudności: 0. Przez całą scenę nie mam nudności i obraz nie szarpie: T. Komunikaty błędów: brak. Uwagi: brak. |

Wygląd ludzi, trasa pochodu i dźwięki tła są w wersji roboczej: postacie z prostych brył, dźwięk syntetyzowany. Po zmianie etapu obraz ciemnieje na chwilę; tak ma być.

Ten test jest pełnym przejściem sceny 1. Raport odpowiada dodatkowo TAK albo NIE na siedem punktów listy „Test odbioru sceny 1” z `03_SCENY.md`; wyniki wpiszę do tabeli niżej. Jeśli wszystkie punkty mają TAK, a scena 1 ma średnio co najmniej 72 kl./s i 1% najgorszych co najmniej 60, K2 jest zaliczony (T26, T27).

Raport ma układ formularza, który wysłałem studentowi 28 grudnia 2026 r. o 16.02, gdy poprosił o instrukcję krok po kroku i szablon do uzupełnienia. Punkty formularza odpowiadają krokom tabeli. Ta wymiana nie była cyklem: niczego nie zmieniłem w repozytorium ani we wdrożonej stronie.

**Raport studenta z 28 grudnia 2026 r., godz. 17.20**, wydanie v0.4, commit `be1e799`:

- Czas studenta zużyty do tej pory: pole puste. Ostatnia znana wartość to 0:30 z 26 grudnia.
- Liczby sceny 1: średnio 89,9 kl./s, 1% najgorszych 68,3, „rysowanie do 27”. Taki układ słów ma wiersz „Pomiar sceny” na planszy końcowej, więc student przepisał je w goglach. Częstotliwości odświeżania raport nie podaje.
- Wiersz wydania i liczby sceny testowej: „brak”.
- Komunikaty błędów: brak. Nudności: 0. Przycisku Meta student nie użył.

**Wynik K2: zaliczony 28 grudnia 2026 r. Commit punktu kontrolnego: `be1e799`** (wydanie v0.4, które student testował). Warunek z `docs/PLAN.md` to zadania T26 i T27.

- T26: student przeszedł scenę 1 od ekranu startowego do planszy końcowej bez pomocy z zewnątrz i sam odłożył sekcję. Wszystkie siedem punktów listy „Test odbioru sceny 1” ma odpowiedź T; tabela jest niżej.
- T27: średnio 89,9 kl./s przy wymaganych 72 i 1% najgorszych 68,3 przy wymaganych 60. Wywołań rysowania najwyżej 27 przy limicie 100.
- Tag `k2`: środowisko wykonawcy nie może wysłać tagu, tak jak przy `k1`. Według `05_PROTOKOL_PRACY.md` podaję więc skrót commita, a tag zakłada student.
- Mimo zaliczenia jedna uwaga zostaje otwarta: mrugnięcie w połowie drogi „przeszkadza”. Poprawka: D-59.

**Wynik K0: nadal niepotwierdzony, bez tagu `k0`.** Brakuje jednej liczby: średniej liczby klatek w scenie testowej. Scena 1 jest cięższa od testowej i ma 89,9 kl./s, więc kłopotu z płynnością się nie spodziewam. Warunek z planu mówi jednak o pomiarze sceny testowej i nie zastępuję go domysłem. Przyczyna leżała po mojej stronie: ramka z liczbami była w oknie przeglądarki gogli poniżej dolnej krawędzi, a tablica pomiaru w scenie testowej stała z boku (D-57). Liczbę zbiera pierwszy krok następnego testu.

Co poprawiłem po tym raporcie:

| Uwaga | Poprawka | Decyzja |
| --- | --- | --- |
| Wiersz wydania i wcześniejsze liczby: „brak” | Ramka „Do raportu z testu” stoi u góry strony, obok tytułu, i ma tabelę z jednym wierszem na scenę. Po scenie strona staje przewinięta do góry. | D-57 |
| Liczby sceny testowej: „brak” | Liczby stoją w jednym wierszu pod tablicą główną, na wprost gracza. | D-57 |
| Mrugnięcie w połowie drogi „przeszkadza”, drugi raz | Przygasa tylko świat za oknami; kabina, dźwignie i napisy zostają widoczne. | D-59 |
| Czas studenta: pole puste | Formularz następnego raportu ma to pole na początku, z przykładem zapisu. | – |
| Głos z głośników: „słyszę bez słów” | Bez zmiany; tak ma być. | D-56 |
| Pozostałe punkty: T | Bez zmiany. | – |

### K2: lista „Test odbioru sceny 1” z `03_SCENY.md`

| Punkt listy | Wynik |
| --- | --- |
| Po wejściu siedzę w kabinie, podłoga jest pod stopami, horyzont stoi nieruchomo. | TAK (28 grudnia 2026 r.). Ramy okien po bokach już nie migają. |
| Rozumiem bez pomocy, jak chwycić dźwignie i co robi każda z nich. | TAK (28 grudnia 2026 r.). Wcześniej: chwyt bez pomocy (25 grudnia) i trzy trafne opisy dźwigni własnymi słowami (26 grudnia). |
| Ładunek daje się przenieść i odłożyć. Gdy mi nie wychodzi, scena pomaga i idzie dalej. | TAK (28 grudnia 2026 r.). Sekcję student odłożył sam, bez pomocy sceny; dokończenie przez scenę po 75 s sprawdzone w emulatorze. |
| Słyszę, jak cichną odgłosy pracy, a potem syrenę z oddali. | TAK (28 grudnia 2026 r.) |
| Widzę pochód idący w stronę bramy. | TAK (28 grudnia 2026 r.); słychać kroki i gwar |
| Lektor i plansza zgadzają się co do słowa z tym dokumentem. Wszystko ma napisy. | TAK (28 grudnia 2026 r.). Zgodność znak po znaku potwierdza też kontrola automatyczna. |
| Przez całą scenę nie mam nudności i obraz nie szarpie. | TAK (28 grudnia 2026 r.): nudności 0, średnio 89,9 kl./s, 1% najgorszych 68,3 |

Wynik: siedem punktów z siedmiu ma odpowiedź TAK, w wydaniu v0.4.

### K3, część pierwsza: przestrzeń sceny 2, światło zmierzchu, tłum (T28–T30), liczba brakująca do K0, zmiana etapu w połowie drogi

Test do 10 minut, wydanie v0.5. Adres aplikacji bez żadnych dopisków.

| Nr | Krok w goglach | Oczekiwany wynik | Wynik |
| --- | --- | --- | --- |
| 1 | Otwórz adres aplikacji. U góry strony, po prawej stronie tytułu, jest ramka „Do raportu z testu”. | W ramce stoi „wydanie v0.5” i tabela z wierszami „Scena 1”, „Scena 2” i „Scena testowa”. Widać ją bez przewijania. | W ramce stoi „wydanie v0.5”: T. |
| 2 | Wybierz kartę „Scena testowa” i naciśnij „Wejdź do VR”. Przy tablicy „Zanim zaczniesz” naciśnij spust. Zostań w scenie 30 s i spójrz pod tablicę. Potem wskaż przycisk „Wróć do ekranu startowego” i naciśnij spust. | Po 10 s pod tablicą stoi wiersz „Do raportu: średnio … kl./s · 1% najgorszych … · … Hz”. Po wyjściu te same liczby są w tabeli, w wierszu „Scena testowa”. Średnio co najmniej 72 kl./s. | Średnio 89,9 kl./s, 1% najgorszych 77,7. Kolumna „odświeżanie”: „brak info”. Wiersz „Do raportu:” z liczbami pod tablicą: T. |
| 3 | Wybierz kartę „Scena 2” i naciśnij „Wejdź do VR”. Stań albo usiądź, patrz prosto przed siebie i naciśnij spust. Przez minutę rozglądaj się: przed siebie, w prawo, w górę, za siebie. | Stoisz ok. 5 m przed zamkniętą bramą z prętów. Na bramie jest wianek kolorowych żarówek, za bramą stoją stoczniowcy w kaskach. Dookoła stoją ludzie; najbliżsi ok. 2 m od ciebie, nikt nie stoi w twoim miejscu. Po prawej jest budynek z dwiema jasnymi płytami, na których nie da się niczego przeczytać, a obok słup z dwoma głośnikami. Jest wieczór: granatowe niebo, ciepłe światło lamp. Nic nie błyska, obraz nie szarpie. | Oglądane na stojąco i na siedząco („oba”). Stoję ok. 5 m przed zamkniętą bramą i mogę się obracać w miejscu: T. Proporcje bramy, budynku i ludzi naturalne: T. Kolorowe żarówki na bramie: T. Na jasnych płytach nie da się niczego przeczytać: T. Jest wieczór, a wszystko, co ważne, widać wyraźnie: T. Nic nie błyska i nie miga: „migają fryzury mężczyzn”. Stoję w tłumie i nikt nie stoi w moim miejscu: T. Najbliżsi ludzie stoją: „dobrze”. |
| 4 | Spójrz w dół przed siebie, na pulpit „Podgląd sceny 2”. Wskaż przycisk „Wróć do ekranu startowego” i naciśnij spust. | Na pulpicie stoi wiersz „Do raportu:” z liczbami. Po wyjściu tabela ma liczby w wierszu „Scena 2”. Średnio co najmniej 72 kl./s. | Średnio 89,9 kl./s, 1% najgorszych 72,8. Przycisk „Wróć do ekranu startowego” zadziałał: T. |
| 5 | Usiądź. Wybierz kartę „Scena 1” i naciśnij „Wejdź do VR”. Naciśnij spust, wypróbuj trzy dźwignie, a potem trzymaj OBRÓT w prawo i prowadź sekcję wzdłuż strzałek. Po zmianie w połowie drogi przytrzymaj przez sekundę przycisk B albo Y i wybierz „Wróć do ekranu startowego”. | W połowie drogi świat za oknami przygasa na niecałą sekundę. Kabina, dźwignie i napisy są przez cały czas widoczne. Oceń: przeszkadza albo nie przeszkadza. | Przygaszenie świata za oknami: „przeszkadza”. Kabina i dźwignie cały czas widoczne: T. |
| 6 | Przepisz z tabeli na stronie liczby z wierszy „Scena testowa” i „Scena 2”. Oceń nudności w skali 0–3. Zapisz komunikaty błędów, jeśli były. | Nudności 0 albo 1. Bez komunikatów błędów. | Nudności: 1.5. Komunikaty błędów: brak. Uwagi: „1. dzwiek przy zbieraniu sie ludzi brzmi jak kosmita 2. chód tłumu brzmi jak nieprzyjemne stukanie a nie jak chód”. |

Scena 2 jest podglądem: nie ma w niej jeszcze lektora, rozmów, paczki ani dźwięku, a na bramie brakuje kwiatów i dwóch ram. Postacie są z prostych brył.

Po tym teście: jeśli scena testowa ma średnio co najmniej 72 kl./s, K0 jest zaliczony i dostaje tag. Zadania T28–T30 są zaliczone, gdy odpowiedzi w kroku 3 są zgodne z oczekiwanym wynikiem, a scena 2 ma średnio co najmniej 72 kl./s. Punkt K3 zamknie druga część: rozmówcy i paczka (T31, T32).

**Raport studenta z 28 grudnia 2026 r., godz. 22.10**, wydanie v0.5, commit `e013b73`:

- Czas studenta zużyty do tej pory: pole puste, drugi raz z rzędu. Ostatnia znana wartość to 0:30 z 26 grudnia.
- Tag `k2`: „T”. Sprawdziłem: tag `k2` wskazuje commit `be1e799`.
- Liczby: scena testowa średnio 89,9 kl./s i 1% najgorszych 77,7; scena 2 średnio 89,9 kl./s i 1% najgorszych 72,8. Częstotliwości odświeżania raport nie podaje: w kolumnie „odświeżanie” przy scenie testowej stało „brak info”. Średnia 89,9 kl./s odpowiada odświeżaniu 90 Hz, o które aplikacja prosi (D-06); to mój wniosek z liczb, a nie odczyt.
- Scenę 2 student oglądał na stojąco i na siedząco („oba”).
- Nudności: 1.5. W trzech poprzednich raportach było 0. Formularz pytał o nudności raz, po trzech scenach, więc nie wiem, która je wywołała.
- Komunikaty błędów: brak.
- Uwagi: „1. dzwiek przy zbieraniu sie ludzi brzmi jak kosmita 2. chód tłumu brzmi jak nieprzyjemne stukanie a nie jak chód”. Obie dotyczą sceny 1.

**Wynik K0: zaliczony 28 grudnia 2026 r. Commit punktu kontrolnego: `e013b73`** (wydanie v0.5, które student testował). Warunek z `docs/PLAN.md` to T04–T08 potwierdzone w goglach, średnio co najmniej 72 kl./s w scenie testowej i brak błędów JavaScript.

- T04–T07 są potwierdzone od 24 grudnia. T08: scena testowa ma średnio 89,9 kl./s przy wymaganych 72, a 1% najgorszych to 77,7. Żaden z pięciu raportów nie zgłosił komunikatu błędu.
- Tag `k0`: środowisko wykonawcy nie może wysłać tagu, tak jak przy `k1` i `k2`. Według `05_PROTOKOL_PRACY.md` podaję więc skrót commita, a tag zakłada student.
- Tag `k0` wypada na commicie późniejszym niż `k1` i `k2`, bo liczba ze sceny testowej dotarła dopiero w piątym raporcie. Przyczyny leżały po mojej stronie i są opisane we wpisach „Wynik K0” wyżej.

**Wynik pierwszej części K3: zadania T28–T30 zaliczone 28 grudnia 2026 r., z jedną poprawką.**

- T28, przestrzeń: stoję ok. 5 m przed zamkniętą bramą i mogę się obracać w miejscu: T. Proporcje naturalne: T. Na jasnych płytach nie da się niczego przeczytać: T.
- T29, światło: jest wieczór, a wszystko, co ważne, widać wyraźnie: T. Na pytanie „Nic nie błyska i nie miga” odpowiedź brzmi: „migają fryzury mężczyzn”. To błąd brył postaci, a nie światła; poprawiony w wydaniu v0.6 (D-62).
- T30, tłum: nikt nie stoi w miejscu gracza: T. Najbliżsi ludzie stoją „dobrze”. Z 310 postaciami scena ma średnio 89,9 kl./s przy wymaganych 72 i 1% najgorszych 72,8 przy wymaganych 60.
- Punkt K3 zamknie druga część: rozmówcy i paczka (T31, T32), w wydaniu v0.6.
- Nudności 1.5 nie mieszczą się w oczekiwanym wyniku (0 albo 1). Migotanie fryzur w całym tłumie uważam za prawdopodobną przyczynę; to mój domysł, raport tego nie mówi. Następny test ma dwie krótkie sesje i pyta o nudności po każdej scenie osobno.

Co poprawiłem po tym raporcie:

| Uwaga | Poprawka | Decyzja |
| --- | --- | --- |
| „migają fryzury mężczyzn” | Przód bryły włosów leżał w jednej płaszczyźnie z czołem. Głowa kończy się teraz tam, gdzie zaczynają się włosy; poprawione obie sylwetki mieszkańców. | D-62 |
| Kolumna „odświeżanie”: „brak info” | Komórka zawsze ma wartość: częstotliwość podaną przez gogle, ocenioną z czasów klatek albo napis „gogle nie podały”. | D-68 |
| Przygaszenie świata za oknami w połowie drogi: „przeszkadza”, trzecia taka odpowiedź | Zmiana etapu S1-2 → S1-3 nie zmienia obrazu. To świadome odstępstwo od zdania „Zmiany etapów i scen odbywają się przez wygaszenie obrazu” z `03_SCENY.md`, w tym jednym miejscu. | D-66 |
| „dzwiek przy zbieraniu sie ludzi brzmi jak kosmita” | Syntetyczny głos z głośników zniknął ze sceny 1. Przy zbieraniu się ludzi słychać cichy gwar z nagrania. | D-67 |
| „chód tłumu brzmi jak nieprzyjemne stukanie a nie jak chód” | Kroki i gwar pochodu pochodzą z nagrań wytworzonych generatorem, w limicie zasobów. | D-67 |
| Nudności 1.5 | Usunięte migotanie fryzur. Następny test: dwie krótkie sesje, pytanie o nudności po każdej scenie. | D-62 |
| Czas studenta: pole puste | Pole zostaje pierwszym wierszem formularza. | – |
| Pozostałe punkty: T | Bez zmiany. | – |

### K3, część druga: rozmówcy, paczka i krata (T31, T32), pierwszy pełny przebieg sceny 2 (T33–T37, T39), poprawki po teście pierwszej części

Test do 10 minut, wydanie v0.6. Adres aplikacji bez żadnych dopisków. Dwie krótkie sesje w goglach z przerwą: najpierw scena 2, potem scena 1.

| Nr | Krok w goglach | Oczekiwany wynik | Wynik |
| --- | --- | --- | --- |
| 1 | Otwórz adres aplikacji. U góry strony, po prawej stronie tytułu, jest ramka „Do raportu z testu”. | W ramce stoi „wydanie v0.6”. | W ramce stoi „wydanie v0.6”: T. |
| 2 | Wybierz kartę „Scena 2” i naciśnij „Wejdź do VR”. Stań albo usiądź, patrz prosto przed siebie i naciśnij spust. Słuchaj lektora i rozejrzyj się. | Stoisz w tłumie przed zamkniętą bramą. W lewej dłoni trzymasz paczkę. Słychać gwar tłumu. Fryzury ludzi nie migają. | Scenę 2 przeszedłem: „na siedząco”. Trzymam paczkę w lewej dłoni: T. Fryzury ludzi nadal migają: N. Gwar tłumu: „dobry”. |
| 3 | Po słowach „Zapytaj ludzi, jak wywołać kogoś ze stoczni” wskaż promieniem z prawego kontrolera osobę z jasnym dymkiem nad głową i naciśnij spust. | Jasne dymki z trzema kropkami są nad głowami kilkunastu osób; widać je bez podpowiedzi. Wskazana osoba jaśnieje, a jej dymek rośnie. Po spuście: krótki dźwięk, wibracja kontrolera, osoba odpowiada, a przed tobą stoją napisy. | Bez podpowiedzi widziałem, kogo mogę wskazać: T. Po wskazaniu i spuście było wyraźne potwierdzenie: T. Głosy ludzi i lektora są zrozumiałe na tle gwaru: T. |
| 4 | Wskaż stoczniowca w kasku za prętami bramy, po prawej stronie; jego dymek pulsuje. Naciśnij spust. | Stoczniowiec pyta o nazwisko i wydział, a po chwili potwierdza. Obraz gaśnie na chwilę i stoisz bliżej bramy. Jeśli nie zapytasz go w 75 s, odezwie się sam. | Stoczniowca przy bramie zapytałem: „sam”. Przeniesienie bliżej bramy i do kraty: „nie przeszkadza, tylko efekt światełek odstaje od lampek”. |
| 5 | Posłuchaj megafonu i rozejrzyj się po ludziach obok. | Wezwanie słychać z prawej strony, od słupa z głośnikami. W tłumie przechodzą z rąk do rąk jasne kartki, na których nic nie jest napisane. | Wezwanie z megafonu słychać: „z prawej”. Kartki w tłumie: „nie zauwazylem”. W odległym głosie z megafonu w tle da się rozróżnić słowa: „jeżeli chodzi o wywołanie to tak, innego nie”. |
| 6 | Obraz gaśnie na chwilę i stoisz przy kracie. Po słowach „Podaj mu paczkę przez kratę” wyciągnij lewą dłoń z paczką przed siebie, między pręty. | Stoczniowiec w kasku podchodzi do kraty i macha ręką. Paczka przelatuje do jego rąk: dźwięk, wibracja, brat dziękuje. Napisy stoją za prętami i dają się przeczytać. Jeśli nie podasz paczki w 45 s, scena zrobi to sama. | Od razu wiedziałem, kto jest bratem: T. Paczkę podałem: „sam”. Dłoń z paczką mieści się między prętami: T. Napisy za prętami dają się przeczytać: „średnio”. |
| 7 | Przeczytaj planszę końcową. Wskaż przycisk „Zakończ” i naciśnij spust. Zdejmij gogle. | Plansza stoi przed tobą na wysokości oczu. „Zakończ” wraca do ekranu startowego, a tabela u góry strony ma liczby w wierszu „Scena 2”. | Plansza końcowa jest czytelna, a „Zakończ” zadziałał: T. Nudności po scenie 2: 0. |
| 8 | Usiądź. Wybierz kartę „Scena 1” i naciśnij „Wejdź do VR”. Naciśnij spust, wypróbuj trzy dźwignie, a potem trzymaj OBRÓT w prawo i prowadź sekcję wzdłuż strzałek. | W połowie drogi obraz się nie zmienia: nie gaśnie i nie przygasa. Cichną odgłosy pracy, słychać cichy gwar ludzi, a potem syrenę. | W połowie drogi obraz: „mrugnał”. Ta zmiana etapu teraz: „nie przeszkadza”. Dźwięk przy zbieraniu się ludzi brzmi: „dobrze”. |
| 9 | Odłóż sekcję na żółtą ramę albo poczekaj, aż zrobi to scena. Potem przez 20 s patrz na pochód i słuchaj. | Słychać kroki wielu ludzi i gwar. Kroki brzmią jak chód, a nie jak stukanie. | Kroki pochodu brzmią: „jak chod”. Nudności po scenie 1: 0. |
| 10 | Przytrzymaj przez sekundę przycisk B albo Y i wybierz „Wróć do ekranu startowego”. Przepisz z tabeli liczby z wierszy „Scena 1” i „Scena 2”. Oceń nudności po scenie 2 i po scenie 1, każde w skali 0–3. | Średnio co najmniej 72 kl./s w obu scenach. Kolumna „odświeżanie” ma wartość. Nudności 0 albo 1. Bez komunikatów błędów. | Scena 2: średnio 89,9 kl./s, 1% najgorszych 69,2, odświeżanie „90Hz”. Scena 1: średnio 89,8 kl./s, 1% najgorszych 69,6, odświeżanie „90Hz”. Komunikaty błędów: brak. |

Scena 2 ma od tego wydania pełny przebieg, wcześniej niż w planie (D-69). Na bramie brakuje jeszcze kwiatów i dwóch ram (T38). Postacie są z prostych brył.

W etapie S1-3 sceny 1 obraz nie gaśnie przy zmianie etapu. To odstępstwo od `03_SCENY.md` opisuje D-66; test pyta, czy zmiana nadal przeszkadza i czy brak wygaszenia jest zauważalny.

Po tym teście: K3 jest zaliczony, gdy student bez podpowiedzi widzi, kogo może wskazać, wskazanie i spust dają potwierdzenie (T31), paczka jest w dłoni, a dłoń z paczką mieści się między prętami (T32). Zadania T28–T30 są zaliczone od 28 grudnia. Tag `k3` dostaje commit testowanego wydania. Odpowiedzi o megafonie, kartkach, bracie i planszy wpiszę przy zadaniach T33–T37 i T39 oraz do listy „Test odbioru sceny 2” niżej.

**Raport studenta z 29 grudnia 2026 r., godz. 14.45**, wydanie v0.6, commit `0ee1bde`:

- Czas studenta zużyty do tej pory: 3:20. Limit dla K3 to 3:30.
- Tag `k0` założony na commicie `e013b73`: „T”. Sprawdziłem: tag `k0` wskazuje ten commit.
- Odległy głos z megafonu bez słów, wytworzony generatorem jako dźwięk tła, jest dozwolony: „T”. To odpowiedź na założenie Z-06; wpis nr 3 w `docs/pakiet/UZUPELNIENIA.md`.
- Scenę 2 student przeszedł na siedząco.
- Liczby: scena 2 średnio 89,9 kl./s, 1% najgorszych 69,2, odświeżanie „90Hz”; scena 1 średnio 89,8 kl./s, 1% najgorszych 69,6, odświeżanie „90Hz”. Kolumna „odświeżanie” pierwszy raz ma wartość w raporcie.
- Nudności: 0 po scenie 2 i 0 po scenie 1. W poprzednim raporcie było 1.5 po trzech scenach.
- Komunikaty błędów: brak.
- Uwagi: „za długa przerwa między odłożeniem towaru, a kolejnym komunikatem. Siedzę w kabinie z 20 sekund, widzę jak ludzie się zbierają, ale nic nie mogę zrobić, co najwyżej pobawić się dźwigiem.”

**Wynik K3: zaliczony 29 grudnia 2026 r. Commit punktu kontrolnego: `0ee1bde`** (wydanie v0.6, które student testował). Warunek z `docs/PLAN.md` to zadania T28–T32 potwierdzone w goglach.

- T31, rozmówcy: „Bez podpowiedzi widziałem, kogo mogę wskazać: T”; „Po wskazaniu i spuście było wyraźne potwierdzenie: T”.
- T32, paczka i krata: „Trzymam paczkę w lewej dłoni: T”; „Dłoń z paczką mieści się między prętami: T”.
- T28–T30 są zaliczone od 28 grudnia. Jedyna uwaga z tamtego testu, migające fryzury, nie wróciła: „Fryzury ludzi nadal migają: N”.
- Płynność pełnego przebiegu sceny 2 z 310 postaciami, dymkami, kartkami i dźwiękiem: średnio 89,9 kl./s przy wymaganych 72 i 1% najgorszych 69,2 przy wymaganych 60, przy odświeżaniu 90 Hz.
- Czas studenta 3:20 mieści się w limicie 3:30.
- Tag `k3`: środowisko wykonawcy nie może wysłać tagu, tak jak przy poprzednich. Według `05_PROTOKOL_PRACY.md` podaję skrót commita, a tag zakłada student.

**Zadania z punktu K4 sprawdzone tym samym testem** (scena 2 miała pełny przebieg już w wydaniu v0.6):

- T33, etap S2-1, i T34, etap S2-2: student sam zapytał ludzi i sam trafił do stoczniowca przy bramie; głosy ludzi i lektora są zrozumiałe na tle gwaru.
- T35, etap S2-3: wezwanie słychać „z prawej”, od głośników. Kartek student nie zauważył; poprawione w wydaniu v0.7.
- T36, etap S2-4: „Od razu wiedziałem, kto jest bratem: T”; paczkę podał sam. Napisy za prętami czyta się „średnio”; poprawione w wydaniu v0.7.
- T37, etap S2-5: plansza czytelna, „Zakończ” działa.
- T39, dźwięk: gwar „dobry”, mowa zrozumiała. Odległego megafonu bez słów student nie słyszał; poprawione w wydaniu v0.7.
- Te zadania zamknie test pełnego przejścia w wydaniu v0.7 (T40, T41), razem z wystrojem bramy (T38).

Co poprawiłem po tym raporcie:

| Uwaga | Poprawka | Decyzja |
| --- | --- | --- |
| Przeniesienie pod bramę i do kraty „nie przeszkadza, tylko efekt światełek odstaje od lampek” | Poświaty lamp i żarówek idą za oczami gracza, więc trzymają się lamp z każdego miejsca. | D-78 |
| Kartki w tłumie: „nie zauwazylem” | Pod bramą gracz stoi zwrócony w prawo, do ludzi z kartkami i do głośników. Kartki mają format A4, stoją wyżej, nie ustawiają się bokiem do gracza, przechodzą z rąk do rąk łukiem ponad ramionami i krążą od pierwszej sekundy etapu, także u dwóch osób najbliżej gracza. | D-77, D-79 |
| Odległy głos z megafonu w tle: „jeżeli chodzi o wywołanie to tak, innego nie” | Rozumiem to tak, że student słyszał tylko wezwanie M2-01. Odległy megafon jest o 4,6 dB głośniejszy i odzywa się tylko w cichej chwili, gdy nikt nie mówi. | D-83 |
| Napisy za prętami: „średnio” | Napisy przy kracie są rysowane na wierzchu prętów i poprzeczek; dłoń i paczka nadal je zasłaniają. | D-80 |
| „za długa przerwa między odłożeniem towaru, a kolejnym komunikatem…” | Krótsze czekanie po odłożeniu sekcji: 2,5 s potwierdzenia, 3 s do kwestii L1-06 i 12 s zamiast 22 s przed kwestią L1-07. | D-81 |
| W połowie drogi obraz „mrugnał”; zmiana etapu „nie przeszkadza” | Przyczyny mrugnięcia nie znalazłem: w chwili zmiany etapu scena niczego nie pokazuje ani nie chowa, a pomiar czasu klatek w emulatorze nie pokazuje w niej przestoju. Następny formularz pyta, co dokładnie mruga. | dopisek do D-66 |
| Pozostałe punkty: T | Bez zmiany. | – |

### K4: pełne przejście sceny 2 z wystrojem bramy (T38, T40, T41) i poprawki po teście drugiej części K3

Test do 10 minut, wydanie v0.7. Adres aplikacji bez żadnych dopisków. Dwie krótkie sesje w goglach: najpierw scena 2, potem scena 1.

| Nr | Krok w goglach | Oczekiwany wynik | Wynik |
| --- | --- | --- | --- |
| 1 | Otwórz adres aplikacji. U góry strony, po prawej stronie tytułu, jest ramka „Do raportu z testu”. | W ramce stoi „wydanie v0.7”. | czeka na raport |
| 2 | Wybierz kartę „Scena 2” i naciśnij „Wejdź do VR”. Stań albo usiądź, patrz prosto przed siebie i naciśnij spust. Zanim lektor skończy mówić, obejrzyj bramę. | Na bramie są kwiaty, wianek kolorowych żarówek i dwie ramy. W ramach widać tylko rozmyte plamy barw: nie da się rozpoznać żadnego wizerunku. | czeka na raport |
| 3 | Po słowach „Zapytaj ludzi, jak wywołać kogoś ze stoczni” wskaż promieniem osobę z dymkiem i naciśnij spust. Potem tak samo zapytaj stoczniowca w kasku za prętami bramy, po prawej stronie. | Osoba z tłumu odsyła do stoczniowców przy bramie. Stoczniowiec pyta o nazwisko i potwierdza. W cichej chwili słychać z daleka głos z megafonu, w którym nie da się rozróżnić słów. | czeka na raport |
| 4 | Obraz gaśnie na chwilę. Stoisz bliżej bramy, zwrócony w prawo: brama jest po lewej, przed tobą ludzie, nad nimi słup z głośnikami. Posłuchaj wezwania i patrz na ludzi przed sobą. | Wezwanie słychać od strony głośników. Ludzie przed tobą podają sobie z rąk do rąk jasne kartki, na których nic nie jest napisane. | czeka na raport |
| 5 | Obraz gaśnie na chwilę. Stoisz przy kracie. Przeczytaj napisy, a po słowach „Podaj mu paczkę przez kratę” wyciągnij lewą dłoń z paczką między pręty. Gdy brat ma już paczkę, spójrz w górę na kolorowe żarówki. | Brat podchodzi do kraty i macha. Napisy czyta się wygodnie: pręty ich nie przecinają. Paczka trafia do brata. Poświata każdej żarówki jest dokładnie na żarówce. | czeka na raport |
| 6 | Przeczytaj planszę końcową. Wskaż przycisk „Zakończ” i naciśnij spust. Zdejmij gogle. | „Zakończ” wraca do ekranu startowego, a tabela u góry strony ma liczby w wierszu „Scena 2”. | czeka na raport |
| 7 | Usiądź. Wybierz kartę „Scena 1” i naciśnij „Wejdź do VR”. Naciśnij spust, wypróbuj trzy dźwignie, a potem prowadź sekcję wzdłuż strzałek. W połowie drogi patrz uważnie na obraz. | W połowie drogi obraz się nie zmienia. Jeśli coś mrugnie, zapamiętaj co: cały obraz, świat za oknami czy napisy. | czeka na raport |
| 8 | Odłóż sekcję na żółtą ramę i zostań w kabinie do planszy końcowej. | Gdy lektor skończył już mówić o syrenie, po odłożeniu sekcji odzywa się znowu po kilku sekundach, a plansza końcowa pojawia się po ok. 40 s. Czekanie się nie dłuży. | czeka na raport |
| 9 | Przytrzymaj przez sekundę przycisk B albo Y i wybierz „Wróć do ekranu startowego”. Przepisz z tabeli liczby z wierszy „Scena 2” i „Scena 1”. Oceń nudności po każdej scenie w skali 0–3. | Średnio co najmniej 72 kl./s i 1% najgorszych co najmniej 60 w obu scenach. Nudności 0 albo 1. Bez komunikatów błędów. | czeka na raport |

Po tym teście: K4 jest zaliczony, gdy student przechodzi scenę 2 od ekranu startowego do planszy bez pomocy z zewnątrz, wszystkie punkty listy „Test odbioru sceny 2” mają odpowiedź „tak” (T40), a scena ma średnio co najmniej 72 kl./s i 1% najgorszych co najmniej 60 (T41). Tag `k4` dostaje commit testowanego wydania.

### K4: lista „Test odbioru sceny 2” z `03_SCENY.md`

| Punkt listy | Wynik |
| --- | --- |
| Stoję w tłumie przed zamkniętą bramą i widzę kwiaty oraz kolorowe żarówki. | w części, 28 grudnia 2026 r., wydanie v0.5: stoję ok. 5 m przed zamkniętą bramą, w tłumie, i widzę kolorowe żarówki: T. Kwiaty i dwie ramy są na bramie od wydania v0.7; do testu. |
| Rozumiem bez pomocy, że mam pytać ludzi, i widzę, kogo mogę wskazać. | T, 29 grudnia 2026 r., wydanie v0.6: „Bez podpowiedzi widziałem, kogo mogę wskazać: T” |
| Trafiam do stoczniowca przy bramie. Gdy mi nie wychodzi, scena pomaga. | T, 29 grudnia 2026 r., wydanie v0.6: stoczniowca przy bramie student zapytał „sam”. Pomoc sceny po 75 s sprawdzona w emulatorze, także w wydaniu v0.7 |
| Słyszę wezwanie przez megafon z kierunku głośników. | T, 29 grudnia 2026 r., wydanie v0.6: wezwanie słychać „z prawej”, a głośniki stały wtedy po prawej stronie gracza. W wydaniu v0.7 gracz stoi w tym etapie zwrócony do głośników; do ponownego testu |
| Brat podchodzi, a paczkę daje się podać przez kratę. | T, 29 grudnia 2026 r., wydanie v0.6: „Od razu wiedziałem, kto jest bratem: T”; paczkę student podał „sam”; dłoń z paczką mieści się między prętami: T |
| Wszystkie kwestie i plansza zgadzają się co do słowa z tym dokumentem. Wszystko ma napisy. | dane zgodne znak po znaku (kontrola automatyczna). 29 grudnia 2026 r., wydanie v0.6: plansza końcowa czytelna: T; napisy za prętami czyta się „średnio”, poprawione w wydaniu v0.7 (D-80); do ponownego testu |
| Nie mam nudności, a tłum nie powoduje spadku płynności. | T, 29 grudnia 2026 r., wydanie v0.6, pełny przebieg: nudności 0; średnio 89,9 kl./s i 1% najgorszych 69,2 przy 90 Hz, czyli tłum nie obniża płynności. Wcześniej, 28 grudnia: nudności 1.5 po teście trzech scen z migającymi fryzurami. |

### K5: „Definicja ukończenia” z `01_BRIEF.md`

| Punkt definicji | Wynik |
| --- | --- |
| Aplikacja działa pod publicznym adresem HTTPS i wchodzi w tryb VR na Quest 3. | potwierdzone w teście K0 24 grudnia 2026 r., kroki 1 i 2 |
| Scenę 1 i scenę 2 da się przejść od początku do planszy końcowej bez pomocy z zewnątrz. | scena 1: pełne przejście bez pomocy 28 grudnia 2026 r., w wydaniu v0.4 (K2 zaliczony); scena 2: pełne przejście bez pomocy 29 grudnia 2026 r., w wydaniu v0.6, na siedząco; test z wystrojem bramy w wydaniu v0.7 |
| Każde zdanie lektora i każda plansza zgadzają się co do słowa z `03_SCENY.md`. | dane zgodne (kontrola automatyczna); scena 1 na ekranie od wydania v0.3, scena 2 od wydania v0.6 |
| Plik `docs/FAKTY_UZYTE.md` przypisuje każdy tekst historyczny w aplikacji do identyfikatora faktu. | spełnione dla tekstów w danych aplikacji |
| Średnio co najmniej 72 klatki na sekundę w obu scenach na Quest 3. | scena 1: średnio 89,9 kl./s i 1% najgorszych 68,3 (28 grudnia 2026 r., wydanie v0.4); scena 1: średnio 89,8 kl./s i 1% najgorszych 69,6 (29 grudnia 2026 r., wydanie v0.6); scena 2, pełny przebieg: średnio 89,9 kl./s i 1% najgorszych 69,2 (29 grudnia 2026 r., wydanie v0.6) |
| W aplikacji, repozytorium i komunikatach commitów nie pada nazwa asystenta AI, który buduje tę wersję, ani jego producenta. | patrz kontrola neutralności; nazwę repozytorium zespół zmienił 24 grudnia 2026 r. (Z-01) |
| Repozytorium ma strukturę z `04_WYMAGANIA_TECHNICZNE.md` i komplet plików w `docs/`. | struktura zgodna; `docs/PRZENOSZENIE.md` powstanie przy K5 |
| Wersja do oceny jest oznaczona tagiem `v-ocena`. | przy K5 |
