# Level comparison · Kompression in einer guten Basis

| | |
|---|---|
| Block | Kompression in einer guten Basis (`d04f4760-2510-5e42-93e8-0ee7d2b46147`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:36f3334a759c2d681637df33e82a24d7ee2480004aecb42146867cfc32744463` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills and mapped exam problems

No exam problem is linked in the course ("none"). I looked through all four exams. None examines compression, the choice of which coefficients to keep, or the effect of cross terms. I therefore judge each skill by the nearest exam problems and by the level at which the exams use it as a step.

| Skill of the task | Nearest exam problems |
|---|---|
| S1. Coefficients in an orthogonal basis by dot product divided by squared length; error equals the sum of the squared lengths of the omitted parts | Quiz 2, Problem 2(c) (projection onto orthonormal vectors, symbolic); Quiz 2, Problem 2(b) (simplification when the columns are orthonormal); Final, Problem 6(a) (orthonormal eigenvectors) |
| S2. Coefficients in a non-orthogonal 3×3 basis (solving F c = y) | Quiz 1, Problem 4(b) (solvability by elimination); Quiz 3, Problem 3(a) and Final, Problem 4(b) (writing a vector as a combination of eigenvectors); Final, Problem 3(a) (AV = B, find A) |
| S3. Choosing which coefficients to keep by comparing the squared lengths of the pieces (transfer to a compression setting) | No exam examines it. The nearest are Final, Problem 2(b) and 2(c), and Quiz 2, Problem 2(a), where "best" is found by optimisation. |
| S4. Nearest vector in the span of the kept vectors (projection, normal equations, the plane x₁ = x₃) | Quiz 2, Problems 1(a) and 2(a); Final, Problem 2(b); Final, Problem 5(c) (conceptual) |
| S5. Why the compressed row differs from the nearest vector (error not perpendicular, cross term) | No direct exam analogue. Nearest are Quiz 2, Problem 2(a) (what is perpendicular to the error) and Final, Problem 6(b) (Gram–Schmidt fails or works) |
| S6. Explain why orthogonal bases are used | Quiz 2, Problem 2(a)–(b); Final, Problem 6(c); Quiz 1, Problem 4(a) (short conceptual explanations) |

## 2. Demand

- **S1 (routine).** Four dot products with small numbers, plus a ranking by weighted size. This is routine, lighter than Quiz 2, Problem 1(a). It is combined with a transfer step: the rule by absolute value fails because the basis vectors have different lengths. The exams have no such step.
- **S2 (routine).** Elimination on a 3×3 system. This is at the level of Quiz 1, Problem 4(b) and Quiz 3, Problem 3(a). The model solution supplies F⁻¹, but a learner solves the system by elimination.
- **S3 (transfer).**
  - The kept pair is found by comparing three candidate errors.
  - The single coefficient is found by comparing three more candidate errors, each a vector norm.
  - This has no exam counterpart. It is transfer and mild justification, above routine.
- **S4 (routine, with a reverse-style twist).**
  - The numbers are the same kind as in Final, Problem 2(b). The 2×2 normal equations have entries up to about 260, so the arithmetic is heavier than in Final, Problem 2(b).
  - The shortcut (the plane x₁ = x₃, so the first and third entries are averaged) lowers the work.
  - The reverse question of Final, Problem 2(c) has no real counterpart in the task.
- **S5 (justification).** The task asks the learner to expand the error of the omitted pieces, find the cross term, and explain why it matters, using concrete data. The exams ask for conceptual explanations of this kind, but not for this specific justification. I rate it at least comparable.
- **S6 (justification).** A short explanation anchored in the two earlier parts, comparable to the explanation items in Quiz 2, Problem 2(a) and Final, Problem 6(c).

No part of the task demands a general proof. The exams include short proofs (Quiz 3, Problem 1(a) and 1(c); Final, Problem 8(a) and 8(b)). The task uses concrete data only.

## 3. Steps and workload

I count about 30 to 35 distinct steps for a well-prepared student:

| Part | Content | Time |
|---|---|---|
| Item 1 | Coefficients, four lengths, pair selection, magnitude rule, perpendicularity check | 8–10 min |
| Item 2 | 3×3 solve, pieces, pair, rule, three single candidates, cross term, normal equations or averaging, explanation | 22–28 min |
| Item 3 | Explanation | about 5 min |
| Total | | about 35–45 min, writing included |

At 0.6 min per point, Quiz 2, Problem 2 (30–34 points) corresponds to about 18–20 min. Quiz 2, Problems 1 and 2 together (about 64 points) correspond to about 38 min. The task therefore matches two full quiz problems. That is at the upper end of fair for a closing task, but not unfair. No time limit is stated for the learner.

## 4. Judgement

- **S1:** below as pure arithmetic, comparable overall because of the length-weighting transfer step.
- **S2:** comparable (routine, as in the exams).
- **S3:** above. The exams have no analogue, and it demands transfer plus comparison of candidates.
- **S4:** comparable. The arithmetic is as heavy as Final, Problem 2(b), but there is no reverse question.
- **S5:** comparable to above. It is a justification on concrete data.
- **S6:** comparable.

Overall the task reaches the exam level. It does so through the combination of transfer and justification rather than through heavier computation. The workload is fair, near the upper end.

## Findings

- **fix** · task item 2 ("Behalte nur einen Koeffizienten …", "Welche beiden Koeffizienten musst du behalten") · The task does not state that the kept coefficients stay unchanged and are the values transmitted. The rubric relies on this convention in `comp-pair`. A learner could instead re-optimise the single kept coefficient. That reading gives a different winner (f₁ with squared error about 18.2, against f₂ with 381), and it earns no credit under the rubric. State the convention in the task text.
- **fix** · general (pass condition) · "Zum Bestehen sind … erforderlich" does not say whether full marks or only non-zero marks on `comp-orth-keep` and `comp-single` are needed. State this exactly.
- **note** · `comp-single` and `comp-why` · The missing cross-term justification costs up to 1.75 points in `comp-single` and a further 0.5 in `comp-why`. That makes 2.25 points in total, which already drops a learner below the pass mark of 8. This is deliberate, but it concentrates the grade on one idea.
- **note** · general · The task has no reverse question and no general justification. For example, it could ask the learner to prove the Pythagoras identity for omitted parts in an orthogonal basis, or to construct a vector y for which the magnitude rule happens to be optimal. This would match Final, Problem 2(c) and the short proofs in Quiz 3, Problem 1.
- **note** · task item 2 (workload) · About 40 minutes is equivalent to roughly 65 quiz points. This is acceptable, but it should not grow further. The averaging shortcut for the plane x₁ = x₃ keeps the projection part short and should stay.

Overall level: comparable

Verdict: confirmed
