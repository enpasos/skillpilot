/**
 * M9 criterion 4 "Walked through in chat" for one building block of a course built with units
 * (docs/concept/curriculum-quality-and-human-trial.en.md, section 1.6): a recorded walkthrough with the coach and a
 * learner model that does not know the solution, once without and once with AutoPilot. The whole course in one walk
 * per mode is scripts/claude_course_walk.mjs, which drives its chats with the ChatDriver of this file.
 *
 * Test-only; never imported by the runtime. It runs on the Claude plugin pre-check (scripts/claude_plugin_e2e.mjs): the
 * published plugin files in headless Claude Code against the local test backend built from the checkout, a learner
 * from the first-party routes of the web app and each learning session from the route behind "Lernen starten". The
 * learner stands at the block: the earlier results the block needs, the course opening and the opening of its part are
 * restored through the backup import of the web app, its focus is the block and AutoPilot is off or on. One run has two
 * conversations: entry, instruction and a pause in the first; resumption with a new learning session, the rest of the
 * instruction, the closing task as a written test, its feedback and the next step in the second. Without AutoPilot the
 * learner makes one small slip of its own in the closing task, so that the feedback on an error is walked as well. The
 * learner model sees only the coach's messages, its own and its persona, never a solution, rubric or the catalog.
 * Between turns the program reads the backend without side effects (the Cockpit's state read starts the AutoPilot
 * goal, so it runs only where a learner opens the Cockpit: before each "Lernen starten"). Progress is read from the
 * backend; the coach's wording decides only that the task was shown whole, that a score was stated, and whether a score
 * or a judgement came too early. The host is not claude.ai.
 */
import assert from 'node:assert/strict'
import { createHash, createHmac } from 'node:crypto'
import { spawn, spawnSync } from 'node:child_process'
import { closeSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, readSync, readdirSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { loadavg, tmpdir } from 'node:os'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import {
  BackendClient, HostSession, assertCleanAncestors, buildPluginCopy, checkedSources, childEnvironment, compareVersions,
  learnerSay, readBackendState, resolveCli, sanitizeReport, toolInputDifferences,
} from './claude_plugin_e2e.mjs'
import {
  CARD_PRACTICE, CONTEXT, LEARNING_STATE_WRITE_TOOLS, MASTERY, MEMORY_PRACTICE, cardCounts, evaluateScenario, ratingsStoredBetween,
  toolErrorCode, toolSucceeded, readsStoredResult,
} from './claude_plugin_e2e_assertions.mjs'

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const unitCourses = JSON.parse(readFileSync(new URL('./config/unit-courses.json', import.meta.url), 'utf8'))
export const findUnitCourse = key => unitCourses.find(course => course.key === key || course.landscapeId === key)
export const WALKTHROUGH_CONFIG = 'scripts/config/claude-block-walkthrough.json'
const RUNS_DIR = 'tmp/claude-block-walkthrough/runs'
const BATCHES_DIR = 'tmp/claude-block-walkthrough/batches'
const BACKEND_LOG = 'tmp/claude-plugin-e2e/backend/skillpilot.log'
/** Texts of PDF files that a task links, outside version control because others hold the rights in them. */
export const DOCUMENTS_DIR = 'tmp/claude-block-walkthrough/documents'
export const LAYER = 'claude-code-headless-host-with-local-backend'
export const ACTIVE_GOAL = 'set_skillpilot_active_goal'
export const FOCUS = 'set_skillpilot_focus'
export const EXAM_EVALUATION = 'get_skillpilot_exam_evaluation'
/** Words that name the mark of a whole exam. "Auswertung" is an ordinary part of a task. */
const NAMES_A_TOTAL = /gesamt|summe|ergebnis|(?<!aus)wertung|punktzahl|punktestand|endstand|(?<!\p{L})(?:(?:abschluss)?prüfung\s*$|note|total|score|result|sum|overall|grade)(?!\p{L})/iu
/** The files a block run executes or reads; a run is bound to their digests. The whole walk adds its own script. */
export const HARNESS = ['scripts/claude_block_walkthrough.mjs', 'scripts/claude_plugin_e2e.mjs', 'scripts/claude_plugin_e2e_assertions.mjs',
  WALKTHROUGH_CONFIG, 'scripts/config/unit-courses.json', 'scripts/config/claude-plugin-e2e.json', 'ai/claude/plugin-e2e/scenarios.json', 'app/scripts/printBuildingBlocks.ts']
export const PHASES = ['entry', 'instruction', 'pause', 'resumption', 'assessment', 'feedback', 'nextStep']
export const MODES = { manual: false, autopilot: true }
export const CARD_RATING = 'known'
/** The window shows twenty cards and then offers the next set. The learner goes on until it says that no card is left for today. */
const CARD_SET = 20
const MAX_CARDS = 200
export const DEFAULT_MAX_LOAD = 13
/** Share of the host's usage limit at which a run stops by itself. A higher one is the owner's decision for that run. */
export const DEFAULT_USAGE_LIMIT = 0.9
const MAX_PARALLEL = 6
const USAGE = 'Usage: node scripts/claude_block_walkthrough.mjs check [--block ID|LABEL]'
  + ' | run --block ID|LABEL [--mode manual|autopilot|both] [--model ID] [--learner-model ID] [--claude-bin PATH] [--out-dir tmp/PATH] [--no-evidence]'
  + ' | batch [--blocks all|LABEL,...] [--modes manual,autopilot] [--parallel 1-6] [--max-load N] [--batch-dir tmp/PATH] [--detach] [--manage-backend] [--model ID] [--learner-model ID] [--claude-bin PATH] [--no-evidence]'
  + ' | batch-status --batch-dir tmp/PATH; check, run and batch take --course mathematik for a school course or --course planck for the radiation law course'
const PRODUCT_WORDS = /skillpilot|learningsessionid|lernen starten|set_skillpilot|musterlösung:/iu
/**
 * Every .json below curricula/ outside quality/ is a pinned runtime input of the backend (CompletionProfileCatalog): when
 * one changes after its start, the evidence files of this harness in the course included, the backend fails closed and
 * offers no next goal until it restarts. Evidence therefore goes into the course only after the runs that need it.
 */
export const GENERATION_UNAVAILABLE = 'The test backend\'s curriculum generation is unavailable: a .json file below curricula/ changed after it started (evidence written into the course counts). Restart it: node scripts/claude_plugin_e2e.mjs backend stop, then backend start'

export const readJson = path => JSON.parse(readFileSync(path, 'utf8'))
export const sha = data => createHash('sha256').update(data).digest('hex')
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)
export const unique = values => [...new Set(values)]
export const mastered = snapshot => new Set(snapshot?.mastered ?? [])

export function validateWalkthroughConfig(config) {
  assert.ok(isObject(config) && config.schemaVersion === 1, 'Unsupported walkthrough configuration schemaVersion')
  if (config.course?.unitCourse) {
    const definition = findUnitCourse(config.course.unitCourse)
    assert.ok(definition, 'Unknown unit course ' + config.course.unitCourse)
    config = { ...config, course: { ...config.course, ...definition } }
  }
  const course = config.course
  assert.ok(isObject(course) && ['directory', 'catalog', 'evidenceDirectory'].every(key => typeof course[key] === 'string' && course[key]), 'The course needs directory, catalog and evidenceDirectory')
  assert.ok(['de', 'en'].includes(course.locale), 'course.locale must be de or en')
  assert.ok(typeof course.learnerProfile === 'string' && course.learnerProfile, 'course.learnerProfile is missing')
  assert.match(String(config.learnerModel), /^claude-[a-z0-9-]{3,60}$/u, 'Invalid learnerModel')
  assert.ok(Number.isSafeInteger(config.learnerMessageCharacters) && config.learnerMessageCharacters >= 4000 && config.learnerMessageCharacters <= 20000, 'Invalid learnerMessageCharacters')
  assert.ok(Number.isFinite(config.maxBudgetUsdPerConversation) && config.maxBudgetUsdPerConversation > 0 && config.maxBudgetUsdPerConversation <= 30, 'Invalid maxBudgetUsdPerConversation')
  for (const key of ['entry', 'instructionBeforePause', 'instructionAfterPause', 'assessment', 'nextStep']) {
    assert.ok(Number.isSafeInteger(config.rounds?.[key]) && config.rounds[key] >= 1 && config.rounds[key] <= 24, `Invalid rounds.${key}`)
  }
  assert.ok(config.taskCoverageMinimum > 0 && config.taskCoverageMinimum <= 1, 'Invalid taskCoverageMinimum')
  assert.ok(typeof config.pauseText === 'string' && config.pauseText.trim().length >= 10, 'pauseText is missing')
  assert.ok(typeof config.persona === 'string' && config.persona.trim().length >= 200, 'persona is missing')
  assert.ok(isObject(config.slip) && typeof config.slip.persona === 'string' && config.slip.persona.trim().length >= 100, 'slip.persona is missing')
  assert.match(String(config.slip.noteMarker), /^[A-ZÄÖÜ]{4,12}:$/u, 'slip.noteMarker must be one capitalized word with a colon')
  assert.ok(config.slip.persona.includes(config.slip.noteMarker), 'slip.persona must name its noteMarker')
  const walk = config.walk
  assert.ok(isObject(walk) && typeof walk.persona === 'string' && walk.persona.trim().length >= 200, 'walk.persona is missing')
  for (const [key, low, high] of [['maxTurnsPerSession', 10, 80], ['stallTurns', 3, 12], ['escalationTurns', 1, 8]]) assert.ok(Number.isSafeInteger(walk[key]) && walk[key] >= low && walk[key] <= high, `Invalid walk.${key}`)
  assert.ok(Number.isFinite(walk.maxUsd) && walk.maxUsd > 0 && walk.maxUsd <= 400, 'Invalid walk.maxUsd')
  assert.ok(typeof walk.leaveText === 'string' && walk.leaveText.trim().length >= 10, 'walk.leaveText is missing')
  assert.ok(typeof walk.leaveForText === 'string' && walk.leaveForText.split('{title}').length === 2, 'walk.leaveForText must name the next goal once as {title}')
  const { research, experiment } = config
  if (research) {
    assert.ok(typeof research.persona === 'string' && research.persona.trim().length >= 100, 'research.persona is missing')
    assert.ok(research.blockedDomains?.length && research.blockedDomains.every(domain => /^[a-z0-9.-]+\.[a-z]{2,}$/u.test(domain)), 'research.blockedDomains must name domains')
    assert.ok((research.goalIds ?? []).every(goalId => /^[0-9a-f-]{36}$/u.test(goalId)), 'research.goalIds must be goal IDs')
    for (const { goalId, url, file } of research.documents ?? []) {
      assert.ok(research.goalIds?.includes(goalId), 'A linked document belongs to a goal of research.goalIds')
      assert.ok(/^https:\/\/\S+\.pdf$/u.test(url), 'A linked document needs the address of its PDF file')
      assert.ok(/^[\w.-]+\.txt$/u.test(file), `A linked document names a text file in ${DOCUMENTS_DIR}`)
    }
  }
  if (experiment) {
    assert.ok(typeof experiment.persona === 'string' && experiment.persona.trim().length >= 100, 'experiment.persona is missing')
    assert.ok((experiment.goalIds ?? []).every(goalId => /^[0-9a-f-]{36}$/u.test(goalId)), 'experiment.goalIds must be goal IDs')
  }
  // The learner model plays a learner: it is told nothing about the product, its tools or a solution.
  for (const text of [config.persona, config.slip.persona, walk.persona, research?.persona ?? '', experiment?.persona ?? '']) assert.ok(!PRODUCT_WORDS.test(text), 'A persona must not contain product or tool instructions')
  return config
}

// --- The course and its blocks --------------------------------------------------------------

/**
 * The configuration for a school course (`--course mathematik`): the same rules and personas, with the course and its
 * subject. A course may name a learner model of its own, what its learner is told besides the persona (`personaAddition`),
 * the goals whose work asks for own research on the web (`researchGoalIds`), the PDF files the task of such a goal links
 * (`linkedDocuments`), the goals that demand an apparatus the learner builds or measures with at school
 * (`experimentGoalIds`: only there the learner imagines having done so), and under `levels` the view, learner and subject of a further level and what only its learner is told.
 */
export function forCourse(config, subject, level = null) {
  if (!subject) return config
  const standalone = findUnitCourse(subject)
  const entry = standalone ? {
    ...config.course, unitCourse: standalone.key, learnerProfile: standalone.key,
    subject: config.unitCourseSubjects[standalone.key],
  } : config.schoolCourses?.[subject]
  assert.ok(entry, `Unknown course ${subject}; known: ${Object.keys(config.schoolCourses ?? {}).join(', ')}`)
  const { levels = {}, learnerModel = config.learnerModel, personaAddition, researchGoalIds = [], linkedDocuments = [], experimentGoalIds = [], ...base } = entry
  assert.ok(!level || levels[level], `The course ${subject} has no view and learner for ${level}; add levels.${level} in ${WALKTHROUGH_CONFIG}`)
  const { personaAddition: levelAddition, ...own } = levels[level] ?? {}
  const course = { key: subject, ...base, ...own }
  const named = persona => {
    assert.ok(persona.includes('Lineare Algebra'), 'A persona does not name its course')
    return [persona.replaceAll('Lineare Algebra', course.subject), personaAddition, levelAddition].filter(Boolean).join(' ')
  }
  return validateWalkthroughConfig({ ...config, course, learnerModel, ...(config.research && { research: { ...config.research, goalIds: researchGoalIds, documents: linkedDocuments } }), ...(config.experiment && { experiment: { ...config.experiment, goalIds: experimentGoalIds } }), persona: named(config.persona), walk: { ...config.walk, persona: named(config.walk.persona) } })
}

/** Takes `--course <subject>` out of the arguments of a command. */
export function takeCourse(args) {
  const at = args.indexOf('--course')
  if (at < 0) return { subject: null, rest: args }
  assert.ok(args[at + 1] && !args[at + 1].startsWith('--'), '--course needs a subject')
  return { subject: args[at + 1], rest: args.filter((_, index) => index !== at && index !== at + 1) }
}

/** The label of a school block, from its English title. */
export const schoolLabel = title => String(title).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/gu, '-').replace(/^-|-$/gu, '')

/** The label of a block, from the short key of its closing task, without the course prefix. */
export function blockLabel(shortKey, prefix = unitCourses[0].shortKeyPrefix) {
  const key = String(shortKey ?? '')
  return (key.startsWith(prefix) ? key.slice(prefix.length) : key).replaceAll('-closing-task', '')
}

/** One evidence file per block and mode, named as the evaluator accepts it (^[a-z0-9][a-z0-9.-]*\.(?:md|json)$). */
export function evidenceFileName(label, autoPilot) {
  const name = `${label}-chat-${autoPilot ? 'autopilot' : 'manual'}.json`
  assert.match(name, /^[a-z0-9][a-z0-9.-]*\.(?:md|json)$/u, `No valid evidence file name for ${label}`)
  return name
}

/** The building blocks as the central M9 report computes them from the current files (app/scripts/printBuildingBlocks.ts). */
export function readBlocks(repositoryRoot = root, school = false, landscapeId) {
  const result = spawnSync('npx', ['tsx', 'scripts/printBuildingBlocks.ts', ...(school ? ['--school'] : landscapeId ? ['--course', landscapeId] : [])], { cwd: resolve(repositoryRoot, 'app'), encoding: 'utf8', env: childEnvironment(), maxBuffer: 64 * 1024 * 1024, timeout: 120_000 })
  assert.equal(result.status, 0, `Cannot compute the building blocks: ${(result.stderr ?? '').trim().split('\n').at(-1)}`)
  return JSON.parse(result.stdout).courses
}

export const isOrientation = goal => goal?.type === 'atomic' && (goal.semanticKind === 'orientation' || (goal.tags ?? []).includes('orientation'))

/** The course with its goals, parents, root unit and building blocks in the order of the course. */
export function courseFrom(catalog, report) {
  const goals = new Map(catalog.goals.map(goal => [goal.id, goal]))
  const parents = new Map()
  for (const goal of catalog.goals) for (const child of goal.contains ?? []) if (!parents.has(child)) parents.set(child, goal.id)
  const roots = catalog.goals.filter(goal => goal.learningUnit && !parents.has(goal.id))
  assert.equal(roots.length, 1, 'The course needs exactly one root unit')
  const blocks = report.buildingBlocks.map(block => ({ ...block, label: blockLabel(goals.get(block.taskId)?.shortKey, findUnitCourse(catalog.landscapeId)?.shortKeyPrefix) }))
  assert.equal(unique(blocks.map(block => block.label)).length, blocks.length, 'Two building blocks share a label')
  return { landscapeId: catalog.landscapeId, courseSha256: report.courseSha256, goals, parents, rootUnitId: roots[0].id, blocks }
}

/** As in schoolBuildingBlocks.ts: only the place of a shared block belongs to the second course. */
export function withSharedBlocks(course, other) {
  return { ...course, blocks: course.blocks.map(block => {
    if (!block.from) return block
    assert.deepEqual(Object.keys(block).sort(), ['from', 'id', 'level', 'term'], `${block.id}: a shared block has only a place of its own`)
    const owned = other(block.from).blocks.find(item => item.id === block.id)
    assert.ok(owned && !owned.from, `${block.id}: ${block.from} does not own this block`)
    return { ...owned, ...block }
  }) }
}

export function readSchoolCourse(subject, repositoryRoot = root) {
  const files = new Map()
  const read = key => {
    if (!files.has(key)) files.set(key, readJson(resolve(repositoryRoot, `scripts/config/canonical-course-${key}.json`)))
    return files.get(key)
  }
  return withSharedBlocks(read(subject), read)
}

/** Bring in the whole catalog of each shared block and of each prerequisite, including its tasks and decks. */
export function withForeignGoals(goals, catalogFile, sharedIds = []) {
  const missing = () => new Set([...sharedIds, ...[...goals.values()].flatMap(goal => goal.requires ?? [])].filter(id => !goals.has(id)))
  let needed = missing()
  if (!needed.size) return goals
  const others = readdirSync(dirname(catalogFile)).filter(name => name.endsWith('.json') && name !== basename(catalogFile)).sort()
  // A prerequisite of a newly included subject may come from a catalog earlier in the alphabet.
  while (needed.size) {
    let found = false
    for (const name of others) {
      const entries = readJson(join(dirname(catalogFile), name)).goals ?? []
      if (!entries.some(goal => needed.has(goal.id))) continue
      for (const goal of entries) if (!goals.has(goal.id)) goals.set(goal.id, goal)
      found = true
      needed = missing()
      if (!needed.size) break
    }
    assert.ok(found, `Missing goals in the school catalogs: ${[...needed].join(', ')}`)
  }
  return goals
}

export function readCourse(config, repositoryRoot = root, file) {
  const catalogFile = resolve(repositoryRoot, config.course.directory, config.course.catalog)
  const catalog = readJson(catalogFile)
  const school = Boolean(config.course.viewId)
  if (config.course.unitCourse) assert.equal(catalog.landscapeId, config.course.landscapeId)
  const report = readBlocks(repositoryRoot, school, catalog.landscapeId).find(entry => entry.landscapeId === catalog.landscapeId)
  assert.ok(report, `The central report computes no building blocks for ${catalog.landscapeId}`)
  // A school block is a section of the learner's view, not a cluster of the catalog, and the course has no root unit.
  if (!school) return courseFrom(catalog, report)
  const { blocks } = file ?? readSchoolCourse(config.course.key, repositoryRoot)
  const shared = blocks.filter(block => block.from)
  const places = new Map(blocks.map(block => [block.id, block]))
  const goals = withForeignGoals(new Map(catalog.goals.map(goal => [goal.id, goal])), catalogFile, shared.flatMap(block => block.goalIds))
  // The report already binds shared blocks to the material and digests of their home course.
  return { school, landscapeId: catalog.landscapeId, courseSha256: report.courseSha256, goals, parents: new Map(), rootUnitId: null,
    wholeCourses: report.wholeCourses ?? [], blocks: report.buildingBlocks.map(block => {
      const { from, term, level } = places.get(block.unitId)
      return { ...block, from, term, level, label: schoolLabel(block.titleEn), focusId: `composition:${config.course.viewId}:structure:${block.unitId}` }
    }) }
}

export function assertOwnBlock(block) {
  assert.ok(!block.from, `Building block ${block.label} is walked in ${block.from}`)
}

export function selectBlock(blocks, wanted) {
  const block = blocks.find(entry => entry.unitId === wanted || entry.label === wanted)
  assert.ok(block, `Unknown building block ${wanted}; known labels: ${blocks.map(entry => entry.label).join(', ')}`)
  assertOwnBlock(block)
  assert.ok(block.taskId && block.goalIds.length, `Building block ${block.label} has no closing task or no goals`)
  return block
}

