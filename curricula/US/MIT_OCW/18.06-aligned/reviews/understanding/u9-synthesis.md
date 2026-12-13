# U9 · Determinants

## Row operations and signed sums

Linearity in one row holds with every other row fixed. Adding two entire matrices may change every row. On the first paper the two shared rows are each doubled. Pulling out both factors gives four times the determinant with the middle row replaced by its sum. A learner can use this calculation to explain why simply adding the two supplied determinants gives the wrong answer.

Elimination and the permutation formula are independent applications of the three defining properties. In the elimination example a swap reverses the sign of the triangular diagonal product. A second reduction, starting by adding a row, gives the same determinant without a swap. At the singular parameter there is no fourth pivot. In contrast, the permutation formula follows by expanding the rows in coordinates and discarding all repeated coordinate rows. A learner can start that work as soon as the three defining rules are available. The separate product and transpose lesson uses the previously learned permuted triangular factorization.

A numerical result by itself cannot show where the permutation signs came from. On the revised first paper, listing all the permutations and their signs while omitting both the assembled determinant and its zero earns at most 16.25/20. The pass mark is 17. A valid signed calculation can still pass without the distinct comparisons of the reversed column orders in dimensions three and four. [Assessment reading](u9-review-b.md)

## Cofactors, inverses and Cramer's rule

Expanding along one row groups the permutation terms. Expanding along a column uses the transpose rule. On the second paper the two contributing cofactors of column two give the polynomial $-4s-2$. The check at zero uses a different expansion. These operations are also the basis of two parallel lessons. Cramer's numerator can be derived directly from column linearity or by expanding along the replaced column. The inverse formula uses row replacement to prove the complete matrix identity. The closing paper requires both lessons.

For the inverse proof, entry $(i,j)$ of $AC^{\mathsf T}$ pairs row $i$ of the matrix with the cofactors of row $j$. If the indices coincide this expands the original determinant. For different indices it expands a determinant with row $j$ replaced by row $i$. Deleting the replaced row leaves its cofactors intact, and the repeated rows make that determinant zero. Two numerical spot checks leave the passage to arbitrary indices open. Even with both checks correct a submission without the general argument earns at most 16.75/20.

For the paper's parameterized matrix the single entry of the inverse is $(1-2t)/(7+t)$, defined for $t\ne -7$. Correctly finding this entry and its zero while omitting the original inverse and both product arguments previously left 17/20. The same submission now earns 13/20 even with full credit on the rest of the paper. A general derivation of Cramer's rule must also be connected to an actual coordinate. [Learning-path reading](u9-review-a.md) · [Omission bounds and alternatives](u9-review-b.md)

## Area and volume

Using edge differences from the same vertex makes the measure independent of translation. The triangle covers half of its parallelogram, whereas the parallelepiped is the whole solid spanned by its edges. The revised second paper checks both numerical determinants. Giving the volume without any spatial determinant calculation, even with correct explanations of shear and scaling, leaves at most 16.75/20. A learner who computes both measures and omits the geometric factor explanation can still earn 19.25/20. That explanation can be credited from the submitted work.

The sixteen independently solved transfer tasks include reconstructing a matrix from its elimination log, explaining which sparse permutation terms can survive, deriving a cofactor from two directions and reasoning about degeneracy and orientation. Each of the eight goals has two bilingual problems and a separately bound review. [Transfer solutions](u9-transfer-reading.md) · [Understanding profiles](u9.jsonl) · [Visual review](u9-visuals.md)
