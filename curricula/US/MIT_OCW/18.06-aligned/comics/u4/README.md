# Lernziel-Comics & DIN-A4-OER-Lernblätter · Lineare Algebra Einheit U4

Dieses Verzeichnis enthält alle 10 kanonischen zweisprachigen (`de` / `en`) 2K-Ideen-Comics (`1512 × 2688`, Hochformat), die Gate-S-geprüften Storyboards (`storyboards.json`), die OER-Handout-Metadaten (`oer-handouts.json`, `schemaVersion: 2`) sowie das SHA-256-gebundene Qualitätsledger (`comic-qa.json`) für Einheit **U4 · Vektorräume, Spaltenraum und Nullraum** (`93c6400b-bb83-5885-b7cb-648f5ca0e365`).

## Abgedeckte 5 Verständnisziele (`DE` + `EN`, wechselnde Studierendenfiguren)

Neben **Pilot** wechselt der Studierendencharakter über die fünf Blätter zwischen **Amina**, **Leo**, **Noah** und **Mia** (identisch in `de` und `en`):

1. `u4-01-vector-spaces` (`f3abbc29-3de1-530a-be7a-1c32c3c41c5d`, **Amina**): Prüfen, ob eine Menge von Vektoren ein Vektorraum ist
2. `u4-02-subspaces-r2-r3` (`5ea8daa5-6479-510d-9c4d-ba48d7635f63`, **Leo**): Die Unterräume von $\mathbf{R}^2$ und $\mathbf{R}^3$ beschreiben
3. `u4-03-column-space` (`cc4d650f-120b-5e3e-836b-614bf900407a`, **Amina**): Den Spaltenraum einer Matrix beschreiben
4. `u4-04-solvability-column-space` (`4e5fa1fa-32ce-5e6d-bbb2-ba53260bb2e2`, **Noah**): Mit dem Spaltenraum entscheiden, ob $A\mathbf{x} = \mathbf{b}$ lösbar ist
5. `u4-05-nullspace` (`34155562-0cfc-54e7-b6e4-29b65670497e`, **Mia**): Den Nullraum einer Matrix bestimmen und zeigen, dass er ein Unterraum ist

## Dreistufige QS-Schleife & Deployment

Wie in den Einheiten U1 bis U3 durchläuft jedes Blatt **Gate S** (Storyboard- & Voraussetzungsprüfung ohne Vorgriffe auf RREF, Rang, lineare Unabhängigkeit, Basis, Dimension, Orthogonalität, Determinanten oder Eigenwerte und ohne Abschlussaufgaben-Spoiler), **Gate V** (unabhängige blinde Pixel-, Zahlen-, Geometrie- und Rechtschreibprüfung auf `1512 × 2688` und `360 × 640`) und **Gate H** (`comic-qa.json`).

```bash
python3 scripts/derive_comic_web_images.py
python3 scripts/deploy_comics.py
```
