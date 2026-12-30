# Chemie bis M9

*Arbeitsplan von Claude, 23. Dezember 2026. Das Ziel ist M9 für Chemie, wie im Kurs Lineare Algebra. Für Mathematik und Physik läuft dieselbe Arbeit nach dem [Plan für beide Fächer](m9-mathematik-physik.md).*

Was zu einem Baustein gehört, wie geprüft wird und wie der Aufwand klein bleibt, steht im Plan für Mathematik und Physik und gilt hier ebenso. Aufbau und Kursgrenzen folgen dem [kanonischen Kurs](kanonischer-kurs-konzept.md), die Bedingungen für M9 dem [QS-Konzept](../concept/curriculum-quality-and-human-trial.md#sec-qa-learning-quality-m9). Dieser Plan nennt nur, was für Chemie eigen ist.

## 1. Wo wir stehen

Seit dem 24. Dezember 2026 sind die ersten 247 Bausteine gebaut, am 25. Dezember kamen 16 für Themen mehrerer Länder dazu und am 26. Dezember zehn für Lücken gegenüber den Bildungsstandards. Jedes der 492 Lernziele hat eine Lektion mit durchgerechnetem Beispiel und eine Übung, jeder Baustein eine eigene Abschlussaufgabe, alles auf Deutsch und Englisch. Unabhängige Leser haben für jeden Baustein Weg, Niveau und Abnahme bestätigt. Der Durchgang im Chat hat jeden Baustein mit und ohne AutoPilot bestätigt. Damit haben alle 273 Bausteine M9. Seit dem 27. Dezember 2026 haben auch die drei Kurse als Ganzes M8 und M9, also die Klassen 8 bis 10, der Grundkurs und der Leistungskurs. Wie das belegt ist, steht unter [Punkt 9](#3-reihenfolge). Den Stand je Baustein berechnet der [Bericht](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/school-building-block-quality-status.json), der Zuschnitt selbst steht in `scripts/config/canonical-course-chemie.json`.

| Kursteil | Bausteine | Lernziele |
| --- | ---: | ---: |
| Klassen 8 bis 10 | 80 | 131 |
| E1 und E2 | 29 | 55 |
| Grundkurs, Q1 bis Q3 | 41 | 79 |
| Leistungskurs-Kern, Q1 bis Q3 | 32 | 62 |
| Erweiterungen | 91 | 165 |
| **Summe** | **273** | **492** |

Das lokale Dashboard zeigt unter „Chemie“, welche Bausteine M9 haben und was einem Baustein fehlt. Gestartet wird es mit `python3 scripts/progress_dashboard.py`, die Seite steht dann unter `http://127.0.0.1:8770/?kurs=chemie`.

Die Abschlussaufgaben haben 12 oder 20 Punkte und sind ab 10 oder 17 Punkten bestanden. 116 ältere Aufgaben haben den Kurs ohne Land am 27. Dezember 2026 verlassen, nachdem der Product Owner der [Liste](https://github.com/enpasos/skillpilot/issues/668#issuecomment-8089389576) zugestimmt hatte. Viele von ihnen verlangten alle Punkte. Im Katalog, in den Ländern und als gespeicherte Ergebnisse bleiben sie.

## 2. Wie der Kurs aufgebaut ist

Chemie beginnt in Klasse 8. Die Klassen 8 bis 10 und die Einführungsphase sind für alle gleich. Ab Q1 wählt man Grundkurs oder Leistungskurs. Neuer Stoff endet in Q3, Q4 gehört der Wiederholung und den Abituraufgaben.

| Halbjahr | gemeinsam oder Grundkurs | zusätzlich im Leistungskurs |
| --- | --- | --- |
| E1 | Stoffmenge und Rechnen, pH-Wert und Titration, Oxidationszahlen, eine eigene Untersuchung | |
| E2 | Kohlenwasserstoffe und Erdöl, Energieträger und Klima, Alkohole und ihre Oxidation | |
| Q1 | Reaktionswege, Carbonsäuren und Ester, Proteine, Kunststoffe | Substitution, Aromaten, Bild und Spiegelbild, Kohlenhydrate, Nanomaterialien, Chromatografie |
| Q2 | Reaktionswärme, Tempo und Katalyse, chemisches Gleichgewicht, Ammoniaksynthese, Simulation | Entropie und freie Enthalpie, Löslichkeit, Komplexe, Farbe und Fotometrie |
| Q3 | pH-Wert und Säurestärke, Batterien, Akkus und Brennstoffzellen, Korrosion | schwache Säuren, Titrationskurven, Puffer, Nernst- und Faraday-Gesetze, Redoxtitration |

**Über Grundkurs und Leistungskurs entscheiden die [Bildungsstandards](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2020/2020_06_18-BildungsstandardsAHR_Chemie.pdf), nicht die Zahl der Länder.** Unsere Länderansichten führen viele Leistungskursinhalte auch im Grundkurs. Dass diese Zahlen zu hoch sind, steht seit dem 16. Oktober 2026 in `AGENTS.md`. Der Grundkurs enthält deshalb das grundlegende Niveau, der LK-Kern zusätzlich das erhöhte. Alles Weitere ist eine Erweiterung.

**Der Grundkurs nimmt die Proteine.** Verlangt ist einer von drei Naturstoffen. Proteine verbinden Säuren und Basen, Kondensation und Makromoleküle. Die Kohlenhydrate folgen im LK-Kern, die Fette als Erweiterung.

**Die Mesomerie steht auch im Grundkurs.** Die Bildungsstandards führen sie erst beim erhöhten Niveau. Ohne sie lassen sich aber weder die Säurestärke der Carbonsäuren noch die Peptidbindung erklären, und 13 Landeslehrpläne nennen sie. Der Baustein „Wenn eine Formel nicht reicht“ führt sie in Q1 ein.

### Abgleich mit den Bildungsstandards

Jede einzelne Anforderung mit ihren Lernzielen steht in der [Anforderungsliste](https://github.com/enpasos/skillpilot/blob/main/scripts/config/canonical-course-chemie.requirements.json): 77 für die Klassen 8 bis 10, 101 auf grundlegendem und 26 auf erhöhtem Niveau. Ein unbeteiligtes Modell hat sie für jeden der drei Kurse mit den beiden Dokumenten verglichen. Die Tabellen geben den Überblick.

| Grundlegendes Niveau | Bausteine |
| --- | --- |
| Mehrfachbindungen, Hydroxy-, Carbonyl-, Carboxy- und Estergruppe | Kohlenwasserstoffe ordnen und benennen · Funktionelle Gruppen mit Sauerstoff · Alkanole oxidieren · Ester bilden und wieder spalten |
| Bindungen, Gitter, Molekülgestalt, Kräfte zwischen Teilchen | Klassen 9 und 10 · Vom Molekülbau zur Siedetemperatur · Stoffe nach ihren Teilchen ordnen |
| Kunststoffe und ein Naturstoff | Vom Monomer zum Kunststoff · Polyester und Polyamide · Kunststoffe nach Maß · Von der Aminosäure zum Protein |
| Säure-Base-Konzept, Säurekonstanten, pH-Wert bei vollständiger Protolyse, Titration | Konzentration und pH-Wert · Wie viel Säure steckt im Essig? · Welche Säure setzt sich durch? · Starke und schwache Säuren |
| Redoxreaktionen, Spannungsreihe, Zellspannung, Elektrolyse, Korrosion | Elektronen mit Oxidationszahlen verfolgen · Strom aus zwei Metallen · Zellspannungen vorhersagen · Reaktionen mit Strom erzwingen · Metalle vor Korrosion schützen |
| Radikalische Substitution, elektrophile Addition | Radikale in Kettenreaktionen · Brom an der Doppelbindung |
| Erster Hauptsatz, Enthalpie, Satz von Hess | Wärme, Arbeit und innere Energie · Reaktionswärme messen und auf Umwegen berechnen · Reaktionsenthalpien aus Tabellen und Bindungen |
| Reaktionsgeschwindigkeit, Katalyse, Gleichgewicht, Massenwirkungsgesetz | Stöße, die zur Reaktion führen · Der Katalysator im Auto · Eine Zahl für das Gleichgewicht · Gleichgewichte verschieben |
| Nachweise, Synthesen, Werkstoffe, Recycling, Energieträger | Fünf Flaschen ohne Etikett · Kunststoffe im Kreislauf · Akkus vom Auto bis zum Handy · Sonnenstrom für den Winter |
| Simulation am Rechner | Ein Gleichgewicht am Rechner |
| Chemie in Alltag, Beruf und Gesellschaft | Chemisches Wissen im Alltag und im Beruf · Was kommt nach dem Erdöl? |

| Erhöhtes Niveau, zusätzlich | Bausteine |
| --- | --- |
| Aromaten, Mesomerie, Aminogruppe, elektrophile Erstsubstitution | Das besondere Benzol · Ein Austausch am Ring · Phenol und Anilin |
| Nukleophile Substitution, Mechanismus der Estersynthese | Zwei Wege der Substitution · Wie ein Ester Schritt für Schritt entsteht |
| Chiralität, weiterer Naturstoff, Nanostrukturen | Bild und Spiegelbild · Zucker als Kette und Ring · Nanomaterialien nutzen und beurteilen |
| Zweiter Hauptsatz, Entropie, Gibbs-Helmholtz-Gleichung | Warum Vorgänge von selbst ablaufen · Freiwillig oder nicht? |
| Gleichgewichtskonzentrationen, Löslichkeit, koordinative Bindung | Gleichgewichtskonzentrationen berechnen · Schwer löslich ist nicht unlöslich · Komplexe mit Metall-Ionen |
| Unvollständige Protolyse, Puffer, Titrationskurven, Redoxtitration | Den pH-Wert schwacher Säuren und Basen berechnen · Puffer halten den pH-Wert · Titrationskurven lesen · Eisengehalt mit Permanganat bestimmen |
| Nernst-Gleichung, Faraday-Gesetze, Überspannung | Spannung aus zwei Konzentrationen · Wie viel Metall für wie viel Strom? · Welches Ion wird zuerst entladen? |
| Chromatografie, ein instrumentelles Verfahren, Farbstoffe | Was im schwarzen Filzstift steckt · Farbe aus dem Molekülbau vorhersagen · Konzentration aus der Farbtiefe |

## 3. Reihenfolge

1. **Zuschnitt und Bericht.** Fertig.
2. **Der Kurs ohne Land nach dem Zuschnitt.** Fertig seit dem 23. Dezember 2026. Die fünf Chemie-Ansichten ohne Land entstehen aus den Bausteinen, wie bei Mathematik und Physik. Gespeicherte Pläne und Lernstände bleiben gültig. 15 Länder hatten für eine einzelne Stufe keine eigene Chemie-Ansicht und lasen die ohne Land. Jetzt hat jedes Land für jede Stufe eine eigene. Dabei fiel auf, dass 46 Lernziele in einzelnen Ländern Pflicht waren, obwohl der Lehrplan sie dort nicht nennt, zusammen 117 Fälle. Sie sind dort jetzt Vorbereitung und werden gelernt, wo der Kurs sie braucht. Wer ein solches Ziel schon im Plan hat, behält es. Die [Überwachung der Chemie-Belege](canonical-gymnasium-chemistry-evidence-watch-status.md) führt diesen Stand als neue Ausgangslage. Zuvor fielen [15 falsche Voraussetzungen](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/kanonischer-kurs-chemie-20261223-v1/voraussetzungen/README.md) weg.
3. **Die Oberstufe Halbjahr für Halbjahr**, von E1 bis Q3. Fertig seit dem 24. Dezember 2026. Für die Einführungsphase haben wir 26 Lernziele geprüft und ihre Voraussetzungen, Texte oder Länder berichtigt, für Q1 weitere 35. Die Mesomerie bekam ein eigenes Lernziel. Die Gründe stehen bei den Nachweisen zur [Einführungsphase](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/kanonischer-kurs-chemie-20261223-v1/voraussetzungen-einfuehrungsphase/README.md) und zu [Q1](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/kanonischer-kurs-chemie-20261223-v1/voraussetzungen-q1/README.md).
4. **Die Grundlagen für den Rest des Kurses.** Fertig seit dem 24. Dezember 2026. Vor dem Bau von Q2, Q3, den Klassen 8 bis 10 und den Erweiterungen haben wir alle übrigen Lernziele gelesen und ihre Voraussetzungen ergänzt. „Molekülgeometrien mit dem EPA-Modell erklären“ verlangte zum Beispiel gar nichts. 240 Lernziele haben jetzt andere Voraussetzungen, 153 einen klareren Text. Reinstoffe und Gemische haben ein eigenes Lernziel am Anfang von Klasse 8. Alle Lernzielbilder wurden einzeln angesehen, 246 neu gezeichnet. Die Lernkarten gibt es auf Deutsch und Englisch. Was sich warum geändert hat und wie es geprüft wurde, steht in der [Übersicht der Nachweise](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/kanonischer-kurs-chemie-20261223-v1/voraussetzungen-fundament-nachweise/README.md).
5. **Die Klassen 8 bis 10.** Fertig seit dem 24. Dezember 2026. Sechs Lernziele aus den Klassen 9 und 10 trugen noch ein Halbjahr der Oberstufe, zum Beispiel das Brønsted-Konzept. Diese Angabe ist weg. 23 Lernzielbilder sind neu, weil den Lesern der Bausteine etwas Falsches oder Verwirrendes aufgefallen war. Beides beschreibt die [Übersicht zum Abschluss des Kurses](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/kanonischer-kurs-chemie-20261223-v1/voraussetzungen-kursabschluss/README.md).
6. **Die Erweiterungen.** Fertig seit dem 24. Dezember 2026.
7. **Der Durchlauf im Chat**, mit einer Pause in jedem Baustein, einmal mit und einmal ohne AutoPilot. Fertig seit dem 25. Dezember 2026. Das haben wir dabei gelernt:
   - Wer ohne AutoPilot ein ganzes Halbjahr lernt, arbeitet viele Bausteine nebeneinander durch. Bricht der Lauf ab, ist nach vielen Runden noch keiner fertig. Ein Lauf je Baustein kostet dasselbe und hält sein Ergebnis fest.
   - Am Ende eines Lernbereichs schickte der Coach Lernende manchmal ins Cockpit, obwohl jeder Schritt im Chat möglich sein soll. Der Server sagt ihm jetzt, dass er den nächsten Lernbereich im Chat anbietet. Auch fällige Karteikarten bietet er dort an.
   - 20 ältere Prüfungen verlangten einen Versuch im Fachraum. Mit AutoPilot kamen Lernende daran nicht vorbei. Sie haben den Kurs ohne Land am 27. Dezember 2026 mit den anderen älteren Aufgaben verlassen.
   - Versuche für zu Hause stellt sich der simulierte Lernende vor und berichtet seine Messwerte. Der Beleg zeigt also das Gespräch. Ob ein Versuch in der Küche gelingt, zeigt erst die Erprobung mit echten Lernenden.
   - 25 Lernziele verlangen eigene Quellen. Der simulierte Lernende darf dort im Netz suchen und lesen, nur nicht auf unseren Seiten mit den Lösungen. PDF-Dateien kann sein Web-Werkzeug nicht lesen. Verlinkt eine Aufgabe eine, bekommt er deshalb ihren ganzen Text.
   - Coach und Lernende laufen seit dem Nachmittag des 24. Dezember 2026 mit Claude Sonnet 5.5, davor lief der Coach mit Opus 5.5. Jeder Beleg nennt seine Modelle.
8. **Die Länder.** Seit dem 25. Dezember 2026 lehren 16 eigene Bausteine Themen, die mehrere Länder verlangen und die dem Kurs fehlten: zehn für die Klassen 8 bis 10, sechs als Erweiterung der Oberstufe. 98 amtliche Zeilen sind dafür einzeln zugeordnet. Pflicht ist ein Lernziel nur dort, wo der Lehrplan des Landes es nennt. Es steht in der Ansicht des Landes im Abschnitt „Weitere Themen dieses Landes“. Wie geprüft wurde, steht in der [Übersicht zu den Länderthemen](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/kanonischer-kurs-chemie-20261223-v1/laenderthemen-20261225/README.md).
   - **Alle amtlichen Zeilen sind neu zugeordnet.** Zwei Modelle haben jede der 6186 Zeilen gelesen, ein drittes hat entschieden. Jede Zeile nennt jetzt die Lernziele, die ihre Leistung verlangen, und eine Begründung. Danach richten sich die Pflichtziele jedes Landes. Im hessischen Grundkurs sind es 251 statt 259, im sächsischen Lehrplan bis Klasse 10 sind es 156 statt 69. Was keine Zeile belegt, ist Vorbereitung.
   - **Die Abschlussaufgaben des Kurses stehen in den Ländern**, wenn alle Lernziele ihres Bausteins dort Pflicht sind. Nach jeder Änderung der Pflichtziele setzt `python3 scripts/place_course_tasks_in_land_views.py chemie --write` die fehlenden Aufgaben nach.
   - **Für rund 400 Zeilen fehlt ein passendes Lernziel.** Sie hängen am nächstliegenden, und ihre Zuordnung sagt, was fehlt. Oft geht es um ein Wahlthema oder ein Experiment, zum Beispiel um Luftschadstoffe, Bodenproben oder oszillierende Reaktionen.
9. **Die drei Kurse als Ganzes** ([#668](https://github.com/enpasos/skillpilot/issues/668)). Die Klassen 8 bis 10, der Grundkurs und der Leistungskurs bekommen M8 und M9 jeweils als ganzer Kurs. Was jeder dafür braucht, steht unter [Den ganzen Kurs belegen](m9-mathematik-physik.md#den-ganzen-kurs-belegen).
   - **Anforderungen.** Fertig seit dem 26. Dezember 2026. Der Vergleich mit den Bildungsstandards hat 13 Lernziele gezeigt, die fehlten, zum Beispiel den Einfluss der Temperatur auf Reaktionen, den Umgang mit Quellen oder die Simulation am Rechner. Sie stehen in [zehn neuen Bausteinen](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/kanonischer-kurs-chemie-20261223-v1/standards-20261226/README.md).
   - **Ordner.** Jeder Ordner hat seine Frage in beiden Sprachen. Bei jedem braucht der letzte Baustein mindestens zwei andere, in einem Ordner aus zwei Bausteinen den anderen. Sechs Lernziele haben dafür eine Voraussetzung mehr bekommen, drei Abschlussaufgaben eine neue Fassung. Eine vierte neue Fassung schließt eine Lücke in der Bewertung der Fotometrie. Neun weitere Ordner des Leistungskurses hatten Bausteine ohne gemeinsame Frage. Sie sind seit dem 27. Dezember 2026 nach der [Liste](https://github.com/enpasos/skillpilot/issues/668#issuecomment-8090380853) aufgelöst, ihre Bausteine stehen einzeln in ihrem Abschnitt. Ein gespeicherter Lernplan liest einen solchen Ordner als seine Bausteine.
   - **Vollständige Arbeiten.** Fertig seit dem 26. Dezember 2026. Der [Grundkurs](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/building-blocks/chemie/paper.chemistry-abitur-gk-1.md) und der [Leistungskurs](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/building-blocks/chemie/paper.chemistry-abitur-lk-1.md) haben je eine Abiturarbeit nach dem Aufbau des IQB. Vier Aufgaben stehen zur Wahl, drei werden bearbeitet, im Grundkurs mit zusammen 90 Punkten in 255 Minuten, im Leistungskurs mit 120 Punkten in 300 Minuten. Die Klassen 8 bis 10 schließen mit [einer Arbeit](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/building-blocks/chemie/paper.chemistry-final-paper-grade-10.md) aus vier Aufgaben, 60 Punkte in 180 Minuten. Zwei Modelle haben jede Aufgabe ohne die Lösung bearbeitet. Ein drittes, das nicht mitgeschrieben hat, hat sie in beiden Sprachen nachgerechnet und die ganze Arbeit für jede erlaubte Auswahl geprüft.
   - **Fragen und Titel.** Ein unbeteiligtes Modell hat jeden der drei Kurse zur Probe ganz gelesen. Vier Ordner und fünf Bausteine fragen seitdem genauer nach dem, was sie lehren, oder tragen einen treffenderen Titel. Ein Ordner heißt jetzt zum Beispiel „Wie organische Stoffe reagieren“. Bei fünf weiteren Bausteinen ist die englische Frage berichtigt.
   - **Karte.** 15 Bausteine folgen in der Karte auf einen anderen, ohne ihn vorauszusetzen. „Energie steckt im Umbau der Bindungen“ steht zum Beispiel hinter „Gemeinsame Elektronenpaare“. Lange Wörter wie „Valenzstrichschreibweise“ passen jetzt auch auf dem Telefon in ihren Kasten, der Name der gezeigten Ebene ist auch auf dem Laptop nicht mehr gekürzt, und die Aufgaben einer Arbeit stehen in ihrer Reihenfolge.
   - **Weg im Chat.** Die Übergänge zwischen den Halbjahren und Klassen und die drei Arbeiten sind mit und ohne AutoPilot gespielt, zusammen 28 Gespräche. Ein unbeteiligtes Modell hat jedes nachgerechnet.
   - **Lesungen und der Weg durch den ganzen Kurs.** Fertig seit dem 27. Dezember 2026. Unbeteiligte Modelle haben jede Ebene der drei Lernkarten auf Deutsch und Englisch am Laptop und am Telefon angesehen und jeden Kurs ganz gelesen. Keine der Lesungen fand etwas, das Lernende aufhält. Ein Lauf am Testbackend kommt in jedem Kurs mit und ohne AutoPilot bis ans Ende. Offen bleiben dabei nur die Kartenstapel, denn Karten verlassen den Kasten erst in der Abfrage mit Abstand. **Ändert jemand einen Titel, eine Frage, einen Platz, die Reihenfolge oder eine Voraussetzung, gelten beide Lesungen und der Lauf nicht mehr.** Sie sind dann vor dem Zusammenführen zu erneuern, denn die CI hält M8 fest.

Jedes Paket bringt Lektionen, Übungen, Abschlussaufgaben und unverzichtbare Leistungen auf Deutsch und Englisch, dazu die unabhängige Lesung.

### Was wir beim Schreiben gelernt haben

Die unabhängigen Leser haben an den ersten 29 Bausteinen wenige Dinge immer wieder beanstandet. Daraus sind Regeln geworden, die für jede Aufgabe gelten:

- **Aufgabe und Bewertung verlangen dasselbe.** Was Punkte bringt, wird ausdrücklich gefragt.
- **Die typische Fehlvorstellung kostet einen Kern.** Wer sonst alles richtig hat und zum Beispiel starkem Kaffee eine Wirkung auf den Alkoholabbau zuschreibt, besteht nicht.
- **Ein Kern prüft eine Leistung.** Bündelt er mehrere, lässt eine vergessene Kleinigkeit die ganze Aufgabe scheitern.
- **Kein Aufgabenteil ist ein Lektionsbeispiel mit anderen Zahlen.** Umgekehrt kommt jeder nötige Rechen- oder Denkweg vorher vor.
- **Verlangt ein Ziel eine gedruckte Quelle, sagt die Übung das.** Sonst besteht jemand mit zwei Webseiten, oder der Coach fordert das Buch erst am Schluss.
- **Versuche gelingen zu Hause.** Wo ein Lernziel Experimentieren verlangt, gibt es einen ungefährlichen Küchenversuch mit eigenem Protokoll und dazu fertige Daten zum Auswerten. Geht ein Versuch nur im Fachraum, sagt die Aufgabe das offen. Punkte bringen dann Planung, Vorhersage und Auswertung, nicht die Durchführung.

### Ein Paket einbauen

Die Schritte stehen im [Plan für Mathematik und Physik](m9-mathematik-physik.md#ein-paket-einbauen). Für Chemie kommen diese Werkzeuge dazu:

| Schritt | Werkzeug |
| --- | --- |
| Paket einbauen | `scripts/integrate_building_block_package.py --subject chemie` |
| fünf Ansichten ohne Land schreiben | `scripts/canonical_school_course.py` |
| Bindungen der Aufgaben und der Fachwurzel erneuern | `app/scripts/renewChemistryCourseBindings.ts --goal <id> --write` |
| Quellen des Lernzielbuchs erneuern | `app/scripts/buildGoalBookSourceAtlasInputs.ts --config app/scripts/config/goal-books/de-gym-chemistry-national-atlas.inputs.json` |
| Überwachung der Belege nachführen | `scripts/canonical_chemistry_evidence_watch.py capture-baseline`, danach `scripts/run_canonical_chemistry_evidence_watch.sh` |

**Jedes neue oder geänderte Lernzielbild bringt seine englische Fassung mit** (Product Owner, 28. Dezember 2026). Wie sie entsteht, von wem sie geprüft und wie sie eingetragen wird, steht unter [English editions of the goal images](../qa-ci/goal-image-editions.md).

## 4. Womit wir das Niveau vergleichen

Kriterium 3 verlangt den Vergleich mit echten Abituraufgaben. Das IQB veröffentlicht die [Poolaufgaben der Länder](https://www.iqb.hu-berlin.de/de/schule/aufgaben/sekii/abiturpr%C3%BCfungsaufgaben-chemie/) samt Erwartungshorizont. Für 2025 und 2026 sind das 53 Aufgaben auf beiden Niveaus. Wir verweisen auf sie und übernehmen keine Texte.

| Halbjahr | Poolaufgaben, grundlegend | Poolaufgaben, erhöht |
| --- | --- | --- |
| E1 und E2 | Teelichtofen · Parfüme · Methansäure – eine typische Alkansäure? · Gase im Labor | Ethansäureethylester · Methansäure in Entkalkern |
| Q1 | Halogenierte Kohlenwasserstoffe · Gummistiefel · Gelée royale · Zahnbürsten · Plectasin | Plexiglas · Fischernetze · Flammschutzmittel · Allulose · Honig · Aspartam |
| Q2 | Power-to-X · „Grüne Wärme“ · Döbereiner-Feuerzeug · Versauerung der Meere | Viele Wege führen zum Eisen · Power-to-Gas · Brillantblaue Mundspülung |
| Q3 | Benzoesäure in Nordseekrabben · Glatter Stahl · Papier-Batterien · Nickel | Milchsäure-Lactat-Puffer · Zink-Luft-Zellen · Reinstsilber · Wasserstoffperoxid · Aluminium |

Für die Klassen 8 bis 10 gibt es keine Abituraufgaben. Dort vergleichen die Leser mit den [Aufgabenbeispielen der Kultusministerkonferenz](https://zsj.hamburg.de/wp-content/uploads/sites/876/2024/08/4msa-bild-stand-chemie.pdf) zum Mittleren Schulabschluss, mit den Lernaufgaben des IQB, etwa zum [Zitteraal](https://www.iqb.hu-berlin.de/media/exercise_files/Lernaufgaben_Chemie/Zitteraale_Aufgabe.pdf), und mit den landesweiten [Vergleichsarbeiten in Sachsen-Anhalt](https://www.bildung-lsa.de/files/df1948b079742ec1ac7bd2fbeb794edb/2026_VA_GYM_Aufgaben_V_.pdf).

## 5. Befunde im Bestand

- **Acht Abiturvorschläge** hingen an Zielen, die sie nicht prüfen. Seit dem 25. Dezember 2026 nennen sie nur noch die geprüften. Im Kurs ohne Land stehen in Q4 seit dem 27. Dezember 2026 nur noch die Aufgaben der vollständigen Arbeiten. Zwei weitere Vorschläge für den Grundkurs, zur Titrationskurve und zum Puffer, stehen nur in Ländern, die diese Themen dort verlangen.
- **Lernkarten in den Ländern.** Ein Stapel zeigt in jedem Land alle seine Karten, auch zu Lernzielen, die dort niemand lernt. In Mathematik, Physik und Wirtschaftswissenschaften beschränkt der Server die Karten auf das, was das gewählte Land unterrichtet (`DECKS_WITHIN_CURRICULUM` in `LearnerService.java`). Das fehlt hier noch.
