# Kurseinheiten am Katalog-Knoten: Konzept, 1. Dezember 2026

**Stand: 1. Dezember 2026, 14:00 MEZ, vom Product Owner entschieden** (Abschnitt 9). Die Richtung hat der Product Owner am
1. Dezember 2026 gewählt: Eine Kurseinheit wird an ihrem Katalog-Knoten
erklärt, so wie eine Ansicht im Format 1.4 ihre Einheiten an einem
Strukturknoten erklärt. Dieses Papier legt die Form, die Leser, die
Schritte und die Liste dessen vor, was wegfällt. Die Zahlen sind an
`main@c11f5251f3` gemessen. Ein unabhängiges Review (Codex, nur lesend)
ist eingearbeitet (Abschnitt 8).

**Umsetzung:** S1 (Leser zuerst) ist mit #314 auf `main`
(`9c1dd16df4`). S2 (Umstellung des Kurses) ist am 1. Dezember 2026
gebaut: Der Kurs Lineare Algebra erklärt seine 21 Einheiten an seinen
Knoten, `programUnits` und `goalPlacements` sind aus der Datei entfernt,
U15 trägt den vollen Namen in beiden Sprachen, und der Kurs steht nicht
mehr in der Liste der alten Form. Der Golden-Vergleich vorher/nachher
(`app/scripts/testLinearAlgebraUnitsOnClusters.ts`) zeigt dieselben 21
Bretter der Lernkarte und beide Ausgaben des Lernzielbuchs mit derselben
Reihenfolge und demselben Übungsmaterial; nur Schlüssel und Namen der
Einheiten haben sich geändert. Offen ist S3 (seit der Produktentscheidung vom
13. Dezember 2026: Umstellung der drei Gymnasial-Einheiten auf `learningUnit`
am kanonischen Katalog-Knoten mit Kern und Erweiterungen, kein Umzug in die
hessischen Ansichten).

## 1. Anlass

