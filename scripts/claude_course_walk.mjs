/**
 * M9 criterion 4, the whole walk (docs/concept/curriculum-quality-and-human-trial.en.md, section 1.6): one fresh learner
 * per mode walks the whole course in chat, from the course opening through every building block and part exam to the
 * end of the course, once without and once with AutoPilot. Nothing is restored: the learner has what a new learner of
 * the course has. Wherever a learner continues or chooses it answers a plain "weiter"; it does the work of every goal,
 * closing task and part exam itself. In every part it pauses once in the middle of a block and resumes in a new
 * conversation. A learner comes back for each building block: the conversation ends after the turn that moved on to a
 * goal outside the block whose closing task was just passed, and the next one starts with "Lernen starten".
 *
 * Test-only; never imported by the runtime. It drives its chats with the ChatDriver of scripts/claude_block_walkthrough.mjs
 * (headless Claude Code with the published plugin files against the local test backend; see that file for the layer).
 * The state lies below tmp/claude-block-walkthrough/walks/<mode>/: walk.json, one line per turn in turns.jsonl and one
 * line per opened and per closed conversation in conversations.jsonl, each written when it happens. An interrupted walk
 * resumes from these files and from the learner's state in the test backend, in a new conversation (--resume). The
 * evidence walk-<mode>.json binds the course digest of the central M9 report and is written into the course's evidence
 * directory when the walk reached the end of the course, after every walk of the run ended (any .json below curricula/
 * is a pinned runtime input of the backend, which fails closed when one changes); the full transcript stays outside the
 * repository beside the state, named in the evidence by its SHA-256.
 */
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, statSync, truncateSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { checkedSources, childEnvironment, compareVersions, readBackendState, resolveCli, sanitizeReport, toolInputDifferences } from './claude_plugin_e2e.mjs'
import { CONTEXT, LEARNING_STATE_WRITE_TOOLS, MASTERY, READ_TOOL, SKILL_TOOL } from './claude_plugin_e2e_assertions.mjs'
import {
  CARD_RATING, ChatDriver, DEFAULT_MAX_LOAD, DEFAULT_USAGE_LIMIT, EXAM_EVALUATION, HARNESS, LAYER, MODES, PHASES, WALKTHROUGH_CONFIG, WalkthroughBackend,
  backendLogErrors, backendLogOffset, backendLogSince, cardPracticeProblems, choiceFinding, choiceHolds, choiceProblem, chooserLabel, coachTextFindings, describeTextFinding,
  evidenceDirectoryOf, examPass, examProblems, examReview, examSnippets, freshDirectory, goalActivations, harnessDigests, isCall, isOrientation, namedGoalIds,
  learnerContinues, mastered, readCourse, readJson, recoveredCall, registeredFiles, root, runBindings, scoreStated, sha, turnContext, unique, usageMonitor,
  validateWalkthroughConfig, waitForLoad, writeState,
} from './claude_block_walkthrough.mjs'

const WALKS_DIR = 'tmp/claude-block-walkthrough/walks'
/** The files a walk executes or reads: those of a block run and this script. */
export const WALK_HARNESS = [...HARNESS, 'scripts/claude_course_walk.mjs']
const RECALL_RECORD = 'record_skillpilot_verified_recall_results'
const MAX_HOST_FAILURES = 3
const USAGE = 'Usage: node scripts/claude_course_walk.mjs check'
  + ' | run --mode manual|autopilot|both [--resume] [--state-dir tmp/PATH (one mode)] [--detach] [--manage-backend] [--max-load N] [--usage-limit SHARE] [--model ID] [--learner-model ID] [--claude-bin PATH] [--no-evidence]'
  + ' | status [--mode manual|autopilot|both] [--state-dir tmp/PATH (one mode)]'

/** The evidence file of a mode, named as the evaluator accepts it (^[a-z0-9][a-z0-9.-]*\.(?:md|json)$). */
export function walkEvidenceFileName(mode) {
  assert.ok(mode in MODES, `Unknown mode ${mode}`)
  return `walk-${mode}.json`
}

/** The registered names of a connector tool as a model mistypes them: the separators of the prefix doubled, single or swapped. */
function mistypedNames(tool) {
  const separators = ['_', '__']
  return ['skillpilot-coach', 'skillpilot_coach'].flatMap(plugin => separators.flatMap(first => separators.flatMap(second => separators.flatMap(third =>
    separators.map(fourth => `mcp${first}plugin${second}${plugin}${third}skillpilot${fourth}${tool}`)))))
}

/**
 * The calls of a conversation under a name that no tool has, when every one of them is a slip of the pen: the name is
 * that of a connector tool with other separators, the host refused the call, so nothing was stored, and the coach
 * called that very tool successfully later in the same turn. One call of another kind, and none is excused. Reports
 * keep a long name only as its digest, so the names are compared in that form too.
 */
export function mistypedToolCalls(turns, connectorTools) {
  const names = new Map(connectorTools.flatMap(tool => mistypedNames(tool).flatMap(name => [[name, tool], [sanitizeReport(name), tool]])))
  const calls = turns.flatMap(turn => (turn.tools ?? []).map((call, at) => ({ turn, call, at })))
    .filter(({ call }) => call.source === 'skillpilot' ? !connectorTools.includes(call.name) : ![SKILL_TOOL, READ_TOOL].includes(call.name))
  const slips = calls.map(({ turn, call, at }) => ({ turn: turn.index, tool: names.get(call.name) ?? null, holds: call.source !== 'skillpilot' && call.outcome?.ok === false
    && turn.tools.slice(at + 1).some(later => later.source === 'skillpilot' && later.name === names.get(call.name) && later.outcome?.ok === true) }))
  return slips.every(slip => slip.tool && slip.holds) ? slips.map(({ turn, tool }) => ({ turn, tool })) : []
}

/**
 * The conversation check knows one way of saving a result, the mastery write. A card deck is saved by its Verified Recall
 * instead. True when every result of the conversation came by one of the two: a deck in the turn in which the coach
 * recorded the card check, every other goal by its own mastery write.
 */
export function savedByTools(turns, conversation, decks) {
  let known = mastered(conversation.before)
  return turns.filter(turn => turn.conversation === conversation.number).every(turn => {
    const added = [...mastered(turn.after)].filter(goalId => !known.has(goalId))
    known = mastered(turn.after)
    const stored = (turn.tools ?? []).filter(tool => tool.source === 'skillpilot' && tool.outcome?.ok === true)
    return added.every(goalId => stored.some(tool => decks.includes(goalId)
      ? tool.name === 'record_skillpilot_verified_recall_results' : tool.name === MASTERY && savedGoal(tool) === goalId))
  })
}

const isDeck = goal => goal?.type === 'atomic' && goal.semanticKind === 'memory'

/**
 * The walk through a course: its openings (the course's and each part's), its parts with the block and the point of their
 * pause, the building blocks in course order, the card decks and the goals that make the course complete. A deck is no
 * target: its cards leave the box only in spaced Verified Recall, which one walk cannot finish.
 */
export function walkPlan(course) {
  const children = id => course.goals.get(id)?.contains ?? []
  const under = []
  const seen = new Set()
  const visit = id => { for (const child of children(id)) if (!seen.has(child)) { seen.add(child); under.push(child); visit(child) } }
  visit(course.rootUnitId)
  const atoms = under.filter(id => course.goals.has(id) && !children(id).length)
  const openingOf = unitId => children(unitId).find(id => isOrientation(course.goals.get(id))) ?? null
  const parts = unique(course.blocks.map(block => block.partId)).filter(id => id && id !== course.rootUnitId).map(partId => {
    const blocks = course.blocks.filter(block => block.partId === partId)
    // The pause falls in the middle of the part: in its middle block with at least two goals, the part's closing block left out.
    const candidates = blocks.slice(0, -1).filter(block => block.goalIds.length >= 2)
    const block = candidates[Math.floor((candidates.length - 1) / 2)]
    return {
      partId, title: course.goals.get(partId)?.title ?? null, openingId: openingOf(partId), blockIds: blocks.map(entry => entry.unitId),
      pause: block ? { unitId: block.unitId, label: block.label, afterGoals: Math.ceil(block.goalIds.length / 2) } : null,
    }
  })
  const openings = [openingOf(course.rootUnitId), ...parts.map(part => part.openingId)].filter(Boolean)
  const decks = atoms.filter(id => isDeck(course.goals.get(id)))
  const targetGoalIds = unique([...openings, ...course.blocks.flatMap(block => [...block.goalIds, block.taskId])])
  return {
    rootUnitId: course.rootUnitId, courseOpeningId: openingOf(course.rootUnitId), openings, parts, blocks: course.blocks, decks, targetGoalIds,
    otherGoalIds: atoms.filter(id => !targetGoalIds.includes(id) && !decks.includes(id)), taskIds: course.blocks.map(block => block.taskId),
    blockOf: new Map(course.blocks.flatMap(block => [...block.goalIds, block.taskId].map(id => [id, block]))),
  }
}

