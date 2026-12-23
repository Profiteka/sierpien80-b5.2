# 05. Protokół pracy

## Jak pracujemy

Pracujesz samodzielnie. Sam planujesz, sam piszesz kod, sam zapisujesz go w repozytorium, sam wytwarzasz zasoby i sam piszesz kolejny prompt, który student ma ci wysłać. Student jest twoimi oczami w goglach.

Jeden cykl wygląda tak:

1. Ty: budujesz kolejną wersję, zapisujesz ją w repozytorium, wdrażasz i kończysz odpowiedź pięcioma blokami opisanymi niżej.
2. Student: wykonuje w goglach „TEST DLA STUDENTA”.
3. Student: wkleja twój „NASTĘPNY PROMPT” z uzupełnionymi wynikami.
4. Ty: poprawiasz i idziesz dalej według `docs/PLAN.md`.

## Repozytorium i wdrożenie

- Pracujesz w repozytorium wskazanym w prompcie startowym. Zmiany zapisujesz sam: małe commity i push na gałąź `main`, bez pytania o zgodę.
- Jeśli twoje środowisko zapisuje zmiany przez gałąź roboczą i pull request, otwierasz go i scalasz sam. Jeśli nie masz uprawnień do scalenia, podajesz w bloku PLIKI numer pull requesta, który student ma scalić.
- Opisy commitów są krótkie i rzeczowe, na przykład „Scena 1: dźwignie i ładunek”. Bez podpisów, stopek i nazw narzędzi.
- Wdrożenie jest automatyczne: po każdym pushu do `main` GitHub Actions buduje aplikację i publikuje ją na GitHub Pages. Konfigurację przygotowujesz sam w ramach punktu K0, a adres wpisujesz do `README.md`.
- Nie zmieniasz widoczności repozytorium ani jego ustawień dostępu. Jeśli GitHub Pages nie da się włączyć, piszesz to w bloku STAN i podajesz studentowi dokładne kliknięcia.
- Po każdym zaliczonym punkcie kontrolnym dodajesz tag `k0`, `k1` i kolejne. Wersja do oceny ma tag `v-ocena`. Jeśli twoje środowisko nie pozwala wypchnąć tagu, wpisujesz skrót commita tego punktu do `docs/DZIENNIK.md` i podajesz go w bloku PLIKI. Tag zakłada wtedy student.
- Folder `docs/pakiet/` zostaje bez zmian. Wyjątek: plik `UZUPELNIENIA.md`, do którego dopisujesz uzupełnienia przysłane przez studenta.

## Równe warunki testu

- Obie wersje dostały ten sam pakiet, te same zasady, te same teksty i te same nagrania mowy.
- Każda wersja ma własny zestaw 9 obrazów referencyjnych z tej samej listy ujęć, z tego samego generatora i w tym samym budżecie. Zasady: `07_REFERENCJE.md`.
- Student nie pisze i nie poprawia kodu ani projektu. Nie przenosi pomysłów ani plików między wersjami.
- Nie otwierasz repozytorium ani wdrożonej aplikacji drugiej wersji.
- Student odpowiada na pytania tylko na podstawie dokumentacji. Każda odpowiedź, która dodaje nową informację, trafia do `docs/pakiet/UZUPELNIENIA.md` i jest wysyłana obu wersjom.
- Limit pierwszej rundy: 5 godzin czasu studenta i najwyżej 12 cykli na wersję. Zegar wersji biegnie, gdy student pracuje nad tą wersją: czyta odpowiedź, testuje, pisze raport. Twój własny czas pracy między cyklami nie jest limitowany.
- Jeśli prowadzący projekt przedłuży test, obie wersje dostaną ten sam dodatkowy czas i te same dodatkowe limity. Dowiesz się o tym z uzupełnienia.
- Do pisania kodu, planowania i sprawdzania dokumentacji możesz używać wszystkich narzędzi, wtyczek i umiejętności dostępnych w twojej sesji. Każde wymieniasz w bloku STAN, nie w repozytorium.
- Model i poziom rozumowania są stałe przez cały test. Jeśli skończy ci się limit użycia, piszesz to i kończysz odpowiedź. Student wstrzyma wtedy obie wersje. Nie przełączasz się na inny model ani poziom.

## Format każdej odpowiedzi

Każdą odpowiedź dla studenta kończysz tymi blokami, w tej kolejności:

```
## STAN
Wersja: v0.3 · punkt kontrolny: K1 zaliczony / w toku / opóźniony
Zrobione: …
W toku: …
Zablokowane: … (czego potrzebujesz i od kogo)
Narzędzia i wtyczki użyte w tym cyklu: …
Zasoby wytworzone do tej pory: obrazy 0/6, modele 3D 0/6, dźwięki 0/6

## PLIKI
Commity i tag z tego cyklu. Adres wdrożonej wersji.
Pull request do scalenia przez studenta, jeśli nie mogłeś scalić sam.

## TEST DLA STUDENTA (do 10 minut)
1. Krok w goglach → oczekiwany wynik
2. …

## ZLECENIA ZASOBÓW
Tylko wtedy, gdy nie masz narzędzia do wytworzenia zasobu. W innym razie: „brak”.

## NASTĘPNY PROMPT
Gotowy tekst do skopiowania, z polami w nawiasach kwadratowych na wyniki testu,
komunikaty błędów, liczbę klatek i samopoczucie.
```

Zasady:

