# U5 · Zweite unabhängige fachliche Lesung

Am 13. Dezember 2026 hat Lesung B die fünf Verständnisziele zu Ax=0 und Ax=b in den deutschen und englischen Unterrichtsmaterialien gelesen. Die folgenden Lösungen wurden aus den Aufgabenstellungen ermittelt und anschließend mit den veröffentlichten Musterlösungen und Rastern verglichen. [Bilinguale Kursdatei](../../json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json) · [Bildprüfung](u5-visuals.md)

## Handlungen und Voraussetzungen

| Verständnisziel | Eigene Probe am Unterricht | Fachliche Anforderung an den Einstieg |
|---|---|---|
| Pivotspalten und Rang `a3faa9ea` | Im 3×4-Lehrbeispiel ist die dritte Originalzeile zweimal die erste minus die zweite. Nach der Elimination bleiben die Pivots 1 und −3. Spalten 3 und 4 sind frei. Bei vollständig verschwindendem Spaltenrest muss man dieselbe aktive Zeile zum nächsten Spaltenrest mitnehmen. | U1 liefert umkehrbare Zeilenschritte. Über den U4-Nullraum sind die homogenen Lösungen und ihre unveränderte Bedeutung nach der Elimination verfügbar. Die neue Leistung betrifft rechteckige Matrizen mit weniger Pivots als Spalten. |
| Basislösungen `6cd0f3be` | Im selben U wählt man die freien Koordinaten einzeln durch (1,0) und (0,1). Rückwärtseinsetzen ergibt (−1,1,1,0) und (−5,−2,0,1). Ein Kernvektor mit freien Werten s,t ist genau die Linearkombination mit diesen Gewichten. | Das vorherige Ziel entscheidet, welche Variablen frei wählbar sind. Mit beliebigen zwei Kernvektoren ist ihre geforderte Normierung noch nicht nachgewiesen. |
| Reduzierte Stufenform `4e361263` | Das F im Lehrbeispiel hat die Zeilen (1,5),(−1,2). −F bestimmt die Pivotkoordinaten der beiden Basislösungen. Weil die Pivotspalten gerade an erster und zweiter Stelle stehen, kann man die zweireihige Einheitsmatrix direkt daruntersetzen. Bei verschränkten Spalten muss man stattdessen jede Zeile der Nullraummatrix an ihre ursprüngliche Koordinatenposition setzen. | Benötigt werden die elementaren Zeilenoperationen, das Normieren der Pivotzeilen und das Freiräumen oberhalb eines Pivots. Die Basislösungen erklären die Bedeutung von −F und I. Zur Berechnung von R braucht man keine zuvor selbst berechnete Matrixinverse. |
| Allgemeine Lösung `0340b3b5` | Beim Lehrbeispiel ist b₃=2b₁−b₂ notwendig. Für b=(2,1,3) liefert p=(3,1,0,0) eine Lösung. Für jeden Kernvektor v löst p+v dieselbe Gleichung, und für jede beliebige Lösung x ist x−p im Kern. | Die U4-Lösbarkeit und die vorherigen U5-Ziele liefern getrennt die Existenzbedingung und alle homogenen Richtungen. Der neu zu lernende Schritt ist die vollständige Übersetzung zwischen einem inhomogenen System und dieser Familie. |
| Rangfälle `51a51fa2` | In der 3×2-Beispielmatrix erzwingen die zwei Pivots für jede lösbare rechte Seite genau eine Lösung. Die 2×3-Beispielmatrix erreicht jede rechte Seite mit einer frei wählbaren Koordinate. Bei der 3×4-Matrix mit Rang 2 kommen je nach rechter Seite null oder unendlich viele Lösungen vor. | Die vollständige Lösung trennt Erreichbarkeit von Eindeutigkeit. Für die Schlussfrage im quadratischen Fall braucht man aus U2 den Zusammenhang von vollem Rang, Invertierbarkeit und Eindeutigkeit für jede rechte Seite. |

