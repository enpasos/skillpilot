## Curriculum-Qualität: QS-Reifegrade und menschliche Erprobung {#sec:qa-quality-human-trial}

:::note{title="Status und Zusammenspiel"}
Verbindliches Gesamtkonzept für Issue #49. Die technische Ableitung im Qualitätsdashboard steht in @ref{sec:qa-maturity-scopes-cqr}, der praktische Ablauf für Curriculum-Champions in @ref{sec:qa-champion-guide}. Die Umsetzung nutzt vorhandene Qualitätsberichte, Prüfregister, Champion-Zuordnungen und Abschlussnachweise ohne zweite QS-Pipeline oder allgemeines Zertifizierungssystem.
:::

### Ziel, Leitprinzipien und QS-Reifegrade `M0`–`M7` {#sec:qa-human-trial-levels}

SkillPilot weist die Qualität einer Skill-Landschaft über zwei **getrennte** Dimensionen aus:

1. **QS-Reifegrad `M0`–`M7`:** Welche verbindlichen Qualitätsprüfungen sind für den aktuellen Inhaltsstand vollständig erfüllt?
2. **Menschliche Erprobung:** Zeigt der Lernfortschritt eines zugeordneten Champions eine begonnene Erprobung, wurde der Beginn ausdrücklich bestätigt oder der gesamte ausgewiesene Lernumfang erfolgreich durchlaufen und bestätigt?

> **Der Reifegrad beschreibt den erreichten Prüfstand. Der Champion-Status beschreibt die praktische Erprobung.** (Beispiel: *Physik · M7 · Menschlich erprobt* — kein Garantie-Siegel für absolute Fehlerfreiheit.)

Die heute vergebenen Reifegrade bilden eine kumulative Leiter. Ihre Einstufung beruht auf aktuellen zentralen Prüfnachweisen. Für ganze Kurse und ihre Bausteine kommen zwei Meilensteine dazu: M8 „Die Karte steht“ (@ref{sec:qa-unit-quality-m8}) und M9 „Das Lernen trägt“ (@ref{sec:qa-learning-quality-m9}).

:::table{cols="1.8cm,X"}
| Stufe | Fachliche Aussage |
| --- | --- |
| **`M0`** | Noch kein belastbarer QS-Grundstand. |
| **`M1`** | Quellen und extrahierte Lehrplanziele sind erfasst und auf amtliche Quellenlinks rückverfolgbar. |
| **`M2`** | Quellenabdeckung, Bundesland-Sichten und relevante Kurszuordnungen sind konsistent. |
| **`M3`** | Die erforderlichen Lernwege sind geschlossen und auf atomarer Ebene sauber modelliert. |
| **`M4`** | Die erforderlichen Lernwege einschließlich ihrer terminalen Übungs- und Prüfungsziele sind geprüft. |
| **`M5`** | Schulgeeigneter Kern-QS-Stand: Alle verbindlichen Kernprüfungen sind bestanden. |
| **`M6`** | `M5` einschließlich geprüfter Memory-Entscheidungen, Deck-Zuordnungen und Sichtbarkeit. |
| **`M7`** | `M6` einschließlich vollständig abgeschlossener vertiefter Curriculum-QS für sämtliche aktuellen `curricularAtomic`-Lernziele des betrachteten Fachs. |
:::

### Verbindliche Definition von `M7` und Umgang mit Bildern {#sec:qa-human-trial-m7}

**Beschlossenes Ausbauziel, noch nicht vollständig aktiviert (13. November 2026):** `GVR-012` wird künftig ab Fachreife M7 für alle registrierten QA-Scopes der jeweils M7-verpflichteten Fächer verlangt. Heute sind vier von sieben M7-Scopes abgesichert; die übrigen drei benötigen aktuelle Klassifikations- und Routenevidenz, bevor die vollständige Pflicht aktiviert wird. Die fünf M6-Scopes bleiben im Gesamtinventar von zwölf und werden beim späteren M7-Aufstieg verpflichtend. Die nachstehende Formel beschreibt den heute aktivierten Abschlussvertrag, noch keinen vollständigen Nachweis des erweiterten M7-Ziels. Bestehende Pflichtscopes und Pins bleiben unverändert, `GVR-012` bleibt TEIL; weder fehlende Evidenz noch Floors werden durch diese Entscheidung aufgehoben.

