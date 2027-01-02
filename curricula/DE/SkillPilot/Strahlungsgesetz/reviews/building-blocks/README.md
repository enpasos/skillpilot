# Evidence for M9 · The learning holds

This folder holds the evidence of the course "Planck's Radiation Law" for M9: the readings of path and level, the coach conversations and the approval of each of the 14 building blocks, and two walks through the whole course. The criteria are defined in [M9 · The learning holds](../../../../../../docs/concept/curriculum-quality-and-human-trial.en.md#sec-qa-learning-quality-m9).

- `review.json` is the register. The [report on the building blocks](../../../../../../docs/qa-ci/status/building-block-quality-status.json) evaluates it, and CI keeps that report current.
- Every record binds the digest of its file and of the block that was read. A changed block or file loses its evidence.
- Criterion 2, the closing task, is computed from the [indispensable performances](../../indispensable-performances.json).
- The first version of the course was read, walked and approved on 28 December 2026. On 31 December 2026 the course was revised so that it fits the [lecture](../../lecture/README.md) it was made from. Every block changed and one was added, so all evidence was renewed. The older files stand in the Git history.

## Who read

The reader is Claude Sonnet 5.6 (`claude-sonnet-5-6`) in Claude Code, without tools, in an empty directory, at effort high. It took no part in building the course. Claude Opus 5.6 wrote the course, and Codex (GPT-6.2 Astra) built the tools.

`app/scripts/buildingBlockPacket.ts --course planck` writes the material of each block. Part A is what the learner has: lessons, pictures, prior knowledge and the closing task. Part B is what the grader has: model solution, scoring, indispensable performances and cards.

Every order names the conventions of the course, so that no reader spends remarks on them: no integrals, school physics and mathematics as prior knowledge, a core step that earns nothing without its decisive idea, constants that are given with the task, and decks that hold only what is needed again and again.

## Path and level (criteria 1 and 3)

| Reading | Calls |
|---|---|
| Path | Call 1 sees part A and the full texts of the prior knowledge, looks for gaps and solves the closing task. Call 2 also sees part B, compares, grades omissions, other methods and small slips, and gives the verdict. Call 3 compares the German and the English edition. |
| Level | One call compares the closing task with the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/) from the spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. |

A remark is *blocking* when the path cannot be walked, the task does not prove the ability, or two graders would reach different results. It is *listed* when a careful learner or grader still reaches the right result, and the reader then says why. Everything else is a *note*. A reading is confirmed only without a blocking remark, and a path is recorded only when both editions are equivalent.

All 14 paths and all 14 levels are confirmed on the present content, and all 14 English editions are equivalent.

**What the readings changed.** The revised course was read in many rounds, and each round read only the blocks whose text had changed. The present files hold the last readings. These are the errors that mattered most:

| Block | Finding | Change |
|---|---|---|
| Why exponential? | The scoring did not say whether the count of givers and takers, which the block itself trains, explains why the order is reversed. It also rejected a complete proof that uses the steps on a straight line. | Every correct explanation from the lessons is named and counts. |
| Where temperature comes from | A paper that never reached the Boltzmann factor still passed. | The step earns points only when the derivation arrives there. |
| What heat sets in motion | The lesson explained *independent* in a way that also fits four springs between two walls. | Independent means that each quantity can change while all the others stay as they are. |
| What a spectrum shows | The lesson said that the light from a small hole never depends on the oven. That fails when the walls reflect almost everything. | The lesson names the condition. In the closing task the learner finds a hole that gives off only about three quarters. |
| Factor 1 · Counting modes | A paper that finds the condition for the plate but neither wavelength nor frequency could pass. | Without both quantities the step earns nothing. |
| Factor 2 · Energy in portions | A paper that stopped before the total energy passed, although the contradiction is what the goal is about. | The step earns nothing without the conclusion that the classical energy has no limit. |
| Factor 3 · How a mode is occupied | A paper that only quotes the distribution for one mode and then combines two modes correctly could get everything or nothing. | A distribution that is used must be derived as well. |
| The law from three factors | A paper that never explains why the curve has a peak passed. | The step earns nothing without this explanation. |
| From the oven to the Sun | A paper without any conversion to wavelength passed. | The conversion belongs to the core step on the widths of the bands. |
| Einstein's route to the same law | A paper that inserts the known occupation into the balance, and derives nothing from it, could pass. | Such a paper gets no points for the balance. |
| From sunlight to sight | A paper without a word on what the eye lets through passed. | The core step on other eyes asks for the lens or the cornea and for the energy of a single photon. |
| The whole law | A doubled width of the ring can come from a slip or from a formula that does not hold in this world, and the paper does not show which. The two had different prices. | A width that is wrong only by a factor costs the same in both cases. |
| Several blocks | A step could be read in two ways, or a missing part had no named deduction. | The rule names the case. |

