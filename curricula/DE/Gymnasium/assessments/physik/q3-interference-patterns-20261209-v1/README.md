# Übungsaufgabe zu `c71315c1`: Übergabe

Stand: 9. Dezember 2026, dritte Fassung. Sie setzt die unabhängige Prüfung
vom selben Tag um (Urteil „nicht einbaufertig“,
`tmp/kk3-handover/review/antwort.md`) und die Entscheidungen des Koordinators
dazu. Der Stand vor der Prüfung liegt unverändert unter
`tmp/kk3-handover/aufgabe-vor-review/`. Eine weitere Prüfrunde gibt es nicht;
der Koordinator liest den Unterschied selbst. Autor: Unteragent auf Fable 5.2.
Grundlage sind `tmp/kk3-handover/bau-auftrag.md` Abschnitt 3.1 und die
Entscheidung E4 in `tmp/kk3-handover/offene-entscheidungen.md`.

Das Ziel `c71315c1-f329-4289-a145-d99819da7bad` lautet: „Die lernende Person
kann Interferenzphaenomene an Einzelspalt, Doppelspalt und Gitter experimentell
untersuchen und die beobachteten Muster fachsprachlich dokumentieren.“

## 1. Dateien in diesem Ordner

| Datei | Inhalt |
| --- | --- |
| `aufgabe.json` | Der Katalogeintrag als JSON-Objekt im Format der Vorbilder, ohne `id`. Deutsch und Englisch. |
| `aufgabe.md` | Derselbe Inhalt als lesbare Quelldatei (Aufgabe, Lösung, Bewertung, danach die englische Fassung). Sie ist als Datei für `sourceArtifactPath` gedacht. |
| `rechnung.py` | Das Datenmodell als Rechenskript (nur Python-Standardbibliothek). `python3 rechnung.py` gibt alle Werte der Protokolle, der Notiz in Material 2, der Musterlösung und der Beispielpläne zu Teil E aus. |
| `protokolle.md` | Das Datenmodell in Worten und Tabellen. Die Tabellen sind aus den Funktionen von `rechnung.py` erzeugt. Nur für Prüfer, nicht für Lernende. |
| `README.md` | Diese Übergabe. |

Am Repository ist nichts geändert. `aufgabe.json` und `aufgabe.md` sind aus
denselben Textbausteinen erzeugt und stimmen wörtlich überein; das Bauskript
prüft das.

## 2. Aufbau der Aufgabe

Titel: „Prüfungsaufgabe: Interferenzmuster an Einzelspalt, Doppelspalt und
Gitter untersuchen und dokumentieren“. Die Aufgabe liefert drei Materialien
und fünf Teile. Erreichbar sind 22 BE, bestanden ist sie ab 18,5 BE.

- **Material 1:** fünf konstruierte Beobachtungsprotokolle einer Kursgruppe mit
  einem roten Laser der Klasse 2 bei $3{,}00\,\mathrm m$ Schirmabstand:
  Einzelspalt E1 ($0{,}20\,\mathrm{mm}$) und E2 ($0{,}10\,\mathrm{mm}$),
  Doppelspalt D1 (Spaltabstand $0{,}50\,\mathrm{mm}$) und D2
  ($0{,}25\,\mathrm{mm}$), beide mit der Spaltbreite $0{,}02\,\mathrm{mm}$,
  Gitter G (40 Spalte je Millimeter, Spaltbreite ausdrücklich nicht
  angegeben). Dazu ein Sicherheitshinweis zum Laser, ausdrücklich ohne
  Bewertung.
- **Material 2:** die Notiz einer zweiten Gruppe. Sie misst mit einem
  unbekannten Doppelspalt $2{,}6\,\mathrm{mm}$ bei $2{,}00\,\mathrm m$ und
  $5{,}2\,\mathrm{mm}$ bei $4{,}00\,\mathrm m$ Schirmabstand und schließt aus
  dem zweiten Wert auf einen kleineren Spaltabstand als in D1.
- **Material 3:** die Anleitung zu einer Beobachtung ohne Laser (Spalt zwischen
  zwei Bleistiften, feines Gewebe oder Feder, schwache kleine Lampe) und das
  Ersatzprotokoll H.
- **Teil A (4 BE) Aufbau, Messverfahren und Größen:** (a) 2 BE: Aufbau und
  Messung so beschreiben, dass eine andere Gruppe den Versuch nachbauen kann;
  (b) 2 BE: veränderte und gleich bleibende Größen der drei Vergleiche nennen
  und begründen, warum sich nur eine Größe ändern soll.
- **Teil B (6 BE) Fachsprachlich dokumentieren:** die Muster aus E1, D1 und G
  in Fachsprache dokumentieren, je 2 BE.
- **Teil C (4 BE) Vergleichen:** je 1 BE für (a) E1 mit E2, (b) D1 mit D2,
  (c) G gegen (b) prüfen und den Unterschied beschreiben, (d) die Beobachtung
  ohne Laser.
- **Teil D (4 BE) Deuten und Grenzen angeben:** (a) 2 BE: in der Notiz
  Beobachtung und Deutung trennen, die Wirkung des Schirmabstands ablesen,
  beurteilen, ob die Beobachtung die Deutung belegt, und bei gleichem
  Schirmabstand mit D1 vergleichen, mit der genannten Annahme; (b) 1 BE: die
  Grenze des Strahlenmodells in Fachsprache mit Werten belegen; (c) 1 BE: eine
  Grenze der Protokolle mit ihrer Folge nennen.
- **Teil E (4 BE) Eine eigene Messreihe planen:** eine der beiden
  Regelmäßigkeiten aus C (a) oder C (b) auswählen und eine Messreihe planen,
  die sie an mindestens vier Einstellungen prüft: veränderte Größe und
  Einstellungen, festgehaltene Größen und wie sie gesichert werden, was
  abgelesen und wie das Maß bestimmt wird, wie oft, wie die Ablesegenauigkeit
  verbessert wird, woran die Messwerte die Regelmäßigkeit zeigen.

