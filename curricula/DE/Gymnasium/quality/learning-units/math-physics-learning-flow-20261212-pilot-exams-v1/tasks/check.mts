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
import { assertW1ScoredPayloads, loadW1GoalIndex, w1RowDigest, W1_SCORED_SUCCESSORS_PATH } from '../../../../../../../app/scripts/lib/w1GoalScopedIndex.ts'
import type { LearningGoal, SkillLandscape } from '../../../../../../../app/src/landscapeTypes.ts'
import katex from '../../../../../../../app/node_modules/katex/dist/katex.mjs'

// A counterexample loses the entire indicated step. All other steps receive full marks.
const cases = [
  { prefix: '1659e056', weights: [8, 10, 6, 6], missing: 1, capped: 20, offers: 32, secured: 89 },
  { prefix: '82feb329', weights: [6, 7, 8, 9], missing: 2, capped: 22, offers: 64, secured: 51 },
  { prefix: '7e2017d0', weights: [8, 8, 8, 6], missing: 3, capped: 24, offers: 64, secured: 79 },
  { prefix: '11c964ff', weights: [6, 6, 5, 7], missing: 2, capped: 19, offers: 14, secured: 45 },
]
const gym = 'curricula/DE/Gymnasium/'
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const local = (file: string) => read(resolve(import.meta.dirname, file))
const rows = local('task-correction.successor.actual.json').rows
const changes = local('catalog-delta.actual.json').changes
const ledger = read(gym + 'quality/release-model/physik.semantic-kinds.json')
const catalog = loadCanonicalCatalog()
const current = new KnowledgeContextIndex(catalog)
type Context = (typeof catalog)[number]
type RawGoal = Context['goals'][number] & LearningGoal & Record<string, unknown>
type RawLandscape = Omit<Context & SkillLandscape, 'goals'> & {goals: RawGoal[]}
const physics = catalog.find(doc => doc.subject === 'Physik')! as RawLandscape
const previous = structuredClone(physics)
const audit = auditTransitiveMinimality(catalog, catalog.map(doc => doc.landscapeId))
for (const findings of [audit.findings, audit.atomicNormalFormFindings, audit.explicitTypeMismatchFindings]) {
  assert.deepEqual(findings, [])
}
const proof = await loadVerifiedPrerequisiteReductionContext()
const pins = read(W1_SCORED_SUCCESSORS_PATH).successors
const priorPins = structuredClone(pins)
const frozen = loadW1GoalIndex(process.cwd()).scoredPhysicsPayloads
const w1 = (doc: RawLandscape, records: typeof pins) =>
  assertW1ScoredPayloads(process.cwd(), frozen, doc.goals, records)
