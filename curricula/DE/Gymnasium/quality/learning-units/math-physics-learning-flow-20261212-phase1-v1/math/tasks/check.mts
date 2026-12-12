// SPDX-License-Identifier: Apache-2.0
// Verify the two task revisions, an excluded historical task and the actual course offers.
// Run from the repository root with app/node_modules/.bin/tsx.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadCanonicalCatalog } from '../../../../../../../../app/scripts/deriveKnowledgeContext.ts'
import { fingerprintSemanticKindSourceGoal } from '../../../../../../../../app/scripts/goalBookModel.ts'
import { assessmentReviewRevisions } from '../../../../../../../../app/scripts/lib/learningUnitContracts.ts'
import { KnowledgeContextIndex } from '../../../../../../../../app/scripts/lib/knowledgeContext.ts'
import { projectSourceViewUnitsBoth } from '../../../../../../../../app/scripts/lib/viewLearningUnits.ts'
import {
  fingerprintPrerequisiteReductionRecord, loadVerifiedPrerequisiteReductionContext,
  reviewBindingGoal, verifiedPrerequisiteReductionSummary,
} from '../../../../../../../../app/scripts/prerequisiteReductionProof.ts'
import type { SkillLandscape } from '../../../../../../../../app/src/landscapeTypes.ts'

const sha256 = (text: string) => createHash('sha256').update(text).digest('hex')
const digest = (value: unknown) => sha256(JSON.stringify(value))
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const delta = read(resolve(import.meta.dirname, 'catalog-delta.actual.json'))
const audit = read(resolve(import.meta.dirname, 'task-correction.successor.actual.json'))
const gym = 'curricula/DE/Gymnasium'
const base = loadCanonicalCatalog()
const index = new KnowledgeContextIndex(base)
const math = read(delta.catalogPath)
const ledger = read(gym + '/quality/release-model/mathematik.semantic-kinds.json')
const goal = (prefix: string) => {
  const found = math.goals.filter((g: { id: string }) => g.id.startsWith(prefix))
  assert.equal(found.length, 1)
  return found[0]
}
const exp = goal('c87597fd')
const trig = goal('3b1f0646')
const old = goal('af7905d0')
assert.equal(old.extendedData.applicabilityProjection, 'excluded')
assert.deepEqual(old.examData.coveredGoalIds, [])
assert.equal(old.examData.scoring.passingPoints, 5)
assert.equal((1200 * 0.82 ** 3).toFixed(1), '661.6')
assert.equal(delta.changes.length, 2)
assert.equal(audit.rows.length, 2)
const proof = await loadVerifiedPrerequisiteReductionContext()
const summary = verifiedPrerequisiteReductionSummary(proof)!
assert.equal(summary.registryDigest, audit.registry.digest)
assert.equal(summary.registryPath, audit.registry.path)
const registry = read(summary.registryPath)
for (const current of [exp, trig]) {
  const { id, titleEn, descriptionEn, requires, examData } = current
  const change = delta.changes.find((row: { goalId: string }) => row.goalId === id)
  const task = audit.rows.find((row: { goalId: string }) => row.goalId === id)
  const prior = { ...current, examData: change.previousExamData }
  delete prior.titleEn
  delete prior.descriptionEn
  assert.equal(digest(prior.examData), task.previousExamDataSha256)
  assert.equal(digest(examData), task.currentExamDataSha256)
  assert.equal(digest(examData), change.currentExamDataSha256)
  assert.deepEqual(assessmentReviewRevisions(prior), task.previousReviewRevisions)
  assert.deepEqual(assessmentReviewRevisions(current), task.currentReviewRevisions)
  assert.equal(examData.reviewStatus, 'released')
  assert.equal(task.review.revised.verdict, 'pass')
  const reviewed = { id, titleEn, descriptionEn, requires, examData: { ...examData, reviewStatus: 'needs_review' } }
  delete reviewed.examData.reviewNote
  assert.equal(sha256(JSON.stringify(reviewed, null, 2) + '\n'), task.review.revised.sha256)
  const binding = task.binding
  const key = math.landscapeId + ':' + id
  const transfer = registry.transfers.find((row: { source: string }) => row.source === key)
  assert.equal(!!transfer, current === trig)
  assert.equal(fingerprintPrerequisiteReductionRecord(prior), binding.priorDigest)
  assert.equal(fingerprintPrerequisiteReductionRecord(current), binding.currentDigest)
  if (transfer) {
    assert.equal(binding.priorDigest, transfer.frozenGoalDigest)
    assert.notEqual(binding.currentDigest, transfer.frozenGoalDigest)
  }
  assert.deepEqual(reviewBindingGoal(proof, key, current), current)
  const decision = ledger.decisions.find((row: { goalId: string }) => row.goalId === id)
  assert.equal(decision.sourceFingerprint, fingerprintSemanticKindSourceGoal(current))
  assert.equal(decision.sourceFingerprint, binding.currentLedgerSourceFingerprint)
  assert.equal(decision.semanticKind, 'practiceAssessment')
  assert.deepEqual(requires, task.knowledgeContext.directRequires)
  assert.deepEqual(examData.coveredGoalIds, prior.examData.coveredGoalIds)
  assert.deepEqual(examData.coveredGoalIds, task.retainedCoverage)
  const secured = index.context(id).secured.flatMap(group => group.goals.map(g => g.id))
  assert.equal(secured.length, task.knowledgeContext.securedGoals)
  for (const need of task.retainedCoverage) assert(secured.includes(need))
  const { maxPoints, passingPoints, steps } = examData.scoring
  assert.equal(prior.examData.scoring.passingPoints, 10)
  assert.equal(maxPoints, 20)
  assert.equal(passingPoints, 16)
  assert.equal(steps.length, 4)
  for (const [i, step] of steps.entries()) {
    assert.equal(step.id, prior.examData.scoring.steps[i].id)
    assert.equal(step.points, 5)
    assert(maxPoints - step.points < passingPoints)
    assert(step.description.includes('0,5') && step.descriptionEn.includes('0.5'))
  }
}

