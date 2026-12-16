# Belege zum zweiten Versuch mit sechs Halbjahren

Der [Vorschlag für GK und LK](../../../../../../docs/dev/kanonischer-kurs-mathematik-versuch.md) verwendet die Kataloge und Kursdateien aus `b02dba199fa2` und die Quellen des [Kurskonzepts](../../../../../../docs/dev/kanonischer-kurs-konzept.md). Die Gegenprobe vom 16. Dezember ergibt dieselben Zählwerte auf dem Stand von `4dd63184a4`. Sie steuern keine Anwendung. Spätere Änderungen am Katalog können andere Ergebnisse liefern.

## So liest man eine Zeile

- [Bausteine](bausteine.tsv) stehen in einer möglichen Lernreihenfolge, die Ziele innerhalb einer Zeile ebenfalls. Die ersten acht Zeichen der Katalog-ID sind in beiden Fächern eindeutig. `I` fasst das erwartete Vorwissen aus Klasse 5 bis 10 zusammen. Ab E1 gehört `G` zu beiden Kursen und ab Q1 kommt `L` im LK-Kern dazu. `X` markiert Erweiterungen des vollständigen LK. `frei` lässt das Halbjahr offen. Die Reihenfolge am Ende der Tabelle beschreibt einen möglichen Durchgang der Erweiterungen untereinander. Q4 dient ausschließlich dem Transfer und der Prüfung. Die Spalte Thema dient zum Wiederfinden eines Inhalts über die Zeit. `SCHAETZEN` bezeichnet den Vorschlag für ein neues GK-Ziel ohne vergebene ID. Die Aufgaben sind Skizzen für den Anspruch der Stufe. Die Prüfung beider Pflichtteile und ihrer Bewertung folgt beim Bau der vollständigen Abschlussaufgabe.
- [Prozesse](prozesse.tsv) verbinden 91 bisher unzugeordnete Ziele mit dem ersten passenden Problem. Der Anwendungskontext kann Vorwissen des Bausteins sein. Die Ziele zählen jeweils nur in der Lernfolge. Das zusätzliche Ziel `b2fab23f` zur Zahlenebene liegt vor der Addition komplexer Zahlen. Es hat gegenwärtig keine reguläre Länderbelegung.
- [Vorwissen](vorwissen.tsv) listet die Eingriffe in die unmittelbaren Voraussetzungen für die Rechnung. Ein Strich bedeutet eine leere Seite des Vorschlags. Acht Bezugnahmen auf den Einstieg der Sek II wechseln in die Sek I. Das ist keine Löschliste. `requires` benennt den fachlichen Bedarf, die weitere didaktische Reihenfolge steht in der Tabelle.
- [Grundniveau](grundniveau.tsv) enthält 40 Prozessanforderungen und 60 Teilzuordnungen zu 35 Grundpunkten der [KMK 2012](../../../input/KMK/mathe_ahr_2012.pdf) einschließlich A1 und A2. Für die [IQB-Vereinbarungen 2022](../../../input/KMK/iqb_M_inhaltliche_vereinbarungen.pdf) sind es 44 Teilzuordnungen zu 20 positiven Anforderungen. Mehrere Beispiele können denselben Punkt konkretisieren. Ausschlüsse im Pool sind keine Pflicht. Ein passender Text sagt noch nichts über die Kursfreigabe oder die Bewertungsregel. `cf48c918` und `c23c4364` tragen heute eine LK-Kennzeichnung. Die Produktregel und das Entwickeln eigener Darstellungen sind im Entwurf beiden Kursen zugänglich.
- [Physik](physik.tsv) erfasst alle 167 direkten Bezüge und 14 ergänzende Bezüge aus der Aufgabenlektüre und für den geplanten Weg. Ein ergänzter Bezug kann auch die Übertragung eines bereits erarbeiteten Werkzeugs beschreiben. Er ist kein Auftrag, alle genannten Kanten als unmittelbares Vorwissen einzutragen. Für alle 45 Physikanwendungen im selben Zeitraum wie ihr Werkzeug bezeichnet die letzte Spalte den Mathematikschritt, nach dem die Anwendung erstmals geplant ist. Die Abfolge ist ein Vorschlag. Für die 39 Anwendungen innerhalb von `I` steht noch kein einzelner Jahrgang fest. Bei `Vorbereitung` muss der Physik-LK das benötigte Werkzeug für Lernende mit Mathematik-GK selbst einführen. `lokal` bezeichnet den reversiblen Ersatzweg bei konstanter Temperatur. Die vollständige Gasherleitung mit der Stammfunktion von 1/x folgt erst ab Q2. Im Fall des Gradienten muss die Physik die vorgegebene Beziehung erklären. Die eindimensionale Kettenregel genügt dafür allein nicht.
- [Aufgaben](aufgaben.tsv) dokumentiert 30 Beobachtungen an 29 Aufgaben. Für alle 28 Aufgaben in der heutigen GK-Sicht mit künftigem LK-Bedarf liegt ein Vorschlag vor. Zusätzlich wird beim Modellvergleich `c87597fd` eine in den Verweisen fehlende Anforderung betrachtet. Bei allen 226 Mathematikaufgaben prüft das Programm die direkten fachlichen Verweise, einschließlich der heutigen Zugehörigkeit zur GK-Sicht. Weder der bloße Eintrag noch diese Stichprobe beweisen die tatsächliche Auslieferung oder die Eignung aller Teile.

