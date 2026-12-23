# 07. Obrazy referencyjne

Każda wersja pracuje na własnym zestawie 9 obrazów referencyjnych w folderze `docs/ref/`. Obie wersje mają tę samą listę ujęć, ten sam generator, te same zastrzeżenia i ten sam budżet.

- Jeśli w `docs/ref/` są już pliki R1–R9, obejrzyj je i przeczytaj `docs/ref/POCHODZENIE.md`. Nie generujesz zestawu od nowa.
- Jeśli folder `docs/ref/` jest pusty, wygenerowanie zestawu jest twoim pierwszym zadaniem.

## Generator i ustawienia

- Wyłącznie GPT Image 2.6 przez Higgsfield. W Higgsfield model ma identyfikator `gpt_image_2_6` (wariant Sunburst). Sprawdź go narzędziem do przeglądania modeli, zanim zaczniesz.
- Jakość: wysoka (`high`). Rozdzielczość: `2k`.
- Proporcje: 4:3 dla arkuszy R1, R3 i R7, 16:9 dla pozostałych.
- Budżet: najwyżej 12 generacji na cały zestaw, razem z poprawkami.
- Poprawkę robisz jako edycję poprzedniego obrazu, z tym obrazem jako referencją.
- Jeśli w sesji nie masz narzędzi Higgsfield, napisz to w pierwszym zdaniu odpowiedzi i przygotuj 9 gotowych promptów jako zlecenia dla studenta. Nie używasz innego generatora obrazów.

## Lista ujęć

Styl wszystkich obrazów: prosta, stylizowana grafika o płaskim cieniowaniu, którą da się odtworzyć w przeglądarce gogli. Bez fotorealizmu. Wyjątek: R8 może być bardziej malarski, bo służy tylko jako wzór nastroju.

| Plik | Co ma być widać | Do czego służy |
| --- | --- | --- |
| `R1-zuraw-trzy-widoki.jpg` | Żuraw portalowy stoczniowy w trzech widokach: z boku, z przodu i w trzech czwartych, na jednolitym tle | Bryła żurawia w scenie 1; wzór do modelu 3D |
| `R2-kabina-wnetrze.jpg` | Wnętrze kabiny żurawia z miejsca operatora: fotel, dwie dźwignie, ramy okien, widok na stocznię o świcie | Układ kabiny i stałe odniesienie w polu widzenia |
| `R3-sekcja-kadluba.jpg` | Sekcja kadłuba statku zawieszona na haku i zawiesiach, na jednolitym tle | Ładunek w scenie 1; wzór do modelu 3D |
| `R4-pochylnia-i-plac.jpg` | Widok z góry: pochylnia z kadłubem w budowie, puste podpory czekające na sekcję, plac składowy z sekcjami, hale | Start i cel transportu, otoczenie sceny 1 |
| `R5-brama-zmierzch.jpg` | Zamknięta dwuskrzydłowa brama z prętów o zmierzchu, bez ludzi: kwiaty, wianek z kolorowych żarówek, dwie puste ramy, obok budynek biura przepustek i dwie jasne płyty z nieczytelnymi liniami, głośniki tubowe | Układ bramy w scenie 2 |
| `R6-postacie.jpg` | Sześć dorosłych postaci w strojach z około 1980 r., w rzędzie, na jednolitym tle: stoczniowiec w kombinezonie i kasku oraz mieszkańcy miasta | Styl postaci w tłumie; wzór do modeli 3D |
| `R7-rekwizyty.jpg` | Arkusz rekwizytów na jednolitym tle: siatka z zakupami i paczką, głośnik tubowy, plik kartek, bukiet, kask, papierowy worek, skrzynka | Rekwizyty sceny 2 |
| `R8-nastroj-brama-zmierzch.jpg` | Tłum mieszkańców widziany od tyłu przed zamkniętą bramą o zmierzchu, za kratą stoczniowcy w kaskach, ciepłe światło żarówek | Nastrój i światło sceny 2 |
| `R9-pochod-z-kabiny.jpg` | Widok z kabiny żurawia w dół: pochód kilkuset małych postaci idzie drogą między halami w stronę odległej bramy, świt | Etap S1-4 sceny 1: skala tłumu i światło |

## Zastrzeżenia obowiązujące każdy obraz

- Bez napisów, liter, cyfr, logotypów, transparentów i flag z napisami.
- Bez rozpoznawalnych osób. Postacie mają gładkie twarze: bez oczu, ust, wąsów i brody. Żadna postać nie może przypominać osoby historycznej.
- Ramy na bramie są puste. Nie rysujesz portretów ani wizerunków religijnych.
- Płyty przy biurze przepustek mają nieczytelne linie. Nie odtwarzasz wyglądu tablic z 21 postulatami.
- Horyzont jest płaski: woda, niska zabudowa, niebo. Bez gór, skał i klifów.
- Obrazy pokazują kierunek wizualny. Nie są rekonstrukcją i nie odwzorowują Stoczni Gdańskiej.

## Kontrola i zapis

1. Obejrzyj każdy obraz po wygenerowaniu. Jeśli łamie zastrzeżenie, popraw go w ramach budżetu.
2. Zapisz pliki w `docs/ref/` pod nazwami z tabeli: JPEG, dłuższy bok do 1920 pikseli.
3. Zapisz `docs/ref/POCHODZENIE.md`: dla każdego pliku prompt, data, identyfikator zadania w Higgsfield i liczba prób. Na końcu łączna liczba generacji.
4. Zrób commit i wypchnij zmiany, zanim zaczniesz budować aplikację.

## Dalsze obrazy

Tekstury i kolejne obrazy pomocnicze powstają później, w limitach z `05_PROTOKOL_PRACY.md`. Wyjątek od GPT Image 2.6 jest jeden: gdy trzeba odwzorować realny obiekt z własnego zdjęcia zespołu, a inny model obrazu lepiej trzyma kształt. Decyduje prowadzący projekt i ten sam model dostają obie wersje.
