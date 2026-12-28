# Evidence for M9 · The learning holds

This folder holds the evidence of the course "Planck's Radiation Law" for M9: the readings of path and level, the coach conversations and the approval of each of the 13 building blocks, and two walks through the whole course. The criteria are defined in [M9 · The learning holds](../../../../../../docs/concept/curriculum-quality-and-human-trial.en.md#sec-qa-learning-quality-m9).

- `review.json` is the register. The [report on the building blocks](../../../../../../docs/qa-ci/status/building-block-quality-status.json) evaluates it, and CI keeps that report current.
- Every record binds the digest of its file and of the block that was read. A changed block or file loses its evidence.
- Criterion 2, the closing task, is computed from the [indispensable performances](../../indispensable-performances.json).
- All work was done on 28 December 2026.

## Who read

The reader is Claude Sonnet 5.6 (`claude-sonnet-5-6`) in Claude Code, without tools, in an empty directory, at effort high. It took no part in building the course. Claude Opus 5.6 wrote the course, and Codex (GPT-6.2 Astra) built the tools.

`app/scripts/buildingBlockPacket.ts --course planck` writes the material of each block. Part A is what the learner has: lessons, pictures, prior knowledge and the closing task. Part B is what the grader has: model solution, scoring, indispensable performances and cards.

## Path and level (criteria 1 and 3)

| Reading | Calls |
|---|---|
| Path | Call 1 sees part A and the full texts of the prior knowledge, looks for gaps and solves the closing task. Call 2 also sees part B, compares, grades omissions, other methods and small slips, and gives the verdict. Call 3 compares the German and the English edition. |
| Level | One call compares the closing task with the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/) from the spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

A remark is *blocking* when the path cannot be walked, the task does not prove the ability, or two graders would reach different results. It is *listed* when a careful learner or grader still reaches the right result, and the reader then says why. Everything else is a *note*. A reading is confirmed only without a blocking remark, and a path is recorded only when both editions are equivalent.

All 13 paths and all 13 levels are confirmed on the present content, and all 13 English editions are equivalent.

**What the readings changed.** The course was read in several rounds, and each round read only the blocks whose text had changed. The present files hold the last one. These are the errors that mattered most:

| Block | Finding | Change |
|---|---|---|
| Thermal motion | A learner could not write down the full normalised density that the exams expect. | The lesson, the card and the closing task now use it. |
| The ultraviolet catastrophe | The text said that single red modes are almost empty and did not say why the oven still glows red. | The lesson counts the red modes and their photons. |
| The derivation of the law | The factor 8 was attributed to the counting alone. | The lesson shows where $\pi$ and $8/c^3$ come from. |
| From the oven to the Sun | The highest point of a measured spectrum was converted like a height. | The lesson warns against it and adds the areas of bands. |
| Einstein's way | A script that overlooked the three upper states lost only half a point, although they are the new element of the task. | The factor belongs to the core of the step. |
| The law from three factors | A paper without the step back from the energy to the temperature still passed, although a learning goal requires it. | The step is an indispensable performance of its own. |
| Several blocks | A step could be read in two ways, or a missing part had no named deduction. | The rule names the case. |

**One correction, one question.** When only a rule of the scoring was corrected after a reading, the reader was not asked to read everything again. A fresh session got the earlier answer, the changed passages in both languages and the current block, and gave the verdict. The file then holds both answers. This applies to *How a mode is occupied*.

**What was decided against a remark.** Listed remarks stay without a change when the general grading principle already decides them: equivalent correct methods count, a small slip costs at most half a point in its own step, and later work keeps its points. More special cases would make the steps harder to read. Wishes for further cards were declined because a deck asks only for what is needed again and again.

## Coach conversations (criterion 4)

`scripts/claude_block_walkthrough.mjs --course planck` walks each block twice, without and with AutoPilot. Coach and learner are Claude Sonnet 5.6, the coach with the published SkillPilot skill and a local backend. The learner model does not know the solution. Each walk shows entry, instruction, a pause, resumption, the closing task, feedback and the next step. These are automated runs and no learners.

The files are `<block>-chat-manual.json` and `<block>-chat-autopilot.json`. All 26 are confirmed on the present content.

- **First round.** Four of ten walks were not confirmed because the program did not recognise the closing task. It compares the formulas of a task, and the coach had written them with Unicode signs. For this course the program now compares the words. The affected blocks were walked again.
- **Repeated walks.** A block whose text or scoring changed later was walked again. One walk was repeated because of the coach (see the next section).
- **Finding that remains.** The coach sometimes writes a short formula with Unicode signs and not in TeX. The files record this. No meaning was lost.

## Approval (criterion 5)

For each block a fresh session got the current content in both languages, both readings, both walks with every turn, and the decisions on the remarks. All 13 blocks are approved. The first approval was withheld for six blocks:

| Block | Reason | What followed |
|---|---|---|
| Connecting Part I | In the lesson the coach practised exactly the situation of the exam, a gas on a surface. | The exam has a new situation, cold atoms in a trap. |
| How a mode is occupied | In the lesson the coach practised the case of at most one particle, which the closing task asked for. | The task asks about particles that come only in pairs. |
| The whole law | In the lesson the coach chose the same faulty formula as the exam. | The exam has another faulty derivation, whose errors are less obvious. |
| The law from three factors | A paper without the step back to the temperature could pass. | The step is indispensable. |
| From the oven to the Sun | A value calculated from the finished law could count as a conversion. | The rule excludes it. |
| What a spectrum shows | At the end of one walk the coach recommended a block that was three blocks ahead. | The walk was repeated, and the coach recommended the next block. |

After each change the block was read, walked and approved again. The first three cases have the same cause: the situation of the task was the most obvious example for the lesson as well. A closing task therefore needs a situation that does not suggest itself.

## The walk through the whole course

`scripts/claude_course_walk.mjs --course planck` walked the course in chat from an empty learner record to its last goal, once [without AutoPilot](walk-manual.json) and once [with AutoPilot](walk-autopilot.json). Both walks reached all 54 goals and took the blocks in the order of the course.

| | Without AutoPilot | With AutoPilot |
|---|---|---|
| Chat turns | 168 | 162 |
| Conversations | 15 | 15 |
| Closing tasks passed, both part exams included | 13 of 13 | 13 of 13 |
| Refused calls of the coach | 0 | 0 |

- **Finding that remains.** The coach stored the three openings after a plain request to continue. An opening is an orientation and asks for no performance, so this is accepted.
- **What the walks do not show.** The learner model earned full marks in every closing task. The walks therefore show that the way through the course holds, and they say nothing about how hard it is for a person.
