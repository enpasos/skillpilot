# U7 quality card · Kraft und Gegenkraft

Child structure `physics-e2-force-and-counterforce` of E.2 in the eight Hessian views `de-he-gym-physics-{gk,lk}{,-g8,-g9}` and `de-he-gym-sekii-physics-{gk,lk}` (files `curricula/DE/Gymnasium/composition-views/physik/de-he-{gk,lk}{,-g8,-g9}.view.json`, `de-he-sekii-{gk,lk}.view.json`). Lane A record on the base commit `4a10b10cbe` (`origin/main` of 30 November 2026) with the four slice branches A1 `feat/hessen-physik-p1-a1` (`b44aa8bc56`), A2 `feat/hessen-physik-p1-a2` (`c0b132e6fb`), A3 `feat/hessen-physik-p1-a3` (`062367ca96`) and A4 `feat/hessen-physik-p1-a4`. Nothing is integrated: every opening, task and card below is a candidate in `../candidates/` and `curricula/DE/Gymnasium/assessments/physik/he-e1-e3-units-20261201-v1/`, and slice A5 merges the four branches.

**Revision 2, 1 December 2026, after the independent review.** The five slices A1, A2, A3, A4 and A6 are merged on `feat/hessen-physik-p1` from `origin/main` `d82831cf7b`. This section supersedes the rows below where they differ; the details are in `../coverage/r2-review-rework.md` and `../trials/r2-rescoring.md`.

**N6, revision 2.** Part 1 asks for the third law in words and as an equation with its indices ($F_{\mathrm A \to \mathrm B} = -F_{\mathrm B \to \mathrm A}$ or the arrow equation); the statement carries four BE, so both readings give at most 16 without `ad984bb6`. Part 2 no longer asks for the velocities after the push, which tested no goal. Finding: the signed application of the second law (`5f289cdc`) and the balance on a line (`6ba20688`) are not secured for `ad984bb6`; the minus sign stands only for the opposite direction.

**Opening.** The image of `e831c4f3` shows the child standing with bent knees on the wheeled board; the scene and the alternative text now say so.

**Land attribution.** `ad984bb6` and `a0aaedcb` are Hessian targets; the opening `e831c4f3` is SkillPilot's own orientation, Hesse only.

| Question | State on 1 December 2026 |
|---|---|
| What is the source? | KCGO 2024 E.2, p. 30 (Kerncurriculum gymnasiale Oberstufe Physik, Hessen 2024, `curricula/DE/Gymnasium/input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf` (SHA-256 `46f3e728b5d9fc6b5901f191247951a4a9d9c3df641afa60ca8b17a2e049813f`); rows as mapped in `curricula/DE/Gymnasium/mapping/DE-HE/upper-secondary/hessen_physics_upper_secondary_source_extraction_to_canonical_physics.review.json` (SHA-256 `b3235257903cb6a0d2228ae13e41d5bfe29054f4413329ea883bdcfa8e142417`)): `ad984bb6`: „die drei Newton’schen Axiome“ and „Wechselwirkungsprinzip (Abgrenzung gegen Kräftegleichgewicht)“ (partial); `a0aaedcb`: the interaction row (partial). Both have a row; no source decision is open. |
| What does the unit assume and teach? | U7 assumes the second axiom (`ad984bb6` requires `a94cfe1c`). It teaches the third axiom: two bodies exert equal and opposite forces on each other at the same time, the pair acts on two bodies and is never added on one, and its distinction from a balance of forces on one body. Not used in N6: signed sums with a chosen positive direction (`5f289cdc` is not in the closure of `a0aaedcb`), force arrows, friction, weight and normal force, momentum and impulse. |
| Does the graph work? | Order in all eight views: `ad984bb6`, `a0aaedcb`. Prerequisites: `ad984bb6` requires `a94cfe1c`; `a0aaedcb` requires `ad984bb6`. N6 requires `a0aaedcb` (one entry); place: last entry of the node (A5). `report:board-order` lists no finding for this board (the implied arrow `Kraft und Gegenkraft -> 22561c66` belongs to the E.2 board). |
| Is the unit complete? | Opening candidate `e831c4f3` „Sich von einer Wand abstoßen“ with introduction record `candidates/a2-intro-physics-e2-force-and-counterforce.json` (question „Wer drückt wen, wenn du dich von einer Wand abstößt?“); image pending. Cards: `ad984bb6` 2, `a0aaedcb` 1. Closing task N6 `cc941074` „Abschlussaufgabe: Kraft und Gegenkraft“ (`a2-n6-kraft-gegenkraft.md`), 20 BE, pass 17, parts 3/4/3/4/6: `ad984bb6` 10 (parts 1 to 3), `a0aaedcb` 10 (parts 4, 5); the grading notes give no BE to a pair added or cancelled on one body. Images: second review missing for `a0aaedcb`; arrow review undecided for `a0aaedcb`, accepted for `ad984bb6`. |
| Has a person accepted it? | Part of the E.2 cut, decided by the Product Owner on 24 and 25 November 2026 (six child structures in learning order, view structures, not declared units; gravitation to E.5), with step 2 on 25 and 26 November (three momentum goals, the kinetic-energy derivation, the balance of forces on a line) and the decision of 27 November 2026 that the incline with trigonometry and the friction coefficient become an elective extension. N6 and the opening are unreviewed candidates. |
| Have learners tried it? | Not yet. The adult learner trial on Claude is pending for the whole E phase; no learner has seen a lane A candidate. |
| Can a learner complete it in coach chat? | Not tested: nothing of lane A is integrated, so no local connector run and no run through Claude's web interface (`automated-coach-web-ui-e2e`) can reach it before slice A5. The walkthrough must show: the opening; N6 handed in whole; in the discussion after grading, the coach separating the pair on two bodies from the balance on one body. Pending A5. |

## Closing task and scoring trials

| Task | Goals (BE) | Pass | Sealed author scores | Points earnable without the goal (A2) |
|---|---|---|---|---|
| N6 `cc941074` (new) | `ad984bb6` 10, `a0aaedcb` 10 | 17/20 (85 %) | N6-01 20 · N6-02 19 unit slip · N6-03 13 without `a0aaedcb` · N6-04 10 without `ad984bb6` · N6-05 17 borderline | `a0aaedcb` 3 of 10, `ad984bb6` 0 of 10 |

Files: `trials/a2-n6-answers.md`, `trials/a2-n6-author-scores.json` (sealed), `coverage/a2-n6.md`.

## Open points (A2, `coverage/a2-n6.md`)

- Part 5 names „Kraft des Eisenklotzes auf den Magneten“; a magnetic force acts at a distance. Confirm that the solution's wording (force of B on A) is enough without a field goal.
- Part 3 gives accelerations of $200\,\mathrm{m/s^2}$; confirm that a collision at one instant stays inside E.2 forces and does not need `1232febe` (Unfallphysik).
