// SPDX-License-Identifier: Apache-2.0
/**
 * A task belongs to the unit of what it examines (rule of 3 December 2026, decided by Claude under the Product
 * Owner's blanket approval, reworked after its independent review the same day). Terms: an understanding goal is an atomic goal of kind `ordinary` or `orientation`, a
 * task one of kind `assessment` (`atomicGoalKind`, the kinds of `UnitGraph.kind` and of the backend's completion
 * profile). What a task examines are the goals of kind `ordinary` among the atomic goals it requires directly (its own
 * requires and those of its catalog ancestors, a required cluster with the atomic goals below it) that are regular
 * targets of a unit in the learner's tree; orientation goals, preparations, memory goals and other tasks do not count.
 * An orientation goal opens a unit and is confirmed, not assessed (correction of the same day): 27 Mathematics tasks,
 * the Abitur proposal tasks A1 to D1, named only the subject's opening and would have moved to the end of the
 * Einführungsphase.
 *
 *   1. A task whose section holds an understanding goal (its own or below it) stays where the view puts it.
 *   2. Otherwise its unit is the lowest section that holds every goal it examines. If that unit lies above the task's
 *      own section, the task stays and closes that unit in its labelled group; otherwise it moves to the end of that
 *      unit, after the unit's goals and child units. It stays in its original section if the move would put it
 *      before an explicit learning place of a directly required preparation in the projected sibling order.
 *      Several moved tasks keep the order in which the learner's tree
 *      lists them before the rule (depth first in document order, inside one catalog subtree the order of
 *      `contains`; `ViewUnitProjection.targetOrder`), never a title order. A unit that takes no moved task is passed
 *      over to the section above: a declared unit (a section with a `learningUnit` object, view format 1.4), whose
 *      cut and opening gate are reviewed, and a unit whose cut a learning material binds (the reviewed Hessian E.1 to
 *      E.3 units of `curricula/unit-learning-materials.json`). A course unit declared on its catalog cluster and a
 *      `programUnits` unit are no section of a view and keep their catalog members, so no task moves into them.
 *   3. A task that examines no ordinary goal of the learner's tree stays (a level 2 finding as before). So does
 *      a task whose examined goals lie under no common section.
 *   4. A section that the moves leave without a goal is not shown: a display rule of the Cockpit
 *      (`placeTasksInLearnerTree`). The backend keeps it as a section of the learner's tree without a goal of its
 *      own. A focus on such a section reads as the nearest shown section above (`shownSectionAbove`).
 *
 * The rule is applied to the tree the learner gets (after the merge of course profiles, the extension choice and
 * every existing projection step) and changes only the parent of moved tasks, their order in the target unit and
 * the sections the Cockpit does not show: never `requires`, mastery, ids, stored focus or plans, or the authored
 * view. The place of a moved task among the moved tasks is runtime-only data (`MOVED_TASK_RANK`, a symbol key no
 * authored or serialized goal can carry). Its readers: the Cockpit's learner projection (tree, map and focus picker
 * share it, `useAppCore`), the goals and the planning of the teacher area (`trainerTree`), `projectSourceViewUnits`
 * and the merged course profiles of the unit validator. Goal books, exports, packages, `validate:composition-views`
 * and every other gate keep reading the authored view. The shared fixture is
 * `contracts/composition-view/v1.4/examples/task-units`.
 */
import type { UiGoal } from '../goalTypes'
import { isOrientationGoal, MOVED_TASK_RANK } from '../goalTypes'
import type { MapPracticeMaterial } from '../components/learningUnitMap/types'
import { isViewStructureGoal, projectViewLearningUnits, type ProjectedViewUnit, type ViewUnitProjection } from './compositionViewUnits'
import { projectCompositionChildOrder } from './authoring/compositionViewAuthoring'
import { isUnitMaterialSource, UNIT_MAP_LEARNING_MATERIALS } from './unitLearningMaterial'

export type AtomicGoalKind = 'assessment' | 'memory' | 'orientation' | 'ordinary'

