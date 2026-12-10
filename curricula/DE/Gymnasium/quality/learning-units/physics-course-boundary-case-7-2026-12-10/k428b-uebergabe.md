# Übergabe von KK3(b) an K428b, Fall 8

Stand 10. Dezember 2026. Gegenstand der Prüfung war die auf `4e6c9ade9d` aufgebaute gemeinsame Katalogkopie für die Fälle 7 und 8. Die Leitung hat Fall 8 mit der eigenen Abschlussaufgabe an K428b gegeben. Fall 7 wird einzeln gebaut. Die zwei vorgeschlagenen Lernleistungen und Karten sind Entwürfe für die nachfolgende Modellierung.

## Lernleistungen und Bestandsanrechnung

| Leistung | Beobachtbare Leistung | Karte als Vorschlag |
|---|---|---|
| Gemeinsame Ergebnisse | Zu mehreren Paaren von Messeinstellungen die Häufigkeit gemeinsamer Merkmale bestimmen und mit einer bereitgestellten Grenze für lokale Modelle vergleichen. Erklären, weshalb ein einziges Paar mit entgegengesetzten Ergebnissen diese Einordnung offenlässt. | Welche zusätzliche Information braucht man gegenüber der Antikorrelation eines einzelnen Paars? Antwort: gemeinsame Statistiken über mehrere Einstellungspaare und eine Vorhersage des Vergleichsmodells. |
| Lokale Ergebnisse | Bei fester eigener Einstellung und variierter entfernter Einstellung die Verteilung der an einer Station verfügbaren Ergebnisse berechnen. Erklären, weshalb sich die Wahl der entfernten Einstellung ohne Austausch der Ergebnislisten nicht aus der lokalen Liste ablesen lässt. | Was müsste eine Station für eine über die Einstellungswahl kodierte Nachricht vor dem Austausch der Listen sehen? Antwort: eine von der entfernten Einstellung abhängige lokale Verteilung. Für die Verschränkungsvorhersage bleibt sie gleich. |

`b9fcbad4` kann konstruktgleich die Einordnung der gemeinsamen Ergebnisse tragen. Für die zweite Leistung eine vorhandene passende ID mit gültiger Aufgabenbindung suchen. Der Katalogabgleich fand keine. Das Einzelphotonenziel `aef1e312` deutet unterdrückte Koinzidenzen an den Ausgängen eines Strahlteilers. `b05da028` behandelt das Messproblem. Ein eigener neuer Knoten für die lokale Auswertung erscheint deshalb begründet. Für ihn ist eine eigene Entscheidung über die Rolle nötig.

Bestehende Einzelergebnisse und gespeicherte Pläne zu `b9fcbad4` weiter mit ihrer ursprünglichen ID und Bewertung lesen. Die neue Leistung darf nur nach einem konkreten alten Teilnachweis angerechnet werden, der lokale Verteilungen bei fester eigener und wechselnder entfernter Einstellung unterscheidet. Aus einer bestandenen alten Sammelaufgabe allein ergibt sich dieser Nachweis nicht. Die Bestandsanrechnung je tatsächlicher Prüfquelle sowie das Verhalten beim Öffnen, Fortsetzen und Speichern historischer Pläne sind in K428b zu messen.

## Amtliche Träger

- Baden-Württemberg. Die gegen `b9fcbad4` gebundenen Zeilen 3.4.6 (8) und 3.6.6 (9) tragen die Erklärung der Lokalitätseigenschaft eines zusammengesetzten Systems und ihrer quantenphysikalischen Grenze. Die benachbarten Zeilen zur Realität sind eigene Anforderungen. Quellen: `input/BW/BP2016BW_ALLG_GYM_PH_V2.pdf` und die zugehörigen Extraktions- und Zuordnungsdateien unter `curricula/DE/Gymnasium/`.
- Bayern. Ph13-GA.1.8 behandelt die Nichtlokalität eines quantenphysikalischen Zustands an einem Beispiel. Die Zuordnung ist partiell und teilt die Zeile mit drei weiteren Zielen. Quelle: `input/BY/gymnasium/source-extraction/DE_BY_PHYSIK_GYMNASIUM_LEHRPLANPLUS.source-extraction.json` und `mapping/DE-BY/gymnasium/bavaria_physics_source_extraction_to_canonical_physics.review.json`.
- Hessen. Das KCGO Physik Q4.1, Seite 44, behandelt Lokalität im Zusammenhang mit Realität, Kausalität und Determinismus. Die aktuelle Zeile `he-phys-sekii-q4-1-b08-a01-ebd129c8` ist `b05da028` und `defe44d2` zugeordnet. Es gibt keine hessische Route von dieser Zeile nach `b9fcbad4`. Quelle: `input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf` und `mapping/DE-HE/upper-secondary/hessen_physics_upper_secondary_source_extraction_to_canonical_physics.review.json`.

