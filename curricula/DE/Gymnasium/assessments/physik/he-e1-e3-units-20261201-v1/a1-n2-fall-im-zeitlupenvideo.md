# Prüfungsaufgabe: Freier Fall im Zeitlupenvideo

Closing task N2 of the declared Hessian E.1 child unit "Freier Fall schwerer Kugeln"
(`physics-e1-accelerated-and-free-fall`), drafted by builder slice A1 on 30 November 2026 and revised on 1 December
2026 after the independent review (revision 2); a candidate, not released. It covers by weight
`e0004439-ed34-5caf-858a-6107918224eb` (Fallhöhe und Fallzeit in einem Messprotokoll festhalten, 4 BE),
`f6b1d812-ce8b-5852-b417-e6c29b533c7a` (Messunsicherheiten angeben, 4 BE),
`8aff7aac-321b-5172-ac55-877876bfd2cd` (Messabweichungen und Fehlerarten unterscheiden, 5 BE) and
`09029573-864f-40ca-bf8a-cee7bf6dcb73` (Freier Fall experimentell untersuchen, 7 BE). The claim for `09029573` is
narrowed to the graphical evaluation and model checking of a supplied fall record: the free-fall model with its
assumptions and its limit, $g$ from the graph and the time-position law with its initial conditions. The own drop
measurement is a home investigation of the learning phase and is not credited here, so the task offers no own-data
route any more. Revision 2 binds four indispensable BE to the model (rows 7 (c), 7 (d), 8 (b), 8 (c)), merges the two
protocol items of row 1 and adds the common marking rules. It requires `09029573` and `e0004439`; neither lies in the
prerequisite closure of the other, and the closure of `09029573` holds the two measurement goals. Pass mark 17 of 20
(85 %). The record is under `curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-e3-units-20261201-v1/`.

## n2-fall-im-zeitlupenvideo

### Aufgabe

Jonas untersucht zu Hause den freien Fall eines kleinen Vollgummiballs mit $2{,}5\,\mathrm{cm}$ Durchmesser. Er lässt ihn über freiem Fußboden aus der Ruhe los; niemand steht darunter. Ein Handy steht fest auf einem Stativ und filmt in Zeitlupe mit 240 Bildern pro Sekunde. In derselben Ebene wie die Fallbahn steht ein senkrechter Zollstock. Die Fallhöhe liest Jonas am Zollstock auf $0{,}5\,\mathrm{cm}$ genau ab. Für jeden Abwurf notiert er das Bild, in dem er den Ball zum ersten Mal getrennt von seinen Fingern sieht (Freigabebild), und das Bild des ersten Bodenkontakts. Er schätzt, dass jede Fallzeit, die er aus zwei Bildnummern bestimmt, um höchstens ein Bild falsch sein kann.

Jonas' Notizen:

| Abwurf | Notiz zur Höhe | Freigabebild | Bild des ersten Bodenkontakts |
| ---: | --- | ---: | ---: |
| 1 | 40 cm | 112 | 176 |
| 2 | 0,40 m | 503 | 568 |
| 3 | 40 cm | 1210 | 1275 |
| 4 | 0,80 m | 87 | 179 |
| 5 | 80 cm | 2040 | 2134 |
| 6 | 80 cm | 615 | 708 |
| 7 | 1,225 m bis zur Oberkante des Balls | 330 | 443 |
| 8 | 120 cm | 98 | 214 |
| 9 | 1,20 m | 740 | 855 |

Bei allen anderen Abwürfen hat Jonas die Höhe von der Unterkante des gehaltenen Balls bis zum Boden gemessen.

Für Abwurf 9 hat Jonas außerdem in jedem 12. Bild ab dem Freigabebild abgelesen, wie weit die Unterkante des Balls unter ihrer Lage beim Festhalten liegt (Fallweg, auf $2\,\mathrm{mm}$ genau):

| Bildnummer | 740 | 752 | 764 | 776 | 788 | 800 | 812 | 824 | 836 | 848 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Fallweg in cm | 0,1 | 2,2 | 6,7 | 13,6 | 23,0 | 34,9 | 49,2 | 65,9 | 85,2 | 106,8 |

Hilfsmittel: Taschenrechner, Lineal, Millimeterpapier oder ein digitales Zeichenwerkzeug. Im Chat genügt für ein Diagramm ein Foto deiner Zeichnung oder eine Beschreibung mit Achsen, Einheiten, Skala und Punkten. Gib Ergebnisse mit Einheit an.

