# Paket MA: fachliche Voraussetzungen der 27 hessischen Abituraufgaben in Mathematik

Stand: 7. Dezember 2026. Basis: `bd601fde4d` (Paket MS). Zweig `feat/mathe-he-abitur-voraussetzungen`.

Die 27 hessischen Abitur-Prüfungsvorschläge im Mathematikkatalog (13 Grundkurs, 14 Leistungskurs, Cluster
`9ad83149` und `464a6024`) verlangten bisher nur die Fach-Eröffnung `71cec9fb` („Warum Mathematik?“). Sie prüften
für die Einheitenregel nichts und standen außerhalb jeder Einheit. Jetzt verlangen sie, was sie prüfen
(`requires`), und rechnen an, was ein Bestehen belegt (`examData.coveredGoalIds`).

Grundlage ist die nur lesend erstellte Zuordnung von Codex (`tmp/ma-handover/codex/antwort-abitur.md`, außerhalb
des Repositorys). Jede Kante habe ich gegen Aufgabentext und Musterlösung im Katalog geprüft. Die Kanten sind
fachliche Zuordnungen, keine Quellbehauptung. Die Aufgabenbank
(`curricula/DE/Gymnasium/input/HE/abi/Mathe/task_bank.json`) bleibt unverändert, ihre `goalRefs` bleiben leer.
Aufgabentexte und Musterlösungen bleiben unverändert.

## Änderung im Katalog

- 27 Aufgaben: die Kante auf `71cec9fb` fällt weg, 56 fachliche Kanten kommen hinzu (45 verschiedene Ziele).
  Mathematik hat damit 1.641 statt 1.612 `requires`-Kanten.
- 82 Anrechnungen in `examData.coveredGoalIds` bei 26 Aufgaben. Das Feld war vorher bei keiner der 27 Aufgaben
  gesetzt.
- Sonst ändert sich im Katalog nichts: kein Ziel, kein Text, keine Geltung, keine Kante außerhalb der 27 Aufgaben.
- `check:transitive-minimality` und `validate:graph` sind grün.
- Die Änderung je Aufgabe steht in `mathematik-katalogaenderung.actual.json`, jeweils vorher und nachher.
  Der Generator der Mathematik-Stufenansichten spielt sie für seine geprüften Vorgängerentscheidungen zurück
  (`app/scripts/generateMathDurationCompositionViews.ts`, wie bei H2 bis H6).

### Zwei Ausnahmen aus dem Auftrag

Eine Aufgabe rechnet kein gebündeltes Ziel an, das sie nur zum Teil prüft.

- **GK A9 `64a8a44d`:** `6053aeda` („Erwartungswert, Varianz und Standardabweichung …“) bleibt in `requires`, wird
  aber nicht angerechnet. Die Aufgabe prüft nur den Erwartungswert. Die Aufgabe hat damit keine Anrechnung. Das
  Feld `coveredGoalIds` fehlt, wie bei allen Aufgaben des Katalogs ohne Anrechnung.
- **LK A3 `083079c3`:** `03357e70` („Tests vergleichen und bewerten“) bleibt in `requires`. Angerechnet wird nur
  `4b58b855` („Fehler 1. und 2. Art deuten“). Fehler zweiter Art und Teststärke prüft die Aufgabe nicht.

### Abweichung von der Codex-Zuordnung (D1)

**GK A1 `65cc2ab6` und LK A1 `57c6506d`:** Die Aufgaben verlangen und rechnen `350fc8b1` an („Monotonie und
Extremstellen mit der ersten Ableitung untersuchen“), nicht `d5feba00` („Notwendige und hinreichende Bedingungen
für Extrem- und Wendestellen unterscheiden“).

Grund: Beide Aufgaben unterscheiden Hoch- und Tiefpunkt über den Vorzeichenwechsel der ersten Ableitung.
`d5feba00` bündelt dazu die Bedingungen mit zweiter und dritter Ableitung für Extrem- und Wendestellen und verlangt
`b3604df4` („Krümmung und Wendestellen mit der zweiten Ableitung untersuchen“). Die Aufgaben prüfen davon nichts.
Es gilt dieselbe Regel wie bei den zwei Ausnahmen: kein gebündeltes Ziel anrechnen, das nur zum Teil geprüft wird.
Als Voraussetzung würde `d5feba00` die zweite und dritte Ableitung vor eine Aufgabe ziehen, die sie nicht braucht.

## Die 27 Aufgaben