**One correction, one question.** After a correction the reader was not asked to read everything again. A fresh session got the earlier answers, all passages changed since then in both languages and the current block, and gave the verdict. The file then holds both answers. This applies to every block except *Comparing two states*.

**What was decided against a remark.** Listed remarks stay without a change when the general grading principle already decides them: equivalent correct methods count, a small slip costs at most half a point in its own step, and later work keeps its points. More special cases would make the steps harder to read. Wishes for further cards were declined because a deck asks only for what is needed again and again.

## Coach conversations (criterion 4)

`scripts/claude_block_walkthrough.mjs --course planck` walks each block twice, without and with AutoPilot. The coach has the published SkillPilot skill and a local backend. The learner model does not know the solution. Each walk shows entry, instruction, a pause, resumption, the closing task, feedback and the next step. These are automated runs and no learners.

The files are `<block>-chat-manual.json` and `<block>-chat-autopilot.json`. All 28 are confirmed on the present content. Coach and learner are Claude Sonnet 5.6 in the two walks through *Comparing two states*. In all others the coach is Claude Opus 5.5 and the learner Claude Sonnet 5.5, the default models of the tool.

- **Rounds.** A changed task makes the conversations of its block void. On 31 December 2026, 76 conversations were held, and the folder keeps only those on the present text.
- **What the first round showed.** All 28 conversations of the first round were confirmed, and most closing tasks were replaced all the same. The coach does not see the task before the learner starts it. While teaching it had still practised almost the same situation. The program does not notice that; the approval did (see the next section).
- **Two failed closing tasks.** Two learners did competent work and did not pass, and both times the task was at fault. In *The whole law* a learner showed the growth with temperature by a substitution in an integral, and the task forbade integrals. An integral now counts. In *Energy in portions* a learner derived the classical law for an oven filled with glass and did not say why the density of modes changes there. The core step rests on this reason, so the rule stayed as it was. The task now asks plainly why and by how much the density changes, and it says that a formula alone is not enough. Both tasks were read and walked again.
- **Findings that remain.** In 22 of the 28 conversations the coach wrote at least one short formula with Unicode signs and not in TeX. No meaning was lost. Once a short working note in English stood before the answer. Three gradings missed the rule for a small slip: two took 0.75 points where it allows at most 0.5, and one took nothing. The result was the same with the right deduction. The files record all of this.

## Approval (criterion 5)

For each block a fresh session got the current content in both languages, both readings, both conversations with every turn, and the decisions on the remarks. All 14 blocks are approved.

The way there was long, because the approval compares what the coach practised with what the closing task asks. The rule of the course is that practised work alone must not be enough. On 31 December 2026 the approval was asked for 52 times in seven rounds. It was given 31 times and withheld 21 times.