<a id="zeit"></a>

## Wie die Jahrgänge gezählt werden

[Die Fundstellen](laender.tsv) enthalten je Leistung eine Zeile je Land. Die Quellenpfade beginnen unter [input](../../../input/). Die Zeitangabe gilt nur für die dort beschriebene Leistung. Ein einfacherer Schritt kann schon früher vorkommen. Für G8 normieren wir die Phasen auf die entsprechenden G9-Jahre. E steht für Jahr 11, Q1 und Q2 für Jahr 12, Q3 und Q4 für Jahr 13. Q12 und Q34 lassen das Halbjahr offen. Q ohne Ziffer lässt beide Jahre offen. Ein Fragezeichen kennzeichnet eine offene oder wählbare Einordnung, der lange Strich einen fehlenden Beleg für diese Kursanforderung. Keine dieser drei Angaben erzeugt eine Jahresstimme.

Jedes Land hat je Niveau höchstens eine Stimme. Die erste Zählung verwendet die vorgesehene Abfolge. Die zweite lässt ausdrücklich verschiebbare Regelungen (`R`) weg. `F` bedeutet nur, dass für diese Gegenprobe keine Verschiebung vermerkt ist. Die Werte sind keine Erhebung der Unterrichtspraxis. Das Programm gibt für beide Zählungen je GK und LK die Anzahl in der Reihenfolge **Sek I / E / Jahr 12 / Jahr 13** aus.

| Leistung | Abfolge GK | Abfolge LK | Ohne R im GK | Ohne R im LK | Vorschlag |
| --- | --- | --- | --- | --- | --- |
| Ganzrationale Funktionen | 0/7/3/0 | 0/7/3/0 | 0/7/2/0 | 0/7/2/0 | E1 |
| Sinus und Kosinus | 3/8/2/0 | 3/8/2/0 | 3/7/0/0 | 3/7/0/0 | E1 |
| Ableitungsbegriff | 0/8/3/0 | 0/8/3/0 | 0/8/2/0 | 0/8/2/0 | E1 |
| Extrempunkte | 0/8/3/0 | 0/8/3/0 | 0/8/2/0 | 0/8/2/0 | E2 |
| e-Funktion | 0/4/2/2 | 0/4/4/2 | 0/3/0/2 | 0/3/1/2 | Q1 |
| Produktregel | 0/1/4/0 | 0/1/5/0 | 0/0/2/0 | 0/0/3/0 | Q1 |
| Lineare Verkettung | 0/1/4/0 | 0/1/5/0 | 0/0/2/0 | 0/0/3/0 | Q1 |
| Trigonometrische Ableitungen | 0/4/3/0 | 0/4/4/0 | 0/3/1/0 | 0/3/2/0 | E2 |
| ln-Funktion | 0/3/1/1 | 0/3/4/2 | 0/3/0/1 | 0/3/1/2 | Q1 LK |
| Integral | 0/0/6/0 | 0/0/6/1 | 0/0/3/0 | 0/0/3/1 | Q2 |
| Hauptsatz | 0/0/6/0 | 0/0/6/1 | 0/0/3/0 | 0/0/3/1 | Q2 |
| Lineare Systeme | 2/1/3/2 | 2/1/3/2 | 2/1/0/2 | 2/1/0/2 | Q1 |
| Matrixprozesse | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | Q1 |
| Raumvektoren | 0/4/3/2 | 0/4/4/2 | 0/4/2/1 | 0/4/3/1 | E2 |
| Geraden | 0/3/2/2 | 0/3/2/3 | 0/3/0/1 | 0/3/0/2 | E2 |
| Ebenen | 0/0/3/2 | 0/0/3/3 | 0/0/0/1 | 0/0/0/2 | Q2 |
| Winkel im Raum | 0/0/2/1 | 0/0/2/2 | 0/0/0/0 | 0/0/0/1 | Q2 |
| Daten beschreiben | 9/1/4/0 | 9/1/4/0 | 9/1/1/0 | 9/1/1/0 | Sek I |
| Bedingte Wahrscheinlichkeit | 0/2/4/1 | 0/2/4/1 | 0/2/2/0 | 0/2/2/0 | Q1 |
| Zufallsgröße und Erwartungswert | 0/3/2/4 | 0/3/4/3 | 0/3/0/1 | 0/3/1/1 | Q2 |
| Binomialverteilung | 0/2/3/3 | 0/2/4/3 | 0/2/1/0 | 0/2/2/0 | Q2 |
| Stichprobenschluss | 0/0/0/3 | 0/0/1/6 | 0/0/0/0 | 0/0/1/1 | Q3 |
| Vollständiger Test | 0/0/0/0 | 0/0/1/5 | 0/0/0/0 | 0/0/1/2 | Q3 LK |
| Normalverteilung | 0/0/0/0 | 0/0/1/6 | 0/0/0/0 | 0/0/0/3 | Q3 LK |
| Konfidenzintervalle | 0/0/0/0 | 0/0/0/1 | 0/0/0/0 | 0/0/0/0 | Q3 LK |
| Komplexe Zahlen | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | Erweiterung |

