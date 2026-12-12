# C14 · Stromstärke vor der Leiterkraft

In sechs Kursansichten lernen Schülerinnen und Schüler die Stromstärke jetzt vor der Kraft auf einen stromdurchflossenen Leiter kennen. Die [Aufgabe zur Leiterkraft](../../math-physics-learning-flow-20261212-conductor-v1/tasks/README.md) stellt die technische Stromrichtung und die Lage des Feldes für beide Anordnungen bereit. Wer das Leiterziel bereits bearbeiten kann, darf es weiter direkt beginnen.

## Warum diese sechs Stellen?

Die Kraft auf ein gerades Leiterstück hängt vom gegebenen Strom und dem zum Strom senkrechten Feldanteil ab. Bewegte Ladungsträger können die Kraft an das Metall übertragen, auch wenn der Draht festgehalten wird. Wer den technischen Strom von der Elektronendrift unterscheidet und die Drei-Finger-Regel anwendet, kann die Richtung ohne ein mathematisches Kreuzprodukt begründen. Die Berechnung der mittleren Stromstärke aus Nettoladung und Zeitintervall ist ein eigenes Ziel `bbee4c52`. Das Trägheitsziel `5ea765ac` betrifft die Resultierende. Für `c6355a22` und die Aufgabe `d9d0fc38` ist beides als vollständige Voraussetzung zu breit.

Unter 90 Einzelsichten haben 72 das Leiterziel. Die Stromstärke ist in 68 davon reguläres Ziel und in vier weiteren eine frühere Vorbereitung. In sechs der 68 kam sie bisher erst nach der Leiterkraft. An diesen sechs Stellen steht der Einstieg auch vor der früheren quantitativen Anwendung beim Leiter- und Spulenfeld `106417ed`.

- **Bundesweite Sekundarstufe II, GK und LK.** In Q1 steht der schon vorhandene Abschnitt zur Stromstärke unmittelbar vor dem Abschnitt zum Magnetfeld. Beide Abschnitte behalten ihre Inhalte und alle expliziten Vorrangbeziehungen. Das ist eine didaktische Entscheidung in der bundesweiten Sicht. Hessen trennt im Kerncurriculum auf den Seiten 33 und 34 die Definition der Stromstärke in Q1.1 von Flussdichte und Leiterfeld in Q1.2. Das ist ein Beispiel für die Abfolge.
- **Sachsen, stufenübergreifend und Sekundarstufe II, jeweils GK und LK.** Der Lehrplan 2025 behandelt den Strom als gerichtete Ladungsbewegung bereits auf PDF-Seite 27. In Klasse 11 nennt der GK in Lernbereich 4 die Kraft am stromführenden Leiter und die effektive Länge auf PDF-Seite 49. Im LK steht die Stromstärke in Lernbereich 7 vor der Leiterkraft in Lernbereich 8 auf PDF-Seiten 60 und 61. Die Quellenbindung geschieht hier über größere Zielgruppen. Keine dieser Quellen ordnet die Stromstärke der Relativitätstheorie zu. Die bestehende Gliederung in Klasse 11 behält ihre Reihenfolge. Das Ziel rückt vor den ersten Feldbezug im Abschnitt `physics-sn-q11-topic-ab144bb3aa87`. Nur in den beiden reinen Oberstufensichten zieht die vorhandene Vorbereitung zur Ladung `dc7dd287` mit. In der stufenübergreifenden Sicht bleibt sie in Klasse 6. Die Lernprojektion ordnet die Aufgabe `28884133` dem neuen Ort der Stromstärke zu. Der ursprüngliche Aufgabeneintrag bleibt bestehen.

## Folgen für die Lernenden

Die 128 geprüften Konfigurationen enthalten 90 Einzelansichten, 36 Kombinationen von GK und LK und zwei weitere Lesarten des Validators. Die Zahl der verspäteten regulären Paare sinkt von sechs auf null. Geändert werden sechs Einzelansichten und die drei zugehörigen Kombinationen. Keine neue direkte Voraussetzung steht dadurch später als ihr Konsument. Der Vergleich prüft bei zusammengeführten Ansichten zunächst die native Reihenfolge des zusammengeführten Baums mit LK zuerst. Die endgültige Zuordnung der Aufgaben liest er aus der danach vom Validator berechneten Lernprojektion.

