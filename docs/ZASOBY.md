# Rejestr zasobów

Każdy zasób aplikacji: plik, narzędzie, prompt, data i zadanie z `docs/PLAN.md`. Zasady i limity: `docs/pakiet/05_PROTOKOL_PRACY.md`.

## Stan limitów

Stan na 29 grudnia 2026 r., po cyklu 7 (przygotowanie punktu K4), wydanie v0.7. Wygenerowane są trzy dźwięki tła: gwar tłumu, kroki tłumu i odległy głos z megafonu bez słów. W cyklu 7 nie powstał żaden zasób z generatora: kwiaty i ramy na bramie są z brył, w kodzie (D-82 w `docs/DECYZJE.md`). Cała grafika obu scen, razem z ludźmi i światłem, oraz pozostałe dźwięki (odgłosy pracy, wiatr, syrena, silniki, potwierdzenia) powstają w kodzie.

| Rodzaj | Generator | Wykorzystane | Limit |
| --- | --- | --- | --- |
| Tekstury i obrazy pomocnicze | GPT Image 2.6 przez Higgsfield | 0 | 6 |
| Modele 3D w formacie GLB | Meshy przez Higgsfield | 0 | 6 |
| Dźwięki tła i efekty | ElevenLabs | 3 | 6 |

Poprawka promptu zużywa limit. Generację nieudaną z winy generatora wolno powtórzyć raz bez zużycia limitu; taki przypadek dostaje dopisek w kolumnie „Uwagi”.

## Zasoby wygenerowane w projekcie

| ID | Plik | Generator | Prompt i parametry | Data | Identyfikator zadania w generatorze | Zadanie z planu | Uwagi |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S-4 | `public/assets/audio/tlo/gwar-tlumu.mp3` | ElevenLabs, efekty dźwiękowe, model `eleven_text_to_sound_v3` | „Indistinct murmur of a large calm crowd outdoors, hundreds of low hushed voices blending into an even walla, unintelligible speech, open city square in the evening, steady and continuous”; długość 30 s, pętla: tak, wpływ promptu 0,5 | 28 grudnia 2026 r., godz. 22.25 | generacja `rH3ITiKGpgimQ0r4WQPL`, sesja `QNe9K03M1983S1QmNUxF`, węzeł `VM8jZcmBBr2Cz6rECpIf` | T24, T39 | Jedna generacja, bez powtórek. MP3 128 kb/s, 44,1 kHz, stereo, 30,0 s, 481 070 bajtów. Kontrola automatycznym rozpoznawaniem mowy: żadnego słowa. Gra w scenie 1 (etapy S1-3 i S1-4) i w scenie 2 (D-67, D-73). |
| S-5 | `public/assets/audio/tlo/kroki-tlumu.mp3` | ElevenLabs, efekty dźwiękowe, model `eleven_text_to_sound_v3` | „Footsteps of a large crowd walking together on concrete, hundreds of work boots and shoes, unsynchronized dense shuffle and soft thuds, steady walking pace, outdoors”; długość 24 s, pętla: tak, wpływ promptu 0,5 | 28 grudnia 2026 r., godz. 22.26 | generacja `kPAwiLtul0tNP7Q1YHg5`, sesja `S2XGDMFfbdiqSQj02Edi`, węzeł `D5PiTwMiUuLhrLPModNm` | T24, T39 | Jedna generacja, bez powtórek. MP3 128 kb/s, 44,1 kHz, stereo, 24,0 s, 384 939 bajtów. Kontrola automatycznym rozpoznawaniem mowy: żadnego słowa. Nagranie ma pojedyncze ostre uderzenia; plik zostaje bez zmian, a aplikacja ogranicza szczyty i odtwarza go w warstwach (D-67). Gra w scenie 1 (etap S1-4) i w scenie 2. |
| S-3 | `public/assets/audio/tlo/megafon-bez-slow.mp3` | ElevenLabs, efekty dźwiękowe, model `eleven_text_to_sound_v3`; potem przetworzenie własne | „Distant outdoor public address horn loudspeaker, muffled male voice making an announcement, unintelligible, echoing across a large open yard, far away”; długość 12 s, pętla: nie, wpływ promptu 0,5 | 28 grudnia 2026 r., godz. 22.26 | generacja `N8heM2j3O6nV5TE672Te`, sesja `ib2f532khjazdbz24ErP`, węzeł `QaMeoAixEM70cjXYHYkA` | T39 | Jedna generacja, bez powtórek. Kontrola automatycznym rozpoznawaniem mowy znalazła w wyniku generatora pojedyncze angielskie słowa, więc ten plik nie trafił do repozytorium. W repozytorium jest postać przetworzona poza aplikacją: nagranie pocięte na 58 kawałków po 90–150 ms, przetasowanych w stałej kolejności (ziarno 27081980) i złożonych w pięć fraz z przerwami, z echem i pogłosem. MP3 128 kb/s, 44,1 kHz, stereo, 11,3 s, 181 811 bajtów. Gra tylko w scenie 2, cicho i z daleka (D-73). Założenie Z-06 w `docs/DECYZJE.md`. |

