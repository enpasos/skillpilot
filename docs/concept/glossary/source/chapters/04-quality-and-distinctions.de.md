## Qualität, Review und Governance {#sec:quality-governance}

### Curriculum Champion {unnumbered=true}

*EN: Curriculum Champion* — siehe [Champion Guide](repo:docs/qa-ci/champion-guide.md)

Eine fachkundige Person, die Verantwortung für die praktische Erprobung eines Curriculums oder eines klar abgegrenzten Themen-Scopes übernimmt: Ziele selbst durchlernen, Stolperstellen am betreffenden Lernziel oder über GitHub zurückmelden und die fachliche Weiterentwicklung begleiten.

### Vier-Stufen-Champion-Modell {unnumbered=true}

*EN: Four-level champion model* — siehe [Four-Level Champion Model](repo:docs/qa-ci/four-level-champion-model.md)

Die vier Stufen unterscheiden automatisierte Prüfungen in der CI (`1a`), die statische Prüfung von Material durch KI (`1b`), die Erprobung des Lernablaufs durch KI (`1c`) und die unabhängige Erprobung durch einen Menschen (`2`).

### QA-Scope {unnumbered=true}

*EN: QA scope* — siehe [Curriculum-Qualität](repo:docs/qa-ci/curriculum-quality-maturity-and-routes.md)

Ein explizit konfiguriertes Prüfprofil für einen lernendenseitigen Curriculumabschnitt, bestimmt durch Curriculum, Bezeichnung (z. B. `Sekundarstufe I`), Motivationsanker, ausgewählte atomare Ziele, terminale Autonomiebereiche und Cluster-Selektor. Ein QA-Scope zählt registrierte Prüfprofile – weder Einzelpfade im Graphen noch Aufgabenanzahlen. Die frühere Bezeichnung „Routen“ wurde abgelöst.

### CQR-Regel {unnumbered=true}

*EN: CQR rule* — siehe [Curriculum-Qualität](repo:docs/qa-ci/curriculum-quality-maturity-and-routes.md)

Eine Regel zur Curriculum-Qualität mit fester Kennung im Dashboard. `CQR-001` prüft unter anderem die atomare Form und die transitive Minimalität von `requires`. `CQR-101` prüft, ob die relevanten Ziele zwischen Einstieg und selbstständiger Anwendung liegen.

### GVR-Regel {unnumbered=true}

*EN: GVR rule* — siehe [Graph Validation Rules](repo:docs/qa-ci/graph-validation-rules.md)

Eine *Graph-Validation-Rollout*-Regel mit stabiler ID im CI-Validator, z. B. `GVR-001` (kein Ziel darf seinen eigenen `contains`-Vorfahren voraussetzen). GVR-Regeln sichern die strukturelle Graphintegrität ab.

### Reifegrad (`Maturity level`) {unnumbered=true}

*EN: Maturity level* — siehe [Curriculum-Qualität](repo:docs/qa-ci/curriculum-quality-maturity-and-routes.md) und [Qualitäts- und Erprobungskonzept](repo:docs/concept/curriculum-quality-and-human-trial.md)

Der Reifegrad gilt für einen benannten Umfang und Inhaltsstand. Die Skala reicht für einen einzelnen QA-Scope von `M0` bis `M4`, für ein Curriculum von `M0` bis `M7`. Für einen ganzen Kurs kommen M8 „Die Karte steht“ und M9 „Das Lernen trägt“ dazu, M9 zuerst für den einzelnen Baustein. Lineare Algebra trägt M8 nach einer früheren Fassung der Kriterien; die Vergabe nach der heutigen Fassung ist noch nicht gebaut. Mit `M5` sind die Kernprüfungen der Qualitätssicherung erfüllt. `M6` ergänzt die Prüfung der Lernkarten. `M7` verlangt zusätzlich die vertiefte maschinelle Prüfung der Beschreibungen, Verständnisprofile, Atomarität, Kartenentscheidungen und Visualisierungen sowie die vorgesehenen Fachprüfungen.