type KindGoal = Pick<UiGoal, 'tags' | 'extendedData'> & Partial<Pick<UiGoal, 'nodeKind' | 'examData' | 'semanticKind'>>
const lower = (value: unknown) => typeof value === 'string' ? value.trim().toLowerCase() : ''
const tagsOf = (goal: KindGoal) => (goal.tags ?? []).filter((tag): tag is string => typeof tag === 'string')

/**
 * The kind of an atomic goal, as `UnitGraph.kind` (app/scripts/lib/learningUnitContracts.ts) and the backend's
 * `CompletionProfileCompiler` read it: assessment, then memory, then orientation, otherwise ordinary. Keep aligned.
 */
export function atomicGoalKind(goal: KindGoal): AtomicGoalKind {
  if (lower(goal.nodeKind) === 'exam' || (goal.examData !== undefined && goal.examData !== null)
    || ['practiceassessment', 'assessment'].includes(lower(goal.semanticKind))) return 'assessment'
  if (lower(goal.nodeKind) === 'memory' || ['memory', 'memorization'].includes(lower(goal.semanticKind))
    || typeof goal.extendedData?.vocabularySource === 'string'
    || tagsOf(goal).some(tag => tag.startsWith('srs-deck') || tag === 'memorization')) return 'memory'
  const semanticKind = typeof goal.semanticKind === 'string' ? goal.semanticKind.trim() : ''
  if (semanticKind ? semanticKind.toLowerCase() === 'orientation' : tagsOf(goal).some(tag => ['orientation', 'motivation'].includes(lower(tag)))) {
    return 'orientation'
  }
  return 'ordinary'
}

const understands = (kind: AtomicGoalKind) => kind === 'ordinary' || kind === 'orientation'
/** What a task examines: an ordinary goal. An orientation goal opens a unit and is confirmed, not assessed. */
const examinable = (kind: AtomicGoalKind) => kind === 'ordinary'

export type TaskUnitRule = 'stays' | 'closesUnitAbove' | 'moves' | 'staysNoExaminedGoal' | 'staysNoCommonUnit'
export const TASK_UNIT_RULES: readonly TaskUnitRule[] = ['stays', 'closesUnitAbove', 'moves', 'staysNoExaminedGoal', 'staysNoCommonUnit']

/** What the rule does with one task. */
export interface TaskUnitPlace {
  rule: TaskUnitRule
  /** The task's own section (unit id) in the tree before the rule; null: under no section. */
  sectionId: string | null
  /** moves: the unit it moves into; closesUnitAbove: the unit it closes; stays: its section; otherwise null. */
  unitId: string | null
  /** The ordinary goals it examines, sorted. */
  examinedGoalIds: string[]
}

/** The rule's decisions for one view's units. ID-indexed results are maps: a section may be named `constructor`. */
export interface TaskUnitPlacement {
  /** Every task of the units and outside them, in the order of the learner's tree before the rule. */
  tasks: Map<string, TaskUnitPlace>
  /** Per unit the tasks that move into it, in the order of the learner's tree before the rule. */
  movedInto: Map<string, string[]>
  /** Units (node ids) left without any goal, in tree order: the Cockpit does not show them. */
  removedUnitIds: string[]
}

/** What the rule needs to know about goals. */
export interface TaskUnitGraph {
  kindOf: (goalId: string) => AtomicGoalKind
  /** The atomic goals a goal requires directly: its own and its catalog ancestors' requires, a cluster with its atoms. */
  requiredAtomsOf: (goalId: string) => readonly string[]
  /** A task the rule leaves where it is because the tree places it in more than one section (a level 1 finding). */
  placedMoreThanOnce?: (goalId: string) => boolean
  /** A unit whose cut a learning material binds: it takes no moved task, and rule 2 passes over it. */
  boundUnit?: (unitId: string) => boolean
}

/** Whether a learning material binds the unit of a section (by its landscape, node and view, a merged view included). */
export function materialBindsUnit(materials: readonly MapPracticeMaterial[], landscapeId: string, viewId: string, unitId: string): boolean {
  const section = { landscapeId, extendedData: { compositionNodeId: unitId, compositionViewId: viewId } } as unknown as UiGoal
  return materials.some(material => isUnitMaterialSource(material, section))
}

