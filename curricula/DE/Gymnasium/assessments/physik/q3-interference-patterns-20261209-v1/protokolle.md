# Beobachtungsprotokolle der Aufgabe und ihr Datenmodell

Stand: 9. Dezember 2026, dritte Fassung nach der unabhängigen Prüfung.

Diese Datei ist für Prüfer und für den Bauagenten. Lernende sehen sie nicht.
Sie zeigt, aus welchem Modell die Werte der fünf Protokolle und der Notiz der
zweiten Gruppe konstruiert sind. Jede Zahl dieser Datei stammt aus
`rechnung.py` im selben Ordner (nur Python-Standardbibliothek):

```
python3 rechnung.py
```

Das Skript gibt alle Werte der Protokolle, der Notiz in Material 2, der
Musterlösung und der Beispielpläne zu Teil E aus. Die Tabellen dieser Datei
sind aus seinen Funktionen erzeugt und nicht von Hand abgeschrieben. Die
Protokolle stehen wörtlich im Feld `examData.taskContent` von `aufgabe.json`.

Die Aufgabe verlangt keine der folgenden Formeln. Sie dienen nur der
Konstruktion der Daten.

## 1. Modell

| Größe | Wert |
| --- | --- |
| Wellenlänge des Lasers | $\lambda = 650\,\mathrm{nm}$ |
| Abstand von der Blende zum Schirm | $L = 3{,}00\,\mathrm m$ |
| Produkt | $\lambda L = 1{,}95\,\mathrm{mm^2}$ |
| Laserstrahl an der Blende | kollimiert (Gauß-Strahl mit der Taille an der Blende), Durchmesser $3{,}0\,\mathrm{mm}$ |
| Rayleigh-Länge dieses Strahls | $10{,}9\,\mathrm m$ |
| Durchmesser des Laserflecks am Schirm ohne Blende | $3{,}11\,\mathrm{mm}$, in der Aufgabe „etwa $3\,\mathrm{mm}$“ |
| Spaltbreite beider Doppelspalte | $0{,}02\,\mathrm{mm}$ |
| Gitter | 40 Spalte je Millimeter, Spaltabstand $0{,}025\,\mathrm{mm}$; Spaltbreite im Modell $0{,}010\,\mathrm{mm}$, in der Aufgabe ausdrücklich nicht angegeben |

Strahlbreite und Kollimation sind damit im Datenmodell festgelegt. Die Aufgabe
sagt den Lernenden: „Der Laserstrahl ist gebündelt und an der Blende etwa
$3\,\mathrm{mm}$ breit.“

Formeln der Konstruktion, in Kleinwinkelnäherung außer beim Gitter:

- Einzelspalt der Breite $b$: Minima bei $y = m\cdot\frac{\lambda L}{b}$ mit
  $m = \pm 1, \pm 2, \dots$; relative Helligkeit
  $\left(\frac{\sin x}{x}\right)^2$ mit $x = \frac{\pi b y}{\lambda L}$.
- Doppelspalt mit Spaltabstand $d$ und Spaltbreite $b$: relative Helligkeit
  $\left(\frac{\sin x}{x}\right)^2\cdot\cos^2\left(\frac{\pi d y}{\lambda L}\right)$.
  Die Orte der hellen Streifen sind die Maxima dieses Produkts. Sie sind
  numerisch bestimmt und nicht die Maxima des Interferenzfaktors allein.
- Gitter mit Spaltabstand $d$: $\sin\alpha = \frac{m\lambda}{d}$ und
  $y = L\tan\alpha$. Jede Ordnung ist ein Bild des Laserstrahls.

**Helligkeitsstufen.** Die Stufe folgt der relativen Helligkeit gegenüber der
hellsten Stelle desselben Musters: „hell“ ab $0{,}3$, „mittel“ von $0{,}03$ bis
unter $0{,}3$, „schwach“ darunter. Die Schwellen sind meine Festlegung für
eine Schätzung mit dem Auge.