## 3. Vollständige Prüfung nach R1

### 3.1 Befund 1 der Prüfung und die Entscheidung dazu

Die Prüfung hat beanstandet, dass die Lernenden nur vollständig vorgegebene
Protokolle auswerten, keine Versuchsparameter selbst wählen und keine eigenen
Messdaten gewinnen. Sie schlug ein interaktives virtuelles Experiment vor.

Der Koordinator hat entschieden: kein virtuelles Experiment im Chat. Die
Projektregel für experimentelle Inhalte lässt zwei Wege zu: Daten, die die
lernende Person im Chat untersucht, oder einen zu Hause machbaren Versuch. Im
Coach-Chat steht kein interaktives Experiment zur Verfügung, und ein
häuslicher Laserversuch ist ausgeschlossen. Die Aufgabe bleibt deshalb bei
gelieferten Daten und der Beobachtung ohne Laser.

Der Kern des Befunds ist berechtigt und umgesetzt: In der Fassung vor der
Prüfung traf die lernende Person keine einzige Messentscheidung. **Teil E**
verlangt sie jetzt. Die lernende Person plant selbst eine Messreihe und legt
fest, welche Größe sie verändert, welche sie festhält und wie sie das
sichert, was sie abliest, wie oft, wie sie die Ablesegenauigkeit verbessert
und woran sie an ihren Messwerten erkennt, ob die Regelmäßigkeit gilt. Das
sind die eigenständigen Messentscheidungen und die kontrollierte Änderung
eines Parameters, die der Befund vermisst. Sie werden als Plan geprüft, nicht
als Durchführung; die Angabe, die Messreihe durchgeführt zu haben, bringt
keine BE.

Ein Doppelspalt für zu Hause ist nicht nötig. Die Daten decken ihn ab (D1,
D2 und die Notiz in Material 2), und Teil E lässt die Wahl, die Messreihe am
Doppelspalt zu planen. Ein häuslicher Doppelspaltversuch käme ohne Laser kaum
zu einem auswertbaren Muster; den Laser schließt die Aufgabe aus.

### 3.2 Teilkompetenzen und ihre Teilaufgaben

Jede Teilkompetenz des Zieltexts hat mindestens eine Teilaufgabe, die sie
verlangt. Keines der drei Objekte lässt sich auslassen (Abschnitt 4.3).

| Teilkompetenz des Zieltexts | Teilaufgabe | BE |
| --- | --- | --- |
| Interferenzphänomene am **Einzelspalt** untersuchen und dokumentieren | B (E1), C (a), C (d) Spalt, D (b) | 2 + 1 + 0,5 + 1 |
| Interferenzphänomene am **Doppelspalt** untersuchen und dokumentieren | B (D1), C (b), C (c), D (a) | 2 + 1 + 1 + 2 |
| Interferenzphänomene am **Gitter** untersuchen und dokumentieren | B (G), C (c), C (d) Gewebe oder Feder | 2 + 1 + 0,5 |
| **experimentell untersuchen:** Aufbau, Messverfahren, festgehaltene und veränderte Größe | A | 4 |
| **experimentell untersuchen:** eine Messreihe selbst planen | E | 4 |
| **experimentell untersuchen:** aus Messwerten eine Regelmäßigkeit gewinnen, kontrolliert vergleichen | C | 4 |
| **experimentell untersuchen:** deuten, also Beobachtung von Deutung trennen, Aussagekraft und Grenzen beurteilen | D | 4 |
| **die beobachteten Muster fachsprachlich dokumentieren** | B vollständig; die Fachsprache selbst in elf benannten Kriterien | 6 in B; für die Fachsprache 4,5 in B und 1 in D (b) |

Der Prüfmaßstab folgt dem Verstehensnachweis, den die D-Prüfung des Ziels
festhält: die Blende bei fester Lichtfarbe und festem Schirmabstand
kontrolliert verändern, Breite des mittleren Bereichs, Streifenabstand und
Schärfe vergleichbar festhalten, Beobachtung von Deutung trennen, und als
Übertragung nach alleiniger Änderung des Schirmabstands entscheiden, welche
Abstände im Muster sich deshalb ändern und welche Behauptung über die
Spaltgeometrie damit nicht belegt ist. Material 2 mit Teil D (a) setzt diese
Übertragung um. Dieselbe Auflösung schließt eine gefährliche selbstständige
Laseranweisung aus; der Laser kommt deshalb nur in den gelieferten Protokollen
eines beaufsichtigten Kursversuchs vor. Quelle:
`curricula/DE/Gymnasium/quality/goal-description-review/physik/rollout-v1/2026-09-06/batch-038-oscillations-ac-and-light-models-20-v1/resolutions-current-carryover-v1/c71315c1-f329-4289-a145-d99819da7bad.resolution.json`,
Feld `synthesis.understandingEvidence`.

## 4. Unverzichtbare Leistungen, Punkte und Bestehensgrenze

### 4.1 Welche Leistungen unverzichtbar sind

Nach dem Zieltext sind sechs Leistungen unverzichtbar. Fünf sind je ein Teil
der Aufgabe, die sechste liegt quer dazu.

| Leistung | Warum unverzichtbar | Wo geprüft | BE |
| --- | --- | --- | --- |
| Aufbau und Messverfahren mit festgehaltenen und veränderten Größen | Ohne sie ist „experimentell untersuchen“ nicht gezeigt: Wer nicht sagen kann, was wie gemessen wurde, hat Tabellen gelesen. | A | 4 |
| Fachsprachliche Dokumentation der Muster | Sie steht wörtlich im Zieltext. | B | 6 |
| Kontrollierter Vergleich und beobachtete Regelmäßigkeit | Das ist das Ergebnis der Untersuchung: wie die veränderte Größe das Muster verändert. | C | 4 |
| Deutung samt Grenzen | Beobachtung von Deutung trennen und sagen, was die Daten nicht tragen; der Verstehensnachweis der D-Prüfung verlangt es. | D | 4 |
| Planung einer eigenen Messreihe | Die eigenständigen Messentscheidungen aus Befund 1. | E | 4 |
| Fachsprache (Querschnitt) | „fachsprachlich“ gilt für jede Dokumentation, nicht für einen Abschnitt. | elf mit F gekennzeichnete Kriterien: neun in B, zwei in D (b) | 5,5 |

