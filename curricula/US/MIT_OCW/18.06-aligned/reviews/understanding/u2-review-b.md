# U2 · Zweite unabhängige fachliche Lesung

Am 13. Dezember 2026 hat Lesung B den Einstieg, alle sieben fachlichen Ziele, ihre Voraussetzungen und beide Abschlussaufgaben auf Deutsch und Englisch gelesen. Für die vierzehn Transferfälle wurden zuerst allein die Arbeitsaufträge extrahiert und gelöst. Anschließend erfolgte der Vergleich mit den Erwartungstexten beider Sprachen. Die Bewertungen beziehen sich auf die dokumentierten Kursmaterialien und Rechenproben. [Kurskatalog](../../json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json) · [Bildprüfung](u2-visuals.md)

## Einstieg, Lernleistungen und Voraussetzungen

Die Einstiegsfrage verbindet die Verkettung zweier Wirkungen mit der Möglichkeit, eine Eingabe zurückzugewinnen. Mit dem Matrix-Vektor-Produkt aus U1 kann eine lernende Person unmittelbar am ersten Produkteintrag arbeiten. Der genannte Vorlauf aus U0 und U1 ist erreichbar. Bei der späteren Inversenfrage kommen Elimination und die Klassifikation von Lösungen hinzu. Die sieben Ziele und zwei Aufgaben bilden den gemeinsamen Kern dieser Universitätseinheit. Die verlinkten Vorlesungs- und Übungsmaterialien dienen zur Vertiefung. Die Abschlussaufgaben verlangen keine externe Musterlösung.

| Ziel | Selbstständige Leistung und Lernort | Warum die Voraussetzung gebraucht wird |
|---|---|---|
| Produkteintrag `ce200b4c` | Im Bild paart die zweite Zeile (1,0,−2) die dritte Spalte (4,5,1) und liefert 2. Die Größen 2×3 und 3×4 erlauben AB mit Größe 2×4. Für BA wären 4 und 2 die inneren Maße. Der neue Parameterfall führt bei (2,s) und (3,−2) von 6−2s=10 zurück auf s=−2. | Das Matrix-Vektor-Produkt aus U1 bietet bereits Zeilenauswahl, zugehörige Komponenten und Länge des Eingabevektors. Über dieses Ziel sind Matrixform, Koordinaten, Linearkombination und Skalarprodukt erreichbar. Die spätere Unterscheidung ganzer Produktzeilen oder -spalten ist für diese erste Rechnung entbehrlich. |
| Produktspalte und -zeile `ca5fadbe` | Spalte 2 entsteht aus den Spalten von A mit den Gewichten der zweiten Spalte von B. Zeile 2 entsteht aus den Zeilen von B mit den Gewichten der zweiten Zeile von A. Beide geben rechts unten −4. Der neue Eingabevektor (2,−7) liefert (−12,13). Die beiden Richtungen sind an verschiedenen Zwischenrechnungen erkennbar. | Der Produkteintrag liefert die richtige Indexreihenfolge und die Form jeder Ausgabe. Wer die Summen bei festgehaltenem Zeilen- bzw. Spaltenindex gruppiert, erhält die beiden Vektorkombinationen. Dies bereitet die Interpretation der Inversenspalten sowie die Zeilen- und Spaltenwirkung der Eliminations- und Permutationsmatrizen in U3 vor. |
| Spalte mal Zeile `1e5dd502` | Beim festen inneren Index entsteht eine ganze Matrix. Im Rückwärtsbeispiel liefern (1,−2) und [3,0,−1] eine Nullspalte und zwei proportionale Spalten. Mit (−1,3) als letzter Spalte scheitert die Zerlegung. Die Nullmatrix besitzt dagegen triviale Zerlegungen. | Der Produkteintrag erklärt jeden Beitrag im jeweiligen äußeren Produkt. Die beiden Vektorsichten des anderen U2-Ziels werden bei dieser Herleitung nicht vorausgesetzt. Ein allgemeines Verfahren zur Basisbestimmung ist erst später nötig, etwa beim Rang-eins-Ziel in U6b. |
| Blockmultiplikation `2110ccc4` | Es zählen sowohl die übereinstimmenden inneren Schnitte als auch die Faktorordnung. Im Lehrbeispiel hat der obere rechte Block von M² den Wert (8,−4). Für das neue D=diag(2,1) erzwingt Dy+(2,−1)=0 die Lösung (−1,1). | Die Regel für Formate und Produkteinträge reicht aus, um eine Blockzeile mit einer Blockspalte zu paaren. Den Einheitsblock führt der Text an Ort und Stelle ein. Die inverse Matrix ist bei der Rückwärtsrechnung mit diesem D kein Vorwissen. Eine spätere Anwendung ist die Blockdarstellung in der schnellen Fouriertransformation. |
| Rechengesetze `d78472df` | Im ersten Lehrvergleich haben AB und BA links oben die Werte 5 bzw. 2. Beim zweiten Vergleich folgt aus 2b=−b und −c=2c, dass genau die Diagonalmatrizen mit dem gegebenen D vertauschen. Drei Faktoren lassen sich in gleicher Reihenfolge neu klammern. | Durch den Produkteintrag können die beiden Multiplikationsreihenfolgen mit den gegebenen Zahlen tatsächlich verglichen werden. Assoziativität, Identität und ein Gegenbeispiel zur allgemeinen Kommutativität betreffen zusammen die Zulässigkeit einer Umformung. |
| Invertierbarkeit `abab02f7` | Bei den Spalten (2,−3) und (−4,6) belegt (2,1) eine nichttriviale Nullkombination. Für die neue Matrix mit Zeilen (2,1), (4,s) lautet der zweite Pivot s−2. Für s=2 ist (1,−2) ein Nullzeuge. Der Text leitet die Existenz einer Lösung und ihre Eindeutigkeit für invertierbares A getrennt her. | U1 liefert Pivots, Widerspruch und freie Variablen. Die Rechengesetze liefern bei möglicher Inverser die Umklammerung A⁻¹(Ax)=(A⁻¹A)x. Diese zwei Voraussetzungen erlauben die Entscheidung, bevor ein allgemeines Verfahren zur Berechnung der Inversen zur Verfügung steht. |
| Gauß-Jordan `ea1467ac` | Erst links I herstellen, dann rechts die Inverse ablesen. Beide Seiten der erweiterten Matrix werden auch beim Skalieren umgeformt. Für C mit Zeilen (1,3), (0,2) ergibt C(−3/2,1/2)=(0,1). Damit ist die zweite Spalte der berechneten Inversen kontrolliert. | Invertierbarkeit sichert den regulären Fall und den laufenden Zugang zur Elimination aus U1. Die Deutung von AB nach Spalten erklärt, weshalb jede Transformation der erweiterten Zeile alle rechten Seiten zugleich betreffen muss und warum die einzelnen Proben Einheitsvektoren liefern. U5 greift das Reduzieren später für allgemeine rechteckige Systeme auf. |

