# Lernkarten zu komplexen Zahlen

Die acht Karten behalten ihre IDs und ihre Reihenfolge in [Deutsch](../../../memory-decks/de_gymnasium_math_flashcards_complex_parameter.de.json) und [Englisch](../../../memory-decks/de_gymnasium_math_flashcards_complex_parameter.en.json). Der [Prüfstand für die Karten](../../goal-evidence/2026-12-12/math-complex-current-20261212-AM/M.current.cards.review.jsonl) legt fest, was jeweils erinnert werden soll. Ein Kartenerfolg wirkt auf die Karte. Er erledigt keine zusätzliche Rechnung.

| Karte | Ursprung | Entscheidung |
| --- | --- | --- |
| c01 | `9a0987cd` | Das Produkt verwendet $i^2=-1$ ausdrücklich. Die bisherige Bindung an die Addition genügte dafür nicht. |
| c02 | `22b66c1e` | Real- und Imaginärteil sind beim Addieren nötig. Die Karte bleibt auch in der engeren hessischen Themenübung verfügbar. |
| c03 | `5ba7b5aa` | Bei der Konjugation wechselt das Vorzeichen des Imaginärteils. Die Karte beschränkt sich auf diese Rechenregel. |
| c04 | `4f64f771` | Für den Betrag genügt der Abstand zum Ursprung. Das Produkt mit der Konjugierten würde mehr Vorwissen verlangen. |
| c05 | `4f64f771` | Die Darstellung auf dem Einheitskreis bleibt erhalten. |
| c06 | `a7fb1a7a` | Die Drehung ist für einen von null verschiedenen Faktor beschrieben. |
| c07 | `5ba7b5aa` | Zähler und Nenner werden für einen von null verschiedenen Divisor mit seiner Konjugierten multipliziert. |
| c10 | `8e18154d` | Erst für $n\ge3$ bilden die Lösungen von $z^n=1$ die Ecken eines regelmäßigen Vielecks. |

**Wirkung der Zuordnung.** Die Alternative, c02 unmittelbar an die neuen Koordinaten zu binden, entfernt sie in acht hessischen Sichten aus „Formen, Rechnen und Gleichungen“. Die engere Bindung an die Addition erhält die bisherige Freigabe und den Lernort. Bei c01 ändert sich die Freigabe. Ein früherer Abschluss der Addition allein gibt sie jetzt noch nicht frei. Ein bereits bestandener Kartenabruf bleibt erhalten.

Das Feld `originGoalIds` ist maßgeblich. Das ältere Kartenformat des Standalone-Pakets lässt dieses Feld weg. Die in beiden Sprachen kontrollierten Tags `goal:<id>` geben deshalb denselben Bezug wieder. Ohne diesen Bezug wären in der isolierten Prüfung der Paketkarten im LK alle acht sofort verfügbar. Mit ihm bleibt der Stapel vor dem Lernen gesperrt.

**Welche Prüfung gilt heute?** Für das geänderte Deck `1eb0b286` endet die [Übertragung aus dem V9-Register](../../../../../../docs/concept/skill-graph/learning-units.de.md). Im erzeugten Paketnachweis `metadata/release-model-conformance.json` sinkt die Zahl der Einträge unter `prerequisiteReductionProof.affectedGoalIds` von 1.172 auf 1.171, in Mathematik von 409 auf 408. Das Register selbst bleibt unverändert. Maßgeblich sind jetzt die [direkte Einordnung als Kartendeck](../../release-model/mathematik.semantic-kinds.json) und die Einzelprüfung der acht Karten. Die Lernenden behalten ihre früheren Abrufergebnisse.

## Kursgrenze

**Im GK entfallen Angebot und Zählung von c10.** Für den Deckabschluss zählen dort sieben Karten. In den LK-Sichten mit diesem Deck bleiben es acht. Die Karte behält ihre ID, ihren Ursprung `8e18154d` und ihren gespeicherten Lernstand. Das Deck selbst erhält keine neue Voraussetzung.

Die Karte fragt, wie **alle** Lösungen von $z^n=1$ für beliebige ganze $n\ge 3$ in der Zahlenebene liegen. Wer $z^2=-1$ lösen und $z$ in Polarform schreiben kann, hat damit noch keine gleichmäßige Kreisteilung begründet. Dazu ist der Schritt von $z=re^{i\varphi}$ zu $r=1$ und $n\varphi=2\pi k$ nötig. Für $k=0,\ldots,n-1$ entstehen genau $n$ Punkte im Winkelabstand $2\pi/n$. Diesen Zusammenhang behandelt das Ziel Einheitswurzeln. Das allgemeine Gleichungsziel `5922affd` und die Polarform `4f64f771` sind in allen 14 GK-Sichten mit dem Deck enthalten. Beide reichen als Kartenursprung für diese Aussage nicht aus.

