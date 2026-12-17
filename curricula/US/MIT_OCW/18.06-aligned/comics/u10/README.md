# Lernziel-Comics & DIN-A4-OER-Lernblätter · Lineare Algebra Einheit U10

Dieses Verzeichnis enthält alle 16 kanonischen zweisprachigen (`de` / `en`) 2K-Ideen-Comics (`1512 × 2688`, Hochformat), die Gate-S-geprüften Storyboards (`storyboards.json`), die OER-Handout-Metadaten (`oer-handouts.json`, `schemaVersion: 2`) sowie das SHA-256-gebundene Qualitätsledger (`comic-qa.json`) für Einheit **U10 · Eigenwerte und Diagonalisierung** (`d344c5d1-365e-5852-84a1-8bab22af31d5`).

## Abgedeckte 8 Verständnisziele (`DE` + `EN`, wechselnde Studierendenfiguren)

Neben **Pilot** wechselt der Studierendencharakter über die acht Blätter gleichmäßig zwischen **Amina**, **Noah**, **Mia** und **Leo** (identisch in `de` und `en`):

1. `u10-01-eigenvectors` (`30cb20ef-76da-5c34-a777-fe936c986660`, **Amina**): Eigenvektoren und Eigenwerte erkennen
2. `u10-02-characteristic-equation` (`cfbf5cb9-dcc4-54cd-8c31-07d07ffd7c47`, **Noah**): Eigenwerte aus $\det(A - \lambda I) = 0$ bestimmen
3. `u10-03-trace-determinant` (`28654f60-be3f-51e6-aeec-0d35aa63bb07`, **Mia**): Eigenwerte mit Spur und Determinante prüfen
4. `u10-04-shift` (`c2fc0019-59a7-5882-872b-7ecb5c5ee124`, **Leo**): Eigenwerte durch $cI$ verschieben und allgemeine Matrixsummen untersuchen
5. `u10-05-missing-eigenvectors` (`db28d589-7310-5f4a-8e7e-4c0c5d7e8bbc`, **Amina**): Matrizen mit zu wenigen reellen Eigenvektoren erkennen
6. `u10-06-diagonalization` (`c5edbcd4-7568-569a-9981-682d356c0f13`, **Noah**): Eine Matrix als $A = S\Lambda S^{-1}$ diagonalisieren
7. `u10-07-powers` (`c2835cd9-1fa9-572f-b063-16375517c62b`, **Mia**): Matrixpotenzen aus Eigenwerten berechnen
8. `u10-08-difference-equations` (`c4be0896-3ff0-5d8e-b851-c8146ff8435c`, **Leo**): Differenzengleichungen $\mathbf{u}_{k+1} = A\mathbf{u}_k$ lösen

## Dreistufige QS-Schleife & Deployment

Wie in den Einheiten U1 bis U9 durchläuft jedes Blatt **Gate S** (Storyboard- & Voraussetzungsprüfung ohne Vorgriffe auf Differentialgleichungen/Markov-Matrizen aus U11 oder spätere Einheiten und ohne Abschlussaufgaben-Spoiler), **Gate V** (unabhängige blinde Pixel-, Zahlen-, Geometrie- und Rechtschreibprüfung auf `1512 × 2688`) und **Gate H** (`comic-qa.json`).

```bash
python3 scripts/derive_comic_web_images.py
python3 scripts/deploy_comics.py
```
