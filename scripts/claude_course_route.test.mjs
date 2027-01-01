// SPDX-License-Identifier: Apache-2.0
// node --test scripts/claude_course_route.test.mjs (no backend, no model)

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readSchoolCourse } from './claude_block_walkthrough.mjs'
import {
  blocksOnTheWay, coachStep, findings, goalsOfAreas, leftOpenIds, nextArea, parseArguments, regularGoalIds, routeDocument, walkRoute, writeDocument,
} from './claude_course_route.mjs'

const goal = (id, more = {}) => ({ id, title: `Goal ${id}`, type: 'atomic', ...more })
const blocks = [
  { unitId: 'one', title: 'One', term: 'E1', goalIds: ['a', 'b'], taskId: 'ta' },
  { unitId: 'two', title: 'Two', term: 'E2', goalIds: ['c'], taskId: 'tc' },
]
const goals = new Map([goal('start', { semanticKind: 'orientation' }), goal('a'), goal('b'), goal('ta', { examData: {} }), goal('c'), goal('tc', { examData: {} }),
  goal('deck', { semanticKind: 'memory' }), goal('cards', { semanticKind: 'memory' })].map(entry => [entry.id, entry]))
const view = { viewId: 'view', rootNodes: [{ kind: 'structure', id: 's', children: [
  { kind: 'goalEntry', goalId: 'start' }, { kind: 'goalEntry', goalId: 'prep', projectionRole: 'prerequisiteOnly' },
  ...['a', 'b', 'ta', 'c', 'tc', 'deck', 'cards'].map(goalId => ({ kind: 'goalEntry', goalId })), { kind: 'goalEntry', goalId: 'a' }] }] }
const course = { subject: 'chemie', level: 'gk', landscapeId: 'landscape', mapSha256: 'sha256:map', view, goals, blocks, targets: regularGoalIds(view),
  open: leftOpenIds(goals), config: { course: { locale: 'de' } } }

test('the targets are the regular goals of the view, each once', () => {
  assert.deepEqual(course.targets, ['start', 'a', 'b', 'ta', 'c', 'tc', 'deck', 'cards'])
  assert.deepEqual([...course.open], ['deck', 'cards'])
})

test('the coach takes only what the backend offers, the marked goal first', () => {
  assert.deepEqual(coachStep({ activeGoal: goal('a') }), { do: 'pass', goal: goal('a') })
  const frontier = [{ id: 'b' }, { id: 'c', suggested: true }]
  assert.deepEqual(coachStep({ frontier }), { do: 'start', goal: frontier[1], how: 'suggested' })
  assert.deepEqual(coachStep({ frontier: [{ id: 'b' }, { id: 'c', autopilotChoice: true }] }), { do: 'start', goal: { id: 'c', autopilotChoice: true }, how: 'autopilotChoice' })
  assert.deepEqual(coachStep({ frontier: [{ id: 'b' }] }), { do: 'start', goal: { id: 'b' }, how: 'offered' })
  assert.deepEqual(coachStep({ frontier: [] }), { do: 'area' })
  // What the learner leaves open is passed over, in progress as well as on offer, and the step names it.
  assert.deepEqual(coachStep({ activeGoal: goal('deck'), frontier }, course.open), { do: 'start', goal: frontier[1], how: 'suggested', declined: 'deck' })
  assert.deepEqual(coachStep({ frontier: [{ id: 'cards', suggested: true }, { id: 'b' }] }, course.open), { do: 'start', goal: { id: 'b' }, how: 'offered', declined: 'cards' })
  assert.deepEqual(coachStep({ frontier: [{ id: 'cards' }] }, course.open), { do: 'area' })
})

const areaId = id => `composition:view:structure:${id}`
const entry = goalId => ({ kind: 'goalEntry', goalId })
/** The course with some of its goals in learning areas of their own. */
const withAreas = areas => ({ ...course, view: { viewId: 'view', rootNodes: [{ kind: 'structure', id: 's', children: [
  ...['start', 'a', 'b', 'ta', 'c', 'tc', 'deck', 'cards'].filter(id => !Object.values(areas).flat().includes(id)).map(entry),
  { ...entry('prep'), projectionRole: 'prerequisiteOnly' }, ...Object.entries(areas).map(([id, ids]) => ({ kind: 'structure', id, children: ids.filter(goalId => goals.has(goalId)).map(entry) }))] }] } })

