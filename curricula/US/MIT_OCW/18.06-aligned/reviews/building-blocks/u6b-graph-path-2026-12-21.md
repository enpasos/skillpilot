# Reading of the path · Ein Graph und seine Inzidenzmatrix

| | |
|---|---|
| Block | Ein Graph und seine Inzidenzmatrix (`2cce85f6-12ec-5d6e-b2b1-d4b36741f37d`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:ed001dd2c6e0cef82e443dc26b0b0603608c8ffb034fc945e4444b6cad345641` |
| priorKnowledgeSha256 | `sha256:a3a2ac9aa56cb27c7ae952164ba3780ef060b4a6864e0e2023fd272e87fc8010` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 15: "Ein Graph und seine Inzidenzmatrix"

## 1. The path

**Big question → Goal 1 (incidence matrix, N(A), rank, grounding).**
- **Teaches:** how to build A (row per edge, −1 at start, +1 at end). It teaches that Ax lists the differences x_j − x_i. In a connected graph, Ax = 0 forces equal potentials along every path, so N(A) is the line through (1,…,1), dim N(A) = 1 and r = n − 1. Grounding one node removes its column, and the remaining n − 1 columns are independent.
- **Carrying example:** the 5-node "house" graph with its 6×5 matrix, rank 4, and grounding of node 5. I recomputed the matrix and Ax and found no errors.
- **Second example:** a three-edge graph in which potentials are recovered from differences with one node grounded. It shows a consistency condition (the third difference is forced) and ends with the "all (2+t, t, −1+t)" family and the argument that two potential vectors with equal differences differ by a constant.
- **After this goal the learner can:**
  - write A and Ax;
  - get N(A) and the rank without elimination;
  - justify independence of the columns after grounding;
  - recover potentials from differences, check consistency, and describe all other solutions.
- **Step from example to general method:** explicit. The general statement comes first and the example instantiates it. The "path ⇒ equal potentials" step is stated as a fact and not unpacked. The rank comes from n − dim N(A), which the four-subspaces prior goal supplies.

**Goal 2 (Kirchhoff's current law, A^T y = 0, loop currents).**
- **Teaches:**
  - row j of A^T has −1 for edges leaving node j and +1 for edges entering it;
  - a loop current (+1 with the arrow, −1 against it) lies in N(A^T);
  - dim N(A^T) = m − n + 1.
- **Carrying example:** the house, with the node-4 balance, the two loop currents (square and roof), their independence via the edges that belong to only one loop, the outer loop as their sum, and a worked solve for prescribed y3 and y6 (weights a, c). I checked all vectors and the balance and found them correct.
- **After this goal the learner can:**
  - state the node rule as a row of A^T y = 0;
  - read loop currents off a drawing with the sign rule;
  - show that two loop currents form a basis, using the dimension count and the unique-edge argument;
  - write a balanced current with given edge values as a combination of loop currents.
- **Step to the general method:** explicit for "dimension + independent loops ⇒ basis". Cycles are only found from a picture, and no procedure for finding them from an edge list is given here.
- **Order:** it needs r = n − 1 from goal 1, so the order helps. Goal 3 supplies the systematic cycle-finding that goal 2 lacks.

**Goal 3 (spanning tree, independent rows, Euler's formula).**
- **Teaches:**
  - the rows of an edge set are independent exactly when the set contains no cycle, with a leaf argument for one direction and the loop current as the dependency for the other;
  - a spanning tree has n − 1 edges and its rows are a basis of C(A^T);
  - each non-tree edge closes one fundamental cycle, so ℓ = m − n + 1 and n − m + ℓ = 1.
- **Carrying examples:**
  - the house with tree {2,3,4,6} and the dependency "row 1 − rows 2,3,4 = 0" (I verified it);
  - an edge-list example without a picture ({12,23,34,13,24}), including a failing triple and fundamental cycles;
  - the reverse count "7 nodes, ℓ = 3 ⇒ 9 edges".
- **After this goal the learner can:**
  - test an edge set for being a tree;
  - turn a loop current into a row dependency;
  - count cycles and edges with Euler's formula, in both directions.
- **Step to the general method:** explicit.
- **Order:** it builds on goals 1 and 2 and cannot move earlier. The edge-list example shows how to work without a picture, which the closing task needs.

**Overall.** The sequence A → N(A) and rank → N(A^T) and loops → trees and counting is coherent. Every closing-task part has a matching worked pattern in the goals.

## 2. My solution of the closing task

**Setup.** Edges: e1: 1→2, e2: 1→5, e3: 5→2, e4: 3→5, e5: 3→4, e6: 4→5.

### Item 1

A is the 6×5 matrix with rows (columns 1..5):
- e1: (−1, 1, 0, 0, 0)
- e2: (−1, 0, 0, 0, 1)
- e3: (0, 1, 0, 0, −1)
- e4: (0, 0, −1, 0, 1)
- e5: (0, 0, −1, 1, 0)
- e6: (0, 0, 0, −1, 1)

Ax = (x2 − x1, x5 − x1, x2 − x5, x5 − x3, x4 − x3, x5 − x4).

**N(A) and rank.**
- The graph is connected: 1–2, 1–5, 5–2, 3–5, 3–4, 4–5 link all five nodes.
- Ax = 0 means the potentials agree along every edge, hence along every path, hence x1 = … = x5.
- So N(A) = {t(1,1,1,1,1)} and dim N(A) = 1.
- Therefore r = n − dim N(A) = 5 − 1 = 4.

**Grounding node 5.**
- With x5 = 0, Ax = 0 forces all potentials to equal x5 = 0.
- So the only vector in N(A) with x5 = 0 is the zero vector.
- Hence columns 1–4 are independent.

**Potentials with x5 = 0 and differences e1 = 3, e2 = 2, e4 = −1, e5 = 4.**
- e2: x5 − x1 = 2, so x1 = −2.
- e1: x2 − x1 = 3, so x2 = 1.
- e4: x5 − x3 = −1, so x3 = 1.
- e5: x4 − x3 = 4, so x4 = 5.
- So x = (−2, 1, 1, 5, 0).
- b3 = x2 − x5 = 1.
- b6 = x5 − x4 = −5.
- Check: e1 = e2 + e3 gives 3 = 2 + 1, and e4 = e5 + e6 gives −1 = 4 + (−5). Both hold.
- The full difference vector is b = (3, 2, 1, −1, 4, −5).

**Other potentials with the same six differences.**
- All x + t(1,1,1,1,1) = (−2 + t, 1 + t, 1 + t, 5 + t, t).
- Reason: if x and x′ give the same differences, their difference vector has difference 0 on every edge.
- Because the graph is connected, that vector is constant.
- With x5 = 0 only t = 0 remains.

### Item 2

**Node 5.**
- Edges 2, 4 and 6 enter node 5, and edge 3 leaves it.
- The balance is y2 + y4 + y6 = y3.
- This is row 5 of A^T y = 0: (0, 1, −1, 1, 0, 1)·y = 0, i.e. y2 − y3 + y4 + y6 = 0.

**Triangles.**
- Triangle {1,2,5} contains edges 1, 2, 3. Orientation 1→2→5→1: e1 with the arrow (+1), e3 against it (−1), e2 against it (−1). This gives u1 = (1, −1, −1, 0, 0, 0).
- Triangle {3,4,5} contains edges 4, 5, 6. Orientation 3→4→5→3: e5 with the arrow (+1), e6 with the arrow (+1), e4 against it (−1). This gives u2 = (0, 0, 0, −1, 1, 1).
- Opposite orientations only flip signs.

**Check A^T u = 0 at every node.** The nodal rows of A^T are:
- node 1: −y1 − y2;
- node 2: y1 + y3;
- node 3: −y4 − y5;
- node 4: y5 − y6;
- node 5: y2 − y3 + y4 + y6.

Evaluating:

| Node | u1 | u2 |
|---|---|---|
| 1 | −1 + 1 = 0 | 0 |
| 2 | 1 − 1 = 0 | 0 |
| 3 | 0 | 1 − 1 = 0 |
| 4 | 0 | 1 − 1 = 0 |
| 5 | −1 + 1 = 0 | −1 + 1 = 0 |

Both vectors lie in N(A^T).

**Basis.**
- dim N(A^T) = m − r = 6 − 4 = 2.
- u1 and u2 are independent: edge 1 occurs only in u1, and edge 5 only in u2.
- Two independent vectors in a 2-dimensional space form a basis.

**Currents with y1 = 2 and y5 = −1.**
- Every y ∈ N(A^T) is a·u1 + c·u2.
- y1 = a, because edge 1 is only in triangle 1, so a = 2.
- y5 = c, because edge 5 is only in triangle 2, so c = −1.
- y = 2u1 − u2 = (2, −2, −2, 1, −1, −1).
- Check: node 1 gives −2 + 2 = 0, node 2 gives 2 − 2 = 0, node 3 gives −1 + 1 = 0, node 4 gives −1 + 1 = 0, node 5 gives −2 + 2 + 1 − 1 = 0.

**Uniqueness.**
- The representation a·u1 + c·u2 is unique, by independence and dim 2.
- The two prescriptions read off a and c directly, so there is exactly one solution.

### Item 3

**Chosen tree:** edges {2, 3, 4, 5}, i.e. 1–5, 5–2, 3–5, 3–4. It differs from {1,3,4,6} and from {1,2,3,4}.
- **Spanning tree:** node 5 is joined to 1, 2 and 3, and node 3 to 4. All five nodes are reached, there are 4 = n − 1 edges, it is connected, and it has no cycle.
- **Independent rows (leaf argument):**
  - Suppose c2·r2 + c3·r3 + c4·r4 + c5·r5 = 0.
  - Column 1 has a nonzero entry only in row 2, so c2 = 0.
  - Column 2 has a nonzero entry only in row 3, so c3 = 0.
  - Column 4 has a nonzero entry only in row 5, so c5 = 0.
  - Then c4 = 0.
- **Basis:** four independent vectors in C(A^T), which has dim r = 4, form a basis.

**{1,3,4,6}.**
- Edges 1–2, 5–2, 3–5, 4–5.
- All nodes are reached, it is connected, and there are 4 edges with no cycle. Yes, it is a spanning tree.

**{1,2,3,4}.**
- Edges 1, 2, 3 close the triangle 1–2–5, and node 4 is not reached (edge 4 only adds 3–5).
- No, it is not a spanning tree.

**Null row.**
- The loop current u1 = (1, −1, −1) gives row 1 − row 2 − row 3.
- Computation: (−1,1,0,0,0) − (−1,0,0,0,1) − (0,1,0,0,−1) = 0.
- Reason: A^T u1 = 0 says this combination of rows is zero. Equivalently, (x2 − x1) = (x5 − x1) + (x2 − x5).
- Any nonzero multiple also works.

**Euler's formula.** n − m + ℓ = 5 − 6 + 2 = 1 holds, with ℓ = dim N(A^T) = 2.

**Extension to 8 nodes and ℓ = 4.**
- m = n − 1 + ℓ = 7 + 4 = 11 edges in total.
- That is 11 − 6 = 5 new edges.
- The larger spanning tree has 7 edges and contains the old tree's 4 edges, so 3 new edges are tree edges. This matches the 3 new nodes, each needing one connection.
- The remaining 5 − 3 = 2 new edges are non-tree edges, and each closes one fundamental cycle.
- Cross-check: ℓ rises from 2 to 4, i.e. by 2. The old two non-tree edges remain non-tree edges.

**Methods and arithmetic.**
- I naturally would also cross-check N(A^T) by elimination on A^T. The prior knowledge teaches elimination and the nullspace, so the path covers an equivalent method.
- Arithmetic checked as shown above.

## 3. Gaps

I found no blocking gap.

- **Item 2, finding the triangles from an edge list:**
  - Goal 2 only reads loops off a drawing, with no method for an edge list.
  - Goal 3's edge-list example partly covers this.
  - The closing task adds a sketch hint.
  - Severity: minor.
- **Item 3, leaf argument (goal 3):**
  - It assumes that a cycle-free edge set always has a node with exactly one edge from the set, and the text does not argue this.
  - It also does not say that the recursion ends in a single edge with a nonzero row.
  - For small trees the learner sees leaves directly.
  - Severity: minor.
- **Item 3, "four edges form a spanning tree":**
  - The goal's criterion is "connected, reaches all nodes, no cycle", checked by inspection.
  - A shortcut such as "n − 1 edges and no cycle ⇒ tree" is not stated.
  - The learner can avoid it by checking connectivity directly.
  - Severity: minor.
- **Item 2, loop orientation:**
  - The task leaves the orientation of the triangles to the learner, so loop currents and weights may differ by sign from a model answer.
  - The final y is the same.
  - The goal teaches the sign rule, so this is not a content gap.
  - Severity: minor, as a consistency point for marking.
- **Item 3, last part:**
  - The counts rely on the spanning-tree edge count n − 1 and ℓ = non-tree edge count, both taught.
  - The extension assumption is granted by the task.
  - No gap.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 15: "Ein Graph und seine Inzidenzmatrix"

## 1. Comparison with the official solution

| Item | My first solution | Official | Verdict |
|---|---|---|---|
| 1: A and Ax | Same 6×5 matrix and six differences | Identical | Both right |
| 1: N(A), rank | Differences, connectedness, N(A)=span(1,…,1), r=4 | Identical | Both right |
| 1: grounding | x₅=0 forces the null vector to 0 | Same; the official text also offers the diagonal block (−1,1,−1,−1) on rows 2,3,4,6 | Both right; I checked the diagonal entries |
| 1: potentials | x=(−2,1,1,5,0), b₃=1, b₆=−5, family x+t·1 | Identical | Both right; the triangle checks e₁=e₂+e₃ and e₄=e₅+e₆ hold |
| 2: node 5 | y₂+y₄+y₆=y₃, row 5 of Aᵀ | Identical | Both right |
| 2: loops | (1,−1,−1,0,0,0) and (0,0,0,−1,1,1) | Identical | Both right; I re-checked all five node rows |
| 2: basis, weights, y | dim=2, disjoint support; a=2, c=−1; y=(2,−2,−2,1,−1,−1) | Identical | Both right |
| 3: tree | {2,3,4,5} | {2,3,4,6} | Both right; mine differs from both given sets |
| 3: tests | {1,3,4,6} yes; {1,2,3,4} no | Same | Both right |
| 3: null row | r₁−r₂−r₃=0 | Same | Both right |
| 3: Euler and extension | 5−6+2=1; m=11; 5 new = 3 tree + 2 non-tree | Same | Both right |

I found no mathematical error in the official solution or the scoring text. I checked the following points:
- The graph has exactly 3×3=9 spanning trees, so "the other eight" is correct.
- Rows 2,3,4,6 restricted to columns 1–4 give the stated diagonal.
- The balances y₂=y₃=−y₁ and y₄=−y₅, y₆=y₅ are right.
- The step points sum to 12: 0.25+0.25+2.5+0.5+0.25+0.5+0.5+1.75+2.25+0.25+0.25+2.75.
- The "9.5" arithmetic quoted in `inc-ground` is right (1.0 from the other part-1 steps plus 8.5).

My own first answer holds up. Every intermediate claim I re-checked is correct, including the dependency row 1−row 2−row 3 and the unique-edge argument for independence.

## 2. My grade

| Step | Earned | Evidence |
|---|---|---|
| `inc-matrix` | 0.25 | Six rows and six differences written out |
| `inc-nullspace` | 0.25 | Differences, connectedness, dim 1, r=4, no elimination |
| `inc-ground` | 2.5 | Valid grounding proof, signed rows, kernel from differences |
| `inc-backward` | 0.5 | Signed reconstruction (0.25) and the shift argument (0.25) |
| `kcl-node` | 0.25 | |
| `kcl-loops` | 0.5 | |
| `kcl-basis` | 0.5 | Disjoint edges for independence, dim 6−4=2 for generation |
| `kcl-backward` | 1.75 | a from y₁ (0.5), c from y₅ (0.5), vector (0.25), uniqueness (0.5) |
| `tree-choose` | 2.25 | Own tree, tree justification, leaf argument, dim C(Aᵀ)=4 |
| `tree-test` | 0.25 | |
| `tree-loop` | 0.25 | |
| `tree-euler` | 2.75 | 0.25+0.25 counts, 1 (3 tree edges), 1 (2 non-tree edges), 0.25 (sum 5) |

The shared cap on `kcl-loops`, `kcl-basis` and `kcl-backward` is not triggered, because all five required proofs are present. Total: 3.5 + 3.0 + 5.5 = **12/12**. A learner who followed the path and worked as I did passes.

## 3. Fair grading

### (a) Alternative methods

**Valid script, scored 12.** The script does the following:
- It proves independence of columns 1–4 by elimination on the 6×4 matrix.
- It reverses both triangle orientations, giving a=−2 and c=1.
- It gets generation from the node-balance form (y₁,−y₁,−y₁,−y₅,y₅,y₅) assigned to the triangles.
- It picks the tree {1,3,4,5} and proves row independence by the leaf argument.
- It splits the new edges via "7−4=3 tree edges, 4−2=2 further non-tree edges".

Every step is credited as written: `inc-ground` accepts any valid proof, `kcl-loops` accepts any orientation, `kcl-basis` accepts balance-derived generation, `tree-choose` accepts any of the eight trees, and `tree-euler` accepts a combined tree count. I found no correct approach that the step texts penalize. The Euler-difference approach with bare "Baumkanten/Kreiskanten" labels earns only 0.5, but the task expressly requires the split "anhand der Spannbäume", so that is fair.

### (b) Small errors, ledgers per performance

**P1, `incidence-and-grounding`.** The script reverses row 4 (x₃−x₅) and carries it through: x₃=−1, x₄=3, b₆=−3.
- `inc-matrix` loses 0.25.
- `inc-ground` stays at 2.5, because the final sentence of that step says small errors trigger no limit.
- `inc-backward` keeps 0.5.
- Total: 12−0.25 = 11.75.
- A strict reading of "sechs vorzeichenrichtigen Matrixzeilen" would give `inc-ground` 0.25 and `inc-matrix` 0, i.e. 12−2.5 = 9.5 (fail).
- The final sentence resolves this in favor of 11.75 (listed finding).

**P2, `nullspace-and-grounding`.** The script has a label slip in the kernel proof ("edge 5 joins 4 and 5").
- `inc-nullspace` loses 0.25, giving 11.75.
- The same strict-versus-final-sentence question arises.

**P3, `loop-currents`.** The script has a sign slip, c=+1, with y=(2,−2,−2,−1,1,1).
- The c-weight derivation (0.5) is lost at most.
- The inserted-value step (0.25) stays, as a correctly carried follow-on error.
- The other parts of `kcl-backward` stay.
- No cap applies.
- Total: 11.5.

**P4, `spanning-tree`.** A sign slip in a copied row inside the leaf argument costs at most 0.5, giving at least 11.5. The exact deduction is at the grader's discretion.

**P5, `euler-comparison`.** The script slips to m=7+4=12.
- The m-count step loses 0.25.
- The follow-on counts (3 + 3 = 6 = 12−6) are carried correctly and keep their points.
- Total: 11.75.
- The slip does not simplify the later work.

### (c) Omission probes (strongest partial script without the core)

**P1, omit the grounding independence.** The script has everything else, including a rows-only leaf argument in item 3.

| Step | Points |
|---|---|
| `inc-matrix` | 0.25 |
| `inc-nullspace` | 0.25 |
| `inc-ground` | 0 |
| `inc-backward` | 0.5 |
| kcl steps | 3.0 |
| tree steps | 5.5 |

Total: 12−2.5 = **9.5**, which equals the declared ceiling and fails.

- The rows-only argument gets no credit, because the rubric says so explicitly.
- If the leaf argument mentions the column structure, as the model's does, `inc-ground` is credited. The core is then shown elsewhere, so this is not an omission.
- A script with no explicit matrix but in-line signed differences in the recovery already supplies the matrix evidence ("Die sechs Differenzgleichungen genügen"). A script that genuinely avoids all signed differences scores at most 0.25+0.25+0.25+8.5 = 9.25.

**P2, omit the kernel proof.** The grounding proof is valid, by elimination. The kernel and the shift family are stated bare.

| Step | Points |
|---|---|
| `inc-matrix` | 0.25 |
| `inc-nullspace` | 0 |
| `inc-ground` | 0.25 |
| `inc-backward` | 0.25 (reconstruction only) |
| rest | 8.5 |

Total: **9.25**. The declared 9.5 is reached only by omitting the grounding proof (the P1 script), so it is an attainable maximum and not a false ceiling.

- Inverse check: a correct kernel argument implies the grounding fact in one line, but the task demands it explicitly, and the rubric gives 0 without it.

**P3, omit generation.** The script has both loops, independence, the weights, the vector and a uniqueness claim, but no dimension count or balance derivation. Item 3 writes only a bare "2" in 5−6+2=1.

| Step | Points |
|---|---|
| `kcl-loops` + `kcl-basis` + `kcl-backward` | capped at 0.25 together |
| `kcl-node` | 0.25 |
| other steps | 9.0 |

Total: 12−2.75+0.25 = **9.5**, equal to the declared ceiling.

- A bare "2" in the Euler formula does not count.
- If the script justifies ℓ=m−n+1=2 as dim N(Aᵀ) anywhere, the core is demonstrated and it scores 12.
- A bare correct y alone earns 0.25 in `kcl-backward`, so the declared partial of 0.25 is attainable.

**P4, omit the own spanning tree.** The script states a general rule, or uses a given set. `tree-choose` scores 0, so the total is 12−2.25 = **9.75**, equal to the declared ceiling.
- A valid own tree justified only as a tree, with no link to the row basis, also scores 0 (explicit rule).
- A given set scores 0 in `tree-choose`; it is credited in `tree-test` instead.

**P5, omit the split.** The script has 5−6+2=1, m=11 and "Δm=3+2" with labels only.
- `tree-euler` gives 0.5, so the total is 12−2.75+0.5 = **9.75**.
- Variant: 3 tree edges justified via 7−4, but "5−3=2" with no fundamental-cycle explanation. The cap again gives 0.5, so 9.75.

No indispensable performance can be omitted while passing. All five ceilings (9.5, 9.5, 9.5, 9.75, 9.75) are attainable and below 10. Every goal has a failing omission:
- Goal 1: P1 and P2.
- Goal 2: P3.
- Goal 3: P4 and P5.

The node rule alone (`kcl-node`, 0.25) and potential recovery (`inc-backward`, 0.5) can be skipped with a pass.

## 4. Gaps again

Part B uses nothing outside the path, with these small exceptions:
- It adds a rank shortcut: "connected 5-node subgraph with 4 edges has rank 4, so the rows are independent, so no cycle". This is derivable from goals 1 and 3 but never taught in that form. The learner can avoid it by checking connectedness and absence of a cycle directly.
- The extension split needs "added tree edges are all new, old non-tree edges stay non-tree". The task grants the extension and goal 3's count covers it, but the point is implicit.
- The leaf argument in goal 3 does not argue that a cycle-free set has a leaf. The earlier minor gap remains.
- Goal 2 teaches loops only from a drawing, and the closing task supplies a sketch hint. The earlier minor gap remains.

I withdraw nothing from the first gap list, and no gap is blocking.

## 5. Cards

All three cards are correct and consistent with the path.
- Card 1 matches the sign rule and the i≠j restriction.
- Card 2 matches the node rule and the loop-current basis statement. Its back is true for any graph, though the path teaches only the connected case.
- Card 3 matches the Euler formula, the n−1 tree edges and the fundamental-cycle basis.

No card covers goal 1's core: N(A)=constants, r=n−1 and grounding. No origin metadata is supplied, so the release conditions for cards 2 and 3 cannot be checked. Card 3 needs goals 1–3 and should not appear before goal 3.

## Findings

- **listed (E)** · step `inc-ground` / `inc-matrix` · The phrase "sechs vorzeichenrichtigen Matrixzeilen" read strictly would send a script with one reversed row and correct follow-on work from 11.75 to 9.5 (fail) · Reason for the label: the final sentence of `inc-ground` ("Kleine Fehler und ihre korrekt weitergeführten Folgen lösen keine Begrenzung aus") resolves it, so a careful grader gives 11.75.
- **listed (E)** · steps `inc-matrix` / `inc-ground` / `inc-backward` · A script that omits A and Ax in item 1 but uses all six signed differences in the recovery could be scored 12 or 9.5, depending on whether in-line differences count as the matrix evidence · Reason for the label: "Nachweise an jeder Stelle" and "Die sechs Differenzgleichungen genügen" settle it for a careful grader, and the task also asked for A and Ax.
- **listed (E)** · step `inc-ground` · The task says "Erde Knoten 5, um zu begründen", but the rubric accepts any valid independence proof for columns 1–4, including elimination or the diagonal block in item 3 · Reason for the label: the rubric states that restricting to columns 1–4 already is the grounding, and the independence of those columns is the skill tested, so no wrong score results.
- **listed (E)** · step `tree-choose` · "Teilpunkte" for incomplete arguments are allowed, but the 2.25 points have no sub-allocation · Reason for the label: a careful grader awards proportionally, and any recognizable credit already lifts an otherwise perfect script (9.75) to the pass mark.
- **note** · step `inc-ground` · About 2.25 of its 2.5 points are conditional on the matrix and kernel evidence, so one missing 0.25 item costs 2.5 in total · Reason for the label: this is a distribution-of-points wish; the rubric states the cascade expressly, and no mathematical claim is wrong.
- **note** · steps `kcl-loops` / `kcl-basis` / `kcl-backward` and `tree-euler` · The cliff rules (0.25 total, or 0.5 total) turn one missing sentence into a 2.25–2.5 point loss · Reason for the label: this is a design choice about severity, applied consistently with the declared ceilings.
- **note** · general (the `incidence-and-grounding` and `nullspace-and-grounding` performances) · The declared 9.5 is the maximum only when the grounding proof is omitted. Omitting only the matrix half or the kernel half gives at most 9.25, and removing the whole performance gives 9.0 · Reason for the label: the declared ceiling is attainable and still below the pass mark, so it is not false, only conservative.
- **note** · general · The node rule (`kcl-node`) and potential recovery (`inc-backward`) are not indispensable; omitting either passes · Reason for the label: this is a weighting question, and the goals' main skills are protected by the five performances.
- **note** · goal "Die Ströme bestimmen, die die kirchhoffsche Knotenregel erfüllen" · Triangles are found from a drawing only, and the closing task relies on a self-drawn sketch · Reason for the label: a minor path gap; the edge-list example in goal 3 and the sketch hint cover it.
- **note** · goal "Linear unabhängige Kanten mit einem Baum finden…" · The leaf-existence step is not argued, and the rubric's rank shortcut and the "old non-tree edges stay outside" step are implicit · Reason for the label: all are derivable, the task grants the extension, and a direct check avoids each.
- **note** · cards · No card covers goal 1 (N(A)=constants, rank n−1, grounding), and the card-2 back does not say "connected" and adds "einschließlich des Nullstroms" · Reason for the label: wording and coverage wishes; the statements are true.
- **note** · cards · No origin metadata is shown, so the release condition for the shared cards 2 and 3 cannot be checked · Reason for the label: missing information, not a defect in the content.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1 (incidence matrix, nullspace, grounding).**
- Both editions state the same conditions: finite graph, distinct endpoints, connectedness tested ignoring direction, and the row rule −1 at the start node and +1 at the end node.
- The example graph has the same six edges (1→2, 3→2, 4→3, 1→4, 3→5, 5→4). The 6×5 matrix and Ax agree row by row.
- Both give N(A) as the multiples of (1,…,1), dim 1, rank n−1, and the same grounding argument.
- The recovery example (edges 1→2, 3→2, 1→3, node 2 grounded) gives x₁=2, x₃=−1 and a third difference of −3 in both. The family (2+t, t, −1+t) is the same.
- Image, comic alt text and panels 1–4 agree. This includes the 4-node/5-edge net, rank 3, and the n=7, m=10 question with answer 1 and 6. The lecture timecodes are identical.

**Goal 2 (Kirchhoff).**
- Both give row j of Aᵀ as −1 for leaving and +1 for entering, the same loop definition, and dim N(Aᵀ) = m−n+1.
- Node 4 law: y₄+y₆=y₃. Loop currents are (1,−1,−1,−1,0,0) and (0,0,1,0,1,1). Outer loop is (1,−1,0,−1,1,1).
- Weight example: c=2, a=3 gives (3,−3,−1,−3,2,2), and the node-4 check is −1=−1. Both editions match.
- Comic: u₁=(1,1,−1,0,0), u₂=(0,1,0,1,−1), outer loop (1,0,−1,−1,1). I re-derived these from the edge list and they hold in both. The tree question (n=4, m=3) has dim 0 and y=0 in both.

**Goal 3 (trees, Euler).**
- Both state the forest criterion with the leaf argument, spanning tree {2,3,4,6}, and the row relation row1−row2−row3−row4 = 0 (checked). Euler gives 5−6+2=1.
- The undirected example 12,23,34,13,24 gives the same fundamental loops and 5−4+1=2. The 7-node, ℓ=3 case gives 9 edges.
- The n=6, m=9 comic gives 5 tree edges and ℓ=4. The alt-text relation row1+row2−row3=0 holds in both. The lecture link is identical.

**Prior knowledge.** I checked all 25 goals, including the separately scoped task-only requirements, for numbers, equations and conditions. These all agree: the vectors, systems, matrices and parameter cases, the special solutions, and the plane/line examples. I found no difference.

**Closing task.**
- The edge list is identical.
- Items 1–3 ask the same things in both editions: the same potentials (3, 2, −1, 4 on edges 1, 2, 4, 5), the same currents (y₁=2, y₅=−1), the same instruction to choose a tree differing from both supplied sets, the same 8 nodes with cycle dimension 4, and the same split question.
- The slip rule is the same: at most 0.5 in the step where it occurs, and follow-through earns full credit.
- The maintained-misconception rule is the same.
- Practice links are the same.

**Model solution.**
- A, Ax, x=(−2,1,1,5,0), b₃=1 and b₆=−5 are the same. I re-derived them from the edges.
- N(A) is the same.
- y=(2,−2,−2,1,−1,−1) is the same.
- Tree argument, zero row, m=11 and the 3+2 split are the same.

**Scoring.** Step points are identical: 0.25, 0.25, 2.5, 0.5, 0.25, 0.5, 0.5, 1.75, 2.25, 0.25, 0.25, 2.75. They sum to 12 in both, and the pass mark is 10.

Partial-credit and cap checks:
- inc-ground: both editions give 2.5 with both extra proofs, and 0.25 with one or none. Both give the same 0.25+0.25+0.5 plus 8.5 = 9.5 illustration.
- kcl-backward: 0.5+0.5+0.25+0.5 = 1.75, and 1.5 without the numeric substitution.
- Shared loop/basis/weights cap: 0.25 once in both, in the first creditable step, and a bare vector earns 0.25 in the last step.
- tree-euler: 0.25+0.25 = 0.5 base; then 1+1+0.25 = 2.25. If either contribution has no reasoned attempt, the cap is 0.5.
- tree-choose: 8 other valid trees, since 9 spanning trees minus the supplied one. Zero for a supplied set or no case-specific support.
- Scoring for an omitted performance, a correct alternative (equivalent methods) and a minor slip is the same in both editions.

**Performances.** The ceilings match in both editions.
- incidence-and-grounding and nullspace-and-grounding: partial 0.25, ceiling 9.5.
- loop-currents: 12−2.75+0.25 = 9.5.
- spanning-tree: 12−2.25 = 9.75.
- euler-comparison: 12−2.75+0.5 = 9.75.

**Cards (3).** The incidence row rule, the Kirchhoff statement (including the zero current), and n−m+ℓ=1 with the fundamental-loop basis agree.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:ed001dd2c6e0cef82e443dc26b0b0603608c8ffb034fc945e4444b6cad345641`, priorKnowledgeSha256 `sha256:f0622a0ac6bd7e8987879ca865bb550b337fa3b1490dcde618d6e5dcb362c108`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
