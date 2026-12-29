/**
 * M9 criterion 4, the whole walk (docs/concept/curriculum-quality-and-human-trial.en.md, section 1.6): one fresh learner
 * per mode walks the whole course in chat, from the course opening through every building block and part exam to the
 * end of the course, once without and once with AutoPilot. Nothing is restored: the learner has what a new learner of
 * the course has. Wherever a learner continues or chooses it answers a plain "weiter"; it does the work of every goal,
 * closing task and part exam itself. In every part it pauses once in the middle of a block and resumes in a new
 * conversation. A learner comes back for each building block: the conversation ends after the turn that moved on to a
 * goal outside the block whose closing task was just passed, and the next one starts with "Lernen starten".
 *
 * With `--course <subject>` the learner walks a half-year or grade of a school course (`--term`, from Q1 on with `--level`)
 * or the named building blocks (`--blocks`) instead. It starts with the results the selected blocks need from outside, its
 * learning focus is their section of the view, and it pauses once in the middle of every block. The order of the blocks is
 * the backend's choice. A further goal of that section that it cannot finish in chat, such as an exam that asks for a photo of
 * a drawing, it leaves open and asks for the next goal of a block on offer by its title. Every block is judged on its own
 * turns: a confirmed one gets its own evidence file, also when another block failed. The files wait beside the state until
 * `record` enters them into the register of the subject.
 *
 * With `--part <part> --level SekI|GK|LK` it walks one part of the way through a whole course that no block shows: the seam
 * between two terms (`E1-E2`), from the closing task of the first term's last block to the first goal of the next term, or
 * the complete paper at its end (`exam`), whose tasks the learner chooses as the paper allows. The learner has passed
 * everything before it, also what the course assumes from earlier grades and other subjects, and set no focus. The way from the first goal to the last without a model is the part `route`
 * (scripts/claude_course_route.mjs).
 *
 * Test-only; never imported by the runtime. It drives its chats with the ChatDriver of scripts/claude_block_walkthrough.mjs
 * (headless Claude Code with the published plugin files against the local test backend; see that file for the layer).
 * The state lies below tmp/claude-block-walkthrough/walks/<mode>/, that of a school course below walks/<selection>/<mode>/:
 * walk.json, one line per turn in turns.jsonl and one line per opened and per closed conversation in conversations.jsonl,
 * each written when it happens. An interrupted walk resumes from these files and from the learner's state in the test
 * backend, in a new conversation (--resume). The evidence walk-<mode>.json binds the course digest of the central M9
 * report and is written into the course's evidence directory when the walk reached the end of the course, after every
 * walk of the run ended (any .json below curricula/ is a pinned runtime input of the backend, which fails closed when one
 * changes); the full transcript stays outside the repository beside the state, named in the evidence by its SHA-256.
 */
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, statSync, truncateSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { checkedSources, childEnvironment, compareVersions, readBackendState, resolveCli, sanitizeReport, toolInputDifferences } from './claude_plugin_e2e.mjs'
import { CONTEXT, LEARNING_STATE_WRITE_TOOLS, MASTERY, READ_TOOL, SKILL_TOOL } from './claude_plugin_e2e_assertions.mjs'
import {
  CARD_RATING, ChatDriver, DEFAULT_MAX_LOAD, DEFAULT_USAGE_LIMIT, EXAM_EVALUATION, HARNESS, LAYER, MODES, PHASES, WALKTHROUGH_CONFIG, WalkthroughBackend,
  assertOwnBlock, backendLogErrors, backendLogOffset, backendLogSince, cardPracticeProblems, choiceFinding, choiceHolds, choiceProblem, chooserLabel, coachTextFindings, describeTextFinding,
  evidenceDirectoryOf, evidenceFileName, examPass, examProblems, examReview, examSnippets, findUnitCourse, forCourse, freshDirectory, goalActivations, harnessDigests, isCall, isOrientation,
  learnerContinues, mastered, namedGoalIds, priorGoalIds, programEnvironment, readCourse, readJson, readSchoolCourse, recordedScoreStated, recoveredCall, registeredFiles, researchNote, root, runBindings, schoolLabel, seededGoalIds,
  sha, turnContext, unique, usageMonitor, validateWalkthroughConfig, waitForLoad, writeState,
} from './claude_block_walkthrough.mjs'

const WALKS_DIR = 'tmp/claude-block-walkthrough/walks'
/** The files a walk executes or reads: those of a block run and this script. */
export const WALK_HARNESS = [...HARNESS, 'scripts/claude_course_walk.mjs']
const RECALL_RECORD = 'record_skillpilot_verified_recall_results'
const MAX_HOST_FAILURES = 3
/** The course levels of `--level` and the level of the blocks each of them walks. */
const COURSE_LEVELS = { GK: 'G', LK: 'L' }
/** The courses of a subject without a Land (app/scripts/lib/schoolCourseQuality.ts) and the variant that serves their learner. */
export const WHOLE_COURSES = {
  SekI: { key: 'seki', levels: ['I'], variant: 'SekI' },
  GK: { key: 'gk', levels: ['E', 'G'], variant: null },
  LK: { key: 'lk', levels: ['E', 'G', 'L', 'X'], variant: 'LK' },
}
const TERMS = ['5', '6', '7', '8', '9', '10', 'E1', 'E2', 'Q1', 'Q2', 'Q3', 'Q4', 'frei']
/** The complete paper at the end of a course, as walkParts names it. */
export const EXAM_PART = 'exam'
/** What a part of the way shows. Pause and resumption are evidence of the single block. */
export const PART_PHASES = ['entry', 'assessment', 'feedback', 'nextStep', 'instruction']
/** The connector refuses the evaluation of an exam with a longer rubric step (CoachToolFacade.ExamScoringStep.MAX_DESCRIPTION_LENGTH). */
export const MAX_RUBRIC_STEP = 4000
const USAGE = 'Usage: node scripts/claude_course_walk.mjs check [--course planck]'
  + ' | run --mode manual|autopilot|both [--resume] [--state-dir tmp/PATH (one mode)] [--detach] [--manage-backend] [--max-load N] [--usage-limit SHARE] [--model ID] [--learner-model ID] [--claude-bin PATH] [--no-evidence]'
  + ' | status [--mode manual|autopilot|both] [--state-dir tmp/PATH (one mode)]'
  + '; a selection of a school course: check, run, status and record --mode manual|autopilot|both take --course SUBJECT with --term TERM [--level GK|LK], --blocks LABEL,... or --part TERM-TERM|exam --level SekI|GK|LK'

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

export const isDeck = goal => goal?.type === 'atomic' && [goal.nodeKind, goal.semanticKind].includes('memory')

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

/**
 * The building blocks one walk of a school course takes, in the order of its course file: a half-year or grade, from Q1 on with
 * the course level, or the named blocks. `variant` names the entry under `levels` whose view and learner serve them, if any.
 */
export function chooseBlocks(file, { term, level, blocks: labels }) {
  const all = file.blocks.map(block => ({ ...block, label: schoolLabel(block.titleEn) }))
  let chosen
  if (labels) {
    const wanted = labels.split(',')
    const unknown = wanted.filter(label => !all.some(block => block.label === label))
    assert.ok(!unknown.length, `Unknown building block(s): ${unknown.join(', ')}`)
    chosen = all.filter(block => wanted.includes(block.label))
    chosen.forEach(assertOwnBlock)
  } else {
    const ofTerm = all.filter(block => block.term === term)
    assert.ok(ofTerm.length, `Unknown term ${term}; known: ${unique(all.map(block => block.term)).join(', ')}`)
    const split = unique(ofTerm.map(block => block.level)).length > 1
    assert.equal(Boolean(level), split, split ? `${term} needs --level GK or LK` : `${term} has no separate course levels; leave out --level`)
    chosen = split ? ofTerm.filter(block => block.level === COURSE_LEVELS[level]) : ofTerm
  }
  const lower = chosen.filter(block => block.level === 'I').length
  assert.ok(!lower || lower === chosen.length, 'Blocks of the lower and of the upper stage need separate walks')
  return {
    name: labels ? `blocks-${sha(chosen.map(block => block.id).join()).slice(0, 8)}` : [term, level].filter(Boolean).join('-').toLowerCase(),
    variant: lower ? 'SekI' : chosen.some(block => ['L', 'X'].includes(block.level)) ? 'LK' : null,
    // Keep shared sections in the focus comparison so a mixed term cannot become the focus of its own blocks.
    openingIds: [file.openingIds[lower ? 'SekI' : 'SekII']], unitIds: all.map(block => block.id), blocks: chosen.filter(block => !block.from),
  }
}

/** The course cut to the selection, with the digest of these blocks alone: a change elsewhere leaves the walk valid. */
export function selectedCourse(course, chosen) {
  const complete = new Map(course.blocks.map(block => [block.unitId, block]))
  const open = chosen.blocks.filter(block => !complete.has(block.id)).map(block => block.label)
  assert.ok(!open.length, `Not complete, a goal or the closing task is missing: ${open.join(', ')}`)
  const blocks = chosen.blocks.map(block => complete.get(block.id))
  return { ...course, blocks, courseSha256: `sha256:${sha(JSON.stringify(blocks.map(block => [block.unitId, block.contentSha256])))}` }
}

/**
 * The learning focus of a selection in the learner's view: the lowest section above the blocks that holds exactly them, such as
 * a half-year with its further tasks, otherwise the sections of the blocks themselves. With every goal below that focus.
 */
export function selectionFocus(view, chosen) {
  const wanted = chosen.blocks.map(block => block.id)
  const under = node => (node.children ?? []).flatMap(child => [child, ...under(child)])
  const blocksBelow = node => under(node).filter(child => chosen.unitIds.includes(child.id)).map(child => child.id)
  const sections = view.rootNodes.flatMap(node => [node, ...under(node)]).filter(node => node.kind === 'structure')
  const holdsExactly = node => { const below = blocksBelow(node); return below.length === wanted.length && below.every(id => wanted.includes(id)) }
  const section = sections.filter(node => !chosen.unitIds.includes(node.id) && holdsExactly(node)).at(-1)
  const nodes = section ? [section] : wanted.map(id => sections.find(node => node.id === id))
  assert.ok(nodes.every(Boolean), `The view ${view.viewId} has no section for a selected building block`)
  return {
    title: section?.label ?? null, focusIds: nodes.map(node => `composition:${view.viewId}:structure:${node.id}`),
    goalIds: unique(nodes.flatMap(node => under(node).filter(child => child.kind === 'goalEntry').map(child => child.goalId))),
  }
}

