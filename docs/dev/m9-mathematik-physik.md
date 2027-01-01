# Mathematik und Physik bis M9

*Arbeitsplan von Claude, 22. Dezember 2026. Der Product Owner hat das Ziel vorgegeben: M9 für beide Fächer, wie im Kurs Lineare Algebra. Er gibt keine einzelnen Wege frei, sondern sieht sich Fertiges stichprobenhaft an.*

Der [kanonische Kurs](kanonischer-kurs-konzept.md) legt Aufbau und Kursgrenzen fest, [Fassung 3](kern-vertiefung-erweiterung.md) den Bau der Wege, das [QS-Konzept](../concept/curriculum-quality-and-human-trial.md#sec-qa-learning-quality-m9) die Bedingungen für M9. Dieser Plan bestimmt, in welcher Reihenfolge und auf welche Weise wir dorthin kommen.

## 1. Wo wir stehen

**Die Mathematik ist fertig: Alle drei Schulkurse haben M8 und M9** (27. Dezember 2026), und sie stehen unter „Lernkarte erkunden“.

| Kurs der Mathematik | Bausteine | Ordner | Abschluss |
| --- | ---: | ---: | --- |
| Klassen 5 bis 10 | 118 | 9 | Abschlussarbeit nach Klasse 10, 60 Punkte |
| Grundkurs, E1 bis Q4 | 92 | 17 | vollständige Abiturarbeit, 80 Punkte |
| Leistungskurs, E1 bis Q4 mit 48 Erweiterungen | 174 | 37 | vollständige Abiturarbeit, 100 Punkte |

Ein Baustein des Grundkurses, den auch der Leistungskurs lehrt, zählt in beiden. Zusammen sind es 292 verschiedene, alle mit M9.

**Auch die Physik ist fertig: Alle drei Schulkurse haben M8 und M9** (28. Dezember 2026).

| Kurs der Physik | Bausteine | Ordner | Abschluss |
| --- | ---: | ---: | --- |
| Klassen 5 bis 10 | 76 | 8 | Abschlussarbeit nach Klasse 10: vier Aufgaben, 60 Punkte |
| Grundkurs, E1 bis Q4 | 57 | 4 | Abiturarbeit: vier Aufgaben, drei davon gewählt, 90 Punkte |
| Leistungskurs, E1 bis Q4 mit 61 Erweiterungen | 147 | 28 | Abiturarbeit: vier Aufgaben, drei davon gewählt, 120 Punkte |

Hier sind es zusammen 223 verschiedene Bausteine, alle mit M9.

Den aktuellen Stand je Baustein berechnet der [Bericht](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/school-building-block-quality-status.json).

Das lokale Dashboard zeigt für jedes Fach die Stufe und für jeden Baustein, ob er M9 hat und was ihm sonst fehlt. Gestartet wird es mit `python3 scripts/progress_dashboard.py`, die Seiten stehen dann unter `http://127.0.0.1:8770/?kurs=mathematik` und `http://127.0.0.1:8770/?kurs=physik`. Ein Datum rechnet mit dem Tempo der letzten sieben Tage. Es erscheint erst ab fünf Bausteinen und reicht höchstens zehnmal so weit wie das in dieser Zeit Geschaffte.

| Kursteil | Bausteine | Lernziele | mit eigener Abschlussaufgabe |
| --- | ---: | ---: | ---: |
| Sek I | 194 | 469 | 194 |
| Sek II bis zum Grundkurs (E und GK) | 149 | 431 | 149 |
| Leistungskurs-Kern | 63 | 133 | 63 |
| Erweiterungen | 109 | 318 | 109 |
| **Summe** | **515** | **1.351** | **515** |

**Der größte Abstand lag in den Lerntexten.** Vor dieser Arbeit stand in beiden Fächern meist nur, was man können soll, im Mittel rund 200 Zeichen je Ziel. In der Linearen Algebra waren es 3.075 Zeichen mit einem durchgerechneten Beispiel. Der Coach erklärte aus eigenem Wissen, und niemand konnte prüfen, ob der Weg gangbar ist. Heute hat jedes Ziel der beiden Kurse eine Lektion mit Beispiel und eine Übung.

## 2. Was zu jedem Baustein gehört

1. Zu jedem Lernziel eine **Lektion** mit durchgerechnetem Beispiel und eine **Übung**, deutsch und englisch.
2. Eine **Abschlussaufgabe** mit Musterlösung, Bewertung, Rückwärtsfrage und Deutung eines vorgegebenen Ansatzes. Zum Bestehen genügen höchstens 85 Prozent der Punkte.
3. Die **unverzichtbaren Leistungen**. Wer eine davon auslässt, besteht nicht.
4. **Karten**, wo es etwas zu merken gibt. Sonst genügt ein Satz, warum es keine braucht.

**Lektionen stehen bei den Übungen in den Lernmaterialien, nicht in der Zielbeschreibung.** Eine geänderte Beschreibung verlangt für das Ziel neue M7-Prüfungen. Bei über 1.300 Zielen wäre das mehr Arbeit als der Inhalt selbst. IDs, Pläne und Lernstände bleiben unberührt. Der Coach bekommt die Lektion zu dem Ziel, das er gerade unterrichtet. In der Lernkarte öffnet man sie beim Ziel unter „Erklärung mit Beispiel“.

## 3. So bleibt der Aufwand klein

Die letzten fünf Bausteine von Weg B brachten einen Pull Request mit 488 Dateien und 224.000 Zeilen, fast alles Nachweise. So geht es nicht weiter.

| Bisher | Künftig |
| --- | --- |
| Ein Pull Request je Handvoll Bausteine | Ein Pull Request je Ordner oder Halbjahr, etwa 15 bis 25 Bausteine |
| Hunderte Nachweisdateien | Je Baustein eine Lesung und eine Abnahme, dazu das Protokoll des Durchlaufs |
| Zwei eigene Chats je Baustein | Ein durchgehender Lernweg je Halbjahr und Betriebsart, mit einer Pause in jedem Baustein |
| Jedes Land einzeln | Zuerst der Kurs ohne Land. Die Länder folgen gesammelt und automatisch geprüft |
| Fehler fallen im Chat auf | Erst die kostenlosen Rechenprüfungen, dann die Lesung, zuletzt der Chat |

**Der durchgehende Lernweg spart am meisten.** In der Linearen Algebra kosteten beide Durchläufe des ganzen Kurses zusammen rund 113 US-Dollar Listenpreis für 157 Ziele, ein einzelner Baustein-Chat rund 3,50. Hochgerechnet auf beide Fächer sind das etwa 1.300 statt 3.500 US-Dollar. Die ersten fünf Bausteine der Physik bestätigen das: 13 Ziele kosteten mit und ohne AutoPilot zusammen 13,35 US-Dollar, mit Sonnet 5.6 als Coach. Mit Opus 5.5 kostete schon ein Durchlauf 13,77 US-Dollar. Der Coach läuft deshalb weiter mit Sonnet 5.6 (`--model claude-sonnet-5-6`). Die nächsten neun Bausteine mit 23 Zielen kosteten 22,95 US-Dollar, die 18 Mathematikbausteine der E1 mit 90 Zielen 72,24 US-Dollar. In der E2 kosteten 31 Bausteine beider Fächer mit 84 Zielen 48,43 US-Dollar, von Q1 bis Q3 waren es 193,83 US-Dollar für 146 Bausteine mit 347 Zielen. Die Klassen 5 bis 7 mit 211 Zielen kosteten 109,49 US-Dollar einschließlich zweier Wiederholungen. In Mathematik kosteten 126 Ziele, fast alle aus den Klassen 8 bis 10, danach 66,49 US-Dollar. Beide Durchläufe zusammen kosten also gut 50 Cent je Ziel. In der Nacht zum 26. Dezember entsprachen 22 bis 25 US-Dollar einem Prozentpunkt des Wochenlimits, solange fast nur der Durchlauf arbeitete. Lief daneben eine lange Sitzung mit, waren es nur 7 bis 18. Dieselben Durchläufe belegen dann den Baustein und den Weg.

**Jeder prüft einmal.** Eine Lesung je Fassung, eine Korrekturrunde, danach eine gezielte Rückfrage. Eine kleine Textkorrektur löst keine neue Lesereihe aus.

## 4. Wer was macht

| Aufgabe | Wer |
| --- | --- |
| Geschichte der Wege, Zuschnitt, schwierige Lektionen, Zusammenführen | Claude (Opus 5.6, bei Bedarf Fable 5.2) |
| Lektionen, Übungen, Aufgaben und Karten in Serie, Einbau in Katalog und Sichten | Codex |
| Lesung, Abnahme und Lernende im Chat | Claude Sonnet 5.6, das nicht mitbaut |
| Vergleich mit den veröffentlichten Abituraufgaben | einmal je Bogen gesammelt, danach je Baustein nachgeschlagen |
| Stichproben im Fertigen, Freigabe von Löschungen, Erprobung mit Menschen | Product Owner |

Höchstens fünf Bausteine sind zugleich in Arbeit. Schwere Läufe übernimmt die CI.

## 5. Reihenfolge

1. **Probelauf mit den fünf Bausteinen aus Weg B** (Q2, Gewinne und Trefferzahlen). Sie haben Aufgabe und Übungen. Es fehlen Lektionen, Lesung und Durchlauf. Danach kennen wir Aufwand und Tempo je Baustein.
2. **Die Oberstufe Halbjahr für Halbjahr, Mathematik und Physik nebeneinander** (Product Owner, 23. Dezember 2026). Die Pakete der beiden Fächer wechseln sich ab.

   | Halbjahr | Mathematik | Physik | zusammen |
   | --- | ---: | ---: | ---: |
   | E1 | 18 | 15 | 33 |
   | E2 | 17 | 14 | 31 |
   | Q1 | 32 | 17 | 49 |
   | Q2 | 31 | 18 | 49 |
   | Q3 | 28 | 20 | 48 |

   So liegt die Mathematik bereit, wenn die Physik sie braucht, etwa die Ableitung zur Momentangeschwindigkeit. Jedes Halbjahr endet mit dem durchgehenden Lernweg im Chat. In der Qualifikationsphase bauen wir zuerst den Grundkurs, dann den Leistungskurs desselben Halbjahrs. Fehlt eine Grundlage aus der Sek I, bauen wir diesen Baustein sofort mit.
3. **Die Klassen 5 bis 10.**
4. **Die Erweiterungen** zuletzt. GK und LK-Kern sind ohne sie abschließbar.

**Ältere Aufgaben verlassen den Kurs ohne Land**, sobald jeder Baustein eines Halbjahrs oder Schuljahrs seine eigene Abschlussaufgabe hat. Sonst prüft der Coach dieselben Ziele zweimal. Im Katalog, in den Ländern und in den Lernständen bleiben die Aufgaben, und gespeicherte Pläne gelten ohne sie weiter. Der Product Owner hat am 26. Dezember 2026 alles pauschal freigegeben, was auf dem Weg zu M9 sinnvoll und nötig ist. Was einen Kurs verlässt und warum, steht seitdem im jeweiligen Pull Request. Aus der Einführungsphase gingen 35 Aufgaben in Mathematik und 34 in Physik, aus Q1 bis Q3 danach 45 und 36 (25. Dezember 2026). Am 26. Dezember folgten 85 und 73: die 152 älteren Aufgaben der Klassen 5 bis 10 und sechs aus Q1 und Q3, deren letzte Ziele die Abschlussaufgaben dieser Klassen prüfen. Danach gingen in der Mathematik 27 einzelne Abituraufgaben aus Q4 und den Erweiterungen, weil jetzt zwei vollständige Arbeiten im Kurs stehen. Am 27. Dezember folgten 31 Aufgaben der Erweiterungen in Mathematik, denn seitdem hat auch jede Erweiterung ihre eigene Abschlussaufgabe. In der Physik ersetzte am selben Tag die vollständige Abiturarbeit die beiden einzelnen Vorschläge für den Grundkurs. Aus Q3 bleibt eine ältere Aufgabe (`d0eb16e9`). Sie prüft auch die Bohr’schen Postulate, und dafür gibt es noch keine Abschlussaufgabe. Für weitere Aufgaben gilt dasselbe Vorgehen. Man nimmt sie aus `scripts/config/canonical-course-<Fach>.json` (`practice` und `practiceIds`), trägt sie mit den Abschnitten, die dadurch leer werden, im Backend in `withdrawn-national-tasks-20261225.json` ein und erzeugt die Sichten neu. Nennt `physics-course-assessment-replay-20261217.json` eine dieser Aufgaben, steht sie an ihrem Baustein unter `withdrawnPracticeIds`.

Jede Lieferung endet mit Links zum Ansehen. Nach Q3 und nach der Klasse 10 folgen eine unabhängige Lesung des Kurses für M8 und vollständige Prüfungsaufgaben, in der Oberstufe auf Abiturniveau. Die Auswertung von M8 und M9 für einen ganzen Schulkurs bauen wir bis zum Ende von Q3.

**Nach dem Probelauf entscheiden wir neu.** Braucht ein Baustein mehr als das Doppelte des geschätzten Aufwands, ändern wir das Verfahren, bevor wir es auf alle Bausteine anwenden. Ein Datum nennen wir erst mit gemessenem Tempo.

### Ein Paket einbauen

Lektionen, Übungen, Aufgaben, unverzichtbare Leistungen und die große Frage in beiden Sprachen entstehen in einem Ordner außerhalb des Repositories. In der Physik kann `image-texts.json` dort auch die Texte zu Zielbildern ergänzen, vor allem die englischen. Der Einbau läuft in dieser Reihenfolge und lässt sich nach einer Korrektur wiederholen.

1. **Einbauen.** `python3 -B scripts/integrate_building_block_package.py --subject physik --package <Ordner> --date <Datum>` legt die Dateien ab, trägt sie in die Register ein und gibt jedem Baustein seine Abschlussaufgabe. Vorher schreibt `npm --prefix app run report:applicability` den Geltungsbereich jedes Ziels, denn die Aufgabe gilt genau dort, wo alle ihre Voraussetzungen gelten.
2. **Voraussetzungen prüfen.** `npx tsx scripts/auditTransitiveMinimality.ts --check` läuft vor der Lesung. Eine Aufgabe nennt unter `requires` nur Ziele, die kein anderes ihrer Ziele schon voraussetzt. Unter `coveredGoalIds` stehen alle Ziele des Bausteins. Eine einzige überflüssige Voraussetzung senkt das ganze Fach auf M0. Eine neue Voraussetzung zwischen Zielen muss außerdem zur Themenfolge jedes Landes passen. Das zeigen `scripts/normalize_mathematics_stage_views.py --report <Datei>` (keine offenen Lernfenster, keine Konflikte) und die Ländersichten der Physik mit `scripts/generate_laender_physics_stage_views.py --check`. Widerspricht sie einer Folge oder bringt sie Ländern nur zusätzliche Vorbereitungen, bleibt sie weg, und ein Satz in der Lektion erklärt, was fehlt. Den Bindeschritt der Mathematik ruft man nach geänderten Zielen mit `--before <früherer Katalog>` auf.
3. **Lesen lassen.** Geänderte Karten stehen vor der Lesung im Stapel, weil die Fassung des Bausteins sie einschließt. `schoolBuildingBlockPacket.ts` schreibt die Lesepakete und nennt Formeln, die nur in einer der beiden Sprachen stehen. Das klären wir vor der Lesung. Der Auftrag nennt je Baustein die gelesene Fassung (`contentSha256`). Nach einer Korrektur bekommen dieselben Leser nur den Unterschied.
4. **Nachweise eintragen.** `recordBuildingBlockEvidence.ts` bindet Weg, Niveau und Abnahme an die Fassung.
5. **Abgeleitete Dateien erneuern**, siehe Tabelle. Bringt ein Paket beide Fächer mit, kommt die Mathematik zuerst, weil die Physiksichten ihre Ziele als Vorbereitung lesen.
6. **Reifestand vergleichen.** `docs/qa-ci/status/curriculum-quality-status.json` darf gegenüber `main` in keinem Fach sinken.

**Eine neue Fassung ersetzt eine Abschlussaufgabe der Mathematik.** Dann nennt `replaced-tasks.json` im Paket die alte und die neue ID. Die alte Fassung verlässt den Kurs und kommt ins Archiv des Katalogs, damit ein gespeichertes Ergebnis seinen Sinn behält.

**Ein Baustein schließt einen Ordner ab.** Seine Aufgabe bringt die Antworten anderer Bausteine zusammen und darf deshalb deren Ziele unter `requires` nennen, ohne sie zu prüfen. Unter `coveredGoalIds` stehen weiter nur die Ziele des eigenen Bausteins. `canonical_school_course.py` lehnt einen Kurs ab, in dem sich solche Voraussetzungen im Kreis drehen.

**Ein Ordner wird aufgelöst, und seine Bausteine bleiben im Kurs.** Dann kommt seine ID mit den Bausteinen und Unterordnern, die er enthielt, in `dissolved-national-folders.json` im Backend. Ein gespeicherter Lernfokus, ein Lernplan oder ein Backup, der den Ordner nennt, liest sich danach als diese Abschnitte. Verlässt ein Ordner den Kurs mit allem, was in ihm stand, gehört seine Adresse dagegen in `withdrawn-national-tasks-20261225.json`.

| Mathematik | Physik |
| --- | --- |
| `app/scripts/renewMathCourseBindings.ts --goal <Aufgabe> --write` | `scripts/physics_course_predecessor.py --write` |
| `scripts/normalize_mathematics_stage_views.py --write` | `scripts/generate_laender_physics_stage_views.py --write --jurisdiction DE` |
| `scripts/generate_curriculum_package_v13_contracts.py` und `…_v15_contracts.py` | die Pfeilangaben, danach `app/scripts/registerPhysicsCourseTasks.ts --folder <Nachweisordner>` |
| `scripts/renew_math_package_digest.sh` | bei geänderten Karten das gültige Kartenprotokoll (`voraussetzungen/physik/recall-and-atomicity/M.current.config.json`) |
| | `app/scripts/testMotionLearningFlow.ts --write` |

**In der Physik hängen an einer Änderung mehr Nachweise.** Sie stehen hier, weil eine Prüfung sie erst spät bemerkt.

- **Der frühere Katalog bleibt berechenbar.** `physics_course_predecessor.py --write` findet geänderte Aufgaben selbst. Neue Lernziele nennt man alle hinter einem `--goal`. Ändert sich ein Lernziel, das schon auf `main` steht, kommen sein früherer Text, seine früheren Voraussetzungen und sein früherer Bildtext in `app/scripts/config/physics-course-prerequisite-replay-20261217.json` (`previousTextByGoalId`, `previousRequiresByGoalId`, `previousImageTextsByGoalId`).
- **Eine ersetzte Aufgabe bleibt bei ihrem Baustein**, unter `withdrawnPracticeIds`. Steht sie in Ansichten von Ländern, bleibt sie im Katalog unverändert und verlässt nur den Kurs ohne Land.
- **Eine Abschlussaufgabe nennt, was sie aus früheren Bausteinen braucht**, unter `taskPreparationIds`. Diese Ziele werden vorbereitet, aber nicht geprüft.
- **Jede Aufgabe nennt mindestens eine Leitidee** (`coveredStrands`). Ohne sie fällt das ganze Fach auf M4.
- **Pfeile.** Jede Aufgabe und jedes Lernziel braucht eine Zeile in `directed-quantity-arrows.actual.json`. Verlangt eine neue Aufgabe Pfeile, steht sie auch in `courseArrowConsumerIds` (`scripts/physics_arrow_route_validation.ts`). Ein neues Zielbild braucht eine eigene Entscheidung über seine Pfeile.
- **Die Übungen der Wagenfahrt** (`S1.06` und `S1.07`) sind an unterschriebene Lesungen gebunden. Eine berichtigte Übung, die in der Abnahme ihres Bausteins bestätigt ist, kommt in `exercise-corrections.actual.json` neben der Lesung.
- **Der öffentliche Text zur Herkunft der Ziele** wird nach geänderten Zieltexten mit `npm --prefix app run quality:goal-source-rationales:physics-public` neu geschrieben.
- **Neue Lernziele ändern feste Zahlen** in `applyLearningUnitAssessments.mjs`, `testPhysicsQaStageTargets.ts`, `testSemanticRouteInventory.ts` und `testPhysicsGoalBookInputs.ts`.

Danach folgen für beide Fächer `reportGoalSourceRationaleCoverage.ts`, `reportGoalVisualizationRolloutStatus.ts` (Physik mit `--subject=physik`), die Zeilen des Fachs in `docs/legal/ai-transparency-inventory.json`, `generateLearningUnitQualityStatus.ts --write`, danach `generateBuildingBlockQualityStatus.ts --write` und `generateSchoolBuildingBlockStatus.ts --write`, zuletzt `generateCurriculumQualityStatus.ts`.

**Ersetzt ein Paket Bilder der Mathematik**, kommen zwei Nachweise dazu: das Weitergabeprotokoll mit `scripts/generate_curriculum_package_redistribution_review.py --generate` und, falls sich das Publikationsprofil v1.3 ändert, die Quellenprüfung mit `scripts/generate_curriculum_source_verification_review.py --publication-candidate-v13 --update`. Der komplette Paketlauf `scripts/run_curriculum_release_model_conformance.sh` zeigt, ob beide stimmen.

**Jedes neue oder geänderte Lernzielbild bringt seine englische Fassung mit** (Product Owner, 28. Dezember 2026). Wie sie entsteht, von wem sie geprüft und wie sie eingetragen wird, steht unter [English editions of the goal images](../qa-ci/goal-image-editions.md).

**Die Abnahme des Bausteins ist die unabhängige Prüfung seiner Aufgabe.** Eine neue Physikaufgabe braucht deshalb keinen eigenen Prüfordner mehr. Ohne bestätigte Abnahme weist `testPhysicsAssessmentProjection.ts` sie zurück. Derselbe Test verlangt in beiden Sprachen dieselben Formeln, auch dieselben Formelzeichen.

**Worauf die Leser achten sollen**, haben die ersten Pakete gezeigt. Aufgabe und Bewertung müssen dasselbe verlangen. Eine sonst richtige Antwort mit der typischen Fehlvorstellung darf nicht bestehen. Jeder Rechenweg der Aufgabe kommt vorher in einer Lektion oder Übung vor. Kein Teil der Aufgabe ist ein Beispiel mit anderen Zahlen.

### Nach einer Änderung an Aufgaben oder Texten

Diese Werkzeuge erneuern nur, was die geänderten Ziele betrifft. Vorher müssen die geänderten Texte unabhängig gelesen sein.

```bash
(cd app && npx tsx scripts/schoolBuildingBlockPacket.ts --out <Ordner> --lang de --block <id>)   # Lesepaket eines Bausteins
(cd app && npx tsx scripts/renewMathCourseBindings.ts --goal <id> --write)                       # Mathematik, für die Physik siehe die Tabelle oben
npm --prefix app run report:building-block-quality                   # der Bericht nennt, was je Baustein neu zu prüfen ist
python3 scripts/renew_sprint_evidence.py --file <Ansicht> --write
scripts/renew_math_package_digest.sh                                 # etwa fünf Minuten
```

### Den ganzen Kurs belegen

M8 und M9 bekommt ein Kurs als Ganzes. Jedes Fach hat drei: die Klassen der Mittelstufe, den Grundkurs und den Leistungskurs. Die Regel steht im QS-Konzept unter [M8](../concept/curriculum-quality-and-human-trial.md#sec-qa-unit-quality-m8) und [M9](../concept/curriculum-quality-and-human-trial.md#sec-qa-learning-quality-m9). Was einem Kurs noch fehlt, nennt der [Bericht](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/school-building-block-quality-status.json) unter `wholeCourses`. Die Fortschrittsanzeige zeigt dasselbe in Worten.

| Was der Kurs braucht | Wo es steht | Nachweis (`--criterion`) |
| --- | --- | --- |
| Anforderungen der Bildungsstandards mit ihren Lernzielen | `scripts/config/canonical-course-<fach>.requirements.json` | `requirements`: Vergleich mit dem Dokument |
| Ordner mit einer Frage in beiden Sprachen und einem verbindenden Schluss | `folders` in `scripts/config/canonical-course-<fach>.json` | berechnet |
| vollständige Arbeit | `papers` in derselben Datei | `paper` mit `--part <Kennung der Arbeit>` |
| lesbare Karte | [Messung](https://github.com/enpasos/skillpilot/blob/main/app/scripts/measureSchoolCourseMap.ts) und Durchsicht der Bilder | `readable` |
| der Kurs als ein Ganzes | Lesung von Anfang bis Ende | `whole` |
| Weg durch den ganzen Kurs | [Läufe im Chat und am Testbackend](../qa-ci/claude-plugin-e2e.md#building-blocks-and-the-whole-course-in-chat-m9-criterion-4) | `walk` mit `--part` und `--auto-pilot` |

Die Dateien der Nachweise liegen bei den Bausteinen unter `curricula/DE/Gymnasium/quality/building-blocks/<fach>/`. Das Register dort ist dasselbe.

**Anforderungsliste.** Eine Anforderung nennt die Lernziele, die sie tragen, oder den Grund, warum sie nicht zum Kurs gehört. `level` ist `seki`, `grundlegend` oder `erhöht`. Der Grundkurs muss alles tragen, was `grundlegend` ist, der Leistungskurs beides. Eine Erweiterung zählt dabei nicht.

```json
{ "schemaVersion": 1, "subject": "physik",
  "documents": { "ahr-2020": { "title": "Bildungsstandards im Fach Physik für die Allgemeine Hochschulreife", "url": "https://…" } },
  "requirements": [
    { "id": "ahr-felder-1", "document": "ahr-2020", "page": 18, "level": "grundlegend", "requirement": "in eigenen Worten", "goalIds": ["…"] },
    { "id": "ahr-felder-2", "document": "ahr-2020", "page": 18, "level": "erhöht", "requirement": "in eigenen Worten", "goalIds": [], "reason": "warum sie nicht zum Kurs gehört" } ] }
```

**Vollständige Arbeit.** Jeder Teil sagt, wie viele seiner Aufgaben gewählt werden. Die Aufgaben eines Teils haben gleich viele Punkte, alle stehen im Kurs, und keine braucht eine Erweiterung. Die Abituraufgaben stehen in Q4 in der Reihe `abitur`. In der Physik ist jede Aufgabe der Arbeit ein eigenes Prüfungsziel wie in Chemie und Biologie. Sie darf nur Ziele voraussetzen, die für ihren Kurs gelten: Hängt sie an einem Ziel, das allein für den Leistungskurs gilt, bietet das Backend sie im Grundkurs nicht an. Im Katalog steht sie direkt unter dem Fach und nicht in einer Gruppe mit `release.kind: offer`, denn die Aufgaben einer solchen Gruppe bietet das Backend nur an, wenn jemand sie ausdrücklich wählt. Der kostenlose Weg durch den Kurs (`claude_course_route.mjs`) zeigt beides. In der Mathematik ist eine Arbeit eine einzige Aufgabe, die alle Teile enthält. Sie setzt nur den Einstieg ins Fach voraus und nennt unter `coveredGoalIds` nichts, denn sie prüft den ganzen Kurs und schreibt kein einzelnes Ziel gut. Die Arbeit nach Klasse 10 hat in Chemie und Biologie die eigene Reihe `{"term": "10", "kind": "paper"}` in `practice` und schließt damit das Schuljahr ab. Jede ihrer Aufgaben prüft Lernziele aus mindestens zwei Bausteinen, sonst zeigt die Lernkarte sie in dem einen Baustein.

```json
"papers": [ { "id": "abitur-gk-1", "course": "gk", "title": "Abiturarbeit im Grundkurs", "titleEn": "Abitur paper for the basic course",
              "minutes": 255, "passShare": 0.45, "parts": [ { "choose": 3, "taskIds": ["…", "…", "…", "…"] } ] } ]
```

**Erweiterungen ordnen.** Stehen mehr als 16 Bausteine und Ordner auf einer Ebene, werden ihre Titel auf der Karte zu klein. Für die Erweiterungen kann die Kursdatei deshalb Abschnitte nennen, geordnet nach dem Halbjahr, auf dem sie aufbauen. Das Programm rechnet aus, in welchen Abschnitt ein Baustein gehört. Ein Ordner bleibt dabei zusammen. `advanced` steht für den Kern des Leistungskurses in diesem Halbjahr.

```json
"extensionSections": [ { "id": "physics-extensions-q1", "title": "Erweiterungen nach Q1", "titleEn": "Extensions after Q1", "after": "Q1" },
                       { "id": "physics-extensions-q1-advanced", "title": "Erweiterungen nach Q1 im Leistungskurs", "titleEn": "Extensions after advanced Q1", "after": "Q1", "advanced": true } ]
```

**Aufrufe.** Die Lesungen und die Läufe kommen zuletzt. Jede Änderung an Titeln, Fragen, Plätzen, Reihenfolge oder Voraussetzungen macht sie ungültig.

```bash
npm --prefix app run report:building-block-quality                                 # den Stand neu berechnen
python3 scripts/progress_dashboard.py --ref <Zweig>                                # ihn ansehen, Port 8770; ohne --ref zeigt es main
(cd app && npx tsx scripts/measureSchoolCourseMap.ts --subject physik --course gk --out <Ordner> --pictures)
node scripts/claude_course_route.mjs run --course physik --level gk --mode both    # ohne Modell, am Testbackend
node scripts/claude_course_walk.mjs run --course physik --part E1-E2 --level GK --mode both --model claude-sonnet-5-6
node scripts/claude_course_walk.mjs run --course physik --part exam --level GK --mode both --model claude-sonnet-5-6
(cd app && npx tsx scripts/recordBuildingBlockEvidence.ts --course <landscapeId des Fachs> --unit gk --criterion readable \
  --file <Datei> --result confirmed --reader "<wer gelesen hat>" --date <Datum>)
```

Erreicht ein Kurs M8, kommt er in `courseFloors` in `app/scripts/config/curriculum-maturity-floor-policy.json`. Von da an hält die CI jede Änderung an, durch die er M8 verliert. In die Liste `FINISHED_SCHOOL_COURSES` in `app/src/utils/publicLearningMap.ts` kommt er zugleich, dann steht er unter „Lernkarte erkunden“.

## 6. Offen

- **Länder für neue Ziele.** Der Kurs brauchte acht Ziele, die im Katalog fehlten, sieben in der Qualifikationsphase und den Luftwiderstand in Klasse 8. Aus den Bildungsstandards für den Mittleren Schulabschluss kamen in der Mathematik zehn weitere dazu, etwa zu Tabellenblättern, Zugfiguren, Simulationen und Umfragen, aus denen für die Allgemeine Hochschulreife in der Physik sieben zu Recherche, Argumentation und Bewertung und aus denen für den Mittleren Schulabschluss neun in Klasse 10: Induktion, Generator, elektromagnetisches Spektrum, Sensoren für Licht und Wärmestrahlung, Rückstrahlvermögen, Kippelemente und drei zu Quellen und Präsentation. Sie stehen im Kurs ohne Landesbezug. In die Ansichten der Länder kommen sie in einem eigenen Schritt, jeweils mit der amtlichen Fundstelle. Bis dahin sehen Lernende mit einem Land sie nicht.
- **Länder für die neuen Abschlussaufgaben.** Auch sie stehen zuerst in den Ansichten ohne Land. Dort prüft der Qualitätsstatus jede Abschlussaufgabe des Kurses. Eine Landesansicht muss eine Aufgabe erst dann vollständig tragen, wenn sie sie aufnimmt.
- **Zwei Bilder.** Zum Lernziel „Komplementarität“ (`6031bed0`, Physik) zeigt das Bild zwei Spalte übereinander und dazu senkrechte Streifen. Die Streifen müssten waagerecht liegen. Zum Lernziel `e9c401b1` (Mathematik) steht im Bild „Bedingung: $f'(x)=0$“. Das klingt, als genüge diese Bedingung für eine Extremstelle. Beide werden neu gezeichnet, danach lesen wir ihre Bausteine noch einmal.
