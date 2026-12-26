# Mój Trener
Aplikacja treningowa po polsku: postać 3D pokazuje ćwiczenia w ruchu, pracujące mięśnie zapalają się na żółto, pomarańczowo i czerwono.

- 88 ćwiczeń i 28 planów: plan 12-tygodniowy A/B, FBW, góra, nogi, core, kalistenika, gumy, joga, rozciąganie, ruchomość
- potwierdzanie serii, powtórzenia i ciężar, minutniki, przerwy, sugestie progresji
- „Mój sprzęt”, wymiana ćwiczeń i łatwiejsze kroki do trudnych ćwiczeń
- lektor (trzy postacie), liczenie powtórzeń z kamery (obraz zostaje na urządzeniu)
- kroki, waga, obwód, zdjęcia, historia

## Instalacja
- **Android:** pobierz `moj-trener.apk` [stąd](https://github.com/czwartynski/moj-trener/raw/main/moj-trener.apk). Aplikacja sama sprawdza i pobiera nowe wersje, instalację potwierdza użytkownik.
- **Windows, macOS, iPhone:** otwórz https://czwartynski.github.io/moj-trener/ i wybierz „Zainstaluj” lub „Dodaj do ekranu początkowego”.

## Wydanie nowej wersji
`tools/release.sh patch --notes "Co nowego"`, potem commit i push do `main`. Skrypt kopiuje podpisany `moj-trener.apk` do głównego katalogu, telefony sprawdzają `version.json` z `main`, a wersja na komputer publikuje się sama na GitHub Pages. Klucz podpisu nie jest w repozytorium, bez niego nie da się wydać aktualizacji.

## Własny serwer
Wypakuj `dist/moj-trener-www.zip` do katalogu strony (może być podkatalog). Wymagania: HTTPS (bez niego nie działa instalacja ani kamera), `.mjs` jako `text/javascript`, `.wasm` jako `application/wasm`, a `index.html`, `sw.js` i `version.json` bez długiej pamięci podręcznej. Dla Apache robi to dołączony `.htaccess`, w nginx ustaw to samo ręcznie. Dane użytkownika są zapisane w przeglądarce pod danym adresem, więc przy zmianie adresu przenieś je przez Ustawienia → Kopia danych.

Format danych ćwiczeń: [FORMAT.md](FORMAT.md). Agenci do pracy nad projektem: `.claude/agents/`.

## Zasoby
Postać i lektorzy: MakeHuman (CC0), fikcyjne osoby. three.js (MIT), MediaPipe Pose Landmarker (Apache-2.0), krój Barlow (OFL).

Wskazówki mają charakter ogólny i nie zastępują porady lekarza ani fizjoterapeuty.
