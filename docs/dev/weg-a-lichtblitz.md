# Ein Lichtblitz für die Solarzelle

**Abschluss von [Weg A](weg-a-aenderung-und-bestand.md)** · Im kanonischen Kurs liegt diese Anwendung in Q4. Lernende erhalten nur den Auftrag. Die [Aufgabenfassung im Katalog](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/assessments/physik/solar-flash-20261216-v1/task.md) trägt die Kennung `cf93e0c9`.

## Aufgabe

Ein Labor testet eine Solarzelle mit einem kurzen Lichtblitz. Ein Band bewegt die Zelle entlang einer geraden Schiene. Damit der Blitz die ganze Zelle trifft, muss ihre Markierung beim Auslösen im Messfenster liegen. Das Fenster reicht von 5 bis 6 cm einschließlich. Die Ortswerte nehmen nach rechts zu. Zu Beginn des Probelaufs steht die Markierung bei 2 cm.

Die Anlage protokolliert die Bewegung der Zelle. Zwischen benachbarten Messpunkten verläuft der Geschwindigkeitsgraph geradlinig.

| Zeit in s | 0 | 1 | 3 | 5 | 6 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Geschwindigkeit in cm/s | 2 | 2 | 0 | −2 | −2 |

Ein Kondensator im Blitzgerät trägt zu Beginn eine Ladung von 10 mC. Während des Probelaufs bleibt der Blitz aus. Die Elektronik regelt den Strom. Für die sechs Sekunden beschreibt das Modell

$$I(t)=5+4t-t^2$$

den Strom in mA für die Zeit $t$ in Sekunden. Ein positiver Wert bedeutet, dass Ladung hinzukommt.

Für den Test wird der Probelauf bis zum Blitz genau wiederholt. Der Blitz soll in dem Augenblick auslösen, in dem der Kondensator im Probelauf am stärksten geladen war. Die Software hat zwei Einstellungen.

- A löst aus, wenn die Ladung am schnellsten zunimmt.
- B löst aus, wenn die Zelle ihre Bewegungsrichtung wechselt.

**Gib dem Team eine begründete Empfehlung.** Halte für beide Einstellungen fest, wann und wo der Blitz auslöst und ob er die Anforderungen erfüllt. Wie schnell nimmt die Ladung beim Auslösen von A zu?

Genügt es, die Auslösezeit frei programmieren zu können? Falls nötig, darf das Team auch den Startort verändern. Geschwindigkeit und Stromverlauf bleiben dabei gleich. Bestimme dann die kleinste nötige Verschiebung und gib eine passende Einstellung für den Test an. Das Team braucht außerdem den Ladestand unmittelbar vor dem gewünschten Blitz und die Strecke, die die Zelle bis dahin zurückgelegt hat.

Für den Ladestand genügt eine begründete Näherung mit höchstens 0,5 mC Abweichung. Du kannst einen wissenschaftlichen Taschenrechner und die übliche Formelsammlung verwenden. Begründe deine Ergebnisse nachvollziehbar.

---

## Musterlösung

Die Zelle muss **1 cm weiter rechts** starten, also bei 3 cm. Den Blitz **nach 5 s** auslösen. Dann liegt die Markierung genau am linken Rand des Messfensters. Weder A noch B trifft den richtigen Zeitpunkt.

