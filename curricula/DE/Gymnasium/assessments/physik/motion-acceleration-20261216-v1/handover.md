# Gelingt die Übergabe?

Zwei Modellwagen fahren auf geraden, parallelen Schienen. Beide Schienen tragen dieselben Ortsmarken, die nach rechts größer werden. Für die Übergabe eines Päckchens müssen die Wagen im selben Augenblick an derselben Marke sein und mit derselben gerichteten Geschwindigkeit fahren. Ihre vorderen Kanten gelten als Messpunkte.

Das Zeit-Geschwindigkeits-Diagramm zeigt den Ausschnitt von Sekunde 1 bis Sekunde 5 des Films. Für den blauen Wagen verläuft der Graph geradlinig von $(1\,\mathrm{s}\mid -1\,\mathrm{m/s})$ nach $(5\,\mathrm{s}\mid +3\,\mathrm{m/s})$. Für den gelben Wagen ist es eine waagerechte Linie bei $+2\,\mathrm{m/s}$. Im ersten Bild des Ausschnitts befindet sich die vordere Kante des blauen Wagens an der Marke $-2\,\mathrm{m}$, die des gelben an der Marke $-6{,}5\,\mathrm{m}$.

**A.** Kann die Übergabe in diesem Ausschnitt gelingen? Falls ja, wann und wo? Begründe, ob es einen weiteren möglichen Zeitpunkt gibt. Zeige dazu für beide Wagen, wie du aus dem Diagramm Gesetze für Geschwindigkeit und Ort zu jeder Filmzeit im Ausschnitt gewinnst. Gib ihren Gültigkeitsbereich an und prüfe sie an einem bekannten Wert.

**B.** Beim nächsten Versuch fährt Blau genau wie zuvor. Der gelbe Wagen fährt wieder gleichförmig. Die Übergabe soll bei Filmzeit $3\,\mathrm{s}$ gelingen. Welche Geschwindigkeit und welche Ortsmarke bei Filmzeit $1\,\mathrm{s}$ muss das Team für Gelb einstellen? Überprüfe beide Bedingungen für die Übergabe.

**C.** Zu einer anderen Fahrt hat das Team nur zwei Ortsmessungen. Die Messung nach $2\,\mathrm{s}$ ergibt $9\,\mathrm{m}$, die nach $8\,\mathrm{s}$ ergibt $3\,\mathrm{m}$. Im Protokoll steht

$$\frac{3\,\mathrm{m}-9\,\mathrm{m}}{8\,\mathrm{s}-2\,\mathrm{s}}=-1\,\mathrm{m/s}.$$

Mia will damit die Geschwindigkeit bei $8\,\mathrm{s}$ angeben. Erkläre an einem Zeit-Ort-Diagramm, was die Rechnung bedeutet. Prüfe Mias Aussage anhand zweier möglicher Fahrten mit diesen Messwerten. Du kannst die Graphen auch in Worten eindeutig beschreiben.

## Lösung und Bewertung

Die Zeit $\tau$ in Sekunden seit dem ersten Bild ist die Filmzeit in Sekunden minus eins. Im Folgenden sind alle Maßzahlen in SI-Einheiten angegeben. Für $0\leq\tau\leq 4$ steigt die Geschwindigkeit von Blau pro Sekunde um $1\,\mathrm{m/s}$, die von Gelb bleibt bei $+2\,\mathrm{m/s}$. Die beiden Gesetze lauten $v_B=-1+\tau$ und $v_G=2$. Die Änderung des Ortes bei Blau ergibt sich aus einem Rechteck mit vorzeichenbehaftetem Beitrag $-\tau$ und einem Dreieck mit dem Beitrag $\frac{\tau^2}{2}$. Zusammengenommen erfassen sie auch den Richtungswechsel. Bei Gelb genügt ein Rechteck. Es folgt $x_B=-2-\tau+\frac{\tau^2}{2}$ und $x_G=-6{,}5+2\tau$. Bei $\tau=0$ stimmen alle vier Anfangswerte mit dem ersten Bild und dem Diagramm überein. Für Blau sind es $-2\,\mathrm{m}$ und $-1\,\mathrm{m/s}$, für Gelb $-6{,}5\,\mathrm{m}$ und $+2\,\mathrm{m/s}$.

