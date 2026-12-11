## Lernlaufzeit {#sec:learner-runtime}

### Personalisierungsstufen (`Levels of personalization`) {unnumbered=true}

*EN: Levels of personalization* — siehe [Levels of Personalization](repo:docs/concept/levels-of-personalization.md)

SkillPilot unterscheidet vier Ebenen. Auf das Basiscurriculum (1) folgt das bestätigte persönliche Curriculum (2). Darin wählt die Person einen Fokus (3a) und arbeitet an höchstens einem aktiven Ziel (3b). Die gespeicherten Ergebnisse (4) gelten unabhängig vom aktuellen Fokus.

### Basiscurriculum (`Base curriculum`) {unnumbered=true}

*EN: Base curriculum* — siehe [Learning Workflow](repo:docs/concept/runtime-workflows/learning-workflow.md)

Die vor Lernbeginn gewählte Skill-Landschaft; sie spannt das gesamte Zieluniversum für diese lernende Person auf.

### Persönliches Curriculum (`Personal curriculum`) {unnumbered=true}

*EN: Personal curriculum* — siehe [Learning Workflow](repo:docs/concept/runtime-workflows/learning-workflow.md)

Die längerfristige Auswahl einer Person im Basiscurriculum umfasst je nach Angebot Land, Dauermodell, Schulstufe, Fächer und Kurse. Sie bestimmt die regulären Ausgangsziele $S$. Bei der Auswahl eines einzelnen Kurses berücksichtigt das Backend, welche Aufgaben dieser Kurs anbietet. Eine Aufgabe, die im selben Fach unmittelbar ein Ziel ausschließlich des anderen Kurses verlangt, entfällt dort bei aktiver Kursfilterung. Bereits gespeicherte Ergebnisse bleiben erhalten.

Die **persönliche Lernbasis** $L$ umfasst $S$ und die dafür direkt oder über weitere Schritte benötigten Voraussetzungen, auch aus anderen Fächern. Die Person richtet ihr persönliches Curriculum in der Weboberfläche ein. Danach kann sie den gesamten Lernweg im Coach-Chat durchlaufen.

### Personalisierung (`Personalization`) {unnumbered=true}

*EN: Personalization* — siehe [Verhaltensintegration des MCP-Lerncoaches](repo:docs/concept/runtime-workflows/openai-mcp-coach-behavioral-integration.md)

Die von der lernenden Person gesetzten Gültigkeitsentscheidungen wie Bundesland oder Kursprofil. Personalisierung wird niemals aus `contains` oder `requires` erraten. Auswählbare Optionen kommen stets als opake IDs aus dem aktuellsten Backendzustand. Kursprofile gelten je Fach, sodass Mathematik LK und Physik GK gleichzeitig geführt werden können.

### Lernumfang und Fokus (`Learning scope and focus`) {unnumbered=true}

*EN: Learning scope and focus* — siehe [Verhaltensintegration des MCP-Lerncoaches](repo:docs/concept/runtime-workflows/openai-mcp-coach-behavioral-integration.md)

Der Lernumfang bleibt bei einem Fokuswechsel erhalten.

- Der **Lernumfang** ergibt sich aus dem persönlichen Curriculum und den benötigten Grundlagen.
- Der **Fokus** (Ebene 3a, `plannedGoals`) grenzt die aktuelle Arbeit ein, etwa auf eine Einheit oder einen Jahrgang. Ohne gültige ausdrückliche Auswahl dient die erste sichtbare Wurzel als Ausgangspunkt.

Frontier und Zielempfehlungen werden erst angeboten, wenn Umfang und Fokus aufgelöst sind.

### Aktives Ziel (`Active goal`) {unnumbered=true}

*EN: Active goal* — siehe [Learning Workflow](repo:docs/concept/runtime-workflows/learning-workflow.md)

Das vom Backend bestätigte atomare Ziel, an dem die Person gerade arbeitet (Ebene 3b). Zwischen zwei Zielen kann die Auswahl offen sein. Ein Wechsel des aktiven Ziels ändert für sich genommen kein Lernergebnis.

### Frontier {unnumbered=true}

*EN: Frontier* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

Die **Frontier** umfasst die offenen atomaren Ziele, die im aktuellen Fokus als Nächstes erreichbar sind. Das Backend berücksichtigt dafür den Lernstand, die noch nötige Arbeit und die im gewählten Modus maßgeblichen Voraussetzungen. Die Reihenfolge der Empfehlungen und die Wahl eines Ziels setzen auf dieser Menge auf.

