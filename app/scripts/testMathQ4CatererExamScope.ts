import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'
import type { SkillLandscape } from '../src/landscapeTypes'
import {
  collectCompositionProjectionRoleGoalIds,
  normalizeCompositionView,
} from '../src/utils/authoring/compositionViewAuthoring'
import { fingerprintSemanticKindSourceGoal } from './goalBookModel'
import { projectOutLearningUnits } from './learningUnitLayerProjection'
import { goalBeforeEnglishImage, goalsBeforeEnglishImages } from './lib/goalsBeforeEnglishImages'
import { replayMathCoursePrerequisites } from './mathDurationStagePlacementPolicy'
import {
  fingerprintPrerequisiteReductionRecord,
  loadVerifiedPrerequisiteReductionContext,
  PREREQUISITE_REDUCTION_REGISTRY_PATH,
  reviewBindingGoal,
  type GoalScopedPrerequisiteReductionRegistry,
} from './prerequisiteReductionProof'

const prerequisiteReductionContext = await loadVerifiedPrerequisiteReductionContext()
assert(prerequisiteReductionContext)

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const readJson = (path: string) => JSON.parse(readFileSync(resolve(repoRoot, path), 'utf8'))
const canonicalPath = 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'
const viewDir = 'curricula/DE/Gymnasium/composition-views/mathematik'
const kindPath = 'curricula/DE/Gymnasium/quality/release-model/mathematik.semantic-kinds.json'
const examId = '3095e125-fbb7-51c6-bf12-ffbb1735b9b7'
const coveredIds = [
  'fde351a8-98b1-5d75-b4df-813beb2bbe3c', // model equations and their meaning
  '8d2021d0-aa14-5023-998b-187356de7986', // calculate the cost comparison
  '70f37fda-545f-51dc-a002-c8e435e5c4a5', // interpret the decision in context
  '5836c821-d43b-5c02-9ee5-e86bb87bb054', // state model limitations
]

const rawLandscape = readJson(canonicalPath) as SkillLandscape
const rawGoalById = new Map(rawLandscape.goals.map((goal) => [goal.id, goal]))
const goalById = rawGoalById
const examGoal = goalById.get(examId)
assert(examGoal?.examData, 'Missing Q4 Caterer exam')
const exam = examGoal.examData
assert.deepEqual(examGoal.requires, ['5836c821-d43b-5c02-9ee5-e86bb87bb054'], 'Exam retains its exact current direct preparation basis')
assert.deepEqual(exam.coveredGoalIds, coveredIds, 'Exam coverage must match the four assessed atoms exactly')
assert.deepEqual(examGoal.dimensionTags?.guidingIdeas, ['L1', 'L4'], 'Only number and functional-relation strands are assessed')
assert.deepEqual(exam.coveredStrands, ['L1', 'L4'])

// Keep the literal witnesses for tail cuts 855–857 in the published catalog.
// In the new course, discussing model limitations directly needs both the
// interpretation and the model equations. The four assessed skills stay the same.
const published = replayMathCoursePrerequisites(goalsBeforeEnglishImages(projectOutLearningUnits(rawLandscape)),
  readJson('app/scripts/config/math-course-prerequisite-replay-20261217.json'))
const publishedById = new Map(published.goals.map(goal => [goal.id, goal]))
const [equations, calculation, interpretation, limits] = coveredIds
const common = [examId, limits, 'e03eca28-9a57-5b24-877c-2e63fecee986', 'dd582580-5cd3-55b3-b05e-e1c102533737']
const discussion = '11f7090c-3e44-522f-9b77-1e07cceffc0f'
const plausibility = 'a41761f2-8ba8-5af4-87c1-eb5e4ab1d020'
const checkWitness = (goals: typeof goalById, ...tail: string[]) => {
  const path = [...common, ...tail]
  for (let i = 1; i < path.length; i++) {
    assert(goals.get(path[i - 1])?.requires.includes(path[i]),
      `Missing ${goals === goalById ? 'current' : 'published'} preparation witness: ${path[i - 1]} -> ${path[i]}`)
  }
}
checkWitness(publishedById, calculation)
checkWitness(publishedById, discussion, plausibility, interpretation)
checkWitness(publishedById, discussion, plausibility, interpretation, equations)
checkWitness(goalById, calculation)
checkWitness(goalById, discussion, interpretation)
checkWitness(goalById, discussion, equations)

