# Was ein Erfolg bei der Klausur zu komplexen Zahlen belegt

Die [alte Aufgabe](../../../../assessments/mathematik/sekii/q4/complex-numbers/draft_v2.md) erreichte die Schwelle von 10 Punkten schon mit den beiden Lösungen und ihren Punkten. Eine andere Möglichkeit waren die Gleichung und die Matrix mit zusammen 11 Punkten. Die Division konnte in beiden Fällen fehlen. Eine frühere Punktzahl belegt deshalb keine Leistung nach dem [neuen Raster](../../../../assessments/mathematik/sekii/q4/complex-numbers/solution_v3.md).

## Die entscheidende Gegenprobe

Die neue [Aufgabe](../../../../assessments/mathematik/sekii/q4/complex-numbers/draft_v3.md) gibt $w=3+i$ und $c=-1+i$ vor. Wer $cw=-4+2i$ und $w/c=-1-2i$ korrekt berechnet, kann trotzdem als Bildpunkte $(-7,1)$ und $(-4,-3)$ angeben. Diese Paare sind die Änderungen gegenüber dem Startpunkt $(3,1)$. Die gesuchten Bildpunkte haben die Koordinaten $(-4,2)$ und $(-1,-2)$.

Im ersten Entwurf kostete diese durchgängige Verwechslung zweimal einen halben Punkt. Das ergab 19 von 20 Punkten. Jetzt gehören Frage und Bewertung zusammen in Teil 4. Hält die Person an der Verwechslung fest, fehlt die geometrische Kernleistung. Damit bleiben höchstens 16 Punkte. Wer einen früheren Rechenfehler folgerichtig zeichnet, verliert für denselben Fehler keinen zweiten Punkt.

Die [unabhängige zweite KI-Prüfung](review.md) hat die beiden Sprachfassungen anhand jeder Kernleistung geprüft. Die [aufgezeichnete Nachrechnung](review.actual.json) bindet den geprüften Entwurf. Die Übernahme änderte nur Prüfstatus und Prüfvermerk.

| Teil | Unverzichtbarer Nachweis | Gegenbeispiel |
| --- | --- | --- |
| 1 | Herleitung beider Lösungen und ihre Punkte | Nur eine Lösung angeben und die Achse richtig nennen |
| 2 | Algebraische Produktrechnung | Auf $i^2=1$ bestehen |
| 3 | Division einschließlich des reellen Nenners | Das Produkt mit der Konjugierten als Quotienten ausgeben |
| 4 | Bildpunkte, Richtung, Faktor und Grenzfall null | Beim Dividieren nur die Drehrichtung umkehren |
| 5 | Matrix herleiten und Spalten als Basisbilder erklären | Die Basisbilder als Zeilen eintragen |

Jeder Teil trägt vier Punkte. Ohne seine Kernleistung erhält er null. In den Teilen 1, 4 und 5 entfällt je ein halber Punkt auf eine Ergänzung. Wer alle drei Ergänzungen auslässt, kann noch 18,5 Punkte erreichen. Drei voneinander unabhängige kleine Fehler mit je einem halben Punkt Abzug ergeben dann genau 17. Ein weiterer ergibt 16,5. Unter 59 049 möglichen Kombinationen halber Punkte erreichen 462 die Schwelle, keine mit einer Nullzeile. Die fachliche Bewertung entscheidet, ob ein Kern vorliegt. Das Backend prüft die übergebene Gesamtpunktzahl.

## Grenzen des Nachweises

Die neuen Bildpunkte liegen sämtlich abseits der Achsen. Aus dieser Prüfung allein folgt keine unabhängige Rückübersetzung eines Achsenpunkts in eine komplexe Zahl. Das Koordinatenziel `b2fab23f` ist eine Voraussetzung. Die [Verschiebungsübung](translation.exercise.json) prüft eine weitere eigene Leistung. Beide fehlen bewusst in `coveredGoalIds`.

[Prüfer](check.mts) und [Materialstände](revisions.actual.json) binden Aufgabe und Raster getrennt. Der [Integrationstest](../../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsAssessmentRevisionIntegrationTest.java) stellt eine frühere Leistung wieder her und prüft, dass ein Beleg über 10 von 20 Punkten und ein späterer über 17 von 20 nebeneinander bestehen können. Die veraltete Bewertungsfreigabe wird auch bei voller Punktzahl abgewiesen. Die Tests setzen Antworten und Punktzahlen voraus. Ob Lernende die Aufgaben selbständig lösen und der Coach sie zuverlässig bewertet, ist damit offen.
