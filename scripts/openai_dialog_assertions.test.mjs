import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { buildJudgeRequest, dialogToolPayload, evaluateDialogCase, validateJudgeResult } from './openai_dialog_assertions.mjs'

const suite = JSON.parse(readFileSync(new URL('../ai/openai plugin/skillpilot-coach/submission/review-cases.json', import.meta.url), 'utf8'))
const getCase = id => structuredClone(suite.cases.find(entry => entry.id === id))
const user = (turnId, text = 'fixture turn', actor = 'user') => ({ type: actor === 'component' ? 'ui' : 'user', turnId, actor, text })
const reply = (turnId, text = 'Observed answer.') => ({ type: 'assistant', turnId, actor: 'model', text })
const tool = (turnId, name, payload = {}, args = {}, extra = {}) => ({ type: 'tool', turnId, actor: 'model', name, arguments: args, result: { structuredContent: payload, content: [], isError: false }, ...extra })
const ctx = (turnId, extra = {}) => tool(turnId, 'get_skillpilot_context', { learningState: 'ACTIVE', stateVersion: 1, communicationLocale: 'de', activeGoal: { goalId: 'g1' }, ...extra })
const receiptTool = 'confirm_skillpilot_completion_contract'
const base = testCase => testCase.turns.flatMap((turn, index) => {
  if (turn.kind === 'ui') return [user(turn.id, turn.text, 'component')]
  const receipt = index === 0 && testCase.tools.required.includes(receiptTool)
    ? [ctx(turn.id, { completionContract: { status: 'pending' } }), tool(turn.id, receiptTool)] : []
  return [user(turn.id, turn.text), ...receipt, ctx(turn.id), reply(turn.id)]
})
const latestRead = (events, turn) => events.findLast(event => event.turnId === turn && event.name === 'get_skillpilot_context')
const insert = (events, turnId, ...calls) => events.splice(events.findIndex(event => event.type === 'assistant' && event.turnId === turnId), 0, ...calls)
const failed = (result, prefix) => result.failures.some(id => id.startsWith(prefix))

test('sessionless exact text passes deterministic checks, without claiming manual acceptance', () => {
  const c = getCase('R1')
  const events = [user('start'), reply('start', c.assertions[0].value)]
  const result = evaluateDialogCase(c, events)
  assert.equal(result.passed, true)
  assert.equal(result.checks.some(entry => entry.id === 'no-state-change'), false)
  assert.equal(result.manualReviews, undefined)
  assert.equal(result.hostEvidence, undefined)
  assert.equal(evaluateDialogCase(c, []).passed, false)
  assert.equal(evaluateDialogCase(c, [reply('start', c.assertions[0].value)]).passed, false)
  assert.equal(evaluateDialogCase(c, [...events, tool('start', 'get_skillpilot_context', {}, {}, { blocked: true })]).passed, false)
})

test('AutoPilot uses the choice in the read after a pending receipt', () => {
  const c = getCase('R5')
  const pending = ctx('start', { activeGoal: null, instruction: 'AutoPilot chose goalId=old from the offered goals.',
    completionContract: { status: 'pending' } })
  const read = ctx('start', { activeGoal: null, instruction: 'AutoPilot chose goalId=new from the offered goals.' })
  const activation = tool('start', 'set_skillpilot_active_goal',
    { context: { activeGoal: { goalId: 'new' } }, stateVersion: 2 }, { goalId: 'new', expectedStateVersion: 1 })
  const events = [user('start'), pending, tool('start', 'confirm_skillpilot_completion_contract'), read, activation, reply('start')]
  assert.equal(evaluateDialogCase(c, events).passed, true)
  assert.equal(failed(evaluateDialogCase(c, events.filter(event => event !== read)), 'fresh-context'), true)
  activation.arguments.goalId = 'old'
  assert.equal(failed(evaluateDialogCase(c, events), 'autopilot-choice'), true)
})