### 4.2 Verteilung

| Schritt (`id`) | BE | Kriterien zu je 0,5 BE; F heißt: an die Fachsprache gebunden |
| --- | --- | --- |
| `A` | 4 | (a) Reihenfolge und Ausrichtung; Schirmabstand und Skala; was abgelesen wird; Genauigkeit und Helligkeit. (b) veränderte Größe bei E1/E2 und D1/D2; D2/G mit mindestens den zwei bekannten Größen; gleich bleibende Größen; Begründung |
| `B-E1` | 2 | F Gliederung; F Symmetrie und Helligkeit; F Breite des zentralen Maximums aus den Grenzen; Breite der Nebenmaxima aus ihren Grenzen |
| `B-D1` | 2 | F Gliederung; F Symmetrie und Helligkeit; F Abstand benachbarter Maxima; Bestimmung über mehrere Abstände |
| `B-G` | 2 | F Gliederung; F Symmetrie und Helligkeit; F Abstand benachbarter Maxima über mehrere Abstände; Breite der Maxima im Vergleich zum Abstand |
| `C-abc` | 3 | (a) und (b) je: Richtung; Beleg mit Werten und Faktor. (c): Prüfung mit Werten; Unterschied |
| `C-d` | 1 | Spalt; Gewebe oder Feder; je auch als dokumentierter Nullbefund |
| `D-a` | 2 | Trennung; Wirkung des Schirmabstands; Urteil; Vergleich bei gleichem Schirmabstand mit sichtbarer Annahme |
| `D-bc` | 2 | (b) F Erwartung bei geradliniger Ausbreitung; F Widerspruch mit Werten. (c) Grenze; Folge |
| `E` | 4 | Regelmäßigkeit und veränderte Größe; mindestens vier Einstellungen; festgehaltene Größen; wie gesichert; Ablesung und Maß; mindestens zwei Ablesungen; Maßnahme zur Ablesegenauigkeit; prüfbares Merkmal |
| Summe | 22 | 44 Kriterien; bestanden ab 18,5 BE, das sind $84{,}1\,\%$ |

**Warum 22 und 18,5.** Der Abstand zwischen Summe und Bestehensgrenze heißt
hier Spielraum. Jede unverzichtbare Leistung muss mehr kosten als der
Spielraum, sonst besteht, wer sie ganz auslässt. Zugleich darf die Grenze
höchstens 85 Prozent betragen, der Spielraum also nicht unter 15 Prozent der
Summe liegen. Mit fünf Teilen zu 4, 6, 4, 4 und 4 BE ist die Summe 22, der
Spielraum muss unter 4 BE und bei mindestens 3,3 BE liegen. In Schritten von
0,5 BE bleibt genau 3,5 BE, also die Grenze 18,5 BE. Geprüft und verworfen:
20 BE mit Grenze 17 (genau 85 Prozent) verlangt A, C, D und E zu je 3,5 BE;
jeder dieser Teile hat acht Kriterien und müsste eines streichen, und der
Spielraum hätte nur sechs halbe BE. 24 BE mit Grenze 20 verlangt in A, C, D
und E je 4,5 BE, also je ein neuntes Kriterium ohne eigene Leistung. Eine Bestehensgrenze mit halber
BE gibt es in der Physik schon in fünf Aufgaben (`4ea1b93f`, `c6e2942d`,
`bcc56921`, `2569d84a`, `4af06e7e`), zum Beispiel 13,5 von 16.

**Die Fachsprache an benannten Stellen.** Die Punkte der Fachsprache sind an
elf Kriterien gebunden, die in der Bewertung mit „F“ beginnen: in Teil B die
ersten drei Kriterien jedes Protokolls (Gliederung, Symmetrie und Helligkeit,
erstes Maß), in Teil D (b) beide Kriterien. Ein F-Kriterium ist nur erfüllt,
wenn die Aussage mit den Fachbegriffen formuliert ist. Ein Rückbezug auf
einen zuvor fachsprachlich benannten Teil des Musters genügt, ein einzelnes
Alltagswort daneben kostet nichts, eine Aussage nur in Alltagswörtern erfüllt
das Kriterium nicht. Jeder Schritt mit F-Kriterien nennt seine Fachbegriffe.
Der Aufgabentext sagt es den Lernenden: in der ersten Zeile, in Teil B („auch
dort, wo du Maße angibst“) und in D (b) („Begründe in Fachsprache“).

Drei F-Kriterien je Protokoll statt zwei sind meine Festlegung. Mit zwei
wären in B nur 3 BE an die Fachsprache gebunden; wer alle drei Muster in
Alltagswörtern dokumentiert und nur in D (b) Fachbegriffe verwendet, hätte
dann mit 19 BE bestanden. Befund 2 verlangt, dass die fachsprachliche
Dokumentation selbst mehr kostet als der Spielraum. Mit drei sind es in B
4,5 BE.

### 4.3 Ein Teil fehlt ganz

Der Spielraum beträgt 3,5 BE. Wer höchstens 18 BE erreichen kann, besteht
nicht.

