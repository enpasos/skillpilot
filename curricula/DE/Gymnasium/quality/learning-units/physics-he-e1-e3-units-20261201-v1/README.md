# Lane A record · Hessian Physics E.1 to E.3 at the level of the course

Record of P1 lane A (brief `tmp/he-niveau/brief-p1-lane-a.md`, Fable 5.2, 30 November 2026), state on 1 December 2026.
Scope: the mandatory E phase of Physics in the eight Hessian views that hold it (`de-he-gym-physics-{gk,lk}{,-g8,-g9}`,
`de-he-gym-sekii-physics-{gk,lk}`): 13 units, 46 understanding goals. Base commit `4a10b10cbe` (`origin/main` of 30 November 2026). The content was
written in five slices on separate branches, A1 E.1 (`feat/hessen-physik-p1-a1`, `b44aa8bc56`), A2 E.2 forces (`feat/hessen-physik-p1-a2`, `c0b132e6fb`), A3 E.2 conservation (`feat/hessen-physik-p1-a3`, `062367ca96`), A4 E.3 with the quality cards and this file (`feat/hessen-physik-p1-a4`, `8985bd42df`) and A6 with N8 and N13 (`feat/hessen-physik-p1-a6`, `ad38ec78a1`). They are merged unchanged on `feat/hessen-physik-p1` from `origin/main` `c9f0ce3f02`; the slices wrote disjoint files, so the union has no duplicates and no conflicting versions. Revision 2 of the same day answers the independent review (below).

**Nothing here is integrated.** No byte of an existing goal, task, view, deck or ledger changed: every opening, task and
card is a candidate, written to the two lane A folders only (`curricula/DE/Gymnasium/assessments/physik/he-e1-e3-units-20261201-v1/`
and this folder). The task sources parse with `readLearningUnitAssessmentSource`; every new text writes its formulas in TeX
(`formula_findings` returns nothing); every new task has a pass mark of at most 85 percent in whole points and protects
each covered goal by its weight, $\text{points}(g) > \text{max} - \text{pass}$; every task, solution and card was read against
`npm --prefix app run knowledge-context -- <goalId> --full` of each covered goal, recorded per term in `coverage/`.
Nothing is named, placed or marked voluntary.

## Revision 2 after the independent review