`M7` verlangt, dass **jedes** aktuelle `curricularAtomic`-Lernziel des Fachs gleichzeitig die **Schnittmenge aller fünf Gates** erfüllt (keine Addition oder Mittelung einzelner Gate-Zähler, keine gerundeten Prozentwerte; Teilstände erscheinen z. B. als *M6 · Vertiefte QS: 472 von 478 Lernzielen abgeschlossen*):

:::table{cols="3.8cm,X"}
| Gate | Erforderlicher Nachweis |
| --- | --- |
| **D – Beschreibungen** | Zwei unabhängige Beschreibungsreviews mit geklärter Synthese, gebunden an gültigen Inhalt und Kontext. |
| **P – Verständnisnachweise** | Aktuelles, vollständig geprüftes `positive-understanding-evidence-v2`-Profil mit wahrheitsgemäßem Freigabestatus. |
| **A – Atomizität** | Aktuelle fachliche Entscheidung zur Abgrenzung und semantisch atomaren Struktur (@ref{sec:qa-semantic-atomicity}). |
| **M – Memory** | Aktuelle begründete Entscheidung zur Memory-Notwendigkeit samt zugehörigen Karten-/Sichtbarkeitsbindungen. |
| **V – Visualisierungen** | Aktuelle fachliche KI-Bildprüfung am exakten aktiven Asset-Hash mit gültigen Inhaltsbindungen (keine Anerkennung technischer Rückstellungen als Ausnahme). |
:::

```text
M7 erreicht =
    M6 weiterhin erfuellt
    UND aktuelle Zielmenge eindeutig bestimmt und nicht leer
    UND jedes aktuelle curricularAtomic-Ziel erfuellt alle 5 Gates (D/P/A/M/V)
    UND erforderliche Abschlusspruefungen bestanden
    UND keine offenen M7-relevanten Blocker
```

- **Abgrenzung zu menschlichen Freigaben:** `M7` ist ein maschinelles Abschlussgate und erzeugt keine menschlichen Freigaben (`needs_human_review` wird nicht umgeschrieben; weder `humanApproved` noch `humanIssueIdentified` erfüllt oder blockiert Gate V/M7, während menschliche Befunde separat erhalten bleiben).
- **Bildgrundsätze & separates Release-Gate:** (1) `KEEP` als Standard für gute Bestandsbilder unabhängig von Generator/Alter, (2) fachliches Urteil vor Herkunft, (3) Erzeugung ist keine Freigabe, (4) echte Inhaltsprüfung statt bloßer Hash-Kosmetik, (5) menschliche Befunde bleiben separat wirksam. Der separate CI-Check `checkGoalVisualizationQaApprovalCoverage.ts` fungiert als Bild-Release-Gate (akzeptiert bestehende menschliche oder aktuelle KI-Freigabe, lehnt offene menschliche Fehlerbefunde auch bei erreichtem `M7` ab).

### Menschliche Erprobung durch Curriculum-Champions {#sec:qa-human-trial-champions}

Die praktische Erprobung setzt mindestens den Kern-QS-Stand **`M5`** voraus (kann parallel zum Weg nach `M7` laufen); bei einem Curriculum außerhalb der Reifegradleiter tritt an dessen Stelle der Stand **Maschinelle QS** (@ref{sec:qa-human-trial-ui-acceptance}). Sie kennt drei Zustände:

:::table{cols="3.6cm,5.4cm,X"}
| Zustand | Voraussetzung | Sichtbares Label |
| --- | --- | --- |
| **Nicht begonnen** | Weder Lernfortschritt eines aktiven Champions im Umfang noch bestätigter Start | Basisstatus aus dem QS-Reifegrad |
| **In Erprobung** | Aktive, nicht pausierte Champion-Rolle mit Fortschritt im Umfang oder bestätigtem Beginn | **Menschliche QS läuft** |
| **Abgeschlossen** | Vollständiger praktischer Durchlauf eines Champions im ausgewiesenen Umfang + Bestätigung | **Menschlich erprobt** |
:::

