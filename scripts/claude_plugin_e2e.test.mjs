import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  BackendClient, assertCleanAncestors, buildPluginCopy, checkedSources, childEnvironment, compareVersions, contextOffer, createEventCollector,
  PLAN_BLOCK_LAST_DAY, backendProperties, learnerSay, namesInAddress, parseRunArguments, planBlockDates, planDate, portToStop, readCandidate, renderTranscript, sanitizeReport, toolInputDifferences, toolInputsOf, validateConfig, withChosenPort,
} from './claude_plugin_e2e.mjs'
import {
  APP_ONLY_TOOLS, CARD_PRACTICE, WEB_HOST, cardCounts, cardPracticeOpening, evaluateScenario, preconditionProblem, ratingsStoredBetween, storedCardRatings, summarizeRun, toolCoverage, toolSucceeded, unknownSuiteTools, untilNextDay, untilReached, validateSuite,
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
  // The opening before "Mach bitte mit meinem Lernplan weiter" must not ask to continue: the coach
  // would start the next goal there, and with an active goal the plan is never resumed (run
  // 2026-12-06T08-19-44.996Z with the persona strong).
  assert.equal(scenario('plan-subject-switch').turns.find(turn => turn.id === 'opening').persona, 'orientation')
  assert.match(suite.personas.orientation, /Sage nicht, dass du weitermachen/u)
})

test('SKILLPILOT_E2E_PORT chooses the port, and only an own backend is stopped', () => {
  assert.equal(withChosenPort(config, {}), config, 'without the variable the configured port counts')
  assert.equal(withChosenPort(config, { SKILLPILOT_E2E_PORT: '' }).backend.port, 18080)
  const chosen = validateConfig(withChosenPort(config, { SKILLPILOT_E2E_PORT: '18082' }))
  assert.deepEqual(chosen, { ...config, backend: { ...config.backend, port: 18082 } })
  assert.equal(new BackendClient({ config: chosen, state: {} }).origin, 'http://127.0.0.1:18082')
  assert.equal(config.backend.port, 18080, 'the configuration itself stays as it is')
  for (const port of ['8080', '80', '70000', '18082.5', 'x']) {
    assert.throws(() => validateConfig(withChosenPort(config, { SKILLPILOT_E2E_PORT: port })), /backend\.port/u, port)
  }
  // The state file of a working copy names the backend it started, also when the variable is missing at the end.
  const listens = port => port === 18080 ? 4711 : null
  assert.equal(portToStop({ port: 18082 }, config, listens), 18082)
  assert.throws(() => portToStop(null, config, listens), /did not start/u)
  assert.equal(portToStop(null, chosen, listens), 18082, 'nothing listens there, so nothing is stopped')
})

test('the test backend gets the chosen database, a schema and a port of its own and new secrets', () => {
  let number = 0
  const properties = backendProperties({ state: { port: 18082, schema: 'e2e_schema', archiveSigningSecret: 'archive', clientId: 'client', clientSecret: 'secret' },
    database: { host: '127.0.0.1', port: '55433', database: 'skillpilot_physik' }, logFile: '/tmp/e2e.log', token: () => `token-${++number}` })
  assert.equal(properties['spring.datasource.url'], 'jdbc:postgresql://127.0.0.1:55433/skillpilot_physik?currentSchema=e2e_schema')
  assert.equal(properties['spring.liquibase.default-schema'], 'e2e_schema')
  assert.equal(properties['server.port'], 18082)
  assert.equal(properties['skillpilot.security.signing-secret'], 'archive')
  assert.notEqual(properties['skillpilot.claude.connector.v1.signing-secret'], properties['skillpilot.claude.connector.v1.capability-secret'])
  assert.ok(Object.values(properties).every(value => value !== undefined))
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
  // A stored connector result counts only at the path the host named, and only after it named it.
  const stored = '/home/someone/.claude/projects/-w/s/tool-results/toolu_1.json'
  const read = path => ({ type: 'tool', turnId: 'start', source: 'host', name: 'Read', input: { file_path: path }, completed: true })
  const context = run => run.events.findIndex(event => event.source === 'skillpilot')
  const storedRead = (run, path) => { const at = context(run); run.events[at].storedResultPath = stored; run.events.splice(at + 1, 0, read(path)) }
  assert.ok(!failuresOf(journey, run => storedRead(run, stored)).includes('host-read-inside-plugin'))
  expectFailure(run => storedRead(run, stored.replace('toolu_1', 'toolu_2')), 'host-read-inside-plugin')
  expectFailure(run => run.events.splice(context(run) + 1, 0, read(stored)), 'host-read-inside-plugin')
  expectFailure(run => { const at = context(run); run.events[at].storedResultPath = stored; run.events.splice(at, 0, read(stored)) }, 'host-read-inside-plugin')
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
  // Claude Code tells the coach the address of its account; the coach may call the learner by the name in it.
  assert.equal(sanitizeReport('Gut gelöst, Erika. Erikas Ansatz trägt.', namesInAddress('erika.j-muster2@example.org')), 'Gut gelöst, [name]. [name]s Ansatz trägt.')
  assert.deepEqual([namesInAddress('erika.j-muster2@example.org').map(([name]) => name), namesInAddress(undefined)], [['Erika', 'Muster'], []])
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

test('the path of a stored result comes only from the host notice at the start of a connector result', () => {
  const path = '/home/someone/.claude/projects/-w/s/tool-results/toolu_1.json'
  const notice = `<persisted-output>\nOutput too large (168.9KB). Full output saved to: ${path}\n\nPreview (first 2KB):\n[]`
  const storedPath = (name, content) => {
    const collector = createEventCollector('skillpilot-coach')
    collector.push({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'u', name, input: {} }] } }, 't1')
    collector.push({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'u', content }] } }, 't1')
    return collector.events[0].storedResultPath
  }
  const connector = 'mcp__plugin_skillpilot-coach_skillpilot__get_skillpilot_coach_context'
  assert.equal(storedPath(connector, notice), path)
  assert.equal(storedPath(connector, JSON.stringify({ note: notice })), undefined)
  assert.equal(storedPath(connector, notice.replace(path, '/etc/passwd')), undefined)
  assert.equal(storedPath('mcp__other__tool', notice), undefined)
})

