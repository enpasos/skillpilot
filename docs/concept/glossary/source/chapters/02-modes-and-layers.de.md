## Knotentypen (Lernmodi) {#sec:node-types}

Die Struktur eines Ziels zeigt, ob es weitere Ziele enthält. Sein Lernmodus beschreibt, was die lernende Person tut. Siehe [Knotentypen](repo:docs/concept/skill-graph/node-types.md).

### Verstehen (`Understanding`) {unnumbered=true}

*EN: Understanding*

Im Lerngespräch erarbeitet und übt die Person einen Begriff oder ein Verfahren. Ein gesondert gekennzeichnetes Orientierungsziel führt in ein Thema ein. Dabei geht es darum, Interesse zu wecken und den Nutzen zu zeigen.

### Sich merken (`Memorize`) {unnumbered=true}

*EN: Memorize*

Ein Spaced-Repetition-Ziel für Fakten, Vokabeln, Notation oder ausgewählte Formeln. Wer **alle Pflichtkarten** des zugehörigen Stapels im geprüften Abruf (*Verified Recall*) ohne Hilfe beantworten kann, schließt das Ziel ab. Der Abschluss bleibt bestehen, wenn Karten später erneut fällig werden.

### Selbstständig Probleme lösen / Prüfungsknoten (`Exam`) {unnumbered=true}

*EN: Exam*

Eine Prüfungs- oder Übungsaufgabe, die die Person selbstständig löst. Im Zielmodell stehen Prüfungen am Ende eines Lernwegs. Für die Anerkennung eigener Inhaltsziele durch eine Prüfung gelten die [Regeln R1 bis R5](repo:docs/concept/skill-graph/assessment-gated-completion.md). Einheiten mit eigenem Prüfungsvertrag brauchen dafür vollständige, gültige `coverageReviews`. Eine frei gewählte Übung oder Abiturklausur allein begründet keine solche Anerkennung.

### `examData` und Bewertung {unnumbered=true}

*EN: `examData` and scoring* — siehe [Node Types](repo:docs/concept/skill-graph/node-types.md)

`examData` enthält Aufgabe, Musterlösung und Bewertungsraster. Die Summe der Punkte aus den einzelnen Schritten zählt bis höchstens `maxPoints`. Ab `passingPoints` gilt die Prüfung als bestanden. Erst dann erhält die Person den Nachweis für das Prüfungsziel. `coveredGoalIds` nennt die Ziele, deren Anwendung die Aufgabe laut Autorenteam prüft. Das fachliche Review untersucht, ob diese Leistung zum Bestehen tatsächlich erforderlich ist.

### Prüfungsmodus (`Exam Mode`) {unnumbered=true}

*EN: Exam Mode* — siehe [Node Types](repo:docs/concept/skill-graph/node-types.md)

Der Laufzeitmodus, in dem der KI-Coach als neutrale Prüfungsaufsicht agiert: Die Aufgabe wird unverändert gestellt, während der Bearbeitung werden keine inhaltlichen Hinweise gegeben, eine vollständige Abgabe wird Schritt für Schritt bewertet, und erst danach kehrt die begleitende Coach-Rolle zurück.

### Kartei und Wiederholungsplanung (`SRS` / `SM-2`) {unnumbered=true}

*EN: SRS and SM-2* — siehe [Node Types](repo:docs/concept/skill-graph/node-types.md)

Zeitgesteuerte Wiederholungsplanung nach dem SuperMemo-2-Algorithmus. Jede Karte führt `interval`, `repetition`, Leichtigkeit `ef` und `nextReview`. Eine Karte ist **fällig**, sobald `nextReview <= now` gilt oder noch kein Kartenstatus vorliegt.

### Geprüfter Abruf (`Verified recall`) {unnumbered=true}

*EN: Verified recall* — siehe [Node Types](repo:docs/concept/skill-graph/node-types.md)

Der Coach zeigt zunächst die Vorderseite einer Karte. Die Person antwortet ohne Hilfe. Erst danach ruft der Coach die erwartete Antwort ab und erfasst `passed` oder `failed`. Der Abruf liefert den Nachweis für die Karte. Beim Üben passt sich der Wiederholungsplan an.

---

## Strukturschichten und Projektion {#sec:structure-layers}

### Schichtenmodell {unnumbered=true}

*EN: Layer model* — siehe [General Goal System and Migration](repo:docs/concept/skill-graph/general-goal-system-and-migration.md)

Die fünf Schichten beantworten unterschiedliche Fragen zur Struktur eines Curriculums.

