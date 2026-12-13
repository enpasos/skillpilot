# U4 · Zweite unabhängige fachliche Lesung

Am 13. Dezember 2026 hat Lesung B die fünf Verständnisziele in beiden Sprachfassungen bearbeitet. Zur Unterrichtseinheit gehören außerdem die Eröffnung, ein Kartendeck und zwei Abschlussaufgaben. Geprüft wurden die tatsächlichen Aufgaben, die erlaubten Teilpunkte und gleichwertige mathematische Wege. [Bilinguale Kursdatei](../../json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json) · [Geöffnete Bildausgaben](u4-visuals.md)

## Was die fünf Ziele verlangen

| Verständnisziel | Leistungsprobe | Welche Vorleistung gebraucht wird |
|---|---|---|
| Vektorräume `f3abbc29` | Für eine nichtleere Teilmenge eines bekannten reellen Vektorraums muss eine beliebige Kombination zweier ihrer Vektoren in der Menge bleiben. Das funktioniert in einer homogenen linearen Gleichung durch Einsetzen. Ein Gegenbeispiel zur Addition oder zur Skalierung widerlegt die Aussage. Für die leere Menge reicht die nur formal erfüllte Abschlusseigenschaft allein nicht aus. | U0-Linearkombinationen liefern Addition und skalare Multiplikation. Die übrigen Vektorraumaxiome werden hier vom bereits gegebenen umgebenden Raum geerbt. |
| Unterräume `5ea8daa5` | In R² gibt es den Nullunterraum {0}, Ursprungsgeraden und den ganzen Raum. In R³ kommen die Ursprungsebenen hinzu. Im Lehrbeispiel erfüllt jedes Vielfache von (1,−5,−3) beide Gleichungen. Umgekehrt folgt aus den Gleichungen z=−3x und y=−5x, womit die ganze Schnittgerade bestimmt ist. Die Summe (2,2,2) verlässt die Vereinigung. | Die Abschlusseigenschaft aus dem ersten Ziel erlaubt die allgemeine Schnittbegründung. Das U1-Zeilenbild liefert die Interpretation einer gemeinsamen Lösung als Schnitt der beiden Ebenen. Das konkrete Lösen führt der Lehrtext mit zwei Gleichungen vor. |
| Spaltenraum `cc4d650f` | Die Spalten (1,0,2) und (3,1,5) bilden eine Ebene. Ihr Punkt mit den Gewichten 2 und −1 ist (−1,−1,−1). Dagegen erzeugen (1,−3,2) und sein −2-Faches eine Gerade. Keine Anzahl von Spalten allein unterscheidet die Fälle. | Für die Klassifikation sind Gerade und Ebene aus dem Unterraumziel wichtig. Im U1-Spaltenbild stehen die Gewichte und der Zielvektor bereits fest. Die hier benötigten Komponenten von A·x ergeben sich unmittelbar aus der Spaltenkombination. Eine zuvor vollständig beherrschte Zeilen-Skalarproduktmethode ist keine eigenständige Voraussetzung dieser Handlung. |
| Lösbarkeit `4e5fa1fa` | Bei der Zielmatrix mit Spalten (1,0,2) und (3,1,5) gibt die zweite Komponente Gewicht 2 vor und bei erster Komponente 4 muss das andere Gewicht −2 sein. Damit ist die dritte Komponente zwingend 6. Sowohl die Lösung für (4,2,6) als auch der Ausschluss von (4,2,7) folgen daraus. | C(A) liefert die Menge der erreichbaren rechten Seiten. Die Unterscheidung zwischen konsistenten und widersprüchlichen Gleichungen aus U1 begründet insbesondere die negative Antwort. Für die positive Konstruktion kann man die Gewichte zuerst wählen. |
| Nullraum `34155562` | Sind (3,−1,4) und (1,3,−2) die Zeilen von A, so ergeben sie bei Eingabe (1,−1,−1) beide null. Um alle Lösungen zu erfassen, kombiniert man die Gleichungen und bekommt x₂=x₃, x₁=−x₃. Die Eingabegerade liegt in R³, die Bildvektoren liegen in R². | Der Spaltenraum liefert die Unterscheidung von Eingabegewichten und Ausgaberichtungen. Für alle Lösungen sind freie Variablen aus den U1-Lösungsfällen erforderlich. Der allgemeine Beweis benutzt die Linearität von M für zwei beliebige Nullraumvektoren und beliebige Skalare. |

