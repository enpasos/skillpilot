# Prüfungsaufgabe: Kugel und Feder in Luft und im Vakuum

Closing task N3 of the Hessian E.1 child structure "Kugel und Feder, Luft und Vakuum" (`physics-e1-air-and-vacuum`),
drafted by builder slice A1 on 30 November 2026 and revised on 1 December 2026 after the independent review
(revision 2); a candidate, not released. The coverage review of part C (`c933b7d2-edcb-5747-9378-9762659f260a`) found
that C does not ask for the comparison in the vacuum, so N3 is the closing task of
`d9a6ea85-f7e8-5cbd-afe9-62596e22040d` (Fall leichter und schwerer Körper vergleichen); it is no longer conditional. It
covers `d9a6ea85` alone with all 12 BE and requires `d9a6ea85`. Pass mark 10 of 12 (83 %). It uses no forces: Newton's
axioms and the weight lie after it. Revision 2 states the accuracy of the times as $\pm 0{,}02\,\mathrm s$, so that
the model time of about $0{,}605\,\mathrm s$ and the measured $0{,}62\,\mathrm s$ agree within it without false
precision, and adds the common marking rules. The record is under
`curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-e3-units-20261201-v1/`.

## n3-kugel-und-feder

### Aufgabe

In einem Schulversuch werden Körper aus $1{,}80\,\mathrm m$ Höhe aus der Ruhe losgelassen; gemessen ist jeweils die Zeit vom Loslassen bis zum Aufprall. Die Zeiten stammen aus einer Aufnahme mit 120 Bildern pro Sekunde. Loslassen und Aufprall sind darin jeweils nur auf ein Bild genau zu erkennen; deshalb ist jede Zeit auf $\pm 0{,}02\,\mathrm s$ genau. Beim glatten Blatt und bei der Feder schwanken sie von Versuch zu Versuch stark.

| Körper | Masse | Form | Fallzeit |
| --- | ---: | --- | ---: |
| Stahlkugel | 33 g | Kugel, 2,0 cm Durchmesser | 0,61 s |
| Tischtennisball | 2,7 g | Kugel, 4,0 cm Durchmesser | 0,62 s |
| Blatt Papier, fest zu einer Kugel zerknüllt | 2,5 g | Kugel, etwa 4,5 cm Durchmesser | 0,65 s |
| ein gleiches Blatt, glatt und waagerecht gehalten | 2,5 g | flach, 21 cm mal 15 cm | 1,6 s bis 2,4 s, taumelnd |
| Feder | 0,05 g | flach und verzweigt | 3,2 s bis 4,0 s |

Rechne mit dem Literaturwert $g = 9{,}81\,\mathrm{m/s^2}$. Begründe in ein bis zwei Sätzen, die sich auf die Messwerte oder die Versuche beziehen.

Ab 10 von 12 BE ist die Prüfung bestanden.

1. Prüfe mit dem Zeit-Ort-Gesetz des freien Falls ohne Luftwiderstand, für welche Körper das Modell die Fallzeit aus $1{,}80\,\mathrm m$ gut beschreibt; berücksichtige, dass die Zeiten auf $\pm 0{,}02\,\mathrm s$ genau sind. Erkläre mit dem Luftwiderstand, warum das glatte Blatt und die Feder so viel länger brauchen. (3 BE)
2. Vergleiche das glatte mit dem zerknüllten Blatt und die Stahlkugel mit dem Tischtennisball. Jan sagt: „Leichte Körper fallen langsamer, weil sie leichter sind.“ Beurteile seine Aussage mit diesen beiden Vergleichen. (3 BE)
3. In einer verschlossenen Glasröhre liegen eine Münze und eine Feder. Die Röhre wird schnell umgedreht, sodass beide gleichzeitig aus derselben Höhe aus der Ruhe zu fallen beginnen. Beschreibe, was du erwartest, wenn Luft in der Röhre ist und wenn die Luft abgepumpt ist, und begründe beides. Erkläre, warum für diesen Vergleich gleiche Anfangsbedingungen nötig sind. (3 BE)
4. Lege ein Papierscheibchen, das etwas kleiner ist als eine Münze, auf die Münze und lass beide zusammen aus etwa $1\,\mathrm m$ Höhe fallen, die Münze unten. Lass danach Münze und Scheibchen nebeneinander gleichzeitig fallen. Wenn du den Versuch nicht selbst durchführen kannst, verwende diese Beobachtung: Auf der Münze bleibt das Scheibchen liegen und kommt mit ihr unten an; nebeneinander kommt die Münze deutlich vor dem taumelnden Scheibchen an. Erkläre beide Beobachtungen und was der Versuch über den Fall leichter Körper zeigt, auf die keine Luft wirkt. (3 BE)

