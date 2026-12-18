# Correction reading of the Linear Algebra cards and recall decisions

## What was read

18 December 2026. Reader: **Codex (GPT-6.2 Astra), independent of the building session**. I read `c-result.md` first, compared the named course files with `git diff HEAD`, and checked the corrected passages in German and English against their cards, tasks and scoring rules. I independently solved the transfer case, counted the inventory and reproduced the source bindings. The review was read-only.

**One scoring issue still blocks confirmation.** In `fe8293ee`, a learner can reach 17/20 by deriving \(c\) from \(L\), finding \(x\) by inspection and checking \(Ax=b\), without performing back substitution. The published pass mark, inventory counts and revised recall reasons are correct.

The SHA-256 values below were computed with `sha256sum`. Course paths are relative to `curricula/US/MIT_OCW/18.06-aligned/`. The two evidence files are relative to `../la-befunde/lesungen/` from the worktree.

| File | SHA-256 |
|---|---|
| Evidence `c-result.md` | `a81df3a9c253ce91561f28a5c1115cd17977e7df68fca1f6e75ff9e9d21b06f5` |
| Evidence `profiles-v3.json` | `f03bd40175a6c49119512d1f5cee36d9c74e9c9f12ed3bc8fb5cab7554ac351c` |
| `README.md` | `6b142989d763b46dbb7cb6c90167219cf1d1bf0047013a5a3b6a361cdee7760a` |
| `reviews/recall/README.md` | `05ebd4373beda5986e2992f23e1e7ec0f9c1f2f9804587a0a0fc7af6ed66221f` |
| `reviews/recall/decisions.json` | `238ea089d3410ea855d1fa8a85283a7def09def45e5162176c2a4397c3608a98` |
| `reviews/recall/check.py` (binding definition) | `5f7f0c775bb3a253e32d3b90215a40f3775f4cd29fd2f67cf87d4cae34931abe` |
| `json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` | `64ca0005fca99474c3eff8598e6287944d537df1e8ab2cd1eaad2de4e6f0528a` |
| `json/us_skillpilot_linear_algebra_part1_deck.de.json` | `62e7fd0a35e23e4b178bc105944c781246ded76bb9a0014250b4f24081e6a4ed` |
| `json/us_skillpilot_linear_algebra_part1_deck.en.json` | `690bb7ca9f68fd3cf76565ef113e233e77eb7669a8e7be39a4300d72029723c8` |
| `json/us_skillpilot_linear_algebra_part2_deck.de.json` | `d27057751858412216b6201c550a1e1ff4f177c47fffb6cf651e0046b9df2d76` |
| `json/us_skillpilot_linear_algebra_part2_deck.en.json` | `f2b5875ed6b01231a880f32a68cbbe3331097f9749d5d841561601172cd53f5b` |
| `json/us_skillpilot_linear_algebra_part3_deck.de.json` | `087b407b3d902e4e3413f9b3d42f6fc72ee4728dc138498ea7d2f91d7b8d04ee` |
| `json/us_skillpilot_linear_algebra_part3_deck.en.json` | `cbc33095623fca35aeb92c8abd58eda6dae1f3dfd1c29671c38e6ed09a70689f` |

## Findings from the first reading

| Finding | Verdict | Reason |
|---|---|---|
| 1. Square weights, `dcb4ddbc` / `567c2eec` | **Partly resolved — certain** | Both card backs now explicitly say that a zero second weight means the second pivot is missing. Both goal descriptions and the recall reason qualify the pivot statement correctly. The card still opens with the unrestricted “Die Gewichte vor den Quadraten sind die Pivots” / “The weights outside the squares are the pivots.” The next clause supplies the right exception. The remaining wording fix is given below. Task `77427ccb` supports the reason: its three weights are \(1,6,c-1/6\), the last vanishes at \(c=1/6\), and its separate negative-energy example gives \(-10\) at \((-4,1)\). |
| 2. Rank criterion, `0f09b12e` / `77427ccb` | **Resolved — certain** | The reason now credits the card with the squared-norm proof of the rank criterion. The task requires its application. The columns of \(B_k\) are dependent exactly at \(k=6\), with kernel direction \((5,-2)\). Since \(C(5,-2)=-4\), the two Gram matrices have trivial common kernel. The scalar shift requires \(c>0\), and the shifted inverse requires \(c<1/9\). The reason accurately distinguishes these demands in the bilingual task. |
| 3. Trace proof, `28654f60` / `e4864811` | **Resolved — certain** | Both task editions ask for a general proof. Comparing the quadratic coefficient of the characteristic polynomial is the worked solution, and the rubric accepts other valid proofs. The numerical parts also agree with the reason: the missing eigenvalue is \(2\), the determinant is \(6\), and the reverse problem gives \(b=-1\) and the other eigenvalue \(-2\). |
| 4. Published pass mark and fresh elimination, `fe8293ee` / `825f9aad` | **Resolved for the published mark and fresh elimination — certain** | Both goal-level descriptions and the course README say 17 of 20. The four item totals are \(3.5+3.75+9+3.75=20\), and `passingPoints` is 17. Re-eliminating \([A\mid b]\) without using \(L\) earns zero in `lu-forward` and at most 0.25 in `lu-back`. The broader claim about omitting a stage remains open under correction item 8 below. |
| 5. Recall inventory, `0f09b12e` | **Resolved — certain** | The catalog contains 115 distinct understanding goals. The ledger contains exactly those 115 IDs once each. In each language, 106 goals occur as card origins and the other nine use problem retrieval. Each edition has \(49+31+37=117\) distinct cards. The card-to-goal lists agree across editions and with the ledger. All six deck digests and all 18 affected decision source bindings reproduce. |