Die vier parallelen Ziele nach dem ersten Produkteintrag sind aus derselben Grundlage erreichbar. Der Einheitseinstieg selbst fordert keinen bestandenen U1-Abschluss. Der Lernende, der nur das frühere Matrix-Vektor-Produkt kennt, kann bereits die Produktziele bearbeiten. Für die beiden Inversenziele tritt die zusätzliche U1-Voraussetzung erst bei ihrer Verwendung hinzu.

## Unabhängige Rechnung zu den Abschlussaufgaben

**Produkte, 13 von 16.** AB hat die Zeilen [2,2], [−3,7]. BA hat die Zeilen [4,5,−1], [−2,1,1], [−7,7,4]. Die gesuchten Einträge sind −3 und 4. Mit dem Parameter lautet der Eintrag 5−t und verschwindet bei t=5. Spalte 2 von AB entsteht mit den Gewichten −1,1,4, Zeile 1 mit 1,3,0. Die neue Spalte soll (4,4) liefern. Neben (1,1,5) gelingt das mit (4,0,12), denn 4+3·0=4 und −8+0+12=4. Alle Spalten (1,1,5)+h(3,−1,7) funktionieren. Der zusätzliche Vektor wird von A auf null abgebildet. Das aktuelle Raster lässt die Prüfung mit beiden Zeilenprodukten ausdrücklich zu.

Die drei äußeren Produkte haben jeweils die Zeilen [2,−1], [−4,2] bzw. [0,3], [0,1] bzw. [0,0], [1,4]. Ihre Summe ergibt AB. Eine alternative Faktorisierung der angegebenen 2×3-Matrix ist die Spalte (−10,4) mal die Zeile [−1,1/2,−2]. Im Gegenbeispiel kann die zweite Zeile nicht das Dreifache der ersten sein, weil an ihrer zweiten Stelle 4 statt 3 steht. Wer bereits Determinanten kennt, kann 2·4−1·6=2 verwenden und begründen, dass bei einem äußeren Produkt die Zeilen proportional und die Determinante null wären. Der frühe Lösungsweg erfordert diese spätere Technik nicht.