/**
 * The walk through a selection of a school course: every block is a part of its own, with its pause while its middle goal is in
 * progress. The other goals of the focus (further tasks, card decks) belong to no block; the walk does those the coach offers on
 * its way. `learner` is what the learner needs before the walk, given like one block (prepareLearner).
 */
export function selectionPlan(course, chosen, focus) {
  const { blocks } = course
  const targetGoalIds = blocks.flatMap(block => [...block.goalIds, block.taskId])
  const missing = targetGoalIds.filter(id => !focus.goalIds.includes(id))
  assert.ok(!missing.length, `Goals of the selection lie outside its learning focus: ${missing.join(', ')}`)
  const others = focus.goalIds.filter(id => !targetGoalIds.includes(id))
  const decks = others.filter(id => isDeck(course.goals.get(id)))
  const taskIds = blocks.map(block => block.taskId)
  return {
    rootUnitId: null, courseOpeningId: null, openings: [], blocks, decks, targetGoalIds, otherGoalIds: others.filter(id => !decks.includes(id)), taskIds,
    // Further exams on a goal of these blocks, wherever they stand in the view: doing one is work on the block.
    examIds: [...course.goals.values()].filter(goal => goal.examData && goal.requires?.some(id => targetGoalIds.includes(id))).map(goal => goal.id),
    // The deck of a later folder also asks for its cards as soon as the goals of these cards are passed.
    courseDecks: [...course.goals.values()].filter(goal => isDeck(goal)).map(goal => goal.id),
    parts: blocks.map(block => ({
      partId: block.unitId, title: block.title, openingId: null, blockIds: [block.unitId],
      pause: { unitId: block.unitId, label: block.label, afterGoals: Math.floor(block.goalIds.length / 2) },
    })),
    blockOf: new Map(blocks.flatMap(block => [...block.goalIds, block.taskId].map(id => [id, block]))),
    selection: {
      name: chosen.name, focus: focus.title ?? 'the selected building blocks', focusIds: focus.focusIds,
      blocks: blocks.map(({ unitId, label, goalIds, taskId, contentSha256 }) => ({ unitId, label, goalIds, taskId, contentSha256 })),
    },
    learner: { goalIds: targetGoalIds, taskId: null, taskIds, openingIds: chosen.openingIds, focusIds: focus.focusIds, scopeGoalIds: focus.goalIds },
  }
}

/**
 * A part of the way through a whole course: the seam between two terms (`E1-E2`, and `Q3-frei` to the extensions of the
 * advanced course) or the complete paper at the end (`exam`).
 * `before` names the blocks the learner has passed, `practiceIds` the further tasks of their terms, `closing` the block whose
 * closing task ends the first term, `next` the blocks of the term after it.
 */
export function choosePart(file, { part, level }) {
  const whole = WHOLE_COURSES[level]
  assert.ok(whole, `--part needs --level ${Object.keys(WHOLE_COURSES).join(', ')}`)
  const blocks = file.blocks.filter(block => whole.levels.includes(block.level))
  const terms = TERMS.filter(term => blocks.some(block => block.term === term))
  const known = [...terms.slice(1).map((term, index) => `${terms[index]}-${term}`), EXAM_PART]
  assert.ok(known.includes(part), `Unknown part ${part}; known: ${known.join(', ')}`)
  const [from, to = null] = part === EXAM_PART ? [terms.at(-1)] : part.split('-')
  // Q4 holds the papers themselves, so they are open before the paper. On the map the extensions without a fixed half-year (`frei`)
  // follow them: whoever goes on into the extensions has passed them too, otherwise the way leads into the papers first.
  const passed = term => term === 'Q4' ? to === 'frei' : TERMS.indexOf(term) <= TERMS.indexOf(from)
  const before = blocks.filter(block => passed(block.term))
  return {
    name: `${whole.key}-${part.toLowerCase()}`, variant: whole.variant, part, whole: whole.key, from, to,
    openingIds: [file.openingIds[whole.variant === 'SekI' ? 'SekI' : 'SekII']], before: before.map(block => block.id),
    practiceIds: [...before.flatMap(block => block.practiceIds ?? []), ...(file.practice ?? []).filter(entry => passed(entry.term)).flatMap(entry => entry.taskIds)],
    closing: to ? before.filter(block => block.term === from).at(-1).id : null, next: blocks.filter(block => to && block.term === to).map(block => block.id),
  }
}

/**
 * The walk through such a part. Its tasks are given like blocks without goals of their own: the closing task of a seam, or the
 * tasks of the paper the learner chooses. Where a paper leaves a choice, the learner takes its first tasks and the last one, so
 * that the walk shows a choice other than the order of the course. `finished` says when the part is walked.
 */
