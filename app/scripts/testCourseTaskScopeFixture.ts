// SPDX-License-Identifier: Apache-2.0
// The course rule for tasks (Product Owner, 5 December 2026; app/src/utils/courseTaskScope.ts): a course offers a task
// only when everything it requires belongs to the course. Asserts the shared fixture
// (contracts/composition-view/v1.4/examples/course-scope) on the twin of the backend's decision and on the learner
// reading of the unit validator, whose authored reading keeps every task; the backend asserts the same file
// (CourseTaskScopeFixtureTest).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { prepareLandscapeEntries } from '../src/hooks/useLandscapes'
import type { UiGoal } from '../src/goalTypes'
import type { SkillLandscape } from '../src/landscapeTypes'
import {
  courseOfTaskRule, courseOffersGoal, goalInCourse, isCourseRuleTask, singleCourse, tasksOutsideCourse,
} from '../src/utils/courseTaskScope'
import nationalCourseTargets from '../../backend/src/main/resources/curriculum-compatibility/national-course-targets.json'
import { applyCompositionViewProjection } from '../src/utils/compositionViewRuntime'
import { goalMatchesFilters } from '../src/utils/goalFilters'
import { projectSourceViewUnitsBoth } from './lib/viewLearningUnits'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const FIXTURE = 'contracts/composition-view/v1.4/examples/course-scope'
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
type ExpectedCase = {
  id: string; course: 'GK' | 'LK' | null; filter: string | null; stage: string; view: string | null
  excludedTasks: string[]; leftGoals: string[]; offeredTasks: string[]; clustersLeavingTargets: string[]; targets: string[]
}
const expected = read(`${FIXTURE}/expected-course-scope.json`) as {
  subject: string; foreignSubject: string; views: string[]; goals: Record<string, string>
  singleCourse: Array<{ filters: string[]; course: string | null }>
  kinds: Array<{ name: string; goal: UiGoal; task: boolean }>
  cases: ExpectedCase[]
}
const subject = read(`${FIXTURE}/${expected.subject}`) as SkillLandscape
const foreign = read(`${FIXTURE}/${expected.foreignSubject}`) as SkillLandscape
const keyOf = new Map(Object.entries(expected.goals).map(([key, id]) => [id, key]))
const keys = (ids: Iterable<string>) => [...ids].map(id => keyOf.get(id) ?? id).sort()
const [subjectEntry, foreignEntry] = prepareLandscapeEntries([structuredClone(subject), structuredClone(foreign)])
const tasks = subjectEntry.goals.filter(isCourseRuleTask)

// The course a scope is cut to, and which goals the rule reads as tasks.
for (const row of expected.singleCourse) assert.equal(singleCourse(row.filters) ?? null, row.course, `singleCourse ${row.filters.join(',')}`)
assert.equal(singleCourse('gk'), 'GK')
assert.equal(singleCourse('all'), undefined)
for (const row of expected.kinds) assert.equal(isCourseRuleTask(row.goal), row.task, `kind ${row.name}`)
assert.deepEqual(keys(tasks.map(goal => goal.id)), ['aufgabeAufbau', 'aufgabeBuendel', 'aufgabeFremd', 'aufgabeGemeinsam',
  'aufgabeMitApplicabilityLk', 'aufgabeMitGk', 'aufgabeMitLk', 'aufgabeMitReleaseLk', 'aufgabeNurGk', 'aufgabeVertiefung', 'uebungMitLk'])

// Where the rule applies: a canonical Gymnasium subject, not the Bavarian Mathematics view.
const mathematics = { landscapeId: '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', frameworkId: 'canonical-gymnasium-mathematik' }
assert.equal(courseOfTaskRule(mathematics, 'GK', 'DE-BY'), undefined)
assert.equal(courseOfTaskRule(mathematics, 'GK', 'DE-HE'), 'GK')
assert.equal(courseOfTaskRule({ landscapeId: 'course', frameworkId: 'us-mas-university-course' }, 'LK'), undefined)
assert.equal(courseOfTaskRule(subject, 'GK+LK'), undefined)
assert.equal(courseOfTaskRule(subject, ['DE-HE', 'LK']), 'LK')

// Every case: the tasks the course does not offer and the tasks it offers.
let checked = 0
for (const fixture of expected.cases) {
  const at = fixture.id
  const course = courseOfTaskRule(subject, fixture.filter ?? undefined)
  assert.equal(course ?? null, fixture.course, `${at}: course`)
  const outside = tasksOutsideCourse(subjectEntry.goals, course, foreignEntry.goals)
  assert.deepEqual(keys(outside), fixture.excludedTasks, `${at}: excluded tasks`)
  const offered = tasks.filter(goal => goalMatchesFilters(goal, fixture.filter ?? undefined) && !outside.has(goal.id))
  assert.deepEqual(keys(offered.map(goal => goal.id)), fixture.offeredTasks, `${at}: offered tasks`)
  checked++
}
assert.equal(checked, 6)