Ab 17 von 20 BE ist die Prüfung bestanden.

1. Erstelle aus den Notizen ein Messprotokoll für alle neun Abwürfe: eine Tabelle mit Abwurf, Fallhöhe und Fallzeit, jede Spalte mit Größe und Einheit und in jeder Spalte nur einer Einheit. Zeige an einem Abwurf, wie du die Fallzeit aus den beiden Bildnummern bestimmst. (2 BE)
2. Gib an, woher die Daten deines Protokolls stammen, zwischen welchen beiden Punkten die Fallhöhe gemessen ist und mit welchen beiden Ereignissen die Fallzeit beginnt und endet. Erkläre, warum du bei Abwurf 7 nicht $1{,}225\,\mathrm m$ ins Protokoll eintragen darfst, und welchen Wert du einträgst. (2 BE)
3. Gib für jede der drei Höhen die Fallzeit als Messwert mit Unsicherheit an. Entscheide dabei jeweils, ob die Ablesegrenze von einem Bild oder die Streuung der drei Abwürfe die Unsicherheit bestimmt, und begründe. Gib ebenso die Fallhöhe der Abwürfe 1 bis 3 mit ihrer Unsicherheit an. (2 BE)
4. Jonas schreibt: „Bei $80\,\mathrm{cm}$ ist der Ball in Abwurf 6 schneller gefallen als in Abwurf 5.“ Prüfe, ob seine Messungen diese Aussage tragen. Sein Freund filmt denselben Versuch mit 30 Bildern pro Sekunde und bestimmt die Fallzeit ebenfalls auf ein Bild genau. Wie muss er seine Fallzeit aus $80\,\mathrm{cm}$ angeben, und warum darf er die Unsicherheit aus Teil 3 nicht übernehmen? (2 BE)
5. Berechne für jede Höhe mit dem Zeit-Ort-Gesetz des Falls aus der Ruhe, $h = \frac{1}{2} g t^2$, und deiner Fallzeit aus Teil 3 einen Wert für $g$. Vergleiche die drei Werte miteinander und mit dem Literaturwert $g = 9{,}81\,\mathrm{m/s^2}$. Entscheide, ob die Abweichungen zufällig oder systematisch sind, und beziehe die Unsicherheit der Fallzeiten in deine Begründung ein. (2 BE)
6. Jonas vermutet: „Ich habe die Freigabe jedes Mal etwa 4 Bilder zu spät erkannt.“ Prüfe die Vermutung, indem du für jede Höhe mit einer um 4 Bilder längeren Fallzeit noch einmal $g$ berechnest, und sage, was dein Ergebnis zeigt und was nicht. Ein Mitschüler meint, der Luftwiderstand sei die Ursache der Abweichungen. Beurteile diese Erklärung. Würde es helfen, jeden Abwurf zehnmal zu wiederholen? Nenne eine Kontrollmessung, mit der man den Zeitpunkt der Freigabe unabhängig von Jonas' Blick bestimmen kann. (3 BE)
7. Werte die Bildfolge von Abwurf 9 aus, mit $t = 0$ beim Freigabebild 740: Bestimme für jedes Zeitintervall von $0{,}05\,\mathrm s$ die mittlere Geschwindigkeit, ordne sie der Mitte des Intervalls zu und stelle die Werte in einem $t$-$v$-Diagramm dar. Zeichne eine Gerade, die möglichst gut zu allen Punkten passt, und bestimme aus ihr $g$. Begründe mit dem Diagramm, ob die Daten zum Modell des freien Falls ohne Luftwiderstand passen. Nenne die Annahmen dieses Modells und beschreibe, wie die Punkte im $t$-$v$-Diagramm liegen würden, wenn die Luft den Ball merklich bremste. Entscheide damit, ob eine solche Bremsung in diesen Daten zu sehen ist. (4 BE)
8. Deine Gerade aus Teil 7 geht nicht durch den Ursprung. Erkläre, was ihr Wert bei $t = 0$ über diesen Fall aussagt, und bestimme daraus, wann der Ball wirklich losgelassen wurde. Formuliere das Zeit-Ort-Gesetz dieses Falls mit deinem $g$ und gib dazu Achsenrichtung, Ortsnullpunkt, Zeitnullpunkt und Anfangsgeschwindigkeit an. Vergleiche dein $g$ mit dem Literaturwert und nenne, was die Genauigkeit dieses Vergleichs begrenzt. (3 BE)

