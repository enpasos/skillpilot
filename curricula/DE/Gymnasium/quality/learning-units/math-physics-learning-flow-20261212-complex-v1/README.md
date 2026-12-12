# Komplexe Zahlen aus ihren Komponenten aufbauen

An welcher Stelle braucht man eine Matrix? Wer $-1+2i$ und $3-i$ addiert, rechnet mit den beiden Realteilen und den beiden Imaginärteilen. Wer dieselbe Summe zeichnet, muss außerdem einen Verschiebungspfeil am richtigen Punkt ansetzen. Eine Matrix wird hier erst gebraucht, wenn die Multiplikation als lineare Abbildung dargestellt werden soll.

Diese Unterscheidung ändert den [Mathematikkatalog](../../../canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json). Zwei neue Lernziele machen das Lesen von Koordinaten und das Deuten von Verschiebungen einzeln beobachtbar. Fünf bestehende Ziele erhalten andere Voraussetzungen. Bei der Drehstreckung wird die fachliche Aussage enger. Die [überarbeitete Klausur](../../../assessments/mathematik/sekii/q4/complex-numbers/draft_v3.md) prüft nun auch die Division.

## Der Einstieg und die beiden geometrischen Ideen

1. **Zahl und Punkt.** Bei $-3+i$ heißt die zweite Koordinate $1$. Umgekehrt gehört zu $(0,-3)$ die Zahl $-3i$. Wer nur Punkte abseits der Achsen einträgt, hat den zweiten Fall noch nicht gezeigt.
2. **Rechnen und verschieben.** Bei $z=2-i$ und $u=-3+i$ führt der Vektor $(-3,1)$ vom Punkt $(2,-1)$ zur Summe bei $(-1,0)$. Der Gegenvektor führt zur Differenz bei $(5,-2)$. Die [getrennte Übung](tasks/translation.exercise.json) verlangt auch die Wirkung auf einen beliebigen Punkt. Sie gibt keine Prüfungsgutschrift.
3. **Drehen und strecken.** Bei der Multiplikation mit $-2i$ geht $(2,4)$ durch eine Vierteldrehung im Uhrzeigersinn und Verdoppeln in $(8,-4)$ über. Die Division kehrt beides um. Die [Transferaufgabe zum Drehsinn](drehung.md) fragt zusätzlich, was eine Messreihe über eine Bewegung verrät.

Bei einer Pause zwischen Rechnung und Konstruktion bleibt die Konstruktion offen. Der Coach greift die Ausgangszahlen und den erreichten Stand wieder auf. Die lernende Person bestimmt selbst, wo der neue Pfeil beginnt. Ein richtiger Zahlenterm allein belegt die geometrische Deutung noch nicht.

## Was vor jedem Ziel verfügbar ist

$W(g)$ zählt die durch die Voraussetzungen erschlossenen fachlichen Ziele. Die dritte Spalte zählt reguläre Zielrollen in 100 einzelnen Mathematiksichten nach dem Kursfilter. Sie zählt weder zusätzliche Vorbereitungen noch Kataloge ohne Sicht.

