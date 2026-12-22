# Reading of the path · Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen

| | |
|---|---|
| Block | Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen (`864ba1c6-4412-5295-a85c-6e57f4e05006`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:aecf107d3cc7e32dadb061e5208b4475fd208477018b6bd86936e4e365ffef3e` |
| priorKnowledgeSha256 | `sha256:7cc6eaadc43b2792dd31435b143324085f0707c233acd86efdbdd38c552160cd` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |
| Edition | Only the English text has changed since the first readings. They saw the identical German text. The language comparison read the current edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 36: Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen

## 1. The path

**Big question.** "How do you measure lengths and right angles when entries are complex?" The block answers it in three steps. Goal 1 makes $z\bar z=|z|^2$ available, goal 2 turns it into $\mathbf z^{\mathrm H}\mathbf z$ and orthogonality, and goal 3 turns that into the hermitian/spectral story. The order is natural, and each goal reuses the previous one's key tool.

**Goal 1, complex arithmetic.**
- It teaches the rules for $i$, conjugation, modulus, division via $\bar w$, quadratics with negative discriminant, and $z^n=1$.
- The general rule comes first in each case, and the worked example $z=3+2i$, $w=1-4i$ then carries it, including a check by multiplication. The step from example to method is explicit for division, modulus and quadratics.
- For roots of unity, $n=2,3,4,8$ are worked out. The family $z_0w^k$ for $z^n=c$ is stated with the example $z^4=-4$. $w=e^{2\pi i/n}$ is characterised only as "the first solution counterclockwise", and "$n$ equally spaced solutions" is used without proof.
- Afterwards the learner can compute, divide and check, solve $\lambda^2+p\lambda+q=0$, and build a root family from one solution.
- What is not explicit: there is no worked $n=6$ case. The step from "family from one root" to "these are all roots" is only asserted. Finding the roots of $u^6=1$ therefore needs a small improvisation (see gaps).

**Goal 2, complex vectors, eigenvectors, unitary matrices.**
- The motivating counterexample $\mathbf z^{\mathrm T}\mathbf z=0$ for $\mathbf z\neq\mathbf 0$ is convincing. Length, inner product (first argument conjugated), orthogonality, Pythagoras and projection follow, then $A^{\mathrm H}$ and its rules.
- Complex eigenvectors of a real matrix are taught via $\lambda^2-\operatorname{tr}\lambda+\det$, elimination over $\mathbf C$, and conjugation. The worked $M$ includes a check and the non-orthogonality remark.
- Unitary means orthonormal columns, hence $U^{-1}=U^{\mathrm H}$. The example $V$ is verified, not constructed. Construction is covered by the closing paragraph "Eine unitäre Matrix ergänzen": $\mathbf v=(-\bar b,\bar a)$, and all second columns are $\eta\mathbf v$ with $|\eta|=1$.
- Afterwards the learner can do every operation in task item 2.
- The step from example to method is explicit for length, inner product, eigenvectors and $U^{-1}=U^{\mathrm H}$. Construction of a unitary matrix is stated in general form but not worked on a numerical case.

**Goal 3, hermitian matrices.**
- It teaches $A^{\mathrm H}=A$ (real diagonal, conjugate mirror entries). It then proves $\mathbf x^{\mathrm H}A\mathbf x\in\mathbf R$, real eigenvalues, and orthogonality for distinct eigenvalues, and gives $A=U\Lambda U^{\mathrm H}=\sum\lambda_j\mathbf u_j\mathbf u_j^{\mathrm H}$.
- The proofs are general, so they carry directly to a $3\times3$ matrix whose eigenvalues are not computed.
- The worked example $H$ goes from matrix to decomposition. The reverse direction, building $G$ from eigenvalues and an eigenvector, is stated in one sentence. It is supported by the complement paragraph in goal 2.
- The order helps: goal 3's proofs are word-for-word the symmetric proofs with $\mathrm H$, and the conjugation rules from goal 2 are exactly what is needed.

## 2. My solution to the closing task

### Item 1

**Modulus.** $|z_1|=\sqrt{25+4}=\sqrt{29}$.

**Quotient.** $\dfrac{z_1}{z_2}=\dfrac{(5-2i)(1-3i)}{|1+3i|^2}=\dfrac{5-15i-2i+6i^2}{10}=\dfrac{-1-17i}{10}$.

**Check.** $(1+3i)(-1-17i)=-1-17i-3i-51i^2=50-20i=10(5-2i)$. ✓

**Eigenvalues of $R$.** $\operatorname{tr}R=6$ and $\det R=8+5=13$, so $\lambda^2-6\lambda+13=0$ and $(\lambda-3)^2=-4$. Hence $\lambda=3\pm2i$.

**$z^6=-64$.**
- One solution: $z_0=2i$, since $(2i)^6=64\,i^6=64\,i^2=-64$ (powers of $i$ repeat after four steps).
- Sixth roots of unity: $u^6-1=(u^3-1)(u^3+1)$. The roots of $u^3=1$ are $1,\ \frac{-1\pm i\sqrt3}{2}$ (goal 1, $n=3$). The roots of $u^3=-1$ are the negatives of these, because $(-u)^3=-u^3$. So $u^6=1$ has the six roots $\pm1,\ \pm\frac{-1+i\sqrt3}{2},\ \pm\frac{-1-i\sqrt3}{2}$. Equivalently $w=\frac{1+i\sqrt3}{2}$ has $w^2=\frac{-1+i\sqrt3}{2}$ and $w^3=-1$, so $w^6=1$ and $w^k\neq1$ for $k<6$. Its powers are
  - $1$
  - $\frac{1+i\sqrt3}{2}$
  - $\frac{-1+i\sqrt3}{2}$
  - $-1$
  - $\frac{-1-i\sqrt3}{2}$
  - $\frac{1-i\sqrt3}{2}$
- Multiplying by $2i$ gives the six solutions $2i,\ -\sqrt3+i,\ -\sqrt3-i,\ -2i,\ \sqrt3-i,\ \sqrt3+i$.
  - Working: $2i\cdot\frac{1+i\sqrt3}{2}=i-\sqrt3$, $2i\cdot\frac{-1+i\sqrt3}{2}=-i-\sqrt3$, $2i\cdot\frac{-1-i\sqrt3}{2}=-i+\sqrt3$, $2i\cdot\frac{1-i\sqrt3}{2}=i+\sqrt3$.
- Each one solves the equation: $(2iu)^6=(2i)^6u^6=-64\cdot1$.
- No further solutions: if $z^6=-64$, then $(z/2i)^6=1$, so $z/(2i)$ is a sixth root of unity. The six roots of unity were obtained from the factorization, and each cubic factor has exactly the listed roots. So $z=2i\,u$ with $u$ one of the six.
- Equivalent route: $(z^3)^2=-64$ gives $z^3=\pm8i$. $z^3=8i$ has the solution $-2i$ and $z^3=-8i$ has $2i$. Multiplying by the three cube roots of unity gives the same six numbers. The path teaches this equivalent method.

### Item 2

**Lengths.**
- $\|\mathbf x\|^2=|1+i|^2+|2-i|^2+|3i|^2=2+5+9=16$, so $\|\mathbf x\|=4$.
- $\|\mathbf y\|^2=5+5+1=11$, so $\|\mathbf y\|=\sqrt{11}$.

**Orthogonality.** $\mathbf x^{\mathrm H}\mathbf y=(1-i)(1+2i)+(2+i)(-2-i)+(-3i)(-1)=(3+i)+(-3-4i)+3i=0$. So $\mathbf x\perp\mathbf y$.

**The number $c$.** For $\mathbf x=(2+i,c)$ and $\mathbf y=(1+3i,1-i)$:
- $\mathbf x^{\mathrm H}\mathbf y=(2-i)(1+3i)+\bar c(1-i)=(5+5i)+\bar c(1-i)=0$.
- Then $\bar c=-\frac{5+5i}{1-i}=-\frac{(5+5i)(1+i)}{2}=-5i$, so $c=5i$.
- Check with the other order: $(1-3i)(2+i)+(1+i)(5i)=(5-5i)+(-5+5i)=0$. ✓

**Eigenvectors of $R$.**
- For $\lambda=3+2i$, $R-\lambda I=\begin{bmatrix}1-2i&-5\\1&-1-2i\end{bmatrix}$. The first row gives $\mathbf x=(5,\,1-2i)$.
  - Row 2: $5+(-1-2i)(1-2i)=5-5=0$. ✓
  - $R\mathbf x=(20-5+10i\cdot0\ldots)$ computed explicitly: first entry $4\cdot5-5(1-2i)=15+10i=(3+2i)\cdot5$ ✓. Second entry $5+2(1-2i)=7-4i$ and $(3+2i)(1-2i)=3-6i+2i+4=7-4i$ ✓.
- Conjugating gives $(5,\,1+2i)$ as an eigenvector for $3-2i$, without a second elimination, because $\bar R=R$.

**The number $d$ and $V^{-1}$.**
- Columns $\frac17(6+3i,2)$ and $\frac17(2,d)$.
  - Orthogonality: $\overline{(6+3i)}\cdot2+2d=0$, so $d=-6+3i$.
  - Norms: the first column has $\frac{45+4}{49}=1$. The second has $\frac{4+|d|^2}{49}=\frac{4+45}{49}=1$. ✓
  - The same $d$ follows from $\mathbf v=(-\bar b,\bar a)$ with $\eta=-1$.
- $V^{-1}=V^{\mathrm H}=\frac17\begin{bmatrix}6-3i&2\\2&-6-3i\end{bmatrix}$.

**Solving $V\mathbf s=(7,7i)$.** $\mathbf s=V^{\mathrm H}(7,7i)=\big(6-3i+2i,\ 2+(-6-3i)i\big)=(6-i,\ 5-6i)$.

**Check.**
- Row 1: $\frac17[(6+3i)(6-i)+2(5-6i)]=\frac17[(39+12i)+(10-12i)]=7$ ✓.
- Row 2: $\frac17[2(6-i)+(-6+3i)(5-6i)]=\frac17[(12-2i)+(-12+51i)]=\frac17\cdot49i=7i$ ✓.

### Item 3

**Hermitian $K$.**
- The diagonal ($2,-1,5$) is real.
- $q=\overline{1+2i}=1-2i$.
- $p=\bar4=4$, because $K_{31}=4$.
- $r=\overline{3i}=-3i$.

**Real eigenvalues.** Let $K\mathbf x=\lambda\mathbf x$ with $\mathbf x\neq\mathbf0$. Then $\mathbf x^{\mathrm H}K\mathbf x=\lambda\,\mathbf x^{\mathrm H}\mathbf x$.
- The left side is a $1\times1$ matrix, so $\overline{\mathbf x^{\mathrm H}K\mathbf x}=(\mathbf x^{\mathrm H}K\mathbf x)^{\mathrm H}=\mathbf x^{\mathrm H}K^{\mathrm H}\mathbf x=\mathbf x^{\mathrm H}K\mathbf x$. So it is real.
- $\mathbf x^{\mathrm H}\mathbf x=\|\mathbf x\|^2>0$ is real.
- So $\lambda=\frac{\mathbf x^{\mathrm H}K\mathbf x}{\mathbf x^{\mathrm H}\mathbf x}$ is real.

**Orthogonality.** Let $K\mathbf x=\lambda_1\mathbf x$ and $K\mathbf y=\lambda_2\mathbf y$ with $\lambda_1\ne\lambda_2$.
- $(K\mathbf x)^{\mathrm H}\mathbf y=\bar\lambda_1\mathbf x^{\mathrm H}\mathbf y=\lambda_1\mathbf x^{\mathrm H}\mathbf y$, since $\lambda_1$ is real by the first part.
- $(K\mathbf x)^{\mathrm H}\mathbf y=\mathbf x^{\mathrm H}K^{\mathrm H}\mathbf y=\mathbf x^{\mathrm H}K\mathbf y=\lambda_2\mathbf x^{\mathrm H}\mathbf y$.
- So $(\lambda_1-\lambda_2)\mathbf x^{\mathrm H}\mathbf y=0$, hence $\mathbf x^{\mathrm H}\mathbf y=0$.

**Matrix $G$.**
- $\|(1,3+2i)\|^2=14$, so $\mathbf u_1=\frac1{\sqrt{14}}(1,3+2i)$.
- The eigenvector for $-6$ must be orthogonal to $\mathbf u_1$ (by the theorem). The complement is $\mathbf u_2=\frac1{\sqrt{14}}(-3+2i,\,1)$.
  - Check: $\mathbf u_1^{\mathrm H}\mathbf u_2\propto(-3+2i)+(3-2i)=0$, and $\|\mathbf u_2\|^2=\frac{13+1}{14}=1$.
- $U=\frac1{\sqrt{14}}\begin{bmatrix}1&-3+2i\\3+2i&1\end{bmatrix}$, $\Lambda=\operatorname{diag}(8,-6)$, and $G=U\Lambda U^{\mathrm H}=8\mathbf u_1\mathbf u_1^{\mathrm H}-6\mathbf u_2\mathbf u_2^{\mathrm H}$.
- $\mathbf u_1\mathbf u_1^{\mathrm H}=\frac1{14}\begin{bmatrix}1&3-2i\\3+2i&13\end{bmatrix}$ and $\mathbf u_2\mathbf u_2^{\mathrm H}=\frac1{14}\begin{bmatrix}13&-3+2i\\-3-2i&1\end{bmatrix}$.
- Entries of $G$ (the matrix is $\frac1{14}$ times $8$ and $-6$ times these):
  - $(1,1)$: $\frac{8-78}{14}=-5$
  - $(1,2)$: $\frac{8(3-2i)-6(-3+2i)}{14}=\frac{42-28i}{14}=3-2i$
  - $(2,1)$: $3+2i$
  - $(2,2)$: $\frac{104-6}{14}=7$

$$G=\begin{bmatrix}-5&3-2i\\3+2i&7\end{bmatrix}$$

**Checks.**
- $G$ is hermitian.
- The trace is $2=8-6$ and the determinant is $-35-13=-48=8\cdot(-6)$.
- $G(1,3+2i)=(-5+13,\ (3+2i)+7(3+2i))=8(1,3+2i)$. ✓

## 3. Gaps

1. **Task item 1 ($z^6=-64$), goal 1: the sixth roots of unity. Minor.**
   - What is assumed: the learner can produce all solutions of $u^6=1$. The path works out $n=2,3,4,8$ only.
   - $w=e^{2\pi i/n}$ is introduced by name and as "first solution counterclockwise". The exponential is never defined, and cosine and sine are explicitly not presupposed. So $w=\frac{1+i\sqrt3}{2}$ cannot be read off from the text.
   - A learner can bridge it with $u^6-1=(u^3-1)(u^3+1)$ and the $n=3$ case, or by checking a guessed $w$ with the power test. This takes one unguided idea.

2. **Task item 1, "keine weiteren Lösungen": goal 1. Minor.**
   - The path states that $z^n=1$ has exactly $n$ solutions "without proof". It says $z^n=c$ "hat die $n$ Lösungen", but never says explicitly that there are no others. It never states the zero-product rule, although this follows from $|zw|=|z||w|$.
   - The same implicit step is used in the $n=3$ example and in the quadratic case (only $\pm di$ square to $-d^2$).
   - A learner can bridge it by dividing by $z_0$ and citing the stated count. The argument is not modelled anywhere, so the exclusion part of item 1 is the least supported step of the task.

3. **Task item 3, matrix $G$: goal 3. Minor.**
   - Construction of a hermitian matrix from prescribed eigenvalues and one non-normalised eigenvector is stated in one sentence, without a worked example.
   - The hermitian-ness of $U\Lambda U^{\mathrm H}$ is only shown in the symmetric case (prior knowledge). It follows in one line from $(AB)^{\mathrm H}=B^{\mathrm H}A^{\mathrm H}$ and real $\Lambda$, or by inspecting the entries.
   - Finding the second vector is supported by goal 2's complement paragraph.

I found no gap in the other parts of the task: items 1 (modulus, quotient, eigenvalues of $R$), 2 (all parts) and 3 ($p,q,r$ and both proofs). Everything needed there is taught in this block or listed as prior knowledge.

## Call 2 · part A, the answer of call 1 and part B

## 1. Comparison with the official solution

I recomputed every official value independently. I found no mathematical error in the official solution, the rubric text or the step sums. The step weights sum to 20.00 (0.25 + 0.25 + 3.5 + 2 + 1.5 + 3.5 + 0.25 + 3.5 + 0.25 + 3.75 + 1.25). Each declared ceiling checks out: 20 − 3.5 + 0.25 = 16.75 for the roots, the inner-product pair, the eigenvectors and the unitary inverse, and 20 − 3.75 + 0.5 = 16.75 for the hermitian proofs.

| Item | My first solution | Official | Verdict |
|---|---|---|---|
| Modulus, quotient, check | $\sqrt{29}$, $(-1-17i)/10$, check $50-20i$ | identical | agree |
| Eigenvalues of $R$ | $3\pm 2i$ | identical | agree |
| $z^6=-64$ | base root $2i$; six roots $\pm 2i$, $\pm\sqrt3\pm i$ | base root $\sqrt3+i$; same six-element set | agree, different base root. Justification differs too: cubic factorisation $u^6-1=(u^3-1)(u^3+1)$ versus "$\le 6$ roots". |
| Lengths, orthogonality | 4, $\sqrt{11}$, $\mathbf x^{\mathrm H}\mathbf y=0$ | identical | agree |
| $c$ | $5i$ | $5i$ | agree (checked in both orders) |
| Eigenvectors of $R$ | $(5,1-2i)$ from row 1, $(5,1+2i)$ by conjugation | $(1+2i,1)$ from row 2, conjugate | agree. $(5,1-2i)=(1-2i)(1+2i,1)$. |
| $d$, $V^{-1}$, $\mathbf s$ | $-6+3i$; $V^{\mathrm H}$; $(6-i,\,5-6i)$ | identical | agree |
| $p,q,r$ | $4,\ 1-2i,\ -3i$ | identical | agree |
| Proofs | $\mathbf x^{\mathrm H}K\mathbf x$ real; $(\lambda_1-\lambda_2)\mathbf x^{\mathrm H}\mathbf y=0$ | same arguments | agree |
| $G$ | $\mathbf u_1=(1,3+2i)/\sqrt{14}$, $\mathbf u_2\propto(-3+2i,1)$, $G=\begin{bmatrix}-5&3-2i\\3+2i&7\end{bmatrix}$ | identical | agree |

For $G$, my displayed matrix was garbled in transcription. My entry computation (−5) and my checks (trace 2, determinant −48) fix the official $G$. I treat it as correct.

Task and rubric diverge in one place. The task fixes the order: an eigenvector for the eigenvalue with positive imaginary part, then the other one without elimination. The rubric says the order does not matter. That is lenient and consistent in outcome (see Findings).

## 2. My grade

- `cn-divide` 0.25.
- `cn-quadratic` 0.25.
- `cn-roots-why` 1.5 + 1.0 + 1.0 = 3.5. The "no further solutions" part is argued through the cubic factors, which counts as a "vollständige Faktorisierung".
- `cv-orth` 2.0.
- `cv-backward` 0.75 + 0.75 = 1.5.
- `cv-eigen` 1 + 1.25 + 0.75 + 0.5 = 3.5.
- `un-backward` 0.25.
- `un-inverse` 0.5 + 0.5 + 2.0 + 0.5 = 3.5.
- `he-define` 0.25.
- `he-orth` 1.75 + 2.0 = 3.75.
- `he-build` 0.5 + 0.5 + 0.25 = 1.25.

**Total: 20.00 of 20.** No cap applies, so a learner who followed the path and worked as I did passes.

## 3. Fair grading

### Probes per indispensable performance

For each performance I first apply the cap, then award the individual points.

**P1 `roots-of-z-as-family` (`cn-roots-why`)**
- *Core omitted.* The script has all other steps full (16.5) and the six correct roots as a bare list. It verifies only $z_0=\sqrt3+i$ ($z_0^3=8i$, $z_0^6=-64$).
  - The derivation is missing and "no more" is merely asserted, so the step cap is 0.25.
  - The 0.25 is earned as "belegte Vorarbeit". The verified single root does not establish the family or completeness.
  - Total 16.5 + 0.25 = **16.75**, below the pass mark and equal to the declared ceiling.
- *Valid different route.* $(z^3)^2=-64$ gives $z^3=\pm 8i$. The roots $-2i$ and $2i$ times the three cube roots of unity give the same six numbers. Derivation 1.5, solves 1.0, no more 1.0 (the taught count of three cube roots). The step scores 3.5, total **20**.
- *Small slip.* The script writes $z_0w^2=-\sqrt3-i$ instead of $-\sqrt3+i$, so the list has a duplicate and a gap. The generic argument $(z_0w^k)^6=-64$ and $z=z_0w^k$ is intact.
  - The slip costs at most 0.5, so the step scores 3.0 and the total is **19.5**. No cap is triggered.

**P2 `complex-inner-products` (`cv-orth`, `cv-backward`)**
- *Core omitted.* The script has correct $\|\mathbf x\|=4$ and $\|\mathbf y\|=\sqrt{11}$, a bare "orthogonal" and a bare $c=5i$. It uses the complex inner product elsewhere, in `un-backward` and in `he-build`. All other steps are full (16.5).
  - The shared cap applies first: neither application is evaluated, so the two steps together are at most 0.25.
  - The 0.25 is earned once for the correct lengths, giving total **16.75**.
  - The use of the inner product in other items does not count, because the cap text restricts "Anwendung" to $\mathbf x,\mathbf y$ and to the equation for $c$.
- *Bypass attempt.* A script that tests only $\|\mathbf x+\mathbf y\|^2=27=16+11$ gets the cap, correctly. In $\mathbf C$ that equality only gives $\operatorname{Re}\,\mathbf x^{\mathrm H}\mathbf y=0$.
- *Valid different route.* $\mathbf y^{\mathrm H}\mathbf x$ and $(1-3i)(2+i)+(1+i)c=0$ (rubric-listed) score 2.0 + 1.5, total **20**.
- *Small slip.* The script writes $(1-i)(1+2i)=3-i$, so the sum is $-2i$ and it concludes "not orthogonal".
  - `cv-orth` scores lengths 0.5 + setup 0.5 + evaluation 0 (slip cost 0.5) + own conclusion 0.5 = 1.5.
  - `cv-backward` is unchanged at 1.5, so the total is **19.5**.

**P3 `complex-eigenvectors` (`cv-eigen`)**
- *Core omitted.* The script has correct eigenvalues and bare vectors $(1\pm2i,1)$ with no setup or probe. All other steps are full (16.5).
  - No belegter Eigenvektor, so the step cap is 0.25.
  - A usable setup, such as writing $R-(3+2i)I$ with concrete entries, earns 0.25 once. Total **16.75**.
  - A correct vector with a shown probe $R\mathbf f=(3+2i)\mathbf f$ is "belegt". That would establish the core, and the rubric then correctly gives full credit.
- *Valid different route.* The vector $(5,1-2i)$ from row 1 with a probe, and its conjugate for the other eigenvalue, score 3.5, total **20**. Starting from $3-2i$ and conjugating is also credited by the rubric.
- *Small slip.* The $(2,2)$ entry of $R-\lambda I$ is written $-1+2i$, so the vector $(1-2i,1)$ is taken for $3+2i$.
  - Setup 1 − 0.5 = 0.5, vector 1.25 (follows from the own matrix), second vector by conjugation 0.75 + 0.5. Step 3.0, total **19.5**.
  - The labels end up swapped but the set of vectors is right.

**P4 `unitary-inverse-applied` (`un-inverse`)**
- *Core omitted.* The script has the correct $d$ (0.25), a bare correct $V^{-1}$ with no unitarity remark, a bare correct $\mathbf s$ and a correct probe $V\mathbf s=(7,7i)$. All other steps are full (16.5).
  - The reason from unitarity is missing, so the step cap is 0.25. A correct inverse as "Vorarbeit" earns it once.
  - The probe, which would otherwise carry 0.5, is capped away. Total **16.75**.
  - A bare result shows nothing about the method. Had the script displayed $V^{\mathrm H}V=I$, that would count as the "Hinweis" and the reason would be shown.
- *Valid different route.* $s_k=\mathbf u_k^{\mathrm H}\mathbf b$ with $V^{-1}=V^{\mathrm H}$ written out scores 3.5, total **20**. Without the matrix written, the task's "mit allen Einträgen" makes the cap fair.
- *Small slip.* The $(2,2)$ entry of $V^{-1}$ is left unconjugated ($-6+3i$).
  - Reason 0.5; entries 0.5 − 0.5 = 0; components 2.0 (own inverse, $\mathbf s_2=-1-6i$, consequent).
  - The probe fails, so it scores 0 and the step is 2.5. Total **19.0** (19.5 if a failed probe is credited as a correctly continued consequence). No cap is triggered.

**P5 `hermitian-proofs` (`he-orth`)**
- *Core omitted.* The script has correct $p,q,r$, the theorem cited, a check on an example, and a correct $G$. All other steps are full (16.25).
  - Examples and citations are not proofs, so the step is capped.
  - Usable prep earns 0.25. Total **16.5**, or 16.75 if prep counts once per proof (see Findings).
  - The declared 16.75 is exactly attainable only by a script that has one complete proof (cap 0.5).
- *Valid different route.* The quotient route for real eigenvalues plus the standard orthogonality proof scores 1.75 + 2.0, total **20**.
- *Small slip.* One line writes $K^{\mathrm T}=K$ where $K^{\mathrm H}=K$ is meant; the proof is otherwise sound. Cost 0.5, step 3.25, total **19.5**.

### Fair grading (a), (b), (c)

- **(a) Valid alternatives.**
  - I found no correct method that a grader following the step texts penalizes, apart from the roots ambiguity below.
  - The rubric names the reverse inner-product order, the quotient proof, a $G$ built from unknown entries, any starting eigenvalue and any equivalent derivation. It also credits a probe-verified vector.
  - The polarization/Pythagoras test is rightly not credited, because the task prescribes the complex inner product.
- **(b) Small errors.** They cost at most 0.5 in the step where they arise, and the rubric states that they do not trigger a cap. The probes above (all passing, 19.0 to 19.5) confirm this.
- **(c) Omission.** No script can pass with an indispensable performance missing: all ceilings are at most 16.75. Each of the three goals has a performance whose omission fails: goal 1 `cn-roots-why`; goal 2 the three performances; goal 3 `he-orth`.

## 4. Gaps again

Part B does not need anything beyond what the first-answer gap list found, except for two additions.

1. **n = 6 roots of unity.** The path never works the case $n=6$. The model solution takes $w=(1+i\sqrt3)/2$ without derivation. The $n=3$ factorisation route is available, so the closing task is walkable (I walked it).
2. **"No more" step.** The path asserts the count of $z^n=1$ without proof and never states the reverse step for $z^n=c$. The rubric's alternative additionally uses "a degree-6 equation has at most six solutions", which the path does not state in general. The main route via $(z/z_0)^6=1$ does not need it.
3. **Constructing $G$.** The first-answer gap 3 is closed. The rubric and model solution use only goal 2's complement paragraph and goal 3's decomposition, both taught.
4. **Dropped.** Nothing else in the official solution or rubric uses untaught material. The hermitian proofs reuse goal 3's text almost verbatim.

## 5. Cards

All four cards are mathematically correct and consistent with the path.
- Card 1: division by $\bar w$, $z\bar z=|z|^2$, $|zw|=|z||w|$.
- Card 2: $n=3,4,8$ values and $\bar w=w^{n-1}$ are right. $e^{2\pi i/n}$ is used only as a name, exactly as in goal 1.
- Card 3: $U^{-1}=U^{\mathrm H}$, length preservation and $|\lambda|=1$.
- Card 4: the chain $\lambda_1\mathbf x^{\mathrm H}\mathbf y=\mathbf x^{\mathrm H}A\mathbf y=\lambda_2\mathbf x^{\mathrm H}\mathbf y$ is correct. The spectral theorem is flagged "ohne Beweis".

The supplied part B gives no origin or release data for the cards. Card 3 draws on goals 1 and 2, and card 4 on goals 2 and 3. I cannot check that they are deferred until every origin is available, and I do not assume they are shown early.

## Findings

- **listed (E)** · step `cn-roots-why` · A script lists the six roots bare, verifies each by direct sixth power and cites "at most six solutions". The rubric text supports either the cap of 0.25 ("nur behauptet") or the full 3.5 ("gleichwertige Herleitung", "sechs verschiedene Lösungen belegt"). The pass/fail swing is 16.75 versus 20. · Reason for the label: the task says "Leite sie … her" and the step has a separately scored derivation part with an explicit missing-part cap, so a careful grader applies the cap; the "belegt" clause is stated for completeness only.
- **listed (E)** · indispensable performance `hermitian-proofs` / step `he-orth` · The declared partial 0.5 (ceiling 16.75) is reachable by a script with one complete proof. "brauchbare Vorarbeit 0,25" counted once gives 0.25 and ceiling 16.5 for a script with neither proof. Counted per proof, a script with both proofs begun but not concluded reaches 0.5. · Reason for the label: both readings stay below 17, so no script is graded wrongly.
- **listed (E)** · step `cv-eigen` · "Gewertet wird mit den selbst angegebenen Eigenwerten" conflicts with the performance "nichtreeller Eigenwert". A slip in $\det R$ gives real own eigenvalues, for which no eigenvector exists. A vector read off from one row without a probe could be graded "bestimmt" (about 3.0 of 3.5, total about 19.25) with no complex eigenvector ever found. · Reason for the label: a correctly continued computation with a non-eigenvalue yields only the zero vector, "belegt" and the no-cap rule for consequential errors let a careful grader refuse the credit, and a second independent error is needed to reach that script.
- **listed (E)** · step `un-inverse` · "allein durch Elimination oder Determinanten bestimmte Inverse" versus the task's "ohne Elimination und ohne Determinanten". A script that computes $V^{-1}$ with the $2\times2$ formula and adds "V unitär" is not caught by "allein", and the hint "V unitär" suffices for the 0.5 reason. · Reason for the label: the result is still $V^{\mathrm H}$ with the unitarity fact stated, and a grader who sees the determinant work can apply the task's ban, so no wrong result is forced.
- **listed (E)** · steps `cn-divide`, `cn-quadratic`, `un-backward`, `he-define` · Each step is worth 0.25 and lists several deliverables (for `cn-divide`: $|z_1|$, quotient, check) with no split. A script on the boundary, losing 3.0 elsewhere, scores 17.0 or 16.75 depending on whether a missing check earns 0 or 0.25. · Reason for the label: only a contrived boundary script is affected, and "Teilpunkte nur soweit das Kriterium sie zulässt" lets a careful grader read the step as all-or-nothing.
- **note** · step `cv-eigen` / closing task item 2 · The task fixes the eigenvalue with positive imaginary part for the elimination and the other for the conjugation. The rubric credits either start. · Reason for the label: both orders deliver the same pair of vectors and are credited, so no wrong result follows.
- **note** · goals "Mit komplexen Zahlen rechnen" and the rubric's `cn-roots-why` · The path never works $n=6$ and never states the "no further solutions" step for $z^n=c$. The rubric's alternative also uses the "at most $n$ roots" fact, which is not taught in general. · Reason for the label: the closing task stays walkable through the taught $n=3$ case and the stated count of $z^n=1$.
- **note** · scoring distribution · A script can omit `he-build`, `he-define`, `cn-divide` and `un-backward` entirely (−2.0) and still score 18.0. The decomposition $A=U\Lambda U^{\mathrm H}$ and complex division are therefore not enforced. · Reason for the label: a distribution of points, since each goal still has a performance whose omission fails.
- **note** · cards · No card covers complex eigenvectors of a real matrix or the family $z_0w^k$ for $z^n=c$, although both are indispensable performances. · Reason for the label: the cards are correct and consistent with the path; this is a coverage wish.
- **note** · cards 3 and 4 · Part B gives no origin or release data for cards whose content draws on goals 1+2 and 2+3, so a deferred release cannot be checked. · Reason for the label: the card contents are correct, and the missing information is not part of the supplied materials.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1 (complex numbers).** The definitions, the formula for multiplication, the powers of $i$ and the division formula match in both editions. Completing the square gives $\lambda=-\tfrac p2\pm di$ in both. The statements on $z^n=1$ agree in the following points:
- $w$ is the first root counterclockwise for $n>1$ and $w=1$ for $n=1$.
- $\bar w=w^{n-1}$.
- The powers are checked by multiplication.
- $z^4=-4$ has the roots $1+i,\,-1+i,\,-1-i,\,1-i$.

Recomputed worked examples, identical in both:
- $z+2\bar z=6-i$ gives $3a-bi=6-i$ and $z=2+i$.
- $z/w=(-5+14i)/17$, and the check gives $51+34i=17(3+2i)$.
- $|zw|=\sqrt{221}$.
- $(\lambda-3)^2=-25$.
- $w=(1+i)/\sqrt2$ has $w^8=1$ and $\bar w=w^7$.

In the measurement paragraph, $s=-4$, $p=13$ gives $-2\pm3i$ in both. The fourth-power reading gives $1$ for even $k$ and $-1$ for odd $k$, four marks per reading, with the exponent test modulo 8. The image and the four lecture time stamps match.

**Goal 2 (complex vectors, unitary matrices).**
- **Basic definitions and rules.** The $\mathbf z^{\mathrm T}\mathbf z$ counterexample gives 0 versus 26 in both. The conjugation placement and the factor rules $c$ and $\bar c$ match. The projection formula and the order warning match.
- **Eigenvectors and unitarity.** The quarter-turn eigenvectors and the decomposition of $(1,0)$ match. The unitary statements and the eigenvalues $\tfrac35\pm\tfrac45i$ match.
- **Worked examples** (all identical in both):
  - $\|\mathbf x\|^2=\|\mathbf y\|^2=15$, $\mathbf x^{\mathrm H}\mathbf y=0$ and $\mathbf x^{\mathrm T}\mathbf y=14$.
  - The projection yields $5+5i$ and $6$.
  - $M$ has trace 4 and determinant 13, with eigenvector $(2,-1-3i)$ and inner product $-4-6i$.
  - $V$ has squared lengths 1 and 1 and $V^{-1}=V^{\mathrm H}$, with eigenvalues $\tfrac15\pm\tfrac{2\sqrt6}5i$.
- **Completing a unitary matrix.** $\eta\mathbf v$ with $|\eta|=1$ in both.

The image and lecture links match.

**Goal 3 (Hermitian matrices).** The definitions, the real $\mathbf x^{\mathrm H}A\mathbf x$, the real-eigenvalue proof, the orthogonality proof, the imaginary-eigenvalue remark and the $(1,0),(1,1)$ warning match. $H$ gives the characteristic polynomial $\lambda^2-3\lambda-28$ in both. The eigenvectors, the norms 11 and 110 and the decomposition $\tfrac1{11}[66,\,11\mp33i,\,-33]$ match. $\mathbf z^{\mathrm H}H\mathbf z=1$ in both. In the energy paragraph, $\operatorname{Im}b=-\operatorname{Im}a$, $\operatorname{Re}b=\operatorname{Re}a$ and $b=\bar a$ match, as does the positive-eigenvalue conclusion. The image and links match.

**Prior knowledge (all 52 goals).** I recomputed every worked example and found the same values in both editions. A sample of what I rechecked:
- The LU factors, and the entry $-7$ of $E_{32}E_{31}E_{21}$.
- $PA=LU$ for $B$ with $PB$ rows 1, 3, 2.
- The plane intersection direction $(1,-5,-3)$.
- Both nullspace examples.
- Rank at $h=6$.
- The special solutions $(-1,1,1,0)$ and $(-5,-2,0,1)$.
- The determinant examples $-24$, $-126$, $-28$, $7-2h$ and $D_n=2^{n+1}-1$.
- The eigenvalue examples, the trace/determinant examples, and the matrices $H$ and $N$.
- The symmetric $A$ with eigenvalues 56 and 3, and $B$ with eigenvalues 2, 2 and 24.
- $A^{-1}=P_1/56+P_2/3$, and $3P-2(I-P)$ sending $(1,0,0)$ to $(-\tfrac13,\tfrac53,\tfrac53)$.

I found no differing sign, number or condition.

**Closing task.** The data of items 1–3 match: $z_1,z_2$, $R$, $z^6=-64$, $\mathbf x,\mathbf y$, $(2+i,c)$ against $(1+3i,1-i)$, $V$ with $\mathbf s$ for $(7,7i)$, $K$, and $G$ with eigenvalues $8,-6$ and eigenvector $(1,3+2i)$. The slip rule (at most 0.5, only in its own step, follow-through, maintained error) matches.

**Model solution.** The values match in both editions:
- $|z_1|=\sqrt{29}$ and $z_1/z_2=(-1-17i)/10$. The check gives $50-20i$.
- $R$ has trace 6 and determinant 13, so the eigenvalues are $3\pm2i$.
- The six roots are $\pm(\sqrt3+i)$, $\pm2i$, $\pm(\sqrt3-i)$.
- $\|\mathbf x\|=4$, $\|\mathbf y\|=\sqrt{11}$, $\mathbf x^{\mathrm H}\mathbf y=0$ and $\mathbf x^{\mathrm T}\mathbf y=-6$.
- $c=5i$, via $\bar c=-5i$.
- $\mathbf f=(1+2i,1)$ and $\bar{\mathbf f}$.
- $d=-6+3i$, with squared lengths $49/49$.
- $\mathbf s=(6-i,5-6i)$ and $V\mathbf s=(7,7i)$.
- $p=4$, $q=1-2i$, $r=-3i$.
- $(-3+2i,1)$ with squared length 14, and $G=\begin{bmatrix}-5&3-2i\\3+2i&7\end{bmatrix}$.

**Scoring rules and point checks** (identical in both editions):

| Step | Points | Breakdown / cap |
|---|---|---|
| `cn-divide` | 0.25 | |
| `cn-quadratic` | 0.25 | |
| `cn-roots-why` | 3.5 | 1.5+1+1; cap 0.25 if a part is missing or merely asserted |
| `cv-orth` | 2 | 4×0.5; shared cap 0.25 with `cv-backward` |
| `cv-backward` | 1.5 | 0.75+0.75; $c=4-3i$ without conjugation earns 0; checked $(1-7i)/(1-i)=4-3i$ |
| `cv-eigen` | 3.5 | 1+1.25+0.75+0.5; cap 0.25 |
| `un-backward` | 0.25 | |
| `un-inverse` | 3.5 | 0.5+0.5+2×(0.5+0.5)+0.5; cap 0.25 |
| `he-define` | 0.25 | |
| `he-orth` | 3.75 | 1.75 (0.5+0.75+0.5) + 2 (0.5+1+0.5); cap 0.5 |
| `he-build` | 1.25 | 0.5+0.5+0.25 |

- **Total.** The steps sum to 20 in both editions.
- **Pass rule.** The pass mark is 17 and the total is capped at 16.75 when an indispensable performance is missing, in both editions.
- **Indispensable performances.** There are five, with the same step mappings. The recomputed ceilings are $20-3.5+0.25$, $20-3.5+0.25$, $20-3.5+0.25$, $20-3.5+0.25$ and $20-3.75+0.5$. All equal 16.75 in both editions.
- **Scenarios compared.** An omitted performance gives the same cap in both editions. A correct alternative earns the same credit in both editions. A minor slip costs at most 0.5, only in its own step, in both.

**Cards (4).** Division and absolute value, $z^n=1$ (including the $n=3,4,8$ values of $w$ and the $n=1$ case), unitary matrices, and the Hermitian proof. All four match in formulas and conditions.

The only wording difference outside the content is the translated title of Part III, which is a heading, not learning or grading content.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:aecf107d3cc7e32dadb061e5208b4475fd208477018b6bd86936e4e365ffef3e`, priorKnowledgeSha256 `sha256:f1ff525f54a3de0271529dec06329d2bfd1de84f61c299d34ab1af851fec04fc`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
