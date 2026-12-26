#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
//
// The whole way through a school course at the local test backend, without a model (the part `route` of a course's way in
// chat, app/scripts/lib/schoolCourseQuality.ts). A new learner of the course passes every goal and every exam, one after
// the other, only through the tools of the Claude connector and only with what the backend offers at that moment:
// without AutoPilot the goal the backend suggests, with AutoPilot the goal the backend starts. The run shows that the way
// ends nowhere before the course is complete. It judges no teaching; the real chats do that (claude_course_walk.mjs).
//
// Commands (docs/qa-ci/claude-plugin-e2e.md):
//   run --course <subject> --level <seki|gk|lk> [--mode manual|autopilot|both]
//   record --course <subject> --level <seki|gk|lk> [--mode manual|autopilot|both] --date YYYY-MM-DD [--dry-run]
// Prerequisites: `node scripts/claude_plugin_e2e.mjs backend start`. A whole course takes about 15 to 45 minutes; the two
// modes and several courses may run side by side.

import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BackendClient, checkedSources, childEnvironment, readBackendState } from './claude_plugin_e2e.mjs'
import { WALKTHROUGH_CONFIG, backendBuild, evidenceDirectoryOf, forCourse, servesCheckout } from './claude_block_walkthrough.mjs'
import { isDeck } from './claude_course_walk.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const RUNS_DIR = 'tmp/claude-course-route'
/** A course of the report and the level of the walk configuration that serves it. */
export const LEVELS = { seki: 'SekI', gk: null, lk: 'LK' }
export const MODES = { manual: false, autopilot: true }
/** After this many steps in a row without a new result the way counts as ended. */
const MAX_IDLE_STEPS = 24

const readJson = path => JSON.parse(readFileSync(path, 'utf8'))
const unique = list => [...new Set(list)]

// --- The course as the run needs it (pure) -----------------------------------------------------------------------

const flat = nodes => nodes.flatMap(node => [node, ...flat(node.children ?? [])])

/** The regular goals of the course's view: what a learner of this course has to pass. */
export function regularGoalIds(view) {
  return unique(flat(view.rootNodes).filter(node => node.kind === 'goalEntry' && node.projectionRole !== 'prerequisiteOnly').map(node => node.goalId))
}

/** The regular goals below every learning area of the view, by the ID under which the backend offers the area. */
export function goalsOfAreas(view) {
  const areas = new Map()
  const goalsBelow = node => {
    if (node.kind === 'goalEntry') return node.projectionRole === 'prerequisiteOnly' ? [] : [node.goalId]
    const ids = unique((node.children ?? []).flatMap(goalsBelow))
    areas.set(`composition:${view.viewId}:structure:${node.id}`, ids)
    return ids
  }
  view.rootNodes.forEach(goalsBelow)
  return areas
}

/**
 * What a learner cannot finish in one go: a card deck, whose cards leave the box only in spaced Verified Recall, and an exam
 * with an experiment that needs a supervised laboratory. The run leaves both open and has to come past them.
 */
export function leftOpenIds(goals, courseFile) {
  return new Set([...[...goals.values()].filter(isDeck).map(goal => goal.id), ...(courseFile.supervisedPracticeIds ?? [])])
}

/**
 * What the coach does next with this context. `open` are the goals the learner leaves open.
 * - a goal in progress is taught and passed; one the learner leaves open is replaced by another goal on offer
 * - without a goal in progress the coach starts the goal the backend marked, otherwise the first one on offer
 * - without an offer the coach reads the learning areas and sets the next one
 * `declined` is the goal the backend started or marked although the learner leaves it open.
 */
export function coachStep(context, open = new Set()) {
  const active = context.activeGoal
  if (active && !open.has(active.id)) return { do: 'pass', goal: active }
  const isMarked = goal => goal.suggested === true || goal.autopilotChoice === true
  const declined = active ?? (context.frontier ?? []).find(goal => isMarked(goal) && open.has(goal.id))
  const offered = (context.frontier ?? []).filter(goal => !open.has(goal.id))
  const marked = offered.find(isMarked)
  const next = marked ?? offered[0]
  const step = next ? { do: 'start', goal: next, how: marked ? (marked.suggested ? 'suggested' : 'autopilotChoice') : 'offered' } : { do: 'area' }
  return { ...step, ...(declined && { declined: declined.id }) }
}