Wszystkie trzy zadania należą do jednego projektu w generatorze, o identyfikatorze `UphAznGLy2xMXuZBRW2O`. Generator udostępnia te dźwięki tylko jako MP3 128 kb/s, 44,1 kHz; plików WAV 48 kHz nie ma. Pobrane pliki miały dopisane znaczniki pochodzenia z nazwą generatora. Nazwy generatorów wolno podawać tylko w tym pliku i w `docs/ref/POCHODZENIE.md`, więc pliki w repozytorium są zapisane bez znaczników. W plikach S-4 i S-5 strumień dźwięku jest ten sam co w pliku pobranym: suma kontrolna strumienia przed i po jest jednakowa. Plik S-3 jest przetworzony, jak opisuje tabela. Pochodzenie każdego pliku opisuje ta tabela.

## Obrazy referencyjne

Dziewięć obrazów R1–R9 w `docs/ref/` ma osobny budżet z `docs/pakiet/07_REFERENCJE.md` i osobny rejestr: `docs/ref/POCHODZENIE.md`. Są wzorem wyglądu. Nie trafiają do zbudowanej aplikacji i nie wliczają się do limitów.

## Wspólne nagrania mowy

19 plików MP3 i `manifest.json` w `public/assets/audio/mowa/` pochodzą z pakietu startowego i są takie same dla obu wersji. Nie zostały wygenerowane, nagrane ponownie ani zmienione w tym projekcie. Efekt megafonu dla kwestii M2-01 powstaje w aplikacji podczas odtwarzania, na czystym pliku (D-73 w `docs/DECYZJE.md`).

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
| Wiersz pomiaru „Do raportu:” pod tablicą główną sceny testowej (do wydania v0.4 osobna tablica „Pomiar do raportu”) | `src/scenes/test-scene.ts` | T08 |
| Tabela pomiarów w ramce „Do raportu z testu” na ekranie startowym | `src/start/start-screen.ts` | T08 |
| Niebo o świcie: kopuła z gradientem, tarczą słońca i poświatą zapisanymi w kolorach wierzchołków, bez tekstury | `src/scenes/scena1/sky.ts` | T12 |
| Szum silnika obrotu i silnika wciągarki, syntetyzowany w przeglądarce | `src/engine/audio.ts` | T13 |
| Syrena z oddali, syntetyzowana w przeglądarce: dwa rozstrojone tony, 7 s, panoramowana według położenia żurawia-źródła | `src/engine/audio.ts`, `src/scenes/scena1/scene1.ts` | T21 |
| Dźwięk odłożenia ładunku, syntetyzowany w przeglądarce: głuche uderzenie, krótki dźwięk stali i dwa wznoszące się tony | `src/scenes/scena1/soundscape.ts` | T15 |
| Postać stoczniowca z 11 brył, bez twarzy: granatowy kombinezon, żółty kask, sześć odcieni; rysowana instancjami, chód liczony w programie wierzchołków | `src/engine/figure-crowd.ts`, `src/scenes/scena1/people.ts` | T21, T22, T25 |
| Daleka sylwetka z 2 brył, rysowana instancjami: tłum na placu przed bramą | `src/engine/figure-crowd.ts`, `src/scenes/scena1/people.ts` | T22, T25 |
| Odgłosy pracy stoczni, syntetyzowane w przeglądarce: szum maszyn, uderzenia młota o blachę, nitownica, szlifierka, wiatr | `src/scenes/scena1/soundscape.ts` | T21, T24 |
| Otoczenie sceny 2 z brył w jednej siatce: plac, brama z prętów między słupami z latarniami, mur, biuro przepustek, dwie jasne płyty z kreskami, słup z głośnikami tubowymi, latarnie, sylwetki stoczni i miasta w tle | `src/scenes/scena2/place.ts` | T28 |
| Wianek z 14 kolorowych żarówek na styku skrzydeł bramy, z brył | `src/scenes/scena2/place.ts` | T28, T38 |
| Kwiaty na bramie: 37 bukietów z brył w sześciu barwach, część w papierze, w trzech rzędach; układ losowany ze stałego ziarna; bez wstążek i napisów | `src/scenes/scena2/gate-decor.ts`, `content/scena2-uklad.json` | T38 |
| Dwie ramy na bramie: drewniane listwy z brył i nieczytelne wypełnienie z rozmytych, ukośnych pasm barw zapisanych w kolorach wierzchołków, bez tekstury i bez żadnego wizerunku | `src/scenes/scena2/gate-decor.ts`, `content/scena2-uklad.json` | T38 |
| Światło zmierzchu zapisane w kolorach wierzchołków: niebo, łuna nad stocznią i 11 lamp z danych układu | `src/scenes/scena2/light.ts`, `content/scena2-uklad.json` | T29 |
| Poświaty lamp i żarówek: krążki dodające światło, w jednej siatce; od wydania v0.7 zwrócone do oczu gracza z każdego miejsca (D-78) | `src/scenes/scena2/halo.ts` | T29 |
| Niebo o zmierzchu: sfera z gradientem i łuną zapisanymi w kolorach wierzchołków, bez tekstury | `src/scenes/scena2/dusk-sky.ts` | T29 |
| Postacie mieszkańców z brył, bez twarzy: mężczyzna (12 brył) i kobieta (13 brył), każda z własnymi kolorami ubrania; rysowane instancjami, lekkie kołysanie liczone w programie wierzchołków | `src/engine/figure-crowd.ts`, `src/scenes/scena2/crowd.ts` | T30 |
| Rozstawienie ludzi sceny 2: 290 miejsc przed bramą i 20 za bramą, losowane z ziarna, z miejscami rozmówców i wolnymi pasami widoczności | `src/scenes/scena2/spots.ts`, `content/scena2-uklad.json` | T30, T31 |
| Dymki nad głowami rozmówców: jasny dymek z trzema kropkami, bez liter, w jednej siatce | `src/scenes/scena2/pointing.ts` | T31 |
| Paczka z brył: papier pakowy i dwie równoległe opaski sznurka, bez napisów | `src/scenes/scena2/parcel.ts` | T32 |
| Ramka podpowiedzi na kracie, która pokazuje, gdzie wsunąć dłoń z paczką | `src/scenes/scena2/scene2.ts` | T32, T36 |
| Kartki bez treści: gładkie, jasne arkusze formatu A4 przechodzące w tłumie z rąk do rąk, w jednej siatce | `src/scenes/scena2/sheets.ts` | T35 |
| Machanie uniesioną ręką (brat), liczone w programie wierzchołków | `src/engine/figure-crowd.ts`, `src/scenes/scena2/crowd.ts` | T36 |
| Efekt megafonu dla kwestii M2-01: wąskie pasmo, przesterowanie i echo nakładane podczas odtwarzania | `src/engine/audio.ts` | T35 |
| Pętle z nagrań tła: sklejenie końca z początkiem, warstwy o różnych prędkościach, miękkie ograniczenie szczytów | `src/engine/loop-buffer.ts`, `src/engine/crowd-sound.ts` | T24, T39 |