The independent Codex review of the merged record (`tmp/e1-handover/reviews/he-p1/review.md`, verdict "mit Änderungen
übernehmen") asked for changes in nine rows. Revision 2 makes them in these two folders; `coverage/r2-review-rework.md`
answers the review row by row with the protection tables, the knowledge-context reading and the bindings of every task
source, and `trials/r2-rescoring.md` rescores the 13 sample answers whose pass decision depended on the marker.

- **Central performance (N2, N4, N10, N12) and readings (N5, N6):** each now binds four BE to the goal the review named,
  so a learner without it reaches at most 16 of 20; pass marks stay at 17 of 20.
- **K3:** a new edition of `e0085acf` (`a3-k3-kinetische-energie-herleiten.md`, id `367dd1be`, 12 BE, pass 10) binds the
  bridge from the work to the kinetic energy and the derivation to three criteria each; `e0085acf` stays unchanged.
- **Marking:** three common rules (visible working, reasons and cross references, follow-on errors) in every changed
  task; old and new scores of the 13 disputed answers; revision-2 sample sets with sealed author scores keep the four
  kinds of sample for every changed task.
- **Measuring:** N1, N2 and N12 claim the evaluation and model checking of supplied data; the own measurements are home
  investigations of the learning phase, credited only where the learner made them. Part B claims the analysis only.
- **Prerequisites:** N7 requires `6ba20688`, N13 `68c90ba6`, N16 `b77a7e93` (declarations and quality cards).
- **Part A:** decision on the U1 card, move instead of reweight.
- **N8 and N13:** SkillPilot's own, candidates for extensions; every quality card names the Land attribution.
- **A3 card, alternative texts:** the card names the straight, central elastic collision; the eleven opening images have
  alternative texts that describe the drawn images.
- **N3** is no longer conditional; its times are accurate to $\pm 0{,}02\,\mathrm s$.

## What lane A delivered per unit

| Unit | Structure node | Goals | Opening | New closing tasks | Kept tasks for review | New cards | Source decisions | Card |
|---|---|---:|---|---|---|---|---|---|
| E.1 | `physics-e1-motion` | – | `a4d4efe1` (exists) | – | parts A to D sit in the children | – | – | [a4-e1](quality-cards/a4-e1-quality.md) |
| U1 | `physics-e1-uniform-motion` | 3 | `d848a3f7` | N1 (20, pass 17) | A `ee7d5f3d` | `ce431132`, `bf8517a9` | – | [a4-u1](quality-cards/a4-u1-quality.md) |
| U2 | `physics-e1-accelerated-and-free-fall` | 7 | `b4e95dce` (exists) | N2 (20, pass 17) | D `f13ca187` | `e0004439`, `f6b1d812` | `8aff7aac`, `f6b1d812` preparations | [a4-u2](quality-cards/a4-u2-quality.md) |
| U3 | `physics-e1-air-and-vacuum` | 2 | `a8ed16f6` | N3 (12, pass 10) | C `c933b7d2` | `d9a6ea85` | `d9a6ea85` carried | [a4-u3](quality-cards/a4-u3-quality.md) |
| U4 | `physics-e1-two-motions` | 1 | `2f16e818` | – | B `39f52dcb` | – | – | [a4-u4](quality-cards/a4-u4-quality.md) |
| E.2 | `physics-e2-newton-and-conservation` | – | `4efac441` | – | – (four integrating tasks count for none) | – | – | [a4-e2](quality-cards/a4-e2-quality.md) |
| U5 | `physics-e2-inertia` | 3 | `a470456b` | N4 (20, pass 17) | – | – | – | [a4-u5](quality-cards/a4-u5-quality.md) |
| U6 | `physics-e2-force-mass-acceleration` | 2 | `7d956a48` | N5 (20, pass 17) | – | `5f289cdc` | – | [a4-u6](quality-cards/a4-u6-quality.md) |
| U7 | `physics-e2-force-and-counterforce` | 2 | `e831c4f3` | N6 (20, pass 17) | – | – | – | [a4-u7](quality-cards/a4-u7-quality.md) |
| U8 | `physics-e2-several-forces` | 3 | `1e8447ae` | N7 (20, pass 17); N8 (20, pass 17) waits as an extension candidate | `d513289a` | – | `4a2bf015` own, extension candidate; `5fd45dbc` E.4 only | [a4-u8](quality-cards/a4-u8-quality.md) |
| U9 | `physics-e2-energy` | 7 | `c25dd416` | N9, N10 (20, pass 17); K3 edition (12, pass 10) | `e0085acf` (replaced by the K3 edition) | – | `c1c71daa` preparation | [a4-u9](quality-cards/a4-u9-quality.md) |
| U10 | `physics-e2-momentum` | 9 | `0df4a2dd` | N11, N12, N14 LK (20, pass 17); N13 (20, pass 17) waits as an extension candidate | – | `2eecd0e2`, `d30fd37b` | `d30fd37b` own, extension candidate; four goals without a reviewed row | [a4-u10](quality-cards/a4-u10-quality.md) |
| U11 | `he-physics-topic-287739a3-…` | 7 | `1e587f49` | N15, N16 (20, pass 17) | – | `0fee53f2` | `0fee53f2` carried | [a4-u11](quality-cards/a4-u11-quality.md) |

**Totals.** 11 new openings with their introduction records (E.2, U1, U3, U4, U5 to U10 and U11; E.1 and U2 have theirs). 16 new closing tasks (N1 to N16) and the K3 edition, all candidates with their declarations in the `candidates/a*-tasks.json` or `a1-assessment-declarations.json` files; N8 and N13 wait for their source decision. 87 sample answers of revision 1 with sealed author scores, blind-marked by two Codex markers, and the revision-2 sample sets of the 13 changed tasks with sealed author scores (`trials/r2-*`). 9 new cards, one for every goal that had none: the E-phase deck grows from 94 to 103 cards, the 46 goals from 40 cards to 49. 7 source notes with a proposed decision each (`d9a6ea85`, `8aff7aac`, `f6b1d812`, `4a2bf015`, `c1c71daa`, `d30fd37b`, `0fee53f2`), review inputs for the six kept tasks A, B, C, D, `d513289a` and `e0085acf`, and 13 quality cards.

## Coverage of the 46 understanding goals

| Closing evidence | Goals |
|---|---|
| A new task (38) | N1 `ce431132`, `971beafa`, `bf8517a9` · N2 `e0004439`, `f6b1d812`, `8aff7aac`, `09029573` · N3 `d9a6ea85` · N4 `31a2ef52`, `32b896b9`, `00245a43` · N5 `a94cfe1c`, `5f289cdc` · N6 `ad984bb6`, `a0aaedcb` · N7 `5fd45dbc` · N9 `c1c71daa`, `7eeff2de`, `6affc2ea` · N10 `94784e0a`, `91c49019`, `253a71d2` · N11 `53afbda1`, `839ecc8f`, `e790de73`, `1232febe` · N12 `d168ae5d`, `0da13365`, `2eecd0e2` · N14 `f524f05c` (LK) · N15 `ec7a0a68`, `e918b31f`, `accb1d9e`, `e2da5eec` · N16 `68c90ba6`, `0fee53f2`, `39b2a0c4` · K3 edition `2d3f849e` (in place of `e0085acf`) |
| A kept task only (6) | D `e4b38061` (reviewed 24 November 2026), `1e459a1b`, `262f807a` (weighted parts only, the review finds) · C `d6dc0e02` · B `89a8cf15` (the analysis of the throw only) · `d513289a` `6ba20688` |
| Waiting for the source decision (2) | `4a2bf015` (N8), `d30fd37b` (N13): SkillPilot's own goals, candidates for elective extensions |

Part A counts for no coverage in U1 (decision on the U1 card); part C does not ask for the vacuum, so N3 closes `d9a6ea85`. N1, N2 and N12 claim the evaluation of supplied data, not an own measurement (revision 2).
The E.1 parts B, C and D, `68061652`, `22561c66`, `72649cf5`, `be6d4895` and `8320bb17` stay as they are; `f41e4e30`,
`bcc56921` and `c6e2942d` move only with the new personalization and count for no coverage.

## Open points for the coverage reviewers and for slice A5

One list for the whole record; each quality card repeats the points of its unit with the slice's wording. **Status after revision 2:** the review and revision 2 settle items 2 and 3 (A moves, N3 closes `d9a6ea85`), 4 (B claims the analysis only), 6 (K3 edition), 8 (confirmed as SkillPilot's own), 14 and 15 (N13 requires `68c90ba6`, N16 `b77a7e93`), 17 (N2 binds four BE to `09029573` without row 8 (a)), 18 (supplied data evidence the evaluation only) and, for revision 1, 20; see `coverage/r2-review-rework.md`. The other items stay open.