- Der Strom beschreibt die Zunahme der Ladung pro Sekunde. Wegen $I(t)=9-(t-2)^2$ liegt das Maximum bei 2 s. A löst dann bei einer Zunahme von 9 mC pro Sekunde aus. B löst bei 3 s aus, wenn die Geschwindigkeit von positiv zu negativ wechselt.
- Die Zelle legt in der ersten Sekunde 2 cm zurück. In der zweiten sind es 1,5 cm, da die Geschwindigkeit gleichmäßig von 2 auf 1 cm/s fällt. In der dritten kommen 0,5 cm hinzu. Die Markierung liegt bei A an der Stelle 5,5 cm und bei B bei 6 cm. In beiden Momenten trifft der Blitz die ganze Zelle, doch die Ladung wächst noch weiter.
- Aus $I(t)=(t+1)(5-t)$ folgt, dass der Strom bis 5 s positiv und danach negativ ist. Die Ladung steigt bis dahin und sinkt bis zum Messende. Das Maximum liegt bei 5 s.
- Beim ursprünglichen Start liegt die Markierung dann bei 4 cm. Sie ist 4 cm nach rechts und 2 cm zurückgelaufen. Daraus ergeben sich 6 cm Strecke und 2 cm Versatz. Die Zeit allein reicht somit nicht. Jeder Ort verschiebt sich um dieselbe Strecke wie der Start. Für die Markierung bei 5 bis 6 cm braucht es also mindestens 1 cm Verschiebung nach rechts. Das erreicht der vorgeschlagene Start.
- Für den Ladestand zählen die anfänglichen 10 mC mit. Ein Milliampere mal eine Sekunde entspricht einem Millicoulomb.

$$Q(5)=10+\int_0^5(5+4t-t^2)\,dt=10+25+50-125/3=130/3\ \text{mC}.$$

## Wann die Lösung trägt

Fünf Leistungen zu je 4 Punkten. Bestanden ab 17 von 20. Die ganze Abgabe zählt. Eine Leistung setzt alle in ihrer Zeile genannten fachlichen Begründungen voraus. Fehlt eine oder ist die tragende Idee falsch, gibt es für die Zeile 0, selbst wenn andere Angaben der Zeile stimmen. Teilfortschritte benennt die Rückmeldung. Ein kleiner Rechen-, Schreib-, Ablese- oder Einheitenfehler bei richtiger Idee kostet 0,5 Punkte, auch wenn er sich durch mehrere Zeilen zieht. Weitere unabhängige kleine Fehler kosten jeweils 0,5 Punkte bis zur Untergrenze null. Der ausgelassene Nachweis kann auch in einer anderen Zeile der Antwort erbracht sein.

| Leistung | Für den Nachweis nötig | Weglassen bei ansonsten voller Punktzahl |
| --- | --- | --- |
| A · Laderate | Den Zeitpunkt und den Wert der größten Zunahme als Rate begründen. | Größten Strom nur zeitlich lokalisieren, ohne die Zunahme zu beziffern. |
| B · Test mit beiden Einstellungen | Den Richtungswechsel begründen, beide Orte aus der Bewegung bestimmen und jeweils mit dem Fenster vergleichen. | Nur eine Position nachweisen oder aus dem Nullwert ohne Vorzeichenprüfung auf eine Umkehr schließen. |
| C · Zeitpunkt | Den Zeitpunkt der größten Ladung für den ganzen Zeitraum begründen und beide Auslösezeitpunkte einordnen. | Nur eine Nullstelle nennen oder die Ladung mit dem Strom verwechseln. |
| D · Ladestand | Die Änderung bis zum richtigen Zeitpunkt quantitativ bestimmen, mit dem Anfangswert verbinden und als Ladung deuten. | Bloß die hinzugekommene Ladung berichten. |
| E · Empfehlung | Rückfahrt für Ort und Strecke richtig berücksichtigen. Aus dem Ort zur gewünschten Zeit die Machbarkeit, die kleinste Änderung und einen funktionierenden Testlauf begründen. | Nur einen passenden Start vorschlagen, die Minimalität nicht zeigen oder den Versatz als Strecke angeben. |

Ohne eine Leistung bleiben höchstens 16 Punkte. Keine Punkte allein für das Nennen einer Formel. Bei einem Rechenfehler in C prüfen wir D und E mit der selbst bestimmten Zeit. Ein Folgefehler kostet keine weiteren Punkte. Jede tragende Idee muss dabei erkennbar bleiben.