Der Fachpfad benötigt aus U1 gewichtete Spalten, die Interpretation von Ebenen und in der zweiten Aufgabe die Behandlung freier Variablen. Beide Papiere lassen sich ohne Determinante, Dimensionssatz, Bezeichnung des Rangs oder Kreuzprodukt lösen. Später wird die Lösbarkeit im U5-Ziel zur vollständigen Lösung benötigt. Die Nullraumgerade bereitet freie Variablen und die Pivotstruktur in U5 vor.

Die sechs Karten beider Sprachen haben identische IDs und Ursprungsziele. Sie fragen nach Abschluss einer nichtleeren Teilmenge, Unterraumtypen, Schnitt und Vereinigung, Spaltenraum, Lösbarkeit und Nullraum. Bei der Nullraumkarte ist Rⁿ der Eingaberaum einer m×n-Matrix. Die entsprechenden Konstruktionen und Verallgemeinerungen müssen die Lernenden zusätzlich an Aufgaben zeigen. [Deutsche Karten](../../json/us_skillpilot_linear_algebra_u4_deck.de.json) · [Englische Karten](../../json/us_skillpilot_linear_algebra_u4_deck.en.json)


## Gegenrechnung der ergänzten Lehrbeispiele

Im Parameterbeispiel 2x−z=a, y=a(a+1) scheidet jedes a≠0 schon am Ursprung aus. Bei a=0 liefert jeder Parameter s genau (s,0,2s). In der Beispielebene x−y+2z=0 bewirkt die Richtung (1,1,0) eine ganz enthaltene Gerade. Das Vielfache t(0,1,0) liegt dagegen nur für t=0 in der Ebene. Für die neu zu konstruierende Ebene 2x−y+z=0 ist der Vektor (s,2s+t,t) die Summe von s(1,2,0) und t(0,1,1). Ihre Summenspalte (1,3,1) liefert keine weitere Richtung.

Im Lösbarkeitsziel ist für die beiden Lehrspalten b₃=2b₁−b₂ die richtige und vollständige Ausgabebedingung. In der Nullraumlektion ergeben 2x+3y=0 und ihre doppelte Gleichung genau die Gerade durch den Ursprung in Richtung (3,−2). Der neu gelehrte Rückschluss vom beliebigen Lösungsvektor x zum Kernvektor x−p und zurück rechtfertigt auch die ganze inhomogene Lösungsmenge in `translated-line`. Die Zieldaten und die fünf Unterrichtsbeispiele wurden in beiden Sprachfassungen abgeglichen.

Die abschließenden Präzisierungen wurden nochmals gegengerechnet. Bei jeder Matrix mit mindestens einer Spalte erhält man mit sämtlichen Gewichten null den Nullvektor im Spaltenraum. Für freie Gewichte illustriert die Matrix mit Zeilen (1,1),(2,2),(0,1) den Unterschied zwischen einer falschen Wahl und einer unerreichbaren rechten Seite. Für b=(1,2,1) lassen die ersten zwei Gleichungen alle Gewichte mit x+y=1 zu. Die Wahl (1,0) scheitert an der dritten Komponente, (0,1) erfüllt alle drei. Schließlich erfüllt der Ursprung die Gleichung 2x+3y=0 und ihre gesamte Lösungsmenge ist t(3,−2), wie es auch die präzisierte deutsche Bezeichnung aussagt.

Die ausgetauschte U1-Kante führt zum Spaltenbild (`8c747481`). Die Gleichungen beider Abschlüsse lassen sich direkt aus den Komponenten der gewichteten Spaltensumme gewinnen. Der beibehaltene U4-Vorgänger liefert die im Spaltenraumziel benutzte Klassifikation als Gerade, Ebene oder ganzer Raum. Die zwei ausdrücklich geprüften Aussagen über beliebige Unterräume sind über diese Kante weiterhin vor der ersten Abschlussaufgabe erreichbar.

## Eigene Lösungen der beiden Abschlüsse

**Unterräume und Spaltenraum.** Für f(x,y,z)=x+4y−2z ist f(αu+βv)=0 für alle u,v mit f(u)=f(v)=0. Die Null liegt in dieser Menge. In Teilaufgabe b ist dagegen (6,0,0) enthalten und das Nullfache verlässt die Menge. Bei xy=0 liegen (1,0,0) und (0,1,0) in der Menge, ihre Summe scheidet aus. Bei z≥0 liefert der negative Vektor zu (0,0,1) ein Gegenbeispiel. Die beiden Gleichungen mit Parameter k fordern beim Nullvektor gleichzeitig k=0 und k²−k=0. Nur k=0 funktioniert. Dann besteht die Menge aus allen Vielfachen von (−2,1,0).