/** The order in which the way took the blocks of the course, and which of them it interrupted. */
export function blocksOnTheWay(steps, blocks) {
  const place = new Map(steps.map((step, index) => [step.goalId, index]))
  const blockOf = new Map(blocks.flatMap(block => [...block.goalIds, block.taskId].map(id => [id, block.unitId])))
  return blocks.map(block => {
    const at = [...block.goalIds, block.taskId].map(id => place.get(id)).filter(index => index !== undefined)
    const first = Math.min(...at)
    const last = Math.max(...at)
    const between = unique(steps.slice(first, last + 1).map(step => blockOf.get(step.goalId)).filter(id => id && id !== block.unitId))
    return { unitId: block.unitId, title: block.title, term: block.term, first, last, passed: at.length, closedByTask: place.get(block.taskId) === last, between }
  }).filter(entry => entry.passed).sort((left, right) => left.first - right.first)
}

/** What keeps the run from being evidence: a target that stayed open without a reason, a tool error or a missing block. */
export function findings({ targets, passed, open, errors, blocks, way }) {
  const missing = targets.filter(id => !passed.has(id) && !open.has(id))
  const unfinished = blocks.filter(block => ![...block.goalIds, block.taskId].every(id => passed.has(id)))
  return [
    ...missing.map(id => `The goal ${id} was never reached.`),
    ...unfinished.map(block => `The building block ${block.title} is not complete.`),
    ...way.filter(block => !block.closedByTask).map(block => `The building block ${block.title} did not end with its closing task.`),
    ...errors.map(error => `A tool answered with an error: ${error}`),
  ]
}

export function parseArguments(args) {
  const [command, ...rest] = args
  assert.ok(['run', 'record'].includes(command), 'Commands: run, record')
  const options = { command, mode: 'both', dryRun: false }
  for (let index = 0; index < rest.length; index++) {
    const name = rest[index]
    if (name === '--dry-run') { options.dryRun = true; continue }
    const value = rest[++index]
    assert.ok(['--course', '--level', '--mode', '--date'].includes(name) && value, `Unknown or incomplete option ${name}`)
    options[name.slice(2)] = value
  }
  assert.ok(options.course, '--course needs a subject')
  assert.ok(options.level in LEVELS, `--level is one of ${Object.keys(LEVELS).join(', ')}`)
  assert.ok(options.mode === 'both' || options.mode in MODES, '--mode is manual, autopilot or both')
  assert.ok(command !== 'record' || /^\d{4}-\d{2}-\d{2}$/u.test(options.date ?? ''), 'record needs --date YYYY-MM-DD')
  return { ...options, modes: options.mode === 'both' ? Object.keys(MODES) : [options.mode] }
}

// --- The course from the repository -------------------------------------------------------------------------------

/** The course with its view, its blocks in order and the digest of its map (app/scripts/printBuildingBlocks.ts). */
export function readWholeCourse(subject, level, repositoryRoot = root) {
  const config = forCourse(readJson(resolve(repositoryRoot, WALKTHROUGH_CONFIG)), subject, LEVELS[level])
  const catalog = readJson(resolve(repositoryRoot, config.course.directory, config.course.catalog))
  const printed = spawnSync('npx', ['tsx', 'scripts/printBuildingBlocks.ts', '--school'], { cwd: resolve(repositoryRoot, 'app'), encoding: 'utf8', env: childEnvironment(), maxBuffer: 64 * 1024 * 1024, timeout: 120_000 })
  assert.equal(printed.status, 0, `Cannot compute the course: ${(printed.stderr ?? '').trim().split('\n').at(-1)}`)
  const report = JSON.parse(printed.stdout).courses.find(entry => entry.landscapeId === catalog.landscapeId)
  const whole = report?.wholeCourses?.find(entry => entry.course === level)
  assert.ok(whole, `The report knows no course ${subject} ${level}`)
  assert.equal(whole.viewId, config.course.viewId, 'The learner of the walk configuration has another view')
  // The file name follows the subject, not the view ID, so the view is found by the ID it states.
  const views = resolve(repositoryRoot, config.course.directory, 'composition-views', subject)
  const view = readdirSync(views).filter(name => name.endsWith('.view.json')).map(name => readJson(resolve(views, name))).find(entry => entry.viewId === whole.viewId)
  assert.ok(view, `No view ${whole.viewId} for ${subject}`)
  const courseFile = readJson(resolve(repositoryRoot, `scripts/config/canonical-course-${subject}.json`))
  const goals = new Map(catalog.goals.map(goal => [goal.id, goal]))
  const byId = new Map(report.buildingBlocks.map(block => [block.unitId, block]))
  const blocks = whole.unitIds.map(id => {
    const block = byId.get(id)
    assert.ok(block, `The building block ${id} has no closing task or lacks a goal`)
    return { unitId: id, title: block.title, term: courseFile.blocks.find(entry => entry.id === id).term, goalIds: block.goalIds, taskId: block.taskId }
  })
  return { subject, level, config, landscapeId: catalog.landscapeId, view, goals, blocks, mapSha256: whole.mapSha256,
    targets: regularGoalIds(view), open: leftOpenIds(goals, courseFile) }
}

