# U3 · Zweite unabhängige fachliche Lesung

Lesung B hat die acht Fachziele, ihren Einstieg und die beiden Abschlussaufgaben am 13. Dezember 2026 in deutscher und englischer Sprache gelesen. Die folgenden Rechenproben benutzen die Daten der tatsächlich vorgelegten Aufgaben. Zahlen für Aufwand und Laufzeit gelten im führenden dichten Rechenmodell. [Kurskatalog](../../json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json) · [Bildprüfung](u3-visuals.md)

## Die acht Handlungen und ihre Voraussetzungen

| Ziel | Selbstständige Handlung und fachliche Probe | Wozu die direkte Voraussetzung gebraucht wird |
|---|---|---|
| Eliminationsmatrizen `03fb084e` | Beim Linksprodukt E₃₁A verändert ein einziger Eintrag −2 die dritte Zeile von [2,5,7] zu [0,−3,7]. Der inverse Schritt addiert zweimal Zeile 1. In einer Folge liest man am Faktor unmittelbar links von A ab, welcher Schritt zuerst wirkt. | Die Zeilensicht des Produkts aus U2 erklärt, warum Einträge von E die anderen Zeilen gewichten. Der Inversenbegriff erklärt das Rückgängigmachen. Die vorausgesetzte Eliminationsrechnung ist über U2-Invertierbarkeit und die U1-Lösungsfälle erreichbar. |
| Produktinverse `57b00a02` | Für das Lehrbeispiel hat die Inverse von AB die Zeilen [1/2,−3],[0,1]. Die falsche Reihenfolge liefert rechts oben −3/2. Durch Multiplizieren kann man beide Kandidaten unterscheiden. | Aus U2-Invertierbarkeit kommen Identität, Umklammern und die Beidseitigkeit der Inversen quadratischer Matrizen. Die Regel kann mit gegebenen inversen Faktoren bewiesen und angewandt werden, ohne dass man zuerst Gauß-Jordan ausführen muss. |
| LU und LDU `825f9aad` | Im Bild ist die dritte Zeile von LU gleich (3,−1,2)+3(0,4,1)+(0,0,−2)=(3,11,3). Zur Dreifaktorform gehören L, die Pivotdiagonale D und die jeweils mit ihrem Pivot normierten Zeilen von U. Ein Nulleintrag auf der Pivotdiagonale erlaubt diese Division nicht. | Aus den Eliminationsmatrizen entsteht U. Die Inversion ihrer tatsächlichen Faktorfolge ergibt L. Das erklärt sowohl die Position als auch das Vorzeichen der Multiplikatoren. U3-Pivotierung und spätere Faktorisierungsziele bauen darauf auf. |
| Aufwand `d9919c53` | Bei dichten n×n-Matrizen wächst die einmalige Faktorisierung führend wie n³/3 und jede weitere rechte Seite wie n², wenn eine Multiplikation mit Subtraktion als eine Operation zählt. Die Quoten sind n/3. Für n=300 zeigt das Bild korrekt 100. | L bewahrt die Multiplikatoren für das Vorwärtseinsetzen auf und U die Daten für das Rückwärtseinsetzen. Die LU-Faktorisierung liefert damit den Grund für die unterschiedlichen Aufwandsterme. Die Summenabschätzung wird an Ort und Stelle eingeführt. |
| Transponieren `1f688a50` | In der rechteckigen Beispielmatrix wird aus Zeile [1,0,4] die erste Spalte. Um die Reihenfolge im Produkt zu prüfen, betrachtet man bei (AB)ᵀ den Eintrag mit vertauschten Indizes. Aus der transponierten Inversengleichung folgt die Regel für (Aᵀ)⁻¹. | Die Invertierbarkeit aus U2 schließt über ihre Voraussetzungen die Produkteinträge ein. Das reicht für den Produktnachweis und den anschließenden Schluss auf die Inverse. Die Produktinversenregel wird dazu nicht benötigt. |
| Permutieren `8d30c055` | Die Zeilen der Permutationsmatrix wählen die Zeilen von A im Linksprodukt. Im Rechtsprodukt liest man dagegen Spalte für Spalte die jeweilige Position der Eins. Bei dem gezeigten P mit Zeilenauswahl 2,4,1,3 besitzt AP die Spalten 3,1,4,2. Pᵀ macht beide Zuordnungen rückgängig. | Die Zeilen- und Spaltensichten aus U2 zeigen die Wirkungsrichtung, die Transposition aus U3 beschreibt die Inverse. Das Zählen mit n! zählt die sukzessiv freien Plätze und liefert allein keinen konkreten Permutationsoperator. |
| PA=LU `eeefb5a0` | Erst die Reihenfolge der Originalzeilen nachvollziehen, dann ihre Elimination und die Multiplikatoren für dieses PA bestimmen. Beim Bild sind die Pivots 3,2,4 und die dritte Zeile von LU ist (6,4,5). Bei späterem Pivottausch müssen zuvor ermittelte Multiplikatoren in die neue Zeilenordnung passen. | Die U3-Ziele LU und Permutation liefern zwei verschiedene Voraussetzungen. Ein Tausch allein berechnet keine Dreiecksfaktoren, und LU bei unveränderter Reihenfolge kann am ersten oder einem späteren Pivot scheitern. |
| Symmetrische Matrizen `e239cd87` | Bei R mit Spalten (1,0,−1) und (2,1,3) haben diese Skalarprodukte 2,−1,14. Die gespiegelten Einträge −1 stimmen überein. Allgemein ist der Eintrag (i,j) in RᵀR das Skalarprodukt der betreffenden Spalten. Vertauschen der beiden Spalten ergibt den gleichen reellen Wert. | Das Transpositionsziel liefert die Formbedingungen und (AB)ᵀ=BᵀAᵀ. Der allgemeine Beweis funktioniert auch für rechteckiges R. Eine spätere Interpretation als Gram-Matrix oder der Spektralsatz wird für diesen Beweis nicht gebraucht. |