Für beliebige reelle Unterräume S,T liegen der Nullvektor und jede Kombination von Vektoren aus S∩T in beiden Räumen und damit im Schnitt. Bei den gegebenen Ebenen setzt man z=x+2y in 3x−y+z=0 ein. Das liefert y=−4x und z=−7x, also die Gerade mit Richtung (1,−4,−7). Für die Vereinigung kann man u=(1,0,1) in P und v=(0,1,1) in Q wählen. u+v=(1,1,2) ergibt in den beiden linken Seiten 1 und 4. Die Gerade durch u liegt ganz in P, und die durch e₃ trifft P nur im Nullpunkt. Das allgemeine Vereinigungsargument folgt auch rückwärts durch Subtrahieren. Wäre u+v in P, wäre auch v dort. Analog kann u+v nicht in Q sein, wenn u außerhalb von Q liegt.

Für die Spaltenbeziehung erzwingt die zweite Komponente das erste Gewicht 1, die erste danach das zweite Gewicht 2. Die letzte Komponente muss folglich −1+2·2=3 sein. Die dritte Spalte trägt in diesem Fall keine neue Richtung bei. Die beiden ersten Spalten (3,1,−1) und (1,0,2) sind keine Vielfachen und spannen eine Ebene des R³ auf. Für B mit C(B)=P kann man die Spalten (1,0,1) und (0,1,2) wählen. Jedes (x,y,z) in P ist dann x(1,0,1)+y(0,1,2). Für die gewünschte Gerade in R² ist die Matrix mit Spalten (0,0) und (−2,−6) zulässig. Bereits eine von null verschiedene Spalte erzeugt diese ganze Gerade.

**Lösbarkeit und Nullraum.** Beide Spalten von A erfüllen b₁−b₂−b₃=0, also auch jede Kombination. Die Bedingung ist auch hinreichend. Zu den ersten beiden Komponenten passen die Gewichte (2b₁−b₂)/5 und (3b₂−b₁)/5. Dann ergibt die dritte 2(2b₁−b₂)/5−(3b₂−b₁)/5=b₁−b₂. Der Vektor e₁ verletzt die Bedingung. Die Wahl der Gewichte (1,−1) liefert (2,−1,3) im Spaltenraum. Für (4,t,3) verlangt die Ebenengleichung t=1. Addiert man 3x+y=4 und 2x−y=3, erhält man x=7/5 und anschließend y=−1/5. Die rechte Seite ist also 7/5·(3,1,2)−1/5·(1,2,−1). Wenn x₁ und x₂ zwei gegebene Systeme lösen, ist x₁−2x₂ eine Lösung für b₁−2b₂. Auch die Unterraumabgeschlossenheit von C(A) genügt. Die zusätzliche Spalte (2,−1,3) ist bereits eine Kombination. Selbst eine zusätzliche Nullspalte wäre zulässig.

Die Spalten von B erfüllen 2c₁−c₂−c₃=0. Daher ist (2,−1,−1) im Kern, wie die beiden Zeilenprodukte 4−1−3=0 und 2−3+1=0 zeigen. Für alle Lösungen kann man die zweite Gleichung zuerst verwenden. Aus x=−3y+z folgt in der ersten Gleichung −5y+5z=0. Also ist (x,y,z)=t(−2,1,1) für alle reellen t, eine Gerade im R³. C(B) liegt in R². Für jede Matrix M ist M0=0. Für beliebige v,w∈N(M) liefert M(αv+βw)=αMv+βMw=0 den allgemeinen Unterraumbeweis in einem Schritt.

Weitere Lösungen der inhomogenen Gleichung sind (2,−1,0) und (−2,1,2). Addiert man etwa (0,0,1) zur zweiten dieser Lösungen, erhält man (−2,1,3) mit Bild (6,−2). Alternativ reicht der fehlende Nullvektor zur Widerlegung eines Unterraums. Für (4,k,−2) fordert die erste Zeile 8+k−6=0 und die zweite 4+3k+2=0, beides ergibt k=−2. Eine mögliche 2×2-Matrix hat Zeilen (0,0) und (5,−2). Ihre Lösungen sind (x,y)=t(2,5). Die Nullmatrix würde jeden Vektor zulassen.