**A.** Die Geschwindigkeiten stimmen nur bei $\tau=3$ überein, denn die blaue Gerade steigt und die gelbe ist waagerecht. Dann ist $x_B=-2-3+4{,}5=-0{,}5$ und $x_G=-6{,}5+6=-0{,}5$. Bei Filmzeit $4\,\mathrm{s}$ gelingt die Übergabe an der Marke $-0{,}5\,\mathrm{m}$. Beide fahren mit $+2\,\mathrm{m/s}$.

**B.** Bei Filmzeit $3\,\mathrm{s}$ ist $\tau=2$. Blau hat die Geschwindigkeit $+1\,\mathrm{m/s}$ und befindet sich bei $-2\,\mathrm{m}$. Gelb muss also mit $+1\,\mathrm{m/s}$ fahren. In den zwei Sekunden legt Gelb nach rechts $2\,\mathrm{m}$ zurück. Bei Filmzeit $1\,\mathrm{s}$ muss Gelb also an der Marke $-4\,\mathrm{m}$ sein. Die Kontrolle liefert $-4\,\mathrm{m}+2\,\mathrm{m}=-2\,\mathrm{m}$ und beide Geschwindigkeiten sind $+1\,\mathrm{m/s}$.

**C.** Die Steigung der Verbindungsgeraden der beiden Messpunkte gibt die mittlere gerichtete Geschwindigkeit an. Bei einer gleichförmigen Fahrt ist der Ortsgraph selbst diese Gerade. Dann hat Mia recht. Ein anderer möglicher Ortsgraph ist eine nach oben gekrümmte Parabel durch beide Punkte, die am zweiten Punkt eine waagerechte Tangente hat. Dazu passt eine Geschwindigkeit, die in sechs Sekunden linear von $-2\,\mathrm{m/s}$ auf null steigt. Die gerichtete Dreiecksfläche beträgt $-6\,\mathrm{m}$. Auch so erreicht der Wagen die Marke $3\,\mathrm{m}$, in diesem Fall mit Endgeschwindigkeit null. Die Messwerte legen die Endgeschwindigkeit also nicht fest.

Bestehensgrenze 17 von 20 BE. Pro Leistung 3 BE für den Kern und 1 BE für die Ergänzung. Fehlt der Kern oder bleibt ein fachlicher Widerspruch dazu bestehen, entfallen alle 4 BE dieser Leistung. Einzelner kleiner Rechen-, Zeichen- oder Einheitenfehler bei korrektem Ansatz höchstens 0,5 BE Abzug. Folgefehler nur einmal werten. Wer etwa für Blau bei $4\,\mathrm{s}$ versehentlich $-0{,}6\,\mathrm{m}$ berechnet und die Übergabe nach dem Vergleich mit $-0{,}5\,\mathrm{m}$ folgerichtig ausschließt, behält den Kern von Teil 3. Andere Zeitursprünge, andere konsistent erklärte Achsen, geometrische oder rechnerische Herleitungen sowie andere gültige Gegenbeispiele zählen gleich. Eindeutige Wortbeschreibungen genügen. Eine richtige Endzahl ohne Begründung belegt keinen Kern.

