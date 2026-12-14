# Was zeigt eine bestandene Becheraufgabe?

**Eine mögliche Lösung ohne Bestandsrechnung.** Der Becher hat die Form eines Kegelstumpfs. Zieht man das Volumen des kleinen Kegels von dem des großen ab, erhält man $\pi(4^2\cdot24-2^2\cdot12)/3=112\pi$ Kubikzentimeter. Das sind etwa 0,352 Liter. 0,33 Liter passen hinein. Die Querschnitte senkrecht zur Achse sind Kreisscheiben mit der Fläche $A(x)=\pi r(x)^2$. Das Integral summiert die Volumenbeiträge der dünnen Scheiben. Die letzten beiden Teile ergeben zusammen 5 + 5 Punkte. Auch wer das Volumenintegral richtig aufstellt und berechnet (6 Punkte) und die mittlere Querschnittsfläche bestimmt (4 Punkte), erreicht die Bestehensgrenze von 10 Punkten. Weder Anfangsvorrat noch Zu- oder Abfluss kommen darin vor.

Deshalb entfallen beim Becher `6420e4be` die beiden Zuordnungen zur Rekonstruktion aus Anfangsbestand und Raten (`ece68088`) und zur Bilanz (`23c8b5f9`). Der [Katalog](../../../canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json) behält die Aufgabe mit derselben ID, der bisherigen Lösung und demselben Punkteschlüssel. Die sieben weiteren Zuordnungen bleiben fachlich offen. Insbesondere muss zum Bestehen niemand einen unbekannten Parameter bestimmen.

## Wann steigt der Vorrat am schnellsten, wann ist er am größten?

Die [Zisterne](9cad015d-6dad-5658-bf0e-84529d49dab4.md) prüft beide Leistungen. Die Prüfungsdaten bleiben gleich. Gegenüber den Übungen am Mehlsilo und am Akku sind die beiden Kurven für Zu- und Abfluss neu. Aus ihnen ergeben sich drei verschiedene Zeitpunkte.

| Gesucht | Zeitpunkt | Begründung |
| --- | --- | --- |
| Größte momentane Zunahmerate | nach 1 h | Bei 10 m³/h Zufluss und 2 m³/h Entnahme ist die Differenz mit 8 m³/h am größten. |
| Stärkster Zufluss | nach 2 h | Jetzt fließen 12 m³/h zu. Gleichzeitig entnimmt die Pumpe 8 m³/h. Der Vorrat wächst nur um 4 m³/h. |
| Höchster Vorrat | nach 3,5 h | Die Differenz wechselt von positiv zu negativ. Zu den anfänglichen 18 m³ kamen bis dahin netto 14,5 m³ hinzu. |

Wer nur nach ganzen Stunden schaut, übersieht die halbe Stunde, in der der Vorrat noch von 32 auf 32,5 m³ steigt. Ein richtiger anderer Rechenweg zählt ebenso. Fehlt die Begründung für die stärkste Zunahme oder für den Höchststand in der gesamten Lösung, bleiben nach der [unabhängigen Prüfung](../math-physics-learning-flow-20261213-cistern-v1/review.de.md) höchstens 16 von 20 Punkten. Zum Bestehen braucht man 17.

Der [Kurstest](../../../../../../app/scripts/testCisternCourses.ts) prüft in allen 38 einzelnen und 38 kombinierten Kursansichten mit Becher, dass beide Bestandsziele und die Zisternenaufgabe einen eigenen Lernort behalten. Das ist eine Prüfung des Angebots. Die Erprobung mit Lernenden steht aus.

## Wie lernen die Jugendlichen den mittleren Querschnitt?

In der [Übung vor dem Becher](../../../materials/mathematik/solids-of-revolution.json) ersetzen sie eine Gussform aus zwei unterschiedlich hohen Zylindern durch einen gleich hohen Zylinder mit demselben Volumen. Die einfache Mitte der beiden Flächen ergibt 7 cm². Dann fehlen 6 cm³. Der breitere Abschnitt ist doppelt so hoch und zählt deshalb doppelt. Aus 48 cm³ bei 6 cm Höhe folgen 8 cm². Das gleiche Argument gilt auch für eine schräge Wand. Die Übung folgt dem Modellierungsziel `281e0c6e` in jedem Kurs, der es anbietet. Sie gibt keine Punkte für den allgemeinen Funktionsmittelwert.

In Hamburg verlangt der [Bildungsplan für die Studienstufe, Modul 1.1, S. 28](../../../input/HH/mathematik-gyo-2022-data.pdf#page=28) den allgemeinen Funktionsmittelwert schon im gemeinsamen Teil für S1/S2. Die [Quellenergänzung](../../../input/HH/source-components/DE_HH_MATHEMATIK_SEKII_MITTELWERT_2022.source-extraction.json) ergänzt den [Vergleich vom 13. Dezember](../math-physics-learning-flow-20261213-cistern-v1/README.md). In Hamburg lernen beide Kurse den Funktionsmittelwert vor der Beckenaufgabe. Die Reihenfolge und die Aufgabe hat SkillPilot gewählt. Der Lehrplan legt hier kein einzelnes Semester fest.

Die Karte `math_analysis_c16` zur allgemeinen Formel wartet in Hamburg und Hessen auf das zugehörige Lernziel `c1c80b80`. In den geprüften Kursen in Berlin und Brandenburg ist der Funktionsmittelwert kein reguläres Lernziel. Dort entfällt die Karte. Ein Wechsel erhält die gespeicherten Ergebnisse.

## Was geschieht mit einem früheren Ergebnis?

Der [Regressionstest](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsAssessmentRevisionIntegrationTest.java) legt einen hessischen LK-Plan mit vier Schritten und einem früheren Becherergebnis von 10 aus 20 Punkten an. Beim Wechsel in den Grundkurs entfällt der Becher aus der Anzeige. Zurück im Leistungskurs erscheint er wieder. Beleg und Planrevision bleiben erhalten. Bilanz, Rekonstruktion und Zisterne bleiben offen.

Die [Prüfung im Chat](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsChatIntegrationTest.java) testet die Grenze getrennt. Das Backend prüft die übermittelte Gesamtpunktzahl. Es lehnt 16 und 16,5 Punkte ab und akzeptiert 17. Ob eine Begründung fehlt, muss der Coach anhand des Bewertungsrasters entscheiden.

In einer zusätzlichen lokalen Probe mit einem vor der Korrektur gespeicherten Lernstand blieb die Zisterne schon damals nach dem Becher offen. Nach dem Wechsel LK → GK → LK zeigte der Plan vier, drei und wieder vier Schritte. Nach erneutem Import und 17 Punkten für die Zisterne war bei sonst erfülltem Kurs kein Schritt mehr übrig. Bilanz und Rekonstruktion erhielten keine eigenen Prüfungsergebnisse.

Eine weitere lokale Gegenprobe kombinierte die beiden Kurse ohne Bundesland in beiden Reihenfolgen. Die Ausgangsansichten führen die Bilanz an verschiedenen Stellen. Das Backend führt die Ziele anhand ihrer ID zusammen. Die Bilanz erschien in beiden Fällen genau einmal.

Die [Tests im Coach](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsAssessmentRevisionIntegrationTest.java) verwenden vorbereitete Lernstände. In Hessen und Berlin erscheint die Übung auf Deutsch und Englisch beim Modellieren, jeweils ohne Lösung. Beim Becher, am benachbarten Volumenziel und im Grundkurs bleibt sie verborgen. Die [Kartentests](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/CisternCardCourseIntegrationTest.java) prüfen die Freigabe und den Erhalt der Kartenergebnisse gesondert.
