# Paket MA: fachliche Voraussetzungen der 27 hessischen Abituraufgaben in Mathematik

Stand: 7. Dezember 2026, Korrekturfassung nach dem unabhängigen Review, ergänzt um Regel R7. Basis: `bd601fde4d` (Paket MS). Zweig
`feat/mathe-he-abitur-voraussetzungen`.

Die 27 hessischen Abitur-Prüfungsvorschläge im Mathematikkatalog (13 Grundkurs, 14 Leistungskurs, Cluster
`9ad83149` und `464a6024`) verlangten vor MA nur die Fach-Eröffnung `71cec9fb` („Warum Mathematik?“). Sie prüften
für die Einheitenregel nichts und standen außerhalb jeder Einheit.

Die erste Fassung von MA (`2cd7a09127` bis `5ada57f464`) gab ihnen 56 fachliche Kanten und 82 Anrechnungen. Das
unabhängige Review hielt sie für nicht mergefähig. Der Kern: Das Backend liest `examData.coveredGoalIds` nicht. Ein
Bestehen erlässt die ganze Voraussetzungshülle der Aufgabe (`CompletionApplicationService`, `CompletionEvaluator`,
`LearnerService.ownDemand`). Eine Kante auf ein gebündeltes Ziel, das die Aufgabe nur zum Teil prüft, nahm damit auch
die ungeprüften Teile aus der Lernpflicht.

Diese Fassung setzt deshalb die Regeln R1 bis R7 um. Eine Aufgabe verlangt nur noch Ziele, die sie vollständig
prüft, und nur dann, wenn sie dadurch nicht vor Inhalt landet, den sie braucht. Grundlage von R1 bis R6 ist die nur
lesend erstellte Zuordnung von Codex nach diesen Regeln (`tmp/ma-handover/codex/antwort-abitur-2.md`, außerhalb des
Repositorys). Ich habe jede Zeile gegen Aufgabentext, Musterlösung und Bewertungsschritte geprüft und übernehme sie
ohne Abweichung. R7 hat der Koordinator nach der Analyse der frühen Plätze entschieden
(`tmp/ma-handover/analyse-fruehe-plaetze.md`, außerhalb des Repositorys).

Die Kanten sind fachliche Zuordnungen, keine Quellbehauptung. Aufgabentexte, Musterlösungen und die Aufgabenbank
(`curricula/DE/Gymnasium/input/HE/abi/Mathe/task_bank.json`, ihre `goalRefs` bleiben leer) sind unverändert.

## Regeln R1 bis R7

- **R1 Vollständig geprüft.** Eine Aufgabe verlangt direkt nur atomare Ziele, die sie vollständig prüft.
  - Vollständig heißt: Jede Teilkompetenz, die die Zielbeschreibung nennt, verlangt mindestens ein Bewertungsschritt.
    Eine Methode der Musterlösung zählt nur, wenn ein Bewertungsschritt sie verlangt.
  - Prüft die Aufgabe ein gebündeltes Ziel nur zum Teil, verlangt sie stattdessen das engste Ziel aus dessen
    Voraussetzungskette, das sie vollständig prüft.
  - Gibt es keines, entfällt die Kante.
- **R2 Gewicht.** Die Bestehensgrenze bleibt außer Betracht. Dass ein Bestehen die ganze Voraussetzungshülle erlässt,
  ist das angenommene Modell für alle Prüfungen.
- **R3 Hülle.** Was über die Voraussetzungen eines verlangten Ziels erreicht wird, gilt als mitgeprüft. R1 gilt nur für
  die direkten Kanten.
- **R4 Form.** Die Kanten sind azyklisch, je Aufgabe transitiv minimal und kurszulässig.
  - Eine Grundkursaufgabe verlangt nur Ziele mit GK-Tag, und deren Hülle enthält kein reines LK-Ziel.
  - Die Kursregel (`app/src/utils/courseTaskScope.ts`, `CourseTaskScope` im Backend) blendet keine der 13
    GK-Aufgaben aus.
- **R5 Leere Liste.** Bleibt keine Kante, behält die Aufgabe nur die Eröffnung `71cec9fb`. Sie prüft ausdrücklich
  nichts und hat `coveredGoalIds: []`.
- **R6 Anrechnung für Lehrkräfte.** `coveredGoalIds` sind die direkten Kanten und die Ziele ihrer Hülle, die die
  Aufgabe ausdrücklich und vollständig prüft. Das Feld dient nur der Kursplanung der Lehrkräfte
  (`app/src/utils/coursePlanTopicSelection.ts`). Zur Laufzeit zählt die Hülle aus `requires`.
- **R7 Kein Platz vor benötigtem Inhalt.** Eine Aufgabe bekommt ihre Kanten nach R1 nur, wenn sie dadurch nach der
  Einheitenregel der Aufgaben nicht vor Inhalt landet, den sie braucht. Benötigt sind die voll oder teilweise
  geprüften Ziele und was die Musterlösung benutzt.
  - Sonst bleibt sie auf dem Stand von R5: nur `71cec9fb`, `coveredGoalIds: []`. Sie bleibt dann nach Regel 3 der
    Einheitenregel in „Prüfungsvorschläge“.
  - R7 gilt für alle sechs betroffenen Aufgaben gleich, ohne Ausnahme: GK A1, GK B2, LK A1, LK A3, LK A5 und LK C1.
    Gemessen sind die Plätze in den acht hessischen Ansichten; das Urteil ist in allen vier Ansichten eines Kurses
    gleich.

### Warum Befund 3 nicht umgesetzt ist

Das Review bemängelte, dass die Bestehensgrenzen die Anrechnung nicht sichern. Beispiel: GK A8 ist mit der
Geradengleichung (3 von 5 BE) bestanden, ohne die Punktprobe.

Nach R2 bleibt das so. Wer mit 60 Prozent besteht, dem erlässt das Bestehen die Voraussetzungshülle. Das ist das
angenommene Modell für alle Prüfungen des Katalogs, nicht eine Eigenheit dieser 27 Aufgaben. Eine höhere
Bestehensgrenze oder geänderte offizielle Aufgaben kämen nicht in Frage. Die Antwort auf Befund 3 ist deshalb die
engere Kantenwahl nach R1, nicht eine andere Grenze.

Dasselbe gilt für frühere Bestehensnachweise: Wer eine der 12 Aufgaben mit Kanten schon bestanden hat, dem erlässt
das Bestehen jetzt deren Hülle. Es wird keine Mastery geschrieben, der Abschluss ist abgeleitet.