`M7` beschreibt den Stand der maschinellen Qualitätssicherung. Die praktische Erprobung durch Curriculum Champions wird gesondert dokumentiert. Ob Lernende dadurch mehr oder besser lernen, ist eine weitere Frage und erfordert eigene Wirksamkeitsnachweise.

### Semantische Atomarität (`Semantic atomicity`) {unnumbered=true}

*EN: Semantic atomicity* — siehe [Semantic Atomicity Review](repo:docs/qa-ci/semantic-atomicity-review.md)

Die fachliche Prüffrage, ob ein Lernziel tatsächlich genau eine überprüfbare Kompetenz beschreibt statt mehrere Fähigkeiten zu bündeln. Strukturelle Atomarität (keine `contains`-Kinder) ist dafür notwendig, aber nicht hinreichend.

### Generiertes Artefakt (`Generated artifact`) {unnumbered=true}

*EN: Generated artifact* — siehe [Documentation Guidelines](repo:docs/dev/documentation-guidelines.md)

Ein durch ein Skript erzeugter Bericht, Status-Snapshot oder Dokumentations-Build mit explizitem Hinweis auf Generator, Regenerierbefehl und maßgebliche Quelle (*Source of truth*). Inhaltliche Entscheidungen gehören stets in die Quelldateien, niemals als manuelle Nachbearbeitung in das generierte Artefakt.

---

## Wichtige Abgrenzungen auf einen Blick {#sec:key-distinctions}

