# Reading of the path · Warum exponentiell?

| | |
|---|---|
| Block | Warum exponentiell? (`40d08abe-e486-5b74-a4fa-b62bbe7a70fe`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:b6db20223a86188eb80d2186c86e906fe3676f1c7d99d3a9782e6ddda4cf7b0d` |
| priorKnowledgeSha256 | `sha256:e85ac7eb201906b1296af6167627ddc5ffebbb8e9a2e07f52904b9dab8e8dd54` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools, three fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. |

The reader’s answers follow unedited.

## Call 1 · part A

# Independent review: block 2, "Warum exponentiell?"

## 1. The path

**Starting point.** The big question asks why each equal energy portion leaves the same fraction of the reservoir's possibilities. From block 1 the learner already knows the Boltzmann factor, that doubling ΔE squares the ratio, and how to normalise ratios into probabilities. This block therefore has to justify a behaviour the learner has already seen.

### Goal 1: count the reservoir's possibilities

- **Teaches:** All joint distributions with fixed total energy are equally likely. So for two single states of the small system, P₂/P₁ = Ω₂/Ω₁.
- **Carried by:** A three-state atom with five storage atoms and two portions (10, 5, 1 ways, probabilities out of 16), plus the sentence that the atom itself prefers nothing.
- **Afterwards:** The learner can set up the count table, total it and read off probabilities. They can also explain why higher states are rarer.
- **Example to method:** Explicit for the ratio. Dividing each count by the total is only shown in the example, but it follows directly from the equal-likelihood assumption. The binomial coefficient is named for "m portions on N atoms", but the card does not say how to compute it.
- **Terminology:** The card says each atomic state "zählt gleich viel". Block 1 gave the states *different* "Gewichte" (1, ½, ¼). Both are correct in their own sense, but the card does not reconcile them. This matters for task 1b, which uses "Gewicht".

### Goal 2: why a large reservoir loses the same fraction each time

- **Teaches:** The fraction remaining after one step is (givers before) / (takers after).
- **Carried by:** Double counting of arrows (10·2 = 20 = 5·4), then the comparison of the small reservoir (2/4, then 1/5) with 6000 atoms (2000/4001, 1999/4002).
- **Afterwards:** The learner can compute step fractions and explain their near constancy: each step removes one giver and adds one taker. They also see that the fraction depends on how much energy the reservoir holds.
- **Example to method:** The general rule is stated ("Bei jedem Speicher dieser Art"), but the general double count (old count × givers = new count × takers) is never written out. The learner gets the rule more than its derivation.
- **Wording:** "Vier Atome ohne Portion können diese zurücknehmen" is hard to parse. The text speaks of "oben/unten", while the image description uses left and right.
- **Big question:** This goal is where it is actually answered, and only for this two-level model.

### Goal 3: from equal factors to the exponential function

- **Teaches:** w(a+b) = w(a)·w(b), hence w(E) = e^(−βE), and how to get β from one known fraction.
- **Carried by:** The history-independence argument for an ideal reservoir, the values for w(ε) = ½ (including half and three-half steps), and the zJ test against a straight line.
- **Afterwards:** The learner can test data for exponential behaviour, get values at other energies and determine β.
- **Example to method:** Partly explicit. Integer steps and halves are shown. The general case is only asserted: "Ebenso ist w für alle Bruchteile eines Schritts festgelegt". No q-equal-parts argument is written for general q, and continuity is mentioned but not justified.
- **Jump in generality:** The extension from the portion model to a gas that can give any amount is asserted, not derived from goal 2.

**Order.** The order 1 → 2 → 3 helps. Goal 1 supplies the counts that goal 2 explains, and goal 2 supplies the constant factor that goal 3 turns into a function. I see no place where a step needs something taught later. The link between β and temperature is openly deferred and is not needed here.

## 2. Solution of the closing task

### 1a

If the atom holds k portions, the eight storage atoms hold 3 − k.

| Atom's energy | Reservoir possibilities |
|---|---|
| 0 | C(8,3) = 56 |
| ε | C(8,2) = 28 |
| 2ε | C(8,1) = 8 |
| 3ε | C(8,0) = 1 |

The total is 93 equally likely distributions.

- P(no portion) = 56/93 ≈ 0.60
- P(one portion) = 28/93 ≈ 0.30

Check: (56 + 28 + 8 + 1)/93 = 1.

### 1b

It is true that the ground state is the most probable, but the reason given is wrong. The atom prefers nothing and has no tendency to give energy away. Every complete distribution (atom's state plus which storage atoms hold portions) is equally likely. The ground state appears in 56 of them and the state ε in only 28, because the reservoir has more ways to distribute three portions than two. The difference comes from the reservoir alone.

### 1c

The fraction is (givers before) / (takers after).

| Step | Givers before | Takers after | Fraction | Check against counts |
|---|---|---|---|---|
| 1 (3 → 2 portions) | 3 | 6 | 1/2 | 28/56 |
| 2 (2 → 1) | 2 | 7 | 2/7 | 8/28 |
| 3 (1 → 0) | 1 | 8 | 1/8 | 1/8 |

### 1d

Each step removes one giver and adds one taker. In the small reservoir the givers go 3, 2, 1 and the takers 6, 7, 8. These are large relative changes, especially for the givers, so the fraction changes strongly. With thousands of givers and takers, ±1 hardly matters, so the fraction stays almost the same. This holds as long as only few portions are given off compared with the number present.

### 2a

Let m atoms hold a portion. Then m / (10 000 − m + 1) = 1/4, so 4m = 10 001 − m and m ≈ 2000.

### 2b

The reservoir is large, so w(ε) ≈ 1/4 and w(2ε) ≈ 1/16. The weights are 1, 1/4 and 1/16, with sum 21/16.

P(2ε) = (1/16) / (21/16) = **1/21 ≈ 0.048**

### 3a

The rule w(a+b) = w(a)·w(b) gives w(3 zJ) = w(2 zJ)·w(1 zJ). So w(1 zJ) = 0.512 / 0.640 = 0.800.

- w(2 zJ) = 0.8² = 0.640, which matches.
- w(3 zJ) = 0.8³ = 0.512, which matches (this value was used to find w(1 zJ)).
- w(5 zJ) = 0.8⁵ = 0.32768 ≈ 0.328, which matches. It also equals 0.640 · 0.512.

From e^(−β·1 zJ) = 0.8:

β = −ln 0.8 / (1 zJ) ≈ 0.223 zJ⁻¹ = **2.23·10²⁰ J⁻¹**

### 3b

Let q₁ = w(1 zJ).

- **Whole numbers:** Applying the rule repeatedly to n steps of 1 zJ gives w(n zJ) = q₁ⁿ.
- **Thirds:** Three equal steps of ⅓ zJ make 1 zJ, so w(⅓ zJ)³ = q₁. Since w is positive, w(⅓ zJ) = q₁^(1/3) ≈ 0.928.
- **Any fraction:** In the same way w((1/m) zJ) = q₁^(1/m), and n such steps give w((n/m) zJ) = q₁^(n/m).
- **All other energies:** w is continuous, so w(E) = q₁^(E/zJ) holds for every E.
- **Result:** q₁^(E/zJ) = e^((E/zJ)·ln q₁) = e^(−βE), with β = −ln q₁ / zJ.

### 3c

- **By a measurement:** At 5 zJ the proposal gives w = 0, but 0.328 was measured. It also fails at 2 zJ (0.6 against 0.640).
- **By the rule:** The proposal gives w(1 zJ) = 0.8, so two such steps must give 0.64. The formula gives w(2 zJ) = 0.6. These contradict each other. Beyond 5 zJ it would even give negative fractions.

**Methods.** I needed no method from outside the path. The only extension beyond what is shown is in 3b, from halves to thirds and general fractions.

## 3. Gaps

I find **no blocking gap**. Every item can be solved from this block, the two listed prior goals and school mathematics.

Minor points:

| Where | What is assumed | Severity |
|---|---|---|
| Goal 1 → task 1a | The learner can compute C(8,3) and C(8,2). The card names the symbol but gives no formula, so this rests on school stochastics. It could also be bridged by listing, or by goal 2's ratio rule worked upward from C(8,0) = 1. | Minor, hardly a gap |
| Goal 3 → task 3b | The learner can carry the halving argument over to three or more equal parts and to general fractions. Only halves and three halves are demonstrated. | Minor |
| Goal 3 → task 3b, "für jede andere Energie" | Continuity (or monotonicity) extends the result beyond fractions. The card only says "die stetige Kurve" and "Eine andere gibt es nicht", without saying why. | Minor, since the task's named cases (whole numbers and fractions) do not need it |

Observation on the task, not a gap: several items stay very close to the card examples. 1b follows "Das Atom selbst bevorzugt nichts", 1d follows the giver/taker sentence of goal 2, and 3c follows the straight-line counterexample of goal 3. These items can be answered largely by recall, so they test transfer only weakly. 2a (inverting the ratio) and 3a (unequally spaced data) ask more of the learner.

## Call 2 · part A, the answer of call 1 and part B

# Review, part B: "Warum exponentiell?"

## 1. Comparison of my first solution with the official one

| Item | Result | Difference and who is right |
|---|---|---|
| 1a | agrees | None. |
| 1b | agrees | I added that the ground state really is the most probable and only the reason is wrong. Both are right. |
| 1c | agrees | None. |
| 1d | agrees | For the small reservoir the official text argues with the givers only; I named givers and takers. Both are acceptable, since the givers carry most of the change. |
| 2a | agrees | I used m/(10 000 − m + 1), the official solution uses m/(10 000 − m) and says "praktisch". Mine is exact, theirs is a valid approximation. |
| 2b | agrees | None. |
| 3a | agrees | Only the rounding of β differs. |
| 3b | agrees | Both extend from fractions to all energies by continuity, and neither justifies continuity. |
| 3c | agrees | None. |

I found no mathematical or physical error in the official solution or in the scoring steps, and no mismatch with the task text. The ratios 1 : ½ : 1/7 : 1/56 in `equal-likelihood` are correct. The step points add to 12.

## 2. Grade of my first solution

| Step | Evidence in my solution | Points |
|---|---|---|
| `equal-likelihood` | 56, 28, 8, 1; equally likely; divided by 93 | 2.25 |
| `no-preference` | rejected; the difference comes from the reservoir | 0.25 |
| `givers-takers` | 3/6, 2/7, 1/8 from givers and takers | 2.25 |
| `small-reservoir` | large relative changes | 0.25 |
| `size-of-reservoir` | ±1 among thousands of givers and takers | 2.25 |
| `excited-share` | about 2000 | 0.5 |
| `top-state` | 1/21 | 0.5 |
| `product-check` | 0.8 and all three values checked | 0.5 |
| `beta-value` | 2.23·10²⁰ J⁻¹ | 0.5 |
| `every-energy` | whole numbers, thirds, n/m, continuity | 2.25 |
| `reject-line` | measurement and two-step rule | 0.5 |
| **Total** | | **12 of 12** |

A learner who followed the path and worked like this would pass.

## 3. Fair grading

### Omission probes

In each row everything not mentioned is correct.

| Performance | What the script writes in place of the core | Losses | Total | Declared ceiling |
|---|---|---|---|---|
| `count-the-reservoir` | 1a: bare "0.60 and 0.30". 1b: "every state of the atom counts equally, the difference comes from the reservoir". 1c is done, but never turned into weights or probabilities. | `equal-likelihood` −2.25 (`no-preference` earns 0.25) | **9.75** | 9.75 |
| `givers-and-takers` | 1c: 28/56, 8/28, 1/8 by dividing counts. 2a: p/(1−p) = ¼ from the two-state rule of the prior knowledge, so p = 0.2. 2b correct. | `givers-takers` −2.25 (`excited-share` and `top-state` earn 1.0) | **9.75** | 9.75 |
| `same-fraction` | 1d: "in the small reservoir a step changes a large part of the few givers and takers; the large one is so big that hardly anything happens" | `size-of-reservoir` −2.25 (`small-reservoir` earns 0.25) | **9.75** | 9.75 |
| `product-rule` | 3b: "the rule gives the exponential function e^(−βE)", only named (or only 0.8ⁿ for whole steps) | `every-energy` −2.25 (`product-check`, `beta-value`, `reject-line` earn 1.5) | **9.75** | 9.75 |

With no work at all on a performance the totals are 9.5, 8.75, 9.5 and 8.25, in the same order.

- All four ceilings and all four `partialPoints` values are correct and attainable. All are below the pass mark of 10.
- The partial credit does not establish the omitted core. A β obtained from e^(−β·1 zJ) = 0.8 presupposes the exponential form and does not derive it. The 2000 atoms can be obtained without giver and taker counting, as in row 2.
- I found no bypass of a required method. Dividing counts in 1c is expressly excluded, and the task expressly asks for givers and takers.
- Every goal has at least one performance whose omission fails: goal 1 has the counting, goal 2 has two, goal 3 has the derivation.

### Alternative methods

| Performance | Alternative | Score |
|---|---|---|
| Counting | Weights 1, ½, 1/7, 1/56 from the step fractions, sum 93/56, with the equal-likelihood sentence | 12 (`equal-likelihood` 2.25) |
| Givers and takers | Arrow balance: 56·3 = 28·6, 28·2 = 8·7, 8·1 = 1·8 | 12 (`givers-takers` 2.25) |
| Same fraction | m/(N−m+1) followed by (m−1)/(N−m+2), with ±1 negligible for large m and N | 12 (`size-of-reservoir` 2.25) |
| Product rule | w(E+h) − w(E) = w(E)(w(h) − 1), so w' = w'(0)·w and w(0) = 1 | 12 (`every-energy` 2.25, named in the step) |

Other routes also receive credit: w(1 zJ) = √0.640; refuting the line with w(2)·w(3) ≠ w(5); a general w(p/q)^q = w(1)^p. I found no correct approach that the step texts penalize.

### Small slips

| Slip | Affected steps | Total |
|---|---|---|
| Sum 95 instead of 93 in 1a | `equal-likelihood` at most −0.5 | at least 11.5 |
| 1/9 instead of 1/8 in the third step of 1c (one miscount) | `givers-takers` at most −0.5 | at least 11.5 |
| Takers 6, 7, 9 written in 1d | `small-reservoir` at most −0.25 | at least 11.75 |
| 0.512/0.640 = 0.82 in 3a | `product-check` at most −0.5. β = 1.98·10²⁰ J⁻¹ and 3b follow correctly, and 0.82² ≠ 0.6 still refutes the line. | at least 11.5 |

Small errors cost little, and follow-on errors are protected.

Counting the takers before the step every time (3/5, 2/6, 1/7) is a maintained misconception, not a slip. The preamble therefore gives `givers-takers` 0, for a total of 9.75. The wording settles this.

## 4. Gaps again

Part B uses nothing that was neither taught nor listed as prior knowledge. The derivative route in `every-energy` is only an optional alternative.

- **Binomial coefficients:** the path names them without a formula. School stochastics and the ratio rule of goal 2 cover this.
- **General fractions:** the path demonstrates halves only. The step to thirds is a direct analogy.
- **Continuity:** it is still asserted rather than justified. The task's "jede andere Energie" does not state it.

## 5. Cards

Both cards are correct and consistent with the path.

- **Card 1** matches goal 1, including the restriction to an ordinary reservoir.
- **Card 2** matches goal 3. It says "großer Speicher" where the lesson reserves the exact rule for the ideal one.

Goal 2 has no card. Neither card depends on additional goals.

## Findings

- **listed (F)** · task 3b · "Jede andere Energie" cannot follow from the two-step rule alone; continuity or monotonicity is needed, and the task does not state it. · Reason for the label: the lesson speaks of the continuous curve and the task names only whole numbers and fractions, so a careful learner or grader still reaches the right result.
- **listed (F)** · task 3a · β is asked for without being defined, and its definition w = e^(−βE) is the form that 3b then says not to presuppose. · Reason for the label: goal 3 defines β exactly this way, so no learner is led to a wrong value.
- **listed (F)** · task 3 · The "Regel für zwei Schritte" is never written as a formula, and the lesson does not use that name for w(a+b) = w(a)·w(b). · Reason for the label: the lesson's "erst a und dann b" and the wording of the task identify the rule clearly enough.
- **listed (E)** · task 1b · The quoted explanation speaks of the ground state's "Gewicht", which in the prior knowledge does differ between states, while the lesson says every state counts equally. · Reason for the label: a careful reader rejects the reason given and not the higher probability, and the step credits exactly that.
- **listed (E)** · step `small-reservoir` · The step speaks of a large part of the givers and takers, while the model solution argues with the givers only. · Reason for the label: the rule that equivalent answers score like the model solution protects a script that argues with the givers.
- **listed (E)** · step `size-of-reservoir` · The step does not say how to treat a numerical example without the general sentence, or an argument about the givers alone, although 2.25 points are all or nothing. · Reason for the label: the task and the step both ask for what a step changes in givers and takers, which gives a careful grader a usable criterion.
- **note** · step `size-of-reservoir` · One largely recalled argument, nearly prompted by the wording of 1d, carries 2.25 points with no partial credit. · Reason for the label: this concerns demand and point distribution; the omission ceiling works.
- **note** · step `top-state` · `top-state`, and by another route `excited-share`, can be solved without counting givers and takers, although both are grouped under that performance. · Reason for the label: the core is carried by `givers-takers`, and the declared ceiling already allows for this.
- **note** · step `beta-value` · Determining β, a named part of goal 3, can be missed in a passing script. · Reason for the label: it is asked and scored, and the core of the goal is the derivation.
- **note** · step `no-preference` · Explaining why a higher state is rarer, a named part of goal 1, carries only 0.25 points and can be missed in a passing script. · Reason for the label: it is asked and scored, and the core of the goal is protected by the counting.
- **note** · goal „Aus gleichen Anteilen bei gleichen Schritten auf die Exponentialfunktion schließen“ · The task gives the two-step rule and never asks why a large reservoir obeys it. · Reason for the label: this is a further part of the goal; the required derivation from the rule is tested.
- **note** · general · Some lesson content is not asked at all: what the fraction says about temperature, the limit at half filling, and that β belongs to the reservoir alone. · Reason for the label: parts of lessons that are not asked count as notes.
- **note** · general · Items 1b, 1d and 3c stay very close to the lesson's own sentences and examples, so they test transfer weakly. · Reason for the label: this is a wish about demand, not a failure to prove the skill.
- **note** · general · In the 0.5-point steps without named parts, one small slip may cost the whole step. · Reason for the label: this stays within the stated maximum loss per slip.
- **note** · goal „Wahrscheinlichkeiten durch Abzählen der Möglichkeiten des Speichers bestimmen“ · The binomial coefficient is named without saying how to compute it. · Reason for the label: school stochastics covers it, so the path can be walked.
- **note** · goal „Begründen, warum ein großer Speicher bei jeder Portion denselben Anteil verliert“ · The general double count behind the giver and taker rule is never written out. · Reason for the label: the rule is stated and shown in an example, which is enough to apply it.
- **note** · goal „Begründen, warum ein großer Speicher bei jeder Portion denselben Anteil verliert“ · The sentence about four atoms being able to "zurücknehmen" is hard to parse, and the text's "oben/unten" differs from the image's left and right. · Reason for the label: this is wording only; the counts are correct.
- **note** · goal „Aus gleichen Anteilen bei gleichen Schritten auf die Exponentialfunktion schließen“ · General fractions and the step from the portion model to a gas are asserted more than shown. · Reason for the label: the half-step argument carries over directly to what the task asks.
- **note** · card 2 · The card says "großer Speicher" for a rule that the lesson states exactly only for the ideal, very large reservoir. · Reason for the label: the shorthand leads to no wrong result.
- **note** · general · Goal 2, with its giver and taker rule, has no flashcard. · Reason for the label: this is a wish about coverage; the existing cards are correct.

Verdict: confirmed

## Call 3 · English edition

# Audit: Building block 2, German and English editions

## Framing and goals

| Item | Checks made | Result |
|---|---|---|
| Big question | Same claim: the same fraction remains after each equal energy portion. | Match |
| Goal 1: counting the reservoir's ways | Compared the full statement, setup, table and assumption. 10+5+1 = 16, giving 10/16, 5/16 and 1/16. C(5,2)=10, C(5,1)=5, C(5,0)=1. P₂/P₁ = Ω₂/Ω₁ and the definitions of Ω₁ and Ω₂ agree. The "ordinary reservoir" condition and "single state" qualifier are in both. | Match |
| Goal 2: givers and takers | 20 arrows / 4 = 5 and the fraction is 2/4, then 1/5. 2000/4001 ≈ 0.4999, 1999/4002 ≈ 0.4995, 1000/5001 ≈ 1/5. The conditions agree: few portions given off, many atoms and many portions, ideal-reservoir limit, fewer than half of the atoms holding a portion, gas has no such limit, temperature almost unchanged. | Match |
| Goal 3: exponential function | w(a+b)=w(a)w(b) with the ideal-reservoir condition. 1/4 and 1/8. √½ ≈ 0.71 and ½√½ ≈ 0.35. β = ln 2/ε, unit 1/J. 0.7² = 0.49 and 0.7⁴ ≈ 0.24. The straight line gives 0.49 − 2·0.21 = 0.07 and later turns negative. Uniqueness through the continuous curve and β as a reservoir property agree. | Match |
| Three goal images | Ten, five and one distributions; two givers against four takers; halving per step and √½ at the half step. | Match |
| Prior-knowledge list and dependencies | Same two IDs and the same "builds directly on" chain. No separate task-only requirement appears in either edition. | Match |
| Prior goal: Boltzmann factor | k_BT = 4.14·10⁻²¹ J, ΔE = 2.87·10⁻²¹ J, exponent −0.693, ratios 0.50, 0.25 and 0.71, ΔE = 9.5·10⁻²¹ J, formula for T, both limits, and the ΔE>0 condition. | Match |
| Prior goal: probabilities from ratios | 1/3 and 2/3; weights 1, ½, ¼ with sum 7/4; 4/7, 2/7, 1/7; mean 4ε/7; 0.1/0.9 = 0.11, including the "not 0.1" negation. | Match |

## Closing task and model solution

| Item | Checks made | Result |
|---|---|---|
| Catalog description | Same three activities and pass mark 10/12. | Match |
| 1a | Same setup. 56+28+8+1 = 93, 56/93 ≈ 0.60, 28/93 ≈ 0.30. | Match |
| 1b | Same proposed explanation and request to assess it. Both solutions reject it because every atomic state counts once. | Match |
| 1c | 3/6, 2/7, 1/8, agreeing with 56→28→8→1. | Match |
| 1d | Both ask for the small and large cases to be explained through the changes in givers and takers. | Match |
| 2a | 10,000 atoms and a fraction of about ¼. "Ein ungefährer Wert genügt" and "About how many" both permit an approximate value. m/(10,000−m)=¼ gives m=2000. | Match |
| 2b | Weights 1, ¼, 1/16 with sum 21/16, so the top state has 1/21 ≈ 0.048. | Match |
| 3 setup and 3a | Table values and the zJ definition agree. 0.512/0.640 = 0.8; 0.8², 0.8³ and 0.8⁵ fit; β ≈ 2.2·10²⁰ J⁻¹. | Match |
| 3b | Both require every other energy, whole and fractional, with the exponential derived and not assumed. ∛0.8 ≈ 0.93. | Match |
| 3c | Proposal gives 0.6 at 2 zJ and 0 at 5 zJ. Both require refutation by a measured value and by the two-step rule. | Match |
| Learner instructions | Work and reasons required, equivalent methods accepted, rounding free, slip cap 0.5, follow-through credit, calculator allowed, no time limit. | Match |

## Scoring rules

The step points sum to 2.25+0.25+2.25+0.25+2.25+0.5+0.5+0.5+0.5+2.25+0.5 = 12 in both editions.

| Rule | Checks made | Result |
|---|---|---|
| General principle | Evidence anywhere counts; partial credit only where named; no credit for bare or copied results; "no points without" clauses take precedence; maintained misconceptions and dependent values; learner's own values where allowed. | Match |
| `equal-likelihood` | 2.25. No credit without counting; −0.25 if only the equal-likelihood statement is missing. The alternative ratios 1 : ½ : 1/7 : 1/56 are accepted. | Match |
| `no-preference` | 0.25, same rejection and reason. | Match |
| `givers-takers` | 2.25, 0.75 per fraction. Dividing only the counts earns nothing. | Match |
| `small-reservoir` | 0.25, same required statement. | Match |
| `size-of-reservoir` | 2.25. No points without the large-reservoir explanation. | Match |
| `excited-share` | 0.5, about 2000, same two example routes. | Match |
| `top-state` | 0.5, factor ¼ per step and normalization. | Match |
| `product-check` | 0.25 for 0.8 plus 0.25 for the three checks. | Match |
| `beta-value` | 0.5, same value and equation. | Match |
| `every-energy` | 2.25; −0.25 for one missing statement in an otherwise present derivation. The same three no-credit cases and the same differential-equation alternative. | Match |
| `reject-line` | 0.25 for the measured value plus 0.25 for the rule. | Match |

**Omitted performance, correct alternative and minor slip:** Both editions give the same outcomes. A missing core is capped as shown below. The alternative routes for counting, for the 2000 result and for the exponential derivation are accepted in both. A minor slip costs at most 0.5, only in its own step, with follow-through credit.

## Indispensable performances

| Performance | Ceiling check (identical in both) | Result |
|---|---|---|
| `count-the-reservoir` | 12 − (2.25+0.25) + 0.25 = 9.75 < 10 | Match |
| `givers-and-takers` | 12 − (2.25+0.5+0.5) + 1 = 9.75 < 10 | Match |
| `same-fraction` | 12 − (0.25+2.25) + 0.25 = 9.75 < 10 | Match |
| `product-rule` | 12 − (0.5+0.5+2.25+0.5) + 1.5 = 9.75 < 10 | Match |

The names, step assignments and goal assignments also match.

## Cards

| Card | Checks made | Result |
|---|---|---|
| 1: why a higher-energy state is rarer | Equal likelihood of exact distributions, equilibrium condition, ordinary-reservoir qualifier, Ω ratio and definition of Ω. | Match |
| 2: rule leading to the exponential | w(a+b)=w(a)w(b), equal steps leave equal fractions, continuous curve e^(−βE). | Match |

## Divergences
None.

English edition: equivalent
