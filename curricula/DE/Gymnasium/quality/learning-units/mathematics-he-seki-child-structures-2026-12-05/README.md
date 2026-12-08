# Hessen · Mathematik Sekundarstufe I (G9)

Die fünf hessischen Mathematikansichten mit der Sekundarstufe I nach G9 gliedern zwölf ihrer Abschnitte erstmals in fachliche Kinder: die Sek-I-Ansicht `de-he-seki-g9` (S), die stufenübergreifenden Ansichten für G9 `de-he-gk-g9` und `de-he-lk-g9` (G/L) und die Ansichten ohne Dauermodell `de-he-gk` und `de-he-lk` (g/l). Der Schnitt folgt den Themen des [hessischen Lehrplans Mathematik G9](../../../input/HE/lower-secondary/g9-mathematik.pdf) (Druckseiten 10 bis 41) und des [Kerncurriculums Sekundarstufe I](../../../input/HE/lower-secondary/kerncurriculum_mathematik_gymnasium.pdf) (Kapitel 7.3, Druckseiten 27 bis 29). Die Abschnitte sind 5.1, 5.2, 6.1, 6.2, 7.1, 8.1, 8.2, 9.2, 10.3, 10.1, 10.2 und 10.4. Die Gruppendatei `app/scripts/config/math-he-seki-groups.json` nennt 55 Kinder; gebaut werden in S 52, in G/L 48 und in g/l 48. Zwölf Trigonometrieziele wechseln aus 10.1 und 10.3 nach 10.4. Die G8-Ansichten `de-he-seki-g8`, `de-he-gk-g8` und `de-he-lk-g8` sind unverändert, der Katalog ebenso.

## Zähldefinitionen

