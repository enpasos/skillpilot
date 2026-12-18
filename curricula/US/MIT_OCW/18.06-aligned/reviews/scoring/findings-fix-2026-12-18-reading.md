# Independent reading of six Linear Algebra assessments

## What was read

On 18 December 2026, **Codex (GPT-6.2 Astra), independent of the building session**, read the German and English tasks, worked solutions and scoring criteria, together with `coveredGoalIds`, `requires` and the corresponding learning goals. I compared the working copy with `git show origin/main:<path>` and recalculated the answers and scoring ceilings. The single file judged was `curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json`. Its SHA-256, computed with `sha256sum`, was `ede61b6e030705e4429379d4317f6ff6cec4aad8e07da50d3a23ac2dba889280` in the working copy and `5506562eefc8350b70b018f4951b6021d168df3b5f2fd984e7a30c8f7d4c5f02` at `origin/main` commit `a79621ecfe55f8da6f0cd289c3a211ea6923dc4d`.

## `fe8293ee` — Elimination as \(A=LU\)

The multipliers are \((-3,2,-1)\). The off-diagonal entries of \(E_{21},E_{31},E_{32}\) are respectively \(3,-2,1\). Row 2 becomes \((0,2,1)\), and row 3 goes through \((0,-2,2)\) to \((0,0,3)\). Thus \(E_{32}E_{31}E_{21}A=U\). Undoing \(E_{32}\) subtracts row 2 from row 3. Inverting the whole product reverses its factors. For the separate numerical question, \(C^{-1}=(BC)^{-1}B=\left(\begin{smallmatrix}2&2\\-1&1\end{smallmatrix}\right)\).

\[
L=\begin{pmatrix}1&0&0\\-3&1&0\\2&-1&1\end{pmatrix},
\qquad U=\begin{pmatrix}1&3&-2\\0&2&1\\0&0&3\end{pmatrix}.
\]
Row 3 of \(LU\) is \((2,4,-2)\). Splitting \(D=\operatorname{diag}(1,2,3)\) from \(U\) gives a unit upper factor with rows \((1,3,-2),(0,1,\tfrac12),(0,0,1)\). The new forward solve gives \(c=(-3,-1,3)\), the back solve gives \(x=(2,-1,1)\), and direct multiplication returns \((-3,8,-2)\). Changing \(A_{33}\) to \(q\) changes only \(U_{33}\), to \(q+5\). The pivot disappears at \(q=-5\).

At \(n=600\), the leading costs are \(72{,}000{,}000\) multiply-subtract pairs for the matrix and \(360{,}000\) for one right-hand side. Counting the two operations separately doubles both. The time at \(n=1200\) is about 16 seconds, and 200 right-hand sides match the original factorization cost.

Both languages agree. Items 1–4 exercise `03fb084e`, `57b00a02`, `825f9aad` and `d9919c53`. The last is the direct prerequisite and teaches reuse of the factors. Compared with `origin/main`, four existing entries each lost 0.25 points to fund the new one-point solve.

## `5e762d18` — Part I exam

1. Put \(v=(2,-1,3)\). The three input vectors force \(A=[v,2v,v]\). They map to \(b,0,0\), respectively, and rank one leaves exactly the stated two-dimensional kernel. For \(B=[v,2v,z]\), either \(z=e_1\) or \(z=e_2\) gives the required line of solutions. In general every \(z\notin\operatorname{span}(v)\) works. Taking \(z=kv\) adds the independent kernel direction \((k,0,-1)\).
2. The diagonal \(2,1,1\) makes \(C\) invertible. The kernel of \(CD\) has basis \((-3,1,0,0),(2,0,1,0)\). For the given right-hand side, \(C^{-1}b=(3,-1,0)\), so the complete solution is \((3,0,0,-1)\) plus that kernel. In general,
   \[
   C^{-1}b=(b_1/2,\ b_2+b_1/2,\ b_3+2b_2-b_1/2).
   \]
   The last coordinate must vanish, and the first two are freely attainable. Thus \(-b_1+4b_2+2b_3=0\) is necessary and sufficient. The vector \((0,0,1)\) violates it. For the block problem, subtracting block row 2 from block row 1 produces \(\operatorname{diag}(A,A)\) by an invertible operation. Each block contributes one copy of the kernel direction \((3,1,0)\).
