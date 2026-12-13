# M8-Pilotinventar für Lineare Algebra und Physik im hessischen Grundkurs

Der CI-Bericht erfasst den eigenständigen Kurs Lineare Algebra und das Angebot Physik im hessischen Gymnasium bei ausschließlicher Auswahl der Sekundarstufe II und des Grundkurses. Er veröffentlicht pro Angebot die erwarteten und inventarisierten Einheiten sowie die Anzahl der didaktisch abgenommenen Einheiten. Die beiden fachlichen Kontrollen prüfen einzelne Leistungsansprüche. Für eine vollständige didaktische Abnahme fehlen weitere Einheitenprüfungen. Der Pilot vergibt keinen numerischen Reifegrad. [M8-Kriterien und Abnahmefälle](../concept/curriculum-quality-and-human-trial.md#sec-qa-unit-quality-m8)

| Umfang am 13. Dezember 2026 | Katalog- oder Sichtwurzel der Einheiten | Inventarisierte Einheiten | Unter einer Einheit platzierte atomare Ziele | Prüfungsziele mit Material für den harten Prüfmodus | Didaktisch vollständig abgenommen |
|---|---|---:|---:|---:|---:|
| Lineare Algebra | `a8a56fa9-3f55-57fc-ab16-963750ebce0e` | 21 | 190 | 36 von 36 | 0 |
| Hessen Gymnasium Physik Sek II GK | `physics-root` | 95 | 401 | 91 von 93 | 0 |

Die Kurskennung der Linearen Algebra ist die im globalen und lokalen Manifest registrierte Landschaft `3bdc6a37-9468-50ab-aee4-0a6180db477b`. Im Schulangebot verwendet der Bericht den Schlüssel der vorhandenen Inventarisierung der auswählbaren Kurse, `7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a|DE-HE|SekII|-|GK`. Die Repository-Angebotsdaten und die Kursfilter bestimmen die zulässigen Schulwahlen. Die Abgleichregel der Lernersicht ermittelt aus den registrierten Physiksichten die Sicht `de-he-gym-sekii-physics-gk`. Bei gemeinsamer Auswahl von Sek I und Sek II gibt es für den hessischen Grundkurs eigene Angebote mit G8 und G9. Der Pilot umfasst die ausschließliche Sek-II-Wahl ohne Dauermodell. [Angebotsinventar](https://github.com/enpasos/skillpilot/blob/main/app/scripts/reportMathPhysicsNativeInventory.ts) · [Lernersicht](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/composition-views/physik/de-he-sekii-gk.view.json)

Im JSON stehen Eltern, Kinder, eigener Zielbestand, Einstieg und die 63 in der Schulprojektion platzierten Vorbereitungsziele an ihrer jeweiligen Einheit. Die sichtseitig allgemein als `prerequisiteOnly` markierten Ziele werden separat gelistet. Ihre Rolle allein belegt weder ihre Platzierung noch ihre Auswahl durch den persönlichen Lernstand. Das zusätzliche Physikziel `64b30d2e-cbe1-55d8-915a-a050d736b96e`, „Nuklidkarten und Zerfallsreihen auswerten“, steht unter `outsideUnitGoalIds`. Die Einheiten sind mit den verwendeten Zielen, ihren Voraussetzungen und den darauf bezogenen Prüfungsausgaben verbunden. Zu den Prüfungszielen nennt der Bericht Freigabestatus, Punkte, Bestehensgrenze, Materialbindung und offene Freigabegründe. Ein Materialeintrag weist die fachlichen Voraussetzungen zum Start der Prüfung noch nicht als individuell erfüllt aus.

Die Prüfrouten der hessischen E.1 weisen zusätzlich die vier Pflichtteile des Einheitenabschlusses, zwei freiwillige Aufgaben und das im Kindabschnitt bedingt verfügbare individuelle Angebot aus. Die vier Pflichtteile werden mit den hinterlegten deutschen und englischen Materialfassungen verglichen. In Lineare Algebra lassen sich die 36 Prüfungen anhand ihrer IDs bei den zugehörigen Einheiten verfolgen.

## Ergebnisse der fachlichen Kontrollen

- Die platzierte hessische Bewegungsübung `cd182a3c` liefert bei vorzeichenbehafteten Rechteckflächen +4, 0 und −3 m die Ortsmarken 8, 8 und 5 m. Die Übung steht auf `needs_review`. In der freigegebenen Aufgabe `f13ca187` liefert die Geschwindigkeitsfläche über den Richtungswechsel −0,25 m + 2,25 m = 2 m Ortsänderung bei 2,5 m Strecke. Ohne diese Flächenbilanz bleiben selbst mit allen anderen Punkten höchstens 16 von 20, benötigt werden 17. Für symbolische Integration liegt in dieser Abgabe kein Leistungsnachweis vor. [Kontrollrechnungen](https://github.com/enpasos/skillpilot/blob/main/app/scripts/lib/m8PilotControls.ts)
- Im Kurs Lineare Algebra zeigt eine gelöste Darstellungsmatrixaufgabe die Darstellungsmatrix. Für Signalkompression gibt es im separaten U14-Abschluss sieben Kriterien. Bei vollständigen Pseudoinversen und ausgelassener Kompression bleiben dort 14 von 20 bei einer Schwelle von 17. Die Kontrollrechnung vergleicht auch zwei tatsächlich rekonstruierte Signale und deren quadrierte Fehler 272 und 1379. [Kontrollrechnungen](https://github.com/enpasos/skillpilot/blob/main/app/scripts/lib/m8PilotControls.ts)

## Bericht erzeugen

Im Verzeichnis `app/` ausführen:

```bash
npm run test:m8-pilot
npm run report:m8-pilot
```

Der zweite Befehl erzeugt `tmp/m8-pilot/inventory.json` im Repository. Mit `-- --output DATEI` lässt sich ein eigener Ausgabepfad setzen. Die reguläre CI veröffentlicht das geprüfte JSON als Artefakt `m8-pilot-inventory`. Uneindeutige oder fehlende Angebotsbindungen, leere Inventare, ungültige Einheitenbäume und Änderungen am fachlich geprüften Material der Kontrollfälle führen zum Abbruch. Für weitere Länder, Kurse oder Hochschulangebote ist der Geltungsbereich zu erweitern. Eine zentrale Vergabe benötigt zusätzlich die aktuellen unabhängigen didaktischen Nachweise pro Einheit und Lernweg. [Auswertung](https://github.com/enpasos/skillpilot/blob/main/app/scripts/reportM8PilotInventory.ts)

## Fallakten der Linearen Algebra

Der Abschnitt `offerings[].units[].review` folgt den 21 tatsächlichen Katalogeinheiten einschließlich der Kurswurzel und der drei Kursteile. Die nach aktuellem Unterricht, Prüfung und Bildmaterial gebundenen Fallakten U0–U3 enthalten für 26 Verständnisziele die selbstständige Handlung, für jede direkte Voraussetzung den konkreten ersten Einsatz und für sieben Prüfungen die bei ausgelassenen Leistungen erreichbare Höchstpunktzahl. Die Prüfschritte unterscheiden prüfungsentscheidende Leistungen und trotz ihrer Auslassung mögliche Erfolge. Eine zulässige alternative Lösung und die Behandlung eines kleinen Rechenfehlers sind jeder Prüfung zugeordnet. Zwei unabhängige fachliche Lesungen, Synthese, Bildprüfung und zwei verschiedene Anwendungsfälle je Verständnisziel werden gegen die registrierte Ausgabe geprüft. Die Auswertung nennt Autorität, Reviewstatus und Geltungsbereich des jeweiligen Zielprofils. Die acht U3-Profile sind KI-Kandidaten auf E1/G1. [Fallakten und Laufspuren](https://github.com/enpasos/skillpilot/tree/main/curricula/US/MIT_OCW/18.06-aligned/reviews/units)

In U3 enthält die LU-Aufgabe eine Kostenfrage. Mit der bloßen Skalierung beim Verdoppeln sind maximal 12,75 von 16 Punkten erreichbar, benötigt werden 13. Mit dem führenden Faktorisierungsaufwand allein bleiben dagegen 13,5 Punkte möglich. In der zweiten Aufgabe liegen korrekte Zeilenvertauschungen und ein korrekter unterer Faktor bei fehlendem oberem Faktor und fehlender Rekonstruktion ebenfalls bei höchstens 12,75. Die allgemeine Begründung der Gramsymmetrie lässt sich bei korrekten übrigen Leistungen mit 14 Punkten auslassen. Der Bericht hält beide Grenzen einzeln fest. [Fachreview U3](https://github.com/enpasos/skillpilot/blob/main/curricula/US/MIT_OCW/18.06-aligned/reviews/understanding/u3-synthesis.md)

Beide H2-Durchläufe nutzen die veröffentlichten Claude-Coach-Werkzeuge mit einem lokalen Lernkonto. Jede Laufspur enthält die tatsächlich erreichte Zielreihenfolge, die Ergebnisse der 36 Prüfungen, die geübten und verifizierten Karten und die Bindungen an benutzten Katalog und Material. Der Einheitenbericht zeigt Einstieg, Elternöffnungen, die früher erreichten Voraussetzungen, unterbrochene und wiederaufgenommene Prüfungen, unzureichenden Versuch, erfolgreiche Wiederholung und den nächsten erreichten Lernschritt außerhalb des Kartentrainings. Eine technische Rückmeldeanweisung belegt den Ablauf. Die individuelle Erklärung, die eine lernende Person in ihrer Unterhaltung tatsächlich erhalten hat, bleibt bei diesen beiden Läufen offen.

Für den Rückmeldungsnachweis verlangt die Auswertung je Einheit und AutoPilot-Modus einen repräsentativen Fehlversuch mit tatsächlich ausgegebener individueller Erklärung, eingereichter Korrektur, Ergebnis und erreichter Fortsetzung. Eine zweite, vom Beobachter verschiedene Person oder KI beurteilt die protokollierte Punktvergabe, die individuelle Korrektur und die nächste Handlung. Der Bericht weist die Prüfungs- und Materialkennung für jeden beobachteten Modus einzeln aus. Weitere Prüfungen einer Einheit benötigen für Aussagen über ihre konkrete Rückmeldung eigene Beobachtungen. Die technischen Vergleiche zählen keine menschliche Erprobung. Die übrigen 17 Einheiten bleiben bis zu ihren Fallakten offen. Übergeordnete Einheiten benötigen zusätzlich die Abnahme ihrer Kinder.

Der lokale Gradle-Lauf kann neue Ablaufspuren schreiben. Das Ausgabeverzeichnis ist vorab anzulegen. Der Abgleich verwendet die zwei registrierten JSON-Dateien sowie den SHA-256 des tatsächlich ausgeführten Tests in `reviews/units/runs.json`.

```bash
cd backend
mkdir -p /tmp/m8-algebra-traces
SKILLPILOT_M8_WALKTHROUGH_OUTPUT=/tmp/m8-algebra-traces ./gradlew test --rerun \
  --tests 'com.skillpilot.backend.connectors.claude.v1.mcp.ClaudeV1LinearAlgebraWalkthroughIntegrationTest'
```