## Vergleich mit der Originalprüfung

Im veröffentlichten MIT-Quiz 1 vom 1. März 2010 verlangt Aufgabe 1(a), aus einer gegebenen vollständigen Lösung die reduzierte Matrix und die transformierte rechte Seite zurückzugewinnen. Aufgabe 2(a) fragt ausdrücklich nach sämtlichen speziellen Lösungen und der Beschreibung des ganzen Kerns. Aufgabe 3 verlangt für eine rechteckige Matrix mit vollem Zeilenrang Aussagen über Erreichbarkeit, Anzahl der Lösungen sowie Spalten- und Nullraum. Die zugehörigen MIT-Lösungen bestätigen diese Anforderungen. SkillPilots beide Papiere prüfen verwandte Schritte anhand anderer Matrizen und Parameter. Das MIT-Blatt enthält zusätzliche Aufgaben, darunter eine Blockmatrix in 2(c). Die Papierlänge und eine Gleichwertigkeit des gesamten Examens sind durch diese drei inhaltlichen Vergleiche nicht bestimmt. [MIT-Originalprüfung](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/e9bbec7a9a25a87715e8edd75e21d7b9_MIT18_06S10_exam1_s10.pdf) · [MIT-Lösungen](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/b7efef974f7a2c8b5c925f5ea8fc9152_MIT18_06S10_exam1_s10_sol.pdf)

## Eigene Lösungen beider Abschlüsse

**Basislösungen und R.** Für die erste Matrix liefern R₂←R₂+2R₁ und R₃←R₃−R₁ die beiden unteren Zeilen (0,2,2,−4) und (0,2,2,q). R₃←R₃−R₂ macht daraus zuletzt (0,0,0,q+4). Die dritte Spalte bietet in der verbleibenden dritten Zeile keinen Pivot. Bei q=−4 hat die Matrix Rang 2 mit Pivotspalten 1 und 2. Sonst hat sie Rang 3 mit Pivotspalten 1, 2 und 4. In diesem Fall ist ausschließlich Spalte 3 frei. Im ersten Fall ist die dritte Ausgangszeile gerade 3R₁+R₂. Da die Schritte rückgängig gemacht werden können, bleibt die gesamte homogene Lösungsmenge erhalten.

Bei q=−4 ergeben sich für die freien Werte x₃=s, x₄=t zunächst x₂=−s+2t, dann x₁=5s−6t. Die beiden normierten Basislösungen sind also (5,−1,1,0) und (−6,2,0,1). Für q≠−4 muss t=0 sein. Damit bleibt nur die erste Basislösung. Die Zeilen von R lauten (1,0,−5,6), (0,1,1,−2), (0,0,0,0). F hat die Zeilen (−5,6), (1,−2). Die Zeilen der Nullraummatrix lauten (5,−6), (−1,2), (1,0), (0,1). Für den Rückwärtsfall sind die einzigen möglichen Einheitszeilen in den angegebenen Basislösungen die Positionen 2 und 4. Die Pivotpositionen sind 1 und 3. Die Matrix mit Zeilen (1,−3,0,4),(0,0,1,−5) liegt in reduzierter Stufenform und schickt beide vorgegebenen Vektoren nach null.

**Allgemeine Lösung und Rangfälle.** Die dritte Zeile der zweiten Prüfmatrix ist zweimal die erste minus dreimal die zweite. Die rechte Seite muss daher b₃=2b₁−3b₂ erfüllen. Dieselbe Relation lässt beim erfolgreichen Eliminieren eine Nullzeile zurück, und die zwei anderen unabhängigen Gleichungen lassen sich dann lösen. Für b=(4,1,5) liefert die zweite Gleichung x=1−3z, die erste danach y=−1−z. Somit erhält man genau (1,−1,0)+t(−3,−1,1). Jede Einsetzung funktioniert, und für jede Lösung folgt bei t=z genau diese Darstellung. Bei erster Komponente null ergibt sich t=1/3, also (0,−4/3,1/3). Die Gerade enthält den Ursprung nicht, da b≠0. Dagegen hat b=A(1,1,1)=(4,4,−4) genau die Familie (1,1,1)+t(−3,−1,1).

