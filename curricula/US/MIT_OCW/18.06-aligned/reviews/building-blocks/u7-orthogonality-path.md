# Reading of the path · Orthogonale Vektoren und Unterräume

| | |
|---|---|
| Block | Orthogonale Vektoren und Unterräume (`073299b6-59a3-596e-83b0-338a771d4480`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:d3841fdb8baafb1f3de2313046be06722e8564ec3ece9729a875581d98d951bc` |
| priorKnowledgeSha256 | `sha256:d90b573ea90f41b48854ca9284d2f7f6c67dcee8b83379e8d667511cfb7515de` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 17, "Orthogonale Vektoren und Unterräume"

## 1. The path

**Big question:** "What does perpendicular mean for whole spaces?" The four goals answer it in order: vectors, then subspaces, then the matrix pairs, then the complement.

**Goal 1, check two vectors for orthogonality.**
- **Teaches:** `x^T y = 0` is the test. `‖x‖² = x^T x`. The identity `‖x+y‖² = ‖x‖² + 2x^T y + ‖y‖²` makes Pythagoras equivalent to `x^T y = 0`. The zero vector is orthogonal to everything, and any `x ≠ 0` has `x^T x > 0`. Dividing by the length gives a unit vector.
- **What carries it:** a general derivation (the componentwise expansion), then a numerical confirmation with (4,−2,1) and (2,5,2). A non-orthogonal case (z) shows that the deficit is exactly `2x^T z`. A parameter case (h = 3) is also worked.
- **Afterwards the learner can:** solve for a parameter from `x^T y = 0`, verify Pythagoras, read the excess `‖x+z‖² − ‖x‖² − ‖z‖²` off one dot product, and form a unit vector.
- **Example to general:** explicit. The identity is proved for any n, and the examples only check it.
- **Weak spot:** the equivalence "dot product 0 ⇔ 90° in Rⁿ" rests on the converse of Pythagoras. No task item needs it.

**Goal 2, check two subspaces for orthogonality.**
- **Teaches:** definition ("every vector against every vector"). Bases or generators suffice, via the double sum `Σ c_i d_j s_i^T t_j`. Orthogonal subspaces meet only in 0, and the dimensions add to at most n. Two planes in R³ are never orthogonal. Meeting only in 0 is not sufficient.
- **What carries it:** the worked plane S and line T in R³, the counterexample W, and the R⁴ parameter case `e₄ + h e₂` (only one of four products depends on h).
- **Afterwards the learner can:** run the basis test, refute with one nonzero product, use the dimension bound, and find a parameter.
- **Example to general:** explicit, and both directions (sufficiency of generators, necessity of every pair) are stated.
- **Order:** it helps. Goal 1's dot product comes first, and the prior "dimension" goal supplies "more than n vectors are dependent". The h example is almost the template for closing task item 2.

**Goal 3, the orthogonal pairs of the four subspaces.**
- **Teaches:** entry i of `Ax` is row i · x. So `Ax = 0` means x is orthogonal to every row and to every row combination, hence `N(A) ⊥ C(Aᵀ)` in Rⁿ. The same argument for `Aᵀ` gives `N(Aᵀ) ⊥ C(A)` in Rᵐ. Three applications follow: a vector can be a row only if it is orthogonal to N(A); a new row orthogonal to N(A) leaves the null space unchanged, and otherwise it shrinks; `yᵀb ≠ 0` for some y in N(Aᵀ) proves `Ax = b` unsolvable.
- **What carries it:** a general argument, then the 4×3 matrix whose null space and left null space are checked in full. The unsolvability test and a new-row test (rows (1,1,0,1), (0,0,1,1)) are worked.
- **Afterwards the learner can:** do every part of closing task item 3.
- **Example to general:** explicit. The proof comes first and the examples apply it.
- **Order:** it helps, because the pairs come directly from goal 2 and the prior four-subspaces goal.

**Goal 4, the orthogonal complement.**
- **Teaches:** `V^⊥` is all vectors orthogonal to V. The recipe is to put a basis of V into the rows of B, so that `V^⊥ = N(B)` and `dim V + dim V^⊥ = n`. It also gives `N(A) = C(Aᵀ)^⊥`, `N(Aᵀ) = C(A)^⊥`, `(V^⊥)^⊥ = V`, the unique splitting `x = v + w`, and the fact that a vector lies in `C(Aᵀ)` iff it is orthogonal to a basis of N(A).
- **What carries it:** the 2×4 example B with free variables x₃, x₄, and a probe by dot products. The contrast "a line inside V^⊥ is only part of it" and the R² decomposition (5,0) = 1·(1,2) − 2·(−2,1) are also worked.
- **Afterwards the learner can:** compute V^⊥, state the dimension sum, and use the decomposition and the double complement.
- **Example to general:** explicit for the recipe and the dimension sum. The double-complement argument is only two sentences, but it is complete.
- **Weak spots:**
  - "ist nur dann ganz V^⊥, wenn er Dimension n − dim V hat" gives only the necessary direction. Task item 4 needs the converse. It follows from the prior dimension goal (d independent vectors in a d-dimensional space form a basis), but the goal text does not say so.
  - The row-space criterion is stated in one sentence with no worked instance. The new-row test in goal 3 is the closest preparation for it.

## 2. My solution

**Item 1.**
- Orthogonality: `u·v = 2k + 3 − 8 + 6 = 2k + 1 = 0`, so **k = −1/2** and `v = (−1, 1, 4, 3)`.
- Pythagoras: `‖u‖² = 1+9+4+4 = 18` and `‖v‖² = 1+1+16+9 = 27`. Also `u+v = (0,4,2,5)` has `‖u+v‖² = 0+16+4+25 = 45 = 18+27`. ✓
- Excess term: `u·w = 2 + 0 − 2 − 2 = −2`, so `‖u+w‖² − ‖u‖² − ‖w‖² = 2u·w = −4`.
  - Check: `u+w = (3,3,−1,1)` has `‖·‖² = 20`, `‖w‖² = 6`, and `20 − 18 − 6 = −4`. ✓
  - Why it suffices: the identity `‖u+w‖² = ‖u‖² + 2u·w + ‖w‖²` holds for all vectors, so only the mixed term is left.
- Unit vector: `u/‖u‖ = (1/√18)(1,3,−2,2) = (1/(3√2))(1,3,−2,2)`.
- The vector orthogonal to all of R⁴ is **0**. Every product with 0 is 0. If x were orthogonal to every vector, it would be orthogonal to itself. Then `x^T x = x₁²+…+x₄² = 0` forces every component to be 0.

**Item 2.**
- Products: `s₁·t₁ = −1+1+0+0 = 0`, `s₂·t₁ = 0+1−1+0 = 0`, `s₁·t₂ = c−1+0+2 = c+1`, `s₂·t₂ = 0−1+0+1 = 0`. So **c = −1**.
- Why four products suffice: for `s = a s₁ + b s₂` and `t = d t₁ + e t₂`, `s^T t = Σ a d s₁^T t₁ + …`, a sum of the four products weighted by coefficients, so all vanish.
- `3t₁ − 2t₂` lies in T, since T is a subspace and this is a combination of its basis. T is orthogonal to S, so every vector of T is orthogonal to every vector of S. No new dot product is needed.
  - Check, not required: `3t₁ − 2t₂ = (−1,5,3,−2)`, and with s₁: −1+5+0−4 = 0 ✓, with s₂: 0+5−3−2 = 0 ✓.
- Dimension 3 is impossible: orthogonal subspaces satisfy `dim S + dim U ≤ 4`, but `2 + 3 = 5 > 4`.
- A vector in S ∩ W: take `a s₁ + b s₂` with last component `2a + b = 0`. Choose a = 1, b = −2, giving `s₁ − 2s₂ = (1,−1,2,0)`. It lies in W and is nonzero. Its self-product is `1+1+4 = 6 ≠ 0`. So S and W are not orthogonal, because a common vector would have to be orthogonal to itself.
- Two lines in R²: span(1,0) and span(1,1).
  - Common vectors: `a(1,0) = b(1,1)` forces b = 0 from the second component, hence a = 0, so only 0 is common.
  - Non-orthogonal: `(1,0)·(1,1) = 1 ≠ 0`.

**Item 3.**
- Check of the given basis: `Bx₁`: 1+0−1+0 = 0, 1−2+1 = 0, 2+2−4 = 0 ✓. `Bx₂`: −2+0+0+2 = 0, −2−1+0+3 = 0, −4+1+0+3 = 0 ✓.
- Why `x₁ ⊥ C(Bᵀ)`: `Bx₁ = 0` says rᵢ·x₁ = 0 for each row. For any row combination, `(Σcᵢrᵢ)^T x₁ = Σ cᵢ·0 = 0`.
  - Instance: `2r₁ − r₃ = (2,0,−2,4) − (2,−1,−4,3) = (0,1,2,1)`. Then `x₁·(0,1,2,1) = 0 − 2 + 2 + 0 = 0` ✓.
- Fourth row:
  - `p = (2,1,0,5)`: `p·x₁ = 2−2+0+0 = 0` and `p·x₂ = −4−1+0+5 = 0`. So p is orthogonal to the basis, hence to all of N(B). The null space is unchanged.
  - `q = (1,1,1,1)`: `q·x₁ = 0`, but `q·x₂ = −2−1+0+1 = −2 ≠ 0`. Then x₂ would no longer solve the extended system, so the null space shrinks.
  - **Answer: p.**
- Left null space: `Bᵀy = 0` means y·(column j of B) = 0. Check: 3−1−2 = 0, 0−1+1 = 0, −3−1+4 = 0, 6−3−3 = 0 ✓. Every vector of C(B) is a combination of the columns, so `y ⊥ C(B)`.
- Unsolvability: `y·(0,2,1) = 0 − 2 − 1 = −3 ≠ 0`. If `Bx = (0,2,1)` had a solution, the right side would be in C(B) and the product would be 0. So there is no solution.
- Pairs:
  - `N(B) ⊥ C(Bᵀ)` in **R⁴**, since B is 3×4 and these vectors have n = 4 components.
  - `N(Bᵀ) ⊥ C(B)` in **R³**, with m = 3 components.
- General M (m×n): entry i of `Mx` is (row i)·x.
  - If `x ∈ N(M)`, then x is orthogonal to every row, so `(Σcᵢrᵢ)^T x = 0`. Hence `N(M) ⊥ C(Mᵀ)`.
  - Apply the same argument to `Mᵀ`, whose rows are the columns of M: if `Mᵀy = 0`, then y is orthogonal to every column and to every combination of them. Hence `N(Mᵀ) ⊥ C(M)`.

**Item 4.**
- Setup: `B = [2 3 −1 4]` has rank 1, and `V^⊥ = N(B) = {x : 2x₁+3x₂−x₃+4x₄ = 0}`.
- Basis of `V^⊥` (special solutions with pivot in column 1, x₂, x₃, x₄ free): `(−3/2,1,0,0)`, `(1/2,0,1,0)`, `(−2,0,0,1)`. Scaled to integers: `(−3,2,0,0)`, `(1,0,2,0)`, `(−2,0,0,1)`.
  - Check: −6+6 = 0, 2−2 = 0, −4+4 = 0 ✓.
- Dimension: `dim V = 1 = r` and `dim V^⊥ = n − r = 3`, so `1 + 3 = 4`.
- An orthogonal plane different from `V^⊥`: span{(−3,2,0,0), (1,0,2,0)}. Both generators are orthogonal to v, so by the basis test the plane is orthogonal to V. It has dimension 2 ≠ 3, so it is a proper part of `V^⊥`.
- A 3-dimensional U orthogonal to V: every vector of U is orthogonal to V, so `U ⊆ V^⊥`. Three independent vectors in the 3-dimensional `V^⊥` form a basis of it, so `U = V^⊥`.
- `(V^⊥)^⊥ = V`: V ⊆ (V^⊥)^⊥, because each vector of V is orthogonal to every vector of V^⊥. Also `dim (V^⊥)^⊥ = 4 − 3 = 1 = dim V`. A subspace contained in another of equal dimension equals it.
- Decomposition: v (1 vector) plus a basis of V^⊥ (3 vectors) give 4 independent vectors in R⁴, hence a basis, so every x is a combination `x = v + w`. Uniqueness: if `v + w = v' + w'`, then `v − v' = w' − w` lies in `V ∩ V^⊥ = {0}`.
- Membership of `z = (c,3,4,7)` in `C(Bᵀ)`: `C(Bᵀ) = N(B)^⊥`, and z is in it iff z ⟂ x₁ and z ⟂ x₂ (the basis test of goal 2).
  - `z·x₁ = c − 6 + 4 + 0 = c − 2 = 0` gives c = 2.
  - `z·x₂ = −2c − 3 + 0 + 7 = 4 − 2c = 0` gives c = 2.
  - Both agree, so **c = 2**.
  - Why two tests: x₁ and x₂ are a basis of the 2-dimensional N(B). Orthogonality to both means orthogonality to all of N(B), i.e. membership in `N(B)^⊥ = C(Bᵀ)`.
  - Check outside the method: `z = −r₁ + 3r₂` (col 2: 3; col 1: −1+3 = 2; col 3: 1+3 = 4; col 4: −2+9 = 7) ✓.

**Where I would naturally use a different method:**
- Item 3, rows p and q: I would eliminate. The path teaches the orthogonality test instead, which is equivalent.
- Item 4, c: I would solve for the row coefficients, as in the check above. The path teaches the orthogonality test instead, which is equivalent.
- Item 2, the intersection vector: I would solve a small system. The path covers this with linear combinations plus one equation.
- Item 4, the basis: I would solve for x₃ (coefficient −1) to avoid fractions. This gives (1,0,2,0), (0,1,3,0), (0,0,4,1). It is a reordering of the special-solution method and does not need new knowledge.

## 3. Gaps

I found no blocking gaps. Every item is solvable with goals 1–4, the listed prior knowledge and school arithmetic. Minor points:

1. **Task item 4 (a 3-dimensional orthogonal subspace equals `V^⊥`); minor.** Goal 4's wording "nur dann ganz V^⊥, wenn er Dimension n − dim V hat" gives only the necessary direction. The sufficient direction needs "d independent vectors in a d-dimensional space form a basis". That is in the listed goal "Die Dimension eines Raums bestimmen", but the path never connects the two. The same step is needed for `(V^⊥)^⊥ = V`.
2. **Task item 4 (basis of V^⊥ for a single-row B); minor.** The pivot is 2, so the special solutions have fractions. The examples have pivot 1 and integer solutions. The learner must handle fractions or rescale, and scaling a basis vector is not stated explicitly. Both are bridgeable with school arithmetic and the basis goals.
3. **Task item 4, last part (row-space test); minor.** The criterion "in `C(Aᵀ)` iff orthogonal to a basis of N(A)" appears as one sentence in goal 4 and has no worked example. The goal-3 new-row test is close, but the double-complement identity `C(Bᵀ) = N(B)^⊥` has to be applied by the learner.
4. **Task items 2 and 3, wording; minor.** The task says "Kern" and "linker Kern", and the course terms are "Nullraum" and "linker Nullraum". The prior-knowledge texts mention "Kern" as a German synonym, so this is a vocabulary issue only.
5. **Task item 2 (a vector in S ∩ W); minor.** The goal-2 example finds a common vector by inspection (s₁). Here the learner must set up `a s₁ + b s₂` and solve `2a + b = 0`. The linear-combination goal's "missing coefficient" paragraph covers this.

## Call 2 · part A, the answer of call 1 and part B

# Review of part B for block 17, "Orthogonale Vektoren und Unterräume"

## 1. Comparison with the official solution

I recomputed every number in part B.

| Item | Official | My first solution | Verdict |
|---|---|---|---|
| 1 | k = −1/2, ‖u‖²=18, ‖v‖²=27, ‖u+v‖²=45; 2uᵀw = −4; unit vector (1/(3√2))(1,3,−2,2); only 0 is orthogonal to everything | identical | both right |
| 2 | products 0, 0, 0, c+1, so c = −1; (1,−1,2,0) = s₁−2s₂ with ‖·‖²=6; lines through (1,0) and (1,1) | identical | both right |
| 3 | x₁, x₂ and y check out; 2r₁−r₃ = (0,1,2,1); p allowed, q not (qᵀx₂ = −2); yᵀ(0,2,1) = −3; pairs in R⁴ and R³ | identical | both right |
| 4 | basis (−3/2,1,0,0), (1/2,0,1,0), (−2,0,0,1); c = 2 from both checks | I used the integer-scaled basis (−3,2,0,0), (1,0,2,0), (−2,0,0,1); same c | both right |

- **Rubric arithmetic:** the step points sum to 20.0.
  - The four indispensable performances carry 3.25, 3.5, 5.25 and 4.5 points, which is 16.5.
  - The four ceilings (16.75, 16.75, 15.5, 16.75) are all computed correctly.
- **No mathematical errors:** neither the model solution nor the scoring steps contain one.
- **Task fit:** every question in the task has a step, with two exceptions.
  - The sum dim V + dim V⊥ = 4 has no point of its own (see findings).
  - The wording "eine Ebene, die von V⊥ verschieden ist" is vacuous, because a plane has dimension 2 and V⊥ has dimension 3.
- **Rule text:** `perp-pairs` refers to "dem vorigen Kriterium". The criterion directly before it is `perp-solvable`, not `perp-row` or `perp-left`.

## 2. My grade

| Step | Points | Reason |
|---|---|---|
| `orth-backward` | 0.75 | k = −½ from 2k+1 = 0 |
| `orth-pythagoras` | 0.75 | 18, 27, 45 |
| `orth-difference` | 0.75 | identity plus 2uᵀw = −4 |
| `orth-unit` | 0.5 | |
| `orth-zero` | 0.5 | |
| `sub-backward` | 3.5 | four products, c = −1, bilinearity transfer |
| `sub-line` | 0.25 | |
| `sub-dimension` | 0.25 | I cited the dimension bound for orthogonal subspaces, which is the third accepted alternative |
| `sub-meet` | 0.25 | |
| `sub-lines` | 0.25 | |
| `perp-row` | 1.5 | |
| `perp-new-row` | 0.25 | |
| `perp-left` | 1.5 | |
| `perp-solvable` | 0.25 | |
| `perp-pairs` | 2.25 | row-wise argument, with Mᵀ whose rows are the columns of M |
| `comp-basis` | 4.5 | special solutions with x₂, x₃, x₄ free, n−r = 3, orthogonality checks |
| `comp-largest` | 0.5 | |
| `comp-double` | 0.25 | |
| `comp-split` | 0.5 | |
| `comp-rowspace` | 0.75 | |

- **Total:** 20/20. It is 19.75 if `sub-dimension` is read strictly. A learner who followed the path and worked this way passes.
- **Risk:** the 4.5 for `comp-basis` depends on the clause that a visible parametrisation may already contain the basis proof. Read at its strictest ("bloße Liste", 1.25 points), the same script drops to 16.75 and fails.

## 3. Fair grading

**(a) Other correct methods.** Most are credited:
- the special-solution basis, a reordered pivot choice, and "jede unabhängige Mischung";
- the row-wise proof for M and Mᵀ, which is covered by "einheitliche Begründung mit vertauschter Rolle";
- the complement-dimension route for `sub-dimension`.

Four routes are at risk:
- **Extra verification:** `sub-line` says a new dot product "erhält den Punkt nicht". `orth-difference` excludes values found by addition. A correct reason followed by an extra check is not addressed, and my own first answer has both.
- **Unsolvability by equation combination:** coefficients 3·Z1 − Z2 − Z3 give 0 = −3. This is the same fact as yᵀb ≠ 0, and the linked practice problems teach it. `perp-solvable` credits only the orthogonality wording.
- **Dimension bound:** `sub-dimension` rejects the "bloße Ungleichung 2+3>4". It also accepts "Dimensionen ergeben höchstens 4, während 2+3=5". A grader cannot tell these apart.
- **Basis proof:** a correct list with special-solution workings but no explicit completeness sentence may fall under the 1.25-point cap (see (c)).

**(b) Small errors.**
- The rule "≤ 0.5, genau einmal, ohne Folgefehler" works well.
- Own values flow through k, the chosen plane, and the basis. The checks in item 4 use the given x₁ and x₂, so follow-on chains are short.
- The rubric does not say what to do if a learner's two checks for c disagree after a slip.

**(c) Indispensable performances.**
- No script can pass while leaving out one of the four performances entirely. The ceilings 16.75, 16.75, 15.5 and 16.75 all lie below 17, and every goal has such a performance.
- A cliff exists: the 3.25 points for the completeness justification in `comp-basis` alone force a fail.
- The four performances together are worth only 16.5, so at least 0.5 must come from elsewhere.
- Several strands are not indispensable, and a script can skip them and still pass:
  - the applications of orthogonality in goal 3 (new row, unsolvability);
  - the complement uses in goal 4 (row-space test, double complement, splitting);
  - goal 2's dimension and intersection strand, which carries the "Boden und Wand" misconception.
- Skipping the backward-application strand costs only 1.25 points (`perp-new-row` 0.25, `perp-solvable` 0.25, `comp-rowspace` 0.75).

## 4. Gaps again

Part B changes my first gap list:
- **Fractions (old gap 2):** resolved. The rubric accepts integer-scaled bases, and the prior goal on special solutions solves a row with pivot −3.
- **Vector in S∩W (old gap 5):** resolved. The official solution does what the "missing coefficient" prior paragraph covers.
- **Basis of dimension 3 equals V⊥ (old gap 1):** confirmed, and worth 0.5 points. The needed converse is the prior fact that d independent vectors in a d-dimensional space form a basis.
- **Row-space test (old gap 3):** confirmed. The rubric uses C(Bᵀ) = N(B)⊥ and the basis test, which are stated in one sentence each.
- **Terminology (old gap 4):** confirmed. "Kern" appears in the task and in the prior-knowledge glossary only as a synonym for Nullraum.
- **New material in part B:**
  - The matrix identity (Mᵀu)ᵀx = uᵀMx uses only taught pieces: the transpose rule, C(Mᵀ) = {Mᵀu}, and associativity.
  - The "Koordinatenvektoren" alternative is school-level.
  - Nothing untaught is used.

## 5. Cards

All three cards are correct and match the path.
- **Card 1:** correct.
- **Card 2:** correct, but it stops at "orthogonal zu jeder Zeile" and does not name the step to the whole row space.
- **Card 3:** the complement and the dimension sum r + (n−r) = n match goal 4.
- **Coverage:** goal 2 has no card. That covers the basis test, "Schnitt {0} reicht nicht", and two planes in R³ never being orthogonal. There is also no card for the unsolvability test.

## Findings

- **fix** · `comp-basis` · A correct list of three special-solution vectors with visible work can be read as a "bloße Liste" and capped at 1.25 of 4.5. That makes the 3.25-point completeness justification a cliff: losing it alone gives at most 16.75, a fail. The task only asks to "begründe dim V + dim V⊥ = 4", not to prove that the list is a basis. The rubric should say explicitly that the free-variable parametrisation or citing the taught special-solution theorem earns the 3.25.
- **fix** · `comp-basis` · The asked result dim V + dim V⊥ = 4 (with dim V = 1) has no point of its own. The step only mentions "Dimension drei".
- **fix** · `sub-dimension` · The text rejects the "bloße Ungleichung 2+3>4" but accepts "Dimensionen orthogonaler Unterräume ergeben höchstens 4, während 2+3=5". A grader cannot tell these apart. The rule should say whether quoting the goal-2 bound counts.
- **fix** · `perp-solvable` · The equivalent route "3·Z1 − Z2 − Z3 ergibt 0 = −3" is taught in the linked practice problems but is not credited, because the step demands the orthogonality wording.
- **fix** · `perp-pairs` · The rule for a partial derivation refers to "dem vorigen Kriterium". The directly preceding step is `perp-solvable`, not `perp-row` or `perp-left`. The cap "höchstens 0,25 bei gemeinsamer Übertragung" is hard to apply.
- **fix** · general · A correct reason plus an extra verification (an extra dot product in `sub-line`, an extra addition of vectors in `orth-difference`) is not covered. A literal reading of "erhält den Punkt nicht" could cost points.
- **note** · `perp-row`, `perp-left`, `perp-pairs` · One general argument is paid three times (1.25 + 1.25 + 2.0, up to 4.5 points), and the pairs step describes only the matrix-identity route, not the row-wise route the path teaches.
- **note** · general · The backward and application strands, the dimension and intersection strand of goal 2 (including the "Boden und Wand" misconception), and the complement uses are worth at most 3.5 points together and are not indispensable. A learner can pass without ever applying orthogonality backward, although the task introduction promises it.
- **note** · `comp-largest` · "Eine Ebene, die von V⊥ verschieden ist" is vacuous, since any plane differs from the 3-dimensional V⊥.
- **note** · `orth-backward` · The general grading rule for all steps is embedded in this first step's text. The step also asks to "show the division by 2", which is a trivial demand.
- **note** · "Das orthogonale Komplement eines Unterraums bestimmen" · The text gives only the necessary direction ("nur dann ganz V⊥, wenn Dimension n − dim V"). Item 4 needs the converse, which the prior dimension goal supplies. The row-space criterion appears in one sentence with no worked example, yet it carries 0.75 points.
- **note** · task item 3 · The task says "Kern" and "linker Kern", while the course says Nullraum and linker Nullraum. The synonym is only mentioned in the prior-knowledge glossary.
- **note** · cards · The cards are correct. There is no card for goal 2 (basis test, "Schnitt {0} reicht nicht", two planes in R³) or for the unsolvability test. Card 2 does not mention the step from single rows to the whole row space.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item and found no difference in content:

- **Numbers, vectors and matrices:** every example, comic panel, goal image, closing-task item and model-solution step uses the same values and arrives at the same results. This includes h = 3 with squared lengths 6, 45 and 51, the 4×3 matrix A, B and its null space basis, and k = −1/2, c = −1 and c = 2.
- **Statements and conditions:** the goal texts and the closing task make the same claims, conditions and restrictions. This covers the following:
  - the zero-vector and Pythagoras statements;
  - the basis-pair test;
  - the dimension bound and "two planes in R³ are never orthogonal";
  - the new-row criterion, the complement recipe V^⊥ = N(B), the dimension sum and the double complement;
  - the R² decomposition a = 1, b = −2.
- **Scoring:** 20 points and a pass mark of 17 in both. The 20 step weights are identical and sum to 20. The sub-point splits (for example `sub-backward` 0.25/2/0.5/0.75, `perp-row` 0.25/1.25, `comp-basis` 0.5/0.75/3.25 with the 1.25 cap) match, as do the caps, the "does not earn the point" conditions and the follow-through rules.
- **Performances and cards:** the four indispensable performances have the same steps, partial points and ceilings. The three cards say the same.

English edition: equivalent