Die überarbeitete Einstiegsfrage nach wiederholten rechten Seiten motiviert das Aufbewahren der Faktoren und benennt U1 und U2 als Zugang. Die beiden Abschlussaufgaben erfassen die acht fachlichen Ziele. Der Einstieg und das Deck zählen als eigene Knoten mit Eröffnungs- und Abruffunktion. Der Einstieg selbst fordert keinen bestandenen U2-Abschluss. Sowohl die Produktinverse als auch das Transponieren sind bereits mit dem vorherigen Invertierbarkeitsziel zugänglich. Die Anwendung von LU verlangt zusätzlich die Elimination als Matrizenprodukt.

Die Abrufsammlung enthält sieben Karten mit identischen Karten- und Ursprungs-IDs in DE und EN. Die Karte zum späten Pivottausch verlangt die Multiplikatoren der endgültig geordneten Matrix PA. Das schrittweise Pivotieren mit nachträglichem Umordnen der zuvor errechneten Multiplikatoren ergibt dieselbe Zuordnung. Zu Eliminationsmatrizen fordert das Deck keine eigene Karte. Die erste Abschlussaufgabe prüft ihre Konstruktion, Verknüpfung und Umkehr. [Deutsche Karten](../../json/us_skillpilot_linear_algebra_u3_deck.de.json) · [Englische Karten](../../json/us_skillpilot_linear_algebra_u3_deck.en.json)

## Eigene Lösungen beider Abschlüsse

**Elimination und Aufwand, 13 von 16.** Die Multiplikatoren sind −3,2,−1. E₂₁, E₃₁ und E₃₂ unterscheiden sich von I in den Positionen (2,1), (3,1), (3,2) durch 3,−2,1. Zeile 2 von E₂₁A ist 3(1,3,−2)+(−3,−7,7)=(0,2,1). Im Standardweg steht E₃₂E₃₁E₂₁ links von A. Die beiden Schritte mit Pivotzeile 1 können vertauscht werden, weil sie verschiedene Zielzeilen ändern und die erste unberührt lassen. Auch E₃₂E₂₁E₃₁A ergibt U. E₃₂⁻¹ subtrahiert die aktuelle zweite Zeile von der dritten.

Die ausdrücklich gefragte Inverse von E₃₂E₃₁E₂₁ ist E₂₁⁻¹E₃₁⁻¹E₃₂⁻¹. In (BC)(C⁻¹B⁻¹) stehen die sich aufhebenden Faktoren unmittelbar nebeneinander. Ist H=(BC)⁻¹ bereits gegeben, so gilt (HB)C=I und daher C⁻¹=HB. In der Zahlenaufgabe ergibt HB die Zeilen [2,2],[−1,1]. Das verwechselte BH ergäbe [1,1],[−2,2].

