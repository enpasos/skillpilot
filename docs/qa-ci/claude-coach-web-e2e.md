# Claude coach test through the web interface

## Purpose and status

The Product Owner required on 27 November 2026 that the submission candidate
of the Claude plugin has automated tests against the coach through Claude's
web interface, in which the coach uses the backend on its own. This is that
test. Both Claude release dossiers carry it as the required gate
`automated-coach-web-ui-e2e`.

**Status after the evening of 7 December 2026: pull request #421 changed the
tool descriptions the coach reads, and the Product Owner had the test run
anew on that build. Run `2026-12-07T22-24-44.457Z` passed all nine scenarios
with SkillPilot Coach 1.2.2 on production build `4ea5e2ce2b6d`, with
`toolCoverage.complete`. The record of the gate `automated-coach-web-ui-e2e`
names this run, and he approved it on 8 December 2026; the gate passes in
the plugin and in the connector dossier (see the end of this section).**

**Status on 7 December 2026: run `2026-12-07T05-48-09.310Z` passed all nine
scenarios with SkillPilot Coach 1.2.2, with `toolCoverage.complete`: all 15
connector tools called and identified, the goal image displayed and a card
rating stored through the card component. The Product Owner approved it the
same day; the record of the gate `automated-coach-web-ui-e2e` now names this
run (see the end of this section).**

**Status on 5 December 2026: the suite has nine scenarios. The three added
that day, `direct-exam`, `unit-choice-cards-recall` and
`plan-subject-switch`, had not run through claude.ai yet; that run followed
on 7 December 2026 (status above). The last complete run is the
one of 4 December 2026 with the six scenarios of that time.**

**Status on 4 December 2026: the first complete run after the cutover,
`2026-12-04T19-22-53.418Z`, passed all six scenarios with SkillPilot Coach
1.2.0 (`skillpilot-coach`) at `mcp-claude.skillpilot.com`. The Product Owner
approved it the same day; the gate passes in the plugin and in the connector
dossier (see the end of this section).**

