# Teil II · Fachlesung B der Gesamtprüfung

Die unabhängige Erstlesung der beiden Sprachfassungen und aller 20 Kriterien der früheren Ausgabe ergab, dass ein vollständig leerer räumlicher Teil mit 18/20 bestanden hätte. Die ganze Untersuchung von $aP+bI$ sowie die vollständige Eckänderung der Determinantenfamilie hätten einzeln jeweils 17/20 erlaubt. Diese Originalrechnung wurde vor der Rasteränderung schriftlich festgehalten. Ich habe anschließend an der Überarbeitung des Bogens mitgewirkt. Eine zweite KI-Lesung hat sieben maßgebliche Grenzfälle der neuen Ausgabe unabhängig nachgerechnet. Es liegt keine menschliche Prüfungssitzung zugrunde.

Der Teil umfasst vier Kindangebote U7–U10, drei eigene Syntheseziele, einen Einstieg, ein Deck und diesen einen eigenen Abschluss. Das fachliche Urteil gilt für diesen Bogen. Seine eigene Prüfung verlangt Grundkenntnisse aus den Kindern, ihr Bestehen bestätigt nicht sämtliche Leistungen der acht Kinderprüfungen.

## Eigenrechnung in der aktuellen Ausgabe

1. Für einen beliebigen Eigenvektor eines Idempotenten impliziert P²v=Pv den Zusammenhang λ²=λ, auch ohne Symmetrie. Beide Möglichkeiten sind realisiert. Im Bildraum der konkreten orthogonalen Projektion bilden s₁,s₂ eine 1-Eigenbasis. In ihrem 0-Eigenraum lösen die Vektoren u+t+w=0, v+2t−w=0. Eine Basis ist (−1,−2,1,0),(−1,1,0,1). Die orthogonale direkte Summe hat Dimension vier, also trace P=2 und det P=0. Ein invertibles Idempotent wäre I. Auf diesen beiden Räumen skaliert aP+bI mit a+b und b. Invertierbar genau bei b(a+b)≠0; die beiden Kehrwerte liefern (a+b)⁻¹P+b⁻¹(I−P). Die komplementären Idempotenten haben Produkt 0 und summieren sich zu I. Orthogonalität ist bei reellen a,b genau Längenerhalt auf beiden orthogonalen Summanden, also |a+b|=|b|=1. Für a≠0 folgen genau (2,−1),(−2,1). 2P−I fixiert das Bild und negiert das Komplement, hier det=1, allgemein in R⁴ det=(−1)^(4−k), genau bei k=1,3 negativ.

2. Die Untermatrix zum Eintrag 4 ist T(n−1), die zum Eintrag 1 besitzt erste Spalte (3,0,…). Der zweite Kofaktor hat ein Minuszeichen. D₀=1,D₁=4,D₂=13 und Dₙ=4Dₙ₋₁−3Dₙ₋₂. Mit Zustandsvektor (Dₙ₊₁,Dₙ) hat A die Zeilen (4,−3),(1,0); eigene Moden (3,1),(1,1). (4,1)=3/2(3,1)−1/2(1,1), Dₙ=(3^(n+1)−1)/2; D₃=40, D₄=121; der Quotient strebt gegen 3. Bei Unterdiagonale c ist −3 durch −c zu ersetzen. Der allgemein gleiche Kofaktor zeigt den Grund. Für c<4 sind r,s=2±√(4−c) verschieden, r>|s|. Mit E₀=1,E₁=4 ergibt sich Eₙ=(r^(n+1)−s^(n+1))/(r−s); der führende Faktor r/(r−s)>0. Deshalb ist allein r=5, mithin s=−1 und c=−5 möglich. Bei c=−45 wächst der 9-Modus. Bei Eckänderung bleibt nach Entwicklung nach der letzten Zeile in beiden kleineren Minoren die geänderte Ecke (letzte Spalte des zweiten Minors mit dem Einzelwert 1). U₁=x,U₂=4x−3, dieselbe Rekursion. (x,1)=(x−1)/2(3,1)+(3−x)/2(1,1), also Uₙ=((x−1)3ⁿ+3−x)/2. Genau x=1 erzeugt die beschränkte konstante Folge 1; sonst wachsen die Beträge mit Quotient gegen 3. Zulässige unabhängige Wahl: (4x−3,x) als Start, vertauschte Zustandskoordinaten, beliebige Skalierung der Eigenvektoren, dieselbe Modenlösung aus den zwei Anfangsbedingungen.

