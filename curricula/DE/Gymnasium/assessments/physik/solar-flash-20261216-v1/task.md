# Ein Lichtblitz für die Solarzelle

Ein Labor testet eine Solarzelle mit einem kurzen Lichtblitz. Ein Band bewegt die Zelle entlang einer geraden Schiene. Damit der Blitz die ganze Zelle trifft, muss ihre Markierung beim Auslösen im Messfenster liegen. Das Fenster reicht von 5 bis 6 cm einschließlich. Die Ortswerte nehmen nach rechts zu. Zu Beginn des Probelaufs steht die Markierung bei 2 cm.

Die Anlage protokolliert die Bewegung der Zelle. Zwischen benachbarten Messpunkten verläuft der Geschwindigkeitsgraph geradlinig.

| Zeit in s | 0 | 1 | 3 | 5 | 6 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Geschwindigkeit in cm/s | 2 | 2 | 0 | $-2$ | $-2$ |

Ein Kondensator im Blitzgerät trägt zu Beginn eine Ladung von 10 mC. Während des Probelaufs bleibt der Blitz aus. Die Elektronik regelt den Strom. Für die sechs Sekunden beschreibt das Modell

$$
I(t)=5+4t-t^2
$$

den Strom in mA für die Zeit $t$ in Sekunden. Ein positiver Wert bedeutet, dass Ladung hinzukommt.

Für den Test wird der Probelauf bis zum Blitz genau wiederholt. Der Blitz soll in dem Augenblick auslösen, in dem der Kondensator im Probelauf am stärksten geladen war. Die Software hat zwei Einstellungen.

- A löst aus, wenn die Ladung am schnellsten zunimmt.
- B löst aus, wenn die Zelle ihre Bewegungsrichtung wechselt.

**Gib dem Team eine begründete Empfehlung.** Halte für beide Einstellungen fest, wann und wo der Blitz auslöst und ob er die Anforderungen erfüllt. Wie schnell nimmt die Ladung beim Auslösen von A zu?

Genügt es, die Auslösezeit frei programmieren zu können? Falls nötig, darf das Team auch den Startort verändern. Geschwindigkeit und Stromverlauf bleiben dabei gleich. Bestimme dann die kleinste nötige Verschiebung und gib eine passende Einstellung für den Test an. Das Team braucht außerdem den Ladestand unmittelbar vor dem gewünschten Blitz und die Strecke, die die Zelle bis dahin zurückgelegt hat.

Für den Ladestand genügt eine begründete Näherung mit höchstens 0,5 mC Abweichung. Du kannst einen wissenschaftlichen Taschenrechner und die übliche Formelsammlung verwenden. Begründe deine Ergebnisse nachvollziehbar.

## Lösung und Bewertung

Die Zelle muss **1 cm weiter rechts** starten, also bei 3 cm. Den Blitz **nach 5 s** auslösen. Dann liegt die Markierung genau am linken Rand des Messfensters. Weder A noch B trifft den richtigen Zeitpunkt.

- Der Strom beschreibt die Zunahme der Ladung pro Sekunde. Wegen $I(t)=9-(t-2)^2$ liegt das Maximum bei 2 s. A löst dann bei einer Zunahme von 9 mC pro Sekunde aus. B löst bei 3 s aus, wenn die Geschwindigkeit von positiv zu negativ wechselt.
- Die Zelle legt in der ersten Sekunde 2 cm zurück. In der zweiten sind es 1,5 cm, da die Geschwindigkeit gleichmäßig von 2 auf 1 cm/s fällt. In der dritten kommen 0,5 cm hinzu. Die Markierung liegt bei A an der Stelle 5,5 cm und bei B bei 6 cm. In beiden Momenten trifft der Blitz die ganze Zelle, doch die Ladung wächst noch weiter.
- Aus $I(t)=(t+1)(5-t)$ folgt, dass der Strom bis 5 s positiv und danach negativ ist. Die Ladung steigt bis dahin und sinkt bis zum Messende. Das Maximum liegt bei 5 s.
- Beim ursprünglichen Start liegt die Markierung dann bei 4 cm. Sie ist 4 cm nach rechts und 2 cm zurückgelaufen. Daraus ergeben sich 6 cm Strecke und 2 cm Versatz. Die Zeit allein reicht somit nicht. Jeder Ort verschiebt sich um dieselbe Strecke wie der Start. Für die Markierung bei 5 bis 6 cm braucht es also mindestens 1 cm Verschiebung nach rechts. Das erreicht der vorgeschlagene Start.
- Für den Ladestand zählen die anfänglichen 10 mC mit. Ein Milliampere mal eine Sekunde entspricht einem Millicoulomb.

$$
Q(5)=10+\int_0^5(5+4t-t^2)\,dt=10+25+50-125/3=130/3\ \text{mC}.
$$