**Ablesen.** Abgelesen wird auf die nächste Teilung: $0{,}5\,\mathrm{mm}$ auf
dem Millimeterpapier (E1 bis D2), $1\,\mathrm{mm}$ am Maßband (G). Nur wo der
Modellwert genau zwischen zwei Teilungen liegt, wird links vom Nullpunkt zum
kleineren und rechts zum größeren Betrag abgelesen. Das trifft allein die
Minima von E1 bei $\pm 9{,}75\,\mathrm{mm}$ und $\pm 29{,}25\,\mathrm{mm}$.
Alle anderen Werte sind auf beiden Seiten gleich gerundet. Die frühere Angabe
$-12{,}0$ und $+11{,}5$ bei D1 war ein Rundungsfehler und ist entfallen.

## 2. Einzelspalt

| Protokoll | $b$ | Minima im Modell in mm | Abgelesene Grenzen in mm | Breite des zentralen Maximums |
| --- | --- | --- | --- | --- |
| E1 | $0{,}20\,\mathrm{mm}$ | $\pm 9{,}75$, $\pm 19{,}50$, $\pm 29{,}25$, $\pm 39{,}00$ | $-39{,}0$; $-29{,}0$; $-19{,}5$; $-9{,}5$; $+10{,}0$; $+19{,}5$; $+29{,}5$; $+39{,}0$ | $19{,}5\,\mathrm{mm}$ |
| E2 | $0{,}10\,\mathrm{mm}$ | $\pm 19{,}50$, $\pm 39{,}00$ | $-39{,}0$; $-19{,}5$; $+19{,}5$; $+39{,}0$ | $39{,}0\,\mathrm{mm}$ |

Relative Helligkeit der Nebenmaxima im Modell: erstes $0{,}047$
(mittel), zweites $0{,}016$ (schwach), drittes $0{,}008$
(schwach), viertes $0{,}005$ (schwach, bei E1 jenseits von
$\pm 39\,\mathrm{mm}$ und nicht vermessen). Bei E2 liegt das zweite
Nebenmaximum außerhalb des Millimeterpapiers.

Kennwerte der Lösung: zentrales Maximum bei E1 $19{,}5\,\mathrm{mm}$, bei E2
$39{,}0\,\mathrm{mm}$; Nebenmaxima bei E1 aus ihren Grenzen
$9{,}5\,\mathrm{mm}$ bis $10{,}0\,\mathrm{mm}$, bei E2
$19{,}5\,\mathrm{mm}$; Abstand der dritten Minima bei E1
$58{,}5\,\mathrm{mm}$, das Dreifache der Breite des zentralen Maximums
(Beispielplan zu Teil E).

## 3. Doppelspalt

Beide Doppelspalte haben die Spaltbreite $b = 0{,}02\,\mathrm{mm}$.
Die erste Nullstelle ihrer Einhüllenden liegt bei
$\pm 97{,}5\,\mathrm{mm}$, weit außerhalb des
Millimeterpapiers. Alle Orte in Millimetern.

**D1, $d = 0{,}50\,\mathrm{mm}$**

| Ordnung | $m\cdot\frac{\lambda L}{d}$ | Maximum des Produkts | Verschiebung | abgelesen | relative Helligkeit | Stufe |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 0 | $0{,}000$ | $0{,}000$ | $0{,}000$ | $0$ | $1{,}000$ | hell |
| 1 | $3{,}900$ | $3{,}898$ | $-0{,}002$ | $\pm 4{,}0$ | $0{,}995$ | hell |
| 2 | $7{,}800$ | $7{,}796$ | $-0{,}004$ | $\pm 8{,}0$ | $0{,}979$ | hell |
| 3 | $11{,}700$ | $11{,}694$ | $-0{,}006$ | $\pm 11{,}5$ | $0{,}954$ | hell |
| 4 | $15{,}600$ | $15{,}592$ | $-0{,}008$ | $\pm 15{,}5$ | $0{,}919$ | hell |
| 5 | $19{,}500$ | $19{,}489$ | $-0{,}011$ | $\pm 19{,}5$ | $0{,}875$ | hell |
| 6 | $23{,}400$ | $23{,}387$ | $-0{,}013$ | $\pm 23{,}5$ | $0{,}824$ | hell |
| 7 | $27{,}300$ | $27{,}285$ | $-0{,}015$ | $\pm 27{,}5$ | $0{,}767$ | hell |
| 8 | $31{,}200$ | $31{,}182$ | $-0{,}018$ | $\pm 31{,}0$ | $0{,}706$ | hell |
| 9 | $35{,}100$ | $35{,}079$ | $-0{,}021$ | $\pm 35{,}0$ | $0{,}640$ | hell |
| 10 | $39{,}000$ | $38{,}977$ | $-0{,}023$ | $\pm 39{,}0$ | $0{,}573$ | hell |

