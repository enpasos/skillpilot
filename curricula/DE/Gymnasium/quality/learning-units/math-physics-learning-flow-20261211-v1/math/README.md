# Die Ableitungsfunktion aus Steigungen gewinnen

**Entscheidung vom 11. Dezember 2026.** Wer einem Zeitpunkt die Steigung der Tangente zuordnen und damit einen Punkt von $H'$ angeben kann, kann die Idee der Ableitungsfunktion erklären. [Aufgabe A2](../fall-a.md) zeigt diesen Schritt ohne Funktionsterm. Für `01acfcc8` bleibt daher `b1dcc191` die direkte Voraussetzung. Die Auswahl von Rechenregeln für Polynome, Potenz- und Exponentialfunktionen (`858113c5`) entfällt hier. Die Grenzwertmethode `b42bdfcc` bleibt über `b1dcc191` erforderlich.

## Was einzelne Werte zeigen

Zwei getrennte KI-Prüfungen beanstandeten den bisherigen Text. Die Formulierung „aus den Ableitungswerten an einzelnen Stellen“ konnte den Eindruck erwecken, wenige Beispiele bestimmten bereits die ganze Funktion. Die neue Fassung nennt die Zuordnung an jeder Stelle, an der die Funktion differenzierbar ist. [Zwei neue unabhängige Lesungen](../../../goal-description-review/mathematik/rollout-v1/2026-12-11/math-derivative-function-20261211/dual-summary.json) bestätigen diese Fassung.

Das [neue Aufgabenprofil](../../../goal-evidence/2026-12-11/math-derivative-function-20261211/current.review.jsonl) geht über das Ablesen des Beispiels im Bild hinaus. Bei drei gegebenen Steigungen sollen Lernende zeigen, was sich daraus bestimmen lässt und welche Information für eine Aussage über das ganze Intervall fehlt. Die unabhängige Gegenprobe ist eine schräge Gerade. Die [Prüfung des Zielumfangs und der Karten](../../../goal-evidence/2026-12-11/math-derivative-function-20261211-AM/01acfcc8-7204-5c22-8774-13f6383f4fd4.AM.json) hält beides getrennt. Das Profil ist ein KI-Vorschlag. Die menschliche Prüfung bleibt offen.

## Welche Ziele verlieren Vorwissen?

Der Vergleich mit der [vorherigen Kante](mathematik-katalogaenderung.actual.json) hält alle anderen Kanten fest. `KnowledgeContextIndex.securedKeys` verliert jeweils genau `858113c5`. Sonst ändert sich an der Menge der gesicherten Ziele im kanonischen Katalog nichts. Die Zahlen zählen fachliche Ziele, keine Leistungen einer Person.

| Ziel | Anzahl vorher → nachher | Womit sich die Leistung weiterhin zeigen lässt |
| --- | --- | --- |
| `01acfcc8` | 34 → 33 | Den Zeitpunkt beibehalten, die Tangentensteigung als neuen Funktionswert eintragen und die Zuordnung erklären. |
| `0404f20e` | 36 → 35 | Die Beziehung $F'=f$ an Tangentensteigungen erklären. Der grafische Zusammenhang von Funktion und Ableitung `845440ce` bleibt direkt erforderlich. |
| `21676dae` | 37 → 36 | Aus den Werten von $f$ die Steigungen von $F$ gewinnen und die Verschiebung bei anderem Anfangswert begründen. |
| `728fd537` | 38 → 37 | Mit `21676dae` zwei Stammfunktionen zu einem Streckenzug zeichnen und die Verschiebung erklären. |
| `85eda551` | 37 → 36 | In der Gegenrichtung aus den Steigungen der Stammfunktion Werte, Vorzeichen und Nullstellen der Funktion gewinnen. |
| `22842d80` | 38 → 37 | Mit `85eda551` aus gegebenen Parabelbögen die Ableitungsgraphen zeichnen. |
| `31be24f0` | 40 → 39 | Hier ist die rechnerische Probe nötig. Das Ableiten von Polynomen `623cd47f` bleibt dafür ausdrücklich vorausgesetzt. |

**Darstellung.** Die Bildbeschreibung von `01acfcc8` gibt zu $x^2$ die Stellen $-1,0,1$ und die Steigungen $-2,0,2$ vor. Die angegebene Gerade $f'(x)=2x$ veranschaulicht die Zuordnung. Aus drei Punkten allein lässt sich diese Gleichung für alle Stellen nicht herleiten. Deshalb verlangt A2 die Erklärung der Zuordnung und lässt die Form zwischen den Punkten offen.

