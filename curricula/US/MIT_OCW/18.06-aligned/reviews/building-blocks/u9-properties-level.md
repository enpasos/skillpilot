# Level comparison · Determinanten: Eigenschaften, Elimination und Leibniz-Formel

| | |
|---|---|
| Block | Determinanten: Eigenschaften, Elimination und Leibniz-Formel (`d59125b9-4788-55fd-9835-8b60fa0c25e4`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:474932b30dc9ec79ebb6282846d175bc65d6379a7782617d3b378747af76b817` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills and mapping

I recomputed the task and the model solution independently (all four parts, including both triangular forms, `det M = 88 − 20q`, `det N = 3 − 9x`, and the 2×2 example `S² = −I`). They are correct, and the rubric weights add up to 20.

Determinants appear only in Quiz 2, Problem 3 and Final, Problem 7. Quiz 1 is outside the scope, since it covers chapters 1 to 3.4. Quiz 3 has no determinant problem.

| Skill in the task | Exam problems that examine it |
|---|---|
| A. Row-wise linearity (task item 1) | Quiz 2, Problem 3(a) (factoring a constant out of a row, adding rows); Final, Problem 7(c) (linearity in row 1). Final, Problem 7(a) (equal rows give 0) is linked but not examined by the task. |
| B. Elimination with determinant bookkeeping, two routes, singular parameter (item 2) | Quiz 2, Problem 3(a); partly Final, Problem 7(a) and (b), where determinants are found by structure rather than elimination. |
| C. Product, transpose and inverse rules; justifications (item 3) | No exam problem. At step level: Quiz 2, Problem 3(d) uses determinant = product of eigenvalues. For the proof style only: Quiz 3, Problem 1(a) and Final, Problem 8(a) and (b). |
| D. Leibniz formula (item 4) | No exam problem. The nearest are the cofactor uses in Final, Problem 7(b) and (c) and Quiz 2, Problem 3(b). |
| E. Reverse questions (t, q, x with det = 0; "no real S"; values of det Q) | Only a sanity check at the end of Final, Problem 7(c). Otherwise no exam problem. |

## 2. Demand

- **A.** The exams use linearity once, in a single row, with a hint (Final, Problem 7(c)), or as "factor a row constant" inside Quiz 2, Problem 3(a). The task asks for five linear combinations, a reverse question for `t`, a multi-row case `A + W` that needs an explanation of why additivity fails, and a cyclic row permutation. This is transfer plus justification and goes beyond the exams.
- **B.** Quiz 2, Problem 3(a) is symbolic in n and needs a structural idea, but it is guided by a hint. The task uses a concrete 4×4 matrix with a parameter, a forced swap, and a second route that must avoid swaps. It also demands comparison of the two triangular forms and sign bookkeeping. This is routine computation done twice, with a self-check built in. Its transfer demand is lower than the exam's, and the scaffolding is heavy because the first moves are prescribed.
- **C.** Routine computation with the rules, which the exams use only as steps. On top of that, the task asks for two short proofs (a determinant-based non-existence argument and `det Q = ±1`) and the construction of a 2×2 example. This is above the exams on this topic, since no exam problem asks for it.
- **D.** The exams use cofactors on one 4×4 pattern. The task asks for a term-by-term permutation analysis of a 4×4 matrix with cofactor expansion and elimination forbidden, plus the n! count and the anti-diagonal signs for n = 3 and n = 4. No exam problem demands this, so it is above the exams.
- **E.** The reverse steps are linear equations in one unknown. That is routine, and it is carried by the exams only at step level.

## 3. Steps and workload

| Item | Steps | Estimated time (well-prepared) |
|---|---|---|
| 1 | about 6 results | 8–10 min |
| 2 | about 10 operations, two triangular forms, comparison, 3 short explanations | 15–18 min |
| 3 | 3 products, column swap, 2 arguments, 1 construction, 2 matrices | 8–10 min |
| 4 | 4 permutation terms with signs, count, 2 sign arguments | 12–15 min |
| **Total** | | **about 40–55 min** |

The comparison with the exams:

- **Quiz 2, Problem 3(a):** by its rubric it carries 8 points, about 5 min pro rata.
- **Final, Problem 7:** 11 points for three small determinant parts.
- **Pro rata for 20 points in a quiz:** about 12 min.

The task is therefore three to four times the pro-rata load. It covers a whole unit and fits one sitting. I cannot establish that it is clearly unfair, because the learner's time is not given.

## 4. Judgement

- **A. Linearity:** above. It is multi-row, has a reverse question, and asks for an explanation.
- **B. Elimination:** comparable. There is more routine work and a built-in consistency check, but less structural transfer than Quiz 2, Problem 3(a).
- **C. Product, transpose and inverse rules:** comparable for the routine part, above for the justification and construction parts. No exam problem examines it directly.
- **D. Leibniz:** above. The exams only use cofactors.
- **E. Reverse questions:** comparable, but weighted so low that they can be skipped (see the first finding).

## Findings
- **fix** · general (scoring) · The items worth 0.25–0.75 points add up to 5.5 points. The reverse questions alone (`prop-backward`, `elim-backward`, `prod-square`, `prod-orthogonal`, `big-backward`) are worth 2.0. A learner can skip all of them and still pass with 18 of 20. At the same time, `prop-sum`, `elim-value` and `big-value` (3.5, 3.5 and 3.75 points) must each be almost flawless, because losing any one of them means failing. The stated skill "Zusammenhänge rückwärts anwenden" is therefore not enforced. Rebalance the weights or make the reverse items count toward the pass.
- **fix** · task item 4 / `big-value` · Only elimination and cofactor expansion are excluded. A learner could permute rows and columns and use the block structure `[5 2; 4 1]` and `[3 1; 1 x]`. The task and rubric do not say whether this counts as a Leibniz route. State it explicitly, either as excluded or as acceptable with the sign shown.
- **fix** · `elim-backward` · The sentence "Kein Nachweis dieses Schrittes durch ein q aus einer Determinante, die nicht aus U ermittelt wurde …" is garbled. It is unclear whether it is a prohibition or a point condition. Rewrite it clearly.
- **note** · `big-terms` and model solution · The remark about x = 0 (the two terms with factor x vanish) is not asked for in the task. It looks like leftover material.
- **note** · `prop-split` · The general grading rules are attached to the first criterion. They mention units and rounding, which do not apply here, and the id does not match the content. Move them to a general header.
- **note** · task item 3 · It refers to "Teilaufgabe 1" although the items are numbered tasks 1–4. Use consistent wording.
- **note** · general (exam links) · Final, Problem 7(a), "equal rows give 0", is linked but not examined. The better fits would be Final, Problem 7(b) and Quiz 2, Problem 3(b) for the cofactor and Leibniz skill. Consider adding a dependent-rows item, or fix the links.
- **note** · general (raising demand) · The task is concrete and scaffolded. The exams reward structural transfer, such as a pattern matrix of general size (Quiz 2, Problem 3(a)) or a parametric row (Final, Problem 7(c)). One structured, general-n item would add that transfer while the task already clearly exceeds the exams in volume.
- **note** · general (workload) · I estimate 40–55 min, against about 12 min pro rata for 20 points in a quiz. The expected time is not stated. I did not find the workload clearly unfair, since the learner's time is unknown, but the expected time should be published and the load checked against it.

Overall level: above

Verdict: confirmed
