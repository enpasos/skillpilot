// SPDX-License-Identifier: Apache-2.0
// Run from the repository root with app/node_modules/.bin/tsx.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { auditTransitiveMinimality } from '../../../../../../../app/scripts/auditTransitiveMinimality.ts'
import { loadCanonicalCatalog } from '../../../../../../../app/scripts/deriveKnowledgeContext.ts'
import { fingerprintSemanticKindSourceGoal } from '../../../../../../../app/scripts/goalBookModel.ts'
import { loadVerifiedPrerequisiteReductionContext, reviewBindingGoal } from '../../../../../../../app/scripts/prerequisiteReductionProof.ts'
import { assessmentReviewRevisions } from '../../../../../../../app/scripts/lib/learningUnitContracts.ts'
import { KnowledgeContextIndex } from '../../../../../../../app/scripts/lib/knowledgeContext.ts'
import { projectSourceViewUnitsBoth } from '../../../../../../../app/scripts/lib/viewLearningUnits.ts'
import { checkTwoLanguages } from '../../../../../../../app/scripts/lib/twoLanguageCheck.ts'
import { assertW1ScoredPayloads, loadW1GoalIndex, w1Digest, w1RowDigest, W1_SCORED_SUCCESSORS_PATH } from '../../../../../../../app/scripts/lib/w1GoalScopedIndex.ts'
import type { LearningGoal, SkillLandscape } from '../../../../../../../app/src/landscapeTypes.ts'

const specs = [
  { prefix: '8a1d4093', previous: 18, passing: 25, weights: [6, 6, 6, 6, 6], secured: 146, missing: '37f17e7e', views: 32, readings: 32 },
  { prefix: '2c195204', previous: 10, passing: 14, weights: [6, 6, 5], secured: 4, missing: '6a4c6042', views: 53, readings: 87 },
  { prefix: '2c3f9ee1', previous: 18, passing: 25, weights: [8, 10, 6, 6], secured: 78, views: 32, readings: 32 },
  { prefix: '3791c574', previous: 11, passing: 51, weights: [10, 10, 10, 10, 10, 10], secured: 73, views: 68, readings: 68 },
  { prefix: 'd9d0fc38', previous: 10, passing: 10, weights: [4, 4, 4], secured: 45, views: 72, readings: 72 },
]
const gym = 'curricula/DE/Gymnasium/'
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const local = (file: string) => read(resolve(import.meta.dirname, file))
const methods = '../../math-physics-learning-flow-20261212-methods-v1/tasks/'
const conductor = '../../math-physics-learning-flow-20261212-conductor-v1/tasks/'
const reports = ['', methods, conductor]
const rows = reports.flatMap(folder => local(folder + 'task-correction.successor.actual.json').rows)
const examples = reports.flatMap(folder => local(folder + 'counterexamples.json').rows)
const changes = reports.flatMap(folder => local(folder + 'catalog-delta.actual.json').changes)
const ledger = read(gym + 'quality/release-model/physik.semantic-kinds.json')
const catalog = loadCanonicalCatalog()
const current = new KnowledgeContextIndex(catalog)
type Context = (typeof catalog)[number]
type RawGoal = Context['goals'][number] & LearningGoal & Record<string, unknown>
type RawLandscape = Omit<Context & SkillLandscape, 'goals'> & {goals: RawGoal[]}
const physics = catalog.find(doc => doc.subject === 'Physik')! as RawLandscape
const graphCheck = auditTransitiveMinimality(catalog, catalog.map(doc => doc.landscapeId))
assert.deepEqual(graphCheck.findings, [])
assert.deepEqual(graphCheck.atomicNormalFormFindings, [])
assert.deepEqual(graphCheck.explicitTypeMismatchFindings, [])
const proof = await loadVerifiedPrerequisiteReductionContext()
const byPrefix = (code: string) => {
  const match = physics.goals.filter(goal => goal.id.startsWith(code))
  assert.equal(match.length, 1, code)
  return match[0]
}
const ids = specs.map(s => byPrefix(s.prefix).id)
for (const source of [rows, changes, examples]) {
  assert.deepEqual(source.map((r: {goalId: string}) => r.goalId), ids)
}
const previous = structuredClone(physics)
const frozen = loadW1GoalIndex(process.cwd()).scoredPhysicsPayloads
const pins = read(W1_SCORED_SUCCESSORS_PATH).successors
const pinRows = (goalId: string) => pins.filter((row: {goalId: string}) => row.goalId === goalId)
const w1 = (doc: typeof physics, bindings: typeof pins) =>
  assertW1ScoredPayloads(process.cwd(), frozen, doc.goals, bindings)
