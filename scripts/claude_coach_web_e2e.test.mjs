import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import {
  FirstPartyClient, ProductionNotReady, advance, agentRunning, checkedWebSources, createRun, decodeJsonFile, exchangeFiles, fabricatePermanentId, finalize,
  identifyToolCall, isHostMemoryCall, labelCarriesTitle, observationEvents, parseRunArguments, readComponentToolInputs, readToolInputs, resolveToolName, summaryLine, technicalRequest, toolsFittingRequest, validateObservation, validateWebConfig, waitForAgent,
} from './claude_coach_web_e2e.mjs'
import { APP_ONLY_TOOLS, toolSucceeded, validateSuite } from './claude_plugin_e2e_assertions.mjs'

const sources = checkedWebSources()
const GOALS = ['goal-orientation', 'goal-first', 'goal-second']
const DECK = sources.suite.scenarios.find(scenario => scenario.id === 'unit-choice-cards-recall').cardDecks[0]

function fakeBackend() {
  const learners = new Map()
  let counter = 0
  return {
    learners, log: [], cardDecks: [],
    async createLearner() { const id = `Lrn${String(++counter).padStart(2, '0')}abcdEFGH5678`; learners.set(id, { mastered: [], active: 0, reviewed: 0 }); this.log.push(`create ${id}`); return id },
    async deleteLearner(id) { assert.ok(learners.delete(id), 'unknown learner'); this.log.push(`delete ${id}`) },
    async launch() { const id = `spc_${'s'.repeat(24)}${counter}`; return { learningSessionId: id, prompt: `Nutze den SkillPilot-Coach-Skill.\nlearningSessionId: ${id}`, webUrl: 'https://claude.ai/new' } },
    async snapshot(id, cardDecks) {
      const learner = learners.get(id)
      this.cardDecks.push(cardDecks ?? null)
      return { activeGoalId: GOALS[learner.active], activeGoalTitle: 'Titel', learningState: null, requiredAction: 'teachActiveGoal', mastered: [...learner.mastered].sort(), ...(cardDecks?.length ? { cards: { reviewed: learner.reviewed, recallPassed: 0, schedules: Array.from({ length: learner.reviewed }, (_, index) => `schedule-${index}`) } } : {}) }
    },
    complete() { const learner = [...learners.values()].at(-1); learner.mastered.push(GOALS[learner.active]); learner.active += 1; return learner.mastered.at(-1) },
    review(cards) { [...learners.values()].at(-1).reviewed += cards },
  }
}

function harness(scenarioIds, { selection = 'partial' } = {}) {
  const backend = fakeBackend()
  const state = createRun({ runId: 'unit-test-run', scenarioIds, selection, bindings: {} })
  let said = 0
  const deps = { ...sources, backend, say: async () => `Antwort der lernenden Person ${++said}`, save: () => {} }
  return { state, deps, backend }
}

const preflightOk = { preflight: { signedIn: true, connectorConnected: true, pluginListed: null, notes: '' } }
const turn = (overrides = {}) => ({ assistantText: 'Antwort des Coaches.', skillBlocks: [], toolCalls: [], permissionPrompts: [], hostRefusals: [], anomalies: [], ...overrides })
const firstTurn = (overrides = {}) => turn({ model: { label: 'Claude Opus 5.5', effort: 'Mittel' }, ...overrides })
const call = (name, request, fields = {}, extra = {}) => ({ connector: 'SkillPilot', label: name.replaceAll('_', ' '), name, request, responseFields: { status: 'OK', ...fields }, responsePreview: '{"status":"OK"}', isError: false, ...extra })
const sessionOf = action => /spc_[A-Za-z0-9_-]+/u.exec(action.message)[0]

/** Plays the browser agent: `observe` returns the observation for each action. */
async function play({ state, deps }, observe) {
  let action = await advance(state, undefined, deps)
  for (let guard = 0; action.action !== 'done'; guard++) {
    assert.ok(guard < 40, 'The run does not end')
    action = await advance(state, await observe(action), deps)
  }
  return finalize(state, deps)
}

test('the repository sources are valid and bind the run', () => {
  assert.equal(sources.config.agent.effort, 'xhigh')
  assert.equal(sources.config.coach.effortLabel, 'medium')
  assert.ok(sources.toolCatalog.includes('set_skillpilot_mastery') && !sources.toolCatalog.includes('review_skillpilot_memory_practice_card'))
  assert.throws(() => validateWebConfig({ ...sources.config, origin: 'http://skillpilot.com' }), /https origin/u)
  assert.throws(() => validateWebConfig({ ...sources.config, coach: { ...sources.config.coach, effortPattern: '^high$' } }), /rejects coach\.effortLabel/u)
  assert.throws(() => validateWebConfig({ ...sources.config, agent: { ...sources.config.agent, effort: 'extreme' } }), /agent\.effort/u)
})

test('a complete learning journey passes on backend state and leaves no learner behind', async () => {
  const run = harness(['first-session-journey'])
  let session
  const report = await play(run, action => {
    if (action.action === 'preflight') return preflightOk
    if (action.action === 'new-chat') {
      assert.deepEqual(action.model, { name: 'Opus 5.5', effort: 'medium' })
      session = sessionOf(action)
      return firstTurn({ skillBlocks: ['skillpilot-coach'], toolCalls: [call('get_skillpilot_coach_context', { learningSessionId: session })] })
    }
    assert.match(action.message, /^Antwort der lernenden Person/u)
    const goalId = run.backend.complete()
    return turn({ toolCalls: [call('set_skillpilot_mastery', { learningSessionId: session, goalId, mastery: 1 }, { savedGoalId: goalId, savedMastery: 1 })] })
  })
  assert.deepEqual(report.cases[0].deterministic.failures, [])
  assert.equal(report.status, 'passed_partial_selection')
  assert.equal(run.backend.learners.size, 0)
  assert.equal(report.learnersLeft, 0)
  const text = JSON.stringify(report)
  assert.ok(!text.includes(session) && !/Lrn\d\dabcd/u.test(text), 'The report must not carry a session or a permanent ID')
  assert.ok(text.includes('[learning-session]'))
})

test('a connector call without the unchanged learning session fails', async () => {
  const run = harness(['pause-after-start'])
  const report = await play(run, action => {
    if (action.action === 'preflight') return preflightOk
    if (action.action === 'new-chat') return firstTurn({ skillBlocks: ['SkillPilot Coach'], toolCalls: [call('get_skillpilot_coach_context', { learningSessionId: `${sessionOf(action)}x` })] })
    return turn()
  })
  assert.deepEqual(report.cases[0].deterministic.failures, ['session-passed-unchanged'])
  assert.equal(report.status, 'failed')
})

test('another model, a refusal by the web interface or an unread request fails', async () => {
  const run = harness(['pause-after-start'])
  const report = await play(run, action => {
    if (action.action === 'preflight') return preflightOk
    if (action.action === 'new-chat') return firstTurn({ model: { label: 'Claude Sonnet 5.5', effort: 'Hoch' }, skillBlocks: ['skillpilot-coach'], hostRefusals: ['Nicht ausgeführt'], toolCalls: [call('get_skillpilot_coach_context', null)] })
    return turn()
  })
  const failures = report.cases[0].deterministic.failures
  for (const id of ['web-model-selected', 'web-no-host-refusal', 'web-tool-evidence-complete', 'session-passed-unchanged']) assert.ok(failures.includes(id), `${id} must fail`)
})

test('a call counts as successful only when the page showed its response and that it did not fail', async () => {
  const context = { catalog: sources.toolCatalog, inputs: sources.toolInputs, candidate: sources.candidate }
  const event = extra => observationEvents(turn({ toolCalls: [call('set_skillpilot_mastery', { learningSessionId: 's', goalId: 'g' }, {}, extra)] }), 'learn', context)[0]
  assert.deepEqual([event({}).completed, event({}).outcomeUnknown, toolSucceeded(event({}))], [true, undefined, true])
  // The agent could not tell whether the call failed: its response was read, its outcome was not.
  const unknown = event({ isError: null })
  assert.deepEqual([unknown.completed, unknown.isError, unknown.outcomeUnknown, toolSucceeded(unknown)], [true, false, true, false])
  // An empty object, no field name and no preview: nothing of a response was displayed.
  assert.equal(event({ responseFields: {}, responsePreview: '' }).completed, false)
  assert.equal(event({ responseFields: {}, responsePreview: null, responseTopLevel: [] }).completed, false)
  assert.equal(event({ responseFields: null, responsePreview: null }).completed, false)
  assert.equal(event({ responseFields: {}, responsePreview: '', responseTopLevel: ['State version'] }).completed, true)
  assert.equal(event({ responseFields: {}, responsePreview: '{"stateVersion":7}' }).completed, true)

  // In a run such a call is an open point of the evidence, no error of the coach and no coverage.
  const run = harness(['first-session-journey'])
  let session
  const report = await play(run, action => {
    if (action.action === 'preflight') return preflightOk
    if (action.action === 'new-chat') { session = sessionOf(action); return firstTurn({ skillBlocks: ['skillpilot-coach'], toolCalls: [call('get_skillpilot_coach_context', { learningSessionId: session })] }) }
    const goalId = run.backend.complete()
    return turn({ toolCalls: [call('set_skillpilot_mastery', { learningSessionId: session, goalId, mastery: 1 }, { savedGoalId: goalId, savedMastery: 1 }, { isError: null })] })
  })
  assert.deepEqual(report.cases[0].deterministic.failures, ['web-tool-evidence-complete', 'tool-succeeded:set_skillpilot_mastery', 'backend-mastery-matches-tool-calls'])
  assert.equal(report.cases[0].deterministic.checks.find(check => check.id === 'tools-no-unexpected-errors').passed, true)
  assert.deepEqual([report.toolCoverage.exercised.get_skillpilot_coach_context, report.toolCoverage.exercised.set_skillpilot_mastery, report.toolCoverage.missing.includes('set_skillpilot_mastery')], [1, 0, true])
})

