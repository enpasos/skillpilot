# Reading of the path · Singulärwertzerlegung

| | |
|---|---|
| Block | Singulärwertzerlegung (`ca65d95e-b374-50e5-bcc4-ee6de16097c2`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:41883964e7c2182b28b9d3a7d50154f7ddfbc18ecf1c62c67f35e73fd087fd18` |
| priorKnowledgeSha256 | `sha256:d612a9fd11fb08430fbcb133c1e930caba48d56463d46751a602148f6ac0be46` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | divergent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of the building block "Singulärwertzerlegung"

## 1. The path

**Big question.** The block asks how to find, for every matrix (rectangular ones included), orthogonal directions that "fit together". The two goals answer this in order: first the matching pairs v_i → σ_i·u_i, then the completion to the four subspaces.

### Goal 1: singular values and singular vectors

**What it teaches.** Starting from the symmetric, positive semidefinite A^T A, the goal develops σ_i = √λ_i, v_i as eigenvectors, and u_i = Av_i/σ_i. This gives A = UΣV^T for a square invertible A, together with:
- |det A| = σ₁⋯σₙ;
- the maximum and minimum stretch, attained at ±v₁ and ±v_n;
- the ellipse image of the unit circle, with semi-axes σ_i·u_i.

It also covers:
- starting from AA^T;
- a symmetric matrix with a negative eigenvalue, where σ = |λ|, v = q and u = −q;
- building a matrix from given v_i, u_i and stretches.

**Carrying example.** The goal works through A = [[1,−4],[−8,−4]] completely: A^T A, trace and determinant, completing the square, λ = 81 and 16, eigenvectors by elimination, u_i = Av_i/σ_i, the product, and checks via det and the sum of squares. I rechecked every number in this example and in the other worked examples of the goal (A^TA, λ = 81 and 16, v and u, the nine/four summands, the inverse example, the C = [[3,2],[6,−2],[−6,−1]] example). All are correct.

**After the goal the learner can:**
- run the full 2×2 procedure;
- justify |det A| = σ₁σ₂ (orthogonal factors have det ±1, plus the product rule from prior knowledge);
- read off extremal inputs, extremal lengths and the ellipse axes;
- take an SVD of a symmetric matrix from its eigenpairs, including the sign flip;
- build a 2×2 matrix from the action on an orthonormal basis (σ₁u₁v₁^T + σ₂u₂v₂^T, with the two sign choices for u₂).

**Is the step from example to method explicit?** Yes. The general derivation is written before the example (A^TA, ordering, u_i = Av_i/σ_i, why the u_i are orthonormal). The example then instantiates it. The warning that a separately computed u_i can have the wrong sign is placed exactly where it is needed.

**Order.** This goal is heavy (stretching, ellipse, inverse, reverse construction), but each part is short and tied to the same example.

### Goal 2: full SVD with the four subspaces

**What it teaches.**
- Completing v_{r+1..n} (an orthonormal basis of N(A)) and u_{r+1..m} (an orthonormal basis of N(A^T)).
- Full versus reduced form, and the sum of σ_i u_i v_i^T.
- The rank-one shortcut: for A = xy^T, σ₁ = ‖x‖‖y‖, u₁ = x/‖x‖, v₁ = y/‖y‖.
- The transpose: A^T = VΣ^T U^T.
- Building a matrix from prescribed data.
- The fact that the completion columns drop out of the product.

**Carrying example.** The 2×3 rank-one matrix [[2,3,6],[−8,−12,−24]] is worked in full:
- σ = 7√17;
- u₂ ⊥ u₁;
- the null-space plane with Gram–Schmidt on a, b;
- the check A v₂ = 0.

A second example builds a 3×2 matrix with a prescribed left null vector n = (2,1,2)/3 and σ = 9, 3. Its u₁, u₂ are given ready-made.

**After the goal the learner can:**
- complete the SVD for a rank-one matrix without A^T A;
- name an orthonormal basis and the dimension of each of the four subspaces;
- write the reduced form and the rank-one summands;
- transpose the SVD;
- construct a rectangular matrix with prescribed left kernel.

**Is the step from example to method explicit?** Yes. The general recipe (any orthonormal basis of the null spaces, Gram–Schmidt, Σ with zero rows and columns) precedes the example. The reverse construction is stated in general form ("addierst die Summanden") and then shown.

**Order.** Goal 1 before Goal 2 helps: Goal 2 explicitly reuses v₁..v_r and u₁..u_r and the 2×2 example. The closing task follows the same order, with item 1 on Goal 1 and item 2 on Goal 2.

## 2. My solution of the closing task

### Item 1

**SVD of A = [[2,−9],[−6,−6]].**

- A^T A: the columns are (2,−6) and (−9,−6), so A^T A = [[40,18],[18,117]], with trace 157 and determinant 4680 − 324 = 4356.
- Completing the square: (λ − 157/2)² = (24649 − 17424)/4 = 7225/4, so λ − 157/2 = ±85/2 and λ = 121 or 36. Hence σ₁ = 11 and σ₂ = 6.
- v₁: A^T A − 121I = [[−81,18],[18,−4]] gives 18y = 81x, so v₁ = (2,9)/√85. Check on the second row: 36 − 36 = 0. Then v₂ = (9,−2)/√85, perpendicular to v₁.
- u₁: A(2,9) = (4−81, −12−54) = (−77,−66) = 11·(−7,−6), so u₁ = (−7,−6)/√85.
- u₂: A(9,−2) = (18+18, −54+12) = (36,−42) = 6·(6,−7), so u₂ = (6,−7)/√85.
- Check: u₁·u₂ = −42 + 42 = 0.

A = UΣV^T with U = (1/√85)[[−7,6],[−6,−7]], Σ = diag(11,6) and V^T = (1/√85)[[2,9],[9,−2]].

**Check on one column.** UΣ = (1/√85)[[−77,36],[−66,−42]]. The first column of UΣV^T is (1/85)·[−77·2 + 36·9, −66·2 − 42·9] = (1/85)·(170, −510) = (2,−6) ✓. The second column gives (1/85)·(−693−72, −594+84) = (−9,−6) ✓.

**Why |det A| = σ₁σ₂.**
- det A = det U · det Σ · det V^T, by the product rule.
- Orthogonal matrices have det ±1, and det Σ = 11·6.
- So |det A| = 66. Directly, det A = −12 − 54 = −66 ✓.
- Second check: 4 + 81 + 36 + 36 = 157 = 121 + 36 ✓.

**Extreme stretches.**
- The longest Ax occurs for x = ±v₁ = ±(2,9)/√85, with length 11.
- The shortest occurs for x = ±v₂ = ±(9,−2)/√85, with length 6.

**Image curve.**
- The image is an ellipse, with semi-axes 11·u₁ and 6·u₂.
- Its long axis lies along (7,6), with half-length 11.
- Its short axis lies along (6,−7), with half-length 6.
- In coordinates y₁, y₂ along u₁, u₂: y₁²/121 + y₂²/36 = 1.

**Symmetric S = [[−5,10],[10,16]].**
- Trace 11, det −80 − 100 = −180, so λ² − 11λ − 180 = 0.
- Completing the square: (λ − 11/2)² = (121 + 720)/4 = 841/4 = (29/2)². So λ = 20 or −9 (sum 11 ✓, product −180 ✓).
- λ = 20: S − 20I = [[−25,10],[10,−4]], giving q₁ = (2,5)/√29.
- λ = −9: S + 9I = [[4,10],[10,25]], giving q₂ = (5,−2)/√29. q₁·q₂ = 0 ✓.
- Singular values: 20 and 9 (|−9|).
- For σ₁ = 20: v₁ = u₁ = q₁.
- For σ₂ = 9: v₂ = q₂ and u₂ = −q₂ = (−5,2)/√29, because S q₂ = −9 q₂ = 9·(−q₂).

S = UΣV^T with U = (1/√29)[[2,−5],[5,2]], Σ = diag(20,9) and V = (1/√29)[[2,5],[5,−2]].

Check: UΣ = (1/√29)[[40,−45],[100,18]]. Multiplying by V^T gives (1/29)·[[80−225, 200+90],[200+90, 500−36]] = [[−5,10],[10,16]] ✓.

**Matrix G with σ = 5, 2.**
- Choose v₁ = e₂ and u₁ = (5,12)/13 (norm 13), so Ge₂ = 5u₁ = (25,60)/13 points in direction (5,12).
- Choose v₂ = e₁ and u₂ = (−12,5)/13, so Ge₁ = 2u₂ = (−24,10)/13.
- G = 5u₁e₂^T + 2u₂e₁^T = (1/13)[[−24,25],[10,60]]. Taking u₂ = (12,−5)/13 gives the other possible matrix.

Check: the columns are c₁ = (−24,10)/13 and c₂ = (25,60)/13.
- c₁·c₁ = 676/169 = 4.
- c₂·c₂ = 4225/169 = 25.
- c₁·c₂ = (−600 + 600)/169 = 0.

So G^T G = diag(4,25), the singular values are 5 and 2, and the maximum stretch 5 occurs at (0,1). Also |det G| = 1690/169 = 10 ✓.

### Item 2: R = [[6,10,15],[−30,−50,−75]]

**Rank-one shortcut.**
- Row 2 = −5·row 1, so R = (1,−5)^T (6,10,15).
- ‖(1,−5)‖ = √26 and ‖(6,10,15)‖ = √361 = 19.
- σ₁ = 19√26, u₁ = (1,−5)/√26 and v₁ = (6,10,15)/19.

**Left null space.** N(R^T) is a line, perpendicular to u₁: u₂ = (5,1)/√26. Check: R^T y = 0 ⇔ y₁ = 5y₂.

**Null space.** The plane is 6x + 10y + 15z = 0.
- Basis solutions, scaled: a = (−5,3,0) and b = (−5,0,2). Checks: −30 + 30 = 0 and −30 + 30 = 0.
- Gram–Schmidt: a·a = 34 and a·b = 25.
- B = b − (25/34)a = (−5 + 125/34, −75/34, 2) = (−45,−75,68)/34.
- Check B ⊥ (6,10,15): −270 − 750 + 1020 = 0 ✓.
- ‖(−45,−75,68)‖² = 2025 + 5625 + 4624 = 12274 = 34·361.
- So v₂ = (−5,3,0)/√34 and v₃ = (−45,−75,68)/(19√34).

**Full SVD.**
- R = UΣV^T with U = (1/√26)[[1,5],[−5,1]].
- Σ = [[19√26,0,0],[0,0,0]].
- V^T has the rows (6,10,15)/19, (−5,3,0)/√34 and (−45,−75,68)/(19√34).

**Check on the second column of V.**
- R v₂ = (1,−5)^T·(6·(−5) + 10·3 + 0)/√34 = 0.
- This equals the second column of UΣ, which is 0 ✓.
- Also UΣ = [19(1,−5)^T, 0, 0] and UΣV^T = (1,−5)^T(6,10,15) = R ✓.

**Four subspaces.**

| Subspace | Orthonormal basis | Dimension |
|---|---|---|
| C(R) | {u₁} | 1 |
| N(R^T) | {u₂} | 1 |
| C(R^T) | {v₁} | 1 |
| N(R) | {v₂, v₃} | 2 |

**SVD of R^T.**
- R^T = VΣ^T U^T, where V is the 3×3 matrix above and U^T = (1/√26)[[1,−5],[5,1]].
- Σ^T is the 3×2 matrix with 19√26 in position (1,1) and zeros elsewhere.
- Check: Σ^T U^T has first row 19(1,−5) and zero rows below. Then V Σ^T U^T = v₁·19(1,−5) = (6,10,15)^T(1,−5) = R^T ✓.

**Reduced one-term form of R.**
R = [ (1,−5)^T/√26 ]·[19√26]·[ (6,10,15)/19 ].

**Matrix C (3×2, rank 2, σ = 6, 3, left null space = line through n = (8,9,12)).**
- ‖n‖² = 64 + 81 + 144 = 289, so ‖n‖ = 17.
- Orthonormal pair in n^⊥, found by inspection (I could equally use basic solutions plus Gram–Schmidt):
  - u₁ = (0,4,−3)/5. Check: 36 − 36 = 0, norm² = 25.
  - u₂ = (−75,24,32)/85. Checks: −600 + 216 + 384 = 0 against n, and 96 − 96 = 0 against (0,4,−3). Norm² = (5625 + 576 + 1024)/7225 = 1.
- Take V = I₂, so C = 6u₁e₁^T + 3u₂e₂^T.
  - 6u₁ = (0,24,−18)/5 = (0,408,−306)/85.
  - 3u₂ = (−225,72,96)/85.
  - C = (1/85)·[[0,−225],[408,72],[−306,96]].

**Checks on C.**
- C^T n: the first column gives (0 + 3672 − 3672)/85 = 0 and the second gives (−1800 + 648 + 1152)/85 = 0 ✓.
- Column product: (408·72 − 306·96)/85² = (29376 − 29376)/85² = 0.
- Column lengths: (166464 + 93636)/7225 = 36 and (50625 + 5184 + 9216)/7225 = 9 ✓.
- So C^T C = diag(36,9), the singular values are 6 and 3, and the rank is 2.

**Full SVD of C.**
- C = UΣV^T with U = [u₁ u₂ u₃] and u₃ = ±(8,9,12)/17.
- Σ = [[6,0],[0,3],[0,0]] and V = I₂.

**Reduced form.**
- C = [u₁ u₂]·diag(6,3)·I₂.
- The two rank-one parts are:
  - 6u₁e₁^T = (1/85)[[0,0],[408,0],[−306,0]];
  - 3u₂e₂^T = (1/85)[[0,−225],[0,72],[0,96]].
- Their sum is C.

**Why u₃ does not change C.** u₃ is multiplied only by the zero third row of Σ, so it drops out of UΣ. Any unit vector on the left null line will do, and there are exactly two: ±(8,9,12)/17.

**Why N(C^T) is exactly that line.**
- rank C = 2, so dim N(C^T) = 3 − 2 = 1.
- n ∈ N(C^T) and n ≠ 0, so N(C^T) is the line through n.
- Equivalently, C(C) = span(u₁,u₂) and N(C^T) = C(C)^⊥ is spanned by u₃.

**Methods differing from my first instinct.** To find vectors in n^⊥ and in the plane of N(R) I would naturally use a cross product. The path does not teach it, so I used inspection plus the orthogonality test and Gram–Schmidt on basis solutions, both of which are taught. For the SVD of the rank-one R, the path teaches the shortcut I used.

## 3. Gaps

**Blocking:** none found.

**Minor:**

1. **Item 2, matrix C: orthonormal pair in n^⊥.** The reverse-construction example in Goal 2 supplies u₁ and u₂ ready-made. It does not show how to find an orthonormal pair for n = (8,9,12). The method is available: basic solutions of 8x + 9y + 12z = 0, then Gram–Schmidt, as in Goal 2 and the prior knowledge. By that route the numbers are heavier (I get (−96,−108,145)/(17√145)), but the item stays solvable. A learner who guesses (0,4,−3) saves work. The step is not shown explicitly, so it is minor.

2. **Item 1, symmetric S: ordering by |λ|.** The path states σ = |λ| with u = −q for a negative eigenvalue. The ordering of the σ_i by absolute value is only implicit in the definition σ₁ ≥ σ₂. Here the order (20, then 9) coincides with the order of the eigenvalues, so the item is unaffected. A learner can bridge this.

Everything else that the items assume is taught here or sits in the listed prior knowledge:
- the ellipse and extremal stretches;
- |det|;
- the rank-one shortcut;
- null-space and left-null-space bases and dimensions;
- the transpose;
- reverse construction;
- Gram–Schmidt;
- orthogonal complement.

The unproven claim of Goal 1 that an n×n symmetric matrix has n orthonormal eigenvectors is not needed for any item.

## Call 2 · part A, the answer of call 1 and part B

# Review of "Singulärwertzerlegung" (part B added)

## 1. Comparison with the official solution

I rechecked every number in the official solution. All are correct.

| Item | Official | My first solution | Verdict |
|---|---|---|---|
| A^TA, λ, σ | [[40,18],[18,117]], 121 and 36, σ = 11 and 6 | identical | same |
| v, u of A | v₁ = (2,9)/√85, v₂ = (9,−2)/√85, u₁ = (−7,−6)/√85, u₂ = (6,−7)/√85 | identical | same |
| \|det A\| | 66 via the product rule | 66 via the product rule | same |
| Stretch and ellipse | 11 at ±v₁, 6 at ±v₂; axes (7,6) and (6,−7), half-lengths 11 and 6 | identical | same |
| S | σ = 20 and 9, u₂ = −v₂ | identical | same |
| G | (1/13)[[24,25],[−10,60]], with u₂ = (12,−5)/13 | (1/13)[[−24,25],[10,60]], with u₂ = (−12,5)/13 | both valid: the second column is fixed, the sign of u₂ is free, and the rubric accepts both |
| R, rank-one shortcut | σ₁ = 19√26, u₁ = (1,−5)/√26, v₁ = (6,10,15)/19 | identical | same |
| Null plane of R | (15,6,−10)/19 and (−10,15,−6)/19 | (−5,3,0)/√34 and (−45,−75,68)/(19√34) | both orthonormal bases of 6x+10y+15z = 0 (I verified norms and orthogonality), so both fine |
| C | u₁, u₂ = (12,−12,1)/17 and (9,8,−12)/17 | u₁, u₂ = (0,4,−3)/5 and (−75,24,32)/85 | both fine: orthonormal, ⊥ n, σ = 6 and 3, C^Tn = 0 |

The official solution has no mathematical error and fits the task text.

One wording slip: "Die orthogonalen Matrizen U und V haben die Determinanten 1 und −1" reads as if one has 1 and the other −1. Each has det 1 or −1. The conclusion |det A| = det Σ is correct.

## 2. My grade

| Step | Points | Reason |
|---|---|---|
| `sv-sigma` | 0.5 | σ = 11, 6 and v₁, v₂ given |
| `sv-u` | 0.5 | u_i = Av_i/σ_i, signs consistent |
| `sv-factor` | 3.5 | concrete UΣV^T, column check done |
| `sv-det` | 0.25 | product rule and det = ±1 for orthogonal matrices |
| `sv-stretch` | 0.25 | |
| `sv-curve` | 0.25 | |
| `sv-symmetric` | 0.5 | |
| `sv-build` | 0.5 | G^TG = diag(4,25) |
| `fs-rank-one` | 0.25 | |
| `fs-complete` | 0.5 | |
| `fs-shapes` | 3.5 | full SVD, R·v₂ = 0 |
| `fs-subspaces` | 0.25 | |
| `fs-transpose` | 0.25 | |
| `fs-build` | 3.5 | orthogonality, σ, rank, full and reduced form, both rank-one parts, and the left-null-space argument all present |
| `fs-free` | 0.5 | |

Total: 15/15 (at worst 14.5 if a grader counts one slip). A learner who followed the path and worked like this passes.

## 3. Fair grading

**(a) Other correct methods.**
- Via AA^T with sign check, via Gram–Schmidt on basic solutions, any orthonormal pair for C, and either sign of u₂ in G are all covered by the step texts.
- Two points where a strict reading of the step text could penalize:
  - `sv-det`: the justification via det(A^TA) = (σ₁σ₂)² = (det A)² is correct, but the step names only det U·det Σ·det V^T.
  - `sv-factor`: "Spalte" is unspecified. I checked a column of A = UΣV^T. The model solution checks a column of AV = UΣ. Both are valid, but only one is shown.

**(b) Small errors.** The global rule is well designed: at most 0.5 once, follow-on errors free, and explicit statements such as "Eine isolierte fehlerhafte Zahl bei sonst korrekter Zuordnung". Two gaps:
- A mispaired sign (u from AA^T with the wrong sign, product ≠ A) could count as a small sign slip (0.5 once) or as a missing coupling, which is the core of goal 1. The rubric does not say which.
- The global rule sits inside the text of `sv-sigma`, not in a general section. It says "im ganzen Bogen", so it is readable, but easy to miss.

**(c) Indispensable performances.**
- The ceilings check out. Dropping `sv-factor`, `fs-shapes` or `fs-build` leaves at most 15 − 3.5 + 0.25 = 11.75, below 12.
- Each goal has a performance whose omission fails: goal 1 has `svd-of-a`, goal 2 has two.
- One weakness remains. Stretch, ellipse, det, the symmetric S, the construction of G, the transpose, the subspace bases and `fs-free` together are worth 3.75 points (stretch, ellipse, det, symmetric, G: 1.75; transpose, subspaces, `fs-free`: 1.0). A script can skip all of them and still score 13.25. The goal-1 text promises "Singulärwerte als Streckfaktoren deuten", but that is not secured by any indispensable performance.

## 4. Gaps again

Part B uses nothing the path has not taught: product rule, det = ±1, rank and dimensions, Gram–Schmidt, orthogonal columns.

My first gap list changes in one respect. The model solution uses neat vectors (15,6,−10)/19 and (12,−12,1)/17 whose discovery is not taught (inspection or a cross product). The taught route via basic solutions plus Gram–Schmidt gives √34 and √145 and heavier arithmetic. The task is still solvable and the rubric accepts any orthonormal pair, so this stays minor. The ordering of σ by |λ| for S remains a minor implicit point.

## 5. Cards

Both cards are mathematically correct and consistent with the path (for example u_i^Tu_j = σ_jv_i^Tv_j/σ_i, the sign warning, the four bases, and Σ of size m×n). Coverage is thin: nothing on stretch and ellipse, |det|, the rank-one shortcut, transposition or reverse construction.

## Findings
- **fix** · `sv-factor` · "Prüfe die Wirkung an einer tatsächlich bestimmten Spalte" does not say whether the column is of A = UΣV^T or of AV = UΣ. The task says only "an einer Spalte". The model solution takes the second; a learner who checks a column of A may be doubted.
- **fix** · `sv-factor` / `sv-u` · A factorization with a wrongly signed u (from AA^T) does not reproduce A. The rubric does not say whether this is a "small sign slip" (0.5, once) or a lost coupling that costs part of the 3.5 points.
- **fix** · `fs-shapes` · The task asks for the reduced one-term form of R, but the step text only states it ("Der reduzierte Ein-Term-Ausdruck ist …"), so omitting it has no clear cost. The phrase "wie die ergänzten Richtungen die Nullräume ausfüllen" is also vague (dimension count? bases?).
- **note** · `sv-det` · Only the product-rule route is named. The correct alternative via det(A^TA) = λ₁λ₂ = (det A)² is not mentioned.
- **note** · general · The model solution says U and V "haben die Determinanten 1 und −1". It should say each has 1 or −1.
- **note** · `sv-symmetric` · Sign tolerance is spelled out only for a joint flip of (v₂,u₂). A joint flip of (v₁,u₁) is equally valid but not mentioned.
- **note** · `sv-sigma` · The global error rule (0.5 once, follow-on free) is placed inside this step's text instead of a general section.
- **note** · `fs-build` / `fs-complete` · The model solution's neat orthonormal vectors are not reachable by a taught method. The Gram–Schmidt route works but gives √145 and √34 numbers and raises the risk of slips. The path's example supplies its u₁, u₂ ready-made.
- **note** · general · Stretch, ellipse, det, symmetric S, the construction of G, the transpose, `fs-subspaces` and `fs-free` carry only 3.75 points in total. A script can omit all of them and score 13.25. The task could weight stretch or reverse construction more.
- **note** · cards · Only two cards. Stretch/ellipse, |det A| = ∏σ, the rank-one shortcut, transposition and reverse construction have no card.

Verdict: confirmed

## Call 3 · English edition

## Divergences
- **Add "with eigenvalues and eigenvectors in decreasing order of the eigenvalues" to the German sentence, or remove it from the English** · Goal "Singulärwerte und Singulärvektoren einer Matrix bestimmen" / "Find the singular values and singular vectors of a matrix", paragraph on the symmetric positive definite case · German: "Bei einer symmetrischen positiv definiten Matrix $A = Q\Lambda Q^{\mathrm T}$ erhältst du die Singulärwertzerlegung aus ihrer Diagonalisierung mit $U = V = Q$ und $\sigma_i = \lambda_i$", with no ordering condition / English: the same statement, but with the added condition "with its eigenvalues and eigenvectors in decreasing order of the eigenvalues" · The English edition states the ordering needed for $\sigma_1 \geq \dots \geq \sigma_r$ to hold when $\Lambda$ is read directly as $\Sigma$, and the German edition does not. A learner of one edition is told to sort and a learner of the other is not.

I found no other content divergence. I checked every formula and number in both parts, the goal and closing-task texts, the model solution, the 15 scoring steps with their points, the three indispensable performances and the two cards.

English edition: divergent
