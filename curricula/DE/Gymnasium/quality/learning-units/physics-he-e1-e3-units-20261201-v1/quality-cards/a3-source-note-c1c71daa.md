# Source note · `c1c71daa` "Mechanische Arbeit als Energieänderung" in Hesse

Slice A3, 1 December 2026, author Claude (A3 builder). Input to row 1 (source) of the quality card of U9 (`physics-e2-energy`); no mapping file changes.

**Goal.** `c1c71daa-042b-4f4c-8c31-0ac366f5149e`, in U9 of the eight Hessian views as a `canonicalSubtree` entry, that is as a regular entry. Description: "Die lernende Person kann mechanische Arbeit als Energieübertragung über eine festgelegte Systemgrenze deuten, ihr Vorzeichen aus Kraft- und Wegrichtung bestimmen und die am System verrichtete Arbeit konsistent mit dessen Energieänderung bilanzieren." `requires`: `5f289cdc` (Grundgleichung der Mechanik anwenden) and the Mathematics goal `71a483ba` (Trigonometrie am rechtwinkligen Dreieck). Applicable in all 16 Länder; `sourceRef` is empty.

## Finding: no Hessian row

1. **The KCGO 2024 PDF.** `curricula/DE/Gymnasium/input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf`, 48 pages, SHA-256 `46f3e728b5d9fc6b5901f191247951a4a9d9c3df641afa60ca8b17a2e049813f`, read in full with PyMuPDF on 1 December 2026. The word "Arbeit" never occurs as a physical quantity: it occurs once as a whole word, in "unterrichtliche Arbeit", and otherwise only in words such as "Arbeitsweisen", "Erarbeitung", "Bearbeitung" or "das experimentelle Arbeiten". No Themenfeld of E or Q names work, "Hubarbeit" or "Beschleunigungsarbeit". The energy rows of the binding Themenfeld E.2 are (p. 30):

   > „Energie und Energieerhaltung“
   > „kinetische Energie (grafische Herleitung der Formel)“
   > „Erhaltung der Summe von kinetischer und potenzieller Energie bei Vernachlässigung der Reibung, energetisch abgeschlossene Systeme“ (S. 30)

   The introduction to E1/E2 names forces and energy forms, not work (p. 29):

   > „Dies kann durch Untersuchung der wirkenden Kräfte oder der Energieformen und deren Umwandlungen erfolgen.“ (S. 29)

2. **The row mapping.** `curricula/DE/Gymnasium/mapping/DE-HE/upper-secondary/hessen_physics_upper_secondary_source_extraction_to_canonical_physics.review.json` (status complete, 383 mappings) maps no row to `c1c71daa`.

3. **Where the Hessian link comes from.** Only the legacy mapping `…/hessen_physics_upper_secondary_to_canonical_physics.json` names it: the goal `75c8920f` of SkillPilot's older Hessian landscape (`24f2ca0f`, retained as `input/HE/upper-secondary/source-json/DE_HES_S_GYM_2_PHYSIK.de.json.snapshot`, SHA-256 `348f230a0f884ad39ff495e632aefd252c4f080fac83e0c82af74292a93f8d3a`) maps "exact". That goal has the same title, `sourceRef` null, and sits under "Energie" in E.2; its text reads "Arbeit (W) als Prozessgröße verstehen … Beispiel: Hubarbeit … führt zu potenzieller Energie". The provenance registry records `75c8920f` as the origin. It is SkillPilot's own authored goal, not a KCGO row.

## Who needs it

Three official Hessian targets require `c1c71daa` directly:

| Goal | Hessian row (reviewed mapping) | Match |
|---|---|---|
| `2d3f849e` Formel der kinetischen Energie aus der Beschleunigungsarbeit herleiten | E.2 „kinetische Energie (grafische Herleitung der Formel)“ (p. 30) | exact |
| `94784e0a` Mechanische Energie | E.2 „Energie und Energieerhaltung“ (p. 30) | partial |
| `1730c01d` Arbeit, Spannung und Potenzial im E-Feld | Q1.1 „potenzielle Energie einer Probeladung im homogenen elektrischen Feld“ (p. 33) and four further Q1.1 rows | exact, partial |

The derivation of the kinetic-energy formula is built on the work of the net force; the official row asks for the derivation, and the work is the step it needs. The task `7f83e25c` (no Hessian view) also covers the goal. Other Länder: the reviewed source-extraction mapping of Baden-Württemberg lower secondary maps one row "partial" (`bw-phys-seki-3-3-5-3-b02-a01-2ff3cee2`); the Bavarian mapping (status `needs_review`) maps one row "exact" and two "partial". Nothing here changes them.

## Decision proposed for the quality card

In Hesse `c1c71daa` has no row of its own but is needed by three official targets. Under the Product Owner's decision of 26 November 2026 ("a goal without an official witness of a Land is no regular target there; it is a preparation where an official target needs it") it is a **preparation** in Hesse, learned in U9 before `2d3f849e` and `94784e0a`. Consequences:

- In the eight Hessian views it would become a `goalEntry` with `projectionRole: prerequisiteOnly` and `acquisitionPlacement: true` in U9, set through the member lists of `scripts/generate_hessen_physics_stage_views.py`. This changes the views and is part of the integration slice A5 with the pin chain of section 6 of the brief; slice A3 changes no view.
- It keeps its closing evidence in N9 (parts 1 and 2, 7 BE), as the brief asks: the unit teaches it, so the unit checks it.
- The U9 opening names "Arbeit als Energieübertragung" in its promise and first topic; a preparation that the unit teaches may be promised.
- The knowledge-context reading of U9 shows a related gap (`coverage/a3-n10.md`): `94784e0a` requires `c1c71daa` but neither energy formula. That finding is for subject review and does not affect this source decision.
