import type { GoalSourceRationaleItem } from '../utils/sourceRationaleTypes'

// Goal source evidence in package mode is served only through the verified
// package endpoint. A repository payload fallback would violate source binding.
export const loadRepositoryGoalSourceRationale = async (
  goal: { id: string; landscapeId?: string },
  activeFilter?: string,
): Promise<GoalSourceRationaleItem | null> => {
  void goal
  void activeFilter
  return null
}

export const resetRepositoryGoalSourceRationaleCacheForTests = (): void => undefined