„Platz in Hessen“ ist der Platz nach der Einheitenregel der Aufgaben im Baum der Lernenden
(`app/src/utils/taskUnitPlacement.ts`, `TaskUnitPlacement` im Backend), gemessen an `de-he-gym-sekii-math-gk` und
`de-he-gym-sekii-math-lk`. „schließt ab“ heißt: Die Aufgabe bleibt in „Prüfungsvorschläge“ unter „Abiturprüfung“ und
schließt die Oberstufe ab, weil ihre geprüften Ziele in mehreren Halbjahren liegen.

| Aufgabe | ID | Titel | vorher `requires` | nachher `requires` | `coveredGoalIds` | Platz in Hessen (Sek II) |
|---|---|---|---|---|---|---|
| GK A1 | `65cc2ab6` | A1 (Analysis, Niveau 1, 5 BE) | `71cec9fb` | `e9ad45b9`, `e9c401b1`, `350fc8b1` | `0b23413e`, `e9ad45b9`, `e9c401b1`, `350fc8b1` | schließt ab „Sekundarstufe II (GK), am Ende“ |
| GK A2 | `629b1ce0` | A2 (Analysis, Niveau 2 - "Der Deich", 5 BE) | `71cec9fb` | `350fc8b1`, `7c0dee9b`, `e9c401b1`, `70f37fda` | `350fc8b1`, `7c0dee9b`, `e9c401b1`, `70f37fda` | schließt ab „Sekundarstufe II (GK), am Ende“ |
| GK A3 | `f85d225d` | A3 (Stochastik, Niveau 1, 5 BE) | `71cec9fb` | `d81bc960`, `0408ac7f` | `d81bc960`, `0408ac7f`, `2a1158e5` | wandert nach „Q3.1 Grundlegende Begriffe und Methoden der Stochastik“ |
| GK A4 | `0c3cd465` | A4 (Lineare Algebra, Niveau 1, 5 BE) | `71cec9fb` | `06de364f` | `06de364f`, `075f1ef2` | wandert nach „Normalenvektor und Koordinatenform einer Ebene“ |
| GK A5 | `fcb905ce` | A5 (Stochastik, Niveau 1, 5 BE) | `71cec9fb` | `2a1158e5`, `71d1fd4d` | `2a1158e5`, `71d1fd4d` | wandert nach „Baumdiagramme, Ereignisse als Mengen und Vierfeldertafeln“ |
| GK A6 | `87ce54e8` | A6 (Analysis, Niveau 1, 5 BE) | `71cec9fb` | `350fc8b1` | `b1dcc191`, `845440ce`, `350fc8b1` | wandert nach „Funktionsuntersuchung ganzrationaler Funktionen“ |
| GK A7 | `341630b3` | A7 (Lineare Algebra, Niveau 2, 5 BE) | `71cec9fb` | `9460c3ff` | `9460c3ff` | wandert nach „Vektoren, Abstände und Skalarprodukt“ |
| GK A8 | `5c56c1ee` | A8 (Lineare Algebra, Niveau 1, 5 BE) | `71cec9fb` | `7aa1abee` | `525b1da9`, `7aa1abee` | wandert nach „Geraden in Parameterform“ |
| GK A9 | `64a8a44d` | A9 (Stochastik, Niveau 2, 5 BE) | `71cec9fb` | `6053aeda` | — | wandert nach „Zufallsgrößen und ihre Verteilungen“ |
| GK B1 | `53de0639` | B1 (Analysis – "Das Algenwachstum", 25 BE) | `71cec9fb` | `886caebc`, `1511b39a`, `fec30a5a`, `848af536` | `c65ecabf`, `886caebc`, `1511b39a`, `fec30a5a`, `d900e0a4`, `848af536` | schließt ab „Sekundarstufe II (GK), am Ende“ |
| GK B2 | `377e1f12` | B2 (Analysis – "Der Bremstest", 25 BE) | `71cec9fb` | `1511b39a`, `23c8b5f9`, `c1c80b80` | `c65ecabf`, `623cd47f`, `1511b39a`, `23c8b5f9`, `c1c80b80` | schließt ab „Sekundarstufe II (GK), am Ende“ |
| GK C1 | `3449ecb6` | C1 (Lineare Algebra - "Das Solardach", 15 BE) | `71cec9fb` | `ef1524f1`, `bd3576b8` | `ef1524f1`, `9460c3ff`, `9cc650e0`, `ec6447d1`, `3def350a`, `bd3576b8`, `57b11e9a` | wandert nach „Q2: Analytische Geometrie, Lineare Algebra und Vertiefung der Analysis“ |
| GK D1 | `c2f6b981` | D1 (Stochastik – "Viren-Screening", 15 BE) | `71cec9fb` | `2a1158e5`, `3e974075`, `9de07e13` | `2a1158e5`, `508292f2`, `3e974075`, `9de07e13` | wandert nach „Q3: Stochastik“ |
| LK A1 | `57c6506d` | A1 (Analysis, Niveau 1, 5 BE) | `71cec9fb` | `49f9059a`, `350fc8b1`, `0272c501` | `49f9059a`, `350fc8b1`, `0272c501` | wandert nach „Einführungsphase“ |
| LK A2 | `3a2d5b64` | A2 (Analysis, Niveau 2, 5 BE) | `71cec9fb` | `12f4b957` | `12f4b957`, `a9ed219d`, `b9bbd2a8` | wandert nach „Q1.4 Integrationsmethoden“ |
| LK A3 | `083079c3` | A3 (Stochastik, Niveau 2, 5 BE) | `71cec9fb` | `03357e70` | `4b58b855` | wandert nach „Fehler erster und zweiter Art, Tests variieren und bewerten“ |
| LK A4 | `4eaf7b88` | A4 (Lineare Algebra, Niveau 1, 5 BE) | `71cec9fb` | `3def350a`, `57b11e9a` | `3def350a`, `57b11e9a` | wandert nach „Gerade und Ebene: Lage, Schnittpunkt und Winkel“ |
| LK A5 | `81798ff9` | A5 (Analysis, Niveau 1, 5 BE) | `71cec9fb` | `23589682` | `d0a9e407`, `23589682`, `c65ecabf` | wandert nach „Q1.1 Einführung in die Integralrechnung“ |
| LK A6 | `8c12d84a` | A6 (Stochastik, Niveau 1, 5 BE) | `71cec9fb` | `c2831918` | `c2831918`, `508292f2` | wandert nach „Bedingte Wahrscheinlichkeit und stochastische Unabhängigkeit“ |
| LK A7 | `fb48b8f8` | A7 (Analysis, Niveau 2, 5 BE) | `71cec9fb` | `649b673c` | `2afba4a2`, `649b673c` | wandert nach „Integralfunktion und Hauptsatz vertiefen“ |
| LK A8 | `4a906a0c` | A8 (Lineare Algebra, Niveau 2, 5 BE) | `71cec9fb` | `72dfc164` | `72dfc164` | wandert nach „Vertiefungen zur Vektorrechnung“ |
| LK A9 | `4e0291cf` | A9 (Lineare Algebra, Niveau 2, 5 BE) | `71cec9fb` | `edaf0bb4` | `edaf0bb4` | wandert nach „Lage zweier Ebenen und Scharen (LK)“ |
| LK A10 | `0c36723f` | A10 (Stochastik, Niveau 2, 5 BE) | `71cec9fb` | `837b015a` | `837b015a` | wandert nach „Bernoulli-Ketten und Binomialwahrscheinlichkeiten“ |
| LK B1 | `68a262fc` | B1 (Analysis – "Die Hängebrücke", 30 BE) | `71cec9fb` | `164921f6`, `1511b39a`, `6aed5be9`, `e9114fc2` | `c65ecabf`, `164921f6`, `1511b39a`, `6aed5be9`, `e9114fc2` | schließt ab „Sekundarstufe II (LK), am Ende“ |
| LK B2 | `5d3fd2c4` | B2 (Analysis – "Wirkstoffkonzentration", 30 BE) | `71cec9fb` | `49f9059a`, `6ca8ad6b`, `b3604df4`, `f4935b24`, `647888d2` | `49f9059a`, `7feaaebd`, `6ca8ad6b`, `b3604df4`, `f4935b24`, `647888d2` | schließt ab „Sekundarstufe II (LK), am Ende“ |
| LK C1 | `000b2764` | C1 (Lineare Algebra – "Populationsdynamik", 20 BE) | `71cec9fb` | `5e893892`, `8d893e63`, `3d4d510c` | `9bf67cce`, `5e893892`, `10a33d93`, `8d893e63`, `3d4d510c` | wandert nach „Übergangsprozesse und Markov-Ketten“ |
| LK D1 | `6eb917e6` | D1 (Stochastik – "Viren-Screening & Testgüte", 20 BE) | `71cec9fb` | `2a1158e5`, `3e974075`, `9de07e13` | `2a1158e5`, `508292f2`, `3e974075`, `9de07e13` | wandert nach „Q3: Stochastik“ |