Der neue 4×4-Fall hat P mit Zeilen [0,1],[1,0] und Q mit Zeilen [2,1],[0,3]. Die anderen Blöcke sind 0 und I. PQ hat die Zeilen [0,3],[2,1]. QP hat [1,2],[3,0]. In M² ist rechts oben allein PQ+Q richtig, mit Zeilen [2,4],[2,4]. Die übrigen Blöcke sind I,0,I. Für das zweite Produkt gilt PY+Q=0. Multiplikation mit P von links oder direktes Zurückvertauschen der beiden Zeilen ergibt Y mit Zeilen [0,−3],[−2,−1]. Weil P²=I gilt, werden die vier Blöcke I,0,0,I. Der Eintragstest im 4×4-Produkt bestätigt dasselbe Ergebnis. Die ausdrücklich verlangte blockweise Multiplikation benötigt die Beiträge der Blöcke.

**Rechengesetze und Inverse, 12 von 15.** Die Produktzeilen sind bei HG [3,s],[0,2], bei GH [3,3s],[0,2]. Gleichheit gilt genau für s=0. Auch diag(0,7) ist ein gültiger, nichtskalarer Kommutationszeuge. CF und FC haben verschiedene Größen. Mit BC=I liefert die Assoziativität (AB)C=A(BC)=A. Bei der gegebenen Dreiermatrix ergibt R₃−2R₁ die dritte Zeile [0,t−4,1]. Nach Abzug von (t−4)R₂ lautet ihr Pivoteintrag 5−t. Als unabhängige Kontrolle ergibt die Determinante ebenfalls 5−t. Bei t=5 bildet M den Vektor (−4,2,−2) auf null ab. Eine Inverse würde ihn wegen M⁻¹0=0 mit null gleichsetzen. Im regulären Fall ist A⁻¹b eine Lösung. Für zwei Lösungen x,y liefert A⁻¹A(x−y)=0 die Eindeutigkeit.

Für t=6 führen R₃−2R₁, R₃−2R₂, Negieren von R₃, R₂−R₃ und R₁−2R₂ die linke Hälfte auf I. Rechts stehen die Zeilen [5,2,−2], [−2,−1,1], [2,2,−1]. Für die erste Spalte ergibt sich (5−4,−2+2,10−12+2)=(1,0,0). Auch die beiden anderen Spalten liefern e₂ bzw. e₃. Das Raster akzeptiert äquivalente Reihenfolgen und ein protokolliertes Vorgehen, aus dem die ganze Reduktion hervorgeht. Ein mit einem anderen Verfahren berechnetes und richtig gegengeprüftes Ergebnis kann die Kontrolle belegen. Die Schritte für eine Gauß-Jordan-Reduktion setzen das tatsächlich gezeigte Verfahren voraus.

## Was die Gesamtpunktzahl trägt

Bei den folgenden Abgaben sind alle nicht genannten Leistungen vollständig richtig. Die Grenzen berücksichtigen die ausgewiesenen Teilpunkte. Für einen unabhängigen kleinen Rechen- oder Vorzeichenfehler bei fachlich richtigem Ansatz gelten höchstens 0,5 Punkte Verlust einmal an der Fehlerstelle. Bei zwei solchen Fehlern bleiben mindestens 15/16 bzw. 14/15. Folgefehler werden am eigenen Zwischenergebnis bewertet.