**Kept tasks and the review standard**

1. **One standard for kept and new tasks** (A1): by the whole claim, as on 24 November, parts A to D leave the whole claims of `89a8cf15`, `1e459a1b` and `262f807a` open and the brief plans no task for them; by weight, A to D cover `971beafa`, `89a8cf15`, `d6dc0e02`, `e4b38061`, `1e459a1b`, `262f807a`.
2. **Part A cannot close U1** (A1): A4 (4 BE) tests `8aff7aac` and A2 uses reading limits of `f6b1d812`, both U2; with U1 alone a learner reaches at most 13 of 17. N1 is U1's closing task.
3. **Part C reasons with forces of E.2** (A1): C3 argues with a similar air force and a stronger effect on a smaller mass; Newton's first axiom and the weight are not secured at C. If a qualitative answer does not earn C3 fully, only a new edition with its own id repairs it; N3 is conditional on this review.
4. **Part B** (A1): square roots are not in the closure of `89a8cf15`; B2 must accept an estimate. The $x$-$y$ trajectory and the own investigation of `89a8cf15` are not asked.
5. **`d513289a`** (A2): third axiom in step A, second axiom behind the rule of steps C and D, signed velocities, half points, level of the course.
6. **`e0085acf`** (A3): „kinetic energy“ named while `7eeff2de` is not secured, a presupposed energy formula, half points, Unicode formula text, one derivation of 12 points at 83 percent; its release scope said „Not a closing check for a child unit“.

