# Mój Trener
Aplikacja treningowa po polsku: postać 3D pokazuje ćwiczenia w ruchu, pracujące mięśnie zapalają się na żółto, pomarańczowo i czerwono.

- 88 ćwiczeń i 28 planów: plan 12-tygodniowy A/B, FBW, góra, nogi, core, kalistenika, gumy, joga, rozciąganie, ruchomość
- potwierdzanie serii, powtórzenia i ciężar, minutniki, przerwy, sugestie progresji
- „Mój sprzęt”, wymiana ćwiczeń i łatwiejsze kroki do trudnych ćwiczeń
- lektor (trzy postacie), liczenie powtórzeń z kamery (obraz zostaje na urządzeniu)
- kroki, waga, obwód, zdjęcia, historia

## Instalacja
- **Android:** pobierz `moj-trener.apk` z [najnowszego wydania](https://github.com/czwartynski/moj-trener/releases/latest). Aplikacja sama sprawdza i pobiera nowe wersje, instalację potwierdza użytkownik.
- **Windows, macOS, iPhone:** otwórz https://czwartynski.github.io/moj-trener/ i wybierz „Zainstaluj” lub „Dodaj do ekranu początkowego”.

## Wydanie nowej wersji
`tools/release.sh patch --notes "Co nowego"`, potem GitHub Release z plikiem `dist/moj-trener.apk`, a na końcu push do `main` (Pages publikuje się samo). Kolejność jest ważna: telefony sprawdzają `version.json` ze strony. Klucz podpisu nie jest w repozytorium, bez niego nie da się wydać aktualizacji.

Format danych ćwiczeń: [FORMAT.md](FORMAT.md). Agenci do pracy nad projektem: `.claude/agents/`.

## Zasoby
Postać i lektorzy: MakeHuman (CC0), fikcyjne osoby. three.js (MIT), MediaPipe Pose Landmarker (Apache-2.0), krój Barlow (OFL).

Wskazówki mają charakter ogólny i nie zastępują porady lekarza ani fizjoterapeuty.
