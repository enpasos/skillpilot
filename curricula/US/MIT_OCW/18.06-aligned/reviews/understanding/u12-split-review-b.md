# Reader B review of the positive-definiteness split

**What was read.** On 18 December 2026, Codex (GPT-6.2 Astra), independent of the building session, read both language editions of `567c2eec` and `0f09b12e`, the former combined goal on `origin/main`, the relevant prerequisite chains, and the task, solutions, scoring and coverage of `77427ccb`. I wrote out solutions to all four transfer prompts before opening the expected performances. The SHA-256 digests below were computed with `sha256sum`.

| File judged | SHA-256 |
|---|---|
| `curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` in the worktree | `ede61b6e030705e4429379d4317f6ff6cec4aad8e07da50d3a23ac2dba889280` |
| Same catalog at `origin/main` | `5506562eefc8350b70b018f4951b6021d168df3b5f2fd984e7a30c8f7d4c5f02` |
| `la-befunde/lesungen/transfer-prompt-only.md` | `3a984c51fdc97e5d82c7da98623b72f0bea67a729ad25b453121988d87a96703` |
| `la-befunde/lesungen/transfer-expected.json` | `b404656295f103f925787e62fb5ba5895ca7025c20ffea1f8afebbd2ca5c8e70` |

## Verdicts

| Goal | D · Description | A · Atomicity | P · Transfer evidence |
|---|---|---|---|
| `567c2eec` · Test a symmetric matrix | Not confirmed. The unqualified square representation fails for indefinite forms, and the calculus aside uses unprepared concepts. | Not confirmed as drafted. The goal is atomic, but its rationale gives an incomplete account of how positive definiteness can fail. | Not confirmed. The numerical answers agree, but one case reproduces the worked example’s decisions, and the profile admits an insufficient witness. |
| `0f09b12e` · Explain positivity of constructed matrices | Not confirmed under the stated bilingual and prerequisite requirements. The examples calculate correctly. The English sum claim lacks the German qualification, and the stacking argument invokes an unprepared method by name. | Confirmed. Gram matrices, sums and inverses support one assessable competence: deducing positivity from how a matrix was constructed. | Not confirmed. Both cases belong here and have correct numerical answers. The general expectation omits a sign hypothesis, and the inverse answer key treats the requested energy proof as optional. |

## Findings

1. **`567c2eec` · A and P · certain.** The atomicity rationale says that a null direction or a pair of opposite signs are the two ways positive definiteness fails. The goal’s own matrix $\begin{pmatrix}-5&2\\2&-4\end{pmatrix}$ disproves that claim. Its form is $-5(x-2y/5)^2-16y^2/5$, strictly negative away from zero. It has neither kind of witness listed. Conversely, the profile’s statement that a null direction witnesses the semidefinite case is insufficient on its own. The indefinite form $x^2-y^2$ vanishes at $(1,1)$. Use the exact negation of the defining test: one nonzero $x$ with $x^{\mathrm T}Ax\leq0$ disproves positive definiteness. To establish **singular positive semidefiniteness**, also prove nonnegativity for every vector. To establish **indefiniteness**, exhibit values of both signs. The goal itself can retain its present scope.

2. **`567c2eec` · D and P · certain.** Both descriptions promise a “sum of squares,” and the three-dimensional prompt asks for one across the entire parameter family. Below the threshold the form takes a negative value, so a sum of real squares is impossible. The worked mathematics is correct. Ask for a **weighted sum of squares**, allowing negative or zero coefficients, in both languages. In the description’s statement about leading minors being products of the first pivots, carry over the no-row-exchange condition explicitly. For example, $\begin{pmatrix}0&1\\1&0\end{pmatrix}$ has determinant $-1$ and requires an initial exchange for ordinary elimination.

3. **`567c2eec` · P, freshness · likely.** The goal already works through $2x^2-8xy+ty^2$ by setting $y=1$, locating the minimum, finding the boundary line and giving two sign witnesses below the boundary. The first transfer case changes the coefficients but repeats every one of those decisions in the same order. It is valid practice, but I would count only the three-dimensional case toward the profile’s requirement for two independent transfers. A replacement could give the measured minimum and its location on $y=1$ and ask the learner to recover an unknown cross coefficient and parameter, then justify the definiteness of the recovered form.