### Lösung

**Zu 1.** Ein Bild dauert $\frac{1}{240}\,\mathrm s$, die Fallzeit ist die Differenz der Bildnummern geteilt durch die Bildrate, zum Beispiel für Abwurf 1: $t = \frac{176 - 112}{240}\,\mathrm s = \frac{64}{240}\,\mathrm s \approx 0{,}267\,\mathrm s$.

| Abwurf | Fallhöhe $h$ in m | Fallzeit $t$ in s |
| ---: | ---: | ---: |
| 1 | 0,400 | 0,267 |
| 2 | 0,400 | 0,271 |
| 3 | 0,400 | 0,271 |
| 4 | 0,800 | 0,383 |
| 5 | 0,800 | 0,392 |
| 6 | 0,800 | 0,388 |
| 7 | 1,200 | 0,471 |
| 8 | 1,200 | 0,483 |
| 9 | 1,200 | 0,479 |

**Zu 2.** Die Daten stammen aus Jonas' Notizen und seinem Video; es ist keine eigene Messung. Gemessen ist die Fallhöhe senkrecht von der Unterkante des gehaltenen Balls bis zum Boden. Die Fallzeit beginnt mit dem Freigabebild, dem ersten Bild, in dem der Ball von den Fingern getrennt ist, und endet mit dem ersten Bild des Bodenkontakts. Bei Abwurf 7 ist bis zur Oberkante gemessen. Das ist ein anderer Bezugspunkt, und die Fallhöhen wären nicht mehr vergleichbar. Die Unterkante liegt um den Durchmesser tiefer: $1{,}225\,\mathrm m - 0{,}025\,\mathrm m = 1{,}200\,\mathrm m$.

**Zu 3.** Bei $40\,\mathrm{cm}$ liegen die Bilddifferenzen bei 64, 65 und 65 Bildern. Sie streuen nur um ein halbes Bild um die Mitte 64,5; die Ablesegrenze von einem Bild ist größer und bestimmt die Unsicherheit: $t = (0{,}269 \pm 0{,}004)\,\mathrm s$. Bei $80\,\mathrm{cm}$ sind es 92, 93 und 94 Bilder; Streuung und Ablesegrenze betragen je ein Bild: $t = (0{,}388 \pm 0{,}004)\,\mathrm s$. Bei $120\,\mathrm{cm}$ sind es 113, 115 und 116 Bilder; die Streuung von anderthalb Bildern um die Mitte 114,5 ist größer als die Ablesegrenze und bestimmt die Unsicherheit: $t = (0{,}477 \pm 0{,}006)\,\mathrm s$. Die Fallhöhe der Abwürfe 1 bis 3 ist $h = (0{,}400 \pm 0{,}005)\,\mathrm m$. Der Wert wird nicht genauer angegeben, als die Unsicherheit erlaubt, also nicht $0{,}26875\,\mathrm s$.

**Zu 4.** Abwurf 6 dauerte 93 Bilder, also $(0{,}388 \pm 0{,}004)\,\mathrm s$, Abwurf 5 dauerte 94 Bilder, also $(0{,}392 \pm 0{,}004)\,\mathrm s$. Die Bereiche von $0{,}383\,\mathrm s$ bis $0{,}392\,\mathrm s$ und von $0{,}388\,\mathrm s$ bis $0{,}396\,\mathrm s$ überlappen; der Unterschied von einem Bild liegt innerhalb der Ablesegrenze. Die Messungen tragen die Aussage nicht. Bei 30 Bildern pro Sekunde dauert ein Bild $\frac{1}{30}\,\mathrm s \approx 0{,}03\,\mathrm s$. Der Freund muss seine Fallzeit also etwa als $t = (0{,}39 \pm 0{,}03)\,\mathrm s$ angeben, mit seinem eigenen Wert auf Hundertstel gerundet. Die Unsicherheit folgt aus seinen eigenen Messbedingungen; mit $0{,}004\,\mathrm s$ würde er eine Genauigkeit behaupten, die sein Bildabstand nicht hergibt.

