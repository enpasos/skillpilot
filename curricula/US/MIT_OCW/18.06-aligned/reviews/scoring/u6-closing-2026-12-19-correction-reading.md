# Correction reading of the U6 closing tasks

## What was read

**19 December 2026. Reader: Codex (GPT-6.2 Astra), independent of the building session.** I read the first independent reading and “How a ceiling is counted” first. I compared the working-copy tasks, solutions, rubrics, performance definitions and named scoring records with commit `8865194652`. I used read-only inspection and arithmetic. No builds or tests were run.

All ten declared omission trials calculate to **16.75 / 17**. Two subquestions of `3667f9bd` prevent confirmation. The dimension question permits a rank–nullity proof, and the backward row-space question permits solving with the rows of $R$. Crediting those answers gives passing scripts without the respective basis proof or pivot-weight read-off. Both examples work with **zero discretionary partial credit**.

The following working-copy digests were computed with `sha256sum`. `course/` denotes `curricula/US/MIT_OCW/18.06-aligned/`.

| File | SHA-256 |
|---|---|
| `course/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` | `f0beccae0b8fcdd1fdc9cdfc557d183d47fefe60632d95a11ba76fc0d9d12745` |
| `course/indispensable-performances.json` | `eea573166fe9db791999dbe5ac9310ed031eae1f361c2fc0bf15dca68d6a76a0` |
| `course/reviews/building-blocks/closing-tasks.md` | `47e79c907b2a80d38f89988d894fb392daa552f67a636e7df17d404e8f7310b3` |
| `course/reviews/assessment-omissions.md` | `6260f5689def29644d40f258c71e7e11e8bfdc7dd3eb6fe46c5594767ece7ad8` |
| `course/unit-6-quality.md` | `8b7c31dc722415cbf6a468dd4d6aed6eb172ea0c3802d2ad0fef949717148512` |
| `app/scripts/testLinearAlgebraUnitsOnClusters.ts` | `39dc3f0b58cc3c28a886537038c031ffe9270a9cc6eea5ea715a73f8f2e566ee` |
| `backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1LinearAlgebraWalkthroughIntegrationTest.java` | `94ee05094cac591696a2c3bd8531d918b71a8781e505de9d935eae3c2a96eaf1` |
| First reading, `u6fix-tmp/reading/result.md` | `2c0227b019551fceba727ba86f904bd899d15ffd5ec43068734d349fab12d0cb` |

## Recalculation for `3667f9bd`

The 21 steps total $3.75+4+3.75+8.50=20$. The pass mark is 17. Each row gives full marks outside the named entries. Where the task permits a complete answer that the rubric does not explicitly accept, I give both the declared result and the score reachable when that answer receives full credit.

| Task | Omitted evidence | Rubric entries | Ceiling / required |
|---|---|---|---:|
| `3667f9bd` | Justified basis of the original $N(A)$ | `null-basis` 2, `null-dimension` 0.50, `null-other` 0.75, `null-backward` 0.25, `null-construct` 0.25. Weight 3.75. The declared 0.50 covers the coordinates and the construction. Rank–nullity can also answer `null-dimension`, giving 1.00 in total. | 16.75 declared; **≥17.25 / 17** with the permitted proof |
| `3667f9bd` | Classification of the four spaces of a rectangular matrix and their dimensions | `four-spaces` 1, `four-colbasis` 0.25, `four-dimensions` 1.25, `four-backward` 1, `four-invertible` 0.25, `four-refuse` 0.25. Weight 4. The original-column basis, invertible square case and refusal retain 0.75. Completing any of the other three steps supplies part of the rectangular classification itself. | 16.75 / 17 |
| `3667f9bd` | Identifying a row-space basis from $R$ and reading weights from pivot entries | `row-reduce` 1.25, `row-same` 0.25, `row-combination` 1, `row-columns` 0.25, `row-backward` 1. Weight 3.75. Equality of row spans and the changed column space retain 0.50. Solving the backward question from the last two coordinates retains a further 1. | 16.75 declared; **≥17.75 / 17** with the permitted solution |
| `3667f9bd` | Justified left-nullspace basis from the paired row of a complete $E$ | `left-e` 0.25 and `left-basis` 3.75. Weight 4. A complete $E$ plus a kernel found elsewhere without the required link retains at most $0.25+0.50$. An incomplete $E$ with a justified tracked direction retains at most $0+0.75$. These cases are mutually exclusive. | 16.75 / 17 |
| `3667f9bd` | Necessary and sufficient solvability condition derived through the left-nullspace direction | `left-condition` weighs 4. A missing implication or derivation through the direction retains at most 0.75. An equation and an individual example alone retain at most 0.50. | 16.75 / 17; 16.50 / 17 for the example alone |