4. **`0f09b12e` · P, sums · certain.** In both languages the expectation says that a sum of energies vanishes only where every term vanishes. This requires nonnegative summands. For $I$ and $-I$, the sum vanishes everywhere and neither summand vanishes on a nonzero vector. The focus text also says that sums of nonnegative energies “stay positive,” although two positive semidefinite matrices can share a nontrivial kernel. State the condition in both places: for positive semidefinite summands the sum is nonnegative, and it is positive definite exactly when their kernels intersect only at zero. This also supplies the general rule promised by the description, which works it out explicitly for Gram summands.

5. **`0f09b12e` · P, inverse and failure witness · certain.** The fourth prompt requires a justification with $x^{\mathrm T}Mx$ for **each** decision. The key presents reciprocal eigenvalues as a sufficient answer for the inverse and the energy calculation as an alternative. Require the energy calculation for this prompt. With $u=S^{-1}x$, nonzero $x$ gives nonzero $u$ and $x^{\mathrm T}S^{-1}x=u^{\mathrm T}Su>0$. This short proof would also connect the description to its atomicity rationale. In the same prompt, explicitly request a **nonzero** vector of energy at most zero. As written, the zero vector meets that instruction for every matrix.

6. **`567c2eec` and `0f09b12e` · D, preparation · certain about the graph.** The calculus statement in `567c2eec` is correct, but twice continuous differentiability and the matrix of second partial derivatives are neither defined there nor covered by its transitive prerequisites. The text itself says that all required minima can be found by completing the square. Moving the calculus aside out of the assessed description resolves the gap. In `0f09b12e`, the stacked Gram identity is correct, but the text invokes block multiplication, whose own goal `2110ccc4` is outside the prerequisite chain. A local explanation suffices: for $T=\begin{bmatrix}B\\C\end{bmatrix}$, the entries of $Tx$ are those of $Bx$ followed by those of $Cx$, so $\|Tx\|^2=\|Bx\|^2+\|Cx\|^2$. No additional graph edge is needed for that argument.

7. **`0f09b12e` · D, bilingual qualification · certain.** German says the eigenvalues and pivots of $A+B$ cannot *in general* be read from those of the summands. English drops “in general.” The qualifier matters, as the prerequisite `c2fc0019` already explains for $A+cI$. For positive diagonal matrices even their pivots add entry by entry. Restore “in general” in English.

## Independent transfer calculations

| Goal and case | Calculation and comparison with the expected performance |
|---|---|
| `567c2eec` · Energy on a line | $q=(2x+y)^2+(t-1)y^2$. On $y=1$ the unique minimum is $t-1$ at $x=-1/2$. The form is positive definite for $t>1$. At $t=1$ it is nonnegative with zero set $\operatorname{span}\{(-1,2)\}$. Below $1$, the vectors $(1,0)$ and $(-1,2)$ give $4$ and $4(t-1)$. Both keys agree. |
| `567c2eec` · Three-dimensional family | The leading minors are $2,3,3s-2$. The energy is $2(x_1-x_2/2)^2+\tfrac32(x_2-2x_3/3)^2+(s-\tfrac23)x_3^2$. It is positive definite exactly for $s>2/3$. At equality the zero set is $\operatorname{span}\{(1,2,3)\}$. Below it, that generator gives $9s-6<0$ and $e_1$ gives $2$. For the separate matrix $P$, $\det P=(1-4)(-1)=3$, but $e_3$ gives $-1$. The key’s alternative $(1,-1,0)$ gives $-2$. This is a fresh testing case, with no Gram construction involved. |
| `0f09b12e` · Repair a Gram matrix | On the kernel, the first row forces $x_1=-2x_2$ and the second gives $(t-4)x_2=0$. Thus $A(t)^{\mathrm T}A(t)$ is positive definite exactly for $t\ne4$. At $4$ the kernel is spanned by $(2,-1)$. The extra rows $(1,2)$ and $(1,1)$ take values $0$ and $1$ on that generator. Only the second makes the common kernel trivial. Both keys agree. Finding the exceptional parameter adds a decision beyond the fixed repair example in the goal. |
| `0f09b12e` · Sums, difference and inverse | Write $E=x_1^2+(2x_1+x_2)^2$ and $R=(x_1-2x_2)^2$. For $x\ne0$, both $E+R$ and $3E+2R$ are positive. At $e_2$, $E-R=1-4=-3$. The inverse is positive definite by the substitution in finding 5. Direct inversion gives $\begin{pmatrix}1&-2\\-2&5\end{pmatrix}$. Both keys give these results. The weighted sum and subtraction make this a fresh construction case. |

