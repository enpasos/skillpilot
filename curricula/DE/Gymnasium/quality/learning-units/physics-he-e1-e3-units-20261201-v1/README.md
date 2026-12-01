# Lane A record · Hessian Physics E.1 to E.3 at the level of the course

Record of P1 lane A (brief `tmp/he-niveau/brief-p1-lane-a.md`, Fable 5.2, 30 November 2026), state on 1 December 2026.
Scope: the mandatory E phase of Physics in the eight Hessian views that hold it (`de-he-gym-physics-{gk,lk}{,-g8,-g9}`,
`de-he-gym-sekii-physics-{gk,lk}`): 13 units, 46 understanding goals. Base commit `4a10b10cbe` (`origin/main` of 30 November 2026). The content was
written in five slices on separate branches, A1 E.1 (`feat/hessen-physik-p1-a1`, `b44aa8bc56`), A2 E.2 forces (`feat/hessen-physik-p1-a2`, `c0b132e6fb`), A3 E.2 conservation (`feat/hessen-physik-p1-a3`, `062367ca96`), A4 E.3 with the quality cards and this file (`feat/hessen-physik-p1-a4`, `8985bd42df`) and A6 with N8 and N13 (`feat/hessen-physik-p1-a6`, `ad38ec78a1`). They are merged unchanged on `feat/hessen-physik-p1` from `origin/main` `d82831cf7b`; the slices wrote disjoint files, so the union has no duplicates and no conflicting versions. Revision 2 of the same day answers the independent review (below).

