# M8-Pilotinventar für Lineare Algebra und Physik im hessischen Grundkurs

Der CI-Bericht erfasst den eigenständigen Kurs Lineare Algebra und das Angebot Physik im hessischen Gymnasium bei ausschließlicher Auswahl der Sekundarstufe II und des Grundkurses. Er veröffentlicht pro Angebot die erwarteten und inventarisierten Einheiten sowie die Anzahl der didaktisch abgenommenen Einheiten. Die beiden fachlichen Kontrollen prüfen einzelne Leistungsansprüche. Für eine vollständige didaktische Abnahme fehlen weitere Einheitenprüfungen. Der Pilot vergibt keinen numerischen Reifegrad. [M8-Kriterien und Abnahmefälle](../concept/curriculum-quality-and-human-trial.md#sec-qa-unit-quality-m8)

| Umfang am 13. Dezember 2026 | Katalog- oder Sichtwurzel der Einheiten | Inventarisierte Einheiten | Unter einer Einheit platzierte atomare Ziele | Prüfungsziele mit Material für den harten Prüfmodus | Didaktisch vollständig abgenommen |
|---|---|---:|---:|---:|---:|
| Lineare Algebra | `a8a56fa9-3f55-57fc-ab16-963750ebce0e` | 21 | 190 | 36 von 36 | 0 |
| Hessen Gymnasium Physik Sek II GK | `physics-root` | 95 | 404 | 95 von 96 | 0 |

Die Kurskennung der Linearen Algebra ist die im globalen und lokalen Manifest registrierte Landschaft `3bdc6a37-9468-50ab-aee4-0a6180db477b`. Im Schulangebot verwendet der Bericht den Schlüssel der vorhandenen Inventarisierung der auswählbaren Kurse, `7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a|DE-HE|SekII|-|GK`. Die Repository-Angebotsdaten und die Kursfilter bestimmen die zulässigen Schulwahlen. Die Abgleichregel der Lernersicht ermittelt aus den registrierten Physiksichten die Sicht `de-he-gym-sekii-physics-gk`. Bei gemeinsamer Auswahl von Sek I und Sek II gibt es für den hessischen Grundkurs eigene Angebote mit G8 und G9. Der Pilot umfasst die ausschließliche Sek-II-Wahl ohne Dauermodell. [Angebotsinventar](https://github.com/enpasos/skillpilot/blob/main/app/scripts/reportMathPhysicsNativeInventory.ts) · [Lernersicht](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/composition-views/physik/de-he-sekii-gk.view.json)

Im JSON stehen Eltern, Kinder, eigener Zielbestand, Einstieg und die 63 in der Schulprojektion platzierten Vorbereitungsziele an ihrer jeweiligen Einheit. Die sichtseitig allgemein als `prerequisiteOnly` markierten Ziele werden separat gelistet. Ihre Rolle allein belegt weder ihre Platzierung noch ihre Auswahl durch den persönlichen Lernstand. Das zusätzliche Physikziel `64b30d2e-cbe1-55d8-915a-a050d736b96e`, „Nuklidkarten und Zerfallsreihen auswerten“, steht unter `outsideUnitGoalIds`. Die Einheiten sind mit den verwendeten Zielen, ihren Voraussetzungen und den darauf bezogenen Prüfungsausgaben verbunden. Zu den Prüfungszielen nennt der Bericht Freigabestatus, Punkte, Bestehensgrenze, Materialbindung und offene Freigabegründe. Ein Materialeintrag weist die fachlichen Voraussetzungen zum Start der Prüfung noch nicht als individuell erfüllt aus.

Die Prüfrouten der hessischen E.1 weisen zusätzlich die vier Pflichtteile des Einheitenabschlusses, zwei freiwillige Aufgaben und das im Kindabschnitt bedingt verfügbare individuelle Angebot aus. Die vier Pflichtteile werden mit den hinterlegten deutschen und englischen Materialfassungen verglichen. In Lineare Algebra lassen sich die 36 Prüfungen anhand ihrer IDs bei den zugehörigen Einheiten verfolgen.

## Was eine bestandene Aufgabe belegt

### Physik im hessischen Grundkurs

Die **Messung** `cd182a3c` verlangt ein eigenes Protokoll und ein Zeit-Ort-Diagramm. Wer Pause, Fahrtrichtung und den steileren Abschnitt mit Rücksicht auf die Messgenauigkeit erklärt, kann diese Aufgabe vollständig lösen, ohne eine Geschwindigkeitsfläche auszuwerten. Für die Fläche entsteht dabei kein Nachweis. Die [Probe mit gespeichertem Lernstand](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-motion-v1/stored-state/README.md) prüft auch den Wechsel von Kurs und Land.

Die **Fahrt des Kameraschlittens** `092df3f3` prüft die Fläche gesondert. Bei 8 s wechselt die Richtung. Die Beiträge +8, +8, −2 und −4 m ergeben vom Startort −5 m aus den Umkehrort 11 m und den Endort 5 m. Der Ort hat sich um 10 m geändert, der Zähler zeigt 22 m Strecke. Wer trotz richtigem Endort auf einem Zählerstand von 10 m besteht, erreicht höchstens 8 von 12 Punkten. Dasselbe gilt beim Auslassen der gerichteten Flächenbilanz. Zum Bestehen braucht es 10 Punkte.

Die [frühere Fassung der Messung](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-motion-v1/m8-pilot/measurement-before-split.json) bleibt als historische Kontrolle erhalten. Damals enthielt sie eine Teilaufgabe mit den Rechteckflächen +4, 0 und −3 m und den Ortsmarken 8, 8 und 5 m. Der Status war `needs_review`. Der Bericht trennt diese Fassung unter `historicalPractice` vom heutigen Angebot. Nur die aktuelle Fassung zählt im Inventar. [Geprüfte Fassungen und Ergebnisse](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-motion-v1/m8-pilot/signed-area.successor.actual.json)

Die zusätzliche Kontrolle an `f13ca187` bleibt bestehen. Dort liefern −0,25 m und +2,25 m zusammen 2 m Ortsänderung bei einer Strecke von 2,5 m. Ohne Flächenbilanz bleiben höchstens 16 von 20 Punkten bei einer Bestehensgrenze von 17. Die geometrischen Lösungen belegen keine symbolische Integration.

### Lineare Algebra

Im Kurs Lineare Algebra zeigt eine gelöste Darstellungsmatrixaufgabe die Darstellungsmatrix. Für Signalkompression gibt es im separaten U14-Abschluss sieben Kriterien. Bei vollständigen Pseudoinversen und ausgelassener Kompression bleiben dort 14 von 20 bei einer Schwelle von 17. Die Kontrollrechnung vergleicht auch zwei tatsächlich rekonstruierte Signale und deren quadrierte Fehler 272 und 1379. [Kontrollrechnungen](https://github.com/enpasos/skillpilot/blob/main/app/scripts/lib/m8PilotControls.ts)

## Bericht erzeugen

Im Verzeichnis `app/` erzeugen die folgenden Befehle den geprüften Bericht.

```bash
npm run test:m8-pilot
npm run report:m8-pilot
```

Der zweite Befehl erzeugt `tmp/m8-pilot/inventory.json` im Repository. Mit `-- --output DATEI` lässt sich ein eigener Ausgabepfad setzen. Die reguläre CI veröffentlicht das geprüfte JSON als Artefakt `m8-pilot-inventory`. Uneindeutige oder fehlende Angebotsbindungen, leere Inventare, ungültige Einheitenbäume und Änderungen am fachlich geprüften Material der Kontrollfälle führen zum Abbruch. Für weitere Länder, Kurse oder Hochschulangebote ist der Geltungsbereich zu erweitern. Eine zentrale Vergabe benötigt zusätzlich die aktuellen unabhängigen didaktischen Nachweise pro Einheit und Lernweg. [Auswertung](https://github.com/enpasos/skillpilot/blob/main/app/scripts/reportM8PilotInventory.ts)