- **Beginnsignal (PO-Entscheidung vom 20. September 2026):** Vorhandener Lernfortschritt (>= 1 abgeschlossenes Ziel im aktuell zugeordneten Prüfumfang einer aktiven Champion-Rolle ab `M5`) zählt automatisch als **Menschliche QS läuft** — unabhängig von Registrierungsdatum oder Alter des Fortschritts. Ohne Fortschritt steht **„Erprobung beginnen“** bereit; bloße Registrierung, fachfremder Fortschritt, pausierte oder beendete Rollen lösen das Signal nicht aus. Vorhandene Beherrschung ist ein Beginnsignal, kein Abschlussnachweis (auch 100 % importierte/manuelle Mastery allein ergibt niemals „Menschlich erprobt“).
- **Vier Abschlussbedingungen für „Menschlich erprobt“:** (1) vollständiger Durchlauf des ausgewiesenen Prüfumfangs durch **mindestens eine** Person (Teilabschlüsse mehrerer Champions werden nicht addiert), (2) tatsächliche inhaltsgebundene Erprobungsnachweise aus praktischer Bearbeitung, (3) keine bekannten offenen blockierenden Befunde (ein Zielabschluss schließt gemeldete Defekte nicht automatisch) und (4) einmalige ausdrückliche Abschlussbestätigung des Champions (*„Alle Ziele durchlaufen. Erprobung abschließen?“*).
- **Umfang, Änderungen & Pause/Rücktritt:** Ein expliziter Erprobungsvorgang bindet seinen Umfang (z. B. *Physik, Hessen, Sek II* zertifiziert nicht alle Länder/Stufen). Bei inhaltlichen Curriculum-Änderungen fällt `M7` bei offenen Zielen auf den belegten Meilenstein zurück, und für die menschliche Erprobung müssen nur neue/wesentlich geänderte Stationen nacherprobt werden. Pausierte/unvollendete Erprobungen blenden „Menschliche QS läuft“ aus; ein bereits gültig bestätigter Abschluss bleibt auch nach Rücktritt des Champions erhalten.

### Darstellung, Farbskala, Datenschutz und Abnahme {#sec:qa-human-trial-ui-acceptance}

Alle Oberflächen verwenden dieselbe zentrale Ableitung, dieselben Texte und eine geordnete **Skala von Weiß bis Dunkelgrün**: `M0` ist weiß, jede weitere Stufe ist dunkler, `M9` ist dunkelgrün — stets barrierefrei zusammen mit Stufennummer und Text im Light- und Dark-Mode. Daneben zeigt das Erprobungsbadge getrennt **Experimentell** (`< M5`, Warnhinweis), **Maschinelle QS** (`>= M5` ohne aktive/abgeschlossene Erprobung, Orange — kombinierbar mit grünem `M7`-Badge), **Menschliche QS läuft** (zurückhaltendes Grün) oder **Menschlich erprobt** (kräftiges Grün mit Abschlusssymbol). **Curricula außerhalb der Reifegradleiter (PO-Entscheidung vom 3. Dezember 2026):** Die Leiter `M0`–`M7` erfasst die kanonischen Gymnasialfächer. Ein Curriculum, das sie nicht erfasst, ist **Experimentell**. Ausnahme ist ein mit Lerneinheiten gebauter Kurs, dessen Landschaft die vollständige Einheitenabdeckung erklärt (`learningUnitCoverage: "complete"`): Diese Erklärung stellt ihn unter die Einheiten-Gates der CI, er trägt **Maschinelle QS** und kann von einem Champion erprobt werden (**Menschliche QS läuft**; ein bestätigter Abschluss setzt einen Befundstand voraus, den es für solche Kurse noch nicht gibt). Heute gilt das für den Kurs *Lineare Algebra*; die übrigen Hochschulangebote, die bayerischen Schularten und die Sprachen sind experimentell. Kompatibilitäts- und Legacy-Ansichten bekommen kein Urteil, ebenso kein Curriculum, solange der QS-Status insgesamt nicht lesbar ist. Der Lernstart ist auf „mindestens Maschinelle QS“ voreingestellt; experimentelle Curricula erscheinen eine Stufe tiefer. Übergeordnete Sammlungen wie *Gymnasium (DE)* werten enthaltene Fächer nicht pauschal auf, sondern fassen sachlich zusammen (z. B. *Menschliche QS in 2 Fächern*). Öffentliche QS-Anzeigen enthalten keinerlei private Lernenden-, Session- oder Chatdaten.

