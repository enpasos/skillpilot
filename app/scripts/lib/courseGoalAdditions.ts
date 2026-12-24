// SPDX-License-Identifier: Apache-2.0
export interface CourseGoalPin { goalId: string; parentId: string; currentSha256: string }
interface CatalogGoal {
  id?: string; type?: string; nodeKind?: string; examData?: unknown; requires?: string[]; contains?: string[]
}

/**
 * Take the ordinary goals and card decks a course received later off a copied catalog. `changed` compares a goal with its pin, and the
 * caller's digest of the earlier catalog proves everything else unchanged.
 */
export function removeCourseGoals(catalog: { goals?: CatalogGoal[] }, pins: CourseGoalPin[],
  changed: (goal: CatalogGoal, pin: CourseGoalPin) => boolean) {
  const rows = catalog.goals ?? []
  const ids = new Set(pins.map(pin => pin.goalId))
  if (!pins.length || ids.size !== pins.length || pins.some(pin => Object.keys(pin).length !== 3)) throw new Error('Invalid course goals')
  for (const pin of pins) {
    const goal = rows.find(row => row.id === pin.goalId)
    const parents = rows.filter(row => row.contains?.includes(pin.goalId))
    const [parent] = parents
    if (goal?.type !== 'atomic' || (goal.nodeKind ?? 'memory') !== 'memory' || 'examData' in goal || !Array.isArray(goal.contains) || goal.contains.length
      || changed(goal, pin) || parents.length !== 1 || parent.id !== pin.parentId || parent.type !== 'cluster'
      || parent.contains!.filter(id => id === pin.goalId).length !== 1) {
      throw new Error('Invalid course goal: ' + pin.goalId)
    }
    parent.contains!.splice(parent.contains!.indexOf(pin.goalId), 1)
  }
  catalog.goals = rows.filter(goal => !ids.has(goal.id!))
  if (catalog.goals.some(goal => [...goal.contains ?? [], ...goal.requires ?? []].some(id => ids.has(id)))) {
    throw new Error('An earlier goal needs an added course goal')
  }
}