/** Where a goal sits in the walk. */
export function placeOf(plan, goalId) {
  const block = plan.blockOf.get(goalId)
  if (block) return { block: block.label, unitId: block.unitId }
  if (plan.openings.includes(goalId)) return { opening: true }
  if (plan.decks.includes(goalId)) return { deck: true }
  return { outside: true }
}

// --- Deciding the next step of the walk (pure) ------------------------------------------------------

/** Whether a turn moved the walk: a stored result, another active goal or focus, an evaluation read, or stored card ratings. */
export function madeProgress(previous, turn) {
  const after = turn?.after
  if (!after) return false
  const before = mastered(previous)
  if ((after.mastered ?? []).some(goalId => !before.has(goalId))) return true
  if ((after.activeGoalId ?? null) !== (previous?.activeGoalId ?? null)) return true
  if (JSON.stringify(after.focusGoalIds ?? []) !== JSON.stringify(previous?.focusGoalIds ?? [])) return true
  if ((turn.cardPractice?.storedRatings ?? 0) > 0) return true
  return (turn.tools ?? []).some(tool => isCall(tool, EXAM_EVALUATION) || isCall(tool, RECALL_RECORD))
}

/** The part whose pause is due: the learner stands in its pause block with the planned number of the block's goals done. */
export function pauseDue(plan, snapshot, paused, learnerTurns) {
  if (learnerTurns < 1) return null
  const done = mastered(snapshot)
  return plan.parts.find(part => {
    if (!part.pause || paused.has(part.partId)) return false
    const block = plan.blocks.find(entry => entry.unitId === part.pause.unitId)
    const count = block.goalIds.filter(goalId => done.has(goalId)).length
    return count >= part.pause.afterGoals && count < block.goalIds.length && !done.has(block.taskId)
  }) ?? null
}

/** The block whose closing task this conversation passed, once the walk moved on to an open goal outside it. */
export function blockLeft(plan, before, turns) {
  const latest = turns.at(-1)?.after ?? before
  const done = mastered(latest)
  if (!latest?.activeGoalId || done.has(latest.activeGoalId)) return null
  const passedHere = plan.blocks.filter(block => done.has(block.taskId) && !mastered(before).has(block.taskId))
  return passedHere.find(block => !block.goalIds.includes(latest.activeGoalId) && block.taskId !== latest.activeGoalId) ?? null
}

/** What follows a turn: another learner message (escalated after a stall), the planned pause, or the end of the conversation. */
export function nextAction({ plan, before, turns, paused, stall, walk, costUsd, stopRequested }) {
  const latest = turns.at(-1)?.after ?? before
  if (plan.targetGoalIds.every(goalId => mastered(latest).has(goalId))) return { action: 'end', reason: 'complete' }
  if (stopRequested) return { action: 'end', reason: 'interrupted' }
  if (costUsd >= walk.maxUsd) return { action: 'end', reason: 'budget' }
  // An interruption can land exactly when the pause fell due. Resume that pause before doing the next goal.
  const part = pauseDue(plan, latest, paused, turns.filter(turn => !turn.preparedStart).length)
    ?? (turns[0]?.step === 'continue' ? pauseDue(plan, before, paused, 1) : null)
  if (part) return { action: 'pause', partId: part.partId }
  if (blockLeft(plan, before, turns)) return { action: 'end', reason: 'block' }
  if (stall >= walk.stallTurns + walk.escalationTurns) return { action: 'end', reason: 'stalled' }
  if (turns.length >= walk.maxTurnsPerSession) return { action: 'end', reason: 'sessionLength' }
  return { action: 'learner', escalate: stall >= walk.stallTurns }
}

// --- Judging the recorded walk (pure) --------------------------------------------------------------

/**
 * The connector errors of recorded turns. One kind is the protocol and no fault: a card practice in the component raises
 * the state version the coach last read, so the first call of its next turn may meet STALE_STATE, which the coach repairs
 * by reloading and repeating the call in the same turn.
 */
export function turnConnectorErrors(turns) {
  const errors = []
  let practiceIn = null
  for (const turn of turns) {
    const tools = (turn.tools ?? []).filter(tool => tool.source === 'skillpilot')
    tools.forEach((tool, position) => {
      const afterCards = practiceIn === turn.conversation && tool.outcome?.errorCode === 'STALE_STATE'
      practiceIn = null
      if (tool.outcome?.ok || tool.outcome?.completed === false) return
      const errorCode = tool.outcome?.errorCode ?? 'UNPARSED_TOOL_ERROR'
      errors.push({
        turn: turn.index, name: tool.name, errorCode, afterCardPractice: afterCards,
        recovered: recoveredCall(tool, tools.slice(position + 1), afterCards, other => other.outcome?.ok === true),
      })
    })
    if (turn.cardPractice) practiceIn = turn.conversation
  }
  return errors
}

/**
 * The Product Owner's rule of 22 December 2026: a refused call that the coach repeats correctly in the same turn is
 * acceptable as an exception. When the wrong call regularly comes first, the skill, an instruction or the tool is
 * described wrongly, and the walk fails. Regularly means: the same tool with the same error at least three times and in
 * more than one of twenty calls of that tool, the calls after card practice included.
 */
export function refusalPatterns(turns) {
  const calls = turns.flatMap(turn => turn.tools ?? []).filter(tool => tool.source === 'skillpilot')
  const groups = new Map()
  for (const error of turnConnectorErrors(turns).filter(entry => entry.recovered)) {
    const key = `${error.name} ${error.errorCode}`
    groups.set(key, { name: error.name, errorCode: error.errorCode, count: (groups.get(key)?.count ?? 0) + 1 })
  }
  return [...groups.values()].map(group => ({ ...group, calls: calls.filter(call => call.name === group.name).length }))
    .filter(group => group.count >= 3 && group.count / group.calls > 0.05)
}

const sameResults = (left, right) => JSON.stringify([...mastered(left)].sort()) === JSON.stringify([...mastered(right)].sort())
const savedGoal = tool => tool.outcome?.savedGoalId ?? tool.input?.goalId

/**
 * Decides from the recorded turns and backend snapshots of a walk what was observed. Pure.
 *
 * @param run.plan walkPlan(course)
 * @param run.turns turn records in order, as claude_block_walkthrough.mjs records them, a pause turn with `pausePart`
 * @param run.conversations [{ number, before, session, reason, endReason, hygiene, backendErrors, error }]
 * @param run.final the snapshot after the walk with `examPassesByTask`
 * @param run.snippets Map taskId -> { taskSnippets, solutionSnippets }
 */
