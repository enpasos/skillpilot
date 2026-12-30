<div data-sp-content-lang="en" markdown>

# Developer Documentation Index

Durable curriculum semantics belong in `docs/concept/`, QA contracts in `docs/qa-ci/`, and implementation evidence here.

## Developer, Schema & Editor Compendium

- [Developer, Schema & Editor Guide (PDF)](skillpilot-developer-and-editor-guide.en.pdf)
- [Documentation Guidelines (§1)](documentation-guidelines.md)
- [Landscape JSON Field Reference (§2)](landscape-json-field-reference.md)
- [Minimal Projection Schema and Runtime Fallback (§3)](skill-graph-minimal-schema-runtime-fallback-and-math-pilot.md)
- [Curriculum Authoring Editors (§4)](curriculum-authoring-editors.md)
- [Graph Editor (§5)](graph-editor.md)
- [Flashcard Editor (§6)](flashcard-editor.md)
- [Sibling Node Ordering (§7)](my-goals-node-ordering.en.md)
- [Liquibase (§8)](liquibase.md)
- [Auto-Update (SSE, §9)](auto-update.md)

## Mathematics and physics · next implementation steps

The [canonical course](kanonischer-kurs-konzept.md) defines the sequence and course levels. The [six-term mathematics trial](kanonischer-kurs-mathematik-versuch.md) checks that sequence against basic requirements and physics. The [plan up to M9](m9-mathematik-physik.md) sets the order of work. See [the common subject design](kern-vertiefung-erweiterung.md) and [path A](weg-a-aenderung-und-bestand.md). The [solar cell problem](weg-a-lichtblitz.md) brings the two subjects together. [Path B](weg-b-vom-zufall-zum-schluss.md) asks what a sample tells us about a bottling line. The [velocity example](momentangeschwindigkeit.md) compares all 16 Länder. The [dossier](canonical-math-physics-learning-flow-dossier-2026-12-11.md) and [unit notes](merkliste.md) give the inventory and open findings (German). The [skill graph](../concept/skill-graph/index.md) defines the rules in force.

## Stage plans and delivery

The mandate of 15 November covers K1–K13 and F1–F7. The management record distinguishes local checks, independent review, integration and CI on main. The selected Hessian E.1 assignment has its own pilot rules. The general proposal of 19 November remains open.

- [Stage-plan mandate and subject findings, 15 November](stage-plan-units-handover-2026-11-15.md)
- [Continuous delivery and management record](stage-plan-management-summary.md)
- [Earlier handover for Hessian upper-secondary physics, G8 and G9](hessen-physik-sekii-uebergabe.md)
- [Run the Hessian E.1 assessment preview locally](hessen-physik-e1-vorschau.md)
- [Earlier mathematics and physics unit plan, 15 November](mathematics-physics-learning-units-plan.md)
- [Dual Curriculum Package Implementation Status](dual-curriculum-package-implementation-status.md)
- [Reviewed partial order in state views, 16 November](composition-view-partial-orders-2026-11-16.md)
- [Mathematics stage-view delivery](mathematics-stage-view-normalization-2026-11-16.md)
- [Physics stage-view delivery](physics-stage-view-normalization-2026-11-16.md)

## Current Counts and Historical State Reports

Mathematics and Physics include a separate, source-bound stage count dated 19 November. Preserved April/May rollout percentages and count gates describe the old model. Use the [current machine quality report](../qa-ci/status/curriculum-quality-status.json) and the delivery record above for present evidence.

- [Mathematics: current counts and historical rollout](canonical-gymnasium-math-bundeslaender-status.md)
- [Physics: current counts and historical rollout](canonical-gymnasium-physics-bundeslaender-status.md)
- [Chemistry: historical state report](canonical-gymnasium-chemistry-bundeslaender-status.md)

## Records Still in Use

These records hold decisions, open work or reports that current checks update. Their original titles and languages are kept.

