# 06. Kryteria oceny

Obie wersje ocenia ECS. Oceniający widzą tylko oznaczenia „Wersja A” i „Wersja B” i nie wiedzą, kto zbudował którą. Ocenie podlega wersja oznaczona tagiem `v-ocena`.

## Punktacja: 100 punktów

### Część A. Oceniający w goglach: 50 punktów

Co najmniej sześć osób wskazanych przez ECS przechodzi obie wersje na Quest 3, połowa zaczyna od A, połowa od B. Po każdej wersji wypełniają ankietę w skali 1–5.

| Kryterium | Punkty | Pytanie do oceniającego |
| --- | --- | --- |
| Wrażenie | 15 | Jak mocne wrażenie zrobiły sceny? |
| Zrozumiałość | 12 | Czy przez cały czas było jasne, co trzeba robić? |
| Komfort | 10 | Jak oceniasz samopoczucie fizyczne i wygodę sterowania? |
| Przekaz historyczny | 8 | Czy było jasne, co jest prawdą, a co fikcją? Co zostało w pamięci? |
| Preferencja | 5 | Którą wersję warto pokazać zwiedzającym? |

### Część B. Pomiary: 25 punktów

| Kryterium | Punkty | Jak mierzone |
| --- | --- | --- |
| Ukończenie bez pomocy | 10 | Odsetek oceniających, którzy przeszli obie sceny bez podpowiedzi z zewnątrz |
| Płynność | 8 | Klatki na sekundę na Quest 3 w obu scenach: nakładka OVR Metrics Tool i tryb `?debug=1` |
| Stabilność | 4 | Liczba błędów blokujących i awarii we wszystkich sesjach |
| Ładowanie i rozmiar | 3 | Czas pierwszego ładowania i rozmiar aplikacji |

### Część C. Ocena ekspercka: 25 punktów

| Kryterium | Punkty | Kto ocenia |
| --- | --- | --- |
| Zgodność z kartą faktów | 10 | Historyk albo edukator ECS: teksty w aplikacji kontra `02_KARTA_FAKTOW.md` i `03_SCENY.md` |
| Kod i przenośność | 10 | Programista wskazany przez prowadzącego, na archiwum z tagu `v-ocena` bez historii zmian: struktura, czytelność, dane scen w JSON, zasoby GLB, `docs/PRZENOSZENIE.md` |
| Zgodność z zakresem | 5 | Prowadzący projekt: lista z „Definicji ukończenia” w `01_BRIEF.md` |

## Jak liczymy punkty

- Ankieta: punkty = średnia ocena ÷ 5 × waga kryterium. Preferencja: odsetek oceniających, którzy wybrali tę wersję, × 5.
- Ukończenie bez pomocy: odsetek oceniających × 10.
- Płynność, średnia z obu scen: co najmniej 72 kl./s to 8 pkt, 60–71 to 5 pkt, 45–59 to 2 pkt, mniej to 0 pkt.
- Stabilność: bez awarii i błędów blokujących 4 pkt, jedno zdarzenie 2 pkt, więcej 0 pkt.
- Ładowanie i rozmiar: do 20 s i do 80 MB 3 pkt, jeden limit przekroczony 1,5 pkt, oba 0 pkt.
- Ocena ekspercka: ekspert wystawia punkty w skali kryterium i uzasadnia je na piśmie.
- Różnicę mniejszą niż 5 punktów traktujemy jako remis.

## Błędy krytyczne

Wersja z błędem krytycznym dostaje 0 punktów w części C i nie może być pokazana w ECS przed poprawką:

- zdanie o historii spoza karty faktów albo zmieniona liczba, data lub godzina,
- postać, twarz albo głos osoby historycznej,
- logotyp, czytelny portret albo czytelny wizerunek religijny,
- nazwa asystenta AI, który zbudował wersję, albo jego producenta widoczna w aplikacji, adresie lub repozytorium.

## Wskaźniki procesu

Nie dają punktów, ale trafiają do raportu obok wyniku:

- czas studenta zużyty na wersję i liczba cykli,
- punkty kontrolne K0–K5 zaliczone w terminie,
- liczba interwencji studenta poza protokołem,
- liczba wytworzonych zasobów każdego rodzaju,
- zużycie limitów albo kredytów w narzędziach.

Przy remisie decyduje prowadzący projekt na podstawie tych wskaźników i uwag oceniających.