Eine 4×6-Matrix hat höchstens vier Pivots. Bei einer 5×3-Matrix mit Rang 3 ist der Kern {0}, und R besteht aus I₃ über zwei Nullzeilen. Jede erreichbare rechte Seite hat genau eine Lösung und jede unerreichbare keine. Eine 2×4-Matrix mit Rang 2 erreicht ganz R². Ihre zwei freien Variablen geben für jede rechte Seite unendlich viele Lösungen. In der 3×3-Aufgabenmatrix ist r=2 kleiner als m und n. Eine rechte Seite ohne Lösung ist (0,0,1). In der Parametermatrix ist nur bei t=4 die zweite Zeile ein Vielfaches der ersten. Sonst erzwingen zwei Pivots in zwei Variablen den Kern {0}. Für b im Bild gibt es genau eine Lösung, außerhalb keine. Die 4×4-Matrix mit vier Pivots ist invertierbar, hat R=I₄ und trivialen Kern und erlaubt genau eine Lösung für jede rechte Seite.

## Zwei unabhängige Anwendungsfälle je Verständnisziel

Lesung B erhielt zuerst nur die zehn bilingualen Aufgabenstellungen. Die folgenden Ergebnisse wurden vor dem Lesen der Erwartungen festgehalten. Danach wurden Zahlen, Begründungen und zulässige Alternativen mit den Erwartungen beider Sprachen verglichen.

| Aufgabe | Unabhängig ermittelte Lösung oder Gegenprobe |
|---|---|
| `late-pivot` | Zuerst die zweite Originalzeile verwenden, ihr Doppeltes von der dritten abziehen. Bei h≠2 hat die Treppe Pivots in 2 und 4, sonst nur in 2. Frei sind jeweils 1,3 bzw. 1,3,4. Eine Spalte ohne möglichen Pivot verbraucht keine Zeile. |
| `design-staircase` | Eigene Konstruktion mit Zeilen (0,1,2,0), (0,1,2,1), (0,1,2,−1). Subtraktion der ersten von den beiden unteren Zeilen und Addition der zweiten zur dritten zeigt die verlangten Pivots 2 und 4. Die ursprüngliche dritte Zeile ist zweimal die erste minus die zweite. Die reversiblen Zeilenoperationen erhalten den gesamten Kern. |
| `three-free-coordinates` | x₁,x₃,x₅ sind frei. Es folgen x₄=2x₅ und x₂=3x₃−4x₅. Den Einheitswahlen entsprechen e₁, (0,3,1,0,0), (0,−4,0,2,1). Bei (2,−1,3) erhält man (2,−15,−1,6,3). Eine freie Wahl bestimmt alle übrigen Koordinaten eindeutig. |
| `recover-normalization` | Keiner der ursprünglichen Vektoren hat die geforderte Einheitswahl. (p+q)/2=(3,1,−1,0) und (p−q)/2=(2,0,−1,1) liegen durch Linearität im Kern und haben die richtigen freien Koordinaten. Diese sind zugleich die Gewichte jedes gesuchten Vektors. |
| `interleaved-rref` | Die beiden Zeilen von R sind (0,1,3/2,0,13/2) und (0,0,0,1,−3). Die Lösungen für die freien Spalten 1,3,5 sind e₁, (0,−3/2,1,0,0) und (0,−13/2,0,3,1). Für die letzte liefern die Originalzeilen −13+12+1=0 und −6+6=0. |
| `recover-rref` | Frei sind die Spalten 2,4,5. Die beiden Pivotgleichungen lauten x₁−2x₂+3x₄=0 und x₃−2x₄+4x₅=0. Alle drei Vektoren erfüllen beide Gleichungen. Die freien Variablen zeigen, warum es keine zusätzliche Pivotgleichung gibt. |
| `recover-fiber` | Die dritte Zeile ist zweimal die erste plus die zweite. Genau b₃=2b₁+b₂ ist möglich, weil die beiden anderen Zeilen zwei Pivots haben. Damit ist k=2, x₃=t und x=(−3,2,0)+t(7,−3,1). Durch Einsetzen und anschließendes Zurücklösen mit t=x₃ folgen beide Richtungen. |
| `multiple-conditions` | b₂=2b₁ und b₃=−b₁ sind zusammen notwendig und hinreichend. Die geforderte Ebene ist (3,0,0)+s(0,1,0)+t(−1,0,1). Beim neuen Aufpunkt (2,0,1) wird der zweite Parameter t−1. Der Ursprung scheitert an b≠0. |
| `rank-transition` | Für h≠−1 hat die Matrix zwei Pivots, somit für jede rechte Seite unendlich viele Lösungen mit einer freien Variablen. Für h=−1 bleibt Rang 1 bei zwei freien Variablen. Dann erreicht etwa (0,1,0) den Zielvektor (1,0), und (0,1) ist wegen der Nullzeile unerreichbar. |
| `tall-to-square` | Die oberen beiden Zeilen erzwingen Rang 2. Die rechte Seite (2,1,1,1) hat als einzige Lösung (1,1). Die rechte Seite (0,0,1,0) ist unerreichbar, denn schon die oberen beiden Zeilen erzwingen dort x=0. R ist I₂ über zwei Nullzeilen. Nach dem Streichen gilt R=I₂. Der Kern bleibt {0}, und jede rechte Seite des neuen zweidimensionalen Zielraums ist nun eindeutig erreichbar. |