test('the learner chooses the first area on offer with an open goal, a wider one last', () => {
  const goalsOf = goalsOfAreas(withAreas({ x: ['a', 'b'], y: ['c'], z: ['tc'] }).view)
  assert.deepEqual([...goalsOf].map(([id, ids]) => [id, ids.length]), [[areaId('x'), 2], [areaId('y'), 1], [areaId('z'), 1], [areaId('s'), 8]])
  const navigationOptions = ['s', 'x', 'y', 'z'].map(id => ({ id: areaId(id), goalIds: [id] }))
  const next = (more = {}, open = ['b', 'c', 'tc']) => nextArea({ navigationOptions }, { goalsOf, isOpen: id => open.includes(id), current: areaId('x'), ...more })?.id ?? null
  assert.equal(next(), areaId('y'), 'the present area and the one around it come last')
  assert.equal(next({ tried: [areaId('y')] }), areaId('z'))
  assert.equal(next({ tried: [areaId('x'), areaId('y'), areaId('z')] }), areaId('s'))
  assert.equal(next({}, ['tc']), areaId('z'), 'an area without an open goal is no choice')
  assert.equal(next({ current: undefined }), areaId('s'), 'without a present area the first one counts')
  assert.equal(next({ tried: navigationOptions.map(option => option.id) }), null)
  assert.equal(nextArea({}, { goalsOf, isOpen: () => true }), null)
})

/** A backend that offers each goal once its prerequisites are passed and reports what a coach may do with it. */
function fakeBackend({ order, needs = {}, broken = () => null, autoPilotStarts = true, areas = {} }) {
  const state = { version: 1, active: null, mastered: new Set(), autoPilot: null, confirmed: false, calls: [], focus: null }
  // A goal of an area of its own, as an Abitur paper of Q4, is on offer only while the learner has chosen this area.
  const reachable = () => order.filter(id => !state.mastered.has(id) && (needs[id] ?? []).every(need => state.mastered.has(need))
    && (state.focus ? areas[state.focus].includes(id) : !Object.values(areas).flat().includes(id)))
  const context = () => {
    const offer = reachable()
    return {
      stateVersion: state.version, levelCompletion: { text: `${state.mastered.size}` },
      completionContract: { status: state.confirmed ? 'confirmed' : 'pending', receiptCapability: 'receipt' },
      ...(state.active && { activeGoal: { id: state.active, title: goals.get(state.active)?.title ?? state.active, nodeKind: goals.get(state.active)?.examData ? 'exam' : 'tutor' } }),
      frontier: offer.filter(id => id !== state.active).map((id, index) => ({ id, title: id, ...(!state.autoPilot && index === 0 && { suggested: true }) })),
    }
  }
  const activate = () => { if (state.autoPilot && autoPilotStarts) state.active = reachable()[0] ?? null }
  const tools = {
    get_skillpilot_coach_context: context,
    confirm_skillpilot_completion_contract: ({ receiptCapability }) => { assert.equal(receiptCapability, 'receipt'); state.confirmed = true; return { confirmed: true } },
    set_skillpilot_active_goal: ({ goalId, redirect = false }) => { assert.ok(reachable().includes(goalId), `${goalId} was not on offer`); assert.equal(redirect, Boolean(state.active), 'A goal in progress is left only on the learner\'s explicit wish'); state.active = goalId; state.version++; return { stateVersion: state.version } },
    get_skillpilot_exam_evaluation: ({ goalId }) => { assert.equal(state.active, goalId); return { maxPoints: 20, evaluationCapability: `grade-${goalId}` } },
    set_skillpilot_mastery: ({ goalId, earnedPoints, evaluationCapability }) => {
      assert.equal(state.active, goalId)
      if (goals.get(goalId)?.examData) { assert.equal(earnedPoints, 20); assert.equal(evaluationCapability, `grade-${goalId}`) }
      state.mastered.add(goalId); state.active = null; state.version++; activate()
      return { stateVersion: state.version, context: context() }
    },
    get_skillpilot_navigation_options: () => ({ navigationOptions: Object.keys(areas).map(id => ({ id: areaId(id), title: `Area ${id}`, goalIds: [id] })) }),
    set_skillpilot_focus: ({ goalIds }) => { [state.focus] = goalIds; state.active = null; state.version++; activate(); return { stateVersion: state.version } },
  }
  return {
    state,
    async createLearner() { return 'learner' },
    async json(method, path, body) { assert.equal(method, 'PUT'); assert.match(path, /preferences$/u); state.autoPilot = body.autoPilot; activate(); return {} },
    async launch() { return { learningSessionId: 'session' } },
    async accessToken() { return 'token' },
    async rpc(token, method, { name, arguments: { learningSessionId, expectedStateVersion, ...args } }) {
      assert.deepEqual([token, method, learningSessionId], ['token', 'tools/call', 'session'])
      state.calls.push(name)
      const problem = broken(name, args, state)
      if (problem) return { isError: true, content: [{ type: 'text', text: problem }] }
      if (expectedStateVersion !== undefined) assert.equal(expectedStateVersion, state.version, `${name} with an old state version`)
      return { content: [{ type: 'text', text: JSON.stringify(tools[name](args)) }] }
    },
  }
}
const needs = { a: ['start', 'prep'], b: ['a'], ta: ['a', 'b'], c: ['ta'], tc: ['c'], deck: ['a'], cards: ['b'] }
const order = ['start', 'prep', 'deck', 'a', 'cards', 'b', 'ta', 'c', 'tc']
const walk = (backend, autoPilot, of = course) => walkRoute({ course: of, backend, profile: {}, autoPilot, now: () => '2026-12-26T10:00:00.000Z' })
const documentOf = (run, mode = 'manual') => routeDocument({ course, mode, connector: { name: 'c', version: '1' }, backendCommit: 'commit', run })

