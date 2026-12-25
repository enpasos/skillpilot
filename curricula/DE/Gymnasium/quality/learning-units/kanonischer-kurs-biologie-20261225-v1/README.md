# Biologie · Nachweise zum kanonischen Kurs

Am 25. Dezember 2026 wurden alle Lernziele der Biologie gelesen, in eine Reihenfolge gebracht und auf 167 Bausteine verteilt. Der [Arbeitsplan](../../../../../../docs/dev/m9-biologie.md) beschreibt den Kurs. Hier steht, was sich an den Lernzielen geändert hat und wie es geprüft wurde. Die [zentrale Konfiguration](../../deep-understanding-rollout/de-gymnasium-math-physics.config.json) benennt für jedes Lernziel genau einen aktuellen Abschluss.

## Was sich geändert hat

- **Voraussetzungen.** 265 Lernziele haben andere Voraussetzungen. 260 davon haben eine dazubekommen. Viele verlangten vorher gar nichts, obwohl sie auf anderen aufbauen. Wo ein Lernziel ein anderes verlangt, stehen dessen Voraussetzungen nicht noch einmal da.
- **Texte.** 72 Lernzieltexte und drei Titel sind neu gefasst. „Historische Beispiele wie den Nationalsozialismus kritisch einordnen“ ließ zum Beispiel offen, was zu zeigen ist. Jetzt erklärt die lernende Person, wie Vorstellungen aus der Evolutionstheorie missbraucht wurden und warum solche Wertungen nicht aus der Biologie folgen.
- **Neue Lernziele.** 13 Lernziele schließen Lücken gegenüber den Bildungsstandards, darunter die semikonservative Replikation, die chemiosmotische ATP-Bildung und die Toleranzkurven. Jedes ist den amtlichen Zeilen aus Bayern und Hessen [zugeordnet](../../../mapping/).
- **Bilder.** Alle Lernzielbilder wurden einzeln angesehen. 129 sind neu gezeichnet oder berichtigt, 13 kommen für die neuen Lernziele dazu. Die alten Fassungen bleiben liegen. Das Ergebnis je Bild steht in der [Bildprüfung](../../goal-visualization-qa/biologie.qa.json).

Gespeicherte Lernpläne bleiben gültig.

## Wie geprüft wurde

**Zieltexte.** Zwei unabhängige KI-Prüfungen haben jedes geänderte Lernziel gelesen, ohne einander zu kennen: Claude Sonnet 5.6 und GPT-6.2 Sol. Entschieden hat danach Claude Opus 5.6. Traf ein Einwand zu, wurde der Text neu gefasst und in einem späteren Bündel noch einmal gelesen. Blieb ein Einwand übrig, steht er mit der Gegenrede in der Zusammenführung des Bündels. Die Bündel liegen in [Teil 1](beschreibungen-1/), [Teil 2](beschreibungen-2/) und [Teil 3](beschreibungen-3/).

**Verständnisprofile.** Zu jedem geänderten Lernziel gibt es zwei [Anwendungsfälle](profile/current.review.jsonl) mit erwarteter Lösung. GPT-6.2 Sol hat sie entworfen und nachgerechnet, Claude Opus 5.6 hat Stichproben gelesen.

**Eine Leistung je Lernziel.** Die [Entscheidungen mit Begründung](recall-and-atomicity/A.current.review.jsonl) halten fest, warum ein Lernziel eine einzige Leistung prüft.

**Karten.** Jede Karte nennt die Lernziele, aus denen sie stammt. Der [Lernkartenbericht](recall-and-atomicity/M.current.report.md) führt sie auf.

**Bausteine.** Weg, Niveau und Abnahme jedes Bausteins hat Claude Sonnet 5.6 gelesen, unabhängig vom Bau. Die Belege liegen bei den [Bausteinen der Biologie](../../building-blocks/biologie/).

**Zeilen der Länder.** Wie die amtlichen Zeilen neu gelesen wurden, steht in einer [eigenen Übersicht](zeilen-20261225-nachweise/README.md).

## Was offen bleibt

- Für 950 amtliche Zeilen der Länder fehlt ein passendes Lernziel.
- In einigen Ländern stehen einzelne Lernziele der Oberstufe in der Ansicht für die Klassen 5 bis 10.
- Im Saarland gilt ab Klasse 7 die bisherige Zuordnung.