3. The verdicts are **true, false, true, true, false**. Two solutions generate an affine line. \(I\) and \(2I\) have the same column space but give different solutions for \(b=(2,-6)\). In the new item, the incidence matrix is \(5\times4\), and connectedness gives \(N(A)=\operatorname{span}(\mathbf1)\). Consequently \(AB=0\) exactly for \(B=\mathbf1(a,b,c)\). Each such \(B\) has rank at most one, and together they form a three-dimensional space. Finally, equality of image and kernel requires \(n=2r\). In every positive even dimension, copies of the map \((u,v)\mapsto(v,0)\) give a construction.

Both languages agree. The three covered goals remain reconstruction `68515080`, solving through factors `0203cfa6`, and proof or counterexample `dac07628`. The new prerequisites `4980bdc0` and `cec1a2a8` teach the connected-graph kernel and matrix-space dimension in Part I. The new question uses precisely those results. It does not ask the learner to construct an incidence matrix or ground a node. Compared with `origin/main`, `judge-product` rose from 0.5 to 1 point.

## `ceabf136` — Part III exam

1. The trace and determinant of \(A\) are \(1,-210\), giving eigenvalues \(15,-14\). The squared singular values sum to 425 and multiply to \(210^2\), giving singular values \(7\sqrt5,6\sqrt5\). Applying the singular-value bounds to an eigenvector proves \(\sigma_{\min}\le|\lambda|\le\sigma_{\max}\). For singular values \(25,9\), the pair \((15,-15)\) works with upper entry \(\pm16\). The pair \((5,45)\) violates the bounds, and \((10,20)\) has the wrong product. Every \(9\le|\lambda|\le25\) is attained by triangular diagonal entries \(\lambda,225/\lambda\) and upper entry satisfying \(t^2=(625-\lambda^2)(\lambda^2-81)/\lambda^2\). The shifted symmetric matrix has eigenvalues \(17+\mu,\mu-20\), so an SVD with \(U=V\) exists exactly for \(\mu\ge20\).
2. \(M\) has eigenvalues \(-2\pm i\). The unscaled continuous system decays, and every nonzero real discrete start grows without bound. For \(cM\), continuous decay requires \(c>0\), discrete decay requires \(|c|<1/\sqrt5\), and their intersection is \(0<c<1/\sqrt5\). At zero the continuous solution is constant and the discrete solution vanishes after one step. At either discrete endpoint a nonzero orbit stays bounded away from zero. For a nonreal pair, \(\operatorname{Re}\lambda=\tau/2\) and \(|\lambda|^2=\delta\), giving the respective criteria \(\tau<0\) and \(\delta<1\).
3. For the added chain, let \(S\) send state \(j\) to its successor. Then \(P=(I+S)/2\). With the catalog’s Fourier convention, the eigenvalues in column order are \(1,(1-i)/2,0,(1+i)/2\). The limit is \(\mathbf1/4\). For \(k\ge1\), the two surviving discarded modes give squared error \(2^{-(k+1)}\). At \(k=1,2\) the squared errors are \(1/4,1/8\).
4. \(N\) has only one eigenline for its repeated eigenvalue 4. Its right singular directions are \((9,-2),(2,9)\), and its matching left directions are \((6,7),(-7,6)\), all normalized by \(\sqrt{85}\). The stretches are \(16,1\). This two-basis diagonal is not similar to \(N\), as their traces are 17 and 8. Swapping the bases gives inverse stretches \(1/16,1\) and \(N^{-1}=\tfrac1{16}\left(\begin{smallmatrix}-2&3\\-12&10\end{smallmatrix}\right)\). Appending a zero output coordinate adds \(e_3\) to the output basis. The rectangular diagonal has an extra zero row, and its pseudoinverse an extra zero column. Hence \(R^+y=N^{-1}(y_1,y_2)\). For the stated measurement the input is \((-2,-8)\), the prediction \((4,-8,0)\), and the perpendicular residual \((0,0,3)\).

