# Reading of the path · Wie eine Mode besetzt ist

| | |
|---|---|
| Block | Wie eine Mode besetzt ist (`43a0aa0b-fbe1-5114-b2cc-70ab02c1831a`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:75971ee731c64f869be2bd5caca84394c0141f7072759451fedb39ea46c97bb4` |
| priorKnowledgeSha256 | `sha256:ff70ffd4da6976ff903cbde661d4cbe66c36d8641cf6f7535e3d684562c448e2` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Independent review: building block 9, "Wie eine Mode besetzt ist"

## 1. The path

**Start.** The big question asks how many photons a light wave contains on average. The prior knowledge ends at the right point. The learner knows that a mode holds 0, hf, 2hf, … and that the Boltzmann factor makes higher states rarer. The last prior goal explicitly announces that the mean number comes next.

### Goal 1: probability of exactly n photons

- **What it teaches:**
  - There is one state per photon number, so there is no degeneracy factor.
  - P(n+1)/P(n) = q = e^(−hf/kT), hence P(n) = P(0)·qⁿ.
  - P(at least 1) = q, P(0) = 1−q, P(n) = (1−q)qⁿ and P(at least n) = qⁿ.
- **What carries it:**
  - The central step is factoring q out of P(1)+P(2)+…, which gives normalisation without a series formula.
  - q = ½ illustrates "exactly" against "at least" and "at most".
  - The 20.8 THz case links f and T to q, including doubling either one.
- **What the learner can do afterwards:** derive the distribution, answer exactly, at least and at most questions, and compute q from f and T.
- **Example to general method:**
  - The derivation is general and comes before the numbers.
  - "At least n → qⁿ" is extended explicitly from n = 2. The general factoring of qⁿ is left to analogy.
  - "At most" appears only as one instance (at most one), with no general rule.
  - Inferring q from an observed empty fraction is not shown here. It follows directly from P(0) = 1−q.

### Goal 2: mean photon number

- **What it teaches:**
  - n̄ = q/(1−q) = 1/(e^(hf/kT) − 1).
  - The origin of the −1.
  - The limits n̄ ≈ q (large x) and n̄ ≈ kT/hf (small x).
  - Inversion to T, and the difference between n̄ and q.
- **What carries it:** the coin game. It has the same distribution as the mode, and after one head it restarts, so n̄ = q(1+n̄).
- **What the learner can do afterwards:** derive and solve the equation, evaluate it, estimate both limits and explain why n̄ differs from q.
- **Example to general method:**
  - The match between game and mode is made explicit, and so are the conditions for the restart (no maximum, equal cost per photon).
  - The method is not carried over to any other rule, such as another step size.
  - For a maximum number, the text only says the formula "would look different". It does not point back to the weights-and-sum method of the prior goal on probabilities, which is what then applies.

### Order

The order is right. Goal 2 needs the distribution from goal 1, and nothing in goal 1 depends on goal 2. I see no place where the order hurts.

### Route to independent application

The steps the task needs are all present, but the amount of transfer differs a lot between items:

- **Item 1** repeats the two derivations with a new frequency.
- **Item 3** is answered almost completely by goal 2's "Vorsicht" paragraph together with its "Großes x" bullet.
- **Item 4c** has its core sentence already stated in "Woher kommt die −1?". The new part is backing it up with a) and b).
- **Items 4a, 4b and 4d** are real transfer. The block contains no worked example with a changed occupation rule.

## 2. Solution of the closing task

Notation: x = hf/(kT) and q = e^(−x), or q = e^(−E/kT) in item 4.

### Item 1a

Photons are indistinguishable, so each n is exactly one state of the mode, and there is no maximum n. Each further photon costs the wall the same energy hf. The Boltzmann factor therefore gives P(n+1)/P(n) = q for every n, so P(n) = P(0)·qⁿ.

All probabilities add to 1, so

P(1)+P(2)+… = q·(P(0)+P(1)+…) = q.

Hence P(0) = 1−q and **P(n) = (1−q)·qⁿ**.

Numbers:

- hf = 6.626·10⁻³⁴ · 2.0·10¹³ J = 1.325·10⁻²⁰ J
- kT = 1.38·10⁻²⁰ J
- x = 0.960
- q = e^(−0.960) = 0.383

Results:

- **P(1)** = (1−q)q = 0.617 · 0.383 = **0.236 (23.6 %)**
- **P(at least 2)** = q²·(P(0)+P(1)+…) = q² = **0.147 (14.7 %)**

### Item 1b

The mode has the same distribution as a coin game: heads with probability q adds one photon and you toss again, tails stops. Exactly n photons has probability qⁿ(1−q).

If the first toss is tails, there are 0 photons. If it is heads (probability q), there is 1 photon and the game starts again, adding n̄ on average. So

n̄ = q(1+n̄) → n̄(1−q) = q → **n̄ = q/(1−q) = 1/(e^x − 1)**

For this mode, n̄ = 0.383/0.617 = **0.620**.

### Item 2

"Empty in 90 %" means P(0) = 1−q = 0.90, so q = 0.10.

- **n̄** = 0.10/0.90 = **0.111**
- From e^(−hf/kT) = 0.10: hf = kT·ln 10 = 1.38·10⁻²³ · 2000 · 2.303 J = 6.36·10⁻²⁰ J
- **f** = 6.36·10⁻²⁰ / 6.626·10⁻³⁴ Hz = **9.59·10¹³ Hz = 95.9 THz**

### Item 3

q is the probability of **at least** one photon, not of exactly one, which is q(1−q). In the mean, a snapshot with 2 photons counts twice and one with 3 counts three times. Setting n̄ = q counts each occupied snapshot only once. The correct value is n̄ = q/(1−q), which is larger than q.

The result is nearly right when q ≪ 1, that is hf ≫ kT. Then two or more photons (probability q²) hardly ever occur, and 1−q ≈ 1.

### Item 4a

The allowed numbers are 0, 2, 4, …. One more pair costs 2E, so each step has the factor q². As in item 1, P(at least one pair) = q² and P(0) = 1−q².

With probability q² there is a first pair (2 particles), and then the situation starts again:

n̄ = q²(2+n̄) → **n̄ = 2q²/(1−q²) = 2/(e^(2E/kT) − 1)**

Compared with photons, 1/(e^(E/kT) − 1): the numerator is 2 (two particles per step), the exponent has 2E (the cost of a step), and the −1 is still there.

### Item 4b

There are three states, 0, 1 and 2, with weights 1, q and q². Dividing by the sum gives the probabilities. The mean is

**n̄ = (q + 2q²)/(1 + q + q²)**

Equivalently, with y = E/kT: n̄ = (e^y + 2)/(e^(2y) + e^y + 1).

The restart argument does not apply, because after one particle only one more fits. The method used here is the weights-and-sum method from the prior goal on probabilities of all states.

### Item 4c

In the photon case and in a), there is no maximum and every step costs the same. After each step the same situation recurs, so n̄ appears on both sides: n̄ = q(1+n̄), or q²(2+n̄). Solving produces 1−q (or 1−q²) in the denominator, which after dividing by q (or q²) becomes e^(…) − 1.

In a), the step size changes the 2 and the exponent, but the −1 stays. In b), the ladder stops. There is no recurrence, the denominator is the finite sum of weights 1+q+q², and the form 1/(e^y − 1) does not arise.

So the −1 comes from the unlimited ladder of equally spaced states. It does not come from particles arriving one at a time.

### Item 4d

For high T, y = E/kT → 0 and q → 1.

- **Photons with hf = E:** e^y ≈ 1+y, so n̄ ≈ kT/E, growing without limit.
- **a):** e^(2y) ≈ 1+2y, so n̄ ≈ 2/(2y) = kT/E. It also grows without limit, in leading order just like photons. The doubled number per step and the doubled step cost offset each other.
- **b):** n̄ → (1+2)/(1+1+1) = **1**. All three states become equally likely. The mean saturates and stays far below the photon value.

The path teaches an equivalent method for every step, so I did not need any outside method.

## 3. Gaps

**No blocking gaps.** Every item of the closing task can be done with this block, the listed prior goals and school mathematics. The additional tools are all covered:

| Tool | Where it comes from |
|---|---|
| Solving for f with a logarithm | School mathematics and the first Boltzmann-factor goal |
| Weights divided by their sum, and the mean (4b) | Prior goal "Aus Verhältnissen …" |
| e^x ≈ 1+x (4d) | Goal 2 |
| One state per photon number | Asserted in goal 1 |

One minor point:

- **Where:** goal 2, "Was der erste Wurf verrät" (and so items 1b and 4a).
- **What is assumed:** that the mean may be split by the outcome of the first toss, with the remaining game having the same mean n̄, and that n̄ is finite. The first is explained only in words for this one case. The second is not mentioned.
- **Severity:** minor. A learner can follow and reproduce the argument, and n̄ is finite for every q < 1 that occurs here.

## Call 2 · part A, the answer of call 1 and part B

# Review, part B: "Wie eine Mode besetzt ist"

## 1. Comparison with the official solution

| Item | My first answer | Official solution | Result |
|---|---|---|---|
| 1a | Ratio q per photon, q factored out, P(n) = (1−q)qⁿ; 0.236 and 0.147 | Same route; 0.24 and 0.147 | Agree |
| 1b | Restart argument, told as the coin game; 0.620 | Restart argument, stated directly on the mode; 0.62 | Agree |
| 2 | q = 0.10, n̄ = 0.111, f = 95.9 THz | q = 0.1, 0.11, 96 THz | Agree (rounding only) |
| 3 | q means "at least one"; multiple photons count repeatedly; nearly right for q ≪ 1 | Same | Agree |
| 4a | n̄ = q²(2+n̄), giving 2/(e^(2E/kT) − 1) | Pairs distributed like photons with q², then doubled | Both right |
| 4b | (q+2q²)/(1+q+q²) | Same | Agree |
| 4c | Unlimited, equally spaced steps give the −1; it survives in a) and not in b) | Same | Agree |
| 4d | a) kT/E like photons; b) tends to 1 and stays far below photons | a) kT/E like photons; b) tends to 1 | Agree. The official text states no explicit photon comparison for b) |

I found no mathematical or physical error in the model solution or the step texts. The step points add up to 10. The mismatch with the task text is in `hot-limit`: the task asks for a comparison of both cases with photons, and the step does not require it.

## 2. Grade of my first solution

| Step | Points | Basis |
|---|---|---|
| `one-photon` | 2.25 / 2.25 | Derivation complete, value given |
| `two-or-more` | 0.5 / 0.5 | q² times the whole sum |
| `mean-value` | 2.25 / 2.25 | Restart justification given, 0.620 |
| `from-empty` | 0.75 / 0.75 | q = 0.10 and 95.9 THz |
| `mean-from-empty` | 0.5 / 0.5 | 0.111 |
| `not-q` | 0.75 / 0.75 | Multiple counting and small q |
| `in-pairs` | 1 / 1 | q², factor 2, comparable form |
| `at-most-two` | 0.75 / 0.75 | Three weights |
| `why-minus-one` | 0.75 / 0.75 | Unlimited number, compared with a) and b) |
| `hot-limit` | 0.5 / 0.5 | kT/E and 1 |
| **Total** | **10 / 10** | |

A learner who followed the path and worked this way would pass.

## 3. Fair grading

### Probe scripts

- **O1 (no distribution core).** 1a quotes P(n) = (1−q)qⁿ and P(1) = 0.236 without derivation. It gets P(at least 2) as 1−P(0)−P(1). Item 2 uses the quoted P(0) = 1−q. 4b uses the three weights. Everything else is complete, including the restart derivation in 1b.
- **A1 (valid alternative for the distribution).** Weights 1, q, q², … divided by their geometric-series sum. P(at least 2) is the sum from n = 2.
- **S1 (slip).** A power-of-ten error in hf in 1a gives q ≈ 0.91. All later work uses this value correctly.
- **O2 (no mean core).** 1a is complete. 1b only quotes n̄ = 1/(eˣ − 1) = 0.62. Item 2 uses the quoted formula. 4a says pairs are photons with q² and doubles the quoted formula. 4c argues that the sum of weights never ends, without writing n̄ = q(1+n̄) anywhere.
- **A2 (valid alternative for the mean).** Evaluates Σ n·P(n) by differentiating the geometric series.
- **S2 (slip).** In 1b, n̄(1+q) = q in place of n̄(1−q) = q. The wrong formula q/(1+q) is carried into item 2.

| Step (max) | O1 | A1 | S1 | O2 | A2 | S2 |
|---|---|---|---|---|---|---|
| `one-photon` (2.25) | 0 | 2.25 | 1.75 | 2.25 | 2.25 | 2.25 |
| `two-or-more` (0.5) | 0.5 | 0.5 | 0.5 | 0.5 | 0.5 | 0.5 |
| `mean-value` (2.25) | 2.25 | 2.25 | 2.25 | 0 | 2.25 | 1.75 |
| `from-empty` (0.75) | 0.75 | 0.75 | 0.75 | 0.75 | 0.75 | 0.75 |
| `mean-from-empty` (0.5) | 0.5 | 0.5 | 0.5 | 0.5 | 0.5 | 0.5* |
| `not-q` (0.75) | 0.75 | 0.75 | 0.75 | 0.75 | 0.75 | 0.75 |
| `in-pairs` (1) | 1 | 1 | 1 | 1 | 1 | 1 |
| `at-most-two` (0.75) | 0.75 | 0.75 | 0.75 | 0.75 | 0.75 | 0.75 |
| `why-minus-one` (0.75) | 0.75 | 0.75 | 0.75 | 0.75 | 0.75 | 0.75 |
| `hot-limit` (0.5) | 0.5 | 0.5 | 0.5 | 0.5 | 0.5 | 0.5 |
| **Total** | **7.75** | **10** | **9.5** | **7.75** | **10** | **9.5*** |

\*Under the general follow-on rule. A literal reading of `mean-from-empty` would give 9.0.

### (a) Other correct methods

A1 and A2 receive full credit. So does a restart argument for "at least two" (q·q), under the equivalence rule. Two places are open to a strict reading, both listed below: `hot-limit` for a qualitative "grows without bound, like photons", and `mean-from-empty` for a carried-over formula.

### (b) Small errors

They cost little. S1 costs 0.5 once. A base-10 logarithm in the frequency of item 2 costs at most 0.25, giving 9.75. S2 costs 0.5, or 1.0 under the literal reading, and still passes.

### (c) Omitting an indispensable performance

No script without either core can pass.

- **`distribution`:** `one-photon` gives nothing without the derivation. The other three steps can still give 0.5 + 0.75 + 0.75 = 2. The ceiling of 7.75 is correct, and O1 attains it.
  - The three weights in 4b show the same technique on a ladder that stops at two. They do not establish the photon distribution.
  - With no work on any of the four steps, the maximum is 5.75.
- **`mean`:** `mean-value` gives nothing without the derivation. The other five steps can still give 0.5 + 0.75 + 1 + 0.75 + 0.5 = 3.5. The ceiling of 7.75 is correct, and O2 attains it.
  - Substituting q² into the quoted formula in 4a is what the model solution itself does, so it earns `in-pairs` without showing the core.
  - If a script states the equation and the restart reason elsewhere, for example in 4c, it has supplied the core and is rightly credited.
  - With no work on any of the six steps, the maximum is 4.25.

Both goals have a performance whose omission fails, and each core belongs to its goal.

## 4. Gaps

The official solution and rubric require nothing that was neither taught nor listed as prior knowledge. The series summations that `mean-value` allows are optional routes.

My gap list is unchanged, with no blocking gap. The one minor point remains: goal 2 explains the split by the first toss only in words and does not mention that n̄ is finite.

## 5. Cards

Both cards are correct and agree with the path. The first matches goal 1 (exactly n, at least n, definition of q). The second matches goal 2 (formula, equation, restart reason). Neither needs goals beyond this block.

## Findings

- **blocking (D)** · step `hot-limit` · Item 4d asks to compare both cases with photons at hf = E, but the step gives full 0.5 for "about kT/E" in a) and "1" in b) with no comparison. The photon mention sits only in an optional "or" branch for a), and b) has none. · Reason for the label: an explicitly asked result carries no point, so a script that skips the comparison gets full marks.
- **listed (E)** · step `hot-limit` · It is unclear whether "grows without bound, like photons" counts for a), since the step names kT/E or proportionality to T and the task only asks how the number behaves. · Reason for the label: a careful learner comparing with photons at hf = E would state the growth law taught in goal 2, so a wrong grade is unlikely, and only 0.25 is at stake.
- **listed (E)** · step `mean-from-empty` · The step names n̄ = q/(1−q) and allows only an own value of q, leaving open whether a wrong formula carried over from 1b still counts. · Reason for the label: the general follow-on rule, also printed on the task, settles it in the learner's favour, so a careful grader reaches the right score.
- **note** · step `why-minus-one` · Item 4c asks for comparisons using both a) and b), but one of the two is enough for the 0.25. · Reason for the label: the comparison is asked and scored, and only part of it can be missed.
- **note** · Die Wahrscheinlichkeit für genau $n$ Photonen in einer Mode herleiten · "At most" questions, part of the goal text, are shown in only one instance and are not asked in the closing task. · Reason for the label: it is a further part of a goal that the task leaves out, while the goal's core is still indispensable.
- **note** · Die mittlere Photonenzahl $\bar n=1/(e^{hf/(k_BT)}-1)$ herleiten · The split of the mean by the first toss is justified only in words, and the finiteness of n̄ is not mentioned. · Reason for the label: it is a matter of rigour; the learner can follow and reproduce the argument, and n̄ is finite in every case used.

Verdict before the correction: not confirmed

## One question on the correction

The author worked the blocking finding into the scoring. A fresh session of the same reader got the answer above, the changed passages in both languages and the current block.

## Step `mean-from-empty`

German, now (0.5 points): Erhält mit $\bar n=q/(1-q)$ oder der eigenen Formel aus 1 b) aus dem eigenen Wert von $q$ die mittlere Photonenzahl, richtig rund $0{,}11$.

English, now (0.5 points): Uses $\bar n=q/(1-q)$ or the learner's own formula from 1 b) to obtain the mean number of photons from the learner's own value of $q$, correctly about $0.11$.

## Step `hot-limit`

German, now (0.5 points): Erhält für die Paare bei sehr hoher Temperatur rund $k_BT/E$ oder ein Wachstum proportional zu $T$ und in b) mit $q\to1$ den Wert $1$ ($0{,}25$). Vergleicht beide mit Photonen: Die Zahl der Teilchen in Paaren wächst wie die der Photonen ohne Grenze, in b) dagegen nicht ($0{,}25$).

English, now (0.5 points): For the pairs at very high temperature, obtains about $k_BT/E$ or growth in proportion to $T$ and, in b), the value $1$ with $q\to1$ ($0.25$). Compares both with photons: the number of particles in pairs grows without limit like the number of photons, but in b) it does not ($0.25$).

## Answer to the question

Blocking findings of the earlier answer

There was one: hot-limit (D), where the comparison with photons that item 4d asks for carried no point. It is resolved in German and in English. The step now gives 0.25 for the two results and a separate 0.25 for comparing both cases with photons. A script that writes only "about k_BT/E" and "1", without mentioning photons, now gets 0.25 of 0.5.

Changed passage: mean-from-empty

Correct and equivalent in both editions. It now says that the learner's own formula from 1 b) counts, together with their own value of q. This settles the earlier listed (E) finding.

A formula from elsewhere that is neither q/(1−q) (or an equivalent form) nor the learner's own from 1 b) does not count, which two graders can apply alike.

Note: a learner who keeps n̄ = q from 1 b) now gets these 0.5 points by the explicit wording. This is consistent follow-on credit, and it cannot lift a script without the mean derivation above the ceiling.

Changed passage: hot-limit

The physics is correct. With hf = E, photons give about k_BT/E. The pairs in a) also give about k_BT/E and grow without limit. In b) the mean tends to 1.

German and English are equivalent, including the split into 0.25 and 0.25. Each half needs both a) and b), and no smaller part credit is named.

Note: the model solution, which is unchanged, compares a) with photons explicitly ("wie bei Photonen … über jede Grenze") but b) only by contrast ("gegen 1"). A strict grader could ask for an explicit "unlike photons" in b). I do not rate this blocking, because the contrast is present in the model solution's wording, and equivalent answers receive the same points as that solution. Adding "anders als bei Photonen" to the b) sentence of the solution, in both editions, would remove the doubt.

Note: the earlier listed (E) point is only partly settled. "Grows without limit like photons" now clearly earns the comparison for a). For the first 0.25, the step still asks for k_BT/E or proportionality to T. Read literally, "without limit" alone states neither, although a grader might infer it from "like photons".

Points and indispensable performances

The step points are 2.25 + 0.5 + 2.25 + 0.75 + 0.5 + 0.75 + 1 + 0.75 + 0.75 + 0.5 = 10.

Without the distribution derivation, one-photon gives nothing. The other steps of that performance give at most 2, so the ceiling is 7.75.

Without the mean derivation, mean-value gives nothing. The other steps of that performance give at most 3.5, so the ceiling is also 7.75.

Both are below the pass mark of 8. The changes move no points between steps, so no script without an indispensable performance passes.

The other notes of the earlier answer (why-minus-one, "at most" questions, rigour in goal 2) concern unchanged text and remain notes. I find no open blocking finding.

Verdict: confirmed

## Call 3 · English edition

# Audit

I compared the two editions statement by statement and recomputed the key values by hand. I found no difference in content.

## Big question, images and course frame

| Item | Checks | Result |
|---|---|---|
| Big question | Mean number of photons in a light wave | Same |
| Block position | Block 9 of 13, Part II | Same |
| Image for goal 1 | Zero, one, two, three and further numbers; each bar half the previous one; q = 1/2 | Same |
| Image for goal 2 | Heads adds a photon and restarts; tails stops; leads to the mean equation and Planck's occupation | Same |
| Practice link | MIT 8.044 Final Exam, Problem 2; only (a) and (b); try before opening; analogy framing; licence | Same |

## Goals

**Goal 1 (distribution of n)**
- The goal statement covers "exactly, at least, at most" in both.
- Both give one state per n, no maximum, the ratio q, P(n) = P(0)qⁿ, the tail sum equal to q, and P(n) = (1−q)qⁿ.
- For q = 1/2, both give 50 %, 25 % and 12.5 % for zero, one and two photons. At least two is 25 %, and at most one is 75 %.
- Both give at least n = qⁿ.
- At 1000 K and 20.8 THz: x = 1, q = e⁻¹ ≈ 0.37, and 63 % of snapshots are empty.
- Doubling f gives q² ≈ 0.14. Doubling T gives √q ≈ 0.61.
- The prerequisite link is the same.

**Goal 2 (mean number)**
- The coin game, the restart argument, n̄ = q(1+n̄), the algebra and the final formula match.
- Both attribute the −1 to the absence of a maximum, and both say a maximum would change the formula.
- q = 1/2 gives n̄ = 1.
- At 55 THz and 1000 K: x ≈ 2.64, e^x ≈ 14.0, and n̄ ≈ 0.077.
- The large-x limit n̄ ≈ q and the small-x limit n̄ ≈ k_BT/(hf) match. At x = 0.05, n̄ ≈ 19.5, stated as about twenty in both.
- Both give e^x = 1 + 1/n̄ and the warning that n̄ exceeds q.

## Closing task items

| Item | Checks | Result |
|---|---|---|
| 1a | 20 THz, 1000 K; derive from the Boltzmann factor; exactly one and at least two | Same |
| 1b | Derive, solve and evaluate; quoting the formula is not enough | Same |
| 2 | 2000 K, 90 % empty; find mean number and frequency | Same |
| 3 | The claim n̄ = q; explain the error; condition for near agreement | Same |
| 4 setup | Energy E per particle; one state per allowed number | Same |
| 4a | Pairs only, no maximum; derive and rewrite for comparison | Same |
| 4b | Single particles, at most two | Same |
| 4c | Origin of the −1, explained by comparing a) and b) | Same |
| 4d | High temperature; compare with photons with hf = E | Same |
| Instructions | Show work and reasons; equivalents accepted; rounding free; slip at most 0.5; follow-through; calculator; no time limit; constants | Same |

## Model solution

- **1a:** x ≈ 0.960, q ≈ 0.383, P(1) ≈ 0.236, q² ≈ 0.147. Both give the remainder method as an alternative.
- **1b:** n̄ = 0.383/0.617 ≈ 0.62.
- **2:** q = 0.1, n̄ ≈ 0.11, x ≈ 2.30, f ≈ 9.6·10¹³ Hz.
- **3:** Same explanation and same condition.
- **4a–c:** Same pair factor q², same mean 2q²/(1−q²), same three-weight mean, and same reason for the −1.
- **4d:** Both give about k_BT/E for photons and pairs, and a limit of 1 for at most two particles.

## Scoring rules

**Global rules**
- Both have a 10-point total and a pass mark of 8.
- Evidence counts anywhere in the submission.
- Partial credit exists only where a criterion names it.
- Bare results and copied data earn nothing.
- "No points without" conditions override partial credit.
- A maintained misconception is not a slip, and dependent steps earn nothing.
- Explicit own-value allowances still apply.

| Step | Points | Criteria and partial credit, identical in both |
|---|---|---|
| `one-photon` | 2.25 | Three derivation elements and P(1); weights-over-sum route accepted; missing value costs 0.25; no derivation earns 0 |
| `two-or-more` | 0.5 | About 0.15, with the remainder or q² reason |
| `mean-value` | 2.25 | Restart reason required for that route; both sum routes accepted; missing value costs 0.25; incomplete derivation earns 0 |
| `from-empty` | 0.75 | 0.5 for q, 0.25 for frequency |
| `mean-from-empty` | 0.5 | Own q allowed |
| `not-q` | 0.75 | 0.5 for multiple counting, 0.25 for small q |
| `in-pairs` | 1 | 0.5 for factor q², 0.25 for two particles, 0.25 for comparable form |
| `at-most-two` | 0.75 | Derivation from three weights |
| `why-minus-one` | 0.75 | 0.5 for any number allowed (either argument), 0.25 for comparison |
| `hot-limit` | 0.5 | 0.25 for pairs, 0.25 for the value 1 |

The step points sum to 10 in both: 2.25 + 0.5 + 2.25 + 0.75 + 0.5 + 0.75 + 1 + 0.75 + 0.75 + 0.5.

**Grading cases**
- **Omitted numerical value:** it costs 0.25 in `one-photon` or `mean-value` in both.
- **Correct alternative:** both accept the same routes.
- **Minor slip:** both cap the loss at 0.5, only in the step where it occurs, with full follow-through.

## Indispensable performances

**`distribution`**
- Its steps total 2.25 + 0.5 + 0.75 + 0.75 = 4.25.
- Without the core, at most 0.5 + 0.75 + 0.75 = 2 remains.
- The ceiling is 10 − 4.25 + 2 = 7.75, below 8 in both.

**`mean`**
- Its steps total 2.25 + 0.5 + 0.75 + 1 + 0.75 + 0.5 = 5.75.
- The stated partial maximum is 3.5.
- The ceiling is 10 − 5.75 + 3.5 = 7.75, below 8 in both.

The step lists and linked goals match.

## Cards and catalog description

- **Card 1:** exactly n is (1−q)qⁿ, at least n is qⁿ, with the same definition of q.
- **Card 2:** same formula, same equation and same restart justification.
- **Catalog description:** same scope and pass mark.

## Prior knowledge (21 goals)

I compared goal statements, formulas, conditions and numbers. All match.

| Goals | Checks |
|---|---|
| Boltzmann factor, state probabilities, energy levels | Ratios, weights, the 10 % reverse case, degeneracy factor and the carbon monoxide values |
| Reservoir counting, large reservoir, exponential | Table of ways, giver/taker ratio, model limit, w(a+b) rule and sample values |
| Gas column, β = 1/(k_BT) | Density law, half-height and force balance |
| Velocity, equipartition, speed distribution | Widths, conditions on the theorem, v² factor and band ratios |
| Spectral curve, oven thought experiment, three factors | Band energies, second-law argument, product formula and mean versus occupied fraction |
| Standing waves, shell counting, density of modes | Geometry, polarization and zero-index rules, ΔN and g(f) |
| Classical law, ultraviolet catastrophe, energy steps | Comparison table, factor of eight, convergence caveat and x values |

## Divergences
None.

English edition: equivalent
