// SPDX-License-Identifier: Apache-2.0
// From the repository root, run app/node_modules/.bin/tsx <path to this file>.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { auditTransitiveMinimality } from '../../../../../../../app/scripts/auditTransitiveMinimality.ts'
import { loadCanonicalCatalog } from '../../../../../../../app/scripts/deriveKnowledgeContext.ts'
import { fingerprintSemanticKindSourceGoal } from '../../../../../../../app/scripts/goalBookModel.ts'
import { loadVerifiedPrerequisiteReductionContext, reviewBindingGoal } from '../../../../../../../app/scripts/prerequisiteReductionProof.ts'
import { KnowledgeContextIndex } from '../../../../../../../app/scripts/lib/knowledgeContext.ts'
import { assessmentReviewRevisions } from '../../../../../../../app/scripts/lib/learningUnitContracts.ts'
import { checkTwoLanguages } from '../../../../../../../app/scripts/lib/twoLanguageCheck.ts'
import { checkViewLearningUnits } from '../../../../../../../app/scripts/lib/viewLearningUnits.ts'
import { assertW1ScoredPayloads, loadW1GoalIndex, w1RowDigest, W1_SCORED_SUCCESSORS_PATH } from '../../../../../../../app/scripts/lib/w1GoalScopedIndex.ts'
import type { LearningGoal, SkillLandscape } from '../../../../../../../app/src/landscapeTypes.ts'
import katex from '../../../../../../../app/node_modules/katex/dist/katex.mjs'

const gym = 'curricula/DE/Gymnasium/'
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const local = (file: string) => read(resolve(import.meta.dirname, file))
const {changes: [change], previousRequires} = local('catalog-delta.actual.json')
const [row] = local('task-correction.successor.actual.json').rows
const ledger = read(gym + 'quality/release-model/physik.semantic-kinds.json')
const catalog = loadCanonicalCatalog()
const current = new KnowledgeContextIndex(catalog)
type Context = (typeof catalog)[number]
type RawGoal = Context['goals'][number] & LearningGoal & Record<string, unknown>
type RawLandscape = Omit<Context & SkillLandscape, 'goals'> & {goals: RawGoal[]}
const physics = catalog.find(doc => doc.subject === 'Physik')! as RawLandscape
const previous = structuredClone(physics)
const goalId = 'f6a3a602-1e45-5018-b0ff-3d49933cf634'
const examId = 'e1abfda1-f1c4-5b32-a6bd-da605698bf73'
const goal = physics.goals.find(g => g.id === goalId)!
const task = physics.goals.find(g => g.id === examId)!
const oldTask = previous.goals.find(g => g.id === examId)!
const short = (key: string) => key.split(':').at(-1)!.slice(0, 8)
assert.equal(change.goalId, examId)
assert.equal(row.goalId, examId)
oldTask.examData = change.previousExamData
previous.goals.find(g => g.id === goalId)!.requires = previousRequires
assert.deepEqual(previousRequires.map(short), ['9dba2826','5b90066f','571793bd','c63bbffd','c8818eae'])
assert.deepEqual(goal.requires.map(short), ['9dba2826','5b90066f','c8818eae'])
assert.deepEqual(task.requires, [goalId])
const now = task.examData!
assert.deepEqual(now.coveredGoalIds, [goalId])
assert.deepEqual(oldTask.examData!.coveredGoalIds, [goalId])
assert.deepEqual(assessmentReviewRevisions(oldTask), row.previousReviewRevisions)
assert.deepEqual(assessmentReviewRevisions(task), row.currentReviewRevisions)
for (const field of ['taskRevision', 'rubricRevision']) {
  assert.notEqual(row.previousReviewRevisions[field], row.currentReviewRevisions[field])
}
assert.equal(w1RowDigest(now), change.currentExamDataSha256)
assert.equal(w1RowDigest(now), row.currentExamDataSha256)
assert.equal(w1RowDigest(oldTask.examData), row.previousExamDataSha256)
const frozen = loadW1GoalIndex(process.cwd()).scoredPhysicsPayloads
const pins = read(W1_SCORED_SUCCESSORS_PATH).successors
const priorPins = pins.filter((entry: {goalId: string}) => entry.goalId !== examId)
const w1 = (doc: RawLandscape, records: typeof pins) =>
  assertW1ScoredPayloads(process.cwd(), frozen, doc.goals, records)