**Integration (slice A5, 1 December 2026).** The eleven openings and the nine cards are integrated into the catalog, the eight
Hessian views and the E-phase deck; thirteen closing tasks are declared and enter with their release. See the integration
checklist below for what is done and what waits.
The paragraph that follows describes lane A: no byte of an existing goal, task, view, deck or ledger changed there: every opening, task and
card was a candidate, written to the two lane A folders only (`curricula/DE/Gymnasium/assessments/physik/he-e1-e3-units-20261201-v1/`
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

Integrated on branch `feat/hessen-physik-p1-integration` on 1 December 2026 (brief `tmp/he-niveau/brief-a5-integration.md`).
`[x]` done, `[~]` done in part with the reason, `[ ]` not done with the reason. The catalog step is
`app/scripts/applyLearningUnitAssessments.mjs` (closing tasks, from their sources) and
`app/scripts/applyHessePhysicsUnitIntegration.ts` (openings, ledger, arrow usage, APV-201 rows); the views come from
`scripts/generate_hessen_physics_stage_views.py`. Integration evidence: `integration/` (arrow usage rows, applicability
review, material registry successor) and `trials/a5-rescoring.md`.

**Order of E.2 and its closing tasks**

- [x] Each child of E.2 opens with its opening and ends with its closing tasks: U5 N4; U6 N5; U7 N6; U8 `6ba20688`, `d513289a`,
  N7, N8 (N8 regular, nothing is voluntary); U9 the K3 edition directly after `2d3f849e`, N9 after `6affc2ea`, N10 last;
  U10 N12 after `2eecd0e2`, N11 after `1232febe`, N14 in the Leistungskurs views. E.2 opens with `4efac441`, E.3 with
  `1e587f49` (N15 after the circular motion, N16 last). From the member lists of the generator, which places a closing task
  when it is in the catalog and released (`placed_unit_goals`). The applier holds the thirteen tasks back until their release:
  in the catalog as `needs_review` they failed CQR-203 (an active terminal task without released coverage), which took
  Physics to M3, and offered in the views they failed the GoalCard check of `test:physics-assessment-projection`. The
  openings are placed now.
- [~] N13 is not placed: it requires `68c90ba6` of E.3, and its goal `d30fd37b` must stay in E.2 because `72649cf5` and
  `be6d4895` require it; placing N13 would pull the reference frames into E.2 against the E.1 cut. Declared as a unit
  (1.4), the momentum child would then fail R1 for `d30fd37b` (no own task reaches it), and E.2 would fail R3 for
  `be6d4895` (its coverage names a cluster); both stay where they are until the declaration.
- [x] The integrating tasks `68061652`, `22561c66`, `72649cf5`, `be6d4895` stand after the children; once the K3 edition is
  released, the released K3 `e0085acf` stays a target (the W1 index binds the target sets of the ten Hessian views) and
  moves there too, counting for no coverage; until then it closes the derivation in U9 as before. `report:board-order`: no new cycle, backward arrow or E3 finding against `origin/main`.
- [x] Authored order: N7 after `6ba20688` in U8; `b77a7e93` is a preparation in U8, before U11 (N16); N13 see above.
- [ ] Units declared in the views (composition view 1.4): not done. Rule 4 (family) refuses every Grundkurs/Leistungskurs pair,
  because the stage wrappers `physics-sekii-gk` and `physics-sekii-lk` differ by the profile token (the backend merger folds
  them, the validator in `app/src/utils/compositionViewUnits.ts` and `CompositionViewUnits.java` compares raw ids, and
  `testViewLearningUnits.ts` asserts that refusal), and it refuses the owner of `6ba20688` and `d513289a`, which the Sek I
  excerpts place in Jahrgangsstufe 8 while every other view has them in U8. The generator can declare the thirteen units
  from the material promises once one of these is decided (amend rule 4, rename the wrappers, a stand-in node in the Sek I
  excerpts). Until then the thirteen units have their openings by the material binding, as E.1 and the free fall had.
- [x] Part A `ee7d5f3d` stands at the end of U2 beside part D; its bytes are unchanged. Open point: its only `requires` is
  `971beafa`, and the guided order of the free-fall material ends with part D, so in U2 part A is offered as soon as U1 is
  done, before `8aff7aac` and `f6b1d812`, which it also asks for. Adding it to that guided order changes a material the
  planning release of `e4b38061` binds, so it needs a new release review; a `requires` edge needs the cross-Land check.

**Hessian applicability and the applier's default**

- [x] The thirteen closing tasks are `DE-HE` by the declaration `applicability` of the applier (an explicit override); their
  APV-201 rows are written by `applyHessePhysicsUnitIntegration.ts` when they enter the catalog (verified in the simulation).
- [x] The eleven openings keep `DE-HE` with `applicabilityMappingInheritance: boundary`, with an APV-201 row each.
- [x] Practice cluster: E.1 tasks in `65ddd780`, E.2 and E.3 tasks in `424b07df`; the unit is the place in the views.

**Source roles**

- [ ] Preparations and source roles: not changed. Turning `8aff7aac`, `f6b1d812` or `c1c71daa` from a target into a
  preparation changes the target set of a view the W1 index binds; this belongs to the source-tracing conversion of Hesse.
- [x] Nothing is marked or placed as voluntary; the extension candidacy of `4a2bf015` and `d30fd37b` stays on the cards.

**Old result bindings**

- [x] Parts A to D, the planning release of `e4b38061`, the frozen V9 goals and `he-e1-motion-practice.json` keep every byte;
  `check:learning-unit-assessments`, `test:learning-unit-contracts` and `testHessePhysicsGuidedEntryMaterials.ts` pass.
  The registry `curricula/unit-learning-materials.json` gains eleven materials; `integration/material-registry-successor.actual.json`
  continues the two sealed bindings of its bytes (append only).
- [x] `e0085acf` stays released with its results; the K3 edition `367dd1be` has its own id and its own release.
- [x] No task of revision 1 or 2 is released or in the catalog; the applier declares them with `reviewStatus: needs_review`.
- [~] N1, N2 and N3 are not placed: the E.1 section assessment policy (`he-e1-motion-practice.json`, PO decisions of 20 and
  21 November 2026) allows exactly the parts A to D and two other tasks in an E.1 section, and its validator refuses any
  further assessment there. The decision is open: a new E.1 contract revision with N1 to N3 as parts, or a section rule for
  closing tasks of the E.1 children. The three E.1 openings are placed; the counted E.1 positions of the section selections
  change with them (see the backend tests).

**The full chat path**

- [ ] Walkthrough in coach chat: not run. The closing tasks are not released, so the backend offers none of them for grading;
  the local connector run and the run through Claude's web interface follow the release.

**Pins, ledgers and the rest of section 6 of the brief**

- [x] Pins: the W1 index is read goal by goal (decision 5 of 30 November 2026), so only present-state literals change:
  `EXPECTED_COUNTS` (888 now, 901 with the release), the task places and counts in `testPhysicsAssessmentProjection.ts`
  (they follow the release), the generator test, the deck
  test (103 cards), `canonicalGoalCount` and the other Layer-A counts of the transparency inventory.
- [x] Semantic-kind ledger: eleven orientation decisions now, thirteen practice-assessment decisions with the release; current
  fingerprints; arrow usage rows (`integration/directed-quantity-arrows.actual.json`; N7 and N16 will require arrows, and the
  arrow consumer receipt takes them in when they enter).
- [x] Backend: the new openings come before their goals in guided entry (direct entry into a child opens its own
  orientation, decision of 22 November 2026). The test cases that assumed the E.1 parent opening alone now confirm the
  opening of the goal's own child (U1 for the diagram goal and the outstanding prerequisites, U3 for the model goal); the
  direct canonical curriculum without a Hessian view reads the openings of E.2 and E.3 as unit markers, not as subject
  introductions, as it did for E.1; a section selection of E.1 counts three positions more (23 in Sek II, 22 cross-stage);
  the case about the experimental steps of U2 starts after part A (see above). The three new E.1 child materials name the
  E-phase deck like the E.1 material, so their goals keep the deck route in coach chat. One runtime fix: strict individual
  practice took any unit opening on its frontier as the goal's own entry, so after parts C and D the practice of
  `e4b38061` started at the U1 opening and its choice failed with a conflict; now only an opening whose unit holds the goal
  starts its entry, and the opening of a prerequisite's unit is reached through that prerequisite
  (`LearnerService.addIndividualPractice`).
- [x] Decks: nine cards in both language files (94 to 103), goal and card reviews in `canonical-physics-full`, runtime copies.
- [x] Marking: N7, N9, N11 and N14 carry the common marking rules; their samples are rescored in `trials/a5-rescoring.md`.
- [x] Images: the eleven opening images of `16b2796caa` with their QA records, and the revision-2 alternative texts.
- [x] Smaller items: the label of U8 names the balance of forces instead of the incline; `AGENTS.md` and `CLAUDE.md` name the
  openings. The management summary entry is the coordinator's.

## Release step (open)

The thirteen closing tasks are declared in the applier with `reviewStatus: needs_review` and held out of the catalog and the
views. After the two
markers on the revision-2 and A5 samples and the two coverage reviewers per closing task: set
`viewUnitAssessments.reviewStatus` to `released` in `app/scripts/applyLearningUnitAssessments.mjs`; run (from `app/`) the
applier with `--write`, `npx tsx scripts/applyHessePhysicsUnitIntegration.ts --write`, the generator
`scripts/generate_hessen_physics_stage_views.py --write` and `--write --duration-views` (this places the tasks), `python3 -B scripts/write_hessen_physics_reference_place_successor.py` from the repository root (the new view bytes and
added goals),
`npx tsx scripts/writeHessePhysicsArrowReceipts.ts`; set the released terminal count in
`app/scripts/testPhysicsGoalBookInputs.ts` from 111 to 124 (CQR-203) and `EXPECTED_COUNTS` to 267 and 901; update
`canonicalGoalCount` (6724) in `docs/legal/ai-transparency-inventory.json`; regenerate `quality:memory-card-review:report:all` and
`quality:curriculum-status`. A local simulation of the released state passed `test:physics-assessment-projection`, the
generator tests, the deck and card checks and kept Physics at M7.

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
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/integration/applicability-review.actual.json` | A5 | APV-201 review of the eleven openings and thirteen closing tasks (Hesse only) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/integration/arrow-consumers.successor.actual.json` | A5 | current arrow consumer receipt (A2, W1 and N7, N16) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/integration/directed-quantity-arrows.actual.json` | A5 | arrow usage rows of the new goals and the changed clusters |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/integration/k4-current-offer.successor.actual.json` | A5 | current K4 offer receipt |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/integration/material-registry-successor.actual.json` | A5 | successor of the material registry (eleven materials appended) |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/integration/reference-place-successor.actual.json` | A5 | successor of the V1 reference places: added unit goals, four moved references, current view bytes |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a5-n11-answers.md` | A5 | N11-07r, the borderline sample with its working |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a5-n9-answers.md` | A5 | N9-06r, the borderline sample with its working |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a5-n7-author-scores.json` | A5 | sealed author scores under the common marking rules |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a5-n9-author-scores.json` | A5 | sealed author scores under the common marking rules |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a5-n11-author-scores.json` | A5 | sealed author scores under the common marking rules |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a5-n14-author-scores.json` | A5 | sealed author scores under the common marking rules |
| `quality/learning-units/physics-he-e1-e3-units-20261201-v1/trials/a5-rescoring.md` | A5 | rescoring of N7, N9, N11 and N14, old and new scores |