The three covered goals remain `70d01dae`, `d2e4d5bd` and `ae0c2615`. The new direct prerequisites are Markov chains `f9aa65c8` and compression `f462f7d5`. Fourier matrices `ac1720f0` and complex inner products `382c60b6` are already in the prerequisite chain. The new work stays within Part III. Both editions give the same numbers and share the error-interpretation defect below.

## `3781448c` — One-sided inverses and the pseudoinverse

The two Gram determinants are 17 and 121. The resulting operators are
\[
L=\tfrac1{17}\begin{pmatrix}-4&13&-6\\7&-10&2\end{pmatrix},
\qquad
R=\tfrac1{121}\begin{pmatrix}39&-30\\-4&31\\-6&-14\end{pmatrix}.
\]
Multiplication gives \(LA=BR=I_2\), \(L(7,3,-1)=(1,1)\), and \(R(41,17)=(9,3,-4)\). Adding \((2,2,3)/17\) to the first row of \(L\) gives another left inverse. Rank rules out a right inverse of \(A\). All solutions of the specified \(B\)-system have squared norm \(106+121t^2\), since the minimum-norm solution is perpendicular to the kernel generator \((2,6,9)\).

With \(u=(4,4,-7)\), \(v=(6,-7,6)\), one has \(C=uv^{\mathrm T}\), \(\|u\|=9\), \(\|v\|=11\), and sole singular value 99. Thus \(C^+=vu^{\mathrm T}/9801\), \(CC^+=uu^{\mathrm T}/81\), and \(C^+C=vv^{\mathrm T}/121\). The prediction for \(d\) is \(u\), with residual \((1,-1,0)\). All best fits are \(v/121+h\), \(h\perp v\). Their squared norms are \(1/121+\|h\|^2\), and \(h=(0,6,7)\) gives a second fit. For \(D\), the \(3\times2\) pseudoinverse has sole nonzero entry \(1/4\) at \((1,1)\). The two products project onto the first coordinate axes in their respective spaces.

The previous items 2 and 3 now form the assessment of `ba4e43fb`, its sole required and covered goal. The former six points for compression were redistributed. The rubric accepts normal equations, SVD, projection followed by inversion, and a derived action on arbitrary inputs. All numerical results agree across languages.

## `1976e0ca` — Compression in a good basis

This new task belongs to block `d04f4760` and requires and covers `f462f7d5`. Compared with the old compression item in `3781448c`, it adds a full orthogonal example and tests the former nonorthogonal demands on new data.

- **Orthogonal basis.** The coefficients are \((12,4,5,1)\), and the squared piece lengths are \((576,64,50,2)\). Keeping the first two gives \((16,16,8,8)\) with squared error 52. Its residual \((5,-5,1,-1)\) is perpendicular to both retained vectors. Keeping the two largest coefficient magnitudes instead gives \((17,7,12,12)\) with squared error 66.
- **Nonorthogonal basis.** Solving for the coordinates gives \((5,2,6)\). The pieces are \((10,5,10),(10,6,10),(6,0,0)\), with squared lengths \(225,236,36\). The best transmitted pair gives \((20,11,20)\) with squared error 36. Keeping the two largest magnitudes gives \((16,5,10)\) with squared error 236. The three singleton errors are \(392,381,921\), so the second coefficient wins. Its error contains the cross term \(2(5)(6)(2)=120\), giving \(225+36+120=381\).
- **Refitting.** The retained plane is \(x_1=x_3\). Projection gives \((23,11,23)=14f_1-f_2\) with squared error 18. The normal equations give the same coefficients \((14,-1)\). The distinction between transmitting existing coefficients and fitting new ones is correct in both editions. The rubric accepts projection, normal equations, averaging the two coordinates, or direct minimization.

## `77427ccb` — Positive definite matrices, ellipses and \(A^{\mathrm T}A\)

The German and English tasks, solutions and rubrics are unchanged from `origin/main`. The substantive change is the addition of `0f09b12e` to both `requires` and `coveredGoalIds`.

