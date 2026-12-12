# Erneute fachliche Prüfung der Klausur „Komplexe Zahlen sicher anwenden“

Prüfbeginn am 12. Dezember 2026 um 05:29:07 MEZ.

**R2 ist für alle fünf beanspruchten Ziele in dieser Fassung erfüllt.** Das Urteil gilt für die deutsch- und englischsprachige Aufgabe mit der zugehörigen Lösung und Bewertung. Die Korrektur schließt den zuvor gefundenen Fall, in dem eine Person Bildpunkte durchgehend mit Verschiebungsvektoren verwechseln und trotzdem bestehen konnte. Es handelt sich um ein unabhängiges KI-Fachurteil. Eine Erprobung mit Lernenden und eine menschliche Abnahme stehen außerhalb dieser Prüfung. Das Urteil begründet keine rückwirkende Anerkennung.

## Geprüfte Eingaben

| Datei in `verschiebung/` | SHA-256 |
|---|---|
| exam/candidate.json | `2c1aa33827b06eb95731c4bd74e1a9b2a9e481c6ddd5538cc071d32defaae616` |
| exam/draft_v3.md | `41d423fda46572a8a2cdeba87ae468f554e4fe06ffff7b6f49bb4ecc9ce81741` |
| exam/solution_v3.md | `09ac2c56ad4541f86af4b5b165a9a13c07b6d88bb2398cfe26f006597b1b8290` |
| accessible.json | `f83f261cc40f25c9a45f821e0d42029d713fd5229e87aac322a718c4a781de72` |

Für diese Nachprüfung wurden ausschließlich die vier angegebenen fachlichen Eingaben verwendet. Maßstab sind AGENTS.md §§ 2.4 und 2.5 und die gültigen Regeln der Graph Definition § 13.3. Das Ziel `a8525adc-fad3-53f5-953f-213bd37b09e8` wurde für die Projektion mit `KnowledgeContextIndex` nur im Speicher durch den Kandidaten ersetzt. Ich habe die Rechnungen, die fachlichen Anforderungen in beiden Sprachen und die Folgen möglicher Fehlvorstellungen für die Bewertung überprüft.

## Nachweise je Teil

| Teil und Ziel | Eigene Kontrolle und Urteil |
|---|---|
| 1 · `5922affd` | $(z+3)^2=-4$ liefert beide Lösungen $-3\pm2i$, also $(-3,2)$ und $(-3,-2)$. Gleiche erste und entgegengesetzte zweite Koordinate ergeben die Spiegelung an der reellen Achse. Beide Lösungen mit Herleitung und Punkten sind unverzichtbar. Eine einzige Lösung trotz richtiger Achse ergibt 0 BE. **Trägt.** |
| 2 · `9a0987cd` | $(-1+i)(3+i)=-3-i+3i+i^2=-4+2i$. Die Algebra muss zeigen, wie der Anteil aus $i\cdot i$ verarbeitet wird. Die äquivalente Komponentenrechnung genügt. Ein korrektes Endergebnis ohne geeigneten Rechenweg oder ein beharrliches $i^2=1$ ergibt 0. **Trägt.** |
| 3 · `5ba7b5aa` | $\bar c=-1-i$, $c\bar c=2$, $w\bar c=-2-4i$. Erst die Division durch zwei liefert $-1-2i$. Die Probe $(-1-2i)(-1+i)=3+i$ bestätigt das Ergebnis. Der reelle Nenner und seine Verwendung sind ausdrücklich erforderlich. Alleinige Multiplikation mit $\bar c$ reicht nicht. **Trägt.** |
| 4 · `a7fb1a7a` | Die Punkte sind $(-4,2)$ und $(-1,-2)$. Aus den gleich großen Koordinatenbeträgen im zweiten Quadranten folgen $\arg c=135^\circ$ modulo $360^\circ$ und $|c|=\sqrt2$. Multiplizieren dreht um $+135^\circ$ und streckt um $\sqrt2$, Dividieren dreht um $-135^\circ$ und skaliert mit $1/\sqrt2$. Auch $225^\circ$ ist für die Division korrekt. Beim Wert null des Faktors landen alle Punkte im Ursprung, Division durch null ist auch bei $z=0$ undefiniert. Bildzuordnung, beide begründeten Drehstreckungen und Nullfall gehören zum Kern. **Trägt jetzt.** |
| 5 · `eda8580e` | $d(x+iy)=(-2x+2y)+i(-2x-2y)$. Spalten sind die Koordinaten von $d\cdot1=-2-2i$ und $d\cdot i=2-2i$. Die Matrix liefert für $(2,-1)^T$ den Vektor $(-6,-2)^T$. Wer nur die Matrix nennt oder auf der Deutung ihrer Zeilen als Basisbilder beharrt, erfüllt den Kern nicht. Der Zugang über allgemeine Koordinaten ist bei entsprechender Spaltendeutung gleichwertig. **Trägt.** |

