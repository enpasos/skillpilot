# U11 · Prüfung von Differentialgleichungen und Markov-Matrizen

Die unabhängige Erstlesung erfolgte an beiden ausgelieferten Bögen in Deutsch und Englisch, einschließlich ihrer 32 Bewertungskriterien. Die Eingangsartefakte in der U10-Fassung stimmen mit denen aus `bc1a77e971` überein. Dieser KI-Leser hat danach die Überarbeitung der U11-Prüfungen mitverfasst. Die unabhängige Lesung A bestätigte die zentralen Lösungen und Obergrenzen der Überarbeitung. Die unten aufgeführten Produktionsfingerprints identifizieren die bewerteten Aufgaben und Raster der Ausgabe `b380ef4a18e843f18f488a45c581bacc4996b722`. Die Punktangaben sind nachgerechnete Grenzen für beschriebene Antwortmuster.

## Differentialgleichungen, aeb49944-3b5a-558a-a916-d506c21328b3

20 Kriterien. Bestehen bei 17/20.

1. Für $y=3e^{-2t}-e^{4t}$ ist $y(0)=2$, $y'=-6e^{-2t}-4e^{4t}$ und $y'(0)=-10$. In der Umkehrfrage liefern $C=-4$ und $C\lambda=6$ den Exponenten $-3/2$. Die Funktionswerte steigen zum Nullpunkt, ihr Betrag fällt. Für $a<-5/2$ klingt die Exponentialfunktion ab, für $a=-5/2$ ist sie eins. Die Kettenregel ergibt $(Ce^{\lambda t})'=\lambda Ce^{\lambda t}$, auch bei $C=0$.
2. $A$ hat die Zeilen $(4,-15),(2,-7)$ und die unabhängigen Eigenrichtungen $v=(3,1)$ zu $-1$ sowie $w=(5,2)$ zu $-2$. In beiden Komponenten ist $(e^{-t}v)'=e^{-t}(-3,-1)=A(e^{-t}v)$. Die zweite reine Lösung ist $e^{-2t}w$. Wegen $(4,1)=3v-w$ gilt $u=(9e^{-t}-5e^{-2t},3e^{-t}-2e^{-2t})\to0$. Die beiden reinen Starts mit zweiter Komponente 2 ergeben $c=6,5$. Weitere gibt es nicht: Bei zwei nichtverschwindenden Gewichten ändert sich ihr Verhältnis wie $e^t$. Alternativ muss die Ableitung am Start parallel zum Start sein. Die Gleichung $\det((c,2),A(c,2))=2(c-5)(c-6)=0$ gibt dieselben Kandidaten, und sie werden durch die beiden reinen Lösungen bestätigt. Für $G$ zerfällt $(10,5)=2(3,1)+(4,3)$ in eine erhaltene und eine mit $e^{-5t}$ verschwindende Richtung. Der Grenzzustand ist $(6,2)$. Auch das konstante linke Funktional $(3,-4)$ bestimmt ihn in Verbindung mit der Kerngeraden. Für das letzte System sind beide reellen Eigenwerte negativ genau bei negativer Spur $k-6$ und positiver Determinante $-6k-4$, also $k<-2/3$. Bei Gleichheit bleibt ein Nullmodus. Die Diskriminante $(k+6)^2+16$ ist hier stets positiv.
3. $S=[v\ w]$ mit Inversenzeilen $(2,-5),(-1,3)$; in den Koordinaten $u=Sz$ wird $z'=\operatorname{diag}(-1,-2)z$. Zurücktransformiert ergibt dies für alle Starts $e^{At}=e^{-t}\begin{pmatrix}6&-15\\2&-5\end{pmatrix}+e^{-2t}\begin{pmatrix}-5&15\\-2&6\end{pmatrix}$. Die beiden Matrizen sind zugleich die Projektoren $A+2I$ und $-A-I$. Bei $e^{-t}=1/2$ gilt $e^{-2t}=1/4$. Die zugehörige konkrete Matrix ist $\frac14\begin{pmatrix}7&-15\\2&-4\end{pmatrix}$. Das Exponential bildet $(5,2)$ ohne Ausmultiplizieren auf $e^{-2t}(5,2)$ ab. Die Inverse existiert für alle $t$ und ist $S\operatorname{diag}(e^t,e^{2t})S^{-1}=e^{-At}$. Die Ableitung der vorgelegten fremden Exponentialmatrix bei null hat die Zeilen $(4,1),(-20,-5)$. Ihr charakteristisches Polynom ist $\lambda(\lambda+1)$.
4. Zum Zustand $(y',y)$ gehören die Systemmatrix mit Zeilen $(-1,30),(1,0)$ und der Start $(-17,1)$. Die Eigenpaare sind $(5,(5,1))$ und $(-6,(-6,1))$. Die Anfangsgewichte −1,2 ergeben $u(t)=-e^{5t}(5,1)+2e^{-6t}(-6,1)$, also $y=-e^{5t}+2e^{-6t}$. Für die Matrix mit Zeilen $(-2,-k),(1,0)$ erzwingt $(3,1)$ den Eigenwert 3 und $k=-15$. Die andere Richtung ist $(-5,1)$ mit Lösung $Ce^{-5t}$ für $C\ne0$. Allgemein lautet die Determinante der verschobenen Begleitmatrix $\lambda^2+b\lambda+k$; Einsetzen von $e^{\lambda t}$ ergibt dasselbe Polynom als Faktor einer überall von null verschiedenen Funktion.

| Antwortmuster bei sonst vollständiger Bearbeitung | Höchstens erreichbar |
|---|---:|
| Weder die konkrete Kombination differenziert noch den Exponenten aus Anfangsrate und Startwert bestimmt | 16,50/20 |
| Das gegebene zweikomponentige System nicht aus seinem konkreten Start gelöst, aber ein begründeter Teilansatz vorhanden | 16,75/20 |
| Nur Formalansatz, nur eine bestimmte Spalte oder nur eine einzelne Zeitprobe des Matrixexponentials, ohne allgemeine konkrete Matrix | 16,75/20 |
| Eigenbasis-Herleitung, sämtliche konkreten Matrixeinträge und Wirkung auf den gegebenen Vektor ausgelassen | 15,50/20 |
| Allgemeine Einträge richtig und hergeleitet, nur die nachgeschaltete Einsetzprobe fehlt | 19,75/20 |
| Keine aus beiden Anfangsdaten hergeleitete Zeitentwicklung des Problems zweiter Ordnung oder keine Verbindung zum geforderten Zustandssystem, einzelner Anfangsschritt richtig | 16,75/20 |
| Das konkrete Anfangswertproblem 4a vollständig ausgelassen, aber 4b/c richtig | 15,50/20 |
| Nur der umgekehrte Parameterfall und der allgemeine Zusammenhang mit dem charakteristischen Polynom fehlen | 19,50/20 |

Vor der Revision ließ der ganze Verzicht auf 4a noch 17/20 zu. Dasselbe galt, wenn weder die allgemeine Matrix hergeleitet noch ihre Einträge oder ihre Wirkung auf den angegebenen Eigenvektor ermittelt wurden. Für die aktuelle Aufgabe zählen vertauschte oder reskalierte Eigenvektoren, zwei unabhängige korrekt gelöste Fundamentallösungen sowie eine konkret begründete Projektorzerlegung. Ein richtig hergeleitetes Paar numerischer Koeffizientenmatrizen vor den Exponentialfunktionen bestimmt alle vier funktionalen Einträge unmittelbar. Eine einzelne berechnete Spalte bestimmt den zeitabhängigen Operator dagegen nicht. Die 3,75 Punkte für die zentrale Matrixrechnung unterscheiden diese Leistungen. Der isolierte Nachweis der Inversen und das Bestimmen des anderen Generators können zusammen fehlen und lassen noch 19,50 zu. Ebenso bleiben 19,25, wenn die zusätzlichen Fragen zu reinen Starts, dem anderen stationären System und dem Stabilitätsparameter gemeinsam entfallen.

Ein skalarer Einstieg in 4a ist zulässig: Der Ansatz führt zu beiden Zeitmoden, beide Anfangsdaten legen ihre Koeffizienten fest und die zugehörigen Zustandsrichtungen und Anfangswerte verbinden die erhaltene Lösung mit dem geforderten zweikomponentigen System. Ein richtig gelöstes System in vertauschten Koordinaten kann zurückübersetzt werden. Für den Nachweis einer reinen Lösung in Aufgabe 2 reicht eine Vektorgleichung, die beide tatsächlichen Komponenten und den Ableitungsfaktor enthält.

## Markov-Matrizen, 5077499c-17df-5205-b359-5e1e6a134ad0

12 Punkte, Bestehen bei 10. Die aus dem Anfangszustand hergeleitete allgemeine Bahn trägt 3,5 Punkte.

1. $P$ hat einen negativen Eintrag. $Q$ hat die Spaltensummen $11/12$ und $13/12$. Bei $M$ sind alle Einträge nichtnegativ und jede Spalte hat Summe eins. Ohne Determinante folgt für $M-I$ aus den drei Spaltensummen null die Abhängigkeit der drei Zeilen. Eine direkte Konstruktion liefert ebenfalls $M(7,13,9)=(7,13,9)$. Der Einsnormbeweis benutzt die Nichtnegativität und die Spaltensummen: $\|Mx\|_1\le\sum_j|x_j|\sum_i m_{ij}=\|x\|_1$. Für einen reellen Eigenvektor folgt $|\lambda|\le1$. Für jede spaltenstochastische Matrix ist die Summe der Koordinaten invariant. Ein Eigenvektor zu einem anderen Eigenwert als eins muss daher Koordinatensumme null haben; beim vorgeschlagenen Vektor beträgt sie sieben. Die zweite Markov-Matrix hat Eigenwert eins und als anderen Eigenwert $3/5+3/4-1=7/20$. Die Richtung $(1,-1)$ trägt den zweiten Eigenwert, unmittelbar durch Subtraktion der beiden Spalten überprüfbar. Der überprüfte rechte Fixvektor zeigt zugleich, dass diese konkrete Matrix die obere Schranke erreicht.
2. Die Spalten der Übergangsmatrix sind $(9/10,1/10)$ und $(3/10,7/10)$. Die 1200 Fahrräder bleiben im System. Die Spalten geben bedingte Übergangswahrscheinlichkeiten an. In einem stationären Erwartungsvektor ersetzen die erwarteten Zugänge genau die erwarteten Abgänge, also $h/10=3b/10$. Das ergibt die erwarteten stationären Bestände $(900,300)$. Die Anfangsabweichung $(-600,600)$ ist eine Eigenrichtung zu $3/5$. Daher $u_k=(900,300)+(3/5)^k(-600,600)$. Ebenso ergibt die skalare Gleichung $h_{k+1}=360+3h_k/5$ durch Abziehen des Fixpunkts 900 die ganze Bahn. Im Rückwärtsfall ist $h=4b$, also $h/10=fb$ und $f=2/5$.

Die erwarteten Bestände nach drei Nächten lauten $3852/5$ und $2148/5$. In der Vorfassung erschienen diese Zahlen als Anzahlen tatsächlich geparkter Fahrräder. Die aktuelle Aufgabe definiert die bedingten Übergangswahrscheinlichkeiten und berechnet Erwartungswerte, die Bruchteile sein dürfen. In jeder Realisierung bleiben die 1200 Fahrräder ganzzahlig verteilt. Stationarität verlangt den Ausgleich der erwarteten Zu- und Abgänge über eine Nacht. Weder der Ausgleich der realisierten Fahrten in jeder einzelnen Nacht noch Unabhängigkeit zwischen den Fahrrädern ist für die Erwartungsrechnung erforderlich.

| Antwortmuster bei sonst vollständiger Bearbeitung | Höchstens erreichbar |
|---|---:|
| Nur ein begründeter Teil des Nachweises der scharfen Spektralschranke: allgemeine obere Schranke oder bestimmter, belegter rechter Fixvektor fehlen | 9,75/12 |
| Keine zur Übergangsrichtung passende Erwartungsbilanz für den stationären Vektor, begründeter Teilansatz vorhanden | 9,75/12 |
| Stationärer Zustand, Anfangsabweichung, Eigenwert und einzelne Nächte können richtig sein. Eine ganze aus dem gegebenen Start bestimmte Bahn fehlt | 9,75/12 |
| Die ganze Bahn ist leer, alle anderen Aufgaben sind vollständig gelöst | 8,50/12 |
| Nur die umgekehrte Übergangswahrscheinlichkeit fehlt | 11,75/12 |
| Die Klassifikation der drei Matrizen, das Summenverbot und das gesonderte Zweizustandsbeispiel fehlen | 11/12 |

Im alten Raster ergaben alle übrigen Aufgaben bei leerer Bahn 9,5/12. Bereits eine zulässige Gutschrift von 0,5 für die erkannte Anfangsabweichung und ihren Modus konnte deshalb auch ohne allgemeine Lösung zum Bestehen reichen. Diese 0,5 waren eine erlaubte Teilbewertung und keine vorgeschriebene Note. Die neue ausdrückliche Obergrenze beträgt für solche Vorarbeit 1,25 von 3,5, bei einer Bestehensschwelle von 10/12. Eine Eigenzerlegung und eine gelöste affine Rekursion für Hill mit Ergänzung von Harbor zum Gesamtbestand sind gleichwertig. Beide liefern einen ausdrücklich bestimmten und überprüfbaren erwarteten Bestandsvektor für jedes $k$.

Ein einzelner überschaubarer Rechenfehler bei sonst sichtbarem korrektem Verfahren kostet höchstens einmal 0,5 Punkte. In den beiden Bögen bleiben dann mindestens 19,5/20 bzw. 11,5/12. Auch ein weiterverwendeter eigener Zahlenwert wird nur einmal abgezogen. Die Auslassungsgrenzen betreffen fehlende mathematische Leistungen. Die 17 zugehörigen rechnerischen Gegenproben und die sechs Entscheidungen zu den einzelnen Fachzielen sind getrennt erfasst.

## Editionsbindung

Die beiden früheren Aufgaben- und Rasterfassungen wurden aus dem ausgelieferten Git-Objekt mit der Produktionsimplementierung identifiziert. Für den Markov-Bogen existiert zusätzlich die bereits archivierte Fassung aus `604cefa02b`. Die kumulative Bestandsprobe enthält 33 frühere Ausgaben für 28 verschiedene Prüfungsziele. Frühere Gesamtergebnisse behalten den Leistungsanspruch ihrer damaligen Edition.

| Ziel | Aufgabenrevision | Rasterrevision | Editionsfingerprint |
|---|---|---|---|
| `aeb49944-3b5a-558a-a916-d506c21328b3` | `81716b38806f951431d4a320c14ffb79b261fa5bdf69165b995410d2c0373ed8` | `1d1a7c02ca6dd97a5880bfef52f13b8c2036488099858cbd8d8925b97c19e68f` | `1553039b4f343d1ec398428fdc5bd48408c2d5a47129e0a638e4f58740027a25` |
| `5077499c-17df-5205-b359-5e1e6a134ad0` | `41aa77376dd579a7f86de4a5ea22a15624f5aa80139e6d8dde3abea4e0315024` | `bb276501276c54ad3505993e27724548aa3402fb2c665ab34ceddc9992458932` | `c21e320d23c1459ce5b2b2696c412a50f744909c66df092ab67cc60fb690bc73` |
