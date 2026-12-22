# Stimmt der Eintrag im Laborbuch?

**A · Der Impuls**

Ein Sensor sendet einen kurzen Lichtimpuls. Anschließend entlädt sich sein Kondensator über einen festen ohmschen Widerstand. Im Modell ist das der einzige Stromweg. Beim Beginn der Entladung liegen $8{,}0\,\mathrm{V}$ zwischen der positiven Platte a und der Platte b. Im Laborbuch steht für diesen Zeitpunkt „Ladung auf a etwa $135\,\mathrm{\mu C}$“. Der Strom aus a heraus zählt positiv. Der Sensor speichert gerundete Werte.

| Zeit in $\mathrm{ms}$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Stromstärke in $\mathrm{mA}$ | 40,0 | 32,0 | 25,6 | 20,5 | 16,4 | 13,1 | 10,5 |

Zeichne das Zeit-Strom-Diagramm und bestimme den Widerstand. Schätze mithilfe des Diagramms die ursprüngliche Ladung auf a. Erkläre dein Vorgehen, gib auch die Ladungsänderung während der Aufzeichnung an und beurteile den Eintrag. Was lässt sich aus den Messungen allein sagen, was setzt eine Annahme über den Verlauf voraus?

Welchen Verlauf erwartest du in dieser Schaltung? Prüfe dein Modell an mehreren Zeitabschnitten. Welche Stromstärke erwartest du nach $8\,\mathrm{ms}$, wenn die Entladung ungestört weitergeht? Begründe, weshalb sich die Stromstärke beim Entladen ändert.

**B · Die neue Einstellung**

Eine andere Schaltung lädt einen anfangs ungeladenen Kondensator über einen Widerstand aus einer idealen Gleichspannungsquelle. Platte a liegt auf der Seite des Pluspols. Auch hier zählt Strom aus a heraus positiv. Die Quelle bleibt unverändert. Der Betrag des Anfangsstroms soll auf die Hälfte fallen, die Zeitkonstante gleich bleiben. Um welche Faktoren musst du Widerstand und Kapazität ändern? Begründe beide Faktoren und skizziere für die neue Einstellung die Spannung von a gegen b und die Stromstärke über der Zeit. Kennzeichne Anfangs- und Grenzwerte und erkläre die Stromrichtung.

**C · Zwei Messgeräte**

Bei einem anderen Versuch erfasst ein Gerät während der ersten Sekunde $+12\,\mathrm{mC}$, positiv aus a heraus. Für die zweite Sekunde meldet ein anderes Gerät $-7\,\mathrm{mC}$, positiv in a hinein. Beide messen am selben Anschluss. Im Laborbuch steht „$12\,\mathrm{mC}+(-7\,\mathrm{mC})=5\,\mathrm{mC}$ sind aus a abgeflossen.“ Deute und prüfe diese Rechnung. Welche mittlere Stromstärke ergibt sich für beide Sekunden zusammen bei positivem Bezug aus a heraus? Was sagt sie über den Stromverlauf innerhalb der zweiten Sekunde aus?

## Lösung und Bewertung

**A.** Im Diagramm steht waagerecht die Zeit von $0$ bis $6\,\mathrm{ms}$ und senkrecht die Stromstärke von $0$ bis $40\,\mathrm{mA}$. Alle sieben Messpunkte liegen auf oder nahe einer fallenden Kurve, die immer flacher wird. Am Anfang liegt die Kondensatorspannung am Widerstand an. Daher ist $R=8{,}0\,\mathrm{V}/0{,}040\,\mathrm{A}=200\,\Omega$. Beim Entladen verliert a positive Ladung. Mit der Spannung am Widerstand sinkt auch die Stromstärke.

Jedes Stück unter dem Graphen steht für abgeflossene Ladung. Verbindet man benachbarte Messpunkte geradlinig, ergeben die sechs Trapeze bei je $1\,\mathrm{ms}$ Breite zusammen

$$
\left(\frac{40{,}0+10{,}5}{2}+32{,}0+25{,}6+20{,}5+16{,}4+13{,}1\right)\,\mathrm{mA}\cdot\mathrm{ms}=132{,}85\,\mathrm{\mu C}.
$$

Die Ladung auf a hat sich um etwa $-133\,\mathrm{\mu C}$ geändert. Die Messpunkte allein legen die Zwischenwerte und die Fortsetzung nicht fest. Am Ende fließt noch deutlich Strom.

Der Quotient aus späterem und früherem Strom liegt in allen Schritten von $1\,\mathrm{ms}$ nahe $0{,}8$. Ein exponentieller Verlauf passt zur Rundung. Zwei Schritte nach dem Messende erwarte ich etwa $10{,}5\cdot 0{,}8^2\,\mathrm{mA}=6{,}72\,\mathrm{mA}$.

