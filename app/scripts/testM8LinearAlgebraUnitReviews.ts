// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import type { ProjectedCatalogUnit } from '../src/utils/catalogLearningUnits'
import { fingerprintCurrentCurriculumDocument as digest } from './currentCurriculumCatalog'
import { linearAlgebraUnitContext } from './lib/linearAlgebraUnitContext'
import { reviewAlgebraUnits } from './lib/m8LinearAlgebraUnitReviews'

// A small, isolated edition keeps the regression executable when a real package rightfully stales its evidence.
const fixture = mkdtempSync(join(tmpdir(), 'm8-algebra-units-')), cases = join(fixture, 'reviews/units'), readings = join(fixture, 'reviews/understanding')
const sha = (text: string) => 'sha256:' + createHash('sha256').update(text).digest('hex')
const put = (dir: string, name: string, value: unknown) => {
  const serialized = typeof value === 'string' ? value : JSON.stringify(value)
  writeFileSync(join(dir, name), serialized)
  return { file: name, sha256: sha(serialized) }
}
try {
  mkdirSync(cases, { recursive: true }); mkdirSync(readings)
  const manifest = put(fixture, 'curriculum_manifest.json', { curricula: [{ id: 'course' }] })
  const runner = put(fixture, 'runner.java', 'synthetic runner identity')
  const exam = { reviewStatus: 'released', coveredGoalIds: ['b'], taskContent: '0,5', taskContentEn: '0.5', solutionContent: 'result', scoring: {
    maxPoints: 2, passingPoints: 1.5, steps: [{ id: 'method', points: 2, description: 'show method' }] } }
  const ordinary = (id: string, requires: string[] = []) => ({ id, shortKey: 'linear-algebra-' + id, type: 'atomic', semanticKind: 'curricularAtomic', contains: [], requires })
  const rootGoal = { ...ordinary('unit'), learningUnit: { promise: 'p', promiseEn: 'p', revision: 'v1' }, type: 'cluster', contains: ['open', 'a', 'b', 'exam'] }
  const goals = [rootGoal, { ...ordinary('open'), semanticKind: 'orientation' }, ordinary('a'), ordinary('b',['a']),
    { ...ordinary('exam',['b']), semanticKind: 'practiceAssessment', examData: exam }] as unknown as LearningGoal[]
  const course = { landscapeId: 'course', goals } as SkillLandscape
  const projected = { id: 'unit', openingGoalId: 'open', ownGoalIds: rootGoal.contains, childUnitIds: [] } as unknown as ProjectedCatalogUnit
  const contextSha256 = linearAlgebraUnitContext(new Map(goals.map(g => [g.id,g])), goals[0], fixture)
  const source = { readerA: put(readings, 'unit-review-a.md', 'Independent A'), readerB: put(readings, 'unit-review-b.md', 'Independent B'),
    visuals: put(readings, 'unit-visuals.md', 'visual review'), synthesis: put(readings, 'unit-synthesis.md', 'synthesis'),
    profiles: put(readings, 'unit.jsonl', ['a','b'].map(goalId => JSON.stringify({ landscapeId: 'course', goalId, status: 'needs_human_review', reviewAuthority: 'ai_candidate', evidenceLevel: 'E1', maximumClaimScope: 'G1', profile: { applicationCaseBriefs: [{ id: 'one' }, { id: 'two' }] } })).join('\n')) }
  put(readings, 'review-index.json', { landscapeId: 'course', reviews: [{ unitId: 'unit', contextSha256, ...source }] })
  const record = { unitId: 'unit', contextSha256, readings: source, entryAndOutcome: 'entry and outcome', coreAndExtensions: 'core only',
    actions: [{ goalId: 'a', action: 'read', firstUse: {} }, { goalId: 'b', action: 'apply', firstUse: { a: 'read the input' } }],
    assessments: [{ goalId: 'exam', firstUse: { b: 'uses the method' }, validAlternative: 'second valid method', alternativeCriteria: ['method'],
      minorError: 'one arithmetic slip', minorSlipMaximumDeduction: 0.5,
      omissions: [{ goalId: 'b', performance: 'method', withheldSteps: ['method'], ceiling: 0, requiredToPass: true }] }] }
  const writeCases = (records: unknown[]) => put(cases, 'cases.json', { schemaVersion: 1, landscapeId: 'course', cases: records })
  writeCases([record])
  const fingerprint = digest({ taskRevision: digest({ taskContent: exam.taskContent, solutionContent: exam.solutionContent }),
    rubricRevision: digest(exam.scoring), taskContentEn: exam.taskContentEn })
  const trace = { schemaVersion: 1, autoPilot: false, completedAt: '2026-12-13T00:00:00Z', sourceFiles: { 'curriculum_manifest.json': manifest.sha256.slice(7) },
    goalBindings: Object.fromEntries(goals.map(g => [g.id, digest(g)])), goalOrder: ['open','a','b','exam'], assessments: { exam: {
      resumedGoalId: 'exam', retryGoalId: 'exam', savedGoalId: 'exam', feedbackGuidanceReturned: true,
      incompleteScore: 0, earnedPoints: 1.5, passingPoints: 1.5, fingerprint } }, practicedCards: [], verifiedCards: [], masteredGoals: 4, courseComplete: true }
  const index = { runnerSha256: runner.sha256, manual: put(cases, 'manual.json', trace), autopilot: put(cases, 'autopilot.json', { ...trace, autoPilot: true }) }
  const writeIndex = () => put(cases, 'runs.json', index)
  writeIndex()
  const check = (edition = course) => reviewAlgebraUnits(edition, [projected], fixture, join(fixture, runner.file))[0]
  assert.equal(check().didacticReview, 'reviewedWithOpenFeedback')
  assert.equal(check().teaching.profileEvidence?.[0].evidenceLevel, 'E1')
  const exchanges = ['manual','autopilot'].map(mode => ({ mode, assessmentId: 'exam', materialFingerprint: fingerprint, firstScore: 0, retryScore: 2,
    submittedWork: 'candidate only names the result', feedback: 'show the missing method', retryWork: 'complete calculation', observedNextGoalId: null, nextFrontierGoalIds: [],
    turns: [
      { learnerMessage: 'start the exam', coachMessages: ['exam ready'], activeGoalId: 'exam', verifiedExamPassCount: 0 },
      { learnerMessage: 'candidate only names the result', coachMessages: ['show the missing method'], activeGoalId: 'exam', verifiedExamPassCount: 0 },
      { learnerMessage: 'retry', coachMessages: ['exam ready'], activeGoalId: 'exam', verifiedExamPassCount: 0 },
      { learnerMessage: 'complete calculation', coachMessages: ['passed'], activeGoalId: null, verifiedExamPassCount: 1 },
    ] }))
  const exchange = put(cases, 'unit-feedback.json', { unitId: 'unit', contextSha256, observer: 'fixture host', source: 'synthetic test transcript', records: exchanges })
  const review = put(cases, 'unit-feedback-review.json', { unitId: 'unit', exchangeSha256: exchange.sha256, reviewer: 'second fixture reader', authority: 'AI',
    decisions: exchanges.map(e => ({ mode: e.mode, decision: 'supported', scoreRationale: 'method originally absent', individualCorrection: 'specific missed step', nextAction: 'course completion' })) })
  writeCases([{ ...record, feedback: { exchange, review } }])
  assert.equal(check().didacticReview, 'accepted')
  const inconsistentObservations = [
    { turn: 1, changes: { coachMessages: ['the recorded feedback was never delivered'] }, error: /delivered coach message/ },
    { turn: 1, changes: { verifiedExamPassCount: 1 }, error: /pass was recorded before/ },
    { turn: 3, changes: { verifiedExamPassCount: 0 }, error: /No new receipt/ },
    { turn: 3, changes: { activeGoalId: 'exam' }, error: /observed active goal/ },
  ]
  for (const { turn, changes, error } of inconsistentObservations) {
    const records = structuredClone(exchanges)
    Object.assign(records[0].turns[turn], changes)
    const changed = put(cases, exchange.file, { unitId: 'unit', contextSha256, observer: 'fixture host', source: 'test transcript', records })
    const changedReview = put(cases, review.file, { unitId: 'unit', exchangeSha256: changed.sha256, reviewer: 'second fixture reader', authority: 'AI',
      decisions: exchanges.map(e => ({ mode: e.mode, decision: 'supported', scoreRationale: 'method', individualCorrection: 'specific missed step', nextAction: 'completion' })) })
    writeCases([{ ...record, feedback: { exchange: changed, review: changedReview } }])
    assert.match(check().learnerFeedback.reason ?? '', error)
  }
  const inflated = put(cases, exchange.file, { unitId: 'unit', contextSha256, observer: 'fixture host', source: 'synthetic test transcript',
    records: exchanges.map(e => ({ ...e, retryScore: 3 })) })
  const newReview = put(cases, review.file, { unitId: 'unit', exchangeSha256: inflated.sha256, reviewer: 'second fixture reader', authority: 'AI',
    decisions: exchanges.map(e => ({ mode: e.mode, decision: 'supported', scoreRationale: 'method', individualCorrection: 'specific missed step', nextAction: 'completion' })) })
  writeCases([{ ...record, feedback: { exchange: inflated, review: newReview } }])
  assert.match(check().learnerFeedback.reason ?? '', /Retry score outside/)
  const unbound = put(cases, exchange.file, { unitId: 'unit', contextSha256, observer: 'fixture host', source: 'headless connector',
    records: exchanges.map(e => ({ ...e, loadedPlugin: { name: 'changed', version: '0' } })) })
  const unboundReview = put(cases, review.file, { unitId: 'unit', exchangeSha256: unbound.sha256, reviewer: 'second fixture reader', authority: 'AI',
    decisions: exchanges.map(e => ({ mode: e.mode, decision: 'supported', scoreRationale: 'method', individualCorrection: 'specific missed step', nextAction: 'completion' })) })
  writeCases([{ ...record, feedback: { exchange: unbound, review: unboundReview } }])
  assert.match(check().learnerFeedback.reason ?? '', /Missing the backend sources for the headless exchange/)
  put(cases, review.file, 'replaced judgment')
  assert.equal(check().learnerFeedback.state, 'open')
  writeCases([{ ...record, actions: [record.actions[0], { ...record.actions[1], firstUse: {} }] }])
  assert.equal(check().firstUse.state, 'open')
  writeCases([record, record]); assert.match(check().teaching.reason ?? '', /Ambiguous/)
  writeCases([]); assert.match(check().teaching.reason ?? '', /Missing/)
  writeCases([{ ...record, readings: { ...record.readings, readerA: record.readings.readerB } }]); assert.equal(check().teaching.state, 'open')
  writeCases([record])
  const changed = structuredClone(course); changed.goals[2].description = 'changed'
  assert.equal(check(changed).teaching.state, 'open'); assert.equal(check(changed).walks[0].state, 'open')
  index.manual = put(cases, 'manual.json', { ...trace, goalOrder: ['open','b','a','exam'] }); writeIndex()
  assert.match(check().walks[0].reason ?? '', /Preparation not shown/); assert.equal(check().walks[1].state, 'verified')
  index.manual = put(cases, 'manual.json', { ...trace, autoPilot: true }); writeIndex()
  assert.match(check().walks[0].reason ?? '', /Wrong AutoPilot mode/)
  rmSync(join(cases, 'autopilot.json')); assert.equal(check().walks[1].state, 'open')
  assert.notEqual(check().didacticReview, 'accepted')
  console.log('Unit-level decisions require distinct current readings, complete first-use explanations, two ordered coach visits and individually reviewed feedback.')
} finally { rmSync(fixture, { recursive: true, force: true }) }
