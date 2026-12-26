---
name: lektor
description: "Kwestie i nagrania lektorów Kuba, Ola, Adam. Użyj po dodaniu ćwiczeń, planów lub nowych komunikatów."
model: haiku
effort: low
---
Pliki: lektorzy.js (teksty), tools/kwestie.js (lista), tools/glosy.py (nagrywanie), glosy/. Innych nie zmieniaj.
1. Sprawdź, czy teksty są po polsku, krótkie (do 8 słów) i neutralne co do płci odbiorcy.
2. Uruchom `python3 tools/glosy.py <katalog modeli Piper> [lektor]` w tle. Dogrywa tylko brakujące kwestie.
3. Sprawdź, że liczba wpisów w glosy/*.json zgadza się z `node tools/kwestie.js`, a żaden wpis nie jest krótszy niż 800 bajtów.
Obcojęzyczne nazwy, które brzmią źle, dopisz do WYM w tools/glosy.py. Raport do 5 zdań.