Die Zusatzfrage in 4 vergleicht nun ausdrücklich die Abbildungen für **jedes** $z$. Bei $z=1$ müssen die Faktoren gleich sein. Ist das erfüllt, stimmen die Produkte für alle $z$ überein. Für $u\ne0$ gilt $\bar u=1/u$ genau bei $u\bar u=|u|^2=1$. Für $u=2$ sind die Faktoren $2$ und $1/2$ verschieden, obwohl beide Abbildungen den Ursprung fest lassen. Damit unterscheiden Aufgabe und Lösung den allgemeinen Beweis vom unzureichenden Sonderfall.

## Gegenprobe und Grenzen des Rasters

Eine konstruierte Abgabe löst alle Rechenaufträge korrekt, begründet beide Drehstreckungen einschließlich des Nullfalls und schreibt in Teil 4 ausdrücklich folgende falsche Regel auf.

> Ein Bildpunkt ist immer der Unterschied zwischen Ziel und Start. Ich ziehe also $(3,1)$ ab. Für das Produkt erhalte ich $(-7,1)$ und für den Quotienten $(-4,-3)$.

Hier sind die angegebenen Vektoren richtig ausgerechnete Verschiebungen. Beide verfehlen die verlangten Bildpunkte. Die Abstandsquadrate müssten $2\cdot10=20$ und $10/2=5$ sein, die vorgeschlagenen Paare ergeben $50$ und $25$. Nach dem korrigierten Wortlaut fehlt der Kern in 4 in beiden Sprachen ausdrücklich. **4 + 4 + 4 + 0 + 4 = 16 BE, nicht bestanden.** Die Bedingung auf dem Einheitskreis kann den Teil nicht retten. Die Bildpunkte kosten an keiner anderen Stelle nochmals Punkte.

Weitere Grenzfälle ergeben keine unverdiente Anerkennung.

- Beide Bildangaben fehlen trotz zutreffender Drehstreckungen. Ohne gleichwertigen Beleg in der Abgabe ergibt Teil 4 null Punkte. Ist nur eine Angabe ausgelassen, erlaubt das Raster dies bei sonst eindeutiger Zuordnung. Beide algebraischen Ergebnisse und beide Abbildungen bleiben erforderlich. Eine beibehaltene Fehlvorstellung ist keine Auslassung.
- Wer bei korrektem Ansatz einmal $-3-1=-5$ schreibt und dann konsequent $(-5,2)$ nennt, zeigt dennoch die richtige Zuordnung zum eigenen Ergebnis. Bei sichtbarem Verständnis kostet dieser Rechenfehler höchstens einmal 0,5 BE in 2. Eine ausdrücklich vertretene falsche Regel zum Produkt ist davon zu unterscheiden.
- Eine falsche Regel zum Kehrwert, etwa „durch jede komplexe Zahl teilen heißt mit ihrer Konjugierten multiplizieren“, widerspricht auch der Pflichtleistung in 3 und der begründeten Umkehr in 4, wenn sie trotz der Rechnungen aufrechterhalten wird. Das bloße Fehlen des allgemeinen Beweises für den Einheitskreis betrifft nur die Ergänzung.
- Die drei Ergänzungen in 1, 4 und 5 zusammen kosten bei Auslassung 1,5 BE. Mit allen fünf Kernen sind so 18,5 BE möglich. Die Schwelle von 17/20 entspricht 85 Prozent. Ein fehlender Kern lässt höchstens 16 BE übrig. Auf dem Halbpunktraster erreichen 462 der insgesamt 59 049 möglichen Vektoren mindestens 17 BE, keiner mit einem Nullteil. Das ist eine rechnerische Kontrolle der Gewichtung. Die fachliche Tragfähigkeit ergibt sich aus den verlangten Leistungen und Gegenproben.

