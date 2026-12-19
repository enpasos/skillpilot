# Level comparison · Fourier: Reihen, Matrix und schnelle Transformation

| | |
|---|---|
| Block | Fourier: Reihen, Matrix und schnelle Transformation (`07506457-ee33-54ff-a79c-2b335a40f0ad`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:f67b732c5977a3e6ec3d4a95943675652476c781ac6b6f18adac1ba0580f785d` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

No exam problem examines Fourier series, the Fourier matrix or the FFT directly. The course links none. Where a skill has no exam counterpart, I judge it by the level at which the exams use the same moves as steps.

| Skill | Mapped exam problems |
|---|---|
| A. Coefficients as inner products, best approximation in a span of orthogonal functions, Pythagoras for the distance, reverse and constructed variants | Quiz 2, Problem 2(a) and 2(c) (nearest vector, projection onto orthonormal vectors); Quiz 2, Problem 1(a); Final, Problem 2(b) and 2(c) (least squares, plus a reverse question on the data) |
| B. Roots of unity and Fourier matrix entries, symmetric versus Hermitian, general-n column orthogonality, Gram matrix and unitary scaling, F², F⁴, eigenvalue candidates | Quiz 3, Problem 1(a)–(c) (a matrix proved to square to I, eigenvalues from that); Final, Problem 5(b) (A³ = I, so λ³ = 1); Quiz 2, Problem 3(a)–(d) (general-n argument via eigenvalues); Quiz 3, Problem 3(a) (complex eigenvalues); Final, Problem 8(a) |
| C. Inverse of F and recovering coefficients from values, with conjugate weights | Final, Problem 3(a) and 3(c) (inverse built from given factors); Quiz 2, Problem 2(b) (solution formula with orthonormal columns); Quiz 2, Problem 2(c) |
| D. Splitting into half-size transforms, combining with twiddle factors, factorization with explicit factors, row check, operation count, why n must be even | No direct match. Nearest are Quiz 1, Problem 1(b) (explicit matrix product relating R and A), Quiz 1, Problem 2(c) (block structure), Final, Problem 1(a) (LU factorization), Final, Problem 8(c) |

## 2. Demand

**A.**
- The task has no integrals, because the inner products are given.
- It asks for routine coefficient computation, a case-specific minimality justification, a Pythagoras distance, a reverse question (the values of s), and a constructed function g with an unseen orthogonal remainder.
- The exams show the same mix. Quiz 2, Problem 2 is conceptual, Final, Problem 2 is computational, and Final, Problem 2(c) is a reverse question.
- The task adds a justification the exams only ask in general terms, here tied to concrete data.
- Its numeric load is lighter than a 2×2 normal-equation solve.

**B.**
- The task needs general-n proof, which Quiz 2, Problem 3 and Quiz 3, Problem 1 also require.
- It needs F² and F⁴ with an index-sum argument, and an eigenvalue-candidate argument from a power. The latter is the same move as Final, Problem 5(b).
- Transfer to complex entries and Hermitian structure goes beyond the exams, which stay mostly real and use complex numbers only for eigenvalues in Quiz 3, Problem 3.
- The geometric-sum proof is short. The demand is comparable to the justification in Quiz 3, Problem 1, with more complex bookkeeping.

**C.**
- The inverse is standard once unitarity is known.
- The d₁ computation takes five products of complex numbers with √3, summed and divided, all by hand.
- Conceptually this is Quiz 2, Problem 2(b)/(c) (coefficients as inner products). Arithmetically it is heavier than anything in the four exams, where numbers stay simple because no calculators are allowed.
- Rubric gate: elimination does not earn the point, so the weighting step must actually be shown.

**D.**
- Split and combine are two small transforms plus six twiddle products. The factorization requires explicit 6×6 factors (P, block diagonal, D, butterfly).
- The explicit factors go beyond Quiz 1, Problem 1(b), which uses 3×3 factors.
- The row-4 check is a verification that the exams do not ask for.
- The count and the equation 2^ℓ = 4ℓ form a reverse question with a short uniqueness argument. This is routine plus a small transfer.
- The "why even n" part is a short justification.

## 3. Steps and workload

Estimates for a well-prepared student, working by hand:

| Part | Content | Time |
|---|---|---|
| Item 1 | About 10 short steps | 15–20 min |
| Item 2 | Roots, two rows, symmetry, general proof, Gram matrix, F² entries, F⁴, eigenvalues, inverse, d₀, d₃, d₁ (five complex products) | 35–45 min |
| Item 3 | Two half transforms, six combinations, explicit factors, row check, counts, uniqueness, evenness argument | 25–35 min |
| **Total** | | **about 75–100 min** |

- Pro rata at 20 points, a quiz would allot about 12 min. That comparison is not meaningful here, because a closing task is not scored like a quiz.
- The task is larger than a whole one-hour quiz. A single quiz problem, such as Quiz 2, Problem 3 (40 points, 4 parts, roughly 25 min pro rata), is much smaller than any one of the three items.
- Final, Problem 2 and Problem 3 (11 points each) are each smaller than item 1 or item 3 alone.
- No time budget is stated for the task. Whether this is fair depends on that budget. For a closing task of a whole course I do not regard it as clearly unfair.

## 4. Judgement

- **A. Comparable.** Mixed routine, justification and reverse questions as in Quiz 2, Problem 2 and Final, Problem 2. It is slightly above because it adds case-bound justification and a constructed-function question.
- **B. Comparable to above.** The proof and reverse eigenvalue move match Quiz 3, Problem 1 and Final, Problem 5(b). The complex setting and the general-n argument raise it.
- **C. Above.** The concept matches Quiz 2, Problem 2(b)/(c), but the complex arithmetic and the required weighted sum exceed the exam arithmetic.
- **D. Above.** No exam asks for this skill. Judged by its component steps, the explicit large factorization, the check and the counting are more work than Quiz 1, Problem 1(b), and the transform arithmetic is heavier than any exam step.

The task reaches the exam level on every skill. It exceeds it in demand and workload, but not so far that the workload is clearly unfair.

## Findings
- **note** · general · The expected workload is about 75–100 min, more than a whole one-hour quiz. The task states no time budget. State the intended time, or confirm that learners have at least that much, so the extra demand stays fair.
- **fix** · fs-norm · This scoring step mixes a general grading rule (small-error cap, no consequential-error penalty) with the actual coefficient criterion (a₀=3, a₁=4, b₁=−5, a₂=1, b₂=2, divisions by 2π and π). The 0.5 P is then ambiguous: is it for the rule or for the coefficients? Split the general rule from the coefficient criterion, give it a clear id, and keep the 0.5 P on the coefficients only.
- **fix** · task item 3 / fft-count · "Zählweise des Kurses" is not defined in the task text. The rubric fixes n² for the direct product and ½·n·log₂n for the FFT, which implicitly counts the trivial multiplication by 1 in D. State the convention in the task, or accept other clearly labelled conventions explicitly with their translation, as the rubric already does for an intermediate route.
- **note** · task item 3 · "Schreibe dann F₆ als Produkt …, das deine Rechnung ausführt" is conditional after the polynomial-route sentence. Make it unconditional, so it is clear the factorization, its entries and the row-4 check are asked on either route.
- **note** · fm-coeff · The d₁ sum with five complex products containing √3 is the main arithmetic hurdle and is heavier than any exam arithmetic. The one-time 0.5 P error cap handles slips. Consider giving the task's own hint that conjugate pairs v₁, v₅ and v₂, v₄ combine, or accept that pairing explicitly (the rubric already allows it).
- **note** · task item 1 · The norms ‖1‖² = 2π and ‖cos kx‖² = ‖sin kx‖² = π are not given. The task only says "use the properties from the Fourier series", and the rubric treats wrong norms as not demonstrated. Fine for a closing task, but say that these norms are to be recalled and used.
- **note** · fm-general · The solution's inner product conjugates the first column, but the task does not state the convention. Any consistent convention gives the same result, so the rubric should say so.

Overall level: above

Verdict: confirmed