Zielmenge, Vorbereitungsrollen, Einheiten, Eröffnungen und ausdrückliche Vorrangbeziehungen bleiben erhalten. Die berechneten Wissenskontexte bleiben gleich. Die beiden sächsischen Abschnitte liegen bereits über der Empfehlung von acht regulären Zielen. Die Zuordnung einer weiteren regulären Leistung verschiebt ihre Größe. Die Aufgabe und die Vorbereitung erhöhen diese Zahl nicht. Die folgenden Werte betreffen Lernziele, keine Personen.

| Sachsen | Abschnitt zum Magnetfeld | Bisheriger Abschnitt |
| --- | --- | --- |
| Stufenübergreifend GK | 20 → 21 | 81 → 80 |
| Stufenübergreifend LK | 24 → 25 | 104 → 103 |
| Stufenübergreifend GK+LK | 24 → 25 | 107 → 106 |
| Sekundarstufe II GK | 31 → 32 | 94 → 93 |
| Sekundarstufe II LK | 35 → 36 | 117 → 116 |
| Sekundarstufe II GK+LK | 35 → 36 | 120 → 119 |

Die 49.213 Validatorhinweise vor und nach dem Ortswechsel enthalten jeweils null Befunde der Stufe 1. Genau zwölf bestehende Hinweise `aboveEightGoals` der Stufe 2 aktualisieren ihre Zielzahl. Größe und Benennung dieser Kapitel bleiben beim Zuschnitt der Einheiten zu prüfen.

Der [Vergleich der Lernkarten](../boards.actual.json) schließt an die [Jahrgänge 8 und 10](../../math-physics-learning-flow-20261212-representations-v1/README.md) an. In allen 350 Konfigurationen bleiben die 35.831 Teilansichten, 763 Rückpfeile und 374 Diagnosehinweise identisch. Die sechs früheren Lernorte verändern die Reihenfolge innerhalb der Kurse. Sie erzeugen keine zusätzliche fachliche Abhängigkeit. Bei den 1.336 fachübergreifenden Anforderungen der Mathematik ändern sich nur die sechs Prüfsummen der zugehörigen Physikdateien.

Im [automatisierten Chat-Test](../../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsChatIntegrationTest.java) für Sachsen, Sekundarstufe II, GK bleiben beide Ziele bei erfüllten Voraussetzungen verfügbar. Geprüft sind der Start, eine Pause, der Wiedereinstieg und das zweite Ziel mit AutoPilot an und aus. Die [Prüfung der gespeicherten Aufgabenfassungen](../../math-physics-learning-flow-20261212-conductor-v1/tasks/README.md) umfasst auch das Wiederherstellen eines früheren Erfolgs. Wie sich ein alter Fokus oder ein bereits begonnener Plan über alle betroffenen Kurse hinweg verhält, bleibt separat zu prüfen.

## Wiederholen

Im Stamm der Arbeitskopie mit den installierten App-Abhängigkeiten prüfen die folgenden Befehle die Erzeugung und die Rückrechnung der Vorversion. Der Vergleich [check.mts](check.mts) wertet [die sechs Ausgangsdateien](reference-place-successor.actual.json) anhand ihrer SHA-256-Werte und der reversiblen Zeilenänderungen aus. Der Abgleich mit dem [festgehaltenen Ergebnis](configurations.actual.json) prüft auch die zwölf geänderten Zahlen.

```bash
set -euo pipefail
proof=curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-current-force-v1/c14
python3 -B scripts/generate_laender_physics_stage_views.py --check --jurisdiction SN
python3 -B scripts/generate_laender_physics_stage_views.py --check --jurisdiction DE
python3 -B -m unittest discover -s scripts -p test_generate_laender_physics_stage_views.py
app/node_modules/.bin/tsx "$proof/check.mts" | diff -u "$proof/configurations.actual.json" -
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1/compare-boards.mts --conductor
```

Mit vollständigen Eingaben bestanden lokal alle 50 Tests der Physiksichten und alle 54 Tests der Mathematiksichten. Die technische Prüfung ersetzt keine Erprobung mit Lernenden.