## Änderung im Katalog

- 12 Aufgaben verlangen statt `71cec9fb` zusammen 18 fachliche Kanten. Mathematik hat damit 1.618
  `requires`-Kanten (vor MA 1.612, in der ersten Fassung 1.641, vor R7 1.622).
- Fünfzehn Aufgaben behalten nur `71cec9fb`: neun nach R5, sechs nach R7.
- Alle 27 Aufgaben haben jetzt das Feld `examData.coveredGoalIds`, die fünfzehn ohne Kante mit `[]`. Die zwölf
  übrigen haben zusammen 30 Anrechnungen (vor R7 45, erste Fassung 82). Vor MA war das Feld bei keiner der 27
  Aufgaben gesetzt.
- Sonst ändert sich im Katalog nichts: kein Ziel, kein Text, keine Geltung, keine Kante außerhalb der 27 Aufgaben.
- `validate:graph` und `check:transitive-minimality` sind grün.
- Die Änderung je Aufgabe gegenüber `bd601fde4d` steht in `mathematik-katalogaenderung.actual.json`. Der Generator
  der Mathematik-Stufenansichten spielt sie für seine geprüften Vorgängerentscheidungen zurück
  (`app/scripts/generateMathDurationCompositionViews.ts`, wie bei H2 bis H6).
- `app/scripts/testTaskUnitPlacement.ts` bindet `requires` und `coveredGoalIds` aller 27 Aufgaben ausdrücklich
  (Abschnitt 4c, Befund 9). Eine falsche zusätzliche Kante oder Anrechnung lässt den Test scheitern.

## Die 27 Aufgaben

„Platz in Hessen“ ist der Platz nach der Einheitenregel der Aufgaben im Baum der Lernenden
(`app/src/utils/taskUnitPlacement.ts`, `TaskUnitPlacement` im Backend), gemessen an `de-he-gym-sekii-math-gk` und
`de-he-gym-sekii-math-lk`. „schließt ab“ heißt: Die Aufgabe bleibt in „Prüfungsvorschläge“ unter „Abiturprüfung“ und
schließt die Oberstufe ab, weil ihre geprüften Ziele in mehreren Halbjahren liegen.

| Aufgabe | ID | `requires` in `5ada57f464` | `requires` jetzt | `coveredGoalIds` jetzt | Platz in Hessen (Sek II) |
|---|---|---|---|---|---|
| GK A1 | `65cc2ab6` | `e9ad45b9`, `e9c401b1`, `350fc8b1` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (R7) |
| GK A2 | `629b1ce0` | `350fc8b1`, `7c0dee9b`, `e9c401b1`, `70f37fda` | `e9c401b1`, `70f37fda` | `e9c401b1`, `70f37fda`, `623cd47f`, `c65ecabf` | schließt ab „Sekundarstufe II“ |
| GK A3 | `f85d225d` | `d81bc960`, `0408ac7f` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (prüft kein Ziel vollständig) |
| GK A4 | `0c3cd465` | `06de364f` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (prüft kein Ziel vollständig) |
| GK A5 | `fcb905ce` | `2a1158e5`, `71d1fd4d` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (prüft kein Ziel vollständig) |
| GK A6 | `87ce54e8` | `350fc8b1` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (prüft kein Ziel vollständig) |
| GK A7 | `341630b3` | `9460c3ff` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (prüft kein Ziel vollständig) |
| GK A8 | `5c56c1ee` | `7aa1abee` | `7aa1abee` | `7aa1abee` | wandert nach „Geraden in Parameterform“ (Q2.3) |
| GK A9 | `64a8a44d` | `6053aeda` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (prüft kein Ziel vollständig) |
| GK B1 | `53de0639` | `886caebc`, `1511b39a`, `fec30a5a`, `848af536` | `886caebc`, `1511b39a` | `886caebc`, `1511b39a`, `c65ecabf` | schließt ab „Sekundarstufe II“ |
| GK B2 | `377e1f12` | `1511b39a`, `23c8b5f9`, `c1c80b80` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (R7) |
| GK C1 | `3449ecb6` | `ef1524f1`, `bd3576b8` | `ef1524f1`, `bd3576b8` | `ef1524f1`, `bd3576b8`, `3def350a`, `ea4bd128` | wandert nach „Q2: Analytische Geometrie, Lineare Algebra und Vertiefung der Analysis“ |
| GK D1 | `c2f6b981` | `2a1158e5`, `3e974075`, `9de07e13` | `9de07e13` | `9de07e13`, `e495fa38` | wandert nach „Bernoulli-Ketten und Binomialwahrscheinlichkeiten“ (Q3.2) |
| LK A1 | `57c6506d` | `49f9059a`, `350fc8b1`, `0272c501` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (R7) |
| LK A2 | `3a2d5b64` | `12f4b957` | `12f4b957` | `12f4b957`, `c65ecabf` | wandert nach „Q1.4 Integrationsmethoden“ |
| LK A3 | `083079c3` | `03357e70` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (R7) |
| LK A4 | `4eaf7b88` | `3def350a`, `57b11e9a` | `3def350a` | `3def350a` | wandert nach „Gerade und Ebene: Lage, Schnittpunkt und Winkel“ (Q2.3) |
| LK A5 | `81798ff9` | `23589682` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (R7) |
| LK A6 | `8c12d84a` | `c2831918` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (prüft kein Ziel vollständig) |
| LK A7 | `fb48b8f8` | `649b673c` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (prüft kein Ziel vollständig) |
| LK A8 | `4a906a0c` | `72dfc164` | `72dfc164` | `72dfc164` | wandert nach „Vertiefungen zur Vektorrechnung“ (Q2.3) |
| LK A9 | `4e0291cf` | `edaf0bb4` | `edaf0bb4` | `edaf0bb4` | wandert nach „Lage zweier Ebenen und Scharen (LK)“ (Q2.3) |
| LK A10 | `0c36723f` | `837b015a` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (prüft kein Ziel vollständig) |
| LK B1 | `68a262fc` | `164921f6`, `1511b39a`, `6aed5be9`, `e9114fc2` | `164921f6`, `e9114fc2` | `164921f6`, `e9114fc2`, `c65ecabf`, `e7350739`, `e9ad45b9` | schließt ab „Sekundarstufe II“ |
| LK B2 | `5d3fd2c4` | `49f9059a`, `6ca8ad6b`, `b3604df4`, `f4935b24`, `647888d2` | `49f9059a`, `6ca8ad6b`, `647888d2` | `49f9059a`, `6ca8ad6b`, `647888d2`, `7feaaebd`, `993a14e8` | schließt ab „Sekundarstufe II“ |
| LK C1 | `000b2764` | `5e893892`, `8d893e63`, `3d4d510c` | `71cec9fb` | `[]` | bleibt in „Prüfungsvorschläge“ (R7) |
| LK D1 | `6eb917e6` | `2a1158e5`, `3e974075`, `9de07e13` | `9de07e13` | `9de07e13` | wandert nach „Bernoulli-Ketten und Binomialwahrscheinlichkeiten“ (Q3.2) |

