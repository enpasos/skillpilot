# Reading of the path · Faktor 3 · Wie eine Mode besetzt ist

| | |
|---|---|
| Block | Faktor 3 · Wie eine Mode besetzt ist (`43a0aa0b-fbe1-5114-b2cc-70ab02c1831a`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:5db00461107a93f74971c413feac6223bed2d38467f56723c24be05aac103591` |
| priorKnowledgeSha256 | `sha256:cd2e8690097b9e0c2f89006d0e4688ba28709e8870a8ac992909a4e1ff355d8c` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.358, effort high, no tools, four fresh calls. Call 1 saw the German learner packet A and the full prior knowledge. Call 2 also saw the answer of call 1 and the grading packet B. Call 3 compared the German and the English edition. After corrections of the block and its prior knowledge, a fourth fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. Call 3 read the corrected text. |

The reader’s answers follow unedited.

## Call 1 · part A

**Verdict:** The path carries the closing task. I found no blocking gap and two minor ones, both affecting task 3. I recomputed the block's numbers and found no error.

I saw only the titles and descriptions of the images, not the linked MIT problem and not the marking scheme, so I don't judge those.

## 1. The path

### Goal 1: probability of exactly, at least and at most $n$ photons

- **Teaches:** $P(n)=(1-q)q^n$, $P(\ge n)=q^n$, $P(\le n)=1-q^{n+1}$, with $q=e^{-hf/(k_BT)}$.
- **What carries it:**
  - *Reason:* there is exactly one state per $n$, and each further photon costs the same $hf$, so neighbouring probabilities always have the ratio $q$.
  - *Normalisation:* factoring $q$ out of $P(1)+P(2)+\dots$ gives $P(\ge1)=q$ without using a series formula.
  - *Example and picture:* $q=\tfrac12$ and the halving bars.
  - *Link to $f$ and $T$:* a numerical example.
- **Afterwards the learner can:** get $q$ from $f$ and $T$, derive the distribution of one mode, and answer "exactly", "at least" and "at most" questions.
- **Example to method:** explicit. The general derivation comes first, and "at least two" is extended to "at least $n$" by the same factoring.
- **Numbers:**
  - At 1000 K and 20.8 THz, $x=0.999$, $q=0.368$, and 63 % of snapshots are empty.
  - Doubling $f$ gives $q^2=0.135$ (text: 0.14). Doubling $T$ gives $\sqrt q=0.607$ (text: 0.61).
  - For $q=\tfrac12$ the values 50, 25, 12.5, 25 and 75 % are correct.

### Goal 2: mean photon number

- **Teaches:** $\bar n=q/(1-q)=1/(e^x-1)$, its two limits, its inversion for $T$, and that $\bar n\ne q$.
- **What carries it:**
  - A coin game with the same distribution, and the self-similarity "after heads the game starts again", which gives $\bar n=q(1+\bar n)$.
  - An interpretation of the $-1$.
  - Examples for moderate, large and small $x$.
- **Afterwards the learner can:** derive $\bar n$, evaluate and approximate it, get $T$ from $\bar n$ and $f$, and say why an unlimited photon number matters.
- **Example to method:** the step from game to mode is explicit (same distribution, hence same mean), and so is the algebra. The more general method, "split according to the first step, weight each case by its probability", is shown only for this one game (see gap 2).
- **Numbers:**
  - At 55 THz and 1000 K, $x=2.641$, $e^x=14.02$, $\bar n=0.077$.
  - At $x=0.05$, $\bar n=19.5$ ("about twenty"), while $e^{-x}=0.95$, so "not even one photon without the $-1$" is correct.
  - The fair-coin values $\tfrac14$ and $\tfrac18$ are correct.
- **The $-1$ paragraph:** it is correct. Counting only the first photon gives $q$, and the text rightly calls this a different way of counting the same mode. It does not claim that a mode capped at one photon would have $\bar n=q$ (it would have $q/(1+q)$).

**Order and prerequisites.** The order helps, because the mean needs the distribution, and the game is convincing only once $q^n(1-q)$ is known. I found nothing used before it is explained. $x$, "mittlere Besetzung", "Faktor 3" and the classical $k_BT$ per mode all come from earlier blocks. The restart equation silently assumes that $\bar n$ is finite. This is harmless for $q<1$, and I don't count it as a gap.

### Closing task against the path

| Item | Closest model | What is new |
|:--|:--|:--|
| 1a | Goal 1, $P(n)$; earlier block on states of equal energy (number of states × Boltzmann factor) | Two modes at once: joint probability, and $n+1$ ways to split $n$ photons |
| 1b | Goal 1, "at least two" through the opposite event | The shortcut $q^2$ no longer holds; $P(0)$ and $P(1)$ of the pair must be subtracted |
| 1c | Goal 1, $P(\ge1)=q$; school addition rule; goal 2, limit of large $x$ | Diagnosing a double count and stating when it hardly matters |
| 2 | Goal 1, $P(0)=1-q$; earlier "Rückwärts gelesen" with the Boltzmann factor; goal 2, $\bar n$ | $P(0)$ is a square; solving for $f$; adding two means |
| 3a | Goal 1, normalisation; earlier block on weights | The first step has ratio $q^2$, all later ones $q$; infinitely many states |
| 3b | Goal 2, restart argument | The first step has a different probability, which must come from normalisation |
| 3c | Goal 1, one state per number; goal 2, origin of the $-1$ | A system without light; mainly recognising the same structure |
| 3d | Goal 2, small $x$ and the remark on a maximum number; earlier "$\Delta E\ll k_BT$ means equally frequent" | A finite system at high temperature |

## 2. My solution of the closing task

### Task 1

**a)** For one mode there is one state per photon number $m$. Each further photon costs $hf$, so $P_1(m+1)=q\,P_1(m)$ and $P_1(m)=P_1(0)\,q^m$.

Factoring out $q$ gives $P_1(\ge1)=q\cdot1$, so $P_1(m)=(1-q)q^m$.

The two modes exchange energy with a large wall independently, so their probabilities multiply:
$$P(n_1,n_2)=(1-q)^2q^{n_1+n_2}$$

A total of $n$ arises from $n_1=0,1,\dots,n$, with $n_2=n-n_1$. These are $n+1$ equally probable states:
$$P(n)=(n+1)(1-q)^2q^n$$

**b)** $x=\dfrac{6.626\cdot10^{-34}\cdot2.0\cdot10^{13}}{1.38\cdot10^{-23}\cdot1000}=0.960$, so $q=0.383$.

- $P(0)=(1-q)^2=0.381$
- $P(1)=2q(1-q)^2=0.292$
- $P(\ge2)=1-0.381-0.292=0.327$

The device counts at least two photons in about **32.7 %** of snapshots.

**c)** "At least one in mode A" and "at least one in mode B" can happen together. Adding $q+q$ counts this case, of probability $q^2$, twice. Correctly,
$$P(\ge1)=2q-q^2=1-(1-q)^2$$

Here this is 0.619, not 0.766. The result $2q$ is nearly right if $q\ll1$, that is $hf\gg k_BT$, because $q^2$ is then negligible against $2q$. For $q>\tfrac12$ the claimed value would even exceed 1.

### Task 2

$(1-q)^2=0.81$ gives $1-q=0.9$, so $q=0.1$ and $x=\ln10=2.303$.

$$f=\frac{x\,k_BT}{h}=\frac{2.303\cdot1.38\cdot10^{-23}\cdot2000}{6.626\cdot10^{-34}}\ \mathrm{Hz}\approx95.9\ \mathrm{THz}$$

The means of the two modes add:
$$\bar N=2\,\frac{q}{1-q}=\frac29\approx0.22$$

### Task 3

There is one state for each number $n$ of flipped magnets. The energies are $0$ for $n=0$ and $(n+1)E$ for $n\ge1$.

**a)** The weights are $1,\ q^2,\ q^3,\ q^4,\dots$

From goal 1, $(1-q)(1+q+q^2+\dots)=1$. So $q^2+q^3+\dots=q^2/(1-q)$.

$$P(0)=\frac{1}{1+\frac{q^2}{1-q}}=\frac{1-q}{1-q+q^2}$$

For $q=0.6$: $P(0)=0.4/0.76=\mathbf{0.526}$.

**b)** At least one magnet is flipped with probability
$$P(\ge1)=1-P(0)=\frac{q^2}{1-q+q^2}=0.474$$

Once the first is flipped, the boundary is already paid, and each further magnet has the ratio $q$. For the mean number $m$ of *further* magnets, the game restarts: $m=q(1+m)$, so $m=q/(1-q)$.

$$\bar N=P(\ge1)\,(1+m)=\frac{q^2}{(1-q)(1-q+q^2)}$$

For $q=0.6$: $\bar N=0.474\cdot2.5=\mathbf{1.18}$.

**c)** The weights are now $q^n$, so $P(n)=(1-q)q^n$. The restart argument gives
$$\bar N=\frac{q}{1-q}=\frac{1}{e^{E/(k_BT)}-1}$$

The formula does not depend on light. It needs only one state for each number, the same energy for each further step, no upper limit, and equilibrium with a large reservoir.

**d)** As $T$ rises, $q\to1$, and all weights tend to 1. The 101 states $n=0,\dots,100$ become equally probable, so
$$\bar N\to\frac{0+1+\dots+100}{101}=50$$

A mode has no upper limit, and its $\bar n\approx k_BT/(hf)$ grows without bound. In the formula this is because the denominator $e^x-1$ tends to 0. The $-1$ stands for the unlimited repetition "one more is always possible". The chain cannot do this, so the formula does not hold for it at high temperature. It is a good approximation only while the end of the chain is practically never reached.

**What I needed beyond the block:** only school probability (independent events, addition rule, weighted mean) and earlier blocks. In 3a I would have liked $1+q+q^2+\dots=1/(1-q)$ stated outright. I had to read it off from $P(0)=1-q$.

**A remark on the wording of 3d:** it does not say whether the boundary still costs energy, and at $n=100$ there is no next magnet. The limit is 50 in every reading, so this does no harm.

## 3. Gaps

**Blocking:** none.

**Minor 1: the sum of the weights is never stated as a reusable result (3a).**
- Goal 1 deliberately avoids the series ("Man muss dafür keine unendliche Summe kennen") and only concludes $P(0)=1-q$.
- In 3a the weights are $1, q^2, q^3,\dots$, so the factoring cannot be copied from the first term onward. The learner must either apply it to the tail only or see that $1+q+q^2+\dots=1/(1-q)$.
- Both are within reach, but neither is shown.
- *Possible fix, after $P(0)=1-q$:* "Read the other way round: the weights $1+q+q^2+\dots$ add up to $1/(1-q)$."

**Minor 2: the two roles of $q$ are not separated (3b).**
- In the mode, $q$ is both the ratio of neighbouring probabilities and the probability of at least one photon. In the coin game it is simply "the probability of heads".
- The two coincide only because the ratio is $q$ from the very first step.
- A learner who copies the pattern in 3b may take the Boltzmann factor $q^2$ of the first magnet as its probability. That gives $\bar N=q^2/(1-q)=0.90$ instead of 1.18.
- Goal 1's normalisation and 3a give the means to avoid this, so it does not block.
- *Possible fix, one sentence in goal 2:* "The first throw shows heads with probability $q$ only because every step, including the first, has the factor $q$."

**Considered and not counted as a gap:** the block never treats two modes together (task 1). Everything needed is available: multiplying probabilities of independent events, $w(a+b)=w(a)\,w(b)$, counting states of equal energy, and the task's statement that each mode is in equilibrium on its own. I regard this as fair transfer.

## Call 2 · part A, the answer of call 1 and part B

# Independent review, block 9: “Faktor 3 · Wie eine Mode besetzt ist”

## 1. Comparison

| Item | My first answer | Official answer | Verdict |
|:--|:--|:--|:--|
| 1a | $(n+1)(1-q)^2q^n$ | same | agree |
| 1b | $q=0.383$; $P_0=0.381$, $P_1=0.292$, $P_{\ge2}=32.7\,\%$ | $33\,\%$ | agree (rounding) |
| 1c | double count of $q^2$; correct value $0.619$, not $0.766$; needs $q\ll1$ | $0.62$, not $0.77$; same condition | agree |
| 2, frequency | $q=0.1$, $95.9$ THz | $96$ THz | agree |
| 2, mean | $2/9\approx0.22$ | $0.11$ per mode, $0.22$ together | agree |
| 3a | $(1-q)/(1-q+q^2)=0.526$ | $0.53$ | agree |
| 3b | $q^2/[(1-q)(1-q+q^2)]=1.18$ | $1.2$ | agree |
| 3c | $q/(1-q)$ with the conditions; no number | same, plus $1.5$ | agree; $0.6/0.4=1.5$ is right, but the task does not ask for it |
| 3d, limit | $50$, from $101$ equally likely states | same | agree |
| 3d, the $-1$ | no upper limit; the denominator tends to $0$ | same, or "without it $\bar n<1$" | agree |

## 2. My grade

| Step | Points | Remark |
|:--|--:|:--|
| `both-modes` | 2.25 / 2.25 | one-mode distribution derived, $n+1$ ways, normalised |
| `two-or-more` | 0.5 / 0.5 | |
| `counted-twice` | 0.75 / 0.75 | |
| `from-empty` | 0.75 / 0.75 | |
| `mean-from-empty` | 0.5 / 0.5 | $0.11$ not written separately, but contained in $2q/(1-q)=2/9$ |
| `no-flip` | 1 / 1 | |
| `mean-flipped` | 2.25 / 2.25 | restart argument with its reason |
| `same-formula` | 0.75 / 0.75 | a literal reading gives 0.5, because $1.5$ is missing |
| `finite-row` | 0.5 / 0.5 | |
| `why-minus-one` | 0.75 / 0.75 | |
| **Total** | **10 / 10** | 9.75 under the literal reading |

## 3. Fair grading

### (a) Other correct methods

| Method | Points? |
|:--|:--|
| 1a: $n+1$ states of equal energy $nhf$, each of weight $q^n$, then normalised | Yes, this is the model path. |
| 1b: directly, $P(A\ge2)+P(B\ge2)-P(\text{both}\ge2)+P(1,1)=q^2(3-2q)=0.327$ | Yes, through the general equivalence rule. The criterion's two halves ($P_0$, $P_1$, then the rest) do not fit this route. |
| 1c: "the two events are not exclusive; correct is $1-(1-q)^2$" | Yes, if the overlap is named. |
| 2: mean of the pair computed directly from the pair's distribution | Yes, through the equivalence rule. |
| 3b: $\bar N=P_0\,q\sum nq^n$ with $\sum nq^n=\bar n/(1-q)$ and $\bar n$ derived | Yes. It is a fourth route beside the three named ones, covered by the equivalence rule. |
| 3b: sum of the "at least $k$" probabilities | Yes, named. It needs no restart argument, but it is itself a valid derivation of a mean. |
| 3c: "same weights $1,q,q^2,\dots$ without end" | Yes for a careful grader, since it contains all three conditions. |

The problem case is not another method but a shortcut: quoting the one-mode distribution in 1a (see (c)).

### (b) Small slips

| Slip | Cost |
|:--|:--|
| wrong value of $q$ in 1b | at most 0.5, in `two-or-more` |
| $(1-q)^2$ missing or wrong in 1a | 0.5; 1b follows through |
| $n$ ways instead of $n+1$ | 2.25; the criterion says so explicitly, and 1b can still earn 0.5 |
| arithmetic slip in $f$ | 0.25 |
| $1-q=0.81$ in task 2 | `from-empty` earns 0.25; the mean follows through |
| forgetting to double the mean | 0.25 |
| number missing in 3b | 0.25, named |
| number missing in 3a | not named; probably the whole 0.5 part |
| boundary left out in 3a and 3b | 3.25 (`no-flip` and `mean-flipped`) |
| "each magnet flips with probability ½, so 50" | 0 in `finite-row`, by the rule on maintained errors |

### (c) Omission probes

**Performance `distribution`.** The best script lacking it quotes $P(m)=(1-q)q^m$ for one mode (it is on card 1) without deriving it. It then combines the two modes correctly and does everything else right.

| Steps | Strict grader | Lenient grader |
|:--|--:|--:|
| `both-modes` | 0 ("Formel ohne Herleitung") | 2.25 (the pair formula is derived) |
| `two-or-more`, `counted-twice`, `from-empty`, `no-flip` | 3.0 | 3.0 |
| all steps of the other performance | 4.75 | 4.75 |
| **Total** | **7.75, fail** | **10, pass** |

The declared ceiling of 7.75 holds only under the strict reading, and the scoring does not settle which reading applies. Even 0.25 of partial credit in `both-modes` would reach the pass mark.

A second variant treats the pair like a single mode. It gets 0 in `both-modes` and at most 7.75, so the ceiling holds there.

**Performance `mean`.** The best script quotes $\bar n=q/(1-q)$ and cannot derive it.

| Step | Points |
|:--|--:|
| the five steps of `distribution` | 5.25 |
| `mean-from-empty` | 0.5 |
| `mean-flipped` | 0 |
| `same-formula` | 0.75 |
| `finite-row` | 0.5 |
| `why-minus-one` | 0.75 |
| **Total** | **7.75, fail** |

This matches the declared ceiling.

**Further parts a passing script can miss** (up to 2.0 points):
- all of 3c and 3d (0.75 + 0.5 + 0.75), giving 8.0;
- all of task 2 and 1c (1.25 + 0.75), giving 8.0;
- 1b, 1c and `why-minus-one` (0.5 + 0.75 + 0.75), giving 8.0.

## 4. Gaps

- **Gap 1 (sum of the weights) stands.** The model solution uses $1+q+q^2+\ldots=1/(1-q)$ in 1a and 3a. The block never states it. It follows in one line from $P(0)=1-q$, and the prior knowledge shows the case $q=\tfrac12$.
- **Gap 2 (two roles of $q$) stands as a note.** The model solution handles 3b correctly, by conditioning on "at least one flipped".
- **Two modes together** is still fair transfer. The open question is only what may be quoted on the way.
- **Not taught:** I found nothing else.
- **Demanded but not asked:** the value $1.5$ in 3c.

## 5. Cards

Both cards are correct and fit the lessons. Card 2's reason ("mit denselben Wahrscheinlichkeiten wie ganz am Anfang") is exactly the condition for the restart argument. Card 1 makes the shortcut in 1a especially likely, but the fault there lies in the task and scoring, not in the card.

## Findings

- **blocking** · Task 1a and `both-modes` · "Keine Punkte gibt es, wenn […] eine Formel ohne Herleitung dasteht", next to "Gleichwertig ist es, zuerst die Verteilung $(1-q)\,q^n$ einer einzelnen Mode herzuleiten". Neither says clearly what a script earns that only quotes the one-mode distribution and then combines the modes correctly. Fix: add to 1a "Benutzt du die Verteilung einer einzelnen Mode, dann leite auch sie her", as 3b does for the mean, and state in the criterion that a merely quoted distribution earns 0. · Reason for the label: two careful graders can give 7.75 or 10, and under the lenient reading the task does not prove the indispensable performance.
- **blocking** · `same-formula` · "Erhält ohne Kosten für die Grenze $q/(1-q)$, für $q=0{,}6$ also $1{,}5$ ($0{,}25$)", while the task says "Gib deine Ergebnisse in a) und b) auch als Zahl für $q=0{,}6$ an." Fix: remove the number from the criterion or mark it as not required. · Reason for the label: a grader who follows the criterion literally withholds 0.25 from a complete answer and one who follows the task does not; at 8.0 this decides pass or fail.
- **listed** · `no-flip` · "Teilt durch ihre Summe und erhält $\dfrac{1-q}{1-q+q^2}$, für $q=0{,}6$ rund $0{,}53$ ($0{,}5$)" names no cost for a missing number, while `mean-flipped` says "Fehlt nur der Zahlenwert, kostet das $0{,}25$." · Reason for the label: the number is clearly asked for, and "Teilpunkte gibt es nur, wo das Kriterium sie nennt" still gives a grader an answer, though an inconsistent one.
- **listed** · `two-or-more` · "Berechnet […] die Wahrscheinlichkeiten für kein und für ein Photon […] ($0{,}25$), und erhält als Rest den Anteil mit mindestens zwei" ties both halves to one route. · Reason for the label: a direct calculation of "at least two" is covered by the general rule on equivalent methods.
- **listed** · `why-minus-one` · "Durch sie geht der Nenner beim Heizen gegen null, oder ohne sie bliebe $\bar n$ immer unter $1$" does not mention the lesson's own answer, "Die $-1$ kommt also daher, dass eine Mode **beliebig viele** Photonen enthalten darf." · Reason for the label: the task's "dabei" and "im Nenner" point a careful learner to the behaviour on heating.
- **listed** · Goal 1 and model solution 1a, 3a · The goal says "Man muss dafür keine unendliche Summe kennen", but the model solution writes "$1+q+q^2+\ldots=\dfrac1{1-q}$", which the block never states. One sentence after $P(0)=1-q$ would close this. · Reason for the label: a careful learner gets the sum in one line from $P(0)=1-q$.
- **note** · Goal 2 · "Kopf fällt mit Wahrscheinlichkeit $q$" works for the mode because every step, including the first, has the factor $q$; the text does not say that this is what task 3 changes. · Reason for the label: the statement is correct, and normalisation gives the learner the means to handle the different first step.

Verdict: not confirmed

## One question on the corrections

**Yes, the verdict changes.** Both blocking findings are removed, and I find no new blocking problem in the changed passages.

## 1. The earlier blocking findings

**A. Quoted one-mode distribution: removed.**
The script quotes $P(m)=(1-q)\,q^m$, combines the two modes correctly and does everything else right. `both-modes` now says that a distribution "nur zitiert und nirgends in der Abgabe hergeleitet" earns nothing, and task 1a asks for the derivation.

The points are 0 + 0.5 + 0.75 + 0.75 + 0.5 + 1 + 2.25 + 0.75 + 0.5 + 0.75 = **7.75, fail**.

A script that takes $P(0)=1-q$ as known and then argues that each photon costs $hf$, hence a factor $q$, has derived the distribution and keeps the points. Both graders can tell these two scripts apart.

**B. The value 1.5 in 3c: removed.**
The script gives $q/(1-q)$ with all the reasons and no number. `same-formula` now says the number is not required, so it earns 0.75 and the script gets **10/10**. Task and scoring agree.

## 2. The changed passages

**Ceilings.**
- `distribution`: the other steps give 0.5 + 0.75 + 0.75 + 1 = 3.0, and the ceiling is 10 − 2.25 = 7.75.
- `mean`: the other steps give 0.5 + 0.75 + 0.5 + 0.75 = 2.5, and the ceiling is 10 − 2.25 = 7.75.

Both match the declared values.

**Model solution 1a.** Leaving out the first weight gives $S-1=qS$, so $S=1/(1-q)$. The product of the two sums is $1/(1-q)^2$. Both are correct, and this closes the earlier gap about the sum of the weights.

**3b, new route.** $\sum nq^n=\frac1{(1-q)^2}-\frac1{1-q}=\frac q{(1-q)^2}$ is correct. It is a real derivation, so it does not let a script pass by quoting the mean.

**3d, stuck magnet.** The boundary now also exists when all 100 magnets are flipped. The 101 states have weights $1, q^2,\dots,q^{101}$. They become equally frequent as $q\to1$, and the mean is 50.

**Task 1.** Stating that the modes do not influence each other supports both the direct route and the product route.

**`no-flip` and `why-minus-one`.** A missing number now costs 0.25 in 3a, as in 3b. The three accepted links to the $-1$ are each correct. The lesson's own answer (arbitrarily many photons allowed) is equivalent to the third.

**Goal 1 and the new 0.25 deduction.** The reason for the equal factor is taught in goal 1. A script lacking only that sentence still passes. This fits the course convention, because the decisive idea (equal factors and counting) is still required.

**Languages.** The German and English versions of the changed passages have the same meaning.

## 3. The rest of the earlier answer

I see no reason to doubt it where it concerns the unchanged steps. I rechecked the key numbers: $q=0.383$, 33 %, 0.62, 96 THz, 0.22, 0.53 and 1.2.

Its listed points on the unstated sum, the missing-number cost in `no-flip` and the $-1$ link are now resolved. The point on `two-or-more` and the note on the coin game still apply.

## Findings

- **listed** · `both-modes` · "Fehlt, dass jedes Photon dieselbe Energie $hf$ kostet, kostet das ebenfalls $0{,}25$", while task 1a does not ask for this reason in so many words. · Reason for the label: a script that ties $q=e^{-hf/(k_BT)}$ to each photon, or gives $n$ photons the energy $nhf$, contains it, and for a script that does neither the criterion names the cost.
- **listed** · `two-or-more` · "die Wahrscheinlichkeiten für kein und für ein Photon […] ($0{,}25$), und erhält als Rest den Anteil mit mindestens zwei" ties the two halves to one route. · Reason for the label: a direct calculation of "at least two" is covered by the rule on equivalent methods.
- **note** · `mean-flipped` · "oder aus den bekannten Summen $\tfrac1{1-q}$ und $\tfrac1{(1-q)^2}$" allows a derivation that does not use the lesson's restart argument. · Reason for the label: it is correct and optional, so nothing untaught is demanded.
- **note** · Goal 2 · "Kopf fällt mit Wahrscheinlichkeit $q$" does not say that the first step having the same factor as the later ones is what task 3 changes. · Reason for the label: the statement is correct, and normalising the weights handles the different first step.
- **note** · `both-modes`, English · "If it is missing that every photon costs the same energy $hf$" is unidiomatic. · Reason for the label: the meaning is clear and matches the German.

Verdict: confirmed

## Call 3 · English edition

# Comparison of the German and English editions, block 9

I found no difference that would change what a learner understands or what a script scores. There are five matters of style.

## Goal texts and pictures

| Place | What I compared | Result |
|---|---|---|
| Title, course, part, big question | Wording | Same |
| Goal 1: title, can-do sentence, set-up | Mode, equilibrium, snapshots, $P(n)$, "exactly, at least, at most" | Same |
| Goal 1: "One state per photon number" | Which mode and how many photons, indistinguishability, no maximum, no further counting | Same |
| Goal 1: "Always the same factor" | Cost $hf$, reservoir keeps the same fraction, ratio formula, $P(n)=P(0)\,q^n$ | Same |
| Goal 1: "How often is the mode empty?" | Factoring argument, sum formula, $P(0)=1-q$, $P(n)=(1-q)\,q^n$ | Same |
| Goal 1: example, "Exactly and at least" | At least $q^n$, exactly $(1-q)\,q^n$, at most $1-q^{n+1}$, percentages | Same |
| Goal 1: "From the frequency to $q$" | Data and the three cases | Same |
| Goal 1: prerequisite, picture | Title, description of the bars, $q=\tfrac12$ | Same |
| Goal 2: title, can-do sentence, coin game | Rules, product of probabilities, snapshot and game, "at least" and "exactly" | Same; one note |
| Goal 2: "What the first toss reveals" | Restart, $\bar n=q(1+\bar n)$, algebra, "factor 3" | Same |
| Goal 2: "Where does the $-1$ come from?" | Two contributions, counting only the first photon, case with a maximum number | Same |
| Goal 2: examples, two estimates | Both examples, large and small $x$, link to the next block | Same |
| Goal 2: "Working backward", "Be careful" | $e^x=1+1/\bar n$; difference between $\bar n$ and $q$ | Same |
| Goal 2: prerequisite, picture | Title and description | Same |
| Prior knowledge | All 20 entries, title by title, with IDs | Same |

## Numbers and formulas, recomputed

| Place | Values in both editions | My recomputation |
|---|---|---|
| Goal 1, $q=\tfrac12$ | 50 %, 25 %, 12.5 %, 75 % | Correct |
| Goal 1, 20.8 THz, 1000 K | $x=1$; $q=0.37$; empty 63 %; 0.14; 0.61 | Correct |
| Goal 2, 55 THz, 1000 K | $x=2.64$; $\bar n=0.077$ | Correct |
| Goal 2, $x=0.05$ | about 20 | 19.5, correct |
| Solution 1b | $x=0.96$; $q=0.383$; 0.38; 0.29; 33 % | Correct |
| Solution 1c | $2q-q^2=0.62$; $2q=0.77$ | Correct |
| Solution 2 | $q=0.1$; $x=2.30$; 96 THz; 0.11; 0.22 | Correct |
| `from-empty`, wrong route | about 69 THz | Correct |
| Solution 3a, 3b, 3c | 0.53; 0.47; 1.2; 1.5 | Correct |
| Solution 3d | 101 states; mean 50 | Correct |
| Constants | $h$, $k_B$, $c$ | Identical |

## Closing task and model solution

| Place | What I compared | Result |
|---|---|---|
| Task 1, set-up and a) to c) | Data, demands, obligation to derive the single-mode distribution, quoted claim | Same |
| Task 2 | Data, 81 %, both questions | Same |
| Task 3, set-up | Order of flipping, cost per magnet, single boundary cost, infinite row, $q=0.6$ | Same |
| Task 3 a) to d) | Demands, obligation to derive, 100 magnets plus one stuck, role of the $-1$ | Same |
| Instructions | Work required, rounding, slip rule, follow-through, calculator, no time limit | Same |
| Catalog description, grading principle | Every rule, including precedence of exclusions, maintained misconceptions, own values | Same |
| Solutions 1, 2, 3 | Each sentence and formula | Same; one note on idiom |

## Scoring

| Step | Points and partial credit, both editions | Alternatives and exclusions compared | Result |
|---|---|---|---|
| `both-modes` | 2.25; deductions 0.25, 0.25, 0.5 | Alternative route, sums taken as known, three zero conditions, quoted distribution | Same; one note |
| `two-or-more` | 0.5 = 0.25 + 0.25 | Own distribution | Same |
| `counted-twice` | 0.75 = 0.5 + 0.25 | Condition on $q$ | Same; one note |
| `from-empty` | 0.75 = 0.5 + 0.25 | Case $1-q=0.81$ | Same |
| `mean-from-empty` | 0.5 = 0.25 + 0.25 | Own value of $q$ | Same |
| `no-flip` | 1 = 0.5 + 0.5; missing number −0.25 | Boundary exactly once | Same |
| `mean-flipped` | 2.25; missing number −0.25; slip at most −0.5 | Three routes, duty to derive, three zero conditions | Same |
| `same-formula` | 0.75 = 0.25 + 0.25 + 0.25 | 1.5 not required | Same |
| `finite-row` | 0.5 = 0.25 + 0.25 | 101 states, mean 50 | Same |
| `why-minus-one` | 0.75 = 0.5 + 0.25 | Any one of three connections | Same |
| Total, pass mark | 10; 8 | Step points add to 10 | Same |

## Indispensable performances, cards, practice link

| Place | What I compared | Result |
|---|---|---|
| `distribution` | Title, steps, goal, partial points 3, ceiling 7.75 | Same |
| `mean` | Title, steps, goal, partial points 2.5, ceiling 7.75 | Same |
| Card 1 | Front and back | Same |
| Card 2 | Front and back, reason given | Same |
| Practice link | Problem parts, description, instruction, source, licence | Same; one note |

## Divergences

- **note** · Scoring, `both-modes` · „Fehlt, dass jedes Photon dieselbe Energie $hf$ kostet, kostet das ebenfalls $0{,}25$.“ · “If it is missing that every photon costs the same energy $hf$, that likewise costs $0.25$.” · The meaning is the same, but “If it is missing that” is a calque from German. Proposed: “If the point that every photon costs the same energy $hf$ is missing, that also costs $0.25$.”
- **note** · Goal 2, coin game · „Mit einer fairen Münze hat das eine die Wahrscheinlichkeit $\tfrac14$, das andere $\tfrac18$.“ · “With a fair coin, the first has the probability $\tfrac14$, the second $\tfrac18$.” · Next to the talk of tosses, “the first” and “the second” can briefly be read as the first and second toss. Proposed: “With a fair coin, the former has probability $\tfrac14$, the latter $\tfrac18$.”
- **note** · Scoring, `counted-twice` · „Nennt als Bedingung, dass $q$ sehr klein ist, also $hf$ viel größer als $k_BT$“ · “Names as the condition that $q$ is very small, that is, $hf$ much greater than $k_BT$” · The English is stiff. Proposed: “States the condition: $q$ is very small, that is, $hf$ is much greater than $k_BT$”.
- **note** · Model solution 1c and 3b · „Das kommt mit der Wahrscheinlichkeit $q^2$ vor.“ · “This occurs with the probability $q^2$.” · Idiomatic English drops the article, as goal 2 already does. Proposed: “with probability $q^2$”, and likewise for both instances in 3b.
- **note** · Practice link, heading · „MIT 8.044 Final Exam, Aufgabe 2 (a) und (b) · Problem 2 (a), (b)“ · “MIT 8.044 Final Exam, Problem 2 (a) and (b) · Problem 2 (a), (b)” · In English the same label appears twice in a row. Proposed: “MIT 8.044 Final Exam · Problem 2 (a), (b)”.

English edition: equivalent