3. B=b−a=(2,−1,6), Quadratnorm 41, Basislänge √5, parallele Scherung erhält die Fläche, senkrechte Höhe ergibt √205. GᵀG hat Zeilen (5,5),(5,46), Determinante 205. QᵀQ=I ergibt GᵀG=RᵀR und die Diagonale von R enthält die beiden Höhenlängen bis zum Vorzeichen. Für z ist das Flächenquadrat 5(5+z²), also z=±6. Die beiden Orthogonalitätsbedingungen für eine Normale liefern n=(−12,6,5). Dann n·c=5 und n·n=205. Der dritte GS-Rest ist C=(5/205)n=(−12,6,5)/41: er ist senkrecht zur Ebene und c−C liegt in ihr. Ebenso C=c−(6/41)B. |C|²=5/41, daher Volumen √205√(5/41)=5. Die Originalspalten haben det K=1−6=−5. Da Q orthogonal und R dreieckig ist, wird der Betrag zum Produkt der drei Beträge der Diagonale von R; QR mit negativen Vorzeichen ist ebenso gültig wie die Konvention positiver Diagonale.

## Welche Leistungen braucht ein Bestehen mit 17 von 20 Punkten?

Alle nicht genannten Kriterien erhalten in diesen Gegenproben die volle Punktzahl. Ein angegebener Teilpunkt setzt die inhaltlich bezeichnete Vorleistung voraus.

| Unvollständige Abgabe | Höchstens |
|---|---:|
| Keine tragfähige allgemeine Herleitung der Eigenwertbeschränkung oder kein begründeter Übergang zur Wirkung auf beide konkreten Räume; bis 0,25 bei `proj-eigen` | 16,75 |
| Klassifikation der Familie $aP+bI$, inverse Matrix, Orthogonalität und Reflexion alle leer | 16,75 |
| Eigenbasis, konkrete Multiplizitäten sowie allgemeiner Singularitätsbeweis leer, aber allgemeiner Idempotenznachweis und Wirkung auf beide Räume vollständig | 19,25 |
| Nur inverse Matrix und ihre Probe ausgelassen | 19 |
| Nur die Bestimmung aller orthogonalen Paare ausgelassen | 18,75 |
| Kein begründeter Zusammenhang der Kofaktoren der geänderten Familie mit ihren vom Eckeintrag bestimmten spektralen Koeffizienten; bis 0,25 beim zusammenführenden Kriterium | 16,75 |
| Die ganze Eckänderung ausgelassen | 15,75 |
| Nur der durch Wachstum gesuchte Parameter ausgelassen | 19,5 |
| Explizite Formel und Wachstumsprüfung für die Ausgangsfamilie leer, eigene Rechnung zur Eckfamilie vollständig | 19,25 |
| Beschränkter Fall und Wachstum der Eckfamilie leer, allgemeine Formel korrekt hergeleitet | 19,75 |
| Ganzer letzter 3D-Absatz einschließlich eigener Höhenrechnung und unabhängiger Kontrolle ausgelassen | 16 |
| Keine dritte orthogonale Komponente aus den Kanten, aber Höhe aus bekanntem Volumen, richtige Determinante sowie allgemeine QR-Erklärung; bis zu 0,25 und 0,5 bei den zwei Kriterien | 16,75 |
| Keine begründete QR-Verbindung bei beiden geometrischen Rechnungen, richtige Zahlen für die beiden Determinanten; bis 0,25 je Kriterium | 16,75 |
| Nur die Rechteck-Gram-Rechnung fehlt | 18,5 |
| Beide möglichen Höhenparameter $z$ fehlen | 19,75 |
| Nur die unabhängige Determinanten- und QR-Kontrolle im dreidimensionalen Fall fehlt | 17,75 |