Die Zeilen von L sind [1,0,0],[−3,1,0],[2,−1,1], die von U sind [1,3,−2],[0,2,1],[0,0,3]. Für die Rückprobe ergibt die dritte Zeile von LU den Vektor 2(1,3,−2)−(0,2,1)+(0,0,3)=(2,4,−2). Die Pivotdiagonale D=diag(1,2,3) und die Zeilen [1,3,−2],[0,1,1/2],[0,0,1] des letzten Faktors ergeben mit demselben L wieder A. In der Parameteraufgabe bleiben die ersten beiden Pivots und alle Multiplikatoren unverändert. Nur der letzte Diagonaleintrag von U wird q+5. Bei q=−5 ist er null.

Für n=600 sind das rund 72 Millionen zusammengefasste Operationen für die Matrix und 360 000 je rechte Seite, also etwa 200 rechte Seiten für eine Faktorisierung. Zählt man Multiplikation und Subtraktion einzeln, doppeln sich beide führenden Zahlen und der Quotient bleibt 200. Der Sprung von n=600 auf n=1200 verachtfacht unter gleichen Kosten pro Operation die vorgegebenen zwei Sekunden auf etwa 16 Sekunden. Der Quotient bei n=1200 wäre 400. In der Ausgangsfassung stand die Quotientenfrage unmittelbar nach dem Wechsel auf n=1200, obwohl die Musterlösung wieder n=600 benutzte. Beide Sprachfassungen bezeichnen jetzt ausdrücklich die ursprüngliche 600×600-Matrix.

**Transposition, Permutation und Symmetrie, 13 von 16.** AᵀBᵀ hat Größe 2×2, BᵀAᵀ ist 3×3. Für (AB)ᵀ ergibt sich die erste Zeile [−1,9,13]. Der dritte Eintrag ist aus der dritten Zeile von A und der ersten Spalte von B gleich 1·1+4·3=13. Auch in BᵀAᵀ liefern die zugehörigen Komponenten dieselben beiden Beiträge. Transponieren der gegebenen Inversen liefert [1,0],[2,−1]. Die beiden möglichen Inversengleichungen ergeben nach Transposition jeweils eine zulässige Begründung.

P für die neu gefragte Zeilenauswahl besitzt die Einheitszeilen e₄ᵀ,e₂ᵀ,e₁ᵀ,e₃ᵀ. In Spalte 1 bis 4 stehen die Einsen in den Zeilen 3,2,4,1. AP liest also die Spalten von A in dieser Reihenfolge, und P⁻¹ hat die Einheitszeilen in der Reihenfolge 3,2,4,1. Jede Spalte von P ist ein anderer Einheitsvektor. Die Skalarprodukte der Spalten ergeben PᵀP=I. Es gibt 24 Permutationen. Lässt man sowohl Zeile 1 als auch Zeile 3 fest, sind nur die Identität und der Tausch der Zeilen 2 und 4 möglich. Diese Zählfrage und die verlangte Permutation verwenden andere Daten als das Lehrbeispiel.

In der Dreiermatrix vertauscht P zunächst Zeilen 1 und 2. Die letzte Zeile von L ist [3,−1,1], die anderen beiden sind die ersten beiden Einheitszeilen. U hat die Zeilen [1,1,−1],[0,2,1],[0,0,6]. Ihre gewichtete Summe 3u₁−u₂+u₃=(3,1,2) ergibt die dritte Zeile von PA. In der Variante wird der zweite Pivot d, darunter bleibt −2. Bei d=0 funktionieren genau die Reihenfolgen 2,3,1 und 3,2,1 der Originalzeilen. Sie geben die Pivots (1,−2,1) bzw. (3,2/3,1). Bei den beiden übrigen Reihenfolgen mit erstem Pivot ungleich null stünde die frühere erste Zeile an zweiter Stelle und ergäbe wieder einen zweiten Pivot null.

Die Gleichheit gespiegelter Einträge erzwingt a=4 und b=−3. Für die Parameter-Matrix hat RᵀR die Zeilen [5,c+2] und [c+2,c²+10]. Genau bei c=−2 ist das Produkt diagonal. Die allgemeine Behauptung folgt sowohl durch zweimaliges Transponieren und die Umkehr der Faktoren als auch aus Gᵢⱼ=∑ₖRₖᵢRₖⱼ=Gⱼᵢ, weil alle Skalarfaktoren reell sind.