- [CQR and GVR gates: work plan to HARD](cqr-gvr-hard-gate-plan-2026-11-12.md)
- [CQR-104 endpoint visibility: repairs and remaining evidence gaps](cqr-gvr-endpoint-visibility-findings-2026-11-13.md)
- [Reduktionsnachweis eingefroren: Wiederverwendung der Reviews je Ziel, 12. November 2026](prerequisite-reduction-proof-freeze-2026-11-12.md)
- [Pfeile gerichteter Größen: Entscheidung und Umsetzungsplan, 25. November 2026](directed-quantity-arrows-plan-2026-11-25.md)
- [Unabhängige Kurse auf stabiler Basis: Konzept, 27. November 2026](independent-courses-concept-2026-11-27.md)
- [Kurseinheiten am Katalog-Knoten: Konzept, 1. Dezember 2026](course-units-on-clusters-concept-2026-12-01.md)
- [Canonical Gymnasium Applicability Design](canonical-gymnasium-applicability-design.md)
- [Physics Evidence Watch Status](canonical-gymnasium-physics-evidence-watch-status.md)
- [Physics Evidence Watch Delta](canonical-gymnasium-physics-evidence-watch-delta.md)
- [Chemistry Evidence Watch Status](canonical-gymnasium-chemistry-evidence-watch-status.md)
- [Chemistry Evidence Watch Delta](canonical-gymnasium-chemistry-evidence-watch-delta.md)
- [Contentanbindung: Betrieb und Abnahme des PoC](content-integration-poc.md)

Other dated reviews, audits and earlier plans are listed in the [archive](../archive/index.md).

## Maintenance

Add new implementation notes here. Edit compendium sources and regenerate their outputs centrally. `cd app && npm run check:docs-indexes` verifies coverage of direct Markdown children.


</div>

<div data-sp-content-lang="de" markdown>

# Entwicklungs-Dokumentation

Dauerhafte Fachkonzepte liegen unter `docs/concept/`, QS-Verträge unter `docs/qa-ci/` und Implementierungsnachweise hier.

## Entwickler-, Schema- & Editor-Kompendium

- [Entwickler-, Schema- & Editor-Handbuch (PDF)](skillpilot-developer-and-editor-guide.de.pdf)
- [Dokumentationsrichtlinien (§1)](documentation-guidelines.de.md)
- [Landscape-JSON-Feldreferenz (§2)](landscape-json-field-reference.de.md)
- [Minimales Projektionsschema und Laufzeit-Fallback (§3)](skill-graph-minimal-schema-runtime-fallback-and-math-pilot.de.md)
- [Curriculum-Autoreneditoren (§4)](curriculum-authoring-editors.de.md)
- [Graph-Editor (§5)](graph-editor.de.md)
- [Lernkarten-Editor (§6)](flashcard-editor.de.md)
- [Knotensortierung (§7)](my-goals-node-ordering.md)
- [Liquibase (§8)](liquibase.de.md)
- [Auto-Update (SSE, §9)](auto-update.de.md)

## Mathematik und Physik · nächste Umsetzungsschritte

Der [kanonische Kurs](kanonischer-kurs-konzept.md) legt Aufbau und Kursniveaus fest. Der [Plan bis M9](m9-mathematik-physik.md) bestimmt die Reihenfolge der Arbeit. Für Chemie, Biologie, Wirtschaft und Politik gelten eigene Pläne mit Zuschnitt, Abgleich mit den amtlichen Vorgaben und Reihenfolge: [Chemie](m9-chemie.md), [Biologie](m9-biologie.md), [Wirtschaftswissenschaften](m9-wirtschaft.md), [Politik und Wirtschaft](m9-politik-und-wirtschaft.md) mit dem [Verzeichnis der ruhenden und neuen Lernziele](m9-politik-und-wirtschaft-lernziele-2026-12-29.md). [Mathematik und Physik als stimmiges Ganzes](kern-vertiefung-erweiterung.md) beschreibt das Vorgehen. [Weg A](weg-a-aenderung-und-bestand.md) führt vom Wagen bis zum Kondensator. Die [Aufgabe zur Solarzelle](weg-a-lichtblitz.md) verbindet beide Fächer. [Weg B](weg-b-vom-zufall-zum-schluss.md) fragt, was eine Stichprobe über eine Abfüllanlage verrät. Das [Tachobeispiel](momentangeschwindigkeit.md) zeigt den gemeinsamen Kern in allen 16 Ländern. Das [Dossier](canonical-math-physics-learning-flow-dossier-2026-12-11.md) enthält den Bestand und die Prüfungen, die [Merkliste](merkliste.md) die offenen Einzelfälle. Die geltenden Regeln stehen im [Skill-Graph-Konzept](../concept/skill-graph/index.md).

