# U15 · Komplexe Operatoren und Fourier-Transformation

Ein Fourier-Koeffizient kann aus einem Integral stammen oder aus endlich vielen Messwerten. U15 macht beides selbstständig berechenbar. Für das Integral genügt die orthogonale Projektion aus U8. Für die diskrete Transformation erklären komplexe Einheitswurzeln und das konjugierte Skalarprodukt, weshalb die Fouriermatrix eine einfache Inverse hat und wie die FFT ihre Arbeit aufteilt. [Geprüfte Kursausgabe](https://github.com/enpasos/skillpilot/commit/b7442d99ed608df703c904019d92d4bd254b0e1b)

| Lernziel | Woran die selbstständige Leistung erkennbar ist |
|---|---|
| Komplexe Zahlen | Die Lernenden finden und prüfen sämtliche Lösungen einer Potenzgleichung oder rekonstruieren aus Messwerten eine Menge konjugierter Zahlen. Betrag und Argument spielen dabei verschiedene Rollen. |
| Komplexe Vektoren | Mit konjugierten Skalarprodukten berechnen sie orthogonale Komponenten, konstruieren unitäre Spalten und gewinnen aus der umgekehrten Wirkung die Eingabekoordinaten zurück. |
| Hermitesche Matrizen | Die Identität für das Skalarprodukt eines selbstadjungierten Operators erklärt bei identischen Eigenrichtungen die reellen Eigenwerte und bei verschiedenen Eigenwerten die Orthogonalität der Eigenrichtungen. |
| Fourier-Reihen | Die Projektion auf einen vorgegebenen Funktionenraum liefert seine beste Näherung. Der orthogonale Rest und sein mittleres Fehlerquadrat prüfen das Ergebnis. |
| Fouriermatrix | Die Wirkung auf einzelne Spalten, ihre Orthogonalität und die inverse Transformation verbinden Abtastwerte und Koeffizienten. Werden nur einige Zeilen gemessen, können unterschiedliche Frequenzen identisch erscheinen. |
| Schnelle Fourier-Transformation | Aus den geraden und ungeraden Eingabestellen entstehen kürzere Fourierprodukte. Die gemessenen Ausgabewerte entstehen durch gewichtetes Addieren und Subtrahieren dieser konkreten Teilergebnisse. |

## Einstieg und erste Verwendung

Bei den komplexen Zahlen beginnt U15 mit der skalaren Rechnung. Die charakteristische Gleichung wird benötigt, sobald die Lernenden tatsächlich komplexe Eigenvektoren eines reellen Operators bestimmen. Der Vorher-Nachher-Versuch im Coach-Chat prüfte diese Reihenfolge, die unabhängig erreichbare Fourier-Reihe und die weiterführenden Anwendungen in Teil III. Eine der sechs Wiederholungskarten präzisiert, dass sich bei einem hermiteschen Operator eine orthonormale Eigenbasis **wählen** lässt. Die gespeicherten Kartenergebnisse und Wiederholungstermine wurden in beiden Sprachfassungen geprüft. [Unterrichtslesung und Laufproben](u15-review-a.md) · [Kartenentscheidungen](../recall/README.md)

## Die beiden Prüfungen

In der komplexen Prüfung müssen die vollständige Wurzelfamilie, die Konstruktion des unitären Operators und seine konkrete inverse Wirkung jeweils begründet sein. Für jede dieser Leistungen reichen reine Vorarbeiten bei sonst voller Punktzahl höchstens bis 16,75 von 20. Dasselbe gilt, wenn eine der beiden allgemeinen Folgerungen für Eigenvektoren und Eigenwerte komplett unbegründet bleibt. Die Bestehensgrenze liegt bei 17. Eine ausdrücklich geprüfte Grenzabgabe erreicht sie genau mit korrekten Längen und dem Beweis der Normerhaltung, obwohl die konkrete Orthogonalitätsprobe, Vektorrückkonstruktion und Geradenprojektion fehlen. Wer eine dieser Einzelleistungen beurteilen will, braucht die Abgabe. [Bewertung, zulässige Verfahren und Auslassungsproben](u15-review-b.md)

Im Fourierbogen lässt die vollständig ausgelassene Sechser-FFT noch 16 von 20 Punkten zu. Vor der Überarbeitung waren es 18,5. Eine richtige allgemeine Faktorisierung liefert noch keine Zahlen für die gegebene Messreihe. Für die konkrete Rechnung können Lernende die getrennten Dreiertransformationen als Matrixprodukte oder als Auswertungen des geraden und ungeraden Teilpolynoms angeben. Die Projektion in den Funktionenraum und die Rekonstruktion aus Fourier-Messwerten haben eigene Bewertungskriterien. Einzelne Fragen zur Operationenzahl bleiben kompensierbar.

## Unabhängige Transferaufgaben

Die zwölf Fälle führen unter anderem von einem gemessenen Quadrat zu allen möglichen Einheitswurzeln, von Energiewerten zu einem hermiteschen Matrixeintrag und von den zwei Ausgängen eines Schmetterlings zu den beiden kürzeren komplexen Teilergebnissen. In der Drehmatrixaufgabe sind die Eigenrichtungen aus dem Unterricht bekannt; neue Leistungen sind die Komponenten eines zuvor unbekannten Zustands und die Prüfung seiner transformierten Wirkung. Die Aufgaben sind als KI-Kandidaten auf E1/G1 an beide Buchausgaben gebunden. [Zweisprachige Transferfälle](u15.jsonl) · [Unabhängige Gegenrechnung](u15-transfer-reading.md)
