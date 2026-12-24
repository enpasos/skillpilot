# Chemie bis M9

*Arbeitsplan von Claude, 23. Dezember 2026. Das Ziel ist M9 für Chemie, wie im Kurs Lineare Algebra. Für Mathematik und Physik läuft dieselbe Arbeit nach dem [Plan für beide Fächer](m9-mathematik-physik.md).*

Was zu einem Baustein gehört, wie geprüft wird und wie der Aufwand klein bleibt, steht im Plan für Mathematik und Physik und gilt hier ebenso. Aufbau und Kursgrenzen folgen dem [kanonischen Kurs](kanonischer-kurs-konzept.md), die Bedingungen für M9 dem [QS-Konzept](../concept/curriculum-quality-and-human-trial.md#sec-qa-learning-quality-m9). Dieser Plan nennt nur, was für Chemie eigen ist.

## 1. Wo wir stehen

Der Zuschnitt ist fertig: 247 Bausteine für 456 Lernziele. Gebaut sind die Einführungsphase und Q1. Ihre 57 Bausteine haben Lektionen, Übungen und je eine eigene Abschlussaufgabe. Sie erfüllen vier der fünf Bedingungen für M9. Es fehlt der Durchlauf im Chat, deshalb hat noch kein Baustein M9. Den Stand je Baustein berechnet der [Bericht](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/school-building-block-quality-status.json), der Zuschnitt selbst steht in `scripts/config/canonical-course-chemie.json`.

| Kursteil | Bausteine | Lernziele | mit eigener Abschlussaufgabe | mit Lektionen und Übungen |
| --- | ---: | ---: | ---: | ---: |
| Klassen 8 bis 10 | 62 | 106 | 0 | 0 |
| E1 und E2 | 29 | 55 | 29 | 29 |
| Grundkurs, Q1 bis Q3 | 39 | 77 | 16 | 15 |
| Leistungskurs-Kern, Q1 bis Q3 | 32 | 62 | 14 | 13 |
| Erweiterungen | 85 | 156 | 33 | 0 |
| **Summe** | **247** | **456** | **92** | **57** |

In den übrigen Bausteinen sagt bisher nur die Zielbeschreibung, was man können soll. Von ihren 35 Aufgaben verlangen 33 mehr als 85 Prozent der Punkte. Sie bekommen beim Bau eine neue Ausgabe.

## 2. Wie der Kurs aufgebaut ist

Chemie beginnt in Klasse 8. Die Klassen 8 bis 10 und die Einführungsphase sind für alle gleich. Ab Q1 wählt man Grundkurs oder Leistungskurs. Neuer Stoff endet in Q3, Q4 gehört der Wiederholung und den Abituraufgaben.

| Halbjahr | gemeinsam oder Grundkurs | zusätzlich im Leistungskurs |
| --- | --- | --- |
| E1 | Stoffmenge und Rechnen, pH-Wert und Titration, Oxidationszahlen, eine eigene Untersuchung | |
| E2 | Kohlenwasserstoffe und Erdöl, Energieträger und Klima, Alkohole und ihre Oxidation | |
| Q1 | Reaktionswege, Carbonsäuren und Ester, Proteine, Kunststoffe | Substitution, Aromaten, Bild und Spiegelbild, Kohlenhydrate, Nanomaterialien, Chromatografie |
| Q2 | Reaktionswärme, Tempo und Katalyse, chemisches Gleichgewicht, Ammoniaksynthese | Entropie und freie Enthalpie, Löslichkeit, Komplexe, Farbe und Fotometrie |
| Q3 | pH-Wert und Säurestärke, Batterien, Akkus und Brennstoffzellen, Korrosion | schwache Säuren, Titrationskurven, Puffer, Nernst- und Faraday-Gesetze, Redoxtitration |

**Über Grundkurs und Leistungskurs entscheiden die [Bildungsstandards](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2020/2020_06_18-BildungsstandardsAHR_Chemie.pdf), nicht die Zahl der Länder.** Unsere Länderansichten führen viele Leistungskursinhalte auch im Grundkurs. Dass diese Zahlen zu hoch sind, steht seit dem 16. Oktober 2026 in `AGENTS.md`. Der Grundkurs enthält deshalb das grundlegende Niveau, der LK-Kern zusätzlich das erhöhte. Alles Weitere ist eine Erweiterung.

**Der Grundkurs nimmt die Proteine.** Verlangt ist einer von drei Naturstoffen. Proteine verbinden Säuren und Basen, Kondensation und Makromoleküle. Die Kohlenhydrate folgen im LK-Kern, die Fette als Erweiterung.

**Die Mesomerie steht auch im Grundkurs.** Die Bildungsstandards führen sie erst beim erhöhten Niveau. Ohne sie lassen sich aber weder die Säurestärke der Carbonsäuren noch die Peptidbindung erklären, und 13 Landeslehrpläne nennen sie. Der Baustein „Wenn eine Formel nicht reicht“ führt sie in Q1 ein.

### Abgleich mit den Bildungsstandards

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
3. **Die Oberstufe Halbjahr für Halbjahr**, von E1 bis Q3. In der Qualifikationsphase kommt der Grundkurs vor dem Leistungskurs. E1 und E2 sind seit dem 23. Dezember 2026 gebaut, bis auf den Durchlauf im Chat. Zuvor haben wir 26 Lernziele geprüft und ihre Voraussetzungen, Texte oder Länder berichtigt. Die [Gründe](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/kanonischer-kurs-chemie-20261223-v1/voraussetzungen-einfuehrungsphase/README.md) stehen bei den Nachweisen. Q1 ist seit dem 24. Dezember 2026 gebaut, 15 Bausteine im Grundkurs und 13 im Leistungskurs, ebenfalls bis auf den Durchlauf im Chat. Dafür haben wir 35 Lernziele berichtigt oder neu gefasst und der Mesomerie ein eigenes Lernziel gegeben. Auch hier stehen die [Gründe](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/kanonischer-kurs-chemie-20261223-v1/voraussetzungen-q1/README.md) bei den Nachweisen. Als Nächstes kommen Q2 und Q3.
4. **Die Grundlagen für den Rest des Kurses.** Fertig seit dem 24. Dezember 2026. Vor dem Bau von Q2, Q3, den Klassen 8 bis 10 und den Erweiterungen haben wir alle übrigen Lernziele gelesen und ihre Voraussetzungen ergänzt. „Molekülgeometrien mit dem EPA-Modell erklären“ verlangte zum Beispiel gar nichts. 240 Lernziele haben jetzt andere Voraussetzungen, 153 einen klareren Text. Reinstoffe und Gemische haben ein eigenes Lernziel am Anfang von Klasse 8. Alle Lernzielbilder wurden einzeln angesehen, 246 neu gezeichnet. Die Lernkarten gibt es auf Deutsch und Englisch. Was sich warum geändert hat und wie es geprüft wurde, steht in der [Übersicht der Nachweise](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/kanonischer-kurs-chemie-20261223-v1/voraussetzungen-fundament-nachweise/README.md).
5. **Die Klassen 8 bis 10.** Fehlt der Oberstufe eine Grundlage, bauen wir sie sofort mit.
6. **Die Erweiterungen.**

Jedes Paket bringt Lektionen, Übungen, Abschlussaufgaben und unverzichtbare Leistungen auf Deutsch und Englisch, dazu die unabhängige Lesung.

### Was wir beim Schreiben gelernt haben

Die unabhängigen Leser haben die ersten 29 Bausteine an wenigen Stellen immer wieder beanstandet. Diese Regeln gelten deshalb für jede weitere Aufgabe:

- **Aufgabe und Bewertung verlangen dasselbe.** Was Punkte bringt, wird ausdrücklich gefragt.
- **Die typische Fehlvorstellung kostet einen Kern.** Wer sonst alles richtig hat und zum Beispiel starkem Kaffee eine Wirkung auf den Alkoholabbau zuschreibt, besteht nicht.
- **Ein Kern prüft eine Leistung.** Bündelt er mehrere, lässt eine vergessene Kleinigkeit die ganze Aufgabe scheitern.
- **Kein Aufgabenteil ist ein Lektionsbeispiel mit anderen Zahlen.** Umgekehrt kommt jeder nötige Rechen- oder Denkweg vorher vor.
- **Versuche gelingen zu Hause.** Wo ein Lernziel Experimentieren verlangt, gibt es einen ungefährlichen Küchenversuch mit eigenem Protokoll und dazu fertige Daten zum Auswerten.

### Ein Paket einbauen

Die Schritte stehen im [Plan für Mathematik und Physik](m9-mathematik-physik.md#ein-paket-einbauen). Für Chemie kommen diese Werkzeuge dazu:

| Schritt | Werkzeug |
| --- | --- |
| Paket einbauen | `scripts/integrate_building_block_package.py --subject chemie` |
| fünf Ansichten ohne Land schreiben | `scripts/canonical_school_course.py` |
| Bindungen der Aufgaben und der Fachwurzel erneuern | `app/scripts/renewChemistryCourseBindings.ts --goal <id> --write` |
| Quellen des Lernzielbuchs erneuern | `app/scripts/buildGoalBookSourceAtlasInputs.ts --config app/scripts/config/goal-books/de-gym-chemistry-national-atlas.inputs.json` |
| Überwachung der Belege nachführen | `scripts/canonical_chemistry_evidence_watch.py capture-baseline`, danach `scripts/run_canonical_chemistry_evidence_watch.sh` |

## 4. Womit wir das Niveau vergleichen

Kriterium 3 verlangt den Vergleich mit echten Abituraufgaben. Das IQB veröffentlicht die [Poolaufgaben der Länder](https://www.iqb.hu-berlin.de/de/schule/aufgaben/sekii/abiturpr%C3%BCfungsaufgaben-chemie/) samt Erwartungshorizont. Für 2025 und 2026 sind das 53 Aufgaben auf beiden Niveaus. Wir verweisen auf sie und übernehmen keine Texte.

| Halbjahr | Poolaufgaben, grundlegend | Poolaufgaben, erhöht |
| --- | --- | --- |
| E1 und E2 | Teelichtofen · Parfüme · Methansäure – eine typische Alkansäure? · Gase im Labor | Ethansäureethylester · Methansäure in Entkalkern |
| Q1 | Halogenierte Kohlenwasserstoffe · Gummistiefel · Gelée royale · Zahnbürsten · Plectasin | Plexiglas · Fischernetze · Flammschutzmittel · Allulose · Honig · Aspartam |
| Q2 | Power-to-X · „Grüne Wärme“ · Döbereiner-Feuerzeug · Versauerung der Meere | Viele Wege führen zum Eisen · Power-to-Gas · Brillantblaue Mundspülung |
| Q3 | Benzoesäure in Nordseekrabben · Glatter Stahl · Papier-Batterien · Nickel | Milchsäure-Lactat-Puffer · Zink-Luft-Zellen · Reinstsilber · Wasserstoffperoxid · Aluminium |

Für die Klassen 8 bis 10 fehlt ein solcher Maßstab noch, wie in Mathematik und Physik.

## 5. Befunde im Bestand

- **Acht Abiturvorschläge und drei Abschlussaufgaben** hängen an Zielen, die sie nicht prüfen. Fünf Aufgaben des Grundkurses stehen deshalb in keiner Ansicht ohne Land, und in Q4 hat er noch keine Abituraufgabe. Die Kanten werden wie in Mathematik auf die geprüften Ziele gekürzt, bevor Q4 gebaut wird.
- **Einige amtliche Zeilen der Länder** hängen an einem Lernziel, das nur ungefähr passt, zum Beispiel beim Löslichkeitsprodukt, bei der Korrosion und bei der Nernst-Gleichung. Sie werden genauer zugeordnet, wenn die Länderansichten an der Reihe sind.
- **Kein Lernziel lehrt die Massenkonzentration in Gramm je Liter.** Berlin, Brandenburg, Rheinland-Pfalz, das Saarland und Sachsen nennen sie.
- **Der Durchlauf im Chat** (Kriterium 4) fehlt noch. Er kommt als durchgehender Lernweg je Halbjahr mit einer Pause in jedem Baustein, einmal mit und einmal ohne AutoPilot. Bis dahin erreichen fertige Bausteine höchstens vier von fünf Kriterien.
