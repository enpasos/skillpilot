# Level comparison · Transponierte, Permutationen und Symmetrie

| | |
|---|---|
| Block | Transponierte, Permutationen und Symmetrie (`502ed605-a898-56e5-9f81-c4e0222622d4`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:f0b18d9d5163be576e4ad87d4052d645de1c8f54563443c0211d738f5208fa5d` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5), independent of course construction |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, high effort, no tools. A fresh independent reading of the original materials, initial responses and objections. The [MIT exams and keys](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) are referenced by exam and problem number. |
| Original call · blind | `sha256:4108b3b478dda481b549d5fcb8b4c11b3ceb652d71ec1e07e94584646cb5fa25` |
| Original call · english | `sha256:5c938b134217ba37425784d1f4556f69e695c1713ab53892236146dd0b3138ad` |
| Original call · level | `sha256:fe3b230439e02f22e408c1620ea1657e9a19aabd440e0055a601e14e2b71e2f3` |
| Original call · path | `sha256:b21b6b9d1940029bc7233f458c793a610a9818ddd074d76da4a679c435b315cf` |
| Original review · level | `sha256:a70f4d3ca97afdb99c91edcc840aaff3ba4653da81b5943ceb5fc7b873b9163c` |
| Original review · path | `sha256:ec1512fe8d74e395368f3e7ff4a41c905c5e19b21df18e5a3f9a209b400b944d` |
| Objections and screening | `sha256:23114ccad33062c41ade4af9f8ae66c27d5158a143c72c9f48016e00d77e6934` |
| Original file inventory (canonical JSON) | `sha256:49f446bf1120a414a081f2fa83e378dbb9fe20d3ba19ef2ad15071e66a617c0b` |
| Second reading receipt | `sha256:61968948274323ad8949e5abfbb0ec022ea51ce60776d2e22d6ca5a12c0216b4` |

The complete second answer follows unedited.

## Comparisons

**Scope.** I read all four question papers and keys, the block's goal texts, the prior-knowledge texts and the closing task with its rubric. The course links no MIT problem to this block, so I searched all four papers for comparators myself. This is not a connecting block or part exam, so no integration benchmark applies. Marks come from the question sheets: Quiz 1 totals 100 (14+10+16+10+10+16+10+14), Quiz 2 is 30+30+40, Quiz 3 is 40+30+30, and the Final is 12+8×11. No paper has a direct item on any of the four task skills as a package. By the calendar's coverage statement, Quiz 1 would be the same-stage paper, but it has none of them. I did not verify from the packet which book sections these lectures map to. Skills without a direct item are therefore judged by the level at which the papers use their constituents.

| Task item | MIT reference, marks, proportional time | Common work | Given / explicitly required / intermediate or optional | Differences |
|---|---|---|---|---|
| 1 (product and inverse transposition rules, derivation) | Quiz 2, 2(b), inside group 2(a–c): 30 marks, ≈18 min by the sheet. The key assigns 34 to the whole problem, which conflicts with the sheet. | Handling transposes and inverses of products in symbols | Given: a factored form of the data matrix. Required: final expressions in terms of the factors and the data. Intermediate or optional: the two rules. The paper prescribes no route, so they are not an explicit requirement. | The task gives numbers and states the steps. It requires a derivation of the inverse rule, which the paper does not. The exam use is multi-factor and sits inside a later least-squares topic. Neither has a reverse question. |
| 1 | Quiz 3, 2(b), inside group 2(a–c): 30 marks, ≈18 min | Transposition inside a justification | The paper lets the learner choose the test and name it. Transposing a product arises in only some tests, so it is not a requirement. | Weaker than the Quiz 2 comparator. It supports "not below" only. |
| 2 (build P, invert, row/column action) | Quiz 1, 1(b): 10 marks, ≈6 min, own mark | Constructing a matrix that acts on rows from a described row procedure, then undoing it | Given: the elimination steps. Required: the connecting matrix and the recovered original data. Intermediate or optional: forming an explicit inverse (a method, not a stated requirement). | The task builds P from a target order, not from elimination. It adds inversion with a check, the effect from the right, and counting. The arrays are larger (4×4), and there is no time limit. |
| 2 | Final, 5(b), inside Problem 5: 11 marks, ≈19.8 min | Assembling a matrix from the images of the basis vectors | Given: the images, established in part (a). Required: the matrix, an explanation of a power identity, and the spectrum. | The paper needs no inversion, right action or counting. The context is geometric. The learner translates images to columns, not a row order to rows. The key omits the requested matrix (see Findings), so this rests on the paper only. |
| 2 (column reading of right multiplication, inverse) | Final, 3(a) and 3(c), inside Problem 3: 11 marks, ≈19.8 min | Reading a product column by column. Recovering an unknown factor. Stating an invertibility condition. | Required: the matrix equation, a uniqueness condition, the recovered map, an invertibility condition and the inverse. | The exam is symbolic in general size. It has no permutation structure and no counting. |
| 2 (counting) | No item | n! counting and fixed-row counting | – | Judged against the taught technique only. The lesson already shows the fixed-row count with one row fixed. |
| 3 (PA = LU with justified exchange) | Final, 1(a), inside Problem 1(a–d): 12 marks, ≈21.6 min; (a) has no separate mark | Extracting lower and upper triangular factors by elimination | Given: the matrix. Required: a lower–upper factorization. No permutation factor, justification or check is requested. | The exam matrix lies outside the square-invertible class on which goal 3 is built. The task needs exchange tracking, justification for each exchange, and a row check. The task matrix is 3×3. |
| 3 (parameter question, free reorder) | Final, 2(c), inside Problem 2: 11 marks, ≈19.8 min | Reverse direction: from a required outcome to the input that produces it | Required: a characterisation of data. | A different topic (least squares), so this is the direction of reasoning only. I found no item that requires a row exchange. The exchange-bearing part has no benchmark. |
| 4 (recognise symmetry, compute RᵀR with a parameter, prove symmetry) | Final, 9(b), inside Problem 9: 11 marks, ≈19.8 min | Forming the Gram product explicitly | Given: the matrix built in part (a). Required: the product, its rank and its nullspace. | The product is much larger. The task has a parameter and a general proof, which the exam does not ask for. |
| 4 | Final, 6(a), inside Problem 6: 11 marks, ≈19.8 min. Also Quiz 3, 3(c), inside group 3(a–c): 30 marks, ≈18 min. | Forming Gram matrices of a given matrix | Final 6(a) names both Gram matrices as the objects, so forming them is intermediate. Quiz 3 3(c) prescribes the Gram step. | The product sizes are similar to the task. Both exams use the product as a step towards spectral work. |
| 4 (symmetry recognition and proof) | Quiz 3, Problems 1 and 2 | – | Symmetry is supplied in every statement. | No item asks the learner to decide or prove symmetry. |

**What lessons and earlier subparts supply.** Goal 1 derives the product rule with general indices and the inverse rule by transposing the defining product. Goal 2 shows reading the column order from the ones and a count with one fixed row. Goal 3 shows the first-pivot exchange, a late exchange with reordering of the original rows, and the check by multiplication. Goal 4 gives the one-line symmetry proof and the diagonal condition for a parameter. In the task, the P of item 3's first part is reused in its parameter part. The L and U of the first part are reused to read the second pivot. The task is therefore a near transfer with new data and orientation.

**Source mistakes bearing on the comparison.** The Quiz 2 key totals (33, 34, 33) disagree with the sheet (30, 30, 40). I use the sheet. The Final key has other known errors (1(c–d), 4(b), 5(c), 9(c)). None affects the comparators used, except that 5(b) is not answered in the key. Final pages 1 and 12 are image-only, so I rely on the reading notes for them.

## Workload

| Item | Independent steps | Range | Rationale |
|---|---:|---|---|
| 1 | 6 | 5–8 min | Two formats and one choice. One 2-term product, computed twice. One derivation line. One application. |
| 2 | 6 | 6–10 min | Writing P and its inverse. A check, either by a 4×4 product or by a column argument. The column order with its reason. Two counts with a reason. |
| 3 | 8 | 10–16 min | Justifying the exchange. Forming PA. Two multipliers. Assembling L and U. A row check. Reading d. Finding and verifying a valid order. |
| 4 | 5 | 5–8 min | Two mirrored entries. The product with a parameter. The diagonal condition. A short proof. |
| Sum | 25 | 26–42 min | Lower: 5+6+10+5 = 26. Upper: 8+10+16+8 = 42. |

The task has no time limit. The ranges are my estimates for a prepared learner and carry about a few minutes of uncertainty per step. SkillPilot points are not converted to MIT time.

**Proportional scale.**
- Quiz papers: 60 min per 100 marks. 26–42 min is 43–70 % of one quiz.
- Final: 180 min per 100 marks. Problem 1 (12 marks) is ≈21.6 min. Problems 2–9 (11 marks each) are ≈19.8 min each. Check: 12 + 8×11 = 100 and 21.6 + 8×19.8 = 180.
- Whole task: 26–42 min is about 1.2 to 2.1 Final problems (26/21.6 to 42/19.8).
- Stand-alone Quiz 1 marks: 10 marks (1(b), 2(b), 2(c), 4(a)) ≈6 min, 14 marks (1(a), 4(b)) ≈8.4 min, 16 marks (2(a), 3(a–b) group) ≈9.6 min.
- Group marks: Quiz 2 2(a–c) and Quiz 3 2(a–c) and 3(a–c) are 30 marks each, ≈18 min per group. Final 6(a–c) and 9(a–c) are 11 marks each, ≈19.8 min per whole problem.

These are proportional scales, not official part timings. MIT's calculator-free, no-notes quiz conditions say nothing about the SkillPilot task, whose aids are not stated.

**Fairness.** Each item is about the size of one or two MIT subpart groups, and the whole task is under one quiz. The pass mark is demanding. Each of the four ceilings (12.75, 12.5, 12.75, 12.75) is below 13, so omitting any single requested performance fails. Every gating performance is explicitly requested in the task text. Item 3 takes about twice the time of items 1 and 4 for the same 4 points. That is a distribution matter, not an unfair load.

## Level by skill

**Transposition rules (item 1): comparable.**
- Evidence: the rubric rewards the performance claimed. The derivation (1 point) is gating, and the entry is computed in both ways.
- Basis: no exam asks for the rules or their derivation. They appear as an optional step in Quiz 2, 2(b), inside a later topic. Quiz 3, 1(a) is not a comparator, since it supplies the symmetry and asks for neither rule. The task's symbolic use of the rules (derivation, plus the proof in item 4) is at least introductory exam-step level.
- Limits: multi-factor symbolic simplification as in Quiz 2, 2(b) is not tested. The derivation reproduces the one shown in goal 1. "Above" is not supported.

**Permutation matrices (item 2): comparable.**
- Evidence: gating by a ceiling of 12.5. The translation, inversion with check, and column reason are each required.
- Basis: constituents appear in Quiz 1, 1(b) (row-acting matrix), Final 5(b) (matrix from images) and Final 3 (columns, inverse). The task's combination of these is at least as demanding as each.
- Limits: counting has no comparator. The translation direction differs from the exams. A bare right-hand order with no reason forfeits the item via a cap, which is explicit.

**PA = LU (item 3): comparable.**
- Evidence: the factor proof and row check are gating.
- Basis: the factorization core matches Final 1(a) in size. The task adds exchange tracking, justification, a check and a parameter question. No exam item requires a row exchange, so the exchange-specific part is judged by the taught level only.
- Limits: the reverse question and the reorder carry 0.25 and are not gating. A learner can pass without them. The non-square case in Final 1(a) is outside the goal's scope.

**Symmetric matrices (item 4): comparable.**
- Evidence: proof gating, ceiling 12.75.
- Basis: symmetry is never examined directly and is always given in the papers. The Gram product has size comparable to Final 6(a), smaller than Final 9(b), and the diagonal condition replicates the lesson example. The general proof (2.5 points) exceeds anything the papers ask on symmetry.
- Limits: arithmetic scale is lower than Final 9(b), which does not make it clearly below.

The workload is challenging but fair for all four skills. Supporting arithmetic (the 3×3 product entry, elimination and the product RᵀR) is separated from the skills assessed, and the rubric gates on the proofs and the checks.

## Review of objections

level1: Partly right. Final 1(a) is the only LU comparator and requests no permutation factor. But denying any direct item for all constituents ignores Final 5(b) (assembling a matrix from supplied images) and Final 9(b) (an explicitly requested Gram product). Quiz 3, 1(a) supplies symmetry and needs neither rule. I treat the packages as lacking a direct item but the constituents as comparable. Final 1(a)'s matrix lies outside the square-invertible class of goal 3, which limits the comparison.

level2: The arithmetic is correct: 5+6+10+5 = 26, 8+10+16+8 = 42, and 26/60 to 42/60 is 43–70 %. The uniform per-problem Final value is wrong. Problem 1 is 12 marks, ≈21.6 min, and Problems 2–9 are ≈19.8 min each. All are whole-problem values.

level3: Near transfer is right and supported by the goal texts: a 4×4 permutation with a fixed row (goal 2), a first-pivot and a late-exchange example (goal 3), and a parameter diagonal condition (goal 4). The task changes data, direction of construction (order to P), fixed rows (two), and parameter placement. The blanket denial of exam-level transfer evidence is too broad (Final 5(b), Final 3, Final 9(b)).

level4: The premise is wrong. Goal 1 states the entry rule with general indices and derives the inverse rule symbolically. The conclusion (not clearly below) survives. Quiz 2, 2(b) is an optional use of the rules, since the paper prescribes no route.

level5: Correct. Steps total 0.25 + 0.25 + 3.25 + 0.25 = 4. A full product serves as both proof and check. The ceiling is 16 − 3.5 + 0.25 = 12.75. I add a wording ambiguity on which row to check (see Findings).

level6: Correct. For d = 0 only two of the six row orders work (2, 3, 1 and 3, 2, 1). Their pivots are 1, −2, 1 and 3, 2/3, 1. The other four fail at the first or second pivot. The task's "frei" overstates the freedom, but a check by elimination decides. The weight is small (0.25) and the reverse step is not gating.

level7: The cap works as described. A consistently misoriented P (for example the order used as columns) with no evidence of the intended assignment gives at most 0.5 for the item and 12.5 in total. A recognisable transcription slip leaves at least 15.5. Missing only the count leaves 15.5. This is explicit and matches the 12.5 ceiling. I note the large point swing.

complete: The earlier report was not usable as evidence. It contained formula-level references to MIT items (see objection2, 6, 7 and 8), misattributions (objection1, 8 and 9) and an incorrect uniform Final time (level2 and objection14). It omitted group marks (objection12 and 13). I verified the originals and found no course error. My report states no MIT formula.

objection1: Valid. Quiz 3, 1(a) supplies symmetry and asks for a direct identity and a classification. A script can satisfy it without product reversal or the inverse relation. It is misattributed to skill A and I do not use it.

objection2: Valid disclosure. The passage on Quiz 3, 2(b) in row A of the earlier comparison table gave a relation between a factor and its transpose. Without it: the part sits in group 2(a–c) (30 marks, ≈18 min), asks the learner to name a definiteness test and justify it, and gives a relation between the factor and its transpose as part of the statement. Removed.

objection3: Partly valid. Whole-package absence stands (translation, inverse via transpose, right action and counting). But Final 5(b) is a genuine construction constituent. Final 3(a) and 3(c) cover column-wise reading and inversion. Both are in my table.

objection4: Valid. Quiz 1, 1(b) requires the connecting matrix and the recovered data. An explicit inverse is a key route, not a stated requirement.

objection5: Valid. The roles differ: Quiz 3, 3(c) prescribes the Gram step, in Final 2(b) a particular method is a key choice, and Final 9(b) explicitly requires the product. I distinguish these in the table.

objection6: Valid disclosure. The passage on Final 2(b) and 9(b) in the earlier row D gave the formula for the object. Assess without it: Final 9(b) requires the Gram product of the matrix from part (a), and Final 2(b) leaves the method open. Removed.

objection7: Valid disclosure. The passage on Final 6(a) and 6(c) gave two formulas. In 6(a) the two Gram matrices of the given matrix are the objects of the question, and 6(c) concerns definiteness. Removed.

objection8: Valid disclosure. The earlier row for item 1 versus Quiz 3, 1(a) placed a paper-given formula in the task column. It was also mismatched (objection9). Removed.

objection9: Valid. Item 1 asks for formats, an entry computed twice, a derived inverse rule and its application. It has no inference from a given symmetry.

objection10: Valid. Quiz 1, 1(b) does not prescribe building the connecting matrix as a product of elimination matrices. The effort of the key route is not a binding yardstick.

objection11: Valid. Quiz 1, 4(b) decides membership for fixed data, which is not a reverse parameter question. Final 2(c) shares the direction (outcome to input), and Quiz 1, 1(a) reconstructs data from a solution.

objection12: Valid. Quiz 3, 3(a–c) is a 30-mark group (≈18 min), and Final 6(a–c) and 9(a–c) are 11 marks each (≈19.8 min). I added these.

objection13: Valid. Quiz 3, 2(a–c) is a 30-mark group (≈18 min). Any sub-allocation appears only in the key.

objection14: Valid. 12/100×180 = 21.6, 11/100×180 = 19.8, 12 + 8×11 = 100.

objection15: Partly valid. Section 4 of the earlier report went too far by denying any exam relation. The whole package is missing, but Final 5(b) and Final 3 are constituent comparators.

objection16: Valid. Goal 4 already develops the diagonal condition on a parameter. The task changes the matrix shape and parameter position, but the technique is the same. It is not an extra transfer element.

objection17: Partly valid. The absence of a combined exam item does not imply absence of constituent items. The constituents exist for construction, column reading and the product, but not for exchange tracking, counting or the symmetry proof.

objection18: Partly valid. The first closing note ignored the construction constituent in Final 5(b). The package statement remains right.

objection19: Valid. The uniform ≈19.8 value holds for the 11-mark problems only. Final 1 is ≈21.6 and the values are for whole problems.

objection20: Partly valid. Final 5(b) gives a transfer-bearing constituent comparison. No single item combines the constituents.

objection21: Valid. Goal 1 teaches the rule and the derivation symbolically. The conclusion survives, but its premise was wrong.

## Findings

- **listed (E)** · item 3, check instruction · "a row of PA in which an elimination step is undone" could be read to include row 2, whose multiplier is zero. The rubric accepts only the changed row (row 3) or the full product, and otherwise caps L and U together at 0.25. · Reason for the label: a careful learner picks row 3, since row 2 has no actual step. The rubric text states that only row 3 changes, and the full product always qualifies. No careful script is graded down.
- **listed (E)** · item 1, "ohne M zu berechnen" · the instruction has no stated scoring consequence. · Reason for the label: the derivation step scores independently, and a learner who follows the explicit instruction loses nothing.
- **listed (E)** · item 3, parameter question · "frei" suggests more freedom than exists, because only two of six orders work. · Reason for the label: the task requires the order to avoid a further exchange, which a learner verifies by elimination. The rubric checks each stated order.
- **note** · item 3, step `palu-upper` and `palu-backward` · item 3 takes about twice the time of items 1 and 4 for the same 4 points. The reverse question and reorder carry 0.25 and are not gating, so a pass is possible without them. · Reason for the label: a distribution and demand remark. The comparator for exchange tracking does not exist, so this is not clearly below the exam level.
- **note** · general · no MIT item examines any of the four skills as a package. The levels rest on step-level use (Quiz 2, 2(b); Final 1(a); Final 3; Final 5(b); Final 6(a); Final 9(b)). I make no claim of "above". · Reason for the label: a limit on the evidence. It is not a defect of the task.
- **note** · general, Final 1(a) comparator · the matrix lies outside the square-invertible class that goal 3 addresses. · Reason for the label: a limit on the comparison, not a task flaw.
- **note** · items 1 and 4, steps `transpose-reason` and `symmetric-proof` · both proofs reproduce derivations shown in goals 1 and 4. MIT's proof items (Quiz 3, 1(a); Final 8) concern new structure. · Reason for the label: a remark on demand. The skills are introductory.
- **note** · item 4 · the Gram product is smaller than in Final 9(b), and the diagonal condition replicates the lesson. · Reason for the label: offset by the general proof, so not clearly below.
- **note** · steps `transpose-entry` and `transpose-inverse` · 1.5 and 1 points for small computations. · Reason for the label: a distribution wish, consistent with the 12.75 ceiling.
- **note** · item 2, step `permutation-build` · one orientation or missing-justification error caps the item at 0.5 of 4. · Reason for the label: explicit and tied to the ceiling of 12.5, so a distribution wish.
- **note** · general · aids and resources are not stated in the task. · Reason for the label: the task needs no aids, and MIT's conditions do not transfer.
- **note** · Quiz 2 key totals · 33, 34, 33 disagree with the sheet (30, 30, 40). I used the sheet marks. · Reason for the label: an evidence limit; the conclusions do not change.
- **note** · Final key, 5(b) · the requested matrix is omitted, so the demand of 5(b) rests on the paper alone. Pages 1 and 12 are image-only (reading notes). · Reason for the label: an evidence limit.
- **note** · general · other known key errors (Final 1(c–d), 4(b), 5(c), 9(c); Quiz 3 3(c); Quiz 2 2(a)) have no bearing on the comparators used. · Reason for the label: no effect on the comparison.

Overall level: comparable
Verdict: confirmed
