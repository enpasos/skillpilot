# U7 · Zweite fachliche Lesung der beiden Abschlussprüfungen

KI-Fachlesung, 13. Dezember 2026. Die ursprüngliche Fassung wurde vor Kenntnis der anderen Lesung vollständig gerechnet. Leser B hat anschließend am neuen Aufgaben- und Rastertext mitgearbeitet. Für die Endfassung wurden beide Sprachfassungen, die neuen Zahlen, zulässige Gegenwege und die erreichbaren Teilpunktsummen erneut geprüft. Die Herausgebersicht auf diese Änderungen und die unabhängigen Transferfalllesungen sind separat ausgewiesen.

| Prüfung | Unveränderte Ziel-ID | Früherer Materialfingerprint | Aktueller Materialfingerprint |
| --- | --- | --- | --- |
| Orthogonale Vektoren und Unterräume | 43b12b49-e80c-5a2c-882f-1286eb030f36 | ed074be4869ceeaef8936a316289fc65a620e7d2f6c4007634da69e1e72fc929 | e92914fdfcd4b315bab53f8a6fd9d98db86f06b81b6b5c43827177265d368b41 |
| Gram-Matrix und Projektionen | 7386c2fa-1430-5f11-acf1-bcdf8f334f97 | bcad657775428178d84f77d467f6da2ce9e7199eacaf14ef45c4346ae0129507 | 1ab9cee6a7079afe181f458a40fb7bef07854d46e39562e21d34703b1844fdcb |

Beide Ausgaben verlangen je 17 von 20 Punkten. Die Beträge gelten für das jeweilige Papier, auch wenn ein Lernender nur dieses eine bearbeitet. Die ältere Ausgabe bewertete alle 20 Kriterien mit je einem Punkt. Beispielsweise konnte man dort ohne numerische Projektion auf den konkreten Spaltenraum, ohne zugehörigen Fehler und ohne verschobene Projektion 17 Punkte erzielen. Die alten bestandenen Versuche bleiben als Ergebnisse ihrer damaligen Aufgabe und ihres damaligen Rasters lesbar.

## Orthogonale Vektoren und Unterräume

1. Der Orthogonalitätstest liefert $2k+1=0$, also $k=-1/2$. Für die beiden Vektoren und ihre Summe gelten die Längenquadrate 18, 27 und 45. Die verlangte Längendifferenz ergibt $2u^Tw=-4$. Der Einheitsvektor ist $u/\sqrt{18}$. Wer zu allen Vektoren orthogonal ist, hat selbst Norm null.
2. Die Tabelle $(s_i^Tt_j)$ besteht aus den Zeilen $(0,c+1)$ und $(0,0)$. Bei $c=-1$ verschwinden alle vier Produkte. Bilinearität erklärt den Übergang zu allen Kombinationen beider Räume, einschließlich $3t_1-2t_2$. Das Komplement der Ebene $S$ hat Dimension zwei. Der gemeinsame Vektor $s_1-2s_2=(1,-1,2,0)$ von $S,W$ hat Normquadrat 6. Die Geraden durch $(1,2)$ und $(2,1)$ treffen sich allein in null, ihre Richtungen haben Skalarprodukt 4.
3. $2r_1-r_3=(0,1,2,1)$ liefert mit $x_1$ das Skalarprodukt null. Die Zusatzzeile $p$ annihiliert beide Kernbasisvektoren, $q^Tx_2=-2$ schließt den zweiten aus. Der linke Kernvektor liefert $y^T(0,2,1)=-3$ und widerlegt die Lösbarkeit. Für eine beliebige Matrix erklärt $(M^Tu)^Tx=u^TMx=0$ die Orthogonalität des ganzen Zeilenraums zum Kern. Dieselbe Identität an der transponierten Matrix liefert $y^TMz=(M^Ty)^Tz=0$. Der gemeinsame Beweis reicht für beide Beziehungen. Bei $B$ liegen die Paare im Eingaberaum $\mathbb R^4$ bzw. im Ausgaberaum $\mathbb R^3$.
4. Zum **neuen** Vektor $(2,3,-1,4)$ passen etwa $(-3,2,0,0),(1,0,2,0),(-2,0,0,1)$. Alle drei Skalarprodukte verschwinden, die letzten drei Koordinaten beweisen Unabhängigkeit. Als Kern einer nichtverschwindenden Zeile ist das Komplement dreidimensional. Beliebige invertierbare Basiswechsel bleiben gültig. Die ersten beiden Richtungen erzeugen eine echte orthogonale Ebene. Jeder orthogonale Dreiraum liegt im Komplement und füllt es aus. Das Doppelkomplement enthält $V$ und hat Dimension eins. Die Zerlegung $z=\lambda v+(z-\lambda v)$ mit $\lambda=v^Tz/(v^Tv)$ liefert eine direkte Existenzprobe. Der Schnitt ist null und liefert die Eindeutigkeit. Die beiden Zeilenraumtests am Ende ergeben $c-2=0$ und $4-2c=0$, also $c=2$.