// --- The run -----------------------------------------------------------------------------------------------------

/** The coach's side of the connector: one learning session of one learner, every call as a coach makes it. */
export class CoachSession {
  constructor(backend, token, learningSessionId) { Object.assign(this, { backend, token, learningSessionId, calls: 0 }) }

  async call(name, args = {}) {
    const send = () => { this.calls++; return this.backend.rpc(this.token, 'tools/call', { name, arguments: { learningSessionId: this.learningSessionId, ...args } }) }
    // A backend that has just started computes a course for the first time; only a read is sent again after a timeout.
    const result = await send().catch(error => { if (error.name !== 'TimeoutError' || !name.startsWith('get_')) throw error; return send() })
    const text = (result.content ?? []).map(part => part.text ?? '').join('\n')
    let body
    try { body = JSON.parse(text) } catch { body = { text } }
    if (result.isError === true) throw Object.assign(new Error(`${name}: ${text.slice(0, 300)}`), { tool: true })
    return body
  }

  /** The current context; a completion contract the backend wants confirmed is confirmed first, as the coach has to. */
  async context() {
    const context = await this.call('get_skillpilot_coach_context')
    if (context.completionContract?.status !== 'pending') return context
    await this.call('confirm_skillpilot_completion_contract', { receiptCapability: context.completionContract.receiptCapability })
    return this.call('get_skillpilot_coach_context')
  }

  write(name, context, args) { return this.call(name, { ...args, expectedStateVersion: context.stateVersion, clientRequestId: randomUUID() }) }

  /** The result of the goal in progress; an exam is graded with the full points of its released rubric. */
  async pass(context, goal) {
    if (goal.nodeKind !== 'exam') return { exam: false, ...(await this.write('set_skillpilot_mastery', context, { goalId: goal.id })) }
    const evaluation = await this.call('get_skillpilot_exam_evaluation', { goalId: goal.id })
    const earnedPoints = evaluation.maxPoints ?? evaluation.scoring?.maxPoints
    return { exam: true, ...(await this.write('set_skillpilot_mastery', context, { goalId: goal.id, earnedPoints, evaluationCapability: evaluation.evaluationCapability })) }
  }
}

/** One learner walks the whole course in one mode. Returns what happened, step by step. */
export async function walkRoute({ course, backend, profile, autoPilot, log = () => {}, now = () => new Date().toISOString() }) {
  const learnerId = await backend.createLearner(profile)
  await backend.json('PUT', `/api/ui/learners/${learnerId}/preferences`, { autoPilot })
  const launch = async () => {
    const { learningSessionId } = await backend.launch(learnerId, course.config.course.locale)
    return new CoachSession(backend, await backend.accessToken(), learningSessionId)
  }
  const session = await launch()
  const startedAt = now()
  const steps = []
  const passed = new Set()
  const declined = new Map()
  const areas = []
  const goalsOf = goalsOfAreas(course.view)
  // The areas chosen since the last result: they had nothing to start.
  let tried = []
  const done = () => course.targets.every(id => passed.has(id) || course.open.has(id))
  let how = 'started'
  let idle = 0
  let context = await session.context()
  // The context a stored result brings along marks no choice; only a read of the coach does.
  let isRead = true
  let completion = context.levelCompletion ?? null
  const pastBy = step => { if (step.declined) declined.set(step.declined, (declined.get(step.declined) ?? 0) + 1) }
  while (idle < MAX_IDLE_STEPS && !done()) {
    const step = coachStep(context, course.open)
    if (step.do === 'pass') {
      assert.ok(!passed.has(step.goal.id), `The backend returned to the passed goal ${step.goal.title}`)
      const { exam, context: next } = await session.pass(context, step.goal)
      steps.push({ goalId: step.goal.id, title: step.goal.title, how: autoPilot && how === 'started' ? 'autopilot' : how, ...(exam && { exam: true }) })
      passed.add(step.goal.id)
      how = 'started'
      idle = 0
      tried = []
      context = next ?? await session.context()
      isRead = !next
      completion = context.levelCompletion ?? completion
      if (steps.length % 25 === 0) log(`${steps.length} goals, last: ${step.goal.title}`)
      continue
    }
    if (!isRead && (step.do === 'area' || step.how === 'offered')) { context = await session.context(); isRead = true; continue }
    idle++
    pastBy(step)
    if (step.do === 'start') {
      // Leaving a goal in progress is the learner's explicit wish, and the coach has to say so.
      await session.write('set_skillpilot_active_goal', context, { goalId: step.goal.id, ...(context.activeGoal && { redirect: true }) })
      how = step.how
    } else {
      const navigation = await session.call('get_skillpilot_navigation_options')
      const next = nextArea(navigation, { goalsOf, tried, current: areas.at(-1)?.id, isOpen: id => !passed.has(id) && !course.open.has(id) })
      if (!next) break
      areas.push({ id: next.id, title: next.title, after: steps.length })
      tried.push(next.id)
      await session.write('set_skillpilot_focus', context, { goalIds: next.goalIds })
    }
    context = await session.context()
    isRead = true
  }
  completion = (await session.context()).levelCompletion ?? completion
  return { learnerId, startedAt, finishedAt: now(), steps, passed, declined, areas, calls: session.calls, completion }
}

