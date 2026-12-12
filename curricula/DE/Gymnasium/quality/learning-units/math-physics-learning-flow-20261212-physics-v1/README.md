# Physik · Lernreihenfolge und selbstständige Prüfungen

**Stand 12. Dezember 2026.** Die [Gegenproben zu Anhang C](../math-physics-learning-flow-20261212-phase1-v1/annex-c/README.md) lieferten vier Kandidaten für direkte Voraussetzungen. Entscheidend ist, ob der nächste Schritt die ganze vorangehende Leistung verlangt. Bei einer Messung kann die passende Einheit nötig sein, bevor jemand das internationale Einheitensystem erklären kann.

| Fall | Was sich im Kurs ändert | Was weiterhin zu prüfen ist |
| --- | --- | --- |
| [C2 · Masse messen](c2/README.md) | In sechs Sichten in Mecklenburg-Vorpommern und Sachsen-Anhalt kommt die Arbeit mit Maßeinheiten vor der Waage. Bei 50 gemeinsamen Angeboten steht sie damit keinmal mehr später. | Welche praktische Gerätewahl die bisherige Dichteaufgabe belegt. |
| [C6 · Planetenbahnen](tasks/README.md#gravitation-und-weltbilder--c6) | Die Prüfung gibt die Definition des Drehimpulses und die Produktregel vor. Eine eigene Herleitung des Flächensatzes gehört zum Bestehen. | Ob das vorgelagerte Lernziel zur Herleitung vorher eine eigenständige Einführung in den Drehimpuls braucht. |
| [C14 · Magnetische Flussdichte](../math-physics-learning-flow-20261212-current-force-v1/c14/README.md) | In den sechs abweichenden Sichten kommt die Stromstärke nun vor der Leiterkraft. Die [Aufgabe zur Leiterkraft](../math-physics-learning-flow-20261212-conductor-v1/tasks/README.md) verlangt die Richtung der Kraft bei einfacher und doppelter Umkehr. | Wie Lernende die Richtungsregel nach einer Pause auf eine neue Anordnung übertragen. |
| [C17 · Farbzerlegung](tasks/README.md#lichtausstellung--c17) | Die Aufgabe führt den Begriff Brechung ein. Eine vollständige Erklärung unterscheidet räumliche Trennung und zeitliche Farbmischung. | Ob der eigenständige Erklärungsauftrag zum Prisma eine frühere Einführung in die Brechung braucht. |

Die [Quantenaufgabe](tasks/README.md#materiewellen-und-quantencharakter) erhält eigene Versuchsdaten, ein im Chat zeichnbares Diagramm und eine geänderte Versuchsanordnung. Der Zusammenhang von Q3 und Q4 bleibt in Hessen sichtbar. Alle drei Prüfungen behalten ihre Kennungen und die bisher benannten Zielverweise. Es gibt keine neue Voraussetzung, keine neue Planaktivierung und keine Änderung früherer Ergebnisse.

## Woran lässt sich die Wirkung prüfen?

- **Kursreihenfolge.** Der [Vergleich von 128 Konfigurationen](c2/check.mts) rekonstruiert die sechs ursprünglichen Sichten und hält den Katalog konstant. Die [Aufgabenprüfung](tasks/check.mts) hält umgekehrt die Sichten konstant. Sie vergleicht 126 Kurslesarten vor und nach den drei Revisionen. Die beiden Vergleiche haben unterschiedliche Zuschnitte. Sie dürfen nicht addiert werden.
- **Lernkarte.** Die [Messung](boards.actual.json) berücksichtigt 100 Mathematik- und 90 Physiksichten sowie 160 gemeinsame Angebote. Auf 35.825 Teilansichten stehen vor und nach den Änderungen 881 Rückpfeile und 374 Diagnosen. In Hessen bleiben es 26 Rückpfeile und 30 Diagnosen in 7.481 Teilansichten. Die sechs lokalen Umordnungen betreffen Ziele innerhalb einer Gruppe. Ein Rückpfeil zwischen Gruppen verschwindet dadurch nicht.
- **Wiederkehrende Fälle.** 60 verschiedene Kombinationen aus insgesamt 78 direkten Zielpaaren erklären die 881 Pfeile. 522 Pfeile stehen für genau ein Paar. Die übrigen fassen mehrere Beziehungen zusammen. Ein Beispiel ist die Vorbereitung „Tabellen erstellen und beschriften“ (`f39c49c7`) für die Aufgabe `54ce7136`. Zusammen erklären sie 60 Vorkommen. Für eine fachliche Entscheidung sind die konkreten Aufgaben, der Lernort und die Kursrolle maßgeblich.
- **Vorwissen und Nachweise.** Die gesicherten Zielmengen W(g) ändern sich nicht. Für die drei aktuellen Aufgaben gelten [neue Nachweise](tasks/task-correction.successor.actual.json). Der W1-Abgleich ergibt 223 unveränderte, 16 nachgewiesene Nachfolgefassungen und drei bereits zuvor ungebundene Einträge. Die früheren Prüfungen und die früheren Texte bleiben als solche erhalten. Die Prüfungen der [gerichteten Größen](tasks/arrow-consumers.successor.actual.json) und der [Angebote](tasks/k4-current-offer.successor.actual.json) sind für den neuen Katalog wiederholt.
- **Coach und gespeicherter Stand.** Im [Backendtest](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsAssessmentRevisionIntegrationTest.java) durchliefen alle drei Aufgaben den Claude-MCP-Zugang mit AutoPilot an und aus, Pause, Sprachwechsel, Wiedereinstieg und Zurückweisung einer veralteten Bewertung. Drei weitere Fälle prüfen signierte Sicherungen und den wiederholten Import alter und neuer Belege. Alle neun Tests liefen lokal ohne Fehler und ohne ausgelassene Fälle. Verwendet wurden synthetische Lernstände und vorgegebene Punktzahlen. Die fachliche Beurteilung einer freien Antwort durch ein Modell und die Arbeit mit Lernenden bleiben offen.

## Was danach hinzukam

Diese Zahlen halten den Zwischenstand `51229f13c9` mit drei Prüfungen fest. Die [Aufgabe zur Modellrechnung](../math-physics-learning-flow-20261212-methods-v1/tasks/README.md) kommt als vierte hinzu. Der gemeinsame Vergleich der 126 Lesarten ergibt damit 222 unveränderte, 17 nachgewiesene Nachfolgefassungen und drei weiterhin ungebundene Einträge. Die [Umordnung in Mathematik](../math-physics-learning-flow-20261212-tables-v1/README.md) löst anschließend genau die 60 genannten Vorkommen für Tabellen auf.

## Nachprüfung

Für den Zwischenstand `51229f13c9` gilt der Schalter `--physics`, für `ba6b91cc13` mit der vierten Physikprüfung `--methods`. Am gemeinsamen Stand mit der anschließenden Umordnung der Mathematiksichten läuft der Vergleich gegen die letzte Messung. Die früheren Git-Objekte müssen verfügbar sein.

```sh
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1/compare-boards.mts --tables
```

Die Schritte für den Generator, die Quellenseiten, die Kursrollen und die Prüfungsdaten stehen bei [C2](c2/README.md#nachprüfung) und bei den [drei Aufgaben](tasks/README.md).
