# U2 · Matrix products and inverses

How can one matrix express the action of two successive operations, and when can the input be recovered? Learners start from the matrix–vector product. U2 then has four parallel ways to study matrix products. The invertibility decision also uses the classification of systems from U1. Computing the inverse uses that decision and the interpretation of columns as independent right-hand sides. The seven goals belong to the same core, with two assessments and seven recall cards. [Source scope](../../lecture-map.md#u2) · [Reader A, including the connector entry check](u2-review-a.md) · [Reader B, including individual scoring limits](u2-review-b.md)

## Following the path

A fresh learner can open U2 immediately. The opening now tells them where to start when no mathematical U2 goal is available yet. After U0 coordinates, linear combinations and dot products and the U1 matrix-form and matrix–vector goals, the actual coach frontier offers the product-entry goal. Completing it opens the four product-related siblings. A learner with this preparation can begin without completing all of U1. Elimination and solution classification enter later where they are needed.

The lessons now demonstrate how to recover a missing coefficient, construct a new input column, factor a matrix as a single column times a row, and show why the factorization can fail. The block lesson uses a rectangular unknown and checks the inner cuts. The laws lesson characterizes when a diagonal matrix with distinct entries commutes with another matrix. The invertibility lesson distinguishes existence of a solution for every right-hand side from uniqueness. The final lesson normalizes a complete augmented row with a nonunit pivot and checks the resulting inverse column.

## What the tasks establish

The first task uses integer data, prescribed methods and an unknown block. In its block square the upper right result is $PQ+Q$. Changing the order to $QP+Q$ produces a different matrix. Both parameter construction and verification admit equivalent methods. For example, $(1,1,5)$ and $(4,0,12)$ are different inputs producing the requested output $(4,4)$. A weighted column sum or both row dot products can certify this.

| Work shown, with all unrelated work correct | Ceiling | Pass mark |
|---|---:|---:|
| Only the two output shapes in the entry-and-shape group | 12.5/16 | 13 |
| Only the cuts and the block setup in the block group | 12.5/16 | 13 |
| Correct setup and the three easy blocks of the square, upper right block and all remaining block work omitted | 13/16 | 13 |
| Whole-row and whole-column combinations omitted, correct construction and explanation of a new output column retained | 14/16 | 13 |
| All three outer-product summands and their sum omitted, correct factorization and impossibility argument retained | 14/16 | 13 |
| Laws and invertibility correct, then only augmentation and forward elimination | 10.75/15 | 12 |
| No clearing above any pivot, allowing augmentation, forward work, whole-row normalization and an independent column check | 11.75/15 | 12 |

The second task formerly awarded 12/15 for the first two items plus augmentation and forward elimination. Now an actual upward operation is needed to pass. A guessed inverse cannot earn the points for reading the result from the augmented matrix. Full credit on the claim of exactly one solution requires establishing existence and uniqueness. A pass alone does not certify every intermediate calculation. The submitted work determines whether a learner actually handled the noncommuting blocks, gave both product representations, justified uniqueness or checked the inverse column.

MIT's Quiz 1 on 1 March 2010 also asks learners to exploit structure in a block matrix. Problem 2(c) uses four copies of a rectangular matrix and asks for the reduced echelon form of the whole matrix. The published solution reuses the reduction of one copy and eliminates the duplicated block row. SkillPilot's task instead requires a block square and an unknown off-diagonal block, with two different inner matrix products. The comparison concerns independent use of block structure. This U2 task sets no exam time limit. [MIT quiz, problem 2(c)](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/e9bbec7a9a25a87715e8edd75e21d7b9_MIT18_06S10_exam1_s10.pdf#page=2) · [MIT solution](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/b7efef974f7a2c8b5c925f5ea8fc9152_MIT18_06S10_exam1_s10_sol.pdf#page=2)

The profile author supplied fourteen fresh cases in both languages. Reader B independently solved all fourteen. An additional numerical check reproduced the products, null witnesses, changed block cuts and both inverse calculations. The cases include a row change followed by a column change, a product with incompatible block cuts and a row operation incorrectly applied to only half the augmented matrix. The records retain their AI-candidate E1/G1 status. The native book loader checks both language editions of each case. The visual review covers ten actual assets across fourteen language placements. [Profiles](u2.jsonl) · [Visual review](u2-visuals.md) · [Recall decisions](../recall/README.md)
