// SPDX-License-Identifier: Apache-2.0
// A task belongs to the unit of what it examines (rule of 3 December 2026, app/src/utils/taskUnitPlacement.ts). Asserts
// the shared fixture of the task family (contracts/composition-view/v1.4/examples/task-units) on the learner's tree as
// the Cockpit builds and sorts it, on the units of the unit validator, on the merged pair of course profiles and in the
// validator's level 2 findings; that the authored view, the rule's input and every stored field stay as they are; the
// goal facts against the unit validator's graph; the projection applier against the tree applier on the real views;
// and the examples of the real catalog (Hessian Physics GK, the linear algebra course).
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { prepareLandscapeEntries, type LandscapeEntry } from '../src/hooks/useLandscapes'
import type { SkillLandscape } from '../src/landscapeTypes'
import { isOrientationGoal, MOVED_TASK_RANK, type UiGoal } from '../src/goalTypes'
import type { CompositionView } from '../src/utils/authoring/compositionViewAuthoring'
import { selectCompositionViewExtensions, type ExtensionSelection } from '../src/utils/authoring/compositionViewLearningUnits'
import { mergeViewUnitProjections, projectViewLearningUnits, viewUnitsAsCourse, type ProjectedViewUnit, type ViewUnitProjection } from '../src/utils/compositionViewUnits'
import { applyCompositionViewProjection, applyPersonalCurriculumProjection } from '../src/utils/compositionViewRuntime'
import { deriveLearnerUnitMapPreview } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { buildLearnerUnitMapProjection } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { buildSortedChildrenMap } from '../src/utils/learnerNavigation/treeSiblingOrder'
import { buildLearnerNavigationProjection, normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import {
  applyTaskUnitPlacement, atomicGoalKind, catalogRequiredAtoms, countTasksExaminingNothing, countTaskUnitPlacement, decideTaskUnitPlacement,
  materialBindsUnit, placeTasksInLearnerTree, placeTasksInViewUnits, shownSectionsAbove, treePlacements, type TaskUnitGraph, type TaskUnitPlacement,
  type TaskUnitTreeOptions,
} from '../src/utils/taskUnitPlacement'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { blockHoldsTask, paperWithTask, type BlockTasks, type CoursePaper } from './lib/courseBlockTasks'
import { UnitGraph, type UnitGraphLandscape } from './lib/learningUnitContracts'
import { readUnitMapMaterials } from './lib/unitLearningMaterialCatalog'
import {
  checkViewLearningUnits, inProfileMergeOrder, projectSourceViewUnits, projectSourceViewUnitsBoth, repositoryUnitMaterials, taskUnitGraphFacts,
} from './lib/viewLearningUnits'
import { projectOutLearningUnits } from './learningUnitLayerProjection'
import { goalsBeforeEnglishImages } from './lib/goalsBeforeEnglishImages'
import { replayMathCoursePrerequisites } from './mathDurationStagePlacementPolicy'
import { physicsViewAtPathA } from './lib/physicsCircuitPredecessor'
import { physicsBeforeCourse } from './lib/physicsCoursePredecessor'
import { collectViewLearningUnitFindings } from './lib/viewLearningUnitRules'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const FIXTURE = 'contracts/composition-view/v1.4/examples/task-units'
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
type View = Record<string, unknown> & { viewId: string; landscapeId: string }
type ExpectedTask = { rule: string; section: string | null; unit: string | null; examines: string[] }
type ExpectedCase = {
  id: string; views: string[]; selections: string[]; personalCurriculum?: 'viewClosure'; tasks: Record<string, ExpectedTask>
  removedSections: string[]; shownSectionAbove: Record<string, string | null>; rootChildren: string[]
  units: Array<{ id: string; parentUnitId: string | null; children: string[]; ownGoals: string[] }>
  targetsOutsideUnits: string[]; counts: Record<string, number>
  findings: Array<{ level: number; rule: string; unitId: string | null; goalId?: string }> | null
}
const expected = read(`${FIXTURE}/expected-task-places.json`) as { subject: string; goals: Record<string, string>; cases: ExpectedCase[]; familyFindings: unknown[] }
const subject = read(`${FIXTURE}/${expected.subject}`) as SkillLandscape
const G = expected.goals
const keyOf = new Map(Object.entries(G).map(([key, id]) => [id, key]))
const keys = (ids: Iterable<string>) => [...ids].map(id => keyOf.get(id) ?? id)
const selectionValue: Record<string, ExtensionSelection> = { absent: undefined, basis: [], maximum: 'maximum' }
const graph = new UnitGraph([subject as never])
const fixtureView = (file: string) => read(`${FIXTURE}/${file}`) as View
const sectionGoalId = (viewId: string, nodeId: string) => `composition:${viewId}:structure:${nodeId}`
const decisions = (placement: TaskUnitPlacement) => Object.fromEntries([...placement.tasks].map(([taskId, place]) =>
  [keyOf.get(taskId) ?? taskId, { rule: place.rule, section: place.sectionId, unit: place.unitId, examines: keys(place.examinedGoalIds).sort() }]))
const sortedObject = <T>(value: Record<string, T>) => Object.fromEntries(Object.entries(value).sort(([left], [right]) => left < right ? -1 : 1))
const unitShape = (projection: ViewUnitProjection) => projection.units.map(unit => ({ id: unit.id, parentUnitId: unit.parentUnitId ?? null,
  ownGoals: keys(unit.ownGoalIds).sort() }))

/** A goal without its place in the tree (`contains`, `extendedData` with its tree order, the runtime rank of a moved task). */
const withoutPlace = (goal: UiGoal): Partial<UiGoal> => {
  const copy: Partial<UiGoal> = { ...goal }
  delete copy.contains
  delete copy.extendedData
  delete copy[MOVED_TASK_RANK]
  return copy
}

/** The atomic goals a view places as targets, with the atoms below a catalog cluster it places (the backend's closure). */
function viewClosure(view: View, landscape: SkillLandscape): string[] {
  const byId = new Map(landscape.goals.map(goal => [goal.id, goal]))
  const atoms = new Set<string>()
  const expand = (goalId: string, seen = new Set<string>()) => {
    if (seen.has(goalId) || !byId.has(goalId)) return
    seen.add(goalId)
    const contains = byId.get(goalId)!.contains ?? []
    if (!contains.length) atoms.add(goalId)
    for (const child of contains) expand(child, seen)
  }
  const visit = (nodes: unknown) => {
    for (const node of Array.isArray(nodes) ? nodes as Array<Record<string, unknown>> : []) {
      if (typeof node.goalId === 'string' && node.projectionRole !== 'prerequisiteOnly') expand(node.goalId)
      visit(node.children)
    }
  }
  visit(view.rootNodes)
  return [...atoms].sort()
}

/**
 * The learner's tree of one view as the Cockpit builds it (`useAppCore`, then the tree's sorted visible children). With
 * `personalCurriculum` the view's closure is the learner's Personal Curriculum, which restores a placed cluster's atoms.
 */
function learnerTree(view: View, landscape: SkillLandscape = subject, materials: TaskUnitTreeOptions['materials'] = [], personalCurriculum = false) {
  const canonical = prepareLandscapeEntries([structuredClone(landscape)])
  const source = personalCurriculum ? [{ ...canonical[0], meta: { ...canonical[0].meta, personalCurriculumProjection: {
    revision: 'atomic-prerequisite-learning-v1' as const, rootLandscapeId: landscape.landscapeId, scopeRevision: 'fixture',
    seedAtomicGoalIds: viewClosure(view, landscape), targetGoalIds: viewClosure(view, landscape), requiredByPaths: {} } } }] : canonical
  const projected = normalizeLearnerProjectedEntries(applyCompositionViewProjection(source, view))
  const authored = personalCurriculum ? applyPersonalCurriculumProjection(projected, source) : projected
  const before = structuredClone(authored)
  const placed = placeTasksInLearnerTree(authored, { canonicalGoals: canonical.flatMap(entry => entry.goals), materials })
  assert.deepEqual(authored, before, `${view.viewId}: the rule never changes its input`)
  const goals = new Map(placed.entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const { childrenByParent, navigationGoals } = buildLearnerNavigationProjection(goals, buildDirectChildrenMap(goals))
  const shown = buildSortedChildrenMap(new Map([...childrenByParent].map(([id, children]) => [id, [...children]])), navigationGoals, 'learner')
  // The learner map of the same tree, as the Cockpit derives it.
  const rootGoals = [...navigationGoals.values()].filter(goal => goal.tags?.includes('root'))
  const visibleGoalIds = new Set<string>()
  const visit = (id: string) => {
    if (visibleGoalIds.has(id)) return
    visibleGoalIds.add(id)
    for (const child of childrenByParent.get(id) ?? []) visit(child)
  }
  rootGoals.forEach(goal => visit(goal.id))
  const input = { rootGoals, goalIndexAll: navigationGoals, visibleGoalIds, visibleChildrenByParent: childrenByParent, language: 'de' as const,
    canonicalGoalIndexAll: new Map(canonical.flatMap(entry => entry.goals).map(goal => [goal.id, goal])) }
  const preview = deriveLearnerUnitMapPreview({ ...input, landscapeSources: canonical })
  const map = buildLearnerUnitMapProjection({ ...input, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  return { authored, placed, goals, shown, map }
}

/** The units of the Cockpit's tree of one view after the rule, as the map and the unit validator read a tree. */
function unitsOfTree(goals: ReadonlyMap<string, UiGoal>, viewId: string): ViewUnitProjection {
  const placedBelow = new Set([...goals.values()].flatMap(goal => goal.contains))
  const roots = [...goals.values()].filter(goal => goal.tags?.includes('root') || (!placedBelow.has(goal.id) && goal.extendedData?.compositionViewId === viewId))
    .map(goal => goal.id)
  return projectViewLearningUnits({ goals, childrenOf: id => (goals.get(id)?.contains ?? []).filter(child => goals.has(child)), roots,
    isOrientation: isOrientationGoal, viewId })
}

// 1. Each single view under each stored choice: the rule's decisions, the learner's tree (the children of each section
// in tree order, the top level, the sections the Cockpit does not show and the shown section above each), the units of
// the unit validator and its level 2 findings. A case with personalCurriculum "viewClosure" holds for the learner's tree
// under that Personal Curriculum (the Cockpit, the backend); the static view, which the validator reads, differs there.
let singleCases = 0
const FIXTURE_VIEWS = ['task-units-gk.view.json', 'task-units-lk.view.json', 'task-units-cases.view.json', 'task-units-cluster-entry.view.json']
const check = checkViewLearningUnits(FIXTURE_VIEWS.map(fixtureView), new Map([[subject.landscapeId, subject]]), graph)
for (const fixture of expected.cases) {
  const sources = inProfileMergeOrder(fixture.views.map(fixtureView))
  for (const selection of fixture.selections) {
    const label = `${fixture.id} (${selection})`
    const selected = sources.map(view => selectCompositionViewExtensions(view, selectionValue[selection]))
    // The units of the unit validator: the authored view and the learner's tree (merged pairs after the merge).
    const both = selected.map(view => projectSourceViewUnitsBoth(subject, view, { graph }))
    const tree = selected.length === 1 ? learnerTree(selected[0], subject, [], !!fixture.personalCurriculum) : undefined
    const learner: ViewUnitProjection = fixture.personalCurriculum
      ? { ...unitsOfTree(tree!.goals, selected[0].viewId), taskPlacement: tree!.placed.placements.get(selected[0].viewId)! }
      : selected.length === 1 ? both[0].learner
        : placeTasksInViewUnits(mergeViewUnitProjections(both.map(item => item.authored)), taskUnitGraphFacts(graph, subject.landscapeId))
    assert.deepEqual(sortedObject(decisions(learner.taskPlacement!)), sortedObject(fixture.tasks), `${label}: the rule's decisions`)
    assert.deepEqual(countTaskUnitPlacement(learner.taskPlacement), fixture.counts, `${label}: counts`)
    assert.deepEqual([...learner.taskPlacement!.removedUnitIds].sort(), fixture.removedSections, `${label}: the sections that leave`)
    assert.deepEqual(unitShape(learner), fixture.units.map(unit => ({ id: unit.id, parentUnitId: unit.parentUnitId, ownGoals: unit.ownGoals })),
      `${label}: units after the rule`)
    assert.deepEqual(keys(learner.goalIdsOutsideUnits), fixture.targetsOutsideUnits, `${label}: targets outside units`)
    // Several moved tasks keep the order of the learner's tree before the rule.
    for (const unit of fixture.units) {
      assert.deepEqual(keys(learner.taskPlacement!.movedInto.get(unit.id) ?? []),
        unit.children.filter(child => fixture.tasks[child]?.rule === 'moves' && fixture.tasks[child].unit === unit.id), `${label}/${unit.id}: moved order`)
    }
    if (!fixture.personalCurriculum) {
      // A closing task is reported with the unit it closes.
      const closing = Object.entries(fixture.tasks).filter(([, task]) => task.rule === 'closesUnitAbove')
      for (const unit of learner.units) {
        assert.deepEqual(keys(unit.closingTaskIds ?? []).sort(), closing.filter(([, task]) => task.unit === unit.id).map(([key]) => key).sort(),
          `${label}/${unit.id}: closing tasks`)
      }
      // The authored view stays as it is: its units are those of the view without the rule.
      for (const [index, view] of selected.entries()) {
        assert.deepEqual(both[index].authored, projectSourceViewUnits(subject, view, { taskPlacement: false }), `${label}: authored units`)
        assert.equal(both[index].authored.taskPlacement, undefined, `${label}: the authored view carries no placement`)
      }
      // The validator's findings of this configuration: noTask and taskOutsideUnits after the rule.
      const configuration = check.configurations.find(item => JSON.stringify([...item.viewIds].sort())
        === JSON.stringify(sources.map(view => view.viewId).sort()) && item.selections.includes(selection))
      assert(configuration, `${label}: validated configuration`)
      const findings = check.report.filter(finding => finding.configuration === configuration.label
        && (finding.rule === 'noTask' || finding.rule === 'taskOutsideUnits'))
        .map(finding => ({ level: finding.level, rule: finding.rule, unitId: finding.unitId ?? null, ...(finding.goalId ? { goalId: keyOf.get(finding.goalId) } : {}) }))
      const order = (items: readonly object[]) => items.map(item => JSON.stringify(item)).sort()
      assert.deepEqual(order(findings), order(fixture.findings ?? []), `${label}: level 2 findings`)
    }
    if (!tree) continue
    // The learner's tree of the single view, as the Cockpit builds it.
    const [view] = selected
    const { authored, placed, goals, shown, map } = tree
    const name = (id: string) => id.startsWith(sectionGoalId(view.viewId, '')) ? `unit:${id.slice(sectionGoalId(view.viewId, '').length)}` : keyOf.get(id) ?? id
    const placement = placed.placements.get(view.viewId)!
    assert.deepEqual(sortedObject(decisions(placement)), sortedObject(fixture.tasks), `${label}: the tree's decisions equal the validator's`)
    assert.deepEqual([...placement.removedSectionGoalIds].sort(), fixture.removedSections.map(id => sectionGoalId(view.viewId, id)), `${label}: removed section goals`)
    for (const id of fixture.removedSections) assert(!goals.has(sectionGoalId(view.viewId, id)), `${label}: ${id} is not shown`)
    // A focus on a section that is not shown reads as the nearest shown section above (R13), null: none.
    assert.deepEqual(Object.fromEntries([...shownSectionsAbove(placed)].map(([id, above]) => [name(id).slice(5), above === null ? null : name(above).slice(5)])),
      fixture.shownSectionAbove, `${label}: shown section above`)
    for (const above of Object.values(fixture.shownSectionAbove)) if (above) assert(goals.has(sectionGoalId(view.viewId, above)), `${label}: ${above} is shown`)
    for (const unit of fixture.units) {
      const section = goals.get(sectionGoalId(view.viewId, unit.id))
      assert(section, `${label}: section ${unit.id}`)
      assert.deepEqual(section.contains.map(name), unit.children, `${label}/${unit.id}: children in tree order`)
    }
    const top = [...goals.values()].filter(goal => goal.tags?.includes('root')).map(goal => goal.id)
    assert.deepEqual([...top.map(name), ...[...goals.values()].filter(goal => !top.includes(goal.id) && goal.extendedData?.compositionViewId === view.viewId
      && ![...goals.values()].some(parent => parent.contains.includes(goal.id))).map(goal => name(goal.id))], fixture.rootChildren, `${label}: top level`)
    // The Cockpit's sorted tree: the moved tasks stand after the goals and child units of their unit, in the order of the
    // learner's tree before the rule, also where a catalog cluster of the section is shown as its atoms (thema-b).
    for (const unit of fixture.units) {
      const moved = unit.children.filter(child => fixture.tasks[child]?.rule === 'moves' && fixture.tasks[child]?.unit === unit.id).map(key => G[key])
      const list = shown.get(sectionGoalId(view.viewId, unit.id)) ?? []
      assert.deepEqual(list.slice(list.length - moved.length), moved, `${label}/${unit.id}: moved tasks come last in tree order (${list.map(name)})`)
      const flattened = unit.children.some(child => goals.get(G[child] ?? '')?.type === 'cluster')
      if (!flattened) assert.deepEqual(list.map(name), unit.children, `${label}/${unit.id}: the sorted tree keeps the order`)
    }
    // Tree and map keep one hierarchy: each board of the map holds the section's children (a catalog cluster as its
    // atoms, an undeclared section that wraps one goal as that goal, as the map presents it).
    const presented = new Map(fixture.units.filter(unit => unit.ownGoals.length === 1 && !fixture.units.some(child => child.parentUnitId === unit.id))
      .map(unit => [`unit:${unit.id}`, unit.ownGoals[0]]))
    const expand = (child: string): string[] => presented.get(child) ? [presented.get(child)!]
      : goals.get(G[child] ?? '')?.type === 'cluster' ? keys(goals.get(G[child])!.contains) : [child]
    assert.deepEqual(map.findings, [], `${label}: map findings`)
    for (const unit of fixture.units) {
      const board = map.entries[sectionGoalId(view.viewId, unit.id)]
      if (presented.has(`unit:${unit.id}`)) {
        assert.equal(board, undefined, `${label}/${unit.id}: the map shows its single goal directly`)
        continue
      }
      assert.deepEqual((board?.children ?? []).map(name).sort(), unit.children.flatMap(expand).sort(), `${label}/${unit.id}: map board equals the tree`)
    }
    // Only the moved tasks, their parents and the emptied sections change; ids, requires and every other field stay.
    const authoredGoals = new Map(authored.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
    const movedIds = new Set([...placement.movedInto.values()].flat())
    for (const [id, goal] of goals) {
      const before = authoredGoals.get(id)!
      assert.deepEqual(goal.requires, before.requires, `${label}: requires of ${name(id)}`)
      assert.deepEqual(withoutPlace(goal), withoutPlace(before), `${label}: fields of ${name(id)}`)
      if (!movedIds.has(id)) assert.deepEqual(goal.extendedData, before.extendedData, `${label}: extendedData of ${name(id)}`)
      assert.equal(goal[MOVED_TASK_RANK], movedIds.has(id) ? [...placement.movedInto.values()].find(list => list.includes(id))!.indexOf(id) : undefined,
        `${label}: runtime rank of ${name(id)}`)
    }
    assert.deepEqual([...authoredGoals.keys()].filter(id => !goals.has(id)).sort(), placement.removedSectionGoalIds.slice().sort(), `${label}: only emptied sections leave`)
    singleCases++
  }
}
assert.equal(singleCases, 12, 'four single-view cases under twelve stored choices')
// The static view of a goalEntry of a catalog cluster shows the cluster without its atoms (a known difference of the static
// readers): the validator finds no examined goal for TE there, while the learner's tree moves it into ce-thema.
assert.deepEqual(decisions(projectSourceViewUnitsBoth(subject, fixtureView('task-units-cluster-entry.view.json'), { graph }).learner.taskPlacement!).TE,
  { rule: 'staysNoExaminedGoal', section: 'ce-uebungen', unit: null, examines: [] }, 'the static view of a cluster entry')
// Rule 4 across the family reads the authored views, whose owners agree.
assert.deepEqual(check.viewFindings.filter(finding => finding.rule === 'family'), [], 'no family finding')
assert.deepEqual(expected.familyFindings, [])
// The gate of the views reads the authored view: its findings are those without the rule.
const gateFindings = collectViewLearningUnitFindings({ views: FIXTURE_VIEWS.map(file => ({ path: file, view: fixtureView(file) })),
  canonicalPath: () => resolve(root, FIXTURE, expected.subject) })
assert.equal(gateFindings.filter(finding => finding.level === 1).length, 0, 'gate: no level 1 finding')

// 2. The rule is pure and idempotent; the Cockpit's default reads the projected goals; a tree without views is unchanged.
{
  const view = fixtureView('task-units-gk.view.json')
  const canonical = prepareLandscapeEntries([structuredClone(subject)])
  const authored = normalizeLearnerProjectedEntries(applyCompositionViewProjection(canonical, view))
  const once = applyTaskUnitPlacement(authored, { canonicalGoals: canonical.flatMap(entry => entry.goals) })
  const twice = placeTasksInLearnerTree(once, { canonicalGoals: canonical.flatMap(entry => entry.goals) })
  assert.deepEqual(twice.entries, once, 'applying the rule twice changes nothing more')
  assert.equal(countTaskUnitPlacement(twice.placements.get(view.viewId)).moves, 0, 'nothing moves the second time')
  assert.deepEqual(applyTaskUnitPlacement(authored), once, 'the projected goals carry the catalog facts the rule reads')
  assert.deepEqual(applyTaskUnitPlacement(canonical), canonical, 'a tree without a view is unchanged')
}
// Pure edge cases of the decision: a cycle of parents, a task placed twice, nothing to place.
{
  const kinds: Record<string, ReturnType<TaskUnitGraph['kindOf']>> = { g: 'ordinary', h: 'ordinary', t: 'assessment', u: 'assessment' }
  const facts: TaskUnitGraph = { kindOf: id => kinds[id] ?? 'ordinary', requiredAtomsOf: id => id === 't' || id === 'u' ? ['g', 'h'] : [] }
  const unit = (id: string, parentUnitId: string | undefined, ownGoalIds: string[], childUnitIds: string[] = []) =>
    ({ id, parentUnitId, ownGoalIds, childUnitIds, preparationGoalIds: [] })
  // A curve needs forces from the lower stage and circular motion taught only in the upper stage.
  // The preparation affects the task's place, never the list of goals it examines.
  const stages = (after: string[], preparationGoalIds = ['h']) => decideTaskUnitPlacement({ units: [
    unit('course', undefined, [], ['lower', 'middle', 'upper']),
    unit('lower', 'course', [], ['forces']), unit('forces', 'lower', ['g']),
    { ...unit('middle', 'course', []), after: ['lower'] },
    { ...unit('upper', 'course', [], ['motion', 'tasks']), after },
    { ...unit('motion', 'upper', []), preparationGoalIds }, unit('tasks', 'upper', ['t']),
  ], goalIdsOutsideUnits: [] }, facts).tasks.get('t')
  assert.deepEqual(stages(['middle']), { rule: 'stays', sectionId: 'tasks', unitId: 'tasks', examinedGoalIds: ['g'] })
  assert.equal(stages([])?.unitId, 'forces', 'display order alone imposes no constraint')
  assert.equal(stages(['middle'], [])?.unitId, 'forces', 'no learning place for this preparation')
  const cyclic = decideTaskUnitPlacement({ units: [unit('a', 'b', ['g']), unit('b', 'a', ['h']), unit('c', undefined, ['t'])], goalIdsOutsideUnits: [] }, facts)
  assert.deepEqual([cyclic.tasks.get('t')!.rule, cyclic.tasks.get('t')!.unitId], ['moves', 'a'], 'a cycle of parents ends each chain')
  const apart = decideTaskUnitPlacement({ units: [unit('a', undefined, ['g']), unit('b', undefined, ['h']), unit('c', undefined, ['t'])],
    goalIdsOutsideUnits: [] }, facts)
  assert.deepEqual([apart.tasks.get('t')!.rule, apart.tasks.get('t')!.unitId, apart.removedUnitIds], ['staysNoCommonUnit', null, []], 'two root sections have no common unit')
  const twice = decideTaskUnitPlacement({ units: [unit('a', undefined, ['g', 'h'], ['b', 'c']), unit('b', 'a', ['t']), unit('c', 'a', ['t'])],
    goalIdsOutsideUnits: [] }, facts)
  assert.equal(twice.tasks.get('t')!.rule, 'stays', 'a task in two units stays')
  const outside = decideTaskUnitPlacement({ units: [unit('a', undefined, ['g'], ['b']), unit('b', 'a', ['h'])], goalIdsOutsideUnits: ['u'] }, facts)
  assert.deepEqual(outside.tasks.get('u'), { rule: 'moves', sectionId: null, unitId: 'a', examinedGoalIds: ['g', 'h'] }, 'a task outside every unit moves in')
  assert.deepEqual(decideTaskUnitPlacement({ units: [], goalIdsOutsideUnits: [] }, facts), { tasks: new Map(), movedInto: new Map(), removedUnitIds: [] })
  // A unit that a learning material binds takes no moved task: rule 2 passes over it to the section above.
  const reviewed = [unit('a', undefined, [], ['b', 'c']), unit('b', 'a', ['g', 'h']), unit('c', 'a', ['t'])]
  assert.deepEqual(decideTaskUnitPlacement({ units: reviewed, goalIdsOutsideUnits: [] }, facts).tasks.get('t'),
    { rule: 'moves', sectionId: 'c', unitId: 'b', examinedGoalIds: ['g', 'h'] }, 'without a binding the task moves into b')
  assert.deepEqual(decideTaskUnitPlacement({ units: reviewed, goalIdsOutsideUnits: [] }, { ...facts, boundUnit: id => id === 'b' }).tasks.get('t'),
    { rule: 'closesUnitAbove', sectionId: 'c', unitId: 'a', examinedGoalIds: ['g', 'h'] }, 'a bound unit takes no moved task')
  // Review finding 6 (R2): a declared unit takes no moved task either. Before the rework the task moved into b.
  const declaredUnits = [reviewed[0], { ...reviewed[1], declaration: { promise: 'p', promiseEn: 'p', revision: '2026-12-03-v1' } }, reviewed[2]]
  assert.deepEqual(decideTaskUnitPlacement({ units: declaredUnits, goalIdsOutsideUnits: [] }, facts).tasks.get('t'),
    { rule: 'closesUnitAbove', sectionId: 'c', unitId: 'a', examinedGoalIds: ['g', 'h'] }, 'a declared unit takes no moved task')
  // Review finding 12 (R8): a section may be named constructor. Before the rework the move threw
  // "(movedInto[unitId] ?? []) is not iterable".
  const named = decideTaskUnitPlacement({ units: [unit('p', undefined, [], ['constructor', 'x']), unit('constructor', 'p', ['g']), unit('x', 'p', ['t'])],
    goalIdsOutsideUnits: [] }, { ...facts, requiredAtomsOf: id => id === 't' ? ['g'] : [] })
  assert.deepEqual([...named.movedInto], [['constructor', ['t']]], 'a section named constructor takes a moved task')
  assert.deepEqual(named.removedUnitIds, ['x'])
  // Review finding 13 (R8): a task that stays in a unit with goals and examines nothing is counted (no new finding kind).
  const memoryOnly = decideTaskUnitPlacement({ units: [unit('u', undefined, ['g', 'm'])], goalIdsOutsideUnits: [] },
    { kindOf: id => id === 'm' ? 'assessment' : id === 'd' ? 'memory' : 'ordinary', requiredAtomsOf: id => id === 'm' ? ['d'] : [] })
  assert.deepEqual(memoryOnly.tasks.get('m'), { rule: 'stays', sectionId: 'u', unitId: 'u', examinedGoalIds: [] })
  assert.equal(countTasksExaminingNothing(memoryOnly), 1, 'a task that stays and examines only a memory deck is counted')
  // Review finding 11 (R5): several moved tasks keep the order of the tree before the rule, never a title order; a task
  // the order does not list comes last, by id.
  const ordered = decideTaskUnitPlacement({ units: [unit('p', undefined, [], ['a', 's']), unit('a', 'p', ['g', 'h']), unit('s', 'p', ['u', 't'])],
    goalIdsOutsideUnits: [], targetOrder: ['g', 'h', 'u', 't'] }, facts)
  assert.deepEqual(ordered.movedInto.get('a'), ['u', 't'], 'tree order, not id order')
  assert.deepEqual(decideTaskUnitPlacement({ units: [unit('p', undefined, [], ['a', 's']), unit('a', 'p', ['g', 'h']), unit('s', 'p', ['u', 't'])],
    goalIdsOutsideUnits: [], targetOrder: ['g', 'h', 'u'] }, facts).movedInto.get('a'), ['u', 't'], 'an unlisted task comes last')
}

// Review finding 11 (R5) on the projection applier, which the validator's merged pairs use: the order of the tree before
// the rule, and a sibling order A -> B through a section X that is not shown any more. Before the rework the applier sorted
// by title (TR2 before TR1) and dropped the order (b.after = []).
{
  const cases = projectSourceViewUnitsBoth(subject, fixtureView('task-units-cases.view.json'), { graph })
  assert.deepEqual(keys(cases.authored.targetOrder ?? []).filter(key => key.startsWith('TR')), ['TR1', 'TR2'], 'the tree lists TR1 first')
  const viaUnits = placeTasksInViewUnits(cases.authored, taskUnitGraphFacts(graph, subject.landscapeId))
  assert.deepEqual(keys(viaUnits.taskPlacement!.movedInto.get('or-thema')!), ['TR1', 'TR2'], 'the projection applier keeps the tree order')
  const merged = mergeViewUnitProjections([cases.authored, cases.authored])
  assert.deepEqual(merged.targetOrder, cases.authored.targetOrder, 'a view merged with itself keeps its order')
  assert.deepEqual(keys(placeTasksInViewUnits(merged, taskUnitGraphFacts(graph, subject.landscapeId)).taskPlacement!.movedInto.get('or-thema')!),
    ['TR1', 'TR2'], 'the merged applier keeps the tree order')
  const unit = (id: string, parentUnitId: string | undefined, ownGoalIds: string[], childUnitIds: string[] = [], after: string[] = [], order = 0): ProjectedViewUnit =>
    ({ id, goalId: `g:${id}`, viewId: 'v', landscapeId: 'l', label: id, parentUnitId, order, after, ownGoalIds, childUnitIds, ancestry: [], preparationGoalIds: [] })
  const projection = (units: ProjectedViewUnit[], viewId = 'v', targetOrder?: string[]): ViewUnitProjection => ({ viewId, landscapeId: 'l',
    coverage: 'complete', units, goalIdsOutsideUnits: [], structureNodeIds: units.map(item => item.id), groupingGoalIds: [], targetNodeIds: {},
    targetClusterIds: {}, findings: [], ...(targetOrder ? { targetOrder } : {}) })
  const facts: TaskUnitGraph = { kindOf: id => id.startsWith('t') ? 'assessment' : 'ordinary', requiredAtomsOf: id => id.startsWith('t') ? ['g'] : [] }
  const placed = placeTasksInViewUnits(projection([unit('p', undefined, [], ['a', 'x', 'b']), unit('a', 'p', ['g'], [], [], 0),
    unit('x', 'p', ['t'], [], ['a'], 1), unit('b', 'p', ['h'], [], ['x'], 2)]), facts)
  assert.deepEqual(placed.taskPlacement!.removedUnitIds, ['x'])
  assert.deepEqual(placed.units.find(item => item.id === 'b')!.after, ['a'], 'the order a -> b survives the removal of x')
  assert.deepEqual(placed.units.find(item => item.id === 'b')!.order, 1, 'places among the siblings close up')
  // The merged order: the first view's children in its order, then what only the later view adds, as the backend merges.
  const lk = projection([unit('p', undefined, ['g', 't1'], ['a']), unit('a', 'p', ['h'])], 'lk', ['g', 'h', 't1'])
  const gk = projection([unit('p', undefined, ['t2', 'g'], ['a']), unit('a', 'p', ['h', 't3'])], 'gk', ['t2', 'g', 'h', 't3'])
  assert.deepEqual(mergeViewUnitProjections([lk, gk]).targetOrder, ['g', 'h', 't3', 't1', 't2'], 'merged depth first: the first view, then additions')
  // Review finding 10 (R9): a regular target in one profile wins over a preparation in the other, as the backend's merger
  // decides. Before the rework the merged validator left t in its group (staysNoExaminedGoal).
  const regular = projection([unit('r', undefined, [], ['u', 'e']), unit('u', 'r', ['g', 'h'], [], [], 0), unit('e', 'r', ['t'], [], [], 1)], 'gk')
  const preparation = projection([unit('r', undefined, [], ['u', 'e']), { ...unit('u', 'r', ['g', 'h'], [], [], 0), preparationGoalIds: ['g'] },
    unit('e', 'r', ['t'], [], [], 1)], 'lk')
  for (const pair of [[preparation, regular], [regular, preparation]]) {
    const mergedPair = mergeViewUnitProjections(pair)
    assert.deepEqual(mergedPair.units.find(item => item.id === 'u')!.preparationGoalIds, [], 'the regular target wins')
    assert.deepEqual(placeTasksInViewUnits(mergedPair, facts).taskPlacement!.tasks.get('t'),
      { rule: 'moves', sectionId: 'e', unitId: 'u', examinedGoalIds: ['g'] }, 'the task moves to its examined goal')
  }
  const bothPreparation = mergeViewUnitProjections([preparation, preparation])
  assert.deepEqual(bothPreparation.units.find(item => item.id === 'u')!.preparationGoalIds, ['g'], 'a preparation in both views stays one')
}

// Review answer 10 (R12): the expansion of a required cluster is complete on a cycle of contains, and the walk of the tree
// visits a shared subtree once per section, not once per path. Before the rework A = [B, G], B = [A] gave B no atom when A
// was expanded first, and twenty nested diamonds took 2^20 visits.
{
  const goal = (id: string, contains: string[] = [], requires: string[] = []) => ({ id, contains, requires }) as unknown as UiGoal
  const atoms = catalogRequiredAtoms([goal('A', ['B', 'G']), goal('B', ['A']), goal('G'), goal('T1', [], ['A']), goal('T2', [], ['B'])])
  assert.deepEqual([atoms('T1'), atoms('T2')], [['G'], ['G']], 'a cycle of contains leaves no partial expansion behind')
  const diamonds = 20
  const children = new Map<string, string[]>()
  for (let index = 0; index < diamonds; index++) {
    children.set(`n${index}`, [`l${index}`, `r${index}`])
    children.set(`l${index}`, [`n${index + 1}`])
    children.set(`r${index}`, [`n${index + 1}`])
  }
  let visits = 0
  const parents = treePlacements(['n0'], id => {
    visits++
    return children.get(id) ?? []
  }, id => id === 'n0' ? 'n0' : undefined)
  assert(visits <= 4 * diamonds, `each goal is visited once per section (${visits})`)
  assert.deepEqual(parents.get(`n${diamonds}`), [{ parent: `l${diamonds - 1}`, section: 'n0' }, { parent: `r${diamonds - 1}`, section: 'n0' }])
}

// Review finding 13 (R8): projectSourceViewUnits reads the learning materials of the repository by default, so no entry
// point moves a task into a bound unit; [] reads a view without bindings.
assert(repositoryUnitMaterials().length >= 1, 'the repository binds units by learning materials')


// 3. The real catalog: the goal facts the Cockpit reads equal the unit validator's graph.
const canonicalDir = resolve(root, 'curricula/DE/Gymnasium/canonical')
const landscapes = readdirSync(canonicalDir).filter(name => /\.json$/i.test(name) && !/_deck/i.test(name)).sort()
  .map(name => JSON.parse(readFileSync(resolve(canonicalDir, name), 'utf8')) as UnitGraphLandscape & SkillLandscape)
  .filter(landscape => typeof landscape.landscapeId === 'string' && Array.isArray(landscape.goals))
const catalog = new UnitGraph(landscapes)
const materials = readUnitMapMaterials(resolve(root, 'curricula'))
const prepared: LandscapeEntry[] = prepareLandscapeEntries(structuredClone(landscapes) as SkillLandscape[])
const requiredAtoms = catalogRequiredAtoms(prepared.flatMap(entry => entry.goals))
let compared = 0
for (const entry of prepared) for (const goal of entry.goals) {
  const key = `${entry.meta.landscapeId}:${goal.id}`
  if (!catalog.has(key) || !catalog.isAtomic(key)) continue
  assert.equal(atomicGoalKind(goal), catalog.kind(key), `kind of ${key}`)
  assert.deepEqual(requiredAtoms(goal.id), catalog.directAtomicRequires(key).map(ref => ref.slice(ref.indexOf(':') + 1)).sort(), `required atoms of ${key}`)
  compared++
}
assert(compared > 5000, `goal facts compared on every atomic goal of the catalog (${compared})`)

// 4. Hessian Physics GK (de-he-gym-sekii-physics-gk): no task of E.1 to E.3 moves; the closing groups stay; the tasks of
// "Übungen Q2" to "Übungen Q4" move into the topic whose goals they examine and close the phase where they examine several.
const physicsView = read('curricula/DE/Gymnasium/composition-views/physik/de-he-sekii-gk.view.json') as View
const physics = landscapes.find(landscape => landscape.landscapeId === physicsView.landscapeId)!
// An early introduction to forces cannot pull a later task into Sek I.
const video = '6345871e-eab4-59c1-a3b6-8456ab9bd7df'
const airResistance = 'b7e366e2-8323-5171-83a1-1f536c2062d8'
const energy = '0cf2a5b0-8660-578d-8316-2b8a50fbdff7'
const magneticField = 'b4175564-4397-5c08-90ba-4f13231a75ec'
const conductivity = '924e1187-a067-5eb6-8d8d-85525ee6c837'
const electricalSafety = '77257ded-ccf0-521f-8a8c-38c8f85fd3ca'
const curve = 'b1808b4c-5e02-5e1f-831f-47ee126e00ee'
const centripetal = 'accb1d9e-cd48-5983-bcef-9b9bca4a9114'
const nationalPhysics = (suffix: string) => readFileSync(resolve(root,
  'curricula/DE/Gymnasium/composition-views/physik/de-de-gym-' + suffix + '.view.json'), 'utf8')
const physicsHistory = physicsBeforeCourse(root, physics)
function checkCurveInputs(graph: UnitGraph, prerequisites: number) {
  const key = graph.resolve(curve, physics.landscapeId)
  assert.deepEqual(graph.directAtomicRequires(key), [graph.resolve(centripetal, physics.landscapeId)])
  assert(graph.reach(key).has(graph.resolve('b77a7e93-22f9-5722-a4cc-f18a149ab030', physics.landscapeId)))
  assert.equal(graph.reach(key).size, prerequisites)
}

// Saved plans still use these sections. Replay both subject catalogs and the signed Path A views.
function checkPublishedPhysics(pathAMath: UnitGraphLandscape) {
  const prior = physicsHistory.prior
  const graph = new UnitGraph(landscapes.map(item => item === physics
    ? { landscapeId: prior.landscapeId, goals: prior.goals }
    : item.landscapeId === pathAMath.landscapeId ? pathAMath : item))
  checkCurveInputs(graph, 69)
  for (const profile of ['gk', 'lk']) {
    const view = JSON.parse(physicsViewAtPathA(root, nationalPhysics('physics-' + profile))) as View
    const { learner } = projectSourceViewUnitsBoth(prior, view, { graph, materials })
    const byId = new Map(learner.units.map(unit => [unit.id, unit]))
    const placements = learner.taskPlacement!.tasks
    const tasks = {
      ['physics-sekii-' + profile]: [video, airResistance, energy, magneticField],
      'physics-seki-practice-assessments': [conductivity, electricalSafety],
    }
    for (const [branch, ids] of Object.entries(tasks)) for (const taskId of ids) {
      const place = placements.get(taskId)!
      assert.equal(place.rule, 'stays', view.viewId + '/' + taskId)
      assert.equal(place.unitId, place.sectionId)
      let current = place.unitId
      while (current && current !== branch) current = byId.get(current)?.parentUnitId ?? null
      assert.equal(current, branch)
    }
    // A preparation cannot own the assessment.
    assert.equal(learner.units.filter(unit => unit.preparationGoalIds.includes(centripetal)).length, 1)
    const sectionId = 'physics-e-generic-competency-assessments'
    assert.deepEqual(placements.get(curve), { sectionId, rule: 'staysNoExaminedGoal', unitId: null, examinedGoalIds: [] })
    assert.deepEqual(learner.units.filter(unit => unit.ownGoalIds.includes(curve)).map(unit => unit.id), [sectionId])
    let section: string | null = sectionId
    while (section && section !== 'physics-sekii-' + profile) section = byId.get(section)?.parentUnitId ?? null
    assert.equal(section, 'physics-sekii-' + profile)
  }
}

// Grades 5 to 10 name further prerequisites since 24 December 2026.
checkCurveInputs(catalog, 83)
const { blocks: physicsBlocks, papers: physicsPapers, practice: physicsPractice } = read('scripts/config/canonical-course-physik.json') as
  { blocks: (BlockTasks & { id: string; level: 'I' | 'E' | 'G' | 'L' | 'X' })[]; papers: CoursePaper[]; practice: { profiles: string[]; taskIds: string[] }[] }
for (const [suffix, levels] of [
  ['seki-physics', 'I'], ['sekii-physics-gk', 'EG'], ['sekii-physics-lk', 'EGLX'],
  ['physics-gk', 'IEG'], ['physics-lk', 'IEGLX'],
]) {
  const view = JSON.parse(nationalPhysics(suffix)) as View
  const { authored, learner } = projectSourceViewUnitsBoth(physics, view, { graph: catalog, materials })
  const placements = learner.taskPlacement!.tasks
  const owners = (projection: ViewUnitProjection, id: string) => projection.units.filter(unit => unit.ownGoalIds.includes(id))
  const absent = (id: string) => {
    const label = view.viewId + '/' + id
    assert(!placements.has(id), label)
    for (const projection of [authored, learner]) {
      assert.equal(owners(projection, id).length, 0, label)
      assert(!projection.goalIdsOutsideUnits.includes(id), label)
    }
  }
  // The task of a block stands in its block, for the author and for the learner.
  const staysInBlock = (id: string, { id: section, level }: { id: string; level: string }) => {
    if (!levels.includes(level)) return absent(id)
    const label = view.viewId + '/' + id
    const place = placements.get(id)
    assert(place, label)
    assert.deepEqual([place.rule, place.sectionId, place.unitId], ['stays', section, section], label)
    assert.deepEqual(owners(authored, id).map(row => row.id), [section], label)
    const visible = owners(learner, id)
    assert.deepEqual(visible.map(row => row.id), [section], label)
    const branch = level === 'I' ? 'physics-seki' : 'physics-sekii-' + suffix.slice(-2)
    assert(visible[0].ancestry.includes(branch), label)
  }
  // The blocks close with tasks of their own. These seven older tasks stay in the Länder (25 and 26 December 2026).
  for (const id of [video, airResistance, energy, curve, conductivity, electricalSafety, magneticField]) absent(id)

  // Circular motion is taught in E1.
  const circularMotion = '2bc4e833-480f-59f4-a845-ba1d472af754'
  if (levels.includes('E')) {
    assert.deepEqual(owners(learner, centripetal).map(row => row.id), [circularMotion])
    assert(!learner.units.some(unit => unit.preparationGoalIds.includes(centripetal)))
  }
  for (const { goalId } of physicsHistory.assessments) {
    const paper = paperWithTask(physicsPapers, goalId)
    if (paper) {
      // The tasks of a complete paper stand together, in the views the course names for them.
      const profile = suffix.replace('physics-', '').replace('-physics', '')
      if (!physicsPractice.some(row => row.profiles.includes(profile) && row.taskIds.includes(goalId))) { absent(goalId); continue }
      const home = owners(authored, goalId).map(row => row.id)
      assert.equal(home.length, 1, view.viewId + '/' + goalId)
      assert.deepEqual(home, owners(authored, paper.parts[0].taskIds[0]).map(row => row.id), view.viewId + '/' + goalId)
      assert.deepEqual(owners(learner, goalId).map(row => row.id), home, view.viewId + '/' + goalId)
      continue
    }
    const matches = physicsBlocks.filter(block => blockHoldsTask(block, goalId))
    assert.equal(matches.length, 1, goalId)
    if (matches[0].withdrawnPracticeIds?.includes(goalId)) absent(goalId)
    else staysInBlock(goalId, matches[0])
  }
}

const he = projectSourceViewUnitsBoth(physics, physicsView, { graph: catalog, materials })
const hePlacement = he.learner.taskPlacement!
const heUnits = new Map(he.authored.units.map(unit => [unit.id, unit]))
const chain = (unitId: string | null | undefined) => {
  const result: string[] = []
  for (let current = unitId ?? undefined; current && heUnits.has(current) && !result.includes(current); current = heUnits.get(current)!.parentUnitId) result.push(current)
  return result
}
const ownerOf = new Map(he.authored.units.flatMap(unit => unit.ownGoalIds.map(goalId => [goalId, unit.id] as const)))
const tasksOf = (sectionId: string) => [...hePlacement.tasks].filter(([, place]) => place.sectionId === sectionId)
const E1_TO_E3 = ['physics-e1-motion', 'physics-e2-newton-and-conservation', 'he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49']
const inE = (unitId: string | null) => chain(unitId).some(id => E1_TO_E3.includes(id))
const eTasks = [...hePlacement.tasks.values()].filter(place => inE(place.sectionId))
assert(eTasks.length >= 12 && eTasks.every(place => place.rule === 'stays'), 'every task of E.1 to E.3 stays')
assert.deepEqual([...hePlacement.tasks.values()].filter(place => place.rule === 'moves' && inE(place.unitId)), [], 'no task moves into E.1 to E.3')
// The own task with two free-fall series (c6e2942d) examines only a goal of "Freier Fall schwerer Kugeln". That unit's
// cut is reviewed and bound by its learning material, so it takes no moved task: the task closes the Einführungsphase.
const crossTopic = tasksOf('physics-he-ephase-cross-topic-assessments')
assert.equal(crossTopic.length, 3)
assert.deepEqual(crossTopic.map(([, place]) => [place.rule, place.unitId]), Array(3).fill(['closesUnitAbove', 'physics-e-phase']),
  'the three cross-topic tasks close the Einführungsphase')
const literal = projectSourceViewUnitsBoth(physics, physicsView, { graph: catalog, materials: [] }).learner.taskPlacement!.tasks.get('c6e2942d-1ff4-5e86-a52a-4ca4c8568291')!
assert.deepEqual([literal.rule, literal.unitId], ['moves', 'physics-e1-accelerated-and-free-fall'], 'without the binding it would move into E.1')
// The default reads the bindings (review finding 13; before the rework the default moved the task into E.1).
const byDefault = projectSourceViewUnits(physics, physicsView, { graph: catalog }).taskPlacement!.tasks.get('c6e2942d-1ff4-5e86-a52a-4ca4c8568291')!
assert.deepEqual([byDefault.rule, byDefault.unitId], ['closesUnitAbove', 'physics-e-phase'], 'by default the binding holds')
const abitur = tasksOf('physics-he-abitur')
assert.equal(abitur.length, 8)
assert(abitur.every(([, place]) => place.rule === 'closesUnitAbove' && place.unitId === 'physics-sekii-gk'), 'the eight Abitur tasks close the stage')
for (const [sectionId, phase] of [['he-physics-topic-9dd7c596-a751-523c-acba-916f73e900a5', 'physics-q2'],
  ['he-physics-topic-b47a2a23-b56d-5433-9036-075d6bb7c782', 'physics-q3'], ['physics-b034-assessments', 'physics-q4']] as const) {
  const tasks = tasksOf(sectionId)
  const rules = new Set(tasks.map(([, place]) => place.rule))
  // Since the course rule of 5 December 2026 (src/utils/courseTaskScope.ts) the Q3 and Q4 groups of the Grundkurs have no
  // closing task: their exams (a94f9b05, 4a58df57) and the Q4 task 15cb40f1 require Leistungskurs goals and are no
  // tasks of the Grundkurs; their other tasks still move. Since #428 (8 December 2026) the Q4 task f532c772 requires no
  // Leistungskurs goal any more and moves into the relativity postulates in both courses.
  const closes = sectionId === 'he-physics-topic-9dd7c596-a751-523c-acba-916f73e900a5'
  assert(rules.has('moves') && rules.has('closesUnitAbove') === closes, `${sectionId}: tasks move${closes ? ' and close' : ''}`)
  for (const [taskId, place] of tasks) {
    // The topics of the examined goals: the units below the lowest common one that hold them.
    const owners = place.examinedGoalIds.map(goalId => ownerOf.get(goalId)!)
    if (place.rule === 'moves') {
      assert(!chain(sectionId).includes(place.unitId!), `${taskId}: moves out of its group`)
      assert(owners.every(owner => chain(owner).includes(place.unitId!)), `${taskId}: its unit holds every examined goal`)
      assert(!he.learner.units.some(unit => unit.id === sectionId) || he.learner.units.find(unit => unit.id === place.unitId)!.ownGoalIds.includes(taskId),
        `${taskId}: an own goal of its unit`)
    } else if (place.rule === 'closesUnitAbove') {
      assert(chain(phase).includes(place.unitId!) || place.unitId === phase, `${taskId}: closes the phase or a unit above it`)
      const children = new Set(owners.map(owner => chain(owner).at(chain(owner).indexOf(place.unitId!) - 1)))
      assert(children.size > 1, `${taskId}: examines goals of several topics`)
    } else assert.equal(place.rule, 'staysNoExaminedGoal', `${taskId}: stays without an examined goal`)
  }
}

// Q3: the previously authored exercise section keeps all its tasks and its
// historical section ID under the upper stage, after Q4. The learner rule
// places each independently; mixed Q3/Q4 tasks close the upper stage, not Q3.
for (const profile of ['gk', 'lk'] as const) {
  for (const stem of [profile, `${profile}-g8`, `${profile}-g9`, `sekii-${profile}`]) {
    const view = read(`curricula/DE/Gymnasium/composition-views/physik/de-he-${stem}.view.json`) as View
    const projected = projectSourceViewUnitsBoth(physics, view, { graph: catalog, materials })
    const placement = projected.learner.taskPlacement!
    const source = 'he-physics-topic-b47a2a23-b56d-5433-9036-075d6bb7c782'
    const stage = `physics-sekii-${profile}`
    assert.equal(projected.authored.units.find(unit => unit.id === source)?.parentUnitId, stage, view.viewId)
    // The course rule of 5 December 2026: the Grundkurs offers none of these tasks, as each requires a Leistungskurs goal;
    // its learner reading leaves them out, so the placement rule places them nowhere there. Since #428 (8 December 2026)
    // the quantum task b585ff81 no longer requires one, but its own tags name the Leistungskurs only (its parts examine
    // Leistungskurs content of Q4.1), so the course filter leaves it out of the Grundkurs before the rule.
    const outsideGrundkurs = new Set(['a94f9b05-ecb1-5a13-8364-44c1c98be8e4', '36d5b915-1cb8-5a05-b64a-5f9497a33d1f',
      '22bdd29e-00d3-5d43-97d6-8b442b8bfc8c', '4daef009-6425-526a-8574-4fa75f28f946', '5a5bc118-4420-5bb7-94c3-67837f2ce0dd',
      'b585ff81-6332-5d11-ae63-ee6a9928c00d'])
    // Both directions: the exoplanet task f61c424e requires the Grundkurs goals 49bb609a and 6dca3b0a, so the
    // Leistungskurs does not offer it (in Hesse the backend did not offer it before either, through the Land filter).
    const outsideLeistungskurs = new Set(['f61c424e-f091-5f9d-9d58-c1bd29733fc8'])
    const offered = (taskId: string) => !(profile === 'lk' ? outsideLeistungskurs : outsideGrundkurs).has(taskId)
    for (const taskId of [...outsideGrundkurs, ...outsideLeistungskurs]) {
      assert.equal(placement.tasks.has(taskId), offered(taskId), view.viewId + '/' + taskId)
    }
    const mixed = [
      'a94f9b05-ecb1-5a13-8364-44c1c98be8e4',
      ...(profile === 'lk' ? ['23530be9-66b6-57d7-9ff8-0c55dd5b1295', '2c3f9ee1-fe78-5583-8eb1-fa6369b95905'] : []),
    ].filter(offered)
    for (const taskId of mixed) {
      const place = placement.tasks.get(taskId)!
      assert.deepEqual([place.rule, place.sectionId, place.unitId], ['closesUnitAbove', source, stage], view.viewId + '/' + taskId)
    }
    const own: Record<string, string[]> = {
      'physics-q3-electromagnetic-light': ['7e2017d0-e76e-559c-bace-d5d7809a241f'],
      // KK3 (a): the own Leistungskurs task 28c24066 examines only c71315c1 and moves to the end of its child.
      'physics-q3-light-interference': ['caf8fc1e-83d5-5aaf-8863-0f7d4948ace5', '90f8f0dc-d919-54a2-a487-93547706e40e', ...(profile === 'lk' ? ['e1abfda1-f1c4-5b32-a6bd-da605698bf73', '28c24066-77e9-5e41-8aee-5b6d4b67cb05'] : ['36d5b915-1cb8-5a05-b64a-5f9497a33d1f'])],
      'physics-q3-optical-applications': [],
      'he-physics-topic-9fd26b99-b790-5efd-8858-c7e6c20b005e': ['22bdd29e-00d3-5d43-97d6-8b442b8bfc8c'],
      'physics-q3-bohr-energy-levels': ['d0eb16e9-9a52-5237-baca-ad5a14a4c59b'],
      'physics-q3-spectra-x-rays': [],
    }
    // The Q4 exercise collection supplies the Bell assessment to the quantum worldview unit in all eight Hessian upper-stage views.
    const upperOnly = stem.startsWith('sekii-')
    const q4Source = upperOnly ? 'physics-b034-assessments' : 'he-physics-topic-85bbad98-2f48-5d64-85c4-ab6cf67f24c2'
    // The Q4 nuclear task needs the explicit preparation on the reactor, taught in the task section.
    // Moving it to the earlier unit would invert that requirement. The preparation gets no credit.
    for (const taskId of ['5a5bc118-4420-5bb7-94c3-67837f2ce0dd'].filter(offered)) {
      const place = placement.tasks.get(taskId)!
      const reactor = '68034218-8f3e-5f7f-ae4e-ed057dd4e44e'
      assert(projected.authored.units.find(unit => unit.id === q4Source)?.preparationGoalIds.includes(reactor))
      assert(physics.goals.find(goal => goal.id === taskId)?.requires?.includes(reactor))
      assert(!place.examinedGoalIds.includes(reactor))
      assert.deepEqual([place.rule, place.sectionId, place.unitId], ['stays', q4Source, q4Source], view.viewId + '/' + taskId)
    }
    if (offered('b585ff81-6332-5d11-ae63-ee6a9928c00d')) {
      const quanta = placement.tasks.get('b585ff81-6332-5d11-ae63-ee6a9928c00d')!
      assert.deepEqual([quanta.rule, quanta.sectionId, quanta.unitId], ['moves', q4Source, 'he-physics-topic-ab636b78-6031-5a5b-afa2-9ffefbdd5dda'], view.viewId)
    }
    const q4Own: Record<string, string[]> = {
      'physics-q4-double-slit': [],
      'physics-q4-potential-well': profile === 'lk' ? ['2f8d4250-66c5-54e9-abb8-80735dc408d2'] : [],
      'physics-q4-uncertainty': [],
      'physics-q4-quantum-worldview': ['528c6dca-bf5f-51c5-990e-ed3cd2c7d446'],
      'physics-q4-radioactive-decay': ['4daef009-6425-526a-8574-4fa75f28f946'],
      [upperOnly ? 'physics-b034-nuclear' : 'physics-b034-nuclear-sekii']: [],
      'physics-q4-relativity-postulates': ['f532c772-7b6e-59aa-ad65-e0eeafc3767f'],
      'physics-q4-lorentz-energy': [],
      'physics-q4-solar-system': ['b34f3e03-bbe7-5ede-941c-3f26c9b07bb8', '14cc61c4-4909-5671-b1ee-930a02cb9f51'],
      'physics-q4-cosmology': ['2874902d-eccd-513e-ab60-98892497911d', 'c518e9dc-8514-5fde-9811-19caa85cfb1a', 'c77d28e5-a03e-5518-8c3a-55e9e9a2cea3', 'b3b365f4-4988-57d5-97cd-5d8446483ef7', '50521f0d-71b1-51cf-b30d-650e3abf3036'],
      'physics-b034-stars': [],
      'physics-q4-sky-observation': [],
      'physics-q4-stellar-spectra': ['71af215d-c6d5-59ce-a3f6-4a2e60f1216d'],
      'physics-q4-stars-and-gravity': ['04832ee1-648a-5421-a01d-0a15c3536c5f'],
      'physics-q4-galaxies-and-exoplanets': ['f61c424e-f091-5f9d-9d58-c1bd29733fc8'],
    }
    for (const [unitId, listed] of Object.entries(q4Own)) {
      const expectedTasks = listed.filter(offered)
      const actual = [...placement.tasks].filter(([, place]) => place.unitId === unitId).map(([taskId]) => taskId).sort()
      assert.deepEqual(actual, [...expectedTasks].sort(), view.viewId + '/' + unitId)
      for (const taskId of expectedTasks) {
        const place = placement.tasks.get(taskId)!
        assert.equal(place.rule, 'moves', taskId)
        assert.equal(place.sectionId, q4Source, taskId)
        assert(projected.learner.units.some(unit => unit.id === unitId && unit.ownGoalIds.includes(taskId)), taskId)
      }
    }
    for (const [unitId, listed] of Object.entries(own)) {
      const expectedTasks = listed.filter(offered)
      const actual = [...placement.tasks].filter(([, place]) => place.unitId === unitId).map(([taskId]) => taskId).sort()
      assert.deepEqual(actual, [...expectedTasks].sort(), view.viewId + '/' + unitId)
      assert(projected.learner.units.some(unit => unit.id === unitId && expectedTasks.every(task => unit.ownGoalIds.includes(task))), unitId)
    }
    // Package PE (5 December 2026) changes no task: the topic tasks of E.5 to E.7 stay at their topic behind its new
    // children, the mixed E-phase task keeps closing the Einführungsphase, and no new child has a task of its own.
    const eTopicTasks: Record<string, string[]> = {
      'he-physics-topic-0ade0d10-8b32-5a95-a1a9-8ac64e2a8089': profile === 'lk'
        ? ['1b432223-3d59-5586-86a9-2214b4844101', '8a1d4093-9832-5010-b1ca-9d32d8c05afa']
        : ['7e0308d8-a239-5c0f-b2c0-724f21e4da60'],
      'he-physics-topic-df11eb33-4900-52bf-93b3-eb82ff0f9a28': ['6ba2e47f-7e88-5d30-8f1a-3f4b4f785ca1'],
      'he-physics-topic-9743baad-9371-52b6-98ee-72bc6dc68701': ['6d25344c-35d7-5853-925d-2bccbaf50630'],
    }
    for (const [topicId, taskIds] of Object.entries(eTopicTasks)) {
      for (const taskId of taskIds) {
        const place = placement.tasks.get(taskId)!
        assert.deepEqual([place.rule, place.sectionId, place.unitId], ['stays', topicId, topicId], view.viewId + '/' + taskId)
      }
    }
    const eChildren = [
      'physics-e5-gravitation-planets', 'physics-e5-worldviews', 'physics-e5-potential-energy-kepler',
      'physics-e6-internal-energy-laws', 'physics-e6-ideal-gas', 'physics-e6-entropy-state', 'physics-e6-entropy-balance',
      'physics-e6-entropy-microstates', 'physics-e6-efficiency',
      'physics-e7-torque-angular-momentum', 'physics-e7-precession-applications',
    ]
    for (const unitId of eChildren) {
      assert(projected.learner.units.some(unit => unit.id === unitId), view.viewId + '/' + unitId)
      assert.deepEqual([...placement.tasks].filter(([, place]) => place.unitId === unitId), [], view.viewId + '/' + unitId)
    }
    const ePhaseTask = profile === 'lk' ? '879491c0-7153-570b-91f4-c61d9fe8a143' : '5773ccbe-cd20-5ba0-99a5-7ccd5f42be51'
    const ePhasePlace = placement.tasks.get(ePhaseTask)!
    assert.deepEqual([ePhasePlace.rule, ePhasePlace.unitId], ['closesUnitAbove', 'physics-e-phase'], view.viewId + '/' + ePhaseTask)
  }
}

// Package PS (5 December 2026): 7.1, 7.4 and 8.2 of the lower stage (G9) get child sections. The only task that changes its
// authored place is d513289a in the lower-stage view, which moves from 7.4 into its force child (see below). A task of
// "Übungen Jahrgangsstufe 7" or "Übungen Jahrgangsstufe 8" that examines goals of one child moves into that child, the
// two mixed optics tasks into 7.1 and the mixed electricity task into 8.2. Tasks that also examine goals
// of other sections keep closing the lower stage. "Bewegungen beschreiben" and 7.4 itself have no task in Hesse.
for (const stem of ['gk', 'lk', 'gk-g9', 'lk-g9', 'seki-g9']) {
  const view = read(`curricula/DE/Gymnasium/composition-views/physik/de-he-${stem}.view.json`) as View
  const projected = projectSourceViewUnitsBoth(physics, view, { graph: catalog, materials })
  const placement = projected.learner.taskPlacement!
  const year7 = 'physics-he-seki-practice-0', year8 = 'physics-he-seki-practice-1'
  const psMoved: Record<string, [string, string[]]> = {
    'physics-he-seki-light': [year7, ['35dd0a33-e5d5-53b9-8438-3d339173db1b']],
    'physics-he-seki-light-rays': [year7, ['1a0dd12c-f30f-5e62-860b-93e393db9ce8']],
    'physics-he-seki-light-reflection-refraction': [year7, ['899481ae-2917-5fb0-805e-29e7c3c051be', 'a6f40821-695f-5c38-a572-3bc912e3d8e7']],
    // Vision defects need refraction since 24 December 2026, so the task on both names the safety goal alone.
    'physics-he-seki-light-lenses-eye': [year7, ['2437c7ee-3d59-544a-b9a0-8c5de0af54ad', '5353aabf-68c9-5788-8c25-8ed7e3ea42f3']],
    'physics-he-seki-mechanics': [year7, []],
    'physics-he-seki-mechanics-bodies': [year7, ['d304cfd0-f87c-51f7-8dee-f5f405da4b3d']],
    'physics-he-seki-mechanics-motion': [year7, []],
    'physics-he-seki-mechanics-forces': [year7, ['449d9732-a869-5126-8879-564da5c3d263', '7072dfbc-f684-5d4e-8c9a-ee74f7ebeeba',
      '8f62ab5e-20fc-562f-8121-63c082313e6e', 'd8bad724-03ea-510a-8415-928332ed4979']],
    'physics-seki-voltage-circuits-safety-batch-011': [year8, ['de7528cc-8c5d-5cd6-8d08-f8ce7457e666']],
    'physics-he-seki-electricity-static': [year8, ['119cb138-b0c4-559d-8f1a-a4ae42db0656', '8939373f-a243-54e4-99c6-7a18f212edcf']],
    'physics-he-seki-electricity-circuits': [year8, ['5a530302-1303-517f-82cc-9cd457b792a8', '5f3bbce4-b0b9-5997-8c41-f58b2a8a8fa6']],
    'physics-he-seki-electricity-household': [year8, ['eb5e147f-a67c-542e-858b-533a00af7af2']],
  }
  // In the lower-stage view the balance of forces on a line and its task lie in 7.4; the task stays in the force child.
  const forceBalanceTask = 'd513289a-80a3-5e48-95d3-5791736cddba'
  for (const [unitId, [source, taskIds]] of Object.entries(psMoved)) {
    const unit = projected.learner.units.find(item => item.id === unitId)
    assert(unit, view.viewId + '/' + unitId)
    const own = [...placement.tasks].filter(([taskId, place]) => place.unitId === unitId && taskId !== forceBalanceTask).map(([taskId]) => taskId).sort()
    // The resistance task is already authored at the circuit, alongside the two tasks moved from year 8.
    const expectedTasks = [...taskIds]
    if (unitId === 'physics-he-seki-electricity-circuits') {
      const component = 'af4ed192-0202-509a-8e01-8c23844aa54c'
      const place = placement.tasks.get(component)!
      assert.deepEqual([place.rule, place.sectionId, place.unitId], ['stays', unitId, unitId], view.viewId)
      assert(unit.ownGoalIds.includes(component), view.viewId)
      expectedTasks.push(component)
    }
    assert.deepEqual(own, expectedTasks.sort(), view.viewId + '/' + unitId)
    for (const taskId of taskIds) {
      const place = placement.tasks.get(taskId)!
      assert.deepEqual([place.rule, place.sectionId], ['moves', source], view.viewId + '/' + taskId)
      assert(unit.ownGoalIds.includes(taskId), view.viewId + '/' + taskId)
    }
  }
  const forceBalance = placement.tasks.get(forceBalanceTask)!
  if (stem === 'seki-g9') {
    assert.deepEqual([forceBalance.rule, forceBalance.sectionId, forceBalance.unitId],
      ['stays', 'physics-he-seki-mechanics-forces', 'physics-he-seki-mechanics-forces'], view.viewId)
  } else assert.equal(forceBalance.unitId, 'physics-e2-several-forces', view.viewId)
  for (const [taskId, source] of [['924e1187-a067-5eb6-8d8d-85525ee6c837', year8], ['a3c513d0-8fb9-5bd5-88cc-041527ff097d', year8],
    ['2c195204-2e21-5369-8782-7bf4fc41bf9f', year8], ['0b8aff9a-6c77-51b9-82d4-725a21f32a90', 'physics-he-seki-practice-2'],
    ['def74475-7126-5e55-8517-498951118f26', 'physics-he-seki-practice-2']] as const) {
    const place = placement.tasks.get(taskId)!
    assert.deepEqual([place.rule, place.sectionId, place.unitId], ['closesUnitAbove', source, 'physics-seki'], view.viewId + '/' + taskId)
  }
}

// Package "Diodenaufgaben" (6 December 2026, corrected the same day): in the eight Hessian views with the upper stage the
// two semiconductor tasks are authored at the end of "Dioden". Each examines one preparation (9f265f49, dc55adac), whose
// one learning place is the semiconductor section directly before "Dioden". They examine no regular goal, so the rule
// keeps them in "Dioden" (`stays`, counted as examining nothing). The semiconductor section keeps its two preparations,
// holds no regular target and is no unit any more.
for (const stem of ['gk', 'lk', 'gk-g8', 'lk-g8', 'gk-g9', 'lk-g9', 'sekii-gk', 'sekii-lk']) {
  const view = read(`curricula/DE/Gymnasium/composition-views/physik/de-he-${stem}.view.json`) as View
  const projected = projectSourceViewUnitsBoth(physics, view, { graph: catalog, materials })
  const placement = projected.learner.taskPlacement!
  const diodes = 'physics-final-diode-sekii'
  for (const taskId of ['a8d99168-62cc-5771-bb5d-9ba833d84193', '8670cff6-fe9c-5f7e-8cba-d170134965a6']) {
    const place = placement.tasks.get(taskId)
    assert(place, `${view.viewId}/${taskId}`)
    assert.deepEqual([place.rule, place.sectionId, place.unitId, place.examinedGoalIds], ['stays', diodes, diodes, []], `${view.viewId}/${taskId}`)
    for (const reading of [projected.learner, projected.authored]) {
      assert.deepEqual(reading.units.filter(unit => unit.ownGoalIds.includes(taskId)).map(unit => unit.id), [diodes], `${view.viewId}/${taskId}`)
    }
  }
  for (const reading of [projected.learner, projected.authored]) {
    assert(reading.units.some(unit => unit.id === diodes), `${view.viewId}: Dioden is a unit`)
    assert(!reading.units.some(unit => unit.id === 'physics-semiconductor-sekii'), `${view.viewId}: the semiconductor section is no unit`)
  }
}

// The Cockpit's sorted tree of the real view: in every unit that takes moved tasks they come last, in their authored order.
{
  const { placed, shown } = learnerTree(physicsView, physics, materials)
  const placement = placed.placements.get(physicsView.viewId)!
  const sectionOf = new Map(placed.entries.flatMap(entry => entry.goals).filter(goal => goal.extendedData?.compositionViewId === physicsView.viewId)
    .map(goal => [String(goal.extendedData?.compositionAnchorNodeId ?? goal.extendedData?.compositionNodeId), goal.id]))
  const units = [...placement.movedInto]
  assert(units.length >= 5, `Hessian Physics GK: units that take moved tasks (${units.length})`)
  for (const [unitId, taskIds] of units) {
    const list = shown.get(sectionOf.get(unitId) ?? '') ?? []
    assert.deepEqual(list.slice(list.length - taskIds.length), taskIds, `${unitId}: the sorted tree shows the moved tasks last in authored order`)
  }
}

// 4b. Hessian Mathematics GK (de-he-gym-sekii-math-gk): an orientation goal is never examined (correction of 3 December
// 2026). Until 7 December 2026 the thirteen Abitur proposal tasks A1 to D1 required only the subject's opening "Warum
// Mathematik?" (71cec9fb), so they examined nothing and stayed in "Prüfungsvorschläge" under "Abiturprüfung". Since then
// a task directly requires only the goals it examines completely (package MA, rules R1 to R7): a task whose goals lie in
// one topic moves to the end of that topic, the two tasks whose goals span the upper stage close it, and the nine tasks
// that keep only the opening stay: six examine no goal completely, and A1, B2 and C1 would land before content they need
// (A1 in E.3 before the product rule with the exponential function, B2 at the end of the Einführungsphase before the
// integral, C1 in ten Grundkurs views of other Länder before the learning place of bd3576b8), so R7 withholds their
// edges. Both sections stay shown.
{
  const mathView = read('curricula/DE/Gymnasium/composition-views/mathematik/de-he-sekii-gk.view.json') as View
  const math = landscapes.find(landscape => landscape.landscapeId === mathView.landscapeId)!
  const proposals = (function find(nodes: unknown): Array<Record<string, unknown>> {
    for (const node of Array.isArray(nodes) ? nodes as Array<Record<string, unknown>> : []) {
      if (node.id === 'he-upper-5-abitur-tasks') return node.children as Array<Record<string, unknown>>
      const found = find(node.children)
      if (found.length) return found
    }
    return []
  })(mathView.rootNodes).map(node => String(node.goalId))
  assert.equal(proposals.length, 13, 'the view places thirteen Abitur proposal tasks')
  const opening = '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'
  const mathGoals = new Map(math.goals.map(goal => [goal.id, goal]))
  const mathPlacement = projectSourceViewUnitsBoth(math, mathView, { graph: catalog, materials }).learner.taskPlacement!
  const expected: Record<string, [string, string | null]> = {
    '65cc2ab6-483e-5b2f-a77c-2f6c987439e8': ['staysNoExaminedGoal', null],
    '629b1ce0-b604-594a-8113-8e0af351dbb1': ['closesUnitAbove', 'sek2-gk'],
    'f85d225d-9441-5479-b798-661e3ae9bdfa': ['staysNoExaminedGoal', null],
    '0c3cd465-ea5e-51e5-bec5-24298bc2a1fa': ['staysNoExaminedGoal', null],
    'fcb905ce-1276-5626-8c60-de0f035a9404': ['staysNoExaminedGoal', null],
    '87ce54e8-8d6d-5ebb-bae4-018bfb079b39': ['staysNoExaminedGoal', null],
    '341630b3-0268-5371-89d3-9fb793bfcc32': ['staysNoExaminedGoal', null],
    '5c56c1ee-5440-5455-a9f4-f3fd05ec4dd8': ['moves', 'he-upper-2-q2-3-lines'],
    '64a8a44d-d45b-5296-8123-834b4f88d6da': ['staysNoExaminedGoal', null],
    '53de0639-c08b-53dc-8f70-9b519b7ecbbd': ['closesUnitAbove', 'sek2-gk'],
    '377e1f12-c134-50bb-a0a8-d3536cfee1ef': ['staysNoExaminedGoal', null],
    '3449ecb6-7f5b-5ff2-b058-7eb6ca09ea39': ['staysNoExaminedGoal', null],
    'c2f6b981-f832-52ab-aa20-5e816eb33e64': ['moves', 'he-upper-3-q3-2-bernoulli'],
  }
  assert.deepEqual([...proposals].sort(), Object.keys(expected).sort(), 'the thirteen proposal tasks')
  for (const taskId of proposals) {
    const place = mathPlacement.tasks.get(taskId)!
    assert.deepEqual([place.rule, place.sectionId, place.unitId], [expected[taskId][0], 'he-upper-5-abitur-tasks', expected[taskId][1]],
      `${taskId}: an Abitur proposal task goes to the unit of what it examines`)
    assert.deepEqual([...place.examinedGoalIds].sort(), mathGoals.get(taskId)!.requires!.filter(id => id !== opening).sort(),
      `${taskId}: it examines exactly what it requires besides the opening`)
  }
  assert.deepEqual(mathPlacement.removedUnitIds.filter(id => id === 'abitur' || id === 'he-upper-5-abitur-tasks'), [], 'the Abitur sections are not emptied')
  // The Cockpit's tree shows both sections; the proposals keep the two closing tasks and the nine that examine nothing.
  const staying = proposals.filter(id => expected[id][0] !== 'moves')
  const { placed, goals, shown } = learnerTree(mathView, math, materials)
  const abiturSection = sectionGoalId(mathView.viewId, 'abitur'), proposalSection = sectionGoalId(mathView.viewId, 'he-upper-5-abitur-tasks')
  assert(goals.has(abiturSection) && goals.has(proposalSection), 'the Cockpit shows "Abiturprüfung" and "Prüfungsvorschläge"')
  assert((shown.get(abiturSection) ?? []).includes(proposalSection), '"Prüfungsvorschläge" stays under "Abiturprüfung"')
  assert.deepEqual([...shown.get(proposalSection) ?? []].sort(), [...staying].sort(), 'the proposals keep the eleven tasks that do not move')
  assert.deepEqual([...placed.placements.get(mathView.viewId)!.movedInto.values()].flat().filter(id => proposals.includes(id)).sort(),
    proposals.filter(id => !staying.includes(id)).sort(), 'the other two proposal tasks move in the Cockpit as well')
}

// 4c. The 27 Hessian Abitur proposal tasks (13 GK, 14 LK): their direct requires and the teachers' credit
// examData.coveredGoalIds, bound explicitly (package MA, rules R1 to R7 in
// curricula/DE/Gymnasium/quality/learning-units/mathematics-he-abitur-prerequisites-2026-12-07/README.md). A task requires
// only goals it examines completely; one that examines none keeps only the opening and credits nothing, and so does one
// that these edges would place before content it needs in any view that holds it (R7: GK A1, GK B2, GK C1, LK A1, LK A3,
// LK A5, LK C1). LK B1 has its two edges and five credits back since 9 December 2026: its sample solution differentiates
// only e^(±0.02x) and e^(±ax), the case of d0a9e407 that lies before it in every view, not the Leistungskurs chain rule
// ae5010cc (curricula/DE/Gymnasium/quality/learning-units/mathematics-lk-b1-edges-2026-12-09/README.md).
{
  const math = landscapes.find(landscape => landscape.landscapeId === '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced')!
  const mathGoals = new Map(math.goals.map(goal => [goal.id, goal]))
  const abiturTasks: Record<string, [string, string[], string[]]> = {
    '65cc2ab6-483e-5b2f-a77c-2f6c987439e8': ['GK A1', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    '629b1ce0-b604-594a-8113-8e0af351dbb1': ['GK A2', ['e9c401b1-144d-525f-a148-a1113b2e82a8', '70f37fda-545f-51dc-a002-c8e435e5c4a5'],
      ['e9c401b1-144d-525f-a148-a1113b2e82a8', '70f37fda-545f-51dc-a002-c8e435e5c4a5', '623cd47f-6f9e-58a7-911c-69e4a8609a27', 'c65ecabf-d00b-4e2d-99ae-b64692325ffb']],
    'f85d225d-9441-5479-b798-661e3ae9bdfa': ['GK A3', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    '0c3cd465-ea5e-51e5-bec5-24298bc2a1fa': ['GK A4', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    'fcb905ce-1276-5626-8c60-de0f035a9404': ['GK A5', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    '87ce54e8-8d6d-5ebb-bae4-018bfb079b39': ['GK A6', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    '341630b3-0268-5371-89d3-9fb793bfcc32': ['GK A7', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    '5c56c1ee-5440-5455-a9f4-f3fd05ec4dd8': ['GK A8', ['7aa1abee-d6ec-528a-b110-f2260b0cda51'],
      ['7aa1abee-d6ec-528a-b110-f2260b0cda51']],
    '64a8a44d-d45b-5296-8123-834b4f88d6da': ['GK A9', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    '53de0639-c08b-53dc-8f70-9b519b7ecbbd': ['GK B1', ['886caebc-a042-4a94-91f9-6dc184203c42', '1511b39a-4094-5450-a755-4a3ad3339733'],
      ['886caebc-a042-4a94-91f9-6dc184203c42', '1511b39a-4094-5450-a755-4a3ad3339733', 'c65ecabf-d00b-4e2d-99ae-b64692325ffb']],
    '377e1f12-c134-50bb-a0a8-d3536cfee1ef': ['GK B2', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    '3449ecb6-7f5b-5ff2-b058-7eb6ca09ea39': ['GK C1', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    'c2f6b981-f832-52ab-aa20-5e816eb33e64': ['GK D1', ['9de07e13-6a5f-5b49-a6d4-0decefb95784'],
      ['9de07e13-6a5f-5b49-a6d4-0decefb95784', 'e495fa38-b198-5280-a405-9e41cafd6d17']],
    '57c6506d-5412-5dc9-9d41-32d860f02a08': ['LK A1', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    '3a2d5b64-3818-5d8a-b230-c2848aa75b2b': ['LK A2', ['12f4b957-da3d-53d5-a924-45a634ab8d44'],
      ['12f4b957-da3d-53d5-a924-45a634ab8d44', 'c65ecabf-d00b-4e2d-99ae-b64692325ffb']],
    '083079c3-bd26-5404-bd6a-7ec6cd9c0b43': ['LK A3', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    '4eaf7b88-ca73-537c-8067-029a7b1116fa': ['LK A4', ['3def350a-c01c-51c3-be74-b3de20ee53e1'],
      ['3def350a-c01c-51c3-be74-b3de20ee53e1']],
    '81798ff9-cba0-5962-a95f-f930b543d606': ['LK A5', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    '8c12d84a-beff-5dbe-9a79-ae87462b903d': ['LK A6', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    'fb48b8f8-1025-55bf-8ad4-4c6d6b538ea4': ['LK A7', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    '4a906a0c-44eb-559a-99a7-9fc01b90409a': ['LK A8', ['72dfc164-455d-4b63-85f0-96e803c9a1d5'],
      ['72dfc164-455d-4b63-85f0-96e803c9a1d5']],
    '4e0291cf-c322-5f4d-a9d2-53a5fb40e45e': ['LK A9', ['edaf0bb4-e12e-5a6c-b484-91124ba209f3'],
      ['edaf0bb4-e12e-5a6c-b484-91124ba209f3']],
    '0c36723f-0de5-5bdb-8f07-3e67405c855e': ['LK A10', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    '68a262fc-43f4-5d23-af30-853870bfd45b': ['LK B1', ['164921f6-3bf7-5efc-a438-ea4759dca9ef', 'e9114fc2-1a87-5ef5-8fa3-7ee4c9bbe0dd'],
      ['164921f6-3bf7-5efc-a438-ea4759dca9ef', 'e9114fc2-1a87-5ef5-8fa3-7ee4c9bbe0dd', 'c65ecabf-d00b-4e2d-99ae-b64692325ffb', 'e7350739-c89f-5c7b-b4d1-717d6a767298', 'e9ad45b9-c0d2-5804-b6bf-79e5ce041d2c']],
    '5d3fd2c4-7c7e-569e-ae02-75486573f3cc': ['LK B2', ['49f9059a-876c-5051-8146-d008b5cc691c', '6ca8ad6b-a770-5d5e-9f91-7211c54c45b0', '647888d2-8e23-52b2-a2ec-fad3f31cb1a6'],
      ['49f9059a-876c-5051-8146-d008b5cc691c', '6ca8ad6b-a770-5d5e-9f91-7211c54c45b0', '647888d2-8e23-52b2-a2ec-fad3f31cb1a6', '7feaaebd-cc8d-522b-8b3a-ea22675c65dd', '993a14e8-60f0-5764-9340-b2447a5fa84b']],
    '000b2764-c5d9-5521-b39e-fc15a4aa72e2': ['LK C1', ['71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'],
      []],
    '6eb917e6-a204-5150-833f-a4455c8a05b0': ['LK D1', ['9de07e13-6a5f-5b49-a6d4-0decefb95784'],
      ['9de07e13-6a5f-5b49-a6d4-0decefb95784']],
  }
  assert.equal(Object.keys(abiturTasks).length, 27, 'the 27 Hessian Abitur proposal tasks')
  for (const [taskId, [label, requires, covered]] of Object.entries(abiturTasks)) {
    const task = mathGoals.get(taskId) as (UiGoal & { examData?: { coveredGoalIds?: string[] } }) | undefined
    assert(task, `${label}: task ${taskId} is in the catalog`)
    assert.deepEqual(task.requires, requires, `${label}: requires`)
    assert.deepEqual(task.examData?.coveredGoalIds, covered, `${label}: examData.coveredGoalIds`)
  }
}

// 4d. In the national courses the full Mathematics paper and the spectrum problem of Physics revisit earlier work in Q4.
// Check the learner's tree and the merged units in both profile orders, for both stage selections.
for (const stage of ['', 'sekii-']) {
  const papers = ['8e6c1f21-4e5f-5b80-824c-8db4469f0f9a', '87df34cc-8991-58e3-881b-b9a8816e08fd']
  const trialCount = '9de07e13-6a5f-5b49-a6d4-0decefb95784'
  const spectrum = '93cdaa49-88e8-5e26-8506-656366d9ce3c'
  for (const subject of ['math', 'physics']) {
    const [gk, lk] = ['gk', 'lk'].map(profile => {
      const view: View = subject === 'math'
        ? read(`curricula/DE/Gymnasium/composition-views/mathematik/de-de-${stage}${profile}.view.json`)
        : JSON.parse(nationalPhysics(`${stage}physics-${profile}`))
      const landscape = landscapes.find(item => item.landscapeId === view.landscapeId)!
      return projectSourceViewUnitsBoth(landscape, view, { graph: catalog, materials })
    })
    const checkQ4 = (projection: ViewUnitProjection, tasks: string[]) => {
      const section = subject === 'math' ? 'math-abitur' : 'physics-q4-review'
      for (const task of tasks) {
        const label = projection.viewId + '/' + task
        const place = projection.taskPlacement!.tasks.get(task)
        assert(place, label)
        // A full paper names no single goal it examines, so it closes no unit and stays where the course puts it.
        assert.deepEqual([place.rule, place.sectionId, place.unitId],
          subject === 'math' ? ['staysNoExaminedGoal', section, null] : ['stays', section, section], label)
        if (subject === 'math') assert.deepEqual(place.examinedGoalIds, [], label)
        assert.deepEqual(projection.units.filter(unit => unit.ownGoalIds.includes(task))
          .map(unit => [unit.id, unit.parentUnitId]), [[section, subject + '-q4']], label)
      }
      if (subject !== 'math') return
      const trials = projection.units.find(unit => unit.id === '3b2c7b6c-e463-5ef2-9c33-a2b8f991146f')
      assert(trials?.ancestry.includes('math-q2'), projection.viewId)
      assert.deepEqual(trials.childUnitIds, [], projection.viewId)
      assert.deepEqual(trials.ownGoalIds, [trialCount, 'eabc6f4d-f079-54f8-a278-0abda01247f8'], projection.viewId)
    }
    checkQ4(gk.learner, [subject === 'math' ? papers[0] : spectrum])
    checkQ4(lk.learner, [subject === 'math' ? papers[1] : spectrum])
    for (const pair of [[lk.authored, gk.authored], [gk.authored, lk.authored]]) {
      const merged = mergeViewUnitProjections(pair)
      checkQ4(placeTasksInViewUnits(merged, { ...taskUnitGraphFacts(catalog, merged.landscapeId),
        boundUnit: unitId => materialBindsUnit(materials, merged.landscapeId, merged.viewId, unitId) }), subject === 'math' ? papers : [spectrum])
    }
  }
}

// 4e. A paper of Q4 stays together in every national course, also where a problem examines one earlier half-year only.
for (const [folder, subject] of [['mathematik', 'math'], ['physik', 'physics'], ['chemie', 'chemistry'], ['biologie', 'biology'], ['wirtschaft', 'economics'], ['politik-und-wirtschaft', 'politics-economics']] as const) {
  const directory = resolve(root, 'curricula/DE/Gymnasium/composition-views', folder)
  let checked = 0
  for (const file of readdirSync(directory).filter(name => /^de-de-(?:gym-)?(?:sekii-)?(?:(?:physics|chemistry|biology|economics|politics-economics)-)?(?:gk|lk)\.view\.json$/.test(name)).sort()) {
    const view = JSON.parse(readFileSync(resolve(directory, file), 'utf8')) as View
    const landscape = landscapes.find(item => item.landscapeId === view.landscapeId)!
    const { authored, learner } = projectSourceViewUnitsBoth(landscape, view, { graph: catalog, materials })
    const group = authored.units.find(unit => unit.id === `${subject}-abitur` && unit.parentUnitId === `${subject}-q4`)
    if (!group) continue
    checked++
    const offered = group.ownGoalIds.filter(id => learner.taskPlacement!.tasks.has(id))
    assert(offered.length, `${view.viewId}: Q4 offers Abitur problems`)
    assert.deepEqual(learner.units.find(unit => unit.id === group.id)?.ownGoalIds, offered, `${view.viewId}: the Abitur problems stay in Q4`)
  }
  assert(checked >= 2, `${folder}: a national course with Abitur problems in Q4`)
}

// 4f. The final paper after grade 10 stays together too, also where one of its tasks examines a single earlier grade.
// Mathematics writes it as one task that names no single goal.
for (const [folder, subject] of [['mathematik', 'math'], ['physik', 'physics'], ['chemie', 'chemistry'], ['biologie', 'biology'], ['wirtschaft', 'economics'], ['politik-und-wirtschaft', 'politics-economics']] as const) {
  const directory = resolve(root, 'curricula/DE/Gymnasium/composition-views', folder)
  let checked = 0
  for (const file of readdirSync(directory).filter(name => /^de-de-(?:gym-)?(?:seki(?:-(?:physics|chemistry|biology|economics|politics-economics))?|(?:(?:physics|chemistry|biology|economics|politics-economics)-)?(?:gk|lk))\.view\.json$/.test(name)).sort()) {
    const view = JSON.parse(readFileSync(resolve(directory, file), 'utf8')) as View
    const landscape = landscapes.find(item => item.landscapeId === view.landscapeId)!
    const { authored, learner } = projectSourceViewUnitsBoth(landscape, view, { graph: catalog, materials })
    const group = authored.units.find(unit => unit.id.endsWith('j10-paper'))
    if (!group) continue
    checked++
    assert.equal(group.ownGoalIds.length, subject === 'math' ? 1 : 4, `${view.viewId}: the final paper has all its tasks`)
    assert.deepEqual(learner.units.find(unit => unit.id === group.id)?.ownGoalIds, group.ownGoalIds, `${view.viewId}: the final paper stays together`)
  }
  assert.equal(checked, 3, `${folder}: grades 5 to 10 and both courses hold the final paper`)
}

// 5. The projection applier equals the tree applier on the real views (Hessian Mathematics and Physics).
const viewDir = (subjectFolder: string) => resolve(root, 'curricula/DE/Gymnasium/composition-views', subjectFolder)
// The Hessian sections did not change. Check the bus task against both sets of prerequisites.
const bus = '0c44524c-f617-5076-8acf-729cd5515c14'
const math = landscapes.find(item => item.goals.some(goal => goal.id === bus))!
const previousMath = replayMathCoursePrerequisites(goalsBeforeEnglishImages(projectOutLearningUnits(math)),
  read('app/scripts/config/math-course-prerequisite-replay-20261217.json'))
const previousCatalog = new UnitGraph(landscapes.map(item => item === math ? previousMath : item))
let views = 0
for (const [folder, pattern] of [['physik', /^de-he-/], ['mathematik', /^de-he-/]] as const) {
  for (const file of readdirSync(viewDir(folder)).filter(name => pattern.test(name) && name.endsWith('.view.json')).sort()) {
    const view = JSON.parse(readFileSync(resolve(viewDir(folder), file), 'utf8')) as CompositionView
    const landscape = landscapes.find(item => item.landscapeId === view.landscapeId)
    if (!landscape) continue
    const { learner } = projectSourceViewUnitsBoth(landscape, view, { graph: catalog, materials })
    // The course rule of 5 December 2026 comes first: the projection applier places the tasks of the learner's reading
    // before the rule, which leaves out the tasks the view's course does not offer.
    const unplaced = projectSourceViewUnitsBoth(landscape, view, { graph: catalog, materials }, false).learner
    const viaUnits = placeTasksInViewUnits(unplaced, { ...taskUnitGraphFacts(catalog, landscape.landscapeId),
      boundUnit: unitId => materialBindsUnit(materials, landscape.landscapeId, view.viewId, unitId) })
    const shape = (projection: ViewUnitProjection) => ({ course: viewUnitsAsCourse(projection), outside: projection.goalIdsOutsideUnits,
      tasks: sortedObject(Object.fromEntries([...projection.taskPlacement!.tasks].map(([id, place]) => [id, place.rule + ':' + place.unitId]))),
      moved: [...projection.taskPlacement!.movedInto], removed: projection.taskPlacement!.removedUnitIds })
    assert.deepEqual(shape(viaUnits), shape(learner), `${view.viewId}: projection applier equals tree applier`)
    if (folder === 'mathematik' && /^de-he-(?:sekii-)?(?:gk|lk)\b/.test(file)) {
      // The mixed task spans four E fields. In upper-stage-only views its authored
      // place closes E directly. Cross-stage views keep the historical exercise collection.
      const mixedId = 'e7013f6e-6051-5c88-8b4b-e054dc8db4cc'
      const mixed = learner.taskPlacement!.tasks.get(mixedId)
      assert(mixed, view.viewId)
      const upperOnly = file.startsWith('de-he-sekii-')
      assert.deepEqual([mixed.rule, mixed.sectionId, mixed.unitId],
        [upperOnly ? 'stays' : 'closesUnitAbove', upperOnly ? 'e-phase' : 'he-upper-0-exercises', 'e-phase'], view.viewId)
      assert.deepEqual([...mixed.examinedGoalIds].sort(), [...landscape.goals.find(goal => goal.id === mixedId)!.requires!].sort(), view.viewId)

      const trig = learner.taskPlacement!.tasks.get('2c30949d-0381-5d32-81cf-c6eac7711399')
      assert(trig, view.viewId)
      assert.deepEqual([trig.sectionId, trig.unitId], ['he-upper-0-exercises', 'he-upper-0-e-5'], view.viewId)
      assert.deepEqual([...trig.examinedGoalIds].sort(), [
        '56fba457-ab98-5b96-963e-ec284458c17f', '58d2f963-4fb9-550d-a832-f5ac60808900',
      ], view.viewId)

      // Since issue #437 (9 December 2026) the growth assessment no longer requires the unexamined e7350739 and
      // 93fcf49d: what it examines lies in the Q1.3 child on growth and decay, so it moves to the end of that child
      // instead of spanning two Q1.3 children. The integral assessment closes just the first Q1.3 child. The growth
      // assessment requires the Leistungskurs goal df7338ef: since the course rule of 5 December 2026 the Grundkurs
      // does not offer it.
      const growth = learner.taskPlacement!.tasks.get('5886c6e8-2bea-5401-a834-9bd621b04bda')
      if (view.scope.courseProfile === 'LK') {
        assert(growth, view.viewId)
        assert.deepEqual([growth.rule, growth.sectionId, growth.unitId],
          ['moves', 'he-upper-1-exercises', 'he-upper-1-q1-3-growth-decay'], view.viewId)
        assert(growth.examinedGoalIds.includes('df7338ef-65ba-5ece-8aec-7f520dfe5710'), view.viewId)
        assert(!growth.examinedGoalIds.includes('e7350739-c89f-5c7b-b4d1-717d6a767298'), view.viewId)
      } else assert.equal(growth, undefined, view.viewId)
      assert.equal(learner.taskPlacement!.tasks.get('2a371566-b59c-5e32-98b4-c2e41e2b7280')?.unitId,
        'he-upper-1-q1-3-integral-function', view.viewId)

      // Q2 cut (package MQ2, 5 December 2026): a task follows the topic child of Q2.1 to Q2.5 that holds what it
      // examines. The Leistungskurs tasks are absent from the Grundkurs; the volume task is absent where the volume
      // goals are preparations (de-he-sekii-lk).
      const lk = view.scope.courseProfile === 'LK'
      const q2 = (taskId: string) => {
        const place = learner.taskPlacement!.tasks.get(taskId)
        return place ? [place.rule, place.unitId] : null
      }
      const lkOnly = (unitId: string) => lk ? ['moves', unitId] : null
      // The Leistungskurs task of Q2.1 examined goals of three of its children and closed Q2.1. Since issue #437
      // (9 December 2026) it no longer requires the unexamined 6517427b and 91311908 and examines only the
      // compositions of its child on parameters and compositions, at whose end it now stands.
      assert.deepEqual(q2('bd2c5e29-31c6-58bf-9858-d08e9c8a32ad'), lkOnly('he-upper-2-q2-1-parameters-compositions'), view.viewId)
      assert.deepEqual(q2('e457af0b-e87f-5d61-9177-41daa6361dd3'), lkOnly('he-upper-2-q2-1-parameters-compositions'), view.viewId)
      for (const taskId of ['be48054d-48f7-54c0-8248-d0a462ad6dc9', 'e98672c6-871a-5d0b-889c-5afc51040f0d']) {
        assert.deepEqual(q2(taskId), lkOnly('he-upper-2-q2-2-vectors-dot-product'), view.viewId)
      }
      // In the upper-only LK the pyramid needs the volume preparation from Q2.3. Keep it
      // in the Q2 exercises so it follows the solids topic in Q2.2.
      if (lk && upperOnly) assert(learner.units.some(unit => unit.id.startsWith('he-upper-2-q2-3')
        && unit.preparationGoalIds.includes('288633c1-f61c-5b48-af7e-a80357f96cad')))
      assert.deepEqual(q2('1878f680-095c-511d-aaed-e98393f7fde9'),
        lk && upperOnly ? ['stays', 'he-upper-2-exercises'] : ['closesUnitAbove', 'q2'], view.viewId)
      assert.deepEqual(q2('338135aa-d5bb-5b53-8413-90fa8f1e4fb6'), ['moves', 'he-upper-2-q2-3-lines'], view.viewId)
      for (const taskId of ['240f7716-7c6f-5705-876e-8046fd8a6720', '60dbe2ed-55fb-5352-8829-1ea23fbee024']) {
        assert.deepEqual(q2(taskId), lkOnly('he-upper-2-q2-3-distances-reflection'), view.viewId)
      }
      assert.deepEqual(q2('a7896fa5-993e-52b9-8aa4-10420b35bfd9'), lkOnly('he-upper-2-q2-3-reflections-cross-product-parabolas'), view.viewId)
      assert.deepEqual(q2('b321e32c-1dff-5529-8200-6879ee8fb10b'), lkOnly('he-upper-2-q2-3-vector-deepening'), view.viewId)
      assert.deepEqual(q2('d110ab96-275e-5ccb-8851-e02725baf31c'),
        lk && upperOnly ? null : ['moves', 'he-upper-2-q2-3-volumes'], view.viewId)
      assert.deepEqual(q2('42752317-6022-47f2-8b34-160db5ef01fb'), lkOnly('he-upper-2-q2-5-rotations-fixed-points'), view.viewId)

      // Q3 cut (package MQ3, 5 December 2026): the Q3 tasks follow the Themenfeld or child that holds what they examine.
      // The exercise section keeps its eight references; Q3 is closed by two tasks in the Leistungskurs. The
      // normal-distribution task exists only in the Leistungskurs. Since the course rule of 5 December 2026 the
      // Grundkurs does not offer 9cf020ee, 76f38b00, 3c8c4a64 and a03dc5af: each directly requires a goal of the
      // Leistungskurs only (HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS in LearnerControllerIntegrationTest), so Q3 has
      // no closing task of its own in the Grundkurs.
      const q3 = q2
      assert.deepEqual(q3('77940875-ad1e-5272-9002-3ca9db810a18'), ['moves', 'he-upper-3-q3-1'], view.viewId)
      assert.deepEqual(q3('9cf020ee-4f6b-554e-97d6-eca3e2aabe99'), lk ? ['closesUnitAbove', 'q3'] : null, view.viewId)
      assert.equal(q3('99e45593-8509-5f51-832e-39ed2a9c10d9'), null, view.viewId)
      assert.deepEqual(q3('76f38b00-03a8-5afd-8bc8-f737abbb30cb'), lkOnly('he-upper-3-q3-3-test-errors'), view.viewId)
      assert.deepEqual(q3('3c8c4a64-f6d0-5eaf-b35a-d97c8566ee3b'), lkOnly('he-upper-3-q3-4'), view.viewId)
      assert.deepEqual(q3('6644a4dc-a773-525f-a382-5e1e3c592b4f'), ['moves', 'he-upper-3-q3-4'], view.viewId)
      // The inherited coverage still lists 7d9c565c from the normal-distribution child (#437), so this LK task closes Q3.
      assert.equal(q3('c83dc2d1-f44f-5fae-86ce-280c68c3c55e'), null, view.viewId)
      assert.deepEqual(q3('a03dc5af-44b4-53a6-9d82-fa5103d69374'), lk ? ['closesUnitAbove', 'q3'] : null, view.viewId)
      assert.deepEqual(q3('3f884dbe-108c-57eb-80cc-836bc4c79c9e'), ['moves', 'he-upper-3-q3-1-frequencies'], view.viewId)
      assert.deepEqual(q3('14e40ac8-9666-5bf5-a011-870d62b8e597'), lkOnly('he-upper-3-q3-2-normal-distribution'), view.viewId)
      // The tree-diagram task: H1 places it in Q3.1 of the pure upper-stage views (now its child), the six cross-stage
      // views keep it at its lower-stage place with the tree-diagram goal (decision W1).
      const treeTask = learner.taskPlacement!.tasks.get('82c1deff-b359-5813-9aae-8843df3bc2a1')
      assert(treeTask, view.viewId)
      const duration = view.scope.durationModel
      assert.deepEqual([treeTask.rule, treeTask.sectionId, treeTask.unitId], upperOnly
        ? ['stays', 'he-upper-3-q3-1-event-diagrams', 'he-upper-3-q3-1-event-diagrams']
        : ['moves', duration === 'G8' ? 'he-lower-6-exercises' : duration === 'G9' ? 'he-lower-7-exercises' : 'he-lower-10-exercises',
          duration === 'G8' ? 'he-lower-6-g8-6g-3' : 'he-lower-7-g9-7-4'], view.viewId)

      // Q4 cut (package MQ4, 5 December 2026): the remaining tasks in "Übungs- und Prüfungsaufgaben" stay authored there
      // and the rule places it on the leaf, section or Themenfeld that holds what it examines. The three Leistungskurs
      // tasks are absent from the Grundkurs. Without a duration (de-he-gk, de-he-lk) 4c319dfd and 7337049a also examine a
      // lower-stage goal (647ec09d of Jahrgang 8, d668c22d of Jahrgang 7) and close the subject root (decision W6).
      // Since the course rule of 5 December 2026 the Grundkurs does not offer 1969d4dc, 4c319dfd, 7337049a, 99b3435a,
      // b9a501c4, e45a39e5 and f77b9b40 either. The matrix task belongs to the Leistungskurs.
      // Both courses offer the common assessment for complex numbers.
      const q4 = (taskId: string) => {
        const place = learner.taskPlacement!.tasks.get(taskId)
        return place ? [place.rule, place.sectionId, place.unitId] : null
      }
      const exercises = 'he-upper-4-exercises'
      const moves = (unitId: string) => ['moves', exercises, unitId]
      const closes = (unitId: string) => ['closesUnitAbove', exercises, unitId]
      const noDuration = duration === undefined && !upperOnly
      assert.deepEqual(q4('74e9a588-cd05-5007-a715-f360fdea9989'), lk ? moves('he-upper-4-q4-1-calculus') : null, view.viewId)
      const lkOnlyQ4 = (place: string[]) => lk ? place : null
      assert.deepEqual(q4('1969d4dc-2ba6-5c26-ad7c-6e0114ab1fdf'), lkOnlyQ4(closes('sek2-lk')), view.viewId)
      // The material-bound unit keeps the shared task, the LK matrix task and the translation task.
      const forms = 'he-upper-4-q4-3-forms-arithmetic-equations'
      assert.equal(learner.units.find(unit => unit.id === forms)?.openingGoalId, 'd21d3651-bec2-5511-a63b-379438f8d648', view.viewId)
      assert.equal(q4('a8525adc-fad3-53f5-953f-213bd37b09e8'), null, view.viewId)
      assert.deepEqual(q4('95445a98-d6c5-53e5-b4d9-b11e8a0ea962'), ['stays', forms, forms], view.viewId)
      assert.deepEqual(q4('29a3514b-f2fa-577f-8888-f0bd6f408194'), lkOnlyQ4(['stays', forms, forms]), view.viewId)
      assert.deepEqual(q4('0908a10d-9b8c-4c09-8e8f-04e236bd2af8'), ['stays', forms, forms], view.viewId)
      assert.deepEqual(q4('1ff9d055-70cd-52d7-98b1-4338bc1ee59a'), lk ? moves('he-upper-4-q4-3-further-topics') : null, view.viewId)
      assert.deepEqual(q4('99b3435a-fdda-5d1b-9681-0ae6d7d5bfcd'), lkOnlyQ4(moves('he-upper-4-q4-2-problem-solving')), view.viewId)
      // Plausibility and substitution now have to be ready directly. They belong to two other branches
      // of Q4.2, so the common section moves up. The three scored skills remain unchanged.
      const prior = projectSourceViewUnitsBoth(previousMath, view, { graph: previousCatalog, materials })
        .learner.taskPlacement!.tasks.get(bus)
      assert(prior, view.viewId)
      assert.deepEqual([prior.rule, prior.sectionId, prior.unitId], moves('he-upper-4-q4-2-modelling'), view.viewId)
      const modelling = ['4a630596-6e2f-593e-bac6-2a6d8fa58e2f', 'fb4dcd2a-a6a9-5371-a2fc-95348ee130e0']
      assert.deepEqual(prior.examinedGoalIds, modelling, view.viewId)
      assert.deepEqual(q4(bus), moves('he-upper-4-q4-2'), view.viewId)
      assert.deepEqual(learner.taskPlacement!.tasks.get(bus)!.examinedGoalIds,
        [...modelling, 'a41761f2-8ba8-5af4-87c1-eb5e4ab1d020', 'f0f9c084-631f-5c04-a1c2-93b6b548dd32'].sort(), view.viewId)
      assert.deepEqual((math as SkillLandscape).goals.find(goal => goal.id === bus)!.examData?.coveredGoalIds,
        ['ae2ca565-928d-55f4-b804-7155cf210120', ...modelling], view.viewId)
      assert.deepEqual(q4('1fcb56db-5e3f-57da-862d-f3bdf9984af2'), lk ? moves('he-upper-4-q4-2-modelling-comparison') : null, view.viewId)
      assert.deepEqual(q4('b9a501c4-9d74-5514-b77b-895980b89b1b'), lkOnlyQ4(moves('he-upper-4-q4-2-communication')), view.viewId)
      // The caterer task (decision W5) requires only 5836c821 and closes C4 in all eight views.
      assert.deepEqual(q4('3095e125-fbb7-51c6-bf12-ffbb1735b9b7'), moves('he-upper-4-q4-2-modelling-validation'), view.viewId)
      assert.deepEqual(q4('f77b9b40-6afc-5d9e-821e-79903bbbcb94'), lkOnlyQ4(moves('he-upper-4-q4-2')), view.viewId)
      assert.deepEqual(q4('4c319dfd-ebb1-504b-a036-c780e1915900'),
        lkOnlyQ4(noDuration ? closes('math-root') : moves('he-upper-4-q4-2')), view.viewId)
      assert.deepEqual(q4('7337049a-c85c-5b94-adaa-81dc93528bf8'), lkOnlyQ4(closes(noDuration ? 'math-root' : 'sek2-lk')), view.viewId)
      assert.deepEqual(q4('e45a39e5-cc9b-577e-a28d-691319410b9a'), lkOnlyQ4(closes('sek2-lk')), view.viewId)
      // AO (5 December 2026): 9634bfe1 is authored in the E-phase exercises of every view and closes E.4; 0b2c68f9,
      // which examines only the lower-stage preparation 3e4032bd, stays in the E.1 child on special points of the two
      // upper-stage views. Neither is a Q4 task any more.
      assert.deepEqual(q4('9634bfe1-39ea-5428-a042-c3f970f811a3'), ['moves', 'he-upper-0-exercises', 'he-upper-0-e-4'], view.viewId)
      if (upperOnly) {
        assert.deepEqual(q4('0b2c68f9-f9d4-57c1-af56-3b7d639f1631'),
          ['stays', 'he-upper-0-e-1-special-points', 'he-upper-0-e-1-special-points'], view.viewId)
      }
    }
    if (folder === 'mathematik' && /^de-he-(?:seki-g9|gk-g9|lk-g9|gk|lk)\.view\.json$/.test(file)) {
      // Sek I cut (package MS, 5 December 2026): the twelve Sek I sections of the five Hessian views for G9 or without a
      // duration have topic children, and twelve trigonometry goals moved from 10.1 and 10.3 to 10.4. Every Sek I task
      // keeps its authored place; the rule places it on the child or section that holds what it examines. Without a
      // duration (de-he-gk, de-he-lk) the year tasks lie in the assessment parts of the views: c82e4a0a and df9ecf0f
      // stay in theirs, 8a360e18 examines only 2041f4ec there and moves into the congruence child, the radian and sine
      // tasks examine only preparations and stay, and the three tasks on trigonometric relations are preparations
      // themselves, so the rule does not place them.
      const seki = (taskId: string) => {
        const place = learner.taskPlacement!.tasks.get(taskId)
        return place ? [place.rule, place.sectionId, place.unitId] : null
      }
      const g9 = view.scope.durationModel === 'G9'
      const tenth = 'he-lower-10-exercises'
      const moves = (sectionId: string, unitId: string) => ['moves', sectionId, unitId]
      const stays = (sectionId: string) => ['stays', sectionId, sectionId]
      assert.deepEqual(seki('c82e4a0a-0af8-54a3-99f1-2789ec4dc3ea'),
        // Data from secondary sources have a child of their own since 24 December 2026.
        g9 ? moves('he-lower-7-exercises', 'he-lower-5-g9-5-1') : stays('he-assessment-part-j7'), view.viewId)
      // Tasks that examine goals of several children close their section.
      assert.deepEqual(seki('311ab2f2-3364-5166-ac22-3ef01419fee4'),
        moves(g9 ? 'he-lower-5-exercises' : 'he-assessment-part-j5', 'he-lower-5-g9-5-1'), view.viewId)
      assert.deepEqual(seki('0fdb553b-9712-504f-8c45-cc00df28762d'),
        moves(g9 ? 'he-lower-5-exercises' : 'he-assessment-part-j5', 'he-lower-5-g9-5-2'), view.viewId)
      assert.deepEqual(seki('8a360e18-c40f-5e77-a445-1311a8f8430e'),
        moves('he-assessment-part-j9', g9 ? 'he-lower-6-g9-6-2' : 'he-lower-6-g9-6-2-angles-congruence-similarity'), view.viewId)
      assert.deepEqual(seki('df9ecf0f-f4c9-5859-b99e-11cb62f6bb35'),
        g9 ? moves('he-lower-8-exercises', 'he-lower-8-g9-8-1') : stays('he-assessment-part-j8'), view.viewId)
      // 10.4: 4d46f8c4 followed its goals from 10.3 into the triangle child, 105027ea examines its native goals.
      for (const taskId of ['4d46f8c4-b83a-5f7a-aba4-6d0e03dff998', '105027ea-45ec-5086-80a9-34a52e25e860']) {
        assert.deepEqual(seki(taskId), moves(tenth, 'he-lower-10-g9-10-4-triangles-solids'), view.viewId)
      }
      // For G9 the radian and sine tasks followed 82597dfb and 46bdcc16 from 10.1 into their 10.4 children.
      assert.deepEqual(seki('a8dfd3ce-7e43-560c-8ac1-c8b1ee7c5547'),
        g9 ? moves(tenth, 'he-lower-10-g9-10-4-radian-unit-circle') : ['staysNoExaminedGoal', tenth, null], view.viewId)
      assert.deepEqual(seki('967e0b4a-8b18-541f-8ba0-2bc24982a470'),
        g9 ? moves(tenth, 'he-lower-10-g9-10-4-sine-cosine-functions') : ['staysNoExaminedGoal', tenth, null], view.viewId)
      for (const taskId of ['17e73e5b-ae25-5b4c-bd05-b06381dacdb7', 'a68fcfd9-675c-59a0-8dde-ee90bb374483',
        'aca3f4d8-87e9-5733-b6e8-bc595b09c746']) {
        assert.deepEqual(seki(taskId), g9 ? moves(tenth, 'he-lower-10-g9-10-4-trigonometric-relations') : null, view.viewId)
      }
    }
    views++
  }
}
assert(views >= 16, `Hessian views compared (${views})`)

checkPublishedPhysics(previousMath)

// 6. The linear algebra course has no composition view: nothing moves.
const course = read('curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json') as SkillLandscape
const courseEntries = prepareLandscapeEntries([structuredClone(course)])
const courseTree = placeTasksInLearnerTree(courseEntries)
assert.deepEqual(courseTree.placements, new Map(), 'the linear algebra course has no view to place tasks in')
assert.deepEqual(courseTree.entries, courseEntries, 'the linear algebra course is unchanged')

console.log(`task unit placement: ${expected.cases.length} fixture cases, ${compared} goal facts, ${views} Hessian views, Hessian Physics GK and linear algebra examples`)