Ziele der Tabelle:

- `0272c501` Aus Term einen Graphen erstellen
- `03357e70` Tests vergleichen und bewerten (LK)
- `0408ac7f` Laplace-Wahrscheinlichkeiten mit Zurücklegen (Binomialmodell)
- `06de364f` Koordinatenformen von Ebenen zur Orientierung im Raum nutzen
- `0de1e45c` Matrixpotenzen für langfristige Übergangsprozesse nutzen (LK)
- `10a33d93` Zustände in Markov-Ketten vorwärts berechnen und deuten
- `12f4b957` Substitutionsmethode anwenden (LK)
- `1511b39a` Einfache Extremwertprobleme lösen
- `164921f6` Kettenlinien als Funktionsmodelle untersuchen (LK)
- `23589682` Transformierte Exponential- und trigonometrische Funktionen integrieren
- `23c8b5f9` Gesamtbestände und Gesamteffekte aus Änderungsraten oder Randfunktionen ermitteln
- `2a1158e5` Ereignisse darstellen und Baumdiagramme nutzen
- `350fc8b1` Monotonie und Extremstellen mit der ersten Ableitung untersuchen
- `3d4d510c` Rückwärtsrechnen in Markov-Ketten auf Zulässigkeit und Eindeutigkeit prüfen
- `3def350a` Schnittpunkt von Gerade und Ebene berechnen
- `3e974075` Datenaussagen mit bedingten Wahrscheinlichkeiten kritisch prüfen
- `49f9059a` Exponential- und Potenzfunktionen asymptotisch vergleichen
- `4b58b855` Fehler 1. und 2. Art deuten
- `57b11e9a` Schnittwinkel über Richtungs- und Normalenvektoren bestimmen
- `5e893892` Übergangsprozesse mit Zustands- und Übergangsgraphen beschreiben
- `6053aeda` Erwartungswert, Varianz und Standardabweichung einfacher diskreter Zufallsgrößen bestimmen
- `61686d85` Einfache gebrochen rationale Funktionen untersuchen
- `623cd47f` Ganzrationale Funktionen ableiten
- `628928a6` Eigenschaften der natürlichen Exponentialfunktion begründen
- `647888d2` Integrationsgrenzen und Parameter bestimmen
- `649b673c` Intervalladditivität und Linearität von Integralen nutzen
- `6517427b` Einfache gebrochen rationale und Wurzelfunktionen ableiten
- `6aed5be9` Sekanten-, Tangenten- und Normalensteigungen mit Steigungswinkeln bestimmen
- `6ca8ad6b` Parameter zur Modellierung von Sachsituationen bestimmen
- `6f09c97e` Matrix-Vektor-Produkte berechnen
- `70f37fda` Ergebnis im Kontext deuten
- `71cec9fb` Warum Mathematik? – Denken, Muster & Zukunft
- `71d1fd4d` Ereignisse als Mengen verknüpfen
- `72dfc164` Linearkombinationen von Vektoren bilden und deuten
- `7aa1abee` Punktprobe bei Geraden und Strecken in Parameterform durchführen
- `7c0dee9b` Sekanten-, Tangenten- und Normalensteigungen bestimmen
- `7feaaebd` Extremstellen parameterabhängig untersuchen
- `837b015a` Wahrscheinlichkeiten in Bernoulli-Ketten berechnen
- `848af536` Exponentielle, begrenzte und logistische Wachstumsmodelle vergleichen
- `886caebc` Asymptotisches Verhalten von Wachstumsmodellen im Kontext deuten
- `8d893e63` Stabile Zustände mithilfe von Fixvektoren bestimmen
- `9460c3ff` Skalarprodukt als Orthogonalitätskriterium nutzen
- `993a14e8` Parameter in Funktionenscharen deuten
- `9de07e13` Inverse Fragestellungen zu Binomialverteilungen lösen
- `a9ed219d` Einfache Integrale berechnen
- `ae20183e` Mittlere Änderungsrate berechnen und deuten
- `ae5010cc` Kettenregel beim Ableiten anwenden (LK)
- `b3604df4` Krümmung und Wendestellen mit der zweiten Ableitung untersuchen
- `bd3576b8` Sachprobleme mit Geraden und Ebenen modellieren
- `c1c80b80` Mittelwerte von Funktionen mit Integralen bestimmen und deuten
- `c2831918` Bedingte und gemeinsame Wahrscheinlichkeiten im Kontext unterscheiden
- `c65ecabf` Funktionswerte berechnen
- `d0a9e407` Produkt- und Kettenregel bei Exponentialverknüpfungen anwenden
- `d1910e24` Argumentationsmuster von Hypothesentests erläutern
- `d81bc960` Binomialkoeffizienten kombinatorisch deuten und in einfachen Fällen berechnen
- `e4656e83` Übergangsprozesse und Grenzverhalten mit Matrizen untersuchen (LK)
- `e495fa38` Bernoulli-Experimente und -Ketten identifizieren und parametrisieren
- `e7350739` Parameteruntersuchungen mit Exponentialfunktionen (LK)
- `e9114fc2` Flächen mit Integralen berechnen
- `e9ad45b9` Verknüpfungen von Exponential- und ganzrationalen Funktionen untersuchen
- `e9c401b1` Polynomgleichungen in Funktionsuntersuchungen lösen
- `ea4bd128` Ebenengleichung aus geometrischen Bedingungen bestimmen
- `edaf0bb4` Geradenscharen untersuchen (LK)
- `ef1524f1` Eigenschaften geometrischer Figuren begründen
- `f4935b24` Uneigentliche Integrale berechnen (LK)
- `fec30a5a` Exponentialfunktionen für Wachstums- und Zerfallsvorgänge nutzen


