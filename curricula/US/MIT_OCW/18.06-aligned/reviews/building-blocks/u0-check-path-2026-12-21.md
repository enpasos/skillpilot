# Reading of the path · Auffrischung: Rechnen mit Vektoren

| | |
|---|---|
| Block | Auffrischung: Rechnen mit Vektoren (`0910a75b-c873-5463-9b31-4c2a291b3dba`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:d9faca2c497081ea593bb301f373457d822dc5fb11a313f606eeccdcbdc71a44` |
| priorKnowledgeSha256 | `sha256:4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, effort high, no tools. Three fresh calls. The reader first saw only the German learner packet A and its full prior knowledge, then A, that answer and the grading packet B. It checked the path, the complete solution, cards, necessary performances, alternative methods and slips. A separate call compared A, B and the complete prior knowledge in German and English. |

The reader’s answers follow unedited.

## Call 1 · part A

# Review of building block 1: "Auffrischung: Rechnen mit Vektoren"

## 1. The path

**Block framing.** The big question is how to describe arrows with numbers and how to calculate with them. The block has four goals. Goal 1 is the base. Goals 2, 3 and 4 each name only goal 1 as a direct prerequisite, so they are independent of each other. No prior knowledge from other blocks is secured, and none is needed, since the appendix is empty. The learner has only goals 1–4 and school mathematics.

**Goal 1: reading and writing components.**
- **Teaches:** the ordered components of an arrow from the origin, in the plane and in space, as signed changes along the axes. It also teaches that axis order fixes the meaning.
- **Carried by:** the example "two left, three up gives (−2, 3)", the space example (1, −2, 4), the reverse reading of (3, −2), and the goal image.
- **Afterwards the learner can:** read components off a described or drawn arrow, and reconstruct the arrow from components.
- **From example to method:** this is stated in words ("fix the axis order, read the signed changes"). It is explicit enough for the task.
- **Not covered:** the goal never uses components as counts or as changes in quantities, which is how the closing task's sorting device uses them. The step from signed spatial changes to signed count changes is left to the learner.

**Goal 2: displacement between two points.**
- **Teaches:** end minus start, component by component, in the same coordinate order. It also teaches that start plus displacement gives the end, and that this serves as a check.
- **Carried by:** the example from (3, −2, 5) to (1, 4, 2). The backward example finds the start from the end and the displacement by subtracting, and the check is to add back.
- **Afterwards the learner can:** compute a displacement and recover a missing start. Componentwise subtraction with negative numbers is practised here.
- **From example to method:** this is explicit, with the rule stated and then one forward and one backward example.
- **Not covered:** the goal does not state that the reverse displacement is the negative of the original. The task lets the learner justify this from the points, which the path supports. Goal 1 treats arrows from the origin, and goal 2 silently treats points as coordinate triples, so the identification of points with triples is implicit.

**Goal 3: computing a linear combination.**
- **Teaches:** multiply each vector by its coefficient, then add componentwise. It also teaches finding a missing coefficient from one component and substituting it into all components.
- **Carried by:** 2(1,2) + (0,1) = (2,5), and (1,4) + c(3,−2) with the second component set to 0.
- **Afterwards the learner can:** evaluate a given combination, and find a coefficient from a zero-component condition. The second example is the same pattern as task item 3b.
- **From example to method:** this is explicit. The method is a short recipe and the second example is worked in the same order.
- **Not covered:** both examples have positive coefficients on the given vectors. Subtraction (a negative coefficient) is not shown here. It is available only through goal 2's componentwise subtraction, which comes earlier in the order and helps.

**Goal 4: computing a dot product.**
- **Teaches:** multiply corresponding entries and add the products; the result is a number. It also teaches solving for a missing entry when the result is known.
- **Carried by:** (2,−1)·(3,4) = 2, and (3,2)·(t,−1) = 10 giving t = 4, with a check.
- **Afterwards the learner can:** compute a dot product and set up and solve a linear equation for one unknown entry.
- **From example to method:** this is explicit. The definition says "equal number of components", but both examples are 2D, so the 3D case is covered only by that wording.
- **Not covered:** the unknown sits in the first position in the example, and in the closing task it also sits in the first position.

**Order.** The order is sensible: the base comes first, and goal 2 (componentwise subtraction) before goal 3 helps the subtraction in task 3. The linked practice (Section 1.2, Problem 28) is 2D dot products only, so there is no 3D practice. The block answers its big question: describe arrows by components, then calculate with them.

## 2. My solution to the closing task

**Item 1.**
- Arrow with 1 unit in positive x and 4 units in negative y: **(1, −4)**.
- A move from x to z takes one part out of x and puts it into z, so the change is −1 in x, 0 in y and +1 in z. The arrow is **(−1, 0, 1)**.
- The entry (0, 1, −1) means y gains one and z loses one, so a part moves from z to y.
- z comes after y in the list x, y, z. The rule requires moving from an earlier to a later compartment. The entry therefore moves from later to earlier and **does not conform to the rule**. (The sum of the components is 0, so exactly one part moves, but the direction is wrong.)

**Item 2.**
- From (2, 0, −3) to (−1, 4, −1): (−1−2, 4−0, −1−(−3)) = **(−3, 4, 2)**.
- Back from (−1, 4, −1) to (2, 0, −3): (2−(−1), 0−4, −3−(−1)) = **(3, −4, −2)**.
- Reason: start and end are swapped, so every difference "end minus start" changes sign. The return displacement is the negative of the outward one. Check: (−1, 4, −1) + (3, −4, −2) = (2, 0, −3). ✓
- A displacement (5, −2, 1) ends at (4, 1, 0). Start = end minus displacement = (4−5, 1−(−2), 0−1) = **(−1, 3, −1)**.
- Check: (−1+5, 3−2, −1+1) = (4, 1, 0). ✓

**Item 3.**
- Multiples: 3p = (3, 9, −6), 2q = (4, −2, 10).
- 3p − 2q, component by component:
  - first: 3 − 4 = −1
  - second: 9 − (−2) = 11
  - third: −6 − 10 = −16
- Result: **(−1, 11, −16)**.
- For p + cq, the second component is 3 + c·(−1) = 3 − c. Setting it to 0 gives **c = 3**.
- Substitute into all components: (1 + 3·2, 3 − 3, −2 + 3·5) = **(7, 0, 13)**.
- Check of the second component: 3 − 3 = 0. ✓

**Item 4.**
- p·q = 1·2 + 3·(−1) + (−2)·5 = 2 − 3 − 10 = **−11**.
- p·(t, 1, 1) = 1·t + 3·1 + (−2)·1 = t + 1. Setting this equal to 6 gives **t = 5**.
- Check: 5 + 3 − 2 = 6. ✓

**Methods.** I used only methods from this block. The one natural alternative is treating "3p − 2q" as 3p + (−2)q. The path teaches the equivalent componentwise subtraction in goal 2, but it never shows a negative coefficient in a combination.

## 3. Gaps

I found no blocking gaps. The minor ones are:

1. **Task item 1 (sorting device).** Components are used as signed count changes per compartment, with the direction of a move (from x to z) read off as −1 and +1. Goal 1 teaches components only as signed spatial changes of an arrow. Likewise "a move from a later to an earlier compartment" is a rule check that the path does not rehearse. *Minor:* the signed-change idea transfers, but the modelling step is new.
2. **Task item 2, reverse displacement.** The reason "the reverse is the negative" is not stated in goal 2. The task allows justification from the points, which is derivable from the end-minus-start rule. *Minor.*
3. **Goal 2, points versus arrows.** Points are treated as coordinate triples, while goal 1 only reads arrows from the origin. The identification is implicit, though the goal 1 image labels a point. *Minor.*
4. **Task item 3, negative coefficient and notation.**
   - The path shows only positive coefficients. The subtraction in "3p − 2q" has to be bridged by componentwise subtraction (goal 2) or a coefficient −2.
   - The bold symbols p, q and the notation "3p − 2q" are not introduced in goal 3, which uses explicit numbers. A learner reads this as the same thing.
   - *Minor.*
5. **Task item 4, dimension.** Goal 4's definition says "equal number of components", but both worked examples are 2D, and the linked practice is plane-only. The item uses 3D vectors and a missing entry in the first slot. *Minor.*

## Call 2 · part A, the answer of call 1 and part B

# Independent review of building block 1, "Auffrischung: Rechnen mit Vektoren"

## 1. Comparison with the official solution

My first solution matches the official one on every result.

| Item | Result | Official |
|---|---|---|
| 1 | (1,−4); x→z gives (−1,0,1); (0,1,−1) is a move z→y and violates the rule because y precedes z | same |
| 2 | (−3,4,2); (3,−4,−2); start (−1,3,−1) | same |
| 3 | 3p=(3,9,−6), 2q=(4,−2,10); 3p−2q=(−1,11,−16); c=3; p+3q=(7,0,13) | same |
| 4 | p·q=−11; t=5 | same |

I re-checked the arithmetic of both versions independently and found no error in the official solution or in any scoring step. The scoring points add up: 3+3+3+3 = 12. The sub-points also add up: 0.5+0.5 for the multiples, 0.5+0.25+0.25 for the weight, 0.5+0.5 for the unknown t. The cap 0.75 equals three times the retained 0.25. The ceiling 9.75 equals 9 + 0.75.

The intermediate claims in my first answer hold:
- Goals 2–4 depend only on goal 1.
- The goal 3 examples use only positive coefficients.
- The goal 4 examples are 2D, with the unknown in first position.
- The linked practice is plane-only.

The official solution adds one point that my first answer did not state explicitly: the rubric accepts the justification "swapping start and end flips every difference", and so do I.

## 2. My grade

| Step | Evidence in my script | Points |
|---|---|---|
| `plane-components` | (1,−4) | 1 |
| `space-components` | (−1,0,1), with roles stated | 1 |
| `component-order` | z→y (0.5) plus the "y before z" judgement (0.5) | 1 |
| `displacement-forward` | three differences and a check | 1 |
| `displacement-reverse` | swapped points, sign flip and a check | 1 |
| `displacement-start` | end minus displacement plus a check | 1 |
| `scale-vectors` | both multiples (0.5+0.5) | 1 |
| `subtract-vectors` | all three component calculations | 1 |
| `combination-weight` | 3−c=0 (0.5), c=3 (0.25), vector (0.25) | 1 |
| `coordinate-products` | 2, −3, −10 | 1 |
| `dot-product-sum` | 2−3−10=−11 | 1 |
| `dot-product-unknown` | t+1=6 (0.5), t=5 (0.5) | 1 |

- **Total:** 12 of 12. No cap applies, because all evidence is present. The learner who followed the path and worked as I did passes (pass mark 10).

## 3. Fair grading

### (a) Other correct methods

These all receive full credit under the rubric as written.
- **Forward displacement:** shown by a check, start + d = end.
- **Start point:** solved by a component equation.
- **Reverse displacement:** computed from the swapped points, or by sign flip, or by a zero-sum check.
- **Item 3:** −2q used as a summand, or products inserted directly into the components.
- **Unknown t:** `t=6−3+2`.
- **Item 1:** a labelled drawing is accepted.

I found no correct approach that a grader following the step texts would penalize. The one boundary case is the leniency in `scale-vectors` against the task text; it is recorded as a finding below.

### (b) Small slips

Slips cost little. Each costs 0.5 at most, only in the step where it arises, and follow-on work with the wrong value earns full credit. The "small error" clauses explicitly prevent the caps from firing. A persistent misconception removes the dependent steps, and the caps then apply.

### (c) Omission of an indispensable performance

No script can pass while omitting a performance. The four performances cover the four goals, so every goal has a performance whose omission fails.

### Probe ledgers

Each probe assumes the other three parts score 9.

**`components-read-write`** (`plane-components`, `space-components`, `component-order`)

- **Omit everything:** no arrows and no interpretation. Nothing in these steps is earnable, so part 1 = 0 and the total is 9.0.
- **Omit the interpretation only:** both arrows correct.

  | Step | Before cap | After cap |
  |---|---|---|
  | `plane-components` | 1 | 0.25 |
  | `space-components` | 1 | 0.5 |
  | `component-order` | 0 | 0 |

  The excess is 1.25, taken first from `plane-components` and then from `space-components`. Part 1 = 0.75 and the total is 9.75, equal to the declared ceiling.
- **Omit both arrows, keep the interpretation:** `component-order` 1 is reduced to 0.75, so the total is 9.75. This script does not establish the omitted "angeben" component.
- **Misreading as y→z with "allowed", both arrows correct:** the interpretation and the judgement score 0. The cap gives 0.75, so the total is 9.75.
- **Valid alternative:** an equivalent labelled drawing scores 12.
- **Slip:** space arrow (−1,0,−1), a single sign error, with a correct interpretation.

  | Step | Points |
  |---|---|
  | `plane-components` | 1 |
  | `space-components` | 0.5 |
  | `component-order` | 1 |

  Part 1 = 2.5 and the total is 11.5, with no cap.

**`displacement-both-directions`** (`displacement-forward`, `displacement-reverse`, `displacement-start`)

- **Omit everything:** bare results only. The relation is absent, so the shared zero rule gives 0 and the total is 9.0.
- **One application only:** forward worked fully, reverse bare, start bare.

  | Step | Before cap | After cap |
  |---|---|---|
  | `displacement-forward` | 1 | 0.75 |
  | `displacement-reverse` | 0.5 | 0 |
  | `displacement-start` | 0 | 0 |

  The 0.75 excess is cut first from the unjustified reverse (0.5) and then from the evidenced application (0.25). Part 2 = 0.75 and the total is 9.75. The cited evidence is a single application, so it does not establish the core.
- **Valid alternative:** forward by check, reverse from the swapped points, start by component equation. All three are evidenced and the total is 12.
- **Two applications, start unsolved:**

  | Step | Points |
  |---|---|
  | `displacement-forward` | 1 |
  | `displacement-reverse` | 1 |
  | `displacement-start` | 0 |

  The total is 11. The task asks for the start calculation explicitly, but the rubric and catalog require only two of the three applications, so this script passes.
- **Slip:** forward third coordinate −4 instead of −2, reverse as the justified negation of the own forward vector, start correct.

  | Step | Points |
  |---|---|
  | `displacement-forward` | 0.5 |
  | `displacement-reverse` | 1 (rubric: counts in full) |
  | `displacement-start` | 1 |

  Part 2 = 2.5 and the total is 11.5.

**`linear-combination-and-weight`** (`scale-vectors`, `subtract-vectors`, `combination-weight`)

- **Omit everything:** no combining step at all. Even separately computed multiples earn 0, so the total is 9.0.
- **Omit the difference:** a consistent 3p+2q=(7,7,4), with the weight correct.

  | Step | Before cap | After cap |
  |---|---|---|
  | `scale-vectors` | 1 | 0.25 |
  | `subtract-vectors` | 0 | 0 |
  | `combination-weight` | 1 | 0.5 |

  Part 3 = 0.75 and the total is 9.75.
- **Omit the derivation of c:** bare c=3 and a bare vector. `combination-weight` scores 0, so after the cap `scale-vectors` is 0.25 and `subtract-vectors` is 0.5. The total is 9.75.
- **Valid alternative:** direct per-component products such as 3·1−2·2. Full credit (see finding 3).
- **Slip:** c=−3 from a solving slip, with the vector computed from the own c.

  | Step | Points |
  |---|---|
  | `scale-vectors` | 1 |
  | `subtract-vectors` | 1 |
  | `combination-weight` | 0.5+0+0.25 = 0.75 |

  The total is 11.75.
- **Slip with `3+c=0`:** the Ansatz loses 0.5, so the weight step scores 0.5 and the total is 11.5.

**`dot-product-both-directions`** (`coordinate-products`, `dot-product-sum`, `dot-product-unknown`)

- **Omit everything:** isolated products and bare numbers. The zero rule applies and the total is 9.0.
- **Omit t:** products and sum correct.

  | Step | Before cap | After cap |
  |---|---|---|
  | `coordinate-products` | 1 | 0.25 |
  | `dot-product-sum` | 1 | 0.5 |
  | `dot-product-unknown` | 0 | 0 |

  The total is 9.75.
- **Omit the sum for p·q:** the list "2, −3, −10" and "−11" with no addition marked, and t solved.

  | Step | Before cap | After cap |
  |---|---|---|
  | `coordinate-products` | 1 | 0.25 |
  | `dot-product-sum` | 0 | 0 |
  | `dot-product-unknown` | 1 | 0.5 |

  The total is 9.75. The task requires the sum expressly ("Schreibe … als Summe"), so the cap is justified. The cited t evidence shows the dot-product rule in the t part, but the cap is tied to the named p·q evidence.
- **Valid alternative:** `t=6−3+2`. Full credit.
- **Slip:** 2−3−10 evaluated as −9. `dot-product-sum` loses 0.5 and no cap fires, so the total is 11.5.
- **Slip:** a product sign error, with the sum carried correctly from the own products. `coordinate-products` loses 0.5 and the sum earns in full, so the total is 11.5.

## 4. Gaps revised

Part B uses nothing beyond what the path teaches, apart from school mathematics:
- the end−start rule and its sign-flip consequence;
- a start-plus-displacement equation;
- multiplication by a negative scalar;
- solving linear equations;
- the compartment order given in the task text.

No additional prior-knowledge section exists. The gaps from my first answer remain, all minor, and are listed as notes below. Part B does not turn any of them into a blocker.

## 5. Cards

The block has no cards (0). There is nothing to check, and there are no shared cards whose release conditions need checking.

## Findings

- **listed (E)** · step `displacement-reverse` with the shared zero rule in `displacement-forward` · The step says the zero-sum check (−3,4,2)+(3,−4,−2)=(0,0,0) justifies the reverse vector. The shared rule says that without the start/displacement/end relation on the given points, all three steps score 0. A script with bare forward and start vectors plus only the zero-sum justification scores 1 under one clause and 0 under the other (or 0.75 under the cap rule). · Reason for the label: both readings leave the script at or below 9.75, so no pass/fail result changes. The explicit "Vorrang" of the zero rule gives 0 to a careful grader.
- **listed (E)** · step `combination-weight` · The one-line substitution `(1,3,−2)+3(2,−1,5)=(7,0,13)` is declared to show "alle drei Leistungen". At the same time, "c=3" with a vector and no calculation of the second component scores 0 and triggers the cap. An unmotivated c=3 with the substituted line therefore earns the full 1.0. · Reason for the label: the step text separates the two cases by visible substitution, and the task allows the second component to be checked ("an ihr prüfst"), so a careful grader reaches the same result.
- **listed (E)** · step `scale-vectors` against task item 3 · The task asks "Gib die beiden Vielfachen als Vektoren an", while the rubric says the vectors need not be written separately if six assigned products appear in the component calculations. A script without the vectors receives the full point. · Reason for the label: the rubric text is explicit and the skill is demonstrated by the six products. The leniency causes no wrong pass, and a learner who follows the task writes the vectors.
- **note** · general (`indispensable performances` header) · The packet says partialPoints is what the steps give if the performance is "left out entirely". In fact 0.75 is reachable only when exactly one required piece of evidence is missing. A script with the whole performance absent scores 0 in that group, so the total is 9.0. · Reason for the label: the declared ceiling 9.75 is the correct highest total while at least one component is missing, and both totals are below the pass mark. Only the description is imprecise.
- **note** · step `plane-components` and the part 1 cap · The cap needs only one of the two arrows, so a script without the plane arrow still reaches 11. Omitting only the rule judgement costs 0.5 and gives 11.5. · Reason for the label: this is a matter of point distribution and demand, and no error or wrong grading result follows.
- **note** · steps `dot-product-sum` and `combination-weight` (cap rules in parts 3 and 4) · Forgetting only the final numeric value (for example p·q left as an unevaluated sum, or t with no value) takes an otherwise 2.5-point part down to 0.75, so the whole script fails at 9.75. In part 3 the vector alone costs only 0.25. · Reason for the label: the task asks explicitly for these values ("berechne den Wert", "bis zum Zahlenwert aus"), so the rule is consistent, but the weighting is steep.
- **note** · task item 1 (sorting device) · Reading signed components as count changes between compartments, and checking an "earlier to later" rule, is a transfer step that goal 1 does not rehearse. The task text states the convention, and the rubric uses nothing more. · Reason for the label: the learner can complete it from the stated convention and goal 1's signed-change idea, so this is demand and wording only, not an error.
- **note** · task items 3 and 4 and goals 3 and 4 · Three small gaps: the bold notation 3p−2q is not introduced; goal 3 shows only positive coefficients; and goal 4 and its linked practice use only 2D vectors, with the unknown in first position. All are bridged by school mathematics and goal 2's componentwise subtraction. · Reason for the label: no wrong result follows, so this is a wish about coverage and not a path defect.

Verdict: confirmed

## Call 3 · English edition

## Audit

**Big question.** Both ask how arrows are described with numbers and how one calculates with them. Equivalent.

**Goals (all four, including worked examples)**
- **Components.** The worked examples agree: left 2 and up 3 give (-2,3), and (1,-2,4) has x-component 1, y-component -2 and z-component 4. The reverse reading of (3,-2), three right and two down, agrees. The goal image is the same: an arrow to (-2,3) with dashed guides. The lecture segments carry the same timestamps. Equivalent.
- **Displacement.** From (3,-2,5) to (1,4,2) the displacement is (-2,6,-3) in both editions, and the image shows the same triples. The reverse example (-3,2) ending at (4,-1) gives start (7,-3) in both: 4+3=7 and -1-2=-3. The check by adding the displacement back to the start appears in both. Equivalent.
- **Linear combination.** Both give 2(1,2)+(0,1)=(2,5). Both use (1,4)+c(3,-2) with 4-2c=0, so c=2, and the vector (7,0): 1+6=7 and 4-4=0. Both say to substitute into both components. The image is the same: the arrow doubled to (2,4) with (0,1) attached, ending at (2,5). Only the German image also writes out the calculation, which is not a content difference. The lecture segment 12:16.280–14:14.540 is the same. Equivalent.
- **Dot product.** Both give (2,-1)·(3,4)=6-4=2. Both give (3,2)·(t,-1)=10, so 3t-2=10 and t=4, with check 12-2=10. The image and the lecture segment 04:20.550–04:52.560 are the same. Equivalent.
- **Prior knowledge.** "None" in both, and the full prior-knowledge texts are empty in both. Equivalent.

**Closing task**
- **Item 1.** The data (4 down, 1 right), the x,y,z order, the earlier-to-later rule, the x-to-z move and the log entry (0,1,-1) are identical. Equivalent.
- **Item 2.** The points (2,0,-3) and (-1,4,-1), the return trip, and the displacement (5,-2,1) ending at (4,1,0) are identical. The requested justifications and the "show your calculation for the forward displacement and the start" instruction are identical. Equivalent.
- **Item 3.** p=(1,3,-2) and q=(2,-1,5), the expression 3p-2q, the per-component combination, the second-component condition for c, and the "value alone insufficient" rule are identical. Equivalent.
- **Item 4.** p·q as a sum of three products and p·(t,1,1)=6 are identical. Equivalent.
- **General grading paragraph.** Equivalent methods earn equal credit, a small slip costs at most 0.5 in its own step, follow-through credit holds, and a maintained misconception costs the dependent steps. There is no time limit. Identical.
- **Practice link.** Section 1.2 Problem 28, skipping Problem 23. Identical.

**Catalog and totals.** Both give 12 points, pass mark 10, and 3 points per area. Both state the 0.75 cap when evidence is missing. Equivalent.

**Model solution.** Every number matches.
- Item 1: (1,-4), (-1,0,1), and the move z to y that breaks the rule.
- Item 2: (-3,4,2), (3,-4,-2), and the start (-1,3,-1).
- Item 3: (3,9,-6), (4,-2,10), the difference (-1,11,-16), c=3 and (7,0,13).
- Item 4: -11, t+1=6 and t=5.

I recomputed these and they are correct in both editions. The general grading principle (zero scores, caps, shared caps, misconception rule) is equivalent.

**Scoring steps**
- `plane-components`: 1 point, sign slip costs 0.5, order-only answer unproven. Same in both.
- `space-components`: 1 point, sign slip 0.5, swapped roles give 0, a pure label swap costs 0.5 once. Same.
- `component-order`: 0.5 for the reading plus 0.5 for the judgement. The "last bin" alternative is accepted in both. The part-1 cap is 0.75 in both, with the same conditions: at least one arrow plus an interpretation naming source and destination. The same y-to-z misreading gives 0 for reading and judgement plus the cap. The same transcription exception costs 0.5 once with no cap. The same reduction order applies and the first 0.25 of each step is protected. Equivalent.
- `displacement-forward`: 1 point, isolated slip at most 0.5, all-start-minus-end is unproven, shared zero if the relationship is absent everywhere. Same.
- `displacement-reverse`: 1 point when justified, 0.5 when unjustified but the relationship is shown elsewhere, an unjustified vector never counts as a second application, and the checks are identical. Same.
- `displacement-start`: 1 point, check (-1,3,-1)+(5,-2,1)=(4,1,0) accepted, at least two applications needed, cap 0.75 and the order of reduction identical, slip at most 0.5. Same.
- `scale-vectors`: 0.5 for each multiple, six products accepted, shared zero without a combining setup. Same.
- `subtract-vectors`: 1 point, 0.5 for a setup in one component, 3p+2q gives 0 here and at most 0.75 for the item, transcription-slip exception. Same.
- `combination-weight`: 0.5 for the setup, 0.25 for c=3, 0.25 for the vector (0.5+0.25+0.25=1). The check 3+3(-1)=0, the arithmetic slip costing 0.25 and the 3+c=0 slip costing at most 0.5 are identical. The item-3 cap is 0.75 in both. Same.
- `coordinate-products`: products 2, -3, -10, slip at most 0.5, shared zero without a summation setup. Same.
- `dot-product-sum`: 1 point, 0.5 for an unevaluated sum, a bare total scores 0 and caps the item at 0.75. Same.
- `dot-product-unknown`: 0.5 for the setup plus 0.5 for t=5, check 5+3-2=6, slip rules and the item-4 cap of 0.75. Same.

**Indispensable performances.** All four have the same steps, partial points 0.75 and ceiling 9.75 of 12. Since 9+0.75=9.75, this is below the pass mark of 10 in both. The omitted-performance scenarios behave identically.

**Cards.** None in either edition.

## Divergences
None.

English edition: equivalent

