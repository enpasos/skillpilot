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
  goals?: readonly { id: string; type?: string }[]
  meta?: { programUnits?: readonly ProgramUnit[]; goalPlacements?: readonly GoalPlacement[]
    learningUnitCoverage?: 'partial' | 'complete' }
}

/**
 * The course test shared by the learner map and the goal book: the source states complete
 * unit coverage (`learningUnitCoverage: 'complete'`), declares a learning unit, and, where it
 * carries its goals, every atomic goal has exactly one owning (`own`) learning unit. The
 * statement alone is not trusted; a partial unit layer does not qualify.
 */
export function declaresEveryAtomInOneLearningUnit(source: DeclaredLearningUnitSource): boolean {
  const meta = source.meta
  if (meta?.learningUnitCoverage !== 'complete') return false
  const units = new Set((meta.programUnits ?? []).filter(unit => unit.kind === 'learningUnit').map(unit => unit.id))
  if (!units.size) return false
  const owners = new Map<string, number>()
  for (const placement of meta.goalPlacements ?? []) {
    if (placement.relation === 'own' && units.has(placement.unitId)) owners.set(placement.goalId, (owners.get(placement.goalId) ?? 0) + 1)
  }
  return (source.goals ?? []).every(goal => goal.type !== 'atomic' || owners.get(goal.id) === 1)
}