Im Grundkurs wandern drei Aufgaben (A8, C1, D1) in die Einheit dessen, was sie prüfen, A2 und B1 schließen die
Oberstufe ab, und acht bleiben ohne geprüftes Ziel in „Prüfungsvorschläge“. Im Leistungskurs wandern fünf (A2, A4, A8,
A9, D1), B1 und B2 schließen ab, sieben bleiben. Vor R7 waren es im Grundkurs fünf, zwei und sechs, im Leistungskurs
neun, zwei und drei; die frühere Fassung dieses README nannte im Leistungskurs fälschlich elf wandernde Aufgaben.
„Prüfungsvorschläge“ wird in keinem Kurs leer. `app/scripts/testTaskUnitPlacement.ts` (Abschnitt 4b) hält
die Grundkursplätze fest.

### Prüfung der Zeilen

Ich habe jede Zeile gegen Aufgabentext, Musterlösung und Bewertungsschritte gelesen. Dazu habe ich für jede Aufgabe
die Ziele verglichen, die die erste Fassung in ihrer Hülle hatte und diese Fassung nicht mehr hat. Keines davon prüft
die Aufgabe nach R1 vollständig. Typische Gründe:

- Die Zielbeschreibung nennt eine Deutung, Darstellung oder Prüfung, die kein Bewertungsschritt verlangt
  (zum Beispiel `2a1158e5` „Baumdiagramme darstellen“ bei GK A3 und A5, `31be24f0` „durch Ableiten prüfen“ bei GK B2,
  `c3c057a3` „fachlich einordnen“ bei LK A5).
- Das Ziel bündelt zwei Fälle, die Aufgabe prüft einen (`350fc8b1` Monotonie und Extrema, `649b673c`
  Intervalladditivität und Linearität, `6aed5be9` Tangenten- und Normalensteigung).

Alle neuen Hüllen sind Teilmengen der Hüllen der ersten Fassung. Gegenüber `5ada57f464` deckt also keine Aufgabe ein
Ziel neu ab.

Eine Beobachtung ohne Änderung: GK A8 prüft im ersten Bewertungsschritt (3 BE) vollständig `effe43eb` („Geraden im
Raum parametrisch darstellen“). Dieses Ziel liegt nicht in der Voraussetzungskette von `7aa1abee` und war auch in der
ersten Fassung nicht in der Hülle von GK A8. R1 erlaubt die Kante, verlangt sie aber nicht. Ich übernehme die Tabelle
ohne sie, damit die Korrektur nur verengt. Ob solche zusätzlichen vollständig geprüften Ziele Kanten bekommen sollen,
ist eine Frage für Phase 3.

### Neun Aufgaben ohne vollständig geprüftes Ziel

GK A3 `f85d225d`, GK A4 `0c3cd465`, GK A5 `fcb905ce`, GK A6 `87ce54e8`, GK A7 `341630b3`, GK A9 `64a8a44d`,
LK A6 `8c12d84a`, LK A7 `fb48b8f8` und LK A10 `0c36723f` prüfen kein Ziel des Katalogs vollständig. Die Gründe stehen
je Aufgabe in der Zuordnung von Codex. Kurz:

- GK A3: Faktor 3 und Pfadprodukt, aber keine Deutung des Binomialkoeffizienten und keine Baumdarstellung.
- GK A4: Spurpunkte und Skizze, aber keine Normalenrichtung und keine Punktprobe. Die Wartezeit auf `ce491ec0`
  entfällt.
- GK A5: Pfadprodukte und Gegenwahrscheinlichkeit, aber kein Baum und keine Mengenregeln.
- GK A6: nur der Schluss von $f'$ auf $f$, nicht die Gegenrichtung und keine Monotonieintervalle.
- GK A7: Der rechte Winkel lässt sich auch mit dem Satz des Pythagoras bestimmen. Das Skalarprodukt ist kein
  verlangter Bewertungsschritt.
- GK A9: Der faire Einsatz folgt aus dem Erwartungswert. Varianz, Standardabweichung und das Einführen einer
  Zufallsgröße verlangt die Aufgabe nicht.
- LK A6: Quotient und Deutung, aber keine Unterscheidung der beiden Bedingungsrichtungen und keine Darstellung.
- LK A7: Symmetrie und Linearität, aber keine Intervallzerlegung.
- LK A10: Ansatz $1-0{,}75^n>0{,}99$, Modell und Kettenlänge sind vorgegeben.

Feinere Ziele, die diese Aufgaben vollständig prüfen könnten, gehören in Phase 3. Bis dahin bleiben die neun
Aufgaben in „Prüfungsvorschläge“, und ihr Bestehen erlässt kein Fachziel.

**GK A9 tatsächlich:** Das Feld `coveredGoalIds` ist eine leere Liste `[]`, wie bei den anderen acht Aufgaben ohne
Kante. Die erste Fassung dieses README sagte fälschlich, das Feld fehle (Befund 10). Weil GK A9 jetzt nur die
Eröffnung verlangt, erlässt ein Bestehen auch nicht mehr Varianz und Standardabweichung (Befund 4).

### Sechs Aufgaben nach R7

Diese Aufgaben prüfen Ziele vollständig, landeten mit diesen Kanten aber vor Inhalt, den sie brauchen. Nach R7
verlangen sie nur `71cec9fb` und haben `coveredGoalIds: []`. Zurückgehalten sind die vollständig geprüften Ziele der
Kanten und die Anrechnungen aus deren Hülle:

| Aufgabe | zurückgehaltene Kanten | zurückgehaltene weitere Anrechnungen | Platz mit diesen Kanten | Grund: benötigter späterer Inhalt |
|---|---|---|---|---|
| GK A1 `65cc2ab6` | `e9c401b1` | – | E.3 › „Funktionsuntersuchung ganzrationaler Funktionen“ | Die Aufgabe untersucht eine Verknüpfung mit $e^x$: e-Funktion `628928a6` und Produktregel `d0a9e407` in E.4, `e9ad45b9` in Q1.3 |
| GK B2 `377e1f12` | `1511b39a`, `623cd47f` | `c65ecabf`, `ae20183e` | Ende der Einführungsphase | Teil 3 braucht das bestimmte Integral: `a9ed219d` (Q1.1), `c1c80b80` (Q1.2), `23c8b5f9` (Q1.3) |
| LK A1 `57c6506d` | `49f9059a`, `0272c501` | `c65ecabf` | Ende der Einführungsphase | Pol bei 0 und Ableitung eines Quotienten: `61686d85` und `6517427b` (Q2.1) |
| LK A3 `083079c3` | `d1910e24` | – | Q3.3 › „Hypothesen und Entscheidungsregel“ | Fehler erster und zweiter Art `4b58b855` im nächsten Kind von Q3.3 |
| LK A5 `81798ff9` | `c65ecabf` | – | E.1 › „Funktionsbegriff, Definitions- und Wertemenge“ | Ableitung und Stammfunktion von $e^{2x-1}$: `d0a9e407` (E.4), Kettenregel `ae5010cc`, `23589682` (Q1.1) |
| LK C1 `000b2764` | `5e893892`, `8d893e63`, `3d4d510c` | `10a33d93`, `6f09c97e` | Q2.4 › „Übergangsprozesse und Markov-Ketten“ | Grenzverhalten mit Matrizen `e4656e83` und das spätere Kind „Matrixpotenzen und Grenzverhalten (LK)“ `0de1e45c` in Q2.4 |