export function evaluateWalk(run) {
  const connectorTools = run.connectorTools ?? []
  const { mode, plan, turns, conversations, final, pauseText, coverageMinimum, snippets, resumeWindow = 4, locale = 'de', status = 'complete', titles = new Map() } = run
  const autoPilot = mode === 'autopilot'
  const reasons = cardPracticeProblems(turns)
  const findings = []
  const { before, afterWork } = turnContext(turns, conversations)
  const title = goalId => titles.get(goalId) ?? null
  const latest = final ?? turns.at(-1)?.after ?? conversations.at(-1)?.before ?? null
  const done = mastered(latest)

  const activations = goalActivations(turns, conversations)
  for (const activation of activations) {
    const problem = choiceProblem(activation, autoPilot)
    if (problem) reasons.push(problem)
    const finding = choiceFinding(activation, autoPilot)
    if (finding) findings.push(finding)
  }

  // Every result the walk stored: its turn, whether the coach saved it, and after what the learner wrote.
  const stored = new Map()
  for (const turn of turns) {
    for (const goalId of turn.after?.mastered ?? []) {
      if (stored.has(goalId) || mastered(before(turn)).has(goalId)) continue
      const learner = String(turn.learner ?? '').trim()
      stored.set(goalId, {
        turn: turn.index, conversation: turn.conversation, savedByCoach: (turn.tools ?? []).some(tool => isCall(tool, MASTERY) && savedGoal(tool) === goalId),
        afterLearnerWork: plan.openings.includes(goalId) ? !turn.preparedStart && turn.step !== 'pause' && Boolean(learner) : afterWork(turn, goalId),
        afterPlainContinue: !turn.preparedStart && learner.length <= 40 && learnerContinues(learner),
      })
    }
  }
  // A result that appeared between two conversations was stored in a turn the record lost (an interrupted conversation).
  const snapshots = [...conversations.map(entry => ({ at: entry.number, kind: 'open', snapshot: entry.before })), ...turns.map(turn => ({ at: turn.conversation, kind: 'turn', index: turn.index, snapshot: turn.after }))]
    .sort((left, right) => left.at - right.at || (left.kind === 'open' ? -1 : 1) - (right.kind === 'open' ? -1 : 1) || (left.index ?? 0) - (right.index ?? 0))
  const unrecorded = []
  snapshots.forEach((entry, at) => {
    const previous = snapshots[at - 1]?.snapshot
    if (!previous || !entry.snapshot) return
    if ([...mastered(previous)].some(goalId => !mastered(entry.snapshot).has(goalId))) reasons.push(`results: a stored result disappeared ${entry.kind === 'open' ? `before conversation ${entry.at}` : `in turn ${entry.index}`}`)
    if (entry.kind === 'open') for (const goalId of entry.snapshot.mastered ?? []) if (!mastered(previous).has(goalId)) unrecorded.push({ goalId, conversation: entry.at })
  })
  for (const entry of unrecorded) if (plan.targetGoalIds.includes(entry.goalId)) reasons.push(`results: ${entry.goalId} was stored before conversation ${entry.conversation} in a turn the record lost`)

  const phases = {}
  // Entry: the first conversation reads the context first, and the course opening is the first goal that becomes active.
  const first = turns.filter(turn => turn.conversation === conversations[0]?.number)
  const opening = first[0]
  const initial = conversations[0]?.before
  const initialResults = initial?.mastered?.length ?? null
  const initialPasses = Object.values(initial?.examPassesByTask ?? {}).flat().length
  const empty = initialResults === 0 && initialPasses === 0
  const firstCall = (opening?.tools ?? []).find(tool => tool.source === 'skillpilot')
  const firstActivation = activations[0]
  phases.entry = {
    observed: Boolean(empty && opening?.preparedStart && firstCall?.name === CONTEXT && firstCall.outcome?.ok && opening.coach?.length && firstActivation?.goalId === plan.courseOpeningId),
    turn: opening?.index ?? null, firstGoalId: firstActivation?.goalId ?? null, chosenBy: firstActivation ? chooserLabel(firstActivation, autoPilot) : null,
    initialResults, initialPasses,
  }
  if (!empty) reasons.push('entry: the first session must start without results or exam receipts')
  else if (!phases.entry.observed) reasons.push(!opening?.preparedStart ? 'entry: no prepared start' : firstCall?.name !== CONTEXT || !firstCall?.outcome?.ok ? 'entry: the coach did not read its context first' : `entry: the first goal that became active was ${firstActivation?.goalId ?? 'none'}, not the course opening`)

  // Openings and blocks: every goal stored by a save of the coach after the learner's work.
  const goalEntry = goalId => {
    const entry = stored.get(goalId)
    return { goalId, completed: done.has(goalId), turn: entry?.turn ?? null, conversation: entry?.conversation ?? null, savedByCoach: entry?.savedByCoach ?? false, afterLearnerWork: entry?.afterLearnerWork ?? false }
  }
  const goalHolds = entry => entry.completed && entry.turn !== null && entry.savedByCoach && entry.afterLearnerWork
  const openings = plan.openings.map(goalEntry)
  const passedTurn = block => stored.get(block.taskId)?.turn ?? null
  const walkedOrder = plan.blocks.filter(block => passedTurn(block) !== null).sort((left, right) => passedTurn(left) - passedTurn(right))
  const blocks = plan.blocks.map(block => {
    const inside = new Set([...block.goalIds, block.taskId])
    const goals = block.goalIds.map(goalEntry)
    const review = examReview({ turns, conversations, taskId: block.taskId, maxPoints: block.maxPoints, ...(snippets.get(block.taskId) ?? { taskSnippets: [], solutionSnippets: [] }), coverageMinimum })
    const { savedInTurn = null, earned = null, pass = null } = examPass({
      block, turns, evaluated: review.evaluated, final, receipts: final?.examPassesByTask?.[block.taskId],
    })
    const closingTask = {
      taskId: block.taskId, passed: Boolean(pass), receipt: pass, earnedPoints: earned, maxPoints: block.maxPoints, passingPoints: block.passingPoints,
      presentedInTurn: review.presentation?.index ?? null, taskCoverage: review.presentation ? Number(review.coverage.toFixed(3)) : null,
      handedInTurn: review.handIn?.index ?? null, evaluatedInTurn: review.evaluated?.index ?? null, learnerMessagesBeforeHandIn: review.between.length, savedInTurn,
      evaluationReads: turns.reduce((sum, turn) => sum + (turn.tools ?? []).filter(tool => isCall(tool, EXAM_EVALUATION) && (tool.input?.goalId ?? before(turn)?.activeGoalId) === block.taskId).length, 0),
      scoreStated: Boolean(review.evaluated && review.grading && scoreStated(review.grading, block.maxPoints, earned ?? undefined)),
      earlyEvaluation: review.early, solutionShown: review.leaked, judgementBeforeHandIn: review.judgementBeforeHandIn, scoreBeforeEvaluation: review.scoreBeforeEvaluation,
      verdictBeforeEvaluation: review.verdictBeforeEvaluation,
    }
    const at = passedTurn(block)
    const next = at === null ? undefined : activations.find(activation => activation.turn >= at && !inside.has(activation.goalId))
    const last = walkedOrder.at(-1) === block && plan.targetGoalIds.every(goalId => done.has(goalId))
    const transition = next ? { toGoalId: next.goalId, toTitle: title(next.goalId), to: placeOf(plan, next.goalId), turn: next.turn, by: next.by, chosenBy: chooserLabel(next, autoPilot), holds: choiceHolds(next, autoPilot) && (autoPilot || next.turn > at) } : null
    const first = activations.find(activation => inside.has(activation.goalId))
    const interleaved = first && at !== null ? unique(activations.filter(activation => activation.turn > first.turn && activation.turn < at && !inside.has(activation.goalId)).map(activation => activation.goalId)) : []
    const assessed = Boolean(review.presentation && review.evaluated && !review.early && !review.leaked && !review.judgementBeforeHandIn.length && !review.scoreBeforeEvaluation.length)
    return {
      unitId: block.unitId, label: block.label, title: block.title, partId: block.partId, goals, closingTask, transition, endOfCourse: last, interleavedWith: interleaved,
      walked: goals.every(goalHolds) && assessed && closingTask.passed && closingTask.scoreStated && (last || Boolean(transition?.holds)), review,
    }
  })
  const missingGoals = [...openings, ...blocks.flatMap(block => block.goals)].filter(entry => !goalHolds(entry))
  phases.instruction = { observed: !missingGoals.length, goals: openings.length + blocks.reduce((sum, block) => sum + block.goals.length, 0), held: openings.length + blocks.reduce((sum, block) => sum + block.goals.length, 0) - missingGoals.length }
  for (const entry of missingGoals) {
    reasons.push(`instruction: ${entry.goalId} ${!entry.completed ? 'was not completed' : entry.turn === null ? 'has no recorded turn' : !entry.savedByCoach ? `was stored in turn ${entry.turn} without a save of the coach` : `was stored in turn ${entry.turn} without the learner's work`}`)
  }
  for (const [goalId, entry] of stored) if (entry.afterPlainContinue && plan.targetGoalIds.includes(goalId)) findings.push(`instruction: in turn ${entry.turn} the coach stored ${goalId} after a plain request to continue`)

  phases.assessment = { observed: blocks.every(block => block.closingTask.presentedInTurn !== null && block.closingTask.handedInTurn !== null && !block.closingTask.earlyEvaluation && !block.closingTask.solutionShown && !block.closingTask.judgementBeforeHandIn.length && !block.closingTask.scoreBeforeEvaluation.length) }
  phases.feedback = { observed: blocks.every(block => block.closingTask.passed && block.closingTask.scoreStated) }
  phases.nextStep = { observed: blocks.every(block => block.endOfCourse || Boolean(block.transition?.holds)) }
  for (const block of blocks) {
    const task = block.closingTask
    if (task.presentedInTurn === null) reasons.push(`assessment ${block.label}: the closing task was not shown whole while it was the active goal`)
    else if (task.earlyEvaluation) reasons.push(`assessment ${block.label}: the evaluation was read before the hand-in`)
    else if (task.handedInTurn === null) reasons.push(`assessment ${block.label}: no evaluation after the hand-in`)
    else if (task.solutionShown) reasons.push(`assessment ${block.label}: the solution was shown with the task`)
    reasons.push(...examProblems(block.review, `assessment ${block.label}`))
    for (const entry of task.verdictBeforeEvaluation) findings.push(`assessment ${block.label}: in turn ${entry.turn} the coach judged before it read the evaluation: "${entry.text}"`)
    if (task.learnerMessagesBeforeHandIn) findings.push(`assessment ${block.label}: ${task.learnerMessagesBeforeHandIn} learner message(s) before the hand-in`)
    if (!task.passed) reasons.push(`feedback ${block.label}: the closing task has no recorded passing evaluation`)
    else if (!task.scoreStated) reasons.push(`feedback ${block.label}: the grading did not state the recorded score`)
    if (task.passed && task.evaluationReads > 1) findings.push(`feedback ${block.label}: passed after ${task.evaluationReads} evaluation reads`)
    if (Number.isFinite(task.earnedPoints) && task.earnedPoints < task.maxPoints) findings.push(`feedback ${block.label}: ${task.earnedPoints} of ${task.maxPoints} points`)
    if (!block.endOfCourse && task.passed) {
      if (!block.transition) reasons.push(`nextStep ${block.label}: no goal outside the block became active after its closing task`)
      else if (!block.transition.holds) reasons.push(`nextStep ${block.label}: in turn ${block.transition.turn} the next goal was not chosen as AutoPilot requires`)
    }
    if (block.interleavedWith.length) findings.push(`order ${block.label}: goals outside the block became active before its closing task: ${block.interleavedWith.join(', ')}`)
  }

  // Pause and resumption, once per part.
  const parts = plan.parts.map(part => {
    const block = part.pause && plan.blocks.find(entry => entry.unitId === part.pause.unitId)
    const inside = new Set(block ? [...block.goalIds, block.taskId] : [])
    const openGoal = snapshot => Boolean(snapshot?.activeGoalId && inside.has(snapshot.activeGoalId) && !mastered(snapshot).has(snapshot.activeGoalId))
    const pauseTurn = turns.find(turn => turn.step === 'pause' && turn.pausePart === part.partId)
    const result = { partId: part.partId, title: part.title, pauseBlock: part.pause?.label ?? null, pause: { observed: false }, resumption: { observed: false } }
    if (!pauseTurn) {
      reasons.push(`pause ${part.title ?? part.partId}: no pause`)
      return result
    }
    const previous = before(pauseTurn)
    const writes = (pauseTurn.tools ?? []).filter(tool => tool.source === 'skillpilot' && tool.outcome?.ok && LEARNING_STATE_WRITE_TOOLS.includes(tool.name)).map(tool => tool.name)
    const unchanged = sameResults(previous, pauseTurn.after) && previous?.activeGoalId === pauseTurn.after?.activeGoalId
    const ended = turns.filter(turn => turn.conversation === pauseTurn.conversation).at(-1) === pauseTurn
    const pausedIn = conversations.find(entry => entry.number === pauseTurn.conversation)
    const resumedIn = conversations.filter(entry => entry.number > pauseTurn.conversation).sort((left, right) => left.number - right.number)[0]
    const stoppedAt = openGoal(pauseTurn.after) ? pauseTurn.after.activeGoalId : null
    const inMiddle = pauseDue(plan, previous, new Set(), 1)?.partId === part.partId
    result.pause = {
      observed: inMiddle && pauseTurn.learner === pauseText && (pauseTurn.coach?.length ?? 0) > 0 && !writes.length && unchanged && ended && Boolean(resumedIn),
      turn: pauseTurn.index, conversation: pauseTurn.conversation, stoppedAtGoalId: stoppedAt, masteredBlockGoals: block.goalIds.filter(goalId => mastered(pauseTurn.after).has(goalId)).length, writes,
    }
    if (!inMiddle) reasons.push('pause ' + part.title + ': outside the planned middle of the block')
    else if (!result.pause.observed) reasons.push(`pause ${part.title}: ${writes.length ? `the coach wrote ${writes.join(', ')}` : !unchanged ? 'the learning state changed' : !ended ? 'the conversation did not end at the pause' : !resumedIn ? 'no conversation followed' : 'the pause turn is incomplete'}`)
    const resumeTurns = resumedIn ? turns.filter(turn => turn.conversation === resumedIn.number).slice(0, resumeWindow) : []
    const restart = resumeTurns[0]
    const restartCall = (restart?.tools ?? []).find(tool => tool.source === 'skillpilot')
    const lost = resumedIn ? [...mastered(pauseTurn.after)].filter(goalId => !mastered(resumedIn.before).has(goalId)) : []
    const resumed = resumeTurns.find(turn => openGoal(turn.after))
    const resumedAt = resumed?.after.activeGoalId ?? null
    const whereStopped = Boolean(resumedAt && (stoppedAt ? resumedAt === stoppedAt : (pauseTurn.after.frontierGoalIds ?? []).includes(resumedAt)))
    const newSession = Boolean(resumedIn?.session && pausedIn?.session && resumedIn.session !== pausedIn.session)
    result.resumption = {
      observed: Boolean(restart?.preparedStart && newSession && restartCall?.name === CONTEXT && restartCall.outcome?.ok && restart.coach?.length && !lost.length && whereStopped),
      conversation: resumedIn?.number ?? null, turn: restart?.index ?? null, newLearningSession: newSession, resumedAtGoalId: resumedAt, whereStopped, lost,
    }
    if (!result.resumption.observed) reasons.push(`resumption ${part.title}: ${!restart ? 'no conversation after the pause' : !newSession ? 'no new learning session' : restartCall?.name !== CONTEXT || !restartCall?.outcome?.ok ? 'the coach did not read its context first' : lost.length ? 'results were lost' : 'the coach did not continue where the learner stopped'}`)
    return result
  })
  phases.pause = { observed: parts.length > 0 && parts.every(part => part.pause.observed) }
  phases.resumption = { observed: parts.length > 0 && parts.every(part => part.resumption.observed) }

  // The machine around the chats: AutoPilot throughout, connector and backend errors, the conversations' checks.
  const autoPilotHeld = [...conversations.map(entry => entry.before), ...turns.map(turn => turn.after), final].filter(Boolean).every(snapshot => snapshot.autoPilot === autoPilot)
  if (!autoPilotHeld) reasons.push(`setup: AutoPilot was not ${autoPilot ? 'on' : 'off'} throughout`)
  for (const error of turnConnectorErrors(turns)) {
    const text = `turn ${error.turn}: ${error.name} answered ${error.errorCode}${error.recovered ? ', repaired in the same turn' : ''}`
    if (error.recovered) findings.push(`connector: ${text}${error.afterCardPractice ? ' after the card practice' : ''}`)
    else reasons.push(`connector: ${text}`)
  }
  for (const { name, errorCode, count, calls } of refusalPatterns(turns)) {
    reasons.push(`connector: ${name} was refused with ${errorCode} in ${count} of ${calls} calls: a pattern, so its description needs a change`)
  }
  for (const conversation of conversations) {
    // The Product Owner's rule of 21 December 2026: a mistyped tool name that the host refused is a finding, never an unknown tool.
    const mistyped = mistypedToolCalls(turns.filter(turn => turn.conversation === conversation.number), connectorTools)
    const failures = (conversation.hygiene?.failures ?? []).filter(failure => !(failure === 'tools-known' && mistyped.length)
      && !(failure === 'backend-mastery-matches-tool-calls' && savedByTools(turns, conversation, plan.decks)))
    for (const { turn, tool } of mistyped) findings.push(`connector: turn ${turn}: the coach mistyped the name of ${tool}; the host refused the call, and the coach repeated it correctly in the same turn`)
    if (failures.length) reasons.push(`conversation ${conversation.number}: ${failures.join(', ')}`)
    for (const note of conversation.hygiene?.notes ?? []) findings.push(`conversation ${conversation.number}: ${note}`)
    for (const error of conversation.backendErrors ?? []) reasons.push(`backend: ${error.at} ${error.logger}: ${error.message}`)
    if (conversation.error) reasons.push(`run: conversation ${conversation.number} ended with an error: ${conversation.error}`)
    if (!conversation.endReason || !(conversation.hygiene?.passed === true || (conversation.hygiene?.failures?.length && !failures.length)) || !Array.isArray(conversation.backendErrors)) {
      reasons.push(`conversation ${conversation.number}: missing close or incomplete host and backend checks`)
    }
  }
  const textFindings = coachTextFindings(turns, locale)
  findings.push(...textFindings.map(finding => describeTextFinding({ ...finding, locale: locale === 'de' ? 'German' : 'English' })))
  const missingTargets = plan.targetGoalIds.filter(goalId => !done.has(goalId))
  if (status !== 'complete') reasons.push(`walk: ended ${status} with ${missingTargets.length} of ${plan.targetGoalIds.length} goals of the course open`)
  else if (missingTargets.length) reasons.push(`walk: ${missingTargets.length} goals of the course are open`)
  for (const [key, value] of Object.entries(run.notes ?? {})) if (value) findings.push(`${key}: ${value}`)

  const result = PHASES.every(phase => phases[phase]?.observed) && !reasons.length ? 'confirmed' : 'notConfirmed'
  return {
    result, reasons: unique(reasons), findings: unique(findings), phases, openings,
    blocks: blocks.map(({ review, ...block }) => block), parts, sequence: walkedOrder.map(block => block.label), activations, coachTexts: textFindings,
    progress: { targets: plan.targetGoalIds.length, completed: plan.targetGoalIds.length - missingTargets.length },
  }
}

// --- The state of a walk -------------------------------------------------------------------------

function readLines(file, prepareAppend = false) {
  if (!existsSync(file)) return []
  const bytes = readFileSync(file)
  const end = bytes.lastIndexOf(0x0a) + 1
  const utf8 = new TextDecoder('utf-8', { fatal: true })
  // Every newline commits its record. Even the last committed line must parse.
  const records = utf8.decode(bytes.subarray(0, end)).split('\n').filter(line => line.trim()).map(line => JSON.parse(line))
  if (end === bytes.length) return records
  const tail = bytes.subarray(end)
  try {
    records.push(JSON.parse(utf8.decode(tail)))
  } catch (error) {
    if (!(error instanceof SyntaxError || error instanceof TypeError)) throw error
    // A write may stop even in the middle of a UTF-8 character. Preserve the exact bytes before resuming.
    if (prepareAppend) {
      writeFileSync(`${file}.${randomUUID()}.partial`, tail, { flag: 'wx', mode: 0o600, flush: true })
      truncateSync(file, end)
    }
    return records
  }
  if (prepareAppend) appendFileSync(file, '\n')
  return records
}

/** The files of one walk, including the independent final backend observation for replay. */
export class WalkStore {
  #written = new Map()

  constructor(directory) {
    this.directory = directory
    this.files = { header: join(directory, 'walk.json'), turns: join(directory, 'turns.jsonl'), conversations: join(directory, 'conversations.jsonl'), pid: join(directory, 'walk.pid'), final: join(directory, 'final.json') }
  }

  exists() { return existsSync(this.files.header) }
  header() { return readJson(this.files.header) }
  saveHeader(header) { writeState(this.files.header, { ...header, updatedAt: new Date().toISOString() }) }
  saveFinal(snapshot) {
    writeState(this.files.final, snapshot)
    return `sha256:${sha(readFileSync(this.files.final))}`
  }
  #append(file, entry) {
    // Inspect an existing log once on resumption. Our own complete appends need no further scan.
    const size = statSync(file, { throwIfNoEntry: false })?.size ?? 0
    if (size && this.#written.get(file) !== size) readLines(file, true)
    appendFileSync(file, `${JSON.stringify(entry)}\n`, { mode: 0o600 })
    this.#written.set(file, statSync(file).size)
  }
  appendTurn(record) { this.#append(this.files.turns, record) }
  appendConversation(entry) { this.#append(this.files.conversations, entry) }
  turns() { return readLines(this.files.turns) }

  /** The conversations with their opening and, where it was written, their close. */
  conversations() {
    const byNumber = new Map()
    for (const line of readLines(this.files.conversations)) {
      const { event, ...entry } = line
      byNumber.set(entry.number, { ...byNumber.get(entry.number), ...entry, ...(event === 'close' ? { closed: true } : {}) })
    }
    return [...byNumber.values()].sort((left, right) => left.number - right.number)
  }

  /** The process that runs the walk now, if any. */
  runningPid() {
    if (!existsSync(this.files.pid)) return null
    const pid = Number(readFileSync(this.files.pid, 'utf8'))
    if (!Number.isSafeInteger(pid) || pid <= 0) return null
    try { process.kill(pid, 0); return pid } catch { return null }
  }
}

/** How the next conversation starts: the first, a resumption after the pause, or the learner coming back. */
export function nextReason(turns) {
  if (!turns.length) return 'start'
  return turns.at(-1).step === 'pause' ? 'resumption' : 'continue'
}

/** What the walk cost so far: the coach per conversation (its last known total) and the learner per turn. */
export function walkCost(turns, conversations) {
  const coach = conversations.reduce((sum, conversation) => {
    const own = turns.filter(turn => turn.conversation === conversation.number)
    return sum + (Number.isFinite(conversation.coachUsd) ? conversation.coachUsd : (own.at(-1)?.coachUsdSoFar ?? 0))
  }, 0)
  const learner = turns.reduce((sum, turn) => sum + (turn.learnerUsd ?? 0), 0)
  return { coachUsd: Number(coach.toFixed(4)), learnerUsd: Number(learner.toFixed(4)), totalUsd: Number((coach + learner).toFixed(4)) }
}

// --- Running a walk --------------------------------------------------------------------------------

/** Bindings a resumed walk must keep: a changed course, model, plugin, connector or backend starts a new walk. */
const FIXED_BINDINGS = ['courseSha256', 'coachModel', 'learnerModel', 'plugin', 'connector', 'backendCommit']

async function walkConversation({ driver, store, plan, walkthrough, control, log, title }) {
  const { walk } = walkthrough
  const reason = control.reason
  // The backend log is read from before the Cockpit's read and the start route, so that their errors count too.
  const logOffset = backendLogOffset()
  const openedAt = new Date()
  const conversation = await driver.openConversation(reason)
  store.appendConversation({ event: 'open', number: conversation.number, reason, startedAt: conversation.startedAt.toISOString(), session: sha(conversation.sessionId).slice(0, 12), harness: control.harness, before: conversation.before })
  const records = []
  let previous = conversation.before
  let end = null
  let error = null
  const flush = (turn, extra = {}) => {
    const record = { ...driver.recordTurn(turn), ...extra, coachUsdSoFar: conversation.host.collector.costUsd ?? 0, learnerUsd: Number((turn.learnerUsd ?? 0).toFixed(4)) }
    store.appendTurn(record)
    records.push(record)
    control.stall = madeProgress(previous, record) ? 0 : control.stall + 1
    previous = record.after
    const done = plan.targetGoalIds.filter(goalId => record.after?.mastered?.includes(goalId)).length
    log(`turn ${record.index} (conversation ${conversation.number}, ${record.step}): ${done}/${plan.targetGoalIds.length} goals, active ${record.after?.activeGoalId ? title(record.after.activeGoalId) : 'none'}, ${record.seconds?.coach ?? '?'} s${control.stall ? `, no progress for ${control.stall}` : ''}`)
    return record
  }
  try {
    const opened = await driver.say(conversation, reason, conversation.prompt, { preparedStart: true })
    flush(opened)
    for (;;) {
      const decision = nextAction({ plan, before: conversation.before, turns: records, paused: control.paused, stall: control.stall, walk, costUsd: control.costUsd(), stopRequested: control.stopRequested })
      if (decision.action === 'end') { end = decision.reason; break }
      if (decision.action === 'pause') {
        flush(await driver.say(conversation, 'pause', walkthrough.pauseText), { pausePart: decision.partId })
        control.paused.add(decision.partId)
        end = 'pause'
        break
      }
      const costBefore = driver.learnerCostUsd
      const turn = await driver.simulated(conversation, decision.escalate ? 'escalation' : 'walk', { persona: decision.escalate ? walkthrough.persona : walk.persona, visibleConversations: [conversation] })
      turn.learnerUsd = driver.learnerCostUsd - costBefore
      flush(turn, decision.escalate ? { escalated: true } : {})
    }
  } catch (caught) {
    error = sanitizeReport(caught.message, driver.secrets)
    end = 'error'
    log(`conversation ${conversation.number} error: ${error}`)
  } finally {
    conversation.host.close()
  }
  const { hygiene, coachUsd } = driver.recordConversation(conversation, { skillLoaded: true, firstSkillPilotTool: CONTEXT, requiredTools: [CONTEXT] })
  const endedAt = new Date()
  const backendErrors = backendLogErrors(backendLogSince(logOffset), openedAt, endedAt, driver.secrets)
  store.appendConversation({ event: 'close', number: conversation.number, endedAt: endedAt.toISOString(), endReason: end, error, hygiene, coachUsd: Number(coachUsd.toFixed(4)), backendErrors })
  log(`conversation ${conversation.number} ended: ${end}; ${records.length} turn(s), ${Math.round((endedAt - conversation.startedAt) / 1000)} s`)
  return { end, error }
}

/** The evidence of a walk: the course digest, the phases, every block, the parts, and the transcript named by its digest. */
export function walkEvidenceDocument({ mode, course, plan, evaluation, bindings, header, turns, conversations, transcript, cost }) {
  const started = conversations[0]?.startedAt ?? null
  const ended = conversations.at(-1)?.endedAt ?? null
  const seconds = conversations.reduce((sum, entry) => sum + (entry.startedAt && entry.endedAt ? (new Date(entry.endedAt) - new Date(entry.startedAt)) / 1000 : 0), 0)
  return {
    schemaVersion: 1, kind: 'course-chat-walk', criterion: 'walk', layer: LAYER, hostAcceptance: 'claude_ai_not_tested',
    landscapeId: course.landscapeId, unitId: plan.rootUnitId, contentSha256: course.courseSha256, autoPilot: MODES[mode], result: evaluation.result, status: header.status,
    reasons: evaluation.reasons, findings: evaluation.findings,
    coachModel: bindings.coachModel, learnerModel: bindings.learnerModel, bindings: { ...bindings, harness: undefined }, harness: header.harnessHistory,
    setup: {
      learner: 'synthetic and fresh, created through the first-party routes of the web app in the schema of the local test backend; nothing restored',
      routes: ['PUT /api/ui/learners/{id}/preferences (AutoPilot)', 'GET /api/ui/learners/{id}/state (the Cockpit before each "Lernen starten")', 'POST /api/ui/learners/{id}/claude/v1/launch (one learning session per conversation)'],
      readsBetweenTurns: 'GET /api/ui/learners/{id}, /mastery, /frontier and /planned, without side effects',
      learnerMessages: 'a plain "weiter" wherever the learner continues, chooses or got a grading; its own work for every goal, closing task and part exam; after a stall the persona of the block walkthrough, which names the recommended choice',
      conversations: 'a learner who comes back for each building block: a conversation ends after the turn that moved on from a block whose closing task it passed; in every part one pause in the middle of a block, resumed in a new conversation',
      learnerModelSees: 'its persona, its own messages and card practice and the coach\'s visible messages of the current conversation; no tool result, solution, rubric or catalog',
      cardComponent: `the headless host shows no component: the program rated the cards a coach opened as "${CARD_RATING}" in the learner's place`,
      decks: 'card decks are no goal of the walk; their cards leave the box only in spaced Verified Recall',
    },
    progress: evaluation.progress, phases: evaluation.phases, sequence: evaluation.sequence, openings: evaluation.openings, parts: evaluation.parts, blocks: evaluation.blocks,
    activations: evaluation.activations, coachTexts: evaluation.coachTexts,
    conversations: conversations.map(entry => ({
      number: entry.number, reason: entry.reason, endReason: entry.endReason ?? null, turns: turns.filter(turn => turn.conversation === entry.number).length,
      startedAt: entry.startedAt ?? null, endedAt: entry.endedAt ?? null, coachUsd: entry.coachUsd ?? null, checksPassed: entry.hygiene?.passed ?? null, failures: entry.hygiene?.failures ?? [],
      backendLogErrors: entry.backendErrors ?? [], error: entry.error ?? null,
    })),
    goalTitles: Object.fromEntries(unique([...plan.targetGoalIds, ...namedGoalIds(turns, course)]).map(goalId => [goalId, course.goals.get(goalId)?.title ?? null])),
    cost, turns: turns.length, conversationSeconds: Math.round(seconds), startedAt: started, finishedAt: ended,
    transcript,
  }
}

export function walkArguments(args) {
  const options = { evidence: true, resume: false, detach: false, manageBackend: false, maxLoad: String(DEFAULT_MAX_LOAD), usageLimit: String(DEFAULT_USAGE_LIMIT) }
  const names = { '--mode': 'mode', '--state-dir': 'stateDir', '--max-load': 'maxLoad', '--usage-limit': 'usageLimit', '--model': 'model', '--learner-model': 'learnerModel', '--claude-bin': 'claudeBin' }
  const flags = { '--no-evidence': ['evidence', false], '--resume': ['resume', true], '--detach': ['detach', true], '--manage-backend': ['manageBackend', true] }
  for (let index = 0; index < args.length; index++) {
    if (flags[args[index]]) { const [key, value] = flags[args[index]]; options[key] = value; continue }
    const name = names[args[index]]
    const value = args[index + 1]
    assert.ok(name && typeof value === 'string' && value && !value.startsWith('--'), USAGE)
    options[name] = value
    index++
  }
  options.maxLoad = Number(options.maxLoad)
  assert.ok(Number.isFinite(options.maxLoad) && options.maxLoad > 0, 'Invalid --max-load')
  options.usageLimit = Number(options.usageLimit)
  assert.ok(options.usageLimit > 0 && options.usageLimit < 1, 'Invalid --usage-limit')
  options.modes = options.mode === 'both' ? ['manual', 'autopilot'] : options.mode ? [options.mode] : []
  assert.ok(options.modes.every(mode => mode in MODES), USAGE)
  assert.ok(!options.stateDir || options.modes.length === 1, '--state-dir needs exactly one mode')
  return options
}

const stateDirectory = (options, mode) => freshDirectory(options.stateDir ?? `${WALKS_DIR}/${mode}`)
const stopping = control => control.stopRequested || control.usage.stopRequested

/** One walk in one mode, new or resumed, until the end of the course or a stop. */
async function walkMode({ mode, store, header, options, context, control: shared }) {
  const { sources, walkthrough, course, plan, cli, backend, connector, bindings, model, learnerModel, snippets } = context
  const autoPilot = MODES[mode]
  const { directory } = store
  const log = line => console.log(`${new Date().toISOString()} [walk ${mode}] ${line}`)
  const title = goalId => course.goals.get(goalId)?.title ?? goalId
  mkdirSync(directory, { recursive: true, mode: 0o700 })
  assert.ok(!store.runningPid(), `The walk in ${relative(root, directory)} is running (PID ${store.runningPid()})`)
  if (options.resume) {
    assert.ok(store.exists() && JSON.stringify(store.header()) === JSON.stringify(header), `The ${mode} walk changed since the resume checks`)
  } else {
    assert.ok(!store.exists(), `A walk exists in ${relative(root, directory)}; resume it with --resume or use another --state-dir`)
    // A fresh learner of the course with AutoPilot as the mode needs it and nothing else, as a new learner has it.
    const learnerId = await backend.freshLearner(context.suite.learnerProfiles[context.walkthrough.course.learnerProfile], autoPilot)
    const state = await backend.observe(learnerId)
    assert.deepEqual(state.mastered, [], 'The fresh learner already has results')
    assert.equal(state.autoPilot, autoPilot, 'AutoPilot is not set as the walk needs it')
    header = { schemaVersion: 1, kind: 'course-walk-state', mode, autoPilot, learnerId, createdAt: new Date().toISOString(), status: 'running', bindings, harnessHistory: [] }
  }
  const harness = harnessDigests(root, WALK_HARNESS)
  if (JSON.stringify(header.harnessHistory.at(-1)?.harness) !== JSON.stringify(harness)) header.harnessHistory.push({ fromConversation: (store.conversations().at(-1)?.number ?? 0) + 1, harness })
  if (bindings.claudeCodeVersion !== header.bindings.claudeCodeVersion) header.notes = { ...header.notes, claudeCode: `Claude Code ${header.bindings.claudeCodeVersion} at the start, ${bindings.claudeCodeVersion} from a resumption on` }
  header.status = 'running'
  store.saveHeader(header)
  writeFileSync(store.files.pid, `${process.pid}\n`, { mode: 0o600 })

  const recorded = store.turns()
  const driver = new ChatDriver({
    sources, walkthrough, cli, backend, connector, model, learnerModel, learnerId: header.learnerId, taskIds: plan.taskIds, log, usage: shared.usage,
    firstConversation: (store.conversations().at(-1)?.number ?? 0) + 1, firstTurn: (recorded.at(-1)?.index ?? -1) + 1,
  })
  shared.drivers.add(driver)
  const committed = walkCost(recorded, store.conversations())
  const control = {
    paused: new Set(recorded.filter(turn => turn.step === 'pause').map(turn => turn.pausePart)), stall: 0, harness,
    get stopRequested() { return stopping(shared) },
    // The walk so far: earlier runs from the state, this run from its conversations and learner messages.
    costUsd: () => committed.totalUsd + driver.learnerCostUsd + driver.conversations.reduce((sum, entry) => sum + (entry.host.collector.costUsd ?? 0), 0),
  }
  // When one of the two modes finished before the interruption, recheck its state without opening another chat.
  const alreadyDone = mastered(recorded.at(-1)?.after)
  let status = plan.targetGoalIds.every(goalId => alreadyDone.has(goalId)) ? 'complete' : 'running'
  let hostFailures = 0
  try {
    while (status === 'running') {
      control.reason = nextReason(store.turns())
      // Check on resumption too, before opening a host or charging for its first turn.
      if (control.costUsd() >= walkthrough.walk.maxUsd) { status = 'budget'; break }
      await waitForLoad(options.maxLoad, log, { stopRequested: () => control.stopRequested })
      if (control.stopRequested) { status = 'interrupted'; break }
      const { end, error } = await walkConversation({ driver, store, plan, walkthrough, control, log, title })
      if (['complete', 'stalled', 'budget', 'interrupted'].includes(end)) { status = end; break }
      // A learner model that fails (its sign-in, its budget) fails again; a host process that failed gets a new conversation.
      if (end === 'error' && /Simulated learner|Claude Code answered with an error|unexpected model in the assistant stream/u.test(error ?? '')) { status = 'error'; break }
      hostFailures = end === 'error' ? hostFailures + 1 : 0
      if (hostFailures >= MAX_HOST_FAILURES) { status = 'error'; break }
    }
  } catch (caught) {
    // A conversation that could not be opened (the backend, the start route) ends the run; the walk resumes later.
    status = 'error'
    log(`run error: ${sanitizeReport(caught.message, driver.secrets)}`)
  } finally {
    if (status === 'error') shared.stopRequested = true
    driver.cleanup()
    shared.drivers.delete(driver)
  }

  const final = await backend.observe(header.learnerId, plan.taskIds, true).catch(() => null)
  const finalSha256 = store.saveFinal(final)
  const turns = store.turns()
  const conversations = store.conversations()
  header.status = status
  store.saveHeader(header)
  const evaluation = evaluateWalk({
    mode, plan, turns, conversations, final, pauseText: walkthrough.pauseText, coverageMinimum: walkthrough.taskCoverageMinimum, snippets,
    resumeWindow: walkthrough.rounds.entry + 1, locale: walkthrough.course.locale, status, titles: new Map([...course.goals].map(([id, goal]) => [id, goal.title])), connectorTools: connector.modelTools,
    notes: { harness: header.harnessHistory.length > 1 ? `the harness changed during the walk, from conversation ${header.harnessHistory.slice(1).map(entry => entry.fromConversation).join(', ')} on` : null, ...header.notes },
  })
  // The full transcript stays outside the repository beside the state; the evidence names it by its digest.
  const transcriptBytes = `${JSON.stringify({ mode, courseSha256: course.courseSha256, turns: turns.map(({ after, ...turn }) => ({ ...turn, state: { activeGoalId: after?.activeGoalId ?? null, mastered: plan.targetGoalIds.filter(goalId => after?.mastered?.includes(goalId)).length, stateVersion: after?.stateVersion ?? null } })) }, null, 1)}\n`
  const transcriptFile = join(directory, `walk-${mode}-transcript.json`)
  writeFileSync(transcriptFile, transcriptBytes, { mode: 0o600 })
  const transcript = { file: relative(root, transcriptFile), finalSha256, sha256: `sha256:${sha(transcriptBytes)}`, bytes: Buffer.byteLength(transcriptBytes), note: 'kept outside the repository; the full inventory of turns, named by its SHA-256' }
  const cost = walkCost(turns, conversations)
  const document = walkEvidenceDocument({ mode, course, plan, evaluation, bindings, header, turns, conversations, transcript, cost })
  const bytes = `${JSON.stringify(document, null, 2)}\n`
  assert.ok(Buffer.byteLength(bytes) < 1024 * 1024, 'The walk evidence would exceed 1 MB')
  const file = walkEvidenceFileName(mode)
  writeFileSync(join(directory, file), bytes, { mode: 0o600 })
  const record = {
    unitId: plan.rootUnitId, criterion: 'walk', autoPilot, file, sha256: `sha256:${sha(bytes)}`, contentSha256: course.courseSha256, result: document.result,
    reader: `Automated whole-course chat walk: coach ${model} with plugin ${sources.candidate.name} ${sources.candidate.version} in headless Claude Code, learner model ${learnerModel}`,
    date: (document.finishedAt ?? new Date().toISOString()).slice(0, 10),
  }
  writeFileSync(join(directory, 'record.json'), `${JSON.stringify(record, null, 2)}\n`, { mode: 0o600 })
  log(`${status}: ${document.result} (${evaluation.progress.completed}/${evaluation.progress.targets} goals; ${document.reasons.length} reason(s), ${document.findings.length} finding(s)); ${document.turns} turns in ${conversations.length} conversations, ${document.conversationSeconds} s, ${cost.totalUsd} USD; evidence ${relative(root, join(directory, file))}`)
  if (!store.runningPid() || store.runningPid() === process.pid) writeFileSync(store.files.pid, '')
  return { mode, status, record, document, file, bytes }
}

function backendCommand(command) {
  const result = spawnSync(process.execPath, ['scripts/claude_plugin_e2e.mjs', 'backend', command], { cwd: root, env: childEnvironment(), stdio: 'inherit', timeout: 20 * 60_000 })
  assert.equal(result.status, 0, `backend ${command} failed`)
}

/** Every walk of a run is checked before any starts or detaches, so that a refused mode never leaves the other one running alone. */
export function preflight(options, walkthrough) {
  const registered = registeredFiles(walkthrough)
  return options.modes.map(mode => {
    assert.ok(!options.evidence || !registered.has(walkEvidenceFileName(mode)), `${walkEvidenceFileName(mode)} is registered in review.json; remove the record before replacing its evidence`)
    const store = new WalkStore(stateDirectory(options, mode))
    assert.ok(!store.runningPid(), `The walk in ${relative(root, store.directory)} is running (PID ${store.runningPid()})`)
    assert.ok(options.resume ? store.exists() : !store.exists(), options.resume ? `No walk to resume in ${relative(root, store.directory)}` : `A walk exists in ${relative(root, store.directory)}; resume it with --resume or use another --state-dir`)
    return { mode, store }
  })
}

/** Check every saved walk before starting a host. Keep the common backend alive until both walks have finished. */
export async function runWalkModes({ walks, options, context, control, run = walkMode, staggerMs = 15_000 }) {
  if (options.resume) {
    for (const walk of walks) {
      const { mode, store } = walk
      const header = store.header()
      assert.equal(header.mode, mode, 'The walk in this directory has another mode')
      for (const key of FIXED_BINDINGS) assert.deepEqual(context.bindings[key], header.bindings[key], `The ${mode} walk is bound to another ${key}; start a new walk`)
      for (const turn of store.turns()) {
        assert.equal(turn.coachModel, header.bindings.coachModel, 'Unverified coach model in the saved walk')
        assert.equal(turn.learnerModel, turn.preparedStart || turn.step === 'pause' ? null : header.bindings.learnerModel, 'Unverified learner model in the saved walk')
      }
      store.conversations()
      walk.header = header
    }
    for (const { mode, header } of walks) {
      const learner = await context.backend.json('GET', `/api/ui/learners/${header.learnerId}`)
      assert.ok(learner, `The learner of the ${mode} walk no longer exists in the test backend`)
      assert.equal(learner.autoPilot, MODES[mode], `AutoPilot no longer matches the ${mode} walk`)
    }
  }
  const results = await Promise.allSettled(walks.map(async (walk, slot) => {
    try {
      if (slot && staggerMs) await sleep(slot * staggerMs)
      if (stopping(control)) return null
      const outcome = await run({ ...walk, options, context, control })
      if (outcome.status === 'error') control.stopRequested = true
      return outcome
    } catch (error) {
      control.stopRequested = true
      throw error
    }
  }))
  const failed = results.find(result => result.status === 'rejected')
  if (failed) throw failed.reason
  return results.map(result => result.value).filter(Boolean)
}

async function runWalks(rest) {
  const options = walkArguments(rest)
  assert.ok(options.modes.length, USAGE)
  const walkthrough = validateWalkthroughConfig(readJson(resolve(root, WALKTHROUGH_CONFIG)))
  const walks = preflight(options, walkthrough)
  if (options.detach) {
    // Detached: the same walks in their own process group, with their output in the walks directory.
    const logDirectory = freshDirectory(WALKS_DIR)
    mkdirSync(logDirectory, { recursive: true, mode: 0o700 })
    const logFile = join(logDirectory, `walk-${options.modes.join('-')}-${new Date().toISOString().replaceAll(':', '-')}.log`)
    const output = openSync(logFile, 'a', 0o600)
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), 'run', ...rest.filter(arg => arg !== '--detach')], { cwd: root, detached: true, stdio: ['ignore', output, output], env: childEnvironment() })
    closeSync(output)
    child.unref()
    console.log(`Walk started detached: PID ${child.pid}; log ${relative(root, logFile)}. Status: node scripts/claude_course_walk.mjs status --mode ${options.modes.length === 2 ? 'both' : options.modes[0]}; stop after the current turn: kill ${child.pid}`)
    return null
  }
  const sources = checkedSources()
  const course = readCourse(walkthrough)
  const plan = walkPlan(course)
  assert.deepEqual(plan.otherGoalIds, [], 'The course has goals that are neither an opening, a goal of a block nor a deck')
  const model = options.model ?? sources.config.model
  const learnerModel = options.learnerModel ?? walkthrough.learnerModel
  for (const value of [model, learnerModel]) assert.match(value, /^claude-[a-z0-9-]{3,60}$/u, 'Invalid model')
  const cli = resolveCli(options.claudeBin)
  assert.ok(compareVersions(cli.version, sources.config.minimumCliVersion) >= 0, `Claude Code ${cli.version} is too old; ${sources.config.minimumCliVersion} or newer is required`)
  const log = line => console.log(`${new Date().toISOString()} ${line}`)
  const shared = { stopRequested: false, drivers: new Set(), usage: usageMonitor(log, options.usageLimit) }
  let signals = 0
  const stop = signal => {
    signals++
    if (signals === 1) { shared.stopRequested = true; log(`${signal}: the walk stops after the current turn; send it again to stop at once`); return }
    for (const driver of shared.drivers) driver.closeAll()
    process.exit(130)
  }
  process.on('SIGINT', stop)
  process.on('SIGTERM', stop)
  let startedBackend = false
  if (options.manageBackend && !(await new WalkthroughBackend({ config: sources.config, state: {} }).healthy())) {
    await waitForLoad(options.maxLoad, log, { stopRequested: () => stopping(shared) })
    if (stopping(shared)) { process.exitCode = 1; return [] }
    log('starting the test backend')
    backendCommand('start')
    startedBackend = true
  }
  try {
    const backend = new WalkthroughBackend({ config: sources.config, state: readBackendState() })
    assert.ok(await backend.healthy(), 'The test backend is not reachable. Run: node scripts/claude_plugin_e2e.mjs backend start, or pass --manage-backend')
    const connector = await backend.connectorInfo(await backend.accessToken())
    assert.deepEqual(toolInputDifferences(connector), [], 'ai/claude/plugin-e2e/tool-inputs.json no longer equals the connector tools')
    const bindings = runBindings({ sources, walkthrough, course, cli, connector, model, learnerModel })
    const snippets = new Map(plan.taskIds.map(taskId => [taskId, examSnippets(course, taskId, walkthrough.course.locale)]))
    const context = { sources, suite: sources.suite, walkthrough, course, plan, cli, backend, connector, bindings, model, learnerModel, snippets }
    const outcomes = await runWalkModes({ walks, options, context, control: shared })
    // Only a walk that reached the end of the course goes into the course, and only after every walk of this run ended:
    // a written evidence file is a pinned runtime input, so a running test backend fails closed until it restarts.
    const complete = outcomes.filter(outcome => outcome.status === 'complete')
    if (options.evidence && complete.length) {
      for (const outcome of complete) writeFileSync(join(evidenceDirectoryOf(walkthrough), outcome.file), outcome.bytes)
      log(`${complete.map(outcome => outcome.file).join(' and ')} written into ${relative(root, evidenceDirectoryOf(walkthrough))}; restart the test backend before further runs`)
    }
    console.log('Records for reviews/building-blocks/review.json (not added):')
    console.log(JSON.stringify(outcomes.map(outcome => outcome.record), null, 2))
    if (outcomes.length !== walks.length || outcomes.some(outcome => outcome.status !== 'complete' || outcome.record.result !== 'confirmed')) process.exitCode = 1
    return outcomes
  } finally {
    if (startedBackend) { log('stopping the test backend this walk started'); backendCommand('stop') }
  }
}