test('a learner passes the whole course in both modes and comes past what stays open', async () => {
  for (const [mode, autoPilot] of [['manual', false], ['autopilot', true]]) {
    const run = await walk(fakeBackend({ order, needs }), autoPilot)
    assert.deepEqual(run.steps.map(step => step.goalId), ['start', 'prep', 'a', 'b', 'ta', 'c', 'tc'], mode)
    const document = documentOf(run, mode)
    assert.equal(document.result.complete, true, document.result.findings.join())
    assert.deepEqual([document.result.targets, document.result.targetsPassed, document.result.examsPassed, document.result.preparationsPassed], [8, 6, 2, 1])
    assert.deepEqual(document.result.stayedOpen.map(entry => [entry.goalId, entry.reason]), ['deck', 'cards'].map(id => [id, 'cards leave the box only in spaced recall']))
    // Without a card check the deck comes back in both modes; the evidence says how often.
    assert.ok(document.result.passedOver.every(entry => ['deck', 'cards'].includes(entry.goalId) && entry.times > 0))
    assert.ok(document.result.passedOver.some(entry => entry.goalId === 'deck'))
    assert.deepEqual(document.terms.map(term => [term.term, term.firstStep, term.lastStep]), [['E1', 3, 5], ['E2', 6, 7]])
    assert.deepEqual(document.steps[1], ['prep', autoPilot ? 'autopilot' : 'suggested', 'preparation'])
    const written = writeDocument(document)
    assert.deepEqual(JSON.parse(written), document)
    assert.ok(!/learner|session|token/u.test(written.replace(/a new learner|the tools/gu, '')), 'The evidence names no learner and no session')
  }
})

test('the route across grades 8 and 9 follows Politics and Economics through both shared blocks at the seam', () => {
  const file = readSchoolCourse('politik-und-wirtschaft')
  const lower = file.blocks.filter(block => block.level === 'I').map(block => ({ ...block, unitId: block.id }))
  const seam = lower.findIndex(block => block.term === '9')
  assert.deepEqual(lower.slice(seam - 1, seam + 1).map(block => block.from), ['wirtschaft', 'wirtschaft'])
  const steps = lower.flatMap(block => [...block.goalIds, block.taskId].map(goalId => ({ goalId })))
  const way = blocksOnTheWay(steps, lower)
  assert.ok(way.every(block => block.closedByTask && block.title))
  assert.deepEqual(way.map(block => block.unitId), lower.map(block => block.id))
  assert.deepEqual(way.slice(seam - 1, seam + 1).map(block => block.term), ['8', '9'])
})