| Was ganz fehlt | Verlust in BE | höchstens erreichbar | bestanden |
| --- | --- | --- | --- |
| Teil A: Aufbau, Messverfahren, Größen | 4 | 18 | nein |
| Teil B: fachsprachliche Dokumentation | 6 | 16 | nein |
| Teil C: kontrollierter Vergleich | 4 | 18 | nein |
| Teil D: Deutung und Grenzen | 4 | 18 | nein |
| Teil E: Planung der Messreihe | 4 | 18 | nein |
| Fachsprache überall vermieden (alle elf F-Kriterien) | 5,5 | 16,5 | nein |
| Fachsprache nur in Teil B vermieden (neun F-Kriterien) | 4,5 | 17,5 | nein |
| Einzelspalt überall ausgelassen: B (E1), C (a), C (d) Spalt, D (b) | mindestens 4,5 | 17,5 | nein |
| Doppelspalt überall ausgelassen: B (D1), C (b), C (c), D (a) | mindestens 6 | 16 | nein |
| Gitter überall ausgelassen: B (G), C (c), C (d) Gewebe, A (b) D2 mit G | 4 | 18 | nein |

Beim Einzelspalt und beim Doppelspalt kommen die Kriterien aus A hinzu, die
das Objekt nennen; die Tabelle zählt sie nicht mit.

**Was das Gewicht nicht schützt.** Wer in Teil B die Dokumentation eines
einzigen Musters auslässt und sonst alles leistet, verliert 2 BE und kann mit
20 BE bestehen. Die Prüfung hat das in Befund 3 genannt. Durch Gewicht lässt
es sich nicht beheben: Bei einer Grenze von höchstens 85 Prozent muss jede
geschützte Leistung mehr als 15 Prozent der Summe kosten. Sieben getrennt
geschützte Leistungen (A, drei Muster in B, C, D, E) bräuchten zusammen mehr
als 105 Prozent der Summe. Geschützt sind deshalb Teil B als Ganzes und jedes
Objekt über die ganze Aufgabe. Eine Zusatzbedingung neben der Summe sieht die
Projektregel nicht vor. Wer ein Muster in B auslässt, hat danach noch
Spielraum für drei kleine Fehler.

### 4.4 Kleine formale Fehler

Ein kleiner formaler Fehler (fehlende Einheit, Ablese-, Abschreib- oder
Rundungsfehler, vertauschtes Vorzeichen eines Orts) kostet bei sichtbar
richtigem Vorgehen einmal 0,5 BE an der Stelle, an der er entsteht.

| Kleine formale Fehler bei sonst vollständiger Leistung | erreicht | bestanden |
| --- | --- | --- |
| 0 | 22 | ja |
| 3 | 20,5 | ja |
| 6 | 19 | ja |
| 7 | 18,5 | ja |
| 8 | 18 | nein |

- Vor der Prüfung lagen sechs solche Fehler genau auf der Grenze (13 von 16).
  Jetzt bleibt nach sechs Fehlern noch 0,5 BE.
- Kein Folgefehler wird doppelt gezählt. Das gilt ausdrücklich für die
  Stelle, an der ein Wert aus einem Teil in einem anderen gebraucht wird: Der
  Vergleich in D (a) zählt auch folgerichtig mit einem eigenen abweichenden
  Wert für D1.
- Abgelesene Werte haben Toleranzen: zentrales Maximum $19\,\mathrm{mm}$ bis
  $20\,\mathrm{mm}$, Abstand bei D1 $3{,}8\,\mathrm{mm}$ bis
  $4{,}0\,\mathrm{mm}$, bei D2 $7{,}5\,\mathrm{mm}$ bis $8{,}0\,\mathrm{mm}$.
- Ein einzelnes Alltagswort neben richtig verwendeten Fachbegriffen ist kein
  Fehler und kostet nichts.
- Die Grenze liegt unter 85 Prozent. Die Regel aus
  `scripts/check_exam_pass_marks.py` meldet für den Eintrag keinen Befund.

### 4.5 Proben ohne Kenntnis von Lösung und Bewertung

Drei Unteragenten haben nur den Aufgabentext bekommen. Die ersten beiden
Proben betrafen frühere Fassungen. Die dritte bearbeitete die ganze Aufgabe
in der jetzigen Fassung, mit Protokoll H in C (d) und einer Messreihe am
Doppelspalt mit fünf Einstellungen in E. Nach meiner Bewertung erreichte sie
22 von 22 BE: Alle 44 Kriterien sind aus dem Aufgabentext heraus erfüllbar,
auch die elf F-Kriterien und die acht Kriterien von Teil E. Sie nannte elf
Stellen, an denen sie zwischen Lesarten gewählt hat; in keiner hängt ein
Kriterium von der Lesart ab. Die Probe ist keine unabhängige Bewertung. Ich
habe sie bewertet, und ich kenne die Bewertung.

## 5. Was vorausgesetzt wird

Beleg ist die Ausgabe von
`npm --prefix app run knowledge-context -- c71315c1-f329-4289-a145-d99819da7bad --full`
im Arbeitsbaum `tmp/worktrees/kk3-analyse`. Mein Lauf vom 9. Dezember stimmt
mit `tmp/kk3-handover/work/out/knowledge-context/kc-c71315c1.txt` überein:
113 gesicherte Ziele, „Baut auf (1)“ mit `8ad305d2`. Die Prüfung hat
bestätigt, dass die Aufgabe die Hülle nicht überschreitet.

| Was die Aufgabe benutzt | Gesichert durch | Wo benutzt |
| --- | --- | --- |
| Geradlinige Ausbreitung, Schatten, Strahlenmodell | `dd7cdcea` „Licht, Schatten und geradlinige Ausbreitung beschreiben“, `79cb1695` „Lichtwege mit dem Strahlenmodell darstellen und vorhersagen“ | D (b) |
| Grenze des Strahlenmodells bei Beugung an einer Blende | `8ad305d2` „Strahlenmodell und Wellenmodell des Lichts vergleichen“ | D (b) |
| Licht eines Lasers als Licht einer Farbe; die Angabe $650\,\mathrm{nm}$ steht nur als Aufdruck im Geräteverzeichnis | `5b90066f` „Kohaerentes Licht als elektromagnetische Welle beschreiben“ | Material 1, A |
| Symmetrie einer Figur | Mathematik „Symmetrien in Figuren erkennen und beschreiben“ | B |
| Größen mit Einheiten, Differenzen, Quotienten, Faktoren, gleiches Produkt, gleicher Quotient | Mathematik: „Mit Größen einheitengerecht rechnen und Ergebnisse deuten“, „Rationale Zahlen multiplizieren und dividieren“, „Proportionale Zusammenhänge mit Quotientengleichheit prüfen“ | B, C, D (a), E (f) |
| Skalen und Einheiten ablesen, negative Orte | Mathematik: „Achsen, Skalen und Einheiten lesen“, „Positive und negative Zahlen an der Zahlengeraden veranschaulichen“ | Material 1, A, B |

