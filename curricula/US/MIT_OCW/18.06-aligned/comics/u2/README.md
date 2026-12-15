# Lernziel-Comics & DIN-A4-OER-Lernblätter · Lineare Algebra Einheit U2

Dieses Verzeichnis enthält alle 14 kanonischen zweisprachigen (`de` / `en`) 2K-Ideen-Comics (`1512 × 2688`, Hochformat), die Gate-S-geprüften Storyboards (`storyboards.json`), die Lehrplan- und OER-Handout-Metadaten (`oer-handouts.json`) sowie das SHA-256-gebundene Qualitätsledger (`comic-qa.json`) für Einheit **U2 · Matrizenmultiplikation und inverse Matrizen**.

## Abgedeckte 7 Verständnisziele (`DE` + `EN`)

1. `u2-01-product-entry` (`ce200b4c-a5b2-5f46-a0fb-fea12cd4f131`): Einen Eintrag eines Matrizenprodukts berechnen
2. `u2-02-columns-and-rows` (`ca5fadbe-bc02-5b8f-93f6-260d282567d6`): Ein Produkt spaltenweise und zeilenweise aufbauen
3. `u2-03-columns-times-rows` (`1e5dd502-17e1-515f-b70a-635c2bbe0f1c`): Ein Produkt als Summe von Spalten mal Zeilen schreiben
4. `u2-04-block-multiplication` (`2110ccc4-c980-5557-8ed4-ae8c058f107d`): Matrizen blockweise multiplizieren
5. `u2-05-order-rules` (`d78472df-ce6a-5946-a9e8-b03ab6f81082`): Die Rechengesetze der Matrizenmultiplikation anwenden
6. `u2-06-invertibility` (`abab02f7-cb47-594a-b28c-ba6186ffbd77`): Entscheiden, ob eine quadratische Matrix invertierbar ist
7. `u2-07-gauss-jordan` (`ea1467ac-faf5-5f0e-aaa2-cebefc12c2da`): Eine Inverse mit dem Gauß-Jordan-Verfahren berechnen

## Dreistufige QS-Schleife & Deployment

Wie in Einheit U1 durchläuft jedes Blatt **Gate S** (Storyboard- & Voraussetzungsprüfung ohne Vorgriffe wie Determinanten), **Gate V** (unabhängige blinde Pixel-, Zahlen-, Format- und Rechtschreibprüfung auf `1512 × 2688` und `360 × 640`) und **Gate H** (`comic-qa.json`).

```bash
python3 scripts/deploy_comics.py
```
