# Reading of the path · Räume von Matrizen, Summen und Rang eins

| | |
|---|---|
| Block | Räume von Matrizen, Summen und Rang eins (`0913a6db-1ef8-5a3b-964c-cb8079928ab2`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:02134a66dacbf55d96004eb56176320f5e75cac1d45eea98a5b399f2262bc9b6` |
| priorKnowledgeSha256 | `sha256:ed8aed8961b6e2a5bca996453fd490428bfc98a2462a3208ade5a538050ed61a` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of the block "Räume von Matrizen, Summen und Rang eins"

## 1. The path

**Big question → Goal 1 (matrices as vectors, basis and dimension).**
- **What it teaches:**
  - M is a vector space with dim mn.
  - The subspace test is: contains the zero matrix, and is closed under addition and scalar multiples.
  - Symmetric, upper triangular and diagonal matrices are subspaces; the invertible matrices are not.
  - A subspace needs its own basis. The standard basis cannot simply be thinned out, as the symmetric 2×2 case shows.
- **What carries it:**
  - The 2×2 example with the standard basis E₁₁, E₁₂, E₂₁, E₂₂.
  - The symmetric basis with the coupled matrix E₁₂+E₂₁.
  - The "x₂₁ = 2x₁₂" example. It gives a representation aE₁₁ + b(E₁₂+2E₂₁) + dE₂₂, with coefficients read at three different entries as proof of spanning and independence. It then completes the basis with E₂₁ and explains why.
- **What the learner can do afterwards:** show that a condition-defined set of matrices is a subspace, find a basis by parametrising, argue independence by reading coefficients at entries, and complete a basis.
- **Example to general method:** explicit enough. The parametrise–read-coefficients–check-independence routine is shown on two examples, and the completion question is posed and answered.

**Goal 2 (intersection, sum, dimension formula).**
- **What it teaches:** S∩T is a subspace, the union is generally not, S+T is a subspace, and dim S + dim T = dim(S∩T) + dim(S+T).
- **What carries it:**
  - The S/upper-triangular example in M(2×2): the intersection is the diagonal matrices (dim 2), the sum is everything via an explicit decomposition, and 3+3 = 2+4.
  - A sketch of why the intersection is subtracted.
  - The non-uniqueness of the decomposition.
- **What the learner can do afterwards:** compute an intersection by combining conditions, use the formula to get the fourth dimension, and decompose a matrix.
- **Example to general method:** the formula is stated, checked on two examples, and its proof is sketched. Identifying S+T from dimensions alone is not shown. The example gets "whole space" from the explicit decomposition.
- **Order:** helps. Goal 1 supplies the matrix subspaces and their dimensions, which this goal needs immediately.

**Goal 3 (rank one as column times row).**
- **What it teaches:**
  - A = uvᵀ, with C(A) = span u and C(Aᵀ) = span v.
  - N(A) is given by vᵀx = 0, of dimension n−1, and N(Aᵀ) by uᵀy = 0, of dimension m−1.
  - A rank-r matrix is a sum of r rank-one matrices, built from the pivot columns and their weight rows.
  - Rank-one matrices do not form a subspace.
- **What carries it:**
  - The 3×3 example with u = (1,−2,4).
  - The 4×3 rank-2 example, split as c[1,−3,0] + d[0,0,1].
  - The B-example with a zero first column and a parameter k. It shows the rank-one condition, the weights, Bx = u(x₂−x₃), and the left condition.
  - The single-equation example (a 1×4 matrix).
- **What the learner can do afterwards:** factor a rank-one matrix, read the four spaces from the factors, find a parameter that makes the rank one, and split a rank-2 matrix.
- **Example to general method:** explicit for the rank-one case. The rank-r splitting is stated in prose, and both examples have weights that are pure multiples of a single pivot column. A column that is a genuinely mixed combination (as in G) is only covered by the prose and the sentence "mit jeder Basis des Spaltenraums".
- **Order:** Goal 3 depends only on Goal 1 for the "no subspace" remark, not on Goal 2. The order is therefore harmless. The closing task item 4 is the only place that combines all three goals.

## 2. Solution of the closing task

**Item 1.**
- **W is a subspace.**
  - W = {[a b; c d] : a+d = 0}. The zero matrix is in W.
  - If a+d = 0 and a′+d′ = 0, then (a+a′)+(d+d′) = 0 and ca+cd = 0. Both closure conditions hold.
- **Basis of W.**
  - Every W-matrix is [a b; c −a] = a(E₁₁−E₂₂) + bE₁₂ + cE₂₁.
  - Basis: B₁ = [1 0; 0 −1], B₂ = [0 1; 0 0], B₃ = [0 0; 1 0].
  - Spanning: shown by the representation above.
  - Independence: x₁B₁+x₂B₂+x₃B₃ = [x₁ x₂; x₃ −x₁] = 0 forces x₁ = x₂ = x₃ = 0, since the coefficients sit at the entries (1,1), (1,2), (2,1).
  - dim W = 3.
- **Basis of S.** {E₁₁, E₁₂+E₂₁, E₂₂}, dim S = 3.

**Item 2.**
- **S∩W.**
  - A matrix in S∩W is [a b; b d] with a+d = 0, so it is [a b; b −a].
  - It equals a(E₁₁−E₂₂) + b(E₁₂+E₂₁), and the coefficients are read at the entries (1,1) and (1,2).
  - Basis: [1 0; 0 −1], [0 1; 1 0]. dim = 2.
- **dim(S+W).** 3+3 = 2 + dim(S+W), so dim(S+W) = 4.
  - A basis of S+W has 4 independent vectors in M. Since dim M = 4, they form a basis of M.
  - Hence S+W = M.
- **Decomposition of [1 1; 0 0].** [1 1; 0 0] = [1 0; 0 0] + [0 1; 0 0]. The first summand is symmetric. The second has diagonal sum 0, so it lies in W. The check is by adding.
- **General decomposition.**
  - [a b; c d] = [a c; c d] + [0 b−c; 0 0], and the second matrix has diagonal sum 0, so it lies in W.
  - Equivalently, by the dimension count: S+W is a 4-dimensional subspace of M, so it is M, and every matrix is s+w.
- **D∩W.** [a 0; 0 −a], basis [1 0; 0 −1], dim = 1.
- **dim(D+W).** dim D = 2, so 2+3 = 1 + dim(D+W), giving dim(D+W) = 4. Hence D+W = M.

**Item 3.**
- **Value of t.**
  - Column 2 = −½·column 1.
  - For rank one, column 3 = 2·column 1 = (4,−12), so t = −12.
  - Check: row 2 = −3·row 1. For other t, columns 1 and 3 are independent, since 2t+24 ≠ 0.
- **Column times row.** K = [1; −3][2 −1 4]. Check: [2 −1 4; −6 3 −12] ✓.
  - Alternatively, take u = (2,−6) as the first column with weights (1, −½, 2).
- **Bases of C(K) and C(Kᵀ).** C(K): (1,−3). C(Kᵀ): (2,−1,4).
- **Kernel equations.**
  - Kx = u(vᵀx) with u ≠ 0, so Kx = 0 iff 2x₁−x₂+4x₃ = 0.
  - Kᵀ = vuᵀ, so Kᵀy = v(uᵀy). Since v ≠ 0, Kᵀy = 0 iff y₁−3y₂ = 0.
- **N(K).**
  - dim = 3−1 = 2.
  - Free variables x₂, x₃ with x₁ = (x₂−4x₃)/2.
  - Special solutions: (½,1,0) and (−2,0,1). Equivalently (1,2,0) and (0,4,1).
  - Check: 2·½ − 1 = 0 and −4+4 = 0.
- **N(Kᵀ).** dim = 2−1 = 1. Basis (3,1), since 3−3 = 0.
- **G.**
  - Row 3 = row 1 + row 2.
  - Column 3 = −column 1 + column 2, with special solution (1,−1,1). Pivot columns are 1 and 2, so the rank is 2.
  - G = (1,2,3)ᵀ[1 0 −1] + (3,1,4)ᵀ[0 1 1].
  - Check: the first product is [1 0 −1; 2 0 −2; 3 0 −3], the second is [0 3 3; 0 1 1; 0 4 4], and the sum is [1 3 2; 2 1 −1; 3 4 1] ✓.
- **Rank one is not a subspace.** E₁₁ and E₂₂ both have rank 1. Their sum is I, which has rank 2, so the set is not closed under addition. The zero matrix, of rank 0, is also missing.

**Item 4 (t = −12).**
- **Candidates.**
  - C(K) = span{(1,−3)}.
  - C(A) = C(K) means both columns of A are multiples of (1,−3) and not both are zero.
  - So A = [p q; −3p −3q] = (1,−3)ᵀ[p q] with (p,q) ≠ (0,0).
- **Test.**
  - L = span{A} has dim 1.
  - W∩L is a subspace of L, so it is {0} or L. It is L iff A ∈ W, because nonzero multiples of A lie in W exactly when A does.
  - A ∈ W iff p + (−3q) = 0, i.e. p = 3q.
  - If p ≠ 3q, then dim(W∩L) = 0 and dim(W+L) = 3+1−0 = 4, so W+L = M.
  - Then B₁, B₂, B₃, A are 4 vectors spanning M, and hence a basis.
  - If p = 3q, then W∩L = L. The sum has dim 3 and does not give M. These are the nonzero multiples of [3 1; −9 −3].
- **Answer.** All A = [p q; −3p −3q] with (p,q) ≠ (0,0) and p ≠ 3q complete the basis.
- **Concrete completion.**
  - A = [1 0; −3 0], with p = 1 and q = 0, so p ≠ 3q.
  - The three old directions are B₁ = [1 0; 0 −1], B₂ = [0 1; 0 0], B₃ = [0 0; 1 0]. The new direction is A.
  - Independence check: [x₁+x₄ x₂; x₃−3x₄ −x₁] = 0 gives x₁ = x₂ = 0, then x₄ = 0 and x₃ = 0.

**Methods.** All methods used are in the path. The only alternative I would naturally use is elimination to find the rank of G and the pivot columns, which is prior knowledge.

## 3. Gaps

I find no blocking gaps. Minor points only:

1. **Item 2, identifying S+W as M from dimension 4.** The step uses the prior fact that d independent vectors in a d-dimensional space form a basis. Goal 2's own example gets "whole space" from an explicit decomposition, not from dimension. A learner can bridge this. Minor.
2. **Item 3, G as a sum of two rank-one matrices.**
   - Goal 3 gives the rule only in prose.
   - Both worked examples have weights that are pure multiples of one pivot column.
   - G needs a mixed weight, −c₁+c₂, for column 3. The weights come from the special solution of the prior goal, or from solving a small system.
   - Minor.
3. **Item 3, kernel equations from the factors.**
   - The general text states the kernel conditions only in words.
   - The reason is that Kx = u(vᵀx) with u ≠ 0, and similarly Kᵀy = v(uᵀy). It is shown only in the B-example.
   - The transposition and associativity needed are available from prior goals.
   - Minor.
4. **Item 3, "rank-one matrices are not a subspace".** The goal states that a sum can have rank 2 but gives no worked pair of matrices. The learner must construct one. Minor.
5. **Item 4, describing all A with C(A) = C(K).**
   - Item 4 needs the step "column space is the line, so both columns are multiples of u, so A = u wᵀ". This follows from the definition of the column space and from prior knowledge.
   - Item 4 also needs "a subspace of a 1-dimensional line is {0} or the whole line". Both follow from the dimension goal but are not shown in the path.
   - Describing a line "of multiples of A" inside M is not demonstrated explicitly. It is Goal 1 applied to M.
   - Minor.

## Call 2 · part A, the answer of call 1 and part B

# Independent review of Part B: "Räume von Matrizen, Summen und Rang eins"

## 1. Comparison with the official solution

I re-derived every official result.

- **Item 1.** Both give the basis {diag(1,−1), E₁₂, E₂₁} with dim W = 3, and dim S = 3. They agree.
- **Item 2.** Both give S∩W = span{diag(1,−1), E₁₂+E₂₁}, dim 2, so dim(S+W) = 4 and S+W = M. The decomposition of [1 1; 0 0] agrees. D∩W has dim 1 and dim(D+W) = 4. They agree.
- **Item 3, t and K.** Both give t = −12 and K = (1,−3)ᵀ[2 −1 4]. The kernel conditions are y₁ = 3y₂ and 2x−y+4z = 0. The kernel bases (1,2,0), (0,4,1), (3,1) are correct, and mine (½,1,0), (−2,0,1) are equivalent.
- **Item 3, G.** The third column of G is d−c, so G = c[1 0 −1] + d[0 1 1]. The official row version (1,0,1)ᵀ(1,3,2)+(0,1,1)ᵀ(2,1,−1) also sums to G; I checked it entry by entry.
- **Item 4.** Both give A = [p q; −3p −3q] with (p,q) ≠ 0. The trace of sA is s(p−3q), so A completes the basis exactly when p ≠ 3q. For p = 3q the sum has dim 3.
- **Mathematical correctness.** I found no mathematical error in the official solution. My first-answer claims all check out, including 2t+24 ≠ 0 and the independence check [x₁+x₄ x₂; x₃−3x₄ −x₁].

## 2. My grade

| Step | Earned | Reason |
|---|---|---|
| `matrix-subspace` | 0.25 | zero matrix and closure shown |
| `matrix-basis` | 1.5 | 0.75 + 0.5 + 0.25 |
| `matrix-symmetric` | 0.25 | basis and dim given |
| `matrix-extend` | 1.25 | 5 × 0.25 |
| `sum-intersection` | 0.25 | basis and dim 2 |
| `sum-dimension` | 1.25 | 0.5 + 0.25 + 0.5 |
| `sum-split` | 0.25 | |
| `sum-diagonal` | 1.25 | 0.25 + 0.75 + 0.25 |
| `rank-backward` | 1.0 | 0.25 + 0.75 |
| `rank-spaces` | 1.75 | 4 × 0.25 + 0.25 + 0.5 |
| `rank-split` | 2.75 | 0.5 + 0.5 + 1 + 0.75 |
| `rank-not` | 0.25 | E₁₁ + E₂₂ = I |

The sum is 12.0, which passes. The weights of the twelve steps also add to 12 with no overlap, and the sub-point splits inside each step are consistent.

## 3. Fair grading

**(a) Alternative correct methods**

- Different W bases, scaled factors u=(2,−6), v=(1,−½,2), the row pair for G, the pivot-columns-1,3 pair, and the representation A = uvᵀ with vᵀu ≠ 0 are all explicitly accepted.
- A guess-and-verify pair for G with the sum written out earns full credit under "ausgeschriebene Rechnung".
- A direct independence check for item 4 (x₄(p−3q)=0 from the entries) is mathematically correct. The task expressly demands the intersection and the dimension formula, so the cap penalises it: matrix-basis and matrix-extend together fall to ≤0.5, giving 9.75. This follows the task text and is not an error, but see the note on the caps.
- For D+W, "W basis plus E₁₁" is rigorous. It is denied under `sum-diagonal` because the task says "mit der Beziehung", whereas a basis count that subtracts the shared direction is accepted. The boundary is thin but consistent with the task.

**(b) Small errors**

Each cap and zero rule states that small slips and correct follow-on work do not trigger it. A slip costs at most its step. Ledgers are below.

**(c) Omissions.** Every goal has an indispensable performance whose omission fails:

- goal 1: `trace-zero-basis`;
- goal 2: `dimension-formula`;
- goal 3: `rank-one-factors` and `rank-two-split`.

All four ceilings of 9.75 recompute (12 − 2.75 + 0.5; 12 − 2.5 + 0.25; 12 − 2.75 + 0.5; 12 − 2.75 + 0.5). All are reachable and below the pass mark of 10. The wording "ceiling 9.75" is therefore not an overstatement.

**Ledgers per performance**

*`trace-zero-basis`*

- **Omission script.**
  - What it contains: bare basis of W with dim 3 and no justification; A = [p q; −3p −3q] justified in one line; bare "p≠3q"; concrete A = [1 0; −3 0] with the four directions labelled; everything else perfect.
  - Scores: `matrix-basis` 0.25 (dimension only); `matrix-extend` description 0.25 + concrete example 0.25 = 0.5, with intersection, formula and conclusion 0 (no reason). Raw total 0.75.
  - Joint cap: ≤0.5, with extension ≤0.25 and basis ≤0.25. Result 0.5.
  - Total: 9.25 + 0.5 = **9.75**.
  - A justified W basis plus one reasoned extension also gives 0.25 + 0.25 = 0.5, so the same total. That evidence is a single candidate and does not show the all-candidate decision.
- **Alternative.** A = uvᵀ with vᵀu ≠ 0 scores 12.
- **Slip.** Writing tr(sA) = s(p+3q) loses the intersection criterion (−0.25). The remaining criteria follow consistently and keep their points, so the total is **11.75**.
- **Persistent misconception.** Claiming W∩L = {0} for every A loses 0.75 and triggers the cap, giving 9.75.

*`dimension-formula`*

- **Omission script.**
  - What it contains: S+W = M by the explicit decomposition with dim 4 stated; D∩W justified; D+W = 4 by "W basis + E₁₁"; no relation anywhere in Part 2.
  - Scores: both sum steps are capped at 0.25 in total, spent on D∩W.
  - Total: 12 − 2.5 + 0.25 = **9.75**.
  - Using the relation in item 4 does not help, because the cap is tied to the Part 2 sums.
- **Alternative.** 2+3−1 = 4 scores 12.
- **Slip.** Writing 2+3−1 = 5 loses only the 0.25 result in `sum-diagonal`, so **11.75**.

*`rank-one-factors`*

- **Omission script.**
  - What it contains: t = −12 from row proportionality; no factorisation; C(K), C(Kᵀ), N(K), N(Kᵀ) and their dimensions by elimination.
  - Scores: `rank-backward` 0.25 (t only). `rank-spaces` is capped. The two steps together give ≤0.5, namely 0.25 for t plus 0.25 for the spaces.
  - Total: **9.75**.
  - The strongest variant has a verified K = uvᵀ (1.0 raw) but spaces by elimination. The cap still gives 0.5, so 9.75.
- **Alternative.** u=(2,−6), v=(1,−½,2) scores 12.
- **Slip.** A sign slip in v (writing 2 +1 4) costs 0.5 in `rank-backward` at its origin. The own-factor follow-on in `rank-spaces` keeps 1.75. Total **11.5**.

*`rank-two-split`*

- **Omission script.**
  - What it contains: rank 2 recognised; one justified summand c[1 0 −1]; second summand and check missing.
  - Score: 0.5.
  - Total: 9.25 + 0.5 = **9.75**.
  - A bare correct pair also gets 0.5.
- **Alternative.** The row pair scores 12.
- **Slip.** A sign error in the weight row, with the own products composed and checked honestly, costs 0.5 at the origin, so **11.5**.

## 4. Gaps revisited

- Nothing in the official solution or the rubric needs anything the path did not teach. The solution avoids the claim that a subspace of a line is {0} or the line, by computing tr(sA) directly. That point from my first gap 5 is therefore dropped.
- The trace, minors and linear maps appear only as accepted alternatives, never as requirements.
- The remaining first-answer gaps stay minor bridges: the mixed-weight splitting of G, the general proof of Kx = u(vᵀx), and the rank-one pair for "no subspace".
- Goal 1 does not use the fact that a 4-dimensional subspace of M is M, but the prior dimension goal supplies it.
- The comic's alt text for goal 3 uses "senkrecht", a word the course defers.

## 5. Cards

- **Card 1** (dim mn, standard basis) is correct and consistent with goal 1.
- **Card 2** (dimension formula) is correct and consistent with goal 2.
- **Card 3** (uvᵀ, columns multiples of u, rows multiples of vᵀ) is correct and consistent with goal 3.
- Each card has a single origin goal, so no shared-card release condition arises.

## Findings

- **listed (E)** · step `rank-split` · The clause "Konstruktion, die jede Spalte aus den Faktoren erklärt, enthält die Probe" conflicts on the surface with "richtiges Paar ohne Probe verdient 0,5". The script that states "Spalte 3 = d − c, also G = c[1 0 −1] + d[0 1 1]" with per-column weights but no written-out product matrices falls between them: 2.75 under the first clause, 0.5 (total 9.75, fail) under the second. · Reason for the label: a careful grader reads the construction clause as defining what counts as a check, so the second clause covers only bare pairs. Not blocking, but the wording invites the error.
- **listed (E)** · step `rank-spaces` · The rubric does not say how little counts as "aus den Faktoren hergeleitet". A bare "N(K) = {x : vᵀx = 0}", or a derivation from the rows of K (row 2 = −3·row 1), is not clearly ruled in or out, and a negative reading triggers the 0.5 cap (9.75). · Reason for the label: the task says "Begründe", and the rubric names Kx = u(vᵀx) with u ≠ 0 and accepts "gleichwertige Darstellung". A careful grader therefore asks for a stated reason and accepts the row-multiple argument.
- **note** · general (joint caps in `matrix-basis`/`matrix-extend`, `sum-dimension`/`sum-diagonal`, `rank-backward`/`rank-spaces`) · The caps also zero correct work done elsewhere. Using the relation for D+W but not for S+W loses 2.25 for an omission worth 1.25, and a correct W basis with an incomplete item 4 likewise loses 2.25. Both outcomes are fail scripts at 9.75. This matches the declared ceilings and the explicit method demands in the task, so it is intended. · Reason for the label: the effect is a distribution-of-points choice, not an error.
- **note** · goal "Eine Matrix vom Rang eins als Spalte mal Zeile schreiben", comic alt text · It calls the planes "senkrecht" to the row and column, a concept the course defers, as the practice notes confirm. · Reason for the label: the closing task does not need it, so the path remains walkable.
- **note** · rubric steps `matrix-subspace`, `sum-split`, `rank-backward` · The accepted alternatives use the trace map, tr X, and minors, none of which is taught. · Reason for the label: they are optional routes, and the model solution does not use them.
- **note** · indispensable performance `trace-zero-basis` · The goal attribution lists only goal 1, although item 4 uses goal 2's dimension formula and goal 3's K. · Reason for the label: the "every goal has a failing performance" property still holds, so only the diagnostic mapping is imprecise.
- **note** · goal 3 (path, first-answer gaps) · The mixed-weight splitting of G, the general derivation of Kx = u(vᵀx), and the rank-one pair for "no subspace" are taught only in prose or one example. · Reason for the label: the learner can bridge each from prior goals, so the path stays walkable.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1, basis and dimension of a matrix space.**
- Both editions state the same subspace criterion: zero matrix plus closure under addition and real scalars.
- The empty set fails in both.
- Symmetric, upper triangular and diagonal matrices are subspaces in both. Invertible matrices are not, because 0 is not invertible.
- Dimension is mn in both.
- The 2×2 example has the same bases, with dim 3 for the upper triangular and symmetric spaces and dim 2 for the diagonal ones.
- The extension example uses x21 = 2x12 with representation aE11 + b(E12 + 2E21) + dE22 and extender E21 with coefficient y21 − 2y12 in both.
- The goal image, the comic panels, the alt text, the answers (2·3 = 6; I + (−I) = 0) and the lecture links match.

**Goal 2, intersection and sum.**
- The union condition, the dimension formula and the decomposition [[a,c],[c,d]] + [[0,b−c],[0,0]] match.
- Both give the intersection D of dim 2, the sum M of dim 4 and 3+3 = 2+4.
- The counterexample has off-diagonal entries 2 and 1 in both.
- The R³ example gives 2+2 = 1+3 in both.
- The basis-extension argument and the non-uniqueness remark (±E11) match.
- The comic matches, including [[0,2],[1,0]], the answer "dimension 1, a line", and the "smallest subspace" wording.

**Goal 3, rank one.**
- The rank-one factorization recipe and the dimensions n−1 and m−1 match.
- The special solutions (−2,1,0,0), (1,0,1,0), (−3,0,0,1) satisfy v1+2v2−v3+3v4 = 0 in both.
- The 3×3 example with (1,−2,4)·(3,−1,2) and the plane 3x−y+2z = 0 match.
- The 4×3 rank-2 split matches.
- The zero-first-column example gives k = −3, weights 0,1,−1, x2 = x3 and 2y1+3y2 = 0 in both.
- Rank-one matrices are not a subspace in both: zero is missing and sums can have rank 2.
- The comic matrices (2,−1,3)ᵀ(1,−2,3) with N(A) dimension 2 and N(Aᵀ) dimension 2, and H with u = (4,−2,6), v = (0,1), N(H) = multiples of (1,0), are identical.

**Prior knowledge.**
- Both lists have 28 goals with the same ids.
- I checked the full texts' numbers and conditions against each other: s−2 and s = 2, h = −1, t = −1/2, h = 6, t = 8 and 9, the planes P and Q with (1,−5,−3), and the matrices A, B, D, H.
- No divergence found.

**Closing task.**
- Items 1–4 are identical in what is asked.
- Both editions use the same matrices K and G, the same instruction for the extension (intersection with the line of A, three old directions plus the new one), and the same slip rule (max 0.5, only at the step where it arises).

**Model solution.**
- t = −3·4 = −12, K = (1,−3)(2,−1,4), N(Kᵀ) basis (3,1), N(K) basis (1,2,0) and (0,4,1) all match.
- G's columns satisfy c = (1,2,3), d = (3,1,4), third column d − c = (2,−1,1). Both give the outer-product sum and the row version. The expanded matrices sum to G.
- Part 4 gives A = [[p,q],[−3p,−3q]] with diagonal sum s(p−3q) in both.
- p = 3q gives dim 3 and p ≠ 3q gives dim 4 in both.
- The example p = 1, q = 0 gives [[1,0],[−3,0]] in both.

**Scoring, with partial-credit ceilings checked.** The pass mark is 10 of 12 in both.

| Step | Points | Breakdown, identical in both |
|---|---|---|
| matrix-subspace | 0.25 | |
| matrix-basis | 1.5 | 0.75 + 0.5 + 0.25 |
| matrix-symmetric | 0.25 | |
| matrix-extend | 1.25 | 5 × 0.25 |
| sum-intersection | 0.25 | |
| sum-dimension | 1.25 | 0.5 + 0.25 + 0.5 |
| sum-split | 0.25 | |
| sum-diagonal | 1.25 | 0.25 + 0.75 + 0.25 |
| rank-backward | 1 | 0.25 + 0.75 |
| rank-spaces | 1.75 | 4 × 0.25 + 0.25 + 2 × 0.25 |
| rank-split | 2.75 | 2 × 0.5 + 1 + 0.75 |
| rank-not | 0.25 | |

- The steps total 12 in both editions.
- Caps match:
  - Basis plus extension: 0.5 of 2.75, with extension at most 0.25.
  - Sums: 0.25 across the two sum-dimension steps.
  - Factorization plus spaces: 0.5 of 2.75, with subspaces at most 0.25.
  - rank-split: 0.5 without a pair or a check, and 0.25 for a bare rank or template.
- Other scoring rules match: an omitted performance, equivalent alternatives (rows route for G, rank-0 sum X + (−X) = 0), the minor-slip treatment, and the stated-and-maintained error rule.
- Indispensable performances: both editions give partial points 0.5, 0.25, 0.5 and 0.5, and every ceiling is 9.75 of 12, below the pass mark. Check: 12 − 2.75 + 0.5 = 9.75 and 12 − 2.5 + 0.25 = 9.75.

**Cards.**
- All three cards (dim mn; the dimension formula; column times row with nonzero u and v) match.

**Practice links.**
- The MIT problem numbers and the cross-references to other closing tasks are identical.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:02134a66dacbf55d96004eb56176320f5e75cac1d45eea98a5b399f2262bc9b6`, priorKnowledgeSha256 `sha256:3b443b939aa6ec41838de529484f1263913d60762ce5acd69c0fa5c7707594af`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
