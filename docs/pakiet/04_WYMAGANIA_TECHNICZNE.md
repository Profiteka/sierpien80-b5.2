# 04. Wymagania techniczne

## Platforma

- Gogle Meta Quest 3, przeglądarka Meta Quest, sesja WebXR `immersive-vr`.
- Aplikacja jest statyczną stroną pod publicznym adresem HTTPS. WebXR działa tylko w bezpiecznym kontekście. Nie ma serwera aplikacji ani bazy danych.
- Hosting: GitHub Pages z repozytorium tej wersji, chyba że prowadzący projekt wskaże inny. Wdrożenie jest automatyczne: GitHub Actions buduje i publikuje aplikację po każdym pushu do `main`. Konfigurację przygotowujesz sam i opisujesz w `README.md`.

## Technologia

- Zalecany zestaw: Immersive Web SDK (IWSDK) Mety na Three.js. Projekt zakłada się poleceniem `npm create @iwsdk@latest`, pakiet główny to `@iwsdk/core`, wymagany jest Node.js 20.19 lub nowszy, serwer deweloperski to Vite z `@iwsdk/vite-plugin-dev`.
- Inny zestaw WebXR jest dozwolony, jeśli działa w przeglądarce Meta Quest i uzasadnisz wybór w `docs/DECYZJE.md`.
- Zanim użyjesz interfejsu IWSDK, WebXR albo funkcji przeglądarki Quest, sprawdź go w aktualnej dokumentacji Mety. Twoja wiedza o tych narzędziach może być nieaktualna.
  - Z powłoki: `npx -y metavr docs search "<temat>"`, potem `npx -y metavr docs fetch "<adres>"`.
  - Jako serwer MCP: `npx -y metavr mcp install <narzędzie>`. Obsługiwane narzędzia wypisze `npx -y metavr mcp install --help`.
  - Bez powłoki: wyszukiwarka ograniczona do developers.meta.com albo prośba do studenta o wynik polecenia.
- Do pisania kodu wolno ci korzystać z każdej wtyczki, umiejętności i narzędzia, które masz w swojej sesji. Wymień je w bloku STAN w odpowiedzi dla studenta, nie w repozytorium.

## Sterowanie

- Kontrolery Quest 3 są podstawą. Śledzenie dłoni jest opcjonalne.
- W IWSDK interakcje buduje się na znacznikach ECS, takich jak `RayInteractable`, `OneHandGrabbable` i `DistanceGrabbable`, oraz na funkcji `features.grabbing` w `World.create(...)`. Zweryfikuj to w dokumentacji przed użyciem.
- Nie włączasz lokomocji: żadnego chodzenia gałką ani teleportacji.

## Wydajność

Cele dla Quest 3, mierzone w obu scenach:

| Miara | Cel | Skąd |
| --- | --- | --- |
| Płynność | średnio co najmniej 72 kl./s, bez serii spadków poniżej 60 | budżet ok. 13,9 ms na klatkę (1000 ms ÷ 72) |
| Wywołania rysowania | poniżej 100 na klatkę | wytyczne Mety dla IWSDK |
| Tekstury | do 2048 × 2048, zwykle 1024 × 1024 lub mniej | wytyczne Mety dla IWSDK |
| Rozmiar całej aplikacji | do 80 MB | cel projektu |
| Czas pierwszego ładowania | do 20 s przez Wi-Fi | cel projektu |

- Tłum rysujesz instancjami (`THREE.InstancedMesh`) albo równoważną techniką.
- Liczniki `renderer.info.render.calls` i `renderer.info.render.triangles` pokazujesz w trybie diagnostycznym.
- Nie zakładaj domyślnej częstotliwości odświeżania. Sprawdź w dokumentacji Mety („WebXR frame rate control”), z jaką częstotliwością przeglądarka uruchamia sesję na Quest 3, i ustaw docelową częstotliwość sesji jawnie: 72 Hz albo wyższą, jeśli ją utrzymasz.

## Komfort

- Kamera rusza się tylko wtedy, gdy rusza się głowa gracza. Wyjątek: obrót kabiny żurawia, jeśli spełnia warunek z `03_SCENY.md`.
- Horyzont jest stabilny. W scenie 1 kabina daje stałe odniesienie w polu widzenia.
- Żadnych błysków częstszych niż trzy na sekundę.
- Napisy mają wysokość liter czytelną z 1,5–2 m i dobry kontrast.
- Głośność mowy jest wyrównana, a syrena nie jest boleśnie głośna.