Zusammen sind das 10 Kanten und 15 Anrechnungen. Ein Bestehen dieser Aufgaben erlässt jetzt nur noch die Eröffnung;
vorher erließ es GK A1 67, GK B2 40, LK A1 40, LK A3 4, LK A5 30 und LK C1 8 atomare Ziele.

LK A3 und LK C1 kämen mit einer Kante auf `4b58b855` bzw. `e4656e83` an den richtigen Platz, ein Kind später. Diese
Ziele prüfen sie aber nur zum Teil, und R1 lässt solche Kanten nicht zu.

### Eigene Bestehenspflicht im Grundkurs

Gemessen in `de-he-gym-sekii-math-gk` und `de-he-gym-sekii-math-lk` mit Kursregel: reguläre gewöhnliche Ziele, die
keine Aufgabe des Kurses über ihre Voraussetzungshülle abdeckt. Decks sind nicht gezählt; Codex hat sie
mitgezählt und kommt auf dieselben Zahlen.

| Kurs | reguläre gewöhnliche Ziele | eigene Pflicht vor MA | erste Fassung | vor R7 | jetzt |
|---|---:|---:|---:|---:|---:|
| Grundkurs | 409 | 164 | 145 | 153 | 153 |
| Leistungskurs | 519 | 0 | 0 | 0 | 0 |

R7 ändert daran nichts: Kein Ziel erhält eine eigene Bestehenspflicht zurück, weil andere Aufgaben die Ziele der sechs
Aufgaben über ihre Hülle abdecken.

Gegenüber der ersten Fassung erhalten acht Grundkursziele ihre eigene Pflicht zurück: `2713980f`, `6053aeda`,
`71d1fd4d`, `848af536`, `a9ed219d`, `d711bc18`, `d81bc960` und `e9ad45b9`. Kein Ziel verliert sie neu.

Gegenüber dem Stand vor MA verlieren elf Grundkursziele ihre eigene Bestehenspflicht. Ein Bestehen der genannten
Aufgabe erlässt sie nach R2 und R3:

| Aufgabe | Ziele |
|---|---|
| GK A8 `5c56c1ee` | `7aa1abee` Punktprobe bei Geraden und Strecken in Parameterform durchführen · `525b1da9` Geraden und Strecken im Raum in Parameterform darstellen und Parameter deuten · `27cfa1b3` Lineare Gleichungssysteme in der Analytischen Geometrie systematisch lösen |
| GK B1 `53de0639` | `886caebc` Asymptotisches Verhalten von Wachstumsmodellen im Kontext deuten · `4ae9e316` Begrenzte Wachstums- und Zerfallsprozesse aus Daten modellieren |
| GK C1 `3449ecb6` | `bd3576b8` Sachprobleme mit Geraden und Ebenen modellieren · `3def350a` Schnittpunkt von Gerade und Ebene berechnen · `ea4bd128` Ebenengleichung aus geometrischen Bedingungen bestimmen |
| GK D1 `c2f6b981` | `9de07e13` Inverse Fragestellungen zu Binomialverteilungen lösen · `aa00edfa` Binomialwahrscheinlichkeiten bestimmen und deuten · `9b6f4d7d` Die Formel für Binomialwahrscheinlichkeiten an einem Beispiel begründen |

Keines dieser Ziele war vorher durch ein Deck abgedeckt. Im Leistungskurs deckten die Prüfungen schon vor MA alle
519 regulären Ziele ab; daran ändert sich nichts. Das Werkzeug der Messung liegt außerhalb des Repositorys
(`tmp/ma-handover/work2/own_obligation.py`).

Die Wartezeiten aus Befund 8 entfallen: LK A3 wartet nicht mehr auf die Teststärke `82bce6e8`, LK A5 nicht mehr auf
trigonometrische Ableitungen `58d2f963`, GK A4 nicht mehr auf die Punktprobe `ce491ec0`.

### Frühe Plätze

R1 verlangt nur vollständig geprüfte Ziele. Mit diesen Kanten allein setzte die Einheitenregel sechs Aufgaben vor
Inhalt, den sie brauchen (Tabelle oben). R7 hält sie in „Prüfungsvorschläge“. Danach liegt in den acht hessischen
Ansichten keine der zwölf Aufgaben mit Kanten vor benötigtem Inhalt. Gemessen mit `early-places.mts` und
`prep-order.py` (außerhalb des Repositorys, `tmp/ma-handover/analyse/`); die zweite Probe vergleicht auch den
Lernplatz einer Vorbereitung, die der Baum der Lernenden nicht einordnet.

In den 20 Ansichten anderer Länder, die die Aufgaben als reguläre Ziele führen (Brandenburg, Berlin, bundesweit,
Bremen, Hamburg; je Grund- und Leistungskurs, stufenübergreifend und Sek II), liegen zwei der zwölf noch vor
benötigtem Inhalt:

- **GK C1 `3449ecb6`** in allen zwölf Grundkursansichten: Sie wandert ans Ende von „Körper, Flächen und Volumen im
  Raum“. Der Lernplatz der Vorbereitung `bd3576b8`, die sie direkt verlangt, liegt im selben Halbjahr später in
  „Übungen“. Dasselbe gilt für die Anrechnung `3def350a` (außer in Bremen) und in den bundesweiten, Bremer und
  Hamburger Ansichten für das teilweise geprüfte `57b11e9a`.
