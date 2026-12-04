# Mathematik H3: Werkzeugeinstellungen, maßstäblicher Ersatz eines falschen Plots

Review date: 2026-12-04
Status: `accepted_ai_pilot`

| Goal ID | Title | Decision | Notes |
| --- | --- | --- | --- |
| `879f9c84-d6fb-58c3-b219-696e0070d67f` | Werkzeugeinstellungen zielgerichtet setzen | `accepted_documented_repo_native_fallback` | Das alte generierte JPG SHA256 5b4698d62fb897b8c47cb2ce95c2a627bc60647c60d3f951646e586ebcd65c63 bleibt historisch HOLD: Die gezeichnete Kurve weist bei x=±3 rund 3,1 statt 2,5 auf. Neues PNG SHA256 cfd7f1dde0b91e4d2b8e061b57c661f7f361bec20dd3bf81486f3f529d51dd7a: exakt koordinatentreues Diagramm, unabhängig an elf Stellen vermessen, maximale Abweichung 0,0042 bei Toleranz 0,035; Originalgröße, mobile 360 px und Desktop 680 px visuell lesbar. AI-KEEP nur für genau diese Bytes; keine menschliche Freigabe. |

## Sachlicher Grund und tatsächliche Herkunft

Das bisherige generierte Bild mit der Eingabe f(x)=0,5x²−2 und den Fenstern x von −4 bis 4, y von −3 bis 6 hatte eine fachlich falsche Krümmung. Gerade dieses Ziel verlangt sachgerechte Darstellungsparameter. Die geometrisch exakte Ausgabe ist deshalb eine enge Ausnahme nach §7.3 der AGENTS.md und der Providerpolitik; keine allgemeine Providerablösung. Kein weiterer Bildgenerationsversuch wird behauptet.

Die neue Grafik enthält einen selbst gezeichneten neutralen, freundlich gestalteten Werkzeugrahmen und eine parametergenau gezeichnete Parabel. Der Gitterschritt ist auf beiden Achsen 1, das Gitternetz quadratisch, die Zahlenwerte und die Eingabe passen. Die Tool-Einstellungen werden ausdrücklich auf das Untersuchungsziel „Tiefsten Punkt erkennen“ bezogen. Die Graphenenden liegen an den Fensterecken bei (−4|6) und (4|6); der Scheitel ist (0|−2); die Nullstellen bei x=±2. Keine fremden Vorlagen, Logos oder persönliche Daten. Rechtehinweis entsprechend LICENSING.md (CC-BY-4.0 für eigene Lerninhalte). Der deutschsprachige Bildlink enthält den deutschen Alternativtext. Die englische Übersetzung liegt im [H3-Nachweis](../learning-units/hessen-mathematik-werkzeugeinstellungen-h3-20261204/image-alt.en.txt).

Tatsächliches Werkzeug: selbst verfasste SVG-Koordinatenkonstruktion mit Python und Rasterisierung per Google Chrome for Testing 151.0.7922.34, headless, 1600×900, Faktor 1, ohne externe Inhalte. Das bindende SVG steht direkt neben dem aktiven Bild; der ursprüngliche Nano-Banana-Prompt wurde bytegleich unter prompt.nano-banana-original.de.md erhalten. Der aktuelle Konstruktionsauftrag steht in prompt.de.md. Nach native prepare/import gleiche PNG-Bytes in kanonischem, öffentlichem und Backend-Asset. Neue URL mit datierter precise-20261204.png statt .jpg; ehemaliger .jpg-Pfad bleibt ausschließlich als historisches Asset erhalten.

## Unabhängige Rastermessung

Ein von der Bilderstellung unabhängiger Codex-Agent las im fertig gerenderten, importierten PNG das Gitternetz und die blaue Kurve aus den Rasterpixeln aus, ohne die Renderer-Eingaben zu verwenden. Das ablesbare Gitter ergab 60 px pro Einheit horizontal und vertikal. An elf Stellen ist die Abweichung vom Sollwert maximal 0,0042. Das genaue Ergebnis und das Messskript stehen unter [Messdaten](mathematik-h3-werkzeugeinstellungen-20261204-v1/unabhaengige-pixelmessung.actual.json) und [Auswertung](mathematik-h3-werkzeugeinstellungen-20261204-v1/unabhaengig-messen.py). Kein automatischer Rückschluss auf die Lernleistung; keine Freigabe durch einen Menschen. Die frühere positive QA ist für den damaligen, nun widerlegten Bildinhalt historisch [archiviert](mathematik-h3-werkzeugeinstellungen-20261204-v1/predecessor-qa.historical.json), nicht auf das neue Bild übertragen.
