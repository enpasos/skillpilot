# Biologie bis M9

*Arbeitsplan von Claude, 25. Dezember 2026. Das Ziel ist M9 für Biologie, wie im Kurs Lineare Algebra und in Chemie. Für Mathematik und Physik läuft dieselbe Arbeit nach dem [Plan für beide Fächer](m9-mathematik-physik.md).*

Was zu einem Baustein gehört, wie geprüft wird und wie der Aufwand klein bleibt, steht im Plan für Mathematik und Physik und gilt hier ebenso. Aufbau und Kursgrenzen folgen dem [kanonischen Kurs](kanonischer-kurs-konzept.md), die Bedingungen für M9 dem [QS-Konzept](../concept/curriculum-quality-and-human-trial.md#sec-qa-learning-quality-m9). Den Weg hat [Chemie](m9-chemie.md) vorgemacht. Dieser Plan nennt nur, was für Biologie eigen ist.

## 1. Wo wir stehen

Seit dem 25. Dezember 2026 sind die ersten 167 Bausteine gebaut, am 26. Dezember kamen 16 dazu, vor allem für Lücken gegenüber den Bildungsstandards für den Mittleren Schulabschluss. Jedes der 450 Lernziele hat eine Lektion mit durchgearbeitetem Beispiel und eine Übung, jeder Baustein eine eigene Abschlussaufgabe, alles auf Deutsch und Englisch. Weg, Niveau und Abnahme sind für alle Bausteine unabhängig gelesen und bestätigt. Auch den Durchgang im Chat hat jeder Baustein bestanden, einmal mit und einmal ohne AutoPilot. Damit tragen alle 183 Bausteine M9. Seit dem 27. Dezember 2026 haben auch die drei Kurse als Ganzes M8 und M9, also die Klassen 5 bis 10, der Grundkurs und der Leistungskurs. Wie das belegt ist, steht unter [Punkt 5](#4-reihenfolge). Den Stand je Baustein berechnet der [Bericht](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/school-building-block-quality-status.json), der Zuschnitt selbst steht in `scripts/config/canonical-course-biologie.json`.

| Kursteil | Bausteine | Lernziele |
| --- | ---: | ---: |
| Klassen 5 bis 10 | 76 | 199 |
| E1 und E2 | 16 | 42 |
| Grundkurs, Q1 bis Q3 | 37 | 92 |
| Leistungskurs-Kern, Q1 bis Q3 | 23 | 50 |
| Erweiterungen | 31 | 67 |
| **Summe** | **183** | **450** |

Die Abschlussaufgaben haben 12 oder 20 Punkte und sind ab 10 oder 17 Punkten bestanden.

## 2. Wie der Kurs aufgebaut ist

Biologie beginnt in Klasse 5 und hat je Klasse zehn bis fünfzehn Bausteine. Die Klassen 5 bis 10 und die Einführungsphase sind für alle gleich. Ab Q1 wählt man Grundkurs oder Leistungskurs. Neuer Stoff endet in Q3, Q4 gehört der Wiederholung und den Abituraufgaben.

| Klasse | Themen |
| --- | --- |
| 5 | Kennzeichen des Lebens, Keimung, Blütenpflanzen, Bäume, Wirbeltiere, Hund und Wolf, Muskeln und Knochen |
| 6 | Vögel, Fische, Reptilien und Amphibien, wirbellose Tiere und heimische Arten, Verständigung bei Tieren, Pubertät, Geschlecht und Schwangerschaft, sicheres Untersuchen, Ernährung, Herz und Lunge |
| 7 | Mikroskop und Zelle, Wasser und Mineralstoffe in der Pflanze, Fotosynthese und Zellatmung, Mikroorganismen, Pilze, Verdauung und Enzyme |
| 8 | Blut und Gasaustausch, Insekten, Sinne, Reflexe und Verhalten, Sucht, Lebensraum Wald, Daten auswerten und vortragen |
| 9 | Boden und Kohlenstoff, Klimawandel, Abwägen und Urteilen, Verhütung und Familienplanung, Hormone und Stress, Infektion und Immunsystem, Gen und Merkmal |
| 10 | Zellteilung, Vererbung, Mutation, Evolution und Artbildung, Leben in der Erdgeschichte, Entwicklung des Menschen |

| Halbjahr | gemeinsam oder Grundkurs | zusätzlich im Leistungskurs |
| --- | --- | --- |
| E1 | Zellbau, Membran und Stofftransport, Enzyme, eine eigene Untersuchung | |
| E2 | Zellteilung und Chromosomen, Entwicklung des Menschen, Kinderwunschbehandlung | |
| Q1 | Replikation, Proteinbiosynthese, Genmutationen, Genaktivität, Erbkrankheiten und Gentests | Epigenetik und RNA-Interferenz, Krebs, PCR und Gelelektrophorese, Gentechnik |
| Q2 | Evolution und Artbildung, Verhalten, Nervenzelle und Synapse | Evolution des Menschen, Primaten, Sinneszellen, Hormone, Lernen, Störungen im Nervensystem |
| Q3 | Fotosynthese, Zellatmung, Ökosysteme, Klimawandel und Naturschutz | Fotosysteme, C4-Pflanzen, Gärung, Populationen, Stickstoff, Umwelthormone, ökologischer Fußabdruck |

**Über Grundkurs und Leistungskurs entscheiden die [Bildungsstandards](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2020/2020_06_18-BildungsstandardsAHR_Biologie.pdf), nicht die Zahl der Länder.** Der Grundkurs enthält das grundlegende Niveau, der LK-Kern zusätzlich das erhöhte. PCR, Gelelektrophorese und Gentechnik stehen dort nur beim erhöhten Niveau und gehören deshalb zum LK-Kern. Alles Weitere ist eine Erweiterung.

**Verhalten und Nervenzelle liegen in Q2.** So folgt das Verhalten direkt auf die Evolution, aus der es seinen Sinn bekommt. Stoffwechsel und Ökologie bilden Q3, weil Fotosynthese und Zellatmung den Kohlenstoffkreislauf tragen.

### Abgleich mit den Bildungsstandards

Jede einzelne Anforderung mit ihren Lernzielen steht in der [Anforderungsliste](https://github.com/enpasos/skillpilot/blob/main/scripts/config/canonical-course-biologie.requirements.json): 61 für die Klassen 5 bis 10, 87 auf grundlegendem und 28 auf erhöhtem Niveau. Ein unbeteiligtes Modell hat sie für jeden der drei Kurse mit den beiden Dokumenten verglichen. Die Tabellen geben den Überblick.

| Grundlegendes Niveau | Bausteine |
| --- | --- |
| Stofftransport zwischen Kompartimenten, Enzyme, Regulation des Stoffwechsels | Wasser und Salze auf dem Weg in die Wurzel · Zwiebelzellen im Salzwasser · Wie ein Enzym Milchzucker spaltet · Enzyme bei Hitze und Säure · Wenn ein Enzym ausgebremst wird · Wie Zellen den Glucoseabbau regeln |
| Blattfarbstoffe, Chromatografie, Absorptions- und Wirkungsspektrum, Fotosyntheserate | Blattfarbstoffe und die Wirkung von Licht · Wie viel Licht ein Blatt nutzen kann |
| Chemiosmotische ATP-Bildung, Calvin-Zyklus, Primär- und Sekundärreaktionen | Wie Licht die ATP-Bildung antreibt · Wie das Blatt Kohlenstoff bindet |
| Bau des Mitochondriums, Bilanz der Zellatmung | Die Bilanz der Zellatmung |
| Ruhepotenzial, Aktionspotenzial, Erregungsleitung, Potenzialmessung | Spannung an der ruhenden Nervenzelle · Nervenimpulse messen und deuten · Schnelle und langsame Nervenfasern |
| Erregende und neuromuskuläre Synapse, Stoffeinwirkung | Vom Nervenimpuls zur Muskelbewegung |
| Biotische und abiotische Faktoren, Toleranzkurven, Erfassung im Freiland | Temperatur und Arten auf der Wiese |
| Beziehungen zwischen Lebewesen, ökologische Nische | Konkurrenz und ökologische Nischen |
| Kohlenstoffkreislauf, Nahrungsnetz, Energiefluss | Kohlenstoff und Energie im Nahrungsnetz · Der Weg des Kohlenstoffs durch das Meer |
| Treibhauseffekt, Erhaltung, Renaturierung, nachhaltige Nutzung | Klimawandel und nachhaltige Fischerei · Wie wird ein Auwald wieder artenreich? · Algenfarmen an der Küste beurteilen |
| Bau der DNA, Replikation, Transkription und Translation, Genmutationen | Wie die Zelle ihre DNA kopiert · Transkription und Translation bei Eukaryoten · Wie Genmutationen Merkmale verändern |
| Regulation der Genaktivität, Methylierung | Genaktivität in spezialisierten Zellen |
| Familienstammbäume, Gentest und Beratung, Gentherapie | Erbgänge und Gentests in Familien · Welche Werte zählen beim Gentest? · Für oder gegen einen Gentest entscheiden · Genetische Beratung zur Gentherapie |
| Stammbäume, molekularbiologische Homologien | Arten erkennen und Verwandtschaft prüfen · Verwandtschaft aus DNA ablesen |
| Prinzipien der Evolution, Artbildung, Koevolution, Synthetische Evolutionstheorie | Wie sich der Genpool verändert · Wie Arten einander durch Auslese verändern · Erklärungen für Evolution prüfen · Wann Populationen zu Arten werden · Wie aus einer Affenart zwei werden · Evolution an Elefantendaten prüfen |
| Abgrenzung der Evolutionstheorie von nicht naturwissenschaftlichen Vorstellungen | Erklärungen für Evolution prüfen · Missbrauch der Evolutionstheorie |
| Adaptiver Wert von Verhalten, reproduktive Fitness | Kosten und Nutzen von Verhalten · Was sich bei der Balz auszahlt · Warum Katzen sich in Katzenminze wälzen |

| Erhöhtes Niveau, zusätzlich | Bausteine |
| --- | --- |
| Lichtsammelkomplex, energetisches Modell der Lichtreaktionen | Zwei Fotosysteme und der Weg der Elektronen |
| C4-Pflanzen, Tracer-Methode | Der Weg des Kohlenstoffs in Mais und Weizen |
| Energetisches Modell der Atmungskette, Gärungen | Energiestufen der Atmungskette · Gärung in Hefezellen und Muskeln |
| Rezeptorpotenzial, primäre und sekundäre Sinneszelle | Wie Sinneszellen Reize übersetzen |
| Hormonwirkung, Zusammenspiel mit dem Nervensystem | Nerven und Hormone bei Stress |
| Hemmende Synapse, Summation, zelluläre Prozesse des Lernens | Erregung und Hemmung im Zusammenspiel · Wie Lernen Verbindungen verändert |
| Neurophysiologische Verfahren, Störungen des neuronalen Systems | Nervenaktivität messen und abbilden · Wenn sich Signale im Gehirn verändern |
| Wachstumsmodelle, Fortpflanzungsstrategien, quantitative Erfassung | Vom Zählen zur Wachstumskurve |
| Stickstoffkreislauf, hormonartig wirkende Stoffe, ökologischer Fußabdruck | Stickstoff zwischen Luft, Boden und Pflanze · Hormonsignale im Fluss · Der Flächenbedarf unseres Konsums |
| Krebs, personalisierte Medizin | Krebs und personalisierte Therapie |
| Histonmodifikation, RNA-Interferenz | Histone und RNA-Interferenz |
| Evolution des Menschen, kulturelle Evolution | Afrikanische Wurzeln des Menschen · Werkzeuge, Sprache und Ausbreitung |
| Sozialverhalten bei Primaten | Paarung und Konkurrenz bei Primaten |
| PCR, Gelelektrophorese, Gentechnik | Vom Kopieren in der Zelle zur PCR · Genvarianten im Bandenmuster erkennen · Insulin aus veränderten Bakterien · Gene ergänzen oder gezielt verändern |

## 3. Was sich an den Lernzielen geändert hat

Vor dem Schreiben haben wir alle Lernziele gelesen und in eine Reihenfolge gebracht.

- **Voraussetzungen.** Viele Lernziele verlangten gar nichts, obwohl sie auf anderen aufbauen. 260 Lernziele haben jetzt ergänzte Voraussetzungen. Jede nennt nur, was der nächste Schritt wirklich braucht.
- **13 neue Lernziele** schließen Lücken gegenüber den Bildungsstandards, zum Beispiel die semikonservative Replikation, die chemiosmotische ATP-Bildung, die Bilanz der Zellatmung, Toleranzkurven und der Stickstoffkreislauf. Jedes ist den amtlichen Zeilen aus Bayern und Hessen zugeordnet.
- **Kursniveau.** 17 Lernziele des grundlegenden Niveaus trugen nur die Marke des Leistungskurses und gelten jetzt für beide Kurse.
- **Texte.** 72 Lernzieltexte sind klarer gefasst. Zwei Leser haben jeden Zieltext getrennt voneinander beurteilt. Drei Titel sind berichtigt. Nach der Zeilenlesung der Länder kamen 25 weitere Texte und vier weitere Titel dazu.
- **Lernzielbilder.** Alle 397 vorhandenen Bilder wurden einzeln angesehen. 129 sind neu gezeichnet oder berichtigt, weil etwas falsch oder irreführend war, zum Beispiel eine Spinne mit sechs Beinen oder ein falsch gerichteter DNA-Strang. Dazu kommen 13 Bilder für die neuen Lernziele. Zwei unabhängige Prüfungen haben jedes neue Bild bestätigt. Das Bild zu den Stammzellen zeigte danach noch einen Fehler und ist ein zweites Mal berichtigt.
- **Länder.** Was der Lehrplan eines Landes nicht nennt, ist dort Vorbereitung und wird gelernt, wo der Kurs es braucht. Wer ein solches Ziel schon im Plan hat, behält es. Die Länderansichten nennen diese Ziele ausdrücklich. Baden-Württemberg, Bayern und Hessen haben jetzt auch eine Ansicht für den Leistungskurs, weil ihre Lehrpläne dafür eigene Zeilen enthalten.

Was sich warum geändert hat und wie es geprüft wurde, steht in der [Übersicht der Nachweise](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/kanonischer-kurs-biologie-20261225-v1/README.md).

## 4. Reihenfolge

1. **Zuschnitt, Voraussetzungen, Bilder und Texte.** Fertig seit dem 25. Dezember 2026.
2. **Die Lesung.** Unabhängige Leser prüfen für jeden Baustein Weg, Niveau und Abnahme. Fertig seit dem 25. Dezember 2026. Alle 167 Bausteine wurden ganz gelesen, 64 davon nach Berichtigungen ganz oder in Teilen ein zweites Mal und 18 ein drittes Mal. Wo sich danach nur ein Bild, eine Bildbeschreibung oder der Wortlaut eines Zieltextes änderte, prüften die Leser diese Änderung und den Rest des Bausteins nicht noch einmal.
3. **Der Durchlauf im Chat**, mit einer Pause in jedem Baustein, einmal mit und einmal ohne AutoPilot. Fertig seit dem 25. Dezember 2026. Coach und Lernende liefen mit Claude Sonnet 5.5. Von den 334 Durchgängen waren 312 beim ersten Mal bestätigt, 22 haben wir wiederholt, zwei davon ein zweites Mal. Gescheitert waren sie an der Gesprächsführung oder Technik: Der Coach nannte die Punktzahl nicht, vertippte sich beim Namen eines Werkzeugs oder las die Bewertung vor der Abgabe, oder die Verbindung brach ab. Kein Durchgang scheiterte am Inhalt eines Bausteins. Heimversuche und ihre Messwerte stellt sich der simulierte Lernende vor. Ob sie gelingen, zeigt erst die Erprobung mit echten Lernenden.
4. **Die Länder.** Fertig seit dem 25. Dezember 2026, bis auf das Saarland (Abschnitt 6).
   - **Alle verbindlichen amtlichen Zeilen sind neu zugeordnet.** Zwei Modelle haben jede der 6611 Zeilen gelesen, ein drittes hat entschieden. Jede Zeile nennt jetzt die Lernziele, die ihre Leistung verlangen, und eine Begründung. Danach richten sich die Pflichtziele jedes Landes. Im hessischen Leistungskurs sind es 301 statt 378, in Schleswig-Holstein im Grundkurs 238 statt 139. Was keine Zeile belegt, ist Vorbereitung.
   - **40 Ansichten sind neu.** Jedes Land außer dem Saarland hat jetzt auch eine Ansicht für den Leistungskurs und für die reine Oberstufe. Vorher bekamen Lernende dort den gefilterten Fachkatalog.
   - **Die Abschlussaufgaben des Kurses stehen in den Ländern**, wenn alle Lernziele ihres Bausteins dort Pflicht sind. Nach jeder Änderung der Pflichtziele setzt `python3 scripts/place_course_tasks_in_land_views.py biologie --write` die fehlenden Aufgaben nach.
   - **Für 950 Zeilen fehlt ein passendes Lernziel.** Bei der Zeile steht, was fehlt. Welche Themen das vor allem sind, sagt Abschnitt 6.
   - **Neu gelesen.** 29 Bausteine haben durch geänderte Zieltexte, Lektionen oder Aufgaben einen Teil ihrer Belege verloren. 20 davon wurden ganz oder in den geänderten Teilen neu gelesen, bei den übrigen nur der Weg. Dabei fielen drei Abschlussaufgaben auf, die nicht alles prüften, was die Lernziele verlangen: „Wann läuft das Pferd wieder rund?“, „Die Anzeige im Bootshaus“ und „Ein Tasthaar in Bewegung“. Sie sind ergänzt und danach unabhängig bestätigt. Die betroffenen Durchgänge im Chat sind wiederholt.

5. **Die drei Kurse als Ganzes** ([#669](https://github.com/enpasos/skillpilot/issues/669)). Die Klassen 5 bis 10, der Grundkurs und der Leistungskurs bekommen M8 und M9 jeweils als ganzer Kurs. Was jeder dafür braucht, steht unter [Den ganzen Kurs belegen](m9-mathematik-physik.md#den-ganzen-kurs-belegen).
   - **Anforderungen.** Fertig seit dem 26. Dezember 2026. Der Vergleich mit den Bildungsstandards und den Länderthemen ohne Lernziel hat 40 neue Lernziele in [16 neuen Bausteinen](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/kanonischer-kurs-biologie-20261225-v1/standards-20261226/README.md) ergeben. „Missbrauch der Evolutionstheorie“ gehört jetzt zum Grundkurs, weil die Standards das auf grundlegendem Niveau verlangen.
   - **Ordner.** Jeder Ordner hat seine Frage in beiden Sprachen. Bei jedem braucht der letzte Baustein mindestens zwei andere, in einem Ordner aus zwei Bausteinen den anderen. Sechs Lernziele haben dafür Voraussetzungen dazubekommen, eine Abschlussaufgabe hat eine neue Fassung. Eine zweite neue Fassung, „Eine Buchseite von 1934“, prüft jetzt wirklich, wie Vorstellungen aus der Evolutionstheorie missbraucht wurden. Die Bausteine von zwölf weiteren Ordnern hatten keine gemeinsame Frage. Diese Ordner sind seit dem 27. Dezember 2026 aufgelöst, und ein gespeicherter Lernplan liest sie als ihre Bausteine. Am selben Tag haben 28 ältere Aufgaben den Kurs ohne Land verlassen. Beides folgt der [Liste](https://github.com/enpasos/skillpilot/issues/669#issuecomment-8090496297) und ihren beiden Nachträgen ([erster](https://github.com/enpasos/skillpilot/issues/669#issuecomment-8102166893), [zweiter](https://github.com/enpasos/skillpilot/issues/669#issuecomment-8110021626)), denen der Product Owner zugestimmt hat. Im Katalog und als gespeicherte Ergebnisse bleiben die Aufgaben.
   - **Vollständige Arbeiten.** Fertig seit dem 26. Dezember 2026. Der [Grundkurs](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/building-blocks/biologie/paper.biology-abitur-gk-1.md) und der [Leistungskurs](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/building-blocks/biologie/paper.biology-abitur-lk-1.md) haben je eine Abiturarbeit nach dem Aufbau des IQB. Vier Aufgaben stehen zur Wahl, drei werden bearbeitet, im Grundkurs mit zusammen 90 Punkten in 255 Minuten, im Leistungskurs mit 120 Punkten in 300 Minuten. Die Klassen 5 bis 10 schließen mit [einer Arbeit](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/building-blocks/biologie/paper.biology-final-paper-grade-10.md) aus vier Aufgaben, 60 Punkte in 180 Minuten. Zwei Modelle haben jede Aufgabe ohne die Lösung bearbeitet. Ein drittes, das nicht mitgeschrieben hat, hat sie in beiden Sprachen nachgerechnet und die ganze Arbeit für jede erlaubte Auswahl geprüft.
   - **Fragen, Titel und Reihenfolge.** Ein unbeteiligtes Modell hat jeden der drei Kurse zur Probe ganz gelesen. Vier Ordner und ein Baustein fragen seitdem genauer oder heißen treffender, sechs englische Fragen und Titel sind berichtigt. „Sicher im Fachraum und draußen“ steht jetzt in Klasse 6, bevor Lernende zum ersten Mal etwas im Fachraum nachweisen. Die Lektion zur Pubertät nennt auch den ersten Samenerguss.
   - **Weg im Chat.** Die Übergänge zwischen den Klassen und Halbjahren und die drei Arbeiten sind mit und ohne AutoPilot gespielt, zusammen 34 Gespräche. Ein unbeteiligtes Modell hat jedes nachgerechnet. Dabei fiel auf, dass zwei Punktezeilen in „Wie schnell entsteht der Farbstoff?“ mehr verlangten als die Aufgabe. Die neue Fassung verlangt genau das Gefragte. Ihr Baustein und die Übergänge von E1 nach E2 sind danach neu gespielt. Coach war Claude Sonnet 5.6. Nur im Übergang von Q1 nach Q2 des Leistungskurses war es Sonnet 5.5: Dort lehnte der Schutzfilter von Sonnet 5.6 die Aufgabe zur Gentherapie der Haut ab, und Claude Code machte von sich aus mit Sonnet 5.5 weiter.
   - **Lesungen und der Weg durch den ganzen Kurs.** Fertig seit dem 27. Dezember 2026. Unbeteiligte Modelle haben jede Ebene der drei Lernkarten auf Deutsch und Englisch am Laptop und am Telefon angesehen und jeden Kurs ganz gelesen. Keine der Lesungen fand etwas, das Lernende aufhält. Ein Lauf am Testbackend kommt in jedem Kurs mit und ohne AutoPilot bis ans Ende. Offen bleiben dabei nur die Kartenstapel, denn Karten verlassen den Kasten erst in der Abfrage mit Abstand. **Ändert jemand einen Titel, eine Frage, einen Platz, die Reihenfolge oder eine Voraussetzung, gelten beide Lesungen und der Lauf nicht mehr.** Sie sind dann vor dem Zusammenführen zu erneuern, denn die CI hält M8 fest.

### Regeln für die Texte

Zu den Regeln aus [Chemie](m9-chemie.md#was-wir-beim-schreiben-gelernt-haben) kommen für Biologie diese dazu:

- **Keine Anpassung aus Absicht.** Tiere und Pflanzen passen sich nicht an, weil sie es wollen oder brauchen. Die Texte erklären Angepasstheit mit Variation, Vererbung und Auslese.
- **Keine Leiter der Entwicklung.** Heutige Arten stammen nicht voneinander ab, sie haben gemeinsame Vorfahren.
- **Heimversuche bleiben harmlos und tierfreundlich.** Beobachtet wird, ohne Tiere zu stören. Keime werden nicht angezüchtet, eigenes Blut wird nicht untersucht.
- **Sexualität, Krankheit und Sucht** behandeln die Texte sachlich und ohne Beschämung. Aufgaben fragen nie nach der eigenen Gesundheit, dem eigenen Körper oder der eigenen Familie. Sie arbeiten mit erfundenen Personen und nennen Hilfsangebote.

### Ein Paket einbauen

Die Schritte stehen im [Plan für Mathematik und Physik](m9-mathematik-physik.md#ein-paket-einbauen). Für Biologie kommen diese Werkzeuge dazu:

| Schritt | Werkzeug |
| --- | --- |
| Paket einbauen | `scripts/integrate_building_block_package.py --subject biologie` |
| Ansichten ohne Land schreiben | `scripts/canonical_school_course.py` |
| Bindungen der Lernziele und Aufgaben erneuern | `app/scripts/renewChemistryCourseBindings.ts --subject biologie --goal <id> --write` |
| Quellen des Lernzielbuchs erneuern | `app/scripts/buildGoalBookSourceAtlasInputs.ts --config app/scripts/config/goal-books/de-gym-biology-national-atlas.inputs.json` |

**Jedes neue oder geänderte Lernzielbild bringt seine englische Fassung mit** (Product Owner, 28. Dezember 2026). Wie sie entsteht, von wem sie geprüft und wie sie eingetragen wird, steht unter [English editions of the goal images](../qa-ci/goal-image-editions.md).

## 5. Womit wir das Niveau vergleichen

Kriterium 3 verlangt den Vergleich mit echten Abituraufgaben. Das IQB veröffentlicht die [Poolaufgaben der Länder](https://www.iqb.hu-berlin.de/de/schule/aufgaben/sekii/abiturpr%C3%BCfungsaufgaben-biologie/) samt Erwartungshorizont. Für 2025 und 2026 sind das 55 Aufgaben auf beiden Niveaus. Wir verweisen auf sie und übernehmen keine Texte.

| Halbjahr | Poolaufgaben, grundlegend | Poolaufgaben, erhöht |
| --- | --- | --- |
| Q1 | Eisenspeicherkrankheit · Farbblindheit · Von-Willebrand-Faktor · Werner-Syndrom | Eisenspeicherkrankheit · Farbblindheit · Quorum Sensing |
| Q2 | Elefanten · Mauergecko · Synapsengifte · Cannabis · Chili · Trichternetzspinne | Dscheladas · Giraffe · Elefanten · Katzenminze · Narkosemittel · Parkinson · Riesenläufer |
| Q3 | Weißklee · Tomaten · Leuchtmoose · Tödliche Höhe · Auwald · Alpenschneehase · Algenkultur | C3/C4-Pflanzen · Cyanobakterien · Mitochondrien · Mikroben-Hefe · Ostsee · Seetang-Wälder · Polardorsch |

Für die Klassen 5 bis 10 gibt es keine Abituraufgaben. Dort vergleichen die Leser mit den Aufgabenbeispielen der Kultusministerkonferenz zum Mittleren Schulabschluss in Biologie.

## 6. Befunde im Bestand

- **Eine alte Aufgabe ist nicht lösbar.** „Sek-II-Abschlussaufgaben Biologie bearbeiten“ kündigt Material an, das nicht dabei ist. Im Kurs ohne Land fehlt sie deshalb. Seit dem 27. Dezember 2026 steht sie auch in keiner Länderansicht mehr, nachdem der Product Owner zugestimmt hat. Gespeicherte Ergebnisse bleiben, und gespeicherte Pläne werden ohne sie gelesen.
- **Themen einzelner Länder.** Was mehrere Länder verlangten und dem Kurs fehlte, lehren seit dem 26. Dezember 2026 eigene Bausteine, zum Beispiel Pilze, wirbellose Tiere oder das Leben in der Erdgeschichte. Die Zeilen der Länder sind diesen neuen Lernzielen noch nicht zugeordnet. Acht Themen, die nur einzelne Zeilen nennen, haben weiter keinen Baustein: Bau und Keimung von Samen, pflanzliche Gewebe, Belastung im Sport, Vesikeltransport, Feinbau des Muskels, weitere Hormonsysteme, konvergente Entwicklung und Chemosynthese.
- **Oberstufenziele in der Sekundarstufe I.** In Sachsen, Thüringen, Hamburg und Sachsen-Anhalt verlangen einzelne Zeilen bis Klasse 10 etwas, das bei uns erst ein Lernziel der Oberstufe lehrt. Es ist dort Pflicht, wenn die Zeile die ganze Leistung verlangt. Eigene Lernziele auf dem Niveau der Sekundarstufe I wären besser.
- **Das Saarland ist nur bis Klasse 6 neu gelesen.** Die amtliche Seite gibt die Lehrpläne ab Klasse 7 nicht für den automatischen Abruf frei. Dort gilt die bisherige Zuordnung, und eine eigene Ansicht für den Leistungskurs und die reine Oberstufe fehlt.
- **Kleine Bildmängel** bleiben bei 18 Lernzielen stehen, etwa ein Fühler zu viel. Sie stören das Verständnis nicht und werden bei nächster Gelegenheit behoben.
- **Lernkarten in den Ländern.** Ein Stapel zeigt in jedem Land alle seine Karten, auch zu Lernzielen, die dort niemand lernt. In Mathematik, Physik und Wirtschaftswissenschaften beschränkt der Server die Karten auf das, was das gewählte Land unterrichtet (`DECKS_WITHIN_CURRICULUM` in `LearnerService.java`). Das fehlt hier noch.