Die Champion-Seite zeigt bei den Gymnasialfächern mit Bausteinen die Stufe des Fachs und für jeden seiner drei Kurse ohne Land dessen Stufe und die Zahl seiner Bausteine auf M9. Das Fach steht auf der niedrigsten Stufe seiner Kurse. Die Treppe der Stufen erklärt auch M8 (@ref{sec:qa-unit-quality-m8}) und M9 (@ref{sec:qa-learning-quality-m9}). Ein Kurs aus Bausteinen mit eigenem Prüfprofil zeigt die neun Stufen für seinen Kursumfang. In der Linearen Algebra beziehen sich M1 und M2 auf die Hochschulquellen und deren Abdeckung im Kurs. M3 und M4 betreffen die Lernwege und ihre Prüfungen. M5 bezeichnet die geprüften Kernanforderungen des Kurses, M6 die Lernkartenentscheidungen und M7 die vertiefte QS aller fachlichen Ziele. Jede Stufe zeigt ihren eigenen Nachweisstand. Der höchste ausgewiesene Kursreifegrad setzt aktuelle, vollständig belegte Nachweise für alle Stufen bis einschließlich dieser Stufe voraus. M8 „Die Karte steht“ und M9 „Das Lernen trägt“ zeigt die Anzeige nur bei gültiger zentraler Vergabe. Ihre Nachweislinks führen zu den zentralen Berichten. Solange ein Kurs mit M8 noch nicht alle Bausteine auf M9 hat, steht die Zahl daneben. Der Champion-Fortschritt und die Zahl der Praxisnachweise gehören weiterhin zur menschlichen Erprobung.

:::table{cols="4.3cm,X"}
| Abnahmebereich | Verbindliche Prüferwartung |
| --- | --- |
| **`M7`-Vergabe & Zähler** | Nur bei gültigem `M6` und strikter 5-Gate-Schnittmenge aller aktuellen Ziele; keine Mittelwerte, Rundungen oder aufgeschobenen Arbeiten als Abschluss. |
| **Freigabestatus** | KI-Nachweise werden nie als menschliche Freigaben ausgegeben; offene menschliche Fehlerbefunde bleiben wirksam. |
| **Erprobungsbeginn & -ende** | Fortschritt im Umfang (unabhängig vom Registrierungsdatum) oder Startklick löst Beginn aus; Abschluss verlangt vollständigen Einzeldurchlauf, null Blocker und Bestätigung. |
| **Umfang, Sichten & Sammlungen** | Teilnachweise bleiben begrenzt, Änderungen entwerten nur betroffene Ziele, gleiche Skala von Weiß bis Dunkelgrün überall, keine pauschale Sammelaufwertung. |
:::

### Meilenstein M8 · Die Karte steht {#sec:qa-unit-quality-m8}

M0 bis M7 prüfen die Teile eines Fachs: Quellen, Lernwege, Lernziele und Lernkarten. M8 und M9 prüfen das Ganze.

:::table{cols="2.2cm,X,X"}
| | M8 · Die Karte steht | M9 · Das Lernen trägt |
| --- | --- | --- |
| **Frage** | Sehe ich den ganzen Weg? | Kann ich ihn gehen und danach unbekannte Aufgaben allein lösen? |
| **Gilt für** | den Kurs als Ganzes | jeden einzelnen Baustein |
| **Folge** | Der Kurs erscheint unter „Lernkarte erkunden“. | Der Baustein gilt als didaktisch geprüft. |
:::