| Abgabe | Erreichbar | Bedeutung |
|---|---:|---|
| Ein vollständiger Viererblock der ersten Aufgabe fehlt. | 12/16 | Für die vier Zielgruppen wird jeweils ein eigener Beitrag benötigt. |
| Nur die Formate sind richtig, die Produkteinträge und ihr Rückwärtsproblem fehlen. | 12,5/16 | Eine bloße Formataussage kann den eigenen Zielblock nicht tragen. |
| Nur die vier Blöcke und ihre kompatible Unterteilung sind angegeben. | 12,5/16 | Eine Berechnung mit den Blöcken ist für das Bestehen nötig. |
| Nur der Schnitt und die Berechnung der drei einfachen Blöcke I,0,I sind aus der Blockgruppe belegt. | 13/16 | Die aufwendige Multiplikation PQ, die Endmatrix und die Umkehrung können einzeln offenbleiben. |
| Die ausdrücklich verlangten ganzen Zeilen- und Spaltenkombinationen fehlen. Die konstruierte neue Produktspalte wird unabhängig aus den zwei Zeilenskalarprodukten verifiziert und begründet. | 14/16 | Die Einzelkriterien unterscheiden beide Darstellungsweisen vom Nachweis der Konstruktion. |
| Die Summe der drei äußeren Produkte und deren Aufstellung fehlen. Ein einzelnes äußeres Produkt wird korrekt zerlegt und das Gegenbeispiel begründet. | 14/16 | Der Gesamtwert allein belegt nicht jede Richtung der dyadischen Darstellung. |
| In der zweiten Aufgabe fehlt eine vollständige Fünfergruppe. | 10/15 | Rechengesetze, Invertierbarkeit und Gauß-Jordan brauchen jeweils einen Beitrag. |
| Start, Elimination nach unten und Normierung sind richtig. Die Probe auf eine anderweitig beschaffte Inverse ist richtig. Die Spur nach oben und das Ablesen nach Herstellung von I fehlen. | 11,75/15 | Das Raster verlangt einen Beitrag aus der wesentlichen Gauß-Jordan-Leistung und lässt eine richtige, eigenständige Probe zählen. |
| Die Assoziativitätsbegründung allein fehlt oder ein Einzelbeweis der Eindeutigkeit fehlt. | 14/15 bzw. 14,5/15 | Die jeweilige Begründung wird anhand der Antwort festgestellt. |

## Zwei neue Fälle je Ziel

Die folgenden Resultate entstanden aus den Aufgabenfeldern der Entwurfsdatei mit SHA-256 `6694bd1ca5a22bef235eec8b60db1bf68feed2ef80656783003febfa581689fa`. Der anschließende Vergleich ergab für alle vierzehn Fälle übereinstimmende Anforderungen und Resultate auf Deutsch und Englisch. Die sieben Profilfingerabdrücke unten beziehen sich auf die inhaltlichen Profile unabhängig vom späteren Bearbeitungsstatus. [Transferprofile](u2.jsonl)

| Fall | Eigene Lösung und fachliche Gegenprobe |
|---|---|
| `only-one-order` | 3×2 mal 2×5 ergibt 3×5 und den Eintrag (−2)·3+4·(−1)=−10. In der umgekehrten Reihenfolge passen die inneren Maße 5 und 3 nicht. |
| `prescribed-entry` | 2a−3−2=5 ergibt a=5. Einsetzen liefert 10−3−2=5. Die beiden Produkte existieren und haben die Größen 2×2 bzw. 3×3. |
| `crossing-slices` | Spalte 2 ist −2(2,0)+(1,−2)+(−1,3)=(−4,1). Zeile 1 ist zweimal Zeile 1 von B plus Zeile 2 minus Zeile 3, also [0,−4,5,3]. Ihr gemeinsamer Eintrag ist −4. |
| `update-two-factors` | Nach der Zeilenänderung lautet die zweite Ergebniszeile (4,2)−2(3,−1)=(−2,4). Für die neue Spalte addieren sich die beiden Komponenten zu 2. Die vollständige Kontrollmatrix hat die Zeilen [2,−1],[2,4]. |
| `sum-rectangular-terms` | Die beiden 3×2-Terme bestehen aus den Zeilen [2,−1],[−4,2],[0,0] und [0,0],[1,3],[3,9]. Die Summe ist [2,−1],[−3,5],[3,9]. Bei (2,2) tragen (−2)(−1)=2 und 1·3=3 bei. |
| `complete-one-term` | Der Faktor von der zweiten zur dritten Zeile muss −3/2 sein. Das ergibt x=−3 und erzwingt −9 an der Ecke. Als alternative Faktoren dienen (0,1,−3/2) und [2,−4,6]. Die geänderte Ecke −8 passt zu keiner solchen Zerlegung. |
| `repair-the-cut` | Der Zeilenschnitt von B muss hinter Zeile 2 liegen, sodass die inneren Abschnitte die Größen 2 und 3 haben. Der untere linke Block ist 2×1. Die Beiträge (−1,4) und (4,2) ergeben (3,6). |
| `order-inside-a-block` | Rechts oben in UD steht PQ mit dem einzigen von null verschiedenen Eintrag −1 bei (1,2). Rechts oben in DU steht QP mit dem Eintrag 2 an derselben Stelle. Dies trennt Links- und Rechtsmultiplikation innerhalb eines echten Blocks. |
| `when-does-swapping-work` | ST hat die Zeilen [2,−1],[a,2], TS die Zeilen [2,a],[−1,2]. Beide kritischen Einträge stimmen für a=−1. Für andere Werte reicht schon der Vergleich oben rechts. |
| `choose-the-parentheses` | Nach dem Umklammern ist X(UV)=XI₂=X mit Größe 4×2. Das Vertauschen von U und V ergäbe VU von Größe 3×3. Der anschließende Versuch X(VU) scheitert an 2 gegenüber 3. |
| `swap-before-deciding` | Für t≠0 liefert ein Zeilentausch eine Dreiecksmatrix mit Diagonale t,2. Bei t=0 geht (1,0) auf null. Eine Inverse müsste diesen vom Nullvektor verschiedenen Eingang aus dem Nullbild zurückgewinnen. |
| `two-inputs-one-output` | Die Differenz der Eingaben ist (3,−3,2) und ihr Bild wegen der identischen Ausgangswerte null. Identität und Nullmatrix bilden zwar beide null auf null ab, nur die Identität hat eine Inverse. Die Zusatzfrage unterscheidet den Nullvektor zuverlässig vom nötigen nichttrivialen Zeugen. |
| `swap-and-scale` | Die beiden Zeilen tauschen, die neue zweite halbieren, deren Dreifaches von der ersten abziehen und die erste negieren. Die rechte Hälfte hat die Zeilen [3/2,−1],[1/2,0]. A(3/2,1/2)=(1,0) und A(−1,0)=(0,1). |
| `repair-the-right-half` | Nach R₂−R₃ lautet die zweite Zeile [0,2,0 ∣ 0,1,−1]. Vollständiges Halbieren und anschließend R₁−R₂ liefern rechts [1,−1/2,1/2],[0,1/2,−1/2],[0,0,1]. Die Spalte (1/2,−1/2,1) liefert unter dem ursprünglichen A den Vektor (0,0,1). |

