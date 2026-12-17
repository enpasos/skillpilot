# Lernziel-Comics & DIN-A4-OER-Lernblätter · Lineare Algebra Einheit U9

Dieses Verzeichnis enthält alle 16 kanonischen zweisprachigen (`de` / `en`) 2K-Ideen-Comics (`1512 × 2688`, Hochformat), die Gate-S-geprüften Storyboards (`storyboards.json`), die OER-Handout-Metadaten (`oer-handouts.json`, `schemaVersion: 2`) sowie das SHA-256-gebundene Qualitätsledger (`comic-qa.json`) für Einheit **U9 · Determinanten** (`d59125b9-4788-55fd-9835-8b60fa0c25e4`).

## Abgedeckte 8 Verständnisziele (`DE` + `EN`, wechselnde Studierendenfiguren)

Neben **Pilot** wechselt der Studierendencharakter über die acht Blätter gleichmäßig zwischen **Amina**, **Noah**, **Mia** und **Leo** (identisch in `de` und `en`):

1. `u9-01-properties` (`e4f0e97e-8167-5dc2-8d9f-8a1fb47e8084`, **Amina**): Die drei definierenden Eigenschaften der Determinante anwenden
2. `u9-02-elimination` (`7ace2a94-4e1c-5263-bd4e-0fac768a3b93`, **Noah**): Eine Determinante durch Elimination berechnen
3. `u9-03-product-transpose` (`1a7cb3ab-cee9-5b26-badd-019d7c5b4e85`, **Mia**): $\det AB = (\det A)(\det B)$ und $\det A^{\mathrm T} = \det A$ anwenden
4. `u9-04-big-formula` (`07bc2b79-f3d8-53ed-b931-e4dda6b2ab34`, **Leo**): Eine Determinante mit der Leibniz-Formel entwickeln
5. `u9-05-cofactors` (`dbad4786-edc2-5056-a590-97dda2f80606`, **Amina**): Eine Determinante nach Kofaktoren entwickeln
6. `u9-06-inverse-formula` (`549c406b-7dfc-547f-b9d7-1aaae650706c`, **Noah**): Die Inverse mit Kofaktoren angeben
7. `u9-07-cramer` (`7436cd38-d45c-556a-a5f2-232db16f5dc4`, **Mia**): $A\mathbf{x} = \mathbf{b}$ mit der cramerschen Regel lösen
8. `u9-08-volume` (`1e83de1e-9574-5e17-8e49-45a9adb7225a`, **Leo**): Flächeninhalte und Volumina mit Determinanten berechnen

## Dreistufige QS-Schleife & Deployment

Wie in den Einheiten U1 bis U8 durchläuft jedes Blatt **Gate S** (Storyboard- & Voraussetzungsprüfung ohne Vorgriffe auf Eigenwerte aus U10 oder spätere Einheiten und ohne Abschlussaufgaben-Spoiler), **Gate V** (unabhängige blinde Pixel-, Zahlen-, Geometrie- und Rechtschreibprüfung auf `1512 × 2688`) und **Gate H** (`comic-qa.json`).

```bash
python3 scripts/derive_comic_web_images.py
python3 scripts/deploy_comics.py
```