test('a way that ends too early is a finding', async () => {
  const run = await walk(fakeBackend({ order, needs: { ...needs, c: ['ta', 'nowhere'] } }), false)
  const { result } = documentOf(run)
  assert.equal(result.complete, false)
  assert.ok(result.findings.some(finding => finding.includes('goal c was never reached')))
  assert.ok(result.findings.some(finding => finding.includes('Two is not complete')))
})

test('a learning area the learner has to choose is a finding, and the way goes on through it', async () => {
  for (const autoPilot of [false, true]) {
    const areas = { early: ['nothing'], last: ['tc'] }
    const run = await walk(fakeBackend({ order, needs, areas }), autoPilot, withAreas(areas))
    assert.equal(run.steps.at(-1).goalId, 'tc')
    const { result } = documentOf(run)
    assert.deepEqual([result.complete, result.findings], [false, ['After 6 goals nothing was on offer, and the learner had to choose the area Area last.']])
    assert.deepEqual(result.areasChosen, [{ title: 'Area last', afterStep: 6 }])
  }
})

test('an area is chosen again when a goal has opened in it', async () => {
  for (const autoPilot of [false, true]) {
    const areas = { early: ['b', 'ta', 'tc'], later: ['c'] }
    const run = await walk(fakeBackend({ order, needs, areas }), autoPilot, withAreas(areas))
    const { result } = documentOf(run)
    assert.ok(result.findings.length === 3 && result.findings.every(finding => finding.includes('nothing was on offer')), result.findings.join())
    assert.deepEqual(result.areasChosen.map(area => area.title), ['Area early', 'Area later', 'Area early'])
  }
})

test('a tool error and a return to a passed goal stop the run', async () => {
  await assert.rejects(walk(fakeBackend({ order, needs, broken: (name, args) => name === 'set_skillpilot_mastery' && args.goalId === 'b' ? 'GOAL_NOT_ACTIVE' : null }), false), /set_skillpilot_mastery: GOAL_NOT_ACTIVE/u)
})

test('only a read is sent again after a timeout', async () => {
  const timeout = () => { throw Object.assign(new Error('slow'), { name: 'TimeoutError' }) }
  let first = true
  const run = await walk(fakeBackend({ order, needs, broken: name => { if (name === 'get_skillpilot_coach_context' && first) { first = false; timeout() } return null } }), false)
  assert.equal(documentOf(run).result.complete, true)
  await assert.rejects(walk(fakeBackend({ order, needs, broken: name => name === 'set_skillpilot_mastery' ? timeout() : null }), false), /slow/u)
})

test('blocks keep their order, and an interruption is named', () => {
  const steps = ['a', 'c', 'b', 'ta', 'tc'].map(goalId => ({ goalId }))
  const way = blocksOnTheWay(steps, blocks)
  assert.deepEqual(way.map(block => [block.unitId, block.first, block.last, block.between.length]), [['one', 0, 3, 1], ['two', 1, 4, 1]])
  const early = blocksOnTheWay(['ta', 'a', 'b'].map(goalId => ({ goalId })), blocks)
  assert.deepEqual(findings({ targets: ['a', 'b', 'ta'], passed: new Set(['a', 'b', 'ta']), open: new Set(), errors: [], blocks: [blocks[0]], way: early }),
    ['The building block One did not end with its closing task.'])
})

test('the arguments name one course', () => {
  assert.deepEqual(parseArguments(['run', '--course', 'chemie', '--level', 'gk']).modes, ['manual', 'autopilot'])
  assert.deepEqual(parseArguments(['record', '--course', 'chemie', '--level', 'lk', '--mode', 'autopilot', '--date', '2026-12-26', '--dry-run']).dryRun, true)
  for (const wrong of [[], ['walk'], ['run', '--level', 'gk'], ['run', '--course', 'chemie', '--level', 'q1'], ['run', '--course', 'chemie', '--level', 'gk', '--mode', 'x'], ['record', '--course', 'chemie', '--level', 'gk']]) {
    assert.throws(() => parseArguments(wrong))
  }
})