## Findings from the first reading

1. **`3667f9bd` · `null-backward`, `null-construct`, `null-dimension` — partly resolved; certain.** The former `null-values` and `null-backward` credits can no longer be added. The new 0.50 allowance correctly includes 0.25 for the combined coordinate step and 0.25 for constructing a different matrix from supplied kernel vectors.

   The remaining issue is the separate question “What is $\dim N(A)$, and why?” Row 3 of $A$ equals row 2 minus twice row 1. The first two rows are independent, since their minor in columns 1 and 2 has determinant 3. Hence $\operatorname{rank}A=2$ and rank–nullity gives $\dim N(A)=4-2=2$. This answers the question without finding or justifying any basis of the original kernel. The rubric asks instead for the count of vectors in the special basis. It does not clearly award the 0.50 for the independent rank proof.

   Even a script that leaves `null-basis`, `null-other` **and** `null-backward` blank reaches $16.25+0.50+0.25=17$ with this proof and the item 5 construction. Earning the combined coordinate step as in the declared trial gives 17.25. **Fix:** accept the verified rank–nullity proof for the dimension question, count its credit in the omission trial, and put sufficient weight on establishing a basis of the original kernel.

2. **`3667f9bd` · `four-colbasis`, `four-invertible`, `four-refuse` — resolved; certain.** All three independently earnable steps are now counted. They give $0.25+0.25+0.25=0.75$. The resulting score is $20-4+0.75=16.75$. I found no further complete step that a script can earn while omitting the rectangular classification entirely.

3. **`3667f9bd` · `row-same`, `row-columns`, `row-backward` — partly resolved; certain.** The 0.50 allowance now covers both the reversible-operations proof and the column-space counterexample. A further full point remains available. Item 3 expressly requires a pivot read-off for **row 2 of $A$**. Its final question only requires using the rows of $R$ to find $t$.

   A combination of all three rows of $R$, with arbitrary weight on the zero row, is $(a,b,2a-b,-a+3b)$. Matching the last two coordinates gives $2a-b=5$ and $-a+3b=-5$. The determinant is 5, so the unique solution is $a=2$, $b=-1$. The first coordinate checks, and the second gives $t=-1$. This proves existence and uniqueness without identifying a basis or reading either weight from a pivot entry. Both languages of `row-backward` specify the pivot read-off.

   Giving this complete solution its point yields $20-3.75+0.25+0.25+1=17.75$, even with zero on `row-reduce` and `row-combination`. **Fix:** accept the solve in `row-backward`, count its point as recoverable, and protect the read-off where the task explicitly asks for it. Neither this calculation nor finding 1 assigns any unspecified credit for computing $R$ or beginning a basis proof.

4. **Both tasks · the two combinations of blank answers — resolved; certain.** The omission section now records both changed pass decisions correctly.

   | Task and blank steps | Loss at `8865194652` | Current loss | Score before → current |
   |---|---:|---:|---:|
   | `ec7fa52b` · `dimension-span`, `dimension-counts`, `colbasis-pivots`, `colbasis-echelon`, `colbasis-pairs`, `colbasis-backward` | $0.75+0.50+0.50+0.50+0.25+0.75=3.25$ | $0.75+0.50+0.25+0.50+0.25+0.75=3$ | 16.75 → 17 |
   | `3667f9bd` · `null-other`, `null-backward`, `four-invertible`, `row-columns`, `row-backward`, `four-refuse` | $0.75+0.50+0.50+0.50+0.50+0.50=3.25$ | $0.75+0.25+0.25+0.25+1+0.25=2.75$ | 16.75 → 17.25 |