**Nicht gesichert und deshalb nicht benutzt.** Der Wissenskontext führt
„Interferenz am Doppelspalt“, „Beugung am Einzelspalt berechnen“ und
„Interferenzmuster und Intensitaetsverteilungen bei Einzelspalt, Doppelspalt
und Gitter beschreiben“ als noch nicht gesichert. Die Aufgabe verlangt deshalb
keinen Gangunterschied, keine Bedingung für Maxima oder Minima, keine
Bestimmung der Wellenlänge, keine Elementarwellen, keine Zeiger und keine
Intensitätsformel. Die erste Zeile der Aufgabe sagt das den Lernenden: „Eine
Rechnung mit der Wellenlänge wird nicht verlangt.“ Die Bewertung hält fest,
dass Erklärungen der Entstehung der Muster keine BE bringen und nichts kosten.
Deshalb kostet es in C (c) auch nichts, den Unterschied zwischen Gitter und
Doppelspalt einer Größe zuzuschreiben; verlangt ist es nicht.

**Messunsicherheit und Mittelwert: nicht gesichert, deshalb in Teil E nicht
verlangt.** Die Ziele `f6b1d812` „Messunsicherheiten angeben“ und `f23fdfa9`
„Mittelwert und Streuung aus Messreihen bestimmen“ liegen nicht in der Hülle. Teil E verlangt deshalb
keinen Mittelwert, keine Streuung und keine Angabe einer Unsicherheit. E (d)
verlangt nur, jede Ablesung mindestens zweimal vorzunehmen, E (e) eine
wirksame Maßnahme wie das Ablesen über eine längere Strecke. Dass man eine
Ablesung wiederholt, rechne ich zum Gegenstand des Ziels („experimentell
untersuchen“) und nicht zu einem eigenen Vorwissen. Das ist eine Festlegung
von mir, siehe Abschnitt 13.

**Lasersicherheit: nicht gesichert, deshalb nicht bewertet.** Der Text von
`c71315c1` nennt den sicheren Umgang nicht, und die Hülle enthält kein Ziel
zum sicheren Experimentieren. Das Katalogziel dafür,
`71b51afd-c71b-506f-8128-d6de36b509d1` „Optische Risiken und Lasersicherheit
beurteilen“ (Sek I), liegt nicht in der Hülle. Die Regeln stehen als Hinweis
in Material 1, mit den Worten „als Hinweis und ohne Bewertung“. Ob `c71315c1`
das Ziel `71b51afd` fordern sollte, ist eine Frage an den Katalog und nicht
Teil dieses Auftrags.

**Gegenstand der Arbeit, also vom Ziel selbst erarbeitet.** Die Fachwörter der
Musterbeschreibung: Interferenzmuster, Maximum, Minimum, zentrales Maximum
(Hauptmaximum), Nebenmaximum, Ordnung eines Maximums. Kein gesichertes Ziel
erarbeitet sie; das Ziel verlangt sie mit „fachsprachlich dokumentieren“.
Statt der Ordnung lässt die Bewertung die Zählung als mittleres Maximum und
1., 2. und weiteres Maximum je Seite gelten.

**Grundwissen.** Die Begriffe Diahalter, Millimeterpapier und Maßband.

## 6. `requires` und `coveredGoalIds`

Beide Listen enthalten nur `c71315c1`. Die Aufgabe prüft kein weiteres Ziel
vollständig. `8ad305d2` wird in Teil D (b) benutzt, aber nur in dem Teil
„Beugung an einer Blende“; die Dispersion kommt nicht vor. Eine eigene Kante
dorthin würde nach R1 eine vollständige Prüfung verlangen und wäre außerdem
transitiv überflüssig, weil `c71315c1` das Ziel `8ad305d2` schon fordert. Aus
demselben Grund steht keine Kante zu einem Mathematikziel.

## 7. Experiment und Anrechnung

- Die Protokolle sind konstruiert und in der Aufgabe so bezeichnet. Die
  Auswertung findet im Chat statt.
- Die Beobachtung ohne Laser ist Teil C (d) mit 1 BE. Bewertet werden nur die
  eigene Beschreibung und der eigene Vergleich mit den Protokollen, nicht, ob
  die Beobachtung selbst gemacht wurde. Protokoll H ist gleichwertiger Ersatz.
- Die Aufgabe bittet um die Angabe, ob die Beobachtung die eigene ist oder
  aus Protokoll H stammt. Sie hilft bei der Bewertung, bringt keine BE, und
  ihr Fehlen kostet keine.
- Für die eigene Beobachtung gibt es keine vorgeschriebenen Ergebnisse.
  **Ein Nullbefund ist ausdrücklich zugelassen** (Befund 9): Wer kein Muster
  erkennt, erfüllt die Kriterien, wenn die Beobachtungsbedingungen
  dokumentiert sind und der Befund begründet mit den Protokollen verglichen
  ist. Der Aufgabentext sagt das, die Lösung gibt ein Beispiel, und der
  Schritt `C-d` nennt beide Wege.
- Teil E ist ein Plan. Die bloße Angabe, den Versuch oder die Messreihe
  durchgeführt zu haben, erhält an keiner Stelle BE.

## 8. Sicherheit der Beobachtung zu Hause

Unverändert; die Prüfung hat sie bestätigt.

