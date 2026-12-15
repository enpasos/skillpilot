# Lernziel-Comics & DIN-A4-OER-Lernblätter · Lineare Algebra Einheit U3

Dieses Verzeichnis enthält alle 16 kanonischen zweisprachigen (`de` / `en`) 2K-Ideen-Comics (`1512 × 2688`, Hochformat), die Gate-S-geprüften Storyboards (`storyboards.json`), die OER-Handout-Metadaten (`oer-handouts.json`, `schemaVersion: 2`) sowie das SHA-256-gebundene Qualitätsledger (`comic-qa.json`) für Einheit **U3 · Zerlegung, Permutationen und Transponierte** (`684be705-e7a9-58bb-9922-03def1d1e305`).

## Abgedeckte 8 Verständnisziele (`DE` + `EN`, wechselnde Studierendenfiguren)

Neben **Pilot** wechselt der Studierendencharakter über die acht Blätter ausgewogen zwischen **Leo**, **Mia**, **Amina** und **Noah** (je 4 männlich / 4 weiblich, identisch in `de` und `en`):

1. `u3-01-elimination-matrices` (`03fb084e-c18a-5e0d-8de7-8f05f5bdedfd`, **Leo**): Eliminationsschritte als Matrizen schreiben
2. `u3-02-product-inverse` (`57b00a02-4d1c-5e73-85de-e8ad8a277a84`, **Mia**): Ein Produkt von Matrizen invertieren
3. `u3-03-lu-factorization` (`825f9aad-bc7d-5ebc-a1e2-18dfb2f52089`, **Amina**): Die Zerlegungen $A = LU$ und $A = LDU$ bestimmen
4. `u3-04-elimination-cost` (`d9919c53-38d2-5113-82ae-51f599c240d7`, **Noah**): Den Rechenaufwand der Elimination abschätzen
5. `u3-05-transposes` (`1f688a50-a204-52e7-97df-f402b10830e5`, **Leo**): Produkte und Inverse transponieren
6. `u3-06-permutations` (`8d30c055-e9cc-5242-bf1c-163a5c334e95`, **Mia**): Zeilen mit Permutationsmatrizen umordnen
7. `u3-07-pa-lu` (`eeefb5a0-a3c1-5b74-b040-be4a591c2a99`, **Mia**): Mit Zeilenvertauschungen als $PA = LU$ zerlegen
8. `u3-08-symmetric-matrices` (`e239cd87-daf7-5096-bddd-a97544f91fb7`, **Noah**): Symmetrische Matrizen erkennen

## Dreistufige QS-Schleife & Deployment

Wie in den Einheiten U1 und U2 durchläuft jedes Blatt **Gate S** (Storyboard- & Voraussetzungsprüfung ohne Vorgriffe auf Vektorräume, Rang, Determinanten oder Eigenwerte und ohne Abschlussaufgaben-Spoiler), **Gate V** (unabhängige blinde Pixel-, Zahlen-, Format- und Rechtschreibprüfung auf `1512 × 2688` und `360 × 640`) und **Gate H** (`comic-qa.json`).

```bash
python3 scripts/derive_comic_web_images.py
python3 scripts/deploy_comics.py
```
