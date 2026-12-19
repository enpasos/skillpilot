# Reading of the path · Unterräume und der Spaltenraum

| | |
|---|---|
| Block | Unterräume und der Spaltenraum (`93c6400b-bb83-5885-b7cb-648f5ca0e365`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:9898e5f4662cdc7cfb4db36eb0f905a4cc9b3212e1daacecafcc65f11067deac` |
| priorKnowledgeSha256 | `sha256:f004015c3b0253c2e45a64ac071367b708040fe6dc8cbfa4f7c4360449a34ad5` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of the block "Unterräume und der Spaltenraum"

## 1. The path

**Big question:** which vectors does a matrix reach? The block answers it in three steps: what a subspace is, which subspaces exist, and that the column space is one of them.

**Goal 1: Check whether a set of vectors is a vector space.**
- **Teaches:** the two closure conditions (sum, scalar multiple), which together mean closure under linear combinations. Every vector space contains **0**, because 0·**v** = **0**. A nonempty subset needs only the two conditions. A counterexample refutes a set, while confirming one needs a general argument.
- **Carrying examples:**
  - 2x+y−4z=0 is proved in general: the left side of **v**+**w** is 0+0, and that of c**v** is c·0.
  - =3 fails at **0**.
  - y≥0 is closed under addition, but (−1)(4,1) leaves it.
  - A parameter example (2x−z=a, y=a(a+1)) gives the method: test **0** first to restrict the parameter, then check the remaining case separately, writing it in parametric form (s,0,2s).
- **Afterwards the learner can:** test linear-equation sets, inequality sets and parameter-dependent sets.
- **Example to method:** explicit. The text states "give a counterexample" versus "check for arbitrary vectors". The parameter procedure is a worked example, but it is also the stated method.
- **Thin spot:** there is no example of a nonlinear condition such as xy=0, where **0** and scalar multiples work but a sum fails. The general rule covers it, and the learner has to find the vectors themselves.

**Goal 2: Describe the subspaces of R² and R³.**
- **Teaches:**
  - the list (R^n, lines through **0**, planes through **0**, **Z**);
  - the intersection of subspaces is always a subspace, with a short proof;
  - the union is a subspace iff one contains the other, with the argument via v∈S∖T, w∈T∖S.
- **Carrying example:** the planes x−y+2z=0 and 2x+y−z=0. Adding the equations gives 3x+z=0, hence the line through (1,−5,−3). The union fails with (1,3,1)+(1,−1,1)=(2,2,2). A final paragraph builds a line inside P (union = P) and a line meeting P only in **0**.
- **Afterwards the learner can:** intersect two planes, refute a union with two explicit vectors, and construct both kinds of line.
- **Example to method:** the general proofs are explicit. Solving for the intersection is shown only as a trick (adding the two equations cancels y). That trick transfers directly to the closing task, where z cancels.
- **Order:** helpful. It uses the subspace test from goal 1 and supplies the list that goal 3 needs.

**Goal 3: Describe the column space.**
- **Teaches:** C(A) is the set of all A**x**, i.e. all combinations of the columns, and a subspace of R^m. A column that is a combination of the others adds nothing. Two columns in R³ that are not on one line fill a plane.
- **Carrying examples:**
  - A (plane) versus B (line, col2 = −2·col1).
  - Building a matrix for the plane 2x−y+z=0: parametrize with free variables, read off the columns, and check both inclusions.
- **Afterwards the learner can:** name C(A) as a point in the list of subspaces, spot a redundant column, and build a matrix for a given plane.
- **Example to method:** explicit for the construction. The learner is not taught how to find the coefficients when a column is a combination of the others; B and the sum (4,1,7) are recognised by inspection.
- **Order:** the plane-by-equation view (goals 1 and 2) meets the spanned-by-columns view in the last example. That is a good order.

## 2. My solution to the closing task

**Task 1.**
- (a) x+4y−2z=0 is a subspace. The set is nonempty (**0** satisfies it). Let **v**=(x₁,y₁,z₁) and **w**=(x₂,y₂,z₂) satisfy it. For **v**+**w** the left side is (x₁+4y₁−2z₁)+(x₂+4y₂−2z₂)=0+0=0. For c**v** it is c·0=0. Both conditions hold for arbitrary vectors of the set.
- (b) x+4y−2z=6 is not a subspace. **0** gives 0≠6.
- (c) xy=0 is not a subspace. (1,0,0) and (0,1,0) are in the set (1·0=0, 0·1=0), but their sum (1,1,0) has xy=1≠0.
- (d) z≥0 is not a subspace. (0,0,1) is in the set, but (−1)(0,0,1)=(0,0,−1) has z=−1<0.
- Parameter k:
  - **0** must lie in the set. The first equation gives 0=k. The second gives 0=k²−k, i.e. k=0 or 1. Both hold only for k=0.
  - For k≠0 (including k=1, where z=0 is fine but 0≠1 in the first equation), **0** is missing, so it is not a subspace.
  - For k=0 the set is {x+2y=0, z=0}, i.e. (−2s,s,0). For **v**,**w** in it, (x₁+x₂)+2(y₁+y₂)=0 and z₁+z₂=0. Also c(x+2y)=0 and cz=0. It is a subspace.
  - Answer: k=0 only.

**Task 2.** P: x+2y−z=0, Q: 3x−y+z=0.
- *Intersection of arbitrary S, T is a subspace.* **0** lies in both, so the intersection is nonempty. If **v**,**w** lie in both, then **v**+**w** and c**v** lie in S (S is a subspace) and in T, hence in S∩T.
- *P∩Q.* Adding the equations gives 4x+y=0, so y=−4x. P then gives z=x+2y=x−8x=−7x. Every vector in both planes is a multiple of (1,−4,−7).
  - Check P: 1−8+7=0 ✓.
  - Check Q: 3+4−7=0 ✓.
  - So P∩Q is the **line through 0** of all multiples of (1,−4,−7).
- *P∪Q is not a subspace.* **v**=(1,0,1) is in P (1+0−1=0) but not in Q (3+1=4≠0). **w**=(0,1,1) is in Q (0−1+1=0) but not in P (0+2−1=1≠0). Their sum (1,1,2) gives 1+2−2=1≠0 in P and 3−1+2=4≠0 in Q. It lies in neither plane, so the union is not closed under addition.
- *u with P∪line = subspace.* Take **u**=(1,0,1) (it lies in P). The whole line lies in P, so the union is P, which is a subspace.
- *Line meeting P only in 0.* Take the multiples t(1,0,0). The left side of P is t, which is 0 only for t=0. So the intersection is **Z**.

**Task 3.** **c**₁=(3,1,−1), **c**₂=(1,0,2), **c**₃=(5,1,q).
- *Which R^m.* The columns have 3 components, so C(A)⊂**R³**. A**x** is the combination x₁**c**₁+x₂**c**₂+x₃**c**₃ of the columns, hence it lies in C(A).
- *Value of q.* Solve **c**₃=a**c**₁+b**c**₂.
  - Component 2: 1=a·1+b·0, so a=1.
  - Component 1: 5=3a+b, so b=2.
  - Component 3: q=−a+2b=−1+4=3.
  - So **q=3**, with coefficients a=1, b=2. Check: (3,1,−1)+2(1,0,2)=(5,1,3) ✓.
  - Rows 1 and 2 fix a and b, so no other q works.
- *C(A) for q=3.* **c**₁ and **c**₂ are not multiples of each other (the second component of **c**₂ is 0, that of **c**₁ is 1, and **c**₁≠0). So C(A) is the plane through **0** in R³ of all combinations of **c**₁=(3,1,−1) and **c**₂=(1,0,2). **c**₃=**c**₁+2**c**₂ adds nothing.
- *B with C(B)=P.* Choose x=s and y=t freely. Then z=s+2t, so every vector of P is (s,t,s+2t)=s(1,0,1)+t(0,1,2).
  - Take B=[[1,0],[0,1],[1,2]].
  - Every vector of P is a combination of the columns.
  - Conversely, a combination (s,t,s+2t) satisfies s+2t−(s+2t)=0, so it lies in P.
  - Hence C(B)=P.
- *2×2 matrix with column space the multiples of (1,3).* Take [[1,2],[3,6]], with columns (1,3) and 2(1,3). Every combination is a multiple of (1,3), and every multiple s(1,3)=A(s,0) is reached. [[1,0],[3,0]] works too.

**Methods.** I used only closure checks, substitution, adding equations, and componentwise solving. I used no elimination, no cross product and no span/basis theory. I had no equivalent method to substitute, because the path teaches none.

## 3. Gaps

I found no blocking gap.

1. **Task 3, finding q (minor).**
   - **Assumed:** finding the coefficients a, b of a combination with two unknown weights, plus an unknown entry q.
   - **What the path offers:** the prior goal "Eine Linearkombination berechnen" has only a single missing coefficient, and goal 3 shows no method for finding coefficients.
   - **Why it is bridgeable:** the zero in **c**₂'s second component makes the system triangular (a, then b, then q), so each step is a one-unknown equation.
   - **If the zero were absent:** a genuine two-unknown system would require elimination, which is not listed.

2. **Task 2, intersection by elimination (minor).**
   - **Assumed:** solving two homogeneous equations in three unknowns.
   - **What the path offers:** only the single worked trick of adding the equations (the goal-2 example). The task's planes are chosen so that the same trick works (z cancels).
   - **Missing step:** the converse (that the resulting line really lies in both planes) is not argued in the example. The Zeilenbild goal ("insert coordinates into each equation") lets the learner check it.

3. **Task 3 (C(A) and B), spanned versus equation view (minor).**
   - **Assumed:** a plane through **0** is described both by an equation and as the set of combinations of two non-parallel vectors.
   - **What the path offers:** goal 3 states the second view without proof. The construction example covers the task's B part directly. A learner who argued "both columns lie in P, so C(B)=P" would need an unstated fact: a plane inside a plane through **0** equals it.

4. **Task 1(c) (not a gap, a thin spot).** No worked nonlinear example, though the stated method (give a sum that leaves the set) suffices.

## Call 2 · part A, the answer of call 1 and part B

# Second-step review: "Unterräume und der Spaltenraum"

## 1. Comparison with the official solution

I found no mathematical error in the official solution or in any scoring step, and every asked result is covered by a step.

| Item | My solution | Official | Who is right |
|---|---|---|---|
| 1(a)–(d) | Subspace by general proof; (b) 0 fails; (c) (1,0,0)+(0,1,0); (d) (−1)(0,0,1) | Same | Same |
| Parameter k | k=0 only, via 0 ∈ set; k=1 fails the first equation; k=0 gives (−2s,s,0) | Same | Same |
| Intersection proof | 0 lies in both; sums and multiples stay in both | Same | Same |
| P∩Q | Multiples of (1,−4,−7) (I checked P and Q) | Same (official checks only Q) | Same |
| P∪Q | (1,0,1)+(0,1,1)=(1,1,2) | (2,−1,0)+(1,3,0)=(3,2,0) | Both correct. I rechecked all membership values, and the official sums give 7 in both equations. |
| u, and a line meeting P only in 0 | u=(1,0,1); t(1,0,0) | u=(1,0,1); t(1,1,1) | Same method, different valid choices |
| Task 3 | R³; q=3; c₃=c₁+2c₂; plane through 0 | Same | Same |
| B with C(B)=P | [[1,0],[0,1],[1,2]], parametrized, both inclusions | [[2,1],[−1,0],[0,1]], containment plus "plane inside P is P" | Both matrices are valid. The official argument leans on an untaught fact (see finding 1). |
| 2×2 matrix for (1,3) | [[1,2],[3,6]] | Same | Same |

The part A figures I rechecked (planes P and Q of the goal 2 example, A(2,−1), and the others) are also correct.

## 2. My grade

- **Task 1 (5 P):**
  - `space-proof` 3.5: nonempty, sum, multiple and conclusion are all present.
  - `space-zero` 0.25, `space-sum` 0.5, `space-multiple` 0.25.
  - `space-backward` 0.5: I gave k=0 with both directions.
  - Subtotal 5.0.
- **Task 2 (5 P):**
  - `subspace-intersection` 1.5, `subspace-line` 1.0, `subspace-union` 1.5, `subspace-construct` 0.5, `subspace-zero` 0.5.
  - Subtotal 5.0.
- **Task 3 (5 P):**
  - `column-space` 0.25, `column-backward` 0.5, `column-plane` 0.5.
  - `column-construct` 3.5: 0.25 for the matrix, 1 for containment and 2.25 for reachability by parametrization.
  - `column-line` 0.25.
  - Subtotal 5.0.

**Total: 15/15** (at worst 14.5 if a grader finds my conclusion in (a) too terse). A learner who followed the path and worked as I did passes.

## 3. Fair grading

**(a) Other correct methods.**
- A parametrization or span argument for (a) is explicitly allowed.
- For the reachability half of `column-construct`, both the parametrization route and the "two non-collinear directions in P" route are credited. The second route depends on an untaught fact (finding 1).
- Any other valid B gets the same criteria, and alternative vectors for the union, u and the line are accepted.
- I found no correct approach that a grader following the step texts would penalize.
- One rigor asymmetry: `space-backward` requires both directions, while `subspace-line` does not (finding 3).

**(b) Small errors.**
- The global rule (at most 0.5 once, no follow-on costs) works for most steps. `subspace-line` and `column-plane` are explicitly graded with the learner's own values.
- The phrase "Leistung" in the rule on a "retained professional error" is ambiguous (finding 2).
- `column-construct` has no "own values" clause. A sign slip that makes a column fall outside P is a primary error rather than a follow-on, so the grader must decide how much of the 3.25 it costs.

**(c) Omitting an indispensable performance.**
- The ceilings are arithmetically correct: 15−3.5+0.25 = 11.75, 15−5 = 10, and 15−3.5+0.25 = 11.75. All are below 12, so no script can pass without closure-proof, intersection-union or the B construction.
- Each of the three goals has such a performance.
- Goal 1's refutation skills and the parameter method are not indispensable. A script that does no refutation and no k-question reaches 13.5 (finding 5).

## 4. Gaps again

Part B changes my gap list in these ways:
- **Gap 3 is confirmed and becomes a real finding.** The official B argument ("a plane through 0 inside P is P") needs a fact no goal states. The parametrization route the path teaches avoids it.
- **Gap 2 stays minor.** The official solution also derives the intersection in one direction only and checks Q only.
- **Gap 1 stays minor.** Finding a and b is not taught, but the zero in c₂'s second entry makes the system triangular, like the single-unknown equation in the prior knowledge example.
- **Gap 4 stays a thin spot.** Item 1(c) needs a nonlinear counterexample, and the path's method suffices.
- Nothing else in part B uses untaught material. The elimination trick in task 2 is the one from goal 2, and z cancels in the same way.

## 5. Cards

All four cards are correct and consistent with the path. The terms, the list of subspaces, the intersection/union rule and C(A) = {Ax} ⊂ Rᵐ all match. They do not cover the refutation methods (the zero-vector test or a single counterexample) or the rule that a redundant column adds nothing (finding 7).

## Findings
- **fix** · `column-construct` and the model solution of task 3 · The official argument for "C(B)=P" uses "a plane through 0 lying in P equals P", which no goal states. The step text accepts "two non-collinear directions in the plane" as the reachability proof. Either state the fact in goal 3 or have the model solution and the step text use the taught parametrization route.
- **fix** · general (error rule) · "Ein ausdrücklich vertretener und beibehaltener fachlicher Irrtum verliert die Punkte der betroffenen Leistung" is ambiguous, because "Leistung" could mean the single step or the indispensable performance, which spans several steps. The rule is also attached to `space-proof` as "für alle Schritte" and should be stated once, globally.
- **note** · `subspace-line` · The step needs only the forward derivation (adding the equations). The official solution checks only Q, and the step does not require that the line lies in both planes, although `space-backward` requires both directions. Requiring the converse check would make the rigor consistent.
- **note** · Task 3 (finding q) · Finding two coefficients and q from a 3×3 system is not taught, since the prior goal covers only one missing coefficient. It is bridgeable here because the zero in c₂ makes the system triangular. Uniqueness of q is not scored.
- **note** · Goal "Prüfen, ob eine Menge von Vektoren ein Vektorraum ist" · Refutation (b)–(d) and the k-parameter method carry only 1.5 P in total and no indispensable performance, so a script reaches 13.5 without them. The 0.5 P for the k-parameter method is light for a worked-example method.
- **note** · Goal "Prüfen, ob eine Menge von Vektoren ein Vektorraum ist" · No worked nonlinear example (such as xy=0, where the sum fails but multiples stay). The general counterexample method suffices, so this is only a thin spot for item 1(c).
- **note** · Cards · No card covers the refutation methods (the zero-vector test or a single counterexample) or the rule that a column that is a combination of the others adds nothing to C(A).

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared every part of the two editions and found no difference in content.

- **Goals 1–3:** The goal texts, worked examples, parameter and construction examples, goal images, comics (stumbling block, pilot's question and answer, core idea) and lecture links match. Every formula and number matches:
  - the equations and vectors in goal 1, such as $2x+y-4z=3$ and $(-1)(4,1)=(-4,-1)$;
  - the planes and vectors in goal 2, including $(1,-5,-3)$ and $(2,2,2)$, and the line direction $(0,1,0)$;
  - the matrices and vectors in goal 3, including $(-1,-1,-1)$, $(1,2,0)+(0,1,1)=(1,3,1)$ and $(4,1,7)$.
- **Closing task:** The sets (a)–(d) and the $k$ condition match. The planes $x+2y-z=0$ and $3x-y+z=0$, the matrix with $q$, and the requests for $B$ and for the $2\times2$ matrix with multiples of $(1,3)$ match. The pass mark is 12 of 15 and the minor-slip rule is the same in both. The practice links, with the skip notes, are the same.
- **Model solution:** All values match: $k=0$ with direction $(-2,1,0)$, $4x+y=0$ giving $(1,-4,-7)$, the vectors $(2,-1,0)+(1,3,0)=(3,2,0)$ with value 7 in both equations, $u=(1,0,1)$, the line through $(1,1,1)$ giving $2c$, $q=3$ with $\mathbf{c}_3=\mathbf{c}_1+2\mathbf{c}_2$, the matrix $B$, and the matrix $\begin{bmatrix}1&2\\3&6\end{bmatrix}$.
- **Scoring:** The step points are identical: 3.5, 0.25, 0.5, 0.25, 0.5, 1.5, 1, 1.5, 0.5, 0.5, 0.25, 0.5, 0.5, 3.5 and 0.25. They sum to 15 in both editions. The sub-point splits in `space-proof` (0.25, 1.25, 1.25, 0.75) and `column-construct` (0.25, 1, 2.25) match, as do the partial-credit conditions. The three indispensable performances have the same steps, partial points and ceilings (11.75, 10, 11.75).
- **Cards:** All four cards say the same thing.

English edition: equivalent
