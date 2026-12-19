# Reading of the path · Vier Arten, Matrizen zu multiplizieren

| | |
|---|---|
| Block | Vier Arten, Matrizen zu multiplizieren (`d0e61447-a6e7-5baa-b0a4-9265bbaee0e1`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:8ffffc20a8e359dda1ee9c316168312ddca9a25adf76649238fe3c332c2e4b52` |
| priorKnowledgeSha256 | `sha256:166e125c687a83ff9ed76eece954134901146cdd47e666bba32371d21b5886e2` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of the block "Vier Arten, Matrizen zu multiplizieren"

I checked every worked example in the goal texts and comics, and all of them are arithmetically correct.

## 1. The path

**Big question.** "Why do four different routes give the same product?" The path has no single place that answers it. Goals 1 to 4 each present one route. The only general argument is one sentence in goal 3: every route adds the same numbers $a_{ik}b_{kj}$ and only groups them differently. This is shown on one $2\times2$ example. No goal collects the four routes at the end.

**Goal 1: entry by entry.**
- **Carried by:** the formula $c_{ij}=\sum_k a_{ik}b_{kj}$, the format rule $(m\times n)(n\times p)=(m\times p)$, the example $c_{23}=4+0-2=2$, and the comic ($c_{22}=18$ in a $3\times2$ times $2\times2$ product).
- **Afterwards:** the learner can decide whether $AB$ is defined, give its format, and compute any entry. The backward case "$6-2s=10 \Rightarrow s=-2$" is also covered.
- **Example to method:** explicit, with a formula and a rule in words.
- **Order:** this is the natural entry point. It builds on "Matrix mal Vektor" and "Skalarprodukt", and all later goals build directly on it.

**Goal 2: columns and rows.**
- **Carried by:** the statements "column $j$ of $AB$ = $A\cdot$ column $j$ of $B$" and "row $i$ of $AB$ = row $i$ of $A\cdot B$", with the $2\times2$ example. The extra example $\mathbf b_1-2\mathbf b_2\mapsto A\mathbf b_1-2A\mathbf b_2$ is the one the task needs.
- **Afterwards:** the learner can write columns and rows of $AB$ as linear combinations, and build a new product column from known ones by combining weights.
- **Example to method:** the general statement is given in words and then illustrated once. It is not derived from the entry formula. For columns this follows easily from the prior goal "Matrix mal Vektor".
- **Gap in preparation:** the row version (row vector times matrix) has no counterpart in the prior knowledge. It is taught only by statement and one example.
- **Order:** good. It follows directly on goal 1 and uses the same example matrices, which the next goal reuses.

**Goal 3: columns times rows.**
- **Carried by:** the dyadic format $(m\times1)(1\times p)=m\times p$, the entry rule, the sum $\sum_k(\text{col}_k A)(\text{row}_k B)$, and the example with two layers.
- **Afterwards:** the learner can form a column-times-row product and sum the layers to get $AB$. Given a matrix, the learner can recognise whether it is a single column times a row and, if so, find the factors. The reverse direction is taught only by the example $(3,-6),(0,0),(-1,2)$ with direction $(1,-2)$, plus the counterexample $(-1,3)$.
- **Example to method:** the forward sum is stated generally. The reverse method is never stated as a rule, only shown on one example. The learner has to extract "all columns are multiples of one column" from the example and from the sentence "every column is a multiple of the column".
- **Order:** the order helps. The "multiples of one column or row" idea from goal 2 is reused here.

**Goal 4: blocks.**
- **Carried by:** the $2\times2$ block formula, the $3\times3$ example $M^2$ with a $2+1$ partition, and the unknown-block example $D\mathbf y+\mathbf v=\mathbf 0\Rightarrow\mathbf y=(-1,1)$.
- **Afterwards:** the learner can partition conformably, multiply blockwise keeping the order, use identity and zero blocks, and solve a block equation for an unknown block.
- **Example to method:** the formula is explicit. The condition "column cut of the left factor = row cut of the right factor" is explicit.
- **Order:** it is declared to build only on goal 1. Task 4 in fact also benefits from goal 2 (see the solution of 4d). The goal sits last and is not tied back to the big question.

## 2. My solution

$A=\begin{bmatrix}1&3&0\\-2&1&1\end{bmatrix}$ ($2\times3$), $B=\begin{bmatrix}2&-1\\0&1\\1&4\end{bmatrix}$ ($3\times2$).

### Task 1

- **Formats:** $AB$ is $(2\times3)(3\times2)=2\times2$. $BA$ is $(3\times2)(2\times3)=3\times3$.
- **Entry (2,1) of $AB$:** row 2 of $A$ is $(-2,1,1)$ and column 1 of $B$ is $(2,0,1)$. The entry is $-4+0+1=-3$.
- **Entry (3,3) of $BA$:** row 3 of $B$ is $(1,4)$ and column 3 of $A$ is $(0,1)$. The entry is $0+4=4$.
- **Parameter $t$:** row 2 of $A$ becomes $(t,1,1)$. Column 2 of $B$ is $(-1,1,4)$. The entry (2,2) is $-t+1+4=5-t$. Setting $5-t=0$ gives $t=5$. Check: $-5+1+4=0$.

I also computed all of $AB=\begin{bmatrix}2&2\\-3&7\end{bmatrix}$ and $BA=\begin{bmatrix}4&5&-1\\-2&1&1\\-7&7&4\end{bmatrix}$ as a check.

### Task 2

- **Column 2 of $AB$:** column 2 of $B$ is $(-1,1,4)$, so the coefficients are $-1,\,1,\,4$.
  $-1(1,-2)+1(3,1)+4(0,1)=(-1,2)+(3,1)+(0,4)=(2,7)$.
  This matches column 2 of $AB$.
- **Row 1 of $AB$:** row 1 of $A$ is $(1,3,0)$, so the coefficients are $1,3,0$.
  $1\,[2\ \,-1]+3\,[0\ \,1]+0\,[1\ \,4]=[2\ \,2]$.
  This matches row 1 of $AB$.
- **The column $\mathbf w$:** take $\mathbf w=\mathbf b_1+\mathbf b_2=(2,0,1)+(-1,1,4)=(1,1,5)$.
  Check: $A\mathbf w=(1+3,\,-2+1+5)=(4,4)$. The sum of the first two columns of $AB$ is $(2,-3)+(2,7)=(4,4)$. ✓
- **One-sentence reason:** a product column is $A$ times the corresponding column of $B$, so weights $\mathbf b_1+\mathbf b_2$ give $A\mathbf b_1+A\mathbf b_2$, which is the sum of the first two product columns. This is the path's $\mathbf b_1-2\mathbf b_2$ example with different weights.
- **Method note:** I would not solve $A\mathbf w=(4,4)$ directly (two equations, three unknowns). The path teaches no method for that, but the combination idea replaces it.

### Task 3

- **Sum of three layers:**
  - column 1 times row 1: $(1,-2)[2\ \,-1]=\begin{bmatrix}2&-1\\-4&2\end{bmatrix}$
  - column 2 times row 2: $(3,1)[0\ \,1]=\begin{bmatrix}0&3\\0&1\end{bmatrix}$
  - column 3 times row 3: $(0,1)[1\ \,4]=\begin{bmatrix}0&0\\1&4\end{bmatrix}$
  - Sum: $\begin{bmatrix}2&2\\-3&7\end{bmatrix}=AB$. ✓
- **Factors of $\begin{bmatrix}10&-5&20\\-4&2&-8\end{bmatrix}$:** take the direction $(5,-2)$. The weights are $2,-1,4$, since $2(5,-2)=(10,-4)$, $-1(5,-2)=(-5,2)$ and $4(5,-2)=(20,-8)$. So the column is $(5,-2)$ and the row is $[2\ \,-1\ \,4]$.
  Using the first column $(10,-4)$ as the direction instead gives the row $[1\ \,-\tfrac12\ \,2]$. That works too, but with fractions.
- **$\begin{bmatrix}2&1\\6&4\end{bmatrix}$:** in a column-times-row product every column is a multiple of one column. Column 2 would have to be $\tfrac12(2,6)=(1,3)$, but it is $(1,4)$. This is the same mechanism as the $(-1,3)$ counterexample in goal 3.

### Task 4

- **Partition:** $M=\begin{bmatrix}P&Q\\0&I\end{bmatrix}$ with
  - $P=\begin{bmatrix}0&1\\1&0\end{bmatrix}$,
  - $Q=\begin{bmatrix}2&1\\0&3\end{bmatrix}$,
  - the $2\times2$ zero block $0$,
  - $I=\begin{bmatrix}1&0\\0&1\end{bmatrix}$.
- **$M^2$ blockwise:** $M^2=\begin{bmatrix}P^2&PQ+QI\\0&I\end{bmatrix}$.
  - $P^2=I$.
  - $PQ=\begin{bmatrix}0&3\\2&1\end{bmatrix}$. By entries: the first row of $P$ is $(0,1)$, so it picks row 2 of $Q$.
  - $PQ+Q=\begin{bmatrix}2&4\\2&4\end{bmatrix}$.
  - $M^2=\begin{bmatrix}1&0&2&4\\0&1&2&4\\0&0&1&0\\0&0&0&1\end{bmatrix}$.
- **Check by rows:** row 1 of $M^2$ is $0\cdot r_1+1\cdot r_2+2\cdot r_3+1\cdot r_4=(1,0,2,4)$. Row 2 is $r_1+3r_4=(0,1,2,4)$. ✓
- **Block $Y$:** the block product is $M\begin{bmatrix}P&Y\\0&I\end{bmatrix}=\begin{bmatrix}P^2&PY+Q\\0&I\end{bmatrix}$.
  - Top left: $P^2=I$ ✓.
  - Top right: we need $PY=-Q$.
  - Row 1 of $PY$ is $(0,1)\cdot Y$, which is row 2 of $Y$. Row 2 of $PY$ is row 1 of $Y$.
  - So row 2 of $Y$ is $-(2,1)=(-2,-1)$, and row 1 of $Y$ is $-(0,3)=(0,-3)$.
  - $Y=\begin{bmatrix}0&-3\\-2&-1\end{bmatrix}$.
- **Check blockwise:** $PY=\begin{bmatrix}-2&-1\\0&-3\end{bmatrix}=-Q$, so $PY+Q=0$. The bottom blocks are $0\cdot P+I\cdot0=0$ and $0\cdot Y+I\cdot I=I$. The result is $I_4$. ✓
- **Other methods:** I would naturally write $Y=-P^{-1}Q=-PQ$. That needs inverses and associativity, which this path does not teach. The row-picking argument above, based on goal 2 and the prior goal "Matrix mal Vektor", is the equivalent route the path supports.

## 3. Gaps

1. **Goal 2 and task 2 (row of $AB$).** Row vector times matrix as a combination of the rows of $B$ is assumed to be a known operation. No prior goal develops it. It is stated and shown on one example, so a learner can bridge it. **Minor.**
2. **Goal 3 and task 3 (matrix addition).** Summing matrices (also $PQ+Q$ in task 4) is used but never defined in any listed goal. The worked examples show it entrywise. **Minor.**
3. **Task 3, factorisation.** The criterion "all columns are multiples of one column" is shown only through the example and counterexample, not stated as a rule. A learner can extract it from goal 3's sentence "jede Spalte ein Vielfaches". **Minor.**
4. **Task 4, block $Y$.**
   - The unknown is a $2\times2$ matrix, but the goal 4 example solves only for a column, and for a diagonal $D$. The task needs a non-diagonal $P$ (a row swap) and a matrix equation $PY=-Q$ with a negated block.
   - The step "$PY=-Q$, solve column by column or row by row" is supported only indirectly, by goal 2. Goal 4 does not list goal 2 as a basis.
   - A learner who reaches for inverses finds nothing in the path. **Minor.**
5. **Task 4 (zero block).** That a zero block times any block gives a zero block, and that the zero block must be $2\times2$, is not stated. It follows from the entry definition. **Minor.**
6. **Big question.** This is a structural weakness, not a task gap. The claim that all routes agree is never demonstrated generally. It rests on one sentence in goal 3, and goal 4 is not linked to it.

No blocking gap: every item of the closing task can be solved with methods from this block and the listed prior knowledge.

## Call 2 · part A, the answer of call 1 and part B

# Second-step review: "Vier Arten, Matrizen zu multiplizieren"

## 1. Comparison with the official solution

I recomputed everything: $AB=\begin{bmatrix}2&2\\-3&7\end{bmatrix}$, $BA=\begin{bmatrix}4&5&-1\\-2&1&1\\-7&7&4\end{bmatrix}$, and $Y=-PQ$. I found no mathematical error in Part B.

| Item | Official | Mine | Verdict |
|---|---|---|---|
| Formats | $2\times2$, $3\times3$ | same | agree |
| $(AB)_{21}$, $(BA)_{33}$ | $-3$, $4$ | same | agree |
| $t$ | $5-t=0$, so $t=5$ | same | agree |
| Column 2 of $AB$ | $-1,1,4$, giving $(2,7)$ | same | agree |
| Row 1 of $AB$ | $1,3,0$, giving $[2\ 2]$ | same | agree |
| $\mathbf w$ | $(1,1,5)$, any $\mathbf w$ with $A\mathbf w=(4,4)$ | $(1,1,5)$ | agree. $(4,0,12)$ also works: $A(4,0,12)=(4,4)$. |
| Three layers and their sum | same | same | agree |
| Factorisation | $(5,-2)\cdot[2\ -1\ 4]$ | same, plus the variant $(10,-4)\cdot[1\ -\tfrac12\ 2]$ | agree, and the rubric accepts the variant |
| Non-factorable matrix | $3\cdot$row 1 $=[6\ 3]\neq$ row 2 | column 2 would have to be $(1,3)$ | equivalent |
| Blocks and $M^2$ | $P,Q,0,I$; $M^2$ as I have it | same | agree |
| $Y$ | $-PQ=\begin{bmatrix}0&-3\\-2&-1\end{bmatrix}$ | same, derived by row-picking | agree |

Two differences in the route. The official check $PY+Q=-P^2Q+Q$ uses associativity, which the path does not teach, whereas my check works through entries and row swaps. The official reason in task 2 cites the distributive law, whereas I used the combination reading from goal 2. Both of my routes are accepted by the rubric.

The rubric fits the task text:
- Every requested result carries a step.
- The weights add up to 16 (4 + 4 + 4 + 4).
- The four ceilings are arithmetically right: 12.5, 12, 12, 12.5.

## 2. My grade

| Step | Points |
|---|---|
| `product-shapes` | 0.5 |
| `product-entry-ab` | 1 |
| `product-entry-ba` | 1 |
| `product-entry-backward` | 1.5 |
| `by-columns-combination` | 1 |
| `by-rows-combination` | 1 |
| `by-columns-construction` | 1 |
| `by-columns-reason` | 1 |
| `outer-terms` | 1 |
| `outer-sum` | 1 |
| `outer-factor` | 1 |
| `outer-reason` | 1 |
| `blocks-cut` | 0.5 |
| `blocks-square` | 1.5 (a strict grader may dock 0.5, because I did not write out $0\cdot P+I\cdot0$ and $0\cdot Q+I\cdot I$ in the $M^2$ step) |
| `blocks-values` | 1 |
| `blocks-backward` | 1 |

**Total: 16, or 15.5 on the strictest reading. This passes (13 needed).** A learner who followed the path and worked like me passes.

## 3. Fair grading

**(a) Other correct methods.**
- **Task 1:** Fine.
- **Task 2, $\mathbf w$:** Solving $A\mathbf w=(4,4)$ directly is accepted ("jedes $\mathbf w$").
- **Task 3, factors:** Any scaled pair is accepted.
- **Task 3, non-factorability:** Column-wise, row-wise or the cross-product argument ($2\cdot4\neq1\cdot6$) all fall under "gleichwertige Begründung".
- **Task 4, $M^2$:** Entry-by-entry computation of $M^2$ loses `blocks-values` and `blocks-square`, and that is intended because the task says "blockweise".
- **Task 4, $Y$:** Solving through entries of $PY$ is explicitly accepted.
- **Small penalty risks:**
  - `by-rows-combination` says "Koeffizienten 1, 3 und 0". A script that writes only the nonzero terms could be docked.
  - A learner who writes $Y=-P^{-1}Q$ uses an untaught tool. The rubric does not forbid it, but it does not mention it either.

**(b) Small errors.** One slip costs at most 0.5 and follow-on errors are carried forward through "mit den früheren Werten". This is fair and explicit. The phrase "genau einmal" is ambiguous (see findings).

**(c) Can a script pass without an indispensable performance?**
- No. Each of the four performances is worth 3.5 to 4 points, so omitting one entirely gives at most 12 to 12.5, below 13.
- Each of the four goals has such a performance.
- Slack of 3 points lets a script skip parts of a performance. For example, skipping `by-columns-construction`, `by-columns-reason` and `outer-reason` still reaches 13. The distinctive "build a new input column" skill of goal 2 can therefore be dropped.
- `product-shapes` and `blocks-cut` (0.5 each) belong to no performance. That is harmless.

## 4. Gaps again

Part B changes my gap list as follows.
- **Gap 1 (row vector times matrix):** The rubric requires only what goal 2 states. It stays minor.
- **Gap 2 (matrix addition):** It now also covers the negation $-Q$ and the sum $PQ+Q$ in the rubric. Both are shown only by example and stay baseline.
- **Gap 4 (block $Y$):** The rubric accepts the entry route, so this is no longer a risk to grading. The row-swap fact for $P$ comes from goal 2, while goal 4 declares dependence only on goal 1.
- **Gap 6 (big question):** It stays. Neither the rubric nor the cards assess or state why the routes agree.
- **New (model solution only):**
  - Associativity ($-P^2Q$) is used in the official check.
  - The distributive law is cited in the official reason.
  - Determinants appear as an alternative.
  - None is required by a step.
- **New:** The closing task never tests the "undefined product" decision from goal 1, because both $AB$ and $BA$ are defined.

Nothing blocks a learner who has only the stated prior knowledge.

## 5. Cards

All four cards are mathematically correct and consistent with the goal texts.
- Card 4 matches the path: block widths on the left equal block heights on the right, with the left factor kept on the left.
- Coverage is thin. There is no card for the entry formula as a dot product, for the row version of goal 2, or for the test that a column-times-row matrix has rows (and columns) that are multiples of one vector. Task 3 tests that last test.

## Findings

- **fix** · general (scoring rule on small errors) · "genau einmal" is ambiguous: it could mean once per script, once per step, or once per independent slip. The rule is also attached only to the text of `product-shapes` rather than stated as a general rule, so a grader may overlook it for other steps.
- **note** · `by-rows-combination` · The step text names the coefficients "1, 3 und 0". It should say that a script listing only the nonzero terms is fully correct.
- **note** · `by-columns-construction` · With a pass mark of 13 a script can skip the construction of $\mathbf w$, its reason and `outer-reason` and still pass. The goal-2 skill of building a new product column is therefore not strictly required.
- **note** · `by-columns-reason` · The model solution justifies the reason with the "Distributivgesetz", which the path does not teach. The path teaches the combination reading, and the step text accepts that.
- **note** · `blocks-backward` · The model solution's check $PY+Q=-P^2Q+Q$ uses associativity, which comes later in the course. The step accepts the entry route, but the model check should be written with row swaps or entries.
- **note** · Goal "Matrizen blockweise multiplizieren" · Task 4 needs the fact that left-multiplication by $P$ swaps rows (from goal 2), but goal 4 lists only goal 1 as a basis. The model solution states the fact without derivation.
- **note** · general (matrix sum and negative) · The task and rubric use $PQ+Q$ and $-Q$. Matrix addition and the scalar multiple of a matrix are shown only in a goal-3 example and are never defined.
- **note** · `product-shapes` · The closing task never asks for an undefined product, so the goal-1 skill "decide whether $AB$ is defined" is only exercised trivially.
- **note** · Task 2 · "nenne die Koeffizienten und berechne sie" is ambiguous: "sie" could mean the coefficients (which are just read off) or the combination.
- **note** · general (big question) · No goal, rubric step or card answers or assesses why the four routes give the same product. The only argument is one sentence in goal 3.
- **note** · card (set of four) · No card for the entry formula, the row version of goal 2, or the recognition test for a column-times-row matrix. Card 3 omits the $(m\times1)(1\times p)=m\times p$ format.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I checked both editions item by item and found no difference in content:
- **Worked examples and numbers:** all agree, including the comic matrices and the product $C$, the $s=-2$ and $(−1,3)$ examples, the $(2,-7)$ and $(-12,13)$ column construction, the $\mathbf{y}=(-1,1)$ block, $M^2$, and the lecture time ranges.
- **Closing task:** items 1–4 use the same matrices and ask for the same things, and the pass mark is 13 of 16 in both.
- **Model solution:** the values agree: $-3$, $4$, $t=5$, $(2,7)$, $[2\ 2]$, $\mathbf{w}=(1,1,5)$, $(5,-2)\cdot[2\ {-1}\ 4]$, $PQ$, $M^2$ and $Y$.
- **Scoring steps:** all 15 steps have the same ids, point values (0.5, 1, 1, 1.5, … 0.5, 1.5, 1, 1), criteria, partial-credit rules and follow-through rules.
- **Indispensable performances:** both lists have the same steps, partial points and ceilings (12.5, 12, 12, 12.5).
- **Cards:** all four cards say the same on front and back.

English edition: equivalent
