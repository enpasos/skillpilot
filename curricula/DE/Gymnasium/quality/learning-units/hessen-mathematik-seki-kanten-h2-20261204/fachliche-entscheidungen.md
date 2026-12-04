# Voraussetzungen in der hessischen Mathematik der Sekundarstufe I

Der Vergleich mit H1 (`17e1d0b5fe`) ergibt 12 Inhaltsziele mit geänderten Voraussetzungen. Drei weitere Datensätze erhalten die aus dem Graphen berechnete Länderliste. Für eines dieser Ziele wurde die Aussage, die ein Gegenbeispiel widerlegen kann, in beiden Sprachen ausdrücklich quantifiziert. Der vollständige Rückvergleich reproduziert den H1-Katalog. [Vollständige alte und neue Listen](requires-changes.actual.json)

## Fachliche Beispiele

- Bei den Wurzelfunktionen lösen Quadratwurzeln und der Funktionsbegriff den Hauptsatz der Differential- und Integralrechnung als Voraussetzung ab. So kann eine zehnte Klasse an Definitionsmenge und Graph arbeiten. G9 behandelt Quadratwurzeln auf S. 30.
- Beim Lesen einer quadratischen Funktion aus ihrem Graphen lassen sich Nullstellen an den Schnittpunkten mit der x-Achse ablesen. Ein Term und der Satz vom Nullprodukt sind dafür keine Voraussetzungen. Bei der Bisektion genügt das Auswerten von Funktionswerten im betrachteten Intervall, unabhängig davon, ob sich ein Term faktorisieren lässt.
- Die vier Beweisziele zu direktem Beweis, Widerspruch, Kontraposition und Fallunterscheidung benötigen die Widerlegung einer Behauptung durch ein Gegenbeispiel jeweils nicht als eigene Vorleistung.
- Für Umkehrfunktionen und Bogenmaß werden eindeutige Zuordnungen vorausgesetzt, beim Bogenmaß auch die Umrechnung von Winkelmaßen. Die zwei Lernwege behalten den Auftakt der Oberstufe am ursprünglichen Listenplatz. Auch bei den übrigen 45 unmittelbaren Nutzern ist sein Listenplatz gleich.

## Entscheidungsgrundlage

Die 84 gemeldeten Kursvorkommen entsprechen 52 verschiedenen unmittelbaren Kanten. Für jede enthält die Tabelle eine Entscheidung, den gedruckten Quellenort, die Begründung und die auf H1 beobachteten Vorkommen in anderen Ländern. Weitere Zeilen betreffen die 19 fachlichen Nutzer der Oberstufenorientierung, die Vorstufen einzelner Ketten und die erwogene Änderung einer Abschlussaufgabe. `KEEP` bezeichnet die beibehaltene Liste. Ein leeres Ersatzfeld bedeutet, dass die alte Kante entfällt. [Einzelentscheidungen](kantenentscheidungen.tsv) · [Lernorte und reguläre Einträge](lernorte.md)

Die hessischen Quellen belegen den jeweiligen curricularen Umfang. Welche Fähigkeiten beim Einstieg schon nötig sind, wurde aus diesem Umfang und dem Leistungsverb des Zieles abgeleitet. Die Seitenzahlen bezeichnen die gedruckten Seiten.

- **G8**: `curricula/DE/Gymnasium/input/HE/lower-secondary/g8-mathematik.pdf`, v.a. S. 18, 20, 24, 27, 29–30, 33, 35–36.
- **G9**: `curricula/DE/Gymnasium/input/HE/lower-secondary/g9-mathematik.pdf`, v.a. S. 22, 24–25, 27, 29–31, 34–38, 40–42, 44–45.
- **K**: `curricula/DE/Gymnasium/input/HE/lower-secondary/kerncurriculum_mathematik_gymnasium.pdf`, v.a. S. 17, 19, 25, 27, 29, 31.
- **L**: `curricula/DE/Gymnasium/input/HE/lower-secondary/leitfaden_mathematik_sekundarstufe_i.pdf`, v.a. S. 26 (Plausibilität im Sachkontext).
- **U**: `curricula/DE/Gymnasium/input/HE/upper-secondary/kerncurriculum_gymnasiale_oberstufe-mathematik.pdf`, v.a. S. 32, 34, 41–42, 46, 48, 51.

## Zurückgestellte Änderungen

Die 19 markierten Kanten bleiben für diesen Stand in der auf H1 verwendeten Form. Vier geplante Änderungen hätten bestehende Statistikziele außerhalb Hessens in ein späteres Halbjahr verschoben. In Berlin und Brandenburg führt die nicht mehr über Voraussetzungen vorgezogene kanonische Phase zu Q3 (Geometrie), obwohl Statistik bereits zu Q2 gehört. Der Einzeltest erhält deshalb die bisherigen Orte. Die Einzelgründe stehen in der Parkliste. H2 beansprucht keine neue Prüfungsabdeckung aus einer vorhandenen Voraussetzung. [Kanten und Gründe](parkungen.md)

## Offene Fragen zum Zuschnitt

