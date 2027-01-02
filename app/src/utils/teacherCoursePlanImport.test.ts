import assert from 'node:assert/strict'

import type { LearnerCoursePlanLandscapeBaseline } from '../coursePlanTypes'
import { convertLearningGoal, type UiGoal } from '../goalTypes'
import type { LearnerLearningPlanDetail } from '../learnerLearningPlanTypes'
import { materializeLearnerLearningPlanCopy } from './learnerCoursePlanPublication'
import {
  planningBaselineForStoredLearnerPlan,
  storedLearnerPlanImportObstacle,
  teacherCoursePlanFromStoredLearnerPlan,
} from './teacherCoursePlanImport'
import { compareTeacherLearningPlanDraft } from './teacherLearningPlanActivation'

const goal = (id: string, title: string, contains: string[] = []) => convertLearningGoal({
  id, title, description: title, contains, requires: [], weight: 1,
  dimensionTags: { framework: 'flat-test', demandLevel: 'AB1', processCompetencies: [], guidingIdeas: [], phase: 'GLOBAL' },
}, { landscapeId: 'physics' })
const goals: ReadonlyMap<string, UiGoal> = new Map([
  goal('mechanics', 'Mechanik', ['motion', 'forces', 'energy']),
  goal('motion', 'Bewegungen beschreiben'),
  goal('forces', 'Kräfte beschreiben'),
  goal('energy', 'Energie bilanzieren'),
  goal('optics', 'Optik', ['lenses']),
  goal('lenses', 'Linsen untersuchen'),
].map((entry) => [entry.id, entry]))

const storedPlan: LearnerLearningPlanDetail = {
  planId: 'plan-physics',
  revision: 8,
  landscapeId: 'physics',
  planLabel: 'Physik',
  stale: false,
  period: { startDate: '2026-09-09', endDate: '2026-12-18' },
  currentBlock: null,
  nextMilestone: null,
  buffer: { totalWorkdays: 0, remainingWorkdays: 0 },
  nextEligibleGoal: null,
  continueReason: null,
  canContinue: true,
  blocks: [
    { id: 'exam', kind: 'milestone', title: 'Klausur', goalIds: ['mechanics'], date: '2026-12-18' },
    // Saved with the curriculum title, as a section without a title of its own is.
    { id: 'mechanics-block', kind: 'learning', goalId: 'mechanics', title: 'Mechanik',
      startDate: '2026-09-09', endDate: '2026-11-30', atomicGoalIds: ['motion', 'forces', 'energy'] },
    { id: 'reserve', kind: 'buffer', title: 'Reserve', startDate: '2026-12-01', endDate: '2026-12-05', active: false },
  ],
}

// Since the plan was saved the learner passed "motion"; "lenses" was never planned.
const currentScope: LearnerCoursePlanLandscapeBaseline = {
  source: 'learner-planning-landscape-v1',
  curriculumId: 'root',
  landscapeId: 'physics',
  scopeAtomicGoalIds: ['motion', 'forces', 'energy', 'lenses'],
  openAtomicGoalIds: ['forces', 'energy', 'lenses'],
  totalAtomicGoalCount: 4,
  masteredAtomicGoalCount: 1,
  capturedAt: '2026-12-02T08:00:00.000Z',
}

const baseline = planningBaselineForStoredLearnerPlan(storedPlan, currentScope)
assert.deepEqual(baseline?.openAtomicGoalIds, ['motion', 'forces', 'energy', 'lenses'],
  'a goal the stored plan holds stays part of the plan after the learner passed it; open goals can be planned in addition')
assert.equal(baseline?.masteredAtomicGoalCount, 0)

const input = {
  classId: 'device-course', storedPlan, currentScope, goals,
  changedOn: '2026-12-02', recordedAt: '2026-12-02T08:01:00.000Z',
}
const draft = teacherCoursePlanFromStoredLearnerPlan(input)
assert.ok(draft)
assert.deepEqual(draft.blocks, [
  { id: 'exam', kind: 'milestone', title: 'Klausur', goalIds: ['mechanics'], date: '2026-12-18' },
  { id: 'mechanics-block', kind: 'learning', goalId: 'mechanics', startDate: '2026-09-09', endDate: '2026-11-30' },
  { id: 'reserve', kind: 'buffer', active: false, title: 'Reserve', startDate: '2026-12-01', endDate: '2026-12-05' },
], 'the draft holds the stored sections; a title that is the curriculum title is not taken over as an authored one')
assert.equal(draft.schoolYearLabel, 'Physik')
assert.equal(draft.revisionHistory.length, 1, 'taking the plan over is one change that can be undone')