const status = w1(physics, pins)
assert.equal(status.successors, w1(previous, priorPins).successors + 1)
assert.throws(() => w1(physics, priorPins), /without a successor record/)
const proof = await loadVerifiedPrerequisiteReductionContext()
for (const g of [goal,task]) {
  assert.deepEqual(reviewBindingGoal(proof, physics.landscapeId + ':' + g.id, g), g)
  assert.equal(ledger.decisions.find((d: {goalId: string}) => d.goalId === g.id).sourceFingerprint,
    fingerprintSemanticKindSourceGoal(g))
}
const audit = auditTransitiveMinimality(catalog, catalog.map(doc => doc.landscapeId))
for (const findings of [audit.findings, audit.atomicNormalFormFindings, audit.explicitTypeMismatchFindings]) {
  assert.deepEqual(findings, [])
}
const oldIndex = new KnowledgeContextIndex(catalog.map(doc => doc === physics ? previous : doc))
const affected: string[] = []
for (const doc of catalog) for (const key of current.graph.atomicKeys(doc.landscapeId)) {
  const prior = oldIndex.securedKeys(key), actual = current.securedKeys(key)
  assert.deepEqual(actual.filter(k => !prior.includes(k)), [])
  const lost = prior.filter(k => !actual.includes(k))
  if (!lost.length) continue
  affected.push(short(key))
  assert.deepEqual(lost.map(short).sort(), ['06194412','19f170e4','571793bd','94b48b93','c63bbffd'])
  const covered = current.graph.goal(key).examData?.coveredGoalIds ?? []
  for (const id of covered) assert(!lost.some(k => k.endsWith(':' + id)))
}
assert.deepEqual(affected.sort(), ['36d5b915','41872413','5733c2c5','5c6d2ec8','6d882aac','709e688c','a0f83a92','a94f9b05','e1abfda1','f6a3a602'])
assert.equal(current.securedKeys(physics.landscapeId + ':' + examId).length, row.knowledgeContext.securedGoals)

assert.deepEqual(checkTwoLanguages({goals: [task]}, () => null).findings, [])
const score = now.scoring!
assert.equal(oldTask.examData!.scoring!.passingPoints, 6)
assert.equal(score.passingPoints, 8)
assert.equal(score.maxPoints, 10)
assert.deepEqual(score.steps.map(s => s.points), [4, 3, 3])
for (const step of score.steps) {
  assert(step.description?.includes('erhält dieser Teil 0 BE'))
  assert(step.descriptionEn?.includes('Award zero for the part if its core reasoning is missing'))
}
let formulas = 0
for (const text of [now.taskContent, now.taskContentEn, now.solutionContent, now.solutionContentEn,
    ...score.steps.flatMap(step => [step.description, step.descriptionEn])]) {
  assert(text?.trim())
  const parts = text.split('$')
  assert.equal(parts.length % 2, 1)
  for (let j = 1; j < parts.length; j += 2) {
    katex.renderToString(parts[j], {strict: 'error', throwOnError: true})
    formulas++
  }
}
const normalize = (s: string) => s.replaceAll('{,}', '.')
for (const text of [now.taskContent, now.taskContentEn]) {
  for (const fragment of ['500','0.20','2.0','1.4303','\\Delta s=b\\xi\\sin\\theta','-\\pi/2<\\theta<\\pi/2','\\sin(kq)-\\sin(kp)','k=0','I/I_0=(A/A_0)^2']) {
    assert(normalize(text!).includes(fragment), fragment)
  }
  assert(!text!.includes('\\sin(\\pi u)'))
}
const position = (u: number) => 2000 * Math.tan(Math.asin(u * 500e-9 / 0.00020))
const amplitude = (u: number) => u === 0 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u)
const side = 1.4303
// Sum the equal elemental waves independently of the integration formula.
for (const u of [0, 1, side, 1.5]) {
  const count = 100_000
  let sum = 0
  for (let j = 0; j < count; ++j) {
    const xi = (j + 0.5) / count - 0.5
    sum += Math.cos(2 * Math.PI * u * xi)
  }
  assert(Math.abs((sum / count) ** 2 - amplitude(u) ** 2) < 1e-9)
}
assert.equal(amplitude(0) ** 2, 1)
const reachesScreen = (m: number) => Number.isInteger(m) && m !== 0 && Math.abs(m) < 200_000 / 500
assert.deepEqual([0, -1, 399, 400, -400, 401].map(reachesScreen), [false, true, true, false, false, false])
assert(Math.abs(amplitude(1)) < 1e-14)
assert(Math.abs(position(1) - 5) < 0.00002)
assert(amplitude(side) ** 2 > amplitude(1.5) ** 2)
for (const text of [now.solutionContent, now.solutionContentEn]) {
  for (const result of [position(1).toFixed(6), (2 * position(1)).toFixed(1), position(side).toFixed(2),
      (100 * amplitude(side) ** 2).toFixed(2), 'A/A_0=I/I_0=1', '0<|m|<b/\\lambda=400', '2\\pi\\Delta s/\\lambda=2\\pi u\\xi']) {
    assert(normalize(text!).includes(result), result)
  }
}
let passed = 0
for (let model = 0; model <= 8; model++) for (let width = 0; width <= 6; width++) for (let side = 0; side <= 6; side++) {
  if (model + width + side < 2 * score.passingPoints) continue
  passed++
  assert(Math.min(model, width, side) > 0)
}
assert.equal(passed, 35)
const root = gym + 'composition-views/physik/'
const views = readdirSync(root).filter(name => name.endsWith('.view.json')).sort().map(name => read(root + name))
assert.equal(views.length, 90)
const project = (doc: RawLandscape, index: KnowledgeContextIndex) =>
  checkViewLearningUnits(views, new Map([[doc.landscapeId, doc as SkillLandscape]]), index.graph)
