# B10 · Reagiert die Tabelle auf neue Eingaben?

Ein Wagen startet bei 3 m mit 8 m/s. Nach einer Sekunde hat er im Rechenmodell nur noch 4 m/s. Steht der Wagen jetzt bei 11 m oder bei 7 m? Für das geforderte explizite Euler-Verfahren entscheidet die Zeile, aus der die Ortsformel ihre Geschwindigkeit liest. Der alte Wert ergibt 11 m. Die 7 m verraten, dass schon die neue Geschwindigkeit eingesetzt wurde.

Die deutsch- und englischsprachige [Prüfung `3791c574`](../../../../canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json) verlangt zwei selbst erstellte Modellblätter für konstante und geschwindigkeitsabhängige Beschleunigung. Die Lernenden zeigen ihre Formeln, kontrollieren Schritte, vergleichen Darstellungen und verändern Eingaben einzeln. Im Chat genügen vollständige Zelladressen, Formeln, Kopierbereiche, Zahlen und die verlangten Darstellungen. Dafür ist kein Besuch im Cockpit erforderlich.

## Gegenprobe und Bewertung

Die erste Fassung ließ zu, die Schrittweite als Zahl fest in die Formeln zu schreiben und bei jeder Änderung von Hand umzuschreiben. Damit waren trotz zweier wirkungsloser Eingaben 56 von 60 Punkten möglich. Nach der [unabhängigen Gegenlese](review.actual.json) verlangen A1 und B1 für jedes Blatt, dass die unveränderten Formeln auf die Eingaben reagieren. Die Kopierlänge darf sich ändern. Vor dem abschließenden Versuch B3 ist die Schrittweite nach dem gröberen Versuch wieder einzustellen.

Sechs Leistungen zu je zehn Punkten tragen die Prüfung. Wer einen Kern auslässt, erreicht höchstens 50 Punkte. Die Grenze liegt bei 51 von 60 statt bisher 11 von 12. Das [Raster mit Gegenbeispielen](counterexamples.json) trennt fehlendes Verfahren und einzelne Folgefehler. Ein Bestehen allein belegt weder jede Diagrammfacette noch die Bedienung einer bestimmten Software.

Die fachliche Gegenlese rekonstruierte die Formeln in beiden Sprachen und verglich die Zahlen mit geschlossenen Ausdrücken. Nach der Prüfung änderte sich nur die Freigabenotiz. Die automatisierte Probe liest die Formeln neu aus dem Katalog, speichert und öffnet die Blätter und rechnet die Zellbezüge nach. Je Sprache prüft sie neun Arbeitsmappen, 56 Zustände, acht Textdiagramme und vier Varianten mit wirkungslosen Eingaben. Das ist noch keine Erprobung mit Lernenden.

## Grenzen und Wiederholung

`a9562b05` beansprucht die Methode als Voraussetzung und geprüfte Leistung, obwohl sich alle Teile ohne Zellrechnung lösen lassen. `0432a422` lässt bei einem Schritt aus der Ruhe offen, welcher Geschwindigkeitswert einzusetzen ist. Alter Wert, neuer Wert und exakte Bewegung ergeben 0 m, 0,08 m und 0,04 m. Beide Aufgaben bleiben außerhalb der untersuchten Projektionen. Ihre Überarbeitung steht gesondert aus.

Aus dem Repository prüft `python3 -B <dieser Ordner>/check_workbook.py` mit openpyxl die Modellblätter und `python3 -B <dieser Ordner>/check_sources.py` mit pdftotext die Quellen und die Kühlungsaufgabe. Der [gemeinsame Vergleich](../../math-physics-learning-flow-20261212-physics-v1/tasks/check.mts) prüft 126 Lesarten und die Inhaltsbindungen der vier Physikprüfungen. `MathPhysicsAssessmentRevisionIntegrationTest` kontrolliert den Coach-Ablauf mit beiden AutoPilot-Einstellungen und den Import früherer Belege mit ihrer alten Punkteskala. Der Import bewertet keine alte Antwort neu.