- **LK B1 `68a262fc`** in sechs Leistungskursansichten (bundesweit, Bremen, Hamburg): Sie wandert ans Ende von
  „Integralrechnung und Differenzialgleichungen“. Die Kettenregel `ae5010cc`, die ihre Musterlösung benutzt, liegt
  dort später in „Vertiefung der Analysis“.

In Hessen wandert GK C1 ans Ende von Q2, und LK B1 schließt die Oberstufe ab. R7 ist an den hessischen Plätzen
entschieden; die beiden Funde bleiben offen. Die sechs Aufgaben nach R7 stehen in allen 20 Ansichten im
Abiturabschnitt.

Die Frontier bietet eine Aufgabe an, sobald ihre direkten Voraussetzungen bestanden sind, die fünfzehn Aufgaben ohne
Kante also schon nach der Eröffnung. Für alle 27 war das schon auf `main` so.


## Folgen

### Einheiten nach Regel auf den Katalogen

Gemessen mit `validate:learning-units` (Konfiguration `catalog:<Fach>`, 20 Kataloge). App und Backend
(`CatalogUnitsByRuleTest`) zählen gleich.

| Größe | vor MA | erste Fassung | vor R7 | jetzt |
|---|---:|---:|---:|---:|
| Einheiten | 934 | 933 | 934 | 934 |
| davon mit eigener Aufgabe | 252 | 256 | 258 | 256 |
| Aufgaben insgesamt | 1.059 | 1.059 | 1.059 | 1.059 |
| bleiben | 32 | 32 | 32 | 32 |
| schließen die Einheit darüber ab | 197 | 203 | 200 | 200 |
| wandern | 802 | 823 | 817 | 811 |
| bleiben ohne geprüftes Ziel | 28 | 1 | 10 | 16 |
| nicht gezeigte Abschnitte | 75 | 76 | 75 | 75 |

Ohne geprüftes Ziel bleiben die fünfzehn Aufgaben ohne Kante und eine Chemieaufgabe. Im Katalog nach Regel wanderten
alle sechs Aufgaben nach R7 vorher. Der Abschnitt „Teil 1: Hilfsmittelfrei
(LK)“ (`f1786add`), den die erste Fassung leerte, behält LK A6, A7 und A10 und bleibt sichtbar. Die Zählungen stehen
in `AGENTS.md` und `CLAUDE.md`.

### Dashboard Phase 2

Zeile „placed“ der Mathematik (Aufgaben in einem Abschnitt mit Zielen, gemessen mit `scripts/progress_dashboard.py`
auf den Commits):

| Ansicht | vor MA | erste Fassung | vor R7 | jetzt |
|---|---:|---:|---:|---:|
| DE-HE, alle Stufen | 149/163 | 163/163 | 160/163 | 156/163 |
| DE-HE, Sek II | 76/90 | 90/90 | 87/90 | 83/90 |
| DE, alle Stufen | 138/167 | 151/167 | 148/167 | 144/167 |
| DE-BB, alle Stufen | 128/158 | 141/158 | 138/158 | 134/158 |
| DE-BE, alle Stufen | 122/154 | 135/154 | 132/154 | 128/154 |
| DE-HH, alle Stufen | 119/151 | 132/151 | 129/151 | 125/151 |

Das Dashboard zählt in der größten Ansicht eines Landes, in Hessen der des Leistungskurses. Dort fehlen LK A6, A7
und A10 in „Teil 1: Hilfsmittelfrei (LK)“, einem Abschnitt ohne Ziel, und seit R7 auch LK A1, A3, A5 und C1, die im
Abiturabschnitt bleiben. Bremen (105/118) ändert sich nicht. In den hessischen Grundkursansichten stehen GK
A3 bis A7 und A9 ebenso in „Teil 1: Hilfsmittelfrei“ ohne Ziel; diese Zeile zählt sie nicht.

### Rollen in den Ansichten

Gezählt mit `role_count.py` (außerhalb des Repositorys, `tmp/ma-handover/work/`). Es vergleicht je
Mathematikansicht die Rollen vor MA und jetzt: reguläres Ziel, Vorbereitung oder nicht Teil der Lernbasis. Ergebnis:
`role-changes.actual.json`.

- 8 Rollenwechsel in 8 Ansichten, alle von „nicht Teil“ zu „Vorbereitung“. Kein Ziel fällt weg, kein reguläres Ziel
  ändert seine Rolle.
- Der einzige Wechsel: `bd3576b8` „Sachprobleme mit Geraden und Ebenen modellieren“ wird Vorbereitung in den
  Grundkurs- und Sek-II-Grundkursansichten bundesweit, in Brandenburg, Berlin und Hamburg. GK C1 verlangt es, und ein
  Lernplatz war dort schon angelegt.
- Die sechs Wechsel von `c1c80b80` der ersten Fassung entfallen, weil GK B2 das Ziel nicht mehr verlangt.
- Mit der Kursregel ist die Zählung gleich (`role-changes-course-rule.actual.json`).
- R7 ändert keine Rolle. Beide Belege sind neu gezählt und unverändert.

### Ansichten und Normalisierer

Alle Mathematikansichten sind wieder byte-gleich mit dem Stand vor MA. Die Vorbereitungsgruppe „Bestände und
Mittelwerte“ der ersten Fassung und der Etikett-Pin für `math-layout-sekii-q1` in Brandenburg und Berlin
(`app/scripts/config/math-single-skill-topic-labels.json`) entfallen.

Die Korrektur des Normalisierers (`scripts/normalize_mathematics_stage_views.py`, `examination_atoms`) bleibt nötig:
Ohne sie scheitert er auch mit den engeren Kanten (fehlender Elternabschnitt der ebenen Vektoren in
`de-be-gym-sekii-math-gk`). Der Phasenplatz einer Prüfungsaufgabe des abschließenden Prüfungsabschnitts ist kein
Lernplatz. Diese Aufgaben gelten

- nicht als Verbraucher, die Voraussetzungen nach vorn ziehen,
- als Platz in „Abitur“,
- nicht als Verbraucher beim Gruppieren der Vorbereitungen,
- nicht beim Sortieren der Themen.

Auf dem Stand vor MA gibt der Normalisierer mit der Korrektur dieselben Ansichten wie ohne sie. Der Test
`test_examination_task_pulls_no_prerequisite_into_an_earlier_phase` in `scripts/test_mathematics_stage_views.py`
hält das fest. `check:math-duration-composition-views` ist grün.

### Geltung (CQR-501)

