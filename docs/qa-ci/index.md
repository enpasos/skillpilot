<div data-sp-content-lang="en" markdown>

# QA/CI Documentation

This page is the public entry point for SkillPilot curriculum-quality and validation documentation, reachable on GitHub Pages at `/skillpilot/qa-ci/`.

Use this page by role: start with the bilingual handbooks and durable contracts below, then jump to generated status artifacts or dated M7 rollout checkpoints as needed.

## Start Here (Quality & CI Compendia)

- [Quality Handbook (PDF)](skillpilot-curriculum-quality-handbook.en.pdf)
  Unified single-source compendium covering `M0`–`M7` maturity, the milestones M8 and M9 & human trials, QA scopes & `CQR-*` rules, `GVR-*`/`APV-*`/`CPV-*` validators, semantic atomicity review, and the Curriculum Champion program.
- [CI, Release Contracts & Review Lanes (PDF)](skillpilot-qa-lanes-and-release-contracts.en.pdf)
  Companion Volume IVb covering two-tier CI, the Quality Dashboard and Mapping Workbench, `full-standalone-v1` package readiness, release-model conformance, dual JSON/OWL release contracts, `HR-001`–`HR-006`, and review runbooks.
- [Graph Definition: All Rules and Milestones](graph-definition-rule-milestone-matrix.en.md)
  145 rule groups with 4-level enforcement status, target assignment, actual CI gates, scope boundaries, and open gaps.
- [Curriculum Quality: Maturity Levels, QA Scopes, and CQR Rules](curriculum-quality-maturity-and-routes.en.md)
  Detailed meaning of `M0` to `M7`, QA scopes, routes, terminal autonomy, and `CQR-*` rules.
- [M8 pilot inventory (German)](m8-pilot-inventory.md)
  Lists the units and assessments offered in Linear Algebra and the Hessian upper-secondary physics Grundkurs, with their didactic acceptance under the M8 criteria of 12 December 2026. Since 17 December this acceptance belongs to M9.
- [CI Overview](ci.md)
  Local and GitHub Actions validation entry points.
- [Automated OpenAI Dialog Regression (DE)](openai-dialog-regression.md)
  Repeatable API dialogs, isolated fixtures, cost limits, and separate host acceptance.
- [OpenAI Portal Cases on Production](openai-portal-cases-on-production.md)
  The review samples and the eight portal cases of the ChatGPT submission against the live origin, with a real model through the Codex CLI; what reaches production, cleanup, privacy and limits.
- [Claude Coach Test Through the Web Interface](claude-coach-web-e2e.md)
  A browser agent operates claude.ai, the test program decides the learner's messages and reads the verdict from the public backend; setup on Windows, what reaches production, report and limits.
- [Claude Plugin Pre-Check with a Real Model (Headless Host)](claude-plugin-e2e.md)
  Claude Opus 5.5 drives the plugin candidate in headless Claude Code against a local backend; scenarios, checks, limits, and why it is not the required test through the web interface.
- [Graph Validation Rules](graph-validation-rules.md)
  Single source of truth for algorithmic skill graph validation in CI.
- [Curriculum Package Readiness](curriculum-package-readiness.md)
  Fail-closed distinction between legacy export validation and the standalone JSON runtime profile.
- [Curriculum Release Model Conformance](curriculum-release-model-conformance.md)
  Real Mathematik compilation into the strict unpacked runtime model, including closure, migration, semantic kinds, digests, resources, QA, and remaining package gates.
- [Dual Curriculum Release Contracts](dual-curriculum-release-contracts.md)
  Field/RDF semantics, canonical content digest, equivalence evidence, and paired release-index gates.
- [Curriculum Quality Dashboard](curriculum-quality-dashboard.md)
  Persisted status layer used by the local Workbench dashboard.
- [Curriculum Mapping Workbench](curriculum-mapping-workbench.md)
  Two-pane audit surface from source snapshots to learner-facing SkillPilot trees.
- [Documentation Guidelines](../dev/documentation-guidelines.md)
  Rules for document roles, generated artifacts, runbooks, and dated pilot records.

## Review Lanes

These pages describe durable manual or semi-automated review processes. Their ledgers or configs are the source of truth; generated status pages are not.

- [Curriculum Package Human Review Gates](curriculum-package-human-review-gates.en.md)
  Central release checklist for visualization quality, redistribution rights, source-text verification, ontology semantics, and stable promotion.
- [Semantic Atomicity Review](semantic-atomicity-review.md)
  Review process for deciding whether technical content leaves are semantically atomic.
