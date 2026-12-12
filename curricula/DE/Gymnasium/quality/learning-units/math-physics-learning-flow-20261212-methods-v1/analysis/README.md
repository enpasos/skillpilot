# B3 und B4 · Erst die Änderungsrate deuten, dann den Gesamtbestand berechnen

Ein Sinusmodell mit einer anderen Zeitskala verändert auch seine Ableitung. Genau diesen Schritt braucht man beim Interpretieren periodischer Messwerte und später beim Integrieren. Der [Entwurf](plan.json) verankert ihn bei den trigonometrischen Ableitungen. Für das Integral trennt er die erste Bilanz, ihre Begründung und die Anwendung.

## Sechs Lernziele wechseln im Entwurf die Einheit

Die Position zählt ab 1 in der vorgeschlagenen Liste aller vorhandenen IDs. Die Reihenfolge innerhalb einer Einheit ist ein Vorschlag für die Materialerstellung. Sie fügt dem Lernweg keine Voraussetzungen hinzu.

| ID | Bisher | Vorschlag | Warum hier |
| --- | --- | --- | --- |
| `58d2f963` | MA2.21 | MA2.15b, Platz 5 | Aus Grundableitungen und grafischer Begründung die innere lineare Zeitskala berücksichtigen. Dann bei `6acd79f5` den Ableitungswert deuten. |
| `5042fd2b` | MA2.18 | MA2.18b, Platz 3 | Der erste Flächenaufbau bleibt in MA2.18. Die Rückrichtung aus Tangenten der Integralfunktion folgt dem geometrischen Hauptsatz `90662398`. |
| `23589682` | MA2.18 | MA2.18b, Platz 8 | Nach `a9ed219d` einfache Stammfunktionen auf linear transformierte Exponential-, Sinus- und Kosinusfunktionen übertragen. `d0a9e407` und `58d2f963` liegen zuvor in MM09. |
| `0d21097c` | MA2.18 | MA2.18b, Platz 11 | Die LK-Erweiterung baut auf `23589682` auf und bleibt am Ende der Regelarbeit. |
| `649b673c` | MA2.18 | MA2.19, Platz 1 | Bestimmte Integrale nach der Auswertung über Stammfunktionen bei `b9bbd2a8` aufteilen und zusammenfassen. |
| `23c8b5f9` | MA2.18 | MA2.19, Platz 2 | Nach `b9bbd2a8` Gesamteffekte auswerten. Die erste Bestandsidee mit Anfangswert `ece68088` bleibt in MA2.18. |

MA2.18, MA2.18b und MA2.19 enthalten damit 7, 11 und 11 Ziele statt 12, 8 und 9. MM09 enthält 58 statt 57, MM10 weiterhin 48 und MM13 50 statt 51 Ziele. Gezählt sind die bestehenden IDs vor jeglicher Zusammenführung aus Anhang D. MA2.17 und MA2.20 bleiben unverändert. Innerhalb von MA2.16 liegt `d78946f9` vor `8e1b0d9c`, innerhalb von MA2.19b `0f180645` vor `281e0c6e`. In MA2.21 folgt `d8f1fd06` auf `91311908`. Diese Reihenfolgen berücksichtigen den aktuellen Katalog ohne eine Entscheidung über spätere Zieländerungen.

## Was die Zählung aussagt

Die Messung verwendet die Modulfolge und den ausdrücklich genannten Vorlauf von Geschwistereinheiten im Dossier 1.6. Sie zählt direkte fachinterne Anforderungen mit zu spät eingeplantem Vorwissen. Eine bloße Tabellenposition ist kein solcher Vorlauf.

| Stand | Mathematik | Physik | Gesamt |
| --- | ---: | ---: | ---: |
| Dossier 1.6 mit unveränderten Katalogen | 62 | 8 | 70 |
| Dazu B10 mit `ac25ffe3` in S1.12 | 62 | 7 | 69 |
| Zusätzlich dieser Vorschlag | 56 | 7 | 63 |

Die 1.220 Zuordnungen, 174 Einheiten und 28 Module bleiben erhalten. Von den 104 direkten Mathematikverbindungen mit mindestens einem Ende in MA2.15b bis MA2.21 liegen anschließend 58 statt 56 in einer früheren Einheit, 45 statt 41 in derselben und eine statt sieben in einer späteren. Die Pfeile hier führen vom benötigten Ziel zur Anwendung.

