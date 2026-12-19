# Reading of the path · Markov-Matrizen und stationäre Verteilungen

| | |
|---|---|
| Block | Markov-Matrizen und stationäre Verteilungen (`aac58c3a-f1f2-5bbd-85c9-2651a368b2ac`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:973375408d0298a90ac7c68a293494013d9c6a282f9e81e93d107a35cecd2b12` |
| priorKnowledgeSha256 | `sha256:38e06082214c0ee4a3166d57fbedf4b6d9766b4e283a5cb96288721c4b6d3607` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 28: Markov-Matrizen und stationäre Verteilungen

## 1. The path

**Big question.** Why does a Markov chain usually end in the same distribution whatever its start? The two goals answer it in two stages. Goal 1 shows that the eigenvalue 1 exists and that nothing is larger in absolute value. Goal 2 turns this into the chain: the other modes die out, and what remains is the eigenvector for 1, scaled to the total.

### Goal 1: recognise a Markov matrix and its eigenvalue 1

- **Teaches:**
  - the definition: square, entries ≥ 0, column sums 1;
  - the identity 1ᵀA = 1ᵀ, so the component sum is preserved;
  - the closure of products and powers;
  - λ = 1 without a determinant, because the rows of A−I sum to the zero row, so A−I is singular;
  - 1 is an eigenvector of Aᵀ, but the eigenvector of A lies in N(A−I) and is usually not a multiple of 1;
  - |λ| ≤ 1, proved in two ways:
    - the largest component of Aᵀy = λy;
    - directly, Σ|(Ax)_i| ≤ Σ|x_j|;
  - eigenvectors for λ ≠ 1 have component sum 0;
  - for a 2×2 matrix ≠ I, λ₂ = trace − 1 with eigenvector (1,−1).
- **Carried by:** the 3×3 matrix A with eigenvector (2,4,3), solved from rows 1 and 3 and checked by multiplication. Also the 2×2 matrix with λ₂ = 1/5, and the argument that (1,1,1) cannot belong to λ ≠ 1.
- **Afterwards the learner can:**
  - test column sums and signs;
  - show λ = 1;
  - find an eigenvector from the null space;
  - bound real eigenvalues;
  - use the zero-sum rule and the trace shortcut.
- **Example to general method:** explicit. Each general statement comes first, and the example then instantiates it. The example is sparse, so rows 1 and 3 each fix one ratio. A dense matrix needs real elimination, which the prior goals cover.
- **Order:** it builds on the prior goal on trace and determinant. The determinant appears once, only for "A and Aᵀ have the same eigenvalues". The direct proof of the bound avoids it.

### Goal 2: stationary distribution of u_{k+1} = A u_k

- **Teaches:**
  - the modelling convention: a_ij is the probability of moving from j to i, and column j is the whole stock of state j;
  - stationary means Ap = p, with p ≥ 0 and sum 1;
  - the balance of inflow and outflow;
  - scaling to the total;
  - u_k = c₁x₁ + c₂λ₂ᵏx₂ + … with limit c₁x₁;
  - the limit is N·p because the other eigenvectors have sum 0;
  - the limit of A^k;
  - reverse questions, with the check f ∈ [0,1].
- **Carried by:** the kayak example. The matrix is [[7/10,1/2],[3/10,1/2]], the balance is 3n/10 = s/2, and the stationary stock is (50,30) for a total of 80. The deviation is (−30,30) = −30(1,−1), giving u_k = (50,30) − 30(1/5)ᵏ(1,−1). The reverse case is n = 3s with f = 9/10. The path also warns that f = 3/2 is inadmissible.
- **Afterwards the learner can:** set up A, balance flows, scale, find λ₂ by trace, write u_k for all k, and solve the reverse question.
- **Example to general method:** only partly explicit. The general formula and the balance rule are stated generally. The recipe (matrix, balance, scale, trace, split the deviation along (1,−1)) appears only inside the example and is never listed. The reverse step is stated generally as ap = f(1−p). How the starting stock enters is shown only numerically. The coefficient c₂ is the deviation of u₀ from N·p, but this is not spelled out in general.
- **Order:** Goal 1 before Goal 2 is right, since the zero-sum rule and the trace shortcut are used directly. Goal 2 also carries material the closing task does not need: the swap matrix, closed groups, geometric sums, the unproved positivity theorem.

## 2. Solution of the closing task

### Item 1

**Which matrices are Markov?**
- **P:** the entry −1/5 is negative, so P is not Markov. The column sums are 6/5 − 1/5 = 1 and 1/2 + 1/2 = 1, but the sign condition fails.
- **Q:** the column sums are 2/3 + 1/4 = 11/12 and 1/3 + 3/4 = 13/12, so Q is not Markov. Its rows sum to 1, so Qᵀ is Markov. That is the row-vector convention mentioned in the path.
- **M:** all entries are ≥ 0. The column sums are 1/2 + 3/10 + 1/5 = 1, 1/5 + 7/10 + 1/10 = 1 and 1/10 + 1/5 + 7/10 = 1. So M is Markov.

**1 is an eigenvalue of M.** In M−I, the columns have sums 1−1 = 0, so the three rows add to the zero row. The rows are dependent, M−I is singular, and 1 is an eigenvalue.

**An eigenvector.** Multiply M−I by 10: rows (−5,2,1), (3,−3,2), (2,1,−3).
- Row 1 gives z = 5x − 2y.
- Row 2 gives 3x − 3y + 10x − 4y = 13x − 7y = 0, so y = 13x/7.
- Take x = 7. Then y = 13 and z = 35 − 26 = 9.
- Row 3 check: 14 + 13 − 27 = 0.
- Full check M(7,13,9):
  - row 1: 3.5 + 2.6 + 0.9 = 7;
  - row 2: 2.1 + 9.1 + 1.8 = 13;
  - row 3: 1.4 + 1.3 + 6.3 = 9.
  
  So M(7,13,9) = (7,13,9), and the eigenvector is (7,13,9).

**|λ| ≤ 1 for every real eigenvalue.**
- Let Mx = λx with x real and nonzero.
- Then |λ|·Σ_j|x_j| = Σ_i|(Mx)_i| ≤ Σ_{i,j} m_ij|x_j|, by the triangle inequality and m_ij ≥ 0.
- Swapping the sums gives Σ_j(Σ_i m_ij)|x_j| = Σ_j|x_j|, since every column sum is 1.
- Dividing by Σ|x_j| > 0 gives |λ| ≤ 1.

**The bound is attained.** M(7,13,9) = 1·(7,13,9), so λ = 1 and |λ| = 1.

**(3,3,1).** No. Its component sum is 7 ≠ 0. If Mx = λx with λ ≠ 1, then 1ᵀMx = 1ᵀx = 7 and also = λ·7. So (λ−1)·7 = 0, which forces λ = 1. This holds for every 3×3 Markov matrix.

**R.** The entries are ≥ 0 and the column sums are 3/5 + 2/5 = 1 and 1/4 + 3/4 = 1, so R is Markov.
- λ₁ = 1.
- λ₂ = trace − 1 = 3/5 + 3/4 − 1 = 12/20 + 15/20 − 20/20 = 7/20.
- Eigenvector for λ₂: (1,−1).
- Check: R(1,−1) = (3/5 − 1/4, 2/5 − 3/4) = (7/20, −7/20) = (7/20)(1,−1).

### Item 2

**Matrix.** Take u = (Hill, Harbor).
- Column 1 (from Hill): stays 9/10, goes to Harbor 1/10.
- Column 2 (from Harbor): goes to Hill 3/10, stays 7/10.

$$A=\begin{bmatrix}9/10&3/10\\1/10&7/10\end{bmatrix}$$

The entries are ≥ 0 and the column sums are 1.

**Stationary stocks.**
- Stationary means h = (9/10)h + (3/10)b. This is h/10 = 3b/10: the outflow from Hill equals the inflow from Harbor.
- So h = 3b. With h + b = 1200 we get 4b = 1200, so b = 300 and h = 900.
- Stationary expected stocks: (900, 300).
- Check: A(900,300) = (810 + 90, 90 + 210) = (900, 300).

**Why the balance holds, and why the total is 1200.**
- In the stationary state the stock of each station does not change from night to night. So what leaves a station equals what arrives there.
- Every column sums to 1, so 1ᵀA = 1ᵀ. Each night the component sum is unchanged: h_{k+1} + b_{k+1} = h_k + b_k.
- Hence the total is 300 + 900 = 1200 for all k, including the stationary state.

**u_k for u₀ = (300,900).**
- λ₁ = 1 with eigenvector (3,1).
- λ₂ = trace − 1 = 9/10 + 7/10 − 1 = 3/5 with eigenvector (1,−1). Check: A(1,−1) = (6/10, −6/10).
- u₀ − (900,300) = (−600, 600) = −600(1,−1).

$$\mathbf u_k=\begin{bmatrix}900\\300\end{bmatrix}-600\left(\tfrac35\right)^k\begin{bmatrix}1\\-1\end{bmatrix}$$

So h_k = 900 − 600(3/5)ᵏ and b_k = 300 + 600(3/5)ᵏ.

Checks:
- k = 0 gives (300, 900).
- k = 1 gives (540, 660). Directly, A(300,900) = (270 + 270, 30 + 630) = (540, 660).
- The sum is 1200 for every k.

**How the initial stock enters.**
- Write u₀ = c₁(3,1) + c₂(1,−1). Then 3c₁ + c₂ = 300 and c₁ − c₂ = 900, so c₁ = 300 and c₂ = −600. Here c₁(3,1) = (900,300).
- Since (1,−1) has sum 0, the sum of u₀ equals 4c₁. So c₁ = N/4 depends only on the total N = 1200. The limit (900,300) = N·(3/4, 1/4) forgets the split.
- The split enters only through c₂ = h₀ − 3N/4 = 300 − 900 = −600. This is the deviation from the stationary stock, and it decays like (3/5)ᵏ.

**Reverse question.**
- Stationary share in Hill 4/5, so h = 4b.
- Balance with unknown f: outflow from Hill = inflow from Harbor, so (1/10)·h = f·b.
- Inserting: (1/10)·4b = f·b, so f = 2/5, which lies in [0,1].
- Check with A′ = [[9/10, 2/5],[1/10, 3/5]]: A′(4,1) = (3.6 + 0.4, 0.4 + 0.6) = (4,1).

**Methods.** I used only the block's methods: column sums, A−I and elimination for the null space, the direct bound, the zero-sum rule, trace for λ₂ and the balance. I did not use a determinant or the characteristic equation.

## 3. Gaps

No blocking gap, and no gap at all that I could pin to something untaught. Every item of the closing task is covered by Goal 1, Goal 2 or the listed prior goals.

Minor observations:
1. **Item 1, eigenvector of M.** M has no zero entries, so the path's trick of reading ratios off rows 1 and 3 does not carry over. The learner needs a full 3×3 elimination with fractions. Elimination and null spaces are listed prior knowledge, so this is not a gap, only a step that is heavier than the worked example. Minor.
2. **Item 2, "Zeige, wie der Anfangsbestand in deine Formel eingeht."** The path shows this only numerically in the kayak example, via the deviation −30(1,−1). The general statement is not made, that the limit depends only on the total and the amplitude c₂ on the split. The wording is also ambiguous: "Anfangsbestand" can mean the total or the vector u₀. A learner can bridge it from the zero-sum argument in Goal 2. Minor.
3. **Item 1, the bound.** It uses the triangle inequality for real numbers and a swap of finite sums. The path states the first without proof and writes the second out. Both count as school mathematics. Likewise, that a real eigenvalue has a real eigenvector is used silently, but it follows from the null-space definition of eigenvectors. Negligible.

## Call 2 · part A, the answer of call 1 and part B

# Review of building block 28, part B: Markov-Matrizen und stationäre Verteilungen

## 1. Comparison with the official solution

I checked every number in the official solution and found no mathematical error.

| Item | My solution | Official | Verdict |
|---|---|---|---|
| P, Q, M | P has a negative entry, Q has row sums 1 (column sums 11/12 and 13/12), M is Markov | same | agree |
| 1 is an eigenvalue of M | rows of M−I add to zero | same, plus the probe | agree |
| Eigenvector of M | (7,13,9) | (7,13,9) | agree; I re-verified M(7,13,9) = (7,13,9) |
| Bound on real eigenvalues | direct 1-norm estimate Σ\|(Mx)_i\| ≤ Σ\|x_j\| | largest component of an eigenvector of Mᵀ | both valid, and both are taught in goal 1 |
| Sharpness | M(7,13,9) = 1·(7,13,9) | same | agree |
| (3,3,1) | component sum 7 ≠ 0 | same | agree |
| R | 1 and 7/20, eigenvector (1,−1) | same | agree |
| A | [[9/10, 3/10],[1/10, 7/10]] | same | agree |
| Stationary stock | (900, 300) | same | agree |
| u_k | (900,300) − 600(3/5)ᵏ(1,−1) | same | agree; k=1 gives (540,660), k=3 gives (3852/5, 2148/5) |
| f | 2/5 | 2/5 | agree |

The task text and the steps fit each other. The scoring steps add up to 12.0. The three ceilings (9.75 each) are computed correctly: 12 − 2.75 + 0.5, 12 − 2.5 + 0.25 and 12 − 3.5 + 1.25.

The model solution never says why the night factor is 3/5. It only writes "auf dieser Richtung wirkt die Matrix mit dem Faktor 3/5". This is a presentation gap, not an error.

## 2. My grade

| Step | Points | Reason |
|---|---|---|
| `markov-test` | 0.5 | all three matrices decided and justified |
| `markov-one` | 0.75 | rows of M−I and the checked fixed vector |
| `markov-vector` | 0.5 | (7,13,9) |
| `markov-size` | 2.75 | bound proved, sharpness shown at my own eigenvector |
| `markov-sum` | 0.25 | |
| `markov-second` | 0.25 | 7/20 by trace, (1,−1) |
| `chain-matrix` | 0.25 | |
| `chain-balance` | 2.5 | h/10 = 3b/10 plus the conserved total |
| `chain-reason` | 0.25 | |
| `chain-total` | 0.25 | |
| `chain-uk` | 3.5 | both components for every k |
| `chain-fbalance` | 0.25 | |
| **Total** | **12 / 12** | |

A learner who followed the path and worked as I did passes. My second-goal route (trace for λ₂, deviation along (1,−1)) is exactly the kayak recipe.

## 3. Fair grading

**(a) Other correct methods.**
- The bound proved via Mᵏ, or via the 1-norm, is allowed ("anderer gültiger Beweis").
- Solving N(A−I) and scaling to 1200 counts if the row is read as a net flow, which the path itself does.
- A scalar recursion, a full modal sum, or Sᵏ-style diagonalisation all give the explicit components and are accepted by `chain-uk`.
- λ₂ of R from the product λ₁λ₂ = det R is a taught route. The step text says "etwa", so it should be accepted.
- A risk remains in `markov-size`: the bound and the sharpness are bundled, and a missing sharpness remark caps the whole step at 0.5. See finding 1.

**(b) Small errors.**
- A single slip costs at most 0.5, and follow-on errors cost nothing. The rule is stated in the task and repeated in `markov-test`.
- It is unclear whether "genau einmal" means once per script or once per independent slip.
- "Betroffene Leistung" is undefined.
- The cap in `chain-balance` ("ohne passende Bilanz höchstens 0,25") sits uneasily with the follow-on rule when a learner transposes A.

**(c) Skipping indispensable performances.**
- Dropping any one of the three indispensable performances caps the total at 9.75, so a script cannot pass without it.
- Every goal has one. Goal 1 has the bound, and goal 2 has the balance and u_k.
- Within goal 1, the Markov test, λ = 1, the (3,3,1) question and R together carry only 1.75 points. A script can omit all of them and still reach 10.25, so those skills are not protected.

## 4. Gaps again

- **Official solution and rubric.** They use nothing that the path does not teach. The transposition identity for det, the 1-norm argument, trace, the zero-sum rule and the flow balance are all taught.
- **First answer, item 2.** The wording "Anfangsbestand" in the request to show how the initial stock enters is still ambiguous. The model solution answers only with the deviation (−600,600).
- **First answer, item 1.** The full 3×3 elimination for M is heavier than the sparse worked example. It is not a gap, because elimination is listed prior knowledge.
- **First answer, item 3.** The remark on the real eigenvector and the triangle inequality is unchanged and negligible.
- **Revised list.** Part B adds no blocking gap and removes none of the minor ones.

## 5. Cards

- **Card 1.** The content is correct and consistent with the path. The conditions are the Eigenbasis case, simple λ=1, |λᵢ|<1 for i≥2, or all entries positive. The limit is Np. However, it packs three questions into one card.
- **Card 2.** Correct and consistent with the swap example in goal 2.
- **Coverage.** No card covers |λ| ≤ 1, which is the indispensable performance of goal 1, or the zero-sum rule.

## Findings
- **fix** · `markov-size` · The bound and the sharpness are one 2.75-point step, and missing "Schärfezeugen" caps it at 0.5. A perfect bound proof without the one-line sharpness remark therefore loses 2.25 points and fails the block. Split the step (for example 2.25 for the bound, 0.5 for the sharpness) and state which part the cap applies to.
- **note** · general · Markov recognition, the λ = 1 argument, the (3,3,1) question and R together carry 1.75 points and can all be omitted while still passing with 10.25. Goal 1's recognising and zero-sum skills are guarded only through the bound.
- **note** · `chain-uk` · The task asks "Zeige, wie der Anfangsbestand in deine Formel eingeht" and "Anfangsbestand" is ambiguous (total versus vector u₀). The request has no criterion of its own. The model solution shows only the deviation, and it does not say whether explaining the role of the total 1200 versus the split earns anything.
- **note** · general · The error rule is ambiguous. "Genau einmal" could mean once per script or once per independent slip. "Betroffene Leistung" is undefined. The general rules also sit inside the 0.5-point step `markov-test`. The cap in `chain-balance` conflicts with the follow-on rule when a learner transposes A.
- **note** · `chain-uk` · The model solution asserts the night factor 3/5 without deriving it (trace or A(1,−1) = (3/5)(1,−1)). A grader cannot see which derivation counts as the expected one.
- **note** · Card 1 · It overloads three questions (why λ = 1, convergence conditions, dependence on the total) on one card. Split it into separate cards.
- **note** · general · No card covers |λ| ≤ 1 or the zero-sum rule for eigenvectors with λ ≠ 1, although the bound is the indispensable performance of goal 1.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item and found no difference in content. This covers goal texts, worked examples, goal images, comics, lecture segments, the closing task, the model solution, scoring, indispensable performances and cards.

- **Numbers and formulas:** The eigenvector $(2,4,3)$, the trace values $\tfrac23$, $\tfrac15$, $\tfrac58$, $\tfrac3{10}$, and the comic matrices and limits all match. So do the kayak example ($(50,30)$, $\mathbf{u}_1=(44,36)$, the limit matrix, $f=\tfrac9{10}$), the crates example ($(60,30)$, $(52.5,37.5)$) and the jobs example ($(60,40)$, $(45,55)$). In the closing task, $P$, $Q$, $M$, $R$, $(7,13,9)$ and $(3852/5,\,2148/5)$ also match, as do $f=\tfrac25$ and $\mathbf{u}_k=(900,300)-600(\tfrac35)^k(1,-1)$.
- **Conditions:** Both editions give the same hypotheses for convergence: $n$ independent eigenvectors, a simple eigenvalue $1$, and all other eigenvalues of size below $1$. Both state the all-positive-entries theorem and the swap example the same way.
- **Scoring:** Both list the same twelve step weights, which sum to 12, with pass mark 10. The partial-credit caps for `markov-size` (0.5), `chain-balance` (0.25) and `chain-uk` (1.25) match. The minor-slip rule (at most 0.5, once, no follow-on deduction) and the three indispensable performances (partial points 0.5/0.25/1.25, ceiling 9.75) are identical.
- **Questions asked:** Every task item asks for the same things in the same order.
- **Cards:** Both cards carry the same conditions and statements.

One wording difference, not counted as a divergence: the English kayak text says the flows balance "nightly" where the German says "täglich" (daily). Kayaks move daily in both editions, and no number or condition depends on it.

English edition: equivalent