Ein **Baustein** ist eine Lerneinheit, die eine Idee vermittelt und mit einer eigenen Abschlussaufgabe endet. M8 bekommt ein Kurs, zum Beispiel „Mathematik, Sek II, Leistungskurs“. Für die Lernziele dieses Kurses gilt M7. Dazu kommen sechs Bedingungen:

1. **Vollständig.** Jede Anforderung, die der Kurs abdecken soll, steckt in einem Baustein. Jedes Lernziel hat im Kurs genau einen Platz.
2. **Echte Bausteine.** Die Idee eines Bausteins lässt sich in einem Satz sagen. Seine Abschlussaufgabe prüft genau seine Lernziele, und das sind höchstens acht. Für seinen Abschluss braucht niemand eine Erweiterung.
3. **Ordner mit Grund.** Ein Ordner hat eine eigene, größere Frage und endet mit einem verbindenden Baustein. Der Kurs selbst braucht keinen, denn jeder seiner Teile endet mit einem eigenen. Schulstufen, Klassen und Halbjahre sind davon ausgenommen, sie ordnen nur die Zeit.
4. **Stimmige Reihenfolge.** Kein Baustein braucht etwas, das erst später kommt. Das gilt auch zwischen den Fächern, etwa für die Mathematik in der Physik.
5. **Lesbare Karte.** Auf jeder Ebene sind Titel und Pfeile am Laptop und auf dem Handy ohne Vergrößern lesbar.
6. **Ein Ganzes.** Eine fachkundige Prüfung, die am Schnitt nicht beteiligt war, liest den Kurs einmal von Anfang bis Ende. Sie bestätigt, dass die Bausteine aufeinander aufbauen und zusammen eine verständliche Geschichte ergeben.

Die Bedingungen 1 bis 4 werden berechnet. Die Bedingungen 5 und 6 sind aufgezeichnete Lesungen. Jede Lesung ist an den Prüfwert der Karte gebunden, die sie gelesen hat: an die Titel aller Ziele, die großen Fragen, die Plätze, die Reihenfolge und die Voraussetzungen. Ändert sich daran etwas, muss neu gelesen werden. Eine neue Formulierung im Text eines Lernziels ändert die Karte nicht. Sie fällt unter den Nachweis des Lernziels in M7.

Die CI berechnet die Vergabe bei jeder Änderung neu. Eine Änderung, durch die ein Kurs M8 verlieren würde, wird angehalten. So verschwindet kein Kurs unbemerkt aus der öffentlichen Karte.

**Bundesländer.** Ein Land wählt aus dem kanonischen Kurs aus. Die Prüfung eines Bausteins gilt dort weiter, solange er unverändert ist. Für das Land wird geprüft, ob seine Auswahl vollständig ist und seine Reihenfolge aufgeht. Jeder Kurs bekommt seine Stufe für sich.

**Schulkurse.** Mathematik, Physik, Chemie, Biologie, Wirtschaftswissenschaften sowie Politik und Wirtschaft haben je drei Kurse ohne Land: die Klassen der Mittelstufe, den Grundkurs und den Leistungskurs, der den Grundkurs enthält. Für sie gilt die Regel mit drei Festlegungen:

- *Vollständig* misst sich an den Bildungsstandards der KMK. Für Wirtschaftswissenschaften gibt es keine. Dort gelten die Prüfungsanforderungen (EPA) und Empfehlungen der KMK, das hessische Kerncurriculum und jedes Thema, das mindestens die Hälfte der Länder verlangt. Neben dem Kurs liegt eine Liste der Anforderungen. Jede nennt ihre Fundstelle und die Lernziele, die sie tragen, oder den Grund, warum sie nicht zum Kurs gehört. Wer die Liste nicht geschrieben hat, vergleicht sie mit dem Dokument.
- *Verbindend* ist der letzte Baustein eines Ordners, wenn seine Lernziele oder seine Abschlussaufgabe mindestens zwei andere Bausteine des Ordners brauchen, direkt oder über andere Lernziele. Hat der Ordner nur zwei Bausteine, genügt der andere.
- *Lesbar* heißt: jede Ebene auf Deutsch und auf Englisch, am Laptop mit 1366 × 860 und auf dem Handy mit 390 × 844 Bildpunkten. Kein Titel ist abgeschnitten, kein Pfeil verdeckt.

