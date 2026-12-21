# Reading of the path · Unterräume und der Spaltenraum

| | |
|---|---|
| Block | Unterräume und der Spaltenraum (`93c6400b-bb83-5885-b7cb-648f5ca0e365`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:1d15a295bf0975297127fba52e2080c6da26704ab84c1d2e1bad9788f8f06202` |
| priorKnowledgeSha256 | `sha256:d9d4678ab0d76ed721f0ac9f2eca8b8025d38d1eb8982c56100351f87fc84c1d` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of block 8: "Unterräume und der Spaltenraum"

## 1. The path

**Big question.** "Welche Vektoren erreicht eine Matrix überhaupt?" The block answers it in three steps. First it fixes what a "set of reachable vectors" must look like (subspace). Then it shows which subspaces exist in R² and R³. Finally it shows that the reachable set of a matrix is its column space.

**Goal 1: test whether a set is a vector space.**
- It teaches the two closure conditions (sums, scalar multiples), the zero vector as a consequence of 0·v = 0, and the contrast between proving (arbitrary vectors) and refuting (one counterexample).
- Three worked examples carry it:
  - the plane 2x+y−4z=0 is proved through the additivity of the left-hand side;
  - the plane with right-hand side 3 fails at the zero vector;
  - the half-plane y≥0 fails by the multiple (−1)(4,1).
- A fourth example, the parameter case, says that the zero vector forces a=0 and that the remaining case must be checked separately.
- Afterwards the learner can classify a linear-equation set as a subspace or not, and can refute with a counterexample. The learner can also determine a parameter value by the zero-vector test followed by a separate check.
- The step from example to general method is explicit in the closing instruction "prüfe beide Bedingungen für beliebige Vektoren".
- The parameter example is structurally almost identical to the parameter item in closing task 1, so transfer there is very direct.
- Non-linear conditions such as xy=0 are not shown. The refutation method still covers them.

**Goal 2: the subspaces of R² and R³, intersection and union.**
- It teaches the complete list (R^n, planes and lines through 0, Z) and the facts "intersection is always a subspace" and "union is one only if one set contains the other".
- Two worked pieces carry it:
  - the P∩Q computation by adding the two equations (a line), plus the union counterexample (1,3,1)+(1,−1,1);
  - the general argument via v∈S∖T and w∈T∖S, and the line construction (a direction inside P versus t(0,1,0), which meets P only at 0).
- The intersection proof is only sketched, in two sentences. It includes the zero vector, which is why the closing task's "show non-empty" is covered.
- Afterwards the learner can intersect two planes, give counterexamples for unions, and choose a line that lies in or meets a plane only at 0.
- The method is explicit. The order helps: goal 1 supplies the closure conditions used here, and the Zeilenbild supplies "equation = plane".

**Goal 3: the column space C(A).**
- It teaches C(A) as all combinations Ax, as a subspace of R^m, as a plane when two columns in R³ are not collinear, and as unchanged by a redundant column.
- The examples A (plane) and B (line), the comic's third-column case, and the "build a matrix for a given plane" example carry it.
- The construction example parametrises the plane, takes the two directions as columns, and checks "both directions".
- Afterwards the learner can describe C(A) for 3×2 or 3×3 matrices whose columns are visibly dependent or independent, and can build a matrix for a given plane or line.
- Only the "redundant column adds nothing" direction is stated. The converse, "a non-redundant column enlarges the space", is left implicit.
- The order helps: the list of subspaces from goal 2 is exactly what goal 3 uses to "describe" C(A).
- Nothing in the block addresses three columns in R³ that are not coplanar. The closing task avoids it by asking only for the values where C(A) stays a plane.

## 2. My solution

### Task 1

**(a) x+4y−2z=0: subspace.**
- Non-empty: (0,0,0) satisfies 0+0−0=0.
- Sums: if v=(x,y,z) and w=(x′,y′,z′) both satisfy the equation, the left side for v+w is the sum of the two left sides, 0+0=0.
- Multiples: the left side for cv is c·0=0 for every real c.

**(b) x+4y−2z=6: not a subspace.** The zero vector gives 0≠6. A concrete counterexample is (6,0,0), which lies in the set, while 2·(6,0,0)=(12,0,0) gives 12≠6.

**(c) xy=0: not a subspace.** (1,0,0) and (0,1,0) lie in the set (products 0). Their sum (1,1,0) has xy=1≠0.

**(d) z≥0: not a subspace.** (0,0,1) is in the set, but (−1)(0,0,1)=(0,0,−1) has z=−1<0.

**Parameter k.**
- The zero vector must satisfy x+2y=k, so k=0. This excludes every k≠0. For example, k=1 would give z=0 but the first equation 0=1 fails.
- For k=0 the second equation reads z=0, since 0²−0=0. The set is {x+2y=0, z=0}.
- It is non-empty (it contains 0).
- Sums: (x+x′)+2(y+y′)=0+0=0 and z+z′=0.
- Multiples: cx+2cy=0 and cz=0.
- Result: only k=0.

### Task 2

**(a) Intersection.**
- Adding x+2y−z=0 and 3x−y+z=0 gives 4x+y=0, so y=−4x.
- Then z=x+2y=−7x.
- Check in Q: 3x+4x−7x=0 ✓.
- The set is all multiples t(1,−4,−7). It is a line through the origin in R³.
- Check: 1−8+7=0 ✓ in P, and 3+4−7=0 ✓ in Q.

**General proof.** S and T are subspaces.
- The zero vector lies in S and in T, so S∩T is non-empty.
- If v,w∈S∩T, then v+w∈S because S is closed, and v+w∈T because T is closed. So v+w∈S∩T.
- Likewise cv∈S and cv∈T for every real c, so cv∈S∩T.

**(b) No.**
- A column space is always a subspace, so it would have to be closed under addition.
- (0,1,2) lies in P (2−2=0) but not in Q (−1+2=1≠0).
- (0,1,1) lies in Q (−1+1=0) but not in P (2−1=1≠0).
- Their sum (0,2,3) gives 4−3=1≠0 in P and −2+3=1≠0 in Q. It lies in neither plane, so it is not in the union.
- Hence the union is not closed, and no single matrix has it as column space.

**(c) Two choices of direction d in Q.**
- *First test:*
  - By goal 2, P∪L is a subspace only if P⊆L or L⊆P. A plane cannot lie in a line, so L⊆P is needed.
  - L is already in Q, so L⊆P∩Q, which is the line from (a).
  - Choose d=(1,−4,−7), or any nonzero multiple.
  - Then L⊆P and P∪L=P, which is a subspace.
- *Second test:*
  - d must lie in Q and not in P. Take d=(1,3,0). Q: 3−3+0=0 ✓. P: 1+6−0=7≠0.
  - Then t·d has left side 7t in P's equation, which is zero only for t=0. So P∩L={0}.

### Task 3

Columns: c₁=(3,1,−1), c₂=(1,0,2), c₃=(5,1,q).

**(a)** A is 3×3, so the columns have 3 components and C(A)⊆R³. Ax=x₁c₁+x₂c₂+x₃c₃ is a combination of the columns, and C(A) is the set of all such combinations. So every produced displacement lies in C(A).

**(b)**
- With x₃=0 only combinations of c₁ and c₂ are reachable. The set stays the same exactly when c₃ is a combination of c₁ and c₂.
- If it stays the same, then c₃=A(0,0,1) lies in C(A) and therefore in the combinations of c₁ and c₂.
- Conversely, if c₃ is such a combination, x₃ can be absorbed into the other weights, as in the comic.
- Solve c₃=a c₁+b c₂:
  - second component: 1=a·1+b·0, so a=1;
  - first component: 5=3+b, so b=2;
  - third component: q=−1+2·2=3.
- So only q=3 works. For q=3, c₃=c₁+2c₂; check: (3+2, 1+0, −1+4)=(5,1,3) ✓. Any q≠3 makes the third component fail.
- Description for q=3:
  - c₂ has second component 0 and c₁ has second component 1≠0, so neither is a multiple of the other.
  - So C(A) is the plane through 0 spanned by (3,1,−1) and (1,0,2).
  - Optional equation: s c₁+t c₂=(3s+t, s, −s+2t) gives 2x−7y−z=0. Check: c₁ gives 6−7+1=0, c₂ gives 2−0−2=0.

**(c)**
- Solve x+2y−z=0 for x: x=−2y+z, with y and z free. Then (x,y,z)=y(−2,1,0)+z(1,0,1).
- B=[[−2,1],[1,0],[0,1]].
- C(B)⊆P: both columns satisfy the equation (−2+2−0=0 and 1+0−1=0). P is closed under combinations, so every Bs lies in P.
- P⊆C(B): for (x,y,z)∈P we have x=−2y+z, so (x,y,z)=B·(y,z).

**(d)** A=[[1,2],[3,6]]. The second column is 2 times the first.
- All combinations are multiples of (1,3).
- (1,3) itself is reached with weights (1,0), so the whole line is C(A).
- [[1,0],[3,0]] would also work.

**Equivalent methods.** For the "plane through 0 containing the columns" description and for the proofs I used only the path's methods. In 3(b) the converse argument via c₃=A(0,0,1) is my own bridge (see gap 1). The cross-product-free equation of the plane is plain school algebra.

## 3. Gaps

There is no blocking gap. All items below are minor.

1. **Goal 3 and task 3(b): "genau diese Werte".**
   - The path states only "a column that is a combination of the others adds nothing". The converse, that a column outside the span does change the set, is not stated.
   - The learner can bridge it from c₃=A(0,0,1)∈C(A).
   - Minor.
2. **Task 3(b): solving for two coefficients.**
   - The prior-knowledge goal "Eine Linearkombination berechnen" shows how to find a single missing coefficient from one component.
   - Here two coefficients appear, a and b, and the matrix is built so that comparing components one after another suffices.
   - The general 2-unknowns system is not taught, but it is triangular here.
   - Minor.
3. **Task 2(c), first test: "a plane cannot lie in a line".**
   - Goal 2's criterion gives "S⊆T or T⊆S", and the list of subspaces supports excluding P⊆L, but the exclusion is not spelled out.
   - Minor.
4. **Task 2(c), first test: the conclusion L⊆P∩Q, hence L equals the line from 2(a).**
   - This needs the fact that a line through 0 inside the line of 2(a) equals it.
   - This too is left implicit.
   - Minor.
5. **Task 1(c): a non-linear condition.**
   - Goal 1 contains only linear and inequality examples.
   - The refutation method (counterexample by a sum) transfers without extra tools.
   - Minor.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 8: "Unterräume und der Spaltenraum"

## 1. Comparison with the official solution

I checked each official computation and each of mine. All agree, and none contains an error.

| Item | Official | My first answer | Verdict |
|---|---|---|---|
| 1(a)–(d) | Zero-vector or one-counterexample refutations; general closure for (a) | Same. (b) refuted by 0≠6 and by 2·(6,0,0); (c) by (1,0,0)+(0,1,0); (d) by (−1)(0,0,1) | Equal and correct |
| 1 parameter k | Zero vector forces k=0; the k=0 set is {x+2y=0, z=0}, the line through (−2,1,0) | Same | Equal and correct |
| 2(a) | 4x+y=0, so y=−4x, z=−7x. Line t(1,−4,−7). Check in Q: 3+4−7=0 ✓ | Same, with a check in both planes | Equal |
| 2(a) proof | Linear combination | Sum and multiple separately, with 0∈S∩T | Equal |
| 2(b) vectors | (0,1,2)∈P, (1,3,0)∈Q, sum (1,4,2) gives 7 and 1 | (0,1,2)∈P, (0,1,1)∈Q, sum (0,2,3) gives 1 and 1 | Both valid; I recomputed both pairs |
| 2(c) | Test 1: (1,−4,−7). Test 2: (1,3,0), giving 7t | Same directions | Equal |
| 3(a), 3(b) | q=3, c₃=c₁+2c₂, absorption (x₁+x₃, x₂+2x₃, 0) | Same, plus the plane 2x−7y−z=0; both columns check | Equal |
| 3(c) | B=[[2,1],[−1,0],[0,1]]; (x,y,x+2y)=−y(2,−1,0)+(x+2y)(1,0,1) | B=[[−2,1],[1,0],[0,1]]; (x,y,z)=B(y,z) | Both valid; both columns satisfy x+2y−z=0 |
| 3(d) | [[1,2],[3,6]] | Same, plus [[1,0],[3,0]] | Equal |

The official solution and the scoring steps contain no mathematical error. They fit the task text. The scoring steps add up to 5+5+5=15, and the example totals 11.5, 11.75 and 11.75 all reconcile.

My first answer also holds up mathematically. Two of my gaps turn out to be unnecessary:
- Gap 3 (a plane cannot lie in a line) is not needed.
- Gap 4 (L equals the line from (a)) is not needed, because the rubric accepts any nonzero direction from P∩Q and does not demand uniqueness.

## 2. My grade, step by step

- `space-proof` 3.75: zero vector 0.25, closure 2.75, conclusion 0.75.
- `space-zero` 0.25, `space-sum` 0.25, `space-multiple` 0.25.
- `space-backward` 0.5: exclusion of k≠0 earns 0.25, and the closure of {x+2y=0, z=0} earns 0.25.
- Task 1 total: 5.
- `subspace-intersection` 1.75, `subspace-line` 0.75, `subspace-union` 1.5, `subspace-construct` 0.5, `subspace-zero` 0.5.
- The three required proofs are all present, so there is no cap. Task 2 total: 5.
- `column-space` 0.25, `column-backward` 0.5, `column-plane` 0.25, `column-construct` 3.75, `column-line` 0.25.
- Task 3 total: 5.

**Total: 15/15. The learner passes.**

## 3. Fair grading

### (a) Other correct methods

- **Closure via linear hull:** (a) written as y(−4,1,0)+z(2,0,1) with the derivation x=−4y+2z. The step text allows this to show everything at once, so `space-proof` earns 3.75 and the total is 15.
- **Union via the theorem:** two non-nested planes, no vectors. `subspace-union` gives 1.0+0.25, so the total is 14.75. The task says "mit zwei Vektoren", so the 0.25 loss is a fair mild penalty.
- **Direction by cross product:** the step text accepts it if the product is nonzero, so `subspace-line` keeps 0.75.
- **3(b) via a plane equation:** this is covered by the "begründeter Test" wording, so full credit.
- **3(c) with columns (1,0,1) and (0,1,2):** the parametrization (x,y,x+2y)=x·c₁+y·c₂ gives `column-construct` 3.75.
- **3(c) via "non-collinear columns span the unique plane":** this is accepted at 3.75, but the uniqueness claim is not stated explicitly in goal 3 (see finding).
- **k-part via sums:** the step text says "etwa" with the zero vector, so this is accepted.
- **Counterexample vs. theorem for 1(c):** a theorem-only refutation gets no point for `space-sum`. This is fair, because the task explicitly demands a counterexample.

I found no correct route that is penalized.

### (b) Small slips

**Slip in 2(a):** z written as −9x, giving the direction (1,−4,−9).

| Step | Points |
|---|---|
| `subspace-line` | 0.75−0.5 = 0.25 |
| `subspace-construct` (own direction used consistently) | 0.5 kept |
| `subspace-zero` (unaffected) | 0.5 |
| No cap | — |
| **Total** | **14.5** |

**Slip in (a): a sign error in the sum's value, still concluding 0+0=0.**

| Step | Points |
|---|---|
| `space-proof` | 3.75−0.5 = 3.25 |
| **Total** | **14.5** |

**Sign slip when solving for z in 3(c), propagated consistently:**

| Step | Points |
|---|---|
| `column-construct` | The loss is at the origin, i.e. the 0.25 matrix part. Inclusion proofs relative to the wrong equation are kept, so 3.5. |
| **Total** | **14.75** |

This is the declared policy. A mathematically wrong B nevertheless scores 14.75 (see finding).

### (c) Indispensable performances

All three declared ceilings equal 15 − (step max) + (partial credit), and I verified each by an explicit script. None of the three scripts reaches 12.

**`closure-proof` (`space-proof`), declared partial 0.5 and ceiling 11.75.**
- *Counterexample:* the script gives the zero vector and a general scalar-multiple proof for (a), but no general addition proof.
- *Ledger:*

| Item | Points |
|---|---|
| `space-proof` (cap "höchstens 0,5") | 0.25 + 0.25 = 0.5 |
| `space-zero`, `space-sum`, `space-multiple` | 0.75 |
| `space-backward` (exclusion 0.25; k=0 by parametrization t(−2,1,0) only, 0.25) | 0.5 |
| Task 1 | 1.75 |
| Tasks 2 and 3 | 10 |
| **Total** | **11.75** |

- *Other totals:* only the zero vector gives 11.5. A bare "Ja" gives 11.25.
- *Inverse direction:* the credited evidence (zero vector plus one operation) does not establish the core. The k=0 parametrization is not a proof for (a), as the step text says. The Task 2 closure proof concerns S∩T, not (a).
- *Verdict:* ceiling correct and attainable.

**`intersection-union`, declared partial 1.75 and ceiling 11.75.**
- *Counterexample 1 (union omitted):* a bare "Nein" in 2(b), with no vectors and no theorem. The script has (1,3,0)∈Q∖P from test 2 but no vector in P∖Q.

| Item | Points |
|---|---|
| `subspace-intersection` | 1.75 |
| `subspace-line` | 0.75 |
| `subspace-union` | 0 |
| `subspace-construct` | 0.5 |
| `subspace-zero` | 0.5 |
| Raw sum R | 3.5 |
| After cap min(R, 1.75) | 1.75 |
| **Total (1.75+10)** | **11.75** |

- *Counterexample 2 (nonempty omitted):* R = 4.75, capped to 1.75, total 11.75.
- *Counterexample 3 (a test not justified):* R = 4.0, capped to 1.75, total 11.75.
- *All three components omitted:* only `subspace-line` survives, so 0.75 and a total of 10.75.
- *Check on the omitted union:* the evidence cited for partial credit does not prove the union claim, so the cap is not circumvented. A script that says "P∩Q is a line, so the planes are distinct, so by goal 2 the union fails" does supply the core and earns 1.0+0.25. That is fair.
- *Verdict:* the ceiling is correct. The declared "partial 1.75" is the cap, not the all-omitted total of 0.75 (see finding).

**`column-space-construction` (`column-construct`), declared partial 0.5 and ceiling 11.75.**
- *Counterexample:* B with columns (1,0,1) and (0,1,2). The script shows both columns lie in P and bare-claims C(B)=P with no span argument.
- *Ledger:*

| Item | Points |
|---|---|
| `column-construct` (matrix 0.25 + one inclusion 0.25, capped at 0.5) | 0.5 |
| `column-space` | 0.25 |
| `column-backward` | 0.5 |
| `column-plane` | 0.25 |
| `column-line` | 0.25 |
| Task 3 | 1.75 |
| Tasks 1 and 2 | 10 |
| **Total** | **11.75** |

- *Both inclusions omitted:* 0.25, giving 11.5.
- *Inverse direction:* membership of the columns in P proves only C(B)⊆P, not the core.
- *Verdict:* ceiling correct.

Each of the three goals has such a performance. The sub-skill "describe C(A)" in 3(a)–(b), worth 1.0 in total, is not indispensable. Omitting it still gives 14, but the construction performance exercises the same idea.

**Severity and one ambiguity.** The Task 2 caps are harsh. The trivial "0∈S∩T" costs 3.25 in Task 2 but only 0.25 in (a). The task text explicitly asks for it, so this is a design choice and not an error. The one real ambiguity concerns the step texts for `subspace-construct` and `subspace-zero` (recorded as a finding).

## 4. Gaps again

Part B changes the gap list as follows.

- **Gaps 3 and 4 are dropped.** The rubric asks neither for uniqueness of L nor for the exclusion of the other case.
- **Gap 1 (converse in 3(b)) stays.** It is derivable from "C(A) is the set of all Ax", since c₃=A(0,0,1). The rubric scores only reachability of c₃ and absorption.
- **Gaps 2 and 5 stay.** Solving for two coefficients is triangular school algebra, and xy=0 is covered by the counterexample method.
- **New from part B (alternative routes only, none required):**
  - the cross product in `subspace-line`;
  - "unique plane through 0 containing two non-collinear vectors" in `column-construct`;
  - non-collinearity read from the positions of zeros (school-level).
- There is no "Additional prior knowledge" section in part A, and nothing was assumed from one.

## 5. Cards

All four cards are correct and consistent with the goals.
- Card 1 matches the "nichtleere Teilmenge" statement of goal 1.
- Card 2 matches the subspace list of goal 2.
- Card 3 matches the intersection/union statement of goal 2.
- Card 4 matches C(A) and Ax of goal 3.

No card is shared across blocks, so no release condition arises.

## Findings

- **listed (E)** · step `space-proof` · The 0.75 "Unterraumschluss" is not defined: a script with correct nonempty and closure but no explicit "also Unterraum" sentence could lose it. · Reason for the label: it costs at most 0.75 and cannot flip pass/fail, since 14.25 still passes. The task asks "Entscheide", so a careful grader would find the verdict wherever it is stated.
- **listed (E)** · steps `subspace-construct` and `subspace-zero` · The shared clause (3) says "Bezüge auf frühere Rechnungen genügen", but the step texts also say a bare direction "erfüllt den Test nicht". It is unclear whether "(Schnittgerade aus (a))" alone is a justification. A wrong reading caps Task 2 at 1.75 and fails an otherwise perfect script (11.75). · Reason for the label: the step text for `subspace-construct` explicitly accepts the reference to the line from (a), and a bare vector with no reference is meant to fail, so a careful grader gets the intended result.
- **listed (E)** · step `column-construct` · "zwei geeignete Spalten" is undefined. A matrix with two collinear columns lying in P earns either 0.25 or 0.5 in total. · Reason for the label: both readings are capped at 0.5 for one inclusion, so the ceiling and the pass decision are unaffected.
- **note** · step `subspace-line` · The cross product of the normals is accepted, but it is not taught in the path. · Reason for the label: it is only an optional alternative route, and no learner or grader needs it.
- **note** · step `column-construct` · The geometric route "two non-collinear columns span the unique plane through 0" uses uniqueness, which goal 3 only implies through "die Ebene durch 0, die … enthält". · Reason for the label: the official parametrization route is fully taught, and this route is an optional alternative.
- **note** · step `subspace-union` · The task demands "mit zwei Vektoren", yet a proof without vectors still earns 1.0 of 1.25. · Reason for the label: this is a point-distribution choice with a 0.25 difference and no effect on pass/fail.
- **note** · general · Weighting is lopsided: `space-proof` and `column-construct` carry 3.75 each, half of the 15 points, while 1(b)–(d) carry 0.25 each. · Reason for the label: this is a wish about the distribution of points, and the pass logic and ceilings stay correct.
- **note** · general · Omitting only the trivial "0∈S∩T" costs 0.25 in 1(a) but 3.25 in Task 2 and fails the script (11.75). · Reason for the label: both rules are explicit, and the task text asks for the proof of nonemptiness, so it is not an error.
- **note** · general · The declared `partialPoints` (0.5, 1.75, 0.5) equal the ceiling-based values for "one component missing". They are not the totals with the whole performance omitted (0.25, 0.75, 0.25), though the declared ceilings 11.75 are still attainable and correct. · Reason for the label: it is imprecise labelling only, and the ceilings, which matter for passing, are right.
- **note** · general · A propagated sign slip yields a mathematically wrong B yet 14.75, because the rubric treats it as a small error with consequential credit. · Reason for the label: this follows the declared small-error policy, which the task text also states to the learner.
- **note** · goal "Den Spaltenraum einer Matrix beschreiben" and task 3(b) · The converse direction ("a column outside the span enlarges the set") is not taught; the learner must use c₃=A(0,0,1)∈C(A). · Reason for the label: it is derivable from the taught definition of C(A), so the path is still walkable.
- **note** · goal "Prüfen, ob eine Menge von Vektoren ein Vektorraum ist" and task 1(c) · The path has no non-linear example (xy=0), and 3(b) needs a two-coefficient triangular system, while prior knowledge shows only one coefficient. · Reason for the label: the counterexample method and school algebra transfer without extra tools.
- **note** · cards · The cards do not cover redundant columns, the construction of a matrix for a given plane, or "a line in R² is not R¹". · Reason for the label: this is a wish about coverage, and the four cards are correct.

Verdict: confirmed

## Call 3 · English edition

# Audit

Both editions were compared item by item, with every formula and number rechecked.

## Goals

**Goal 1, Test whether a set is a vector space**
- The closure conditions, zero-vector argument, empty-set remark and "check arbitrary vectors" advice agree.
- The three examples agree: $2x+y-4z=0$ is a subspace, $=3$ is not, and $y\ge0$ fails at $(-1)(4,1)=(-4,-1)$.
- The parameter paragraph agrees: $2x-z=a$ and $y=a(a+1)$ allow only $a=0$, and then the vectors are $(s,0,2s)$.
- The goal image, comic (alt text, panels, core idea, stumbling block, pilot question and answer), prior-knowledge link and both lecture ranges match.

**Goal 2, Subspaces of $\mathbf R^2$ and $\mathbf R^3$**
- The lists of subspaces, the intersection claim and the union criterion (containment) agree.
- Recomputed example: P: $x-y+2z=0$ and Q: $2x+y-z=0$ give $3x+z=0$, so $z=-3x$ and $y=-5x$, with direction $(1,-5,-3)$.
- Checks on the union example: $(1,3,1)\in P$, $(1,-1,1)\in Q$, and the sum $(2,2,2)$ gives 4 in both equations. This is identical in both editions.
- The $S\setminus T$ argument, the line $(1,1,0)$ in P and the $t(0,1,0)$ giving $-t$ agree.
- The image, comic and lectures agree.

**Goal 3, Column space**
- The definition, the dimension $m$, $A\mathbf x$ and the "adds nothing new" rule agree.
- Matrices A and B are identical. $A(2,-1)=(-1,-1,-1)$ and $B$'s column 2 $=-2\cdot$ column 1 hold in both.
- The construction for $2x-y+z=0$ uses $(1,2,0)$ and $(0,1,1)$ with sum $(1,3,1)$ in both.
- The image, comic ($(4,1,7)$ appended, weights $x_1+x_3$ and $x_2+x_3$) and lectures agree.

**Prior knowledge (5 goals, full texts) and the index**
- The examples are identical: $(-2,3)$, $(1,-2,4)$, $(3,-2)$, $2(1,2)+(0,1)=(2,5)$, $c=2$ giving $(7,0)$.
- The row-picture lines meet at $(1,2)$, and the line through $(2,1)$ is $2x-y=3$.
- The coefficient row is $(4,0,3)$ with $b=5$, and the column-picture weights $1,2$ give $(3,5)$.
- The five prior-knowledge ids and the "builds on" links agree.

## Task items

All data in the closing task and its general rules are identical in both editions.
- **Item 1:** (a)–(d) and the parameter question are identical.
- **Item 2:** the planes ($x+2y-z=0$ and $3x-y+z=0$) and parts (a)–(c) are identical.
- **Item 3:** the matrix with $q$ and parts (a)–(d) are identical.
- **General rules:** the 0.5 slip rule, the maintained-misconception rule and the practice links are identical.

## Model solution (recomputed)

- **Item 1:** the counterexamples agree, and $k=0$ gives the line $(-2,1,0)$.
- **Item 2(a):** the equations sum to $4x+y=0$, so $y=-4x$ and $z=-7x$. Check against Q: $3x+4x-7x=0$.
- **Item 2(b):** $(0,1,2)\in P$ and $(1,3,0)\in Q$. The sum $(1,4,2)$ gives 7 and 1 in the two equations.
- **Item 2(c):** the $7t$ computation is the same in both editions.
- **Item 3(b):** $a=1$, $b=2$ and $q=3$ in both editions.
- **Item 3(c):** B's columns $(2,-1,0)$ and $(1,0,1)$ both satisfy the equation, and the parametrization checks in both editions.
- **Item 3(d):** the matrix is identical.

## Scoring rules

- **`space-proof`:** 0.25 + 0.25 + 2.5 + 0.75 = 3.75 in both editions.
  - The nonempty-only total is 15−3.75+0.25 = 11.5.
  - Adding closure under scalar multiplication only gives 0.5 and 11.75.
  - Missing closure on either operation caps the step at 0.5.
  - Omitting nonemptiness only leaves 3.5.
- **`space-zero`, `space-sum`, `space-multiple`:** 0.25 each, with identical criteria.
- **`space-backward`:** 0.25 + 0.25 in both editions.
- **`subspace-intersection`:** 0.75 + 0.75 + 0.25 = 1.75 in both editions. Nonemptiness alone earns 0 in both.
- **`subspace-line`:** 0.75, with a 0.5 maximum slip deduction in both editions.
- **`subspace-union`:** 1.25 + 0.25 = 1.5, with 1.0 for a sound proof without two vectors, in both editions.
- **`subspace-construct`** and **`subspace-zero`:** 0.5 each in both editions.
- **Item-2 total:** 1.75 + 0.75 + 1.5 + 0.5 + 0.5 = 5 in both editions.
- **Item-2 cap:** $\min(R,1.75)$ with the three required proofs, and 11.75 overall. The case with only nonemptiness missing (1.5 initially, 4.75 capped to 1.75) matches in both editions.
- **`column-space`, `column-backward`, `column-plane`, `column-line`:** 0.25, 0.5, 0.25 and 0.25, with identical criteria.
- **`column-construct`:** 0.25 + 0.25 + 3.25 = 3.75, with ceilings of 0.5 and 0.25 for missing inclusions, in both editions.
- **Grand total:** 3.75+0.75+0.5+5+1+3.75+0.25 = 15, with a pass mark of 12, in both editions.

## Performances

| Performance | Steps | Partial points | Ceiling |
|---|---|---|---|
| `closure-proof` | `space-proof` | 0.5 | 15−3.75+0.5 = 11.75 |
| `intersection-union` | five item-2 steps | 1.75 | 11.75 |
| `column-space-construction` | `column-construct` | 0.5 | 11.75 |

Partial points, ceilings and the below-pass-mark status are identical in both editions.

## Cards (4)

All four cards (the two vector-space conditions, the subspaces of $\mathbf R^3$, intersection versus union, and $C(A)$) say the same in both editions.

# Result

## Divergences
None.

English edition: equivalent

