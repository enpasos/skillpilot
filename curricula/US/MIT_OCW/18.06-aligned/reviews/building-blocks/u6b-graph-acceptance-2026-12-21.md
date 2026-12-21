# Acceptance · Ein Graph und seine Inzidenzmatrix

| | |
|---|---|
| Block | Ein Graph und seine Inzidenzmatrix (`2cce85f6-12ec-5d6e-b2b1-d4b36741f37d`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:ed001dd2c6e0cef82e443dc26b0b0603608c8ffb034fc945e4444b6cad345641` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u6b-graph-path-2026-12-21.md` `sha256:754aa7a43654951d677bfc546784526a11b852d2a392f253e6ad63535360d09a`, `u6b-graph-level-2026-12-21.md` `sha256:9cf896f33c73928f422ce8447c45697b378510dc8117c356fc840643ce07affb`, `u6b-graph-chat-manual.json` `sha256:b54f551f3417e7660986b496e54de615acc2c5762fb9766c850faab0196435cc`, `u6b-graph-chat-autopilot.json` `sha256:4ff4bd27e75ca1f4642785b47bc6f6b9f61fb767b7b751b85363f269827e5b06` |

The reader’s answers follow unedited.

## Answer

## 1. One idea

The block teaches one idea: how the four subspaces of an incidence matrix describe potentials and currents on a graph. The path is coherent.

- **Goal 1:** build A, show N(A) is the constants, rank n−1, and grounding.
- **Goal 2:** read A^T y = 0 as Kirchhoff's law, and get a basis of N(A^T) from loops.
- **Goal 3:** tree rows are independent, fundamental loops count ℓ, and Euler's formula follows.

I recomputed every worked example, comic alt text and pilot question in the goals. I found no mathematical error.

- The house graph's A and Ax, the recovery example and the node-4 law are correct.
- The loop vectors and the weights a=3, c=2 are correct.
- The tree {2,3,4,6} and the relation row1−row2−row3−row4=0 are correct.
- The comic currents u₁, u₂ and u₁−u₂ are correct.

No step uses a topic reserved for a later goal. The only soft spot is that goal 2 only says "that many loops with independent vectors give a basis". Fundamental loops, which show such loops exist, come in goal 3. That is acceptable, because the closing task supplies the two triangles.

## 2. Both editions

I compared goal texts, comics, the closing task, model solution, all twelve step texts and the cap language, the five ceilings, and the cards. This agrees with call 3, which lists no divergences. The step points are identical in both editions, as are the 9.5 illustration in `inc-ground`, the shared cap and the slip rule. The two editions are correct and equivalent.

## 3. Closing task

Step points sum to 12 (3.5 + 3.0 + 5.5). I re-derived the whole model solution and found no error.

- A and Ax are correct.
- x=(−2,1,1,5,0), b₃=1, b₆=−5.
- y₁=(1,−1,−1,0,0,0), y₂=(0,0,0,−1,1,1), and y=(2,−2,−2,1,−1,−1).
- The tree {2,3,4,6} has diagonal (−1,1,−1,−1) on columns 1–4.
- The relation row1−row2−row3=0.
- m=11, with 3 tree edges and 2 cycle edges.
- The graph has 9 spanning trees, so "the other eight" is right.

The numbers I computed for each performance, using the actual step language:

**`incidence-and-grounding`** (`inc-matrix`, `inc-ground`)
- *Counterexample:* grounding independence is omitted, everything else is correct and bare answers are given. `inc-matrix` 0.25, `inc-nullspace` 0.25, `inc-ground` 0, `inc-backward` 0.5, kcl steps 3.0, tree steps 5.5. Total 9.5, which equals the declared ceiling and is below 10.
- *Transfer attempts:* a bare "independent" earns 0. A row-only leaf argument earns 0. A column or submatrix leaf argument in item 3 earns 2.5, but then the core is present and nothing is omitted.
- *Valid other solution:* elimination on the 6×4 matrix, or the diagonal submatrix, scores 12.
- *Slip:* one reversed row, carried correctly, costs 0.25 in `inc-matrix`, so 11.75. The cap does not trigger, because the final sentence of `inc-ground` and the general principle say small slips trigger no cap.

**`nullspace-and-grounding`** (`inc-nullspace`, `inc-ground`)
- *Counterexample:* omitting grounding gives 9.5, the same script as above.
- *Omitting only the kernel proof:* `inc-nullspace` 0, `inc-ground` 0.25, and the second part of `inc-backward` also drops by 0.25. Total 9.25. So 9.5 is a valid upper bound but not tight for that omission, and the two grounding performances reduce to the same omission.
- *Slip:* a label slip costs 0.25, so 11.75.

**`loop-currents`** (`kcl-loops`, `kcl-basis`, `kcl-backward`)
- *Counterexample:* both triangle currents, disjoint supports, weights read off y₁ and y₅, the correct vector, and a uniqueness claim, but no dimension count, balance derivation or fundamental-cycle argument.
  - The shared cap limits the three steps to 0.25, and `kcl-node` stays at 0.25.
  - Total 12−2.75+0.25 = 9.5.
  - A bare "2" in 5−6+2=1 does not count.
- *Alternatives:*
  - Reversed orientation gives a=−2, c=1 and scores 12.
  - Generation via node balances matched to the triangles scores 12.
  - Generation via the fundamental loops of the star tree scores 12.
  - A justified ℓ=m−n+1=2 in item 3 also scores 12. That counts as the core being present, not omitted.
- *Slip:* a sign slip in c costs 0.5 in the weight sub-step. The vector sub-step keeps 0.25 as a correctly carried consequence. Total 11.5.

**`spanning-tree`** (`tree-choose`)
- *Counterexample:* a general rule, or a supplied set with full justification. `tree-choose` 0, `tree-test` 0.25. Total 9.75.
- *Weaknesses:* citing the spanning-tree row theorem suffices for the basis. "Teilpunkte" for incomplete arguments have no allocation.
- *Valid other solution:* any of the 8 other trees scores 2.25.
- *Slip:* a sign slip inside a leaf argument costs at most 0.5, so at least 11.5.

**`euler-comparison`** (`tree-euler`)
- *Counterexample:* 5−6+2=1, m=11 and "3+2" with bare labels. Capped at 0.5, so total 9.75.
- *Alternatives:* a combined tree-size calculation, or "5−3=2" with the fundamental cycles explained, earns full credit.
- *Slip:* m=12 costs 0.25 and the carried counts keep their points, so 11.75.

All five ceilings (9.5, 9.5, 9.5, 9.75, 9.75) are correct upper bounds, attainable and below 10. Each goal has at least one protected performance. The computed report (criterion 2 met, no findings) holds.

Two limits on the task's strength:

- **Unprotected steps:** `kcl-node`, `tree-test`, `tree-loop` and `inc-backward` are not part of any performance. A script can omit all four and still score 10.75. This leaves "write the law as A^T y=0" and "a loop gives a row dependency" unprotected.
- **Bypass of the grounding interpretation:** the task says "Erde Knoten 5, um zu begründen", but the rubric accepts any valid independence proof. A star-tree leaf argument in item 3 therefore pays both `inc-ground` and `tree-choose`. I accept this, because the mathematical fact is identical. The effect of grounding is also tested in `inc-backward`, in the shift family.

## 4. Level

I could not check exam content beyond the problem name. I take the linked Final exam, Problem 9 (a), as the one direct benchmark. For the incidence matrix, rank and left-nullspace dimension the level reading finds comparable demand, with more justification required. For the loop basis it finds the task above the exam. For grounding, trees and Euler there is no exam item, so the judgement is inferential.

No skill is shown to be below exam level. The workload is large relative to one exam problem, but the task has no time limit and covers three goals. The verdict "comparable" is acceptable with these limits.

## 5. Chat path

**Manual mode**
- Entry, instruction for three goals, pause, resumption at the stopped goal, closing task, feedback and next step are all present.
- There was no help before hand-in. The learner sent no messages and the task was fully presented.
- My independent score for the actual script is 11.75. The learner's only error was b₆=−6, and the coach deducted 0.25 for it. The reversed triangle orientation was accepted. The chosen tree {1,2,4,5} was accepted. The 3+2 split was accepted.

**AutoPilot mode**
- The backend chose each goal and the coach continued.
- Pause and resumption returned to the same goal.
- The script scores 12 independently, and the coach gave 12.

**Failures and findings**
- There are no failures in either run.
- AutoPilot recorded a STALE_STATE on `set_skillpilot_mastery` after card practice. It was repaired in the same turn and the final backend state is correct.
- AutoPilot recorded Unicode mathematics outside TeX in five turns. Content was correct and readable. The manual run used TeX throughout.

## 6. Fix items

No item carries the label blocking or fix. The follow-up leaves the listed items unchanged with no reason given, so I judged each on its merits.

| Item | Status |
|---|---|
| Listed (E), `inc-ground`/`inc-matrix` and the level reading: "sechs vorzeichenrichtigen Zeilen" versus the slip rule | Resolved by the explicit sentences in `inc-ground` and the grading principle. A slip costs 0.25. |
| Listed (E), `inc-matrix`/`inc-ground`/`inc-backward`: in-line differences as matrix evidence | Resolved by "Nachweise an jeder Stelle" and "Die sechs Differenzgleichungen genügen". |
| Listed (E), `inc-ground`: the task says "Erde", the rubric accepts any proof | Deferral reason accepted. The tested fact is the independence of columns 1–4, and the effect of grounding is also tested in `inc-backward`. |
| Listed (E), `tree-choose`: partial credit not allocated | Not resolved, but it only widens grader variance and does not change any ceiling. Accepted as a note. |
| Listed (F), item 2: positive current direction not restated | Resolved. Goal 2 fixes it and A^T y fixes it. |
| Listed (E), item 3: "nötig" might read as a minimum | Resolved. Connectivity, n=8 and ℓ=4 force m=11. |
| English comparison | No divergences. |

## Remarks
- **note** · `inc-ground` · The task says "Erde Knoten 5", but the rubric accepts any valid independence proof. A star-tree leaf argument in item 3 pays both `inc-ground` (2.5) and `tree-choose`. The grounding interpretation can therefore be bypassed, though it is partly tested again in `inc-backward`. I accept the readers' reason.
- **note** · `inc-ground` · The slip-versus-evidence ambiguity (listed E) is resolved by the explicit sentences. An omitted whole row or an omitted kernel argument, which is not a slip, costs 2.25–2.5 points and fails a script with everything else correct. This is a harsh cliff but is consistent with the ceilings.
- **note** · `nullspace-and-grounding` · The ceiling 9.5 ignores that `inc-backward`'s shift part depends on the kernel. Omitting only the kernel gives 9.25, so 9.5 is reached only by omitting grounding. The ceiling is valid as a bound, and the two grounding performances reduce to one omission.
- **note** · `tree-choose` · The 2.25 points have no sub-allocation for "Teilpunkte" (listed E). Citing the spanning-tree row theorem suffices for the basis, so the justification is weakly tested.
- **note** · general · `kcl-node` (0.25), `tree-test` (0.25), `tree-loop` (0.25) and `inc-backward` (0.5) are unprotected. A script omitting all four scores 10.75, so writing the law as A^T y=0 and "a loop gives a row dependency" are not indispensable.
- **note** · `kcl-basis` · The shared cap turns one missing justification, such as spanning, into a loss of about 2.5 points even with all numbers correct. This is a design choice and is consistent with the declared ceiling.
- **note** · task item 1 · "Welche anderen Potentiale" follows "mit x₅=0", so a learner could read it as asking only about grounded potentials. The rubric expects the shift family, which makes the question mildly ambiguous (worth 0.25).
- **note** · task item 2 · The listed (F) finding that positive current direction is not restated is resolved by goal 2 and the definition of A^T y. The task also tells the learner that there are two triangles, which slightly lowers the loop-finding demand.
- **note** · task item 3 · The listed (E) finding that "nötig" might mean a minimum is resolved, because the count of 5 is forced.
- **note** · goal "Die Ströme bestimmen, die die kirchhoffsche Knotenregel erfüllen" · Loops are found only from a drawing. Goal 3's edge-list example and the task's sketch hint cover this.
- **note** · goal "Linear unabhängige Kanten mit einem Baum finden…" · Leaf existence in a forest is not argued. The rubric's shortcut "connected, 5 nodes, 4 edges ⇒ tree" is derivable but not taught in that form.
- **note** · cards · No card covers goal 1's core (N(A)=constants, rank n−1, grounding). Card 2's back omits "connected".
- **note** · general · Level evidence for loop bases, grounding, trees and Euler is inferential, because no exam item examines them. Direct benchmarking exists only for Final exam, Problem 9 (a), and the task's workload is large relative to one exam problem. I accept "comparable" with these limits.
- **note** · chat AutoPilot, turn 10 · STALE_STATE on the mastery save after card practice was repaired in the same turn. The final state is correct.
- **note** · chat AutoPilot, notation · The coach wrote Unicode mathematics outside TeX in five turns. Content was correct and readable, and the manual run used TeX throughout.
- **note** · chat AutoPilot, next step · Only 20 of 21 cards were rated and the next goal was announced but not entered. The backend choice is recorded, but the walkthrough ends before teaching begins.
- **note** · chat general · The only planned slip is the manual run's terminal b₆ error, which has no downstream effect. The AutoPilot run has no slip, so follow-on error handling in chat is not exercised. My ledgers above cover it.
- **note** · chat general · The two walkthroughs ran on different backend commits, course hashes and harness versions. The block content hash and task fingerprint are identical in both, so the evidence applies to the current block.

Verdict: approved