const unchangedPins = pins.filter((row: {goalId: string}) => !ids.includes(row.goalId))
const currentStatus = w1(physics, pins)
for (const [i, spec] of specs.entries()) {
  const goal = byPrefix(spec.prefix)
  const {id} = goal
  const old = previous.goals.find(g => g.id === id)!
  old.examData = changes[i].previousExamData
  const prior = old.examData!, now = goal.examData!
  const row = rows[i], probe = examples[i]
  const key = physics.landscapeId + ':' + id
  const relevant = current.securedKeys(key).map(k => k.split(':').at(-1)!)
  assert.equal(relevant.length, spec.secured)
  assert.equal(row.knowledgeContext.securedGoals, spec.secured)
  if (spec.missing) assert(!relevant.includes(byPrefix(spec.missing).id))
  assert.deepEqual(goal.requires, row.knowledgeContext.directRequires)
  assert.deepEqual(now.coveredGoalIds, row.retainedCoverage)
  for (const need of row.retainedCoverage) assert(relevant.includes(need))
  const topics = new Set<string>(probe.steps.flatMap((step: {topics: string[]}) => step.topics))
  assert.deepEqual([...topics].map(k => byPrefix(k).id).sort(), [...row.retainedCoverage].sort())
  assert.deepEqual(reviewBindingGoal(proof, key, goal), goal)
  assert.equal(ledger.decisions.find((d: {goalId: string}) => d.goalId === id).sourceFingerprint,
    fingerprintSemanticKindSourceGoal(goal))
  const material = ['taskContent', 'taskContentEn', 'solutionContent', 'solutionContentEn', 'scoring']
  const isTimeStep = spec.prefix === '3791c574'
  const isConductor = spec.prefix === 'd9d0fc38'
  if (isTimeStep || isConductor) {
    material.push('reviewNote')
    const review = local((isTimeStep ? methods : conductor) + 'review.actual.json')
    assert.equal(review.goalId, id)
    assert.equal(review.currentExamDataSha256, w1RowDigest(now))
    assert.equal(review.reviewedExamDataSha256, w1RowDigest({...now, reviewNote: review.previewNote}))
    for (const field of ['taskRevision', 'rubricRevision']) {
      assert.equal(review.prior[field], row.previousReviewRevisions[field])
      assert.equal(review.reviewed[field], row.currentReviewRevisions[field])
    }
  }
  if (isConductor) {
    assert.deepEqual(goal.requires, [byPrefix('c6355a22').id])
    assert.deepEqual(now.coveredGoalIds, goal.requires)
    for (const code of ['0f6b798b', '71a483ba', 'af3d6bff']) {
      assert(relevant.some(id => id.startsWith(code)), code)
    }
    for (const code of ['bbee4c52', '5ea765ac', '8c9394cb']) {
      assert(!relevant.some(id => id.startsWith(code)), code)
    }
  }
  if (isTimeStep) {
    assert.deepEqual(goal.requires, [byPrefix('ac25ffe3').id])
    assert.deepEqual(now.coveredGoalIds, goal.requires)
    for (const code of ['761a0879', '12260012', 'f39c49c7', 'c9df47fa', '1842da92', 'f6574cdc', 'fc34449a', 'f378917f']) {
      assert(!relevant.some(id => id.startsWith(code)), code)
    }
  }
  const untouched = (exam: object) => Object.entries(exam).filter(([field]) => !material.includes(field))
  assert.deepEqual(untouched(now), untouched(prior))
  assert.equal(now.reviewStatus, 'released')
  assert.deepEqual(checkTwoLanguages({goals:[goal]}, () => null).findings, [])
  assert.equal(w1RowDigest(prior), row.previousExamDataSha256)
  assert.equal(w1RowDigest(now), row.currentExamDataSha256)
  assert.equal(w1RowDigest(now), changes[i].currentExamDataSha256)
  assert.equal(w1RowDigest(now), probe.examDataSha256)
  assert.deepEqual(assessmentReviewRevisions(old), row.previousReviewRevisions)
  assert.deepEqual(assessmentReviewRevisions(goal), row.currentReviewRevisions)
  for (const field of ['taskRevision', 'rubricRevision']) {
    assert.notEqual(row.previousReviewRevisions[field], row.currentReviewRevisions[field])
  }
  assert.equal(pinRows(id).length, 1)
  const without = pins.filter((r: {goalId: string}) => r.goalId !== id)
  const pin = pinRows(id)[0]
  assert.throws(() => w1(physics, without), /without a successor record/)
  assert.throws(() => w1(physics, [...without, {...pin, currentExamDataSha256: pin.frozenExamDataSha256}]), /another current payload/)
  assert.throws(() => w1(physics, [...without, {...pin, successorRecord:{...pin.successorRecord,sha256: w1Digest('wrong')}}]), /successor record bytes/)
  const score = now.scoring!
  assert.equal(prior.scoring!.passingPoints, spec.previous)
  if (isTimeStep) assert.deepEqual([prior.scoring!.maxPoints, score.maxPoints], [12, 60])
  else assert.equal(score.maxPoints, prior.scoring!.maxPoints)
  assert.equal(score.passingPoints, spec.passing)
  assert(score.passingPoints * 100 <= score.maxPoints * 85)
  assert.deepEqual(score.steps.map(s => s.points), spec.weights)
  assert.equal(spec.weights.reduce((a,b) => a+b, 0), score.maxPoints)
  assert.deepEqual(score.steps.map(s => s.id), probe.steps.map((s: {step: string}) => s.step))
  assert.equal(new Set(score.steps.map(s => s.id)).size, score.steps.length)
  for (const [j, step] of score.steps.entries()) {
    assert(step.description?.trim() && step.descriptionEn?.trim())
    const counter = probe.steps[j]
    if (isTimeStep || isConductor) assert.equal(counter.subpoints.reduce((a: number,b: number) => a+b, 0), step.points)
    assert(counter.contradiction && counter.correctiveReason)
    assert.equal(score.maxPoints - step.points, counter.missingCoreMaximum)
    assert(counter.missingCoreMaximum < score.passingPoints)
    if (counter.singleMissingDetail) assert(counter.remainingScore >= score.passingPoints)
  }
  assert(score.maxPoints - 4 * 0.5 >= score.passingPoints)
}

