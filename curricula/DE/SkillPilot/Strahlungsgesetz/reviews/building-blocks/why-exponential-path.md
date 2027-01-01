# Reading of the path · Warum exponentiell?

| | |
|---|---|
| Block | Warum exponentiell? (`40d08abe-e486-5b74-a4fa-b62bbe7a70fe`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:c4efa915e8035f81a389a39ff08feb5c8f06d7272928f64ed2fa991b43e9c3c0` |
| priorKnowledgeSha256 | `sha256:0f91626b369ceadcab6c1e7493873f03c913855b8c198556e40a0a192a36034c` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, four fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. After corrections of the block, a fourth fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. Call 3 read the corrected text. |

The reader’s answers follow unedited.

## Call 1 · part A

**Verdict:** all numbers I checked in part A are right. I find one blocking gap, the proof in task 1b, and a few minor ones.

## The path

### Goal 1: probabilities by counting the reservoir's possibilities

- **Teaches:** all distributions with the fixed total energy are equally likely, so for single states $P_2/P_1=\Omega_2/\Omega_1$.
- **Carried by:** the model with a three-state atom, five reservoir atoms and two portions; the full table of distributions; the statement that the atom itself prefers nothing; the image.
- **Afterwards:** the learner can count for a small reservoir of identical atoms, get the probabilities, and explain why higher states are rarer for an ordinary reservoir.
- **Example to method:** explicit, through the ratio formula and $\binom Nm$. A reservoir made of unlike parts is not treated.
- **Numbers:** $\binom52,\binom51,\binom50=10,5,1$; sum 16; probabilities $10/16$, $5/16$, $1/16$. All correct.
- **Order of explanation:** "gewöhnlich" is defined where it is used. Why the model can stop being ordinary is announced for goal 2 and delivered there.

### Goal 2: why a large reservoir loses the same fraction each time

- **Teaches:** fraction remaining = givers before / takers after.
- **Carried by:** counting the same arrows from both ends ($10\cdot2=5\cdot4$), then small against large reservoir.
- **Afterwards:** the learner can get the one-portion fraction for any such reservoir, say when it is nearly constant, and relate it to how full the reservoir is.
- **Example to method:** explicit, including its condition: all distributions before have equally many givers, and all afterwards equally many takers. The formula is given in words; $m/(N-m+1)$ is left to the learner, which is reasonable.
- **Numbers:** $20/4=5$; $2/4$ and $1/5$; $2000/4001=0.4999$; $1999/4002=0.4995$; $1000/5001=0.19996$. All correct. The "more than half" statement is also correct.
- **Order of explanation:** "colder" and "hotter" are asserted here, and the link to temperature is only made in the next block. They agree with the prior Boltzmann factor, and the closing task does not depend on them. The claim about a gas is asserted, not counted (gap 5).

### Goal 3: from equal factors to the exponential function

- **Teaches:** $w(a+b)=w(a)\,w(b)$ plus monotonicity gives $w(E)=e^{-\beta E}$.
- **Carried by:** independence of the route (same energy missing at the end); whole steps, then fractions, then squeezing; a check on measured values; the image.
- **Afterwards:** the learner can derive the exponential form, find $\beta$, and test data for equal factors.
- **Example to method:** explicit. The case $q=\tfrac12$ is carried through and then generalised to any $q$.
- **Numbers:** $\sqrt{0.5}=0.707$; $0.5^{3/4}=0.595$; $0.49\to0.70$ and $0.2401$; the straight line gives $0.07$ at 4 zJ and turns negative shortly after. All correct.
- **Order of explanation:** the step from atoms (whole portions only) to "a reservoir like a gas" (any amount) is stated in one sentence. It is enough to carry the argument.

**Order as a whole:** it helps. Goal 1 gives something to count, goal 2 explains the pattern in the counts, and goal 3 turns the pattern into a function. Each goal uses the one before.

### Closest model for each closing-task item

| Item | Closest model in the path | What is new |
|---|---|---|
| 1a | Goal 1, table of $10,5,1$ | A molecule with three levels in the reservoir, so cases must be added. A second filling, where the order of the probabilities reverses. |
| 1b, judging the two sentences | Goal 1, "Das Atom selbst bevorzugt nichts"; goal 2, more than half filled | Using case B as a counterexample to "always". Small step. |
| 1b, proof by transitions | Goal 2, arrows counted from both ends | Givers and takers differ between distributions, so an **inequality** is needed. A molecule holding two portions counts once. |
| 1b, gas | Goal 2, sentences on the gas | Nothing beyond applying them to "gives off". |
| 2a | Goal 2, givers over takers | One transition moves two atoms, so pairs are counted. General $N,m$. |
| 2b | Goal 2, second step $\tfrac15$; goal 3, two steps against one | Numbers in a small reservoir: same product, unequal factors. |
| 2c | Goal 2, $2000/4001$ against $1999/4002$ | Relative change in symbols, solved for $N$. |
| 2d, filling | Goal 2, $1000/5001\approx\tfrac15$ | Read backwards, with the large-$N$ limit. |
| 2d, probability | Prior knowledge, three states with factor $\tfrac12$ | Factor $0.6$ taken from the counting. Hardly new. |
| 3a | Goal 3, the rule and its reason | Using the rule by division: $w(3)=w(7)/w(4)$. |
| 3b | Goal 3, "Was daraus folgt" | Same argument with other numbers. |
| 3c | Goal 3, $\beta=-\ln q/\varepsilon$ | Nothing essential. |
| 3d | Goal 3, $w(\tfrac12\varepsilon)$ and the straight-line check | A piecewise line that matches all whole values, to be refuted with the rule alone. |

## My own solution

### 1a

The molecule holds $k=0,1,2$ portions and the four atoms hold the rest. So with $n$ portions in the reservoir,
$$\Omega(n)=\binom4n+\binom4{n-1}+\binom4{n-2}$$
where impossible terms count as zero. All distributions of the fixed total are equally likely, so $P\propto\Omega$.

| System energy | Case A: reservoir portions, $\Omega$, $P$ | Case B: reservoir portions, $\Omega$, $P$ |
|---|---|---|
| $0$ | 3: $4+6+4=14$, $14/30=0.47$ | 5: $0+1+4=5$, $5/30=0.17$ |
| $\varepsilon$ | 2: $6+4+1=11$, $11/30=0.37$ | 4: $1+4+6=11$, $11/30=0.37$ |
| $2\varepsilon$ | 1: $4+1=5$, $5/30=0.17$ | 3: $4+6+4=14$, $14/30=0.47$ |

### 1b

**First sentence:** false as a general statement. In case B the higher state is the more frequent one. It holds when the reservoir has more possibilities the more energy it has, as in case A.

**Second sentence:** false. The system has no preference of its own. The differences come only from how many possibilities are left to the reservoir.

**Proof.** A transition takes one portion from one giver. A giver is an atom with a portion, or the molecule with at least one. The molecule counts once, because going from 2 to 1 is one transition.

- **Before (5 portions):** either the molecule has 1 and all four atoms are full, giving 5 givers. Or the molecule has 2 and three atoms are full, giving 4 givers. So every distribution has **at least 4** outgoing arrows.
- **After (4 portions):** a taker is an empty atom, or the molecule if it is not full.
  - Molecule 0, four atoms full: 1 taker.
  - Molecule 1, one atom empty: 2 takers.
  - Molecule 2, two atoms empty: 2 takers.
  
  So every distribution has **at most 2** incoming arrows.

The arrows are the same from both ends, so $4\,\Omega_\text{before}\le\text{arrows}\le 2\,\Omega_\text{after}$, hence $\Omega_\text{after}\ge2\,\Omega_\text{before}$.

*Here I need something the path does not teach:* the step from equal counts to bounds.

**Gas:** its motional energy has no upper limit, and more energy always means more ways to share it. After giving energy away it has less, so it has fewer possibilities, never more. *I can only quote the path here; it gives no count for a gas.*

### 2a

Before, $m$ atoms are full. Each distribution has one arrow for every pair of full atoms, $\binom m2$ arrows. After, $m-2$ atoms are full and $N-m+2$ are empty. Each distribution receives one arrow for every pair of empty atoms, $\binom{N-m+2}2$ arrows. Therefore
$$\Omega_\text{before}\binom m2=\Omega_\text{after}\binom{N-m+2}2$$
$$\frac{\Omega_\text{after}}{\Omega_\text{before}}=\frac{m(m-1)}{(N-m+2)(N-m+1)}$$

Check: $\binom N{m-2}\big/\binom Nm$ gives the same.

### 2b

With $N=9$ and $m=4$ the fraction is $\dfrac{4\cdot3}{7\cdot6}=\dfrac27\approx0.286$.

Single steps give $\tfrac46=\tfrac23$ and then $\tfrac37$, with product $\tfrac27$. The result is the same, because only the final content of the reservoir matters. The two factors differ a lot, so for this small reservoir the two-portion fraction is not $(\tfrac23)^2=\tfrac49$.

### 2c

$$w_1=\frac{m}{N-m+1},\qquad w_2=\frac{m-1}{N-m+2},\qquad 1-\frac{w_2}{w_1}=\frac{N+1}{m(N-m+2)}$$

With $m=N/3$ this is $\dfrac{9(N+1)}{2N(N+3)}\le\dfrac1{100}$, so $N^2-447N-450\ge0$ and $N\ge448.004$. With $N$ divisible by 3, the minimum is **about 450** atoms.

Quick estimate: the change is about $\frac1m+\frac1{N-m}=\frac{9}{2N}$, which also gives 450.

Reason: each step removes one giver and adds one taker. With many of both, this changes numerator and denominator by a tiny relative amount. With few, it changes them strongly.

### 2d

For very large $N$, $\dfrac{m}{N-m+1}\approx\dfrac{f}{1-f}=0.6$ with $f=m/N$, so $f=\tfrac38=0.375$.

The weights are $1$, $0.6$ and $0.36$, with sum $1.96$. So $P(2\varepsilon)=0.36/1.96\approx0.184$.

### 3a

For an ideal reservoir the fraction depends only on the energy given off. Giving off $a$ and then $b$ leaves $w(a)\,w(b)$. Giving off $a+b$ at once leaves $w(a+b)$. The same energy is missing at the end, so the two are equal.

- $w(7)=w(4)\,w(3)$, so $w(3\,\text{zJ})=0.133/0.316=0.421$.
- $w(4)=w(3)\,w(1)$, so $w(1\,\text{zJ})=0.316/0.421=0.751$.

### 3b

Let $q=w(1\,\text{zJ})=0.751$.

- **Whole numbers:** applying the rule repeatedly gives $w(n\,\text{zJ})=q^n$.
- **Fractions:** $k$ parts of $\frac1k$ zJ give $w(\frac1k)^k=q$, so $w(\frac1k)=q^{1/k}$ (a fraction of possibilities is positive). Then $j$ such parts give $w(\frac jk)=q^{j/k}$.
- **Any other $E$:** take fractions $r_1<E/\text{zJ}<r_2$. Since more energy given off never leaves a larger fraction, $q^{r_2}\le w(E)\le q^{r_1}$. Both bounds approach $q^{E/\text{zJ}}$ as $r_1,r_2$ close in.

So $w(E)=q^{E/\text{zJ}}$.

### 3c

$q^{E/\text{zJ}}=e^{-\beta E}$ with $\beta=-\ln q/\text{zJ}\approx0.29\ \text{zJ}^{-1}\approx2.9\cdot10^{20}\ \text J^{-1}$.

(Rounding note: $0.751^4=0.318$ against the measured $0.316$. This is compatible with three-digit data.)

### 3d

The rule with $b=0$ gives $w(0)=1$. The proposal then has $w(0.5\,\text{zJ})=(1+0.751)/2=0.8755$. The rule requires $w(0.5)^2=w(1)$, but $0.8755^2=0.767\ne0.751$. So the proposal is wrong.

This is not rounding: $\left(\frac{1+q}2\right)^2-q=\left(\frac{1-q}2\right)^2>0$ for every $q\ne1$.

## Gaps

### Blocking

**1. No model for the proof in 1b.**
- Goal 2 justifies its formula *because* all distributions have equally many givers and takers. In 1b they do not (5 or 4 before, 1 or 2 after). A learner who took that condition seriously would conclude that the method does not apply.
- The decisive idea, "at least so many leave each, at most so many arrive at each", appears nowhere. The task forbids the fallback of using the counts from 1a.
- The path also never has a participant holding two portions, so counting the molecule twice is a likely slip.
- This is a core step, and the pass mark leaves room for only 2 lost points. I do not know how the 13 points are split.
- **Possible fix:** add to goal 2 a short mixed case with the bound stated in general. For example, two atoms and one molecule with 3 portions give off one. There are 3 distributions before, with at least 2 givers each, and 4 after, with at most 2 takers each. So $\Omega$ cannot fall.

### Minor

**2. Transitions that move two atoms (2a).** No example counts pairs as arrows. The task says to count transitions from both ends, and the learner knows binomial coefficients, so I consider the transfer fair. One sentence in goal 2, that an arrow is any single process and need not involve just one atom, would make it safer.

**3. Conflict with the prior knowledge (1a, 1b).** The earlier block says without visible qualification that in equilibrium a higher single state is never more frequent. Case B shows the opposite. Goals 1 and 2 restrict the claim to ordinary reservoirs, but never say that the higher state becomes *more* frequent otherwise, or that the earlier sentence assumed an ordinary reservoir. The learner can derive the first from $P_2/P_1=\Omega_2/\Omega_1$, but should be told the second.

**4. Testing a proposal with the rule alone (3d).** The path's straight-line check compares against exponential values. Testing a midpoint with $w(\tfrac12)^2=w(1)$ has to be found by the learner, although goal 3's half step points to it. $w(0)=1$ is never stated.

**5. The gas is asserted, not explained (1b, last question).** "No upper limit" alone does not show that more energy gives more possibilities; the second half of the sentence simply states it. The learner can answer only by repeating it. A sentence saying that this is taken without proof would be honest and sufficient.

## Call 2 · part A, the answer of call 1 and part B

# Independent review, step 2: block 2, “Warum exponentiell?”

## 1. Comparison

| Item | My first answer | Official answer | Verdict |
|---|---|---|---|
| 1a, case A | 14, 11, 5 → 0.47, 0.37, 0.17 | same | agree |
| 1a, case B | 5, 11, 14 → 0.17, 0.37, 0.47 | same | agree |
| 1b, “always rarer” | false; case B reverses the order | false | agree |
| 1b, “prefers little energy” | false; the system has no preference | false | agree |
| 1b, proof | at least 4 givers, at most 2 takers, so Ω_after ≥ 2 Ω_before | same | agree; as a check, there are 21 arrows from either side, and 4·5 ≤ 21 ≤ 2·11 |
| 1b, gas | more energy gives more possibilities | same | agree |
| 2a | m(m−1) / [(N−m+2)(N−m+1)] | same | agree |
| 2b | 2/7 = 2/3 · 3/7 | same (126 → 36) | agree |
| 2c | about 450, from 9(N+1)/[2N(N+3)] ≤ 0.01, so N ≥ 448.004 | about 450, by trying m = 100 and m = 150 (1.49 % and 1.00 %) | agree |
| 2d, filling | 3/8 | 3/8 | agree |
| 2d, top state | 0.36/1.96 = 0.184 | 0.18 | agree |
| 3a, rule | same missing energy | same | agree |
| 3a, values | 0.421 and 0.751 | 0.42 and 0.75 | official is better, see below |
| 3b | q^n, q^(j/k), squeeze by monotonicity | same with q = 0.75 | agree |
| 3c | 2.9·10²⁰ J⁻¹ | same | agree |
| 3d | w(½)² = 0.767 ≠ 0.751 | 0.875² = 0.77 ≠ 0.75 | agree |

**On w(1 zJ).** 0.316²/0.133 = 0.7508, while 0.316^(1/4) = 0.7498 and 0.133^(1/7) = 0.7496. The value 0.75 reproduces both measurements (0.3164 and 0.1335). My 0.751 gives 0.751⁴ = 0.318. The offset comes from dividing rounded data, so my remark that this was “compatible with three-digit data” was too generous. It costs nothing.

## 2. My grade

| Step | Points | Reason |
|---|---|---|
| `equal-likelihood` | 2.25 / 2.25 | all counts, both cases, normalised, equal likelihood stated |
| `why-rarer` | 2.25 / 2.25 | both sentences rejected, both bounds justified, no preference, gas |
| `count-transitions` | 2.25 / 2.25 | pairs on both sides, equality, result |
| `two-at-once` | 0.25 / 0.25 | 2/7 compared with two single steps |
| `size-of-reservoir` | 2.25 / 2.25 | about 450; givers and takers both used in the reason |
| `excited-share` | 0.25 / 0.25 | 3/8 |
| `top-state` | 0.25 / 0.25 | 0.184 |
| `two-step-rule` | 0.5 / 0.5 | both halves of the reason |
| `product-check` | 0.25 / 0.25 | 0.421 and 0.751 |
| `every-energy` | 2.25 / 2.25 | whole steps, fractions, every energy, specific test of the proposal |
| `beta-value` | 0.25 / 0.25 | correct |
| **Total** | **13 / 13** | pass |

## 3. Fair grading

### (a) Other correct methods

| Method | Outcome |
|---|---|
| 1a: listing distributions, or using the filled/empty symmetry Ω(n) = Ω(6−n) | full points |
| 1b: comparing the average number of givers (≥ 4) and takers (≤ 2) | full points |
| 2a: ordered pairs on both sides | full points, stated in the criterion |
| 2c: relative change ≈ 1/m + 1/(N−m) = 9/(2N), or the derivative of ln w | 450, full points |
| 2c: change measured relative to the second share | about 451, full points |
| 3a: w(1) as a fourth or seventh root | counts |
| 3b: through ln w, through w′ = w′(0)·w, or with continuity instead of monotonicity | covered by the criterion |
| 3d: two steps of 1.5 zJ (0.431 against w(3) = 0.422) | counts |
| 3d: a general argument on one straight piece | **unclear**, see Findings |

The proposal in 3d satisfies w(n+t) = w(n)·w(t) for every whole n. A learner who tests only “one whole step plus a half step” therefore finds no contradiction. This makes the item discriminating; it is not a defect.

### (b) Small slips

| Slip | Cost |
|---|---|
| one count wrong / several wrong in 1a | 0.5 / 1 |
| “equally likely” not said | 0.25 |
| no probabilities, or wrongly normalised | **not defined**, see Findings |
| one bound in 1b unjustified / both / conclusion only “more” | 0.5 / 1 / 0.5 |
| no-preference remark or gas answer missing | 0.25 each |
| factor ½ on one side only, or N−m empty atoms | 0.5 each |
| takers off by one in both steps of 2c | 0 |
| givers or takers left unchanged, or absolute instead of relative change | 0.5 |
| whole steps or the last squeeze missing in 3b | 0.25 each |
| arithmetic, sign or unit slip elsewhere | at most 0.5 |

Apart from the undefined case, these costs are proportionate.

### (c) Omission probes (pass mark 11)

| Performance | Best script lacking it | Total | Declared ceiling |
|---|---|---|---|
| `count-the-reservoir`, counting | correct probabilities without counting | 10.75 | holds |
| `count-the-reservoir`, probabilities | 14, 11, 5 and 5, 11, 14, no probabilities | **13, or 10.75** | not secured |
| `why-rarer` | rejects both sentences, argues only with 5 → 11 from a) | 10.75 | holds |
| `givers-and-takers` | 2a by binomial coefficients; 2b and 2d right | 10.75 | holds |
| `same-fraction` | 450 without a reason, or a reason without a size | 10.75 | holds |
| `product-rule` | rule, 0.42, 0.75 and β right; exponential only asserted, or proposal not refuted | 10.75 | holds |

**Further parts a passing script can miss.** 2b, both parts of 2d, all of 3a (justification and values) and 3c together are worth 1.75 points. A script without any of them reaches 11.25 and passes; 3b can still be done with a symbol or e^(−βE). Alternatively, a script can miss small items such as the gas answer, the no-preference remark or the last squeeze, up to 2 points in all.

## 4. Gaps

| Step-1 gap | Does it stand? |
|---|---|
| 1. No model for the bound proof in 1b | The fact stands: the path teaches only the equal-count version, and the model solution needs bounds. I lower it from blocking to listed. The task itself says the argument must hold for every distribution and asks for “at least twice”, and the missing step is elementary counting. |
| 2. Pairs as one transition | Stands as a note. The task says what to count. |
| 3. Conflict with the earlier block | Stands as listed. |
| 4. Testing a proposal with the rule | Mostly dissolves, since goal 3's half step points the way. The real problem is in the scoring of 3d. |
| 5. Gas asserted, not explained | Stands as a note. The scoring asks no more than the text says. |

- **Used but not taught:** the bounds in 1b. Pair counting is school combinatorics. The derivative route is optional.
- **Demanded but not asked:** the scoring of 3d requires particular steps to be checked. The task only asks for a refutation using the rule and the proposal's values.

## 5. Cards

Both cards are correct and fit the lessons.
- **Card 1** states the equal-likelihood assumption, the restriction to an ordinary reservoir and the ratio of Ω, as goal 1 does.
- **Card 2** gives the product rule and also the monotonicity condition needed to reach every energy. It is more precise on this than the heading in goal 3.

## Findings

- **blocking** · Scoring `every-energy`, part 3d · “Der allgemeine Satz, dass eine Gerade gleiche Differenzen und nicht gleiche Faktoren hat, genügt allein nicht” sits next to the accepted reason “weil zwei gleich große Schritte innerhalb desselben geraden Stücks verschiedene Faktoren ergeben”. Take the script “between 0 and 1 zJ the proposal is straight, so equal steps subtract equal amounts and cannot have equal factors, but the rule demands the same factor w(h) for each.” This is a complete proof, yet it can be read as either sentence. Fix: accept it whenever it is applied to a straight piece and tied to the rule. · Reason for the label: two careful graders can give 2.25 or 0, a total of 13 or 10.75.
- **blocking** · Scoring `equal-likelihood`, part 1a · The criterion requires “Teilt jeweils durch ihre Summe” but names no cost when the probabilities are missing or wrongly formed, for example 14/14, 11/14, 5/14. “Teilpunkte gibt es nur, wo das Kriterium sie nennt” allows 0, while the list of zero cases and deductions allows full points; a grader may also treat it as a small slip. Fix: state that there are no points without probabilities normalised over the three states, and that a mere addition slip costs 0.5. · Reason for the label: graders can differ across the pass mark, and a script lacking half of an indispensable performance may score 13.
- **listed** · Goal 2 against task 1b · The method is justified by “denn vorher haben alle Verteilungen gleich viele Geber und nachher alle gleich viele Abnehmer”, which fails for the reservoir with a molecule. No text shows “at least” and “at most”. One added sentence or small mixed example would close this. · Reason for the label: a careful learner can still get there, because the task asks for a statement valid for every distribution and the inequality step is elementary.
- **listed** · Performance `why-rarer` and task 1b · The performance is “Mit den Möglichkeiten des Speichers erklären, warum ein Zustand mit höherer Energie seltener ist und wann nicht”, but neither the task nor the scoring asks for the explanation in the ordinary case. A script can score 13 without ever saying that a higher state is usually rarer because the reservoir then has fewer possibilities. · Reason for the label: 1a uses P proportional to Ω, and the reversal and gas parts use the same mechanism.
- **listed** · Scoring `why-rarer` · “Weist beide Sätze zurück” has a zero rule for agreeing (“wenn einem der beiden Sätze zugestimmt wird”) but no cost for saying nothing about a sentence. · Reason for the label: the task asks explicitly to judge both, so a careful learner does.
- **listed** · Scoring `two-step-rule` · “Begründet die Regel.” is worth only 0.5, so a script can derive the exponential from an unjustified rule and pass with 12.5, although goal 3 asks why a reservoir behaves this way. · Reason for the label: the underlying idea, that a large reservoir keeps the same share at each step, is indispensable through 2c.
- **listed** · Prior knowledge against task 1, case B · The earlier block says “Im Gleichgewicht ist ein einzelner Zustand mit höherer Energie also nie häufiger als einer mit niedrigerer.” Case B is called an equilibrium and shows the opposite, and no text says that the earlier sentence presupposes an ordinary reservoir. · Reason for the label: the earlier sentence is set in the context of a heat reservoir, and counting gives the right result.
- **note** · Goal 3 · The heading “Eine Bedingung genügt.” is followed by an argument that also needs monotonicity to reach every energy. · Reason for the label: the text states the second property openly where it uses it.
- **note** · Goal 2 against task 2a · Every modelled arrow moves one portion from one atom; no example treats a pair as giver of a single transition. · Reason for the label: the task spells out that two atoms give in one process and that both ends must be counted.
- **note** · Goal 2 and task 1b, gas · “mit mehr Energie gibt es immer mehr Möglichkeiten” is asserted without a count, so the learner can only repeat it. · Reason for the label: the scoring asks for exactly this statement and no more.

Verdict: not confirmed

## One question on the corrections

**Yes, the earlier verdict has to change.** Both blocking findings are removed, and I found no new blocking problem.

## 1. The blocking findings

**Straight-line argument in 3d: removed.** The script says: "between 0 and 1 zJ the proposal is straight, so equal steps subtract equal amounts and cannot have equal factors, but the rule demands the same factor w(h) for each." This is now the third accepted reason almost word for word, and "no numbers are needed". The sentence that collided with it is gone. With everything else right, `every-energy` earns 2.25 and the total is **13/13**.

The argument is also sound. On a falling straight piece the amounts are equal, whereas a constant factor below 1 applied to falling values gives shrinking amounts.

**Missing or wrong normalisation in 1a: removed.** The script gives 14, 11, 5 and 5, 11, 14 with no probabilities, or with 14/14, 11/14, 5/14. The counts are not divided by the sum of the three, so `equal-likelihood` earns 0. The total is **10.75/13**, a fail, and the declared ceiling now holds. A mere addition slip (a sum of 31) still shows division by the sum, so the general limit of 0.5 applies.

## 2. The changed passages

**Gas question in 1b.** The conclusion about the small system is now asked for, taught (goals 1 and 2) and scored.

- The deductions in `why-rarer` can add up to 2.5, and the floor at zero handles this.
- A script lacking both gas items scores 12.5. One also lacking the judgement of sentence 1 and the no-preference remark scores 12.
- A script without the step still ends at 10.75.

**Factor instead of fraction in 2a.** The wording agrees with the model solution and `count-transitions`. It also fits a factor above 1. In 2b, "Anteil" is still right, since the value is 2/7.

**Formula-only reason in 2c.** The example is correct: the ratio of the two fractions is 1 − (3m+1)/(2m²+2m) ≈ 1 − 3/(2m), which gives m = 150 and N = 450 for a 1 % change. A reason is still required, so the ceiling of 10.75 holds. There is one small wording overlap, listed below.

**Derivative route.** Uniqueness of the solution may now be quoted. The learner must still obtain the equation from the rule and refute d), so no indispensable performance drops out.

**"beiden Schritten" and the small English edits.** These create no problem.

**Other ceilings.** `count-transitions`, `size-of-reservoir` and `every-energy` are each still worth 2.25, so each ceiling stays at 10.75.

**Languages.** The German and English changes have the same meaning. Removing "j/k" brings the English lesson into line with the German.

## 3. Everything else

I see no reason to doubt the earlier answer on unchanged text. Two of its listed points are now settled or reduced:

- Silence on the first sentence now has a stated cost.
- The explanation of why the higher state is rarer is now asked for in the gas case, though it carries little weight.

Its remark that 3d demands particular numerical steps no longer applies. Its other listed points and notes stand as before.

## Findings

- **listed** · Scoring `size-of-reservoir` · "Ebenso zählt eine Begründung allein mit der Formel" stands beside "Ist nur von den Gebern oder nur von den Abnehmern die Rede, kostet das 0,25". A script with a complete formula reason that also mentions only givers could seem to fall under both. · Reason for the label: the formula reason counts by itself, so a careful grader gives full points, as an added remark cannot make a complete reason incomplete.
- **listed** · Task 1b and `why-rarer` · The premise is "nie mehr Möglichkeiten als davor", while the expected conclusion is "der seltenere". From the premise alone only "never more frequent" follows. · Reason for the label: the learner is first asked why, and the reason (more energy always means more ways) gives "rarer".
- **listed** · Scoring `every-energy` · The explicit exclusion of "equal differences, not equal factors" was replaced by "dass eine Gerade keine Exponentialfunktion ist". A script stating the former without mentioning the rule is no longer named word for word. · Reason for the label: the accepted reason includes "nach der Regel", and the exclusion gives the ground, "prüft den Vorschlag nicht an der Regel", so a careful grader can decide.
- **listed** · Performance `why-rarer` · "warum ein Zustand mit höherer Energie seltener ist und wann nicht": the "why rarer" half rests on two items of 0.25 each in the gas case, so a script without them passes with 12.5. · Reason for the label: the same link between ways and frequency is already needed in 1a and in the reversal in 1b.

Verdict: confirmed

## Call 3 · English edition

# Comparison of the two editions: block 2, “Warum exponentiell?” / “Why exponential?”

I found no difference in meaning, numbers, scoring or exclusions. There are six style remarks. I recomputed the numbers by hand.

## Goal texts, pictures, prior knowledge

| Place | What I compared | Result |
|---|---|---|
| Title, part, big question | Wording, meaning of “portion” | Same meaning; style note on the big question |
| Goal 1, title and description | Performance demanded (count the ways, find probabilities, explain rarity) | Same |
| Goal 1, text | Definition of “ordinary”; setup (5 atoms, 2 portions); caveat about more portions; equal likelihood; no preference of the atom; $P_2/P_1=\Omega_2/\Omega_1$; binomial rule | Same; one style note |
| Goal 1, table | Headings, three rows, 10 / 5 / 1 | Same |
| Goal 2, title and description | “fast derselbe Anteil” / “almost the same fraction” | Same |
| Goal 2, arrow counting | Giver and taker; 10 × 2 = 20; 4 arrows arrive; 20/4 = 5; formula for the fraction | Same |
| Goal 2, small and large reservoir | 6000 / 2000 / 4000; definition of “large”; ideal heat reservoir | Same |
| Goal 2, temperature and limits | 1000 of 6000; half-occupancy limit; gas; temperature stays almost the same. The “so” added before “it is colder” is valid here, since the size is unchanged | Same |
| Goal 3, text | $w(E)$; product rule; whole steps, fractions, all other energies; monotonicity; $\beta$ and its unit; general $q$; check of measured values; property of the reservoir | Same; one style note |
| Three goal images | Titles and descriptions | Same |
| “Builds directly on”, prior knowledge | Named goals, IDs, rule | Same |

## Formulas, numbers, units

| Place | Recomputed | Both editions |
|---|---|---|
| Goal 1 | $\binom52,\binom51,\binom50$ = 10, 5, 1; sum 16 | Agree and correct |
| Goal 2 | 2000/4001 = 0.4999; 1999/4002 = 0.4995; 1000/5001 ≈ 1/5 | Agree and correct |
| Goal 3 | $\sqrt{0.5}$ = 0.71; $0.5^{3/4}$ = 0.59; 0.7, 0.49, 0.24; straight line gives 0.07 | Agree and correct |
| Solution 1a | Ways for 1 to 5 portions: 5, 11, 14, 11, 5; sum 30; 0.47, 0.37, 0.17 | Agree and correct |
| Solution 1b | At least 4 givers, at most 2 takers, $\Omega_4\ge2\Omega_5$ | Agree and correct |
| Solution 2a, 2b | General factor; 2/7; 4/6 · 3/7; 126 → 36 | Agree and correct |
| Solution 2c | 0.4975 / 0.4901 (1.5 %); 0.4983 / 0.4934 (1.0 %); about 450 atoms | Agree and correct |
| Solution 2d | 3/8; 0.36/1.96 = 0.18 | Agree and correct |
| Solution 3 | 0.42; 0.75; $\sqrt[3]{0.75}$ = 0.91; $\beta$ = 2.9·10²⁰ J⁻¹; 0.875² = 0.77; 0.866 | Agree and correct |
| All places | Decimal separators, zJ, J⁻¹, percentages | Consistent |

## Closing task

| Place | What I compared | Result |
|---|---|---|
| Task 1, introduction and cases | Reservoir, molecule states, equilibrium, 3 and 5 portions | Same |
| 1a | What must be found and counted | Same |
| 1b | Quoted claim; “only transitions”; “at least twice”; molecule as giver or taker; every distribution; gas question and consequence | Same |
| 2a, 2b | Single process, two different atoms, counting from both sides, binomials only as a check | Same; one style note |
| 2c, 2d | “one hundredth of its value”, approximate minimum, required explanation; 60 %, highest state | Same |
| 3a to 3d | Data, order of derivation, permitted monotonicity, ban on assuming the exponential, restrictions on the refutation | Same |
| Closing instructions | Work required, rounding, slip rule (“fachlicher Kern” / “basic idea” used with the same effect), calculator, time | Same |

## Model solution, scoring, cards

| Place | What I compared | Result |
|---|---|---|
| Catalog description, grading principle | Pass mark, partial credit, precedence of exclusions, misconceptions, own values | Same |
| Model solution 1 to 3 | Each step and reason | Same |
| `equal-likelihood` | 2.25; deductions 0.5, 1, 0.25; all exclusions | Same |
| `why-rarer` | 2.25; three requirements; all deductions; floor of zero; all exclusions and non-sufficient answers | Same |
| `count-transitions`, `two-at-once` | 2.25 and 0.25; deductions; exclusions; own expression | Same |
| `size-of-reservoir` | 2.25; range 400 to 500; accepted explanations; all deductions and exclusions | Same |
| `excited-share`, `top-state`, `two-step-rule`, `product-check`, `beta-value` | Points, split, accepted routes | Same |
| `every-energy` | 2.25; four requirements; accepted and rejected reasons; deductions; alternative routes; exclusions | Same; one style note |
| Point total | 5 × 2.25 + 0.5 + 5 × 0.25 = 13 in both | Same |
| Indispensable performances (5) | Names, steps, goals, partial points, ceilings of 10.75 | Same |
| Cards (2) | Fronts and backs | Same; one style note |

## Divergences

- **note** · Big question · „Warum bleibt bei jeder gleich großen Energieportion derselbe Bruchteil der Möglichkeiten übrig?“ · “Why does the same fraction of the ways remain after every energy portion of equal size?” · “after every energy portion” is elliptical; propose “Why does every energy portion of the same size leave the same fraction of the ways?”
- **note** · Goal 1, end of first paragraph · „An einem winzigen Speicher kannst du es abzählen.“ · “With a tiny reservoir you can count every case.” · The German “es” refers to how much rarer the state is; propose “With a tiny reservoir you can work this out by counting.”
- **note** · Goal 3; task 3b; solution 3b · „Jede andere Energie“, „jeder andere Bruchteil“ · “Every other energy”, “every other energy”, “Every other fractional value” · “every other” can be heard as “every second”, although the context makes the meaning clear; propose “Any other energy”, “all remaining energies” and “Any other fractional value”.
- **note** · Task 2a · „mit welchem Faktor sich die Zahl seiner Möglichkeiten dabei ändert“ · “by what factor the number of its ways changes” · “the number of its ways” is stilted; propose “by what factor the number of ways it has changes in this process”.
- **note** · Scoring, `every-energy` · „Dabei darf als bekannt benutzt werden, dass sich w ableiten lässt“ · “It may then be used as known that $w$ can be differentiated” · “used as known” is unidiomatic; propose “It may then be taken as known that $w$ is differentiable”.
- **note** · Card 1, back · „ist im Gleichgewicht jede Verteilung gleich wahrscheinlich, also jeder genaue Zustand von Atom und Speicher zusammen“ · “every distribution is equally likely in equilibrium, that is, every exact state of atom and reservoir together” · The explanation is separated from “distribution”; propose “in equilibrium every distribution, that is, every exact state of atom and reservoir together, is equally likely”.

English edition: equivalent