## Correction item 7 · Criterion 3 and the transfer case

**`567c2eec` — resolved, certain.** Both languages correctly give the \(k\)-th leading minor as the product of the first \(k\) pivots when those diagonal positions supply pivots without row exchanges. If the preceding \(k-1\) positions supplied pivots and elimination leaves zero at diagonal position \(k\), the leading minor is zero and that position supplies no pivot in the no-exchange calculation. For a positive definite matrix all leading minors are positive, so every diagonal position supplies a nonzero pivot. Both descriptions also define negative definiteness where it is used, by \(x^\mathsf{T}Ax<0\) for **every** nonzero \(x\).

For `classify-a-three-by-three-family`, I obtain leading minors \(2,3,3s-2\). Completing the squares gives

\[
x^\mathsf{T}M(s)x
=2(x_1-x_2/2)^2+\tfrac32(x_2-2x_3/3)^2+(s-\tfrac23)x_3^2.
\]

The first two diagonal entries after elimination are positive pivots. The third is a pivot exactly when \(s\ne 2/3\). The matrix is positive definite for \(s>2/3\). At \(s=2/3\), the form is nonnegative and its zero set is exactly \(\operatorname{span}\{(1,2,3)\}\). Below that boundary, \((1,2,3)\) gives \(9s-6<0\), while \((1,0,0)\) gives \(2>0\). For the comparison matrix \(P\), the determinant is \(3\), its second leading minor is \(-3\), and \((1,-1,0)\) gives energy \(-2\). Both prompts request the necessary witnesses, and both expected answers agree with the calculation.

## Correction item 8 · What the LU scoring caps enforce

**`fe8293ee` / `825f9aad` — partly resolved, certain.** The two solve rows carry 1.5 and 2 points. All other rows together carry **16.5**. The distinction that affects the verdict is between leaving a scoring row blank and omitting the substitution while still completing the check in that row.

| Submission, with full credit elsewhere | `lu-forward` | `lu-back` | Total |
|---|---:|---:|---:|
| Forward stage blank, back substitution shown from a supplied \(c\) | 0 | ≤0.25 | ≤16.75 |
| Forward substitution shown, entire back row blank | ≤0.25 | 0 | ≤16.75 |
| Both solve rows blank | 0 | 0 | 16.5 |
| Fresh elimination of \([A\mid b]\) without using \(L\), followed by a solve and check | 0 | ≤0.25 | ≤16.75 |
| Both stages shown, with two independent 0.5-point slips and otherwise full credit | | | **19** |

**A submission omitting back substitution can still pass.** Derive \(c=(-3,-1,3)\) from \(L\), find \(x=(2,-1,1)\) by inspection, then multiply out \(Ax=(-3,8,-2)=b\). The absent back substitution caps `lu-forward` at 0.25. But the learner *did* derive \(c\) from \(L\), so the condition that caps `lu-back` does not apply. Both languages explicitly ask for the \(Ax=b\) check in that row, and both allow partial credit. An award of just 0.25 for the correct check gives \(16.5+0.25+0.25=17\). The rubric specifies no exact allocation for the check alone, so 16.75 is not an enforceable ceiling for this submission.

In both languages, cap the **combined** award for `lu-forward` and `lu-back` at 0.25 whenever either required substitution is wholly absent. That gives an enforceable ceiling of 16.75 even when a learner completes the final check. Applying the multipliers stored in \(L\) to \(b\) alone already qualifies as the forward stage. Two independent minor slips in a visibly complete method still give 19/20.

## Small wording suggestions

- **`65d8bb41` / `0f09b12e` — resolved, certain.** “Only positive semidefinite” agrees with “nur positiv semidefinit.” Dependent columns give a nonzero \(x\) with \(Ax=0\), so singularity follows directly from the card’s argument. Adding “and singular” is optional.
- **`c9664d77` / `d02a25f0` — acceptable as is, certain.** Both backs give the correct normal equations, including when all observation times coincide. In that case the equations determine only the fitted height \(C+Dt_0=\bar b\). The suggested phrase “when at least two observation times differ” would make the front’s reference to a unique line precise. Leaving it out does not invalidate the equations being recalled.
- **`d2e4d5bd` / `ceabf136` — resolved, certain.** The reason now identifies the Markov matrix as the operator. Its Fourier-mode eigenvalues are \(1,(1+i)/2,0,(1-i)/2\). Only the constant mode survives, giving the uniform limiting distribution as required in both task editions.
- **`dcb4ddbc` / `567c2eec` — remaining card wording, certain.** Both backs also have a comma immediately before the capitalized sentence following the formula. End the formula with a period and state the qualification directly. German: “Das erste Gewicht ist der erste Pivot. Das zweite Gewicht ist genau dann der zweite Pivot, wenn es ungleich null ist.” English: “The first weight is the first pivot. The second weight is the second pivot exactly when it is nonzero.” The existing sentence about a missing pivot can then stand on its own.

Result: not confirmed