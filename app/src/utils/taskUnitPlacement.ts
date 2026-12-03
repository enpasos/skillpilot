// SPDX-License-Identifier: Apache-2.0
/**
 * A task belongs to the unit of what it examines (rule of 3 December 2026, decided by Claude under the Product
 * Owner's blanket approval). Terms: an understanding goal is an atomic goal of kind `ordinary` or `orientation`, a
 * task one of kind `assessment` (`atomicGoalKind`, the kinds of `UnitGraph.kind` and of the backend's completion
 * profile). What a task examines are the understanding goals among the atomic goals it requires directly (its own
 * requires and those of its catalog ancestors, a required cluster with the atomic goals below it) that are regular
 * targets of a unit in the learner's tree; preparations, memory goals and other tasks do not count.
 *
 *   1. A task whose section holds an understanding goal (its own or below it) stays where the view puts it.
 *   2. Otherwise its unit is the lowest section that holds every goal it examines. If that unit lies above the task's
 *      own section, the task stays and closes that unit in its labelled group; otherwise it moves to the end of that
 *      unit, after the unit's goals and child units, several moved tasks in their authored order (ties by title).
 *      A unit whose cut a learning material binds (the reviewed Hessian E.1 to E.3 units of
 *      `curricula/unit-learning-materials.json`) takes no moved task: rule 2 passes over it to the section above
 *      (decided by builder A, so that the reviewed cut and the E.1 pilot stay as they are).
 *   3. A task that examines no understanding goal of the learner's tree stays (a level 2 finding as before). So does
 *      a task whose examined goals lie under no common section (decided by builder A: the smallest reading of rule 2).
 *   4. A section that holds no goal any more is not part of the learner's tree.
 *
 * The rule is applied to the tree the learner gets (after the merge of course profiles, the extension choice and
 * every existing projection step) and changes only the parent of moved tasks, their order in the target unit and
 * the removed empty sections: never `requires`, mastery, ids or the authored view. Its readers: the Cockpit's
 * learner projection (tree, map and focus picker share it, `useAppCore`), `projectSourceViewUnits` and the merged
 * course profiles of the unit validator. Goal books, exports, packages, `validate:composition-views` and every other
 * gate keep reading the authored view. The shared fixture is `contracts/composition-view/v1.4/examples/task-units`.
 */
import type { UiGoal } from '../goalTypes'
import { isOrientationGoal } from '../goalTypes'
import type { MapPracticeMaterial } from '../components/learningUnitMap/types'
import { isViewStructureGoal, projectViewLearningUnits, type ProjectedViewUnit, type ViewUnitProjection } from './compositionViewUnits'
import { MOVED_TASK_ORDER_KEY } from './goalSorter'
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

export type TaskUnitRule = 'stays' | 'closesUnitAbove' | 'moves' | 'staysNoExaminedGoal' | 'staysNoCommonUnit'
export const TASK_UNIT_RULES: readonly TaskUnitRule[] = ['stays', 'closesUnitAbove', 'moves', 'staysNoExaminedGoal', 'staysNoCommonUnit']

/** What the rule does with one task. */
export interface TaskUnitPlace {
  rule: TaskUnitRule
  /** The task's own section (unit id) in the tree before the rule; null: under no section. */
  sectionId: string | null
  /** moves: the unit it moves into; closesUnitAbove: the unit it closes; stays: its section; otherwise null. */
  unitId: string | null
  /** The understanding goals it examines, sorted. */
  examinedGoalIds: string[]
}

/** The rule's decisions for one view's units. */
export interface TaskUnitPlacement {
  /** Every task of the units and outside them, in authored order. */
  tasks: Record<string, TaskUnitPlace>
  /** Per unit the tasks that move into it, in authored order (ties by title). */
  movedInto: Record<string, string[]>
  /** Units (node ids) left without any goal, in tree order: no part of the learner's tree. */
  removedUnitIds: string[]
}