- **Drei liegen jetzt in einer früheren Einheit.** `58d2f963 → 23589682`, `b9bbd2a8 → 649b673c` und `b9bbd2a8 → 23c8b5f9`.
- **Drei liegen jetzt in derselben Einheit.** `58d2f963 → 6acd79f5`, `90662398 → 5042fd2b` und `a9ed219d → 23589682`. Die lokale Reihenfolge muss stimmen. Der Prüfer kontrolliert sie für alle 45 einheiteninternen Verbindungen.
- **Zwei verlieren den Abstand zwischen Einheiten.** `2411b2e9` und `3401d95d` stehen nun an den Plätzen 4 und 3 unmittelbar vor `58d2f963` in MA2.15b. Die Unterstützung durch den Modulvorlauf entfällt. Umgekehrt geht `24f21c0c` der Graphenaufgabe `5042fd2b` jetzt in einer eigenen Einheit voraus.
- **Kein neuer Rückverweis.** Offen bleibt `1511b39a → 46166788` von MA2.17 zur Polynomdivision in MA2.08b. Die [fachliche Gegenprobe](../../math-physics-learning-flow-20261212-phase1-v1/math/needs.md#polynomdivision) zeigt, dass die Division ohne Extremwertaufgabe gelingt. Vor einer Änderung ist aber die spätere Anwendung an der Fontäne zu sichern.

**Material und Lernweg getrennt.** Die neun direkten fachübergreifenden Verweise in dieser Stichprobe haben weiterhin keinen gemeinsamen Modulvorlauf. In den Materialgruppen des B10-Vorschlags wechselt `58d2f963` von Gruppe 5 in Gruppe 2. Damit ist die Vorbereitung für `d18d4190` in S3.13, `ef0f2391` in S3.15 und `b2fb9a25` in S4.05 vor Gruppe 3 vorgesehen, für `215f5558` in S4.08 vor Gruppe 4. Diese vier Terminunterschiede stecken nicht in den sechs oben gezählten Verbindungen. Aus dem Herstellungsplan folgt keine rechtzeitige Bereitstellung im konkreten Kurs.

## Eine Gegenprobe für den Unterricht

Ein Graph zeigt von Minute 0 bis Minute 4 die Gerade $q(t)=2-t$. In einem Versuch zeigt die senkrechte Achse die Temperatur in °C, in einem zweiten den Zufluss zu einem Behälter in Litern pro Minute. Ein negativer Zufluss bedeutet Abfluss. Zu Beginn enthält der Behälter fünf Liter.

1. Was bedeutet die Nullstelle in beiden Versuchen?
2. Wann enthält der Behälter am meisten Wasser und wie viel ist es? Wie viel Wasser ist insgesamt durch die Leitung geflossen?
3. Wie verändert sich der Endbestand, wenn ab Minute 2 kein Wasser mehr abfließt?

**Für die Auswertung.** Nach zwei Minuten beträgt die Temperatur 0 °C. Der Zufluss ist dann null, der Behälter aber mit sieben Litern am vollsten. Das erste Dreieck liefert zwei Liter, das zweite entzieht zwei. Am Ende sind wieder fünf Liter im Behälter und vier Liter haben die Leitung passiert. Ohne Abfluss blieben sieben Liter. Wer am Ende neun Liter erwartet, addiert die Beträge anstelle der gerichteten Änderungen. Wer aus der Nullstelle einen leeren Behälter folgert, verwechselt Rate und Bestand. Die Aufgabe erprobt, ob dieselbe Zeichnung mit unterschiedlichen Achsen richtig gelesen wird. Sie vergibt keinen Lernstand.

## Gegenproben an vorhandenen Prüfungen

- **Zeitskala.** In `d363a3d4` ist für H(t) = 18 + 14 sin((π/20)(t−5)) die Höhe bei 5 s gleich 18 m, die Rate jedoch 7π/10 m/s. Ohne die innere Ableitung ergäbe sich 14 m/s. Die Aufgabe prüft auch einen negativen und einen verschwindenden inneren Faktor. Die allgemeine Produkt- und Kettenregel `cf48c918`, `ae5010cc` bleibt in MA2.21. Ihr Kursbedarf bleibt gesondert zu prüfen.
- **Orientierung.** In `2a371566` ist q(t) = 2−t. Die Integralfunktion hat bei 0, 2 und 4 die Werte 0, 2 und 0. Die beiden Dreiecke heben einander auf. Ihre Summe der Beträge wäre 4. Erst der zweite Graph verlangt die Umkehrung über die Tangentensteigungen. `51801c89` führt von Rechtecksummen bei f(t) = 2t zum geometrischen Hauptsatz, ohne einen Vorzeichenwechsel zu prüfen.
- **Regeln und Anwendung.** In `60418ab7` unterscheiden sich die Fälle mit linearem innerem Faktor und die weiterführenden Potenzen oder die Form f′·exp(f). Diese LK-Aufgabe allein belegt keine eigenständige GK-Prüfung. In `0f18f4e2` sind Gesamtzufluss 136/3 m³, mittlere Rate 17/3 m³/h und mittlerer Bestand im kürzeren Zeitfenster 22 m³ verschiedene Größen. Der vollständige Anwendungsfall passt nach `23c8b5f9`. Prüfungen werden durch diesen Vorschlag nicht umgehängt.
- **Amtlicher Bezug.** Das archivierte hessische Kerncurriculum unter `curricula/DE/Gymnasium/input/HE/upper-secondary/kerncurriculum_gymnasiale_oberstufe-mathematik.pdf` nennt in E.5, S. 33, den linearen inneren Faktor bereits beim trigonometrischen Ableiten. Q1.1, S. 36, verbindet Hauptsatz und transformierte Stammfunktionen und unterscheidet die LK-Erweiterung. Q1.2, S. 37, wendet Integrale auf Bestände und Flächen an. In Bayern beschreibt `curricula/DE/Gymnasium/input/BY/raw/Gymnasium_Mathematik_Jgst_13_eA_Teil1.pdf`, S. 1, M13 1, auch die grafische Rückrichtung und die Gesamtänderung. Das sind fachliche Belege für unterschiedliche Lernorte, keine Vorgabe für alle Länder.

## Weshalb gerade diese Eingriffe

Nur `58d2f963` vorzuziehen lässt 67 Fälle. Bleibt bei der weiteren Korrektur `0d21097c` zurück, entsteht ein neuer Rückverweis auf `23589682`. Auch das Vorziehen von `90662398`, `a9ed219d` und `b9bbd2a8` in MA2.18 erzeugt einen neuen Rückverweis von `b9bbd2a8` auf `31be24f0`. Zieht man dieses vierte Ziel ebenfalls vor, erreicht man mit insgesamt fünf Wechseln denselben Zähler. Dann stehen 16 Ziele in der Einführung und nur vier in MA2.18b. Der Grundschritt zur Auswertung über Stammfunktionen wäre aus der dafür benannten Einheit abgewandert.

Ein Zusammenlegen der zwei Integralblöcke bei gleichzeitigem Vorziehen von `58d2f963` liefert ebenfalls 63. Es lässt nur 173 belegte Einheiten und einen Sammelblock mit 20 Zielen zurück. Die sechs vorgeschlagenen Wechsel erhalten die fachlichen Grenzen. Nimmt man einen einzelnen davon zurück, entsteht jeweils wieder mindestens ein Konflikt. Das ist eine Minimalitätsaussage für diesen Zuschnitt.

## Prüfen

Aus dem Projektstamm mit dem [B10-Plan](../plan.json) und dem Dossier-Commit `ab0440ba2c` in der lokalen Historie ausführen. Optional vergleicht ein zusätzlicher Dateipfad eine Dossierkopie mit dem Original.

~~~sh
python3 -B curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-methods-v1/analysis/check_order.py
~~~

Der [Prüfer](check_order.py) zeigt auch die Verbindungen, die durch einen Wechsel innerhalb derselben Einheit liegen. Er prüft keine Kursprojektion, Lernergebnisse oder tatsächliche Durchführung. Der Vorschlag ändert weder den Katalog noch laufende Lernorte oder gespeicherte Stände.