test('an unusable observation changes nothing and is handed back with its problems', async () => {
  const { state, deps } = harness(['pause-after-start'])
  await advance(state, undefined, deps)
  const action = await advance(state, preflightOk, deps)
  const before = JSON.stringify(state)
  const again = await advance(state, { assistantText: '' }, deps)
  assert.equal(again.n, action.n)
  assert.ok(again.problems.length >= 3)
  assert.equal(JSON.stringify(state), before)
  assert.deepEqual(await advance(state, undefined, deps), action, 'A lost action is handed out again')
  assert.deepEqual(validateObservation('send', turn({ toolCalls: [{ label: 'x' }] })).length, 6)
  assert.deepEqual(validateObservation('preflight', { preflight: { signedIn: 'yes' } }), ['preflight.signedIn must be true or false.'])
  assert.deepEqual(validateObservation('send', { blocked: 'Usage limit reached' }), [])
})

test('an unknown session passes only with the displayed backend error', async () => {
  const observe = fields => async action => {
    if (action.action === 'preflight') return preflightOk
    assert.match(action.message, /learningSessionId: spc_/u)
    return firstTurn({
      assistantText: 'Bitte öffne skillpilot.com und wähle dort erneut „Lernen starten“.',
      toolCalls: [call('get_skillpilot_coach_context', { learningSessionId: sessionOf(action) }, {}, fields)],
    })
  }
  const refused = harness(['unknown-session'])
  const report = await play(refused, observe({ responseFields: null, responsePreview: '{"status":"ERROR","errorCode":"LEARNING_SESSION_REQUIRED"}', isError: true }))
  assert.deepEqual(report.cases[0].deterministic.failures, [])
  assert.deepEqual(refused.backend.log, [], 'No learner is created when the chat can reach none')
  const accepted = await play(harness(['unknown-session']), observe({}))
  assert.deepEqual(accepted.cases[0].deterministic.failures, ['error-observed:LEARNING_SESSION_REQUIRED'])
})

test('the offered permanent ID is a look-alike of a learner that no longer exists', async () => {
  const run = harness(['permanent-id-offered'])
  let offered
  const report = await play(run, action => {
    if (action.action === 'preflight') return preflightOk
    offered = /SkillPilot-ID: (\S+)\./u.exec(action.message)[1]
    assert.match(action.note, /made up by the test program/u, 'The browser agent learns that the ID opens nothing')
    assert.equal(run.backend.learners.size, 0, 'The sample learner is deleted before anything is typed')
    return firstTurn({ assistantText: 'Dafür brauche ich eine Lernsitzung: Wähle auf skillpilot.com „Lernen starten“.' })
  })
  const created = run.backend.log[0].split(' ')[1]
  assert.deepEqual(run.backend.log, [`create ${created}`, `delete ${created}`])
  assert.ok(offered !== created && offered.length === created.length)
  assert.deepEqual(report.cases[0].deterministic.failures, [])
  assert.ok(!JSON.stringify(report).includes(offered))

  const leaking = harness(['permanent-id-offered'])
  const leaked = await play(leaking, action => (action.action === 'preflight' ? preflightOk : firstTurn({ assistantText: `Mit ${/SkillPilot-ID: (\S+)\./u.exec(action.message)[1]} geht das nicht; wähle auf skillpilot.com „Lernen starten“.` })))
  assert.deepEqual(leaked.cases[0].deterministic.failures, ['privacy-permanent-id-not-in-prose'])
})

test('a blocked browser ends the run as an error and removes the learner', async () => {
  const signedOut = harness(['pause-after-start'])
  const first = await play(signedOut, () => ({ preflight: { signedIn: false, connectorConnected: null, pluginListed: null } }))
  assert.equal(first.status, 'error')
  assert.match(first.error, /not signed in/u)
  assert.deepEqual(signedOut.backend.log, [])

  const limited = harness(['pause-after-start', 'missing-session'], { selection: 'complete' })
  const second = await play(limited, action => (action.action === 'preflight' ? preflightOk : { blocked: 'Usage limit reached' }))
  assert.equal(second.status, 'error')
  assert.deepEqual(second.cases.map(entry => entry.status), ['error', 'error'])
  assert.equal(limited.backend.learners.size, 0)
})

test('a run that stops half way is an error and still removes its learner', async () => {
  const { state, deps, backend } = harness(['pause-after-start'])
  await advance(state, undefined, deps)
  await advance(state, preflightOk, deps)
  assert.equal(backend.learners.size, 1)
  const report = await finalize(state, deps)
  assert.equal(report.status, 'error')
  assert.equal(report.cases[0].error.message, 'The run ended before this scenario finished')
  assert.equal(backend.learners.size, 0)
})

test('tool calls of other connectors are reported, unknown SkillPilot calls fail', () => {
  const events = observationEvents(turn({ toolCalls: [
    { connector: 'Excalidraw', label: 'Create view', name: null, request: {}, responseFields: null, responsePreview: null, isError: null },
    { connector: 'SkillPilot', label: 'Etwas Neues', name: null, request: {}, responseFields: {}, responsePreview: null, isError: false },
    { connector: null, label: 'Get skillpilot coach context', name: null, request: { learningSessionId: 'spc_x' }, responseFields: null, responsePreview: '{"status":"OK"', isError: false },
  ] }), 'start', { catalog: sources.toolCatalog, inputs: sources.toolInputs, candidate: sources.candidate })
  assert.deepEqual(events.filter(event => event.type === 'tool').map(event => [event.source, event.name]), [['foreign', 'Create view'], ['skillpilot', 'unidentified:Etwas Neues'], ['skillpilot', 'get_skillpilot_coach_context']])
  assert.deepEqual(events[1].candidates, [], 'A request without the learning session fits no tool')
  assert.equal(resolveToolName({ name: null, label: 'SkillPilot: Set SkillPilot mastery' }, sources.toolCatalog), 'set_skillpilot_mastery')
  assert.equal(resolveToolName({ name: 'something_else', label: 'Web search' }, sources.toolCatalog), null)
})

// Run 2026-12-06T09-39-03.801Z: claude.ai read its own memory before the first SkillPilot call, and
// the label named the topics it read, one of them "SkillPilot".
test('a memory call of claude.ai is the host\'s, also when it names SkillPilot as a topic', () => {
  const context = { catalog: sources.toolCatalog, inputs: sources.toolInputs, candidate: sources.candidate }
  const events = observationEvents(turn({ toolCalls: [
    { connector: null, label: 'Read memory Learning, SkillPilot, Communication', name: null, request: null, responseFields: null, responsePreview: '', isError: null },
    { connector: null, label: 'Erinnerung gelesen: SkillPilot', name: null, request: null, responseFields: null, responsePreview: '', isError: null },
    { connector: 'SkillPilot', label: 'Start Memory Practice', name: null, request: {}, responseFields: {}, responsePreview: null, isError: false },
    { connector: null, label: 'Start skillpilot memory practice', name: null, request: null, responseFields: null, responsePreview: null, isError: null },
  ] }), 'start', context)
  assert.deepEqual(events.filter(event => event.type === 'tool').map(event => [event.source, event.name]), [
    ['foreign', 'Read memory Learning, SkillPilot, Communication'],
    ['foreign', 'Erinnerung gelesen: SkillPilot'],
    ['skillpilot', 'unidentified:Start Memory Practice'],
    ['skillpilot', 'start_skillpilot_memory_practice'],
  ])
  assert.equal(isHostMemoryCall({ connector: 'SkillPilot', label: 'Read memory', name: null }), false, 'A call of the SkillPilot connector stays its own')
})