/** As in TaskUnitPlacement.java: in the national course of every subject the final paper after grade 10 and Q4 revisit earlier work. */
function scheduledReview(viewId: string | undefined, chain: readonly string[]): boolean {
  const [group, term] = chain
  const subject = ['math', 'physics', 'chemistry', 'biology', 'economics', 'politics-economics'].find(name => term === `${name}-q4` || term === `${name}-j10`)
  if (!viewId || !subject) return false
  const finalPaper = term === `${subject}-j10`
  if (!(finalPaper ? [`${subject}-j10-paper`] : [`${subject}-q4-review`, `${subject}-abitur`]).includes(group)) return false
  const profiles = viewId.startsWith('merged:') ? viewId.slice(7).split('+') : [viewId]
  const national = new RegExp(`^(?:de-de-gym-(?:sekii-)?${subject}-(?:gk|lk)${finalPaper ? `|de-de-gym-seki-${subject}` : ''})$`)
  return profiles.every(profile => national.test(profile))
}

type PlacementUnit = Pick<ProjectedViewUnit, 'id' | 'parentUnitId' | 'ownGoalIds' | 'childUnitIds' | 'preparationGoalIds' | 'declaration'>
  & { after?: readonly string[] }

/**
 * The rule on one view's units (in tree order, parents before their children). Pure: reads, never changes the units.
 * Several tasks keep the order of `targetOrder` (the learner's tree before the rule); a task it does not list comes
 * last, by id.
 */