**Zu 5.** Aus $h = \frac{1}{2} g t^2$ folgt $g = \frac{2h}{t^2}$. Für $40\,\mathrm{cm}$: $g = \frac{2 \cdot 0{,}400\,\mathrm m}{(0{,}269\,\mathrm s)^2} \approx 11{,}1\,\mathrm{m/s^2}$; für $80\,\mathrm{cm}$: $g \approx 10{,}6\,\mathrm{m/s^2}$; für $120\,\mathrm{cm}$: $g \approx 10{,}5\,\mathrm{m/s^2}$. Alle drei Werte liegen über dem Literaturwert, und die Abweichung wird mit wachsender Höhe kleiner. Zufällige Abweichungen würden nach beiden Seiten streuen und keinen Gang mit der Höhe zeigen; diese Abweichungen sind systematisch. Die Unsicherheit der Fallzeiten erklärt sie nicht: Selbst die längste mit der Messung verträgliche Zeit bei $40\,\mathrm{cm}$, $0{,}273\,\mathrm s$, ergibt noch $g \approx 10{,}7\,\mathrm{m/s^2}$, deutlich über $9{,}81\,\mathrm{m/s^2}$.

**Zu 6.** Mit 4 Bildern mehr werden die Fallzeiten $\frac{68{,}5}{240}\,\mathrm s \approx 0{,}285\,\mathrm s$, $\frac{97}{240}\,\mathrm s \approx 0{,}404\,\mathrm s$ und $\frac{118{,}5}{240}\,\mathrm s \approx 0{,}494\,\mathrm s$; daraus folgen $g \approx 9{,}8\,\mathrm{m/s^2}$ für alle drei Höhen. Die Werte stimmen jetzt untereinander und mit dem Literaturwert im Rahmen der Unsicherheit überein. Das stützt die Vermutung, beweist sie aber nicht: Jede andere Ursache, die alle Fallzeiten um dieselbe Zeit verkürzt, passt ebenso. Der Luftwiderstand scheidet aus: Er bremst den Fall, macht die Fallzeiten länger und die berechneten $g$-Werte kleiner; die gemessenen Werte sind aber zu groß. Zehnfaches Wiederholen verringert nur den Einfluss der zufälligen Streuung. Eine Verspätung, die bei jedem Abwurf gleich ist, steckt in jeder Wiederholung wieder und bleibt. Eine unabhängige Kontrolle ist zum Beispiel, die Lage des Balls in den Bildern vor dem Freigabebild auszuwerten und festzustellen, ab welchem Bild er sich bewegt, oder die Freigabe mit einem eigenen Signal sichtbar zu machen, etwa einer Lampe, die beim Öffnen einer Klemme aufleuchtet.

**Zu 7.** Die mittleren Geschwindigkeiten der neun Intervalle sind, jeweils der Intervallmitte zugeordnet:

| Intervallmitte $t$ in s | 0,025 | 0,075 | 0,125 | 0,175 | 0,225 | 0,275 | 0,325 | 0,375 | 0,425 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| $v$ in cm/s | 42 | 90 | 138 | 188 | 238 | 286 | 334 | 386 | 432 |

Zum Beispiel ist $v = \frac{2{,}2\,\mathrm{cm} - 0{,}1\,\mathrm{cm}}{0{,}05\,\mathrm s} = 42\,\mathrm{cm/s}$. Jede Ablesung ist auf $0{,}2\,\mathrm{cm}$ genau, jede mittlere Geschwindigkeit also auf etwa $8\,\mathrm{cm/s}$. Die Punkte liegen in diesem Rahmen auf einer Geraden. Eine Gerade, die gut zu allen Punkten passt, geht etwa durch $(0 \mid 0{,}17\,\mathrm{m/s})$ und $(0{,}45\,\mathrm s \mid 4{,}57\,\mathrm{m/s})$; ihre Steigung ist $g \approx \frac{4{,}40\,\mathrm{m/s}}{0{,}45\,\mathrm s} \approx 9{,}8\,\mathrm{m/s^2}$. Die Punkte liegen im Rahmen der Ablesegenauigkeit auf einer Geraden, die Geschwindigkeit wächst in gleichen Zeiten um gleich viel: Die Beschleunigung ist konstant, wie es das Modell des freien Falls sagt. Das Modell nimmt an, dass der Körper nahe der Erdoberfläche aus der Ruhe fällt, dass die Luft ihn nicht merklich bremst und dass seine Beschleunigung auf der ganzen Strecke dieselbe Konstante $g$ ist. Bremste die Luft den Ball merklich, nähme seine Geschwindigkeit immer weniger zu, je schneller er schon ist: Die Punkte lägen bei späteren Zeiten zunehmend unter der Geraden durch die ersten Punkte, und der Graph würde flacher. Hier weichen auch die letzten Punkte um weniger als die Ablesegenauigkeit von $8\,\mathrm{cm/s}$ von der Geraden ab. Eine Bremsung durch die Luft ist in diesen Daten nicht zu sehen; für diesen kleinen, festen Ball passt das Modell ohne Luftwiderstand auf dieser Strecke.

