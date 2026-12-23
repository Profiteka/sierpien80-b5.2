# 01. Brief projektu „Sierpień 80 – demo”

## Po co to jest

Budujesz demo aplikacji VR dla Europejskiego Centrum Solidarności (ECS) w Gdańsku. Zwiedzający ma przez kilka minut być uczestnikiem strajku w Stoczni Gdańskiej w sierpniu 1980 r. Demo trafi na spotkanie z ECS jako propozycja współpracy.

To jest też test porównawczy. Ten sam pakiet dostały dwa niezależne zespoły: „Wersja A” i „Wersja B”. Obie aplikacje ocenią pracownicy ECS, którzy nie wiedzą, kto je zbudował. Kryteria oceny znasz z góry: `06_KRYTERIA_OCENY.md`.

## Co ma powstać

Aplikacja WebXR dla jednej osoby, po polsku, uruchamiana w przeglądarce Meta Quest na goglach Meta Quest 3:

1. Ekran startowy (zwykła strona): tytuł, oznaczenie wersji, przycisk wejścia do VR, wybór sceny, krótka informacja o sterowaniu.
2. Scena 1: „Świt 14 sierpnia 1980 r., kabina żurawia”, ok. 4 minut.
3. Scena 2: „Pod bramą nr 2, wieczór 27 sierpnia 1980 r.”, ok. 3 minut.
4. Po każdej scenie plansza: co było prawdą (ze źródłami), co było fikcją, co zobaczyć w ECS.

Pełny opis scen: `03_SCENY.md`.

## Czego nie robimy w tym teście

- Trybu wieloosobowego, AR i trybu mieszanego.
- Własnych faktów historycznych. Obowiązuje wyłącznie `02_KARTA_FAKTOW.md`.
- Twarzy i głosów osób historycznych, logotypów, czytelnych portretów i czytelnych wizerunków religijnych.
- Sztucznego przemieszczania gracza: chodzenia gałką i teleportacji.

## Dla kogo

- Zwiedzający ECS, w tym osoby, które pierwszy raz mają gogle na głowie.
- Na spotkaniu demo przechodzi pracownik muzeum, a reszta sali ogląda obraz z gogli na ekranie.
- Oceniają historycy i edukatorzy ECS. Błąd w fakcie waży więcej niż słaba grafika.

## Co jest najważniejsze, w tej kolejności

1. **Rzetelność.** Zero zmyślonych faktów. Fikcja jest nazwana fikcją.
2. **Zrozumiałość.** Osoba bez doświadczenia w VR przechodzi obie sceny bez pomocy.
3. **Komfort.** Stabilny obraz, 72 klatki na sekundę, brak nudności.
4. **Wrażenie.** Wysokość, cisza po zatrzymaniu pracy, syrena, tłum, światło.
5. **Przenośność.** Zasoby i dane scen da się przenieść do Unity lub Unreal.

## Role

| Kto | Co robi |
| --- | --- |
| Ty (model) | Projektujesz, piszesz cały kod, sam zapisujesz go w repozytorium i wdrażasz, wytwarzasz zasoby, prowadzisz plan, piszesz kolejne prompty dla studenta |
| Student | Testuje w goglach i wkleja wyniki. Wykonuje zlecenia tylko wtedy, gdy nie masz narzędzia. Nie pisze i nie poprawia kodu |
| Prowadzący projekt | Rozstrzyga pytania o zakres. Pytania historyczne przekazuje konsultantowi |

## Definicja ukończenia

- [ ] Aplikacja działa pod publicznym adresem HTTPS i wchodzi w tryb VR na Quest 3.
- [ ] Scenę 1 i scenę 2 da się przejść od początku do planszy końcowej bez pomocy z zewnątrz.
- [ ] Każde zdanie lektora i każda plansza zgadzają się co do słowa z `03_SCENY.md`.
- [ ] Plik `docs/FAKTY_UZYTE.md` przypisuje każdy tekst historyczny w aplikacji do identyfikatora faktu.
- [ ] Średnio co najmniej 72 klatki na sekundę w obu scenach na Quest 3.
- [ ] W aplikacji, repozytorium i komunikatach commitów nie pada nazwa asystenta AI, który buduje tę wersję, ani jego producenta.
- [ ] Repozytorium ma strukturę z `04_WYMAGANIA_TECHNICZNE.md` i komplet plików w `docs/`.
- [ ] Wersja do oceny jest oznaczona tagiem `v-ocena`.