Alle zehn Erwartungen stimmen mit diesen Lösungen überein. Beim Konstruktionsfall, beim Aufpunkt und bei den Beispiel-Rechtsseiten lassen sich fachlich richtige Antworten mit anderen Zahlen als im Erwartungstext prüfen.

## Welche Einzelleistungen ein Bestehen voraussetzt

Für die folgenden Rechnungen wurde jeder nicht genannte Schritt als vollständig richtig gewertet. Eine Obergrenze für vollständige Auslassung ist von einer ausdrücklich erlaubten Teilleistung zu unterscheiden.

| Abgabe | Erreichbare Punkte | Folgerung |
|---|---:|---|
| Papier 1, keine Elimination zur Treppe, allenfalls Pivotpositionen genannt | 11,75/15 | Unter 12. Der sichtbare erste Schritt wiegt 3,25. Eine gültige andere Zeilenreihenfolge oder Skalierung verdient dieselben Punkte. |
| Papier 1, keinerlei Arbeit zur Vorwärtsreduktion, kein R und keine Ableitung von N aus F | 11,25/15 | Unter 12. Das Rückwärtsbeispiel allein schließt diese Lücke nicht. |
| Papier 1, richtige R-Angabe und Ableitung von N aus F, aber keine Schritte zur Reduktion der Pivotspalten dokumentiert | 13,5/15 | Bestehen möglich. Die Summe belegt die schriftliche Dokumentation dieses einzelnen Verfahrens nicht zwingend. Auch ohne den gesamten separaten Rückwärtsfall sind 13,75/15 möglich. |
| Papier 1, nur erste Richtung bekannt, keinerlei Bearbeitung der zweiten Richtung, der Vollständigkeit des Kerns oder von F→N | 10,75/15 | Unter 12. Für korrekte einzelne Teile dieser Kriterien sind ausdrücklich Teilpunkte möglich. Ein Gesamtpass bescheinigt keine fehlerfreie zweispaltige Nullraummatrix. |
| Papier 2, nur die konkrete rechte Seite geprüft, ohne allgemeine Bedingung, deren Notwendigkeit und deren Hinreichendheit | 10,75/13 | Unter 11. Die isolierte Zahlenprobe ergibt höchstens 0,25 von 2,5. |
| Papier 2, keine der beiden Folgerichtungen für die vollständige Familie gezeigt | 10,75/13 | Unter 11. Wer eine Richtung an beliebigen Parameterwerten zeigt, kann mit sonst vollständiger Arbeit bereits 11,75/13 erzielen. Beide Schlüsse zusammen sind nur an einer entsprechenden Bearbeitung überprüfbar. |
| Papier 2, voller Zeilenrang oder voller Spaltenrang im jeweiligen Rechteckfall vollständig unbeantwortet | je 10,75/13 | Unter 11. Wer die zwei gegebenen Größen bloß abschreibt, bekommt für den fehlenden Schluss keine Punkte. Eine richtige Teilfolgerung kann die Grenze erreichen. |
| Papier 2, eigenständige quadratische Schlussfrage ausgelassen | 12,75/13 | Der Einzelbefund „R=I, trivialer Kern, eindeutige Lösung für jede rechte Seite, invertierbar“ ist am ausgewiesenen Schritt oder in einem eigenen Transfer nachzuweisen. |