**Zu 8.** Bei $t = 0$, also im Freigabebild 740, hat die Gerade den Wert $v \approx 0{,}17\,\mathrm{m/s}$: Der Ball fiel in diesem Bild schon. Losgelassen wurde er aus der Ruhe, also dort, wo die Gerade den Wert null hat: bei $t \approx -\frac{0{,}17\,\mathrm{m/s}}{9{,}8\,\mathrm{m/s^2}} \approx -0{,}017\,\mathrm s$, etwa 4 Bilder vor Bild 740. Das passt zu Jonas' Vermutung aus Teil 6. Achse nach unten positiv, Ortsnullpunkt an der Unterkante des gehaltenen Balls, Zeitnullpunkt beim wirklichen Loslassen etwa bei Bild 736, Anfangsgeschwindigkeit null: $s(t) = \frac{1}{2} \cdot 9{,}8\,\mathrm{m/s^2} \cdot t^2$, gültig vom Loslassen bis kurz vor dem Bodenkontakt. Gleichwertig mit dem Zeitnullpunkt bei Bild 740: $s(t) = 0{,}001\,\mathrm m + 0{,}17\,\mathrm{m/s} \cdot t + \frac{1}{2} \cdot 9{,}8\,\mathrm{m/s^2} \cdot t^2$; es ergibt für $t = 0{,}40\,\mathrm s$ etwa $0{,}85\,\mathrm m$ wie die Messung. Der bestimmte Wert $9{,}8\,\mathrm{m/s^2}$ weicht um weniger als ein Prozent vom Literaturwert ab, weniger, als die Steigung der Geraden bei Punkten mit $8\,\mathrm{cm/s}$ Ablesegrenze genau bestimmt ist; im Rahmen der Messgenauigkeit stimmen beide überein. Begrenzt wird der Vergleich etwa durch die unscharfe Unterkante im Zeitlupenbild, durch einen Zollstock, der nicht genau in der Fallebene steht und alle Wege im Bild zu groß oder zu klein erscheinen lässt, und durch eine Bildrate, die nicht genau 240 Bilder pro Sekunde beträgt.

### Bewertung

Jede Zeile des Rasters vergibt ihre BE einzeln: (a), (b), (c) und (d) zählen je 1 BE, und eine BE gibt es nur, wenn alle in ihrer Teilleistung genannten Bestandteile vorliegen.

**Sichtbarer Rechenweg.** Ein Wert, der berechnet werden muss, zählt nur, wenn nachvollziehbar ist, wie er entsteht. Das ist der Fall, wenn die verwendete Beziehung mit eingesetzten Werten oder ein Zwischenschritt dasteht, oder wenn der Wert in einem einzigen Rechenschritt aus Werten folgt, die in der Aufgabe oder vorher in der Bearbeitung stehen, und eindeutig ist, aus welchen (etwa die Beschleunigung aus der Resultierenden und der Masse desselben Abschnitts). Ein Ergebnis, das mehrere Rechenschritte braucht oder aus verschiedenen Werten gebildet sein kann, braucht den Ansatz; ohne ihn erhält es die BE nicht, auch wenn es stimmt. Werte aus der Aufgabe und Werte, die die lernende Person vorher sichtbar bestimmt hat, dürfen ohne Wiederholung weiterverwendet werden. Hat die Bearbeitung die Beziehung für eine Art von Wert schon sichtbar aufgestellt oder an einem Beispiel vorgerechnet, zählen weitere Werte derselben Art ohne erneuten Ansatz. Eine Prüfung oder ein Nachweis mit Zahlen braucht die einzelnen Beiträge; das bloße Hinschreiben des erwarteten Ergebnisses ist keine Prüfung.