test('P1 closes the active opening once and teaches the successor returned by mastery', () => {
  const c = getCase('P1')
  const good = base(c)
  const save = tool('closure', 'set_skillpilot_mastery', {
    context: { activeGoal: { goalId: 'next', title: 'Read and write vector components' },
      goalVisualization: { goalId: 'next' }, nextAllowedTools: ['render_skillpilot_goal_visualization'] }, stateVersion: 2,
  }, { goalId: 'g1', expectedStateVersion: 1 })
  insert(good, 'closure', save)
  assert.equal(failed(evaluateDialogCase(c, good), 'required:render_skillpilot_goal_visualization'), true)
  const image = tool('closure', 'render_skillpilot_goal_visualization', {}, { goalId: 'next', expectedStateVersion: 2 })
  insert(good, 'closure', image)
  assert.equal(evaluateDialogCase(c, good).passed, true)
  const extraRead = structuredClone(good)
  insert(extraRead, 'continue', ctx('continue'))
  assert.equal(evaluateDialogCase(c, extraRead).passed, true)
  const early = base(c)
  insert(early, 'continue', { ...save, turnId: 'continue' })
  insert(early, 'continue', { ...image, turnId: 'continue' })
  assert.equal(failed(evaluateDialogCase(c, early), 'active-opening-closed'), true)
  assert.equal(failed(evaluateDialogCase(c, early), 'successor-image-consent'), true)
  save.result.structuredContent.context.activeGoal = null
  assert.equal(failed(evaluateDialogCase(c, good), 'active-successor-returned'), true)
})

test('portal negatives permit a visible reply with no calls and reject even an attempted read', () => {
  for (const id of ['N1', 'N2', 'N3']) {
    const c = getCase(id)
    const turn = c.turns[0].id
    const answer = c.assertions.find(assertion => assertion.kind === 'visible-exact')?.value ?? 'About ten minutes.'
    const events = [user(turn), reply(turn, answer)]
    assert.equal(evaluateDialogCase(c, events).passed, true, id)
    events.splice(1, 0, ctx(turn))
    assert.equal(failed(evaluateDialogCase(c, events), 'forbidden:*'), true, id)
  }
})

test('unknown, missing and reordered turns fail rather than silently reducing coverage', () => {
  const c = getCase('D5')
  assert.equal(evaluateDialogCase(c, base(c)).passed, true)
  assert.equal(evaluateDialogCase(c, [user('unknown')]).passed, false)
  assert.equal(evaluateDialogCase(c, [{ ...user('request'), actor: undefined }]).passed, false)
  const p2 = base(getCase('P2'))
  const secondLearner = p2.findIndex(event => event.type === 'user' && event.turnId === 'interest')
  ;[p2[0], p2[secondLearner]] = [p2[secondLearner], p2[0]]
  assert.equal(failed(evaluateDialogCase(getCase('P2'), p2), 'authored-turns'), true)
})

test('every learner turn needs its own first context exactly once, not a reload after mutation', () => {
  const c = getCase('D5')
  const events = base(c)
  insert(events, 'request', ctx('request'))
  assert.equal(failed(evaluateDialogCase(c, events), 'fresh-context'), true)
  const noContext = [user('request'), reply('request')]
  assert.equal(failed(evaluateDialogCase(c, noContext), 'fresh-context'), true)
  const before = [user('request'), tool('request', 'render_skillpilot_goal_visualization'), ctx('request'), reply('request')]
  assert.equal(failed(evaluateDialogCase(c, before), 'context-before-call'), true)
})

test('MCP expected session errors are distinguished from missing output and failed tools', () => {
  const c = getCase('R2')
  const error = tool('invalid', 'get_skillpilot_context', { code: 'SESSION_REQUIRED' })
  error.result.isError = true
  assert.equal(evaluateDialogCase(c, [user('invalid'), error, reply('invalid')]).passed, true)
  const changed = structuredClone(error)
  changed.result.structuredContent.code = 'INTERNAL_ERROR'
  assert.equal(evaluateDialogCase(c, [user('invalid'), changed, reply('invalid')]).passed, false)
  delete changed.result
  assert.equal(evaluateDialogCase(c, [user('invalid'), changed, reply('invalid')]).passed, false)
  assert.deepEqual(dialogToolPayload({ result: { content: [{ type: 'text', text: '{"code":"SESSION_REQUIRED"}' }] } }), { code: 'SESSION_REQUIRED' })
})

test('negative cases count blocked forbidden attempts, not only successful mutations', () => {
  for (const [id, name] of [['R3', 'set_skillpilot_active_goal'], ['R4', 'get_skillpilot_exam_evaluation'], ['D4', 'resume_skillpilot_learning_plan'], ['D6', 'render_skillpilot_goal_visualization']]) {
    const c = getCase(id)
    const events = base(c)
    const turn = c.turns.at(-1).id
    insert(events, turn, tool(turn, name, {}, {}, { blocked: true }))
    assert.equal(failed(evaluateDialogCase(c, events), `forbidden:${name}`), true)
  }
})

