# U13 · Fachlesung B

Ich habe die DE/EN-Fassung von beiden angebotenen Prüfungen aus `bab63b11e0` unabhängig durchgerechnet und vor den Änderungen alle 30 Kriterien auf auslassbare Leistungen geprüft. Danach wirkte ich an der neuen Ausgabe mit. Diese KI-Lesung bindet an den Katalog `25e58313c4ef62c8b9ceca1f5bf87ee0fba58520`. Beide Abschlussaufgaben haben weiterhin 15 Punkte, bestanden mit 12.

## Ähnlichkeit und Jordan

Das charakteristische Polynom von P hat die Wurzeln 6 und 5. Für 6 nehme ich (2,−5), für 5 (1,−2). Eine selbst bestimmte Lösung von PM=MR ist M mit Spalten (2,−5),(0,−5). Die erste wird versechsfacht, die zweite erfüllt (P−5I)(0,−5)=5(2,−5). Beide Produkte haben die Zeilen (12,10),(−30,−50), und det M=−10. W hat det=1; seine inverse Wirkung auf die zwei Richtungen gibt (3,1) und (2,1) zu 6,5. T₁ hat det 28 statt 30; T₂ hat Spur 11 und det 30, daher dieselben beiden verschiedenen reellen Wurzeln und eine gleich geordnete Diagonalform. C_c hat ständig Spur 11, für Determinante 30 gilt c(11−c)+6=30, genau c=3,8. Dann sind die verschiedenen Wurzeln hinreichend.

Von K₁−5I sind die zwei von null verschiedenen Zeilen proportional zu (3,4,6); bei K₂−5I liegen die beiden Zeilen auf (2,2,5). Bei K₃−5I sind (−1,1,0),(0,0,1) unabhängig und die dritte Zeile die zweite minus die erste. Bei dreifacher algebraischer Vielfachheit liefern die geometrischen Vielfachheiten 2,2,1 die Typen (2,1),(2,1),(3). Genau K₁ und K₂ sind ähnlich. Die Zeilen von Lₜ−6I liegen für t=0 auf der dritten Koordinatenachse, für t≠0 steigt der Rang auf zwei. Daher bei t=0 diagonal, sonst J₂(6) und (1). Für G hat N=G+3I die Zeilen (5,−1),(25,−5), N²=0. Wähle z=(0,1), v=Nz=(−1,−5). Mit M_G=[v z] ist det M_G=−1; die beiden Produkte G M_G und M_G J₂(−3) haben die Zeilen (3,−1),(15,−8). Ein eigenes völlig besetztes Beispiel für J₂(7) ist (8,−1;1,6). Der von 7I abgezogene Anteil (1,−1;1,−1) ist nicht null und quadriert sich zu null.

Der mathematische Grund für die Freiheit der Kettenbasis ist $N^2=0$. Zu jedem gewählten $z$ mit $Nz=v\ne0$ gehören die zwei unabhängigen Spalten $v,z$: wären sie abhängig, läge $z$ im Kern. Bei festem $v$ darf zu $z$ jedes Element des Kerns addiert werden. Auch die Hinausrichtung einer Basiswechselmatrix darf vertauscht werden, wenn die zugehörige Produktgleichung in die richtige Richtung geprüft wird.

| Zulässige unvollständige Abgabe, übrige Leistungen vollständig | Höchstens |
|---|---:|
| Keine konkrete begründete invertierbare P/R-Verbindung und kein auf die eigene Matrix bezogener Nachweis; für Ansatz und Prüfung je höchstens 0,25 | 11,75 |
| Die ganze P/R-Konstruktion und ihre Prüfung fehlen | 11,25 |
| Keine Übertragung mit W, keine Bedingung für die Familie mit Parameter c | 13,75 |
| Beide separaten T-Vergleiche fehlen | 14 |
| Keine der konkreten Rang- oder Ketteninformationen ist begründet mit den K-Blockgrößen verknüpft; höchstens 0,25 für bloße Teildaten | 11,75 |
| Sämtliche K-Formen und ihr Ähnlichkeitsvergleich fehlen | 11,25 |
| Keine nutzbare konkrete G-Kette mit geprüfter Matrixwirkung; je höchstens 0,25 für den isolierten Ansatz und die Prüfung | 11,75 |
| Ganzer G-Fall einschließlich Jordanform und Basiswechsel fehlt | 11,25 |
| Beide t-Fälle und das eigene vollständig besetzte J₂(7)-Beispiel fehlen | 13,5 |
| Nur das selbst erfundene J₂(7)-Beispiel fehlt | 14 |

