import type { GoalPlacement, ProgramUnit } from '../landscapeTypes'

/** One declared learning unit as its hierarchy reads it (contract 1.2 `parentUnitId`, `own` placements). */
export interface LearningUnitHierarchyInput {
  key: string
  /** The unit named by `parentUnitId`; unknown keys make the unit top-level. */
  parentKey?: string
  /** The unit's own goals. */
  goalIds: readonly string[]
  /** Its place among its sibling units (contract 1.2 `order`). */
  order?: number
}

export interface LearningUnitHierarchy {
  /** Parent of each nested unit: a declared unit outside any cycle of parent declarations. */
  parentOf: ReadonlyMap<string, string>
  /** Child units of each parent, in input order. */
  childrenOf: ReadonlyMap<string, readonly string[]>
  /** Units that name themselves or each other as parent, in input order; they are not nested. */
  cyclic: readonly string[]
  /** 0 for a top-level unit. */
  depthOf: (key: string) => number
  /** The unit's own goals followed by those of its descendant units, depth first. */
  scopeGoalIds: (key: string) => string[]
  /**
   * The top-level units (no key) or the child units of `key`: siblings that declare an `order`
   * take their slots in that order, the others keep their input place.
   */
  orderedChildren: (key?: string) => string[]
}

/**
 * The unit hierarchy of a course, derived once from its declarations: parent, children,
 * depth and the goals of each unit's total scope. The first declaration of a key wins.
 * Shared by the learner map's preview and projection and by the goal book's unit chapters.
 */
export function deriveLearningUnitHierarchy(units: readonly LearningUnitHierarchyInput[]): LearningUnitHierarchy {
  const byKey = new Map<string, LearningUnitHierarchyInput>()
  for (const unit of units) if (!byKey.has(unit.key)) byKey.set(unit.key, unit)
  const declared = new Map<string, string>()
  for (const [key, unit] of byKey) if (unit.parentKey !== undefined && byKey.has(unit.parentKey)) declared.set(key, unit.parentKey)
  const cyclic = [...declared.keys()].filter(key => {
    const seen = new Set<string>()
    for (let current = declared.get(key); current !== undefined && !seen.has(current); current = declared.get(current)) {
      if (current === key) return true
      seen.add(current)
    }
    return false
  })
  const parentOf = new Map(declared)
  cyclic.forEach(key => parentOf.delete(key))
  const childrenOf = new Map<string, string[]>()
  for (const [key, parent] of parentOf) childrenOf.set(parent, [...childrenOf.get(parent) ?? [], key])
  const depthOf = (key: string): number => {
    const parent = parentOf.get(key)
    return parent === undefined ? 0 : depthOf(parent) + 1
  }
  const scopeGoalIds = (key: string): string[] =>
    [...byKey.get(key)?.goalIds ?? [], ...(childrenOf.get(key) ?? []).flatMap(scopeGoalIds)]
  const roots = [...byKey.keys()].filter(key => !parentOf.has(key))
  const orderedChildren = (key?: string): string[] => {
    const siblings = key === undefined ? roots : childrenOf.get(key) ?? []
    const orderOf = (sibling: string) => byKey.get(sibling)?.order
    const slots = siblings.flatMap((sibling, index) => orderOf(sibling) === undefined ? [] : [index])
    const sorted = slots.map(index => siblings[index]).sort((left, right) => orderOf(left)! - orderOf(right)!)
    const result = [...siblings]
    slots.forEach((slot, index) => { result[slot] = sorted[index] })
    return result
  }
  return { parentOf, childrenOf, cyclic, depthOf, scopeGoalIds, orderedChildren }
}

/** A landscape's declared unit layer: its own statement and, where carried, its delivered goals. */
export interface DeclaredLearningUnitSource {
  goals?: readonly { id: string; type?: string; tags?: readonly string[]; extendedData?: Record<string, unknown> }[]
  /** Further goals of the same landscape as a reader sees them, e.g. after composition views were applied. */
  viewGoals?: readonly { tags?: readonly string[]; extendedData?: Record<string, unknown> }[]
  meta?: { programUnits?: readonly ProgramUnit[]; goalPlacements?: readonly GoalPlacement[]
    learningUnitCoverage?: 'partial' | 'complete' }
}

