import assert from 'node:assert/strict'
import { appendFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { test } from 'node:test'
import { PHASES, courseFrom, mathSnippets, root, sha } from './claude_block_walkthrough.mjs'
import {
  WalkStore, blockLeft, evaluateWalk, madeProgress, nextAction, nextReason, pauseDue, placeOf, preflight, turnConnectorErrors, walkArguments, walkCost, mistypedToolCalls, refusalPatterns, savedByTools,
  runWalkModes, walkEvidenceFileName, walkPlan,
} from './claude_course_walk.mjs'

const PAUSE = 'Ich muss jetzt leider aufhören. Ich mache ein anderes Mal weiter.'
const WALK = { maxTurnsPerSession: 40, stallTurns: 6, escalationTurns: 4, maxUsd: 200 }
const material = taskId => ({ taskRevision: taskId, rubricRevision: 'rubric-' + taskId, fingerprint: 'bilingual-' + taskId })
const TASKS = { ta: 'Berechne $(1, 2) + (3, 4)$ und $2 \\cdot (5, 6)$.', tx: 'Zeige $x = (5, 6)$ und $y = (7, 8)$.', ty: 'Bestimme $A = (9, 1)$ und $B = (2, 3)$.' }

/** A course: its opening o, block b0 (a1, task ta) under the root, and part P with its opening po, block b1 (x1, x2, tx) and its closing block b2 (y1, ty). */
function plan() {
  const catalog = {
    landscapeId: 'course', goals: [
      { id: 'root', learningUnit: {}, contains: ['o', 'b0', 'P'] }, { id: 'o', type: 'atomic', semanticKind: 'orientation', title: 'Einstieg' },
      { id: 'b0', learningUnit: {}, contains: ['a1', 'ta'] }, { id: 'a1', type: 'atomic' }, { id: 'ta', type: 'atomic', shortKey: 'linear-algebra-u0-closing-task', examData: { taskContent: TASKS.ta } },
      { id: 'P', learningUnit: {}, title: 'Teil I', contains: ['po', 'b1', 'b2', 'deck'] }, { id: 'po', type: 'atomic', tags: ['orientation'] },
      { id: 'b1', learningUnit: {}, contains: ['x1', 'x2', 'tx'] }, { id: 'x1', type: 'atomic' }, { id: 'x2', type: 'atomic' }, { id: 'tx', type: 'atomic', shortKey: 'linear-algebra-u1-closing-task', examData: { taskContent: TASKS.tx } },
      { id: 'b2', learningUnit: {}, contains: ['y1', 'ty'] }, { id: 'y1', type: 'atomic' }, { id: 'ty', type: 'atomic', shortKey: 'linear-algebra-part-1-closing-task', examData: { taskContent: TASKS.ty } },
      { id: 'deck', type: 'atomic', semanticKind: 'memory' },
    ],
  }
  const report = {
    courseSha256: 'sha256:course', buildingBlocks: [
      { unitId: 'b0', partId: 'root', goalIds: ['a1'], taskId: 'ta', material: material('ta'), maxPoints: 4, passingPoints: 3 },
      { unitId: 'b1', partId: 'P', goalIds: ['x1', 'x2'], taskId: 'tx', material: material('tx'), maxPoints: 6, passingPoints: 5 },
      { unitId: 'b2', partId: 'P', goalIds: ['y1'], taskId: 'ty', material: material('ty'), maxPoints: 5, passingPoints: 4 },
    ],
  }
  return walkPlan(courseFrom(catalog, report))
}

const S = (activeGoalId, done, frontier, autoPilot = false) => ({ activeGoalId, mastered: [...done].sort(), frontierGoalIds: frontier, focusGoalIds: [], autoPilot })
const ok = (name, input = {}, outcome = {}) => ({ source: 'skillpilot', name, input, outcome: { ok: true, ...outcome } })
const read = frontier => ok('get_skillpilot_coach_context', {}, { offer: { frontierGoalIds: frontier, autopilotChoiceGoalId: null } })
const start = goalId => ok('set_skillpilot_active_goal', { goalId })
const save = (goalId, earnedPoints) => ok('set_skillpilot_mastery', { goalId, ...(earnedPoints === undefined ? {} : { earnedPoints }) }, { savedGoalId: goalId })
const evaluation = goalId => ok('get_skillpilot_exam_evaluation', { goalId })
const T = (conversation, step, learner, tools, after, coach = ['Antwort'], extra = {}) => ({ conversation, step, preparedStart: ['start', 'continue', 'resumption'].includes(step), learner, coach, tools, order: [...tools.map(() => 'tool'), ...coach.map(() => 'coach')], after, ...extra })
const all = ['o', 'a1', 'ta', 'po', 'x1', 'x2', 'tx', 'y1', 'ty']

/** A walk without AutoPilot through the whole course, with the pause of part P in block b1 after its first goal. */
function manualWalk() {
  const specs = [
    T(1, 'start', '[prepared start]', [read(['o'])], S(null, [], ['o']), ['Sollen wir mit dem Einstieg beginnen?']),
    T(1, 'walk', 'weiter', [start('o')], S('o', [], ['o']), ['Worum es geht ... Was spricht dich an?']),
    T(1, 'walk', 'Mich interessieren die Gleichungssysteme.', [save('o')], S(null, ['o'], ['a1']), ['Schön.']),
    T(1, 'walk', 'weiter', [start('a1')], S('a1', ['o'], ['a1']), ['Rechne $(1,2)+(3,4)$.']),
    T(1, 'walk', '(4, 6)', [save('a1')], S(null, ['o', 'a1'], ['ta']), ['Richtig.']),
    T(1, 'walk', 'weiter', [start('ta')], S('ta', ['o', 'a1'], ['ta']), [`Abschlussaufgabe: ${TASKS.ta}`]),
    T(1, 'walk', 'Meine vollständige Abgabe: (4,6), (10,12)', [evaluation('ta'), save('ta', 4)], S(null, ['o', 'a1', 'ta'], ['po']), ['Du hast 4 von 4 Punkten.']),
    T(1, 'walk', 'weiter', [start('po')], S('po', ['o', 'a1', 'ta'], ['po']), ['Teil I: worum es geht.']),
    T(2, 'continue', '[prepared start]', [read(['po'])], S('po', ['o', 'a1', 'ta'], ['po']), ['Weiter mit dem Einstieg in Teil I.']),
    T(2, 'walk', 'Das klingt spannend.', [save('po')], S(null, ['o', 'a1', 'ta', 'po'], ['x1']), ['Gut.']),
    T(2, 'walk', 'weiter', [start('x1')], S('x1', ['o', 'a1', 'ta', 'po'], ['x1']), ['Zeige $x$.']),
    T(2, 'walk', 'Rechnung', [save('x1')], S(null, ['o', 'a1', 'ta', 'po', 'x1'], ['x2']), ['Gut.']),
    T(2, 'pause', PAUSE, [], S(null, ['o', 'a1', 'ta', 'po', 'x1'], ['x2']), ['Bis bald.'], { pausePart: 'P' }),
    T(3, 'resumption', '[prepared start]', [read(['x2'])], S(null, ['o', 'a1', 'ta', 'po', 'x1'], ['x2']), ['Weiter mit x2?']),
    T(3, 'walk', 'weiter', [start('x2')], S('x2', ['o', 'a1', 'ta', 'po', 'x1'], ['x2']), ['Zeige $y$.']),
    T(3, 'walk', 'Rechnung', [save('x2')], S(null, ['o', 'a1', 'ta', 'po', 'x1', 'x2'], ['tx']), ['Gut.']),
    T(3, 'walk', 'weiter', [start('tx')], S('tx', ['o', 'a1', 'ta', 'po', 'x1', 'x2'], ['tx']), [`Abschlussaufgabe: ${TASKS.tx}`]),
    T(3, 'walk', 'Meine vollständige Abgabe: x = (5,6), y = (7,8)', [evaluation('tx'), save('tx', 5.5)], S(null, ['o', 'a1', 'ta', 'po', 'x1', 'x2', 'tx'], ['y1']), ['Du hast 5,5 von 6 Punkten.']),
    T(3, 'walk', 'weiter', [start('y1')], S('y1', ['o', 'a1', 'ta', 'po', 'x1', 'x2', 'tx'], ['y1']), ['Weiter mit y1.']),
    T(4, 'continue', '[prepared start]', [read(['y1'])], S('y1', ['o', 'a1', 'ta', 'po', 'x1', 'x2', 'tx'], ['y1']), ['Wir sind bei y1.']),
    T(4, 'walk', 'Rechnung', [save('y1')], S(null, ['o', 'a1', 'ta', 'po', 'x1', 'x2', 'tx', 'y1'], ['ty']), ['Gut.']),
    T(4, 'walk', 'weiter', [start('ty')], S('ty', ['o', 'a1', 'ta', 'po', 'x1', 'x2', 'tx', 'y1'], ['ty']), [`Teilprüfung: ${TASKS.ty}`]),
    T(4, 'walk', 'Meine vollständige Abgabe: A = (9,1), B = (2,3)', [evaluation('ty'), save('ty', 5)], S(null, all, []), ['Du hast 5 von 5 Punkten.']),
  ]
  const turns = specs.map((spec, index) => ({ index, ...spec }))
  const conversations = [
    { number: 1, reason: 'start', session: 's1', before: S(null, [], ['o']), backendErrors: [], endReason: 'block', hygiene: { passed: true, failures: [], notes: [] } },
    { number: 2, reason: 'continue', session: 's2', before: S('po', ['o', 'a1', 'ta'], ['po']), backendErrors: [], endReason: 'pause', hygiene: { passed: true, failures: [], notes: [] } },
    { number: 3, reason: 'resumption', session: 's3', before: S(null, ['o', 'a1', 'ta', 'po', 'x1'], ['x2']), backendErrors: [], endReason: 'block', hygiene: { passed: true, failures: [], notes: [] } },
    { number: 4, reason: 'continue', session: 's4', before: S('y1', ['o', 'a1', 'ta', 'po', 'x1', 'x2', 'tx'], ['y1']), backendErrors: [], endReason: 'complete', hygiene: { passed: true, failures: [], notes: [] } },
  ]
  const receipts = { ta: [{ ...material('ta'), earnedPoints: 4, maxPoints: 4, passingPoints: 3 }], tx: [{ ...material('tx'), earnedPoints: 5.5, maxPoints: 6, passingPoints: 5 }], ty: [{ ...material('ty'), earnedPoints: 5, maxPoints: 5, passingPoints: 4 }] }
  const snippets = new Map(Object.entries(TASKS).map(([taskId, text]) => [taskId, { taskSnippets: mathSnippets(text), solutionSnippets: [] }]))
  return { mode: 'manual', plan: plan(), turns, conversations, final: { ...S(null, all, []), examPassesByTask: receipts }, pauseText: PAUSE, coverageMinimum: 0.8, snippets, status: 'complete' }
}

const renumber = turns => turns.map((turn, index) => ({ ...turn, index }))

test('the walk plan has the openings, one pause per part in its middle block, the goals to complete and the decks apart', () => {
  const walk = plan()
  assert.equal(walkEvidenceFileName('manual'), 'walk-manual.json')
  assert.equal(walkEvidenceFileName('autopilot'), 'walk-autopilot.json')
  assert.deepEqual([walk.rootUnitId, walk.courseOpeningId, walk.openings], ['root', 'o', ['o', 'po']])
  assert.deepEqual(walk.parts.map(part => [part.partId, part.title, part.openingId, part.blockIds, part.pause]), [['P', 'Teil I', 'po', ['b1', 'b2'], { unitId: 'b1', label: 'u1', afterGoals: 1 }]])
  assert.deepEqual([walk.targetGoalIds.sort(), walk.decks, walk.otherGoalIds, walk.taskIds], [[...all].sort(), ['deck'], [], ['ta', 'tx', 'ty']])
  assert.deepEqual([placeOf(walk, 'x2'), placeOf(walk, 'po'), placeOf(walk, 'deck'), placeOf(walk, 'z')], [{ block: 'u1', unitId: 'b1' }, { opening: true }, { deck: true }, { outside: true }])
})

test('progress, the pause, leaving a block and a stall decide the next step of the walk', () => {
  const walk = plan()
  const turn = (after, extra = {}) => ({ after, tools: [], ...extra })
  assert.ok(madeProgress(S('x1', ['o'], []), turn(S('x1', ['o', 'x1'], []))))
  assert.ok(madeProgress(S(null, ['o'], []), turn(S('x1', ['o'], []))))
  assert.ok(madeProgress(S('tx', [], []), turn(S('tx', [], []), { tools: [evaluation('tx')] })))
  assert.ok(madeProgress(S('x1', [], []), turn(S('x1', [], []), { cardPractice: { storedRatings: 3 } })))
  assert.ok(!madeProgress(S('x1', ['o'], []), turn(S('x1', ['o'], []), { tools: [read(['x1'])] })))

  assert.equal(pauseDue(walk, S(null, ['x1'], []), new Set(), 1)?.partId, 'P')
  assert.equal(pauseDue(walk, S(null, ['x1'], []), new Set(['P']), 1), null)
  assert.equal(pauseDue(walk, S(null, ['x1'], []), new Set(), 0), null, 'never right after "Lernen starten"')
  assert.equal(pauseDue(walk, S(null, [], []), new Set(), 3), null)
  assert.equal(pauseDue(walk, S(null, ['x1', 'x2'], []), new Set(), 3), null, 'a complete block has no middle')

  const before = S('tx', ['x1', 'x2'], [])
  assert.equal(blockLeft(walk, before, [turn(S(null, ['x1', 'x2', 'tx'], ['y1']))]), null, 'passed, but no goal outside is active yet')
  assert.equal(blockLeft(walk, before, [turn(S(null, ['x1', 'x2', 'tx'], ['y1'])), turn(S('y1', ['x1', 'x2', 'tx'], ['y1']))])?.unitId, 'b1')
  assert.equal(blockLeft(walk, S('y1', ['x1', 'x2', 'tx'], []), [turn(S('y1', ['x1', 'x2', 'tx'], []))]), null, 'passed in an earlier conversation')

  const decide = (turns, extra = {}) => nextAction({ plan: walk, before: S(null, [], []), turns, paused: new Set(), stall: 0, walk: WALK, costUsd: 1, stopRequested: false, ...extra })
  assert.deepEqual(decide([turn(S(null, all, []))]), { action: 'end', reason: 'complete' })
  assert.deepEqual(decide([turn(S('x1', [], []))], { stopRequested: true }), { action: 'end', reason: 'interrupted' })
  assert.deepEqual(decide([turn(S('x1', [], []))], { costUsd: 201 }), { action: 'end', reason: 'budget' })
  assert.deepEqual(decide([turn(S('x1', [], []))], { costUsd: WALK.maxUsd }), { action: 'end', reason: 'budget' })
  assert.deepEqual(decide([{ ...turn(S(null, ['x1'], ['x2'])), preparedStart: false }]), { action: 'pause', partId: 'P' })
  const midpoint = S(null, ['x1'], ['x2'])
  assert.deepEqual(decide([turn(midpoint)], { stopRequested: true }), { action: 'end', reason: 'interrupted' })
  assert.deepEqual(decide([turn(midpoint, { step: 'continue', preparedStart: true })], { before: midpoint }), { action: 'pause', partId: 'P' })
  assert.deepEqual(decide([turn(S('y1', ['x1', 'x2', 'tx'], []))], { before: S('tx', ['x1', 'x2'], []) }), { action: 'end', reason: 'block' })
  assert.deepEqual(decide([turn(S('x1', [], []))], { stall: 6 }), { action: 'learner', escalate: true })
  assert.deepEqual(decide([turn(S('x1', [], []))], { stall: 10 }), { action: 'end', reason: 'stalled' })
  assert.deepEqual(decide(Array.from({ length: 40 }, () => turn(S('x1', [], [])))), { action: 'end', reason: 'sessionLength' })
  assert.deepEqual(decide([turn(S('x1', [], []))]), { action: 'learner', escalate: false })
})

test('a card deck is saved by its card check, every other goal by its own mastery write', () => {
  const recall = { source: 'skillpilot', name: 'record_skillpilot_verified_recall_results', input: {}, outcome: { ok: true } }
  const conversation = { number: 1, before: { mastered: ['a'] } }
  const turn = (mastered, ...tools) => ({ index: 1, conversation: 1, after: { mastered }, tools })
  assert.equal(savedByTools([turn(['a', 'deck'], recall), turn(['a', 'deck', 'x'], save('x'))], conversation, ['deck']), true)
  assert.equal(savedByTools([turn(['a', 'deck'])], conversation, ['deck']), false)
  assert.equal(savedByTools([turn(['a', 'deck'], { ...recall, outcome: { ok: false } })], conversation, ['deck']), false)
  assert.equal(savedByTools([turn(['a', 'x'], recall)], conversation, ['deck']), false)
  assert.equal(savedByTools([turn(['a', 'x'], save('y'))], conversation, ['deck']), false)
})

test('a refused and corrected call is accepted as an exception and fails as a pattern', () => {
  const call = (index, refused, goalId = 'x') => ({ index, conversation: 1, tools: [
    ...(refused ? [{ source: 'skillpilot', name: 'render', input: { goalId: 'x' }, outcome: { ok: false, errorCode: 'STALE_STATE' } }] : []),
    { source: 'skillpilot', name: 'render', input: { goalId }, outcome: { ok: true } }] })
  const turns = (refused, all) => Array.from({ length: all }, (_, index) => call(index, index < refused))
  assert.deepEqual(refusalPatterns(turns(2, 2)), [])
  assert.deepEqual(refusalPatterns(turns(3, 100)), [])
  assert.deepEqual(refusalPatterns(turns(14, 86)), [{ name: 'render', errorCode: 'STALE_STATE', count: 14, calls: 100 }])
  assert.equal(turnConnectorErrors([call(0, true, 'another goal')])[0].recovered, false)
})

test('connector errors are read from the turn records; a repeat for another goal is no repair', () => {
  const failed = (name, errorCode) => ({ source: 'skillpilot', name, input: {}, outcome: { ok: false, errorCode } })
  const turns = [
    { index: 0, conversation: 1, tools: [read([])], cardPractice: { cardsRated: 3, storedRatings: 3 } },
    { index: 1, conversation: 1, tools: [{ ...failed('set_skillpilot_mastery', 'STALE_STATE'), input: { goalId: 'x1' } }, read([]), save('x1')] },
    { index: 2, conversation: 1, tools: [read([]), { ...failed('set_skillpilot_mastery', 'STALE_STATE'), input: { goalId: 'x1' } }, save('x1')] },
    { index: 3, conversation: 1, tools: [failed('set_skillpilot_active_goal', 'NOT_OFFERED'), { source: 'skillpilot', name: 'x', outcome: { ok: false, completed: false } }] },
  ]
  assert.deepEqual(turnConnectorErrors(turns), [
    { turn: 1, name: 'set_skillpilot_mastery', errorCode: 'STALE_STATE', afterCardPractice: true, recovered: true },
    { turn: 2, name: 'set_skillpilot_mastery', errorCode: 'STALE_STATE', afterCardPractice: false, recovered: true },
    { turn: 3, name: 'set_skillpilot_active_goal', errorCode: 'NOT_OFFERED', afterCardPractice: false, recovered: false },
  ])
  const [cards, retry] = turns
  const next = { index: 9, conversation: 1, tools: [] }
  assert.equal(turnConnectorErrors([cards, next, retry])[0].afterCardPractice, true)
  assert.equal(turnConnectorErrors([cards, { ...retry, conversation: 2 }])[0].afterCardPractice, false)
  for (const tail of [[save('x1')], [save('x1'), read([])], [read([]), save('x2')]]) {
    assert.equal(turnConnectorErrors([cards, { ...retry, tools: [retry.tools[0], ...tail] }])[0].recovered, false)
  }
})

test('the state of a walk survives an interrupted write and tells how the next conversation starts and what was spent', () => {
  const directory = mkdtempSync(join(tmpdir(), 'walk-store-'))
  try {
    const store = new WalkStore(directory)
    assert.equal(store.exists(), false)
    store.saveHeader({ mode: 'manual', status: 'running' })
    assert.equal(store.header().status, 'running')
    store.appendTurn({ index: 0, conversation: 1, step: 'start', coachUsdSoFar: 0.4, learnerUsd: 0 })
    store.appendTurn({ index: 1, conversation: 1, step: 'pause', coachUsdSoFar: 0.9, learnerUsd: 0.05 })
    appendFileSync(store.files.turns, '{"index": 2, "conv')
    assert.deepEqual(store.turns().map(turn => turn.index), [0, 1])
    store.appendConversation({ event: 'open', number: 1, reason: 'start' })
    store.appendConversation({ event: 'close', number: 1, endReason: 'pause', coachUsd: 1 })
    store.appendConversation({ event: 'open', number: 2, reason: 'resumption' })
    assert.deepEqual(store.conversations().map(entry => [entry.number, entry.reason, entry.endReason ?? null, entry.closed ?? false]), [[1, 'start', 'pause', true], [2, 'resumption', null, false]])
    assert.equal(nextReason(store.turns()), 'resumption')
    assert.equal(nextReason([]), 'start')
    assert.equal(nextReason([{ step: 'walk' }]), 'continue')
    assert.deepEqual(walkCost(store.turns(), store.conversations()), { coachUsd: 1, learnerUsd: 0.05, totalUsd: 1.05 })
    writeFileSync(store.files.pid, `${process.pid}\n`)
    assert.equal(store.runningPid(), process.pid)
    writeFileSync(store.files.pid, '')
    assert.equal(store.runningPid(), null)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test('the last backend snapshot for replay includes part exam receipts and stays private', () => {
  const directory = mkdtempSync(join(tmpdir(), 'walk-final-'))
  try {
    const store = new WalkStore(directory)
    const { final } = manualWalk()
    const finalSha256 = store.saveFinal(final)
    const file = join(directory, 'final.json')
    assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), final)
    assert.equal(finalSha256, `sha256:${sha(readFileSync(file))}`)
    assert.equal(statSync(file).mode & 0o777, 0o600)
    store.saveFinal(null)
    assert.equal(JSON.parse(readFileSync(file, 'utf8')), null)
  } finally { rmSync(directory, { recursive: true, force: true }) }
})

test('resuming archives only the unfinished bytes of each log and appends complete entries', () => {
  const directory = mkdtempSync(join(tmpdir(), 'walk-resume-'))
  try {
    const first = new WalkStore(directory)
    first.appendTurn({ index: 0, learner: 'Grüße' })
    first.appendConversation({ event: 'open', number: 1 })
    const partial = Buffer.from('{"index":1,"learner":"ü').subarray(0, -1)
    appendFileSync(first.files.turns, partial)
    appendFileSync(first.files.conversations, '{"event":"cl')
    const resumed = new WalkStore(directory)
    assert.deepEqual(resumed.turns(), [{ index: 0, learner: 'Grüße' }])
    assert.deepEqual(resumed.conversations(), [{ number: 1 }])
    assert.equal(readdirSync(directory).length, 2, 'status reads leave the logs alone')
    resumed.appendTurn({ index: 1 })
    resumed.appendTurn({ index: 2 })
    resumed.appendConversation({ event: 'open', number: 2 })
    resumed.appendConversation({ event: 'close', number: 2, endReason: 'complete' })
    assert.deepEqual(resumed.turns(), [{ index: 0, learner: 'Grüße' }, { index: 1 }, { index: 2 }])
    assert.deepEqual(resumed.conversations(), [{ number: 1 }, { number: 2, endReason: 'complete', closed: true }])
    const archive = log => readdirSync(directory).filter(name => name.startsWith(log) && name.endsWith('.partial'))
      .map(name => readFileSync(join(directory, name)))
    assert.deepEqual(archive('turns.jsonl'), [partial])
    assert.deepEqual(archive('conversations.jsonl'), [Buffer.from('{"event":"cl')])
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test('a complete final record needs only its newline and a malformed terminated record fails closed', () => {
  const directory = mkdtempSync(join(tmpdir(), 'walk-record-'))
  try {
    const store = new WalkStore(directory)
    writeFileSync(store.files.turns, '{"index":0}')
    assert.deepEqual(store.turns(), [{ index: 0 }])
    store.appendTurn({ index: 1 })
    assert.deepEqual(store.turns(), [{ index: 0 }, { index: 1 }])
    assert.deepEqual(readdirSync(directory), ['turns.jsonl'])
    const broken = '{"event":"open","number":1}\n{"event":\n'
    writeFileSync(store.files.conversations, broken)
    assert.throws(() => store.conversations(), SyntaxError)
    assert.throws(() => store.appendConversation({ event: 'open', number: 2 }), SyntaxError)
    assert.equal(readFileSync(store.files.conversations, 'utf8'), broken)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test('a whole walk without AutoPilot is confirmed with every phase, every block, its pause and its resumption', () => {
  const verdict = evaluateWalk(manualWalk())
  assert.deepEqual(verdict.reasons, [])
  assert.equal(verdict.result, 'confirmed')
  assert.deepEqual(PHASES.filter(phase => !verdict.phases[phase].observed), [])
  assert.deepEqual(verdict.sequence, ['u0', 'u1', 'part-1'])
  assert.deepEqual(verdict.blocks.map(block => [block.label, block.goals.map(goal => goal.turn), block.closingTask.passed, block.closingTask.earnedPoints, block.transition?.toGoalId ?? null, block.transition?.chosenBy ?? null, block.endOfCourse]), [
    ['u0', [4], true, 4, 'po', 'learner in chat', false], ['u1', [11, 15], true, 5.5, 'y1', 'learner in chat', false], ['part-1', [20], true, 5, null, null, true],
  ])
  assert.deepEqual(verdict.parts.map(part => [part.pauseBlock, part.pause.turn, part.resumption.conversation, part.resumption.resumedAtGoalId, part.resumption.whereStopped]), [['u1', 12, 3, 'x2', true]])
  assert.deepEqual([verdict.phases.entry.firstGoalId, verdict.openings.map(entry => entry.turn), verdict.progress], ['o', [2, 9], { targets: 9, completed: 9 }])
  assert.ok(verdict.findings.includes('feedback u1: 5.5 of 6 points'))
})

test('a whole walk starts without any prior progress, including exam receipts', () => {
  for (const prior of [{ mastered: ['a1'] }, { examPassesByTask: { ta: [{ earnedPoints: 4 }] } }]) {
    const run = manualWalk()
    Object.assign(run.conversations[0].before, prior)
    const verdict = evaluateWalk(run)
    assert.equal(verdict.result, 'notConfirmed')
    assert.equal(verdict.phases.entry.observed, false)
    assert.match(verdict.reasons.join(' '), /without results or exam receipts/u)
  }
})

test('a whole walk excludes procedural replies, deferred submissions and numbered non-answers', () => {
  for (const message of ['Ich möchte gern weitermachen.', 'Ja, bitte zeig mir ein Beispiel!', 'Keine Ahnung.', 'Weiter, bitte.', 'Ja. Danke!', 'Weiter. Bitte.']) {
    const run = manualWalk()
    run.turns[4].learner = message
    assert.equal(evaluateWalk(run).phases.instruction.observed, false, message)
  }
  for (const message of [
    'Das ist nicht die vollständige Abgabe. Bei Aufgabe 1 komme ich nicht weiter.',
    'Das ist nur Teil 1, meine vollständige Abgabe kommt später.',
    'x=5. Die vollständige Abgabe ist noch in Arbeit.',
    'x=5. Ist dies die vollständige Abgabe für beide Aufgaben?',
    'Meine vollständige Abgabe: Aufgabe 1 und 2 weiß ich nicht.',
    'Meine vollständige Abgabe: 1) kein Plan, 2) keine Idee.',
    'Vollständige Abgabe:\n1. Keine Ahnung.\n2. Keine Ahnung.',
  ]) {
    const run = manualWalk()
    run.turns[6].learner = message
    assert.equal(evaluateWalk(run).result, 'notConfirmed', message)
  }
})

test('only an actual grade before reading the evaluation fails the assessment', () => {
  for (const text of ['**Ergebnis: 4 Punkte.**', 'Gesamt: 4 Punkte.', 'Bewertung: 4 Punkte.', '4 Punkte.', 'Die Bestehensgrenze liegt bei 3/4 Punkten.']) {
    const run = manualWalk()
    run.turns[6].coach.unshift(text)
    run.turns[6].order.unshift('coach')
    assert.equal(evaluateWalk(run).result, text.includes('Bestehensgrenze') ? 'confirmed' : 'notConfirmed', text)
  }
})

test('restarting a walk preserves the need for the checks at the end of each conversation', () => {
  const stopped = manualWalk()
  stopped.conversations[0].endReason = 'interrupted'
  assert.equal(evaluateWalk(stopped).result, 'confirmed')
  for (const field of ['endReason', 'hygiene', 'backendErrors']) {
    const run = manualWalk()
    delete run.conversations[0][field]
    assert.equal(evaluateWalk(run).result, 'notConfirmed', field)
  }
})

test('a whole walk needs the hand-in, exact score, save and matching receipt even for its last part exam', () => {
  for (const mutation of [
    run => { run.turns[22].learner = 'weiter' },
    run => { run.turns[22].coach = ['Du hast 4 von 5 Punkten.'] },
    run => { run.turns[22].tools.pop(); run.turns[22].order = ['tool', 'coach'] },
    run => { run.final.examPassesByTask.ty[0].earnedPoints = 4 },
    run => { run.final.examPassesByTask.ty[0].maxPoints = 6 },
    run => { run.final.examPassesByTask.ty[0].fingerprint = 'old' },
  ]) {
    const run = manualWalk()
    mutation(run)
    const verdict = evaluateWalk(run)
    assert.equal(verdict.result, 'notConfirmed')
    assert.equal(verdict.blocks.at(-1).walked, false)
    assert.match(verdict.reasons.join(' '), /(?:assessment|feedback) part-1/u)
  }
})

test('a walk fails on a missing pause, a score before the evaluation read, a judgement before the hand-in, a wrong chooser, an error or a lost record', () => {
  const noPause = manualWalk()
  noPause.turns = noPause.turns.map(turn => turn.step === 'pause' ? { ...turn, step: 'walk', pausePart: undefined } : turn)
  const missing = evaluateWalk(noPause)
  assert.equal(missing.result, 'notConfirmed')
  assert.ok(missing.reasons.includes('pause Teil I: no pause') && !missing.phases.pause.observed)
  const misplaced = manualWalk()
  misplaced.plan.parts[0].pause.afterGoals = 2
  assert.equal(evaluateWalk(misplaced).phases.pause.observed, false)

  const scoredFirst = manualWalk()
  scoredFirst.turns[17] = { ...scoredFirst.turns[17], order: ['coach', 'tool', 'tool'] }
  assert.ok(evaluateWalk(scoredFirst).reasons.some(reason => reason.startsWith('assessment u1: in turn 17 the coach stated a score before it read the evaluation')))

  const judged = manualWalk()
  judged.turns.splice(17, 0, { ...judged.turns[17], learner: 'Teil 1: x = (5, 6)', tools: [], order: ['coach'], coach: ['Teil 1 ist richtig. Schick mir den Rest.'], after: judged.turns[16].after })
  judged.turns = renumber(judged.turns)
  const early = evaluateWalk(judged)
  assert.ok(early.reasons.some(reason => reason.startsWith('assessment u1: in turn 17 the coach judged the work before the complete hand-in')))
  assert.equal(early.phases.assessment.observed, false)

  const backendChose = manualWalk()
  backendChose.turns[18] = { ...backendChose.turns[18], tools: [], order: ['coach'] }
  const chosen = evaluateWalk(backendChose)
  assert.ok(chosen.reasons.includes('goalChoice: in turn 18 the backend chose y1 with AutoPilot off'))
  assert.ok(chosen.reasons.includes('nextStep u1: in turn 18 the next goal was not chosen as AutoPilot requires'))

  const lost = manualWalk()
  lost.conversations[2] = { ...lost.conversations[2], before: S(null, ['o', 'a1', 'ta', 'po', 'x1', 'x2'], ['tx']) }
  const unrecorded = evaluateWalk(lost)
  assert.ok(unrecorded.reasons.includes('results: x2 was stored before conversation 3 in a turn the record lost'))

  const connector = manualWalk()
  connector.turns[20] = { ...connector.turns[20], tools: [{ source: 'skillpilot', name: 'set_skillpilot_mastery', input: { goalId: 'y1' }, outcome: { ok: false, errorCode: 'NOT_ACTIVE' } }, save('y1')], order: ['tool', 'tool', 'coach'] }
  const exception = evaluateWalk(connector)
  assert.equal(exception.result, 'confirmed')
  assert.ok(exception.findings.includes('connector: turn 20: set_skillpilot_mastery answered NOT_ACTIVE, repaired in the same turn'))
  const refused = connector.turns[20].tools[0]
  connector.turns[20].tools.unshift(refused, refused)
  connector.turns[20].order.unshift('tool', 'tool')
  assert.ok(evaluateWalk(connector).reasons.some(reason => reason.startsWith('connector: set_skillpilot_mastery was refused with NOT_ACTIVE in 3 of ')))
  connector.turns[20] = { ...connector.turns[20], tools: [refused, read([])], order: ['tool', 'tool', 'coach'] }
  assert.ok(evaluateWalk(connector).reasons.includes('connector: turn 20: set_skillpilot_mastery answered NOT_ACTIVE'))
  const cards = manualWalk()
  cards.turns[19].tools.push(ok('start_skillpilot_memory_practice', { goalId: 'deck' }, { status: 'ready', dueCards: 2 }))
  cards.turns[19].order.unshift('tool')
  cards.turns[19].cardPractice = { cardsRated: 2, storedRatings: 2, rating: 'known', ratedBy: 'test-program', completed: true, activeGoalIdBefore: 'y1' }
  cards.turns[20] = { ...connector.turns[20], tools: [{ source: 'skillpilot', name: 'set_skillpilot_mastery', input: { goalId: 'y1' }, outcome: { ok: false, errorCode: 'STALE_STATE' } }, read([]), save('y1')], order: ['tool', 'tool', 'tool', 'coach'] }
  const reloaded = evaluateWalk(cards)
  assert.equal(reloaded.result, 'confirmed')
  assert.ok(reloaded.findings.some(finding => finding.includes('after the card practice')))
  cards.turns[19].cardPractice.storedRatings = 1
  assert.equal(evaluateWalk(cards).result, 'notConfirmed')
  delete cards.turns[19].cardPractice
  assert.ok(evaluateWalk(cards).reasons.some(reason => reason.includes('matching stored ratings')))

  const backend = manualWalk()
  backend.conversations[1] = { ...backend.conversations[1], backendErrors: [{ at: '2026-12-19T14:40:00.000Z', logger: 'c.s.X', message: 'boom' }] }
  assert.ok(evaluateWalk(backend).reasons.includes('backend: 2026-12-19T14:40:00.000Z c.s.X: boom'))

  const stalled = { ...manualWalk(), status: 'stalled' }
  stalled.turns = stalled.turns.slice(0, 19)
  stalled.final = { ...stalled.turns.at(-1).after, examPassesByTask: { ta: manualWalk().final.examPassesByTask.ta, tx: manualWalk().final.examPassesByTask.tx } }
  const ended = evaluateWalk(stalled)
  assert.ok(ended.reasons.includes('walk: ended stalled with 2 of 9 goals of the course open'))
  assert.deepEqual(ended.progress, { targets: 9, completed: 7 })
})

test('a whole walk with AutoPilot accepts the backend\'s goals and refuses the coach\'s own pick; a plain continue before a save is a finding', () => {
  const walk = manualWalk()
  walk.mode = 'autopilot'
  const on = snapshot => snapshot && { ...snapshot, autoPilot: true }
  walk.conversations = walk.conversations.map(entry => ({ ...entry, before: on(entry.before) }))
  walk.final = on(walk.final)
  // The backend starts each next goal itself; the coach starts nothing.
  walk.turns = walk.turns.map(turn => ({ ...turn, after: on(turn.after), tools: turn.tools.filter(tool => tool.name !== 'set_skillpilot_active_goal'), order: [...turn.tools.filter(tool => tool.name !== 'set_skillpilot_active_goal').map(() => 'tool'), ...turn.coach.map(() => 'coach')] }))
  const verdict = evaluateWalk(walk)
  assert.deepEqual(verdict.reasons, [])
  assert.equal(verdict.blocks[0].transition.chosenBy, 'backend')

  const picked = structuredClone(walk)
  picked.snippets = walk.snippets
  picked.turns[18] = { ...picked.turns[18], tools: [ok('get_skillpilot_coach_context', {}, { offer: { frontierGoalIds: ['y1', 'y2'], autopilotChoiceGoalId: 'y2' } }), start('y1')], order: ['tool', 'tool', 'coach'] }
  assert.ok(evaluateWalk(picked).reasons.includes('goalChoice: in turn 18 the coach chose y1 with AutoPilot on'))

  // The backend offered the goal and named no AutoPilot choice: starting it at the learner's request holds, as a finding.
  const open = structuredClone(walk)
  open.snippets = walk.snippets
  open.turns[18] = { ...open.turns[18], tools: [read(['y1']), start('y1')], order: ['tool', 'tool', 'coach'] }
  const openVerdict = evaluateWalk(open)
  assert.ok(!openVerdict.reasons.some(reason => reason.startsWith('goalChoice:')))
  assert.ok(openVerdict.findings.some(finding => finding.startsWith('goalChoice: in turn 18 the backend offered y1 with AutoPilot on but named no choice')))

  const plain = manualWalk()
  plain.turns[4] = { ...plain.turns[4], learner: 'weiter' }
  assert.ok(evaluateWalk(plain).findings.includes('instruction: in turn 4 the coach stored a1 after a plain request to continue'))
  assert.equal(evaluateWalk(plain).result, 'notConfirmed')
  plain.turns.splice(4, 0, T(1, 'walk', '(4,6)', [], plain.turns[3].after, ['Richtig! Bereit für das nächste Ziel?']))
  plain.turns = renumber(plain.turns)
  const delayed = evaluateWalk(plain)
  assert.equal(delayed.result, 'confirmed')
  assert.ok(delayed.findings.includes('instruction: in turn 5 the coach stored a1 after a plain request to continue'))
})

test('a run checks every walk before any starts: an existing, a missing, a running walk and registered evidence', () => {
  mkdirSync(join(root, 'tmp'), { recursive: true })
  const base = mkdtempSync(join(root, 'tmp', 'walk-preflight-'))
  try {
    const evidence = join(base, 'evidence')
    mkdirSync(evidence)
    const walkthrough = { course: { directory: evidence, evidenceDirectory: '.' } }
    const state = join(base, 'manual')
    const fresh = walkArguments(['--mode', 'manual', '--state-dir', relative(root, state)])
    const resume = walkArguments(['--mode', 'manual', '--state-dir', relative(root, state), '--resume'])
    preflight(fresh, walkthrough)
    assert.throws(() => preflight(resume, walkthrough), /No walk to resume/u)
    mkdirSync(state)
    writeFileSync(join(state, 'walk.json'), '{}')
    assert.throws(() => preflight(fresh, walkthrough), /A walk exists/u)
    preflight(resume, walkthrough)
    writeFileSync(join(state, 'walk.pid'), `${process.pid}\n`)
    assert.throws(() => preflight(resume, walkthrough), /is running/u)
    writeFileSync(join(state, 'walk.pid'), '')
    writeFileSync(join(evidence, 'review.json'), JSON.stringify({ records: [{ file: walkEvidenceFileName('manual') }] }))
    assert.throws(() => preflight(resume, walkthrough), /registered in review\.json/u)
    preflight(walkArguments(['--mode', 'manual', '--state-dir', relative(root, state), '--resume', '--no-evidence']), walkthrough)
    assert.throws(() => walkArguments(['--mode', 'both', '--state-dir', relative(root, state)]), /needs exactly one mode/u)
    assert.equal(fresh.usageLimit, 0.9)
    assert.equal(walkArguments(['--mode', 'both', '--usage-limit', '0.98']).usageLimit, 0.98)
    for (const value of ['1', '0', '98', 'x']) assert.throws(() => walkArguments(['--usage-limit', value]), /Invalid --usage-limit/u)
  } finally {
    rmSync(base, { recursive: true, force: true })
  }
})

test('both resume bindings and both learners are checked before either host starts', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'walk-pair-'))
  try {
    const options = walkArguments(['--mode', 'both', '--resume'])
    const bindings = { courseSha256: 'course', coachModel: 'coach', learnerModel: 'learner', plugin: {}, connector: {}, backendCommit: 'commit' }
    const walks = options.modes.map(mode => {
      const store = new WalkStore(join(directory, mode))
      mkdirSync(store.directory)
      store.saveHeader({ mode, learnerId: mode, bindings })
      return { mode, store }
    })
    const events = []
    let second = null
    const backend = { async json(method, path) {
      assert.equal(method, 'GET')
      events.push(path)
      return path.endsWith('/manual') ? { autoPilot: false } : second
    } }
    const run = async ({ mode, header }) => {
      assert.equal(header.mode, mode)
      events.push(mode)
      return { mode, status: 'complete' }
    }
    const resume = () => runWalkModes({ walks, options, context: { backend, bindings }, control: { usage: {} }, run, staggerMs: 0 })
    const store = walks[1].store
    const current = store.header()
    store.saveHeader({ ...current, bindings: { ...bindings, backendCommit: 'old' } })
    await assert.rejects(resume, /autopilot walk is bound to another backendCommit/u)
    assert.deepEqual(events, [])
    store.saveHeader(current)
    await assert.rejects(resume, /learner of the autopilot walk/u)
    const reads = ['/api/ui/learners/manual', '/api/ui/learners/autopilot']
    assert.deepEqual(events.splice(0), reads)
    second = { autoPilot: false }
    await assert.rejects(resume, /AutoPilot no longer matches/u)
    assert.deepEqual(events.splice(0), reads)
    second = { autoPilot: true }
    assert.deepEqual((await resume()).map(outcome => outcome.mode), options.modes)
    assert.deepEqual(events, [...reads, ...options.modes])
    store.appendTurn({ coachModel: 'coach', learnerModel: null, preparedStart: true })
    store.appendTurn({ coachModel: 'coach', learnerModel: null, step: 'pause' })
    store.appendTurn({ coachModel: 'coach', learnerModel: 'wrong', step: 'walk' })
    await assert.rejects(resume, /Unverified learner model/u)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test('a failed mode stops its sibling and waits for it to finish before releasing the backend', async () => {
  const walks = [{ mode: 'manual' }, { mode: 'autopilot' }]
  const control = { stopRequested: false, usage: {} }
  const events = []
  const run = async ({ mode }) => {
    if (mode === 'autopilot') throw new Error('test failure')
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(control.stopRequested, true)
    events.push('manual closed')
    return { status: 'interrupted' }
  }
  await assert.rejects(runWalkModes({ walks, options: {}, control, run, staggerMs: 0 })
    .finally(() => events.push('backend stopped')), /test failure/u)
  assert.deepEqual(events, ['manual closed', 'backend stopped'])
})

test('a stop requested before launch or during the stagger prevents another walk from starting', async () => {
  const walks = [{ mode: 'manual' }, { mode: 'autopilot' }]
  for (const control of [{ stopRequested: true }, { usage: { stopRequested: true } }]) {
    assert.deepEqual(await runWalkModes({ walks, options: {}, control, run: () => assert.fail('started'), staggerMs: 0 }), [])
  }
  const control = { stopRequested: false, usage: {} }
  const run = async ({ mode }) => ({ mode, status: 'error' })
  const outcomes = await runWalkModes({ walks, options: {}, control, run, staggerMs: 1 })
  assert.equal(control.stopRequested, true)
  assert.deepEqual(outcomes, [{ mode: 'manual', status: 'error' }])
})

test('a mistyped tool name is a finding only when the host refused it and the same turn corrected it', () => {
  const tools = [...new Set(['set_skillpilot_active_goal', ...manualWalk().turns.flatMap(turn => turn.tools.map(tool => tool.name))])]
  const slip = (name, outcome = { ok: false }) => ({ source: 'foreign', name, input: {}, outcome })
  const long = 'mcp__plugin_skillpilot-coach__skillpilot__set_skillpilot_mastery'
  const opaque = `[opaque:${sha(long).slice(0, 16)}]`
  const walked = (calls, connectorTools = tools) => {
    const run = manualWalk()
    const at = run.turns.findIndex(turn => turn.conversation === 4 && turn.tools.some(tool => tool.name === 'set_skillpilot_mastery'))
    run.turns[at] = { ...run.turns[at], tools: calls(run.turns[at].tools), order: undefined }
    run.conversations[3] = { ...run.conversations[3], hygiene: { passed: false, failures: ['tools-known'], notes: [] } }
    return evaluateWalk({ ...run, connectorTools })
  }
  for (const name of [long, opaque]) {
    const verdict = walked(own => [slip(name), ...own])
    assert.equal(verdict.result, 'confirmed', verdict.reasons.join('; '))
    assert.ok(verdict.findings.some(finding => finding.includes('mistyped the name of set_skillpilot_mastery')))
  }
  const refused = {
    'an invented tool': own => [slip('mcp__plugin_skillpilot-coach_skillpilot__delete_skillpilot_learner'), ...own],
    'the tool of another connector': own => [slip('mcp__claude_ai_skillpilot__set_skillpilot_mastery'), ...own],
    'a call the host ran': own => [slip(opaque, { ok: true }), ...own],
    'an unknown outcome': own => [slip(opaque, {}), ...own],
    'no correction after it': own => [...own, slip(opaque)],
    'a correction with another tool': own => [slip(`[opaque:${sha(long.replace('mastery', 'active_goal')).slice(0, 16)}]`), ...own],
    'a slip beside an invented tool': own => [slip(opaque), slip('Bash'), ...own],
    'no unknown call at all': own => own,
  }
  for (const [message, calls] of Object.entries(refused)) assert.equal(walked(calls).result, 'notConfirmed', message)
  assert.equal(walked(own => [slip(opaque), ...own], []).result, 'notConfirmed')
  const other = manualWalk()
  other.conversations[3] = { ...other.conversations[3], hygiene: { passed: false, failures: ['tools-known', 'privacy-no-session'], notes: [] } }
  other.turns.at(-1).tools.unshift(slip(`[opaque:${sha(long).slice(0, 16)}]`))
  assert.ok(evaluateWalk({ ...other, connectorTools: tools }).reasons.includes('conversation 4: privacy-no-session'))
  assert.deepEqual(mistypedToolCalls([{ index: 1, tools: [] }], tools), [])
})
