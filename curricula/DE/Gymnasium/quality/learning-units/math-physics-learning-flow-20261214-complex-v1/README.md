# Komplexe Zahlen im Grundkurs abschließen

In der gemeinsamen Prüfung mussten Lernende bisher auch eine komplexe Zahl als Matrix darstellen. In allen 14 betroffenen Grundkursansichten fiel damit die ganze Prüfung weg. Die [Aufteilung im Fachkatalog](../applications/complex_credit.md) erhält die vier gemeinsamen Leistungen und prüft das Matrixverständnis im Leistungskurs gesondert.

## Was prüft welcher Kurs?

| Angebot | Gemeinsamer Abschluss | Zusatz zur Matrix |
| --- | --- | --- |
| 14 Grundkursansichten | 13 von 16 Punkten | entfällt |
| 14 Leistungskursansichten | 13 von 16 Punkten | 3 von 4 Punkten |
| 14 kombinierte Ansichten | einmal | einmal |

Die Zahl der Ansichten umfasst Berlin, Brandenburg, Bremen, Hamburg, Hessen und den Fachkurs ohne Landeswahl. Gesamtansicht, Oberstufe und in Hessen auch G8 und G9 zählen jeweils separat. Die übrigen Konfigurationen im [Kurstest](../../../../../../app/scripts/lib/complexNumberCourses.ts) übernehmen keine der beiden Aufgaben. Wer etwa in Nordrhein-Westfalen die Multiplikation als Matrix lernt, erhält die Übung am Ziel. Der Prüfungsumfang des Kurses bleibt erhalten.

