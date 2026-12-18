# Correction reading of six Linear Algebra assessments

## What was read

On 18 December 2026, **Codex (GPT-6.2 Astra), independent of the building session**, read `b-result.md` first, then compared the six named assessments with `HEAD` (`b7bb114c`). I checked the changed German and English passages, recalculated the scores from the rubric entries, and checked the pass-mark line identified in finding 4 of `c-result.md`. For `77427ccb`, I also compared the task, solution and rubric with `origin/main`. The first report records a different whole-catalog digest from the current `HEAD` blob. The comparison below uses the requested `HEAD` baseline.

| File or revision | SHA-256 computed with `sha256sum` |
|---|---|
| `json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json`, working copy | `6b0969bc7bc10b6683d920439f148593efe104714756456eaa15b02215e406c0` |
| Same catalog at `HEAD` | `4f52660845cf519b2ea9b521b361573d0b70e0028787145da8dc794360a97398` |
| Same catalog at `origin/main` | `5506562eefc8350b70b018f4951b6021d168df3b5f2fd984e7a30c8f7d4c5f02` |
| `reviews/assessment-omissions.md` | `f9c512bf7fdb5f09c40a690d457fe03deadd4174353d14fd1d562920be1465b9` |
| Course `README.md`, changed LU pass-mark line | `6b142989d763b46dbb7cb6c90167219cf1d1bf0047013a5a3b6a361cdee7760a` |
| `lesungen/b-result.md` | `8504194cc6587e4c547a550f40a35ff16ad203e45bdc9ecf3e7f0947a5214dcb` |
| `lesungen/c-result.md`, finding 4 | `a81df3a9c253ce91561f28a5c1115cd17977e7df68fca1f6e75ff9e9d21b06f5` |

**Two passing submissions prevent confirmation.** In `fe8293ee`, a learner can show the forward solve, leave the entire back solve and its check blank, and earn **18/20**. In `5e762d18`, a learner can leave the concrete kernel, numerical right-hand side, complete solution and both block questions blank and earn **exactly 17/20**. Both counterexamples give zero for the missing work.

## Disposition of the numbered findings

1. **`fe8293ee` — Partly resolved. Certain.** Fresh elimination of the augmented matrix now earns zero in `lu-forward` and at most 0.25 in `lu-back`. The former exact-pass shortcut therefore stops at **16.75/17**. Both task descriptions and the course README now give the correct mark of 17 out of 20. The remaining gap is that omitting either triangular stage separately still permits a pass. There is also a narrower inversion-order bypass. A learner who consistently uses the wrong order throughout item 2 reaches at most 16.75. A learner who correctly explains how to undo the three concrete row operations can keep `inverse-reverse`, assert the false general rule \((BC)^{-1}=B^{-1}C^{-1}\), and correctly multiply out their own wrong formula for \(C^{-1}\). That earns **18/20**. To close the finding, the rubric needs a below-pass ceiling when either triangular stage lacks evidence and when the learner maintains the false general product rule. Arithmetic follow-through and applying the stored multipliers directly to \(b\) remain valid methods.

2. **`5e762d18` — Not resolved for `0203cfa6`. Reason (b) accepted for `dac07628`. Certain.** Proving \(N(CD)=N(D)\) earns 0.75 without finding a single kernel vector. A learner can also derive \(C^{-1}b\) symbolically and justify the general consistency condition. With full credit on items 1 and 3, those three pieces give \(7.75+6.75+0.75+0.50+1.25=17\). The learner has produced neither homogeneous direction nor a particular solution for the given system. The reweighting also removes the former protection of the general consistency work. Leaving both general entries blank now gives **18.25**, up from **16.5** at `HEAD`. To secure the stated correction, reserve more than three net points for a derived concrete family through the factors, after all independently earnable setup credit. For `dac07628`, checked counterexamples satisfy the stated one-performance standard. With the existing preliminary-credit caps, protecting both the counterexamples and the true-statement proofs separately would exceed the 6.75 points available. A pass alone therefore warrants no claim that the learner supplied a general proof of a true statement.

3. **`5e762d18`, `ceabf136` — Acceptable as documented under reason (a). Certain.** Omitting all of Part I item 3(c) leaves **19/20**. In Part III, omitting the Markov/Fourier work leaves **19.25**, omitting the compression work leaves **19.75**, and omitting both leaves **19**. These applications sample prerequisite topics. Their individual responses supply the evidence for those topics. The four declared Part III passing performances each retain a ceiling of **16.75/17** when their required evidence is absent. The separate claim about the concrete Part I factor solution fails for the reason in finding 2.