## Gegenrechnung der ergänzten Lehrfälle

Im neuen zweistufigen Eliminationsbeispiel wird nach der ersten Operation aus [0,−3,7] durch Addition von [0,3,1] die Zeile [0,0,8]. Rückwärts führt Subtraktion der zweiten Zeile und dann Addition des Doppelten der ersten zur ursprünglichen Zeile [2,5,7]. Die beiden hier verwendeten Operatoren ändern dieselbe Zielzeile anhand zweier unveränderter Quellzeilen und kommutieren in diesem speziellen Beispiel. Der zusätzliche Gegenfall verwendet eine inzwischen geänderte Spenderzeile. Nach Z₂←Z₂+Z₁ und Z₃←Z₃+Z₂ ist die letzte Zeile in den alten Zeilen Z₃+Z₂+Z₁. Die umgekehrte Reihenfolge liefert Z₃+Z₂. Beide Sprachfassungen zeigen diesen Unterschied.

Der neue Inversenfall S⁻¹=TK bei K=(ST)⁻¹ benutzt Multiplikation von links. Die Prüfungsaufgabe verlangt C⁻¹=HB von rechts. Die Lernenden müssen also selbst die Seite wählen. Das ergänzte LDU-Beispiel reproduziert die Zeilen von U durch Multiplikation von D=diag(3,4,−2) mit dem normierten oberen Faktor. Wird das letzte Element von A um s erhöht, ändert sich nur der letzte Eintrag von U auf −2+s. Der Lehrfall zum Aufwand erklärt die zwei Dreieckssysteme und damit die Wiederverwendung für k rechte Seiten.

Beim neuen Transpositionsbeispiel liefert die Multiplikation in der richtigen Reihenfolge an Position (1,2) den Wert 6. Die erläuterte Rechtswirkung der Permutationsmatrix wurde anhand der vier Einheitsvektoren überprüft. Beim späteren Pivottausch für B produzieren die ersten Multiplikatoren 2 und −1 die unteren Zeilen [0,0,1] und [0,3,2]. Nach dem Tausch stehen −1 und 2 in der ersten Spalte des unteren Faktors. Multiplizieren der beiden angegebenen Faktoren ergibt in der Reihenfolge 1,3,2 die Originalzeilen [2,0,1],[−2,3,1],[4,0,3]. Beim abschließenden Spiegelbeispiel ist das Skalarprodukt (1,−2)·(s,1)=s−2. Das Produkt ist genau bei s=2 diagonal.

## Bedeutung der Bestehensgrenzen

In diesen Gegenproben ist jede unabhängige übrige Leistung vollständig richtig. Einzelne Schreib- oder Rechenfehler bei erkennbar richtigem Kern kosten nach dem Raster höchstens 0,5 Punkte einmal. Zwei unabhängige solche Fehler lassen mindestens 15/16 Punkte. Alle Grenzen gelten für die dargestellten Leistungen, einschließlich konkret zugestandener Teilpunkte.

