# S1.06 · Was bleibt ohne die Tangente?

Eine Schülerin kann nach der Umkehr eines Wagens den neuen Ort und die gefahrene Strecke bestimmen, auch wenn sie noch keine Tangente zeichnen kann. Dafür bleiben Messung, gleichförmige Bewegung und die Deutung der Flächen im Geschwindigkeitsdiagramm im Kern. Die Momentangeschwindigkeit hat eine eigene Aufgabe und eine eigene Karte.

[Der Prüflauf](check.mts) liest den Katalog und alle 90 Physikansichten. Er erfasst zusammengeführte Kurse sowie gespeicherte Kursprofile in Ansichten ohne eigene Kursangabe. Die 127 unterschiedlichen Konfigurationen enthalten 16 Länder und die landesfreien Ansichten. Der Katalog ohne Ansicht wird gesondert geprüft.

| Im Lernangebot | Konfigurationen | Was wird angeboten? |
| --- | ---: | --- |
| Alle vier Ziele regulär, etwa Hessen und der landesfreie Fachkurs | 48 | Messung, Gleichförmigkeit, Fläche, Momentangeschwindigkeit |
| Tangente nur als Vorbereitung, etwa Berlin in der Sek II und Bayern in der Sek I | 56 | Messung, Gleichförmigkeit und Fläche |
| Nur Flächendeutung regulär, Sachsen und Sachsen-Anhalt in der Sek I | 2 | Fläche |
| Ausschließlich Vorbereitung, etwa Bayern in der Sek II | 8 | Keine eigene Pflichtprüfung |
| Kein Ziel dieser Einheit | 13 | Keine Aufgabe |

Jede der vier Aufgaben prüft genau ein Ziel und setzt nur dieses Ziel unmittelbar voraus. Die frühere Messaufgabe behält ihr Ziel und ihre ID. So bleibt eine bestandene Messung gültig und die Beurteilung einer gleichförmigen Bewegung wird getrennt nachgewiesen.

## Wann wird die Bewegung geprüft?

Ein früher Lernort für eine Voraussetzung kann für die selbstständige Anwendung zu früh sein. Vor der Korrektur hätte die automatische Platzierung in Sachsen die neue Flächenaufgabe im sechsten Schuljahr bei den Farben angeboten. Im Saarland wären die drei neuen Aufgaben in Klasse 9 bei der Brechung erschienen. Die [Kursprobe](../../../../../../../app/scripts/testLearningFlowInventory.ts) prüft deshalb auch nach dem Zusammenführen der Kurse den tatsächlichen Ort der Prüfung.

- In Sachsen steht die Flächenaufgabe bei den Bewegungsgesetzen in Klasse 9. Dort wird auch die gleichförmige Bewegung geprüft, wenn sie ein reguläres Ziel ist. Der Vergleich mit der Tangentensteigung folgt in Klasse 11. Wer erst mit der Sek II beginnt, bearbeitet die vorgesehenen Aufgaben in Klasse 11. Der [sächsische Lehrplan](../../../../input/SN/lehrplan-gymnasium-physik-sachsen-2025.pdf) behandelt die Flächen in Klasse 9 und die vertiefte Kinematik in Klasse 11 (PDF-Seiten 37, 47 und 57).
- Im Saarland stehen die Aufgaben in der Einführungsphase bei „Kraft und Bewegung“. In der reinen Sek I entfällt die Prüfung. In Sachsen-Anhalt gehören die Aufgaben zur Mechanik in Klasse 9 oder beim Einstieg in die Oberstufe zur Wiederholung der Bewegungsdiagramme. In Rheinland-Pfalz stehen sie bei den Bewegungsänderungen.
- Im landesfreien Angebot stehen die Aufgaben in der Einführungsphase, in Hessen direkt nach E.1. Die bisherigen hessischen Teilprüfungen bleiben gültig. In den übrigen Ansichten folgt jede neue Aufgabe direkt auf das geprüfte Ziel. In Bayern wird die vorhandene Messaufgabe in vier Konfigurationen in Ph8.3 sichtbar.

Der Abgleich betrifft die drei neuen Aufgaben. Die früheren Lernorte einzelner Voraussetzungen bei der Optik und die erste eigene Geschwindigkeitsmessung in Klasse 6 in Sachsen bleiben gesondert zu prüfen.

## Wo beginnt die Einheit?