const kinds = readJson(kindPath) as {
  decisions: Array<{ goalId: string, semanticKind: string, decisionStatus: string, sourceFingerprint: string }>
}
for (const id of coveredIds) {
  const goal = goalById.get(id)
  assert(goal, `Missing assessed goal ${id}`)
  assert.deepEqual(goal.contains, [], `${id}: coverage must name an atomic goal, not a cluster`)
  assert(goal.tags?.includes('GK') && goal.tags.includes('LK'), `${id}: the shared exam must not require an LK-only goal`)
  const decisions = kinds.decisions.filter((entry) => entry.goalId === id)
  assert.equal(decisions.length, 1, `${id}: expected one semantic-kind decision`)
  assert.equal(decisions[0].semanticKind, 'curricularAtomic')
  assert.equal(decisions[0].decisionStatus, 'authoritative')
  const rawGoal = rawGoalById.get(id)! as unknown as Record<string, unknown>
  assert.equal(decisions[0].sourceFingerprint, fingerprintSemanticKindSourceGoal(reviewBindingGoal(
    prerequisiteReductionContext, `${rawLandscape.landscapeId}:${id}`, rawGoal,
  )), `${id}: stale semantic-kind binding`)
}

// The previous interpretation goal was bound to a V9 reduction. Verify its
// original review against the frozen transfer. Today's edited goal has its own
// review and may no longer inherit that fingerprint.
const qualified = rawLandscape.landscapeId + ':' + interpretation
const registry = readJson(PREREQUISITE_REDUCTION_REGISTRY_PATH) as GoalScopedPrerequisiteReductionRegistry
const transfer = registry.transfers.find(item => item.source === qualified)
assert(transfer)
const former = publishedById.get(interpretation)! as unknown as Record<string, unknown>
assert.equal(fingerprintPrerequisiteReductionRecord(former), transfer.frozenGoalDigest)
assert.deepEqual(transfer.reviewedAbsentFields, [])
const reviewed = { ...former, ...transfer.reviewedFields }
assert.equal(fingerprintPrerequisiteReductionRecord(reviewed), transfer.reviewedGoalDigest)
const formerFingerprint = 'sha256:f45a774244fc199cea4c88dd0351bb1e2eb8255a3836f75220902c9030830271'
assert.equal(fingerprintSemanticKindSourceGoal(reviewed), formerFingerprint)
assert.notEqual(fingerprintSemanticKindSourceGoal(former), formerFingerprint)
assert.throws(() => reviewBindingGoal(prerequisiteReductionContext, qualified, former), /snapshot/u)
const current = goalById.get(interpretation)! as unknown as Record<string, unknown>
assert.notEqual(fingerprintSemanticKindSourceGoal(current), formerFingerprint)
assert.deepEqual(reviewBindingGoal(prerequisiteReductionContext, qualified, current), goalBeforeEnglishImage(current))

// The unchanged assessment itself still needs its verified reduction.
const rawExam = examGoal as unknown as Record<string, unknown>
const examKey = rawLandscape.landscapeId + ':' + examId
const reviewedExam = reviewBindingGoal(prerequisiteReductionContext, examKey, rawExam)
assert.deepEqual(reviewedExam.requires, coveredIds)
const examDecision = kinds.decisions.find(entry => entry.goalId === examId)!
assert.equal(examDecision.sourceFingerprint, fingerprintSemanticKindSourceGoal(reviewedExam))
assert.notEqual(examDecision.sourceFingerprint, fingerprintSemanticKindSourceGoal(
  reviewBindingGoal(undefined, examKey, rawExam),
), 'The reduced exam needs the verified comparison context')

// A direct GK/LK tag is insufficient if an LK-only prerequisite is hidden
// further upstream in the canonical requires route.
const examined = new Set<string>()
const examining = new Set<string>()
const checkPrerequisites = (id: string) => {
  assert(!examining.has(id), `Requires cycle at ${id}`)
  if (examined.has(id)) return
  const goal = goalById.get(id)
  assert(goal, `Missing prerequisite ${id}`)
  assert(!(goal.tags?.includes('LK') && !goal.tags.includes('GK')), `LK-only prerequisite in GK exam route: ${id}`)
  examining.add(id)
  for (const required of goal.requires ?? []) checkPrerequisites(required)
  examining.delete(id)
  examined.add(id)
}
for (const id of coveredIds) checkPrerequisites(id)
assert(!examined.has(examId), 'Exam cannot be its own transitive prerequisite')

const task = exam.taskContent ?? ''
const solution = exam.solutionContent ?? ''
assert.equal([...task.matchAll(/^\d\. /gmu)].length, 4, 'Expected four task parts')
assert.equal([...solution.matchAll(/^\d\. /gmu)].length, 4, 'Expected four solution parts')
assert.match(task, /nichtnegative ganze Zahl/u, 'Meal count must have a discrete, nonnegative domain')
assert.match(task, /1\. .*Kostenfunktionen.*Bedeutung der Summanden/u)
assert.match(task, /2\. .*kleinste Anzahl Essen.*günstiger/u)
assert.match(task, /3\. .*120.*Entscheiden|3\. Entscheiden.*120/u)
assert.match(task, /4\. .*mindestens zwei Aspekte der Realität/u)
for (const fragment of ['250', '4{,}20', '80', '5{,}10']) {
  assert(task.includes(fragment), `Missing Caterer tariff ${fragment}`)
}

