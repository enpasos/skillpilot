## Curriculum-Qualität: QS-Reifegrade und menschliche Erprobung {#sec:qa-quality-human-trial}

:::note{title="Status und Zusammenspiel"}
Verbindliches Gesamtkonzept für Issue #49. Die technische Ableitung im Qualitätsdashboard steht in @ref{sec:qa-maturity-scopes-cqr}, der praktische Ablauf für Curriculum-Champions in @ref{sec:qa-champion-guide}. Die Umsetzung nutzt vorhandene Qualitätsberichte, Prüfregister, Champion-Zuordnungen und Abschlussnachweise ohne zweite QS-Pipeline oder allgemeines Zertifizierungssystem.
:::

### Ziel, Leitprinzipien und QS-Reifegrade `M0`–`M7` {#sec:qa-human-trial-levels}

SkillPilot weist die Qualität einer Skill-Landschaft über zwei **getrennte** Dimensionen aus:

1. **QS-Reifegrad `M0`–`M7`:** Welche verbindlichen Qualitätsprüfungen sind für den aktuellen Inhaltsstand vollständig erfüllt?
2. **Menschliche Erprobung:** Zeigt der Lernfortschritt eines zugeordneten Champions eine begonnene Erprobung, wurde der Beginn ausdrücklich bestätigt oder der gesamte ausgewiesene Lernumfang erfolgreich durchlaufen und bestätigt?

> **Der Reifegrad beschreibt den erreichten Prüfstand. Der Champion-Status beschreibt die praktische Erprobung.** (Beispiel: *Physik · M7 · Menschlich erprobt* — kein Garantie-Siegel für absolute Fehlerfreiheit.)

Die heute vergebenen Reifegrade bilden eine kumulative Leiter. Ihre Einstufung beruht auf aktuellen zentralen Prüfnachweisen. Der zusätzliche Meilenstein für die Qualität ganzer Lerneinheiten steht in @ref{sec:qa-unit-quality-m8}.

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

### Darstellung, Grau-Grün-Skala, Datenschutz und Abnahme {#sec:qa-human-trial-ui-acceptance}

Alle Oberflächen verwenden dieselbe zentrale Ableitung, dieselben Texte und eine geordnete **Grau-Grün-Skala** für `M0` (neutrales Hellgrau) über `M1`–`M4` (stufenweise zunehmendes Graugrün/Grün) und `M5` (mittleres Grün) bis `M6` (kräftiges Grün) und `M7` (sattes Dunkelgrün) — stets barrierefrei zusammen mit Stufennummer und Text im Light- und Dark-Mode. Daneben zeigt das Erprobungsbadge getrennt **Experimentell** (`< M5`, Warnhinweis), **Maschinelle QS** (`>= M5` ohne aktive/abgeschlossene Erprobung, Orange — kombinierbar mit grünem `M7`-Badge), **Menschliche QS läuft** (zurückhaltendes Grün) oder **Menschlich erprobt** (kräftiges Grün mit Abschlusssymbol). **Curricula außerhalb der Reifegradleiter (PO-Entscheidung vom 3. Dezember 2026):** Die Leiter `M0`–`M7` erfasst die kanonischen Gymnasialfächer. Ein Curriculum, das sie nicht erfasst, ist **Experimentell**. Ausnahme ist ein mit Lerneinheiten gebauter Kurs, dessen Landschaft die vollständige Einheitenabdeckung erklärt (`learningUnitCoverage: "complete"`): Diese Erklärung stellt ihn unter die Einheiten-Gates der CI, er trägt **Maschinelle QS** und kann von einem Champion erprobt werden (**Menschliche QS läuft**; ein bestätigter Abschluss setzt einen Befundstand voraus, den es für solche Kurse noch nicht gibt). Heute gilt das für den Kurs *Lineare Algebra*; die übrigen Hochschulangebote, die bayerischen Schularten und die Sprachen sind experimentell. Kompatibilitäts- und Legacy-Ansichten bekommen kein Urteil, ebenso kein Curriculum, solange der QS-Status insgesamt nicht lesbar ist. Der Lernstart ist auf „mindestens Maschinelle QS“ voreingestellt; experimentelle Curricula erscheinen eine Stufe tiefer. Übergeordnete Sammlungen wie *Gymnasium (DE)* werten enthaltene Fächer nicht pauschal auf, sondern fassen sachlich zusammen (z. B. *Menschliche QS in 2 Fächern*). Öffentliche QS-Anzeigen enthalten keinerlei private Lernenden-, Session- oder Chatdaten.