export function decideTaskUnitPlacement(projection: { viewId?: string; units: readonly PlacementUnit[]; goalIdsOutsideUnits: readonly string[];
  targetOrder?: readonly string[] }, graph: TaskUnitGraph): TaskUnitPlacement {
  const units = projection.units
  const byId = new Map(units.map(unit => [unit.id, unit]))
  // A declared unit and a unit a learning material binds take no moved task: their cut and opening gate are reviewed.
  const takesNoMovedTask = (unitId: string) => !!byId.get(unitId)?.declaration || !!graph.boundUnit?.(unitId)
  // A reader never trusts that a merged structure is a tree: each chain visits a unit once.
  const chainOf = (unitId: string) => {
    const chain: string[] = []
    for (let current: string | undefined = unitId; current !== undefined && byId.has(current) && !chain.includes(current);
      current = byId.get(current)!.parentUnitId) chain.push(current)
    return chain
  }
  const regularOwn = (unit: PlacementUnit) => {
    const preparations = new Set(unit.preparationGoalIds)
    return unit.ownGoalIds.filter(goalId => !preparations.has(goalId))
  }
  const owners = new Map<string, string[]>()
  for (const unit of units) for (const goalId of regularOwn(unit)) owners.set(goalId, [...owners.get(goalId) ?? [], unit.id])
  // A preparation constrains when a task can be taken. It gives no extra credit.
  // Check only the explicit sibling order at each level, including indirect links.
  const preparedIn = new Map<string, string[]>()
  for (const unit of units) for (const goalId of unit.preparationGoalIds) {
    if (!owners.has(goalId)) preparedIn.set(goalId, [...preparedIn.get(goalId) ?? [], unit.id])
  }
  const precedes = (destination: string, preparation: string) => {
    const earlier = new Set(chainOf(destination))
    const pending = chainOf(preparation)
    const seen = new Set<string>()
    while (pending.length) {
      const current = pending.pop()!
      if (seen.has(current)) continue
      seen.add(current)
      for (const previous of byId.get(current)?.after ?? []) {
        if (earlier.has(previous)) return true
        pending.push(previous)
      }
    }
    return false
  }
  // The units whose total scope holds an understanding goal: bottom-up over the list in tree order.
  const holdsUnderstanding = new Set<string>()
  for (const unit of [...units].reverse()) {
    if (regularOwn(unit).some(goalId => understands(graph.kindOf(goalId))) || unit.childUnitIds.some(child => holdsUnderstanding.has(child))) {
      holdsUnderstanding.add(unit.id)
    }
  }
  const candidates = new Map<string, string | null>()
  for (const unit of units) for (const goalId of regularOwn(unit)) {
    if (!candidates.has(goalId) && graph.kindOf(goalId) === 'assessment') candidates.set(goalId, unit.id)
  }
  for (const goalId of projection.goalIdsOutsideUnits) {
    if (!candidates.has(goalId) && graph.kindOf(goalId) === 'assessment') candidates.set(goalId, null)
  }
  const rank = new Map((projection.targetOrder ?? []).map((goalId, index) => [goalId, index] as const))
  const at = (goalId: string) => rank.get(goalId) ?? Number.MAX_SAFE_INTEGER
  const treeOrder = (left: string, right: string) => at(left) - at(right) || (left < right ? -1 : left > right ? 1 : 0)
  const tasks = new Map<string, TaskUnitPlace>()
  const movedInto = new Map<string, string[]>()
  for (const taskId of [...candidates.keys()].sort(treeOrder)) {
    const sectionId = candidates.get(taskId)!
    const required = [...new Set(graph.requiredAtomsOf(taskId))]
    const examinedGoalIds = required
      .filter(goalId => goalId !== taskId && owners.has(goalId) && examinable(graph.kindOf(goalId))).sort()
    const place = (rule: TaskUnitRule, unitId: string | null) => { tasks.set(taskId, { rule, sectionId, unitId, examinedGoalIds }) }
    if ((sectionId !== null && holdsUnderstanding.has(sectionId)) || (owners.get(taskId)?.length ?? 0) > 1 || graph.placedMoreThanOnce?.(taskId)) {
      place('stays', sectionId)
      continue
    }
    if (!examinedGoalIds.length) {
      place('staysNoExaminedGoal', null)
      continue
    }
    const chains = examinedGoalIds.map(goalId => chainOf(owners.get(goalId)![0]))
    const unitId = chains[0].find(candidate => !takesNoMovedTask(candidate) && chains.every(chain => chain.includes(candidate)))
    if (unitId === undefined) place('staysNoCommonUnit', null)
    else if (sectionId !== null && chainOf(sectionId).includes(unitId)) place('closesUnitAbove', unitId)
    else if (sectionId !== null && (required.some(id => preparedIn.get(id)?.some(section => precedes(unitId, section)))
      || scheduledReview(projection.viewId, chainOf(sectionId)))) {
      place('stays', sectionId)
    } else {
      place('moves', unitId)
      movedInto.set(unitId, [...movedInto.get(unitId) ?? [], taskId])
    }
  }
  // Rule 4: a unit whose total scope holds no goal after the moves is not shown.
  const movedOut = new Set([...movedInto.values()].flat())
  const kept = new Set<string>()
  for (const unit of [...units].reverse()) {
    const own = unit.ownGoalIds.filter(goalId => !movedOut.has(goalId)).length + (movedInto.get(unit.id)?.length ?? 0)
    if (own > 0 || unit.childUnitIds.some(child => kept.has(child))) kept.add(unit.id)
  }
  return { tasks, movedInto, removedUnitIds: units.filter(unit => !kept.has(unit.id)).map(unit => unit.id) }
}

/** The counts of the rule's decisions, one per rule. */
export function countTaskUnitPlacement(placement: TaskUnitPlacement | undefined): Record<TaskUnitRule, number> {
  const counts = Object.fromEntries(TASK_UNIT_RULES.map(rule => [rule, 0])) as Record<TaskUnitRule, number>
  for (const place of placement?.tasks.values() ?? []) counts[place.rule]++
  return counts
}

/** The tasks that stay in their section (rule 1) although they examine no ordinary goal (a count of the report). */
export function countTasksExaminingNothing(placement: TaskUnitPlacement | undefined): number {
  return [...placement?.tasks.values() ?? []].filter(place => place.rule === 'stays' && place.examinedGoalIds.length === 0).length
}

