# Kurseinheiten am Katalog-Knoten: Konzept, 1. Dezember 2026

**Stand: 1. Dezember 2026, 14:30 MEZ.** Die Richtung hat der Product Owner am
1. Dezember 2026 gewählt: Eine Kurseinheit wird an ihrem Katalog-Knoten
erklärt, so wie eine Ansicht im Format 1.4 ihre Einheiten an einem
Strukturknoten erklärt. Dieses Papier legt die Form, die Leser, die
Schritte und die Liste dessen vor, was wegfällt. Gebaut ist noch nichts. Die
Zahlen sind an `main@c11f5251f3` gemessen.

## 1. Anlass

Am 1. Dezember 2026 verschwand in Produktion der Fokus auf jeder Einheit des
Kurses Lineare Algebra sofort aus dem Baum (behoben mit #306). Der Grund:
Eine Kurseinheit war zweimal beschrieben, und ihre Kennung wurde nicht
festgelegt, sondern berechnet.

- **Erste Beschreibung:** Der Katalog-Knoten (`contains`) ist die Einheit, die
  der Baum zeigt.
- **Zweite Beschreibung:** ein Eintrag in `programUnits` mit den
  Eigentumszuordnungen in `goalPlacements`.
- **Die Kennung:** Das Backend gab der zweiten Beschreibung eine eigene,
  berechnete Kennung. Den zugehörigen Knoten fand es nur über die Gleichheit
  der Zielmengen.

#306 macht den Knoten zur Kennung der Einheit. Die Zuordnung bleibt aber
abgeleitet. Weicht ein Kurs später davon ab, fällt die Einheit still auf die
berechnete Kennung zurück, und der Fehler wäre wieder da.

## 2. Messung am Kurs Lineare Algebra

Der Katalog trägt die ganze Einheitenstruktur bereits selbst:

| Vergleich zwischen `programUnits`/`goalPlacements` und dem Knoten | Abweichungen |
|---|---|
| Einheiten mit genau einem Knoten gleicher Zielmenge | 21 von 21 |
| Knoten, die keine Einheit sind | 0 von 21 |
| Eigene Ziele einer Einheit = direkte atomare Kinder des Knotens | 0 |
| `parentUnitId` = umschließender Knoten | 0 |
| `order` = Reihenfolge im `contains` des Elternknotens | 0 |
| Einstieg = erstes Kind des Knotens, einziges eigenes Orientierungsziel | 21 von 21 |

Nur vier Angaben stehen allein in `programUnits`: `promise`, `promiseEn`,
`revision` und `after` (16 Einheiten).

## 3. Die Form

Ein Knoten eines Kurses wird durch ein Objekt zur Einheit, wie ein
Strukturknoten einer Ansicht im Format 1.4:

```json
{ "id": "0910a75b-…", "type": "cluster", "title": "U0 · Auffrischung: Rechnen mit Vektoren",
  "titleEn": "U0 · Vector arithmetic refresher",
  "learningUnit": { "promise": "…", "promiseEn": "…", "revision": "2026-11-30-v1" },
  "contains": [ … ] }
```

Alles Übrige wird aus dem Katalog gelesen, nach denselben Regeln wie bei
einer Ansicht:

| Angabe einer Einheit | Im Katalog |
|---|---|
| Kennung | die Ziel-ID des Knotens, eine stabile Katalog-ID |
| Titel | `title` und `titleEn` des Knotens |
| Elterneinheit | der nächste umschließende Knoten mit `learningUnit` |
| Reihenfolge | die Stelle im `contains` des Elternknotens; dazu `learningUnit.after` mit den IDs der Geschwistereinheiten (Regel B9: nur Reihenfolge) |
| Eigene Ziele | die atomaren Ziele unter dem Knoten und unter keinem tieferen Knoten mit `learningUnit` |
| Einstieg | das eine eigene Orientierungsziel, als erstes Kind des Knotens. Es gibt kein Feld dafür. |
| `learningUnitCoverage` | bleibt die Angabe an der Wurzel der Landschaft |

Bei einer Ansicht steht die Geschwisterreihenfolge am Elternknoten
(`childOrder.after`, seit Format 1.2), weil sie dort für alle
Strukturknoten gilt. Ein Katalogziel hat kein solches Feld. Deshalb steht
`after` hier in der Erklärung der Einheit selbst. Die Bedeutung ist dieselbe.

**Regeln.** Es gelten die Regeln 1 bis 3 der Ansichten 1.4 (zusammenhängend,
Einstieg, ein Ort) und unverändert der Einheiten-Validator (E1 bis E4, R1,
R3, R4, `LU-E2`). „Ein Ort“ heißt hier: Ein Ziel liegt unter höchstens
einem Knoten mit `learningUnit`, an dem es eigenes Ziel ist. Ein Kurs mit
`learningUnitCoverage: "complete"` hat jedes atomare Ziel unter einer
Einheit.

## 4. Was wegfällt

**Im Kurs Lineare Algebra:**
- 21 Einträge in `programUnits` (jeweils `id`, `kind`, `label`, `labelEn`
  und `order`; `parentUnitId` bei 20 von ihnen);
- 189 Eigentumszuordnungen in `goalPlacements`;
- beide Felder entfallen damit ganz aus der Datei.

`promise`, `promiseEn`, `revision` und `after` wandern an den Knoten.

**Im Backend:**
- **`DeclaredCourseUnits`:** Der Kurszweig entfällt, nämlich das Lesen der
  Eigentumszuordnungen, die Ahnenkette über `parentUnitId`, die Ableitung
  über gleiche Zielmengen und die berechneten Kennungen. Kurseinheiten
  laufen dann durch denselben Weg wie die Einheiten der Ansichten.
- **Gespeicherte Fokusse unter der berechneten Kennung**
  (27. November bis 1. Dezember) werden noch eine Übergangszeit gelesen und
  umgeschrieben. Danach fällt auch diese Lesehilfe weg.

**Im Cockpit und in den Werkzeugen:** Für Kurse entfällt das Lesen von
`programUnits` und `goalPlacements`. Betroffen sind die Lernkarte, der
Baum, die Kapitel des Lernzielbuchs und der Einheiten-Validator. Sie lesen
Kurseinheiten über eine Projektion in dasselbe Kursmodell, das
`viewLearningUnits.ts` heute für Ansichten baut.

**In den Testfixturen:** `declared-unit-course` und `nested-unit-course`
gehen in die neue Form über.

## 5. Was bleibt

- **Die Gliederungsknoten der Gymnasialkataloge** (`program`, `stage`,
  `year`, `phase`, `exam`) und ihre Zuordnungen `primary`, `secondary`
  und `assessed` sind keine Einheiten und bleiben unverändert.
- **Die drei Katalog-Einheiten des Gymnasiums** haben keinen Knoten gleicher
  Zielmenge: zwei in Mathematik (`math-natural-numbers`,
  `math-dot-product-projection`) und eine in Physik
  (`physics-constant-acceleration`, „Freier Fall schwerer Kugeln“). Nach
  der Entscheidung vom 30. November 2026 gehören sie in die hessischen
  Ansichten. Dorthin können sie erst, wenn Regel 4 der Ansichten 1.4 die
  hessischen GK/LK-Paare annimmt. Bis dahin bleibt die alte Form mit
  `programUnits` für genau diese drei lesbar. Der Validator lehnt sie für
  jede andere Landschaft ab.
- **Pakete** lehnen das neue Feld ab, wie bei den Ansichten 1.4, bis ein
  verlustfreier Nachfolger es trägt.

## 6. Schritte

1. **S1, ein PR.**
   - Den Vertrag ergänzen: Schema der Landschaft, Feldreferenz §2.3 und die
     Quellkapitel der Graph Definition.
   - Alle Leser stellen auf die neue Form um: Validator, Backend, Lernkarte
     und Baum, Lernzielbuch.
   - Ein Skript bringt den Kurs Lineare Algebra in die neue Form; der Kurs
     verliert dabei beide alten Felder.
   - Prüfungen:
     - Alle 21 Einheiten haben als Kennung ihren Knoten.
     - Der Klick-Test im Cockpit lässt jeden Fokus stehen.
     - Die Brettreihenfolge (`report:board-order`) ist gleich.
     - Das Lernzielbuch hat dieselben Seiten in derselben Reihenfolge.
     - Ein Fokus, der unter der berechneten Kennung gespeichert wurde, wird
       umgeschrieben.
   - Keine Lernergebnisse ändern sich, keine Kennung eines Ziels ändert sich.
2. **S2:** Die drei Gymnasial-Einheiten ziehen in die hessischen Ansichten
   um, sobald Regel 4 es zulässt. Danach bekommt der Product Owner die
   konkrete Liste zum Entfernen der alten Form (Leser, Schema, Tests); erst
   nach seiner Zusage wird sie entfernt.
3. **S3, nach einer Übergangszeit:** Die Lesehilfe für berechnete Kennungen
   entfällt.

## 7. Offene Punkte für den Product Owner

- **Übergangszeit für gespeicherte berechnete Kennungen:** Vorschlag bis
  zum 31. Dezember 2026.
- **Die alte Form für die drei Gymnasial-Einheiten bis S2:** Vorschlag ja,
  wie in Abschnitt 5.