| Ziel oder Aufgabe | Größe von $W(g)$ vorher → jetzt | Sichten | Fachliche Grenze |
| --- | ---: | ---: | --- |
| `b2fab23f` Koordinaten | neu → 5 | 0 | In 70 Sichten als Vorbereitung eingeordnet. Vorzeichen und Achsenskalierung zählen in beiden Richtungen. |
| `22b66c1e` Summe und Differenz | 48 → 21 | 70 | Die Komponenten und das Rechnen mit Vorzeichen tragen die Rechnung. Matrixprodukt und Integralrechnung entfallen hier. |
| `f198e1c7` Verschiebung | neu → 23 | 10 | Addition und Gegenvektor, in acht hessischen und zwei bayerischen Sichten. |
| `0908a10d` Verschiebungsaufgabe | neu → 24 | 10 | Bei der Subtraktion beide Richtungen prüfen und den Ausgangspunkt zurückgewinnen. |
| `9a0987cd` Produkt | 49 → 26 | 70 | Beim Ausmultiplizieren gehört das Produkt beider imaginären Terme wegen $i^2=-1$ zum Realteil. |
| `5ba7b5aa` Quotient | 50 → 27 | 70 | Erweitern mit der konjugierten Zahl macht den Nenner reell. Er darf nicht entfallen. |
| `4f64f771` Polarform | 49 → 65 | 70 | Die Lage im zweiten Quadranten gibt für $-1+i$ ein Argument von $3\pi/4$. Im Ursprung gibt es kein Argument. |
| `a7fb1a7a` Drehstreckung | 50 → 66 | 70 | Der Betrag gibt den Faktor an. Das Argument bestimmt die Drehung. Division durch null bleibt ausgeschlossen. |
| `5922affd` Gleichungen | 49 → 51 | 70 | Die reelle Lösungsroutine ist verfügbar. Der Schritt von $w^2=-9$ zu $w=\pm3i$ führt $i^2=-1$ ausdrücklich ein. |
| `eda8580e` Matrix | 59 → 76 | 34 | Die Bilder von $1$ und $i$ unter Multiplikation mit $a+bi$ ergeben die Spalten $(a,b)$ und $(-b,a)$. |
| `8e18154d` Einheitswurzeln | 50 → 66 | 36 | Die Winkel auf dem Einheitskreis sind entscheidend. Für ein regelmäßiges Vieleck braucht man mindestens drei Ecken. |
| `d4c44697` Aufgabe zur Kreisteilung | neu → 67 | 2 | Im bayerischen Vertiefungskurs die Lage der Lösungen herleiten und eine gedrehte Figur prüfen. |
| `9b339361` Mandelbrot-Folgen | 51 → 25 | 2 | Das Quadrat und das Addieren eines Parameters genügen. Einheitswurzeln haben hier keine Funktion. |
| `34dc8c9b` Softwareaufgabe | 52 → 26 | 2 | Die Grenze zwischen beobachtetem und bewiesenem Verhalten bleibt Teil der Aufgabe. |
| `a8525adc` Klausur | 64 → 89 | 14 | In 14 weiteren Sichten fällt die Aufgabe im GK wegen der LK-Matrix heraus. |

Bei der Iteration $z_{n+1}=z_n^2+c$ mit $z_n=x+iy$ und $c=u+iv$ lernt man an dieser Stelle die Rechenvorschrift $x^2-y^2+u$ und $2xy+v$. Beide Ausdrücke verwenden die **alten** Koordinaten. Auch bei einer Grafik mit vielen Punkten beginnt jede Folge bei null. Für $c=3/10$ überschreitet der Betrag erst im zwölften Schritt die Grenze zwei. Zehn Schritte ohne Austritt beweisen also keine Zugehörigkeit zur Mandelbrot-Menge.

## Wie sich das für Lernende auswirkt

**Was gehört an welche Stelle?** Im bayerischen Vertiefungskurs stehen Produkt und Quotient bereits in Jahrgang 12. Der Abschnitt folgt dort auf die Rechnung mit Real- und Imaginärteil. Seine veröffentlichte Kennung bleibt für frühere Pläne erhalten. In Hessen üben Lernende die Unterscheidung der beiden Teile zunächst an Punkten der Zahlenebene und verwenden sie beim Addieren und Subtrahieren. Bei $(3-2i)+5$ hat der zweite Summand den Imaginärteil null. Beide Lernschritte tragen zu diesem Aspekt von Q4.3 bei.

Die [Lernkarten](cards.md) unterscheiden zwischen dem, was im Kurs gebraucht wird, und dem, was bereits abgerufen werden kann. Die [Prüfung der Aufgaben und Bewertung](tasks/README.md) zeigt an konkreten Lösungen, welche Leistung die Klausur verlangt.