**Source decisions** (for row 1 of the quality cards and the source-tracing conversion of Hesse; no mapping file changes in lane A)

7. **`c1c71daa` as a preparation in Hesse** (A3): no KCGO row, needed by `2d3f849e`, `94784e0a` and `1730c01d`; in the views a `goalEntry` with `projectionRole: prerequisiteOnly` and `acquisitionPlacement: true` in U9, set by A5 through `HESSEN_E2_CHILD_UNITS`, with its closing evidence kept in N9.
8. **`4a2bf015` and `d30fd37b` as extension candidates** (A2, A3): no Hessian row and no official target needs them; N8 and N13 wait; the base tasks `7c0b94b9` (requires `4a2bf015`), `72649cf5` and `be6d4895` (require `d30fd37b`) need the rule for base tasks that require extension content; the U8 opening names braking distances while `4a2bf015` stays.
9. **`5fd45dbc` whose only Hessian row is E.4** (A2): E.4 „Reibung“ (p. 31) lies outside the binding Themenfelder 1 to 3 (p. 30); base or extension is open, and `e2da5eec` (E.3) requires it.
10. **`d9a6ea85`** (A1): carried, free-fall row with „Vernachlässigung der Reibung“ as second witness. **`8aff7aac`, `f6b1d812`** (A1): preparations of `09029573`, in addition carried by competence E7 (p. 23); whether competence rows count is for the conversion.
11. **`0fee53f2`** (A4): carried by the E.3 rows „Bezugssysteme, Superpositionsprinzip“ and „waagerechter Wurf“ together; it was not split from the throw text, and the throw row alone names only the trajectory. This differs from section 4 of the brief.
12. **Four goals without a reviewed row, not in the brief** (A4): `53afbda1`, `e790de73`, `1232febe`, `f524f05c`. The KCGO has no impulse, crumple zone or traffic row; only the legacy mapping links three of them, `53afbda1` none. `839ecc8f` requires `53afbda1`; no official target requires `1232febe` or `f524f05c`.

**Catalog findings for subject review** (AGENTS.md §2.5: findings, never repairs)

13. `94784e0a` requires neither `7eeff2de` nor `6affc2ea`; `0da13365` and `2eecd0e2` do not require `7eeff2de` (A3). N10 and N12 bridge this through their own `requires`.
14. `d30fd37b` changes frames, but `68c90ba6` and `00245a43` are not in its closure (A3).
15. N16 draws velocity arrows without `b77a7e93` in its closure, relying on `68c90ba6` (A4); decide whether N16 requires `b77a7e93`, as `4ea1b93f` does.
16. Square roots of non-squares rest on „Satz des Pythagoras anwenden“; „Quadratwurzeln definieren und schätzen“ is in no closure (A1 for B, A3 for N10).

**Tasks: marking and protection** (details in the coverage records)

17. **N2 row 8 (a)** (A1): if it counts for `262f807a`, `09029573` keeps exactly 3 protected BE and is not protected.
18. **Supplied data and experimental goals** (A1, A3): N1, N2 and N12 offer supplied data beside an own measurement; the coverage review decides whether supplied data evidence `ce431132`, `09029573` and `d168ae5d` (on 13 November it did not for `09029573`). Marker trials with own data are still to do.
19. Narrow margins named by the authors: `31a2ef52` in N4, `a94cfe1c` in N5, `6affc2ea` in N9, the condition of `91c49019` in N10, `53afbda1` in N11, `2eecd0e2` in N12, the two errors of N14-04; in N15 the supplied pieces of the derivation; in N16 the Coriolis path and the direction in part 1.
20. Two independent markers per new task on its sample answers (without the sealed author scores) and two coverage reviewers per closing task, new or kept; one independent review of the whole package (Codex).