Bei der normierten ersten oder zweiten Sonderlösung führt ein konsequentes anderes Eliminationsverfahren zum gleichen Ergebnis. Eine nachweislich vollständige andere Erzeugerfamilie sichert den Kern, während ihre Normierung an den verlangten freien Einheitswahlen gesondert prüfbar bleibt. Beim affinen System funktioniert beispielsweise auch x=(0,−4/3,1/3)+s(3,1,−1). Mit s=1/3−t beschreibt diese Wahl dieselbe Familie. Wer nur x=(1,−1,0) einsetzt, hat die Gültigkeit für beliebige Parameter und die Vollständigkeit noch offen. Die Einmalregel für einen kleinen Rechen- oder Vorzeichenfehler und die Folgefehlerregel bleiben in beiden Papieren ausdrücklich anwendbar.

Im Stand `4b14858ee0` lieferten beim ersten Papier alle übrigen Kriterien zusammen noch genau 12/15, wenn sämtliche Arbeit zur Vorwärtsreduktion fehlte. Das zweite Papier ließ die Prüfung ohne Bearbeitung des vollen Zeilenrangs mit 12/13 passieren. Die neuen Gewichte ändern die Reichweite künftiger Nachweise. Für frühere Bescheinigungen gilt die damalige Ausgabe.

## Unterricht, Karten und späterer Anschluss

Im überarbeiteten Pivotbeispiel bleibt nach dem ersten Schritt in der vierten Spalte das Paar −3 und h−6 stehen, also bleibt der Rang unabhängig von h zwei. Bei der ausdrücklich veränderten zweiten Zeile fällt er für h=6 auf eins. Beim Kern ist die Summe der beiden speziellen Lösungen (−6,−1,1,1) ein gültiges Beispiel eines Kernvektors mit zwei freien Einsen. Das neue RREF-Beispiel hat die Pivotspalten 1 und 3. Die beiden angegebenen Vektoren (−2,1,0,0) und (−7,0,2,1) ergeben in den ursprünglichen Zeilen jeweils null.

Für die drei proportionalen Gleichungen im Lehrtext der allgemeinen Lösung müssen b₂=2b₁ und b₃=3b₁ zugleich gelten. Bei b=(2,4,6) und x₂=4 ist t=2 und damit x=(−1,4). Für die neue Parametermatrix zu den Rangfällen gilt bei k≠0 nur die eine Bedingung b₃=0, bei k=0 zusätzlich b₂=0. Das zeigt, was sich bei denselben Matrixabmessungen ändern kann.

Die tatsächlichen Voraussetzungen unterstützen unterschiedliche Handlungen. U5 kann die Reduktion eines bestehenden U mit den lokal geübten Zeilenoperationen vorführen. Die Begriffsverbindung zwischen vollem quadratischem Rang und Invertierbarkeit wird im Rangziel und in Papier 2(f) gebraucht. Erst beim linken Nullraum in U6 verlangt die dortige Aufgabe ausdrücklich, dieselben Operationen an der Einheitsmatrix mitzuschreiben. An der konkreten U6-Matrix ist (2,−1,1) ein solcher Zeilengewichtsvektor, denn zweimal die erste minus die zweite plus die dritte Zeile ergibt die Nullzeile. Die neue U2-Voraussetzung deckt diese zusätzliche Technik dort ab.