- [Requires Review Process](requires-review-process.md)
  Manual QA workflow for prerequisite quality on atomic goals.
- [Atomic Review Process](atomic-review-process.md)
  Older atomic-goal review workflow reference.
- [Relation Checks](relation-checks.md)
  Relation-check scope and CI enforcement profile.
- [Stage-plan foundation: independent role and label review (DE, 15 November 2026)](stage-plan-foundation-role-review-2026-11-15.md)
  Reproduced counterexamples and checked correction; no real Land-plan acceptance.
- [MEM SPARQL Consistency Audit](mem-sparql-consistency.md)
  Durable process reference for the non-blocking live MEM/FWU endpoint comparison.
- [MEM SPARQL Consistency Runbook](mem-sparql-consistency-runbook.md)
  Operational checklist for running the audit, reading the queue, and writing ledger decisions.
- [Goal Source Rationales Runbook](goal-source-rationales-runbook.md)
  Operational checklist for generating and reviewing human-readable source rationales.
- [English Editions of the Goal Images](goal-image-editions.md)
  What is recorded for the English file of a goal image, how a package of images is entered, and the special cases.
- [Goal Feedback: Production-to-Codex Intake](goal-feedback-codex-intake.md)
  Default-off production inbox, digest-bound local custody transfer, online deletion, and candidate-only critical triage.

## Curriculum Champion Process

- [Champion Guide](champion-guide.md)
- [Four-level Champion Model](four-level-champion-model.md)
- [Abi 2026 Math Deeplink MVP](abi26-mathe-deeplink-mvp.en.md)

</div>

<div data-sp-content-lang="de" markdown>

# Qualität & CI

Diese Seite ist der zentrale Einstiegspunkt für die Curriculum-Qualitäts- und Validierungsdokumentation von SkillPilot unter `/skillpilot/qa-ci/`.

Nutze diese Übersicht nach Rolle: Starte mit den zweisprachigen Handbüchern und dauerhaften Verträgen unten und springe bei Bedarf zu generierten Statusberichten oder datierten M7-Checkpoints.

## Einstieg (Qualitäts- & CI-Kompendien)

- [Qualitätshandbuch (PDF)](skillpilot-curriculum-quality-handbook.de.pdf)
  Einheitliches Single-Source-Kompendium zu `M0`–`M7`-Reifegraden, den Meilensteinen M8 und M9 & menschlicher Erprobung, QA-Scopes & `CQR-*`-Regeln, `GVR-*`/`APV-*`/`CPV-*`-Validatoren, semantischem Atomaritäts-Review und dem Curriculum-Champion-Programm.
- [CI, Release-Verträge & Review-Lanes (PDF)](skillpilot-qa-lanes-and-release-contracts.de.pdf)
  Begleitband IVb zu zweistufiger CI, Qualitäts-Dashboard und Mapping-Workbench, `full-standalone-v1`-Paketreife, Release-Modell-Konformität, dualen JSON/OWL-Release-Verträgen, `HR-001`–`HR-006` und Review-Runbooks.
- [Graph-Definition: alle Regeln und ihre Meilensteine](graph-definition-rule-milestone-matrix.md)
  145 Regelgruppen mit 4-Stufen-Ampel (`HART`/`TEIL`/`OFFEN`/`OPT/DOK`), Soll-Zuordnung, tatsächlichen Gates, Scopegrenzen und offenen Lücken.
- [Curriculum-Qualität: Reifegrade, QA-Scopes und CQR-Regeln](curriculum-quality-maturity-and-routes.md)
  Bedeutung von `M0` bis `M7`, QA-Scopes, Routen, Abschlussautonomie und `CQR-*`-Regeln im Detail.
- [Pilotinventar für M8](m8-pilot-inventory.md)
  Erfasst die angebotenen Einheiten und Prüfungen in Linearer Algebra und im hessischen Physik-Grundkurs der Oberstufe sowie ihre didaktische Abnahme nach den M8-Kriterien vom 12. Dezember 2026. Seit dem 17. Dezember gehört diese Abnahme zu M9.
- [CI-Überblick](ci.de.md)
  Lokale Validierungskommandos und GitHub-Actions-Einstiegspunkte.
- [Automatische OpenAI-Dialogregression](openai-dialog-regression.md)
  Wiederholbare API-Dialoge, isolierte Fixtures, Kostenlimits und getrennte Host-Abnahme.