**Wenn ein Folgefehler die Rückfahrt oder die Verschiebung erspart.** Wer etwa trotz richtigem Ansatz 3 s statt 5 s überträgt, ist genau am Umkehrpunkt und schon im Messfenster. Fehlt dadurch ein Nachweis in E, erhält die Person vor der Bewertung einmal die Frage „Bei einem weiteren Probelauf mit dem ursprünglichen Startort von 2 cm soll der Blitz nach 5,5 s auslösen. Wie weit ist die Zelle dann gefahren? Um wie viel und in welche Richtung musst du den Startort mindestens verschieben? Begründe deine Antwort.“ Beim ursprünglichen Start liegt die Markierung dann bei 3 cm. Die Zelle hat 7 cm zurückgelegt, der Start muss mindestens 2 cm nach rechts. Gelingt der fehlende Nachweis, bleiben bei sonst vollständiger Lösung 19,5 Punkte. Ohne ihn bleibt E offen. Die Gegenprobe ersetzt keine fehlende Begründung für C.

**Andere richtige Wege.** Das Maximum des Stroms lässt sich auch über die Ableitung und einen Vergleich mit den Randwerten sichern. Die Ladung kann man über eine Stammfunktion oder eine begründete, genügend genaue Flächenschätzung bestimmen. Die Simpson-Regel ist hier exakt, weil der Strom quadratisch ist. Auch $10+5(5+4\cdot8{,}75+0)/6$ ergibt $130/3$ mC. Die zurückgelegten Strecken lassen sich aus mittleren Geschwindigkeiten oder durch stückweise Integration gewinnen. Eine Verschiebung ist auch mit einer Skizze nachvollziehbar.

**Gleichwertige Nachweise.** Wer dem Strom in Scheitelform die Spitze bei 2 s zuordnet und die Höhe 9 in der angegebenen Einheit sichtbar macht, hat die Rate belegt. Ein weiterer Satz ist entbehrlich. Für die maximale Ladung genügt der Vergleich der einzigen inneren kritischen Stelle mit beiden Randwerten $Q(0)=10$ mC und $Q(6)=40$ mC. Für den Ladestand ist eine begründete Abweichung bis 0,5 mC zulässig. Beispielsweise ergeben Trapeze von 0,5 s Breite 43,125 mC. Da die Parabel über jeder Sehne liegt und um höchstens 0,0625 mA von ihr abweicht, bleibt die Abweichung unter 0,313 mC. Bei E reicht die Rechnung vom ursprünglichen Ort 4 cm bis zum nächsten Rand bei 5 cm mit Angabe der Richtung. Die Minimalität ist darin schon enthalten.

**Kleiner Fehler.** Wer einmalig $4-2=1$ rechnet, den ursprünglichen Ort entsprechend bei 3 cm sieht und schlüssig 2 cm Verschiebung nach rechts verlangt, erhält bei sonst vollständiger Lösung 19,5 Punkte. Wer die Rückfahrt grundsätzlich zum Ort addiert, verfehlt E.

## Gegenprobe mit Physik allein

Auch wer nur Physik belegt, muss den Ladestand begründen können. Die erste blinde KI-Probe hatte 42 Lernschritte zur Verfügung, darunter den Hauptsatz der Differential- und Integralrechnung. Der Physikweg setzt ihn für diese Aufgabe nicht voraus. Eine zweite KI erhielt nur den Auftrag und Material zu 21 tatsächlich vorausgesetzten Lernzielen, darunter 18 mit Übung und Lösung. Die Bewertung blieb verdeckt.

Die zweite Lösung kam ohne Stammfunktion aus. Zehn Trapeze von je $0{,}5$ s ergaben mit der Anfangsladung $43{,}125$ mC. Für die Genauigkeit verglich sie die Stromkurve mit der Verbindungsgeraden zweier Messpunkte. Nach $u$ Sekunden innerhalb eines solchen Abschnitts beträgt der Abstand in mA

$$
u(0{,}5-u)=0{,}0625-(u-0{,}25)^2.
$$

Der Abstand ist also höchstens $0{,}0625$ mA. In fünf Sekunden fehlen höchstens $0{,}3125$ mC. Damit hält die Lösung die geforderte Genauigkeit ein. Den größten Strom bei 2 s, die Umkehr bei 3 s, die größte Ladung bei 5 s und den kleinsten Eingriff in den Startort begründete die zweite KI ebenfalls.

Bei der Erprobung mit einer Person achten wir besonders darauf, ob der Übergang von der Sekante zur Fehlerschranke gelingt. Die beiden KI-Proben lassen diese Frage offen.