Items 21 to 27 (integration) are folded into the checklist below.

## Integration checklist (slice A5)

The integration step ticks every line before a catalog or view change is committed; the items 21 to 27 of revision 1
are folded in. Nothing on this list is done in lane A.

**Order of E.2 and its closing tasks**

- [ ] Each child of E.2 opens with its opening and ends with its closing tasks: U5 N4; U6 N5; U7 N6; U8 `6ba20688` with
  `d513289a`, then N7 (N8 only inside the extension of `4a2bf015`); U9 N9, the K3 edition directly after `2d3f849e`, N10;
  U10 N11, N12, N14 (Leistungskurs views only; N13 only inside the extension of `d30fd37b`). Openings come from the member
  lists of `scripts/generate_hessen_physics_stage_views.py` (`HESSEN_E1_CHILD_UNITS`, `HESSEN_E2_CHILD_UNITS`, the E.2
  node for `4efac441`, a new placement for `1e587f49` in E.3), never by hand.
- [ ] The integrating tasks `68061652`, `be6d4895`, `22561c66` and `72649cf5` stand after the children they integrate;
  they count for no coverage. Today they stand before (three steps of the closing rule without an arrow, four implied
  arrows): fix the order, then run `npm --prefix app run report:board-order` and check that every opening is read as an
  opening, not as a closing goal (today the E.1 opening `a4d4efe1` is read as one).
- [ ] The authored order satisfies E3 for the actual demand of the new tasks: N7 needs `6ba20688` in U8; N16 needs
  `b77a7e93`, a preparation in the Hessian views that must be placed before U11; N13 needs `68c90ba6` of U11, so an
  extension holding N13 stands after it.
- [ ] The units are declared in the eight Hessian views, not in the catalog: composition view 1.4 (on `main` since
  30 November 2026) puts `learningUnit: {promise, promiseEn, revision}` on the structure nodes of E.1 to E.3 and
  `learningUnitCoverage` at the root (`contracts/composition-view/v1.4/README.md`); the promises come from the
  introduction records, and `validate:composition-views` checks the rules connected, opening, one place and family.
- [ ] Part A `ee7d5f3d` moves in the views to the end of U2, beside part D, after `8aff7aac` and `f6b1d812` (U1 card);
  its bytes do not change.

**Hessian applicability and the applier's default**

- [ ] `app/scripts/applyLearningUnitAssessments.mjs` sets `applicability.jurisdiction` to the union of the required
  goals' Länder (`applicabilityFromRequires: true`): N1 to N16 and the K3 edition would become applicable in all 16
  Länder (N13 in 15) although they are placed in Hesse only. Declare them `DE-HE` like parts A to D, by a declaration
  field the applier honours, and add a reviewed row per task to `docs/qa-ci/applicability-accepted-warnings.json`;
  without it `CQR-501` drops Physics from M7 to M4.
- [ ] The eleven openings keep `DE-HE` with `applicabilityMappingInheritance: boundary`, as in the candidates.
- [ ] Practice cluster: A1 proposes the E.1 cluster `65ddd780`, A2 to A6 the cluster „Übungen E-Phase“ `424b07df`;
  decide one rule and the unit that owns each task.

**Source roles**

- [ ] Regular Hessian targets only where a row carries them. Preparations: `8aff7aac`, `f6b1d812` (of `09029573`),
  `c1c71daa` (`prerequisiteOnly` with `acquisitionPlacement: true` in U9). Carried by a related row: `d9a6ea85`,
  `0fee53f2`. SkillPilot's own and extension candidates: `4a2bf015` (N8), `d30fd37b` (N13), with the tasks `7c0b94b9`,
  `72649cf5`, `be6d4895` that require them in the base. Open: `5fd45dbc` (only E.4), the four goals of U10 without a
  reviewed row (`53afbda1`, `e790de73`, `1232febe`, `f524f05c`). The openings are SkillPilot's own orientation.
- [ ] Nothing is marked or placed as voluntary; the extension candidates wait for the personalization.

