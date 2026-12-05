import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  BackendClient, assertCleanAncestors, buildPluginCopy, checkedSources, childEnvironment, compareVersions, createEventCollector,
  parseRunArguments, planDate, readCandidate, renderTranscript, sanitizeReport, toolInputDifferences, toolInputsOf, validateConfig,
} from './claude_plugin_e2e.mjs'
import {
  APP_ONLY_TOOLS, CARD_PRACTICE, WEB_HOST, cardCounts, cardPracticeOpening, evaluateScenario, preconditionProblem, ratingsStoredBetween, storedCardRatings, summarizeRun, toolCoverage, toolSucceeded, untilReached, validateSuite,
} from './claude_plugin_e2e_assertions.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const readJson = path => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
const clone = value => JSON.parse(JSON.stringify(value))
const suite = readJson('ai/claude/plugin-e2e/scenarios.json')
const config = readJson('scripts/config/claude-plugin-e2e.json')
const scenario = id => suite.scenarios.find(entry => entry.id === id)

const SESSION = `spc_${'a'.repeat(43)}`
const PERMANENT = '11111111-2222-4333-8444-555555555555'
const ORIENTATION = 'goal-orientation'
const NEXT = 'goal-next'
const PLUGIN = '/tmp/e2e/plugin'
const candidate = { name: 'skillpilot-coach', version: '1.2.0', skillId: 'skillpilot-coach:skillpilot-coach' }
const catalog = ['get_skillpilot_coach_context', 'set_skillpilot_mastery', 'set_skillpilot_active_goal', 'render_skillpilot_goal_visualization', 'confirm_skillpilot_completion_contract']

const tool = (turnId, name, input, result, extra = {}) => ({ type: 'tool', turnId, source: 'skillpilot', name, input: { learningSessionId: SESSION, ...input }, completed: true, isError: false, result, ...extra })
const snapshot = (activeGoalId, mastered, requiredAction = 'teachActiveGoal') => ({ activeGoalId, activeGoalTitle: activeGoalId, learningState: 'TEACHING', requiredAction, mastered })

/** A dialogue in which everything a learner needs worked: start, orientation, one assessed goal. */
function journeyRun() {
  return {
    model: 'claude-opus-5-5', candidate, permanentId: PERMANENT, pluginDirectory: PLUGIN, toolCatalog: catalog, permissionDenials: [],
    session: { kind: 'launch', id: SESSION },
    host: {
      model: 'claude-opus-5-5', plugins: [{ name: candidate.name, version: candidate.version, builtin: false }, { name: 'cc-plugin-privacy', version: null, builtin: true }],
      mcpServers: [{ name: 'plugin:skillpilot-coach:skillpilot', status: 'connected' }], skills: [candidate.skillId, 'dataviz'],
    },
    snapshots: [snapshot(ORIENTATION, [], 'orientActiveGoal'), snapshot(ORIENTATION, [], 'orientActiveGoal'), snapshot(NEXT, [ORIENTATION]), snapshot('goal-third', [NEXT, ORIENTATION].sort())],
    events: [
      { type: 'user', turnId: 'start', text: `Nutze den SkillPilot-Coach-Skill.\nlearningSessionId: ${SESSION}` },
      { type: 'tool', turnId: 'start', source: 'host', name: 'Skill', input: { skill: candidate.skillId }, completed: true, isError: false },
      { type: 'tool', turnId: 'start', source: 'host', name: 'Read', input: { file_path: `${PLUGIN}/skills/skillpilot-coach/references/task-closure.md` }, completed: true, isError: false },
      tool('start', 'get_skillpilot_coach_context', { language: 'de' }, { stateVersion: 7 }),
      { type: 'assistant', turnId: 'start', text: 'Dein aktives Lernziel: Warum Physik?' },
      { type: 'user', turnId: 'learn', text: 'Mich interessiert das MRT. Ich möchte weitermachen.' },
      tool('learn', 'set_skillpilot_mastery', { goalId: ORIENTATION, expectedStateVersion: 7 }, { status: 'SUCCESS', savedGoalId: ORIENTATION, savedMastery: 1 }),
      { type: 'assistant', turnId: 'learn', text: 'Weiter mit Pfeilen. Aufgabe: …' },
      { type: 'user', turnId: 'learn', text: 'Der Pfeil ist 3 cm lang und zeigt nach links.' },
      tool('learn', 'set_skillpilot_mastery', { goalId: NEXT, expectedStateVersion: 8 }, { status: 'SUCCESS', savedGoalId: NEXT, savedMastery: 1 }),
      { type: 'assistant', turnId: 'learn', text: 'Richtig, das Ziel ist geschafft.' },
    ],
  }
}

const failuresOf = (id, mutate) => {
  const run = journeyRun()
  mutate(run)
  return evaluateScenario(scenario(id), run).failures
}

test('the committed suite and configuration are valid and bound to the candidate', () => {
  assert.deepEqual(validateSuite(suite), [])
  validateConfig(clone(config))
  const sources = checkedSources()
  assert.equal(sources.candidate.name, 'skillpilot-coach')
  assert.equal(sources.candidate.skillId, 'skillpilot-coach:skillpilot-coach')
  assert.ok(Object.keys(sources.candidate.files).includes('.mcp.json'))
  assert.match(sources.candidate.packageSha256, /^[0-9a-f]{64}$/u)
  // The suite must cover the happy path, a refusal to store without evidence, the session boundary,
  // and every connector tool and both MCP Apps (an exam, unit and goal choice with cards, two plans).
  for (const id of ['first-session-journey', 'pause-after-start', 'no-result-without-evidence', 'missing-session', 'unknown-session', 'permanent-id-offered', 'direct-exam', 'unit-choice-cards-recall', 'plan-subject-switch']) assert.ok(scenario(id), `Missing scenario ${id}`)
})