// The purpose of the takeover: an unchanged draft is the plan that is active for the learner.
const copy = materializeLearnerLearningPlanCopy({ plan: draft, fallbackPlanLabel: 'Fach', goals })
assert.equal(copy.ok, true)
if (copy.ok) {
  assert.deepEqual(compareTeacherLearningPlanDraft(draft, copy.copy, storedPlan), { status: 'current', issue: null })
}

// A teacher who reads English sees the section by its English name. The stored plan keeps the name of the curriculum, so the
// same plan is active in both languages, and taking it over does not turn that name into a title of its own.
const englishGoals = new Map(goals).set('mechanics', { ...goals.get('mechanics')!, title: 'Mechanics', extendedData: { compositionMainTitle: 'Mechanik' } })
const englishDraft = teacherCoursePlanFromStoredLearnerPlan({ ...input, goals: englishGoals })
assert.deepEqual(englishDraft?.blocks, draft.blocks)
const englishCopy = materializeLearnerLearningPlanCopy({ plan: draft, fallbackPlanLabel: 'Subject', goals: englishGoals })
assert(englishCopy.ok && copy.ok)
assert.deepEqual(englishCopy.copy.blocks, copy.copy.blocks)
// A plan that an earlier version stored with the English name is the same plan as well.
const storedInEnglish = { ...storedPlan, blocks: storedPlan.blocks.map((block) => block.kind === 'learning' ? { ...block, title: 'Mechanics' } : block) }
assert.deepEqual(teacherCoursePlanFromStoredLearnerPlan({ ...input, goals: englishGoals, storedPlan: storedInEnglish })?.blocks, draft.blocks)

const authoredTitle = teacherCoursePlanFromStoredLearnerPlan({
  ...input,
  storedPlan: { ...storedPlan, blocks: storedPlan.blocks.map((block) => (
    block.kind === 'learning' ? { ...block, title: 'Mechanik bis zu den Herbstferien' } : block)) },
})
assert.equal(authoredTitle?.blocks.find((block) => block.id === 'mechanics-block')?.title, 'Mechanik bis zu den Herbstferien')

assert.equal(storedLearnerPlanImportObstacle(storedPlan, goals), null)
const withUnitAssignment: LearnerLearningPlanDetail = {
  ...storedPlan,
  blocks: storedPlan.blocks.map((block) => block.kind === 'learning'
    ? { ...block, unitAssignment: { sectionGoalId: 'mechanics', revision: '1', fingerprint: 'f' } }
    : block),
}
assert.equal(storedLearnerPlanImportObstacle(withUnitAssignment, goals), 'unit-assignment',
  'a draft has no place for a unit assignment, so the plan is not taken over and the assignment not lost')
assert.equal(teacherCoursePlanFromStoredLearnerPlan({ ...input, storedPlan: withUnitAssignment }), null)

// A section of a view the learner no longer has: the curriculum of today does not hold that topic.
const formerSection: LearnerLearningPlanDetail = {
  ...storedPlan,
  stale: true,
  blocks: [{ id: 'upper-stage', kind: 'learning', goalId: 'composition:former-view:structure:upper-stage',
    title: 'Oberstufe Physik', startDate: '2026-09-09', endDate: '2028-12-31', atomicGoalIds: ['motion'] }],
}
assert.equal(storedLearnerPlanImportObstacle(formerSection, goals), 'unknown-topic')
assert.equal(teacherCoursePlanFromStoredLearnerPlan({ ...input, storedPlan: formerSection }), null)
assert.equal(teacherCoursePlanFromStoredLearnerPlan({ ...input, storedPlan: { ...storedPlan, blocks: [] } }), null,
  'an empty stored plan is no plan to take over')

console.log('Teacher course-plan import tests passed.')