1. **Testing positive definiteness, `567c2eec`.** \(V\) has determinant \(-6\). \(W\) has determinant 8 and first pivot \(-4\). Neither is positive definite. The form of \(K_c\) is
   \[
   (x_1+3x_2)^2+6(x_2+x_3/6)^2+(c-1/6)x_3^2.
   \]
   Strict positivity holds exactly for \(c>1/6\). At equality the kernel is the line through \((3,-1,6)\). At \(c=2\) the last weight is \(11/6\) and only the origin minimizes the form. The separate planar form has matrix \(\left(\begin{smallmatrix}1&4\\4&6\end{smallmatrix}\right)\), determinant \(-10\), and value \(-10\) at \((-4,1)\).
2. **Constructing positive definite matrices, `0f09b12e`.** \(A^{\mathrm T}A=\left(\begin{smallmatrix}19&19\\19&33\end{smallmatrix}\right)\) is positive definite by column independence. \(B_k\) loses column rank exactly at \(k=6\), with kernel generated by \((5,-2)\). The scalar shift then needs \(c>0\). Since \(C(5,-2)=-4\), the two Gram matrices have trivial common kernel and their sum is positive definite. The shifted inverse needs \(c<1/9\). The last question tests the inverse through the given spectrum. It does not ask for a general proof about the inverse of an arbitrary positive definite matrix.
3. **Ellipse geometry, `3a806116`.** \(E\) has eigenvalue 30 along \((1,5)\) and 4 along \((5,-1)\). The corresponding level-one half-lengths are \(1/\sqrt{30},1/2\). The long endpoints are \(\pm(5,-1)/(2\sqrt{26})\), and substitution gives \(104/104=1\). At level four the lengths are \(2/\sqrt{30},1\). The reverse construction gives \(F=\tfrac1{53}\left(\begin{smallmatrix}232&70\\70&457\end{smallmatrix}\right)\). For \(H\), even the \(x\)-axis suffices, since the form there is \(-11x^2\). In orthonormal eigen-coordinates the mixed term vanishes. Exactly \(aI\), \(a>0\), gives a circle and allows any orthonormal pair of axes.

## Omission and scoring checks

All step points sum to the stated maxima. The pass marks are \(13/16=81.25\%\), \(8/10=80\%\), and \(17/20=85\%\) for each of the four other tasks. Under each bilingual minor-slip rule, two independent half-point slips leave at least 15, 9 or 19 points respectively. All pass.

Each table row is a separate counterfactual, with full credit elsewhere. A blank earns zero. Where a learner can show preliminary work without demonstrating the indispensable performance, the table includes the rubric’s partial-credit cap. **Bold ceilings reach the pass mark.**