**Begründungen und Querverweise.** Verlangt ein Kriterium eine Begründung oder einen Bezug, etwa auf die Messgenauigkeit, muss er bei der Frage des Kriteriums stehen oder an einer anderen Stelle, die erkennbar dieselbe Frage beantwortet. Ein ausdrücklicher Verweis wie „wie in Teil 2 gezeigt“ zählt, wenn die Stelle, auf die er verweist, das Verlangte für genau diese Frage enthält. Eine Aussage, die an anderer Stelle eine andere Frage beantwortet, ersetzt die fehlende Begründung nicht. Arbeit, die nur behauptet und nicht gezeigt wird, etwa „Tabelle vollständig“ oder „wie in der Lösung“, zählt nicht. Ein Diagramm zählt als beigefügtes Foto oder als Beschreibung mit Achsen, Einheiten, Skala und Punkten. Derselbe Nachweis zählt in einem Kriterium nur einmal.

**Folgefehler.** Ein Rechen-, Ablese- oder Abschreibfehler kostet nur die BE des Kriteriums, in dem er entsteht. Folgefehler kosten keine weiteren Punkte: Wer mit dem falschen Wert folgerichtig und mit richtigem Vorgehen weiterarbeitet, erhält die folgenden BE. Ein fachlicher Fehler, etwa ein falsches Gesetz oder ein falscher Begriff, ist kein Rechenfehler; die Kriterien, die gerade dieses Gesetz oder diesen Begriff verlangen, erhalten keine BE.

Keine BE kosten: eigene Worte statt der Fachwörter, wenn klar ist, was gemeint ist; gleichwertige Schreibweisen wie $(269 \pm 4)\,\mathrm{ms}$; ein anderer begründeter Mittenwert der drei Fallzeiten, etwa der Durchschnitt; sinnvoll gerundete Werte; $g$-Werte in Teil 5 und 6, die um höchstens $0{,}1\,\mathrm{m/s^2}$ von der Lösung abweichen; eine Steigung zwischen $9{,}5\,\mathrm{m/s^2}$ und $10{,}1\,\mathrm{m/s^2}$; ein Achsenabschnitt zwischen $0{,}10\,\mathrm{m/s}$ und $0{,}25\,\mathrm{m/s}$ mit dem dazu passenden Zeitpunkt der Freigabe; ein Diagramm als Foto oder als Beschreibung mit Achsen, Einheiten, Skala und Punkten.

Für diese Aufgabe gilt außerdem: Die neun mittleren Geschwindigkeiten in Teil 7 zählen nur, wenn ihre Werte dastehen; die Angabe „neun Werte berechnet“ genügt nicht. Eine Gerade nur durch den ersten und den letzten Punkt ist keine Gerade, die zu allen Punkten passt. Die Aussage „passt gut“ ohne Bezug auf die Ablesegenauigkeit erfüllt weder 7 (c) noch 8 (c).