**D2, $d = 0{,}25\,\mathrm{mm}$**

| Ordnung | $m\cdot\frac{\lambda L}{d}$ | Maximum des Produkts | Verschiebung | abgelesen | relative Helligkeit | Stufe |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 0 | $0{,}000$ | $0{,}000$ | $0{,}000$ | $0$ | $1{,}000$ | hell |
| 1 | $7{,}800$ | $7{,}783$ | $-0{,}017$ | $\pm 8{,}0$ | $0{,}979$ | hell |
| 2 | $15{,}600$ | $15{,}566$ | $-0{,}034$ | $\pm 15{,}5$ | $0{,}919$ | hell |
| 3 | $23{,}400$ | $23{,}348$ | $-0{,}052$ | $\pm 23{,}5$ | $0{,}825$ | hell |
| 4 | $31{,}200$ | $31{,}129$ | $-0{,}071$ | $\pm 31{,}0$ | $0{,}706$ | hell |
| 5 | $39{,}000$ | $38{,}907$ | $-0{,}093$ | $\pm 39{,}0$ | $0{,}574$ | hell |

Die größte Verschiebung eines Maximums gegenüber $m\cdot\frac{\lambda L}{d}$
beträgt $0{,}023\,\mathrm{mm}$ bei D1 und
$0{,}093\,\mathrm{mm}$ bei D2. Sie bleibt unter einem Fünftel der
Ablesegenauigkeit von $0{,}5\,\mathrm{mm}$ und ändert keinen Ablesewert.

Einzelne abgelesene Abstände: bei D1 $4{,}0$; $4{,}0$; $3{,}5$; $4{,}0$; $4{,}0$; $4{,}0$; $4{,}0$; $3{,}5$; $4{,}0$; $4{,}0$; bei D2
$8{,}0$; $7{,}5$; $8{,}0$; $7{,}5$; $8{,}0$. Die Aufgabe verlangt deshalb den Abstand über
mehrere Abstände.

Kennwerte der Lösung: D1 $\frac{78{,}0\,\mathrm{mm}}{20} = 3{,}9\,\mathrm{mm}$;
D2 $\frac{78{,}0\,\mathrm{mm}}{10} = 7{,}8\,\mathrm{mm}$.
Breite der hellen Streifen: die halbe Periode, also $1{,}95\,\mathrm{mm}$ bei
D1 und $3{,}9\,\mathrm{mm}$ bei D2; im Protokoll „etwa $2\,\mathrm{mm}$“ und
„etwa $4\,\mathrm{mm}$“.

Alle vermessenen Streifen haben die Stufe „hell“ (relative Helligkeit
mindestens $0{,}57$). Nach außen nimmt die
Helligkeit ab; das Protokoll sagt deshalb „Die äußeren sind etwas schwächer
als die mittleren“. Außerhalb des Papiers folgen weitere Streifen bis zur
Nullstelle der Einhüllenden; sie sind nicht vermessen.

**Was sich gegenüber der Fassung vor der Prüfung geändert hat.** Dort hatten
beide Doppelspalte die Spaltbreite $0{,}10\,\mathrm{mm}$, und die Orte waren
die Maxima des Interferenzfaktors allein. Die Prüfung hat gezeigt, dass die
Maxima des Produkts dann merklich nach innen rücken. `rechnung.py` bestätigt
ihre Zahlen (Ort des Interferenzfaktors $\to$ Maximum des Produkts, in mm):