| Task | Omitted evidence | Rubric entries | Ceiling / required |
|---|---|---|---:|
| `fe8293ee` | All elimination-matrix evidence, `03fb084e` | Four `elimination-*`, 3.25 | 12.75 / 13 |
| `fe8293ee` | All product-inversion evidence, `57b00a02` | Four `inverse-*`, 3.25 | 12.75 / 13 |
| `fe8293ee` | Correct inversion order, with arithmetic credit on the learner’s wrong formula | `inverse-backward-value`, 0.5 retained | **13.25 / 13** |
| `fe8293ee` | Entire LDU construction, `825f9aad` | `lu-ldu`, 3.5 | 12.5 / 13 |
| `fe8293ee` | Cost estimates and reuse comparison, `d9919c53` | Four `cost-*`, 3.5 | 12.5 / 13 |
| `fe8293ee` | New triangular solve blank, or fresh elimination without identifying \(c\) | `lu-forward` 0.5, `lu-back` 0.5 with shortcut credit up to 0.25 | **15 or 15.25 / 13** |
| `5e762d18` | No verified admissible \(B\) with exactly the specified solution line, `68515080` | `rebuild-choose`, at most 0.5/3.75 | 16.75 / 17 |
| `5e762d18` | General transformed right-hand side and justified consistency test, `0203cfa6` | `factor-general` 1.25, `factor-condition` at most 0.25/2.25 for an isolated answer | 16.75 / 17 |
| `5e762d18` | Every concrete kernel, particular and complete solution and the block work, keeping only the two general factor entries | Remaining six `factor-*`, 2 total | **18 / 17** |
| `5e762d18` | Both checked counterexamples, `dac07628`, with best permitted preliminary work | `judge-column` at most 0.75/2.25, `judge-four` at most 0.75/2.5 | 16.75 / 17 |
| `5e762d18` | All true-statement proofs and the final generalization | `judge-two`, `judge-product`, `judge-three`, `judge-even`, 2 total | **18 / 17** |
| `5e762d18` | New graph argument alone, matrix-space argument alone, or all of 3(c) | `judge-product`, 0.5 per argument | **19.5, 19.5 or 19 / 17** |
| `ceabf136` | Backward spectral construction, `70d01dae` | `cmp-range`, at most 1/4.25 | 16.75 / 17 |
| `ceabf136` | General and applied decay reasoning for both dynamics, `d2e4d5bd` | `run-criteria`, at most 0.75/4 | 16.75 / 17 |
| `ceabf136` | Matched bases and their action, or reverse rectangular action and its application, `ae0c2615` | `bas-sigma` or `bas-pinv`, each at most 0.75/4 | 16.75 / 17 |
| `ceabf136` | New Markov/Fourier work, compression error, or both | `run-markov` 0.75, `run-compress` 0.25 | **19.25, 19.75 or 19 / 17** |
| `3781448c` | General least-squares left inverse or general minimum-norm right inverse, `ba4e43fb` | `pinv-left` or `pinv-right`, each at most 0.25/4.5 for a formula or isolated fit | 15.75 / 17 |
| `3781448c` | General reconstruction applied to \(d\), justified measurement projection, or unique minimum norm | `pinv-solve`, at most 0.5/4.5, zero for blank application | 16 or 15.5 / 17 |
| `3781448c` | Reduced SVD, both explicit projector operators, and diagonal example, with the general action and projection of \(d\) established elsewhere | `pinv-svd`, `pinv-colproj`, `pinv-rowproj`, `pinv-diag`, 3 total | **17 / 17** |
| `1976e0ca` | Justified orthogonal pair selection, `f462f7d5`, including using coefficient magnitude alone | `comp-orth-keep`, at most 0.25/2.5 without supporting comparison | 7.75 / 8 |
| `1976e0ca` | Justified nonorthogonal singleton selection, including keeping the largest coefficient \(6\) | `comp-single`, at most 0.25/2.5 without supporting comparison | 7.75 / 8 |
| `1976e0ca` | Concrete cross-term explanation, with the singleton comparison correct | `comp-single`, `comp-why` allow partial credit without specifying this ceiling | **8 attainable / 8** |
| `77427ccb` | Weighted squares and justified comparison of the two zero sets, `567c2eec` | `pd-three`, at most 0.25/3.5 | 16.75 / 17 |
| `77427ccb` | Concrete proof of trivial common kernel, `0f09b12e` | `build-two`, at most 0.25/3.5 | 16.75 / 17 |
| `77427ccb` | Inverse question alone, or the whole newly attributed item 2 | `build-inverse` 0.25, or all `build-*` 4.75 | **19.75** or 15.25 / 17 |
| `77427ccb` | Both concrete axis assignments, or reverse construction of the ellipse matrix, `3a806116` | `ell-axes` at most 0.5/3.75, or `ell-backward` at most 0.25/3.5 | 16.75 / 17 |

## Findings

**Errors and gaps affecting the reading**

