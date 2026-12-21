# Reading of the path · Ähnliche Matrizen und jordansche Normalform

| | |
|---|---|
| Block | Ähnliche Matrizen und jordansche Normalform (`37a275b6-7e31-5396-9e53-fe45ab88edc7`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:3a80203585c7500668bd157f99342602b3ccec81735f9ffc2c912de03387bcb4` |
| priorKnowledgeSha256 | `sha256:1006ebe97f8759b3fbd41a7585d88c1b54d99ceb83ff0c4553f4cc78249f4f02` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 31: Ähnliche Matrizen und jordansche Normalform

## 1. The path

**Big question.** Which matrices turn into each other under M⁻¹AM, and which of them is simplest? The two goals answer it in order. Goal 1 answers "which" and uses the diagonal matrix as the simplest member. Goal 2 handles the case where the diagonal matrix does not exist and the Jordan matrix takes its place.

**Goal 1: deciding similarity and connecting matrices.**
- **What it teaches.**
  - The definition B = M⁻¹AM, with symmetry and transitivity.
  - The inverse-free test AM = MB together with det M ≠ 0.
  - The invariants: eigenvalues with multiplicity, trace, determinant, rank, and the number of independent eigenvectors per eigenvalue. A short proof that eigenvectors transfer as M⁻¹x carries these.
  - The family statement: same n distinct real eigenvalues implies similar, via M = S_A S_B⁻¹. The same holds for n independent eigenvectors with equal multiplicities.
  - A negative criterion: equal trace, determinant and eigenvalues are not enough without enough eigenvectors.
- **Carrying example.**
  - A 2×2 example with A, M, M⁻¹ and B = [[−3,−11],[0,5]]. I checked this arithmetic and it is correct.
  - It shows the invariants, the eigenvector transfer (11,−8) and (1,0), and the construction of M from S_A and S_B with the column check M S_B = S_A.
  - The goal image repeats the eigenvector transfer.
  - A second example treats M as four unknowns for diag(4,1) and [[4,−6],[0,1]]. It yields the solution family [[p,−2p],[0,s]], notes that the zero matrix also solves the equation, and says invertibility holds exactly when ps ≠ 0.
  - A third remark gives the Jordan-type obstruction through nullspace dimensions of A − 2I.
- **Afterwards the learner can:**
  - construct M in either direction;
  - test a proposed M without an inverse;
  - transfer eigenvectors;
  - decide non-similarity from invariants;
  - decide similarity for matrices with distinct real eigenvalues.
- **Example to method.** The step is explicit. The method is stated in prose (S_A, S_B, M = S_A S_B⁻¹) before the example, and the example then follows it.

**Goal 2: Jordan form of small matrices.**
- **What it teaches.**
  - Jordan blocks, with block count equal to n − rank(A − λI) and block sizes summing to the algebraic multiplicity.
  - The Jordan theorem, stated without proof for real eigenvalues.
  - Similarity holds exactly when the Jordan matrices agree.
  - For 2×2 and 3×3 matrices, the eigenvalues and the ranks of A − λI suffice.
  - Construction of M for a 2×2 matrix with double eigenvalue: x₂ with N x₂ ≠ 0, x₁ = N x₂, M = [x₁ x₂].
- **Carrying examples.**
  - A 2×2 example with A = [[9,−16],[1,1]] and an explicit AM = MJ check, which I verified.
  - The 3×3 matrix K with triple eigenvalue −1 and rank 1. It is contrasted with the rank-2 case that would give J₃.
  - A chain-to-matrix example (C = SJ₂(4)S⁻¹).
  - A paragraph on the freedom in x₂ (x₂ + z with z in the kernel).
  - A paragraph on kernel dimensions of powers.
- **Afterwards the learner can:**
  - read off the Jordan form from eigenvalues and ranks;
  - decide similarity;
  - build M for a 2×2 chain.
- **Example to method.** Explicit for 2×2: the general recipe is given with N² = 0 and then illustrated. For 3×3 only the rank-to-block-count rule is taught, with no M construction. That is sufficient for what the closing task asks.

**Order.** Goal 1 before goal 2 helps. Goal 1 ends by announcing the failure case, and goal 2 supplies the missing normal form. The freedom of all possible M for a Jordan target (closing task 3) is split across the two goals. Goal 1 gives the "unknown entries" technique and the zero-matrix remark in a diagonal setting. Goal 2 gives the chain freedom. The learner has to combine them, because no worked example solves AM = MJ with a Jordan block as target. Goal 2 is dense, and its kernel-dimension-of-powers paragraph is not needed for the closing task.

## 2. My solution of the closing task

### Task 1

**Eigen-data.** P has trace 11 and det 10 + 20 = 30, so its eigenvalues solve λ² − 11λ + 30 = 0. They are 5 and 6.
- For λ = 5: P − 5I = [[−4,−2],[10,5]], with eigenvector (1,−2). Check: P(1,−2) = (5,−10).
- For λ = 6: P − 6I = [[−5,−2],[10,4]], with eigenvector (2,−5). Check: P(2,−5) = (12,−30).

R has trace 11 and det 30, so its eigenvalues are also 5 and 6 (distinct, hence similar to P).
- For λ = 6: eigenvector (1,0).
- For λ = 5: R − 5I = [[1,5],[0,0]], with eigenvector (−5,1). Check: R(−5,1) = (−25,5).

**Direction R = M⁻¹PM.** I put the eigenvalue order (5, 6) into the columns.
- S_P = [[1,2],[−2,−5]], S_R = [[−5,1],[1,0]], and S_R⁻¹ = [[0,1],[1,5]].
- Then S_P⁻¹P S_P = Λ = S_R⁻¹R S_R, so R = S_R S_P⁻¹ P S_P S_R⁻¹ = M⁻¹PM with M = S_P S_R⁻¹.
- M = [[1,2],[−2,−5]]·[[0,1],[1,5]] = [[2,11],[−5,−27]].

**Invertibility.** det M = −54 + 55 = 1 ≠ 0. Alternatively, M is a product of invertible matrices.

**Check without an inverse.** I need PM = MR.
- P(2,−5) = (12,−30) and P(11,−27) = (65,−160), so PM = [[12,65],[−30,−160]].
- Column 1 of MR is 6·(2,−5) = (12,−30). Column 2 is 5(2,−5) + 5(11,−27) = (65,−160). They agree.
- Equivalently, M S_R = S_P holds column by column: M(−5,1) = (1,−2) and M(1,0) = (2,−5).

(The other direction, P = N⁻¹RN, uses N = M⁻¹ = [[−27,−11],[5,2]]. I verified MN = I.)

**W⁻¹PW.** det W = 1, so W is invertible. The matrix W⁻¹PW is similar to P, so its eigenvalues are 5 and 6. An eigenvector is W⁻¹x.
- W⁻¹ = [[4,1],[3,1]]. Then W⁻¹(1,−2) = (2,1) for λ = 5 and W⁻¹(2,−5) = (3,1) for λ = 6.
- Check without W⁻¹: W(2,1) = (1,−2) and W(3,1) = (2,−5).

**T₁ and T₂.**
- T₁ has trace 11 and det 24 + 4 = 28 ≠ 30, so it is not similar to P.
- T₂ has trace 11 and det 24 + 6 = 30, so its eigenvalues are 5 and 6. Both matrices are then similar to diag(5,6), hence to each other. T₂ is similar to P.

**C_c.**
- The trace is 11 for every c. The determinant is c(11 − c) + 6.
- Similarity to P forces det = 30, so c² − 11c + 24 = 0, which gives c = 3 or c = 8. Otherwise the determinants differ.
- For these two values, trace 11 and det 30 give distinct real eigenvalues 5 and 6. Both matrices are diagonalizable to the same Λ and therefore similar to P.

### Task 2

**Characteristic polynomial of K_s.** I used column 3 of K_s − λI, whose entries are s−2, 0, 7−s−λ.
- Cofactor 13: (1−s)(3−s) − (6−s−λ) = s² − 3s − 3 + λ.
- Cofactor 33: (2s+2−λ)(6−s−λ) − (3s−5)(1−s) = λ² − (s+8)λ + s² + 2s + 17.
- det = (s−2)(s² − 3s − 3 + λ) + (7−s−λ)(λ² − (s+8)λ + s² + 2s + 17).
- Expanding gives −λ³ + 15λ² − 75λ + 125 = −(λ−5)³ for every s.
- Cross-check: the trace is (2s+2) + (6−s) + (7−s) = 15 = 3·5. At λ = 0 the expansion gives det K_s = 125 = 5³.

So 5 is a triple eigenvalue for every real s.

**Rank of N = K_s − 5I.** N has rows (2s−3, 3s−5, s−2), (1−s, 1−s, 0), (1, 3−s, 2−s).
- Take row 3 as the pivot row (its first entry is 1).
- Row 2 minus (1−s)·row 3 gives (1−s)(s−2)·(0,1,1).
- Row 1 minus (2s−3)·row 3 gives 2(s−1)(s−2)·(0,1,1).
- If (s−1)(s−2) ≠ 0 there are two pivots, so rank 2. If s = 1 or s = 2, only the pivot row remains, so rank 1.

**Jordan form and eigenspace of K_s.**
- **s ∉ {1,2}.** Rank is 2, so dim N(N) = 1. The Jordan form is J₃(5).
  - The kernel is x₂ = −x₃, x₁ = x₃, so a basis is (1,−1,1).
  - Row 1 check: (2s−3) − (3s−5) + (s−2) = 0.
  - One independent vector in a one-dimensional space spans it.
- **s = 1.** N = [[−1,−2,−1],[0,0,0],[1,2,1]] has rank 1 and dim N(N) = 2. The Jordan form is J₂(5) ⊕ J₁(5).
  - The kernel is x₁ + 2x₂ + x₃ = 0 with basis (−2,1,0) and (−1,0,1).
  - These two independent vectors in a two-dimensional space span it.
- **s = 2.** N = [[1,1,0],[−1,−1,0],[1,1,0]] has rank 1 and dim N(N) = 2. The Jordan form is again J₂(5) ⊕ J₁(5).
  - The kernel is x₁ + x₂ = 0 with basis (1,−1,0) and (0,0,1).
  - Check: K₂(1,−1,0) = (5,−5,0) and K₂(0,0,1) = (0,0,5).
- **K₃ specifically.** K₃ = [[8,4,1],[−2,3,0],[1,0,4]] has N with rows (3,4,1), (−2,−2,0), (1,0,−1). Rank is 2, with (1,−1,1) as the eigenvector. Check: 3 − 4 + 1 = 0.
- **Multiplicities.** The algebraic multiplicity of 5 is 3 for every s. The geometric multiplicity is 2 for s ∈ {1,2} and 1 otherwise.

**Similarity of K_r and K_s.**
- They are similar exactly when their Jordan matrices agree.
- That means r, s ∈ {1,2}, or r, s ∉ {1,2}.
- Pairs among the three: K₁ ~ K₂, because both have two eigenvectors and Jordan form J₂ ⊕ J₁. K₁ ≁ K₃ and K₂ ≁ K₃, because the number of independent eigenvectors is 2 versus 1.

**L_t.** Expand along row 3.
- det(L_t − λI) = (6−λ)·[(4−λ)(9−λ) + 6] = (6−λ)(λ² − 13λ + 42) = (6−λ)(λ−6)(λ−7).
- So 6 has algebraic multiplicity 2 and 7 has multiplicity 1.
- Cross-check: trace 19 = 6 + 6 + 7 and det 252 = 6·6·7.

Eigenvalue 7:
- L − 7I has third row (0,0,−1), so x₃ = 0 and −3x₁ + 2x₂ = 0.
- The eigenvector is (2,3,0), and the eigenspace has dimension 1.

Eigenvalue 6:
- L − 6I has rows (−2,2,t), (−3,3,6), (0,0,0).
- The two nonzero rows are proportional exactly when t = 4. (Check: −12 + 3t = 0 and 12 − 3t = 0.)
- For t = 4 the rank is 1, so dim = 2. A basis is (1,1,0) and (2,0,1). L₄ is diagonalizable with Λ = diag(6,6,7).
- For t ≠ 4 the rank is 2, so dim = 1. The kernel is spanned by (1,1,0), because x₃ = 0 is forced. The Jordan form is J₂(6) ⊕ J₁(7), up to block order.

So L_t is diagonalizable exactly for t = 4.

### Task 3

**Jordan form of G.** G has trace −6 and det −16 + 25 = 9, so the polynomial is (λ+3)². G + 3I = [[5,−1],[25,−5]] has rank 1 and is not zero. Hence J = J₂(−3) = [[−3,1],[0,−3]].

**Concrete M.** Set N = G + 3I.
- Choose x₂ = (1,0). Then x₁ = N x₂ = (5,25), and N x₁ = 0.
- M = [[5,1],[25,0]], with det −25 ≠ 0, so it is invertible.
- Check GM = MJ: GM = [[−15,2],[−75,25]], and MJ has columns −3x₁ = (−15,−75) and x₁ − 3x₂ = (2,25). The two sides agree.

**All M_G.** Write M = [[p,q],[r,s]] and require GM = MJ.
- Entry equations: r = 5p and s = 5q − p. The other two equations are consistent with these.
- M = [[p,q],[5p,5q−p]] and det M = −p². So M is invertible exactly when p ≠ 0, with q free. The columns are m₁ = p(1,5) and m₂ with N m₂ = m₁.
- The example above is p = 5, q = 1.

**Product equation in general.** From M⁻¹AM = B, multiply by M on the left to get AM = MB, using M M⁻¹ = I and associativity. Conversely, if M is invertible, AM = MB gives B = M⁻¹AM.

**Subspace.** For fixed A and B, the set {M : AM = MB} is a subspace of the n×n matrices. It contains 0. If AM₁ = M₁B and AM₂ = M₂B, then A(M₁+M₂) = (M₁+M₂)B and A(cM) = (cM)B. This includes the singular solutions. The invertible solutions alone would not form a subspace, because they exclude 0.

**Basis for A = G, B = J.** From the general form M = p·[[1,0],[5,−1]] + q·[[0,1],[0,5]], a basis is {[[1,0],[5,−1]], [[0,1],[0,5]]}, so the dimension is 2.
- Each matrix solves GM = MJ. For the first, N(0,−1) = (1,5) = m₁. For the second, m₁ = 0 and N(1,5) = 0.
- They are independent, because the first has an entry 1 in position (1,1) and the second has 0 there.

**2×2 matrix without a zero entry, similar to J₂(7).**
- Take A = [[6,1],[−1,8]]. It has trace 14 and det 48 + 1 = 49, so the polynomial is (λ−7)². A − 7I = [[−1,1],[−1,1]] has rank 1 and A ≠ 7I.
- By the path's statement that every 2×2 matrix with a double eigenvalue λ other than λI is similar to J₂(λ), A is similar to [[7,1],[0,7]].
- Explicit M: with M = [[1,1],[1,2]] (det 1), AM has columns (7,7) = 7·(1,1) and (8,15) = (1,1) + 7·(1,2). These equal MJ columns, so AM = MJ.

**Methods I would naturally use but the path does not teach.**
- I would compute the 3×3 characteristic polynomial from trace, sum of principal 2×2 minors and det. The path teaches the equivalent cofactor expansion of det(A − λI), which I carried out above.
- I would decide ranks via minors. The path teaches elimination, which I used.

## 3. Gaps

No blocking gap. Minor points:

1. **Task 2, K_s: cubic characteristic polynomial.** The learner must expand a symbolic 3×3 determinant in s and λ and recognise −λ³ + 15λ² − 75λ + 125 as −(λ−5)³. The path has no worked example of a full cubic with a parameter, and no root-finding method for cubics. Cofactor expansion and trace/det checks are taught. Recognising the cube is school algebra. Minor.

2. **Task 2, K_s: rank with a parameter.** The case split in s (pivot factors (s−1)(s−2)) is not exemplified in goal 2. Prior knowledge has a parameter example for rank (the "h" examples in the pivots and rank goal). A learner can bridge this. Minor.

3. **Task 3, general subspace claim.** The path never states that {M : AM = MB} is a subspace for arbitrary A, B. Goal 1 only remarks that the zero matrix also solves the equation. The learner must prove closure under addition and scalar multiples. That needs the distributive law and scalar compatibility for matrix products. These are not listed in the "Rechengesetze" goal text, which names associativity, non-commutativity and the identity. They follow from the column-wise product goal. The relevant subspace-of-matrices vocabulary is in prior knowledge. Minor.

4. **Task 3, all M_G for a Jordan target.** Goal 1's worked unknown-entries example has a diagonal A and a triangular B, and goal 2's chain-freedom paragraph covers the Jordan case only in prose. The learner must combine the two, or solve four linear equations by elimination (prior knowledge). The path does not state the general Jordan-target solution set. Minor.

5. **Task 3, product equation.** The derivation AM = MB from M⁻¹AM = B is only used in goal 1 ("prüfst du AM = MB"), not derived. It is a one-line consequence of associativity and M M⁻¹ = I. Minor.

6. **Task 2, similarity classification.** The "if and only if" for K_r ~ K_s rests on the Jordan theorem and its uniqueness, which goal 2 states explicitly without proof and permits using. The learner can use it. No gap.

Everything else (the construction of M in task 1, T₁/T₂, the C_c values, L_t, the J₂-similar matrix) is covered by goal 1, goal 2 or listed prior knowledge.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 31: Ähnliche Matrizen und jordansche Normalform

## 1. Comparison of my first solution with the official one

I re-derived every item independently. Intermediate claims in my first answer are correct. The one place where the results differ in form is Task 1, and both versions are right.

**Task 1**
- **Connecting matrix.**
  - Official: eigenbases ordered (6,5), with S_P=[[2,1],[−5,−2]] and S_R=[[1,5],[0,−1]], giving M=[[2,9],[−5,−23]], det −1, and PM=MR=[[12,55],[−30,−140]].
  - Mine: order (5,6), giving M=[[2,11],[−5,−27]], det 1, and PM=MR=[[12,65],[−30,−160]].
  - Both satisfy PM=MR. The two M differ by a valid change of eigenvector scaling and order, which the rubric allows.
  - The official chain of equalities PMS_R=PS_P=S_PΛ=MS_RΛ=MRS_R is correct.
- **W⁻¹PW.**
  - Eigenvalues 6 and 5. Official eigenvectors (3,1) for 6 and (2,1) for 5.
  - Mine are the same for 5 and 6, from W⁻¹=[[4,1],[3,1]]. They agree.
- **T₁, T₂, C_c.**
  - T₁ has determinant 28, so it is not similar to P. T₂ has determinant 30 and is similar.
  - c(11−c)+6=30 gives c∈{3,8}.
  - The argument that two distinct eigenvalues give diagonalizability to the same Λ agrees.

**Task 2**
- **K_s.**
  - Official: row and column operations give det(K_s−λI)=d³ with d=5−λ. I re-verified that the operations (row 3 + row 1 + 2·row 2 = (5−λ)(1,2,1), then col1−col3 and col2−2col3) are exact.
  - Mine: a cofactor expansion along column 3 gives −λ³+15λ²−75λ+125. I checked all coefficients, and the constant term is 125 for every s.
  - The two routes agree.
- **Kernel structure.**
  - Official: (s−1)(x+y)=0 and (s−2)(x+2y+z)=0. Mine: pivot row 3 with factors (1−s)(s−2) and 2(s−1)(s−2). Both give rank 1 for s∈{1,2} and rank 2 otherwise.
  - The kernel bases agree up to scaling. The official s=2 basis is (−1,1,0), (0,0,1); mine is (1,−1,0), (0,0,1). The generic kernel is (1,−1,1).
- **Similarity.** K₁~K₂ and K₃ is similar to neither. Agreed.
- **L_t.**
  - Characteristic polynomial (6−λ)²(7−λ). Diagonalizable exactly for t=4. For t≠4 the form is J₂(6)⊕J₁(7). Agreed.

**Task 3**
- **G and J.** G has trace −6 and det 9, so J=J₂(−3).
- **All M_G.**
  - Official: the family is parametrized by the second column (p,q), X(p,q)=[[5p−q,p],[5(5p−q),q]], with det −(5p−q)².
  - Mine: the family is parametrized by the first column, [[p,q],[5p,5q−p]], with det −p².
  - These are the same set. The invertible ones are exactly those with the nonzero parameter, and the singular ones are the multiples of [[0,1],[0,5]].
  - The official basis X(1,0), X(0,1) and mine, [[1,0],[5,−1]] and [[0,1],[0,5]], span the same plane.
- **Subspace.** Same conclusion.
- **Construction of a 2×2 matrix without zero entries.** The official [[5,4],[−1,9]] (trace 14, det 49) and my [[6,1],[−1,8]] are both valid. I re-verified the official product SJS⁻¹.

I found no mathematical error in the official solution. The scoring steps fit the task text, apart from the points listed in Section 6.

## 2. My grade under the rubric

| Step | Earned | Basis in my script |
|---|---|---|
| sim-connect | 2 | M=S_PS_R⁻¹, eigenvectors checked by multiplication, entries computed |
| sim-check | 1.75 | det M=1; PM=MR checked column by column without an inverse |
| sim-values | 0.25 | Eigenvalues 5 and 6, justified by similarity |
| sim-vectors | 0.5 | (2,1) for 5 and (3,1) for 6, with W(2,1) and W(3,1) checked |
| sim-refuse | 0.5 | det T₁=28≠30 |
| sim-accept | 0.5 | Distinct eigenvalues 5 and 6 for T₂ |
| sim-values-c | 0.25 | c=3 and c=8 |
| sim-reason-c | 0.25 | Both directions |
| jor-blocks | 3.5 | Three matrices at 1.0 each, plus 0.5 for all s |
| jor-similar | 0.25 | Criterion {1,2} versus the rest, and the three pairs |
| jor-diag | 0.25 | t=4 |
| jor-block-t | 0.25 | J₂(6)⊕J₁(7) with rank 2 |
| jor-chain | 2.25 | J (0.25), chain (1), all M_G with q-type exclusion (1) |
| jor-check | 1.5 | Invertibility and GM=MJ (1), AM=MB and subspace (0.25), basis (0.25) |
| jor-build | 1 | |

Sum: 6.0 + 3.5 + 0.75 + 3.75 + 1 = **15 / 15**. A learner who followed the path and worked like this passes.

## 3. Fair grading

### (a) Alternative methods

All of the following are credited by the rubric text:
- either direction of M, with a different eigenbasis order or scaling (sim-connect and sim-check, "Gegenrichtung", "Skalierung und Umordnung");
- the four-unknowns route for M, or the direct route in sim-connect;
- N²=0 and kernel equations instead of ranks (jor-blocks);
- trace 15 and det 125 together with the eigenvector (1,−1,1) for λ=5. I verified that K_s(1,−1,1)=5(1,−1,1) for every s, so this route is sound;
- entry-solving for all M_G (the official route), or a fixed eigenvector with a chain and free scaling (jor-chain);
- conjugation or trace/det/exclusion of 7I (jor-build).

A different valid solution on each performance scores 15 (see the ledger below). I found no taught correct route that a grader following the step texts would penalize. The only unsupported route is characteristic-polynomial evidence via principal minors, which is not mentioned, but a shown intermediate step would be credited.

### (b) Small slips

The rule is clear. The cost is at most 0.5 at the origin, and follow-on steps are credited unless the work is simplified.
- **Honest failed check.** A script with a wrong sign in one entry of m₂ reports the failed check honestly. It scores sim-connect 1.5 and sim-check 1.75, total 14.5. The wrong M is never repaired. This is a published convention.
- **Rank-changing slip.** A sign slip in one entry of K_1−5I gives rank 2, so K_1 is classified J₃. It costs at most 0.5 in jor-blocks, and jor-similar is judged on the script's own forms, so the total is 14.5. See finding 7.
- **Slip that claims a false check.** The rubric does not say how much a false claim of equality costs. A grader would have to decide, but no pass or fail turns on it.

### (c) Can a script pass without an indispensable performance?

I built a counterexample for each performance and scored it with the step language.

**Performance 1: connecting M for P and R**
- **Omission script.** Everything else correct, with a correct Ansatz (Pm₁=6m₁, Pm₂=5m₁+5m₂) and a nonzero singular solution with its probe. Example: m₁=(2,−5), m₂=5m₁, which satisfies PM=MR and is singular.
- **Ledger.**
  - sim-connect 0.25 (Ansatz or concrete solution cap)
  - sim-check 0.25 (probe for the singular solution)
  - the other Task 1 steps 2.25
  - Task 2 and Task 3 9.0

  Total 0.5 + 2.25 + 9.0 = **11.75**.
- **Ceiling.** 11.75 matches the declared ceiling and is attainable (0.5 reachable). It is below 12.
- **Bare correct M.** A bare M=[[2,9],[−5,−23]] with a post-hoc check is capped at 0.25 + 0.25, so the ceiling holds.
- **Inverse direction.** A singular solution does not establish an invertible M.
- **Alternative route.** The direction RM=MP, or entries solved from 4 unknowns, scores 3.75 plus the rest, total 15.

**Performance 2: block sizes of K₁, K₂, K₃**
- **Omission script.** Correct bare forms and the general criterion, the characteristic polynomial with its intermediate steps, and everything else correct.
- **Ledger.**
  - Task 1 6.0
  - jor-blocks 0.25 (cap "höchstens 0,25 … richtige Liste")
  - jor-similar 0.25 (judged on stated forms)
  - jor-diag 0.25
  - jor-block-t 0.25
  - jor-chain + jor-check 3.75
  - jor-build 1.0

  Total **11.75**, matching the declared ceiling.
- **Inverse direction.** A correct list and a characteristic polynomial do not show block sizes.
- **Alternative route.** N≠0, N²=0 for s∈{1,2} and N²≠0 otherwise, with kernel bases, scores full.

**Performance 3: Jordan chain for G**
- **Omission script.** J derived (0.25), AM=MB plus the subspace proof (0.25), everything else correct.
- **Ledger.**
  - jor-chain 0.25 and jor-check 0.25 (caps)
  - Task 1 6.0
  - jor-blocks 3.5 and the three 0.25 steps
  - jor-build 1.0

  Total 0.5 + 6.0 + 4.25 + 1.0 = **11.75**.
- **Basis bypass.** An explicit basis of the solution space always contains an invertible element, because two independent matrices cannot both lie on the singular line q=5p. The rubric then counts it as a concrete representative. That is not a bypass but a genuine chain, so the ceiling holds.
- **Alternative route.** Entry-solving with the basis X(1,0), X(0,1) scores full, as does a fixed eigenvector with a chain.

**Does every goal have a performance whose omission fails?** Yes. Goal 1 has performance 1; goal 2 has performances 2 and 3.

**Sub-skills that are not indispensable**
- All of eigenvector transfer and the T₁/T₂/C_c decisions together are worth 2.25. A script omitting them scores 12.75 and passes.
- The L_t items (0.5) and jor-build (1) are not indispensable.

## 4. Gaps again

Part B uses nothing outside the path, with these remarks.
- **Row and column operations on a symbolic determinant.** Det invariance under row operations is taught, and the column version follows from det Aᵀ=det A in the prior knowledge. The path does not exemplify a parameterized cubic. The rubric accepts the cofactor route, so this stays minor.
- **Subspace proof for {M : AM=MB}.** It uses distributivity and scalar compatibility of matrix products. The "Rechengesetze" goal does not list them, but they follow columnwise. This is my gap 3, unchanged and minor.
- **All M_G with scaling of x₁.** Goal 2's chain-freedom paragraph fixes x₁. The official solution's parameterization by z=(p,q) and entry-solving (goal 1) cover the scaling. This is my gap 4, which Part B reduces.
- **Cubic recognition.** Recognizing −(λ−5)³ from an expanded polynomial is school algebra (my gap 1, unchanged).
- **Case split in s.** My gap 2 is unchanged.
- **Derivation of AM=MB.** My gap 5 is unchanged.

None of these blocks the path.

## 5. Cards

All four cards are correct and consistent with the goal texts.
- **Card 1.** The shared invariants and the transfer M⁻¹x match goal 1.
- **Card 2.** M=S_AS_B⁻¹ and the check AM=MB plus det M≠0 match goal 1, and I re-derived the direction B=M⁻¹AM.
- **Card 3.** Block structure, eigenvector count n−rank(A−λI) and the sum of block sizes match goal 2.
- **Card 4.** The set of 2×2 matrices with double eigenvalue λ, with λI alone as an exception, and the recipe M=[x₁ x₂] with AM=MJ₂(λ) match goal 2.

None of the cards is a shared card, so there is no release condition to check. Nothing contradicts the path.

## 6. Findings

## Findings

- **note** · general · In the performance list the first performance is worded with the direction PM=MR, but the task lets the learner choose the direction. The rubric accepts both directions in sim-connect and sim-check, so grading is unaffected. · Reason for the label: wording only, with no effect on any score.
- **listed (E)** · step `sim-connect` / `sim-check` · A script that gives only verified, identically ordered eigenbases and the formula M=S_PS_R⁻¹, with no visible invertibility argument or product check, earns the full 3.75, although the task asks for both. The rubric says so explicitly, and the formula contains both facts (MS_R=S_P gives PM=MR on a basis). · Reason for the label: a careful grader reaches the right result because the eigenvector verification and the matching order must still be checked, so no wrong credit arises; it is only an ambiguity between task wording and rubric.
- **listed (E)** · step `jor-blocks` (determinant route) · The rubric accepts the bare statement "Entwicklung nach der ersten Zeile ergibt 125 für alle s" as the determinant evidence, while the task demands a checkable intermediate step for a characteristic polynomial. The claim is true, the task requirement is conditional on computing the polynomial, and the grader can compare with det=125. · Reason for the label: no wrong script gets credit, because the claim is true and only the eigenvalue-5 route needs a bare determinant; but the thin evidence is a mild fit problem.
- **listed (E)** · steps `jor-chain` / `jor-check` · Task 3 says "Leite … her" and "Auch hier darf die Probe Teil der Herleitung sein", but the rubric credits any concretely checked pair, with no rule like the one in sim-connect that rejects an unmotivated post-hoc candidate. A bare matrix with a full product check earns the chain point and the check point. · Reason for the label: the check mathematically certifies the matrix, and the "all basis changes" point still needs derivation, so no wrong mathematical credit results; graders may differ on how strict to be.
- **note** · step `jor-blocks` · The classification of two matrices is capped at 2 points (K₃ plus one of K₁, K₂). A script that misclassifies or omits K₂, the special value s=2, still scores about 13.25 and passes. The reading "fehlt für beide" is consistent only if both K₁ and K₂ are missing (otherwise two classified matrices would be impossible). · Reason for the label: a distribution of points that the course set deliberately, not a mathematical error or a mis-ceiling.
- **note** · step `jor-similar` · Pair decisions alone, even correctly justified from the Jordan forms, earn 0; only the general criterion with the pairs earns the 0.25. · Reason for the label: a distribution of points, since the asked pairs are part of the single scored result.
- **note** · general · A script that analyses only K₁, K₂, K₃ and never "für jedes reelle s" loses only 0.5 (jor-blocks bonus) plus 0.25 (jor-similar) and passes with about 14.25. · Reason for the label: weighting of the family-level answer, not an error.
- **note** · general · The small-slip rule keeps a script with a wrong M (honest failed check) or a rank-changing single-entry slip on K₁ at 14.5, though its final M or Jordan form is wrong. · Reason for the label: a published course convention applied as written, so not a defect of this block.
- **note** · general · The sub-skills "transfer eigenvectors" and "exclude similarity by invariants" (sim-values through sim-reason-c, 2.25 together) are not indispensable. · Reason for the label: each goal still has a performance whose omission fails, so this is a weighting remark.
- **note** · goal "Die Rechengesetze der Matrizenmultiplikation anwenden" (prior knowledge) · Distributivity and scalar compatibility for matrix products, needed for the subspace proof in Task 3, are not listed in its text. · Reason for the label: they follow columnwise from the taught product goals, so the path stays walkable.
- **note** · task item 2, `K_s` · The path teaches cofactor expansion but gives no worked parametric cubic. · Reason for the label: the learner can bridge with taught tools and school algebra.
- **note** · task item 3, all `M_G` · Goal 2's freedom paragraph fixes x₁, and the scaling of x₁ is not shown there. · Reason for the label: entry-solving from goal 1 covers the full solution set.

Verdict: confirmed

## Call 3 · English edition

# Audit

I compared the German and English editions section by section: part A, part B and the full prior-knowledge texts. I recomputed every number and formula I could in both editions.

## Goals

**Goal 1, similar matrices (German "Entscheiden, ob zwei Matrizen ähnlich sind, und sie verbinden", English "Decide whether two matrices are similar and connect them").**
- Both define similarity as B = M⁻¹AM and A = MBM⁻¹, and both use the check AM = MB with det M ≠ 0.
- The eigenvector transfer B(M⁻¹x) = λM⁻¹x and the determinant argument are the same in both.
- The invariants are the same: characteristic polynomial, trace, determinant, rank, number of independent eigenvectors, and B^k = M⁻¹A^kM.
- The "same eigenvalues" paragraph is the same: M = S_A S_B⁻¹, with the same non-uniqueness remark and the same statement that equal eigenvalues are not enough when eigenvectors are missing.
- Worked example:
  - AM = [[−3,−6],[−9,−13]] and B = [[−3,−11],[0,5]] in both editions.
  - Trace 2 and determinant −15 in both.
  - Eigenvectors (3,1), (1,3), (11,−8), (1,0) in both, with B(11,−8) = (55,−40) and B(1,0) = (−3,0) in both.
  - M(11,−8) = (3,1) in both.
  - The foreign matrix [[5,7],[0,3]] has trace 8 in both.
- "All changes of basis" paragraph:
  - AM = MB gives r = 0 and q = −2p in both.
  - Invertibility holds exactly when ps ≠ 0 in both.
  - The example p = 2, s = 3 maps (2,1) to (0,3) in both.
  - The zero matrix is a solution but kills every eigenvector, in both.
  - The 2I versus [[2,1],[0,2]] counterexample, based on different nullspace dimensions, is the same.
- The goal image gives the same vectors, (15,5), (55,−40) and the same rows, in both. The lecture links agree.

**Goal 2, Jordan form (German "Die jordansche Normalform einer kleinen Matrix bestimmen", English "Find the Jordan form of a small matrix").**
- J₂, J₃, rank k−1 of a block, and "number of blocks = n − rank(A−λI)" are the same. So are Jordan's theorem, the similarity criterion and the diagonalizability criterion.
- The block patterns for double and triple roots are the same.
- Size 4 is stated as insufficient in both, with rank (A−λI)² = k−2 for k ≥ 2 in both.
- λI is similar only to itself, and every other 2×2 matrix with that double eigenvalue is similar to J₂(λ), in both.
- The construction of M is the same: N² = 0, x₁ = Nx₂, AM = MJ₂.
- Example A = [[9,−16],[1,1]]:
  - Trace 10 and determinant 25.
  - N = [[4,−16],[1,−4]].
  - x₂ = (1,1), x₁ = (−12,−3).
  - AM = [[−60,−7],[−15,2]].
  - All identical in both editions.
- K = [[1,3,5],[2,2,5],[−2,−3,−6]] has polynomial −(λ+1)³, rank 1 for K+I, blocks J₂(−1) and J₁(−1), and the contrast J₃(−1) for rank 2. This is the same in both.
- Chain example C = [[2,4],[−1,6]]:
  - Cx₁ = (8,4) and Cx₂ = (6,5) in both.
  - The x₂ + z freedom is the same, and a bare second eigenvector fails in both.
  - The min(j,k) nullity rule is the same.
  - The jump from 2 to 3 means blocks 2,1, and a single 3-block gives 1,2,3, in both.
- The goal image gives the same vectors and the 1 in row 1, column 2, in both. The lecture links agree.

## Prior knowledge

I compared all 49 prior-knowledge texts in both editions. Every example, number, matrix and parameter case matched (for example 4x+3z=5, s−2 for [[2,1],[4,s]], D_n = 2^{n+1}−1, det M = −126, the (1,c) eigen-direction with c = 1 or −2, and the swapped-eigenvalue product [[−1,−1],[12,6]]). I found no change in a negation, a qualifier or a formula.

## Closing task

- **Item 1.** P, R, W, T₁, T₂ and C_c are identical in both editions. Both editions have the same freedom of direction, the same "derived product suffices" allowance, the same inverse-free check, and the same ban on computing W⁻¹PW.
- **Item 2.** K_s, L_t and all the demands are identical. These include a checkable intermediate step, a basis spanning the whole eigenspace, the pairs among K₁, K₂, K₃, and diagonalizability and Jordan form of L_t.
- **Item 3.** G, J, the subspace question including singular solutions, the basis question, and the construction of a similar matrix with no zero entry are identical.
- The general scoring paragraph is the same: a slip costs at most 0.5, follow-through is kept, and a maintained misconception loses the dependent steps.

## Solution and scoring (part B)

**Solution checks I recomputed.**
- M = [[2,9],[−5,−23]], det −1, PM = MR = [[12,55],[−30,−140]]. Both editions agree.
- W(3,1) = (2,−5), W(2,1) = (1,−2), W⁻¹ = [[4,1],[3,1]].
- det T₁ = 28 and det T₂ = 30, giving c = 3 and c = 8.
- The K_s determinant reduction gives d³. The reduced conditions are (s−1)(x+y) = 0 and (s−2)(x+2y+z) = 0. Bases and nullities are the same for s = 1, 2 and the other values.
- L_t has (6−λ)²(7−λ) and the condition (t−4)z = 0.
- G has trace −6 and determinant 9. X(p,q) has determinant −(5p−q)². M_G = X(1,0) has det −25 and GM_G = [[−15,2],[−75,25]] = M_GJ. The basis is X(1,0), X(0,1), and the singular solutions are the multiples of X(1,5).
- H = [[5,4],[−1,9]] has trace 14 and determinant 49.

**Partial-credit ceilings.**
- sim-connect (2) and sim-check (1.75): in both editions, missing a column, invertibility or the check caps both steps at 0.25 each.
- sim-values 0.25, sim-vectors 0.5, sim-refuse 0.5, sim-accept 0.5, sim-values-c 0.25, sim-reason-c 0.25: same in both.
- jor-blocks (3.5): in both, missing evidence for K₃ or a missing classification of both K₁ and K₂ caps it at 0.25. Otherwise each matrix earns 0.5 + 0.5, two matrices earn at most 2, and all three earn 3 + 0.5 = 3.5.
- jor-similar 0.25, jor-diag 0.25, jor-block-t 0.25: same in both.
- jor-chain (2.25 = 0.25 + 1 + 1): in both, including singular solutions gives 0 of the 1 point for "all changes of basis". The cap is 0.25 per step.
- jor-check (1.5 = 1 + 0.25 + 0.25): same in both, with the same 0.25 caps.
- jor-build (1): in both, [[11,−1],[16,3]] is accepted (trace 14, determinant 49), and a matrix with a zero entry is not.

**Totals and ceilings.**
- The step points sum to 15 in both editions: 6.0 + 4.25 + 2.25 + 1.5 + 1.
- The pass mark is 12 in both.
- Each indispensable-performance ceiling is 15 − (step total) + partial = 11.75, with partial points 0.5, 0.25 and 0.5 in both editions. All three are below the pass mark.

**Scoring cases for the same learner response.**
- Omitted performance: same in both.
- Correct alternative: same, since "equivalent correct methods" earn the same points in both.
- Minor slip: same, at most 0.5 at its source only, with follow-through kept in both.

**Cards.** All four match in content: similarity invariants, M = S_A S_B⁻¹ with the AM = MB and det M ≠ 0 check, Jordan block and block count, and the 2×2 double-eigenvalue case with M = [x₁ x₂].

I found no divergence in meaning, numbers, formulas, conditions, scoring or what is asked.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:3a80203585c7500668bd157f99342602b3ccec81735f9ffc2c912de03387bcb4`, priorKnowledgeSha256 `sha256:b80b0ad1dd7e599babe9e100c519c56999d1cf948985d05345316f306e6bd6c4`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