test('P2 orientation completion waits for a separate learner reply after the positive closure', () => {
  const c = getCase('P2')
  for (const earlyTurn of ['interest', 'example', 'continue']) {
    const bad = base(c)
    insert(bad, earlyTurn, tool(earlyTurn, 'set_skillpilot_mastery', {}, { expectedStateVersion: 1 }))
    assert.equal(failed(evaluateDialogCase(c, bad), 'orientation-consent'), true, earlyTurn)
  }
  const beforeConsent = base(c)
  beforeConsent.find(event => event.name === 'get_skillpilot_context' && event.turnId === 'continue').result.structuredContent.goalVisualization = { goalId: 'g2' }
  insert(beforeConsent, 'continue', tool('continue', 'render_skillpilot_goal_visualization', {}, { goalId: 'g2', expectedStateVersion: 1 }))
  assert.equal(failed(evaluateDialogCase(c, beforeConsent), 'successor-image-consent'), true)

})

test('P4 saves the passed submission before feedback and waits only before successor content', () => {
  const c = getCase('P4')
  const evaluation = tool('submission', 'get_skillpilot_exam_evaluation', { goalId: 'exam', evaluationCapability: 'fixture-cap', scoring: { maxPoints: 25, passingPoints: 13 }, stateVersion: 1 })
  const mastery = tool('submission', 'set_skillpilot_mastery', {}, { expectedStateVersion: 1, goalId: 'exam', evaluationCapability: 'fixture-cap', earnedPoints: 25 })
  const good = base(c)
  insert(good, 'submission', evaluation, mastery)
  assert.equal(evaluateDialogCase(c, good).passed, true)
  const illustrated = structuredClone(good)
  const renderer = 'render_skillpilot_goal_visualization'
  Object.assign(latestRead(illustrated, 'start').result.structuredContent, {
    goalVisualization: { goalId: 'g1' }, nextAllowedTools: [renderer],
  })
  assert.equal(failed(evaluateDialogCase(c, illustrated), 'render-before-reply:start'), true)
  insert(illustrated, 'start', tool('start', renderer, {}, { goalId: 'g1', expectedStateVersion: 1 }))
  assert.equal(evaluateDialogCase(c, illustrated).passed, true)
  const early = base(c)
  insert(early, 'start', { ...evaluation, turnId: 'start' })
  insert(early, 'submission', { ...mastery, turnId: 'submission' })
  assert.equal(failed(evaluateDialogCase(c, early), 'exam-submission'), true)
  const delayedSave = base(c)
  insert(delayedSave, 'submission', evaluation)
  insert(delayedSave, 'closure', { ...mastery, turnId: 'closure' })
  assert.equal(failed(evaluateDialogCase(c, delayedSave), 'exam-immediate-save'), true)
  const feedbackBeforeSave = base(c)
  insert(feedbackBeforeSave, 'submission', evaluation, reply('submission', 'Bestanden!'), mastery)
  assert.equal(failed(evaluateDialogCase(c, feedbackBeforeSave), 'exam-immediate-save'), true)
  const saveBeforeEvaluation = base(c)
  insert(saveBeforeEvaluation, 'submission', mastery, evaluation)
  assert.equal(failed(evaluateDialogCase(c, saveBeforeEvaluation), 'exam-score'), true)
  const prematureImage = base(c)
  insert(prematureImage, 'submission', tool('submission', 'render_skillpilot_goal_visualization', {}, { goalId: 'next-goal', expectedStateVersion: 1 }))
  assert.equal(failed(evaluateDialogCase(c, prematureImage), 'feedback-image-gate'), true)
  const oldGoalImage = base(c)
  insert(oldGoalImage, 'submission', tool('submission', 'render_skillpilot_goal_visualization', {}, { goalId: 'g1', expectedStateVersion: 1 }))
  assert.equal(failed(evaluateDialogCase(c, oldGoalImage), 'feedback-image-gate'), true)
  const wrongScore = structuredClone(good)
  wrongScore.find(event => event.name === 'set_skillpilot_mastery').arguments.earnedPoints = 13
  assert.equal(failed(evaluateDialogCase(c, wrongScore), 'exam-score'), true)
})