:::table{longtable=true cols="5.4cm,X"}
| Begriffe | Warum die Unterscheidung zählt |
| --- | --- |
| `contains` und `requires` | `contains` gliedert den Inhalt. `requires` nennt das Vorwissen für einen konkreten Schritt. |
| `contains` vs. `goalPlacement` | Fachliche Zusammensetzung vs. Verortung im Programmbaum. Eine Platzierung hängt niemals den Inhaltsbaum um. |
| `requires` und `after` | Eine Voraussetzung kann die Lernbasis erweitern. Eine Reihenfolge unter Geschwistern lässt sie unverändert. |
| Vorbereitung und Prüfungsdeckung | Ein Voraussetzungspfad beschreibt den Bedarf. Ob die Anwendung zum Bestehen nötig ist, klärt die Prüfung von Aufgabe, Lösung und Bewertungsraster. |
| Atomares Lernziel vs. Cluster-Ziel | Mastery, Frontier und Abdeckungszählungen sind auf atomaren Zielen definiert; Cluster aggregieren ausschließlich. |
| Strukturelle vs. semantische Atomarität | Ein Blattknoten ohne `contains`-Kinder kann inhaltlich trotzdem mehrere Teilkompetenzen vermischen. |
| `applicability` vs. `projectionRole` | `applicability` regelt, *ob* ein Ziel im Kontext sichtbar ist; `projectionRole` regelt, ob es eigenes Ziel (`target`) oder reine Voraussetzung (`prerequisiteOnly`) ist. |
| `applicability` vs. Knotentyp | `applicability` ist kontextuelle Sichtmetadaten, kein vierter Lernmodus. |
| Einstiegskontext vs. persönliches Curriculum | Der Einstiegskontext filtert eine Abfrage; das persönliche Curriculum ist der dauerhaft bestätigte Lernumfang. |
| Lernumfang vs. Fokus | Der Umfang legt fest, was insgesamt zählt; der Fokus wählt den aktuellen Arbeitskorridor. |
| Frontier, Empfehlung und AutoPilot | Die Frontier bestimmt die erreichbaren Ziele. Die Auswahlstrategie ordnet sie. AutoPilot regelt, wer wählt. |
| Optimistischer vs. strikter Modus | Gleiche Zielkandidaten, unterschiedliche Voraussetzungstiefe – strikter Modus ist Diagnose, kein strengerer Lehrplan. |
| Kartenübung und geprüfter Abruf | Üben aktualisiert den Wiederholungsplan. Der Abruf ohne Hilfe belegt die Leistung. |
| SkillPilot-ID vs. Lernsession | Dauerhafte pseudonyme Backend-Identität vs. frischer 24-Stunden-Schlüssel für die Provider-Anbindung. |
| OAuth-Bindung vs. Lernsession | OAuth authentisiert die App/Integration; die Lernsession adressiert den Lernkontext. |
| `phase` vs. Programmeinheit | `phase` ist Kompatibilitätsmetadaten; nur explizite Programmeinheiten bilden Strukturknoten. |
| Fachliche Einheit und Planeinheit | Ein gemeinsames Lernversprechen verbindet die Ziele einer fachlichen Einheit. Eine Planeinheit ordnet sie zeitlich ein. |
| Lerneinheit vs. Zielschwierigkeit | Erwerbs- und Abschlusseinheit vs. Anspruchsniveau eines einzelnen Ziels (`level`). |
| Einheitsabschluss und Zielverfügbarkeit | Der Abschluss folgt aus den erfüllten Pflichten. Welche Ziele für die weitere Arbeit erreichbar sind, bestimmt die Frontier. |
| Einheit und Einheit mit Prüfungen | E1–E4 betreffen Aufbau und Reihenfolge. Eine fachliche Anerkennung erfordert einen gültigen Prüfungsvertrag nach R1–R5 mit vollständigen aktuellen `coverageReviews`. |
| Einheitennachweis vs. Einzelresultat | Im Vorschlag für die Fachrunde kann die repräsentative Leistung eine Einheit nachweisen, während nie einzeln geprüfte Details offenbleiben. Pflichtbelege und tatsächlich abgelegte Einzelprüfungen bleiben sichtbar. |
| Planungsfreigabe vs. Mastery | Die vorgeschlagene Freigabe betrifft fachlich geprüfte eigene Inhaltsatome der bestandenen Einheit für die weitere Planung. Sie schreibt weder Einzelmastery noch neue Periodenereignisse; die Produktentscheidung steht aus. |
| Geführt in vs. steht in | Belegte amtliche Quellenzuordnung (`officialSource`) vs. didaktischer Lernplatz in der Planeinheit (inkl. begründeter Vorarbeit und abgeleitetem frühestem Bedarf in $L$). |
| Lernzielbaum vs. Lernkarte | Vollständiger Baum inkl. gewöhnlicher Fachcluster vs. entlang `contains` kontrahierte Sicht nur aus Einheiten und atomaren Zielen mit aggregierten Kindpfeilen. |
| QA-Scope vs. Lernroute | Ein QA-Scope ist ein registriertes Prüfprofil, kein einzelner Lernpfad. |
| CQR- und GVR-Regeln | CQR-Regeln bewerten die Curriculum-Qualität einschließlich der Graphstruktur. GVR-Regeln prüfen einzelne Eigenschaften des Graphen. |
| Curriculum vs. Skill-Graph | Normatives externes Dokument vs. versioniertes operatives Graphmodell. |
| Skill-Graph vs. Skill-Landschaft | Formales Modell und Semantik vs. konkrete veröffentlichte Fachinstanz mit `landscapeId`, Champion und Reifegrad. |
:::

---

## Pflegehinweise {unnumbered=true shortMark="Pflegehinweise"}

- `cd app && npm run check:terminology` weist abgelöste Synonyme zurück; bei Konsolidierung eines Begriffs wird dort eine entsprechende Prüfregel ergänzt.
- Neue Begriffe gehören hierher, sobald sie dokumentübergreifend verwendet werden und ihre Bedeutung nicht unmittelbar aus dem Code hervorgeht.
- Jeder Eintrag beschränkt sich auf Definition und knappe Abgrenzung; Einzelheiten bleiben im verlinkten normativen Fachdokument.
- Bei Abweichungen zwischen diesem Glossar und einem verlinkten Fachdokument ist das Fachdokument maßgeblich und dieser Eintrag nachzuziehen.
