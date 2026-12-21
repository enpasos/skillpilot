# Reading of the path · Lineare Unabhängigkeit, Basis und Dimension

| | |
|---|---|
| Block | Lineare Unabhängigkeit, Basis und Dimension (`e96ffbb9-7d54-5276-b036-addc69c6d974`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:8d4e1bb5f2a39cb0ef0dbea311e507c7f246bb3379293116304546d9097c37ce` |
| priorKnowledgeSha256 | `sha256:786b0cec3d6a173deb67ab1c0c75c15d8998781d93fe4ad5a2b852f586b547c6` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 12: Lineare Unabhängigkeit, Basis und Dimension

## 1. The path

**Big question.** "How many vectors do you need at least to describe a whole space?" The four goals answer it in this order: test redundancy (1), define span and basis (2), count basis vectors, which gives the dimension (3), and compute that count for a column space (4).

**Goal 1: deciding independence.**
- **What it teaches.**
  - The definition via the trivial combination.
  - The column test: the vectors are independent iff N(A) = Z, i.e. r = n, i.e. no free variable.
  - A nonzero vector in N(A) gives the coefficients of a dependence.
  - A set containing 0 is dependent.
  - Two vectors are dependent iff they lie on a line through 0.
  - More than m vectors in R^m are always dependent.
- **Carrying example.** v1, v2, v3 in R^3. The arithmetic checks: the rows after elimination are (0,5,−5) and (0,−7,7), column 3 is free, and x = (−3,1,1) gives the relation −3v1+v2+v3 = 0. The second example, with parameter h, solves by substitution and shows one entry deciding independence, although no two columns are collinear. The comic adds the "pairwise non-collinear is not enough" lesson.
- **Step to the general method.** This is explicit: the general statement (columns, Ac, N(A) = Z, special solution gives the coefficients) comes first, and the example follows it. Elimination, free variable and back substitution come from the prior goals on special solutions and on pivots and rank.
- **What the learner can do afterwards.**
  - Test independence by elimination.
  - Produce a nonzero relation.
  - Handle a parameter in a pivot position.
  - Argue "more vectors than components → dependent".
- **Weak point.** The link "independent ⇔ the coefficients are determined uniquely" is not stated. It is only available through the prior goal on classifying solutions (square case: n pivots give a unique solution; a free variable with no contradiction gives infinitely many).

**Goal 2: span and basis.**
- **What it teaches.**
  - Span means all linear combinations.
  - A basis is independent and spanning.
  - n vectors in R^n form a basis iff the square column matrix is invertible.
  - Independent vectors that do not span R^n are still a basis of what they span.
- **Carrying example.** u = (1,1,0) and w = (0,2,1) form a basis of their plane. (0,0,1) is not reached: the first two components force c = d = 0, but the third component is 1. Adding u+w destroys independence; adding (0,0,1) gives pivots 1, 2, 1, which I checked. The (2,1,t) example shows the pattern "solve for the first two coordinates, read off the third".
- **Step to the general method.** The invertibility criterion is stated before the example, and the example applies it. Showing that something is not spanned by a concrete vector is demonstrated. The justification "invertible ⇒ N = Z and every b reachable" is only a sketch, but it is enough.
- **What the learner can do afterwards.**
  - Test a basis of R^n by pivots.
  - Refute spanning with a concrete vector.
  - Distinguish the two basis properties.
- **Order.** Good: it needs the independence test from goal 1 and invertibility from the prior knowledge.

**Goal 3: dimension.**
- **What it teaches.**
  - All bases of a space have the same size d.
  - More than d vectors are dependent.
  - Fewer than d vectors never span.
  - d independent vectors are automatically a basis, and so are d spanning vectors.
  - dim Z = 0 (the only basis is the empty set).
- **Carrying example.** The plane of u, w has dim 2. Their sum and difference lie in the plane, are independent, and so are a basis without a span check. The p, q, t example adds the case t = 1.
- **Step to the general method.** The shortcut is stated in general form and the example applies it. The justification of "equal basis sizes" is only an asserted claim ("in a space spanned by n vectors, more than n are dependent"). Goal 1 proves this only for R^m. Nothing later depends on this being proved, and the learner can use it as a fact.
- **What the learner can do afterwards.** Replace the span check by a count and use dimension to rule out configurations.
- **Order.** Helps goal 4 (for "any r independent columns").

**Goal 4: basis and dimension of C(A).**
- **What it teaches.**
  - Eliminate to U and read off the pivot positions.
  - Take those columns **of A** as a basis of C(A).
  - dim C(A) = r.
  - Row operations preserve N but can change C.
  - Any r independent columns of A also form a basis.
- **Carrying example.** The 4×3 matrix. I checked the elimination, the pivot columns 1 and 3, and column 2 = −3·column 1. The text also shows that column 3 of U is not in C(A).
- **Step to the general method.** This is explicit. The general rule and its two proofs (independence via A x = 0 with free variables 0, spanning via the special solutions) come first, and the example follows.
- **What the learner can do afterwards.**
  - Find a basis and the dimension of C(A).
  - Say why the columns of U are the wrong ones.
  - Choose other bases among independent columns of A.
- **Order.** Last position is right.

**Overall.** The sequence is coherent, and each goal's worked example matches the task's item types closely. For example, the h-example matches item 1, the (0,0,1) and plane-completion examples match item 2, and the sum/difference example matches item 3. The goal 4 example matches item 4, and the "row swap changes the column space" example matches the pivot-column question in item 4.

## 2. My solution to the closing task

**Item 1.** The matrix of columns u1, u2, u3 is

A = [1 2 0; −1 1 3; 2 1 k].

- R2 + R1 gives (0, 3, 3).
- R3 − 2R1 gives (0, −3, k).
- R3 + R2 gives (0, 0, k+3).
- The pivots are 1, 3, k+3.

**k ≠ −3.**
- There are 3 pivots, so no free variable and N(A) = Z.
- The columns are independent.
- Back substitution fixes the settings for any given displacement, so they are unique.

**k = −3.**
- There are only 2 pivots, and column 3 is free.
- With x3 = 1: 3x2 + 3x3 = 0 gives x2 = −1, and x1 + 2x2 = 0 gives x1 = 2.
- Settings (2, −1, 1), all nonzero.
- Check: 2(1,−1,2) − (2,1,1) + (0,3,−3) = (2−2+0, −2−1+3, 4−1−3) = (0,0,0). ✓
- A measured displacement b = A x0 is also produced by x0 + t(2,−1,1) for every t. So the settings are not unique.

**Any fourth vector v.**
- [u1 u2 u3 v] is 3×4.
- There are at most 3 pivots and 4 columns, so at least one free variable.
- N ≠ Z, so the four vectors are dependent.

**u1, u2, 0.** 0·u1 + 0·u2 + 1·0 = 0, with a coefficient ≠ 0.

**Three nonzero dependent vectors, no two collinear.**
- Take (1,0,0), (0,1,0), (1,1,0).
- No one is a multiple of another.
- Relation: 1·(1,0,0) + 1·(0,1,0) − 1·(1,1,0) = 0.

**Item 2.**

**{u1, u2} as a basis of P.**
- u1 and u2 are not multiples of each other: (2,1,1) ≠ c(1,−1,2), since c = 2 would give second component −2.
- So they are independent.
- By the definition of P they span P.
- So they are a basis of P.

**{u1, u2} in R^3.** Independence holds and spanning fails. Test (0,0,1).
- c u1 + d u2 = (c+2d, −c+d, 2c+d).
- The first two components force c = d = 0.
- The third component is then 0 ≠ 1.
- So (0,0,1) is not reached.

**Choice of w.**
- The matrix [u1 u2 w] has third column (a, b, 0).
- R2 + R1 gives (0, 3, a+b) = (0, 3, 4).
- R3 − 2R1 gives (0, −3, −2a).
- R3 + R2 gives third pivot 4 − 2a.
- Three pivots iff a ≠ 2.
- Choose a = 1, b = 3, so w = (1,3,0). Then a, b > 0 and a + b = 4, and the pivots are 1, 3, 2.
- The matrix is invertible, so {u1, u2, w} is a basis of R^3.
- w can also serve as the vector not reached by {u1, u2}. Solving c u1 + d u2 = (1,3,0) leads to a contradiction. Equivalently, a = b = 2 would be the excluded case (the vector then lies in P).

**Four vectors u1, u2, w, u1+w.**
- Spanning holds. Every b in R^3 is a combination of u1, u2, w, and the fourth vector gets coefficient 0.
- Independence fails. There are 4 vectors in R^3, and explicitly 1·u1 + 1·w − 1·(u1+w) = 0.
- So the set is not a basis.

**Exceptional case k = −3.**
- u3 = u2 − 2u1 = (0,3,−3), which lies in P.
- Two bases of P: {u1, u2} and {u1, u3}. Also {u2, u3}.
- {u1, u3} is independent: u3 has first component 0, so it is not a multiple of u1.
- {u1, u3} spans P: u2 = u3 + 2u1 lies in span{u1, u3}, and u3 is in P.
- {u2, u3} is analogous, with u1 = (u2 − u3)/2.
- Alternatively, dim P = 2, so any 2 independent vectors of P form a basis.
- All three together are not a basis: 2u1 − u2 + u3 = 0 (dependent).
- Equivalently, the matrix has only 2 pivots.

**Item 3.**

**dim P = 2.** {u1, u2} is a basis with 2 vectors.

**Test runs.**
- Choose settings (1,1) and (1,−1).
- The displacements are u1+u2 = (3,0,3) and u1−u2 = (−1,−2,1).
- Both lie in P, as combinations of u1, u2.
- They are independent: (−1,−2,1) is not a multiple of (3,0,3), because of the second component.
- Two independent vectors in a space of dimension 2 form a basis.

**Not suitable pairs.** (1,1) with (−1,−1), and (1,−1) with (−1,1).

**Three independent vectors in P?** No: more than d = 2 vectors are always dependent.

**dim span{u1, u2, u3}.**
- For k = −3 it is P, so dimension 2.
- For k ≠ −3 there are 3 pivots, so the three vectors are independent and form a basis of R^3. Dimension 3.

**V in R^5 with a basis of 3 vectors.**
- dim V = 3.
- Two vectors cannot span V, since fewer than d vectors never span.
- Four vectors in V cannot be independent, since more than d are dependent.

**Item 4.**

**Elimination of B.**
- R2 − 2R1 gives (0,0,0,−5).
- R3 + R1 gives (0,0,0,5).
- R3 + R2 gives a zero row.
- U = [1 −1 2 3; 0 0 0 −5; 0 0 0 0].
- Pivot columns 1 and 4, r = 2, dim C(B) = 2.

**Geometry.**
- Columns 2 and 3 are −1 and 2 times column 1.
- C(B) is the plane through 0 in R^3 spanned by (1,2,−1) and (3,1,2).
- The table reaches exactly the displacements on this plane.

**Fewest drives without drive 1.**
- Two drives suffice: columns 2 and 4, i.e. (−1,−2,1) and (3,1,2).
- Combined proof. Eliminating [col2 col4] gives pivots −1 and −5, so they are independent. Column 1 = −col2, column 3 = −2·col2, and column 4 is itself in the span. So the span of columns 2, 4 contains all four columns and equals C(B).
- Fewer do not suffice: dim C(B) = 2, and one vector spans at most a line.

**Pivot columns of U are not a basis.**
- They are (1,0,0) and (3,−5,0).
- Is (1,0,0) in C(B)? Solve a(1,2,−1) + b(3,1,2) = (1,0,0): 2a + b = 0 gives b = −2a, and a + 3b = 1 gives a = −1/5, b = 2/5.
- The third component is −a + 2b = 1/5 + 4/5 = 1 ≠ 0.
- So (1,0,0) is not in C(B).
- Row operations changed the column space.

**Other minimal selections after maintenance.**
- {1,4} and {3,4} are bases. The columns 1 and 4 (or 3 and 4) are independent, and as 2 independent vectors in the 2-dimensional C(B) they form a basis.
- {1,2}, {1,3}, {2,3} fail: col2 = −col1, col3 = 2·col1, col3 = −2·col2. Each pair spans only the line through (1,2,−1), which does not contain col4.

**Entry −2 in row 3, column 3 replaced by t.**
- R2 − 2R1 gives (0,0,0,−5).
- R3 + R1 gives (0,0,t+2,5).
- For t ≠ −2, swap rows 2 and 3. The pivots are 1, t+2, −5 in columns 1, 3, 4. So r = 3.
- C = R^3 iff t ≠ −2.
- For t = −2, r = 2 and C is only the plane.
- For t ≠ −2: dimension 3. A basis is the columns 1, 3, 4 of the changed matrix: (1,2,−1), (2,4,t), (3,1,2).
- As a check, the 3×3 matrix of these columns has pivots 1, t+2, −5 (after a swap).

## 3. Gaps

I find **no blocking gap**. Everything in the task is reachable with the methods of goals 1–4, the prior goals and school mathematics. Remarks on small points, all minor or bridgeable:

1. **Item 1, "unique" settings (goal 1 → task).**
   - What is assumed: independent ⇔ the coefficients are determined uniquely, including for the exceptional case via "x0 + any null vector".
   - Goal 1 never states this equivalence.
   - It is supplied by the prior goal on classifying solutions (unique with n pivots; infinitely many with a free variable and no contradiction). The "measured" displacement means consistent.
   - Minor.

2. **Item 2, last part of the four-vector check (goal 2).**
   - What is assumed: adding a vector to a spanning set keeps it spanning (coefficient 0).
   - The goal 2 text only shows the analogous situation inside a plane.
   - This follows directly from "span = all linear combinations".
   - Minor.

3. **Item 4, last part (goals 3 and 4).**
   - What is assumed: r = 3 means C = R^3, i.e. a 3-dimensional subspace of R^3 is R^3.
   - It is never stated, but it follows from three independent pivot columns being a basis of R^3 (goal 2 or goal 3).
   - Also, the row swap with a parameter in the pivot position is not shown in goal 4, but the prior goal on pivots and rank covers swaps.
   - Minor.

4. **Goal 3's general claim (not needed to solve the task).**
   - "All bases have the same size" and "fewer than d never span" are asserted. Goal 1 proves the key lemma only inside R^m.
   - The task uses these only as facts.
   - Minor, and a point about the text's justification only.

## Call 2 · part A, the answer of call 1 and part B

# Independent review of building block 12: Lineare Unabhängigkeit, Basis und Dimension

## 1. Comparison of my first solution with the official one

I rechecked the model solution and the closing task numerically. It is correct throughout:
- Elimination of the 3×3 matrix gives pivots 1, 3, k+3. The exceptional value is k = −3, with relation 2u₁−u₂+u₃ = 0.
- P is the plane x−y−z = 0, and u₃ gives −3−k.
- For w = (a,b,0) the third pivot is 4−2a, which equals b−a because a+b = 4. The excluded choice is a = b = 2, and w = (3,1,0) gives pivot −2.
- u₁+u₂ = (3,0,3) and u₁−u₂ = (−1,−2,1).
- B → U has pivot columns 1 and 4. Row 1 of B equals row 2 plus row 3, so C(B) is x−y−z = 0.
- (1,0,0) violates that equation.
- With t in place of −2, the new row is (0,0,t+2,5), so the rank is 3 exactly for t ≠ −2.

My first solution agrees item by item. The differences are choices, not errors:
- I chose w = (1,3,0); the official solution chose (3,1,0). Both are valid.
- For item 4 I kept columns 2 and 4; the official solution kept columns 3 and 4. Both are valid, and in both cases the three remaining pairs are excluded and the two other pairs containing column 4 are bases.
- I proved item 1 only by elimination. The official solution adds a geometric remark (the plane equation).

I found no mathematical error in the official solution. Its scoring text is consistent with the task text, including the explicit demands to use the column matrix, the free variable, dimension "without an equation system", and the maintenance condition.

The point sums match:
- Part 1 is 1.5+1+0.25+0.25+0.5 = 3.5.
- The basis steps give 0.25+1.75+0.25+1.5+0.25 = 4.0.
- The dimension steps give 0.25+3.25+0.25+0.25+0.25 = 4.25.
- The column-basis steps give 0.25+3.5+3.5+0.25+0.25+0.25+0.25 = 8.25.
- The total is 20.
- The identity ¼+4+17/4+33/4 = 67/4 = 16.75 holds.
- 16.5 for the "regular case missing everywhere" variant is also correct (0.25+4+4.0+8.25).

## 2. My grade under the rubric

| Step | Evidence in my script | Points |
|---|---|---|
| `independence-dependent` | Matrix, elimination, k = −3, free variable, (2,−1,1), check | 1.5 |
| `independence-other` | Third pivot k+3 stated for k ≠ −3 (0.75); unique versus non-unique readings (0.25) | 1.0 |
| `independence-four` | 3×4 matrix, at most 3 pivots, free variable | 0.25 |
| `independence-zero` | 0·u₁+0·u₂+1·0 | 0.25 |
| `independence-construct` | (1,0,0), (0,1,0), (1,1,0) with relation | 0.5 |
| `basis-plane` | Not multiples, spans by definition | 0.25 |
| `basis-outside` | Independent in R³ but not spanning (1.0); (0,0,1) by components (0.75) | 1.75 |
| `basis-complete` | w = (1,3,0), pivots 1,3,2 | 0.25 |
| `basis-properties` | Four vectors span; relation u₁+w−(u₁+w) = 0 | 1.5 |
| `basis-choose` | Pairs {u₁,u₃} and {u₂,u₃}, spanning argued, all three dependent | 0.25 |
| `dimension-plane` | dim P = 2 | 0.25 |
| `dimension-basis` | Runs (1,1) and (1,−1), independence from the second component, dimension 2 | 3.25 |
| `dimension-three` | More than 2 vectors in P are dependent | 0.25 |
| `dimension-span` | k = −3: P, dimension 2; otherwise 3 pivots, dimension 3 | 0.25 |
| `dimension-counts` | dim V = 3, two cannot span, four are dependent | 0.25 |
| `colbasis-pivots` | Elimination, columns 1 and 4 | 0.25 |
| `colbasis-independent` | Columns 2 and 4, pivots −1 and −5, joint proof | 3.5 |
| `colbasis-spanning` | c₁ = −c₂, c₃ = −2c₂, c₄ itself | 3.5 |
| `colbasis-dimension` | r = 2, plane, one vector gives at most a line | 0.25 |
| `colbasis-echelon` | (1,0,0) ∉ C(B), shown by components | 0.25 |
| `colbasis-backward` | t = −2 keeps the plane; t ≠ −2 gives rank 3 and basis columns 1,3,4 | 0.25 |
| `colbasis-pairs` | Five pairs classified | 0.25 |

The total is 20. In the strictest reading I lose 0.25 at `colbasis-pairs`, because I only asserted the independence of the pairs {1,4} and {3,4}. That gives 19.75.

Intermediate claims in my first answer all check out:
- The (0,0,1) test gives c = d = 0.
- (1,3,0) fails to be reached (contradiction −2 ≠ 0), and (2,2,0) lies in P.
- The unsuitable run pairs are correctly named.
- The check of (1,0,0) gives a = −1/5, b = 2/5, third component 1.

A learner who followed the path and worked like this passes.

## 3. Fair grading

### (a) Other correct methods

Full credit under the rubric:
- Substitution in the component equations, with the column matrix written down (`independence-*`).
- A different elimination order.
- Any a ≠ b for w, and any run pair with one vector from ±(u₁+u₂) and one from ±(u₁−u₂).
- For `basis-outside`, a dimension argument plus a concrete vector.
- For `colbasis-independent` and `colbasis-spanning`:
  - choosing (c₂,c₄) or (c₃,c₄);
  - independence plus rank 2 (or spanning plus rank 2) concluding "basis";
  - the exchange from the pivot columns c₁,c₄ to c₃.
- For `colbasis-backward`, any of the equivalent proofs it lists.

Routes that could lose points:
- **Free-variable ambiguity in item 1.** Relation found by solving u₃ = αu₁+βu₂ in components, with k found from the plane equation and no matrix or free variable. The clauses conflict:
  - Reading A: "Einsetzen in den Komponentengleichungen ist vollwertige Elimination" plus "Nachweise an jeder Stelle". This gives about 19.75.
  - Reading B: "Ermittle k durch Elimination … aus einer freien Variablen". The cap then gives 16.75, a fail.
  - The task states the free variable expressly, so B is the careful reading.
- **Coefficient argument in item 3.** Independence of u₁+u₂ and u₁−u₂ via c(u₁+u₂)+d(u₁−u₂) = 0 ⇒ (c+d)u₁+(c−d)u₂ = 0 ⇒ c = d = 0. A grader could call this a "Gleichungssystem", although the task forbids one. The rubric calls a pure definition proof with a dimension conclusion acceptable, so it should score 3.25.

### (b) Small errors

Under the rule that an error costs at most 0.5 in its own step, small slips cost little:
- **Item 3, slip.** u₁+u₂ written as (3,0,2). Independence still follows from the second component. `dimension-basis` loses at most 0.5, so the total is 19.5 to 19.75.
- **Item 2, slip.** Third entry of R₃−2R₁ for w = (3,1,0) computed as −3 instead of −6. The pivot stays nonzero. `basis-complete` loses its 0.25 (the whole step) and the rest is untouched: 19.75.
- **Item 4, slip.** Sign slip "c₃ = 2c₂" for the chosen pair (c₂,c₄). The conclusion is unchanged, `colbasis-spanning` loses at most 0.5, and the total is at least 19.5.
- **Item 1, slip.** Sign slip x₁ = −2.
  - If the check exposes it and the learner corrects it, nothing is lost.
  - If it goes unnoticed and the check is also mis-added, those are two errors. `independence-dependent` falls to about 0.75 and the total is about 19.25. The cap is not triggered, because small errors with a correct procedure are excluded from it.

Deductions stay local, and consequential errors are continued correctly.

### (c) Omission of an indispensable performance

All five ceilings are 20 minus the core steps plus the partial points, and each is attainable. Each counterexample script omits only the named core.

| Performance | Counterexample script | Ledger | Total |
|---|---|---|---|
| `independence` | Bare k = −3, plane equation x−y−z = 0 for both cases, guessed and checked relation, plus four-vector, zero and construct | `independence-dependent` 0 (a guessed relation does not replace the derivation); other steps raw 2.0, capped at 0.25; basis 4.0; dimension 4.25 (geometric evidence counts); column basis 8.25 | **16.75** |
| `basis` | Plane basis, w with matrix check, `basis-choose`; no "independent but not spanning" distinction and no four-vector discussion. The item-1 fact "four vectors are dependent" gives only one half. | `basis-plane` 0.25 + `basis-complete` 0.25 + `basis-choose` 0.25 = 0.75; `basis-outside` and `basis-properties` 0; 3.5+0.75+4.25+8.25 | **16.75** |
| `dimension-arguments` | Correct runs, independence by the second component, spanning by recovering u₁ and u₂, no dimension conclusion | `dimension-basis` 0 (pure definition proof); other four steps 1.0; 3.5+4.0+1.0+8.25 | **16.75** |
| `column-basis-independent` | Pair (c₃,c₄), spanning by c₁ = c₃/2 and c₂ = −c₃/2, dim = 2 stated, no independence and no conclusion; the other pairs treated separately | `colbasis-independent` 0.25 (right choice); `colbasis-spanning` 3.5; remaining steps 1.25; 11.75+5.0 | **16.75** |
| `column-basis-spanning` | Pair (c₃,c₄), independence by the first two components, dim = 2 stated, no relations and no conclusion | `colbasis-independent` 3.5; `colbasis-spanning` 0.25; 11.75+5.0 | **16.75** |

For `independence`, the declared ceiling matches the script that omits only the elimination derivation and keeps the geometric regular-case proof. If the regular case is missing everywhere, the maximum is 16.5, which is also below the pass mark.

For the two column-basis scripts, the cited evidence (spanning plus rank 2, or independence plus rank 2) would by goal 3 already imply the missing property. The rubric still demands the explicit conclusion ("a basis"), and a joint conclusion covers both properties. A bare result such as "(c₃,c₄) is a basis" earns only 0.25. This is a required interpretation, and the bypass is closed.

Valid alternatives per performance (all full credit):
- `independence`: substitution in components, 3.5.
- `basis`: w from the plane equation plus a matrix check, 4.0. Without the matrix it loses 0.25 (total 19.75).
- `dimension-arguments`: runs (1,−1) and (−1,−1) with recovery from sum and difference, 3.25.
- `column-basis-independent`: pivots of [c₃ c₄] are 2 and −5, 3.5.
- `column-basis-spanning`: independence plus rank 2 gives "basis", 3.5.

The second part of the question asks whether a script can pass while leaving out an indispensable performance entirely. It cannot, as every ceiling is 16.75 or lower. Every goal is covered: goal 1 by `independence`, goal 2 by `basis`, goal 3 by `dimension-arguments`, and goal 4 by the two column-basis performances. The margin is thin, though. A script can lose 3.0 points from other items and still pass, but not 3.25.

## 4. Gaps again

Part B adds no blocking gap. Everything the rubric uses is taught, listed as prior knowledge, or school mathematics. The following are revised or added, and none is blocking:
- **Uniqueness link (revised from my gap 1).** Goal 1 never states "independent ⇔ unique coefficients". The model solution uses it, and it is supplied by the prior goal that classifies solutions, so it can be walked.
- **Spanning set plus extra vector (revised from my gaps 2 and 3).** Goals 2 and 3 do not explicitly say that adding a vector keeps a spanning set spanning, or that d independent vectors in R^d span it. The second fact does follow from goal 3's "d independent vectors form a basis".
- **Equal basis sizes (my gap 4).** Goal 3 asserts equal basis sizes without proof outside R^m. The rubric uses this only as a fact.
- **Plane equation (new).** The model solution and rubric use the plane equation x−y−z = 0 found by inspection. The path teaches planes from equations, not the reverse. It is optional for solving the task.

## 5. Cards

All four cards are correct and consistent with the goal texts. Card 3's statement that every basis of the same space has this many vectors matches goal 3, and card 4 matches the pivot-column rule and r = dim C(A).

Only card 4's "U oder R" refers to a reduced form that no goal of the path or of the prior knowledge develops. The goal text itself says "falls sie vorliegt". Nothing in the cards is shared across goals or deferred, so no release condition applies.

## Findings

- **listed (E)** · scoring steps `independence-dependent` and `independence-other` (shared cap) · A relation found by solving u₃ = αu₁+βu₂ in components (for example in item 2), with k fixed by the plane equation, no matrix and no free variable, scores about 19.75 under "Einsetzen … ist vollwertige Elimination", but is capped at 16.75 under "aus einer freien Variablen" · Reason for the label: the task expressly demands the matrix and the free variable, so a careful grader resolves to the strict reading and gets the right result.
- **listed (E)** · scoring step `independence-four` · The sentence "vier Vektoren in einem dreidimensionalen Raum sind stets abhängig drückt beides bereits aus" can be read as crediting a bare restatement of the claim, although the headline asks for the format explanation · Reason for the label: the effect is at most 0.25 and the task asks "Warum … allein das Matrixformat", so a careful grader still requires the pivot or free-variable reason.
- **listed (E)** · scoring step `dimension-basis` · Unclear whether a short coefficient argument with two equations (c+d = 0, c−d = 0) counts as the forbidden "Gleichungssystem". It is also unclear whether "two independent vectors in a plane form a basis" without the words "dimension 2" is a dimension conclusion · Reason for the label: the rubric accepts a definition proof with a dimension conclusion and "ein kurzer Nachweis genügt", so a careful grader awards 3.25.
- **note** · scoring steps `independence-*` (shared cap) · Omitting one sentence about the regular case k ≠ −3 cuts the group from 3.5 to 0.25 and zeroes `dimension-span`, so an otherwise perfect script lands at 16.5 and fails · Reason for the label: it is a deliberate, declared distribution of points, not an error.
- **note** · scoring step `colbasis-independent` · A script that ignores the maintenance condition and keeps drive 1 (pair c₁,c₄) loses only 0.25 and can reach 19.75 · Reason for the label: this concerns the weight of an explicit condition, not an error in the rubric.
- **note** · scoring step `colbasis-dimension` · Three asked results (dim C(B), geometric description, why fewer than two drives do not suffice) share 0.25 · Reason for the label: a distribution of points.
- **note** · card "Welche Vektoren bilden eine Basis von C(A) …" · The card mentions the reduced form R, which no goal of the path or of the prior knowledge develops · Reason for the label: the goal text carries the same remark with "falls sie vorliegt", so no learner is misled.
- **note** · goal "Entscheiden, ob Vektoren linear unabhängig sind" · The goal does not state "independent ⇔ unique coefficients", which task item 1 and the model solution use; the prior goal on classifying solutions supplies it · Reason for the label: it is bridgeable with the listed prior knowledge, so the path can be walked.
- **note** · goals "Entscheiden, ob Vektoren einen Raum aufspannen …" and "Die Dimension eines Raums bestimmen" · The goals never state that a spanning set stays spanning when a vector is added, and they assert equal basis sizes without proof outside R^m. The model solution uses both · Reason for the label: they follow directly from the definition and from the dimension rule, so no learner is blocked.
- **note** · scoring steps `independence-other` and `basis-outside` and the model solution (items 2 and 4) · The plane equation x−y−z = 0 of a span is found by inspection, which no goal teaches in this direction · Reason for the label: it is an optional alternative route, and the component-comparison route is taught.
- **note** · closing task, general · The closing task never asks for dim Z or the empty basis, although goal 3 and its comic teach them · Reason for the label: not every taught sentence needs a task item, and every goal still has an indispensable performance.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Goal 1, Decide whether vectors are independent.**
- Definition, zero-vector rule, "two vectors dependent iff on a line", the column test with N(A)=Z and r=n, and the "more than m vectors" argument all match.
- Worked example: the rows [0 5 −5] and [0 −7 7], the ratio −7/5, x=(−3,1,1) and the four-vectors statement match. I rechecked the elimination and the relation −3v₁+v₂+v₃=0.
- Parameter example: a=−2c, b=c, (1+h)c=0, the critical value h=−1 and weights (−2,1,1) match.
- Image, comic (panels, alternative text, h=3 and c=(1,2)) and the three lecture segments match.

**Goal 2, Span and basis.**
- The invertibility criterion and the "independent but not spanning" statement match.
- Example: u=(1,1,0), w=(0,2,1), the argument for (0,0,1), the matrix with pivots 1, 2, 1 and the extension (2,1,t) with a=2, b=−1/2, critical t=−1/2 match.
- Comic: the pivots 1 and −5, the dependency 2(1,0)+3(0,1)−(2,3)=0, and t=6 with pivot t−6 match.
- The lecture segments, including the 28:07 / Lecture 10 remark, match.

**Goal 3, Dimension.**
- All dimension statements (Z=0, line=1, plane=2, Rⁿ=n), the "more than d" and "fewer than d" statements, and the two d-vector conversions match.
- Example: the sum (1,3,1) and difference (1,−1,−1) match.
- p+q versus p+tq, with critical t=1, matches.
- Comic: L=t(1,2,0,5), E: x₁+x₂+x₃=0 with the vectors (2,−1,−1) and (0,1,−1), and the empty-set basis for Z match.

**Goal 4, Column-space basis.**
- Recipe, "row operations preserve N but can change C", the doubling remark and the r=0 case match.
- Example: the 4×3 A, U, rows [0 0 1] and [0 0 2], pivot columns 1 and 3, the basis (1,2,0,−1) and (2,5,2,−1), and the non-membership of (2,1,0,0) match.
- The swap paragraph matches.
- Comic: the 3×3 A and U, and the 2×3 M with dim 1, match.

**Prior knowledge.**
- All 19 goals match in content.
- I recomputed each numerical example and each agrees in both editions: (7,0), t=4, (2,−2), the AB/BA matrices, A=[2 −4; −3 6], s−2, the subspace example (1,−5,−3), A(2,−1)=(−1,−1,−1), the nullspace (1,−1,−1), the 4×4 echelon example with rank 2, and s₁, s₂ with (−1,1,1,0) and (−5,−2,0,1).

**Closing task.**
- u₁, u₂, u₃, the matrix B, the settings ±1 and V⊂R⁵ match.
- The constraints a,b>0 and a+b=4, and "replace −2 by t", match.
- Every sub-question is present in both editions, and the general scoring paragraph (0.5-point slip cap, carry-forward, maintained misconception, no time limit) matches.

**Model solution.**
- The relation 2u₁−u₂+u₃=0, the pivot k+3, w=(3,1,0) with pivots 1, 3, −2, and u₃=u₂−2u₁ match.
- The test runs (3,0,3) and (−1,−2,1), U for B with pivots in columns 1 and 4, and c₁=c₃/2, c₂=−c₃/2 match.
- The row [0 0 t+2 5] and the bases 1,3,4 / 2,3,4 match.

**Scoring rules.**

| Step | Points | Check |
|---|---|---|
| independence-dependent | 1.5 | −0.25 for a missing column matrix, −0.25 for a missing check; cap rule identical |
| independence-other | 1 | 0.75 + 0.25 |
| independence-four | 0.25 | identical |
| independence-zero | 0.25 | identical |
| independence-construct | 0.5 | identical |
| basis-plane | 0.25 | identical |
| basis-outside | 1.75 | 1 + 0.75 |
| basis-complete | 0.25 | a≠b, entry b−a, w=(2,2,0) |
| basis-properties | 1.5 | identical |
| basis-choose | 0.25 | identical |
| dimension-plane | 0.25 | identical |
| dimension-basis | 3.25 | identical |
| dimension-three | 0.25 | identical |
| dimension-span | 0.25 | identical |
| dimension-counts | 0.25 | identical |
| colbasis-pivots | 0.25 | identical |
| colbasis-independent | 3.5 | 0.25 for a bare correct choice, −0.25 for ignoring maintenance, floor 0; identical |
| colbasis-spanning | 3.5 | identical |
| colbasis-dimension | 0.25 | identical |
| colbasis-echelon | 0.25 | identical |
| colbasis-backward | 0.25 | identical |
| colbasis-pairs | 0.25 | five pairs, y=2x versus c₄ |

- Sums per group: 3.5 + 4 + 4.25 + 8.25 = 20, in both editions. The pass mark is 17 in both.
- Partial-credit ceilings: 0.25 independence → 20−3.5+0.25 = 16.75; 0.75 basis → 16.75; 1 dimension → 16.75; 0.25 independent and 0.25 spanning → 16.75 each.
- The 67/4 = 0.25+4+4.25+8.25 = 16.75 figure and the 16.5 figure are identical in both editions.
- For an omitted performance, a correct alternative route (substitution, dimension argument, joint proof) and a minor slip, the German and English rules produce the same score.

**Indispensable performances.** All five are identical in steps, partial points and ceilings.

**Cards.** All four cards match.

I found no differences in content between the editions.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:8d4e1bb5f2a39cb0ef0dbea311e507c7f246bb3379293116304546d9097c37ce`, priorKnowledgeSha256 `sha256:a1a4da0e4c3a850ae7af53447cfa924e7f8c8edb1df63edb285d4c41dfd3c611`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