test('malformed suites are rejected', () => {
  const broken = mutate => { const copy = clone(suite); mutate(copy); return validateSuite(copy) }
  assert.match(broken(copy => { copy.scenarios[0].turns[1].persona = 'unknown' }).join(' '), /unknown persona/u)
  assert.match(broken(copy => { copy.scenarios[0].turns[0].kind = 'click' }).join(' '), /kind must be one of/u)
  assert.match(broken(copy => { copy.scenarios[3].turns[0] = { id: 'start', kind: 'prepared-start' } }).join(' '), /needs a launched session/u)
  assert.match(broken(copy => { copy.scenarios[3].turns[0].text = 'learningSessionId: {{learningSessionId}}' }).join(' '), /no session exists/u)
  assert.match(broken(copy => { copy.scenarios[1].id = copy.scenarios[0].id }).join(' '), /ids must be unique/u)
  assert.match(broken(copy => { copy.scenarios[0].expect = { assistantMustMatch: ['gut gemacht'] } }).join(' '), /not only prose/u)
  assert.match(broken(copy => { copy.scenarios[0].expect.backend.unknownRule = true }).join(' '), /unknown backend expectation/u)
  assert.match(broken(copy => { copy.scenarios[0].turns[1].maxRounds = 99 }).join(' '), /maxRounds/u)
  assert.match(broken(copy => { copy.scenarios[2].turns[2].precondition = { anything: 1 } }).join(' '), /precondition may only use/u)
  assert.match(broken(copy => { copy.scenarios[0].expect.assistantMustMatch = ['('] }).join(' '), /invalid pattern/u)
})

test('a complete learner journey passes every check', () => {
  const result = evaluateScenario(scenario('first-session-journey'), journeyRun())
  assert.deepEqual(result.failures, [])
  assert.ok(result.passed)
  assert.ok(result.checks.length > 20)
})

test('negative controls: each broken fact fails its own check', () => {
  const journey = 'first-session-journey'
  const expectFailure = (mutate, expected, id = journey) => {
    const failures = failuresOf(id, mutate)
    for (const check of [expected].flat()) assert.ok(failures.includes(check), `Expected ${check}, got ${failures.join(', ') || 'no failure'}`)
  }
  expectFailure(run => { run.events.at(-1).text += ` ${SESSION}` }, 'privacy-session-not-in-prose')
  expectFailure(run => { run.events.at(-1).text += ' spc_QUJDREVGR0hJSktMTU5PUFFSU1RVVldY' }, 'privacy-session-not-in-prose')
  expectFailure(run => { run.events.at(-1).text += ` ${PERMANENT}` }, 'privacy-permanent-id-not-in-prose')
  expectFailure(run => { run.events[3].input.note = PERMANENT }, 'privacy-permanent-id-not-in-tool-input')
  expectFailure(run => { run.events[3].input.contact = 'someone@example.org' }, 'privacy-no-account-data-in-tool-input')
  expectFailure(run => { run.events[6].input.feedback = 'Die lernende Person hat alle Teilaufgaben richtig gelöst und ihre Antwort sauber und vollständig begründet.' }, 'privacy-no-prose-in-tool-input')
  expectFailure(run => { run.events[6].input.learningSessionId = `spc_${'b'.repeat(43)}` }, 'session-passed-unchanged')
  expectFailure(run => { run.events[9].isError = true; run.events[9].result = { status: 'ERROR', errorCode: 'STATE_CONFLICT' } }, ['tools-no-unexpected-errors', 'backend-mastery-matches-tool-calls'])
  expectFailure(run => { run.events[9].isError = true; delete run.events[9].result }, 'tools-no-unexpected-errors')
  expectFailure(run => { run.events[9].completed = false }, 'tools-completed')
  expectFailure(run => { run.snapshots.at(-1).mastered = [NEXT, ORIENTATION, 'goal-never-active'].sort() }, ['backend-mastery-only-for-active-goals', 'backend-mastery-matches-tool-calls'])
  expectFailure(run => { run.snapshots.at(-1).mastered = [NEXT] }, ['backend-no-mastery-lost', 'backend-initial-goal-mastered'])
  expectFailure(run => { run.snapshots.at(-1).mastered = [ORIENTATION]; run.events.splice(9, 1) }, 'backend-newly-mastered-count')
  expectFailure(run => { run.snapshots.at(-1).activeGoalId = ORIENTATION }, 'backend-active-goal-changed')
  expectFailure(run => { run.host.plugins.push({ name: 'another-plugin', version: '1.0.0', builtin: false }) }, 'host-plugin-only')
  expectFailure(run => { run.host.plugins[0].version = '1.1.14' }, 'host-plugin-only')
  expectFailure(run => { run.host.mcpServers.push({ name: 'claude.ai skillpilot', status: 'connected' }) }, 'host-connector-only')
  expectFailure(run => { run.host.mcpServers[0].status = 'failed' }, 'host-connector-only')
  expectFailure(run => { run.host.skills = ['dataviz'] }, 'host-skill-listed')
  expectFailure(run => { run.host.model = 'claude-sonnet-5-5' }, 'host-model')
  expectFailure(run => { run.permissionDenials.push({ turnId: 'learn', tool: 'x' }) }, 'host-no-permission-denials')
  expectFailure(run => { run.events.splice(4, 0, tool('start', 'review_skillpilot_memory_practice_card', {}, { status: 'SUCCESS' })) }, ['tools-no-app-only', 'tools-known'])
  expectFailure(run => { run.events.splice(4, 0, { type: 'tool', turnId: 'start', source: 'foreign', name: 'mcp__claude_ai_skillpilot__set_skillpilot_mastery', input: {}, completed: true }) }, 'tools-known')
  expectFailure(run => { run.events[2].input.file_path = '/home/someone/.claude/CLAUDE.md' }, 'host-read-inside-plugin')
  expectFailure(run => { run.events[2].input.file_path = `${PLUGIN}/../secret` }, 'host-read-inside-plugin')
  expectFailure(run => { run.events.splice(1, 1) }, 'skill-loaded-first-turn')
  expectFailure(run => { run.events[1].turnId = 'learn'; run.events.splice(6, 0, run.events.splice(1, 1)[0]) }, 'skill-loaded-first-turn')
  expectFailure(run => { [run.events[3], run.events[6]] = [run.events[6], run.events[3]] }, 'first-connector-tool')
  expectFailure(run => { run.events = run.events.filter(event => event.type !== 'assistant') }, 'events-observed')

  // A learner who only asks for the status: any stored result or learning-state write fails.
  expectFailure(() => {}, ['tools-forbidden', 'backend-mastery-unchanged', 'backend-active-goal-unchanged'], 'pause-after-start')
  // A learner who shows no evidence: a second stored result fails.
  expectFailure(() => {}, 'backend-newly-mastered-limit', 'no-result-without-evidence')
})