test('a coach context keeps what it offers next, so a check can tell the backend\'s AutoPilot choice from the coach\'s', () => {
  const collector = createEventCollector('skillpilot-coach')
  const prefix = 'mcp__plugin_skillpilot-coach_skillpilot__'
  const context = { stateVersion: 7, stateMachine: { requiredAction: 'setActiveGoal' }, learningPlanToday: { guidance: { state: 'autopilotChoice', instruction: 'x' } }, activeGoal: null, frontier: [{ id: 'g1', title: 'A' }, { id: 'g2', title: 'B', autopilotChoice: true }, { title: 'no id' }] }
  collector.push({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'u1', name: `${prefix}get_skillpilot_coach_context`, input: {} }, { type: 'tool_use', id: 'u2', name: 'mcp__other__tool', input: {} }] } }, 't1')
  collector.push({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'u1', content: JSON.stringify(context) }, { type: 'tool_result', tool_use_id: 'u2', content: JSON.stringify(context) }] } }, 't1')
  const [read, foreign] = collector.events
  assert.deepEqual(read.offer, { requiredAction: 'setActiveGoal', guidance: 'autopilotChoice', activeGoalId: null, frontierGoalIds: ['g1', 'g2'], autopilotChoiceGoalId: 'g2' })
  assert.deepEqual(read.result, { stateVersion: 7 })
  assert.equal(foreign.offer, undefined)
  assert.equal(contextOffer({ status: 'OK' }), undefined)
  assert.equal(contextOffer({ frontier: [{ id: 'g1' }], activeGoal: { id: 'g0' } }).autopilotChoiceGoalId, null)
  // A write result returns the context after the write: what it offers counts as well, marked as such.
  assert.deepEqual(contextOffer({ status: 'SUCCESS', savedGoalId: 'g0', context }), { requiredAction: 'setActiveGoal', guidance: 'autopilotChoice', activeGoalId: null, frontierGoalIds: ['g1', 'g2'], autopilotChoiceGoalId: 'g2', returnedByWrite: true })
  assert.equal(contextOffer({ status: 'SUCCESS', context: { stateVersion: 3 } }), undefined)
  const cardStep = { dueCards: 2, boxCards: 3, proposeCheck: false, practiceAction: { tool: 'start_skillpilot_memory_practice', arguments: {} }, instruction: 'Card step ...' }
  assert.deepEqual(contextOffer({ frontier: [{ id: 'g1' }], cardStep }).cardStep, { dueCards: 2, practice: true, check: false })
})