- G9 S.35 fordert Standardabweichung, G8 S.24 verlangt Streuung nur qualitativ. `e402f330` verlangt zugleich empirische Varianz und Standardabweichung. Es fehlt ein engeres Ziel für G9 bzw. der qualitative G8-Nachweis. Vorschlag: eigener altersangemessener Zielumfang, oberes Doppelziel unverändert lassen. Statistik-Kritik bleibt unten erreichbar.
- G9 S.30 nennt Heron/Intervallhalbierung bei Quadratwurzeln, aber der kanonische Bisektionsknoten `f40fcaf7` fordert stetige Funktion, Vorzeichenwechselintervall und allgemeine Nullstelle. Vorschlag: reine Intervallschachtelung zur Wurzelnäherung als eigenes unteres Ziel, kein Textwechsel des allgemeinen oberen Zieles.
- G9 S.31 quadratische Gleichungen und Linearfaktoren tragen nicht das allgemeine Faktorisieren ganzrationaler Funktionen `51e80e7b` oder das allgemeine Deuten der Vielfachheiten `71f62cfa`; untere vorhandene quadratische Ziele nutzen. Zusätzliche Kompetenzen nur nach eigener Quelle.
- G9 S.27 und K S.29 tragen Vierfeldertafeln, aber nicht die Konditionierung in `52e57eb5`/508292f2. Für eine enge untere gemeinsame/Häufigkeitstabelle kann vorhandenes Mengen- und Vierfelderziel genutzt werden; bei Bedarf künftig einen eigenen schmalen Nachweis.
- Formale Beweise: Endziffern/Fälle und Irrationalitäts-Widerspruch sind konkrete untere Beweisanlässe, Kontraposition mit Äquivalenzbegründung und vollständige Induktion nicht. Die beiden erstgenannten Beweisarten verbleiben mit passenden elementaren Ketten.

## Berechnete Anwendbarkeit in Bayern

Bei zwei allgemeinen Inhaltszielen (09e85220, e2d56885) und dem gemeinsamen Cluster 10b0bd7c entfällt jeweils DE-BY aus der berechneten Länderliste. Der unveränderte Compiler leitete diese Zugehörigkeit auf H1 aus den Beweisvoraussetzungen und der Vereinigungsmenge der Clusterkinder ab. In keiner der zwölf bayerischen Schulzeit-, Stufen- und Kurskonfigurationen war eines der drei ein reguläres Ziel.

Die amtliche Anforderung bleibt über ihr eigenes Ziel erreichbar. LehrplanPLUS Gymnasium Mathematik, Jahrgangsstufe 5, M5 1.1, gedruckte S. 1, fordert das Prüfen von Aussagen über ganze Zahlen und das Widerlegen mit Gegenbeispielen. Die Quellzeile `abbeb3fa-8b35-5567-a60b-d182256d4465` ist direkt dem Ziel „Aussagen über ganze Zahlen prüfen und mit Gegenbeispielen widerlegen“ (`8d1bb6ce-2433-4637-94ba-3bdc35fa5b10`) zugeordnet. Es bleibt in allen zwölf bayerischen Konfigurationen erreichbar. [Amtlicher Lehrplan, S. 1](../../../input/BY/raw/Gymnasium_Mathematik_Jgst_5.pdf) · [Geprüfte Zuordnung](../../../mapping/DE-BY/gymnasium/bavaria_math_source_extraction_to_canonical_math.review.json)

Alle drei Länderlisten stammen aus dem Ergebnis von `buildApplicabilityCompilation`. Der Vergleich umfasst 1.317 Mathematikziele. Die 14 auf H1 akzeptierten Warnungen bleiben einzeln erhalten, es gibt keine neue Warnung und keinen Fehler. Die vollständigen alten und neuen Listen stehen unter `derivedApplicabilityChanges` im [Katalogvergleich](requires-changes.actual.json).

## Gegenbeispiele und Geltungsbereich

Ein Gegenbeispiel zu einer Allaussage muss deren Voraussetzungen erfüllen und ihre Folgerung verletzen. Der präzisierte DE/EN-Text zu `e2d56885` macht diese beiden Leistungen ausdrücklich prüfbar. Die Bewertung einer falschen Existenzaussage würde eine andere Begründung verlangen. Beide Erstleser fanden diese Grenze im alten Wortlaut unklar. Die eigene Voraussetzung des Ziels bleibt gleich.

Das bestehende Bild zeigt die allgemeine Behauptung über die Teilbarkeit gerader Zahlen durch vier und den zulässigen Gegenfall 6. Der neue Alttext beschreibt dieses Beispiel. Beide Bildkopien sind bytegleich mit der bestehenden Bildprüfung. Gebunden sind ein Bild, ein deutsches Alttextfeld, ein Verständnisprofil mit zwei Fällen sowie je eine Beschreibungs-, Atomaritäts-, Gedächtnis- und semantische Entscheidung. Unter den 68 aktiven Mathematikkarten gibt es keine zugeordnete Karte. Es gibt keine direkt gebundene Prüfung und keinen Rasterpunkt. Die 20 expliziten Ansichtsorte (vier regulär, 16 vorbereitend) und die indirekten Routen behalten ihre Zielkennungen und Quellzeilen.