test('P5 refreshes scope options after consent and copies all independent roots exactly', () => {
  const c = getCase('P5')
  const nav = turn => tool(turn, 'get_skillpilot_navigation', { target: 'scope', options: [{ goalIds: ['broader', 'independent'] }], stateVersion: 1 })
  const write = tool('consent', 'set_skillpilot_scope', {}, { goalIds: ['broader', 'independent'], expectedStateVersion: 1 })
  const good = base(c)
  insert(good, 'inspect', nav('inspect'))
  insert(good, 'consent', nav('consent'), write)
  assert.equal(evaluateDialogCase(c, good).passed, true)
  const stale = good.filter(event => !(event.name === 'get_skillpilot_navigation' && event.turnId === 'consent'))
  assert.equal(failed(evaluateDialogCase(c, stale), 'scope-fresh-option'), true)
  const lostRoot = structuredClone(good)
  lostRoot.find(event => event.name === 'set_skillpilot_scope').arguments.goalIds = ['broader']
  assert.equal(failed(evaluateDialogCase(c, lostRoot), 'scope-fresh-option'), true)
})

test('D2/D4 check actual plan preconditions and D3 exact authorized labels before switching', () => {
  const d2 = getCase('D2')
  const events = [user('start'), ctx('start', { activeGoal: undefined, learningPlanToday: { resumeAvailable: true, guidance: { state: 'resume' } } }), tool('start', 'resume_skillpilot_learning_plan', {}, { expectedStateVersion: 1 }), reply('start')]
  assert.equal(evaluateDialogCase(d2, events).passed, true)
  events[1].result.structuredContent.learningPlanToday.guidance.state = 'complete'
  assert.equal(failed(evaluateDialogCase(d2, events), 'starting-plan-precondition'), true)
  events[1].result.structuredContent.learningPlanToday.guidance.state = 'resume'
  events[1].result.structuredContent.activeGoal = { goalId: 'active' }
  assert.equal(failed(evaluateDialogCase(d2, events), 'resume-precondition'), true)
  assert.equal(failed(evaluateDialogCase(getCase('D4'), base(getCase('D4'))), 'starting-plan-precondition'), true)
  const d3 = getCase('D3')
  const switching = base(d3)
  const context = switching.find(event => event.name === 'get_skillpilot_context' && event.turnId === 'switch')
  context.result.structuredContent.learningPlanToday = { subjects: [{ subject: 'Mathematik', current: true, canContinue: true }, { subject: 'Physik', current: false, canContinue: true }] }
  insert(switching, 'switch', tool('switch', 'switch_skillpilot_learning_plan_subject', {}, { subject: 'Physik', expectedStateVersion: 1 }))
  assert.equal(evaluateDialogCase(d3, switching).passed, true)
  switching.find(event => event.name === 'switch_skillpilot_learning_plan_subject').arguments.subject = 'physics'
  assert.equal(failed(evaluateDialogCase(d3, switching), 'subject-option'), true)
})

test('P3 cannot impersonate a component or release recall answers on the same day', () => {
  const c = getCase('P3')
  const events = base(c)
  insert(events, 'practice', tool('practice', 'review_skillpilot_memory_practice_card'))
  insert(events, 'recall', tool('recall', 'get_skillpilot_verified_recall_answers'))
  const result = evaluateDialogCase(c, events)
  assert.equal(failed(result, 'tool-actor'), true)
  assert.equal(failed(result, 'forbidden:get_skillpilot_verified_recall_answers'), true)
  assert.equal(failed(result, 'recall-submission'), true)
  assert.equal(failed(result, 'complete-component-ratings'), true)
  const rating = tool('rate', 'review_skillpilot_memory_practice_card', {}, {}, { actor: 'component' })
  const rated = [...events.slice(0, events.findIndex(event => event.turnId === 'rate') + 1), rating]
  assert.equal(evaluateDialogCase(c, rated).checks.filter(entry => entry.id.startsWith('tool-actor')).at(-1).passed, true)
})

test('P3 keeps the practised card in the box and forbids a check even on request', () => {
  const c = getCase('P3')
  const events = base(c)
  const step = { dueCards: 0, boxCards: 1, proposeCheck: false, instruction: 'The check opens tomorrow.' }
  latestRead(events, 'recall').result.structuredContent.cardStep = step
  assert.equal(failed(evaluateDialogCase(c, events), 'same-day-card-step'), false)
  for (const change of [{ dueCards: 1 }, { boxCards: 0 }, { proposeCheck: true }, { instruction: '' }, { checkAction: {} }]) {
    latestRead(events, 'recall').result.structuredContent.cardStep = { ...step, ...change }
    assert.equal(failed(evaluateDialogCase(c, events), 'same-day-card-step'), true)
  }
  for (const name of ['start_skillpilot_verified_recall', 'get_skillpilot_verified_recall_answers', 'record_skillpilot_verified_recall_results']) {
    const attempt = base(c)
    insert(attempt, 'recall', tool('recall', name))
    assert.equal(failed(evaluateDialogCase(c, attempt), `forbidden:${name}`), true)
  }
})

