## Frontier-Auswahlstrategien und Autopilot {#sec:frontier-autopilot}

Wer eine Bewegung am Diagramm erklären kann, möchte vielleicht als Nächstes eine Beschleunigung berechnen. Ob dieses Ziel schon erreichbar ist, prüft das Backend. Die **Frontier** umfasst die Ziele, die jetzt für den nächsten Schritt infrage kommen. Die Lernstrategie ordnet die Vorschläge. **AutoPilot** bestimmt, wer das nächste Ziel wählt.

### Auswahlstrategien auf der Frontier {#sec:selection-strategies}

Das Backend berücksichtigt den Persönlichen Lehrplan, den Fokus, die Voraussetzungen und die bisherigen Ergebnisse. Im normalen Modus prüft es die Voraussetzungen innerhalb des Fokus. Im Striktmodus können auch offene Voraussetzungen außerhalb des Fokus den Einstieg verhindern. Eine außerhalb des Fokus liegende Grundlage gilt durch das Eingrenzen allein noch nicht als beherrscht. [Kontext und Sichten](repo:docs/concept/skill-graph/context-and-views.en.md)

#### Strategie 1: Zufällig (*Abwechslung* / *Random*)

Das Cockpit mischt die angezeigten Einzelziele der Frontier. Wer zwischen mehreren Themen wechseln möchte, sieht so eine wechselnde Auswahl. Die Reihenfolge auf dem Bildschirm bestimmt nicht, welches Ziel das Backend automatisch startet.

#### Strategie 2: Sequenziell (*Schritt für Schritt* / *Sequential*)

Das Cockpit behält die Reihenfolge der angebotenen Ziele bei. Nach einem Abschluss bleibt AutoPilot beim freien Lernen zunächst im selben Abschnitt des Lernbaums. So kommt die Abschlussaufgabe eines Bausteins, bevor der nächste Baustein beginnt. Fehlt für die Ziele des Abschnitts noch Vorwissen, kommt dieses als Nächstes. Nach einer Vorbereitung und zwischen Prüfungsaufgaben wählt er im Abschnitt das fachlich nächstliegende Ziel. Eine empfohlene Vorbereitung kann Vorrang haben. Ist der Abschnitt abgeschlossen, sucht AutoPilot im nächstgrößeren Abschnitt weiter. Danach kommt das erste geeignete Ziel der geordneten Frontier infrage. Freiwillige Zusatzarbeit beginnt nur auf Wunsch.

#### Strategie 3: Einheit für Einheit (*Zielstandard; Umsetzung `F13` offen*)

Diese vorgeschlagene Lernweise soll helfen, eine begonnene Einheit bis zu ihren Nachweisen zusammenhängend zu bearbeiten. Die Reihenfolge `after` zwischen Geschwistereinheiten ordnet die Empfehlung. Sie fügt dem Lernumfang keine Voraussetzungen hinzu und sperrt kein erreichbares Ziel.

Vom Ausgangspunkt des Baums aus betrachtet das Verfahren auf jeder Ebene nur Kinder mit einem erreichbaren Ziel. Zuerst kommt eine begonnene Untereinheit, die an der Reihe ist. Dann folgen andere Kinder, die an der Reihe sind, weitere begonnene Untereinheiten und schließlich die übrigen Kandidaten. Innerhalb der gewählten Untereinheit gilt dieselbe Reihenfolge. Zum Abschluss zählt der persönliche Anteil der Einheit einschließlich der dort geforderten Prüfungen und Kartenabrufe. Die eigene Wahl, ein verfolgter Plan und die Regeln für den Auftakt bleiben maßgeblich. [Graph-Definition zur Lernweise „Einheit für Einheit“](repo:docs/concept/skill-graph/learning-unit-progression.md#sec-unit-by-unit)

**Offener Vorschlag vom 19. November.** Ein bewusster Einstieg trotz fehlender Grundlagen würde nur für die gewählte Einheit gelten. Bei der nächsten regulären Empfehlung würde das Backend die Voraussetzungen erneut prüfen. Welche für eine bestimmte Einheitenfassung nachgewiesenen Kompetenzen dabei zählen könnten, erläutert der [Vorschlag zur Frontier](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-proposal-planning-release).

### Autopilot-Modus {#sec:autopilot-mode}

Nach Einrichtung des Persönlichen Lehrplans muss der gesamte Lernweg im Coach-Chat möglich sein, auch mit einem Plan. Cockpit und Lernkarte sind optional. [Produktentscheidung](repo:AGENTS.md#binding-product-decision-on-learning-entirely-in-coach-chat)

#### Aktueller Implementierungsstand

- **AutoPilot aus.** Der Coach bietet die erreichbaren Ziele an. Die Person wählt im Chat. Folgt sie einem Plan, steht dessen nächstes Ziel an erster Stelle. Ohne Plan nennt der Claude-Coach zuerst das Ziel, das die laufende Einheit bis zu ihrer Abschlussaufgabe weiterführt. „Weiter“ wählt dieses Ziel. Wer nur ein Fach nennt, wechselt den Fokus und lässt die Zielwahl offen.
- **AutoPilot an.** Das Backend wählt aus derselben Frontier. Bei einem verfolgten Plan hat die Planfortsetzung Vorrang. Ein ausdrücklich gewünschtes anderes angebotenes Ziel bleibt wählbar. Für Prüfungen und Einheitenaufträge gelten die jeweiligen Regeln zur Fortsetzung.
- **Nach einem Abschluss.** Sobald das Speichern bestätigt ist, meldet der Coach den Erfolg und nennt gegebenenfalls das vom Backend gewählte nächste Ziel. Auch wenn dieses Ziel bereits aktiv ist, bleibt Zeit für Rückfragen oder eine Pause. Erst wenn die Person weiterlernen möchte, beginnt der Unterricht zum neuen Ziel.

Ein Abruf des Coach-Kontexts speichert keine Zielwahl. Beim freien Lernen können Claude und ChatGPT die Auswahl des Backends schon beim Einstieg erhalten, wenn noch kein Ziel aktiv ist. Dann startet der Coach das markierte Ziel in einem eigenen Schritt. Welche Bedingungen und Versionsgrenzen dafür gelten, beschreibt die [Schnittstelle zum Coach](repo:docs/concept/runtime-workflows/provider-neutral-coach-boundary.en.md).

#### Konfiguration und Speicherung

Unter *Mein Lehrplan* lassen sich Lernstrategie, AutoPilot und Striktmodus einstellen. Das Backend speichert die Einstellungen pro Person und geräteübergreifend in `Learner`. Über `PUT /api/ui/learners/{skillpilotId}/preferences` lassen sich `learningStrategy`, `autoPilot`, `strictMode` und `showGoalVisualizationsInChat` einzeln ändern. Ausgelassene Felder behalten ihren Wert.

Wie sich die nächsten Lernschritte zum Tages- oder Wochenpensum verhalten, erläutert @ref{sec:plan-status-selection}.