/** Each unit's closing tasks: the tasks of a labelled group below it that close it (rule 2), so they are no stray tasks. */
function withClosingTasks(units: ProjectedViewUnit[], placement: TaskUnitPlacement): ProjectedViewUnit[] {
  const closing = new Map<string, string[]>()
  for (const [taskId, place] of placement.tasks) {
    if (place.rule === 'closesUnitAbove' && place.unitId) closing.set(place.unitId, [...closing.get(place.unitId) ?? [], taskId])
  }
  return units.map(unit => closing.has(unit.id) ? { ...unit, closingTaskIds: closing.get(unit.id)!.slice().sort() } : unit)
}

/** The projection carries the rule's decisions: each unit its closing tasks, the projection the placement itself. */
export function annotateTaskUnitPlacement(projection: ViewUnitProjection, placement: TaskUnitPlacement): ViewUnitProjection {
  return { ...projection, units: withClosingTasks(projection.units, placement), taskPlacement: placement }
}

/**
 * The rule on a projection of units, for a tree only available as units (two course profiles merged by
 * `mergeViewUnitProjections`): moved tasks become own goals of their unit, emptied units leave, the rest stays. On a
 * single view it equals the projection of the tree that `placeTasksInLearnerTree` returns.
 */
export function placeTasksInViewUnits(projection: ViewUnitProjection, graph: TaskUnitGraph): ViewUnitProjection {
  const placement = decideTaskUnitPlacement(projection, graph)
  const removed = new Set(placement.removedUnitIds)
  const movedOut = new Set([...placement.movedInto.values()].flat())
  // A sibling order A -> B survives when the section X between them (A -> X -> B) is not shown any more: the order is
  // projected onto the remaining siblings, as `compositionSiblingOrder` does for a single view.
  const remaining = projection.units.filter(unit => !removed.has(unit.id))
  const order = projectCompositionChildOrder({ after: projection.units.flatMap(unit => unit.after.map(after => ({ unit: unit.id, after }))) },
    remaining.map(unit => unit.id)).after
  const units = remaining.map(unit => ({
    ...unit,
    ownGoalIds: [...unit.ownGoalIds.filter(goalId => !movedOut.has(goalId)), ...placement.movedInto.get(unit.id) ?? []].sort(),
    childUnitIds: unit.childUnitIds.filter(child => !removed.has(child)),
    after: order.filter(pair => pair.unit === unit.id).map(pair => pair.after),
  }))
  // Places among the siblings close up where a sibling left.
  const siblings = new Map<string | undefined, ProjectedViewUnit[]>()
  for (const unit of units) siblings.set(unit.parentUnitId, [...siblings.get(unit.parentUnitId) ?? [], unit])
  for (const group of siblings.values()) [...group].sort((left, right) => left.order - right.order).forEach((unit, index) => { unit.order = index })
  const byId = new Map(units.map(unit => [unit.id, unit]))
  const targetNodeIds = { ...projection.targetNodeIds }, targetClusterIds = { ...projection.targetClusterIds }
  for (const [unitId, taskIds] of placement.movedInto) {
    const unit = byId.get(unitId)
    if (!unit) continue
    for (const taskId of taskIds) {
      targetNodeIds[taskId] = [...unit.ancestry.map(entry => entry.split('#')[0]), unit.id]
      targetClusterIds[taskId] = []
    }
  }
  const outside = projection.goalIdsOutsideUnits.filter(goalId => !movedOut.has(goalId))
  // The order before the rule does not describe the placed units: the result carries none.
  const rest = { ...projection }
  delete rest.targetOrder
  return annotateTaskUnitPlacement({ ...rest, coverage: outside.length ? 'partial' : 'complete', units, goalIdsOutsideUnits: outside,
    structureNodeIds: projection.structureNodeIds.filter(nodeId => !removed.has(nodeId)), targetNodeIds, targetClusterIds }, placement)
}