const status = w1(physics, pins)
for (const table of [rows, changes]) {
  assert.deepEqual(table.map((r: {goalId: string}) => r.goalId.slice(0, 8)), cases.map(c => c.prefix))
}
let formulas = 0
for (const [i, spec] of cases.entries()) {
  const row = rows[i], id = row.goalId
  assert.equal(id, changes[i].goalId)
  const goal = physics.goals.find(g => g.id === id)!
  const old = previous.goals.find(g => g.id === id)!
  old.examData = changes[i].previousExamData
  const prior = old.examData!, now = goal.examData!
  const key = physics.landscapeId + ':' + id
  const secured = current.securedKeys(key).map(k => k.split(':').at(-1)!)
  assert.equal(secured.length, spec.secured)
  assert.equal(row.securedGoals, spec.secured)
  assert.deepEqual(goal.requires, row.directRequires)
  assert.deepEqual(now.coveredGoalIds, row.retainedCoverage)
  for (const need of row.retainedCoverage) assert(secured.includes(need))
  if (spec.prefix === '7e2017d0') assert(!secured.some(id => id.startsWith('3d3e5917')))
  assert.deepEqual(reviewBindingGoal(proof, key, goal), goal)
  assert.equal(ledger.decisions.find((d: {goalId: string}) => d.goalId === id).sourceFingerprint,
    fingerprintSemanticKindSourceGoal(goal))
  const material = ['taskContent', 'taskContentEn', 'solutionContent', 'solutionContentEn', 'scoring']
  const untouched = (exam: object) => Object.entries(exam).filter(([field]) => !material.includes(field))
  assert.deepEqual(untouched(now), untouched(prior))
  assert.equal(now.reviewStatus, 'released')
  assert.deepEqual(checkTwoLanguages({goals: [goal]}, () => null).findings, [])
  assert.equal(w1RowDigest(prior), row.previousEditionSha256)
  assert.equal(w1RowDigest(now), row.currentExamDataSha256)
  assert.deepEqual(assessmentReviewRevisions(old), row.previousReviewRevisions)
  assert.deepEqual(assessmentReviewRevisions(goal), row.currentReviewRevisions)
  for (const field of ['taskRevision', 'rubricRevision']) {
    assert.notEqual(row.previousReviewRevisions[field], row.currentReviewRevisions[field])
  }
  const pos = priorPins.findIndex((r: {goalId: string}) => r.goalId === id)
  assert(pos >= 0)
  const pin = priorPins[pos]
  assert.equal(resolve(pin.successorRecord.path), resolve(import.meta.dirname, 'task-correction.successor.actual.json'))
  // The pendulum already had an intermediate edition. Restore its own successor evidence.
  if (spec.prefix === '1659e056') {
    assert.notEqual(row.previousExamDataSha256, row.previousEditionSha256)
    priorPins[pos] = {...pin, currentExamDataSha256: row.previousEditionSha256, successorRecord: row.previousSuccessor}
  } else {
    assert.equal(row.previousExamDataSha256, row.previousEditionSha256)
    priorPins.splice(pos, 1)
  }
  assert.throws(() => w1(physics, pins.filter((r: {goalId: string}) => r.goalId !== id)), /without a successor record/)
  const score = now.scoring!
  assert.equal(prior.scoring!.passingPoints, i === 3 ? 14 : 18)
  assert.equal(score.maxPoints, prior.scoring!.maxPoints)
  assert.equal(score.passingPoints, i === 3 ? 20 : 25)
  assert(score.passingPoints * 100 <= score.maxPoints * 85)
  assert.deepEqual(score.steps.map(s => s.points), spec.weights)
  assert.equal(spec.weights.reduce((sum, n) => sum + n, 0), score.maxPoints)
  assert.equal(score.maxPoints - spec.weights[spec.missing], spec.capped)
  assert(spec.capped < score.passingPoints)
  for (const step of score.steps) {
    assert(step.description?.includes('erhält dieser Teil 0 BE'))
    assert(step.descriptionEn?.includes('Award zero for the part if its core reasoning is missing'))
  }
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
  // Even the superset of every possible half-point combination must protect each core.
  let checked = 0, passed = 0
  function visit(step: number, earned: number, missing: boolean) {
    if (step === spec.weights.length) {
      checked++
      if (earned >= 2 * score.passingPoints) {
        passed++
        assert(!missing)
      }
      return
    }
    for (let mark = 0; mark <= 2 * spec.weights[step]; mark++) {
      visit(step + 1, earned + mark, missing || mark === 0)
    }
  }
  visit(0, 0, false)
  assert.equal(checked, spec.weights.reduce((product, n) => product * (2 * n + 1), 1))
  assert(passed > 0)
  assert(score.maxPoints - 4 * 0.5 >= score.passingPoints)
  console.log({id, checked, passed, counterexample: spec.capped})
}
const priorStatus = w1(previous, priorPins)
assert.equal(status.successors, priorStatus.successors + 3)
assert.equal(status.unbound, priorStatus.unbound)
const oldIndex = new KnowledgeContextIndex(catalog.map(doc => doc === physics ? previous : doc))
for (const key of current.graph.atomicKeys(physics.landscapeId)) {
  assert.deepEqual(current.securedKeys(key), oldIndex.securedKeys(key))
}
const root = gym + 'composition-views/physik/'
const files = readdirSync(root).filter(name => name.endsWith('.view.json')).sort()
assert.equal(files.length, 90)
const offers = cases.map(() => 0)
let readings = 0
for (const name of files) {
  const view = read(root + name)
  const profile = view.scope.courseProfile
  for (const courseProfile of (profile ? [profile] : [undefined, 'GK', 'LK'])) {
    const next = projectSourceViewUnitsBoth(physics as SkillLandscape, view, {graph: current.graph, courseProfile})
    const before = projectSourceViewUnitsBoth(previous as SkillLandscape, view, {graph: oldIndex.graph, courseProfile})
    assert.deepEqual(next, before)
    readings++
    for (const [i, spec] of cases.entries()) {
      if (!next.learner.targetOrder!.includes(rows[i].goalId)) continue
      if (spec.prefix === '1659e056') assert.equal(courseProfile, 'GK')
      offers[i]++
    }
  }
}
assert.equal(readings, 126)
assert.deepEqual(offers, cases.map(spec => spec.offers))
console.log({priorStatus, status, readings, offers, formulas})