:::table{cols="3.6cm,5.2cm,X"}
| Schicht | Inhalt | Beispiel |
| --- | --- | --- |
| Zielschicht (*Goal layer*) | überprüfbare Kompetenzen und fachliche Cluster | „lineare Funktionen verknüpfen“ |
| Einheits- & Programmschicht (*Unit & program layer*) | kanonische Einheits-Cluster, gemeinsame Landesplaneinheiten sowie `programUnits` | `SekI`/`SekII`, `Jahrgang 8`, `Q1`, fachliche Einheit |
| Platzierungsschicht (*Placement layer*) | Landesplan-Verortung (*geführt in* vs. *steht in*) sowie `goalPlacements` | „geführt in Q1, vorbereitet am frühesten Bedarf“ |
| Kompetenzachsen (*Competency-axis layer*) | Taxonomieeinträge | `K1 Mathematisch argumentieren` |
| Projektions- & Kartenschicht (*Projection & map layer*) | Lernzielbaum und Lernkarte aus Landesplänen / `.view.json` | `DE-BY / Gymnasium / G9 / SekII / Mathematik / LK` |
:::

### Programmeinheit {unnumbered=true}

*EN: Program unit* — siehe [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

Eine Programmeinheit gliedert ein Bildungsangebot, etwa in Jahrgänge, Halbjahre oder Module. `parentUnitId` und `order` geben Ort und Reihenfolge im Programmbaum an. Im älteren Paketvertrag 1.2 kann ein Eintrag in `programUnits` mit der Art `learningUnit` auch eine Lerneinheit erklären.

### Lerneinheit (`LearningUnit`) {unnumbered=true}

*EN: Learning unit* — siehe [Lerneinheiten](repo:docs/concept/skill-graph/learning-units.md) und [Einheitsordnung (§11.5)](repo:docs/concept/skill-graph/learning-unit-progression.md)

Eine Lerneinheit bildet einen zusammenhängenden Abschnitt des Lernwegs. Sie kann eigene Ziele und Untereinheiten enthalten. Ihr Abschluss ergibt sich aus den eigenen Pflichten und den Pflichten der Untereinheiten im jeweiligen Umfang. SkillPilot speichert dafür keinen eigenen Beherrschungswert.

In einer Gymnasialsicht bildet jeder Abschnitt mit mindestens einem regulären Ziel eine Einheit. Fehlt für ein gewähltes Fach die passende Sicht, übernehmen die entsprechenden Katalogknoten diese Rolle. Ein Fach, das nur Voraussetzungen liefert, bringt seine benötigten Ziele ein. Eine ausdrückliche Erklärung über `learningUnit` ergänzt Lernversprechen und Revision. Der Kurs Lineare Algebra erklärt seine Einheiten direkt an den Katalogknoten. E1–E4 beschreiben die angestrebte Gliederung und Reihenfolge. Die Prüfung bestehender Sichten unterscheidet dabei Fehler und Hinweise.

### Zielplatzierung (`Goal placement`) {unnumbered=true}

*EN: Goal placement* — siehe [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

Eine Zielplatzierung gibt an, wo ein Lernziel in einem bestimmten Kontext steht. Bei Programmeinheiten hält `goalPlacements` die Zuordnung fest (`primary`, `secondary`, `assessed`). Im Paketvertrag 1.2 bezeichnet `own` ein eigenes Ziel einer Lerneinheit. Die fachliche Gliederung über `contains` und die Ziel-ID bleiben bei einer anderen Platzierung erhalten.

### Kompetenzachse {unnumbered=true}

*EN: Competency axis* — siehe [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

Eine orthogonale Taxonomiesicht aus `competencyCatalog` und `competencyRefs`, etwa Prozesskompetenzen `K1`–`K6`. Solche übergreifenden Kompetenzfamilien sind Taxonomieeinträge, weder Lernziele noch Programmeinheiten.

### Kompositionssicht (`Composition view`) {unnumbered=true}

*EN: Composition view* — siehe [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

Eine Kompositionssicht ordnet für einen bestimmten Kontext die Abschnitte und verweist auf Ziele oder Teilbäume im gemeinsamen Katalog. Ziele und Voraussetzungen bleiben dort definiert. Für die lernende Person berücksichtigt das Backend zusätzlich die gespeicherte Kurswahl und die Regeln für die Platzierung von Aufgaben.

### Kanonische Teilbaumreferenz {unnumbered=true}

*EN: Canonical subtree reference* — siehe [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

Ein Verweis aus einer Kompositionssicht auf eine geprüfte Cluster-Wurzel des kanonischen Graphen; die Inhalte bleiben im kanonischen Modell. Innerhalb eines kompilierten Sichtbaums müssen expandierte Teilbaumreferenzen paarweise disjunkt sein.

### Projektionsrolle (`projectionRole`) {unnumbered=true}

*EN: Projection role* — siehe [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

`projectionRole` gibt für einen Verweis in einer Kompositionssicht an, welche Rolle das Ziel dort hat. Der Standardwert ist `target`.

- `target` kennzeichnet ein reguläres Ziel der Sicht. Nach der persönlichen Auswahl zählt es zu den Ausgangszielen.
- `prerequisiteOnly` kennzeichnet eine Voraussetzung. Sie zählt in dieser Sicht als Vorbereitung. Wenn ein gewähltes Ziel sie benötigt, gehört sie zur persönlichen Lernbasis und kann dort erarbeitet werden.

Die Rolle ergibt sich aus dem Verweis. Ein direkter `goalEntry` hat Vorrang vor einem Teilbaum, ein tieferer Teilbaum vor einem übergeordneten. Bei gleicher Genauigkeit gilt `target`.

### Gültigkeit / Anwendbarkeit (`Applicability`) {unnumbered=true}

*EN: Applicability* — siehe [Node Types](repo:docs/concept/skill-graph/node-types.md) und [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Optionale kompilierte Zielmetadaten, die Filterdimensionen (`jurisdiction`, `schoolForm`, `stage`, `durationModel`, `courseProfile`, …) auf die zulässigen Werte abbilden. Eine nicht gesetzte Dimension gilt als unbeschränkt. `applicability` ist kein Knotentyp und erzeugt niemals Elternkanten; sie blendet Ziele in gefilterten Sichten lediglich ein oder aus.

### Gültigkeits-Override (`Applicability override`) {unnumbered=true}

*EN: Applicability override* — siehe [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Prüfmetadaten unter `extendedData.applicabilityOverrides`, die dokumentieren, welche aktiven Gültigkeitswerte durch eine ausdrücklich begründete Ausnahme statt durch gewöhnliche Quellenableitung ergänzt wurden. Sie dienen dem Audit; zur Laufzeit zählt weiterhin die kompilierte `applicability`.

### Einstiegskontext (`Entry scope`) {unnumbered=true}

*EN: Entry scope* — siehe [General Goal System and Migration](repo:docs/concept/skill-graph/general-goal-system-and-migration.md)

Die kleine Menge kontextueller Eingrenzungen vor der Inhaltsnavigation: Schulform, Stufe, Bundesland, Dauermodell, Kursprofil, aktueller Jahrgang oder Phase. Der Einstiegskontext wirkt als Abfrage- und Navigationsfilter und erzwingt niemals eine Duplizierung von Lernzielen.

### Aufgelöster Kontext (`Resolved scope`) {unnumbered=true}

*EN: Resolved scope* — siehe [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

Eine vollständig bestimmte Kombination wie `DE-HE / Gymnasium / G9 / SekII / Mathematik / LK`. Standardbäume, Einmalvorkommen und Abdeckungsprüfungen beziehen sich stets auf genau einen aufgelösten Kontext.

### Standardbaum (`Default tree`) {unnumbered=true}

*EN: Default tree* — siehe [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

Der Baum, den eine Person für den aufgelösten Kontext sieht. Jedes sichtbare Ziel erscheint höchstens einmal. Wo es steht, ergibt sich aus den Strukturdaten und den geltenden Platzierungsregeln.

### Inhaltsbaum, Programmbaum, Kompetenzsicht {unnumbered=true}

*EN: Content tree, program tree, competency view* — siehe [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

Die drei klassischen Sichtfamilien mit jeweils eindeutiger Strukturquelle (`contains` für Inhalt, `programUnits` + `goalPlacements` für Programm, `competencyCatalog` + `competencyRefs` für Kompetenzachsen), ergänzt um den kontextspezifischen Lernzielbaum und die Lernkarte.

### Lernzielbaum und Lernkarte {unnumbered=true}

*EN: Goal tree and learner map* — siehe [View Projection and Goal Placement](repo:docs/concept/skill-graph/view-projection-and-goal-placement.md)

Beide Darstellungen beruhen auf demselben Lernumfang. Der **Lernzielbaum** zeigt die Gliederung bis zu den einzelnen Zielen. Die **Lernkarte** zeigt die direkten Kinder der geöffneten Einheit. Ihre Pfeile machen die Reihenfolge der Geschwister und den Bedarf zwischen ihren Zielen sichtbar.

### `phase` {unnumbered=true}

*EN: `phase`* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

Kompatibilitätsmetadaten (`E`, `Q1`–`Q4`, …) für Badges, Filter oder vorläufige Standardzuordnungen (`canonicalDefault`), solange ein Landesbeleg fehlt. `phase` ist ausdrücklich **keine** kanonische Graphsemantik, ersetzt keinen Quellenbeleg und begründet niemals eine Elternschaft.

### `ALL`-Platzhalter {unnumbered=true}

*EN: `ALL`* — siehe [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Ein reiner Abfrage-Platzhalter mit der Bedeutung „diese Dimension bei der Kontextauflösung nicht einschränken“. `ALL` darf niemals als gespeicherter Gültigkeits- oder Platzierungswert serialisiert werden.
