# Reader A · Positive definiteness in the Linear Algebra course

**What was read.** On 18 December 2026, Codex (GPT-6.2 Astra), independent of the building session, read both language editions of `567c2eec` and `0f09b12e`, their relevant prerequisite paths, the old combined goal, the dependent goals `3a806116` and `dc750adf`, and the prompts, solutions, scoring and coverage of `77427ccb`. I solved the four transfer prompts before opening the drafted expectations. The SHA-256 digests computed with `sha256sum` were as follows.

| File judged | SHA-256 |
|---|---|
| `curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` in the worktree | `ede61b6e030705e4429379d4317f6ff6cec4aad8e07da50d3a23ac2dba889280` |
| Same catalog from `origin/main`, for the old `567c2eec` | `5506562eefc8350b70b018f4951b6021d168df3b5f2fd984e7a30c8f7d4c5f02` |
| `la-befunde/lesungen/transfer-prompt-only.md` | `3a984c51fdc97e5d82c7da98623b72f0bea67a729ad25b453121988d87a96703` |
| `la-befunde/lesungen/transfer-expected.json` | `b404656295f103f925787e62fb5ba5895ca7025c20ffea1f8afebbd2ca5c8e70` |

**The split preserves the old content and gives each goal a distinct assessable competence.** Part 1 of the closing task examines testing a given form. Part 2 examines deriving positivity from how a matrix was constructed. The blocking findings concern statements in the descriptions and evidence profiles, including two claims for which the course’s own examples supply counterexamples.

| Goal | D · Description | A · Atomicity | P · Transfer evidence |
|---|---|---|---|
| `567c2eec` | Revise the scope of the square decomposition and the calculus aside. | One competence. Revise the drafted reason’s exhaustive claim about failure. | Revise the semidefinite witness and the \(3\times3\) prompt. The first case also closely follows a worked example. |
| `0f09b12e` | Revise the English sign condition and explain the stacked-matrix step locally. | One competence. Align the drafted energy argument for the inverse with the teaching. | Both cases supply fresh applications. Revise the general sum rule and the accepted justification for the inverse. |

## Findings that affect the reading

1. **`567c2eec` · A and P · certain.** The atomicity reason says that a null direction and a pair of opposite signs are the two ways positive definiteness fails. The goal’s own matrix with rows \((-5,2),(2,-4)\) is negative definite. Its first pivot is \(-5\), its determinant is \(16\), and its second pivot is \(-16/5\). It has neither kind of witness listed. Conversely, one zero-energy direction cannot establish positive semidefiniteness. Even a genuine kernel vector occurs in the indefinite matrix \(\operatorname{diag}(1,-1,0)\). Use the exhaustive failure condition «some \(x\ne0\) has \(x^{\mathrm T}Ax\le0\)». For the singular positive-semidefinite classification, require both nonnegativity on every vector and a nonzero zero-energy vector. For indefiniteness, require a vector of each sign.

2. **`567c2eec` · D and P · certain.** The goal promises a “sum of squares”, and the \(3\times3\) transfer prompt asks for one across the family. For \(s<2/3\), the form takes the negative value \(9s-6\). A sum of real squares cannot do that. The expected formula is correct because its last **coefficient** becomes negative. Ask for a *weighted sum of squares with the signs of its coefficients shown* in both languages. In the description, also qualify the identification of leading minors with successive pivot products by requiring that elimination reaches the corresponding step without a row exchange.

3. **`567c2eec` · D · certain.** The Hessian minimum test is mathematically correct, but it uses continuous second differentiability and first and second partial derivatives. The goal and its prerequisite chain do not introduce these concepts. The task itself explicitly uses no derivatives. Moving the calculus observation outside the assessed description, or giving it a self-contained explanation, would close this gap without changing the linear-algebra prerequisites.

