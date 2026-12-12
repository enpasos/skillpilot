# Welche Voraussetzungen sind bei der Lieferung schon verfügbar?

Die erste Lieferung braucht an **19 Stellen** ein Ziel aus einer späteren Lieferung. Ein Beispiel ist das Lösen linearer Gleichungssysteme in der analytischen Geometrie. Wer den Schnitt von Ebenen untersuchen soll, braucht deren Koordinatenform. Die Rechenmethode kann in MA1.11 stehen. Für die geometrische Anwendung `27cfa1b3` ist ein späterer Lernort zu prüfen.

Der [Entwurf](plan.json) vergleicht die fünf Lieferungen aus [Abschnitt 3 des Dossiers](https://github.com/enpasos/skillpilot/blob/ab0440ba2c0263612b077db51e518724b5b82c88/docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md) mit der Reihenfolge der 28 Module, 105 Verweisen über Modulgrenzen und den direkten Voraussetzungen von 1.220 zugeordneten Zielen. Er ändert weder den Katalog noch einen Kurs.

## Zwei Module früher bereitstellen

- **Lieferung 2.** PM03 vor PM07 einplanen. In S2.08 gehört zur Bewertung von Energiesparmaßnahmen `aed9161b` schon die elektrische Energieumwandlung `cbb26ed2` aus S3.04.
- **Lieferung 3.** PM04 vor PM09 einplanen. Das Dossier setzt Schall und Tonhöhe aus S4.04 vor die Untersuchung der Schwingung in S4.05. Frequenz und Amplitude lassen sich so am Ton kennenlernen. Diese Reihenfolge ist auf Ebene der Einheiten begründet. Sie erzwingt keine neue fachliche Kante zwischen Einzelzielen.

Alle übrigen Module behalten ihre Lieferung. Auch mit PM07 in Lieferung 3 und PM09 in Lieferung 4 wären die beiden Vorgaben erfüllbar. Der frühere Einstieg erhält die geplanten Termine für Thermodynamik und Schwingungen. Er erfordert eine Korrektur innerhalb von PM03.

## C13 · Das Feldlinienbild vor den Motor setzen

In der Beschreibung von S3.06 steht das qualitative Feldlinienbild bereits. Die zugehörige ID `0f6b798b` liegt bisher in S3.11. Der Motor `eb30189c` braucht dieses Bild, um die Richtung der Kraft zu erklären. Beim Vorziehen von PM03 käme es sogar eine Lieferung zu spät. Deshalb kommt das Ziel im Entwurf in S3.06 nach den Magnetpolen und vor dem Motor. Zum Einstieg gehören auch die Feldbilder eines geraden Leiters und einer langen Spule. Das Berechnen der Flussdichte und die quantitative Leiterkraft bleiben in S3.11. Die [fachliche Gegenprobe zu C9 und C13](../../math-physics-learning-flow-20261212-phase1-v1/annex-c/README.md) begründet, weshalb die Beschreibung von Anziehung und Abstoßung allein nicht genügt.

Die Platzierung ist ein Versuch mit dem vorhandenen Graphen. Von `f778a659` zu `0f6b798b` gilt im Entwurf eine Reihenfolge. Eine zusätzliche Voraussetzung wäre zu weitgehend. Wer die Feldrichtung kennt, muss dafür noch kein Modell der Elementarmagnete erklären. Auch der Motor braucht nur einen Ausschnitt aus dem Ziel zum Feldlinienbild.

**Aufgabe für die Gegenprobe.** Du blickst entlang der Drehachse eines Elektromotors. Links und rechts der Achse siehst du die Querschnitte zweier gleich langer, paralleler Leiterstücke einer Spule. Beide haben den gleichen Abstand zur Achse. Im Luftspalt zwischen dem Nordpol links und dem Südpol rechts ist das Magnetfeld gleichförmig. Links fließt der technische Strom zu dir hin, rechts von dir weg.

1. Skizziere die Feldlinien im Luftspalt. Begründe ihre Richtung und zeichne die Kraft auf jedes Leiterstück ein. Verwende die Regel für die rechte Hand. Der Daumen zeigt in Stromrichtung, der Zeigefinger in Feldrichtung und der Mittelfinger in Kraftrichtung.
2. Erkläre, ob die Kräfte gemeinsam eine Drehung um die Achse bewirken.
3. Was ändert sich, wenn man nur die Magnetpole vertauscht? Was folgt, wenn zusätzlich der Strom umgekehrt wird?

**Auswertung nach dem ersten Versuch.** Im Luftspalt verlaufen die Feldlinien parallel in gleichem Abstand vom Nordpol zum Südpol, also nach rechts. Links wirkt die Kraft nach oben, rechts nach unten. Die Kräfte greifen auf gegenüberliegenden Seiten an. Trotz verschwindender Gesamtkraft entsteht im Bild eine Drehwirkung im Uhrzeigersinn. Der Poltausch allein kehrt beide Kräfte und die Drehwirkung um. Bei zusätzlicher Stromumkehr gilt wieder der ursprüngliche Drehsinn.

Für die aus dem Feldbild begründete Richtung mit korrektem Kraftpaar, den begründeten Drehsinn und die beiden richtig vorhergesagten Umkehrungen gibt es je drei Punkte. Fehlt bei einem Teil die genannte Leistung, gibt es dafür null Punkte. Bei richtigem Kern und ungenauer Darstellung sind zwei Punkte möglich. Ein weiterer Punkt ist für die ausdrückliche Unterscheidung zwischen Gesamtkraft und Drehwirkung möglich. Zum Bestehen sind acht von zehn Punkten erforderlich. „Die Kräfte heben sich auf, also dreht sich nichts“ verfehlt den zweiten Teil. Selbst mit allen übrigen Punkten wären es höchstens sieben.

**Diagnose.** Die unabhängige KI-Prüfung fand im ersten Entwurf einen Lösungsweg ohne Feldlinienverständnis. Die Richtung stand schon in der Aufgabe. Erst nach einem Fehlversuch gibt der Coach in einem getrennten Durchgang die Richtung vor. Gelingt damit die Motorerklärung, liegt eine Schwierigkeit beim Deuten des Feldbildes nahe. Die Hilfe zählt nicht als selbstständige Leistung. Die Momentaufnahme belegt weder das Feld einer langen Spule noch den Aufbau eines Motors. Für den Nachweis am eigenen Aufbau gilt weiterhin die eigenständige Motoraufgabe `e6a89922`.

## Zwei Prüfungen mit unterschiedlichen Fragen

| Vergleich zum Dossier | Spätere Lieferung, beide Fächer | Spätere Einheit oder späteres Modul im selben Fach |
| --- | ---: | ---: |
| Ursprüngliche Zuordnung | 38 | 70 |
| Mit [B10](../../math-physics-learning-flow-20261212-methods-v1/README.md) und [B3/B4](../../math-physics-learning-flow-20261212-methods-v1/analysis/README.md) | 32 | 63 |
| Dazu PM03 und PM04 früher | 32 | 63 |
| Dazu das Feldlinienbild in S3.06 | 31 | 62 |

Das Vorziehen der Module allein löst einen Fall und erzeugt den beim Motor. Im letzten Schritt bleiben 22 direkte Verweise innerhalb der Mathematik und neun von der Physik zur Mathematik. Davon entfallen 19 auf Lieferung 1, vier auf Lieferung 2 und acht auf Lieferung 3. Für Lieferung 4 und 5 liegt kein zugeordnetes direkt verlangtes Ziel in einer späteren Lieferung. Innerhalb einer Lieferung kann die Reihenfolge trotzdem falsch sein.

Die zweite Spalte prüft die Liefergrenze. Die dritte prüft die Reihenfolge im Lernweg. Die Mengen überschneiden sich. Weitere 66 direkte Verweise führen aus der Liste der 1.220 Ziele heraus. 58 führen zu drei Orientierungseinstiegen, sieben zu Prozesskompetenzen und einer aus der Bioelektrizität zur Diffusion in Chemie. Sie bleiben für die Arbeit am konkreten Kurs zu prüfen. Prüfungen, persönliche Kursfilter, Lernerfolge und Rückpfeile der Lernkarte haben eigene Nachweise.

Im Projektstamm prüft der folgende Aufruf für jede Lieferung, welche Ziele bis dahin verfügbar sind. Der Vergleich mit der Fortschrittsanzeige umfasst jedes betroffene Zielpaar samt Einheiten und Liefernummern. Voraussetzung ist der Git-Stand des Dossiers aus PR #462.

```sh
python3 -B curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-current-force-v1/delivery/check_delivery.py --details
```
