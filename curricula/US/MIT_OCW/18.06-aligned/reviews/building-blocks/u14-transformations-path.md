# Reading of the path · Lineare Abbildungen, ihre Matrizen und ein Basiswechsel

| | |
|---|---|
| Block | Lineare Abbildungen, ihre Matrizen und ein Basiswechsel (`e55e49e3-f9de-5fe1-8461-81012eaeb083`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:38361de4bcd1815cee831854b43d158c3a74a227a70b25d8de3bbd111bb2062c` |
| priorKnowledgeSha256 | `sha256:d9b0bf34c7c2db79c00f44bb95c4eae39c8b4b6a0712faa2015e5cae5de50a21` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 33: linear maps, their matrices and a change of basis

## 1. The path

**Big question → Goal 1 (linearity and determination by a basis).**
- **What it teaches.** The learner checks linearity with $T(c\mathbf v+d\mathbf w)=cT(\mathbf v)+dT(\mathbf w)$. Three tools carry this: "matrix times vector is linear", $T(\mathbf 0)=\mathbf 0$ as a quick test, and a single numeric counterexample as a refutation. Then the goal shows that the images of a basis determine $T$ everywhere.
- **Worked examples.** The counterexamples are $\mathbf v+\mathbf v_0$, $(xy,y)$ and $(|x|,y)$. The main example is $T(1,2)=(2,-1)$, $T(4,7)=(3,1)$. It runs through coordinates of $(6,11)$ by elimination, then $T(6,11)$, then $A=BW^{-1}$, and ends with the inconsistent data $T(5,9)$. A separate paragraph covers images of dependent vectors: when they are free and when they contradict each other.
- **General method.** The general statements come before the example: $T(\mathbf v)=\sum c_iT(\mathbf v_i)$, "columns of the standard matrix $=T(\mathbf e_j)$", and $AW=B\Rightarrow A=BW^{-1}$. The step from example to method is explicit.
- **Afterwards the learner can:**
  - decide linearity, with a reason for all inputs or a counterexample;
  - find coordinates in a basis;
  - build $T$ and its standard matrix from two images;
  - test whether prescribed images of dependent vectors are consistent.
- **Weak spot.** The inverse $W^{-1}$ is only given in the example. How to compute a $2\times2$ inverse is never taught in the path or the listed prior knowledge. The learner can bridge this by elimination, which is the same technique the example uses for the coordinates.

**Goal 2 (matrix in chosen bases, composition, null space, basis change).**
- **What it teaches.**
  - The column rule: write each image in the target basis. Then $A\cdot(\text{input coordinates})=(\text{output coordinates})$.
  - The composition $A_SA_T$, with the requirement that the middle basis matches.
  - $N(A)$ and $C(A)$ as kernel and image in coordinates, and $n=r+\dim N(A)$.
  - $B=W^{-1}AW$, $A=WBW^{-1}$, and the fact that similar matrices share trace, determinant, eigenvalues and rank.
  - The coordinate change $\mathbf d=Z^{-1}W\mathbf c$.
  - The diagonal case with an eigenvector basis.
- **Worked examples.**
  - $X+X^{\mathrm T}$ with a non-standard output basis. It includes the null space and the rank count.
  - The reflection in the line through $(1,4)$.
  - The different-bases paragraph with $W,Z,A$, where $ZB=AW$ and the intermediate-basis row for $S$.
  - The device-chain remark $Y^{-1}Z$.
- **General method.** The general method is stated first and the examples apply it. The rule $B=Z^{-1}AW$ for different input and output bases appears in the example paragraph, in symbolic form. The trap "$S$ needs the row in the intermediate basis" is shown with numbers.
- **Afterwards the learner can:**
  - build the matrix of a map between spaces with arbitrary bases;
  - evaluate and check it;
  - read off the null space and apply the rank count;
  - compose maps correctly;
  - change basis, convert coordinates, and diagonalize via eigenvectors.

**Order.** Linearity and determination by a basis come first, then the matrix in bases, then the change of basis. That order is sound. Goal 2 reuses the coordinate and $W^{-1}$ machinery of Goal 1. The similarity prior knowledge sits where the basis change needs it. The only friction is the missing inverse computation, which both goals lean on.

## 2. My solution of the closing task

### Task 1

**Linearity.**
- $T_1$ is **linear**. $T_1(\mathbf v)=A\mathbf v$ with $A=\begin{bmatrix}3&-1\\0&0\\1&2\end{bmatrix}$. By the matrix rules $A(c\mathbf v+d\mathbf w)=cA\mathbf v+dA\mathbf w$, so this holds for all inputs.
- $T_2$ is **not linear**. $T_2(2,2)=(0,4)$, but $2T_2(1,1)=2(0,1)=(0,2)$.
- $T_3$ is **not linear**. $T_3(0,0)=(0,1)\ne\mathbf 0$.
- $T_4$ is **linear**. $T_4(cX+dY)=cX+dY-(cX+dY)^{\mathrm T}=c(X-X^{\mathrm T})+d(Y-Y^{\mathrm T})$, using $(cX+dY)^{\mathrm T}=cX^{\mathrm T}+dY^{\mathrm T}$.
- $T_5$ is **not linear**. $\det(I+I)=\det 2I=4$, but $\det I+\det I=2$. (Equivalently, $\det 2X=4\det X$.)

**Map from $\mathbf R^2$ to $\mathbf R^3$.**
- Coordinates of $(2,7)$: $c_1+c_2=2$ and $4c_1+5c_2=7$. Subtracting 4 times the first equation gives $c_2=-1$, so $c_1=3$. Check: $3(1,4)-(1,5)=(2,7)$.
- $T(2,7)=3(4,6,-1)-(5,7,-2)=(7,11,-1)$.
- Standard matrix: $W=\begin{bmatrix}1&1\\4&5\end{bmatrix}$ has $\det=1$ and $W^{-1}=\begin{bmatrix}5&-1\\-4&1\end{bmatrix}$. With $B=\begin{bmatrix}4&5\\6&7\\-1&-2\end{bmatrix}$:

$$A=BW^{-1}=\begin{bmatrix}0&1\\2&1\\3&-1\end{bmatrix},\qquad T(x,y)=(y,\;2x+y,\;3x-y).$$

- Check: $A(1,4)=(4,6,-1)$, $A(1,5)=(5,7,-2)$ and $A(2,7)=(7,11,-1)$.

**The map $F$.**
- $(1,2)$ and $(3,-1)$ are independent, since neither is a multiple of the other. So the first two values determine $F$ uniquely.
- $(4,1)=c_1(1,2)+c_2(3,-1)$ gives $c_1+3c_2=4$ and $2c_1-c_2=1$, so $c_1=c_2=1$.
- A linear $F$ would need $F(4,1)=(2,1)+(0,5)=(2,6)$. The given value is $(3,6)$.
- **No such linear $F$ exists.** The possible value is $F(4,1)=(2,6)$.

### Task 2

**Matrix of $G$.** $X\mathbf u=(5x_{11}-x_{12},\;5x_{21}-x_{22})$. The images are $G(E_{11})=(5,0)$, $G(E_{12})=(-1,0)$, $G(E_{21})=(0,5)$ and $G(E_{22})=(0,-1)$.

For the output basis, $Z=\begin{bmatrix}1&3\\1&4\end{bmatrix}$ has $\det=1$ and $Z^{-1}=\begin{bmatrix}4&-3\\-1&1\end{bmatrix}$. Coordinates of $(p,q)$ are $(4p-3q,\,-p+q)$.
- $(5,0)\mapsto(20,-5)$
- $(-1,0)\mapsto(-4,1)$
- $(0,5)\mapsto(-15,5)$
- $(0,-1)\mapsto(3,-1)$

$$A_G=\begin{bmatrix}20&-4&-15&3\\-5&1&5&-1\end{bmatrix}.$$

Check on $(5,0)$: $20(1,1)-5(3,4)=(5,0)$. The other three columns check the same way.

**Evaluate on $X$.** $X=\begin{bmatrix}3&2\\-1&5\end{bmatrix}$ has input coordinates $(3,2,-1,5)$.
- $A_G(3,2,-1,5)=(60-8+15+15,\;-15+2-5-5)=(82,-23)$.
- $G(X)=82(1,1)-23(3,4)=(13,-10)$.
- Direct check: $X\mathbf u=(15-2,\,-5-5)=(13,-10)$ ✓.

**Null space.** Row 1 + 4·row 2 gives $(0,0,5,-1)$. So the echelon form has pivots in columns 1 and 3, with free variables $c_2$ and $c_4$, so the rank is $r=2$.
- From the second row, $c_4=5c_3$.
- Then $20c_1-4c_2=15c_3-3c_4=0$, so $c_2=5c_1$.
- Special solutions: $(1,5,0,0)$ and $(0,0,1,5)$, up to scaling. A basis of the matrices is $\begin{bmatrix}1&5\\0&0\end{bmatrix},\begin{bmatrix}0&0\\1&5\end{bmatrix}$.
- Check: $\begin{bmatrix}1&5\\0&0\end{bmatrix}(5,-1)=(5-5,0)=\mathbf 0$ ✓.
- Count: $\dim N(A_G)=n-r=4-2=2$, the same as the number of free columns.

**Composition.**
- $S(\mathbf z_1)=2$ and $S(\mathbf z_2)=3+4=7$. So $S$ in the basis $\mathbf z_1,\mathbf z_2$ is the row $(2,7)$. This is **not** the standard row $(1,1)$.
- $A_{SG}=(2,7)\,A_G=(40-35,\;-8+7,\;-30+35,\;6-7)=(5,-1,5,-1)$.
- Entry check: $S(G(X))=(5x_{11}-x_{12})+(5x_{21}-x_{22})$. For the given $X$ this is $15-2-5-5=3$, and $S(13,-10)=3$ ✓.

### Task 3

$W=\begin{bmatrix}1&1\\0&1\end{bmatrix}$ and $W^{-1}=\begin{bmatrix}1&-1\\0&1\end{bmatrix}$.

**Coordinates and $B$.**
- Coordinates of $\mathbf x=(5,2)$: $\mathbf c=W^{-1}\mathbf x=(3,2)$. Check: $3(1,0)+2(1,1)=(5,2)$.
- $A\mathbf w_1=(2,3)=-1\mathbf w_1+3\mathbf w_2$ and $A\mathbf w_2=(8,-2)=10\mathbf w_1-2\mathbf w_2$. So

$$B=\begin{bmatrix}-1&10\\3&-2\end{bmatrix}=W^{-1}AW.$$

**$H(\mathbf x)$ in two ways.**
- Way 1: $B\mathbf c=(-3+20,\;9-4)=(17,5)$.
- Way 2: $A\mathbf x=(22,5)$ and $W^{-1}(22,5)=(17,5)$.
- Both agree: $17\mathbf w_1+5\mathbf w_2=(22,5)$.

**Trace and determinant.**
- $B=W^{-1}AW$ means $A$ and $B$ are similar.
- Similar matrices have the same characteristic polynomial. Hence they have the same eigenvalues, and the same sum (trace) and product (determinant).
- Numerically: $\operatorname{tr}A=-3=\operatorname{tr}B$ and $\det A=-28=\det B$.

**Diagonal basis.**
- The characteristic equation is $\lambda^2+3\lambda-28=(\lambda-4)(\lambda+7)=0$, so $\lambda=4$ or $-7$.
- $A-4I=\begin{bmatrix}-2&6\\3&-9\end{bmatrix}$ has null vector $(3,1)$.
- $A+7I=\begin{bmatrix}9&6\\3&2\end{bmatrix}$ has null vector $(2,-3)$.
- Check: $A(3,1)=(12,4)$ and $A(2,-3)=(-14,21)$.
- Basis $(3,1),(2,-3)$ gives the matrix $\operatorname{diag}(4,-7)$.

**Standard matrix of the other map.** With $B'=\begin{bmatrix}1&1\\4&3\end{bmatrix}$:

$$A'=WB'W^{-1}=\begin{bmatrix}5&4\\4&3\end{bmatrix}\begin{bmatrix}1&-1\\0&1\end{bmatrix}=\begin{bmatrix}5&-1\\4&-1\end{bmatrix}.$$

- Check: $A'\mathbf w_1=(5,4)=\mathbf w_1+4\mathbf w_2$, and $A'\mathbf w_2=(4,3)=\mathbf w_1+3\mathbf w_2$.
- Also $\operatorname{tr}=4$ and $\det=-1$ for both $A'$ and $B'$.

**Coordinate change.**
- The vector is $2(1,0)-(1,1)=(1,-1)$.
- $\mathbf d=Z^{-1}W\mathbf c=Z^{-1}(1,-1)=(4+3,\,-1-1)=(7,-2)$.
- Check: $7(1,1)-2(3,4)=(1,-1)$ ✓.

**Methods where I would naturally use something else.**
- For $2\times2$ inverses I would use the adjugate formula $\frac1{\det}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}$. The path does not teach it. It teaches elimination for the coordinates, and that gives the same result column by column.
- For the null space of $G$ I would also solve $X\mathbf u=\mathbf 0$ directly: each row $(a,b)$ must satisfy $5a-b=0$. The path covers the coordinate route, which is what I used above.

## 3. Gaps

**No blocking gap.** Every item is solvable with Goals 1–2 and the listed prior knowledge. I found two minor gaps.

1. **Inverse of a $2\times2$ matrix (minor).** This occurs in Task 1 ($W^{-1}$), Task 2 ($Z^{-1}$) and Task 3 ($W^{-1}$). The path gives inverses only as finished results. The prior-knowledge goal on invertibility says that the next goal shows how to compute $A^{-1}$, but no goal that computes $A^{-1}$ (for example Gauss–Jordan) is in the list. A learner can bridge it by solving $W\mathbf x=\mathbf e_j$ column by column with elimination, which is the technique shown in Goal 1's coordinate step. They can also avoid the inverse by solving for coordinates one vector at a time.
2. **Basis of $S$ in Task 2 is left implicit (minor).** The task text does not say that $S$ must be taken in the basis $\mathbf z_1,\mathbf z_2$. The product $A_SA_G$ is correct only with that choice. The path teaches the matching-basis rule, including a worked row $(2,1)$ in the intermediate basis. A learner who has read it will bridge this, but the task wording relies on it silently.

Everything else in the task is covered:
- the determinant counterexample, from the $\det A=ad-bc$ goal;
- the transpose linearity, which the goal states;
- the rank and null-space count;
- the trace and determinant argument, which rests on the similarity prior knowledge;
- the eigenvalues from trace and determinant.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 33, part B

## 1. Comparison with the official solution

I checked every number in the official solution and it is correct throughout. My first solution agrees with it item by item:

- **Task 1:**
  - Linearity: T₁ and T₄ are linear; T₂, T₃ and T₅ are not.
  - Coordinates of (2,7) are (3, −1).
  - T(2,7) = (7,11,−1).
  - The standard matrix has rows (0,1), (2,1), (3,−1).
  - No linear F exists; F(4,1) = (2,6) is the only possible value.
- **Task 2:**
  - The matrix of G is [[20,−4,−15,3],[−5,1,5,−1]].
  - G(X) = (13,−10).
  - The kernel has rank 2 and nullity 2, with basis [[1,5],[0,0]] and [[0,0],[1,5]].
  - The matrix of S∘G is (2,7)·M = (5,−1,5,−1).
- **Task 3:**
  - x has coordinates (3,2).
  - B = [[−1,10],[3,−2]], and H(x) has coordinates (17,5) both ways.
  - tr = −3 and det = −28.
  - The diagonal basis is (3,1), (2,−3) with diag(4,−7).
  - The other map has standard matrix [[5,−1],[4,−1]].
  - (2,−1) in the w-basis has coordinates (7,−2) in the z-basis.

I found no mathematical error in the official solution and no scoring step that contradicts the task text. Remaining differences are presentation only:

- The model solution uses the name V for the basis matrix of item 1 without defining it.
- It states S's matrix [2 7] in the z-basis as if the task had asked for that basis (see the findings).

## 2. My grade

| Step | Points | Comment |
|---|---|---|
| `lin-linear` (4) | 3.5 | I proved T₁ and T₄ for all inputs and computed the three refutations. I never said explicitly why one counterexample suffices, which the step text asks for. |
| `lin-product`, `lin-det`, `lin-zero`, `lin-coords`, `lin-value`, `lin-consistent`, `lin-possible` | 7 × 0.25 = 1.75 | All present. |
| `lin-standard` (4) | 4 | Derived as A = BW⁻¹ and verified on both given images. |
| `mat-outputs`, `mat-use`, `mat-null` | 3 × 0.25 | Present. |
| `mat-matrix` (4) | 4 | Present. |
| `mat-compose` | 0.25 | I gave the row (2,7), the product, and a check on the full X rather than on one entry. A strict reading of "prüfe einen Eintrag" could take this 0.25. |
| `mat-new` (4) | 4 | Derived column by column, so AW = WB is implicit. |
| `mat-image`, `mat-similar`, `mat-eigen`, `mat-backward`, `mat-bases` | 5 × 0.25 | Present. |

**Total: about 19.5 of 20, and at worst about 18.75 if the two doubtful points are taken. Pass (17).**

## 3. Fair grading

**(a) Other correct methods.** The rubric admits the common alternatives:

- Standard images (0,2,3) and (1,1,−1) obtained from differences.
- Solving coordinates by elimination instead of using an inverse.
- Reading the kernel directly from X**u** = **0**.
- Chaining through standard coordinates for S∘G, provided both factors use the same intermediate basis.
- Any other numeric counterexample.

Risks for a grader who follows the step texts literally:

- **`mat-similar`:** it asks for the characteristic polynomial. A learner who argues the way Goal 2 does ("trace, determinant and eigenvalues belong to T and do not depend on the basis") or who argues via det(W⁻¹AW) may be docked.
- **`mat-compose`:** its first sentence demands the row [2 7], while its last sentence allows the standard-coordinate route.
- **`mat-null`:** it is unclear whether a kernel given only as coordinate vectors counts, although the task asks for matrices X.

**(b) Small errors.** They are handled well. A slip costs at most 0.5, once, and follow-on errors are free. Several steps are explicitly graded on the learner's own earlier results. The 0.5 cap is larger than the 0.25 value of the small steps, which is harmless. Whether "genau einmal" means once per slip or once per script is not stated, but this cannot flip the outcome.

**(c) Indispensable performances.**

- A script cannot pass without any of the four indispensable performances. Each ceiling is 16.75.
- Both goals have two such performances, so every goal has an omission that fails.
- The learner can still skip all of these sub-skills and pass with 18: the F-consistency question, the kernel and rank explanation, the composition, the diagonal basis, the reverse standard matrix, the z-to-w coordinate change and the similarity explanation. Together they carry only 2 of the 4 small points.
- The four large steps have no internal point split, only a 0.75 cap. A grader must therefore decide alone what a 3-point or 3.5-point script looks like.

## 4. Gaps again

Part B adds nothing that the path does not teach, with one exception. The model solution and the examples use 2×2 inverses (V⁻¹, Z⁻¹, W⁻¹) as finished results.

- The path never teaches how to compute an inverse. The listed prior knowledge only says that "the next goal" does, and no such goal is listed.
- Every step admits an inverse-free route: solve for coordinates by elimination, or use e₁ = **w**₁ and e₂ = **w**₂ − **w**₁. So this is bridgeable.
- My earlier gap about the intermediate basis of S remains.
- Rank and nullity, eigenvalues from the characteristic equation, and the determinant counterexample for T₅ are all covered by the goals or the prior knowledge.

## 5. Cards

All three cards are mathematically correct and consistent with the path. They are thin where the task tests: none states B = Z⁻¹AW or **d** = Z⁻¹W**c** for different bases, which Task 3 uses.

## Findings

- **fix** · `lin-linear` · The step text is garbled ("aus den drei anderen Regeln" should refer to the three non-linear maps). It is unclear whether an explicit sentence on why one counterexample suffices is required for full credit. A strict grader could dock my script anywhere between 0 and 1 point here.
- **fix** · general · The four 4-point steps (`lin-linear`, `lin-standard`, `mat-matrix`, `mat-new`) have no internal partial-credit split, only a 0.75 cap. With a pass mark of 17 and a 3-point loss budget, grading consistency depends on unwritten rules. For example, it is unstated whether the check "Zeige, warum deine Rechnung beide Bildbedingungen erfasst" is mandatory in `lin-standard`.
- **fix** · `mat-similar` · The step wants the wording "same characteristic polynomial". The route taught in Goal 2 (trace, determinant and eigenvalues belong to T and are basis independent), or a determinant-only argument, may lose the 0.25 although it is correct and taught.
- **fix** · general · The inverse of a 2×2 matrix is used in the model solution and in the goals' examples but never taught. It is bridgeable by elimination, and every rubric step admits inverse-free routes.
- **note** · task item 2 (S nach G) · The task does not say that S must be written in the intermediate basis **z**₁, **z**₂. The product (2,7)·M is correct only with that choice. The path teaches it, but the task text leaves it implicit.
- **note** · `mat-compose` · The first sentence demands the row [2 7], while the last sentence allows a standard-coordinate chain without it. The required entry check is also worded for S(G(E₁₁)) only, so a check on a full test matrix is unclear.
- **note** · `mat-null` · It is unclear whether a kernel basis given only as coordinate vectors (1,5,0,0), (0,0,1,5) earns the point, although the task asks for a basis of matrices X.
- **note** · general · Only four performances are indispensable. A learner can omit F-consistency, kernel and rank, composition, diagonalisation, the reverse map, the coordinate change and the similarity explanation, and still score 18. Raising the weight of some of these would better prove Goal 2's wider skill.
- **note** · model solution, item 1 · The basis matrix V is used without being introduced.
- **note** · card 1 · Correct, but it omits the standard-matrix formula A = BW⁻¹ and the contrast between freely chosen images (independent basis vectors) and constrained images (dependent vectors).
- **note** · card 2 · Correct, but it does not state the order A_S·A_T for "S nach T" and does not link the kernel to the matrix.
- **note** · card 3 · Correct, but it has no rule for different input and output bases (B = Z⁻¹AW) or for the coordinate change **d** = Z⁻¹W**c**, both of which the task tests.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I checked both editions item by item:
- **Formulas and numbers:** every worked example, matrix and number matches, including the shift, `xy` and `|x|` counterexamples, the `(6, 11)` example, the `(5, 9)` inconsistency, and the free-image family `T(x,y) = x(2,0) + (x+y)w`. The same holds for the symmetric-matrix example with its trace row, the reflection example (`1/17` factors, trace 0, determinant −1) and the two-basis example (`B = [[2,1],[-2,2]]`, traces 5 and 4, composite row `(2,4)`).
- **Task and solution:** the closing task asks the same questions and the model solutions give the same values (`(0,1),(2,1),(3,-1)`; `M`; `(82,-23)`; `(5,-1,5,-1)`; `B`; eigenbasis; `(7,-2)`).
- **Scoring:** the scoring steps carry the same points and caps (4 P steps, 0.75 partial cap, 0.5 once for a minor slip, no further deduction for follow-on errors, pass mark 17/20). The four indispensable performances have the same ceiling of 16.75 and the same goal mapping.
- **Cards and links:** the three cards agree, and the lecture segments carry the same timecodes.

English edition: equivalent
