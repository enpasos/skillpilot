# Fachprüfung der Strangzuordnung am 14. Dezember 2026

**Votum von Codex.** Für die freigegebene Einzelprüfung `cd182a3c-be23-5f5a-87f6-0898ea16cb74` ist die alleinige Änderung von `examData.coveredStrands` von `[]` zu `["LI_BEWEGUNG"]` fachlich richtig. Das eigene Bewegungsprotokoll, die Interpretation von Ruhe und Richtung und der Vergleich der Steilheit unter Beachtung der Messauflösung gehören zur Bewegungslehre. Die Messgeräte dienen dem Versuch. Analog sind `a8dc0290` und `f41e4e30` eingeordnet.

**Gegenprobe.** Ich habe die freigegebene Katalogaufgabe mit der geprüften `assessment/measurement/messung.json` aus `math-physics-learning-flow-20261213-motion-v1` (SHA-256 `0da6d6289586c1eb0fb16fab9d6e7e6b6c2b6b7a73e2f0a997e6dfa6f58b254f`) bis auf Freigabestatus und Prüfanmerkung abgeglichen. In einer Kopie habe ich allein den Strang gesetzt. Beide Sprachfassungen, Lösungen, 3 × 4 BE, Bestehen ab 10 BE, Ziel-ID und das einzige verlangte und bewertete Ziel `ce431132` bleiben identisch.

Mit `assessmentReviewRevisions` und der Materialbindung aus `app/scripts/checkUnitPlanningReleases.ts`, Zeilen 196–201, ergeben sich vor und nach der Änderung dieselben SHA-256-Werte.

| Bindung | SHA-256 |
|---|---|
| Aufgabe und Lösung | `3ceaa21c3925c422546458e454a0e541c4ea92de9804c578c6b843b245d8f28a` |
| Bewertungsraster | `565c5e8ce00e7be04b039495b954e779b6fd8eabf70a68cbc57e6374bc042d01` |
| Zweisprachiges Material | `0e2118235e6b4f7829e5a30e018cb9caaab47f018f883f12ec045de39fd05ea4` |

Eine versuchsweise Schwelle von 9 BE änderte den Materialwert auf `0c3f5596…`. Laut `AssessmentMaterialRevision.java`, Zeilen 35–47, und `VerifiedExamPassService.java`, Zeilen 44–52, bleibt der Schlüssel aus Lernenden-ID, Ziel-ID und Materialwert bei der Strangergänzung erhalten. Daraus entsteht keine neue Leistung und keine Aufwertung älterer Ergebnisse. Prüfung am Code und an den Daten, kein Schreibversuch in Lernendenkonten.

**Auswirkung auf die Nachweise.** Die vollständige Quelldefinition (`planningGoalDefinition`) ändert sich von `eabb53bf…` auf `73802828…`. Den Eintrag in `physik.semantic-kinds.json` und betroffene aktuelle Dateinachweise neu binden. Den Beleg vom 13. Dezember samt damaliger Prüfsumme erhalten und die Ergänzung getrennt datieren. Diese Prüfung gilt nur für die einzelne Metadatenänderung.
