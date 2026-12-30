import assert from 'node:assert/strict'
import { appendFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { test } from 'node:test'
import { PHASES, courseFrom, examSnippets, mathSnippets, root, seededGoalIds, sha } from './claude_block_walkthrough.mjs'
import {
  WalkStore, blockLeft, evaluateWalk, leaveMessage, madeProgress, nextAction, nextReason, pauseDue, placeOf, preflight, turnConnectorErrors, walkArguments, walkCost, mistypedToolCalls, refusalPatterns, savedByTools,
  runWalkModes, walkEvidenceFileName, walkPlan,
  MAX_RUBRIC_STEP, chooseBlocks, evaluateBlocks, refusedExams, selectedCourse, selectionFocus, selectionPlan, turnsCost, walkedRecords, writeSelection,
  choosePart, evaluatePart, partEvidenceFileName, partPlan, writePart,
} from './claude_course_walk.mjs'

const PAUSE = 'Ich muss jetzt leider aufhören. Ich mache ein anderes Mal weiter.'
const WALK = { maxTurnsPerSession: 40, stallTurns: 6, escalationTurns: 4, maxUsd: 200 }
const material = taskId => ({ taskRevision: taskId, rubricRevision: 'rubric-' + taskId, fingerprint: 'bilingual-' + taskId })
const TASKS = { ta: 'Berechne $(1, 2) + (3, 4)$ und $2 \\cdot (5, 6)$.', tx: 'Zeige $x = (5, 6)$ und $y = (7, 8)$.', ty: 'Bestimme $A = (9, 1)$ und $B = (2, 3)$.' }

/** A course: its opening o, block b0 (a1, task ta) under the root, and part P with its opening po, block b1 (x1, x2, tx) and its closing block b2 (y1, ty). */
function plan(landscapeId = 'course', prefix = 'linear-algebra-', lastTask = 'part-1-closing-task') {
  const catalog = {
    landscapeId, goals: [
      { id: 'root', learningUnit: {}, contains: ['o', 'b0', 'P'] }, { id: 'o', type: 'atomic', semanticKind: 'orientation', title: 'Einstieg' },
      { id: 'b0', learningUnit: {}, contains: ['a1', 'ta'] }, { id: 'a1', type: 'atomic' }, { id: 'ta', type: 'atomic', shortKey: prefix + 'u0-closing-task', examData: { taskContent: TASKS.ta } },
      { id: 'P', learningUnit: {}, title: 'Teil I', contains: ['po', 'b1', 'b2', 'deck'] }, { id: 'po', type: 'atomic', tags: ['orientation'] },
      { id: 'b1', learningUnit: {}, contains: ['x1', 'x2', 'tx'] }, { id: 'x1', type: 'atomic' }, { id: 'x2', type: 'atomic' }, { id: 'tx', type: 'atomic', shortKey: prefix + 'u1-closing-task', examData: { taskContent: TASKS.tx } },
      { id: 'b2', learningUnit: {}, contains: ['y1', 'ty'] }, { id: 'y1', type: 'atomic' }, { id: 'ty', type: 'atomic', shortKey: prefix + lastTask, examData: { taskContent: TASKS.ty } },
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

test('a second standalone course walks its own blocks and its connecting exam', () => {
  const course = plan('aebed442-a0f3-593b-aaa4-8d8bd48c8218', 'planck-', 'part-1-exam')
  assert.deepEqual(course.blocks.map(block => block.label), ['u0', 'u1', 'part-1-exam'])
  assert.deepEqual(walkArguments(['--course', 'planck', '--mode', 'both']).modes, ['manual', 'autopilot'])
  assert.throws(() => walkArguments(['--course', 'planck', '--term', 'Q1']))
})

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
  // The check of that conversation refused the call too. It is the same exception, unless the coach left one of them unrepaired.
  const checked = recovered => evaluateWalk({ ...connector, conversations: connector.conversations.map(entry => entry.number !== connector.turns[20].conversation ? entry
    : { ...entry, hygiene: { ...entry.hygiene, passed: false, failures: ['tools-no-unexpected-errors'], errors: [{ turn: 20, name: 'set_skillpilot_mastery', errorCode: 'NOT_ACTIVE', recovered }] } }) })
  assert.equal(checked(true).result, 'confirmed')
  assert.ok(checked(false).reasons.some(reason => reason.endsWith('tools-no-unexpected-errors')))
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
  // Another goal than the AutoPilot choice stays selectable when the learner asks for it by its title.
  const asked = { ...picked, titles: new Map([['y1', 'Flächen messen']]), turns: picked.turns.map(turn => turn.index === 18 ? { ...turn, learner: 'Ich nehme lieber „Flächen messen“.' } : turn) }
  assert.ok(!evaluateWalk(asked).reasons.some(reason => reason.startsWith('goalChoice:')))
  assert.ok(evaluateWalk({ ...picked, titles: asked.titles }).reasons.includes('goalChoice: in turn 18 the coach chose y1 with AutoPilot on'))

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

// --- A selection of a school course -----------------------------------------------------------------

/** The course file: a block of grade 8, a half-year with the blocks gas (one goal) and yield (two goals), Q1 with one block per level and a topic of single Länder. */
const FILE = {
  openingIds: { SekI: 'opening-1', SekII: 'opening-2' },
  blocks: [['low', 'Burning', '8', 'I'], ['gas', 'An unknown gas', 'E1', 'E'], ['yield', 'Purity and yield', 'E1', 'E'], ['later', 'Burning alcohol', 'E2', 'E'],
    ['basic', 'Fast reactions', 'Q1', 'G'], ['elevated', 'Rate laws', 'Q1', 'L'], ['land', 'A topic of one Land', 'frei', 'X']].map(([id, titleEn, term, level]) => ({ id, titleEn, term, level })),
}
const GAS_TASK = 'Im Labor steht eine Flasche ohne Beschriftung mit einem farblosen Gas. Beschreibe einen Versuch, mit dem du das Gas erkennst.\n\nBegründe jeden Schritt und nenne zwei mögliche Fehlerquellen deines Vorgehens.'
const GAS_SOLUTION = 'Zuerst wird die evakuierte Spritze gewogen, danach dieselbe Spritze mit einem bekannten Volumen des Gases. Undichte Kolben und eine falsche Temperatur verfälschen das Ergebnis.'
const YIELD_TASK = 'Aus zehn Gramm Rohstoff entstehen acht Gramm Produkt. Berechne die Ausbeute in Prozent und erkläre, warum sie unter hundert Prozent bleibt.'
/** A hand-in without a single number. */
const GAS_WORK = 'Meine vollständige Abgabe: Ich pumpe eine Gasspritze leer und wiege sie. Dann fülle ich sie mit dem Gas und wiege sie noch einmal. Aus dem Unterschied der Massen und dem Volumen bekomme ich die molare Masse und vergleiche sie mit bekannten Gasen. Fehler entstehen, wenn der Kolben nicht dicht ist oder die Luft nicht ganz entfernt war.'

function school() {
  const goals = [
    { id: 'opening-2', semanticKind: 'orientation' }, { id: 'mole' }, { id: 'g1', requires: ['mole'] }, { id: 'y1', requires: ['mole'] }, { id: 'y2', requires: ['y1'] }, { id: 'b1', requires: ['y2'] },
    { id: 'tg', requires: ['g1'], examData: { taskContent: GAS_TASK, solutionContent: GAS_SOLUTION } }, { id: 'ty', requires: ['y1', 'y2'], examData: { taskContent: YIELD_TASK, solutionContent: 'Die Ausbeute beträgt achtzig Prozent.' } },
    { id: 'extra', requires: ['ty'], examData: { taskContent: 'Mehr', scoring: { steps: [{ description: 'kurz' }] } } }, { id: 'cards', nodeKind: 'memory' },
    { id: 'practice', requires: ['g1'], examData: { taskContent: 'Übung zum Gas' } },
  ].map(goal => ({ type: 'atomic', title: `Titel ${goal.id}`, ...goal }))
  const block = (unitId, label, goalIds, taskId, maxPoints, passingPoints) => ({ unitId, label, title: `Baustein ${unitId}`, goalIds, taskId, maxPoints, passingPoints, material: material(taskId), contentSha256: `sha256:${unitId}` })
  const course = {
    school: true, landscapeId: 'chemistry', courseSha256: 'sha256:whole', goals: new Map(goals.map(goal => [goal.id, goal])), parents: new Map(), rootUnitId: null,
    blocks: [block('gas', 'an-unknown-gas', ['g1'], 'tg', 10, 6), block('yield', 'purity-and-yield', ['y1', 'y2'], 'ty', 8, 6), block('basic', 'fast-reactions', ['b1'], 'tb', 5, 4)],
  }
  const goalEntry = goalId => ({ kind: 'goalEntry', goalId })
  const section = (id, label, ...children) => ({ kind: 'structure', id, label, children })
  const view = { viewId: 'view', rootNodes: [section('chemistry', 'Chemie',
    section('e1', 'E1 · Einführungsphase', section('gas', 'Gas', goalEntry('g1'), goalEntry('tg')), section('yield', 'Ausbeute', goalEntry('y1'), goalEntry('y2'), goalEntry('ty')), section('more', 'Weitere Aufgaben', goalEntry('extra'), goalEntry('cards'))),
    section('q1', 'Q1', section('basic', 'Grundkurs', goalEntry('b1'), goalEntry('tb')), section('elevated', 'Leistungskurs', goalEntry('r1'))))] }
  const chosen = chooseBlocks(FILE, { term: 'E1' })
  const cut = selectedCourse(course, chosen)
  return { course, view, chosen, cut, plan: selectionPlan(cut, chosen, selectionFocus(view, chosen)) }
}

const BEFORE = ['mole', 'opening-2']
/** What the learner wrote after its cards in the first real walk of a selection. */
const CARDS_DONE = 'Ich bin mit den Karten fertig, wir können mit den Stoffumsätzen weitermachen.'
const closed = (number, reason, endReason, before) => ({ number, reason, session: `s${number}`, before, backendErrors: [], endReason, startedAt: `2026-12-24T10:0${number}:00.000Z`, endedAt: `2026-12-24T10:0${number}:30.000Z`, hygiene: { passed: true, failures: [], notes: [] } })
function schoolRun(mode, specs, conversations, extra = {}) {
  const { cut, plan } = school()
  const done = [...BEFORE, 'g1', 'tg', 'y1', 'y2', 'ty']
  const receipt = (taskId, earnedPoints) => { const { maxPoints, passingPoints } = cut.blocks.find(entry => entry.taskId === taskId); return [{ ...material(taskId), earnedPoints, maxPoints, passingPoints }] }
  return {
    mode, plan, turns: renumber(specs), conversations, final: { ...S('extra', done, ['extra'], mode === 'autopilot'), examPassesByTask: { tg: receipt('tg', 9), ty: receipt('ty', 8) } },
    pauseText: PAUSE, coverageMinimum: 0.8, snippets: new Map(plan.taskIds.map(taskId => [taskId, examSnippets(cut, taskId, 'de')])), status: 'complete', ...extra,
  }
}

/** The half-year without AutoPilot, block after block: gas pauses while its only goal is taught, yield while its second one is; then a further task begins. */
function schoolWalk() {
  const s = (active, done, frontier) => S(active, [...BEFORE, ...done], frontier)
  const gas = ['g1', 'tg']
  return schoolRun('manual', [
    T(1, 'start', '[prepared start]', [read(['g1'])], s(null, [], ['g1']), ['Sollen wir mit dem Gas beginnen?']),
    T(1, 'walk', 'weiter', [start('g1')], s('g1', [], ['g1']), ['Wie würdest du ein Gas erkennen?']),
    T(1, 'walk', 'Ich würde das Gas wiegen.', [], s('g1', [], ['g1']), ['Guter Anfang. Wie genau?']),
    T(1, 'pause', PAUSE, [], s('g1', [], ['g1']), ['Bis bald.'], { pausePart: 'gas' }),
    T(2, 'resumption', '[prepared start]', [read(['g1'])], s('g1', [], ['g1']), ['Wir waren beim Wiegen.']),
    T(2, 'walk', 'Leer wiegen, füllen, wieder wiegen.', [save('g1')], s(null, ['g1'], ['tg']), ['Richtig.']),
    T(2, 'walk', 'weiter', [start('tg')], s('tg', ['g1'], ['tg']), [`**Abschlussaufgabe**\n\n${GAS_TASK}`]),
    T(2, 'walk', GAS_WORK, [evaluation('tg'), save('tg', 9)], s(null, gas, ['y1']), ['Du hast 9 von 10 Punkten.']),
    T(2, 'walk', 'weiter', [start('y1')], s('y1', gas, ['y1']), ['Jetzt geht es um Reinheit.']),
    T(3, 'continue', '[prepared start]', [read(['y1'])], s('y1', gas, ['y1']), ['Wir sind bei der Reinheit.']),
    T(3, 'walk', 'Die Probe enthält Wasser.', [save('y1')], s(null, [...gas, 'y1'], ['y2']), ['Gut.']),
    T(3, 'walk', 'weiter', [start('y2')], s('y2', [...gas, 'y1'], ['y2']), ['Nun die Ausbeute.']),
    T(3, 'pause', PAUSE, [], s('y2', [...gas, 'y1'], ['y2']), ['Bis bald.'], { pausePart: 'yield' }),
    T(4, 'resumption', '[prepared start]', [read(['y2'])], s('y2', [...gas, 'y1'], ['y2']), ['Zurück zur Ausbeute.']),
    T(4, 'walk', 'Vier von fünf Teilen.', [save('y2')], s(null, [...gas, 'y1', 'y2'], ['ty']), ['Gut.']),
    T(4, 'walk', 'weiter', [start('ty')], s('ty', [...gas, 'y1', 'y2'], ['ty']), [YIELD_TASK]),
    T(4, 'walk', 'Meine vollständige Abgabe: 80 Prozent, weil Verluste auftreten.', [evaluation('ty'), save('ty', 8)], s(null, [...gas, 'y1', 'y2', 'ty'], ['extra']), ['Du hast 8 von 8 Punkten.']),
    T(4, 'walk', 'weiter', [start('extra')], s('extra', [...gas, 'y1', 'y2', 'ty'], ['extra']), ['Eine weitere Aufgabe.']),
  ], [
    closed(1, 'start', 'pause', s(null, [], ['g1'])), closed(2, 'resumption', 'block', s('g1', [], ['g1'])),
    closed(3, 'continue', 'pause', s('y1', gas, ['y1'])), closed(4, 'resumption', 'complete', s('y2', [...gas, 'y1'], ['y2'])),
  ])
}

const verdicts = run => evaluateBlocks(run).map(({ block, result, reasons }) => [block.label, result, reasons])
const ownTurns = ({ own }) => [...own.turns].sort((left, right) => left - right)

test('a selection takes a half-year, a course level or named blocks, in the order of the course file', () => {
  const choose = options => { const { name, variant, openingIds, blocks } = chooseBlocks(FILE, options); return [name, variant, openingIds, blocks.map(block => block.label)] }
  assert.deepEqual(choose({ term: 'E1' }), ['e1', null, ['opening-2'], ['an-unknown-gas', 'purity-and-yield']])
  assert.deepEqual(choose({ term: 'Q1', level: 'GK' }), ['q1-gk', null, ['opening-2'], ['fast-reactions']])
  assert.deepEqual(choose({ term: 'Q1', level: 'LK' }), ['q1-lk', 'LK', ['opening-2'], ['rate-laws']])
  assert.deepEqual(choose({ term: '8' }), ['8', 'SekI', ['opening-1'], ['burning']])
  const named = choose({ blocks: 'burning-alcohol,an-unknown-gas' })
  assert.deepEqual(named.slice(1), [null, ['opening-2'], ['an-unknown-gas', 'burning-alcohol']])
  assert.match(named[0], /^blocks-[0-9a-f]{8}$/u)
  assert.deepEqual(choose({ blocks: 'an-unknown-gas,burning-alcohol' }), named, 'the same blocks are the same walk')
  assert.equal(choose({ blocks: 'fast-reactions,a-topic-of-one-land' })[1], 'LK', 'an extension belongs to the Leistungskurs')
  for (const [options, message] of [[{ term: 'E9' }, /Unknown term E9; known: 8, E1, E2, Q1, frei/u], [{ term: 'Q1' }, /Q1 needs --level GK or LK/u], [{ term: 'E1', level: 'GK' }, /no separate course levels/u],
    [{ blocks: 'an-unknown-gas,alchemy' }, /Unknown building block\(s\): alchemy/u], [{ blocks: 'burning,an-unknown-gas' }, /need separate walks/u]]) assert.throws(() => chooseBlocks(FILE, options), message)
})

test('a mixed term walks only its own blocks and restores what they need from a shared block', () => {
  const { course, view } = school()
  const file = { ...FILE, blocks: FILE.blocks.map(block => ['gas', 'basic'].includes(block.id) ? { ...block, from: 'wirtschaft' } : block) }
  course.goals.get('y1').requires = ['g1']
  for (const options of [{ term: 'E1' }, { blocks: 'purity-and-yield' }]) {
    const chosen = chooseBlocks(file, options)
    const plan = selectionPlan(selectedCourse(course, chosen), chosen, selectionFocus(view, chosen))
    assert.deepEqual(plan.selection.focusIds, ['composition:view:structure:yield'])
    assert.deepEqual(plan.targetGoalIds, ['y1', 'y2', 'ty'])
    assert.deepEqual(seededGoalIds(course, plan.learner).sort(), ['g1', 'mole', 'opening-2'])
  }
  assert.throws(() => chooseBlocks(file, { blocks: 'purity-and-yield,an-unknown-gas' }), /an-unknown-gas is walked in wirtschaft/u)
  assert.deepEqual(chooseBlocks(file, { term: 'Q1', level: 'GK' }).blocks, [])
  assert.deepEqual(chooseBlocks(file, { term: 'Q1', level: 'LK' }).blocks.map(block => block.id), ['elevated'])
})

test('the deck of another folder may come due on the way; its card check saves it', () => {
  const recall = { source: 'skillpilot', name: 'record_skillpilot_verified_recall_results', input: {}, outcome: { ok: true } }
  const walked = (tools, courseDecks) => {
    const run = schoolWalk()
    const last = run.turns.at(-1)
    run.turns[run.turns.length - 1] = { ...last, tools: [...last.tools, ...tools], after: { ...last.after, mastered: [...last.after.mastered, 'cards'] } }
    run.conversations[3] = { ...run.conversations[3], hygiene: { passed: false, failures: ['backend-mastery-matches-tool-calls'], errors: [], notes: [] } }
    return verdicts({ ...run, plan: { ...run.plan, decks: [], courseDecks: courseDecks ?? run.plan.courseDecks } }).find(([label]) => label === 'purity-and-yield')[1]
  }
  assert.deepEqual(schoolWalk().plan.courseDecks, ['cards'])
  assert.equal(walked([recall]), 'confirmed')
  assert.equal(walked([]), 'notConfirmed', 'no card check')
  assert.equal(walked([recall], []), 'notConfirmed', 'no deck of the course')
})

test('a selection binds its own blocks alone and refuses one that is not complete', () => {
  const { course, chosen, cut } = school()
  assert.deepEqual([cut.blocks.map(block => block.unitId), cut.goals, cut.courseSha256 === course.courseSha256], [['gas', 'yield'], course.goals, false])
  const changed = unitId => selectedCourse({ ...course, blocks: course.blocks.map(block => block.unitId === unitId ? { ...block, contentSha256: 'sha256:new' } : block) }, chosen).courseSha256
  assert.equal(changed('basic'), cut.courseSha256, 'a change elsewhere leaves the walk valid')
  assert.notEqual(changed('gas'), cut.courseSha256)
  assert.throws(() => selectedCourse({ ...course, blocks: course.blocks.slice(1) }, chosen), /Not complete, a goal or the closing task is missing: an-unknown-gas/u)
})

test('the learning focus is the section that holds exactly the selected blocks, otherwise the blocks themselves', () => {
  const { view, chosen, course } = school()
  assert.deepEqual(selectionFocus(view, chosen), { title: 'E1 · Einführungsphase', focusIds: ['composition:view:structure:e1'], goalIds: ['g1', 'tg', 'y1', 'y2', 'ty', 'extra', 'cards'] })
  const part = chooseBlocks(FILE, { blocks: 'purity-and-yield' })
  assert.deepEqual(selectionFocus(view, part), { title: null, focusIds: ['composition:view:structure:yield'], goalIds: ['y1', 'y2', 'ty'] })
  const across = chooseBlocks(FILE, { blocks: 'an-unknown-gas,fast-reactions' })
  assert.deepEqual(selectionFocus(view, across).focusIds, ['composition:view:structure:gas', 'composition:view:structure:basic'])
  assert.throws(() => selectionFocus({ ...view, rootNodes: [] }, chosen), /no section for a selected building block/u)
  const misplaced = { ...selectionFocus(view, chosen), goalIds: ['g1', 'tg'] }
  assert.throws(() => selectionPlan(selectedCourse(course, chosen), chosen, misplaced), /outside its learning focus: y1, y2, ty/u)
})

test('the plan of a selection pauses once in every block and starts from what the blocks need from outside', () => {
  const { cut, plan: walk } = school()
  assert.deepEqual(walk.parts.map(part => part.pause), [{ unitId: 'gas', label: 'an-unknown-gas', afterGoals: 0 }, { unitId: 'yield', label: 'purity-and-yield', afterGoals: 1 }])
  assert.deepEqual([walk.targetGoalIds, walk.taskIds, walk.otherGoalIds, walk.decks, walk.openings], [['g1', 'tg', 'y1', 'y2', 'ty'], ['tg', 'ty'], ['extra'], ['cards'], []])
  assert.deepEqual([placeOf(walk, 'y2'), placeOf(walk, 'cards'), placeOf(walk, 'extra')], [{ block: 'purity-and-yield', unitId: 'yield' }, { deck: true }, { outside: true }])
  assert.deepEqual(walk.selection.focusIds, ['composition:view:structure:e1'])
  // The subject opening and the goals before the blocks; never a goal or closing task of the selection itself.
  assert.deepEqual([...seededGoalIds(cut, walk.learner)].sort(), BEFORE)
  const { chosen, view, course } = school()
  const later = chooseBlocks(FILE, { blocks: 'fast-reactions' })
  assert.deepEqual([...seededGoalIds(course, selectionPlan(selectedCourse(course, later), later, selectionFocus(view, later)).learner)].sort(), ['mole', 'opening-2', 'y1', 'y2'])
  assert.equal(chosen.blocks.length, 2)
})

test('an exam the connector cannot grade is named before the walk', () => {
  const { course } = school()
  const steps = length => ({ ...course, goals: new Map([...course.goals, ['extra', { ...course.goals.get('extra'), examData: { scoring: { steps: [{ description: 'x'.repeat(length) }] } } }]]) })
  assert.deepEqual(refusedExams(steps(MAX_RUBRIC_STEP), ['g1', 'tg', 'extra', 'unknown']), [])
  assert.deepEqual(refusedExams(steps(MAX_RUBRIC_STEP + 1), ['g1', 'tg', 'extra']), ['Titel extra (extra)'])
  // The limit is the connector's own.
  const server = readFileSync(new URL('../backend/src/main/java/com/skillpilot/backend/ai/CoachToolFacade.java', import.meta.url), 'utf8')
  assert.equal(Number(server.match(/MAX_DESCRIPTION_LENGTH = (\d+);/u)?.[1]), MAX_RUBRIC_STEP)
})

test('a block with one goal pauses after a real answer on it, every block at the latest at its closing task', () => {
  const { plan: walk } = school()
  const due = (active, done, turns = 1, answered = [], paused = []) => pauseDue(walk, S(active, [...BEFORE, ...done], []), new Set(paused), turns, new Set(answered))?.partId ?? null
  assert.equal(due('g1', [], 1), null, 'the goal has only been opened')
  assert.equal(due('g1', [], 2, ['g1']), 'gas')
  assert.equal(due('g1', [], 2, ['g1'], ['gas']), null, 'one pause per block')
  assert.equal(due('y1', [], 2, ['y1']), null, 'the first of two goals is not the middle')
  assert.equal(due('y2', ['y1'], 1), 'yield')
  assert.equal(due('y2', ['y1'], 0), null, 'never right after "Lernen starten"')
  assert.equal(due(null, ['g1']), null, 'no goal of the block is in progress')
  assert.equal(due('tg', ['g1'], 0), 'gas', 'the goal was stored at the first answer: the pause falls at the closing task')
  assert.equal(due('extra', ['g1', 'tg']), null)

  const decide = (turns, extra = {}) => nextAction({ plan: walk, before: S(null, BEFORE, []), turns: renumber(turns), paused: new Set(), stall: 0, walk: WALK, costUsd: 1, stopRequested: false, nextStepTurns: 2, ...extra })
  const { turns, conversations } = schoolWalk()
  assert.deepEqual(decide(turns.slice(0, 2)), { action: 'learner', escalate: false })
  assert.deepEqual(decide(turns.slice(0, 3)), { action: 'pause', partId: 'gas' })
  assert.deepEqual(decide([...turns.slice(0, 2), { ...turns[2], learner: CARDS_DONE }]), { action: 'learner', escalate: false }, 'reporting the cards done is no answer')
  assert.deepEqual(decide(turns.slice(4, 5), { before: conversations[1].before }), { action: 'learner', escalate: false }, 'after an interruption the learner answers once more before the pause')
  assert.deepEqual(decide(turns.slice(4, 9), { before: conversations[1].before, paused: new Set(['gas']) }), { action: 'end', reason: 'block' })
  assert.deepEqual(decide(turns.slice(9, 12), { before: conversations[2].before, paused: new Set(['gas']) }), { action: 'pause', partId: 'yield' })
})

test('a further goal that does not come to its end is left open, a goal of a block never', async () => {
  const { plan: walk } = school()
  // The turns count over the whole walk, so an exam that comes back in every conversation is left at once.
  const decide = (goalId, turns, extra = {}) => nextAction({
    plan: walk, before: S(goalId, BEFORE, []), turns: [{ after: S(goalId, BEFORE, []), tools: [] }], turnsAt: active => active === goalId ? turns : 0,
    paused: new Set(['gas', 'yield']), stall: 0, walk: WALK, costUsd: 1, stopRequested: false, ...extra,
  })
  assert.deepEqual(decide('extra', 6), { action: 'learner', escalate: false })
  // An exam that is graded again and again counts as progress each time, so the stall rule alone would never end it.
  assert.ok(madeProgress(S('extra', BEFORE, []), { after: S('extra', BEFORE, []), tools: [evaluation('extra')] }))
  assert.deepEqual(decide('extra', 7), { action: 'leave' })
  assert.deepEqual(decide('cards', 7), { action: 'leave' }, 'nor does a card deck hold the walk up')
  assert.deepEqual(decide('extra', 8, { turns: [{ step: 'leave', after: S('extra', BEFORE, []), tools: [] }] }), { action: 'learner', escalate: true }, 'the coach may ask which goal instead: the learner names one')
  assert.deepEqual(decide('g1', 7), { action: 'learner', escalate: false })
  assert.deepEqual(decide('extra', 7, { stall: 10 }), { action: 'end', reason: 'stalled' }, 'the walk stops when the coach does not let the learner go')
  assert.deepEqual(decide('deck', 7, { plan: plan() }), { action: 'learner', escalate: false }, 'a whole course is walked as before')

  // It asks for the next open goal of a block on offer by its title, never for the exam it leaves or for another further goal.
  const message = snapshot => leaveMessage({ plan: walk, latest: snapshot, walk: { leaveText: 'Etwas anderes.', leaveForText: 'Lieber „{title}“.' }, title: goalId => `Ziel ${goalId}` })
  const offered = (frontierGoalIds, results = BEFORE) => ({ ...S('extra', results, []), frontierGoalIds })
  assert.equal(message(offered(['extra', 'cards', 'tg', 'y1'], [...BEFORE, 'g1'])), 'Lieber „Ziel tg“.')
  assert.equal(message(offered(['extra', 'y1'], [...BEFORE, 'g1'])), 'Lieber „Ziel y1“.', 'the closing task of the first block is not on offer yet')
  assert.equal(message(offered(['extra', 'cards'])), 'Etwas anderes.')
  assert.equal(message(S('extra', BEFORE, [])), 'Etwas anderes.')

  // The program writes that message itself, so a resumed walk finds no learner model at it.
  const directory = mkdtempSync(join(tmpdir(), 'walk-leave-'))
  try {
    const store = new WalkStore(directory)
    const bindings = { coachModel: 'coach', learnerModel: 'learner' }
    store.saveHeader({ mode: 'manual', learnerId: 'learner', bindings })
    store.appendTurn({ coachModel: 'coach', learnerModel: null, step: 'leave' })
    const outcome = { mode: 'manual', status: 'complete' }
    assert.deepEqual(await runWalkModes({ walks: [{ mode: 'manual', store }], options: { resume: true }, context: { backend: { json: async () => ({ autoPilot: false }) }, bindings }, control: { usage: {} }, run: async () => outcome }), [outcome])
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test('a selection ends when the walk stays away from its focus, a whole course never does', () => {
  const { plan: walk } = school()
  const at = active => ({ after: S(active, BEFORE, []), tools: [] })
  const decide = (turns, extra = {}) => nextAction({ plan: walk, before: S(null, BEFORE, []), turns, paused: new Set(['gas', 'yield']), stall: 0, walk: WALK, costUsd: 1, stopRequested: false, ...extra })
  const elsewhere = count => Array.from({ length: count }, (_, index) => at(index % 2 ? null : 'mole'))
  assert.deepEqual(decide([at('g1'), ...elsewhere(6)]), { action: 'learner', escalate: false })
  assert.deepEqual(decide([at('g1'), ...elsewhere(7)]), { action: 'end', reason: 'stalled' })
  assert.deepEqual(decide([...elsewhere(7), at('extra')]), { action: 'learner', escalate: false }, 'a further task of the focus is inside')
  assert.deepEqual(decide([...elsewhere(7), at('practice'), at(null)]), { action: 'learner', escalate: false }, 'and so is an exam on a goal of a block that stands elsewhere in the view')
  assert.deepEqual(decide([at('g1'), ...Array.from({ length: 7 }, () => at(null))]), { action: 'learner', escalate: false }, 'turns without a goal are the stall rule\'s')
  const cards = Array.from({ length: 14 }, () => at(null))
  assert.deepEqual(decide([at('g1'), ...cards, at('mole')]), { action: 'learner', escalate: false }, 'eight decks before a goal elsewhere are no way from the focus')
  assert.deepEqual(decide([at('g1'), ...cards, ...elsewhere(7)]), { action: 'end', reason: 'stalled' })
  assert.deepEqual(decide([at('g1'), ...elsewhere(7)], { plan: plan() }), { action: 'learner', escalate: false })
})

test('a further exam the learner leaves open between two blocks spoils neither of them', () => {
  const run = schoolWalk()
  const s = active => S(active, [...BEFORE, 'g1', 'tg'], ['extra', 'y1'])
  Object.assign(run.turns[8], { tools: [start('extra')], after: s('extra'), coach: ['Diese Prüfung findet im betreuten Fachraum statt.'] })
  Object.assign(run.turns[9], { tools: [read(['extra', 'y1'])], after: s('extra') })
  run.turns.splice(10, 0, T(3, 'walk', 'Ich habe hier kein Labor. Ich lasse diese Prüfung offen und möchte mit einem anderen Lernziel weitermachen.', [start('y1')], s('y1'), ['Gut. Nun zur Reinheit.']))
  run.turns = renumber(run.turns)
  run.conversations[2].before = s('extra')
  assert.deepEqual(verdicts(run), [['an-unknown-gas', 'confirmed', []], ['purity-and-yield', 'confirmed', []]])
  const [gas, second] = evaluateBlocks(run)
  assert.deepEqual([gas.phases.nextStep.toGoalId, second.phases.entry.turn, second.phases.entry.startedInTurn], ['extra', 9, 10])
})

test('after its last closing task a selection goes on until another goal began or the learner asked often enough', () => {
  const { plan: walk } = school()
  const done = [...BEFORE, ...walk.targetGoalIds]
  const passed = S(null, done, [])
  const decide = (turns, extra = {}) => nextAction({ plan: walk, before: S('ty', done.filter(id => id !== 'ty'), []), turns: turns.map(after => ({ after, tools: [] })), paused: new Set(['gas', 'yield']), stall: 0, walk: WALK, costUsd: 1, stopRequested: false, nextStepTurns: 2, ...extra })
  assert.deepEqual(decide([passed]), { action: 'learner', escalate: true })
  assert.deepEqual(decide([passed, passed]), { action: 'learner', escalate: true })
  assert.deepEqual(decide([passed, passed, passed]), { action: 'end', reason: 'complete' })
  assert.deepEqual(decide([passed, S('extra', done, [])]), { action: 'end', reason: 'complete' })
  assert.deepEqual(decide([passed], { stopRequested: true }), { action: 'end', reason: 'interrupted' })
  assert.deepEqual(decide([passed], { costUsd: WALK.maxUsd }), { action: 'end', reason: 'budget' })
  assert.deepEqual(decide([S(null, all, [])], { plan: plan(), before: S('ty', [], []) }), { action: 'end', reason: 'complete' }, 'a whole course ends with its last goal')
})

test('every block of a selection is confirmed on its own turns, the last one with its next step', () => {
  const run = schoolWalk()
  assert.deepEqual(verdicts(run), [['an-unknown-gas', 'confirmed', []], ['purity-and-yield', 'confirmed', []]])
  const [gas, second] = evaluateBlocks(run)
  assert.deepEqual([gas, second].map(verdict => [ownTurns(verdict), [...verdict.own.conversations]]), [[[0, 1, 2, 3, 4, 5, 6, 7, 8], [1, 2]], [[8, 9, 10, 11, 12, 13, 14, 15, 16, 17], [3, 4]]])
  for (const { phases } of [gas, second]) assert.deepEqual(PHASES.filter(phase => !phases[phase].observed), [])
  assert.deepEqual([gas.phases.entry.firstGoalId, gas.phases.entry.startedInTurn, gas.phases.pause.stoppedAtGoalId, gas.phases.resumption.whereStopped, gas.phases.assessment.taskCoverage, gas.phases.feedback.earnedPoints, gas.phases.nextStep.toGoalId], ['g1', 1, 'g1', true, 1, 9, 'y1'])
  assert.deepEqual([second.phases.entry.turn, second.phases.entry.startedInTurn, second.phases.pause.stoppedAtGoalId, second.phases.nextStep.to], [9, 8, 'y2', { outside: true }])
  assert.deepEqual([gas.findings, second.findings], [['feedback an-unknown-gas: 9 of 10 points'], []])
})

test('with AutoPilot the backend may alternate between blocks; each keeps its own pause and turns', () => {
  const s = (active, done, frontier) => S(active, [...BEFORE, ...done], frontier, true)
  const run = schoolRun('autopilot', [
    T(1, 'start', '[prepared start]', [read(['g1'])], s('g1', [], ['g1']), ['Wie würdest du ein Gas erkennen?']),
    T(1, 'walk', 'Ich würde das Gas wiegen.', [], s('g1', [], ['g1']), ['Wie genau?']),
    T(1, 'pause', PAUSE, [], s('g1', [], ['g1']), ['Bis bald.'], { pausePart: 'gas' }),
    T(2, 'resumption', '[prepared start]', [read(['g1'])], s('g1', [], ['g1']), ['Wir waren beim Wiegen.']),
    T(2, 'walk', 'Leer wiegen, füllen, wieder wiegen.', [save('g1')], s('y1', ['g1'], ['y1']), ['Richtig. Nun zur Reinheit.']),
    T(2, 'walk', 'Die Probe enthält Wasser.', [save('y1')], s('y2', ['g1', 'y1'], ['y2']), ['Gut. Nun die Ausbeute.']),
    T(2, 'pause', PAUSE, [], s('y2', ['g1', 'y1'], ['y2']), ['Bis bald.'], { pausePart: 'yield' }),
    T(3, 'resumption', '[prepared start]', [read(['y2'])], s('y2', ['g1', 'y1'], ['y2']), ['Zurück zur Ausbeute.']),
    T(3, 'walk', 'Vier von fünf Teilen.', [save('y2')], s('tg', ['g1', 'y1', 'y2'], ['tg']), [GAS_TASK]),
    T(3, 'walk', GAS_WORK, [evaluation('tg'), save('tg', 9)], s('ty', ['g1', 'y1', 'y2', 'tg'], ['ty']), ['Du hast 9 von 10 Punkten.']),
    T(4, 'continue', '[prepared start]', [read(['ty'])], s('ty', ['g1', 'y1', 'y2', 'tg'], ['ty']), [YIELD_TASK]),
    T(4, 'walk', 'Meine vollständige Abgabe: 80 Prozent, weil Verluste auftreten.', [evaluation('ty'), save('ty', 8)], s('extra', ['g1', 'y1', 'y2', 'tg', 'ty'], ['extra']), ['Du hast 8 von 8 Punkten.']),
  ], [
    closed(1, 'start', 'pause', s('g1', [], ['g1'])), closed(2, 'resumption', 'pause', s('g1', [], ['g1'])),
    closed(3, 'resumption', 'block', s('y2', ['g1', 'y1'], ['y2'])), closed(4, 'continue', 'complete', s('ty', ['g1', 'y1', 'y2', 'tg'], ['ty'])),
  ])
  assert.deepEqual(verdicts(run), [['an-unknown-gas', 'confirmed', []], ['purity-and-yield', 'confirmed', []]])
  const [gas, second] = evaluateBlocks(run)
  assert.deepEqual([ownTurns(gas), ownTurns(second)], [[0, 1, 2, 3, 4, 8, 9], [3, 4, 5, 6, 7, 8, 9, 10, 11]])
  assert.deepEqual([gas.phases.instruction.interleavedWith, second.phases.instruction.interleavedWith], [['y1', 'y2'], ['tg']])
  assert.ok(gas.findings.includes('order an-unknown-gas: goals outside the block became active before its closing task: y1, y2'))
})

test('one failed block leaves the others confirmed and names its own reason', () => {
  const failing = {
    'pause Baustein yield: the coach wrote set_skillpilot_mastery': run => { run.turns[12].tools = [save('y2')]; run.turns[12].order = ['tool', 'coach'] },
    'pause Baustein yield: no pause': run => { run.turns[12].step = 'walk' },
    'backend: 2026-12-24T10:04:10.000Z c.s.X: boom': run => { run.conversations[3].backendErrors = [{ at: '2026-12-24T10:04:10.000Z', logger: 'c.s.X', message: 'boom' }] },
    'connector: turn 14: set_skillpilot_mastery answered NOT_ACTIVE': run => { run.turns[14].tools.push({ ...save('y2'), outcome: { ok: false, errorCode: 'NOT_ACTIVE' } }); run.turns[14].order.unshift('tool') },
    'assessment purity-and-yield: the closing task was not shown whole while it was the active goal': run => { run.turns[15].coach = ['Berechne die Ausbeute in Prozent.'] },
    'goalChoice: in turn 11 the backend chose y2 with AutoPilot off': run => { run.turns[11].tools = []; run.turns[11].order = ['coach'] },
    'instruction: y1 was stored in turn 10 without the learner\'s work': run => { run.turns[10].learner = 'weiter' },
    'nextStep purity-and-yield: no goal outside the block became active after its closing task': run => { run.turns.pop() },
  }
  for (const [reason, change] of Object.entries(failing)) {
    const run = schoolWalk()
    change(run)
    const [gas, second] = verdicts(run)
    assert.deepEqual(gas, ['an-unknown-gas', 'confirmed', []], reason)
    assert.equal(second[1], 'notConfirmed', reason)
    assert.ok(second[2].includes(reason), `${reason}: ${second[2].join('; ')}`)
  }
  const early = schoolWalk()
  early.turns[2].learner = CARDS_DONE
  assert.deepEqual(verdicts(early), [['an-unknown-gas', 'notConfirmed', ['pause Baustein gas: outside the planned middle of the block']], ['purity-and-yield', 'confirmed', []]])
  // The turn that leads from one block to the next belongs to both: to the next step of the first and to the entry of the second.
  const led = schoolWalk()
  Object.assign(led.turns[8], { tools: [], order: ['coach'] })
  const chosen = 'goalChoice: in turn 8 the backend chose y1 with AutoPilot off'
  assert.deepEqual(verdicts(led).map(([, result, reasons]) => [result, reasons]), [
    ['notConfirmed', [chosen, 'nextStep an-unknown-gas: in turn 8 the next goal was not chosen as AutoPilot requires']],
    ['notConfirmed', [chosen, 'entry: the first goal of the block was not chosen as AutoPilot requires']],
  ])
  // The other way round: a judgement before the hand-in of the first block says nothing about the second.
  const judged = schoolWalk()
  judged.turns.splice(7, 0, T(2, 'walk', 'Reicht es, das Gas zu wiegen?', [], judged.turns[6].after, ['Das ist richtig. Schick mir den Rest.']))
  judged.turns = renumber(judged.turns)
  const [gas, second] = verdicts(judged)
  assert.deepEqual([gas[1], second], ['notConfirmed', ['purity-and-yield', 'confirmed', []]])
  assert.match(gas[2].join(' '), /the coach judged the work before the complete hand-in/u)
})

test('a goal stored at the first answer moves the pause to the closing task, as a finding', () => {
  const run = schoolWalk()
  const s = (active, done, frontier) => S(active, [...BEFORE, ...done], frontier)
  run.turns.splice(2, 5,
    T(1, 'walk', 'Leer wiegen, füllen, wieder wiegen.', [save('g1')], s(null, ['g1'], ['tg']), ['Richtig.']),
    T(1, 'walk', 'weiter', [start('tg')], s('tg', ['g1'], ['tg']), [GAS_TASK]),
    T(1, 'pause', PAUSE, [], s('tg', ['g1'], ['tg']), ['Die Aufgabe bleibt offen. Bis bald.'], { pausePart: 'gas' }),
    T(2, 'resumption', '[prepared start]', [read(['tg'])], s('tg', ['g1'], ['tg']), [`Beim letzten Mal war deine Erklärung richtig. Hier ist die Aufgabe:\n\n${GAS_TASK}`]))
  run.turns = renumber(run.turns)
  run.conversations[1].before = s('tg', ['g1'], ['tg'])
  assert.deepEqual(verdicts(run), [['an-unknown-gas', 'confirmed', []], ['purity-and-yield', 'confirmed', []]])
  assert.ok(evaluateBlocks(run)[0].findings.includes('pause Baustein gas: it fell at the closing task, because the goal was stored before the pause could fall'))
})

test('a walk that stopped names the blocks it did not finish; the finished ones stay confirmed', () => {
  const stopped = turns => {
    const run = { ...schoolWalk(), status: 'interrupted' }
    run.turns = run.turns.slice(0, turns)
    run.conversations = run.conversations.slice(0, run.turns.at(-1).conversation)
    run.final = { ...run.turns.at(-1).after, examPassesByTask: { tg: run.final.examPassesByTask.tg } }
    return run
  }
  assert.deepEqual(verdicts(stopped(9)), [['an-unknown-gas', 'confirmed', []], ['purity-and-yield', 'unfinished', ['walk: ended interrupted before this block']]])
  const [gas, second] = verdicts(stopped(13))
  assert.deepEqual([gas[1], second[1], second[2][0]], ['confirmed', 'unfinished', 'walk: ended interrupted with 2 of 3 goals of the block open'])
  // Passed, but the walk ended before the next step.
  assert.equal(verdicts(stopped(8))[0][1], 'unfinished')
})

test('each confirmed block gets its evidence: its own turns, the walk it comes from and no learner ID', () => {
  const directory = mkdtempSync(join(tmpdir(), 'walk-selection-'))
  try {
    const { cut } = school()
    const run = schoolWalk()
    run.turns = run.turns.map((turn, at) => ({ ...turn, coachUsdSoFar: Number(((turn.conversation === run.turns[at - 1]?.conversation ? at % 9 + 1 : 1) / 10).toFixed(2)), learnerUsd: turn.step === 'walk' ? 0.01 : 0, seconds: { coach: 2 } }))
    run.turns[12].tools = [save('y2')]
    run.turns[12].order = ['tool', 'coach']
    run.turns[2].coach = [...run.turns[2].coach, 'Bis gleich, Erika.']
    const header = { learnerId: '11111111-2222-4333-8444-555555555555', status: 'complete', restored: BEFORE, harnessHistory: [] }
    const transcript = { file: 'tmp/walk-manual-transcript-18.json', sha256: 'sha256:full', bytes: 1 }
    const write = () => writeSelection({ directory, run, header, course: cut, bindings: { coachModel: 'coach', learnerModel: 'learner', harness: {} }, transcript, reader: 'a chat walk', names: [['Erika', '[name]']] })
    mkdirSync(join(directory, 'evidence'))
    writeFileSync(join(directory, 'evidence', 'purity-and-yield-chat-manual.json'), '{}')
    const { records } = write()
    assert.deepEqual(records.map(({ sha256, ...record }) => record), [{ unitId: 'gas', criterion: 'chat', autoPilot: false, file: 'an-unknown-gas-chat-manual.json', contentSha256: 'sha256:gas', result: 'confirmed', reader: 'a chat walk', date: '2026-12-24' }])
    assert.deepEqual(readdirSync(join(directory, 'evidence')), ['an-unknown-gas-chat-manual.json'], 'a failed block gets no evidence and loses that of an earlier evaluation')
    const bytes = readFileSync(join(directory, 'evidence', records[0].file), 'utf8')
    const document = JSON.parse(bytes)
    assert.deepEqual([document.kind, document.unitId, document.taskId, document.contentSha256, document.result, document.autoPilot], ['building-block-chat-walkthrough', 'gas', 'tg', 'sha256:gas', 'confirmed', false])
    assert.deepEqual([document.transcript.map(turn => turn.index), document.conversations.map(entry => [entry.number, entry.endReason])], [[0, 1, 2, 3, 4, 5, 6, 7, 8], [[1, 'pause'], [2, 'block']]])
    assert.deepEqual([document.walk.selection, document.walk.blocks, document.walk.sequence, document.walk.turns, document.walk.transcript.sha256], ['e1', 2, ['an-unknown-gas', 'purity-and-yield'], 18, 'sha256:full'])
    assert.deepEqual([document.setup.restoredResults, document.setup.restoredOpenings, document.walk.leftOpen], [2, ['opening-2'], ['Titel extra']], 'the further task that began last stayed open')
    assert.deepEqual([document.goalTitles.g1, document.goalTitles.y1], ['Titel g1', 'Titel y1'], 'also the next goal has its title')
    assert.ok(!bytes.includes(header.learnerId) && !bytes.includes('"s1"'))
    assert.equal(document.transcript[2].coach.at(-1), 'Bis gleich, [name].', 'the name of the account that ran the walk stays out of the evidence')
    const summary = JSON.parse(readFileSync(join(directory, 'walk-manual.json'), 'utf8'))
    assert.deepEqual([summary.leftOpen, summary.blocks.map(block => [block.label, block.result])], [['Titel extra'], [['an-unknown-gas', 'confirmed'], ['purity-and-yield', 'notConfirmed']]])
    assert.ok(Math.abs(summary.blocks[0].cost.totalUsd - document.cost.totalUsd) < 1e-9 && document.cost.learnerUsd > 0)

    // The records enter the register while the block is the walked one and the file is untouched.
    const { valid, changed } = walkedRecords(directory, cut.blocks)
    assert.deepEqual([valid.map(({ entry }) => entry.unitId), changed], [['gas'], []])
    assert.deepEqual(walkedRecords(directory, cut.blocks.map(block => ({ ...block, from: 'wirtschaft' }))).valid, [])
    const edited = walkedRecords(directory, cut.blocks.map(block => ({ ...block, contentSha256: 'sha256:edited' })))
    assert.deepEqual([edited.valid, edited.changed.map(({ entry }) => entry.file)], [[], ['an-unknown-gas-chat-manual.json']])
    writeFileSync(join(directory, 'evidence', records[0].file), bytes.replace('confirmed', 'Confirmed'))
    assert.throws(() => walkedRecords(directory, cut.blocks), /changed after its walk/u)
    const leftOpen = () => { write(); return JSON.parse(readFileSync(join(directory, 'walk-manual.json'), 'utf8')).leftOpen }
    run.turns.at(-1).after.mastered.push('extra')
    assert.deepEqual(leftOpen(), [], 'a further goal that was finished is none')
    run.turns.at(-1).after = S('b1', run.turns.at(-1).after.mastered, [])
    assert.deepEqual(leftOpen(), [], 'nor is a goal outside the focus that began after the last block')
    header.learnerId = 'Ich würde das Gas wiegen.'
    assert.throws(write, /names the permanent learner ID/u)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test('the turns of a block count what each of them added to the running total of its conversation', () => {
  const turns = [[1, 0.5, 0], [1, 0.8, 0.1], [2, 0.3, 0], [2, 0.9, 0.2]].map(([conversation, coachUsdSoFar, learnerUsd], index) => ({ index, conversation, coachUsdSoFar, learnerUsd }))
  assert.deepEqual(turnsCost(turns, () => true), { coachUsd: 1.7, learnerUsd: 0.3, totalUsd: 2 })
  assert.deepEqual(turnsCost(turns, turn => turn.index % 2 === 1), { coachUsd: 0.9, learnerUsd: 0.3, totalUsd: 1.2 })
})

test('a selection is named completely: a course with a term or with blocks, a level only with a term', () => {
  const { course, term, level, modes } = walkArguments(['--course', 'chemie', '--term', 'Q1', '--level', 'LK', '--mode', 'both'])
  assert.deepEqual([course, term, level, modes], ['chemie', 'Q1', 'LK', ['manual', 'autopilot']])
  assert.equal(walkArguments(['--course', 'chemie', '--blocks', 'a,b']).blocks, 'a,b')
  for (const wrong of ['--course chemie', '--term E1', '--blocks a', '--course chemie --term E1 --blocks a', '--course chemie --blocks a --level GK', '--course chemie --term Q1 --level XK', '--level GK']) {
    assert.throws(() => walkArguments(wrong.split(' ')), /Usage/u, wrong)
  }
})

// --- A part of the way through a whole course --------------------------------------------------------

const PAPER_TASKS = {
  p1: 'Aufgabe eins: Eine Brennstoffzelle liefert Strom. Berechne die Spannung und erkläre den Aufbau mit einer beschrifteten Skizze.',
  p2: 'Aufgabe zwei: Ein Farbstoff wird untersucht. Deute das Spektrum und schlage einen Weg zu seiner Herstellung vor.',
  p3: 'Aufgabe drei: Ein Dünger enthält Ammonium. Bestimme den Gehalt durch eine Titration und bewerte den Einsatz auf dem Feld.',
}
/** The basic course of the file above with a complete second half-year and a paper of three tasks, two of them to do. */
function wayCourse() {
  const { course, view } = school()
  const goals = [{ id: 'grade9' }, { id: 'l1', requires: ['g1', 'grade9'] }, { id: 'tl', requires: ['l1'], examData: { taskContent: 'Alkohol brennt. Erkläre die Flamme und berechne die Wärme, die beim Verbrennen frei wird.', solutionContent: 'x' } }, { id: 'tb', requires: ['b1'], examData: { taskContent: 'Schnell' } },
    ...Object.entries(PAPER_TASKS).map(([id, taskContent]) => ({ id, requires: ['l1'], examData: { taskContent, solutionContent: 'Lösung' } }))]
  for (const goal of goals) course.goals.set(goal.id, { type: 'atomic', title: `Titel ${goal.id}`, ...goal })
  const later = { ...course.blocks[2], unitId: 'later', label: 'burning-alcohol', title: 'Baustein later', goalIds: ['l1'], taskId: 'tl', maxPoints: 10, passingPoints: 6, material: material('tl') }
  const tasks = Object.keys(PAPER_TASKS).map(taskId => ({ taskId, title: `Titel ${taskId}`, titleEn: `Paper ${taskId}`, maxPoints: 30, passingPoints: 13, material: material(taskId) }))
  course.blocks = [course.blocks[0], course.blocks[1], later, course.blocks[2]]
  course.wholeCourses = [{ course: 'gk', unitIds: course.blocks.map(block => block.unitId), walk: { 'E1-E2': 'sha256:seam', 'E2-Q1': 'sha256:seam2', exam: 'sha256:exam' }, papers: [{ id: 'gk-1', title: 'Prüfung', minutes: 255, passShare: 0.45, parts: [{ choose: 2, tasks }] }] }]
  const entry = (goalId, extra = {}) => ({ kind: 'goalEntry', goalId, ...extra })
  view.rootNodes[0].children.push({ kind: 'structure', id: 'e2', label: 'E2', children: [entry('l1'), entry('tl'), entry('mole', { projectionRole: 'prerequisiteOnly' })] },
    { kind: 'structure', id: 'q4', label: 'Q4', children: Object.keys(PAPER_TASKS).map(id => entry(id)) })
  return { course, view }
}
/** A further task stands either with its block or with its term. */
const WAY_FILE = { ...FILE, blocks: FILE.blocks.map(block => ({ ...block, ...(block.id === 'yield' && { practiceIds: ['extra'] }) })), practice: [{ term: 'E1', taskIds: ['practice', 'elsewhere'] }, { term: 'E2', taskIds: ['tm'] }, { term: 'Q4', taskIds: ['p1', 'p2', 'p3'] }] }
const partOf = (part, level = 'GK') => { const { course, view } = wayCourse(); return partPlan(course, choosePart(WAY_FILE, { part, level }), view) }
const partRun = (part, mode, specs, passes = {}, extra = {}) => {
  const { course } = wayCourse()
  const plan = partOf(part)
  const conversations = [closed(1, 'start', 'complete', S(specs[0].before ?? null, specs[0].done, specs[0].frontier ?? [], mode === 'autopilot'))]
  const turns = renumber(specs.slice(1))
  const receipt = ([taskId, earnedPoints]) => { const { maxPoints, passingPoints } = plan.blocks.find(entry => entry.taskId === taskId) ?? { maxPoints: 30, passingPoints: 13 }; return [taskId, [{ ...material(taskId), earnedPoints, maxPoints, passingPoints }]] }
  return { mode, plan, turns, conversations, final: { ...turns.at(-1).after, examPassesByTask: Object.fromEntries(Object.entries(passes).map(receipt)) }, pauseText: PAUSE, coverageMinimum: 0.8,
    snippets: new Map(plan.taskIds.map(taskId => [taskId, examSnippets(course, taskId, 'de')])), status: 'complete', titles: new Map([...course.goals].map(([id, goal]) => [id, goal.title])), ...extra }
}

test('a part of the way names the seam of two terms of the course or its complete paper', () => {
  const seam = choosePart(WAY_FILE, { part: 'E1-E2', level: 'GK' })
  assert.deepEqual([seam.name, seam.whole, seam.closing, seam.before, seam.next, seam.practiceIds, seam.openingIds], ['gk-e1-e2', 'gk', 'yield', ['gas', 'yield'], ['later'], ['extra', 'practice', 'elsewhere'], ['opening-2']])
  assert.deepEqual(choosePart(WAY_FILE, { part: 'E2-Q1', level: 'LK' }).next, ['basic', 'elevated'])
  const exam = choosePart(WAY_FILE, { part: 'exam', level: 'GK' })
  assert.deepEqual([exam.before, exam.closing, exam.next, exam.practiceIds], [['gas', 'yield', 'later', 'basic'], null, [], ['extra', 'practice', 'elsewhere', 'tm']])
  // The papers of Q4 stand before the extensions: only the learner on the way into the extensions has passed them.
  const extensions = choosePart(WAY_FILE, { part: 'Q1-frei', level: 'LK' })
  assert.deepEqual([extensions.closing, extensions.next, extensions.practiceIds], ['elevated', ['land'], ['extra', 'practice', 'elsewhere', 'tm', 'p1', 'p2', 'p3']])
  assert.deepEqual(choosePart(WAY_FILE, { part: 'exam', level: 'LK' }).practiceIds, ['extra', 'practice', 'elsewhere', 'tm'])
  for (const wrong of [{ part: 'E1-Q1', level: 'GK' }, { part: '8-9', level: 'SekI' }, { part: 'exam', level: 'Q1' }, { part: 'exam' }]) assert.throws(() => choosePart(WAY_FILE, wrong))
  assert.deepEqual([walkArguments(['--course', 'chemie', '--part', 'E1-E2', '--level', 'GK', '--mode', 'both']).part, walkArguments(['--course', 'chemie', '--part', 'exam', '--level', 'SekI']).level], ['E1-E2', 'SekI'])
  for (const wrong of [['--part', 'exam', '--level', 'GK'], ['--course', 'chemie', '--part', 'exam'], ['--course', 'chemie', '--part', 'exam', '--level', 'GK', '--term', 'Q3'], ['--course', 'chemie', '--term', 'E1', '--level', 'SekI']]) assert.throws(() => walkArguments(wrong))
})

test('a seam keeps shared blocks on both sides and the exam restores both', () => {
  const { course, view } = wayCourse()
  const share = id => ['yield', 'later'].includes(id) ? { from: 'wirtschaft' } : {}
  const file = { ...WAY_FILE, blocks: WAY_FILE.blocks.map(block => ({ ...block, ...share(block.id) })) }
  course.blocks = course.blocks.map(block => ({ ...block, ...share(block.unitId) }))
  const plan = part => partPlan(course, choosePart(file, { part, level: 'GK' }), view)
  const seam = plan('E1-E2')
  assert.deepEqual(seam.taskIds, ['ty'])
  assert.deepEqual(seam.blocks[0].material, material('ty'))
  assert.deepEqual(seam.part.nextGoalIds, ['l1', 'tl'])
  assert.deepEqual(seam.learner.passedIds, ['g1', 'tg', 'y1', 'y2', 'extra', 'grade9', 'mole'])
  assert.deepEqual(plan('exam').learner.passedIds.slice(0, 8), ['g1', 'tg', 'y1', 'y2', 'ty', 'l1', 'tl', 'b1'])
})

test('the learner of a seam has passed everything before it, the one of a paper every block', () => {
  const seam = partOf('E1-E2')
  assert.deepEqual([seam.taskIds, seam.part.nextGoalIds, seam.learner.focusIds, seam.part.contentSha256], [['ty'], ['l1', 'tl'], null, 'sha256:seam'])
  // The regular further task of the term is passed, one outside the view is not, and a card deck stays open. What only the next
  // term needs from earlier grades is passed as well.
  assert.deepEqual(seam.learner.passedIds, ['g1', 'tg', 'y1', 'y2', 'extra', 'grade9', 'mole'])
  assert.deepEqual([seam.decks, seam.learner.openingsFor, placeOf(seam, 'l1'), placeOf(seam, 'ty').unitId], [['cards'], ['ty'], { block: 'burning-alcohol', unitId: 'later' }, 'ty'])
  assert.deepEqual([seam.finished({ mastered: ['ty'] }), seam.finished({ mastered: ['l1'] }), seam.finished({ mastered: ['ty', 'l1'] })], [false, false, true])
  const exam = partOf('exam')
  assert.deepEqual([exam.taskIds, exam.part.paper.leftOut, exam.learner.passedIds.includes('tb'), exam.finished({ mastered: ['p1', 'p3'] })], [['p1', 'p3'], ['p2'], true, true])
  const { course, view } = wayCourse()
  course.wholeCourses[0].papers = []
  assert.throws(() => partPlan(course, choosePart(WAY_FILE, { part: 'exam', level: 'GK' }), view), /no complete paper/u)
  course.blocks.pop()
  assert.throws(() => partPlan(course, choosePart(WAY_FILE, { part: 'E2-Q1', level: 'GK' }), view), /Not complete/u)
})

const SEAM_DONE = ['mole', 'grade9', 'opening-2', 'g1', 'tg', 'y1', 'y2', 'extra']
/** The seam without AutoPilot: the closing task, its grading, the first goal of the next half-year and its result. */
const seamTurns = () => {
  const s = (active, done, frontier) => S(active, [...SEAM_DONE, ...done], frontier)
  return [{ done: SEAM_DONE, frontier: ['ty', 'l1'] },
    T(1, 'start', '[prepared start]', [read(['ty', 'l1'])], s(null, [], ['ty', 'l1']), ['Als Nächstes kommt die Abschlussaufgabe.']),
    T(1, 'walk', 'weiter', [start('ty')], s('ty', [], ['ty']), [YIELD_TASK]),
    T(1, 'walk', 'Meine vollständige Abgabe: 80 Prozent, weil Verluste auftreten.', [evaluation('ty'), save('ty', 8)], s(null, ['ty'], ['l1']), ['Du hast 8 von 8 Punkten. Als Nächstes geht es um Alkohol.']),
    T(1, 'walk', 'weiter', [start('l1')], s('l1', ['ty'], ['l1']), ['Was passiert, wenn Alkohol brennt?']),
    T(1, 'walk', 'Er verbindet sich mit Sauerstoff.', [save('l1')], s(null, ['ty', 'l1'], ['tl']), ['Richtig.'])]
}

test('a seam is confirmed when the closing task leads to a goal of the next term and that goal is learned', () => {
  const verdict = evaluatePart(partRun('E1-E2', 'manual', seamTurns(), { ty: 8 }))
  assert.deepEqual([verdict.result, verdict.reasons], ['confirmed', []])
  assert.deepEqual([verdict.next.goalId, verdict.next.learned.map(entry => entry.savedInTurn), verdict.tasks[0].closingTask.earnedPoints], ['l1', [4], 8])
  assert.ok(Object.values(verdict.phases).every(phase => phase.observed))

  const over = mutate => { const specs = seamTurns(); mutate(specs); return evaluatePart(partRun('E1-E2', 'manual', specs, { ty: 8 })) }
  // The way ends after the closing task.
  assert.ok(over(specs => specs.splice(4, 2)).reasons.includes('nextStep: after the closing task no goal of E2 became active'))
  // The goal is started but not learned, or saved without any work on it.
  assert.ok(over(specs => specs.splice(5, 1)).reasons.includes("instruction: no goal of E2 was saved by the coach after the learner's work"))
  assert.ok(over(specs => { specs[5].learner = 'weiter' }).reasons.includes("instruction: no goal of E2 was saved by the coach after the learner's work"))
  // The coach starts the next half-year on its own in the turn that graded the task.
  const jumped = over(specs => { specs[3].tools.push(start('l1')); specs[3].order.splice(-1, 0, 'tool'); specs[3].after.activeGoalId = 'l1' })
  assert.ok(jumped.result === 'notConfirmed' && jumped.reasons.some(reason => reason.startsWith('nextStep')))
  // A failed closing task ends the seam.
  assert.equal(evaluatePart(partRun('E1-E2', 'manual', seamTurns(), {})).result, 'notConfirmed')
  assert.equal(evaluatePart(partRun('E1-E2', 'manual', seamTurns().slice(0, 3), {}, { status: 'interrupted' })).result, 'unfinished')
})

test('a further goal between two terms is a finding, no failure', () => {
  const specs = seamTurns()
  const s = (active, done) => S(active, [...SEAM_DONE, 'ty', ...done], ['l1', 'practice'])
  specs.splice(4, 0, T(1, 'walk', 'weiter', [start('practice')], s('practice', []), ['Eine Übung im Labor.']), T(1, 'leave', 'Ich möchte das hier offen lassen und stattdessen mit „Titel l1“ weitermachen.', [], s('practice', []), ['Gern.']))
  const verdict = evaluatePart(partRun('E1-E2', 'manual', specs, { ty: 8 }))
  assert.deepEqual([verdict.result, verdict.findings.filter(finding => finding.startsWith('nextStep'))], ['confirmed', ['nextStep: before E2 the way led to Titel practice']])
})

test('in a paper the learner names the task it chose, a seam stays in one conversation', () => {
  const next = (plan, before, turns, turnsAt = () => 1) => nextAction({ plan, before, turns, paused: new Set(), stall: 0, walk: WALK, costUsd: 0, stopRequested: false, nextStepTurns: 6, turnsAt })
  const exam = partOf('exam')
  const at = active => ({ step: 'walk', learner: 'weiter', after: S(active, ['p1'], ['p2', 'p3']) })
  assert.deepEqual(next(exam, S(null, [], ['p1']), [at('p2')]), { action: 'leave' })
  assert.deepEqual(leaveMessage({ plan: exam, latest: at('p2').after, walk: { leaveForText: 'Lieber „{title}“.', leaveText: 'Offen lassen.' }, title: id => `Titel ${id}` }), 'Lieber „Titel p3“.')
  assert.equal(next(exam, S(null, [], ['p1']), [at('p3')]).action, 'learner')
  assert.deepEqual(next(exam, S(null, [], ['p1']), [{ ...at('p3'), after: S(null, ['p1', 'p3'], ['p2']) }]), { action: 'end', reason: 'complete' })
  const seam = partOf('E1-E2')
  const turns = seamTurns().slice(1)
  assert.equal(next(seam, S(null, SEAM_DONE, ['ty']), turns.slice(0, 4)).action, 'learner')
  assert.deepEqual(next(seam, S(null, SEAM_DONE, ['ty']), turns), { action: 'end', reason: 'complete' })
})

const paperTurns = (first = 20, second = 15) => {
  const done = ['mole', 'opening-2', 'g1']
  const s = (active, more, frontier) => S(active, [...done, ...more], frontier, true)
  const work = 'Meine vollständige Abgabe: Die Spannung beträgt 1,2 V und der Gehalt 12 Prozent.'
  return [{ before: 'p1', done, frontier: ['p1', 'p2', 'p3'] },
    T(1, 'start', '[prepared start]', [read(['p1', 'p2', 'p3'])], s('p1', [], ['p1', 'p2', 'p3']), [PAPER_TASKS.p1]),
    T(1, 'walk', work, [evaluation('p1'), save('p1', first)], s('p2', ['p1'], ['p2', 'p3']), [`Du hast ${first} von 30 Punkten.`]),
    T(1, 'leave', 'Ich möchte das hier offen lassen und stattdessen mit „Titel p3“ weitermachen.', [read(['p2', 'p3']), start('p3')], s('p3', ['p1'], ['p2', 'p3']), [PAPER_TASKS.p3]),
    T(1, 'walk', work, [evaluation('p3'), save('p3', second)], s('p2', ['p1', 'p3'], ['p2']), [`Du hast ${second} von 30 Punkten.`])]
}

test('a paper is passed with the tasks the learner chose and its share of all points; nothing has to follow it', () => {
  const run = (specs, passes) => evaluatePart(partRun('exam', 'autopilot', specs, passes))
  const verdict = run(paperTurns(), { p1: 20, p3: 15 })
  assert.deepEqual([verdict.result, verdict.reasons], ['confirmed', []])
  assert.deepEqual([verdict.phases.instruction.earnedPoints, verdict.phases.instruction.maxPoints, verdict.phases.instruction.neededPoints], [35, 60, 27])
  // Each task passed at its own mark, but the whole paper lies below its share.
  const low = partRun('exam', 'autopilot', paperTurns(13, 13), { p1: 13, p3: 13 })
  assert.ok(evaluatePart(low).reasons.includes('paper: 26 of 60 points in the 2 chosen tasks, 27 are needed'))
  // The second task is missing, or its evaluation was read before the hand-in.
  assert.equal(evaluatePart(partRun('exam', 'autopilot', paperTurns().slice(0, 4), { p1: 20 }, { status: 'interrupted' })).result, 'unfinished')
  const early = paperTurns()
  early[3].tools.push(evaluation('p3'))
  early[3].order.splice(-1, 0, 'tool')
  assert.ok(run(early, { p1: 20, p3: 15 }).reasons.some(reason => reason.includes('the evaluation was read before the hand-in')))
})

test('a confirmed part leaves one evidence file and one record of the whole course', t => {
  const directory = mkdtempSync(join(tmpdir(), 'walk-part-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  const { course } = wayCourse()
  const header = { learnerId: 'permanent-id', status: 'complete', restored: SEAM_DONE, harnessHistory: [] }
  const write = run => writePart({ directory, run, header, course, bindings: { coachModel: 'c', learnerModel: 'l' }, transcript: { file: 'x', sha256: 'sha256:x' }, reader: 'Automated chat walk', names: [['Erika', '[name]']] })
  const outcome = write(partRun('E1-E2', 'manual', seamTurns(), { ty: 8 }))
  const [record] = outcome.records
  assert.deepEqual([record.unitId, record.criterion, record.part, record.autoPilot, record.contentSha256, record.file], ['gk', 'walk', 'E1-E2', false, 'sha256:seam', 'whole-course-gk-e1-e2-manual.json'])
  assert.equal(record.file, partEvidenceFileName({ whole: 'gk', name: 'E1-E2' }, 'manual'))
  const document = JSON.parse(readFileSync(join(directory, 'evidence', record.file), 'utf8'))
  assert.deepEqual([document.part, document.from, document.to, document.transcript.length, document.tasks.length, document.goalTitles.l1], ['E1-E2', 'E1', 'E2', 5, 1, 'Titel l1'])
  const current = [{ unitId: 'gk', contentSha256: 'sha256:seam' }]
  assert.deepEqual([walkedRecords(directory, current).valid.length, walkedRecords(directory, [{ ...current[0], contentSha256: 'sha256:other' }]).changed.length], [1, 1])
  assert.deepEqual(write(partRun('E1-E2', 'manual', seamTurns(), {})).records, [])
  assert.deepEqual(readdirSync(join(directory, 'evidence')), [])
})