1. **`fe8293ee` — The advertised new solve can be bypassed. Certain.** A learner can eliminate \(A\) again, give the correct \(x\), and pass comfortably without using the stored factors. Require evidence of both triangular stages for a pass. Applying the stored multipliers to the new right-hand side and identifying the result as \(c\) is equivalent forward work. The same rubric also permits a learner to assert the wrong general inversion order, compute \(B(BC)^{-1}\) correctly under follow-through, and reach 13.25. Protect the product-order reasoning separately while preserving follow-through for arithmetic slips.
2. **`5e762d18` — A pass can omit the performance named by `0203cfa6`. Certain.** A script can derive \(C^{-1}b\) and the solvability condition without ever producing a kernel basis or a complete solution through the factors. It can earn 18. Require at least one derived complete family, including its homogeneous directions. For `dac07628`, a script can likewise pass with counterexamples alone. If passing certifies both kinds of judgment taught by that goal, require one valid general proof as well as a checked counterexample.
3. **`5e762d18`, `ceabf136` — The new part-exam performances fail the requested omission test. Certain.** A learner may leave the entire new application blank in either exam and earn 19/20. Both additions are taught within their parts, and the catalog correctly lists the added goals as prerequisites. The Part III description even identifies its four other passing requirements. To make the additions indispensable under this reading, require the connected-kernel and matrix-space deductions in Part I, and the Fourier eigenbasis, limit and compression-error argument in Part III. As scored, a claim about these performances must be based on the individual responses.
4. **`ceabf136` — Both worked solutions say the error halves. Certain.** The preceding sentence defines the error as the vector of discarded pieces. Its **squared norm** halves from one step to the next for \(k\ge1\). Its norm changes by \(1/\sqrt2\). Replace the sentence with “Das Quadrat der Fehlernorm halbiert sich bei jedem weiteren Schritt” and “The squared error halves at each subsequent step.” The formula and numerical check already agree.
5. **`1976e0ca` — The stated cross-term requirement lacks an enforceable ceiling. Certain.** The description explicitly requires the singleton choice *with its cross term*. The solution and full-credit criterion contain the correct \(120\), but the binding 0.25 cap applies only when the comparison among singletons is missing. Even awarding zero for `comp-why`, the other entries supply 6.5 points, and the rubric permits 1.5 of 2.5 for a fully justified singleton choice without explaining the cross term. That reaches 8. Extend the existing cap to absence of the cross-term argument anywhere in the submission. Accept an equivalent expansion explaining the difference \(381-261\).
6. **`77427ccb` — The new goal's inverse component is sampled but dispensable. Certain.** The split is mathematically sound. Item 1 tests `567c2eec`, and item 2 tests Gram matrices, sums and a shifted inverse for `0f09b12e`. The common-kernel argument is indispensable. The entire inverse question can be omitted for 19.75. To certify all three named constructions, require inverse reasoning as well. Accept reciprocal eigenvalues or a sharp quadratic-form proof. For example, with \(x=My\), the shifted form is \(y^{\mathrm T}(M-cM^2)y\), which is positive in every nonzero direction exactly for \(c<1/9\). The identity at \(c=0\) alone proves positivity of the inverse but does not settle the requested shift.
7. **`3781448c` — One English sentence assigns the projections to the wrong object. Certain.** Its final clause grammatically makes \(D^+\) itself the projections. The displayed matrices and German text identify the products correctly. Replace the clause with “The products \(DD^+\) and \(D^+D\) project onto the first coordinate axes of \(\mathbb R^2\) and \(\mathbb R^3\), respectively.” This wording predates the split. The retained task otherwise secures the central performances of `ba4e43fb`.

**Method-credit and wording suggestions**

- **`fe8293ee` — Likely grading ambiguity.** `inverse-check` specifies \((BC)(C^{-1}B^{-1})=I\). Checking \((C^{-1}B^{-1})(BC)=I\) is equally conclusive for square invertible matrices and meets the prompt. Explicitly accept multiplication on either side. Also write \(A=LU=LD\widehat U\), so the learner can identify which upper factor to use immediately after the LDU step.
- **`5e762d18` — Certain equivalent proof.** For 3(c), the column map identifies the space of admissible matrices with \(N(A)^3\). This proves dimension three and the rank bound without writing out three basis matrices. Include that proof alongside the equal-row argument.
- **`1976e0ca` — Certain wording improvement.** The solution says item 2 needed \(F^{-1}\). Solving \(Fc=y\) directly suffices, as its own rubric allows. Say that the coordinates must be obtained from the basis system.
- **`77427ccb` — Certain limit on the hyperbola evidence.** The \(x\)-axis answers the question about \(H\) using only \(H_{11}=-11\). It does not establish that the learner recognized a hyperbola. If that classification is claimed, ask for it explicitly. Here \(\det H=-168<0\) supplies the missing justification.

Result: not confirmed