## Stufenpläne und Lieferstand

Der Auftrag vom 15. November umfasst K1–K13 und F1–F7. Das Management Summary trennt lokale Prüfungen, unabhängige Fachreviews, Integration und CI auf main. Für den gewählten hessischen E.1-Auftrag gelten eigene Pilotregeln. Der allgemeine Vorschlag vom 19. November bleibt offen.

- [Stufenplan-Auftrag und Fachbefunde, 15. November](stage-plan-units-handover-2026-11-15.md)
- [Fortlaufender Liefer- und Managementstand](stage-plan-management-summary.md)
- [Frühere Übergabe für Hessen Physik Sek II in G8 und G9](hessen-physik-sekii-uebergabe.md)
- [Hessische E.1-Prüfungen lokal ansehen](hessen-physik-e1-vorschau.md)
- [Früherer Einheitenplan für Mathematik und Physik, 15. November](mathematics-physics-learning-units-plan.md)
- [Duale Curriculum-Pakete: Umsetzungsstand](dual-curriculum-package-implementation-status.de.md)
- [Fachliche Teilordnungen der Länderansichten, 16. November](composition-view-partial-orders-2026-11-16.md)
- [Mathematik: Lieferung der Stufenansichten](mathematics-stage-view-normalization-2026-11-16.md)
- [Physik: Lieferung der Stufenansichten](physics-stage-view-normalization-2026-11-16.md)

## Aktuelle Zählung und historische Länderberichte

Mathematik und Physik enthalten eine getrennte, quellengebundene Stufenzählung vom 19. November. Die erhaltenen Rollout-Prozentwerte und Count-Gates aus April/Mai gehören zum damaligen Modell. Der [aktuelle Maschinen-QS-Bericht](../qa-ci/status/curriculum-quality-status.json) und der obige Lieferstand führen die heutigen Nachweise.

- [Mathematik: aktuelle Zählung und historischer Rollout](canonical-gymnasium-math-bundeslaender-status.de.md)
- [Physik: aktuelle Zählung und historischer Rollout](canonical-gymnasium-physics-bundeslaender-status.de.md)
- [Chemie: historischer Länderbericht](canonical-gymnasium-chemistry-bundeslaender-status.de.md)

## Weiterhin genutzte Unterlagen

Diese Unterlagen enthalten geltende Entscheidungen, offene Arbeit oder Berichte, die heutige Prüfungen aktualisieren. Titel und Sprache sind die des Originals.

- [CQR and GVR gates: work plan to HARD](cqr-gvr-hard-gate-plan-2026-11-12.md)
- [CQR-104 endpoint visibility: repairs and remaining evidence gaps](cqr-gvr-endpoint-visibility-findings-2026-11-13.md)
- [Reduktionsnachweis eingefroren: Wiederverwendung der Reviews je Ziel, 12. November 2026](prerequisite-reduction-proof-freeze-2026-11-12.md)
- [Pfeile gerichteter Größen: Entscheidung und Umsetzungsplan, 25. November 2026](directed-quantity-arrows-plan-2026-11-25.md)
- [Unabhängige Kurse auf stabiler Basis: Konzept, 27. November 2026](independent-courses-concept-2026-11-27.md)
- [Kurseinheiten am Katalog-Knoten: Konzept, 1. Dezember 2026](course-units-on-clusters-concept-2026-12-01.md)
- [Canonical Gymnasium Applicability Design](canonical-gymnasium-applicability-design.md)
- [Physics Evidence Watch Status](canonical-gymnasium-physics-evidence-watch-status.md)
- [Physics Evidence Watch Delta](canonical-gymnasium-physics-evidence-watch-delta.md)
- [Chemistry Evidence Watch Status](canonical-gymnasium-chemistry-evidence-watch-status.md)
- [Chemistry Evidence Watch Delta](canonical-gymnasium-chemistry-evidence-watch-delta.md)
- [Contentanbindung: Betrieb und Abnahme des PoC](content-integration-poc.md)

Weitere datierte Prüfungen, Audits und frühere Pläne stehen im [Archiv](../archive/index.md).

## Pflege

Neue Implementierungsnotizen hier aufnehmen. Für Kompendien die Quellen bearbeiten und die Ausgaben zentral erzeugen. `cd app && npm run check:docs-indexes` prüft die Abdeckung direkter Markdown-Dateien.


</div>
