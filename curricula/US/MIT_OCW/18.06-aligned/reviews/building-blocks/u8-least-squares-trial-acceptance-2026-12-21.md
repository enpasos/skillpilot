# Acceptance · Kleinste Quadrate

| | |
|---|---|
| Block | Kleinste Quadrate (`454f042d-d860-5ce6-bce2-c7883585301e`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:110ee165d554fe86a39deae4708a6eb9fdda649934b4a1011ceb411d039fdf11` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u8-least-squares-trial-path-2026-12-21.md` `sha256:b41dadc4c37e1fffc297ace30cb33af8ad1feb27c2b04e1c3acefa0ba9190fe8`, `u8-least-squares-trial-level-2026-12-21.md` `sha256:884e24bc3ec2e4cebfa332b4bfd41a647420df07334b988ce8633d523af761fa`, `u8-least-squares-trial-chat-manual.json` `sha256:69941a2ebb248fbd031b517c2770b77ffffa339101556a3818bc4ca8af257e5e`, `u8-least-squares-trial-chat-autopilot.json` `sha256:f002ae66fcc0165ef2bc6b700bb91fae7adf192cafc163658f66eb9d133cb079` |

The reader’s answers follow unedited.

## Answer

## 1. One idea

Yes. The big question is what to do when a system has no solution. Goal 1 answers it with the normal equations and the Pythagoras argument: e ∈ N(Aᵀ) is orthogonal to A(x̂−x) ∈ C(A). Goal 2 specialises this to A = [1 t] and reads Σeᵢ = 0 and Σtᵢeᵢ = 0 as e ⊥ columns. The closing task uses exactly these tools and nothing else.

I recomputed every number in both goals, the comics, the model solution and the cards, and found no error. Examples: x̂ = (2,1), p = (3,1,5), 49 = 14+35 and 20 = 14+6. For the closing task: AᵀA = [[6,4],[4,6]], Aᵀb = (8,2), x̂ = (2,−1), ‖e‖² = 6, 52 = 6+46. For the fit: 26D̂ = 13, heights (3, 4, 9/2, 13/2), errors (−1, 1, ½, −½), both sums 0. For the backward problem: line 4−t, q = (4,3,1,−1), both direction vectors orthogonal to (1,1,1,1) and (0,1,3,5).

Two weaknesses, neither blocking:
- Goal 1 asserts that the normal equations are "still solvable" for dependent columns without proof. The closing task does not need this, because it can be done via p ∈ C(A′).
- The reverse direction (data from a line) is taught only through the "new point" paragraph. It is derivable from secured knowledge: N(Aᵀ), dim = m−r, and the prior-goal fact that adding an element of C(A) to b leaves e unchanged.

## 2. Both editions

Call 3 lists no divergence. I spot-checked these against the German:
- the goals' examples and the comics;
- the task items and the grading note;
- all eleven steps, with their points and caps;
- the three performances and the cards;
- about ten prior-knowledge entries, including the logical qualifiers ("genau dann"/"exactly when").

They agree. The one wording difference I found is in goal 1. German says "genau dann ebenso gut, wenn Ax = Ax̂" (iff). English says "does exactly as well only when Ax = Ax̂". Only "only when" is one-directional in strict reading. I do not count it as a divergence, because both editions display the same Pythagoras identity. The English comic says "precisely when", and the English example states that all minimizers have error 14. I record it as a note.

I could not recompute the SHA digests from the text. The headers of all evidence files do carry the same contentSha256 and priorKnowledgeSha256.

## 3. Closing task

Computed numbers: the three ceilings of 8.75 are below the pass mark of 9, and the step total is 11. I confirmed this independently.

**minimality-proof** (`ls-split`, `ls-inequality`, `ls-minimum`, `ls-equality`).
- Counterexample script: unsolvability, x̂, p, e correct (`ls-normal` 0.75). It writes b−Ax = e+A(x̂−x) and shows Aᵀe = 0 (`ls-split` 0.5), then stops.
- It states "minimum 6 at (2,−1)" bare and shows only the check 52 = 6+46. That earns 0 for `ls-inequality`, `ls-minimum` and `ls-equality`.
- `ls-dependent` is full (0.5) and Part 2 is full (7.0). Total 8.75.
- Without the decomposition the total is 8.25.
- The ceiling is true, and the two bypasses I tried fail. Citing "solutions of the normal equations minimize" without both required statements gets 0. The single check 52 = 6+46 gets 0.

**fitted-residual-checks** (`fit-sums`).
- Counterexample: Part 1 full (4.0), `fit-normal` 0.75, `fit-errors` 0.25, `fit-picture` 0.25, `fit-backward` 3.0.
- In `fit-sums` it states both conditions and interprets them without arithmetic: 0.25+0.25 = 0.5. One computed sum plus its interpretation also gives 0.5, because the higher partial counts.
- Total 8.75. The ceiling is true.

**fit-data-family** (`fit-backward`).
- Counterexample: Part 1 4.0; the other Part 2 steps 4.0; in `fit-backward` the line (0.25), the heights (0.25) and one example y = q (0.25).
- Total 8.75. A bare correct family, or a family with only the necessity direction, is capped at 0.75 and gives the same total.
- The ceiling is true.

**Other correct methods.**
- Completed square with u = x₁−2, v = x₂+1 (6+6u²+8uv+6v², then 6+6(u+⅔v)²+(10/3)v²): `ls-split` 0.5, `ls-inequality` 1.75, `ls-minimum` 0.25, `ls-equality` 0.25 (both squares vanish only at 0). Total 11 if x̂ came from the normal equations. If it came from no normal equations at all, 10.75, which the task's explicit "aus den Normalgleichungen" justifies.
- Citation of the projection theorem with both required statements: full credit.
- Backward problem via Aᵀy = Aᵀq (y₁+y₂+y₃+y₄ = 7, y₂+3y₃+5y₄ = 1, so y = (6+2a+4b, 1−3a−5b, a, b)): this equals the official family with a = 1+u and b = −1+v. `fit-backward` 3.
- Centered times t−4: Σ(t−4)e = 3−1+0−2 = 0, so `fit-sums` is full. `fit-picture` is 0.25, or conceivably 0 under a literal reading (see remarks).

**Small slips with consequences.**
- Aᵀb₁ = 7 instead of 8: x̂ = (1.7, −0.8), own e = (0.9, −2.2, 0.4, 0.7). `ls-normal` 0.5, everything else full via follow-through and the explicit instruction to grade the argument despite a falsified e. Total 10.75.
- Σtb = 84 instead of 85: D = 6/13, C = 69/26, errors (−29, 25, 13, −9)/26, Σe = 0, Σte = 1. `fit-normal` 0.25, the rest full, no cap triggered. Total 10.5.
- Wrong y₁ coefficient in the family: `fit-backward` 2.5. Total 10.5.

All of these cost little.

## 4. Level

The level reader says above or comparable on every skill, with S2 (the optimality proof), S3 (the family of minimizers) and S6 (the reverse question) above the exams. Workload is estimated at 37–67 minutes against a stated pass mark of 9/11. I cannot check the MIT sources, so I rely on the reader's mapping, which names exam problems by exam and number only. It is plausible and consistent with the task. The level is comparable to or above the exams. The workload is heavy but there is no time limit.

## 5. Chat path

Both modes pass all phases.

**Manual.**
- Entry: the learner asked plainly to continue, and the coach activated goal 1.
- Instruction: mastery for goal 1 was saved after learner work.
- Pause: the stop was handled.
- Resumption: state was kept, with goal 1 true and goal 2 false. The learner chose the card first, then goal 2.
- Mastery for goal 2 was saved after learner work (the task there is also correct: 5/6+3/2·t, e = (1/6,−1/3,1/6), b₄ = 16/3).
- The closing task was presented in full, with no solution and no judgement before hand-in.
- Planned slip (‖e‖² = 5): the receipt is 10.75. I score it independently as 10.75 (`ls-minimum` 0/0.25, all else full). The deduction is limited to that step, and the coach explained it correctly.
- Next step: the learner chose "Orthonormale Richtungen".

**AutoPilot.**
- The backend chose goals 1, 2 and the closing task. The coach continued.
- The pause and resumption kept the state, and a due card came before the closing task.
- All of the submission earns 11/11 in my reading, matching the receipt.
- The area was chosen by the learner, and the goal by the backend.

**Recorded findings.**
- A coach working note, "Need fresh context for version, then set active goal.", is visible in English in the German chat at manual turn 6. It is a coach-protocol leak, not block content, and the phase checks still passed.
- In 8 turns the coach wrote Unicode maths (Aᵀ, ᵢ, ₄) outside TeX. This is inconsistent rendering only.
- The AutoPilot run had no findings.

**Limits of the evidence.**
- The planned slip was a final number with no follow-on use. The follow-on rule is therefore covered only by my own computation, not by the chat. AutoPilot had no slip.
- Coach statements beyond the secured knowledge appeared in the manual run (C(Aᵀ) = C(AᵀA), pseudoinverse). These are minor.

I judge neither recorded finding blocking.

## 6. Fix items

- **Blocking and fix items of the readings:** none. The path reader, the English comparison and the level reader label nothing blocking or fix, and no English divergence is listed.
- **listed (E), `ls-split`/`ls-inequality` boundary.** The content is unchanged and no reason was added by the follow-up. The reader's reason holds: the rubric explicitly excludes "Zerlegung mit Orthogonalität ohne Folgerung für die Abstände" and accepts a stated consequence. I accept that, and it is not blocking.
- **listed (E), `fit-picture` centered basis.** Unchanged. The general equivalence rule and the `fit-sums` wording cover it, and the effect is at most 0.25. Accepted.
- **listed (E), `ls-dependent` derivation by calculation.** Unchanged. "Jede gleichwertige Herleitung zählt", and the effect is at most 0.25. Accepted.
- **Notes of the readings** (rubric weighting of `ls-normal`, the all-or-nothing `fit-backward` and `fit-sums`, workload, the missing Pythagoras and residual conditions on the cards): unchanged and not resolved. They are design wishes, and none affects correctness, the criterion-2 numbers or the pass.

## Remarks

- **note** · chat phase resumption (manual, turn 6) · A coach working note in English ("Need fresh context for version, then set active goal.") is visible to the learner in the German chat; this is a coach-protocol leak, not block content, and it is unresolved.
- **note** · general (chat, manual turns 6–14) · The coach wrote maths in plain Unicode (Aᵀ, ᵢ, ₄) outside TeX in 8 turns; the rendering is inconsistent but readable.
- **note** · goal "Eine Kleinste-Quadrate-Lösung für ein unlösbares System bestimmen" · It states that the normal equations stay solvable for dependent columns without proof. The manual coach justified this with C(Aᵀ) = C(AᵀA) and added a pseudoinverse remark, neither secured by prior goals. The closing task does not depend on it.
- **note** · goal 1 text, English edition · "does exactly as well only when Ax = Ax̂" is logically weaker than the German "genau dann … wenn". The iff follows from the displayed identity and the comic, so I do not count it as a divergence.
- **note** · `ls-split` and `ls-inequality` · A 2.25-point cliff (0.5 versus 2.75, next to the pass mark) depends on whether a script states a consequence for the distances. The rubric text is explicit, but a grader could be inconsistent on the phrase "p ist der nächste Punkt" with "Ax ∈ C(A)".
- **note** · `fit-picture` · A literal reading of the spanning vectors could withhold 0.25 for the centered time basis, although the equivalence rule covers it.
- **note** · `ls-dependent` · The 0.25 for "p unchanged" is described by the column-space argument; a derivation by solving the singular normal equations should count under the equivalence rule, but a literal grader might withhold it.
- **note** · `ls-dependent` · The dependent-column family is not a declared indispensable performance; omitting it still passes (10.5), even though the goal text and the task both include it.
- **note** · `fit-sums` · 2.25 points are all-or-nothing for two short four-term sums; this is intentional and consistent with the task wording, but the weighting is disproportionate to the demand.
- **note** · `fit-backward` · The reverse direction is only hinted at in goal 2 and only derivable from N(Aᵀ) and the prior-goal facts; the 2.25 for both directions is all-or-nothing.
- **note** · cards · Neither card carries the Pythagoras reason for optimality or the conditions Σeᵢ = 0 and Σtᵢeᵢ = 0, which underlie two of the three indispensable performances.
- **note** · general · The level is above the exams and the workload is heavy (about 37–67 minutes); I could not verify the exam content or the exam point values and rely on the level reader.
- **note** · chat phase assessment · The planned slip was a final number with no follow-on use (and AutoPilot had no slip), so grading of follow-on errors was not exercised in the chat; I covered it by my own computation (10.75 and 10.5).
- **note** · `ls-normal` · A proof by completed square without normal equations loses the 0.25 for solving them; this is consistent with the task's explicit "aus den Normalgleichungen".
- **note** · general · I could not recompute the SHA digests of the files and parts; I could only confirm that the content hash and prior-knowledge hash agree across the path, level, chat and criterion-2 evidence.

Verdict: approved