| Gefahr | Vorkehrung im Aufgabentext |
| --- | --- |
| Laser zu Hause (Laserpointer unbekannter Klasse) | „Verwende keinen Laser“. Der Laser kommt nur in den gelieferten Protokollen vor. |
| Blick in eine helle Quelle | Nur eine kleine, schwache Lampe in mindestens $3\,\mathrm m$ Abstand; ausdrücklich nicht die Sonne und keine blendende Lampe. |
| Feuer | Keine Kerze; als Beispiele LED-Teelicht und batteriebetriebene LED-Lichterkette. Stoff und Feder kommen nicht in die Nähe einer Flamme. |
| Netzspannung | „Schraube an keiner Lampe etwas heraus.“ Die übrigen Lämpchen der Lichterkette werden abgedeckt, nicht entfernt. |
| Spitze Gegenstände vor dem Auge | Die Stifte liegen quer zur Blickrichtung, einige Zentimeter vor dem Auge; die Spitzen zeigen nie zum Auge. Keine Rasierklingen, keine Nadeln, kein Schneiden. |
| Stolpern im abgedunkelten Raum | „Bleib beim Beobachten an einem Platz.“ |

Teil E plant einen Kursversuch mit dem Aufbau aus Material 1 und verlangt
keine Durchführung.

## 9. Befunde der Prüfung und ihre Umsetzung

| Nr. | Befund | Umsetzung |
| --- | --- | --- |
| 1 | Experimentelle Untersuchung nicht vollständig nachgewiesen | Neuer Teil E (4 BE), kein virtuelles Experiment, kein häuslicher Doppelspalt. Begründung in Abschnitt 3.1. |
| 2 | Fachsprache lässt sich umgehen (1,5 BE) | Elf F-Kriterien mit 5,5 BE, neun davon in B. Ohne Fachsprache höchstens 16,5 BE, ohne Fachsprache nur in B höchstens 17,5 BE. Abschnitt 4.2 und 4.3. |
| 3 | Aufbau und Messverfahren nicht geschützt; ein Muster in B kann entfallen | A hat 4 BE mit acht eigenen Kriterien; ohne A höchstens 18 BE. Meine frühere Aussage, C und D verlangten die Leistung von A erneut, war falsch und ist gestrichen. Das einzelne Muster in B lässt sich durch Gewicht nicht schützen; Rechnung in Abschnitt 4.3. |
| 4 | Doppelspaltmaxima falsch positioniert | Die Doppelspalte haben die Spaltbreite $0{,}02\,\mathrm{mm}$. Die Orte sind die Maxima des Produkts aus Einhüllender und Interferenzfaktor, numerisch bestimmt. Die Verschiebung beträgt höchstens $0{,}093\,\mathrm{mm}$. Alle Daten neu berechnet, `rechnung.py`. |
| 5 | Rundungsfehler $-12{,}0$ | Entfallen. Abgelesen wird auf die nächste Teilung; D1 hat $-11{,}5$ und $+11{,}5$. Nur bei genau halber Teilung (zwei Minima von E1) wird links ab- und rechts aufgerundet. |
| 6 | Zwischen D2 und G ändert sich auch die Spaltbreite | Das Protokoll G sagt: „Die Spaltbreite des Gitters ist nicht angegeben.“ Lösung, A (b), C (c) und D (c) sagen: mindestens zwei bekannte Größen ändern sich. Eine Zuordnung des Unterschieds zu einer Größe ist nicht verlangt, bringt keine BE und kostet keine. |
| 7 | Material 2 überinterpretiert | Lösung und Schritt `D-a`: Bekannt ist nur der Unterschied im Schirmabstand, der Spaltabstand der Gruppe ist unbekannt. Der Wert bei $3{,}00\,\mathrm m$ gilt unter der Annahme der Proportionalität; die Aufgabe verlangt, sie zu nennen, und die Bewertung verlangt sie sichtbar. |
| 8 | Bewertung und Aufgabenstellung weichen ab | G: der Abstand muss sichtbar über mehrere Abstände bestimmt sein. E1: die Breite der Nebenmaxima muss aus ihren Grenzen hergeleitet sein; „halb so breit“ ohne Herleitung genügt nicht. |
| 9 | Eigenbeobachtung unklar bewertet | Nullbefund ausdrücklich zugelassen, mit Beobachtungsbedingungen und begründetem Vergleich. Abschnitt 7. |
| 10 | Unklare Arbeitsaufträge | A (b) und D (c): „in den Protokollen E1 bis G“. C: Werte und Faktoren nur in (a) bis (c); (d) sagt „Zahlenwerte sind hier nicht verlangt“. |
| 11 | Anzahlen der Maxima gelten nur im vermessenen Bereich | Aufgabe, Lösung und Schritte sagen „im vermessenen Bereich“. Die Lösung nennt, was außerhalb liegt oder offen ist. |
| 12 | Prozentangabe im Autorenkopf | `aufgabe.md` nennt die Grenze als $84.1\,\%$ in TeX. |
| Modell | Strahlbreite an der Blende und Kollimation festlegen | Festgelegt in `rechnung.py` und `protokolle.md`: kollimierter Strahl, an der Blende $3{,}0\,\mathrm{mm}$ breit, Rayleigh-Länge $10{,}9\,\mathrm m$, am Schirm $3{,}11\,\mathrm{mm}$. Die Aufgabe sagt: „Der Laserstrahl ist gebündelt und an der Blende etwa $3\,\mathrm{mm}$ breit.“ |

## 10. Was sich an den Daten geändert hat