| Leistung, die in der Probe fehlt | Höchstens erreichbar, wenn der übrige Bogen vollständig ist |
| --- | ---: |
| Sämtliche Leistungen an den konkreten Orthogonalitäts- und Längendaten im ersten Block | 16,75 |
| Kein einziges Erzeugerpaar geprüft, selbst bei richtiger allgemeiner Regel | 16,75 |
| Ganze Zeilenraumbeziehung unbegründet, mit konkreter Probe und benannten Paaren | 16,75 |
| Ganze Spaltenraumbeziehung unbegründet, mit konkreter Beziehung und benannten Paaren | 16,75 |
| Angaben zur Gleichung bzw. konkrete Richtungen, aber keine als vollständig begründete Komplementbasis | 16,75 |
| Eigene echte orthogonale Ebene, Doppelkomplementnachweis und eindeutige Zerlegung separat ausgelassen | 18,75 |

Ein kleiner Vorzeichenfehler in einer konsistent durchgeführten Rechnung ist ein anderer Fall als ein fehlender Nachweis. Die entscheidenden Grenzen verwenden die ausdrücklich zulässigen Teilpunkte. Die Generatorprobe erzwingt tatsächliche Arbeit an den Daten. Aus dem Bestehen allein lässt sich kein fehlerfreies Ergebnis für jedes einzelne der vier Skalarprodukte ableiten.

## Gram-Matrix und Projektionen

1. Nur für $t=3$ ist die zweite Spalte das Dreifache der ersten. Die Gram-Matrix ist dann $11\begin{pmatrix}1&3\\3&9\end{pmatrix}$; $(3,-1)$ liegt in ihrem Kern. Die Identität $x^TA^TAx=\|Ax\|^2$ liefert die Kern- und damit Ranggleichheit: Rang eins bei $t=3$, sonst Rang zwei. Für $t=0$ ist $AA^T$ eine singuläre $3\times3$-Matrix von Rang zwei. Bei $M$ mit vier unabhängigen Spalten ist $M^TM$ eine invertierbare $4\times4$-Matrix.
2. Zum **neuen** $b=(3,1,1,2)$ gilt $a^Tb=15$, $a^Ta=21$ und $\hat x=5/7$. Es folgen $p=(20,-5,0,10)/7$, $e=(1,12,7,4)/7$ und $a^Te=(4-12+8)/7=0$. Als zweite Matrixspalte erhält man $-a/21$, sodass das eindimensionale Bild wirklich von null verschieden ist. Die Nullprojektion verlangt $c=1/4$. Idempotenz folgt, weil jede Projektion bereits auf der Geraden liegt und dort festgehalten wird; Skalierung von $a$ um −3 ändert die Gerade und ihren Projektor nicht.
3. Die Gram-Matrix hat Zeilen $(6,3)$ und $(3,3)$; die rechte Seite ist $(12,9)$. Die gemeinsame Lösung $(1,2)$ gibt $p=(1,4,2,3)$ und $e=(1,0,1,-1)$. Die konkreten Prüfungen sind $1+0+0-1=0$ und $0+0+1-1=0$. Äquivalent dürfen beide Komponenten von $A^Tb-(A^TA)\hat x$ numerisch geprüft und auf den Fehler bezogen werden. Bei der Nullprojektion ist $c=1$ und die Lösung $(0,0)$. Für die verschobene rechte Seite wachsen die Gewichte um $(5,0)$ und die Projektion wird $(6,14,2,8)$.
4. Für den gewichtsweisen Weg ist $G=A^TA=\begin{pmatrix}5&2\\2&5\end{pmatrix}$. Die unabhängigen Spalten begründen seine Invertierbarkeit. Aus $G\hat x=A^Tb$ folgt durch Einsetzen in $A\hat x$ der Projektor. Die Zeilen von $21P$ sind $(20,2,-4),(2,17,8),(-4,8,5)$. Ein unabhängiger Weg nimmt $n=(1,-2,4)$, prüft beide Spaltenskalarprodukte und die linke Nullität eins. Für jedes $b$ folgt aus $n^T(b-\alpha n)=0$ das Gewicht $\alpha=n^Tb/21$. Also gilt $P=I-nn^T/21$. Die Eindeutigkeit der orthogonalen Zerlegung begründet dieselbe Matrix. Für $v$ aus dem Bild gilt $n^Tv=0$; für $v=kn$ wird der gesamte Vektor abgezogen. $I-P$ projiziert auf den linken Kern, seine erste Spalte liefert dessen Basisrichtung. Der Fixpunkt verlangt $c-6+4=0$, also $c=2$, und $(d,-6,12)=3n$ verlangt $d=3$. Das Raster erlaubt spaltenweises Lösen für die Einheitsvektoren und diese geometrische Rechnung ohne Ausrechnen einer Inversen. Das bloße Angeben der fertigen Formel bleibt separat begrenzt.

