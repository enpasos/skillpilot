# Lernziel-Comics & DIN-A4-OER-Lernblätter · Lineare Algebra Einheit U8

Dieses Verzeichnis enthält alle 12 kanonischen zweisprachigen (`de` / `en`) 2K-Ideen-Comics (`1512 × 2688`, Hochformat), die Gate-S-geprüften Storyboards (`storyboards.json`), die OER-Handout-Metadaten (`oer-handouts.json`, `schemaVersion: 2`) sowie das SHA-256-gebundene Qualitätsledger (`comic-qa.json`) für Einheit **U8 · Kleinste Quadrate, orthogonale Matrizen und Gram-Schmidt-Verfahren** (`454f042d-d860-5ce6-bce2-c7883585301e`).

## Abgedeckte 6 Verständnisziele (`DE` + `EN`, wechselnde Studierendenfiguren)

Neben **Pilot** wechselt der Studierendencharakter über die sechs Blätter gleichmäßig zwischen **Amina**, **Noah**, **Mia** und **Leo** (identisch in `de` und `en`):

1. `u8-01-least-squares` (`228639dc-0c39-5266-a6ea-7ac250441d83`, **Amina**): Eine Kleinste-Quadrate-Lösung für ein unlösbares System bestimmen
2. `u8-02-fit-line` (`d02a25f0-ee57-5556-b8f5-815566cbaa6a`, **Noah**): Eine Ausgleichsgerade nach der Methode der kleinsten Quadrate bestimmen
3. `u8-03-orthonormal-columns` (`e4dd5d90-4f3a-5aac-aa93-63c78a5c4312`, **Mia**): Orthonormale Spalten und orthogonale Matrizen verwenden
4. `u8-04-orthonormal-projection` (`d7420c0d-a0b1-547f-aadb-55047cc51350`, **Leo**): Mit orthonormalen oder orthogonalen Spalten projizieren
5. `u8-05-gram-schmidt` (`00c5180c-f41a-5a3e-84fa-65035cc042df`, **Amina**): Linear unabhängige Vektoren nach Gram-Schmidt orthonormalisieren
6. `u8-06-qr-factorization` (`7c59107d-6dfb-596a-9d7c-9532891b36ed`, **Noah**): Das Ergebnis des Gram-Schmidt-Verfahrens als $A = QR$ schreiben

## Dreistufige QS-Schleife & Deployment

Wie in den Einheiten U1 bis U7 durchläuft jedes Blatt **Gate S** (Storyboard- & Voraussetzungsprüfung ohne Vorgriffe auf Determinanten aus U9, Eigenwerte aus U10 oder Teil III und ohne Abschlussaufgaben-Spoiler), **Gate V** (unabhängige blinde Pixel-, Zahlen-, Geometrie- und Rechtschreibprüfung auf `1512 × 2688`) und **Gate H** (`comic-qa.json`).

```bash
python3 scripts/derive_comic_web_images.py
python3 scripts/deploy_comics.py
```
