# Welcher Widerstand steckt im Zeitgeber?

**A · Der Zeitgeber**

Ein Zeitgeber nutzt einen idealen Kondensator mit $25\,\mathrm{\mu F}$. Ab dem Start ist nur ein fester ohmscher Widerstand zwischen seinen Anschlüssen a und b geschaltet. Die Aufschrift auf dem Widerstand fehlt. Der Zeitgeber erfasst die Spannung $U=\varphi_a-\varphi_b$. Der Strom durch den Widerstand zählt von a nach b positiv. Beim Start zeigt das Gerät $-8{,}0\,\mathrm{V}$. Nach $1{,}5\,\mathrm{s}$ sind es $-4{,}0\,\mathrm{V}$. Für die Rechnung gelten die Werte als exakt.

Entwickle aus den Beziehungen zwischen Ladung, Spannung und Strom die Differenzialgleichung für diese Spannung. Erkläre, wohin der Strom zu Beginn tatsächlich fließt. Wähle selbst einen Lösungsansatz, bestimme die Spannung als Funktion der Zeit und prüfe sie durch Ableiten und Einsetzen, einschließlich des Startwerts. Begründe den Grenzwert.

Ermittle daraus den fehlenden Widerstand. Ein wissenschaftlicher Taschenrechner ist verfügbar. Deute die Zeitkonstante anhand der Spannung, überprüfe ihre Einheit und vergleiche sie mit der Zeit zwischen den beiden Anzeigen. Sage die Anzeige nach $3{,}0\,\mathrm{s}$ voraus.

**B · Die Übergabe**

Zwei Personen beobachten einen anderen Sensor mit Kontakten p und q. Die erste liest zu Beginn die Spannung von p gegen q ab, $+5{,}0\,\mathrm{V}$. Zwei Sekunden später liest die zweite die Spannung von q gegen p ab, $-2{,}0\,\mathrm{V}$. Das Protokoll enthält den Eintrag

$$
\frac{-2{,}0\,\mathrm{V}-5{,}0\,\mathrm{V}}{2\,\mathrm{s}}=-3{,}5\,\mathrm{V/s}.
$$

„So schnell fiel die Spannung von p gegen q nach genau einer Sekunde.“ Deute die Rechnung. Welche Aussage über die Änderung lässt sich begründen? Belege mit möglichen Verläufen, was über den angegebenen Zeitpunkt offenbleibt. Über die Bauart dieses Sensors ist nichts bekannt.

## Lösung und Bewertung

**A.** Für die Platte a gilt $Q_a=CU$. Ein Strom aus a heraus vermindert ihre Ladung. Mit der vorgegebenen Richtung ist also $I=-Q_a'=-CU'$. Am Widerstand gilt $I=U/R$. Daraus folgt

$$
U'=-\frac{1}{RC}U.
$$

Anfangs ist $U$ negativ. Der technische Strom fließt von b nach a. Dabei wird $U$ weniger negativ.

Beim Ableiten soll sich bis auf einen Faktor dieselbe Funktion ergeben. Der Ansatz $U(t)=A e^{kt}$ liefert $U'=kU$ und damit $k=-1/(RC)$. Der Startwert bestimmt $A=-8\,\mathrm{V}$. Also

$$
U(t)=-8\,\mathrm{V}\cdot e^{-t/(RC)}.
$$

Die Ableitung ist $U'(t)=8\,\mathrm{V}\cdot e^{-t/(RC)}/(RC)=-U(t)/(RC)$ und $U(0)=-8\,\mathrm{V}$. Weil $R$ und $C$ positiv sind, nähert sich die Spannung von unten null.

Die zweite Anzeige verlangt $e^{-1{,}5\,\mathrm{s}/(RC)}=1/2$. Folglich ist $\tau=RC=1{,}5\,\mathrm{s}/\ln 2\approx 2{,}164\,\mathrm{s}$ und $R=\tau/C\approx86{,}6\,\mathrm{k\Omega}$. Auch begründetes numerisches Eingrenzen ist möglich. Es gilt $\Omega\,\mathrm{F}=(\mathrm{V}/\mathrm{A})(\mathrm{C}/\mathrm{V})=\mathrm{s}$. Nach einer Zeitkonstante ist $U=-8\,\mathrm{V}/e\approx-2{,}94\,\mathrm{V}$. Dann ist der Betrag schon kleiner als die Hälfte. Die Zeitkonstante ist länger als die Halbwertszeit. Nach zwei Halbwertszeiten zeigt das Gerät $-2{,}0\,\mathrm{V}$.

**B.** Die Rechnung behandelt entgegengesetzte Messrichtungen wie dieselbe und teilt eine Differenz durch die ganze Dauer. Im gemeinsamen Bezug von p gegen q lautet die zweite Spannung $+2\,\mathrm{V}$. Der Mittelwert der Änderungsrate ist $(2-5)\,\mathrm{V}/(2\,\mathrm{s})=-1{,}5\,\mathrm{V/s}$. Ein gleichmäßiger Abfall hätte auch beim Zeitpunkt $1\,\mathrm{s}$ diese Rate. Die Spannung könnte ebenso in der ersten halben Sekunde auf $2\,\mathrm{V}$ fallen und danach konstant bleiben. Dann wäre die Rate dort null. Die momentane Rate ist unbestimmt.

- A. Zum Kern gehört die Herleitung mit vorzeichenrichtiger Ladungsbilanz, Kapazitäts- und Widerstandsbeziehung sowie der Stromrichtung beim Start. Ergänzung ist der Bezug zur Änderung der negativen Spannung.

- A. Zum Kern gehören eine eigenständig gewonnene Lösung mit bestimmten Konstanten, die Kontrolle durch Ableiten und Einsetzen und die Prüfung des Startwerts. Ergänzung ist die begründete Langzeitgrenze.

- A. Zum Kern gehören die Rekonstruktion des Widerstands aus der zweiten Anzeige und die physikalische Deutung der Zeitkonstante samt Einheitenprüfung und Abgrenzung von der Halbwertszeit. Ergänzung ist die spätere Anzeige.

- B. Zum Kern gehören die Deutung beider Fehler, die richtige mittlere Rate und die begründete Grenze der Aussage zum Zeitpunkt. Ergänzung sind zwei konkrete, bei einer Sekunde verschiedene Raten aus passenden Verläufen.

Zum Bestehen sind 26 von 32 BE nötig. Pro Leistung gibt es 7 BE für den vollständigen Kern und 1 BE für die Ergänzung. Fehlt der Kern oder bleibt ein zentraler Widerspruch bestehen, gibt es für diese Leistung 0 BE. Ein einzelner kleiner Rechen-, Schreib- oder Einheitenfehler bei richtigem Ansatz kostet höchstens 0,5 BE und lässt den Kern gelten. Folgefehler nur einmal werten. Andere schlüssige Wege, gleichwertige Darstellungen und konsistent übersetzte Vorzeichen zählen voll.