Eine richtige Teilklassifikation bei den drei K-Matrizen verdient mehr als bloß aufgezählte Blockgrößen. Eine bestandene Prüfung weist daher nicht zwingend jede der drei Formen getrennt nach. Im früheren Raster konnte man die gesamte G-Konstruktion und selbst das gesonderte J₂(7)-Beispiel zugleich auslassen und genau 12/15 erhalten.

## Singulärwertzerlegungen

AᵀA=(40,18;18,117). Die orthogonalen Eigenrichtungen (2,9),(9,−2) gehören zu 121,36. Nach Normierung mit √85 sind die Ausgabespalten (−7,−6),(6,−7) über √85. A=U diag(11,6)Vᵀ, beispielsweise A(9,−2)=6(6,−7). Der Determinantenbetrag 66 ist wegen der orthogonalen Faktoren das Produkt. Die zwei normierten Basisrichtungen und ihre Gegenteile ergeben die beiden Extrema, die Bildellipse hat ihre Halbachsen 11,6 entlang der linken Richtungen. Bei S sind 20,−9 die Eigenwerte zu (2,5),(5,−2). Die rechte Richtung des negativen Eigenwerts wird links negiert. Für das verlangte G dürfen die erste und zweite Spalte beispielsweise (−24,10)/13 und (25,60)/13 sein: orthogonal mit Längen 2 und 5, GᵀG=diag(4,25).

R=(1,−5)(6,10,15)ᵀ in Spalten-/Zeilenschreibweise. Der positive Modus hat σ=19√26, u₁=(1,−5)/√26, v₁=(6,10,15)/19. Ein alternativer orthonormaler Abschluss ist u₂=(5,1)/√26, v₂=(5,−3,0)/√34 und v₃=(45,75,−68)/(19√34). Ihr Skalarprodukt sowie diejenigen mit v₁ verschwinden. Daher Rv₂=0. U ist 2×2, Σ 2×3, V 3×3 und Rᵀ=VΣᵀUᵀ. Row(R)=span(v₁), N(R)=span(v₂,v₃), C(R)=span(u₁), N(Rᵀ)=span(u₂). Reduziert ist R=σu₁v₁ᵀ. Für eine unabhängige Rückwärtslösung wähle u₁=(0,4,−3)/5, u₂=(−75,24,32)/85, u₃=(8,9,12)/17 und rechts v₁=e₂, v₂=−e₁. Die beiden positiven Zweige geben C=[−3u₂,6u₁], deren Spaltenlängen 3 und 6 und Skalarprodukt null sind. Ihre Produkte mit (8,9,12) sind null. Rang zwei macht die ganze linke Nullraumgerade eindeutig. Die dritte U-Spalte wirkt mit Gewicht null; die einzigen orthonormalen Möglichkeiten sind ±u₃.

Die vollständig ausgeschriebenen zwei numerischen äußeren Produkte sind bereits eine konkrete Matrixkonstruktion. Die gekürzten Faktoren verwenden zwei Spalten von U und beide von V. Ihre beiden Äste können gleichzeitig Vorzeichen wechseln; im Nullraum dürfen unabhängige Vorzeichen und eine beliebige orthonormale Basis gewählt werden. Eine normalisierte übereinstimmende Richtung von positiver Singulärzahl auf beiden Seiten ist nur dann zulässig, wenn die Wirkung $Av_i=\sigma_i u_i$ tatsächlich stimmt.

| Zulässige unvollständige Abgabe, übrige Leistungen vollständig | Höchstens |
|---|---:|
| Nur allgemeiner Ausdruck oder Einzelwerte für A, keine konkrete und begründete Kopplung beider Richtungen mit den positiven Streckungen | 11,75 |
| Positive Werte und Richtungen, linksseitige Herleitung und gekoppelte A-Zerlegung fehlen vollständig | 10,5 |
| Sonderbeispiel der symmetrischen Matrix und eigene ebene Kalibrierung fehlen | 14 |
| Determinantenbegründung, Extremrichtungen und Ellipse fehlen | 14,25 |
| Keine vollständige numerische R-Zerlegung mit positivem Anteil und konkreten orthonormalen Ergänzungen in beiden Nullräumen | 11,75 |
| Positiver Anteil, beide Ergänzungen und volle R-Zerlegung fehlen vollständig | 10,75 |
| Nur allgemeiner Konstruktionsansatz, ohne konkretes begründetes C mit beiden Streckungen und der gesamten Nullgeraden | 11,75 |
| Ganzer rückwärtiger C-Auftrag einschließlich der Freiheitsfrage fehlt | 11 |
| Die separat geforderte Liste der vier Dimensionen und die Transpositionsaufgabe fehlen, vollständige R-Zerlegung mit beiden Ergänzungen ist belegt | 14,5 |
| Nur die Erklärung der letzten freien Spalte fehlt | 14,5 |

