# Level comparison · Zeilenbild, Spaltenbild und Matrixform

| | |
|---|---|
| Block | Zeilenbild, Spaltenbild und Matrixform (`7306eed2-7efa-5f27-a91f-af2443aa26ca`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:e6589b0800b12d4a2c86a8c2037dcacd6b5661b6ac6d37c85438cadee04140c7` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

The task examines four skills.

| Skill | Task item | Exam problems that examine it |
|---|---|---|
| A. Row picture in 2D: construct a line through a given point and verify by substitution | 1 | None |
| B. Row picture in 3D: name the objects (planes) and test a point | 2 | None |
| C. Write the system as Ax = b, read off the columns, state the column equation with given weights, and say what the coordinates mean in each picture | 3 | No problem examines it as a stand-alone skill. Used as a step: Final, Problem 1(d), Final, Problem 3(a), Quiz 1, Problem 4(a) and 4(b), Final, Problem 2(a) |
| D. Compute Av by rows and by columns, then compare the contributions at one output entry | 4 | No problem examines it as a stand-alone skill. Used as a step: Quiz 1, Problem 4(a), Final, Problem 3(a), Final, Problem 1(d), Quiz 1, Problem 1(b) |

No exam problem examines the row picture, so A and B can only be judged against how the exams use equations and matrices as steps. The course links no exam problems to this block, so there was nothing to check there.

## 2. Demand

- **A (item 1):** Routine, with a very small construction step. The answer x = 3 already earns full marks. There is no transfer, justification or reverse question. The exams place no comparable demand on this skill.
- **B (item 2):** Pure routine: three substitutions of a given point. Nothing is reversed or transferred, and the exams contain nothing comparable.
- **C (item 3):**
  - Routine: transcribing a 3×3 matrix with one zero entry, reading off the columns, and one verification of a linear combination.
  - Small conceptual part: the interpretation of the coordinates.
  - The exams ask more. Final, Problem 3(a) works symbolically with column-wise matrix equations and has a "which condition determines it" part. Final, Problem 1(d) is a reverse question: recognise that b is a sum of columns and read off a solution. Quiz 1, Problem 4(b) asks for x such that Ax equals a given b, which is also a reverse question.
  - The task gives the weights and only asks the learner to verify, so it has no reverse question.
- **D (item 4):** Routine computation of a 3×3 by 3×1 product in two ways, plus a short explanation at one entry. The explanation corresponds in kind to Quiz 1, Problem 4(a), an explanation in words. The task is above the exams in that it demands this explanation for a concrete product.

## 3. Steps and workload

- **Steps:** About 45 elementary operations, all trivial.
  - Item 1: one construction and two substitutions.
  - Item 2: three substitutions.
  - Item 3: nine coefficients written, three columns read off, three scalar multiplications and two vector additions.
  - Item 4: three dot products (nine multiplications), two scalar multiplications, one vector addition, and a comparison.
- **Time:** About 12–14 minutes for a well-prepared student: item 1 about 2, item 2 about 2, item 3 about 4–5, item 4 about 4–5.
- **Pro rata:** 16 points would be about 10 minutes at the quiz rate. The task is slightly longer, but its arithmetic is far lighter than that of the mapped problems. Quiz 1, Problem 4(b) (14 points) needs a full elimination and takes roughly 8 minutes. The workload is fair.
- **Points per step:** The points per step are generous. About 12 of the 16 points reward transcription and substitution.

## 4. Judgement

- **A and B:** No exam problem examines them. As steps the exams use at most the writing-out of equations (Final, Problem 2(a)), and the task is comparable to that. The skills are modest, but nothing is clearly below the level at which they appear.
- **C:** Comparable overall. The verification and the interpretation are at step level, which is what the exams use. It is slightly below Final, Problem 1(d) and Quiz 1, Problem 4(b) because there is no reverse direction, and below Final, Problem 3(a) because there is no symbolic generalisation.
- **D:** Comparable to above. The task is explicit about the two views and the explanation, whereas the exams use the product only as a step. Its numbers are simpler than the exams' (one zero weight, small integers).

Overall the task is a fair first-block closing task. It is not stricter than the exams in any skill except the explanation in D, and it has no clearly sub-exam skill, since the exams do not examine A and B at all.

## Findings

- **fix** · scoring step `column-interpretation` and model solution item 3 · The reference answer is mathematically misleading. It says the point's coordinates are "Einträge der rechten Seite" in the column picture. The point's coordinates (1, 2, 1) are the weights of the columns, that is, the values of the unknowns, in both pictures. In the column picture it is b = (3, 7, 6) whose entries are the coordinates of the combination. A learner who answers correctly (position of the point in the row picture, weights of the columns in the column picture, b as the target vector) may lose the point. The rubric sentence and the model answer should be rewritten, and the wording of the question in item 3 ("welche Größen die Koordinaten im jeweiligen Bild beschreiben") made unambiguous.
- **fix** · general (pass mark and point distribution) · Only 2.25 of the 16 points are conceptual (`column-interpretation` 1 and the assignment half of `product-method-check` 1.25). All the rest is transcription, substitution or arithmetic. With a pass mark of 13, a learner can pass while skipping every explanation (maximum 13.75 without them). The pass mark should be tied to the conceptual items, or those items given more weight. The four matrix-form points (`matrix-coefficients`, `matrix-row-order`, `matrix-unknown-vector`, `matrix-right-hand-side`) are also very fine-grained for pure transcription.
- **note** · item 4 · v = (2, 1, 0) has a zero weight, so the third column and the third product term contribute nothing. A mix-up of the z-contributions would go unnoticed. A v with all entries nonzero would make the comparison more discriminating.
- **note** · general (demand) · To match the exams' use of these skills, add a reverse part. Examples: give a vector b′ and ask for weights with Ax = b′ by recognising it as a combination of the columns, or ask whether a given vector is a combination of the columns. This is the kind of step that Quiz 1, Problem 4(b) and Final, Problem 1(d) require.
- **note** · item 1 · The construction is trivial, since x = 3 or y = −1 solves it immediately. A requirement such as a given slope or a given intersection with the first line would add some thought without adding workload.
- **note** · scoring preamble · The generic rule mentions "Einheiten-, Rundungs-" errors, which cannot occur in this task. Trimming it would reduce noise.

Overall level: comparable

Verdict: confirmed
