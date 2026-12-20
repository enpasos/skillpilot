# Reading of the path · Gram-Schmidt-Verfahren und $A = QR$

| | |
|---|---|
| Block | Gram-Schmidt-Verfahren und $A = QR$ (`f79ba00e-9ff6-5e49-b51e-a11dd07b4841`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:d1ae95f43c45d1c5722d37bc31cadd0406a9e871fb63b613d7bcb46e6d8fa052` |
| priorKnowledgeSha256 | `sha256:179e9e952026d2c4d4506c5d4d01f20f038d865527a92d459dacdae52a8cb4ce` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards), together with the items of the previous reading (path and English comparison) and the block's lines of the fix log, round 2, and asked for the comparison, a grade of the reader's own solution, fair grading, whether each previous item is resolved or declined with a reason that holds (a declined item reopened only by answering that reason), findings decided one by one with a reason, and a verdict. Labels: blocking for categories A to D, for a path that cannot be walked, and for an ambiguity or unstated convention (E, F) that would lead a learner or grader to a wrong result; listed for other E and F items; note for the rest. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 21: Gram-Schmidt and A = QR

## 1. The path

**Big question:** how do you turn arbitrary directions into perpendicular ones, and what does that save when computing?

**Goal 1: orthonormalize with Gram-Schmidt**
- **What it teaches:** the recipe A = a, B = b − (AᵀbAᵀA)A, C = c − … − …, then divide by lengths. It also teaches that the span is unchanged and that a zero remainder signals dependence.
- **What carries it:** the general formulas come first. The numeric example a = (1,2,0,2), b = (3,2,1,1) then shows AᵀB = 0 as a check, and a third vector c = (1,0,0,0) follows.
- **Dependence and parameters:** the second example, with columns (1,0,1), (0,2,0), (h,2,3), shows a parametrised remainder (h−3)(1,0,−1)/2, which is zero exactly at h = 3. This is the model for the "for which s does it stop" question.
- **Span:** the argument is "remainder plus subtracted projections gives back the input column".
- **Afterwards the learner can** run the recipe on three vectors in R⁴, check orthogonality, normalize, and find the parameter value at which it breaks off.
- **Example to method:** the step is explicit for the formulas. "Verfahre bei weiteren Vektoren entsprechend" is the only statement for n > 3, which is enough here. The orthogonality of C to A and B is only checked numerically, not shown in general. The comic's "no double counting" panel partly covers it.

**Goal 2: A = QR**
- **What it teaches:** rᵢⱼ = qᵢᵀaⱼ, R = QᵀA, R is upper triangular with positive diagonal ‖Aⱼ‖, R is invertible, scaling a column of A scales the same column of R (RD), and Rx̂ = Qᵀb for least squares.
- **What carries it:** the 4×2 example continued from goal 1 with the column check 3q₁ + √6q₂ = a₂, then the 3×2 example with a back-substitution on data d. The final paragraph gives the orthogonal-error/projection route as an alternative derivation.
- **Afterwards the learner can** read off R, justify the zeros, derive the triangular system, and back-substitute.
- **Example to method:** this is explicit. The general argument (qᵢ ⟂ everything built from earlier columns) is stated, and the examples verify it.
- **Order:** it works well. The goal-2 example reuses the goal-1 vectors, so Q is already available. The prior knowledge on least squares, normal equations and Qᵀ Q = I is exactly what the derivation needs. Nothing hurts.

## 2. My solution

### Item 1

a = (1,1,0,1), b = (2,0,1,1), c = (2,1,2,3).

**A = a** = (1,1,0,1), AᵀA = 3.

**B:**
- Aᵀb = 2 + 0 + 0 + 1 = 3.
- B = b − (3/3)A = (2,0,1,1) − (1,1,0,1) = **(1,−1,1,0)**.
- Check: AᵀB = 1 − 1 + 0 + 0 = 0 ✓. BᵀB = 3.

**C:**
- Aᵀc = 2 + 1 + 0 + 3 = 6.
- Bᵀc = 2 − 1 + 2 + 0 = 3.
- C = c − (6/3)A − (3/3)B = (2,1,2,3) − (2,2,0,2) − (1,−1,1,0) = **(−1,0,1,1)**.
- Checks: AᵀC = −1 + 0 + 0 + 1 = 0 ✓. BᵀC = −1 + 0 + 1 + 0 = 0 ✓. CᵀC = 3.

**Normalize:** all three lengths are √3.
- q₁ = (1,1,0,1)/√3
- q₂ = (1,−1,1,0)/√3
- q₃ = (−1,0,1,1)/√3

**Same span:**
- A = a, B = b − a, C = c − 2a − (b − a) = c − a − b. Each new vector is a combination of a, b, c.
- Conversely, a = A, b = B + A, c = C + 2A + B. Each given vector is a combination of the new ones.
- So the spans agree.
- Alternatively, the q's are orthonormal, hence independent. C ≠ 0, so a, b, c are independent. Three independent vectors lie in a 3-dimensional span, so the span is the same.

**Replace c by c′ = (s,1,2,3):**
- Aᵀc′ = s + 1 + 0 + 3 = s + 4.
- Bᵀc′ = s − 1 + 2 + 0 = s + 1.
- C′ = c′ − (s+4)/3·(1,1,0,1) − (s+1)/3·(1,−1,1,0).
  - Component 1: s − (2s+5)/3 = (s−5)/3.
  - Component 2: 1 − (s+4)/3 + (s+1)/3 = 0.
  - Component 3: 2 − (s+1)/3 = (5−s)/3.
  - Component 4: 3 − (s+4)/3 = (5−s)/3.
- So C′ = ((5−s)/3)·(−1,0,1,1). This is **0 exactly for s = 5**.
- **Why it stops:** the remainder is zero when c′ is a linear combination of the predecessors.
- Cross-check: with s = 5, c′ = 3A + 2B = a + 2b = (1,1,0,1) + (4,0,2,2) = (5,1,2,3) ✓. No third unit vector can be formed from **0**.

### Item 2

**R = QᵀA** (rᵢⱼ = qᵢᵀaⱼ):
- r₁₁ = q₁ᵀa = 3/√3 = √3.
- r₁₂ = q₁ᵀb = 3/√3 = √3.
- r₁₃ = q₁ᵀc = 6/√3 = 2√3.
- r₂₂ = q₂ᵀb = 3/√3 = √3.
- r₂₃ = q₂ᵀc = 3/√3 = √3.
- r₃₃ = q₃ᵀc = (−2 + 0 + 2 + 3)/√3 = √3.

R = √3 · [[1,1,2],[0,1,1],[0,0,1]]

Check of columns:
- Column 3: 2√3q₁ + √3q₂ + √3q₃ = 2(1,1,0,1) + (1,−1,1,0) + (−1,0,1,1) = (2,1,2,3) ✓.
- Column 2: (1,1,0,1) + (1,−1,1,0) = (2,0,1,1) ✓.

**Zeros below the diagonal:**
- q₂ was built orthogonal to A = a, so r₂₁ = q₂ᵀa = 0.
- q₃ is orthogonal to q₁ and q₂, hence to their whole span. That span equals span(a, b), so it contains a and b.
- Therefore r₃₁ = q₃ᵀa = 0 and **r₃₂ = q₃ᵀb = 0**. For entry (3,2): q₃ is orthogonal to q₁, q₂, and b lies in span(q₁,q₂).
- Direct check: Cᵀb = −2 + 0 + 1 + 1 = 0 ✓. CᵀA = 0 ✓.

**Positive diagonal:**
- aⱼ = Aⱼ + (combination of earlier qᵢ), and qⱼ ⟂ those earlier qᵢ.
- So qⱼᵀaⱼ = qⱼᵀAⱼ = ‖Aⱼ‖ > 0, because Aⱼ ≠ 0 for independent columns. Here every entry is √3.

**Invertible:**
- R is upper triangular with three nonzero diagonal entries, so elimination already has three pivots and R is invertible.
- Equivalently, Rx = 0 gives x = 0 by back substitution.

**Columns 2a, b, c:**
- Q is unchanged. R′ = R·diag(2,1,1) = √3 · [[2,1,2],[0,1,1],[0,0,1]], so R′₁₁ = 2√3.
- Why Gram-Schmidt gives exactly this:
  - A′ = 2a lies on the same line as A, so q₁ = 2a/‖2a‖ = a/‖a‖ is the same.
  - B′ = b − ((2a)ᵀb/(2a)ᵀ(2a))·2a = b − (6/12)·2a = b − a = B. The projection onto a line does not depend on the scaling of its direction vector.
  - C′ = C, because the earlier directions are unchanged.
- Hence Q is the same, and R′ = Q ᵀ A′ has first column (2√3,0,0), since q₁ᵀ(2a) = 2√3. Check: 2√3q₁ = 2a ✓.

**Triangular system:**
- A = QR and QᵀQ = I give AᵀA = RᵀQᵀQR = RᵀR and Aᵀd = RᵀQᵀd.
- The normal equations AᵀAx̂ = Aᵀd become RᵀRx̂ = RᵀQᵀd.
- Rᵀ is invertible, as the transpose of an invertible matrix. Cancelling it gives **Rx̂ = Qᵀd**, with no entry of AᵀA computed.
- Error route:
  - e = d − QRx̂ is orthogonal to C(A) = C(Q), so Qᵀe = 0.
  - Hence Qᵀd = QᵀQRx̂ = Rx̂.

**Data d = (2,2,0,−1):**
- q₁ᵀd = (2 + 2 + 0 − 1)/√3 = √3.
- q₂ᵀd = (2 − 2 + 0 + 0)/√3 = 0.
- q₃ᵀd = (−2 + 0 + 0 − 1)/√3 = −√3.
- Dividing by √3 gives [[1,1,2],[0,1,1],[0,0,1]]·x̂ = (1,0,−1).
- Back substitution:
  - x̂₃ = −1.
  - x̂₂ = 0 − x̂₃ = 1.
  - x̂₁ = 1 − x̂₂ − 2x̂₃ = 1 − 1 + 2 = 2.
- **x̂ = (2,1,−1).**

**Error vector:**
- p = Ax̂ = 2a + b − c = (4−2... computed componentwise: (2+2−2, 2+0−1, 0+1−2, 2+1−3)) = (2,1,−1,0).
- Check with p = √3q₁ − √3q₃ = (1,1,0,1) − (−1,0,1,1) = (2,1,−1,0) ✓.
- **e = d − p = (0,1,1,−1).**
- eᵀa = 0 + 1 + 0 − 1 = 0 ✓.
- eᵀb = 0 + 0 + 1 − 1 = 0 ✓.
- eᵀc = 0 + 1 + 2 − 3 = 0 ✓.
- e is orthogonal to all three columns, hence to C(A).

**Method differences:** I used no method outside the path. For the s-part I used the remainder formula, as the h-example in goal 1 does.

## 3. Gaps

No blocking gap. Every step of the closing task can be done with this block, the listed prior knowledge, and school mathematics. These are minor points:

1. **Item 2, positivity of the diagonal** (goal 2). The text asserts that qⱼᵀaⱼ equals the length of the orthogonal vector, but does not derive it. The two-line derivation uses aⱼ = Aⱼ + (earlier q-terms) from goal 1 together with qⱼ ⟂ earlier q's. A learner can bridge this. **Minor.**
2. **Item 2, scaled column.** The text says "das Verfahren findet dieselben Richtungen" and gives Q(RD), but does not explain why Gram-Schmidt itself returns these factors. The learner must see that the line projection is unchanged by scaling a. The prior goal on projecting onto a line states this (replacing a by ca leaves the line and P the same). The formulas make it checkable. **Minor.**
3. **Item 1, orthogonality of C to A.** The general check is shown only for B (AᵀB = 0). Showing AᵀC = 0 in general needs AᵀB = 0, which the text does not write out. The task only requires a numeric check, which works. **Minor.**
4. **Item 2, the least-squares step.** Cancelling Rᵀ needs Rᵀ invertible. This follows from R invertible plus the transposition rule in the prior knowledge, but the goal only says "Multiplikation mit der Inversen von Rᵀ". The orthogonality-of-error route also needs "e ⟂ C(A) = C(Q)", which uses the span equality from goal 1. **Minor.**
5. **Notation.** Bold **A**, **B**, **C** (vectors) and A (matrix) share the letter. Item 2 of the task uses both in one answer. Goal 1 flags the bold convention, but the clash remains confusing. **Minor.**

## Call 2 · part A, the answer of call 1 and part B

# Second reading of building block 21: Gram-Schmidt and A = QR

## 1. Comparison with the official solution

My first solution agrees with the official one in every result:
- **Gram-Schmidt:** B = (1,−1,1,0) and C = (−1,0,1,1). All three lengths are √3. All three orthogonality checks give 0.
- **Span:** I give the same two-way combinations (A = a, B = b − a, C = c − a − b and back).
- **Break-off:** C′ = ((s−5)/3)(1,0,−1,−1). The method stops at s = 5, where c′ = a + 2b.
- **R:** R = √3·[[1,1,2],[0,1,1],[0,0,1]]. For the columns 2a, b, c, Q stays and column 1 of R doubles.
- **Least squares:** Qᵀd = √3(1,0,−1), x̂ = (2,1,−1), p = (2,1,−1,0), e = (0,1,1,−1), with eᵀa = eᵀb = eᵀc = 0.

I re-computed all of these. I also checked the official numbers, the rubric's point sums and the example computations in goal text and comics. I found no mathematical error in the official solution or in any scoring step.

Task text and rubric fit. Every asked item has a step:
- orthogonality check: `gs-third`
- span: `gs-span`
- s: `gs-backward`
- zeros of R and entry (3,2): `qr-r`
- positivity and invertibility: `qr-diagonal`
- scaled column: `qr-scale`
- derivation: `qr-derive`
- solution, error vector and its check: `qr-least`

One presentation flaw in my first answer: the line for p = Ax̂ is garbled ("(4−2... computed componentwise ...)"). The values after it are correct and I cross-checked them with √3q₁ − √3q₃.

## 2. My grade

| Step | Points | Why |
|---|---|---|
| `gs-second` | 0.5 / 0.5 | B stated with the formula. |
| `gs-third` | 2.25 / 2.25 | C and all three checks. |
| `gs-unit` | 0.5 / 0.5 | |
| `gs-span` | 0.25 / 0.25 | Both directions. |
| `gs-backward` | 0.25 / 0.25 | s = 5, C′ = 0, and c′ = a + 2b. |
| `qr-r` | 3 / 3 | Six entries from concrete coefficients, zeros justified, entry (3,2) via q₃ ⟂ q₁, q₂ and b ∈ span(q₁, q₂). |
| `qr-diagonal` | 0.25 / 0.25 | |
| `qr-scale` | 0.25 / 0.25 | See finding 1 on how close this is to a re-run. |
| `qr-derive` | 1.5 / 1.5 | Both routes, specialized to d. |
| `qr-least` | 2.25 / 2.25 | Back substitution, e, three checks. |
| **Total** | **11 / 11** | Pass mark 9. A learner who followed the path and worked like this passes. |

## 3. Fair grading

**(a) Other correct methods.**
- Normalizing each direction at once is explicitly equal.
- Solving the two orthogonality equations for the remainder is explicitly equal.
- A dimension argument for the span is explicitly accepted.
- For entry (3,2), both "q₃ ⟂ A, B and b = A + B" and "b lies in the plane of q₁, q₂ (or a, b)" are accepted.
- Both the normal-equation route and the orthogonal-error route are accepted.
- Checking e against the columns of A or against the q's is accepted.
- One boundary stays unclear: how a justification of B′ = B for the column 2a differs from a forbidden re-run (finding 1).
- One wording is loose: the model solution says q_i is orthogonal to "die früheren Vektoren" (finding 2).

**(b) Small errors.** The principle caps a small slip at 0.5 in the step where it arises. Follow-on steps are graded with the learner's own values. Several steps say so explicitly: `gs-third`, `gs-unit`, `qr-r`, `qr-scale`, `qr-least`. Three independent slips cost at most 1.5, which still leaves 9.5. A maintained conceptual error costs only the steps that rest on it.

**(c) Indispensable performances.**
- Omitting the Gram-Schmidt construction caps the total at 7.75. I re-added this.
- Omitting R and the scaled column caps it at 8 (3.25 lost, 0.25 kept).
- Omitting the triangular derivation and solution caps it at 7.25 + 0.5 = 7.75.

All three caps are below 9, and the sums match the step points. Each of the two goals has such a performance. Smaller skills can still be dropped without failing: span, break-off at s, positivity and invertibility of R, and the error check together are worth 1.25 to 1.5. This is a distribution wish (finding 3).

## 4. Gaps again

Part B does not change my gap list. The rubric and the model solution use nothing outside the path and the listed prior knowledge:
- "Dimension 3" and "orthonormal implies independent" are listed prior knowledge.
- Cancelling Rᵀ uses the transpose rule and invertibility, both listed.
- The remaining items from my first list stay minor: the derivation of qⱼᵀaⱼ = ‖Aⱼ‖, the scaling argument, AᵀC = 0 shown only numerically, and the notation clash between bold A and the matrix A.
- The task needs no unstated convention. The sign of e does not matter for the orthogonality check.

## 5. Cards

Both cards are mathematically correct and match the goal texts.
- **Card 1:** the projection formula, normalizing at the end or at once, and (q₁ᵀb)q₁ are all correct.
- **Card 2:** the reason for the triangular shape is correct ("frühere Spalten", qᵢᵀaⱼ).

Two cards leave the break-off criterion, the positive diagonal, the scaling rule and the system Rx̂ = Qᵀb uncovered (finding 4).

## 6. Earlier items

E1: the general scoring paragraph is no longer inside `gs-second`. That step now consists of the single sentence stating B. The grading principle opens the model solution and is followed by the shared second paragraph. Its content agrees with the rule block of the task text, including the sentence on an explicitly maintained conceptual error and "Teilpunkte zulässig". No step carries a competing general paragraph. This is resolved.

## Earlier items
- **resolved** · step `gs-second` · the general scoring paragraph is gone from the step. The principle and the shared second paragraph now stand once at the top of the model solution and match the task's rule block.

## Findings
- **listed (E)** · step `qr-scale` · The step excludes "erneut ausgeführtes Gram-Schmidt mit neu berechneten Skalarprodukten", but it accepts "A′ = 2A, B′ = B, C′ = C". Showing B′ = B takes one small computation, for example (2a)ᵀb/(2a)ᵀ(2a)·2a = a. A strict grader could read that computation as a re-run. · Reason for the label: a careful grader sees that an invariance argument for the changed column is not a new factorization, and the step accepts exactly that conclusion. The most it could cost is the step's 0.25, which does not change a pass or fail result, so it is not blocking.
- **listed (E)** · step `qr-r` (zeros) and model solution item 2 · The model solution says qᵢ is orthogonal to "den früheren Vektoren", while the step and the card say "früheren Spalten". Orthogonality to the earlier q's alone gives qᵢᵀaⱼ = 0 only via span(q₁, …, q_{i−1}) = span(a₁, …, a_{i−1}). · Reason for the label: the required entry-(3,2) argument (b = A + B, or b in the plane) forces the link to the columns, so a careful grader reaches the right result.
- **note** · general (distribution) · The break-off at s, the span argument, positivity and invertibility of R, and the scaled column are worth 0.25 each. Together with the 0.5 error check they total 1.25 to 1.5, so a script can pass without explaining the break-off condition named in the task's title. · Reason for the label: no indispensable performance is missing, and the caps hold. This is a wish about weighting, not an error.
- **note** · step `qr-derive` · The general derivation, which is the block's main idea, gets 0.5, while specializing it (computing Qᵀd and writing the system) gets 1. That is mostly mechanical and overlaps with the start of `qr-least`. · Reason for the label: it concerns only the distribution of points.
- **note** · cards · Only two cards. Nothing covers the break-off (zero remainder), the positive diagonal, the scaling rule, or Rx̂ = Qᵀb. · Reason for the label: what the cards say is correct, so this is a wish about coverage.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item and found no difference in content.

- **Part A:** The big question, both goal texts, every worked example, the goal images, both idea comics and the lecture links agree. I also checked the numbers and formulas: (1,2,0,2)/(3,2,1,1), C = (1/9)(2,−2,−3,1), the h = 3 breakdown, k = 8, the 2×2 and 3×2 R examples and the x̂ values.
- **Closing task:** Both editions ask the same two items with the same data (a, b, c, s, d) and the same pass mark of 9 of 11. Their grading rules also agree, including the 0.5-point slip cap and the treatment of a maintained conceptual error.
- **Part B:** The model solutions agree, including the numbers B, C, s = 5, R, Q^T d, x̂ = (2,1,−1) and e = (0,1,1,−1). The ten scoring steps carry the same points (0.5, 2.25, 0.5, 0.25, 0.25, 3, 0.25, 0.25, 1.5, 2.25, summing to 11), with the same splits and caps. The three indispensable performances have the same partial points and ceilings (0 / 7.75, 0.25 / 8, 0.5 / 7.75), and the two cards say the same.

One wording difference is not a divergence. In comic panel 3, the German says subtracting along b would hit A twice, while the English says it would spoil orthogonality to A. The core-idea text of both editions states the double-counting rationale, so a learner would not learn or be graded differently.

English edition: equivalent