4. **`567c2eec` · P, freshness · likely.** The first prompt changes the coefficients of the description’s worked family \(2(x-2y)^2+(t-8)y^2\), but retains the line \(y=1\), the minimizer, the boundary line, and the same two choices of sign witness after rescaling. The measurement wording introduces no new decision. I would count it as practice, but not as one of two independent transfer demonstrations. Asking the learner to infer a coefficient from a measured minimum would change the reasoning. The \(3\times3\) family does supply fresh transfer through a parameter-dependent third pivot and the comparison with \(P\).

5. **`0f09b12e` · D and P · certain.** The drafted expectation says that a sum of energies vanishes only where all its terms vanish. This requires nonnegative summands. The energies of \(I\) and \(-I\) cancel on every vector. The sums case’s `understandingFocus` also says that sums of nonnegative energies stay *positive*, which overlooks a shared null direction. State the precise rule in both places. For positive-semidefinite summands the sum is nonnegative, and it is positive definite exactly when their kernels intersect only at zero. In the English description, change “one of the two is only semidefinite” to “one is positive definite and the other is positive semidefinite”, matching the German condition.

6. **`0f09b12e` · A and P, inverse · certain.** The drafted atomicity reason includes the inverse under one energy argument. The description teaches the valid reciprocal-eigenvalue proof, while the transfer prompt explicitly requires a justification with \(x^{\mathrm T}Mx\). The expected answer presents the required energy proof as an alternative, so its first offered proof does not satisfy the prompt on its own. Add the short bridge to the description and require it, or an equivalent quadratic-form proof, for this prompt. With \(y=S^{-1}x\ne0\), symmetry gives \(x^{\mathrm T}S^{-1}x=y^{\mathrm T}Sy>0\). The reciprocal-eigenvalue proof remains valid for the general goal.

7. **`0f09b12e` · D, prerequisite coverage · certain.** The text invokes block multiplication. The course teaches it at `2110ccc4`, outside this goal’s prerequisite chain. The one identity needed here can be explained locally. For the stacked matrix \(D\), the vector \(Dx\) consists of \(Bx\) followed by \(Cx\), so \(\|Dx\|^2=\|Bx\|^2+\|Cx\|^2\). This establishes the claimed energy identity using prerequisites already present.

## Independent transfer solutions

| Goal and case | Calculation and comparison with the expected performance |
|---|---|
| `567c2eec` · Energy on a line | \(q=(2x+y)^2+(t-1)y^2\). On \(y=1\), the minimum is \(t-1\) at \((-1/2,1)\). The form is positive definite for \(t>1\). At \(t=1\) it is nonnegative with zero set \(\operatorname{span}((-1,2))\). For \(t<1\), \((1,0)\) gives \(4\) and \((-1,2)\) gives \(4(t-1)<0\). Both expected answers agree. |
| `567c2eec` · Three-dimensional family | The leading minors are \(2,3,3s-2\). The energy is \(2(x_1-x_2/2)^2+\tfrac32(x_2-2x_3/3)^2+(s-\tfrac23)x_3^2\). Thus the positive-definite range is \(s>2/3\). At equality the kernel is \(\operatorname{span}((1,2,3))\). Below it, \((1,2,3)\) gives \(9s-6<0\), while \((1,0,0)\) gives \(2\). For \(P\), \(\det P=(-3)(-1)=3\), but \((1,-1,0)\) gives \(-2\). Both expected answers agree. |
| `0f09b12e` · Gram repair | \(A(t)x=0\) gives \(x_1=-2x_2\) and \((t-4)x_2=0\). Hence \(A(t)^{\mathrm T}A(t)\) is positive definite exactly when \(t\ne4\). At \(t=4\) the kernel is spanned by \(u=(2,-1)\). The added row contributes \((yx)^2\). The two candidate rows give \(yu=0\) and \(yu=1\), respectively. Only \((1,1)\) eliminates the entire nonzero kernel. Both expected answers agree. Finding the exceptional parameter before repairing its kernel adds a decision beyond the fixed worked example. |
| `0f09b12e` · Sums, difference and inverse | For \(x=(a,b)\), \(x^{\mathrm T}Sx=a^2+(2a+b)^2\), and \(x^{\mathrm T}vv^{\mathrm T}x=(a-2b)^2\). Thus both positive weighted sums in the prompt are positive definite. At \(x=(0,1)\) the difference gives \(1-4=-3\). The substitution \(y=S^{-1}x\) proves positivity of the inverse. Direct inversion gives rows \((1,-2),(-2,5)\). All expected decisions and numbers agree. The subtraction and its witness make this a fresh construction case. |