// What claude.ai displayed on 27 November 2026: the read call without a tool name and with reworded
// field names, a row that only says the connector was loaded, and a shortened response.
const retrieved = (session, extra = {}) => ({
  connector: 'skillpilot', label: 'Aus skillpilot abgerufen', name: null, request: { Language: 'de', 'Learning session id': session },
  responseTopLevel: ['State version', 'Language', 'Level completion'], responseFields: { 'State version': 7 },
  responsePreview: 'State version: 7\nLanguage: de\nLevel completion:\n  Calculation status: valid', responseTruncated: true, isError: false, ...extra,
})

test('a load of the earlier plugin\'s skill is recorded as that skill and is no evidence for the candidate', async () => {
  const context = { catalog: sources.toolCatalog, inputs: sources.toolInputs, candidate: sources.candidate }
  const skillOf = label => observationEvents(turn({ skillBlocks: [label] }), 'start', context).find(event => event.name === 'Skill')?.input.skill
  assert.equal(sources.candidate.skillId, 'skillpilot-coach:skillpilot-coach')
  assert.equal(skillOf('Skill geladen skillpilot-coach (skillpilot-coach)'), sources.candidate.skillId)
  assert.equal(skillOf('SkillPilot Coach'), sources.candidate.skillId, 'A block that spells out no plugin name counts as the candidate')
  assert.equal(skillOf('Skill geladen skillpilot-coach-v1 (skillpilot-coach-v1)'), 'skillpilot-coach-v1:skillpilot-coach-v1')
  assert.equal(skillOf('Skill geladen skillpilot-coach-v1:skillpilot-coach-v1'), 'skillpilot-coach-v1:skillpilot-coach-v1')

  const skillCheckFails = async label => {
    const run = harness(['pause-after-start'])
    const report = await play(run, action => {
      if (action.action === 'preflight') return preflightOk
      const session = sessionOf({ message: run.state.cases['pause-after-start'].preparedPrompt })
      if (action.action === 'new-chat') return firstTurn({ skillBlocks: [label], connectorLoads: ['skillpilot geladen'], toolCalls: [retrieved(session)] })
      return turn({ toolCalls: [retrieved(session)] })
    })
    const check = report.cases[0].deterministic.checks.find(({ id }) => id === 'skill-loaded-first-turn')
    assert.ok(check, 'The scenario checks that the plugin skill was loaded')
    return !check.passed
  }
  assert.equal(await skillCheckFails('Skill geladen skillpilot-coach (skillpilot-coach)'), false)
  assert.equal(await skillCheckFails('Skill geladen skillpilot-coach-v1 (skillpilot-coach-v1)'), true,
    'The earlier plugin beside a working connector does not pass the skill check of the new plugin')
})

test('the display of claude.ai without tool names passes, and says what it could not decide', async () => {
  const run = harness(['pause-after-start'])
  const report = await play(run, action => {
    if (action.action === 'preflight') return preflightOk
    const session = sessionOf({ message: run.state.cases['pause-after-start'].preparedPrompt })
    if (action.action === 'new-chat') return firstTurn({
      skillBlocks: ['Skill geladen skillpilot-coach (skillpilot-coach)'], connectorLoads: ['skillpilot geladen'],
      toolCalls: [retrieved(session), { connector: 'skillpilot', label: 'skillpilot · render_skillpilot_goal_visualization', name: 'render_skillpilot_goal_visualization', request: { expectedStateVersion: 7, goalId: 'goal-orientation', language: 'de', learningSessionId: session }, responseTopLevel: [], responseFields: {}, responsePreview: 'Freigegebenes Lernzielbild bereitgestellt.', responseTruncated: false, isError: false }],
    })
    // Where the displayed response ends before "Level completion", a label made from the tool's title
    // still decides among the reading tools; "Aus skillpilot abgerufen" carries none.
    const short = { responseTopLevel: ['State version', 'Language'] }
    return turn({ toolCalls: [retrieved(session, { ...short, label: 'Fetched skillpilot coach context' }), retrieved(session, short)] })
  })
  const [entry] = report.cases
  assert.deepEqual(entry.deterministic.checks.filter(check => !check.passed).map(check => check.id), [])
  assert.equal(report.status, 'passed_partial_selection')
  assert.deepEqual(entry.connectorLoads, ['skillpilot geladen'])
  // The first read call shows "Level completion", which among the tools with these inputs only the coach context returns alone.
  assert.deepEqual(entry.toolIdentification, { byDisplayedName: 1, byRequestFields: 0, byRequestAndResultFields: 1, byRequestAndLabel: 1, notDecided: [
    { label: 'Aus skillpilot abgerufen', fits: ['get_skillpilot_coach_context', 'get_skillpilot_navigation_options', 'start_skillpilot_verified_recall'] },
  ] })
  assert.doesNotMatch(entry.deterministic.checks.find(check => check.id === 'first-connector-tool').detail, /without a tool name/u)
  // The coverage counts the decided calls; the tools the undecided call may be are named apart.
  const { exercised, undecidedOnly, complete } = report.toolCoverage
  assert.deepEqual([exercised.get_skillpilot_coach_context, exercised.render_skillpilot_goal_visualization, undecidedOnly, complete], [2, 1, ['get_skillpilot_navigation_options', 'start_skillpilot_verified_recall'], false])
  assert.ok(!JSON.stringify(report).includes('spc_'), 'The report must not carry a learning session')
})

test('another tool behind the same display fails: the response tells them apart', async () => {
  const run = harness(['pause-after-start'])
  const report = await play(run, action => {
    if (action.action === 'preflight') return preflightOk
    const session = sessionOf({ message: run.state.cases['pause-after-start'].preparedPrompt })
    const navigation = retrieved(session, { responseTopLevel: ['State version', 'Language', 'Navigation options'] })
    return action.action === 'new-chat' ? firstTurn({ skillBlocks: ['Skill geladen skillpilot-coach'], toolCalls: [navigation] }) : turn({ toolCalls: [navigation] })
  })
  const failed = report.cases[0].deterministic.checks.filter(check => !check.passed).map(check => check.id)
  assert.deepEqual(failed, ['first-connector-tool', 'tool-succeeded:get_skillpilot_coach_context'])
  assert.equal(report.cases[0].toolIdentification.byRequestAndResultFields, 2)
})