Die [Messung an 350 Kurskombinationen](boards.actual.json) zählt 35 834 statt 35 831 Teilansichten. In Berlin im GK der Oberstufe und bundesweit in beiden Kursen der Oberstufe wird ein Abschnitt der Klasse 10 für die Vorbereitung der Polarform wieder sichtbar. Die 763 Rückwärtspfeile und 374 weiteren Hinweise bleiben gleich.

**Frühere Leistungen.** Die [Gegenprüfung der Klausur](tasks/review.md) trennt einen alten Erfolg mit 10 von 20 Punkten von einem Erfolg in der neuen Fassung ab 17 Punkten. Dieselben vier direkten Voraussetzungen und fünf ausdrücklich geprüften Ziele rechtfertigen keine Gleichsetzung der Bearbeitungen. Die frühere Aufgabenfassung ist im [Vergleich zum Vorgänger](view-catalog-delta.actual.json) enthalten. Der [Backendtest](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsAssessmentRevisionIntegrationTest.java) prüft die Materialbindung, die Rückkehr in der jeweils anderen Sprache und den zweimaligen signierten Import. Ein alter Beleg bleibt gültig für seine Fassung.

**Eigene Leistungen.** Weder die Klausur noch die Softwareaufgabe prüft das Verschieben. Die Softwareaufgabe setzt auch keine Kreisteilung voraus. Dafür gibt es [zwei eigenständige Nachweise](tasks/applications.md). In Bayern führt der Weg zur Kreisteilung über die Polarform. Die drei Matrix- und Tabellenziele bleiben dort als eigenständige Leistungen offen, soweit sie noch fehlen. Bereits erbrachte Leistungen bleiben erhalten.

**Gegenprobe ohne gespeicherten Kurs.** Im Gesamtkatalog kann ein Ziel regulär sein, das eine einzelne Sicht als Vorbereitung führt. Deshalb prüfen wir die frühere Klausur und die Softwareaufgabe auch in synthetischen Konten ohne Kurswahl. Ein früherer Erfolg kann Arbeit für diese Aufgabe entfallen lassen. Er darf weder die beiden neuen Prüfungen bestehen lassen noch den Zugang zu den Grundlagen einer offenen Pflichtkarte versperren. Die Zahl tatsächlich betroffener Lernender ist unbekannt.

## Quellen, Prüfstand und Grenzen