## Fach, Sprachen und Reichweite

Der Mathematikkatalog weist die Kompetenzen K1, K2, K4 und K5 aus. Begründungen, Lösungsverfahren, der Wechsel zwischen Zahl, Punkt und Matrix sowie die formale Rechnung passen dazu. L1, L3 und L4 stimmen als Vereinigungsmenge mit den Leitideen der fünf Ziele und mit `coveredStrands` überein. Die Aufgaben reichen vom Rechnen bis zur Herleitung und allgemeinen Begründung. Ein Erfolg garantiert keinen eigenständigen Nachweis jeder einzelnen AB3-Frage, da die allgemeine Einheitskreisbedingung eine Ergänzung ist. Die Matrixdarstellung ist im Graphen ein LK-Ziel. Bei aktivem Kursfilter für einen gespeicherten GK fällt diese Aufgabe daher aus dem Angebot. Eine Prüfung einzelner Länderansichten war nicht Gegenstand der Nachprüfung.

Die Arbeitsaufträge, Ergebnisformen, Zusatzfrage, Gleichwertigkeitsregel, Ausnahmen und Fehlertoleranzen stimmen in DE und EN fachlich überein. Beide Sprachen verlangen die Bildpunkte nun in Teil 4 und bewerten sie nur dort. „Score the points here only“ ist im Kontext der unmittelbar zuvor genannten „image points“ verständlich. „Assess the image points only in this part“ wäre sprachlich eindeutiger. Keine inhaltliche Korrektur erforderlich. Die deutsch- und englischsprachigen Felder des JSON stimmen je Sprache mit den entsprechenden Abschnitten beider Markdown-Dateien überein.

Die Projektion enthält 89 gesicherte gewöhnliche Ziele. Vier beanspruchte Ziele sind direkt erforderlich, die Multiplikation über die Division. **R3 ist für alle fünf erfüllt.** Das benötigte Vorwissen zu Punktdarstellung, Symmetrie, quadratischen Gleichungen, Polarform, Basisbildern und Matrixanwendung liegt im Kontext der Prüfung. Die fünf Ziele haben im vorgelegten Graphen jeweils nur diese abhängige Prüfung und kein weiteres abhängiges Kartenziel. Das Urteil gilt genau für diese fünf Ziele. Es deckt weder die Verschiebung durch Addition und Subtraktion noch alle Voraussetzungen oder ganze Kurse ab. Die Prüfung aller kleinsten zuständigen Einheiten nach R1 und R4 bleibt davon getrennt.

## Grenze des Altpasses nach R5

`accessible.json` enthält unter derselben ID und denselben fünf beanspruchten Zielen noch das alte Raster mit 10/20 zum Bestehen. Schon `q4_1` mit 6 BE für das Lösen und `q4_2` mit 4 BE für die Darstellung genügen. Ein solcher Erfolg liefert keinen Nachweis für Division oder Matrixdeutung. **Das positive Urteil für die neue Fassung darf keinem alten Pass zusätzliche Anerkennung verleihen.** Die alte Leistung bleibt erhalten. Die geänderte Nachweiswirkung erfordert eine neue Prüfungsidentität oder eine überprüfte Bindung, die die alte Bedeutung nachweislich bewahrt. Eine unveränderte ID und dieselbe Zielmenge belegen diese Trennung nicht. Das Urteil umfasst keine Freigabe zur Übernahme des Kandidaten unter der alten Identität.

Prüfabschluss am 12.12.2026 um 05:31:02 MEZ.
