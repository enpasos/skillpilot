# Reading of the path · Teil II verbinden

| | |
|---|---|
| Block | Teil II verbinden (`8e630992-f976-5d0e-9b9a-25a1b98e60a8`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:702ccd20f6c8014f3dccb1cdd639f5389f13fe83aab22ead788f81ce7aac2fc3` |
| priorKnowledgeSha256 | `sha256:5b7f0e3115df3f13619190828dee05ea544d38471352d0090fe89dd9e1f90343` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards), together with the items of the previous reading (path and English comparison) and the block's lines of the fix log, round 2, and asked for the comparison, a grade of the reader's own solution, fair grading, whether each previous item is resolved or declined with a reason that holds (a declined item reopened only by answering that reason), findings decided one by one with a reason, and a verdict. Labels: blocking for categories A to D, for a path that cannot be walked, and for an ambiguity or unstated convention (E, F) that would lead a learner or grader to a wrong result; listed for other E and F items; note for the rest. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 26 (Teil II verbinden)

## 1. The path

**Entry.** The big question ("What do projections, determinants and eigenvalues say about each other?") is only loosely tied to the goals. Goal 1 combines projections, eigenvalues and determinants. Goal 2 combines determinants and eigenvalues. Goal 3 combines projections (Gram-Schmidt) and determinants, with no eigenvalues. The goals are three fairly independent applications, and their order is not forced by content. It does follow the order of the three closing-task items, which helps.

**Goal 1 (eigenvalues of projections and reflections from P² = P).**
- **Carrying explanation:** the one-line proof λx = Px = P²x = λ²x gives λ ∈ {0, 1}. Then S ⊕ S^⊥ gives an eigenbasis, so P = SΛS⁻¹ with k ones and n−k zeros. The product rule gives det(P − λI) = (1−λ)^k(−λ)^{n−k}.
- **Worked example:** the 3×3 matrix P = (1/11)[…] with eigenvalues 1, 1, 0, and H = 2P − I with 1, 1, −1.
- **Can do afterwards:** read off eigenvectors, trace and det of P without computing P. Handle M = aP + bI (eigenvalues a+b and b, det, inverse by the ansatz cP + dI). Decide orthogonality of M via M² = I (M is symmetric), and compute det H = (−1)^{n−k}.
- **Example to general method:** explicit. The general proof comes first, then the example, then the parametrised generalisations. About a third of the text (skew projections, the "measurement" paragraph) goes beyond the task.
- **Order:** it uses only prior knowledge and does not depend on goals 2 or 3.

**Goal 2 (determinant families by recursion and eigenvalues).**
- **Carrying explanation:** a general (d, b, c) tridiagonal family. Cofactor expansion along the first row gives D_n = dD_{n−1} − bc·D_{n−2}. Then u_{n+1} = Au_n with A = [[d, −bc], [1, 0]], eigenvectors (λ, 1), and decomposition of u_1.
- **Worked example:** (1, 3, −2), with E_n = (3^{n+1} − (−2)^{n+1})/5. A second case with a changed corner entry and a measurement problem.
- **Can do afterwards:** derive the recursion, solve it spectrally, and give the growth factor. The changed corner changes only the start vector.
- **Example to general method:** explicit for the first-row expansion. The last-row expansion for the changed corner is only sketched in a few sentences (sign of the cofactor of p, minor with a single entry in its last column). The learner has to reconstruct the details.
- **Order:** it needs the difference-equation goal and cofactors from prior knowledge, not goal 1.

**Goal 3 (area and volume via Gram-Schmidt lengths).**
- **Carrying explanation:** area = ‖A‖‖B‖ (base times height, with ‖B‖ the distance of the tip of b from the line), volume = ‖A‖‖B‖‖C‖. These are the diagonal entries of R in A = QR, so |det A| = r₁₁r₂₂r₃₃ via det Q = ±1. For 3×2 matrices, det(AᵀA) = (r₁₁r₂₂)² is the squared area.
- **Worked example:** a = (3,0,4), b = (3,1,4), c = (4,2,−3), with area 5, volume 25 and det = −25. A back-calculation with the parameter s, and a normal-vector variant.
- **Can do afterwards:** compute area and volume from the orthogonal lengths, check against det, and use the Gram determinant for non-square G. The step from example to general method is explicit.
- **Order:** it comes last and reuses the product rule and the QR goal, which is fine.

**Overall.** Each goal has a general derivation plus a full numeric example. The closing task follows the goals nearly one-to-one, with parameters added.

## 2. My solution of the closing task

### Task 1

**P² = P.** If Px = λx with x ≠ 0, then λx = P²x = λ²x, so λ(λ−1) = 0. Hence λ ∈ {0, 1}.

**Link to the example.** P fixes S (eigenvalue 1) and kills S^⊥ (eigenvalue 0), because P is orthogonal and symmetric.

**S^⊥.** It consists of all (x₁,…,x₄) with x₁ + x₃ + x₄ = 0 and x₂ + 2x₃ − x₄ = 0. With x₃, x₄ free:
- x₃ = 1, x₄ = 0 gives n₁ = (−1, −2, 1, 0).
- x₃ = 0, x₄ = 1 gives n₂ = (−1, 1, 0, 1).

**Checks.**
- s₁·n₁ = −1 + 1 = 0.
- s₂·n₁ = −2 + 2 = 0.
- s₁·n₂ = −1 + 1 = 0.
- s₂·n₂ = 1 − 1 = 0.

**Eigenvectors.** s₁, s₂ (λ = 1) and n₁, n₂ (λ = 0). They are independent because s₁, s₂ are not multiples of each other, dim S = 2, dim S^⊥ = 4 − 2 = 2, and bases of S and S^⊥ together give 4 independent vectors. With these as columns of S, P = SΛS⁻¹ with Λ = diag(1, 1, 0, 0). Then det(P − λI) = (1−λ)²λ², so each eigenvalue occurs exactly twice.

**Trace and determinant.** The trace is 2 and det P = 0. In general, if P ≠ I there is b with Pb ≠ b. Then e = b − Pb ≠ 0 and Pe = Pb − P²b = 0, so P is singular.

**M = aP + bI.** The eigenvalues are a+b (twice) and b (twice), so det M = (a+b)²b².
- M is invertible exactly when b ≠ 0 and a + b ≠ 0.
- Ansatz: (aP + bI)(cP + dI) = (ac + ad + bc)P + bd·I. Setting bd = 1 and ac + ad + bc = 0 gives d = 1/b and c = −a/(b(a+b)). So M⁻¹ = −a/(b(a+b))·P + (1/b)·I.
- Check on S: −a/(b(a+b)) + 1/b = 1/(a+b), which is correct. On S^⊥ the value is 1/b.

**M orthogonal, a ≠ 0.** M is symmetric, so MᵀM = M², and M is orthogonal exactly when M² = I. Real eigenvalues of an orthogonal matrix are ±1, so b = ±1 and a + b = ±1. Since a ≠ 0, a + b = −b, so a = −2b. Candidates: (a, b) = (2, −1) and (−2, 1).

**Sufficiency.** M² = (a² + 2ab)P + b²I, with a(a + 2b) = 0 and b² = 1, gives M² = I.

**a > 0.** (a, b) = (2, −1), so H = 2P − I.
- H fixes every vector of S and reverses every vector of S^⊥.
- det H = 1·1·(−1)(−1) = 1.

**General k.** For the projection onto a k-dimensional subspace of R⁴, H has eigenvalues 1 (k times) and −1 (4−k times). So det H = (−1)^{4−k}. This equals −1 exactly for k odd, that is k = 1 and k = 3.

### Task 2

**Family T_n.** Here d = 4, b = 1, c = 3.

**Expansion along the first row, n ≥ 3.**
- The entry 4 has the minor T_{n−1}.
- The entry 1 at (1,2) has cofactor −det M₁₂, where M₁₂ is T_n without row 1 and column 2.
- In the first column of M₁₂ only the top entry 3 is nonzero. Its minor is the original rows and columns 3..n, which is T_{n−2}. So det M₁₂ = 3D_{n−2}.
- Therefore **D_n = 4D_{n−1} − 3D_{n−2}**, with D₁ = 4 and D₂ = 16 − 3 = 13.

**System.** With u_n = (D_{n+1}, D_n), u_{n+1} = A u_n and A = [[4, −3], [1, 0]]. The start is u₁ = (13, 4).
- trace A = 4 and det A = 3, so λ² − 4λ + 3 = 0 and λ = 3, 1.
- Eigenvectors: (3, 1) and (1, 1). Check: A(3,1) = (9, 3) and A(1,1) = (1, 1).
- Decomposition: (13, 4) = α(3,1) + β(1,1) with 3α + β = 13 and α + β = 4. So α = 9/2 and β = −1/2.
- **D_n = (9/2)·3^{n−1} − 1/2 = (3^{n+1} − 1)/2.**

**Checks.**
- n = 1: 4, correct. n = 2: 13, correct.
- n = 3: (81 − 1)/2 = 40. The recursion gives 4·13 − 3·4 = 40, and the direct determinant 4(16 − 3) − 1·12 = 40.
- n = 4: (243 − 1)/2 = 121. The recursion gives 160 − 39 = 121.

**Growth.** The factor is about 3, because 3 > 1 in absolute value and its coefficient 9/2 ≠ 0.

**Family E_n, with c below the diagonal.**
- E_n = 4E_{n−1} − cE_{n−2}.
- A_c = [[4, −c], [1, 0]], with trace 4, det c and λ² − 4λ + c = 0.
- Two distinct real eigenvalues: 4 − c > 0, so c < 4. They are 2 ± √(4 − c).

**Factor 5.** The dominant eigenvalue in absolute value must be ±5, and the eigenvalues sum to 4.
- λ = 5 gives the other eigenvalue −1, so c = −5. Check: 25 − 20 − 5 = 0.
- λ = −5 would give the other eigenvalue 9, which is larger in absolute value, a contradiction.
- A smaller-modulus eigenvalue can drive growth only if the dominant coefficient is 0. This would need u₁ = (16 − c, 4) ∥ (λ, 1), so 16 − c = 4λ. Together with c = 4λ − λ² this gives (λ − 4)² = 0, so λ = 4 and c = 0. Then 4 is the dominant eigenvalue (the other is 0), and the dominant coefficient is not 0. So no other c works.

**Coefficient for c = −5.** u₁ = (21, 4), with eigenvectors (5, 1) and (−1, 1). Then 5α − β = 21 and α + β = 4, so α = 25/6 ≠ 0 and β = −1/6. Hence E_n = (25·5^{n−1} − (−1)^{n−1})/6. Check: E₁ = 4, E₂ = 21, E₃ = 104 (recursion 84 + 20 = 104).

**Family U_n.** The top-left corner is x, the rest of the diagonal is 4, with 1 above and 3 below.

**Expansion along the last row, n ≥ 3.**
- The entry 4 has the cofactor U_{n−1}, which keeps the same corner.
- The entry 3 at (n, n−1) has sign (−1)^{2n−1} = −1. In its minor, the last column contains only the entry 1 at the bottom right, so the minor equals U_{n−2}.
- Therefore **U_n = 4U_{n−1} − 3U_{n−2}**, with U₁ = x and **U₂ = 4x − 3**.

**Formula.** u₁ = (4x − 3, x) = α(3,1) + β(1,1) gives α = 3(x − 1)/2 and β = (3 − x)/2. So
**U_n = ((x − 1)·3^n + 3 − x)/2 = (x − 1)(3^n − 1)/2 + 1.**
- Checks: U₁ = x, U₂ = 4x − 3, U₃ = 13x − 12 (recursion: 16x − 12 − 3x), and x = 4 gives D_n.
- Bounded exactly for x = 1 (α = 0). Then U_n = 1 for all n. Check: for n = 2, det[[1,1],[3,4]] = 1.
- For every other x, |U_n| ≈ |α|·3^{n−1}. The factor is 3, because the eigenvalue 3 dominates 1 and its coefficient α ≠ 0.

### Task 3

**Gram-Schmidt step.** a·b = 3 + 2 + 0 = 5 and a·a = 5, so B = b − a = (2, −1, 6). Check: a·B = 2 − 2 = 0. ‖B‖ = √41 and ‖a‖ = √5.

**Area.** The area is ‖a‖‖B‖ = √205. Geometrically, the base is a and the height is ‖B‖, the distance of the tip of b from the line through a.

**Gram determinant.** GᵀG = [[5, 5], [5, 46]], and det = 230 − 25 = 205. From G = QR, GᵀG = RᵀR, so det(GᵀG) = (det R)² = (r₁₁r₂₂)² = (√5·√41)². So det(GᵀG) is the squared area, even though G has no determinant.

**Same area with (3, 1, z).** The dot product with a is still 5, so B′ = (2, −1, z) and ‖B′‖² = 5 + z². The area squared is 5(5 + z²) = 25 + 5z². Setting this equal to 205 gives z² = 36, so **z = ±6**. Only the height matters, and it is the same for ±6.

**Third edge c = (0, 0, 1).** a·c = 0 and B·c = 6, so C = c − (6/41)B = (−12, 6, 5)/41.
- Check: a·C = (−12 + 12)/41 = 0. B·C = (−24 − 6 + 30)/41 = 0.
- ‖C‖² = 205/41² = 5/41.

**Volume.** The volume is ‖A‖‖B‖‖C‖ = √5·√41·√(5/41) = 5. This is the base area times the distance of the tip of c from the plane of a and b.

**Determinant check.** K has columns a, b, c. Expanding along the third column gives det K = 1·(1·1 − 3·2) = −5, and |det K| = 5, which agrees with the volume.

**Why the product of lengths equals |det K|.** K = QR with r₁₁ = √5, r₂₂ = √41, r₃₃ = √(5/41). det R = r₁₁r₂₂r₃₃ = 5. Q is square with QᵀQ = I, so (det Q)² = 1, and here det Q = −1. So |det K| = 5 = r₁₁r₂₂r₃₃.

**Alternative for C.** Solve for n ⟂ a, B: n₁ + 2n₂ = 0 and 2n₁ − n₂ + 6n₃ = 0 give n = (−12, 6, 5). Then C = (n·c / n·n)·n = (5/205)n·… with sign: (5/205)(−12, 6, 5)·… The sign comes out as n·c = 5, so C = (5/205)(−12, 6, 5) = (−12, 6, 5)/41. This is the same C.

**Method note.** I would naturally also cross-check with the cross product, a×b = (12, −6, −5) with norm √205, and the triple product (a×b)·c = −5. The path does not teach this, but it teaches equivalent routes through Gram-Schmidt and det.

## 3. Gaps

No gap is blocking. Every item can be done with the block and the listed prior knowledge. The remaining points are minor:

1. **Task 2, E_n, "why no other c".**
   - *Assumed:* that the dominant coefficient is nonzero for every c, not only for c = −5. Otherwise a smaller-modulus eigenvalue could control growth.
   - *What the path gives:* the principle that a coefficient may vanish, with an example, but not a general-c check.
   - *Severity:* minor. The learner can do the check with goal 2's methods (is u₁ ∥ (λ, 1)? this forces c = 0), but it is an extra reasoning step the path does not model.

2. **Task 2, U_n, last-row expansion.**
   - *Assumed:* the cofactor sign of the entry 3 and the structure of the minor, for the changed corner.
   - *What the path gives:* only a compressed sketch in goal 2.
   - *Severity:* minor. The learner can rederive it from the cofactor-expansion goal.

3. **Task 1, orthogonality of M.**
   - *Assumed:* implicitly, that P and I are linearly independent, if one reads off coefficients from (a² + 2ab)P + (b² − 1)I = 0.
   - *What the path gives:* this is not stated.
   - *Severity:* minor. It is avoidable by evaluating on eigenvectors from S and S^⊥, which gives (a + b)² = 1 and b² = 1.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 26 (Teil II verbinden), second reading

## 1. Comparison with the official solution

My first solution agrees with the official one on every asked result. I re-derived the key numbers independently and found no mathematical error in the official solution.

**Task 1.**
- The eigenvalues are 0 and 1, with S^⊥ basis (−1,−2,1,0) and (−1,1,0,1).
- Trace is 2 and det P = 0.
- det M = (a+b)²b².
- M is invertible exactly when b ≠ 0 and a+b ≠ 0.
- M⁻¹ = (1/b)I − a/(b(a+b))·P.
- The orthogonal pairs with a ≠ 0 are (2,−1) and (−2,1). Checked: b = ±1 and a+b = ±1, and a = 0 is excluded.
- For the pair with a > 0, det = 1 and det = (−1)^{4−k}, so det = −1 for k = 1, 3. For n = 4 the other pair gives the same determinants, so "dasselbe Paar" is harmless.

**Task 2.**
- D_n = 4D_{n−1} − 3D_{n−2}, D₁ = 4, D₂ = 13, and D_n = (3^{n+1}−1)/2 (D₃ = 40, D₄ = 121).
- The growth factor is 3.
- For E_n: c < 4, and c = −5 gives eigenvalues 5 and −1. I checked that the start coefficient is 25/6, and E_n = (5^{n+1}+(−1)^n)/6 (E₃ = 104).
- For c = −45 the eigenvalues are −5 and 9 and the factor is 9.
- For U_n: U₂ = 4x−3 and U_n = ((x−1)3^n + 3 − x)/2. I confirmed it against the alternative U_n = xD_{n−1} − 3D_{n−2}. It is bounded only for x = 1, where U_n = 1.

**Task 3.**
- B = (2,−1,6), area √205, det(GᵀG) = 205, z = ±6.
- C = (−12,6,5)/41, ‖C‖² = 5/41, volume 5, det K = −5.

The only differences are in presentation:
- My argument for "no other c" explicitly treats the case of a vanishing dominant coefficient (it forces c = 0).
- The official solution does not treat that case in the solution text (see finding 1).
- The rubric covers it with the coefficient r²/(r−s) > 0, which I verified.
- My Task 1 coefficient comparison for M² = I was avoidable by evaluating on eigenvectors, as the official solution does.

## 2. My grade

| Step | Points | Comment |
|---|---|---|
| `proj-eigen` | 3.5 | |
| `proj-vectors` | 0.25 | |
| `proj-count` | 0.25 | |
| `proj-singular` | 0.25 | |
| `proj-inverse` | 1 | |
| `proj-orthogonal` | 1.25 | |
| `proj-reflection` | 1 | |
| `rec-cofactor` | 0.25 | |
| `rec-minor` | 0.5 | |
| `rec-solve` | 0.5 | |
| `rec-growth` | 0.25 | |
| `rec-backward` | about 0.25–0.5 | I stated E_n = 4E_{n−1} − cE_{n−2} without saying that the D_n expansion carries over with 3 replaced by c. A strict grader may dock 0.25. |
| `rec-corner` | 0.5 | |
| `rec-corner-split` | 3.5 | |
| `rec-corner-growth` | 0.25 | |
| `vol-area` | 0.5 | |
| `vol-gram` | 1.5 | |
| `vol-backward` | 0.25 | |
| `vol-height` | 1.75 | |
| `vol-qr` | 2.25 | |

**Total: about 19.75 to 20 of 20.** A learner who followed the path and worked as I did passes (pass mark 17). The steps sum to exactly 20.

## 3. Fair grading

**(a) Alternative methods.** The rubric accepts the main alternatives:
- a minimal-polynomial argument or eigenvalue-based orthogonality for Task 1,
- a different ordering of the system vector,
- starting from E₀ = 1,
- the first-row route U_n = xD_{n−1} − 3D_{n−2},
- geometric conditions for C instead of subtracting projections.

I found no correct taught route that a grader following the step texts would penalize. The cross-product or triple-product volume is capped at 0.25, which is defensible because the task demands the orthogonal vectors and the cross product is not taught.

**(b) Small errors.** The common rule block costs a slip at most 0.5, only in the step where it arises, and follow-on steps keep full points. That is fair. The big steps (`proj-eigen`, `rec-corner-split`, `vol-qr`) have explicit sub-splits, so a single slip does not cascade.

**(c) Skipping an indispensable performance.** I recomputed all six ceilings:
- `idempotent-eigenvalues`: 20 − 3.5 + 0.25 = 16.75.
- `combinations-of-p-and-i`: 20 − 3.25 = 16.75.
- `corner-family-spectral-solution`: 16.75.
- `corner-family-recursion-to-growth`: 20 − 4.25 + 0.25 = 16.
- `third-height-and-qr-check`: 20 − 4 + 0.75 = 16.75.
- `qr-links-to-measures`: 20 − 3.75 + 0.5 = 16.75.

All six lie below 17, so no script can pass while omitting one. Each goal has at least one such performance:
- Goal 1 has two.
- Goal 2 has two, both via the corner family.
- Goal 3 has three.

Omitting the whole D_n and E_n derivation (about 2 points) still passes at 18. That is acceptable, because the corner-family performance exercises the same spectral skill.

## 4. Gaps again

Neither the official solution nor the rubric uses anything beyond the path and its prior knowledge. The ingredients used are:
- completing the square (prior goal on eigenvalues),
- solving a 2×2 system for the start coefficients,
- det Q = ±1,
- Gram-Schmidt and the null-space complement.

My earlier gap list changes as follows:
- **Gap 1 ("no other c"):** the rubric now supplies the missing general-c argument via r²/(r−s) > 0. The model solution text does not.
- **Gap 2 (last-row expansion):** the model solution gives the same short sketch as goal 2. The sign and the minor are recoverable from the cofactor goal, so this stays a non-issue.
- **Gap 3 (independence of P and I):** it reappears as the "genau dann" in `proj-orthogonal` (finding 2).

No gap is blocking.

## 5. Cards

All six cards are correct and consistent with the goal texts:
- **Eigenvalues 0 and 1:** the card correctly says that which value occurs is not fixed by P² = P alone.
- **2P − I:** multiplicities k and n−k, det = (−1)^{n−k}, symmetric and orthogonal.
- **D_n recursion:** for n ≥ 3, with D₁ = d and D₂ = d² − bc.
- **System, A and growth rule:** u_n = (D_{n+1}, D_n), A = [[d, −bc],[1,0]], D_n = αλ₁^{n−1} + βλ₂^{n−1}, with the dominance and nonzero-coefficient condition.
- **Gram-Schmidt lengths:** heights, |r_ii|, and the product equals |det A|.
- **det(AᵀA) for a 3×2 matrix:** the squared area.

I found no card error or inconsistency.

## 6. Earlier items

**E1** concerned the missing scoring step for the geometric justification of the volume.
- `vol-height` now splits its 1.75 as 1.25 for C, ‖C‖² = 5/41 and the volume 5, plus 0.5 for the geometric reason.
- That reason is base area ‖a‖‖B‖ times the distance of c's tip to the plane, because C is orthogonal to the plane and c − C lies in it.
- Without the construction the 0.25 cap holds even with the geometric reason.
- The official solution also contains the justification.
- The ceilings were recomputed and are consistent.

## Earlier items
- **resolved** · step `vol-height` / task 3 · the step now awards 0.5 for the geometric reason (base area times distance of c's tip to the plane, with C orthogonal to the plane and c − C in it) inside the unchanged 1.75, and the model solution contains the same justification.

## Findings
- **listed (E)** · step `rec-backward` · The model solution's sentence "Wachstum um den Faktor 5 erfordert einen Eigenwert vom Betrag 5, der dominiert und dessen Koeffizient nicht 0 ist" skips the case in which the dominant coefficient vanishes and the smaller-modulus eigenvalue carries the growth. The solution checks the coefficient only for c = −5, while the rubric text mentions the general coefficient r²/(r−s) > 0 and asks for "Nachweis des nichtverschwindenden Gewichts beim tatsächlichen Start" without saying for which c. · Reason for the label: the conclusion c = −5 is correct, the rubric's general coefficient closes the gap, and the model solution fixes the full-credit standard, so a careful grader gives full credit to a script like the model solution and no correct script is graded down or wrongly credited.
- **listed (E)** · step `proj-orthogonal` · The sentence "Das ergibt genau dann I, wenn b² = 1 und a² + 2ab = 0" compares coefficients of P and I without stating that P and I are linearly independent (true here, since P has both eigenvalues 0 and 1). · Reason for the label: the claim is true and the eigenvector route in the same step avoids it, so no learner or grader is led to a wrong result.
- **note** · general · Several asked results (`proj-vectors`, `proj-count`, `proj-singular`, `rec-growth`, `vol-backward`) carry only 0.25 each, while single steps carry 2.25 to 3.5. This is a distribution wish only: no performance can be skipped to pass, as the ceilings show. · Reason for the label: it concerns the distribution of points, not correctness or fairness.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared every formula, number, condition and scoring figure across the two editions and found no content difference.

- **Learning goals:** The theorems, the worked examples, the inverse-problem examples and the goal images match. This covers the numbers and matrices in the plane projection, the reflection `H` and `I + P`, the oblique-projection and six-dimensional examples, and the families `E_n` and `U_n` with `D_2=24`, `D_3=108`, `t=2`/`6`. It also covers the Gram–Schmidt examples with `a=(3,0,4)`, `a=(0,2,0)` and `a=(1,0,1)`.
- **Closing task:** The three items, the numbers in them, the pass mark of 17 of 20 and the grading rules are identical.
- **Model solution:** The numerical results agree. This includes `D_1..D_4 = 4, 13, 40, 121`, `c=-5` with `E_3=104`, the `c=-45` exclusion, the `U_n` formula, `B=(2,-1,6)`, `det(GᵀG)=205`, `z=±6`, `C=(-12,6,5)/41`, `‖C‖²=5/41`, volume `5` and `det K=-5`.
- **Scoring:** All 20 steps have the same point values and partial-credit splits, and the 20 points sum identically. The six indispensable performances have the same partial points and ceilings (16.75 or 16).
- **Cards:** All six cards state the same content in both editions.

English edition: equivalent