Usunięte w wydaniu v0.6: syntetyczny głos z głośników w scenie 1 i syntetyczne kroki i gwar pochodu (zastąpione nagraniami S-4 i S-5, D-67), zasłona świata za oknami kabiny (D-66), pulpit podglądu sceny 2 (D-69).

## Pliki z otwartych bibliotek

Nie są zasobami wytworzonymi w projekcie i nie wliczają się do limitów.

| Pliki | Pochodzenie | Licencja | Do czego służą |
| --- | --- | --- | --- |
| `public/assets/fonts/lato-*.woff2`, sześć plików: odmiany 400, 700 i 900, znaki łacińskie i rozszerzone | pakiet `@fontsource/lato` 5.3.1; czcionka Lato, autor Łukasz Dziedzic | SIL Open Font License 1.1, tekst w `public/assets/fonts/LICENCJA-Lato-OFL.txt` | Pismo ekranu startowego i tekstów w scenie |
| `public/input-profiles/`: modele kontrolerów Touch Plus i dłoni, sześć plików GLB | pakiet `@webxr-input-profiles/assets` 1.0.20 | MIT, tekst w `public/input-profiles/LICENSE.md` | Widoczne kontrolery i dłonie gracza |

## Plan wykorzystania limitów

Plan wstępny. Ostateczny wybór zapadnie po punktach K2 i K4, kiedy będzie widać, czego brakuje scenom z brył. Po punkcie K2 (28 grudnia 2026 r.): scena 1 z brył przeszła test odbioru i ma w goglach średnio 89,9 kl./s, więc żaden zasób z generatora nie jest potrzebny do działania sceny. Zasoby docelowe zostają na punkt K5 (T42); o wyborze zdecyduje jeszcze test sceny 2. Po teście z 28 grudnia 2026 r., który skrytykował syntetyczny gwar i kroki, pozycje S-3, S-4 i S-5 są wykorzystane (tabela „Zasoby wygenerowane w projekcie”). Każdy prompt obrazu i modelu będzie zawierał zastrzeżenie: bez napisów, bez logotypów, bez rozpoznawalnych osób.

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
| O-3 | Obraz | Arkusz kwiatów do wystroju bramy. Od wydania v0.7 kwiaty na bramie są z brył (D-82); ta pozycja zostaje jako możliwość. | R5 | Brama w scenie 2 | T42 |
| O-4 | Obraz | Niebo o świcie z płaskim horyzontem | R2, R9 | Tło sceny 1 | T42 |
| O-5 | Obraz | Niebo o zmierzchu z płaskim horyzontem | R5, R8 | Tło sceny 2 | T42 |
| O-6 | Obraz | Zapas | – | – | T42 |
| S-1 | Dźwięk | Odgłosy pracy stoczni, pętla. Od wydania v0.4 odgłosy pracy syntetyzuje przeglądarka; ta pozycja zostaje jako możliwość, gdyby test pokazał, że brzmią źle. | – | Scena 1, etapy S1-1 do S1-3 | T24 |
| S-2 | Dźwięk | Syrena dźwigowa z oddali. Od wydania v0.3 syrenę syntetyzuje przeglądarka; ta pozycja zostaje jako możliwość, gdyby test pokazał, że brzmi źle. | – | Scena 1, etap S1-3 | T24 |
| S-3 | Dźwięk | Odległy, niezrozumiały głos z megafonu, bez słów. **Wykorzystane 28 grudnia 2026 r.** W scenie 1 tego głosu od wydania v0.6 nie ma. | – | Tło sceny 2 | T39 |
| S-4 | Dźwięk | Gwar tłumu, pętla. **Wykorzystane 28 grudnia 2026 r.** | – | Scena 1, etapy S1-3 i S1-4; scena 2 | T24, T39 |
| S-5 | Dźwięk | Kroki wielu osób, pętla. **Wykorzystane 28 grudnia 2026 r.** | – | Scena 1, etap S1-4; scena 2 | T24, T39 |
| S-6 | Dźwięk | Zapas. Z limitu sześciu dźwięków zostają trzy: S-1, S-2 i S-6. | – | – | – |

Pliki źródłowe WAV 48 kHz trafiają do repozytorium obok wersji skompresowanych, jeśli generator je udostępnia. Dla trzech dźwięków z 28 grudnia 2026 r. generator dał tylko pliki MP3, więc plików WAV nie ma.
