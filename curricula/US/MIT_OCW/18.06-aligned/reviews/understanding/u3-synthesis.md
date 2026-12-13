# U3 · Factorization, permutations and transposes

U3 asks how to reuse elimination when several right-hand sides share a matrix. Eight understanding goals form one core. One paper covers elimination matrices, inverse products, LU/LDU and computational cost. The other covers transposes, permutations, pivoting and symmetry. Seven recall cards support the unit. Elimination matrices are retrieved through actual row operations in the first paper. [Lecture and reading map](../../lecture-map.md#u3) · [Recall decisions](../recall/README.md)

## Entry and learning path

U3 can be opened directly from Part I. The opening now tells learners which U2 skills unlock the first mathematical goals. With no preparation, none of the eight can be started. After U2 invertibility, the inverse of a product and transposes are available. Knowing how to read a product by rows and columns also opens elimination matrices. These three entries were checked with fresh accounts using the published local Claude connector. Neither U2 closing paper is a prerequisite. [Reader A, including the frontier checks](u3-review-a.md)

Constructing LU uses both the sequence of elimination matrices and the reverse order of their inverses. The diagonal split is worked out on an actual upper factor, including the row with a fractional entry. Learners can now see what happens to the last pivot when a single matrix entry changes. The cost lesson explains the forward and backward triangular solves for each new right-hand side. On the other branch, transposes plus the row and column interpretations support a permutation acting on either side. PA=LU brings these branches together. Its new example swaps rows after elimination has started, moves the earlier multipliers with their rows and checks the product on the original rows in their new order. The symmetry lesson derives its general result both from transposes and from comparing arbitrary column dot products. [Second reading and recomputations](u3-review-b.md)

## Independent assessment and its limits

In the first paper the two first-column operations may exchange their places because their unchanged source row is shared. Both valid orders now receive credit. Reversing a product of general invertible matrices is tested separately. The unknown inverse can be found either by isolating the factor or by verifying a candidate. The question about reusing the factors now identifies the original matrix size, 600. The scaling question still uses the doubled size, 1200.

The second paper gives a fresh permutation. Its row order is 4, 2, 1, 3. Multiplication on the right selects columns 3, 2, 4, 1. Two fixed rows leave two permutations of the other rows. A separate input with a zero initial pivot requires a concrete factorization after the first row exchange. For its parameter variant either valid final ordering is accepted. A general proof that a Gram matrix is symmetric can use a product transpose or the symmetry of the dot product.

| Submission with full credit on unrelated work | Ceiling | Pass mark |
|---|---:|---:|
| LU/LDU paper omits the diagonal split entirely | 12.5/16 | 13 |
| Only the correct time for doubling the dimension in the cost group | 12.75/16 | 13 |
| Only the two output shapes and their comparison in the transpose group | 12.5/16 | 13 |
| Only counts the permutations and those fixing the specified rows | 12.5/16 | 13 |
| Identifies both required swaps and their reason, with no calculations of L or U or check using them | 12.5/16 | 13 |
| Omits the entire upper-factor, factor-pair and reconstruction criterion while earning the three remaining PA=LU criteria | 12.75/16 | 13 |
| Only reads the two mirror entries in the symmetry group | 12.5/16 | 13 |
| Builds the specified permutation correctly but omits its inverse, its column action and both counts | 13/16 | 13 |

A pass requires work on all four groups of each paper. The actual answer distinguishes a calculation from a general proof and identifies which representation a learner handled. For example, an argument giving symmetry for all rectangular matrices earns credit even when the learner omits part of the numerical calculation. The total alone gives no individual recognition for every such step. [Rubrics and worked solutions](../../json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json)

For an external comparison, MIT's 1 March 2010 Quiz 1, problem 1(b), gives two elimination operations and asks for a matrix that reconstructs both the original coefficient matrix and its right-hand side. Its solution composes the elimination matrices and applies the inverse to both outputs. SkillPilot's paper works in both directions on an original full-pivot example and asks explicitly for LU, LDU and reuse costs. The MIT question tests reversal within a larger problem on reduced systems. It gives a reference for that particular independent performance. The U3 papers have no specified time limit. [MIT quiz, problem 1(b)](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/e9bbec7a9a25a87715e8edd75e21d7b9_MIT18_06S10_exam1_s10.pdf#page=1) · [MIT worked solution](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/b7efef974f7a2c8b5c925f5ea8fc9152_MIT18_06S10_exam1_s10_sol.pdf#page=1)

There are two fresh transfer cases per understanding goal in both languages. The delayed-swap case uses different multipliers from the lesson, so the learner has to determine the lower factor anew. The localized figures cover sixteen placements using twelve distinct files. The AI-authored profiles retain E1/G1 status. Human didactic acceptance and observed learner trials have separate records. [Profiles](u3.jsonl) · [Visual review](u3-visuals.md)