Die Trennung ab Q1 ist eine Entscheidung für den kanonischen Kurs. 13 Länderunterlagen zeigen zwei Anforderungsniveaus ab Q. In [Bayern](../../../input/BY/raw/Gymnasium_Grundlegende_Kompetenzen_Jgst_12_13.pdf#page=43) ist für Mathematik nur ein Profil belegt. [Rheinland-Pfalz](../../../input/RP/Mathematik_Sekundarstufe_II_MSS.pdf#page=13) unterscheidet Kurse schon während der Einführung und lässt die Jahre offen. [Schleswig-Holstein](../../../input/SH/Fachanforderungen_Mathematik_Sekundarstufe_2024_barrierearm.pdf#page=74) nennt gemeinsame E-Themen, der formale Wahlzeitpunkt bleibt offen.

## Wo der LK-Kern endet

Die Zuordnung ist ein Vorschlag. Maßgeblich sind [KMK 2012, § 2.2, S. 18–21](../../../input/KMK/mathe_ahr_2012.pdf#page=15) und die [IQB-Vereinbarungen, §§ 1–4](../../../input/KMK/iqb_M_inhaltliche_vereinbarungen.pdf). Der Vorschlag umfasst die vier Alternativen A1, A2, B1 und B2. Die vollständige Gegenprüfung jeder Anforderung des erhöhten Niveaus steht aus.

- Matrizenpotenzen und Fixvektoren, Abstände und Lagebeziehungen, Rotation um die x-Achse, allgemeine Kettenregel und ln sowie Intervallschätzung und Tests gehören zum vertieften Weg. Zur Normalverteilung genügt für die Verteilungsfunktion die Vorstellung einer bis zur Grenze angesammelten Wahrscheinlichkeit. Das Verfahren zum Berechnen uneigentlicher Integrale bleibt getrennt.
- Fachlich ergänzen wir unter anderem Scharen, weil sich an ihnen ganze Bereiche möglicher Lösungen untersuchen lassen. Das Vektorprodukt bereitet die Aufgabe mit Drehimpuls vor. Über den Spat können Lernende Volumen und Orientierung in Beziehung setzen. In den IQB-Vereinbarungen § 3.2 wird das Vektorprodukt nicht vorausgesetzt. Seine Aufnahme ist eine Entscheidung für diesen Kurs.
- Die Erweiterungen bleiben einzeln einplanbar. So setzt die Verwendung von Übergangsmatrizen keine geometrische Projektion voraus. Rechenverfahren wie partielle Integration und das Bestimmen von Ortskurven bleiben nach IQB § 2 vom regulären Nachweis getrennt. Das schließt eine Pflicht im Landeskurs nicht aus.

Für jede Erweiterung berechnet das Programm außerdem den frühesten Einstieg. Zuerst muss die Kurswahl möglich sein. Dann zählt der letzte erforderliche Baustein der festen Zeitleiste, auch über andere Erweiterungen hinweg. Das Programm rechnet mit ganzen Bausteinen. Der früheste Einstieg sagt weder aus, wann eine Erweiterung unterrichtet wird, noch wie viele Stunden verfügbar sind.

## Nachrechnen

Aus dem Wurzelverzeichnis dieser Revision mit Python 3 ausführen.

```sh
python3 -B curricula/DE/Gymnasium/quality/learning-units/mathematik-g9-versuch-20261216/pruefen.py
```

Der Lauf liest beide Kataloge und die Mathematiksichten, prüft die eindeutige Platzierung, die Vorbedingungen im Vorschlag einschließlich der Reihenfolge im Halbjahr, GK ohne LK-Bedarf, den LK-Kern ohne Erweiterungsbedarf, die Grundniveau-Zuordnungen und die erfassten Physiktermine einschließlich mittelbarer fachlicher Vorbedingungen. Für jeden genannten Einsatz innerhalb eines Zeitraums prüft er, ob auch mittelbar benötigte Werkzeuge bis zum gewählten Schritt verfügbar sind. Der Schritt markiert einen Termin und erzwingt keine Beherrschung des gesamten vorangehenden Mathematikkurses. Unbeplante Physikschritte erben nur die früheste mögliche Zeit ihrer Voraussetzungen. Der Lauf prüft weder die Jahresfolge der kompletten Physik noch alle Auslieferungen in Karte und Coach. Die Kontrolle von Lernständen, Karten und Plänen bleibt Teil des späteren Umbaus.
