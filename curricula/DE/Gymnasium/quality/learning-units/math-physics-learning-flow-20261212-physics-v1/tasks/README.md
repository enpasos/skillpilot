# Welche Leistung braucht es zum Bestehen?

Eine richtig berechnete Bahngeschwindigkeit erklärt noch keinen Flächensatz. Ein dunkler Schirm allein zeigt keine Absorption. Der Ort eines einzelnen Treffers verrät keinen Weg durch den Doppelspalt. Die drei Aufgaben verlangen, Beobachtung und Schlussfolgerung auseinanderzuhalten.

Die deutsch- und englischsprachigen Aufgaben, Lösungen und Bewertungsraster stehen im [Physikkatalog](../../../../canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json). Die [früheren Fassungen](catalog-delta.actual.json) bleiben für den Vergleich erhalten. Pro Zeile bedeutet „ohne Kern“ die höchste noch erreichbare Punktzahl, wenn eine der tragenden Leistungen vollständig fehlt.

| Prüfung | Bisher bestanden ab | Jetzt bestanden ab | Punkte je Leistung | Ohne Kern | Sichten mit Angebot |
| --- | ---: | ---: | --- | ---: | ---: |
| `8a1d4093` · Gravitation und Weltbilder | 18/30 | 25/30 | 6, 6, 6, 6, 6 | 24 | 32 |
| `2c195204` · Lichtausstellung | 10/17 | 14/17 | 6, 6, 5 | 12 | 53 |
| `2c3f9ee1` · Materiewellen und Quantencharakter | 18/30 | 25/30 | 8, 10, 6, 6 | 24 | 32 |

Wer eine tragende Aussage ausdrücklich bestreitet und daran festhält, verfehlt die zugehörige Leistung. Ein kleiner Rechen-, Einheiten- oder Beschriftungsfehler bei richtigem Verständnis kostet höchstens einen halben Punkt, einmal und ohne Folgeabzüge. Die [zwölf Gegenproben](counterexamples.json) prüfen diese Unterscheidung am Raster. Ob eine Erklärung den Kern trifft, muss fachlich beurteilt werden. Die Software prüft die übermittelten Punkte.

## Gravitation und Weltbilder · C6

Bisher reichten drei Teile mit 7 + 6 + 5 Punkten. Der Flächensatz konnte ganz ausfallen. Jetzt begründen Lernende im Zentralfeld zuerst, warum der Drehimpuls erhalten bleibt. Aus der Fläche eines kurzen Bahnstücks folgt die konstante Flächenrate $r v_\perp/2$. Bei gleichen Zeitintervallen sind deshalb auch auf einer Ellipse die überstrichenen Flächen gleich. Die Geschwindigkeit darf sich ändern. Am sternfernsten Punkt ergibt sich $0{,}90\cdot33/1{,}10=27$ km/s.

- Bei ähnlichen Ellipsen um dieselbe Zentralmasse skaliert die Beschleunigung einmal mit $\lambda/\mu^2$ und einmal mit $1/\lambda^2$. Bei vierfacher Halbachse dauert der Umlauf acht Jahre. Eine Rechnung allein für Kreise lässt die gestellte Frage offen.
- Der Modellwechsel von Ptolemäus über Kopernikus und Kepler zu Newton verlangt zu erklären, was die Gravitation über die Beschreibung der Bahnen hinaus leistet.
- Zwei entgegengesetzte Kraftstöße ergeben nach einer Sekunde eine Impulsänderung von 2 N s und nach zwei Sekunden wieder null. Gleiche Endwerte lassen eine zwischenzeitliche Änderung zu. Bei der Energie zeigt eine zusätzliche Reibungskraft, wo die Herleitung ihre Gültigkeit verliert.

Unter den 146 vorab gesicherten Zielen liegen alle sieben geprüften Inhalte und das Kreuzprodukt. Das eigene Drehimpulsziel `37f17e7e` steht in zehn der 32 Sichten später. Die Aufgabe führt den Drehimpuls und die Produktregel ein. In der Fachprüfung wurde die Längeneinheit AU in beiden Sprachen erläutert.

## Lichtausstellung · C17

Bisher waren ohne die gesamte erste Station elf Punkte möglich. Jetzt gehören drei Erklärungen zusammen.

1. Unterschiedlich starke Brechung trennt Farben im Raum. Bei schneller Drehung der Scheibe folgen die drei Farben zeitlich aufeinander. Die unabhängige Gegenlese deckte eine Mehrdeutigkeit auf. „Felder“ hätten auch konzentrische Ringe sein können. Die Endfassung nennt drei gleich große Kreissektoren, gleichförmige Drehung und einen festen Beobachtungsort außerhalb der Mitte. Auch ein dunkleres neutrales Grau ist begründbar.
2. Rot und Grün zusammen ergeben Gelb. Hinter Cyan- und Magentafilter bleibt Blau. Beide Ergebnisse brauchen eine Erklärung mit dem jeweils passenden Mischprinzip.
3. Das seitlich sichtbare Licht im Nebel belegt Umlenkung. Die Erwärmung des schwarzen Stoffs zusammen mit der geringen Lichtabgabe stützt die Deutung als Absorption. Beides kann gemeinsam auftreten.