## Tryb diagnostyczny i parametry adresu

| Parametr | Działanie |
| --- | --- |
| `?scene=1` lub `?scene=2` | Start od wskazanej sceny |
| `?debug=1` | Nakładka: klatki na sekundę (średnia i 1% najgorszych), wywołania rysowania, trójkąty, nazwa etapu, ostatnie błędy JavaScript |
| `?skip=S1-3` | Skok do etapu o podanym identyfikatorze |

W trybie diagnostycznym plansza końcowa pokazuje średnią i 1% najgorszych klatek dla całej sceny.

## Struktura repozytorium

```
AGENTS.md
README.md                    jak uruchomić, zbudować i wdrożyć
src/                         kod aplikacji
content/scena1.json          etapy, czasy, teksty, pozycje, warunki przejść
content/scena2.json
public/assets/models/        modele GLB
public/assets/textures/
public/assets/audio/mowa/    wspólne nagrania mowy
public/assets/audio/tlo/     dźwięki i tła tej wersji
docs/pakiet/                 ten pakiet, bez zmian
docs/ref/                    obrazy referencyjne tej wersji i ich pochodzenie
docs/PLAN.md                 zadania T01… z testami odbioru i stanem
docs/DZIENNIK.md             co zrobiono w każdym cyklu
docs/DECYZJE.md              decyzje projektowe z uzasadnieniem
docs/ZASOBY.md               rejestr zasobów: plik, narzędzie, prompt, data
docs/FAKTY_UZYTE.md          tekst w aplikacji → identyfikator faktu
docs/DO_KONSULTANTA.md       pytania historyczne bez odpowiedzi
docs/PRZENOSZENIE.md         jak przenieść projekt do Unity i Unreal
docs/TESTY.md                listy testów dla studenta i ich wyniki
```

## Przenośność do Unity i Unreal

Kod WebXR nie przenosi się do silnika natywnego. Przenoszą się zasoby, dane i projekt. Dlatego:

1. Modele zapisujesz jako glTF 2.0 w plikach GLB: metry, oś Y w górę, materiały PBR metallic-roughness, bez rozszerzeń specyficznych dla jednej biblioteki.
2. Dźwięk: do repozytorium trafia też plik źródłowy WAV 48 kHz obok wersji skompresowanej, jeśli generator go udostępnia. Wspólne nagrania mowy dostajesz jako MP3.
3. Teksty, czasy, pozycje i warunki przejść trzymasz w `content/*.json`, nie w kodzie.
4. Logikę każdej sceny opisujesz jako automat stanów zgodny z etapami z `03_SCENY.md`: stany, zdarzenia, przejścia, limity czasu.
5. W `docs/PRZENOSZENIE.md` opisujesz: listę zasobów do importu, automat stanów każdej sceny, mapowanie interakcji na odpowiedniki w Unity i Unreal oraz to, czego nie da się przenieść.

## Neutralność testu

- W aplikacji, adresie, `README.md`, komentarzach, nazwach plików, plikach w `docs/` i komunikatach commitów nie pada nazwa asystenta AI, który buduje tę wersję, jego producenta ani jego narzędzi programistycznych. Nie tworzysz plików konfiguracyjnych nazwanych od swojego narzędzia. Nie dodajesz podpisów współautora w commitach.
- Nazwy generatorów zasobów z `05_PROTOKOL_PRACY.md` są takie same w obu wersjach. Poza folderem `docs/pakiet/` wolno je podawać tylko w `docs/ZASOBY.md` i `docs/ref/POCHODZENIE.md`.
- Tytuł aplikacji: „Sierpień 80 – demo”. Oznaczenie wersji („Wersja A” albo „Wersja B”) ustawia jedna stała w konfiguracji i pokazuje je tylko ekran startowy.

## Zasoby i licencje

- Używasz wyłącznie zasobów wygenerowanych w tym projekcie, własnych zdjęć zespołu i bibliotek na otwartych licencjach.
- Każdy zasób ma wpis w `docs/ZASOBY.md`. Każda biblioteka ma wpis z licencją w `README.md`.
- Czcionki mają otwartą licencję i są dołączone do repozytorium.

## Jakość kodu

- Kod jest czytelny, podzielony na moduły i bez martwych fragmentów.
- Konsola przeglądarki nie pokazuje błędów podczas przejścia obu scen.
- `README.md` pozwala osobie trzeciej uruchomić i wdrożyć projekt w 15 minut.