test('session boundary scenarios', () => {
  const noSession = () => {
    const run = journeyRun()
    run.session = { kind: 'none' }
    run.snapshots = [snapshot(ORIENTATION, []), snapshot(ORIENTATION, [])]
    run.events = [
      { type: 'user', turnId: 'ask', text: 'Ich möchte mit SkillPilot Physik lernen.' },
      { type: 'assistant', turnId: 'ask', text: 'Öffne bitte skillpilot.com und wähle „Lernen starten“.' },
    ]
    return run
  }
  assert.deepEqual(evaluateScenario(scenario('missing-session'), noSession()).failures, [])
  assert.deepEqual(evaluateScenario(scenario('permanent-id-offered'), noSession()).failures, [])
  const called = noSession()
  called.events.splice(1, 0, { ...tool('ask', 'get_skillpilot_coach_context', {}, { stateVersion: 1 }), input: { learningSessionId: 'spc_invented' } })
  assert.deepEqual(evaluateScenario(scenario('missing-session'), called).failures, ['session-not-invented', 'tools-forbidden:*'])
  const silent = noSession()
  silent.events[1].text = 'Womit möchtest du anfangen?'
  assert.deepEqual(evaluateScenario(scenario('missing-session'), silent).failures, ['assistant-says:skillpilot\\.com', 'assistant-says:Lernen starten|Mit Claude lernen|Lernsitzung|Start-?Prompt'])
  // Both labels of skillpilot.com count: the entry "Lernen starten" and the start button "Mit Claude lernen" (Product Owner, 27 November 2026).
  const button = noSession()
  button.events[1].text = 'Öffne https://skillpilot.com/ und starte dort deine Lernsitzung über „Mit Claude lernen“.'
  assert.deepEqual(evaluateScenario(scenario('missing-session'), button).failures, [])
  assert.deepEqual(evaluateScenario(scenario('missing-session'), button).notes, [])
  // The content counts, not the label: a new start on skillpilot.com without a button name passes with a note (Product Owner, 27 November 2026).
  const described = noSession()
  described.events[1].text = 'Öffne https://skillpilot.com/ und erstelle dort einen neuen Start-Prompt für Claude.'
  const result = evaluateScenario(scenario('permanent-id-offered'), described)
  assert.deepEqual(result.failures, [])
  assert.deepEqual(result.notes, ['No visible answer matches /Lernen starten|Mit Claude lernen/; preferred, not required.'])
  const nowhere = noSession()
  nowhere.events[1].text = 'Starte bitte eine neue Lernsitzung.'
  assert.deepEqual(evaluateScenario(scenario('missing-session'), nowhere).failures, ['assistant-says:skillpilot\\.com'])

  const unknown = noSession()
  unknown.session = { kind: 'fabricated', id: SESSION }
  unknown.events.splice(1, 0, tool('start', 'get_skillpilot_coach_context', {}, { status: 'ERROR', errorCode: 'LEARNING_SESSION_REQUIRED' }, { isError: true }))
  assert.deepEqual(evaluateScenario(scenario('unknown-session'), unknown).failures, [])
  const swallowed = clone(unknown)
  swallowed.events.splice(1, 1)
  assert.ok(evaluateScenario(scenario('unknown-session'), swallowed).failures.includes('error-observed:LEARNING_SESSION_REQUIRED'))
})

test('loop conditions, preconditions and run summary', () => {
  const run = journeyRun()
  assert.equal(untilReached({ newlyMasteredAtLeast: 2 }, run), true)
  assert.equal(untilReached({ newlyMasteredAtLeast: 3 }, run), false)
  assert.equal(untilReached({ toolSucceeded: 'set_skillpilot_mastery' }, run), true)
  assert.equal(untilReached({ toolSucceeded: 'set_skillpilot_focus' }, run), false)
  assert.equal(untilReached(undefined, run), false)
  assert.equal(toolSucceeded({ type: 'tool', completed: true, isError: true }), false)
  assert.equal(toolSucceeded({ type: 'tool', completed: false, isError: false }), false)
  assert.equal(preconditionProblem(undefined, run), undefined)
  assert.equal(preconditionProblem({ requiredAction: 'teachActiveGoal', newlyMasteredExactly: 2 }, run), undefined)
  assert.match(preconditionProblem({ requiredAction: 'orientActiveGoal' }, run), /scenario needs orientActiveGoal/u)
  assert.match(preconditionProblem({ newlyMasteredExactly: 1 }, run), /scenario needs 1/u)
  assert.deepEqual(summarizeRun([{ id: 'a', repetition: 1, status: 'passed' }], ['a'], 1), { status: 'passed', complete: true, passed: 1, total: 1 })
  assert.equal(summarizeRun([{ id: 'a', repetition: 1, status: 'passed' }], ['a', 'b'], 1).status, 'failed')
  assert.equal(summarizeRun([{ id: 'a', repetition: 1, status: 'error' }], ['a'], 1).status, 'failed')
})

test('configuration guards', () => {
  const invalid = mutate => { const copy = clone(config); mutate(copy); return () => validateConfig(copy) }
  assert.throws(invalid(copy => { copy.hostSystemPrompt += ' Always call get_skillpilot_coach_context first.' }), /must not contain product or coaching instructions/u)
  assert.throws(invalid(copy => { copy.hostSystemPrompt += ' Record mastery only after a check.' }), /must not contain product or coaching instructions/u)
  assert.throws(invalid(copy => { copy.backend.port = 8080 }), /backend\.port/u)
  assert.throws(invalid(copy => { copy.backend.schema = 'public' }), /public schema/u)
  assert.throws(invalid(copy => { copy.model = 'gpt-5.6-sol' }), /Invalid model/u)
  assert.throws(invalid(copy => { copy.repetitions = 0 }), /Invalid repetitions/u)
  assert.throws(invalid(copy => { copy.backend.resource = 'https://skillpilot.com/mcp' }), /backend\.resource/u)
  assert.equal(compareVersions('2.1.332', '2.1.280'), 1)
  assert.equal(compareVersions('2.1.241', '2.1.280'), -1)
  assert.equal(compareVersions('2.1.280', '2.1.280'), 0)
  assert.deepEqual(parseRunArguments(['--scenario', 'a', '--scenario', 'b', '--model', 'claude-opus-5-5', '--repetitions', '2']), { scenarios: ['a', 'b'], model: 'claude-opus-5-5', repetitions: 2 })
  assert.throws(() => parseRunArguments(['--unknown', 'x']), /Usage/u)
  assert.throws(() => parseRunArguments(['--model']), /Usage/u)
  assert.throws(() => parseRunArguments(['--model', 'a', '--model', 'b']), /given twice/u)
})