Ziele der Tabelle:

- `0272c501` Aus Term einen Graphen erstellen
- `03357e70` Tests vergleichen und bewerten (LK)
- `0408ac7f` Laplace-Wahrscheinlichkeiten mit Zurücklegen (Binomialmodell)
- `06de364f` Koordinatenformen von Ebenen zur Orientierung im Raum nutzen
- `075f1ef2` Punkte und Vektoren im Raum koordinatisieren
- `0b23413e` Achsenschnittpunkte und Schnittpunkte von Graphen bestimmen
- `10a33d93` Zustände in Markov-Ketten vorwärts berechnen und deuten
- `12f4b957` Substitutionsmethode anwenden (LK)
- `1511b39a` Einfache Extremwertprobleme lösen
- `164921f6` Kettenlinien als Funktionsmodelle untersuchen (LK)
- `23589682` Transformierte Exponential- und trigonometrische Funktionen integrieren
- `23c8b5f9` Gesamtbestände und Gesamteffekte aus Änderungsraten oder Randfunktionen ermitteln
- `2a1158e5` Ereignisse darstellen und Baumdiagramme nutzen
- `2afba4a2` Integral als Bestand und Flächeninhalt verstehen
- `350fc8b1` Monotonie und Extremstellen mit der ersten Ableitung untersuchen
- `3d4d510c` Rückwärtsrechnen in Markov-Ketten auf Zulässigkeit und Eindeutigkeit prüfen
- `3def350a` Schnittpunkt von Gerade und Ebene berechnen
- `3e974075` Datenaussagen mit bedingten Wahrscheinlichkeiten kritisch prüfen
- `49f9059a` Exponential- und Potenzfunktionen asymptotisch vergleichen
- `4b58b855` Fehler 1. und 2. Art deuten
- `508292f2` Bedingte Wahrscheinlichkeiten mit Baumdiagrammen und Vierfeldertafeln bestimmen
- `525b1da9` Geraden und Strecken im Raum in Parameterform darstellen und Parameter deuten
- `57b11e9a` Schnittwinkel über Richtungs- und Normalenvektoren bestimmen
- `5e893892` Übergangsprozesse mit Zustands- und Übergangsgraphen beschreiben
- `6053aeda` Erwartungswert, Varianz und Standardabweichung einfacher diskreter Zufallsgrößen bestimmen
- `623cd47f` Ganzrationale Funktionen ableiten
- `647888d2` Integrationsgrenzen und Parameter bestimmen
- `649b673c` Intervalladditivität und Linearität von Integralen nutzen
- `6aed5be9` Sekanten-, Tangenten- und Normalensteigungen mit Steigungswinkeln bestimmen
- `6ca8ad6b` Parameter zur Modellierung von Sachsituationen bestimmen
- `70f37fda` Ergebnis im Kontext deuten
- `71d1fd4d` Ereignisse als Mengen verknüpfen
- `72dfc164` Linearkombinationen von Vektoren bilden und deuten
- `7aa1abee` Punktprobe bei Geraden und Strecken in Parameterform durchführen
- `7c0dee9b` Sekanten-, Tangenten- und Normalensteigungen bestimmen
- `7feaaebd` Extremstellen parameterabhängig untersuchen
- `837b015a` Wahrscheinlichkeiten in Bernoulli-Ketten berechnen
- `845440ce` Zusammenhang von f und f′ am Graphen beschreiben
- `848af536` Exponentielle, begrenzte und logistische Wachstumsmodelle vergleichen
- `886caebc` Asymptotisches Verhalten von Wachstumsmodellen im Kontext deuten
- `8d893e63` Stabile Zustände mithilfe von Fixvektoren bestimmen
- `9460c3ff` Skalarprodukt als Orthogonalitätskriterium nutzen
- `9bf67cce` Stochastische Übergangsmatrizen für Markov-Ketten prüfen
- `9cc650e0` Koordinatenform einer Ebene aufstellen und interpretieren
- `9de07e13` Inverse Fragestellungen zu Binomialverteilungen lösen
- `a9ed219d` Einfache Integrale berechnen
- `b1dcc191` Ableitung als Steigung im Punkt deuten
- `b3604df4` Krümmung und Wendestellen mit der zweiten Ableitung untersuchen
- `b9bbd2a8` Hauptsatz der Differential- und Integralrechnung nutzen
- `bd3576b8` Sachprobleme mit Geraden und Ebenen modellieren
- `c1c80b80` Mittelwerte von Funktionen mit Integralen bestimmen und deuten
- `c2831918` Bedingte und gemeinsame Wahrscheinlichkeiten im Kontext unterscheiden
- `c65ecabf` Funktionswerte berechnen
- `d0a9e407` Produkt- und Kettenregel bei Exponentialverknüpfungen anwenden
- `d81bc960` Binomialkoeffizienten kombinatorisch deuten und in einfachen Fällen berechnen
- `d900e0a4` Exponentialgleichungen lösen
- `e9114fc2` Flächen mit Integralen berechnen
- `e9ad45b9` Verknüpfungen von Exponential- und ganzrationalen Funktionen untersuchen
- `e9c401b1` Polynomgleichungen in Funktionsuntersuchungen lösen
- `ec6447d1` Normalenvektor einer Ebene bestimmen und nutzen
- `edaf0bb4` Geradenscharen untersuchen (LK)
- `ef1524f1` Eigenschaften geometrischer Figuren begründen
- `f4935b24` Uneigentliche Integrale berechnen (LK)
- `fec30a5a` Exponentialfunktionen für Wachstums- und Zerfallsvorgänge nutzen