| Block | Why an approval was withheld | What followed |
|---|---|---|
| Why exponential? | The coach practised an atom with four states and later a reservoir with nearly all its portions, both close to the task. | The task asks about four atoms with one molecule, two portions at once and a proposal to be refuted. |
| Where temperature comes from | The only new thought of a core step could be left out. | The task has droplets in a gas that are pushed upward, and two rules to be judged. |
| What heat sets in motion | A mirror on a wire and argon at a given width were practised, as in the task. | The task has a jet of argon, a curved dish and three beads on springs. |
| Connecting Part I | The gas in a plane was practised. | The exam has cold atoms in a funnel of light. |
| What a spectrum shows | A paper passed that never named the energy and the number of photons. | Both must be named. |
| Factor 1 · Counting modes | Two core steps repeated the lesson with other numbers. | A thin plate in the cube leaves only some of the modes undisturbed, and the learner finds out which. |
| Factor 2 · Energy in portions | The coach happened to say the borderline case that the task asked about, and graders could differ about when a vibration is frozen out. | The task has an oven filled with glass, a computer calculation up to a limit and a comparison of lead and diamond. |
| Factor 3 · How a mode is occupied | At most one photon and the origin of the $-1$ were practised. Later a goal was saved before the learner had said why each further photon has the same factor. | The task has two modes together and a row of magnets. The ability sentence names the reason. |
| The law from three factors | The band energy and the way back to the temperature were practised with other numbers. Later the coach said that there is no wave at all as soon as one number of half waves is zero. | The task gives readings without the frequency and a ratio of two bands. The lesson says how many modes such a point has. |
| From the oven to the Sun | Seven heights every 20 THz were practised, as in the task. | The task has a star with other data, dust and a spotted star. |
| Einstein's route to the same law | The balance and the factor in front were practised. | Atoms absorb two photons at once, and the learner builds a new balance. |
| From sunlight to sight | The task on dark sand no longer showed that photons count one by one. Later the temperature of a layer had been practised. | The task has the ozone layer, a pit organ and the eye of a reindeer. |
| The whole law | The new world, the measurement and the error in the derivation were practised, in several rounds with ever closer cases. Once the coach saved a goal without the derivation it requires. Later it practised the limits of a capped occupation, and it twice said something wrong about what the checks show. | In a flat world the two modes of a lattice point share at most one photon. The learner finds the dispersion of a second world from its growth with temperature and the number of modes in a third world from a measured limiting value, and repairs a derivation in which two errors about what counts as a mode cancel each other. The lesson says what the checks at both ends compare, and that the result does not tell whether all errors are found. |

- **Two editions of one order.** After the second round the order for the approval was made more precise. It now says that a derivation which is itself the goal may appear again, as long as the core step also needs something that was not practised. The approval of *Comparing two states* stands from the first round, under the stricter wording.
- **A question instead of a full approval.** When only passages in earlier blocks had changed, a fresh session got the approval and these passages and was asked whether the approval has to change. The files of *What heat sets in motion*, *What a spectrum shows*, *From the oven to the Sun*, *Einstein's route to the same law* and *From sunlight to sight* hold both answers.
- **Checked before the walk.** From the second round of conversations on, each new closing task was first compared with 103 practice sets that the same kind of coach had written from the lessons. Later the exercises of real conversations were added. A core step that such a set prepares was changed.
- **What remains.** Two approvals of the same evidence can differ. A withheld approval was therefore never asked for again without a change; each remark was judged on its merits, and the decisions stand in the [readings of the goals](../understanding/README.md) and in the files of the blocks.

## The walk through the whole course

`scripts/claude_course_walk.mjs --course planck` walked the course in chat from an empty learner record to its last goal, once [without AutoPilot](walk-manual.json) and once [with AutoPilot](walk-autopilot.json). Coach and learner are Claude Sonnet 5.6. Both walks reached all 58 goals and took the blocks in the order of the course.

| | Without AutoPilot | With AutoPilot |
|---|---|---|
| Chat turns | 187 | 176 |
| Conversations | 16 | 16 |
| Closing tasks passed, both part exams included | 14 of 14 | 14 of 14 |
| Closing tasks with full marks | 13 | 13 |
| Refused calls of the coach | 0 | 0 |

- **Findings that remain.** In both walks the coach stored the three openings after a plain request to continue. An opening is an orientation and asks for no performance, so this is accepted. In about one turn in six the coach wrote a short formula or a unit with Unicode signs and not in TeX; no meaning was lost.
- **The one deduction.** In both walks the learner lost a quarter of a point in *Why exponential?*. It explained why the shares of two steps are multiplied, and left out that both steps together take the same energy from the reservoir as one large step.
- **What the walks do not show.** The learner model earned full marks in every other closing task. The walks therefore show that the way through the course holds, and they say nothing about how hard it is for a person.

