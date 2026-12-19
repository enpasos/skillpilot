# Reading of the path · Ein Graph und seine Inzidenzmatrix

| | |
|---|---|
| Block | Ein Graph und seine Inzidenzmatrix (`2cce85f6-12ec-5d6e-b2b1-d4b36741f37d`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:b06112c8f713dfc9759ed0bef92a8286877df968ec5f728ac7bac324683296e8` |
| priorKnowledgeSha256 | `sha256:d90b573ea90f41b48854ca9284d2f7f6c67dcee8b83379e8d667511cfb7515de` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 15, "Ein Graph und seine Inzidenzmatrix"

## 1. The path

**Big question.** The block asks what the subspaces of a matrix say about currents in a network. It answers with three steps: potentials and N(A), currents and N(Aᵀ), then trees and counting. The order is natural, and each goal builds on the previous one.

**Goal 1: incidence matrix, N(A), rank, grounding.**
- *Teaches:* build A (row = edge, −1 at the start node, +1 at the end node). Ax lists the differences x_j − x_i. Ax = 0 means the potentials are equal along every edge. In a connected graph this gives N(A) = multiples of (1,…,1), so dim N(A) = 1 and r = n − 1. Grounding one node leaves n − 1 independent columns.
- *Carried by:* the house graph (5 nodes, 6 edges) with A written out. After it, a mini-example (edges 1→2, 3→2, 1→3, ground node 2) recovers potentials from differences. It also shows that the third difference is forced, and that the solutions are (2+t, t, −1+t), i.e. unique up to a constant by connectedness.
- *Afterwards the learner can:* write A and Ax, find N(A) and r without elimination, argue the grounding, and reconstruct potentials, including the consistency check and the "which other potentials" argument.
- *Step from example to method:* explicit. The general statement (connected, so any two nodes are joined by a path, so N(A) is the line through the all-ones vector, so r = n − 1) is made in the text itself. The grounding argument is general too ("the only constant vector with a 0 in it is 0"). The rank step uses dim N = n − r from the prior knowledge.

**Goal 2: Kirchhoff's current law, loop currents.**
- *Teaches:* Aᵀy = 0 is the node balance, with row j of Aᵀ having +1 for edges entering j and −1 for edges leaving it. A loop current (+1 along an edge's direction, −1 against it) lies in N(Aᵀ). dim N(Aᵀ) = m − n + 1, and independent loop currents form a basis.
- *Carried by:* the house graph, with the law at node 4 written out, loop currents y₁ (square) and y₂ (roof), and the outer loop equal to y₁ + y₂. The unique-weights example is (y₃, y₆) = (−1, 2), giving c = 2, a = 3, and a check at node 4.
- *Afterwards the learner can:* state the node law and identify the row of Aᵀ it corresponds to. They can build loop currents with signs from the edge directions and argue independence via private edges. They can solve for the weights from two prescribed edge currents and verify the balance.
- *Step to the general method:* mostly explicit. Independence via an edge that belongs to only one loop is shown in the example. "ℓ independent vectors in a space of dimension ℓ form a basis" comes from the dimension prior. The text does not say how to pick which loops are independent; goal 3 supplies fundamental loops.
- *Order:* goal 2 needs r = n − 1 from goal 1 to get dim N(Aᵀ). This works well.

**Goal 3: spanning tree, forests, Euler's formula.**
- *Teaches:* rows of a loop's edges are dependent (the loop current gives the coefficients). Rows of an edge set are independent iff the set has no cycle (leaf argument). Spanning trees have n − 1 edges and their rows form a basis of C(Aᵀ). Each non-tree edge closes one fundamental loop, so ℓ = m − n + 1 and n − m + ℓ = 1.
- *Carried by:* the house with tree {2,3,4,6}, the dependency row1 − row2 − row3 − row4 = 0 for the square, the Euler check 5 − 6 + 2 = 1, the edge set {12,23,34,13,24} with tree {12,23,34}, and the "triangle trap". The reverse count is: 7 nodes and ℓ = 3 give 9 edges, six tree edges and three more.
- *Afterwards the learner can:* decide whether a 4-edge set is a spanning tree (acyclic and reaching all nodes), justify a row-space basis by independence plus dim = r, find the dependency from a loop, and compute m from n and ℓ.
- *Step to the general method:* explicit for independence and counting. The "leaf" argument is stated generally. The idea of growing a spanning tree when a graph is extended is touched only by the reverse-count example. The old/new decomposition of the added edges is not shown.
- *Order:* it helps that ℓ and the loops from goal 2 are available before the tree counting.

## 2. My solution of the closing task

Edges: e1: 1→2, e2: 1→5, e3: 5→2, e4: 3→5, e5: 3→4, e6: 4→5.

**Item 1**

A (6×5, columns are nodes 1 to 5):

```
e1: [-1  1  0  0  0]
e2: [-1  0  0  0  1]
e3: [ 0  1  0  0 -1]
e4: [ 0  0 -1  0  1]
e5: [ 0  0 -1  1  0]
e6: [ 0  0  0 -1  1]
```

Ax = (x₂−x₁, x₅−x₁, x₂−x₅, x₅−x₃, x₄−x₃, x₅−x₄).

*N(A) and rank.*
- The graph is connected: 1–2, 1–5, 5–2, 3–5, 3–4, 4–5 join all five nodes, e.g. 2–1–5–3–4.
- Ax = 0 means all six differences are 0, so potentials are equal along every edge. By connectedness x₁ = … = x₅.
- Hence N(A) = {c·(1,1,1,1,1)}, dim N(A) = 1, and r = 5 − 1 = 4.

*Grounding node 5.* With x₅ = 0, Ax = 0 forces every potential to equal x₅ = 0. So only 0 is in N of the 6×4 matrix of columns 1 to 4, and these columns are independent.

*Potentials with x₅ = 0.*
- e2: x₅ − x₁ = 2 gives x₁ = −2.
- e1: x₂ − x₁ = 3 gives x₂ = 1.
- e4: x₅ − x₃ = −1 gives x₃ = 1.
- e5: x₄ − x₃ = 4 gives x₄ = 5.
- So x = (−2, 1, 1, 5, 0).
- b₃ = x₂ − x₅ = 1 and b₆ = x₅ − x₄ = −5.
- All six differences are b = (3, 2, 1, −1, 4, −5).
- Check: b₃ = b₁ − b₂ = 3 − 2 = 1.

*Other potentials with the same differences.* These are exactly x + t·(1,1,1,1,1) = (−2+t, 1+t, 1+t, 5+t, t). If x and x′ give the same differences, then x − x′ has difference 0 on every edge. Hence it is equal along each edge, so constant by connectedness. With the grounding x₅ = 0 the constant is 0, so the solution is unique.

**Item 2**

*Node 5.*
- Edges entering 5: e2, e4, e6. Edge leaving 5: e3.
- The rule is y₂ + y₄ + y₆ = y₃.
- It is row 5 of Aᵀ (column 5 of A): (0, 1, −1, 1, 0, 1)·y = y₂ − y₃ + y₄ + y₆ = 0.

*Triangles.* The triangles are {1,2,5} (e1, e2, e3) and {3,4,5} (e4, e5, e6).
- **Triangle 1** (loop 1→2→5→1): e1 is followed (+1), e3 is traversed 2→5 against its direction (−1), and e2 is traversed 5→1 against its direction (−1). So y_a = (1, −1, −1, 0, 0, 0).
- **Triangle 2** (loop 3→4→5→3): e5 is followed (+1), e6 is followed (+1), and e4 is traversed 5→3 against its direction (−1). So y_b = (0, 0, 0, −1, 1, 1).
- The opposite orientation just flips signs.

*Balance check for y_a.* Node 1: −y₁ − y₂ = −1 + 1 = 0. Node 2: y₁ + y₃ = 0. Node 5: y₂ − y₃ + y₄ + y₆ = −1 + 1 = 0. Nodes 3 and 4 have no edges in this loop.

*Balance check for y_b.* Node 3: −y₄ − y₅ = 1 − 1 = 0. Node 4: y₅ − y₆ = 0. Node 5: −y₃ + y₂ + y₄ + y₆ = −1 + 1 = 0 (the y₄ and y₆ terms are −1 and +1).

*Basis of N(Aᵀ).* They are independent: e1 is in y_a only and e5 in y_b only (also, their supports are disjoint). dim N(Aᵀ) = m − r = 6 − 4 = 2. Two independent vectors in a 2-dimensional space form a basis.

*Currents with y₁ = 2, y₅ = −1.*
- Write y = a·y_a + c·y_b.
- y₁ = a = 2 and y₅ = c = −1.
- So y = 2y_a − y_b = (2, −2, −2, 1, −1, −1).
- Check, node 5: in = y₂ + y₄ + y₆ = −2 + 1 − 1 = −2, out = y₃ = −2 ✓.
- Check, node 1: −y₁ − y₂ = 0 ✓. Node 2: y₁ + y₃ = 0 ✓. Node 3: −y₄ − y₅ = −1 + 1 = 0 ✓. Node 4: y₅ − y₆ = 0 ✓.

*Why exactly one solution.* Every balanced current is a unique combination a·y_a + c·y_b, because the two form a basis. Edge 1 lies only in triangle 1 and edge 5 only in triangle 2, so y₁ = a and y₅ = c fix the weights.

**Item 3**

*Own spanning tree: {1, 2, 4, 5}.*
- Edges: 1–2, 1–5, 3–5, 3–4. They join 2–1–5–3–4.
- They reach all 5 nodes with 4 = n − 1 edges and no cycle, so this is a spanning tree.
- Rows 1, 2, 4, 5 are independent by the leaf argument:
  - Node 2 is a leaf touching only e1, so c₁ = 0.
  - Then node 4 only touches e5, so c₅ = 0.
  - Then node 1 only touches e2, so c₂ = 0.
  - Finally c₄ = 0.
- dim C(Aᵀ) = r = 4, so 4 independent rows form a basis.

*{1, 3, 4, 6}.* Edges 1–2, 5–2, 3–5, 4–5. They reach 1, 2, 5, 3, 4 with 4 edges and no cycle. **Yes**, a spanning tree.

*{1, 2, 3, 4}.* Edges e1, e2, e3 form the triangle 1–2–5, and node 4 is not reached. **No.**

*Zero row.* Row1 − Row2 − Row3 = 0. Directly, (−1,1,0,0,0) − (−1,0,0,0,1) − (0,1,0,0,−1) = 0. The coefficients (1, −1, −1) are the loop current y_a of triangle 1, and any multiple works. This is because A y = Σ yᵢ·(row i), and y_a ∈ N(Aᵀ) means this combination is the zero row.

*Euler.* n − m + ℓ = 5 − 6 + 2 = 1 ✓, with ℓ = dim N(Aᵀ) = 2.

*Extension to 8 nodes, ℓ = 4.*
- Euler gives m = n − 1 + ℓ = 8 − 1 + 4 = **11 edges in total**.
- That is 11 − 6 = **5 additional edges**.

*Derivation from both graphs.*
- Extend the old spanning tree (4 edges) to a spanning tree of the new graph. It has 7 edges, so 3 new edges attach the 3 new nodes and close no loop.
- The new graph has 11 − 7 = 4 non-tree edges, i.e. 4 fundamental loops. 2 were already in the old graph, so 2 new edges each add one independent loop direction (ℓ goes from 2 to 4).
- Total: 3 + 2 = 5 new edges. Equivalently Δℓ = Δm − Δn = 5 − 3 = 2.

*Methods I would otherwise use.* Elimination on A would give N(A), r, and the independence of columns and rows. Solving the 5×… linear system would give the balanced currents. The path teaches equivalent difference, loop and forest arguments for all three, so none of these is needed.

## 3. Gaps

No blocking gaps. Each item can be done with the path alone.

1. **Item 3, extension (minor).** The task asks for a "fortgesetzter Spannbaum". The path never states that a spanning tree of the old graph can be extended to a spanning tree of the new graph. It also does not state that every new edge attaching a new node closes no cycle. Goal 3 only does the reverse count "7 nodes, ℓ = 3, so 9 edges". A learner can still bridge it, since Euler gives the totals and the decomposition 3 + 2 is intuitive.
2. **Goal 3 and item 3, leaf existence (minor).** The leaf argument tacitly assumes every nonempty forest has a leaf. This is not shown, but it is plausible and a learner can see it.
3. **Item 3, tree validation (minor).** The justification that a given set is a tree is "connected and no cycle" (the path's definition). The shortcut "n − 1 edges and connected implies no cycle" is not taught, but the learner can check cycles directly in this small graph.
4. **Item 2, finding triangles (minor).** Finding loops from an edge list is not taught as a procedure, but this graph is tiny and goal 2 defines loops.
5. **Item 2, orientation (no gap).** The orientation of a loop is a free choice. Opposite orientations change the weights' signs but not the final y, so rubric wording should allow both.

## Call 2 · part A, the answer of call 1 and part B

# Review of "Ein Graph und seine Inzidenzmatrix"

## 1. Comparison

I recomputed every number of the official solution and found no mathematical error.

| Item | My first solution | Official | Who is right |
|---|---|---|---|
| A, Ax | identical | identical | both |
| N(A), rank | span(1,…,1), r = 4 | same, connectedness via node 5 | both; my path 2–1–5–3–4 is equivalent |
| Grounding | x₅ = 0 forces all x = 0 | same | both |
| Potentials | x = (−2,1,1,5,0), b₃ = 1, b₆ = −5 | same | both |
| Other potentials | x + t·𝟙, unique once x₅ = 0, argued through differences | x + c·𝟙 | both, see the remark below |
| Node 5, row 5 of Aᵀ | y₂ − y₃ + y₄ + y₆ = 0 | same | both |
| Loop currents | (1,−1,−1,0,0,0), (0,0,0,−1,1,1) | same | both |
| Basis | disjoint supports, 6 − 4 = 2 | same | both |
| Currents | (2,−2,−2,1,−1,−1) | same | both |
| Own tree | {1,2,4,5} | {2,3,4,6} | both valid |
| {1,3,4,6}, {1,2,3,4} | yes, no | yes, no | both |
| Zero row | r₁ − r₂ − r₃ | same | both |
| Euler, extension | 5−6+2 = 1; m = 11, 5 new (3 tree edges, 2 loop edges) | same | both |

Checks of the official side:
- The graph is a bowtie: two triangles share node 5. It therefore has 3·3 = 9 spanning trees, and "the other eight valid trees" is correct, since {1,3,4,6} is one of the nine.
- The balances at nodes 1–4 give y₂ = y₃ = −y₁, y₄ = −y₅ and y₆ = y₅. Node 5 is then automatically satisfied.
- The step points sum to 12.
- All five ceilings are arithmetically correct.

One remark on the model solution: for "which other potentials" it shows only that shifting by c·𝟙 changes no difference. That every other solution has this form is stated only in the `inc-backward` step text ("Differenz zweier Lösungen ist konstant"), not in the model solution.

## 2. My grade

| Step | Points | Reason |
|---|---|---|
| inc-matrix | 0.5 | A and Ax correct |
| inc-nullspace | 0.5 | N(A), connectedness, r = 4 |
| inc-ground | 2 | argument via N(A) and x₅ = 0 |
| inc-backward | 0.5 | values, b₃, b₆, constant difference |
| kcl-node | 0.25 | |
| kcl-loops | 0.5 | edges, directions, balance check |
| kcl-basis | 0.5 | disjoint supports plus dimension 2 |
| kcl-backward | 1.75 | a = 2, c = −1, uniqueness |
| tree-choose | 2.25 | leaf argument correct, set differs from both given sets |
| tree-test | 0.25 | |
| tree-loop | 0.25 | |
| tree-euler | 2.75 | old and new counts, 3 + 2 split |

Total: 12 of 12. A strict grader might take 0.25 off `tree-euler`, because I did not justify why the old non-tree edges stay non-tree edges. That gives 11.75. The truncated fragment "5×… linear system" in my method remark is ungraded and would cost at most 0.5. A learner who followed the path and worked as I did passes.

## 3. Fair grading

**(a) Other correct methods.**
- Path addition or triangle differences for the potentials, grounding via a spanning tree, forest or leaf arguments for the tree, and difference-based counting are all explicitly allowed.
- One correct route is not named. Column 5 equals minus the sum of columns 1–4, so columns 1–4 span C(A). Since dim C(A) = 4, they form a basis and are independent. Taken literally, the `inc-ground` text could penalize this. The task asks for the grounding argument, so the risk is small.
- `kcl-loops` demands "a check of the balance at a node". A learner who cites only the taught general fact that a loop current balances everywhere could be docked 0.5 by a literal reader.
- The rubric accepts "connected, five nodes, four edges" as a tree criterion. The path never teaches that converse directly. It is derivable, because a connected graph has a spanning tree with n − 1 edges, and that tree would then be the whole graph.

**(b) Small errors.** Each slip costs at most 0.5, only once, and follow-on errors are free. The earlier-values rule keeps method points alive. This is fair.

**(c) Leaving out a performance.**
- All five listed ceilings (9.5, 9.5, 9.5, 9.75, 9.75) are below 10, so no script can pass with a whole indispensable performance missing. Each of the three goals has at least one such performance.
- The two goal-1 performances and `loop-currents` bundle steps. Omitting only `inc-ground` leaves exactly 10.0, and omitting only `kcl-backward` leaves 10.25. Both still pass, but only with no other loss.
- `inc-backward` carries four asked results (potentials, b₃, b₆, the other potentials with justification) for 0.5 points, which is thin.

## 4. Gaps again

Part B uses nothing beyond the path except two things:
- The "connected + n − 1 edges ⇒ tree" shortcut mentioned above.
- The continued spanning tree. The task and `tree-euler` (2.25 of 2.75 points) require a spanning tree of the old graph to be extended to the new graph, with the old non-tree edges staying non-tree. The path teaches only the reverse count ("7 nodes, ℓ = 3 ⇒ 9 edges"). A learner can bridge this, but it is not taught.

Of my first gap list, the leaf-existence, finding-the-triangles and loop-orientation items need no finding. The task names the two triangles, and the rubric accepts multiples, so opposite orientations are fine. The extension item is raised to **fix**, as described above.

## 5. Cards

All three cards are mathematically correct and consistent with the path. Card 1 gives the row rule, card 2 the node rule with loop currents (including the zero current), and card 3 Euler's formula with fundamental loops. No card covers goal 1's main result: N(A) = span(𝟙), r = n − 1 and grounding. None covers the forest criterion either.

## Findings

- **fix** · Goal "Linear unabhängige Kanten mit einem Baum finden…" / task item 3 / `tree-euler` · The task and the model solution use a "fortgesetzter Spannbaum". The path never teaches that a tree of the old graph extends to the new one. It also never teaches that the old non-tree edges stay non-tree, so the new edges split into 3 tree edges and 2 loop edges. Only the reverse count (7 nodes, ℓ = 3 ⇒ 9 edges) is taught. It is bridgeable but untaught, and it carries up to 2.25 points.
- **note** · `inc-backward` / model solution · The model solution shows only that shifting by c·𝟙 changes no difference. The completeness argument (the difference of two solutions lies in N(A) = span(𝟙)) is only in the step text.
- **note** · `inc-backward` · Four asked results and a justification carry only 0.5 points; the weight is low compared with the demand.
- **note** · `inc-ground` · The correct alternative "column 5 = −(columns 1–4) plus dim C(A) = 4" is not named in the step text and could be penalized by a literal grader. The task prescribes grounding, so the risk is small.
- **note** · `kcl-loops` · It requires a balance check at one node. It is unclear whether the taught general loop argument suffices without a numeric check.
- **note** · `tree-choose` / `tree-test` · The criterion "connected with n − 1 edges" is accepted but its converse is not taught as such. It is derivable from the taught spanning-tree statement.
- **note** · general · Omitting only `inc-ground` (2 P) leaves exactly 10.0 and omitting only `kcl-backward` leaves 10.25. Both pass, so the bundled performances are less strict than their names suggest.
- **note** · `inc-matrix` · The block-wide scoring rule is written inside this step's text, which is easily overlooked.
- **note** · cards · No card covers N(A) = span(𝟙), r = n − 1 and grounding (goal 1's main result), and none covers the forest criterion.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared the two editions item by item, including every number, formula, vector and matrix:
- **Part A:** the big question, all three goals, the goal images, the comics (panels, core ideas, stumbling blocks, pilot questions and answers), the lecture segments and timestamps, the closing task, and the linked practice.
- **Part B:** the model solution (matrix and `A**x**` entries, the potentials, `b_3 = 1`, `b_6 = -5`, the loop currents, `**y** = (2, -2, -2, 1, -1, -1)`, the spanning-tree decisions, `5 - 6 + 2 = 1`, and `m = 11` with `3 + 2 = 5` added edges), all twelve scoring steps, the five indispensable performances, and the three cards.
- **Scoring:** the point values sum to 12 in both editions, the pass mark is 10 in both, and the partial points and ceilings (9.5, 9.5, 9.5, 9.75, 9.75) match. The partial-credit and minor-slip rules match, as do the 0.25-point caps and the "other eight valid trees" rule.

English edition: equivalent
