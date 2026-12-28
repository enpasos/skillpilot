// SPDX-License-Identifier: Apache-2.0
/**
 * Renews the digests that bind the Mathematics catalog after reviewed edits of tasks and texts, in one run instead of
 * seven edits by hand: the semantic-kind ledger, the calendar pins, the review bindings of the course's task series and
 * the current offer receipt of the Physics arrow check, which lists every catalog. It changes no decision and no text.
 *
 *   npx tsx scripts/renewMathCourseBindings.ts --goal <goalId> [--goal <goalId> ...] [--before <file>] [--write]
 *
 * After an edit of a goal's text, prerequisites, tags or picture, --before names the catalog as it stood before the edits
 * (git show <commit>:<catalog> > <file>). The calendar pins then keep what each goal had, once and for good.
 * Name every goal whose catalog entry changed. Only these entries of the ledger are renewed; many older entries are bound
 * to the text of their review on purpose, and the ledger's own checks report a changed goal that was not named. The
 * package digest needs the compiled release model and follows with
 * `scripts/renew_math_package_digest.sh`.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { SkillLandscape } from '../src/landscapeTypes'
import { buildCurrentArrowWarningSuccessor } from '../../scripts/physics_arrow_applicability_review'
import { fingerprintSemanticKindSourceGoal } from './goalBookModel'
import { projectOutLearningUnits } from './learningUnitLayerProjection'
import { authoredBlockBindings } from './lib/authoredAssessmentReview'
import { goalsBeforeEnglishImages } from './lib/goalsBeforeEnglishImages'
import { mathCourseTasks } from './lib/mathCourseTasks'
import { winningsAndSuccessCounts } from './lib/mathCourseTaskSeries'
import { recordMathGoalEditions, renewMathCoursePins, type MathCoursePrerequisiteDelta } from './mathDurationStagePlacementPolicy'

const root = resolve(import.meta.dirname, '../..')
const quality = 'curricula/DE/Gymnasium/quality/'
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
const args = process.argv.slice(2)
const named: string[] = []
let write = false
let before: SkillLandscape | undefined
while (args.length) {
  const arg = args.shift()
  if (arg === '--write') write = true
  else if (arg === '--goal' && args[0]) named.push(args.shift()!)
  else if (arg === '--before' && args[0]) before = read(args.shift()!)
  else throw new Error('Usage: renewMathCourseBindings.ts --goal <goalId> [--goal <goalId> ...] [--before <file>] [--write]')
}

const catalog: SkillLandscape = read('curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json')
const goals = new Map(catalog.goals.map(goal => [goal.id, goal]))
const ledgerPath = quality + 'release-model/mathematik.semantic-kinds.json'
const ledger = read(ledgerPath) as {
  counts: Record<string, number>; decisions: ({ goalId: string; sourceFingerprint: string } & Record<string, string>)[]
}
const current = (row: { goalId: string }) => {
  const goal = goals.get(row.goalId)
  if (!goal) throw new Error(`The ledger names a goal the catalog no longer has: ${row.goalId}`)
  return fingerprintSemanticKindSourceGoal(goal as unknown as Record<string, unknown>)
}
if (!named.length) throw new Error('Name the changed goals')
for (const goalId of named) {
  const row = ledger.decisions.find(entry => entry.goalId === goalId)
  if (row) row.sourceFingerprint = current(row)
  // A new edition of a closing task joins the ledger as what it is. Any other new goal needs a decision of its own.
  else if (goals.get(goalId)?.nodeKind === 'exam') {
    ledger.decisions.push({
      goalId, sourceFingerprint: current({ goalId }), semanticKind: 'practiceAssessment',
      decisionStatus: 'authoritative', decisionBasis: 'reviewed-current-pilot-practice-assessment',
    })
    ledger.counts.practiceAssessment++
    ledger.counts.total++
  } else throw new Error(`Not in the ledger and no closing task: ${goalId}`)
}
// A new ordinary goal enters the ledger by hand with its review. The counts follow the rows.
for (const kind of Object.keys(ledger.counts)) {
  ledger.counts[kind] = kind === 'total' ? ledger.decisions.length : ledger.decisions.filter(row => row.semanticKind === kind).length
}
const profiles = ['1.3', '1.5'].map(version =>
  `contracts/curriculum-package/v${version}/profiles/de-gymnasium-mathematik-release-model-v${version}.profile.json`)
  .map((path): [string, unknown] => {
    const text = readFileSync(resolve(root, path), 'utf8')
    const goalCount = /"goals": \d+/gu
    if (text.match(goalCount)?.length !== 1) throw new Error(`Expected one goal count in ${path}`)
    return [path, text.replace(goalCount, `"goals": ${catalog.goals.length}`)]
  })

const pinPath = 'app/scripts/config/math-course-prerequisite-replay-20261217.json'
const delta = read(pinPath) as MathCoursePrerequisiteDelta
const courseTasks = delta.courseTasks.tasks
// A closing task that joined the course gets its row here. The replay below checks it like the earlier ones. A task that a
// later edition replaced keeps its row and moves with it into the archive.
for (const { goalId, alsoRequires } of mathCourseTasks) {
  const parent = catalog.goals.find(goal => goal.contains?.includes(goalId))
  if (!parent) throw new Error(`The catalog holds no closing task ${goalId}`)
  const row = courseTasks.find(task => task.goalId === goalId) ?? { goalId, parentId: '', currentSha256: '' }
  if (!row.parentId) courseTasks.push(row)
  row.parentId = parent.id
  delete row.alsoRequires
  if (alsoRequires) row.alsoRequires = alsoRequires
}
// An ordinary goal that is missing in the catalog before the edits joined the course as well.
const courseGoals = delta.courseGoals?.goals ?? []
for (const goalId of before ? named : []) {
  const goal = goals.get(goalId)
  if (goal?.type !== 'atomic' || goal.nodeKind || before!.goals.some(old => old.id === goalId) || courseGoals.some(row => row.goalId === goalId)) continue
  courseGoals.push({ goalId, parentId: catalog.goals.find(parent => parent.contains?.includes(goalId))!.id, currentSha256: '' })
}
if (courseGoals.length) delta.courseGoals ??= { goals: courseGoals, previousCatalogSha256WithoutLearningUnits: '' }
const live = goalsBeforeEnglishImages(projectOutLearningUnits(catalog))
if (before) {
  const added = new Set([...courseTasks, ...courseGoals].map(row => row.goalId))
  const goalEditions = recordMathGoalEditions({ goals: live.goals.filter(goal => !added.has(goal.id)) },
    goalsBeforeEnglishImages(projectOutLearningUnits(before)), delta.goalEditions)
  if (goalEditions) delta.goalEditions = goalEditions
  else delete delta.goalEditions
}
const pins = renewMathCoursePins(live, delta)
const { blocks } = read('scripts/config/canonical-course-mathematik.json')
const series = authoredBlockBindings(root, catalog, blocks, winningsAndSuccessCounts)
const receiptPath = read('scripts/config/physics-arrow-current-receipts.json').k4CurrentOffer as string

const files: [string, unknown][] = [
  ...profiles,
  [ledgerPath, ledger],
  [pinPath, pins],
  ['curricula/DE/Gymnasium/' + winningsAndSuccessCounts.review + 'assessments.actual.json', series.receipts],
  ['curricula/DE/Gymnasium/' + winningsAndSuccessCounts.review + 'review-bindings.actual.json', series.bindings],
  [receiptPath, buildCurrentArrowWarningSuccessor(root)],
]
let stale = 0
for (const [path, value] of files) {
  const body = typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n'
  const same = body === readFileSync(resolve(root, path), 'utf8')
  if (!same) stale++
  if (!same && write) writeFileSync(resolve(root, path), body)
  console.log(`${same ? 'current' : write ? 'renewed' : 'stale  '} ${path}`)
}
if (stale && !write) process.exitCode = 1