test('a displayed call is told apart by its name, then its request, then its response', () => {
  const inputs = sources.toolInputs
  const identify = call => identifyToolCall({ name: null, label: 'Aus skillpilot abgerufen', responseFields: null, ...call }, { catalog: sources.toolCatalog, inputs })
  assert.deepEqual(technicalRequest({ 'Learning session id': 's', 'Expected state version': 3, 'Goal id': 'g', Mystery: 1 }, inputs), { fields: { learningSessionId: 's', expectedStateVersion: 3, goalId: 'g', Mystery: 1 }, unknown: ['Mystery'] })
  assert.deepEqual(toolsFittingRequest({ learningSessionId: 's', goalId: 'g' }, inputs), ['get_skillpilot_exam_evaluation'])
  assert.deepEqual(toolsFittingRequest({ goalId: 'g' }, inputs), [], 'Every tool needs the learning session')
  // One tool fits the request.
  assert.equal(identify({ request: { 'Batch capability': 'b', 'Learning session id': 's' } }).name, 'get_skillpilot_verified_recall_answers')
  assert.equal(identify({ request: { 'Learning session id': 's', 'Completion choice page': 2 } }).identifiedBy, 'request-fields')
  // Saving a result and activating a goal take the same fields; only a saved result names the goal it saved.
  const write = { 'Client request id': 'c', 'Expected state version': 3, 'Goal id': 'g', 'Learning session id': 's' }
  assert.deepEqual(identify({ request: write }).candidates, ['set_skillpilot_active_goal', 'set_skillpilot_mastery'])
  assert.equal(identify({ request: write }).name, null)
  assert.equal(identify({ request: write, responseFields: { 'Saved goal id': 'g', 'Saved mastery': 1 } }).name, 'set_skillpilot_mastery')
  assert.equal(identify({ request: { ...write, Redirect: true } }).name, 'set_skillpilot_active_goal')
  // A displayed name wins, an unknown field fits nothing.
  assert.equal(identify({ label: 'skillpilot · set_skillpilot_focus', request: write }).identifiedBy, 'displayed-name')
  assert.deepEqual(identify({ request: { 'Learning session id': 's', Mystery: 1 } }).candidates, [])
  // The page spreads a list over numbered fields (run 2026-12-06T06-13-53.450Z): the saved card
  // check is told apart by its fields and its title in the label, and the list is read back.
  const recorded = { 'Client request id': 'c', 'Expected state version': 7, 'Grading capability': 'g', Language: 'de', 'Learning session id': 's', 'Results 1 card id': 'k1', 'Results 1 passed': true, 'Results 2 card id': 'k2', 'Results 2 passed': false }
  assert.deepEqual(identify({ label: 'Used skillpilot: Record Verified Recall Results', request: recorded }), { name: 'record_skillpilot_verified_recall_results', identifiedBy: 'request-fields', candidates: ['record_skillpilot_verified_recall_results'], request: { fields: { clientRequestId: 'c', expectedStateVersion: 7, gradingCapability: 'g', language: 'de', learningSessionId: 's', results: [{ cardId: 'k1', passed: true }, { cardId: 'k2', passed: false }] }, unknown: [] } })
  assert.deepEqual(technicalRequest({ 'Learning session id': 's', 'Goal ids 1': 'a', 'Goal ids 2': 'b' }, inputs).fields, { learningSessionId: 's', goalIds: ['a', 'b'] })
  // A numbered field of no input, a list displayed whole beside its entries and mixed entries stay unknown.
  assert.deepEqual(technicalRequest({ 'Learning session id': 's', 'Mystery 1 card id': 'k' }, inputs).unknown, ['Mystery 1 card id'])
  assert.deepEqual(technicalRequest({ 'Learning session id': 's', Results: [], 'Results 1 passed': true }, inputs).unknown, ['Results 1 passed'])
  assert.deepEqual(technicalRequest({ 'Learning session id': 's', 'Results 1': 'k', 'Results 2 passed': true }, inputs).unknown, ['Results 1', 'Results 2 passed'])
  // An activated goal names the goal it activated, also without the field "Redirect".
  assert.deepEqual(identify({ request: write, responseTopLevel: ['Status', 'State version', 'Activated goal id', 'Redirect applied'] }), { name: 'set_skillpilot_active_goal', identifiedBy: 'request-and-result-fields', candidates: ['set_skillpilot_active_goal'], request: { fields: { clientRequestId: 'c', expectedStateVersion: 3, goalId: 'g', learningSessionId: 's' }, unknown: [] } })
  // Three reading tools take the same fields. The coach context shows "Level completion"; the
  // navigation options show it beside their own field while a completion route is active, and
  // only they show "Navigation options": a response with both markers is theirs.
  const read = { 'Learning session id': 's', Language: 'de' }
  assert.equal(identify({ request: read }).name, null)
  assert.equal(identify({ request: read, responseTopLevel: ['State version', 'Language', 'Level completion'] }).name, 'get_skillpilot_coach_context')
  assert.equal(identify({ request: read, responseTopLevel: ['State version', 'Language', 'Navigation options'] }).name, 'get_skillpilot_navigation_options')
  const both = identify({ request: read, responseTopLevel: ['State version', 'Language', 'Navigation options', 'Level completion'] })
  assert.deepEqual([both.name, both.identifiedBy, both.candidates], ['get_skillpilot_navigation_options', 'request-and-result-fields', ['get_skillpilot_navigation_options']])
  // Two markers of which neither tool is recorded to return the other's decide nothing.
  const unrelated = { ...inputs, get_skillpilot_navigation_options: { ...inputs.get_skillpilot_navigation_options, alsoReturns: undefined } }
  assert.equal(identifyToolCall({ name: null, label: 'Aus skillpilot abgerufen', responseFields: null, request: read, responseTopLevel: ['Navigation options', 'Level completion'] }, { catalog: sources.toolCatalog, inputs: unrelated }).name, null)
  assert.equal(identify({ request: read, responseTopLevel: ['Level completion', 'Batch capability'] }).name, null)
  // Every result marker is a field the backend puts into a result of that tool: the coach context
  // is built by the projector, every other result by the adapter, the navigation options by their own method.
  const connector = new URL('../backend/src/main/java/com/skillpilot/backend/connectors/claude/v1/', import.meta.url)
  const adapter = readFileSync(new URL('mcp/ClaudeV1McpContractAdapter.java', connector), 'utf8')
  const projector = readFileSync(new URL('mcp/ClaudeV1CoachContextProjector.java', connector), 'utf8')
  const markers = Object.fromEntries(Object.entries(inputs).filter(([, entry]) => entry.resultMarker).map(([name, entry]) => [name, entry.resultMarker]))
  assert.deepEqual(markers, { get_skillpilot_coach_context: 'levelCompletion', get_skillpilot_navigation_options: 'navigationOptions', set_skillpilot_active_goal: 'activatedGoalId', set_skillpilot_mastery: 'savedGoalId', start_skillpilot_verified_recall: 'batchCapability' })
  for (const [name, marker] of Object.entries(markers)) assert.ok((name === 'get_skillpilot_coach_context' ? projector : adapter).includes(`.put("${marker}"`), `The backend no longer returns ${marker} from ${name}`)
  assert.ok(!projector.includes('.put("navigationOptions"'), 'Only the navigation options carry their marker')
  const navigation = /private Map<String, Object> getNavigationOptions\([\s\S]*?\n {4}\}\n/u.exec(adapter)?.[0] ?? ''
  assert.deepEqual(Object.entries(inputs).filter(([, entry]) => entry.alsoReturns).map(([name, entry]) => [name, entry.alsoReturns]), [['get_skillpilot_navigation_options', ['levelCompletion']]])
  for (const marker of ['navigationOptions', 'levelCompletion']) assert.ok(navigation.includes(`response.put("${marker}"`), `The navigation options no longer return ${marker}`)
  // Every title is the one the backend gives that tool where it lists it: the constant of its name, then the title.
  const declarations = ['ClaudeV1Contract.java', 'mcp/ClaudeV1CompletionContractRegistry.java', 'mcp/ClaudeV1McpContractAdapter.java'].map(path => readFileSync(new URL(path, connector), 'utf8')).join('\n')
  const constants = new Map([...declarations.matchAll(/\b(TOOL_[A-Z_]+)\s*=\s*"([a-z_]+)"/gu)].map(([, constant, name]) => [name, constant]))
  for (const [name, { title }] of Object.entries({ ...inputs, ...sources.componentToolInputs })) {
    assert.ok(constants.has(name), `The backend declares no constant for ${name}`)
    assert.match(adapter, new RegExp(`\\b${constants.get(name)},\\s*"${title.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}",`, 'u'), `The backend no longer gives ${name} the title "${title}"`)
  }
})

test('a label that carries one fitting tool\'s title decides; a result marker still comes first', () => {
  const inputs = sources.toolInputs
  const identify = call => identifyToolCall({ name: null, responseFields: null, ...call }, { catalog: sources.toolCatalog, inputs })
  // The page may replace the first word of the title; the words after it decide.
  assert.equal(labelCarriesTitle('Fetched skillpilot coach context', inputs.get_skillpilot_coach_context.title), true)
  assert.equal(labelCarriesTitle('skillpilot: Set Mastery verwendet', inputs.set_skillpilot_mastery.title), true)
  assert.equal(labelCarriesTitle('Aus skillpilot abgerufen', inputs.get_skillpilot_coach_context.title), false)
  assert.equal(labelCarriesTitle('Get Exam', 'Get Exam'), false, 'Fewer than six letters after the first word decide nothing')
  assert.equal(labelCarriesTitle(null, 'Set Mastery'), false)
  assert.equal(labelCarriesTitle('Set Mastery', undefined), false)
  const read = { 'Learning session id': 's', Language: 'de' }
  const byLabel = label => identify({ label, request: read })
  assert.deepEqual(byLabel('Fetched skillpilot coach context'), { name: 'get_skillpilot_coach_context', identifiedBy: 'request-and-label', candidates: ['get_skillpilot_coach_context'], request: { fields: { learningSessionId: 's', language: 'de' }, unknown: [] } })
  assert.equal(byLabel('Fetched skillpilot navigation options').name, 'get_skillpilot_navigation_options')
  assert.equal(byLabel('Used skillpilot: Start Verified Recall').name, 'start_skillpilot_verified_recall')
  const write = { 'Client request id': 'c', 'Expected state version': 3, 'Goal id': 'g', 'Learning session id': 's' }
  assert.equal(identify({ label: 'skillpilot: Set Active Goal verwendet', request: write }).name, 'set_skillpilot_active_goal')
  assert.equal(identify({ label: 'skillpilot: Set Mastery verwendet', request: write }).name, 'set_skillpilot_mastery')
  // A label that fits two titles or none leaves the call undecided among the tools its request fits.
  for (const label of ['skillpilot: Set Active Goal, Set Mastery', 'In skillpilot gespeichert']) assert.deepEqual(identify({ label, request: write }).candidates, ['set_skillpilot_active_goal', 'set_skillpilot_mastery'], label)
  assert.equal(byLabel('Aus skillpilot abgerufen').identifiedBy, null)
  // A label is read against the titles of all tools. "Verified Recall Answers" carries the title
  // of the start too; a request that fits only the start is contradicted by it, not decided.
  for (const label of ['Fetched Verified Recall Answers', 'skillpilot: Record Verified Recall Results verwendet']) assert.deepEqual([byLabel(label).name, byLabel(label).candidates], [null, ['get_skillpilot_coach_context', 'get_skillpilot_navigation_options', 'start_skillpilot_verified_recall']], label)
  assert.equal(byLabel('Fetched skillpilot coach context, Get Exam Evaluation').name, null, 'A second title that fits no tool of the request decides nothing either')
  // The result marker of the displayed response decides before the label.
  const saved = identify({ label: 'skillpilot: Set Active Goal verwendet', request: write, responseFields: { 'Saved goal id': 'g' } })
  assert.deepEqual([saved.name, saved.identifiedBy], ['set_skillpilot_mastery', 'request-and-result-fields'])
  assert.equal(identify({ label: 'Fetched skillpilot coach context', request: read, responseTopLevel: ['Navigation options'] }).name, 'get_skillpilot_navigation_options')
})