[Hessen, Sek I, § 7.3, S. 26](../../../input/HE/lower-secondary/kerncurriculum_mathematik_gymnasium.pdf#page=26) und [Bayern, M6 1.3 bis 1.5, S. 2–3](../../../input/BY/raw/Gymnasium_Mathematik_Jgst_6.pdf#page=2) unterscheiden Rechenarten und ihre Verknüpfung. [Hessen, Q4.3, S. 52](../../../input/HE/upper-secondary/kerncurriculum_gymnasiale_oberstufe-mathematik.pdf#page=52) nennt algebraische und geometrische Darstellungen. Die Matrixdarstellung ist dem LK zugeordnet. In [Bayern, Vertiefungskurs M12, Modul 1, S. 1](../../../input/BY/raw/Gymnasium_Mathematik_Jgst_12_Vertiefungskurs.pdf#page=1) stehen auch Einheitswurzeln und die Softwareuntersuchung. Die Wahl der Module begründet keine Reihenfolge innerhalb dieses Moduls. Eine allgemeine Erklärung, weshalb jede quadratische Gleichung über $\mathbb C$ lösbar ist, geht über die beiden geprüften Einzelbeispiele hinaus und bleibt als eigener bayerischer Nachweis zu klären.

**Warum es mehr Teilzuordnungen gibt.** In [Hessen](../../../mapping/DE-HE/upper-secondary/hessen_math_upper_secondary_source_extraction_to_canonical_math.review.json) bilden vier bisher als vollständig zugeordnete Aussagen jeweils mehrere Lernschritte ab. Wer etwa am Einheitskreis eine Multiplikation als Drehung erklärt, hat damit noch keine Addition als Verschiebung erklärt. Die Zahl der Aussagen mit ausschließlich teilweisen Zuordnungen steigt dort von 30 auf 34. In [Bayern](../../../mapping/DE-BY/gymnasium/bavaria_math_source_extraction_to_canonical_math.review.json) bildet die Verschiebung die Vektordeutung von Summe und Differenz jetzt vollständig ab. Bei quadratischen Gleichungen und der begründeten Wahl einer günstigen Darstellungsform bleibt jeweils ein weitergehender Anspruch offen. Damit steigt die Zahl dort von 226 auf 227. Alle 316 hessischen und 468 bayerischen Aussagen behalten eine Zuordnung. Für die offenen Anteile braucht es noch eigene Leistungsbelege.

Die [ersten unabhängigen Lesungen](prior-review/README.md) dokumentieren, welche Einwände zur Änderung geführt haben. Die Orientierung in der Oberstufe eröffnet auch den Weg zur Zahl als Punkt. Das ändert die fachlichen Voraussetzungen des Zahlenbegriffs nicht. Zwei [erneute unabhängige Lesungen](../../goal-description-review/mathematik/rollout-v1/2026-12-12/math-complex-route-20261212/resolution-index.json) bestätigen die Beschreibungen für Koordinaten und Verschiebungen. Das [Profil für Koordinaten](../../goal-evidence/2026-12-12/math-complex-route-20261212/current.review.jsonl) berücksichtigt den Einstieg. Die [sieben weiteren Profile](../../goal-evidence/2026-12-12/math-complex-route-20261212/retained-9453293e62db4a54.review.jsonl) bleiben unverändert. Die Urteile stammen von KI-Modellen. Eine Erprobung mit Lernenden und eine Aussage zur Lernwirkung stehen aus.

Für den [hessischen Planvergleich](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/HessianMathUpperStagePlanReplayIntegrationTest.java) wurden 126 frühere Auswahlen mit einer frischen Auswahl desselben Abschnitts verglichen. In 29 Fällen kommen die Zuordnung von Zahl und Punkt, die Verschiebung und die Verschiebungsaufgabe hinzu. Das betrifft zwölf Auswahlen für Q4 und zwölf für Q4.3 aus Lernendensicht sowie eine und vier aus der Autorenansicht. Die Reihenfolge der bisher enthaltenen Einträge bleibt erhalten. Der Vergleich einer frischen Auswahl ist getrennt von der Wiederherstellung gespeicherter Pläne zu prüfen.

**Was im Backend geprüft wurde.** Neun Testklassen mit insgesamt 168 Fällen bestanden lokal. Die 47 [simulierten Coach-Gespräche](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsChatIntegrationTest.java) prüfen die bisherigen Lernwege mit Pause, Wiedereinstieg und beiden AutoPilot-Einstellungen. Die 37 [Fälle zu Aufgabenfassungen und Importen](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsAssessmentRevisionIntegrationTest.java) prüfen unter anderem, was nach einem früheren Klausurerfolg mit noch gesperrten Karten geschieht. Die übrigen 84 Fälle betreffen Abschluss, Kurswechsel, Lernpläne und Kartenfreigabe. Die fachlichen Lösungen und Lernstände waren vorgegeben. Die Erprobung mit Lernenden steht aus.

Der [Graphvergleich](check.mts) benötigt den Vorgänger `ec0e240b40` im lokalen Git-Verlauf. Der [Aufgabenvergleich](tasks/check.mts) stellt den Katalog zur Zeit der Klausurprüfung wieder her und vergleicht die beiden zusätzlichen Aufgaben mit ihren geprüften Quelldateien. Beide werden vom Projektstamm aus aufgerufen.

~~~sh
base=curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-complex-v1
app/node_modules/.bin/tsx "$base/check.mts" --details
app/node_modules/.bin/tsx "$base/tasks/check.mts"
app/node_modules/.bin/tsx "$base/../math-physics-learning-flow-20261212-phase1-v1/compare-boards.mts" --complex
~~~