Ein Wagen steht wieder an derselben Marke. Kann er in der Zwischenzeit drei Meter gefahren sein? Mit dieser Frage beginnt der [Einstieg in Bayern und Berlin](../../../../materials/physics/motion-cart.json). Eine Vermutung genügt. Die Lernenden prüfen ihre Idee später an einer eigenen Messung und an der Fahrt des Kameraschlittens.

Der Einstieg gehört jetzt zu 22 der 106 Konfigurationen mit regulären Zielen. Er bleibt in zwölf hessischen Konfigurationen an seinem bisherigen Platz. Hinzu kommen vier bayerische und sechs Berliner Konfigurationen mit einem eigenen Abschnitt für den Wagen. Der [Lernweg zur Fahrt mit Umkehr](../../applications/092df3f3-a556-547b-a9cc-3c50e9bbedc2.md) ist an fünf konkreten Kursansichten geprüft. Die anderen 84 Konfigurationen sind einzeln darauf zu prüfen, ob sie den ganzen Kern oder einen Teil davon brauchen.

Im Fachkatalog liegt die Einheit unter E.1. Bei mehrfach vorkommenden Zielen gilt der jeweils tiefste Lernort. Frühere Verweise und Abschnitts-IDs bleiben bestehen. Die Umstellung der bisherigen deklarierten Piloteinheit steht noch aus.

## Karten

Wer den Wagen beobachtet, erhält zunächst eine Karte zum Zeit-Ort-Diagramm. Mit der gleichförmigen Bewegung kommt eine zweite hinzu. Nach der Flächendeutung folgen zwei weitere. Die [Probe am Kurswechsel](../../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MotionCardCourseIntegrationTest.java) zählt die tatsächlich fälligen Karten mit einem Testkonto.

Für den größeren Mechanikstapel in Bayern zählen in der Sek I 35 Karten, in den stufenübergreifenden Kursen jeweils 72. Bei leerem Lernstand ist keine sofort fällig. Die Frage zu den drei Newtonschen Gesetzen wartet auf alle drei Leistungen. Die Karte zur Tangente gehört erst zur vollständigen Erweiterung. Ein gespeichertes Ergebnis bleibt bei einem Kurswechsel erhalten.

Bei der Zisterne gilt derselbe Grundsatz. Die beiden neuen Karten brauchen ihre eigenen Lernziele. Eine bereits benötigte Vorbereitung kann eine bestehende Karte tragen. So wird in Bayern die Potenzregel für Stammfunktionen vor ihrer Anwendung gelernt. Die Aufnahme des Analysis-Stapels in den Kurs bescheinigt keine Vollständigkeit des übrigen Unterrichts zur Integration.

Die Prüfung an 127 Physikprofilen erfasst 100 Angebote des Mechanikstapels. Außerhalb Bayerns ändert sich bei den bisherigen Karten nur das Angebot der Tangentenkarte in 48 Profilen. Ob weitere Karten in anderen Einheiten zu früh erscheinen, bleibt offen. Der [Filter](../../../../../../../backend/src/main/java/com/skillpilot/backend/service/srs/SrsCardScope.java) gilt nur für die konkret geprüften Fälle.

## Gegenproben

- Der Prüflauf entfernt die Tangente und ihre Aufgabe lokal aus der Einheit. Er prüft die verbleibenden Voraussetzungen, die drei Kernaufgaben, den Einstieg im Katalog und die vier Kernkarten in beiden Sprachen. Die Tangente bleibt als mögliche Vorbereitung anderer Ziele im Katalog.
- Als Kontrolle erhält die Tangente vorübergehend die Kennzeichnung „nur LK“. Der echte Kursfilter muss die Tangentenaufgabe im GK ausblenden und alle drei Kernaufgaben erhalten.
- [Der Generator-Test](../../../../../../../scripts/test_generate_laender_physics_stage_views.py) macht genau die drei Aufgabeneinfügungen rückgängig und prüft die früheren Belege bis W1 an den wiederhergestellten Bytes. [Der Abgleich mit der Quelle in Mecklenburg-Vorpommern](mv-source.actual.json) hält fest, warum die genauere Beschreibung der Flächendeutung weiterhin nur teilweise durch die Sek I abgedeckt ist.

Der Prüflauf zeigt die Zuordnung im Lernangebot. Die fachliche Freigabe der Aufgaben, der vollständige Weg im Coach-Chat und eine Erprobung mit Lernenden werden gesondert geprüft.

Vom Projektstamm aus ausführen

```bash
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-motion-v1/projections/check.mts
python3 -B scripts/test_generate_laender_physics_stage_views.py
```
