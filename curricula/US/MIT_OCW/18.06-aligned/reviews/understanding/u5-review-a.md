# U5 · Teaching, prerequisites and profile reading A

Reader A worked the original bilingual course at `4b14858ee0` on 13 December 2026, checked the five prerequisites and their downstream uses, and recalculated both earlier papers. Reader A subsequently authored the U5 revisions and ten fresh cases. Reader B independently solved the prompts before comparing the published expectations, checked both scoring boundaries, and examined the visuals in each language. [Reading B](u5-review-b.md) · [Native profiles](u5.jsonl)

## Two local coach accounts

Both German Claude MCP runs started in chat with AutoPilot off, a fresh H2 learner, the Part I opening and then the U5 opening. The table lists mathematical U5 goals and papers in the returned frontier. Eligible activities elsewhere and released cards also appeared.

| Completed preparation | Observed U5 frontier |
|---|---|
| U5 opening without U0–U4 preparation | No mathematical U5 goal |
| U4 nullspace, without U4 solvability or U2 | Pivots and rank |
| Pivots and rank | Special solutions |
| Special solutions, no U2 | Baseline had no next U5 goal. Revised course offered reduced form. |
| Revised course after reduced form, U4 solvability still open | First closing paper |
| With U4 solvability added | Complete solution and first paper |
| After complete solution, without U2 invertibility | First paper only |
| U2 invertibility and its prerequisites, without U2 Gauss–Jordan | Revised course offered rank cases and the first paper. Baseline still had no reduced form until U2 Gauss–Jordan. |
| Revised course after rank cases | Both papers, even with U2 inversion and U3 still open |

The entire U5 entry path uses U0 coordinates and combinations, U1 matrix form, row and column pictures, forward elimination, back substitution and singular cases, then U4 vector spaces, subspaces, column space and nullspace. U4 solvability supplies the later consistency interpretation. U2 invertibility draws on matrix product entries and order rules and their U1 matrix-vector and U0 dot-product prerequisites. No prior closing paper was used on either run.

## Lesson decisions

| Goal | Prerequisite and independent action |
|---|---|
| Pivots and rank | U4 nullspace brings elimination and the homogeneous solution set. The learner needs a pivot search across all remaining rows and the option to skip a column without using a row. In the new example one available entry is −3 even when another candidate vanishes. The rank remains two in that case. Row dependence and reversible operations explain the zero row and preservation of the kernel. U5 special solutions consumes this result. |
| Special solutions | Pivot and free columns identify which variables can be assigned. Setting the free tuple to a unit vector produces one normalized solution. The proof of completeness now subtracts a combination with the same free coordinates and forces all pivot differences to zero. A generating vector with two free ones is not special. If no column is free there are zero special solutions and the kernel contains only zero. U5 reduced form reuses exactly these normalized directions. |
| Reduced form | The existing U5 preparation supplies reversible row operations. The two additional steps, normalizing a pivot and clearing above it, are worked locally. For the new interleaved example the free columns of R are (2,0),(7,−2). The unit entries of the special solutions occupy coordinates 2 and 4. A reverse reconstruction negates the pivot entries and checks the result. Computing an inverse on an augmented identity is outside this calculation. Its first explicit later use is U6 left nullspace, where the transformed identity gives row dependencies. That later goal directly requires U2 Gauss–Jordan. On a third fresh H2 account, after all other direct and transitive prerequisites were worked in chat, the only available U6 mathematical goal was row space. Completing U2 Gauss–Jordan then offered both row space and left nullspace. |
| Complete solution | U5 reduced form supplies the homogeneous part and U4 solvability the image interpretation. Every attainable right-hand side must satisfy every zero-row condition. In the added three-row system a compatible right-hand side must meet two distinct equations. The worked change of particular solution translates the same kernel and restricting one coordinate selects a parameter. U5 rank cases uses the resulting distinction between existence and freedom. |
| Rank cases | Requires the complete solution and the U2 conceptual invertibility test. The square, full-rank case explicitly asks for the connection to invertibility. Listing columns and comparing the input and output dimensions distinguishes uniqueness conditional on consistency from existence for every target. The rectangular example switches rank at k=0 and has consistency restrictions on both sides of that switch. U6 independence uses the link between free variables and the zero kernel. |