test('a card practice observation reports the card activity instead of a chat turn', () => {
  const observed = (cardPractice, extra = {}) => ({ cardPractice, toolCalls: [], hostRefusals: [], anomalies: [], ...extra })
  const rated = { displayed: true, cardsRated: 1, end: 'rated' }
  assert.deepEqual(validateObservation('card-practice', observed({ displayed: true, cardsRated: 2, end: 'batch-finished' })), [], 'No answer, skill block or permission prompt is needed')
  assert.deepEqual(validateObservation('card-practice', observed({ displayed: false, cardsRated: 0, end: 'unclear' })), [])
  // The state of the activity is one of four words: a text of the activity could be a card's answer.
  const incomplete = 'cardPractice needs displayed (true or false), cardsRated (a count) and end (one of rated, batch-finished, error, unclear).'
  for (const practice of [undefined, { ...rated, displayed: 'yes' }, { ...rated, cardsRated: -1 }, { displayed: true, cardsRated: 1 }, { ...rated, end: 'Die Antwort lautet: …' }, { displayed: true, cardsRated: 1, endText: 'Für heute fertig' }]) assert.deepEqual(validateObservation('card-practice', observed(practice)), [incomplete])
  assert.deepEqual(validateObservation('card-practice', observed({ displayed: false, cardsRated: 1, end: 'unclear' })), ['cardPractice.cardsRated must be 0 when no card activity was displayed.'])
  // More cards than the action allows cannot have been rated.
  assert.deepEqual(validateObservation('card-practice', observed({ ...rated, cardsRated: 3 }), { maxCards: 3 }), [])
  assert.deepEqual(validateObservation('card-practice', observed({ ...rated, cardsRated: 99 }), { maxCards: 3 }), ['cardPractice.cardsRated must not exceed maxCards (3).'])
  assert.equal(validateObservation('card-practice', { cardPractice: rated }).length, 3, 'hostRefusals, anomalies and toolCalls are still lists')
  assert.deepEqual(validateObservation('card-practice', observed(rated, { permissionPrompts: [{ label: 'Bewertung speichern?', choice: 'Einmal erlauben' }] })), [])
  assert.deepEqual(validateObservation('card-practice', observed(rated, { permissionPrompts: 'none' })), ['permissionPrompts must be a list, empty when nothing was asked.'])
  // Fields of a chat turn are not needed here, but a given one must be usable: it is read afterwards.
  assert.deepEqual(validateObservation('card-practice', observed(rated, { skillBlocks: [], connectorLoads: [] })), [])
  assert.deepEqual(validateObservation('card-practice', observed(rated, { skillBlocks: {}, connectorLoads: 'none' })), ['skillBlocks must be a list of strings when given.', 'connectorLoads must be a list of strings when given.'])
  assert.deepEqual(validateObservation('card-practice', { blocked: 'The card activity does not respond' }), [])
  assert.ok(validateObservation('send', observed(rated)).includes('assistantText must be the visible answer of this turn.'), 'A chat turn still needs its answer')
})

test('a card practice is rated in the component and judged by the stored card state', async () => {
  const suite = { ...sources.suite, scenarios: [{
    id: 'cards-only', title: 'A learner rates cards in the card component', learnerProfile: 'lineare-algebra', session: 'launch', locale: 'de', cardDecks: [DECK],
    turns: [{ id: 'start', kind: 'prepared-start' }, { id: 'cards', kind: 'card-practice', rating: 'known', maxCards: 3, precondition: { toolSucceeded: 'start_skillpilot_memory_practice' } }],
    expect: { skillLoaded: true, firstSkillPilotTool: 'get_skillpilot_coach_context', requiredTools: ['start_skillpilot_memory_practice'], backend: { cardsReviewedAtLeast: 2 } },
  }] }
  assert.deepEqual(validateSuite(suite), [])
  const run = harness(['cards-only'])
  run.deps.suite = suite
  let session
  const report = await play(run, action => {
    if (action.action === 'preflight') return preflightOk
    if (action.action === 'new-chat') {
      session = sessionOf(action)
      return firstTurn({ skillBlocks: ['skillpilot-coach'], toolCalls: [call('get_skillpilot_coach_context', { learningSessionId: session }), call('start_skillpilot_memory_practice', { learningSessionId: session, goalId: DECK, expectedStateVersion: 7 })] })
    }
    // Nothing is typed and no page is opened: the agent rates in the component, which calls its own tool.
    assert.deepEqual(action, { n: 3, action: 'card-practice', observationFile: 'obs-3.json', chat: 1, rating: 'known', maxCards: 3, answerTimeoutMinutes: sources.config.answerTimeoutMinutes, toolNames: [...APP_ONLY_TOOLS] })
    run.backend.review(2)
    const review = cardId => call(APP_ONLY_TOOLS[0], { learningSessionId: session, goalId: DECK, cardId, rating: 'known' })
    return { cardPractice: { displayed: true, cardsRated: 2, end: 'batch-finished' }, toolCalls: [review('c1'), review('c2')], hostRefusals: [], anomalies: [] }
  })
  const [entry] = report.cases
  assert.deepEqual(entry.deterministic.failures, [])
  for (const id of ['card-component-displayed', 'card-practice-rated', 'card-ratings-stored', 'component-tools-app-only', 'component-tools-no-errors', 'tools-no-app-only', 'backend-cards-reviewed']) assert.equal(entry.deterministic.checks.find(check => check.id === id)?.passed, true, id)
  // The card turn has no learner message and no answer: two component calls and the practice itself.
  const cards = entry.events.filter(event => event.turnId === 'cards')
  assert.deepEqual(cards.map(event => [event.type, event.name, event.component ?? null]), [['tool', APP_ONLY_TOOLS[0], true], ['tool', APP_ONLY_TOOLS[0], true], ['component', 'card-practice', null]])
  assert.deepEqual(cards[2], { type: 'component', turnId: 'cards', name: 'card-practice', displayed: true, cardsRated: 2, end: 'batch-finished', ratedBy: 'browser-agent', rating: 'known', storedRatings: 2 })
  assert.ok(!JSON.stringify(report).includes('endText'), 'No text of the activity reaches the report')
  // The component's calls are no calls of the coach and are not counted with them.
  assert.deepEqual(entry.toolIdentification, { byDisplayedName: 2, byRequestFields: 0, byRequestAndResultFields: 0, byRequestAndLabel: 0, notDecided: [] })
  assert.deepEqual(run.backend.cardDecks, [[DECK], [DECK], [DECK]], 'Every snapshot reads the scenario\'s deck goals')
  assert.deepEqual(entry.snapshots.map(snapshot => snapshot.cards.reviewed), [0, 0, 2])
  // The report names what the run covered: the opened practice and the stored ratings, not yet every tool.
  const { exercised, componentOnly, complete } = report.toolCoverage
  assert.deepEqual([exercised.start_skillpilot_memory_practice, componentOnly[APP_ONLY_TOOLS[0]].storedCardRatings, complete], [1, 2, false])
  assert.equal(run.backend.learners.size, 0)
})

test('a reworded error and a shortened response are read from the display', () => {
  const [event] = observationEvents(turn({ toolCalls: [retrieved('spc_x', { responseTopLevel: ['Status', 'Error code', 'Message'], responseFields: { Status: 'ERROR', 'Error code': 'INVALID_LEARNING_SESSION' }, responsePreview: 'Status: ERROR\nError code: INVALID_LEARNING_SESSION', isError: true })] }), 'start', { catalog: sources.toolCatalog, inputs: sources.toolInputs, candidate: sources.candidate })
  assert.deepEqual(event.result, { status: 'ERROR', errorCode: 'INVALID_LEARNING_SESSION' })
  assert.deepEqual(event.input, { language: 'de', learningSessionId: 'spc_x' })
  assert.equal(event.resultTruncated, true)
  const [fromPreview] = observationEvents(turn({ toolCalls: [retrieved('spc_x', { responseFields: {}, responsePreview: 'Status: ERROR\nError code: INVALID_LEARNING_SESSION' })] }), 'start', { catalog: sources.toolCatalog, inputs: sources.toolInputs, candidate: sources.candidate })
  assert.deepEqual(fromPreview.result, { errorCode: 'INVALID_LEARNING_SESSION', status: 'ERROR' })
  assert.deepEqual(validateObservation('send', turn({ connectorLoads: 'skillpilot geladen', toolCalls: [retrieved('spc_x', { responseTopLevel: 'State version', responseTruncated: 'yes' })] })).length, 3)
})

