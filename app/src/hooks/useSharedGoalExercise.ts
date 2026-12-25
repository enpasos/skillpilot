import { useEffect, useState } from 'react'
import type { GoalExercise } from '../components/learningUnitMap/types'
import type { UiGoal } from '../goalTypes'

/** The shared exercise of the opened goal. It is loaded with the goal, so the exercises of a subject never enter the application bundle. */
export function useSharedGoalExercise(goal: Pick<UiGoal, 'id' | 'landscapeId' | 'contains'> | null | undefined): GoalExercise | undefined {
  const [loaded, setLoaded] = useState<GoalExercise>()
  const goalId = goal && !goal.contains?.length ? goal.id : undefined
  const landscapeId = goal?.landscapeId
  useEffect(() => {
    if (!goalId || !landscapeId) return
    const controller = new AbortController()
    const apiBase = (import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/, '')
    void fetch(`${apiBase}/api/ui/goal-exercises/${encodeURIComponent(landscapeId)}/${encodeURIComponent(goalId)}`, { signal: controller.signal })
      .then(response => response.status === 200 ? response.json() as Promise<Pick<GoalExercise, 'de' | 'en'>> : null)
      .then(value => { if (value && !controller.signal.aborted) setLoaded({ landscapeId, goalId, de: value.de, en: value.en }) })
      .catch(() => { /* The goal, its coach and its assessment work without the exercise. */ })
    return () => controller.abort()
  }, [goalId, landscapeId])
  return loaded && loaded.goalId === goalId && loaded.landscapeId === landscapeId ? loaded : undefined
}
