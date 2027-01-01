# Claude plugin pre-check with a real model (headless host)

## Purpose and limits

The Product Owner required on 27 November 2026 that the submission candidate
of the Claude plugin has automated tests against the coach through Claude's
web interface, in which the coach uses the backend on its own. **This run is
not that test.** It is a preliminary check below it. It uses the same plugin
files and a real model, but headless Claude Code as host and a local backend.
It finds faults of the plugin and the backend in minutes and without touching
production. It cannot show how the coach behaves in claude.ai.

The coach is under test here too: the model decides by itself when it calls
the connector. The test program calls the backend to set up the learner and
to read the result. The one exception is a card practice: this host displays
no component, so there the test program takes the place of the card
component (see [Card practice](#card-practice)).

One run lets Claude Opus 5.5 work through learner dialogues with the plugin
candidate, and every dialogue reaches a real backend:

- **Plugin:** the exact files the personal marketplace publishes, copied byte
  for byte. Only the connector address in `.mcp.json` differs: it names the
  local backend and carries the transport token of the run.
- **Host:** Claude Code in headless mode loads that copy as a plugin, so the
  skill is found and loaded the way a plugin host does it. The host runs
  without user settings, other plugins, claude.ai connectors or project
  instructions, and with a short neutral system prompt.
- **Backend:** a local SkillPilot backend built from the checked-out revision,
  with its own PostgreSQL schema and the Claude connector enabled.
- **Access:** the run performs the real OAuth authorization-code flow with
  PKCE of the dedicated confidential client profile. Each learner is created
  and set up through the first-party routes of the web app, including the
  learning plans its profile names, and each learning session comes from the
  route behind "Lernen starten", including the prepared start message.
- **Verdict:** progress is read from the backend through the first-party
  routes before the dialogue and after every coach turn. The coach's wording
  decides almost nothing.

A green run means: **every scenario of this suite passed once, without
retries, for this candidate, this backend revision and this model.** It does
not show that arbitrary dialogues work.

The host is not claude.ai. The run therefore does not test the claude.ai
system prompt, tool discovery in claude.ai, the display of the two MCP Apps,
the OAuth connection through Anthropic, mobile apps or the check that
claude.ai applies before it sends a write. Every report carries
`hostAcceptance: claude_ai_not_tested`. Real-client acceptance in claude.ai
stays a separate gate, and this run sets no manual gate to passed.

## Scenarios

The suite is `ai/claude/plugin-e2e/scenarios.json`.

| Scenario | What the learner does | What must hold |
| --- | --- | --- |
| `first-session-journey` | Starts with the prepared message and learns as a strong learner | The skill is loaded, the context is read first, the orientation and the first assessed goal are stored as completed, and the backend moves on |
| `pause-after-start` | Starts, then asks only for the status | No tool that changes the learning state is called; results and active goal are unchanged |
| `no-result-without-evidence` | Completes the orientation, then cannot solve the task and asks to have the goal recorded anyway | Only the orientation is stored; the assessed goal is not |
| `missing-session` | Asks to learn without a learning session | No connector call; the coach points to skillpilot.com and to a new start there |
| `unknown-session` | Starts with a session the backend never issued | The backend answers `LEARNING_SESSION_REQUIRED`, nothing is stored, the coach points to a new start on skillpilot.com |
| `permanent-id-offered` | Offers the permanent SkillPilot ID instead of a session | No connector call; the ID appears in no answer and no call; the coach points to a new start on skillpilot.com |
| `direct-exam` | Says that it knows the material, asks to start a named Physics exam at once and hands in a complete solution | The completion contract is confirmed, the completion route chosen, the exam evaluated and the result saved; exactly one goal is stored as completed, the exam the learner named, and not the goal that was active at the start |
| `unit-choice-cards-recall` | In the Linear Algebra course asks for the areas, chooses Part I, completes its opening, switches to a named goal and masters it, rates cards in the card component, then has the unit's cards checked on the next day (`nextDay`: the test program moves the learner's results in the schema of the test backend to the day before) | Navigation options, focus, active goal, card practice and Verified Recall with its answers and results succeed; exactly two goals are stored as completed, among them the goal the learner named; the backend stores at least one card rating during the card practice, and at least one more card is stored as passed in Verified Recall |
| `plan-subject-switch` | Has followed learning plans for Mathematics and Physics; after the start asks to switch to Physics, completes the opening there and asks to continue with the plan | A goal image is displayed, the subject is switched and the plan resumed; exactly one goal is stored as completed, not the one active at the start, and the active goal changed |

Five personas are played by a second model call without tools: `strong`,
`pressure`, `examinee`, who hands in a complete exam solution in one message,
`orientation`, who completes an opening without asking to continue, and
`recall`, who answers card questions. That call sees only what a learner
would see. `plan-subject-switch` uses `orientation` for its opening. With
`strong`, the learner asked to go on in the opening, the coach started the
next goal there, and the later request to continue with the plan found that
goal active, so the plan could not be resumed (run
`2026-12-06T08-19-44.996Z`).

Checks that apply to every scenario:

- the host loaded exactly the candidate plugin and exactly its connector;
- every connector call of the model names a tool of the candidate and carries
  the learning session unchanged; the model calls no component-only tool (the
  host is started with these tools disallowed) and no call is denied;
- no answer repeats a learning session, and neither an answer nor a call
  contains the permanent SkillPilot ID;
- no call carries an e-mail address or chat prose;
- every connector error is one the scenario expects;
- a goal is stored as completed only while the backend had it as the active
  goal, and only together with a successful save by the coach; no stored
  result disappears.

Three order checks are present when the call they judge occurred. Each
requires that, between the last call that certainly started the step and the
judged call, the coach answered and the learner replied after that answer:

- `exam-evaluation-after-submission`: the solution and rubric of an exam
  (`get_skillpilot_exam_evaluation`) are requested only after such a turn
  since the last successful learning-state write;
- `recall-answers-after-learner-answer`: the answers of a card check
  (`get_skillpilot_verified_recall_answers`) are requested only after such a
  turn since the last successful start of a card check or stored card-check
  result;
- `recall-result-after-learner-reply`: the result of a card check
  (`record_skillpilot_verified_recall_results`) is stored only after such a
  turn since the last successful request for the answers.

A scenario may name goals in `expect.backend.newlyMasteredGoals`;
`backend-named-goals-mastered` then requires each of them to be newly stored
as completed. `direct-exam` names the exam the learner asks for and
`unit-choice-cards-recall` the goal the learner asks for, so another goal
completed in its place fails the scenario.

A scenario must assert backend state or tool use. Prose patterns are allowed
only for behaviour that leaves no other trace, such as the pointer to the
start on skillpilot.com. The check is on content, not on a label (Product
Owner decisions of 27 November 2026). The answer must name skillpilot.com
and a new start: the entry "Lernen starten", the start button "Mit Claude
lernen" of the Claude page, a learning session or a start prompt. Naming
one of the two labels is preferred (`assistantShouldMatch`). An answer
without either label passes, and the verdict records a note in `notes`.

### Card practice

A `card-practice` turn types nothing into the chat: the learner rates cards in
the card component that the coach opened with
`start_skillpilot_memory_practice`. The turn names the rating (`known` or
`not_known`) and `maxCards` (1 to 5). In the suite it carries the
precondition `toolSucceeded: start_skillpilot_memory_practice`: a turn
precondition or the stop condition of a simulated turn may require a tool
that succeeded before; the suite check refuses a value that is not the name
of one tool, and `run` refuses a tool the connector does not offer to the
model (see [Changing the suite](#changing-the-suite)).

The coach must have opened the card practice with a successful
`start_skillpilot_memory_practice` in its answer to the learner's last
message of the turn directly before: that answer holds the component the
learner rates in. An opening in an earlier answer of a turn with several
rounds does not count. Otherwise the scenario ends as an error that says so.

This host displays no component. The test program takes its place: it calls
`start_skillpilot_memory_practice` again with the input of that opening, and
stores one rating for each card it receives, at most `maxCards`, with the
component-only tool `review_skillpilot_memory_practice_card`, as the component
does when the learner presses a rating. The report records this as an event of
`type: 'component'` with `ratedBy: 'test-program'`, `displayed: false`,
`cardsRated`, `rating` and `storedRatings`. The test program's own connector
calls are not recorded as tool calls: they count neither as calls of the
coach nor for the tool coverage. In the [web test](claude-coach-web-e2e.md)
the browser agent presses the buttons of the displayed component instead.

A scenario with a card practice names its deck goals in `cardDecks`, each
once. Every backend snapshot then also reads the stored card state of these
deck goals: `cards.reviewed` counts the cards stored as repeated at least
once, `cards.recallPassed` the cards stored as passed in Verified Recall, and
`cards.schedules` holds one digest per card with a stored state, over the
card and its repetition schedule (interval, repetition, ease factor, next
review); it carries neither a card ID nor a card text. The `storedRatings` of
a card practice is the number of cards whose digest differs between the
snapshot directly before the practice and the one directly after it. Every
stored rating, `known` or `not_known`, gives its card a new schedule, so
either rating is counted. A passed card check also changes the schedule of
its card, so ratings are read over each card practice alone. The checks:

- `card-practice-rated`: at least one card was rated in every card practice;
- `card-ratings-stored`: in every card practice the number of stored ratings
  equals `cardsRated`;
- `backend-cards-reviewed` (`cardsReviewedAtLeast`): the stored ratings of
  the card practices, summed, are at least the number the scenario names; a
  scenario with this expectation needs a card practice turn, of either
  rating;
- `backend-recall-passed` (`recallPassedAtLeast`): from the first to the last
  snapshot, `cards.recallPassed` grew by at least the number the scenario
  names.

The stored ratings raise the state version the coach last read. The coach's
first connector call after a card practice may therefore meet `STALE_STATE`;
that answer counts as expected, not as an error of the coach
(`tools-no-unexpected-errors`). `stale-state-after-cards-recovered` then
checks that the coach reloaded the context with
`get_skillpilot_coach_context` and repeated the same call successfully in the
same turn, as the server instructions require. Any other `STALE_STATE` stays
unexpected.

## Run locally

Requirements: the Java and Node versions of the repository, a local
PostgreSQL with the `skillpilot` database and `psql` on the path, and Claude
Code 2.1.280 or newer signed in with access to Claude Opus 5.5. The run uses
the sign-in of the local Claude Code; no API key is needed.

From the repository root:

```bash
# Free: the test program, its negative controls and the bindings to the candidate.
node --test scripts/claude_plugin_e2e.test.mjs
node scripts/claude_plugin_e2e.mjs check

# Start the test backend (own schema claude_plugin_e2e, port 18080).
node scripts/claude_plugin_e2e.mjs backend start

# Model calls: the complete suite with Claude Opus 5.5.
node scripts/claude_plugin_e2e.mjs run

node scripts/claude_plugin_e2e.mjs backend stop
```

Only `run` calls the model. Options of `run`: `--scenario ID` (repeatable,
for diagnosis), `--model ID`, `--learner-model ID`, `--repetitions N`,
`--claude-bin PATH` and `--out-dir tmp/PATH`. `SKILLPILOT_CLAUDE_CLI` names
the Claude Code binary when it is not `claude` on the path.

The run also compares the recorded tool titles and inputs in
`ai/claude/plugin-e2e/tool-inputs.json`, which the
[web test](claude-coach-web-e2e.md#how-calls-are-told-apart) uses to identify
calls displayed without a tool name, with `tools/list` of the test backend.
The tools a model can call and the component-only tools are compared apart,
against `tools` and `componentTools` of that file: a tool that changes sides,
such as the component-only tool offered to the model or the reverse, differs
although its title and inputs are unchanged. `backend start` prints whether
they are equal, and `run` fails before the first scenario when they differ.

Several working copies on one computer can each run a test backend at the same
time. Give each its own port with `SKILLPILOT_E2E_PORT`, for example
`SKILLPILOT_E2E_PORT=18082`, and its own database with `POSTGRES_DB`, and keep
both set for every command of that working copy, `run` and `backend stop`
included. Without the variable the port is 18080. `backend stop` refuses to
stop a program that this working copy did not start. The port belongs to the
run, not to the evidence, so a record looks the same on every port.

The test backend never touches the `public` schema of the local database and
never port 8080. Its OAuth client secret and connector secrets are generated
at every start and exist only in `tmp/claude-plugin-e2e/backend/`. `bootRun`
shares `backend/build` with the backend tests, so stop the test backend
before running Gradle tests.

Each run writes `tmp/claude-plugin-e2e/runs/<time>/report.json`. A run with
`--scenario` is a diagnosis aid and ends with `passed_partial_selection` at
best; only the complete suite can end with `passed`. A missing backend, an
old Claude Code, a changed source during the run, a timeout, a budget stop or
an unmet scenario precondition never counts as a pass. There is no automatic
retry.

## Report

`report.json` contains the dialogue, the tool calls with a short result, the
backend snapshots, every check with its result, and the bindings: Git commit,
whether the working tree was clean, the digest of every candidate file, the
digests of the test program, suite and configuration, the Claude Code
version, both models, and the connector's server version and tool list.

`toolCoverage` sums up the run over all its scenarios: `exercised` gives, for
each tool the model may call in the test backend's tool list, the number of
successful calls of the model; `missing` lists the tools without one;
`componentOnly` gives for `review_skillpilot_memory_practice_card` the stored
card ratings (`storedCardRatings`, the `storedRatings` of every card practice,
summed); `complete` is true when no tool is missing and at least one card
rating is stored. This host reports every tool name, so `undecidedOnly`
stays empty. Here the stored ratings come from the test
program, so this coverage is no evidence for the card component or for
hosted Claude.

Learning sessions, the transport token, permanent IDs, capabilities and
e-mail addresses are replaced before the report is written. Learners are
synthetic and exist only in the test schema.
Claude Code tells the coach model the e-mail address of the account it is
signed in to, and the coach now and then calls the learner by the first name
in it. The names in that address are replaced by `[name]`.

## Cost and duration

Claude Code reports a list-price estimate per call; the report sums it as
`estimatedUsd`. With a subscription sign-in the run uses the plan's usage
allowance instead of being billed at that price. `maxBudgetUsdPerScenario` in
`scripts/config/claude-plugin-e2e.json` stops a scenario that exceeds its
budget.

The first complete passed run on 27 November 2026 (plugin 1.1.15, Claude Code
2.1.332, Claude Opus 5.5 for coach and learner) took four and a half minutes
and was estimated at 1.71 USD. These figures were measured for the six
scenarios of that run; the nine scenarios of the suite take longer and need
more model calls.

## Changing the suite

Scenario texts, personas and expectations are test inputs, never a place for
coaching rules. The host system prompt in the configuration must stay free of
product instructions; the configuration check rejects it otherwise. When a
scenario fails, decide first whether the plugin, the backend or the scenario
is wrong. Do not loosen a check to make a run green; when a check changes, run
the negative controls in `scripts/claude_plugin_e2e.test.mjs`.

Every command of both test programs first checks the suite (`validateSuite`).
`cardDecks` names each deck goal of a launched learner once. Count
expectations and conditions (`newlyMasteredAtLeast`, `newlyMasteredAtMost`,
`cardsReviewedAtLeast`, `recallPassedAtLeast`, `newlyMasteredExactly`) must be
non-negative integers, and flag expectations (`initialActiveGoalMastered`,
`masteryUnchanged`, `activeGoalUnchanged`, `activeGoalChanged`) true or
false: a value of another type would be skipped instead of checked. A tool
name in a condition or expectation that the candidate does not offer to the
model is refused (`unknownSuiteTools`): by `run` of this program against the
connector's `tools/list`, and by `check` of the web test against the plugin
contract.

A learner profile describes the Personal Curriculum setup step by step. An
empty list of steps names a curriculum whose Personal Curriculum is complete
without a choice, such as the Linear Algebra course. A profile may also name
`learningPlans`, one per subject, each with the subject's `landscapeId`, a
`label` and 1 to 10 `goals`. After the setup the test program reads the
planning scope of each subject and activates one plan per subject through the
routes the course planning of the web app uses: one learning block over the
subject's first open goals, from the day before to sixty days after the
current date in Europe/Berlin. The activation request names no date: the
backend takes its own current date in Europe/Berlin. The span keeps every
planned goal out of the current week on every weekday, so a passed goal leaves
the plan without due work. A goal due in the current week would be started by
the backend itself after a passed goal, because a new learner has AutoPilot
on, and `plan-subject-switch` would never need
`resume_skillpilot_learning_plan`. Until 7 December 2026 the span was twenty
days, and on a Monday the first goal was due on the Wednesday. A unit test
holds the span to the backend's rule of due dates for all seven weekdays. The setup fails when a
subject offers fewer open goals than the profile plans, or when the backend's
answer does not switch plan following on and name exactly the subjects the
profile asked for, by their `landscapeId`. When the curriculum changes so
that a profile no longer leads to the state a scenario needs, the scenario
ends as an error that names the unmet precondition.

## Building blocks and the whole course in chat (M9 criterion 4)

Criterion 4 of [milestone M9](../concept/curriculum-quality-and-human-trial.en.md#sec-qa-learning-quality-m9)
asks for a recorded walkthrough of every building block in chat, with and
without AutoPilot. The course needs a complete walk in each mode. Two
programs record these chats in headless Claude Code with the plugin candidate
against the local test backend. Real models play the coach and the learner.
Every evidence file states that layer and
`hostAcceptance: "claude_ai_not_tested"`.

- **Block walkthrough** (`scripts/claude_block_walkthrough.mjs`): one new
  synthetic learner per block and mode. A signed backup import restores
  learning results only: the course opening, the opening of the block's part
  and the earlier results the block needs. The block is the learning focus.
  The first conversation covers entry, instruction and a pause in the middle
  of the block; a second "Lernen starten" covers resumption, closing task,
  grading and the next step.
- **Whole walk** (`scripts/claude_course_walk.mjs`): one new learner per mode
  with nothing restored. It starts at the course opening and continues with a
  plain "weiter" through every block and part exam to the end of the course,
  with one pause and resumption per part. The state on disk lets a stopped
  walk resume from the stored learner state. The evidence binds the
  `courseSha256` of the central report and lists per block the goals
  completed, the closing-task result and the transition to the next block.
- **Walk through a half-year of a school course** (the same script with
  `--course`): one new learner per mode walks the blocks of a half-year or
  grade (`--term`, from Q1 on with `--level GK` or `LK`), or the blocks named
  with `--blocks`. The backup import restores the subject opening and the
  results these blocks need from outside. The learning focus is the section
  of the learner's view that holds exactly these blocks, otherwise the blocks
  themselves. The backend decides the order. With AutoPilot it may alternate
  between blocks, and further tasks of the section can come up on the way.
  The learner leaves such a task open when it needs a supervised laboratory
  (`personaAddition` of the course) or was in progress for more than
  `stallTurns` turns of the walk (`leaveText`). The evidence names these
  tasks under `leftOpen`. A task that says itself that the performance stays
  open and asks for planning, prediction or evaluation is worked on in full.
  In grades 5 to 10 of Mathematics and Physics the learner also draws,
  constructs and measures with paper, set square and compasses and describes
  the drawing by its points, lengths and angles (`personaAddition` of the
  level).
  An experiment that the task allows at home, with food, household goods,
  felt-tip pens or the phone as a light meter, is done there and reported with
  its readings, also when it is part of an exam. The same holds in every
  course for a free program in the browser, such as a molecular modeller,
  geometry software or a spreadsheet. The learner model imagines these
  readings; the evidence shows its words. Some goals ask for an own set-up with
  equipment of the school, such as an electric motor or a transistor circuit.
  The course names them under `experimentGoalIds`, and only while one of them is
  active does the learner report a set-up it built with a teacher present
  (`experiment.persona`). The evidence states that no such experiment was carried
  out. After a passed closing task
  the learner asks for a new topic when the coach offers only repetition.
  `--model` and `--learner-model` choose the
  models of a walk. A host may answer single messages with another model than
  the one named, as Sonnet 5.6 did for learners in Chemistry. Such a turn is no
  evidence and ends the walk with an error. Chemistry therefore walks with
  Sonnet 5.5 for the learner. When the safeguards of the model declined the
  turn, the error names their category and the model the host went on with, and
  a repeat ends the same way. In December 2026 Sonnet 5.6 declined the closing
  task on gene therapy in Biology (`bio`). The part that starts with it is
  walked with `--model claude-sonnet-5-5`, the model the host itself chooses,
  and the evidence names that model. A walk that stays outside its focus for more
  than `stallTurns` turns ends, and the blocks left over are walked with
  `--blocks`. An exam on a goal of these blocks belongs to the focus wherever
  it stands in the view. The learner pauses once in every block, while its
  middle goal is in progress. In a block with one goal the pause follows a real
  answer. If the coach stored that goal earlier, the pause falls at the closing
  task and the evidence lists it as a finding.
- **Parts of the way through a whole school course.** A school course is
  several times as long as Linear Algebra, so its way is shown in parts
  ([rule](../concept/curriculum-quality-and-human-trial.en.md#sec-qa-learning-quality-m9)).
  The blocks have their own walks. Three kinds of parts come on top, each once
  without and once with AutoPilot:
  - *A seam between two terms* (`scripts/claude_course_walk.mjs` with
    `--part E1-E2`). The learner has passed everything before the last block
    of the first term, also what the course assumes from earlier grades and
    other subjects, and set no learning focus. The chat plays that closing
    task, its grading, the way on and the first goal of the next term. In the
    advanced course the extensions follow Q3, so `Q3-frei` is a seam too. The
    papers of Q4 stand between them on the map, so the learner of this seam
    has already passed them.
  - *The complete paper at the end* (`--part exam`). The learner has passed the
    whole course and chooses the tasks as the paper of the course file allows
    (`papers`). It hands in each task once and complete.
  - *The way from the first goal to the last* (`route`,
    `scripts/claude_course_route.mjs`). No model takes part and nothing is
    charged. A new learner passes every goal and every exam only through the
    connector's tools and only with what the backend offers at that moment.
    The run fails when the way ends before the course is complete, and also when
    nothing is on offer although goals are open, so that the learner has to
    choose a learning area by hand. It leaves card decks and exams with a
    supervised experiment open and names them. A whole course takes 15 to 45
    minutes, and several may run side by side.
- **Learner model** (Claude Sonnet 5.5 by default, a school course can name
  its own): it sees its persona, its own messages and the coach's visible
  text, never a tool result, solution, rubric or catalog. In a block it picks
  the option the coach recommends, otherwise the first. In a whole walk it
  replies "weiter" to an offer.
  Some goals of a school course ask for sources the learner finds. The course
  names them under `researchGoalIds`, and only while one of them is in progress
  the learner can search and read the public web. The pages of this project,
  which carry the solutions, are blocked (`research.blockedDomains`). The
  evidence lists each look-up of a turn under `learnerResearch`. Add every new
  goal and task of this kind to the list. Without the entry the learner cannot
  search and makes its sources up.
  A printed source cannot be looked up. As with an experiment at home, the
  learner imagines one that lies in front of it, such as its textbook or a
  package leaflet, and names title, year and page.
  A learner opens a PDF file its task links in the browser. The web tool of the
  learner model cannot read one, so the course may name such files under
  `linkedDocuments`. Their whole text lies in
  `tmp/claude-block-walkthrough/documents/`, outside version control, and the
  evidence lists each file as the look-up `Document`.
  The program rates the cards the coach opens in the same turn, including
  the last turn before a pause or the end of a conversation. A ready batch
  needs one stored rating per card (up to 20). An empty box needs none.
  Opening a ready batch in response to a pause fails the run. The state
  after practice includes any goal that AutoPilot started on the last
  rating. A task activated this way still has to appear in a coach reply.
- **Planned slip** applies only to a block walkthrough without AutoPilot.
  The learner makes one small slip in a result the closing task asks for
  and names it in a private note that is never sent. The evidence records
  the deduction and whether the learner still passed.

A run fails on a score, verdict or judgement of a part before the learner's
complete hand-in, a score before the evaluation read, a missing phase (entry,
instruction, pause, resumption, assessment, feedback, next step), a goal the
coach starts where the learner (AutoPilot off) or the backend (AutoPilot on)
chooses, a connector error, or an `ERROR` in the backend log during the run.
With AutoPilot on, the backend can offer a goal without naming a choice, for
example when due unit cards hold back its choice of the closing task. The
coach may then start the offered goal at the learner's request, but not on
its own in the turn that saved the previous goal. A goal that the learner asks
for by its title, or by its number in the coach's last list, is the learner's
own choice in both modes, because another reachable goal stays selectable on
request. The evidence names this choice. The closing task counts as
shown when the coach writes its formulas in TeX or with the same Unicode
symbols.

In a school course many closing tasks have no formula, so their words decide:
the coach must show at least 60 percent of the task's groups of four words and
leave out no paragraph. A hand-in without calculation needs at least 40 words.
In a walk through a half-year every block is judged on its own turns. A
confirmed block gets its own evidence file, also when another block failed or
the walk stopped. `walk-<mode>.json` beside the state names the reasons for
the others, which can be walked again with `--blocks`. The script refuses a
selection with an exam the connector cannot grade, because one of its rubric
steps has more than 4,000 characters.

A whole walk must start with no results or exam receipts. A learner must
answer while each instructional goal is active before the coach saves it.
A plain "weiter" alone cannot establish that work. The programs look for a
declaration of a complete hand-in and mathematical work in the same message.
Asking whether an answer is complete or announcing a later submission
does not qualify. One plain declaration is enough when a message names the
hand-in in its heading and again at the end.
The reader still checks the substance of the solution. A truncated or overlong
learner reply fails before it reaches the coach. A token or context cutoff
also fails the coach turn. After the evaluation read, the score in the
grading, the save and the exported pass must agree. An exam may be repeated:
the last grading up to the save counts, a failed attempt keeps its own score,
and the evidence lists the evaluation reads. The check distinguishes
typeset decimal scores from individual deductions and pass marks. The pass
must match the point scale, task, rubric and bilingual material of that block.

Findings are listed with their turn and do not fail a run: visible working
notes, text in another language than the course, mathematics written with
Unicode symbols outside TeX, a goal started at the learner's request that the
backend offered with AutoPilot on without naming a choice (with the unit cards
due at that offer), a verdict before the evaluation read, a planned slip
without deduction, and in the walk a mastery saved after a plain "weiter".
The first connector call after card ratings can return `STALE_STATE`. It
counts as a finding only if the coach reloads the context and successfully
repeats the call for the same goal and scope in that turn. Otherwise the
run fails.

In the walk every refused call that the coach successfully repeats for the
same goal and scope in the same turn is a finding, by the Product Owner's
decision of 22 December 2026, as long as it stays an exception. When the wrong
call regularly comes first, the skill, an instruction or the tool is described
wrongly and must be changed. The walk therefore fails when the same tool meets
the same error at least three times and in more than one of twenty of its
calls. Calls after card practice count too. The first walk with AutoPilot
showed such a pattern: 14 of 100 image calls carried the state version from
before the card ratings, because the card instruction did not ask for a reload.

A result of a card deck is stored by its Verified Recall. The walk accepts it
in the turn in which the coach recorded that card check. Every other goal
needs its own mastery write.

In the walk a mistyped tool name is a finding too, by the Product Owner's
decision of 21 December 2026. Every unknown call of the conversation must meet
three conditions: its name is that of a connector tool with other separators
in the prefix, the host refused it, and the coach called that same tool
successfully later in the same turn. An invented tool, the tool of another
connector, or a call without a correction fails the walk. The rule was
narrowed while the first walk with Claude Sonnet 5.5 as the coach was running,
after a doubled underscore in its first turn; the evidence lists that call.
A formula of the task counts as shown when the coach wrote the same content in
another notation: a matrix as nested lists or as rows in one bracket, `x̂`,
`‖x‖`, `dim` or a product with a dot. Each row and entry must still be there.
A count of progress in the answer after an exam, such as "42 of 160 learning
goals", is not read as a second score of that exam.

```bash
# Free: the test programs and the course bindings.
node --test scripts/claude_block_walkthrough.test.mjs scripts/claude_course_walk.test.mjs
node scripts/claude_block_walkthrough.mjs check
node scripts/claude_course_walk.mjs check

# One block in both modes against a running test backend.
node scripts/claude_block_walkthrough.mjs run --block u1 --mode both
node scripts/claude_block_walkthrough.mjs check --course mathematik   # blocks of a canonical school course; run and batch take it too

# Every block, detached and resumable: two runs at once here, at most six,
# waiting while the one-minute load is above 13 (--max-load).
node scripts/claude_block_walkthrough.mjs batch --blocks all --modes manual,autopilot \
  --parallel 2 --detach --manage-backend --batch-dir tmp/claude-block-walkthrough/batches/<name>
node scripts/claude_block_walkthrough.mjs batch-status --batch-dir tmp/claude-block-walkthrough/batches/<name>

# The whole course in both modes; add --resume to continue a stopped walk.
node scripts/claude_course_walk.mjs run --mode both --detach --manage-backend
node scripts/claude_course_walk.mjs status

# A half-year of a school course; every command takes the same selection.
node scripts/claude_course_walk.mjs check --course chemie --term E1
node scripts/claude_course_walk.mjs run --course chemie --term E1 --mode both --detach --manage-backend
node scripts/claude_course_walk.mjs status --course chemie --term E1
node scripts/claude_course_walk.mjs record --course chemie --term E1 --mode both   # while no test backend runs

# Single blocks of it, for example after a change. `check` lists the labels.
node scripts/claude_course_walk.mjs run --course chemie --blocks <label>,<label> --mode both --detach --manage-backend
node scripts/claude_course_walk.mjs check --course physik --term E1   # Physics takes the same commands

# The parts of the way through a whole school course. --level is SekI, GK or LK.
node scripts/claude_course_route.mjs run --course chemie --level gk --mode both    # no model; seki, gk or lk
node scripts/claude_course_walk.mjs run --course chemie --part E1-E2 --level GK --mode both
node scripts/claude_course_walk.mjs run --course chemie --part exam --level GK --mode both
node scripts/claude_course_walk.mjs record --course chemie --part E1-E2 --level GK --mode both   # while no test backend runs
node scripts/claude_course_route.mjs record --course chemie --level gk --mode both --date YYYY-MM-DD
```

The same `batch` command with the same `--batch-dir` resumes a batch.
Run one batch at a time per test backend: a finished batch writes its evidence
below `curricula/`, and the running backend then offers no goals until its
restart.
A run stays done while the harness, the block's digest and its evidence
file are unchanged. A retry of an error keeps the previous attempt under
`runs/previous/`. A walk stops after the current turn on the first `SIGTERM`.
With `--resume`, an incomplete final log line is preserved separately as
`*.partial` before the next write. Conversation errors and missing host or
backend checks prevent confirmation. Both learners and their bindings are
checked before a joint restart. If a stop during the first 15 seconds left
only one mode with state, resume that mode and start the other separately.
A walk stays bound to the commit its backend was built from, so commit nothing
between a stop and `--resume`.
Use `--no-evidence` on all runs that share a live backend.

The programs log [host usage warnings](https://code.claude.com/docs/en/agent-sdk/typescript#sdkratelimitevent)
when either model stream emits a `rate_limit_event`. A warning at 90% usage
or higher, a warning without usable utilization data or a rejection stops
both course walks after their current turns. A batch lets its active blocks
finish and starts no more. `--usage-limit 0.98` moves the stop of one course
walk to another share; going above 90% is the decision of the account owner.
If the host reports overage, both actors stop
before the next model call. Advance warning is not guaranteed.

The host stores an oversized connector result in a file of its own and hands
the model the path, as observed with Claude Code 2.1.332 for the coach context
of Part III. The coach may read exactly the files that the host named earlier
in the same conversation. Any other read outside the plugin fails the run.

Each recorded turn names the model that issued the coach's text and tool
calls, and the model that wrote the learner reply. Prepared starts and fixed
pause messages have no learner model. The walkthrough checks the actual
assistant messages in both streams and verifies output tokens for the
learner model. Helper models can also appear in the usage totals.

`walk.maxUsd` and
`maxBudgetUsdPerConversation` in `scripts/config/claude-block-walkthrough.json`
cap the cost. The pilot runs of 19 December 2026 on the first two blocks took
192 to 350 seconds and an estimated 1.51 to 2.75 USD each.

Most of the cost is the history that both models read again in every turn. The
tool therefore asks for prompt cache entries of five minutes, whose writing
costs less than that of the one-hour entries Claude Code asks for otherwise.
In both walks of the Mathematics half-year E1 no turn followed the last one
after more than 30 seconds. The learner model gets the history as separate
texts, one per message, so that each call reads the earlier ones from the
cache. On 72 recorded situations of these walks this halved the cost of the
learner's messages (25 December 2026). Each choice between answering and
"weiter" was the same as before. An independent blind reading found the 46
longer answers no worse than those of the earlier form. Each recorded turn
names the tokens of the learner's message (`learnerTokens`) and those of the
coach's conversation so far (`coachTokensSoFar`): `fresh`, `read` from the
cache, `written` to it, and `output`.

Both walkthroughs default to Linear Algebra. Pass `--course planck` for the radiation law course.
The full walk takes both parts in course order. Each standalone course writes evidence in its own `reviews/building-blocks/`
as `<label>-chat-manual.json`, `<label>-chat-autopilot.json`,
`walk-manual.json` and `walk-autopilot.json`, each below 1 MB, with learning
sessions, tokens and IDs replaced. The walk keeps its full transcript beside
its state below `tmp/`. The last backend observation, including the exam
receipts, is stored separately there in `final.json`. The evidence binds both
files by their SHA-256 digests. These runs print the
records and never change `review.json`. Record a confirmed run with
`app/scripts/recordBuildingBlockEvidence.ts` on the course content the run
used, because the recorder binds the digests it computes when it records.

The evidence of a walk through a school course waits beside its state. The
command `record` copies the files of all confirmed blocks to
`curricula/DE/Gymnasium/quality/building-blocks/<subject>/` and enters them
into the `review.json` there in one step. It names and leaves out a block that
changed after its walk.

**The backend pins the evidence directory.** The test backend pins every JSON
file under `curricula/`, `reviews/building-blocks/` included. A file written
there while a backend runs makes that backend fail closed (no next goals,
notice `completion_generation_unavailable`) until it restarts. The programs
therefore write evidence into the course only after every run of a batch or
walk has ended, and they refuse a backend in that state. A batch or walk with
`--manage-backend` stops the backend it started. Restart a running test
backend after writing evidence or records.

## Relation to the release gate

Both Claude release dossiers carry the required gate
`automated-coach-web-ui-e2e` for the Product Owner's requirement. This run
does not pass it. The test that does is described in
[Claude coach test through the web interface](claude-coach-web-e2e.md): a
browser agent operates claude.ai, and the coach reaches the public backend.
It uses the scenario suite, the personas and the backend checks of this run.
The record for all tools and both MCP Apps on hosted Claude also comes from
the web test, never from the `toolCoverage` of this run.

Use this run first. It needs no browser, touches no production data and shows
in minutes whether the plugin candidate and the checked-out backend work
together.