**Stand.** Die zentrale Auswertung wendet die Regel heute auf zwei eigenständige Kurse an, Lineare Algebra und Das Plancksche Strahlungsgesetz (Regelstand `learning-unit-quality-v2`). Die Lineare Algebra besteht aus einer Auffrischung und drei Teilen mit zusammen 38 Bausteinen, Das Plancksche Strahlungsgesetz aus zwei Teilen mit zusammen 14 Bausteinen. Jeder Teil endet mit seinem verbindenden Baustein und seinem Kartenstapel. Einen Einstieg haben nur der Kurs und seine Teile. M8 wird vergeben, wenn M7 für alle Verständnisziele des Kurses gilt (115 und 41), die Bedingungen 1 bis 4 erfüllt sind und beide Lesungen zur aktuellen Karte gehören. Die Lesungen liegen im Ordner des Kurses unter `reviews/course-map/`. Für die fünfzehn Schulkurse berechnet der [Bericht der Schulbausteine](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/school-building-block-quality-status.json) dieselben sechs Bedingungen und nennt je Kurs, was noch fehlt. Erreicht ein Schulkurs M8, wird das seine Untergrenze (`courseFloors` in `app/scripts/config/curriculum-maturity-floor-policy.json`). Das Physik-Angebot des hessischen Grundkurses in der Sek II bleibt als Kontrolle im Bericht. Von den 127 auswählbaren Physikangeboten ist keines abgenommen. Beide Kurse und alle ihre Bausteine haben M9 (@ref{sec:qa-learning-quality-m9}). [Zentraler Vergabebericht](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/learning-unit-quality-status.json) · [Schulangebot und fachliche Kontrollen](repo:docs/qa-ci/m8-pilot-inventory.md)

### Meilenstein M9 · Das Lernen trägt {#sec:qa-learning-quality-m9}

M9 ist die letzte Stufe der Leiter. Sie prüft alles, was sich ohne echte Lernende prüfen lässt. Ein Kurs mit M9 ist damit für die maschinelle Prüfung fertig. Ob er sich bei echten Lernenden bewährt, zeigt die Erprobung, die ein eigenes Zeichen bleibt.

M9 bekommt zuerst der einzelne Baustein:

1. **Der Weg ist gangbar.** An einem Beispiel ist gezeigt, wie Lernende mit ihrem Vorwissen von der ersten Frage bis zur selbstständigen Anwendung kommen. *Beleg:* die aufgezeichnete Lesung eines Menschen oder Modells, der oder das am Baustein nicht mitgebaut hat und nur das Vorwissen voraussetzt, das der Wissenskontext seiner Lernziele ausweist.
2. **Der Abschluss beweist das Können.** Wer eine unverzichtbare Leistung ganz auslässt, besteht nicht, auch wenn alles andere stimmt. Andere richtige Lösungswege bekommen volle Punkte, kleine Rechenfehler kosten wenig. *Beleg:* berechnet. Ohne eine unverzichtbare Leistung bleibt die dann noch erreichbare Punktzahl unter der Bestehensgrenze. Dafür benennt der Kurs zu jeder Abschlussaufgabe ihre unverzichtbaren Leistungen, jede mit ihren Bewertungsschritten und den Lernzielen, die sie trägt. Jedes geprüfte Lernziel braucht mindestens eine solche Leistung. Berechnet wird auch, dass die Bestehensgrenze höchstens 85 Prozent der Punkte beträgt. Ob andere Lösungswege volle Punkte bekommen, prüft die Abnahme (Kriterium 5).
3. **Das Niveau stimmt.** In der Sek II wird der Abschluss mit echten Abituraufgaben zur selben Fähigkeit verglichen. In den Klassen 5 bis 10 sind veröffentlichte zentrale Klassenarbeiten, Vergleichstests und amtliche Beispielaufgaben derselben Klassenstufe der Maßstab, dazu die Bildungsstandards für den Mittleren Schulabschluss. Für dieselbe Fähigkeit und dasselbe Niveau gilt in allen Kursen derselbe Maßstab. Ein verbindender Baustein stellt eine Aufgabe, die so noch nicht vorkam. Ein Kurs ohne Abitur misst sich an den veröffentlichten Klausuren eines Universitätskurses zum selben Thema (Lineare Algebra: MIT 18.06, Das Plancksche Strahlungsgesetz: MIT 8.044). Sie werden nur verlinkt und auch im Vergleich nicht zitiert. *Beleg:* der aufgezeichnete Vergleich durch einen Menschen oder ein Modell, die nicht mitgebaut haben, mit den verlinkten echten Aufgaben.
4. **Im Chat durchgespielt.** Ein nachvollziehbarer Durchlauf zeigt Einstieg, Erarbeitung, Pause, Wiedereinstieg, Prüfung, Rückmeldung und den nächsten Schritt, mit und ohne AutoPilot. *Beleg:* ein aufgezeichneter Durchlauf mit dem Coach und einem Lernenden-Modell, das die Lösung nicht kennt.
5. **Unabhängig begutachtet.** Wer den Baustein gebaut hat, nimmt ihn nicht selbst ab. *Beleg:* die aufgezeichnete Abnahme durch einen Menschen oder ein Modell, die am Bau nicht beteiligt waren.