Keine Warnung APV-203 ist aktiv. Die zwei Annahmen der ersten Fassung (`c1c80b80` und `0f18f4e2`) entfallen, weil
GK B2 `c1c80b80` nicht mehr verlangt. `docs/qa-ci/applicability-accepted-warnings.json` ist wieder gleich dem Stand
vor MA, und der Beleg `applicability-warnings.actual.json` ist gelöscht. Damit ist auch Befund 6 (falsche Rollen im
Beleg von `c1c80b80`) gegenstandslos.

### Gebundene Stellen

- **Semantik-Ledger** `curricula/DE/Gymnasium/quality/release-model/mathematik.semantic-kinds.json`: Fingerabdrücke
  der 27 Aufgaben erneuert (die sechs Aufgaben nach R7 noch einmal), Zählungen unverändert.
- **K4-Pfeilbeleg:** `k4-current-offer.successor.actual.json`. Gegenüber dem Vorgänger ändert sich nur der Hash des
  Mathematikkatalogs. Der Zeiger steht in `scripts/config/physics-arrow-current-receipts.json`.
- **Physik-Zielbuchtest** `app/scripts/testPhysicsGoalBookInputs.ts`: Der Mathematik-Kanarienvogel für die
  zielgenaue W1-Lesung war `000b2764` (LK C1). Diese Aufgabe ändert sich weiterhin. An ihre Stelle tritt `311ab2f2`
  (Klasse 5, Aufgabe 1), ein unveränderter Eintrag mit bewahrtem Beleg.
- **Hessische Physikansichten:** `generate_hessen_physics_stage_views.py --check` und `--check --duration-views`
  bleiben grün.
- **Quellbegründungs-Abdeckung** `docs/qa-ci/status/goal-source-rationale-coverage.*`: neu erzeugt, 1.618
  `requires`-Relationen.
- **Fixtures** unter `contracts/composition-view/v1.4/examples/`: unverändert.
- **Qualitätsstatus** `docs/qa-ci/status/curriculum-quality-status.*`: Neu erzeugt als Differenz im selben schlanken
  Baum (Stand vor MA und dieser Stand, dann nur die Differenz auf den eingecheckten Status von `bd601fde4d`).
  Gegenüber dem Stand vor MA ändern sich nur die Zahl der `requires`-Relationen (Mathematik 1.612 → 1.618, Wurzel
  „Gymnasium (DE)“ 11.574 → 11.580) und die Liste der Ziele mit V9-Bindung (1.230 → 1.203, ohne die 27 Aufgaben).
  Keine Reife ändert sich, Mathematik und Physik bleiben M7. Gegenüber der ersten Fassung fallen die zwei angenommenen
  Warnungen weg (16 → 14), und die Zahl der sichtbaren Mathematikziele je Land ist wieder die des Stands vor MA.

### V9 und Beschreibungsprüfung

Alle 27 Aufgaben hatten vor MA einen aktiven Übernahmebeleg im eingefrorenen Register V9. Geändert sind bei 12
Aufgaben `requires` und `examData`, bei den fünfzehn ohne Kante nur `examData` (das ausdrückliche
`coveredGoalIds: []`).
Damit verlieren alle 27 ihren aktiven Übernahmebeleg (`v9-transfers.actual.json`). Das Register selbst ist
unverändert.

Die Aufgaben sind `practiceAssessment`, keine `curricularAtomic`-Ziele. Sie stehen in keiner Konfiguration des
Tiefen-QA-Rollouts und in keiner Batchentscheidung der Beschreibungsprüfung. Keine Statusregel ändert sich durch den
Verlust, und kein Aufgabentext muss sich ändern.

### Mathematik-Paket v1.3

Neuer Inhaltsdigest `sha256:b659d9f3942067b84a027123573c2bf66cd5c2a27250ab10bad93e34447eb1d0`. Das
Umverteilungs-Ledger
`curricula/DE/Gymnasium/quality/package-redistribution/de-gymnasium-mathematik-v1.3-ma-20261207.review.json`
ist neu erzeugt, wieder mit dem MS-Ledger als Vorgänger (dessen Inhaltsdigest
`sha256:1ff4f4fbae734cb8165b0f74837560f29fd757da13d60712f3a41fafd7f5c8bd`).

- Gegenüber dem MS-Ledger ändern sich nur `contentDigest` und `sourceReleaseModel.buildInputsSha256`.
- Das MS-Ledger ist als Vorgänger gesperrt. Ein neues Erzeugen lehnt der Generator ab.
- Der Digest ist nachgezogen in `scripts/run_curriculum_release_model_conformance.sh` und
  `ProvisionedCurriculumPackageConformanceTest`. Den Pfad nennen außerdem
  `app/scripts/buildFullStandaloneCurriculumPackage.ts` und
  `scripts/generate_curriculum_package_redistribution_review.py`.

### Gespeicherte Pläne

Befund 5, gemessen mit dem neuen Test
`hessianAbiturTaskPlannedBeforeTheGoalItNowRequiresMakesTheStoredPlanOutdated` in
`ClaudeV1CompletionRouteIntegrationTest` (Grundkurs, G9, Sek II, Hessen). Ausgangslage: GK A8 `5c56c1ee` verlangt
jetzt die Punktprobe `7aa1abee`; auf MS verlangte die Aufgabe nur die Eröffnung, ein Plan mit der Aufgabe vor der
Punktprobe war dort gültig.

| Gespeicherter Plan | Ergebnis beim Lesen |
|---|---|
| Punktprobe Montag, GK A8 Dienstag (Reihenfolge des Graphen) | gültig, so gespeichert wie eingereicht |
| GK A8 Montag, Punktprobe Dienstag (auf MS gültig) | **veraltet** (`stale`): Die Ordnung nach Voraussetzungen (`LearnerService.isLearningPlanCompatible`) lässt ihn nicht unverändert |
| GK A8 und Punktprobe in einem Block, Aufgabe zuerst (auf MS gültig) | gültig: Die Reihenfolge innerhalb eines Blocks ist kein Termin, die Ordnung lässt ihn unverändert |

Beim Lesen wird nichts umgeschrieben. Ein Plan, der eine der 12 Aufgaben mit Kanten an einem früheren Tag hat als ein
Ziel ihrer neuen Hülle, wird also veraltet: Das gewöhnliche Lernen bleibt offen, der Plan bleibt als veraltet sichtbar,
bis die lernende Person ihn neu speichert. Wie viele gespeicherte Pläne das betrifft, ist nicht gemessen; die
Vorlagen der Planwiederholungen enthalten keine der 27 Aufgaben. Die Leseregel ist unverändert, der Product Owner
entscheidet (Paket E).

