import type { UiGoal } from '../goalTypes'

export interface GoalCount { completed: number; total: number }

/** Counts the achieved goals at and below a goal, each once. Goals that only prepare are no goals of the course, as in the Cockpit. */
export function goalCounter(goals: ReadonlyMap<string, UiGoal>) {
  const known = new Map<string, readonly string[]>()
  const goalsBelow = (goalId: string) => {
    const before = known.get(goalId)
    if (before) return before
    const found: string[] = [], seen = new Set<string>(), open = [goalId]
    while (open.length) {
      const id = open.pop()!, goal = goals.get(id)
      if (!goal || seen.has(id)) continue
      seen.add(id)
      if (goal.contains.length) open.push(...goal.contains)
      else if (goal.type !== 'cluster' && (id === goalId || !goal.preparationSource)) found.push(id)
    }
    known.set(goalId, found)
    return found
  }
  return (goalId: string, isAchieved: (goalId: string) => boolean): GoalCount => {
    const below = goalsBelow(goalId)
    return { completed: below.filter(isAchieved).length, total: below.length }
  }
}
