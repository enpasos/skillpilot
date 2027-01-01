# Das Plancksche Strahlungsgesetz

*Vorlesung von enpasos zum gleichnamigen SkillPilot-Kurs · [English edition](lecture.en.md) · Lizenz [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de)*

<a id="sun"></a>

## 1 · Wie heiß ist die Sonne?

Glühende Kohle leuchtet rot, die Sonne fast weiß. Können wir am Sonnenlicht ablesen, wie heiß die Oberfläche der Sonne ist?

Das **Spektrum** zeigt, wie sich die Energie des Sonnenlichts auf die verschiedenen Frequenzen verteilt. Schon aus der **Temperatur der Sonnenoberfläche** können wir seine Grundform erstaunlich gut vorhersagen. Welchen Teil davon unsere Augen sehen, erklärt [Vertiefung E](#supplement-e).

### Drei Fragen führen zum Planckschen Strahlungsgesetz

- **Elektrodynamik.** Welche Schwingungsmuster sind möglich?
- **Quantenmechanik.** Wie viel Energie kann ein solches Muster aufnehmen?
- **Thermodynamik.** Wie oft kommt jede dieser Energien vor?

Max Plancks Idee der Energiequanten gab 1900 den Anstoß zur Quantenphysik. Sie erklärt heute auch, wie Laser Licht verstärken ([Vertiefung D](#supplement-d)) und wie Halbleiter in Solarzellen und Computern funktionieren.

### Was ändert sich mit der Temperatur?

Die Kurven zeigen die Strahlung in einem Ofen bei drei Wandtemperaturen.

![Spektren bei 1000, 1200 und 1400 Kelvin. Das markierte Band reicht von 50 bis 60 Terahertz.](figures/spectrum.de.svg)

Die Höhe zeigt die **spektrale Energiedichte** $u_f(f,T)$, hier in Mikrojoule pro Kubikmeter und Terahertz. Ein Terahertz sind $10^{12}$ Hertz. Multiplizierst du die mittlere Höhe mit der Breite von $10\,\mathrm{THz}$, erhältst du die markierte **Fläche**, also die Energie pro Kubikmeter zwischen $50$ und $60\,\mathrm{THz}$.

Selbst der rechte Bildrand liegt noch im Infraroten. Das rote Glühen stammt aus dem schwachen Ausläufer der Kurve jenseits von etwa $430\,\mathrm{THz}$.

> Warum hat jede Kurve ein Maximum? Warum wandert es beim Heizen nach rechts?

<a id="three-factors"></a>

## 2 · Drei Faktoren bestimmen die Kurve

### Warum betrachten wir einen Ofen?

Die Wände nehmen Licht auf und senden es aus. Im **thermischen Gleichgewicht** bestimmt ihre Temperatur das Spektrum im Inneren. Durch ein winziges Loch können wir es beobachten.

Licht, das von außen hineinfällt, wird nach vielen Reflexionen fast vollständig absorbiert. So eine Öffnung kommt einem **schwarzen Körper** sehr nahe. „Schwarz“ beschreibt, wie gut er einfallendes Licht schluckt. Ist er heiß, leuchtet er selbst. Auch die Sonne strahlt näherungsweise wie ein schwarzer Körper.

### Von der Saite zum Würfel

Eine Gitarrensaite der Länge $L$ hat an beiden Enden Knoten. Von Knoten zu Knoten ist es eine halbe Wellenlänge. Auf die Saite passt also eine ganze Zahl $m$ von Halbwellen. Es gilt $L=m\lambda/2$.

![Von der Saite über die Membran zum Würfel. Das Plus und das Minus markieren entgegengesetzte Auslenkungen.](figures/modes.de.svg)

Im Würfel zählen wir entlang dreier Kanten. $(2,1,1)$ bedeutet zwei Halbwellen in der Breite, je eine in der Höhe und Tiefe. Zum Zählen stellen wir uns die Wände als fast perfekte Spiegel vor. So entstehen stehende Lichtwellen. Schon ein schwacher Energieaustausch mit den Wänden genügt, damit sich mit der Zeit Gleichgewicht einstellt.

### Wie viel Energie steckt im markierten Band?

Ein unabhängiges Schwingungsmuster heißt **Mode**. Es kann leer sein oder Lichtquanten, also **Photonen**, enthalten. Drei Fragen bestimmen die Energie im Band.

1. **Wie viele Moden gibt es?** Wir zählen die Muster pro Kubikmeter und Hertz.
2. **Wie viel Energie trägt ein Photon?** Das entscheidet seine Frequenz.
3. **Wie sind die Moden besetzt?** Wir suchen die mittlere Photonenzahl je Mode.

Modenzahl mal mittlere Besetzung ergibt die mittlere Zahl der Photonen. Multiplizieren wir mit der Energie je Photon, erhalten wir pro Kubikmeter und Hertz

$$
u_f(f,T)=
\underbrace{g(f)}_{\text{Modendichte}}
\cdot
\underbrace{E_{\mathrm{Ph}}(f)}_{\text{Energie je Photon}}
\cdot
\underbrace{\bar n(f,T)}_{\text{mittlere Besetzung}}
$$

> Vier Moden enthalten gerade $0$, $0$, $1$ und $3$ Photonen. Nur die Hälfte der Moden ist besetzt. Trotzdem ergibt sich im Mittel **ein Photon je Mode**.

<a id="counting-modes"></a>

## 3 · Faktor 1 · Wie zählen wir die Moden?

Eine stehende Welle entsteht aus laufenden Wellen. Betrachte eine davon im Quadrat. In Laufrichtung (violett) beträgt der Abstand von Berg zu Tal $\lambda/2$.

![Zwei Halbwellen an der x-Kante, eine an der y-Kante. Die Projektion der x-Kante auf die Laufrichtung ist zwei halbe Wellenlängen lang.](figures/projection.de.svg)

An der unteren Kante zählst du zwei Halbwellen, links eine. Wie weit kommst du dabei in Laufrichtung? Die Projektionen der Kanten messen $L\cos\alpha=2\cdot\lambda/2$ und $L\sin\alpha=1\cdot\lambda/2$. In Halbwellen gemessen sind $2$ und $1$ also die Komponenten eines Pfeils der Länge $2L/\lambda$.

Im Würfel bilden die Halbwellenzahlen $(m_x,m_y,m_z)$ einen Gitterpunkt. Für seinen Abstand $r$ vom Ursprung gilt nach Pythagoras

$$
r=\sqrt{m_x^2+m_y^2+m_z^2}=\frac{2L}{\lambda}.
$$

![Vom Gitterpunkt (2,1,1) zum Achtel der Kugel. Rechts ist ein ebener Schnitt durch die Kugelschale zu sehen.](figures/spherical-shell.de.svg)

### Vom Zählen zum Volumen

Gleicher Radius bedeutet gleiche Wellenlänge. Ein schmales Band bildet eine Kugelschale. Pro Gitterpunkt rechnen wir mit einem Einheitswürfel. Zum Zählen addieren wir dünne Schichten, integrieren also. Für die dünne Schale genügt **Oberfläche mal Dicke**, also $4\pi r^2\Delta r$.

- **Ein Achtel.** Für drei Achsen gibt es $2^3=8$ Vorzeichenkombinationen. Wir zählen nur das Achtel mit $m_x,m_y,m_z\geq 0$.
- **Mal zwei.** Licht ist eine Transversalwelle. Das elektrische Feld kann quer zur Laufrichtung in zwei unabhängigen Richtungen schwingen. Diese beiden [Polarisationen](https://galileo.phys.virginia.edu/classes/252/black_body_radiation.pdf#page=9) ergeben zwei Moden je Gitterpunkt im Inneren des Achtels.

$$
\Delta N\approx 2\cdot\frac18\cdot4\pi r^2\,\Delta r=\pi r^2\,\Delta r.
$$

<a id="frequency"></a>

## 4 · Von der Wellenlänge zur Frequenz

Die Frequenz $f$ gibt an, wie viele Schwingungen das elektrische Feld pro Sekunde ausführt. Bei einer laufenden Welle rückt ein Wellenberg in jeder Schwingungsdauer um eine Wellenlänge $\lambda$ vor. Für die Lichtgeschwindigkeit $c$ im Vakuum gilt daher

$$
c=f\lambda
\qquad\Longrightarrow\qquad
\lambda=\frac{c}{f}
\qquad\Longrightarrow\qquad
r=\frac{2L}{\lambda}=\frac{2L}{c}\,f.
$$

### Dasselbe Band auf drei Skalen

In einer Pikosekunde ($\Delta t=10^{-12}\,\mathrm s$) legt Licht rund $300\,\mu\mathrm m$ zurück. Bei $f=50\,\mathrm{THz}$ führt das Feld in dieser Zeit $f\,\Delta t=50$ Schwingungen aus. Die Wellenlänge beträgt also $300\,\mu\mathrm m/50=6\,\mu\mathrm m$.

Wähle nun $L=3\,\mathrm{mm}$. Damit ist $2L=6000\,\mu\mathrm m$. Für die beiden Grenzen unseres Bandes aus Kapitel 1 erhalten wir die Radien $6000/6=1000$ und $6000/5=1200$.

![Von 6 zu 5 Mikrometern steigt die Frequenz von 50 auf 60 Terahertz. Im Zahlengitter wächst der Radius von 1000 auf 1200.](figures/three-scales.de.svg)

**Je kürzer die Welle, desto höher die Frequenz.** Die Bandmitte bei $55\,\mathrm{THz}$ liegt im Gitter genau bei $r=1100$, auf der Wellenlängenskala bei $5{,}45\,\mu\mathrm m$ und damit etwas neben der Mitte bei $5{,}5\,\mu\mathrm m$.

Mit $\Delta r=1200-1000=200$ finden wir $\Delta N\approx\pi\cdot1100^2\cdot200$, also rund **760 Millionen Moden**. Die Differenz der Kugelvolumina liefert mit denselben Faktoren $2$ und $1/8$ rund $762$ Millionen.

### Wie viele Moden gibt es pro Kubikmeter und Hertz?

Weil der Radius proportional zu $f$ ist, entspricht jeder Bandbreite $\Delta f$ eine Schalendicke $\Delta r=(2L/c)\,\Delta f$. Setze beides in die Zählformel ein.

$$
\Delta N\approx\pi\left(\frac{2Lf}{c}\right)^2\frac{2L}{c}\,\Delta f
=\frac{8\pi f^2}{c^3}\,L^3\,\Delta f.
$$

$L^3$ ist das Volumen $V$ des Ofens. Teilen wir die Modenzahl durch Volumen und Bandbreite, erhalten wir **Faktor 1**, die Modendichte.

$$
\frac{\Delta N}{V\,\Delta f}\approx\boxed{g(f)=\frac{8\pi f^2}{c^3}}
$$

> Doppelte Frequenz bedeutet doppelten Radius. Die Kugeloberfläche wird viermal so groß. Bei gleicher Bandbreite gibt es also viermal so viele Moden.

<a id="photon"></a>

## 5 · Faktor 2 · Wie viel Energie trägt ein Photon?

Jetzt kennen wir die Zahl der Moden. Würde jede Mode im Mittel gleich viel Energie tragen, müsste die Kurve immer weiter wie $f^2$ steigen. Genau das sagt die klassische Physik voraus.

Nach dem **Gleichverteilungssatz** trägt jede Mode im Mittel $k_BT$. Dabei ist $T$ die Temperatur in Kelvin. Die Boltzmann-Konstante $k_B$ übersetzt die Temperatur in eine Energie. Über alle Frequenzen addiert ergäbe sich bei jeder positiven Temperatur unendlich viel Energie. Diese **Ultraviolett-Katastrophe** zeigt [Vertiefung A](#supplement-a).

### Welche Portion passt in die Mode?

[Max Planck](https://www.nobelprize.org/uploads/2018/06/glauber-lecture.pdf#page=3) rechnete 1900 bei den Schwingungen der Ofenwände mit Energieportionen. Einstein schrieb 1905 dem Licht selbst solche Quanten zu. Vom Photoeffekt kennst du vielleicht schon die Energie eines Photons. Mit dem Planckschen Wirkungsquantum $h$ gilt

$$
\boxed{E_{\mathrm{Ph}}(f)=hf}
$$

Damit kennen wir **Faktor 2**. Die Energie einer Mode hängt zusätzlich davon ab, wie viele Photonen sie enthält. Zählen wir von der leeren Mode aus, ergeben sich die Stufen $0$, $hf$, $2hf$, $3hf$ und so weiter.

### Ist eine Stufe groß oder klein?

Vergleiche den Stufenabstand $hf$ mit der thermischen Energie $k_BT$. Das Verhältnis nennen wir $x=hf/(k_BT)$. Im Bild bleibt die Temperatur gleich. Die Frequenz steigt von links nach rechts.

![Bei gleicher Temperatur wachsen die Stufenabstände von einem halben über ein ganzes auf drei $k_BT$.](figures/energy-levels.de.svg)

Bei kleinen Frequenzen liegen die Stufen so dicht, dass die Energie fast kontinuierlich wirkt. Rechts beträgt der Abstand $3k_BT$. Zwischen der leeren Mode und dem ersten Photon gibt es keine Zwischenstufe. Die Mode kann also keine drei Teilbeträge von je $k_BT$ ansparen.

> $k_BT$ ist keine Obergrenze. Wie oft finden wir in einer bestimmten Mode genau ein Photon? Wie oft genau zwei?

<a id="occupation"></a>

## 6 · Faktor 3 · Wie ist eine Mode besetzt?

Wir beobachten eine Mode der Frequenz $f$ im thermischen Gleichgewicht mit der Ofenwand. Die Halbwellenzahlen $m_x,m_y,m_z$ und die Polarisation legen fest, **welche Mode** wir betrachten. Die Zahl $n$ sagt, **wie viele Photonen** darin sind.

### Wie wahrscheinlich ist ein Photon mehr?

Stell dir viele Momentaufnahmen vor. $P(n)$ ist die Wahrscheinlichkeit, genau $n$ Photonen zu sehen. Zu jedem $n$ gehört genau ein Zustand der Mode. Den Photonen sieht man ihre Herkunft nicht an.

Ein Photon mehr in der Mode bedeutet $hf$ weniger in der Wand. Der Wand bleiben weniger Möglichkeiten, ihre Energie zu verteilen. Sie ist so groß, dass sich ihre Temperatur dabei praktisch nicht ändert. Für jeden Schritt $\Delta E=hf$ liefert der [Boltzmann-Faktor](#boltzmann) deshalb dasselbe Verhältnis $q$.

$$
\boxed{\displaystyle \frac{P(n+1)}{P(n)}=e^{-hf/(k_BT)}=q}
\qquad\Longrightarrow\qquad P(n)=P(0)\,q^n.
$$

| Photonenzahl $n$ | 0 | 1 | 2 | 3 | $\ldots$ |
|:------------------|:-----:|:-----:|:-----:|:-----:|:-----:|
| Energie $E_n$ | $0$ | $hf$ | $2hf$ | $3hf$ | $\ldots$ |
| Verhältnis zu $P(0)$ | $1$ | $q$ | $q^2$ | $q^3$ | $\ldots$ |

### Wie oft ist die Mode leer?

Ein Photon ist $q$-mal so häufig wie keines, zwei sind $q$-mal so häufig wie eines. So geht es weiter. Addieren wir die Wahrscheinlichkeiten ab einem Photon, können wir also in jedem Summanden $q$ ausklammern.

$$
\underbrace{P(1)+P(2)+P(3)+\ldots}_{\text{mindestens ein Photon}}
=q\,\underbrace{\bigl(P(0)+P(1)+P(2)+\ldots\bigr)}_{\text{alle Aufnahmen, zusammen 1}}
$$

Mit Wahrscheinlichkeit $q$ ist **mindestens ein Photon** da. Für die leere Mode bleibt $P(0)=1-q$. Damit gilt für genau $n$ Photonen $P(n)=(1-q)\,q^n$.

![Für q gleich einem Halb sind 50 Prozent der Aufnahmen leer. 25 Prozent zeigen genau ein Photon, 12,5 Prozent genau zwei.](figures/photon-numbers.de.svg)

> Bei $q=1/2$ zeigt die Hälfte der Aufnahmen mindestens ein Photon, ein Viertel genau eines. Wie viele Photonen sind es im Mittel?

<a id="mean"></a>

## 7 · Von der Wahrscheinlichkeit zum Mittelwert

Stell dir eine Münze vor, die mit Wahrscheinlichkeit $q$ **Kopf** zeigt. Bei Kopf zählst du ein Photon und wirfst erneut. Bei **Zahl** hörst du auf. Die Würfe sind unabhängig. Eine ganze Runde steht für eine Momentaufnahme der Mode.

### Warum passt der Münzwurf?

Für genau $n$ Treffer brauchst du $n$-mal Kopf und dann Zahl. Das hat die Wahrscheinlichkeit $q^n(1-q)$. Das ist genau die Verteilung $P(n)$ aus Kapitel 6.

Bei einer fairen Münze ist $q=\tfrac12$. Für **mindestens zwei** Photonen genügt zweimal Kopf am Anfang. Für **genau zwei** muss als Nächstes Zahl fallen.

![Zweimal Kopf am Anfang hat die Wahrscheinlichkeit ein Viertel. Zweimal Kopf und danach Zahl hat die Wahrscheinlichkeit ein Achtel.](figures/coin-toss.de.svg)

### Was verrät der erste Wurf über den Mittelwert?

Nenne die mittlere Trefferzahl pro Runde $\bar n$. Bei Zahl endet die Runde mit null Treffern. Bei Kopf hast du einen Treffer und **das Spiel beginnt von vorn**. Im Mittel kommen also noch einmal $\bar n$ Treffer dazu. Kopf fällt mit Wahrscheinlichkeit $q$. Damit gilt

$$
\bar n=q(1+\bar n)
\quad\Longrightarrow\quad
\bar n(1-q)=q\quad\Longrightarrow\quad
\boxed{\displaystyle\bar n=\frac{q}{1-q}=\frac{1}{1/q-1}=\frac{1}{e^{hf/(k_BT)}-1}}
$$

In $\bar n=q+q\bar n$ zählt der erste Summand das erste Photon, der zweite alle weiteren. Bringen wir $q\bar n$ nach links, entsteht der Faktor $1-q$. Daher kommt die **$-1$ im Nenner**. Bei $q=\tfrac12$ ist die Hälfte der Aufnahmen leer und trotzdem gilt $\bar n=1$.

### Wie verändert sich die Energie im Band?

Starte mit $q=\tfrac12$ bei $f_0$. Bei jeder Verdopplung der Frequenz gibt es im gleich breiten Band viermal so viele Moden. Die Photonenenergie verdoppelt sich und bei gleichem $T$ wird $q$ quadriert. Alle Energien und Modenzahlen beziehen sich auf das erste Band.

| Frequenz | Modenzahl | Energie je Photon | $q$ | $\bar n$ | Bandenergie |
|:---------|--------:|-------:|----:|---------:|------------------:|
| $f_0$    | 1 | 1 | $1/2$ | $1$ | **1,00** |
| $2f_0$   | 4 | 2 | $1/4$ | $1/3$ | **2,67** |
| $4f_0$   | 16 | 4 | $1/16$ | $1/15$ | **4,27** |
| $8f_0$   | 64 | 8 | $1/256$ | $1/255$ | **2,01** |

Im dritten Band sind im Mittel 15 von 16 Moden leer. Trotzdem steigt die Energie auf $16\cdot4\cdot\tfrac1{15}\approx4{,}27$. Erst im vierten Band überwiegt die fallende Besetzung.

<a id="planck"></a>

## 8 · Das Plancksche Strahlungsgesetz

### Die Probe bei kleinen Frequenzen

Multipliziere die Energie eines Photons mit der mittleren Besetzung aus Kapitel 7. So erhältst du die mittlere Energie einer Mode.

$$
\overline E(f,T)=hf\,\bar n=\frac{hf}{e^{hf/(k_BT)}-1}
$$

Für kleine Energiestufen erwarten wir den klassischen Wert $k_BT$ aus Kapitel 5. Erinnerst du dich an das Verhältnis $x=hf/(k_BT)$?

Für $x\ll1$ können wir die Kurve von $e^x$ durch ihre Tangente bei null ersetzen. Dann gilt $e^x\approx1+x$. Im Nenner bleibt nach Abzug der Eins nur $x$ übrig.

$$
\overline E\approx\frac{hf}{x}=\frac{hf}{hf/(k_BT)}=k_BT.
$$

**Die Probe geht auf.** Bei kleiner Frequenz trägt ein Photon wenig Energie. Dafür enthält die Mode im Mittel viele Photonen.

### Die drei Faktoren aus Kapitel 2

$$
u_f(f,T)=
\underbrace{\ \frac{8\pi f^2}{c^3}\ }_{\text{Modendichte}}
\cdot
\underbrace{\quad hf\quad\vphantom{\frac{8\pi f^2}{c^3}}}_{\text{Energie je Photon}}
\cdot
\underbrace{\ \frac{1}{e^{hf/(k_BT)}-1}\ }_{\text{mittlere Besetzung}}
$$

Zwei Faktoren $f$ kommen aus der Geometrie, einer aus der Photonenenergie. Zusammen ergeben sie das $f^3$ im **Planckschen Strahlungsgesetz**.

$$
\boxed{\displaystyle
u_f(f,T)=\frac{8\pi h}{c^3}\,
\frac{f^3}{e^{hf/(k_BT)}-1}}
$$

Einstein leitete dieselbe Formel aus dem Energieaustausch zwischen Atomen und Licht her ([Vertiefung C](#supplement-c)).

### Zurück zum markierten Band

Im Diagramm aus Kapitel 1 ist die Fläche von $50$ bis $60\,\mathrm{THz}$ bei $1000\,\mathrm K$ fast rechteckig. Höhe mal Breite ergibt für einen Kubikmeter rund $8\cdot10=80$ Mikrojoule.

Unser Würfel aus Kapitel 4 hat das Volumen $(0{,}003\,\mathrm m)^3=2{,}7\cdot10^{-8}\,\mathrm{m}^3$. Die $760$ Millionen Moden entsprechen also rund $2{,}82\cdot10^{16}$ Moden pro Kubikmeter. Bei $55\,\mathrm{THz}$ trägt jedes Photon $3{,}64\cdot10^{-20}\,\mathrm J$, die mittlere Besetzung beträgt $0{,}0769$. Für einen Kubikmeter erhalten wir

$$
2{,}82\cdot10^{16}\cdot 3{,}64\cdot10^{-20}\,\mathrm J\cdot 0{,}0769
\approx 79\,\mu\mathrm J.
$$

Das passt zu den $80\,\mu\mathrm J$ aus der Zeichnung.

<a id="curve"></a>

## 9 · Vom heißen Ofen zur Sonne

![Die drei Faktoren und ihr Produkt für einen Ofen bei 1000 Kelvin. Die Besetzung wächst nach links unbegrenzt, das Spektrum geht dort gegen null.](figures/factors-and-product.de.svg)

Bei kleinen Frequenzen trägt jede Mode im Mittel fast $k_BT$. Die Kurve wächst wie $f^2$. Bei hohen Frequenzen gibt es viele Moden, doch schon das erste Photon kostet so viel Energie, dass die meisten leer bleiben. Die Besetzung fällt exponentiell, schneller als $f^3$ wächst. **Die Gesamtenergie bleibt endlich.** Das löst die Ultraviolett-Katastrophe auf.

### Warum wandert das Maximum nach rechts?

Eine heißere Wand gibt häufiger große Portionen $hf$ ab. Verdopple $T$ und $f$. Das Verhältnis $hf/(k_BT)$ und die Besetzung bleiben gleich. Viermal so viele Moden je Hertz und doppelte Photonenenergie machen die Kurve achtmal so hoch und doppelt so breit. **Auch die Frequenz am Maximum verdoppelt sich.** Das ist das [Wiensche Verschiebungsgesetz](#supplement-b).

### Wie heiß ist die Sonne?

![Das Maximum für den Ofen bei 1000 Kelvin liegt bei 58,8 THz. Das solare Referenzspektrum ist in 10 THz breite Bänder eingeteilt. Der sichtbare Bereich ist markiert.](figures/oven-and-sun.de.svg)

Beim Ofen liegt der Gipfel bei $58{,}8\,\mathrm{THz}$. Im [Referenzspektrum der Sonne außerhalb der Erdatmosphäre](https://www.nlr.gov/grid/solar-resource/spectra-am1.5) vergleichen wir die Leistung in $10\,\mathrm{THz}$ breiten Bändern. Das Band von $320$ bis $330\,\mathrm{THz}$ ist das stärkste. Das von $300$ bis $310\,\mathrm{THz}$ liegt nur $0{,}4\,\%$ darunter.

> Mit der Bandmitte schätzen wir $T\approx(325/58{,}8)\cdot1000\,\mathrm K\approx\mathbf{5500\,\mathrm K}$.
>
> Das Maximum ist breit und die Sonne ist nur annähernd ein schwarzer Körper. Ein gleich großer schwarzer Körper strahlt bei der [effektiven Temperatur](https://www.iau.org/common/Uploaded%20files/IAUGA2015-Resolution-B3-recommended-nominal-conversion.pdf#page=6) von **5772 K** insgesamt so viel Leistung ab wie die Sonne.

# Vertiefungen

<a id="supplement-a"></a>

## A · Wo scheitert die klassische Physik?

Beim Heizen liefert der Ofen den Lichtwellen Energie. Wie viel davon steckt im Mittel in jeder Mode? Die klassische Physik behandelt jede stehende Lichtwelle wie ein Federpendel.

### Zwei Beiträge zur Energie

Beim Federpendel wächst die Spannenergie mit dem Quadrat der Auslenkung, die Bewegungsenergie mit dem Quadrat der Geschwindigkeit. Bei einer stehenden Lichtwelle steckt die Energie im elektrischen und im magnetischen Feld. Auch hier wächst sie jeweils mit dem Quadrat der Feldstärke.

Nach dem klassischen **Gleichverteilungssatz** entfällt im thermischen Gleichgewicht auf jeden dieser beiden unabhängigen quadratischen Beiträge im Mittel $\tfrac12 k_BT$. Zusammen ergibt das $k_BT$ je Mode, unabhängig von der Frequenz.

### Was folgt für das Spektrum?

Mit der Modendichte aus Kapitel 4 erhalten wir das **Rayleigh-Jeans-Gesetz**.

$$
u_f^{\mathrm{klass}}(f,T)=g(f)\,k_BT=\frac{8\pi k_BT}{c^3}\,f^2.
$$

![Die klassische Kurve folgt dem thermischen Spektrum anfangs und wächst dann über alle Grenzen.](figures/classical-curve.de.svg)

Bei kleinen Frequenzen stimmen die Kurven fast überein. Dann fällt die Planck-Kurve wieder ab. Die klassische Kurve wächst über den sichtbaren Bereich hinaus bis ins Ultraviolette und immer weiter.

Bei jeder Verdopplung der Frequenz enthält ein gleich breites Band viermal so viele Moden. Wenn jede $k_BT$ beiträgt, wird die Gesamtenergie pro Volumen unendlich. Das ist die **Ultraviolett-Katastrophe**.

[*Zurück zu Kapitel 5*](#photon)

<a id="supplement-b"></a>

## B · Wo liegt das Maximum des Spektrums?

Kannst du das Maximum der Frequenzkurve einfach mit $f=c/\lambda$ in das Maximum der Wellenlängenkurve umrechnen?

### Wie breit ist ein Nanometer auf der Frequenzachse?

- Von $500$ bis $501\,\mathrm{nm}$ sinkt die Frequenz um etwa $1{,}2\,\mathrm{THz}$.
- Von $1000$ bis $1001\,\mathrm{nm}$ sinkt sie um etwa $0{,}3\,\mathrm{THz}$.

### Gleiche Energie, andere Breite

Die Fläche über demselben schmalen Band muss beide Male dieselbe Energiedichte ergeben. Also gilt $u_\lambda\,\Delta\lambda\approx u_f\,|\Delta f|$. Rechne beide Bandgrenzen mit $f=c/\lambda$ um.

$$
|\Delta f|=\frac c\lambda-\frac{c}{\lambda+\Delta\lambda}
=\frac{c\,\Delta\lambda}{\lambda(\lambda+\Delta\lambda)}
\approx\frac{c}{\lambda^2}\,\Delta\lambda
$$

Bei den [Sonnendaten aus Kapitel 9](https://raw.githubusercontent.com/pvlib/pvlib-python/main/pvlib/data/ASTMG173.csv) messen die Flächen die Leistung pro Quadratmeter. Für $320$ bis $330\,\mathrm{THz}$ addieren wir die Beiträge von rund $908$ bis $937\,\mathrm{nm}$. Für die Energiedichte ergibt sich im Grenzfall schmaler Bänder

$$
u_\lambda(\lambda,T)=u_f\!\left(\frac c\lambda,T\right)\frac c{\lambda^2}
=\frac{8\pi hc}{\lambda^5}\,\frac{1}{e^{hc/(\lambda k_BT)}-1}.
$$

![Dasselbe Spektrum bei 5800 Kelvin. Das Maximum liegt bei 341 Terahertz beziehungsweise 500 Nanometern.](figures/frequency-and-wavelength.de.svg)

Für einen **idealen schwarzen Körper** bei $5800\,\mathrm K$ sagt die Planck-Formel ein Maximum bei $500\,\mathrm{nm}$ im Sichtbaren voraus. Das Maximum pro Hertz liegt bei $341\,\mathrm{THz}$, also bei $880\,\mathrm{nm}$ im Infraroten. Die beiden Formen des **Wienschen Verschiebungsgesetzes** lauten

$$
\frac{f_{\max}}{T}\approx5{,}88\cdot10^{10}\,\mathrm{Hz/K},
\qquad \lambda_{\max}T\approx2{,}90\cdot10^{-3}\,\mathrm{m\,K}.
$$

### Was bleibt beim Wechsel der Achse gleich?

Die Fläche unter der Kurve gibt in beiden Fällen dieselbe Energiedichte an. Bei doppelter Temperatur wird die Frequenzkurve doppelt so breit und achtmal so hoch. Die Fläche wächst also um den Faktor $2\cdot8=16$. Allgemein skaliert sie wie $T^4$. Durch das Ofenloch entweicht pro Sekunde ein fester Anteil der Energie. Auch die Leistung pro Fläche wächst daher wie $T^4$ (**Stefan-Boltzmann-Gesetz**).

[*Zurück zu Kapitel 9*](#curve)

<a id="supplement-c"></a>

## C · Warum braucht man stimulierte Emission?

[Einstein](https://arxiv.org/pdf/1703.08176#page=2) leitete 1916 das Plancksche Gesetz aus dem Energieaustausch zwischen Atomen und Licht her. Wir folgen seiner Idee in einer vereinfachten Rechnung. Welches Spektrum stellt sich ein, wenn die Atome so oft Energie aufnehmen wie abgeben?

### Drei Wege für den Energieaustausch

Betrachte Atome mit zwei Zuständen. Im unteren Zustand befinden sich $N_1$ Atome, im oberen $N_2$. Der Energieunterschied beträgt $E_2-E_1=hf$. Für die spektrale Energiedichte bei der passenden Frequenz schreiben wir kurz $u=u_f(f,T)$. Die Konstanten $A$, $B_{12}$ und $B_{21}$ bestimmen, wie häufig die Übergänge stattfinden.

- **Absorption.** Ein Atom nimmt ein Photon auf und wechselt nach oben. Im Mittel gibt es $B_{12}N_1u$ solche Übergänge pro Sekunde.
- **Spontane Emission.** Ein Atom wechselt auch ohne einfallendes Licht nach unten und gibt ein Photon ab. Die Rate beträgt $AN_2$.
- **Stimulierte Emission.** Vorhandenes Licht erhöht die Wahrscheinlichkeit, dass ein angeregtes Atom ein weiteres Photon in dieselbe Mode abgibt. Die zusätzliche Rate beträgt $B_{21}N_2u$.

### Welches Spektrum ergibt sich im Gleichgewicht?

Im Gleichgewicht gleichen sich Aufwärts- und Abwärtsübergänge im Mittel aus. Der [Boltzmann-Faktor](#boltzmann) ergibt $N_2/N_1=e^{-x}$ mit $x=hf/(k_BT)$. Damit folgt

$$
B_{12}N_1u=AN_2+B_{21}N_2u
\quad\Longrightarrow\quad
u=\frac{A}{B_{12}e^x-B_{21}}.
$$

### Was fordert die klassische Grenze?

Bei fester Frequenz wächst $u$ für sehr hohe Temperaturen wie $T$. Da $e^x$ gegen eins geht, muss der Nenner gegen null gehen. Für unsere zwei einzelnen Zustände folgt $B_{12}=B_{21}=B$. Jetzt gilt $u=(A/B)/(e^x-1)$.

Für kleines $x$ ist $e^x-1\approx x$. Vergleiche mit dem Rayleigh-Jeans-Gesetz aus [Vertiefung A](#supplement-a).

$$
\frac AB\frac{k_BT}{hf}=\frac{8\pi f^2}{c^3}k_BT
\quad\Longrightarrow\quad
\frac AB=\frac{8\pi hf^3}{c^3}.
$$

Damit folgt die Planck-Formel. Ohne den stimulierten Übergang bliebe bei diesen Koeffizienten $u=(A/B)e^{-x}$, das **Wiensche Strahlungsgesetz**. Es unterdrückt bereits die hohen Frequenzen. Die **$-1$** ist bei kleinen Frequenzen entscheidend.

> Erkennst du $\bar n=q(1+\bar n)$ aus Kapitel 7 wieder? In Einsteins Bilanz steht die Eins für spontane Emission und $\bar n$ für stimulierte Emission, jeweils in Einheiten der spontanen Rate. [Vertiefung D](#supplement-d) zeigt, wann sich auf diese Weise Licht verstärken lässt.

[*Zurück zu Kapitel 8*](#planck)

<a id="supplement-d"></a>

## D · Wann verstärkt Materie das Licht?

Stell dir einen Lichtstrahl vor, der eine Wolke von Atomen durchquert. Atome im unteren Zustand können dem Strahl Photonen entziehen. Angeregte Atome können ihm durch stimulierte Emission Photonen hinzufügen. Wann gewinnt der Strahl dabei Energie?

### Eine Denkfrage zum Gleichgewicht

Nach [Vertiefung C](#supplement-c) ist das Verhältnis der beiden Emissionsraten im thermischen Gleichgewicht

$$
\frac{\text{stimulierte Emission}}{\text{spontane Emission}}
=\frac{BN_2u}{AN_2}
=\frac{1}{e^{hf/(k_BT)}-1}
=\bar n.
$$

Bei $hf\ll k_BT$ kann die mittlere Photonenzahl $\bar n$ sehr groß sein. Teilt man die Gleichgewichtsbedingung durch $AN_2$, ergibt sich $e^x\bar n=1+\bar n$. Mit $q=e^{-x}$ ist das genau $\bar n=q(1+\bar n)$ aus Kapitel 7.

**Wenn die stimulierte Emission zehnmal so häufig vorkommt wie die spontane, verstärkt das Gas dann schon Licht?**

Im Gleichgewicht kommen auf zehn stimulierte und einen spontanen Übergang nach unten elf Absorptionen. Das spontane Licht verteilt sich auf viele Richtungen. Damit die einfallende Welle verstärkt wird, muss die stimulierte Emission die **Absorption** übertreffen.

### Vom Verstärker zum Laser

Bei gleichen $B$-Koeffizienten verlangt das $N_2>N_1$. Diese **Besetzungsinversion** erreichst du durch gezielte Energiezufuhr, das sogenannte Pumpen. Bei vielen Lasern werden dazu weitere Energieniveaus genutzt.

![Ein gepumptes Medium verstärkt das zwischen zwei Spiegeln umlaufende Licht. Durch einen teildurchlässigen Spiegel tritt der Laserstrahl aus.](figures/laser.de.svg)

Zwischen zwei Spiegeln durchläuft das Licht den Verstärker immer wieder. Die Spiegel bevorzugen bestimmte räumliche Muster. Bei stimulierter Emission verstärkt das Atom die laufende Welle in derselben Richtung und phasengleich. Das trägt zur **Kohärenz** des Laserlichts bei.

Übersteigt der Gewinn pro Umlauf die Verluste, baut sich ein intensives Lichtfeld auf. Durch einen teildurchlässigen Spiegel tritt ein Teil davon als Laserstrahl aus.

[*Zurück zu Kapitel 1*](#sun)

<a id="supplement-e"></a>

## E · Vom Sonnenlicht zum Sehen

Warum können wir manche Teile des Sonnenlichts am Boden messen, obwohl wir sie mit unseren Augen gar nicht sehen?

### Welche Strahlung sendet die Sonne aus?

Das meiste sichtbare Sonnenlicht stammt aus der **Photosphäre**. Mit rund $5800\,\mathrm K$ beschreibt die Planck-Kurve die Grundform des Spektrums gut. Es reicht vom Infraroten über die sichtbaren Farben bis ins Ultraviolette.

### Woher kommen die dunklen Linien?

Ein Spektroskop zerlegt das Licht nach Wellenlängen. Im Farbband des Sonnenlichts erkennt man bei starker Vergrößerung feine dunkle Linien.

![Schematisches Farbband von 400 bis 700 Nanometern. Ein vergrößerter Ausschnitt zeigt zwei dunkle Natriumlinien im Gelben.](figures/sodium-lines.de.svg)

Auf dem Weg nach außen durchquert das Licht kühlere Gasschichten der Sonne. Atome können dort ein Photon aufnehmen, wenn seine Energie zu einem Sprung zwischen zwei Energiestufen passt. Bei [Natriumatomen](https://sciencedemonstrations.fas.harvard.edu/presentations/fraunhofer-absorption) passt zum Beispiel gelbes Licht bei $589{,}0$ und $589{,}6$ Nanometern.

Bei diesen Wellenlängen absorbiert das Gas besonders viel Licht. Wir sehen dort nur bis in [höhere, kühlere Schichten](https://www.mit.edu/~iancross/8901_2019A/coursenotes_v2.pdf#page=42). Sie strahlen schwächer als die heißeren Schichten darunter. So entstehen zwei dunkle **Absorptionslinien**. Dasselbe Linienpaar zeigt Natrium im Labor. So erkennen wir es in der Sonnenatmosphäre.

### Was erreicht den Erdboden?

Die [Erdatmosphäre](https://weather.cod.edu/sirvatka/scatter.html) lässt sichtbares Licht gut durch. Ozon absorbiert einen großen Teil der Ultraviolettstrahlung. Wasserdampf nimmt bestimmte Bereiche der Infrarotstrahlung auf. Andere Bereiche erreichen den Boden.

### Was davon sehen wir?

An das Lichtangebot am Erdboden haben sich unsere Augen im Lauf der [Evolution](https://learn.genetics.utah.edu/content/senses/eye/) angepasst. Die Sehzellen auf der Netzhaut reagieren vor allem auf Wellenlängen zwischen etwa $400$ und $700$ Nanometern. In diesem Bereich kommt viel Sonnenlicht an. [Stäbchen](https://www.nei.nih.gov/research-and-training/research-news/nei-scientists-use-retinal-connectomics-study-color-vision-circuitry-relevant-mood-myopia) helfen uns bei schwachem Licht, Zapfen ermöglichen das Farbsehen.

> Ein Teil der Infrarotstrahlung kommt also am Boden an. Ein Infrarotdetektor kann sie messen. Für unsere Sehzellen bleibt sie unsichtbar.

[*Zurück zu Kapitel 1*](#sun)

# Der Boltzmann-Faktor

<a id="boltzmann"></a>

## Wie oft ist ein Atom angeregt?

Ein Atom kann aus seiner Umgebung die Energie $\Delta E$ aufnehmen und vom Grundzustand in einen angeregten Zustand wechseln. Der Umgebung bleiben dann weniger Möglichkeiten, die restliche Energie zu verteilen. Der angeregte Zustand ist deshalb seltener. **Wie viel seltener?**

### Eine Regel für zwei einzelne Zustände

Die Umgebung ist ein großer Wärmespeicher mit der Temperatur $T$ in Kelvin. Das Atom nimmt Energie auf und gibt sie wieder ab, ohne $T$ merklich zu ändern. Im **thermischen Gleichgewicht** gilt für die Wahrscheinlichkeiten $P_1$ und $P_2$ der Zustände mit den Energien $E_1$ und $E_2=E_1+\Delta E$

$$
\boxed{\displaystyle \frac{P_2}{P_1}=e^{-\Delta E/(k_BT)}}
$$

Die rechte Seite heißt **Boltzmann-Faktor**. Die Boltzmann-Konstante $k_B\approx 1{,}38\cdot10^{-23}\,\mathrm{J/K}$ macht aus der Temperatur eine Energie. Entscheidend ist, wie groß der Energieabstand $\Delta E$ im Vergleich zu $k_BT$ ist.

![Je größer der Energieabstand, desto seltener ist der obere Zustand. Bei doppelter Temperatur ist für dasselbe Verhältnis der doppelte Abstand nötig.](figures/boltzmann-factor.de.svg)

Die beiden Punkte markieren dasselbe Verhältnis von $1/2$. Bei doppelter Temperatur ist dafür der doppelte Energieabstand nötig.

### Was bedeutet ein Verhältnis von eins zu zwei?

Auf eine Beobachtung im oberen Zustand kommen zwei im unteren. Bei nur zwei Zuständen ist das Atom also in **einem Drittel** der Aufnahmen angeregt. Der Boltzmann-Faktor ist hier $1/2$, die Wahrscheinlichkeit $P_2$ ist $1/3$.

> Die Regel vergleicht **einzelne Zustände**. Gibt es mehrere Zustände mit derselben Energie, musst du ihre Wahrscheinlichkeiten addieren.

[Weg 1 · Gasdruck](#exponential)   [Weg 2 · Entropie](#entropy)   [Gaußkurve](#gauss)   [Tempo](#speed)

[*Zur Planck-Vorlesung*](#sun)   [*Direkt zur Modenbesetzung in Kapitel 6*](#occupation)

<a id="exponential"></a>

## Erster Weg · Warum eine Exponentialfunktion?

Nimmt ein Atom Energie auf, fehlt diese Energie in seiner Umgebung. **Wie viele Möglichkeiten bleiben der Umgebung, die restliche Energie zu verteilen?**

### Ein Speicher aus fünf Atomen

Betrachte nun ein Atom mit den drei Energiestufen $0$, $\varepsilon$ und $2\varepsilon$. Sein Speicher besteht aus fünf weiteren Atomen A bis E. Jedes davon kann höchstens eine Portion $\varepsilon$ aufnehmen. Insgesamt gibt es zwei Portionen. AB bedeutet, dass A und B je eine Portion halten.

| Energie des Atoms | Angeregte Atome im Speicher | Möglichkeiten |
|:------------------:|:----------------------------------------|------:|
| $0$ | AB, AC, AD, AE, BC, BD, BE, CD, CE, DE | 10 |
| $\varepsilon$ | A, B, C, D, E | 5 |
| $2\varepsilon$ | keine | 1 |

Wir nehmen an, dass alle 16 Verteilungen der festen Gesamtenergie im Gleichgewicht gleich wahrscheinlich sind. Das Atom hat mit Wahrscheinlichkeit $10/16$ die Energie null, mit $5/16$ eine Portion und mit $1/16$ zwei Portionen. **Je mehr Energie das einzelne Atom hier hat, desto weniger Möglichkeiten bleiben dem Speicher.**

### Warum halbiert sich die Zahl beim ersten Schritt?

Aus AB kann A oder B eine Portion abgeben. Umgekehrt kann A allein aus AB, AC, AD oder AE übrig bleiben. Wir zählen dieselben Übergänge von beiden Seiten.

![Zwei Möglichkeiten zur Abgabe pro Anfangsverteilung, vier mögliche Vorgänger pro Endverteilung.](figures/counting-transitions.de.svg)

Von jeder Anfangsverteilung führen zwei Pfeile weg. In jeder Endverteilung kommen vier an, denn vier Atome können die Portion zurücknehmen. Somit gibt es $10\cdot 2/4=5$ Endverteilungen. Für die zweite Abgabe bleibt nur ein Geber. Danach sind alle fünf im Grundzustand. Das Verhältnis sinkt von $2/4$ auf $1/5$.

### Was ändert sich bei einem großen Speicher?

Nimm jetzt $2\,000$ angeregte Atome und $4\,000$ im Grundzustand. Nach der ersten Abgabe können $4\,001$ Atome die Portion aufnehmen. Für die nächste Abgabe bleiben $1\,999$ Geber. Beide Verhältnisse $2\,000/4\,001$ und $1\,999/4\,002$ liegen nahe bei $1/2$. Je heißer der Speicher, desto größer ist der Anteil angeregter Atome und damit auch das Verhältnis.

> Halbiert sich die Zahl der Möglichkeiten bei jedem Schritt, bleibt nach zwei Schritten ein Viertel, nach drei ein Achtel. Das ist exponentielle Abnahme.

<a id="temperature"></a>

## Erster Weg · Woher kommt die Temperatur?

Bleiben dem Speicher nach einer Energieabgabe halb so viele Möglichkeiten, ist der höhere Zustand des Atoms halb so wahrscheinlich. Allgemein nennen wir den Anteil der Möglichkeiten, der nach Abgabe der Energie $E$ bleibt, $w(E)$. Das ist zugleich das Verhältnis der beiden Wahrscheinlichkeiten.

Bei einem großen Speicher hängt dieser Anteil praktisch nur von der abgegebenen Energie ab. Gibt er erst $a$ und dann $b$ ab, bleibt der Anteil $w(b)$ von $w(a)$ übrig. Eine einzige Abgabe von $a+b$ muss zum selben Ergebnis führen.

$$
w(a+b)=w(a)\,w(b)
\qquad\Longrightarrow\qquad w(E)=e^{-\beta E}.
$$

In einem großen Wärmespeicher sind auch sehr kleine Schritte möglich. Beim doppelten Schritt wird das Verhältnis quadriert, beim halben die Quadratwurzel gezogen. So sind alle Vielfachen und Bruchteile festgelegt. Die einzige stetige Kurve mit dieser Eigenschaft ist die Exponentialfunktion. Wie steil sie fällt, bestimmt $\beta$.

### Was verrät uns eine Gassäule?

Eine Säule aus idealem Gas steht mit demselben Speicher im Gleichgewicht. Überall herrscht dieselbe Temperatur $T$. In der Höhe $z$ hat ein Teilchen der Masse $m$ um $mgz$ mehr Lageenergie als am Boden. Dabei ist $g$ die Fallbeschleunigung.

Vergleiche gleich große Volumina unten und oben. Zu jedem Teilchenzustand unten gibt es oben einen mit derselben Geschwindigkeit. Für **jedes** solche Paar ist das Verhältnis $e^{-\beta mgz}$. Addieren wir über alle Geschwindigkeiten, bleibt der gemeinsame Faktor erhalten. Für die Zahl der Teilchen pro Volumen $n(z)$ folgt

$$
n(z)=n(0)\,e^{-\beta mgz}
\qquad\Longrightarrow\qquad n'(z)=-\beta mg\,n(z).
$$

### Wie stark fällt der Druck mit der Höhe?

Nach dem experimentellen Gasgesetz ist der Druck $p=nk_BT$. Ableiten nach der Höhe liefert $p'=-\beta mg\,n k_BT$. Dieselbe Steigung können wir mit der Mechanik bestimmen.

Eine dünne Schicht der Fläche $A$ und Dicke $\Delta z$ enthält rund $nA\,\Delta z$ Teilchen. Die Kraft von unten ist um das Gewicht der Schicht größer als die Kraft von oben. Mit $\Delta p=p_{\rm oben}-p_{\rm unten}$ folgt

$$
-A\,\Delta p\approx mg\,n A\,\Delta z
\quad\Longrightarrow\quad
p'=-mg\,n.
$$

Beide Steigungen sind gleich. Kürzen wir $-mg\,n$, bleibt $\beta k_BT=1$, also $\beta=1/(k_BT)$.

> Für jedes kleine System am selben Wärmespeicher gilt $w(\Delta E)=e^{-\Delta E/(k_BT)}$. Die Masse des Gasteilchens und die Schwerkraft sind aus dem Ergebnis verschwunden.

[*Zurück zum Boltzmann-Faktor*](#boltzmann)

<a id="entropy"></a>

## Zweiter Weg · Was verrät die Entropie?

Auch über die Wärmelehre lässt sich der Boltzmann-Faktor herleiten. Wir brauchen dafür zwei Beziehungen für die **Entropie**. Die erste verbindet sie mit der Anzahl der Möglichkeiten, die zweite mit der Temperatur.

### Wie viele Zustände bleiben dem Speicher?

Ein kleines System und ein großer Wärmespeicher teilen sich eine feste Gesamtenergie. Zu einem bestimmten Zustand des Systems mit Energie $E_1$ passen $\Omega_1$ verschiedene Zustände des Speichers. Zu einem zweiten mit Energie $E_2=E_1+\Delta E$ passen $\Omega_2$.

Wir nehmen an, dass alle zugänglichen Zustände des Gesamtsystems bei dieser festen Energie gleich wahrscheinlich sind. Damit gilt für die beiden einzelnen Zustände des kleinen Systems

$$
\frac{P_2}{P_1}=\frac{\Omega_2}{\Omega_1}.
$$

### Vom Zählen zur Entropie

Die Entropie des Speichers ist $S=k_B\ln\Omega$. Warum ein Logarithmus? Hat ein System drei Möglichkeiten und ein zweites unabhängig davon vier, haben sie zusammen zwölf. Der Logarithmus verwandelt dieses Produkt in eine Summe. So addieren sich die Entropien unabhängiger Systeme.

Für die Änderung der Entropie des Speichers ergibt sich

$$
\Delta S=k_B\ln\Omega_2-k_B\ln\Omega_1
=k_B\ln\frac{\Omega_2}{\Omega_1}=k_B\ln\frac{P_2}{P_1}.
$$

### Von der Entropie zur Temperatur

Die zweite Beziehung gibt an, wie steil die Entropie mit der Energie des Speichers ansteigt. Bei festem Volumen und fester Teilchenzahl ist die Steigung $1/T$.

Das kleine System gewinnt $\Delta E$. Der Speicher **verliert** also $\Delta E$. Er ist so groß, dass seine Temperatur und damit die Steigung dabei praktisch gleich bleiben. Daher ist $\Delta S\approx-\Delta E/T$. Setzen wir beides gleich, folgt

$$
k_B\ln\frac{P_2}{P_1}\approx-\frac{\Delta E}{T}
\qquad\Longrightarrow\qquad
\boxed{\displaystyle\frac{P_2}{P_1}\approx e^{-\Delta E/(k_BT)}}.
$$

> Je heißer der Speicher ist, desto weniger Entropie verliert er beim Abgeben derselben Energie. Deshalb ist der höhere Zustand bei höherer Temperatur häufiger.

[*Zurück zum Boltzmann-Faktor*](#boltzmann)

<a id="gauss"></a>

## Was wird beim Heizen eines Gases größer?

Miss in einem ruhenden idealen Gas die Geschwindigkeit jedes Teilchens in $x$-Richtung. Nach rechts zählt $v_x$ positiv, nach links negativ. Beide Richtungen sind gleich wahrscheinlich. Der Mittelwert bleibt auch beim Heizen null. **Was ändert sich dann?**

![Gaußkurven für dasselbe Gas bei 300 und 1200 Kelvin. Die Punkte markieren den Abstand einer Standardabweichung vom Mittelwert.](figures/velocity-curves.de.svg)

Die Punkte liegen jeweils eine **Standardabweichung** $\sigma_x$ von null entfernt. Sie zeigen die Breite der Glockenkurve. Das Quadrat von $\sigma_x$ heißt **Varianz**.

### Aus dem Boltzmann-Faktor wird eine Gaußkurve

Die Bewegung in $x$-Richtung trägt $\tfrac12 m v_x^2$ zur Energie bei. Die Bewegungen in den beiden anderen Richtungen sind davon unabhängig. Für jedes $v_x$ liefern sie denselben Faktor. Vergleiche die Kurvenformen. Dabei bedeutet $\exp(a)$ dasselbe wie $e^a$.

$$
\underbrace{\exp\!\left(-\frac{m v_x^2}{2 k_B T}\right)}_{\text{Boltzmann-Faktor}}
=\exp\!\left(-\frac{v_x^2}{2\,(k_BT/m)}\right)
=\underbrace{\exp\!\left(-\frac{v_x^2}{2\,\sigma_x^2}\right)}_{\text{Gaußkurve}}
$$

Die Nenner stimmen für $\sigma_x^2=k_BT/m$ überein. Kennst du die Teilchenmasse $m$, dann verrät dir die Breite der Kurve die Temperatur.

$$
\boxed{\displaystyle T=\frac{m}{k_B}\,\operatorname{Var}(v_x)=\frac{m}{k_B}\,\sigma_x^2}
$$

Im Bild ist $m=4{,}6\cdot10^{-26}\,\mathrm{kg}$. Von $300$ auf $1200\,\mathrm K$ vervierfacht sich die Varianz. Die Standardabweichung verdoppelt sich von rund $300$ auf $600\,\mathrm{m/s}$.

### Was folgt für die kinetische Gastheorie?

Die Varianz ist die mittlere quadratische Abweichung vom Mittelwert. Da er null ist, gilt $\overline{v_x^2}=\sigma_x^2=k_BT/m$. Multipliziere mit $m/2$.

> In $x$-Richtung gilt $\tfrac12 m\,\overline{v_x^2}=\tfrac12 k_BT$. Alle drei Richtungen tragen gleich viel bei. Zusammen ergibt das die mittlere Bewegungsenergie $\overline{E_{\mathrm{kin}}}=\tfrac32 k_BT$ pro Teilchen.

<a id="speed"></a>

## Warum liegt das häufigste Tempo über null?

Die [Gaußkurve](#gauss) hat ihr Maximum bei $v_x=0$. Stehen also besonders viele Gasteilchen fast still?

Stell dir ein Teilchen vor, das mit $500\,\mathrm{m/s}$ senkrecht nach oben fliegt. In $x$-Richtung bewegt es sich überhaupt nicht. Sein **Tempo** beträgt trotzdem $500\,\mathrm{m/s}$. Damit es fast stillsteht, müssen alle drei Geschwindigkeitskomponenten zugleich klein sein.

### Wie viele Geschwindigkeiten ergeben dasselbe Tempo?

Zeichne für jedes Teilchen einen Pfeil vom Ursprung zum Punkt $(v_x,v_y,v_z)$. Die Länge des Pfeils gibt das Tempo $v$ an. Alle Pfeile mit Längen zwischen $v$ und $v+\Delta v$ enden in einer dünnen Kugelschale.

Bei doppeltem Radius hat die Schale bei gleicher Dicke etwa das vierfache Volumen. Im selben Tempointervall ist also viermal so viel Platz für Pfeilspitzen. Zugleich sinkt die Dichte der Pfeilspitzen nach außen, weil die Bewegungsenergie $mv^2/2$ wächst.

![Die Maxwell-Boltzmann-Verteilung des Tempos für dasselbe Gas bei 300 und 1200 Kelvin. Die Maxima liegen bei rund 424 und 849 Metern pro Sekunde.](figures/speed-curves.de.svg)

Multiplizierst du beide Beiträge, erhältst du die **Maxwell-Boltzmann-Verteilung** der Geschwindigkeitsbeträge.

$$
p(v)=C\,\underbrace{\quad v^2\quad}_{\text{Geometrie}}\cdot
\underbrace{e^{-mv^2/(2k_BT)}}_{\text{Boltzmann-Faktor}}
$$

Die Konstante $C$ sorgt dafür, dass die gesamte Fläche unter der Kurve eins ist. Die Fläche in einem Band ist der Anteil der Teilchen mit einem Tempo in diesem Band.

### Was ändert sich beim Heizen?

Bei vierfacher Temperatur hat der Boltzmann-Faktor beim doppelten Tempo denselben Wert wie zuvor. Der Faktor $v^2$ vervierfacht sich dabei für jedes Tempo. Damit wandert auch das Maximum zum doppelten Tempo.

> Beim Heizen bleibt der Gipfel der **Gaußkurve** bei null. Die Kurve wird breiter. Der Gipfel der **Tempokurve** wandert nach rechts, weil große Geschwindigkeiten in allen drei Richtungen häufiger werden.

[*Zurück zur Gaußkurve*](#gauss)   [*Zurück zum Boltzmann-Faktor*](#boltzmann)