Zum Bestehen sind 17 von 20 Punkten nötig. Für jede der fünf Leistungen gibt es 4 Punkte, wenn alle verlangten Begründungen in der gesamten Antwort erkennbar sind. Fehlt ein Nachweis oder widerspricht die Antwort der tragenden Idee, gibt es für die betroffene Leistung 0 Punkte. Eine Formel allein reicht nicht. Teilfortschritte in der Rückmeldung benennen. Gleichwertige Rechnungen, Skizzen und Erklärungen zählen. Bei richtigem Ansatz kostet jeder unabhängige kleine Rechen-, Schreib-, Ablese- oder Einheitenfehler 0,5 Punkte. Jede Leistung behält mindestens 0 Punkte. Einen Fehler nur an seinem Ursprung werten. Für die weiteren Schritte gelten die folgerichtig übernommenen Werte. Für E gilt die dort beschriebene Gegenprobe.

A · Laderate. Den Zeitpunkt der schnellsten Zunahme und deren Wert als Rate begründen. Es genügt, aus der Scheitelform die Spitze bei 2 s mit 9 mA oder 9 mC/s abzulesen. Auch die Ableitung mit Vergleich der Kandidaten einschließlich der Ränder zählt. Wer nur den Zeitpunkt bestimmt, verfehlt A.

B · Beide Einstellungen. Zeigen, dass die Geschwindigkeit bei 3 s von positiv zu negativ wechselt und die Zelle dort umkehrt. Aus dem Geschwindigkeitsverlauf und dem Start beide Orte bestimmen und mit dem Fenster einschließlich seiner Ränder vergleichen. Die 5,5 cm bei A und die 6 cm bei B liegen darin. Flächen, mittlere Geschwindigkeiten der linearen Abschnitte oder stückweise Integration sind gleichwertig. Fehlt einer der Orte oder stützt sich die Umkehr allein auf den Wert null, fehlt der Nachweis für B.

C · Größte Ladung. Über die vollen sechs Sekunden begründen, warum die größte Ladung bei 5 s vorliegt, und die beiden Auslösezeiten als zu früh einordnen. Das Vorzeichen des Stroms im gesamten Zeitraum genügt. Auch der Vergleich der einzigen inneren kritischen Stelle mit beiden Randwerten von 10 und 40 mC zählt. Eine Nullstelle allein oder die Verwechslung von größtem Strom und größter Ladung verfehlt C. Bei einem bloßen Rechen- oder Übertragungsfehler die Leistungen D und E mit der ermittelten Zeit beurteilen.

D · Ladestand. Die Änderung bis zum gewünschten Blitz quantitativ begründen und mit dem Anfangswert von 10 mC zur Ladung unmittelbar davor verbinden. Eine Stammfunktion, die hier für eine quadratische Funktion exakte Simpson-Regel oder eine begründete Näherung mit höchstens 0,5 mC Abweichung zählen. Zum Beispiel ergeben Trapeze von 0,5 s Breite insgesamt 43,125 mC samt Anfangswert. Nach $u$ Sekunden in einem solchen Abschnitt liegt die Parabel um $u(0{,}5-u)\le 0{,}0625$ mA über der Sehne. In 5 s fehlen damit höchstens 0,3125 mC. Wer nur die hinzugekommene Ladung angibt, verfehlt D.

E · Empfehlung. Die Rückfahrt beim Ort abziehen und für die Strecke mitzählen. Mit dem ursprünglichen Ort zum gewünschten Zeitpunkt prüfen, ob die Zeitwahl genügt. Die kleinste Verschiebung samt Richtung und einen funktionierenden Testlauf begründen. Von 4 cm zum nächstgelegenen Rand bei 5 cm, also 1 cm nach rechts, belegt die Minimalität. Dann bei 3 cm starten und nach 5 s auslösen. Ein passender Start ohne Minimalität oder der Versatz als Strecke verfehlt E. Wer einmalig $4 - 2 = 1$ rechnet, daraus 3 cm Ort und 2 cm Verschiebung nach rechts folgert, behält bei sonst vollständiger Lösung 19,5 Punkte. Wer die Rückfahrt grundsätzlich zum Ort addiert, verfehlt E.

Lässt allein ein kleiner Zeit- oder Ortsfehler die Rückfahrt oder die Verschiebung entfallen, zuerst nach dem Nachweis in der übrigen Antwort suchen. Fehlt er dadurch, vor der Bewertung einmal fragen „Bei einem weiteren Probelauf mit dem ursprünglichen Startort von 2 cm soll der Blitz nach 5,5 s auslösen. Wie weit ist die Zelle dann gefahren? Um wie viel und in welche Richtung musst du den Startort mindestens verschieben? Begründe deine Antwort.“ Das gilt auch bei Übertragung von 3 statt 5 s oder einer fehlerhaften Ortsrechnung mit Ergebnis im Fenster. Ausgehend von 2 cm sind es nach 4 cm hin und 3 cm zurück insgesamt 7 cm Strecke, 3 cm Ort und mindestens 2 cm Verschiebung nach rechts. Gelingt der fehlende Nachweis, bleibt es bei dem einmaligen Abzug, sonst fehlen die 4 Punkte für E. Die Gegenprobe ersetzt keine fehlende Begründung für C.