### Erfüllung (`Satisfaction`) {unnumbered=true}

*EN: Satisfaction* — siehe [Graph-Definition](repo:docs/concept/skill-graph/graph-definition.md)

$\mathrm{Sat}(g)$ gilt genau dann, wenn die atomare Basis von $g$ nichtleer und vollständig gemeistert ist. Ein atomares Lernziel ist genau dann erfüllt, wenn es gemeistert ist; ein Cluster genau dann, wenn alle seine atomaren Nachfahren gemeistert sind.

### Optimistischer Modus (`Optimistic mode`) {unnumbered=true}

*EN: Optimistic mode* — siehe [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Die Laufzeit leitet Voraussetzungen im Gesamtgraphen ab und ermittelt dort die Erreichbarkeit, auch über ausgeblendete Zwischenziele. Erst danach beschränkt sie die blockierenden Voraussetzungen auf den gewählten Umfang einschließlich der ausgewiesenen Grundlagen. Dies ist der Standardmodus.

### Strikter / pessimistischer Modus (`Strict mode`) {unnumbered=true}

*EN: Strict mode (pessimistic mode)* — siehe [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Kandidaten stammen weiterhin aus dem gefilterten Umfang, Voraussetzungen werden jedoch global über den gesamten Graphen geprüft. Dient der gezielten Diagnose fehlender Grundlagen außerhalb des aktuellen Filters (`strictMode`).

### Fehlende Voraussetzungen (`Missing prerequisites`) {unnumbered=true}

*EN: Missing prerequisites* — siehe [Context & Views](repo:docs/concept/skill-graph/context-and-views.en.md)

Offene Voraussetzungen eines Ziels innerhalb oder außerhalb des aktuellen Fokus. Ob sie eine Empfehlung verhindern, hängt vom gewählten Modus ab.

### Beherrschung (`Mastery`) {unnumbered=true}

*EN: Mastery* — siehe [Learning Workflow](repo:docs/concept/runtime-workflows/learning-workflow.md) und [Prüfungsnachweise und Anerkennungsvertrag](repo:docs/concept/skill-graph/assessment-gated-completion.md)

Für jedes atomare Ziel speichert SkillPilot unter seiner stabilen ID, ob die Person es gemeistert hat. Das Ergebnis gilt über Sichten hinweg. Für den Fortschritt zählt jedes atomare Ziel mit seinem Gewicht einmal.

Zur **effektiven Beherrschung** $M_{\mathrm{eff}} = M \cup I$ zählen nach dem geltenden Vertrag ausdrückliche Ergebnisse $M$ und gültige, abgeleitete Anerkennungen $I$. Prüfungen und Kartenstapel brauchen eigene Nachweise. Die revisionsgebundene Anerkennung ist technisch erst teilweise umgesetzt. Entfällt in einem Auftrag der Bedarf an einer Vorbereitung, lässt sich daraus keine globale Beherrschung ableiten.

### Einheitennachweis (Vorschlag vom 19. November 2026) {unnumbered=true}

*EN: Unit qualification (proposal)* — siehe [Einheitenabschluss](repo:docs/concept/skill-graph/learning-units.md#sec-proposal-unit-completion)

Der Vorschlag sieht vor, eine benannte Einheit auf dem ausgewiesenen Niveau durch repräsentative Leistungen nachzuweisen. Das Urteil lässt offen, welche Einzelziele separat nachgewiesen wurden. Für den ausdrücklich gewählten Auftrag E.1 in hessischer Physik gilt bereits eine begrenzte Entscheidung. Mit den vier zur jeweiligen Fassung passenden Prüfungserfolgen A bis D endet die Pflichtarbeit dieses Auftrags. Gesonderte Aufträge behalten ihre eigenen Pflichten.

### Planungsfreigabe (Vorschlag vom 19. November 2026) {unnumbered=true}

*EN: Planning release (proposal)* — siehe [Planungsfreigabe](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-proposal-planning-release)

Im Vorschlag umfasst $F_{\mathrm{plan}}$ ausschließlich eigene gewöhnliche Inhaltsziele einer vollständig bestandenen Einheitenfassung, soweit ihr Fachreview den vollen Anspruch bestätigt. Für jedes Ziel gilt derselbe Maßstab wie bei einem direkten Einzelbeleg. Die Freigabe gilt bei späteren Voraussetzungen auch außerhalb der Einheit. Für Ziele einer anderen Einheit ist deren eigener Nachweis maßgeblich. Das gilt auch für ein Kind, dessen eigene Freigaben schon vor dem Elternabschluss wirken können. Die Freigabe erzeugt weder einen Mastery-Eintrag noch ein datiertes Abschlussereignis.

### Curriculum-Zeitachse und Stoffverteilungsplan {unnumbered=true}

*EN: Curriculum timeline and pacing plan* — siehe [Curriculum-Zeitachse, Pufferplanung und Soll-Ist-Lerntempo](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md)

Ein versioniertes Ausführungsplan-Overlay, das aufgelöste Curriculum-Cluster konkreten lokalen Zeiträumen und Unterrichtskapazitäten einer Klasse oder lernenden Person zuordnet. Es verwaltet Kalender, Puffer, Planblöcke und Revisionen, schreibt aber niemals Termine in kanonische Ziele, Programmeinheiten, Platzierungen oder Kompositionssichten.

### Planungseinheit (`Planning unit`) {unnumbered=true}

*EN: Planning unit* — siehe [Curriculum-Zeitachse, Pufferplanung und Soll-Ist-Lerntempo](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md)

Eine planlokale Einheit zur Verteilung des erwarteten Lernfortschritts auf die verfügbare Zeitkapazität (transparenter Grundwert: eine Einheit je einplanbarem atomarem Ziel). Sie ist weder eine Note noch das kanonische `weight`; Vorwissen vor Planbeginn zählt nicht als neu gelernte Planungseinheit.

### Planmeilenstein (`Plan milestone`) {unnumbered=true}

*EN: Plan milestone* — siehe [Curriculum-Zeitachse, Pufferplanung und Soll-Ist-Lerntempo](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md)

Eine datierte Zielzusage wie „ausgewählte Mathematik-Abituraufgaben bis 15. März abschließen“. Sie trennt fachliche Art von Terminhärte sowie eingeplanten Arbeitsumfang von erreichtem Mastery-Abschluss, steuert datierte Zielliste, Prognose und Umplanung, vergibt aber selbst keine Mastery.

### Kurs-Planlage (`Course plan status snapshot`) {unnumbered=true}

*EN: Course plan status snapshot* — siehe [Curriculum-Zeitachse, Pufferplanung und Soll-Ist-Lerntempo](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md)

Ein prüfsummengebundenes Stichtags-Lesemodell einer Planrevision mit textuellem Kursplan, geplantem Blockfortschritt, bestätigter Unterrichtsabdeckung und gesondert ausgewiesener Mastery-Verteilung samt Eingangsdatenqualität. Es erzeugt keine eigene Datenquelle neben Plan und Mastery.

### Lerngeschwindigkeit (`Learning velocity`) {unnumbered=true}

*EN: Learning velocity* — siehe [Learning Velocity](repo:docs/concept/didactic/learning-velocity.md)

Die beobachtete Rate abgeschlossener atomarer Lernziele pro Zeitraum. Das Cockpit-Diagramm zählt dokumentierte Abschlüsse je Kalenderwoche; ein gebundener Zeitplan vergleicht neu erreichte Planungseinheiten je effektiver Unterrichtswoche mit seiner Sollkurve. Beide Größen sind Verlaufsindikatoren, weder Noten noch Ranglisten.

### AutoPilot {unnumbered=true}

*EN: AutoPilot* — siehe [Frontier Goal Selection Strategies & Autopilot](repo:docs/concept/didactic/frontier-goal-selection-strategies-autopilot.md)

**AutoPilot** bestimmt, wer das nächste Ziel der Frontier wählt. Ist er eingeschaltet, wählt das Backend. Ist er ausgeschaltet, stellt der Coach die erreichbaren Ziele vor und die Person wählt im Chat. Folgt die Person einem Lernplan, gibt dieser die Reihenfolge der Vorschläge vor. In beiden Einstellungen kann die Person ein anderes angebotenes Ziel nennen.

### Auswahlpriorisierung (`Selection strategy`) {unnumbered=true}

*EN: Selection strategy* — siehe [Frontier Goal Selection Strategies & Autopilot](repo:docs/concept/didactic/frontier-goal-selection-strategies-autopilot.md)

Die Strategie ordnet die erreichbaren Ziele. `Random` sorgt für Abwechslung, `Sequential` folgt der Baumstruktur. Die vorgesehene Strategie „Einheit für Einheit“ würde begonnene und nach `after` anstehende Einheiten berücksichtigen. Ihre Umsetzung steht aus.

---

## Coach, Session und Identität {#sec:coach-session-identity}

### SkillPilot-ID {unnumbered=true}

*EN: SkillPilot ID* — siehe [Schnellstart](repo:docs/quickstart/story.de.md)

Der dauerhafte, pseudonyme Zugriffsschlüssel einer lernenden Person zu ihrem Lernprofil – ohne Registrierung mit Klarnamen oder E-Mail-Adresse. Die permanente SkillPilot-ID verbleibt strikt im Backend und erscheint niemals als Tool-Parameter, Tool-Ergebnis oder Chatinhalt.

### Lernsession (`Learning session`) {unnumbered=true}

*EN: Learning session* — siehe [OAuth-Appbindung und 24h-Lernsession](repo:docs/concept/runtime-workflows/openai-mcp-oauth-learner-session-architecture.md)

Ein opaker, zufällig erzeugter Schlüssel mit absoluter Gültigkeit von 24 Stunden, der genau den über **Lernen starten** bestätigten Lernkontext adressiert. Jeder Start erzeugt eine frische Session; der Adapter übergibt sie unverändert bei jedem lernendenbezogenen Werkzeugaufruf.

### OAuth-Appbindung (`OAuth app binding`) {unnumbered=true}

*EN: OAuth app binding* — siehe [OpenAI MCP Client Binding](repo:docs/security/openai-mcp-client-binding.md)

Die widerrufbare OAuth-Autorisierung, mit der sich die zugelassene Provider-Integration gegenüber dem Backend authentisiert. Sie weist die **Integration** aus, nicht die lernende Person: OAuth allein wählt kein Lernprofil aus und erzeugt keine Lernsession.

### SkillPilot Lerncoach {unnumbered=true}

*EN: SkillPilot Lerncoach* — siehe [Kommunikationsvertrag ChatClient/Backend](repo:docs/concept/runtime-workflows/provider-neutral-coach-boundary.md)

Der Coach führt das Lerngespräch und verwendet dafür den vom Backend gelieferten Stand. Nach der Einrichtung des persönlichen Curriculums können Lernende im Chat auch Untereinheiten beginnen, üben, Prüfungen antreten oder verlassen, pausieren, weiterlernen und einen Auftrag abschließen. Anschließend können sie auf Wunsch an weiteren verfügbaren Zielen arbeiten.

### Cockpit {unnumbered=true}

*EN: Cockpit* — siehe [Schnellstart](repo:docs/quickstart/story.de.md)

Die Weboberfläche zeigt Lernkarte, Fortschritt und Lernplan. Hier lassen sich auch Karten üben. Cockpit und Coach greifen auf denselben Lernstand zu. Nach der Einrichtung des persönlichen Curriculums ist die Nutzung des Cockpits zum Lernen freiwillig.

### Sichere Zustandsprojektion (`Safe state projection`) {unnumbered=true}

*EN: Safe state projection* — siehe [Kommunikationsvertrag ChatClient/Backend](repo:docs/concept/runtime-workflows/provider-neutral-coach-boundary.md)

Der Grundsatz, dass ausschließlich eine explizit freigegebene, datensparsame Sicht des Lernzustands die Providergrenze überschreitet. Interne Identitäten, Geheimnisse und private Dateipfade werden vor jeder Übermittlung an Modell, Chat oder Widget entfernt.

### Providerneutrale Grenze (`Provider-neutral boundary`) {unnumbered=true}

*EN: Provider-neutral boundary* — siehe [Kommunikationsvertrag ChatClient/Backend](repo:docs/concept/runtime-workflows/provider-neutral-coach-boundary.md)

Die strikte Trennung zwischen gemeinsamem fachlichem SkillPilot-Kern und providerspezifischen Adaptern. Domänenregeln, Prüfungsautorisierung und Zustandsprojektion liegen im gemeinsamen Kern, sodass ein neuer oder geänderter KI-Anbieter niemals die Fachlogik aufspaltet.