Im Grundkurs wandern 9 der 13 Aufgaben in die Einheit dessen, was sie prüfen. A1, A2, B1 und B2 schließen die
Oberstufe ab. Im Leistungskurs wandern 12 der 14 Aufgaben, B1 und B2 schließen ab. „Prüfungsvorschläge“ wird in
keinem Kurs leer und bleibt sichtbar. `app/scripts/testTaskUnitPlacement.ts` (Abschnitt 4b) hält die Grundkursplätze
fest.

## Folgen

### Einheiten nach Regel auf den Katalogen

Gemessen mit `validate:learning-units` (Konfiguration `catalog:<Fach>`, 20 Kataloge):

| Größe | MS | MA |
|---|---:|---:|
| Einheiten | 934 | 933 |
| davon mit eigener Aufgabe | 252 | 256 |
| Aufgaben insgesamt | 1.059 | 1.059 |
| bleiben | 32 | 32 |
| schließen die Einheit darüber ab | 197 | 203 |
| wandern | 802 | 823 |
| bleiben ohne geprüftes Ziel | 28 | 1 |
| nicht gezeigte Abschnitte | 75 | 76 |

Die 27 Abituraufgaben prüfen jetzt etwas. Übrig bleibt eine Chemieaufgabe ohne geprüftes Ziel.

