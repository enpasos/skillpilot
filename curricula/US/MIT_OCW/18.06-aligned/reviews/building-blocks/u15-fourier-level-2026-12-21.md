# Level comparison · Fourier: Reihen, Matrix und schnelle Transformation

| | |
|---|---|
| Block | Fourier: Reihen, Matrix und schnelle Transformation (`07506457-ee33-54ff-a79c-2b335a40f0ad`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:4de0384219c08eb863b785832b6cb54109d4dce8bcd93acb5f45e104b4c1dc94` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review of the closing task, "Fourier: Reihen, Matrix und schnelle Transformation"

I checked all the task's arithmetic and the model solution independently, and found no mathematical error. The checks cover the coefficients, 59π, 11π, 5π, s ∈ {1, 7}, 38π, the rows of F₆, the F₆² and F₆⁴ structure, d₀, d₁, d₃, the six components of y, the row-4 comparison, 2²⁶ and 53 248, and 2^ℓ = 4ℓ. The data for d are consistent: the vector v is F₆ applied to a sparse real d. The rubric sums to 20, and each indispensable-performance ceiling of 16.75 is correct.

## 1. Skills and exam mapping

| Task item | Skill | Direct exam item? | Closest comparators (exam, problem; points on paper → proportional minutes) |
|---|---|---|---|
| 1 | Fourier coefficients by projection onto orthogonal, non-normalised functions; best approximation; distance and its reduction by Pythagoras; reverse question; built-up function with an orthogonal remainder | **No.** No paper examines Fourier series. | Quiz 2, Problem 2(a)–(c) (group 30 pts → 18 min; the key's 34 does not reconcile). Final, Problem 2(b)–(c) (whole problem 11 pts → 19.8 min). Quiz 2, Problem 1(a)–(c) (group 30 pts → 18 min), for projection structure. |
| 2 | Powers of the root of unity; rows of F₆; symmetric versus Hermitian; column orthogonality for all n; F^H F = nI and unitary scaling; F², F⁴ and eigenvalue candidates; inverse and recovery of coefficients from values | **No.** No paper has a complex or Fourier matrix. | Quiz 3, Problem 1(a)–(c) (group 40 pts → 24 min): proof of an involution identity and spectrum in general dimension. Final, Problem 5(b) (problem 11 pts → 19.8 min): power identity and spectrum. Quiz 3, Problem 3(a) (group 30 pts → 18 min): complex eigenpairs and expansion. Final, Problem 6(a),(c): orthonormal eigenbases and a general argument. Final, Problem 3(a),(c): recover an unknown from V and B. |
| 3 | Even/odd split of F₆c into two F₃ products with twiddle factors; factorisation into explicit factors; row check; multiplication counts; ratio equation; why even size is needed | **No.** FFT appears on no paper. | Constituent steps only. Final, Problem 1(a) (problem 12 pts → 21.6 min): triangular factors. Quiz 1, Problem 2(c) (10 pts → 6 min): block matrix. Quiz 1, Problem 1(b) (10 pts → 6 min): a matrix connecting two forms. Final, Problem 3: matrix equation from V and B. |

The course lists no exam links, and I found none by searching all four papers. The comparisons are therefore inferred benchmarks built from constituent skills. They are not direct evidence of equivalent items.

## 2. Demand per skill

**Skill 1.**
- Routine: five coefficients, each a moment divided by a norm. The model answer fixes the norms at 2π and π.
- Routine: ‖p‖² and the distance.
- Justification: "why does this combination minimise?" The rubric requires vanishing residual moments plus Pythagoras.
- Reverse: find s from a prescribed distance, and build g from a given orthogonal remainder.
- Compared with Quiz 2, Problem 2(a) and (c), the task is equal or higher. It has a justification, a reverse step, and a non-normalised basis, where Quiz 2, 2(c) is orthonormal. It has less computation than Final, Problem 2(b), which solves a 2×2 normal system. The reverse step is comparable to Final, Problem 2(c).
- Most of it repeats the pattern of the taught example with new numbers. The new items are the s-question and the h-construction.

**Skill 2.**
- Routine: powers of w, rows, and the F², F⁴ pattern.
- Justification: a proof for all n ≥ 2, which reproduces the taught argument. Quiz 3, Problem 1(a),(c) require comparable general-n proofs, but of a lighter algebraic kind.
- Reverse: recover d from v with conjugate weights. This is comparable to Final, Problem 3.
- The eigenvalue-candidate argument matches Final, Problem 5(b).
- The complex-arithmetic load (d₁ needs five products with √3) is clearly above anything on the four papers. Quiz 3, 3(a) is the heaviest complex item there.

**Skill 3.**
- Routine: apply the taught split to n = 6 instead of the taught n = 4.
- Transfer: modest. The twiddle factors are new, and the sub-transform is F₃, which was taught.
- Explicit factorisation with three 6×6 factors, a row check, and counts.
- Justification: only the short "even size" reasoning and the equation 2^ℓ = 4ℓ.
- No exam item exists. The constituent demands (building and checking factors, block structure) are at the level of Final, Problem 1(a) and Quiz 1, Problem 2(c).

## 3. Steps and workload

**Count.**
- The rubric has 20 graded steps: 6 for item 1, 7 for item 2, 7 for item 3.
- The task text asks for about 35 separate results.
- Four indispensable performances carry 14 of the 20 points. The pass mark is 17.

**Time estimate for a well-prepared student, with ranges per item.**

| Item | Main contributions | Range |
|---|---|---|
| 1 | Coefficients and p with justification (6–10 min), distance and decrease (2–4), s (4–6), g (3–5) | 15–25 min |
| 2 | Powers and rows (5–9), symmetric/Hermitian (1–2), general proof (5–10), Gram and c (2), F² and F⁴ with eigenvalues (6–9), inverse with d₀ and d₃ (5–8), d₁ (8–12) | 32–52 min |
| 3 | Halves (6–9), six components (8–12), factors fully written (6–10), row check (4–6), counts and ratio (6–10), reasoning (2–3) | 32–50 min |

The three ranges add to roughly 80–130 min, with large uncertainty on the individual steps.

**MIT scale.**
- Proportional estimates: Final, Problem 2 at 19.8 min, Final, Problem 1 at 21.6 min, and Quiz 3, Problem 1 at 24 min. Together these are about 65 min for loosely comparable content.
- The task is therefore about 1.2 to 2 times that proportional scale.
- The MIT papers were closed-book with no calculator. SkillPilot sets no time limit and its aids are unspecified. The MIT quiz conditions say nothing about SkillPilot.
- Much of the task time goes to arithmetic and to reproducing taught patterns, not to finding an approach, as it would on an unfamiliar exam problem. I do not consider the workload clearly unfair.

## 4. Judgement per skill

| Skill | Judgement | Basis |
|---|---|---|
| 1. Fourier coefficients, best approximation | Comparable, partly above | Evidence: Quiz 2, Problem 2 and Final, Problem 2 as constituent benchmarks. The justification and reverse steps match them. The computational burden is lighter. |
| 2. Fourier matrix | Comparable, above in arithmetic volume | Inferred from Quiz 3, Problem 1, Final, Problem 5(b) and Final, Problem 3. No direct item. |
| 3. FFT | Comparable, benchmark weakest | No exam item exists. The task has low transfer, since n = 6 is a modest step from the taught n = 4. Constituent demands are at exam level, and the extra reasoning (2^ℓ = 4ℓ and the even-size argument) adds some demand. |

None of the three skills is clearly below the exam level.

## 5. Connecting-block check

- This is the closing task of block 37 of 38, not a part exam. The three items map one-to-one onto the block's three goals.
- There is little integration across goals, for example between the series coefficients and the discrete transform.
- The unfamiliarity is modest. The teaching text already contains near-parallel worked examples for the moments-to-coefficients case, the g-with-orthogonal-parts case, F₃ with its inverse, and the n = 4 split. The task changes numbers and size and adds a few extensions.
- The absence of exam comparators for the three skills is an explicit limitation. I judged the skills through constituent steps only. That judgement is supported, but it is inferred.

## Findings

- **listed (F)** · item 1 · The task does not restate the inner product (plain integral over [0, 2π], norms 2π and π). The rubric treats other norms as "not shown". The "Momente und Punktwerte" passage in the teaching text uses a different normalisation (averaged product, norms 1 and ½). · Reason for the label: the interval [0, 2π] is stated, and the data are multiples of π that fit only the plain-integral convention, so a careful learner is not led to a wrong result.
- **note** · general · Workload is above the proportional MIT scale: about 35 asked results, 20 graded steps, an estimated 80–130 min against roughly 65 min for loosely comparable MIT problems. The pass mark is 17 of 20. The estimate is uncertain, and the task has no time limit. · Reason for the label: this is a wish about time and demand, not clearly unfair. Many steps repeat taught patterns.
- **note** · general · No paper examines Fourier series, the Fourier matrix, or the FFT. All level judgements rest on constituent skills (projection, orthogonal and unitary structure, power identities, block factorisation) and are inferred benchmarks, not direct item matches. · Reason for the label: this limits the strength of the confirmation. It is not itself a shortfall in the task.
- **note** · general · The task is not a connecting block. It does not integrate prior topics in an unfamiliar problem, and its transfer demand is lower than that of the exams, being close to taught examples. · Reason for the label: a remark on the nature of the task, not a defect.
- **note** · item 2, d₁ · The complex-arithmetic load (five products with √3 and conjugate weights) exceeds any exam use of complex numbers on the four papers. · Reason for the label: a demand and time observation. It does not cause a wrong result, and it is routine.
- **note** · step `fm-coeff` · The recovered d is sparse, so a guess-and-verify route is available. The task explicitly asks for the inverse derivation and the weights, so such a route correctly loses those points. · Reason for the label: the rubric follows the task wording, so no valid route is wrongly penalised.
- **note** · step `fft-count` · The 0.25 points bundle four results: n², the FFT count, n = 16 and its uniqueness. · Reason for the label: a distribution-of-points remark. Nothing is left unscored and no wrong script gains points.

Overall level: comparable

Verdict: confirmed

