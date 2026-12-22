# Acceptance · Lineare Abbildungen, ihre Matrizen und ein Basiswechsel

| | |
|---|---|
| Block | Lineare Abbildungen, ihre Matrizen und ein Basiswechsel (`e55e49e3-f9de-5fe1-8461-81012eaeb083`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:8502fd17a4bedfe51aad7374694a3f79982b702df03c3e479a72fc7e6327fc51` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u14-transformations-path-2026-12-21.md` `sha256:35bc6de814a299d80470775bf8cfa7be279954dcf3b517161585226fe73d1435`, `u14-transformations-level-2026-12-21.md` `sha256:36b4f84e59a325c4941d5d9c0524062b9aa5ba62c78f7d53296b4eaaf754c5fe`, `u14-transformations-chat-manual.json` `sha256:d139415059b1d7c9e049e9c2223fdaa744f2a46885d0bcac0eb46062bfde11dc`, `u14-transformations-chat-autopilot.json` `sha256:8ede807febcc6852a3161f1d526c8352d57d016f69c1ed3f55ffb6bf19553322` |

The reader’s answers follow unedited.

## Answer

# Review of u14-transformations ("Lineare Abbildungen, ihre Matrizen und ein Basiswechsel") against M9

All digests (content, prior knowledge, task, rubric and receipt fingerprint) agree across the path reading, the level reading, the criterion-2 report and both chat records. The two chat records were made on different backend commits and harness script versions, but on the same content (see the remarks).

## 1. One idea
The big question is how a map becomes a matrix and what the basis changes. Goal 1 covers linearity and determination by basis images, including consistency of dependent data. Goal 2 builds the column rule, application, kernel and rank, composition, the change of basis (B = W⁻¹AW, B = Z⁻¹AW, similarity, eigenbasis) and the coordinate change. The dependence runs one way only: nothing in goal 1 uses goal 2. The prior-knowledge items (similarity, diagonalisation, matrix spaces) are all secured earlier. Goal 2 is heavy, but the thread is coherent from the question to independent use.

## 2. Both editions
I compared goals, examples, images, lecture lists, closing task, model solution, all 20 scoring steps, the 7 performances, the cards and the prior-knowledge numbers. Call 3's verdict holds: no divergence in teaching content, numbers, caps or conditions. The one difference I found is the title of the enclosing part in the English header. It reads "Part III · Eigenvalues at work, the SVD and changes of basis", against the German "Eigenwerte, Singulärwerte und Basiswechsel". It is course-level metadata outside the block's learner text and I treat it as a note.

## 3. Closing task

### Recomputation
I recomputed every number of the model solution and found no error:
- Coordinates (3, −1), T(2,7) = (7,11,−1), and the matrix with rows (0,1), (2,1), (3,−1).
- F(4,1) = (2,6) against (3,6), and F(4+t, 1+2t) = (2+2t, 6+t).
- M with rows (20,−4,−15,3) and (−5,1,5,−1), the values (82,−23) and (13,−10), and the kernel basis [[1,5],[0,0]], [[0,0],[1,5]].
- The composite row (10,−2,−5,1).
- B = [[−1,10],[3,−2]], (17,5), trace −3 and determinant −28, eigenpairs (3,1) and (2,−3), diag(4,−7), [[5,−1],[4,−1]], and (7,−2).

The point shares add up: 9.75 + 5 + 5.25 = 20, and every 4-point step splits correctly. Each ceiling recomputes as 20 − steps + partial points.

### Counterexample scripts per performance
For each script every other step is perfect, including bare correct answers.

- **`linearity-proof-and-refutation` (`lin-linear`).**
  - Script: T1 and T4 stated bare or only sampled; three numeric refutations; explanation sentence.
  - Score: `lin-linear` is capped at 0.75 and `lin-product`, `lin-det` and `lin-zero` give 0.75, so the total is 16.75, equal to the declared ceiling.
  - Proofs without refutations: 0.75 + 0, total 16.0.
  - Different valid solution: T2 refuted by additivity and T5 by det(E₁₁+E₂₂) = 1 ≠ 0 earn 20.
  - Slip: T2(2,2) written as (0,5) costs 0.25 in `lin-product` (19.75).
- **`transformation-from-basis-images` (`lin-standard`).**
  - Script: a bare correct matrix checked at (1,4) and (1,5), with coordinates and value from 3T(1,4) − T(1,5).
  - Score: `lin-standard` 0.75, `lin-coords` and `lin-value` 0.25 each, `lin-consistent` and `lin-possible` 0.25 each. The group of 1.75 is not binding, so the total is 16.75.
  - Different valid solution: a six-unknown ansatz, or T(0,1) = (1,1,−1) and T(1,0) = (0,2,3), earns 4.
  - Slip: a sign error in V⁻¹ costs at most 0.5, with the probe step still scored as follow-through.
- **`matrix-of-g-in-given-bases` (`mat-matrix`, `mat-outputs`).**
  - Script: a bare M, X applied via the standard matrix and then converted with Z⁻¹, the kernel from the standard matrix, and the composition (2,−1)·[(5,−1,0,0);(0,0,5,−1)].
  - Score: `mat-matrix` 0.75, `mat-outputs` 0, and `mat-use`, `mat-null`, `mat-compose` 0.25 each. The group total of 1.5 is under the 1.75 cap, so the total is 20 − 4.25 + 0.75 = 16.5, equal to the declared ceiling.
  - Different valid solution: M = Z⁻¹·Std as a product earns 4 + 0.25 with its stated shares.
  - Slip: a wrong but invertible Z⁻¹ leaves the kernel unchanged, so the loss is at most 0.5.
- **`matrix-in-new-basis` (`mat-new`).**
  - Script: B bare, with the (17,5) check, charpoly route for the invariants, and all other items.
  - Score: `mat-new` 0.75, everything else full, total 16.75. The group cap of 2 gives 0.75 + 1.25 = 2.0, which is not binding.
  - Different valid solution: columns from H(w_j), or AW and W⁻¹AW with the sentence that the columns of AW are the basis images, earn 4.
  - Slip: H(w₂) written as (8,2) costs at most 0.5 and `mat-image` keeps its follow-through credit.
- **`basis-images-and-consistency`.**
  - Script: T complete, F bare ("no" and the bare formula, no existence argument).
  - Score: `lin-coords` 0.25, `lin-value` 0.25, `lin-standard` cut to 1.25, total 16.75. If the existence argument alone is missing, the group still ends at 1.75 whichever way the shares are distributed, so the total is the same.
  - Different valid solution: F as a matrix evaluated at (4,1) and (4+t,1+2t) earns full credit.
  - Slip: 6 − t instead of 6 + t costs at most 0.25.
- **`kernel-and-composition`.**
  - Script: M derived and applied, no kernel and no composition.
  - Score: `mat-outputs` 0.25, `mat-use` 0.25, `mat-matrix` cut to 1.25, total 16.75.
  - Different valid solution: the standard basis as intermediate basis earns `mat-compose` in full.
  - Slip: S(z₂) = 3 costs at most 0.25.
- **`basis-change-and-reconstruction`.**
  - Script: all numbers present, but trace and determinant only compared numerically (−3 = −3, −28 = −28).
  - Score: `mat-similar` 0, group cap 2 (four small steps plus `mat-new` cut to 1), total 16.75.
  - Different valid solution: the eigenbasis in reverse order with diag(−7,4) is credited, as is the standard matrix from the images w₁ + 4w₂ and w₁ + 3w₂.
  - Slip: a sign error in W⁻¹ carried into the standard matrix of the other map is follow-through, with no cap triggered.

All declared ceilings are reachable maxima for a script missing one demanded component, and all are below 17. If the whole of part 3 were omitted, the total would be 14.75, lower than the declared 16.75. The declared figure is therefore a safe upper bound and does not make the criterion-2 claim false. Slips cost at most 0.5 and the rubric says they do not trigger caps. The criterion-2 report (met: true, no findings) is consistent with my recomputation.

## 4. Level
The level reading holds. Part 1 is comparable to Final Problem 3(a) but heavier in computation. The kernel work is lighter than Quiz 1 Problem 2(a). The change of basis is comparable to Final Problem 4(b) and Quiz 3 Problem 3. The invariants step is below Final Problem 8(a) in transfer, because it only retrieves a taught fact. The linearity decisions have no direct exam counterpart and are demanded at a higher justification level than the exams. The estimated 55–92 minutes is near the upper end of the exam-equivalent time but not unfair. The practice links to Final Problems 3(b), 3(c), 8(b) and 8(c) are only partly exercised by the task.

## 5. Chat path
- **Manual mode.**
  - All phases are present.
  - Entry, goal 1 and mastery are sound. Goal 1 was mastered after a linearity test and a basis reconstruction with consistency and a free family. I verified every number of those tasks.
  - Pause: no verdict or early help, and the state is kept.
  - Resumption: the card-or-goal choice is correct.
  - Goal 2 tasks (different bases, B = W⁻¹AW in both directions, polynomial composition and kernel) have correct numbers throughout, and the coach's corrections and caveats are accurate.
  - The closing task is presented in full with no hints. One hand-in is read once.
  - Score check: 9.75 + 5 + 4.5 gives 19.75. The sign slip in the last item (7,−3 instead of 7,−2) zeroes `mat-bases`, which is within the "at most 0.5" slip rule. The coach shows the correct value and the probe.
  - The receipt matches the material fingerprint.
- **AutoPilot mode.**
  - The backend chooses goal 1, goal 2, the closing task and the next goal, and the coach continues. Resumption is correct and all numbers check.
  - Independent score: 20/20.
  - The coach's part subtotals are wrong (see remarks).

I find no phase failure, but I raise several notes below. The chat records are bound to the current content hash.

## 6. Fix items
The readings carry no blocking or fix items. The follow-up decisions leave the following listed findings unchanged and give no reason either way, so I judged each myself. None keeps the block from M9.
- **Composite ceilings measure single-component omission (listed E).** The current content is unchanged. I accept it: the numbers are tight for one missing component and lower for whole omission.
- **`mat-null` "aus der Matrix" against the rubric's direct route (listed E).** Unresolved. I judge it harmless, because rank and nullity must still be argued.
- **One bare column among four (listed E).** Unresolved. The rubric's strict reading is explicit enough to grade consistently.
- **`lin-possible` "four small steps keep their points" (listed E).** Unresolved. The totals come out the same either way.
- **Output basis of S unstated (listed F).** The rubric fixes the basis (1) and also accepts a named alternative, which covers it.
- **English comparison.** Call 3 listed no divergences. I add only the part-title header difference.
- **All path and level notes.** None is a fix item; they are carried in the remarks below.

## Remarks
- **note** · general · The declared ceilings of the composite performances (`basis-images-and-consistency`, `kernel-and-composition`, `basis-change-and-reconstruction`, `linearity-proof-and-refutation`) are the exact maximum when one demanded component is missing. Omitting the whole performance gives a lower total (14.75 for part 3 against the declared 16.75). They are safe upper bounds and below 17.
- **note** · `mat-null` · The task says "aus der Matrix von G", while the rubric also accepts a kernel read from Xu = 0 (with a rank/nullity justification). The link between the kernel and N(M) is therefore not strictly enforced.
- **note** · `mat-matrix` / `mat-outputs` · A script with three derived columns and one merely asserted column is not covered by the cap wording; the strict reading gives about 16.5. That is harsh for an omission, but it follows from the explicit "null Punkte" rule of `mat-outputs`.
- **note** · `lin-possible` · "Die vier kleinen Schritte behalten ihre Punkte" conflicts with `lin-possible` itself containing the existence argument. The shared cap makes the total identical either way (16.75).
- **note** · closing task item 2 / `mat-compose` · The target basis of S (a scalar) is unstated. The rubric fixes (1) and accepts a named alternative, so a careful learner will not be misgraded.
- **note** · `lin-standard` · Guessing a matrix and verifying it on both basis vectors is mathematically complete by uniqueness, yet it is capped at 0.75 because the task expressly says "Leite … her". This is a stated method, not an error.
- **note** · `mat-similar` · Full credit for the sentence "Spur und Determinante gehören zu H und sind basisunabhängig" is weak evidence of an explanation. The cyclic trace property is accepted although the block never teaches it; this is optional only.
- **note** · general · The group caps turn one missing sentence (existence, invariants, rank, composition) into a loss of at least 3.25 points and a failure. The task states this openly, so it is a design choice, not a grading error.
- **note** · goal "Entscheiden, ob eine Abbildung linear ist, und sie aus einer Basis bestimmen" · The paragraph on images that do not fix a basis is terse and ambiguous ("diese beiden Daten") and the closing task does not test it. Goal 2 is also very heavy, bundling six skills.
- **note** · general · The English part title ("Eigenvalues at work, the SVD and changes of basis") differs from the German ("Eigenwerte, Singulärwerte und Basiswechsel"). It is course-level metadata outside the block's learner text, and the scope is equivalent.
- **note** · cards · The three cards omit the kernel/rank link, B = Z⁻¹AW and the coordinate change d = Z⁻¹Wc. What they state is correct.
- **note** · general · The level reading finds no exam benchmark for the linearity decisions, and the invariants step is below Final Problem 8(a) in transfer. The linked practice problems 3(b), 3(c), 8(b) and 8(c) are only partly examined.
- **note** · chat feedback (AutoPilot) · The coach reports "Teil 1: 10 von 10" and "Teil 3: 5 von 5". The true shares are 9.75 and 5.25. The total of 20 and the receipt are correct, but the learner-facing subtotals are wrong. The manual run reports them correctly.
- **note** · chat instruction (AutoPilot, polynomial task) · The task uses T(p) = p′ with the basis (1+x)² and does not supply the rule p′ = b + 2cx. The course says calculus is not a prerequisite. The rule is in the goal text and the manual run supplied it, but a learner without calculus would be stuck.
- **note** · chat instruction (manual) · Goal 2 was marked mastered without any practice of the coordinate change between two bases, the matrix-of-a-map-on-matrices case, or the trace row. The coordinate change is demanded by the closing task (`mat-bases`) and gated by the performance cap. The learner model derived it unaided, and the goal text carries it.
- **note** · chat feedback / evidence · The planned slip exists only in the manual run and only in the last answer, so follow-on handling is untested. The AutoPilot record ran earlier, on a different backend commit and harness script, and has no planned slip. The cards were rated "known" by the test program, so the card loop was not exercised either.
- **note** · chat pause (manual) · The pause reply does not say that progress is saved or how to resume. The AutoPilot reply does.

Verdict: approved