5. **Both tasks · `omissionTrials` and the Java walkthrough — coverage resolved; certain.** The TypeScript array contains ten U6 entries. Their step lists and allowances match all ten manifest performances. For `ec7fa52b`, the five weights are 3.25, 4, 3.25, 3.75 and 3.75, with retained credit of 0, 0.75, 0, 0.50 and 0.50. Each gives 16.75. Its 22 rubric entries total $3.25+4+3.25+9.50=20$. The Java `3667f9bd` case correctly gives $20-4+0.75=16.75$ for necessity without the converse. Its `ec7fa52b` counterpart correctly gives $20-3.75+0.50=16.75$ for the unsupported spanning assertion. The two TypeScript allowances identified in findings 1 and 3 still need revision.

6. **Both tasks · scoring records, especially `3667f9bd` `null-dimension` and `row-backward` — unresolved; certain.** The manifest arithmetic gives 38 qualifying assessments, 153 performances, 115 distinct named goals and 34 quarter-point margins among the 66 performances through Part I. The baseline calculation gives 36 qualifying assessments and four goals without a holding performance. The closing-task report, omission section and unit note accurately reproduce the *declared* current scores. Their claim that every omission actually stops at 16.75 fails the two permitted-method checks above. **Fix:** update the affected trials and all three records together after rebalancing.

7. **`3667f9bd` · historical `four-spaces`, `four-invertible`, `four-refuse` and other “before” values — resolved for the stated scripts; certain.** The old four-space group weighed 3.25. The refusal alone gave $20-3.25+0.50=17.25$, and the invertible case raised this to 17.75. The old `four-spaces` offered additional, unquantified credit for the justified column basis. The new wording keeps that amount separate.

   The other baseline comparisons also reproduce. For `3667f9bd`, the coordinate step and construction gave $20-3.50+0.50+0.25=17.25$. The changed-column example gave $20-3.25+0.50=17.25$, rising to 17.75 with the row-span proof. Complete $E$ and a kernel obtained elsewhere gave $20-5+1.25+0.50=16.75$. An incomplete $E$ with the justified tracked row gave $20-5+0.50+1=16.50$. A missing implication gave $20-4.50+1.25=16.75$. For `ec7fa52b`, the old basis omission gave $20-3.25+0.75=17.50$, and either missing original-column proof gave $20-4+0.50=16.50$.

8. **Both tasks · `null-basis`, `independence-dependent` and the general minor-slip rule — confirmed; certain.** Complete work with two independent minor slips retains at least $20-0.50-0.50=19$. The caps for a missing implication, missing basis justification or incomplete $E$ address missing mathematical evidence. A copied sign in an otherwise complete, correctly tracked calculation remains subject to the once-only slip rule. The German and English task texts and solutions are unchanged from `8865194652`. The changed scoring descriptions agree across languages. The two method discrepancies above occur in both languages and were already present at the baseline.

## Small wording and notation points

- **`3667f9bd` · `four-spaces`, `four-colbasis`, `left-basis`, `left-condition` — certain.** The rewritten records no longer claim that `four-spaces` forbids all partial credit. The algebraic expressions in the changed German and English descriptions use `$...$`. Plain-text column numbers identify columns, and plain-text point values specify scoring amounts.
- **`3667f9bd` · performance manifest — certain.** Against `8865194652`, `four-subspaces` is new at 0.75. The existing `nullspace-basis` and `row-space-from-r` allowances are both 0.50 in the baseline and current files. `left-nullspace-from-e` changed from 1.75 to 0.75, and `left-nullspace-condition` from 1.25 to 0.75.
- **Both tasks · rescoring records — certain.** The two “Reading of the rescoring” links point to `reviews/scoring/u6-closing-2026-12-19-reading.md`, which is absent from the reviewed working copy. Point them to the stored reading when it is available.

Result: not confirmed