### Lösung

**Zu 1.** Ohne Luftwiderstand fällt jeder Körper nach $h = \frac{1}{2} g t^2$. Für $t = 0{,}61\,\mathrm s$ ergibt das $h = \frac{1}{2} \cdot 9{,}81\,\mathrm{m/s^2} \cdot (0{,}61\,\mathrm s)^2 \approx 1{,}83\,\mathrm m$, für $t = 0{,}60\,\mathrm s$ etwa $1{,}77\,\mathrm m$. Das Modell sagt für $1{,}80\,\mathrm m$ also eine Fallzeit zwischen $0{,}60\,\mathrm s$ und $0{,}61\,\mathrm s$ voraus, etwa in der Mitte, rund $0{,}605\,\mathrm s$. Die Stahlkugel mit $0{,}61\,\mathrm s$ und der Tischtennisball mit $0{,}62\,\mathrm s$ weichen davon um weniger als $0{,}02\,\mathrm s$ ab und passen im Rahmen der Messgenauigkeit dazu; das zerknüllte Blatt ist mit $0{,}65\,\mathrm s$ um mehr als $0{,}04\,\mathrm s$ und damit messbar langsamer, glattes Blatt und Feder brauchen das Drei- bis Sechsfache: Für sie beschreibt das Modell den Fall nicht. Die Luft hemmt jede Bewegung durch sie hindurch; dieser Luftwiderstand ist umso größer, je größer die Fläche ist, mit der ein Körper gegen die Luft fällt, und je schneller er ist. Beim glatten Blatt und bei der Feder trifft eine große Fläche auf sehr wenig Masse: Die Luft bremst sie so stark, dass sie nach kurzer Zeit kaum noch schneller werden und hin und her taumeln. Bei der kleinen, kompakten Stahlkugel ist die Bremswirkung auf dieser kurzen Strecke so klein, dass sie nicht messbar ist.

**Zu 2.** Glattes und zerknülltes Blatt sind zwei gleiche Blätter mit derselben Masse von $2{,}5\,\mathrm g$. Geändert ist nur die Form: glatt braucht es $1{,}6\,\mathrm s$ bis $2{,}4\,\mathrm s$, zerknüllt $0{,}65\,\mathrm s$. Der Unterschied kann also nicht an der Masse liegen, sondern an der Form und damit am Luftwiderstand. Die Stahlkugel ist etwa zwölfmal so schwer wie der Tischtennisball, beide fallen aber im Rahmen der Messgenauigkeit gleich schnell. Jans Aussage ist als allgemeine Regel falsch: Ein leichter Körper fällt nicht deshalb langsamer, weil er leicht ist. Entscheidend ist, wie stark die Luft ihn im Verhältnis zu seiner Masse bremst; bei gleicher Form und Größe wirkt sich die Bremsung auf den leichteren Körper stärker aus, auf einer längeren Strecke fiele der Tischtennisball deshalb merklich hinter die Stahlkugel zurück.