Keiner dieser drei vorhandenen Zuordnungswege weist von selbst die eigenständige verpflichtende Prüfung lokaler Ergebnisverteilungen aus. Die künftige Rolle je Ansicht richtet sich nach einem entsprechenden amtlichen Träger, einem begründeten Bedarf eines regulären Ziels oder der dafür vorgesehenen personalisierten Erweiterung. Insbesondere wäre die zweite Kompetenz keine notwendige Voraussetzung des reinen Vergleichs gemeinsamer Häufigkeiten. Die Einzelentscheidungen je Land sollen die bisherige Zuordnung und ihre Quellen im Nachfolger nachweisen.

## Bisherige Aufgabe und neues Prüfungsangebot

Der Physikkatalog führt `b585ff81` ausschließlich im LK. Er nennt `b9fcbad4` direkt unter `requires` und `examData.coveredGoalIds`. Von 30 BE entfallen 10 auf diskrete Energien im Potenzialtopf, 7 auf die Wahrscheinlichkeitsdeutung der Wellenfunktion, 7 auf die Unbestimmtheit und 6 auf das Messproblem. Keiner der vier Schritte verwendet räumlich getrennte Partnerstationen, Einstellungspaare oder eine lokale Ergebnisliste. Im Grundkurs gibt es für die diskutierten Leistungen bislang keine nachgewiesene Abschlussaufgabe. Aus dem Katalog ergibt sich kein anderer direkter Verbraucher des Ziels.

K428b braucht ein Prüfangebot für beide fachlichen Aussagen mit getrennten Bestehenskriterien. Material für die erste Leistung: gemeinsam registrierte Paare mehrerer Einstellungskombinationen und eine ausdrücklich bereitgestellte einfache Vergleichsregel mit zugehöriger Modellgrenze und kenntlich gemachtem Modellcharakter. Material für die zweite Leistung: lokale Anzahlen bei fester eigener und systematisch geänderter entfernter Einstellung. Messrauschen oder eine idealisierte Verteilung als solche ausweisen; wenige gleiche Stichprobenanteile belegen keine allgemeine Signalunmöglichkeit. Keine importierte Bell-Formel oder Vierfeldertafel als Vorwissen voraussetzen. Karten, Aufgabe und Anrechnung vor Freigabe mit den neuen jeweiligen Wissenskontexten und unabhängigen Lesungen prüfen. Den falschen Deckungseintrag von `b585ff81` erst als Teil dieses Aufgabenpakets ersetzen.

## Getrennte Prüfergebnisse der Zweifall-Kopie

Die zwei blinden Beschreibungslesungen akzeptierten den Wortlaut von Fall 8. Die davon getrennte fachliche Atomaritätsprüfung erkannte zwei unabhängig prüfbare Urteile und neue Erinnerungsinhalte. In den kanonischen Karten war kein Zielbezug auf `b9fcbad4` als `originGoalIds` vorhanden. Die vorläufig erstellten P-Fälle und der Alttext der Zweifall-Kopie sind Arbeitsmaterial für die Aufteilung. Sie erteilen keine fachliche Freigabe für die spätere Fassung.

Die gemeinsame Katalogprobe senkte Katalogbefunde direkt von 27 auf 25 und in voller Hülle von 47 auf 45. Nur Fall 8 verlor dabei `8c97c234`; seine volle Hülle sank von 125 auf 123 und enthielt dann kein LK-Ziel. Diese Zahlen sind dem abgelehnten Zweifall-Zuschnitt zugeordnet. Die Zahlen des Einzelpakets Fall 7 werden separat ermittelt.