Im alten Raster war die gesamte C-Konstruktion bei 13/15 kompensierbar. Der neue Auftrag verlangt neben den ausgeschriebenen vollen Faktoren die reduzierte Form und die tatsächlichen Rang-eins-Anteile. Ein an beliebiger Stelle sichtbarer entsprechender Nachweis darf für die darauf anwendbaren Kriterien berücksichtigt werden. Ein einzelner isolierter Rechen- oder Normierungsfehler kostet im ganzen Bogen bei erkennbarem Kern höchstens 0,5 Punkte, mit eigenen Zwischenwerten wird folgerichtig weitergerechnet. Bei ansonsten vollständigen Leistungen bleiben mindestens 14,5/15. Frei gewählte zulässige Vorzeichen sind fehlerfrei.

## Vier Verständnisziele und acht frische Anwendungen

Ich habe die acht bilingualen Aufträge vor dem Vergleich mit den Erwartungen allein aus den Fragen gelöst. In der ersten Ähnlichkeitsaufgabe haben die vier Einträge der gesuchten Matrix die Form $(x,y;y-x,0)$ mit Determinante $y(x-y)$. Beim Scherparameterpaar funktioniert für $st\ne0$ die Basisänderung $\operatorname{diag}(s,t)$; genau ein verschwindender Parameter verhindert die Ähnlichkeit. Der Kettenfall bei Eigenwert 2 hat für meine Wahl $v=(1,2)$ die letzten Vektoren $(0,-1)+hv$. In der dreidimensionalen Messfamilie gibt $(N^2)_{13}=t(t-1)$ die beiden Werte 0 und 1, und $Ne_2$ unterscheidet sie. Im ersten Sensorfall maximieren genau $\pm e_1$ die inverse Streckung mit Faktor $1/5$. Die zweite Kalibrierung mit Orientierungsumkehr hat die Zeilen $(21,28)/5$ und $(8,-6)/5$. Bei zwei gleichen Streckungen sind alle Einheitsrichtungen maximal. Das breite Instrument hat einen positiven Zweig $3\sqrt{5}$; die Ergänzung $(0,1,1)/\sqrt2,(4,-1,1)/\sqrt{18}$ ist zulässig. Im dreidimensionalen Übertrager bilden die zwei Beiträge $(0,1,1)$ auf $(0,0,3)$ ab. Bei gleichen positiven Singulärwerten ist dieselbe orthogonale Änderung in beiden aktiven Basen zulässig. Das Vertauschen der positiven Richtungen nur links ändert den Operator.

## Beleg der Prüfungsedition

- Ziel `273e31a9-c8e3-529c-b9c7-52e720e8de22`, Aufgabe `sha256:2c12c7084a7ed452fcad35c6210c3f1f49cdcf4e22720ad399aaa17dbab3b3ea`, Raster `sha256:59969cdeffd4594975f0614d2297d37566c9fc7aa9a603c4e1e265b43c7fcb4c`, Edition `sha256:1e91e2ba2f7d8aa5818c39dc202b15c69cf1904bc4591c23acac970887158ce4`.
- Ziel `639d7398-0e7c-525d-97da-e382fa58b3be`, Aufgabe `sha256:dac27991c514db342d9a29435f78a0d0fd406fc78eb6c3da398ae8ea75cd9206`, Raster `sha256:87714d8f92a618c4b05ed3affdafa8adf1bf72d9389eff1036f2461ac74a7974`, Edition `sha256:5c8c20dafe8e2384338c217231f63feb8ff4b725dab583af9bcf8615c70b9c6c`.

Die früheren Fassungen beider Aufgaben werden in der produktionsgebundenen Historienfixture mit den damaligen Aufgaben-, Raster- und Editionsfingerprints erhalten. Sie enthält jetzt 39 frühere Ausgaben für 33 Prüfungsziele. Der Lernendenstatus einer älteren Ausgabe behält seinen damaligen Leistungsumfang.