**Zu 3.** Mit Luft in der Röhre kommt die Münze zuerst unten an, die Feder schwebt langsam hinterher: Die Luft bremst die leichte, breite Feder stark und die kompakte Münze kaum. Ist die Luft abgepumpt, fallen beide nebeneinander und kommen gleichzeitig unten an. Ohne Luft gibt es keinen Luftwiderstand; beide fallen mit derselben Beschleunigung $g$. Da sie gleichzeitig aus derselben Höhe aus der Ruhe starten, beschreibt dasselbe Zeit-Ort-Gesetz $s(t) = \frac{1}{2} g t^2$ beide, und sie sind zu jedem Zeitpunkt gleich weit gefallen. Gleiche Anfangsbedingungen sind nötig, weil nur dann ein gleichzeitiges Ankommen zeigt, dass beide gleich fallen: Startete die Feder später, höher oder schon mit einer Geschwindigkeit, käme sie auch bei gleicher Beschleunigung zu einer anderen Zeit unten an.

**Zu 4.** Auf der Münze bleibt das Scheibchen liegen und kommt mit ihr unten an: Die Münze fällt voraus und drängt die Luft zur Seite, das Scheibchen fällt in ihrem Windschatten und wird von der Luft kaum gebremst. Es fällt deshalb mit derselben Beschleunigung wie die Münze. Nebeneinander trifft die Luft das Scheibchen mit seiner ganzen Fläche, sie bremst es stark, und es taumelt hinter der Münze her. Der Versuch zeigt: Das Scheibchen fällt nicht wegen seiner kleinen Masse langsamer, sondern wegen des Luftwiderstands. Wird es vor der Luft geschützt, fällt der leichte Körper wie der schwere, so wie Münze und Feder in der luftleeren Röhre.

### Bewertung

Jede Zeile des Rasters vergibt ihre BE einzeln: (a), (b) und (c) zählen je 1 BE, und eine BE gibt es nur, wenn alle in ihrer Teilleistung genannten Bestandteile vorliegen.

**Sichtbarer Rechenweg.** Ein Wert, der berechnet werden muss, zählt nur, wenn nachvollziehbar ist, wie er entsteht. Das ist der Fall, wenn die verwendete Beziehung mit eingesetzten Werten oder ein Zwischenschritt dasteht, oder wenn der Wert in einem einzigen Rechenschritt aus Werten folgt, die in der Aufgabe oder vorher in der Bearbeitung stehen, und eindeutig ist, aus welchen (etwa die Beschleunigung aus der Resultierenden und der Masse desselben Abschnitts). Ein Ergebnis, das mehrere Rechenschritte braucht oder aus verschiedenen Werten gebildet sein kann, braucht den Ansatz; ohne ihn erhält es die BE nicht, auch wenn es stimmt. Werte aus der Aufgabe und Werte, die die lernende Person vorher sichtbar bestimmt hat, dürfen ohne Wiederholung weiterverwendet werden. Hat die Bearbeitung die Beziehung für eine Art von Wert schon sichtbar aufgestellt oder an einem Beispiel vorgerechnet, zählen weitere Werte derselben Art ohne erneuten Ansatz. Eine Prüfung oder ein Nachweis mit Zahlen braucht die einzelnen Beiträge; das bloße Hinschreiben des erwarteten Ergebnisses ist keine Prüfung.

**Begründungen und Querverweise.** Verlangt ein Kriterium eine Begründung oder einen Bezug, etwa auf die Messgenauigkeit, muss er bei der Frage des Kriteriums stehen oder an einer anderen Stelle, die erkennbar dieselbe Frage beantwortet. Ein ausdrücklicher Verweis wie „wie in Teil 2 gezeigt“ zählt, wenn die Stelle, auf die er verweist, das Verlangte für genau diese Frage enthält. Eine Aussage, die an anderer Stelle eine andere Frage beantwortet, ersetzt die fehlende Begründung nicht. Arbeit, die nur behauptet und nicht gezeigt wird, etwa „Tabelle vollständig“ oder „wie in der Lösung“, zählt nicht. Ein Diagramm zählt als beigefügtes Foto oder als Beschreibung mit Achsen, Einheiten, Skala und Punkten. Derselbe Nachweis zählt in einem Kriterium nur einmal.

