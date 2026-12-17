# Lernziel-Comics & DIN-A4-OER-Lernblätter · Lineare Algebra Einheit U11

Dieses Verzeichnis enthält alle 12 kanonischen zweisprachigen (`de` / `en`) 2K-Ideen-Comics (`1512 × 2688`, Hochformat), die Gate-S-geprüften Storyboards (`storyboards.json`), die OER-Handout-Metadaten (`oer-handouts.json`, `schemaVersion: 2`) sowie das SHA-256-gebundene Qualitätsledger (`comic-qa.json`) für Einheit **U11 · Differentialgleichungen und Markov-Matrizen** (`59134b59-0941-5d10-b1be-d343c6ba8b77`).

## Abgedeckte 6 Verständnisziele (`DE` + `EN`, wechselnde Studierendenfiguren)

Neben **Pilot** wechselt der Studierendencharakter über die sechs Blätter gleichmäßig zwischen **Amina**, **Noah**, **Mia** und **Leo** (identisch in `de` und `en`):

1. `u11-01-exponential` (`afffbbf4-e144-5585-a4d7-1ad9d4d094be`, **Amina**): Die Exponentialfunktion $e^{\lambda t}$ und ihre Ableitung verwenden
2. `u11-02-solve-system` (`c8f5b75c-f131-59d1-9ab7-19293ceb0310`, **Noah**): $d\mathbf{u}/dt = A\mathbf{u}$ lösen und das Verhalten bei wachsendem $t$ bestimmen
3. `u11-03-matrix-exponential` (`4e903d7a-e396-59e6-9de0-4f45f1349fdd`, **Mia**): Die Lösung mit dem Matrixexponential $e^{At}$ schreiben
4. `u11-04-second-order` (`350ff224-daf5-5e61-89ca-733917cf3659`, **Leo**): $y'' + by' + ky = 0$ in ein $2 \times 2$-System überführen
5. `u11-05-markov-matrices` (`570b3dce-c660-5ec6-8304-1440db235f70`, **Amina**): Eine Markov-Matrix und ihren Eigenwert $1$ erkennen
6. `u11-06-markov-steady-state` (`f9aa65c8-7221-53d4-b9be-56419fe71eb1`, **Noah**): Die stationäre Verteilung einer Markov-Kette $\mathbf{u}_{k+1} = A\mathbf{u}_k$ bestimmen

## Dreistufige QS-Schleife & Deployment

Wie in den Einheiten U1 bis U10 durchläuft jedes Blatt **Gate S** (Storyboard- & Voraussetzungsprüfung ohne Vorgriffe auf U12–U15 wie Spektralsatz, Jordan-Form, Singulärwertzerlegung oder komplexe Fourier-Reihen und ohne Abschlussaufgaben-Spoiler), **Gate V** (unabhängige blinde Pixel-, Zahlen-, Geometrie- und Rechtschreibprüfung auf `1512 × 2688`) und **Gate H** (`comic-qa.json`).

```bash
python3 scripts/derive_comic_web_images.py
python3 scripts/deploy_comics.py
```
