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
// A course that takes the block of that goal as a whole decides its level: the goal belongs to the course, and so do its tasks.
const foreignGoal = foreignEntry.goals.find(goal => foreignTask.requires?.includes(goal.id))!
assert.equal(goalInCourse(foreignGoal, 'GK'), false, 'in its own subject the goal is LK only')
const closing = { ...foreignTask, id: 'closing-task-of-the-block', requires: [foreignGoal.id], tags: ['LK'] }
assert.ok(!tasksOutsideCourse(subjectEntry.goals, 'GK', [], [foreignGoal, closing]).has(closing.id))
const ownGoal = { ...foreignTask, id: 'task-across-both', requires: [foreignGoal.id, expected.goals.nurLk] }
assert.ok(tasksOutsideCourse([...subjectEntry.goals, ownGoal], 'GK', [], [foreignGoal, closing]).has(ownGoal.id),
  'its own goals keep their level')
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
const lightDetection = '2b778a39-b404-55d4-a242-6e7db3c693d2'
const photonModel = '22bdd29e-00d3-5d43-97d6-8b442b8bfc8c'
for (const [subjectName, counts] of [
  ['mathematik', { GK: 0, LK: 0 }],
  ['physik', { GK: 2, LK: 9 }],
  ['chemie', { GK: 0, LK: 0 }],
  ['biologie', { GK: 0, LK: 0 }],
  ['wirtschaft', { GK: 0, LK: 0 }],
] as const) {
  const catalog = read(`curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_${subjectName.toUpperCase()}.de.json`) as SkillLandscape
  const { blocks } = read(`scripts/config/canonical-course-${subjectName}.json`) as {
    blocks: { id: string; level: string; goalIds: string[]; plannedGoalIds?: string[]; taskId?: string }[]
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
    const excluded = tasksOutsideCourse(entry.goals, profile)
    // Identify each expected exception from the approved course plan, independently
    // of the view and its child order. Teaching a goal alone does not admit a task.
    const closures = blocks.flatMap(block => {
      if (!block.taskId) return []
      const task = catalog.goals.find(item => item.id === block.taskId)
      assert(task)
      if (!task.requires.some(id => expectedPairs.get(id) === block.id)) return []
      assert.equal(task.nodeKind, 'exam')
      assert.equal(task.examData?.reviewStatus, 'released')
      assert.deepEqual(task.examData?.coveredGoalIds?.slice().sort(), [...block.goalIds].sort())
      // Whatever else the exam builds on is taught in another block of the course and carries its tag.
      for (const id of task.requires.filter(id => !block.goalIds.includes(id))) {
        assert(goalInCourse(source.get(id)!, profile))
        assert(blocks.some(other => other.goalIds.includes(id) && (profile === 'LK' || ['I', 'E', 'G'].includes(other.level))))
      }
      return [{ block, task }]
    })
    if (subjectName === 'physik' && profile === 'GK') {
      assert(excluded.has(lightDetection) && excluded.has(photonModel))
      assert(closures.some(({ task }) => task.id === lightDetection))
      assert(!closures.some(({ task }) => task.id === photonModel))
    }
    for (const prefix of ['', 'sekii-']) {
      const file = subjectName === 'mathematik' ? `${prefix}${profile.toLowerCase()}`
        : `gym-${prefix}${{ physik: 'physics', chemie: 'chemistry', biologie: 'biology', wirtschaft: 'economics' }[subjectName]}-${profile.toLowerCase()}`
      const view = read(`curricula/DE/Gymnasium/composition-views/${subjectName}/de-de-${file}.view.json`)
      const { learner } = projectSourceViewUnitsBoth(catalog, view, { materials: [], courseProfile: profile })
      const restored = Object.keys(learner.targetNodeIds).filter(id => excluded.has(id))
      assert.deepEqual(restored.sort(), closures.map(({ task }) => task.id).sort(), file)
      for (const { block, task } of closures) {
        const unit = learner.units.find(unit => unit.id === block.id)
        assert.deepEqual(unit?.ownGoalIds.filter(id => !unit.preparationGoalIds.includes(id)), [...block.goalIds, task.id].sort())
      }
      const projected = applyCompositionViewProjection([entry], view)[0]
      for (const [id, block] of expectedPairs) {
        assert.equal(learner.targetNodeIds[id]?.at(-1), block, `${file} must teach ${id} in ${block}`)
        const goal = projected.goals.find(item => item.id === id)!
        assert(goalMatchesFilters(goal, profile))
        assert(!goalMatchesFilters(goal, [profile, 'DE-HE']))
        assert(!goalMatchesFilters(source.get(id)!, profile))
        assert(!goalMatchesFilters(structuredClone(goal), profile), 'the scope is not serialized')
        assert(!goalInCourse(goal, profile), 'a reviewed teaching target does not change catalog membership')
      }
    }
    if (subjectName === 'physik' && profile === 'GK') {
      // This goal carries both course tags, but only an LK block teaches it. A closing exam that asked for it would leave the GK.
      const gravitationalPotential = 'a42f91a4'
      const taught = blocks.filter(block => block.goalIds.some(id => id.startsWith(gravitationalPotential)))
      assert.deepEqual(taught.map(block => block.level), ['L'])
      const required = taught[0].goalIds.find(id => id.startsWith(gravitationalPotential))!
      assert(goalInCourse(source.get(required)!, 'GK') && goalInCourse(source.get(required)!, 'LK'))
      const changed = structuredClone(catalog)
      changed.goals.find(goal => goal.id === lightDetection)!.requires.push(required)
      for (const file of ['gym-physics-gk', 'gym-sekii-physics-gk']) {
        const view = read(`curricula/DE/Gymnasium/composition-views/physik/de-de-${file}.view.json`)
        const offered = (landscape: SkillLandscape) =>
          Object.hasOwn(projectSourceViewUnitsBoth(landscape, view, { materials: [], courseProfile: 'GK' }).learner.targetNodeIds, lightDetection)
        assert(offered(catalog) && !offered(changed), file)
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

// Exercise the learner reading on a small copy of the real block. The ordinary task
// filter must still reject the earlier assessment even when both tasks cite the same goal.
const physics = read('curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json') as SkillLandscape
const reviewed = nationalCourseTargets.find(row => row.landscapeId === physics.landscapeId && row.courseProfile === 'GK')!
const dataGoal = '5476480f-7ff2-529f-aade-968198c782a9'
const blockId = reviewed.blockByGoal[dataGoal]
const exam = physics.goals.find(item => item.id === lightDetection)!
const covered = exam.examData!.coveredGoalIds!
assert.deepEqual(exam.requires, ['28f6a324-5f5e-5771-91d2-c007f6c275aa', dataGoal, 'd81576e9-0320-5a90-8a1d-cd824981f2f6'])
const slice = physics.goals.filter(item => [...covered, lightDetection, photonModel].includes(item.id))
const target = (goalId: string) => ({ kind: 'goalEntry', goalId })
const regular = [...covered, lightDetection].map(target)
const offered = ({ scope = {}, viewId = reviewed.views.SekII, block = blockId, children = regular,
  closing = {}, teaching = {}, task = lightDetection, followUp = false }: {
  scope?: Record<string, string>; viewId?: string; block?: string; children?: Record<string, unknown>[]
  closing?: Partial<typeof exam>; teaching?: Partial<typeof exam>; task?: string; followUp?: boolean
} = {}) => {
  const view = { landscapeId: physics.landscapeId, viewId,
    scope: { schoolForm: 'Gymnasium', stage: 'SekII', courseProfile: 'GK', ...scope },
    rootNodes: [{ kind: 'structure', id: block, label: 'Block', children }] }
  const goals = slice.map(item => item.id === task ? { ...item, ...closing }
    : item.id === dataGoal ? { ...item, ...teaching } : item)
  if (followUp) {
    goals.push({ ...exam, id: 'follow-up', requires: [task] })
    view.rootNodes.push({ kind: 'structure', id: 'other', label: 'Other', children: [target('follow-up')] })
  }
  const { authored, learner } = projectSourceViewUnitsBoth({ ...physics, goals }, view, { materials: [], courseProfile: 'GK' }, false)
  if (followUp) {
    assert(authored.targetNodeIds['follow-up'])
    assert(!learner.targetNodeIds['follow-up'], 'a dependent task must not inherit the restored closing exam')
  }
  return learner.targetNodeIds[task]?.at(-1) === block
}
assert(offered({ followUp: true }))
assert(offered({ children: [{ ...target(photonModel), projectionRole: 'prerequisiteOnly' },
  ...regular.map(item => ({ ...item, projectionRole: 'target' }))] }))
assert(!offered({ viewId: 'former-view' }))
assert(!offered({ scope: { jurisdiction: 'DE-HE' } }))
assert(!offered({ scope: { stage: 'CrossStage' } }))
assert(!offered({ scope: { courseProfile: 'LK' } }))
assert(!offered({ scope: { schoolForm: 'other' } }))
assert(!offered({ block: 'former-block' }))
assert(!offered({ task: photonModel, children: [...covered.map(target), target(photonModel)] }))
assert(!offered({ children: [target(photonModel), ...regular] }))
assert(!offered({ children: [regular[0], ...regular] }))
assert(!offered({ children: [...regular.slice(1), regular[0]] }))
for (const override of [{ kind: 'canonicalSubtree' }, { projectionRole: 'prerequisiteOnly' }, { projectionRole: 'invalid' }]) {
  for (const id of [dataGoal, lightDetection]) {
    assert(!offered({ children: regular.map(item => item.goalId === id ? { ...item, ...override } : item) }))
  }
}
assert(!offered({ teaching: { nodeKind: 'memory' } }))
assert(!offered({ teaching: { release: { courseLevel: 'LK', status: 'released', examYear: 2026, kind: 'offer' } } }))
assert(!offered({ closing: { nodeKind: undefined } }))
assert(!offered({ closing: { tags: ['LK'] } }))
assert(!offered({ closing: { examData: { ...exam.examData!, reviewStatus: 'draft' } } }))
for (const coveredGoalIds of [covered.slice(1), [...covered, covered[0]], [covered[1], ...covered.slice(1)]]) {
  assert(!offered({ closing: { examData: { ...exam.examData!, coveredGoalIds } } }))
}
for (const requires of [[...exam.requires, photonModel], [...exam.requires, dataGoal], [dataGoal, 'unknown']]) {
  assert(!offered({ closing: { requires } }))
}

console.log(`Course rule for tasks: ${checked} cases, ${expected.singleCourse.length} course readings and ${expected.kinds.length} kinds hold on the twin and the unit validator.`)