4. **`ceabf136` — Resolved. Certain.** For \(k\geq1\), the squared error is \(2^{-(k+1)}\). Its first two values are \(1/4\) and \(1/8\), so the squared norm halves and the norm is multiplied by \(1/\sqrt2\) at each subsequent step. Both solutions now say this and preserve the applicable range of \(k\).

5. **`1976e0ca` — Resolved. Certain.** Even a correct singleton comparison now falls short if the cross-term argument is absent everywhere. The other entries give 6.5 points and the two caps add 0.75 and 0.5, for **7.75/8**. Both languages accept an equivalent expansion. The two dropped pieces give \(2(10,5,10)\mathbin{\cdot}(6,0,0)=120\), which accounts for the difference between \(225+36=261\) and the actual squared error \(381\).

6. **`77427ccb` — Acceptable as documented under reason (c). Certain.** The task, solutions and rubric match `origin/main`. The absence of a concrete common-kernel justification caps `build-two` at 0.25 of 3.5, leaving **16.75/17**. This protects a performance for `0f09b12e`. The shifted-inverse question has the correct boundary \(c<1/9\), since \(1/9\) is the smallest eigenvalue of \(M^{-1}\). Leaving that question blank gives **19.75/20**. Evidence of inverse reasoning therefore comes from that answer.

7. **`3781448c` — Resolved. Certain.** The English sentence now agrees with the German. The products \(DD^+=\operatorname{diag}(1,0)\) on \(\mathbb R^2\) and \(D^+D=\operatorname{diag}(1,0,0)\) on \(\mathbb R^3\) project onto the respective first coordinate axes.

## Method-credit and wording suggestions

| Task | Disposition |
|---|---|
| `fe8293ee` | **Either-side multiplication check resolved. Certain.** Both languages explicitly accept either identity product. **Reason (d) accepted for \(\widehat U\) as an optional notation change.** The two displayed upper factors and the equation \(Ux=c\) identify the intended solve. Writing \(A=LU=LD\widehat U\) would distinguish the factors at first sight. |
| `5e762d18` | **Resolved. Certain.** Both rubrics accept \(B\mapsto(B_{\cdot1},B_{\cdot2},B_{\cdot3})\). This identifies the admissible matrices with \(N(A)^3\). Three independently chosen vectors on one line give a three-dimensional matrix space, and each individual matrix has rank at most one. |
| `1976e0ca` | **Resolved. Certain.** Both solutions now say that item 2 requires coordinates obtained from \(Fc=y\). Direct solution of that system supplies the required coordinates. |
| `77427ccb` | **Reason (d) only partly accepted for the hyperbola. Certain.** Keeping the line question is compatible with this correction round. Both task descriptions, however, explicitly say the learner recognizes a hyperbola. The \(x\)-axis earns full credit because \(-11t^2\leq0\) for every \(t\), and this argument never classifies the curve. This is a pre-existing description mismatch. Align the description with the line question, or ask for the classification and its justification, for which \(\det H=-168<0\) suffices. |

## Score totals and minor slips

The subtotals below come from adding the individual rubric entries in order. With full credit elsewhere, two independent minor slips costing 0.5 each pass all six assessments.

| Task | Step subtotals | Sum / stated maximum | Pass mark | After two slips |
|---|---|---:|---:|---:|
| `fe8293ee` | Elimination 3.50 + inversion 3.75 + LU work 9.00 + cost 3.75 | 20 / 20 | 17, 85% | 19 |
| `5e762d18` | Reconstruction 7.75 + factors 5.50 + judgments 6.75 | 20 / 20 | 17, 85% | 19 |
| `ceabf136` | Spectral comparison 5.50 + dynamics and compression 5.75 + bases 8.75 | 20 / 20 | 17, 85% | 19 |
| `3781448c` | First four one-sided-inverse entries 10.00 + remaining entries 10.00 | 20 / 20 | 17, 85% | 19 |
| `1976e0ca` | Orthogonal example 3.50 + nonorthogonal example 5.50 + explanation 1.00 | 10 / 10 | 8, 80% | 9 |
| `77427ccb` | Definiteness 6.00 + constructions 4.75 + ellipse work 9.25 | 20 / 20 | 17, 85% | 19 |

