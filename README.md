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

## Logowanie Google (jednorazowa konfiguracja)

Google potwierdza tylko, kim jesteś. Dane leżą na Twoim serwerze, w katalogu `moj-trener-dane` obok strony (zapisuje je `sync.php`, wymaga PHP 7.4+ i HTTPS). Żadnych interfejsów API nie trzeba włączać.

1. https://console.cloud.google.com → nowy projekt „Moj Trener”.
2. Google Auth Platform → „Rozpocznij”: nazwa „Mój Trener”, odbiorcy zewnętrzni.
3. „Klienci” → „Utwórz klienta” → **Aplikacja internetowa**. W „Autoryzowane źródła JavaScript” wpisz adres strony, np. `https://twojadomena.pl` (bez ukośnika i ścieżki). Skopiuj identyfikator klienta.
4. „Klienci” → „Utwórz klienta” → **Android**: pakiet `pl.mojtrener.app`, SHA-1 `9E:67:21:D7:DD:9D:EC:CE:C9:1A:FA:D3:D7:E0:7D:0F:67:D6:87:A7`.
5. Identyfikator klienta internetowego i adres strony wpisuje się w `google.json` (`client`, `server`) i wydaje nową wersję. To nie są hasła. `max` to największa liczba kont na serwerze (milion oznacza w praktyce brak limitu).

## Tętno, sen i widżet (Android)

Tętno i sen czytane są z Health Connect za osobną zgodą i zostają na telefonie (`trn-zd`): nie trafiają do synchronizacji, kopii ani logów. Obliczenia są w `logika.js`. Widżet rysuje `Widzet.java` z danych, które strona zapisuje przez `setWidget`; kroki w tle wymagają Androida 15 i osobnej zgody.

## Udostępnianie planów

Link ma postać `<adres aplikacji>/#plan=<kod>`. Cały plan jest po znaku `#`, więc nie trafia na serwer. Na Androidzie ten sam kod otwiera `mojtrener://plan?d=<kod>`. Przed dodaniem plan jest sprawdzany i pokazywany do zatwierdzenia.

## Kroki z zegarka Samsung (Android 14 lub nowszy)

Samsung Health → Ustawienia → Health Connect → zezwól na zapis kroków. Potem w aplikacji: Ustawienia → „Połącz z Health Connect”.

## Logi

Ustawienia → „Wyślij logi”. Podsumowanie: `node tools/logi.js plik.txt`.

## Nagrania lektorów

`python3 tools/glosy.py <katalog modeli Piper>` dogrywa brakujące kwestie. Głosy: Piper (darkman, gosia, mc_speech; dane CC0). Modele dostrojono z głosu lessac, którego dane mają ograniczenia licencyjne: przed użyciem komercyjnym trzeba to sprawdzić.