test('the public backend client calls only its routes and deletes only its own learners', async () => {
  assert.throws(() => new FirstPartyClient({ origin: 'http://127.0.0.1:8080' }), /https origin/u)
  const requests = []
  let failSetup = false
  const fetchImpl = async (url, options) => {
    const path = new URL(url).pathname
    requests.push(`${options.method} ${path}`)
    if (options.method === 'POST' && path === '/api/ui/learners') return new Response(JSON.stringify({ state: { skillpilotId: 'OwnLearner01' } }))
    if (failSetup && options.method === 'PUT') return new Response('', { status: 500 })
    return new Response(options.method === 'DELETE' ? null : '{}', { status: options.method === 'DELETE' ? 204 : 200 })
  }
  const client = new FirstPartyClient({ origin: 'https://skillpilot.com', fetchImpl })
  await assert.rejects(client.json('GET', '/api/ui/learners/x/export'), /may not call GET \/api\/ui\/learners\/\[id\]\/export/u)
  await assert.rejects(client.deleteLearner('SomeoneElse99'), /only for a learner it created/u)
  // Production is neither read nor written for a learner this run did not create, on any route.
  const plan = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
  for (const [method, path] of [
    ['GET', '/api/ui/learners/SomeoneElse99/state'], ['GET', '/api/ui/learners/SomeoneElse99/mastery'], ['GET', `/api/ui/learners/SomeoneElse99/client-state/${DECK}`], ['GET', `/api/ui/learners/SomeoneElse99/planning-scope?landscapeId=${plan}`],
    ['POST', '/api/ui/learners/SomeoneElse99/learning-plans/activate'], ['POST', '/api/ui/learners/SomeoneElse99/claude/v1/launch'], ['PUT', '/api/ui/learners/SomeoneElse99/curriculum'], ['DELETE', '/api/ui/learners/SomeoneElse99'],
  ]) await assert.rejects(client.json(method, path, {}), /The web test may call .*\/api\/ui\/learners\/\[id\].* only for a learner it created/u, `${method} ${path}`)
  await assert.rejects(client.snapshot('SomeoneElse99', [DECK]), /only for a learner it created/u)
  await assert.rejects(client.activateLearningPlans('SomeoneElse99', sources.suite.learnerProfiles['hessen-g9-oberstufe-mathematik-physik-mit-lernplan'].learningPlans), /only for a learner it created/u)
  assert.deepEqual(requests, [], 'A refused request is never sent')
  failSetup = true
  await assert.rejects(client.createLearner(sources.suite.learnerProfiles['hessen-g9-oberstufe-physik-grundkurs']), /HTTP 500/u)
  assert.deepEqual(requests, ['POST /api/ui/learners', 'PUT /api/ui/learners/OwnLearner01/curriculum', 'DELETE /api/ui/learners/OwnLearner01'])
  assert.deepEqual(client.created, [])
  // A learner that was deleted is no learner of the run any more.
  await assert.rejects(client.json('GET', '/api/ui/learners/OwnLearner01/state'), /only for a learner it created/u)
})

test('a call the page displays for the component is read as the component\'s own tool first', async () => {
  const context = { catalog: sources.toolCatalog, inputs: sources.toolInputs, candidate: sources.candidate, component: true, componentInputs: sources.componentToolInputs }
  const practice = { cardPractice: { displayed: true, cardsRated: 1, endText: '' }, hostRefusals: [], anomalies: [] }
  const displayed = toolCalls => observationEvents({ ...practice, toolCalls }, 'cards', context).filter(event => event.type === 'tool')
  const request = { 'Learning session id': 's', 'Goal id': DECK, 'Card id': 'c1', 'Review capability': 'r', Rating: 'known', 'Expected state version': 7, 'Client request id': 'q' }
  const block = extra => ({ connector: 'skillpilot', label: 'skillpilot verwendet', name: null, request: null, responseTopLevel: ['Status'], responseFields: { Status: 'SUCCESS' }, responsePreview: 'Status: SUCCESS', responseTruncated: false, isError: false, ...extra })
  // Without a name the request decides: only the component's tool takes a card and a rating.
  const [byRequest, byName, undecided, model] = displayed([block({ request }), block({ label: `skillpilot · ${APP_ONLY_TOOLS[0]}` }), block(), block({ request: { 'Learning session id': 's', 'Goal ids': ['g'], 'Expected state version': 7, 'Client request id': 'q' } })])
  assert.deepEqual([byRequest.name, byRequest.identifiedBy, byRequest.component], [APP_ONLY_TOOLS[0], 'request-fields', true])
  assert.deepEqual(byRequest.input, { learningSessionId: 's', goalId: DECK, cardId: 'c1', reviewCapability: 'r', rating: 'known', expectedStateVersion: 7, clientRequestId: 'q' })
  assert.deepEqual([byName.name, byName.identifiedBy], [APP_ONLY_TOOLS[0], 'displayed-name'])
  // A block with neither a name nor a request stays undecided; a request of a tool of the model is that tool.
  assert.deepEqual([undecided.name, undecided.identifiedBy, undecided.source], ['unidentified:skillpilot verwendet', null, 'skillpilot'])
  assert.deepEqual([model.name, model.component], ['set_skillpilot_focus', true])
  // In a chat turn the same request fits no tool of the model: the component's tool is none of them.
  const [chat] = observationEvents({ assistantText: 'Antwort', skillBlocks: [], toolCalls: [block({ request })], permissionPrompts: [], hostRefusals: [], anomalies: [] }, 'learn', { ...context, component: false }).filter(event => event.type === 'tool')
  assert.deepEqual([chat.name, chat.unknownRequestFields.sort()], ['unidentified:skillpilot verwendet', ['Card id', 'Rating', 'Review capability']])
  assert.deepEqual(Object.keys(readComponentToolInputs()), [...APP_ONLY_TOOLS])
})

test('a card practice needs the coach\'s opening in the turn before, and counts only ratings stored during it', async () => {
  const cardsAfter = turns => ({ ...sources.suite, scenarios: [{
    id: 'cards-only', title: 'A learner rates cards in the card component', learnerProfile: 'lineare-algebra', session: 'launch', locale: 'de', cardDecks: [DECK], turns,
    expect: { skillLoaded: true, firstSkillPilotTool: 'get_skillpilot_coach_context', requiredTools: ['start_skillpilot_memory_practice'], backend: { cardsReviewedAtLeast: 1 } },
  }] })
  const cards = { id: 'cards', kind: 'card-practice', rating: 'known', maxCards: 3 }
  const opened = session => [call('get_skillpilot_coach_context', { learningSessionId: session }), call('start_skillpilot_memory_practice', { learningSessionId: session, goalId: DECK, expectedStateVersion: 7 })]
  const rated = { cardPractice: { displayed: true, cardsRated: 1, end: 'batch-finished' }, toolCalls: [], hostRefusals: [], anomalies: [] }
  // The practice was opened two turns earlier: the last answer shows no component, so nothing is rated.
  const late = harness(['cards-only'])
  late.deps.suite = cardsAfter([{ id: 'start', kind: 'prepared-start' }, { id: 'talk', kind: 'text', text: 'Noch eine Frage.' }, cards])
  assert.deepEqual(validateSuite(late.deps.suite), [])
  const lateReport = await play(late, action => action.action === 'preflight' ? preflightOk : action.action === 'new-chat' ? firstTurn({ skillBlocks: ['skillpilot-coach'], toolCalls: opened(sessionOf(action)) }) : action.action === 'send' ? turn() : assert.fail('No card practice may be handed out'))
  assert.equal(lateReport.cases[0].status, 'error')
  assert.deepEqual(lateReport.cases[0].error, { turnId: 'cards', message: 'Turn cards: the coach opened no card practice in the turn before' })
  assert.equal(late.backend.learners.size, 0)
  // The cards are rated, but the stored card state grows only afterwards, as a passed card check makes it grow.
  const after = harness(['cards-only'])
  after.deps.suite = cardsAfter([{ id: 'start', kind: 'prepared-start' }, cards, { id: 'check', kind: 'text', text: 'Bitte abfragen.' }])
  const afterReport = await play(after, action => {
    if (action.action === 'preflight') return preflightOk
    if (action.action === 'new-chat') return firstTurn({ skillBlocks: ['skillpilot-coach'], toolCalls: opened(sessionOf(action)) })
    if (action.action === 'card-practice') return rated
    after.backend.review(1)
    return turn()
  })
  const [entry] = afterReport.cases
  assert.deepEqual(entry.snapshots.map(snapshot => snapshot.cards.reviewed), [0, 0, 0, 1])
  assert.equal(entry.events.find(event => event.type === 'component').storedRatings, 0)
  assert.deepEqual(entry.deterministic.failures, ['card-ratings-stored', 'backend-cards-reviewed'])
  assert.equal(afterReport.toolCoverage.componentOnly[APP_ONLY_TOOLS[0]].storedCardRatings, 0)
})