Jeder aufgezeichnete Beleg ist an den Prüfwert des Bausteins gebunden. Er umfasst die Texte seiner Lernziele, die Abschlussaufgabe mit ihrer Bewertung und seine Karten, bei Kriterium 1 auch das ausgewiesene Vorwissen. Die Ideen-Comics eines Bausteins zählen nur für die Kriterien 1 und 5. Kommt ein Comic dazu oder ändert sich sein Text, wird der Weg neu gelesen und der Baustein neu abgenommen. Niveau, Chats und der Weg durch den ganzen Kurs bleiben belegt, denn der Coach bekommt die Comics nur, wenn Lernende sie als Paket auswählen. Die CI berechnet die Vergabe bei jeder Änderung neu.

Der Kurs bekommt M9, wenn er M8 hat, alle seine Bausteine M9 haben und der Weg von Anfang bis Ende durchgespielt ist. Zur Sek II gehören dabei vollständige Abiturprüfungen. Bis dahin steht am Kurs der Zwischenstand, zum Beispiel „M8 · 12 von 38 Bausteinen auf M9“.

**Vollständige Prüfungen.** Jeder Schulkurs der Sek II hat mindestens eine ganze Abiturprüfung mit der Auswahl, der Zeit und den Punkten der echten Prüfung im Fach. Mit jeder erlaubten Auswahl deckt sie mehrere Inhaltsbereiche ab, und keine ihrer Aufgaben braucht eine Erweiterung. Am Ende der Mittelstufe steht eine Abschlussprüfung auf dem Niveau des Mittleren Schulabschlusses. *Beleg:* Ein Mensch oder Modell, der oder das nicht mitgebaut hat, rechnet jede Aufgabe nach, vergleicht sie mit veröffentlichten Aufgaben und prüft die ganze Prüfung für jede erlaubte Auswahl.

**Der Weg durch einen ganzen Schulkurs.** Die Lineare Algebra ist in einem Stück durchgespielt. Ein Schulkurs ist mehrmals so lang. Sein Weg wird deshalb in Teilen belegt, jeder einmal ohne und einmal mit AutoPilot:

1. Jeder Baustein ist im Chat durchgespielt (Kriterium 4).
2. Ein Lauf ohne Modell geht am Testbackend den ganzen Kurs Ziel für Ziel. Er nimmt nur, was das Backend in diesem Moment anbietet, und zeigt, dass der Weg nirgends endet, bevor der Kurs vollständig ist.
3. Echte Chats spielen jeden Übergang zwischen zwei Klassen oder Halbjahren, von der letzten Abschlussaufgabe des einen bis zum ersten gelernten Ziel des nächsten. Im Leistungskurs folgen die Erweiterungen auf Q3. Auch dieser Übergang gehört dazu.
4. Ein echter Chat spielt die vollständige Prüfung am Ende des Kurses. In der Sek II ist das Q4 mit einer ganzen Abiturprüfung.

