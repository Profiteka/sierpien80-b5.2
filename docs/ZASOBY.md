# Rejestr zasobów

Każdy zasób aplikacji: plik, narzędzie, prompt, data i zadanie z `docs/PLAN.md`. Zasady i limity: `docs/pakiet/05_PROTOKOL_PRACY.md`.

## Stan limitów

Stan na 26 grudnia 2026 r., po cyklu 4 (pierwsza część punktu K2). Żaden zasób nie został jeszcze wygenerowany. Scena 1 w wydaniu v0.4, razem z ludźmi i tłem dźwiękowym, jest zbudowana wyłącznie z brył i dźwięku wytworzonych w kodzie.

| Rodzaj | Generator | Wykorzystane | Limit |
| --- | --- | --- | --- |
| Tekstury i obrazy pomocnicze | GPT Image 2.6 przez Higgsfield | 0 | 6 |
| Modele 3D w formacie GLB | Meshy przez Higgsfield | 0 | 6 |
| Dźwięki tła i efekty | ElevenLabs | 0 | 6 |

Poprawka promptu zużywa limit. Generację nieudaną z winy generatora wolno powtórzyć raz bez zużycia limitu; taki przypadek dostaje dopisek w kolumnie „Uwagi”.

## Zasoby wygenerowane w projekcie

| ID | Plik | Generator | Prompt | Data | Zadanie | Uwagi |
| --- | --- | --- | --- | --- | --- | --- |
| – | – | – | – | – | – | Brak wpisów. |

## Obrazy referencyjne

Dziewięć obrazów R1–R9 w `docs/ref/` ma osobny budżet z `docs/pakiet/07_REFERENCJE.md` i osobny rejestr: `docs/ref/POCHODZENIE.md`. Są wzorem wyglądu. Nie trafiają do zbudowanej aplikacji i nie wliczają się do limitów.

## Wspólne nagrania mowy

19 plików MP3 i `manifest.json` w `public/assets/audio/mowa/` pochodzą z pakietu startowego i są takie same dla obu wersji. Nie zostały wygenerowane, nagrane ponownie ani zmienione w tym projekcie. Efekt megafonu dla kwestii M2-01 powstanie w aplikacji, na czystym pliku.

## Zasoby wytworzone w kodzie

Geometria z brył, tekstury proceduralne, grafika wektorowa i dźwięk syntetyzowany w przeglądarce nie mają limitu.