| Auslassung | Höchstens erreichbar | Was die Antwort belegt |
|---|---:|---|
| In Aufgabe 1 fehlt die gesamte Gruppe Eliminationsmatrizen, Produktinverse oder Aufwand mit je 3,5 Punkten. | 12,5/16 | Jede der drei Gruppen braucht einen eigenen Beitrag zum Bestehen. |
| In Aufgabe 1 fehlt das konkrete Abspalten der Pivotdiagonale vollständig. | 12,5/16 | Schon das Weglassen von `lu-ldu` allein verhindert das Bestehen. Eine bloße Liste der Pivots genügt nicht für diese Rubrik. |
| In Aufgabe 1 wird nur der obere Faktor korrekt in D und einen normierten oberen Faktor zerlegt. Der untere Faktor wird weder konstruiert noch überprüft. | 12/16 | Selbst bei Anerkennung der übrigen 0,5 Punkte für die Parameteränderung bleiben für die bloße Zweifaktorzerlegung von U höchstens 1 der 3,5 LDU-Punkte. |
| Nur die Zeit beim Verdoppeln von n ist im Aufwandsblock richtig. | 12,75/16 | Für die Verachtfachung beim Verdoppeln der Dimension gibt es 0,25 Punkte. Beim Bestehen muss mindestens ein weiterer Beitrag zum Aufwand vorliegen. |
| Nur die einmalige Faktorisierung ist im Aufwandsblock richtig angesetzt. | 13,5/16 | Die Rechnung für die rechte Seite und der Wiederverwendungsquotient bleiben als individuelle Nachweise offen. |
| In Aufgabe 2 fehlt einer der vier vollständigen Viererblöcke. | 12/16 | Für jede Zielgruppe muss eine Teilleistung vorliegen. |
| Nur die Formate sind im Transpositionsblock richtig, nur die Anzahlen im Permutationsblock oder nur a,b aus den gespiegelten Einträgen im Symmetrieblock. | jeweils 12,5/16 | Das bloße Benennen, Zählen oder Ablesen in einem dieser Blöcke genügt bei vollständig fehlenden übrigen Leistungen des Blocks nicht. |
| In der PA=LU-Gruppe wird nur der erforderliche Anfangstausch erklärt und die entsprechende Matrix angegeben. | 12,25/16 | Eine Vertauschung kann die gesamte Faktorisierung nicht ersetzen. |
| `palu-upper` fehlt insgesamt, alle drei übrigen Kriterien dieser Gruppe sind vollständig erfüllt. | 12,75/16 | Die übrigen Kriterien werden auch zugunsten der Abgabe mitgezählt. Eine konkret hergeleitete obere Dreiecksform, zusammenpassende Faktoren oder eine nichttriviale Rekonstruktion können Teilpunkte der zentralen Rubrik liefern. |
| Die richtige Permutationsmatrix ist geschrieben. Ihre Inverse, ihre Wirkung von rechts und die Anzahlen fehlen. | 13/16 | Die Konstruktion einer konkreten Permutation bleibt ein eigenständiger Nachweis. Die Rückordnung und die Spaltenwirkung müssen an der Antwort geprüft werden. |
| Der allgemeine Beweis zur Symmetrie von RᵀR fehlt, alle konkreten Ergebnisse stimmen. | 14/16 | Der allgemeine Beweis hat ein eigenes Kriterium. Ein numerisches Beispiel oder eine Punktzahl allein ersetzt diesen Beleg nicht. |

Eine konsistente falsche Zwischenzahl kann bei späterer richtiger Weiterrechnung Methodenpunkte tragen. Das negative PA=LU-Beispiel mit bloßer Vertauschung und die Berechnung einer falschen Faktorenreihenfolge betreffen demgegenüber verschiedene mathematische Handlungen. Die Gleichheit der erreichten Gesamtpunktzahlen würde diese Leistungen nicht gleichsetzen.

## Unabhängige Bearbeitung der 16 Transferaufträge

Für jeden Auftrag wurden zunächst nur die deutschen und englischen Aufgabenstellungen gelesen. Die folgende Tabelle enthält die eigenen Ergebnisse und Gegenproben. Anschließend wurden sie mit beiden Erwartungstexten verglichen. Beim späten Pivottausch nutzte der erste Entwurf dieselbe Permutationsmatrix und denselben vollständigen unteren Faktor wie das neue Lehrbeispiel. Der Fall in der Tabelle verwendet die nach diesem Befund ausgetauschten Daten. Der deutsche LDU-Auftrag benennt jetzt ausdrücklich die ganze normierte Zeile.