There is one opening, five understanding goals, one deck and two closing papers. All graph requirements resolve and the direct edges are transitively minimal. Exactly one downstream goal, U6 left nullspace, changes its direct preparation. Its existing text actually performs the simultaneous reduction of the coefficient matrix and an identity matrix and reads a basis from the latter. [Recall review](../recall/README.md)

## Assessment trials

Paper 1 passes at 12/15. On the baseline a student could omit all three forward reduced-form criteria and still earn 12. On the revised paper those omissions leave 11.25. Omitting the second special direction, the complete-kernel criterion and the forward reading of the nullspace matrix gives 10.75, down from 12. Without any actual elimination at the first staircase criterion the ceiling is 11.75. Leaving both normalized-direction criteria entirely blank caps the paper at 11.5. Two correct bare directions receive 0.5 each and allow 12.5. Other row orders and pivot scalings can document the same reversible operations. An arbitrary generating family with proof can describe the kernel, while the two normalized special solutions remain explicit separate demands. A correct reduced matrix and a valid derivation from its free columns can still pass without the actual normalization steps on paper. Omitting both reverse reconstruction criteria alone still permits 13.75.

In the first paper, the last candidate is q+4. At q=−4 the special vectors are (5,−1,1,0) and (−6,2,0,1). Else only the first remains. The reversed example has pivot columns 1 and 3. Multiplication by its reconstructed rows (1,−3,0,4),(0,0,1,−5) annihilates both given vectors. These results also hold for a learner who normalized an earlier row before doing the subtraction.

Paper 2 passes at 11/13. The earlier omission of the general consistency condition and the two-direction argument left 11. The revised paper awards 2.5 and 2.25 points respectively. Checking the supplied target alone for the condition caps the paper at 10.75. Omitting the entire two-direction argument, the full-column-rank analysis or the full-row-rank analysis independently also leaves 10.75. Proving only that each parameter solves the system can still earn 11.75 overall. The use of a different free parameter is valid whenever the solution set is the same. In the baseline an alternate calculation using the original second equation gave x=1−3z without dividing by the stipulated first pivot 2. The revised criteria credit it.

The last row of the coefficient matrix in paper 2 equals twice the first minus three times the second. Hence b₃=2b₁−3b₂ is necessary and sufficient. At the specified right-hand side the solutions are (1,−1,0)+c(−3,−1,1), and the unique first-zero vector occurs at c=1/3. Taking (1,1,1) as the particular solution yields target (4,4,−4). In the rank comparison the exceptional value is t=4. Outside it every attainable target has exactly one solution, while some targets are inconsistent. Individual answers determine which implications or rank cases were actually demonstrated. [Current rubrics and solutions](../../json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json)

## Ten bilingual transfer cases

| Goal | Independent checks |
|---|---|
| Pivots and rank | The first family has only pivot 2 at h=2 and pivots 2,4 otherwise. For the construction, rows (0,1,3,1), (0,2,6,5), (0,0,0,−3) meet both the dependency and pivot constraints. |
| Special solutions | The three free coordinates 2,−1,3 produce (2,−15,−1,6,3). With noncanonical generators p,q, the normalized directions are their half-sum and half-difference. |
| Reduced form | The five-column matrix has reduced pivot equations with coefficients 3/2,13/2 and −3. The independently reverse-constructed rows are (1,−2,0,3,0),(0,0,1,−2,4). |
| Complete solution | The first target requires k=2, with family (−3,2,0)+t(7,−3,1). The second case imposes b₂=2b₁ and b₃=−b₁. The two proposed particular solutions differ by (−1,0,1). |
| Rank cases | At h=−1 the map reaches just targets with second coordinate zero and has two free variables. Otherwise every target is attained with one free variable. A tall full-column-rank example has unattainable targets even with zero kernel. Keeping its top square block preserves the kernel and yields a unique solution for every target in the new output space. |

The five native E1/G1 records and all ten problems were schema-validated and read in both configured book models. Exact matrix arithmetic independently checked both paper solutions and the counterfactual ceilings. The bilingual `examData` digests in sorted-key compact UTF-8 JSON are `12bb6ec0523bfd8be89fdf30cb1da95ae2ce25cf4f3b4f037c2340ef3713fe4f` and `6a5474a26b7d2ee2901aed0c1f0a1f27996a15975c0dbb86026036ba5ed40d86`. The profile-file SHA-256 is `d9cbeae7c2ddf542ed0f1a217a0748643b24cb2597368979db95f11f95eabeb8`. This is a review of the course and its local delivery. Human teaching judgment and observed learner results require their own evidence.