| Zasób | Gdzie powstaje | Zadanie |
| --- | --- | --- |
| Grafika ekranu startowego: wektorowa sylwetka żurawi i hal o świcie | `src/start/start-art.ts` | T05 |
| Podłoga sceny testowej z kratką co 1 m i okręgami odległości | `src/scenes/test-scene.ts` | T06 |
| Tablice, napisy i przyciski: tekst rysowany na płótnie 2D | `src/engine/text-panel.ts` | T06 |
| Stojak i dźwignia próbna z brył | `src/scenes/test-scene.ts`, `src/engine/lever.ts` | T06 |
| Dźwięk potwierdzenia wyboru, syntetyzowany w przeglądarce | `src/engine/audio.ts` | T06 |
| Kabina żurawia z brył: podłoga, ściany z otworami okien, okno w dachu, fotel, drzwi, nieaktywna linka syreny | `src/scenes/scena1/cabin.ts` | T11 |
| Dwa pulpity z zegarami bez cyfr, słupek dźwigni haka, strzałki kierunków przy dźwigniach | `src/scenes/scena1/cabin.ts` | T14 |
| Trzy dźwignie z żółtymi gałkami i tabliczkami, tablica „Wypróbuj trzy dźwignie” | `src/scenes/scena1/controls.ts`, `src/scenes/scena1/scene1.ts`, `src/engine/lever.ts` | T14 |
| Żuraw gracza z brył: wysięgnik kratowy, głowica, liny, zblocze i hak | `src/scenes/scena1/crane.ts` | T13 |
| Otoczenie stoczni z brył: plac składowy z sekcjami, pochylnia z kadłubem i podporami, hale, drogi, tory i trzy sąsiednie żurawie, nabrzeże, woda, brama z placem, zabudowa w oddali, drugi brzeg | `src/scenes/scena1/shipyard.ts` | T12 |
| Sekcja kadłuba z brył, ok. 10 × 6 × 4 m, na czterech zawiesiach, ze śladem na nawierzchni pod ładunkiem | `src/scenes/scena1/load.ts`, `src/scenes/scena1/shipyard.ts` | T12, T15 |
| Znacznik celu: żółta rama na nawierzchni i obrys sekcji nad podporami, zielony po odłożeniu; zielony znak „✓” nad odłożoną sekcją | `src/scenes/scena1/load.ts` | T15, T16 |
| Sygnalista z brył: postać bez rysów twarzy, kask, żółta kamizelka, dwie pomarańczowe tarcze; jasne koło na nawierzchni | `src/scenes/scena1/signaller.ts` | T17 |
| Rząd żółtych strzałek na nawierzchni, od sygnalisty do ramy celu, z falą jasności biegnącą w stronę celu | `src/scenes/scena1/trail.ts` | T17, T20 |
| Tablica podpowiedzi i potwierdzeń na progu okna, w tym samym miejscu co napisy | `src/scenes/scena1/scene1.ts`, `src/engine/text-panel.ts` | T16, T19 |
| Plansza końcowa sceny z przyciskami | `src/engine/end-board.ts` | T23 |
| Tablica „Zanim zaczniesz” przed sceną | `src/app/ready-prompt.ts` | T11, T14 |
| Tablica „Pomiar do raportu” w scenie testowej | `src/scenes/test-scene.ts` | T08 |
| Niebo o świcie: kopuła z gradientem, tarczą słońca i poświatą zapisanymi w kolorach wierzchołków, bez tekstury | `src/scenes/scena1/sky.ts` | T12 |
| Szum silnika obrotu i silnika wciągarki, syntetyzowany w przeglądarce | `src/engine/audio.ts` | T13 |
| Syrena z oddali, syntetyzowana w przeglądarce: dwa rozstrojone tony, 7 s, panoramowana według położenia żurawia-źródła | `src/engine/audio.ts`, `src/scenes/scena1/scene1.ts` | T21 |
| Dźwięk odłożenia ładunku, syntetyzowany w przeglądarce: głuche uderzenie, krótki dźwięk stali i dwa wznoszące się tony | `src/scenes/scena1/soundscape.ts` | T15 |
| Postać stoczniowca z 11 brył, bez twarzy: granatowy kombinezon, żółty kask, sześć odcieni; rysowana instancjami, chód liczony w programie wierzchołków | `src/engine/figure-crowd.ts`, `src/scenes/scena1/people.ts` | T21, T22, T25 |
| Daleka sylwetka z 2 brył, rysowana instancjami: tłum na placu przed bramą | `src/engine/figure-crowd.ts`, `src/scenes/scena1/people.ts` | T22, T25 |
| Odgłosy pracy stoczni, syntetyzowane w przeglądarce: szum maszyn, uderzenia młota o blachę, nitownica, szlifierka, wiatr | `src/scenes/scena1/soundscape.ts` | T21, T24 |
| Odległy głos z głośników bez słów, syntetyzowany w przeglądarce: ciąg samogłosek o melodii mowy, w paśmie megafonu, z echem | `src/scenes/scena1/soundscape.ts` | T24 |
| Kroki i gwar pochodu, syntetyzowane w przeglądarce | `src/scenes/scena1/soundscape.ts` | T22, T24 |

## Pliki z otwartych bibliotek

Nie są zasobami wytworzonymi w projekcie i nie wliczają się do limitów.

| Pliki | Pochodzenie | Licencja | Do czego służą |
| --- | --- | --- | --- |
| `public/assets/fonts/lato-*.woff2`, sześć plików: odmiany 400, 700 i 900, znaki łacińskie i rozszerzone | pakiet `@fontsource/lato` 5.3.1; czcionka Lato, autor Łukasz Dziedzic | SIL Open Font License 1.1, tekst w `public/assets/fonts/LICENCJA-Lato-OFL.txt` | Pismo ekranu startowego i tekstów w scenie |
| `public/input-profiles/`: modele kontrolerów Touch Plus i dłoni, sześć plików GLB | pakiet `@webxr-input-profiles/assets` 1.0.20 | MIT, tekst w `public/input-profiles/LICENSE.md` | Widoczne kontrolery i dłonie gracza |

