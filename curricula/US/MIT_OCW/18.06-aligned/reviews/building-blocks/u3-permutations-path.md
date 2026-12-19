# Reading of the path · Transponierte, Permutationen und Symmetrie

| | |
|---|---|
| Block | Transponierte, Permutationen und Symmetrie (`502ed605-a898-56e5-9f81-c4e0222622d4`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:4cdd9dc3a06ea63bbe175105d17adea420be6dcb2deee829b31c97c361fa84df` |
| priorKnowledgeSha256 | `sha256:7e3524e57afb8794e586f5b04d66739ec0b578e986958839b7f54271138b2444` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Three calls without tools, each in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). Call 1 gave part A of `app/scripts/buildingBlockPacket.ts` (what the learner has, course texts in German, with the full texts of the prior knowledge as an appendix) and asked for the path goal by goal, a complete solution of the closing task and every gap. Call 2 gave part A with the same appendix, the answer of call 1 and part B (model solution, scoring, indispensable performances, cards) and asked for the comparison, a grade of the reader's own solution, fair grading, findings labelled blocking, fix or note, and a verdict. Call 3 gave parts A and B of the German edition (`--lang de`) and of the English edition (`--lang en`), each without the list of prior knowledge, whose goals belong to earlier blocks, and asked for every divergence in content (meaning, numbers, formulas, conditions, scoring, what is asked), not style. |

The reader's answers follow unedited.

## Call 1 · part A

# Review of building block 7: Transponierte, Permutationen und Symmetrie

## 1. The path

**Big question.** What changes when rows are swapped or turned into columns, and when does nothing change? The four goals answer this in turn: the transpose, permutations, swaps inside elimination, and the case where the transpose changes nothing.

**Goal 1: transposing products and inverses.**
- It teaches the definition $(A^T)_{ij}=A_{ji}$, the format change $m\times n\to n\times m$, the rule $(AB)^T=B^TA^T$, and $(A^{-1})^T=(A^T)^{-1}$.
- The explanation is an entry argument: entry $(i,j)$ of $(AB)^T$ is row $j$ of $A$ times column $i$ of $B$. This equals row $i$ of $B^T$ times column $j$ of $A^T$.
- The worked example with $S,T$ checks entry $(1,2)$. The comic adds the format argument ($3\times2$ times $2\times4$) and a numeric counter-example, $S^TT^T\neq(ST)^T$.
- The inverse rule comes from transposing $AA^{-1}=I$.
- Afterwards the learner can transpose, give formats, check an entry two ways, and write down $(M^T)^{-1}$.
- The step from example to general rule is explicit. The entry argument is general, and the example only illustrates it.
- Order: this goal is first and everything else uses it, so the order helps.

**Goal 2: permutation matrices.**
- It teaches that $P$ is $I$ with reordered rows, that $PA$ reorders rows and $AP$ reorders columns, that $P^{-1}=P^T$, and that there are $n!$ such matrices.
- The carrying example is the $4\times4$ $P$ with row order 2,4,1,3. The text reads the row order of $PA$ and, separately, the column order of $AP$ (3,1,4,2) from the rows in which the columns of $P$ have their 1.
- $P^{-1}=P^T$ follows from "different columns have their 1 in different rows, so $P^TP=I$".
- The count is shown by fixing one row and distributing three, giving $3\cdot2\cdot1$.
- Afterwards the learner can build $P$ from a row order, read off the column order of $AP$, invert $P$, and count.
- The step to the general rule is mostly explicit. The row rule is stated generally. The column rule appears only as the worked reading for one $P$, so the learner must generalise it. The text also does not say outright that the column order differs from the row order, although the example numbers show it.
- Order: it needs goal 1 for $P^T$ and the prior goal on row and column products. The order helps.

**Goal 3: $PA=LU$.**
- It teaches that a 0 pivot with a nonzero entry below calls for a swap, that swaps can arise during elimination, that the swaps are tracked and collected in $P$, and that the rows are reordered in advance. Then $PA$ eliminates without swaps and the prior $LU$ goal applies.
- Example 1 has a 0 in the first pivot place and one swap, with the full factorisation shown.
- Example 2 ($B$) has a late swap: the multipliers $2,-1$ are reordered to $-1,2$, and $PB$ has rows 1,3,2. The product is given for checking.
- Afterwards the learner can factor a matrix with one swap, early or late.
- The general method is stated in words. Example 2 is terse: it does not say why the earlier multipliers travel with the rows. The learner can bypass this by re-eliminating $PB$.
- No example has two successive swaps whose labels must be composed.
- Order: it needs goal 2 and the prior $LU$ goal, so the order helps.

**Goal 4: symmetric matrices.**
- It teaches $A^T=A$ and $A_{ij}=A_{ji}$, the proof $(R^TR)^T=R^T(R^T)^T=R^TR$, and entry $(i,j)$ of $R^TR$ as the dot product of columns $i$ and $j$. It also covers $RR^T$ and the symmetry of $A^{-1}$.
- The examples are $R^TR=\begin{bmatrix}2&-1\\-1&14\end{bmatrix}$ and the parametrised $S^TS$ with $s=2$ giving a diagonal matrix.
- Afterwards the learner can test symmetry, compute $R^TR$ with a parameter, and prove symmetry in one line.
- The step from example to general proof is explicit, with both the algebraic and the dot-product argument.
- Order: it depends only on goal 1. It could come earlier, but placing it last is harmless.

## 2. My solution

**Item 1.**
- $A$ is $3\times2$ and $B$ is $2\times3$. So $A^T$ is $2\times3$ and $B^T$ is $3\times2$.
- $A^TB^T$ is $(2\times3)(3\times2)=2\times2$.
- $B^TA^T$ is $(3\times2)(2\times3)=3\times3$.
- $AB$ is $3\times3$, so $(AB)^T$ is $3\times3$. Only $B^TA^T$ can equal $(AB)^T$.
- Computing $AB$:
  - Row 1: $(2-3,\ 0-1,\ -4-1)=(-1,-1,-5)$.
  - Row 2: $(9,3,3)$.
  - Row 3: $(1+12,\ 4,\ -2+4)=(13,4,2)$.
- Entry $(1,3)$ of $(AB)^T$ is entry $(3,1)$ of $AB$, which is $13$.
- From the transposes: row 1 of $B^T$ is $(1,3)$ and column 3 of $A^T$ is $(1,4)$. The dot product is $1+12=13$. ✓
- Inverse: $MM^{-1}=I$ transposed gives $(M^{-1})^TM^T=I$. So $(M^T)^{-1}=(M^{-1})^T=\begin{bmatrix}1&0\\2&-1\end{bmatrix}$.
- Consistency check only: $M^{-1}$ squares to $I$, so $M=M^{-1}$ here, and $(M^{-1})^T$ times $M^T$ is $I$ ✓.

**Item 2.**
- $P$ has rows $e_4,e_2,e_1,e_3$:
$$P=\begin{bmatrix}0&0&0&1\\0&1&0&0\\1&0&0&0\\0&0&1&0\end{bmatrix}$$
- $P^{-1}=P^T$ has the columns of $P$ as its rows:
$$P^T=\begin{bmatrix}0&0&1&0\\0&1&0&0\\0&0&0&1\\1&0&0&0\end{bmatrix}$$
- Check of $P^TP$, row by row:
  - Row 1 of $P^T$ picks row 3 of $P$: $(1,0,0,0)$.
  - Row 2 picks row 2: $(0,1,0,0)$.
  - Row 3 picks row 4: $(0,0,1,0)$.
  - Row 4 picks row 1: $(0,0,0,1)$.
  - The result is $I$ ✓.
- The columns of $P$ have their 1 in rows 3,2,4,1. So $AP$ has the columns of $A$ in the order 3,2,4,1.
- There are $4!=24$ permutation matrices.
- With rows 1 and 3 fixed, rows 2 and 4 are distributed over places 2 and 4. That gives $2!=2$ matrices: $I$ and the swap of 2 and 4. (If "exactly 1 and 3 fixed" were meant, the answer would be 1. The wording suggests "at least".)

**Item 3.**
- $a_{11}=0$, so no multiplier for rows 2 and 3 exists. Below it there are nonzero entries 1 and 3, so a swap of rows brings a valid pivot up.
- $P=\begin{bmatrix}0&1&0\\1&0&0\\0&0&1\end{bmatrix}$ and $PA=\begin{bmatrix}1&1&-1\\0&2&1\\3&1&2\end{bmatrix}$.
- Elimination:
  - $\ell_{21}=0$ and $\ell_{31}=3$, so $R_3-3R_1=(0,-2,5)$.
  - $\ell_{32}=-2/2=-1$, so $R_3+R_2=(0,0,6)$.
$$L=\begin{bmatrix}1&0&0\\0&1&0\\3&-1&1\end{bmatrix},\qquad U=\begin{bmatrix}1&1&-1\\0&2&1\\0&0&6\end{bmatrix}$$
- Check of row 3 of $PA$: $3(1,1,-1)-1(0,2,1)+1(0,0,6)=(3,\ 3-2,\ -3-1+6)=(3,1,2)$ ✓. Here the step "$+R_2$" is undone, and the step "$-3R_1$" too.
- With $d$ in place of 2: row 2 of $PA$ is $(0,d,1)$. The first step changes only row 3, which becomes $(0,-2,5)$. The second pivot candidate is therefore $d$, and the elimination meets a zero exactly for $d=0$. Below it stands $-2\ne0$, so a swap rescues it.
- Order of the rows of $A$: first swap gives (2,1,3), second swap of positions 2 and 3 gives (2,3,1).
- Check with rows (1,1,-1),(3,1,2),(0,0,1):
  - $R_2-3R_1=(0,-2,5)$, and $\ell_{31}=\ell_{32}=0$.
  - The pivots are $1,-2,1$ and no swap is needed ✓.
- The order 3,2,1 also works. Any order that puts the original row 1 last works.

**Item 4.**
- Symmetry requires $a=4$ (entries $(1,2)$ and $(2,1)$) and $b=-3$ (entries $(2,3)$ and $(3,2)$). The entries $(1,3)$ and $(3,1)$ are both 0 ✓.
- The columns of $R$ are $u=(1,2,0)$ and $v=(c,1,3)$. Then
$$R^TR=\begin{bmatrix}5&c+2\\c+2&c^2+10\end{bmatrix}$$
- It is diagonal for $c=-2$, giving $\mathrm{diag}(5,14)$.
- One-line proof: $(R^TR)^T=R^T(R^T)^T=R^TR$.

No step needed a method outside the path. For $(M^T)^{-1}$ I would naturally use the transpose rule, which the path teaches.

## 3. Gaps

I found no blocking gap.

- **Item 4, one-line proof:** the step $(R^T)^T=R$ is used but never stated. Goal 4 uses it in its own text. It follows at once from $(A^T)_{ij}=A_{ji}$. *Minor.*
- **Item 2, counting with rows 1 and 3 fixed:** the path counts only with one row fixed (a 3-row example). The learner must transfer this to two fixed rows. The phrase "an ihrem Platz" is ambiguous between "at least" and "exactly". *Minor.*
- **Item 2, order of the columns of $AP$:** the column rule is shown only for one $P$ and never stated in general form. A learner who copies the row order (4,2,1,3) would be wrong. *Minor.*
- **Item 3, last part (row order after the second swap):** the path has no example with two successive swaps. The learner must compose the label tracking of two swaps. The instruction "Verfolge die Vertauschungen" and the $B$ example make this bridgeable. *Minor.*

## Call 2 · part A, the answer of call 1 and part B

# Second-step review: Transponierte, Permutationen und Symmetrie

## 1. Comparison with the official solution

I checked every result independently, and my first solution agrees with the official one on every item.

| Item | Official | Mine | Verdict |
|---|---|---|---|
| 1 | $2\times2$ and $3\times3$, only $B^TA^T$ fits; entry $13$ both ways; $(M^T)^{-1}=\begin{bmatrix}1&0\\2&-1\end{bmatrix}$ | same | both right |
| 2 | $P$, $P^T$, $AP$ has columns 3,2,4,1, $24$, $2$ | same | both right; $2$ assumes "at least rows 1 and 3 fixed" |
| 3 | $\ell=0,3,-1$; $L$, $U$ as mine; $d=0$; order 2,3,1 or 3,2,1 | same | both right |
| 4 | $a=4$, $b=-3$; $R^TR=\begin{bmatrix}5&c+2\\c+2&c^2+10\end{bmatrix}$; $c=-2$; proof | same | both right |

- **Item 3, details.** I re-verified the rows 2,3,1 and 3,2,1. They give pivots $1,-2,1$ and $3,\tfrac23,1$ with no further swap. The orders 2,1,3 and 3,1,2 fail. So the two orders the official solution names are exactly the working ones.
- **Item 3, invertibility.** With $d=0$, $\det A=-2\neq0$, so the matrix stays invertible.
- **Scoring arithmetic.** The steps sum to 16. The four ceilings (12, 12, 12.75, 12) are computed correctly.
- **Task fit.** Every thing the task asks for has a point. The wording of the steps fits the task text. I found no mathematical error in the official solution or the rubric.

## 2. My grade

| Step | Points |
|---|---|
| transpose-shapes | 0.5 |
| transpose-entry | 1.5 |
| transpose-inverse | 1 |
| transpose-reason | 1 |
| permutation-build | 1 |
| permutation-inverse | 1.25 |
| permutation-columns | 1.25, though my reason is the path's "Einsen in den Zeilen…", not the step's "Spalte $j$ von $AP$ = $A$ mal Spalte $j$ von $P$" |
| permutation-count | 0.5, though my parenthetical hedge about "exactly" is not covered by any rule |
| palu-exchange | 0.25 |
| palu-lower | 0.25 |
| palu-upper | 3.25 (concrete $U$, consistent pair, probe on row 3 with $\ell_{31},\ell_{32}$) |
| palu-backward | 0.25 |
| symmetric-entries | 0.5 |
| symmetric-product | 1 |
| symmetric-diagonal | 0.5 |
| symmetric-proof | 2 |

**Total: 16/16.** A learner who follows the path and works as I did passes. The gaps from my first answer are all bridgeable.

## 3. Fair grading

**(a) Other correct methods**
- **Item 3, other routes.** Matrix-form elimination, or $L^{-1}PA=U$, counts under "gleichwertige Rechnung". The probe must use a row that elimination changed, i.e. row 3. That matches the task text, so checking the unchanged row 2 correctly earns nothing.
- **Item 3, order labels.** A learner who answers the row order of $PA$ (1,3,2) instead of the order of $A$ (2,3,1) is wrong under the task wording. The rubric only says "geeignete Reihenfolge", so graders must decide this themselves.
- **Item 2.** Explicit multiplication of $A\cdot P$ for a generic $A$ should be accepted. The step's "weil…" is worded around one specific reason.
- **Item 2, count.** An "exactly rows 1 and 3 fixed" reading gives $1$. The rubric would reject it, and the task does not settle the reading.
- **Item 1, inverse.** Computing $M$ first, against the instruction, still reaches the same number. Only `transpose-reason` guards the method.

**(b) Small errors.** A single slip costs at most 0.5 and follow-on errors are free. Explicit follow-on rules exist for `permutation-inverse`, `permutation-columns`, `symmetric-diagonal` and `palu-upper`. One interplay is unclear. A sign slip in $L$ or $U$ makes the pair inconsistent, and so the probe fails. Read literally, `palu-upper` could then deny 2+1 points, although the global cap says 0.5. The first step states that the cap is not overridden by phrases like "erhält den Punkt nicht", but `palu-upper` does not say so itself.

**(c) Leaving out a performance**
- Omitting any one of the four indispensable performances caps the total at 12 or 12.75, below 13. Every goal has such a performance, and the ceilings are computed correctly.
- Parts inside a performance can still be skipped. The two proofs (`transpose-reason`, 1 P, and `symmetric-proof`, 2 P) are exactly 3 points and can both be dropped. The skills "begründen" and "zeigen" of goals 1 and 4 can fail while the script still reaches 13.
- Goal 3's distinctive content is the swap that arises during elimination, with tracked labels. In the task it lies only in the $d$-part (`palu-backward`, 0.25 P). `palu-exchange` and `palu-backward` together are 0.5 P and sit in no indispensable performance. A learner who has never met a late swap can still score 15.5 or more.

## 4. Gaps again

Part B uses nothing beyond the path and the prior knowledge. These points revise my first list:
- **Scoring reason for `AP`.** "Spalte $j$ von $AP$ = $A$ mal Spalte $j$ von $P$" is covered by the prior goal on building products column by column. It is not a gap, but it differs from the path's wording.
- **$(R^T)^T=R$.** It is used in the one-line proof, in goal 4's own text and in the official solution. It is never stated as a rule. It follows from $(A^T)_{ij}=A_{ji}$, so this is minor.
- **Row order after two swaps.** This is still not taught. Example $B$ shows only one swap applied to original rows. The $d$-part needs the composition (2,1,3) → (2,3,1). It can be solved by trying orders, because each order is checked by itself.
- **Counting with two fixed rows.** This still has to be transferred from the one-fixed-row example.

## 5. Cards

- **Cards 1, 2 and 4** are correct and match the path. Card 4 correctly says that $L$ takes the multipliers of the elimination of $PA$, including those of the first step. Its question "An welcher Matrix…" is answered only implicitly, as $PA$.
- **Card 3** is correct but elliptic. It gives $R^T(R^T)^T=R^TR$ without writing $(R^TR)^T=\dots$, so the "reverse order" step is not visible.
- **Coverage** is thin. Neither $(A^T)^{-1}=(A^{-1})^T$, nor the rule "left = rows, right = columns", nor $A^TA$ as dot products of columns has a card.

## Findings

- **fix** · scoring step `palu-backward` / goal "Mit Zeilenvertauschungen als $PA=LU$ zerlegen" · The late swap and its label tracking (goal text, example $B$, card 4) are tested only by the $d$-part at 0.25 P, which sits in no indispensable performance. A script can omit the explanation, $d$ and the row order and still reach 15.5. Raise the weight or include these steps in the `pa-lu` performance.
- **fix** · task item 2 (count) / `permutation-count` · "lassen die Zeilen 1 und 3 jeweils an ihrem Platz" can be read as "at least" (answer 2) or "exactly" (answer 1). The rubric accepts only 2. State the reading in the task or accept a clearly justified alternative.
- **note** · task item 1 ($M^{-1}$) / `transpose-inverse` · Here $M^{-1}$ squares to $I$, so $M=M^{-1}$ and $(M^T)^{-1}=M^T$. A learner with a wrong rule gets the right number, and "ohne $M$ zu berechnen" cannot be checked. Only `transpose-reason` guards the method. A matrix with $M\neq M^{-1}$ would discriminate better.
- **note** · `transpose-reason` and `symmetric-proof` · Both justifications together are 3 points. A script with no proof at all in goals 1 and 4 still reaches exactly 13 and passes, though the goal texts ask the learner to "begründen" and "zeigen".
- **note** · `permutation-columns` · The step names the reason "Spalte $j$ von $AP$ = $A$ mal Spalte $j$ von $P$". The path teaches the equivalent reading "Einsen in den Zeilen…". Say that both are accepted.
- **note** · `palu-upper` · The interplay of the 2+1 points for a "consistent pair" and probe with the 0.5 cap for a single slip is unclear. Add that a single slip in $L$ or $U$ costs at most 0.5 and the probe is graded with the learner's own factors.
- **note** · task item 3 (row order) / `palu-backward` · The task asks for the order of the rows of $A$. The path never composes two swaps (first (2,1,3), then positions 2 and 3, giving (2,3,1)). The step does not say how an answer given as the order of $PA$ is graded.
- **note** · `symmetric-proof` / general · $(R^T)^T=R$ is used in the one-line proof and in goal 4's own text, but is never stated as a rule. Add one phrase to goal 4 or to the proof step.
- **note** · `transpose-shapes` · The general scoring rules (slip cap, "erhält den Punkt nicht") sit inside the first step as if they were that step's criterion. Move them to a header of the rubric.
- **note** · card "Warum ist $R^TR$ für jede Matrix $R$ symmetrisch?" · The back leaves out $(R^TR)^T=$ on the left and the words "umgekehrte Reihenfolge". Write the full chain $(R^TR)^T=R^T(R^T)^T=R^TR$.
- **note** · general (cards) · Four cards leave several taught rules without a card: $(A^T)^{-1}=(A^{-1})^T$, $PA$ reorders rows and $AP$ reorders columns, and entry $(i,j)$ of $R^TR$ as a dot product of columns.

Verdict: confirmed

## Call 3 · English edition

## Divergences
None.

I compared both editions item by item. They match on the following points:
- **Formulas and numbers:** every formula, matrix and number in the goal texts, worked examples, goal images and all four comics. This includes the S/T and B examples, the 4×4 P with row order 2, 4, 1, 3 and column order 3, 1, 4, 2, and the counts 6, 24 and 2. Lecture timestamps and the linked practice problems (13, 36, skip 40) also match.
- **Closing task:** all four items ask the same thing, including the pass mark of 13 of 16 and the follow-through and minor-slip rules.
- **Model solution:** the same P, P⁻¹, L, U, c = −2, a = 4 and b = −3, the same d = 0, the same row orders 2, 3, 1 and 3, 2, 1, and the same result matrices.
- **Scoring:** all 16 step values are identical and sum to 16. The step criteria, partial credit (0.25 / 2 / 1 within `palu-upper`), the four indispensable performances with their partial points and ceilings (12, 12, 12.75, 12), and the four cards also match.

English edition: equivalent