| Leistung, die in der Probe fehlt | Höchstens erreichbar |
| --- | ---: |
| Sämtliche Gram-Rang- und Invertierbarkeitsleistungen | 16,50 |
| Nur eine symbolische Regel, keine konkrete Projektion und Fehlerzerlegung an der Geraden | 16,75 |
| Nur eine symbolische Regel, keine konkrete Projektion und Fehlerzerlegung am Spaltenraum | 16,75 |
| Alle Werte beider Zerlegungen richtig, aber gar keine konkrete Orthogonalitätsprobe an beiden Residuen | 16,50 |
| Fertige Projektorformel ohne Herleitung der Abbildung für beliebige Eingabe | 16,75 |
| Allein die numerische Senkrechtprobe bei der Geraden ausgelassen | 18,50 |
| Allein die beiden numerischen Spaltenrestproben ausgelassen | 18,00 |
| Allein die allgemeine Begründung zur Fehlerorthogonalität im dritten Block ausgelassen | 19,25 |
| Allgemeine Formel hergeleitet, aber alle vier anschließenden Matrixanwendungen ausgelassen | 18,25 |

Damit verlangt das Bestehen mindestens eine substanzielle konkrete Fehlerprüfung. Jede einzelne Fehlerprobe oder jede einzelne Zusatzanwendung kann im Gesamtergebnis kompensiert werden. Gleichwertige Berechnungen und ein nur einmal abgezogener Folgefehler gehören zur Aussagegrenze. Als unabhängige Gegenrechnung liefern die Spalten $(1,1,0)$ und $(0,1,1)$ für $b=(1,0,1)$ die Gewichte $(1/3,1/3)$. Die Summe zweier Einzelprojektionen hätte dagegen Restskalarprodukt $-1/2$ mit jeder Spalte. Der gemeinsame Gram-Weg ergibt zweimal null.

Die fachlichen Auslassungsproben verwenden die derzeitigen Kriterien-IDs und Punktwerte. Zwei getrennte technische H2-Läufe erreichten je 36 Abschlüsse und 117 verifizierte Karten. Bei den beiden neuen U7-Prüfungen blieben die Erstversuche mit 16,75 bzw. 16,5 unter der Schwelle. Die 23 Tests zu Material- und Erwerbshistorie bestanden einschließlich der 25 historischen Prüfungseditionen auf 22 Ziel-IDs. Diese technischen Prüfungen enthalten keinen Beleg über Lernerfolg bei Menschen.