/** A composition view's structure node (as treeProjectionRuntime's isCompositionStructureNode reads it). */
const isCompositionViewStructure = (goal: { tags?: readonly string[]; extendedData?: Record<string, unknown> }) =>
  (goal.tags ?? []).includes('synthetic:program-unit') && goal.extendedData?.syntheticStructureKind === 'compositionView'

/**
 * The course test shared by the learner map and the goal book: the source states complete
 * unit coverage (`learningUnitCoverage: 'complete'`), declares a learning unit, every placement
 * names a declared unit (an `own` placement a learning unit) and, where the source carries its
 * goals, one of them; every atomic goal has exactly one owning (`own`) learning unit. A course
 * whose tree comes through a composition view does not qualify yet: a view can place a goal
 * outside the unit that owns it. The statement alone is not trusted; a partial unit layer does
 * not qualify.
 */
export function declaresEveryAtomInOneLearningUnit(source: DeclaredLearningUnitSource): boolean {
  const meta = source.meta
  if (meta?.learningUnitCoverage !== 'complete') return false
  if ([...source.goals ?? [], ...source.viewGoals ?? []].some(isCompositionViewStructure)) return false
  const declaredUnits = new Set((meta.programUnits ?? []).map(unit => unit.id))
  const units = new Set((meta.programUnits ?? []).filter(unit => unit.kind === 'learningUnit').map(unit => unit.id))
  if (!units.size) return false
  const goalIds = source.goals ? new Set(source.goals.map(goal => goal.id)) : null
  const owners = new Map<string, number>()
  for (const placement of meta.goalPlacements ?? []) {
    if (!declaredUnits.has(placement.unitId) || (goalIds && !goalIds.has(placement.goalId))) return false
    if (placement.relation !== 'own') continue
    if (!units.has(placement.unitId)) return false
    owners.set(placement.goalId, (owners.get(placement.goalId) ?? 0) + 1)
  }
  return (source.goals ?? []).every(goal => goal.type !== 'atomic' || owners.get(goal.id) === 1)
}

/** One unit's declared place among its siblings, as the sibling-order check reads it. */
export interface SiblingOrderDeclaration {
  id: string
  /** The set of siblings: the parent unit, or a marker for the top level. */
  group: string
  order?: number
  after?: readonly string[]
}

/** The declaration rules of `after` (B9, an order only), shared by the unit validator and the goal book. */
export interface SiblingOrderCheck {
  /** Accepted pairs: `unit` comes after `after` (also when only their `order` disagrees). */
  edges: Array<{ unit: string; after: string }>
  problems: Array<{ unitId: string; afterId: string; message: string }>
}

/**
 * Checks each declared `after` of one landscape: an entry names another learning unit once, both
 * are siblings (the same parent, or both at the top level), both declare an integer `order`, and
 * the unit's order comes after the earlier sibling's.
 */
export function checkSiblingOrderDeclarations(units: readonly SiblingOrderDeclaration[]): SiblingOrderCheck {
  const byId = new Map(units.map(unit => [unit.id, unit]))
  const result: SiblingOrderCheck = { edges: [], problems: [] }
  for (const unit of units) {
    const seen = new Set<string>()
    for (const id of unit.after ?? []) {
      const problem = (message: string) => result.problems.push({ unitId: unit.id, afterId: id, message })
      if (seen.has(id)) { problem('the entry is declared more than once'); continue }
      seen.add(id)
      if (id === unit.id) { problem('a unit cannot come after itself'); continue }
      const earlier = byId.get(id)
      if (!earlier) { problem(`${id} is not a learning unit of this landscape`); continue }
      if (earlier.group !== unit.group) { problem('the two units are not siblings (the same parentUnitId, or both at the top level)'); continue }
      if (!Number.isInteger(earlier.order) || !Number.isInteger(unit.order)) problem('both units need an integer order')
      else if (earlier.order! >= unit.order!) problem(`order ${unit.order} does not come after order ${earlier.order}`)
      result.edges.push({ unit: unit.id, after: id })
    }
  }
  return result
}