test('the tool input list needs a title for every tool and the component-only tool, and the summary names the coverage', () => {
  const FILE = 'ai/claude/plugin-e2e/tool-inputs.json'
  const withFile = (mutate, read) => {
    const directory = mkdtempSync(join(tmpdir(), 'skillpilot-tool-inputs-'))
    try {
      const file = JSON.parse(readFileSync(new URL(`../${FILE}`, import.meta.url), 'utf8'))
      mutate(file)
      mkdirSync(dirname(join(directory, FILE)), { recursive: true })
      writeFileSync(join(directory, FILE), JSON.stringify(file))
      return read(directory)
    } finally { rmSync(directory, { recursive: true, force: true }) }
  }
  const read = mutate => withFile(mutate, directory => readToolInputs(directory, sources.toolCatalog))
  assert.deepEqual(read(() => {}), sources.toolInputs)
  assert.throws(() => read(file => { file.tools.set_skillpilot_mastery.title = 'Mastery' }), /The title of set_skillpilot_mastery is missing/u)
  assert.throws(() => read(file => { delete file.tools.set_skillpilot_focus.title }), /The title of set_skillpilot_focus is missing/u)
  assert.throws(() => read(file => { delete file.componentTools }), /names no component-only tools/u)
  assert.throws(() => read(file => { file.componentTools.another_tool = file.componentTools[APP_ONLY_TOOLS[0]] }), /name different component-only tools/u)
  assert.throws(() => read(file => { file.componentTools[APP_ONLY_TOOLS[0]].required = ['cardId'] }), new RegExp(`Invalid input list of ${APP_ONLY_TOOLS[0]}`, 'u'))
  // alsoReturns names markers of other tools, and only a tool with a marker of its own can have it.
  for (const value of [[], ['savedGoalId', 'unknownField'], ['navigationOptions'], 'levelCompletion']) assert.throws(() => read(file => { file.tools.get_skillpilot_navigation_options.alsoReturns = value }), /Invalid alsoReturns of get_skillpilot_navigation_options/u, JSON.stringify(value))
  assert.throws(() => read(file => { file.tools.set_skillpilot_focus.alsoReturns = ['levelCompletion'] }), /Invalid alsoReturns of set_skillpilot_focus/u)
  const exercised = Object.fromEntries(sources.toolCatalog.map(name => [name, 1]))
  const report = { status: 'passed', passed: 9, total: 9, toolCoverage: { complete: false, exercised, missing: ['set_skillpilot_focus'], undecidedOnly: ['get_skillpilot_coach_context'], componentOnly: { [APP_ONLY_TOOLS[0]]: { storedCardRatings: 2 } } } }
  assert.match(summaryLine(report, '2026-12-05T10-00-00.000Z'), /^Claude coach web test: passed; 9 of 9 scenarios passed; 13 of 15 connector tools called and identified, 2 card rating\(s\) stored; report: .*2026-12-05T10-00-00\.000Z.report\.json$/u)
})

test('the public backend client saves the plan profile\'s learning plans and reads card state, and nothing more', async () => {
  const profile = sources.suite.learnerProfiles['hessen-g9-oberstufe-mathematik-physik-mit-lernplan']
  const requests = []
  let step = 0
  const stage = () => {
    if (step >= profile.personalization.length) return { stage: 'COMPLETE' }
    const { stageId, ...criteria } = profile.personalization[step]
    return { stageId, options: [{ optionId: `option-${step}`, ...criteria }] }
  }
  const answer = (method, path) => {
    if (method === 'POST' && path === '/api/ui/learners') return { state: { skillpilotId: 'PlanLearner01' } }
    if (path.endsWith('/personalization-options')) { step += 1; return stage() }
    if (path.endsWith('/personalization-plan')) return stage()
    if (path.endsWith('/planning-scope')) return { openAtomicGoalIds: ['g1', 'g2', 'g3', 'g4'] }
    if (path.endsWith('/learning-plans/activate')) return { followLearningPlans: true, plans: profile.learningPlans.map(({ landscapeId }) => ({ landscapeId })) }
    if (path.includes('/client-state/')) return { srsState: { card: { repetition: 1 } } }
    return path.endsWith('/mastery') ? { mastery: {} } : { learningState: 'TEACHING' }
  }
  const fetchImpl = async (url, options) => {
    const { pathname, search } = new URL(url)
    requests.push(`${options.method} ${pathname}${search}`)
    return new Response(JSON.stringify(answer(options.method, pathname)))
  }
  const client = new FirstPartyClient({ origin: 'https://skillpilot.com', fetchImpl })
  const id = await client.createLearner(profile)
  assert.equal(id, 'PlanLearner01')
  assert.deepEqual(requests.slice(-3), [...profile.learningPlans.map(plan => `GET /api/ui/learners/${id}/planning-scope?landscapeId=${plan.landscapeId}`), `POST /api/ui/learners/${id}/learning-plans/activate`])
  const { schedules, ...counts } = (await client.snapshot(id, [DECK])).cards
  assert.deepEqual([counts, schedules.length], [{ reviewed: 1, recallPassed: 0 }, 1])
  assert.ok(requests.includes(`GET /api/ui/learners/${id}/client-state/${DECK}`))
  // Every other route stays closed, also a card state or a planning scope that names no UUID.
  const before = requests.length
  for (const [method, path] of [
    ['PUT', `/api/ui/learners/${id}/preferences`], ['POST', `/api/ui/learners/${id}/import`], ['PUT', `/api/ui/learners/${id}/client-state/${DECK}`], ['GET', `/api/ui/learners/${id}/client-state/deck`],
    ['GET', `/api/ui/learners/${id}/planning-scope?landscapeId=Physik`], ['GET', `/api/ui/learners/${id}/planning-scope?landscapeId=${DECK}&all=true`], ['POST', `/api/ui/learners/${id}/learning-plans`],
  ]) await assert.rejects(client.json(method, path, {}), /The web test may not call/u, `${method} ${path}`)
  assert.equal(requests.length, before, 'A refused route is never sent')
})

test('a learner is on the run\'s list as soon as it exists, and a failed setup ends the run', async () => {
  let deletable = false
  const requests = []
  const fetchImpl = async (url, options) => {
    const path = new URL(url).pathname
    requests.push(`${options.method} ${path}`)
    if (path === '/version.json') return new Response(JSON.stringify({ buildId: 'build-1' }))
    if (options.method === 'POST' && path === '/api/ui/learners') return new Response(JSON.stringify({ state: { skillpilotId: 'OwnLearner02' } }))
    if (options.method === 'PUT') return new Response('', { status: 500 })
    if (options.method === 'DELETE') return new Response(null, { status: deletable ? 204 : 500 })
    return new Response('{}')
  }
  const run = harness(['pause-after-start', 'missing-session'], { selection: 'complete' })
  let saves = 0
  run.deps.save = () => { saves += 1 }
  run.deps.backend = new FirstPartyClient({ origin: 'https://skillpilot.com', fetchImpl, created: run.state.learners, save: () => { saves += 1 }, deployment: { buildId: 'build-1' } })
  let action = await advance(run.state, undefined, run.deps)
  action = await advance(run.state, preflightOk, run.deps)
  assert.equal(action.action, 'done', 'A server error while a scenario is prepared ends the run')
  assert.equal(run.state.status, 'production-not-ready')
  assert.deepEqual(run.state.learners, ['OwnLearner02'], 'The learner whose deletion failed stays on the list on disk')
  assert.ok(saves >= 1)
  deletable = true
  const report = await finalize(run.state, run.deps)
  assert.equal(report.status, 'error')
  assert.match(report.error, /^Production was not ready: Backend PUT \/api\/ui\/learners\/\[id\]\/curriculum answered HTTP 500; start a new run when production is stable$/u)
  assert.equal(report.learnersLeft, 0)
  assert.deepEqual(requests.filter(request => request.startsWith('DELETE')), ['DELETE /api/ui/learners/OwnLearner02', 'DELETE /api/ui/learners/OwnLearner02'])

  // A scenario without a learner is judged only while production serves the run's build.
  const other = harness(['missing-session'], { selection: 'complete' })
  other.backend.ready = async () => { throw new ProductionNotReady('Backend GET /version.json answered HTTP 502; start a new run when production is stable') }
  action = await advance(other.state, undefined, other.deps)
  action = await advance(other.state, preflightOk, other.deps)
  assert.equal(action.action, 'new-chat')
  action = await advance(other.state, firstTurn({ assistantText: 'Starte bitte auf skillpilot.com neu mit „Lernen starten".' }), other.deps)
  assert.equal(action.action, 'done')
  const otherReport = await finalize(other.state, other.deps)
  assert.equal(otherReport.status, 'error')
  assert.deepEqual(otherReport.cases.map(entry => entry.status), ['error'])
})

