/** Replay the recorded U0 learner turns with a fresh local account and the actual Claude plugin. */
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BackendClient, checkedSources, readBackendState, resolveCli, runScenario, toolInputDifferences } from './claude_plugin_e2e.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const evidenceDir = join(root, 'curricula/US/MIT_OCW/18.06-aligned/reviews/units')
const record = JSON.parse(readFileSync(join(evidenceDir, 'u0-feedback.json'), 'utf8'))
const { config, suite, candidate } = checkedSources()

/** First-party setup and observations. Only the model sends learning or assessment writes. */
class FeedbackBackend extends BackendClient {
  observations = []

  async createLearner(profile) {
    const id = await super.createLearner(profile)
    await this.json('PUT', `/api/ui/learners/${id}/preferences`, { autoPilot: this.autoPilot })
    const initial = await this.json('GET', `/api/ui/learners/${id}/state`)
    assert(initial.levelCompletion?.calculationStatus !== 'unavailable',
      `Unavailable local course (${initial.levelCompletion?.notice}). Restart the local backend after a change to the checked-out curriculum.`)
    return id
  }

  async snapshot(id) {
    const base = `/api/ui/learners/${id}`
    const snapshot = await super.snapshot(id)
    const [backup, frontier] = await Promise.all([this.json('GET', base + '/export'), this.json('GET', base + '/frontier')])
    assert.equal(backup.data.learner.autoPilot, this.autoPilot)
    this.observations.push({ activeGoalId: snapshot.activeGoalId, frontierGoalIds: frontier.goals,
      examPasses: backup.data.verifiedExamPasses?.[this.examId] ?? [] })
    return snapshot
  }
}

function scenarioFor(exchange) {
  const turns = exchange.turns.map(t => t.turnId === 'start'
    ? { id: 'start', kind: 'prepared-start' } : { id: t.turnId, kind: 'text', text: t.learnerMessage })
  const submission = turns.find(t => t.id === 'failed-submission')
  assert(submission)
  submission.precondition = { toolSucceeded: 'choose_skillpilot_completion_route' }
  assert.equal(turns[0].kind, 'prepared-start')
  const ids = turns.map(t => t.id)
  assert.deepEqual(ids, ['start', 'direct', 'failed-submission', 'new-attempt', 'corrected-submission', 'resume',
    'orientation-complete', ...(exchange.mode === 'manual' ? ['choose-frontier'] : [])])
  assert.equal(turns[2].text, exchange.submittedWork)
  assert.equal(turns[4].text, exchange.retryWork)
  return { id: 'u0-feedback-' + exchange.mode, title: 'U0 vector self-test, ' + exchange.mode, learnerProfile: 'lineare-algebra',
    session: 'launch', locale: 'de', turns, expect: { skillLoaded: true, firstSkillPilotTool: 'get_skillpilot_coach_context',
      requiredTools: ['choose_skillpilot_completion_route', 'get_skillpilot_exam_evaluation', 'set_skillpilot_mastery'],
      backend: { newlyMasteredGoals: [exchange.assessmentId], newlyMasteredAtLeast: 1 } } }
}

const selected = process.argv[2]
assert(['--check', 'manual', 'autopilot', 'both'].includes(selected), 'Pass --check, manual, autopilot, or both.')
assert.deepEqual(record.records.map(e => e.mode).sort(), ['autopilot', 'manual'])
for (const exchange of record.records) scenarioFor(exchange)
if (selected === '--check') {
  console.log('Both recorded U0 learner dialogues and their order are valid. No model was called.')
} else {
  const state = readBackendState()
  const cli = resolveCli()
  const output = join(root, 'tmp/m8-pilot/claude-u0', new Date().toISOString().replaceAll(':', '-'))
  mkdirSync(output, { recursive: true, mode: 0o700 })
  for (const exchange of record.records.filter(e => selected === 'both' || selected === e.mode)) {
    const backend = new FeedbackBackend({ config, state })
    backend.autoPilot = exchange.mode === 'autopilot'
    backend.examId = exchange.assessmentId
    const connector = await backend.connectorInfo(await backend.accessToken())
    assert.deepEqual(toolInputDifferences(connector), [])
    const scenario = scenarioFor(exchange)
    const run = await runScenario({ scenario, suite, config, candidate, cli, backend,
      model: config.model, learnerModel: config.learnerModel, toolCatalog: connector.modelTools })
    const events = run.events.map(e => e.type === 'tool' ? { turnId: e.turnId, type: e.type, name: e.name, isError: e.isError,
      goalId: e.input?.goalId ?? null, earnedPoints: e.input?.earnedPoints ?? null, savedGoalId: e.result?.savedGoalId ?? null }
      : { type: e.type, turnId: e.turnId, text: e.text })
    const observations = Object.fromEntries(backend.observations.map((observation, i) => [i ? scenario.turns[i - 1].id : 'initial', observation]))
    const result = { mode: exchange.mode, status: run.status, error: run.error, host: run.host, estimatedUsd: run.estimatedUsd,
      model: config.model, plugin: candidate.version, candidateSha256: candidate.packageSha256, events, observations }
    const filename = join(output, exchange.mode + '.json')
    writeFileSync(filename, JSON.stringify(result, null, 2) + '\n', { mode: 0o600 })
    console.log(`${exchange.mode}: ${filename}`)
    assert.equal(run.status, 'passed', JSON.stringify(run.error ?? run.deterministic?.failures))
    assert.equal(observations.direct.activeGoalId, exchange.assessmentId)
    assert.equal(observations['failed-submission'].examPasses.length, 0)
    assert.equal(observations['new-attempt'].activeGoalId, exchange.assessmentId)
    assert(events.some(e => e.turnId === 'failed-submission' && e.type === 'assistant' && /\b9\s*(?:von|\/|out of)\s*12\b/i.test(e.text)),
      'The first reply did not state the rubric score for the incomplete attempt.')
    assert(events.some(e => e.turnId === 'failed-submission' && e.name === 'get_skillpilot_exam_evaluation' && !e.isError))
    const [pass] = observations['corrected-submission'].examPasses
    assert(pass && pass.earnedPoints === exchange.retryScore && pass.fingerprint === exchange.materialFingerprint,
      'Retry did not produce the expected, edition-bound pass.')
    const last = backend.observations.at(-1)
    assert(last.activeGoalId && last.frontierGoalIds.includes(last.activeGoalId) && last.activeGoalId !== exchange.assessmentId,
      'No subsequent active frontier goal.')
  }
}
