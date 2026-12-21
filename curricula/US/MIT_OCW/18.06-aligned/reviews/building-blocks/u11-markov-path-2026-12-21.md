# Reading of the path · Markov-Matrizen und stationäre Verteilungen

| | |
|---|---|
| Block | Markov-Matrizen und stationäre Verteilungen (`aac58c3a-f1f2-5bbd-85c9-2651a368b2ac`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:104abb1df9a7d6e39e6a9585dda6a67432c053307fc6b7dae1a0aba70c9ed44f` |
| priorKnowledgeSha256 | `sha256:533b76c58d311afd902f4ca9c64d4505219a520713bedb78f9a356e61ec829aa` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 28: Markov-Matrizen und stationäre Verteilungen

## 1. The path

**Big question.** Why does a Markov chain usually end up at the same distribution, wherever it starts? The block answers it in two steps. Goal 1 shows that eigenvalue 1 always exists and that nothing exceeds it. Goal 2 turns this into a limit statement via the eigenvector expansion.

### Goal 1: recognise a Markov matrix and its eigenvalue 1

**What it teaches:**
- The definition: square, entries ≥ 0, column sums 1, written as 1ᵀA = 1ᵀ.
- Closure under products and powers.
- Why 1 is an eigenvalue without a determinant. The columns of A−I sum to 0, so the rows add to the zero row, A−I is singular, and the right eigenvector lies in N(A−I). Also (A−I)ᵀ1 = 0, and A and Aᵀ share eigenvalues.
- Two proofs of |λ| ≤ 1 for real λ. One is the max-component argument on Aᵀ. The other is the direct argument Σ|(Ax)ᵢ| ≤ Σ aᵢⱼ|xⱼ| = Σ|xⱼ|.
- Eigenvectors for λ ≠ 1 have component sum 0.
- For a 2×2 Markov matrix, λ₂ = trace − 1 with eigenvector (1,−1).
- The warning that 1 is in general not a right eigenvector.
- The row-vector convention (transposed matrices).

**Which example carries it.** The 3×3 matrix with fixed vector (2,4,3) carries the main line. The 2×2 matrix with λ₂ = 1/5 carries the trace shortcut. The test of (1,1,1) against λ ≠ 1 carries the sum-zero fact.

**What the learner can do afterwards.** Test column sums and signs, show λ = 1 by row dependence, solve N(A−I) by hand, and prove |λ| ≤ 1. Also read λ₂ and (1,−1) off a 2×2 matrix, and use the sum-zero rule as a quick test.

**Is the step from example to general method explicit?**
- Yes for eigenvalue 1 and the bound. The general argument comes first and the example confirms it.
- The 3×3 example is tridiagonal, so its fixed vector falls out by inspection of two rows. A full matrix needs real elimination. That skill is prior knowledge, but the example does not show it.
- The block states only the necessary direction of the sum-zero fact. It gives no converse and no construction of a Markov matrix with a prescribed eigenvector. The 2×2 case is the only construction shown.

### Goal 2: stationary distribution of u_{k+1} = Au_k

**What it teaches:**
- Modelling with a_ij as the transition probability from j to i, with column j covering all of state j.
- The stationary distribution p with Ap = p, and scaling it to the total N.
- Expansion u_k = c₁x₁ + c₂λ₂ᵏx₂ + … when λ₁ = 1 is simple and the other |λ| < 1.
- Total conservation, and inflow = outflow in equilibrium.
- The theorem for positive entries (stated but not proved), and the permutation counterexample.
- The reverse problem: given p, find the missing transition probability, then check that it lies in [0,1].

**Which example carries it.** The kayak example (50/30, λ₂ = 1/5, u_k = (50,30) − 30(1/5)ᵏ(1,−1)) carries the numerical method. The reverse paragraph with a, f, p is the symbolic version.

**What the learner can do afterwards.** Set up A from a verbal description, find p from the flow balance, take λ₂ from the trace, write u_k, and invert the balance to find an unknown probability.

**Is the step from example to general method explicit?**
- The general formula is stated before the example, and the example applies it. The reverse paragraph already uses the letters a and f.
- The step to a fully symbolic closed form is not shown. The learner must redo the kayak computation with symbols. It is mechanical.
- The initial deviation is written as c(1,−1). The path does not give a general formula for c in terms of u₀.

### Order of the goals

**Where it helps:**
- Goal 1 first is right. Goal 2 uses λ = 1, the trace formula, (1,−1) and the sum-zero fact immediately.
- Goal 1's final paragraph (direct right-eigenvector proof, "attained" example) matches the closing task's proof demand.

**Where it hurts:**
- Goal 1 is dense. The direct proof that the task needs comes last, after the Aᵀ proof and other material.
- Goal 1 yields only |λ| ≤ 1. The strict |λ| < 1 that goal 2 needs is shown only for 2×2 positive matrices. In general it rests on the unproved theorem, so the big question is answered rigorously only for 2×2.

---

## 2. My solution of the closing task

### Task 1

**Classification.**
- **P:** the entry −1/5 is negative, so P is not Markov. The column sums 6/5 − 1/5 = 1 and 1/2 + 1/2 = 1 are fine, so the sums alone do not decide.
- **Q:** column 1 sums to 2/3 + 1/4 = 11/12 ≠ 1, so Q is not Markov for column vectors. Its row sums are 1, so it is Markov only in the row-vector convention.
- **M:** all entries are ≥ 0. The column sums are 1/2+3/10+1/5 = 1, 1/5+7/10+1/10 = 1 and 1/10+1/5+7/10 = 1. So M is Markov.

**1 is an eigenvalue of M.**
- The rows of 10(M−I) are (−5,2,1), (3,−3,2) and (2,1,−3). They add to (0,0,0).
- So the rows are dependent, M−I is singular, and 1 is an eigenvalue. Equivalently, (M−I)ᵀ(1,1,1) = 0.

**Upper bound for any Markov matrix A (n×n).**
- Let λ be real and x ≠ 0 real with Ax = λx.
- Then |λ|·Σ|xᵢ| = Σᵢ|Σⱼ aᵢⱼxⱼ|.
- By the triangle inequality and aᵢⱼ ≥ 0, this is ≤ Σᵢ Σⱼ aᵢⱼ|xⱼ|.
- Swapping the sums gives Σⱼ(Σᵢ aᵢⱼ)|xⱼ| = Σⱼ|xⱼ|, using column sums 1.
- Since x ≠ 0, Σ|xⱼ| > 0. Dividing gives |λ| ≤ 1.
- Only aᵢⱼ ≥ 0 and the column sums were used, so zero entries and any size are covered, and the bound is not assumed.

**Largest absolute value for M.** All real eigenvalues satisfy |λ| ≤ 1, and 1 is one. So the maximum is **1**.

**Fixed vector.**
- Solve 10(M−I)x = 0.
- Row 1 gives x₃ = 5x₁ − 2x₂.
- Row 2 gives 3x₁ − 3x₂ + 10x₁ − 4x₂ = 13x₁ − 7x₂ = 0.
- Take x = (7,13,9).
- Row 3 check: 14 + 13 − 27 = 0.
- Direct check of Mx:
  - ½·7 + ⅕·13 + (1/10)·9 = 3.5 + 2.6 + 0.9 = 7
  - 0.3·7 + 0.7·13 + 0.2·9 = 2.1 + 9.1 + 1.8 = 13
  - 0.2·7 + 0.1·13 + 0.7·9 = 1.4 + 1.3 + 6.3 = 9
- So Mx = 1·x and |λ| = 1 is attained.

**Which x ≠ 0 in ℝ³ are eigenvectors of some Markov B with λ ≠ 1.**
- *Necessary condition.* From Bx = λx:
  - 1ᵀBx = 1ᵀx, and also 1ᵀBx = λ1ᵀx.
  - So (λ−1)(x₁+x₂+x₃) = 0, and λ ≠ 1 forces **x₁+x₂+x₃ = 0**.
- *Sufficient.* Let x ≠ 0 with component sum 0.
  - Take B = ⅓·1·1ᵀ, with every entry 1/3. Its entries are ≥ 0 and its column sums are 1, so it is Markov.
  - Then Bx = ⅓·1·(1ᵀx) = 0 = 0·x, so λ = 0 ≠ 1.
  - More generally, B_t = tI + (1−t)B with 0 ≤ t < 1 is Markov (entries ≥ 0, column sums t + (1−t) = 1). It gives B_t x = tx.
- So the condition is exactly: x ≠ 0 with component sum 0.

### Task 2

**Matrix.**
- h_{k+1} = (1−a)h_k + f·b_k and b_{k+1} = a·h_k + (1−f)b_k.
- **A = [[1−a, f],[a, 1−f]]**, with column sums 1 and entries > 0.

**Eigenvalues.**
- A is Markov, so λ₁ = 1.
- The trace gives λ₂ = (1−a) + (1−f) − 1 = **1−a−f**.
- Check: A(1,−1) = (1−a−f, a−1+f) = (1−a−f)(1,−1). So (1,−1) is an eigenvector for λ₂.
- Since 0 < a+f < 2, we have |λ₂| < 1 and λ₂ ≠ 1.

**Stationary stocks and balance.**
- (A−I)x = 0 has first row −a·h + f·b = 0, so the eigenvector is (f,a). Both rows give the same equation, so the null space is a line.
- Equilibrium means h_{k+1} = h_k. From h_{k+1} = h_k − a·h_k + f·b_k, the expected outflow a·h must equal the expected inflow f·b.
- With h + b = 1200: **h = 1200f/(a+f), b = 1200a/(a+f)**.
- Expected moves per night in each direction: a·h = f·b = **1200af/(a+f)**.

**Total of 1200.**
- Each bike is at exactly one station and moves to exactly one station.
- Algebraically the column sums are 1, so 1ᵀA = 1ᵀ and h_k + b_k is constant.
- At the start, 300 + 900 = 1200.

**Closed formula for u₀ = (300,900).**
- Write u₀ = s + c(1,−1) with s = 1200/(a+f)·(f,a). Then c = 300 − 1200f/(a+f) = 300(a−3f)/(a+f).
- The second component is consistent because the totals match.
- Since λ₁ = 1 and λ₂ ≠ 1, the eigenvectors are independent, so u_k = s + c(1−a−f)ᵏ(1,−1):
  - **h_k = [1200f + 300(a−3f)(1−a−f)ᵏ]/(a+f)**
  - **b_k = [1200a − 300(a−3f)(1−a−f)ᵏ]/(a+f)**
- **How the start enters.**
  - Through c = (a·h₀ − f·b₀)/(a+f), the distance of the start from equilibrium.
  - The total 1200 = h₀+b₀ enters only via s.
- **Checks:**
  - k=0 gives h₀ = 300.
  - k=1 gives 300(1−a) + 900f, which equals A·u₀.
- **Edge case:** if a+f = 1 then λ₂ = 0, and the formula is read with 0ᵏ = 0 for k ≥ 1. This matches the task's k ≥ 1.

**Parameter question.**
- *Equilibrium share.* The share in Hill is f/(a+f) = 2/3, which is equivalent to **f = 2a** because a+f > 0.
- *Two-night condition.* Substitute f = 2a:
  - s_h = 800 and c = 300(a−6a)/(3a) = −500, which is independent of a.
  - λ₂ = 1−3a, so h₂ = 800 − 500(1−3a)².
- *Equation.* h₂ = 780 gives (1−3a)² = 1/25, so 1−3a = ±1/5, so a = 4/15 or a = 2/5.
- *Constraints.* Then f = 8/15 or f = 4/5. Both a and f lie in (0,1), which needs a < 1/2.
- *Direct checks:*
  - **(4/15, 8/15):** A = [[11/15, 8/15],[4/15, 7/15]]. u₁ = (700,500). u₂ = (11·700 + 8·500)/15 = 11700/15 = 780.
  - **(2/5, 4/5):** A = [[3/5, 4/5],[2/5, 1/5]]. u₁ = (900,300). u₂ = (540+240, 360+60) = (780,420).
- **Answer: (a,f) ∈ {(4/15, 8/15), (2/5, 4/5)}.**
- *Why this is complete.*
  - The equilibrium is unique and independent of the start for all admissible (a,f), because the null space of A−I is a line and |λ₂| < 1.
  - Each step above is an equivalence. The square root is taken with both signs. Both roots satisfy the range constraint.

**Methods I would otherwise use.**
- For the bound, Gershgorin discs or a column-sum norm. The path teaches the equivalent triangle-inequality argument, and also the max-component argument on Aᵀ.
- For the closed formula, A = SΛS⁻¹ and Sc = u₀. The path teaches the equivalent eigenvector expansion (prior goal on difference equations).
- For the eigenvalues, I would write the characteristic equation. The task forbids it, and the trace shortcut is taught.

---

## 3. Gaps

**Task 1, last part, sufficiency (Markov B for an arbitrary sum-zero x ∈ ℝ³): minor, with some risk.**
- *What is assumed:* a construction idea for a 3×3 Markov matrix with a given eigenvector of sum 0 and λ ≠ 1.
- *What the path offers:* only the necessary direction, and the 2×2 trace construction with (1,−1).
- *Why it is bridgeable:*
  - The task allows any λ ≠ 1, so λ = 0 with all columns equal works.
  - The prior goal "Matrix vom Rang eins als Spalte mal Zeile" supplies the tool.
- *Risk:* the path never hints at this. A learner who tries to build B column by column from x faces sign constraints on the entries and may stall.

**Other points checked; none is a gap.**
- *Task 1, proof of the bound.* Fully taught. The only extras are the school-level triangle inequality and swapping a double sum. The path restricts to real λ, which matches the task.
- *Task 1, fixed vector of M.* Needs real 3×3 elimination, not the inspection trick of the card example. This is covered by the prior goals on elimination and N(A).
- *Task 2.* Everything is taught:
  - the modelling convention for column j;
  - the trace shortcut and (1,−1);
  - the balance from row 1 of (A−I)x = 0;
  - the scaling to the total;
  - the c(1,−1) decomposition;
  - the reverse problem with the [0,1] check.
- *Task 2, symbolic form.* The step from the numerical kayak example to symbolic a, f is a transfer, not shown. The block already uses the letters a, f in its reverse paragraph.
- *Task 2, last question.* The two-sign branch is school algebra. Adequate and not prefigured.
- *Unproved theorem.* The positivity theorem is not needed in the task, because for 2×2 the trace and the explicit expansion suffice.

There is no blocking gap.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 28: Markov-Matrizen und stationäre Verteilungen (part B)

## 1. Comparison with the official solution

I re-derived each official result independently.

| Item | Official | My first solution | Verdict |
|---|---|---|---|
| P, Q, M | P has −1/5. Q has column sums 11/12 and 13/12. Only M is Markov. | Same. I gave only Q's first column sum, which suffices. | Same, and correct. |
| 1 is an eigenvalue of M | The rows of M−I sum to 0, so M−I is singular. | Same. I also gave (M−I)ᵀ**1** = 0. | Same. |
| Bound ∣λ∣ ≤ 1 | Σ∣(Tx)ᵢ∣ ≤ Σⱼ∣xⱼ∣Σᵢtᵢⱼ = Σ∣xⱼ∣. | The same inequality chain. | Same, and correct for any size and with zero entries. |
| Fixed vector | (7,13,9) | (7,13,9) | Verified: M·(7,13,9) = (7,13,9). Row 3 check: 14+13−27 = 0. |
| Vectors with λ ≠ 1 | Component sum 0. All columns (1/3,1/3,1/3) give Bx = s·(1/3,1/3,1/3). | Same condition and construction. I added B_t = tI+(1−t)B. | Same, and correct. |
| Matrix, second eigenvalue | A = [[1−a, f],[a, 1−f]], r = 1−a−f, A(1,−1) = r(1,−1). | Same. | Same. |
| Stationary stocks | 1200(f,a)/(a+f) | Same. I also stated the common number of moves, 1200af/(a+f). | Same. The official solution never states that value (see the note in the findings). |
| Orbit | u_k = u* + (300−h*)rᵏ(1,−1). | h_k = [1200f+300(a−3f)rᵏ]/(a+f). | Equal, since 300−h* = 300(a−3f)/(a+f). I checked the k=1 case: both give 300(1−a)+900f. |
| Pairs | f = 2a, 780 = 800−500(1−3a)², so (4/15,8/15) and (2/5,4/5). | Same. | Verified directly: h₁ = 700 and h₂ = 780 for the first pair. h₁ = 900 and h₂ = 780 for the second. The official remark about 700 and 900 after night 1 is correct. |

I found no mathematical error in the official solution. The totals of the scoring steps are 4.75 for task 1 and 7.25 for task 2. Together that is 12.0, which matches the stated total.

The official solution does not discuss a+f = 1, where r = 0. I handled that case with the convention 0ᵏ = 0 for k ≥ 1. The formula is also valid there, so this is not an error.

## 2. My grade (rubric, step by step)

| Step | Earned | Basis |
|---|---|---|
| `markov-test` | 0.5 | All three decisions are justified. |
| `markov-one` | 0.5 | Row dependence of M−I. |
| `markov-vector` | 0.5 | (7,13,9) is derived and checked. |
| `markov-size` | 2.75 | General proof from the two column conditions, plus the concrete right fixed vector. |
| `markov-sum` | 0.5 | 0.25 for the sum-zero argument, 0.25 for the construction that works for every such x. |
| `markov-second` | 0.25 | Trace and A(1,−1). |
| `chain-matrix` | 0.25 | Columns are the target distributions. |
| `chain-balance` | 2.5 | General balance a·h = f·b, with moves named in both directions, and normalisation to 1200. |
| `chain-reason` | 0.25 | Equilibrium means h_{k+1} = h_k, so inflow equals outflow. |
| `chain-total` | 0.25 | Closed system and column sums. |
| `chain-uk` | 3.5 | Start 0.5, factor 0.75, both components for all k ≥ 1 1.0, condition from night 2 0.5, both pairs with completeness 0.75. |
| `chain-fbalance` | 0.25 | 800a = 400f. |

The total is 0.5+0.5+0.5+2.75+0.5+0.25+0.25+2.5+0.25+0.25+3.5+0.25 = **12.0**. A learner who followed the path and worked as I did passes.

## 3. Fair grading

### (a) Other correct methods

- **Bound proof.** The max-component proof on Aᵀ and the bounded-powers proof are both named as accepted in `markov-size`. Both earn full credit.
- **Stationary stocks.** A balance for Harbor instead of Hill earns the same credit.
- **Orbit.** The eigen-decomposition, the scalar recursion with completion to 1200, and verification by start plus transition all count equally. The reverse part may also be done by applying A twice.
- **Citing a theorem.** A script that cites Gershgorin or a norm theorem and shows ‖Ax‖₁ ≤ ‖x‖₁ is "schlüssig" under the rubric. This favours outside knowledge, but it is not an error in the rubric.
- **Not penalized, because the task requires it.** A null-space-only route without naming a·h and f·b as expected numbers of moves is capped at 0.25 in `chain-balance`. The task says "Leite … aus der Bilanz … her. Gib … die erwartete Zahl der Wechsel an", so this is an expressly required method. The path also teaches it with counts in the kayak example.
- **No alternative loses points on a step text**, with two wording ambiguities (see the findings): "konkreter Startanteil", and the trigger "fehlt die allgemeine Bahn".

### (b) Small slips

The rule is at most 0.5, only in the step where the slip arises, and follow-on work keeps its points. The ledgers below confirm this.

### (c) Omission probes

For each performance I built a script that omits the core and supplies everything else.

**Performance `markov-eigenvalue-bound`** (declared ceiling 9.75, pass mark 10)

*Omission.* The script gives bare "∣λ∣ ≤ 1" or only a theorem for positive matrices. It supplies (7,13,9) with a check and every other result.

| Step | Earned |
|---|---|
| `markov-test`, `markov-one`, `markov-vector` | 0.5+0.5+0.5 = 1.5 |
| `markov-size` | 0.5 (attainment only, no proof) |
| `markov-sum`, `markov-second` | 0.5+0.25 = 0.75 |
| `chain-matrix` | 0.25 |
| `chain-balance` | 2.5 |
| `chain-reason`, `chain-total` | 0.25+0.25 = 0.5 |
| `chain-uk` | 3.5 |
| `chain-fbalance` | 0.25 |

Total: 1.5+0.5+0.75+0.25+2.5+0.5+3.5+0.25 = **9.75**. This matches the declared ceiling, which is therefore attainable and below the pass mark.

The cited partial evidence is the fixed vector. It shows sharpness, not the bound, so it does not establish the omitted proof. A bare claim of the bound scores 0, as the step text says.

*Valid different solution.* The max-component proof on Aᵀ with (7,13,9) earns all 12.0.

*Slip.* The script writes x = (7,13,8) by an arithmetic slip and the proof is complete.

| Step | Earned | Reason |
|---|---|---|
| `markov-vector` | 0 | −0.5 for the slip. |
| `markov-size` | 2.75 | The rubric text says the second part "gilt trotzdem als belegt". |
| All others | full | |

Total: 12 − 0.5 = **11.5**, a pass.

*Persistent misconception.* The script claims (1,1,1) is a right fixed vector of M, but M(1,1,1) = (0.8, 1.2, 1.0).

| Step | Earned | Reason |
|---|---|---|
| `markov-vector` | 0 | |
| `markov-size` | 0.5 | Only the proof remains. |
| Others | full | `markov-one` is kept because it is justified by row dependence. |

Total: 12 − 0.5 − 2.25 = **9.25**, a fail.

**Performance `stationary-counts-from-balance`** (declared ceiling 9.75)

*Omission.* The script obtains (f,a) from the null space of A−I and scales it to 1200 without interpreting a·h and f·b as expected moves. It still states "the expected stock stays constant in equilibrium".

| Reading | Earned |
|---|---|
| `chain-balance` | 0.25 (stocks derived, no general balance) |
| `chain-reason` | 0.25 on the generous reading, 0 on the strict reading |
| All other steps | 9.25 (12 − 2.5 − 0.25) |

- **Generous reading:** 9.25 + 0.25 + 0.25 = **9.75**.
- **Strict reading:** 9.25 + 0.25 = **9.5**.

Either way the script fails. The ceiling is attainable only on the generous reading (see the findings).

*Valid different solution.* A Harbor balance with the moves named and the 1200 normalisation earns 12.0.

*Slip.* The script labels the stocks the wrong way round: u* = 1200(a,f)/(a+f).

| Step | Earned | Reason |
|---|---|---|
| `chain-balance` | 2.0 | −0.5 for the label slip. |
| `chain-uk` | 3.5 | The orbit is built consistently from the wrong value. |
| `chain-fbalance` | 0.25 | Derived from the script's own formula. |

Total: **11.5**. The final pairs are swapped, which is wrong, yet it passes by design.

**Performance `expected-counts-for-every-step`** (declared ceiling 9.75)

*Omission.* The script has no general path. It applies A twice with f = 2a: h₂ = 300+3000a−4500a² = 780 gives 75a²−50a+8 = 0, so a = 2/5 or a = 4/15.

| Step | Earned |
|---|---|
| `chain-uk` | 0.5+0.75 = 1.25 (reverse only, capped) |
| All other steps | 8.5 |

Total: 8.5 + 1.25 = **9.75**. This is attainable.

The reverse evidence concerns f = 2a only. It does not give the closed formula for arbitrary a, f, so it does not establish the omitted core.

*Valid different solution.* The scalar recursion h_{k+1} = r·h_k + 1200f, with deviation e_k = h_k − h*, and then the reverse part, earn 12.0.

*Slip.* The script writes the sign of c as h*−300.

| Step | Earned | Reason |
|---|---|---|
| Start part of `chain-uk` | 0 | −0.5 for the slip. |
| Factor part | 0.75 | |
| Components part | 1.0 | Follow-on work with the wrong value. |
| Night-2 condition | 0.5 | |
| Pairs part | 0 | The equation 780 = 800+500r² has no solution, which the script recognises. The rubric says no 0.75 and no cap. |

`chain-uk` = 2.25, so the total is **10.75**, a pass.

*Dropped root.* A script has the full path but only one root a. Without the cap it would earn 2.25 + 0.5 = 2.75 in `chain-uk`. With the cap it earns 1.25, so the total is 12 − 2.25 = **9.75**, a fail.

### Can a script pass while omitting an indispensable performance?

No. All three ceilings are 9.75, consistent with 12 minus the performance's weight plus its partial points: 9.75 = 12−2.75+0.5 = 12−2.5+0.25 = 12−3.5+1.25.

Both goals have an indispensable performance: goal 1 has the bound, and goal 2 has two. The other goal-1 skills can be skipped. Omitting `markov-test`, `markov-sum`, `markov-second` and `chain-matrix` still gives 12−1.5 = 10.5, a pass.

## 4. Gaps again

- **Sufficiency construction (task 1).** My first gap is softer than I thought. The tools are available: the prior goal on eigenvectors teaches that for a rank-one matrix every x with vᵀx = 0 is an eigenvector with λ = 0, and goal 2 shows a limit matrix with identical columns. The task also allows any λ ≠ 1. It is bridgeable but not directly taught.
- **Initial deviation.** The official solution uses u₀−u*, which the kayak example teaches. My gap about a formula for c is resolved.
- **Diagonalisability.** The official orbit does not need it, because the deviation is a multiple of the eigenvector (1,−1).
- **Strict ∣λ∣ < 1.** It is not used in the task.
- **Nothing else.** The rubric and the official solution use nothing else untaught. The remaining tools are school algebra: quadratic equations and the triangle inequality.

## 5. Cards

Both cards are correct and consistent with the path.

- **Card 1** is mathematically right. Its conditions match goal 2: simple eigenvalue 1, all other ∣λ∣ < 1, an eigenbasis, or all entries positive. The scaling Np matches. It never states "also 1 is an eigenvalue" after "singulär", which is trivial.
- **Card 2** is correct.
- **Release.** Card 1 combines goal 1 and goal 2 content. It must stay deferred until goal 2 is available. Part B gives no origin data, so I cannot verify the release.

## Findings

- **listed (E)** · step `markov-size` and performance `markov-eigenvalue-bound` · The performance bundles the proof and the sharpness. The 0.5 partial credit is the sharpness half and comes from the same fixed vector that `markov-vector` already scores. The ceiling 9.75 therefore holds for omitting the proof only. Omitting both gives 8.75. The same scoping applies to the third performance, where the `chain-fbalance` step is not listed as carrying it. · Reason for the label: it is an ambiguity of scope, and every variant stays below 10, so no grader reaches a wrong pass or fail.
- **listed (E)** · steps `chain-balance` and `chain-reason`, performance `stationary-counts-from-balance` · The ceiling 9.75 is reachable only if `chain-reason` is credited without a balance. A strict reading gives 9.5. A verbal "Zugänge = Abgänge" might be read as the "Deutung". · Reason for the label: the step text demands naming a·h and f·b as expected moves, and both readings fail, so no wrong result follows.
- **listed (E)** · step `chain-uk` · "konkreter Startanteil" is not defined. A recursion route with a geometric sum may leave a grader unsure whether the 0.5 applies. · Reason for the label: the "Abweichung" and "Rekursionsrechnung" wording and the accepted "Auch eine geometrische Summe" steer a careful grader to the right award.
- **listed (E)** · step `chain-uk` cap · "Fehlt die allgemeine Bahn" is not defined for a path derived only for f = 2a. Such a script scores 11.0 if the cap is not triggered and 9.75 if it is. · Reason for the label: the step text defines the general path as "für beliebige zulässige a,f", so a careful grader applies the cap.
- **note** · step `chain-uk` cap · A dropped root caps the independent general path as well: 9.75, a fail. A sign slip leading to "no pairs" scores 10.75, a pass. The rubric states both rules explicitly. · Reason for the label: it is a distribution-of-points wish, not an error.
- **note** · step `markov-size` · A slipped, non-fixed vector such as (7,13,8) still counts as attainment, by explicit rule. · Reason for the label: it is consistent with the small-error rule, and the declared text is explicit.
- **note** · task item 1, largest absolute value · The stated value "1" carries no point of its own. It is implied by the proof plus the vector. · Reason for the label: no wrong grading follows.
- **note** · task item 2, number of moves · The task says "Gib … die erwartete Zahl der Wechsel an". The official solution never states the common value 1200af/(a+f). The rubric accepts a·h and f·b. · Reason for the label: wording gap with no effect on any award.
- **note** · general · The classification, sum-zero, matrix and second-eigenvalue items can all be skipped and still reach 10.5. · Reason for the label: it is a distribution of points, and each goal still has an indispensable performance.
- **note** · task item 1 last question · The sufficiency construction is not taught directly. Rank-one eigenvectors in the prior knowledge and goal 2's identical-column limit matrix bridge it. · Reason for the label: the skill is reachable from what is listed, so the path can be walked.
- **note** · cards · Neither card covers the bound ∣λ∣ ≤ 1, the sum-zero fact, or the flow balance. Card 1 mixes goals 1 and 2 and needs deferral until goal 2, and part B gives no release data. · Reason for the label: coverage and release are wishes or unverifiable here, and the card content is correct.

Verdict: confirmed

## Call 3 · English edition

# Audit

I compared the two editions item by item, recomputing every formula, number and partial-credit ceiling. I found no divergence in content.

**Goal 1 – Markov matrix and eigenvalue 1**
- The definition, the product and power rule, and the eigenvalue-1 argument (rows of A−I sum to zero, 1 is an eigenvector of Aᵀ) are the same in both.
- The bound |λ| ≤ 1 is proved the same way (largest component of Aᵀy, or the triangle inequality for a right eigenvector).
- The component-sum-zero rule for λ ≠ 1 and the 2×2 trace rule (a₁₁+a₂₂−1, eigenvector (1,−1), strict inequality for positive entries) agree.
- Worked example: A has column sums 1, 1, 1. Row 1 gives x₂=2x₁ and row 3 gives x₃=¾x₂, so the eigenvector is (2,4,3). A(2,4,3)=(2,4,3) checks out, and the remaining eigenvalues sum to 2/3 in both. The 2×2 example gives 7/10+1/2−1=1/5 in both. The sum of (1,1,1) is 3 in both.
- The goal image agrees: columns (½,½,0), (¼,½,¼), (0,⅓,⅔).
- Comic:
  - A=[[½,⅓,0],[½,⅓,½],[0,⅓,½]] gives A·1=(5/6,4/3,5/6) and v₁=(2,3,2).
  - B gives 4/5+1/2−1=3/10.
  - C gives 3/4+7/8−1=5/8 with C(1,−1)=(5/8,−5/8).
  - The core idea, stumbling block, pilot question and answer match.
- Lecture timestamps match (00:49.100–02:46.520, 04:08.210–05:32.600, 09:04.410–20:53.420, 34:04.440–35:13.030).

**Goal 2 – Steady state**
- The model, the p = stationary distribution, the swap example, and the simple-eigenvalue and eigenbasis hypotheses agree.
- The positive-entries theorem (stated as unproved) agrees.
- Kayak numbers:
  - Balance 3n/10 = s/2 gives (5,3); the second eigenvalue is 1/5.
  - (20,60)−(50,30) = −30(1,−1), and u₁=(44,36).
  - The limit of Aᵏ is [[5/8,5/8],[3/8,3/8]].
  - The backward case gives f=9/10, and a=1/2, p=3/4 gives the inadmissible f=3/2.
- The closed-group sum dc(1−rᵏ)/(1−r) is the same in both.
- Goal image: 15 moves in each direction, with expected counts of 50 and 30.
- Comic:
  - N=90 gives p=(2/3,1/3), (60,30), λ₂=1/4 and u₁=(52.5,37.5).
  - N=100 gives p=(3/5,2/5), (60,40), λ₂=3/8 and u₁=(45,55).
  - The swap matrix P agrees in both.
- Lecture timestamps match.

**Closing task**
- P, Q, M are identical in both editions.
- The tasks asked are the same: eigenvalue 1 without a determinant, general bound including zero entries, sharpness with a right fixed vector, and the necessary and sufficient condition on x.
- Item 2 is the same: 1200 bikes, probabilities a and f, start (300,900), the 2/3 share, 780 after two nights.
- The slip rule (0.5 maximum, only in the step where it occurs), the carry-forward rule, the maintained-misconception rule and "no time limit" are the same.
- Practice links (Problem Set 8 problems 9, 12 and 16; Final exam problem 4(a)) match, including the notes on problem 16 and problem 12.

**Part B – model solution and scoring**
- Q's column sums are 11/12 and 13/12 in both.
- The fixed direction: 10(M−I) rows give x₃=5x₁−2x₂ and 3x₁−3x₂+2x₃=0, hence 13x₁=7x₂ and (7,13,9). Verified.
- The second eigenvalue is 1−a−f, and u* = 1200/(a+f)·(f,a).
- Target check: f=2a, 800−500(1−3a)²=780 gives (1−3a)²=1/25. The pairs are (4/15,8/15) and (2/5,4/5), with first-night values 700 and 900. All verified.
- Point values, identical in both: markov-test 0.5, markov-one 0.5, markov-vector 0.5, markov-size 2.75, markov-sum 0.25+0.25, markov-second 0.25, chain-matrix 0.25, chain-balance 2.5, chain-reason 0.25, chain-total 0.25, chain-uk 3.5, chain-fbalance 0.25. These sum to 12 in both, and the pass mark is 10.
- markov-size gives exactly 0.5 if only one of its two parts is shown, and 0 if neither is, in both editions.
- chain-balance gives at most 0.25 without both the general balance and the normalisation. The "interpret ah and fb as moves" requirement is in both.
- chain-uk: 2.25 for the trajectory (0.5+0.75+1) and 1.25 for the reverse calculation (0.5+0.75). The shared cap of 1.25 and the sign-slip rule agree.
- Omitted performance:
  - markov-size: 12−2.75+0.5 = 9.75.
  - chain-balance: 12−2.5+0.25 = 9.75.
  - chain-uk: 12−3.5+1.25 = 9.75.
  - All three are below 10 in both editions.
- Minor slip and correct alternative are treated the same in both: equivalent methods earn equal credit, and the slip rule is identical.
- Both cards (convergence conditions and the swap example) agree.

**Prior knowledge (all 51 goals)**
I recomputed the numerical examples in each goal and found them identical in both editions. The ones I checked include:
- the LU example and the −7 entry;
- PA=LU;
- the permutation orders 2,4,1,3 and 3,1,4,2;
- the plane intersection (1,−5,−3);
- the nullspace vectors and special solutions;
- the pivot examples;
- the projection P=(1/10)[[9,3],[3,1]];
- the determinants 7, −7, 21, 28, 14, −24, −14 and 1;
- the big formula giving −126;
- the cofactor determinant −28 and Dₙ=2ⁿ⁺¹−1;
- the eigen-examples 3, 2, 4;
- the diagonalisation S, S⁻¹ and the swapped product [[−1,−1],[12,6]];
- Aᵏ with the (1,2) entry of A³ equal to 19;
- the recurrence y=(5ᵏ−3ᵏ)/2.

Prose rules, negations and conditions in these goals match as well.

## Divergences
None.

English edition: equivalent

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:104abb1df9a7d6e39e6a9585dda6a67432c053307fc6b7dae1a0aba70c9ed44f`, priorKnowledgeSha256 `sha256:095e3cedb4573b2e6112a673af53a7bb5a8fe46e078319568f494030755f6704`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