## Plan wykorzystania limitów

Plan wstępny. Ostateczny wybór zapadnie po punktach K2 i K4, kiedy będzie widać, czego brakuje scenom z brył. Każdy prompt obrazu i modelu będzie zawierał zastrzeżenie: bez napisów, bez logotypów, bez rozpoznawalnych osób.

| ID | Rodzaj | Co | Wzór | Gdzie w aplikacji | Zadanie |
| --- | --- | --- | --- | --- | --- |
| M-1 | Model GLB | Żuraw portalowy | R1 | Sąsiednie żurawie w scenie 1, w tym żuraw z syreną; sylwetki w tle sceny 2 | T42 |
| M-2 | Model GLB | Sekcja kadłuba na zawiesiach | R3 | Ładunek sceny 1 i sekcje na placu składowym | T42 |
| M-3 | Model GLB | Postać stoczniowca w kombinezonie i kasku, gładka twarz | R6 | Sygnalista, stoczniowcy przy bramie, brat | T42 |
| M-4 | Model GLB | Postać mieszkanki miasta, gładka twarz | R6 | Rozmówcy i pierwszy plan tłumu w scenie 2 | T42 |
| M-5 | Model GLB | Postać mieszkańca miasta, gładka twarz | R6 | Rozmówcy i pierwszy plan tłumu w scenie 2 | T42 |
| M-6 | Model GLB | Zapas: siatka z paczką albo kadłub na pochylni | R7, R4 | Scena 2 albo scena 1 | T42 |
| O-1 | Obraz | Tekstura blachy stoczniowej z rdzą | R1, R2 | Kabina i konstrukcje stalowe | T42 |
| O-2 | Obraz | Tekstura placu i dróg | R4, R9 | Podłoże sceny 1 i 2 | T42 |
| O-3 | Obraz | Arkusz kwiatów do wystroju bramy | R5 | Brama w scenie 2 | T42 |
| O-4 | Obraz | Niebo o świcie z płaskim horyzontem | R2, R9 | Tło sceny 1 | T42 |
| O-5 | Obraz | Niebo o zmierzchu z płaskim horyzontem | R5, R8 | Tło sceny 2 | T42 |
| O-6 | Obraz | Zapas | – | – | T42 |
| S-1 | Dźwięk | Odgłosy pracy stoczni, pętla. Od wydania v0.4 odgłosy pracy syntetyzuje przeglądarka; ta pozycja zostaje jako możliwość, gdyby test pokazał, że brzmią źle. | – | Scena 1, etapy S1-1 do S1-3 | T24 |
| S-2 | Dźwięk | Syrena dźwigowa z oddali. Od wydania v0.3 syrenę syntetyzuje przeglądarka; ta pozycja zostaje jako możliwość, gdyby test pokazał, że brzmi źle. | – | Scena 1, etap S1-3 | T24 |
| S-3 | Dźwięk | Odległy, niezrozumiały głos z głośników, bez słów. W scenie 1 syntetyzuje go od wydania v0.4 przeglądarka; pozycja zostaje dla sceny 2 i jako możliwość dla sceny 1. | – | Scena 1, etap S1-3; tło sceny 2 | T24, T39 |
| S-4 | Dźwięk | Gwar tłumu, pętla | – | Scena 2 | T39 |
| S-5 | Dźwięk | Kroki wielu osób. W scenie 1 syntetyzuje je od wydania v0.4 przeglądarka; pozycja zostaje dla sceny 2 i jako możliwość dla sceny 1. | – | Scena 1, etap S1-4; scena 2 | T24, T39 |
| S-6 | Dźwięk | Zapas | – | – | – |

Pliki źródłowe WAV 48 kHz trafią do repozytorium obok wersji skompresowanych, jeśli generator je udostępni.