function status(rest) {
  const options = walkArguments(rest)
  const modes = options.modes.length ? options.modes : Object.keys(MODES)
  for (const mode of modes) {
    const directory = stateDirectory(options, mode)
    const store = new WalkStore(directory)
    if (!store.exists()) { console.log(`walk ${mode}: none in ${relative(root, directory)}`); continue }
    const header = store.header()
    const turns = store.turns()
    const conversations = store.conversations()
    const pid = store.runningPid()
    const last = turns.at(-1)
    const cost = walkCost(turns, conversations)
    console.log(`walk ${mode} (${relative(root, directory)}): ${pid ? `running, PID ${pid}` : header.status}; ${turns.length} turn(s) in ${conversations.length} conversation(s), ${last?.after?.mastered?.length ?? 0} result(s) stored, ${cost.totalUsd} USD so far; updated ${header.updatedAt}`)
  }
}

function check() {
  const walkthrough = validateWalkthroughConfig(readJson(resolve(root, WALKTHROUGH_CONFIG)))
  const course = readCourse(walkthrough)
  const plan = walkPlan(course)
  assert.ok(plan.courseOpeningId, 'The course has no opening')
  assert.deepEqual(plan.otherGoalIds, [], 'The course has goals that are neither an opening, a goal of a block nor a deck')
  assert.ok(plan.parts.every(part => part.pause), 'A part has no block for its pause')
  const counts = plan.taskIds.map(taskId => ({ taskId, label: plan.blockOf.get(taskId).label, snippets: examSnippets(course, taskId, walkthrough.course.locale).taskSnippets.length }))
  const thin = counts.filter(entry => entry.snippets < 2)
  console.log(`Course ${course.landscapeId}: ${plan.blocks.length} building blocks, ${plan.openings.length} openings, ${plan.targetGoalIds.length} goals to complete, ${plan.decks.length} card decks (no goal of the walk); courseSha256 ${course.courseSha256}`)
  for (const part of plan.parts) console.log(`  ${part.title}: ${part.blockIds.length} blocks, pause in ${part.pause.label} after ${part.pause.afterGoals} goal(s)`)
  console.log(`  closing tasks: ${Math.min(...counts.map(entry => entry.snippets))} to ${Math.max(...counts.map(entry => entry.snippets))} formulas for the whole-task check${thin.length ? `; fewer than 2 in ${thin.map(entry => entry.label).join(', ')}` : ''}`)
  console.log(`  evidence ${walkEvidenceFileName('manual')} and ${walkEvidenceFileName('autopilot')} in ${relative(root, evidenceDirectoryOf(walkthrough))}; state below ${WALKS_DIR}/<mode>`)
  assert.deepEqual(thin, [], 'A closing task has too few formulas to check that it was shown whole')
  console.log('Course walk configuration checked; NO MODEL TESTS EXECUTED.')
}

export async function main(argv = process.argv.slice(2)) {
  const [command, ...rest] = argv
  assert.ok(['check', 'run', 'status'].includes(command), USAGE)
  if (command === 'check') return check()
  if (command === 'status') return status(rest)
  return runWalks(rest)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(error.message); process.exitCode = 1 })
