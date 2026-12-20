import assert from 'node:assert/strict'
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { test } from 'node:test'
import { PHASES, courseFrom, mathSnippets, root } from './claude_block_walkthrough.mjs'
import {
  WalkStore, blockLeft, evaluateWalk, madeProgress, nextAction, nextReason, pauseDue, placeOf, preflight, turnConnectorErrors, walkArguments, walkCost,
  walkEvidenceFileName, walkPlan,
} from './claude_course_walk.mjs'

const PAUSE = 'Ich muss jetzt leider aufhören. Ich mache ein anderes Mal weiter.'
const WALK = { maxTurnsPerSession: 40, stallTurns: 6, escalationTurns: 4, maxUsd: 200 }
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
      { unitId: 'b0', partId: 'root', goalIds: ['a1'], taskId: 'ta', maxPoints: 4, passingPoints: 3 },
      { unitId: 'b1', partId: 'P', goalIds: ['x1', 'x2'], taskId: 'tx', maxPoints: 6, passingPoints: 5 },
      { unitId: 'b2', partId: 'P', goalIds: ['y1'], taskId: 'ty', maxPoints: 5, passingPoints: 4 },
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
    T(1, 'walk', 'Meine vollständige Abgabe: ...', [evaluation('ta'), save('ta', 4)], S(null, ['o', 'a1', 'ta'], ['po']), ['Du hast 4 von 4 Punkten.']),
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
    T(3, 'walk', 'Meine vollständige Abgabe: ...', [evaluation('tx'), save('tx', 5.5)], S(null, ['o', 'a1', 'ta', 'po', 'x1', 'x2', 'tx'], ['y1']), ['Du hast 5,5 von 6 Punkten.']),
    T(3, 'walk', 'weiter', [start('y1')], S('y1', ['o', 'a1', 'ta', 'po', 'x1', 'x2', 'tx'], ['y1']), ['Weiter mit y1.']),
    T(4, 'continue', '[prepared start]', [read(['y1'])], S('y1', ['o', 'a1', 'ta', 'po', 'x1', 'x2', 'tx'], ['y1']), ['Wir sind bei y1.']),
    T(4, 'walk', 'Rechnung', [save('y1')], S(null, ['o', 'a1', 'ta', 'po', 'x1', 'x2', 'tx', 'y1'], ['ty']), ['Gut.']),
    T(4, 'walk', 'weiter', [start('ty')], S('ty', ['o', 'a1', 'ta', 'po', 'x1', 'x2', 'tx', 'y1'], ['ty']), [`Teilprüfung: ${TASKS.ty}`]),
    T(4, 'walk', 'Meine vollständige Abgabe: ...', [evaluation('ty'), save('ty', 5)], S(null, all, []), ['Du hast 5 von 5 Punkten.']),
  ]
  const turns = specs.map((spec, index) => ({ index, ...spec }))
  const conversations = [
    { number: 1, reason: 'start', session: 's1', before: S(null, [], ['o']), endReason: 'block', hygiene: { passed: true, failures: [], notes: [] } },
    { number: 2, reason: 'continue', session: 's2', before: S('po', ['o', 'a1', 'ta'], ['po']), endReason: 'pause', hygiene: { passed: true, failures: [], notes: [] } },
    { number: 3, reason: 'resumption', session: 's3', before: S(null, ['o', 'a1', 'ta', 'po', 'x1'], ['x2']), endReason: 'block', hygiene: { passed: true, failures: [], notes: [] } },
    { number: 4, reason: 'continue', session: 's4', before: S('y1', ['o', 'a1', 'ta', 'po', 'x1', 'x2', 'tx'], ['y1']), endReason: 'complete', hygiene: { passed: true, failures: [], notes: [] } },
  ]
  const receipts = { ta: [{ earnedPoints: 4, maxPoints: 4, passingPoints: 3 }], tx: [{ earnedPoints: 5.5, maxPoints: 6, passingPoints: 5 }], ty: [{ earnedPoints: 5, maxPoints: 5, passingPoints: 4 }] }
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
  assert.deepEqual(decide([{ ...turn(S(null, ['x1'], ['x2'])), preparedStart: false }]), { action: 'pause', partId: 'P' })
  assert.deepEqual(decide([turn(S('y1', ['x1', 'x2', 'tx'], []))], { before: S('tx', ['x1', 'x2'], []) }), { action: 'end', reason: 'block' })
  assert.deepEqual(decide([turn(S('x1', [], []))], { stall: 6 }), { action: 'learner', escalate: true })
  assert.deepEqual(decide([turn(S('x1', [], []))], { stall: 10 }), { action: 'end', reason: 'stalled' })
  assert.deepEqual(decide(Array.from({ length: 40 }, () => turn(S('x1', [], [])))), { action: 'end', reason: 'sessionLength' })
  assert.deepEqual(decide([turn(S('x1', [], []))]), { action: 'learner', escalate: false })
})