Im [hessischen Kerncurriculum](../../../input/HE/upper-secondary/kerncurriculum_gymnasiale_oberstufe-mathematik.pdf#page=52) gehört die Matrixdarstellung zu den zusätzlichen Inhalten von Q4.3 im LK. Die [fachliche Gegenprobe](review.de.md) trennt vier gemeinsame Leistungen und zwei Leistungen im Zusatz. Wer eine auslässt, kann das auch mit sonst voller Punktzahl in der jeweiligen Prüfung nicht ausgleichen. Der Coach bewertet die Begründungen. Das Backend prüft die erreichte Gesamtpunktzahl.

## Wie wird der Zusatz vorbereitet?

Vor dem Matrixziel müssen Lernende algebraisch multiplizieren und die Bilder einer Basis als Spalten lesen können. Die Polarform braucht man dafür nicht. Die [Zeichnung](../../../visualizations/mathematik/eda8580e-1f10-5dbd-9aaf-92367f40a6bd/eda8580e-1f10-5dbd-9aaf-92367f40a6bd.matrix-20261214.png) zeigt für den Faktor $2+3i$ die Bilder von $1$ und $i$. Sie erfordert keine Multiplikation zweier Matrizen. Die [Konstruktion](../../goal-visualization-review/math-complex-matrix-20261214-renderer-v1/manifest.json) hält Maßstab und Drehsinn fest.

Die erste Textfassung ließ offen, ob eine bestimmte Zahl oder irgendeine komplexe Zahl gesucht war. Zwei unabhängige KI-Lesungen haben die [präzisierte Fassung](goal-reviews/math-complex-matrix-20261214-v2/resolution-index.json) geprüft. Zwei weitere haben die Zeichnung geprüft. Das [Verständnisprofil](../../goal-evidence/2026-12-14/math-complex-matrix-20261214/current.config.json) enthält den Rückweg von der zweiten auf die erste Spalte. Die [Übung](../../../materials/mathematik/complex-multiplication.json) macht diesen Schritt mit anderen Zahlen im Chat zugänglich.

Im hessischen GK zählen sieben Karten. Im LK zählen neun. Die Zusatzkarte c11 wartet auf das Matrixziel. Die [Karte zu Einheitswurzeln](../math-physics-learning-flow-20261212-complex-v1/cards.md) bleibt beim eigenen Lernziel. Die beiden neuen Prüfungen verlangen keine Kreisteilung.

## Was bleibt erhalten?

Die frühere Aufgabe `a8525adc` bleibt für Ergebnisse und Belege im Katalog. Sie wird auch im Fachkurs ohne Landeswahl nicht mehr angeboten. Beim Lesen und beim Kurswechsel bleiben die gespeicherten Planeinträge erhalten. Beim Fortsetzen zählen nur noch angebotene Ziele. Wer einen gemischten Plan aus einer Sicherung wiederherstellt, übernimmt die weiterhin gültigen Einträge. Der Import lässt die zurückgezogene Sammelprüfung aus. Besteht ein Plan allein aus der früheren Aufgabe, bleibt er gespeichert und erscheint als veraltet. Das freie Lernen bleibt möglich. Die neuen Abschlüsse werden weder in alte Pläne eingefügt noch durch einen früheren Erfolg automatisch gutgeschrieben.

Der [Kurswechseltest](../../../../../../backend/src/test/java/com/skillpilot/backend/service/CourseTaskScopeIntegrationTest.java) prüft auch den Sonderfall des Plans mit nur einem Eintrag. Der [Coach-Test](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsAssessmentRevisionIntegrationTest.java) nutzt vorbereitete Lernstände, frühere Belege und simulierte Punkte mit und ohne AutoPilot. Eine menschliche Erprobung, eine vollständige Einheitsabnahme und der Vergleich mit Abiturleistungen stehen aus.

## Was ändert sich auf der Lernkarte?

Der [Vergleich der 350 Kurskombinationen](boards.actual.json) zeigt 84 Kombinationen mit neuen Prüfungen. In sechs weiteren wechseln nur zwei Lernziele innerhalb derselben Einheit die Reihenfolge. Das betrifft den Leistungskurs in Nordrhein-Westfalen. Die Matrixdarstellung setzt jetzt die algebraische Multiplikation voraus. Die Einheitswurzeln bleiben von der Matrixdarstellung unabhängig. Auf den 35.904 untersuchten Kartenansichten bleiben die 753 Rückwärtspfeile mit denselben Ursachen erhalten.

Alle 90 Physikansichten führen den Mathematikbereich als mögliches Vorwissen. In dieser Rolle treten die beiden neuen Prüfungen an die Stelle der früheren Sammelprüfung. Die Zielmengen der Physik bleiben gleich. Der [Abgleich mit den 75 ursprünglichen Kursen](../../../../../../scripts/test_generate_laender_physics_stage_views.py) verlangt beide neuen Prüfungen als Vorbereitung und schließt die alte aus. Für die Lernzielbücher gibt es zusätzlich 72 historische Physikansichten. Der [Vergleich mit W1](../../../../../../app/scripts/testPhysicsGoalBookInputs.ts) prüft beide neuen Prüfungen in dieser Rolle. Er setzt für den Vergleich die alte Prüfung an ihren früheren Platz zurück. Dadurch müssen alle früheren Zielmengen und Vorbereitungen exakt wieder stimmen. Fehlt einer der Nachfolger, scheitert der Vergleich. Keine Physikaufgabe braucht eine der drei Prüfungen.

Das Mathematikpaket enthält jetzt 2.902 Definitionen. Beide Sprachen enthalten die Zusatzkarte. Von 872 Bildern ändert sich nur die Darstellung des Matrixziels. Der [Weitergabenachweis](../../package-redistribution/de-gymnasium-mathematik-v1.5-matrix-20261214.review.json) weist die offenen menschlichen Prüfungen getrennt aus.

Der [Quellenbericht zum Paket](../../../../../../docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261214-matrix.md) umfasst die 9.978 Ziele der 31 dort gebundenen Auszüge. Die [Ergänzung für Hamburg](../applications/balance_credit.md) zählt im aktuellen Fachkatalog zusätzlich. Sie bleibt über das eigene Quellenfragment auf Seite 28 des Bildungsplans zurückführbar.

## Gegenprobe wiederholen

```sh
npm --prefix app run test:math-checkpoint-exams
npm --prefix app run check:math-duration-composition-views
```

Der [Kursbeleg](../applications/complex_credit.actual.json) bindet beide Prüfungen, ihre Voraussetzungen, Übung, Karten und 28 Einzelansichten. Neun Kurspaare übernehmen die Prüfungen über den Abschnitt „Übungen Q4“. Die [Gegenprobe](../../../../../../scripts/test_progress_sprint_evidence.py) entfernt jede Prüfung einzeln aus diesem Abschnitt. Selbst bei unveränderten Aufgabentexten und Kursdateien verliert der gemeinsame Beleg dann seine Gültigkeit. Der [K4-Vergleich](k4-current-offer.successor.actual.json) ändert nur den Bezug zum Mathematikkatalog. Die Bewertung der Physikangebote bleibt gleich.