Eine mögliche Schätzung für den gesamten Vorgang vergleicht zwei gleich lange Zeitabschnitte. Bei fortgesetztem exponentiellen Abfall ist die zweite Fläche etwa das $0{,}8^6$-Fache der ersten. In den nächsten $6\,\mathrm{ms}$ fließen also noch rund $35\,\mathrm{\mu C}$ ab. Danach kommen rund $9\,\mathrm{\mu C}$ und dann immer kleinere Beiträge. Insgesamt waren es rund $180\,\mathrm{\mu C}$. Die $135\,\mathrm{\mu C}$ passen grob zum beobachteten Abfluss, als Anfangsladung sind sie im Modell zu klein.

Ebenso gilt bei konstantem Widerstand und konstanter Kapazität $Q_a=CU=CRI$. Der Anteil der Restladung ist dann etwa $10{,}5/40$. Daraus erhält man $Q_a(0)\approx 132{,}85\,\mathrm{\mu C}/(1-10{,}5/40)\approx 180\,\mathrm{\mu C}$. Eine begründete zeichnerische Fortsetzung der Kurve, eine Rechtecknäherung mit begründeten Grenzen oder die Integration eines passenden Modells zählen ebenfalls. Das gelingt ohne Differenzialgleichung.

**B.** Bei gleicher Quelle halbiert der doppelte Widerstand den Betrag des Anfangsstroms. Damit $\tau=RC$ gleich bleibt, muss die Kapazität halbiert werden. Anfangs ist der Kondensator ungeladen. Die Spannung steigt von null erst steil, dann flacher gegen die Quellenspannung $U_\mathrm{S}$. Positiver Ladungstransport in a hinein lädt die Platte auf. Mit dem ursprünglichen Widerstand $R_0$ beginnt der Strom daher bei $-U_\mathrm{S}/(2R_0)$ und nähert sich von unten exponentiell null.

**C.** Die Rechnung addiert Werte mit verschiedenen Bezugsrichtungen. Im gemeinsamen Bezug aus a heraus zählen beide positiv. Netto fließen $12\,\mathrm{mC}+7\,\mathrm{mC}=19\,\mathrm{mC}$ ab. Der Mittelwert ist $+19\,\mathrm{mC}/(2\,\mathrm{s})=+9{,}5\,\mathrm{mA}$. Für die zweite Sekunde kennt man aus der Einzelmessung den Mittelwert $+7\,\mathrm{mA}$. Der genaue Verlauf und mögliche kurze Richtungswechsel bleiben offen.

- A. Zum Kern gehören das skalierte Zeit-Strom-Diagramm mit den sieben Werten und der Widerstand aus einem zeitlich passenden Paar. Ergänzung ist die physikalische Erklärung des Abklingens.

- A. Zum Kern gehören eine begründete Flächenschätzung für den erfassten Zeitraum, die Ladungsänderung auf a mit Richtung, ein begründeter Beitrag für den Rest, eine Schätzung des Anfangswerts und das Urteil zum Laborbuch. Eine tragfähige Eingrenzung reicht. Ergänzung ist die ausdrückliche Unsicherheit der Zwischenwerte.

- A. Zum Kern gehören die Prüfung eines exponentiellen Modells an mehreren Schritten und die begründete Vorhersage. Ergänzung ist die Einordnung der Rundung oder eine vergleichbare quantitative Güteprüfung.

- B. Zum Kern gehören beide begründeten Faktoren und die beiden Skizzen mit richtiger Stromrichtung, Verlauf und Grenzen. Ergänzung ist der Anfangsstrom als Term oder eine gleichwertige Beschriftung der Skizze.

- C. Zum Kern gehören die Deutung des Richtungsfehlers, der gemeinsame Bezug und die vorzeichenrichtige mittlere Stromstärke aus Nettoladung und Gesamtdauer. Ergänzung ist die Grenze der zeitlichen Auflösung.

Zum Bestehen sind 42 von 50 BE nötig. Pro Leistung gibt es 9 BE für den vollständigen Kern und 1 BE für die Ergänzung. Fehlt der Kern oder bleibt ein zentraler Widerspruch bestehen, gibt es für diese Leistung 0 BE. Ein einzelner kleiner Rechen-, Schreib- oder Einheitenfehler bei richtigem Ansatz kostet höchstens 0,5 BE und lässt den Kern gelten. Folgefehler nur einmal werten. Andere schlüssige Wege, gleichwertige Darstellungen und konsistent übersetzte Vorzeichen zählen voll.
