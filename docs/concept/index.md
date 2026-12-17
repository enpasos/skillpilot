<div data-sp-content-lang="en" markdown>

# SkillPilot concepts

A ball is thrown straight up and returns to its starting height after four seconds. Its average velocity was zero. At what instant was it actually at rest? This [example from mathematics and physics](skill-graph/learning-unit-design-and-examples.md#sec-sga-ud-foundation) follows a question from the first observation to a prediction the learner can test independently.

| I want to … | Start here |
| --- | --- |
| Learn in coach chat | [Learning workflow](runtime-workflows/learning-workflow.md) and [personalisation](levels-of-personalization.md) |
| Design a unit | [Worked examples](skill-graph/learning-unit-design-and-examples.md) and [short design sheet](skill-graph/learning-unit-design-and-examples.md#sec-sga-ud-sheet) |
| Understand why a goal is available | [Skill graph](skill-graph/index.md), [scope and focus](skill-graph/context-and-views.en.md) and [AutoPilot](didactic/frontier-goal-selection-strategies-autopilot.md) |
| Interpret a result | [Recognition](skill-graph/assessment-gated-completion.md) and [learning plan status](didactic/unified-learning-plan-status.en.md) |
| Look up a term | [Glossary](glossary.md) · [PDF](skillpilot-glossary.en.pdf) |

## What changes for the learner?

Once the Personal Curriculum is set up, the entire learning journey must be possible in coach chat. The opening shows what the unit is about. All the topics belong to the unit. What interests the learner most can start the conversation. AutoPilot determines who chooses the next eligible goal. With AutoPilot off, the learner chooses. With it on, the backend chooses from the same set.

- **Learning together.** [Explaining in your own words](didactic/feynman-rules.md), [choosing the next goal](didactic/frontier-goal-selection-strategies-autopilot.md) and [starting an available assessment directly](skill-graph/context-and-views.en.md#sec-exams).
- **Reading progress.** [Learning activity](didactic/learning-velocity.md) describes work over time. [Plan status](didactic/unified-learning-plan-status.en.md) compares completed goals with the schedule. The [symbols on the learning map](skill-graph/goal-marks.md) show type and state.
- **Planning.** [Teacher planning in the goal book](skill-graph/teacher-goal-book-time-planning.en.md), [calendar and buffers](didactic/curriculum-time-axis-and-pacing.en.md), [exam preparation](runtime-workflows/exam-preparation-planning.en.md), [course plan updates](runtime-workflows/course-plan-update-continuity.en.md) and [teacher view for existing learners](runtime-workflows/existing-learner-teacher-view.md).
- **Complete volume.** [Didactics and planning (PDF)](didactic/skillpilot-didactics-and-planning.en.pdf).

## How does a subject become a learning path?

A learning promise describes what learners will be able to do independently. The graph records what they need for it. Units organise the steps. A curriculum view places the goals in a course. The learner’s current focus and achievements help determine which step is available now.

- **Foundations.** [Graph and prerequisites](skill-graph/graph-definition.md), [learning units](skill-graph/learning-units.md), [order among units](skill-graph/learning-unit-progression.md#sec-unit-progression) and [time budgets](skill-graph/planning-and-budget.en.md). Find the rules and implementation limits in the [appendix](skill-graph/compendium-appendix.en.md) and the [Graph Definition (PDF)](skill-graph/skillpilot-graph-definition.en.pdf).
- **Curriculum design.** [Goal system](skill-graph/general-goal-system-and-migration.md), [goal types](skill-graph/node-types.md), [views and learning placements](skill-graph/view-projection-and-goal-placement.md) and [prior knowledge available at a goal](skill-graph/knowledge-context.md).
- **Sources and materials.** [Sources and resource links](skill-graph/source-and-resource-links.md), [source rationales](skill-graph/human-readable-source-rationales.md), [optional content packages](skill-graph/content-integration.en.md), [goal illustrations](skill-graph/atomic-goal-visualizations.md) and [idea comics with printable sheets](idea-comics.md).
- **Publication and exchange.** [Goal books and evidence review](skill-graph/learning-goal-book-and-evidence-review-pipeline.md), [canonical Gymnasium curricula](skill-graph/canonical-gymnasium-rollout.md), [MEM/FWU exchange](skill-graph/mem-fwu-roundtrip-plan.md), [dual curriculum packages](skill-graph/dual-curriculum-package-releases.en.md) and [Skill Graph Architecture (PDF)](skill-graph/skillpilot-skill-graph-architecture.en.pdf).

## What does a result establish?

A learner may pass a goal directly or receive [recognition under R1–R5](skill-graph/completion-semantics-clarification-2026-11-04.md). If work is no longer needed in a particular scope, that fact alone supplies no individual evidence. In the [Hessian physics E.1 pilot](skill-graph/assessment-gated-completion.md#sec-unit-assessment-example), disabled by default, passing all four parts A–D of the selected version completes the explicitly chosen unit assignment. The [general proposal for unit assessment](skill-graph/unit-assessment-discussion-2026-11-19.de.md) remains open.

[Curriculum quality and human trials](curriculum-quality-and-human-trial.en.md) distinguishes machine quality checks through M7, the milestones M8 for the map of a course and M9 for the learning in its blocks, and trials with learners. Demonstrating learning effectiveness requires separate evidence.

## How do the coach and backend work together?

- **Responsibilities.** [Provider-neutral coach contract](runtime-workflows/provider-neutral-coach-boundary.en.md), [SkillPilot coach architecture](runtime-workflows/skillpilot-owned-coach-architecture.en.md) and [portable runtime strategy](portable-agent-runtime-architecture.en.md).
- **State and transfer.** [Card practice synchronisation](runtime-workflows/client-state-sync.md) and [signed import and export](runtime-workflows/import-export-workflow.md).
- **OpenAI integration.** [Behaviour in chat](runtime-workflows/openai-mcp-coach-behavioral-integration.en.md), [client binding](../security/openai-mcp-client-binding.en.md), [OAuth and learning sessions](runtime-workflows/openai-mcp-oauth-learner-session-architecture.en.md) and [plugin lifecycle](runtime-workflows/openai-plugin-versioning-and-lifecycle.en.md).
- **Complete volume.** [Coach and runtime architecture (PDF)](runtime-workflows/skillpilot-coach-and-runtime-architecture.en.pdf).

## Design history and earlier approaches

- [Unit structure](skill-graph/learning-unit-wiring-concept-2026-11-14.md), [motivation and entry](skill-graph/learning-unit-motivation-concept-2026-11-17.md) and the older terms [curriculum levels](skill-graph/curriculum-levels.md) and [level gates](skill-graph/curriculum-level-gates.md).
- [Hessian E.1 materials](skill-graph/examples/hessen-physik-e1/entwuerfe-kindeinheit/README.md), [vertical throw](skill-graph/examples/hessen-physik-e1/entwuerfe-kindeinheit/c-senkrechter-wurf.md), [acceleration protocol](skill-graph/examples/hessen-physik-e1/entwuerfe-kindeinheit/d-beschleunigungsprotokoll.md), [independent review](skill-graph/examples/hessen-physik-e1/entwuerfe-kindeinheit/unabhaengiges-fachreview.md) and [measurement goals](skill-graph/examples/hessen-physik-e1/fachabgleich-messziele-2026-11-20.de.md).
- [Claude beta conversation](didactic/claude-beta-erklaeren-2026-11-19.de.md), [earlier daily progress calculation](runtime-workflows/daily-learning-progress.en.md) and the former Custom GPT flows with [visible sessions](runtime-workflows/chatgpt-visible-session-flow.en.md) or [start codes](runtime-workflows/chatgpt-startcode-session-flow.en.md).

## Maintenance

Keep implementation plans in `docs/dev/` and operational checks in `docs/qa-ci/`. Link each new concept here. Run `cd app && npm run check:docs-indexes` to check coverage.

</div>

<div data-sp-content-lang="de" markdown>

# SkillPilot-Konzepte

Ein Ball fliegt senkrecht nach oben und kehrt nach vier Sekunden auf seine Abwurfhöhe zurück. Seine mittlere Geschwindigkeit war null. In welchem Augenblick stand er tatsächlich still? Das [Beispiel aus Mathematik und Physik](skill-graph/learning-unit-design-and-examples.de.md#sec-sga-ud-foundation) führt von der ersten Beobachtung bis zu einer Vorhersage, die Lernende selbstständig überprüfen können.

| Ich möchte … | Hier geht es los |
| --- | --- |
| Im Coach-Chat lernen | [Lernablauf](runtime-workflows/learning-workflow.de.md) und [Personalisierung](levels-of-personalization.de.md) |
| Eine Lerneinheit entwerfen | [Beispiele](skill-graph/learning-unit-design-and-examples.de.md) und [kurzes Entwurfsblatt](skill-graph/learning-unit-design-and-examples.de.md#sec-sga-ud-sheet) |
| Verstehen, warum ein Ziel angeboten wird | [Skill-Graph](skill-graph/index.md), [Umfang und Fokus](skill-graph/context-and-views.de.md) und [AutoPilot](didactic/frontier-goal-selection-strategies-autopilot.de.md) |
| Ein Ergebnis einordnen | [Anerkennung](skill-graph/assessment-gated-completion.de.md) und [Lernplanstatus](didactic/unified-learning-plan-status.md) |
| Einen Begriff nachschlagen | [Glossar](glossary.de.md) · [PDF](skillpilot-glossary.de.pdf) |

## Wie erleben Lernende den Lernweg?

Sobald das Personal Curriculum eingerichtet ist, muss der gesamte Lernweg im Coach-Chat möglich sein. Der Einstieg zeigt, worum es in der Einheit geht. Alle vorgestellten Themenbereiche gehören dazu. Was die Person besonders interessiert, kann das Gespräch eröffnen. AutoPilot bestimmt, wer das nächste erreichbare Ziel auswählt. Ist er aus, wählt die lernende Person. Ist er an, wählt das Backend aus derselben Menge.

- **Im Gespräch lernen.** [In eigenen Worten erklären](didactic/feynman-rules.de.md), [das nächste Ziel wählen](didactic/frontier-goal-selection-strategies-autopilot.de.md) und [eine verfügbare Prüfung direkt beginnen](skill-graph/context-and-views.de.md#sec-exams).
- **Fortschritt verstehen.** Die [Lernaktivität](didactic/learning-velocity.de.md) beschreibt die Arbeit über die Zeit. Der [Planstand](didactic/unified-learning-plan-status.md) vergleicht erreichte Ziele mit dem Zeitplan. Die [Zeichen auf der Lernkarte](skill-graph/goal-marks.md) zeigen Typ und Zustand.
- **Zeit einteilen.** [Lehrkraftplanung im Lernzielbuch](skill-graph/teacher-goal-book-time-planning.md), [Kalender und Puffer](didactic/curriculum-time-axis-and-pacing.md), [Prüfungsvorbereitung](runtime-workflows/exam-preparation-planning.md), [Änderungen am Kursplan](runtime-workflows/course-plan-update-continuity.md) und [Wechsel in die Lehrkraftsicht](runtime-workflows/existing-learner-teacher-view.de.md).
- **Gesamtausgabe.** [Didaktik und Planung (PDF)](didactic/skillpilot-didactics-and-planning.de.pdf).

## Wie entsteht aus einem Fach ein Lernweg?

Das Lernversprechen beschreibt, was Lernende selbstständig können sollen. Der Graph hält fest, was sie dafür brauchen. Einheiten gliedern die Schritte. Eine Lehrplansicht ordnet die Ziele in einen Kurs ein. Der aktuelle Fokus und die bisherigen Erfolge bestimmen mit, welcher Schritt jetzt möglich ist.

- **Grundlagen.** [Graph und Voraussetzungen](skill-graph/graph-definition.de.md), [Lerneinheiten](skill-graph/learning-units.de.md), [Reihenfolge der Einheiten](skill-graph/learning-unit-progression.de.md#sec-unit-progression) und [Zeitbudgets](skill-graph/planning-and-budget.de.md). Regeln und Umsetzungsgrenzen stehen im [Anhang](skill-graph/compendium-appendix.de.md) und in der [Graph-Definition (PDF)](skill-graph/skillpilot-graph-definition.pdf).
- **Curriculum entwerfen.** [Zielsystem](skill-graph/general-goal-system-and-migration.de.md), [Zieltypen](skill-graph/node-types.de.md), [Sichten und Lernplätze](skill-graph/view-projection-and-goal-placement.de.md) und [verfügbares Vorwissen am einzelnen Ziel](skill-graph/knowledge-context.de.md).
- **Quellen und Material.** [Quellen und Verweise](skill-graph/source-and-resource-links.de.md), [Quellenbegründungen](skill-graph/human-readable-source-rationales.de.md), [optionale Inhaltspakete](skill-graph/content-integration.md), [Lernzielbilder](skill-graph/atomic-goal-visualizations.de.md) und [Ideen-Comics mit Blättern zum Ausdrucken](idea-comics.md) (englisch).
- **Veröffentlichung und Austausch.** [Lernzielbücher und Belegprüfung](skill-graph/learning-goal-book-and-evidence-review-pipeline.de.md), [kanonische Gymnasialcurricula](skill-graph/canonical-gymnasium-rollout.de.md), [MEM/FWU-Austausch](skill-graph/mem-fwu-roundtrip-plan.de.md), [duale Curriculumpakete](skill-graph/dual-curriculum-package-releases.md) und [Architektur des Skill-Graphen (PDF)](skill-graph/skillpilot-skill-graph-architecture.de.pdf).

## Was belegt ein Ergebnis?

Eine Person kann ein Ziel selbst bestehen oder unter den [Regeln R1–R5 eine Anerkennung erhalten](skill-graph/completion-semantics-clarification-2026-11-04.md). Entfällt eine Arbeit im persönlichen Umfang, entsteht daraus allein kein Einzelbeleg. Im standardmäßig ausgeschalteten [Pilotprojekt zu Physik E.1 in Hessen](skill-graph/assessment-gated-completion.de.md#sec-unit-assessment-example) endet der ausdrücklich gewählte Einheitenauftrag, sobald alle vier Teile A–D der passenden Fassung bestanden sind. Der [allgemeine Vorschlag zum Einheitenabschluss](skill-graph/unit-assessment-discussion-2026-11-19.de.md) bleibt offen.

Das Konzept zu [Curriculumqualität und Erprobung](curriculum-quality-and-human-trial.md) unterscheidet die maschinelle Qualitätssicherung bis M7, die Meilensteine M8 für die Karte eines Kurses und M9 für das Lernen in seinen Bausteinen sowie die Erprobung mit Lernenden. Für einen Wirksamkeitsnachweis braucht es eigene Belege.

## Wie arbeiten Coach und Backend zusammen?

- **Zuständigkeiten.** [Anbieterübergreifende Regeln für den Coach](runtime-workflows/provider-neutral-coach-boundary.md), [Coach-Architektur von SkillPilot](runtime-workflows/skillpilot-owned-coach-architecture.md) und [Strategie für austauschbare Laufzeitumgebungen](portable-agent-runtime-architecture.md).
- **Daten und Übertragung.** [Kartentraining synchronisieren](runtime-workflows/client-state-sync.de.md) und [signierter Import und Export](runtime-workflows/import-export-workflow.de.md).
- **OpenAI-Anbindung.** [Verhalten im Chat](runtime-workflows/openai-mcp-coach-behavioral-integration.md), [Clientbindung](../security/openai-mcp-client-binding.md), [OAuth und Lernsitzung](runtime-workflows/openai-mcp-oauth-learner-session-architecture.md) und [Lebenszyklus des Plugins](runtime-workflows/openai-plugin-versioning-and-lifecycle.md).
- **Gesamtausgabe.** [Coach und Laufzeitarchitektur (PDF)](runtime-workflows/skillpilot-coach-and-runtime-architecture.de.pdf).

## Entstehung und frühere Ansätze

- [Einheitenstruktur](skill-graph/learning-unit-wiring-concept-2026-11-14.md), [Motivation und Einstieg](skill-graph/learning-unit-motivation-concept-2026-11-17.md) sowie die früheren Begriffe [Curriculum Levels](skill-graph/curriculum-levels.md) und [Level Gates](skill-graph/curriculum-level-gates.md).
- [Arbeitsmaterial zu E.1 in Hessen](skill-graph/examples/hessen-physik-e1/entwuerfe-kindeinheit/README.md), [senkrechter Wurf](skill-graph/examples/hessen-physik-e1/entwuerfe-kindeinheit/c-senkrechter-wurf.md), [Beschleunigungsprotokoll](skill-graph/examples/hessen-physik-e1/entwuerfe-kindeinheit/d-beschleunigungsprotokoll.md), [unabhängiges Fachreview](skill-graph/examples/hessen-physik-e1/entwuerfe-kindeinheit/unabhaengiges-fachreview.md) und [Abgleich der Messziele](skill-graph/examples/hessen-physik-e1/fachabgleich-messziele-2026-11-20.de.md).
- [Gesprächsbeispiel der Claude-Beta](didactic/claude-beta-erklaeren-2026-11-19.de.md), [frühere Tagesbilanz](runtime-workflows/daily-learning-progress.md) und die früheren Custom-GPT-Abläufe mit [sichtbarer Sitzung](runtime-workflows/chatgpt-visible-session-flow.md) oder [Startcode](runtime-workflows/chatgpt-startcode-session-flow.md).

## Pflegehinweise

Umsetzungspläne gehören nach `docs/dev/`, operative Prüfungen nach `docs/qa-ci/`. Jedes neue Konzept erhält hier einen Verweis. Die Vollständigkeit prüft `cd app && npm run check:docs-indexes`.

</div>
