# B10 · Aus einer Messreihe wird ein Modell

Ein Sensor liefert die nächste Zeile einer Messreihe. In der Simulation müssen Lernende sie selbst erzeugen. Dazu lesen sie aus der alten Zeile die benötigten Werte, wenden die Regel an und kontrollieren die neue Zeile. Genau diesen Übergang prüft die [überarbeitete Aufgabe](tasks/README.md).

## Wo die Methode zuerst gebraucht wird

Im Entwurf des Dossiers 1.6 enthält MA5.02 sechs Ziele. Drei behandeln Tabellen und Zellbezüge, drei finanzielle Näherungsaufgaben. Keines verlangt, zwei gekoppelte Größen aus derselben alten Zeile mit festen Parametern weiterzuführen. Eine Zinsperiode lässt sich auch nicht wie ein numerischer Zeitschritt frei verfeinern. Für den Einstieg genügt daher eine kurze Übung zum Kopieren einer Vorschrift mit relativen und festen Bezügen. Die Finanzaufgaben bleiben eigenständig.

Der [Vorschlag für die Reihenfolge](plan.json) lässt die Messreihen in M0.04. Er verlegt die Tabellenmethode `ac25ffe3` mit ihrer Prüfung `3791c574` zur Modellierung in S1.12. Damit liegt das bisher verlangte Reibungsmodell `30ddb2d7` vor der Methode. Die Simulation `761a0879` verbindet anschließend Tabellenverfahren und Luftwiderstand. Ob die Methode selbst eine Herleitung der Reibung voraussetzt, bleibt offen. Bei vorgegebener Beschleunigungsregel gelingt die Rechnung ohne diese Herleitung.

**Getrennte Zählungen.** Bei 1.220 Zielzuordnungen zu 174 vorgeschlagenen Einheiten sinkt die Zahl der zu spät eingeplanten direkten Voraussetzungen von 70 auf 69. Keine kommt hinzu. Sämtliche 28 Module bleiben erhalten. Für die Materialerstellung kommt MM05 vor PM06, PM03 schon in Gruppe 2 vor PM07 und PM04 in Gruppe 3 vor PM09. Damit entfallen zwei Konflikte der ursprünglichen Lieferfolge. Das ist eine Probe am Entwurf. Die Änderung der Prüfung allein lässt in den [realen Lernkarten](boards.actual.json) alle 881 rückwärts gerichteten Pfeile unverändert. Sie ändert keine Einheit oder Voraussetzung.

In 68 Physiksichten liegen Methode, Anwendung und Prüfung als reguläre Ziele vor. Das Reibungsmodell ist dort 64-mal Ziel und in vier bayerischen Sichten Vorbereitung. Das Angebot umfasst 15 Länder und die bundesweiten Kurse. Die [Quellenprobe](tasks/check_sources.py) unterscheidet Hessens E.4 von den verbindlichen Themenfeldern 1 bis 3 (Physik, S. 30–31), Bayerns Profilbereich am NTG, die Zellformeln in Hessen (Mathematik G8, S. 21) und die Zinsrechnung in Baden-Württemberg (Mathematik, S. 26). Daraus folgt keine allgemeine Simulationspflicht.

Der [anschließende Vergleich für B3 und B4](analysis/README.md) nimmt diesen Entwurf als Ausgangspunkt. Sechs weitere direkte Voraussetzungen kommen dort rechtzeitig vor. Auch das ist eine Probe an der Einteilung der Lernziele. Die späteren [Änderungen in Mathematikkursen](../math-physics-learning-flow-20261212-tables-v1/README.md) haben einen eigenen Kartenvergleich.

## Selbstständige Transferprobe für MA5.02

Ein Getränk mit 80 °C kühlt in einem Raum von 20 °C ab. Für die Rechnung gilt $T_{n+1}=T_n+h\,k(20-T_n)$ mit $k=0{,}25$ pro Minute. Baue eine kopierbare Tabelle bis Minute 4 für zwei Minuten und für eine Minute Schrittweite. Zeige die Formeln und prüfe die erste Zeile von Hand. Verdopple anschließend nur $k$ im feineren Raster. Was ändert sich am Modell, was nur an der Rechnung? Prüfe außerdem, ob ein einziger Sechsminutenschritt glaubwürdig ist.

**Für die Auswertung.** Vier Leistungen sind getrennt zu beobachten. Die Formel nutzt den vorigen Zustand und feste Eingaben. Das Kopieren und die Kontrolle stimmen überein. Eine geänderte Eingabe wirkt bei gleicher Formel. Die Erklärung trennt Zeitschritt, physikalischen Parameter und Plausibilität. Bei einer Zahlentabelle ohne Bezüge ist die Methode noch offen. Bei einem Fehler lohnt die Rückfrage, welche Zelle sich beim Kopieren ändern soll.

- Das grobe Raster liefert 80, 50 und 35 °C. Das feine liefert 80, 65, 53,75, 45,3125 und 38,984375 °C. Der kontinuierliche Vergleichswert liegt bei rund 42,07 °C.
- Mit doppeltem $k$ sind es nach vier Minuten 23,75 °C. Die Kühlung ist stärker. Der einzelne Sechsminutenschritt des ursprünglichen Modells ergibt −10 °C. Das Unterschreiten der Raumtemperatur verrät den zu großen Rechenschritt.

Diese Übung ist Material für eine Erprobung. Sie vergibt keinen Lernstand.

## Nachvollziehen

Aus dem Repository mit dem Dossier-Commit aus PR #462 in der lokalen Historie prüft `python3 -B <dieser Ordner>/check_order.py` die Zuordnungen, Modulfolge und den Prüfungsstand. Die ursprüngliche Fassung bleibt als Vergleich erhalten. `app/node_modules/.bin/tsx <Phase-1-Ordner>/compare-boards.mts --methods` vergleicht den Stand dieser Lieferung mit `51229f13c9`. Spätere Änderungen an Lernorten haben eigene Vergleiche.