// Recompute the numerical answers independently of the records of the review.
const orbit = byPrefix('8a1d4093').examData!.solutionContentEn!
assert(orbit.includes(`v_a=(0.90/1.10)\\cdot33.0\\,\\mathrm{km/s}=${(0.90 * 33 / 1.10).toFixed(1)}`))
assert(orbit.includes(`${4 ** 1.5} years`))
const quantum = byPrefix('2c3f9ee1').examData!.solutionContentEn!
for (const factor of [1, 2]) {
  const nm = 6.63e-34 / (factor * 3.315e-24) * 1e9
  assert(quantum.includes(`${nm.toFixed(3)}\\,\\mathrm{nm}`))
}
assert(quantum.includes((71 / 73.4).toFixed(4)))
assert(quantum.includes(`${((1 - 71 / 73.4) * 100).toFixed(2)}%`))
for (const sample of [[9, 1, 3, 7], [400, 100, 100, 400]]) {
  const n = sample.reduce((a, b) => a + b)
  assert(quantum.includes(sample.map(count => 100 * count / n + '%').join(', ')))
}

const previousStatus = w1(previous, unchangedPins)
assert.equal(currentStatus.successors, previousStatus.successors + specs.length)
for (const id of ids) assert.throws(() => w1(previous, [...unchangedPins, ...pinRows(id)]), /stale successor entry/)
const oldIndex = new KnowledgeContextIndex(catalog.map(doc => doc === physics ? previous : doc))
for (const key of current.graph.atomicKeys(physics.landscapeId)) {
  assert.deepEqual(current.securedKeys(key), oldIndex.securedKeys(key))
}

// Only compare the assessment revisions here. The separate C2 test reconstructs the six moved entries.
const root = gym + 'composition-views/physik/'
const files = readdirSync(root).filter(name => name.endsWith('.view.json')).sort()
assert.equal(files.length, 90)
type Entry = {id: string; goalId?: string; label?: string; children?: Entry[]}
for (const profile of ['sekii-lk', 'lk-g8', 'lk-g9']) {
  const paths = new Map<string, Entry[]>()
  function walk(nodes: Entry[], path: Entry[]) {
    for (const node of nodes) {
      if (node.goalId) paths.set(node.goalId, path)
      if (node.children) walk(node.children, [...path, node])
    }
  }
  walk(read(root + 'de-he-' + profile + '.view.json').rootNodes, [])
  const path = (prefix: string) => paths.get(byPrefix(prefix).id)!
  for (const id of ['dfa53498', '2aa2ef4b']) assert(path(id).some(e => e.id === 'physics-q3'))
  assert(path('c5413852').some(e => e.id === 'physics-q4'))
  const practice = path('2c3f9ee1').at(-1)!
  assert.equal(practice.id, 'he-physics-topic-b47a2a23-b56d-5433-9036-075d6bb7c782')
  assert.equal(practice.label, 'Übungen Q3 und Q4')
}
const offers = ids.map(() => ({views: 0, readings: 0}))
let readings = 0
for (const name of files) {
  const view = read(root + name)
  const profile = view.scope.courseProfile
  for (const courseProfile of (profile ? [profile] : [undefined,'GK','LK'])) {
    const next = projectSourceViewUnitsBoth(physics as SkillLandscape, view, {graph:current.graph, courseProfile})
    const before = projectSourceViewUnitsBoth(previous as SkillLandscape, view, {graph:oldIndex.graph, courseProfile})
    assert.deepEqual(next, before)
    readings++
    for (const [i,id] of ids.entries()) {
      if (!next.learner.targetOrder!.includes(id)) continue
      if (['8a1d4093', '2c3f9ee1'].includes(specs[i].prefix)) assert.equal(courseProfile, 'LK')
      if (courseProfile === profile) offers[i].views++
      offers[i].readings++
    }
  }
}
assert.equal(readings, 126)
assert.deepEqual(offers, specs.map(({views,readings}) => ({views,readings})))
console.log({previousStatus,currentStatus,readings,offers})