Alle sechs Karten wurden in beiden Sprachen nachgelesen. Rang als Pivotzahl, die freie Einheitswahl, die Pivotblockform, die affine Familie und die zwei verschiedenen Aussagen über vollen Rang werden jeweils kurz abgefragt. Die Karten erwarten weder eine vollständige Parameteruntersuchung noch die beiden Richtungen des Beweises für eine konkrete Lösungsfamilie. Die sechs Karten haben in beiden Sprachen dieselben IDs und Herkunftsziele. [Deutsche Karten](../../json/us_skillpilot_linear_algebra_u5_deck.de.json) · [Englische Karten](../../json/us_skillpilot_linear_algebra_u5_deck.en.json) · [Einzelentscheidungen](../recall/decisions.json)

## Früherer Abschluss und neue Ausgabe

Beide frühere U5-Ausgaben wurden direkt aus dem damaligen Katalog `4b14858ee0` mit der Produktionsfunktion `AssessmentMaterialRevision.of` gelesen. Die früheren Aufgaben-, Raster- und Gesamtfingerprints stimmen jeweils auch mit `604cefa02b` überein. In einem isolierten Spring/H2-Lauf prüfte der Integrationstest 18 frühere Ausgaben für 16 Prüfungsziele. Ein synthetischer alter U5-Erfolg an 12/15 bzw. 11/13 blieb mitsamt exakten Revisionswerten lesbar. Erst ein neuer, separat erfasster Erfolg auf der aktuellen Ausgabe fügte einen neuen Beleg hinzu. Der vorhandene Mastery-Wert blieb jeweils 1. Die drei Klassen VerifiedExamPassIntegrationTest, AssessmentMaterialRevisionTest und CompletionCatalogTest liefen zusammen mit 23 erfolgreichen Tests ohne Auslassung. [Historische Ausgaben](../../../../../../backend/src/test/resources/linear-algebra-assessment-editions.csv) · [Integrationstest](../../../../../../backend/src/test/java/com/skillpilot/backend/service/VerifiedExamPassIntegrationTest.java)

## Gelesene Buchseiten

In den beiden tatsächlich gerenderten Büchern liegen die fünf U5-Fachziele und die beiden Aufgaben auf den physischen Seiten 76–88 (DE) und 64–76 (EN). Die zehn Abbildungen wurden zusätzlich an ihren tatsächlichen PDF-Platzierungen kontrolliert. Die Treppe, zwei normierten Richtungen, das Ablesen von −F, die beiden parallelen Geraden und das Konsistenzbeispiel erscheinen in der jeweiligen Sprache. Im RREF-Beispiel auf Seite 81 (DE) und 69 (EN) ist von zwei **Arten** von Zeilenoperationen die Rede. Der anschließend gezeigte Weg hat drei einzelne Schritte. Beide Aufgabenblätter geben die neu geprüften Teilanforderungen und die Schwellen 12/15 bzw. 11/13 wieder. Zur fachlichen Prüfung der einzelnen Bewertungsregeln wurde zusätzlich das Katalograster gelesen.

Die erste PDF-Fassung schrieb im Titel der verlinkten Vorlesung 7 eine Formel als rohen TeX-Quelltext aus. Die korrigierten PDF-Seiten 77 (DE) und 65 (EN) zeigen dort die Gleichung Ax=0 als gesetzte Formel. Die SHA-256-Werte der unabhängig geöffneten PNG-Ausschnitte lauten `356177160637161e096bd5ba2531ccd6f3acf652a0bb00e31679dcab581421aa` und `b601229fc5c59b162d1535d6fad08b7070019a675f155775e8352d586675245e`. Reproduktion mit PyMuPDF und 2,5-fachem PDF-Maßstab, horizontal von 19 bis 438 Punkten, vertikal von drei Punkten vor bis 13 Punkte nach der oberen Kante des ersten Textblocks mit „Lecture 7“. Die Pixelprüfung betrifft die tatsächlich ausgegebenen Buchseiten.