- D1: $3{,}90 \to 3{,}85$; $7{,}80 \to 7{,}69$; $11{,}70 \to 11{,}50$; $15{,}60 \to 15{,}21$
- D2: $7{,}80 \to 7{,}37$; $15{,}60 \to 14{,}37$

Bei D2 lag die Verschiebung über der Ablesegenauigkeit. Mit der Spaltbreite
$0{,}02\,\mathrm{mm}$ ist sie unmerklich. Die Folge für die
Aufgabe: Es gibt keine Lücke bei $\pm 19{,}5\,\mathrm{mm}$ mehr, das
Millimeterpapier ist bis $\pm 39\,\mathrm{mm}$ mit Streifen gefüllt, D1 hat
21 und D2 hat 11 vermessene Streifen statt 9 und 5.

## 4. Gitter

Spaltabstand $d = 0{,}025\,\mathrm{mm}$ (40 Spalte je Millimeter). Der Strahl
von $3{,}0\,\mathrm{mm}$ Breite beleuchtet
$3{,}0\,\mathrm{mm}\cdot 40\,\mathrm{mm^{-1}} = 120$
Spalte.

| Ordnung | Ort im Modell | abgelesen in mm | relative Helligkeit | Stufe |
| ---: | ---: | --- | ---: | --- |
| 0 | $0{,}000\,\mathrm{mm}$ | $0$ | $1{,}000$ | hell |
| 1 | $78{,}026\,\mathrm{mm}$ | $\pm 78$ | $0{,}573$ | hell |
| 2 | $156{,}211\,\mathrm{mm}$ | $\pm 156$ | $0{,}055$ | mittel |
| 3 | $234{,}715\,\mathrm{mm}$ | außerhalb von $\pm 200\,\mathrm{mm}$, nicht im Protokoll | $0{,}024$ | schwach |

Die Helligkeitsstufen setzen die Modellspaltbreite
$0{,}010\,\mathrm{mm}$ voraus. Die Aufgabe nennt die Spaltbreite
des Gitters ausdrücklich nicht; von D2 zu G ändern sich deshalb mindestens
zwei bekannte Größen (Spaltabstand und Zahl der beleuchteten Spalte), und
eine dritte ist unbekannt.

**Breite der hellen Stellen.** Für die beleuchtete Breite
$a = 3{,}0\,\mathrm{mm}$ ist $\frac{a^2}{\lambda L} = 4{,}62$,
also größer als 1. Der Schirm steht nicht weit genug entfernt, dass sich die
schmalen Linien des Gitters ausbilden; jede Ordnung ist ein Bild des
kollimierten Strahls von etwa $3\,\mathrm{mm}$ Breite
($3{,}11\,\mathrm{mm}$ im Modell). Das Protokoll sagt deshalb
„scharf begrenzte helle Stellen von etwa $3\,\mathrm{mm}$ Breite“. Zum
Vergleich: Für die Einzelspalte ist dieselbe Zahl $0{,}021$ und $0{,}005$,
dort gilt das Modell aus Abschnitt 1.

Aus demselben Grund ist das Gitter kein Mehrfachspalt mit dem Spaltabstand
von D2: Dessen Maxima wären $3\,\mathrm{mm}$ breit bei $7{,}8\,\mathrm{mm}$
Abstand und damit kaum von D2 mit seinen $4\,\mathrm{mm}$ breiten Streifen zu
unterscheiden.

Kennwerte der Lösung: Abstand $\frac{312\,\mathrm{mm}}{4} = 78\,\mathrm{mm}$,
Breite $3\,\mathrm{mm}$, dunkle Bereiche etwa $75\,\mathrm{mm}$, Breite zu
Abstand etwa $1:26$.

## 5. Zusammenhänge, die in den Daten stecken

Die Aufgabe verlangt nur die mit „verlangt“ bezeichneten Zusammenhänge.