**Old result bindings**

- [ ] Parts A to D, `e4b38061`'s planning release and the frozen V9 goals keep every byte; the E.1 assessment contract
  (`materials/physics/he-e1-motion-practice.json`), `contentGoalIds`, the part and planning-release fingerprints and
  `curricula/unit-learning-materials.json` are checked with `check:learning-unit-assessments`,
  `test:learning-unit-contracts` and `checkHesseE1Preview.mjs`.
- [ ] `e0085acf` stays released with its results; the K3 edition has its own id, so no K3 result counts for it, and
  `e0085acf` counts for no coverage once the edition closes `2d3f849e`. The edition needs its own release (the K3 release
  scope said "not a closing check for a child unit").
- [ ] No task of revision 1 was released; revision 2 replaces it before any result exists.
- [ ] New tasks and openings in E.1 change the counted E.1 positions of the section selections (20 in the Sek II view,
  19 cross-stage in `CLAUDE.md` and `AGENTS.md`); replay stored E.1 and E.2 plans (`LearnerPlanningScopeServiceTest`,
  the plan replay test) and update the numbers with the Product Owner's knowledge.

**The full chat path**

- [ ] One walkthrough per unit, E.1 to E.3, in coach chat without a Cockpit visit: the opening; learning with the home
  investigations the closing tasks no longer credit (U1 a filmed walk, U2 a slow-motion drop, U4 a ball rolled off a
  table, U10 a collision of two toy cars; supplied data where the learner cannot measure); the cards released only after
  their goals; each closing task handed in whole and graded by the backend (exam flow of 29 November 2026); local
  connector run, then the run through Claude's web interface (`automated-coach-web-ui-e2e`).

**Pins, ledgers and the rest of section 6 of the brief**

- [ ] The W1 successor chain before any catalog or view change; the semantic-kind ledger (eleven orientation goals,
  seventeen tasks with the K3 edition), `EXPECTED_COUNTS`, `testPhysicsAssessmentProjection.ts`, the terminal-task list,
  `canonicalGoalCount`, the arrow receipts in `scripts/config/physics-arrow-current-receipts.json`, the generator `--check`
  runs, `validate:composition-views`, the decks (94 cards pinned in `testHessePhysicsFlashcardActions.ts`, 103 after the
  nine new cards, with card reviews), the backend classes, `scripts/check_exam_pass_marks.py --base`,
  `scripts/check_course_formulas.py`, `quality:curriculum-status:check` and the curriculum job of `run_ci.sh`.
- [ ] Marking: whether N7, N9, N11 and N14 take the common marking rules of revision 2 (needs a rescoring of their
  samples); two markers on the revision-2 samples and two coverage reviewers on the changed tasks before release.
- [ ] Images: the eleven opening images from `feat/hessen-physik-p1-zielbilder` with the alternative texts of these
  candidates; the 20 existing goal images that the review asks to replace (`existing-images/bericht.md`) come from Codex.
- [ ] Smaller items: the label of U8 still names the incline; the E.1 assessment contract names six views, its material
  eight; a second introduction for the four Leistungskurs views of U10 is possible; the U8 opening drops its traffic
  sentence if `4a2bf015` moves; `AGENTS.md` §2.4 and `CLAUDE.md` say that only "Freier Fall schwerer Kugeln" has its own
  opening; the management summary gets its entry at integration.

## File index

Paths relative to `curricula/DE/Gymnasium/`; the slice is the file name's prefix (`a1-` to `a6-`); `r2-` files belong to revision 2 of 1 December 2026, which also changed files of the slices in place (see `coverage/r2-review-rework.md`).

