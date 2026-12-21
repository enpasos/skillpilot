# Level comparison · Vier Arten, Matrizen zu multiplizieren

| | |
|---|---|
| Block | Vier Arten, Matrizen zu multiplizieren (`d0e61447-a6e7-5baa-b0a4-9265bbaee0e1`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:a8f9093f506141740f0a47f9b1dcc11660989e2573109ff1055951dcbf98c467` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Independent level review: closing task "Vier Arten, Matrizen zu multiplizieren"

I recomputed the whole task independently (formats, the three entries, the t-condition, the column and row combinations, the choice of w, the three outer products, the factor pair and the exclusion, M², Y and the block check). The model solution is mathematically correct, and the 16-point step sums (0.5+1+1+1.5 / 1+1+0.25+1.75 / 1.75+1.75+0.25+0.25 / 0.5+1.5+1+1) and the four ceilings (12.5, 12.25, 12.75, 12.5) are arithmetically consistent.

## 1. Skills and mapping to exam problems

| SkillPilot item | Exact MIT comparator | Common operation | Differences (help, reasoning, transfer, scale) |
|---|---|---|---|
| Part 1: formats, two entries as row·column | No direct item. Step use only: Quiz 1, Problem 1(b); Final, Problem 6(a); Final, Problem 2(b); Final, Problem 9(b); Quiz 3, Problem 3(c) | Dot-product rule inside a larger matrix product | The exams use it for complete Gram-type products inside eigenvalue or least-squares problems. The task asks for single entries, but AB is completed through Parts 2 and 3. |
| Part 1: unknown entry t | No direct item. Loosely: Final, Problem 7(c) (parameter in a determinant); Final, Problem 2(c) (reverse question) | One linear equation from a row·column entry | Different object; this is a small reverse step with no exam twin. |
| Part 2: column/row combinations, appending a column w | Final, Problem 3(a), first instruction (the course link); Final, Problem 3(b); Quiz 1, Problem 1(b) (row operations as left multiplication); Quiz 1, Problem 4(a); Quiz 2, Problem 2(c) | Product columns as combinations of columns, product rows as combinations of rows | The linked fragment is only notation (equations as one matrix equation). The task is numeric and adds a construction (w) and a one-sentence reason. Final, Problem 3 is symbolic in general dimension. |
| Part 3: sum of column×row terms, factor pair, exclusion | No direct item. Step use: Quiz 3, Problem 1(a),(d); Quiz 2, Problem 1(a); Quiz 2, Problem 2(c); Final, Problem 6(a)–(b) | Column×row layers; proportional rows or columns (rank one) | The exams use these symbolically (general n) or only as a tool. The task is numeric, with a reverse factorisation and a number-comparison exclusion. |
| Part 4: blocks, M², unknown block | Quiz 1, Problem 2(c); Quiz 3, Problem 2(c); order-sensitive matrix algebra in Quiz 2, Problem 2(b) and Final, Problem 3(a),(c) | Block-by-block multiplication with matching cuts; order of factors | Quiz 1, Problem 2(c) uses block structure for elimination. Quiz 3, Problem 2(c) uses block multiplication with block vectors in general n, while definiteness is the main demand. The task has numeric blocks and a reverse block equation. |

The course links only Final, Problem 3(a), first instruction. The link is accurate but covers only the column view of goal 2. Nothing is linked for entries, outer products, blocks or the row view.

## 2. Demand type per skill

- **Entries and formats:** routine computation. The unknown-entry question is a mild reverse question. The exams contain no direct item, only larger product computations as steps.
- **Column and row view:**
  - Routine computation: the two combinations.
  - Reverse question: constructing w so that the new column equals a prescribed sum.
  - Light justification: one sentence.
  - The linked exam fragment is pure recognition. The same-stage comparator Quiz 1, Problem 1(b) is routine multiplication and construction. Final, Problem 3(a)–(c) goes further (uniqueness and invertibility conditions, formulas for A and its inverse). Those are inverse and independence topics outside this block, so I do not count them against it.
- **Outer products:**
  - Routine computation: three layers and their sum.
  - Reverse question: factor pair of a given matrix.
  - Justification: a concrete number comparison for the exclusion.
  - The exams use outer-product structure only in other contexts. Quiz 3, Problem 1(a),(d) is symbolic and includes a proof-style step; Final, Problem 6 only needs proportional columns.
- **Blocks:** routine computation (a non-identity block P, so row swaps matter) plus a reverse question with order sensitivity and a four-block check. The exam comparators use blocks as structure (Quiz 1, Problem 2(c)) or as a symbolic tool (Quiz 3, Problem 2(c)).

## 3. Steps and workload

I count about 23–24 independent steps.

| Part | Steps | Estimated minutes (well-prepared student) |
|---|---|---|
| 1 | 2 formats, 2 dot products, 1 equation in t | 5–8 |
| 2 | column combination, row combination, choice of w, check of Aw, explanation | 8–12 |
| 3 | 3 layers, sum and comparison, factor pair, exclusion | 8–12 |
| 4 | cut and naming, 4 block products (PQ is the only non-trivial one), assembling M², solving for Y, 4-block check | 10–16 |
| **Total** | | **about 31–48 min** |

Uncertainty is mostly in how much written justification a student includes.

For scale, the proportional MIT allocations are:
- Quiz 1, Problem 1(b): 10 points, about 6 min.
- Quiz 1, Problem 2(c): 10 points, about 6 min.
- Quiz 3, Problem 2(a–c) as a group: 30 points, about 18 min.
- Quiz 3, Problem 1(a–d) as a group: 40 points, about 24 min.
- Final, Problem 3, 6 or 9 (each a whole problem with three parts): 11 points, about 19.8 min.
- Whole papers: 60 min per quiz, 180 min for the final.

These allocations are estimates, and the papers give no timing for individual parts. The task has no time limit. At roughly 31–48 minutes it is about one to two Final-problem equivalents. It is below a full quiz and proportionate for one block of 38. I see no unfair workload.

## 4. Judgement per skill

- **Entries and formats:** comparable. There is no direct item. As a step, the exams use this skill at a larger scale inside other problems. The skill itself is identical, and the overall AB is built in full. The unknown entry has no exam counterpart.
- **Column and row view:** comparable. It is above the linked fragment and similar to the same-stage Quiz 1, Problem 1(b). It stays below the symbolic Final, Problem 3, but that problem's extra demands belong to later topics.
- **Outer products:** comparable at the reverse-and-justify level, but supported only by inference. No exam item tests it directly. The highest comparable use, Quiz 3, Problem 1(a),(d), is a symbolic, later-stage tool use. The task has no symbolic step.
- **Blocks:** comparable. Quiz 1, Problem 2(c) is a structural recognition comparator. The task adds a reverse block equation and an explicit order and four-block check. Quiz 3, Problem 2(c) is symbolic, with a different main skill.

No skill is clearly below the exam level.

## 5. Connecting block check

This is the closing task of an introductory block, not a part exam. It integrates its own four goals: the product AB from Parts 1 and 2 is reused in Part 3, and Part 4 stands apart. It does not integrate earlier course topics beyond the secured prior knowledge. Each part re-instantiates a taught worked example with new numbers:
- the appended column (goal 2),
- the proportional-columns reverse question and the exclusion (goal 3),
- the unknown-block equation (goal 4),
- the unknown entry (goal 1).

The new twists are a non-identity swap block, a 2×2 off-diagonal block, a three-column size, and an explicit one-sentence reason. Novelty is therefore low to moderate, so this is not an unfamiliar-problem integration. Evidence is direct only for Final, Problem 3(a) (first instruction). All other comparisons are inferred, and I do not claim more for them.

## Findings

- **note** · general · The link to Final, Problem 3(a) (first instruction only) is valid, but it covers only the column view of goal 2. The other three goals and the row view have no linked exam item. · Reason for the label: this is an evidence limit, not an error or a level gap; the task exceeds the linked fragment.
- **note** · Part 1 and Part 3 · Entries/formats, the unknown entry and column×row products have no direct exam item. They are judged only as steps (Final, Problem 6(a); Final, Problem 9(b); Quiz 3, Problem 1(a),(d); Quiz 2, Problem 1(a)), so "comparable" is inferred, not confirmed by a direct item. · Reason for the label: the inferred benchmark shows no clear gap, so it is not category L, but it limits confidence.
- **note** · Part 3 · The task has no symbolic or general-dimension step for column×row (such as an entry rule for a general column times its own row, or a justification that the layer sum equals the product). Quiz 3, Problem 1(a),(d) demands this symbolically. · Reason for the label: that exam use is a later-stage tool use in a different problem, and the numeric reverse and exclusion steps match the taught stage, so this is not clearly below the exam level.
- **note** · general (points) · Weights are lopsided: choosing w is worth 0.25 and the one-sentence reason 1.75 (step `by-columns-construction` vs `by-columns-reason`), while the 0.25-point factor pair and exclusion gate the whole of Part 3 (cap 0.75). · Reason for the label: the gates are announced in the task text and keep every ceiling below 13, so no grader or learner is misled. It is only a distribution wish.
- **note** · step `by-rows-combination` (cap rule (3)) · The requested "Bezug zur Summe" has no point of its own. It acts only as a gate that caps Part 2 at 0.25 if missing. · Reason for the label: it is not an unscored result, since omitting it costs up to 3.75 points. It is also usually satisfied by the reason sentence, so no wrong result follows.
- **listed (E)** · step `product-entry-backward` · The sentence "jedes ursprüngliche Skalarprodukt zählt 1 Punkt … Hier 1 Punkt für die Nullbedingung, 0,5 für t=5" could be read as extra points inside this step. · Reason for the label: the step ids give each scalar product 1 point in its own step and 1.5 here, so a careful grader reaches the right total.
- **note** · general · As a block closing task it mainly re-instantiates the taught worked examples (appended column, proportional columns, unknown block) with new sizes. Real novelty is limited to the swap block P, the 2×2 block Q, and the order-sensitive Y. · Reason for the label: this is a demand observation about a non-part-exam block, not an error, and it does not push any skill below exam level.

Overall level: comparable

Verdict: confirmed

