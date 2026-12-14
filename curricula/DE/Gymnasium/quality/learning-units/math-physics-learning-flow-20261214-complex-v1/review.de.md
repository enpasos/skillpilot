# Zweite Fachprüfung der komplexen Zahlen

**Alle vier Dateien sind inhaltlich freigegeben.** Unabhängige KI-Nachprüfung am 14.12.2026 auf Grundlage von `45f3b6a700`. Ich habe die deutschen und englischen Aufgaben vor dem Vergleich mit den Lösungen selbst gerechnet und die Einwände zur ersten Fassung erneut geprüft.

| Datei | Unabhängige fachliche Freigabe | SHA-256 der geprüften Bytes |
|---|---|---|
| `complex-core-20261214-v1/author-assessment.json` | 14.12.2026 · GK und LK, vier Leistungen in DE und EN | `b03d7e87c4c0c85443cda31d6e1c5ada40a5aa79a9461c04d7f467f41b92c1ca` |
| `complex-matrix-20261214-v1/author-assessment.json` | 14.12.2026 · nur LK, Herleitung und allgemeines Kriterium in DE und EN | `3e3de1b7c8c81a9fb418bc748270ff922a056e2521f1a7d3813c5ee54c1edcb5` |
| `math_complex_c11.de.json` | 14.12.2026 · nur LK, Inhalt und Ursprung | `a38c6e282ae16203388eeccb9773abc6f98f766878b5406a8f28409af434ec67` |
| `math_complex_c11.en.json` | 14.12.2026 · nur LK, Inhalt und Ursprung | `669a88db2ef34cd8ba337c87d38aaf6552265dca5e9adf5bfb4e7e100051e7ea` |

## Gemeinsamer Abschluss

- **Gleichung.** $(z-3)^2=-16$ liefert $3\pm4i$ und die an der reellen Achse gespiegelten Punkte $(3,4)$ und $(3,-4)$. Das Beispiel aus v2 wurde ersetzt. Die Lösungsformel mit Diskriminante $-64$ ist gleichwertig. Nur eine Lösung genügt auch bei richtiger Achse nicht.
- **Produkt.** $cw=-1-4i-3i^2=2-4i$. Bei der Komponentenformel muss der Beitrag der imaginären Faktoren erkennbar sein. Das Endergebnis allein reicht nicht.
- **Division.** $w\bar c=-4-2i$, $c\bar c=2$, also $w/c=-2-i$. Der hergeleitete Kehrwert genügt ebenfalls. Den Zähler allein zu berechnen verfehlt das Ziel.
- **Geometrie.** Das Produkt führt nach $(2,-4)$, der Quotient nach $(-2,-1)$. Die Drehung um $-135^\circ$ mit Faktor $\sqrt2$ und ihre Umkehr mit $+135^\circ$ und $1/\sqrt2$ folgen aus der Lage von $c$. Für $c=0$ kollabiert die Multiplikation zum Ursprung, die Division ist undefiniert. Beide Punkte müssen eindeutig zugeordnet sein. Die Verschiebungen $(1,-7)$ und $(-3,-4)$ genügen ebenso wenig wie nur ein Bild. Eine beschriftete Skizze zählt. Der Zusatz folgt aus $\bar u=1/u$ genau bei $|u|=1$.

Jeder fehlende Kern begrenzt auf 12 von 16 BE bei Schwelle 13. Ein einmaliges $-1+3=3$ bei konsequenter Weiterarbeit kostet höchstens einmal 0,5 BE. Selbst ohne Achse und Zusatzbeweis bleiben damit mindestens 14,5. Die vier beanspruchten Ziele sind durch diese Leistungen gedeckt. Der Kurs erwirbt dadurch keinen Matrixnachweis.

## Vertiefung und Karte

Die Spalten zu $d=-2+3i$ sind die Bilder von $1,i$, also $(-2,3)$ und $(-3,-2)$. Am Vektor $(1,-2)$ folgt $(4,7)$. Die begründete Vierteldrehung und die Komponentenrechnung sind gleichwertig. Ohne Spaltendeutung bleibt der erste Teil bei null, selbst bei richtiger Probe. Mit vollständigem zweiten Teil sind dann höchstens 2 von 4 BE möglich.

Der erste Spaltenvektor legt den Faktor $a+bi$ fest. Sein Produkt mit $i$ erzwingt $(-b,a)$ rechts. Umgekehrt ergibt die Matrix auf $(x,y)$ genau $(ax-by,bx+ay)$, die Komponenten des Produkts für jeden Punkt, einschließlich des Nullfaktors. Ein einziger schlüssiger Vergleich beider Darstellungen reicht. Nur eine Richtung bringt höchstens 0,5 BE, zusammen höchstens 2,5 bei Schwelle 3. Wer durch $a^2+b^2$ teilt, muss den ausgeschlossenen Nullfall nachtragen. Eine vollständige Begründung ohne Zahlenprobe und mit einem kleinen Rechenfehler bleibt mit mindestens 3 BE bestanden.

Die beiden Sprachfassungen der Karte fragen am anderen Faktor $2-i$ nach dem Bild von $i$. Es ist $1+2i$, also die Spalte $(1,2)$. Die Karte übt genau den Schritt am Ziel `eda8580e`. Sie verrät den allgemeinen Beweis nicht.

## Erreichbarkeit und Grenzen

Die Freigabe setzt den geprüften Lernweg voraus. Am Matrixziel `eda8580e` stehen die algebraische Multiplikation `9a0987cd` und die Basisbilder `8dc2c87a` direkt davor. Über die Basisbilder sind Matrix-Vektor-Produkt und Punktbilder gesichert. Die zwei Fragen nach der erzwungenen Spalte und ihrer Wirkung zerlegen den Transfer in konkrete Schülerhandlungen. Für den Beweis genügen das Einsetzen von $1$ und $i$ sowie das Ausmultiplizieren am allgemeinen Punkt. Formale Beweistheorie, Matrix-Matrix-Produkte, Determinanten und Polarform sind dafür entbehrlich. Der allgemeine Beweis begründet hier AB III nach Hessen, S. 21 und 23. Q4.3 auf S. 52 beschränkt die Matrixdarstellung auf den LK.

Die erste Fassung der Kernaufgabe wiederholte eine ältere Gleichung. Die zweite verwendet eine neue Gleichung. Die ausgetauschte Illustration zeigte zusätzlich eine Matrix-Matrix-Multiplikation ohne entsprechendes Vorwissen. Die vier Freigaben in der Tabelle betreffen nur die genannten Aufgaben und Karten. Die neue Zeichnung und das Lernziel wurden getrennt geprüft.

Die unabhängige Rechnung untersuchte 6.561 mögliche Halbpunktebewertungen im Kern und 25 im Zusatz. Davon bestehen 210 bzw. 6. Von 14.641 ganzzahligen Matrizen mit Einträgen zwischen −5 und 5 erfüllen genau 121 das Kriterium, darunter die Nullmatrix. Der alte Abschluss bleibt ein eigener Nachweis. Menschliche Erprobung und Vergleich mit Abiturleistungen stehen aus.