The German and English prompts ask for the same performances in all four cases. The parameter in the \(3\times3\) family varies a test on a given form. The parameter in the Gram case varies column independence. Each case belongs to its assigned goal.

## Split, prerequisites and closing task

**`567c2eec` and `0f09b12e` · Split and graph · certain.** Comparison with `origin/main` accounts for the four tests, square completion, minima, boundary and sign examples in `567c2eec`, and the Gram, sum, stacked measurement and inverse examples in `0f09b12e`. No substantive passage was lost. Reusing the definition of positive energy in the construction proof is appropriate prerequisite use. Both German descriptions have the requested opening, and the catalog formulas use TeX delimiters.

The edge `0f09b12e` → `567c2eec` supplies the positive-energy criterion. Its ancestors supply pivot signs (`4603a52f`), an orthonormal eigenbasis (`afbf9b2c`), shifts (`c2fc0019`), independent columns (`0d15a74e`), rank (`a3faa9ea`) and nullspaces (`34155562`). The singular-value goal `dc750adf` uses the Gram energy and its kernel, so its new edge to `0f09b12e` is appropriate. The ellipse goal `3a806116` uses the sign classification from `567c2eec` and the orthogonal diagonalization from `68878913`. None of these direct edges is transitively redundant. The local explanations identified above suffice for the gaps.

**`77427ccb` · Closing task · certain.** The three `coveredGoalIds` match three separately scored performances in both languages.

| Part | Goal | Recalculated evidence | Points |
|---|---|---|---:|
| 1 | `567c2eec` | \(\det V=-6\). \(W\) has first pivot \(-4\) and determinant \(8\). The weights for \(K_c\) are \(1,6,c-1/6\), giving the boundary kernel \(\operatorname{span}((3,-1,6))\) and the last weight \(11/6\) for \(K_2\). The planar form gives \(-10\) at \((-4,1)\). | 6 |
| 2 | `0f09b12e` | \(A^{\mathrm T}A\) has rows \((19,19),(19,33)\). The exceptional value is \(k=6\), with kernel generator \((5,-2)\). The identity shift requires \(c>0\), since that generator gives \(29c\). The added row gives \(C(5,-2)=-4\), proving a trivial common kernel. The shifted inverse requires \(c<1/9\). | 4.75 |
| 3 | `3a806116` | \(E\) has eigenpairs \(30,(1,5)\) and \(4,(5,-1)\). The level-one lengths are \(1/\sqrt{30},1/2\), and both double at level four. The reverse construction gives \(F=\tfrac1{53}\begin{pmatrix}232&70\\70&457\end{pmatrix}\). The proposed direction for \(H\) gives \(-312\). | 9.25 |

The total is \(20\), with \(17\) required. Omitting all of Part 1 leaves \(14\) points, and omitting all of Part 2 leaves \(15.25\). More importantly, the caps on `pd-three` and `build-two` each limit the total to \(16.75\) when the respective central justification is missing. Both split goals are therefore examined, and each requires substantive evidence to pass.

## Small wording suggestions

- **`567c2eec` · certain.** Give the English third test the name “Sylvester’s criterion” alongside “upper left determinants”, matching the German terminology.
- **`0f09b12e` · certain.** Restore “in general” in the English sentence about deriving the eigenvalues and pivots of \(A+B\) from those of the summands. The German already includes that qualification.

Result: not confirmed