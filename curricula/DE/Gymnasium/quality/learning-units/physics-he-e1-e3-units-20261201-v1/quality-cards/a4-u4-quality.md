# U4 quality card · Zwei Bewegungen zugleich

Child structure `physics-e1-two-motions` of E.1 in the eight Hessian views `de-he-gym-physics-{gk,lk}{,-g8,-g9}` and `de-he-gym-sekii-physics-{gk,lk}` (files `curricula/DE/Gymnasium/composition-views/physik/de-he-{gk,lk}{,-g8,-g9}.view.json`, `de-he-sekii-{gk,lk}.view.json`). Lane A record on the base commit `4a10b10cbe` (`origin/main` of 30 November 2026) with the four slice branches A1 `feat/hessen-physik-p1-a1` (`b44aa8bc56`), A2 `feat/hessen-physik-p1-a2` (`c0b132e6fb`), A3 `feat/hessen-physik-p1-a3` (`062367ca96`) and A4 `feat/hessen-physik-p1-a4`. Nothing is integrated: every opening, task and card below is a candidate in `../candidates/` and `curricula/DE/Gymnasium/assessments/physik/he-e1-e3-units-20261201-v1/`, and slice A5 merges the four branches.

**Revision 2, 1 December 2026, after the independent review.** The five slices A1, A2, A3, A4 and A6 are merged on `feat/hessen-physik-p1` from `origin/main` `d82831cf7b`. This section supersedes the rows below where they differ; the details are in `../coverage/r2-review-rework.md` and `../trials/r2-rescoring.md`.

**Part B (`39f52dcb`) and the experimental share of `89a8cf15`.** Both reviewers find that B evidences the analysis of the throw by weight (the common time of both motions, transfer to another launch speed), while the own investigation and the $x$-$y$ trajectory can be missing at full marks. B is kept unchanged; its closing claim is narrowed to the analysis of a throw from given data. The investigation itself (a ball rolled off a table and filmed, or a supplied video the learner evaluates) is learning-phase content; the $x$-$y$ trajectory has no closing evidence in U4 today. Integration decides whether U4 gets a short task of its own for the trajectory or the claim stays narrowed.

**Land attribution.** `89a8cf15` is a Hessian target (E.3 row, learned in E.1); the opening `2f16e818` is SkillPilot's own orientation, Hesse only.

| Question | State on 1 December 2026 |
|---|---|
| What is the source? | `89a8cf15`: E.3 „waagerechter Wurf (Versuch, Darstellung der Flugbahn im x-y-Diagramm als Überlagerung)“, KCGO 2024 p. 31 (exact), and the Leistungskurs row of Q1.1 „Vergleich mit waagerechtem Wurf“ (partial; it stands on p. 34, the extraction cites p. 32, where Q1.1 begins); source: Kerncurriculum gymnasiale Oberstufe Physik, Hessen 2024, `curricula/DE/Gymnasium/input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf` (SHA-256 `46f3e728b5d9fc6b5901f191247951a4a9d9c3df641afa60ca8b17a2e049813f`); rows as mapped in `curricula/DE/Gymnasium/mapping/DE-HE/upper-secondary/hessen_physics_upper_secondary_source_extraction_to_canonical_physics.review.json` (SHA-256 `b3235257903cb6a0d2228ae13e41d5bfe29054f4413329ea883bdcfa8e142417`). The row belongs to the binding Themenfeld E.3; SkillPilot learns it in E.1 (see the E.1 card). No source decision is open. The velocity of the throw as a vector (`0fee53f2`) is E.3 (U11). |
| What does the unit assume and teach? | U4 assumes the free fall of U2 (`89a8cf15` requires `09029573`) and uniform motion of U1. It teaches the horizontal throw as the superposition of a uniform horizontal and a uniformly accelerated vertical motion with one common time, with an investigation and the path in an $x$-$y$ diagram. Square roots are not in the closure of `89a8cf15`; part B allows estimates. |
| Does the graph work? | Order in all eight views: `89a8cf15`, part B `39f52dcb`, `bcc56921`. Prerequisites: `89a8cf15` requires `09029573`. Part B requires `89a8cf15` and covers none in the catalog. The opening candidate comes first through `HESSEN_E1_CHILD_UNITS` (A5). `report:board-order` lists no finding for this board; the step of the E.1 board „Zwei Bewegungen zugleich -> a4d4efe1“ is an E.1 finding (E.1 card). |
| Is the unit complete? | Opening candidate `2f16e818` „Wo landet der Ball? Zwei Bewegungen entdecken“ with introduction record `candidates/a1-material-physics-e1-two-motions.json` (question „Der Ball verlässt die Tischkante: Wo landet er?“; it resolves the question of the E.1 opening); image pending. Cards: `89a8cf15` 1. Closing: part B `39f52dcb` (15/18; B1x 5, B1y 5, B2 4, B3 4) is kept; author's reading: covers `89a8cf15` by weight (the common time carries 6 BE; without the goal at most 12 of 18), not as a whole claim (the own investigation and the $x$-$y$ trajectory are not asked). No new task is planned for U4. `bcc56921` (second throw exam) leaves the learning path with the personalization and counts for none. Images: second review missing for `89a8cf15`; arrows not applicable. |
| Has a person accepted it? | Part of the E.1 cut; E.1 awaits pedagogical acceptance. B needs two coverage reviewers; the opening is an unreviewed candidate. |
| Have learners tried it? | Not yet. The adult learner trial on Claude is pending for the whole E phase; no learner has seen a lane A candidate. |
| Can a learner complete it in coach chat? | Not tested: nothing of lane A is integrated, so no local connector run and no run through Claude's web interface (`automated-coach-web-ui-e2e`) can reach it before slice A5. The walkthrough must show: the opening and its answer to the E.1 question; an own throw from a table edge filmed at home or the supplied table of B; estimates instead of square roots accepted; B handed in whole. Pending A5. |

## Closing tasks

| Task | Goals (BE) | Pass | Trials | A learner without the goal |
|---|---|---|---|---|
| B `39f52dcb` (kept, released) | `89a8cf15` by weight | 15/18 (83 %) | earlier release evidence of E.1; no new samples in lane A | at most 12 of 18 (author) |

File: `coverage/a1-review-inputs-kept-tasks.md`.

## Open points

- **Whole claim of `89a8cf15`**: if the reviewers require the $x$-$y$ trajectory or the own investigation, U4 needs a task the brief does not plan; the author would add one part to a new task rather than change B.
- **Square roots in B**: B2 (2) must accept an estimate found by trying times in $y = \frac{1}{2} g t^2$ or from the table.
- **Review standard**: see the E.1 card.