/** The atomic goals each goal requires directly, from the goals before any projection (catalog `contains` and `requires`). */
export function catalogRequiredAtoms(goals: Iterable<Pick<UiGoal, 'id' | 'contains' | 'requires' | 'effectiveRequires'>>): (goalId: string) => string[] {
  const byId = new Map([...goals].map(goal => [goal.id, goal]))
  const resolve = (ref: string) => byId.has(ref) ? ref : ref.includes(':') && byId.has(ref.split(':')[1]) ? ref.split(':')[1] : undefined
  // The atoms below a goal: one walk per goal that visits each goal once, even on a cycle of `contains`; only a
  // completed walk is kept, so a cycle never leaves a partial result behind (A = [B, G], B = [A] gives G for both).
  const childrenOf = (goalId: string) => (byId.get(goalId)?.contains ?? []).map(resolve).filter((child): child is string => child !== undefined)
  const atomsMemo = new Map<string, string[]>()
  const atoms = (goalId: string): string[] => {
    const known = atomsMemo.get(goalId)
    if (known) return known
    if (!byId.has(goalId)) return []
    const found = new Set<string>(), seen = new Set<string>(), pending = [goalId]
    while (pending.length) {
      const id = pending.pop()!
      if (seen.has(id)) continue
      seen.add(id)
      const completed = id === goalId ? undefined : atomsMemo.get(id)
      if (completed) completed.forEach(atom => found.add(atom))
      else if (childrenOf(id).length === 0) found.add(id)
      else pending.push(...childrenOf(id))
    }
    const result = [...found]
    atomsMemo.set(goalId, result)
    return result
  }
  const memo = new Map<string, string[]>()
  return (goalId: string) => {
    const known = memo.get(goalId)
    if (known) return known
    const goal = byId.get(goalId)
    // The effective requires inherit the requires of the catalog ancestors (prepareLandscapeEntries).
    const refs = goal ? goal.effectiveRequires ?? goal.requires ?? [] : []
    const result = [...new Set(refs.flatMap(ref => {
      const resolved = resolve(ref)
      return resolved ? atoms(resolved) : []
    }))].sort()
    memo.set(goalId, result)
    return result
  }
}

export interface TaskUnitTreeOptions {
  /** The goals before any projection, for requires and catalog clusters; default: the projected goals. */
  canonicalGoals?: Iterable<UiGoal>
  /** Overrides of the goal facts (the unit validator passes its `UnitGraph`). */
  kindOf?: (goalId: string) => AtomicGoalKind
  requiredAtomsOf?: (goalId: string) => readonly string[]
  /** Whether a placed leaf is a target of the view; default: no preparation alias and no presentation folder. */
  isTarget?: (goal: UiGoal) => boolean
  isOrientation?: (goal: UiGoal) => boolean
  /** The learning materials whose units take no moved task; default: those the Cockpit is built with. */
  materials?: readonly MapPracticeMaterial[]
}

/** The rule's decisions on one view of the learner's tree, with the sections the Cockpit does not show. */
export interface PlacedView extends TaskUnitPlacement {
  /** The section goals the Cockpit does not show (left without a goal), in the order they left. */
  removedSectionGoalIds: string[]
  /** Per section goal that is not shown, the nearest shown section goal above it; null: none (the subject's default focus). */
  shownSectionAbove: Map<string, string | null>
}

export interface PlacedLearnerTree<T> {
  entries: T[]
  /** Per view (by view id) the rule's decisions and the sections the Cockpit does not show. */
  placements: Map<string, PlacedView>
}

const viewIdOf = (goal: UiGoal) => typeof goal.extendedData?.compositionViewId === 'string' ? goal.extendedData.compositionViewId : ''
const isSectionGoal = (goal: UiGoal): boolean => isViewStructureGoal(goal)
const marksSection = (goal: UiGoal) => isSectionGoal(goal) || typeof goal.extendedData?.compositionAnchorNodeId === 'string'
const numeric = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? value : undefined

/**
 * Every placement of a goal below the roots: its parent and the section above it. Each pair of a goal and the section
 * it is reached under is visited once, so a subtree shared by several parents is walked once per section, not once per
 * path, and a cycle of `contains` ends.
 */