1. Kern sind beide Geschwindigkeitsgesetze mit Begründung am Diagramm und richtigem Zeitbezug. Ergänzung ist die ausdrückliche Zuordnung der Gültigkeitsgrenzen.
2. Kern sind die aus dem Geschwindigkeitsverlauf begründeten Ortsgesetze beider Wagen einschließlich Anfangsmarken. Das Integral mit passenden Grenzen ist gleichwertig. Ergänzung ist eine Kontrolle an einem bekannten Messwert oder eine zusätzliche Prüfung der Flächenbilanz.
3. Kern ist die Prüfung beider Übergabebedingungen zum selben Zeitpunkt mit nachvollziehbarer Eindeutigkeit. Die lineare Gleichung mit genau einer Lösung genügt für die Eindeutigkeit. Ergänzung ist die vollständige Angabe von Filmzeit, Marke und gemeinsamer Geschwindigkeit mit Einheiten. Wer die Übergabe infolge eines Rechenfehlers folgerichtig ausschließt, nennt zum betrachteten Zeitpunkt beide berechneten Orte und Geschwindigkeiten mit Einheiten. Auch das erfüllt die Ergänzung.
4. Kern ist die begründete Rückrechnung beider Einstellungen in B mit Prüfung beider Übergabebedingungen. Der Rückweg selbst kann diese Prüfung enthalten. Ergänzung ist die ausdrückliche Zuordnung der Startmarke zur richtigen Filmzeit.
5. Kern sind die Deutung als mittlere gerichtete Geschwindigkeit am Graphen und zwei passende Verläufe mit verschiedenen Endgeschwindigkeiten. Die Lösung zeigt, dass die beiden Messungen die Geschwindigkeit bei $8\,\mathrm{s}$ nicht festlegen. Wer $-1\,\mathrm{m/s}$ für unmöglich erklärt, widerspricht dem Kern. Ein gesonderter Nachweis der Möglichkeit ist nicht nötig. Ergänzung ist die rechnerische Kontrolle der Ortsänderung des Gegenbeispiels oder eine gleichwertige geometrische Kontrolle.

# Can the carts pass the parcel?

Two model carts move along straight, parallel tracks with identical position marks increasing to the right. To pass a parcel, the carts must be at the same mark at the same instant and have the same signed velocity. Use the front edge of each cart as its reference point.

The velocity–time graph covers the interval from $1\,\mathrm{s}$ to $5\,\mathrm{s}$ on the video clock. For the blue cart, the graph is a straight line from $(1\,\mathrm{s},-1\,\mathrm{m/s})$ to $(5\,\mathrm{s},+3\,\mathrm{m/s})$. For the yellow cart, it is a horizontal line at $+2\,\mathrm{m/s}$. In the first frame of the interval, the front of the blue cart is at $-2\,\mathrm{m}$ and the front of the yellow cart at $-6.5\,\mathrm{m}$.

**A.** Is a handover possible during this interval? If so, when and where? Explain whether there is another possible time. In your reasoning, show how you obtain equations for both carts’ velocities and positions from the graph for any video time in this interval. State the range of validity and check your equations against a known value.

**B.** In the next trial the blue cart moves exactly as before. The yellow cart again moves at constant velocity. The handover is required at video time $3\,\mathrm{s}$. What velocity and what position at video time $1\,\mathrm{s}$ should the team set for the yellow cart? Check both conditions for the handover.

**C.** For a different trip the team has just two position readings, $9\,\mathrm{m}$ at $2\,\mathrm{s}$ and $3\,\mathrm{m}$ at $8\,\mathrm{s}$. The log reads

$$\frac{3\,\mathrm{m}-9\,\mathrm{m}}{8\,\mathrm{s}-2\,\mathrm{s}}=-1\,\mathrm{m/s}.$$

Mia wants to use this result as the velocity at $8\,\mathrm{s}$. Explain the calculation using a position–time graph. Check Mia’s claim using two possible trips with these readings. You may describe the graphs unambiguously in words.

## Solution and scoring

