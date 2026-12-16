# Lernziel-Comics & DIN-A4-OER-Lernblätter · Lineare Algebra Einheit U7

Dieses Verzeichnis enthält alle 16 kanonischen zweisprachigen (`de` / `en`) 2K-Ideen-Comics (`1512 × 2688`, Hochformat), die Gate-S-geprüften Storyboards (`storyboards.json`), die OER-Handout-Metadaten (`oer-handouts.json`, `schemaVersion: 2`) sowie das SHA-256-gebundene Qualitätsledger (`comic-qa.json`) für Einheit **U7 · Orthogonalität und Projektionen** (`073299b6-59a3-596e-83b0-338a771d4480`).

## Abgedeckte 8 Verständnisziele (`DE` + `EN`, wechselnde Studierendenfiguren)

Neben **Pilot** wechselt der Studierendencharakter über die acht Blätter gleichmäßig zwischen **Amina**, **Noah**, **Mia** und **Leo** (identisch in `de` und `en`):

1. `u7-01-orthogonal-vectors` (`8414a743-eefe-5e8e-bec3-87cf1d3837a9`, **Amina**): Zwei Vektoren auf Orthogonalität prüfen
2. `u7-02-orthogonal-subspaces` (`f1f9d76b-e2fd-52de-9013-2febc372092f`, **Noah**): Zwei Unterräume auf Orthogonalität prüfen
3. `u7-03-four-subspaces-orthogonal` (`78cd130e-e9fe-5f15-81f9-1291833533fe`, **Mia**): Die orthogonalen Paare der vier Unterräume nachweisen
4. `u7-04-orthogonal-complements` (`bd1ef377-6c4c-5364-afff-c2c8abc1821b`, **Leo**): Das orthogonale Komplement eines Unterraums bestimmen
5. `u7-05-ata` (`00a19968-f0d5-5e88-9aa1-3593075692ac`, **Amina**): Entscheiden, wann $A^{\mathrm T}A$ invertierbar ist
6. `u7-06-projection-line` (`f650ceda-a170-571f-9c78-655ab9821d96`, **Noah**): Einen Vektor auf eine Gerade projizieren
7. `u7-07-projection-subspace` (`9fe43b35-ead9-56c0-b51f-a49955ab9074`, **Mia**): Mit Normalgleichungen auf einen Spaltenraum projizieren
8. `u7-08-projection-matrix` (`96f30cd1-5100-538d-8afb-34ce59bd8221`, **Leo**): Die Projektionsmatrix für einen Spaltenraum aufstellen

## Dreistufige QS-Schleife & Deployment

Wie in den Einheiten U1 bis U6b durchläuft jedes Blatt **Gate S** (Storyboard- & Voraussetzungsprüfung ohne Vorgriffe auf Kleinste Quadrate, orthonormale Spalten, Gram-Schmidt oder $A = QR$ aus U8, Determinanten aus U9 oder Eigenwerte aus U10 und ohne Abschlussaufgaben-Spoiler), **Gate V** (unabhängige blinde Pixel-, Zahlen-, Geometrie- und Rechtschreibprüfung auf `1512 × 2688`) und **Gate H** (`comic-qa.json`).

```bash
python3 scripts/derive_comic_web_images.py
python3 scripts/deploy_comics.py
```