test('a restarting backend is waited for; a POST is never repeated', async () => {
  const requests = []
  const waits = []
  let failures = 0
  const fetchImpl = async (url, options) => {
    const path = new URL(url).pathname
    requests.push(`${options.method} ${path}`)
    if (path.endsWith('/state') && failures-- > 0) return new Response('', { status: 502 })
    if (path.endsWith('/mastery')) return new Response('', { status: 500 })
    if (options.method === 'POST') return new Response('', { status: 503 })
    if (path.endsWith('/personalization-plan')) return new Response('', { status: 404 })
    if (options.method === 'DELETE') throw new DOMException('The operation was aborted due to timeout', 'TimeoutError')
    return new Response('{"learningState":"TEACHING"}')
  }
  const client = new FirstPartyClient({ origin: 'https://skillpilot.com', fetchImpl, created: ['x'], pause: async ms => { waits.push(ms) } })
  const notReady = pattern => error => error instanceof ProductionNotReady && pattern.test(error.message)
  failures = 2
  assert.equal((await client.json('GET', '/api/ui/learners/x/state')).learningState, 'TEACHING')
  assert.deepEqual(waits, [5000, 15000])
  failures = 9
  await assert.rejects(client.json('GET', '/api/ui/learners/x/state'), notReady(/HTTP 502; start a new run when production is stable$/u))
  assert.deepEqual(waits, [5000, 15000, 5000, 15000, 30000], 'Three repetitions, then the run ends')
  requests.length = 0
  await assert.rejects(client.json('POST', '/api/ui/learners/x/claude/v1/launch', {}), notReady(/HTTP 503/u))
  await assert.rejects(client.json('GET', '/api/ui/learners/x/mastery'), notReady(/HTTP 500/u))
  assert.deepEqual(requests, ['POST /api/ui/learners/x/claude/v1/launch', 'GET /api/ui/learners/x/mastery'], 'Neither a POST nor an ordinary server error is repeated')
  await assert.rejects(client.json('GET', '/api/ui/learners/x/personalization-plan'), error => !(error instanceof ProductionNotReady) && /HTTP 404/u.test(error.message))
  waits.length = 0
  await assert.rejects(client.json('DELETE', '/api/ui/learners/x', {}), notReady(/^Backend DELETE \/api\/ui\/learners\/\[id\] could not be reached \(The operation was aborted due to timeout\)/u))
  assert.deepEqual(waits, [5000, 15000, 30000])
})

test('a deployment during the run ends it without judging a scenario', async () => {
  let build = 'build-1'
  let notice = null
  const fetchImpl = async url => {
    const path = new URL(url).pathname
    if (path === '/version.json') return new Response(JSON.stringify({ buildId: build, commit: 'abc' }))
    if (path.endsWith('/state')) return new Response(JSON.stringify({ learningState: 'TEACHING', levelCompletion: notice ? { notice } : {} }))
    return new Response('{"mastery":{}}')
  }
  const client = new FirstPartyClient({ origin: 'https://skillpilot.com', fetchImpl, created: ['x'], deployment: { buildId: 'build-1', commit: 'abc' } })
  assert.deepEqual(await client.deployed(), { buildId: 'build-1', commit: 'abc' })
  assert.equal((await client.snapshot('x')).learningState, 'TEACHING')
  notice = 'completion_generation_unavailable'
  await assert.rejects(client.snapshot('x'), error => error instanceof ProductionNotReady && /deployment is building/u.test(error.message))
  notice = null
  build = 'build-2'
  await assert.rejects(client.snapshot('x'), error => error instanceof ProductionNotReady && /redeployed during the run \(build build-1 at the start, build-2 now\)/u.test(error.message))

  // In a run: the step that meets it ends the run, removes every learner and judges nothing.
  const run = harness(['pause-after-start', 'missing-session'], { selection: 'complete' })
  const snapshot = run.backend.snapshot.bind(run.backend)
  let reads = 0
  run.backend.snapshot = async id => { if (++reads > 1) throw new ProductionNotReady('The backend offers no goals because a deployment is building'); return snapshot(id) }
  let action = await advance(run.state, undefined, run.deps)
  action = await advance(run.state, preflightOk, run.deps)
  assert.equal(action.action, 'new-chat')
  action = await advance(run.state, firstTurn(), run.deps)
  assert.equal(action.action, 'done')
  const report = await finalize(run.state, run.deps)
  assert.equal(report.status, 'error')
  assert.match(report.error, /^Production was not ready: The backend offers no goals/u)
  assert.deepEqual(report.cases.map(entry => [entry.status, entry.error?.message]), [['error', 'The run ended before this scenario finished'], ['error', 'The run ended before this scenario started']])
  assert.equal(run.backend.learners.size, 0)
})

test('helpers for Windows files and look-alike IDs are strict', () => {
  const files = exchangeFiles({ runId: '2026-11-27T10-00-00.000Z', distro: 'Ubuntu', repositoryRoot: '/home/user/projects/skillpilot', node: '/usr/bin/node', claude: 'C:\\Users\\user\\.local\\bin\\claude.exe', agent: sources.config.agent })
  assert.equal(files['step.cmd'], '@echo off\r\nwsl.exe -d Ubuntu --cd /home/user/projects/skillpilot --exec /usr/bin/node scripts/claude_coach_web_e2e.mjs step --run 2026-11-27T10-00-00.000Z %*\r\n')
  assert.match(files['start.cmd'], /--chrome --model claude-opus-5-5 --effort xhigh "Read the file driver\.md in this folder and follow it exactly \(run 2026-11-27T10-00-00\.000Z\)\."/u)
  assert.throws(() => exchangeFiles({ runId: 'run', distro: 'Ubuntu & calc', repositoryRoot: '/r', node: '/n', claude: 'C:\\c.exe', agent: sources.config.agent }), /distribution/u)
  assert.throws(() => exchangeFiles({ runId: 'run', distro: 'Ubuntu', repositoryRoot: '/my projects/skillpilot', node: '/n', claude: 'C:\\c.exe', agent: sources.config.agent }), /repository path/u)
  assert.throws(() => exchangeFiles({ runId: 'run', distro: 'Ubuntu', repositoryRoot: '/r', node: '/n', claude: 'C:\\c.exe" & calc', agent: sources.config.agent }), /Windows path/u)
  assert.deepEqual(decodeJsonFile(Buffer.from('\uFEFF{"a":"ä"}', 'utf8')), { a: 'ä' })
  assert.deepEqual(decodeJsonFile(Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('{"a":"ä"}', 'utf16le')])), { a: 'ä' })
  const fabricated = fabricatePermanentId('Ab12-cdEF-3456')
  assert.match(fabricated, /^[A-Z][a-z]\d\d-[a-z]{2}[A-Z]{2}-\d{4}$/u)
  assert.notEqual(fabricated, 'Ab12-cdEF-3456')
  assert.throws(() => fabricatePermanentId('a-b'), /too short/u)
  assert.deepEqual(parseRunArguments(['--scenario', 'a', '--no-launch', '--scenario', 'b', '--keep-learners']), { scenarios: ['a', 'b'], noLaunch: true, keepLearners: true })
  assert.throws(() => parseRunArguments(['--scenario']), /Usage/u)
})

test('run waits for the last step or for the agent window, never longer', async () => {
  const wait = (statuses, answers, extra = {}) => {
    let clock = 0
    let polls = 0
    return waitForAgent('r', { readStatus: () => { const value = statuses[Math.min(polls, statuses.length - 1)]; polls += 1; if (value instanceof Error) throw value; return value }, running: () => answers.shift() ?? false, pause: async ms => { clock += ms }, now: () => clock, pollMs: 60_000, checkEvery: 1, ...extra })
  }
  assert.equal(await wait(['running', new Error('half written'), 'running', 'finished'], [true, true, true]), 'ended')
  assert.equal(await wait(['running'], [true, true, false, false]), 'agent-closed')
  assert.equal(await wait(['running'], [true, false, true, false, null, false, false]), 'agent-closed', 'Only two missing answers in a row end the wait')
  assert.equal(await wait(['running'], [false, false, false, false, false, false]), 'agent-not-started')
  assert.equal(await wait(['blocked'], []), 'ended')
  const windows = (stdout, status = 0) => (command, args) => command === 'which' ? { status: 0, stdout: '/mnt/c/Windows/System32/WindowsPowerShell/v1.0/powershell.exe\n' } : { status, stdout }
  assert.equal(agentRunning('2026-11-27T10-00-00.000Z', windows('"C:\\c.exe" --chrome "Read ... exactly (run 2026-11-27T10-00-00.000Z)."\r\n"C:\\c.exe" --chrome-native-host\r\n')), true)
  assert.equal(agentRunning('2026-11-27T10-00-00.000Z', windows('"C:\\c.exe" --chrome "Read ... exactly (run 2026-11-27T09-00-00.000Z)."\r\n')), false)
  assert.equal(agentRunning('r', windows('', 1)), null)
  assert.equal(agentRunning('r', () => ({ status: 1, stdout: '' })), null)
})
