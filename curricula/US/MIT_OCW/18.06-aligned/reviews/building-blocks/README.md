# Evidence for M9 · The learning holds

This folder holds the recorded evidence of the Linear Algebra course for M9: criteria 1, 3, 4 and 5 of each building block, and the walk of the whole path. The criteria are defined in [M9 · The learning holds](../../../../../../docs/concept/curriculum-quality-and-human-trial.en.md#sec-qa-learning-quality-m9).

- `review.json` is the register. `npm --prefix app run report:building-block-quality` evaluates it into `docs/qa-ci/status/building-block-quality-status.json`, and CI keeps that report current.
- A record binds the SHA-256 of its file and the digests of the block that was read, so a changed block or file loses its evidence.
- Criterion 2 is computed from `../../indispensable-performances.json`; [closing-tasks.md](closing-tasks.md) explains it.
- `app/scripts/recordBuildingBlockEvidence.ts` writes the records.

## Readings of the path (criterion 1) and of the level (criterion 3)

**Reader.** Claude Sonnet 5.5 (`claude-sonnet-5-5`). It took no part in building the course; Claude Opus 5.5, Claude Fable 5.2 and Codex (GPT) built it. The Product Owner chose one independent reviewer for all criteria on 19 December 2026.

**Packets.** `app/scripts/buildingBlockPacket.ts` writes three parts per block outside the repository.
- Part A contains the lessons and the closing task as given to the learner. It excludes the pass mark and the weighting.
- Part B gives the grader the catalog description of the task, the model solution, scoring, indispensable performances and cards. The description belongs here because it can disclose grading conditions.
- A separate file contains the full texts of the prior knowledge.

Its digests are those of the central report.

**Calls.** Each call runs `claude -p` without tools, in a fresh empty directory, at effort high.
- Path:
  1. Call 1 gives the reader part A and the specified prior knowledge to solve the closing task.
  2. Call 2 gives part A, the answer of call 1 and part B. The reader compares, grades fairly and checks small errors and the indispensable performances.
  3. Call 3 compares the German and the English edition.
- Level: one call. It gives the closing task with its solution and scoring, the exam problems it links and the published MIT 18.06 Spring 2010 exams. The exams are extracted outside the repository and only named, never quoted. The prompt states their format as the course pages give it.

**Verdicts.** Every remark carries one label:
- *blocking*: the path cannot be walked with what is taught, or the task does not prove the skill;
- *fix*: a correct answer can lose points, an asked result is unscored, a rule is ambiguous, a convention is unstated, there is an error, or the languages diverge;
- *note*: everything else.

A reading is confirmed only without blocking items. A path reading is recorded only if both editions are equivalent. Each file keeps the reader's answers unedited, and every answer passes a check for wording shared with the exam texts.

## Wave 1, 19 December 2026

Wave 1 read 36 blocks. It left out the two U6 blocks, whose scoring was being corrected.

- Every path and level verdict is confirmed, and no item is blocking.
- The level is comparable in 16 blocks and above in 20.
- Both editions are equivalent in 34 blocks. The path readings of `u1` and `u13-svd` found a divergence; they are kept here and not recorded.

The fix items are worked through in one content batch, and every block it changes is read again.

## Recheck of the reading materials, 20 December 2026

The register retains seven pairs of original Sonnet readings from 19 December with the suffix `-w3`. Each has the content and prior-knowledge digests from the session that produced it. The central report decides which readings are current.

The packet now separates prerequisites available for the lesson from additional prerequisites of the assessment. Part I, U9 on determinant properties and Part III need three, twelve and five further goals respectively, including indirect prerequisites. The path digest includes the full German and English texts of the prior goals and the phase in which each becomes available. A changed explanation therefore invalidates affected readings even if its title stays the same.

The path digest also identifies which goal needs each external prerequisite. Within the block, the digest covers the dependencies between its goals, the assessment introduction, the localized links and the accompanying comic texts in both languages, including their alternative text. The packet and the report use the same language selection for these materials. The whole-course walk additionally depends on the opening texts and the resources outside the individual blocks. Earlier readings retain their original digests.

The card on the Leibniz formula and cofactors needs both of its origins. The first U9 packet shows that it is deferred. Its question and answer are available for review with the cofactor block. This matches the condition for practice in the course.

For new level readings the reference set comprises all three [MIT quizzes and the final](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/). The [syllabus](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/syllabus/) and [course announcements](https://web.mit.edu/18.06/www/Spring10/announcements.html) establish the time available. Use the marks on the question paper where the solution sheet differs. Distinguish an exam item that tests the skill directly from one that uses it as an intermediate step.

## Readings, chats and approvals, 21 December 2026

All 38 closing tasks had been revised, so every block was read and walked again. The files of this day carry the date in their name; the two chats of a block are `<block>-chat-manual.json` and `<block>-chat-autopilot.json`. The central report stands at 38 of 38 blocks on M9.

**Path and level (criteria 1 and 3).** All 76 readings are confirmed. The level is comparable in 26 blocks and above in 12. The first level answer for `u9-properties` called the task comparable, named no blocking finding and still did not confirm it, because the prompt left open what its rule on connecting blocks asks of other blocks. The prompt was clarified for every block, and the question was asked once more with the approval of the Product Owner. The second answer confirms the level.

**Chats (criterion 4).** `scripts/claude_block_walkthrough.mjs` walks each block without and with AutoPilot: coach Claude Opus 5.5, learner Claude Sonnet 5.5, a local backend. Of the chats that ran to an end, 16 were not confirmed. In some of them the harness misread a correct chat, and its reading was corrected with counter-tests. In others the coach had made an error. All 16 were repeated; the register holds confirmed runs only.

**Approval (criterion 5).** The reader gets both current readings and both chats of a block. It withheld its approval at first in eleven blocks:

| Reason | Blocks | What followed |
|---|---|---|
| The coach saved a goal before every named ability was shown | `u1-elimination`, `u4-subspaces`, `u13-similar`, `u14-compression-pseudoinverse`, `u14-transformations` | a rule for the coach beside the active goal; new chats |
| Another error of the coach in a chat | `u9-properties`, `u10-diagonalization`, `u10-eigenvalues` | new chats; further rules for due cards before a closing task and for the return after a pause |
| A scoring step was ambiguous or gave credit without the proof | `u8-least-squares-trial`, `u8-gram-schmidt-trial`, `u9-properties`, `u11-markov` | a shorter rule; new readings and chats |

**The last block, `u1-elimination`.** Its second approval was withheld because the English lesson on elimination did not define the augmented matrix and the multiplier, while the German text did. Both definitions were added. The lesson is prior knowledge of 33 later blocks. The Product Owner decided not to read them again in full. The reader answered [one question on the change](u1-elimination-english-definitions-2026-12-21.md): the editions are equivalent, the later paths are unaffected, and the block is approved. The readings and chats concerned are carried over on this basis, and each path file says so.

## The walk of the whole path, 22 December 2026

`scripts/claude_course_walk.mjs` walked the course in chat from an empty learner record to its last goal, once [without AutoPilot](walk-manual.json) and once [with AutoPilot](walk-autopilot.json). Coach and learner were Claude Sonnet 5.6, with plugin 1.2.2 and a local backend. Both are automated runs, not learners. Both reached all 157 goals and passed all 38 closing tasks, the three part exams included.

| | Without AutoPilot | With AutoPilot |
|---|---|---|
| Chat turns | 552 | 532 |
| Refused calls of the coach | 0 | 0 |

**The first attempt, 21 December.** Two walks were stopped before their end because they showed errors, and they do not count. At the start of Part III the context for the coach held the lesson texts of all 17 goals on offer. The coach could not read it and started a goal whose prerequisites were open. After card practice the coach also continued with an outdated state, because its instruction did not ask for a reload. Both were corrected in the backend before the walks of 22 December.

**Corrections of the harness.** Both walks were first reported as not confirmed. The harness misread the score in "15 of 15 points (12 were needed)", took the matrix entry 13/15 for a score, and did not know that a card deck is stored by its card check. These readings were corrected with counter-tests, and the recorded walks were evaluated again without a model call. A refused call that the coach corrects in the same turn is a finding as long as it stays an exception, by the Product Owner's decision of 22 December 2026.

## Idea comics of U12 to U14, 23 December 2026

Fourteen learning goals of seven blocks got an idea comic (pull requests #615, #619 and #620). Under rules version 1 the texts of a comic were part of its block, so these blocks and the walk of the whole course lost their evidence. Nothing else in the course had changed: without the fourteen comics its digest was still `sha256:ac97d5e2211cfbc8e25271e94eb91aabfda7a2de25376dd854619c6b18406b61`, the one of both walks.

| Criterion | What happened |
|---|---|
| 1 · Path | read again by Claude Sonnet 5.6, with the texts and the pictures of the comics in both languages |
| 5 · Approval | given again by Claude Sonnet 5.6 |
| 3 · Level | carried over, because the closing tasks and their scoring are unchanged |
| 4 · Chats, and the walk of the whole course | carried over and not repeated |

The files of this day carry the date in their name. The files of the carried-over evidence keep theirs.

**What the readings found.** No comic kept a learner from walking the path, and the worked numbers were right. The first readings still named 30 errors to fix: claims without a condition they need, wrong or missing lettering, three drawings, and differences between the languages. The later calls named four more, one of them brought in by a correction. In all, 24 of the 28 pictures and the texts of 11 comics were corrected, and the reader checked every correction. The approval of `u13-similar` and of `u14-compression-pseudoinverse` was withheld at first, each for one claim without its condition.

**What the coach gets.** By default no comic. All recorded chats and both walks ran that way. A learner can select the package "SkillPilot Ideen-Comics · Lineare Algebra" in the web app. For the active goal the coach then gets the title of the comic, its link and one sentence, in the Claude and Gemini lanes and never for a closing task. The approvals had been told only the default. The reader got the exact facts in [one further question](comics-u12-u14-coach-2026-12-23.md), kept the verdict on the chats of all seven blocks and confirmed both walks. The fourteen package entries were read for the first time then, and ten of them were corrected. No recorded chat shows a coach with the package selected.

## Comics count for path and approval only, 23 December 2026

The Product Owner decided that a new or changed comic takes only criteria 1 and 5 from its block (rules version `building-block-quality-v2`). The level compares closing tasks, and by default the coach gets no comic. Criteria 3 and 4 and the walk of the whole course therefore keep their evidence.

The digest `contentSha256` of a block now leaves its comics out. The records of criteria 1 and 5 bind them separately in `comicsSha256`. The 192 records that were valid under version 1 got their digests anew from the unchanged course; 162 of them changed. No reading, chat or walk was repeated for this, and no evidence file changed. The 98 superseded records keep the digests of their day, and so does every digest named inside a file.

The change can be checked on the seven blocks above: without comics, each has exactly the digest its path reading of 21 December is bound to.

The next comics need a new path reading and approval: [Adding comics](../../../../../../docs/concept/idea-comics.md#adding-comics).

## Idea comics of U15, 23 December 2026

All six learning goals of the two U15 blocks got an idea comic (pull request #625). Under rules version 2 the blocks lost only criteria 1 and 5. Claude Sonnet 5.6 read both paths again, with the texts and pictures in both languages and the package entries, and approved both blocks.

| Block | Path | Approval |
|---|---|---|
| `u15-complex` | [path](u15-complex-path-2026-12-23.md), two calls | [approval](u15-complex-acceptance-2026-12-23.md) |
| `u15-fourier` | [path](u15-fourier-path-2026-12-23.md), three calls | [approval](u15-fourier-acceptance-2026-12-23.md) |

**What the readings found.** No comic kept a learner from walking the path, and the worked numbers were right. The readings still named twelve errors to fix:

- claims that are false as stated, for example that $|x_k|^2$ is positive, or that a matrix that is not Hermitian has nonreal eigenvalues;
- wrong or misreadable lettering, for example $w^{ik}$ for $w^{jk}$ and a dot that looked like a minus sign;
- a missing step: one split of the FFT was credited with the full saving, which needs the split repeated down to size 1.

All twelve pictures, the texts of three comics and three package entries were corrected, some of them for a note only. The reader checked every correction. The facts on what the coach gets stood in every question from the start.

## Idea comics of U10 and U11, 24 December 2026

The readings of 21 December had the texts of these ten comics but not their pictures, and one sentence of comic u10-03 has been corrected since. Claude Sonnet 5.6 therefore read the paths of the three blocks again, with the texts and pictures in both languages and the package entries, and approved the blocks.

| Block | Path | Approval |
|---|---|---|
| `u10-eigenvalues` | [path](u10-eigenvalues-path-2026-12-24.md), two calls | [approval](u10-eigenvalues-acceptance-2026-12-24.md) |
| `u11-differential-equations` | [path](u11-differential-equations-path-2026-12-24.md), two calls | [approval](u11-differential-equations-acceptance-2026-12-24.md) |
| `u11-markov` | [path](u11-markov-path-2026-12-24.md), three calls | [approval](u11-markov-acceptance-2026-12-24.md) |

**What the readings found.** No comic kept a learner from walking the path, and the worked numbers were right. The readings named nine errors to fix:

- claims that are false as stated, for example that every eigenvector is $(\lambda, 1)$, or that a singular matrix becomes invertible in the exponential;
- a missing condition: $(1, \dots, 1)$ is an eigenvector of a Markov matrix exactly when all row sums are 1;
- a wrong exponent in one picture, an unlabelled drawing that was not to scale, and two editions that said different things.

Sixteen of the twenty pictures, the texts of four comics and five package entries were corrected, many of them for a note only. The reader checked every correction.
