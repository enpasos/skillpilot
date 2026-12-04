# Lernzielvisualisierung: Werkzeugeinstellungen zielgerichtet setzen

## SkillPilot-Ziel

- SkillPilot-ID: `879f9c84-d6fb-58c3-b219-696e0070d67f`
- Titel: Werkzeugeinstellungen zielgerichtet setzen
- Beschreibung: Die lernende Person kann in einem digitalen Werkzeug Eingaben und Darstellungsparameter so setzen, dass ein mathematisches Objekt sachgerecht untersucht wird.

## Generator

- Provider: Repository-native SVG / Chromium rasterization (exact function diagram)
- Status: pilot
- Quellbild: `879f9c84-d6fb-58c3-b219-696e0070d67f.precise-20261204.png`
- Public Asset: `/assets/goal-visualizations/mathematik/879f9c84-d6fb-58c3-b219-696e0070d67f/879f9c84-d6fb-58c3-b219-696e0070d67f.precise-20261204.png`

## Prompt

```text
Repository-native Konstruktion (keine Bildgenerierung): Gestalte eine neutrale, freundliche 16:9-Lernillustration im Stil des bisherigen Mathematikwerkzeugs. Links die Einstellungen für f(x)=0,5x²−2, Fenster x von −4 bis 4, y von −3 bis 6 und Gitterschritt eins auf beiden Achsen. Die Untersuchungsfrage ist das Erkennen des tiefsten Punkts. Rechts das zu diesen Einstellungen passende, maßstäbliche Fenster und die Kurve, vollständig beschriftet. Keine Logos oder Drittanbieter-Vorlagen. Exakte SVG-Konstruktion mit quadratischer Bézier-Kurve: x_Pixel=1174+60x, y_Pixel=570−60y. Die Kurve beginnt bei (−4|6), besitzt den Kontrollpunkt (0|−10) und endet bei (4|6); daher ist die Bézier-Kurve exakt y=0,5x²−2. Das Produktionslayout ist in repo-native-geometry-v1.svg und das Raster entsteht als Chromium-Headless-Screenshot bei 1600×900 mit Skalierungsfaktor 1. Das alte generierte JPG stellt bei x=±3 den Wert 3,1 statt 2,5 dar; für die Kompetenz der sachgerechten Werkzeugparameter ist deshalb exakte Plotpräzision entscheidend. Der ursprüngliche Nano-Banana-Prompt bleibt als historische Herkunft erhalten. Die enge Ausnahme betrifft ausschließlich dieses Funktionsdiagramm.
```

## Review-Notiz

Dieses Asset muss vor breitem Rollout gegen die Visualisierungs-Checkliste geprüft werden: mathematische Korrektheit, Alters- und Kontextpassung, Textlesbarkeit, Barrierefreiheit und Lizenz-/Copyright-Risiko.