Die Champion-Seite zeigt bei den Gymnasialfächern den erreichten Reifegrad und in der Legende auch das Ausbauziel M8 (@ref{sec:qa-unit-quality-m8}). Ein Einheitenkurs mit eigenem Prüfprofil zeigt die acht Stufen für seinen Kursumfang. In der Linearen Algebra beziehen sich M1 und M2 auf die Hochschulquellen und deren Abdeckung im Kurs. M3 und M4 betreffen die Lernwege und ihre Prüfungen. M5 bezeichnet die geprüften Kernanforderungen des Kurses, M6 die Lernkartenentscheidungen und M7 die vertiefte QS aller fachlichen Ziele. Jede Stufe zeigt ihren eigenen Nachweisstand. Der höchste ausgewiesene Kursreifegrad setzt aktuelle, vollständig belegte Nachweise für alle Stufen bis einschließlich dieser Stufe voraus. Für Lineare Algebra weist die Anzeige bei gültiger zentraler Vergabe M8 aus. Der Nachweislink führt zur geprüften Kursausgabe. Der Champion-Fortschritt und die Zahl der Praxisnachweise gehören weiterhin zur menschlichen Erprobung.

:::table{cols="4.3cm,X"}
| Abnahmebereich | Verbindliche Prüferwartung |
| --- | --- |
| **`M7`-Vergabe & Zähler** | Nur bei gültigem `M6` und strikter 5-Gate-Schnittmenge aller aktuellen Ziele; keine Mittelwerte, Rundungen oder aufgeschobenen Arbeiten als Abschluss. |
| **Freigabestatus** | KI-Nachweise werden nie als menschliche Freigaben ausgegeben; offene menschliche Fehlerbefunde bleiben wirksam. |
| **Erprobungsbeginn & -ende** | Fortschritt im Umfang (unabhängig vom Registrierungsdatum) oder Startklick löst Beginn aus; Abschluss verlangt vollständigen Einzeldurchlauf, null Blocker und Bestätigung. |
| **Umfang, Sichten & Sammlungen** | Teilnachweise bleiben begrenzt, Änderungen entwerten nur betroffene Ziele, gleiche Grau-Grün-Skala überall, keine pauschale Sammelaufwertung. |
:::

### Meilenstein M8 · Didaktisch geprüfte Lerneinheiten {#sec:qa-unit-quality-m8}

Der am 12. Dezember 2026 vorgesehene Meilenstein prüft, ob Lernende eine Einheit mit ihrem Vorwissen erarbeiten und die versprochene Leistung anschließend selbstständig zeigen können. Für ein kanonisches Gymnasialfach setzt die Vergabe weiterhin gültiges M7 und aktuelle Nachweise für **jede** Einheit in allen angebotenen Lernwegen des Fachs voraus. Für andere Schulformen und Hochschulkurse gelten dieselben Einheitenkriterien. Voraussetzung ist der nachgewiesene QS-Grundstand des jeweiligen Angebots. Lineare Algebra liefert den ersten Vergleichsfall für Katalogeinheiten. Für die Gymnasialfächer legt die Produktentscheidung vom 13. Dezember 2026 fest, dass Lerneinheiten ebenfalls einmal mit Kern und Erweiterungen im kanonischen Katalog geschnitten und in die 16 Länder projiziert werden (entschieden, noch nicht gebaut). Die numerische Vergabe richtet sich nach dem vom zentralen Verfahren abgedeckten Geltungsbereich.

