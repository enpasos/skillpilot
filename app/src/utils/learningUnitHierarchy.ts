/** One declared learning unit as its hierarchy reads it (contract 1.2 `parentUnitId`, `own` placements). */
export interface LearningUnitHierarchyInput {
  key: string
  /** The unit named by `parentUnitId`; unknown keys make the unit top-level. */
  parentKey?: string
  /** The unit's own goals. */
  goalIds: readonly string[]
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
}

/**
 * The unit hierarchy of a course, derived once from its declarations: parent, children,
 * depth and the goals of each unit's total scope. The first declaration of a key wins.
 * Shared by the learner map's preview and projection.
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
  return { parentOf, childrenOf, cyclic, depthOf, scopeGoalIds }
}