- **Verständnisziel:** ein atomares Ziel, das weder Prüfungsaufgabe noch Kartensatz ist (wie `atomicGoalKind` in `app/src/utils/taskUnitPlacement.ts`). Orientierungsziele zählen mit.
- **Reguläres Ziel:** ein Ziel mit der Rolle `target`, das für den Kurs der Ansicht gilt. **Vorbereitung:** ein Eintrag mit der Rolle `prerequisiteOnly`.
- **Verfasster Ort:** die Struktur, unter der ein Eintrag in der Ansichtsdatei steht. So lesen Autorensicht, Lernzielbuch, Pakete und `validate:composition-views` die Ansicht.
- **Lernort:** die Einheit, in der die lernende Person einen Eintrag findet. Für Ziele ist er der verfasste Ort. Für Aufgaben bestimmt ihn die Aufgabenregel vom 3. Dezember 2026; die Aufgaben selbst bleiben verfasst, wo sie stehen, meist in den Übungen eines Jahrgangs (`he-lower-<n>-exercises`) oder in den Prüfungsteilen der Ansichten ohne Dauermodell (`he-assessment-part-j<n>`).
- **Lesart der Planblöcke:** Lernersicht mit der Kursregel der Aufgaben (#398), wie das Backend einen Abschnitt auswählt.

Wo nichts anderes steht, zählen Ziele nach Lernort, also gleich nach verfasstem Ort, und Aufgaben nach Lernort.

## Kinder je Abschnitt

Reguläre Verständnisziele einschließlich der Kinder und Aufgaben mit diesem Lernort (die Aufgabenregel legt sie an das Ende genau dieses Kindes oder Abschnitts), je S / G und L / g und l. G und L zählen gleich, ebenso g und l. Ein Strich heißt: Das Kind entsteht in dieser Ansicht nicht, weil es dort kein reguläres Verständnisziel des Kurses hält.

| Abschnitt und Kinder | Verständnisziele | Aufgaben am Lernort |
|---|---|---|
| 5.1 Zahlbereiche – Natürliche Zahlen | 40 / 40 / 40 | 1 / 1 / 2 |
| ↳ Natürliche Zahlen: Stellenwerte, Zahlenstrahl und Runden | 5 / 5 / 5 | 2 / 2 / 2 |
| ↳ Grundrechenarten und ganze Zahlen | 6 / 6 / 6 | 1 / 1 / 1 |
| ↳ Rechengesetze, Umkehroperationen und einfache Gleichungen | 7 / 7 / 7 | 1 / 1 / 1 |
| ↳ Teilbarkeit, Bruchzahlen und rationale Zahlen | 5 / 5 / 5 | 0 / 0 / 0 |
| ↳ Anzahlen bestimmen und in Diagrammen darstellen | 4 / 4 / 5 | 1 / 1 / 1 |
| ↳ Größen, Dreisatz und Prozente | 5 / 5 / 5 | 0 / 0 / 0 |
| ↳ Daten auswerten: Kenngrößen, Boxplots und Laplace-Experimente | 8 / 8 / 7 | 2 / 2 / 0 |
| 5.2 Geometrie – Grundformen und Grundbegriffe | 22 / 22 / 21 | 1 / 1 / 1 |
| ↳ Koordinatensystem und Lagebeziehungen von Geraden | 5 / 5 / 5 | 0 / 0 / 0 |
| ↳ Zeichnen und Konstruieren mit Geodreieck und Zirkel | 6 / 6 / 6 | 0 / 0 / 0 |
| ↳ Ebene Figuren: Vierecke, Umfang und Flächeninhalt | 5 / 5 / 4 | 1 / 1 / 0 |
| ↳ Quader und Würfel: Volumen und Oberflächeninhalt | 6 / 6 / 6 | 2 / 2 / 2 |
| 6.1 | 15 / 15 / 16 | 0 / 0 / 0 |
| ↳ Bruchzahlen und Dezimalbrüche darstellen und vergleichen | 7 / 7 / 7 | 0 / 0 / 0 |
| ↳ Rechnen mit rationalen Zahlen und Sachaufgaben | 7 / 7 / 7 | 1 / 1 / 1 |
| ↳ Muster und dynamische Zusammenhänge | 1 / 1 / 2 | 0 / 0 / 0 |
| 6.2 | 11 / 11 / 13 | 1 / 1 / 0 |
| ↳ Winkel, Kongruenz und Ähnlichkeit | 6 / 6 / 6 | 0 / 0 / 1 |
| ↳ Flächeninhalte, Netze und Schrägbilder | 4 / 4 / 5 | 0 / 0 / 0 |
| ↳ Achsen- und Punktspiegelungen konstruieren | – / – / 2 | – / – / 1 |
| ↳ Strahlensatz: Grenzen der Umkehrung | 1 / 1 / – | 0 / 0 / – |
| 7.1 | 22 / 22 / 22 | 0 / 0 / 0 |
| ↳ Zuordnungen und proportionale Funktionen | 6 / 6 / 6 | 1 / 1 / 0 |
| ↳ Variablen und Terme | 6 / 6 / 6 | 0 / 0 / 0 |
| ↳ Antiproportionale Zuordnungen und Hyperbeln | 5 / 5 / 5 | 1 / 1 / 0 |
| ↳ Prozent- und Zinsrechnung | 2 / 2 / 2 | 1 / 1 / 0 |
| ↳ Zinssatz, Rate und Laufzeit tabellarisch bestimmen | 3 / 3 / 3 | 1 / 1 / 0 |
| 8.1 | 38 / 37 / 35 | 1 / 1 / 0 |
| ↳ Terme, lineare Gleichungen und Ungleichungen | 8 / 8 / 8 | 2 / 2 / 1 |
| ↳ Bruchterme und Bruchgleichungen | 6 / 6 / 6 | 0 / 0 / 0 |
| ↳ Lineare Funktionen und lineare Gleichungssysteme | 7 / 6 / 7 | 1 / 1 / 0 |
| ↳ Quadratwurzeln, quadratische Gleichungen und Scheitelpunkte | 4 / 4 / 3 | 2 / 2 / 1 |
| ↳ Quadratische Funktionen und ihre Darstellungsformen | 4 / 4 / 4 | 0 / 0 / 0 |
| ↳ Nullstellen und Anwendungen quadratischer Funktionen | 3 / 3 / 1 | 2 / 2 / 1 |
| ↳ Termwerte und Verhältnisgleichungen | 3 / 3 / 3 | 0 / 0 / 0 |
| ↳ Hyperbeln und Parabeln vertiefen | 3 / 3 / 3 | 3 / 3 / 2 |
| 8.2 | 13 / 9 / 9 | 0 / 0 / 0 |
| ↳ Dreiecke, Kreis und Thalessatz | 3 / 3 / 3 | 0 / 0 / 0 |
| ↳ Beweisen an Figuren | 4 / – / – | 0 / – / – |
| ↳ Prismen darstellen und berechnen | 3 / 3 / 3 | 0 / 0 / 0 |
| ↳ Kreistangenten und Ortslinien konstruieren | 3 / 3 / 3 | 0 / 0 / 0 |
| 9.2 | 13 / 9 / 9 | 0 / 0 / 0 |
| ↳ Irrationale und reelle Zahlen | 3 / 3 / 3 | 0 / 0 / 0 |
| ↳ Rechnen mit Quadratwurzeln | 4 / 4 / 4 | 0 / 0 / 0 |
| ↳ Direkte Beweise führen und darstellen | 2 / – / – | 0 / – / – |
| ↳ Kubikwurzeln und wurzelfreie Nenner | 2 / 2 / 2 | 0 / 0 / 0 |
| ↳ Fallunterscheidung und Widerspruchsbeweis | 2 / – / – | 0 / – / – |
| 10.3 | 10 / 10 / 12 | 0 / 0 / 0 |
| ↳ Pyramide und Kegel: Darstellung, Oberfläche und Volumen | 7 / 7 / 7 | 1 / 1 / 1 |
| ↳ Kugel und Rotationskörper | 3 / 3 / 3 | 2 / 2 / 2 |
| ↳ Punkte im räumlichen Koordinatensystem | – / – / 1 | – / – / 0 |
| ↳ Geraden und Strecken im Raum | – / – / 1 | – / – / 0 |
| 10.1 | 11 / 8 / 5 | 0 / 0 / 0 |
| ↳ Potenzen mit rationalen Exponenten und Potenzgleichungen | 2 / 2 / 2 | 0 / 0 / 0 |
| ↳ Wurzelfunktionen und Umkehrfunktionen | 3 / – / – | 0 / – / – |
| ↳ Ganzrationale Funktionen | 3 / 3 / 2 | 2 / 2 / 1 |
| ↳ Wurzelgleichungen und Substitution | 2 / 2 / – | 1 / 1 / – |
| ↳ Graphen ganzrationaler Funktionen deuten | 1 / 1 / 1 | 1 / 1 / 1 |
| 10.2 | 14 / 12 / 6 | 0 / 0 / 0 |
| ↳ Exponentielles Wachstum und Exponentialfunktionen | 8 / 6 / 4 | 6 / 6 / 4 |
| ↳ Logarithmen und Wachstumsmodelle | 6 / 6 / 2 | 6 / 6 / 2 |
| 10.4 | 20 / 19 / 13 | 0 / 0 / 0 |
| ↳ Trigonometrie in Dreiecken und Körpern | 6 / 6 / 6 | 2 / 2 / 2 |
| ↳ Bogenmaß und Einheitskreis | 5 / 4 / 3 | 1 / 1 / 0 |
| ↳ Sinus- und Kosinusfunktion und periodische Vorgänge | 6 / 6 / 4 | 3 / 3 / 2 |
| ↳ Trigonometrische Beziehungen herleiten | 3 / 3 / – | 3 / 3 / – |

Die Abschnittsbezeichnungen stehen wie in den Ansichten. Kein Kind hält mehr als acht Verständnisziele. Im verfassten Ort stehen in den zwölf Abschnitten Einträge mit der Rolle Ziel und Vorbereitung so: S 222/9, G und L 207/6, g und l 194/26, vor und nach dem Schnitt gleich. Jede Ansicht behält ihre Einträge Ziel für Ziel mit Rolle und Lernort-Merkmal, als Multimenge über die ganze Ansicht. Keine Abschnittskennung entfällt, und jede Kindkennung setzt die Kennung ihres Abschnitts fort. Die Vorbereitungen ohne eigenes Kind bleiben lose am Abschnitt vor seinen Kindern (W5): neun in S, sechs in G und L, elf in g und l, davon drei in 10.4. Eine Vorbereitung, deren Ziel die Gruppendatei einem gebauten Kind zuordnet, steht in diesem Kind; so liegen in g und l `46bdcc16`, `82597dfb` und `895a60ea` als Vorbereitungen in ihren 10.4-Kindern.

Gezählt werden die Aufgaben der Lernersicht, die an einen Jahrgang der Sekundarstufe I gebunden sind: Ihr verfasster Abschnitt oder ihre Einheit ist ein Jahrgang 5 bis 10 oder liegt darunter, Übungen und Prüfungsteile eingeschlossen. In S, G und L sind es je 74: 65 gehen an das Ende eines Kindes oder Abschnitts, 9 schließen die Einheit darüber ab. In g und l sind es je 77: 41 gehen an das Ende eines Kindes oder Abschnitts, 7 schließen die Einheit darüber ab, 23 bleiben am verfassten Ort und 6 prüfen kein reguläres Ziel. 44 davon stehen in den Prüfungsteilen `he-assessment-part-j6` bis `he-assessment-part-j10`; 20 von ihnen bleiben dort (17 nach Regel `stays`, 3 nach `staysNoExaminedGoal`). Diese Zahlen sind vor und nach dem Schnitt gleich. Die erste Fassung dieses Protokolls zählte in g und l nur 57: Ihr Filter las nur Kennungen der Abschnitte und Jahrgänge und ließ genau diese 20 aus. Die Zahlen in [`seki.actual.json`](seki.actual.json) sind mit dem berichtigten Filter neu erzeugt. Die Einheit ändert sich für 53 Aufgaben in S, G und L und für 30 in g und l: meist liegt die Aufgabe jetzt am Ende eines Kindes ihres bisherigen Abschnitts, `4d46f8c4` und für G9 `a8dfd3ce` und `967e0b4a` folgen ihren Zielen in ein Kind von 10.4. Beispiele, die `app/scripts/testTaskUnitPlacement.ts` exakt prüft (Regel, verfasster Abschnitt, Einheit):

- `c82e4a0a` „Aufgabe 7 (Jahrgangsstufe 7)“ geht in S, G und L ans Ende von „Daten auswerten“ in 5.1 (W1); in g und l bleibt sie in `he-assessment-part-j7`.
- `311ab2f2` und `0fdb553b` prüfen Ziele mehrerer Kinder und gehen ans Ende von 5.1 und 5.2 (Regel `moves`), `df9ecf0f` ebenso in S, G und L ans Ende von 8.1; in g und l bleibt sie in `he-assessment-part-j8`.
- `8a360e18` „Aufgabe 3 (Jahrgangsstufe 9)“ geht in S, G und L ans Ende von 6.2. In g und l prüft sie dort nur `2041f4ec` und geht ans Ende von „Winkel, Kongruenz und Ähnlichkeit“.
- `4d46f8c4` und `105027ea` liegen in allen fünf Ansichten am Ende von „Trigonometrie in Dreiecken und Körpern“.
- In S, G und L liegen `a8dfd3ce` am Ende von „Bogenmaß und Einheitskreis“, `967e0b4a` am Ende von „Sinus- und Kosinusfunktion …“ und `17e73e5b`, `a68fcfd9`, `aca3f4d8` am Ende von „Trigonometrische Beziehungen herleiten“. In g und l prüfen `a8dfd3ce` und `967e0b4a` nur Vorbereitungen und bleiben in `he-lower-10-exercises`; die drei anderen sind dort selbst Vorbereitungen.

## Zwölf Wechsel nach 10.4

Die amtliche Zeile entscheidet den Ort (W2). Aus 10.1 wechseln `302a857d`, `46bdcc16`, `82597dfb`, `895a60ea` und `a6c8db0a`, aus 10.3 `71a483ba`, `97b3232d`, `8d30d241`, `c8818eae`, `53b47494`, `e663cc67` und `6c122f0e`. 10.4 hat vier Kinder in dieser Reihenfolge:

1. „Trigonometrie in Dreiecken und Körpern“: `71a483ba`, `97b3232d`, `e663cc67`, `0c8c1ae9`, `786ae588`, `6c122f0e`;
2. „Bogenmaß und Einheitskreis“: `8d30d241`, `c8818eae`, `53b47494`, `82597dfb`, `cdf49335`;
3. „Sinus- und Kosinusfunktion und periodische Vorgänge“: `302a857d`, `46bdcc16`, `5d17ebb4`, `895a60ea`, `a6c8db0a`, `7f11ffe0`;
4. „Trigonometrische Beziehungen herleiten“: `d9725eb6`, `674baaa8`, `4cba85d3`.

Die Folge kommt aus direkter Nachfrage: `82597dfb` verlangt `71a483ba`, `302a857d` verlangt `53b47494`, `d9725eb6` verlangt `5d17ebb4`. In g und l entsteht das vierte Kind nicht, weil seine drei Ziele dort Vorbereitungen ohne Lernort sind; sie bleiben lose in 10.4. Acht der zwölf tragen eine Zeile der hessischen Quellenbindung der Sekundarstufe I, `e663cc67`, `8d30d241`, `53b47494` und `a6c8db0a` keine ([`seki.actual.json`](seki.actual.json), Feld `moves`); sie folgen den Stichworten von 10.4 auf Druckseite 41, ein Quellzeuge wird für sie nicht behauptet.

## Der Erzeuger bricht ab, statt still zu übernehmen

`group_he_seki` in `scripts/normalize_mathematics_stage_views.py` greift nur in den fünf Ansichten der Gruppendatei, als letzter Schritt nach den Gruppierungen der Oberstufe. Er legt die Kinder, die die Gruppendatei für einen Abschnitt nennt, zuerst flach, deshalb ergibt eine Wiederholung dieselbe Ansicht. Ob ein Abschnitt schon geschnitten ist, liest er je Abschnitt: daran, dass der Abschnitt ein eigenes Kind hält. Er bricht ab,

- wenn einer der zwölf Abschnitte fehlt oder eine andere Kennung trägt;
- wenn ein Kind die Kennung seines Abschnitts nicht fortsetzt oder ein Ziel der Gruppendatei kein atomares Katalogziel ist (ein falsches Zeichen in einer Kennung);
- wenn ein Ziel in mehr als einem Wechsel steht;
- wenn ein Kind irgendwo anders steht als direkt unter dem Abschnitt, für den die Gruppendatei es nennt, etwa ein Kind unter 5.1 mit einer Kennung von 6.2;
- wenn ein konfiguriertes Ziel nicht unter seinem Ursprungsabschnitt steht. Das ist der Abschnitt seines Kindes; für die zwölf Wechsel der in `moves` genannte Ursprung, sobald aber 10.4 ein eigenes Kind hält, nur 10.4. Steht ein gewechseltes Ziel zugleich im jeweils anderen der beiden Abschnitte, bricht er ebenso ab; ein geschnittenes 5.1 erlaubt also kein vorzeitig nach 10.4 versetztes Ziel in einem ungeschnittenen Jahrgang 10. Ausgenommen sind die Ziele, die die Gruppendatei je Ansicht unter `notInOrigin` nennt, weil die Ansicht sie nicht oder an anderer Stelle führt (S 8, G und L je 22, g und l je 15). Steht ein dort genanntes Ziel doch im Ursprung, bricht er ebenso ab;
- wenn ein Wechsel keinen anderen konfigurierten Abschnitt als Ursprung nennt, seine Ziele keinem Kind des Zielabschnitts gehören oder ein Bezug nur zum Teil gelistete Ziele hält;
- wenn ein Kind nur aus einer Aufgabe oder einem Kartensatz entstünde;
- wenn ein reguläres Verständnisziel lose in einem der zwölf Abschnitte bliebe;
- wenn nach dem Lauf unter einem der zwölf Abschnitte eine Strukturkennung steht, die die Gruppendatei nicht für diesen Abschnitt nennt;
- wenn sich Einträge, Rollen oder Lernort-Merkmale der Ansicht ändern würden.

Jeder Fall hat eine Gegenprobe im Speicher in `test_hessian_seki_cut_refuses_and_drops_nothing_silently` (`scripts/test_mathematics_stage_views.py`). In S braucht schon eine frühere Reparatur 10.4; dort prüft die Gegenprobe für 10.4 den Schritt selbst. Drei Gegenproben kamen nach der Prüfung durch Codex hinzu, und alle drei scheitern mit dem Erzeuger von `8296e5e35c`: ein zusätzlicher falscher Wechsel eines 10.1-Ziels aus 10.2 vor dem richtigen, ein geschnittenes 5.1 bei ungeschnittenem Jahrgang 10 mit einem vorzeitig nach 10.4 versetzten Ziel, und ein Kind unter 5.1 mit der Kennung eines Kindes von 6.2. Ein Baum, in dem nur 5.1 geschnitten ist, ergibt ohne solche Fehler die gebaute Ansicht. `test_hessian_seki_groups_move_goals_and_recover_replays` prüft die Kinder je Ansicht, ihre Reihenfolge und Bezeichnungen, die zwölf Wechsel, die G8-Ansichten und dass der geschnittene und der rekonstruierte ungeschnittene Baum dieselbe Ansicht ergeben.

## Reinheit

Eine Gruppe ohne eigene Zeile bleibt rein, als spätere Wahlerweiterung (W4, W6). Eine Zeile ist eine Entscheidung oder Zuordnung der hessischen Quellenbindung, die das Ziel selbst nennt, nicht einen seiner Cluster. Zwölf Kinder halten kein Ziel mit Zeile und kein Ziel, das ein reguläres Ziel mit Zeile der Ansicht verlangt; in S sind es zehn, sonst neun. In den gemischten Kindern steht ein Ziel ohne Zeile nur, wo ein reguläres Ziel mit Zeile derselben Ansicht es verlangt. Die eine benannte Ausnahme ist `308f19e2` in „Logarithmen und Wachstumsmodelle“ (W3), in S, G und L. `test_hessian_seki_pure_groups_have_no_hessian_source_row` liest die Ziele aus den geschnittenen Ansichten und die Zeilen aus den Quellenbindungen der Sekundarstufe I und der Oberstufe, nie aus der Gruppendatei. Die Oberstufe zählt mit, weil ein Ziel der zwölf Abschnitte nur dort eine Zeile trägt: `f2df01c0` in „Direkte Beweise führen und darstellen“. Von den 237 Zielen der Gruppendatei tragen 177 eine Zeile der Sekundarstufe I und 59 keine. Zwei Gegenproben zeigen, dass der Test ein Ziel mit Zeile in einer reinen Gruppe und ein nicht verlangtes Ziel ohne Zeile in einer gemischten Gruppe findet.

## Reihenfolge

Die Geschwisterreihenfolge folgt der tatsächlichen Nachfrage (`after` als transitive Reduktion). Geschwister ohne Nachfrage folgen der Listenfolge der Gruppendatei ohne `after`. Kein Ziel eines früheren Kindes verlangt eines eines späteren, auch nicht transitiv. Der Test prüft das in der Folge der erzeugten Ansicht über die Katalogkanten, unabhängig von der Listenfolge der Gruppendatei (`seki_backward_demands`). Gegenprobe: Steht „Rechengesetze, Umkehroperationen und einfache Gleichungen“ in der Gruppendatei vor „Grundrechenarten und ganze Zahlen“, baut der Erzeuger diese Folge, und der Test findet, dass `191c67db` das spätere `3fde4db5` verlangt. In 10.4 bilden die vier Kinder eine Kette, in g und l die ersten drei. Im Jahrgang 10 (`j10-g9`, `j10`) kommt 10.4 jetzt nach 10.3 statt nach 10.1, und 10.1 kommt nicht mehr nach 10.3; die Anzeige bleibt 10.3, 10.1, 10.2, 10.4.

## Gespeicherte Pläne und Lernen im Chat

126 historische Blöcke aus sieben Konfigurationen (53 verschiedene Auswahlen) wurden vor dem Schnitt auf `e7bf3b467d` erfasst und werden als vollständige geordnete Liste verglichen. Die Konfigurationen sind SekI-G9 (GK) sowie stufenübergreifend für G9 und ohne Dauermodell mit GK, LK und GK+LK. Je Konfiguration binden sie die zwölf Abschnitte und die sechs Jahrgänge in Lernersicht ([Historische Auswahlen](../../../../../../backend/src/test/resources/fixtures/he-math-seki-before-cut-20261205.json)). `hessianMathSekICutKeepsHistoricalPlanSelections` prüft je Block:

- Wiederherstellen aus der Sicherung und unverändertes Bearbeiten;
- dass die Kursregel genau die Einträge verbirgt, die eine unabhängige Rechnung findet;
- dass eine neue Auswahl desselben Abschnitts genau den alten Block ohne die weggezogenen und mit den hinzugekommenen Zielen und Aufgaben ergibt;
- nach gesetzter Mastery das nächste Angebot und den Fortschrittszähler der Planantwort (`assertHistoricalPlanProgress` mit den verborgenen Einträgen);
- dann ausdrückliches Fortsetzen und das gespeicherte aktive Ziel.

Abhängige Prüfungsaufgaben des Blocks bleiben für diesen Versuch offen. In Lernersicht (Ziele und Aufgaben einer Auswahl, Ziele ohne Aufgaben und Kartensätze gezählt):

- **10.1:** Der alte Block hält in S 16 Ziele und 6 Aufgaben, für G9 stufenübergreifend 13 und 6, ohne Dauermodell 13 und 2 (GK+LK 12 und 2). Eine neue Auswahl hat 11 und 4, 8 und 4, 8 und 2 (7 und 2). Weg sind die fünf Ziele und für G9 die Aufgaben `a8dfd3ce` und `967e0b4a`. Offenes Ziel des alten Blocks ist `302a857d`, das jetzt in 10.4 liegt; das Backend bietet es an und speichert es nach dem Fortsetzen als aktives Ziel.
- **10.3:** alt 17 Ziele und 4 Aufgaben (ohne Dauermodell 19 und 4), neu 10 und 3 (12 und 3). Weg sind die sieben Ziele und `4d46f8c4`. Offenes Ziel ist `71a483ba`, ebenso jetzt in 10.4.
- **10.4:** Der alte Block hält genau seine erfassten Ziele: in S 8 und 6 Aufgaben, für G9 stufenübergreifend 7 und 6, ohne Dauermodell 4 und 3. Eine neue Auswahl enthält die zwölf: in S 20 Ziele und 9 Aufgaben, für G9 19 und 9, ohne Dauermodell 16 und 4. Von den 16 sind in g und l 13 reguläre Ziele und drei Vorbereitungen (`46bdcc16`, `82597dfb`, `895a60ea`). Am verfassten Ort hielt 10.4 dort vorher vier Ziele und drei Vorbereitungen (die Ziele von „Trigonometrische Beziehungen“). Offenes Ziel ist `0c8c1ae9`.
- **Übrige Abschnitte und die sechs Jahrgänge:** alte und neue Auswahl gleich.

Alle 126 Fälle sind grün, in 265 s Klassenlaufzeit. Die Kursregel (#398) berührt keinen Block: Keiner hält eine Aufgabe aus `HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS`. Die GK-Auswahlen für G9 ließen schon vor dem Schnitt die Ziele weg, die nur diese Aufgaben in die Lernbasis bringen: vier im Jahrgang 7 (`d668c22d`, `fcfbff12`, `80c232f1`, `496f16a0`) und eines im Jahrgang 8 (`647ec09d`).

In 14 Konfigurationen, darunter die Sek-I-Ansichten G8 und G9 und die Oberstufe, sind Ausgangsmengen, geschlossene Lernbasis, reguläre Ziele, Vorbereitungen und die Kursregel-Menge vor und nach dem Schnitt gleich. Über alle acht hessischen Physikansichten bleiben in der Lernbasis 202.604 zeitliche Zuordnungen zu Mathematikvoraussetzungen gleich, mit den Rohverweisen 213.800; nur die Pfade der Mathematikorte werden länger. Die [Messwerte](seki.actual.json) binden außerdem alle Ansichtsdateien, die beiden Quellenbindungen, den Belegstatus der zwölf Wechsel und die Zahl der Aufgabenorte je Regel.

## Offene Punkte

1. **W1, Ziele mit G9-Zeile nur in einer anderen Jahrgangsstufe.** Kein Ziel wechselt in diesem Schnitt die Jahrgangsstufe. 42 Ziele der elf ursprünglichen Abschnitte tragen G9-Zeilen nur in anderen Jahrgangsstufen: 5.1 13, 5.2 5, 6.1 2, 6.2 5, 7.1 7, 8.1 10. Gezählt in S mit dem heutigen Ort aller anderen Ziele sind 9 davon frei, 23 hält ein früheres Ziel mit eigener G9-Zeile fest und 10 halten nur Ziele ohne Zeile fest. Ein getrenntes Katalogpaket mit Ländervergleich prüft die festhaltenden Kanten, zuerst in der Jahrgangsstufe 5 (Diagramme und Bruchzahlen) und in der Jahrgangsstufe 8 (quadratische Inhalte). Bis dahin landen `c82e4a0a` in 5.1 und `8a360e18` in 6.2.
2. **W4, fehlende Zeilen für die Quellenverfolgung (Hessen zuerst).** Die reinen Gruppen bleiben rein. Eine Zeile ist wie oben eine Entscheidung oder Zuordnung der hessischen Quellenbindung, die das Ziel selbst nennt. Die zwölf reinen Kinder halten über die fünf Ansichten 25 reguläre Ziele ohne eigene Zeile. Für alle gehören fehlende Zeilen in die Quellenverfolgung:
   - **Ohne jede Zeile, auch nicht über einen Cluster (6):** `3d49cd27` und `8cb18560` in „Muster und dynamische Zusammenhänge“ (6.1, `8cb18560` nur in g und l); `2f3d24e7` „Achsenspiegelungen konstruieren“ und `50e4ecab` „Punktspiegelungen konstruieren“ in „Achsen- und Punktspiegelungen konstruieren“ (6.2, nur in g und l), die wörtlich dem G9-Stichwort von 6.2 entsprechen: „Achsenspiegelung, Punktspiegelung, Parallelverschiebung, Drehung von Figuren ausführen“ (Druckseite 16); `6a4716bd` in „Graphen ganzrationaler Funktionen deuten“ (10.1); `235ae698` in „Geraden und Strecken im Raum“ (10.3, nur in g und l).
   - **Nur die Zeile eines Elternclusters (19):** `a4246bef` in „Strahlensatz: Grenzen der Umkehrung“ (6.2, in S, G und L, Cluster `c5d04810` mit unter anderem G9-6.2); `1842da92`, `f6574cdc`, `fc34449a` in „Zinssatz, Rate und Laufzeit tabellarisch bestimmen“ (7.1, Cluster `93e0c472`: G9-7.1 und G9-8.3); `671ef00a`, `a6469c01`, `fa0b6b69` in „Termwerte und Verhältnisgleichungen“ (8.1, Cluster `acbe35aa` und `aad80460`: G9-8.1, auch G9-9.1); `3f1a97d2`, `3f3557a8`, `5743b8f9` in „Hyperbeln und Parabeln vertiefen“ (8.1, Cluster `612dfc95`, `5a9702f4` und `0d4a6f56`: G9-8.1, G9-9.3, G9-10.1); `570d5931`, `743e5470`, `cf8c5677` in „Kreistangenten und Ortslinien konstruieren“ (8.2, Cluster `64ec32d7`: nur die Kerncurriculum-Zeile für die Jahrgangsstufen 7 und 8); `47d8d47c`, `e131c594` in „Kubikwurzeln und wurzelfreie Nenner“ (9.2, Cluster `8a0b0baf`: G9-9.2, G9-9.3, G9-10.1); `9ea981ed`, `c5ea9b97` in „Fallunterscheidung und Widerspruchsbeweis“ (9.2, nur in S, Cluster `94b15b52`: G9-9.2, 9.4, 9.5, 10.3, 10.4); `14d0e697`, `2bd88d66` in „Wurzelgleichungen und Substitution“ (10.1, in S, G und L, Cluster `e68f9d5b`: nur G8-9G.1).
   - **In 10.4:** `d9725eb6` und `4cba85d3` tragen nur die Zeile G8-9G.2, obwohl G9 10.4 (Druckseite 41, rechts) dasselbe Stichwort führt („trigonometrische Beziehungen: cos α = sin (90° − α), sin² α + cos² α = 1; tan α = sin α / cos α“). `674baaa8` hat gar keine Zeile, obwohl dasselbe Stichwort es nennt. `e663cc67` (Stichwort „Sinus- und Kosinussatz“), `8d30d241`, `53b47494` und `a6c8db0a` haben keine Zeile.
3. **W6, vier Gruppen als spätere Erweiterungen der Personalisierung.** „Bruchterme und Bruchgleichungen“ (`fraction-terms`, fakultativ Druckseite 24), „Termwerte und Verhältnisgleichungen“ (`term-values-ratio-equations`, fakultativ Druckseite 24), „Wurzelgleichungen und Substitution“ (`root-equations-substitution`, fakultativ Druckseite 37) und „Kubikwurzeln und wurzelfreie Nenner“ (`cube-roots-denominators`, fakultativ Druckseite 37) bleiben eigene Gruppen. Sie werden Erweiterungen, sobald die Personalisierung Erweiterungen in Ansichten deklariert.
4. **W5, lose Vorbereitungen.** Sie bleiben am Abschnitt vor seinen Kindern. In g und l verlangt die lose Vorbereitung `d9725eb6` in 10.4 die Ziele `5d17ebb4` und `c8818eae` aus späteren Kindern.
5. **Gruppen ohne eigene Aufgabe** (nach Lernort): S 24 von 52, G und L 20 von 48, g und l 28 von 48.
6. **Geänderte Ordnung im Jahrgang 10** (`j10-g9`, `j10`): 10.4 kommt nach 10.3 statt nach 10.1, und 10.1 kommt nicht mehr nach 10.3. Die Reihenfolge der Anzeige bleibt 10.3, 10.1, 10.2, 10.4.