Am 1. Dezember 2026 verschwand in Produktion der Fokus auf jeder Einheit des
Kurses Lineare Algebra sofort aus dem Baum (behoben mit #306). Der Grund:
Eine Kurseinheit war zweimal beschrieben, und ihre Kennung wurde nicht
festgelegt, sondern berechnet.

- **Erste Beschreibung:** der Katalog-Knoten (`contains`). Ihn zeigt der Baum.
- **Zweite Beschreibung:** ein Eintrag in `programUnits` mit den
  Eigentumszuordnungen in `goalPlacements`.
- **Die Kennungen:** Das Backend gab der zweiten Beschreibung zwei
  berechnete Kennungen, eine für den Fokus und eine für den Kartenumfang.
  Den zugehörigen Knoten fand es nur über die Gleichheit der Zielmengen.

Die Einheit U1 hat heute also drei Kennungen:

| Kennung | Beispiel | Wofür |
|---|---|---|
| Knoten | `7306eed2…` | Baum und Katalog |
| berechneter Fokus | `b2718d00…` | Fokus |
| berechneter Kartenumfang | `f30aa6d3…` | Kartenumfang |

#306 macht den Knoten zur Fokus-Kennung. Die Zuordnung bleibt aber
abgeleitet. Weicht ein Kurs später davon ab, fällt die Einheit still auf die
berechnete Kennung zurück, und der Fehler wäre wieder da.

## 2. Messung am Kurs Lineare Algebra

Der Katalog trägt die ganze Einheitenstruktur bereits selbst. Die Zahlen hat
das Review unabhängig nachgerechnet.

| Vergleich zwischen `programUnits`/`goalPlacements` und dem Knoten | Ergebnis |
|---|---|
| Einheiten mit genau einem Knoten gleicher Zielmenge | 21 von 21 |
| Knoten, die keine Einheit sind | 0 von 21 |
| Eigene Ziele einer Einheit = direkte atomare Kinder des Knotens, in derselben Reihenfolge | 189 von 189 |
| `parentUnitId` = umschließender Knoten | 20 von 20 |
| Geschwisterreihenfolge (`order`) = relative Reihenfolge im `contains` des Elternknotens | 4 von 4 Geschwisterlisten. `order` zählt über den ganzen Kurs, daher weichen 18 von 20 Werten vom Index im Elternknoten ab; die Reihenfolge ist dieselbe. |
| Einstieg = erstes Kind des Knotens, einziges eigenes Orientierungsziel | 21 von 21 |
| Name der Einheit = Titel des Knotens | 4 von 21. Bei den 17 anderen trägt der Knoten die Nummer vorn („U0 · Auffrischung: …“, die Einheit nur „Auffrischung: …“). U15 kürzt im Knotentitel „die schnelle Fourier-Transformation“ zu „die FFT“. |

Nur vier Angaben stehen allein in `programUnits`: `promise`, `promiseEn`,
`revision` und `after` (16 Einheiten). `coverageReviews` hat der Kurs
keine.

## 3. Die Form

Ein Knoten eines Kurses wird durch ein Objekt zur Einheit, wie ein
Strukturknoten einer Ansicht im Format 1.4:

```json
{ "id": "7306eed2-…", "type": "cluster",
  "title": "U1 · Lineare Gleichungssysteme: Geometrie und Elimination",
  "titleEn": "U1 · Linear systems: geometry and elimination",
  "learningUnit": { "promise": "…", "promiseEn": "…", "revision": "2026-11-30-v1",
                    "after": ["0910a75b-…"] },
  "contains": [ … ] }
```

Alles Übrige wird aus dem Katalog gelesen:

| Angabe einer Einheit | Im Katalog |
|---|---|
| Kennung | die Ziel-ID des Knotens, für Fokus und Kartenumfang dieselbe |
| Name | `title` und `titleEn` des Knotens, mit der Nummer („U1 · …“). Baum, Karte und Lernzielbuch zeigen damit denselben Namen. |
| Elterneinheit | der nächste umschließende Knoten mit `learningUnit` |
| Reihenfolge | die Stelle im `contains` des Elternknotens; dazu `learningUnit.after` mit den Ziel-IDs von Geschwistereinheiten (Regel B9: nur Reihenfolge). Fehlt `after`, gibt es keine erklärte Ordnung über die Stelle hinaus; eine leere Liste ist nicht erlaubt. |
| Eigene Ziele | die atomaren Ziele unter dem Knoten und unter keinem tieferen Knoten mit `learningUnit`, in der Reihenfolge des `contains` |
| Einstieg | das eine eigene Orientierungsziel, als erstes Kind des Knotens. Es gibt kein Feld dafür. |
| `learningUnitCoverage` | bleibt die Angabe an der Wurzel der Landschaft |

Bei einer Ansicht steht die Geschwisterreihenfolge am Elternknoten
(`childOrder.after`, seit Format 1.2), weil sie dort für alle
Strukturknoten gilt. Ein Katalogziel hat kein solches Feld. Deshalb steht
`after` hier in der Erklärung der Einheit selbst; die Bedeutung ist dieselbe.

**Regeln.** Es gelten die Regeln der Ansichten 1.4 und unverändert der
Einheiten-Validator (E1 bis E4, R1, R3, R4, `LU-E2`):

1. **Zusammenhängend:** Jeder Knoten mit `learningUnit` hat genau einen
   Elternknoten im Katalog. Ein Katalog, in dem ein Knoten in zwei
   `contains` steht (im Mathematik-Katalog stehen etwa `0c5ab1e7…` und
   `6377e1e3…` beide über `8dd5199b…`), darf dort keine Einheit erklären.
2. **Einstieg:** wie in Format 1.4.
3. **Ein Ort:** Jeder Weg von einem Knoten mit `learningUnit` zu einem Ziel
   führt zur selben besitzenden Einheit. Damit hat jedes Ziel genau eine
   Einheit, bei der es eigenes Ziel ist.

Ein Kurs mit `learningUnitCoverage: "complete"` hat jedes atomare Ziel unter
einer Einheit. `after` nennt nur Geschwister, der Validator prüft es auf dem
Brett des Elternknotens.

**Revisionsnachweise (R2) und Planungsfreigaben** sind in Format 1.4 noch
nicht geregelt. Der Kurs Lineare Algebra braucht keine. Für die drei
Gymnasial-Einheiten (Abschnitt 5) wird das vor S3 entschieden.

## 4. Gespeicherte Kennungen der Lernenden

Lernergebnisse hängen nicht an Einheitenkennungen. Der Kartenstand ist je
Lernendem, Stapelziel und Karte gespeichert (`learner_card_state`). Die
berechneten Kennungen stehen aber an fünf Stellen:

- in gespeicherten Fokussen;
- in Fokussen von Planblöcken;
- im geparkten Einheiten-Einstieg;
- im Umfang einer bereits ausgegebenen Kartenprüfung;
- in Sicherungen, die Lernende als Datei halten.

Deshalb bleibt eine kleine, eingefrorene Übersetzungstabelle dauerhaft
lesbar, ohne Ablaufdatum. Sie bildet die berechneten Fokus- und
Kartenumfangs-Kennungen der 21 Einheiten auf die Knoten-ID ab, also 42
Zeilen. Jeder Leser einer gespeicherten Kennung übersetzt über sie.
Geschrieben wird nur noch die Knoten-ID. Damit entfällt die Frage nach einer
Übergangszeit.

## 5. Was wegfällt und was bleibt

**Im Kurs Lineare Algebra fällt weg:**
- 21 Einträge in `programUnits` (`id`, `kind`, `label`, `labelEn`,
  `order`, bei 20 `parentUnitId`);
- 189 Eigentumszuordnungen in `goalPlacements`;
- beide Felder ganz aus der Datei.

`promise`, `promiseEn`, `revision` und `after` wandern an den Knoten. `after`
nennt dann Ziel-IDs statt Kürzeln. Die 17 kurzen Namen entfallen. Der Titel
von U15 erhält den vollen Namen „… und die schnelle Fourier-Transformation“.

**Im Backend:** In `DeclaredCourseUnits` entfällt der Kurszweig:
- das Lesen der Eigentumszuordnungen;
- die Ahnenkette über `parentUnitId`;
- die Ableitung über gleiche Zielmengen;
- die Berechnung neuer Kennungen.

Kurseinheiten laufen dann durch denselben Weg wie die Einheiten der
Ansichten.

**In Cockpit und Werkzeugen:** Für Kurse entfällt das Lesen von
`programUnits` und `goalPlacements`. Kurseinheiten werden in dasselbe
Kursmodell projiziert, das `viewLearningUnits.ts` heute für Ansichten baut.

**Es bleibt:**
- **Die Gliederungsknoten der Gymnasialkataloge** (`program`, `stage`,
  `year`, `phase`, `exam`) mit ihren Zuordnungen `primary`, `secondary` und
  `assessed`. Sie sind keine Einheiten.
- **Die drei Katalog-Einheiten des Gymnasiums.** Sie haben keinen Knoten
  gleicher Zielmenge: `math-natural-numbers` (7 eigene Ziele),
  `math-dot-product-projection` (2) und `physics-constant-acceleration`
  („Freier Fall schwerer Kugeln“, 4). Zusammen tragen sie fünf
  `coverageReviews`. Das Lernmaterial `he-e1-motion-practice.json` bindet
  die Revision der Physik-Einheit für sechs Ansichten, und die
  Planungsfreigabe (`UnitPlanningRelease.java`) prüft ihre Kennung und
  Revision. Nach der am 13. Dezember 2026 aufgehobenen Zwischenentscheidung vom
  30. November 2026 sollten sie in die hessischen Ansichten umziehen; seit dem
  13. Dezember 2026 gilt: Gymnasialeinheiten bleiben als fachliche Obermenge im
  kanonischen Katalog und wechseln dort in Schritt S3 direkt auf `learningUnit`
  am Katalog-Knoten (mit Kern und Erweiterungen). Bis dahin bleibt ein Leser
  der alten Form, aber nur für genau diese drei Paare aus Landschaft und
  Einheit; jede andere alte Erklärung lehnt der Validator ab. Die beiden
  Mathematik-Einheiten brauchen dafür außerdem einen Einstieg und einen
  verlustfreien Pakettransport.
- **Veröffentlichte Pakete** bleiben lesbar. Neue Pakete lehnen das neue
  Feld ab, wie bei den Ansichten 1.4, bis ein verlustfreier Nachfolger es
  trägt.

## 6. Leser

Nach dem Review sind es diese. Jeder liest danach die neue Form, die drei
Gymnasial-Ausnahmen oder lehnt das Feld ausdrücklich ab:

| Bereich | Dateien |
|---|---|
| Backend | `service/DeclaredCourseUnits.java` und die Leser gespeicherter Kennungen in `service/LearnerService.java`; `landscape/LandscapeService.java` (Lokalisierung der Einheitenschicht); `completion/UnitPlanningRelease.java`; `curriculumpackage/JsonCurriculumPackageLoader.java` |
| Cockpit | `app/src/utils/learningUnitHierarchy.ts`, `learnerNavigation/learnerUnitMapPreview.ts`, `learnerNavigation/learnerUnitMapProjection.ts`, `compositionViewUnits.ts`, `goalBookChapterProjection.ts`, `boardOrder.ts` |
| Werkzeuge | `app/scripts/lib/learningUnitContracts.ts`, `validateLearningUnits.ts`, `lib/viewLearningUnits.ts`, `goalBookModel.ts` (Übungsmaterial je Knoten), `lib/twoLanguageCheck.ts`, `checkUnitPlanningReleases.ts`, `learningUnitLayerProjection.ts`, `fwuOwlSemanticCompiler.ts`, `fwuOwlLearningUnitSemantics.ts` |
| Python | `scripts/curriculum_learning_units.py`, `compile_curriculum_release_model.py`, `validate_curriculum_release_model.py`, `validate_full_standalone_curriculum_package.py`, `reconstruct_json_curriculum_package_from_fwu_owl.py` |
| Verträge | `docs/landscape-runtime.schema.json`, `contracts/curriculum-package/v1.2/compiled-landscape.schema.json` (Ablehnung), Feldreferenz §2.3, Quellkapitel der Graph Definition |
| Fixturen | `declared-unit-course`, `nested-unit-course` |

Zwei Fallen nennt das Review ausdrücklich:
- **Sortierung:** `compositionViewUnits.ts` sortiert eigene Ziele nach ID.
  Für Kurse muss die Reihenfolge des `contains` gelten, sonst rückt in U0
  das Skalarprodukt vor die Verschiebung.
- **Brettreihenfolge:** `report:board-order` liest nur
  Gymnasial-Ansichten. Die 21 Bretter des Kurses werden deshalb eigens
  verglichen.

## 7. Schritte

1. **S1, Leser zuerst.**
   - Alle Leser aus Abschnitt 6 nehmen beide Formen an.
   - Die Einheit hat in beiden Formen die Knoten-ID als einzige Kennung, für
     Fokus und Kartenumfang.
   - Die Übersetzungstabelle aus Abschnitt 4 kommt dazu.
   - Der Kurs selbst ändert sich nicht.
   - Prüfungen:
     - Eine vor dem Deploy ausgegebene Kartenprüfung lässt sich danach
       einreichen.
     - Eine Sicherung von vor S1 mit einem Planblock auf einer Einheit
       lässt sich wiederherstellen.
     - Jeder Fokus bleibt im Klick-Test stehen.
2. **S2, Umstellung des Kurses.**
   - Ein Skript bringt den Kurs in die neue Form; die alten Felder
     entfallen.
   - Golden-Vergleich vorher/nachher:
     - alle 21 Bretter der Lernkarte;
     - beide Ausgaben des Lernzielbuchs (Seiten, Reihenfolge, Übungsmaterial;
       die Kapitelanker wechseln von `unit:u0` zur Knoten-ID);
     - der Kurs-Validator.
   - Sichtbare Änderung: die Namen mit Nummer und der volle Titel von U15.
3. **S3 (aktualisiert am 13. Dezember 2026):** Die drei Gymnasial-Einheiten
   werden im kanonischen Katalog auf `learningUnit` am Katalog-Knoten (mit Kern
   und Erweiterungen) umgestellt, statt wie am 1. Dezember vorgesehen in die
   hessischen Ansichten umzuziehen. Danach bekommt der Product Owner die
   konkrete Liste zum Entfernen der alten Form; erst nach seiner Zusage wird
   sie entfernt.

## 8. Review

Das Review (Codex, nur lesend, 1. Dezember 2026) bestätigt die
Knoten-ID als Kennung und hat sechs Punkte ergänzt, alle hier
eingearbeitet:

- die dritte Kennung (Kartenumfang) und die gespeicherten Kennungen ohne
  Ablaufdatum (Abschnitt 4);
- die Teilung von S1 in Leser und Umstellung (Abschnitt 7);
- die Namen (Abschnitt 2 und 3);
- die Regeln für Knoten mit zwei Eltern und für `after` (Abschnitt 3);
- die vollständige Leserliste mit ihren zwei Fallen (Abschnitt 6);
- die Bindungen der drei Gymnasial-Einheiten (Abschnitt 5).

## 9. Entscheidung

Der Product Owner hat am 1. Dezember 2026 um 14:00 MEZ beide offenen Punkte
bestätigt:

- **Namen:** Die Einheit trägt den Titel ihres Knotens mit Nummer („U1 ·
  …“). Baum, Karte und Lernzielbuch zeigen denselben Namen.
- **Alte Form:** Sie bleibt nur für die drei Gymnasial-Einheiten lesbar, bis
  S3.

Die Umsetzung beginnt mit S1.
