# Politik und Wirtschaft bis M9

*Arbeitsplan von Claude, 29. Dezember 2026, ergänzt am 1. Januar 2027. Das Ziel M9 ist in allen drei Kursen erreicht: in den Klassen 8 bis 10, im Grundkurs und im Leistungskurs, jeweils ohne Land.*

Was zu einem Baustein gehört, wie geprüft wird und wie der Aufwand klein bleibt, steht im [Plan für Mathematik und Physik](m9-mathematik-physik.md) und gilt hier ebenso. Aufbau und Kursgrenzen folgen dem [kanonischen Kurs](kanonischer-kurs-konzept.md), die Bedingungen für M9 dem [QS-Konzept](../concept/curriculum-quality-and-human-trial.md#sec-qa-learning-quality-m9). Den Weg hat [Wirtschaftswissenschaften](m9-wirtschaft.md) vorgemacht. Dieser Plan nennt nur, was für Politik und Wirtschaft eigen ist.

## 1. Wo wir stehen

**Der Kurs ist gebaut.** Er hat 281 Bausteine mit 538 Lernzielen. 145 Bausteine teilt er mit Wirtschaftswissenschaften. Die 136 eigenen Bausteine zu Politik und Gesellschaft haben Lektion, Übung und Abschlussaufgabe auf Deutsch und Englisch, jedes ihrer 273 Lernziele hat ein Bild in beiden Sprachen. Dazu kommen eine Arbeit nach Klasse 10, je eine Abiturarbeit für Grundkurs und Leistungskurs und fünf Kartenstapel mit 89 Karten.

**Jeder Baustein ist unabhängig gelesen und gelöst.** Zwei getrennte Läufe eines Modells, das nichts davon geschrieben hat, haben jeden eigenen Baustein ganz gelesen und seine Aufgabe gelöst. Danach ist er berichtigt, und was sich dabei geändert hat, ist noch einmal gelesen. Auch die Anforderungsliste, die Lernkarten, die drei Arbeiten und die drei Kurse als Ganzes sind unabhängig gelesen.

**Jeder Baustein ist im Chat durchlaufen,** mit und ohne AutoPilot, ebenso jeder Übergang zwischen zwei Klassen oder Halbjahren und die drei Arbeiten. Damit haben alle 281 Bausteine M9 und die drei Kurse als Ganzes M8 und M9. Den Stand je Baustein berechnet der [Bericht](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/school-building-block-quality-status.json), der Zuschnitt steht in `scripts/config/canonical-course-politik-und-wirtschaft.json`.

| Kursteil | Bausteine | davon gemeinsam mit Wirtschaft | Lernziele | davon neu |
| --- | ---: | ---: | ---: | ---: |
| Klassen 8 bis 10 | 95 | 49 | 175 | 27 |
| E1 und E2 | 35 | 23 | 71 | 6 |
| Grundkurs, Q1 bis Q3 | 80 | 47 | 165 | 10 |
| Leistungskurs-Kern, Q1 bis Q3 | 49 | 20 | 84 | 15 |
| Erweiterungen | 22 | 6 | 43 | 0 |
| **Summe** | **281** | **145** | **538** | **58** |

**Das ändert sich für Lernende.** Lernkarte, Vorschläge und Aufgaben folgen jetzt dem Kurs, ohne Land und in allen 16 Ländern. Gespeicherte Ergebnisse, Lernpläne und Kartenstände bleiben gültig.

## 2. Wie der Kurs aufgebaut ist

Das Fach beginnt in Klasse 8. Die Klassen 8 bis 10 und die Einführungsphase sind für alle gleich. Ab Q1 wählt man Grundkurs oder Leistungskurs. Neuer Stoff endet in Q3, Q4 gehört der Wiederholung und den Abituraufgaben. Ein Ordner hat eine größere Frage, und sein letzter Baustein führt die anderen zusammen.

### Gemeinsame Bausteine mit Wirtschaftswissenschaften

Ein gemeinsamer Baustein ist nur einmal da: eine Lektion, eine Übung, eine Abschlussaufgabe und ein gespeichertes Ergebnis. Der Zuschnitt dieses Kurses verweist auf ihn und legt nur Zeit und Niveau fest. Geteilt werden immer ganze Bausteine. Geprüft wird ein Baustein dort, wo er gebaut ist, und sein Ergebnis gilt in beiden Kursen.

72 Bausteine stehen nur in Wirtschaftswissenschaften, 37 davon als Erweiterung. Sie zeigen vor allem das Unternehmen von innen, zum Beispiel Bilanz, Investition, Personal und Strategie, oder vertiefen Geldpolitik, Währung und Vertragsrecht.

### Klassen 8 bis 10

| Zeit | Ordner | Frage | Bausteine | davon gemeinsam |
| --- | --- | --- | ---: | ---: |
| Klasse 8 | Aufwachsen und zusammenleben | Was prägt Menschen, und wie kommen sie miteinander zurecht? | 6 | 0 |
| Klasse 8 | Mitreden in Schule und Gemeinde | Wo können Jugendliche heute schon mitentscheiden? | 4 | 0 |
| Klasse 8 | Sich eine Meinung bilden | Wie bilde ich mir eine Meinung, auf die ich mich verlassen kann? | 6 | 0 |
| Klasse 8 | Mit Geld auskommen | Was kann sich ein Haushalt heute leisten, und was bedeutet das für die nächsten Monate? | 6 | 6 |
| Klasse 8 | Klug und sicher einkaufen | Wie trifft man gute Kaufentscheidungen, und was hilft, wenn etwas schiefgeht? | 6 | 6 |
| Klasse 9 | Märkte und Preise | Wer bestimmt, was ein Döner kostet? | 4 | 4 |
| Klasse 9 | Menschen und Unternehmen | Wer hat in einem Unternehmen welche Interessen? | 7 | 7 |
| Klasse 9 | Arbeiten und Beruf | Welche Arbeit passt zu einem Menschen, und welche Regeln gelten dort? | 8 | 8 |
| Klasse 9 | Recht im Alltag | Wie hilft das Recht, wenn etwas Unrechtes geschehen ist? | 4 | 4 |
| Klasse 9 | Vor Willkür geschützt | Was schützt Menschen vor der Macht des Staates und der Mehrheit? | 4 | 0 |
| Klasse 9 | Wählen und regieren | Wer entscheidet in Deutschland, und wer hat sie dazu beauftragt? | 7 | 0 |
| Klasse 10 | Demokratie braucht Mitmachen | Wie verschaffen sich Menschen zwischen zwei Wahlen Gehör? | 5 | 0 |
| Klasse 10 | Die Wirtschaft als Ganzes | Wie hängen Haushalte, Unternehmen und Staat zusammen, und wann soll der Staat eingreifen? | 7 | 7 |
| Klasse 10 | Zusammenhalt in der Vielfalt | Was hält eine Gesellschaft zusammen, in der Menschen verschieden leben und verschieden viel haben? | 4 | 0 |
| Klasse 10 | Eine Welt | Welche Aufgaben kann kein Land allein lösen? | 5 | 3 |
| Klasse 10 | Europa gemeinsam | Was entscheiden die Europäer gemeinsam, und warum? | 6 | 2 |
| Klasse 10 | Frieden und Sicherheit | Wie lässt sich ein Krieg verhindern oder beenden? | 4 | 0 |

Einzelne Bausteine: Klasse 8: „Wünsche und knappe Mittel“, „Was eine Entscheidung kostet“

### Einführungsphase und Grundkurs

| Zeit | Ordner | Frage | Bausteine | davon gemeinsam |
| --- | --- | --- | ---: | ---: |
| E1 | Aufwachsen und dazugehören | Wie prägt eine Gesellschaft die Menschen, und wie viel Gleichheit lässt sie zu? | 3 | 0 |
| E1 | Eine Gesellschaft verändert sich | Wohin verändert sich unsere Gesellschaft, und woran lässt sich das belegen? | 6 | 0 |
| E1 | Oben und unten | Wie ungleich ist die Gesellschaft, und wie durchlässig ist sie? | 5 | 3 |
| E2 | Wie Menschen entscheiden | Kann man vorhersagen, was Menschen tun, die sich frei entscheiden? | 3 | 3 |
| E2 | Wie Märkte arbeiten | Was leisten Märkte, und wann darf der Staat in den Preis eingreifen? | 5 | 5 |
| E2 | Wachstum und Wohlstand | Geht es einer Gesellschaft besser, wenn ihre Wirtschaft wächst? | 3 | 3 |
| E2 | Umwelt als gemeinsames Gut | Warum schädigt vernünftiges Handeln der Einzelnen die Umwelt, und was kann Politik dagegen tun? | 8 | 7 |
| Q1 | Verfassung und Rechtsstaat | Wie begrenzt das Grundgesetz die Macht des Staates? | 7 | 0 |
| Q1 | Wählen und mitbestimmen | Wie kommt der Wille der Bevölkerung in die Politik? | 5 | 0 |
| Q1 | Medien und Öffentlichkeit | Wer bestimmt, worüber ein Land spricht? | 3 | 0 |
| Q1 | Interessen und Gemeinwohl | Wie wird aus vielen Interessen eine Politik für alle? | 3 | 0 |
| Q1 | Europäische Union | Wer entscheidet in Europa, und wie demokratisch ist das? | 4 | 0 |
| Q2 | Eine Ordnung für die Wirtschaft | Wie viel Freiheit und wie viele Regeln braucht eine Marktwirtschaft? | 3 | 3 |
| Q2 | Der Staat nimmt ein und gibt aus | Wer soll wie viel zahlen, und wofür? | 3 | 3 |
| Q2 | Ungleichheit und Sozialstaat | Wie viel Ungleichheit verträgt eine Gesellschaft, und was soll der Staat tun? | 3 | 3 |
| Q2 | Auf und Ab der Wirtschaft | Was kann der Staat gegen eine Wirtschaftskrise tun? | 7 | 7 |
| Q2 | Arbeit für alle | Warum finden nicht alle Arbeit, und was lässt sich dagegen tun? | 4 | 4 |
| Q2 | Stabiles Geld | Wer sorgt dafür, dass Geld seinen Wert behält? | 5 | 5 |
| Q3 | Krieg und Frieden | Was hilft gegen Krieg, und wer kann etwas tun? | 8 | 0 |
| Q3 | Handel über Grenzen | Wem nützt der Welthandel? | 6 | 6 |
| Q3 | Europa als Wirtschaftsraum | Was gewinnt ein Land, wenn es Markt und Währung mit anderen teilt? | 5 | 5 |
| Q3 | Verantwortung in der Weltwirtschaft | Wie lässt sich Wohlstand weltweit fair und verträglich erreichen? | 7 | 6 |
| Q3 | Regieren ohne Weltregierung | Wie entstehen Regeln für die Welt, und wer darf sie bestimmen? | 3 | 1 |

Einzelne Bausteine: E2: „Ökonomisch fragen“, „Eine eigene Frage untersuchen“ · Q2: „Wie ein Betrieb herstellt“, „Wie sich Arbeit verschiebt“, „Grenzen des Wachstums“ · Q3: „Wenn das Ausland weniger bestellt“

### Zusätzlich im Leistungskurs

| Zeit | Ordner | Frage | Bausteine | davon gemeinsam |
| --- | --- | --- | ---: | ---: |
| Q1 | Staat und Demokratie in der Theorie | Welche Ideen von Staat und Demokratie prägen unsere Politik? | 6 | 0 |
| Q1 | Politische Systeme im Vergleich | Was unterscheidet Demokratien von Diktaturen, und was hält sie am Leben? | 3 | 0 |
| Q1 | Parteien, Wahlen und Medien vertieft | Was bewegt Menschen, wenn sie wählen und sich eine Meinung bilden? | 6 | 0 |
| Q2 | Wettbewerb braucht Regeln | Wie schützt der Staat den Wettbewerb, ohne Unternehmen unnötig zu bremsen? | 4 | 4 |
| Q3 | Macht, Recht und Weltordnung | Gilt zwischen Staaten das Recht oder die Macht? | 6 | 1 |
| Q3 | Gemeinsame Aufgaben der Welt | Warum kommt gemeinsames Handeln weltweit so schwer voran? | 5 | 3 |
| Q3 | Geld über Grenzen | Wie verbinden Währungen und Finanzmärkte die Länder, und warum brechen Krisen aus? | 5 | 5 |
| Q3 | Europa weiterdenken | Wie weit soll die Einigung Europas gehen? | 5 | 2 |

Einzelne Bausteine: Q2: „Rechtsform und Haftung“, „Geld für das Unternehmen“, „Erklärungen der Konjunktur“, „Regeln für Staatsschulden“, „Erklärungen der Inflation“, „Zwei Zentralbanken im Vergleich“, „Der Arbeitsmarkt im Modell“, „Politik für die Arbeit von morgen“, „Sozialstaaten im Vergleich“, „Konjunkturprogramme im Rückblick“ · Q3: „Neuere Erklärungen des Handels“

„Geld über Grenzen“ enthält zwei Bausteine, die im Grundkurs zu „Europa als Wirtschaftsraum“ gehören. Die übrigen drei Bausteine dieses Ordners stehen auch im Leistungskurs.

### Erweiterungen

22 Bausteine verlangen in der Oberstufe nur einzelne Länder: „Kindheit und Jugend früher und heute“, „Wem Jugendliche folgen“, „Jugendkulturen“, „Was Heimat bedeutet“, „Gesundheit als Aufgabe der Politik“, „Nachbarn über die Grenze“, „Jugendschutz in Medien“, „Politik vor Ort erkunden“, „Recht und Gerechtigkeit“, „Mittel des Protests“, „Berechnen und beherrschen“, „Waffenlieferungen und private Militärfirmen“, „Regeln im Krieg“, „Demokratie fördern“, „Die Vereinten Nationen erneuern“, „Bilder vom Krieg“, „Digitale Märkte“, „Wie viel Macht Käufer haben“, „Wen eine Steuer wirklich trifft“, „Schwächere Regionen fördern“, „Lasten zwischen den Generationen“, „Stupser“.

### Was über Grundkurs und Leistungskurs entscheidet

**Für Politik und Wirtschaft gibt es keine Bildungsstandards.** Mehrere Quellen ersetzen sie:

- Die [Prüfungsanforderungen der Kultusministerkonferenz](https://www.kmk.org/fileadmin/veroeffentlichungen_beschluesse/1989/1989_12_01-EPA-Sozialk-Politik.pdf) für Sozialkunde und Politik (EPA, Fassung von 2005) nennen Kompetenzen und Inhaltsfelder und sagen, worin sich Grundkurs und Leistungskurs unterscheiden.
- Für die Klassen 8 bis 10 kommen vier Beschlüsse der Kultusministerkonferenz dazu: zur [Demokratiebildung](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2009/2009_03_06-Staerkung_Demokratieerziehung.pdf), zur [Menschenrechtsbildung](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/1980/1980_12_04-Menschenrechtserziehung.pdf), zur [Europabildung](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2020/2020-10-15-Europabildung-in-der-Schule-m-Anl_01.pdf) und zur [Bildung in der digitalen Welt](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2016/2016_12_08-Bildung-in-der-digitalen-Welt.pdf). Für die Wirtschaft gelten dieselben zwei Dokumente wie in [Wirtschaftswissenschaften](m9-wirtschaft.md#was-uber-grundkurs-und-leistungskurs-entscheidet).
- Das [hessische Kerncurriculum von 2024](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-politik_und_wirtschaft.pdf) sagt bei jedem Themenfeld, was zum grundlegenden und was nur zum erhöhten Niveau gehört.
- Die Lehrpläne aller Länder zeigen, was gemeinsam verlangt wird. Diese Zählung steht [weiter unten](#was-die-lander-gemeinsam-verlangen).

| Kursteil | enthält |
| --- | --- |
| Klassen 8 bis 10 | die Themen der KMK-Dokumente und alles, was mindestens acht Länder verlangen |
| Grundkurs | die EPA, das grundlegende Niveau des Kerncurriculums und jedes politische Thema, das mindestens neun Länder ausdrücklich auch auf grundlegendem Niveau verlangen |
| Leistungskurs-Kern | das erhöhte Niveau von EPA und Kerncurriculum und alles, was mindestens vier Länder ausdrücklich verlangen |
| Erweiterungen | was in der Oberstufe nur einzelne Länder verlangen |

**Bei vier Themen hat die Zählung entschieden.** Theorien der Demokratie und Theorien der internationalen Politik verlangen je zehn Länder auch auf grundlegendem Niveau. Beide stehen deshalb im Grundkurs. Den Vergleich politischer Systeme und den Internationalen Strafgerichtshof verlangen dort weniger als neun Länder. Beide stehen im Leistungskurs. Demokratie und Diktatur unterscheiden alle schon in Klasse 9.

**Der Grundkurs ist der größte aller Fächer.** Mit der Einführungsphase hat er 115 Bausteine, in Mathematik sind es 92 und in Wirtschaftswissenschaften 89. Das Kerncurriculum nennt für jedes Halbjahr von Q1 bis Q3 fünf Themenfelder. Im Unterricht sind davon zwei verbindlich, und in zwei der drei Halbjahre legt ein Erlass ein drittes fest. Der Kurs ohne Land enthält alle fünf, so wie der von Wirtschaftswissenschaften. Ein Land wählt daraus aus.

**Fünf gemeinsame Bausteine nennt keine gemeinsame Anforderung:** „Warum wir tauschen“, „Warum gerade hier“, „Wie sich eine Region wandelt“, „Sich bewerben“ und „Aufschwung und Abschwung“. Sie gehören zu Ordnern, die der Kurs ganz aus Wirtschaftswissenschaften übernimmt.

### Wie ein Land aus dem Kurs auswählt

**Ein Land nimmt einen Baustein ganz, sobald sein Lehrplan ein Lernziel daraus nennt.** Das gilt wie in [Wirtschaftswissenschaften](m9-wirtschaft.md#wie-ein-land-aus-dem-kurs-auswahlt), auch für die gemeinsamen Bausteine. Aus dieser Regel schreibt `scripts/land_school_course.py` 80 Ansichten, für jedes Land fünf.

**Es zählt nur das politische Fach eines Landes.** In acht Ländern gibt es daneben ein eigenes Fach für Wirtschaft. Sein Lehrplan bestimmt den Weg in Wirtschaftswissenschaften, nicht diesen hier. Früher zählten seine 996 Zeilen auch hier mit:

| Land | Fach mit eigenem Lehrplan | Zeilen |
| --- | --- | ---: |
| Baden-Württemberg | Wirtschaft/Berufs- und Studienorientierung, Wirtschaft (Oberstufe) | 101 |
| Berlin und Brandenburg | Wirtschaft-Arbeit-Technik, Wirtschaftswissenschaft (Oberstufe) | je 148 |
| Bremen | Wirtschaft-Arbeit-Technik, Wirtschaftslehre (Oberstufe) | 57 |
| Mecklenburg-Vorpommern | Wirtschaft (Oberstufe) | 82 |
| Saarland | Wirtschaftslehre | 35 |
| Sachsen-Anhalt | Wirtschaftslehre | 207 |
| Thüringen | Wirtschaft und Recht | 218 |

**Fünf gemeinsame Bausteine nennt kein politisches Fach:** „Was eine Entscheidung kostet“, „Risiken absichern“, „Umsatz ist noch kein Gewinn“, „Wenn das Geld weniger kauft“ und „Ab wann sich ein Produkt lohnt“. In den Wegen der Länder sind sie höchstens Vorbereitung.

### Abgleich mit den Vorgaben

Jede einzelne Anforderung mit ihren Lernzielen steht in der [Anforderungsliste](https://github.com/enpasos/skillpilot/blob/main/scripts/config/canonical-course-politik-und-wirtschaft.requirements.json): 126 für die Klassen 8 bis 10, 212 auf grundlegendem und 70 auf erhöhtem Niveau. Vier davon lehrt der Kurs nicht: die Nutzung digitaler Dienste, eine gesunde Lebensführung, die Auswahl der eigenen Medien und die Berufswahl in der Oberstufe. Bei 121 weiteren sagt die Liste, was in die Lektion gehört, was in einem anderen Kursteil steht oder was sich im Chat nicht prüfen lässt, zum Beispiel eine Umfrage mit echten Befragten.

Zwei Modelle, die nichts an der Liste geschrieben haben, haben sie mit den Dokumenten verglichen: das eine vor dem Schreiben der Lektionen, das andere danach und dann auch mit den fertigen Lektionen, Übungen und Aufgaben. Jedes hat zuerst alle Zeilen gelesen und später die geänderten noch einmal. Über jeden Hinweis ist entschieden. Die letzten 33 geänderten Zeilen hat ein weiteres Modell verglichen, das ebenfalls nichts davon geschrieben hat.

### Was die Länder gemeinsam verlangen

Ein Modell hat 4.136 amtliche Zeilen aus 16 Ländern gelesen, auch die der eigenen Wirtschaftsfächer, und jeder ihre Themen zugeordnet. Ein Thema zählt für ein Land, wenn mindestens eine Zeile es verlangt. Die Überschrift nennt das ganze Themenfeld, nicht jedes Land verlangt jeden Teil davon. Die Nummern sind in der Anforderungsliste die „Seite“ des Dokuments `laender-2026-powi`.

**Klassen 8 bis 10.** Gemeinsam ist, was mindestens acht Länder verlangen.

| Nr. | Thema | Länder |
| ---: | --- | --- |
| 1 | Jugend, Identität, Peergroup, Sozialisation | 15: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST |
| 2 | Familie, Rollen, Lebensformen, Geschlecht | 14: BB BE BW BY HB HE HH MV NW RP SH SL SN ST |
| 3 | Schule, Mitbestimmung in der Schule, Klassenrat | 15: BB BE BW BY HB HE HH MV NW RP SH SL SN ST TH |
| 4 | Medien: Nutzung, Funktionen, Nachrichten, soziale Medien | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 5 | Desinformation, Meinungsbildung, Datenschutz, Cybermobbing | 13: BB BE BW BY HE HH MV NW RP SH SL SN ST |
| 6 | Gemeinde, Kommunalpolitik, Beteiligung vor Ort | 14: BB BE BW BY HE HH MV NI NW RP SH SL SN TH |
| 7 | Demokratie: Grundgedanken, Regeln, Konflikte, Kompromiss | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 8 | Grundrechte, Menschenrechte, Kinderrechte | 15: BB BE BW BY HB HE HH MV NW RP SH SL SN ST TH |
| 9 | Grundgesetz, Rechtsstaat, Gewaltenteilung, Föderalismus | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 10 | Verfassungsorgane, Gesetzgebung, Politikzyklus | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 11 | Wahlen, Wahlsystem, Parteien | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 12 | Interessengruppen, Bürgerinitiativen, Protest | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 13 | Extremismus, Populismus, wehrhafte Demokratie | 12: BB BE BW HE HH MV NW RP SH SN ST TH |
| 14 | Recht: Funktionen, Rechtsgebiete, Gerichte, Verfahren | 15: BB BE BW BY HE HH MV NI NW RP SH SL SN ST TH |
| 15 | Jugendrecht, Geschäftsfähigkeit, Jugendstrafrecht | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 16 | Gesellschaft: sozialer Wandel, Demografie, Pluralität | 15: BB BE BW BY HB HE HH MV NW RP SH SL SN ST TH |
| 17 | Soziale Ungleichheit, Armut, Gerechtigkeit, Sozialstaat | 15: BB BE BW BY HB HE HH MV NI NW RP SH SN ST TH |
| 18 | Migration, Integration, Asyl | 12: BB BE BW HB HE HH MV NW RP SH ST TH |
| 19 | Europäische Union: Institutionen, Bürger, Politikfelder | 15: BB BE BW HB HE HH MV NI NW RP SH SL SN ST TH |
| 20 | Internationale Politik, Frieden, Sicherheit, Vereinte Nationen | 14: BB BE BW BY HB HE HH MV NI NW RP SH SN TH |
| 21 | Globalisierung, Entwicklung, Welthandel | 15: BB BE BW BY HB HE HH MV NI NW RP SH SN ST TH |
| 22 | Umwelt, Klima, Nachhaltigkeit | 14: BB BE BW HB HE HH MV NI NW RP SH SN ST TH |
| 23 | Konsum, Haushalt, Geld, Verbraucherschutz | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 24 | Markt, Preis, Wettbewerb, Wirtschaftskreislauf | 15: BB BE BW HB HE HH MV NI NW RP SH SL SN ST TH |
| 25 | Unternehmen, Arbeit, Tarif, Beruf | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 26 | Wirtschaftsordnung, Soziale Marktwirtschaft, Staat in der Wirtschaft | 14: BB BE BW HB HE HH MV NI NW RP SH SN ST TH |
| 27 | Methoden: Recherche, Umfrage, Debatte, Projekt, Urteil | 15: BB BE BW BY HB HE HH MV NI RP SH SL SN ST TH |

**Oberstufe.** Gemeinsam ist, was mindestens neun der 16 Länder verlangen.

| Nr. | Thema | Länder |
| ---: | --- | --- |
| 28 | Gesellschaftlicher Wandel, Demografie, Wertewandel, Modernisierung | 15: BB BE BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 29 | Soziale Ungleichheit, Sozialstruktur, Milieus, Mobilität | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 30 | Sozialisation, Identität, Rollen | 9: BB BE BY HB HE MV NW SH TH |
| 31 | Familie, Geschlecht, Lebensformen, Familien- und Gleichstellungspolitik | 9: BB BE BY HB HE HH MV SH SN |
| 32 | Soziologische Theorien und Gesellschaftsdiagnosen | 12: BW BY HB HE HH NI NW RP SH SN ST TH |
| 33 | Grundgesetz, Grundrechte, Rechtsstaat | 14: BB BE BW BY HB HE HH MV NI NW SH SL SN TH |
| 34 | Verfassungsorgane, Gesetzgebung, Regierungssystem | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 35 | Parteien, Parteiensystem, innerparteiliche Demokratie | 11: BB BE BY HB HE HH NI NW SH SL SN |
| 36 | Politische Beteiligung, direkte Demokratie, Zivilgesellschaft | 15: BB BE BW BY HB HE HH MV NI NW RP SH SL ST TH |
| 37 | Demokratietheorien, Staatstheorien, politische Ideen | 13: BB BE BY HB HH MV NI NW RP SH SN ST TH |
| 38 | Extremismus, Populismus, Gefährdungen der Demokratie | 12: BB BE BY HE HH MV NI NW SH SL ST TH |
| 39 | Medien, Öffentlichkeit, digitale Kommunikation | 15: BB BE BW BY HE HH MV NI NW RP SH SL SN ST TH |
| 40 | Interessenverbände, Lobbyismus, Gemeinwohl | 13: BB BE BY HB HE HH MV NI NW SH SN ST TH |
| 41 | Politische Systeme im Vergleich, Demokratie und Diktatur, Transformation | 9: BB BE BW BY HB HH MV SH TH |
| 42 | Europäische Union: Institutionen, Rechtsetzung, Legitimation | 14: BB BE BW BY HB HE HH NI NW SH SL SN ST TH |
| 43 | Europäische Integration, Erweiterung, Zukunft | 11: BW BY HB HE MV NW RP SH SL SN TH |
| 44 | Wirtschaftskreislauf, Markt, Preisbildung, Konsum | 15: BB BE BW HB HE HH MV NI NW RP SH SL SN ST TH |
| 45 | Bruttoinlandsprodukt, Wachstum, Wohlstand, Lebensqualität | 13: BB BE BW HB HE HH MV NI NW SH SL SN TH |
| 46 | Wirtschaftsordnungen, Soziale Marktwirtschaft, Wettbewerb | 15: BB BE BW HB HE HH MV NI NW RP SH SL SN ST TH |
| 47 | Konjunktur, Fiskalpolitik, Nachfrage- und Angebotspolitik | 14: BB BE BW HB HE HH MV NI NW SH SL SN ST TH |
| 48 | Geldpolitik, Inflation, Euro, Zentralbank | 11: BW HB HE HH MV NW SH SL SN ST TH |
| 49 | Arbeitsmarkt, Tarif, Arbeitswelt | 14: BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 50 | Einkommens- und Vermögensverteilung, Gerechtigkeit | 14: BB BE BY HB HE HH MV NI NW SH SL SN ST TH |
| 51 | Sozialstaat, Sozialpolitik, soziale Sicherung | 13: BB BE BW BY HE HH MV NI NW SH SL SN TH |
| 52 | Umweltpolitik national, externe Effekte, Instrumente | 15: BB BE BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 53 | Globalisierung der Wirtschaft, Welthandel, Standort | 15: BB BE BW BY HB HE HH MV NI NW SH SL SN ST TH |
| 54 | Internationale Klima- und Umweltpolitik, Ressourcen | 13: BB BE BW HB HE HH MV NW SH SL SN ST TH |
| 55 | Internationale Konflikte, Krieg und Frieden, Friedenssicherung | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 56 | Vereinte Nationen, Bündnisse, internationale Organisationen | 14: BB BE BW BY HB HE HH MV NI SH SL SN ST TH |
| 57 | Theorien der internationalen Politik, Weltordnung | 13: BB BE BW HB HE HH MV RP SH SL SN ST TH |
| 58 | Menschenrechte, Völkerrecht, internationale Strafgerichtsbarkeit | 12: BB BE BW BY HH MV NI NW SH SN ST TH |
| 59 | Entwicklung, Entwicklungspolitik, fragile Staaten | 11: BB BE BW BY HB HE NI SH SL ST TH |
| 60 | Global Governance, transnationale Demokratie | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 61 | Methoden: Umfrage, Statistik, Quellen, Urteil, Debatte, Projekt | 15: BB BE BW BY HB HE HH MV NI NW RP SH SL ST TH |
| 62 | Digitalisierung, künstliche Intelligenz, Arbeit der Zukunft | 12: BB BE BW BY MV NI NW RP SL SN ST TH |
| 63 | Unternehmen, Betriebswirtschaft | 14: BB BE BW HB HE HH MV NI NW SH SL SN ST TH |

**Zusätzlich im Leistungskurs.** Diese Punkte verlangen mindestens vier Länder ausdrücklich. Hier haben zwei Modelle unabhängig voneinander gezählt, und über strittige Zeilen ist einzeln entschieden.

| Nr. | Was sie verlangen | Länder |
| ---: | --- | --- |
| 64 | Klassische Theorien des Staates untersuchen und vergleichen. | 7: BW BY HH MV SH SN TH |
| 65 | Parlamentarische und präsidentielle Regierungssysteme vergleichen. | 5: BW BY SH SN TH |
| 66 | Politische Systeme nach Merkmalen der Herrschaft vergleichen und einordnen. | 6: BW BY HB MV SN TH |
| 67 | Untersuchen, wie eine Demokratie in eine Krise gerät, und Maßnahmen beurteilen, die sie schützen oder weiterentwickeln. | 11: BB BE BY HH MV NW RP SH SN ST TH |
| 68 | Untersuchen, wie Deutungen und Sprache eine politische Auseinandersetzung prägen. | 8: BB BE BY HE HH RP SH SN |
| 69 | Wahlbeteiligung und Nichtwählen als Herausforderung für die Demokratie untersuchen. | 4: BW MV RP ST |
| 70 | Verschiedene Modelle des Sozialstaats vergleichen. | 6: BW BY HH RP SH SN |
| 73 | Erklären, wie der Staat den Wettbewerb schützt, und die Wettbewerbspolitik beurteilen. | 6: HE NW RP SH SL SN |
| 74 | Internationalen Handel mit Theorien des Außenhandels erklären. | 8: BB BE HE HH NI NW SH ST |
| 75 | Akteure und Maßnahmen der Entwicklungszusammenarbeit untersuchen und beurteilen. | 7: BW BY HE MV NI SL TH |
| 76 | Untersuchen, welche Rolle Nichtregierungsorganisationen und Unternehmen in der internationalen Politik und Wirtschaft spielen, und ihren Einfluss beurteilen. | 6: BB BE BY HH RP ST |
| 77 | Untersuchen, wer auf Finanzmärkten handelt und welche Bedeutung Finanzmärkte für die Wirtschaft haben. | 4: HH NW RP SH |
| 78 | Untersuchen und beurteilen, wie nationale Interessen und gemeinsame Politik in der Europäischen Union aufeinandertreffen. | 5: HB HE NW SH SN |
| 79 | Den Konflikt zwischen der Souveränität eines Staates und dem Schutz seiner Bevölkerung untersuchen und beurteilen. | 4: BW RP SH SN |
| 80 | Was Verfassung und Gesetze vorsehen, mit der politischen Wirklichkeit vergleichen. | 4: BY HE MV SH |
| 81 | Beschreiben, wie sich die Weltordnung verändert, und Vorstellungen von ihr beurteilen. | 6: BW HB HH RP SH SN |
| 82 | Die Europäische Union als Gemeinschaft des Rechts und der Werte beurteilen. | 4: BY RP SH SL |
| 83 | Untersuchen, wie wirtschaftliche Macht in den internationalen Beziehungen wirkt. | 4: HH NI NW ST |
| 86 | Untersuchen, wie digitale Verfahren die Beteiligung an politischen Entscheidungen verändern. | 7: BW BY HH NI NW SH ST |
| 87 | Hybride Maßnahmen und Bedrohungen aus dem Cyberraum einordnen. | 8: BB BE BW BY MV RP SH ST |
| 88 | Untersuchen und beurteilen, wie sich Konflikten vorbeugen und Frieden nach einem Konflikt aufbauen lässt. | 9: BB BE BW BY HE NI SL SN ST |
| 89 | Den Wandel der Arbeitswelt durch Digitalisierung untersuchen und seine Folgen beurteilen. | 4: BY HH NI SN |
| 90 | Eigene Entwürfe einer künftigen Gesellschaft entwickeln und an demokratischen Werten prüfen. | 6: BB BE BY RP SH SN |
| 91 | Politische Weltanschauungen unterscheiden und hinter politischen Positionen erkennen. | 5: HB HH SL SN TH |
| 92 | Die Konkurrenztheorie der Demokratie erklären und mit anderen Demokratietheorien vergleichen. | 4: BW RP SN TH |
| 93 | Ursachen und Folgen von Politikverdrossenheit untersuchen. | 4: MV NW ST TH |
| 94 | Die Ziele der Vereinten Nationen für nachhaltige Entwicklung erklären und Abkommen daran messen. | 6: BB BE BW BY NI SL |
| 95 | Menschenfeindliche Einstellungen wie Rassismus und Antisemitismus untersuchen und beurteilen, was Staat und Gesellschaft dagegen tun können. | 7: BB BE BY HE HH MV RP |

### Was die Länder darüber hinaus verlangen

Zwei Modelle haben unabhängig voneinander jede der 3.140 Zeilen der politischen Fächer den Lernzielen zugeordnet, und wo sie sich unterschieden, hat ein drittes entschieden. 1.612 Zeilen deckt der Kurs ganz, bei 1.528 bleibt ein Teil offen.
Offen bleibt meist ein einzelnes Beispiel oder ein Fachbegriff, den nur ein Land nennt. Damit dabei kein ganzes Thema untergeht, haben zwei weitere Läufe alle 1.818 Zeilen der Oberstufe nach 82 Themen durchgesehen und gezählt, welche Länder ein Thema ausdrücklich verlangen. Das hat den Zuschnitt noch einmal verändert:

- **Zwei Bausteine kamen dazu.** „Ideen hinter den Programmen“ vergleicht Liberalismus, Konservatismus, demokratischen Sozialismus und ökologisches Denken. „Wettbewerb um Stimmen“ behandelt die Konkurrenztheorie der Demokratie und die Politikverdrossenheit.
- **Fünf Bausteine sind von der Erweiterung in den Leistungskurs gerückt**, weil mindestens vier Länder sie ausdrücklich verlangen: „Utopien und Prognosen“, „Digital mitbestimmen“, „Politik für die Arbeit von morgen“, „Krieg ohne Kriegserklärung“ und „Frieden von unten aufbauen“.
- **Drei Lektionen erklären jetzt auch die Begriffe „neue Kriege“, „Ressourcenkonflikt“ und „Sozialstaatsgebot“.**
- **Zwei Anforderungen sind genauer.** Freihandel und Schutz der eigenen Wirtschaft abzuwägen gehört jetzt zum Grundkurs. Im Leistungskurs steht der Umgang mit menschenfeindlichen Einstellungen als eigene Anforderung in der Liste. Beides lehrt der Kurs schon.

Vier Themen bekommen keinen eigenen Baustein. Energiepolitik verlangen ausdrücklich nur Hamburg und Schleswig-Holstein, zivilen Ungehorsam nur Berlin, Brandenburg und Mecklenburg-Vorpommern. Gesundheitspolitik steht in den meisten Lehrplänen nur als Beispiel. Versicherungs-, Versorgungs- und Fürsorgeprinzip nennt allein Baden-Württemberg alle drei.

Manche Zeile steht wörtlich gleich an mehreren Stellen: im Grund- und im Leistungskurs eines Landes oder in Berlin und in Brandenburg, die ihren Lehrplan gemeinsam haben. Solche Zeilen sind einmal für alle Stellen entschieden. Sonst ordnen zwei Kurse desselben Landes ihre Ordner verschieden.

## 3. Was sich an den Lernzielen geändert hat

Das [Verzeichnis](m9-politik-und-wirtschaft-lernziele-2026-12-29.md) nennt jedes Lernziel, das mit dem Zuschnitt neu ist, ruht oder eines aus Wirtschaftswissenschaften ersetzt.

- **198 Lernziele ruhen.** Die meisten sagen dasselbe wie ein anderes. Bei 105 davon ist der Ersatz ein schon geprüftes Lernziel aus Wirtschaftswissenschaften.
- **215 Lernziele bleiben** und sind neu formuliert. Viele waren schwer zu verstehen oder nicht prüfbar. 90 haben erstmals einen englischen Titel.
- **58 neue Lernziele** schließen Lücken, zum Beispiel: eine Meldung auf ihre Belege prüfen, Extremismus an Merkmalen erkennen, Regeln für Zuwanderung und Asyl unterscheiden, Wahlverhalten mit Modellen erklären. Zwei davon kamen beim Schreiben dazu, weil ein Lernziel zwei Fähigkeiten verlangte: „Kontrollrechte der Opposition erklären“ und „Sich vor Gericht gegen eine Anordnung wehren“.
- **Acht weitere gemeinsame Bausteine** kamen dazu, weil politische Fächer einzelner Länder sie verlangen: „Wie ein Produkt seine Käufer erreicht“, „Ein eigenes Geschäft planen“, „Digitale Märkte“, „Wie viel Macht Käufer haben“, „Wen eine Steuer wirklich trifft“, „Schwächere Regionen fördern“, „Lasten zwischen den Generationen“, „Stupser“.
- **Voraussetzungen.** Ein Lernziel verlangt nur, was der nächste Schritt wirklich braucht. Früher bauten 157 der 215 Lernziele nur auf dem Einstieg des Fachs auf. 35 eigene Lernziele setzen ein gemeinsames Lernziel aus der Wirtschaft voraus, das im Kurs vorher steht.
- **Jeden Text** haben zwei Modelle unabhängig geprüft, und ein drittes hat über ihre Hinweise entschieden.
- **Alle 20 älteren Aufgaben ruhen.** 19 davon verlangen ein Lernziel, das ruht. Die zwanzigste gehört zu einer Abiturarbeit, deren andere Vorschläge ruhen. Jeder Baustein hat jetzt eine eigene Abschlussaufgabe, und drei neue Arbeiten ersetzen die alten Abiturvorschläge.

Ein ruhendes Lernziel verschwindet aus Lernkarte und Vorschlägen. Gespeicherte Ergebnisse und Lernpläne bleiben gültig.

## 4. Reihenfolge

1. **Der Zuschnitt.** Fertig seit dem 29. Dezember 2026: Bausteine, Ordner, Anforderungsliste und Bericht.
2. **Das Programm für gemeinsame Bausteine.** Fertig: Ein gemeinsames Lernziel zählt in jedem gewählten Fach, dessen Lernkarte es nennt, und sein Ergebnis wird einmal gespeichert.
3. **Das Fundament.** Fertig: Lernziele, Lektionen, Übungen und Abschlussaufgaben für alle eigenen Bausteine, die drei Arbeiten, Karten, Bilder und die Ansichten mit und ohne Land. Dazu kommen die Nachweise für Weg, Niveau und Abnahme aller eigenen Bausteine.
4. **Der Durchlauf im Chat.** Fertig seit dem 1. Januar 2027: jeder eigene Baustein mit und ohne AutoPilot, dazu die Übergänge zwischen den Klassen und Halbjahren und die drei Arbeiten. Die Lesung der ganzen Kurse hat auch in 31 gemeinsamen Bausteinen aus Wirtschaftswissenschaften Fehler gefunden. Sie sind berichtigt, neu gelesen und neu durchlaufen.
5. **Die drei Kurse als Ganzes.** Fertig seit dem 1. Januar 2027. Ein Modell hat sie in Teilen gelesen und 136 Hinweise gegeben. Über jeden ist entschieden, und ein zweites Modell hat danach Lernkarte und Kurs bestätigt. Was nach einer Änderung zu erneuern ist, steht unter [Den ganzen Kurs belegen](m9-mathematik-physik.md#den-ganzen-kurs-belegen).
6. **Die 29 Lernziele in Wirtschaftswissenschaften ruhen,** und die Wege der Länder dort übernehmen die Bausteine dieses Kurses.
7. **Die Lehrpläne der Länder.** Die amtlichen Auszüge werden mit den Dokumenten verglichen, und offene Themen bekommen ein Lernziel oder einen Grund.

### Regeln für die Texte

Zu den Regeln aus [Chemie](m9-chemie.md#was-wir-beim-schreiben-gelernt-haben) und [Wirtschaftswissenschaften](m9-wirtschaft.md#regeln-fur-die-texte) kommen diese dazu:

- **Was umstritten ist, bleibt umstritten.** Eine Lektion zeigt zu einer strittigen Frage mehrere Positionen mit ihren besten Gründen. Das verlangen die EPA und der KMK-Beschluss zur Demokratiebildung, jeweils auf Seite 4.
- **Menschenwürde, Demokratie und Rechtsstaat stehen nicht zur Wahl.** Eine Position, die sie ablehnt, wird so benannt und erscheint nicht als eine Meinung unter anderen.
- **Ein Urteil wird nach seinen Gründen bewertet, nie nach der Position.** Wer eine Maßnahme ablehnt, kann dieselbe Punktzahl erreichen wie jemand, der ihr zustimmt.
- **Keine Fragen nach der Person.** Aufgaben fragen nie nach politischer Überzeugung, Religion, Herkunft, Gesundheit, Familie oder Geld der Lernenden.
- **Parteien, Gemeinden und Personen sind meist erfunden.** Wo ein echter Fall nötig ist, ist er abgeschlossen, mit Quelle und Stand belegt und aus mehreren Sichtweisen dargestellt.
- **Alles ist im Chat lösbar.** Keine Übung verlangt eine Suche im Netz, eine Befragung, einen Besuch oder ein Rollenspiel mit anderen. Karikaturen und Diagramme werden beschrieben, denn der Coach sieht keine Zeichnung.
- **Krieg und Gewalt werden sachlich beschrieben.** Bilder zeigen keine Opfer.

### Woran die Fakten hängen

Zwei Läufe haben unabhängig voneinander 425 Angaben an den Quellen geprüft, bevor die Lektionen sie verwendet haben. Dazu kommen 188 Artikel aus Gesetzen und Verträgen im Wortlaut. Diese Bausteine hängen besonders an einem Gesetz, einem Vertrag oder einem Urteil. Ändert sich die Quelle, werden sie neu geprüft:

| Baustein | Quelle |
| --- | --- |
| Reden im Netz | Recht am eigenen Bild (§ 22 Kunsturhebergesetz) und Urheberrecht |
| Woran man Demokratie erkennt | Artikel 79 Absatz 3 Grundgesetz |
| Aus Stimmen werden Sitze | Bundeswahlgesetz nach der Reform von 2023 und das Urteil des Bundesverfassungsgerichts vom 30. Juli 2024 |
| Bund, Land und Gemeinde | welche Landesverfassungen eigene Grundrechte enthalten |
| Deutschland und seine Partner | Aufgaben des Europarats, Artikel 34 und 35 der Europäischen Menschenrechtskonvention |
| Eine Demokratie wehrt sich | Urteil des Bundesverfassungsgerichts vom 17. Januar 2017 (2 BvB 1/13) zu Parteiverboten |
| Parteien heute | Artikel 21 Grundgesetz |
| Politik auf der Bühne | Pressekodex |
| Verbände und Lobbys | Lobbyregistergesetz, § 2 |
| Was das Gemeinwohl ist | Fraenkel und Rousseau zum Gemeinwohl, am Text |
| Was das Völkerrecht leistet | Artikel 27 Absatz 3 der Charta der Vereinten Nationen |
| Was Deutschland in einem Konflikt tun kann | Parlamentsbeteiligungsgesetz und Urteil des Bundesverfassungsgerichts vom 23. September 2015 (2 BvE 6/11) |
| Europas Beitrag zum Klimaschutz | Klimaschutzinstrumente der EU, Übereinkommen von Paris (Artikel 4 Absatz 16 bis 18) |
| Wenn sich die Verfassung ändert | Artikel 3 Absatz 2 Satz 2 Grundgesetz, eingefügt 1994 |
| Medien als Geschäft | EU-Gesetz über digitale Dienste, Artikel 19 und 27 |
| Recht und Werte in der EU | Artikel 2, 5 und 7 des EU-Vertrags, Artikel 51 der Grundrechtecharta, Verordnung (EU, Euratom) 2020/2092 |
| Konjunkturprogramme im Rückblick | Sparpolitik ab 1930, Konjunkturprogramme von 1967 und 2009 |
| Zwei Zentralbanken im Vergleich | Aufträge der Europäischen Zentralbank und der US-Zentralbank |
| Waffenlieferungen und private Militärfirmen | Kriegswaffenkontrollgesetz |
| Regeln im Krieg | Genfer Abkommen mit Zusatzprotokollen und § 8 Völkerstrafgesetzbuch |

### Ein Paket einbauen

Die Schritte stehen im [Plan für Mathematik und Physik](m9-mathematik-physik.md#ein-paket-einbauen). Ein gemeinsamer Baustein steht im Zuschnitt nur mit `id`, `from`, `term` und `level`. Titel, Frage, Lernziele und Abschlussaufgabe kommen immer aus Wirtschaftswissenschaften.

Nach `scripts/canonical_school_course.py` schreibt `python3 land_school_course.py politik-und-wirtschaft` in `scripts/` die Ansichten der Länder. Sie werden nie von Hand geändert. Danach berechnet `npm --prefix app run apply:applicability` neu, in welchen Ländern ein Lernziel gilt. Vorher `APPLICABILITY_APPLY_SCOPE=51b60137-46e8-5498-973e-ea38bb32f327` setzen, sonst schreibt der Befehl in alle Fächer. Wo ein gemeinsames Lernziel gilt, sagt die Ansicht des Landes. Im Katalog von Wirtschaftswissenschaften steht es nicht.

Die Bindungen eines geänderten Lernziels erneuert `npx tsx scripts/renewChemistryCourseBindings.ts --subject politik-und-wirtschaft --goal <id> --write` in `app/`. Zuschnitt und Ansichten prüfen `python3 -m unittest test_canonical_school_course` und `python3 -m unittest test_land_school_course` in `scripts/`.

## 5. Womit wir das Niveau vergleichen

Kriterium 3 verlangt den Vergleich mit echten Abituraufgaben. Wir verweisen auf diese Quellen und übernehmen keine Texte:

- Die [EPA](https://www.kmk.org/fileadmin/veroeffentlichungen_beschluesse/1989/1989_12_01-EPA-Sozialk-Politik.pdf#page=29) enthalten ab Seite 29 fünf schriftliche Prüfungsaufgaben für den Grundkurs und ab Seite 54 fünf für den Leistungskurs, jeweils mit erwarteten Leistungen. Ab Seite 94 folgen vier mündliche. Wann eine Leistung „gut“ und wann sie „ausreichend“ ist, steht auf Seite 25.
- Der hessische [Abiturerlass für 2027](https://kultus.hessen.de/sites/kultus.hessen.de/files/2026-08/abiturerlass_la_2027.pdf#page=79) legt ab Seite 79 der Datei fest, welche Themenfelder geprüft werden und was dabei auf welchem Niveau verlangt wird.

**Die drei Arbeiten.** Im Abitur stehen je drei Aufgaben mit je 50 Punkten zur Wahl, zwei davon werden bearbeitet: im Grundkurs in 255 Minuten, im Leistungskurs in 300. Bestanden ist mit 45 Prozent. Die Arbeit nach Klasse 10 hat vier Pflichtaufgaben mit je 15 Punkten und dauert 180 Minuten. Sie ist mit der Hälfte der Punkte bestanden. In den Ansichten der Länder fehlen die drei Arbeiten wie in allen anderen Fächern.

**Wer geschrieben und wer gelesen hat.** Den Zuschnitt und die deutschen Zieltexte schrieb Claude Opus 5.6, die englischen GPT-6.2 Astra. Auch die erste Fassung der Voraussetzungen und der Anforderungsliste stammt von GPT-6.2 Astra. Die Lektionen, Übungen und Aufgaben schrieb GPT-6.3 Astra, drei erste Bausteine Claude Opus 5.6. Schon beim Schreiben prüften andere Läufe jeden Baustein.

Danach las GPT-6.2 Sol jeden fertigen Baustein in zwei getrennten Läufen ganz, beim zweiten Mal mit den Bildern. Dabei löste das Modell auch die Abschlussaufgabe und verglich die der Oberstufe mit den Aufgaben der EPA. Die Berichtigungen schrieb GPT-6.3 Astra, einzelne Sätze Claude Opus 5.6. Was sich danach geändert hatte, las ein dritter Lauf von GPT-6.2 Sol noch einmal. 44 Bausteine waren danach noch offen, meist weil sie sich wieder geändert hatten, 13 davon mit einer schwereren Abschlussaufgabe. Sie las Claude Sonnet 5.6, 20 davon ganz. Es fand in 21 Bausteinen 55 Stellen. Claude Opus 5.6 hat sie berichtigt, und ein weiterer Lauf von Claude Sonnet 5.6 hat die geänderten Stellen geprüft. Einwände, die an einem Gesetz oder einer Tatsache hängen, sind vor der Berichtigung an der amtlichen Quelle geprüft. Die gemeinsamen Bausteine sind schon in Wirtschaftswissenschaften gelesen.

Die drei Kurse las zuerst GPT-6.2 Astra Halbjahr für Halbjahr, zuletzt Claude Opus 5.6 von Anfang bis Ende, dazu die Lernkarten und die drei Arbeiten. Die 31 gemeinsamen und die acht eigenen Bausteine, die sich danach geändert haben, las Claude Sonnet 5.6. In den Durchläufen im Chat war Claude Sonnet 5.6 der Coach und in einem getrennten Lauf die lernende Person.
