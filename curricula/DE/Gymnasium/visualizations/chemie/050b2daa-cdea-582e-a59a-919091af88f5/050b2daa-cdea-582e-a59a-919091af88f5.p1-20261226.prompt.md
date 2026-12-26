# Zeichenauftrag · Eine umkehrbare Reaktion am Rechner simulieren

- SkillPilot-ID: `050b2daa-cdea-582e-a59a-919091af88f5`
- Provider: Codex · berechnete Präzisionszeichnung (matplotlib)
- Quellbild: `050b2daa-cdea-582e-a59a-919091af88f5.p1-20261226.png`
- Public Asset: `/assets/goal-visualizations/chemie/050b2daa-cdea-582e-a59a-919091af88f5/050b2daa-cdea-582e-a59a-919091af88f5.p1-20261226.png`

Zeichne die Anzahl der Moleküle für die Schritte 0 bis 16 als zwei direkt beschriftete Punktreihen. Beginne mit 1000 Alpha und 0 Beta. Berechne beide Bestände gleichzeitig aus dem vorigen Schritt. Zeige rechts mit zwei Gegenpfeilen zwischen den Kästchen Alpha und Beta, dass pro Schritt 32 % von Alpha zu Beta und 18 % von Beta zu Alpha wechseln. Beschrifte die gerundeten Endwerte und zeige, dass der Austausch weitergeht, wenn die Kurven flach werden.

## Fachliche Konstruktion

Für die 17 Kreise und 17 Quadrate habe ich beide Übergänge mit exakten Brüchen aus den jeweiligen Vorwerten berechnet und bei jedem Schritt die Summe 1000 geprüft. Die zwei Pfeile zeigen 32 % von Alpha zu Beta und 18 % zurück. Nach 16 Schritten ergeben sich 360,009765625 Alpha und 639,990234375 Beta, gerundet 360 und 640.

Die Zeichnung liegt als `050b2daa-cdea-582e-a59a-919091af88f5.p1-20261226.svg` neben dem Bild.