// Check with a continuous exponential and a cosine rather than the printed forms.
const rate = Math.log(980 / 500) / 4
const t = Math.log(4) / rate
const N = (h: number) => 500 * Math.exp(rate * h)
const h = (s: number) => 12 + 10 * Math.cos(Math.PI * (s - 15) / 20)
const lo = 15 - 20 * Math.acos(0.8) / Math.PI
const hi = 30 - lo
assert(N(8.22) < 2000 && N(8) < 2000 && N(9) > 2000)
assert(Math.abs(N(t) - 2000) < 1e-8 && Math.abs(N(4 + t / 2) - 1960) < 1e-8)
assert(h(29.1) < 20 && h(10.901) < 20 && h(15) > 20)
for (let i = 0; i <= 40000; i++) {
  const s = i / 1000
  assert.equal(h(s) > 20, s > lo && s < hi)
}
const expectNumber = (task: typeof exp, value: number, precision: number) => {
  const printed = value.toFixed(precision)
  assert(task.examData.solutionContentEn.includes(printed), printed)
  assert(task.examData.solutionContent.includes(printed.replace('.', '{,}')), printed)
}
expectNumber(exp, t, 5)
expectNumber(exp, t / 2, 5)
expectNumber(exp, N(9), 2)
expectNumber(exp, 1500 - 520 * 520 / 1000, 1)
for (const v of [lo, hi, h(0)]) expectNumber(trig, v, 2)

const directory = gym + '/composition-views/mathematik'
const files = readdirSync(directory).filter(name => name.endsWith('.view.json')).sort()
const targets = files.filter(file => {
  const view = read(resolve(directory, file))
  const both = projectSourceViewUnitsBoth(math as SkillLandscape, view, { graph: index.graph })
  const offered = new Set(both.learner.targetOrder).has(exp.id)
  for (const projection of [both.authored, both.learner]) {
    const ids = new Set(projection.targetOrder)
    assert.equal(ids.has(exp.id), offered)
    assert.equal(ids.has(trig.id), offered)
    assert(!ids.has(old.id))
  }
  return offered
})
assert.equal(files.length, audit.projections.matchedViews)
assert.equal(targets.length, audit.projections.targetsEach)
assert.equal(digest(targets), audit.projections.sortedTargetFileNamesSha256)
console.log('Verified D3, D7 and the J10 exclusion in', files.length, 'Mathematics views.')