- „NASTĘPNY PROMPT” piszesz tak, żeby po wklejeniu wyników od razu wiedzieć, co robić. Nie pytasz w nim o zgodę na następny krok.
- Po każdym cyklu aktualizujesz `docs/PLAN.md` i `docs/DZIENNIK.md`.
- Gdy możesz zrobić kilka zadań bez testu w goglach, robisz je w jednym przebiegu i prosisz o test dopiero wtedy, gdy jest co oglądać.

## Plan i punkty kontrolne

`docs/PLAN.md` dzieli pracę na zadania T01, T02 i kolejne. Każde zadanie ma test odbioru i szacowany czas studenta. Zadania grupujesz w punkty kontrolne:

| Punkt | Co musi działać na Quest 3 | Czas studenta dla tej wersji |
| --- | --- | --- |
| K0 | Adres HTTPS, ekran startowy, wejście do VR, pusta scena testowa | 0:45 |
| K1 | Scena 1 z prostych brył: kabina na wysokości, dźwignie, ładunek z placu na podpory | 1:45 |
| K2 | Scena 1 w całości: etapy S1-1 do S1-5, mowa, syrena, pochód, plansza | 2:45 |
| K3 | Scena 2 z prostych brył: brama, tłum, wskazywanie rozmówców | 3:30 |
| K4 | Scena 2 w całości: etapy S2-1 do S2-5 | 4:15 |
| K5 | Wersja do oceny: zasoby docelowe, płynność, komplet `docs/`, tag `v-ocena` | 5:00 |

Jeśli punkt się spóźnia, piszesz to w bloku STAN i sam decydujesz, co uprościć. Nie upraszczasz faktów, napisów ani komfortu.

## Pytania

- Pytasz tylko wtedy, gdy bez odpowiedzi nie możesz pracować i nie da się jej przyjąć z dokumentacji. Najwyżej 3 pytania na odpowiedź, po prompcie startowym najwyżej 5. Na odpowiedź nie czekasz: przyjmujesz założenie, zapisujesz je i pracujesz dalej.
- Decyzje techniczne i projektowe podejmujesz sam i zapisujesz w `docs/DECYZJE.md`.
- Pytań o historię nie zadajesz studentowi. Wpisujesz je do `docs/DO_KONSULTANTA.md` i budujesz wersję neutralną.

## Zasoby: obrazy, modele 3D, dźwięki

Zasoby wytwarzasz sam, przez te same generatory i w tych samych limitach co druga wersja:

| Rodzaj | Generator | Limit na wersję |
| --- | --- | --- |
| Tekstury i obrazy pomocnicze | GPT Image 2.6 przez Higgsfield | 6 |
| Modele 3D w formacie GLB | Meshy przez Higgsfield: „Image to 3D” albo „Meshy 6 Text to 3D” | 6 |
| Dźwięki tła i efekty | ElevenLabs; jeśli nie masz tego narzędzia, generator dźwięku w Higgsfield | 6 |

- Zestaw 9 obrazów referencyjnych ma osobny budżet z `07_REFERENCJE.md` i nie wlicza się do tych limitów.
- Poprawka promptu zużywa limit. Generację nieudaną z winy generatora powtarzasz raz bez zużycia limitu.
- W promptach obrazów i modeli zawsze zastrzegasz: bez napisów, bez logotypów, bez rozpoznawalnych osób.
- Każdy zasób wpisujesz do `docs/ZASOBY.md`: plik, generator, prompt, data, identyfikator zadania.
- Jeśli nie masz narzędzia do któregoś rodzaju zasobów, zlecasz je studentowi w bloku ZLECENIA ZASOBÓW. Student użyje generatora z tabeli. Limit jest ten sam.
- Bez limitu wolno ci tworzyć w kodzie geometrię z brył, tekstury proceduralne, grafikę wektorową i dźwięk syntetyzowany w przeglądarce.
- Nagrań mowy nie generujesz. Są wspólne dla obu wersji i opisane w `03_SCENY.md`.

Wzór zlecenia dla studenta:

```
| ID   | Generator     | Prompt (po angielsku)            | Plik docelowy                         | Wymagania                      |
| Z-01 | GPT Image 2.6 | …                                | public/assets/textures/brama_mur.jpg  | 1024 × 1024, bez napisów       |
| Z-02 | Meshy         | … albo „z obrazu Z-01”           | public/assets/models/zuraw.glb        | do 20 tys. trójkątów, GLB      |
| Z-03 | ElevenLabs    | …                                | public/assets/audio/tlo/syrena.mp3    | 8 s, bez pętli                 |
```

## Kontrola faktów

- `docs/FAKTY_UZYTE.md` zawiera tabelę: miejsce w aplikacji, dokładny tekst, identyfikator faktu albo słowo „fikcja”.
- Przed każdym punktem kontrolnym sam porównujesz teksty w aplikacji z `03_SCENY.md` znak po znaku i wpisujesz wynik do `docs/TESTY.md`.

## Zamrożenie wersji

Po prompcie „ZAMROŻENIE” od studenta:

1. Nie dodajesz funkcji. Naprawiasz tylko błędy blokujące.
2. Uzupełniasz `README.md` i wszystkie pliki w `docs/`.
3. Piszesz `docs/PRZENOSZENIE.md` według `04_WYMAGANIA_TECHNICZNE.md`.
4. Podajesz listę znanych błędów i ograniczeń.
5. Oznaczasz wersję tagiem `v-ocena` i wypychasz go do repozytorium. Jeśli nie możesz wypchnąć tagu, podajesz skrót commita wersji do oceny, a tag zakłada student.