Bei der Gegenprüfung der ursprünglichen Rubrik schloss der direkte Ebenentest e₁ sofort aus. Das Raster erwartete dagegen zwingend zwei errechnete Gewichte. Der ursprüngliche Text von `nullspace-line` verlangte außerdem eine Division durch den Pivot 2. Die obige Vertauschung verwendet den ersten Pivot 1. Das aktuelle Raster lässt beide Lösungswege zu. Der Parameter t=1 kann unmittelbar aus 3=4−t ermittelt werden. Auch der direkte Äquivalenznachweis 5x−2y=0 genau für (x,y)=t(2,5) erhält bei der Matrixkonstruktion die entsprechenden Punkte. Der erste Abschluss fordert die Gewichte der parametrischen Spaltenrelation ausdrücklich. Die Alternative zur Skalarmultiplikation in (b) wird im Auftrag in beiden Sprachen genannt.

## Was die Gesamtpunktzahl bei Auslassungen trägt

Geprüft wurde die Obergrenze einer Abgabe, die außerhalb der benannten Auslassung alle zugänglichen Punkte erhält. Die Punkte in fachlich unabhängigen Kriterien bleiben erhalten. Ein klar erkennbarer isolierter Rechen- oder Vorzeichenfehler kostet höchstens einen halben Punkt und wird bei richtiger Weiterarbeit nicht erneut abgezogen.

| Konkrete Auslassung in der aktuellen Fassung | Höchstens | Bestehensgrenze und Schluss |
|---|---:|---|
| In der ersten Aufgabe wird an der homogenen Ebene (a) ausschließlich die Nichtleerheit festgestellt. | 11,75/15 | Unter 12. Von `space-proof` zählen nur 0,25 der 3,5 Punkte. Selbst zahlreiche richtige Gegenbeispiele an anderen Mengen tragen die positive Aussage nicht. |
| Ein beliebiger Abschluss wird an (a) bewiesen, der zweite ausgelassen. | 13/15 | Die 0,25 für Nichtleerheit und 1,25 für die eine allgemeine Eigenschaft sind erreichbar. Ein Bestehen gewährleistet somit keinen vollständigen Beweis beider Eigenschaften an dieser Ebene. |
| In der Unterraumgruppe fehlen allgemeiner Schnittbeweis, konkrete Schnittgerade und Unionsgegenbeispiel. | 11/15 | Unter 12. Bleiben ausschließlich der allgemeine Schnittbeweis und das Unionsgegenbeispiel aus, sind mit der richtigen Schnittgeraden noch 12/15 möglich. |
| Für C(B)=P werden zwei passende Spalten hingeschrieben. Warum ihr Bild die ganze Ebene ist, bleibt vollständig unbegründet. | 11,75/15 | Unter 12. Für das bloße Spaltenpaar gibt es 0,25 von 3,5. Mit zusätzlichem Beweis allein der Inklusion C(B)⊆P sind 12,75 möglich. |
| In der zweiten Aufgabe werden nur die korrekte Bildbedingung aufgeschrieben und eine unerreichbare Seite anhand dieser Bedingung gezeigt. Beide allgemeinen Beweisrichtungen fehlen. | 9,75/12 | Unter 10. Das zentrale Kriterium `solvable-every` liefert in diesem Fall höchstens 0,5 von 2,75 Punkten. Der Beweis allein der notwendigen Bedingung kann zum Bestehen beitragen. |
| In der Nullraumaufgabe enthält die Abgabe einen zulässigen Kernvektor und die richtigen Umgebungsräume. Jeglicher Nachweis, welche Vektoren die vollständige Lösungsmenge bilden, fehlt. | 9,75/12 | Unter 10. In `nullspace-line` sind 0,5 von 2,75 erreichbar. `nullspace-vector` und alle übrigen Kriterien sind bereits vollständig mitgezählt. |
| Am allgemeinen Unterraumbeweis wird nur M0=0 gezeigt. | 9,5/12 | Unter 10. Fehlt das gesamte Kriterium `nullspace-proof`, sind 9,25 möglich. M0=0 und ein Beweis ausschließlich des Additionsabschlusses können allerdings 10,5/12 ergeben. |
| Der Konstruktion einer 2×2-Matrix mit vorgegebenem Kern fehlt jede Bearbeitung. | 11,5/12 | Über 10. Die individuelle Konstruktion muss aus der tatsächlich bearbeiteten Aufgabe oder einem anderen Beleg hervorgehen. |