Ein einzelner sichtbarer Rechenfehler, beispielsweise das falsche Vorzeichen beim Ablesen einer Komponente, kostet bei vorhandenem fachlichem Kern auf dem gesamten Bogen höchstens 0,5 Punkte. Der Prüfer rechnet danach mit dem eigenen Vektor bzw. Koeffizienten weiter. Der Umfang dieser Prüfung umfasst keine eigene allgemeine Aufgabe zur Potenz von $aP+bI$. Der rechnerisch mögliche Ausfall der Inversen oder einer der Parameterklassifikationen ist deshalb im individuellen Leistungsbericht zu berücksichtigen. Aus einem bestandenen Ergebnis allein folgt außerdem keine fehlerfreie doppelte QR-Kontrolle.

## Abgleich mit der verlinkten Originalprüfung

In der tatsächlich gestellten MIT-Klausur vom 7. April 2010 untersucht Aufgabe 1 eine Geradenprojektion in drei Dimensionen. Aufgabe 2 prüft kleinste Quadrate und die Projektion über $Q,R$. Aufgabe 3 verwendet die Familie mit Null auf der Diagonalen und sonst $-1$. Damit belegt die Originalprüfung den Wechsel zwischen Geometrie, Matrixrechnung und Eigenwerten. Die lokale Rechnung zur Eckrekursion, das dreidimensionale Restvolumen und dessen Punktegewicht sind eigene Kursaufgaben. In der Originallösung hat die zur Richtung $(2,1,3)$ senkrechte Ebene die Gleichung $2x+y+3z=0$; der Text lässt beim letzten Term die 3 aus. Bei abhängigen Spalten bleibt der projizierte Bildpunkt eindeutig, die Koeffizienten können mehrdeutig werden. Für einen festen Residualvektor $e$ ist dessen orthogonales Komplement im Allgemeinen größer als der Spaltenraum; orthogonal zu *jedem* möglichen Residuum ist genau der Spaltenraum. [MIT-Klausur, Aufgaben 1–3](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/892238e7e16a658abd5813bea8399170_MIT18_06S10_exam2_s10.pdf) · [MIT-Lösung mit Bewertung](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/d669bf89c103559d51427d0916c5db61_MIT18_06S10_exam2_s10_soln.pdf)

## Bindung an die bewerteten Ausgaben

Die aktuelle Ziel-ID ist `c3df8826-ed1e-536f-8acb-f8ec6edba79b`, der Aufgabenfingerprint `sha256:a91d4e323ae98c7dd46567bc897f397eb92e03d5ca78b37df05841621977601b`, der Rasterfingerprint `sha256:3308a4931f273549ee422921efaf6a8ccde8fed28f222be585b0ac5cfa01a034` und der Editionsfingerprint `sha256:502ac13baf136a79de9df9805cd6195dbfbb6ad0202bfa86f58c8261dd352e57`. Der Kontext der Einheit in `8a92e9354e8535f2fe6e9e3495ef63d32c62c009` ist `sha256:8b4bd5eb49c6516b5cd012b0f8b6b5231e41d50dc4b00bfe071cbc36c859e785`. Die frühere Ausgabe `sha256:9785ee93f882a4c6d76f1886bdd57a1677c152581f08b3915a4f7c78729d10d5` mit derselben Ziel-ID und derselben Schwelle bleibt in der Historienfixture. Die Fixture enthält damit 37 frühere Ausgaben für 31 Ziele.