In Mathematik fällt eine Katalogeinheit weg: der Abschnitt „Teil 1: Hilfsmittelfrei (LK)“ (`f1786add`). Alle seine
zehn Aufgaben wandern, also ist er leer und wird nicht mehr gezeigt. Ein gespeicherter Fokus darauf liest sich wie
bei jedem geleerten Abschnitt als der nächste gezeigte Abschnitt darüber.

Befunde der Konfiguration `catalog:mathematik`: Stufe 2 von 172 auf 140, Stufe 3 von 971 auf 944. Stufe 1 bleibt
bei 0.

### Rollen in den Ansichten

Gezählt mit dem Werkzeug `role_count.py` (außerhalb des Repositorys, `tmp/ma-handover/work/`). Es vergleicht je
Mathematikansicht die Rollen auf dem MS-Stand und dem neuen Stand: reguläres Ziel, Vorbereitung oder nicht Teil der
Lernbasis. Ergebnis: `role-changes.actual.json`.

- 14 Rollenwechsel in 8 Ansichten, alle von „nicht Teil“ zu „Vorbereitung“. Kein Ziel fällt weg, kein reguläres
  Ziel ändert seine Rolle.
- `bd3576b8` „Sachprobleme mit Geraden und Ebenen modellieren“ wird Vorbereitung in 8 Ansichten: bundesweit,
  Brandenburg, Berlin und Hamburg, je die Grundkurs- und die Sek-II-Grundkursansicht. Ein Lernplatz war dort schon
  angelegt.
- `c1c80b80` „Mittelwerte von Funktionen mit Integralen bestimmen und deuten“ wird Vorbereitung in 6 Ansichten:
  Brandenburg, Berlin und Hamburg, je die Grundkurs- und die Sek-II-Grundkursansicht. Es bekommt einen neuen
  Lernplatz, siehe unten.