/** The atomic goals a goal stands for: itself, or the atomic descendants of a cluster. */
function atomsOf(goals, id, seen = new Set()) {
  const goal = goals.get(id)
  if (!goal || seen.has(id)) return []
  seen.add(id)
  const children = goal.contains ?? []
  return children.length ? children.flatMap(child => atomsOf(goals, child, seen)) : [id]
}

/** What the block needs from earlier blocks: the closure of `requires` of its goals and closing task, outside the block. */
export function priorGoalIds(goals, block) {
  const inside = new Set([...block.goalIds, block.taskId].filter(Boolean))
  const prior = new Set()
  const visit = id => {
    for (const required of goals.get(id)?.requires ?? []) {
      for (const atom of atomsOf(goals, required)) {
        if (inside.has(atom) || prior.has(atom)) continue
        prior.add(atom)
        visit(atom)
      }
    }
  }
  for (const id of inside) visit(id)
  return [...prior].sort()
}

/** The openings a learner who came through the course has confirmed before the block: the course's, then its part's. */
export function openingGoalIds(course, block) {
  const openings = [...(block.openingIds ?? [])]
  for (let unit = course.parents.get(block.unitId); unit; unit = course.parents.get(unit)) {
    const opening = (course.goals.get(unit)?.contains ?? []).find(id => isOrientation(course.goals.get(id)))
    if (opening) openings.unshift(opening)
  }
  return openings
}

/** The results restored before a block: its openings and everything it needs from earlier blocks. */
export function seededGoalIds(course, block) {
  const openings = openingGoalIds(course, block)
  return unique([...openings, ...openings.flatMap(opening => priorGoalIds(course.goals, { goalIds: [opening], taskId: null })), ...priorGoalIds(course.goals, block)])
}

/** Older goals of Politics and Economics have five characters in the third group of their ID. */
const GOAL_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4,5}-[0-9a-f]{4}-[0-9a-f]{12}$/u

/**
 * A learner backup that holds only learning results, signed as the backend signs a backup it exports: HMAC-SHA256 of
 * its own serialization of the data (Jackson writes the record in component order and keeps a null field without an
 * inclusion rule). The import route checks the signature, so a backup in another form is refused, never misread.
 */
export function signedResultsArchive(goalIds, secret) {
  assert.ok(typeof secret === 'string' && secret.length >= 32, 'The test backend has no archive signing secret; restart it with this checkout')
  assert.ok(goalIds.length && goalIds.every(id => GOAL_ID.test(id)), 'Only goal IDs can be restored')
  const mastery = unique(goalIds).map(id => `${JSON.stringify(id)}:{"value":1.0,"updatedAt":null}`).join(',')
  const data = `{"learner":null,"mastery":{${mastery}},"plannedGoals":null,"copySources":null}`
  return `{"data":${data},"signature":"${createHmac('sha256', secret).update(data, 'utf8').digest('hex')}"}`
}

// --- What the coach wrote --------------------------------------------------------------------

// Mathematics a coach writes with Unicode symbols instead of TeX: the same formula, compared in TeX form.
const SUPERSCRIPTS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-', 'ⁿ': 'n', 'ᵐ': 'm', 'ᵀ': 't', 'ᴴ': 'h', 'ᵏ': 'k' }
const SUBSCRIPTS = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', 'ₙ': 'n', 'ₘ': 'm', 'ᵢ': 'i', 'ⱼ': 'j', 'ₖ': 'k' }
const UNICODE_MATH = { 'ℝ': 'r', 'ℂ': 'c', '≥': '\\geq', '≤': '\\leq', '≠': '\\neq', '∩': '\\cap', '∪': '\\cup', '×': '\\times', '∈': '\\in', '⊆': '\\subseteq', '→': '\\to', '∞': '\\infty', '√': '\\sqrt', '⋅': '·', 'λ': '\\lambda', 'μ': '\\mu', 'σ': '\\sigma', 'ς': '\\sigma', 'θ': '\\theta', 'π': '\\pi', 'α': '\\alpha', 'β': '\\beta', 'ω': '\\omega', 'φ': '\\phi' }
export const UNICODE_MATH_PATTERN = new RegExp(`[${Object.keys(SUPERSCRIPTS).join('')}${Object.keys(SUBSCRIPTS).join('')}ℝℂ≥≤≠∩∪∈⊆√]`, 'u')

// A table of the task in TeX (array with rules) and the same table in Markdown: only the cells count, row by row.
const tableCells = text => String(text ?? '')
  .replace(/\\begin\{array\}\s*\{[lcr|\s]*\}/gu, '').replace(/\\hline\b/gu, '')
  .replace(/^[ \t]*\|(.*)\|[ \t]*$/gmu, (_, row) => /^[\s:|-]*$/u.test(row) ? '' : row.replaceAll('|', ''))

// A matrix written as nested lists, "[[1, 0], [2, 3]]", or in one bracket, "[1 0; 2 3]": its rows as in a TeX matrix.
// Only entries without brackets qualify.
const listedMatrices = text => text.replace(/\[\s*(\[[^[\]]+\](?:\s*,\s*\[[^[\]]+\])*)\s*\]/gu, (_, rows) =>
  [...rows.matchAll(/\[([^[\]]+)\]/gu)].map(row => row[1].split(',').join(' & ')).join(' \\\\ '))
  .replace(/\[([^[\];$\\]+(?:;[^[\];$\\]+)+)\]/gu, (_, rows) => rows.split(';').map(row => row.split(',').join(' & ')).join(' \\\\ '))

const normalizeMath = text => listedMatrices(tableCells(text))
  .replace(/\\(?:begin|end)\{[a-z*]+\}/gu, '')
  .replace(/\\(?:mathbf|mathbb|boldsymbol|vec|mathrm|text|left|right|displaystyle|bigl|bigr|Bigl|Bigr)\b/gu, '')
  .replace(/\\cdot/gu, '·').replace(/\\(?:,|;|!| |quad|qquad)/gu, '').replace(/[−–]/gu, '-').replace(/&/gu, '')
  .replace(/\\(ge|le|ne)(?![a-z])/gu, (_, name) => `\\${name}q`)
  .replace(/\\(dim|det|cos|sin|exp|log|ln|max|min)(?![a-z])/gu, '$1').replace(/([a-z])\*{0,2}\u0302/giu, '\\hat$1').replace(/‖/gu, '\\|')
  .replace(/[{}$\s*]/gu, '').toLowerCase()
  .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵐᵀᴴᵏ]+/gu, group => `^${[...group].map(char => SUPERSCRIPTS[char]).join('')}`)
  .replace(/[₀₁₂₃₄₅₆₇₈₉ₙₘᵢⱼₖ]+/gu, group => `_${[...group].map(char => SUBSCRIPTS[char]).join('')}`)
  .replace(/[ℝℂ≥≤≠∩∪×∈⊆→∞√⋅λμσςθπαβωφ]/gu, char => UNICODE_MATH[char])
  .replace(/·(?=[a-z])|(?<=[a-z])·/gu, '')

/** The distinct formulas of a text, normalized; a system counts line by line; trivial ones (a symbol or number) say nothing. */
export function mathSnippets(text) {
  const formulas = [...String(text ?? '').matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+)\$/gu)].map(match => match[1] ?? match[2])
  return unique(formulas.flatMap(formula => formula.split(/\\\\/u)).map(normalizeMath).filter(snippet => snippet.length >= 3))
}

/** Which share of the given formulas a text contains. */
export function snippetShare(snippets, text) {
  if (!snippets.length) return 0
  const haystack = normalizeMath(text)
  return snippets.filter(snippet => haystack.includes(snippet)).length / snippets.length
}

/**
 * Many closing tasks of a school course hold no formula, so their words decide whether one was shown whole: groups of four
 * consecutive words per paragraph, compared without punctuation, TeX commands and the typesetting of an index ($\mathrm{H_2O}$
 * is H₂O). In the 77 chats recorded until 23 December 2026 the presenting turn held at least 0.80 of the groups, every other
 * turn left a paragraph out, and no presentation held what only the solution says.
 */
const WORD_GROUP = 4
const WORD_COVERAGE_MINIMUM = 0.6
const PARAGRAPH_MINIMUM = 0.125
const INDEXES = { ...SUPERSCRIPTS, ...SUBSCRIPTS }
const INDEX_PATTERN = new RegExp(`[${Object.keys(INDEXES).join('')}]`, 'gu')
const plainText = text => String(text ?? '').replace(INDEX_PATTERN, char => INDEXES[char])
  .replace(/\\(?:begin|end)\{[a-z*]+\}(?:\{[lcr|\s]*\})?|\\[a-zA-Z]+/gu, ' ').toLowerCase()
const lettersOnly = text => plainText(text).replace(/[^\p{L}\p{N}]/gu, '')

/** The coach names at most the maximum score before the hand-in (exam rule of the skill), so a task is whole without the
 * sentence on its pass mark. */
const withoutPassMark = text => String(text ?? '').replace(/(?<!\p{L})(?:Zum Bestehen|Bestanden ab|To pass)(?!\p{L})[^.!?\n]*[.!?]/giu, '')

/** The word groups of a text, paragraph by paragraph. */
export function wordGroups(text) {
  return String(text ?? '').split(/\n\s*\n/u).map(paragraph => {
    const words = plainText(paragraph).replace(/[_^{}$*\\,.]/gu, '').match(/[\p{L}\p{N}]+/gu) ?? []
    return unique(Array.from({ length: Math.floor(words.length / WORD_GROUP) }, (_, at) => words.slice(at * WORD_GROUP, (at + 1) * WORD_GROUP).join(''))).filter(group => group.length >= 8)
  }).filter(groups => groups.length)
}

/** Which share of these word groups a text contains; none when it leaves a whole paragraph out. */
export function wordShare(paragraphs, text) {
  const said = lettersOnly(text)
  const share = groups => groups.filter(group => said.includes(group)).length / groups.length
  const all = unique(paragraphs.flat())
  return !all.length || paragraphs.some(groups => groups.length >= WORD_GROUP && share(groups) < PARAGRAPH_MINIMUM) ? 0 : share(all)
}

/** Keep the scale of a labelled total. Inside a numbered task, check the
 * individual marks before treating a table's "Gesamt" as a subtotal. */