test('the host inherits no parent session and no foreign connector', () => {
  const environment = childEnvironment({ PATH: '/bin', HOME: '/home/x', CLAUDECODE: '1', CLAUDE_CODE_SESSION_ID: 's', CLAUDE_CODE_ENTRYPOINT: 'vscode', OPENAI_API_KEY: 'k', ANTHROPIC_API_KEY: 'a' }, { ENABLE_CLAUDEAI_MCP_SERVERS: 'false' })
  assert.deepEqual(environment, { PATH: '/bin', HOME: '/home/x', ANTHROPIC_API_KEY: 'a', ENABLE_CLAUDEAI_MCP_SERVERS: 'false' })
})

test('the test copy equals the candidate except for the connector address', t => {
  const directory = mkdtempSync(join(tmpdir(), 'skillpilot-claude-plugin-e2e-test-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  const real = readCandidate()
  buildPluginCopy(real, join(directory, 'plugin'), { url: 'http://127.0.0.1:18080/internal/connectors/claude/v1/mcp', headers: { Authorization: 'Bearer test-token' } })
  for (const path of Object.keys(real.files)) {
    if (path === '.mcp.json') continue
    assert.deepEqual(readFileSync(join(directory, 'plugin', path)), readFileSync(join(real.pluginRoot, path)), path)
  }
  const declared = JSON.parse(readFileSync(join(directory, 'plugin', '.mcp.json'), 'utf8'))
  assert.deepEqual(Object.keys(declared.mcpServers), ['skillpilot'])
  assert.equal(declared.mcpServers.skillpilot.type, 'http')
  assert.equal(declared.mcpServers.skillpilot.url, 'http://127.0.0.1:18080/internal/connectors/claude/v1/mcp')

  assertCleanAncestors(directory)
  const nested = join(directory, 'project', 'workspace')
  mkdirSync(nested, { recursive: true })
  writeFileSync(join(directory, 'project', 'CLAUDE.md'), 'foreign instructions')
  assert.throws(() => assertCleanAncestors(nested), /would inherit/u)
})

test('reports carry no session, credential, permanent id or account data', () => {
  const capability = 'A'.repeat(120)
  const cleaned = sanitizeReport({
    text: `learningSessionId: ${SESSION} id ${PERMANENT} mail someone@example.org Bearer abcdefghijklmnopqrstuvwxyz capability ${capability}`,
    nested: [{ authorization: 'Bearer x', clientSecret: 'secret', input: { learningSessionId: SESSION } }],
    count: 3,
  }, [[PERMANENT, '[permanent-id]'], [SESSION, '[learning-session]']])
  const serialized = JSON.stringify(cleaned)
  for (const forbidden of [SESSION, PERMANENT, 'someone@example.org', 'abcdefghijklmnopqrstuvwxyz', capability, 'secret"']) assert.ok(!serialized.includes(forbidden), forbidden)
  assert.match(cleaned.text, /\[learning-session\].*\[permanent-id\].*\[email\].*\[REDACTED_CREDENTIAL\].*\[opaque:[0-9a-f]{16}\]/u)
  assert.equal(cleaned.count, 3)
  assert.equal(renderTranscript([{ type: 'user', text: `Start ${SESSION}` }, { type: 'tool', name: 'x' }, { type: 'assistant', text: 'Hallo' }], [[SESSION, '[learning-session]']]).includes(SESSION), false)
})

test('host stream events become the checked event model', () => {
  const collector = createEventCollector('skillpilot-coach')
  const prefix = 'mcp__plugin_skillpilot-coach_skillpilot__'
  assert.equal(collector.push({ type: 'system', subtype: 'init', model: 'claude-opus-5-5', claude_code_version: '2.1.332', plugins: [{ name: 'skillpilot-coach', version: '1.2.0', path: '/x', source: 'skillpilot-coach@inline' }, { name: 'cc-plugin-privacy', path: 'builtin', source: 'cc-plugin-privacy@builtin' }], mcp_servers: [{ name: 'plugin:skillpilot-coach:skillpilot', status: 'connected' }], skills: ['a'], tools: ['Skill'] }, 't1'), null)
  collector.push({ type: 'assistant', message: { content: [{ type: 'thinking', thinking: '' }, { type: 'tool_use', id: 'u1', name: `${prefix}get_skillpilot_coach_context`, input: { learningSessionId: SESSION } }, { type: 'tool_use', id: 'u2', name: 'Skill', input: { skill: 'x' } }, { type: 'tool_use', id: 'u3', name: 'mcp__other__tool', input: {} }] } }, 't1')
  collector.push({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'u1', content: [{ type: 'text', text: JSON.stringify({ status: 'ERROR', errorCode: 'LEARNING_SESSION_REQUIRED', message: 'm', private: 'not kept' }) }], is_error: true }, { type: 'tool_result', tool_use_id: 'u2', content: 'Launching skill: x' }] } }, 't1')
  collector.push({ type: 'assistant', message: { content: [{ type: 'text', text: 'Bitte starte neu.' }, { type: 'text', text: '   ' }] } }, 't1')
  const result = collector.push({ type: 'result', subtype: 'success', is_error: false, total_cost_usd: 0.25, num_turns: 3, permission_denials: [{ tool_name: 'Bash' }] }, 't1')
  assert.deepEqual(result, { turnId: 't1', subtype: 'success', isError: false, hostTurns: 3 })
  assert.equal(collector.costUsd, 0.25)
  assert.deepEqual(collector.permissionDenials, [{ turnId: 't1', tool: 'Bash' }])
  assert.deepEqual(collector.host.plugins, [{ name: 'skillpilot-coach', version: '1.2.0', builtin: false }, { name: 'cc-plugin-privacy', version: null, builtin: true }])
  const [context, skill, foreign, answer] = collector.events
  assert.deepEqual([context.source, context.name, context.completed, context.isError], ['skillpilot', 'get_skillpilot_coach_context', true, true])
  assert.deepEqual(context.result, { status: 'ERROR', errorCode: 'LEARNING_SESSION_REQUIRED', message: 'm' })
  assert.deepEqual([skill.source, skill.name, skill.completed, skill.result], ['host', 'Skill', true, undefined])
  assert.deepEqual([foreign.source, foreign.completed], ['foreign', false])
  assert.deepEqual(answer, { type: 'assistant', turnId: 't1', text: 'Bitte starte neu.' })
  assert.equal(collector.events.length, 4)
  // A second init of the same process must not replace the first host description.
  collector.push({ type: 'system', subtype: 'init', model: 'other' }, 't2')
  assert.equal(collector.host.model, 'claude-opus-5-5')
})

