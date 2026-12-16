# Lernziel-Comics & DIN-A4-OER-Lernblätter · Lineare Algebra Einheit U6

Dieses Verzeichnis enthält alle 16 kanonischen zweisprachigen (`de` / `en`) 2K-Ideen-Comics (`1512 × 2688`, Hochformat), die Gate-S-geprüften Storyboards (`storyboards.json`), die OER-Handout-Metadaten (`oer-handouts.json`, `schemaVersion: 2`) sowie das SHA-256-gebundene Qualitätsledger (`comic-qa.json`) für Einheit **U6 · Lineare Unabhängigkeit, Basis, Dimension und die vier Unterräume** (`e96ffbb9-7d54-5276-b036-addc69c6d974`).

## Abgedeckte 8 Verständnisziele (`DE` + `EN`, wechselnde Studierendenfiguren)

Neben **Pilot** wechselt der Studierendencharakter über die acht Blätter gleichmäßig zwischen **Amina**, **Noah**, **Mia** und **Leo** (identisch in `de` und `en`):

1. `u6-01-independence` (`0d15a74e-b8ec-5613-8f6d-371e9ef7229a`, **Amina**): Entscheiden, ob Vektoren linear unabhängig sind
2. `u6-02-basis` (`d0f11a75-a3a3-59e8-96ee-25af8818b5a2`, **Noah**): Entscheiden, ob Vektoren einen Raum aufspannen und eine Basis bilden
3. `u6-03-dimension` (`5f240566-e802-56df-8a49-cb317cf5b360`, **Mia**): Die Dimension eines Raums bestimmen
4. `u6-04-column-space-basis` (`69f6c0a5-d2e5-5be5-81ba-f621c47ad040`, **Leo**): Eine Basis und die Dimension des Spaltenraums bestimmen
5. `u6-05-nullspace-basis` (`4913d74a-0d6a-585d-9cfa-156828bd6d0c`, **Amina**): Eine Basis und die Dimension des Nullraums bestimmen
6. `u6-06-four-subspaces` (`eea0eb22-f4bf-5795-becc-3bc6f0a08609`, **Noah**): Die vier Unterräume einer Matrix und ihre Dimensionen angeben
7. `u6-07-row-space` (`9b60e5d2-d49f-5eaf-81e3-9753b05683f3`, **Mia**): Eine Basis des Zeilenraums aus $R$ ablesen
8. `u6-08-left-nullspace` (`8ceef420-8235-525a-9f7c-35ed503b83af`, **Leo**): Eine Basis des linken Nullraums bestimmen

## Dreistufige QS-Schleife & Deployment

Wie in den Einheiten U1 bis U5 durchläuft jedes Blatt **Gate S** (Storyboard- & Voraussetzungsprüfung ohne Vorgriffe auf Matrixräume/Graphen aus U6b, Orthogonalität/Projektionen aus U7, Determinanten oder Eigenwerte und ohne Abschlussaufgaben-Spoiler), **Gate V** (unabhängige blinde Pixel-, Zahlen-, Geometrie- und Rechtschreibprüfung auf `1512 × 2688` und `360 × 640`) und **Gate H** (`comic-qa.json`).

```bash
python3 scripts/derive_comic_web_images.py
python3 scripts/deploy_comics.py
```