| Zusammenhang | Werte | In der Aufgabe |
| --- | --- | --- |
| halbe Spaltbreite, doppelte Breite | $19{,}5\,\mathrm{mm}$ und $39{,}0\,\mathrm{mm}$ | verlangt in C (a) |
| halber Spaltabstand, doppelter Abstand | $3{,}9\,\mathrm{mm}$ und $7{,}8\,\mathrm{mm}$ | verlangt in C (b) |
| ein Zehntel Spaltabstand, zehnfacher Abstand | $7{,}8\,\mathrm{mm}$ und $78\,\mathrm{mm}$ | verlangt in C (c) |
| gleiches Produkt aus Spaltabstand und Abstand der Maxima | $0{,}50\cdot 3{,}9 = 1{,}95$; $0{,}25\cdot 7{,}8 = 1{,}95$; $0{,}025\cdot 78 = 1{,}95$, je in $\mathrm{mm^2}$ | gleichwertiger Weg in C (c); Prüfmerkmal im Beispielplan zu E |
| gleiches Produkt aus Spaltbreite und Breite des zentralen Maximums | $0{,}20\cdot 19{,}5 = 3{,}9$; $0{,}10\cdot 39{,}0 = 3{,}9$, je in $\mathrm{mm^2}$ | Prüfmerkmal im Beispielplan zu E |
| doppelter Schirmabstand, doppelter Abstand | $2{,}6\,\mathrm{mm}$ bei $2{,}00\,\mathrm m$ und $5{,}2\,\mathrm{mm}$ bei $4{,}00\,\mathrm m$ | verlangt in D (a) |
| gleicher Quotient aus Abstand und Schirmabstand | $\frac{2{,}6}{2{,}00} = \frac{3{,}9}{3{,}00} = \frac{5{,}2}{4{,}00} = 1{,}3$, je in $\mathrm{mm}$ je $\mathrm m$ | verlangt in D (a) als Wert $3{,}9\,\mathrm{mm}$ bei $3{,}00\,\mathrm m$, mit der genannten Annahme der Proportionalität |
| Produkt gleich $\lambda L$ | $650\,\mathrm{nm}\cdot 3{,}00\,\mathrm m = 1{,}95\,\mathrm{mm^2}$ | nicht verlangt; die Aufgabe sagt, dass keine Rechnung mit der Wellenlänge verlangt ist |

## 6. Notiz der zweiten Gruppe (Material 2)

Die Gruppe verwendet im Modell denselben Doppelspalt wie in D1
($d = 0{,}50\,\mathrm{mm}$, $b = 0{,}02\,\mathrm{mm}$) und weiß
das nicht. Der Abstand ist wie in D1 über zehn Abstände zwischen den Maxima
5. Ordnung bestimmt, mit den Maxima des Produkts.

| Schirmabstand | Maximum 5. Ordnung im Modell | Abstand der Maxima im Modell | In der Notiz |
| --- | ---: | ---: | --- |
| $2{,}00\,\mathrm m$ | $\pm 12{,}993\,\mathrm{mm}$ | $2{,}599\,\mathrm{mm}$ | $2{,}6\,\mathrm{mm}$ |
| $3{,}00\,\mathrm m$ | $\pm 19{,}489\,\mathrm{mm}$ | $3{,}898\,\mathrm{mm}$ | nicht gemessen; von den Lernenden zu bestimmen: $3{,}9\,\mathrm{mm}$ |
| $4{,}00\,\mathrm m$ | $\pm 25{,}986\,\mathrm{mm}$ | $5{,}197\,\mathrm{mm}$ | $5{,}2\,\mathrm{mm}$ |

Die Werte der Notiz sind gegenüber der Fassung vor der Prüfung unverändert;
sie sind mit dem neuen Modell neu berechnet.

Die Notiz vergleicht den Wert bei $4{,}00\,\mathrm m$ mit D1 bei
$3{,}00\,\mathrm m$ und schließt auf einen kleineren Spaltabstand. Der Schluss
ist nicht belegt. Bekannt ist nur, dass sich der Schirmabstand unterscheidet;
der Spaltabstand der Gruppe ist unbekannt. In diesem konstruierten Fall ist
der Schluss auch falsch: Bei gleichem Schirmabstand stimmen die Werte
überein. Mit dem Wert bei $2{,}00\,\mathrm m$ ergäbe derselbe Schluss das
Gegenteil.

