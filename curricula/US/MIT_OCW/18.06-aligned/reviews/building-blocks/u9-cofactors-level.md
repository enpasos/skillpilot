# Level comparison · Kofaktoren, Inverse, cramersche Regel und Volumen

| | |
|---|---|
| Block | Kofaktoren, Inverse, cramersche Regel und Volumen (`953f3fe3-b26a-5c34-9fa7-37266310f4d9`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:068efd5966d48798542af2fbf3485e8faee65e4dcf0c7f1d45ad84f703c18c66` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Review of the closing task "Kofaktoren, Inverse, cramersche Regel und Volumen"

I recomputed all numbers and found the model solution correct:
- det K = −4s − 2
- A⁻¹ = (1/7)Cᵀ, with det A_t = 7 + t
- x₃ = (4−c)/3, x₁ = (c−1)/3, c = 5/2
- area 23/2, y ∈ {4, 4/5}, volumes 7, 7 and 21

The rubric points sum to 20.

## 1. Skills and mapping to the exams

| Skill in the task | Exam problems that examine it |
|---|---|
| A. Cofactor expansion of a 4×4 determinant, a parameter, a reverse question, a cross-check along a row | Final, Problem 7(b) (cofactor C₁₁ used to get a determinant), Final, Problem 7(c) (expansion/linearity in a row, with a check), Final, Problem 7(a). As a step: Quiz 2, Problem 3(a). |
| B. Inverse from cofactors, with proof of AC^T = (det A)·I and a parametric inverse entry | Quiz 2, Problem 3(b) (an inverse entry as a ratio of determinants, applied to a structured matrix). The general identity is not examined anywhere. |
| C. Cramer's rule, with justification | No exam problem examines it directly. Quiz 2, Problem 3(b) only uses the closely related cofactor formula for the inverse. |
| D. Area and volume by determinants, and effects of shear and scaling | Final, Problem 7(b) (a determinant as the volume of a box). As steps: Quiz 2, Problem 3(a) and Final, Problem 7(c) (row operations, factoring out a factor, linearity). No exam problem asks for the area of a triangle or the volume of a parallelepiped from given coordinates. |

The course links Quiz 2, Problem 3(b) and Final, Problem 7(b). Both are correct. I would add Final, Problem 7(c) and Quiz 2, Problem 3(a).

## 2. Demand

**A. Cofactor expansion**
- Routine: the task computes two 3×3 minors with signs, then two more for the s = 0 check. The exams use structured 0/1 matrices where a cofactor drops out quickly (Final, Problem 7).
- Reverse question: s for det K = 0 is comparable to Final, Problem 7(c)'s check at a special value.
- There is no proof and no transfer.

**B. Inverse by cofactors**
- Routine: the task asks for all nine cofactors, det A and the full transposed matrix. Quiz 2, Problem 3(b) asks for one entry.
- Justification: the task asks for two concrete entries of AC^T and then a general proof for arbitrary H. No exam problem asks for this identity.
- Reverse: the parametric entry (1−2t)/(7+t) and its zero. This is a transfer to a new situation and goes beyond what Quiz 2, Problem 3(b) demands.

**C. Cramer's rule**
- Routine: three 3×3 determinants with a parameter, then two reverse questions.
- Justification: a derivation of the rule, via the product rule, the cofactor formula or linearity. No exam problem asks for a derivation like this. The nearest justifications are the short "show" items in Quiz 3, Problem 1(a) and Final, Problem 8(a)/(b), which are simpler.
- Because the exams do not examine the rule, I judge it by the level of determinant evaluation inside other problems. That level is lower than this task's.

**D. Area and volume**
- Routine: a triangle and a parallelepiped computed from coordinates, plus a parameter question with an absolute value (two solutions).
- Justification: the task asks why the triangle's value is halved and the parallelepiped's is not. Final, Problem 7(b) only asks "which region?".
- Transfer: shear and scaling of an edge without recomputing. This is at the level of the row-operation reasoning in Quiz 2, Problem 3(a) and Final, Problem 7(c).

## 3. Steps and workload

Estimates for a well-prepared student without a calculator:

| Item | Content | Estimated time |
|---|---|---|
| 1 | four 3×3 determinants, signs, one equation | about 12 min |
| 2 | nine 2×2 cofactors, det A, two product entries, general proof, A_t entry | about 25 min |
| 3 | three 3×3 determinants, two quotients, the justification | about 12 min |
| 4 | two 2×2 and one 3×3 determinant, a parameter equation, the comparison, shear and scaling | about 12 min |

That is about 60 minutes, and it includes writing out reasons that name rows, columns and entries.

Comparison with the exams:
- Quiz 2, Problem 3(b) carries 10 of 100 points, which is about 6 minutes pro rata.
- Final, Problem 7 carries 11 points in total, and its whole content is one skill (determinants), not four.
- This task therefore asks for a full quiz-hour on one topic area, several times the exam density per skill. For the 85 % pass mark, the proofs in items 2 and 3 are needed.

## 4. Judgement per skill

- **A. Cofactor expansion:** comparable, slightly above in routine load. The exam cofactor items are structured shortcuts, and the task asks for numerical 3×3 minors.
- **B. Inverse by cofactors:** above. It asks for the full inverse, a parametric transfer and a general proof, where the exam asks for one entry as a ratio.
- **C. Cramer's rule:** above. No exam examines it, and as a step-level skill the task asks for a derivation that the exams never request.
- **D. Area and volume:** comparable to above. The exams use the volume interpretation only conceptually. The shear and scaling reasoning matches their level.

Overall, the task is at or above exam level on every skill, with no skill below. The workload is heavy but not clearly unfair.

## Findings
- **fix** · task item 2 · "Matrix, die du durch det A geteilt hast" makes the entries of the product 1 and 0, but the task asks for the values det A and 0. The rubric uses A·Cᵀ. Say explicitly that the product is A·Cᵀ before dividing.
- **fix** · inv-offdiag · The 3.5 points bundle the concrete (2,3) entry with the general proof for arbitrary H. Only a cap of 0.25 for partial work is stated, so it is unclear how many points the concrete entry earns alone and how many the proof earns.
- **note** · cof-value · The three points go to the one-line sum −4s − 2, while the real work (the two 3×3 minors and the signs) is scored at 0.25 each. The weighting does not reflect the effort.
- **note** · general · The workload is about 60 minutes, roughly a full quiz-hour, for one topic area. This is at the upper end, and no time budget is stated. State the available time, or reduce the checking work in items 1 and 4, so the fairness can be judged.
- **note** · task item 3 · "Berechne beide Koordinaten" is odd for x ∈ ℝ³, since x₁ and x₃ are asked and x₂ is not. Name x₁ and x₃.
- **note** · general · No exam problem examines Cramer's rule or the area of a triangle from coordinates. Add Final, Problem 7(c) and Quiz 2, Problem 3(a) to the links for the determinant steps.

Overall level: above

Verdict: confirmed
