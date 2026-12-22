# Reading of the path · Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen

| | |
|---|---|
| Block | Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen (`b2960393-9679-56e7-8803-3d3056010a51`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:beca2e806b2e6a25dc35426d728b7875bc6650b20c6851af03d38c59a60e4a5f` |
| priorKnowledgeSha256 | `sha256:28054a1f8f92064b3fae5dba7e8f4d6789caad394d4ca2cd442e488fd07e938d` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 29: Symmetrische Matrizen, QΛQᵀ und Pivotvorzeichen

## 1. The path

**Big question.** What is special about the eigenvalues and eigenvectors of symmetric matrices? The three goals answer with three properties:
- the eigenvalues are real and the eigenvectors can be chosen orthogonal;
- the matrix is a weighted sum of projections, A = QΛQᵀ;
- the signs of the pivots count the signs of the eigenvalues.

**Goal 1: real eigenvalues, orthogonal eigenvectors.**
- *Taught:*
  - Realness for 2×2, by completing the square on λ² − (a+c)λ + (ac − b²): the right-hand side is ((a−c)/2)² + b² ≥ 0. The roots coincide only for a = c, b = 0, i.e. A = aI.
  - Orthogonality for distinct eigenvalues, by the chain λ₁xᵀy = (Ax)ᵀy = xᵀAᵀy = xᵀAy = λ₂xᵀy.
- *Stated without proof:* all eigenvalues are real for n×n; there are n independent eigenvectors; an eigenvalue of multiplicity k has an eigenspace of dimension k, orthogonal to the other eigenvectors.
- *Carrying examples:*
  - [[7,14],[14,52]] numerically.
  - A 3×3 matrix B with a double eigenvalue:
    - elimination gives the eigenplane;
    - the trace gives the third eigenvalue;
    - two orthogonal vectors in the plane are chosen by solving the plane equation together with one orthogonality equation.
  - A closing paragraph with several mini-recipes:
    - the eigenvalue gap √((a−c)²+4b²);
    - reconstructing an orthonormal basis from given eigenvectors by subtracting a projection;
    - finding the third direction from two orthogonality equations.
- *After the goal:* the learner can prove realness and orthogonality, fix an unknown entry of an eigenvector by orthogonality, find a missing eigenvector without the matrix, and pick orthogonal vectors in a multiple eigenspace.
- *From example to method:*
  - The two proofs are general and explicit.
  - The multiple-eigenvalue procedure is shown by one example plus the projection-subtraction recipe, never as a stated procedure. It is easy to abstract.
  - That the eigenspace equals the whole plane orthogonal to the other eigenvector is shown only through the B example ("steht wie erwartet senkrecht auf der Ebene").
  - The closing paragraph is dense (several unrelated mini-results in one block) but self-consistent. I checked the numbers in the examples and found them correct.

**Goal 2: A = QΛQᵀ and projections.**
- *Taught:* orthonormal eigenvectors give Q⁻¹ = Qᵀ.
  - A = QΛQᵀ = Σλᵢqᵢqᵢᵀ via columns-times-rows.
  - Each qᵢqᵢᵀ is a projector; Pᵢ² = Pᵢ, PᵢPⱼ = 0, ΣPᵢ = I.
  - Every QΛQᵀ is symmetric.
  - A⁻¹ = Σ(1/λᵢ)qᵢqᵢᵀ.
  - Construction of a symmetric matrix from prescribed eigenvalues on orthogonal lines.
- *Carrying example:* the 7/14/52 matrix, with P₁, P₂, the check, A⁻¹ = P₁/56 + P₂/3, and the construction 50P₁ − 3P₂ = −3I + 53P₁.
- *Tail paragraph:* unnormalized directions P = vvᵀ/(vᵀv), and the operator 3P − 2(I−P), i.e. "λ on a line, μ on the orthogonal complement".
- *After the goal:* the learner can factor, decompose, invert via projections, and construct a matrix from a line and its orthogonal complement.
- *From example to method:* explicit. The general derivation comes first, then the example, and the task's items are close analogues of the example and the tail paragraph.

**Goal 3: pivot signs count eigenvalue signs.**
- *Taught:*
  - The 2×2 case is proved for a ≠ 0 (det < 0, det > 0, det = 0).
  - The n×n rule is stated without proof: no row exchange and n nonzero pivots, then the sign counts agree and 0 is not an eigenvalue.
  - Shifting to A − cI counts the eigenvalues above c.
  - Caveats: the rule is blocked by a zero in pivot position; symmetry is essential.
- *Carrying example:* the 3×3 matrix with pivots 2, −2, 7/2 and, after the shift, −1, 19, −1/19. It ends with the three-interval conclusion (one negative, one in (0,3), one above 3) and the note that boundary values are excluded because all pivots exist. The shift by 2I fails because of a zero pivot.
- *Counterexample recipe:* a nonsymmetric matrix with prescribed pivots, via rows (d₁,b), (m·d₁, d₂+mb), worked with a discriminant check.
- *After the goal:* the learner can count signs and threshold crossings, check the rule's hypotheses, and build a nonsymmetric counterexample.
- *From example to method:* explicit. The 3×3 example is exactly the template for task item 3, and the ending of that example performs the "compare the counts, settle the boundary values" step.

**Order.**
- Goal 1 first helps: goal 3's 2×2 proof needs real eigenvalues, and the task's item 3 uses the eigenspace-dimension fact.
- Goal 2 is independent of goal 3, and the order 2 → 3 does no harm.
- Nothing from a later goal is needed earlier.

## 2. My solution

### Item 1

**Realness.** The characteristic equation is λ² − (a+c)λ + (ac − b²) = 0. Completing the square gives (λ − (a+c)/2)² = ((a−c)/2)² + b² ≥ 0, so both roots are real. They coincide exactly when ((a−c)/2)² + b² = 0, i.e. a = c and b = 0, i.e. A = aI.

**Orthogonality.** λ₁xᵀy = (Ax)ᵀy = xᵀAᵀy = xᵀAy = λ₂xᵀy (the third equality uses Aᵀ = A). Hence (λ₁ − λ₂)xᵀy = 0, and since λ₁ ≠ λ₂, xᵀy = 0.

**Matrix C.**
- The eigenvalues 5 and −1 are distinct, so the eigenvectors are orthogonal: (1,4,−4)·(4,k,5) = 4 + 4k − 20 = 0, so k = 4.
- Third eigenvector: 3 is distinct from 5 and −1, so it is orthogonal to (1,4,−4) and (4,4,5).
  - The equations are x + 4y − 4z = 0 and 4x + 4y + 5z = 0.
  - Subtracting gives 3x + 9z = 0, so x = −3z. Then 4y = 7z.
  - With z = 4: **(−12, 7, 4)**.
- Check: −12 + 28 − 16 = 0 and −48 + 28 + 20 = 0.

**Matrix D.**
- The eigenvalue 7 has multiplicity 2, so its eigenspace has dimension 2 (goal 1). It is orthogonal to (3,−1,3).
- The plane 3x − y + 3z = 0 is the null space of a rank-1 row, hence has dimension 2. The eigenspace lies in it and has the same dimension, so it equals this plane.
- Take (1,0,−1): 3 − 0 − 3 = 0. Take (1,6,1): 3 − 6 + 3 = 0, and (1,6,1)·(1,0,−1) = 0.
- Both are eigenvectors of D for 7 because they lie in the 7-eigenspace.

**Orthonormal eigenbasis for 2×2.**
- If A = aI: every orthonormal pair works.
- Otherwise the eigenvalues are real and distinct, with eigenvectors x, y (nonzero vectors in the null spaces of the singular matrices A − λI).
- The eigenvectors are orthogonal. Divide each by its length.

**Two eigenbases without a common direction exist iff a = c and b = 0.**
- *Sufficient:* for A = aI, take e₁, e₂ and (1,1)/√2, (1,−1)/√2. Every vector of the second pair has both components nonzero, so none is parallel to e₁ or e₂.
- *Necessary:* suppose A ≠ aI.
  - The eigenvalues λ₁ ≠ λ₂ are real, each with multiplicity 1, so each eigenspace is a line (L₁, L₂, orthogonal).
  - In any orthonormal eigenbasis (u,v), each vector lies in L₁ or L₂.
  - Two orthogonal nonzero vectors cannot lie in one line (v = tu gives uᵀv = t|u|² = 0, so t = 0). So {u,v} = {±q₁, ±q₂}.
  - Hence all orthonormal eigenbases share both directions.
- *Freedom:*
  - For A ≠ aI the basis is unique up to signs and order.
  - For A = aI it is free: any orthonormal pair, i.e. one arbitrary unit vector plus a perpendicular unit vector of either sign.

### Item 2

**Eigen-data of S.**
- tr = 31, det = 130 − 100 = 30. Completing the square: (λ − 31/2)² = (21/2)² + 100 = 841/4, so λ = 31/2 ± 29/2 = 30 or 1.
- λ = 30: S − 30I = [[−25,10],[10,−4]] gives (2,5). Check: S(2,5) = (60,150).
- λ = 1: S − I = [[4,10],[10,25]] gives (5,−2). Check: S(5,−2) = (5,−2).
- (2,5)·(5,−2) = 0, and both vectors have squared length 29.

**Factorization.** Q = (1/√29)[[2,5],[5,−2]], Λ = diag(30,1).
- Check: QΛQᵀ = (1/29)[[60,5],[150,−2]]·[[2,5],[5,−2]] = (1/29)[[145,290],[290,754]] = [[5,10],[10,26]] ✓.

**Derivation for general A.**
- QΛ has columns λᵢqᵢ and Qᵀ has rows qᵢᵀ.
- Columns times rows gives A = λ₁q₁q₁ᵀ + λ₂q₂q₂ᵀ.
- Since qᵢᵀqᵢ = 1, qᵢqᵢᵀ = qᵢqᵢᵀ/(qᵢᵀqᵢ) is the projector Pᵢ onto the line through qᵢ.
- So A = λ₁P₁ + λ₂P₂.

**Projectors for S.**
- P₁ = (1/29)[[4,10],[10,25]], P₂ = (1/29)[[25,−10],[−10,4]], and S = 30P₁ + 1·P₂.
- P₁ + P₂ = (1/29)·29I = I ✓.
- P₁P₂ = (1/841)[[100−100, −40+40],[250−250, −100+100]] = 0 ✓. P₂P₁ = 0 is likewise zero.

**Inverse.** Claim: S⁻¹ = P₁/30 + P₂.
- Reason: (30P₁ + P₂)(P₁/30 + P₂) = P₁² + P₂² + 30P₁P₂ + P₂P₁/30 = P₁ + P₂ = I.
- S⁻¹ = (1/870)[[4+750, 10−300],[10−300, 25+120]] = (1/870)[[754,−290],[−290,145]] = **[[13/15, −1/3],[−1/3, 1/6]]**.
- Check: row 1·column 1 of S·S⁻¹ is 13/3 − 10/3 = 1; row 1·column 2 is −5/3 + 5/3 = 0; row 2·column 1 is 26/3 − 26/3 = 0; row 2·column 2 is −10/3 + 13/3 = 1 ✓.

**Construction.**
- The perpendicular direction to (1,5) is (5,−1).
- P₁ = (1/26)[[1,5],[5,25]], and P₂ = I − P₁ = (1/26)[[25,−5],[−5,1]].
- M = 6P₁ − 20P₂ = −20I + 26P₁ = [[−19,5],[5,5]].
- Check: M(1,5) = (6,30) = 6(1,5). M(5,−1) = (−100,20) = −20(5,−1). tr = −14 = 6 − 20. det = −95 − 25 = −120 = 6·(−20).
- M is symmetric ✓.

### Item 3

**Pivots of T.**
- T = [[1,2,0],[2,1,3],[0,3,2]] is symmetric.
- Pivot 1 is 1. Row 2 − 2·row 1 = (0,−3,3), pivot −3. Row 3 + row 2 = (0,0,5), pivot 5.
- The pivots are 1, −3, 5 with no row exchange. det = −15; a direct expansion also gives −15 ✓.
- So T has two positive eigenvalues and one negative, and 0 is not an eigenvalue.

**Pivots of T − 2I.**
- T − 2I = [[−1,2,0],[2,−1,3],[0,3,0]] is symmetric.
- Pivot −1. Row 2 + 2·row 1 = (0,3,3), pivot 3. Row 3 − row 2 = (0,0,−3), pivot −3.
- The pivots are −1, 3, −3 with no row exchange. det = 9, and a direct expansion also gives 9 ✓.
- One positive pivot means exactly one eigenvalue of T lies above 2. Two negative pivots mean two lie below 2. None equals 2.

**Comparison.**
- Positive eigenvalues of T: 2. Above 2: 1. So exactly one lies in (0,2). The remaining one is negative.
- 0 and 2 are not eigenvalues (all pivots exist in both eliminations).
- Overall: one eigenvalue < 0, one in (0,2), one > 2, so all three are distinct.
- Hypotheses of the rule hold for both T and T − 2I: symmetric, no row exchange, three nonzero pivots.

**Test signals.**
- A test signal is a unit vector x with Bx = μx, μ > 0 and |Bx| = μ < 1.
- Let y = Rᵀx. Then |y| = 1.
- Bx = μx gives ½RTy = μx. Multiplying by Rᵀ gives Ty = 2μy.
- So y is a unit eigenvector of T with eigenvalue 2μ ∈ (0,2).
- Orthogonality is preserved: yᵀy′ = xᵀRRᵀx′ = xᵀx′.
- Only one eigenvalue of T lies in (0,2), and it has multiplicity 1, so its eigenspace is a line (goal 1). Two orthogonal unit vectors cannot lie in one line.
- So at most one test signal exists, for every R.
- The maximum is attained: for a unit eigenvector q of T for that eigenvalue, B(Rq) = (λ/2)Rq with 0 < λ/2 < 1.
- **Answer: 1.**

**Matrix M_c = [[3,6,0],[6,14,4],[0,4,c]].**
- It is symmetric.
- Pivot 3. Row 2 − 2·row 1 = (0,2,4), pivot 2. Row 3 − 2·row 2 = (0,0,c−8), pivot c − 8.
- Three nonzero pivots without row exchange exist iff **c ≠ 8**.
- For c < 8 the pivots are +, +, −, so exactly one negative eigenvalue.
- For c > 8 all pivots are positive, so no negative eigenvalue.

**Nonsymmetric 2×2 counterexample.**
- Take d₁ = 2, d₂ = 3, b = 3, m = −4. Then A = [[2,3],[−8,−9]], since 3 + (−4)(3) = −9.
- Row 2 + 4·row 1 = (0,3), so the pivots are 2 and 3.
- tr = −7, det = −18 + 24 = 6. λ² + 7λ + 6 = 0.
- The discriminant is 49 − 24 = 25 > 0, so the eigenvalues are real: λ = −1 and −6, both negative.
- Eigenvector check: A(1,−1) = (−1,1) and A(3,−8) = (−18,48) = −6(3,−8).
- The hypothesis that fails is **symmetry** (3 ≠ −8). Positive pivots 2 and 3 coincide with two negative eigenvalues; no row exchange is needed and both pivots are nonzero.

**Methods.** All steps use methods from this block or the listed prior knowledge. For the third eigenvector of C I would naturally use a cross product. The path teaches the equivalent method of solving the two orthogonality equations, as in goal 1's last example.

## 3. Gaps

I found no blocking gap. Minor points:

1. **Task item 3 (device B), minor.** The link between the spectrum of B = ½RTRᵀ and that of T is not taught as a rule (no similarity or orthogonal-conjugation statement; the shift goal covers only +cI). A learner can bridge it directly from the definition of an eigenvector and RRᵀ = I, as above. The modelling step "test signal = unit eigenvector with eigenvalue of T in (0,2)" must also be found by the learner, with the task's hint "zähle … die Eigenwerte" as the only guidance.
2. **Task item 3, counting convention, minor.** Goal 3 does not say that eigenvalues are counted with multiplicity. The worked example's total of three eigenvalues implies it, and the Spur/Determinante prior goal states it. The multiplicity is needed for the dimension argument.
3. **Task item 1 (D), minor.** The step "eigenspace for 7 = the whole plane orthogonal to (3,−1,3)" needs a dimension comparison. Goal 1 provides dimension = multiplicity and orthogonality of the eigenspaces, but never states the equality; only the B example displays it.
4. **Task item 1 (last part), minor.**
   - The uniqueness of the eigenbasis up to sign and order for A ≠ aI is not stated in any goal. It follows from "multiplicity 1 ⇒ eigenspace dimension 1" and "no two orthogonal vectors in a line", which the learner must assemble.
   - "How free" in the scalar case needs only the statement that any orthonormal pair works, which is given. No description of all orthonormal bases of ℝ² is taught, and none is strictly required.
5. **Task item 3 (c = 8), observation.** The rule says nothing about the case where the third pivot is missing (c = 8). The task asks only for c ≠ 8, so no step is blocked.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 29, part B

## 1. Comparison with the official solution

| Item | Official | My first answer | Verdict |
|---|---|---|---|
| 1 realness, coincidence | completing the square; a=c, b=0 | same | agree |
| 1 orthogonality | chain λ₁xᵀy = … = λ₂xᵀy | same | agree |
| 1 k | 4k−16=0, k=4 | k=4 | agree |
| 1 third eigenvector of C | (12,−7,−4) | (−12,7,4) | same line; both satisfy both orthogonality equations |
| 1 two eigenvectors of D for 7 | (1,3,0), (9,−3,−10) | (1,0,−1), (1,6,1) | both pairs lie in 3x−y+3z=0 and are orthogonal; both valid |
| 1 two bases without common direction | A=aI; standard basis and 45° basis; otherwise lines | same | agree |
| 2 S | eigenvalues 30 and 1, Q, P₁, P₂, checks | same | agree |
| 2 S⁻¹ | P₁/30+P₂ = [[13/15,−1/3],[−1/3,1/6]] | same | agree |
| 2 construction | [[−19,5],[5,5]] | same | agree |
| 3 pivots of T | 1, −3, 5 | same | agree |
| 3 pivots of T−2I | −1, 3, −3 | same | agree |
| 3 counts | one in (0,2); 0 and 2 excluded | same | agree |
| 3 test signals | maximum 1 | 1 | agree |
| 3 c | pivots 3, 2, c−8; c≠8 | same | agree |
| 3 nonsymmetric matrix | [[2,2],[−11,−8]], eigenvalues −3±√3 | [[2,3],[−8,−9]], eigenvalues −1 and −6 | both valid: pivots 2 and 3, discriminants 12 and 25, symmetry fails |

I found no mathematical error in the official solution or the rubric. I rechecked every arithmetic line, including:
- det T = −15 and det(T−2I) = 9;
- 754/29 = 26;
- the 1/870 matrix;
- the 1/26 projectors;
- the eigenvalue claims for the three examples.

The three ceilings (11.75 = 15−3.75+0.5, 15−3.5+0.25) and the step total of 15 are arithmetically correct. The three goals carry 5.0 points each.

## 2. My grade

| Step | Earned | | Step | Earned |
|---|---|---|---|---|
| sym-real | 0.5 | | spec-build | 0.5 |
| sym-perp | 3.75 | | piv-count | 0.5 |
| sym-k | 0.25 | | piv-shift | 0.25 |
| sym-third | 0.25 | | piv-between | 3.5 |
| sym-repeat | 0.25 | | piv-backward | 0.5 |
| spec-factor | 0.25 | | piv-counter | 0.25 |
| spec-derive | 0.25 | | | |
| spec-pieces | 3.75 | | | |
| spec-inverse | 0.25 | | | |

Total 15/15, so it passes.

For sym-perp I proved the realness and orthogonality chains, showed that each eigenspace is a line, gave two bases without a common direction for aI, and normalised. For piv-between I covered the interval inference (1), the hypotheses (0.5), the exclusion of 0 and 2 (0.5), the condition Bx=sx (0.5), the λ/2 correspondence in both directions (0.5) and the maximum 1 (0.5).

## 3. Fair grading

### (a) Alternative methods

Accepted under the step texts:
- discriminant instead of completing the square;
- cross product or null space for the third eigenvector;
- P₁=(S−I)/29, P₂=(30I−S)/29 with the directions read off afterwards;
- Sylvester or leading-minor pivots;
- a characteristic-polynomial argument for B ("gleichwertig etwa" is an open list).

Correctly penalised, because the task requires the method expressly:
- **Item 3, characteristic polynomial and sign changes, no pivots.** Ledger: piv-count 0, piv-shift 0, piv-between ≤0.25, so 15−0.5−0.25−3.5+0.25 = 11.0. This fails. The task says "anhand der Pivots".
- **Item 2, S⁻¹ by the 2×2 formula or elimination.** The task forbids both.

One reading-dependent case concerns the explicit-eigenvector-formula proof for 2×2. It proves orthogonality only for 2×2, while the task item is about arbitrary symmetric A. It is listed below.

### (b) Small slips

The general rule says a small error costs ≤0.5 only in its own step, and the rubric states that such errors do not trigger caps.

- **Perf 3 slip.** The third pivot of T−2I is written +3 instead of −3.
  - piv-shift 0 (−0.25).
  - piv-between: interval inference 1 (the follow-on count is 2−2=0), hypotheses 0.5, exclusions 0.5, condition and λ/2 together 1.0, maximum 0 (answer 0 instead of 1). The maximum may be denied as "wesentlich vereinfacht" (−0.5).
  - Total 15−0.25−0.5 = 14.25 (14.75 if the maximum is kept). Pass.
- **Perf 1 slip.** The rotated basis is written (1,1)/2 and (1,−1)/2, with no normalisation. sym-perp is 3.75−0.5 = 3.25, so the total is 14.5. Pass. The cap is not triggered because the basis is still shown.
- **Perf 2 slip.** The (2,2) entry of the multiplied-out S⁻¹ is wrong while P₁/30+P₂ is correct. spec-inverse loses 0 to 0.25, so the total is ≥14.75. Pass.

### (c) Indispensable performances

**`orthonormal-eigenbasis-proof` (sym-perp).**
- Script S1 contains:
  - the realness proof and the condition a=c, b=0;
  - the orthogonality proof, k, the third eigenvector and D;
  - all of items 2 and 3;
  - no existence argument, no fixed-or-free analysis, no necessity.
- Ledger:
  - sym-real 0.5;
  - sym-perp ≤0.5 under the cap, with the orthogonality proof as groundwork, so 0.5;
  - sym-k, sym-third and sym-repeat 0.75;
  - goals 2 and 3 give 10.
- Total 1.75+10 = 11.75, which equals the declared ceiling and is below 12.
- Bare statements, or citing the n×n theorems, give ≤0.5.
- The evidence cited for the partial credit (realness plus orthogonality) does not show the fixed-or-free analysis.

**`projector-decomposition-of-s` (spec-pieces).**
- Script S2 contains:
  - the eigenvalues 30 and 1 derived by trace and determinant (traceable groundwork);
  - a bare Q and Λ;
  - the general derivation;
  - the weighted sum S⁻¹ = P₁/30+P₂ with symbolic projectors;
  - the build step;
  - items 1 and 3 in full.
- Ledger: spec-factor 0.25, spec-derive 0.25, spec-pieces 0.5 (capped), spec-inverse 0.25, spec-build 0.5. That is 1.75, plus 10, so 11.75, which equals the declared ceiling and fails.
- A verified bare P₁, P₂ with S=30P₁+P₂ checked numerically already shows the core and is rightly credited.

**`eigenvalues-between-from-pivots` (piv-between).**
- Script S3 contains:
  - the pivots of both matrices (piv-count 0.5, piv-shift 0.25);
  - the hypotheses;
  - piv-backward and piv-counter;
  - no interval comparison and no application;
  - items 1 and 2 in full.
- Ledger: piv-between 0.25 (cap, one hypothesis check), so goal 3 is 0.5+0.25+0.25+0.5+0.25 = 1.75. The total is 11.75, which fails.
- Inverse-direction check: piv-count and piv-shift already give "2 positive, 1 above 2". The omitted core is a one-line subtraction plus the application.

All three ceilings are reachable and below the pass mark. Every goal has a performance whose omission fails (goal 1 → perf 1, goal 2 → perf 2, goal 3 → perf 3).

## 4. Gaps again

Part B withdraws three of my first-round gaps:
- **Eigenspace of D equals the plane.** The official route is "three orthogonal eigenvectors, one of them (3,−1,3)". Goal 1 states both facts.
- **Uniqueness of the eigenbasis for A≠aI.** The official step needs only "both eigenspaces are lines". Goal 1's "multiplicity k ⇒ dimension k" covers it.
- **c=8.** It is not asked.

Two gaps remain, both in the findings below: the orthogonal-conjugation step for B, and counting with multiplicity.

Part B also uses vocabulary that is not taught but is only a grader allowance: Hauptminoren, Trägheit, Kongruenz, and the name "Spektralsatz" in a goal 1 step.

## 5. Cards

All three cards are correct and consistent with the goals. No card needs several origins, so none is deferred. Card 1 compresses the chain and hides the step where Aᵀ=A is used.

## Findings

- **listed (E)** · general (indispensable performances) · The performance titles are wider than their carrying steps. Perf 1 includes realness, scored in sym-real. Perf 2 includes the eigenbasis of S, scored partly in spec-factor. Perf 3 includes the pivot counts, scored in piv-count and piv-shift. Dropping the full titled performance would give about 11.25, 11.25 and 11.0, not 11.75. · Reason for the label: the declared 11.75 is exact for the carrying step and is an upper bound under the wider reading. All readings stay below 12 and no grading outcome changes.
- **listed (E)** · step `spec-pieces` · The 3.75 points have no internal split among eigenbasis, normalisation, projectors and the checks P₁+P₂=I and P₁P₂=0. Only the cap for a missing eigenbasis or decomposition is stated. · Reason for the label: a script whose only omission is the checks loses a small share and still passes. The cap triggers are explicit, so a careful grader reaches no wrong result.
- **listed (E)** · step `sym-perp` · The orthogonality component does not say the proof must hold for arbitrary symmetric A. A 2×2-only explicit-eigenvector proof "derives orthogonality from symmetry" literally. · Reason for the label: the task item ("Sei A reell und symmetrisch", then used for the 3×3 matrix C) and the model solution fix the general case. A careful grader resolves it from the task text.
- **listed (F)** · goal “Positive und negative Eigenwerte anhand der Pivots zählen”, task item 3 · The goal does not say that the counts are with multiplicity, yet the official solution needs it to call the eigenvalue in (0,1) simple. · Reason for the label: "n pivots ↔ n eigenvalues" and the prior goal on trace and determinant ("mit Vielfachheiten gezählt") fix the convention. T ends up with three distinct eigenvalues anyway.
- **note** · steps `sym-perp` and `piv-between` · The joint caps erase independent sub-credits (the orthogonality proof, the hypothesis checks, the boundary exclusions) when one component is missing. One missing sub-proof costs about 3.25 points and decides pass or fail. · Reason for the label: this is a distribution-of-points matter that follows the stated indispensable design.
- **note** · steps `piv-count`, `piv-between`, `sym-repeat` · The rubric names untaught alternatives and terms: leading-minor quotients, "Trägheit", "symmetrische Kongruenzrechnungen", and "Spektralsatz" for goal 1 content (the name appears in goal 2). · Reason for the label: they are grader allowances only and the learner needs none of them.
- **note** · task item 3 (device B) · The step "B=½RTRᵀ has the eigenvalues λ/2 with the same multiplicities" is not taught as a rule. It is derivable from the eigenvector definition and RᵀR=I, both taught. · Reason for the label: it is a modelling transfer within taught means and not a wall.
- **note** · card 1 · The back writes λ₁xᵀy = xᵀAy and omits where Aᵀ=A enters, which is the point of the question. · Reason for the label: the card is correct but compressed.

Verdict: confirmed

## Call 3 · English edition

# Audit

**Method.** I read both editions in full and recomputed every number, formula, sign, inequality and scoring ceiling. Each check below is a recomputation that gave the same result in German and English.

## Goals

- **Goal 1 (real eigenvalues, perpendicular eigenvectors)**
  - Both editions give the same completed square, $\left(\frac{a-c}{2}\right)^2+b^2$, with equality only for $a=c,\ b=0$. Both give the same perpendicularity chain.
  - The example $\begin{bmatrix}7&14\\14&52\end{bmatrix}$ checks out in both:
    - Trace is $59$ and determinant is $364-196=168$.
    - $\left(\tfrac{45}{2}\right)^2+196=\tfrac{2809}{4}$, so the eigenvalues are $56$ and $3$.
    - $A(2,7)=56(2,7)$ and $A(-7,2)=3(-7,2)$.
  - The $3\times3$ matrix $B$ is identical in both:
    - Trace $28$ gives the third eigenvalue $24$.
    - $B(2,3,-3)=(48,72,-72)$.
    - $(3,-2,0)$ and $(6,9,13)$ pass the three dot-product checks.
  - The extra paragraph agrees in both editions:
    - Gap $\sqrt{(a-c)^2+4b^2}$, which is $2\sqrt{s^2+1}$ for the $(s,1),(1,-s)$ matrix.
    - A gap of $4$ gives $s=\pm\sqrt3$.
    - $w-v=(1,1,-1)$, divisors $\sqrt2,\sqrt3$, and the third vector $(-1,2,1)/\sqrt6$ is orthogonal to both.
  - The image text matches. The lecture-link annotations are paraphrases with no content difference.
- **Goal 2 ($Q\Lambda Q^T$)**
  - Both give the same spectral formula, $P_i$ properties, converse symmetry and inverse formula.
  - The sums $(224+147)/53=7$, $742/53=14$ and $2756/53=52$ match.
  - $50P_1-3P_2=\begin{bmatrix}1&14\\14&46\end{bmatrix}$ matches.
  - $3P-2(I-P)$ sends $(1,0,0)$ to $(-1/3,5/3,5/3)$ in both. The reflection factors $1,-1$ and the $P^2=P$ remarks agree.
  - The image text matches.
- **Goal 3 (pivot signs)**
  - The $2\times2$ proof cases are identical: $\det<0$, $\det>0$ with the sign of $c$ from $ac>b^2$, and $\det=0$ with trace $(a^2+b^2)/a$.
  - The nonsymmetric example $\begin{bmatrix}1&3\\-2&-5\end{bmatrix}$ has pivots $1,1$, trace $-4$, determinant $1$ and discriminant $12$ in both.
  - The $3\times3$ example matches: pivots $2,-2,7/2$ with $\det=-14$, and for $A-3I$ pivots $-1,19,-1/19$. The $A-2I$ failure at the first pivot position is stated in both.
  - The permutation example matches: rows $(0,1),(1,-2)$ have determinant $-1$ and become pivots $-2,\ 1/2$ after swapping both coordinates.
  - The counterexample matches: $d_1=1,d_2=2,b=2,m=-4$ gives determinant $2$, trace $-5$ and discriminant $17$.
  - The image text matches.

## Prior knowledge (all 51 goals, full texts)

I checked the list of 51 goals, which is identical in both editions. I recomputed every worked example and found no difference. Examples checked include:
- products and inverses: $AB=\begin{bmatrix}5&1\\3&1\end{bmatrix}$, Gauß–Jordan $A^{-1}$ and $C^{-1}$;
- factorizations: the $LU$ example with the entry $-7$ of $E$, $U_1$ and the $s=2$ failure, and the $PA=LU$ examples;
- subspace examples: the planes $P,Q$ with intersection $(1,-5,-3)$ and sum $(2,2,2)$, and the column-space and nullspace examples;
- rank, basis and dimension examples: pivots and rank with special solutions $(-1,1,1,0)$ and $(-5,-2,0,1)$, dependence $-3v_1+v_2+v_3=0$, the bases and dimension examples, and the rank-one cases with $k=-3$;
- orthogonality and orthogonal matrices: the orthogonality checks ($21,33,54$), the projection example, $Q=\tfrac17[\cdots]$ with $x=(1,1,0)$, and the completion $\pm(-2,2,1)/3$;
- determinants: $\det$ values $7,-7,21,28,14,16$, $\det M=-126$, $D_n=2^{n+1}-1$, and $7-2h$;
- eigenvalue goals: the eigenvalue and trace examples, the shift examples (eigenvalues $\tfrac{3\pm\sqrt{17}}2$ versus $7,6,-3,-4$, and $2\pm\sqrt2$), and the multiplicity examples;
- diagonalization: $S^{-1}$ and the swapped-eigenvalue product $\begin{bmatrix}-1&-1\\12&6\end{bmatrix}$.

## Closing task

- **Item 1:** the same vectors $(1,4,-4),(4,k,5),(3,-1,3)$, the same eigenvalues $5,-1,3,7,7,-2$, and the same questions on necessity, sufficiency and freedom of choice.
- **Item 2:** $S=\begin{bmatrix}5&10\\10&26\end{bmatrix}$, the same derivation request, the $P_1,P_2$ checks, $S^{-1}$ without elimination, and eigenvalues $6,-20$ on $(1,5)$ and its perpendicular.
- **Item 3:** $T$, $B=\tfrac12RTR^T$, the same definition of a test signal, the same pivot-count tasks with endpoints, the $c$-matrix, and the nonsymmetric $2\times2$ with pivots $2,3$.
- The general grading text (0.5-point slip cap, carried-forward errors, maintained misconception) is identical. The practice links are the same, including the Problem 23 warning.

## Model solution and scoring

- **Numbers.** All values agree and recompute:
  - $k=4$, since $4k-16=0$.
  - $(12,-7,-4)$, since $-12x_2+21x_3=0$.
  - $(1,3,0)$ and $(9,-3,-10)$.
  - $S$: $\lambda=30,1$, $\sqrt{29}$, $P_1,P_2$ with entries $5,10,26$.
  - $S^{-1}=\begin{bmatrix}13/15&-1/3\\-1/3&1/6\end{bmatrix}$, from $754/870$, $-290/870$ and $145/870$.
  - $\begin{bmatrix}-19&5\\5&5\end{bmatrix}$ sends $(1,5)\to(6,30)$ and $(5,-1)\to(-100,20)$.
  - $T$ pivots $1,-3,5$, and $T-2I$ pivots $-1,3,-3$.
  - $c-8$.
  - $\begin{bmatrix}2&2\\-11&-8\end{bmatrix}$ has pivots $2,3$, trace $-6$, determinant $6$, discriminant $12$, and eigenvalues $-3\pm\sqrt3$.
- **Application ($B$).** The edition-independent argument gives $B$ eigenvalues $\lambda/2$ and exactly one in $(0,1)$, which is simple, so the maximum is $1$ in both.
- **Point values.** The values are identical in both editions: sym-real 0.5, sym-perp 3.75, sym-k 0.25, sym-third 0.25, sym-repeat 0.25, spec-factor 0.25, spec-derive 0.25, spec-pieces 3.75, spec-inverse 0.25, spec-build 0.5, piv-count 0.5, piv-shift 0.25, piv-between 3.5, piv-backward 0.5, piv-counter 0.25. They sum to 15 in both, and the pass mark is 12 in both.
- **Partial-credit ceilings.**
  - sym-perp: the 0.5 cap for a missing core proof, and the 1.5 / 1.5 / 0.75 split. The "1 of 1.5 for free choice without a cap" clause is in both.
  - spec-pieces: the 0.5 cap for missing concrete data is in both.
  - piv-between: the 1.0 + 0.5 + 0.5 + 1.5 split sums to 3.5 in both, and the 0.25 cap for a missing count or comparison is in both.
- **Omitted performance, alternative route, minor slip.** All three are scored the same in both editions. Equivalent routes (principal minors, outer products, nullspace or cross product) are accepted in both. A slip costs at most 0.5, only in its own step, and follow-on work is credited in both.
- **Indispensable performances.** The ceilings are $15-3.75+0.5$, $15-3.75+0.5$ and $15-3.5+0.25$, each $11.75$, below $12$, in both.
- **Cards.** The three cards state the same claims in both editions, including the requirement that the shifted matrix's own elimination needs no row exchange and gives full nonzero pivots.

I found no difference in content in goals, images, closing task, prior learning, scoring, performances or cards.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:beca2e806b2e6a25dc35426d728b7875bc6650b20c6851af03d38c59a60e4a5f`, priorKnowledgeSha256 `sha256:4bf4b6bbbea674c059a598ed619c78bf4d5a1394ef25474eaaf4ebb232bf2003`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