// Decision E6 (way a): a requirement of another subject is read, never checked, whatever its course tags say.
const byId = new Map([...subjectEntry.goals, ...foreignEntry.goals].map(goal => [goal.id, goal]))
const own = new Set(subjectEntry.goals.map(goal => goal.id))
const foreignTask = byId.get(expected.goals.aufgabeFremd)!
assert.equal(courseOffersGoal(foreignTask, 'GK', id => byId.get(id), goal => own.has(goal.id)), true)
assert.equal(courseOffersGoal(foreignTask, 'GK', id => byId.get(id), () => true), false, 'the foreign goal is LK only')
// Decision E1: a required cluster is read as its atomic goals; one of them outside the course takes the task out.
assert.equal(courseOffersGoal(byId.get(expected.goals.aufgabeBuendel)!, 'GK', id => byId.get(id), goal => own.has(goal.id)), false)
// The course membership of a goal is the backend's (`matchesCourseFilter`): tags and release level, not applicability.
const goal = (key: string) => byId.get(expected.goals[key])!
assert.equal(goalInCourse(goal('releaseLk'), 'GK'), false, 'a release level LK is outside the Grundkurs')
assert.equal(goalInCourse(goal('releaseLk'), 'LK'), true)
assert.equal(goalInCourse(goal('applicabilityLk'), 'GK'), true, 'applicability is not read: a goal without tags belongs to both')
assert.equal(goalMatchesFilters(goal('applicabilityLk'), 'GK'), false, 'the ordinary app filter reads applicability')
assert.equal(courseOffersGoal(goal('aufgabeMitReleaseLk'), 'GK', id => byId.get(id), required => own.has(required.id)), false)
assert.equal(courseOffersGoal(goal('aufgabeMitApplicabilityLk'), 'GK', id => byId.get(id), required => own.has(required.id)), true)
// The fixpoint: the base rule offers a task that requires an excluded task; the course does not.
assert.equal(courseOffersGoal(goal('aufgabeAufbau'), 'GK', id => byId.get(id), required => own.has(required.id)), true)
assert.ok(tasksOutsideCourse(subjectEntry.goals, 'GK', foreignEntry.goals).has(expected.goals.aufgabeAufbau))
assert.ok(!tasksOutsideCourse(subjectEntry.goals, 'GK', foreignEntry.goals).has(expected.goals.verstehenNachUebung),
  'an understanding goal that requires an excluded task is no task of the rule')
// A qualified reference names the same goal.
const qualified = { ...byId.get(expected.goals.aufgabeMitLk)!, requires: [`${subject.landscapeId}:${expected.goals.nurLk}`] }
assert.equal(tasksOutsideCourse([...subjectEntry.goals.filter(goal => goal.id !== qualified.id), qualified], 'GK').has(qualified.id), true)

// The unit validator: its learner reading leaves out the tasks the learner's course does not offer, as the backend does;
// its authored reading keeps them. The course is the learner's stored course, also where the view names none.
let viewsRead = 0
for (const fixture of expected.cases.filter(entry => entry.view && !entry.view.startsWith('merged:'))) {
  const view = read(`${FIXTURE}/${fixture.view}.view.json`) as Record<string, unknown>
  const storedCourse = fixture.course ?? undefined
  const { authored, learner } = projectSourceViewUnitsBoth(subject, view, { materials: [], courseProfile: storedCourse })
  const targetsOf = (projection: typeof authored) => new Set([...projection.units.flatMap(unit => unit.ownGoalIds), ...projection.goalIdsOutsideUnits])
  const authoredTargets = targetsOf(authored), learnerTargets = targetsOf(learner)
  const taskKeys = (targets: Set<string>) => keys(tasks.filter(goal => targets.has(goal.id)).map(goal => goal.id))
  assert.deepEqual(taskKeys(learnerTargets), fixture.offeredTasks, `${fixture.id}: learner reading`)
  for (const key of fixture.excludedTasks) {
    assert.ok(authoredTargets.has(expected.goals[key]), `${fixture.id}: the authored reading keeps ${key}`)
    assert.ok(!learnerTargets.has(expected.goals[key]), `${fixture.id}: the learner reading leaves out ${key}`)
  }
  if (!(view.scope as Record<string, unknown>).courseProfile) {
    // Read from the view alone, the course-neutral view keeps every task: the stored course decides.
    const fromView = targetsOf(projectSourceViewUnitsBoth(subject, view, { materials: [] }).learner)
    for (const key of fixture.excludedTasks) assert.ok(fromView.has(expected.goals[key]), `${fixture.id}: without a stored course ${key} stays`)
  }
  viewsRead++
}
assert.equal(viewsRead, 3)