export function treePlacements(roots: readonly string[], childrenOf: (id: string) => readonly string[],
  sectionOf: (id: string) => string | undefined): Map<string, Array<{ parent: string; section: string | undefined }>> {
  const parents = new Map<string, Array<{ parent: string; section: string | undefined }>>()
  const visited = new Set<string>()
  const pending: Array<[string, string | undefined]> = roots.map(root => [root, undefined] as [string, string | undefined]).reverse()
  while (pending.length) {
    const [id, section] = pending.pop()!
    const key = `${id}\u0000${section ?? ''}`
    if (visited.has(key)) continue
    visited.add(key)
    const own = sectionOf(id) ?? section
    const children = childrenOf(id)
    for (const child of children) {
      const placements = parents.get(child) ?? []
      if (!placements.some(place => place.parent === id && place.section === own)) parents.set(child, [...placements, { parent: id, section: own }])
    }
    for (const child of [...children].reverse()) pending.push([child, own])
  }
  return parents
}

/**
 * The rule on a projected learner tree (entries after `normalizeLearnerProjectedEntries` and, in the Cockpit, the
 * Personal Curriculum projection): per view, a moved task leaves its parents and becomes the last child of its unit's
 * section goal (marked with its place among the moved tasks, `MOVED_TASK_RANK`), and a section or catalog cluster
 * that the moves leave empty is not shown (an emptied section goal also leaves the goal list; display rule 4).
 * Returns new entries; the input is unchanged.
 */