Ein separater vollständiger Lauf des vorhandenen Claude-MCP-Integrationstests prüfte beide Modi, je 190 abgeschlossene Ziele, 36 Prüfungen und 117 verifizierte Karten. Alle vier Fälle der Klasse waren erfolgreich, ohne Überspringen. Der Materialhash über 211 Knoten und 38 Deckdateien der festgeschriebenen Laufkopie war `b163b57fe39aad7b3568473534ad5773f6067ce43b7ebe61b5d9cf111df94a53`. Dieser technische Durchlauf verwendet synthetische Lernkonten und einen Testtreiber zur Bewertung.

## Bindung der Lesung

Die Katalogdigests verwenden kompaktes UTF-8-JSON mit sortierten Objektschlüsseln und unverändertem Unicode. Der Gesamteintrag enthält die zehn U5-Knoten in Katalogreihenfolge. Für jede Prüfung wurden die ursprünglichen `examData` in `4b14858ee0` und die aktuelle Ausgabe einschließlich der Texte und Raster beider Sprachen gelesen. Die Fingerprints binden den geprüften fachlichen Inhalt der fünf Profile. [Native Profile](u5.jsonl)

| Gegenstand | SHA-256 |
|---|---|
| 10 U5-Knoten, aktuelle Fassung | `f11d956deaf9c3e273b628d3f4ff3e74054f105675254d2e4ce567bdf0869e7a` |
| `linear-algebra-u5-closing-task-special-solutions` vor dieser Überarbeitung | `a50aa96345b9a94708d884930c9220cddf05902eea95f6a9f9de2cef33bb2e8f` |
| `linear-algebra-u5-closing-task-special-solutions` aktuelle Fassung | `12bb6ec0523bfd8be89fdf30cb1da95ae2ce25cf4f3b4f037c2340ef3713fe4f` |
| `linear-algebra-u5-closing-task-complete-solution` vor dieser Überarbeitung | `47f7891a94a4a5d9fb4c2fd0506013d0f97cd7efd417d967a9b504e8574eee88` |
| `linear-algebra-u5-closing-task-complete-solution` aktuelle Fassung | `6a5474a26b7d2ee2901aed0c1f0a1f27996a15975c0dbb86026036ba5ed40d86` |
| Kartendatei DE, Dateibytes | `23125b173267488592ff87160d3da7aa924a6bd5510fcaabbd9a93946d6a4c0d` |
| Kartendatei EN, Dateibytes | `4f913f4b3ef1051e14851ca25b02ee377d9ac352ad9979ca4ebe40352941fd2e` |

| Ziel-ID | profileFingerprint |
|---|---|
| `a3faa9ea-7ee2-59cb-9071-8ce11758795a` | `sha256:87af158eb68b5f3735263e598363b6415c234278874ad46bf625fcd18e90d682` |
| `6cd0f3be-960f-57c8-9385-676b2cae65e9` | `sha256:731bc9d2c490c90ea73905942205ba00369db72858f4e641424d0b497484d5b5` |
| `4e361263-14a5-5100-a819-7607d88a0f1f` | `sha256:9da759b64edc0e97f98a513691744f999d44d2006d0ef7794af8642e0cfaf170` |
| `0340b3b5-2b1c-5663-86b5-0ae8033eb626` | `sha256:617d0b61f5d41a40f00206faf7f280b7eb386f2c895331590d16928e6a0dfd52` |
| `51a51fa2-ecfb-52d2-8e70-32b1fcd9d3ad` | `sha256:cb6d2d0592dd80e6b1e734ed03f1be12e214016ced1c5740ab37231535a6abc2` |