// Derive every disagreement independently from the approved blocks and the unchanged catalog, in both directions.
// The review must account for exactly these pairs and both active views must place them as regular targets.
for (const [subjectName, counts] of [
  ['mathematik', { GK: 6, LK: 0 }],
  ['physik', { GK: 4, LK: 9 }],
] as const) {
  const catalog = read(`curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_${subjectName.toUpperCase()}.de.json`) as SkillLandscape
  const { blocks } = read(`scripts/config/canonical-course-${subjectName}.json`) as {
    blocks: { id: string; level: string; goalIds: string[]; plannedGoalIds?: string[] }[]
  }
  const [entry] = prepareLandscapeEntries([structuredClone(catalog)])
  const source = new Map(entry.goals.map(goal => [goal.id, goal]))
  for (const profile of ['GK', 'LK'] as const) {
    const expectedPairs = new Map<string, string>()
    for (const block of blocks) {
      if (profile === 'GK' && !['I', 'E', 'G'].includes(block.level)) continue
      for (const id of block.goalIds) {
        if (block.plannedGoalIds?.includes(id)) continue
        if (!goalInCourse(source.get(id)!, profile)) expectedPairs.set(id, block.id)
      }
    }
    const review = nationalCourseTargets.find(row => row.landscapeId === catalog.landscapeId && row.courseProfile === profile)
    assert.equal(expectedPairs.size, counts[profile])
    assert.deepEqual(review?.blockByGoal ?? {}, Object.fromEntries(expectedPairs))
    for (const prefix of ['', 'sekii-']) {
      const file = subjectName === 'mathematik' ? `${prefix}${profile.toLowerCase()}` : `gym-${prefix}physics-${profile.toLowerCase()}`
      const view = read(`curricula/DE/Gymnasium/composition-views/${subjectName}/de-de-${file}.view.json`)
      const { learner } = projectSourceViewUnitsBoth(catalog, view, { materials: [], courseProfile: profile })
      const projected = applyCompositionViewProjection([entry], view)[0]
      for (const [id, block] of expectedPairs) {
        assert.equal(learner.targetNodeIds[id]?.at(-1), block, `${file} must teach ${id} in ${block}`)
        const goal = projected.goals.find(item => item.id === id)!
        assert(goalMatchesFilters(goal, profile))
        assert(!goalMatchesFilters(goal, [profile, 'DE-HE']))
        assert(!goalMatchesFilters(source.get(id)!, profile))
        assert(!goalMatchesFilters(structuredClone(goal), profile), 'the scope is not serialized')
        assert(!goalInCourse(goal, profile), 'a course target never relaxes the task rule')
      }
    }
    if (!review) continue
    const [id, blockId] = [...expectedPairs][0]
    const base = { schoolForm: 'Gymnasium', stage: 'SekII', courseProfile: profile }
    const accepts = (overrides = {}, node = {}, block = blockId, kind = 'tutor') => {
      const view = { landscapeId: catalog.landscapeId, viewId: review.views.SekII, scope: base,
        rootNodes: [{ kind: 'structure', id: block, label: 'Block', children: [{ kind: 'goalEntry', goalId: id, ...node }] }],
        ...overrides }
      const item = { ...source.get(id)!, nodeKind: kind as UiGoal['nodeKind'] }
      const projected = applyCompositionViewProjection([{ ...entry, goals: [item] }], view)[0]
      const goal = projected.goals.find(current => current.id === id)
      return !!goal && goalMatchesFilters(goal, profile)
    }
    assert(accepts())
    assert(!accepts({ viewId: 'other' }))
    assert(!accepts({ scope: { ...base, jurisdiction: 'DE-HE' } }))
    assert(!accepts({}, {}, 'former-section'))
    assert(!accepts({}, { projectionRole: 'prerequisiteOnly' }))
    assert(!accepts({}, { kind: 'canonicalSubtree' }))
    assert(!accepts({}, {}, blockId, 'exam'))
    assert(!accepts({}, {}, blockId, 'memory'))
  }
}

console.log(`Course rule for tasks: ${checked} cases, ${expected.singleCourse.length} course readings and ${expected.kinds.length} kinds hold on the twin and the unit validator.`)
