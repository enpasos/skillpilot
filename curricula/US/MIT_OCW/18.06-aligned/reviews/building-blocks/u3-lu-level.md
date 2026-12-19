# Level comparison · Elimination als $A = LU$

| | |
|---|---|
| Block | Elimination als $A = LU$ (`684be705-e7a9-58bb-9922-03def1d1e305`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:00df006eab4bc60881fbceb2a0901d6f8c14b8739f4e03998804ea2436d53026` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Review: closing task "Elimination als A = LU"

## 1. Skills

The course links no exam problems to this block, so I searched all four exams.

| # | Skill in the task | Exam problems that examine it |
|---|---|---|
| S1 | Elimination steps as elementary matrices: multipliers, order of multiplication, U, the undoing matrix | Quiz 1, Problem 1(b): from given multipliers, builds the product of elimination matrices and uses its inverse to recover A and b. Elimination to reduced form also appears in Quiz 1, Problems 1(a), 2(a), 2(c), 4(b), but without matrices. |
| S2 | Inverse of a product in reverse order: proof, and a reverse question (C⁻¹ from B and (BC)⁻¹) | No problem asks for the rule itself. It is used as a step in Quiz 2, Problem 2(b). Reverse "find the matrix from a matrix equation" questions appear in Final, Problem 3(a) and 3(c). Quiz 3, Problem 1(a) is "show by multiplying" in the same spirit. |
| S3 | A = LU, A = LDU, solving with L and U (forward and back substitution), effect of changing one entry on L, U and the third pivot | Final, Problem 1(a) (L and U of a 3×4 matrix) is the only direct match. Final, Problem 1(d) and Quiz 1, Problem 4(b) solve Ax = b, but by augmented elimination, not with stored factors. No exam problem asks for LDU, forward/back substitution with L and U, or a parametric pivot question. |
| S4 | Operation counts (≈n³/3 for elimination, ≈n² per right side), scaling, reuse of L and U | None. Counts do not appear even as a step inside other problems. |

## 2. Demand

- **S1.** The task is routine computation on a 3×3 matrix with small integers, plus two light justifications: a row check and the order of multiplication. It also asks for the undoing matrix. Quiz 1, Problem 1(b) is routine too, and slightly more demanding in one respect: it uses the product E = E31E21 and then its inverse to reconstruct A and b. The task is comparable.
- **S2.** The task has three parts: a short proof by multiplying, a justification of why the order reverses, and a reverse question with a required explanation of why the formula holds. This goes beyond the exams' use of the rule as a silent step in Quiz 2, Problem 2(b). The reverse question is the same kind as Final, Problem 3(a) and 3(c), and the proof is the same kind as Quiz 3, Problem 1(a). The task is comparable to slightly above.
- **S3.** The task has these parts:
  - Routine: L and U, a row check, LDU, and the two triangular solves. Final, Problem 1(a) is routine too, but it includes a rectangular, rank-deficient case that this task lacks.
  - Transfer: solving with stored factors, where the rubric explicitly denies credit for re-eliminating, and the check Ax = b.
  - Reverse or justification: the question of what changes if one entry of A changes, which q kills the third pivot, and why nothing else changes.

  The exams have no counterpart to LDU, to solving with stored L and U, or to the entry-change question. The task is above the exam level.
- **S4.** No exam comparison is possible. The demand is recall of two formulas plus a scaling inference and a ratio (n/3). Conceptually it is light, but it is not examined, so it adds content beyond the exams.

## 3. Steps and workload

Estimates for a well-prepared student without a calculator:

| Part | Content | Steps | Time |
|---|---|---|---|
| 1 | 3 multipliers, 3 matrices, U, row check, order, undoing matrix | ~10 | 7–8 min |
| 2 | Product of inverses and its reason, proof, reverse question with one 2×2 product | ~6 | 7–8 min |
| 3 | L, check, LDU, two triangular solves, check, parametric question | ~14 | 15 min |
| 4 | Three estimates, ratio, justification | ~5 | 5 min |
| Total | | ~35 | about 35–40 min |

Pro rata, 20 points of a 100-point, 60-minute quiz would be about 12 minutes. Quiz 1, Problem 1(b) is 10 points, so about 6 minutes, and the task's comparable part 1 takes roughly 7–8 minutes. The task therefore runs at about three times the quiz rate. The arithmetic is light, though, and the task covers one topic only. For the final exam, only content can be compared: Final, Problem 1 (12 points) has four parts, and the LU part is a fraction of it. The task's S3 alone is clearly heavier than that part.

## 4. Judgement

| Skill | Level | Why |
|---|---|---|
| S1 | comparable | Same routine computation as Quiz 1, Problem 1(b), plus a little justification. |
| S2 | comparable to above | The proof and the reverse question match or exceed the exams' use of the rule. |
| S3 | above | LDU, stored-factor solving and the entry-change question go beyond Final, Problem 1(a). |
| S4 | not examined, so extra | There is no exam level to compare against. |

No skill is below the exam level. The workload is high but not clearly unfair, given the small numbers.

## Findings

- **fix** · task item 1 · The task never states the multiplier convention (ℓ is the multiple subtracted, so adding 3 times row 1 gives ℓ₂₁ = −3). It appears only in the model solution. A learner who writes ℓ₂₁ = 3 and puts +3 in L loses points on L and LU although the elimination is right.
- **fix** · elimination-multipliers · The asked multipliers earn the point only if a matrix product is also shown. A learner with correct multipliers but no product loses a point that mixes two skills. Split it, for example 0.5 for the multipliers and 0.5 for the product check.
- **fix** · lu-ldu · This step is 3.5 points, of which 2.5 are for "the complete decomposition", meaning the lower factor and the assembly of the three factors. That overlaps lu-lower (0.75) and lu-check (0.5), so L is rewarded twice, and the diagonal split itself, the actual LDU skill, is worth only 1. Rebalance the points and state explicitly what the 2.5 points reward beyond lu-lower.
- **fix** · task item 4 · The task does not state the counting convention (a multiplication plus a subtraction counted as one operation). It also does not state that time is proportional to the operation count. The rubric accepts the doubled counts only if the learner states them, so a learner who gives no convention risks losing points through no fault of their own. Add the convention to the task, or require the learner to state it.
- **note** · inverse-check · The 0.5-point cap for anyone holding the rule (BC)⁻¹ = B⁻¹C⁻¹ covers four steps worth 3.75 points. It also removes the 1.25 points of inverse-reverse even when the concrete E-product reversal is correct. The rule is clear but harsh and slightly at odds with "no follow-on errors". Consider capping only the steps that depend on the wrong rule.
- **note** · lu-backward · Four asked results (L and the first two rows of U unchanged, U₃₃ = q + 5, q = −5, the reason) share 0.75 points. The partial-credit split is not specified. Say how many points each result is worth.
- **note** · general · Skill S4 (operation counts) is examined in none of the four MIT exams, and LDU and solving with stored factors are not examined either. Together these make up about 7 of 20 points, which is demand beyond the exams, not a shortfall.
- **note** · general · The pass mark of 17 of 20 allows at most 3 points lost. Missing either the cost block (3.75 points) or the LDU block (3.5 points) is therefore fatal, although neither is examined by MIT. Together with the 0.5-point small-error rule, this is a very strict standard for material the exams do not test. Consider a lower pass mark or lower weights for these blocks.
- **note** · general · The estimated working time of about 35–40 minutes is roughly three times the quiz pro-rata rate for 20 points. It is acceptable for a take-home closing task, but it would be too long under real exam conditions. If time is tight, drop one item rather than adding more.
- **note** · general · All parts use a regular 3×3 matrix without row exchanges. The only singular case, q = −5, appears as a one-line question. Final, Problem 1(a) tests the rank-deficient case, so adding a short question on a missing pivot in the middle would raise demand slightly. The task's mathematics (L, U, c, x, q + 5, q = −5, C⁻¹, 7.2×10⁷, 3.6×10⁵, 16 s, 200) is correct, and the rubric points sum to 20.

Overall level: above

Verdict: confirmed