| Fall | Eigene Rechnung und Gegenprobe |
|---|---|
| `use-the-updated-row` | F₂₁=−2 ändert die zweite Zeile auf (0,1,1). G₃₂=3 addiert das Dreifache dieser neuen Zeile zur dritten und ergibt (0,0,5). Rückwärts ist (0,0,5)−3(0,1,1)=(0,−3,2). |
| `recover-a-left-factor` | Die dritte Zeile ändert sich um (4,−2)=2(2,−1). Der Eliminationsmultiplikator ist −2, der Eintrag in E an Position (3,1) ist +2. E⁻¹ liefert aus (0,5) wieder (−4,7). |
| `undo-a-shear-and-scale` | GF mit Zeilen (2,0),(2,1) wird von F⁻¹G⁻¹ mit Zeilen (1/2,0),(−1,1) invertiert. Bei der vertauschten Inversenfolge ist der Eintrag (2,1) im Kontrollprodukt von links mit GF gleich 1/2. |
| `isolate-middle-inverse` | Für K=(UVW)⁻¹ ergibt das Linksmultiplizieren mit W und dann das Rechtsmultiplizieren mit U die gesuchte Matrix V⁻¹=WKU mit Zeilen (1,1),(−2,0). |
| `negative-pivot-split` | Die Einträge unter der Diagonalen von L sind −2,1,−1, die Pivotdiagonale ist (2,−3,4). Die normierte zweite Zeile (0,1,−2) ergibt mit dem Pivot (0,−3,6). Zusammen mit −2(2,1,−1) entsteht die ursprüngliche zweite Zeile (−4,−5,8). |
| `design-from-factors` | D=diag(−2,3) und die obere Nebendiagonale −1 des normierten Faktors ergeben U mit Zeilen (−2,2),(0,3). L₂₁=4 führt auf A mit Zeilen (−2,2),(−8,11). Die Änderung von 11 zu 8 erzeugt den zweiten Pivot null. |
| `factor-once` | Bei n=120 kostet die Faktorisierung 576 000 und eine rechte Seite 14 400 Operationen im angegebenen Modell. Für zwölf rechte Seiten ergeben sich 748 800 bei einmaliger und 7 084 800 bei zwölfmaliger Faktorisierung. |
| `double-a-batched-problem` | Bei gleich vielen rechten Seiten steigt der Matrixanteil von 9 auf 72 Millionen und der Lösungsanteil von 9 auf 36 Millionen. Die Gesamtkosten steigen vom Wert 18 auf 108 Millionen, also um den Faktor sechs. |
| `relabel-an-entry` | (AB)₂₄=−1+0+6=5 ist der Eintrag (4,2) des transponierten Produkts. In BᵀAᵀ trifft eine Zeile der Länge drei auf eine Spalte der Länge drei. Die innere Dimension des falsch geordneten Produkts wäre links zwei und rechts vier. |
| `solve-with-the-transpose` | Aus der transponierten Inversengleichung folgt für (Mᵀ)⁻¹ die Matrix mit Zeilen (2,3),(−1,0). Die Anwendung auf (1,−2) ergibt (−4,−1). Beide Ausgangsgleichungen für M und seine Inverse sind verwendbar. |
| `rows-and-columns-cycle` | PA ordnet die Zeilen als 2,3,1. Die Einsen der drei Spalten von P liegen in Zeilen 3,1,2. Genau so ordnet AP seine Spalten. Pᵀ mit Einheitszeilen 3,1,2 macht die linke Operation rückgängig. |
| `partially-prescribed-order` | Drei Plätze sind frei, also gibt es 3!=6 Möglichkeiten. Eine selbst gewählte Lösung ist 5,2,1,3,4. Die alte dritte Zeile steht darin auf Platz vier. Zeile drei der Inversen ist daher e₄ᵀ. Der andere gültige Beispielweg in der Erwartung ergibt dort e₅ᵀ. |
| `late-swap-multipliers` | Nach Multiplikatoren −2 und 3 sind die unteren Zeilen (0,0,3),(0,5,−6). Der zweite Pivot verlangt P in Ordnung 1,3,2. U hat Zeilen (3,−1,2),(0,5,−6),(0,0,3). In L stehen jetzt 3 und −2 unter der ersten Eins, und L₃₂=0. Produktzeile drei ist −2(3,−1,2)+(0,0,3)=(−6,2,−1). |
| `recover-a-permutation` | LU liefert die Zeilen (1,−1,2),(2,0,5),(0,6,6), also die Originalreihenfolge 2,3,1. Pᵀ setzt die letzte Produktzeile an die erste Stelle. Dort hatte die Originalmatrix den unbrauchbaren ersten Pivot null. |
| `mirror-and-invert` | Spiegeln liefert a+1=4 und 2b=−6 und somit a=3, b=−3. Für die damit symmetrische, invertierbare Matrix gilt (S⁻¹)ᵀ=(Sᵀ)⁻¹=S⁻¹. |
| `symmetric-for-every-parameter` | Das Gram-Produkt hat Zeilen (6,h−1),(h−1,h²+10), ist also genau bei h=1 diagonal. Bei beliebigen reellen Spalten rᵢ,rⱼ bleibt ihr Skalarprodukt unter Vertauschen gleich. Das begründet jedes Paar gespiegelter Einträge. |

