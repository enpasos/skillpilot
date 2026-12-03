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
import type { UiGoal } from '../src/goalTypes'
import { selectCompositionViewExtensions, type ExtensionSelection } from '../src/utils/authoring/compositionViewLearningUnits'
import { mergeViewUnitProjections, viewUnitsAsCourse, type ViewUnitProjection } from '../src/utils/compositionViewUnits'
import { applyCompositionViewProjection } from '../src/utils/compositionViewRuntime'
import { deriveLearnerUnitMapPreview } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { buildLearnerUnitMapProjection } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { buildSortedChildrenMap } from '../src/utils/learnerNavigation/treeSiblingOrder'
import { buildLearnerNavigationProjection, normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import {
  applyTaskUnitPlacement, atomicGoalKind, catalogRequiredAtoms, countTaskUnitPlacement, decideTaskUnitPlacement,
  materialBindsUnit, placeTasksInLearnerTree, placeTasksInViewUnits, type TaskUnitGraph, type TaskUnitPlacement, type TaskUnitTreeOptions,
} from '../src/utils/taskUnitPlacement'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { UnitGraph, type UnitGraphLandscape } from './lib/learningUnitContracts'
import { readUnitMapMaterials } from './lib/unitLearningMaterialCatalog'
import {
  checkViewLearningUnits, inProfileMergeOrder, projectSourceViewUnits, projectSourceViewUnitsBoth, taskUnitGraphFacts,
} from './lib/viewLearningUnits'
import { collectViewLearningUnitFindings } from './lib/viewLearningUnitRules'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const FIXTURE = 'contracts/composition-view/v1.4/examples/task-units'
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
type View = Record<string, unknown> & { viewId: string; landscapeId: string }
type ExpectedTask = { rule: string; section: string | null; unit: string | null; examines: string[] }
type ExpectedCase = {
  id: string; views: string[]; selections: string[]; tasks: Record<string, ExpectedTask>; removedSections: string[]; rootChildren: string[]
  units: Array<{ id: string; parentUnitId: string | null; children: string[]; ownGoals: string[] }>
  targetsOutsideUnits: string[]; counts: Record<string, number>
  findings: Array<{ level: number; rule: string; unitId: string | null; goalId?: string }>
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
const decisions = (placement: TaskUnitPlacement) => Object.fromEntries(Object.entries(placement.tasks).map(([taskId, place]) =>
  [keyOf.get(taskId) ?? taskId, { rule: place.rule, section: place.sectionId, unit: place.unitId, examines: keys(place.examinedGoalIds).sort() }]))
const sortedObject = <T>(value: Record<string, T>) => Object.fromEntries(Object.entries(value).sort(([left], [right]) => left < right ? -1 : 1))
const unitShape = (projection: ViewUnitProjection) => projection.units.map(unit => ({ id: unit.id, parentUnitId: unit.parentUnitId ?? null,
  ownGoals: keys(unit.ownGoalIds).sort() }))

/** A goal without its place in the tree (`contains`, and `extendedData` with its tree order). */
const withoutPlace = (goal: UiGoal): Partial<UiGoal> => {
  const copy: Partial<UiGoal> = { ...goal }
  delete copy.contains
  delete copy.extendedData
  return copy
}

/** The learner's tree of one view as the Cockpit builds it (`useAppCore`, then the tree's sorted visible children). */
function learnerTree(view: View, landscape: SkillLandscape = subject, materials: TaskUnitTreeOptions['materials'] = []) {
  const canonical = prepareLandscapeEntries([structuredClone(landscape)])
  const authored = normalizeLearnerProjectedEntries(applyCompositionViewProjection(canonical, view))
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

// 1. Each single view under each stored choice: the rule's decisions, the learner's tree (the children of each section
// in tree order, the top level, the sections that leave), the units of the unit validator and its level 2 findings.
let singleCases = 0
const check = checkViewLearningUnits([fixtureView('task-units-gk.view.json'), fixtureView('task-units-lk.view.json')],
  new Map([[subject.landscapeId, subject]]), graph)
for (const fixture of expected.cases) {
  const sources = inProfileMergeOrder(fixture.views.map(fixtureView))
  for (const selection of fixture.selections) {
    const label = `${fixture.id} (${selection})`
    const selected = sources.map(view => selectCompositionViewExtensions(view, selectionValue[selection]))
    // The units of the unit validator: the authored view and the learner's tree (merged pairs after the merge).
    const both = selected.map(view => projectSourceViewUnitsBoth(subject, view, { graph }))
    const learner: ViewUnitProjection = selected.length === 1 ? both[0].learner
      : placeTasksInViewUnits(mergeViewUnitProjections(both.map(item => item.authored)), {
        ...taskUnitGraphFacts(graph, subject.landscapeId), titleOf: goalId => subject.goals.find(goal => goal.id === goalId)?.title ?? '' })
    assert.deepEqual(sortedObject(decisions(learner.taskPlacement!)), sortedObject(fixture.tasks), `${label}: the rule's decisions`)
    assert.deepEqual(countTaskUnitPlacement(learner.taskPlacement), fixture.counts, `${label}: counts`)
    assert.deepEqual([...learner.taskPlacement!.removedUnitIds].sort(), fixture.removedSections, `${label}: the sections that leave`)
    assert.deepEqual(unitShape(learner), fixture.units.map(unit => ({ id: unit.id, parentUnitId: unit.parentUnitId, ownGoals: unit.ownGoals })),
      `${label}: units after the rule`)
    assert.deepEqual(keys(learner.goalIdsOutsideUnits), fixture.targetsOutsideUnits, `${label}: targets outside units`)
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
    assert.deepEqual(order(findings), order(fixture.findings), `${label}: level 2 findings`)
    if (selected.length !== 1) continue
    // The learner's tree of the single view, as the Cockpit builds it.
    const [view] = selected
    const { authored, placed, goals, shown, map } = learnerTree(view)
    const name = (id: string) => id.startsWith(sectionGoalId(view.viewId, '')) ? `unit:${id.slice(sectionGoalId(view.viewId, '').length)}` : keyOf.get(id) ?? id
    const placement = placed.placements[view.viewId]
    assert.deepEqual(sortedObject(decisions(placement)), sortedObject(fixture.tasks), `${label}: the tree's decisions equal the validator's`)
    assert.deepEqual([...placement.removedSectionGoalIds].sort(), fixture.removedSections.map(id => sectionGoalId(view.viewId, id)), `${label}: removed section goals`)
    for (const id of fixture.removedSections) assert(!goals.has(sectionGoalId(view.viewId, id)), `${label}: ${id} left the tree`)
    for (const unit of fixture.units) {
      const section = goals.get(sectionGoalId(view.viewId, unit.id))
      assert(section, `${label}: section ${unit.id}`)
      assert.deepEqual(section.contains.map(name), unit.children, `${label}/${unit.id}: children in tree order`)
    }
    const top = [...goals.values()].filter(goal => goal.tags?.includes('root')).map(goal => goal.id)
    assert.deepEqual([...top.map(name), ...[...goals.values()].filter(goal => !top.includes(goal.id) && goal.extendedData?.compositionViewId === view.viewId
      && ![...goals.values()].some(parent => parent.contains.includes(goal.id))).map(goal => name(goal.id))], fixture.rootChildren, `${label}: top level`)
    // The Cockpit's sorted tree: the moved tasks stand after the goals and child units of their unit, in their authored
    // order, also where a catalog cluster of the section is shown as its atoms (thema-b).
    for (const unit of fixture.units) {
      const moved = unit.children.filter(child => fixture.tasks[child]?.rule === 'moves' && fixture.tasks[child]?.unit === unit.id).map(key => G[key])
      const list = shown.get(sectionGoalId(view.viewId, unit.id)) ?? []
      assert.deepEqual(list.slice(list.length - moved.length), moved, `${label}/${unit.id}: moved tasks come last in authored order (${list.map(name)})`)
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
    const movedIds = new Set(Object.values(placement.movedInto).flat())
    for (const [id, goal] of goals) {
      const before = authoredGoals.get(id)!
      assert.deepEqual(goal.requires, before.requires, `${label}: requires of ${name(id)}`)
      assert.deepEqual(withoutPlace(goal), withoutPlace(before), `${label}: fields of ${name(id)}`)
      if (!movedIds.has(id)) assert.deepEqual(goal.extendedData, before.extendedData, `${label}: extendedData of ${name(id)}`)
    }
    assert.deepEqual([...authoredGoals.keys()].filter(id => !goals.has(id)).sort(), placement.removedSectionGoalIds.slice().sort(), `${label}: only emptied sections leave`)
    singleCases++
  }
}
assert.equal(singleCases, 6, 'four single-view cases under six stored choices')
// Rule 4 across the family reads the authored views, whose owners agree.
assert.deepEqual(check.viewFindings.filter(finding => finding.rule === 'family'), [], 'no family finding')
assert.deepEqual(expected.familyFindings, [])
// The gate of the views reads the authored view: its findings are those without the rule.
const gateFindings = collectViewLearningUnitFindings({ views: ['task-units-gk.view.json', 'task-units-lk.view.json'].map(file => ({ path: file, view: fixtureView(file) })),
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
  assert.equal(countTaskUnitPlacement(twice.placements[view.viewId]).moves, 0, 'nothing moves the second time')
  assert.deepEqual(applyTaskUnitPlacement(authored), once, 'the projected goals carry the catalog facts the rule reads')
  assert.deepEqual(applyTaskUnitPlacement(canonical), canonical, 'a tree without a view is unchanged')
}
// Pure edge cases of the decision: a cycle of parents, a task placed twice, nothing to place.
{
  const kinds: Record<string, ReturnType<TaskUnitGraph['kindOf']>> = { g: 'ordinary', h: 'ordinary', t: 'assessment', u: 'assessment' }
  const facts: TaskUnitGraph = { kindOf: id => kinds[id] ?? 'ordinary', requiredAtomsOf: id => id === 't' || id === 'u' ? ['g', 'h'] : [] }
  const unit = (id: string, parentUnitId: string | undefined, ownGoalIds: string[], childUnitIds: string[] = []) =>
    ({ id, parentUnitId, ownGoalIds, childUnitIds, preparationGoalIds: [] })
  const cyclic = decideTaskUnitPlacement({ units: [unit('a', 'b', ['g']), unit('b', 'a', ['h']), unit('c', undefined, ['t'])], goalIdsOutsideUnits: [] }, facts)
  assert.deepEqual([cyclic.tasks.t.rule, cyclic.tasks.t.unitId], ['moves', 'a'], 'a cycle of parents ends each chain')
  const apart = decideTaskUnitPlacement({ units: [unit('a', undefined, ['g']), unit('b', undefined, ['h']), unit('c', undefined, ['t'])],
    goalIdsOutsideUnits: [] }, facts)
  assert.deepEqual([apart.tasks.t.rule, apart.tasks.t.unitId, apart.removedUnitIds], ['staysNoCommonUnit', null, []], 'two root sections have no common unit')
  const twice = decideTaskUnitPlacement({ units: [unit('a', undefined, ['g', 'h'], ['b', 'c']), unit('b', 'a', ['t']), unit('c', 'a', ['t'])],
    goalIdsOutsideUnits: [] }, facts)
  assert.equal(twice.tasks.t.rule, 'stays', 'a task in two units stays')
  const outside = decideTaskUnitPlacement({ units: [unit('a', undefined, ['g'], ['b']), unit('b', 'a', ['h'])], goalIdsOutsideUnits: ['u'] }, facts)
  assert.deepEqual(outside.tasks.u, { rule: 'moves', sectionId: null, unitId: 'a', examinedGoalIds: ['g', 'h'] }, 'a task outside every unit moves in')
  assert.deepEqual(decideTaskUnitPlacement({ units: [], goalIdsOutsideUnits: [] }, facts), { tasks: {}, movedInto: {}, removedUnitIds: [] })
  // A unit that a learning material binds takes no moved task: rule 2 passes over it to the section above.
  const reviewed = [unit('a', undefined, [], ['b', 'c']), unit('b', 'a', ['g', 'h']), unit('c', 'a', ['t'])]
  assert.deepEqual(decideTaskUnitPlacement({ units: reviewed, goalIdsOutsideUnits: [] }, facts).tasks.t,
    { rule: 'moves', sectionId: 'c', unitId: 'b', examinedGoalIds: ['g', 'h'] }, 'without a binding the task moves into b')
  assert.deepEqual(decideTaskUnitPlacement({ units: reviewed, goalIdsOutsideUnits: [] }, { ...facts, boundUnit: id => id === 'b' }).tasks.t,
    { rule: 'closesUnitAbove', sectionId: 'c', unitId: 'a', examinedGoalIds: ['g', 'h'] }, 'a bound unit takes no moved task')
}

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
const he = projectSourceViewUnitsBoth(physics, physicsView, { graph: catalog, materials })
const hePlacement = he.learner.taskPlacement!
const heUnits = new Map(he.authored.units.map(unit => [unit.id, unit]))
const chain = (unitId: string | null | undefined) => {
  const result: string[] = []
  for (let current = unitId ?? undefined; current && heUnits.has(current) && !result.includes(current); current = heUnits.get(current)!.parentUnitId) result.push(current)
  return result
}
const ownerOf = new Map(he.authored.units.flatMap(unit => unit.ownGoalIds.map(goalId => [goalId, unit.id] as const)))
const tasksOf = (sectionId: string) => Object.entries(hePlacement.tasks).filter(([, place]) => place.sectionId === sectionId)
const E1_TO_E3 = ['physics-e1-motion', 'physics-e2-newton-and-conservation', 'he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49']
const inE = (unitId: string | null) => chain(unitId).some(id => E1_TO_E3.includes(id))
const eTasks = Object.values(hePlacement.tasks).filter(place => inE(place.sectionId))
assert(eTasks.length >= 12 && eTasks.every(place => place.rule === 'stays'), 'every task of E.1 to E.3 stays')
assert.deepEqual(Object.values(hePlacement.tasks).filter(place => place.rule === 'moves' && inE(place.unitId)), [], 'no task moves into E.1 to E.3')
// The own task with two free-fall series (c6e2942d) examines only a goal of "Freier Fall schwerer Kugeln". That unit's
// cut is reviewed and bound by its learning material, so it takes no moved task: the task closes the Einführungsphase.
const crossTopic = tasksOf('physics-he-ephase-cross-topic-assessments')
assert.equal(crossTopic.length, 3)
assert.deepEqual(crossTopic.map(([, place]) => [place.rule, place.unitId]), Array(3).fill(['closesUnitAbove', 'physics-e-phase']),
  'the three cross-topic tasks close the Einführungsphase')
const literal = projectSourceViewUnitsBoth(physics, physicsView, { graph: catalog }).learner.taskPlacement!.tasks['c6e2942d-1ff4-5e86-a52a-4ca4c8568291']
assert.deepEqual([literal.rule, literal.unitId], ['moves', 'physics-e1-accelerated-and-free-fall'], 'without the binding it would move into E.1')
const abitur = tasksOf('physics-he-abitur')
assert.equal(abitur.length, 8)
assert(abitur.every(([, place]) => place.rule === 'closesUnitAbove' && place.unitId === 'physics-sekii-gk'), 'the eight Abitur tasks close the stage')
for (const [sectionId, phase] of [['he-physics-topic-9dd7c596-a751-523c-acba-916f73e900a5', 'physics-q2'],
  ['he-physics-topic-b47a2a23-b56d-5433-9036-075d6bb7c782', 'physics-q3'], ['physics-b034-assessments', 'physics-q4']] as const) {
  const tasks = tasksOf(sectionId)
  const rules = new Set(tasks.map(([, place]) => place.rule))
  assert(rules.has('moves') && rules.has('closesUnitAbove'), `${sectionId}: tasks move and close`)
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

// The Cockpit's sorted tree of the real view: in every unit that takes moved tasks they come last, in their authored order.
{
  const { placed, shown } = learnerTree(physicsView, physics, materials)
  const placement = placed.placements[physicsView.viewId]
  const sectionOf = new Map(placed.entries.flatMap(entry => entry.goals).filter(goal => goal.extendedData?.compositionViewId === physicsView.viewId)
    .map(goal => [String(goal.extendedData?.compositionAnchorNodeId ?? goal.extendedData?.compositionNodeId), goal.id]))
  const units = Object.entries(placement.movedInto)
  assert(units.length >= 5, `Hessian Physics GK: units that take moved tasks (${units.length})`)
  for (const [unitId, taskIds] of units) {
    const list = shown.get(sectionOf.get(unitId) ?? '') ?? []
    assert.deepEqual(list.slice(list.length - taskIds.length), taskIds, `${unitId}: the sorted tree shows the moved tasks last in authored order`)
  }
}

// 5. The projection applier equals the tree applier on the real views (Hessian Mathematics and Physics).
const viewDir = (subjectFolder: string) => resolve(root, 'curricula/DE/Gymnasium/composition-views', subjectFolder)
let views = 0
for (const [folder, pattern] of [['physik', /^de-he-/], ['mathematik', /^de-he-/]] as const) {
  for (const file of readdirSync(viewDir(folder)).filter(name => pattern.test(name) && name.endsWith('.view.json')).sort()) {
    const view = JSON.parse(readFileSync(resolve(viewDir(folder), file), 'utf8')) as View
    const landscape = landscapes.find(item => item.landscapeId === view.landscapeId)
    if (!landscape) continue
    const titles = new Map(landscape.goals.map(goal => [goal.id, goal.title]))
    const { authored, learner } = projectSourceViewUnitsBoth(landscape, view, { graph: catalog, materials })
    const viaUnits = placeTasksInViewUnits(authored, { ...taskUnitGraphFacts(catalog, landscape.landscapeId), titleOf: id => titles.get(id) ?? '',
      boundUnit: unitId => materialBindsUnit(materials, landscape.landscapeId, view.viewId, unitId) })
    const shape = (projection: ViewUnitProjection) => ({ course: viewUnitsAsCourse(projection), outside: projection.goalIdsOutsideUnits,
      tasks: sortedObject(Object.fromEntries(Object.entries(projection.taskPlacement!.tasks).map(([id, place]) => [id, place.rule + ':' + place.unitId]))),
      removed: projection.taskPlacement!.removedUnitIds })
    assert.deepEqual(shape(viaUnits), shape(learner), `${view.viewId}: projection applier equals tree applier`)
    views++
  }
}
assert(views >= 16, `Hessian views compared (${views})`)

// 6. The linear algebra course has no composition view: nothing moves.
const course = read('curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json') as SkillLandscape
const courseEntries = prepareLandscapeEntries([structuredClone(course)])
const courseTree = placeTasksInLearnerTree(courseEntries)
assert.deepEqual(courseTree.placements, {}, 'the linear algebra course has no view to place tasks in')
assert.deepEqual(courseTree.entries, courseEntries, 'the linear algebra course is unchanged')

console.log(`task unit placement: ${expected.cases.length} fixture cases, ${compared} goal facts, ${views} Hessian views, Hessian Physics GK and linear algebra examples`)