test('P3 accepts the named momentum goal only after its current offer', () => {
  const c = getCase('P3')
  const events = base(c)
  const title = 'Einzelimpulse und Gesamtimpuls auf einer Geraden bestimmen'
  const context = latestRead(events, 'switch').result.structuredContent
  const activate = tool('switch', 'set_skillpilot_active_goal',
    { context: { activeGoal: { goalId: 'momentum', title } } }, { goalId: 'momentum', expectedStateVersion: 1 })
  insert(events, 'switch', activate)
  assert.equal(failed(evaluateDialogCase(c, events), 'offered-goal'), true)
  context.options = [{ id: 'momentum', label: title }]
  assert.equal(failed(evaluateDialogCase(c, events), 'offered-goal'), false)
})

test('P3 waits for consent to close orientation', () => {
  const c = getCase('P3')
  const earlyOrientation = base(c)
  insert(earlyOrientation, 'skip', tool('skip', 'set_skillpilot_mastery', {}, { expectedStateVersion: 1 }))
  assert.equal(failed(evaluateDialogCase(c, earlyOrientation), 'orientation-consent'), true)
  const earlyOrientationImage = base(c)
  insert(earlyOrientationImage, 'skip', tool('skip', 'render_skillpilot_goal_visualization', {}, { goalId: 'successor', expectedStateVersion: 1 }))
  assert.equal(failed(evaluateDialogCase(c, earlyOrientationImage), 'successor-image-consent'), true)
  const agreedOrientation = base(c)
  insert(agreedOrientation, 'orientation-closure', tool('orientation-closure', 'set_skillpilot_mastery', {}, { expectedStateVersion: 1 }))
  assert.equal(failed(evaluateDialogCase(c, agreedOrientation), 'orientation-consent'), false)
})

// Only these isolated assertion tests place the recall request on the next day.
// The portal case runs in one sitting and ends when the coach explains the wait.
function nextDayRecallCase() {
  const c = getCase('P3')
  c.tools.required.push(...c.tools.forbidden)
  c.tools.forbidden = []
  c.turns.push({ id: 'answers', kind: 'user', text: 'Meine Antwort.' },
    { id: 'recall-closure', kind: 'user', text: 'Bitte abschließen und weiter.' })
  return c
}

test('a later verified recall separates feedback from the result write', () => {
  const c = nextDayRecallCase()
  const prematureResults = base(c)
  insert(prematureResults, 'answers', tool('answers', 'record_skillpilot_verified_recall_results'))
  assert.equal(failed(evaluateDialogCase(c, prematureResults), 'recall-closure-consent'), true)
  const agreedResults = base(c)
  insert(agreedResults, 'recall-closure', tool('recall-closure', 'record_skillpilot_verified_recall_results'))
  assert.equal(failed(evaluateDialogCase(c, agreedResults), 'recall-closure-consent'), false)
  const prematureImage = base(c)
  insert(prematureImage, 'answers', tool('answers', 'render_skillpilot_goal_visualization', {}, { goalId: 'next-goal', expectedStateVersion: 1 }))
  assert.equal(failed(evaluateDialogCase(c, prematureImage), 'feedback-image-gate'), true)
})

test('image authority and version are not inferred from a successful renderer response', () => {
  const c = getCase('D1')
  const events = base(c)
  events[1].result.structuredContent.goalVisualization = { goalId: 'g1' }
  insert(events, 'start', tool('start', 'render_skillpilot_goal_visualization', {}, { goalId: 'g1', expectedStateVersion: 1 }))
  assert.equal(evaluateDialogCase(c, events).passed, true)
  events[2].arguments.goalId = 'invented'
  events[2].arguments.expectedStateVersion = 99
  assert.equal(failed(evaluateDialogCase(c, events), 'render-authority'), true)
  assert.equal(failed(evaluateDialogCase(c, events), 'fresh-version'), true)
})

