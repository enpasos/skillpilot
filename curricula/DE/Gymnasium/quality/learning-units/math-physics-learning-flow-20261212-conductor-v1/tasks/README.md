# C14 · Leiterkraft, Umkehr und Messfehler

Der Draht steht still. Wirkt deshalb keine magnetische Kraft auf ihn? Die Ladungsträger bewegen sich auch im eingespannten Draht. Ihre Wechselwirkung mit dem Material überträgt Kraft auf den Leiter. Die Aufgabe `d9d0fc38` verlangt eine Begründung dafür und eine Vorhersage, was sich bei der Umkehr von Strom oder Feld ändert.

## Was die Aufgabe prüft

Für die Leiterkraft im homogenen Magnetfeld müssen die technische Stromrichtung, das wirksame Leiterstück und der dazu senkrechte Feldanteil bekannt sein. Das Ziel `c6355a22` bleibt einzige direkte Voraussetzung und einziges ausdrücklich geprüftes Ziel. Sein Vorwissen enthält bereits die Feldrichtung, den Sinus am rechtwinkligen Dreieck und die Steigung. In der [kanonischen Aufgabe](../../../../canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json) sind das Trägermodell und die Rechte-Hand-Regel erklärt. Für die Antwort genügen Worte oder Achsenbezeichnungen. Die räumliche Orientierung muss aus der Regel begründet werden.

Diese Unterscheidung klärt die Frage aus [Anhang C](../../math-physics-learning-flow-20261212-phase1-v1/annex-c/README.md). Die Stromstärke ist vorgegeben. Der Quotient aus transportierter Nettoladung und Zeitintervall gehört zu `bbee4c52`. Er ist hier kein Arbeitsschritt. Die magnetische Teilkraft lässt sich getrennt messen. Eine Untersuchung der resultierenden Kraft und der Trägheit im Sinn von `5ea765ac` ist dafür entbehrlich. Der Versuch verlangt auch keine Bahnrechnung freier Ladungen. Die Reihenfolge der Lernorte ist getrennt von den Voraussetzungen zu prüfen.

Im hessischen Kerncurriculum der Oberstufe stehen die Definition der Stromstärke in Q1.1 auf PDF-Seite 33 und die magnetische Flussdichte in Q1.2 auf Seite 34. Baden-Württemberg nennt die Kraft am stromführenden Leiter und die Drei-Finger-Regel im Bildungsplan Physik auf PDF-Seiten 30, 36 und 44. Sachsen nennt den gerichteten Ladungstransport auf PDF-Seite 27 und wirksame Leiterlänge und Leiterkraft in der Oberstufe auf Seiten 49 und 61. Diese Belege betreffen den fachlichen Zusammenhang. Der konkrete Sensorversuch ist eine didaktische Anwendung.

## Was sich gegenüber der alten Fassung ändert

Der [ursprüngliche Einzelentscheid](history.actual.json) für Aufgabe 24 belegt die damalige Fachprüfung einschließlich der Messreihe. Die damalige Prüfung machte keine formale Kreuzproduktrechnung zur Pflicht. Sie bestätigte auch die damalige Regel zur Begrenzung der Teilpunkte. Die spätere Anforderung an vier kleine Fehler und einzelne ausgelassene Details erfordert eine neue Bewertung. In der früheren Anordnung B fehlten zudem die Richtungen von Strom und Feld. Die frühere Bewertung verlangte trotzdem eine Richtungsbegründung. Dieselbe senkrechte Lage mit umgekehrtem Feld liefert einen entgegengesetzten Kraftvektor bei gleichem Betrag.

| Teil | Beobachtbare Leistung | Gegenprobe |
| --- | --- | --- |
| 1 | Bei positiver x-Richtung des technischen Stroms und positivem y-Anteil des Feldes wirkt die Kraft aus der Ebene. Die Elektronen driften entgegen der technischen Stromrichtung. | Die Elektronendrift als technische Richtung einzusetzen kehrt die Kraft fälschlich um. |
| 2 | Der Queranteil beträgt 0,200 T. Die Kraft beträgt 0,048 N. Parallel sind es null, senkrecht 0,096 N. Eine Einzelumkehr dreht die Kraft um, die Doppelumkehr lässt sie unverändert. | Beide richtig erklärten Einzelumkehrungen bringen zusammen 0,5 Punkte. Ist die allgemeine Regel an einem Beispiel belegt und fehlt nur das zweite, bleiben 3,5 von 4 Punkten. Fehlt die Begründung der Doppelumkehr vollständig, ist der Kern verfehlt und der Teil zählt null. |
| 3 | Bei Strom nach oben und Feld aus der Ebene wirkt die Kraft nach rechts. Die Steigung beträgt 0,048 N pro Ampere. Die Differenz hebt den konstanten Nullpunktfehler von 0,002 N auf. Es folgen 0,400 T. | Der unbereinigte Messwert bei 1 A ergibt rund 0,417 T und damit einen zu hohen Wert. |

Der [zweisprachig gegengelesene Stand](review.actual.json) unterscheidet in k2 das fehlende Einzelbeispiel ausdrücklich von einer falschen allgemeinen Regel. Seit der Gegenlese hat sich allein die Prüfnotiz geändert. Bei drei Teilen zu je vier Punkten und unveränderter Grenze von zehn Punkten kann keine ganze Kernleistung fehlen. Vier kleine Fehler bei richtiger physikalischer Erklärung lassen mindestens zehn Punkte. Die [Gegenbeispiele](counterexamples.json) bewerten eine ausdrücklich vertretene Fehlvorstellung nur im betroffenen Teil. Ein lokaler Fehler führt zu keinem doppelten Abzug.

## Nachweise und Grenzen

Der [Nachfolger](task-correction.successor.actual.json) und der [gesicherte Vorgänger](catalog-delta.actual.json) halten beide Fassungen auseinander. Eine frühere bestandene Aufgabe bleibt ein Nachweis zum früheren Material. Bei der Ermittlung des neuen Materialstands ändert sich die Kennung der Aufgabe nicht. Die [Pfeilentscheidung](directed-quantity-arrow-decisions.actual.json) hält fest, warum eine maßstäbliche Pfeilzeichnung für diese beiden Anordnungen entbehrlich ist.

Aus dem Projektstamm prüft der erste Befehl Zahlen, Sprachfassungen, Revisionsbindung und die Punkte der fachlich eingeordneten Gegenbeispiele. Der zweite vergleicht die fünf veränderten Physikprüfungen in 126 Kurslesarten sowie die zugehörigen Wissenskontexte und W1-Belege.

```bash
python3 -B curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-conductor-v1/tasks/check_task.py
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-physics-v1/tasks/check.mts
```

Der [automatisierte Backend-Test](../../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsAssessmentRevisionIntegrationTest.java) prüft den sächsischen Grundkurs mit beiden AutoPilot-Einstellungen. Nach Pause und Sprachwechsel wird die alte Materialkennung zur Bewertung abgelehnt. Auf der neuen Fassung reichen 9,5 Punkte nicht aus, zehn genügen. Beim Wiederherstellen einer Sicherung bleibt der frühere Erfolg an seine ursprüngliche Fassung und Bestehensgrenze gebunden. Die [Kursorte](../../math-physics-learning-flow-20261212-current-force-v1/c14/README.md) werden getrennt geprüft.

Diese Tests verwenden angelegte Lernstände. Die fachliche Gegenlese durch KI und die technischen Tests belegen keine Erprobung mit Lernenden.