| Gebiet | Kursgrenze nach den hinterlegten Lehrplänen, Seiten ab PDF-Anfang |
| --- | --- |
| [Brandenburg](../../../input/BB/upper-secondary/Teil_C_RLP_GOST_2022_Mathematik.pdf#page=22) | S. 22–31 trennen gemeinsamen Kern und LK-Zusätze. Q1 nennt auf S. 23 unter anderem Gleichungen höheren Grades mit Polynomdivision und Linearfaktorzerlegung. Daraus folgt keine Pflicht zur geometrischen Deutung aller komplexen Einheitswurzeln. |
| [Berlin](../../../input/BE/upper-secondary/rahmenlehrplan-mathematik_go-teil-c.pdf#page=34) | § 5.2 auf S. 34 trennt Zusatzkurse von GK und LK. Der Zusatzkurs ma-Z8 auf S. 36 nennt komplexe Zahlen, Polarform und Kreisbewegung. Eine Kreisteilung wird dort nicht gefordert. |
| [Bremen](../../../input/HB/GyO_Mathematik_2022.pdf#page=18) | S. 18, BM 1.2 nennt einfache Potenzgleichungen. Die gemeinsamen Inhalte und die mit LK markierten Ergänzungen der Qualifikationsphase auf S. 23–43 enthalten keinen Auftrag zu Einheitswurzeln. |
| [Hamburg](../../../input/HH/mathematik-gyo-2022-data.pdf#page=25) | S. 25–26 unterscheiden die Niveaus und nennen unter anderem quadratische und biquadratische Gleichungen. Auch die Wahlpflichtmodule 6 und 7 auf S. 36–39 verlangen keine Kreisteilung. |
| [Hessen](../../../input/HE/upper-secondary/kerncurriculum_gymnasiale_oberstufe-mathematik.pdf#page=50) | S. 50–52. Im wählbaren Themenfeld Q4.3 gehören Polarform, Grundrechenarten und Gleichungen über $\mathbb C$ zu beiden Kursen. Die LK-Ergänzung betrifft $2\times2$-Matrizen. Die allgemeine Formulierung zu Gleichungen trägt keine eigene Pflicht zur Kreisteilung. |
| [Bayern](../../../input/BY/raw/Gymnasium_Mathematik_Jgst_12_Vertiefungskurs.pdf#page=1) | S. 1. Modul 1 des Vertiefungskurses verlangt nach den quadratischen Gleichungen ausdrücklich die Kreisteilung und die Deutung am Einheitskreis. Die Lehrkraft wählt drei von fünf Modulen. SkillPilot führt alle fünf im technischen Profil LK. In den bayerischen Sichten ist das Deck selbst kein Ziel. |

Im [Katalog](../../../canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json) verweist `8e18154d` auf Bayern M12-V.1. Die [geprüfte Quellenzuordnung](../../../mapping/DE-BY/gymnasium/bavaria_math_source_extraction_to_canonical_math.review.json) trennt die Kreisteilung (`1adc2ddb`) von quadratischen Gleichungen (`4d6246da`). Dass der Katalog das Ziel für alle Länder vorsieht, belegt keine allgemeine GK-Pflicht.

Die 14 GK-Sichten verteilen sich auf je zwei in BB, BE, HB und HH, vier in HE und zwei bundesweite Sichten ([stufenübergreifend](../../../composition-views/mathematik/de-de-gk.view.json) und [Sek II](../../../composition-views/mathematik/de-de-sekii-gk.view.json)). Der nationale GK-Katalog ohne Sicht ist ein zusätzlicher Kontrollfall. Vor der Korrektur war c10 in allen 15 Fällen ohne Vorleistung frei und zählte zum Abschluss. Die unveränderte Zahl von acht Karten in den LK-Sichten beschreibt die bestehende Auswahl. Eine allgemeine LK-Pflicht in den genannten Ländern lässt sich daraus nicht ableiten.

Für die Entscheidung zählt auch, was die Lernenden später tun sollen. Die Iteration für die Mandelbrot-Menge kommt mit Quadrieren und Addieren aus. Die [neue Aufgabe zur Kreisteilung](tasks/applications.md) ist die einzige Aufgabe, die das Ziel Einheitswurzeln voraussetzt. Sie steht in den beiden bayerischen LK-Sichten. Der [Graphvergleich](check.mts) prüft alle Fächer auf weitere direkte Abhängigkeiten. Sobald ein anderes Ziel die Kreisteilung braucht, muss diese Kursentscheidung neu geprüft werden.

## Wenn eine Klausur bereits bestanden ist

Eine Lernende im hessischen LK hat die frühere Klausur direkt bestanden. Sie hat auch c10 erfolgreich abgerufen. Für sieben Karten fehlen noch die Grundlagen. Die Klausur bleibt bestanden. Der Coach muss trotzdem den Einstieg in die Arbeit an diesen Karten anbieten. In der Gegenprobe kann die Lernende Zahl und Punkt einander zuordnen oder mit dem Bogenmaß beginnen. Mit AutoPilot trifft das Backend die Wahl. Der unabhängige Abruf aller acht Karten beendet den Bedarf aus diesem Deck.

Der [Integrationstest](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/MathPhysicsAssessmentRevisionIntegrationTest.java) stellt nacheinander einen offenen, einen vollständig bestandenen und erneut den offenen Kartenstand her. Er prüft die tatsächlichen Chatangebote und den unveränderten Klausurbeleg. Das ist eine Simulation mit vorgegebenen Ergebnissen. Sie belegt keine Lernwirkung.

**Gegenprobe über eine Abschnittsgrenze.** Im hessischen Mathematik-LK fehlt in Q1 nur noch der Abruf der Karte `math_analysis_c19`. Die Prüfung zum Extremumkriterium ist mit 19 von 20 Punkten bestanden. Für das Verständnisziel zur zweiten Ableitung aus der Einführungsphase liegt weder ein Einzelbeleg noch eine Planungsgutschrift vor. Im engen Q1-Fokus lässt sich zunächst kein Ziel starten.

Der Coach bietet die Sekundarstufe II als größeren Lernbereich an. Q1 bleibt offen. Der Lernende kann das fehlende Ziel im Chat selbst starten oder AutoPilot nutzen. Erst der Erfolg bei diesem Ziel gibt die Karte frei. Die Prüfung und die bisherigen Abrufe bleiben erhalten. Die Freigabe lässt den letzten Abruf offen.

Sechs zusätzliche lokale Durchläufe mit den Chat-Adaptern für Claude und ChatGPT prüften auch die Rückkehr aus dem gewählten Abschnittsabschluss und das Hinzufügen des Ziels zum Lernfokus. Sie endeten bei der Freigabe. Die Simulationen verwendeten eine isolierte H2-Datenbank und keine echten Lernkonten.

## Vergleich der Kursangebote

Die [Messung an 220 Fachprofilen](course-cards.actual.json) vergleicht 144 Kurssichten und 76 Kontrollen. Von 767 Deckbeobachtungen ändern sich genau die 15 oben genannten. Eine Karte kann in mehreren Profilen erscheinen. Umgekehrt kann ein Profil mehrere auffällige Karten enthalten.

| Sofort frei trotz ausschließlich dem anderen Kurs zugeordneter Ursprünge | Vorher | Jetzt |
| --- | ---: | ---: |
| Verschiedene Karten | 11 | 10 |
| Fachprofile mit mindestens einer solchen Karte | 53 | 42 |
| Kombinationen aus Profil und Karte in Mathematik | 35 | 20 |
| Kombinationen aus Profil und Karte in Physik | 256 | 256 |

Alle 276 verbliebenen Kombinationen betreffen den GK. Diese Beobachtung allein entscheidet noch keine Kurszuordnung. In jedem Fall prüfen wir, was der Kurs und seine späteren Aufgaben verlangen.

**Fehlt dann ein Schritt?** Um $z^2+6z+13=0$ zu lösen, genügt der Übergang zu $(z+3)^2=-4$ und dann zu $z=-3\pm2i$. Eine Drehstreckung verlangt den Winkel und den Betrag des Faktors. Auch für die Phasenverschiebung zweier Schwingungen genügt der Winkelunterschied. Bei keiner dieser Handlungen muss jemand sämtliche Lösungen von $z^n=1$ kennen. Die [Graphprüfung](check.mts) findet als einzigen Verbraucher die bayerische Aufgabe zur Kreisteilung. Die Polarform und das Lösen einfacher Gleichungen bleiben in allen 14 GK-Sichten reguläre Ziele.

## So wurde gemessen

Der Vergleich umfasst 144 GK- und LK-Sichten mit Kursfilter, 72 weitere Lesarten der Sekundarstufe I mit gespeichertem Einzelkurs sowie vier Katalogkontrollen. Von 823 Kombinationen aus Profil und Karte mit ausschließlich anderskursspezifischen Ursprüngen waren 498 bereits ausgeschlossen. In 34 weiteren Fällen zählte mindestens ein Ursprung tatsächlich und sperrte die Karte. Die übrigen 291 Fälle betreffen elf unterschiedliche Karten im GK, darunter c10 in 15 Profilen. Das sind Beobachtungen an synthetischen Konten. Sie geben keine Zahl betroffener Personen an.

Für jedes Fachprofil haben wir die Decks der persönlichen Projektion ohne gespeicherte Fach- oder Kartenerfolge gelesen. Ein Treffer setzt mindestens einen fachlichen Ursprung voraus. Jeder Ursprung muss ausschließlich zum jeweils anderen Kurs gehören. Die Karte muss vom Backend zugleich gezählt und freigegeben werden. Wir unterscheiden Fach, Kurs, Profil und Karten-ID. Die [Freigaberegel](../../../../../../backend/src/main/java/com/skillpilot/backend/service/srs/SrsCardRelease.java) bleibt von der fachlichen Bewertung des Treffers getrennt.

Der erneute Lauf mit den beiden zusätzlichen Mathematikaufgaben bestätigt sämtliche 2.660 Beobachtungen der ersten Korrektur. Das Dashboard prüft vor der Anzeige die Kataloge und Sichten aus der [Messung der Lernkarten](boards.actual.json) sowie die Fingerabdrücke der deutschen Decks und der beteiligten Backenddateien.