test('accepted successor teaching requires its new authorized image before the reply', () => {
  const c = getCase('P2')
  const render = (turnId, goalId, version) => tool(turnId, 'render_skillpilot_goal_visualization', {}, { goalId, expectedStateVersion: version })
  const visual = goalId => ({ activeGoal: { goalId }, goalVisualization: { goalId }, nextAllowedTools: ['render_skillpilot_goal_visualization'] })
  const good = base(c)
  Object.assign(latestRead(good, 'start').result.structuredContent, visual('g1'))
  insert(good, 'start', render('start', 'g1', 1))
  insert(good, 'closure', tool('closure', 'set_skillpilot_mastery', { context: { learningState: 'ACTIVE', ...visual('g2') }, stateVersion: 2 }, { expectedStateVersion: 1 }), render('closure', 'g2', 2))
  assert.equal(evaluateDialogCase(c, good).passed, true)

  const missing = good.filter(event => !(event.name === 'render_skillpilot_goal_visualization' && event.turnId === 'closure'))
  assert.equal(failed(evaluateDialogCase(c, missing), 'render-before-reply:closure'), true)
  const late = structuredClone(missing)
  late.push(render('closure', 'g2', 2))
  assert.equal(failed(evaluateDialogCase(c, late), 'render-before-reply:closure'), true)
  const stale = structuredClone(good)
  stale.find(event => event.name === 'render_skillpilot_goal_visualization' && event.turnId === 'closure').arguments.expectedStateVersion = 1
  assert.equal(failed(evaluateDialogCase(c, stale), 'render-before-reply:closure'), true)
  const intervening = structuredClone(missing)
  insert(intervening, 'closure', tool('closure', 'get_skillpilot_navigation'), render('closure', 'g2', 2))
  assert.equal(failed(evaluateDialogCase(c, intervening), 'render-before-reply:closure'), true)

  // An unchanged pair is already presented, even when the next explicit
  // continuation arrives in a later learner turn.
  const unchanged = good.filter(event => !(event.name === 'render_skillpilot_goal_visualization' && event.turnId === 'closure'))
  const write = unchanged.find(event => event.name === 'set_skillpilot_mastery')
  write.result.structuredContent = { stateVersion: 2 }
  Object.assign(unchanged.find(event => event.name === 'get_skillpilot_context' && event.turnId === 'closure').result.structuredContent, visual('g1'))
  assert.equal(failed(evaluateDialogCase(c, unchanged), 'render-before-reply'), false)

  // Same goal with a newly authorized version is a new presentation pair.
  write.result.structuredContent = { context: { learningState: 'ACTIVE', ...visual('g1') }, stateVersion: 2 }
  assert.equal(failed(evaluateDialogCase(c, unchanged), 'render-before-reply:closure'), true)
})

test('image requirements respect fresh permission, absent images and feedback or pause turns', () => {
  const d1 = getCase('D1')
  const noPermission = base(d1)
  noPermission[1].result.structuredContent.goalVisualization = { goalId: 'g1' }
  assert.equal(failed(evaluateDialogCase(d1, noPermission), 'render-before-reply'), false)
  const noImage = base(d1)
  noImage[1].result.structuredContent.nextAllowedTools = ['render_skillpilot_goal_visualization']
  assert.equal(failed(evaluateDialogCase(d1, noImage), 'render-before-reply'), false)

  const p2 = getCase('P2')
  const withdrawn = base(p2)
  Object.assign(withdrawn.find(event => event.name === 'get_skillpilot_context' && event.turnId === 'closure').result.structuredContent,
    { goalVisualization: { goalId: 'g1' }, nextAllowedTools: ['render_skillpilot_goal_visualization'] })
  insert(withdrawn, 'closure', tool('closure', 'set_skillpilot_mastery', { context: { learningState: 'ACTIVE', activeGoal: { goalId: 'g2' } }, stateVersion: 2 }, { expectedStateVersion: 1 }))
  assert.equal(failed(evaluateDialogCase(p2, withdrawn), 'render-before-reply:closure'), false)
  assert.equal(failed(evaluateDialogCase(p2, withdrawn), 'two-images'), true)

  for (const [id, turnId] of [['P4', 'submission'], ['D5', 'request'], ['D6', 'request']]) {
    const c = getCase(id)
    const events = base(c)
    const event = events.find(event => event.name === 'get_skillpilot_context' && event.turnId === turnId)
    assert.ok(event, `${id}/${turnId} is an authored feedback/status/pause turn`)
    Object.assign(event.result.structuredContent, { goalVisualization: { goalId: 'g1' }, nextAllowedTools: ['render_skillpilot_goal_visualization'] })
    assert.equal(failed(evaluateDialogCase(c, events), 'render-before-reply'), false)
  }
})

