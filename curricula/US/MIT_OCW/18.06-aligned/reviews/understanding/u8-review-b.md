# U8 – Fachliche Lesung B der beiden Abschlussaufgaben

Die unabhängige Erstlesung verglich die deutschen und englischen Aufgaben, Lösungen und alle 32 Rasterkriterien der ausgelieferten Ausgabe `387f7b9170` (#485). Auf dieser Grundlage hat dieser KI-Leser auch an der Überarbeitung der Klausuren mitgewirkt. Die folgenden Gegenrechnungen beziehen sich auf die fachliche Schlussfassung `36626665c5ebecb88e23674a69e8056ef65057d8`. Reale Lernende oder externe Prüfer waren an dieser Lesung nicht beteiligt.

## Erster Bogen · 14 von 17 Punkten

1. Im Ausgangssystem erzwingen die zweite und vierte Zeile $(1,-3)$, was die erste Zeile verletzt. Die Normalgleichungen haben die Matrix mit Zeilen $(6,4),(4,6)$ und die rechte Seite $(8,2)$. Es folgen $\hat x=(2,-1)$, $p=(0,-1,3,-2)$ und $e=(1,-2,0,1)$. Beide Spaltenprodukte mit $e$ sind null. Eine vom Muster verschiedene Rechnung setzt $u=x_1-2$, $v=x_2+1$ und erhält für jede Wahl das Fehlerquadrat $6+5(u+v)^2+(u-v)^2$. Gleichheit verlangt $u=v=0$. Auch die orthogonale Zerlegung mit Gleichheitsfall oder der positiv definite Gramterm sind gültig. Erweitert man um die Spaltensumme, liefern alle $(2-s,-1-s,s)$ dieselbe Projektion. Das ursprüngliche Spaltenpaar ist unabhängig und legt daher die beiden kombinierten Koeffizienten eindeutig fest.
2. Die Spalten $1,t$ für $t=(1,3,4,8)$ geben die Normalgleichungen mit Zeilen $(4,16),(16,90)$ und rechter Seite $(18,85)$. Die Gerade $b=5/2+t/2$ hat Höhen $(3,4,9/2,13/2)$ und Fehler $(-1,1,1/2,-1/2)$. Ihre Summe ist null, ebenso $-1+3+2-4$. Diese beiden Prüfungen beziehen sich auf die Ebene der Designspalten in vier Dimensionen. Die fünfte Beobachtung bei $t=6$ muss $11/2$ sein. Die Gleichung für den Achsenabschnitt erzwingt den fünften Fehler null. Umgekehrt erfüllt diese Wahl beide verlängerten Normalgleichungen.
3. Die zentrierte Zeitspalte $T=(-3,-1,0,4)$ hat Summe null und Quadratnorm 26. Die unnormierten Gewichte sind $9/2,1/2$. Für die beiden Einheitsspalten sind die Koordinaten $9,13/\sqrt{26}$. Damit erhält man denselben Höhenvektor und dessen Quadratnorm $81+169/26=175/2$. Aus $Q^TQ=I$ folgt die Idempotenz von $P=QQ^T$. Die erste Spalte entsteht durch die beiden Koordinaten $1/2,-3/\sqrt{26}$ des ersten Einheitsvektors und ist $(31,19,13,-11)/52$. Eine horizontale Linie erfordert $-6-5+4b_4=0$, also $b_4=11/4$. Gleichwertig sind die unnormierten Projektionen, wenn die Beziehung zu den normierten Koordinaten gezeigt wird.

Im alten Raster ergaben alle übrigen Leistungen zusammen **14/17**, auch wenn Quadratnorm, Projektorbegründung und gesamte konkrete erste Spalte fehlten. Die vier alten Kriterien zum allgemeinen Minimum schlossen einen bloßen Vergleich mit einzelnen Versuchsvektoren dagegen schon aus. Die aktuelle Fassung unterscheidet folgende tatsächlich erreichbaren Punkte bei ansonsten voller Leistung.

| Vorgelegte Leistung | Punkte |
|---|---:|
| Nur einzelne Zahlenversuche, kein Beweis des globalen Minimums und seiner Gleichheitsbedingung | höchstens 13 |
| Fehlerbedingungen genannt, aber keine Richtung am selbst berechneten Residuum konkret geprüft | höchstens 13,75 |
| Genau eine der beiden unabhängigen Richtungen vollständig am eigenen Residuum geprüft | 15,25 |
| Projektor oder erste Spalte angegeben, keine konkrete Komponentenrechnung | höchstens 13,75 |
| Beide konkreten Komponentengewichte begründet, Projektion daraus nicht zusammengesetzt | 15,25 |
| Quadratnorm und Idempotenzbegründung ausgelassen, konkrete Projektorwirkung korrekt | 16,25 |
| Gesamte Familie bei abhängiger Zusatzspalte ausgelassen | 16,25 |

Eine Bearbeitung darf zentrierte Zeiten verwenden. Für die Residuenprüfung wird dabei der Bezug zwischen der zentrierten und der ursprünglichen Zeitspalte begründet. Einzelne positive Teilpunkte belegen weder beide Richtungstests noch die vollständig ausgeführte Synthese aus den Koordinaten.

## Zweiter Bogen · 12 von 15 Punkten

1. Die ersten beiden Zählerspalten haben Länge neun und Skalarprodukt null. Ihr Kreuzprodukt ist $(36,63,-36)$. Die Normbedingung erlaubt als dritte Zählerspalten genau $\pm(4,7,-4)$. Das homogene System für die Normale liefert dieselben zwei Möglichkeiten. Mit positivem ersten Eintrag ist $Q^T(2,2,1)=(2,1,2)$, beide Vektoren haben Länge drei. Die Normgleichheit für alle Eingaben folgt aus $Q^TQ=I$. Das einzige nötige Produkt für die dritte Koordinate von $(0,1,1)$ ist $(7-4)/9=1/3$. Die ersten beiden Spalten liefern $Q_2^TQ_2=I_2$. Das umgekehrte Produkt hat Rang zwei und kann daher in drei Dimensionen keine Identität sein.
2. Gram–Schmidt ergibt $A=a$, $B=b-a=(1,-1,1,0)$ und $C=c-2a-B=(-1,0,1,1)$. Die drei paarweisen Skalarprodukte sind null, die drei Quadratnormen sind drei. Division durch $\sqrt3$ liefert die Spalten von $Q$. Die Rückdarstellungen $b=A+B$, $c=2A+B+C$ belegen die umgekehrte Inklusion der linearen Hüllen. Beim ersetzten $c_s$ erzwingen schon die zweite und dritte Koordinate die Koeffizienten eins und zwei vor $a,b$. Die vierte passt und die erste verlangt $s=5$. Genau dann ist der dritte Rest null. Modifiziertes Gram–Schmidt und die beiden Orthogonalitätsbedingungen für den dritten Rest sind gültige Wege.
3. $R=\sqrt3\begin{pmatrix}1&1&2\\0&1&1\\0&0&1\end{pmatrix}$ kommt aus den Spaltenkombinationen oder aus $Q^TA$. Insbesondere ist $q_3^Tb=0$, weil $b=A+B$. Die positiven Restlängen auf der Diagonalen machen die Dreiecksmatrix invertierbar. Verdoppeln der ersten Originalspalte multipliziert $R$ rechts mit $\operatorname{diag}(2,1,1)$, während die positive Wahl der Richtungen dieselbe bleibt. Für den Ausgleich ist $Q^T(d-QR\hat x)=0$ äquivalent zu $R\hat x=Q^Td$. Alternativ lässt sich $R^T$ in den Normalgleichungen kürzen. Die rechte Seite ist $\sqrt3(1,0,-1)$. Von unten folgen $x_3=-1,x_2=1,x_1=2$. Der Fit ist $(2,1,-1,0)$, sein Fehler $(0,1,1,-1)$. Die Originalspaltenprodukte sind $1-1$, $1-1$ und $1+2-3$, jeweils null. Tests an den drei Einheitsspalten sind gleichwertig.

**Der frühere Bogen ließ ohne die gesamte QR-Ausgleichsrechnung 13/15 zu.** Die korrekte Faktorisierung allein brachte den Prüfling damit über die Grenze. Die aktuelle Fassung hat folgende Grenzen.

| Vorgelegte Leistung | Punkte |
|---|---:|
| Keine konkrete quadratische Ergänzung, keine der beiden numerischen Koordinatenanwendungen, übrige Aufgaben korrekt | 11,75 |
| Keine Ermittlung der beiden Vorzeichen, aber korrekt benutzte positive dritte Spalte | bei null für das Ergänzungskriterium 13,75 |
| Beide Schmidt-Reste und ihre Normierung ausgelassen, Hüllen- und Abbruchargument gültig | 11,75 |
| Hüllenbeweis und Abbruchparameter ausgelassen | 14,5 |
| Nur Faktorformel, keine konkreten Faktorkoeffizienten oder skalierte Matrix | höchstens 11,75 |
| Faktoren und Skalierung vollständig, gesamter QR-Ausgleich fehlt | 11,25 |
| Vollständige allgemeine Herleitung ohne einen ausgeführten numerischen Rückwärtsschritt | höchstens 11,75 |
| Numerisch eingesetztes und gelöstes System ohne fachliche Herleitung, auch keine nachträgliche Residuenbegründung | höchstens 11,75 |
| Ausgleich über das Dreieckssystem korrekt begründet und gelöst, Fehler und Orthogonalitätsprüfung ausgelassen | 14,5 |

Bei sonst voller Leistung kostet ein einzelner kleiner Rechenfehler höchstens 0,5 Punkte einmal. Das ergibt auf diesen Bögen mindestens 16,5/17 beziehungsweise 14,5/15. Folgeergebnisse mit dem eigenen Ansatz werden entsprechend weiterbewertet. Ein ausdrücklich beibehaltener Modellfehler, etwa das unlösbare Ausgangssystem als exakte Dreiecksaufgabe zu behandeln, betrifft die sachlich verfehlte Leistung.

## Gegenstand der Nachweise

Die explizite erste Prüfungskante zur Geradenanpassung sichert das Aufstellen der zwei Designspalten vor dem konkreten Datenfall. Das orthonormale Projizieren setzt eigenständig den Projektor und die orthonormalen Koordinaten voraus. Die zweite Prüfung schließt an QR an, das sowohl die Schmidt-Reste als auch die Least-Squares-Bedingung benötigt. Für das erste Papier sind die Ziel-ID `526ab6b8-71d3-51f2-b09e-f6d4fd8d57cb` und für das zweite `cc6d81c1-b8d2-511c-8de0-27173501d28f` stabil geblieben. Beide vorher veröffentlichten Ausgaben sind mit ihren tatsächlichen Aufgaben-, Raster- und Editionsfingerprints in der historischen Backend-Fixture gesichert. Ein älterer Gesamtpunktwert lässt sich weiter seiner geprüften Ausgabe zuordnen. Er erhält dadurch keine neue Interpretation als Ausführung der verschärften Teilaufgaben.

Die zwölf Transferaufträge haben eine gesonderte unabhängige Lesung in `u8-transfer-reading.md`. Die vorliegende Prüfung nimmt ihre fachliche Aussage aus den hier nachgerechneten regulären Abschlussaufgaben und ihren Rastern. Sie behauptet keine Wirkungsmessung bei einer menschlichen Lerngruppe.
