# Source note · `4a2bf015` "Physik im Straßenverkehr: Sicherheitsabstände bewerten" in Hesse

Slice A2, 1 December 2026, author Claude (A2 builder). Input to row 1 (source) of the quality card of U8 (`physics-e2-several-forces`); no mapping file changes.

**Goal.** `4a2bf015-052b-4af0-aed7-324259fa1a8a`, in U8 of the eight Hessian views since the E.2 cut ("road traffic follows friction in E.2"). Description: "Die lernende Person kann Reaktions- und Bremswege qualitativ und mithilfe einfacher Modelle beurteilen und daraus Sicherheitsabstände in Alltagssituationen bewerten." `requires`: `e4b38061`, the Mathematics goals `71d43fcc` and `a6469c01`. Applicable in all 16 Länder; `sourceRef` is empty.

## Finding: no Hessian row

1. **The KCGO 2024 PDF.** `curricula/DE/Gymnasium/input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf`, 48 pages, SHA-256 `46f3e728b5d9fc6b5901f191247951a4a9d9c3df641afa60ca8b17a2e049813f`, read in full with PyMuPDF on 1 December 2026. The Themenfelder E.1 and E.2 (p. 30) name no road traffic, reaction distance, braking distance or safe distance. Over the whole document "Bremsweg", "Anhalteweg", "Reaktionsweg", "Reaktionszeit" and "Sicherheitsabst…" do not occur; "Straßenverkehr" occurs once, on p. 29, in the introduction to "E1/E2 Mechanik", not in a Themenfeld:

   > „Die Anwendung der Kenntnisse der Mechanik auf Alltagssituationen gibt den Lernenden Anlass, ihr Verhalten zum Beispiel im Straßenverkehr kritisch zu reflektieren und entsprechend anzupassen.“ (S. 29)

   The rules for the Themenfelder say what binds (p. 25):

   > „In der Einführungsphase sind die Themenfelder 1 bis 3 verbindliche Grundlage des Unterrichts. Die „zum Beispiel“-Nennungen in den Themenfeldern dienen der inhaltlichen Anregung und sind nicht verbindlich.“ (S. 25)

   The sentence on p. 29 stands outside the Themenfelder and is itself a "zum Beispiel" mention. The nearest content of a Themenfeld is E.4 "Weitere Bewegungen" with „Reibung“ and „geradlinige Bewegung mit Reibung“ (p. 31), and E.4 is not among the binding Themenfelder 1 to 3 (p. 30: „verbindlich: Themenfelder 1 bis 3“).

2. **The row mapping.** `curricula/DE/Gymnasium/mapping/DE-HE/upper-secondary/hessen_physics_upper_secondary_source_extraction_to_canonical_physics.review.json` (status complete, 274 KC 2024 rows mapped) maps no row to `4a2bf015`.

3. **Where the Hessian link comes from.** Only the legacy mapping `…/hessen_physics_upper_secondary_to_canonical_physics.json` names it: the goal `1eb4a590` of SkillPilot's older Hessian landscape (`24f2ca0f`, same title and text, `sourceRef` null, placed under E.1) maps "exact", and `e65ea17b` "Unfallphysik: Kraftstoß und Knautschzone" maps "partial". Both are SkillPilot's own authored goals, not KCGO rows; the provenance registry records `1eb4a590` as the origin.

## Who needs it

- No ordinary goal of any catalog requires `4a2bf015`.
- Four tasks require and cover it: `7c0b94b9` "Kontextaufgaben zu Sport, Verkehr und Sicherheit lösen" (25 BE, pass 15; in all eight Hessian views, in `de-he-sekii-lk` under "Themenübergreifende Prüfungen" of the E phase), `dfd2628f` and `7f83e25c` (in no Hessian view), and the retired `a9562b05`.
- Other Länder have official witnesses: the reviewed source-extraction mapping of Baden-Württemberg lower secondary maps two rows "exact" (`bw-phys-seki-3-2-6-b03-a01-e695ba58`, `bw-phys-seki-3-2-7-b08-a01-f3d9518b`); the Bavarian mapping (status `needs_review`) maps one. Nothing here changes them.

## Decision proposed for the quality card

In Hesse `4a2bf015` is SkillPilot's own goal: it has no Hessian row, and no official Hessian target needs it. Under the Product Owner's decisions of 26 and 27 November 2026 it is no regular target in Hesse and becomes a candidate for an elective extension of U8 (origin: SkillPilot's own deepening, motivated by the p. 29 sentence), not a preparation. Until the personalization with extensions exists it stays where it is (decision of 26 November). Consequences for lane A:

- N8 (the closing task of `4a2bf015` alone) waits for this decision; slice A2 writes no task for it.
- No new task of A1 to A4 requires `4a2bf015`. N7 does not.
- The U8 opening candidate (`1e8447ae`) names braking distances and safe distances in its last promise sentence and last topic while the goal stays in U8; both go when it moves to an extension (noted in `candidates/a2-openings.json`).
- `7c0b94b9` is a task in the Hessian views that requires `4a2bf015`. If the goal leaves the base, that task needs the rule for base tasks that require extension content which the probe of 27 November asked for.

## Review of 1 December 2026

The independent review checked the local Hessian PDF (SHA-256
`46f3e728b5d9fc6b5901f191247951a4a9d9c3df641afa60ca8b17a2e049813f`): p. 29 refers to road traffic in general, p. 30
binds E.1 to E.3, and neither carries a Hessian requirement on safety distances. It confirms the proposed decision.
**Land attribution: SkillPilot's own goal, not a regular target in any Hessian view; candidate for an elective
extension of U8.** Both coverage reviewers confirm that N8 closes the goal in its present scope (A6, `coverage/a6-n8.md`;
revision 2 adds the common marking rules). N8 stays a candidate that waits for the source decision; the task header and
the declaration (`candidates/a6-tasks.json`, field `landAttribution`) name the attribution.