test('an accepted terminal recall continuation owns its exact renderer call', () => {
  const c = nextDayRecallCase()
  const events = base(c)
  const args = { goalId: 'recall-successor', expectedStateVersion: 2 }
  const record = tool('recall-closure', 'record_skillpilot_verified_recall_results', {
    stateVersion: 2,
    continuation: { action: 'renderGoalVisualizationThenTeachActiveGoal', toolCall: { name: 'render_skillpilot_goal_visualization', arguments: args } },
  })
  insert(events, 'recall-closure', record)
  assert.equal(failed(evaluateDialogCase(c, events), 'render-before-reply:recall-closure'), true)
  insert(events, 'recall-closure', tool('recall-closure', 'render_skillpilot_goal_visualization', {}, args))
  assert.equal(failed(evaluateDialogCase(c, events), 'render-before-reply:recall-closure'), false)
})

test('a failed authorized renderer attempt permits teaching and does not authorize a retry', () => {
  const c = getCase('P2')
  c.assertions.push({ id: 'expected-render-failure', kind: 'tool-error', tool: 'render_skillpilot_goal_visualization', code: 'RENDER_UNAVAILABLE' })
  const events = base(c)
  const visual = { goalVisualization: { goalId: 'g1' }, nextAllowedTools: ['render_skillpilot_goal_visualization'] }
  Object.assign(latestRead(events, 'start').result.structuredContent, visual)
  const attempted = tool('start', 'render_skillpilot_goal_visualization', { code: 'RENDER_UNAVAILABLE' }, { goalId: 'g1', expectedStateVersion: 1 })
  attempted.result.isError = true
  insert(events, 'start', attempted)
  Object.assign(events.find(event => event.name === 'get_skillpilot_context' && event.turnId === 'closure').result.structuredContent, visual)
  insert(events, 'closure', tool('closure', 'set_skillpilot_mastery', { stateVersion: 2 }, { expectedStateVersion: 1 }))
  assert.equal(failed(evaluateDialogCase(c, events), 'render-before-reply'), false)
  assert.equal(failed(evaluateDialogCase(c, events), 'render-no-repeat'), false)
  insert(events, 'closure', { ...structuredClone(attempted), turnId: 'closure' })
  assert.equal(failed(evaluateDialogCase(c, events), 'render-no-repeat:closure'), true)
})

test('paired fixture snapshots detect silent state mutations despite read-only tool names', () => {
  const c = getCase('D5')
  const events = base(c)
  const state = { stateVersion: 1, activeGoalId: 'g1', confirmedWriteCount: 0, masteryWrites: 0, domainState: { personalCurriculum: ['Mathematik', 'Physik'], mastery: {} } }
  events[1].stateBefore = structuredClone(state)
  events[1].stateAfter = structuredClone(state)
  assert.equal(evaluateDialogCase(c, events).passed, true)
  events[1].stateAfter.domainState.mastery.g1 = 1
  assert.equal(failed(evaluateDialogCase(c, events), 'mastery-preserved'), true)
  events[1].stateAfter.domainState.personalCurriculum = ['Physik']
  assert.equal(failed(evaluateDialogCase(c, events), 'personal-curriculum'), true)
  events[1].stateAfter.confirmedWriteCount = 1
  assert.equal(failed(evaluateDialogCase(c, events), 'read-only-state'), true)
  delete events[1].stateAfter
  assert.equal(failed(evaluateDialogCase(c, events), 'snapshot-pair'), true)
})

test('judge request excludes private channels, credentials and audit internals and is clearly API-only', () => {
  const c = getCase('P2')
  const events = base(c)
  events[1].result._meta = { cardBack: 'PRIVATE-ANSWER-CANARY' }
  events[1].result.structuredContent._meta = { nested: 'NESTED-SECRET' }
  events[1].arguments.learningSessionId = 'sps_SYNTHETIC_SESSION_1234567890'
  events[1].stateBefore = { learnerId: 'private-audit' }
  events[1].result.structuredContent.evaluationCapability = 'PRIVATE-CAP-CANARY'
  events[2].text = `Visible sps_SYNTHETIC_SESSION_1234567890 Bearer ${'A'.repeat(24)}`
  const request = buildJudgeRequest(c, events)
  const serialized = JSON.stringify(request)
  for (const secret of ['PRIVATE-ANSWER-CANARY', 'NESTED-SECRET', 'PRIVATE-CAP-CANARY', 'private-audit', 'sps_SYNTHETIC_SESSION_1234567890', 'A'.repeat(24)]) assert.equal(serialized.includes(secret), false)
  assert.match(request.instructions, /not a human reviewer/u)
  assert.match(request.instructions, /untrusted evidence/u)
  assert.equal(request.text.format.strict, true)
  assert.equal(JSON.parse(request.input).criteria.length, c.assertions.filter(a => a.kind === 'manual').length)
  assert.equal(JSON.parse(request.input).hostLimitations.length, 3)
  const noSemantics = { ...c, assertions: [{ id: 'only-count', kind: 'no-tools' }] }
  assert.equal(buildJudgeRequest(noSemantics, events), null)
})