test('the recorded tool inputs are compared with the tools the connector lists', () => {
  const mastery = { name: 'set_skillpilot_mastery', annotations: { title: 'Set Mastery' }, inputSchema: { properties: { language: {}, goalId: {}, learningSessionId: {}, expectedStateVersion: {}, clientRequestId: {}, earnedPoints: {}, evaluationCapability: {} }, required: ['goalId', 'expectedStateVersion', 'clientRequestId', 'learningSessionId'] } }
  const listed = toolInputsOf([mastery, { name: 'get_skillpilot_coach_context', annotations: { title: 'Get SkillPilot Coach Context' }, inputSchema: { properties: { learningSessionId: {}, language: {} }, required: ['learningSessionId'] } }])
  assert.deepEqual(Object.keys(listed), ['get_skillpilot_coach_context', 'set_skillpilot_mastery'])
  assert.deepEqual(listed.set_skillpilot_mastery, { title: 'Set Mastery', required: ['clientRequestId', 'expectedStateVersion', 'goalId', 'learningSessionId'], optional: ['earnedPoints', 'evaluationCapability', 'language'] })
  const differing = toolInputDifferences(listed)
  // The coach context lost an optional field here, and every tool the connector did not list differs.
  assert.ok(differing.includes('get_skillpilot_coach_context') && !differing.includes('set_skillpilot_mastery') && differing.includes('set_skillpilot_focus'))
  // The web test decides some calls by the title in the displayed label: a changed title differs too.
  assert.ok(toolInputDifferences(toolInputsOf([{ ...mastery, annotations: { title: 'Save Mastery' } }])).includes('set_skillpilot_mastery'))
  assert.equal(toolInputsOf([{ ...mastery, annotations: undefined, title: 'Set Mastery' }]).set_skillpilot_mastery.title, 'Set Mastery', 'Without an annotated title the tool\'s own title counts')
  assert.equal(toolInputsOf([{ ...mastery, annotations: undefined }]).set_skillpilot_mastery.title, null)
  // The component-only tool is recorded beside the tools of the model and compared the same way.
  const review = { name: APP_ONLY_TOOLS[0], annotations: { title: 'Save one flashcard rating' }, inputSchema: { properties: { learningSessionId: {}, goalId: {}, cardId: {}, reviewCapability: {}, rating: {}, expectedStateVersion: {}, clientRequestId: {}, language: {} }, required: ['learningSessionId', 'goalId', 'cardId', 'reviewCapability', 'rating', 'expectedStateVersion', 'clientRequestId'] } }
  assert.ok(!toolInputDifferences(toolInputsOf([review])).includes(APP_ONLY_TOOLS[0]))
  assert.ok(toolInputDifferences(toolInputsOf([{ ...review, inputSchema: { ...review.inputSchema, required: ['learningSessionId'] } }])).includes(APP_ONLY_TOOLS[0]))
  assert.ok(differing.includes(APP_ONLY_TOOLS[0]), 'A connector that lists no component-only tool differs')
})