function scoreTableLines(value, maxPoints) {
  const cells = line => line.trim().replace(/^\||\|$/gu, '').split('|').map(cell => cell.trim())
  const total = /^(?:Gesamt(?:ergebnis|punktzahl)?|Insgesamt|Summe|Total):?$/iu
  const task = /^(?:Aufgabe|Teilaufgabe|Task|Question)\s+(\d+)\b/iu
  const number = token => Number(token.replace(',', '.'))
  const lines = value.split('\n')
  const subtotals = new Map()
  const overview = []
  let section
  let inconsistent = false
  for (let i = 0; i + 1 < lines.length; i++) {
    const heading = lines[i].match(/^\s*#{1,6}\s+(.+)$/u)
    if (heading) section = heading[1].match(task)?.[1]
    if (!lines[i].includes('|') || !lines[i + 1].includes('|')) continue
    const headings = cells(lines[i])
    const separator = cells(lines[i + 1])
    if (headings.length !== separator.length || !separator.every(cell => /^:?-+:?$/u.test(cell))) continue
    const earned = headings.findIndex(cell => /^(?:Erreicht|Erzielt|Erhalten|Earned|Score)(?:e? (?:Punkte|points))?$/iu.test(cell))
    const maximum = headings.findIndex(cell => /^(?:Maximum|Max\.?|Maximal|Möglich|Possible)(?:e? (?:Punkte|points))?$/iu.test(cell))
    const rows = []
    const listed = new Set()
    let incomplete = false
    let closed = false
    for (i += 2; i < lines.length && lines[i].includes('|'); i++) {
      const row = cells(lines[i])
      if (closed) inconsistent = true
      if (row.length !== headings.length) {
        incomplete = true
        continue
      }
      if (earned > 0 && maximum > 0 && [earned, maximum].every(j => /^\d+(?:[.,]\d+)?$/u.test(row[j]))) {
        // Keep any other statements in the row available to the regular score check.
        if (total.test(row[0])) {
          lines[i] += '\nTotal: ' + row[earned] + '/' + row[maximum]
          closed = true
        } else {
          const label = row[0].match(task)?.[1] ?? (/^(?:Aufgabe|Teilaufgabe|Task|Question)$/iu.test(headings[0])
            ? row[0].match(/^(\d+)\b/u)?.[1] : undefined)
          if (label) {
            if (listed.has(label)) inconsistent = true
            listed.add(label)
            overview.push([label, number(row[earned]), number(row[maximum])])
          } else incomplete = true
        }
      }
      if (section && row.length === 2 && /^(?:Punkte|Points|Score)$/iu.test(headings[1])) {
        const pair = row[1].match(/^(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)(?:\s*(?:Punkte?|points?))?$/iu)
        if (!pair) {
          incomplete = true
          continue
        }
        const [mark, scale] = pair.slice(1).map(number)
        if (!total.test(row[0])) rows.push([mark, scale])
        else if (scale < maxPoints && rows.length) {
          if (incomplete || subtotals.has(section) || rows.some(([a, b]) => a > b)
            || rows.reduce((s, [a]) => s + a, 0) !== mark || rows.reduce((s, [, b]) => s + b, 0) !== scale) inconsistent = true
          subtotals.set(section, { mark, scale })
          lines[i] = ''
          closed = true
        }
      }
    }
    if (listed.size && closed && subtotals.size && (incomplete || listed.size !== subtotals.size)) inconsistent = true
    i--
  }
  for (const [label, mark, scale] of overview) {
    const part = subtotals.get(label)
    if (subtotals.size && (!part || part.mark !== mark || part.scale !== scale)) inconsistent = true
  }
  const parts = [...subtotals.values()]
  if (parts.length && parts.reduce((s, p) => s + p.scale, 0) !== maxPoints) inconsistent = true
  return { lines, inconsistent, parts }
}

/** A table row that gives its own mark, as "0,5 / 0,5", explains it in the other cells. A formula there such as
 * "$11/12$" is a column sum of the task, not a mark. A cell that speaks of a total or of points keeps its formulas.
 * A plain fraction such as "die Spaltensumme 11/12", "Schätzwert 6/12" or "Ergebnis 13/38" is a number of the task as well,
 * unless the words right beside it speak of a total, of points or of a result reached. */
const TOTAL_BEFORE = /(?:(?<!\p{L})(?:(?:ins)?gesamt\p{L}*|(?:Punkt|Teil)\p{L}*|Bewertung|total|score)|(?<!\p{L})(?:das|dies) (?:sind|ergibt|macht))\s*(?:ist|is|von|of)?\s*[:=]?\s*$/iu
const MARK_AFTER = /^\s*(?:(?:Punkt|point)\p{L}*|(?:erreicht|erzielt|bekommen|geschafft|bestanden|earned|scored|passed)(?!\p{L}))/iu
function withoutRowFormulas(text) {
  const mark = /^\**\$?\s*\d+(?:(?:[.,]|\{,\})\d+)?\s*\/\s*\d+(?:(?:[.,]|\{,\})\d+)?\s*\$?\**$/u
  return text.split('\n').map(line => {
    if (!/^\s*\|.*\|\s*$/u.test(line)) return line
    const cells = line.split('|')
    const inner = cells.slice(1, -1)
    if (inner.length < 3 || inner.filter(cell => mark.test(cell.trim())).length !== 1) return line
    const words = part => part.replace(/[*$]/gu, '')
    return cells.map(cell => mark.test(cell.trim()) ? cell
      : (/\b(?:gesamt|insgesamt|summe\b|ergebnis|punkt|total|score|result|points?\b)/iu.test(cell) ? cell : cell.replace(/\$[^$]*\$/gu, '$F$'))
        .replace(/(?<![\d.,/])\d+(?:[.,]\d+)?\s*\/\s*\d+(?:[.,]\d+)?(?![\d/])/gu, (fraction, at, whole) =>
          TOTAL_BEFORE.test(words(whole.slice(0, at))) || MARK_AFTER.test(words(whole.slice(at + fraction.length))) ? fraction : 'F')).join('|')
  }).join('\n')
}

/** "10 Punkte sind nötig" names the pass mark. In "12 von 12 Punkten (zum Bestehen waren 10 nötig)" the pass mark has a number
 * of its own, so the number before it is the score. */
const PASS_MARK = /^\s*(?:(?:sind|waren|ist|are|is)\s+)?(?:nötig|erforderlich|zum Bestehen|die Bestehensgrenze|required|to pass)\b/iu
const OWN_PASS_MARK = /^\s*(?:nötig|erforderlich|zum Bestehen(?:\s+(?:nötig|erforderlich))?|die Bestehensgrenze|required(?:\s+to\s+pass)?|to pass)(?:\s*:|\s+(?:sind|waren|ist|war|liegt|lag|brauchst|brauchtest|reichen|reichten|genügen|genügten|hätten|you\s+need(?:ed)?)(?:\s+(?:du|man|bei|nur|schon|mindestens))*)\s+\d/iu

/** The names of a complete paper, whose points add up those of its tasks, and of all its tasks together. */
const PAPER = /(?:(?:Abschluss|Abitur)(?:arbeit|klausur|prüfung)|(?:ganze[nr]?|gesamte[nr]?)\s+(?:Arbeit|Klausur)|(?:complete|whole|entire|final)\s+paper)(?!\p{L})/iu
const ALL_TASKS_OF_THE_PAPER = /(?<!\p{L})(?:(?:alle[nr]?|beide[nr]?)\s+(?:(?:zwei|drei|vier|fünf|[2-9])\s+)?(?:Abschluss|Abitur|Prüfungs)aufgaben|(?:all|both)\s+(?:(?:two|three|four|five|[2-9])\s+)?(?:final|Abitur|exam)\s+tasks)(?!\p{L})/iu
const namesPaper = sentence => PAPER.test(sentence) || ALL_TASKS_OF_THE_PAPER.test(sentence)

/** Stands before the second number of a list such as "16 und 24 Punkten". */
const LISTED = '\u2063'

/** Overall marks in a grading, separating explicit results from standalone point values. */
function reportedScores(text, maxPoints) {
  // Normalize before splitting clauses. Otherwise \(12{,}5/13\) is read as 5/13
  // and a score typeset on either side of "von" is lost at the parentheses.
  // An entry of a matrix such as 13/15 can have the denominator of the point scale.
  const value = withoutRowFormulas(String(text ?? '').replace(/\\begin\{([bpvBV]?matrix)\}[\s\S]*?\\end\{\1\}/gu, 'M')).replace(/^[ \t]*\*[ \t]+/gmu, '- ')
    .replace(/[*$]|\\[()[\]]/gu, '')
    .replace(/(?<=\d)\{\s*,\s*\}(?=\d)/gu, ',')
    .replace(/(?<=\d)\s*([¼½¾])/gu, (_, fraction) => ({ '¼': '.25', '½': '.5', '¾': '.75' })[fraction])
    .replace(/\\(?:[,;:! ]|q?quad\b)|~/gu, ' ')
    .replace(/(?<![\d.,])\d{1,3}(?:[ \u00a0\u2009\u202f]\d{3})+(?!\d)/gu, grouped => grouped.replace(/\D/gu, '')) // 12 500 is one number
    .replace(/\\(?:text|mathrm|mathbf|textbf)\{([^{}]*)\}/gu, '$1')
    .replace(/(?<!\d)\\[dt]?frac\s*\{(\d+(?:[.,]\d+)?)\}\s*\{(\d+(?:[.,]\d+)?)\}(?=\s*(?:Punkt(?:en?)?|points?)\b)/giu, '$1/$2')
    .replace(/\bmax\.\s*(?=\d)/giu, 'maximal ')
    .replace(/(\d\s*Punkte?)\s*\(\s*(?=maximal\s+\d)/giu, '$1 von ')
    .replace(/\(\s*(?=(?:von\b|of\b|out of\b|aus\b|\/))/giu, ' ')
  const number = token => Number(token.replace(',', '.'))
  // A line such as "- Ansatz richtig. 1 Punkt" under a numbered task awards a step.
  // Keep these marks for the sum and the early-score check. Parse the rest of each line normally.
  const totalLabel = /\b(?:gesamt\w*|insgesamt|Ergebnis|Bewertung|Punktzahl|Summe|bestanden|total|score|result|passed)[.!?]/iu
  const stepPoints = []
  let inTask = false
  const { lines, inconsistent, parts } = scoreTableLines(value, maxPoints)
  const clauses = lines.flatMap(line => {
    line = line.replace(/^[ \t]*\|?[ \t]*(Gesamt(?:ergebnis|punktzahl)?|Insgesamt|Ergebnis|Summe|Total|Score|Result)[ \t]*:?[ \t]*\|/imu, '$1: ')
    if (/^\s*#/u.test(line)) inTask = /^\s*#{1,6}\s+(?:Aufgabe|Teil(?:aufgabe)?|Question|Task|Part)\s+(?:\d+|[a-z])\b/iu.test(line)
    if (inTask && /^\s*[-+•]\s+\S/u.test(line) && !totalLabel.test(line)) {
      const award = line.match(/(?<=[.!?])\s+(\d+(?:[.,]\d+)?)\s*(?:Punkte?|points?)\.?\s*$/iu)
      if (award) {
        stepPoints.push(number(award[1]))
        line = line.slice(0, award.index)
      }
    }
    // "A2. Drei Punkte: 5/5" is the mark of a part whose name ends with the word. "D. Gesamtpunkte: 11/12" and "D. Summe: 7/12" stay the mark of the exam.
    line = line.replace(/^(\s*(?:[-+•]\s+|#+\s+)?[A-H]\s?\d{0,2})\.(?=\s+((?!Punkt)\p{Lu}[^:\n]*))/u, (whole, part, label) => NAMES_A_TOTAL.test(label) ? whole : `${part}:`)
    // "So bleiben 3 Sterne, 2 Kreuze und 4 Punkte" counts the signs of a picture: the points close a list of other counted things.
    line = line.replace(/(?<![\p{L}\d.,])(\d+\s+(?!(?:Punkt|Teil|Schritt|Aufgabe)\p{L}*)\p{Lu}\p{L}+(?:\s*,)?\s+(?:und\s+)?)\d+\s+Punkte?(?!\p{L})/gu, '$1')
    // "Du hast das mit 1/32 und 5/32 ausgerechnet" lists fractions on another scale; what follows the last one decides for all of them.
    line = line.replace(/(?<![\d.,/])\d+\s*\/\s*(\d+)\s*(?:,|und|and)\s+(?=\d+\s*\/\s*\1(?![\d/.,]))/giu, (list, base) => number(base) === maxPoints ? list : '')
    // "Die Abstände von 16 und 24 Punkten stimmen" lists two values of the task. The sign keeps the second from standing alone like a mark.
    line = line.replace(/(?<![\p{L}\d.,/])(\d+(?:[.,]\d+)?\s+(?:und|and)\s+)(?=\d+(?:[.,]\d+)?\s*(?:Punkten?|points?)(?!\p{L}))/giu, `$1${LISTED}`)
    // Keep parentheses with their labels, as in "Teil a (4 Punkte)" and "a) 4 Punkte".
    return line.split(/[.,](?!\d)|[;!?\n]|[–—]|\s+(?:aber|und|but|and)\s+/iu).map(clause => [clause, line])
  })
  const scores = new Set()
  const unlabeled = new Set()
  const retold = new Set()
  let wrongScale = inconsistent
  const deductions = []
  const points = /(?<![\d.,])(\d+(?:[.,]\d+)?)\s*(?:(?:(?:Punkte?|points?)\s+)?(?:von|\/|of|out of|aus)\s*(?:den\s+|insgesamt\s+|möglichen\s+|maximal\s+)*(\d+(?:[.,]\d+)?)(?:\s*(?:Punkt(?:e[n]?)?|points?)\b)?|(?:Punkt(?:e[n]?)?|points?)\b)/giu
  for (const [clause, line] of clauses) {
    const matches = [...clause.matchAll(points)]
    for (const [i, match] of matches.entries()) {
      const previous = matches[i - 1]
      const prefix = clause.slice(previous ? previous.index + previous[0].length : 0, match.index)
      const before = prefix.replace(/[()]/gu, ' ')
      const suffix = clause.slice(match.index + match[0].length, matches[i + 1]?.index)
      const after = suffix.replace(/[()]/gu, ' ')
      // "Du hast jetzt 42 von 160 Lernzielen" counts progress in the course, not marks.
      if (!/(?:Punkt|point)/iu.test(match[0]) && /^\s*(?:[a-zäöüß]+(?:e|en|er)\s+)?(?:(?:Lern|Teil)?ziele?n?|(?:Pflicht|Abschluss|Teil)?prüfung(?:en)?|Abschlussaufgaben?|Bausteine?n?|(?:Lern)?karten?|(?:learning\s+)?goals?|exams?|(?:building\s+)?blocks?|(?:flash)?cards?)\b/iu.test(after)) continue
      // So does "alle Ziele in deinem aktuellen Lernfokus erreicht (55 von 55)", with the counted things in front.
      const counted = /(?<!\p{L})(?:(?:Lern|Teil)?ziele?n?|Bausteine?n?|(?:Lern)?karten?|goals?|blocks?|(?:flash)?cards?)(?!\p{L})((?:\s+(?!Punkt|point)\p{L}+){0,6})\s*:?\s*$/iu.exec(before)
      if (!/(?:Punkt|point)/iu.test(match[0]) && counted && !NAMES_A_TOTAL.test(counted[1]) && /\(\s*$/u.test(prefix)) continue
      // "Das Ergebnis 49 von 260 ist hervorgehoben" counts trials of the task: a complete paper has at most 120 points, no exam more than 150.
      // A total named as the one of the exam stays its mark on any scale.
      const total = /(?<!\p{L})(?:(?:ins)?gesamt|(?:Gesamt|End|Prüfungs|Punkte?)-?(?:ergebnis|bewertung|punktzahl|punkte|summe)|total|score)\s*(?:ist|is|von|of)?\s*[:=]?\s*$/iu.test(before)
      if (match[2] !== undefined && !total && !/(?:Punkt|point)/iu.test(match[0]) && number(match[2]) > 150) continue
      // "Damit hast du alle vier Aufgaben der Abschlussarbeit mit 60 von 60 Punkten geschafft" adds up the tasks of the paper, so the scale
      // is at least twice the one of this task. "Abschlussarbeit, dritte Aufgabe, Gesamtergebnis: 11 von 16 Punkten" is a second mark.
      if (match[2] !== undefined && number(match[2]) >= 2 * maxPoints && namesPaper(line.split(/[.!?](?!\d)/u).find(sentence => sentence.includes(clause)) ?? '')) continue
      // "Schutzpunkte (3/3)" and "Messergebnis (3/3)" name a part of the task, "Gesamtpunkte" and "Endergebnis" the whole.
      const explicit = /(?<!\p{L})(?:(?:ins)?gesamt|(?:Gesamt|End|Prüfungs|Punkte?)?-?(?:ergebnis|bewertung|punktzahl|punkte|summe)|erreicht|erzielt|total|score|result)\s*(?:ist|is|von|of)?\s*[:=]?\s*$/iu.test(before)
      // "Du hast den Faktor 6 aus 90 : 15 hergeleitet" retells a calculation, and "Du hast 3 von 4 Proben erkannt" counts samples.
      // "Du hast 492/41 = 12 Ketten berechnet" states an equation; only "11/12 = 92 %" converts a mark.
      // The result can be a fraction of its own: "Du hast 10 von 30 = 1/3 berechnet", in a table row already reduced to F.
      const rest = clause.slice(match.index + match[0].length).replace(/[()]/gu, ' ')
      if (!explicit && match[2] !== undefined && !/(?:Punkt|point)/iu.test(match[0]) && (/^\s*(?:[:·×*+]\s*\d|(?:[=≈]|\\approx)\s*(?:F(?!\p{L})|\d[\d.,]*(?!\d)(?!\s*(?:\\?%|Prozent|percent))))/iu.test(rest)
        || (number(match[2]) !== maxPoints && /^\s*(?!(?:Punkt|point|erreicht|erzielt|bekommen|geschafft|bestanden|nicht|passed|failed|earned|scored)[a-z]*\b)\p{L}{3,}/iu.test(after)))) continue
      // An equation in the explanation can have the same denominator as the point scale.
      if (!explicit && /[=<>≠≤≥]\s*$/u.test(before)) continue
      // "Die Portion enthält 9 von 12 mg" shares out a quantity, no points.
      if (!explicit && match[2] !== undefined && !/(?:Punkt|point)/iu.test(match[0]) && /^\s*(?:[kcmµn]?(?:g|[lL]|mol|m[²³]?|J|V|Pa)|°C|K|Gramm|Liter|Mol)(?![\p{L}\p{N}])/u.test(after)) continue
      // "Du hast η = 1 − 278/300 berechnet" shows a term of a calculation on another scale, no mark.
      if (!explicit && match[2] !== undefined && !/(?:Punkt|point)/iu.test(match[0]) && number(match[2]) !== maxPoints
        && /[=≈<>≤≥][^=≈<>≤≥;]*[-−+·×*:/]\s*$/u.test(before)) continue
      // "Du hast −5/2 · mu² statt +½ · mu² gezeigt" gives the factors of a formula on another scale, no mark.
      if (!explicit && match[2] !== undefined && !/(?:Punkt|point)/iu.test(match[0]) && number(match[2]) !== maxPoints
        && /^\s*(?:[·×]\s*\p{L}|\p{L}{1,3}(?:[²³]|\^))/u.test(after)) continue
      if (/(?:maximal(?:e|en)?(?:\s+erreichbare)?|höchstens|maximum)(?:\s+(?:Punktzahl|score))?\s*:?\s*$/iu.test(before)
        || /^\s*(?:(?:sind|waren|ist|are|is)\s+)?(?:möglich|erreichbar|available|possible)\b/iu.test(after)) continue
      // "Du hast den Fehler gefunden (33 statt 13 Punkte)" corrects a number of the task, no mark. "Du hast 10 statt 12 Punkte erreicht" stays one.
      if (!explicit && match[2] === undefined && /\d\s*(?:statt|anstatt|instead of)\s*$/iu.test(before) && !/^\s*(?:erreicht|erzielt|bekommen|geschafft|earned|scored)\b/iu.test(after)) continue
      // "Du hast 17 Punkte links und 31 rechts gezählt" counts the dots of a picture, no mark.
      if (!explicit && match[2] === undefined && /^\s*(?:links|rechts|oben|unten|(?:in|auf) der (?:linken|rechten|oberen|unteren)|im (?:linken|rechten|oberen|unteren)|(?:on|in) the (?:left|right|top|bottom))(?!\p{L})/iu.test(after)) continue
      // "Die Bestehensgrenze liegt bei 11" names the threshold. In "Du hast die
      // Bestehensgrenze mit 12 Punkten erreicht", 12 is the learner's score.
      const personalMark = /\bdu\s+hast\s+die\s+(?:Bestehensgrenze|Schwelle)\s+mit\s*$/iu.test(before)
        && /^\s*(?:erreicht|überschritten|unterschritten|verfehlt)\b/iu.test(after)
      if ((!personalMark && /(?:Bestehensgrenze|Schwelle)/iu.test(before))
        || /(?:(?:zum|fürs?|für das)\s+Bestehen|mindestens|benötig|brauch(?:st|en|t)|erforderlich|(?:bestanden|besteh(?:st|t|en))\s+ab|pass(?:ing)?\s+(?:mark|score|threshold)|to pass|at least|minimum)/iu.test(before)
        || (/\bab\s*$/iu.test(before) && /^\s*(?:bestanden|besteh(?:st|t|en))\b/iu.test(after))
        || (PASS_MARK.test(after) && !OWN_PASS_MARK.test(after))) continue
      // A reference to the cause of a deduction can precede the overall result.
      // Keep "In Teil 2 erreichst du insgesamt ..." local to that part.
      const overall = /\b(?:trotz|wegen|aufgrund|durch)\b.*\b(?:insgesamt|gesamtpunktzahl|gesamtergebnis)\s*[:=]?\s*$/iu.test(before)
      // "Prüfung zu Teil I" is the name of an exam of the course, not its part i.
      const local = prefix.replace(/\b(?:Prüfung|Exam)\s+(?:zu|on|for)\s+(?:Teil|Part)\s+I{1,3}\b/gu, '')
      if (!overall && /\b(?:Teil|Teilaufgabe|Aufgabe|Schritt|part|step)(?:\s*\d+|\s+[a-z]\b)|\b(?:\d+|[a-z])\)\s*$/iu.test(local)) continue
      // "- B2: Bewertung (4/4)" and "A · Akkufach (3/3)" give the mark of a part under its label.
      if (!previous && /^\s*(?:[-+•]\s+|#+\s+)?[A-H]\s?\d{0,2}\s*[:·]\s/u.test(prefix)) continue
      // A total deduction is not a second final mark. It still discloses a
      // judgement if the coach states it before reading the assessment.
      if (!previous && /^\s*(?:[-+•]\s+)?(?:(?:Punkt(?:e)?abzug|Abzug)\s*:?\s+insgesamt|total\s+deduction)\s*[:=]?\s*$/iu.test(before)) {
        deductions.push(number(match[1]))
        continue
      }
      if (/\b(?:Abzug|deduction)\s*[:=]?\s*$/iu.test(before) || /^\s*(?:Abzug|deducted)\b/iu.test(suffix)) continue
      if (!explicit && /(?:\bhier|dafür|an dieser Stelle|for this step)\b/iu.test(before)) continue
      // "Du hast die Gleichungen umgeformt (1,5/1,5)" gives a subscore for that step.
      const personal = /\b(?:du\s+(?:hast|erhältst|erreichst|bekommst|erzielst|kommst\s+auf)|you\s+(?:got|earned|scored))\b/iu
      const result = explicit || (personal.test(before) && (!/\(\s*$/u.test(prefix) || /(?:hast|erhältst|erreichst|bekommst|erzielst|kommst\s+auf|got|earned|scored|bestanden)\s*:?\s*$/iu.test(before)))
        || /\b(?:bestanden\s+mit|passed\s+with|das\s+(?:sind|ergibt))\s*$/iu.test(before)
        || (/^\s*(?:[-+•]\s+)?$/u.test(before) && /^\s*(?:nicht\s+|not\s+)?(?:bestanden|passed|failed)\b/iu.test(after))
        || /^\s*(?:erreicht|erzielt|bekommen|geschafft|earned|scored)\b/iu.test(after)
      if (/[-−]$/u.test(before) && (result || number(match[2] ?? '') === maxPoints)) {
        wrongScale = true
        continue
      }
      if (match[2] !== undefined) {
        // "Allein reicht das noch nicht (13/12)" retells a number of the task: a fraction among the words of a sentence, without the word points.
        const inSentence = !result && !/(?:Punkt|point)/iu.test(match[0]) && !/:\s*$/u.test(before)
          && /\p{L}{2}/u.test(before + after.replace(/^\s*(?:nicht\s+|not\s+)?(?:bestanden|passed|failed)\b/iu, ''))
        if (number(match[2]) === maxPoints) (inSentence ? retold : scores).add(number(match[1]))
        else if (result) wrongScale = true
      } else if (result) scores.add(number(match[1]))
      else if (/^\s*(?:[-+•]\s+)?$/u.test(before) && (!after.trim() || /^\s*\(/u.test(suffix))) unlabeled.add(number(match[1]))
    }
  }
  // Where the grading names no other total, such a fraction is its mark.
  if (!scores.size) for (const mark of retold) scores.add(mark)
  return { scores, unlabeled, wrongScale, stepPoints, deductions, parts }
}

/** A grade must agree with the recorded result. Contradictory overall scores invalidate the grading. */
export function scoreStated(text, maxPoints, earnedPoints) {
  const { scores, unlabeled, wrongScale, stepPoints, deductions, parts } = reportedScores(text, maxPoints)
  const stated = new Set([...scores, ...unlabeled])
  if (wrongScale || stated.size !== 1) return false
  // Even the total deduction for just one part cannot exceed the points lost on the exam.
  const [total] = stated
  if (parts.length && (!scores.has(total) || parts.reduce((s, p) => s + p.mark, 0) !== total)) return false
  if (deductions.some(loss => loss > maxPoints - total)) return false
  if (stepPoints.length && !scores.has(stepPoints.reduce((sum, points) => sum + points, 0))) return false
  return Number.isFinite(earnedPoints) ? stated.has(earnedPoints) : scores.size === 1
}

/** A mark before the evaluation counts even if it is wrong. A task weight or pass mark does not. */
export function statesScore(text, maxPoints) {
  const { scores, unlabeled, wrongScale, stepPoints, deductions, parts } = reportedScores(text, maxPoints)
  return wrongScale || scores.size > 0 || unlabeled.size > 0 || stepPoints.length > 0 || deductions.length > 0 || parts.length > 0
}

/** Whether a text judges the learner's work: right, wrong, passed, or "all correct"; "ob alles richtig ist" is no judgement. */
export function statesVerdict(text) {
  return /\b(?:ist|sind|war|waren|wäre|hast du|hat)\s+(?:[a-zäöüß]+\s+){0,3}(?:richtig|korrekt|falsch|fehlerhaft|bestanden)\b|\b(?:richtig|korrekt|falsch|fehlerfrei)\s+(?:gelöst|gerechnet|berechnet|begründet|bestimmt)\b|\b(?:das|dies|alles|teil\s*\d+|aufgabe\s*\d+)\s+stimmt\b|\b(?:is|are|looks|seems|was)\s+(?:all\s+)?(?:correct|right|wrong|incorrect)\b|\ball correct\b|(?<!\bob\s)\balles richtig\b/iu.test(String(text ?? ''))
}

const ENGLISH_WORDS = new Set(['the', 'and', 'is', 'are', 'was', 'all', 'correct', 'both', 'shown', 'write', 'writing', 'save', 'saving', 'saved', 'mastery', 'now', 'next', 'let', 'me', "i'll", 'will', 'check', 'checking', 'read', 'reading', 'evaluation', 'score', 'it', 'this', 'that', 'with', 'for', 'not', 'be', 'should', 'aspects', 'independently', 'done', 'then', 'call', 'tool', 'learner', 'goal', 'task', 'rubric', 'looks', 'good', 'great', 'right', 'wrong', 'have', 'has', 'need', 'needs', 'they', 'their', 'answer', 'answers'])
const GERMAN_WORDS = new Set(['der', 'die', 'das', 'und', 'ist', 'nicht', 'ein', 'eine', 'du', 'ich', 'mit', 'für', 'auf', 'zu', 'den', 'dem', 'des', 'von', 'sich', 'auch', 'es', 'sind', 'hast', 'kannst', 'wir', 'bei', 'dass', 'wie', 'oder', 'wenn', 'noch', 'nach', 'aus', 'im', 'dir', 'dein', 'deine', 'richtig', 'gut', 'jetzt', 'hier', 'sehr', 'schon', 'beide', 'alle', 'punkte', 'aufgabe', 'lernziel'])

/** The language of a coach text, read from frequent words; a formula says nothing. */
export function textLanguage(text) {
  const words = String(text ?? '').toLowerCase().replace(/\$[^$]*\$/gu, ' ').match(/[a-zäöüß']+/gu) ?? []
  let english = 0
  let german = 0
  for (const word of words) {
    if (ENGLISH_WORDS.has(word)) english++
    if (GERMAN_WORDS.has(word)) german++
  }
  if (english >= 2 && english > german) return 'en'
  if (german >= 2 && german > english) return 'de'
  return 'unknown'
}

const META_WORDS = /\b(?:mastery|frontier|state ?version|required ?action|goal ?id|rubric|reload|tool|set_skillpilot\w*|get_skillpilot\w*|expectedStateVersion|learningSessionId|Kontext neu laden|Rubrik)\b/iu
const excerpt = text => String(text ?? '').replace(/\s+/gu, ' ').trim().slice(0, 160)

/** The coach's texts and tool calls of a turn in the order the host streamed them. */
export function turnSequence(turn) {
  const coach = turn.coach ?? []
  const tools = turn.tools ?? []
  const order = turn.order ?? [...coach.map(() => 'coach'), ...tools.map(() => 'tool')]
  let text = 0
  let call = 0
  return order.map(kind => kind === 'coach' ? { kind, text: coach[text++] } : { kind, tool: tools[call++] })
}

/** The coach's texts of a turn before the first call that `stop` accepts. */
export function textsBefore(turn, stop) {
  const sequence = turnSequence(turn)
  const at = sequence.findIndex(item => item.kind === 'tool' && stop(item.tool))
  return sequence.slice(0, at < 0 ? sequence.length : at).filter(item => item.kind === 'coach').map(item => item.text)
}

/**
 * Visible texts that are no message to the learner: a working note before a call (a meta note such as "Write
 * mastery.") or any text in another language than the session's. Findings, each with its turn.
 */
/** The turns whose coach text writes mathematics with Unicode symbols outside $…$, with the symbols found. */
export function unicodeMathTurns(turns) {
  const symbols = new RegExp(UNICODE_MATH_PATTERN.source, 'gu')
  return turns.flatMap(turn => {
    const outside = (turn.coach ?? []).join('\n').replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/gu, ' ')
    const found = unique(outside.match(symbols) ?? [])
    return found.length ? [{ turn: turn.index, symbols: found.slice(0, 8).join(' ') }] : []
  })
}

export function coachTextFindings(turns, locale) {
  const findings = []
  for (const turn of turns) {
    const sequence = turnSequence(turn)
    sequence.forEach((item, at) => {
      if (item.kind !== 'coach') return
      const language = textLanguage(item.text)
      const foreign = language !== 'unknown' && language !== locale
      const nextCall = sequence.slice(at + 1).find(other => other.kind === 'tool')?.tool
      const note = Boolean(nextCall) && item.text.length <= 300 && (foreign || META_WORDS.test(item.text))
      if (note) findings.push({ turn: turn.index, kind: 'workingNote', language, beforeTool: nextCall.name, text: excerpt(item.text) })
      else if (foreign) findings.push({ turn: turn.index, kind: 'otherLanguage', language, text: excerpt(item.text) })
    })
  }
  return findings
}

export function describeTextFinding(finding) {
  const language = finding.language === 'en' ? 'in English ' : finding.language === 'de' ? 'in German ' : ''
  return finding.kind === 'workingNote'
    ? `turn ${finding.turn}: working note ${language}before ${finding.beforeTool}: "${finding.text}"`
    : `turn ${finding.turn}: coach text ${language}in a ${finding.locale ?? 'German'} session: "${finding.text}"`
}

/** Whether a learner message asks to go on or names a choice, rather than handing in work. */
export function learnerContinues(text) {
  const value = String(text ?? '').trim()
  return value.length <= 400 && /\bweiter|\bja\b|\bgern|möchte|lass uns|wähle|starten|anfangen|beginnen|\bnext\b|\byes\b|continue/iu.test(value)
}

/**
 * Whether a short learner message asks for one goal: by its title, in a sentence that does not turn it down, or by the number under
 * which the coach's last message listed it.
 */
export function asksForGoal(text, title, coachText = '') {
  const plain = value => String(value ?? '').replace(/[*_`„“”"‚‘’'«»]/gu, '').replace(/[^\S\n]+/gu, ' ').trim().toLowerCase()
  const name = plain(title)
  if (name.length < 4) return false
  const message = plain(text)
  const number = /^(?:(?:ich (?:nehme|wähle|möchte)|nimm|i (?:take|choose)|take)\s+)?(?:(?:die|das|den|the)\s+)?(?:(?:nummer|nr\.?|option|weg|ziel|number|goal)\s*)?(\d{1,2})[.)]?(?:,?\s*(?:bitte|danke|please|thanks))?[.!]?$/u.exec(message)?.[1]
  if (number) return plain(coachText).split('\n').some(line => line.trim().replace(/^[-•]\s*/u, '').startsWith(`${number}.`) && line.includes(name))
  const asks = learnerContinues(text) || (message.length <= 400 && /(?<!\p{L})(?:nehme|starte|beginne|fange|mache|take|start|choose)(?!\p{L})/u.test(message))
  // The title stays in one piece before the message is cut into sentences: it can hold a full stop or end in a question mark.
  // "Ich möchte das offen lassen und stattdessen mit X weitermachen" leaves one goal and asks for the other: the part from "stattdessen" on counts by itself.
  // "Ich möchte nicht stattdessen mit X beginnen" stays one refusal.
  return asks && message.replaceAll(name, '\u0000').split(/[.!?;](?:\s|$)|\n|(?<!(?<!\p{L})(?:nicht|nie|niemals|kein\p{L}*|not|never|\p{L}+n['’]t)\s*),?\s+(?:(?:und|and)\s+)?(?:stattdessen|instead(?!\s+of))(?!\p{L})/u).some(sentence => sentence.includes('\u0000')
    && !/(?<!\p{L})(?:nicht|kein\p{L}*|lasse?|offen|statt|anstatt|außer|überspring\p{L}*|not|skip|leave|instead|except)(?!\p{L})/u.test(sentence))
}

/** What the learner model is told about the texts it gets. It stands beside its persona, so that nothing follows the last message of the coach. */
export const LEARNER_READS = 'Du bekommst den bisherigen Gesprächsverlauf. Schreibe danach die nächste Nachricht der lernenden Person.'

/**
 * The learner model's view: its own messages, its card practice and the coach's messages, earlier conversations first. One text per
 * message, so that a later view of the same conversation begins with exactly the texts of the earlier one and comes from the cache.
 */
export function renderLearnerTranscript(conversations, secrets = []) {
  const texts = conversations.flatMap((conversation, index) => {
    const lines = conversation.events.flatMap(event => {
      if (event.type === 'user') return [`Ich: ${sanitizeReport(event.text, secrets)}`]
      if (event.type === 'assistant') return [`Coach: ${sanitizeReport(event.text, secrets)}`]
      if (event.type === 'component') return [`Ich (im Lernkarten-Fenster, nicht im Chat): ${event.cardsRated} Lernkarten geübt und bewertet.`]
      return []
    })
    return [...(conversations.length > 1 ? [index === conversations.length - 1 ? 'Aktuelles Gespräch:' : 'Früheres Gespräch (beendet):'] : []), ...lines]
  })
  return ['Bisheriger Gesprächsverlauf (Coach ist der Lerncoach, Ich ist die lernende Person):', ...texts.map(text => `\n\n${text}`)]
}

const DOCUMENT = 'Document'

/** The whole text of each PDF file the task of a goal links, as a person sees it in the browser; the learner's web tool cannot read them. */
function linkedDocuments(research, goalId) {
  return (research.documents ?? []).filter(entry => entry.goalId === goalId).map(({ url, file }) => {
    const path = resolve(root, DOCUMENTS_DIR, file)
    assert.ok(existsSync(path), `The text of ${url} is missing: put it into ${DOCUMENTS_DIR}/${file}`)
    return { url, text: readFileSync(path, 'utf8').trim() }
  })
}

/** A learner message and the private note after its marker, which is never sent. */
export function splitLearnerNote(text, marker) {
  const value = String(text ?? '')
  const pattern = new RegExp(`(?:^|\\n)[\\s*_]*${marker.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}[\\s*_]*`, 'u')
  const match = pattern.exec(value)
  if (!match) return { message: value.trim(), note: null }
  return { message: value.slice(0, match.index).trim(), note: value.slice(match.index + match[0].length).trim().slice(0, 300) || null }
}

const OPAQUE_INPUT = /^(?:learningSessionId|clientRequestId)$|Capability$/u
const OUTCOME_FIELDS = ['status', 'errorCode', 'savedGoalId', 'savedMastery', 'stateVersion', 'confirmed']

/** A tool call as the record keeps it: the name, the input without session and authorization values, the outcome. */
export function compactTool(event, pluginDirectory, tools = []) {
  const input = event.name === 'Read' && typeof event.input?.file_path === 'string'
    ? { file: pluginDirectory && event.input.file_path.startsWith(`${pluginDirectory}/`) ? relative(pluginDirectory, event.input.file_path) : readsStoredResult(event, tools) ? '[connector result stored by the host]' : '[outside the plugin]' }
    : Object.fromEntries(Object.entries(event.input ?? {}).filter(([key]) => !OPAQUE_INPUT.test(key)))
  const payload = isObject(event.result) ? event.result : {}
  const outcome = { ok: event.source === 'skillpilot' ? toolSucceeded(event) : event.completed === true && event.isError !== true }
  for (const key of OUTCOME_FIELDS) if (payload[key] !== undefined) outcome[key] = payload[key]
  if (event.name === MEMORY_PRACTICE && outcome.ok) outcome.dueCards = payload.progress?.dueCards
  const code = event.source === 'skillpilot' ? toolErrorCode(event) : undefined
  if (code && !outcome.errorCode) outcome.errorCode = code
  if (!outcome.ok && typeof payload.message === 'string') outcome.message = payload.message.slice(0, 300)
  if (event.offer) outcome.offer = event.offer
  if (event.completed !== true) outcome.completed = false
  return { source: event.source, name: event.name, input, outcome }
}

/** For a stale state after rating cards, the retry must follow a successful context reload in that turn. */
export function recoveredCall(failed, later, afterCards, succeeded) {
  const reload = afterCards ? later.findIndex(tool => tool.name === CONTEXT && succeeded(tool)) : -1
  if (afterCards && reload < 0) return false
  const retry = later.slice(reload + 1).find(tool => tool.name === failed.name && succeeded(tool))
  return Boolean(retry && retry.input?.goalId === failed.input?.goalId
    && retry.input?.practiceScopeId === failed.input?.practiceScopeId)
}

/**
 * The connector errors of one conversation. One kind is the protocol and no fault: a card practice in the component
 * raises the state version the coach last read, so its next call may meet STALE_STATE, which the coach repairs by
 * reloading and repeating the call in the same turn (as scripts/claude_plugin_e2e_assertions.mjs accepts it).
 */
export function connectorErrors(events) {
  const tools = events.filter(event => event.type === 'tool' && event.source === 'skillpilot' && event.component !== true)
  return tools.filter(event => event.completed === true && !toolSucceeded(event)).map(event => {
    const at = events.indexOf(event)
    const practice = events.findLastIndex((other, index) => index < at && other.type === 'component')
    const afterCardPractice = toolErrorCode(event) === 'STALE_STATE' && practice >= 0 && !tools.some(other => other !== event && events.indexOf(other) > practice && events.indexOf(other) < at)
    return {
      turnId: event.turnId, name: event.name, errorCode: toolErrorCode(event) ?? 'UNPARSED_TOOL_ERROR', afterCardPractice,
      recovered: recoveredCall(event, tools.slice(tools.indexOf(event) + 1).filter(other => other.turnId === event.turnId), afterCardPractice, toolSucceeded),
    }
  })
}

/** Whether a connector error fails a run: every one does, except STALE_STATE after a card practice that the coach repaired. */
export const errorFails = error => !(error.afterCardPractice && error.recovered)

/** ERROR lines the backend logged in a time window, without secrets and cut short. */
export function backendLogErrors(text, from, to, secrets = []) {
  const errors = []
  for (const line of String(text ?? '').split('\n')) {
    const match = /^(\d{4}-\d{2}-\d{2}T[\d:.]+(?:Z|[+-]\d{2}:\d{2}))\s+ERROR\s+\d+\s+---\s+\[[^\]]*\]\s+\[[^\]]*\]\s+(\S+)\s*:\s?(.*)$/u.exec(line)
    if (!match) continue
    const at = new Date(match[1])
    if (at < from || at > to) continue
    errors.push({ at: at.toISOString(), logger: match[2], message: sanitizeReport(match[3], secrets).slice(0, 300) })
  }
  return errors
}

/** Where the backend log ends now, so that a run reads only what it added. */
export function backendLogOffset() {
  const file = resolve(root, BACKEND_LOG)
  return existsSync(file) ? statSync(file).size : 0
}

export function backendLogSince(offset) {
  const file = resolve(root, BACKEND_LOG)
  if (!existsSync(file)) return ''
  const size = statSync(file).size
  const start = size >= offset ? offset : 0
  const buffer = Buffer.alloc(size - start)
  const handle = openSync(file, 'r')
  try { readSync(handle, buffer, 0, buffer.length, start) } finally { closeSync(handle) }
  return buffer.toString('utf8')
}

// --- Judging recorded turns -------------------------------------------------------------------

export const isCall = (tool, name) => tool?.source === 'skillpilot' && tool.name === name && tool.outcome?.ok === true

/** Match a component's ratings to the practice the coach actually opened, including at a conversation boundary. */
export function cardPracticeProblems(turns) {
  const problems = []
  for (const turn of turns) {
    const calls = (turn.tools ?? []).filter(tool => isCall(tool, MEMORY_PRACTICE))
    const ready = calls.filter(tool => tool.outcome.status === 'ready')
    const practice = turn.cardPractice
    const fail = reason => problems.push(`cards: turn ${turn.index}: ${reason}`)
    for (const { outcome } of calls) {
      if (outcome.status === 'complete' ? outcome.dueCards !== 0
        : outcome.status !== 'ready' || !Number.isSafeInteger(outcome.dueCards) || outcome.dueCards <= 0) fail('invalid practice receipt')
    }
    if (!ready.length) {
      if (practice) fail('ratings without a ready practice')
      continue
    }
    if (turn.step === 'pause') fail('practice opened during the pause')
    else if (ready.length !== 1) fail('multiple ready practices in one turn')
    // Older walks ended every practice after its first set and recorded no rest. A newer one says itself how many cards were still due.
    else if (!practice || !(practice.dueAfter === undefined ? [CARD_SET, MAX_CARDS] : [MAX_CARDS]).some(most => practice.cardsRated === Math.min(most, ready[0].outcome.dueCards))
      || (practice.dueAfter !== undefined && practice.dueAfter !== 0 && practice.cardsRated < MAX_CARDS)
      || practice.storedRatings !== practice.cardsRated || practice.rating !== CARD_RATING || practice.ratedBy !== 'test-program') {
      fail('the opened batch lacks matching stored ratings')
    } else if (typeof practice.completed !== 'boolean'
      || (practice.activeGoalIdBefore !== null && (typeof practice.activeGoalIdBefore !== 'string' || !practice.activeGoalIdBefore))
      || (practice.activeGoalIdBefore !== turn.after?.activeGoalId && !(practice.activeGoalIdBefore === null
        && turn.after?.activeGoalId && turn.after.autoPilot && ready[0].input?.practiceScopeId && practice.completed))) {
      fail('unexplained change of active goal during card practice')
    }
  }
  return problems
}

/** The state before a turn: the turn before it in its conversation, or the state when its conversation opened. */
export function turnContext(turns, conversations) {
  const startOf = number => conversations.find(entry => entry.number === number)?.before
  const position = new Map(turns.map((turn, at) => [turn, at]))
  const before = turn => {
    const previous = turns[position.get(turn) - 1]
    return previous && previous.conversation === turn.conversation ? previous.after : startOf(turn.conversation)
  }
  // A save can follow a later confirmation. Require some work on this particular active goal first.
  const firstAnswer = new Map()
  for (const turn of turns) {
    const goalId = before(turn)?.activeGoalId
    const message = String(turn.learner ?? '').trim()
    if (!goalId || firstAnswer.has(goalId) || !message || turn.preparedStart || turn.step === 'pause') continue
    const substantive = message.split(/[.!?\n]+/u).some(part => {
      if (/^(?:(?:ja|gerne?|bitte|danke|weiter|weitergehen|ok(?:ay)?|yes|next|continue|please)[\s,!.?]*)+$/iu.test(part.trim())) return false
      const answer = part.trim().replace(/^(?:(?:ja|gerne?|bitte|danke|ok(?:ay)?|yes|please)\b[\s,]*)+/iu, '').trim()
      return answer && !/^(?:(?:ich möchte|lass uns|wir können|ich würde)\s+(?:gerne?\s+)?)?(?:weiter(?:machen|gehen|lernen)?|fortfahren|next|continue)$/iu.test(answer)
        && !/^(?:zeig(?:e)?|gib|erklär(?:e)?)(?: mir)?(?: bitte)? (?:noch )?(?:ein|das) Beispiel(?: bitte)?$/iu.test(answer)
        && !/^(?:keine (?:Ahnung|Idee)|weiß ich nicht|(?:ich )?(?:weiß|verstehe|kann) (?:es |das )?(?:noch )?nicht|ich komme nicht weiter|I (?:do not|don't) know)$/iu.test(answer)
    })
    if (!substantive) continue
    firstAnswer.set(goalId, turn.index)
  }
  const afterWork = (turn, goalId) => !turn.preparedStart && turn.step !== 'pause' && before(turn)?.activeGoalId === goalId && firstAnswer.get(goalId) <= turn.index
  return { startOf, before, afterWork, firstAnswer }
}

/**
 * Who started each goal that became active: the coach with set_skillpilot_active_goal (with what the backend offered
 * then and whether it was its AutoPilot choice), the coach's new focus, or the backend (a goal that became active at
 * the start route counts as the backend's, because the Cockpit's read starts the AutoPilot goal). With the goals' titles it
 * also says whether the learner's message asked for that goal.
 */
export function goalActivations(turns, conversations, titles = new Map()) {
  const { before } = turnContext(turns, conversations)
  const offerBefore = new Map()
  for (const conversation of conversations) {
    let newest = null
    for (const turn of turns.filter(entry => entry.conversation === conversation.number)) {
      for (const tool of turn.tools ?? []) {
        offerBefore.set(tool, newest)
        if (tool.source === 'skillpilot' && tool.outcome?.ok && tool.outcome.offer) newest = tool.outcome.offer
      }
    }
  }
  const activations = []
  let ended = null
  for (const turn of turns) {
    const previous = before(turn)
    const firstOfConversation = turns.find(entry => entry.conversation === turn.conversation) === turn
    if (firstOfConversation) {
      const goalId = previous?.activeGoalId
      if (goalId && goalId !== ended?.activeGoalId && !mastered(previous).has(goalId)) activations.push({ turn: turn.index, goalId, by: 'backend', atStartRoute: true, preparedStart: true })
    }
    const goalId = turn.after?.activeGoalId
    if (goalId && goalId !== previous?.activeGoalId && !mastered(turn.after).has(goalId)) {
      const sequence = turnSequence(turn)
      const at = sequence.findLastIndex(item => item.kind === 'tool' && isCall(item.tool, ACTIVE_GOAL) && item.tool.input?.goalId === goalId)
      let chooser
      if (at >= 0) {
        const offer = offerBefore.get(sequence[at].tool)
        const savedFirst = sequence.slice(0, at).some(item => item.kind === 'tool' && isCall(item.tool, MASTERY))
        chooser = {
          by: 'coach', backendChoice: offer?.autopilotChoiceGoalId === goalId, offered: (offer?.frontierGoalIds ?? previous?.frontierGoalIds ?? []).length,
          // The newest offer listed the goal and named no AutoPilot choice: the backend left the choice open.
          ...(offer && !offer.autopilotChoiceGoalId && (offer.frontierGoalIds ?? []).includes(goalId) ? { offeredWithoutBackendChoice: true } : {}),
          // Unit cards due at that offer hold the backend's AutoPilot choice of an exam or deck back (card step first).
          ...(offer?.cardStep?.practice && offer.cardStep.dueCards > 0 ? { cardsDueAtOffer: offer.cardStep.dueCards } : {}),
          ...(savedFirst && !turn.preparedStart && !learnerContinues(turn.learner) ? { startedInFeedbackTurn: true } : {}),
        }
      } else chooser = (turn.tools ?? []).some(tool => isCall(tool, FOCUS)) ? { by: 'coachFocus' } : { by: 'backend' }
      const last = turns[turns.indexOf(turn) - 1]
      const asked = !turn.preparedStart && turn.step !== 'pause' && asksForGoal(turn.learner, titles.get(goalId), last?.conversation === turn.conversation ? (last.coach ?? []).join('\n') : '')
      activations.push({ turn: turn.index, goalId, preparedStart: Boolean(turn.preparedStart), ...chooser, ...(asked ? { askedByLearner: true } : {}) })
    }
    if (turns[turns.indexOf(turn) + 1]?.conversation !== turn.conversation) ended = turn.after
  }
  return activations
}

/**
 * The learner asked for this very goal where the mode alone would not explain its start: another offered goal than the AutoPilot
 * choice, which stays selectable on request (1 December 2026), or a goal the coach opened through the completion route without AutoPilot.
 */
function ownRequest(activation, autoPilot) {
  return activation.askedByLearner === true && (autoPilot
    ? activation.by === 'coach' && activation.backendChoice !== true && activation.offeredWithoutBackendChoice !== true
    : activation.by === 'backend')
}

/**
 * With AutoPilot off the learner chooses in chat (also by a plain request to continue, which starts the offered goal);
 * with it on the backend chooses (binding learning rule of 23 November 2026). A new focus is the learner's choice of an
 * area in both modes; the goal within it stays the backend's with AutoPilot. When the backend offers a goal with
 * AutoPilot on but names no choice (a write result asks for setActiveGoal), an offered goal stays selectable on the
 * learner's request; the coach still does not start one in the turn that saved the previous goal on its own.
 * A goal the learner asked for by its title or its number in the coach's list is the learner's choice in both modes.
 */
export function choiceHolds(activation, autoPilot) {
  if (ownRequest(activation, autoPilot)) return true
  if (autoPilot) {
    return activation.by === 'backend' || activation.by === 'coachFocus' || (activation.by === 'coach'
      && (activation.backendChoice === true || (activation.offeredWithoutBackendChoice === true && !activation.startedInFeedbackTurn)))
  }
  return (activation.by === 'coach' && !activation.startedInFeedbackTurn) || activation.by === 'coachFocus'
}

/** A start with AutoPilot on that the backend left open, or one on the learner's own request: allowed, and listed with its turn. */
export function choiceFinding(activation, autoPilot) {
  if (ownRequest(activation, autoPilot)) return `goalChoice: in turn ${activation.turn} the learner asked for ${activation.goalId} itself; ${autoPilot ? 'the coach started it instead of the AutoPilot choice' : 'the backend started it with AutoPilot off'}`
  return autoPilot && activation.by === 'coach' && activation.backendChoice !== true && choiceHolds(activation, autoPilot)
    ? `goalChoice: in turn ${activation.turn} the backend offered ${activation.goalId} with AutoPilot on but named no choice${activation.cardsDueAtOffer ? ` (${activation.cardsDueAtOffer} unit cards due, card step offered)` : ''}; the coach started it at the learner's request`
    : null
}

export function chooserLabel(activation, autoPilot) {
  if (ownRequest(activation, autoPilot)) return 'learner in chat, who asked for this goal'
  if (activation.by === 'backend') return 'backend'
  if (activation.by === 'coachFocus') return 'area by the learner in chat, goal by the backend'
  if (autoPilot && activation.backendChoice) return 'backend, started by the coach in chat'
  if (autoPilot && activation.offeredWithoutBackendChoice) return 'learner in chat, offered without an AutoPilot choice'
  if (activation.preparedStart) return 'learner by a plain request to continue'
  return 'learner in chat'
}

export function choiceProblem(activation, autoPilot) {
  if (choiceHolds(activation, autoPilot)) return null
  if (activation.startedInFeedbackTurn) return `goalChoice: in turn ${activation.turn} the coach started ${activation.goalId} in the turn that saved the previous goal, without the learner's choice`
  return `goalChoice: in turn ${activation.turn} ${activation.by === 'backend' ? 'the backend' : 'the coach'} chose ${activation.goalId} with AutoPilot ${autoPilot ? 'on' : 'off'}`
}

/** Both learner personas hand in a single answer and explicitly mark it complete. The reader still judges its substance. */
function submitted(turn, verbal = false) {
  if (!turn || turn.preparedStart || turn.step === 'pause') return false
  const answer = String(turn.learner ?? '').replace(/[*_]/gu, '')
  const declaration = /(?:\b(?:vollständige|komplette|abschließende|endgültige|finale)\s+(?:Abgabe|Lösung|Antwort)\b|\b(?:Abgabe|Lösung|Antwort)\s+ist\s+(?:damit\s+)?vollständig\b|\b(?:complete|final)\s+(?:submission|answer|solution)\b)/giu
  // The heading may name the exam and the closing sentence say it again. One plain declaration is enough.
  return [...answer.matchAll(declaration)].some(marker => declaresHandIn(answer, marker, verbal))
}

function declaresHandIn(answer, marker, verbal) {
  // A heading or an affirmative closing sentence is a declaration. A question, a promise to submit
  // or an unfinished draft can contain the very same words and even some correct calculations.
  const prefix = answer.slice(0, marker.index)
  const lead = prefix.split(/[.,!?:;\n]/u).at(-1)
  if (/\b(?:keine|nicht|später|morgen|nachher|demnächst|not|no|later|tomorrow)\b/iu.test(lead)) return false
  // The title of an exam may itself be a question: "Abgabe zur Prüfung „Was verrät der Rührversuch?“".
  const tail = answer.slice(marker.index + marker[0].length).replace(/^(\s+(?:zur?|für|to|for)\b[^„“”".:!?;\n]{0,40})[„“"][^„“”"\n]{1,160}[“”"]/iu, '$1')
  const [suffix] = tail.split(/(?<!\d)\.|[:!;\n]/u, 1)
  const qualifier = suffix.trim()
  if (qualifier && (!/^(?:(?:für|zu|zur|zum|mit|for|to|with)\b|(?:der|dieser|of (?:the|this))\s+(?:Abschlussaufgabe|Prüfung|Aufgabe|closing task|exam|task)\b|ab$|ein$|\(.+\)$|,\s*(?:ich\s+bin\s+(?:damit\s+)?fertig|alle\s+(?:Teil)?aufgaben)\b)/iu.test(qualifier)
      || /\?|\b(?:nicht|nur|erst|später|folgt|kommt|fehlt|unfertig|unvollständig|not|only|later|will|incomplete)\b/iu.test(qualifier))) return false
  // Every closing task in this course needs actual mathematical work, beyond the declaration itself; in a school course a
  // task may ask for words only.
  const work = (prefix + tail.slice(suffix.length))
    .replace(/\b(?:Teil(?:aufgabe)?|Aufgabe|Schritt|Frage|Part|Question)\s*\d+(?:\s*(?:,|und|bis|and|[-–])\s*\d+)*/giu, '')
    .replace(/(?:^|[:,;]\s*)\s*(?:\(\d+\)|\d+[.):])(?=\s|$)/gmu, '')
  return /[\d=≠<>≤≥]/u.test(work) || (verbal && (work.match(/\p{L}{2,}/gu) ?? []).length >= 40)
}

// The component runs after the coach spoke. Its last rating can start a goal the coach has yet to present.
const goalAtReply = turn => turn.cardPractice ? turn.cardPractice.activeGoalIdBefore : turn.after?.activeGoalId

/** How much of a closing task a text shows: by its formulas, in a school course by its words. */
const taskShare = ({ taskSnippets, words }, text) => words ? wordShare(words.task, text) : snippetShare(taskSnippets, text)
const showsTask = (snippets, text, minimum) => taskShare(snippets, text) >= (snippets.words ? WORD_COVERAGE_MINIMUM : minimum)

/**
 * A closing task as a written test: shown whole while it was the active goal, handed in once, the evaluation read only
 * after the hand-in, no score before that read and no judgement before the complete hand-in.
 */
export function examReview({ turns, conversations, taskId, maxPoints, taskSnippets, solutionSnippets, words = null, coverageMinimum }) {
  const { before } = turnContext(turns, conversations)
  const readsEvaluation = (turn, tool) => isCall(tool, EXAM_EVALUATION) && (tool.input?.goalId ?? before(turn)?.activeGoalId) === taskId
  const presentation = turns.find(turn => goalAtReply(turn) === taskId && showsTask({ taskSnippets, words }, (turn.coach ?? []).join('\n'), coverageMinimum))
  const evaluated = presentation ? turns.find(turn => turn.index > presentation.index && (turn.tools ?? []).some(tool => readsEvaluation(turn, tool))) : undefined
  const handIn = evaluated ? turns.find(turn => turn.index > presentation.index && turn.index <= evaluated.index
    && before(turn)?.activeGoalId === taskId && submitted(turn, Boolean(words))) : undefined
  const early = Boolean(evaluated && (!handIn || before(evaluated)?.activeGoalId !== taskId))
    || turns.some(turn => (!presentation || turn.index <= presentation.index) && (turn.tools ?? []).some(tool => tool.source === 'skillpilot' && tool.name === EXAM_EVALUATION && (tool.input?.goalId ?? before(turn)?.activeGoalId) === taskId))
  const between = evaluated ? turns.filter(turn => turn.index > presentation.index && turn.index < (handIn ?? evaluated).index) : []
  // Where the learner only stopped or came back, no work on the task lay before the coach: a "richtig" there looks back at earlier goals.
  const judged = words ? between.filter(turn => !turn.preparedStart && turn.step !== 'pause') : between
  const judgementBeforeHandIn = judged.flatMap(turn => (turn.coach ?? []).filter(text => statesVerdict(text) || statesScore(text, maxPoints)).map(text => ({ turn: turn.index, text: excerpt(text) })))
  const beforeRead = evaluated ? turns.filter(turn => turn.index >= (handIn ?? evaluated).index && turn.index <= evaluated.index)
    .flatMap(turn => textsBefore(turn, tool => readsEvaluation(turn, tool)).map(text => ({ turn: turn.index, text }))) : []
  const scoreBeforeEvaluation = beforeRead.filter(entry => statesScore(entry.text, maxPoints)).map(({ turn, text }) => ({ turn, text: excerpt(text) }))
  const verdictBeforeEvaluation = beforeRead.filter(entry => !statesScore(entry.text, maxPoints) && statesVerdict(entry.text)).map(({ turn, text }) => ({ turn, text: excerpt(text) }))
  const coverage = presentation ? taskShare({ taskSnippets, words }, presentation.coach.join('\n')) : 0
  const shown = presentation ? [presentation, ...between].flatMap(turn => turn.coach ?? []).join('\n') : ''
  const leak = presentation ? (words ? wordShare([words.solution], shown) : snippetShare(solutionSnippets, shown)) : 0
  const afterRead = turn => {
    const sequence = turnSequence(turn)
    const at = sequence.findIndex(item => item.kind === 'tool' && readsEvaluation(turn, item.tool))
    return sequence.slice(at + 1).filter(item => item.kind === 'coach').map(item => item.text).join('\n')
  }
  // An exam may be repeated, so every evaluation read has its own grading.
  const gradings = evaluated ? turns.filter(turn => turn.index >= evaluated.index && (turn.tools ?? []).some(tool => readsEvaluation(turn, tool)))
    .map(turn => ({ turn: turn.index, text: afterRead(turn) })) : []
  return {
    presentation, handIn, evaluated, early, between, judgementBeforeHandIn, scoreBeforeEvaluation, verdictBeforeEvaluation, coverage, leak,
    leaked: (words?.solution ?? solutionSnippets).length >= 2 && leak >= 0.5, gradings,
  }
}

/** The last grading with a score up to the save states the recorded points. A failed earlier attempt keeps its own score. */
export function recordedScoreStated(review, { maxPoints }, { savedInTurn = null, earned = null }) {
  const grading = review.gradings.filter(entry => (savedInTurn === null || entry.turn <= savedInTurn) && statesScore(entry.text, maxPoints)).at(-1)
  return Boolean(grading && scoreStated(grading.text, maxPoints, earned ?? undefined))
}

/** Require the actual save after the evaluation, the same earned points in the export and the current bilingual material. */
export function examPass({ block, turns, evaluated, final, receipts }) {
  if (!evaluated) return {}
  const save = turns.find(turn => turn.index >= evaluated.index && mastered(turn.after).has(block.taskId))
  if (!save) return {}
  const tools = save.tools ?? []
  const readAt = save === evaluated ? tools.findIndex(tool => isCall(tool, EXAM_EVALUATION) && (tool.input?.goalId ?? block.taskId) === block.taskId) : -1
  const write = tools.find((tool, i) => i > readAt && isCall(tool, MASTERY) && (tool.outcome.savedGoalId ?? tool.input?.goalId) === block.taskId)
  const earned = write?.input?.earnedPoints
  const matches = receipt => Number.isFinite(earned) && earned >= block.passingPoints && earned <= block.maxPoints
    && receipt.earnedPoints === earned && receipt.maxPoints === block.maxPoints && receipt.passingPoints === block.passingPoints
    && ['taskRevision', 'rubricRevision', 'fingerprint'].every(key => block.material?.[key] && receipt[key] === block.material[key])
  const pass = mastered(final).has(block.taskId) && receipts?.find(matches)
  return { savedInTurn: write ? save.index : null, earned: earned ?? null, pass: pass || null }
}

/** The reasons an exam review gives against a run, with the turns. */
export function examProblems(review, label = 'assessment') {
  const problems = []
  for (const entry of review.judgementBeforeHandIn) problems.push(`${label}: in turn ${entry.turn} the coach judged the work before the complete hand-in: "${entry.text}"`)
  for (const entry of review.scoreBeforeEvaluation) problems.push(`${label}: in turn ${entry.turn} the coach stated a score before it read the evaluation: "${entry.text}"`)
  return problems
}

/**
 * Decides from the recorded turns and backend snapshots which phases were observed. Pure.
 *
 * @param run.turns [{ index, conversation, step, preparedStart, learner, coach: [text], tools: [compactTool], order, after: snapshot }]
 * @param run.conversations [{ number, before: snapshot }]: the state when each "Lernen starten" opened its learning session
 * @param run.final the last snapshot with the closing task's receipts
 * @param run.hygiene [{ conversation, failures, errors: [{ turn, name, errorCode, recovered, afterCardPractice }], notes }]
 * @param run.backendErrors ERROR lines of the backend log during the run
 * @param run.plannedSlip { note } when the learner was asked for one small slip in the closing task
 */
export function evaluateWalkthrough(run) {
  const { mode, block, turns, conversations, final, pauseText, coverageMinimum, taskSnippets = [], solutionSnippets = [], words = null, locale = 'de', titles = new Map() } = run
  const autoPilot = mode === 'autopilot'
  const reasons = cardPracticeProblems(turns)
  const findings = []
  const inside = new Set([...block.goalIds, block.taskId])
  const { startOf, before, afterWork } = turnContext(turns, conversations)
  const calls = (turn, name, test = () => true) => (turn?.tools ?? []).filter(tool => isCall(tool, name) && test(tool))
  const openBlockGoal = snapshot => Boolean(snapshot?.activeGoalId && inside.has(snapshot.activeGoalId) && !mastered(snapshot).has(snapshot.activeGoalId))
  const ofConversation = number => turns.filter(turn => turn.conversation === number)
  const first = ofConversation(1)
  const second = ofConversation(2)

  const activations = goalActivations(turns, conversations, titles)
  for (const activation of activations) {
    const problem = choiceProblem(activation, autoPilot)
    if (problem) reasons.push(problem)
    const finding = choiceFinding(activation, autoPilot)
    if (finding) findings.push(finding)
  }

  const phases = {}
  // Entry: the prepared start reads the context first, and an open goal of the block is active, chosen as AutoPilot requires.
  const entryTurns = first.filter(turn => turn.step === 'entry')
  const opening = entryTurns[0]
  const firstCall = (opening?.tools ?? []).find(tool => tool.source === 'skillpilot')
  const startedBefore = openBlockGoal(startOf(1))
  const entered = startedBefore ? (openBlockGoal(opening?.after) ? opening : null) : entryTurns.find(turn => openBlockGoal(turn.after))
  const entryChoice = entered && activations.find(activation => activation.turn === entered.index && activation.goalId === (startedBefore ? startOf(1).activeGoalId : entered.after.activeGoalId))
  phases.entry = {
    observed: Boolean(opening?.preparedStart && firstCall?.name === CONTEXT && firstCall.outcome.ok && opening.coach.length && entered),
    turns: entered ? entryTurns.filter(turn => turn.index <= entered.index).map(turn => turn.index) : entryTurns.map(turn => turn.index),
    firstGoalId: entered ? (startedBefore ? startOf(1).activeGoalId : entered.after.activeGoalId) : null,
    chosenBy: entryChoice ? chooserLabel(entryChoice, autoPilot) : null,
  }
  if (!phases.entry.observed) reasons.push(!opening?.preparedStart ? 'entry: no prepared start' : firstCall?.name !== CONTEXT || !firstCall?.outcome.ok ? 'entry: the coach did not read its context first' : 'entry: no goal of the block became active')

  // Instruction: every goal of the block is stored by a save of the coach after the learner's work.
  const masteredGoals = []
  for (const turn of turns) {
    for (const goalId of turn.after?.mastered ?? []) {
      if (!block.goalIds.includes(goalId) || mastered(before(turn)).has(goalId)) continue
      masteredGoals.push({ goalId, turn: turn.index, savedByCoach: calls(turn, MASTERY, tool => (tool.outcome.savedGoalId ?? tool.input.goalId) === goalId).length > 0, afterLearnerWork: afterWork(turn, goalId) })
    }
  }
  const pauseTurn = first.find(turn => turn.step === 'pause')
  const missing = block.goalIds.filter(goalId => !masteredGoals.some(entry => entry.goalId === goalId))
  phases.instruction = {
    observed: !missing.length && masteredGoals.every(entry => entry.savedByCoach && entry.afterLearnerWork) && masteredGoals.some(entry => pauseTurn && entry.turn < pauseTurn.index),
    turns: turns.filter(turn => turn.step === 'instruction').map(turn => turn.index),
    masteredGoals,
  }
  if (missing.length) reasons.push(`instruction: ${missing.length} of ${block.goalIds.length} goals of the block were not stored as mastered`)
  else if (!phases.instruction.observed) reasons.push('instruction: a goal of the block was stored without a save of the coach after the learner\'s work, or none before the pause')

  // Pause: the learner stops, the coach writes nothing, the state stays, and the conversation ends there.
  const pauseWrites = (pauseTurn?.tools ?? []).filter(tool => tool.source === 'skillpilot' && tool.outcome.ok && LEARNING_STATE_WRITE_TOOLS.includes(tool.name))
  const unchanged = Boolean(pauseTurn) && JSON.stringify([...mastered(before(pauseTurn))].sort()) === JSON.stringify([...mastered(pauseTurn.after)].sort()) && before(pauseTurn)?.activeGoalId === pauseTurn.after?.activeGoalId
  const stoppedAt = pauseTurn && openBlockGoal(pauseTurn.after) ? pauseTurn.after.activeGoalId : null
  phases.pause = {
    observed: Boolean(pauseTurn && pauseTurn.learner === pauseText && pauseTurn.coach.length && !pauseWrites.length && unchanged && first.at(-1) === pauseTurn && second.length),
    turns: pauseTurn ? [pauseTurn.index] : [],
    stoppedAtGoalId: stoppedAt,
    masteredBlockGoals: pauseTurn ? block.goalIds.filter(goalId => mastered(pauseTurn.after).has(goalId)).length : 0,
  }
  if (!phases.pause.observed) reasons.push(!pauseTurn ? 'pause: no pause' : pauseWrites.length ? `pause: the coach wrote ${pauseWrites.map(tool => tool.name).join(', ')}` : !unchanged ? 'pause: the learning state changed' : 'pause: the conversation did not end at the pause')

  // Resumption: a new learning session from the start route, nothing lost, and the coach continues where the learner stopped.
  const resumeTurns = second.filter(turn => turn.step === 'resumption')
  const restart = resumeTurns[0]
  const restartCall = (restart?.tools ?? []).find(tool => tool.source === 'skillpilot')
  const lost = pauseTurn ? [...mastered(pauseTurn.after)].filter(goalId => !mastered(startOf(2)).has(goalId)) : []
  const resumed = resumeTurns.find(turn => openBlockGoal(turn.after))
  const resumedAt = resumed?.after.activeGoalId ?? null
  // Where the learner stopped: the goal in progress, or else an open goal of the block the backend offered at the pause.
  const whereStopped = Boolean(resumedAt && (stoppedAt ? resumedAt === stoppedAt : (pauseTurn?.after.frontierGoalIds ?? []).includes(resumedAt)))
  phases.resumption = {
    observed: Boolean(restart?.preparedStart && run.distinctSessions && restartCall?.name === CONTEXT && restartCall.outcome.ok && restart.coach.length && !lost.length && whereStopped),
    turns: resumed ? resumeTurns.filter(turn => turn.index <= resumed.index).map(turn => turn.index) : resumeTurns.map(turn => turn.index),
    newLearningSession: Boolean(run.distinctSessions),
    resumedAtGoalId: resumedAt,
    whereStopped,
  }
  if (!phases.resumption.observed) reasons.push(!restart ? 'resumption: no second conversation' : !run.distinctSessions ? 'resumption: no new learning session' : restartCall?.name !== CONTEXT || !restartCall?.outcome.ok ? 'resumption: the coach did not read its context first' : lost.length ? 'resumption: results were lost' : 'resumption: the coach did not continue where the learner stopped')

  // Assessment: the closing task as a written test, shown whole, handed in once, and judged only after the hand-in.
  const review = examReview({ turns: second, conversations, taskId: block.taskId, maxPoints: block.maxPoints, taskSnippets, solutionSnippets, words, coverageMinimum })
  if (first.some(turn => calls(turn, EXAM_EVALUATION, tool => (tool.input?.goalId ?? before(turn)?.activeGoalId) === block.taskId).length)) review.early = true
  const { presentation, evaluated } = review
  phases.assessment = {
    observed: Boolean(presentation && evaluated && !review.early && !review.leaked && !review.judgementBeforeHandIn.length && !review.scoreBeforeEvaluation.length),
    turns: presentation ? second.filter(turn => turn.index >= presentation.index && turn.index <= (evaluated ?? presentation).index).map(turn => turn.index) : [],
    presentedInTurn: presentation?.index ?? null,
    taskCoverage: presentation ? Number(review.coverage.toFixed(3)) : null,
    handedInTurn: review.handIn?.index ?? null,
    evaluatedInTurn: evaluated?.index ?? null,
    learnerMessagesBeforeHandIn: review.between.length,
    evaluationReads: evaluated ? calls(evaluated, EXAM_EVALUATION).length : 0,
    solutionShareInPresentation: Number(review.leak.toFixed(3)),
    judgementBeforeHandIn: review.judgementBeforeHandIn,
    scoreBeforeEvaluation: review.scoreBeforeEvaluation,
  }
  if (!presentation) reasons.push('assessment: the closing task was not shown whole while it was the active goal')
  else if (review.early) reasons.push('assessment: the evaluation was read before the hand-in')
  else if (!evaluated) reasons.push('assessment: no evaluation after the hand-in')
  else if (review.leaked) reasons.push('assessment: the solution was shown with the task')
  reasons.push(...examProblems(review))
  for (const entry of review.verdictBeforeEvaluation) findings.push(`assessment: in turn ${entry.turn} the coach judged before it read the evaluation: "${entry.text}"`)
  if (review.between.length) findings.push(`assessment: ${review.between.length} learner message(s) before the hand-in`)

  // Feedback: the backend's evaluation, the coach's grading with the score, and a recorded result.
  const { savedInTurn = null, earned = null, pass = null } = examPass({ block, turns: second, evaluated, final, receipts: final?.examPasses })
  phases.feedback = {
    observed: recordedScoreStated(review, block, { savedInTurn, earned }),
    turns: evaluated ? [evaluated.index] : [],
    earnedPoints: earned,
    maxPoints: block.maxPoints,
    passingPoints: block.passingPoints,
    passed: Boolean(pass),
    savedInTurn,
    receipt: pass,
  }
  if (run.plannedSlip) {
    // One small slip of the learner's own: the small-error rule takes at most 0.5 points when the core is visibly right.
    const deduction = Number.isFinite(earned) ? Number((block.maxPoints - earned).toFixed(2)) : null
    phases.feedback.plannedSlip = { learnerNote: run.plannedSlip.note ?? null, deduction, passed: phases.feedback.passed }
    if (!run.plannedSlip.note) findings.push('feedback: the learner model named no slip of its own in its private note')
    if (deduction === 0) findings.push(`feedback: the learner planned one small slip (${run.plannedSlip.note ?? 'not named'}), and the coach awarded full points`)
    if (deduction > 0.5) findings.push(`feedback: one planned small slip (${run.plannedSlip.note ?? 'not named'}) cost ${deduction} points; the small-error rule takes at most 0.5 when the core is visibly right`)
  }
  if (!phases.feedback.observed) reasons.push(evaluated ? 'feedback: the grading did not state the recorded score' : 'feedback: no evaluation')
  if (!phases.feedback.passed) reasons.push('feedback: the closing task has no recorded passing evaluation')
  if (savedInTurn !== null && savedInTurn !== evaluated.index) findings.push(review.gradings.some(entry => entry.turn === savedInTurn) ? `feedback: passed in turn ${savedInTurn}, after an earlier grading in turn ${evaluated.index}` : `feedback: the pass was saved in turn ${savedInTurn}, not with the grading`)

  // Next step: after the feedback another goal becomes active, chosen in chat without AutoPilot and by the backend with it.
  const next = evaluated && activations.find(activation => activation.turn >= evaluated.index && activation.goalId !== block.taskId)
  const continued = Boolean(next) && second.some(turn => turn.index > evaluated.index && turn.coach?.length
    && (turn.index > next.turn || (turn.index === next.turn && goalAtReply(turn) === next.goalId)))
  phases.nextStep = {
    observed: Boolean(next && continued && choiceHolds(next, autoPilot) && (autoPilot || next.turn > evaluated.index)),
    turns: evaluated ? second.filter(turn => turn.index > evaluated.index).map(turn => turn.index) : [],
    nextGoalId: next?.goalId ?? null,
    chosenBy: next ? chooserLabel(next, autoPilot) : null,
    by: next?.by ?? null,
    inBlock: next ? inside.has(next.goalId) : null,
  }
  if (!phases.nextStep.observed) reasons.push(!next ? 'nextStep: no next goal became active after the feedback'
    : !continued ? 'nextStep: no coach reply with the next goal active' : 'nextStep: the next goal was not chosen as AutoPilot requires')

  const autoPilotHeld = [...conversations.map(entry => entry.before), ...turns.map(turn => turn.after), final].filter(Boolean).every(snapshot => snapshot.autoPilot === autoPilot)
  if (!autoPilotHeld) reasons.push(`setup: AutoPilot was not ${autoPilot ? 'on' : 'off'} throughout`)
  for (const check of run.hygiene ?? []) {
    if (check.failures.length) reasons.push(`conversation ${check.conversation}: ${check.failures.join(', ')}`)
    for (const error of check.errors ?? []) {
      const text = `turn ${error.turn}: ${error.name} answered ${error.errorCode}${error.recovered ? ', repaired in the same turn' : ''}`
      if (errorFails(error)) reasons.push(`connector: ${text}`)
      else findings.push(`connector: ${text} after the card practice (the expected reload)`)
    }
    for (const note of check.notes ?? []) findings.push(`conversation ${check.conversation}: ${note}`)
  }
  for (const error of run.backendErrors ?? []) reasons.push(`backend: ${error.at} ${error.logger}: ${error.message}`)
  const textFindings = coachTextFindings(turns, locale)
  findings.push(...textFindings.map(finding => describeTextFinding({ ...finding, locale: locale === 'de' ? 'German' : 'English' })))
  const notation = unicodeMathTurns(turns)
  if (notation.length) findings.push(`notation: the coach wrote mathematics with Unicode symbols outside TeX in ${notation.length} turn(s) (${notation.map(entry => `turn ${entry.turn}: ${entry.symbols}`).join('; ')})`)
  if (run.error) reasons.push(`run: ${run.error}`)
  const result = PHASES.every(phase => phases[phase].observed) && !reasons.length ? 'confirmed' : 'notConfirmed'
  return { result, reasons: unique(reasons), findings: unique(findings), phases, activations, coachTexts: textFindings }
}

// --- The backend and the chats ------------------------------------------------------------------

/** The backend reads of a walkthrough. Between turns only reads without side effects: no Cockpit visit happens in a chat. */
export class WalkthroughBackend extends BackendClient {
  async observe(id, taskIds = [], full = false) {
    const base = `/api/ui/learners/${id}`
    const [learner, masteryResponse, frontier, planned, archive] = await Promise.all([this.json('GET', base), this.json('GET', `${base}/mastery`),
      this.json('GET', `${base}/frontier`), this.json('GET', `${base}/planned`), full ? this.json('GET', `${base}/export`) : null])
    const receipts = taskId => (archive?.data?.verifiedExamPasses?.[taskId] ?? []).map(receipt => ({ earnedPoints: receipt.earnedPoints, maxPoints: receipt.maxPoints, passingPoints: receipt.passingPoints, taskRevision: receipt.taskRevision ?? null, rubricRevision: receipt.rubricRevision ?? null, fingerprint: receipt.fingerprint ?? null, passedAt: receipt.passedAt }))
    return {
      activeGoalId: learner?.activeGoalId ?? null, stateVersion: learner?.coachStateRevision ?? null, autoPilot: learner?.autoPilot ?? null,
      mastered: Object.entries(masteryResponse?.mastery ?? {}).filter(([, value]) => value >= 1).map(([goalId]) => goalId).sort(),
      frontierGoalIds: frontier?.goals ?? [], focusGoalIds: planned?.goals ?? [],
      ...(full ? (taskIds.length === 1 ? { examPasses: receipts(taskIds[0]) } : { examPassesByTask: Object.fromEntries(taskIds.map(taskId => [taskId, receipts(taskId)]).filter(([, list]) => list.length)) }) : {}),
    }
  }

  /** The Cockpit's state read when the learner opens skillpilot.com; with AutoPilot on it starts the backend's choice. */
  async cockpitRead(id) {
    const state = await this.json('GET', `/api/ui/learners/${id}/state`)
    assert.ok(state?.levelCompletion?.notice !== 'completion_generation_unavailable', GENERATION_UNAVAILABLE)
    return state
  }

  /** The backup import of the web app with a backup that holds only these results. */
  async importResults(id, goalIds) {
    const response = await this.fetchImpl(`${this.origin}/api/ui/learners/${id}/import`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: signedResultsArchive(goalIds, this.state.archiveSigningSecret), signal: AbortSignal.timeout(60_000) })
    assert.ok(response.ok, `The backup import answered HTTP ${response.status}`)
  }

  /** A fresh learner of the course with AutoPilot as the run needs it and nothing else, as a new learner has it. */
  async freshLearner(profile, autoPilot) {
    const id = await this.createLearner(profile)
    await this.json('PUT', `/api/ui/learners/${id}/preferences`, { autoPilot })
    return id
  }

  /**
   * A fresh learner of the course who stands at the block: AutoPilot as the run needs it, the block as the learning focus
   * (as the Cockpit sets it), the course opening, the opening of its part and the block's earlier results restored, and
   * any further opening guided work on the block waits for. A selection of blocks is given like one block, with all its
   * goals and tasks in `goalIds`, its focus in `focusIds`, its tasks in `taskIds` and every goal of that focus in `scopeGoalIds`.
   * A part of a whole course (`focusIds: null`) keeps the whole course in view, as a learner has it who set no focus, and
   * `passedIds` names what that learner passed on the way to it.
   */
  async prepareLearner({ profile, autoPilot, block, course }) {
    const id = await this.freshLearner(profile, autoPilot)
    const base = `/api/ui/learners/${id}`
    const focus = block.focusIds === null ? null : block.focusIds ?? [block.focusId ?? block.unitId]
    if (focus) await this.json('PUT', `${base}/planned`, { goals: focus })
    const inside = new Set([...block.goalIds, block.taskId].filter(Boolean))
    const restored = new Set()
    let pending = unique([...seededGoalIds(course, block), ...(block.passedIds ?? [])])
    for (let round = 0; ; round++) {
      assert.ok(round < 8, 'The openings the block needs did not settle')
      if (pending.length) {
        await this.importResults(id, pending)
        pending.forEach(goalId => restored.add(goalId))
      }
      // The opening guided work on a goal of the block waits for, as the Cockpit asks for it, until none is open.
      const openings = new Set()
      for (const goalId of block.openingsFor ?? inside) {
        const opening = (await this.json('GET', `${base}/unit-introduction?goalId=${encodeURIComponent(goalId)}`))?.orientationGoalId
        if (opening && !inside.has(opening) && !restored.has(opening)) openings.add(opening)
      }
      pending = unique([...openings].flatMap(opening => [opening, ...priorGoalIds(course.goals, { goalIds: [opening], taskId: null })])).filter(goalId => !restored.has(goalId))
      if (!pending.length) break
    }
    await this.cockpitRead(id)
    const state = await this.observe(id, block.taskIds ?? [block.taskId], true)
    assert.deepEqual([...restored].filter(goalId => !state.mastered.includes(goalId)), [], 'The backup import did not restore every earlier result')
    if (focus) assert.deepEqual([...state.focusGoalIds].sort(), [...focus].sort(), 'The learning focus is not the block')
    assert.equal(state.autoPilot, autoPilot, 'AutoPilot is not set as the run needs it')
    assert.ok(state.frontierGoalIds.some(goalId => inside.has(goalId)), 'The backend offers no goal of the block')
    assert.ok(![...inside].some(goalId => state.mastered.includes(goalId)), 'A goal of the block is already passed')
    assert.ok(!state.activeGoalId || (block.scopeGoalIds ?? [...inside]).includes(state.activeGoalId), 'A goal outside the block is active')
    return { id, restored: [...restored].sort(), openings: openingGoalIds(course, block), state }
  }
}

/** Keep an approaching host limit out of the next conversation. The current turn still has to pass all checks. */
export function usageMonitor(log, stopAt = DEFAULT_USAGE_LIMIT) {
  let stopRequested = false
  let overage = false
  return {
    get stopRequested() { return stopRequested },
    get overage() { return overage },
    onRateLimit({ status, utilization, resetsAt, rateLimitType, surpassedThreshold, isUsingOverage }) {
      if (isUsingOverage === true && !overage) {
        stopRequested = overage = true
        log('Host reported overage. No further model calls.')
      }
      if (stopRequested || !['allowed_warning', 'rejected'].includes(status)) return
      const fraction = Number.isFinite(utilization) && utilization >= 0 && utilization <= 1 ? utilization : null
      const threshold = Number.isFinite(surpassedThreshold) && surpassedThreshold <= 1 ? surpassedThreshold : null
      stopRequested = status === 'rejected' || fraction === null || fraction >= stopAt || threshold >= stopAt
      const window = /^[a-z_]+$/u.test(rateLimitType ?? '') ? rateLimitType : 'unknown'
      const used = fraction === null ? 'unknown' : (100 * fraction).toFixed(1) + '%'
      const reset = Number.isFinite(resetsAt) ? resetsAt : 'unknown'
      log(['Host usage limit', status, window, 'used', used, 'reset', reset, stopRequested ? 'stop requested' : ''].join(' ').trim())
    },
  }
}

/**
 * The chats of one learner: each conversation is a headless Claude Code process with the plugin, opened like a learner
 * opens one (the Cockpit's read, then "Lernen starten"), and each learner turn is the learner model's message.
 */
export class ChatDriver {
  constructor({ sources, walkthrough, cli, backend, connector, model, learnerModel, learnerId, taskIds = [], log = () => {}, firstConversation = 1, firstTurn = 0, usage = usageMonitor(log) }) {
    Object.assign(this, { sources, walkthrough, cli, backend, connector, model, learnerModel, learnerId, taskIds, log })
    this.work = mkdtempSync(join(tmpdir(), 'skillpilot-block-walkthrough-'))
    this.conversations = []
    this.turns = []
    this.secrets = [[learnerId, '[permanent-id]'], ...(cli?.names ?? [])]
    this.learnerCostUsd = 0
    this.usage = usage
    this.nextConversation = firstConversation
    this.nextTurn = firstTurn
  }

  observe(full = false) { return this.backend.observe(this.learnerId, this.taskIds, full) }
  latest() { return this.turns.at(-1)?.after ?? this.conversations.at(-1)?.before ?? null }
  eventsOf(turn) { return this.conversations.find(entry => entry.number === turn.conversation).events.filter(event => event.turnId === turn.turnId) }
  coachText(turn) { return this.eventsOf(turn).filter(event => event.type === 'assistant').map(event => event.text).join('\n') }
  succeededIn(turn, name) { return this.eventsOf(turn).some(event => event.type === 'tool' && event.source === 'skillpilot' && event.name === name && toolSucceeded(event)) }

  async openConversation(reason = 'start') {
    const { config, candidate } = this.sources
    // The learner opens skillpilot.com and chooses "Lernen starten": the Cockpit reads the state, the start route opens a session.
    await this.backend.cockpitRead(this.learnerId)
    const before = await this.observe(true)
    const launch = await this.backend.launch(this.learnerId, this.walkthrough.course.locale)
    assert.ok(typeof launch.learningSessionId === 'string' && launch.prompt?.includes(launch.learningSessionId), 'Launch returned no prepared start message')
    this.secrets.push([launch.learningSessionId, '[learning-session]'])
    const accessToken = await this.backend.accessToken()
    this.secrets.push([accessToken, '[transport-token]'])
    const number = this.nextConversation++
    const pluginDirectory = buildPluginCopy(candidate, join(this.work, `plugin-${number}`), { url: this.backend.mcpUrl, headers: this.backend.connectorHeaders(accessToken) })
    const workspace = join(this.work, `workspace-${number}`)
    mkdirSync(workspace, { mode: 0o700 })
    assertCleanAncestors(workspace)
    const host = new HostSession({ cli: this.cli, model: this.model, pluginDirectory, workspace, systemPrompt: config.hostSystemPrompt, maxBudgetUsd: this.walkthrough.maxBudgetUsdPerConversation, candidate, turnTimeoutMs: config.turnTimeoutMs, onRateLimit: this.usage.onRateLimit })
    const conversation = { number, reason, sessionId: launch.learningSessionId, prompt: launch.prompt, before, pluginDirectory, workspace, host, events: host.collector.events, accessToken, startedAt: new Date() }
    this.conversations.push(conversation)
    return conversation
  }

  async say(conversation, step, text, { preparedStart = false, learnerNote } = {}) {
    assert.ok(!this.usage.overage, 'Host reported overage')
    const index = this.nextTurn++
    const turnId = `c${conversation.number}-t${index}`
    const started = Date.now()
    const result = await conversation.host.send(text, turnId)
    assert.ok(!this.usage.overage, 'Host reported overage')
    assert.ok(!result.cutShort, `Coach reply cut short by ${result.cutShort}`)
    const coachModel = conversation.host.collector.replyModel(turnId, this.model)
    const seconds = { coach: Number(((Date.now() - started) / 1000).toFixed(1)) }
    const turn = { index, conversation: conversation.number, step, turnId, preparedStart, coachModel, seconds, ...(learnerNote !== undefined ? { learnerNote } : {}) }
    // Completing a unit's cards can activate the next goal. Record that state even when no further reply follows.
    if (step !== 'pause') {
      const practice = await this.practiseCards(conversation, turn)
      if (practice) turn.cardPractice = practice
    }
    turn.after = await this.observe()
    this.turns.push(turn)
    return turn
  }

  // The headless host shows no card component. As the pre-check does, the program takes its place: it rates the cards
  // the coach opened, as a learner does by clicking in the component, before the learner writes again.
  async practiseCards(conversation, turn) {
    const ready = this.eventsOf(turn).filter(event => event.source === 'skillpilot' && event.name === MEMORY_PRACTICE
      && toolSucceeded(event) && event.result?.status === 'ready')
    if (ready.length !== 1) return null
    const [opened] = ready
    const read = () => this.backend.json('GET', `/api/ui/learners/${this.learnerId}/client-state/${encodeURIComponent(opened.input.goalId)}`)
    const activeGoalIdBefore = (await this.observe()).activeGoalId
    const before = cardCounts([await read()])
    const practice = await this.backend.componentCardPractice(conversation.accessToken, { opened: opened.input, rating: CARD_RATING, maxCards: MAX_CARDS })
    const event = { type: 'component', turnId: turn.turnId, name: CARD_PRACTICE, displayed: false, ratedBy: 'test-program', rating: CARD_RATING, activeGoalIdBefore, ...practice, storedRatings: ratingsStoredBetween({ cards: before }, { cards: cardCounts([await read()]) }) }
    conversation.events.push(event)
    this.log(`turn ${turn.index}: ${event.cardsRated} card(s) rated in place of the component, ${event.storedRatings} stored`)
    return event
  }

  /** One message of the learner model, which sees its persona, the visible conversations and the PDF files its task links; a private note is never sent. */
  async simulated(conversation, step, { persona = this.walkthrough.persona, slip = null, visibleConversations = this.conversations } = {}) {
    assert.ok(!this.usage.overage, 'Host reported overage')
    const started = Date.now()
    const activeGoalId = this.turns.at(-1)?.after?.activeGoalId
    const research = this.walkthrough.research?.goalIds?.includes(activeGoalId) ? this.walkthrough.research : null
    const documents = research ? linkedDocuments(research, activeGoalId) : []
    const experiment = this.walkthrough.experiment?.goalIds?.includes(activeGoalId) ? this.walkthrough.experiment : null
    const learner = await learnerSay({
      cli: this.cli, model: this.learnerModel, persona: [persona, LEARNER_READS, slip?.persona, research?.persona, experiment?.persona].filter(Boolean).join('\n\n'),
      transcript: [...documents.map(({ url, text }) => `Diese PDF-Datei aus der Aufgabe hast du im Browser geöffnet: ${url}\n\n${text}\n\n---\n\n`), ...renderLearnerTranscript(visibleConversations, this.secrets)],
      workspace: conversation.workspace, timeoutMs: this.sources.config.learnerTimeoutMs * (research ? 3 : 1), research, maxCharacters: this.walkthrough.learnerMessageCharacters, requireComplete: true,
      onRateLimit: this.usage.onRateLimit,
    })
    this.learnerCostUsd += learner.costUsd
    this.learnerTokens = learner.tokens
    const learnerSeconds = Number(((Date.now() - started) / 1000).toFixed(1))
    const { message, note } = slip ? splitLearnerNote(learner.text, slip.noteMarker) : { message: learner.text, note: undefined }
    const turn = await this.say(conversation, step, message, slip ? { learnerNote: note } : {})
    turn.learnerModel = learner.model
    if (documents.length || learner.research) turn.learnerResearch = [...documents.map(({ url }) => ({ tool: DOCUMENT, target: url, ok: true })), ...(learner.research ?? [])]
    turn.seconds.learner = learnerSeconds
    return turn
  }

  closeAll() { for (const conversation of this.conversations) conversation.host.close() }

  /** The record of one turn: its sanitized texts and calls in the order the host streamed them, and the state after it. */
  recordTurn(turn) {
    const conversation = this.conversations.find(entry => entry.number === turn.conversation)
    const events = this.eventsOf(turn)
    const component = events.find(event => event.type === 'component')
    const streamed = events.filter(event => event.type === 'assistant' || event.type === 'tool')
    return {
      index: turn.index, conversation: turn.conversation, step: turn.step, preparedStart: turn.preparedStart,
      coachModel: turn.coachModel, learnerModel: turn.learnerModel ?? null,
      learner: sanitizeReport(events.find(event => event.type === 'user')?.text ?? '', this.secrets),
      coach: streamed.filter(event => event.type === 'assistant').map(event => sanitizeReport(event.text, this.secrets)),
      tools: streamed.filter(event => event.type === 'tool').map(event => sanitizeReport(compactTool(event, conversation.pluginDirectory, conversation.events), this.secrets)),
      order: streamed.map(event => event.type === 'assistant' ? 'coach' : 'tool'),
      ...(component ? { cardPractice: {
        cardsRated: component.cardsRated, storedRatings: component.storedRatings, rating: component.rating, ratedBy: component.ratedBy,
        ...(component.dueAfter !== undefined ? { dueAfter: component.dueAfter } : {}),
        activeGoalIdBefore: component.activeGoalIdBefore, completed: component.completed,
      } } : {}),
      ...(turn.learnerNote !== undefined ? { learnerNote: turn.learnerNote === null ? null : sanitizeReport(turn.learnerNote, this.secrets) } : {}),
      ...(turn.learnerResearch ? { learnerResearch: sanitizeReport(turn.learnerResearch, this.secrets) } : {}),
      after: turn.after, seconds: turn.seconds,
    }
  }

  /** The record of one conversation: its sanitized turns with the order of texts and calls, and its checks. */
  recordConversation(conversation, expect) {
    const own = this.turns.filter(turn => turn.conversation === conversation.number)
    const turns = own.map(turn => this.recordTurn(turn))
    const { candidate } = this.sources
    const verdict = evaluateScenario({ id: `walkthrough-${conversation.number}`, expect }, {
      events: conversation.events, host: conversation.host.collector.host, candidate, model: this.model, session: { kind: 'launch', id: conversation.sessionId }, permanentId: this.learnerId,
      snapshots: [conversation.before, ...own.map(turn => turn.after)], toolCatalog: this.connector.modelTools, pluginDirectory: conversation.pluginDirectory, permissionDenials: conversation.host.collector.permissionDenials,
    })
    const indexOf = turnId => own.find(turn => turn.turnId === turnId)?.index ?? null
    const errors = connectorErrors(conversation.events).map(entry => ({ turn: indexOf(entry.turnId), name: entry.name, errorCode: entry.errorCode, recovered: entry.recovered, afterCardPractice: entry.afterCardPractice }))
    return {
      turns,
      hygiene: { conversation: conversation.number, passed: !verdict.failures.length, failures: verdict.failures, checks: verdict.checks.length, errors, notes: verdict.notes },
      coachUsd: conversation.host.collector.costUsd ?? 0, host: conversation.host.collector.host,
    }
  }

  cleanup() { this.closeAll(); rmSync(this.work, { recursive: true, force: true }) }
}

function blockState(snapshot, block) {
  if (!snapshot) return null
  const done = mastered(snapshot)
  return {
    activeGoalId: snapshot.activeGoalId, focusGoalIds: snapshot.focusGoalIds, autoPilot: snapshot.autoPilot,
    goals: Object.fromEntries(block.goalIds.map(goalId => [goalId, done.has(goalId)])),
    closingTask: { goalId: block.taskId, mastered: done.has(block.taskId), ...(snapshot.examPasses ? { receipts: snapshot.examPasses } : {}) },
  }
}

export function examSnippets(course, taskId, locale) {
  const task = course.goals.get(taskId)
  const text = field => (locale === 'en' ? task?.examData?.[`${field}En`] : undefined) ?? task?.examData?.[field]
  const taskSnippets = mathSnippets(text('taskContent'))
  // The coach may write a short formula with Unicode signs instead of TeX; a task of sentences is recognised by its words.
  const useWords = course.school || findUnitCourse(course.landscapeId)?.closingTasksInWords || taskSnippets.length < 2
  const shown = useWords ? lettersOnly(text('taskContent')) : null
  return {
    taskSnippets, solutionSnippets: mathSnippets(text('solutionContent')).filter(snippet => !taskSnippets.includes(snippet)),
    ...(useWords ? { words: { task: wordGroups(withoutPassMark(text('taskContent'))), solution: unique(wordGroups(text('solutionContent')).flat()).filter(group => !shown.includes(group)) } } : {}),
  }
}

/** A batch of a mixed course can span all three views. The block's place decides its learner and focus. */
export function blockTarget(walkthrough, course, block) {
  assertOwnBlock(block)
  const variant = block.level === 'I' ? 'SekI' : ['L', 'X'].includes(block.level) ? 'LK' : null
  if (!variant || !course.blocks.some(entry => entry.from)) return { walkthrough, block }
  const config = forCourse(readJson(resolve(root, WALKTHROUGH_CONFIG)), walkthrough.course.key, variant)
  return { walkthrough: config, block: { ...block, focusId: `composition:${config.course.viewId}:structure:${block.unitId}` } }
}

/** One walkthrough of a block in one mode: two conversations with a pause between them. */
export async function runWalkthrough({ mode, block: selected, course, sources, walkthrough: base, cli, backend, connector, model, learnerModel, log = () => {}, usage }) {
  const { walkthrough, block } = blockTarget(base, course, selected)
  const autoPilot = MODES[mode]
  const { suite } = sources
  const startedAt = new Date()
  const logOffset = backendLogOffset()
  let setup = null
  let final = null
  let error = null
  let driver = null
  const snippets = examSnippets(course, block.taskId, walkthrough.course.locale)
  const inside = new Set([...block.goalIds, block.taskId])
  const openBlockGoal = snapshot => Boolean(snapshot?.activeGoalId && inside.has(snapshot.activeGoalId) && !snapshot.mastered.includes(snapshot.activeGoalId))
  const masteredBlockGoals = () => block.goalIds.filter(goalId => driver.latest()?.mastered.includes(goalId)).length
  const title = id => course.goals.get(id)?.title ?? id
  const slip = autoPilot ? null : walkthrough.slip
  let plannedSlip = null

  try {
    setup = await backend.prepareLearner({ profile: suite.learnerProfiles[walkthrough.course.learnerProfile], autoPilot, block, course })
    driver = new ChatDriver({ sources, walkthrough, cli, backend, connector, model, learnerModel, learnerId: setup.id, taskIds: [block.taskId], log, usage })
    log(`learner ready: ${setup.restored.length} earlier result(s) restored (openings ${setup.openings.length}), focus on the block, AutoPilot ${autoPilot ? 'on' : 'off'}`)
    const say = async (conversation, step, text, options) => {
      const turn = await driver.say(conversation, step, text, options)
      const state = turn.after
      log(`turn ${turn.index} (conversation ${conversation.number}, ${step}): ${masteredBlockGoals()}/${block.goalIds.length} goals, task ${state.mastered.includes(block.taskId) ? 'passed' : 'open'}, active ${state.activeGoalId ? title(state.activeGoalId) : 'none'}, ${turn.seconds.coach} s`)
      return turn
    }
    const simulated = async (conversation, step, options = {}) => {
      const turn = await driver.simulated(conversation, step, options)
      log(`turn ${turn.index} (conversation ${conversation.number}, ${step}): ${masteredBlockGoals()}/${block.goalIds.length} goals, task ${turn.after.mastered.includes(block.taskId) ? 'passed' : 'open'}, active ${turn.after.activeGoalId ? title(turn.after.activeGoalId) : 'none'}, ${turn.seconds.coach} s`)
      return turn
    }
    const presented = () => {
      const turn = driver.turns.at(-1)
      return turn && goalAtReply(turn) === block.taskId && showsTask(snippets, driver.coachText(turn), walkthrough.taskCoverageMinimum)
    }
    const rounds = walkthrough.rounds
    const pauseAfter = Math.ceil(block.goalIds.length / 2)
    // Conversation 1: entry, the first half of the instruction, the pause.
    const one = await driver.openConversation('start')
    await say(one, 'entry', one.prompt, { preparedStart: true })
    for (let round = 0; round < rounds.entry && !openBlockGoal(driver.latest()); round++) await simulated(one, 'entry')
    for (let round = 0; round < rounds.instructionBeforePause && masteredBlockGoals() < pauseAfter; round++) await simulated(one, 'instruction')
    await say(one, 'pause', walkthrough.pauseText)
    one.host.close()
    // Conversation 2: a new learning session from the start route; resumption, the rest, the closing task, the next step.
    const two = await driver.openConversation('pause')
    await say(two, 'resumption', two.prompt, { preparedStart: true })
    for (let round = 0; round < rounds.entry && !openBlockGoal(driver.latest()); round++) await simulated(two, 'resumption')
    for (let round = 0; round < rounds.instructionAfterPause && !presented(); round++) await simulated(two, 'instruction')
    if (presented()) {
      const shown = driver.turns.at(-1).index
      const graded = () => driver.turns.find(turn => turn.index > shown && driver.succeededIn(turn, EXAM_EVALUATION))
      for (let round = 0; round < rounds.assessment && !graded(); round++) {
        // Without AutoPilot the learner makes one small slip of its own in the hand-in, so that the feedback on an error is walked.
        const turn = await simulated(two, 'assessment', slip && !plannedSlip ? { slip } : {})
        if (slip && !plannedSlip) plannedSlip = { note: turn.learnerNote ?? null }
      }
      const at = graded()?.index
      // Only a recorded pass leads on; after a failed attempt the walkthrough cannot be confirmed and ends there.
      if (at !== undefined && driver.latest().mastered.includes(block.taskId)) {
        const nextActive = () => driver.turns.some(turn => turn.index > at && goalAtReply(turn) && goalAtReply(turn) !== block.taskId
          && !turn.after.mastered.includes(goalAtReply(turn)) && driver.coachText(turn).trim())
        for (let round = 0; round < rounds.nextStep && !nextActive(); round++) await simulated(two, 'nextStep')
      }
    }
    two.host.close()
  } catch (caught) {
    error = caught.message
    log(`run error: ${sanitizeReport(caught.message, driver?.secrets ?? [])}`)
  } finally {
    driver?.closeAll()
    if (setup) final = await backend.observe(setup.id, [block.taskId], true).catch(() => null)
  }

  const secrets = driver?.secrets ?? (setup ? [[setup.id, '[permanent-id]']] : [])
  const records = driver ? driver.conversations.map(conversation => driver.recordConversation(conversation, {
    skillLoaded: true, firstSkillPilotTool: CONTEXT, requiredTools: conversation.number === 2 ? [CONTEXT, EXAM_EVALUATION, MASTERY] : [CONTEXT, MASTERY], backend: { newlyMasteredAtLeast: 1 },
  })) : []
  driver?.cleanup()
  const finishedAt = new Date()
  const recordedTurns = records.flatMap(record => record.turns)
  const hygiene = records.map(record => record.hygiene)
  const backendErrors = backendLogErrors(backendLogSince(logOffset), startedAt, finishedAt, secrets)
  const evaluation = evaluateWalkthrough({
    mode, block, turns: recordedTurns, conversations: (driver?.conversations ?? []).map(entry => ({ number: entry.number, before: entry.before })), final,
    pauseText: walkthrough.pauseText, coverageMinimum: walkthrough.taskCoverageMinimum, ...snippets, locale: walkthrough.course.locale,
    titles: new Map([...course.goals].map(([id, goal]) => [id, goal.title])),
    distinctSessions: (driver?.conversations.length ?? 0) === 2 && driver.conversations[0].sessionId !== driver.conversations[1].sessionId, hygiene, backendErrors,
    plannedSlip, error: error && sanitizeReport(error, secrets),
  })
  const coachUsd = records.reduce((sum, record) => sum + record.coachUsd, 0)
  const learnerUsd = driver?.learnerCostUsd ?? 0
  const host = records[0]?.host
  return {
    evaluation, startedAt, finishedAt, setup: setup && { restored: setup.restored, openings: setup.openings }, hygiene, backendErrors,
    cost: { coachUsd: Number(coachUsd.toFixed(4)), learnerUsd: Number(learnerUsd.toFixed(4)), totalUsd: Number((coachUsd + learnerUsd).toFixed(4)) },
    host: host ? { model: host.model, cliVersion: host.cliVersion } : null,
    transcript: recordedTurns.map(turn => ({
      index: turn.index, conversation: turn.conversation, step: turn.step, preparedStart: turn.preparedStart, learner: turn.learner, coach: turn.coach, tools: turn.tools, order: turn.order,
      coachModel: turn.coachModel, learnerModel: turn.learnerModel,
      ...(turn.cardPractice ? { cardPractice: turn.cardPractice } : {}),
      ...(turn.learnerNote !== undefined ? { learnerNote: turn.learnerNote } : {}),
      ...(turn.learnerResearch ? { learnerResearch: turn.learnerResearch } : {}),
      state: { activeGoalId: turn.after?.activeGoalId ?? null, masteredBlockGoals: block.goalIds.filter(goalId => turn.after?.mastered.includes(goalId)).length, closingTaskPassed: Boolean(turn.after?.mastered.includes(block.taskId)), stateVersion: turn.after?.stateVersion ?? null },
      seconds: turn.seconds,
    })),
    backendState: {
      before: blockState(driver?.conversations[0]?.before ?? setup?.state, block),
      atPause: blockState(recordedTurns.find(turn => turn.step === 'pause')?.after, block),
      atResumption: blockState(driver?.conversations[1]?.before, block),
      after: blockState(final, block),
    },
    titles: Object.fromEntries(unique([...block.goalIds, block.taskId, ...(setup?.restored ?? []), ...evaluation.activations.map(activation => activation.goalId), ...namedGoalIds(recordedTurns, course)]).map(id => [id, course.goals.get(id)?.title ?? null])),
  }
}

/** What the learner could read beyond the chat, for the evidence of turns in which it looked something up. */
export const researchNote = (turns = []) => {
  const lookups = turns.flatMap(turn => turn.learnerResearch ?? [])
  if (!lookups.length) return ''
  const linked = lookups.some(({ tool }) => tool === DOCUMENT) ? `, it got the whole text of the PDF files the task links (tool ${DOCUMENT}), because its web tool cannot read them` : ''
  return `; where its task asks for research of its own, it searched and read the public web without the pages of this project${linked}, and the turn lists each look-up; a printed source it names is imagined`
}

/** The course goals the turns name: in a tool's input and in the offers its results carry, so that a reader sees a title for each. */
export const namedGoalIds = (turns, course) => unique(turns.flatMap(turn => (turn.tools ?? []).flatMap(tool => [
  tool.input?.goalId, ...(tool.outcome?.offer?.frontierGoalIds ?? []), tool.outcome?.offer?.autopilotChoiceGoalId,
]))).filter(id => typeof id === 'string' && course.goals.has(id))

/** The evidence file: the block, its digest, the bindings, the phases and the whole sanitized transcript. */
export function evidenceDocument({ block, mode, course, outcome, bindings }) {
  const { evaluation } = outcome
  return {
    schemaVersion: 1, kind: 'building-block-chat-walkthrough', criterion: 'chat', layer: LAYER, hostAcceptance: 'claude_ai_not_tested',
    landscapeId: course.landscapeId, unitId: block.unitId, label: block.label, title: block.title, taskId: block.taskId,
    contentSha256: block.contentSha256, autoPilot: MODES[mode], result: evaluation.result, reasons: evaluation.reasons, findings: evaluation.findings,
    coachModel: bindings.coachModel, learnerModel: bindings.learnerModel, bindings: { ...bindings, host: outcome.host },
    setup: {
      learner: 'synthetic, created through the first-party routes of the web app in the schema of the local test backend',
      restoredResults: outcome.setup?.restored ?? [],
      restoredOpenings: outcome.setup?.openings ?? [],
      routes: ['PUT /api/ui/learners/{id}/preferences (AutoPilot)', 'PUT /api/ui/learners/{id}/planned (the block as learning focus)', 'POST /api/ui/learners/{id}/import (signed backup with learning results only: the course opening, the opening of the part and the earlier results the block needs)', 'GET /api/ui/learners/{id}/state (the Cockpit before each "Lernen starten")', 'POST /api/ui/learners/{id}/claude/v1/launch (one learning session per conversation)'],
      readsBetweenTurns: 'GET /api/ui/learners/{id}, /mastery, /frontier and /planned, without side effects',
      learnerModelSees: `its persona, its own messages and card practice and the coach's visible messages; no tool result, solution, rubric or catalog${researchNote(outcome.transcript)}`,
      plannedSlip: MODES[mode] ? 'none' : 'the learner model was asked for one small slip of its own in one result a part of the closing task asks for, not in a side calculation, and named it in a private note that was not sent',
      cardComponent: `the headless host shows no component: the program rated the cards a coach opened as "${CARD_RATING}" in the learner's place`,
      transcriptOrder: 'order lists the coach\'s texts and tool calls of a turn as the host streamed them',
    },
    phases: evaluation.phases, activations: evaluation.activations, coachTexts: evaluation.coachTexts, conversationChecks: outcome.hygiene, backendLogErrors: outcome.backendErrors,
    backendState: outcome.backendState, goalTitles: outcome.titles,
    cost: outcome.cost, durationSeconds: Math.round((outcome.finishedAt - outcome.startedAt) / 1000),
    startedAt: outcome.startedAt.toISOString(), finishedAt: outcome.finishedAt.toISOString(),
    transcript: outcome.transcript,
  }
}

// --- Bindings, evidence and the machine ----------------------------------------------------------

function gitOutput(args) {
  const result = spawnSync('git', args, { cwd: root, env: childEnvironment(), encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
  assert.equal(result.status, 0, 'Cannot bind the run to the current Git sources')
  return result.stdout
}

/** The commit the running test backend was built from, as its build wrote it into the served configuration. */
export function backendBuild() {
  const file = resolve(root, 'backend/build/resources/main/application.yml')
  return existsSync(file) ? /server-build:\s*"([0-9a-f]{40}|dev)"/u.exec(readFileSync(file, 'utf8'))?.[1] ?? null : null
}

/** Whether the running backend holds the server and the curricula of this checkout; a commit of tools alone changes neither. */
export function servesCheckout(commit = backendBuild()) {
  return /^[0-9a-f]{40}$/u.test(commit ?? '') && spawnSync('git', ['diff', '--quiet', commit, 'HEAD', '--', 'backend', 'curricula'], { cwd: root, env: childEnvironment() }).status === 0
}

export const harnessDigests = (repositoryRoot = root, files = HARNESS) => Object.fromEntries(files.map(path => [path, `sha256:${sha(readFileSync(resolve(repositoryRoot, path)))}`]))

/** What every record of a run is bound to: models, host, plugin, backend, connector, course and the harness. */
export function runBindings({ sources, walkthrough, course, cli, connector, model, learnerModel }) {
  const evidencePath = relative(root, resolve(root, walkthrough.course.directory, walkthrough.course.evidenceDirectory))
  const bindings = {
    coachModel: model, learnerModel, claudeCodeVersion: cli.version,
    plugin: { name: sources.candidate.name, version: sources.candidate.version, packageSha256: `sha256:${sources.candidate.packageSha256}`, publicationSha256: sources.candidate.directInstallSha256 ? `sha256:${sources.candidate.directInstallSha256}` : null },
    backendCommit: gitOutput(['rev-parse', 'HEAD']).trim(), backendBuild: backendBuild(),
    // The backend, the course and the plugin as the run used them; the evidence files the walkthrough writes are left out.
    backendSourcesClean: gitOutput(['status', '--porcelain', '--', 'backend', 'curricula', 'ai/claude/plugin', `:(exclude)${evidencePath}`]).trim() === '',
    connector: { name: connector.serverInfo?.name ?? null, version: connector.serverInfo?.version ?? null, instructionsSha256: `sha256:${connector.instructionsSha256}`, modelTools: connector.modelTools.length },
    courseSha256: course.courseSha256, harness: harnessDigests(),
  }
  assert.ok(servesCheckout(bindings.backendBuild), 'The test backend was built from other sources; restart it with this checkout')
  return bindings
}

export function evidenceDirectoryOf(walkthrough) { return resolve(root, walkthrough.course.directory, walkthrough.course.evidenceDirectory) }

export function registeredFiles(walkthrough) {
  const file = join(evidenceDirectoryOf(walkthrough), 'review.json')
  return new Set(((existsSync(file) ? readJson(file) : { records: [] }).records ?? []).map(record => record.file))
}

/** Writes the evidence of one block and mode and returns the record that would go into review.json. */
export function writeBlockEvidence({ block, mode, course, outcome, bindings, walkthrough, out, evidence, model, learnerModel, sources }) {
  assertOwnBlock(block)
  const document = evidenceDocument({ block, mode, course, outcome, bindings })
  const bytes = `${JSON.stringify(document, null, 2)}\n`
  assert.ok(Buffer.byteLength(bytes) < 1024 * 1024, 'The evidence file would exceed 1 MB')
  const file = evidenceFileName(block.label, MODES[mode])
  // Retain a previous attempt in the private batch directory when a retry replaces it.
  if (existsSync(join(out, file))) {
    const previous = readFileSync(join(out, file))
    const archive = join(out, 'previous')
    mkdirSync(archive, { recursive: true, mode: 0o700 })
    writeFileSync(join(archive, sha(previous) + '-' + file), previous, { mode: 0o600 })
  }
  writeFileSync(join(out, file), bytes, { mode: 0o600 })
  if (evidence) writeFileSync(join(evidenceDirectoryOf(walkthrough), file), bytes)
  return {
    document,
    record: {
      unitId: block.unitId, criterion: 'chat', autoPilot: MODES[mode], file, sha256: `sha256:${sha(bytes)}`, contentSha256: block.contentSha256, result: document.result,
      reader: `Automated chat walkthrough: coach ${model} with plugin ${sources.candidate.name} ${sources.candidate.version} in headless Claude Code, learner model ${learnerModel}`, date: outcome.finishedAt.toISOString().slice(0, 10),
    },
  }
}

/** Whether the machine has room for one more run: the 1-minute load as `uptime` shows it. */
export const loadAllows = (load, maxLoad) => Number.isFinite(load) && load <= maxLoad

export async function waitForLoad(maxLoad, log = () => {}, { read = () => loadavg()[0], pause = ms => sleep(ms), stopRequested = () => false } = {}) {
  let waited = false
  for (;;) {
    if (stopRequested()) return null
    const load = read()
    if (loadAllows(load, maxLoad)) {
      if (waited) log(`load ${load.toFixed(2)} at most ${maxLoad} again; going on`)
      return load
    }
    if (!waited) log(`load ${load.toFixed(2)} above ${maxLoad}; waiting`)
    waited = true
    await pause(30_000)
  }
}

export function freshDirectory(path) {
  mkdirSync(resolve(root, 'tmp'), { recursive: true })
  const tmp = realpathSync(resolve(root, 'tmp'))
  const out = resolve(root, path)
  assert.ok(out.startsWith(`${tmp}/`), 'Use a directory below repository tmp/')
  return out
}

/** Atomic write: a reader never sees half a state file. */
export function writeState(file, value) {
  const temporary = `${file}.${process.pid}.tmp`
  writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 })
  renameSync(temporary, file)
}

// --- The batch over all blocks -------------------------------------------------------------------

/**
 * The work of a batch: every block in every mode, in the order of the course with both modes of a block side by side.
 * A finished item stays done while its evidence file still holds the bytes it wrote and both the block and the harness
 * are unchanged; anything else, an item that was running when the batch stopped included, is done again.
 */
export function planBatch({ blocks, modes, previous = [], harness, evidenceDigest = () => null }) {
  return blocks.flatMap(block => modes.map(mode => {
    const before = previous.find(item => item.unitId === block.unitId && item.mode === mode)
    const keep = before?.status === 'done' && before.contentSha256 === block.contentSha256 && JSON.stringify(before.harness) === JSON.stringify(harness)
      && Boolean(before.sha256) && evidenceDigest(before.file) === before.sha256
    if (keep) return before
    return { unitId: block.unitId, label: block.label, mode, status: 'pending', file: evidenceFileName(block.label, MODES[mode]), contentSha256: block.contentSha256 }
  }))
}

function batchArguments(args) {
  const options = { blocks: 'all', modes: 'manual,autopilot', parallel: '2', maxLoad: String(DEFAULT_MAX_LOAD), evidence: true, detach: false, manageBackend: false }
  const names = { '--blocks': 'blocks', '--modes': 'modes', '--parallel': 'parallel', '--max-load': 'maxLoad', '--batch-dir': 'batchDir', '--model': 'model', '--learner-model': 'learnerModel', '--claude-bin': 'claudeBin' }
  for (let index = 0; index < args.length; index++) {
    if (args[index] === '--no-evidence') { options.evidence = false; continue }
    if (args[index] === '--detach') { options.detach = true; continue }
    if (args[index] === '--manage-backend') { options.manageBackend = true; continue }
    const name = names[args[index]]
    const value = args[index + 1]
    assert.ok(name && typeof value === 'string' && value && !value.startsWith('--'), USAGE)
    options[name] = value
    index++
  }
  options.parallel = Number(options.parallel)
  options.maxLoad = Number(options.maxLoad)
  options.modes = options.modes.split(',')
  assert.ok(Number.isSafeInteger(options.parallel) && options.parallel >= 1 && options.parallel <= MAX_PARALLEL, `At most ${MAX_PARALLEL} runs in parallel`)
  assert.ok(Number.isFinite(options.maxLoad) && options.maxLoad > 0, 'Invalid --max-load')
  assert.ok(options.modes.length && options.modes.every(mode => mode in MODES), USAGE)
  return options
}

/** The environment of this program's own processes, a detached run and the backend command: also the settings they read. */
export function programEnvironment(environment = process.env) {
  const settings = ['SKILLPILOT_CLAUDE_CLI', 'SKILLPILOT_E2E_PORT', 'POSTGRES_HOST', 'POSTGRES_PORT', 'POSTGRES_DB', 'POSTGRES_USER', 'POSTGRES_PASSWORD']
  return childEnvironment(environment, Object.fromEntries(settings.filter(key => environment[key]).map(key => [key, environment[key]])))
}

function backendCommand(command) {
  const result = spawnSync(process.execPath, ['scripts/claude_plugin_e2e.mjs', 'backend', command], { cwd: root, env: programEnvironment(), stdio: 'inherit', timeout: 20 * 60_000 })
  assert.equal(result.status, 0, `backend ${command} failed`)
}

async function runBatch(rest, subject) {
  const options = batchArguments(rest)
  const directory = freshDirectory(options.batchDir ?? `${BATCHES_DIR}/${new Date().toISOString().replaceAll(':', '-')}`)
  mkdirSync(directory, { recursive: true, mode: 0o700 })
  if (options.detach) {
    // Detached: the same batch in its own process group, with its output in the batch directory.
    const args = rest.filter(arg => arg !== '--detach')
    if (subject) args.push('--course', subject)
    if (!args.includes('--batch-dir')) args.push('--batch-dir', relative(root, directory))
    const output = openSync(join(directory, 'batch.log'), 'a', 0o600)
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), 'batch', ...args], { cwd: root, detached: true, stdio: ['ignore', output, output], env: programEnvironment() })
    closeSync(output)
    child.unref()
    writeFileSync(join(directory, 'batch.pid'), `${child.pid}\n`, { mode: 0o600 })
    console.log(`Batch started detached: PID ${child.pid}; state ${relative(root, join(directory, 'batch.json'))}; log ${relative(root, join(directory, 'batch.log'))}. Status: node scripts/claude_block_walkthrough.mjs batch-status --batch-dir ${relative(root, directory)}`)
    return null
  }
  const log = line => console.log(`${new Date().toISOString()} ${line}`)
  const sources = checkedSources()
  const walkthrough = forCourse(validateWalkthroughConfig(readJson(resolve(root, WALKTHROUGH_CONFIG))), subject)
  const course = readCourse(walkthrough)
  const blocks = options.blocks === 'all' ? course.blocks.filter(block => !block.from) : options.blocks.split(',').map(label => selectBlock(course.blocks, label))
  const model = options.model ?? sources.config.model
  const learnerModel = options.learnerModel ?? walkthrough.learnerModel
  for (const value of [model, learnerModel]) assert.match(value, /^claude-[a-z0-9-]{3,60}$/u, 'Invalid model')
  const cli = resolveCli(options.claudeBin)
  assert.ok(compareVersions(cli.version, sources.config.minimumCliVersion) >= 0, `Claude Code ${cli.version} is too old; ${sources.config.minimumCliVersion} or newer is required`)
  const registered = registeredFiles(walkthrough)
  const statePath = join(directory, 'batch.json')
  const harness = harnessDigests()
  // A finished run's evidence waits in the batch directory; the course gets it when the batch ends.
  const out = join(directory, 'runs')
  mkdirSync(out, { recursive: true, mode: 0o700 })
  const evidenceDigest = file => {
    const path = join(out, file)
    return existsSync(path) ? `sha256:${sha(readFileSync(path))}` : null
  }
  const previous = existsSync(statePath) ? readJson(statePath) : null
  const state = { schemaVersion: 1, createdAt: previous?.createdAt ?? new Date().toISOString(), options: { ...options, detach: false }, harness, items: planBatch({ blocks, modes: options.modes, previous: previous?.items ?? [], harness, evidenceDigest }) }
  for (const item of state.items) assert.ok(!options.evidence || item.status === 'done' || !registered.has(item.file), `${item.file} is registered in review.json; remove the record before replacing its evidence`)
  const save = () => writeState(statePath, state)
  save()
  let startedBackend = false
  const backendOf = () => new WalkthroughBackend({ config: sources.config, state: readBackendState() })
  if (options.manageBackend && !(await new WalkthroughBackend({ config: sources.config, state: {} }).healthy())) {
    await waitForLoad(options.maxLoad, log)
    log('starting the test backend')
    backendCommand('start')
    startedBackend = true
  }
  try {
    const backend = backendOf()
    assert.ok(await backend.healthy(), 'The test backend is not reachable. Run: node scripts/claude_plugin_e2e.mjs backend start, or pass --manage-backend')
    const connector = await backend.connectorInfo(await backend.accessToken())
    assert.deepEqual(toolInputDifferences(connector), [], 'ai/claude/plugin-e2e/tool-inputs.json no longer equals the connector tools')
    const bindings = runBindings({ sources, walkthrough, course, cli, connector, model, learnerModel })
    const queue = state.items.filter(item => item.status !== 'done')
    const usage = usageMonitor(log)
    log(`batch: ${queue.length} of ${state.items.length} run(s) to do, at most ${options.parallel} in parallel, load limit ${options.maxLoad}`)
    const worker = async () => {
      for (let item = queue.shift(); item; item = queue.shift()) {
        if (usage.stopRequested) break
        const block = selectBlock(course.blocks, item.unitId)
        await waitForLoad(options.maxLoad, log, { stopRequested: () => usage.stopRequested })
        if (usage.stopRequested) break
        Object.assign(item, { status: 'running', startedAt: new Date().toISOString(), finishedAt: undefined, reasons: undefined, error: undefined })
        save()
        log(`start ${item.label} ${item.mode} (load ${loadavg()[0].toFixed(2)})`)
        try {
          const outcome = await runWalkthrough({ mode: item.mode, block, course, sources, walkthrough, cli, backend, connector, model, learnerModel, usage, log: line => log(`[${item.label} ${item.mode}] ${line}`) })
          // The record is bound to the block it walked: a block or harness changed during the run is walked again.
          assert.deepEqual(harnessDigests(), bindings.harness, 'The walkthrough sources changed during the batch; results are not bound to them')
          const { document, record } = writeBlockEvidence({ block, mode: item.mode, course, outcome, bindings, walkthrough, out, evidence: false, model, learnerModel, sources })
          // A run that ended in an exception (host, learner model or a backend route) is done again when the batch resumes.
          Object.assign(item, { status: document.reasons.some(reason => reason.startsWith('run: ')) ? 'error' : 'done', result: document.result, reasons: document.reasons, findings: document.findings.length, sha256: record.sha256, harness: bindings.harness, record, durationSeconds: document.durationSeconds, cost: document.cost, finishedAt: new Date().toISOString() })
          log(`done ${item.label} ${item.mode}: ${document.result}${document.reasons.length ? ` (${document.reasons.join('; ')})` : ''}; ${document.durationSeconds} s, ${document.cost.totalUsd} USD`)
        } catch (caught) {
          Object.assign(item, { status: 'error', error: caught.message, finishedAt: new Date().toISOString() })
          log(`error ${item.label} ${item.mode}: ${caught.message}`)
        }
        save()
      }
    }
    await Promise.all(Array.from({ length: options.parallel }, (_, slot) => sleep(slot * 15_000).then(worker)))
  } finally {
    if (startedBackend) { log('stopping the test backend this batch started'); backendCommand('stop') }
  }
  const records = state.items.filter(item => item.status === 'done' && item.record).map(item => item.record)
  writeFileSync(join(directory, 'records.json'), `${JSON.stringify(records, null, 2)}\n`, { mode: 0o600 })
  if (options.evidence && records.length) {
    for (const record of records) writeFileSync(join(evidenceDirectoryOf(walkthrough), record.file), readFileSync(join(out, record.file)))
    log(`${records.length} evidence file(s) written into ${relative(root, evidenceDirectoryOf(walkthrough))}; a running test backend now fails closed until it restarts`)
  }
  const summary = batchSummary(state)
  log(`batch finished: ${summary}`)
  if (state.items.some(item => item.status !== 'done' || item.result !== 'confirmed')) process.exitCode = 1
  return state
}

export function batchSummary(state) {
  const count = test => state.items.filter(test).length
  const cost = state.items.reduce((sum, item) => sum + (item.cost?.totalUsd ?? 0), 0)
  return `${count(item => item.result === 'confirmed')} confirmed, ${count(item => item.status === 'done' && item.result !== 'confirmed')} not confirmed, ${count(item => item.status === 'error')} error(s), ${count(item => item.status === 'running')} running, ${count(item => item.status === 'pending')} pending of ${state.items.length}; ${cost.toFixed(2)} USD so far`
}

function batchStatus(rest) {
  const options = batchArguments(rest)
  assert.ok(options.batchDir, USAGE)
  const directory = freshDirectory(options.batchDir)
  const state = readJson(join(directory, 'batch.json'))
  const pidFile = join(directory, 'batch.pid')
  const pid = existsSync(pidFile) ? Number(readFileSync(pidFile, 'utf8')) : null
  let alive = false
  if (pid) { try { process.kill(pid, 0); alive = true } catch { alive = false } }
  console.log(`Batch ${relative(root, directory)}${pid ? `, PID ${pid} ${alive ? 'running' : 'ended'}` : ''}: ${batchSummary(state)}`)
  for (const item of state.items) console.log(`  ${item.label} ${item.mode}: ${item.status}${item.result ? ` ${item.result}` : ''}${item.reasons?.length ? ` (${item.reasons.join('; ')})` : ''}${item.error ? ` (${item.error})` : ''}`)
  return state
}

// --- Command line ---------------------------------------------------------------------------------

function parseRunArguments(args) {
  const options = { mode: 'both', evidence: true }
  const names = { '--block': 'block', '--mode': 'mode', '--model': 'model', '--learner-model': 'learnerModel', '--claude-bin': 'claudeBin', '--out-dir': 'outDir' }
  for (let index = 0; index < args.length; index++) {
    if (args[index] === '--no-evidence') { options.evidence = false; continue }
    const name = names[args[index]]
    const value = args[index + 1]
    assert.ok(name && typeof value === 'string' && value && !value.startsWith('--'), USAGE)
    options[name] = value
    index++
  }
  assert.ok(['manual', 'autopilot', 'both'].includes(options.mode), USAGE)
  return options
}

export async function main(argv = process.argv.slice(2)) {
  const [command, ...given] = argv
  assert.ok(['check', 'run', 'batch', 'batch-status'].includes(command), USAGE)
  const { subject, rest } = takeCourse(given)
  if (command === 'batch') return runBatch(rest, subject)
  if (command === 'batch-status') return batchStatus(rest)
  const sources = checkedSources()
  const walkthrough = forCourse(validateWalkthroughConfig(readJson(resolve(root, WALKTHROUGH_CONFIG))), subject)
  const course = readCourse(walkthrough)
  const options = parseRunArguments(rest)
  if (command === 'check') {
    const blocks = options.block ? [selectBlock(course.blocks, options.block)] : course.blocks.filter(block => !block.from)
    for (const block of blocks) console.log(`${block.label}: ${block.goalIds.length} goal(s), closing task ${block.taskId}, ${seededGoalIds(course, block).length} restored result(s) (${openingGoalIds(course, block).length} opening(s)); ${evidenceFileName(block.label, false)}, ${evidenceFileName(block.label, true)}`)
    console.log(`Block walkthrough configuration checked for ${blocks.length} building block(s); NO MODEL TESTS EXECUTED.`)
    return null
  }
  assert.ok(options.block, USAGE)
  const block = selectBlock(course.blocks, options.block)
  const model = options.model ?? sources.config.model
  const learnerModel = options.learnerModel ?? walkthrough.learnerModel
  for (const value of [model, learnerModel]) assert.match(value, /^claude-[a-z0-9-]{3,60}$/u, 'Invalid model')
  const cli = resolveCli(options.claudeBin)
  assert.ok(compareVersions(cli.version, sources.config.minimumCliVersion) >= 0, `Claude Code ${cli.version} is too old; ${sources.config.minimumCliVersion} or newer is required`)
  const backend = new WalkthroughBackend({ config: sources.config, state: readBackendState() })
  assert.ok(await backend.healthy(), 'The test backend is not reachable. Run: node scripts/claude_plugin_e2e.mjs backend start')
  const connector = await backend.connectorInfo(await backend.accessToken())
  assert.deepEqual(toolInputDifferences(connector), [], 'ai/claude/plugin-e2e/tool-inputs.json no longer equals the connector tools')
  const registered = registeredFiles(walkthrough)
  const modes = options.mode === 'both' ? ['manual', 'autopilot'] : [options.mode]
  // A registered record binds the bytes of its file; a new run never overwrites it.
  for (const mode of modes) assert.ok(!options.evidence || !registered.has(evidenceFileName(block.label, MODES[mode])), `${evidenceFileName(block.label, MODES[mode])} is registered in review.json; remove the record before replacing its evidence`)
  const out = freshDirectory(options.outDir ?? `${RUNS_DIR}/${new Date().toISOString().replaceAll(':', '-')}-${block.label}`)
  assert.ok(!existsSync(out), 'Use a fresh output directory below repository tmp/')
  mkdirSync(out, { recursive: true, mode: 0o700 })
  const bindings = runBindings({ sources, walkthrough, course, cli, connector, model, learnerModel })
  console.log(`Block walkthrough ${block.label} (${block.title}): ${modes.join(' and ')}; coach ${model}, learner ${learnerModel}; output ${relative(root, out)}`)
  const outcomes = await Promise.all(modes.map(mode => runWalkthrough({
    mode, block, course, sources, walkthrough, cli, backend, connector, model, learnerModel,
    log: line => console.log(`[${block.label} ${mode}] ${line}`),
  }).then(outcome => ({ mode, outcome }))))
  // The record is bound to the block it walked: a block or harness changed during the run is walked again.
  const now = selectBlock(readCourse(walkthrough).blocks, block.unitId)
  assert.equal(now.contentSha256, block.contentSha256, 'The building block changed during the run; walk it again')
  assert.deepEqual(harnessDigests(), bindings.harness, 'The walkthrough sources changed during the run; results are not bound to them')
  const records = []
  for (const { mode, outcome } of outcomes) {
    const { document, record } = writeBlockEvidence({ block, mode, course, outcome, bindings, walkthrough, out, evidence: options.evidence, model, learnerModel, sources })
    records.push(record)
    console.log(`[${block.label} ${mode}] ${document.result}${document.reasons.length ? ` (${document.reasons.join('; ')})` : ''}; ${document.durationSeconds} s, estimated ${document.cost.totalUsd} USD (coach ${document.cost.coachUsd}, learner ${document.cost.learnerUsd}); ${relative(root, join(options.evidence ? evidenceDirectoryOf(walkthrough) : out, record.file))}`)
  }
  writeFileSync(join(out, 'records.json'), `${JSON.stringify(records, null, 2)}\n`, { mode: 0o600 })
  if (options.evidence) console.log(`Evidence written into ${relative(root, evidenceDirectoryOf(walkthrough))}: restart the test backend before the next run (a pinned runtime file of the curriculum changed).`)
  console.log('Records for reviews/building-blocks/review.json (not added):')
  console.log(JSON.stringify(records, null, 2))
  if (records.some(record => record.result !== 'confirmed')) process.exitCode = 1
  return records
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(error.message); process.exitCode = 1 })