| File | Slice | Content |
|---|---|---|
| `assessments/physik/he-e1-e3-units-20261201-v1/a1-n1-gang-im-flur.md` | A1 | task source N1 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a1-n2-fall-im-zeitlupenvideo.md` | A1 | task source N2 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a1-n3-kugel-und-feder.md` | A1 | task source N3 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a2-n4-traegheit.md` | A2 | task source N4 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a2-n5-kraft-masse-beschleunigung.md` | A2 | task source N5 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a2-n6-kraft-gegenkraft.md` | A2 | task source N6 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a2-n7-reibung.md` | A2 | task source N7 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a3-k3-kinetische-energie-herleiten.md` | revision 2 | task source of the K3 edition |
| `assessments/physik/he-e1-e3-units-20261201-v1/a3-n10-energieerhaltung.md` | A3 | task source N10 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a3-n11-impuls-und-kraftstoss.md` | A3 | task source N11 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a3-n12-stoesse.md` | A3 | task source N12 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a3-n14-impulserhaltung-herleiten.md` | A3 | task source N14 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a3-n9-arbeit-und-energieformen.md` | A3 | task source N9 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a4-n15-kreisbewegung-kurvenfahrt.md` | A4 | task source N15 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a4-n16-bezugssysteme-wurf-scheinkraefte.md` | A4 | task source N16 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a6-n13-schwerpunktsystem.md` | A6 | task source N13 |
| `assessments/physik/he-e1-e3-units-20261201-v1/a6-n8-sicherheitsabstaende.md` | A6 | task source N8 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/README.md` | A4 | this file |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a1-assessment-declarations.json` | A1 | task declarations with hashes and protection |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a1-cards.de.json` | A1 | card candidate(s) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a1-cards.en.json` | A1 | card candidate(s) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a1-material-physics-e1-air-and-vacuum.json` | A1 | introduction record (material schema v4) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a1-material-physics-e1-two-motions.json` | A1 | introduction record (material schema v4) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a1-material-physics-e1-uniform-motion.json` | A1 | introduction record (material schema v4) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a1-openings.json` | A1 | opening candidates |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a2-card-5f289cdc.json` | A2 | card candidate(s) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a2-intro-physics-e2-force-and-counterforce.json` | A2 | introduction record (material schema v4) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a2-intro-physics-e2-force-mass-acceleration.json` | A2 | introduction record (material schema v4) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a2-intro-physics-e2-inertia.json` | A2 | introduction record (material schema v4) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a2-intro-physics-e2-newton-and-conservation.json` | A2 | introduction record (material schema v4) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a2-intro-physics-e2-several-forces.json` | A2 | introduction record (material schema v4) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a2-openings.json` | A2 | opening candidates |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a2-tasks.json` | A2 | task declarations with hashes and protection |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a3-card-2eecd0e2.json` | A3 | card candidate(s) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a3-card-d30fd37b.json` | A3 | card candidate(s) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a3-intro-physics-e2-energy.json` | A3 | introduction record (material schema v4) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a3-intro-physics-e2-momentum.json` | A3 | introduction record (material schema v4) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a3-openings.json` | A3 | opening candidates |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a3-tasks.json` | A3 | task declarations with hashes and protection |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a4-card-0fee53f2.json` | A4 | card candidate(s) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a4-intro-he-physics-topic-287739a3.json` | A4 | introduction record (material schema v4) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a4-openings.json` | A4 | opening candidates |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a4-tasks.json` | A4 | task declarations with hashes and protection |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/candidates/a6-tasks.json` | A6 | task declarations with hashes and protection |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a1-new-task-checklist.md` | A1 | rules ticked and knowledge-context reading for N1 to N3 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a1-review-inputs-kept-tasks.md` | A1 | review input for parts A, B, C, D |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a2-d513289a-review-input.md` | A2 | review input for the kept task |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a2-n4.md` | A2 | coverage record |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a2-n5.md` | A2 | coverage record |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a2-n6.md` | A2 | coverage record |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a2-n7.md` | A2 | coverage record |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a3-e0085acf-review-input.md` | A3 | review input for the kept task |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a3-n10.md` | A3 | coverage record |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a3-n11.md` | A3 | coverage record |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a3-n12.md` | A3 | coverage record |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a3-n14.md` | A3 | coverage record |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a3-n9.md` | A3 | coverage record |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a4-n15.md` | A4 | coverage record |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a4-n16.md` | A4 | coverage record |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a6-n13.md` | A6 | coverage record |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/a6-n8.md` | A6 | coverage record |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/coverage/r2-review-rework.md` | revision 2 | answers to the independent review, protection, knowledge context, bindings of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a1-source-notes.md` | A1 | source note with the proposed decision |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a2-source-note-4a2bf015.md` | A2 | source note with the proposed decision |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a3-source-note-c1c71daa.md` | A3 | source note with the proposed decision |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a3-source-note-d30fd37b.md` | A3 | source note with the proposed decision |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-e1-quality.md` | A4 | quality card |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-e2-quality.md` | A4 | quality card |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-source-note-0fee53f2.md` | A4 | source note with the proposed decision |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-u1-quality.md` | A4 | quality card |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-u10-quality.md` | A4 | quality card |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-u11-quality.md` | A4 | quality card |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-u2-quality.md` | A4 | quality card |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-u3-quality.md` | A4 | quality card |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-u4-quality.md` | A4 | quality card |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-u5-quality.md` | A4 | quality card |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-u6-quality.md` | A4 | quality card |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-u7-quality.md` | A4 | quality card |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-u8-quality.md` | A4 | quality card |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/quality-cards/a4-u9-quality.md` | A4 | quality card |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a1-n1-author-scores.md` | A1 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a1-n1-samples.md` | A1 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a1-n2-author-scores.md` | A1 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a1-n2-samples.md` | A1 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a1-n3-author-scores.md` | A1 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a1-n3-samples.md` | A1 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a2-n4-answers.md` | A2 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a2-n4-author-scores.json` | A2 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a2-n5-answers.md` | A2 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a2-n5-author-scores.json` | A2 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a2-n6-answers.md` | A2 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a2-n6-author-scores.json` | A2 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a2-n7-answers.md` | A2 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a2-n7-author-scores.json` | A2 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a3-n10-answers.md` | A3 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a3-n10-author-scores.json` | A3 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a3-n11-answers.md` | A3 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a3-n11-author-scores.json` | A3 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a3-n12-answers.md` | A3 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a3-n12-author-scores.json` | A3 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a3-n14-answers.md` | A3 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a3-n14-author-scores.json` | A3 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a3-n9-answers.md` | A3 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a3-n9-author-scores.json` | A3 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a4-n15-answers.md` | A4 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a4-n15-author-scores.json` | A4 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a4-n16-answers.md` | A4 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a4-n16-author-scores.json` | A4 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a6-n13-answers.md` | A6 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a6-n13-author-scores.json` | A6 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a6-n8-answers.md` | A6 | sample answers |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a6-n8-author-scores.json` | A6 | sealed author scores |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-k3-answers.md` | revision 2 | sample answers of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-k3-author-scores.json` | revision 2 | sealed author scores of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n1-answers.md` | revision 2 | sample answers of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n1-author-scores.json` | revision 2 | sealed author scores of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n10-answers.md` | revision 2 | sample answers of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n10-author-scores.json` | revision 2 | sealed author scores of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n12-answers.md` | revision 2 | sample answers of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n12-author-scores.json` | revision 2 | sealed author scores of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n13-author-scores.json` | revision 2 | sealed author scores of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n15-author-scores.json` | revision 2 | sealed author scores of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n16-answers.md` | revision 2 | sample answers of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n16-author-scores.json` | revision 2 | sealed author scores of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n2-answers.md` | revision 2 | sample answers of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n2-author-scores.json` | revision 2 | sealed author scores of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n3-answers.md` | revision 2 | sample answers of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n3-author-scores.json` | revision 2 | sealed author scores of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n4-answers.md` | revision 2 | sample answers of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n4-author-scores.json` | revision 2 | sealed author scores of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n5-author-scores.json` | revision 2 | sealed author scores of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n6-answers.md` | revision 2 | sample answers of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n6-author-scores.json` | revision 2 | sealed author scores of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n8-answers.md` | revision 2 | sample answers of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-n8-author-scores.json` | revision 2 | sealed author scores of revision 2 |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/r2-rescoring.md` | revision 2 | rescoring of the disputed sample answers, old and new scores |
