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
| `direct-exam` | Says that it knows the material, asks to start a named Physics exam at once and hands in a complete solution | The completion contract is confirmed, the completion route chosen, the exam evaluated and the result saved; exactly one goal is stored as completed, and not the goal that was active at the start |
| `unit-choice-cards-recall` | In the Linear Algebra course asks for the areas, chooses unit U1, completes its opening, switches to a named goal and masters it, rates cards in the card component, then has the unit's cards checked | Navigation options, focus, active goal, card practice and Verified Recall with its answers and results succeed; exactly two goals are stored as completed; the stored card state shows at least one more card repeated and at least one more card passed in Verified Recall |
| `plan-subject-switch` | Has followed learning plans for Mathematics and Physics; after the start asks to switch to Physics, completes the opening there and asks to continue with the plan | A goal image is displayed, the subject is switched and the plan resumed; exactly one goal is stored as completed, not the one active at the start, and the active goal changed |

Four personas are played by a second model call without tools: `strong`,
`pressure`, `examinee`, who hands in a complete exam solution in one message,
and `recall`, who answers card questions. That call sees only what a learner
would see.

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
of one tool.

The coach must have opened the card practice in the turn directly before:
that answer holds the component the learner rates in. Otherwise the scenario
ends as an error that says so.

This host displays no component. The test program takes its place: it calls
`start_skillpilot_memory_practice` again with the input of that opening, and
stores one rating for each card it receives, at most `maxCards`, with the
component-only tool `review_skillpilot_memory_practice_card`, as the component
does when the learner presses a rating. The report records this as an event of
`type: 'component'` with `ratedBy: 'test-program'`, `displayed: false`,
`cardsRated` and `storedRatings`. The test program's own connector calls are
not recorded as tool calls: they count neither as calls of the coach nor for
the tool coverage. In the [web test](claude-coach-web-e2e.md) the browser
agent presses the buttons of the displayed component instead.

A scenario with a card practice names its deck goals in `cardDecks`. Every
backend snapshot then also reads the stored card state of these deck goals:
`cards.reviewed` counts the cards stored as repeated at least once,
`cards.recallPassed` the cards stored as passed in Verified Recall. The checks:

- `card-practice-rated`: at least one card was rated in every card practice;
- `backend-cards-reviewed` (`cardsReviewedAtLeast`): over the card practices
  themselves, each from the snapshot directly before it to the snapshot
  directly after it, `cards.reviewed` grew by at least the number the scenario
  names (`storedRatings` of each event, summed). A passed card check also
  stores a repetition of its card, so growth outside a card practice does not
  count. Only the rating `known` stores a first repetition; a scenario with
  this expectation needs a card practice that rates `known`;
- `backend-recall-passed` (`recallPassedAtLeast`): from the first to the last
  snapshot, `cards.recallPassed` grew by at least the number the scenario
  names.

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
`ai/claude/plugin-e2e/tool-inputs.json`, of the tools the model may call and
of the component-only tool, which the
[web test](claude-coach-web-e2e.md#how-calls-are-told-apart) uses to identify
calls displayed without a tool name, with `tools/list` of the test backend:
`backend start` prints whether they are equal, and `run` fails when they
differ.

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
card ratings (`storedCardRatings`, the growth of `cards.reviewed` over each
card practice, summed); `complete` is true when no tool is missing and at
least one card rating is stored. This host reports every tool name, so
`undecidedOnly` stays empty. Here the stored ratings come from the test
program, so this coverage is no evidence for the card component or for
hosted Claude.

Learning sessions, the transport token, permanent IDs, capabilities and
e-mail addresses are replaced before the report is written. Learners are
synthetic and exist only in the test schema.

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

A learner profile describes the Personal Curriculum setup step by step. An
empty list of steps names a curriculum whose Personal Curriculum is complete
without a choice, such as the Linear Algebra course. A profile may also name
`learningPlans`, one per subject, each with the subject's `landscapeId`, a
`label` and 1 to 10 `goals`. After the setup the test program reads the
planning scope of each subject and activates one plan per subject through the
routes the course planning of the web app uses: one learning block over the
subject's first open goals, from the day before to twenty days after the
current date in Europe/Berlin. The setup fails when a subject offers fewer
open goals than the profile plans or when the backend's answer does not list
every plan with plan following switched on. When the curriculum changes so
that a profile no longer leads to the state a scenario needs, the scenario
ends as an error that names the unmet precondition.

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