- Mit der Kursregel (#398) ist die Zählung gleich (`role-changes-course-rule.actual.json`). Die Kursregel blendet
  keine der 27 Aufgaben aus: 156 Aufgabenplätze in 40 Grundkursansichten und 168 in 40 Leistungskursansichten,
  mit und ohne Regel gleich.
- Im Backend ist die Kursregel schon in der Basis. Ihre Tests und die gepinnten Zählungen von
  `LearnerControllerIntegrationTest` (HE GK und LK) sind auf dem neuen Stand grün, ebenso auf einem lokalen
  Wegwerfzweig aus MA und `feat/kursregel-aufgaben` (`76021e4942`). Die Kombination braucht keine Korrektur.
- Die Regel „ein Platz je Ziel innerhalb einer Land-Stufe-Familie“ gilt weiter. Die Ansichten sind mit dem Normalisierer
  erzeugt, und seine Prüfungen sind grün (`check:math-duration-composition-views`, Ausschnitte, Kurspaare).

### Ansichten und Normalisierer

Die Aufgaben stehen in Berlin, Brandenburg, Hamburg und bundesweit als reguläre Angebote im Abschnitt
„Abiturprüfung“. Der Normalisierer (`scripts/normalize_mathematics_stage_views.py`) gibt ihnen vorläufig einen
Phasenplatz (E oder Q). Danach verschiebt er sie nach „Abiturprüfung“.

Mit fachlichen Voraussetzungen zog dieser vorläufige Platz die Q-Voraussetzungen der Aufgaben in die
Einführungsphase. Folge: ein fehlender Elternabschnitt und 46 Konflikte der Lernfenster.

Korrektur: Der Phasenplatz einer Prüfungsaufgabe ist kein Lernplatz. Die neue Methode `examination_atoms` nennt die
Aufgaben des abschließenden Prüfungsabschnitts. Diese Aufgaben gelten
- nicht als Verbraucher, die Voraussetzungen nach vorn ziehen,
- als Platz in „Abitur“,
- nicht als Verbraucher beim Gruppieren der Vorbereitungen,
- nicht beim Sortieren der Themen.

Jede der vier Stellen gibt auf dem MS-Katalog mit den MS-Ansichten dieselben Ansichten wie vorher (0 Unterschiede,
0 Konflikte, Ausschnitte unverändert). Der neue Test
`test_examination_task_pulls_no_prerequisite_into_an_earlier_phase` in `scripts/test_mathematics_stage_views.py`
hält das fest.

Neu erzeugt sind die Ansichten `de-bb-gk`, `de-bb-sekii-gk`, `de-be-gk`, `de-be-sekii-gk`, `de-hh-gk` und
`de-hh-sekii-gk` sowie ihre Sek-I-Ausschnitte `de-bb-seki`, `de-be-seki` und `de-hh-seki`.
- Sie bekommen in Q1 (Hamburg: Q1–Q2) eine Vorbereitungsgruppe „Bestände und Mittelwerte“ mit `c1c80b80`
  (`prerequisiteOnly`, `acquisitionPlacement`) und die zugehörige Reihenfolge der Abschnitte.
- In den Sek-I-Ausschnitten bleibt `c1c80b80` ohne Rolle.
- Keine Abschnitts-ID fällt weg.

Das Etikett von `math-layout-sekii-q1` in Brandenburg und Berlin wäre sonst nur in der Grundkursansicht mitgewandert.
Das hätte den Vertrag der Kurspaare verletzt (gleiche Abschnitts-ID, gleiches Etikett). Es ist deshalb in
`app/scripts/config/math-single-skill-topic-labels.json` mit dem bisherigen Wortlaut festgelegt, wie schon Q3 in
Brandenburg und Berlin und Q1 in Bayern.

### Geltung (CQR-501)

Der Geltungs-Compiler erweitert ein Ziel auf die Länder eines Ziels, das es verlangt. GK B2 `377e1f12` gilt in 13
Ländern und verlangt jetzt `c1c80b80`. Deshalb kompiliert `c1c80b80` zehn Länder mehr, als im Katalog stehen
(BB, BE, HH, MV, NI, NW, RP, SN, ST, TH). Dasselbe gilt für die Aufgabe `0f18f4e2` („Zufluss, Beckeninhalt und
mittlere Bestände untersuchen“), die ihre Geltung aus ihren Voraussetzungen ableitet.

Das ergab zwei aktive Warnungen APV-203. Mit ihnen fiel Mathematik im neu erzeugten Status von M6 auf M4
(schlanker Baum; im vollen Baum M7 auf M4).

Die eingetragene Geltung beider Ziele bleibt unverändert. Sie gibt die Länder an, in denen die Quellen das Ziel
tragen. Die Unterstützung als Voraussetzung ist kein eigenes Lehrplanziel. So sind die früheren Fälle `5518ceb3`,
`bea0e5a0` und `d3c42193` entschieden.

Die zwei Warnungen sind einzeln angenommen, in `docs/qa-ci/applicability-accepted-warnings.json`, angehängt am Ende.
Beleg und Messung stehen in `applicability-warnings.actual.json`. Keine Ansicht zeigt eines der beiden Ziele als
reguläres Ziel außerhalb seiner eingetragenen Länder. `c1c80b80` ist Vorbereitung nur in den Grundkursansichten von
Brandenburg, Berlin, Hamburg und dem Saarland.

Die Annahme ist eine KI-Prüfung (`ai_review`, ohne menschliche Freigabe). Eine unabhängige zweite Lesung steht aus,
siehe „Offen“.

### Gebundene Stellen

- **Semantik-Ledger** `curricula/DE/Gymnasium/quality/release-model/mathematik.semantic-kinds.json`: 27 Fingerabdrücke
  erneuert, Zählungen unverändert.
- **K4-Pfeilbeleg:** `k4-current-offer.successor.actual.json`. Gegenüber dem Vorgänger ändert sich nur der Hash des
  Mathematikkatalogs. Der Zeiger steht in `scripts/config/physics-arrow-current-receipts.json`.
- **Physik-Zielbuchtest** `app/scripts/testPhysicsGoalBookInputs.ts`: Der Mathematik-Kanarienvogel für die
  zielgenaue W1-Lesung war `000b2764` (LK C1). Diese Aufgabe ändert sich jetzt. An ihre Stelle tritt `311ab2f2`
  (Klasse 5, Aufgabe 1), ein unveränderter Eintrag mit bewahrtem Beleg.
- **Hessische Physikansichten:** `generate_hessen_physics_stage_views.py --check` und `--check --duration-views`
  bleiben grün.
- **Gepinnte Zählungen:** Die Zählungen der Katalogeinheiten (oben) stehen in `AGENTS.md` und `CLAUDE.md`.
- **Quellbegründungs-Abdeckung** `docs/qa-ci/status/goal-source-rationale-coverage.*`: Der Bericht zählt die
  `requires`-Relationen des Mathematikkatalogs, jetzt 1.641 statt 1.612. Er ist mit
  `quality:goal-source-rationale-coverage` neu erzeugt. Lückenliste und Zuordnungsbatch bleiben aktuell.
- **Fixtures** unter `contracts/composition-view/v1.4/examples/`: unverändert. Sie lesen eigene Kataloge, nicht den
  echten.
- **Qualitätsstatus** `docs/qa-ci/status/curriculum-quality-status.*`: Der schlanke Arbeitsbaum hat nicht alle Belege
  der Tiefen-QA. Ich habe den Status deshalb zweimal im selben Baum erzeugt, mit dem MS-Stand und mit dem neuen
  Stand. Der Unterschied ist:
  - die Kantenzahlen (CQR-001),
  - die Zahl der sichtbaren Ziele je Land in Mathematik (+2 in den zehn Ländern oben),
  - 16 statt 14 angenommene Warnungen (CQR-501),
  - 27 Einträge weniger in `prerequisiteReductionProof.affectedGoalIds`.

  Diesen Unterschied habe ich in drei Richtungen auf den eingecheckten Status übertragen, ohne Konflikt. Die
  Markdown-Fassungen sind daraus mit `generateCurriculumQualityStatus.ts --markdown-from-json` erzeugt. Keine
  Reifestufe und keine Regel ändert sich: Mathematik und Physik bleiben M7.

### V9 und Beschreibungsprüfung

Alle 27 Aufgaben hatten auf dem MS-Stand einen aktiven Übernahmebeleg im eingefrorenen Register V9 (geprüftes Feld
`requires`). Geändert sind `requires` und `examData`. Damit verlieren alle 27 ihren aktiven Übernahmebeleg
(`v9-transfers.actual.json`). Das Register selbst ist unverändert (SHA-256 `a48b52ca…`).

Die Aufgaben sind `practiceAssessment`, keine `curricularAtomic`-Ziele.
- Sie stehen in keiner Konfiguration des Tiefen-QA-Rollouts.
- Sie stehen in keiner Batchentscheidung der Beschreibungsprüfung, nur in vollständigen Katalogabzügen.
- Keine Statusregel ändert sich durch den Verlust.

Eine strenge aktuelle Einzelprüfung nach dem Muster H5 verlangt deshalb kein Gate. Kein Aufgabentext muss sich
ändern.

Der Bericht des Tiefen-QA-Rollouts (`reportDeepUnderstandingRollout.ts --mode=check`) zeigt für Mathematik und
Physik keinen Blocker. Im schlanken Arbeitsbaum fehlen Belege der übrigen Fächer. Deshalb scheitert
`test:deep-understanding-rollout` dort an 134 Biologie-Blockern. Sie gehen auf fehlende Belegdateien zurück, und MA
ändert nichts an Biologie.

### Mathematik-Paket v1.3

Neuer Inhaltsdigest `sha256:6616d6285bc3c7ebb956bd95c2df60811933c06eb95e71a61e0125283e318cdc`. Neues
Umverteilungs-Ledger
`curricula/DE/Gymnasium/quality/package-redistribution/de-gymnasium-mathematik-v1.3-ma-20261207.review.json`.

- Es ist mit `--runtime-v13-candidate` aus dem MS-Ledger erzeugt (Vorgänger
  `sha256:1ff4f4fbae734cb8165b0f74837560f29fd757da13d60712f3a41fafd7f5c8bd`).
- Gegenüber dem MS-Ledger ändern sich nur `contentDigest` und `sourceReleaseModel.buildInputsSha256`.
- Das MS-Ledger ist als Vorgänger gesperrt. Ein neues Erzeugen lehnt der Generator ab.
- Digest und Pfad sind nachgezogen in:
  - `scripts/run_curriculum_release_model_conformance.sh`,
  - `app/scripts/buildFullStandaloneCurriculumPackage.ts`,
  - `ProvisionedCurriculumPackageConformanceTest`.

### Gespeicherte Pläne

Die Planwiederholungen der Pakete MQ4 und MS in `ClaudeV1CompletionRouteIntegrationTest` (Vorlagen
`he-math-{e,q1,q2,q3,q4,seki}-before-cut-*.json`) sind auf dem neuen Stand grün: 765 Mathematikfälle (E 228, Q1 84,
Q2 72, Q3 129, Q4 126, Sek I 126). Kein gespeicherter Block veraltet durch MA. Die Blöcke enthalten keine der
27 Aufgaben, denn diese standen vorher im Abschnitt „Abiturprüfung“. Die Fälle, die die Kursregel schon vorher
unauswertbar machte, bleiben unverändert.

## Lücken der Musterlösungen (offen für Phase 3)

Aufgabentexte und Musterlösungen bleiben in diesem Paket unverändert. Die Anrechnungen oben stützen sich nur auf
das, was die Lösungen tragen.

- **LK A1 `57c6506d`:** Der Grenzwert für $x \to 0^+$ wird in der Musterlösung nicht begründet.
- **LK A8 `4a906a0c`:** Der Halbierungsnachweis der Musterlösung ist zirkulär: Er setzt voraus, was er zeigen soll.
- **LK C1 `000b2764`:** Die Musterlösung behauptet die Konvergenz gegen den stabilen Zustand ohne Nachweis. Der
  Fixvektor belegt nur die Stationarität. Es genügte zum Beispiel die strikte Positivität von $M^2$.

## Offen

- **Fall 9** (`79c4cd21` ohne `36e0de23`): nicht in diesem Paket. Streichen nähme `36e0de23` aus den
  Grundkursumfängen, und gespeicherte Pläne würden veralten. Der Product Owner entscheidet zuerst.
- **Musterlösungen:** die drei Lücken oben (Phase 3).
- **Zweite Lesung der Geltungs-Annahmen:** Eine unabhängige Lesung der zwei Annahmen APV-203 (`c1c80b80`,
  `0f18f4e2`) steht aus, wie sie die Vektorleiter hatte.
- **Status im vollen Baum:** Der übertragene Status ist im vollen Baum nachzuprüfen
  (`npm run quality:curriculum-status` und danach `git diff --exit-code -- docs/qa-ci/status`). Das gilt vor allem
  für CQR-303, das der schlanke Baum nicht bewerten kann.
- **Aufgabenbank:** Ihre `goalRefs` bleiben leer. Die Kanten sind fachliche Zuordnungen, keine Quellbehauptung.

## Dateien

| Datei | SHA-256 | Inhalt |
|---|---|---|
| `mathematik-katalogaenderung.actual.json` | `d95224998031e4e7c4fca249fc6a4f28bb3cadcd9b8f0bbdbc251e78d01b1e24` | Änderung je Aufgabe, vorher und nachher, mit den Kataloghashes |
| `applicability-warnings.actual.json` | `157e5a9e6dda997352d9ca5d4e63460cf8cec094c89d841af76fe3b4e8748616` | Messung und Begründung der zwei angenommenen Warnungen APV-203 |
| `k4-current-offer.successor.actual.json` | `d0aa64b7509fc65db5409d6bd4d14e6b96c1f3b7eb477c7070796fc29af79ab1` | aktueller K4-Pfeilbeleg |
| `v9-transfers.actual.json` | `1023b9cdcaed4deaacfca7debce8e79975559d52a968f19cf2c0918dc144d811` | V9-Übernahmebelege der 27 Aufgaben vorher und nachher |
| `role-changes.actual.json` | `2dd5b0531aa4633056eeb0521b5ebec88165b7ed406836e212cfaeb90f71809b` | Rollenwechsel je Ansicht, MS gegen MA |
| `role-changes-course-rule.actual.json` | `1952cc45b54a00e85ffd7b0bfb444a12bafed03ed26aeba1233931277b3ed351` | dasselbe mit der Kursregel |

Mathematikkatalog nach MA: SHA-256 `519f55b82b342cf3f1c38c0ef6b5b837a553c99d001ae4f1171fbb4d6a0b1f41`. Ohne die
Schicht der Lerneinheiten: `de789a6aa85e6906936a1bc2a0f9eac6086716e065ea4fba6f7340064a1064df`.

Läufe und Protokolle stehen außerhalb des Repositorys unter `tmp/ma-handover/ci/`. Die Übergabe steht in
`tmp/ma-handover/uebergabe.md`.
