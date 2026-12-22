# Reading of the path · Auffrischung: Rechnen mit Vektoren

| | |
|---|---|
| Block | Auffrischung: Rechnen mit Vektoren (`0910a75b-c873-5463-9b31-4c2a291b3dba`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:5ce0293e1610bdc2994d7b93bf3c1756707a71cc236cda3c69430531d3d373d2` |
| priorKnowledgeSha256 | `sha256:4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of block 1, "Auffrischung: Rechnen mit Vektoren"

## 1. The path

**Big question:** "How do you describe arrows with numbers, and how do you calculate with them?" The block answers it in four steps. Goal 1 gives the description, and goals 2 to 4 are three operations on it. Goals 2, 3 and 4 each build only on goal 1, so their order among themselves is free.

**Goal 1, reading and writing components**
- **Teaches:** the ordered pair or triple of signed changes in x, y and z, read from an arrow drawn at the origin.
- **Carried by:** the example "2 left, 3 up gives (-2, 3)", the space example (1, -2, 4), and the goal image with dashed horizontal and vertical helper lines.
- **Generalization:** the general instruction comes first ("Lege die Reihenfolge der Achsen fest. Lies die Änderungen mit Vorzeichen ab"), and the examples follow. The step to the general method is explicit.
- **Reverse direction:** it is covered in the second paragraph. (3, -2) means 3 right and 2 down, and "die Reihenfolge der Achsen entscheidet, welcher Pfeil gemeint ist".
- **Learner can then:** convert verbal descriptions to tuples in 2D and 3D, and read a tuple back as an arrow. This includes a zero component, although no example has one.
- **Fit with item 1:** the closing task's third part of item 1 (what arrow does (-4, 1) stand for?) is exactly this reverse paragraph.

**Goal 2, displacement between two points**
- **Teaches:** end minus start, entry by entry, with the same coordinate order for both points. Start plus displacement gives end, so start = end − displacement. It also teaches a check by adding the displacement back to the start.
- **Carried by:** the worked example (3, -2, 5) → (1, 4, 2) = (-2, 6, -3), which includes subtracting a negative number. The backward example is 2D, and the image shows the 3D subtraction.
- **Generalization:** the rule is stated in general form ("an jeder Stelle") before the example, so the step is explicit.
- **Learner can then:** compute forward and backward displacements in 3D and verify them.
- **Not stated:** that swapping start and end reverses the sign of the displacement. It follows directly from the rule, but the card never says it.
- **Points versus arrows:** points and displacement vectors are both written as tuples. The card does not connect them (a point's coordinates are the components of the arrow from the origin). Goal 1's image mentions the point (-2, 3), so this is bridgeable.

**Goal 3, computing a linear combination**
- **Teaches:** multiply each vector by its coefficient, then add component by component. If one coefficient is missing, use a component condition to find it, then substitute into all components.
- **Carried by:** 2(1, 2) + (0, 1) = (2, 5), with the arrow-chaining image. The missing-coefficient case uses (1, 4) + c(3, -2), where 4 − 2c = 0 gives c = 2 and the vector is (7, 0).
- **Generalization:** the rule is stated in general form and the steps are explicit. The substitution step ("Setze den Wert in beide Komponenten ein") is stated, but the arithmetic 1 + 6 = 7 and 4 − 4 = 0 is not shown.
- **Not covered:** negative coefficients and vector subtraction such as 3p − 2q. Both examples use positive coefficients and addition. Componentwise subtraction exists in goal 2 (as subtraction of points), so the learner has the pieces.
- **Notation:** vectors are only ever written as tuples, never as named bold letters like **p**, **q**.

**Goal 4, computing a dot product**
- **Teaches:** multiply corresponding entries, add the products, and get a number. It also teaches solving for a missing entry by setting up a linear equation.
- **Carried by:** (2, -1)·(3, 4) = 6 − 4 = 2, and (3, 2)·(t, -1) = 10 gives 3t − 2 = 10, so t = 4, with a check.
- **Generalization:** explicit. The task's 3D case follows from "gleich viele Komponenten", though both examples are 2D.
- **Learner can then:** do the closing task's item 4, since the backward direction is practiced with a one-unknown linear equation, which is school mathematics.

**Order:** goal 1 first is clearly right. Goals 2 to 4 are independent, so their order neither helps nor hurts. Each of goals 2 to 4 contains one forward and one backward exercise, which mirrors the task's design. The linked practice (MIT problem set 1, section 1.2, problem 28, dot products in the plane) concerns only goal 4. I cannot assess its content from this packet, so I treat it as covering nothing for goals 1 to 3.

## 2. My solution to the closing task

### Item 1
- **Plane arrow:** 1 unit in +x and 4 units in −y give **(1, −4)**.
- **Space arrow:** 2 units in −x, y = 0 and 3 units in +z give **(−2, 0, 3)**.
- **The group member's (−4, 1):** the first entry is the x-change and the second is the y-change. So it is an arrow of 4 units to the left (negative x) and 1 unit up (positive y).
- **Why it differs:** the order of the axes is fixed as x, y. The correct arrow has x-component 1 (right) and y-component −4 (down). The proposed arrow has x-component −4 and y-component 1. The x-components 1 and −4 are different, so these are different arrows. The group member swapped the entries.

### Item 2
- **Forward displacement:** (2, 0, −3) → (−1, 4, −1) is end minus start:
  (−1 − 2, 4 − 0, −1 − (−3)) = **(−3, 4, 2)**.
- **Backward displacement:** (−1, 4, −1) → (2, 0, −3) is
  (2 − (−1), 0 − 4, −3 − (−1)) = **(3, −4, −2)**.
- **Why:** start and end swap roles, so each component becomes end − start with the order reversed, which flips every sign. Check using "start plus displacement equals end": (−1, 4, −1) + (3, −4, −2) = (2, 0, −3) ✓. The two displacements add to (0, 0, 0).
- **Start of (5, −2, 1) ending at (4, 1, 0):** start = end − displacement = (4 − 5, 1 − (−2), 0 − 1) = **(−1, 3, −1)**.
  Check: (−1 + 5, 3 + (−2), −1 + 1) = (4, 1, 0) ✓.

### Item 3
With **p** = (1, 3, −2) and **q** = (2, −1, 5):
- **3p** = (3, 9, −6).
- **2q** = (4, −2, 10).
- **3p − 2q** = (3 − 4, 9 − (−2), −6 − 10) = **(−1, 11, −16)**.
- **Finding c:** the second component of **p** + c**q** is 3 + c·(−1) = 3 − c. Setting 3 − c = 0 gives **c = 3**.
- **The vector:** **p** + 3**q** = (1 + 6, 3 − 3, −2 + 15) = **(7, 0, 13)**.
  Check: the second component is 0 ✓.

### Item 4
- **p·q:** the products are 1·2 = 2, 3·(−1) = −3 and (−2)·5 = −10. The sum is 2 − 3 − 10 = **−11**.
- **t:** **p**·(t, 1, 1) = 1·t + 3·1 + (−2)·1 = t + 3 − 2 = t + 1. Setting t + 1 = 6 gives **t = 5**.
  Check: 5 + 3 − 2 = 6 ✓.

### Methods
I used only methods from the path: component reading, entrywise subtraction, scaling and adding, the missing-coefficient method, and the dot product with a missing entry. I used no other method.

## 3. Gaps

No blocking gap. The minor ones are:

1. **Item 3, negative coefficient and vector subtraction (minor).** Goal 3 teaches only positive coefficients and addition. 3**p** − 2**q** needs a subtraction of vectors, or a coefficient of −2. Componentwise subtraction is available from goal 2, so a learner can probably bridge this.
2. **Item 3, named vectors in bold (minor).** The goals never name vectors with letters. The task uses **p**, **q** and "3**p**" (a scalar times a named vector). The meaning is easy to infer.
3. **Item 2, justification for the sign flip (minor).** Goal 2 does not say that reversing start and end reverses the signs. The learner has to derive it from the subtraction rule or from "start plus displacement equals end". Both are available, but the task asks for the argument in words, and no example practices writing such a justification.
4. **Item 4, 3D dot product (minor).** Both goal examples are 2D. The rule is stated for any equal number of components, so the extension is direct.
5. **Item 1, an arrow with a zero component (minor).** No example in goal 1 has a zero component (the space arrow has y = 0). The learner just writes 0 in that position.

## Call 2 · part A, the answer of call 1 and part B

# Review of block 1, "Auffrischung: Rechnen mit Vektoren", with part B

## 1. Comparison with the official solution

My first solution agrees with the official one in every result:

| Item | Mine | Official |
|---|---|---|
| 1 | $(1,-4)$, $(-2,0,3)$, $(-4,1)$ is 4 left and 1 up | same |
| 2 | $(-3,4,2)$, $(3,-4,-2)$, start $(-1,3,-1)$ | same |
| 3 | $3\mathbf p=(3,9,-6)$, $2\mathbf q=(4,-2,10)$, difference $(-1,11,-16)$, $c=3$, vector $(7,0,13)$ | same |
| 4 | $-11$, $t=5$ | same |

I rechecked the official arithmetic and found no mathematical error. The second component of $\mathbf p+c\mathbf q$ is $3-c$, and $\mathbf p+3\mathbf q=(1+6,\,3-3,\,-2+15)=(7,0,13)$. The task text and the 12 steps line up: each item has three steps, and the task says each area contributes three points.

The model solution is shorter than mine in two places. It justifies the reverse displacement only by the swapped roles, and it argues the order point only through the fixed axis order. Both are acceptable, and mine contains both arguments.

The problems are in how the steps are worded, not in the mathematics. They are listed in section 3.

## 2. My grade

| Step | Points |
|---|---|
| `plane-components` | 1 |
| `space-components` | 1 |
| `component-order` (both directions and the fixed order x, y are named) | 1 |
| `displacement-forward` | 1 |
| `displacement-reverse` (justified by the swapped roles and checked by start plus displacement) | 1 |
| `displacement-start` | 1 |
| `scale-vectors` | 1 |
| `subtract-vectors` | 1 |
| `combination-weight` | 1 |
| `coordinate-products` | 1 |
| `dot-product-sum` | 1 |
| `dot-product-unknown` | 1 |
| **Total** | **12 / 12** |

A learner who followed the path and worked as I did passes. The solution used only taught methods, apart from the negative-coefficient and vector-subtraction bridge discussed below.

## 3. Fair grading

**(a) Other correct methods.**
- **Item 3 with coefficient −2.** Goal 3 teaches "multiply by the coefficient, then add". A learner who follows that route writes $3\mathbf p+(-2)\mathbf q=(3,9,-6)+(-4,2,-10)=(-1,11,-16)$. This is correct and is exactly the taught route.
  - The step `scale-vectors` demands $2\mathbf q=(4,-2,10)$, so a strict grader could deny that point.
  - The step `subtract-vectors` demands subtracting the self-stated $2\mathbf q$ from $3\mathbf p$, so it could be denied too.
  - The task text itself says "beide mit einem Skalar multiplizierten Vektoren und die komponentenweise Subtraktion". A learner who reads it literally is fine, and one who follows goal 3 is at risk.
- **Item 1, reason for a different arrow.** `component-order` requires "die feste Reihenfolge der Achsen" as the reason. A learner who correctly describes $(-4,1)$ as 4 left and 1 up, contrasts it with the intended 1 right and 4 down, and concludes the arrows differ, never names the axis order. A literal grader could withhold the point, although this is a fair argument.
- **Item 2, reverse displacement.**
  - The step is scored against the opposite of the learner's own forward vector. The step text, however, asks for $(3,-4,-2)$. The two readings diverge when the forward step is wrong and the reverse is computed independently and correctly.
  - It is also unclear whether a direct recomputation as "end minus start" counts as the demanded justification, since the step says "gleich auf welchem Weg".
- **Items 2 and 4.** Start by "end minus displacement" or by a component equation, and $t+3-2=6$ with or without simplifying to $t+1$, are both covered by the wording.

**(b) Small errors.**
- The rule works well. A slip in a clearly sound method costs at most 0.5, once per error, and follow-on errors cost nothing.
- The steps are also built so errors do not cascade. `subtract-vectors` is scored against the learner's own $3\mathbf p$ and $2\mathbf q$, `dot-product-sum` against the learner's own products, and `displacement-reverse` against the learner's own forward vector.
- The pass mark of 10 leaves room for two lost points.
- One asked result has no point at all: the vector $(7,0,13)$ in `combination-weight`. The step even says errors in its other components are not deducted.
- The rule text is attached to `plane-components` as a heading, followed by "Für diesen Schritt". It reads like a leftover of the layout.

**(c) Omitting an indispensable performance.**
- Each of the four performances has three steps and partial points 0, so omitting one entirely caps the script at 9, below the pass mark of 10. Each of the four goals has such a performance, so every goal is covered.
- The performances combine forward and backward directions. The pass mark still allows a script to skip the backward parts of two skills. For example, leaving out `displacement-start` and `dot-product-unknown` gives 10 and a pass.
- The task text advertises "jede Fertigkeit einmal in umgekehrter Richtung". This is a design choice, but it means the reverse direction is not required for every skill.

## 4. Gaps again

- **Item 3.**
  - Negative coefficient and vector subtraction. Goal 3 teaches only positive coefficients and addition. Part B uses a separate $2\mathbf q$ and a subtraction of vectors. A learner can bridge this via goal 2's componentwise subtraction or via the coefficient −2, but part B shows the rubric prefers only one of these routes. I now treat this as a fix, not a minor gap.
  - Named bold vectors $\mathbf p$, $\mathbf q$ and "$3\mathbf p$" are never introduced. This is inferable from the task text and stays minor.
- **Item 2.** The written justification ("begründe") is not practiced anywhere. Part B accepts any route, and the sign flip follows from "end minus start". It stays minor.
- **Item 4.** Both goal examples are 2D and have one unknown in a single term. Item 4 asks for a 3D product and collecting constants ($t+3-2$). This is school algebra and a direct extension, and it stays minor.
- **Zero component.** Part B's `space-components` states "einschließlich der Null" explicitly, which settles my earlier worry. I no longer list it as a gap.
- **New from part B.**
  - The only linked practice (MIT 1.2, problem 28) concerns goal 4. Goals 1 to 3 have no practice link in the packet.
  - Nothing in the official solution or rubric needs a method the path does not teach beyond the points above.

## 5. Cards

The block has no cards, so there is nothing to check for correctness or consistency with the path.

## Findings
- **fix** · `subtract-vectors` / `scale-vectors` (item 3) · The taught route is coefficient −2 (multiply, then add), which yields $(-4,2,-10)$ and never $2\mathbf q=(4,-2,10)$. A step-literal grader may deny both points. The vector subtraction used in the official solution is also not taught in goal 3 and is bridged only through goal 2. Accept $3\mathbf p+(-2)\mathbf q$ explicitly.
- **fix** · `combination-weight` (item 3) · The task asks for the vector $\mathbf p+c\mathbf q$, but the step gives it no point and does not deduct errors in it, so an asked result is unscored. Either award it a point or remove it from the task.
- **fix** · `component-order` (item 1) · The point requires naming the fixed axis order as the reason. A learner who describes both arrows correctly and shows that the components differ would lose it. State that any correct comparison of the components or directions of the two arrows counts.
- **fix** · `displacement-reverse` (item 2) · The step text asks for $(3,-4,-2)$ but the score uses the opposite of the learner's own forward vector. It is also unclear whether a recomputation by "end minus start" counts as a justification. State which reading governs and what the minimal justification is.
- **note** · `plane-components` · The error rule is placed inside this step with "Für diesen Schritt", which reads like a layout leftover. Move it to a general heading.
- **note** · general (pass mark) · Two points may be lost, so both backward questions (`displacement-start`, `dot-product-unknown`) can be skipped and the learner still passes. Consider requiring the backward direction in each skill.
- **note** · item 3 · The names $\mathbf p$, $\mathbf q$ in bold and "$3\mathbf p$" are not introduced in any goal.
- **note** · item 2 · Writing a justification is asked in the task but never practiced in a goal.
- **note** · item 4 · The goal examples are 2D with one unknown in a single term. The task uses 3D with constants to collect.
- **note** · general (practice) · The only linked practice covers goal 4. Goals 1 to 3 have none.
- **note** · cards · The block has no cards, so there is no retrieval practice and nothing to verify.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared the following items between the two editions and found them identical in content:
- **Part A:**
  - The big question and all four goal texts, including every worked example and its numbers.
  - The goal images, the lecture segments and timestamps, the closing task (items 1–4, the 10 of 12 pass mark, three points per skill) and the linked practice.
- **Part B:**
  - The model solution, including every vector and value, such as (1,−4), (−2,0,3), (−3,4,2), (3,−4,−2), (−1,3,−1), (−1,11,−16), c=3, (7,0,13), −11 and t=5.
  - The scoring steps, with the same points, criteria and follow-through rules, and the four indispensable performances with the same steps, partial points and ceilings.
  - Both editions list no cards.

One wording difference does not change what a learner does or how they are graded. The goal image "Die skalierten Pfeile addieren" / "Add the scaled arrows" spells out the calculation 2·(1,2)+(0,1)=(2,5) in German, while the English text names the endpoint (2,5). Both describe the same picture.

English edition: equivalent