- [OpenAI-Portalfälle auf der Produktion (EN)](openai-portal-cases-on-production.md)
  Die Beispiel-Lernenden der Review-Seite und die acht Portalfälle der ChatGPT-Einreichung gegen die laufende Produktion, mit echtem Modell über die Codex CLI; was auf der Produktion entsteht, Aufräumen, Datenschutz und Grenzen.
- [Claude-Coach: Test über die Weboberfläche (EN)](claude-coach-web-e2e.md)
  Ein Browser-Agent bedient claude.ai, das Testprogramm bestimmt die Nachrichten der lernenden Person und liest das Urteil aus dem öffentlichen Backend; Einrichtung unter Windows, was die Produktion erreicht, Bericht und Grenzen.
- [Claude-Plugin: Vorprüfung mit echtem Modell ohne Oberfläche (EN)](claude-plugin-e2e.md)
  Claude Opus 5.5 steuert den Plugin-Kandidaten in Claude Code ohne Oberfläche gegen ein lokales Backend; Szenarien, Prüfungen, Grenzen und warum das nicht der geforderte Test über die Weboberfläche ist.
- [Graph-Validierungsregeln](graph-validation-rules.de.md)
  Zentrale Spezifikation der algorithmischen Skill-Graph-Prüfung in CI.
- [Curriculum-Paketreife](curriculum-package-readiness.de.md)
  Fail-closed-Abgrenzung zwischen Legacy-Exportprüfung und dem eigenständigen JSON-Runtime-Profil.
- [Release-Modell-Konformität](curriculum-release-model-conformance.de.md)
  Reale Mathematik-Kompilierung in das strikte entpackte Laufzeitmodell einschließlich Abschluss, Migration, semantischer Knotenarten, Digests, Ressourcen, QS und Paket-Gates.
- [Duale Curriculum-Release-Verträge](dual-curriculum-release-contracts.de.md)
  Feld-/RDF-Semantik, kanonischer Inhalts-Digest, Äquivalenznachweis und gekoppelte Release-Index-Gates.
- [Curriculum-Qualitäts-Dashboard](curriculum-quality-dashboard.de.md)
  Persistierte Statusschicht für das lokale Workbench-Dashboard.
- [Curriculum-Mapping-Workbench](curriculum-mapping-workbench.de.md)
  Zweispaltige Prüf-Oberfläche von Quell-Snapshots zu lernendensichtbaren SkillPilot-Bäumen.
- [Dokumentationsrichtlinien](../dev/documentation-guidelines.de.md)
  Regeln für Dokumentrollen, generierte Artefakte, Runbooks und datierte Pilotberichte.

## Review-Pfade

Diese Seiten beschreiben dauerhafte manuelle oder teilautomatisierte Prüfprozesse. Maßgeblich sind jeweils ihre Ledger und Konfigurationsdateien – nicht generierte Statusseiten.

- [Menschliche Review-Gates für Curriculum-Pakete](curriculum-package-human-review-gates.md)
  Zentrale Release-Checkliste für Bildqualität, Weitergaberechte, Quelltextprüfung, Ontologiesemantik und Stable-Freigabe.
- [Semantisches Atomaritäts-Review](semantic-atomicity-review.de.md)
  Prüfprozess zur Entscheidung, ob technische Inhaltsblätter semantisch atomar sind.
- [Requires-Review-Prozess](requires-review-process.de.md)
  Manueller QS-Ablauf für Voraussetzungsqualität auf atomaren Lernzielen.
- [Atomaritäts-Review-Prozess (ältere Referenz)](atomic-review-process.de.md)
  Ältere Prozessreferenz für die Prüfung atomarer Lernziele.
- [Relationsprüfungen](relation-checks.de.md)
  Prüfumfang und CI-Durchsetzungsprofil für Relationen.
- [Stufenplangrundlage: unabhängige Rollen- und Namensprüfung (15. November 2026)](stage-plan-foundation-role-review-2026-11-15.md)
  Reproduzierte Gegenbeispiele und geprüfte Korrektur; keine Abnahme realer Landespläne.
- [MEM-SPARQL-Konsistenzaudit](mem-sparql-consistency.de.md)
  Dauerhafte Prozessreferenz für den nicht-blockierenden Live-Abgleich mit dem MEM/FWU-Endpunkt.
- [MEM-SPARQL-Konsistenz-Runbook](mem-sparql-consistency-runbook.de.md)
  Operative Checkliste für Audit-Lauf, Queue-Auswertung und Ledger-Entscheidungen.
- [Runbook für Quellenbegründungen](goal-source-rationales-runbook.de.md)
  Operative Checkliste zum Erzeugen und Prüfen menschenlesbarer Quellenbegründungen.
