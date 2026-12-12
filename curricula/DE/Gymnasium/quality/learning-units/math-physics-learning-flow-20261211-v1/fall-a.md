# Fall A · Vom Wasserstand zur Wahl des Extremkriteriums

**Lokale Übung im Chat.** Die Aufgaben lassen sich ohne Anmeldung einzeln vorlegen. Sie schreiben keinen Lernstand und ersetzen keine Prüfung. Eine Erprobung mit Lernenden steht aus.

**Für weitere Durchläufe.** Die [Übungen am Lernort](../math-physics-learning-flow-20261212-pilot-exams-v1/chat.md) nutzen eine eigene Messreihe für A2 und andere Funktionen für A4. Die erste [Gesprächsprobe](https://github.com/enpasos/skillpilot/blob/75fe7e40dd7569714f05efdedf8710e0d8ee003e/curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261211-v1/fall-a.md) enthielt in der Tabelle zu A1 noch das Ergebnis von Teil 1. Diese Spalte ist hier entfernt.

Jeweils nur den Text einer Aufgabe zeigen. Im Projektstamm für `k` die gewünschte Nummer von `A1` bis `A6` einsetzen.

```sh
datei=curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261211-v1/fall-a.md
awk -v k=A1 '$1=="###" {zeigen=($2==k)} $1=="##" {zeigen=0} zeigen' "$datei"
```

A1 bis A3 gehören zum grafischen Einstieg. A4 und A5 folgen erst nach den Ableitungsregeln und der Untersuchung des Monotonieverhaltens, A6 nach der Einführung von Wendepunkten. **A4 überschneidet sich mit den Teilen D und E der Prüfung `65cfab82`.** In einem Kurs mit dieser Prüfung A4 nur zur Nachbesprechung verwenden. A5 als neue Aufgabe zurückhalten.

## Für Lernende

### A1 · Wie schnell steigt das Wasser gerade?

Die Skizze zeigt den Wasserstand $H$ in Zentimetern nach $t$ Minuten. Der Graph verläuft glatt. Die markierten Punkte liegen genau bei $(0\mid7)$, $(1\mid4)$, $(2\mid3)$, $P(3\mid4)$ und $(4\mid7)$.

```text
H in cm
7  ●                       ●
6  │ ╲                   ╱
5  │   ╲               ╱
4  │     ●           ● P
3  │       ╰───●───╯
   └─────┬─────┬─────┬─────┬── t in min
   0     1     2     3     4
```

1. Um wie viele Zentimeter pro Minute steigt der Wasserstand im Mittel von Minute 3 bis Minute 4? Zeige deine Rechnung und beschreibe die zugehörige Gerade.
2. Für Geraden durch $P$ und einen zweiten Punkt auf der Kurve wurden die folgenden Steigungen abgelesen. Schätze daraus die momentane Änderungsrate nach genau drei Minuten. Welche Gerade beschreibt sie? Begründe deinen Schätzwert mit den Messungen von beiden Seiten.
3. Was bedeutet die Zahl 4 in $P$? Wie unterscheidet sie sich von den beiden Raten?

| Zeitpunkt des zweiten Punkts in min | 2 | 2,5 | 2,9 | 3,1 | 3,5 |
| --- | --- | --- | --- | --- | --- |
| Steigung in cm/min | 1 | 1,5 | 1,9 | 2,1 | 2,5 |

### A2 · Ein zweiter Graph

An der Wasserstandskurve $H$ misst du nach einer Minute eine Tangentensteigung von $-2$ cm/min, nach zwei Minuten von $0$ cm/min und nach drei Minuten von etwa $2$ cm/min. Zeichne die drei zugehörigen Punkte im Koordinatensystem von $H'$ oder gib ihre Koordinaten an. Beschrifte die Achsen mit Größen und Einheiten. Wie würdest du für einen beliebigen weiteren Zeitpunkt den zugehörigen Punkt gewinnen? Lässt sich aus deinen drei Punkten allein der ganze Graph eindeutig zeichnen?

### A3 · Eine andere Messkurve

Ein Gerät zeichnet eine Höhe in Zentimetern über der Zeit in Minuten auf. Sein Modell verbindet $(0\mid5)$, $(1\mid2)$ und $(3\mid4)$ mit geraden Strecken. Hat die Höhe nach genau einer Minute eine momentane Änderungsrate? Begründe deine Antwort mit der Form des Graphen und den Werten. Skizziere eine andere Kurve, an der sich dasselbe Phänomen zeigt. Eine eindeutige Beschreibung der Zeichnung genügt.

### A4 · Zwei waagerechte Tangenten

Untersuche $p(x)=x^3$ und $q(x)=x^4$ an der Stelle $0$. Prüfe jeweils, was du aus den Werten der ersten und zweiten Ableitung an dieser Stelle schließen kannst. Entscheide mit einer begründeten Wahl des Verfahrens, ob ein Hochpunkt, ein Tiefpunkt oder keiner von beiden vorliegt. Gib gegebenenfalls seine Koordinaten an.

### A5 · Was verrät dieser neue Graph?

Die Skizze zeigt die **Ableitung** einer ganzrationalen Funktion $F$. Zwischen den markierten Stellen gibt es keine weitere Nullstelle. Links von $1$ und zwischen $1$ und $3$ liegt der Graph von $F'$ oberhalb der Achse, rechts von $3$ unterhalb.

```text
F′
 ↑            ╭──╮
 │╲         ╱     ╲
 │ ╲      ╱        ╲
 ├───╰─●─╯──────────●──→ x
       1            3╲
```

Die Tangente an den gezeigten Graphen hat bei $1$ die Steigung $0$ und bei $3$ die Steigung $-12$. Es gilt $F(1)=2$ und $F(3)=6$. Entscheide für beide Stellen, ob dort ein Extrempunkt von $F$ liegt. Gib seine Koordinaten an, falls es einen gibt. Erkläre an jeder Stelle, was die Tangentensteigung des gezeigten Graphen zur Entscheidung beiträgt.

### A6 · Wann wechselt die Krümmung?

Prüfe für $u(x)=x^3$, $v(x)=x^4$ und $w(x)=x^5$, ob bei $0$ ein Wendepunkt liegt. Was leistet das Kriterium mit der dritten Ableitung? Zeige an deinen Ergebnissen, welche Bedingung allein zu wenig ist und welche stärker ist als nötig.

## Nur für die Auswertung

**Durchführung.** Zum Einstieg kann der Coach eine Gerade durch $(0\mid1)$ und $(2\mid5)$ zeigen und erklären, wie man die Höhenänderung auf eine Minute bezieht. Bei einer Kurve markiert er einen festen und einen beweglichen Punkt. Die Verbindungsgerade kann sich beim Annähern von beiden Seiten derselben Richtung nähern. An A1 zeigt die Person selbst, was das für die Messung bedeutet. A2, A3 und A5 zunächst ohne fachliche Hinweise vorlegen.

Im echten Coach-Chat mit AutoPilot aus wählt die Person ein angebotenes Ziel. Mit AutoPilot an gilt die Wahl des Backends auf derselben Frontier. Das aktuelle Ziel und die geltende Prüfungsführung gehen vor. Vor A2 eine Pause erproben, beim Wiedereinstieg den aktuellen Kontext lesen und an die letzte eigene Aussage anknüpfen. Pro Durchlauf Kurs, angebotenes und begonnenes Ziel, letzte Antwort, Wiederaufnahme und benötigte Hilfe festhalten. Ein fehlender Einstieg im Chat ist ein Befund. Keine Freischaltung oder Bewertung aus dieser Datei ableiten.

**Maßstab.** Nur bei vollständigem fachlichem Kern als selbstständig gelöst festhalten. Richtige Zahlen ohne die geforderte Begründung bleiben offen. Nach einer inhaltlichen Hilfe die Leistung getrennt als „mit Hilfe“ vermerken. Die Rückfragen unten sind erst nach einem eigenen Versuch für die Übung gedacht. A3 und A5 dienen als neue Anwendungsfälle. Eine Erklärung nach Hinweis belegt noch keinen selbstständigen Transfer.

| Aufgabe | Fachlicher Kern der Lösung | Typischer Fehler | Mögliche Rückfrage |
| --- | --- | --- | --- |
| A1 | Die Sekante von $P$ zum Punkt bei $t=4$ liefert $(7-4)/(4-3)=3$ cm/min. Bei Annäherung an $P$ von links wachsen die Steigungen von 1 auf 1,9, von rechts sinken die Tabellenwerte von 2,5 auf 2,1. Das spricht für eine Tangentensteigung von etwa 2 cm/min bei $t=3$. Die endliche Tabelle beweist keinen exakten Wert. 4 cm ist die Höhe. | „Gerade jetzt steigt das Wasser um 4 cm/min.“ | „Wofür steht jede Zahl in deiner Rechnung?“ |
| A2 | Waagerecht steht die Zeit in min, senkrecht die Rate in cm/min. Die Punkte sind $(1\mid-2)$, $(2\mid0)$ und ungefähr $(3\mid2)$. Jedem Zeitpunkt mit eindeutiger Tangentensteigung wird genau diese Steigung zugeordnet. Durch drei Punkte passen verschiedene Graphen. | Die Wasserstände werden erneut eingetragen. | „Welche Information brauchst du für einen vierten Punkt?“ |
| A3 | Die Steigungen sind links $(2-5)/(1-0)=-3$ und rechts $(4-2)/(3-1)=1$ cm/min. Am Knick fehlt eine gemeinsame Steigung. Eine eigene passende Skizze hat dort zwei verschiedene einseitige Steigungen, etwa ein umgedrehtes V. | „Der tiefste Punkt hat immer die Steigung null.“ | „Wie stützt die Zeichnung deine Aussage?“ |
| A4 | $p'=3x^2$, $p''=6x$, $q'=4x^3$, $q''=12x^2$. Bei beiden verschwinden an der Stelle null beide Ableitungen. Das zweite Kriterium lässt die Entscheidung offen. $p'$ ist auf beiden Seiten positiv, also kein Extremum. $q'$ wechselt von negativ zu positiv, also Tiefpunkt $(0\mid0)$. | „In beiden Fällen ist auch die zweite Ableitung null, also gibt es keinen Extrempunkt.“ | „Welcher Schritt deiner Begründung unterscheidet die beiden Fälle?“ |
| A5 | Beide Stellen sind Nullstellen von $F'$. Bei $1$ ist $F''(1)=0$ ergebnisoffen. $F'$ ist beidseits positiv, $F$ steigt weiter. Bei $3$ hat $F'$ die Steigung $F''(3)=-12<0$ und wechselt von positiv zu negativ. $F$ steigt und fällt danach, also Hochpunkt $(3\mid6)$. | „Der Tiefpunkt des gezeichneten Graphen ist ein Tiefpunkt von $F$.“ | „Von welcher Funktion handelt jeder deiner Sätze?“ |
| A6 | Bei allen ist die zweite Ableitung bei null gleich null. $u''=6x$ wechselt das Vorzeichen, $u'''(0)=6$ bestätigt den Wendepunkt. $v''=12x^2$ wechselt es nicht. $w''=20x^3$ wechselt es trotz $w'''(0)=0$. Somit genügt $f''(0)=0$ allein nicht. Zusammen mit $f'''(0)\ne0$ reicht die Bedingung bei diesen Polynomen aus. Der letzte Teil ist für einen Wendepunkt nicht notwendig. | „Wenn die dritte Ableitung null ist, gibt es keinen Wendepunkt.“ | „Wie kannst du deine Regel an allen drei Beispielen überprüfen?“ |

## Welcher Schritt ist neu?

**Grafischer Einstieg (MA2.13).** Im Ausgangskatalog folgt auf die mittlere Rate `ae20183e` zuerst die tabellarische oder numerische Grenzwertbestimmung `b42bdfcc`. Sie steht direkt vor `2143e9e8`, `b1dcc191` und `7e613c02`. Für die Ableitungsfunktion `01acfcc8` waren sowohl die Deutung der Steigung im Punkt `b1dcc191` als auch die Rechenregeln `858113c5` nötig. [Die Änderung](math/README.md) lässt die Deutung als direkte Voraussetzung bestehen. A2 verwendet gegebene Steigungen. Keine Ableitungsregel wird zur Bildung der Punkte benötigt.

**Weiterer Vorschlag für die Erprobung.** Zuerst mit A1 von der mittleren Rate zur qualitativen Deutung `2143e9e8` und zur Steigung im Punkt gelangen. Danach A2 und die Prüfung auf lokale Differenzierbarkeit `7e613c02` in A3 getrennt erproben. A1 liefert schon die Sekantensteigungen. Wer sie deuten kann, hat damit noch keinen Grenzwert mit der $h$-Methode bestimmt. Diese Methode bleibt im Katalog vor den drei genannten Zielen. Die Änderung an `01acfcc8` verschiebt sie nicht. Das J10-Ziel `7156558c` bleibt eigenständig.

**Zwei Prüfungen eignen sich nicht für diesen Einstieg.** `bc53c4e9` verlangt in Teil 2 und 4 die Terme der Differenzenquotienten und deren Grenzwerte. Fehlt ein solcher Kern, bleiben höchstens 2 von 4 Punkten im Block, insgesamt höchstens 14 von nötigen 15. Die einzige direkte Voraussetzung `7156558c` erklärt den Übergang anschaulich. Für diese Prüfung muss die algebraische Vorbereitung separat geklärt werden. `296fdd9f` verlangt unter anderem `623cd47f` sowie `0264591c`, `f042385e`, `6aed5be9` und `7c0dee9b` aus MA2.14 und MA2.14b. Die Aufgabe verbindet Polynome, Monotonie und Tangentengleichung. Schon Teil 1 und 3 bringen zusammen die nötigen 10 von 20 Punkten. Ein Bestehen belegt weder die Beurteilung eines Knicks noch die Konstruktion von $H'$ aus Messwerten. Beide Prüfungen bleiben unverändert.

**Extrem- und Wendepunkte (MA2.16).** `350fc8b1` baut auf dem grafischen Zusammenhang von $f$ und $f'$ (`845440ce`) und den Rechenregeln für Polynome (`623cd47f`) auf. Danach folgen das Extremkriterium `d2b8f4e7` und die Krümmung `b3604df4`. Beides ist für `d5feba00` nötig. A4 und A5 prüfen die Verfahrenswahl, A6 die Grenzen des Wendekriteriums. Die weiterführende Analyse `d78946f9` bleibt bestehen. Polynomgleichungen, Parameter, Rekonstruktion, Transformation und der Vergleich mit trigonometrischen Funktionen (`e9c401b1`, `6947245e`, `8e1b0d9c`, `250daae6`, `2919b3f3`) werden hier nicht geprüft.

## Lernplätze in ausgewählten Grundkursen

Die Zuordnungen stammen aus `projectSourceViewUnits`. Sie beschreiben die lokale Projektion. Welches Ziel im Chat tatsächlich beginnt, ist beim Durchlauf zu beobachten.

| Sicht | Änderungsrate und Ableitungsfunktion | Extremkriterium |
| --- | --- | --- |
| `de-he-sekii-gk` | E.2 enthält die Grenzwertmethode. Der Abschnitt zur Ableitungsfunktion kann nach den Änderungsraten beginnen. Die Regeln bleiben für weitere Ziele erforderlich. | `d2b8f4e7` und seine Prüfung `65cfab82` sind in E.3 reguläre Ziele. |
| `de-by-gk`, `de-by-sekii-gk` | Die stufenübergreifende Sicht führt `7156558c` mit `bc53c4e9` in J10. In der reinen Oberstufensicht liegt das Paar in J13. Die fünf grafischen Ziele und die Grenzwertmethode liegen in beiden Sichten in J11. Daher für den Einstieg dort keinen Abschluss der J10-Aufgabe unterstellen. | Ziel und Prüfung sind in J11 regulär. |
| `de-be-sekii-gk` | Mittlere Rate und Grenzwertmethode liegen in E, die qualitative Deutung, die Deutung im Punkt, die lokale Differenzierbarkeit und die Ableitungsfunktion in Q1. | In Q1 ist `d2b8f4e7` eine Vorbereitung für `d5feba00`. Die als `prerequisiteOnly` geführte Prüfung `65cfab82` liegt außerhalb der Lernbasis. Der Coach kann erklären „Du brauchst dieses Kriterium, um später zu entscheiden, wann ein Extrempunkt sicher nachgewiesen ist.“ |