Der Begriff Brechung wird im Auftrag erklärt. Das eigenständige Brechungsziel `6a4c6042` fehlt unter den vier vorab gesicherten Zielen und steht in 13 der 53 Sichten später. Eine zusätzliche Voraussetzung würde hier einen weitergehenden Anspruch stellen.

## Materiewellen und Quantencharakter

Die alte Vorlage verlangte die Bearbeitung eines Falls, lieferte aber keine ausreichenden Falldaten. Die neue Aufgabe enthält drei eigene Modellversuche und eine veränderte Versuchsanordnung. Alle vier Leistungen lassen sich im Chat zeigen.

| Ziel | Gegenprobe |
| --- | --- |
| `dfa53498` | Aus dem Impuls folgen 0,200 nm und bei doppeltem Impuls 0,100 nm. Erst die Verbindung mit dem Beugungsbild erklärt, wofür die Wellenlänge gebraucht wird. |
| `2aa2ef4b` | Das Verhältnis $71{,}0/73{,}4$ ergibt rund 0,9673. Das Photon verliert 3,27 % seiner Energie. Die Erklärung muss auch den gerichteten Impulsübertrag im einzelnen Stoß erfassen. |
| `c5413852` | Auf 20 Treffer entfallen 45, 5, 15 und 35 Prozent. Bei 1 000 Treffern sind es 40, 10, 10 und 40 Prozent. Ein beschriftetes Balkendiagramm mit Maßstab ist auch in Textform möglich. Der nächste Treffer bleibt offen. |
| `c5413852` im Transfer | Nach der Phasenverschiebung sind es 10, 40, 40 und 10 Prozent. Auf einen festen Unterschied der Detektorempfindlichkeit lässt sich die Umkehr nicht zurückführen. Ein lokaler Treffer legt weder einen bestimmten Spalt noch eine klassische Bahn fest. |

Die unabhängigen Gegenlesen führten zur Diagrammaufgabe, zur Gegenprobe mit unveränderten Detektoren und zur ausdrücklichen Trennung von Trefferort und Bahn. Alle drei geprüften Ziele liegen unter den 78 gesicherten Zielen. In Hessen stehen Materiewellen und Compton-Effekt in Q3, die Deutung einzelner Treffer in Q4. In den LK-Sichten der Oberstufe, G8 und G9 steht die Aufgabe daher in „Übungen Q3 und Q4“. Die übrigen acht freigegebenen Vorlagen mit demselben Einstieg sind einzeln zu prüfen. Aus dieser Reparatur folgt keine Freigabe ihrer Inhalte.

## Was die Quellen und Prüfungen tragen

- Der [Quellenabgleich](sources.actual.json) liest 18 Zuordnungsbestände und acht PDF-Seiten. Die hessische Archivfassung `53d3fb0e` enthält die frühere Gravitationsaufgabe samt 18/30-Raster. Der zugeordnete Eintrag `5e4e0a1b` enthält kein eigenes Prüfungsmaterial. Die neuen Versuchsdaten sind für SkillPilot erstellt.
- Das [Kerncurriculum Hessen](../../../../input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf) trägt die fachliche Zuordnung in der E-Phase sowie Q3.2 und Q4.1 auf den PDF-Seiten 42 und 44. Beim [Bildungsplan Baden-Württemberg](../../../../input/BW/BP2016BW_ALLG_GYM_PH_V2.pdf) stützen die Seiten 16 und 17 einzelne Aspekte der Lichtaufgabe. Die hessische Vertiefung G9 8.3c ist fakultativ. Eine bundesweite Pflicht zu dieser konkreten Aufgabe lässt sich daraus nicht ableiten.
- Der [Revisionsnachweis](task-correction.successor.actual.json) bindet jede bisherige und neue Aufgabe samt Raster an den Katalog. Inhaltliche Gegenlesen und konstruierte Fehlantworten stammen von KI-Prüfern. Eine Erprobung mit Lernenden steht aus.

Vom Repository-Stamm aus wiederholen `python3 -B curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-physics-v1/tasks/check_sources.py` und `app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-physics-v1/tasks/check.mts` den Quellen- und Datenabgleich. Der zweite Test prüft auch Zahlen, zweisprachige Felder, historische Bindungen, fehlende und verfälschte Nachweise sowie 90 Sichten in 126 Kurslesarten. Dabei wird nur die Aufgabenfassung variiert. Die [Änderung der Reihenfolge](../c2/README.md) hat ihre eigene Gegenprobe.
