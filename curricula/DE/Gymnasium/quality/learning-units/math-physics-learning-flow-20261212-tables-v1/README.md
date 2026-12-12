# Tabellen vor der Anwendung einüben

Wer die Anmeldungen für Robotik, Theater und Musik in einer Tabelle mit aussagekräftigen Köpfen festhält, braucht dafür keine negativen Zahlen. Beim zweiten Beispiel kommt es auf die Werte an. Die Temperatur lag zu Beginn bei −1,5 °C und nach einer halben Stunde bei 0,5 °C. Wer die Messreihe ordnen und erklären soll, muss auch mit vorzeichenbehafteten Dezimalzahlen umgehen können.

Die [fachliche Entscheidung zu Jahrgang 5 und 6](../../goal-evidence/2026-11-15/k2-table-task-boundary-current-v2/README.md) bleibt bestehen. Das Tabellenziel `f39c49c7` aus Jahrgang 5 setzt nur die Orientierung voraus. Die Aufgabe `54ce7136` aus Jahrgang 6 verlangt sowohl die Tabellenkompetenz als auch rationale Zahlen an der Zahlengeraden (`f6b13b8e`). Als Leistungsnachweis deckt die Aufgabe ausschließlich die Tabellenkompetenz ab. Der Wegfall der Zahlengeraden würde die Vorbereitung der Messaufgabe verkürzen. Eine Pflicht zur Zahlengeraden schon für einfache Tabellen würde den früheren Jahrgangsfehler wiederholen.

Die Abgrenzung lässt sich am gesicherten Vorwissen W(g) prüfen. Die Orientierung zählt dabei nicht als fachliches Wissen. Für das Erstellen einer einfachen Tabelle ist die Menge leer. Für die spätere Aufgabe enthält sie fünf Ziele (`9ef6c4fa`, `cf474eab`, `d07ef7b1`, `f39c49c7` und `f6b13b8e`). Die Verschiebung lässt diese Mengen und die bewertete Leistung unverändert.

## Wo der Lernort fehlte

In 22 Mathematiksichten standen die Tabellenvorbereitung und die Aufgabe gemeinsam unter „Prüfungen Jahrgangsstufe 6“. Die [Platzierung im Lernbaum](../../../../../../app/src/utils/taskUnitPlacement.ts) ordnet die Aufgabe dem einzigen hier regulären fachlichen Ziel zu, der Zahlengeraden. Die Vorbereitung blieb dadurch im späteren Prüfungsabschnitt zurück.

Die Ansichten führen die vorhandene Vorbereitung jetzt unmittelbar vor dem Eintrag für die Zahlengerade oder vor dem Teilbaum, der sie enthält. Die Vorbereitung behält ihre Rolle `prerequisiteOnly`. Die Entscheidung betrifft GK und LK der stufenübergreifenden Ansichten von BW, HH, NW, RP, SH, SL, ST und TH sowie die Sekundarstufe I von BW, HH, NW, SL, ST und TH. Bei einer aus dem GK abgeleiteten Ansicht kann der Teilbaum in Unterabschnitte zerfallen. Deshalb ermittelt die Ableitung den Ort in jeder fertigen Ansicht erneut.

Ein amtliches Beispiel gibt der Bildungsplan Baden-Württemberg, Gymnasium Mathematik, Klassen 5/6, Seiten 22–23. Abschnitt 3.1.4 (4) behandelt Darstellungswechsel mit Tabellen, Abschnitt 3.1.5 (1) auch Häufigkeitstabellen. Die [Quellenzuordnung](../../../mapping/DE-BW/lower-secondary/bw_math_lower_secondary_source_extraction_to_canonical_math.review.json) zu `bw-math-seki-bp2016-3-1-4-04-a0ab6d72` bleibt partiell. Die Platzierung im Kurs ist eine redaktionelle Entscheidung für die betroffenen Sichten. Sie begründet keine neue amtliche Jahrgangsvorgabe.

## Wirkung in der Lernkarte

Im [Vergleich](boards.actual.json) bleiben 350 Kurskombinationen mit 35.825 Teilansichten erhalten. Die Zahl der rückwärts gerichteten Pfeile sinkt von 881 auf 821. Die 374 weiteren Hinweise bleiben gleich. Die 60 entfallenen Anzeigen stammen alle von derselben Voraussetzung `f39c49c7` für `54ce7136`. 22 entfallen in Mathematik allein und 38 in kombinierten Lernkarten mit Physik. Das sind 22 geänderte Sichten in acht Ländern. Hessen bleibt bei 26 Anzeigen.

Der Vergleich prüft jede Kombination gegen ihren Vorgänger. Er lässt nur die genannte Änderung zu. Die übrigen Pfeile, Teilansichten und Hinweise müssen übereinstimmen. Insbesondere zählt ein Pfeil, hinter dem mehrere Zielpaare stehen, nur einmal je Anzeige.

## Was im Chat ankommt

Vier [Chat-Tests](../math-physics-learning-flow-20261212-phase1-v1/README.md#was-im-backend-geprüft-wurde) prüfen Baden-Württemberg und Thüringen in der Sekundarstufe I mit gespeichertem GK und AutoPilot an und aus. Das übrige Vorwissen ist vorgegeben. Die Tabelle ist eine Vorbereitung, die Aufgabe ein reguläres Ziel. Zunächst ist nur die Tabelle von beiden verfügbar. Nach einer Pause übernimmt die nächste Sitzung das aktive Ziel und die bisherigen Ergebnisse unverändert. Erst nach dem simulierten Erfolg bei der Tabelle lässt sich die Aufgabe im Chat mit ihrem Aufgabentext starten. Für die Aufgabe ist damit noch kein Erfolg gespeichert.

## Nachprüfung

Mit den Git-Ständen `51229f13c9` und `ba6b91cc13` im lokalen Repository und installierten App-Abhängigkeiten vom Projektstamm aus ausführen. Die Mathematiksichten sind in beiden Ständen gleich. Die zweite Fassung enthält zusätzlich die geänderte Physikprüfung zu Zeitschritten.

```sh
python3 -B curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-tables-v1/check.py
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1/compare-boards.mts --tables
python3 -B scripts/normalize_mathematics_stage_views.py --from-authority --check
npm --prefix app run check:math-duration-composition-views
```

Der [Vergleich](check.py) erzeugt aus den bisherigen 100 Mathematiksichten die erwarteten 22 Verschiebungen und vergleicht alle übrigen Bytes einschließlich des gesamten Mathematikkatalogs. Die Rechenwege, Prüfungsinhalte, Sprachfassungen und Voraussetzungen bleiben erhalten. Die technische Prüfung liefert keine Aussage über die Lernwirkung.