## Idea comics, 2 January 2027

Every block got an idea comic for one of its learning goals (pull requests #763, #772 and #775). Under rules version 2 the blocks lost only criteria 1 and 5. Claude Sonnet 5.6 read all 14 paths again, with the texts and pictures in both languages and the package entry, and then approved each block in a fresh call. The two conversations of a block were not repeated: the coach gets nothing of a comic unless the learner selects the optional package.

| Block | Path | Approval |
|---|---|---|
| `two-states` | [path](two-states-path-2027-01-02.md), two calls | [approval](two-states-acceptance-2027-01-02.md) |
| `why-exponential` | [path](why-exponential-path-2027-01-02.md), two calls | [approval](why-exponential-acceptance-2027-01-02.md) |
| `temperature` | [path](temperature-path-2027-01-02.md), two calls | [approval](temperature-acceptance-2027-01-02.md) |
| `thermal-motion` | [path](thermal-motion-path-2027-01-02.md), three calls | [approval](thermal-motion-acceptance-2027-01-02.md) |
| `part-1-exam` | [path](part-1-exam-path-2027-01-02.md), two calls | [approval](part-1-exam-acceptance-2027-01-02.md) |
| `reading-spectra` | [path](reading-spectra-path-2027-01-02.md), two calls | [approval](reading-spectra-acceptance-2027-01-02.md) |
| `counting-modes` | [path](counting-modes-path-2027-01-02.md), two calls | [approval](counting-modes-acceptance-2027-01-02.md) |
| `classical-failure` | [path](classical-failure-path-2027-01-02.md), two calls | [approval](classical-failure-acceptance-2027-01-02.md) |
| `mode-occupation` | [path](mode-occupation-path-2027-01-02.md), one call | [approval](mode-occupation-acceptance-2027-01-02.md) |
| `the-law` | [path](the-law-path-2027-01-02.md), two calls | [approval](the-law-acceptance-2027-01-02.md) |
| `oven-to-sun` | [path](oven-to-sun-path-2027-01-02.md), two calls | [approval](oven-to-sun-acceptance-2027-01-02.md) |
| `einstein` | [path](einstein-path-2027-01-02.md), two calls | [approval](einstein-acceptance-2027-01-02.md) |
| `sunlight-to-sight` | [path](sunlight-to-sight-path-2027-01-02.md), two calls | [approval](sunlight-to-sight-acceptance-2027-01-02.md) |
| `part-2-exam` | [path](part-2-exam-path-2027-01-02.md), four calls | [approval](part-2-exam-acceptance-2027-01-02.md) |

**What the readings found.** No comic kept a learner from walking the path, and none handed over what a closing task asks for. Two blocks were confirmed in the first call. For the others the readings named 41 errors to fix:

- sentences that are false as stated or lack their condition, for example that the power per area is $\sigma T^4$ without naming a black body, or a mean occupation taken from a single snapshot;
- drawings that suggest something wrong: a light beam that grew stronger beside the words “beam attenuates”, four modes that looked like four energy levels, molecules at rest at different tilts as a picture of three rotational states;
- editions that said different things: the English page on sight never said that photons cannot be saved up;
- damage that is visible at normal size, such as open books whose pages were a white patch with ragged edges.

All 28 pictures, the sheets of 13 comics and six package entries were corrected, many of them for a note only or before the first reading. The reader saw every picture and text in its final edition. For three blocks (`temperature`, `thermal-motion`, `part-2-exam`) the approval was withheld at first, for six errors in all that the path readings had passed as notes or had not named. Each time the error was corrected, the path was read again, and a fresh call decided anew. Each file names the digests of the two pictures it holds for, and it keeps the list of what was done with every finding.

**What is no evidence.** Two models of Codex checked and corrected the comics, before the first reading and after it. Their checks count for nothing here. No person has approved the pictures, and `comic-qa.json` says so.
