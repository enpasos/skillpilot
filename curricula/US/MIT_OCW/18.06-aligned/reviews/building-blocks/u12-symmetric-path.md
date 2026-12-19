# Reading of the path · Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen

| | |
|---|---|
| Block | Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen (`b2960393-9679-56e7-8803-3d3056010a51`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:4d116c3ef9c293761990325ef89d2bcd9d22875f7de0f609b82d32975f081119` |
| priorKnowledgeSha256 | `sha256:68975348e0d81f1b0a61d33142b29eedfeda003817e0bf56b608712b1bb1cdb1` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 29: symmetric matrices, QΛQᵀ and pivot signs

## 1. The path

**Big question.** What is special about the eigenvalues and eigenvectors of symmetric matrices? The three goals answer it in this order: reality and orthogonality, then the factorization QΛQᵀ, then sign counting through pivots.

**Goal 1: real eigenvalues, orthogonal eigenvectors**
- **Reality.**
  - Proof for 2×2 by completing the square: (λ−(a+c)/2)² = ((a−c)/2)² + b² ≥ 0. The double root occurs only for a=c, b=0, i.e. A=aI.
  - The general n×n case is cited without proof.
- **Orthogonality.**
  - Fully general proof for distinct eigenvalues: λ₁xᵀy = (Ax)ᵀy = xᵀAᵀy = xᵀAy = λ₂xᵀy.
  - Two facts are cited without proof: n independent eigenvectors, and eigenspace dimension = multiplicity, with the whole eigenspace orthogonal to the others.
- **Worked examples.**
  - [[7,14],[14,52]] has eigenvalues 56 and 3 with vectors (2,7) and (−7,2). This is a numerical check of both proofs.
  - B is 3×3 with a double eigenvalue. The eigenspace comes out as a plane. The third eigenvalue comes from the trace. Two orthogonal vectors are chosen in the plane by adding a second equation (3x₁−2x₂=0).
  - A closing paragraph covers A=aI, the distance between the roots, and reconstructing an orthonormal basis from given eigenvectors:
    - vᵀw≠0 forces the same eigenvalue;
    - subtract the projection;
    - solve both orthogonality equations for the third direction.
- **Afterwards the learner can:**
  - prove reality in 2×2;
  - prove orthogonality for distinct eigenvalues;
  - find a missing orthogonal eigenvector by two linear equations;
  - choose an orthogonal pair in a multiple eigenspace.
- **Example to method:**
  - The two proofs are general in the text, so the step is explicit there.
  - The method for the multiple eigenvalue is shown on one example and one reconstruction paragraph. It is never stated as a rule, though it is easy to read off.
  - The goal is heavy. The decisive reasoning for a double eigenvalue ("eigenspace has dimension 2 and lies in the orthogonal plane, so it is that plane") is only implicit.

**Goal 2: A = QΛQᵀ**
- **Method.**
  - Orthonormal eigenvectors give Q⁻¹=Qᵀ and A = λ₁q₁q₁ᵀ+…+λₙqₙqₙᵀ. This is columns times rows (prior knowledge), and each qqᵀ is a projector (prior knowledge).
  - The projectors sum to I, satisfy P²=P, and PᵢPⱼ=0.
  - Inverse: A⁻¹ = Σ(1/λᵢ)qᵢqᵢᵀ, justified by the product being ΣPᵢ=I.
  - Construction: add the weighted projectors. The unnormalized projector P=vvᵀ/(vᵀv) is shown, with 3P−2(I−P) as the example.
- **Worked example.** The 7/14/52 matrix is fully factored, checked entry by entry, and used for A⁻¹ and for 50P₁−3P₂.
- **Afterwards the learner can:** factor a 2×2 symmetric matrix, write it as a weighted sum of projectors, invert it without elimination, and build a matrix from eigenvalues and orthogonal lines.
- **Example to method:** explicit, because the general formula comes first and the example follows. The intermediate step "QΛ has columns λᵢqᵢ" is not written out.
- **Order:** it needs the orthonormal eigenbasis from goal 1, so the order helps.

**Goal 3: counting eigenvalues by pivot signs**
- **Method.**
  - The number of positive/negative pivots equals the number of positive/negative eigenvalues. This needs a symmetric matrix, no row exchange, and n nonzero pivots.
  - The 2×2 case is proved in all subcases (det<0, >0, =0). The general case is cited.
  - Shifting by cI counts eigenvalues above c.
- **Worked example.**
  - The 3×3 matrix [[2,4,0],[4,6,1],[0,1,3]] has pivots 2, −2, 7/2. A−3I has pivots −1, 19, −1/19.
  - The conclusion is one eigenvalue below 0, one in (0,3), one above 3, and none at the boundaries.
  - The text also shows that a zero pivot position blocks the method, that a counterexample without symmetry exists, and how to build one with a recipe.
- **Afterwards the learner can:** count eigenvalues relative to 0 and c, settle boundary values via det≠0, and construct a nonsymmetric counterexample.
- **Example to method:** explicit.
- **Order:** it only needs goal 1 and the shift lemma, so it is independent of goal 2. Putting it last is fine.

## 2. My solution

### Task 1

**(a) Reality.** The characteristic equation is λ²−(a+c)λ+(ac−b²)=0. Completing the square gives (λ−(a+c)/2)² = ((a−c)/2)²+b² ≥ 0, so both roots are real. They coincide iff (a−c)/2=0 and b=0, i.e. **a=c and b=0** (A=aI).

**(b) Symmetry and xᵀy.** λ₁xᵀy = (Ax)ᵀy = xᵀAᵀy = xᵀAy = λ₂xᵀy. So (λ₁−λ₂)xᵀy=0, and since λ₁≠λ₂, **xᵀy=0**.

**(c) The matrix C.**
- The eigenvalues 5 and −1 are distinct, so the eigenvectors are orthogonal: (1,4,−4)·(4,k,5) = 4+4k−20 = 0, hence **k=4**.
- The eigenvalue 3 differs from 5 and −1, so its eigenvector (x,y,z) is orthogonal to (1,4,−4) and (4,4,5):
  - x+4y−4z=0 and 4x+4y+5z=0;
  - subtracting gives 3x+9z=0, so x=−3z;
  - then 4y=7z.
- With z=4 this gives **(−12,7,4)**.
- Check: −12+28−16=0 and −48+28+20=0.
- The solution set of the two equations is a line (rank 2 in ℝ³), and the eigenvector must lie on it, so this is the eigenvector up to scaling.
- I would naturally use a cross product here. The path does not teach it, but it does teach solving the two equations, which is what I did.

**(d) The matrix D.**
- The eigenspace for 7 has dimension 2 (multiplicity 2) and is orthogonal to (3,−1,3). The orthogonal plane 3x−y+3z=0 also has dimension 2, so the eigenspace is exactly this plane.
- Choose (1,0,−1): 3−0−3=0.
- Second vector: 3x−y+3z=0 and x−z=0 give x=z, y=6x, so (1,6,1).
- Check: (1,6,1)·(1,0,−1)=0 and (1,6,1)·(3,−1,3)=3−6+3=0.
- Both are eigenvectors for 7 because they lie in the eigenspace, and linear combinations of eigenvectors for the same eigenvalue are eigenvectors.

**(e) Merging the two proofs for 2×2.**
- The eigenvalues are real, and each real eigenvalue has a real eigenvector (nullspace of the singular real matrix A−λI).
- *Distinct eigenvalues:* the two eigenvectors are orthogonal by (b). Divide each by its length to get an orthonormal eigenbasis.
- *Equal eigenvalues:* by (a), A=aI. Every vector is an eigenvector, so any orthonormal pair (e.g. e₁, e₂) is an eigenbasis.

### Task 2

**Factoring S.**
- The characteristic equation is λ²−31λ+30=0. Completing the square: (λ−31/2)² = 441/4+100 = 841/4, so λ = (31±29)/2 = **30 and 1**. Trace 31 and det 130−100=30 both match.
- λ=30: S−30I=[[−25,10],[10,−4]] gives (2,5). S(2,5)=(60,150) ✓.
- λ=1: S−I=[[4,10],[10,25]] gives (5,−2). S(5,−2)=(5,−2) ✓.
- The dot product is 10−10=0 and both lengths are √29.
- Q=(1/√29)[[2,5],[5,−2]], Λ=diag(30,1), and S=QΛQᵀ (Qᵀ=Q here).

**Derivation.**
- QΛ has columns λ₁q₁ and λ₂q₂, and Qᵀ has rows q₁ᵀ and q₂ᵀ.
- Columns times rows gives A=λ₁q₁q₁ᵀ+λ₂q₂q₂ᵀ.
- Since qᵢᵀqᵢ=1, qᵢqᵢᵀ=qᵢqᵢᵀ/(qᵢᵀqᵢ) is the projector onto the line through qᵢ.

**Projectors for S.**
- P₁=(1/29)[[4,10],[10,25]] and P₂=(1/29)[[25,−10],[−10,4]]. S = 30P₁+1·P₂.
- Check: (1/29)[[120+25, 300−10],[290, 750+4]] = (1/29)[[145,290],[290,754]] = [[5,10],[10,26]] ✓.
- P₁+P₂=(1/29)·29I=I ✓.
- P₁P₂: (4·25−100, −40+40; 250−250, −100+100)/29² = 0 ✓.

**Inverse.**
- S⁻¹ = (1/30)P₁+P₂.
- Reason: (30P₁+P₂)(P₁/30+P₂) = P₁²+P₂² = P₁+P₂ = I, using P²=P and P₁P₂=P₂P₁=0.
- The numbers are (1/870)[[4,10],[10,25]]+(30/870)[[25,−10],[−10,4]] = (1/870)[[754,−290],[−290,145]] = **[[377/435, −1/3],[−1/3, 1/6]]**.
- Check: row (5,10)·column (377/435,−1/3) = 1885/435−1450/435=1 ✓; (5,10)·(−1/3,1/6)=0 ✓; (10,26)·(377/435,−1/3)=0 ✓; (10,26)·(−1/3,1/6)=1 ✓.
- I would naturally use the 2×2 inverse formula here, which is forbidden. The path teaches the projector formula instead.

**Construction.**
- v=(1,5), vᵀv=26, P=(1/26)[[1,5],[5,25]], I−P=(1/26)[[25,−5],[−5,1]].
- M=6P−20(I−P) = −20I+26P = [[−19,5],[5,5]].
- Check: M(1,5)=(6,30)=6(1,5) ✓. M(5,−1)=(−100,20)=−20(5,−1) ✓. Trace −14 and det −120 both match.

### Task 3

**T = [[1,2,0],[2,1,3],[0,3,2]].**
- Pivot 1. Row 2 − 2·row 1 = (0,−3,3). Row 3 stays (0,3,2).
- Pivot −3. Row 3 + row 2 = (0,0,5).
- Pivots **1, −3, 5**, no row exchange. det=−15 (checked by cofactors).
- So 2 eigenvalues are positive and 1 is negative, and 0 is not an eigenvalue.

**T−2I = [[−1,2,0],[2,−1,3],[0,3,0]].**
- Pivot −1. Row 2 + 2·row 1 = (0,3,3). Row 3 is (0,3,0).
- Pivot 3. Row 3 − row 2 = (0,0,−3).
- Pivots **−1, 3, −3**, no row exchange. det=9 (checked by cofactors).
- One positive pivot means exactly **one** eigenvalue of T is greater than 2. The other two are less than 2 (λ−2<0).

**Comparing the two thresholds.**
- Positive eigenvalues: 2, of which 1 is above 2, so exactly **1 lies between 0 and 2**.
- Overall: one negative, one in (0,2), one above 2.
- Boundaries: 0 is not an eigenvalue because det T=−15≠0. 2 is not an eigenvalue because det(T−2I)=9≠0. Both matrices have three nonzero pivots.
- My own cross-check, not a path method: the characteristic polynomial is λ³−4λ²−8λ+15 = (λ−5)(λ²+λ−3), with roots 5 and (−1±√13)/2 ≈ 1.30 and −2.30. This agrees.

**Why the rule applies.**
- T is real and symmetric.
- T−2I is symmetric as well, since I is symmetric.
- Both eliminations run without a row exchange and give three nonzero pivots.
- The eigenvalues of T−2I are λ−2.
- All conditions of the rule hold. The general 3×3 statement is only cited in the path.

**The matrix [[3,6,0],[6,14,4],[0,4,c]].**
- Pivot 3. Row 2 − 2·row 1 = (0,2,4), pivot 2. Row 3 − 2·row 2 = (0,0,c−8).
- Pivots are 3, 2, c−8, and det=6(c−8) (checked directly).
- Three nonzero pivots without a row exchange exist iff **c≠8**.
- For **c<8**: one negative pivot, so exactly one negative eigenvalue.
- For **c>8**: all pivots positive, so no negative eigenvalue.
- c=8 is excluded by the task's own condition.

**A nonsymmetric 2×2 matrix with pivots 2, 3 and two real negative eigenvalues.**
- Use the recipe from goal 3 with d₁=2, d₂=3, b=5, m=−2: rows (2,5) and (−4, 3−10) = (−4,−7).
- Row 2 + 2·row 1 = (0,3), so the pivots are 2 and 3.
- Trace −5, det −14+20=6, so λ²+5λ+6=0.
- Completing the square: (λ+5/2)²=1/4, so λ=−2 and −3. Both are real and negative (discriminant 25−24=1>0).
- The violated condition is **symmetry**: 5≠−4. No row exchange is needed and there are two nonzero pivots, but the pivots are positive while both eigenvalues are negative.

## 3. Gaps

I found no blocking gap. Everything I used was taught in this block, listed as prior knowledge, or school mathematics.

Minor points:

1. **Task 3, "Begründe, warum die Regel … gilt."** For 3×3 the path gives no proof of the rule, only its statement with conditions. A learner can only verify the conditions: symmetric (also for T−2I), no row exchange, three nonzero pivots. If the task means a real proof, the path does not support it (it only proves 2×2). If it means checking the hypotheses, it is fine. This is the ambiguity most worth checking against the rubric.
2. **Task 1, matrix D.** The step "the eigenspace of 7 is the entire plane orthogonal to (3,−1,3)" combines two sentences of goal 1 (dimension = multiplicity, whole eigenspace orthogonal to the others) with the dimension of a plane from prior knowledge. It is not stated as one explicit method, but a learner can bridge it.
3. **Task 2, derivation.** The intermediate step "QΛ has columns λᵢqᵢ" is not written in goal 2. It follows from prior knowledge (a diagonal matrix on the right scales columns), so a learner can bridge it.
4. **Task 3, c=8.** The rule for 3×3 covers only the case of three pivots, and the path gives no tool for the eigenvalue count at c=8. The task excludes it ("für welche dieser c"), so this is not a gap in the task, only a limit if a learner asks about c=8.
5. **Practice.** The linked MIT problems are links only. They contain a known error (a matrix in Problem 23 needs a row exchange) and use complex numbers. They do not substitute for any step of the path.

## Call 2 · part A, the answer of call 1 and part B

# Review of part B: building block 29 (symmetric matrices, QΛQᵀ and pivot signs)

## 1. Comparison with the official solution

I recomputed every number of the official solution. I found no mathematical error, and the solution fits the task text.

| Item | Mine | Official | Who is right |
|---|---|---|---|
| a, b, c | roots coincide iff a=c, b=0 | same | same |
| xᵀy | (λ₁−λ₂)xᵀy=0, so xᵀy=0 | same | same |
| k | 4 | 4 | same |
| third eigenvector of C | (−12,7,4) | (12,−7,−4) | same line, negatives of each other |
| two orthogonal eigenvectors for 7 | (1,0,−1), (1,6,1) | (1,3,0), (9,−3,−10) | both valid |
| eigenvalues of S | 30, 1 | 30, 1 | same |
| Q | (1/√29)[[2,5],[5,−2]] | same | same |
| P₁, P₂ | (1/29)[[4,10],[10,25]], (1/29)[[25,−10],[−10,4]] | same | same |
| S⁻¹ | [[377/435, −1/3],[−1/3, 1/6]] | [[13/15, −1/3],[−1/3, 1/6]] | same, since 754/870 = 13/15 |
| constructed matrix | [[−19,5],[5,5]] | same | same |
| pivots of T | 1, −3, 5 | same | same |
| pivots of T−2I | −1, 3, −3 | same | same |
| c condition | c≠8, one negative eigenvalue for c<8, none for c>8 | same | same |
| nonsymmetric matrix | [[2,5],[−4,−7]], eigenvalues −2, −3 | [[2,2],[−11,−8]], eigenvalues −3±√3 | both valid |

Other checks:
- det T = −15, and the roots 5 and (−1±√13)/2 confirm the counts.
- The official counterexample has pivots 2 and 3, trace −6, determinant 6 and discriminant 12.
- The rubric points sum to 15.
- The three ceilings of 11.75 are correct.

## 2. My grade

| Step | Points | Reason |
|---|---|---|
| sym-real | 0.5 / 0.5 | |
| sym-perp | 3.75 / 3.75 | Reality proof, orthogonality derivation from symmetry, and both cases for the 2×2 matrix with the free orthonormal choice for A=aI. |
| sym-k | 0.25 / 0.25 | |
| sym-third | 0.25 / 0.25 | |
| sym-repeat | 0.25 / 0.25 | Dimension and orthogonality argument given. |
| spec-factor | 0.25 / 0.25 | |
| spec-derive | 0.25 / 0.25 | |
| spec-pieces | 3.75 / 3.75 | Concrete P₁ and P₂ with coefficients 30 and 1, and both checks. |
| spec-inverse | 0.25 / 0.25 | |
| spec-build | 0.5 / 0.5 | |
| piv-count | 0.5 / 0.5 | |
| piv-shift | 0.25 / 0.25 | |
| piv-between | 3.5 / 3.5 | Comparison, rule conditions, boundaries and the count between 0 and 2. |
| piv-backward | 0.5 / 0.5 | |
| piv-counter | 0.25 / 0.25 | |

**Total: 15 / 15.** A learner who followed the path and worked as I did passes.

## 3. Fair grading

**(a) Other correct methods.**
- Cross product, nullspace or a checked candidate for the third eigenvector is explicitly allowed.
- Any orthogonal basis for D is allowed.
- Other signs and orderings of Q, any valid construction route for the 2×2 matrix, and any valid nonsymmetric matrix are allowed.
- Leading minors are accepted as pivots.
- Excluding the boundary values through det≠0 is not named. The step says "durch die nichtverschwindenden Pivots". It is equivalent, because det is the product of the pivots, and a literal grader might still hesitate.
- The step text for the nonsymmetric matrix does not award the asked "name the violated condition".

**(b) Small errors.**
- A single slip costs little. Each step is small or capped at 0.5, and follow-on values are carried through (own k into the third vector, own pivots into the count).
- Several independent slips each cost up to 0.5, so the total effect is bounded but not capped globally.

**(c) Indispensable performances.**
- No script can pass without one of them. All three ceilings are 11.75, which is below 12.
- Each of the three goals has such a performance.
- Skipping the multiple-eigenvalue choice, the inverse, the derivation and the construction costs only about 1.5 points in total, so that part of goals 1 and 2 is not protected.

## 4. Gaps again

My earlier gaps still hold. The one about proving the rule for 3×3 is mostly settled by the rubric. The rubric asks for the "Zulässigkeit der Vorzeichenregel", that is, checking the conditions.

Part B adds only optional items the path does not teach:
- leading principal minors;
- "symmetrische Kongruenzrechnung";
- the cross product;
- the grader-facing term "Trägheit".

None is required of the learner. The recipe for the nonsymmetric matrix is taught in goal 3.

## 5. Cards

The three cards are mathematically correct and consistent with the path.
- Card 1 gives the xᵀy proof as taught.
- Card 2 matches the QΛQᵀ and projector statement.
- Card 3 states the conditions and the shift to A−cI. The back does not repeat "symmetric", only the front does.
- They cover only the headline of each goal. The repeated eigenvalue, the construction and inverse via projectors, and the nonsymmetric failure are not covered.

## Findings
- **fix** · piv-counter · The task asks the learner to name the pivot-rule condition the matrix violates, but the step text awards points only for the construction, the pivots and the real negative eigenvalues. The official solution names symmetry, but no step carries it.
- **fix** · general · The three big steps (sym-perp 3.75, spec-pieces 3.75, piv-between 3.5) have no internal point split. Only the "completely missing" cases are capped (0.5 or 0.25). For sym-perp, a learner who proves everything but only mentions the double-root case falls from 3.75 to 0.5. Task item (b), "Zeige es", has no step of its own. Graders can disagree widely.
- **fix** · sym-perp · "Zeigt die Realität der Eigenwerte im allgemeinen Fall" can be read as the n×n proof, which the path only cites. It should say explicitly that the 2×2 proof (or the answer to the first item) suffices.
- **note** · Task 3, "Begründe, warum die Regel … gilt" · The wording suggests a proof, but only the 2×2 case is proved in the path. The rubric means checking the conditions (symmetry, no row exchange, three nonzero pivots). Say so in the task.
- **note** · piv-between · Boundary exclusion is phrased "durch die nichtverschwindenden Pivots". Equivalent det≠0 arguments should be named as accepted.
- **note** · sym-real · The general scoring rules (partial points, error rule, follow-on errors) are pasted into this step's text, and the actual criterion follows after them. This is confusing to read.
- **note** · general · The rubric accepts "führende Hauptminoren", "symmetrische Kongruenzrechnung" and "Kreuzprodukt", and its step texts use "Trägheit". None is taught or listed as prior knowledge. They are harmless only as optional alternatives and should be explained for graders.
- **note** · sym-repeat · The multiple-eigenvalue choice, the inverse, the derivation and the construction (goals 1 and 2) can all be dropped for about 1.5 points total without failing. Consider more weight on the construction or on the repeated eigenvalue.
- **note** · cards · Only one card per goal. There are no cards for the repeated eigenvalue or A=aI, the projector construction and inverse, or the nonsymmetric failure and boundary values.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item and found no divergence in content. The checks covered:

- **Formulas and numbers in Part A:**
  - Goals 1 and 2: the completed-square identity, the $7,14,52$ example, $B$ with its eigenspaces and eigenvectors, the gap formula, the $v,w$ basis reconstruction, the $P$ and $3P-2(I-P)$ example, and $50P_1-3P_2$.
  - Goal 3: the pivots of $A$ and $A-3I$, the row-swap example, the counterexample $d_1,d_2,b,m$, and the images and lecture ranges.
- **Closing task:** all three items ask the same things, with the same data and the same pass mark of 12 of 15.
- **Model solution:** the values $k=4$, $(12,-7,-4)$, $(1,3,0)$ and $(9,-3,-10)$, $S^{-1}$, the matrix with rows $(-19,5),(5,5)$, the pivots of $T$ and $T-2I$, the pivots $3,2,c-8$ and the counterexample matrix agree.
- **Scoring:** the 15 steps carry the same points in both editions and sum to 15. The partial-credit caps agree (0.5, 0.5 and 0.25), as do the three indispensable performances with their ceiling of 11.75, and the three cards.

The only difference I noticed is the English edition's added clause "so no eigenvalue misses eigenvectors" in Goal 1. It restates what the preceding sentence already says and changes nothing for the learner or the grader.

English edition: equivalent