/** What the rule needs to know about goals. */
export interface TaskUnitGraph {
  kindOf: (goalId: string) => AtomicGoalKind
  /** The atomic goals a goal requires directly: its own and its catalog ancestors' requires, a cluster with its atoms. */
  requiredAtomsOf: (goalId: string) => readonly string[]
  /** The authored place of a goal (pre-order position in the tree); absent: ordered by title, then id. */
  positionOf?: (goalId: string) => number | undefined
  titleOf?: (goalId: string) => string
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

type PlacementUnit = Pick<ProjectedViewUnit, 'id' | 'parentUnitId' | 'ownGoalIds' | 'childUnitIds' | 'preparationGoalIds'>

/** The rule on one view's units (in tree order, parents before their children). Pure: reads, never changes the units. */
export function decideTaskUnitPlacement(projection: { units: readonly PlacementUnit[]; goalIdsOutsideUnits: readonly string[] },
  graph: TaskUnitGraph): TaskUnitPlacement {
  const units = projection.units
  const byId = new Map(units.map(unit => [unit.id, unit]))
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
  const title = (goalId: string) => graph.titleOf?.(goalId) ?? ''
  const authoredOrder = (left: string, right: string) => {
    const a = graph.positionOf?.(left) ?? Number.MAX_SAFE_INTEGER, b = graph.positionOf?.(right) ?? Number.MAX_SAFE_INTEGER
    return a - b || title(left).localeCompare(title(right), 'de-DE') || (left < right ? -1 : left > right ? 1 : 0)
  }
  const tasks: Record<string, TaskUnitPlace> = {}
  const movedInto: Record<string, string[]> = {}
  for (const taskId of [...candidates.keys()].sort(authoredOrder)) {
    const sectionId = candidates.get(taskId)!
    const examinedGoalIds = [...new Set(graph.requiredAtomsOf(taskId))]
      .filter(goalId => goalId !== taskId && owners.has(goalId) && understands(graph.kindOf(goalId))).sort()
    const place = (rule: TaskUnitRule, unitId: string | null) => { tasks[taskId] = { rule, sectionId, unitId, examinedGoalIds } }
    if ((sectionId !== null && holdsUnderstanding.has(sectionId)) || (owners.get(taskId)?.length ?? 0) > 1 || graph.placedMoreThanOnce?.(taskId)) {
      place('stays', sectionId)
      continue
    }
    if (!examinedGoalIds.length) {
      place('staysNoExaminedGoal', null)
      continue
    }
    const chains = examinedGoalIds.map(goalId => chainOf(owners.get(goalId)![0]))
    const unitId = chains[0].find(candidate => !graph.boundUnit?.(candidate) && chains.every(chain => chain.includes(candidate)))
    if (unitId === undefined) place('staysNoCommonUnit', null)
    else if (sectionId !== null && chainOf(sectionId).includes(unitId)) place('closesUnitAbove', unitId)
    else {
      place('moves', unitId)
      movedInto[unitId] = [...movedInto[unitId] ?? [], taskId]
    }
  }
  // Rule 4: a unit whose total scope holds no goal after the moves is no part of the learner's tree.
  const movedOut = new Set(Object.values(movedInto).flat())
  const kept = new Set<string>()
  for (const unit of [...units].reverse()) {
    const own = unit.ownGoalIds.filter(goalId => !movedOut.has(goalId)).length + (movedInto[unit.id]?.length ?? 0)
    if (own > 0 || unit.childUnitIds.some(child => kept.has(child))) kept.add(unit.id)
  }
  return { tasks, movedInto, removedUnitIds: units.filter(unit => !kept.has(unit.id)).map(unit => unit.id) }
}

/** The counts of the rule's decisions, one per rule. */
export function countTaskUnitPlacement(placement: TaskUnitPlacement | undefined): Record<TaskUnitRule, number> {
  const counts = Object.fromEntries(TASK_UNIT_RULES.map(rule => [rule, 0])) as Record<TaskUnitRule, number>
  for (const place of Object.values(placement?.tasks ?? {})) counts[place.rule]++
  return counts
}

/** Each unit's closing tasks: the tasks of a labelled group below it that close it (rule 2), so they are no stray tasks. */
function withClosingTasks(units: ProjectedViewUnit[], placement: TaskUnitPlacement): ProjectedViewUnit[] {
  const closing = new Map<string, string[]>()
  for (const [taskId, place] of Object.entries(placement.tasks)) {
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
  const movedOut = new Set(Object.values(placement.movedInto).flat())
  const units = projection.units.filter(unit => !removed.has(unit.id)).map(unit => ({
    ...unit,
    ownGoalIds: [...unit.ownGoalIds.filter(goalId => !movedOut.has(goalId)), ...placement.movedInto[unit.id] ?? []].sort(),
    childUnitIds: unit.childUnitIds.filter(child => !removed.has(child)),
    after: unit.after.filter(previous => !removed.has(previous)),
  }))
  // Places among the siblings close up where a sibling left.
  const siblings = new Map<string | undefined, ProjectedViewUnit[]>()
  for (const unit of units) siblings.set(unit.parentUnitId, [...siblings.get(unit.parentUnitId) ?? [], unit])
  for (const group of siblings.values()) [...group].sort((left, right) => left.order - right.order).forEach((unit, index) => { unit.order = index })
  const byId = new Map(units.map(unit => [unit.id, unit]))
  const targetNodeIds = { ...projection.targetNodeIds }, targetClusterIds = { ...projection.targetClusterIds }
  for (const [unitId, taskIds] of Object.entries(placement.movedInto)) {
    const unit = byId.get(unitId)
    if (!unit) continue
    for (const taskId of taskIds) {
      targetNodeIds[taskId] = [...unit.ancestry.map(entry => entry.split('#')[0]), unit.id]
      targetClusterIds[taskId] = []
    }
  }
  const outside = projection.goalIdsOutsideUnits.filter(goalId => !movedOut.has(goalId))
  return annotateTaskUnitPlacement({ ...projection, coverage: outside.length ? 'partial' : 'complete', units, goalIdsOutsideUnits: outside,
    structureNodeIds: projection.structureNodeIds.filter(nodeId => !removed.has(nodeId)), targetNodeIds, targetClusterIds }, placement)
}

/** The atomic goals each goal requires directly, from the goals before any projection (catalog `contains` and `requires`). */
export function catalogRequiredAtoms(goals: Iterable<Pick<UiGoal, 'id' | 'contains' | 'requires' | 'effectiveRequires'>>): (goalId: string) => string[] {
  const byId = new Map([...goals].map(goal => [goal.id, goal]))
  const resolve = (ref: string) => byId.has(ref) ? ref : ref.includes(':') && byId.has(ref.split(':')[1]) ? ref.split(':')[1] : undefined
  const atomsMemo = new Map<string, string[]>()
  const atoms = (goalId: string, trail: ReadonlySet<string> = new Set()): string[] => {
    const known = atomsMemo.get(goalId)
    if (known) return known
    const goal = byId.get(goalId)
    if (!goal || trail.has(goalId)) return []
    const children = (goal.contains ?? []).map(resolve).filter((child): child is string => child !== undefined)
    const result = children.length === 0 ? [goalId] : [...new Set(children.flatMap(child => atoms(child, new Set([...trail, goalId]))))]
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

export interface PlacedLearnerTree<T> {
  entries: T[]
  /** Per view the rule's decisions (`removedUnitIds`: the units left without goals) and the section goals that left the tree. */
  placements: Record<string, TaskUnitPlacement & { removedSectionGoalIds: string[] }>
}

const viewIdOf = (goal: UiGoal) => typeof goal.extendedData?.compositionViewId === 'string' ? goal.extendedData.compositionViewId : ''
const isSectionGoal = (goal: UiGoal): boolean => isViewStructureGoal(goal)
const marksSection = (goal: UiGoal) => isSectionGoal(goal) || typeof goal.extendedData?.compositionAnchorNodeId === 'string'
const numeric = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? value : undefined

/**
 * The rule on a projected learner tree (entries after `normalizeLearnerProjectedEntries` and, in the Cockpit, the
 * Personal Curriculum projection): per view, a moved task leaves its parents and becomes the last child of its unit's
 * section goal (with a tree order after its siblings where they all carry one), and a section or catalog cluster that the moves leave empty
 * leaves the tree (an emptied section goal also leaves the goal list). Returns new entries; the input is unchanged.
 */
export function placeTasksInLearnerTree<T extends { goals: UiGoal[] }>(entries: readonly T[], options: TaskUnitTreeOptions = {}): PlacedLearnerTree<T> {
  const goalById = new Map(entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const views = new Map<string, string>()
  for (const goal of goalById.values()) if (marksSection(goal) && viewIdOf(goal) && goal.landscapeId) views.set(viewIdOf(goal), goal.landscapeId)
  if (!views.size) return { entries: [...entries], placements: {} }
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
  const placements: PlacedLearnerTree<T>['placements'] = {}
  for (const [viewId, landscapeId] of [...views].sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0)) {
    const roots = [...goalById.values()].filter(goal => goal.landscapeId === landscapeId && !goal.personalCurriculumProjection?.presentationOnly
      && ((goal.tags ?? []).includes('root') || (!placedBelow.has(goal.id) && viewIdOf(goal) === viewId))).map(goal => goal.id)
    // The authored tree: each goal's place in pre-order, every placement of a child (its parent and the section above).
    const position = new Map<string, number>()
    const parents = new Map<string, Array<{ parent: string; section: string | undefined }>>()
    const onPath = new Set<string>()
    const walk = (id: string, section: string | undefined) => {
      if (onPath.has(id)) return
      if (!position.has(id)) position.set(id, position.size)
      onPath.add(id)
      const goal = goalById.get(id)!
      const own = marksSection(goal) && viewIdOf(goal) === viewId ? id : section
      for (const child of childrenOf(id)) {
        parents.set(child, [...parents.get(child) ?? [], { parent: id, section: own }])
        walk(child, own)
      }
      onPath.delete(id)
    }
    roots.forEach(root => walk(root, undefined))
    const projection = projectViewLearningUnits({ goals: goalById, childrenOf, roots, isOrientation, viewId, isTarget })
    const sectionGoal = new Map(projection.units.map(unit => [unit.id, unit.goalId]))
    const placement = decideTaskUnitPlacement(projection, {
      kindOf, requiredAtomsOf, positionOf: goalId => position.get(goalId), titleOf: goalId => goalById.get(goalId)?.title ?? '',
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
    for (const [unitId, taskIds] of Object.entries(placement.movedInto)) {
      const targetId = sectionGoal.get(unitId)
      if (!targetId) continue
      for (const taskId of taskIds) detach(taskId)
      const target = edit(targetId)
      // A moved task comes after the unit's goals and child units, in the authored order of the moved tasks: last in the
      // section's list, and marked with its place among the moved tasks, which the tree's sorter shows after every other
      // child of the unit (`MOVED_TASK_ORDER_KEY`). The tree order of its authored place does not hold in the unit.
      let next = Math.max(-1, ...target.contains.filter(id => !taskIds.includes(id))
        .map((id, index) => numeric(goalById.get(id)?.extendedData?.treeOrder) ?? index)) + 1
      taskIds.forEach((taskId, movedOrder) => {
        if (!target.contains.includes(taskId)) target.contains.push(taskId)
        const task = edit(taskId)
        const extendedData = { ...task.extendedData }
        delete extendedData.treeOrder
        task.extendedData = { ...extendedData, compositionSourceOrder: next++, [MOVED_TASK_ORDER_KEY]: movedOrder }
      })
    }
    // Rule 4: a section or catalog cluster that the moves leave empty leaves the tree; a section goal also leaves the list.
    const removedSectionGoalIds: string[] = []
    while (emptied.length) {
      const id = emptied.shift()!
      if (dropped.has(id) || (clones.get(id)?.contains.length ?? 1) > 0) continue
      dropped.add(id)
      if (marksSection(goalById.get(id)!)) removedSectionGoalIds.push(id)
      detach(id)
    }
    // The units the moves leave without goals (a section that keeps a leaf that is no target of the view stays in the tree,
    // but is no unit any more) and the section goals that left the tree.
    placements[viewId] = { ...placement, removedSectionGoalIds }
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
