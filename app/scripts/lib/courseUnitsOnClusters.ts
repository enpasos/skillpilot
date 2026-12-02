// SPDX-License-Identifier: Apache-2.0
/**
 * The old form of a course's learning units (`programUnits` of kind `learningUnit` with `own` placements)
 * written on its catalog clusters (`learningUnit`, Product Owner, 1 December 2026;
 * docs/dev/course-units-on-clusters-concept-2026-12-01.md). Each unit goes to the one cluster whose atoms
 * equal the unit's total scope; `promise`, `promiseEn`, `revision` and `after` (as cluster IDs) move there, and
 * both old fields leave the landscape. The input is not changed. Step S1 uses it to compare the two forms of
 * the same course; step S2 converts the course with it.
 */
type Goal = { id: string; contains?: readonly string[] | null; [field: string]: unknown }
type Unit = { id: string; kind?: unknown; parentUnitId?: unknown; after?: unknown; promise?: unknown; promiseEn?: unknown; revision?: unknown }
type Placement = { goalId?: unknown; unitId?: unknown; relation?: unknown }
export interface OldFormCourse { landscapeId: string; goals: readonly Goal[]; programUnits?: readonly Unit[] | null; goalPlacements?: readonly Placement[] | null }

export interface CourseUnitsOnClusters<L> {
  /** The landscape with its units on their clusters and without `programUnits` and `goalPlacements`. */
  converted: L
  /** Old unit ID to cluster ID. */
  clusterOf: Map<string, string>
}

export function convertCourseUnitsToClusters<L extends OldFormCourse>(landscape: L): CourseUnitsOnClusters<L> {
  const goals = new Map(landscape.goals.map(goal => [goal.id, goal]))
  const atoms = (id: string, trail: readonly string[] = []): string[] => {
    const children = goals.get(id)?.contains ?? []
    if (trail.includes(id)) throw new Error(`contains cycle at ${id}`)
    return children.length ? children.flatMap(child => atoms(child, [...trail, id])) : [id]
  }
  const units = (landscape.programUnits ?? []).filter(unit => unit.kind === 'learningUnit')
  if (units.some(unit => (landscape.programUnits ?? []).filter(other => other.id === unit.id).length > 1)) {
    throw new Error('A learning unit is declared more than once')
  }
  if ((landscape.programUnits ?? []).length !== units.length) throw new Error('Only learning units can move onto clusters')
  const own = (unitId: string) => (landscape.goalPlacements ?? [])
    .filter(placement => placement.unitId === unitId && placement.relation === 'own').map(placement => String(placement.goalId))
  const scope = (unitId: string): string[] => [...own(unitId), ...units.filter(unit => unit.parentUnitId === unitId).flatMap(unit => scope(unit.id))]
  const key = (ids: readonly string[]) => [...new Set(ids)].sort().join('\u0000')
  const clusterOf = new Map<string, string>()
  for (const unit of units) {
    const matches = landscape.goals.filter(goal => (goal.contains?.length ?? 0) > 0 && key(atoms(goal.id)) === key(scope(unit.id)))
    if (matches.length !== 1) throw new Error(`Unit ${unit.id} has ${matches.length} clusters of equal goals; it needs exactly one`)
    clusterOf.set(unit.id, matches[0].id)
  }
  if (new Set(clusterOf.values()).size !== clusterOf.size) throw new Error('Two units share one cluster')
  const unitByCluster = new Map(units.map(unit => [clusterOf.get(unit.id)!, unit]))
  const { programUnits: _units, goalPlacements: _placements, ...rest } = landscape
  void _units
  void _placements
  const converted = {
    ...rest,
    goals: landscape.goals.map(goal => {
      const unit = unitByCluster.get(goal.id)
      if (!unit) return goal
      const after = Array.isArray(unit.after) ? unit.after.map(id => clusterOf.get(String(id)) ?? String(id)) : undefined
      return { ...goal, learningUnit: { promise: unit.promise, promiseEn: unit.promiseEn, revision: unit.revision, ...(after ? { after } : {}) } }
    }),
  } as unknown as L
  return { converted, clusterOf }
}
