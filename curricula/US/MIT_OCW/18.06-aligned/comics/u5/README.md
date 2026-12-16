# Lernziel-Comics & DIN-A4-OER-Lernblätter · Lineare Algebra Einheit U5

Dieses Verzeichnis enthält alle 10 kanonischen zweisprachigen (`de` / `en`) 2K-Ideen-Comics (`1512 × 2688`, Hochformat), die Gate-S-geprüften Storyboards (`storyboards.json`), die OER-Handout-Metadaten (`oer-handouts.json`, `schemaVersion: 2`) sowie das SHA-256-gebundene Qualitätsledger (`comic-qa.json`) für Einheit **U5 · Lösen von $A\mathbf{x} = \mathbf{0}$ und $A\mathbf{x} = \mathbf{b}$** (`c4de9da1-bca0-535c-b913-8aa95bbe4f3c`).

## Abgedeckte 5 Verständnisziele (`DE` + `EN`, wechselnde Studierendenfiguren)

Neben **Pilot** wechselt der Studierendencharakter über die fünf Blätter zwischen **Leo**, **Amina**, **Noah** und **Mia** (identisch in `de` und `en`):

1. `u5-01-pivots-rank` (`a3faa9ea-7ee2-59cb-9071-8ce11758795a`, **Leo**): Die Pivots und den Rang einer rechteckigen Matrix bestimmen
2. `u5-02-special-solutions` (`6cd0f3be-960f-57c8-9385-676b2cae65e9`, **Amina**): Die Basislösungen von $A\mathbf{x} = \mathbf{0}$ bestimmen
3. `u5-03-reduced-form` (`4e361263-14a5-5100-a819-7607d88a0f1f`, **Noah**): Eine Matrix auf $R$ reduzieren und die Basislösungen ablesen
4. `u5-04-complete-solution` (`0340b3b5-2b1c-5663-86b5-0ae8033eb626`, **Mia**): Die allgemeine Lösung $\mathbf{x} = \mathbf{x}_p + \mathbf{x}_n$ angeben
5. `u5-05-rank-cases` (`51a51fa2-ecfb-52d2-8e70-32b1fcd9d3ad`, **Leo**): Am Rang ablesen, wie viele Lösungen $A\mathbf{x} = \mathbf{b}$ hat

## Dreistufige QS-Schleife & Deployment

Wie in den Einheiten U1 bis U4 durchläuft jedes Blatt **Gate S** (Storyboard- & Voraussetzungsprüfung ohne Vorgriffe auf lineare Unabhängigkeit, Basis, Dimension, die vier Unterräume, Orthogonalität, Determinanten oder Eigenwerte und ohne Abschlussaufgaben-Spoiler), **Gate V** (unabhängige blinde Pixel-, Zahlen-, Geometrie- und Rechtschreibprüfung auf `1512 × 2688` und `360 × 640`) und **Gate H** (`comic-qa.json`).

```bash
python3 scripts/derive_comic_web_images.py
python3 scripts/deploy_comics.py
```
