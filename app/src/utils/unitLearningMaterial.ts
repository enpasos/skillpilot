import { learnerGoalPresentationKind, type UiGoal } from '../goalTypes'
import type { GoalExercise, MapPracticeMaterial } from '../components/learningUnitMap/types'

declare const __UNIT_MAP_LEARNING_MATERIALS__: readonly MapPracticeMaterial[]
export const UNIT_MAP_LEARNING_MATERIALS: readonly MapPracticeMaterial[] =
  typeof __UNIT_MAP_LEARNING_MATERIALS__ === 'undefined' ? [] : __UNIT_MAP_LEARNING_MATERIALS__

declare const __GOAL_EXERCISES__: readonly GoalExercise[]
export const GOAL_EXERCISES: readonly GoalExercise[] =
  typeof __GOAL_EXERCISES__ === 'undefined' ? [] : __GOAL_EXERCISES__

const matchesView = (viewIds: readonly string[], value: unknown) => typeof value === 'string'
  && (viewIds.includes(value) || value.startsWith('merged:') && value.slice(7).split('+').every(id => viewIds.includes(id)))

export function isUnitMaterialSource(material: MapPracticeMaterial, goal: Pick<UiGoal, 'landscapeId' | 'extendedData'>): boolean {
  const { unit } = material
  const view = goal.extendedData?.compositionViewId
  const node = goal.extendedData?.compositionNodeId
  if (goal.landscapeId !== unit.landscapeId || typeof view !== 'string' || typeof node !== 'string') return false
  if (unit.additionalPlacements) {
    const key = view.startsWith('merged:') ? 'merged:' + view.slice(7).split('+').sort().join('+') : view
    return unit.viewIds.includes(key) ? node === unit.compositionNodeId : unit.additionalPlacements[key] === node
  }
  return node === unit.compositionNodeId && matchesView(unit.viewIds, view)
}

/** Use the material of the nearest bound unit on the displayed path, just as the coach does. */
export function findUnitPracticeExercise(goal: UiGoal | undefined, scopeIdsNearestFirst: Iterable<string>,
  materialForScope: (scopeId: string) => MapPracticeMaterial | undefined, language: 'de' | 'en',
  shared: readonly GoalExercise[] = GOAL_EXERCISES) {
  if (!goal || learnerGoalPresentationKind(goal) !== 'goal') return
  for (const scopeId of scopeIdsNearestFirst) {
    const material = materialForScope(scopeId)
    if (material && material.unit.landscapeId === goal.landscapeId) {
      const local = material.exercises.find(exercise => exercise.goalId === goal.id)
      if (local) return local[language]
      break
    }
  }
  return shared.find(item => item.landscapeId === goal.landscapeId && item.goalId === goal.id)?.[language]
}