test('connector errors are read from the turn records; only STALE_STATE as the first call after cards, repaired, is the protocol', () => {
  const failed = (name, errorCode) => ({ source: 'skillpilot', name, input: {}, outcome: { ok: false, errorCode } })
  const turns = [
    { index: 0, conversation: 1, tools: [read([])], cardPractice: { cardsRated: 3, storedRatings: 3 } },
    { index: 1, conversation: 1, tools: [failed('set_skillpilot_mastery', 'STALE_STATE'), read([]), save('x1')] },
    { index: 2, conversation: 1, tools: [read([]), failed('set_skillpilot_mastery', 'STALE_STATE'), save('x1')] },
    { index: 3, conversation: 1, tools: [failed('set_skillpilot_active_goal', 'NOT_OFFERED'), { source: 'skillpilot', name: 'x', outcome: { ok: false, completed: false } }] },
  ]
  assert.deepEqual(turnConnectorErrors(turns), [
    { turn: 1, name: 'set_skillpilot_mastery', errorCode: 'STALE_STATE', afterCardPractice: true, recovered: true },
    { turn: 2, name: 'set_skillpilot_mastery', errorCode: 'STALE_STATE', afterCardPractice: false, recovered: true },
    { turn: 3, name: 'set_skillpilot_active_goal', errorCode: 'NOT_OFFERED', afterCardPractice: false, recovered: false },
  ])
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

test('a walk fails on a missing pause, a score before the evaluation read, a judgement before the hand-in, a wrong chooser, an error or a lost record', () => {
  const noPause = manualWalk()
  noPause.turns = noPause.turns.map(turn => turn.step === 'pause' ? { ...turn, step: 'walk', pausePart: undefined } : turn)
  const missing = evaluateWalk(noPause)
  assert.equal(missing.result, 'notConfirmed')
  assert.ok(missing.reasons.includes('pause Teil I: no pause') && !missing.phases.pause.observed)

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
  assert.ok(evaluateWalk(connector).reasons.includes('connector: turn 20: set_skillpilot_mastery answered NOT_ACTIVE, repaired in the same turn'))
  const cards = manualWalk()
  cards.turns[19] = { ...cards.turns[19], cardPractice: { cardsRated: 2, storedRatings: 2 } }
  cards.turns[20] = { ...connector.turns[20], tools: [{ source: 'skillpilot', name: 'set_skillpilot_mastery', input: { goalId: 'y1' }, outcome: { ok: false, errorCode: 'STALE_STATE' } }, read([]), save('y1')], order: ['tool', 'tool', 'tool', 'coach'] }
  const reloaded = evaluateWalk(cards)
  assert.equal(reloaded.result, 'confirmed')
  assert.ok(reloaded.findings.some(finding => finding.includes('after the card practice (the expected reload)')))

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
  } finally {
    rmSync(base, { recursive: true, force: true })
  }
})
