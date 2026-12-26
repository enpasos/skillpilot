# M8-Pilotinventar: Physik im hessischen Grundkurs und fachliche Kontrollen

Der CI-Bericht erfasst ein Schulangebot: Physik im hessischen Gymnasium bei ausschließlicher Wahl der Sekundarstufe II und des Grundkurses. Dazu kommen fachliche Kontrollen einzelner Aufgaben aus Physik und Linearer Algebra. Dieses Angebot eines Landes bekommt noch kein M8. Der Bericht zeigt, wie weit es davon entfernt ist. Ob ein Schulkurs ohne Land M8 und M9 hat, steht im [Bericht der Schulkurse](status/school-building-block-quality-status.json). Ob der eigenständige Kurs Lineare Algebra M8 hat, steht im [zentralen Vergabebericht](status/learning-unit-quality-status.json). [Kriterien für M8 und M9](../concept/curriculum-quality-and-human-trial.md#sec-qa-unit-quality-m8)

## Das Physik-Angebot

Der Bericht verwendet den Schlüssel der Inventarisierung der auswählbaren Kurse, `7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a|DE-HE|SekII|-|GK`. Die Abgleichregel der Lernersicht ermittelt dafür die Sicht `de-he-gym-sekii-physics-gk`. Angebote mit gemeinsamer Wahl von Sek I und Sek II (G8 und G9) gehören nicht dazu. [Angebotsinventar](https://github.com/enpasos/skillpilot/blob/main/app/scripts/reportMathPhysicsNativeInventory.ts) · [Lernersicht](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/composition-views/physik/de-he-sekii-gk.view.json)

Für jede Einheit stehen im JSON Eltern, Kinder, eigene Ziele, Einstieg und die in der Schulprojektion platzierten Vorbereitungsziele. Ziele außerhalb jeder Einheit stehen unter `outsideUnitGoalIds`. Zu jeder Prüfung nennt der Bericht Freigabestatus, Punkte, Bestehensgrenze, Materialbindung und offene Freigabegründe. Die Prüfrouten der hessischen E.1 weisen die vier Pflichtteile des Einheitenabschlusses, die freiwilligen Aufgaben und das individuelle Angebot aus. Die vier Pflichtteile werden mit ihren hinterlegten deutschen und englischen Fassungen verglichen. Keine Einheit ist didaktisch abgenommen.

Der zentrale Vergabebericht führt das Angebot als Kontrolle (`schoolControls`). Er ermittelt alle 127 auswählbaren Physikangebote. Geprüft wird nur dieses eine, und abgenommen ist keines. Gegenproben in den Physik-Grundkursen von Hessen und Berlin tauschen zwei Ziele zwischen Einheiten und lösen einen verschachtelten Abschnitt auf. Beide Fehler werden erkannt, auch wenn dieselben Ziele erreichbar bleiben.

## Fachliche Kontrollen

Die Kontrollen rechnen nach, ob eine Aufgabe die Leistung belegt, für die sie steht. Jede ist an den geprüften Wortlaut ihrer Aufgabe, Lösung und Bewertung gebunden. Ändert sich das Material, bricht die Kontrolle ab, bis es neu gelesen ist. [Kontrollrechnungen](https://github.com/enpasos/skillpilot/blob/main/app/scripts/lib/m8PilotControls.ts)

**Messung** `cd182a3c`. Die Aufgabe verlangt ein eigenes Protokoll und ein Zeit-Ort-Diagramm. Wer Pause, Fahrtrichtung und den steileren Abschnitt mit Rücksicht auf die Messgenauigkeit erklärt, kann sie vollständig lösen, ohne eine Geschwindigkeitsfläche auszuwerten. Für die Fläche entsteht dabei kein Nachweis. Die [Probe mit gespeichertem Lernstand](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-motion-v1/stored-state/README.md) prüft auch den Wechsel von Kurs und Land.

**Fahrt des Kameraschlittens** `092df3f3`. Die Aufgabe prüft die Fläche gesondert. Bei 8 s wechselt die Richtung. Die Beiträge +8, +8, −2 und −4 m ergeben vom Startort −5 m aus den Umkehrort 11 m und den Endort 5 m. Der Ort hat sich um 10 m geändert, der Zähler zeigt 22 m Strecke. Wer trotz richtigem Endort auf einem Zählerstand von 10 m besteht, erreicht höchstens 8 von 12 Punkten. Dasselbe gilt beim Auslassen der gerichteten Flächenbilanz. Zum Bestehen braucht es 10 Punkte.

**Frühere Fassung der Messung.** Sie bleibt als historische Kontrolle erhalten. Damals enthielt sie eine Teilaufgabe mit den Rechteckflächen +4, 0 und −3 m und den Ortsmarken 8, 8 und 5 m, Status `needs_review`. Der Bericht führt sie unter `historicalPractice` getrennt vom heutigen Angebot. [Geprüfte Fassungen und Ergebnisse](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-motion-v1/m8-pilot/signed-area.successor.actual.json)

**Beschleunigte Bewegung** `f13ca187`. Hier liefern −0,25 m und +2,25 m zusammen 2 m Ortsänderung bei einer Strecke von 2,5 m. Ohne Flächenbilanz bleiben höchstens 16 von 20 Punkten bei einer Bestehensgrenze von 17. Die geometrischen Lösungen belegen keine symbolische Integration.

**Lineare Algebra.** Die Abschlussaufgabe des Bausteins „Lineare Abbildungen, ihre Matrizen und ein Basiswechsel“ prüft die Darstellungsmatrix, aber keine Kompression. Seit dem 18. Dezember 2026 prüft der eigene Baustein „Kompression in einer guten Basis“ die Kompression mit elf Kriterien. Wer dort alle drei Auswahlen der Koeffizienten auslässt, erreicht höchstens 4 von 10 Punkten bei einer Bestehensgrenze von 8. Die Kontrolle rechnet die tatsächlich rekonstruierten Zeilen nach. In der orthogonalen Basis ergibt die beste Wahl den quadrierten Fehler 52 und die Wahl nach der Größe der Koeffizienten 66. In der nicht orthogonalen Basis hat das beste Paar den Fehler 36 und der beste einzelne Koeffizient den Fehler 381 mit dem Kreuzterm 120. Die Abschlussaufgabe des Bausteins „Einseitige Inverse und Pseudoinverse“ prüft die Messung am Rang-eins-Operator. Dort ergibt sich die Vorhersage (4,4,−7) mit senkrechtem Rest (1,−1,0). Ein anderes Urbild derselben Vorhersage vergrößert das Normquadrat um 2. Wer den konkreten Messfall ganz auslässt, erreicht höchstens 15 von 20 Punkten.

## Bericht erzeugen

Im Verzeichnis `app/` erzeugen die folgenden Befehle den geprüften Bericht.

```bash
npm run test:m8-pilot
npm run report:m8-pilot
```

Der zweite Befehl schreibt `tmp/m8-pilot/inventory.json` im Repository. Mit `-- --output DATEI` lässt sich ein eigener Ausgabepfad setzen. Die reguläre CI veröffentlicht das geprüfte JSON als Artefakt `m8-pilot-inventory`. Uneindeutige oder fehlende Angebotsbindungen, leere Inventare, ungültige Einheitenbäume und Änderungen am geprüften Material der Kontrollen führen zum Abbruch. [Auswertung](https://github.com/enpasos/skillpilot/blob/main/app/scripts/reportM8PilotInventory.ts)

## Frühere Gesprächsnachweise der Linearen Algebra

In der Fassung vom 13. Dezember 2026 war der Kurs Lineare Algebra in 21 Einheiten geschnitten (U0 bis U15 mit U6b, die drei Teile und der Kurs). Für jede Einheit gab es damals eine Abnahme mit Coach-Gesprächen in beiden AutoPilot-Modi und einer unabhängigen Lesung. Keine Prüfung liest diese Aufzeichnungen einzelner Einheiten. Am 18. Dezember 2026 wurden sie deshalb aus dem Ordner [`reviews/units/`](https://github.com/enpasos/skillpilot/tree/main/curricula/US/MIT_OCW/18.06-aligned/reviews/units) des Kurses gelöscht. Beim Commit `c25102b6` sind sie weiter lesbar. Im Ordner bleiben die Aufzeichnungen, an die eine Lesung über ihren SHA-256-Wert gebunden ist. Die beiden Durchläufe durch den ganzen Kurs (`manual.json`, `autopilot.json`, gebunden in `runs.json`) gehen weiter in die Vergabe ein.