- [Lernziel-Feedback: Übergabe aus Produktion an Codex (EN)](goal-feedback-codex-intake.md)
  Standardmäßig deaktivierte Produktions-Inbox, digestgebundene lokale Übernahme, Online-Löschung und Kandidaten-Triage.

## Curriculum-Champion-Programm

- [Champion-Leitfaden](champion-guide.de.md)
- [Vier-Stufen-Champion-Modell](four-level-champion-model.de.md)
- [Abi 2026 Mathe Deeplink MVP](abi26-mathe-deeplink-mvp.md)

</div>

<div data-sp-content-lang="en" markdown>

## Generated Status

These files are generated snapshots or queues. Do not edit them as source of truth; regenerate them with the command documented in the matching process, runbook, or registry.

- [Generated QA Status Artifact Registry](status/README.md)
- [Current Curriculum Quality Status](status/curriculum-quality-status.md)

</div>

<div data-sp-content-lang="de" markdown>

## Generierte Statusberichte

Diese Dateien sind generierte Snapshots oder Arbeitswarteschlangen. Sie werden nicht manuell editiert, sondern über das im jeweiligen Prozess, Runbook oder Register dokumentierte Kommando neu erzeugt.

- [Verzeichnis generierter QS-Statusberichte](status/README.de.md)
- [Aktueller Curriculum-Qualitätsstatus](status/curriculum-quality-status.de.md)

</div>

- [Curriculum Source Coverage Audit](status/curriculum-source-coverage-audit.md)
- [Mathematik Source Verification](status/source-verification-de-gymnasium-mathematik-v1.md)
- [MEM SPARQL Consistency Audit Status](status/mem-sparql-consistency-audit.md)
- [MEM SPARQL Consistency Review Issues](status/mem-sparql-consistency-review-issues.md)
- [MEM SPARQL Consistency Review Issues JSON](status/mem-sparql-consistency-review-issues.json)
- [Goal Source Rationales PoC](status/goal-source-rationales-poc.md)
- [Goal Source Rationales MEM/FWU Examples](status/goal-source-rationales-mem-examples.md)
- [Goal Source Rationales MEM/FWU Plain Examples](status/goal-source-rationales-mem-examples-plain.md)
- [Goal Source Rationale Coverage](status/goal-source-rationale-coverage.md)
- [Goal Source Rationales Mathematik All-Relevant JSON](status/goal-source-rationales-math-all-relevant.json)
- [Goal Source Rationale Gap Issues](status/goal-source-rationale-gap-issues.md)
- [Goal Source Rationale Mapping Batch 01](status/goal-source-rationale-mapping-batch-01.md)
- [Memory-Card Review Rollout](status/memory-card-review-rollout.md)
- [M0 Remediation Plan](status/m0-remediation-plan.md)
- [Gymnasium Duration Model Readiness](status/gymnasium-duration-model-readiness.md)

<div data-sp-content-lang="en" markdown>

## Memory-Card Review Status

Generated audit views for configured `CQR-302` reviews.

</div>

<div data-sp-content-lang="de" markdown>

## Memory-Card-Review-Status

Generierte Prüfübersichten für konfigurierte `CQR-302`-Reviews.

</div>

- [Biologie Memory-Card Review](status/memory-card-review-canonical-biology-full.md)
- [Chemie Memory-Card Review](status/memory-card-review-canonical-chemistry-full.md)
- [Deutsch Memory-Card Review](status/memory-card-review-canonical-german-full.md)
- [Geschichte Memory-Card Review](status/memory-card-review-canonical-history-full.md)
- [Informatik Memory-Card Review](status/memory-card-review-canonical-informatics-full.md)
- [Latein Memory-Card Review](status/memory-card-review-canonical-latin-full.md)
- [Mathematik Memory-Card Review](status/memory-card-review-canonical-math-full.md)
- [Physik Memory-Card Review](status/memory-card-review-canonical-physics-full.md)
- [Politik und Wirtschaft Memory-Card Review](status/memory-card-review-canonical-politics-economics-full.md)
- [Wirtschaftswissenschaften Memory-Card Review](status/memory-card-review-canonical-economics-full.md)

<div data-sp-content-lang="en" markdown>

## Archive

Dated checkpoints, pilots and one-off reviews are listed in the [archive](../archive/index.md). They describe the state on their date.

</div>

<div data-sp-content-lang="de" markdown>

## Archiv

Datierte Zwischenstände, Piloten und einmalige Prüfungen stehen im [Archiv](../archive/index.md). Sie beschreiben den Stand ihres Datums.

</div>