1. **Lernversprechen und Erarbeitung.** Der Einstieg benennt die fachliche Frage, das Vorwissen und das erreichbare Können. Das Fachreview geht an einem Beispiel den Weg von der Einführung bis zur selbstständigen Anwendung durch. Es hält fest, was die Einheit lehrt, was sie voraussetzt und welche Hilfen beim Prüfen verfügbar sind. Kern und Erweiterungen sind im jeweiligen Kurs erkennbar. Eine reine Gliederungseinheit weist ihre Kindeinheiten und deren Leistungen aus.
2. **Lernweg im tatsächlichen Angebot.** Für jede benötigte Vorbereitung lässt sich ein erreichbarer atomarer Lernweg vor ihrer ersten Anwendung zeigen. Die Reihenfolge von Geschwistereinheiten und fachliche Voraussetzungen sind getrennt begründet. Für Schulcurricula wird die tatsächlich angebotene Projektion einschließlich verschachtelter Einheiten je Land, Bildungsgang, Jahr oder Phase und Kursprofil geprüft. Der Abgleich mit der Quelle erhält die amtliche Zuordnung. Rückwärtspfeile und unerreichbare Vorbereitungen werden am konkreten Weg untersucht und fachlich behoben.
3. **Aussage des Abschlusses.** Eine unabhängige fachliche Prüfung gleicht die versprochene Leistung mit Aufgabe, zulässigen Lösungswegen, Raster und Bestehensgrenze ab. Für jede beim Bestehen ausdrücklich beanspruchte unverzichtbare Leistung bewertet das Review eine Abgabe, die diese Leistung ganz auslässt und alle übrigen Aufgaben richtig löst. Ihr Ergebnis muss unter der Bestehensgrenze liegen. Eine fachlich richtige Alternative erhält die vorgesehenen Punkte, ein kleiner Rechenfehler bei richtigem Ansatz die geltende Teilwertung. Für eine repräsentative Einheitenprüfung wird das geprüfte Niveau benannt. In der Sek II gilt für dieselbe Fähigkeit bei gleichem Anforderungsniveau ein gemeinsamer Maßstab. Das Review begründet die Wahl der anspruchsvollsten vergleichbaren Abituraufgabe aus den geprüften Ländern. Fundstelle, Material und Hilfen zeigen, welche Entscheidung selbstständig zu treffen ist. Dieselbe Leistung muss in den verglichenen Kursen gleich bewertet werden. Vorbereitende Einheiten benennen die spätere Anwendung, Gliederungseinheiten die zugehörigen Abschlüsse. Ohne Beleg bleibt der Vergleich offen. Eine darüber hinausgehende Anrechnung einzelner Ziele braucht ihren eigenen Nachweis.
4. **Bearbeitung im Produkt.** Ein reproduzierbarer Durchlauf im Coach-Chat zeigt Einstieg, Erarbeitung, Pause, Wiedereinstieg, Prüfung mit Rückmeldung und den erreichbaren nächsten Schritt. Der Weg ist mit ein- und ausgeschaltetem AutoPilot vollständig im Chat bearbeitbar. Er umfasst auch eine noch offene Leistung. Karte, Coach und gespeicherter Fortschritt müssen denselben Kursumfang widerspiegeln. Ein automatisierter Durchlauf wird als solcher gekennzeichnet.
5. **Prüfbarer Stand.** Das zentrale QS-Verfahren soll alle erwarteten Einheiten aus Katalog und tatsächlichen Sichten erfassen. Es bindet die unabhängigen Befunde an die verwendeten Ziele, Voraussetzungen, Prüfungsfassungen und Projektionen. Ein leeres oder unvollständiges Inventar, eine fehlende oder veraltete Prüfung und ein offener blockierender Befund halten das Fach unter M8. Teilstände weisen geprüfte und erwartete Einheiten je Umfang aus. Mehrere Angebote können denselben Nachweis nutzen, wenn Lernweg, Prüfungsanspruch und Inhalte für die betreffende Einheit übereinstimmen. Nach einer Änderung sind die davon betroffenen Nachweise zu erneuern.

**Zwei Abnahmefälle.** In der Schulphysik kann eine Person die Ortsänderung auf einem Weg mit Richtungswechsel bestimmen, indem sie die Rechteckflächen oberhalb und unterhalb der Zeitachse mit ihrem jeweiligen Vorzeichen verrechnet. Damit zeigt sie, dass sie Flächen im Geschwindigkeits-Zeit-Diagramm mit Vorzeichen deuten kann. Eine Prüfung der selbstständigen symbolischen Integration erfordert eine zusätzliche Leistung. In U14 des Hochschulkurses Lineare Algebra lässt sich die Darstellungsmatrix richtig bestimmen, ohne einen einzigen Signalkoeffizienten auszuwählen. Erst die zweite Aufgabe verlangt die Kompression. Ohne die gesamte Kompressionsleistung waren in der Fassung vom 12. Dezember 2026 höchstens 13 von 20 Punkten erreichbar. In der Fassung vom 13. Dezember sind es 14 von 20 Punkten. In beiden Fassungen sind zum Bestehen 17 Punkte nötig. [Lernweg Mathematik und Physik](https://github.com/enpasos/skillpilot/blob/main/docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md) · [Prüfungsaufteilung U14](https://github.com/enpasos/skillpilot/pull/467)

**Vergabestand.** Die zentrale Auswertung vergibt M8 für die aktuelle Ausgabe des eigenständigen Kurses Lineare Algebra. M7 ist für alle 114 Verständnisziele belegt. Für jede der 21 Einheiten liegt eine aktuelle Abnahme vor. Beide Kursdurchläufe zusammen mit ihren Prüfungsbelegen decken alle 36 Prüfungen ab. Als Gegenprobe ermittelt die Auswertung die 127 auswählbaren Physikangebote. Für keines liegt eine vollständige Einheitenabnahme vor. Physik bleibt auf M7. Das öffentliche Kursprofil prüft beim Lesen der Vergabe die Bindung an Material und Nachweise. Champion-Erprobungen und persönliche Lernergebnisse werden separat geführt. [Zentraler Vergabebericht und Schulkontrolle](https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/learning-unit-quality-status.json)