Die vorherige Ausgabe ließ beim vollständigen Weglassen von `nullspace-vector` und `nullspace-line` 10/12 zu. In der vorliegenden Fassung ergibt dieselbe Auslassung 8,75/12. Für ältere Abgaben gilt die frühere Fassung ihres Rasters.

## Eigene Lösungen der zehn neuen Aufgabenstellungen

Beide Sprachfassungen der Aufträge wurden zuerst ohne die Erwartungen gelesen. Die folgende Tabelle hält die daraus bestimmten Lösungen und selbst gewählten Zeugen fest.

| Fall | Eigene Lösung und Gegenprobe |
|---|---|
| `tilted-line` | Der Punkt (0,0,1−a) liegt für jedes a in der Menge. Sein Nullfaches scheidet für a≠1 aus. Für a=1 entsteht die Gerade aller (t,t,t) mit t∈R, also ein Unterraum. |
| `two-cones` | In D bleibt die Gleichheit der Beträge bei jedem reellen Skalar erhalten. Die Summe (1,1)+(1,−1)=(2,0) liegt außerhalb. In Q bleiben beide Komponenten beim Addieren nichtnegativ. Das negative Vielfache −(0,1) liegt außerhalb. |
| `pair-of-planes` | x=y und x+y+z=0 liefern genau t(1,1,−2). Für die Vereinigung ist (1,−1,0) ausschließlich in P und (1,1,0) ausschließlich in Q. Ihre Summe (2,0,0) erfüllt keine Gleichung. Zwei verschiedene Ursprungsgeraden in R² schneiden sich nur in 0, denn jeder gemeinsame Vektor ungleich 0 würde beide aufspannen. In R² lautet die vollständige Liste {0}, Ursprungsgeraden, ganzer Raum. In R³ kommt die Ursprungsebene als weiterer Typ hinzu. |
| `moving-line` | Bei s=2 liegt die ganze Gerade in P. Die Vereinigung ist P und der Schnitt ist die Gerade. Sonst erzwingt ts=2t für den Schnitt t=0. Das Gegenbeispiel (0,1,0)+(s,1,2)=(s,2,2) liegt weder in P noch auf der Geraden. Aus der dritten Komponente eines möglichen Vielfachen würde t=1 folgen, die zweite müsste dann 1 sein. |
| `third-direction` | Die ersten beiden Spalten u,v erzeugen genau (x,−x+2z,z). Die dritte Spalte w liegt genau bei k=−4 in dieser Ebene. Sonst ist w−2u+v=(0,k+4,0) eine von null verschiedene reine y-Richtung. Damit lässt sich bei vorgegebenen x und z auch jedes y erreichen, also gilt C(A)=R³. |
| `prescribed-columns` | Die ersten beiden Spalten müssen (1,0,3) und (−2,1,−7) sein. Ihre Summe (−1,1,−4) erfüllt alle Bedingungen an die dritte Spalte. Jedes (p,q,3p−q) erhält man mit den Gewichten p+2q und q der ersten beiden Spalten. Umgekehrt erfüllen alle Kombinationen die Ebenengleichung. |
| `rhs-family` | Die erste und dritte Komponente erzwingen Gewichte s und 3. Die zweite führt auf 2s−3=1, also s=2. Allgemein gilt 2b₂=4b₁−b₃ genau für die erreichbaren b. Erfüllt b diese Gleichung, sind b₁ und b₃/2 die gesuchten Gewichte. |
| `removed-generators` | Vor dem Streichen ist b=−u+2v, danach b=−3u+2w. Alle früheren rechten Seiten bleiben erreichbar, weil v=w−u ist. Nach dem zusätzlichen Entfernen von w bleibt nur die Gerade der Vielfachen von u, deren zweite Komponente immer null ist. Schon b selbst geht verloren. |
| `translated-line` | Aus x+y=2z und 2x−y=z folgt x=y=z. Damit besteht der Kern aus genau t(1,1,1). Jede Lösung der inhomogenen Gleichung unterscheidet sich von (1,0,0) um einen Kernvektor, und jede solche Summe löst sie. Die verschobene Gerade (1+t,t,t) enthält den Nullvektor nicht. Für jede reelle m×n-Matrix M ist der Kern nichtleer, denn M0=0. Für beliebige v,w∈N(M) und Skalare c,d gilt M(cv+dw)=cMv+dMw=0. Das zeigt, dass N(M) ein Unterraum von Rⁿ ist. |
| `kernel-changes` | Die Zeilen (1,−2,3) und (−2,4,−6) liefern genau die gegebene Ebene. Erhöht man den letzten Eintrag auf −5, ergibt die zweite Zeile plus das Doppelte der ersten z=0. Dazu muss x=2y sein. Der neue Kern ist genau die Gerade t(2,1,0). Der alte Kernvektor (−3,0,1) hat jetzt das Bild (0,1). |