**Prüfungen.** Bewertete Aufgaben, Lösungen und Bewertungsraster bleiben unverändert. Die folgenden Grenzen gelten bei Anwendung der schriftlichen Raster. Der Server prüft die Gesamtpunktzahl.

- `728fd537` verlangt 11 von 12 Punkten. Für $F$ gibt es 7, für die Begründung aus $F'=f$ 3 und für die gezeichnete und erklärte Verschiebung $G=F+1$ weitere 2 Punkte. Bei $x=1$ ergibt der vorgelegte Graph $F'(1)=2$, bei $x=2$ ist die Tangente waagerecht. Die exakten Zwischenwerte der Musterzeichnung sind entbehrlich.
- `22842d80` verlangt ebenfalls 11 von 12 Punkten. Je 5 entfallen auf die beiden Zeichnungen und 2 auf die Begründung. Die gemeinsame Tangente bei $x=0$ liefert für A die Höhe 4 im Ableitungsgraphen. Beim zweiten Bogen ist die Tangente am Scheitel bei $x=2$ waagerecht. B ergibt eine fallende Gerade durch $(0\mid2)$, $(1\mid0)$ und $(2\mid-2)$. Dafür lassen sich an der Zeichnung Tangenten mit Steigungsdreiecken ablesen. Die Funktionsterme dienen laut Lösung der Kontrolle. Ohne den Bezug von Tangentensteigung zu Funktionswert bleiben höchstens 10 Punkte.

Beide Prüfungen decken laut `examData.coveredGoalIds` weiterhin jeweils ihr direktes Ziel `21676dae` bzw. `85eda551` ab. **Karten.** Das Analysis-Deck `ca708087` verlangt `858113c5` weiterhin direkt. Genau dieses Ziel bleibt in Deutsch und Englisch die Quelle von `math_analysis_c01` zur Potenzregel. Keines der sieben Ziele ist in den veröffentlichten Mathematikkarten unter `memory-decks` als Quelle eingetragen.

## Lernplätze und Grenzen der Prüfung

In den acht hessischen Sichten mit E.2 nennt `childOrder.after` jetzt die Änderungsraten als Vorgänger des Abschnitts zur Ableitungsfunktion. Damit können nach den Änderungsraten sowohl die Ableitungsfunktion als auch die Ableitungsregeln folgen. Die Regeln bleiben für den Abschnitt zu Tangenten nötig. Die Änderung verschiebt kein Ziel.

In 100 Mathematiksichten mit ihrem jeweiligen Kursprofil ist `858113c5` in 80 reguläres Ziel und in 6 weiteren über Voraussetzungen der Zielmenge erreichbar. In 14 ist es weder Ziel noch Voraussetzung. Auch ob mindestens eine angebotene Prüfung oder ein Deck dieses Ziel direkt oder indirekt voraussetzt, bleibt je Sicht gleich. Diese Abfrage misst fachlichen Bedarf. Sie beweist weder einen Prüfungserfolg noch die automatische Anrechnung im individuellen Lernstand. Ein engerer Plan, der nur einen der beiden grafischen Prüfungszweige umfasst, braucht die Rechenregeln auf diesem Weg nicht mehr. Es werden keine Kennungen, Prüfungsbelege oder gespeicherten Lernstände umgeschrieben.

## Lokal nachprüfen

```sh
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261211-v1/math/check.mts
npm --prefix app run knowledge-context -- 01acfcc8-7204-5c22-8774-13f6383f4fd4 --full
npm --prefix app run test:knowledge-context
npm --prefix app run test:math-checkpoint-exams
npm --prefix app run check:math-duration-composition-views
```

[`check.mts`](check.mts) vergleicht die Wissenskontexte, die Kartenbindung und die Zielmengen bei gleicher Sicht mit und ohne die Kante. Der Generator prüft den aktuellen Katalog ohne die Ebene der Lerneinheiten und stellt in einer Kopie die frühere Kante und beide früheren Beschreibungstexte wieder her. Der rekonstruierte Katalog muss exakt zur vorangegangenen Bildprüfung passen. Die Prüfung der tatsächlichen Sichten verwendet weiterhin den aktuellen Katalog. Im Register der Zielarten erhält nur `01acfcc8` den neuen Fingerabdruck. Es bleibt ein fachliches Lernziel.