/**
 * The next learning area the learner chooses when nothing is left to start: the first one on offer that still holds an open
 * goal. An area around the present one comes last, the smallest first. An area is chosen again once a goal has been passed
 * since, because goals may have opened in it.
 */
export function nextArea(navigation, { goalsOf, isOpen, tried = [], current }) {
  const goals = id => goalsOf.get(id) ?? []
  const options = (navigation.navigationOptions ?? []).filter(option => option.goalIds?.length && !tried.includes(option.id) && goals(option.id).some(isOpen))
  const isAround = option => goals(current).length > 0 && goals(current).every(id => goals(option.id).includes(id))
  return options.find(option => !isAround(option)) ?? options.sort((left, right) => goals(left.id).length - goals(right.id).length)[0] ?? null
}

/** The evidence of one run: small, with the course it belongs to and every goal in the order of the way. */
export function routeDocument({ course, mode, connector, backendCommit, run }) {
  const way = blocksOnTheWay(run.steps, course.blocks)
  const own = new Set(course.targets)
  const problems = findings({ targets: course.targets, passed: run.passed, open: course.open, errors: [], blocks: course.blocks, way })
  const titleOf = id => course.goals.get(id)?.title ?? id
  const terms = unique(course.blocks.map(block => block.term))
  return {
    schemaVersion: 1,
    method: 'scripts/claude_course_route.mjs: a new learner passes the whole course at the local test backend through the tools of the Claude connector, without a model and only with what the backend offers',
    course: { subject: course.subject, landscapeId: course.landscapeId, unit: course.level, viewId: course.view.viewId, mapSha256: course.mapSha256 },
    mode, autoPilot: MODES[mode], connector, backendCommit, startedAt: run.startedAt, finishedAt: run.finishedAt, connectorCalls: run.calls,
    result: {
      complete: !problems.length, findings: problems,
      targets: course.targets.length, targetsPassed: course.targets.filter(id => run.passed.has(id)).length,
      examsPassed: run.steps.filter(step => step.exam).length,
      preparationsPassed: run.steps.filter(step => !own.has(step.goalId)).length,
      // Only what no one finishes in one go; a goal the way never reached is a finding.
      stayedOpen: course.targets.filter(id => course.open.has(id) && !run.passed.has(id)).map(id => ({ goalId: id, title: titleOf(id),
        reason: isDeck(course.goals.get(id)) ? 'cards leave the box only in spaced recall' : 'needs a supervised experiment' })),
      // How often the backend started or proposed a goal the learner cannot finish in one go, so that the coach went past it.
      passedOver: [...run.declined].map(([id, times]) => ({ goalId: id, title: titleOf(id), times })),
      areasChosen: run.areas.map(({ title, after }) => ({ title, afterStep: after })),
      backendStatement: run.completion?.text ?? null,
    },
    terms: terms.map(term => { const of = way.filter(block => block.term === term); return { term, blocks: of.length, firstStep: Math.min(...of.map(block => block.first)) + 1, lastStep: Math.max(...of.map(block => block.last)) + 1 } }),
    blocks: way.map(({ unitId, title, term, first, last, between }) => ({ unitId, title, term, firstStep: first + 1, lastStep: last + 1, ...(between.length && { otherBlocksBetween: between.length }) })),
    steps: run.steps.map(step => [step.goalId, step.how, ...(own.has(step.goalId) ? [] : ['preparation'])]),
  }
}