Der Wert bei $3{,}00\,\mathrm m$ folgt aus der Notiz nur mit einer Annahme:
dass der Abstand der Maxima proportional zum Schirmabstand wächst, auch
zwischen den beiden Messwerten. Die Notiz stützt das mit zwei Wertepaaren.
Die Aufgabe verlangt, diese Annahme zu nennen, und die Bewertung von D (a)
verlangt sie sichtbar.

## 7. Protokoll H (Beobachtung ohne Laser)

Protokoll H ist eine beschreibende Notiz ohne Messwerte. Sie hält fest, was
bei dieser Beobachtung zu erwarten ist:

- Spalt zwischen zwei Bleistiften vor dem Auge, Blick auf eine kleine Lampe:
  quer zum Spalt ein Lichtstreifen mit hellem, breitem Mittelfleck und
  schwächeren, schmaleren Flecken beiderseits, getrennt durch dunkle
  Unterbrechungen. Weil das Licht der Lampe weiß ist, haben die seitlichen
  Flecken farbige Ränder. Ein engerer Spalt zieht das Muster in die Länge und
  macht es lichtschwächer.
- Stoff eines Regenschirms: Die Fäden bilden ein Gitter in zwei Richtungen.
  Die Lampe erscheint als Raster getrennter Lichtpunkte, die äußeren farbig.

Die Zahl der sichtbaren seitlichen Flecken („je zwei“) hängt von Lampe und
Spalt ab. Die Bewertung verlangt deshalb keine Zahl, sondern die Gliederung,
die Wirkung des engeren Spalts und den Vergleich mit E1, E2 und G. Wer bei
der eigenen Beobachtung kein Muster erkennt, etwa weil der Spalt zu weit ist,
erfüllt die Kriterien mit einem dokumentierten Nullbefund: mit den
Beobachtungsbedingungen und einem begründeten Vergleich mit den Protokollen.

## 8. Beispielpläne der Musterlösung zu Teil E

Teil E hat keine vorgeschriebene Messreihe. Die Musterlösung nennt je einen
Beispielplan. Ihre Zahlen im Modell bei $3{,}00\,\mathrm m$ Schirmabstand:

| Spaltbreite | Breite des zentralen Maximums | Abstand der dritten Minima | Produkt aus Spaltbreite und Breite |
| ---: | ---: | ---: | ---: |
| $0{,}10\,\mathrm{mm}$ | $39{,}00\,\mathrm{mm}$ | $117{,}00\,\mathrm{mm}$ | $3{,}90\,\mathrm{mm^2}$ |
| $0{,}20\,\mathrm{mm}$ | $19{,}50\,\mathrm{mm}$ | $58{,}50\,\mathrm{mm}$ | $3{,}90\,\mathrm{mm^2}$ |
| $0{,}30\,\mathrm{mm}$ | $13{,}00\,\mathrm{mm}$ | $39{,}00\,\mathrm{mm}$ | $3{,}90\,\mathrm{mm^2}$ |
| $0{,}40\,\mathrm{mm}$ | $9{,}75\,\mathrm{mm}$ | $29{,}25\,\mathrm{mm}$ | $3{,}90\,\mathrm{mm^2}$ |

Alle vier zentralen Maxima passen auf das $80\,\mathrm{mm}$ breite
Millimeterpapier. Der Abstand der dritten Minima passt bei den drei breiteren
Spalten darauf; für sie schlägt der Beispielplan diese längere Strecke vor.

| Spaltabstand | Abstand benachbarter Maxima | Produkt aus Spaltabstand und Abstand |
| ---: | ---: | ---: |
| $0{,}20\,\mathrm{mm}$ | $9{,}75\,\mathrm{mm}$ | $1{,}95\,\mathrm{mm^2}$ |
| $0{,}25\,\mathrm{mm}$ | $7{,}80\,\mathrm{mm}$ | $1{,}95\,\mathrm{mm^2}$ |
| $0{,}50\,\mathrm{mm}$ | $3{,}90\,\mathrm{mm}$ | $1{,}95\,\mathrm{mm^2}$ |
| $1{,}00\,\mathrm{mm}$ | $1{,}95\,\mathrm{mm}$ | $1{,}95\,\mathrm{mm^2}$ |