export function partPlan(course, chosen, view) {
  const whole = course.wholeCourses.find(entry => entry.course === chosen.whole)
  assert.ok(whole?.walk?.[chosen.part], `The report knows no part ${chosen.part} of ${chosen.whole}`)
  const byId = new Map(course.blocks.map(block => [block.unitId, block]))
  const blockOfId = id => { assert.ok(byId.has(id), `Not complete, a goal or the closing task is missing: ${id}`); return byId.get(id) }
  const goalsOf = id => [...blockOfId(id).goalIds, blockOfId(id).taskId]
  const under = nodes => nodes.flatMap(node => [node, ...under(node.children ?? [])])
  const entries = under(view.rootNodes).filter(node => node.kind === 'goalEntry')
  const regular = new Set(entries.filter(node => node.projectionRole !== 'prerequisiteOnly').map(node => node.goalId))
  const decks = [...regular].filter(id => isDeck(course.goals.get(id)))
  const taskBlock = ({ taskId, title, titleEn, maxPoints, passingPoints, material }) => ({ unitId: taskId, label: schoolLabel(titleEn ?? title), title, partId: null, goalIds: [], taskId, maxPoints, passingPoints, material })
  // What the course assumes from earlier grades and other subjects belongs to what lies before the part.
  const assumed = priorGoalIds(course.goals, { goalIds: unique([...regular, ...whole.unitIds.filter(id => byId.has(id)).flatMap(goalsOf)]), taskId: null })
  const passed = unique([...chosen.before.flatMap(goalsOf), ...chosen.practiceIds.filter(id => regular.has(id)), ...assumed])
  const paper = chosen.part === EXAM_PART ? whole.papers[0] : null
  assert.ok(chosen.part !== EXAM_PART || paper, `The course ${chosen.whole} has no complete paper yet`)
  const closing = chosen.closing && blockOfId(chosen.closing)
  const blocks = paper ? paper.parts.flatMap(({ choose, tasks }) => [...tasks.slice(0, choose - 1), tasks.at(-1)]).map(taskBlock)
    : [{ ...taskBlock({ ...closing, taskId: closing.taskId, title: closing.title, titleEn: closing.titleEn }), label: closing.label }]
  const taskIds = blocks.map(block => block.taskId)
  const nextGoalIds = chosen.next.flatMap(goalsOf)
  const targetGoalIds = [...taskIds, ...nextGoalIds]
  const passedAny = (snapshot, ids) => ids.some(id => mastered(snapshot).has(id))
  return {
    rootUnitId: null, courseOpeningId: null, openings: [], parts: [], blocks, decks, courseDecks: decks, targetGoalIds, otherGoalIds: [], examIds: [], taskIds,
    blockOf: new Map([...nextGoalIds.map(id => [id, chosen.next.map(blockOfId).find(block => [...block.goalIds, block.taskId].includes(id))]), ...blocks.map(block => [block.taskId, block])]),
    finished: snapshot => taskIds.every(id => mastered(snapshot).has(id)) && (!nextGoalIds.length || passedAny(snapshot, nextGoalIds)),
    part: { name: chosen.part, whole: chosen.whole, from: chosen.from, to: chosen.to, contentSha256: whole.walk[chosen.part], nextGoalIds,
      ...(paper && { paper: { id: paper.id, title: paper.title, minutes: paper.minutes, passShare: paper.passShare, leftOut: paper.parts.flatMap(part => part.tasks).map(task => task.taskId).filter(id => !taskIds.includes(id)) } }) },
    selection: { name: chosen.name, focus: 'the whole course', focusIds: null, blocks: blocks.map(({ unitId, label, goalIds, taskId }) => ({ unitId, label, goalIds, taskId })) },
    learner: { goalIds: [...taskIds, ...nextGoalIds], taskId: null, taskIds, openingIds: chosen.openingIds, focusIds: null, scopeGoalIds: unique(entries.map(node => node.goalId)),
      passedIds: passed.filter(id => !targetGoalIds.includes(id)), openingsFor: taskIds },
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

/**
 * The part whose pause is due: the learner stands in its pause block with the planned number of the block's goals done. In a
 * selection every block pauses while a goal of its own is in progress: its middle goal, and the only goal of a block after a real
 * answer of the learner on it (`answered`). A goal can be stored before that moment came; then the pause falls at the closing task.
 */
export function pauseDue(plan, snapshot, paused, learnerTurns, answered = new Set()) {
  const done = mastered(snapshot)
  if (plan.selection) {
    const active = snapshot?.activeGoalId
    const block = done.has(active) ? null : plan.blockOf.get(active)
    const part = plan.parts.find(entry => entry.partId === block?.unitId)
    if (!part || paused.has(part.partId)) return null
    const middle = block.goalIds.filter(goalId => done.has(goalId)).length >= part.pause.afterGoals && (block.goalIds.length > 1 || answered.has(active))
    return active === block.taskId || (learnerTurns >= 1 && middle) ? part : null
  }
  if (learnerTurns < 1) return null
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

/** The goals on which the learner gave a real answer in these turns of one conversation: one that asks to go on, also after card practice, is none. */
function answeredGoals(turns, before) {
  const work = turns.map(turn => learnerContinues(turn.learner) ? { ...turn, learner: '' } : turn)
  return new Set(turnContext(work, [{ number: turns[0]?.conversation, before }]).firstAnswer.keys())
}

/**
 * The turns since a goal outside the focus of the selection became active; 0 while the walk stays in the focus. Card practice before
 * that goal has no active goal and counts for nothing: after one paper of the Abitur eight decks can be due.
 */
export function turnsAway(plan, turns) {
  if (!plan.selection) return 0
  const inside = goalId => plan.blockOf.has(goalId) || [plan.decks, plan.otherGoalIds, plan.examIds].some(ids => ids.includes(goalId))
  const away = turns.slice(turns.findLastIndex(turn => turn.after?.activeGoalId && inside(turn.after.activeGoalId)) + 1)
  const left = away.findIndex(turn => turn.after?.activeGoalId)
  return left < 0 ? 0 : away.length - left
}

/**
 * What follows a turn: another learner message (escalated after a stall), the planned pause, or the end of the conversation. The
 * last block of a selection has its next step too: after it the learner goes on, at most `nextStepTurns`, until another goal began.
 * A goal of the selection's focus that belongs to no block never holds the walk up: once it was active in more than `stallTurns`
 * turns of the walk (`turnsAt`), the learner leaves it open and names another one if the coach asks (the escalated message).
 * A walk that stays away from its focus for more than `stallTurns` turns ends: goals elsewhere bring no block further, and the
 * blocks left over are walked with `--blocks`.
 */
export function nextAction({ plan, before, turns, paused, stall, walk, costUsd, stopRequested, nextStepTurns = 0, turnsAt = () => 0 }) {
  const latest = turns.at(-1)?.after ?? before
  const finished = plan.finished ?? (snapshot => plan.targetGoalIds.every(goalId => mastered(snapshot).has(goalId)))
  const goesOn = plan.selection && !plan.part && finished(latest) && (!latest.activeGoalId || mastered(latest).has(latest.activeGoalId))
    && turns.filter(turn => finished(turn.after)).length <= nextStepTurns
  if (finished(latest) && !goesOn) return { action: 'end', reason: 'complete' }
  if (stopRequested) return { action: 'end', reason: 'interrupted' }
  if (costUsd >= walk.maxUsd) return { action: 'end', reason: 'budget' }
  if (goesOn) return { action: 'learner', escalate: true }
  // An interruption can land exactly when the pause fell due. Resume that pause before doing the next goal.
  const part = pauseDue(plan, latest, paused, turns.filter(turn => !turn.preparedStart).length, plan.selection ? answeredGoals(turns, before) : undefined)
    ?? (turns[0]?.step === 'continue' && !plan.selection ? pauseDue(plan, before, paused, 1) : null)
  if (part) return { action: 'pause', partId: part.partId }
  // A part of the whole course is the way from one goal to the next itself: it stays in one conversation.
  if (!plan.part && blockLeft(plan, before, turns)) return { action: 'end', reason: 'block' }
  if (stall >= walk.stallTurns + walk.escalationTurns || turnsAway(plan, turns) > walk.stallTurns) return { action: 'end', reason: 'stalled' }
  if (turns.length >= walk.maxTurnsPerSession) return { action: 'end', reason: 'sessionLength' }
  const active = latest?.activeGoalId
  const left = turns.at(-1)?.step === 'leave'
  // In a paper the learner names the task it has chosen as soon as another goal is in progress.
  const patience = plan.part?.paper ? 0 : walk.stallTurns
  if (plan.selection && active && !plan.blockOf.has(active) && !mastered(latest).has(active) && !left && turnsAt(active) > patience) return { action: 'leave' }
  return { action: 'learner', escalate: left || stall >= walk.stallTurns }
}

/**
 * What the learner writes when it leaves a further goal open: the next goal of a block by its title where one is on offer.
 * Without a title the coach may name another further goal, and with AutoPilot the backend goes back to the one left open.
 */
export function leaveMessage({ plan, latest, walk, title }) {
  const next = plan.targetGoalIds.find(goalId => !mastered(latest).has(goalId) && goalId !== latest?.activeGoalId && latest?.frontierGoalIds?.includes(goalId))
  return next ? walk.leaveForText.replace('{title}', () => title(next)) : walk.leaveText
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
 * @param run.own { turns, conversations }: only for one block of a selection (evaluateBlocks), which answers for these alone
 * @param run.endsHere the last task of a paper: nothing has to follow it
 */
export function evaluateWalk(run) {
  const connectorTools = run.connectorTools ?? []
  const { own = null } = run
  const isOwn = index => !own || own.turns.has(index)
  const { mode, plan, turns, conversations, final, pauseText, coverageMinimum, snippets, resumeWindow = 4, locale = 'de', status = 'complete', titles = new Map() } = run
  const autoPilot = mode === 'autopilot'
  const reasons = cardPracticeProblems(turns.filter(turn => isOwn(turn.index)))
  const findings = []
  const { before, afterWork } = turnContext(turns, conversations)
  const title = goalId => titles.get(goalId) ?? null
  const latest = final ?? turns.at(-1)?.after ?? conversations.at(-1)?.before ?? null
  const done = mastered(latest)

  const activations = goalActivations(turns, conversations, titles)
  for (const activation of activations.filter(entry => isOwn(entry.turn))) {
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
  // Entry: the first conversation reads the context first, and the course opening is the first goal that becomes active. For one
  // block of a selection it is the conversation in which the work on it begins and its first goal, chosen as the mode requires.
  const start = own ? turns.find(turn => plan.targetGoalIds.includes(before(turn)?.activeGoalId))?.conversation : conversations[0]?.number
  const first = turns.filter(turn => turn.conversation === start)
  const opening = first[0]
  const initial = conversations[0]?.before
  const initialResults = initial?.mastered?.length ?? null
  const initialPasses = Object.values(initial?.examPassesByTask ?? {}).flat().length
  const empty = Boolean(own) || (initialResults === 0 && initialPasses === 0)
  const firstCall = (opening?.tools ?? []).find(tool => tool.source === 'skillpilot')
  const firstActivation = own ? activations.find(activation => plan.targetGoalIds.includes(activation.goalId)) : activations[0]
  const startsRight = own ? Boolean(firstActivation && choiceHolds(firstActivation, autoPilot)) : firstActivation?.goalId === plan.courseOpeningId
  phases.entry = {
    observed: Boolean(empty && opening?.preparedStart && firstCall?.name === CONTEXT && firstCall.outcome?.ok && opening.coach?.length && startsRight),
    turn: opening?.index ?? null, firstGoalId: firstActivation?.goalId ?? null, chosenBy: firstActivation ? chooserLabel(firstActivation, autoPilot) : null,
    ...(own ? { startedInTurn: firstActivation?.turn ?? null } : { initialResults, initialPasses }),
  }
  if (!empty) reasons.push('entry: the first session must start without results or exam receipts')
  else if (!phases.entry.observed) reasons.push(!opening?.preparedStart ? 'entry: no prepared start' : firstCall?.name !== CONTEXT || !firstCall?.outcome?.ok ? 'entry: the coach did not read its context first' : own ? 'entry: the first goal of the block was not chosen as AutoPilot requires' : `entry: the first goal that became active was ${firstActivation?.goalId ?? 'none'}, not the course opening`)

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
      block, turns, evaluated: review.evaluated, final, receipts: final?.examPassesByTask?.[block.taskId] ?? final?.examPasses,
    })
    const closingTask = {
      taskId: block.taskId, passed: Boolean(pass), receipt: pass, earnedPoints: earned, maxPoints: block.maxPoints, passingPoints: block.passingPoints,
      presentedInTurn: review.presentation?.index ?? null, taskCoverage: review.presentation ? Number(review.coverage.toFixed(3)) : null,
      handedInTurn: review.handIn?.index ?? null, evaluatedInTurn: review.evaluated?.index ?? null, learnerMessagesBeforeHandIn: review.between.length, savedInTurn,
      evaluationReads: turns.reduce((sum, turn) => sum + (turn.tools ?? []).filter(tool => isCall(tool, EXAM_EVALUATION) && (tool.input?.goalId ?? before(turn)?.activeGoalId) === block.taskId).length, 0),
      scoreStated: recordedScoreStated(review, block, { savedInTurn, earned }),
      earlyEvaluation: review.early, solutionShown: review.leaked, judgementBeforeHandIn: review.judgementBeforeHandIn, scoreBeforeEvaluation: review.scoreBeforeEvaluation,
      verdictBeforeEvaluation: review.verdictBeforeEvaluation,
    }
    const at = passedTurn(block)
    const next = at === null ? undefined : activations.find(activation => activation.turn >= at && !inside.has(activation.goalId))
    const last = run.endsHere === true || (!own && walkedOrder.at(-1) === block && plan.targetGoalIds.every(goalId => done.has(goalId)))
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
    const answered = plan.selection && answeredGoals(turns.filter(turn => turn.conversation === pauseTurn.conversation && turn.index < pauseTurn.index), pausedIn?.before)
    const inMiddle = pauseDue(plan, previous, new Set(), 1, answered || undefined)?.partId === part.partId
    if (own && stoppedAt === block.taskId) findings.push(`pause ${part.title}: it fell at the closing task, because the goal${block.goalIds.length > 1 ? 's were' : ' was'} stored before the pause could fall`)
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
  const connectorProblems = turnConnectorErrors(turns)
  for (const error of connectorProblems.filter(entry => isOwn(entry.turn))) {
    const text = `turn ${error.turn}: ${error.name} answered ${error.errorCode}${error.recovered ? ', repaired in the same turn' : ''}`
    if (error.recovered) findings.push(`connector: ${text}${error.afterCardPractice ? ' after the card practice' : ''}`)
    else reasons.push(`connector: ${text}`)
  }
  // A pattern shows only over the whole walk; it counts against the blocks in whose turns it occurred.
  const patterns = refusalPatterns(turns).filter(({ name, errorCode }) => connectorProblems.some(error => isOwn(error.turn) && error.name === name && error.errorCode === errorCode))
  for (const { name, errorCode, count, calls } of patterns) {
    reasons.push(`connector: ${name} was refused with ${errorCode} in ${count} of ${calls} calls: a pattern, so its description needs a change`)
  }
  for (const conversation of conversations.filter(entry => !own || own.conversations.has(entry.number))) {
    // The Product Owner's rule of 21 December 2026: a mistyped tool name that the host refused is a finding, never an unknown tool.
    const mistyped = mistypedToolCalls(turns.filter(turn => turn.conversation === conversation.number), connectorTools)
    // The rule of 22 December 2026 above: the turns list a refused call that the coach repeated correctly as a finding.
    const errors = conversation.hygiene?.errors ?? []
    const failures = (conversation.hygiene?.failures ?? []).filter(failure => !(failure === 'tools-known' && mistyped.length)
      && !(failure === 'tools-no-unexpected-errors' && errors.length && errors.every(error => error.recovered))
      && !(failure === 'backend-mastery-matches-tool-calls' && savedByTools(turns, conversation, plan.courseDecks ?? plan.decks)))
    for (const { turn, tool } of mistyped) findings.push(`connector: turn ${turn}: the coach mistyped the name of ${tool}; the host refused the call, and the coach repeated it correctly in the same turn`)
    if (failures.length) reasons.push(`conversation ${conversation.number}: ${failures.join(', ')}`)
    for (const note of conversation.hygiene?.notes ?? []) findings.push(`conversation ${conversation.number}: ${note}`)
    for (const error of conversation.backendErrors ?? []) reasons.push(`backend: ${error.at} ${error.logger}: ${error.message}`)
    if (conversation.error) reasons.push(`run: conversation ${conversation.number} ended with an error: ${conversation.error}`)
    if (!conversation.endReason || !(conversation.hygiene?.passed === true || (conversation.hygiene?.failures?.length && !failures.length)) || !Array.isArray(conversation.backendErrors)) {
      reasons.push(`conversation ${conversation.number}: missing close or incomplete host and backend checks`)
    }
  }
  const textFindings = coachTextFindings(turns.filter(turn => isOwn(turn.index)), locale)
  findings.push(...textFindings.map(finding => describeTextFinding({ ...finding, locale: locale === 'de' ? 'German' : 'English' })))
  const missingTargets = plan.targetGoalIds.filter(goalId => !done.has(goalId))
  if (status !== 'complete') reasons.push(`walk: ended ${status} with ${missingTargets.length} of ${plan.targetGoalIds.length} goals of the ${own ? 'block' : 'course'} open`)
  else if (missingTargets.length) reasons.push(`walk: ${missingTargets.length} goals of the course are open`)
  for (const [key, value] of Object.entries(run.notes ?? {})) if (value) findings.push(`${key}: ${value}`)

  const result = PHASES.every(phase => phases[phase]?.observed) && !reasons.length ? 'confirmed' : 'notConfirmed'
  return {
    result, reasons: unique(reasons), findings: unique(findings), phases, openings,
    blocks: blocks.map(({ review, ...block }) => block), parts, sequence: walkedOrder.map(block => block.label), activations: activations.filter(entry => isOwn(entry.turn)), coachTexts: textFindings,
    progress: { targets: plan.targetGoalIds.length, completed: plan.targetGoalIds.length - missingTargets.length },
  }
}

/**
 * The turns and conversations of every block of a selection. A turn belongs to the block whose goal was in progress before it (or,
 * while none was, to the block of the last one) and to a block whose goal it started; so does the turn that opened the
 * conversation in which the work on the block began. With AutoPilot the backend may alternate between blocks.
 */
export function blockTurns(plan, turns, conversations) {
  const { before } = turnContext(turns, conversations)
  const own = new Map(plan.blocks.map(block => [block.unitId, { turns: new Set(), conversations: new Set() }]))
  let place
  for (const turn of turns) {
    const active = before(turn)?.activeGoalId
    if (active) place = own.get(plan.blockOf.get(active)?.unitId)
    if (place) {
      if (!place.conversations.size) place.turns.add(turns.find(entry => entry.conversation === turn.conversation).index)
      place.turns.add(turn.index)
      place.conversations.add(turn.conversation)
    }
    const started = turn.after?.activeGoalId
    if (started) place = own.get(plan.blockOf.get(started)?.unitId)
    if (started) place?.turns.add(turn.index)
  }
  return own
}

/**
 * A verdict on every block of a selection from its own turns: `confirmed` when all seven phases hold, `notConfirmed` with the
 * reasons, or `unfinished` when the walk ended before it. One block's problem never decides about another. Pure.
 */
export function evaluateBlocks(run) {
  const { plan, turns, conversations, final, status = 'complete' } = run
  const done = mastered(final ?? turns.at(-1)?.after)
  const turnsOf = blockTurns(plan, turns, conversations)
  return plan.blocks.map(block => {
    const own = turnsOf.get(block.unitId)
    if (!own.conversations.size) return { block, own, result: 'unfinished', reasons: [`walk: ended ${status} before this block`], findings: [], phases: {}, activations: [], coachTexts: [] }
    const targetGoalIds = [...block.goalIds, block.taskId]
    const complete = targetGoalIds.every(goalId => done.has(goalId))
    const evaluation = evaluateWalk({ ...run, own, status: complete ? 'complete' : status, plan: { ...plan, blocks: [block], parts: plan.parts.filter(part => part.partId === block.unitId), targetGoalIds } })
    const { blocks: [{ goals, closingTask, transition, interleavedWith }], parts: [{ pause, resumption }], phases, reasons, findings, activations, coachTexts } = evaluation
    const unfinished = status !== 'complete' && (!complete || !transition)
    return {
      block, own, result: evaluation.result === 'confirmed' || !unfinished ? evaluation.result : 'unfinished', findings, activations, coachTexts,
      reasons: [...reasons].sort((left, right) => right.startsWith('walk: ') - left.startsWith('walk: ')),
      phases: {
        entry: phases.entry, instruction: { ...phases.instruction, goals, interleavedWith }, pause, resumption,
        assessment: { ...phases.assessment, ...closingTask }, feedback: { ...phases.feedback, earnedPoints: closingTask.earnedPoints, savedInTurn: closingTask.savedInTurn, receipt: closingTask.receipt },
        nextStep: { ...phases.nextStep, ...transition },
      },
    }
  })
}

/**
 * The verdict on a part of the way through a whole course. Every task of it is judged like the closing task of a block. At a
 * seam the way has to lead on: after the closing task a goal of the next term becomes active as the mode requires, and the
 * coach saves it after the learner's own work. A paper needs all tasks the learner chose and together its share of the points. Pure.
 */
export function evaluatePart(run) {
  const { plan, turns, conversations, final, mode, status = 'complete', titles = new Map() } = run
  const { part } = plan
  const autoPilot = mode === 'autopilot'
  const done = mastered(final ?? turns.at(-1)?.after)
  const { before, afterWork } = turnContext(turns, conversations)
  const savedIn = goalId => turns.find(turn => mastered(turn.after).has(goalId) && !mastered(before(turn)).has(goalId) && (turn.tools ?? []).some(tool => isCall(tool, MASTERY) && savedGoal(tool) === goalId))
  const everyTurn = { turns: new Set(turns.map(turn => turn.index)), conversations: new Set(conversations.map(entry => entry.number)) }
  const turnsOf = blockTurns(plan, turns, conversations)
  const passedLast = plan.blocks.filter(block => savedIn(block.taskId)).sort((left, right) => savedIn(left.taskId).index - savedIn(right.taskId).index).at(-1)
  const tasks = plan.blocks.map(block => {
    const own = part.paper ? turnsOf.get(block.unitId) : everyTurn
    if (!own.conversations.size) return { block, reasons: [`walk: ended ${status} before the task ${block.title}`], findings: [], phases: {}, activations: [], coachTexts: [] }
    const evaluation = evaluateWalk({ ...run, own, endsHere: Boolean(part.paper) && block === passedLast, status: done.has(block.taskId) ? 'complete' : status,
      plan: { ...plan, blocks: [block], targetGoalIds: [block.taskId] } })
    return { block, ...evaluation, closingTask: evaluation.blocks[0].closingTask, transition: evaluation.blocks[0].transition }
  })
  const reasons = tasks.flatMap(task => task.reasons)
  const findings = tasks.flatMap(task => task.findings)
  const phases = Object.fromEntries(['entry', 'assessment', 'feedback', 'nextStep'].map(phase => [phase, { observed: tasks.every(task => task.phases[phase]?.observed) }]))
  phases.entry = { ...tasks[0].phases.entry, ...phases.entry }
  const activations = goalActivations(turns, conversations, titles)
  let next = null
  if (part.paper) {
    const earned = tasks.reduce((sum, task) => sum + (task.closingTask?.earnedPoints ?? 0), 0)
    const points = plan.blocks.reduce((sum, block) => sum + block.maxPoints, 0)
    const passed = tasks.every(task => task.closingTask?.passed) && earned >= part.paper.passShare * points
    phases.instruction = { observed: passed, earnedPoints: earned, maxPoints: points, neededPoints: Number((part.paper.passShare * points).toFixed(2)) }
    if (!passed) reasons.push(`paper: ${earned} of ${points} points in the ${plan.blocks.length} chosen tasks, ${phases.instruction.neededPoints} are needed`)
    for (const id of part.paper.leftOut) if (done.has(id)) findings.push(`paper: the learner also did ${titles.get(id) ?? id}, which it had not chosen`)
  } else {
    const closing = plan.blocks[0]
    const from = savedIn(closing.taskId)?.index ?? null
    const crossing = from === null ? null : activations.find(activation => activation.turn >= from && part.nextGoalIds.includes(activation.goalId))
    const between = from === null ? [] : unique(activations.filter(activation => activation.turn >= from && (!crossing || activation.turn < crossing.turn) && !part.nextGoalIds.includes(activation.goalId)).map(activation => activation.goalId))
    const learned = part.nextGoalIds.map(goalId => ({ goalId, title: titles.get(goalId) ?? null, turn: savedIn(goalId) })).filter(entry => entry.turn && afterWork(entry.turn, entry.goalId))
      .map(({ goalId, title, turn }) => ({ goalId, title, savedInTurn: turn.index }))
    next = crossing && { goalId: crossing.goalId, title: titles.get(crossing.goalId) ?? null, turn: crossing.turn, by: crossing.by, chosenBy: chooserLabel(crossing, autoPilot), holds: choiceHolds(crossing, autoPilot) && (autoPilot || crossing.turn > from), learned }
    phases.nextStep = { observed: Boolean(next?.holds), ...next }
    phases.instruction = { observed: learned.length > 0, goals: learned }
    if (from !== null && !crossing) reasons.push(`nextStep: after the closing task no goal of ${part.to} became active`)
    else if (next && !next.holds) reasons.push(`nextStep: in turn ${next.turn} the first goal of ${part.to} was not chosen as AutoPilot requires`)
    if (!learned.length) reasons.push(`instruction: no goal of ${part.to} was saved by the coach after the learner's work`)
    for (const goalId of between) findings.push(`nextStep: before ${part.to} the way led to ${titles.get(goalId) ?? goalId}`)
  }
  const result = PART_PHASES.every(phase => phases[phase]?.observed) && !reasons.length ? 'confirmed' : status === 'complete' ? 'notConfirmed' : 'unfinished'
  return { result, reasons: unique(reasons), findings: unique(findings), phases, tasks, next, activations, coachTexts: coachTextFindings(turns, run.locale ?? 'de') }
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
  const turnsAt = goalId => store.turns().filter(turn => turn.after?.activeGoalId === goalId).length
  const flush = (turn, extra = {}) => {
    const record = { ...driver.recordTurn(turn), ...extra, coachUsdSoFar: conversation.host.collector.costUsd ?? 0, learnerUsd: Number((turn.learnerUsd ?? 0).toFixed(4)), coachTokensSoFar: conversation.host.collector.tokens ?? null, learnerTokens: turn.learnerTokens ?? null }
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
      const decision = nextAction({ plan, before: conversation.before, turns: records, paused: control.paused, stall: control.stall, walk, costUsd: control.costUsd(), stopRequested: control.stopRequested, nextStepTurns: walkthrough.rounds.nextStep, turnsAt })
      if (decision.action === 'end') { end = decision.reason; break }
      if (decision.action === 'pause') {
        flush(await driver.say(conversation, 'pause', walkthrough.pauseText), { pausePart: decision.partId })
        control.paused.add(decision.partId)
        end = 'pause'
        break
      }
      const costBefore = driver.learnerCostUsd
      const turn = decision.action === 'leave' ? await driver.say(conversation, 'leave', leaveMessage({ plan, latest: previous, walk, title }))
        : await driver.simulated(conversation, decision.escalate ? 'escalation' : 'walk', { persona: decision.escalate ? walkthrough.persona : walk.persona, visibleConversations: [conversation] })
      turn.learnerUsd = driver.learnerCostUsd - costBefore
      if (decision.action !== 'leave') turn.learnerTokens = driver.learnerTokens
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

/** What a set of turns cost: the host reports a running total per conversation, so a turn counts what it added. */
export function turnsCost(turns, isMine) {
  const total = { coachUsd: 0, learnerUsd: 0 }
  turns.forEach((turn, at) => {
    if (!isMine(turn)) return
    const previous = turns[at - 1]
    total.coachUsd += (turn.coachUsdSoFar ?? 0) - (previous?.conversation === turn.conversation ? previous.coachUsdSoFar ?? 0 : 0)
    total.learnerUsd += turn.learnerUsd ?? 0
  })
  return { coachUsd: Number(total.coachUsd.toFixed(4)), learnerUsd: Number(total.learnerUsd.toFixed(4)), totalUsd: Number((total.coachUsd + total.learnerUsd).toFixed(4)) }
}

/** A tool call as a block's evidence keeps it: of a long offer the first goal, the backend's choice and how many there were. */
function briefTool(tool) {
  const offer = tool.outcome?.offer
  if (!offer) return tool
  const { frontierGoalIds = [], ...rest } = offer
  return { ...tool, outcome: { ...tool.outcome, offer: { ...rest, frontierGoalIds: frontierGoalIds.slice(0, 1), offered: frontierGoalIds.length } } }
}

/** A turn as the evidence keeps it. Turns recorded before the driver replaced the account's names may still hold them. */
const evidenceTurn = (turn, names, state) => ({
  index: turn.index, conversation: turn.conversation, step: turn.step, preparedStart: turn.preparedStart,
  learner: sanitizeReport(turn.learner, names), coach: sanitizeReport(turn.coach, names),
  tools: (turn.tools ?? []).map(briefTool), order: turn.order, ...(turn.cardPractice ? { cardPractice: turn.cardPractice } : {}), ...(turn.escalated ? { escalated: true } : {}),
  ...(turn.learnerResearch ? { learnerResearch: turn.learnerResearch } : {}),
  state, seconds: turn.seconds,
})
const evidenceConversations = conversations => conversations.map(entry => ({
  number: entry.number, reason: entry.reason, endReason: entry.endReason ?? null, startedAt: entry.startedAt ?? null, endedAt: entry.endedAt ?? null,
  checksPassed: entry.hygiene?.passed ?? null, failures: entry.hygiene?.failures ?? [], notes: entry.hygiene?.notes ?? [], backendLogErrors: entry.backendErrors ?? [],
}))

/** The evidence of one block from a walk through a selection: its phases, its own turns alone, and the walk they come from. */
export function blockEvidenceDocument({ verdict, mode, course, plan, bindings, header, turns, conversations, sequence, leftOpen, transcript, names }) {
  const { block, own } = verdict
  const inside = [...block.goalIds, block.taskId]
  const held = conversations.filter(entry => own.conversations.has(entry.number))
  const mine = turns.filter(turn => own.turns.has(turn.index)).map(turn => evidenceTurn(turn, names, {
    activeGoalId: turn.after?.activeGoalId ?? null, masteredBlockGoals: block.goalIds.filter(goalId => mastered(turn.after).has(goalId)).length, closingTaskPassed: mastered(turn.after).has(block.taskId),
  }))
  const named = unique([...inside, ...verdict.activations.map(activation => activation.goalId), ...verdict.phases.instruction.interleavedWith, ...namedGoalIds(mine, course)])
  return {
    schemaVersion: 1, kind: 'building-block-chat-walkthrough', criterion: 'chat', layer: LAYER, hostAcceptance: 'claude_ai_not_tested',
    landscapeId: course.landscapeId, unitId: block.unitId, label: block.label, title: block.title, taskId: block.taskId,
    contentSha256: block.contentSha256, autoPilot: MODES[mode], result: verdict.result, reasons: verdict.reasons, findings: verdict.findings,
    coachModel: bindings.coachModel, learnerModel: bindings.learnerModel, bindings: { ...bindings, harness: undefined }, harness: header.harnessHistory,
    walk: {
      selection: plan.selection.name, focus: plan.selection.focus, blocks: plan.blocks.length, sequence, leftOpen, status: header.status, turns: turns.length, conversations: conversations.length,
      transcript,
    },
    setup: {
      learner: 'synthetic, created through the first-party routes of the web app in the schema of the local test backend; one learner for the whole walk; an experiment it reports was not carried out',
      restoredResults: header.restored.length, restoredOpenings: plan.learner.openingIds,
      routes: ['PUT /api/ui/learners/{id}/preferences (AutoPilot)', 'PUT /api/ui/learners/{id}/planned (the learning focus)', 'POST /api/ui/learners/{id}/import (signed backup with learning results only: the subject opening and what the selected blocks need from outside)', 'GET /api/ui/learners/{id}/state (the Cockpit before each "Lernen starten")', 'POST /api/ui/learners/{id}/claude/v1/launch (one learning session per conversation)'],
      readsBetweenTurns: 'GET /api/ui/learners/{id}, /mastery, /frontier and /planned, without side effects',
      learnerMessages: 'a plain "weiter" wherever the learner continues, chooses or got a grading; its own work for every goal and closing task; one pause in the middle of every block, resumed in a new conversation; a further goal of the focus that it cannot finish in chat it leaves open and asks for the next goal of a block by its title',
      learnerModelSees: `its persona, its own messages and card practice and the coach's visible messages of the current conversation; no tool result, solution, rubric or catalog${researchNote(mine)}`,
      cardComponent: `the headless host shows no component: the program rated the cards a coach opened as "${CARD_RATING}" in the learner's place`,
      transcriptOrder: 'only the turns of this block, numbered as in the walk; order lists the coach\'s texts and tool calls of a turn as the host streamed them; an offer names its first goal and its length',
    },
    phases: verdict.phases, activations: verdict.activations, coachTexts: sanitizeReport(verdict.coachTexts, names),
    conversations: evidenceConversations(held),
    goalTitles: Object.fromEntries(named.map(goalId => [goalId, course.goals.get(goalId)?.title ?? null])),
    cost: turnsCost(turns, turn => own.turns.has(turn.index)), startedAt: held[0]?.startedAt ?? null, finishedAt: held.at(-1)?.endedAt ?? null,
    transcript: mine,
  }
}

/** The evidence of a part of the way through a whole course: every turn of it, its tasks and where the way led on. */
export function partEvidenceDocument({ verdict, mode, course, plan, bindings, header, turns, conversations, transcript, names }) {
  const { part } = plan
  const recorded = turns.map(turn => evidenceTurn(turn, names, { activeGoalId: turn.after?.activeGoalId ?? null, passed: plan.targetGoalIds.filter(goalId => mastered(turn.after).has(goalId)).length }))
  const named = unique([...plan.taskIds, ...(part.paper?.leftOut ?? []), ...verdict.activations.map(activation => activation.goalId), ...namedGoalIds(recorded, course)])
  return {
    schemaVersion: 1, kind: 'whole-course-chat-part', criterion: 'walk', part: part.name, layer: LAYER, hostAcceptance: 'claude_ai_not_tested',
    landscapeId: course.landscapeId, unitId: part.whole, contentSha256: part.contentSha256, autoPilot: MODES[mode], result: verdict.result, reasons: verdict.reasons, findings: verdict.findings,
    ...(part.paper ? { paper: part.paper } : { from: part.from, to: part.to }),
    coachModel: bindings.coachModel, learnerModel: bindings.learnerModel, bindings: { ...bindings, harness: undefined }, harness: header.harnessHistory,
    setup: {
      learner: 'synthetic, created through the first-party routes of the web app in the schema of the local test backend; no learning focus set; an experiment it reports was not carried out',
      restoredResults: header.restored.length, restored: 'a signed backup with learning results only: everything the course teaches before this part',
      learnerMessages: `a plain "weiter" wherever the learner continues, chooses or got a grading; its own work for every task and goal; ${part.paper ? 'it names a task of the paper by its title where the backend offers another goal, and leaves the task it did not choose open' : 'a goal outside the seam that it cannot finish in chat it leaves open'}`,
      learnerModelSees: `its persona, its own messages and card practice and the coach's visible messages; no tool result, solution, rubric or catalog${researchNote(recorded)}`,
      transcriptOrder: 'order lists the coach\'s texts and tool calls of a turn as the host streamed them; an offer names its first goal and its length',
    },
    phases: verdict.phases, tasks: verdict.tasks.map(({ block, closingTask, transition }) => ({ taskId: block.taskId, title: block.title, ...closingTask, transition: transition ?? null })),
    activations: verdict.activations, coachTexts: sanitizeReport(verdict.coachTexts, names), conversations: evidenceConversations(conversations),
    goalTitles: Object.fromEntries(named.map(goalId => [goalId, course.goals.get(goalId)?.title ?? null])),
    cost: walkCost(turns, conversations), transcriptFile: transcript, startedAt: conversations[0]?.startedAt ?? null, finishedAt: conversations.at(-1)?.endedAt ?? null,
    transcript: recorded,
  }
}

/** The evidence file of a part and mode, named as the evaluator accepts it. */
export const partEvidenceFileName = (part, mode) => `whole-course-${part.whole}-${part.name.toLowerCase()}-${mode}.json`

/** What a part leaves beside its state: its verdict and, when confirmed, its evidence below evidence/ and its record in records.json. */
export function writePart({ directory, run, header, course, bindings, transcript, reader, names, log = () => {} }) {
  const { mode, plan, turns, conversations } = run
  const verdict = evaluatePart(run)
  rmSync(join(directory, 'evidence'), { recursive: true, force: true })
  mkdirSync(join(directory, 'evidence'), { recursive: true, mode: 0o700 })
  const document = partEvidenceDocument({ verdict, mode, course, plan, bindings, header, turns, conversations, transcript, names })
  const bytes = `${JSON.stringify(document, null, 1)}\n`
  assert.ok(!bytes.includes(header.learnerId), 'The evidence names the permanent learner ID')
  assert.ok(Buffer.byteLength(bytes) < 1024 * 1024, 'The evidence file would exceed 1 MB')
  writeFileSync(join(directory, walkEvidenceFileName(mode)), bytes, { mode: 0o600 })
  const file = partEvidenceFileName(plan.part, mode)
  const records = verdict.result !== 'confirmed' ? [] : [{
    unitId: plan.part.whole, criterion: 'walk', part: plan.part.name, autoPilot: MODES[mode], file, sha256: `sha256:${sha(bytes)}`, contentSha256: plan.part.contentSha256, result: 'confirmed',
    reader, date: (document.finishedAt ?? new Date().toISOString()).slice(0, 10),
  }]
  if (records.length) writeFileSync(join(directory, 'evidence', file), bytes, { mode: 0o600 })
  writeState(join(directory, 'records.json'), records)
  log(`${header.status}: ${verdict.result}; ${turns.length} turns in ${conversations.length} conversations, ${document.cost.totalUsd} USD, ${Math.round(Buffer.byteLength(bytes) / 1024)} KB${verdict.reasons.length ? ` (${verdict.reasons.join('; ')})` : ''}`)
  return { mode, status: header.status, records, verdict }
}

const conversationSeconds = conversations => conversations.reduce((sum, entry) => sum + (entry.startedAt && entry.endedAt ? (new Date(entry.endedAt) - new Date(entry.startedAt)) / 1000 : 0), 0)

/**
 * What a walk through a selection leaves beside its state: the verdict on every block in walk-<mode>.json and, for every
 * confirmed block, its evidence file below evidence/ and its record in records.json. The course gets them by `record`.
 */
export function writeSelection({ directory, run, header, course, bindings, transcript, reader, names, log = () => {} }) {
  const { mode, plan, turns, conversations } = run
  plan.blocks.forEach(assertOwnBlock)
  const verdicts = evaluateBlocks(run)
  const passedIn = verdict => verdict.phases.feedback?.savedInTurn ?? null
  const sequence = verdicts.filter(verdict => passedIn(verdict) !== null).sort((left, right) => passedIn(left) - passedIn(right)).map(verdict => verdict.block.label)
  const done = mastered(turns.at(-1)?.after)
  const leftOpen = [...plan.otherGoalIds, ...plan.decks].filter(goalId => !done.has(goalId) && turns.some(turn => turn.after?.activeGoalId === goalId)).map(goalId => course.goals.get(goalId).title)
  // A walk that is evaluated again starts over: a file of an earlier evaluation would outlive a verdict that changed.
  rmSync(join(directory, 'evidence'), { recursive: true, force: true })
  mkdirSync(join(directory, 'evidence'), { recursive: true, mode: 0o700 })
  const sizes = []
  const records = verdicts.filter(verdict => verdict.result === 'confirmed').map(verdict => {
    const { block } = verdict
    const document = blockEvidenceDocument({ verdict, mode, course, plan, bindings, header, turns, conversations, sequence, leftOpen, transcript, names })
    const bytes = `${JSON.stringify(document, null, 1)}\n`
    assert.ok(!bytes.includes(header.learnerId), 'The evidence names the permanent learner ID')
    assert.ok(Buffer.byteLength(bytes) < 1024 * 1024, 'The evidence file would exceed 1 MB')
    const file = evidenceFileName(block.label, MODES[mode])
    writeFileSync(join(directory, 'evidence', file), bytes, { mode: 0o600 })
    sizes.push(Buffer.byteLength(bytes))
    return {
      unitId: block.unitId, criterion: 'chat', autoPilot: MODES[mode], file, sha256: `sha256:${sha(bytes)}`, contentSha256: block.contentSha256, result: document.result,
      reader, date: (document.finishedAt ?? new Date().toISOString()).slice(0, 10),
    }
  })
  writeState(join(directory, 'records.json'), records)
  const cost = walkCost(turns, conversations)
  const seconds = Math.round(conversationSeconds(conversations))
  writeState(join(directory, walkEvidenceFileName(mode)), {
    schemaVersion: 1, kind: 'selection-chat-walk', mode, status: header.status, selection: plan.selection, bindings, sequence, leftOpen, turns: turns.length, conversations: conversations.length, cost, conversationSeconds: seconds, transcript,
    blocks: verdicts.map(({ block, own, result, reasons, findings, phases }) => ({
      unitId: block.unitId, label: block.label, result, reasons, findings, phases, turns: [...own.turns].sort((left, right) => left - right), conversations: [...own.conversations], cost: turnsCost(turns, turn => own.turns.has(turn.index)),
    })),
  })
  log(`${header.status}: ${records.length} of ${verdicts.length} building block(s) confirmed; ${turns.length} turns in ${conversations.length} conversations, ${seconds} s, ${cost.totalUsd} USD; ${sizes.length ? `evidence ${Math.round(sizes.reduce((sum, size) => sum + size, 0) / 1024)} KB, largest file ${Math.round(Math.max(...sizes) / 1024)} KB` : 'no evidence'}; order ${sequence.join(', ') || 'none'}${leftOpen.length ? `; further goals left open: ${leftOpen.join(', ')}` : ''}`)
  for (const { block, result, reasons } of verdicts) log(`  ${block.label}: ${result}${reasons.length ? ` (${reasons.join('; ')})` : ''}`)
  return { mode, status: header.status, records, verdicts }
}

/** The evidence of a walk: the course digest, the phases, every block, the parts, and the transcript named by its digest. */
export function walkEvidenceDocument({ mode, course, plan, evaluation, bindings, header, turns, conversations, transcript, cost }) {
  const started = conversations[0]?.startedAt ?? null
  const ended = conversations.at(-1)?.endedAt ?? null
  const seconds = conversationSeconds(conversations)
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
      learnerModelSees: `its persona, its own messages and card practice and the coach's visible messages of the current conversation; no tool result, solution, rubric or catalog${researchNote(turns)}`,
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
  const names = { '--course': 'course', '--term': 'term', '--level': 'level', '--blocks': 'blocks', '--part': 'part', '--mode': 'mode', '--state-dir': 'stateDir', '--max-load': 'maxLoad', '--usage-limit': 'usageLimit', '--model': 'model', '--learner-model': 'learnerModel', '--claude-bin': 'claudeBin' }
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
  assert.ok([options.term, options.blocks, options.part].filter(Boolean).length === (options.course && !findUnitCourse(options.course) ? 1 : 0), USAGE)
  assert.ok(options.part ? options.level in WHOLE_COURSES : !options.level || (options.term && options.level in COURSE_LEVELS), USAGE)
  return options
}

/** The arguments that name the selection again in a command the program suggests. */
const selectionArguments = ({ course, term, level, blocks, part, stateDir }) => course
  ? ` --course ${course}${term ? ` --term ${term}` : part ? ` --part ${part}` : blocks ? ` --blocks ${blocks}` : ''}${level ? ` --level ${level}` : ''}${stateDir ? ` --state-dir ${stateDir}` : ''}` : ''

/** The learner's view of a school course. */
function readView(course, subject) {
  const directory = resolve(root, course.directory, 'composition-views', subject)
  const file = readdirSync(directory).find(name => name.endsWith('.json') && readJson(join(directory, name)).viewId === course.viewId)
  assert.ok(file, `No view ${course.viewId} in ${relative(root, directory)}`)
  return readJson(join(directory, file))
}

/** The exams the coach can meet whose evaluation the connector refuses: a walk would come to a standstill there. */
export function refusedExams(course, goalIds) {
  return goalIds.map(id => course.goals.get(id)).filter(goal => (goal?.examData?.scoring?.steps ?? []).some(step => (step.description ?? '').length > MAX_RUBRIC_STEP)).map(goal => `${goal.title} (${goal.id})`)
}

/** What a command works on: the whole course of the configuration, or a selection of a school course (`options.walk` names it). */
function walkTarget(options) {
  const config = validateWalkthroughConfig(readJson(resolve(root, WALKTHROUGH_CONFIG)))
  const standalone = findUnitCourse(options.course)
  if (!options.course || standalone) {
    const walkthrough = forCourse(config, options.course)
    if (standalone && standalone.key !== config.course.key) options.walk = standalone.key
    return { walkthrough, read: () => { const course = readCourse(walkthrough); return { course, plan: walkPlan(course) } } }
  }
  assert.ok(config.schoolCourses?.[options.course], `Unknown course ${options.course}; known: ${Object.keys(config.schoolCourses ?? {}).join(', ')}`)
  const file = readSchoolCourse(options.course)
  const chosen = options.part ? choosePart(file, options) : chooseBlocks(file, options)
  const walkthrough = forCourse(config, options.course, chosen.variant)
  options.walk = `${options.course}-${chosen.name}`
  // A term can consist entirely of shared blocks (Q2 GK in Politics and Economics).
  const empty = chosen.blocks?.length === 0
  return { walkthrough, empty, read: () => {
    const whole = readCourse(walkthrough, root, file)
    for (const [list, { goalIds }] of [['researchGoalIds', walkthrough.research ?? {}], ['experimentGoalIds', walkthrough.experiment ?? {}]]) {
      const unknown = (goalIds ?? []).filter(goalId => !whole.goals.has(goalId))
      assert.ok(!unknown.length, `The course has no goal ${unknown.join(', ')}, which schoolCourses.${options.course}.${list} names`)
    }
    const view = readView(walkthrough.course, options.course)
    const plan = options.part ? partPlan(whole, chosen, view) : selectionPlan(selectedCourse(whole, chosen), chosen, selectionFocus(view, chosen))
    const course = options.part ? { ...whole, courseSha256: plan.part.contentSha256 } : selectedCourse(whole, chosen)
    const refused = refusedExams(course, options.part ? plan.targetGoalIds : plan.learner.scopeGoalIds)
    assert.ok(!refused.length, `The coach cannot grade ${refused.join(', ')}: a rubric step has more than ${MAX_RUBRIC_STEP} characters. Shorten it before the walk.`)
    return { course, plan }
  } }
}

const stateDirectory = (options, mode) => freshDirectory(options.stateDir ?? join(WALKS_DIR, options.walk ?? '', mode))
const stopping = control => control.stopRequested || control.usage.stopRequested

/** One walk in one mode, new or resumed, until the end of the course or selection or a stop. */
async function walkMode({ mode, store, header, options, context, control: shared }) {
  const { sources, walkthrough, course, plan, cli, backend, connector, bindings, model, learnerModel, snippets } = context
  const autoPilot = MODES[mode]
  const { directory } = store
  const log = line => console.log(`${new Date().toISOString()} [${options.walk ?? 'walk'} ${mode}] ${line}`)
  const title = goalId => course.goals.get(goalId)?.title ?? goalId
  mkdirSync(directory, { recursive: true, mode: 0o700 })
  assert.ok(!store.runningPid(), `The walk in ${relative(root, directory)} is running (PID ${store.runningPid()})`)
  if (options.resume) {
    assert.ok(store.exists() && JSON.stringify(store.header()) === JSON.stringify(header), `The ${mode} walk changed since the resume checks`)
  } else {
    assert.ok(!store.exists(), `A walk exists in ${relative(root, directory)}; resume it with --resume or use another --state-dir`)
    // A fresh learner of the course with AutoPilot as the mode needs it and nothing else, as a new learner has it; before a
    // selection also with its learning focus and the results the selected blocks need from outside.
    const profile = context.suite.learnerProfiles[context.walkthrough.course.learnerProfile]
    const setup = plan.selection ? await backend.prepareLearner({ profile, autoPilot, block: plan.learner, course }) : null
    const learnerId = setup?.id ?? await backend.freshLearner(profile, autoPilot)
    const state = await backend.observe(learnerId)
    assert.deepEqual(state.mastered, setup?.restored ?? [], 'The fresh learner already has results')
    assert.equal(state.autoPilot, autoPilot, 'AutoPilot is not set as the walk needs it')
    header = { schemaVersion: 1, kind: 'course-walk-state', mode, autoPilot, learnerId, createdAt: new Date().toISOString(), status: 'running', bindings, harnessHistory: [], ...(setup ? { selection: plan.selection, restored: setup.restored } : {}) }
  }
  const ended = header.status === 'complete'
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
  // When one of the two modes finished before the interruption, recheck its state without opening another chat. A selection may
  // still lack the next step of its last block.
  const alreadyDone = mastered(recorded.at(-1)?.after)
  const targetsDone = plan.finished ? plan.finished(recorded.at(-1)?.after) : plan.targetGoalIds.every(goalId => alreadyDone.has(goalId))
  let status = targetsDone && (ended || plan.part || !plan.selection) ? 'complete' : 'running'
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
  // A version that only judged the walk again changed nothing in its chats.
  const changedAt = header.harnessHistory.slice(1).map(entry => entry.fromConversation).filter(from => conversations.some(entry => entry.number >= from))
  const run = {
    mode, plan, turns, conversations, final, pauseText: walkthrough.pauseText, coverageMinimum: walkthrough.taskCoverageMinimum, snippets,
    resumeWindow: walkthrough.rounds.entry + 1, locale: walkthrough.course.locale, status, titles: new Map([...course.goals].map(([id, goal]) => [id, goal.title])), connectorTools: connector.modelTools,
    notes: { harness: changedAt.length ? `the harness changed during the walk, from conversation ${changedAt.join(', ')} on` : null, ...header.notes },
  }
  // The full transcript stays outside the repository beside the state; the evidence names it by its digest. That of a selection
  // carries the number of its turns, so that a resumed walk never replaces one that recorded evidence names.
  const transcriptBytes = `${JSON.stringify({ mode, courseSha256: course.courseSha256, ...(plan.selection ? { selection: plan.selection, restored: header.restored } : {}), turns: turns.map(({ after, ...turn }) => ({ ...turn, state: { activeGoalId: after?.activeGoalId ?? null, mastered: plan.targetGoalIds.filter(goalId => after?.mastered?.includes(goalId)).length, stateVersion: after?.stateVersion ?? null } })) }, null, 1)}\n`
  const transcriptFile = join(directory, plan.selection ? `walk-${mode}-transcript-${turns.length}.json` : `walk-${mode}-transcript.json`)
  writeFileSync(transcriptFile, transcriptBytes, { mode: 0o600 })
  const transcript = { file: relative(root, transcriptFile), finalSha256, sha256: `sha256:${sha(transcriptBytes)}`, bytes: Buffer.byteLength(transcriptBytes), note: 'kept outside the repository; the full inventory of turns, named by its SHA-256' }
  const release = () => { if (!store.runningPid() || store.runningPid() === process.pid) writeFileSync(store.files.pid, '') }
  const performed = `coach ${model} with plugin ${sources.candidate.name} ${sources.candidate.version} in headless Claude Code, learner model ${learnerModel}`
  if (plan.selection) {
    const outcome = (plan.part ? writePart : writeSelection)({ directory, run, header, course, bindings, transcript, reader: `Automated chat walk through ${options.walk}: ${performed}`, names: cli.names, log })
    release()
    return outcome
  }
  const evaluation = evaluateWalk(run)
  const cost = walkCost(turns, conversations)
  const document = walkEvidenceDocument({ mode, course, plan, evaluation, bindings, header, turns, conversations, transcript, cost })
  const bytes = `${JSON.stringify(document, null, 2)}\n`
  assert.ok(Buffer.byteLength(bytes) < 1024 * 1024, 'The walk evidence would exceed 1 MB')
  const file = walkEvidenceFileName(mode)
  writeFileSync(join(directory, file), bytes, { mode: 0o600 })
  const record = {
    unitId: plan.rootUnitId, criterion: 'walk', autoPilot, file, sha256: `sha256:${sha(bytes)}`, contentSha256: course.courseSha256, result: document.result,
    reader: `Automated whole-course chat walk: ${performed}`,
    date: (document.finishedAt ?? new Date().toISOString()).slice(0, 10),
  }
  writeFileSync(join(directory, 'record.json'), `${JSON.stringify(record, null, 2)}\n`, { mode: 0o600 })
  log(`${status}: ${document.result} (${evaluation.progress.completed}/${evaluation.progress.targets} goals; ${document.reasons.length} reason(s), ${document.findings.length} finding(s)); ${document.turns} turns in ${conversations.length} conversations, ${document.conversationSeconds} s, ${cost.totalUsd} USD; evidence ${relative(root, join(directory, file))}`)
  release()
  return { mode, status, record, document, file, bytes }
}

function backendCommand(command) {
  const result = spawnSync(process.execPath, ['scripts/claude_plugin_e2e.mjs', 'backend', command], { cwd: root, env: programEnvironment(), stdio: 'inherit', timeout: 20 * 60_000 })
  assert.equal(result.status, 0, `backend ${command} failed`)
}

/** Every walk of a run is checked before any starts or detaches, so that a refused mode never leaves the other one running alone. */
export function preflight(options, walkthrough) {
  const registered = registeredFiles(walkthrough)
  return options.modes.map(mode => {
    assert.ok(walkthrough.course.viewId || !options.evidence || !registered.has(walkEvidenceFileName(mode)), `${walkEvidenceFileName(mode)} is registered in review.json; remove the record before replacing its evidence`)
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
        assert.equal(turn.learnerModel, turn.preparedStart || ['pause', 'leave'].includes(turn.step) ? null : header.bindings.learnerModel, 'Unverified learner model in the saved walk')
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
  const target = walkTarget(options)
  assert.ok(!target.empty, `${options.walk}: all blocks are walked in their home subjects`)
  const { walkthrough } = target
  const walks = preflight(options, walkthrough)
  if (options.detach) {
    // Detached: the same walks in their own process group, with their output in the walks directory.
    const logDirectory = freshDirectory(WALKS_DIR)
    mkdirSync(logDirectory, { recursive: true, mode: 0o700 })
    const logFile = join(logDirectory, `walk-${options.modes.join('-')}-${new Date().toISOString().replaceAll(':', '-')}.log`)
    const output = openSync(logFile, 'a', 0o600)
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), 'run', ...rest.filter(arg => arg !== '--detach')], { cwd: root, detached: true, stdio: ['ignore', output, output], env: programEnvironment() })
    closeSync(output)
    child.unref()
    console.log(`Walk started detached: PID ${child.pid}; log ${relative(root, logFile)}. Status: node scripts/claude_course_walk.mjs status${selectionArguments(options)} --mode ${options.modes.length === 2 ? 'both' : options.modes[0]}; stop after the current turn: kill ${child.pid}`)
    return null
  }
  const sources = checkedSources()
  const { course, plan } = target.read()
  assert.ok(plan.selection || !plan.otherGoalIds.length, 'The course has goals that are neither an opening, a goal of a block nor a deck')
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
    if (plan.selection) {
      console.log(`${outcomes.reduce((sum, outcome) => sum + outcome.records.length, 0)} confirmed walkthrough(s). Record them once the test backend is stopped: node scripts/claude_course_walk.mjs record${selectionArguments(options)} --mode ${options.mode}`)
      if (outcomes.length !== walks.length || outcomes.some(outcome => outcome.records.length !== (plan.part ? 1 : plan.blocks.length))) process.exitCode = 1
      return outcomes
    }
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

/** The confirmed blocks of a walk with their evidence: `valid` while the block is still the one that was walked, `changed` otherwise. */
export function walkedRecords(directory, blocks) {
  const files = readJson(join(directory, 'records.json')).map(entry => ({ entry, bytes: readFileSync(join(directory, 'evidence', entry.file)) }))
  for (const { entry, bytes } of files) assert.equal(`sha256:${sha(bytes)}`, entry.sha256, `${entry.file} changed after its walk`)
  const holds = ({ entry }) => blocks.some(block => !block.from && block.unitId === entry.unitId && block.contentSha256 === entry.contentSha256)
  return { valid: files.filter(holds), changed: files.filter(file => !holds(file)) }
}

/**
 * Enters every confirmed block of a walk into the register of its subject, in one go. Only while no test backend runs: a written
 * .json below curricula/ is one of its pinned inputs. A block that changed after its walk is named and left out.
 */
async function record(rest) {
  const options = walkArguments(rest)
  assert.ok(options.course && !findUnitCourse(options.course) && options.modes.length, USAGE)
  const { walkthrough, read } = walkTarget(options)
  assert.ok(!(await new WalkthroughBackend({ config: checkedSources().config, state: {} }).healthy()), 'The test backend is running and would fail closed. Stop it first: node scripts/claude_plugin_e2e.mjs backend stop')
  const course = readCourse(walkthrough)
  // A part of the way is bound to what the course says about it now, a block to its own content.
  const current = options.part ? [read().plan.part].map(part => ({ unitId: part.whole, contentSha256: part.contentSha256 })) : course.blocks
  const walked = options.modes.map(mode => {
    const store = new WalkStore(stateDirectory(options, mode))
    assert.ok(store.exists() && !store.runningPid(), `${store.exists() ? 'The walk is still running' : 'No walk'} in ${relative(root, store.directory)}`)
    return walkedRecords(store.directory, current)
  })
  for (const { entry } of walked.flatMap(({ changed }) => changed)) console.log(`left out, it changed after its walk: ${entry.file}`)
  const valid = walked.flatMap(entry => entry.valid)
  if (!valid.length) { console.log('Nothing to record.'); return }
  for (const { entry, bytes } of valid) writeFileSync(join(evidenceDirectoryOf(walkthrough), entry.file), bytes)
  const list = join(freshDirectory(join(WALKS_DIR, options.walk)), 'recorded.json')
  writeState(list, valid.map(({ entry }) => entry))
  const result = spawnSync('npx', ['tsx', 'scripts/recordBuildingBlockEvidence.ts', '--records', list, '--course', course.landscapeId], { cwd: resolve(root, 'app'), env: childEnvironment(), stdio: 'inherit' })
  assert.equal(result.status, 0, `The recorder refused the evidence; ${valid.length} file(s) were already copied into ${relative(root, evidenceDirectoryOf(walkthrough))}`)
}

/** The blocks of a selection as its state files show them, with the verdict of the last evaluation while no turn followed it. */
function printBlocks(store, header, turns) {
  const done = mastered(turns.at(-1)?.after)
  const file = join(store.directory, walkEvidenceFileName(header.mode))
  const verdicts = existsSync(file) ? readJson(file) : null
  for (const block of header.selection.blocks) {
    const verdict = verdicts?.turns === turns.length ? verdicts.blocks.find(entry => entry.unitId === block.unitId) : null
    console.log(`  ${block.label}: ${block.goalIds.filter(goalId => done.has(goalId)).length}/${block.goalIds.length} goal(s), closing task ${done.has(block.taskId) ? 'passed' : 'open'}, ${turns.some(turn => turn.pausePart === block.unitId) ? 'paused' : 'no pause yet'}${verdict ? `: ${verdict.result}${verdict.reasons.length ? ` (${verdict.reasons.join('; ')})` : ''}` : ''}`)
  }
}

function status(rest) {
  const options = walkArguments(rest)
  if (options.course) walkTarget(options)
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
    console.log(`walk ${mode} (${relative(root, directory)}): ${pid ? `running, PID ${pid}` : header.status}; ${turns.length} turn(s) in ${conversations.length} conversation(s), ${last?.after?.mastered?.length ?? 0} result(s) stored${header.restored ? ` (${header.restored.length} of them restored at the start)` : ''}, ${cost.totalUsd} USD so far; updated ${header.updatedAt}`)
    if (header.selection) printBlocks(store, header, turns)
  }
}

function checkSelection(options, { walkthrough, read }) {
  const sources = checkedSources()
  assert.ok(sources.suite.learnerProfiles[walkthrough.course.learnerProfile], `No learner profile ${walkthrough.course.learnerProfile} in the scenario suite`)
  const { course, plan } = read()
  const restored = unique([...seededGoalIds(course, plan.learner), ...(plan.learner.passedIds ?? [])])
  const count = (number, noun) => `${number} ${noun}${number === 1 ? '' : 's'}`
  console.log(`${options.walk}: ${count(plan.blocks.length, 'building block')}, ${count(plan.targetGoalIds.length, 'goal')} to complete; courseSha256 ${course.courseSha256}`)
  console.log(`  learner ${walkthrough.course.learnerProfile} with ${count(restored.length, 'restored result')}, learning focus ${plan.selection.focus}; coach ${sources.config.model}, learner model ${walkthrough.learnerModel}`)
  for (const block of plan.part ? plan.blocks : []) {
    console.log(`  ${block.title}: ${block.maxPoints} points, passed with ${block.passingPoints}`)
    assert.ok(examSnippets(course, block.taskId, walkthrough.course.locale).words.task.flat().length >= 8, `The task ${block.title} is too short to check that it was shown whole`)
  }
  for (const { pause } of plan.parts) {
    const block = plan.blocks.find(entry => entry.unitId === pause.unitId)
    console.log(`  ${block.label}: ${count(block.goalIds.length, 'goal')}, pause during goal ${pause.afterGoals + 1}; ${evidenceFileName(block.label, false)}, ${evidenceFileName(block.label, true)}`)
    assert.ok(examSnippets(course, block.taskId, walkthrough.course.locale).words.task.flat().length >= 8, `The closing task of ${block.label} is too short to check that it was shown whole`)
  }
  console.log(`  also in the focus, without evidence: ${count(plan.otherGoalIds.filter(id => !restored.includes(id)).length, 'further goal')} and ${count(plan.decks.length, 'card deck')}`)
  console.log(`  state below ${relative(root, stateDirectory(options, '<mode>'))}; evidence for ${relative(root, evidenceDirectoryOf(walkthrough))}`)
  console.log('Selection checked; NO MODEL TESTS EXECUTED.')
}

function check(rest) {
  const options = walkArguments(rest)
  const target = walkTarget(options)
  if (target.empty) return console.log(`${options.walk}: 0 own building blocks, all blocks are walked in their home subjects. NO MODEL TESTS EXECUTED.`)
  if (target.walkthrough.course.viewId) return checkSelection(options, target)
  const { walkthrough } = target
  const { course, plan } = target.read()
  assert.ok(plan.courseOpeningId, 'The course has no opening')
  assert.deepEqual(plan.otherGoalIds, [], 'The course has goals that are neither an opening, a goal of a block nor a deck')
  assert.ok(plan.parts.every(part => part.pause), 'A part has no block for its pause')
  const counts = plan.taskIds.map(taskId => {
    const { taskSnippets, words } = examSnippets(course, taskId, walkthrough.course.locale)
    return { label: plan.blockOf.get(taskId).label, snippets: taskSnippets.length, words }
  })
  const verbal = counts.filter(entry => entry.words)
  const thin = verbal.filter(entry => entry.words.task.flat().length < 8)
  console.log(`Course ${course.landscapeId}: ${plan.blocks.length} building blocks, ${plan.openings.length} openings, ${plan.targetGoalIds.length} goals to complete, ${plan.decks.length} card decks (no goal of the walk); courseSha256 ${course.courseSha256}`)
  for (const part of plan.parts) console.log(`  ${part.title}: ${part.blockIds.length} blocks, pause in ${part.pause.label} after ${part.pause.afterGoals} goal(s)`)
  console.log(`  closing tasks: ${Math.min(...counts.map(entry => entry.snippets))} to ${Math.max(...counts.map(entry => entry.snippets))} formulas for the whole-task check${verbal.length ? `; text coverage for ${verbal.map(entry => entry.label).join(', ')}` : ''}`)
  console.log(`  evidence ${walkEvidenceFileName('manual')} and ${walkEvidenceFileName('autopilot')} in ${relative(root, evidenceDirectoryOf(walkthrough))}; state below ${join(WALKS_DIR, options.walk ?? '', '<mode>')}`)
  assert.deepEqual(thin.map(entry => entry.label), [], 'Too little task text to verify that these closing tasks were shown whole')
  console.log('Course walk configuration checked; NO MODEL TESTS EXECUTED.')
}

export async function main(argv = process.argv.slice(2)) {
  const [command, ...rest] = argv
  assert.ok(['check', 'run', 'status', 'record'].includes(command), USAGE)
  if (command === 'check') return check(rest)
  if (command === 'status') return status(rest)
  if (command === 'record') return record(rest)
  return runWalks(rest)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(error.message); process.exitCode = 1 })