const costA = (meals: number) => 250 + 4.2 * meals
const costB = (meals: number) => 80 + 5.1 * meals
const firstCheaperCount = Math.floor((250 - 80) / (5.1 - 4.2)) + 1
assert.equal(firstCheaperCount, 189)
assert(costA(firstCheaperCount - 1) >= costB(firstCheaperCount - 1))
assert(costA(firstCheaperCount) < costB(firstCheaperCount))
assert.equal(costA(120), 754)
assert.equal(costB(120), 692)
assert.equal(costA(120) - costB(120), 62)
for (const fragment of [
  'K_A(x)=250+4{,}2x', 'K_B(x)=80+5{,}1x',
  '189', 'kleinste mögliche Anzahl Essen',
  'K_A(120)=250+4{,}2\\cdot 120=754',
  'K_B(120)=80+5{,}1\\cdot 120=692',
  '62\\,\\mathrm{EUR}',
  'Qualitätsunterschiede', 'Lieferkosten',
]) {
  assert(solution.includes(fragment), `Missing or changed solution evidence: ${fragment}`)
}
assert.match(solution, /Grundgebühren.*Preise.*pro Essen/u, 'Cost model terms need a contextual interpretation')
assert.match(solution, /keine vollständige Entscheidungsgrundlage/u, 'Model limitations need a qualified conclusion')
assert.equal(exam.scoring?.maxPoints, 20)
assert.deepEqual(exam.scoring?.steps?.map((step) => step.points), [4, 6, 4, 6])
assert.equal(exam.scoring?.steps?.reduce((sum, step) => sum + step.points, 0), 20)

const targetViews: string[] = []
const gkTargetViews: string[] = []
const missingByView: string[] = []
const files = readdirSync(resolve(repoRoot, viewDir)).filter(entry => entry.endsWith('.view.json'))
const archive: Record<string, string> = JSON.parse(gunzipSync(readFileSync(resolve(repoRoot,
  'backend/src/main/resources/curriculum-compatibility/mathematik-20261217.json.gz'))).toString('utf8'))
const withdrawn = new Set<string>(readJson(
  'backend/src/main/resources/curriculum-compatibility/withdrawn-national-tasks-20261225.json')[rawLandscape.landscapeId])
assert.equal(files.length, 100)
assert.equal(Object.keys(archive).length, 5)
assert.deepEqual(Object.keys(archive).sort(), files.filter(name => name.startsWith('de-de-')).sort())
for (const name of files) {
  const view = normalizeCompositionView(readJson(`${viewDir}/${name}`))
  const { targetGoalIds, prerequisiteOnlyGoalIds } = collectCompositionProjectionRoleGoalIds(view.rootNodes, goalById)
  if (Object.hasOwn(archive, name)) {
    const previous = normalizeCompositionView(JSON.parse(archive[name]))
    assert.equal(previous.viewId, view.viewId, name)
    const earlier = collectCompositionProjectionRoleGoalIds(previous.rootNodes, publishedById)
    const upper = name !== 'de-de-seki.view.json'
    for (const id of [examId, ...coveredIds]) assert.equal(earlier.targetGoalIds.has(id), upper, name + ': ' + id)
    // The new isolated upper courses bring in the first three skills from Sek I.
    const isolatedUpper = name.startsWith('de-de-sekii-')
    assert.equal(targetGoalIds.has(limits), upper, name + ': ' + limits)
    // The course closes these skills with a task of its own. The caterer exam stays in the Länder and left the views without a Land.
    assert(withdrawn.has(examId) && !targetGoalIds.has(examId), name + ': ' + examId)
    for (const id of [equations, calculation, interpretation]) {
      assert.equal(targetGoalIds.has(id), !isolatedUpper, name + ': ' + id)
      assert.equal(prerequisiteOnlyGoalIds.has(id), isolatedUpper, name + ': ' + id)
    }
  }
  if (!targetGoalIds.has(examId)) continue
  targetViews.push(name)
  if (name.includes('-gk')) gkTargetViews.push(name)
  const unavailable = coveredIds.filter((id) => !targetGoalIds.has(id) && !prerequisiteOnlyGoalIds.has(id))
  if (unavailable.length) missingByView.push(`${name}: ${unavailable.join(', ')}`)
}
assert(targetViews.length > 0, 'No learner-facing composition view contains the exam')
assert(gkTargetViews.length > 0, 'No GK composition view contains the shared exam')
assert.deepEqual(missingByView, [], `Exam prerequisites are absent in target views:\n${missingByView.join('\n')}`)
console.log(`Q4 Caterer exam: four current GK/LK atoms, four task parts, and ${targetViews.length} target views (${gkTargetViews.length} GK) verified`)
