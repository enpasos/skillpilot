# Lernfluss · Ziele, Voraussetzungen und Prüfungen

**Stand vom 12. Dezember 2026.** [Phase 1 des Dossiers](https://github.com/enpasos/skillpilot/blob/ab0440ba2c0263612b077db51e518724b5b82c88/docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md#phasen-1-bis-5--vom-geprüften-beispiel-zur-einführung) baut auf [drei Lernwegen](../math-physics-learning-flow-20261211-v1/README.md) auf. Geprüft wurde, welche Leistungen Lernende vor einem Ziel tatsächlich brauchen und was die bisherigen Prüfungen davon belegen.

**Fortsetzung in Physik.** Die folgenden Vergleiche halten den Stand vor der [Überarbeitung der drei Physikprüfungen und sechs Kursansichten](../math-physics-learning-flow-20261212-physics-v1/README.md) fest. Die ursprünglichen Befunde zu C2, C6 und C17 beziehen sich auf diesen Zwischenstand (`ca3badd058`). Beim Nachrechnen der Lernkarte im aktuellen Stand wählt `--physics` den anschließenden Vergleich.

## Was Lernende in Mathematik anders vorfinden

- [Wie schnell steigt das Wasser jetzt?](math/README.md) Die mittlere Rate genügt als direkter Einstieg in die grafische Deutung. Im neuen Bild bleibt ein Punkt fest. Die numerische Annäherung bleibt als zweiter Zugang erhalten. Die nachfolgenden Verfahren haben weiterhin eigene Voraussetzungen.
- [Wann überschreiten die Anmeldungen eine Schwelle?](math/tasks/README.md) Eine kontinuierliche Kurve erreicht die Schwelle nach rund 8,24 Stunden. Wer nur stündlich zählt, beobachtet die erste Überschreitung nach neun Stunden. Ein zweites Modell berücksichtigt eine begrenzte Kapazität.
- [Wie lange fährt die Gondel oberhalb von 20 Metern?](math/tasks/README.md) Das Zeitfenster endet nach rund 19,10 Sekunden. In der alten Lösung waren es 29,10. Die neue Aufgabe verlangt beide Lösungszweige und die Begründung der offenen Grenzen.

Beide geänderten Prüfungen behalten ihre Kennungen und die 80 bisherigen Angebote unter 100 Mathematiksichten. Zu einem früheren Erfolg gehört weiterhin die damalige Aufgabenversion mit 10 von 20 Punkten als Bestehensgrenze. In der neuen Fassung zählen vier Teile je fünf Punkte. Nach dem Bewertungsraster bringt ein Teil ohne seine Kernleistung null Punkte. Damit sind die jetzt benötigten 16 Punkte nur möglich, wenn alle vier Kerne erkennbar sind. Ob eine Erklärung den Kern trifft, muss die Bewertung leisten. Die technische Summenprüfung allein stellt das nicht fest.

## Welche Vorschläge weitertragen

Die [drei Pfade aus Abschnitt 1.2](math/needs.md) zeigen, wie eine spätere Prüfung auf Vorwissen zugreift, das beim Einstieg entbehrlich ist. Neun Varianten bestehen die formale Prüfung. An der Wasserfontäne fehlt nach dem Kürzen trotzdem die Grundlage für die Tangentensteigung.

| Betroffene Leistung | Gegenprobe | Entscheidung |
| --- | --- | --- |
| [38 Übergänge in Physik](annex-c/README.md) | 30 Vorschläge für direkte Voraussetzungen einzeln auf Kopien des Graphen erprobt, acht Reihenfolgen fachlich beurteilt | Die [Anschlussprüfung](../math-physics-learning-flow-20261212-physics-v1/README.md) ändert die Reihenfolge bei C2 und schließt die Lücken im Bewertungsraster bei C6 und C17. Bei C14 kommt die [Stromstärke vor der Leiterkraft](../math-physics-learning-flow-20261212-current-force-v1/c14/README.md). Der Physikgraph behält seine Voraussetzungen. |
| [16 Zielpaare in Mathematik](annex-d/README.md) | Bei reinem Ersetzen der IDs verlieren 16 Prüfungen den Zugang zu 17 ausgewiesenen Zielverweisen. | Alle 29 beteiligten IDs behalten. Das Erkennen eines Graphen genügt etwa noch nicht als Beleg, dass jemand aus einer Verlustquote selbst ein Modell aufstellt und zeichnet. |

Die Prüfungen der Zieltexte, Abbildungen und Aufgaben erfolgten durch getrennte KI-Instanzen. Die begründete Überarbeitung eines Vorschlags, ein technischer Erfolg und die Erprobung mit Lernenden sind getrennte Schritte. Die Erprobung mit Lernenden und Aussagen zur Wirksamkeit stehen aus.

Der [Abgleich der fünf Lieferungen](../math-physics-learning-flow-20261212-current-force-v1/delivery/README.md) zeigt den Unterschied zwischen Modulfolge und Vorwissen einzelner Ziele. Im Entwurf sind PM03 und PM04 rechtzeitig verfügbar. Für den Motor in S3.06 braucht es zusätzlich das qualitative Feldlinienbild aus S3.11. Auch nach dieser Korrektur verlangen 31 direkte Verweise ein Ziel aus einer späteren Lieferung.

## Was die Lernkarte zeigt

Die [Messung](boards.actual.json) vergleicht den Datenstand von [Phase 0](https://github.com/enpasos/skillpilot/commit/41a45e62d4375fe82818c45022243db93ada520c) und diesen Entwurf mit derselben Projektion im Cockpit. Einbezogen sind 100 Mathematik- und 90 Physiksichten sowie 160 gemeinsame Angebote mit gleicher Region, Stufe und Dauer. Beim bayerischen Physikangebot sind auch die benötigten Chemieziele auflösbar. Jedes gemeinsame Angebot verwendet das hinterlegte Kursprofil je Fach. Der Vergleich enthält die 16 Länder und das bundesweite Angebot.

| Auswahl | Kombinationen | Teilansichten | Rückwärts gerichtete Pfeile vorher → nachher | Diagnosen vorher → nachher |
| --- | ---: | ---: | ---: | ---: |
| Hessen | 38 | 7.481 | 26 → 26 | 30 → 30 |
| Gesamter Vergleich einschließlich Hessen | 350 | 35.825 | 881 → 881 | 374 → 374 |

Ein Pfeil kann in mehreren Kombinationen vorkommen. Die Messung erfasst jede Anzeige auf einer Lernkarte mit ihren Untereinheiten. Die Reihenfolgefragen in Phase 2 des Dashboards zählen dagegen direkte Voraussetzungen zwischen den vorgeschlagenen Einheiten. Die Messung prüft die Standardangebote. Persönliche Lernstände, abweichende gespeicherte Kurswahlen und ihre Wechsel benötigen weitere Laufzeitproben.

Die Tabelle hält den ersten Vergleich fest. Die [Physikkorrekturen](../math-physics-learning-flow-20261212-physics-v1/README.md) und die [Tabellenprüfung für B10](../math-physics-learning-flow-20261212-methods-v1/README.md) ändern diese Zahlen nicht. Die [frühere Platzierung der Tabellenvorbereitung](../math-physics-learning-flow-20261212-tables-v1/README.md) senkt die 881 Anzeigen auf 821. Mit [Darstellungswechsel und Zählen in den Klassen 8 und 10](../math-physics-learning-flow-20261212-representations-v1/README.md) bleiben 763. Die [neuen Lernorte zur Stromstärke](../math-physics-learning-flow-20261212-current-force-v1/c14/README.md) lassen diese Zahl unverändert.

Die [Fortschrittsanzeige](../../../../../../scripts/progress_dashboard.py) trennt die Probe am Entwurf von der Messung in den Kursen. Mit `python3 scripts/progress_dashboard.py --working-tree` werden lokale Fachprüfungen separat ausgewiesen. Stimmen Kataloge oder Sichten nicht mehr mit der Messung überein, bleibt die Zahl der Pfeile bis zur Neumessung ausgeblendet.

Für `main` zählt der letzte CI-Lauf zum angezeigten Push, für die Vorschau der Lauf zum selben PR und Commit. Auch wenn der Workflow Erfolg meldet, wird ein fehlgeschlagener Einzeljob angezeigt. In Phase 5 stehen die Zahlen für diesen Lauf. Bei fehlenden Daten bleibt das Ergebnis offen. Mit `--no-fetch` läuft die lokale Auswertung ohne Netzabruf.

## Was im Backend geprüft wurde

Am 12. Dezember bestanden am gemeinsamen Stand mit den 22 geänderten Mathematiksichten lokal 205 verschiedene automatisierte Fälle aus zehn Testklassen. Die Läufe sind je Klasse nur einmal gezählt. Kein Fall wurde übersprungen.

| Prüfung | Fälle | Aussagegrenze |
| --- | ---: | --- |
| Chat über die Claude-Schnittstelle | 41 | 33 Fälle zu den drei Lernwegen aus Phase 0 und acht Fälle zu [Tabellen](../math-physics-learning-flow-20261212-tables-v1/README.md) und [Maßeinheiten](../math-physics-learning-flow-20261212-physics-v1/c2/README.md). Die Tests simulieren die Aufrufe des Coachs mit Pause, Wiedereinstieg und beiden AutoPilot-Einstellungen. |
| Geänderte Prüfungen und Import | 18 | Zwölf Fälle prüfen den Übergang in eine neue Sitzung, sechs den Erhalt früherer Erfolge. |
| Sitzungssprache | 9 | Der Coach erhält die Felder für die Sitzungssprache und die vorgesehenen Ersatztexte. |
| Aufgaben im Kurs | 28 | Zwei gemeinsame Beispiele und 26 Integrationsfälle prüfen, was der gespeicherte Kurs anbietet und was beim Wechsel erhalten bleibt. |
| Persönlicher Lernumfang | 12 | Zwei gemeinsame Beispiele und zehn Integrationsfälle prüfen die Auswahl der Ziele und der nötigen Vorbereitungen. |
| Lernpläne | 85 | Bestehende Tests prüfen unter anderem Auswahl, Fortsetzung und Abschluss von Plänen. |
| Anrechnung und offene Ziele | 7 | Die Fälle prüfen, wie der Lernumfang nach einer bestandenen Prüfung und bei offenem eigenständigem Lernbedarf ausgewertet wird. |
| Prüfungsbelege | 5 | Die Speicherung hält verschiedene Materialfassungen auseinander und schützt den ersten Erfolg bei wiederholter Einreichung. |

Die [18 Fälle zu geänderten Prüfungen und Import](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsAssessmentRevisionIntegrationTest.java) betreffen zwei [Mathematikprüfungen](math/tasks/README.md) und vier Physikprüfungen.

- In zwölf Fällen beginnt die jeweilige Prüfung im Chat mit AutoPilot an oder aus. Nach einer Pause beginnt eine neue Sitzung in der jeweils anderen Sprache. Eine veraltete Bewertung und eine Punktzahl knapp unter der aktuellen Grenze ändern den Stand nicht. Genau an der Grenze entsteht ein Beleg für die aktuelle Aufgabe.
- Sechs Fälle importieren die signierte Sicherung eines alten Erfolgs zweimal. Der inzwischen erreichte neue Erfolg bleibt bestehen. Für Wachstum und Gondel steht neben der früheren Grenze von 10 aus 20 Punkten die neue von 16 aus 20. Bei der Modellrechnung bleiben sogar zwei verschiedene Skalen erhalten (11 aus 12 und 51 aus 60).

Vorwissen und Punktzahlen sind Testdaten. Die Schnittstellentests prüfen die ausgelieferten Aufgaben und das Speichern. Die fachliche Beurteilung einer freien Antwort und eine vollständige Migration vorhandener Konten sind damit offen.

## Den Vergleich wiederholen

Der Aufruf erfolgt im Projektstamm mit den Abhängigkeiten der App. Der Vergleich der Lernkarte benötigt den angegebenen Basiscommit. Die Gegenproben zu C und D sind ohne Git-Historie ausführbar.

~~~sh
pruefung=curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1
app/node_modules/.bin/tsx "$pruefung/annex-c/check.mts"
app/node_modules/.bin/tsx "$pruefung/annex-d/check.mts"
app/node_modules/.bin/tsx "$pruefung/math/tasks/check.mts"
app/node_modules/.bin/tsx "$pruefung/math/check-needs.mts"
app/node_modules/.bin/tsx "$pruefung/compare-boards.mts" --tables
npm --prefix app run check:math-duration-composition-views
npm --prefix app run check:learning-unit-assessments
python3 -B scripts/test_progress_dashboard.py
(cd backend && ./gradlew test \
  --tests com.skillpilot.backend.connectors.claude.v1.mcp.MathPhysicsChatIntegrationTest \
  --tests com.skillpilot.backend.connectors.claude.v1.mcp.MathPhysicsAssessmentRevisionIntegrationTest \
  --tests com.skillpilot.backend.ai.CoachSessionLanguageTest \
  --tests com.skillpilot.backend.service.CourseTaskScopeFixtureTest \
  --tests com.skillpilot.backend.service.CourseTaskScopeIntegrationTest \
  --tests com.skillpilot.backend.service.LearnerScopeFixtureTest \
  --tests com.skillpilot.backend.service.PersonalCurriculumLearningScopeIntegrationTest \
  --tests com.skillpilot.backend.service.LearnerLearningPlanServiceIntegrationTest \
  --tests com.skillpilot.backend.service.RegularTargetCreditIntegrationTest \
  --tests com.skillpilot.backend.service.VerifiedExamPassIntegrationTest)
~~~
