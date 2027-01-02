import type { LandscapeEntry } from '../hooks/useLandscapes'

/** The parts that a curriculum names itself, such as the subjects of a school. Without any, the curriculum is one course. */
export function curriculumParts(rootLandscapeId: string, closure: readonly LandscapeEntry[]): LandscapeEntry[] {
  const root = closure.find(({ meta }) => meta.landscapeId === rootLandscapeId)
  const parts = new Map(closure.flatMap(entry => entry.goals.map(goal => [goal.id, entry] as const)))
  const top = root?.goals.find(goal => goal.tags?.includes('root')) ?? root?.goals[0]
  return [...new Set((top?.contains ?? []).flatMap(rawGoalId => {
    const separatorIndex = rawGoalId.indexOf(':')
    const part = parts.get(separatorIndex >= 0 && separatorIndex < rawGoalId.length - 1 ? rawGoalId.slice(separatorIndex + 1) : rawGoalId)
    return part && part !== root ? [part] : []
  }))]
}