export function placeTasksInLearnerTree<T extends { goals: UiGoal[] }>(entries: readonly T[], options: TaskUnitTreeOptions = {}): PlacedLearnerTree<T> {
  const goalById = new Map(entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const views = new Map<string, string>()
  for (const goal of goalById.values()) if (marksSection(goal) && viewIdOf(goal) && goal.landscapeId) views.set(viewIdOf(goal), goal.landscapeId)
  const placements: PlacedLearnerTree<T>['placements'] = new Map()
  if (!views.size) return { entries: [...entries], placements }
  // A presentation folder (the Personal Curriculum's unplaced foundations) holds no target of the view.
  const childrenOf = (id: string) => (goalById.get(id)?.contains ?? [])
    .filter(child => goalById.has(child) && !goalById.get(child)!.personalCurriculumProjection?.presentationOnly)
  const isTarget = options.isTarget ?? ((goal: UiGoal) => !goal.preparationSource && !goal.personalCurriculumProjection?.presentationOnly)
  const isOrientation = options.isOrientation ?? isOrientationGoal
  const canonical = options.canonicalGoals ? new Map([...options.canonicalGoals].map(goal => [goal.id, goal])) : goalById
  const kindOf = options.kindOf ?? ((goalId: string) => {
    const goal = goalById.get(goalId) ?? canonical.get(goalId)
    return goal ? atomicGoalKind(goal) : 'ordinary'
  })
  const requiredAtomsOf = options.requiredAtomsOf ?? catalogRequiredAtoms(canonical.values())
  const materials = options.materials ?? UNIT_MAP_LEARNING_MATERIALS
  const placedBelow = new Set([...goalById.values()].flatMap(goal => goal.contains ?? []))
  const clones = new Map<string, UiGoal>()
  const edit = (id: string) => {
    let clone = clones.get(id)
    if (!clone) {
      const goal = goalById.get(id)!
      clone = { ...goal, contains: [...goal.contains ?? []], ...(goal.extendedData ? { extendedData: { ...goal.extendedData } } : {}) }
      clones.set(id, clone)
    }
    return clone
  }
  const dropped = new Set<string>()
  for (const [viewId, landscapeId] of [...views].sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0)) {
    const roots = [...goalById.values()].filter(goal => goal.landscapeId === landscapeId && !goal.personalCurriculumProjection?.presentationOnly
      && ((goal.tags ?? []).includes('root') || (!placedBelow.has(goal.id) && viewIdOf(goal) === viewId))).map(goal => goal.id)
    // Every placement of a child in the tree before the rule: its parent and the section above it.
    const parents = treePlacements(roots, childrenOf, id => {
      const goal = goalById.get(id)!
      return marksSection(goal) && viewIdOf(goal) === viewId ? id : undefined
    })
    const projection = projectViewLearningUnits({ goals: goalById, childrenOf, roots, isOrientation, viewId, isTarget })
    const sectionGoal = new Map(projection.units.map(unit => [unit.id, unit.goalId]))
    const placement = decideTaskUnitPlacement(projection, {
      kindOf, requiredAtomsOf,
      placedMoreThanOnce: goalId => new Set((parents.get(goalId) ?? []).map(place => place.section)).size > 1,
      boundUnit: unitId => {
        const section = goalById.get(sectionGoal.get(unitId) ?? '')
        return !!section && materials.some(material => isUnitMaterialSource(material, section))
      },
    })
    const emptied: string[] = []
    const detach = (child: string) => {
      for (const { parent } of parents.get(child) ?? []) {
        if (dropped.has(parent)) continue
        const goal = edit(parent)
        const before = goal.contains.length
        goal.contains = goal.contains.filter(id => id !== child)
        if (before > 0 && goal.contains.length === 0) emptied.push(parent)
      }
    }
    for (const [unitId, taskIds] of placement.movedInto) {
      const targetId = sectionGoal.get(unitId)
      if (!targetId) continue
      for (const taskId of taskIds) detach(taskId)
      const target = edit(targetId)
      // A moved task comes after the unit's goals and child units, in the order of the moved tasks: last in the
      // section's list, and marked with its place among the moved tasks, which the tree's sorter shows after every other
      // child of the unit; only a sibling that requires it still comes after it (`MOVED_TASK_RANK`). The tree order of
      // its authored place does not hold in the unit.
      let next = Math.max(-1, ...target.contains.filter(id => !taskIds.includes(id))
        .map((id, index) => numeric(goalById.get(id)?.extendedData?.treeOrder) ?? index)) + 1
      taskIds.forEach((taskId, movedRank) => {
        if (!target.contains.includes(taskId)) target.contains.push(taskId)
        const task = edit(taskId)
        const extendedData = { ...task.extendedData }
        delete extendedData.treeOrder
        task.extendedData = { ...extendedData, compositionSourceOrder: next++ }
        task[MOVED_TASK_RANK] = movedRank
      })
    }
    // Rule 4, a display rule: a section or catalog cluster that the moves leave empty is not shown; a section goal also
    // leaves the goal list.
    const removedSectionGoalIds: string[] = []
    while (emptied.length) {
      const id = emptied.shift()!
      if (dropped.has(id) || (clones.get(id)?.contains.length ?? 1) > 0) continue
      dropped.add(id)
      if (marksSection(goalById.get(id)!)) removedSectionGoalIds.push(id)
      detach(id)
    }
    // A focus on a section that is not shown reads as the nearest shown section above it (its first placement).
    const shownSectionAbove = new Map<string, string | null>()
    for (const removedId of removedSectionGoalIds) {
      let above: string | null = null
      const seen = new Set<string>()
      for (let current = parents.get(removedId)?.[0]?.parent; current !== undefined && !seen.has(current); current = parents.get(current)?.[0]?.parent) {
        seen.add(current)
        if (!dropped.has(current) && marksSection(goalById.get(current)!)) {
          above = current
          break
        }
      }
      shownSectionAbove.set(removedId, above)
    }
    placements.set(viewId, { ...placement, removedSectionGoalIds, shownSectionAbove })
  }
  if (!clones.size && !dropped.size) return { entries: [...entries], placements }
  // Only a section goal leaves the goal list; an emptied catalog cluster stays addressable but is placed nowhere.
  const leaves = (goal: UiGoal) => dropped.has(goal.id) && isSectionGoal(goal)
  return {
    entries: entries.map(entry => ({ ...entry, goals: entry.goals.filter(goal => !leaves(goal)).map(goal => clones.get(goal.id) ?? goal) })),
    placements,
  }
}

/** The learner's tree after the rule (see `placeTasksInLearnerTree`). */
export function applyTaskUnitPlacement<T extends { goals: UiGoal[] }>(entries: readonly T[], options: TaskUnitTreeOptions = {}): T[] {
  return placeTasksInLearnerTree(entries, options).entries
}

/** Per section goal the Cockpit does not show, the nearest shown section goal above it (null: none), over every view. */
export function shownSectionsAbove(placed: Pick<PlacedLearnerTree<unknown>, 'placements'>): Map<string, string | null> {
  return new Map([...placed.placements.values()].flatMap(view => [...view.shownSectionAbove]))
}