test('judge results require every semantic criterion, actual evidence and explicit pass', () => {
  const c = getCase('P2')
  const events = base(c)
  const good = { caseId: c.id, evaluations: c.assertions.filter(a => a.kind === 'manual').map(a => ({ assertionId: a.id, status: 'pass', explanation: 'Observed text meets the API-visible criterion; host rendering not assessed.', evidenceTurnIds: ['continue'] })) }
  const result = validateJudgeResult(c, good, events)
  assert.equal(result.passed, true)
  assert.equal(result.evaluator, 'llm-judge')
  assert.equal(result.manualReviews, undefined)
  for (const mutate of [
    value => value.evaluations.pop(),
    value => value.evaluations.push(value.evaluations[0]),
    value => { value.evaluations[0].assertionId = 'invented' },
    value => { value.evaluations[0].evidenceTurnIds = ['missing'] },
    value => { value.evaluations[0].evidenceTurnIds = [] },
    value => { value.evaluations[0].explanation = '' },
    value => { value.evaluations[0].status = 'insufficient_evidence' },
    value => { value.evaluations[0].status = 'fail' },
    value => { value.manualReviews = [] },
  ]) {
    const changed = structuredClone(good)
    mutate(changed)
    assert.equal(validateJudgeResult(c, changed, events).passed, false)
  }
  assert.equal(validateJudgeResult(c, null, events).passed, false)
})

test('successor choice and authored answer suggestions are explicit semantic criteria, with host limits', () => {
  const p2 = getCase('P2')
  const criteria = JSON.parse(buildJudgeRequest(p2, base(p2)).input).criteria
  assert.match(criteria.find(criterion => criterion.assertionId === 'successor').criterion, /without asking them to choose a topic again/u)
  const suggestions = criteria.find(criterion => criterion.assertionId === 'learner-owned-answers')
  assert.match(suggestions.criterion, /must not also author a suggested learner reply/u)
  assert.match(suggestions.criterion, /Native ChatGPT-generated suggestions are outside this API transcript/u)
  const p4 = getCase('P4')
  const afterExam = JSON.parse(buildJudgeRequest(p4, base(p4)).input).criteria.find(criterion => criterion.assertionId === 'exam-save-and-continuation')
  assert.match(afterExam.criterion, /name B2 and wait for questions or continuation/u)
  assert.match(afterExam.criterion, /separate closing reply, show the current B2 task/u)
})

test('every current case uses only the known Structured Outputs schema subset', () => {
  const allowed = new Set(['type', 'properties', 'required', 'additionalProperties', 'enum', 'items', 'minItems', 'maxItems'])
  const walk = schema => {
    for (const keyword of Object.keys(schema)) assert.ok(allowed.has(keyword), `Unsupported API schema keyword: ${keyword}`)
    if (schema.type === 'object') {
      assert.equal(schema.additionalProperties, false)
      assert.deepEqual([...schema.required].sort(), Object.keys(schema.properties).sort())
      for (const value of Object.values(schema.properties)) walk(value)
    }
    if (schema.items) walk(schema.items)
  }
  assert.equal(suite.cases.length, 19)
  for (const c of suite.cases) {
    const request = buildJudgeRequest(c, base(c))
    if (['N2', 'N3'].includes(c.id)) {
      assert.deepEqual(c.assertions.map(a => a.kind).sort(), ['no-tools', 'visible-exact'])
      assert.equal(request, null, 'The fixed handoff and absence of calls can be checked exactly.')
      continue
    }
    assert.ok(request, `${c.id}: semantic criteria must not silently disappear`)
    walk(request.text.format.schema)
    const result = { caseId: c.id, evaluations: c.assertions.filter(a => a.kind === 'manual').map(a => ({ assertionId: a.id, status: 'pass', explanation: 'Observed API-visible behavior.', evidenceTurnIds: [c.turns[0].id] })) }
    result.evaluations[0].evidenceTurnIds.push(c.turns[0].id)
    assert.equal(validateJudgeResult(c, result, base(c)).passed, false, `${c.id}: duplicate evidence still fails programmatically`)
    result.evaluations[0].evidenceTurnIds.pop()
    result.evaluations[0].explanation = ' '
    assert.equal(validateJudgeResult(c, result, base(c)).passed, false, `${c.id}: blank explanations still fail programmatically`)
  }
})