## Recomputed omission table

Each row is a separate submission with full credit on independent work. “Blank” means zero on the named entries. Where a rubric gives a partial-credit cap, the calculation allows that credit. Bold scores reach the pass mark.

| Task | Omitted evidence | Rubric entries | Ceiling / required |
|---|---|---|---:|
| `fe8293ee` | All elimination-matrix evidence | Four `elimination-*`, 3.50 | 16.50 / 17 |
| `fe8293ee` | All product-inversion evidence | Four `inverse-*`, 3.75 | 16.25 / 17 |
| `fe8293ee` | Correct inversion order throughout item 2, with correct arithmetic on the wrong formula | Lose `inverse-reverse` 1.25, `inverse-check` 1, `inverse-backward-formula` 1. Keep `inverse-backward-value` 0.50 | 16.75 / 17 |
| `fe8293ee` | Correct general \(BC\) order, with the concrete \(E\)-reversal correct and arithmetic followed through | Lose `inverse-check` 1 and `inverse-backward-formula` 1 | **18.00 / 17** |
| `fe8293ee` | Entire LDU construction | `lu-ldu` 3.50 | 16.50 / 17 |
| `fe8293ee` | Both triangular stages blank | `lu-forward` 1.50 and `lu-back` 2 | 16.50 / 17 |
| `fe8293ee` | Fresh elimination of \(A\) or \([A\mid b]\) gives \(x\) without using \(L\) | `lu-forward` 0/1.50, `lu-back` at most 0.25/2 | 16.75 / 17 |
| `fe8293ee` | Back solve and check blank after correctly finding \(c\) | `lu-back` 0/2 | **18.00 / 17** |
| `fe8293ee` | No forward derivation, with the correct \(c\) stated and the back solve and check shown | `lu-forward` scored zero, `lu-back` 2/2 | **18.50 / 17 even with zero forward credit** |
| `fe8293ee` | All cost and reuse work | Four `cost-*`, 3.75 | 16.25 / 17 |
| `5e762d18` | No verified admissible \(B\) with exactly the specified solution line | `rebuild-choose` at most 0.50/3.75 | 16.75 / 17 |
| `5e762d18` | All concrete factor work and both block entries blank, keeping only the two general factor entries | `factor-reason`, `-special`, `-substitute`, `-complete`, `-block`, `-block-special`, 3.75 total | 16.25 / 17 |
| `5e762d18` | Same omissions, with the abstract proof \(N(CD)=N(D)\) supplied | Keep `factor-reason` 0.75. The other five blank entries total 3 | **17.00 / 17** |
| `5e762d18` | No concrete kernel, numerical \(c\), or complete family through the factors, with block work correct | `factor-special` 0.75, `factor-substitute` 0.50, `factor-complete` 1.25, all zero. Eliminating \(CD\) for these answers also earns zero here | **17.50 / 17** |
| `5e762d18` | Complete affine family blank after valid setup | `factor-complete` 0/1.25 | **18.75 / 17** |
| `5e762d18` | General transformed right-hand side and justified consistency test omitted | `factor-general` 0/0.50, `factor-condition` 0/1.25 if blank or at most 0.25 for an isolated answer | **18.25 or 18.50 / 17** |
| `5e762d18` | Both checked counterexamples, allowing preliminary work | `judge-column` at most 0.75/2.25, `judge-four` at most 0.75/2.50 | 16.75 / 17 |
| `5e762d18` | All true-statement proofs and final generalization blank | `judge-two`, `judge-product`, `judge-three`, `judge-even`, 2 total | **18.00 / 17** |
| `5e762d18` | One of the two arguments in 3(c) blank, or all of 3(c) blank | `judge-product`, 0.50 per argument | **19.50 or 19.00 / 17** |
| `1976e0ca` | Justified orthogonal pair selection | `comp-orth-keep` at most 0.25/2.50 | 7.75 / 8 |
| `1976e0ca` | Justified comparison supporting the singleton choice | `comp-single` at most 0.25/2.50 | 7.75 / 8 |
| `1976e0ca` | Correct singleton comparison, with no cross-term argument anywhere | `comp-single` at most 0.75/2.50 and `comp-why` at most 0.50/1 | 7.75 / 8 |

The changed German and English passages agree on the mathematics, accepted methods, follow-through and caps. The unresolved passing examples arise under both editions.

Result: not confirmed