# Lernziel-Comics & DIN-A4-OER-Lernblätter · Lineare Algebra Einheit U6b

Dieses Verzeichnis enthält alle 12 kanonischen zweisprachigen (`de` / `en`) 2K-Ideen-Comics (`1512 × 2688`, Hochformat), die Gate-S-geprüften Storyboards (`storyboards.json`), die OER-Handout-Metadaten (`oer-handouts.json`, `schemaVersion: 2`) sowie das SHA-256-gebundene Qualitätsledger (`comic-qa.json`) für Einheit **U6b · Räume von Matrizen, Rang eins, Graphen und Netzwerke** (`0913a6db-1ef8-5a3b-964c-cb8079928ab2`).

## Abgedeckte 6 Verständnisziele (`DE` + `EN`, wechselnde Studierendenfiguren)

Neben **Pilot** wechselt der Studierendencharakter über die sechs Blätter gleichmäßig zwischen **Amina**, **Noah**, **Mia** und **Leo** (identisch in `de` und `en`):

1. `u6b-01-matrix-spaces` (`cec1a2a8-326a-542f-b2a4-ca2f89ba1cc4`, **Amina**): Eine Basis und die Dimension eines Raums von Matrizen bestimmen
2. `u6b-02-intersection-sum` (`8e60e66d-c9a9-58bd-8e2f-59c75f97cd7c`, **Noah**): Den Durchschnitt und die Summe zweier Unterräume bestimmen
3. `u6b-03-rank-one` (`42c9307e-3f57-5a10-adb2-056a04d1263d`, **Mia**): Eine Matrix vom Rang eins als Spalte mal Zeile schreiben
4. `u6b-04-incidence-matrix` (`4980bdc0-004f-595e-bfec-fd8cc9d04514`, **Leo**): Die Inzidenzmatrix eines Graphen aufstellen und ihren Nullraum bestimmen
5. `u6b-05-kirchhoff-loops` (`872326b4-4e60-59d5-be6e-7e46dd40c95c`, **Amina**): Die Ströme bestimmen, die die kirchhoffsche Knotenregel erfüllen
6. `u6b-06-trees-euler` (`079e5e62-0525-5a8c-96cb-4c7de9dd08d1`, **Noah**): Linear unabhängige Kanten mit einem Baum finden und unabhängige Kreise mit der eulerschen Formel zählen

## Dreistufige QS-Schleife & Deployment

Wie in den Einheiten U1 bis U6 durchläuft jedes Blatt **Gate S** (Storyboard- & Voraussetzungsprüfung ohne Vorgriffe auf Orthogonalität/Projektionen aus U7, Determinanten oder Eigenwerte und ohne Abschlussaufgaben-Spoiler), **Gate V** (unabhängige blinde Pixel-, Zahlen-, Matrix- und Rechtschreibprüfung auf `1512 × 2688` und `360 × 640`) und **Gate H** (`comic-qa.json`).

```bash
python3 scripts/derive_comic_web_images.py
python3 scripts/deploy_comics.py
```