## Ausgabenbindung

Die Katalogdigests verwenden die UTF-8-Darstellung von JSON mit sortierten Objektschlüsseln, unverändertem Unicode und kompakten Trennzeichen. Der Gesamteintrag enthält in Katalogreihenfolge die zwölf Knoten mit dem Schlüssel `linear-algebra-u2` oder dem Präfix `linear-algebra-u2-`. Bei beiden Aufgabeneinträgen geht das vollständige jeweilige `examData` einschließlich beider Sprachfassungen in den Digest ein.

| Material | SHA-256 |
|---|---|
| U2 gesamt | `1575d7dd9728a2fed7fcb11cf53dc195ab084452777742c22c5d81b92153f177` |
| linear-algebra-u2-closing-task-products | `b32153f370b3dd30e5d1644b83d02429d125bed932260fcafce5e4251de6a496` |
| linear-algebra-u2-closing-task-inverses | `bd9d5215eb1583f18a311d3a954f36fd4825cdd7c9c715c1527e6409f97f07db` |

| Ziel-ID | profileFingerprint |
|---|---|
| `ce200b4c-a5b2-5f46-a0fb-fea12cd4f131` | `sha256:5994d1bc5afed001164cb9e58e742ab0d9db227ae2c01e48dbedd0c3bdd8a851` |
| `ca5fadbe-bc02-5b8f-93f6-260d282567d6` | `sha256:b56f56664979bcb032df0c444c6e80c29939b750429dd6ed68d4301e745280c5` |
| `1e5dd502-17e1-515f-b70a-635c2bbe0f1c` | `sha256:c84337d33cac456bef020a5f58d24a9ecdf50e7dde80dbeb72306d19bbf5aab0` |
| `2110ccc4-c980-5557-8ed4-ae8c058f107d` | `sha256:959f921e486e63553dc9c668c6ad9fe7828d4956478351c551d818c27985fecb` |
| `d78472df-ce6a-5946-a9e8-b03ab6f81082` | `sha256:2c140b6580d0f973cce44fb51a15c4dafda71a5731805d6dae3c77a5d37a2dde` |
| `abab02f7-cb47-594a-b28c-ba6186ffbd77` | `sha256:8cebf8bda40ba37127ce4204c9c30573f3dfecb135ca39772961310d5d80437b` |
| `ea1467ac-faf5-5f0e-aaa2-cebefc12c2da` | `sha256:615c56b66d3c39709ac5f203b70578e5d08b1221c5158a7345a18f488a4c730f` |

Dies ist eine unabhängige KI-Lesung. Sie vergibt keine individuelle Lernleistung, dokumentiert keine menschliche Prüfung und ersetzt keinen beobachteten Kursdurchlauf.