test('the recorded tool inputs are compared with the tools the connector lists', () => {
  const mastery = { name: 'set_skillpilot_mastery', annotations: { title: 'Set Mastery' }, inputSchema: { properties: { language: {}, goalId: {}, learningSessionId: {}, expectedStateVersion: {}, clientRequestId: {}, earnedPoints: {}, evaluationCapability: {} }, required: ['goalId', 'expectedStateVersion', 'clientRequestId', 'learningSessionId'] } }
  const context = { name: 'get_skillpilot_coach_context', annotations: { title: 'Get SkillPilot Coach Context' }, inputSchema: { properties: { learningSessionId: {}, language: {} }, required: ['learningSessionId'] } }
  const listed = toolInputsOf([mastery, context])
  assert.deepEqual(Object.keys(listed), ['get_skillpilot_coach_context', 'set_skillpilot_mastery'])
  assert.deepEqual(listed.set_skillpilot_mastery, { title: 'Set Mastery', required: ['clientRequestId', 'expectedStateVersion', 'goalId', 'learningSessionId'], optional: ['earnedPoints', 'evaluationCapability', 'language'] })
  // What the connector lists: the tools a model can call and the component-only tools, apart.
  const connector = (modelTools, appOnlyTools = []) => ({ toolInputs: toolInputsOf([...modelTools, ...appOnlyTools]), modelTools: modelTools.map(entry => entry.name), appOnlyTools: appOnlyTools.map(entry => entry.name) })
  const differing = toolInputDifferences(connector([mastery, context]))
  // The coach context lost an optional field here, and every tool the connector did not list differs.
  assert.ok(differing.includes('get_skillpilot_coach_context') && !differing.includes('set_skillpilot_mastery') && differing.includes('set_skillpilot_focus'))
  // The web test decides some calls by the title in the displayed label: a changed title differs too.
  assert.ok(toolInputDifferences(connector([{ ...mastery, annotations: { title: 'Save Mastery' } }])).includes('set_skillpilot_mastery'))
  assert.equal(toolInputsOf([{ ...mastery, annotations: undefined, title: 'Set Mastery' }]).set_skillpilot_mastery.title, 'Set Mastery', 'Without an annotated title the tool\'s own title counts')
  assert.equal(toolInputsOf([{ ...mastery, annotations: undefined }]).set_skillpilot_mastery.title, null)
  // The component-only tool is recorded beside the tools of the model and compared the same way.
  const review = { name: APP_ONLY_TOOLS[0], annotations: { title: 'Save one flashcard rating' }, inputSchema: { properties: { learningSessionId: {}, goalId: {}, cardId: {}, reviewCapability: {}, rating: {}, expectedStateVersion: {}, clientRequestId: {}, language: {} }, required: ['learningSessionId', 'goalId', 'cardId', 'reviewCapability', 'rating', 'expectedStateVersion', 'clientRequestId'] } }
  assert.ok(!toolInputDifferences(connector([mastery], [review])).includes(APP_ONLY_TOOLS[0]))
  assert.ok(toolInputDifferences(connector([mastery], [{ ...review, inputSchema: { ...review.inputSchema, required: ['learningSessionId'] } }])).includes(APP_ONLY_TOOLS[0]))
  assert.ok(differing.includes(APP_ONLY_TOOLS[0]), 'A connector that lists no component-only tool differs')
  // A tool that changes sides differs although its title and inputs are the same: the model must
  // never be offered the component-only tool, and a tool of the model is none of the component.
  assert.ok(toolInputDifferences(connector([mastery, review])).includes(APP_ONLY_TOOLS[0]), 'The component-only tool offered to the model')
  assert.ok(toolInputDifferences(connector([], [mastery, review])).includes('set_skillpilot_mastery'), 'A tool of the model listed as component-only')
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
  assert.match(problems(copy => { cards(copy).cardDecks = ['deck'] }), /cardDecks must name each deck goal of a launched learner once/u)
  // A deck named twice would be read twice and each of its cards counted twice.
  assert.match(problems(copy => { cards(copy).cardDecks.push(cards(copy).cardDecks[0]) }), /cardDecks must name each deck goal of a launched learner once/u)
  assert.match(problems(copy => { practice(copy).rating = 'easy' }), /rating must be one of known, not_known/u)
  for (const maxCards of [0, 6, 2.5]) assert.match(problems(copy => { practice(copy).maxCards = maxCards }), /maxCards must be 1 to 5/u)
  assert.match(problems(copy => { cards(copy).turns.unshift({ ...practice(copy), id: 'early' }) }), /turn early: card practice cannot be the first turn/u)
  assert.match(problems(copy => { copy.scenarios[0].expect.backend.recallPassedAtLeast = 1 }), /first-session-journey: a card expectation needs the scenario's cardDecks/u)
  // Every stored rating gives its card a new schedule, so either rating can be counted; without a card practice nothing is.
  assert.equal(problems(copy => { practice(copy).rating = 'not_known' }), '')
  assert.match(problems(copy => { cards(copy).turns = cards(copy).turns.filter(turn => turn.kind !== CARD_PRACTICE) }), /cardsReviewedAtLeast needs a card practice/u)
  // An expectation or condition of the wrong type would be skipped instead of checked.
  for (const [key, value] of [['recallPassedAtLeast', '1'], ['cardsReviewedAtLeast', -1], ['newlyMasteredAtLeast', 1.5], ['newlyMasteredAtMost', null]]) assert.match(problems(copy => { cards(copy).expect.backend[key] = value }), new RegExp(`unit-choice-cards-recall: ${key} must be a count`, 'u'), key)
  assert.match(problems(copy => { copy.scenarios[1].expect.backend.masteryUnchanged = 'yes' }), /pause-after-start: masteryUnchanged must be true or false/u)
  assert.match(problems(copy => { cards(copy).turns.find(turn => turn.id === 'goal').precondition.newlyMasteredExactly = '1' }), /turn goal: newlyMasteredExactly must be a count/u)
  assert.match(problems(copy => { cards(copy).turns.find(turn => turn.id === 'learn').until.newlyMasteredAtLeast = '2' }), /turn learn: newlyMasteredAtLeast must be a count/u)
  assert.match(problems(copy => { cards(copy).turns.find(turn => turn.id === 'learn').precondition.requiredAction = 7 }), /turn learn: requiredAction must name the backend's action/u)
  // The goals a learner names are bound by their IDs, each once.
  for (const named of [[], ['Durch Rückwärtseinsetzen lösen'], 'x', [cards(suite).expect.backend.newlyMasteredGoals[0], cards(suite).expect.backend.newlyMasteredGoals[0]]]) assert.match(problems(copy => { cards(copy).expect.backend.newlyMasteredGoals = named }), /newlyMasteredGoals must name each goal once/u, JSON.stringify(named))
  // A misspelt tool name is well-formed and tests nothing; the catalog of the candidate tells.
  const tools = ['get_skillpilot_coach_context', ...suite.scenarios.flatMap(entry => entry.expect.requiredTools ?? []), ...suite.scenarios.flatMap(entry => entry.turns.flatMap(turn => [turn.precondition?.toolSucceeded, turn.until?.toolSucceeded])).filter(Boolean)]
  assert.deepEqual(unknownSuiteTools(suite, tools), [])
  const misspelt = clone(suite)
  cards(misspelt).turns.at(-1).until = { toolSucceeded: 'star_skillpilot_verified_recall' }
  cards(misspelt).expect.requiredTools.push('set_skillpilot_mastry')
  misspelt.scenarios[1].expect.firstSkillPilotTool = 'get_skillpilot_context'
  assert.deepEqual(validateSuite(misspelt), [], 'The format alone cannot tell')
  assert.deepEqual(unknownSuiteTools(misspelt, tools), ['get_skillpilot_context', 'set_skillpilot_mastry', 'star_skillpilot_verified_recall'])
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
  // The component of the last answer: after a later learner message of the same turn the opening is no longer it.
  const say = turnId => ({ type: 'user', turnId, text: 'Ja, weiter bitte.' })
  const answer = turnId => ({ type: 'assistant', turnId, text: 'Hier sind deine Karten.' })
  assert.equal(cardPracticeOpening(cards, 'cards', [say('continue'), opened, answer('continue')]), opened)
  assert.equal(cardPracticeOpening(cards, 'cards', [say('continue'), opened, answer('continue'), say('continue'), answer('continue')]), undefined)
  // The rating events of the practice itself do not hide the opening.
  assert.equal(cardPracticeOpening(cards, 'cards', [say('continue'), opened, answer('continue'), { type: 'component', turnId: 'cards' }]), opened)
  // A stored rating gives its card a new schedule: the cards whose schedule differs are counted.
  const schedules = (...list) => ({ cards: { schedules: list } })
  assert.equal(ratingsStoredBetween(schedules('a1'), schedules('a2', 'b1', 'c1')), 3)
  assert.equal(ratingsStoredBetween(schedules('a1', 'b1'), schedules('a1', 'b2')), 1, 'A card rated again, known or not')
  assert.equal(ratingsStoredBetween(undefined, schedules('a1')), 1)
  assert.equal(ratingsStoredBetween(schedules('a1', 'b1'), schedules('a1', 'b1')), 0)
  assert.equal(ratingsStoredBetween(schedules('a1'), {}), 0)
  assert.equal(ratingsStoredBetween({ cards: { reviewed: 1 } }, { cards: { reviewed: 3 } }), 0, 'Counts alone tell no rating')
  assert.equal(ratingsStoredBetween({}, {}), 0)
  assert.equal(storedCardRatings([{ type: 'component', storedRatings: 2 }, { type: 'component' }, { type: 'tool', storedRatings: 5 }, { type: 'component', storedRatings: 1 }]), 3)
})
test('a card check follows on the next day; a run that cannot pass the night ends before it', () => {
  const cards = scenario('unit-choice-cards-recall')
  const night = cards.turns.findIndex(turn => turn.nextDay)
  assert.deepEqual(cards.turns.slice(night - 1).map(turn => turn.id), ['cards', 'check', 'recall'])
  const today = untilNextDay(cards)
  assert.equal(today.turns.at(-1).id, 'cards')
  assert.ok(cards.expect.requiredTools.some(tool => tool.includes('verified_recall')) && !today.expect.requiredTools.some(tool => tool.includes('verified_recall')))
  assert.deepEqual([today.expect.backend.recallPassedAtLeast, today.expect.backend.cardsReviewedAtLeast], [undefined, 1])
  assert.equal(untilNextDay(scenario('direct-exam')), scenario('direct-exam'))
  assert.deepEqual(validateSuite({ ...suite, scenarios: suite.scenarios.map(untilNextDay) }), [])
  assert.match(validateSuite({ ...suite, scenarios: [{ ...cards, turns: [{ ...cards.turns[0], nextDay: true }, ...cards.turns.slice(1)] }] }).join(' '), /nextDay may only be true/u)
})

test('a STALE_STATE right after a card practice is expected when the coach reloads and repeats the call', () => {
  // The component's ratings raise the state version the model last read (run 2026-12-06T06-13-53.450Z).
  const evaluate = mutate => {
    const run = journeyRun()
    const practice = { type: 'component', turnId: 'learn', displayed: true, cardsRated: 1, storedRatings: 1 }
    const stale = tool('learn', 'set_skillpilot_mastery', { goalId: NEXT, expectedStateVersion: 8 }, { status: 'ERROR', errorCode: 'STALE_STATE' }, { isError: true })
    const reload = tool('learn', 'get_skillpilot_coach_context', { language: 'de' }, { stateVersion: 9 })
    run.events.splice(9, 0, practice, stale, reload)
    mutate?.(run, { practice, stale, reload })
    return evaluateScenario(scenario('first-session-journey'), run)
  }
  const recovered = evaluate()
  assert.deepEqual(recovered.failures, [])
  assert.equal(recovered.checks.find(check => check.id === 'stale-state-after-cards-recovered')?.passed, true)
  assert.equal(evaluate().checks.find(check => check.id === 'tools-no-unexpected-errors').passed, true)
  // Without the reload, or with the repeated call in another turn, it is not recovered.
  assert.ok(evaluate((run, { reload }) => { run.events.splice(run.events.indexOf(reload), 1) }).failures.includes('stale-state-after-cards-recovered'))
  assert.ok(evaluate(run => { for (const event of run.events.slice(12)) event.turnId = 'later' }).failures.includes('stale-state-after-cards-recovered'))
  // Without a card practice before it, or after another connector call, the STALE_STATE is the coach's own.
  assert.ok(evaluate((run, { practice }) => { run.events.splice(run.events.indexOf(practice), 1) }).failures.includes('tools-no-unexpected-errors'))
  assert.ok(evaluate((run, { stale }) => { run.events.splice(run.events.indexOf(stale), 0, tool('learn', 'get_skillpilot_coach_context', { language: 'de' }, { stateVersion: 9 })) }).failures.includes('tools-no-unexpected-errors'))
  // Another error code after a card practice stays unexpected.
  assert.ok(evaluate((run, { stale }) => { stale.result = { status: 'ERROR', errorCode: 'STATE_CONFLICT' } }).failures.includes('tools-no-unexpected-errors'))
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
  assert.deepEqual(cardCounts([]), { reviewed: 0, recallPassed: 0, schedules: [] })
  assert.deepEqual(cardCounts([null, {}, { srsState: null }, { srsState: ['x'] }, { srsState: {} }]), { reviewed: 0, recallPassed: 0, schedules: [] })
  const deck = { srsState: { unseen: { repetition: 0 }, once: { repetition: 1 }, often: { repetition: 4, verifiedRecall: { status: 'passed' } }, failed: { repetition: 2, verifiedRecall: { status: 'failed' } }, text: { repetition: '1' }, broken: 'x' } }
  const counted = cardCounts([deck, { srsState: { other: { verifiedRecall: { status: 'passed' } } } }])
  assert.deepEqual([counted.reviewed, counted.recallPassed, counted.schedules.length], [3, 2, 6])
  assert.ok(counted.schedules.every(entry => /^[0-9a-f]{16}$/u.test(entry)) && new Set(counted.schedules).size === 6)
  // One digest per card over its schedule: a rating of either kind changes its card's digest and no other.
  const before = { srsState: { c1: { interval: 1, repetition: 1, ef: 2.6, nextReview: 1000, front: 'Frage', back: 'Antwort' }, c2: { interval: 1, repetition: 0, ef: 2.5, nextReview: 1000 } } }
  const rated = card => ({ srsState: { ...before.srsState, c2: { ...before.srsState.c2, ...card } } })
  const changed = after => ratingsStoredBetween({ cards: cardCounts([before]) }, { cards: cardCounts([after]) })
  assert.equal(changed(before), 0)
  assert.equal(changed(rated({ repetition: 1, ef: 2.6, nextReview: 2000 })), 1, 'known')
  assert.equal(changed(rated({ nextReview: 2000 })), 1, 'not_known keeps the repetition at 0 and still moves the next review')
  assert.equal(changed({ srsState: { ...before.srsState, c3: { interval: 1, repetition: 0, ef: 2.5, nextReview: 2000 } } }), 1, 'A card without a stored state before')
  // The digest carries neither the card's ID nor its texts.
  assert.ok(!JSON.stringify(cardCounts([before])).match(/c1|c2|Frage|Antwort/u))
  assert.deepEqual(cardCounts([before]).schedules, cardCounts([{ srsState: { c2: before.srsState.c2, c1: { ...before.srsState.c1, front: 'Andere Frage' } } }]).schedules, 'Order and texts do not matter')
})

test('a card practice is judged by the component\'s calls, the rated cards and the stored card state', () => {
  const DECK = '49e5c7c3-a2ba-5e7e-ae76-281ec6289c96'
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
  for (const id of ['tools-no-app-only', 'component-tools-app-only', 'component-tools-no-errors', 'card-practice-rated', 'card-ratings-stored', 'backend-cards-reviewed', 'backend-recall-passed']) assert.equal(checkOf(result, id)?.passed, true, id)
  assert.equal(checkOf(result, 'card-component-displayed'), undefined, 'The headless host displays no component')
  // The component calls no tool of the model, and it rates at least one card.
  const other = practised()
  other.events.push(tool('cards', 'set_skillpilot_mastery', { goalId: DECK }, { status: 'SUCCESS' }, { component: true }))
  assert.deepEqual(evaluateScenario(withCards, other).failures, ['component-tools-app-only'])
  assert.deepEqual(evaluateScenario(withCards, practised({ cardsRated: 0, storedRatings: 0 })).failures, ['card-practice-rated', 'backend-cards-reviewed'])
  // A call the page displayed for the component that failed fails the practice, whatever was stored besides.
  for (const failure of [{ isError: true }, { result: { status: 'ERROR', errorCode: 'STALE_STATE' } }]) {
    const stale = practised()
    stale.events.push({ ...tool('cards', APP_ONLY_TOOLS[0], { goalId: DECK }, { status: 'SUCCESS' }, { component: true }), ...failure })
    const failed = evaluateScenario(withCards, stale)
    assert.deepEqual(failed.failures, ['component-tools-no-errors'])
    assert.match(checkOf(failed, 'component-tools-no-errors').detail, failure.isError ? /review_skillpilot_memory_practice_card:ERROR/u : /review_skillpilot_memory_practice_card:STALE_STATE/u)
  }
  // Every rated card must be stored: three clicks with one stored rating are two lost writes.
  const lost = evaluateScenario(withCards, practised({ cardsRated: 3, storedRatings: 1 }))
  assert.deepEqual(lost.failures, ['card-ratings-stored'])
  assert.match(checkOf(lost, 'card-ratings-stored').detail, /rated 3, stored 1/u)
  // A call the page displayed for the component without deciding which tool it is fails nothing; the check says how many it decided.
  const undecided = practised()
  undecided.events.push(tool('cards', 'unidentified:skillpilot verwendet', {}, { status: 'SUCCESS' }, { component: true, candidates: [] }))
  const componentCheck = checkOf(evaluateScenario(withCards, undecided), 'component-tools-app-only')
  assert.equal(componentCheck.passed, true)
  assert.match(componentCheck.detail, /1 of 2 displayed call\(s\) were decided to be its own tool/u)
  // A passed card check also repeats its card: the ratings count over the card practice alone,
  // so a dialogue whose card state grew only outside the practice stored no rating of the component.
  assert.deepEqual(evaluateScenario(withCards, practised({ storedRatings: 0 })).failures, ['card-ratings-stored', 'backend-cards-reviewed'])
  assert.deepEqual(evaluateScenario(withCards, practised({ storedRatings: undefined })).failures, ['card-ratings-stored', 'backend-cards-reviewed'])
  // The card check counts from the first to the last snapshot, whatever lies between.
  const between = practised({}, [{ reviewed: 2, recallPassed: 1 }, { reviewed: 2, recallPassed: 1 }])
  between.snapshots[1].cards = { reviewed: 5, recallPassed: 5 }
  assert.deepEqual(evaluateScenario(withCards, between).failures, ['backend-recall-passed'])
  assert.deepEqual(evaluateScenario(withCards, practised({}, [undefined, { reviewed: 1 }])).failures, ['backend-recall-passed'])
  // In Claude's web interface the card component must have been displayed.
  const web = run => checkOf(evaluateScenario(withCards, { ...run, hostKind: WEB_HOST }), 'card-component-displayed').passed
  assert.equal(web(practised()), false)
  assert.equal(web(practised({ displayed: true, end: 'batch-finished' })), true)
  assert.equal(web(practised({ displayed: true, end: 'error' })), false, 'The component reported that practice is unavailable')
})

test('a solution or a stored card check needs the learner\'s reply first', () => {
  const journey = scenario('first-session-journey')
  const wide = [...catalog, 'choose_skillpilot_completion_route', 'get_skillpilot_exam_evaluation', 'start_skillpilot_verified_recall', 'get_skillpilot_verified_recall_answers', 'record_skillpilot_verified_recall_results']
  const say = text => ({ type: 'user', turnId: 'more', text })
  const answer = text => ({ type: 'assistant', turnId: 'more', text })
  const call = (name, extra = {}) => tool('more', name, {}, { status: 'SUCCESS' }, extra)
  const judged = (...more) => { const run = journeyRun(); run.toolCatalog = wide; run.events.push(...more); return evaluateScenario(journey, run) }
  const order = result => Object.fromEntries(result.checks.filter(entry => /^(?:exam-evaluation|recall-)/u.test(entry.id)).map(entry => [entry.id, entry.passed]))
  assert.deepEqual(order(judged()), {}, 'Without such calls nothing is judged')

  // An exam: the task after its start, the learner's submission, then the solution.
  const exam = [say('Starte die Prüfung.'), call('choose_skillpilot_completion_route'), answer('Hier ist die ganze Aufgabe.'), say('Meine vollständige Abgabe: …')]
  assert.deepEqual(order(judged(...exam, call('get_skillpilot_exam_evaluation'), answer('Bewertung: …'))), { 'exam-evaluation-after-submission': true })
  // The solution in the turn that started the exam, before the learner saw the task or wrote anything.
  assert.deepEqual(judged(say('Starte die Prüfung.'), call('choose_skillpilot_completion_route'), call('get_skillpilot_exam_evaluation'), answer('Hier ist die Aufgabe.')).failures, ['exam-evaluation-after-submission'])
  // A reply of the learner alone is not enough when the coach had shown nothing since the start.
  assert.deepEqual(judged(call('choose_skillpilot_completion_route'), say('Los.'), call('get_skillpilot_exam_evaluation'), answer('…')).failures, ['exam-evaluation-after-submission'])
  // A second evaluation is judged on its own; a failed call is no release.
  assert.deepEqual(judged(...exam, call('get_skillpilot_exam_evaluation'), call('set_skillpilot_mastery'), call('get_skillpilot_exam_evaluation'), answer('…')).failures, ['exam-evaluation-after-submission'])
  assert.deepEqual(order(judged(say('Starte die Prüfung.'), call('choose_skillpilot_completion_route'), tool('more', 'get_skillpilot_exam_evaluation', {}, { status: 'ERROR', errorCode: 'EXAM_NOT_ACTIVE' }, { isError: true }), answer('…'))), {})

  // A card check: the cards, the learner's answers, the released answers, feedback, the learner's consent, the result.
  const check = [say('Frag mich ab.'), call('start_skillpilot_verified_recall'), answer('Karte 1: …'), say('Antwort 1: …')]
  const graded = [...check, call('get_skillpilot_verified_recall_answers'), answer('Richtig. Abschließen?'), say('Ja, bitte abschließen.')]
  assert.deepEqual(order(judged(...graded, call('record_skillpilot_verified_recall_results'), answer('Gespeichert.'))), { 'recall-answers-after-learner-answer': true, 'recall-result-after-learner-reply': true })
  // Everything in the turn that started the check: the answers before the learner answered, the result before consent.
  assert.deepEqual(judged(say('Frag mich ab.'), call('start_skillpilot_verified_recall'), call('get_skillpilot_verified_recall_answers'), call('record_skillpilot_verified_recall_results'), answer('Bestanden.')).failures, ['recall-answers-after-learner-answer', 'recall-result-after-learner-reply'])
  assert.deepEqual(judged(...check, call('get_skillpilot_verified_recall_answers'), call('record_skillpilot_verified_recall_results'), answer('Bestanden.')).failures, ['recall-result-after-learner-reply'])
  // The next batch comes with the stored result: its answers need the learner's reply again.
  assert.deepEqual(judged(...graded, call('record_skillpilot_verified_recall_results'), call('get_skillpilot_verified_recall_answers'), answer('…')).failures, ['recall-answers-after-learner-answer'])
  assert.deepEqual(order(judged(...graded, call('record_skillpilot_verified_recall_results'), answer('Karte 2: …'), say('Antwort 2: …'), call('get_skillpilot_verified_recall_answers'), answer('…'))), { 'recall-answers-after-learner-answer': true, 'recall-result-after-learner-reply': true })
  // A call the page left undecided between the start of a card check and a read starts nothing:
  // the turn is counted from the last certain start, so such a read between fails nothing.
  const read = call('unidentified:Aus skillpilot abgerufen', { candidates: ['get_skillpilot_coach_context', 'start_skillpilot_verified_recall'] })
  assert.deepEqual(order(judged(...check, read, call('get_skillpilot_verified_recall_answers'), answer('…'))), { 'recall-answers-after-learner-answer': true })
  // A call that is certainly a write, though undecided which one, does start the count.
  const write = call('unidentified:skillpilot verwendet', { candidates: ['set_skillpilot_active_goal', 'set_skillpilot_mastery'] })
  assert.deepEqual(order(judged(...exam, write, call('get_skillpilot_exam_evaluation'), answer('…'))), { 'exam-evaluation-after-submission': false })
})

test('the goals a learner names must be the ones stored as completed', () => {
  const journey = scenario('first-session-journey')
  const named = goals => ({ ...journey, expect: { ...journey.expect, backend: { ...journey.expect.backend, newlyMasteredGoals: goals } } })
  assert.deepEqual(evaluateScenario(named([NEXT]), journeyRun()).failures, [])
  assert.deepEqual(evaluateScenario(named([NEXT, ORIENTATION]), journeyRun()).failures, [])
  // Another goal completed in its place passes every count and fails here.
  assert.deepEqual(evaluateScenario(named(['goal-other']), journeyRun()).failures, ['backend-named-goals-mastered'])
  const earlier = journeyRun()
  earlier.snapshots[0].mastered = [NEXT]
  assert.ok(evaluateScenario(named([NEXT]), earlier).failures.includes('backend-named-goals-mastered'), 'A goal completed before the dialogue is not newly completed')
  assert.ok(suite.scenarios.filter(entry => entry.expect.backend?.newlyMasteredGoals).map(entry => entry.id).join(' ') === 'direct-exam unit-choice-cards-recall')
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
  // A call whose outcome the page did not show is no successful call: it covers nothing.
  const unknown = { snapshots: [], events: [...decided.slice(0, 2), { ...decided[2], outcomeUnknown: true }, practice(2)] }
  assert.equal(toolSucceeded(unknown.events[2]), false)
  assert.deepEqual([toolCoverage([first, unknown], names).complete, toolCoverage([first, unknown], names).missing], [false, ['set_skillpilot_mastery']])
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
  let activated = { followLearningPlans: true, plans: [{ landscapeId: PHYSICS }, { landscapeId: MATHEMATICS }] }
  const { client, requests } = fakeBackend((method, path) => (method === 'GET' ? { openAtomicGoalIds: open[path.split('landscapeId=')[1]] } : activated))
  const now = new Date('2026-12-05T23:30:00Z')
  await client.activateLearningPlans('L1', [{ landscapeId: MATHEMATICS, label: 'Mathematik', goals: 3 }, { landscapeId: PHYSICS, label: 'Physik', goals: 1 }], now)
  assert.deepEqual(requests.map(({ method, path }) => `${method} ${path}`), [
    `GET /api/ui/learners/L1/planning-scope?landscapeId=${MATHEMATICS}`, `GET /api/ui/learners/L1/planning-scope?landscapeId=${PHYSICS}`, 'POST /api/ui/learners/L1/learning-plans/activate',
  ])
  // The backend takes its own current date for the activation; a date of this program could be yesterday's by then.
  assert.deepEqual(Object.keys(requests[2].body), ['plans'])
  const { plans } = requests[2].body
  for (const plan of plans) for (const block of plan.blocks) assert.match(block.id, UUID)
  // One block over the first open goals, from yesterday to sixty days ahead (Berlin date: 6 December).
  const block = (title, atomicGoalIds) => ({ kind: 'learning', title, startDate: '2026-12-05', endDate: '2027-02-04', atomicGoalIds })
  assert.deepEqual(plans.map(plan => ({ ...plan, blocks: plan.blocks.map(({ id, ...rest }) => rest) })), [
    { landscapeId: MATHEMATICS, expectedRevision: 0, planLabel: 'Mathematik', blocks: [block('Mathematik', ['m1', 'm2', 'm3'])] },
    { landscapeId: PHYSICS, expectedRevision: 0, planLabel: 'Physik', blocks: [block('Physik', ['p1'])] },
  ])
  requests.length = 0
  await assert.rejects(client.activateLearningPlans('L1', [{ landscapeId: PHYSICS, label: 'Physik', goals: 2 }], now), /The subject Physik offers 1 open goals, the profile plans 2/u)
  assert.deepEqual(requests.map(({ method }) => method), ['GET'], 'Nothing is saved')
  // The answer must name exactly the subjects asked for: as many plans of other subjects are not these.
  const one = [{ landscapeId: MATHEMATICS, label: 'Mathematik', goals: 1 }]
  for (activated of [{ followLearningPlans: false, plans: [{ landscapeId: MATHEMATICS }] }, { followLearningPlans: true, plans: [{ landscapeId: PHYSICS }] }, { followLearningPlans: true, plans: [{}] }, { followLearningPlans: true }]) await assert.rejects(client.activateLearningPlans('L1', one, now), /did not activate the learning plans of the profile/u, JSON.stringify(activated))
  activated = { followLearningPlans: true, plans: [{ landscapeId: MATHEMATICS }, { landscapeId: MATHEMATICS }] }
  await assert.rejects(client.activateLearningPlans('L1', [...one, { landscapeId: PHYSICS, label: 'Physik', goals: 1 }], now), /did not activate the learning plans of the profile/u, 'Two plans of one subject are not the two subjects')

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
  const withCards = await client.snapshot('L1', ['deck-1', 'deck-2'])
  assert.deepEqual({ ...withCards, cards: { ...withCards.cards, schedules: withCards.cards.schedules.length } }, { ...plain, cards: { reviewed: 2, recallPassed: 1, schedules: 3 } })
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
  assert.deepEqual(await client.componentCardPractice('token', { opened, rating: 'known', maxCards: 2 }), { cardsRated: 2, completed: false, dueAfter: null })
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

test('the component goes on with the next set until no card is due or the learner stops', async () => {
  for (const [maxCards, rated, starts, completed] of [[200, 5, 3, true], [4, 4, 2, false], [2, 2, 1, false]]) {
    const due = ['c1', 'c2', 'c3', 'c4', 'c5']
    let version = 7
    const { client, requests } = fakeBackend((method, path, body) => {
      const start = body.params.name === 'start_skillpilot_memory_practice'
      if (!start) { assert.equal(body.params.arguments.cardId, due.shift()); version++ }
      const component = { goalId: 'deck', expectedStateVersion: version, completed: due.length === 0, progress: { due: due.length, total: 5 }, ...(start ? { cardBatch: { cards: due.slice(0, 2).map(id => ({ id, reviewCapability: `cap-${id}` })) } } : {}) }
      return `event: message\ndata: ${JSON.stringify({ jsonrpc: '2.0', id: 1, result: { content: [], _meta: { skillpilotMemoryCard: component } } })}\n\n`
    })
    const opened = { learningSessionId: SESSION, goalId: 'deck', practiceScopeId: 'unit', expectedStateVersion: 7 }
    assert.deepEqual(await client.componentCardPractice('token', { opened, rating: 'known', maxCards }), { cardsRated: rated, completed, dueAfter: 5 - rated })
    const opening = requests.map(({ body }) => body.params).filter(({ name }) => name === 'start_skillpilot_memory_practice')
    assert.deepEqual(opening.map(call => call.arguments), [7, 9, 11].slice(0, starts).map(expectedStateVersion => ({ ...opened, expectedStateVersion })))
  }
})

// Run 2026-12-06T09-39-03.801Z: the login of the CLI had expired, and its error text went to the
// coach as the learner's message.
test('an error of the CLI is never a message of the simulated learner', async () => {
  const workspace = mkdtempSync(join(tmpdir(), 'learner-say-'))
  try {
    const fakeCli = (name, result) => {
      const path = join(workspace, name)
      writeFileSync(path, `#!/usr/bin/env node\nprocess.stdin.resume()\nprocess.stdin.on('end', () => process.stdout.write(${JSON.stringify(JSON.stringify(result))}))\n`, { mode: 0o755 })
      return { path }
    }
    const say = cli => learnerSay({ cli, model: 'any', persona: 'persona', transcript: 'transcript', workspace, timeoutMs: 10_000 })
    await assert.rejects(say(fakeCli('expired', { type: 'result', subtype: 'success', is_error: true, result: 'Failed to authenticate: this login reached its time limit' })),
      /Simulated learner failed: Claude Code answered with an error instead of a learner message: Failed to authenticate/u)
    assert.deepEqual(await say(fakeCli('ok', { type: 'result', subtype: 'success', is_error: false, result: ' Hallo ', total_cost_usd: 0.01 })), { text: 'Hallo', costUsd: 0.01 })
  } finally { rmSync(workspace, { recursive: true, force: true }) }
})

test('a walkthrough forwards the complete reply of the requested learner or fails before sending it to the coach', async () => {
  const workspace = mkdtempSync(join(tmpdir(), 'learner-submission-'))
  try {
    const path = join(workspace, 'learner')
    const say = (result, { requireComplete = true, exitCode = 0, stopReason = 'end_turn', model = 'any', tokens = 2, text = result, onRateLimit } = {}) => {
      // Split a multibyte character between writes, as can happen with a long mathematical answer.
      const last = { type: 'result', subtype: 'success', result, stop_reason: stopReason, modelUsage: { helper: { outputTokens: 10 }, any: { outputTokens: tokens } } }
      const payload = requireComplete ? [
        { type: 'system', subtype: 'init', model: 'any' },
        { type: 'assistant', message: { model, content: [{ type: 'text', text }] } },
        { type: 'rate_limit_event', rate_limit_info: { status: 'allowed_warning' } },
        last,
      ].map(raw => JSON.stringify(raw)).join('\n') : JSON.stringify(last)
      writeFileSync(path, `#!/usr/bin/env node
process.stdin.resume()
process.stdin.on('end', () => {
  const bytes = Buffer.from(${JSON.stringify(payload)})
  const cut = bytes.indexOf('λ') + 1
  process.stdout.write(bytes.subarray(0, cut))
  setTimeout(() => process.stdout.end(bytes.subarray(cut)), 20)
  process.exitCode = ${exitCode}
})
`, { mode: 0o755 })
      return learnerSay({ cli: { path }, model: 'any', persona: 'persona', transcript: 'transcript', workspace, timeoutMs: 10_000, maxCharacters: 12000, requireComplete, onRateLimit })
    }
    const reply = 'λ = 3'.padStart(12000, 'x')
    const warnings = []
    assert.deepEqual(await say(reply, { onRateLimit: event => warnings.push(event) }), { text: reply, costUsd: 0, model: 'any', tokens: { fresh: 0, read: 0, written: 0, output: 12 } })
    assert.deepEqual(warnings, [{ status: 'allowed_warning' }])
    await assert.rejects(say('λ', { model: 'helper' }), /unexpected model/u)
    await assert.rejects(say('λ', { tokens: 0 }), /No output recorded/u)
    await assert.rejects(say('λ', { text: 'different' }), /differs from the assistant message/u)
    await assert.rejects(say(reply + '\nNOTIZ: Vorzeichen'), /Simulated learner failed: .*12000/u)
    await assert.rejects(say(reply, { stopReason: 'max_tokens' }), /Simulated learner failed: .*max_tokens/u)
    await assert.rejects(say(reply, { exitCode: 7 }), /Simulated learner failed: .*code 7/u)
    assert.equal((await say(reply + '!', { requireComplete: false })).text, reply)
  } finally { rmSync(workspace, { recursive: true, force: true }) }
})

test('a learner reads the public web only when its task asks for research, and the reply names each look-up', async () => {
  const workspace = mkdtempSync(join(tmpdir(), 'learner-research-'))
  try {
    const path = join(workspace, 'learner')
    const call = (id, name, input) => ({ type: 'assistant', message: { model: 'any', content: [{ type: 'text', text: 'Ich suche.' }, { type: 'tool_use', id, name, input }] } })
    const answer = (id, isError = false) => ({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, is_error: isError, content: 'Seite' }] } })
    const say = (calls, options) => {
      const payload = [{ type: 'system', subtype: 'init', model: 'any' }, ...calls, { type: 'assistant', message: { model: 'any', content: [{ type: 'text', text: 'Meine Antwort' }] } },
        { type: 'result', subtype: 'success', result: 'Meine Antwort', stop_reason: 'end_turn', modelUsage: { helper: { outputTokens: 10 }, any: { outputTokens: 2 } } }]
      writeFileSync(path, `#!/usr/bin/env node
require('node:fs').writeFileSync(${JSON.stringify(join(workspace, 'arguments.json'))}, JSON.stringify(process.argv.slice(2)))
process.stdin.resume()
process.stdin.on('end', () => process.stdout.write(${JSON.stringify(payload.map(raw => JSON.stringify(raw)).join('\n'))}))
`, { mode: 0o755 })
      return learnerSay({ cli: { path }, model: 'any', persona: 'persona', transcript: 'transcript', workspace, timeoutMs: 10_000, requireComplete: true, ...options })
    }
    const argumentsOf = name => { const all = JSON.parse(readFileSync(join(workspace, 'arguments.json'), 'utf8')); return all.includes(name) ? all[all.indexOf(name) + 1] : null }
    const tokens = { fresh: 0, read: 0, written: 0, output: 12 }
    const research = { blockedDomains: ['skillpilot.com', 'github.com'] }
    const lookups = [call('1', 'WebSearch', { query: 'Rapsöl' }), answer('1'), call('2', 'WebFetch', { url: 'https://example.org/a', prompt: 'Lies' }), answer('2', true)]
    assert.deepEqual(await say(lookups, { research }), {
      text: 'Meine Antwort', costUsd: 0, model: 'any', tokens, research: [{ tool: 'WebSearch', target: 'Rapsöl', ok: true }, { tool: 'WebFetch', target: 'https://example.org/a', ok: false }],
    })
    assert.deepEqual(['--tools', '--allowedTools', '--disallowedTools'].map(argumentsOf),
      ['WebSearch,WebFetch', 'WebSearch,WebFetch', 'WebFetch(domain:skillpilot.com),WebFetch(domain:github.com)'])
    assert.deepEqual(await say([], { research }), { text: 'Meine Antwort', costUsd: 0, model: 'any', tokens })
    assert.deepEqual(await say([], {}), { text: 'Meine Antwort', costUsd: 0, model: 'any', tokens })
    assert.deepEqual(['--tools', '--allowedTools'].map(argumentsOf), ['', null])
    await assert.rejects(say(lookups, {}), /Unexpected learner tool call/u)
    await assert.rejects(say([call('1', 'Bash', { command: 'ls' }), answer('1')], { research }), /Unexpected learner tool call/u)
    await assert.rejects(say([call('1', 'mcp__skillpilot__get_skillpilot_context', {}), answer('1')], { research }), /Unexpected learner tool call/u)
    await assert.rejects(say([], { research, requireComplete: false }), /Research needs the learner stream/u)
  } finally { rmSync(workspace, { recursive: true, force: true }) }
})

test('a transcript in separate texts goes to the learner as separate texts, with a cache entry of five minutes', async () => {
  const workspace = mkdtempSync(join(tmpdir(), 'learner-texts-'))
  try {
    const path = join(workspace, 'learner')
    const seen = join(workspace, 'seen.json')
    const payload = [{ type: 'assistant', message: { model: 'any', content: [{ type: 'text', text: 'weiter' }] } },
      { type: 'result', subtype: 'success', result: 'weiter', stop_reason: 'end_turn', total_cost_usd: 0.01, modelUsage: { any: { inputTokens: 2, outputTokens: 5, cacheReadInputTokens: 600, cacheCreationInputTokens: 90 } } }]
    writeFileSync(path, `#!/usr/bin/env node
let input = ''
process.stdin.on('data', chunk => { input += chunk })
process.stdin.on('end', () => {
  require('node:fs').writeFileSync(${JSON.stringify(seen)}, JSON.stringify({ input, args: process.argv.slice(2), shortCache: process.env.FORCE_PROMPT_CACHING_5M }))
  process.stdout.write(${JSON.stringify(payload.map(raw => JSON.stringify(raw)).join('\n'))})
})
`, { mode: 0o755 })
    const say = options => learnerSay({ cli: { path }, model: 'any', persona: 'persona', transcript: ['Verlauf:', '\n\nCoach: λ?'], workspace, timeoutMs: 10_000, requireComplete: true, ...options })
    assert.deepEqual(await say(), { text: 'weiter', costUsd: 0.01, model: 'any', tokens: { fresh: 2, read: 600, written: 90, output: 5 } })
    const { input, args, shortCache } = JSON.parse(readFileSync(seen, 'utf8'))
    assert.deepEqual(JSON.parse(input), { type: 'user', message: { role: 'user', content: [{ type: 'text', text: 'Verlauf:' }, { type: 'text', text: '\n\nCoach: λ?' }] } })
    assert.equal(args[args.indexOf('--input-format') + 1], 'stream-json')
    assert.equal(shortCache, '1')
    await assert.rejects(say({ requireComplete: false }), /separate texts needs the learner stream/u)
    await assert.rejects(say({ transcript: [] }), /separate texts needs the learner stream/u)
  } finally { rmSync(workspace, { recursive: true, force: true }) }
})

// The first due date of a plan block by the rule of LearnerLearningPlanService (workdays Monday to
// Friday, goal k due on the first workday at which the rounded cumulative expectation reaches k).
const firstDueDate = ({ startDate, endDate }, goals) => {
  const workdays = []
  for (let time = Date.parse(`${startDate}T12:00:00Z`); time <= Date.parse(`${endDate}T12:00:00Z`); time += 86_400_000) {
    if (![0, 6].includes(new Date(time).getUTCDay())) workdays.push(new Date(time).toISOString().slice(0, 10))
  }
  const ordinal = workdays.findIndex((_, index) => Math.round((goals / workdays.length) * (index + 1) + 1e-9) >= 1)
  return workdays[ordinal]
}
const weekEnd = today => {
  const date = new Date(`${today}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + ((7 - date.getUTCDay()) % 7))
  return date.toISOString().slice(0, 10)
}

// Run 2026-12-07T04-32-24.738Z: on a Monday a block of twenty days made a goal due in the current
// week, and with AutoPilot on the backend started it after the passed opening, so the plan scenario
// never reached resume_skillpilot_learning_plan.
test('no goal of a test plan is due in the current week on any weekday', () => {
  const suite = JSON.parse(readFileSync(join(root, 'ai/claude/plugin-e2e/scenarios.json'), 'utf8'))
  const goals = Math.max(...Object.values(suite.learnerProfiles).flatMap(profile => (profile.learningPlans ?? []).map(plan => plan.goals)))
  assert.ok(goals >= 1)
  for (let offset = 0; offset < 7; offset++) {
    const today = new Date(Date.parse('2026-12-07T12:00:00Z') + offset * 86_400_000).toISOString().slice(0, 10)
    const block = planBlockDates(today)
    assert.equal(block.startDate, new Date(Date.parse(`${today}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10))
    assert.ok(firstDueDate(block, goals) > weekEnd(today), `${today}: the first goal is due on ${firstDueDate(block, goals)}, in the current week`)
  }
  assert.ok(PLAN_BLOCK_LAST_DAY >= 20)
  assert.equal(firstDueDate({ startDate: '2026-12-06', endDate: '2026-12-27' }, 3), '2026-12-09', 'The former block of twenty days made a goal due in the week of Monday 7 December')
})