Zwei Arten von Zielen bleiben dabei mit ihrem Grund offen: Kartenstapel, weil ihre Karten erst nach Abfragen an mehreren Tagen als gelernt gelten, und Prüfungen mit einem Versuch, den es nur unter Aufsicht gibt. Der Lauf ohne Modell gehört zur ganzen Karte des Kurses. Ändert sie sich, wird er wiederholt. Ein Übergang gehört zu den Bausteinen der beiden Zeiträume, die er verbindet, die Prüfung zu ihren Aufgaben.

Ändert sich ein Baustein, wird nur dieser neu geprüft, dazu die Bausteine, deren Lernweg davon betroffen ist. Anders als bei M8 hält die CI dabei keine Änderung an: Der geänderte Baustein verliert M9, bis er neu belegt ist.

**Ein Beispiel.** Der Baustein „Zeilenbild, Spaltenbild und Matrixform“ aus der Linearen Algebra zeigt, dass sich dasselbe Gleichungssystem als Schnitt von Geraden und als Kombination von Spalten lesen lässt. Für M8 zählt, dass er diese eine Idee hat, dass alles Nötige vorher kommt und dass seine Karte lesbar ist. Für M9 zählt, dass die Abschlussaufgabe nicht besteht, wer nur das Zeilenbild beherrscht, und dass der Weg dorthin im Chat durchgespielt ist.

**Kein Sperren.** M8 entscheidet nur über die öffentliche Karte. M9 schaltet nichts frei und nichts ab. Wer heute mit einem Kurs lernt, lernt weiter.

**Menschen bleiben ein eigenes Zeichen.** Ob echte Lernende den Kurs erprobt haben, steht daneben und nicht in der Leiter. Ein automatischer Durchlauf wird immer als solcher gekennzeichnet. M9 zeigt, dass Weg, Aufgaben und Coach dafür gebaut sind. Ob Menschen danach tatsächlich unbekannte Aufgaben allein lösen, zeigt erst die Erprobung mit echten Lernenden.

**Stand.** Die Auswertung ist gebaut (Regelstand `building-block-quality-v2`) und gilt heute für die eigenständigen Kurse Lineare Algebra und Das Plancksche Strahlungsgesetz. Jeder Kurs benennt seine unverzichtbaren Leistungen in einer eigenen Datei neben dem Katalog, damit die Prüfwerte von M7 und M8 unverändert bleiben. Die Belege der Kriterien 1, 3, 4 und 5 und des ganzen Wegs liegen im Kursordner unter `reviews/building-blocks/`. Die CI hält den zentralen Bericht aktuell, und das Fortschritts-Dashboard zeigt ihn je Baustein. Alle 52 Bausteine der beiden Kurse erfüllen die rechnerische Bedingung für ihre Abschlussaufgaben. Ob die Bewertung auch bei einem anderen Lösungsweg oder einer teilweise richtigen Antwort trägt, prüfen die unabhängigen Lesungen. Der Bericht weist für die aktuelle Fassung jedes Kurses jedes Kriterium, die beiden vollständigen Kursdurchläufe und die Vergabe von M9 aus. Für die Bausteine der kanonischen Kurse in Mathematik, Physik, Chemie, Biologie, Wirtschaftswissenschaften und Politik und Wirtschaft gilt dieselbe Regel. Der Kurs in Politik und Wirtschaft übernimmt ganze Bausteine aus Wirtschaftswissenschaften. Ein übernommener Baustein wird nur dort bewertet, wo er gebaut wurde. Ihr [eigener Bericht](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/school-building-block-quality-status.json) nennt je Baustein und je Kurs, was noch fehlt. [Zentraler Bericht](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/building-block-quality-status.json) · [Befunde zu den Abschlussaufgaben](https://github.com/enpasos/skillpilot/blob/main/curricula/US/MIT_OCW/18.06-aligned/reviews/building-blocks/closing-tasks.md)