Beim Abgleich der ersten Übertragung fehlten in den positiven Fällen sowohl die vollständige Liste der Unterraumtypen in R² und R³ als auch der allgemeine Unterraumbeweis für den Kern. Die beiden Ergänzungen in `pair-of-planes` und `translated-line` wurden anschließend anhand der erweiterten Aufgaben erneut gelöst und gegen die Erwartungen in beiden Sprachen geprüft. Alle zehn endgültigen Aufgaben und ihre erwarteten Lösungen stimmen fachlich überein. Das Nullfache in `tilted-line` und das im Erwartungstext genutzte Doppelte sind zwei zulässige Zeugen für jede ausgeschlossene Parameterwahl.

Dies ist eine unabhängige KI-Lesung. Eine beobachtete Bearbeitung durch Studierende und eine menschliche Bewertung liegen für die vorliegenden Aufgaben außerhalb dieses Nachweises.

## Bindung der Lesung

Die Katalogdigests verwenden kompaktes UTF-8-JSON mit sortierten Objektschlüsseln und unverändertem Unicode. Der Gesamteintrag enthält die zehn U4-Knoten in Katalogreihenfolge. Für jede Prüfung wurden die ursprünglichen `examData` in `dcc8af0a7e` und die aktuelle Ausgabe einschließlich der Texte und Raster beider Sprachen gelesen. Die Fingerprints binden den geprüften fachlichen Inhalt der fünf Profile. [Native Profile](u4.jsonl)

| Gegenstand | SHA-256 |
|---|---|
| 10 U4-Knoten, aktuelle Fassung | `c1f6e7ecd4be024ee8e853e099003363a8ed392cc2c17d6f1e1222f79559fadf` |
| `linear-algebra-u4-closing-task-subspaces` vor dieser Überarbeitung | `be0976c20c2d076b90811bfbe420e7733067d098027246d19d94ff251945cccd` |
| `linear-algebra-u4-closing-task-subspaces` aktuelle Fassung | `2c937a2b9a4456ab92de063ba373aa8f929ee2b42917a3491ab21713d144522b` |
| `linear-algebra-u4-closing-task-nullspace` vor dieser Überarbeitung | `fff915c0d254ba65a6b030a1d26e8e17584e05d2a3b0dff604f561f8dbfaa759` |
| `linear-algebra-u4-closing-task-nullspace` aktuelle Fassung | `50466fac7ab90d6d33943a76672cb0040b159e69047a79b1da01e57ed1666f14` |
| Kartendatei DE, Dateibytes | `7320d86f0299b5c926470ff7bd422d016bb8c0bbaaa68ba148130a5f5f1fa4c8` |
| Kartendatei EN, Dateibytes | `45354772b9b9fb73608bed6ba12c2909e609ac7713bb7e36e62033ab9b2ba92c` |

| Ziel-ID | profileFingerprint |
|---|---|
| `f3abbc29-3de1-530a-be7a-1c32c3c41c5d` | `sha256:a870d6ab156b1cacd1531a5be1dbc6c8f713162d5f75bb1c671371fa5f995de2` |
| `5ea8daa5-6479-510d-9c4d-ba48d7635f63` | `sha256:a8d0f45e7deabfd7145a83cd6543bdca5e3ba682471dcd7a6c803f0916b8d392` |
| `cc4d650f-120b-5e3e-836b-614bf900407a` | `sha256:f869099493917afebcfffc2dd42133d9f2e8805edc2c6687485f664f135fe259` |
| `4e5fa1fa-32ce-5e6d-bbb2-ba53260bb2e2` | `sha256:6ca37095a78cc5c391bd91a344a7a5bc434a4655516b0869189e2edb4914fbe5` |
| `34155562-0cfc-54e7-b6e4-29b65670497e` | `sha256:2fed00f875e0a6459a42e9878e019a7d9517fe9ed41906d8a005b587d74a341d` |