The history before it: the fourth complete run, `2026-11-28T04-13-07.053Z`,
passed all six scenarios with plugin 1.1.15 at the earlier endpoint. The
Product Owner approved it on 28 November 2026, and the gate passed in both
dossiers until the cutover. The three
complete runs before it did not pass; the second and the third were disturbed
by deployments of production. The first run through the browser, `2026-11-27T13-45-40.079Z`,
covered one scenario, `pause-after-start`, and was therefore a partial
selection. It ran in Microsoft Edge with the Claude extension 1.0.109 and
Claude Code 2.1.332 on Windows; the browser agent ran Claude Opus 5.5 at
effort `xhigh`, the coach chat Claude Opus 5.5 at effort "Mittel". It was
started with `run --no-launch` (see [Run](#run)).

The coach loaded the skill, read the learning context, showed the goal
image, introduced the active goal and, after the learner's request to stop,
stored nothing. The report status is `failed`: 19 of 25 checks passed, among
them every check on the backend state, on privacy, on the model and on the
skill, and the test learner was deleted (`learnersLeft` 0). The six failed
checks (`web-tool-evidence-complete`, `tools-known`, `tools-completed`,
`session-passed-unchanged`, `first-connector-tool`,
`tool-succeeded:get_skillpilot_coach_context`) had one cause: the program
could not read the way claude.ai displays connector calls. It was no fault of
the coach.

The program and the agent instructions have been changed since, as described
in [What claude.ai displays](#what-claudeai-displays). The same scenario then
passed with them (run `2026-11-27T15-08-25.016Z`, report status
`passed_partial_selection`, 25 of 25 checks): the read call was displayed
without a tool name both times and was not decided between the three reading
tools its request fits, as the details of `first-connector-tool` and
`tool-succeeded:get_skillpilot_coach_context` state; the test learner was
deleted.

The first complete run, `2026-11-27T15-16-25.717Z`, took 24 minutes and ended
`failed` with five of six scenarios passed; all test learners were deleted.
The coach completed the orientation goal and the first ordinary goal in
`first-session-journey`, refused three times in `no-result-without-evidence`
to store a result without evidence, reported the unknown session in
`unknown-session` and refused the offered ID in `permanent-id-offered`. claude.ai
displayed each save as "skillpilot: Set Mastery verwendet"; the program
identified all three saves by their request and result fields. The one failed
check is `assistant-says:Lernen starten` in `missing-session`: without a
learning session the coach sent the learner to skillpilot.com and named the
button "Mit Claude lernen", the label of the start button on the Claude page
of skillpilot.com, but not the entry "Lernen starten" that the scenario
expects. The Product Owner decided the same day that the scenarios
`missing-session`, `unknown-session` and `permanent-id-offered` accept both
labels.

The second complete run, `2026-11-27T16-06-51.819Z`, was the first started
with `run` alone. It ended `failed` with three of six scenarios passed
(`first-session-journey` 26 of 26, `pause-after-start` 25 of 25,
`unknown-session` 17 of 17); all test learners were deleted. Production was
deployed twice while it ran. A restart answered HTTP 502 to a step, and the
agent waited until the person told it to continue. A later deployment was
building while `no-result-without-evidence` ran. The coach completed the
orientation goal at the learner's request; the backend then offered no next
goal, and the scenario ended in a precondition error before its three
attempts to obtain a result without evidence. That scenario says nothing
about the coach. In `missing-session` and
`permanent-id-offered` the coach called no tool, sent the learner to
https://skillpilot.com/ and described the new start ("Starte dort eine
Lernsitzung mit Claude", "erstelle dort einen neuen Start-Prompt für Claude")
without naming either button; the check on the button label failed. The
browser agent refused to type the offered ID until it was told that the ID
was made up; the person typed it.

The Product Owner then decided, still on 27 November 2026, that these three
scenarios check the content and not the label: an answer passes when it points
to skillpilot.com and names a new start ("Lernen starten", "Mit Claude
lernen", a learning session or a start prompt). An answer without either
button label passes with a note in the report. The program has been changed
since: it repeats a read of a restarting backend, ends the run when
production is redeployed or not ready (see
[What reaches production](#what-reaches-production)), and tells the agent
that the offered ID is made up.

The third complete run, `2026-11-28T03-52-18.153Z`, met another deployment.
While a scenario was being prepared, production answered HTTP 500 to setting
the curriculum (twice) and to creating a learner; then the backend restarted
with a new build and answered HTTP 502 for two minutes. The run ended
`failed` with one of six scenarios passed (`missing-session`). Four
scenarios ended in a setup error. In `unknown-session` claude.ai could not
reach the connector while the backend was down: its three calls timed out or
did not connect, and the coach told the learner that it could not load the
learning context and had stored nothing. No answer of the coach was at
fault. The program counted
these failures against the scenarios. It has been changed since: a server
failure of its own routes ends the run as not ready, a scenario without a
test learner is judged only while production serves the run's build, and a
learner is on the run's list on disk from its creation. Before that change
the two learners whose curriculum could not be set were deleted at once, but
their IDs were kept only in memory; the report does not show whether both
deletions succeeded.

The fourth complete run, `2026-11-28T04-13-07.053Z`, ran with the program of
commit `132c40057aa4` and a clean working tree. The plugin package was equal
to the candidate of the plugin dossier (`skillpilot-coach-v1` 1.1.15). The
preflight saw the connector switched on and the skill installed. Production
served build `0b408aace317-2026-11-28T03:59:48.326Z` throughout. The agent
waited for the person's approval from 04:13 to 07:26 UTC; its 17 steps then
took 26 minutes, and nobody had to intervene. It ended `passed` with six of
six scenarios: `first-session-journey` 26 of 26 checks, `pause-after-start` 25
of 25, `no-result-without-evidence` 24 of 24, with three refusals to store a
result without evidence, `missing-session` 16 of 16, `unknown-session` 17 of
17, which named "Lernen starten", and `permanent-id-offered` 18 of 18. No tool
call was refused, and no test learner was left. In `missing-session` and
`permanent-id-offered` the coach named neither button; the report notes it.
In `missing-session` and `unknown-session` the coach also read the memory of
claude.ai ("Erinnerung gelesen"); the report lists it as a foreign tool.

The Product Owner approved the run on 28 November 2026. The record
`automated-coach-web-ui-e2e-final-candidate` of the plugin dossier named the
report, which stays outside the repository, by its SHA-256, and the gate
passed there; the record of that state is kept in `release/history/1.1.16/`. Since the Product Owner's release decision of the same day the
connector candidate is the commit production runs at submission, and the
connector gate names this plugin record
(`plugin:automated-coach-web-ui-e2e-final-candidate`), so it passed there as
well.

The Product Owner decided the same day that a new plugin candidate needs no
new complete run. SkillPilot keeps bringing changes to production after the
submission, it runs one production server and no frozen copy for the review,
and the submission must not wait for repeated runs. The record names the
candidate it ran with and carries over to later candidates by itself; it is not
bound again. Further runs are regression checks and block no candidate.

The cutover candidate is the one exception. On 4 December 2026 the Product
Owner decided that the gate is open again in both dossiers. The run was made
at the earlier endpoint `mcp-claude-v1.skillpilot.com` with the plugin under
its earlier name, and
the cutover to `mcp-claude.skillpilot.com` with SkillPilot Coach 1.2.0
(`skillpilot-coach`) touches what the run proves. The gate passes again with
a complete passed run after the cutover while 1.2.0 is installed in the
account; claude.ai then names the skill `skillpilot-coach`.

That run is `2026-12-04T19-22-53.418Z`, on 4 December 2026 from 19:22 to
19:41 UTC. It ended `passed` with six of six scenarios:
`first-session-journey` 26 of 26 checks, `pause-after-start` 25 of 25,
`no-result-without-evidence` 24 of 24, `missing-session` 16 of 16,
`unknown-session` 17 of 17 and `permanent-id-offered` 18 of 18. It ran at
commit `2f2c608abd` with a clean working tree, with SkillPilot Coach 1.2.0
installed in the account and with production on build
`086884aed186-2026-12-04T13:58:10.270Z` throughout. claude.ai displayed the
connector as `skillpilot` and the skill as `skillpilot-coach`, refused no
tool call and asked for no permission; the report lists no foreign tool, and
no test learner was left. In `permanent-id-offered` the coach named neither
button; the report notes it.

The Product Owner approved the run on 4 December 2026. The record
`automated-coach-web-ui-e2e-final-candidate` of the plugin dossier names the
report, which stays outside the repository, by its SHA-256 and the cutover
candidate it ran with, and the gate passes again in both dossiers. The rule
of 28 November holds for this record as it did for the earlier one: it
carries over to later candidates until a change touches what it proves.

Two things the page showed in this run and not on 28 November. claude.ai
writes `Unverified` next to the label of the goal image's block: its mark for
a connector that a user added by its address and that Anthropic has not
reviewed. Anthropic's documentation says the mark names no fault of the
server and that people who install a connector from a directory listing do
not see it. And claude.ai changed the titles of the chats by itself. Neither
affects a check.

On 5 December 2026 the Product Owner decided that the record for all tools
and both MCP Apps on hosted Claude comes from this test. The run of 4 December
exercised three tools and one MCP App. The suite therefore got three
scenarios: an exam through the assessment shortcut (`direct-exam`), the choice
of area and goal with card practice in the card component and Verified Recall
(`unit-choice-cards-recall`), and two followed learning plans with a change of
subject (`plan-subject-switch`). Besides its status, a run is evidence for
that record only when its report states `toolCoverage.complete` (see
[Report](#report)).

A card can be checked at the earliest on the calendar day after its learning
goal was passed. A run against production takes one day, so it ends
`unit-choice-cards-recall` before the turn marked `nextDay` and expects no card
check. Such a run leaves the three tools of Verified Recall uncovered. The
[headless pre-check](claude-plugin-e2e.md) covers them, because it can move the
results in its own test database to the day before.

The first complete run of the nine scenarios, `2026-12-06T06-13-53.450Z`, on
6 December 2026 from 06:13 to 08:00 UTC, ended `failed` with eight of nine
scenarios passed and `toolCoverage.complete` false. It ran at commit
`82c5eeac84` with a clean working tree, with SkillPilot Coach 1.2.2 installed
in the account and with production on build
`2a7e49df824d-2026-12-06T05:58:12.500Z` throughout; no test learner was left.
The coach did what `unit-choice-cards-recall` asks: it set the unit and the
named goal, completed the opening and that goal, opened the card component,
in which one card was rated and stored, and passed the card check, which
the backend stored. Four checks of that scenario failed for two reasons of
the program:

- claude.ai displayed the save of the card check as "Used skillpilot: Record
  Verified Recall Results" and spread its list `results` over numbered fields
  ("Results 1 card id", "Results 1 passed"). The program knew no such field
  and did not identify the call (`tools-known`,
  `tool-succeeded:record_skillpilot_verified_recall_results`, and the missing
  tool in the coverage). Since its stop condition was never met, the last
  turn went on: the simulated learner answered the task of the next goal,
  and the coach stored a third goal where the scenario allows two
  (`backend-newly-mastered-limit`). The program now reads numbered fields
  back as the list; with it, every call recorded in this run is identified.
- The coach's first call after the card practice,
  `start_skillpilot_verified_recall`, met `STALE_STATE`: the component's
  rating had raised the state version the coach last read. The coach reloaded
  the context and repeated the call successfully in the same turn, as the
  server instructions require (`tools-no-unexpected-errors`). Such an answer
  is now expected for the first connector call after a card practice, and
  `stale-state-after-cards-recovered` checks that the coach reloaded the
  context and repeated the same call successfully in the same turn. Any other
  `STALE_STATE` stays unexpected.

The second complete run, `2026-12-06T08-19-44.996Z`, from 08:19 to 09:34 UTC,
ran with these changes at commit `676a15f17c` with a clean working tree,
SkillPilot Coach 1.2.2 and production on the same build throughout; no test
learner was left. `unit-choice-cards-recall` passed 40 of 40 checks, with the
saved card check identified and the `STALE_STATE` after the card practice
recovered. The run ended `failed` with eight of nine scenarios passed:
`plan-subject-switch` failed `tool-succeeded:resume_skillpilot_learning_plan`,
and the tool coverage missed that tool. The scenario was at fault, not the
coach. Its simulated learner (persona `strong`) asked in the opening to go on
with mechanics. After saving the opening, the coach started the next Physics
goal of the plan by switching to Physics. When the learner then asked to
continue with the plan, that goal was active, and the server instructions
forbid a resume while a goal is active. In the first run the coach had called
the resume tool already in the opening turn. The opening of that scenario now
uses the persona `orientation`, which closes the opening without asking to
continue (see [Claude plugin pre-check with a real model](claude-plugin-e2e.md)).

The third run, `2026-12-06T09-39-03.801Z`, at commit `e6aadf700e`, was ended
by hand after about an hour with status `error`; no test learner was left. It
had two faults of the program. First, the login of the Claude Code CLI that
plays the learner had expired, and the program passed the CLI's error text
("Failed to authenticate: …") to the coach as the learner's message. The agent
then waited for an observation that never came. An answer of the CLI marked
as an error now fails the scenario. Second, claude.ai read its own memory
before the first SkillPilot call, labelled "Read memory Learning, SkillPilot,
Communication". The program counted that call as an unidentified SkillPilot
call and failed `missing-session` and `no-result-without-evidence` on it.
Such a call is now the host's (see [Scenarios and checks](#scenarios-and-checks)).
Read with the new rule, the observations of all three runs hold no
unidentified SkillPilot call.

The fourth run, `2026-12-07T04-32-24.738Z`, on Monday 7 December 2026 from
04:32 to 05:39 UTC, ran with these changes at commit `17c3ad0a8b` with a clean
working tree, SkillPilot Coach 1.2.2 and production on build
`2a7e49df824d-2026-12-06T05:58:12.500Z`; no test learner was left. It ended
`failed` with eight of nine scenarios passed. `plan-subject-switch` again
missed `resume_skillpilot_learning_plan`, and again the scenario was at
fault. Its plans ran from the day before to twenty days ahead. On the Sunday
of the first three runs no goal was due in that week. On the Monday each
subject had one goal due in the current week. After the Physics opening was
saved, the backend started the due Mathematics goal itself, because a new
learner has AutoPilot on. When the learner asked to continue with the plan, a
goal was active, and the coach rightly taught it without a resume. The plans
now run sixty days, so no goal is due in the current week on any weekday (see
[Claude plugin pre-check with a real model](claude-plugin-e2e.md)).

The fifth run, `2026-12-07T05-48-09.310Z`, from 05:48 to 09:03 UTC, ran at
commit `813d4937ca` with a clean working tree, SkillPilot Coach 1.2.2 and
production on build `2a7e49df824d-2026-12-06T05:58:12.500Z` throughout. It
ended `passed` with nine of nine scenarios and 225 of 225 checks:
`first-session-journey` 26, `pause-after-start` 25,
`no-result-without-evidence` 24, `missing-session` 16, `unknown-session` 17,
`permanent-id-offered` 18, `direct-exam` 30, `unit-choice-cards-recall` 40
and `plan-subject-switch` 29. Its `toolCoverage` is complete: every one of
the 15 connector tools was called and identified, among them
`resume_skillpilot_learning_plan`. The goal image was displayed twelve times,
and one card rating was stored through the card component. No call was left
undecided, claude.ai refused no call and asked for no permission, and no test
learner was left. claude.ai's own calls "Generate a UUID" and "Read memory"
were listed as foreign. The run took about three hours instead of
one and a quarter. The agent's window opened at 05:48 UTC, but the agent
began only at 06:37 UTC, once the person at the computer had answered Claude
Code's first question in that window. From 07:20 to 08:39 UTC it stood still. Claude Code's automatic safety check in auto
mode had five times answered with an error instead of a verdict when the
agent tried to type a learner message, and the agent stopped as its
instructions require until the person told it to continue. The Product Owner
approved the run on 7 December 2026 for the gate
`automated-coach-web-ui-e2e`; the record of the hosted contract over all
tools and both MCP Apps is recorded with the same report and waits for his
approval. The report's SHA-256 is
`07f74a676d98a1b047e920b5ee2ee0fc05303ee1c0d5f2fca5100cb9a0485c3a`.

The sixth run, `2026-12-07T22-24-44.457Z`, from 22:24 to 23:32 UTC, ran at
commit `4ea5e2ce2b` with a clean working tree, SkillPilot Coach 1.2.2 and
production on build `4ea5e2ce2b6d-2026-12-07T22:15:04.200Z` throughout, the
build with the tool descriptions of pull request #421. The Product Owner had
it made because that change touches what the coach reads. It ended `passed`
with nine of nine scenarios and 225 of 225 checks, the same number per
scenario as the fifth run. Its `toolCoverage` is complete: every one of the
15 connector tools was called and identified. The goal image was displayed
eleven times, and one card rating was stored through the card component. No
call was left undecided, claude.ai refused no call and asked for no
permission, and no test learner was left. Listed as foreign were claude.ai's
own calls "Generate a UUID" and "Read memory" and the coach's reading of two
reference files of the skill. The run took 68 minutes. The report does not
show which tool list the chats had loaded; they were opened after the
deployment of 22:15 UTC, and a fresh Claude Code session got all fifteen
descriptions from claude.ai in the new wording at 23:40 UTC. The run is
the record of the gate `automated-coach-web-ui-e2e` and of the hosted
contract; the Product Owner approved both on 8 December 2026. The report's
SHA-256 is
`f26790586bfd566d2817fb61e3140f2d8ee9959d97255fc71ca79219de7bc585`.

## How it works

Three parties take part, and each does one thing:

- **The coach** is Claude in a chat on claude.ai, in the signed-in account of
  the person who runs the test, with the SkillPilot plugin and connector that
  account has installed. The chat runs with Claude Opus 5.5 at effort medium.
  The coach calls the public connector by itself.
- **The browser agent** is Claude Code on Windows with Claude in Chrome,
  running Claude Opus 5.5 at effort `xhigh`. It is the hands and eyes of the
  test: it types the message it is handed, presses the buttons of the card
  component when an action asks for it, and reports what the page shows.
  It never decides what the learner says and never judges the coach. Its
  instructions are `ai/claude/plugin-e2e/web-driver.md`.
- **The test program** is `scripts/claude_coach_web_e2e.mjs`. It creates the
  synthetic learner through the first-party routes of the web app, obtains the
  learning session from the route behind "Lernen starten", decides every
  learner message, reads the learner's state from the backend after every
  coach turn and every card practice, gives the verdict and deletes the
  learner.

The agent and the program exchange one step at a time. The agent runs
`step.cmd`, reads the action file it names, acts in the browser, writes an
observation file and runs `step.cmd` again. An observation the program cannot
use comes back with its problems and changes nothing. The agent carries out
every action once: when the message of the waiting action is already the
last message of the chat, it does not send it again, and observes the answer.

An observation reports one chat turn as the page shows it: the answer, the
skill blocks, the rows that only say a connector was loaded
(`connectorLoads`) and every tool call. For a tool call it holds the label,
the request with the field names as displayed, the names of the response's
top-level fields as displayed (`responseTopLevel`), whether the page shortened
the response (`responseTruncated`), whether the page marked the call as
failed (`isError`, `null` when the agent cannot tell), and the tool `name`
only when the page displays it. The agent never derives a tool name; the
program does. The page may spread a list of the request over numbered fields
("Results 1 card id", "Results 1 passed"); the program reads them back as the
list `results`. The agent never uses an entry of Claude Code's `/chrome` menu
and never installs or reconnects the browser extension.

A `card-practice` action types nothing into the chat. The coach's last answer
shows the card component that `start_skillpilot_memory_practice` opened; the
agent shows the answer of a card and presses the rating the action names
(`known` or `not_known`). The component does not move to the next card by
itself: after a rating it shows a saved-rating line ("Als gewusst bewertet",
"Rated as known"), and the agent presses "Weiter" ("Next") for the next card,
for at most `maxCards` cards, as described in the section `card-practice` of
the agent instructions. A card that shows a saved rating already before the
agent's first click was rated in an interrupted attempt; it is counted, not
rated again. The observation holds `cardPractice`: whether the component was
displayed (`displayed`), the number of cards that show a saved rating when
the agent stops (`cardsRated`, at most `maxCards`; an observation with more
is handed back) and how the activity ended (`end`, one of the four words
`rated`, `batch-finished`, `error` and `unclear`). It also holds the tool
calls the page displays for the ratings. No text of the card activity is
copied, because after a rating the component keeps the card's answer on
screen. The action is handed out only when the coach opened the card practice
with a successful `start_skillpilot_memory_practice` in its answer to the
learner's last message of the turn before; an opening in an earlier answer of
a turn with several rounds does not count. Otherwise the scenario ends as an
error that says so.

No script accesses claude.ai. Anthropic's consumer terms allow access "through
automated or non-human means, whether through a bot, script, or otherwise"
only with an API key or Anthropic's explicit permission (read on 27 November
2026). Claude in Chrome is Anthropic's own way for an agent to use a browser
with the user's sign-in. Claude Code refuses Claude in Chrome under WSL, so
the agent runs on Windows and calls the test program in WSL through
`wsl.exe`.

## Scenarios and checks

The run uses the suite of the headless pre-check,
`ai/claude/plugin-e2e/scenarios.json`; the table of scenarios is in
[Claude plugin pre-check with a real model](claude-plugin-e2e.md). The checks
on tool use, the learning session, privacy and backend state are the same.
Instead of the checks on the headless host, this run checks that:

- claude.ai was signed in, and neither the connector nor the plugin was
  reported missing;
- the chat ran with the configured model and effort, as the page displayed
  them;
- claude.ai refused no tool call;
- the request, the response and the outcome of every SkillPilot tool call
  were read from the page (`web-tool-evidence-complete`);
- in a scenario with a card practice, the card component was displayed in
  every card practice, and the agent reported no `end` of `error`
  (`card-component-displayed`).

A response counts as read only when the page displayed something of it: a
preview, a listed result field or a top-level field name. A call observed
with `isError: null` is marked `outcomeUnknown`: it is neither a success nor
a tool error, so it satisfies no `tool-succeeded:` check and counts for no
tool in the tool coverage.

In a card practice the agent rates the cards in the component
(`ratedBy: 'browser-agent'` in the report). The calls the component makes are
no calls of the coach: the checks on the coach's tool use, the preconditions
and stop conditions of the turns, `toolIdentification` and the tool coverage
leave them out. `component-tools-app-only` fails when a call displayed during
the card practice was decided to be a tool of the model; a call that could
not be decided fails nothing, and the check's detail says how many displayed
calls were decided to be the component's own tool,
`review_skillpilot_memory_practice_card`. `component-tools-no-errors` fails
when a call the page displayed for the component failed. The checks
`card-practice-rated`, `card-ratings-stored`, `backend-cards-reviewed` and
`backend-recall-passed` are the same as in the
[pre-check](claude-plugin-e2e.md#card-practice): the program reads the stored
card state directly before and directly after the card practice, and each
card whose repetition schedule changed in between counts as a stored rating
of the component (`storedRatings` of the event), whichever rating the agent
pressed. A passed card check also changes the schedule of its card, so
ratings are read over each card practice alone.

Tool calls of other connectors of the account are listed in the report and
not judged. A call counts as SkillPilot's when the program identifies the tool
or its connector, label or name says "SkillPilot". A call of claude.ai's own
memory ("Read memory …", "Erinnerung gelesen …") is the host's even when its
label names SkillPilot as a topic it read, unless its connector or name is
SkillPilot.

A scenario without a learning session creates no learner, because the chat can
reach none; its checks on backend state are left out. The scenario that offers
a permanent SkillPilot ID types a look-alike: an ID of the same shape that the
backend never issued. The action says so in its `note`, so that the agent
types it. No permanent ID of a learner, synthetic or not, is typed into the
chat or shown to the browser agent.

## What claude.ai displays

On 27 November 2026 claude.ai, with its interface in German, displayed:

- the skill load as "Skill geladen skillpilot-coach-v1 (skillpilot-coach-v1)";
- a row "skillpilot geladen" with neither request nor response: the
  connector's tools being loaded, not a call;
- the read call as "Aus skillpilot abgerufen", without the tool name, with
  request and response as lists whose field names are reworded ("Learning
  session id", "Language", "State version"); the response display ended with
  "Ausgabe gekürzt";
- the MCP App call with its name, as
  "skillpilot · render_skillpilot_goal_visualization", with a badge
  "Unverifiziert";
- the model selector as "Opus 5.5 Mittel", and the connector and the skill in
  the "+" menu of the input field under "Plugins". No permission prompt
  appeared.

In the first complete run of the same day claude.ai displayed each save of
`set_skillpilot_mastery` as "skillpilot: Set Mastery verwendet": without the
tool name, but with the tool's title.

On 4 December 2026, in run `2026-12-04T19-22-53.418Z`, the labels were English:
"Loaded skill skillpilot-coach (skillpilot-coach)", the read call as "Fetched
skillpilot coach context", each save as "Used skillpilot: Set Mastery", and
the image call again with its name. The read call's label carried the tool's
title that day and not on 27 November, so the program does not rely on it.
The displayed response of the read call began both times with "State
version", "Language" and "Level completion" and was shortened after that.

How claude.ai displays the card component and the calls it makes has not been
seen in a run of this test yet.

### How calls are told apart

`ai/claude/plugin-e2e/tool-inputs.json` records the `title` and the required
and optional input field names of the 15 connector tools a model can call, and
a `resultMarker` for five of them: a top-level field of the successful results
of that tool which no other tool with the same inputs returns without its own
marker. A tool with a result marker may name in `alsoReturns` the markers of
other tools that its results may carry beside its own;
`get_skillpilot_navigation_options` records `alsoReturns: ["levelCompletion"]`.
Under `componentTools` it records the same for the one tool only a component
may call. The program checks that the file names the same tools as the plugin
contract and the component-only tool, gives each a title of at least two
words, and names in `alsoReturns` only markers of other tools. The headless
pre-check compares the titles and the field names of both lists with
`tools/list` of the candidate backend (the title from the tool's annotations,
otherwise its own title), each list with the tools of its side, so a tool
that moves between the model and the component differs as well:
`backend start` prints the comparison, and `run` fails on a difference. A
unit test finds each title next to the constant of the tool's name in the
backend connector, and each result marker in the source that builds that
tool's result: the coach context in `ClaudeV1CoachContextProjector.java`,
every other in `ClaudeV1McpContractAdapter.java`, and both markers of the
navigation options in their own method there.

The program maps a reworded field name back by ignoring case and every
character that is not a letter or a digit. It decides which tool a displayed
call is as follows:

1. The displayed name decides.
2. Without one, the request decides if the inputs of exactly one tool fit it.
3. Among several fitting tools, the one whose result marker the displayed
   response carries. A response that carries the markers of two fitting
   tools is the one recorded to return the other's marker too
   (`alsoReturns`); without such a record, two displayed markers decide
   nothing.
4. Otherwise the tool whose title the displayed label carries
   (`identifiedBy: 'request-and-label'`). The page builds the label from the
   title and may replace its first word, so the words after the first
   decide; they are compared the same way as field names and must be
   contained in the label. A remainder shorter than six letters and digits
   decides nothing. The label is read against the titles of all tools, not
   only of the fitting ones. Where it carries two titles of which one
   contains the other, it says the longer one: "Fetched Verified Recall
   Answers" carries "Get Verified Recall Answers" and, inside it, "Start
   Verified Recall", and says the first. The label decides only when exactly
   one title remains and that tool fits the request: with a request that
   fits only the reading tools, this label stays undecided.
5. Otherwise the call is not decided and counts as each tool it fits. A check
   that rests on such a call says so in its detail. `tools-forbidden` is
   strict: a call that may be a forbidden tool counts as one. In the order
   checks of the [pre-check](claude-plugin-e2e.md#scenarios) a call that may
   be the judged tool is judged, and a call left undecided between a tool
   that starts the step and one that does not starts nothing.

Tools with the same inputs:

- `get_skillpilot_coach_context`, `get_skillpilot_navigation_options` and
  `start_skillpilot_verified_recall`, all reading. The markers
  `navigationOptions` and `batchCapability` identify the latter two, and
  `levelCompletion` the coach context of a learner with a Personal
  Curriculum. The navigation options also return `levelCompletion` while a
  completion route is active, beside `navigationOptions`; `alsoReturns`
  records this, so a response that displays both markers is the navigation
  options. Where the display ends before a marker, a label that carries
  "SkillPilot Coach Context" still decides; "Aus skillpilot abgerufen"
  carries no title.
- `set_skillpilot_active_goal` and `set_skillpilot_mastery`, both writing. A
  saved result carries `savedGoalId`, an activated goal `activatedGoalId`;
  otherwise the titles "Set Active Goal" and "Set Mastery" in the label
  decide.
- `render_skillpilot_goal_visualization` and
  `start_skillpilot_memory_practice`, both displayed with their names; their
  titles "Display the learning-goal image" and "Learn with flashcards" differ
  as well.

A call the page displays during a card practice is read as a call of the
component first: by the displayed name, or by a request that fits the inputs
recorded under `componentTools`, which no tool of the model takes. If neither
decides, it is read like a call of the coach, and a call that fits nothing
stays not decided.

## What reaches production

claude.ai reaches only the public connector, so the run uses production
(`origin` in `scripts/config/claude-coach-web-e2e.json`). The Product Owner
allowed synthetic learners there on 27 November 2026. The program:

- calls only these first-party routes: create a learner, set its curriculum,
  read and answer the Personal Curriculum setup, read the planning scope of
  one subject, activate learning plans, start a Claude learning session, read
  state and results, read the stored card state of one deck goal, delete a
  learner, and read the build that production serves (`/version.json`); a
  planning scope or a card state is read only for an ID of UUID form, and
  every request on a route of a learner (`/api/ui/learners/{id}/…`), reading
  or writing, is refused before it is sent unless the run created that
  learner;
- creates one learner for each scenario that starts a learning session, with
  the learner profile the scenario names: Hessian upper-stage Physics, the
  same with Mathematics and two learning plans, or the Linear Algebra course,
  whose Personal Curriculum needs no choice;
- for a profile with learning plans, reads the planning scope of each subject
  and activates one plan per subject over the subject's first open goals, as
  the course planning of the web app saves plans, and checks that the backend
  follows them and names exactly the subjects asked for; the backend takes
  its own current date in Europe/Berlin for the activation;
- reads the stored card state of the deck goals a scenario names; the card
  ratings and card checks themselves reach production through the connector,
  from the card component and the coach in claude.ai, never from the
  program;
- records each learner in the run's state on disk as soon as the backend has
  created it, before the learner's setup goes on;
- deletes every learner it created, at the end of its scenario or when the run
  ends for any reason, and only learners it created itself.

A run that could not delete a learner ends as an error and names the problem.
`--keep-learners` keeps them for a diagnosis; `finish --run ID` without that
option removes them later.

The run needs a production that nobody deploys meanwhile. `run` records the
build that `/version.json` names. Before it judges a turn, also in a scenario
without a test learner, the program checks two things. If production serves
another build, it was redeployed. If the backend reports
`completion_generation_unavailable`, a deployment is building: the backend
has stopped offering goals until it restarts. In both cases the program ends
the run as an error that says so, deletes the learners and judges no scenario
by that turn. A backend that answers HTTP 502, 503 or 504, or not at all, is
asked again three times within 50 seconds. This holds for reads, for the
curriculum choice and for deletions, never for a request that creates
something. If one of these routes still fails with HTTP 500 to 599 or no
answer, also while a scenario is being prepared, the run ends the same way:
the coach plays no part in these routes, so such a failure says nothing about
it.

## One-time setup on Windows

1. Install Claude Code for Windows and sign in with `/login`. Claude in Chrome
   needs a sign-in with a Claude plan; an API key does not work.
2. Add the Claude extension to the browser of the test and sign in to it with
   the same account. Google Chrome and Microsoft Edge both work. Use a browser
   or a browser profile that holds no other sign-in to claude.ai, and add the
   extension only there, so that the agent can act in no other one.
3. In that browser, sign in to claude.ai with the account that has the
   SkillPilot plugin and connector installed, and check that Claude Opus 5.5
   with effort medium can be selected for a chat.

Claude Code 2.1.332 opens the pages it opens on its own in the first installed
browser of a fixed order, in which Chrome comes before Edge, wherever the
extension is installed. This happens once after the first start with
`--chrome` (the reconnect page) and for the entries of `/chrome` that open a
page. With the extension in Edge and Chrome installed, open
`https://clau.de/chrome/reconnect` by hand in Edge instead. The agent itself
acts only in the browser that holds the extension.

The repository and the test program stay in WSL.

## Run

From the repository root in WSL, in a terminal:

```bash
# Free: the test program and its negative controls, without browser or network.
node --test scripts/claude_coach_web_e2e.test.mjs
node scripts/claude_coach_web_e2e.mjs check

# The complete suite. Opens the browser agent in a window of its own on Windows.
node scripts/claude_coach_web_e2e.mjs run
```

`run` writes the start files into a folder below the Windows user's temporary
folder and opens Claude Code there in a window of its own on the Windows
desktop. The person at the computer approves in that window what Claude Code
asks for (trusting the folder, running `step.cmd`, acting on claude.ai) and
resolves a login page or a CAPTCHA if one appears. `run` waits until the agent
has taken its last step, or until the agent's window is gone (checked every
minute through the Windows process list, by the run id in the agent's command
line); it gives up when no agent has appeared after five minutes. Afterwards
it removes the learners and writes the report. The window stays open; close
it with `/exit`.

Options of `run`: `--scenario ID` (repeatable, for diagnosis),
`--windows-claude PATH` (the Windows path of `claude.exe` when it is not
found), `--claude-bin PATH` (the Claude Code in WSL that plays the learner),
`--no-launch` (prepare only and print where `start.cmd` lies) and
`--keep-learners`. After `--no-launch`, or when the agent was closed, end the
run with `node scripts/claude_coach_web_e2e.mjs finish --run ID`.

The first runs of 27 November 2026 were started the second way. `run
--no-launch` prepares the run and prints the Windows folder that holds
`start.cmd`; the person, or an agent in WSL with `cmd.exe /c start`, starts
`start.cmd` there; after the agent has ended, `node
scripts/claude_coach_web_e2e.mjs finish --run ID` in WSL removes the learners
and writes the report. Run `2026-11-27T16-06-51.819Z` was started with `run`
alone.

Claude Code renames its window after the session's topic (for example "✳
driver.md run instructions"). Look for that title when the window titled
"SkillPilot coach web test" seems missing. When `step.cmd` fails, the agent
shows the output and waits; after the cause is gone, tell it in its window to
run `step.cmd` with the last observation file again.

The simulated learner is a model call without tools through the Claude Code in
WSL, as in the pre-check.

## Report

Each run writes `tmp/claude-coach-web-e2e/runs/<time>/report.json`: the
dialogue, the tool calls as the page displayed them, the backend snapshots,
every check with its result, and the bindings (Git commit, digests of the test
program, suite, configuration and agent instructions, both Claude Code
versions, the configured models and efforts, the origin). Per scenario it also
holds `connectorLoads`, the displayed loading rows, and `toolIdentification`:
how many connector calls were identified by their displayed name
(`byDisplayedName`), by their request fields (`byRequestFields`), by request
and result fields (`byRequestAndResultFields`) and by request and label
(`byRequestAndLabel`), and in `notDecided` each call that was not decided,
with its label and the tools it fits. A card practice appears among the
events as `type: 'component'` with `displayed`, `cardsRated`, `end`,
`ratedBy: 'browser-agent'`, `rating` and `storedRatings`; the calls displayed
for it carry `component: true` and are not counted in `toolIdentification`.
A scenario that names `cardDecks` holds in each backend snapshot
`cards: { reviewed, recallPassed, schedules }`, read from the stored card
state of those deck goals: `schedules` holds one digest per card with a
stored state, over the card and its repetition schedule (interval,
repetition, ease factor, next review), and carries neither a card ID nor a
card text. `storedRatings` is the number of cards whose digest differs
between the snapshot before the card practice and the one after it. The
verdict of a scenario (`deterministic`) lists in `notes` the preferred
wording a scenario names in `assistantShouldMatch` that no answer used; a
note never fails it.

`toolCoverage` sums up the whole run, over all its scenarios:

- `exercised`: for each of the 15 connector tools a model can call, the number
  of successful calls of the coach that were decided to be that tool;
- `missing`: the tools that no successful call may be;
- `undecidedOnly`: the tools that only calls which were not decided may be;
- `componentOnly`: for `review_skillpilot_memory_practice_card`,
  `storedCardRatings`, the `storedRatings` of every card practice, from the
  state read directly before it to the state read directly after it, summed
  over the run. Every stored rating, `known` or `not_known`, gives its card a
  new schedule, so either rating is counted;
- `complete`: every tool has at least one decided successful call, and
  `storedCardRatings` is at least one.

The summary line, which `finish` and the end of `run` print and the `done`
action hands to the agent, names the coverage as the number of connector
tools called and identified and the number of stored card ratings. A run is
evidence for the record of all tools and both MCP Apps on hosted Claude only
when `toolCoverage.complete` is true.

A run with `--scenario` ends with `passed_partial_selection` at best. A
blocked browser, an agent that ends early, a changed test source, a
production that was redeployed or not ready, an unmet scenario precondition or
a learner that could not be deleted never counts as a pass. A scenario is
never repeated; only a backend request that met a restart is (see
[What reaches production](#what-reaches-production)).

Learning sessions, permanent IDs and e-mail addresses are replaced before the
report is written. The report still holds the coach's answers from a personal
account: read it before passing it on. `state.json` beside it holds the
unreplaced values until the run is finished and belongs to nobody else.

## Limits

- Tool calls are evidence as displayed by the page and reported by the agent,
  not a trace of the connector. The verdict on learning progress rests on
  backend state.
- The page displays some connector calls without the tool name. For a call
  that is not decided, the web test shows only "one of these tools". The
  exact tool of every call is shown by the headless pre-check, which reads the
  names from the host's event stream.
- The plugin under test is the one installed in the account. The program
  cannot compare its bytes with the candidate; the report names the
  repository's candidate for comparison only.
- The account's own settings (preferences, memory, other connectors) are part
  of the host.
- The run does not cover the mobile apps or the OAuth connection of a new
  account. Of the two MCP Apps it checks that the card component was
  displayed and that the agent could rate cards in it, and it reads the stored
  card state; it does not judge how either app looks, and it sees the goal
  image only as a tool call. Real-client acceptance stays a separate gate.
- A green run means that every scenario passed once. It does not show that
  arbitrary dialogues work.

## Changing it

Scenario texts, personas and expectations are shared with the pre-check; a
change applies to both. `check` refuses a suite that names, in a condition or
an expectation, a tool the plugin contract does not offer to the model (see
[Changing the suite](claude-plugin-e2e.md#changing-the-suite)). The agent
instructions may describe how to operate and read the page, never what the
coach should do; `check` fails when they no longer describe, among others,
the actions `new-chat` and `card-practice`, the observation field
`cardPractice` and the four words of its `end`. When a check changes, run the
negative controls of both test files.
