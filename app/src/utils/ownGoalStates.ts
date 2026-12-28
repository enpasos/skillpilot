import { useEffect, useState } from 'react'
import type { GoalPathState } from '../components/goalPath/GoalPathBoard'
import { completionWaiversForTree, parseLevelCompletion } from './levelCompletionApi'

export type OwnGoalStates = {
  getState: (goalId: string) => GoalPathState | undefined
  /** Whether the goal belongs to the learner's own course, so that their Cockpit can show it. */
  isInOwnCourse: (goalId: string) => boolean
}

/** What the Cockpit shows on a path, read beside the path and without the catalogs of the Cockpit. */
async function loadOwnGoalStates(skillpilotId: string, subjectIds: readonly string[]): Promise<OwnGoalStates | null> {
  const learner = `${(import.meta.env?.VITE_API_BASE ?? '').replace(/\/+$/, '')}/api/ui/learners/${encodeURIComponent(skillpilotId)}`
  const read = async (what: string) => {
    const response = await fetch(`${learner}/${what}`, { cache: 'no-store' })
    if (!response.ok) throw new Error(`Learner progress unavailable (${response.status})`)
    return await response.json()
  }
  const [{ mastery }, state, scopes] = await Promise.all([
    read('mastery') as Promise<{ mastery?: Record<string, number> }>,
    read('state') as Promise<{ activeGoal?: { id?: string } | null; levelCompletion?: unknown }>,
    // A subject the learner does not take has no scope; its goals then simply do not open.
    Promise.all(subjectIds.map(id => (read(`planning-scope?landscapeId=${encodeURIComponent(id)}`) as Promise<{ scopeAtomicGoalIds?: string[] }>).catch(() => null))),
  ])
  if (!mastery) return null
  const credited = completionWaiversForTree(parseLevelCompletion(state.levelCompletion), false), activeGoalId = state.activeGoal?.id
  const ownCourse = new Set(scopes.flatMap(scope => scope?.scopeAtomicGoalIds ?? []))
  return {
    getState: id => (mastery[id] ?? 0) >= 1 ? 'own' : credited.has(id) ? 'credited' : id === activeGoalId ? 'active' : undefined,
    isInOwnCourse: id => ownCourse.has(id),
  }
}

/**
 * The learner signed in to this browser, on a page that everyone can open. `undefined` while the answer is on its way,
 * `null` for a visitor. An access that no longer exists, or an answer that fails, leaves the page as a visitor sees it.
 */
export function useOwnGoalStates(skillpilotId: string, subjectIds: readonly string[]): OwnGoalStates | null | undefined {
  const subjects = subjectIds.join(' '), key = `${skillpilotId} ${subjects}`
  const [answer, setAnswer] = useState<{ key: string; states: OwnGoalStates | null } | null>(null)
  useEffect(() => {
    if (!skillpilotId || !subjects) return
    let current = true
    loadOwnGoalStates(skillpilotId, subjects.split(' ')).catch(() => null).then(states => { if (current) setAnswer({ key, states }) })
    return () => { current = false }
  }, [key, skillpilotId, subjects])
  if (!skillpilotId) return null
  return answer?.key === key ? answer.states : undefined
}