All four German and English prompts ask for the same mathematical work. The wording and evidence defects identified above affect both editions unless stated otherwise.

## Split, prerequisites and closing task

**The content of the split is preserved.** Compared with `567c2eec` on `origin/main`, the four tests, pivot and square arguments, boundary behaviour, and testing examples remain together. The Gram identity, rank condition, sums, inverse, stacked measurements and construction examples moved together to `0f09b12e`. I found no lost construction and no duplicated assessment demand. The energy definition is legitimately used in both. Both German descriptions begin with “Die lernende Person kann,” and the catalog formulas use TeX delimiters. As numerical cross-checks, the testing example has characteristic polynomial $(\lambda-56)(\lambda-3)$ and pivots $7,24$. The three-dimensional example has leading minors $4,8,20$. The construction example gives $\det(G^{\mathrm T}G)=26$ and $\|G(1,-3)\|^2=1+1+49=51$.

**The changed prerequisite edges are appropriate and nonredundant.** `0f09b12e` uses the strict energy test from `567c2eec`. Through `4603a52f`, the chain reaches `afbf9b2c` for an orthonormal eigenbasis and `c2fc0019` for spectral shifts. It also reaches `0d15a74e`, which explicitly equates independent columns with a trivial kernel and full column rank, and `34155562`, which defines the nullspace. `dc750adf` uses the Gram energy and its zero space, so its edge to `0f09b12e` is appropriate. `3a806116` uses the signs of the original form and the eigendirections of a symmetric matrix, so its edges to `567c2eec` and `68878913` are appropriate. Neither downstream goal reaches its indicated positivity prerequisite through `68878913`.

**`77427ccb` examines all three goals listed in `coveredGoalIds`.** The task and worked solutions agree across languages.

| Part | Goal | Independently checked evidence | Points |
|---|---|---|---:|
| 1 | `567c2eec` | $\det V=-6$. For $W$, the first leading minor is $-4$ despite $\det W=8$. For $K_c$, the minors are $1,6,6c-1$. At $c=2$ the square weights are $1,6,11/6$. At $c=1/6$ the kernel is $\operatorname{span}\{(3,-1,6)\}$ and the two remaining squares prove nonnegativity. The planar form gives $-10$ at $(-4,1)$. | 6 |
| 2 | `0f09b12e` | $A^{\mathrm T}A=\begin{pmatrix}19&19\\19&33\end{pmatrix}$. The exceptional value for $B_k$ is $k=6$. Its kernel generator $(5,-2)$ gives shifted energy $29c$, while $C(5,-2)=-4$ proves that the extra row removes the null direction. The identity shift requires $c>0$, and $M^{-1}-cI$ requires $c<1/9$. | 4.75 |
| 3 | `3a806116` | $E$ has eigenvalues $30,4$ along $(1,5),(5,-1)$. The longer axis ends at $\pm(5,-1)/(2\sqrt{26})$. At level four the semiaxes are $2/\sqrt{30}$ and $1$. The reverse construction gives $F=\tfrac1{53}\begin{pmatrix}232&70\\70&457\end{pmatrix}$. The stated direction for $H$ gives $-312$, and the circle condition is $R=aI$ with $a>0$. | 9.25 |

The scores total $20$, with $17$ required. Omitting either split goal entirely caps the score at $14$ or $15.25$, respectively. Passing therefore requires evidence for both goals. It does not certify every subpart separately. For example, the inverse item accounts for $0.25$ points.

## Small wording suggestions

- **`567c2eec` · certain.** In the singular positive semidefinite case, at least one eigenvalue **is** zero. Replace “can be” and “können” with that direct statement.
- **`567c2eec` / `77427ccb` · certain.** The explanation alternates between “no second pivot” and “last pivot zero.” Calling the latter a *zero final diagonal entry after elimination* keeps the convention consistent while preserving the weighted-square calculation.
- **`0f09b12e` · certain.** Use “positive semidefinite” wherever the sum argument relies on nonnegativity. The shorter “semidefinite” can also describe a negative semidefinite matrix.

Result: not confirmed