| Protokoll | vor der Prüfung | jetzt |
| --- | --- | --- |
| E1, E2 | Grenzen der hellen Bereiche | unverändert |
| D1 | Spaltbreite $0{,}10\,\mathrm{mm}$; neun Streifen bis $\pm 15{,}5\,\mathrm{mm}$, Stufen hell und mittel; Lücke bei $\pm 19{,}5\,\mathrm{mm}$; $-12{,}0$ und $+11{,}5$ | Spaltbreite $0{,}02\,\mathrm{mm}$; 21 Streifen bis $\pm 39{,}0\,\mathrm{mm}$, alle hell, außen etwas schwächer; keine Lücke; Abstand $\frac{78{,}0\,\mathrm{mm}}{20} = 3{,}9\,\mathrm{mm}$ |
| D2 | Spaltbreite $0{,}10\,\mathrm{mm}$; fünf Streifen bis $\pm 15{,}5\,\mathrm{mm}$ | Spaltbreite $0{,}02\,\mathrm{mm}$; elf Streifen bis $\pm 39{,}0\,\mathrm{mm}$; Abstand $\frac{78{,}0\,\mathrm{mm}}{10} = 7{,}8\,\mathrm{mm}$ |
| G | 0, $\pm 78$, $\pm 156$ | Werte unverändert; neu der Satz, dass die Spaltbreite nicht angegeben ist |
| Material 2 | $2{,}6\,\mathrm{mm}$ und $5{,}2\,\mathrm{mm}$ | Werte unverändert, mit dem neuen Modell neu berechnet ($2{,}599\,\mathrm{mm}$ und $5{,}197\,\mathrm{mm}$) |
| Allgemein | Fleck am Schirm $3\,\mathrm{mm}$ | zusätzlich Strahlbreite an der Blende; Schirmabstand „gemessen mit dem Maßband“; Hinweis auf nicht vermessene Streifen außerhalb des Papiers |

Die Kennwerte der Lösung ($19{,}5\,\mathrm{mm}$ und $39{,}0\,\mathrm{mm}$,
$3{,}9\,\mathrm{mm}$ und $7{,}8\,\mathrm{mm}$, $78\,\mathrm{mm}$,
$3{,}9\,\mathrm{mm}$ bei $3{,}00\,\mathrm m$) sind dieselben wie vorher. D2
ergibt jetzt genau $7{,}8\,\mathrm{mm}$ statt $7{,}75\,\mathrm{mm}$.
`rechnung.py` rechnet zur Gegenprobe auch die frühere Spaltbreite
$0{,}10\,\mathrm{mm}$ und erhält die Werte der Prüfung.

## 11. Frühere Entscheidungen des Koordinators und was davon gilt

Die acht Entscheidungen vom 9. Dezember zur zweiten Fassung stehen im Wortlaut
in `aufgabe-vor-review/README.md`, Abschnitt 9.

| Nr. | Entscheidung | Stand in der dritten Fassung |
| --- | --- | --- |
| 1 | Eigene Beobachtung 1 BE in C (d); H gleichwertig; bewertet wird nur die eigene Beschreibung und Deutung | gilt; um den Nullbefund ergänzt |
| 2 | Gitter mit 40 Spalten je Millimeter | gilt |
| 3 | Material 2 bleibt in Teil D | gilt |
| 4 | Titel mit dem Vorsatz der Geschwister | gilt |
| 5 | Englische Bewertung je Schritt in `descriptionEn` | gilt; jetzt neun Schritte, der längste hat 1623 Zeichen |
| 6 | 1,5 BE für Fachwörter | abgelöst durch die Entscheidung zu Befund 2: 5,5 BE an elf benannten Kriterien |
| 7 | Laserregel nur als Hinweis ohne Bewertung | gilt |
| 8 | D 4 BE, Summe 16, bestanden ab 13 | abgelöst: A 4, B 6, C 4, D 4, E 4, Summe 22, bestanden ab 18,5 |

Weiter gilt aus der zweiten Fassung: Das Gitter ist kein Mehrfachspalt mit dem
Spaltabstand von D2, weil dessen Maxima bei einem $3\,\mathrm{mm}$ breiten
Strahl kaum schmaler wären als die Streifen von D2 (`protokolle.md`,
Abschnitt 4). Die Notiz in Material 2 hat zwei Messwerte, damit die Wirkung
des Schirmabstands aus Daten ablesbar ist.

## 12. Was geprüft ist

Das Bauskript der Sitzung hat nach der letzten Änderung alle Prüfungen
bestanden.

- **Formelprüfung:** `formula_findings` aus `scripts/check_course_formulas.py`
  (Arbeitsbaum `kk3-analyse`) über Titel, Beschreibung, Aufgabe, Lösung und
  alle Schrittbeschreibungen in beiden Sprachen (26 Texte) und über die ganze
  Datei `aufgabe.md`: kein Befund. Auch `protokolle.md` hat keinen Befund.
- **Bestehensgrenze:** Anteil 0,8409 bei der Schranke 0,85; kein Befund nach
  `above_achievable_pass_mark` aus `scripts/check_exam_pass_marks.py`.
- **Schema:** Der Eintrag ist mit einer Platzhalter-`id` gegen `#/$defs/goal`
  aus `docs/landscape-runtime.schema.json` gültig, auch mit der halben
  Bestehensgrenze 18,5.
- **Adaptergrenze:** Jede Schrittbeschreibung liegt unter 2000 Zeichen
  (`MAX_SCORING_DESCRIPTION_LENGTH`). Deutsch und englisch: `A` 1474 und 1487,
  `B-E1` 1308 und 1361, `B-D1` 1196 und 1188, `B-G` 1135 und 1135, `C-abc`
  1190 und 1195, `C-d` 1085 und 1071, `D-a` 1391 und 1433, `D-bc` 1431 und
  1410, `E` 1611 und 1623. Neun Schritte bei höchstens 100; die `id` sind
  eindeutig und kurz.
- **Kriterien:** Jeder Schritt hat in beiden Sprachen doppelt so viele
  Kriterien zu 0,5 BE wie BE, zusammen 44; die F-Kriterien stimmen in beiden
  Sprachen überein, zusammen elf.
