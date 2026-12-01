# U6 quality card · Kraft, Masse und Beschleunigung

Child structure `physics-e2-force-mass-acceleration` of E.2 in the eight Hessian views `de-he-gym-physics-{gk,lk}{,-g8,-g9}` and `de-he-gym-sekii-physics-{gk,lk}` (files `curricula/DE/Gymnasium/composition-views/physik/de-he-{gk,lk}{,-g8,-g9}.view.json`, `de-he-sekii-{gk,lk}.view.json`). Lane A record on the base commit `4a10b10cbe` (`origin/main` of 30 November 2026) with the four slice branches A1 `feat/hessen-physik-p1-a1` (`b44aa8bc56`), A2 `feat/hessen-physik-p1-a2` (`c0b132e6fb`), A3 `feat/hessen-physik-p1-a3` (`062367ca96`) and A4 `feat/hessen-physik-p1-a4`. Nothing is integrated: every opening, task and card below is a candidate in `../candidates/` and `curricula/DE/Gymnasium/assessments/physik/he-e1-e3-units-20261201-v1/`, and slice A5 merges the four branches.

**Revision 2, 1 December 2026, after the independent review.** The five slices A1, A2, A3, A4 and A6 are merged on `feat/hessen-physik-p1` from `origin/main` `d82831cf7b`. This section supersedes the rows below where they differ; the details are in `../coverage/r2-review-rework.md` and `../trials/r2-rescoring.md`.

**N5, revision 2.** Part 1 asks for the second law completely, with its conditions of validity (a body of constant mass, an inertial frame); the statement carries four BE, so both readings of the review give at most 16 without `a94cfe1c`. Part 4 has 3 BE (acceleration and speed at $135\,\mathrm{kg}$ in one criterion). With the common rules N5-05 (17 / 15 / 15) passes with 17: a value of a kind already worked visibly counts without new working, and the net force of $+135\,\mathrm N$ decides part 6. The revision-1 answers stay the sample set (`trials/r2-n5-author-scores.json`).

**Land attribution.** `a94cfe1c` and `5f289cdc` are Hessian targets; the opening `7d956a48` is SkillPilot's own orientation, Hesse only.

| Question | State on 1 December 2026 |
|---|---|
| What is the source? | KCGO 2024 E.2, p. 30 (Kerncurriculum gymnasiale Oberstufe Physik, Hessen 2024, `curricula/DE/Gymnasium/input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf` (SHA-256 `46f3e728b5d9fc6b5901f191247951a4a9d9c3df641afa60ca8b17a2e049813f`); rows as mapped in `curricula/DE/Gymnasium/mapping/DE-HE/upper-secondary/hessen_physics_upper_secondary_source_extraction_to_canonical_physics.review.json` (SHA-256 `b3235257903cb6a0d2228ae13e41d5bfe29054f4413329ea883bdcfa8e142417`)): `a94cfe1c`: „die drei Newton’schen Axiome“ and „Grundgleichung der Mechanik:“ (partial; the formula after the colon is an image in the PDF); `5f289cdc`: „Grundgleichung der Mechanik:“ (partial). Both have a row; no source decision is open. |
| What does the unit assume and teach? | U6 assumes the first axiom (`a94cfe1c` requires `31a2ef52`). It teaches the second axiom for a body of constant mass, $F = m \cdot a$, and its application both ways with a chosen sign direction, telling balance of forces from accelerated motion. Not used in N5: weight and $g$, friction as a modelled force, the third axiom, signed sums of several given forces (`6ba20688`), force arrows, the time laws. |
| Does the graph work? | Order in all eight views: `a94cfe1c`, `5f289cdc`. Prerequisites: `a94cfe1c` requires `31a2ef52`; `5f289cdc` requires `a94cfe1c`. N5 requires `5f289cdc` (one entry); place: last entry of the node (A5). `5f289cdc` is bound by the frozen registry V9; its text already writes $\sum F_\mathrm{ext}=m\cdot a$ in TeX. `report:board-order` lists no finding for this board. |
| Is the unit complete? | Opening candidate `7d956a48` „Einen leeren und einen vollen Wagen vergleichen“ with introduction record `candidates/a2-intro-physics-e2-force-mass-acceleration.json` (question „Dieselbe Kraft, die doppelte Masse: Was ändert sich?“); image pending. Cards: `a94cfe1c` 2, `5f289cdc` 0 + 1 candidate (`physics_e2_newton2_apply`, `candidates/a2-card-5f289cdc.json`). Closing task N5 `bec98215` „Abschlussaufgabe: Kraft, Masse und Beschleunigung“ (`a2-n5-kraft-masse-beschleunigung.md`), 20 BE, pass 17, parts 3/3/3/4/4/3: `a94cfe1c` 9 (parts 1 to 3), `5f289cdc` 11 (parts 4 to 6). Images: second review missing for `a94cfe1c`; arrows accepted for both. |
| Has a person accepted it? | Part of the E.2 cut, decided by the Product Owner on 24 and 25 November 2026 (six child structures in learning order, view structures, not declared units; gravitation to E.5), with step 2 on 25 and 26 November (three momentum goals, the kinetic-energy derivation, the balance of forces on a line) and the decision of 27 November 2026 that the incline with trigonometry and the friction coefficient become an elective extension. N5, the card and the opening are unreviewed candidates. |
| Have learners tried it? | Not yet. The adult learner trial on Claude is pending for the whole E phase; no learner has seen a lane A candidate. |
| Can a learner complete it in coach chat? | Not tested: nothing of lane A is integrated, so no local connector run and no run through Claude's web interface (`automated-coach-web-ui-e2e`) can reach it before slice A5. The walkthrough must show: the opening; the supplied air-track values analysed in chat; the card released after `5f289cdc`; N5 handed in whole. Pending A5. |

## Closing task and scoring trials

| Task | Goals (BE) | Pass | Sealed author scores | Points earnable without the goal (A2) |
|---|---|---|---|---|
| N5 `bec98215` (new) | `a94cfe1c` 9, `5f289cdc` 11 | 17/20 (85 %) | N5-01 20 · N5-02 19 one slip · N5-03 14 without `5f289cdc` · N5-04 15 without `a94cfe1c` · N5-05 17 borderline | `5f289cdc` 3 of 11, `a94cfe1c` 4 of 9 |

Files: `trials/a2-n5-answers.md`, `trials/a2-n5-author-scores.json` (sealed), `coverage/a2-n5.md`.

## Open points (A2, `coverage/a2-n5.md`)

- Part 2 can be earned with the formula alone; the protection of `a94cfe1c` rests on parts 1 and 3. Decide whether part 2 should ask why the data fit „one single net force“ in words of the axiom.
- Part 4 rewards $a = \frac{F}{m}$, which a learner of `a94cfe1c` alone can produce. Check that its two other criteria (velocity with the initial value) are application in the sense of `5f289cdc`.