| Schritt | BE | Kriterium |
| --- | ---: | --- |
| 1 | 2 | (a) Fallzeit eines Abwurfs aus der Differenz der Bildnummern und der Bildrate bestimmt, Rechenweg sichtbar, und alle neun Abwürfe mit Fallhöhe und Fallzeit als zusammengehörige Paare richtig in der Tabelle; Abwurf 7 wird erst in Teil 2 bewertet; (b) Spaltenköpfe mit Größe und Einheit und in jeder Spalte nur eine Einheit, Höhen also einheitlich in m oder in cm. |
| 2 | 2 | (a) Herkunft der Daten benannt (Jonas' Notizen und Video, keine eigene Messung, oder die eigene Aufnahme) und Beginn und Ende der Zeitmessung angegeben (Freigabebild, erster Bodenkontakt); (b) Höhenbezug von der Unterkante des gehaltenen Balls bis zum Boden angegeben und Abwurf 7 mit dem Durchmesser auf $1{,}200\,\mathrm m$ umgerechnet, mit der Begründung, dass alle Paare denselben Bezug brauchen. |
| 3 | 2 | (a) für jede Höhe begründet entschieden, ob die Ablesegrenze von einem Bild oder die Streuung die Unsicherheit bestimmt: bei $40\,\mathrm{cm}$ und $80\,\mathrm{cm}$ die Ablesegrenze, bei $120\,\mathrm{cm}$ die größere Streuung; (b) $t = (0{,}269 \pm 0{,}004)\,\mathrm s$, $t = (0{,}388 \pm 0{,}004)\,\mathrm s$, $t = (0{,}477 \pm 0{,}006)\,\mathrm s$ und $h = (0{,}400 \pm 0{,}005)\,\mathrm m$ fachgerecht notiert, mit Wert und Unsicherheit in derselben Einheit und dem Wert nicht genauer als die Unsicherheit. |
| 4 | 2 | (a) Abwurf 5 und 6 mit ihren Unsicherheiten verglichen und erkannt, dass sich die Bereiche überlappen und die Aussage nicht belegt ist; (b) für den Freund eine Unsicherheit von etwa $0{,}03\,\mathrm s$ und eine auf Hundertstel gerundete Fallzeit angegeben und begründet, dass die Unsicherheit aus seinen eigenen Messbedingungen folgt. |
| 5 | 2 | (a) drei Werte etwa $11{,}1\,\mathrm{m/s^2}$, $10{,}6\,\mathrm{m/s^2}$ und $10{,}5\,\mathrm{m/s^2}$ aus $g = \frac{2h}{t^2}$; (b) als systematisch erkannt, weil alle Werte über dem Literaturwert liegen und mit der Höhe kleiner werden, während zufällige Abweichungen nach beiden Seiten streuen würden, und mit der Unsicherheit der Fallzeiten gezeigt, dass sie die Abweichung nicht erklärt. |
| 6 | 3 | (a) mit 4 Bildern mehr für alle Höhen etwa $9{,}8\,\mathrm{m/s^2}$ berechnet und gefolgert, dass dies die Vermutung stützt, aber nicht beweist; (b) den Luftwiderstand als Ursache verworfen, weil er die Fallzeiten verlängert und $g$ zu klein statt zu groß ergäbe; (c) erklärt, dass Wiederholen nur die zufällige Streuung verringert, nicht eine jedes Mal gleiche Verspätung, und eine geeignete unabhängige Kontrolle der Freigabe genannt. |
| 7 | 4 | (a) mittlere Geschwindigkeiten der neun Intervalle bestimmt, den Intervallmitten zugeordnet und im $t$-$v$-Diagramm mit Größen und Einheiten an den Achsen dargestellt; (b) eine Gerade, die zu allen Punkten passt, nicht nur durch zwei herausgegriffene, und $g$ als ihre Steigung zwischen $9{,}5\,\mathrm{m/s^2}$ und $10{,}1\,\mathrm{m/s^2}$ mit Einheit; (c) Modellpassung begründet: Die Punkte liegen im Rahmen der Ablesegenauigkeit auf einer Geraden, die Geschwindigkeit wächst in gleichen Zeiten um gleich viel, die Beschleunigung ist also konstant, wie das Modell des freien Falls sagt; (d) die Annahmen des Modells genannt (Fall aus der Ruhe nahe der Erdoberfläche, keine merkliche Bremsung durch die Luft, eine konstante Beschleunigung $g$) und beschrieben, dass bei merklicher Bremsung die Punkte bei späteren Zeiten zunehmend unter der Geraden lägen und der Graph flacher würde, mit der Entscheidung, dass das hier im Rahmen der Ablesegenauigkeit nicht der Fall ist. |
| 8 | 3 | (a) den Wert der Geraden bei $t = 0$, etwa $0{,}17\,\mathrm{m/s}$, so gedeutet, dass der Ball im Freigabebild schon fiel, und mit dem Loslassen aus der Ruhe den wirklichen Zeitpunkt der Freigabe etwa $0{,}017\,\mathrm s$ oder 4 Bilder früher bestimmt; (b) Zeit-Ort-Gesetz mit dem eigenen $g$ und vollständig angegebenen Anfangsbedingungen (Achsenrichtung, Ortsnullpunkt, Zeitnullpunkt, Anfangsgeschwindigkeit), das zu den Messwerten passt, in einer der beiden Formen der Lösung; (c) $g$ mit $9{,}81\,\mathrm{m/s^2}$ verglichen, die Abweichung an der Genauigkeit der Steigung gemessen und eine konkrete Grenze der Messung oder des Modells genannt. |

Erreichbar sind 20 BE. Bestanden ist die Prüfung mit 17 BE.