const currentViews = project(physics, current)
const previousViews = project(previous, oldIndex)
assert.deepEqual(currentViews.configurations, previousViews.configurations)
assert.deepEqual(currentViews.report.filter(f => f.level === 1), [])
const offers = currentViews.configurations.filter(({projection: p}) =>
  p.units.some(u => u.ownGoalIds.includes(examId)) || p.goalIdsOutsideUnits.includes(examId))
assert.equal(currentViews.configurations.length, 127)
assert.equal(offers.filter(c => c.viewIds.length === 1).length, 36)
assert.equal(offers.filter(c => c.viewIds.length === 2).length, 36)
for (const {projection: p, label, viewIds} of offers) {
  const owner = (id: string) => p.units.filter(u => u.ownGoalIds.includes(id)).map(u => u.id)
  assert.equal(owner(goalId).length, 1, label)
  assert.deepEqual(owner(examId), owner(goalId), label)
  if (viewIds.length === 1) {
    assert(p.targetOrder?.includes(goalId) && p.targetOrder.includes(examId), label)
    assert(p.targetOrder.indexOf(goalId) < p.targetOrder.indexOf(examId), label)
  }
  if (label.startsWith('de-he-')) assert.deepEqual(owner(goalId), ['physics-q3-light-interference'])
  if (label.startsWith('de-by-')) assert.deepEqual(owner(goalId), ['physics-by-ph12-ga-3'])
}
// The Bavarian geometry demand remains in grade 12, now witnessed by superposition of electric fields.
const demand = read('app/scripts/config/math-foreign-acquisition-demand-v2.json')
for (const course of ['gk', 'lk']) {
  const witnesses = Object.values(demand.views).flat().filter((r: any) =>
    r.goalId.startsWith('06194412') && r.physicsViewId === 'de-by-gym-sekii-physics-' + course)
  assert.equal(witnesses.length, 1)
  const witness = witnesses[0] as {requiresPath: string[]; consumerStructurePath: string[]}
  assert.deepEqual(witness.requiresPath.map(short), course === 'gk'
    ? ['4ca83b3f', '06194412'] : ['455c65ca', '4ca83b3f', '06194412'])
  assert.deepEqual(witness.consumerStructurePath.slice(-2), ['physics-by-year-12', 'physics-by-ph12-ga-1'])
}
console.log({status, affected, formulas, passed, configurations: currentViews.configurations.length, offers: offers.length})
