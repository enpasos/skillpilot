# Reading of the path · Einseitige Inverse und Pseudoinverse

| | |
|---|---|
| Block | Einseitige Inverse und Pseudoinverse (`573e5c23-a226-5850-8aff-286fea01873b`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:54e626ad21fc893a0adb1f8591a0453aa55ef26090734ae17d60aa21a791bf39` |
| priorKnowledgeSha256 | `sha256:d6aaf4d397e7e962d61a008e580262a9b1a98749aadf5a87730487fdc5ddfba4` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 35: Einseitige Inverse und Pseudoinverse

## 1. The path

The block has one goal, "Links-, Rechts- und Pseudoinversen einer Matrix bestimmen". It carries three ideas at once: one-sided inverses, the pseudoinverse via the SVD, and the shortest least-squares solution. I follow it in the order the card presents it.

**Big question to full column rank.**
- The card opens with full column rank. $L=(A^TA)^{-1}A^T$ is a left inverse, $LA=I$, and $L\mathbf b$ is the least-squares solution $\hat{\mathbf x}$.
- It also states $AL=P$, the family $L+Y$ with the rows of $Y$ in $N(A^T)$, and why no right inverse exists.
- The worked example is a $3\times2$ matrix $A$. It computes $A^TA$, $L$ and $AL$ (symmetric, trace 2), a vector spanning $N(A^T)$, and a second left inverse $L+Y$.
- I rechecked the example's arithmetic and found no error.
- Afterwards the learner can compute $L$ and verify $LA=I$. They can solve least squares through $L$ and build further left inverses from $N(A^T)$.
- The step from example to general method is explicit. The formula comes first, and every example quantity is labelled.

**Full row rank.**
- The card states $R=A^T(AA^T)^{-1}$, $AR=I$, and $RA$ as the projection onto the row space.
- It gives the Pythagoras argument that $R\mathbf b$ is the shortest solution.
- The only worked example is indirect. It treats $A^T$ as a wide matrix, uses $L^T$ as its right inverse, and solves $A^T\mathbf x=\mathbf b$. The solution is checked to be orthogonal to the line spanned by the $N(A^T)$ vector.
- The learner never sees $(AA^T)^{-1}$ computed for a wide matrix. They must either apply the formula directly or transpose.
- The transposition route is available through $A^TL^T=(LA)^T=I$.

**General matrices.**
- The card argues that $A$ maps the row space bijectively onto the column space.
- $A^+$ is defined as the inverse of that bijection, and it sends $N(A^T)$ to $\mathbf 0$.
- The SVD formula $A^+=V\Sigma^+U^T=\sum \frac1{\sigma_i}\mathbf v_i\mathbf u_i^T$ follows.
- $AA^+$ and $A^+A$ are the projections onto the column space and the row space, and $A^+\mathbf b$ is the shortest least-squares solution.
- The rank-one matrix $M$ (2×3) is the worked example. The card gives its SVD data, $M^+$ (noted as $\frac1{833}M^T$), $\mathbf x^+$ for a sample $\mathbf b$, both projectors, and a null-space vector showing the longer solution.
- A diagonal $\Sigma$ with entries 5 and 2 illustrates $\Sigma^+$.
- Afterwards the learner can build $A^+$ from the SVD data of a rank-one matrix and state the two projections. They can also explain why $\mathbf x^+$ is shortest.
- The step to the general method is explicit. The general formula precedes the example, and the example is rank one with the SVD supplied.

**Closing paragraphs.**
- The first paragraph is a one-dimensional example. It shows that the left inverse delivering least squares for every $\mathbf b$ is the one killing $N(A^T)$.
- It also says how to get the right inverse and the shortest solution, through $A\mathbf x=\mathbf b$ together with $\mathbf x\perp N(A)$. It covers $A=0$ as well.
- The last paragraph, on rank-one projectors, is not used by the closing task.

**Order.**
- Going from one-sided inverses to the pseudoinverse is helpful. The pseudoinverse is then seen to include the one-sided ones.
- The criterion that singles out $L$ among all left inverses sits last, after the pseudoinverse. Task item 1 depends on it, although the formula for $L$ already gives the answer.
- The whole block is one very long card.

## 2. My solution

### Task 1

**Left inverse of $A$.** $A=\begin{bmatrix}2&3\\1&0\\-2&-2\end{bmatrix}$ has independent columns.
- $A^TA=\begin{bmatrix}9&10\\10&13\end{bmatrix}$, with determinant $117-100=17$.
- $(A^TA)^{-1}=\frac1{17}\begin{bmatrix}13&-10\\-10&9\end{bmatrix}$.
- Multiplying by $A^T=\begin{bmatrix}2&1&-2\\3&0&-2\end{bmatrix}$ gives
$$L=\frac1{17}\begin{bmatrix}-4&13&-6\\7&-10&2\end{bmatrix}.$$

**Check $LA=I$.**
- Row 1 of $L$ against column 1 of $A$: $(-8+13+12)/17=1$.
- Row 1 against column 2: $(-12+0+12)/17=0$.
- Row 2 against column 1: $(14-10-4)/17=0$.
- Row 2 against column 2: $(21-0-4)/17=1$.

**Least squares for $\mathbf b=(7,3,-1)$.**
- $L\mathbf b=\frac1{17}(-28+39+6,\;49-30-2)=(1,1)$.
- $A(1,1)=(5,1,-4)=\mathbf p$ and $\mathbf e=\mathbf b-\mathbf p=(2,2,3)$.
- $A^T\mathbf e=(4+2-6,\;6+0-6)=\mathbf 0$, so $\mathbf e\in N(A^T)$ and $\hat{\mathbf x}=(1,1)$.
- The residual satisfies $\|\mathbf e\|^2=17$.

**Second left inverse.**
- $N(A^T)$ is spanned by $(2,2,3)$, as the check above shows.
- With $Y=\frac1{17}\begin{bmatrix}2&2&3\\0&0&0\end{bmatrix}$ we get $YA=0$ and
$$L'=L+Y=\frac1{17}\begin{bmatrix}-2&15&-3\\7&-10&2\end{bmatrix}.$$
- Check: $(-4+15+6)/17=1$ and $(-6+0+6)/17=0$ in row 1; row 2 is unchanged.
- $L'\mathbf b=(2,1)$ with $A(2,1)=(7,2,-6)$. Its error has squared length $0+1+25=26>17$, so $L'$ is not the least-squares operator.

**No right inverse.**
- $AR=I_3$ would need rank 3.
- The columns of $AR$ are combinations of the 2 columns of $A$, so $\operatorname{rank}(AR)\le2$.

**Right inverse of $B$.** $B=\begin{bmatrix}3&2&-2\\0&3&-2\end{bmatrix}$ has independent rows.
- $BB^T=\begin{bmatrix}17&10\\10&13\end{bmatrix}$, with determinant $221-100=121$.
- $(BB^T)^{-1}=\frac1{121}\begin{bmatrix}13&-10\\-10&17\end{bmatrix}$.
- Then $R=B^T(BB^T)^{-1}$ gives
$$R=\frac1{121}\begin{bmatrix}39&-30\\-4&31\\-6&-14\end{bmatrix}.$$
- Check $BR=I$:
  - $(117-8+12)/121=1$ and $(-90+62+28)/121=0$ for row 1 of $B$.
  - $(0-12+12)/121=0$ and $(0+93+28)/121=1$ for row 2 of $B$.

**Solve $B\mathbf x=(41,17)$.**
- $R\mathbf b=\frac1{121}(1599-510,\;-164+527,\;-246-238)=\frac1{121}(1089,363,-484)=(9,3,-4)$.
- Check: $27+6+8=41$ and $0+9+8=17$.
- Also $\mathbf x=B^T(3,-1)$, so $\mathbf x$ lies in the row space. $\|\mathbf x\|^2=106$.

**Why $R$ gives the shortest solution.**
- For any $\mathbf b$, $R\mathbf b=B^T\big((BB^T)^{-1}\mathbf b\big)$ lies in the row space, and the row space is orthogonal to $N(B)$.
- Every other solution is $R\mathbf b+\mathbf n$ with $\mathbf n\in N(B)$, and $\|R\mathbf b+\mathbf n\|^2=\|R\mathbf b\|^2+\|\mathbf n\|^2$.
- Here $N(B)=\operatorname{span}(2,6,9)$. Check: $6+12-18=0$ and $18-18=0$.
- $(9,3,-4)\cdot(2,6,9)=18+18-36=0$.
- So every other solution $(9,3,-4)+t(2,6,9)$ has $\|\cdot\|^2=106+121t^2$.

### Task 2

**Rank-one form.** The rows of $C$ are $4(6,-7,6)$, $4(6,-7,6)$ and $-7(6,-7,6)$. So
$$C=\begin{bmatrix}4\\4\\-7\end{bmatrix}\begin{bmatrix}6&-7&6\end{bmatrix}.$$
The rank is 1.

**Reduced SVD.**
- $\|(4,4,-7)\|=\sqrt{81}=9$ and $\|(6,-7,6)\|=\sqrt{121}=11$.
- So $\sigma_1=99$, $\mathbf u_1=\frac19(4,4,-7)$, $\mathbf v_1=\frac1{11}(6,-7,6)$, and
$$C=99\,\mathbf u_1\mathbf v_1^T.$$
- Spectral check: $C^TC=81\,\mathbf v'\mathbf v'^T$ with $\mathbf v'=(6,-7,6)$, so the eigenvalue is $81\cdot121=9801=99^2$.

**Action of $C^+$.**
- $C^+\mathbf u_1=\mathbf v_1/99$ and $C^+$ sends $N(C^T)$ to $\mathbf 0$.
- Hence for any $\mathbf d$:
$$C^+\mathbf d=\frac{\mathbf u_1^T\mathbf d}{99}\mathbf v_1=\frac1{99}\mathbf v_1\mathbf u_1^T\mathbf d.$$
- For rank one this equals $C^T\mathbf d/9801$.

**Projections.**
- $CC^+=\mathbf u_1\mathbf u_1^T=\frac1{81}\begin{bmatrix}16&16&-28\\16&16&-28\\-28&-28&49\end{bmatrix}$. It projects onto $C(C)$, the line through $(4,4,-7)$.
- $C^+C=\mathbf v_1\mathbf v_1^T=\frac1{121}\begin{bmatrix}36&-42&36\\-42&49&-42\\36&-42&36\end{bmatrix}$. It projects onto $C(C^T)$, the line through $(6,-7,6)$.

**For $\mathbf d=(5,3,-7)$.**
- $\mathbf u_1^T\mathbf d=81/9=9$, so $\mathbf x^+=\frac9{99}\mathbf v_1=\frac1{121}(6,-7,6)$.
- Prediction: $\mathbf p=CC^+\mathbf d=9\mathbf u_1=(4,4,-7)$.
- Error: $\mathbf e=\mathbf d-\mathbf p=(1,-1,0)$. Then $\mathbf e\cdot(4,4,-7)=0$, so $\mathbf e\perp C(C)$, and $\mathbf e\in N(C^T)$.
- $C\mathbf x^+=(4,4,-7)\cdot\frac{(6,-7,6)\cdot(6,-7,6)}{121}=(4,4,-7)=\mathbf p$.
- So $C^T(\mathbf d-C\mathbf x^+)=C^T\mathbf e=\mathbf 0$. These are the normal equations, and $\mathbf x^+$ is a least-squares solution.

**All least-squares solutions.**
- They solve $C\mathbf x=\mathbf p$, that is $6x_1-7x_2+6x_3=1$.
- Equivalently $\mathbf x=\mathbf x^++\mathbf n$ with $\mathbf n\in N(C)=\operatorname{span}\{(7,6,0),(-1,0,1)\}$. Check: $42-42=0$ and $-6+6=0$.
- Another solution is $\mathbf x=(\tfrac16,0,0)$, since $C\mathbf x$ is column 1 divided by 6, which is $(4,4,-7)$.
- $\|\mathbf x\|^2=\frac1{36}$, while $\|\mathbf x^+\|^2=\frac{121}{121^2}=\frac1{121}$.
- Numerically $\frac1{36}-\frac1{121}=\frac{85}{4356}=\|\mathbf x-\mathbf x^+\|^2$.
- Reason: $\mathbf x^+\in C(C^T)\perp N(C)\ni\mathbf n$, so by Pythagoras $\|\mathbf x^++\mathbf n\|^2=\|\mathbf x^+\|^2+\|\mathbf n\|^2$.
- Equality holds only for $\mathbf n=\mathbf 0$. So $\mathbf x^+$ is the unique least-squares solution of minimal norm.
- Link to $C^+$: $\mathbf x^+=C^+\mathbf d$ and $\mathbf p=C\mathbf x^+=CC^+\mathbf d$.

**The matrix $D$.** $D=\begin{bmatrix}4&0&0\\0&0&0\end{bmatrix}$ has $\sigma_1=4$, $\mathbf u_1=\mathbf e_1\in\mathbf R^2$ and $\mathbf v_1=\mathbf e_1\in\mathbf R^3$.
- $D^+=\begin{bmatrix}\frac14&0\\0&0\\0&0\end{bmatrix}$.
- $DD^+=\begin{bmatrix}1&0\\0&0\end{bmatrix}$ and $D^+D=\operatorname{diag}(1,0,0)$.
- Neither product is an identity. $r=1<m=2$ and $r=1<n=3$, so $DD^+\ne I$ and $D^+D\ne I$.
- So $D^+$ is neither a right nor a left inverse of $D$.

**Why $A^+=L$ and $B^+=R$.**
- For $A$ ($r=n=2$) the row space is all of $\mathbf R^2$ and $N(A)=\{\mathbf 0\}$.
- $LA=I$ gives $L(A\mathbf x)=\mathbf x$, so $L$ inverts $A$ on $C(A)$, as $A^+$ does.
- $L\mathbf y=(A^TA)^{-1}A^T\mathbf y=\mathbf 0$ for $\mathbf y\in N(A^T)$. Concretely $L(2,2,3)=\mathbf 0$.
- $C(A)$ and $N(A^T)$ are orthogonal complements, so together they span $\mathbf R^3$. Two linear maps agreeing on both are equal.
- For $B$ ($r=m=2$): $R\mathbf b=B^T(\dots)$ lies in the row space and $BR\mathbf b=\mathbf b$. So $R\mathbf b$ is the unique row-space vector that $B$ maps to $\mathbf b$, which is $B^+\mathbf b$. Also $N(B^T)=\{\mathbf 0\}$.

**Methods not taken from the path.**
- I inverted the $2\times2$ matrices with the adjugate formula $\frac1{\det}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}$. The path teaches Gauss–Jordan, and the goal text itself uses the adjugate form in its examples.
- Everything else uses taught methods.

## 3. Gaps

I found no blocking gap. Every item can be done with the goal text, the listed prior knowledge, and school mathematics. These are the minor places where the learner must bridge a small step:

1. **Task 1, "no right inverse".**
   - The card states "rank of $AR$ is at most $n$" without proof.
   - The learner must see that the columns of $AR$ lie in $C(A)$. That is available from the column-space and dimension goals.
   - Severity: minor.

2. **Task 2, last question ($A^+=L$, $B^+=R$).**
   - The card gives this as one sentence: the one-sided inverses map the column space back "in the same way" and send $N(A^T)$ to $\mathbf 0$.
   - The proof is not spelled out. The learner has to supply that $L$ inverts $A$ on $C(A)$, that $L$ kills $N(A^T)$, and that these two spaces span $\mathbf R^m$.
   - All pieces are available through prior knowledge on orthogonal complements and dimension sums.
   - Severity: minor.

3. **Task 1, right inverse.**
   - The only worked example of a right inverse goes through the transpose of a left-inverse example.
   - No example computes $(AA^T)^{-1}$ for a wide matrix directly.
   - The formula is stated, and the transposition rules are prior knowledge.
   - Severity: minor.

4. **Task 2, wording of the card.**
   - "Beides gilt nur für ein invertierbares $A$" can be misread as saying that each of $AA^+=I$ and $A^+A=I$ alone requires an invertible $A$.
   - The preceding "genau dann, wenn $r=m$ / $r=n$" settles the task item on $D$.
   - Severity: minor, a wording issue and not a missing prerequisite.

5. **Task 2, matrix $D$.** The card's only $\Sigma^+$ example is a full-rank diagonal matrix, but the general definition of $\Sigma^+$ covers a diagonal with a zero. Severity: negligible.

6. **Linked practice.**
   - The descriptions mention block forms of one-sided inverses from the reduced row echelon form, and a positive-definiteness question for products with the transpose.
   - These are not part of the closing task, and I did not judge their content.

## Call 2 · part A, the answer of call 1 and part B

# Independent review of block 35 (Einseitige Inverse und Pseudoinverse), part B

## 1. Comparison of my first solution with the official one

I recomputed every number in the official solution and in the closing task. Every item matches mine.

| Item | Official | Mine | Verdict |
|---|---|---|---|
| $A^{\mathrm T}A$, det, $L$ | $\begin{bmatrix}9&10\\10&13\end{bmatrix}$, 17, $\frac1{17}\begin{bmatrix}-4&13&-6\\7&-10&2\end{bmatrix}$ | same | equal, correct |
| $LA=I$; $L(7,3,-1)$ | $(1,1)$; residual $(2,2,3)\in N(A^{\mathrm T})$ | same | equal |
| Second left inverse | $L+\frac1{17}[2\,2\,3;0\,0\,0]$ | same | equal |
| No right inverse | rank $AR\le2<3$ | same; the official solution also allows $n^{\mathrm T}=n^{\mathrm T}AR=0$ | both valid |
| $R$, $BR=I$, $x$ | $\frac1{121}[39\,{-30};{-4}\,31;{-6}\,{-14}]$, $(9,3,-4)$, $106+121t^2$ | same | equal |
| $C$, SVD | $99\,\mathbf u_1\mathbf v_1^{\mathrm T}$, $C^+=\mathbf v\mathbf u^{\mathrm T}/9801=C^{\mathrm T}/9801$ | same | equal |
| Projectors, $\mathbf x^+$, $\mathbf p$, $\mathbf e$ | as in mine | as in the official solution | equal |
| Another LS solution | $\mathbf x^++(0,6,7)$, $+85$; alternatively $(1,0,-1)$, $+2$ | $(\frac16,0,0)$, $+\frac{85}{4356}$ | all valid; my kernel basis is equivalent, e.g. $(0,6,7)=(7,6,0)+7(-1,0,1)$ |
| $D^+,DD^+,D^+D$; $A^+=L$, $B^+=R$ | same | same | equal |

I found no mathematical error in part B. In part A the two examples (matrix $A$ with $L$ and $AL$, and matrix $M$ with $M^+$) are also arithmetically correct. The sums of the step points (4.5, 0.5, 4.5, 0.5, 1, 1.5, 0.5, 0.5, 4.5, 0.5, 1, 0.25, 0.25) give 20.

## 2. My grade

| Step | Evidence in my script | Points |
|---|---|---|
| `pinv-left` | L derived from $(A^{\mathrm T}A)^{-1}A^{\mathrm T}$, all four $LA$ entries, $L\mathbf b=(1,1)$ with residual check | 4.5 |
| `pinv-other` | $L'$ with $YA=0$, plus the rank argument | 0.5 |
| `pinv-right` | $R$ derived, $BR=I$ entrywise, row space ⊥ $N(B)$ with Pythagoras | 4.5 |
| `pinv-row` | $(9,3,-4)$, $B\mathbf x=\mathbf b$, $106+121t^2$ | 0.5 |
| `pinv-svd` | $99,\mathbf u_1,\mathbf v_1$ | 1 |
| `pinv-matrix` | $C^+\mathbf d=\frac{1}{99}\mathbf v_1\mathbf u_1^{\mathrm T}\mathbf d$, with $N(C^{\mathrm T})\to\mathbf 0$ | 1.5 |
| `pinv-colproj`, `pinv-rowproj` | both matrices with their lines | 0.5 + 0.5 |
| `pinv-solve` | (1) $\mathbf x^+=\mathbf v/121$; (2) $\mathbf p=(4,4,-7)$, $\mathbf e=(1,-1,0)\perp\mathbf u$; (3) all solutions $\mathbf x^++N(C)$, Pythagoras, uniqueness | 4.5 |
| `pinv-shortest` | $(\frac16,0,0)$ with the same image $\mathbf p$ (a direct second fit) | 0.5 |
| `pinv-diag` | $D^+$ (3×2), both products, $r=1<2,3$ | 1 |
| `pinv-a`, `pinv-b` | $L$ inverts on $C(A)$ and kills $(2,2,3)$; $R\mathbf b\in C(B^{\mathrm T})$ and $B(R\mathbf b)=\mathbf b$ | 0.25 + 0.25 |

**Total: 20/20.** A learner who followed the path and worked like this passes.

## 3. Fair grading

### (a) Other correct methods

I tested these routes. Each earns full credit under the step texts as written:

- **Left inverse by conditions.** Row-wise from $LA=I$ and $L(2,2,3)=0$. The text allows "gleichwertige Rechnung" and "Probe darf in der Herleitung stecken".
- **Right inverse by columns.** Each column is the shortest preimage of a unit vector, orthogonal to $(2,6,9)$. This gives $(39,-4,-6)/121$ and $(-30,31,-14)/121$. The text names this route.
- **Formula-only operator.** For example $\mathbf x=(A^{\mathrm T}A)^{-1}A^{\mathrm T}\mathbf b$ with a numeric $A^{\mathrm T}A$, solved by elimination, with $LA=I$ by cancellation. The task convention "eine Formel genügt" and the "Kürzung" clause cover it.
- **Pseudoinverse of $C$.** Spectral, geometric, or via $C^{\mathrm T}/\sigma_1^2$ with $\sigma_1^2$ the sum of squared entries. All are allowed.
- **Shortest solution.** As the foot of the perpendicular from the origin onto the plane $\mathbf v^{\mathrm T}\mathbf x=1$. Equivalent proofs count.

I found no correct route that the step texts penalize. A script without the SVD but with a geometric $C^+$ loses only `pinv-svd` (19/20).

One reading needs care. The 0.25 example in `pinv-left` (formula plus $A^{\mathrm T}\mathbf b=(19,23)=A^{\mathrm T}A(1,1)$) contains no $LA=I$ remark and no numeric $A^{\mathrm T}A$. It therefore does not contradict the "formula suffices" convention.

### (b) Small errors

All ledgers use the full total of 20 minus losses.

**Probe on `least-squares-left-inverse` (`pinv-left`)**
- *Alternative method:* rowwise construction. `pinv-left` is 4.5 and everything else is unchanged. Total 20.
- *Slip with follow-on:* in the application, $-28+39+6$ is written as 15. This gives $\hat{\mathbf x}=(15/17,1)$. `pinv-left` loses 0.5 and is 4.0. Nothing else depends on $\hat{\mathbf x}$. Total 19.5, a pass.

**Probe on `minimum-norm-right-inverse` (`pinv-right`)**
- *Alternative method:* column construction. `pinv-right` is 4.5, the others are unchanged. Total 20.
- *Slip with follow-on:* an entry $R_{32}=-14$ is written as $+14$.
  - If the check is done honestly it fails, the slip is repaired, and the result is 20 ("korrekte Probe zählt voll").
  - If a $BR=I$ check is merely claimed without computing it, the claim is a false assertion, not a slip. `pinv-right` falls to 0.25, and `pinv-row` loses its application (0.25). Total about 15.0. This follows from the stated cliff.

**Probe on `shortest-least-squares-solution` (`pinv-matrix`, `pinv-solve`)**
- *Alternative method:* geometric route. $C^+\mathbf y=\mathbf v(\mathbf u^{\mathrm T}\mathbf y)/9801$, the solution plane, and the foot point. Total 20, or 19 without the SVD.
- *Slip with follow-on:* $\sigma_1=9\cdot11$ is written as 89.
  - The slip costs `pinv-svd` 0.5.
  - If the script then works consistently with its own $\sigma$, `pinv-matrix` and `pinv-solve` (1)–(3) keep full points ("richtig weiterarbeiten"). Total 19.5.
  - Multiplying out with the real $C$ exposes the mismatch. A repaired script scores 20.

In all three probes a single slip costs at most 0.5, and it is one failure propagated correctly rather than a persistent misconception.

### (c) Omission and ceilings

For each performance I built the strongest script without its core and scored it with the actual step language.

**`least-squares-left-inverse` (`pinv-left`), declared ceiling 15.75**
- *Script:* names the formula $(A^{\mathrm T}A)^{-1}A^{\mathrm T}$ and gets $(1,1)$ from $A^{\mathrm T}\mathbf b=(19,23)=A^{\mathrm T}A(1,1)$. It has no $L$ entries and no $LA=I$. It gives $Y$ with rows $(0,1,0)$ and $(1,-2,0)/3$, $YA=I$, $Y\mathbf b=(3,\frac13)$, and the rank argument. Everything else is correct.
- *Ledger:* `pinv-left` 0.25, `pinv-other` 0.5, `pinv-right` 4.5, `pinv-row` 0.5, `pinv-svd` 1, `pinv-matrix` 1.5, `pinv-colproj` 0.5, `pinv-rowproj` 0.5, `pinv-solve` 4.5, `pinv-shortest` 0.5, `pinv-diag` 1, `pinv-a` 0.25, `pinv-b` 0.25. Total 15.75, which equals the ceiling.
- *Inverse direction:* the 0.25 evidence (a formula plus a normal-equation application) shows neither $LA=I$ nor the concrete operator. Its only claim is the general formula, which the rubric rightly treats as partial.
- *Bare answers:* a bare $L$ with $LA=I$ and $L\mathbf b$ but no $L\mathbf n=0$ anywhere gets 0.25, because no derivation is shown.
- *Documented route:* a bare $L$ with $LA=I$ plus $L(2,2,3)=0$ counts as derivation, because the step names the geometric check. The same fact then also earns `pinv-a`. The fact is sufficient: $\mathbf b=\mathbf p+\mathbf e$ gives $L\mathbf b=\hat{\mathbf x}$. So the performance is not omitted there.

**`minimum-norm-right-inverse` (`pinv-right`), declared ceiling 15.75**
- *Script:* uses the formula $R=B^{\mathrm T}(BB^{\mathrm T})^{-1}$ and the intermediate vector $(3,-1)$, so $BB^{\mathrm T}(3,-1)=(41,17)$ and $\mathbf x=B^{\mathrm T}(3,-1)=(9,3,-4)$. It adds $N(B)=\operatorname{span}(2,6,9)$, $\mathbf x\perp N(B)$, and $106+121t^2$. It has no $R$, no $BR=I$, and no argument for arbitrary data.
- *Ledger:* `pinv-right` 0.25, `pinv-row` 0.25 + 0.25, all others 15.0. Total 15.75, which equals the ceiling.
- *Inverse direction:* one datum cannot fix $R$. The right inverses are $R+\mathbf n\mathbf w^{\mathrm T}$ with $\mathbf w\in\mathbf R^2$, and a single $\mathbf b$ leaves one free parameter. So the partial evidence does not establish the core, and the rubric's remark that a single length comparison "belegt die allgemeine Minimalität noch nicht" is correct. For the left inverse the analogue does fix $L$, because $N(A^{\mathrm T})$ is one-dimensional and $\mathbf n^{\mathrm T}\mathbf b\ne0$. The official statement "Lb zeigt bei geprüftem LA=I schon Ln=0" is correct.

**`shortest-least-squares-solution` (`pinv-matrix`, `pinv-solve`), declared ceiling 16**
- *Script:* full $C^+$, (1) and (2), and a checked second solution $\mathbf x^++(1,0,-1)$ with $C\mathbf h=0$. For (3) it only claims "nach dem Satz kürzeste".
- *Ledger:* `pinv-matrix` 1.5, `pinv-solve` 0.5, `pinv-shortest` 0.5, the other 13.5. Total 16.0, attainable and equal to the ceiling.
- *Inverse direction:* one longer solution does not prove minimality over all LS solutions, so the core is still missing.
- *Omitting the general action instead:* 14 + 0.5 = 14.5, below the ceiling.

No script can pass while omitting a performance entirely. The block has one goal, and each of the three performances has a ceiling below 17. The distinction between a required method and a convenient one is handled correctly. Only the reduced SVD is expressly demanded, and it is a separate 1-point step, so a geometric route can still pass at 19.

## 4. Gaps again

The rubric uses nothing that the path does not teach. These are the additional items it relies on:

- *Rank from a nonzero 2×2 minor* (`pinv-a`, `pinv-b`). The learner can also use "two columns not proportional".
- *$L\mathbf n=0$ from $LA=I$ plus an LS residual.* This is one line of algebra.
- *The geometric route* for $R$ and for the shortest solution. This is school geometry plus the taught orthogonality of the four subspaces.

Revisions to my first gap list:

- Gap 2 (why $A^+=L$) shrinks. The rubric needs only "$L$ inverts on $C(A)$ and kills $N(A^{\mathrm T})$", not the full "two maps agree" argument.
- Gap 4 (the "Beides gilt nur für ein invertierbares A" wording) is neutralized. The `pinv-diag` step uses $r<m$ and $r<n$.
- Gaps 1, 3, 5 and 6 are unchanged and minor.

There is no "Additional prior knowledge for the closing task only" section. I found no new blocking gap.

## 5. Cards

Card 2 is correct and consistent with the goal text. Card 1 is correct except for one point: its last sentence ("Bei anderen einseitigen Inversen müssen die Projektionen nicht orthogonal sein") is not taught anywhere in the goal. It is true. For a left inverse $L+Y$ the product $A(L+Y)$ is an oblique projection onto $C(A)$. For another right inverse the product $R'A$ projects onto $C(R')$ along $N(A)$, not onto the row space. This is recorded as a finding. There is no shared card, because the block has one goal, so no release condition applies.

## Findings

- **listed (E)** · step `pinv-solve` · The 16-point example says "ohne … dem Vergleich mit x⁺+(1,0,−1) für (3). Das geprüfte Beispiel zählt in pinv-shortest". It is unclear whether the script has the checked second solution. · Reason for the label: the next sentence and the arithmetic (0.5 + 1.5 + 14 = 16) resolve it. A grader who withholds the 0.5 would move the ceiling only to 15.5, so the result stays below 17.
- **listed (E)** · step `pinv-solve`, item (3) · The line between "Nachweis fehlt" (0.5 in total) and "Detail fehlt" (proportional loss) is not drawn for a script that describes all LS solutions and asserts $\mathbf x^+\perp N(C)$ from row space ⊥ null space but writes no Pythagoras identity. A "missing" reading gives 16, a "detail" reading gives about 19. · Reason for the label: the rubric's own anchor (a bare "nach dem Satz") and "Anwendung auf die Lösungsmenge" classify recognisable applications as present, so a careful grader reaches the right result.
- **note** · steps `pinv-left`, `pinv-right`, `pinv-solve` · The declared sub-weights (2.5/1/1, 1.5×3) do not govern the score. Missing any one component caps the step at 0.25/0.25/0.5. Omitting only the one-line $LA=I$ check or the $\mathbf e\perp\mathbf u$ check therefore costs about 4 points, not 1–1.5. · Reason for the label: this is deliberate and clearly stated, and it matches the declared ceilings. It concerns point distribution only, not a correctness defect.
- **note** · general · A script can drop up to 3 points and still pass: for example `pinv-diag` (1), both projectors (1), `pinv-other` (0.5) and `pinv-shortest` (0.5) give exactly 17.0. The rank-deficient $D$, the projector interpretation and the second left inverse carry little weight. · Reason for the label: every asked result carries points and the three indispensable performances cover the goal's core, so this is a weighting wish.
- **note** · step `pinv-left` · Only `pinv-right` states what a failed check requires ("Decken die Proben einen Widerspruch auf, genügen die richtige Rechnung und die Erklärung…"). `pinv-left` and `pinv-solve` rely on the general slip rule. · Reason for the label: the general rule and "korrekte Probe zählt voll" lead to the same grading, so no wrong result follows.
- **note** · card 1 · The last sentence (other one-sided inverses give non-orthogonal projections) is true but not taught in the goal. · Reason for the label: it is harmless and never used by the task or the rubric, so it is neither an error nor a path defect.

Verdict: confirmed

## Call 3 · English edition

# Audit

I compared both editions item by item: goal text, big question, image, closing task, scoring, performances, cards and the full prior-learning texts. I found no divergence in content.

## Big question and goal image
- **Big question:** both ask which input gives outputs closest to the measurements and which of the equally good inputs is shortest.
- **Goal image ("Erst projizieren, dann umkehren" / "Project, then invert"):** the same data in both: b = (1,0), projection (1,−4)/17, return value (2,3,6)/833, and the error perpendicular to the column line.
- **No idea comics are listed in either edition.** Lecture segments, time stamps and topic lists are identical.

## Goal "Links-, Rechts- und Pseudoinversen einer Matrix bestimmen" / "Find left, right and pseudoinverses of a matrix"
- **Conditions:** both state a two-sided inverse needs r = m = n; columns independent, r = n ≤ m, gives L = (AᵀA)⁻¹Aᵀ with LA = I; rows independent, r = m ≤ n, gives R = Aᵀ(AAᵀ)⁻¹ with AR = I.
- **Other left inverses and the right-inverse rank bound:** both give L + Y with YA = 0 and no right inverse (rank m needed, AR has rank ≤ n). Both state the minimum-norm Pythagoras argument for Rb.
- **SVD and pseudoinverse:** both give A⁺ = VΣ⁺Uᵀ, AA⁺ and A⁺A as projections, the "both hold only for invertible A" condition, and the same shortest-LS argument.
- **First example (A is 3×2):** det AᵀA = 42 − 4 = 38 in both; the entries of L and AL are identical; the trace is 76/38 = 2; (2,−3,5) is in N(Aᵀ); the second left inverse has first row (−16,5,17); x = (3,7,3) for b = (7,30); 6 − 21 + 15 = 0. All agree.
- **Second example (M):** σ₁ = 7√17, 1/833, (3,2,−2) ∈ N(M), the squared-length gain 17, and Σ⁺ with 1/5 and 1/2 all agree.
- **Extra-condition paragraph:** ℓ_t = (1−2t, t), ℓ_t n = −2 + 5t = 0 gives (1,2)/5. The multi-column rule, the A = 0 boundary case and the tuv^T statement (A⁺ = vuᵀ/t) agree.

## Closing task
- **Item 1:** A, B, the vectors (7,3,−1) and (41,17), and every sub-question are identical.
- **Item 2:** C, d = (5,3,−7) and D are identical, as are the sub-questions: SVD, C⁺ on arbitrary data, CC⁺, C⁺C, x⁺, a second LS solution, D⁺, DD⁺, D⁺D, and why L and R are the pseudoinverses.
- **Closing paragraph:** the prediction, the residual, all LS solutions, the minimum-norm justification and the formula-for-operator allowance agree. The slip rule (≤ 0.5 only in the originating step, correct follow-through at full credit) and the rule for a maintained misconception agree. Both state no time limit.
- **Practice links:** identical (Problem Set 3, Problem 7 (b)/(c); Final exam, Problem 6 (c)).

## Model solution (checked numerically)
- **Item 1:**
  - det AᵀA = 117 − 100 = 17 in both.
  - L = (1/17)[−4 13 −6; 7 −10 2] in both.
  - The four LA checks are the same.
  - L(7,3,−1) = (1,1) in both.
  - The second left inverse (rows (−2,15,−3), (7,−10,2)) agrees.
  - det BBᵀ = 221 − 100 = 121 in both.
  - R = (1/121)[39 −30; −4 31; −6 −14] in both.
  - R(41,17) = (9,3,−4) and B(9,3,−4) = (41,17) in both.
  - N(B) is the line through (2,6,9) in both, with 18 + 18 − 36 = 0.
  - The squared length 106 + 121t² agrees.
- **Item 2:**
  - Factors 4, 4, −7; norms 9 and 11; σ₁ = 99 in both.
  - C⁺ = Cᵀ/9801 in both.
  - CC⁺ and C⁺C have identical matrices.
  - x⁺ = (6,−7,6)/121 in both.
  - Cx⁺ = (4,4,−7) in both.
  - Norm increase 85 for (0,6,7) in both.
  - D⁺, DD⁺ and D⁺D agree.
  - The Lg = 0 check on (2,2,3) agrees.
- **Geometric alternative:** residual (1,−1,0); ‖x‖² = 1/121 + ‖h‖²; h = (1,0,−1); C⁺y = v(uᵀy)/(81·121). Identical.

## Scoring rules
Point values, caps and pass mark agree.

| Step | German | English | Check |
|---|---|---|---|
| `pinv-left` | 4.5 (2.5 + 1 + 1) | 4.5 (2.5 + 1 + 1) | missing-proof ceiling 0.25, others 15.5, total 15.75 in both; example (19,23) = AᵀA(1,1) agrees |
| `pinv-other` | 0.5; second left inverse alone 0.25 | same | Y = rows (0,1,0), (1,−2,0)/3 gives Y(7,3,−1) = (3,1/3) in both; the nᵀ = nᵀAR = 0 alternative is in both |
| `pinv-right` | 4.5 (2.5 + 1 + 1) | same | 0.25 example BBᵀ(3,−1) = (41,17), Bᵀ(3,−1) = (9,3,−4); 15.75 in both |
| `pinv-row` | 0.25 + 0.25 | same | follow-through and contradiction rules agree |
| `pinv-svd` | 1 | 1 | sign-flip allowance in both |
| `pinv-matrix` | 1.5; partial 0.5 | same | zero for entries only, SVD without inversion, projectors alone, or d only, in both |
| `pinv-colproj`, `pinv-rowproj` | 0.5 each | 0.5 each | independent derivation counts in both |
| `pinv-solve` | 4.5; (1)–(3) up to 1.5 each | same | partial 0.5; maximum 16 = 0.5 + 1.5 + 14 in both; narrow case 14.5 = 0.5 + 14 in both |
| `pinv-shortest` | 0.5 | 0.5 | norm increases 2 and 85 in both |
| `pinv-diag` | 1 | 1 | the "2×3 or 4" non-establishment rule agrees |
| `pinv-a`, `pinv-b` | 0.25 each | 0.25 each | determinants −3 and 9 in both |

- **Sum:** 4.5 + 0.5 + 4.5 + 0.5 + 1 + 1.5 + 0.5 + 0.5 + 4.5 + 0.5 + 1 + 0.25 + 0.25 = 20 in both. Pass mark 17 in both.
- **Omitted performance, correct alternative, minor slip:** treated identically in both editions.

## Indispensable performances
- **`least-squares-left-inverse`:** partial 0.25, ceiling 15.75 in both.
- **`minimum-norm-right-inverse`:** partial 0.25, ceiling 15.75 in both.
- **`shortest-least-squares-solution`:** steps `pinv-matrix` + `pinv-solve`, partial 2 (1.5 + 0.5), ceiling 16 in both.

## Cards (2)
- **Card 1:** Lₗ and R, the orthogonal projections, and the warning that other one-sided inverses need not give orthogonal projections. Identical.
- **Card 2:** A⁺ = VΣ⁺Uᵀ, the inverse on C(A) → C(Aᵀ), N(Aᵀ) → 0, and A⁺b as the shortest LS solution. Identical.

## Prior learning (full texts)
I compared all 70 goals. The reference numbers all agree:
- **Elimination and factorizations:** the swap example gives −3z = −3; the LU example has ℓ's −2, 1, 3, entry −7 and D = diag(3,4,−2); the PA = LU example.
- **Spaces and ranks:** the subspace planes with intersection (1,−5,−3); the rank, nullspace and special-solution examples ((−1,1,1,0), (−5,−2,0,1)); the four-subspace construction with u = (2,−1).
- **Orthogonality, projections, least squares:** the orthogonality and complement examples; the projection P = (1/11)[…] with w = (3,−1,1); the LS example (2,1), error (3,1,−2), squared norm 14; the Gram–Schmidt vectors.
- **Determinants:** the determinant examples (−24, −126, −28, 2^{n+1} − 1).
- **Eigen-topics:** eigenvalues 3 and 2; the repeated-eigenvalue examples; the symmetric matrix [7 14; 14 52] with eigenvalues 56 and 3; the positive-definiteness examples; the SVD example [1 −4; −8 −4] with σ = 9, 4; the rank-one SVD with σ₁ = 7√17.

The parameter cases (h, s, t, k) and their critical values agree. All definitions, conditions and negations also agree.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:54e626ad21fc893a0adb1f8591a0453aa55ef26090734ae17d60aa21a791bf39`, priorKnowledgeSha256 `sha256:188aff8437adccda22e82f3e25034699f89a00ad652eeb3348efabd90023898b`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