**Folgefehler.** Ein Rechen-, Ablese- oder Abschreibfehler kostet nur die BE des Kriteriums, in dem er entsteht. Folgefehler kosten keine weiteren Punkte: Wer mit dem falschen Wert folgerichtig und mit richtigem Vorgehen weiterarbeitet, erhält die folgenden BE. Ein fachlicher Fehler, etwa ein falsches Gesetz oder ein falscher Begriff, ist kein Rechenfehler; die Kriterien, die gerade dieses Gesetz oder diesen Begriff verlangen, erhalten keine BE.

Keine BE kosten: eigene Worte statt der Fachwörter, wenn klar ist, was gemeint ist; die Modellprüfung durch Einsetzen der gemessenen Zeit oder durch Vergleich mit der Fallzeit aus einer Wertetabelle; die Feststellung, dass der Tischtennisball am Rand der Messgenauigkeit liegt; bei einem selbst durchgeführten Versuch in Teil 4 eine eigene Beschreibung der Beobachtung, wenn sie zum Versuch passt.

Für diese Aufgabe gilt außerdem: Der Bezug auf die Messgenauigkeit in 1 (a) und 1 (b) muss bei der Prüfung des Modells stehen. Die Aussage in Teil 2, Stahlkugel und Tischtennisball fielen im Rahmen der Messgenauigkeit gleich schnell, vergleicht die beiden Körper miteinander, nicht mit dem Modell, und ersetzt diesen Bezug nicht.

| Schritt | BE | Kriterium |
| --- | ---: | --- |
| 1 | 3 | (a) Modell mit $h = \frac{1}{2} g t^2$ geprüft, etwa mit $1{,}83\,\mathrm m$ für $0{,}61\,\mathrm s$, und Stahlkugel und Tischtennisball als im Rahmen von $\pm 0{,}02\,\mathrm s$ durch das Modell beschrieben erkannt; (b) das zerknüllte Blatt als messbar langsamer, glattes Blatt und Feder als vom Modell nicht beschrieben erkannt, mit Bezug auf die Messgenauigkeit; (c) mit dem Luftwiderstand erklärt: Die Luft bremst umso stärker, je größer die Fläche gegen die Luft ist, und bei glattem Blatt und Feder ist diese Bremsung groß im Vergleich zu ihrer kleinen Masse, bei der kompakten Stahlkugel auf dieser Strecke nicht messbar. |
| 2 | 3 | (a) erkannt, dass glattes und zerknülltes Blatt dieselbe Masse haben und verschieden fallen, also die Form und damit der Luftwiderstand den Unterschied macht; (b) erkannt, dass Stahlkugel und Tischtennisball trotz etwa zwölffacher Masse im Rahmen der Messgenauigkeit gleich schnell fallen; (c) Jans Aussage als allgemeine Regel mit beiden Vergleichen zurückgewiesen; die Ergänzung, dass sich die Bremsung bei gleicher Form auf den leichteren Körper stärker auswirkt, ist richtig, die Begründung „weil er leichter ist“ allein erhält (c) nicht. |
| 3 | 3 | (a) mit Luft die Münze zuerst und die Feder später, ohne Luft beide gleichzeitig unten erwartet; (b) begründet, dass es ohne Luft keinen Luftwiderstand gibt und beide mit derselben Beschleunigung $g$ fallen, also bei gleichem Start demselben Zeit-Ort-Gesetz folgen; (c) gleiche Anfangsbedingungen genannt (gleiche Höhe, gleicher Zeitpunkt, aus der Ruhe) und begründet, dass sonst die Ankunftszeiten auch bei gleicher Beschleunigung verschieden wären. |
| 4 | 3 | (a) beide Beobachtungen beschrieben oder vorhergesagt: auf der Münze gemeinsam unten, nebeneinander das Scheibchen deutlich später; (b) erklärt, dass die Münze die Luft zur Seite drängt und das Scheibchen in ihrem Windschatten kaum gebremst wird, nebeneinander aber stark; (c) gefolgert, dass das Scheibchen wegen des Luftwiderstands und nicht wegen seiner Masse langsamer fällt und ein leichter Körper ohne Luftwiderstand wie ein schwerer fällt. |

Erreichbar sind 12 BE. Bestanden ist die Prüfung mit 10 BE.