The elapsed time $\tau$ in seconds since the first frame equals the video time in seconds minus one. All numerical equations below use SI units. For $0\leq\tau\leq 4$ the blue cart gains $1\,\mathrm{m/s}$ in velocity each second, while the yellow cart maintains $+2\,\mathrm{m/s}$. Thus $v_B=-1+\tau$ and $v_Y=2$. For the blue cart the displacement is the sum of a signed rectangular contribution $-\tau$ and a triangular contribution $\frac{\tau^2}{2}$. Together these account for the reversal. A rectangle suffices for the yellow cart. Hence $x_B=-2-\tau+\frac{\tau^2}{2}$ and $x_Y=-6.5+2\tau$. At $\tau=0$ all four initial values match the first frame and graph. The blue cart has position $-2\,\mathrm{m}$ and velocity $-1\,\mathrm{m/s}$, the yellow cart $-6.5\,\mathrm{m}$ and $+2\,\mathrm{m/s}$.

**A.** The velocities agree only at $\tau=3$ because the blue line rises and the yellow line is horizontal. At this time $x_B=-2-3+4.5=-0.5$ and $x_Y=-6.5+6=-0.5$. The handover is possible at video time $4\,\mathrm{s}$ at the $-0.5\,\mathrm{m}$ mark. Both carts are moving at $+2\,\mathrm{m/s}$.

**B.** At video time $3\,\mathrm{s}$, $\tau=2$. The blue cart has velocity $+1\,\mathrm{m/s}$ and position $-2\,\mathrm{m}$. The yellow cart must therefore move at $+1\,\mathrm{m/s}$. In two seconds it travels $2\,\mathrm{m}$ to the right, so it must be at the $-4\,\mathrm{m}$ mark at video time $1\,\mathrm{s}$. Checking gives $-4\,\mathrm{m}+2\,\mathrm{m}=-2\,\mathrm{m}$ and both velocities are $+1\,\mathrm{m/s}$.

**C.** The slope of the straight line through the two recorded points gives the average velocity. For motion at constant velocity this line is the position graph itself. In that case Mia is right. Another possible position graph is an upward-curving parabola through the two points with a horizontal tangent at the second point. This corresponds to a velocity rising linearly from $-2\,\mathrm{m/s}$ to zero in six seconds. The signed triangular area is $-6\,\mathrm{m}$. The cart again reaches the $3\,\mathrm{m}$ mark, this time with zero final velocity. The two readings therefore do not determine the final velocity.

The pass mark is 17 out of 20. Each criterion earns 3 marks for essential evidence and 1 mark for additional detail. Award zero for the entire criterion if essential evidence is missing or persistently contradicted. Deduct at most half a mark for a single minor calculation, plotting or unit slip with sound reasoning. Penalise a carried error once. For example, a slip giving $-0.6\,\mathrm{m}$ for blue at $4\,\mathrm{s}$ followed by a sound comparison with $-0.5\,\mathrm{m}$ and rejection of the handover still meets the essentials of criterion 3. Accept other time origins, consistently defined axes, geometric or algebraic derivations and other valid counterexamples. Unambiguous verbal descriptions suffice. A correct number without justification does not establish essential evidence.

1. Essential evidence derives both velocity equations from the graph with the correct time reference. Additional detail explicitly states the limits of the time interval.
2. Essential evidence justifies both position equations from the velocities and includes both initial marks. A definite integral with appropriate limits is equally valid. Additional detail checks a known measurement or independently verifies the signed area.
3. Essential evidence checks both handover conditions at the same instant and establishes uniqueness. A linear equation with just one solution suffices for uniqueness. Additional detail reports video time, position and common velocity with units. After an arithmetic slip, a consistent rejection also earns this mark if the candidate reports the time and both calculated positions and velocities with units.
4. Essential evidence derives both settings in B by working backwards and checks both handover conditions. The check can be part of the reasoning itself. Additional detail explicitly links the starting mark to the correct video time.
5. Essential evidence interprets the calculation as average velocity on the graph and gives two possible motions with different final velocities. The work shows that the readings do not determine the velocity at $8\,\mathrm{s}$. Claiming that $-1\,\mathrm{m/s}$ is impossible contradicts the essential evidence. No separate proof of possibility is required. Additional detail checks the displacement for the counterexample numerically or geometrically.
