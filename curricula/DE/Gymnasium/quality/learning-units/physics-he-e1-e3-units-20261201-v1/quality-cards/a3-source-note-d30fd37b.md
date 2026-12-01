# Source note · `d30fd37b` "Elastische Stöße im Schwerpunktsystem analysieren" in Hesse

Slice A3, 1 December 2026, author Claude (A3 builder). Input to row 1 (source) of the quality card of U10 (`physics-e2-momentum`); no mapping file changes.

**Goal.** `d30fd37b-1f05-44e3-a40a-4c5a88fa28c2`, in U10 of the eight Hessian views as a `canonicalSubtree` entry, that is as a regular entry, Grundkurs and Leistungskurs. Description: "Die lernende Person kann elastische Stöße im Schwerpunktsystem analysieren, Relativgeschwindigkeiten vor und nach dem Stoß verknüpfen und Ergebnisse ins Laborsystem zurücktransformieren." Tags `GK`, `LK`, `course:advanced`; demand level AB3. `requires`: `d168ae5d` (Elastische Stöße). Applicable in 15 Länder (all but Bavaria); `sourceRef` is empty. No card before this slice.

## Finding: no Hessian row

1. **The KCGO 2024 PDF.** `curricula/DE/Gymnasium/input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf`, 48 pages, SHA-256 `46f3e728b5d9fc6b5901f191247951a4a9d9c3df641afa60ca8b17a2e049813f`, read in full with PyMuPDF on 1 December 2026. "Schwerpunkt" occurs only in "Schwerpunkte" and "Schwerpunktsetzung(en)" of the course structure, never as the centre of mass; "Laborsystem" and "Relativgeschwindigkeit" do not occur. The collision rows of the binding Themenfeld E.2 are (p. 30):

   > „eindimensionaler elastischer Stoß mit einem ruhenden Stoßpartner (Schülerexperiment oder Demonstrationsexperiment, Beschreibung mittels Energieerhaltung)“
   > „Notwendigkeit einer weiteren Erhaltungsgröße, Begriff des Impulses“
   > „inelastischer Stoß, dabei auftretende Energieumwandlungen“ (S. 30)

   The elastic row names one partner at rest and a description by conservation of energy, not a change of frame. Frames of reference appear in E.3 (p. 31), as "Bezugssysteme, Superpositionsprinzip", with the horizontal throw and circular motion, not with collisions.

2. **The row mapping.** `curricula/DE/Gymnasium/mapping/DE-HE/upper-secondary/hessen_physics_upper_secondary_source_extraction_to_canonical_physics.review.json` (status complete) maps no row to `d30fd37b`; the elastic row above maps to `d168ae5d` and `2eecd0e2`.

3. **Where the Hessian link comes from.** Only the legacy mapping `…/hessen_physics_upper_secondary_to_canonical_physics.json` names it: the goal `f2b4d6e1` of SkillPilot's older Hessian landscape (`24f2ca0f`, retained as `input/HE/upper-secondary/source-json/DE_HES_S_GYM_2_PHYSIK.de.json.snapshot`, SHA-256 `348f230a0f884ad39ff495e632aefd252c4f080fac83e0c82af74292a93f8d3a`) maps "exact". That goal has the same title and text, `sourceRef` null, tags `GK`, `LK`, and sits under "Erhaltungssätze" in E.2. The provenance registry records `f2b4d6e1` as the origin. It is SkillPilot's own authored goal, not a KCGO row.

4. **No other Land.** No source-extraction mapping of any Land maps a row to `d30fd37b`; the Hessian legacy mapping is the only mapping file that names it. Yet the goal stands as a regular entry in 64 Physics views of 15 Länder and the national views. This is wider than Hesse and is recorded here only as a finding.

## Who needs it

- No ordinary goal of any catalog requires `d30fd37b`.
- Tasks that require and cover it: `72649cf5` "Energie, Impuls und Stöße" (GK, 25 BE, pass 15) and `be6d4895` "Grundlagenaufgaben zu Newton, Energie und Impuls lösen" (GK and LK, 30 BE, pass 18), both in the E.2 node of all eight Hessian views and of 56 further views; and `7f83e25c` (in no view). All three are SkillPilot's own practice tasks; `72649cf5` and `be6d4895` count for no coverage in lane A (brief, section 2).
- No new task of A1 to A4 requires it. N12 analyses elastic collisions with a partner at rest, as the official row does, without the centre-of-mass frame.

## Knowledge-context finding

`npm --prefix app run knowledge-context -- d30fd37b-1f05-44e3-a40a-4c5a88fa28c2 --full` (86 secured): "Bezugssysteme und Geschwindigkeitsüberlagerung" (`68c90ba6`, E.3) and "Inertialsysteme und Bezugssysteme" (`00245a43`) are not yet secured, although the goal moves into the centre-of-mass frame and back. The goal reaches into later subject matter (E.3) or needs an edge; for subject review, not repaired here. The candidate card (`candidates/a3-card-d30fd37b.json`) therefore states the change of frame only as subtracting and adding the one velocity $v_\mathrm S$, which the goal itself develops.

## Decision proposed for the quality card

In Hesse `d30fd37b` is SkillPilot's own goal: it has no Hessian row, and no official Hessian target needs it. Under the Product Owner's decisions of 26 and 27 November 2026 it is no regular target in Hesse and becomes a candidate for an **elective extension** of U10 (origin: SkillPilot's own deepening of the official elastic-collision row, demand level AB3), not a preparation. Until the personalization with extensions exists it stays where it is (decision of 26 November). Consequences for lane A:

- N13 (the closing task of `d30fd37b` alone) waits for this decision; slice A3 writes no task for it.
- Its card is written (`candidates/a3-card-d30fd37b.json`); it moves with the goal if the goal becomes an extension, and its release follows the goal like every card.
- The U10 opening (`0df4a2dd`) does not name it, so nothing in the opening changes when it moves.
- `72649cf5` and `be6d4895` are tasks in the Hessian views that require `d30fd37b`. If the goal leaves the base, both need the rule for base tasks that require extension content which the probe of 27 November asked for, as `7c0b94b9` does for `4a2bf015` (A2 source note).

## Review of 1 December 2026

The independent review checked the local Hessian PDF (SHA-256
`46f3e728b5d9fc6b5901f191247951a4a9d9c3df641afa60ca8b17a2e049813f`): the collision rows of E.2 (p. 30) name the
one-dimensional elastic collision with a partner at rest, not the centre-of-mass frame, and the frames of reference of
E.3 (p. 31) do not carry it either. It confirms the proposed decision. **Land attribution: SkillPilot's own goal, not a
regular target in any Hessian view; candidate for an elective extension of U10.** Both coverage reviewers confirm that
N13 closes the goal in its present scope (`coverage/a6-n13.md`); they ask to secure the change of reference frame, so N13
now requires `68c90ba6` (Bezugssysteme und Geschwindigkeitsüberlagerung) besides `d30fd37b`, checked transitively minimal.
Because `68c90ba6` lies in E.3, an extension holding N13 stands after U11's frame goal, unless a subject review gives
`d30fd37b` the edge itself. The card now names the straight, central elastic collision in question and answer
(`candidates/a3-card-d30fd37b.json`, revision 2). The task header and the declaration (`candidates/a6-tasks.json`, field
`landAttribution`) name the attribution.