Die Planwiederholungen der Schnitte (`he-math-{e,q1,q2,q3,q4,seki}-before-cut-*.json` in derselben Testklasse) sind
grün: 955 Fälle für Mathematik und Physik, davon 765 für Mathematik. Kein gespeicherter Block veraltet durch diese
Fassung. Vor R7 brauchte ein Fall eine neue Erwartung: Eine neue Auswahl von E.1 in der Lesart der Lernenden des
Leistungskurses (Sek II, G9) enthielt LK A5 `81798ff9`, weil die Aufgabe dorthin wanderte. Mit R7 bleibt LK A5 in
„Prüfungsvorschläge“. Gemessen: Mit der Erwartung scheiterte genau dieser Fall, weil `81798ff9` fehlte (125 von 126
Q4-Fällen grün). Die Erwartung ist deshalb zurückgenommen (Revert von `a4ad4daa97`), und `mathQ4MovedGoals` ist
wieder der Stand vor MA.

## Lücken der Musterlösungen (offen für Phase 3)

Aufgabentexte und Musterlösungen bleiben in diesem Paket unverändert. Die Kanten oben stützen sich nur auf das, was
die Bewertungsschritte verlangen.

- **LK A1 `57c6506d`:** Der Grenzwert für $x \to 0^+$ wird in der Musterlösung nicht begründet.
- **LK A8 `4a906a0c`:** Der Halbierungsnachweis der Musterlösung ist zirkulär. Ihr erster Ansatz setzt die
  Halbierung schon voraus. Die Kante `72dfc164` bezieht sich auf die Linearkombination.
- **LK C1 `000b2764`:** Die Musterlösung behauptet die Konvergenz gegen den stabilen Zustand ohne Nachweis. Der
  Fixvektor belegt nur die Stationarität. Es genügte zum Beispiel die strikte Positivität von $M^2$. Die Kante
  `8d893e63` bezieht sich auf die Fixverteilung.

## Mehrdeutigkeit in LK D1

LK D1 `6eb917e6`, Teil 4: Die Musterlösung rechnet mit 2.000 nicht infizierten Proben und der
Falsch-Positiv-Wahrscheinlichkeit $0{,}02$ und erhält $k = 51$. Stammen die 2.000 Proben unabhängig aus der eingangs
beschriebenen Gesamtpopulation, ist die Wahrscheinlichkeit eines falsch-positiven Ergebnisses $0{,}995 \cdot 0{,}02$,
und die kleinste Grenze ist $k = 50$. Beide Lesarten prüfen `9de07e13`. Die Kante hängt nicht davon ab; der Wortlaut
der Aufgabe ist eine Frage für Phase 3.

## Offen

- **Ein eigener Platz für die 27 Prüfungsvorschläge.** Ein Orientierungsziel als erstes Kind von
  „Prüfungsvorschläge“ würde nach Regel 1 der Einheitenregel alle 27 im Abiturabschnitt halten; eine Probe im
  Speicher bestätigt das für alle acht hessischen Ansichten. Für Hessen gibt es einen Beleg im Abiturerlass (§19.2,
  §19.3, Operatorenliste; `curricula/DE/Gymnasium/input/HE/abi/Mathe/la26_abiturerlass_mathe.txt`). Danach können die
  nach R7 zurückgehaltenen Kanten wiederkommen. Das ist ein eigenes Inhaltspaket, nicht MA.
- **Frontier:** Sie bietet die Aufgaben mit wenigen frühen Kanten weiter früh an, die fünfzehn ohne Kante nach der
  Eröffnung. Für alle 27 war das schon auf `main` so.
- **Andere Länder:** GK C1 in zwölf Grundkursansichten und LK B1 in sechs Leistungskursansichten liegen noch vor
  benötigtem Inhalt (siehe „Frühe Plätze“).
- **Gespeicherte Pläne** mit einer der 12 Aufgaben an einem früheren Tag als ein Ziel, das sie jetzt verlangt, werden
  veraltet (gemessen, siehe oben). Die Leseregel bleibt unverändert, der Product Owner entscheidet (Paket E).
- **Fünfzehn Aufgaben ohne Kante:** neun ohne vollständig geprüftes Ziel (feinere Ziele in Phase 3), sechs nach R7.
- **Fall 9** (`79c4cd21` ohne `36e0de23`): nicht in diesem Paket. Der Product Owner entscheidet zuerst.
- **Musterlösungen** (LK A1, A8, C1) und **LK D1** ($k = 51$ oder $50$): Phase 3.
- **Status im vollen Baum:** `npm run quality:curriculum-status` und danach
  `git diff --exit-code -- docs/qa-ci/status`, vor allem für CQR-303 (Befund 7, Merge-Bedingung).
- **Aufgabenbank:** Ihre `goalRefs` bleiben leer.

## Dateien

| Datei | SHA-256 | Inhalt |
|---|---|---|
| `mathematik-katalogaenderung.actual.json` | `09971c2dc394e6ccc3582efdcd69202d27d87155e45763edcb29bf76df23d68e` | Änderung je Aufgabe gegenüber `bd601fde4d`, vorher und nachher, mit den Kataloghashes |
| `k4-current-offer.successor.actual.json` | `65516a2a9427dd44ac96570ea6b68c6c15dfea2be1bd20f88a761279895fef58` | aktueller K4-Pfeilbeleg |
| `v9-transfers.actual.json` | `6fdb04c19eac95cafb0283e7d89431dd160f2e6e731ad84da83ef2f9cecda720` | V9-Übernahmebelege der 27 Aufgaben vorher und nachher |
| `role-changes.actual.json` | `447fc44432bf1db62cfce289a156eae45d6f5f8cc2af7db1b7062cda599e456a` | Rollenwechsel je Ansicht, MS gegen MA |
| `role-changes-course-rule.actual.json` | `4c26e40b428eae2b0bd923e3f302063932f97efb68709eab8aeba16cce0598fc` | dasselbe mit der Kursregel |

Mathematikkatalog nach dieser Fassung: SHA-256 `e3db7b566ba61b1d5f007f18e06f45b3b05e1ac7e351b102c595a905341efdfc`.

Läufe und Protokolle stehen außerhalb des Repositorys unter `tmp/ma-handover/ci/`. Die Übergabe steht in
`tmp/ma-handover/uebergabe.md`.