Alle 16 Fallpaare geben in beiden Sprachen dieselbe fachliche Anforderung wieder. Die Schülerantwort kann insbesondere einen anderen zulässigen Permutationsoperator, die andere transponierte Inversengleichung oder die andere vertauschte Produktzeile prüfen. Die Übereinstimmung dieser Rechenproben dokumentiert die unabhängige KI-Lesung. Eine beobachtete Bearbeitung durch Studierende steht aus.

## Bindung der Lesung

Die Katalogdigests verwenden kompaktes UTF-8-JSON mit sortierten Objektschlüsseln und unverändertem Unicode. Der Gesamteintrag enthält die 13 aktuellen U3-Knoten in Katalogreihenfolge. Für jede Prüfung wurden die ursprünglichen und die endgültigen `examData` einschließlich der Texte und Raster beider Sprachen verglichen. Für die Profil-Datei werden die ausgelieferten Bytes und zusätzlich der Fingerprint jedes einzelnen geprüften Inhalts ausgewiesen. [Acht native Profile](u3.jsonl)

| Gegenstand | SHA-256 |
|---|---|
| 13 U3-Knoten, aktuelle Fassung | `7314810f72b6ca002e4f9f40c554fd3e6d17f12d2946bc38ff4af03b0a1ab2d5` |
| `linear-algebra-u3-closing-task-lu` vor dieser Überarbeitung | `02168dc42934824805f2bfba06a2579a5764a7806d427999066fdcc5aa07cce5` |
| `linear-algebra-u3-closing-task-lu` aktuelle Fassung | `be389e6458f3c83c7f0e146887058cb26248dd04367361c21ed6fa1dacf32ef3` |
| `linear-algebra-u3-closing-task-permutations` vor dieser Überarbeitung | `c32df2436f867687f78454267877d264d9e7cd32baf82aa1a0de0b02e664080d` |
| `linear-algebra-u3-closing-task-permutations` aktuelle Fassung | `630fd9c76157a5d5efa16ab3c942f8cb0dc83d3c4f9d014ab5720d7b4815af66` |
| Kartendatei DE, Dateibytes | `538d96e43fecebb8532221bc0a556096fa4f491173ed4125759f50a850e2df81` |
| Kartendatei EN, Dateibytes | `bf8e0266f8deff947d7a272a32926266941ea8e9e4fd30b365b49b9f66a00a17` |
| `u3.jsonl`, Dateibytes | `ee6aa03d5b5feb3a482537ed25dd642df02b252b32fd42333ce5c77ccd3682be` |

| Ziel-ID | profileFingerprint |
|---|---|
| `03fb084e-c18a-5e0d-8de7-8f05f5bdedfd` | `sha256:99241661e5dbf663fddbe25ca9d01c897536a06be2f2e41dad016cfa2acd939f` |
| `57b00a02-4d1c-5e73-85de-e8ad8a277a84` | `sha256:531fe918dce55d6d96812d1ca0f51876ec487d94c1efd11fc41083bd4b51d2e2` |
| `825f9aad-bc7d-5ebc-a1e2-18dfb2f52089` | `sha256:f2b922473fee7464332c1c6be0e4413c8319c1a10df9ef6bcf719af45707d775` |
| `d9919c53-38d2-5113-82ae-51f599c240d7` | `sha256:c491e64e5f7656e2e715ec7b4616eaf7c0609f1db458c1eb5adc7942fb0db4bd` |
| `1f688a50-a204-52e7-97df-f402b10830e5` | `sha256:1fdd47e01a45228c16b3e1987f38fece9badf7f67207c0175eea0c1e19a6feb6` |
| `8d30c055-e9cc-5242-bf1c-163a5c334e95` | `sha256:98d913c1cfb6489aef32adc231878436c2e4c1ad61195f12f691f46b019f3248` |
| `eeefb5a0-a3c1-5b74-b040-be4a591c2a99` | `sha256:ab436741b2bf8cc316b667bef0b0f59bb72d85e9e377b578cf3055b27e20a3d2` |
| `e239cd87-daf7-5096-bddd-a97544f91fb7` | `sha256:be2b5e9f46d61cd251a776dee4f3587ea0d89132cced206534b07c7b93424a24` |