- **Daten:** Die Tabellen E1, E2, D1, D2 und G des Aufgabentexts stimmen in
  beiden Sprachen Wert für Wert und Stufe für Stufe mit `rechnung.py` überein.
  Die Verschiebung der Produktmaxima ändert keinen Ablesewert.
- **Gleichheit der Fassungen:** `aufgabe.md` enthält Aufgabe, Lösung und alle
  Schrittbeschreibungen wörtlich wie `aufgabe.json`, in beiden Sprachen.
- **Wörter:** „Formelsammlung“, „freiwillig“, „voluntary“, „Video“,
  „Gangunterschied“ und „Huygens“ kommen nicht vor. Reste der früheren
  Fassungen (13 von 16, Spaltbreite $0{,}10\,\mathrm{mm}$ der Doppelspalte,
  neun Maxima, „zwei Größen zugleich“) kommen nicht mehr vor.
- **Pfeilkriterium:** nicht berührt. Die Aufgabe zeichnet und liest keinen
  Pfeil einer gerichteten Größe und hat kein Bild.
- **Längen:** Aufgabe 11097 Zeichen (englisch 10908), Lösung 16086 (englisch
  15591). Der Aufgabentext ist der längste der Physik; eine Längengrenze
  dafür habe ich im Backend und in den Skripten nicht gefunden.

Nicht geprüft: eine zweite unabhängige Prüfung dieser Fassung (nach der
Entscheidung des Koordinators gibt es keine), die beiden unabhängigen
Bewertungen, und alles, was erst nach der Einbindung laufen kann (Ansichten,
Belege, Tests, Wissenskontext der Aufgabe selbst).

## 13. Festlegungen des Autors, die der Koordinator sehen sollte

1. **E (d) verlangt mindestens zwei Ablesungen je Einstellung.** Die Ziele zu
   Messunsicherheit und Mittelwert liegen nicht in der Hülle. Ich rechne die
   Wiederholung einer Ablesung zum Ziel selbst. Wer das anders sieht, ändert
   das Kriterium in „begründete Angabe, wie oft abgelesen wird“; es betrifft
   0,5 BE.
2. **Drei F-Kriterien je Protokoll in B**, also 5,5 BE für die Fachsprache
   statt 4 BE. Begründung in Abschnitt 4.2.
3. **Das einzelne Muster in B ist nicht durch Gewicht geschützt.** Rechnung in
   Abschnitt 4.3.
4. **Spaltbreite $0{,}02\,\mathrm{mm}$ der Doppelspalte.** Sie macht die
   Verschiebung der Maxima unmerklich. Ob Doppelspalte mit dieser Spaltbreite
   in Schulsammlungen üblich sind, habe ich nicht geprüft. Die Aufgabe nennt
   alle Werte ausdrücklich konstruiert.
5. **C (c) bestraft keine Zuordnung des Unterschieds zu einer Größe.** Die
   Prüfung verlangt nur, keine eindeutige Zuordnung zu fordern. Ein Abzug
   hätte der Regel widersprochen, dass Erklärungen nichts kosten.
6. **Kein Abschnitt verlangt die Durchführung.** Teil E ist ein Plan, C (d)
   lässt Protokoll H zu. Eigene Messdaten gewinnt die lernende Person also
   weiterhin nicht; das folgt aus der Entscheidung zu Befund 1.

## 14. Hinweise für den Bauagenten

- Es fehlen `id` und gegebenenfalls `shortKey` (137 von 239 Physikaufgaben
  tragen einen, die beiden Geschwister nicht).
- `examData.scoring` hat neun Schritte mit den `id` `A`, `B-E1`, `B-D1`,
  `B-G`, `C-abc`, `C-d`, `D-a`, `D-bc`, `E`. Die Teilung hält jede
  Beschreibung unter 2000 Zeichen. `passingPoints` ist 18,5; halbe
  Bestehensgrenzen gibt es in der Physik schon in fünf Aufgaben.
- `examData.reviewStatus` steht auf `needs_review`. `reviewNote` nennt den
  Stand: Autorenentwurf, nach einer unabhängigen Prüfung überarbeitet, die
  Überarbeitung nicht erneut geprüft. Beides ist bei der Einbindung
  anzupassen.
- `examData.sourceArtifactPath` ist ein Vorschlag:
  `curricula/DE/Gymnasium/assessments/physik/q3-interference-patterns-20261209-v1/aufgabe.md`.
  Die Datei existiert noch nicht; `aufgabe.md` aus diesem Ordner ist dafür
  gedacht. Ihr Kopf verweist auf `rechnung.py` „beside this file“; wer das
  Skript nicht mit ablegt, streicht den Halbsatz.
- `applicability.jurisdiction` ist wie beim Ziel gesetzt (16 Länder),
  `extendedData` wie im Bauauftrag. `dimensionTags` folgt den Geschwistern
  (`framework` `canonical-gymnasium-physics`, `phase` `Q3`, `area`
  `Klausurtraining`) mit den Prozesskompetenzen Experimentieren und
  Kommunizieren.
- Der Bauauftrag nennt in Abschnitt 3.1 noch die Verteilung A 2, B 6, C 4,
  D 4. Maßgeblich sind diese Übergabe und `aufgabe.json`: A 4, B 6, C 4, D 4,
  E 4, Summe 22, bestanden ab 18,5.
- Der Aufgabentext enthält Markdown-Tabellen, wie sechs vorhandene
  Physikaufgaben (zum Beispiel `bcc56921`).
- Ändert sich der Text, sind `aufgabe.json` und `aufgabe.md` gemeinsam zu
  ändern. Ändert sich ein Wert der Protokolle, ist er zuerst in `rechnung.py`
  zu ändern. Meine Textbausteine und das Bauskript liegen nur im Arbeitsordner
  der Sitzung und sind nicht Teil der Übergabe.

## 15. Offene Punkte

Keine Frage hält die Einbindung auf. Die Festlegungen 1 bis 4 in Abschnitt 13
sind die Stellen, an denen der Koordinator anders entscheiden könnte.
