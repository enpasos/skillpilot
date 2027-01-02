# Wirtschaftswissenschaften bis M9

*Arbeitsplan von Claude, 28. Dezember 2026, zuletzt ergänzt am 1. Januar 2027. Das Ziel M9 ist in allen drei Kursen erreicht, auch in [Politik und Wirtschaft](m9-politik-und-wirtschaft.md).*

Was zu einem Baustein gehört, wie geprüft wird und wie der Aufwand klein bleibt, steht im [Plan für Mathematik und Physik](m9-mathematik-physik.md) und gilt hier ebenso. Aufbau und Kursgrenzen folgen dem [kanonischen Kurs](kanonischer-kurs-konzept.md), die Bedingungen für M9 dem [QS-Konzept](../concept/curriculum-quality-and-human-trial.md#sec-qa-learning-quality-m9). Den Weg haben [Chemie](m9-chemie.md) und [Biologie](m9-biologie.md) vorgemacht. Dieser Plan nennt nur, was für Wirtschaft eigen ist.

## 1. Wo wir stehen

**Der Kurs ist gebaut.** Er hat 217 Bausteine mit 380 Lernzielen. Jeder Baustein hat eine Lektion, eine Übung und eine Abschlussaufgabe, alles auf Deutsch und Englisch. Dazu kommen eine Arbeit nach Klasse 10, je eine Abiturarbeit für Grundkurs und Leistungskurs und elf Kartenstapel mit 130 Karten.

**Jeder Baustein ist unabhängig gelesen und gelöst.** Zwei Leser, die nicht mitgeschrieben haben, prüften Lektion, Übung und Abschlussaufgabe in beiden Sprachen (Abschnitt 5). Auch die Anforderungsliste, die Lernkarten, die drei Arbeiten und die drei Kurse als Ganzes sind unabhängig gelesen.

**Jeder Baustein ist im Chat durchlaufen,** mit und ohne AutoPilot, ebenso jeder Übergang zwischen zwei Halbjahren und die drei Arbeiten. Damit haben alle 217 Bausteine M9. Auch die drei Kurse als Ganzes haben M8 und M9, seit die letzten 29 Lernziele des Katalogs ihren Platz im Kurs [Politik und Wirtschaft](m9-politik-und-wirtschaft.md) haben. Den Stand je Baustein berechnet der [Bericht](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/school-building-block-quality-status.json), der Zuschnitt steht in `scripts/config/canonical-course-wirtschaft.json`.

| Kursteil | Bausteine | Lernziele | davon neu |
| --- | ---: | ---: | ---: |
| Klassen 8 bis 10 | 52 | 93 | 30 |
| E1 und E2 | 31 | 58 | 10 |
| Grundkurs, Q1 bis Q3 | 58 | 111 | 17 |
| Leistungskurs-Kern, Q1 bis Q3 | 37 | 55 | 23 |
| Erweiterungen | 39 | 63 | 1 |
| **Summe** | **217** | **380** | **81** |

**Das ändert sich für Lernende.** Lernkarte, Vorschläge und Aufgaben folgen jetzt dem Kurs, ohne Land und in allen 16 Ländern. Gespeicherte Ergebnisse, Lernpläne und Kartenstände bleiben gültig.

## 2. Wie der Kurs aufgebaut ist

Wirtschaft beginnt in Klasse 8. Die Klassen 8 bis 10 und die Einführungsphase sind für alle gleich. Ab Q1 wählt man Grundkurs oder Leistungskurs. Neuer Stoff endet in Q3, Q4 gehört der Wiederholung und den Abituraufgaben. Ein Ordner hat eine größere Frage, und sein letzter Baustein führt die anderen zusammen.

### Klassen 8 bis 10, Einführungsphase und Grundkurs

| Zeit | Ordner | Frage | Bausteine |
| --- | --- | --- | ---: |
| Klasse 8 | Mit Geld auskommen | Was kann sich ein Haushalt heute leisten, und was bedeutet das für die nächsten Monate? | 6 |
| Klasse 8 | Klug und sicher einkaufen | Wie trifft man gute Kaufentscheidungen, und was hilft, wenn etwas schiefgeht? | 7 |
| Klasse 9 | Märkte und Preise | Wer bestimmt, was ein Döner kostet? | 4 |
| Klasse 9 | Von der Idee zum Unternehmen | Was braucht es, damit aus einer Idee ein Unternehmen wird? | 8 |
| Klasse 9 | Arbeiten und Beruf | Welche Arbeit passt zu einem Menschen, und welche Regeln gelten dort? | 8 |
| Klasse 10 | Die Wirtschaft als Ganzes | Wie hängen Haushalte, Unternehmen und Staat zusammen, und wann soll der Staat eingreifen? | 7 |
| Klasse 10 | Wirtschaft in einer vernetzten Welt | Was hat mein Einkauf mit dem Rest der Welt zu tun? | 5 |
| Klasse 10 | Recht im Alltag | Wie hilft das Recht, wenn etwas Unrechtes geschehen ist? | 4 |
| E1 | Wie Menschen entscheiden | Kann man vorhersagen, was Menschen tun, die sich frei entscheiden? | 3 |
| E1 | Märkte genauer betrachtet | Wann bringt ein Markt gute Ergebnisse und wann nicht? | 4 |
| E1 | Ein Unternehmen aufbauen | Wie wird aus einer Idee ein Betrieb, der sich am Markt behauptet? | 7 |
| E2 | Wachstum und Wohlstand | Was sagt die Größe einer Volkswirtschaft über das Leben der Menschen? | 3 |
| E2 | Wenn Märkte versagen | Warum lösen Märkte manche Probleme nicht von allein? | 6 |
| E2 | Wirtschaften in ökologischen Grenzen | Lassen sich Wachstum und Klimaschutz vereinen? | 4 |
| Q1 | Eine Ordnung für die Wirtschaft | Wie viel Freiheit und wie viele Regeln braucht eine Marktwirtschaft? | 5 |
| Q1 | Ein Unternehmen beurteilen | Woran erkennt man, ob ein Unternehmen gut dasteht? | 4 |
| Q1 | Der Staat nimmt ein und gibt aus | Wer soll wie viel zahlen, und wofür? | 3 |
| Q1 | Ungleichheit und Sozialstaat | Wie viel Ungleichheit verträgt eine Gesellschaft, und was soll der Staat tun? | 5 |
| Q2 | Auf und Ab der Wirtschaft | Was kann der Staat gegen eine Wirtschaftskrise tun? | 8 |
| Q2 | Stabiles Geld | Wer sorgt dafür, dass Geld seinen Wert behält? | 6 |
| Q2 | Arbeit für alle | Warum finden nicht alle Arbeit, und was lässt sich dagegen tun? | 5 |
| Q3 | Handel über Grenzen | Wem nützt der Welthandel? | 6 |
| Q3 | Geld über Grenzen | Wie verbinden Währungen und Finanzmärkte die Länder, und warum brechen Krisen aus? | 7 |
| Q3 | Europa als Wirtschaftsraum | Was gewinnt ein Land, wenn es Markt und Währung mit anderen teilt? | 3 |
| Q3 | Verantwortung in der Weltwirtschaft | Wie lässt sich Wohlstand weltweit fair und verträglich erreichen? | 6 |

Einzelne Bausteine: Klasse 8: „Wünsche und knappe Mittel“, „Was eine Entscheidung kostet“ · Klasse 10: „Ein eigenes Projekt“ · E1: „Ökonomisch fragen“, „Was eine Neuerung auslöst“ · E2: „Zahlen und Schlagzeilen prüfen“, „Eine eigene Frage untersuchen“

### Zusätzlich im Leistungskurs

| Zeit | Ordner | Frage | Bausteine |
| --- | --- | --- | ---: |
| Q2 (LK) | Politik mit Modellen | Wie weit tragen Modelle, wenn die Politik entscheiden muss? | 3 |
| Q2 (LK) | Geld und Inflation im Modell | Wie genau kann eine Zentralbank die Preise steuern? | 5 |
| Q3 (LK) | Europa weiterdenken | Wie weit soll die wirtschaftliche Einigung Europas gehen? | 6 |

Einzelne Bausteine: Q1 (LK): „Denkschulen der Wirtschaftspolitik“, „Wen eine Steuer wirklich trifft“, „Wettbewerbspolitik der Europäischen Union“, „Wie viel Macht Käufer haben“, „Neues verdrängt Altes“, „Eine Investition beurteilen“, „Eine Investition finanzieren“, „Mitbestimmung im Aufsichtsrat“ · Q2 (LK): „Lasten zwischen den Generationen“, „Grenzen des Wachstums“ · Q3 (LK): „Neuere Erklärungen des Handels“, „Anhaltende Überschüsse und Defizite“, „Währungssysteme und ihr Trilemma“, „Banken krisenfest machen“, „Wer Risiken bewertet“, „Regeln für die Weltwirtschaft“, „Mitreden, ohne gewählt zu sein“, „Was ein Staat noch allein entscheidet“, „Warum manche Länder aufholen“, „Wenn Fachkräfte auswandern“, „Wann Entwicklungszusammenarbeit wirkt“, „Der ökologische Umbau der Wirtschaft“, „Die Wirtschaft von morgen“

Dazu kommen 39 Erweiterungen: Kauf- und Strafrecht, Handelsregister und Insolvenz, Spieltheorie und Verhaltensökonomik, Preissetzung, Unternehmensstrategie, Personal und Fertigung, Geldanlage, Entwicklungsländer, Wirtschaft in Geschichte und Kultur sowie andere Wirtschaftsordnungen.

### Was über Grundkurs und Leistungskurs entscheidet

**Für Wirtschaft gibt es keine Bildungsstandards.** In Chemie und Biologie legen sie fest, was in den Grundkurs und was in den Leistungskurs gehört. Hier braucht es mehrere Quellen:

- Die [Prüfungsanforderungen der Kultusministerkonferenz](https://www.kmk.org/fileadmin/veroeffentlichungen_beschluesse/1989/1989_12_01-EPA-Wirtschaft.pdf) (EPA, Fassung von 2006) nennen Kompetenzen, zehn Leitideen und drei Teilgebiete: Betriebswirtschaft, Volkswirtschaft und Rechnungswesen mit Controlling. Eine Liste der Inhalte enthalten sie nicht.
- Für die Klassen bis 10 nennt der [KMK-Bericht zur wirtschaftlichen Bildung](https://www.kmk.org/fileadmin/veroeffentlichungen_beschluesse/2001/2001_10_19-Wirtschaftliche-Bildung-allg-Schulen.pdf) typische Themen, ebenso die [KMK-Empfehlung zur Verbraucherbildung](https://www.kmk.org/fileadmin/Dateien/pdf/PresseUndAktuelles/2013/Verbraucherbildung.pdf).
- Das [hessische Kerncurriculum von 2024](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/input/HE/upper-secondary/kerncurriculum_gymnasiale_oberstufe-wirtschaftswissenschaften.pdf) sagt bei jedem Themenfeld, was zum grundlegenden und was nur zum erhöhten Niveau gehört.
- Die Lehrpläne aller Länder zeigen, was gemeinsam verlangt wird. Diese Zählung steht [weiter unten](#was-die-lander-gemeinsam-verlangen).

Die drei Dokumente der Kultusministerkonferenz liegen auch [im Repository](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/input/KMK/README.md).

| Kursteil | enthält |
| --- | --- |
| Klassen 8 bis 10 | die Themen der beiden KMK-Dokumente, alles, was mehr als die Hälfte der Länder verlangt, und als eigene Bausteine Themen einzelner Länder |
| Grundkurs | die EPA, die KMK-Themen für die Oberstufe, das grundlegende Niveau des Kerncurriculums und alles, was mehr als die Hälfte der Länder verlangt |
| Leistungskurs-Kern | das erhöhte Niveau des Kerncurriculums und jedes weitere Lernziel, das mindestens vier Länder ausdrücklich verlangen |
| Erweiterungen | was in der Oberstufe nur einzelne Länder verlangen |

**Zehn Lernziele der Klassen 8 bis 10 nennt keine gemeinsame Anforderung.** Für diese Klassen gibt es nur einen Weg, ohne Erweiterungen. Was nur einzelne Länder dort unterrichten, ist nach dem [kanonischen Kurs](kanonischer-kurs-konzept.md) ein eigener Baustein, den ein Land weglassen kann. So stehen sieben Lernziele im Ordner „Recht im Alltag“, die vor allem Bayern verlangt, und zwei zum Marketing, das sieben Länder verlangen. Das zehnte behandelt, was Digitalisierung für Käufer und Anbieter ändert. Auch das verlangen sieben Länder, und es ergänzt das Marktmodell.

**Bilanz und Gewinnrechnung gehören zum Grundkurs.** Nur sieben Länder verlangen sie, aber die EPA nennen das Rechnungswesen als eines von drei Teilgebieten und verlangen, Kennzahlen zu deuten. Das kann nur, wer weiß, woher die Zahlen kommen.

### Wie ein Land aus dem Kurs auswählt

**Ein Land nimmt einen Baustein ganz, sobald sein Lehrplan ein Lernziel daraus nennt.** Was der Lehrplan nennt, ist dort Ziel. Die übrigen Lernziele des Bausteins sind Vorbereitung. So bleibt sein Gedanke zusammen, und dieselbe Abschlussaufgabe passt in jedem Land.

Aus dieser Regel schreibt `scripts/land_school_course.py` 80 Ansichten, für jedes Land fünf: die Mittelstufe, die Oberstufe und den ganzen Weg, die beiden letzten je als Grundkurs und als Leistungskurs. Reihenfolge, Ordner und Titel sind überall gleich. In Hessen enthält die Mittelstufe nur, was der Lehrplan der Oberstufe an Grundlagen verlangt. Was ein Land über den gemeinsamen Kurs hinaus verlangt, steht am Ende unter „Weitere Themen dieses Landes“. Ältere Aufgaben, die in einem Land gelten, stehen dort als weitere Aufgaben im passenden Halbjahr.

### Abgleich mit den Vorgaben

Jede einzelne Anforderung mit ihren Lernzielen steht in der [Anforderungsliste](https://github.com/enpasos/skillpilot/blob/main/scripts/config/canonical-course-wirtschaft.requirements.json): 54 für die Klassen 8 bis 10, 190 auf grundlegendem und 49 auf erhöhtem Niveau. 29 davon lehrt der Kurs nicht, und die Liste sagt jeweils, warum. 27 gehören zu Politik und Wirtschaft, zum Beispiel Verfassung, Parteien, Sozialisation und die Gesetzgebung der EU. Zwei gehören zur Gesundheits- und zur Medienbildung. Ein Modell, das weder die Liste noch den Kurs geschrieben hat, hat sie Satz für Satz mit den Dokumenten verglichen. Jeder Hinweis steht mit der Entscheidung im Nachweis für die [Klassen 8 bis 10](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/building-blocks/wirtschaft/kurs-seki-requirements-20261228.md), den [Grundkurs](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/building-blocks/wirtschaft/kurs-gk-requirements-20261228.md) und den [Leistungskurs](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/building-blocks/wirtschaft/kurs-lk-requirements-20261228.md).

### Was die Länder gemeinsam verlangen

Ein Modell hat jeder der 2164 amtlichen Zeilen aus 16 Ländern ihre Themen zugeordnet. Ein Thema zählt für ein Land, wenn mindestens eine Zeile es verlangt. Die Überschrift nennt das ganze Themenfeld, nicht jedes Land verlangt jeden Teil davon. Was gemeinsam ist, steht in der Anforderungsliste. Die Nummern sind dort die „Seite“ des Dokuments `laender-2026`.

**Klassen 8 bis 10.** Für 15 Länder liegen Lehrpläne vor, in Hessen beginnt das Fach erst in der Oberstufe. Gemeinsam ist, was mindestens acht verlangen.

| Nr. | Thema | Länder |
| ---: | --- | --- |
| 1 | Bedürfnisse, Güter, Knappheit, ökonomisches Prinzip, Opportunitätskosten | 13: BB BE BW BY HB HH MV NW SH SL SN ST TH |
| 2 | Geld: Funktionen, Geldformen, Zahlungsarten | 11: BB BE BW BY MV NW SH SL SN ST TH |
| 3 | Haushaltsbudget, Sparen, Zeitbudget | 11: BB BE BW BY HB HH NI SH SN ST TH |
| 4 | Kredit, Verschuldung, Überschuldung | 8: BW BY HH NW SH SN ST TH |
| 5 | Konsumentscheidung, Werbung, Einflüsse auf Käufer | 15: BB BE BW BY HB HH MV NI NW RP SH SL SN ST TH |
| 6 | Verbraucherschutz, Verbraucherrechte, Online-Kauf | 14: BB BE BW BY HB MV NI NW RP SH SL SN ST TH |
| 7 | Vertrag, Kaufvertrag, Geschäftsfähigkeit | 10: BB BE BW BY NI NW RP SH ST TH |
| 8 | Markt, Angebot, Nachfrage, Preisbildung | 15: BB BE BW BY HB HH MV NI NW RP SH SL SN ST TH |
| 9 | Marktformen, Wettbewerb, Kartell | 10: BW HB HH MV NW SH SL SN ST TH |
| 10 | Arbeitsteilung, Spezialisierung, Tausch | 9: BB BE BW BY HB NW SL SN TH |
| 11 | Unternehmen: Ziele, Aufbau, Produktionsfaktoren, betriebliche Prozesse | 14: BB BE BW BY HB HH NI NW RP SH SL SN ST TH |
| 12 | Gründung, Geschäftsmodell, Rechtsformen | 11: BB BE BW BY HH NW RP SH SN ST TH |
| 13 | Arbeit und Arbeitswelt im Wandel, Digitalisierung der Arbeit | 15: BB BE BW BY HB HH MV NI NW RP SH SL SN ST TH |
| 14 | Arbeitsvertrag, Arbeitsrecht, Jugendarbeitsschutz, Mitbestimmung, Tarif, Lohn | 13: BB BE BW HB HH MV NI NW RP SH SN ST TH |
| 15 | Berufsorientierung, Bewerbung, Praktikum | 14: BB BE BW BY HB HH MV NI NW SH SL SN ST TH |
| 16 | Wirtschaftskreislauf | 12: BB BE BW HB HH NI NW RP SH SN ST TH |
| 17 | Wirtschaftsordnung, Soziale Marktwirtschaft | 12: BB BE BW HH MV NI NW RP SH SN ST TH |
| 18 | Staat in der Wirtschaft: Steuern, Haushalt, öffentliche Güter | 11: BB BE BW BY MV NI NW RP SN ST TH |
| 19 | Soziale Sicherung, Sozialversicherung, Gerechtigkeit, Armut | 8: BW HB MV NW RP SH SN ST |
| 20 | Umwelt und Nachhaltigkeit in Konsum und Produktion | 14: BB BE BW HB HH MV NI NW RP SH SL SN ST TH |
| 21 | Globalisierung, internationaler Handel, fairer Handel | 13: BB BE BW HB HH MV NI NW RP SH SN ST TH |
| 22 | Europäische Union, Binnenmarkt, Euro, Europäische Zentralbank | 8: BW HH MV NI NW SN ST TH |
| 23 | Konjunktur, Wachstum, Inflation, Arbeitslosigkeit | 11: BW BY HB HH MV NW RP SH SN ST TH |
| 24 | Methoden: Statistiken, Medienbeiträge, Projekt, Präsentation, Modell | 10: BB BE BY HH MV SH SL SN ST TH |
| 25 | Strukturwandel, regionale Wirtschaft, Standort | 12: BB BE BW HB MV NI NW RP SH SN ST TH |

**Oberstufe.** Gemeinsam ist, was mindestens neun der 16 Länder verlangen. Nummer 50 gehört zu Politik und Wirtschaft.

| Nr. | Thema | Länder |
| ---: | --- | --- |
| 26 | Preisbildung, Marktgleichgewicht, Elastizität, Renten, Staatseingriff im Markt | 13: BB BE BW BY HB HE MV NW SH SL SN ST TH |
| 27 | Wirtschaftskreislauf, Volkswirtschaftliche Gesamtrechnung | 11: BB BE BY HH MV NI NW SH SL ST TH |
| 28 | Bruttoinlandsprodukt, Wachstum, Wohlstandsindikatoren, Lebensqualität | 12: BB BE BY HE HH MV NW RP SH SN ST TH |
| 29 | Marktformen, Unternehmenskonzentration, Preispolitik von Anbietern | 9: BB BE BW HB MV NW SH SL TH |
| 30 | Marktversagen, externe Effekte, Güterarten, asymmetrische Information | 10: BB BW BY HE MV NI NW SH SL ST |
| 31 | Umweltpolitik, Klimapolitik, Instrumente | 12: BB BE BW BY HE HH MV NI SH SL SN ST |
| 32 | Konsumentscheidung, ökonomisches Verhaltensmodell, Verhaltensökonomik | 10: BB BE BW HH MV NW RP SH SL TH |
| 33 | Wirtschaftsordnungen, Soziale Marktwirtschaft, Leitbilder, Denkschulen | 16: BB BE BW BY HB HE HH MV NI NW RP SH SL SN ST TH |
| 34 | Konjunktur: Indikatoren, Zyklus, Prognose, Erklärungsmodelle | 11: BE BW HB HE HH MV NW SH SL ST TH |
| 35 | Ziele der Wirtschaftspolitik, Stabilitätsgesetz, Zielkonflikte | 12: BW BY HB HH MV NI NW SH SL SN ST TH |
| 36 | Nachfrageorientierung, Keynes, Fiskalpolitik, Multiplikator | 13: BE BY HB HE HH MV NI NW SH SL SN ST TH |
| 37 | Angebotsorientierung, Neoklassik, Wachstumspolitik, Strukturpolitik | 14: BE BW BY HB HE HH MV NI NW RP SH SL SN TH |
| 38 | Zentralbank, Geldpolitik, Transmission | 12: BW BY HB HE HH MV NW SH SL SN ST TH |
| 39 | Euro, Währungsunion, Staatsschuldenkrise | 9: BW HE MV NW SH SL SN ST TH |
| 40 | Arbeitsmarkt, Arbeitslosigkeit, Arbeitsmarktpolitik | 12: BE BW BY HE HH MV NI NW SH SL SN TH |
| 41 | Einkommens- und Vermögensverteilung, Gerechtigkeit, Armut | 11: BE BY HB HE HH MV NI SH SL SN TH |
| 42 | Globalisierung, Wertschöpfungsketten, internationale Unternehmen, Standortwettbewerb | 15: BB BE BW BY HB HE HH MV NI NW SH SL SN ST TH |
| 43 | Handelspolitik, Protektionismus, Welthandelsorganisation, Abkommen | 13: BE BW BY HB HE HH MV NI NW SH SL SN TH |
| 44 | Europäischer Binnenmarkt, wirtschaftliche Integration, Erweiterung | 10: BW BY HE MV NW RP SH SL SN TH |
| 45 | Finanzmärkte, Finanzkrisen, Regulierung, Geldanlage | 13: BE BW BY HB HE HH MV NW SH SL SN ST TH |
| 46 | Wirtschaftsethik, Unternehmensverantwortung, Lieferketten, Nachhaltigkeit im Unternehmen | 9: BW BY HH MV NW SH SL ST TH |
| 47 | Unternehmensziele, Stakeholder, Strategie, Management | 11: BB BE BW BY HH NI NW SH SL ST TH |
| 48 | Beschaffung, Produktion, Logistik, Qualität, Innovation | 9: BB BE BW BY NI NW SL ST TH |
| 49 | Wissenschaftliches Arbeiten: Modelle, Hypothesen, Statistiken, Medienbeiträge, Projekte | 10: BE BW BY HB MV NI NW SH ST TH |
| 50 | Demokratie, Verfassung, Parteien, Interessenverbände, Institutionen der Europäischen Union | 11: BE BY HB HE HH MV NI NW RP SH SN |

**Zusätzlich im Leistungskurs.** Diese Lernziele verlangen mindestens vier Länder ausdrücklich.

| Nr. | Thema | Länder |
| ---: | --- | --- |
| 51 | Volkswirtschaftliche Denkschulen und ihre Annahmen vergleichen | 5: BE HB MV SN ST |
| 52 | Wirkungen von Steuern als Mittel der Wirtschaftspolitik untersuchen | 5: BB HE MV NW SH |
| 53 | Investitionsentscheidungen eines Unternehmens untersuchen und begründen | 4: BB BE BY HH |
| 54 | Möglichkeiten vergleichen, eine Investition zu finanzieren | 5: BB BE BW BY TH |
| 55 | Die Mitbestimmung der Beschäftigten in Betrieben und Unternehmen erklären und beurteilen | 4: BB BE NW RP |
| 56 | Wirkungen und Hemmnisse der Geldpolitik erklären und beurteilen | 4: BB NW ST TH |
| 57 | An wirtschaftlichen Entscheidungen der Europäischen Union nationale und gemeinsame Interessen untersuchen und Lösungen für Konflikte beurteilen | 5: BE MV NW SN ST (MV in Klasse 8, ST in Klasse 10) |
| 58 | Konzepte zur Gestaltung der Weltwirtschaft erläutern und beurteilen | 4: NW RP SL SN |
| 59 | Für ein aktuelles gesamtwirtschaftliches Problem Lösungen entwickeln und erörtern | 4: BW BY ST TH |
| 60 | Die Stellung und die Einflussmöglichkeiten der Konsumenten im Markt untersuchen und beurteilen | 4: BW MV NW SH |
| 61 | Die Wirksamkeit geldpolitischer Maßnahmen und mögliche Zielkonflikte in verschiedenen wirtschaftlichen Lagen beurteilen | 4: HB SH ST TH |
| 62 | Grenzen des Wachstums untersuchen und andere Vorstellungen von Wachstum beurteilen, etwa grünes Wachstum und Postwachstum | 7: BB HH MV NW RP SH SN |
| 63 | Die wirtschaftliche Einigung Europas an ihren geschichtlichen Schritten erklären | 4: BE SH SN TH |
| 64 | Beurteilen, welchen Spielraum die nationale Wirtschafts- und Sozialpolitik bei internationaler Verflechtung behält | 5: BB HE NW SH SN |
| 65 | Die Rolle und die Einflussmöglichkeiten von Nichtregierungsorganisationen bei der Gestaltung der Weltwirtschaft untersuchen | 5: BW HH NW SH SN |

### Was die Länder darüber hinaus verlangen

Zwei Leser haben unabhängig voneinander jede amtliche Zeile den Lernzielen zugeordnet, und wo sie sich unterschieden, hat ein dritter entschieden. 1217 Zeilen deckt der Kurs ganz, bei 947 bleibt ein Teil offen. Meist ist das eine Einzelheit, die nur ein oder zwei Länder nennen, oder es gehört in ein anderes Fach. Diese Themen verlangen je drei Länder in der Oberstufe, und noch behandelt sie kein Lernziel:

| Bereich | Thema | Länder |
| --- | --- | --- |
| Wirtschaftsordnung | Entstehung der Sozialen Marktwirtschaft | BB HE MV |
| | wirtschaftliche Freiheitsrechte | HH MV SN |
| | Sozialstaatsgebot des Grundgesetzes | MV NW SN |
| | ökosoziale Marktwirtschaft | BY SH SN |
| | Marxismus | MV SN ST |
| Wirtschaftspolitik | wer in Deutschland Wirtschaftspolitik macht | BB NW ST |
| | Aufbau des Europäischen Systems der Zentralbanken | BB ST TH |
| | Vermögenspolitik | MV NI TH |
| | Politik in einer konkreten Krise | HH SN ST |
| | Umbau der Energieversorgung | HH RP SH |
| | Märkte für Rohstoffe | BB MV SH |
| Unternehmen | Finanzierung von innen und außen | BB BE BW |
| | eine eigene Marktforschung | BB BE MV |
| | Kundendaten im Marketing | BB BW ST |
| | Aufbau eines Unternehmens nach Stellen und Abteilungen | BE HE ST |
| | eine betriebliche Entscheidung vorbereiten | BB BE SH |
| | Nachhaltigkeit als Geschäftsstrategie | HH NW ST |

**Ein Auszug war lückenhaft.** Für die Oberstufe in Brandenburg umschrieb unser älterer Auszug das amtliche Dokument nur und ließ verbindliche Inhalte aus. Er ist Wort für Wort neu gelesen und hat jetzt 157 statt 100 Zeilen. Ob die Auszüge der anderen Länder vollständig sind, prüfen wir in Schritt 6.

## 3. Was sich an den Lernzielen geändert hat

- **81 neue Lernziele.** Vieles, worauf andere Lernziele aufbauen, fehlte: das ökonomische Prinzip, Opportunitätskosten, wie ein Preis entsteht, Umsatz und Gewinn, das Bruttoinlandsprodukt, die Inflationsrate, die Sozialversicherung, komparative Kostenvorteile und die Zahlungsbilanz.
- **Voraussetzungen.** Ein Lernziel verlangt nur, was der nächste Schritt wirklich braucht, im Mittel 1,5 andere. Zuvor bauten 81 Lernziele nur auf dem Einstieg des Fachs auf. 256 der 299 schon vorhandenen haben jetzt andere Voraussetzungen. Aus einem anderen Fach wird nichts vorausgesetzt. Die Mathematik, die man braucht, wiederholt die Lektion.
- **Texte.** Viele Lernziele waren schwer zu verstehen oder nicht prüfbar. 295 der 299 sind neu formuliert, und die englischen Fassungen sind neu. Jeden Text haben zwei unabhängige Leser geprüft.
- **18 Lernziele ruhen.** Die meisten sagen dasselbe wie ein anderes.
- **29 Lernziele zu Politik und Gesellschaft** haben ihren Platz im Kurs [Politik und Wirtschaft](m9-politik-und-wirtschaft.md). Er behandelt dieselben Inhalte mit eigenen Lernzielen. Zu welchem Baustein sie gehören, sagt das [Verzeichnis](m9-politik-und-wirtschaft-lernziele-2026-12-29.md#29-lernziele-aus-wirtschaftswissenschaften). Bis diese Bausteine fertig sind, bleiben die 29 Lernziele in den Wegen der Länder, die sie verlangen. Danach ruhen sie.
- **25 ältere Aufgaben ruhen,** weil sie ein ruhendes Lernziel prüfen.

Ein ruhendes Lernziel verschwindet aus Lernkarte und Vorschlägen. Gespeicherte Ergebnisse und Lernpläne bleiben gültig.

### Diese 18 Lernziele ruhen

| Lernziel | Kennung | Warum es ruht | Ersatz |
| --- | --- | --- | --- |
| Verhaltensökonomische Aspekte des Konsums | `84955a75` | Das Ersatzziel sagt dasselbe genauer. | Entscheidungsfehler beim Konsum erkennen |
| Wettbewerbspolitische Eingriffe einordnen | `21dc877b` | Dieselbe Leistung: Kartellverbot und Fusionskontrolle begründen. | Instrumente des Wettbewerbsschutzes begründen |
| Kartell- und Fusionskontrolle | `1c92b15e` | Dieselbe Leistung: eine Fusion beurteilen. | Wettbewerbspolitische Maßnahmen beurteilen |
| Wechselkurssysteme aus Sicht der Betroffenen bewerten | `b456e539` | Zwei Lernziele mit gleichem Titel und gleicher Leistung. | Wechselkursregime vergleichen |
| Instrumente der Wechselkurssteuerung einordnen | `84f7321d` | Dieselbe Leistung: Eingriffe und Zinsschritte einer Zentralbank. | Eingriffe am Devisenmarkt bewerten |
| Währungspolitische Strategien | `cc57df5b` | Dieselbe Leistung, und keine amtliche Zeile nennt sie gesondert. | Eingriffe am Devisenmarkt bewerten |
| Handelsabkommen beurteilen | `bc1ebc6a` | Dieselbe Leistung unter anderem Titel. | Handelsabkommen bewerten |
| Konfliktlösungsansätze in der Wirtschaftsethik | `645e6ff8` | Nicht prüfbar formuliert, und keine amtliche Zeile nennt es. | Selbstverpflichtungen von Unternehmen beurteilen |
| Medienbeiträge zur internationalen Verflechtung beurteilen | `7f1d5e9f` | Dieselbe Leistung an einem anderen Thema. | Wirtschaftspolitische Medienbeiträge beurteilen |
| Spieltheoretische Modellvorhersagen mit Versuchsdaten vergleichen | `5a72a72a` | Keine amtliche Zeile nennt es, und kein anderes Lernziel baut darauf auf. | Spieltheoretische Grundmodelle auf Entscheidungssituationen anwenden |
| Gerichtszweige anhand von Zuständigkeitsregeln unterscheiden | `772b6d9f` | Keine amtliche Zeile nennt es, und kein anderes Lernziel baut darauf auf. | Eine Regelung auf Verhältnismäßigkeit prüfen |
| NAIRU und Stabilisierungspolitik | `45430f89` | Nur eine Zeile streift es. Was die Schwelle für die Politik bedeutet, erklärt die Lektion des Ersatzziels. | NAIRU als unsichere Modellschwelle deuten |
| Erwartungsbildung und Politikglaubwürdigkeit | `ff58f126` | Keine amtliche Zeile nennt es. Welche Rolle Erwartungen spielen, erklärt die Lektion des Ersatzziels. | Den Zielkonflikt der Phillips-Kurve erklären |
| Währungskrisen analysieren | `f7034be8` | Dieselbe Leistung: Ursachen einer Währungskrise und Reaktionen darauf. | Eine Währungskrise erklären |
| Ökonomische Zukunft verantwortungsbewusst mitgestalten | `fd913fec` | „Verantwortungsbewusst mitwirken“ lässt sich nicht prüfen. | Zukunftsszenarien und Handlungsmöglichkeiten entwickeln und beurteilen |
| Unternehmen in dynamischen Märkten | `5ccb466f` | Dieselbe Leistung: auf Veränderungen am Markt reagieren. | Eine Anpassung des Angebots begründen |
| Umwelt- und Lebensqualitätsindikatoren | `8b28e36b` | Teil des Ersatzziels. | Wohlstandsindikatoren vergleichen |
| Umweltpolitische Debatten | `b7633a54` | Dieselbe Leistung: Konflikte um eine Umweltmaßnahme untersuchen. | Konflikte in der Umweltpolitik herausarbeiten |

### Diese 29 Lernziele gehören zu Politik und Wirtschaft

| Lernziel | Kennung |
| --- | --- |
| Den Wandel von Arbeit, Familie und Bildung beschreiben | `8768186a` |
| Sozialer Wandel und Politik | `77edbcf9` |
| Politische Sozialisation | `d7332142` |
| Gesellschaftsdiagnosen | `7aef0e2f` |
| Migration als Veränderungsfaktor | `7a3f0ae8` |
| Familien- und Bildungsstrukturen analysieren | `c4c5bae8` |
| Sozialstaatliche Reaktionen vergleichen | `af772e72` |
| Kulturelle Dimension des Wandels verstehen | `3bf3a322` |
| Lebenswelten vergleichen | `f79decb1` |
| Familien- und Bildungspolitik vergleichen | `0eaf70cd` |
| Geschlechterrollen und Gleichstellung | `3ac589b5` |
| Netzwerke und Sozialkapital | `bf851227` |
| Grundrechte und Checks and Balances | `49a28d4c` |
| Politische Beteiligung und Legitimation | `76a33679` |
| EU-Institutionen und Entscheidungsprozesse | `8c4d53d1` |
| Verfassungs- und Rechtsstaatkonflikte | `85cb48e1` |
| Parteien- und Wahlsysteme vergleichen | `a1e0e2fc` |
| Mehrebenen-Governance in der EU | `79edbe3a` |
| Grundrechte in Fallbeispielen anwenden | `04cccbe4` |
| Interessenvermittlung im Parteiensystem | `fc1d5252` |
| Beteiligung und Legitimation in der EU | `ab556d14` |
| Rechtsstaatliche Prinzipien prüfen | `6f96056d` |
| Medien und Öffentlichkeit | `ffe6ed04` |
| EU-Politikfelder untersuchen | `96c2c114` |
| Verfassungsorgane und Verfahren | `8f0fde77` |
| Populismus und Demokratieresilienz | `9483b637` |
| Interessenvertretung auf EU-Ebene | `1c0d950c` |
| Sanktionen und Handel | `7d0c69c6` |
| Rechtsstaatsbezogene EU-Haushaltsmaßnahmen prüfen | `5aaf5abf` |

## 4. Reihenfolge

1. **Der Zuschnitt.** Fertig seit dem 28. Dezember 2026: Bausteine, Ordner, Anforderungsliste und Bericht.
2. **Das Fundament.** Fertig: Lernziele, Lektionen, Übungen und Abschlussaufgaben für alle Bausteine, die drei Arbeiten, Karten, Bilder und die Ansichten mit und ohne Land, dazu die zwei unabhängigen Lesungen jedes Bausteins.
3. **Der Durchlauf im Chat.** Fertig: jeder Baustein mit und ohne AutoPilot, dazu die Übergänge zwischen den Halbjahren und die drei Arbeiten.
4. **Die drei Kurse als Ganzes.** Fertig seit dem 29. Dezember 2026. Was nach einer Änderung zu erneuern ist, steht unter [Den ganzen Kurs belegen](m9-mathematik-physik.md#den-ganzen-kurs-belegen).
5. **Politik und Wirtschaft** nach demselben Muster. Fertig seit dem 1. Januar 2027. Der Kurs übernimmt 145 dieser Bausteine und ergänzt Politik und Gesellschaft, siehe seinen [Arbeitsplan](m9-politik-und-wirtschaft.md). 31 der gemeinsamen Bausteine sind dabei berichtigt, neu gelesen und neu durchlaufen.
6. **Die Lehrpläne der Länder.** Die amtlichen Auszüge werden mit den Dokumenten verglichen, und offene Themen bekommen ein Lernziel oder einen Grund.

Die älteren Aufgaben stehen nicht im Kurs ohne Land. Im Katalog, in den Ländern und als gespeicherte Ergebnisse bleiben sie.

### Regeln für die Texte

Zu den Regeln aus [Chemie](m9-chemie.md#was-wir-beim-schreiben-gelernt-haben) kommen für Wirtschaft diese dazu:

- **Ein Urteil wird nach seinen Gründen bewertet, nie nach der Position.** Eine Aufgabe lässt jede Meinung zu, die mit passenden Kriterien und Angaben begründet ist. Lektionen stellen strittige Fragen aus mehreren Sichtweisen dar.
- **Zahlen haben eine Herkunft.** Echte Daten nennen Quelle und Stand. Erfundene heißen Modelldaten.
- **Recht und Politik nennen ihren Stand.** Gesetze, Steuersätze und Leitzinsen ändern sich. Wo eine Aufgabe sie braucht, stehen sie in der Aufgabe.
- **Keine Fragen nach dem eigenen Geld.** Aufgaben fragen nie nach Einkommen, Schulden, Familie oder Arbeitgeber der Lernenden. Sie arbeiten mit erfundenen Personen und Betrieben.
- **Ein Modell ist keine Vorhersage.** Jede Lektion mit einem Modell sagt, was es annimmt und was es weglässt.
- **Keine Empfehlung für echte Produkte.** Geldanlagen, Versicherungen und Kredite werden nach Kriterien verglichen, ohne Anbieter zu nennen.
- **Eine Karte nur für das, was man auswendig wissen muss.** Das sind Begriffe, Formeln und feste Regeln. Wer etwas aus dem Zusammenhang erklären kann, braucht dafür keine Karte.

### Ein Paket einbauen

Die Schritte stehen im [Plan für Mathematik und Physik](m9-mathematik-physik.md#ein-paket-einbauen). In Wirtschaft kommen zwei dazu:

1. Nach `scripts/canonical_school_course.py` schreibt `python3 scripts/land_school_course.py wirtschaft` die Ansichten der Länder. Sie werden nie von Hand geändert.
2. Danach berechnet `npm --prefix app run apply:applicability` neu, in welchen Ländern ein Lernziel gilt. Vorher `APPLICABILITY_APPLY_SCOPE=605bdaf6-32d5-56fd-8d92-5a80c2fd2901` setzen, sonst schreibt der Befehl in alle Fächer.

Die Bindungen eines geänderten Lernziels erneuert `npx tsx scripts/renewChemistryCourseBindings.ts --subject wirtschaft --goal <id> --write` in `app/`. Zuschnitt und Ansichten prüfen `python3 -m unittest test_canonical_school_course` und `python3 -m unittest test_land_school_course` in `scripts/`.

## 5. Womit wir das Niveau vergleichen

Kriterium 3 verlangt den Vergleich mit echten Abituraufgaben. Einen Aufgabenpool der Länder wie in Mathematik oder Biologie gibt es für Wirtschaft nicht. Wir verweisen auf diese Quellen und übernehmen keine Texte:

- Die [EPA](https://www.kmk.org/fileadmin/veroeffentlichungen_beschluesse/1989/1989_12_01-EPA-Wirtschaft.pdf#page=24) enthalten ab Seite 24 sechs schriftliche Prüfungsaufgaben samt erwarteten Leistungen, zwei auf grundlegendem und vier auf erhöhtem Niveau, dazu fünf mündliche.
- Bayern veröffentlicht für das Abitur ab 2026 [vollständige Musterprüfungen](https://www.isb.bayern.de/schularten/gymnasium/faecher/wirtschaft-und-recht/illustrierende-pruefungsaufgaben/) in Wirtschaft und Recht mit Lösungen, eine je Niveau (Stand Oktober 2025). Das ist der aktuellste amtliche Maßstab.
- Für das Ende der Klasse 10 vergleichen wir mit der bayerischen [Abschlussprüfung 2024 in Betriebswirtschaftslehre/Rechnungswesen](https://www.isb.bayern.de/schularten/realschule/faecher/betriebswirtschaftslehre-rechnungswesen/) an Realschulen und mit den [Beispielaufgaben des LehrplanPLUS](https://www.bilingual.bayern.de/fileadmin/user_upload/bilingual/Gymnasium/Wirtschaft_und_Recht/WR_10.1_Market_mechanism.pdf) für Klasse 10 am Gymnasium.
- Hessen legt mit den Abiturerlassen für [2027](https://kultus.hessen.de/sites/kultus.hessen.de/files/2026-08/abiturerlass_la_2027.pdf) und [2028](https://kultus.hessen.de/sites/kultus.hessen.de/files/2026-11/abiturerlass_la28.pdf) fest, welche Themenfelder geprüft werden.
- Baden-Württemberg veröffentlicht [Musteraufgaben](https://www.schule-bw.de/faecher-und-schularten/berufliche-schularten/berufliches-gymnasium-oberstufe/bg_wg/volks-und-betriebswirtschaftslehre/musterpruefungen/H07-38%20Musteraufgaben%20WG%20V5%20Endfassung%20klein.pdf) für Volks- und Betriebswirtschaftslehre am beruflichen Gymnasium.

**Die drei Arbeiten folgen den EPA.** Im Abitur stehen je drei Aufgaben mit je 50 Punkten zur Wahl, zwei davon werden bearbeitet: im Grundkurs in 240 Minuten, im Leistungskurs in 300. Bestanden ist mit 45 Prozent. Die Arbeit nach Klasse 10 hat vier Pflichtaufgaben mit je 15 Punkten und dauert 180 Minuten. Sie ist mit der Hälfte der Punkte bestanden.

**Jeden Baustein lesen zwei Leser, die an ihm nicht mitgeschrieben haben.** Zuerst liest GPT-6.3 Astra alle Bausteine und misst sie an den Aufgaben der EPA. Nach der Berichtigung liest ein neuer Lauf von Claude Opus 5.6 jeden Baustein noch einmal ganz und nimmt die bayerischen Musterprüfungen hinzu. Geschrieben und berichtigt haben die Texte andere Läufe von Claude Opus 5.6 und GPT-6.2.