/** The document as a file: one line per block and per step, so a difference between two runs stays readable. */
export function writeDocument(document) {
  const { blocks, steps, ...head } = document
  const lines = list => list.map(entry => `    ${JSON.stringify(entry)}`).join(',\n')
  return `${JSON.stringify(head, null, 2).replace(/\n\}$/u, '')},\n  "blocks": [\n${lines(blocks)}\n  ],\n  "steps": [\n${lines(steps)}\n  ]\n}\n`
}

const runFile = (course, mode) => resolve(root, RUNS_DIR, `${course.subject}-${course.level}-${mode}.json`)
export const evidenceName = (level, mode) => `whole-course-${level}-route-${mode}.json`

export async function runRoutes({ course, modes, log = message => process.stdout.write(`${message}\n`) }) {
  const sources = checkedSources()
  const backend = new BackendClient({ config: sources.config, state: readBackendState() })
  assert.ok(await backend.healthy(), 'The test backend is not reachable. Start it with node scripts/claude_plugin_e2e.mjs backend start')
  const profile = sources.suite.learnerProfiles[course.config.course.learnerProfile]
  assert.ok(profile, `Unknown learner profile ${course.config.course.learnerProfile}`)
  const { serverInfo } = await backend.connectorInfo(await backend.accessToken())
  const backendCommit = backendBuild()
  assert.ok(servesCheckout(backendCommit), 'The test backend was built from other sources; restart it with this checkout')
  mkdirSync(resolve(root, RUNS_DIR), { recursive: true })
  return Promise.all(modes.map(async mode => {
    const run = await walkRoute({ course, backend, profile, autoPilot: MODES[mode], log: message => log(`${course.subject} ${course.level} ${mode}: ${message}`) })
    const document = routeDocument({ course, mode, connector: serverInfo, backendCommit, run })
    writeFileSync(runFile(course, mode), writeDocument(document))
    const { result } = document
    log(`${course.subject} ${course.level} ${mode}: ${result.complete ? 'complete' : `${result.findings.length} findings, first: ${result.findings[0]}`}; ${result.targetsPassed} of ${result.targets} goals passed, ${result.stayedOpen.length} left open for a reason; ${runFile(course, mode)}`)
    return document
  }))
}

/** Copies a complete run into the evidence folder and enters it for the course as it stands now. */
export function recordRoutes({ course, modes, date, dryRun, log = message => process.stdout.write(`${message}\n`) }) {
  for (const mode of modes) {
    const document = readJson(runFile(course, mode))
    assert.equal(document.course.mapSha256, course.mapSha256, `The course changed after the ${mode} run; run it again`)
    assert.ok(document.result.complete, `The ${mode} run is not complete: ${document.result.findings[0]}`)
    const file = evidenceName(course.level, mode)
    if (!dryRun) copyFileSync(runFile(course, mode), resolve(evidenceDirectoryOf(course.config), file))
    const recorded = spawnSync('npx', ['tsx', 'scripts/recordBuildingBlockEvidence.ts', '--course', course.landscapeId, '--unit', course.level, '--criterion', 'walk', '--part', 'route',
      '--auto-pilot', String(MODES[mode]), '--file', file, '--result', 'confirmed', '--reader', 'Program scripts/claude_course_route.mjs, no model', '--date', date, ...(dryRun ? ['--dry-run'] : [])],
    { cwd: resolve(root, 'app'), encoding: 'utf8', env: childEnvironment(), timeout: 120_000 })
    assert.equal(recorded.status, 0, `Not recorded: ${(recorded.stderr ?? '').trim().split('\n').at(-1)}`)
    log(recorded.stdout.trim())
  }
}

export async function main(argv = process.argv.slice(2)) {
  const options = parseArguments(argv)
  const course = readWholeCourse(options.course, options.level)
  if (options.command === 'record') return recordRoutes({ course, modes: options.modes, date: options.date, dryRun: options.dryRun })
  const documents = await runRoutes({ course, modes: options.modes })
  if (documents.some(document => !document.result.complete)) process.exitCode = 1
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()
