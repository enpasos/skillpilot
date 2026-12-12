# Welche Mathematik braucht man an dieser Stelle?

Bei drei Zielen aus Abschnitt 1.2 des Dossiers führt der bisherige Pfad über Stoff, den die erste Handlung nicht braucht. Ob man ihn kürzen kann, entscheidet sich auch an den späteren Aufgaben. Neun Varianten auf Kopien des Katalogs zeigen die Folgen. Wir haben für jedes Ziel alle direkten Voraussetzungen gestrichen und anschließend mögliche Ersatzziele einzeln erprobt.

## Komplexe Zahlen addieren

Für $(2-3i)+(-5+4i)=-3+i$ genügt es, die beiden Komponenten getrennt zu addieren. Wer $-3+7i$ erhält, hat das Vorzeichen von $-3i$ verloren. Den Unterschied klärt eine Rechnung mit vorzeichenbehafteten Zahlen. Dafür braucht man weder Matrizenprodukte noch Integrale.

**Wo die Matrix gebraucht wird.** In `a8525adc` ergeben sich aus $(z-2)^2=-9$ die Lösungen $2\pm3i$. Die obere hat Betrag $\sqrt{13}$ und Argument $\arctan(3/2)$. Erst Teil 4 verlangt die Abbildung $x+iy\mapsto-y+ix$. Die Bilder der Standardbasis sind $(0,1)$ und $(-1,0)$. Als Spalten liefern sie die Drehmatrix für 90° gegen den Uhrzeigersinn. Der Pfad über `eda8580e`, `8dc2c87a` und `4d331ba0` bleibt in allen vier Varianten erreichbar. Das Multiplizieren zweier Matrizen `304111dd` entfällt. Allein mit den ersten beiden Teilen sind bereits die zum Bestehen nötigen zehn Punkte erreichbar. Ein Erfolg sichert daher noch keinen selbstständigen Matrixnachweis.

**Zweite Anwendung.** Bei `34dc8c9b` führt $z_{n+1}=z_n^2+c$ für $c=-2$ von 0 über −2 nach 2 und bleibt dort. Für $c=1+i$ folgt auf $1+i$ der Wert $1+3i$ mit Betrag $\sqrt{10}>2$. Das erfordert zusätzlich Quadrieren und Betragsvergleich. Die Rechnung ersetzt die verlangte Softwaredarstellung nicht.

**Entscheidung.** Die Matrixdarstellung am späteren Ziel erhalten. Die Umformung rationaler Terme `2c4830e6` würde beim Einstieg auch negative Exponenten neu voraussetzen. Allein mit der Addition `4eeab7d5` ginge bei der späteren Multiplikation `9a0987cd` und Division `5ba7b5aa` der Zugang zur rationalen Multiplikation und Division `ee48e811` verloren. Die Rechengesetze `05012547` erhalten beides ohne neues Vorwissen. Diesen Kandidaten mit einer Trennung der Rechenarten direkt an ihren jeweiligen Anwendungen vergleichen.

## Eine Erhebung planen

**Eigenständige Aufgabe.** Plane, wie du an fünf Schultagen die Wartezeit an der Mensa erfassen würdest. Lege fest, wann die Uhr startet und stoppt, wie du Personen auswählst und wie eine fehlende Messung kenntlich bleibt. Ein mögliches Protokoll erfasst täglich im selben Zeitfenster jede fünfte ankommende Person vom Anstellen bis zur Ausgabe, mit Tag und Dauer in Sekunden. Ein Abbruch erhält eine eigene Kennzeichnung. Wer ihn als null Sekunden behandelt, verfälscht das Ergebnis. Die Abgrenzung des Merkmals, die Auswahlregel und das nachvollziehbare Protokoll sind drei getrennt beobachtbare Leistungen. Dafür braucht man keine Ableitungsregel und kein Verteilungsmodell. Ein Protokoll ist auch in Worten möglich.

**Was die vorhandene Prüfung misst.** `c83dc2d1` nennt `18293a33` in `coveredGoalIds`, gibt aber alle Beobachtungen vor. Bei 100 Intervallen und $\lambda=2$ erwartet man gerundet 13,53, 27,07, 27,07, 18,04 und 14,29 Intervalle für 0, 1, 2, 3 und mindestens 4 Anrufe. Schon Berechnung und Vergleich bringen 11 von 20 Punkten bei einer Grenze von 10. Auch die beiden weiteren Teile verlangen keinen Erhebungsplan.

**Gegenbeispiel zur Lösung.** Nur die Einzelverteilungen sind vorgegeben. Bei unabhängigen Intervallen ist die Summe poissonverteilt mit Parameter 6. Die Wahrscheinlichkeit für mindestens acht Anrufe beträgt rund 25,60 %. Haben alle drei Intervalle dieselbe zufällige Anzahl $X$ mit $X\sim\mathrm{Pois}(2)$, sind die Einzelverteilungen identisch zum ersten Modell. Jetzt ist $P(3X\ge 8)=P(X\ge3)$ rund 32,33 %. Die Musterlösung setzt die Unabhängigkeit zusätzlich voraus.

