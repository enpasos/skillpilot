<div data-sp-content-lang="en" markdown>

# Skill graph

**What will learners be able to explain, decide or do independently?** This question connects the learning promise to a suitable task. We can then identify the goals and prior knowledge needed along the way.

In a [vertical throw](learning-unit-design-and-examples.md#sec-sga-ud-foundation) the ball’s velocity is zero at the highest point. Physics explains why the velocity is still changing there. Mathematics asks when a horizontal tangent indicates a local maximum. The [design sheet](learning-unit-design-and-examples.md#sec-sga-ud-sheet) applies this approach to other topics.

## Four questions about the same learning path

| Question | Where to find the answer |
| --- | --- |
| Which step calls for which prior knowledge? | In the [graph](graph-definition.md), `requires` edges connect a goal to its prerequisites. The [knowledge context](knowledge-context.md) shows what an explanation or task may assume. |
| What belongs together and what comes first? | [Learning units](learning-units.md) organise steps around a learning promise. [`after` and rules E1–E4](learning-unit-progression.md) order siblings. This order imposes no access restrictions. |
| Where will I encounter the goal in my course? | [Views and placements](view-projection-and-goal-placement.md) show how the same goal can be a regular target in one course and necessary preparation in another. Its identity stays the same. |
| What can I learn now? | [Personal Curriculum, focus and progress](context-and-views.en.md) determine the eligible goals. The proposed [Unit by Unit](learning-unit-progression.md#sec-unit-by-unit) mode would help order suggestions. |

## What counts towards completion?

A goal’s [outcome contract](node-types.md) and [recognition rules R1–R5](assessment-gated-completion.md) govern individual achievement. Reviewed evidence can count towards a goal before the entire unit is complete. The [clarification of 4 and 11 November](completion-semantics-clarification-2026-11-04.md) explains this effect.

In the [Hessian physics E.1 pilot](assessment-gated-completion.md#sec-unit-assessment-example), disabled by default, passing all four parts A–D of the selected version completes the unit assignment. For subsequent planning a properly bound pass on D alone can establish accelerated motion. This supplies no blanket evidence for the other goals. The [general proposal of 19 November](unit-assessment-discussion-2026-11-19.de.md) remains open.

## Further reading and reference

**Volume I · [Graph Definition (PDF)](skillpilot-graph-definition.en.pdf)**

- [Time planning and budgets](planning-and-budget.en.md) explain how to schedule feasible learning steps.
- [Rules and verification status](../../qa-ci/graph-definition-rule-milestone-matrix.en.md) and the [appendices and implementation limits](compendium-appendix.en.md) identify the checks supporting each claim.

**Volume Ia · [Skill Graph Architecture (PDF)](skillpilot-skill-graph-architecture.en.pdf)**

- **Design and presentation.** [Goal system](general-goal-system-and-migration.md), [learning units with examples](learning-unit-design-and-examples.md), [goal illustrations](atomic-goal-visualizations.md), [symbols for type and state](goal-marks.md).
- **Sources and materials.** [Sources and resource links](source-and-resource-links.md), [readable source rationales](human-readable-source-rationales.md), [optional content](content-integration.en.md).
- **Working with curricula.** [Goal books and evidence review](learning-goal-book-and-evidence-review-pipeline.md), [time planning for teachers](teacher-goal-book-time-planning.en.md), [canonical Gymnasium subjects](canonical-gymnasium-rollout.md).
- **Exchange.** [MEM/FWU](mem-fwu-roundtrip-plan.md) and [dual curriculum packages](dual-curriculum-package-releases.en.md).

The [glossary](../glossary.md) defines these terms. The [concept index](../index.md) leads on to didactics and coach chat.

## Design history and implementation

For the next implementation steps, see the [mathematics and physics dossier (German)](../../dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md). [Phase 0](../../dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md#phase-0) tests the proposed units against actual tasks and course views.

The earlier designs for [unit boundaries and order](learning-unit-wiring-concept-2026-11-14.md) and [motivation and entry](learning-unit-motivation-concept-2026-11-17.md) trace the development of the rules. The [stage plan handover](../../dev/stage-plan-units-handover-2026-11-15.md) and [mathematics and physics work plan](../../dev/mathematics-physics-learning-units-plan.md) record implementation work at the time.

## Building the web and PDF editions

The two volumes are maintained in `docs/concept/skill-graph/source/` and `docs/concept/skill-graph/architecture-source/`.

```bash
python3 scripts/build_compendia.py --compendium skill-graph --all
python3 scripts/build_compendia.py --compendium skill-graph-architecture --web-and-tex --pdfs
python3 docs/concept/skill-graph/latex/check-assessment-model.py
```

The [compiler](https://github.com/enpasos/skillpilot/blob/main/docs/concept/skill-graph/build_spec.py) builds web pages and PDFs from the German and English sources. The [earlier build entry point](latex/build-document.py) remains available. Use `--texmf` to supply a locally unpacked TeX package tree.

The [reference check](latex/check-assessment-model.py) uses the historical E.1 structure of 20 November. It tests completion calculations on model cases. Consult the current course view for the actual placement of tasks.

</div>

<div data-sp-content-lang="de" markdown>

# Skill-Graph

**Was können Lernende am Ende selbstständig erklären, entscheiden oder tun?** Diese Frage führt vom Lernversprechen zu einer passenden Aufgabe. Erst dann lässt sich beurteilen, welche Ziele und welches Vorwissen der Lernweg braucht.

Beim [senkrechten Wurf](learning-unit-design-and-examples.de.md#sec-sga-ud-foundation) ist die Geschwindigkeit am höchsten Punkt null. Die Physik erklärt, warum sich die Geschwindigkeit auch dort ändert. Die Mathematik untersucht, wann eine waagerechte Tangente einen Hochpunkt anzeigt. Das [Entwurfsblatt](learning-unit-design-and-examples.de.md#sec-sga-ud-sheet) überträgt das Vorgehen auf andere Themen.

## Vier Fragen zum selben Lernweg

| Frage | Wo die Antwort steht |
| --- | --- |
| Welcher Schritt braucht welches Vorwissen? | Im [Graphen](graph-definition.de.md) verbinden `requires`-Kanten ein Lernziel mit seinen Voraussetzungen. Der [Wissenskontext](knowledge-context.de.md) zeigt, worauf eine Erklärung oder Aufgabe aufbauen darf. |
| Was gehört zusammen und was kommt zuerst? | [Lerneinheiten](learning-units.de.md) bündeln Schritte um ein Lernversprechen. [`after` und die Regeln E1–E4](learning-unit-progression.de.md) ordnen Geschwister. Diese Reihenfolge erzeugt keine Zugangssperre. |
| Wo begegnet mir das Ziel im Kurs? | [Sichten und Lernplätze](view-projection-and-goal-placement.de.md) zeigen, wie ein Ziel je nach Kurs zum regulären Umfang oder zur nötigen Vorbereitung gehört. Die Zielidentität bleibt gleich. |
| Was kann ich jetzt lernen? | [Personal Curriculum, Fokus und Lernstand](context-and-views.de.md) bestimmen die erreichbaren Ziele. Die vorgeschlagene Lernweise [Einheit für Einheit](learning-unit-progression.de.md#sec-unit-by-unit) soll bei der Auswahl helfen. |

## Was zählt beim Abschluss?

Für ein einzelnes Ziel gelten der [Ergebnisvertrag des Zieltyps](node-types.de.md) und die [Anerkennungsregeln R1–R5](assessment-gated-completion.de.md). Eine fachlich gedeckte Leistung kann schon vor dem Abschluss der gesamten Einheit zählen. Die [Klärung vom 4. und 11. November](completion-semantics-clarification-2026-11-04.md) erläutert diese Wirkung.

Im standardmäßig ausgeschalteten [Pilotprojekt zu Physik E.1 in Hessen](assessment-gated-completion.de.md#sec-unit-assessment-example) beenden die vier bestandenen Teile A–D der gewählten Fassung den Einheitenauftrag. Für die weitere Planung kann der passend gebundene Teil D bereits allein die beschleunigte Bewegung belegen. Daraus folgt kein pauschaler Nachweis aller Einzelziele. Der [allgemeine Vorschlag vom 19. November](unit-assessment-discussion-2026-11-19.de.md) ist weiterhin offen.

## Vertiefen und nachschlagen

**Band I · [Graph-Definition (PDF)](skillpilot-graph-definition.pdf)**

- [Zeitplanung und Budget](planning-and-budget.de.md) beschreiben, wie sich fachlich mögliche Schritte auf Termine verteilen lassen.
- [Regeln und Prüfstand](../../qa-ci/graph-definition-rule-milestone-matrix.md) sowie [Anhänge und Umsetzungsgrenzen](compendium-appendix.de.md) zeigen, welche Aussagen durch welche Prüfungen abgesichert sind.

**Band Ia · [Architektur des Skill-Graphen (PDF)](skillpilot-skill-graph-architecture.de.pdf)**

- **Entwurf und Darstellung.** [Zielsystem](general-goal-system-and-migration.de.md), [Lerneinheiten mit Beispielen](learning-unit-design-and-examples.de.md), [Lernzielbilder](atomic-goal-visualizations.de.md), [Zeichen für Typ und Zustand](goal-marks.md).
- **Quellen und Material.** [Quellen und Verweise](source-and-resource-links.de.md), [lesbare Quellenbegründungen](human-readable-source-rationales.de.md), [optionale Inhalte](content-integration.md).
- **Arbeit mit dem Curriculum.** [Lernzielbuch und Belegprüfung](learning-goal-book-and-evidence-review-pipeline.de.md), [Zeitplanung für Lehrkräfte](teacher-goal-book-time-planning.md), [kanonische Gymnasialfächer](canonical-gymnasium-rollout.de.md).
- **Austausch.** [MEM/FWU](mem-fwu-roundtrip-plan.de.md) und [duale Curriculumpakete](dual-curriculum-package-releases.md).

Im [Glossar](../glossary.de.md) stehen die Begriffe. Die [Konzeptübersicht](../index.md) führt weiter zur Didaktik und zum Coach-Chat.

## Entstehung und Umsetzung

Für die nächsten Umsetzungsschritte führt das [Dossier zu Mathematik und Physik](../../dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md) von den Lernversprechen zu konkreten Zielen. In [Phase 0](../../dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md#phase-0) prüfen wir den vorgeschlagenen Zuschnitt an Aufgaben und Kurssichten.

Die früheren Entwürfe zu [Einheitsgrenzen und Reihenfolge](learning-unit-wiring-concept-2026-11-14.md) sowie [Motivation und Einstieg](learning-unit-motivation-concept-2026-11-17.md) dokumentieren, wie die Regeln entstanden sind. Die [Übergabe zu Stufenplänen](../../dev/stage-plan-units-handover-2026-11-15.md) und der [Arbeitsplan für Mathematik und Physik](../../dev/mathematics-physics-learning-units-plan.md) halten die damalige Umsetzung fest.

## Web und PDF erstellen

Die Quellen der beiden Bände liegen unter `docs/concept/skill-graph/source/` und `docs/concept/skill-graph/architecture-source/`.

```bash
python3 scripts/build_compendia.py --compendium skill-graph --all
python3 scripts/build_compendia.py --compendium skill-graph-architecture --web-and-tex --pdfs
python3 docs/concept/skill-graph/latex/check-assessment-model.py
```

Der [Compiler](https://github.com/enpasos/skillpilot/blob/main/docs/concept/skill-graph/build_spec.py) erzeugt aus den deutschen und englischen Quellen die Webseiten und PDFs. Der [ältere Build-Aufruf](latex/build-document.py) bleibt verfügbar. Mit `--texmf` lässt sich ein lokal entpackter TeX-Paketbaum verwenden.

Die [Referenzprüfung](latex/check-assessment-model.py) verwendet für E.1 den historischen Zuschnitt vom 20. November. Sie prüft die Abschlussrechnung an Modellfällen. Für die heutige Verteilung der Aufgaben ist die jeweilige Kurssicht maßgeblich.

</div>