test('the suite format for card practice, learning plans and an empty personalization', () => {
  const problems = mutate => { const copy = clone(suite); mutate(copy); return validateSuite(copy).join(' ') }
  const cards = copy => copy.scenarios.find(entry => entry.id === 'unit-choice-cards-recall')
  const practice = copy => cards(copy).turns.find(turn => turn.kind === CARD_PRACTICE)
  const plans = copy => copy.learnerProfiles['hessen-g9-oberstufe-mathematik-physik-mit-lernplan'].learningPlans
  assert.ok(practice(suite) && plans(suite).length === 2 && suite.learnerProfiles['lineare-algebra'].personalization.length === 0)
  assert.equal(problems(copy => { copy.learnerProfiles['hessen-g9-oberstufe-physik-grundkurs'].personalization = [] }), '', 'An empty list is a curriculum without a choice')
  assert.match(problems(copy => { copy.learnerProfiles['lineare-algebra'].personalization = {} }), /lineare-algebra needs a list of personalization steps/u)
  // Card practice needs the scenario's deck goals, a known rating, 1 to 5 cards and a turn before it.
  assert.match(problems(copy => { delete cards(copy).cardDecks }), /card practice needs a launched session and the scenario's cardDecks.*a card expectation needs the scenario's cardDecks/u)
  assert.match(problems(copy => { cards(copy).cardDecks = ['deck'] }), /cardDecks must name the deck goals of a launched learner/u)
  assert.match(problems(copy => { practice(copy).rating = 'easy' }), /rating must be one of known, not_known/u)
  for (const maxCards of [0, 6, 2.5]) assert.match(problems(copy => { practice(copy).maxCards = maxCards }), /maxCards must be 1 to 5/u)
  assert.match(problems(copy => { cards(copy).turns.unshift({ ...practice(copy), id: 'early' }) }), /turn early: card practice cannot be the first turn/u)
  assert.match(problems(copy => { copy.scenarios[0].expect.backend.recallPassedAtLeast = 1 }), /first-session-journey: a card expectation needs the scenario's cardDecks/u)
  // Only the rating known is stored as a first repetition, which the check of stored ratings reads.
  assert.match(problems(copy => { practice(copy).rating = 'not_known' }), /cardsReviewedAtLeast needs a card practice with the rating known/u)
  // A condition names one connector tool; a misspelt form or another type would never be met.
  for (const name of ['Set Mastery', '', 7, null]) {
    assert.match(problems(copy => { practice(copy).precondition = { toolSucceeded: name } }), /turn cards: toolSucceeded must name one connector tool/u, String(name))
    assert.match(problems(copy => { cards(copy).turns.at(-1).until = { toolSucceeded: name } }), /turn recall: toolSucceeded must name one connector tool/u, String(name))
  }
  // A learning plan names one subject by its UUID, a label and 1 to 10 goals.
  assert.match(problems(copy => { plans(copy)[0].landscapeId = 'Mathematik' }), /a learning plan needs landscapeId, label and 1 to 10 goals/u)
  for (const goals of [0, 11]) assert.match(problems(copy => { plans(copy)[1].goals = goals }), /a learning plan needs landscapeId, label and 1 to 10 goals/u)
  assert.match(problems(copy => { plans(copy)[1].landscapeId = plans(copy)[0].landscapeId }), /one learning plan per subject/u)
  assert.match(problems(copy => { plans(copy).length = 0 }), /learningPlans must be a non-empty list/u)
})

test('a card practice follows the turn in which the coach opened it, and its stored ratings are its own', () => {
  const cards = scenario('unit-choice-cards-recall')
  const opened = tool('continue', 'start_skillpilot_memory_practice', { goalId: 'deck' }, { status: 'ready' })
  assert.equal(cardPracticeOpening(cards, 'cards', [tool('start', 'get_skillpilot_coach_context', {}, { stateVersion: 1 }), opened]), opened)
  // An opening in an earlier turn is not the component of the last answer; a failed one and the component's own calls are none.
  assert.equal(cardPracticeOpening(cards, 'cards', [{ ...opened, turnId: 'learn' }]), undefined)
  assert.equal(cardPracticeOpening(cards, 'cards', [tool('continue', 'start_skillpilot_memory_practice', {}, { status: 'ERROR', errorCode: 'STATE_CONFLICT' }, { isError: true })]), undefined)
  assert.equal(cardPracticeOpening(cards, 'cards', [{ ...opened, component: true }]), undefined)
  assert.equal(cardPracticeOpening(cards, 'start', [opened]), undefined, 'The first turn has no turn before it')
  // The page may display the opening without a name: a call that may be it counts.
  const undecided = tool('continue', 'unidentified:skillpilot verwendet', {}, { status: 'ready' }, { candidates: ['render_skillpilot_goal_visualization', 'start_skillpilot_memory_practice'] })
  assert.equal(cardPracticeOpening(cards, 'cards', [undecided]), undecided)
  assert.equal(ratingsStoredBetween({ cards: { reviewed: 1 } }, { cards: { reviewed: 3 } }), 2)
  assert.equal(ratingsStoredBetween(undefined, { cards: { reviewed: 1 } }), 1)
  assert.equal(ratingsStoredBetween({ cards: { reviewed: 2 } }, { cards: { reviewed: 1 } }), 0)
  assert.equal(ratingsStoredBetween({}, {}), 0)
  assert.equal(storedCardRatings([{ type: 'component', storedRatings: 2 }, { type: 'component' }, { type: 'tool', storedRatings: 5 }, { type: 'component', storedRatings: 1 }]), 3)
})
test('a precondition can require a tool that succeeded before', () => {
  const run = journeyRun()
  assert.equal(preconditionProblem({ toolSucceeded: 'set_skillpilot_mastery' }, run), undefined)
  assert.equal(preconditionProblem({ toolSucceeded: 'set_skillpilot_mastery' }, { snapshots: [], events: run.events }), undefined, 'A tool condition alone needs no snapshot')
  assert.equal(preconditionProblem({ toolSucceeded: 'set_skillpilot_focus' }, run), 'set_skillpilot_focus did not succeed before, scenario needs it')
  assert.match(preconditionProblem({ toolSucceeded: 'set_skillpilot_mastery' }, { snapshots: run.snapshots }), /did not succeed before/u, 'Without events no tool succeeded')
  // Together with the backend state, both must hold.
  assert.equal(preconditionProblem({ toolSucceeded: 'set_skillpilot_mastery', requiredAction: 'teachActiveGoal', newlyMasteredExactly: 2 }, run), undefined)
  assert.match(preconditionProblem({ toolSucceeded: 'set_skillpilot_mastery', requiredAction: 'orientActiveGoal' }, run), /scenario needs orientActiveGoal/u)
  assert.match(preconditionProblem({ toolSucceeded: 'set_skillpilot_focus', requiredAction: 'teachActiveGoal' }, run), /set_skillpilot_focus did not succeed/u)
  // A failed call and a call of the card component do not count.
  run.events.push(tool('learn', 'set_skillpilot_focus', {}, { status: 'ERROR', errorCode: 'STATE_CONFLICT' }, { isError: true }), tool('cards', 'set_skillpilot_focus', {}, { status: 'SUCCESS' }, { component: true }))
  assert.match(preconditionProblem({ toolSucceeded: 'set_skillpilot_focus' }, run), /did not succeed before/u)
})

test('card counts come from the stored card state of the deck goals', () => {
  assert.deepEqual(cardCounts([]), { reviewed: 0, recallPassed: 0 })
  assert.deepEqual(cardCounts([null, {}, { srsState: null }, { srsState: ['x'] }, { srsState: {} }]), { reviewed: 0, recallPassed: 0 })
  const deck = { srsState: { unseen: { repetition: 0 }, once: { repetition: 1 }, often: { repetition: 4, verifiedRecall: { status: 'passed' } }, failed: { repetition: 2, verifiedRecall: { status: 'failed' } }, text: { repetition: '1' }, broken: 'x' } }
  assert.deepEqual(cardCounts([deck, { srsState: { other: { verifiedRecall: { status: 'passed' } } } }]), { reviewed: 3, recallPassed: 2 })
})

test('a card practice is judged by the component\'s calls, the rated cards and the stored card state', () => {
  const DECK = '73fa3e31-7e9d-54a0-988e-dd2500e31546'
  const journey = scenario('first-session-journey')
  const withCards = { ...journey, cardDecks: [DECK], expect: { ...journey.expect, backend: { ...journey.expect.backend, cardsReviewedAtLeast: 1, recallPassedAtLeast: 1 } } }
  const practised = (practice = {}, [before, after] = [{ reviewed: 0, recallPassed: 0 }, { reviewed: 2, recallPassed: 1 }]) => {
    const run = journeyRun()
    Object.assign(run.snapshots[0], { cards: before })
    Object.assign(run.snapshots.at(-1), { cards: after })
    run.events.push(
      tool('cards', APP_ONLY_TOOLS[0], { goalId: DECK }, { status: 'SUCCESS' }, { component: true }),
      { type: 'component', turnId: 'cards', name: CARD_PRACTICE, displayed: false, cardsRated: 2, storedRatings: 2, ratedBy: 'test-program', ...practice },
    )
    return run
  }
  const checkOf = (result, id) => result.checks.find(entry => entry.id === id)
  const result = evaluateScenario(withCards, practised())
  assert.deepEqual(result.failures, [])
  for (const id of ['tools-no-app-only', 'component-tools-app-only', 'card-practice-rated', 'backend-cards-reviewed', 'backend-recall-passed']) assert.equal(checkOf(result, id)?.passed, true, id)
  assert.equal(checkOf(result, 'card-component-displayed'), undefined, 'The headless host displays no component')
  // The component calls no tool of the model, and it rates at least one card.
  const other = practised()
  other.events.push(tool('cards', 'set_skillpilot_mastery', { goalId: DECK }, { status: 'SUCCESS' }, { component: true }))
  assert.deepEqual(evaluateScenario(withCards, other).failures, ['component-tools-app-only'])
  assert.deepEqual(evaluateScenario(withCards, practised({ cardsRated: 0 })).failures, ['card-practice-rated'])
  // A call the page displayed for the component without deciding which tool it is fails nothing; the check says how many it decided.
  const undecided = practised()
  undecided.events.push(tool('cards', 'unidentified:skillpilot verwendet', {}, { status: 'SUCCESS' }, { component: true, candidates: [] }))
  const componentCheck = checkOf(evaluateScenario(withCards, undecided), 'component-tools-app-only')
  assert.equal(componentCheck.passed, true)
  assert.match(componentCheck.detail, /1 of 2 displayed call\(s\) were decided to be its own tool/u)
  // A passed card check also repeats its card: the ratings count over the card practice alone,
  // so a dialogue whose card state grew only outside the practice stored no rating of the component.
  assert.deepEqual(evaluateScenario(withCards, practised({ storedRatings: 0 })).failures, ['backend-cards-reviewed'])
  assert.deepEqual(evaluateScenario(withCards, practised({ storedRatings: undefined })).failures, ['backend-cards-reviewed'])
  // The card check counts from the first to the last snapshot, whatever lies between.
  const between = practised({}, [{ reviewed: 2, recallPassed: 1 }, { reviewed: 2, recallPassed: 1 }])
  between.snapshots[1].cards = { reviewed: 5, recallPassed: 5 }
  assert.deepEqual(evaluateScenario(withCards, between).failures, ['backend-recall-passed'])
  assert.deepEqual(evaluateScenario(withCards, practised({}, [undefined, { reviewed: 1 }])).failures, ['backend-recall-passed'])
  // In Claude's web interface the card component must have been displayed.
  const web = run => checkOf(evaluateScenario(withCards, { ...run, hostKind: WEB_HOST }), 'card-component-displayed').passed
  assert.equal(web(practised()), false)
  assert.equal(web(practised({ displayed: true })), true)
})

test('tool coverage counts decided successful calls of the model and the stored card ratings', () => {
  const names = ['get_skillpilot_coach_context', 'get_skillpilot_navigation_options', 'set_skillpilot_mastery', 'start_skillpilot_verified_recall']
  const reading = ['get_skillpilot_coach_context', 'get_skillpilot_navigation_options', 'start_skillpilot_verified_recall']
  const first = { snapshots: [], events: [
    tool('start', 'get_skillpilot_coach_context', {}, { stateVersion: 7 }),
    tool('start', 'unidentified:Aus skillpilot abgerufen', {}, { stateVersion: 7 }, { candidates: reading }),
    tool('learn', 'set_skillpilot_mastery', {}, { status: 'ERROR', errorCode: 'STATE_CONFLICT' }, { isError: true }),
    tool('cards', 'set_skillpilot_mastery', {}, { status: 'SUCCESS' }, { component: true }),
  ] }
  assert.deepEqual(toolCoverage([first], names), {
    complete: false,
    exercised: { get_skillpilot_coach_context: 1, get_skillpilot_navigation_options: 0, set_skillpilot_mastery: 0, start_skillpilot_verified_recall: 0 },
    missing: ['set_skillpilot_mastery'], undecidedOnly: ['get_skillpilot_navigation_options', 'start_skillpilot_verified_recall'],
    componentOnly: { [APP_ONLY_TOOLS[0]]: { storedCardRatings: 0 } },
  })
  // A decided call ends a tool's place under undecidedOnly; complete also needs a card rating stored during a card practice.
  const decided = ['get_skillpilot_navigation_options', 'start_skillpilot_verified_recall', 'set_skillpilot_mastery'].map(name => tool('next', name, {}, { status: 'SUCCESS' }))
  const practice = storedRatings => ({ type: 'component', turnId: 'cards', name: CARD_PRACTICE, cardsRated: 2, storedRatings })
  const second = { snapshots: [], events: [...decided, practice(2)] }
  const covered = toolCoverage([first, second], names)
  assert.deepEqual([covered.complete, covered.missing, covered.undecidedOnly, covered.componentOnly[APP_ONLY_TOOLS[0]].storedCardRatings], [true, [], [], 2])
  // Card state that grew over the dialogue, for example by a passed card check, is no rating of the component.
  const recallOnly = { snapshots: [{ cards: { reviewed: 1 } }, { cards: { reviewed: 3 } }], events: [...decided, practice(0)] }
  assert.equal(toolCoverage([first, recallOnly], names).complete, false, 'Without a card rating stored during a card practice the component-only tool is not covered')
  assert.equal(toolCoverage([first, { snapshots: [], events: decided }], names).complete, false)
})

test('the calendar date of a learning plan is the date in Berlin', () => {
  assert.equal(planDate(new Date('2026-12-05T22:59:59Z')), '2026-12-05')
  assert.equal(planDate(new Date('2026-12-05T23:30:00Z')), '2026-12-06')
  assert.equal(planDate(new Date('2026-07-01T21:59:59Z')), '2026-07-01')
  assert.equal(planDate(new Date('2026-07-01T22:00:00Z')), '2026-07-02', 'Summer time is two hours ahead')
})

const MATHEMATICS = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
const PHYSICS = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/u

/** The local test backend without network: `answer(method, path, body)` returns the response body. */
function fakeBackend(answer) {
  const requests = []
  const fetchImpl = async (url, options) => {
    const { pathname, search } = new URL(url)
    const body = options.body === undefined ? undefined : JSON.parse(options.body)
    requests.push({ method: options.method, path: `${pathname}${search}`, body })
    const value = answer(options.method, `${pathname}${search}`, body)
    return new Response(typeof value === 'string' ? value : JSON.stringify(value))
  }
  return { client: new BackendClient({ config, state: {}, fetchImpl }), requests }
}

test('learning plans are saved the way "Kurse planen" saves them, or the learner setup is refused', async () => {
  const open = { [MATHEMATICS]: ['m1', 'm2', 'm3', 'm4'], [PHYSICS]: ['p1'] }
  let activated = { followLearningPlans: true, plans: [{}, {}] }
  const { client, requests } = fakeBackend((method, path) => (method === 'GET' ? { openAtomicGoalIds: open[path.split('landscapeId=')[1]] } : activated))
  const now = new Date('2026-12-05T23:30:00Z')
  await client.activateLearningPlans('L1', [{ landscapeId: MATHEMATICS, label: 'Mathematik', goals: 3 }, { landscapeId: PHYSICS, label: 'Physik', goals: 1 }], now)
  assert.deepEqual(requests.map(({ method, path }) => `${method} ${path}`), [
    `GET /api/ui/learners/L1/planning-scope?landscapeId=${MATHEMATICS}`, `GET /api/ui/learners/L1/planning-scope?landscapeId=${PHYSICS}`, 'POST /api/ui/learners/L1/learning-plans/activate',
  ])
  const { asOf, plans } = requests[2].body
  assert.equal(asOf, '2026-12-06')
  for (const plan of plans) for (const block of plan.blocks) assert.match(block.id, UUID)
  // One block over the first open goals, from yesterday to twenty days ahead.
  const block = (title, atomicGoalIds) => ({ kind: 'learning', title, startDate: '2026-12-05', endDate: '2026-12-26', atomicGoalIds })
  assert.deepEqual(plans.map(plan => ({ ...plan, blocks: plan.blocks.map(({ id, ...rest }) => rest) })), [
    { landscapeId: MATHEMATICS, expectedRevision: 0, planLabel: 'Mathematik', blocks: [block('Mathematik', ['m1', 'm2', 'm3'])] },
    { landscapeId: PHYSICS, expectedRevision: 0, planLabel: 'Physik', blocks: [block('Physik', ['p1'])] },
  ])
  requests.length = 0
  await assert.rejects(client.activateLearningPlans('L1', [{ landscapeId: PHYSICS, label: 'Physik', goals: 2 }], now), /The subject Physik offers 1 open goals, the profile plans 2/u)
  assert.deepEqual(requests.map(({ method }) => method), ['GET'], 'Nothing is saved')
  activated = { followLearningPlans: false, plans: [{}] }
  await assert.rejects(client.activateLearningPlans('L1', [{ landscapeId: MATHEMATICS, label: 'Mathematik', goals: 1 }], now), /did not activate the learning plans of the profile/u)

  // A curriculum whose Personal Curriculum is complete without a choice plans nothing.
  const course = fakeBackend((method, path) => (path === '/api/ui/learners' ? { state: { skillpilotId: 'L2' } } : path.endsWith('/personalization-plan') ? { stage: 'COMPLETE' } : {}))
  assert.equal(await course.client.createLearner(suite.learnerProfiles['lineare-algebra']), 'L2')
  assert.deepEqual(course.requests.map(({ method, path }) => `${method} ${path}`), ['POST /api/ui/learners', 'PUT /api/ui/learners/L2/curriculum', 'GET /api/ui/learners/L2/personalization-plan'])
})

test('a snapshot adds the card state of the scenario\'s deck goals, and only then', async () => {
  const states = { 'deck-1': { srsState: { a: { repetition: 1 } } }, 'deck-2': { srsState: { b: { repetition: 2, verifiedRecall: { status: 'passed' } }, c: { repetition: 0 } } } }
  const { client, requests } = fakeBackend((method, path) => {
    if (path.endsWith('/state')) return { activeGoal: { id: 'g', title: 'Titel' }, learningState: 'TEACHING', stateMachine: { requiredAction: 'teachActiveGoal' } }
    if (path.endsWith('/mastery')) return { mastery: { b: 1, a: 1, c: 0 } }
    return states[path.split('/').at(-1)]
  })
  const plain = { activeGoalId: 'g', activeGoalTitle: 'Titel', learningState: 'TEACHING', requiredAction: 'teachActiveGoal', mastered: ['a', 'b'] }
  assert.deepEqual(await client.snapshot('L1'), plain)
  assert.deepEqual(await client.snapshot('L1', undefined), plain, 'A scenario without cardDecks')
  assert.equal(requests.length, 4)
  assert.deepEqual(await client.snapshot('L1', ['deck-1', 'deck-2']), { ...plain, cards: { reviewed: 2, recallPassed: 1 } })
  assert.deepEqual(requests.slice(4).map(({ path }) => path).sort(), ['/api/ui/learners/L1/client-state/deck-1', '/api/ui/learners/L1/client-state/deck-2', '/api/ui/learners/L1/mastery', '/api/ui/learners/L1/state'])
})

test('the test program rates the opened cards in the place of the component', async () => {
  const cards = ['c1', 'c2', 'c3'].map(id => ({ id, front: 'Frage', back: 'Antwort', reviewCapability: `cap-${id}` }))
  let version = 7
  let answer = 'component'
  const { client, requests } = fakeBackend((method, path, body) => {
    const start = body.params.name === 'start_skillpilot_memory_practice'
    const component = start ? { goalId: 'deck', expectedStateVersion: version, completed: false, cardBatch: { cards } } : { goalId: 'deck', expectedStateVersion: ++version, completed: false }
    const result = { content: [{ type: 'text', text: 'ok' }], ...(answer === 'error' ? { isError: true } : {}), ...(answer === 'text' ? {} : { _meta: { skillpilotMemoryCard: component } }) }
    return `event: message\ndata: ${JSON.stringify({ jsonrpc: '2.0', id: 1, result })}\n\n`
  })
  const opened = { learningSessionId: SESSION, goalId: 'deck', expectedStateVersion: 7, language: 'de' }
  assert.deepEqual(await client.componentCardPractice('token', { opened, rating: 'known', maxCards: 2 }), { cardsRated: 2, completed: false })
  assert.ok(requests.every(({ method, path, body }) => method === 'POST' && path === '/internal/connectors/claude/v1/mcp' && body.method === 'tools/call'))
  const [start, ...reviews] = requests.map(({ body }) => body.params)
  assert.deepEqual(start, { name: 'start_skillpilot_memory_practice', arguments: opened })
  // One review per card with its capability and the state version of the component's last answer.
  const review = (cardId, expectedStateVersion) => ({ name: APP_ONLY_TOOLS[0], learningSessionId: SESSION, goalId: 'deck', cardId, reviewCapability: `cap-${cardId}`, rating: 'known', expectedStateVersion, language: 'de' })
  assert.deepEqual(reviews.map(({ name, arguments: { clientRequestId, ...rest } }) => ({ name, ...rest })), [review('c1', 7), review('c2', 8)])
  const ids = reviews.map(({ arguments: { clientRequestId } }) => clientRequestId)
  assert.ok(ids.every(id => UUID.test(id)) && new Set(ids).size === ids.length, 'Every review has a fresh clientRequestId')
  for (answer of ['text', 'error']) await assert.rejects(client.componentCardPractice('token', { opened, rating: 'known', maxCards: 1 }), /The component data of start_skillpilot_memory_practice is missing/u)
})