**Entscheidung.** Die Erhebungsplanung braucht einen eigenen Nachweis. Die Aufgabe zur Modellprüfung muss die Annahme der Unabhängigkeit nennen oder ihre Begründung verlangen. Der Weg zum Verteilungsmodell bleibt für die Prüfung auch ohne den Umweg über die Erhebung erhalten. Eine Tabelle `f39c49c7` nur dann voraussetzen, wenn die Erhebung tatsächlich eine Tabelle verlangt.

## Polynomdivision

**Einstieg.** Für $p(x)=x^3-6x^2+11x-6$ liefert $p(1)=0$ den Ansatz zur Division durch $x-1$. Der Quotient $x^2-5x+6=(x-2)(x-3)$ ergibt zusammen mit dem ersten Faktor die Nullstellen 1, 2 und 3. Wer nur 2 und 3 nennt, hat den abgespaltenen Faktor vergessen. Die Probe gelingt durch Einsetzen. Eine Extremwertaufgabe ist für diesen Weg entbehrlich.

**Bereits vorhandene Lücke.** Genau das verlangt Teil 1 von `78f5003e`. Die Prüfung weist `46166788` und `51e80e7b` als abgedeckt aus. Beide fehlen schon vor der Änderung in ihrem Wissenskontext. Die weiteren Teile zu Näherungsverfahren erlauben allein 23 von 28 Punkten bei einer Bestehensgrenze von 14. Den Prüfungsbedarf für Polynomdivision und die Nullstellensuche daher separat absichern.

**Spätere Anwendung.** Bei der Fontäne `e7013f6e` ist $f(x)=10-\tfrac12(x-4)^2$. Das Wasser ist zwischen 2 und 6 Metern Entfernung höher als 8 Meter. Die Werte 9,5, 10 und 9,5 bei 3, 4 und 5 Metern zeigen, wie sich die Höhe beiderseits des Scheitels verändert. Allein aus diesen drei Werten folgt keine Tangentensteigung. Der Differenzenquotient am Scheitel ist $-h/2$ und geht gegen null. Die Vergleichsgerade durch $(0,2)$ und $(4,6)$ hat dagegen überall Steigung 1.

**Entscheidung.** Den Vergleich der momentanen Raten in Teil 4 am passenden Lernort absichern. Beim Kürzen verliert gerade diese Aufgabe den Zugang zum Einsetzen `c65ecabf`, zur mittleren Rate `ae20183e`, zum Grenzübergang `b42bdfcc` und zur Tangentendeutung `b1dcc191`. Die ersten beiden Teile reichen auch hier zum Bestehen. Das Beschreiben eines Polynoms `15ce2a7e` allein schließt die Lücke nicht.

## Reichweite der Gegenprobe

Die Zahlen für $W(g)$ zählen gesicherte fachliche Ziele. Ohne jede direkte Voraussetzung wäre die Menge an allen drei Einstiegen leer. Die Spalte zu den Sichten zählt nur Änderungen am zusätzlich benötigten Vorwissen bei unveränderten regulären Zielen. Die 100 Mathematiksichten werden pro Versuch einzeln ausgewertet.

| Einstieg und einziger Ersatz | Umfang von $W(g)$ vorher → mit Ersatz | Geänderte Wissenskontexte in jeder Variante | Sichten beim Streichen / mit Ersatz |
| --- | ---: | ---: | ---: |
| `22b66c1e` mit `2c4830e6` | 48 → 37 | 11, davon 2 Prüfungen | 0 / 0 |
| `22b66c1e` mit `4eeab7d5` | 48 → 18 | 11, davon 2 Prüfungen | 0 / 0 |
| `22b66c1e` mit `05012547` | 48 → 21 | 11, davon 2 Prüfungen | 0 / 0 |
| `18293a33` mit `f39c49c7` | 34 → 1 | 2, davon 1 Prüfung | 2 / 38 |
| `46166788` mit `15ce2a7e` | 36 → 55 | 4, davon 1 Prüfung | 0 / 44 |
| `46166788` mit `39fa30f2` | 36 → 48 | 4, davon 1 Prüfung | 0 / 0 |

In Berlin und Brandenburg entfielen für die Sekundarstufe I jeweils sechs Vorbereitungen bei der Erhebung. Die Tabellenvariante fügte in 36 anderen Sichten die Tabelle hinzu. Der Weg über `15ce2a7e` fügte in 44 Sichten das Beschreiben ganzrationaler Funktionen hinzu. Der engere Weg über den Satz vom Nullprodukt mit Einsetzprobe `39fa30f2` erhält die Termumformung mit dem Distributivgesetz. Die Lücke bei der Fontäne bleibt in beiden Fällen.

Alle neun Varianten erfüllen die geprüfte Kantenminimalität und atomare Normalform für Mathematik und Physik. Bei keiner verliert eine der betroffenen Prüfungen ein bisher erreichbares, ausdrücklich ausgewiesenes Prüfziel. Der Fall der Fontäne zeigt, warum diese Kontrolle allein für die fachliche Freigabe nicht ausreicht. Die Gegenprobe ändert weder Katalog noch Lernstände. Die tatsächliche Kursprojektion nach einer Änderung und die Anerkennung alter Belege sind noch zu prüfen.

Aus dem Projektstamm mit installierten App-Abhängigkeiten prüft [das Skript](check-needs.mts) die Varianten einzeln. Mit `--views` gibt es die betroffenen Sichten und Ziele aus.

~~~sh
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1/math/check-needs.mts --views
~~~
