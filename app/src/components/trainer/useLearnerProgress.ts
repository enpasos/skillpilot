import { useEffect, useMemo, useRef, useState } from 'react'
import type { CourseWish } from '../../utils/courseWish'
import { inParallel } from '../../utils/inParallel'
import { fetchLearnerPlanningScope } from '../../utils/learnerPlanningScope'
import { LEARNER_UI_REFRESH_EVENT, type LearnerUiRefreshDetail } from '../../utils/learnerUiEvents'
import { missingSetup } from '../../utils/trainerCourse'

/** Without a complete setup nobody knows how many goals there are: `open`, `asked` and `own` say why, see `missingSetup`. */
export type LearnerProgress = { status: 'ready'; completed: number; total: number } | { status: 'open' | 'asked' | 'own' | 'error' }
export const progressKey = (learnerId: string, landscapeId: string) => `${learnerId} ${landscapeId}`
/** After this time a call counts as failed. */
const PATIENCE = 15_000

async function readProgress(learnerId: string, landscapeId: string, wish: CourseWish | undefined, visit: AbortSignal): Promise<LearnerProgress> {
  const request = new AbortController(), stop = () => request.abort(), timer = window.setTimeout(stop, PATIENCE), { signal } = request
  visit.addEventListener('abort', stop)
  try {
    const saved = await fetchLearnerPlanningScope({ learnerId, landscapeId, signal })
    return { status: 'ready', completed: saved.masteredAtomicGoalCount, total: saved.totalAtomicGoalCount }
  } catch (error) {
    if (!(error instanceof Error && error.message.endsWith(' 409'))) return { status: 'error' }
    return { status: wish ? await missingSetup(learnerId, wish, signal).catch(() => 'error' as const) : 'open' }
  } finally {
    window.clearTimeout(timer)
    visit.removeEventListener('abort', stop)
  }
}

/** Counts up when saved results may have changed: a learner has learned on, or the teacher comes back to this page. */
export function useReadAgain(learnerIds: readonly string[]) {
  const [round, setRound] = useState(0), watched = JSON.stringify(learnerIds)
  const refresh = () => setRound(before => before + 1)
  useEffect(() => {
    let timer: number | undefined
    const again = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(refresh, 100)
    }
    const learned = (event: Event) => {
      const learnerId = (event as CustomEvent<LearnerUiRefreshDetail>).detail?.skillpilotId
      if (learnerId && watched.includes(JSON.stringify(learnerId))) again()
    }
    const seen = () => { if (document.visibilityState === 'visible') again() }
    window.addEventListener(LEARNER_UI_REFRESH_EVENT, learned)
    window.addEventListener('focus', again)
    document.addEventListener('visibilitychange', seen)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener(LEARNER_UI_REFRESH_EVENT, learned)
      window.removeEventListener('focus', again)
      document.removeEventListener('visibilitychange', seen)
    }
  }, [watched])
  return { round, refresh }
}

/**
 * How far each learner is in each subject. It only reads what the server has saved, a few learners at a time. While it reads again, the
 * last answer stays: whoever comes back to the page sees a bar grow and no list that empties itself. `wish` is the course that the IDs
 * should have; with it the page says what is missing. While IDs are being set up their answers change, so all are read once more after that.
 */
export function useLearnerProgress(learnerIds: readonly string[], landscapeIds: readonly string[], wish?: CourseWish, isSettingUp = false) {
  const wanted = JSON.stringify([...new Set(learnerIds)].flatMap(learnerId => landscapeIds.map(landscapeId => [learnerId, landscapeId])))
  const { round: visits, refresh } = useReadAgain(learnerIds), course = useRef(wish)
  // Every reading has an object of its own, so that none is taken for an earlier one.
  const round = useMemo(() => ({ visits, isSettingUp, wanted }), [visits, isSettingUp, wanted])
  useEffect(() => { course.current = wish })
  const [results, setResults] = useState<{ round?: object; values: Readonly<Record<string, LearnerProgress>> }>({ values: {} })

  useEffect(() => {
    const visit = new AbortController()
    void inParallel(JSON.parse(round.wanted) as [string, string][], async ([learnerId, landscapeId]) => {
      if (visit.signal.aborted) return
      const progress = await readProgress(learnerId, landscapeId, course.current, visit.signal)
      if (!visit.signal.aborted) setResults(before => ({ ...before, values: { ...before.values, [progressKey(learnerId, landscapeId)]: progress } }))
    }).then(() => { if (!visit.signal.aborted) setResults(before => ({ ...before, round })) })
    return () => visit.abort()
  }, [round])

  return { progress: results.values, loading: results.round !== round, refresh, round }
}
