import { useEffect, useState } from 'react'
import type { ResourceLink } from '../../landscapeTypes'
import { goalMapPicture } from '../../utils/goalMapPicture'

export interface NextStep {
  /** The name of the stored curriculum. */
  curriculum?: string
  /** The goal at which the coach goes on, with its picture. */
  goal?: { title: string; picture?: string }
}

/** What the learning state says about the next step. It is asked once per `course`, as soon as the learner can start. */
export function useNextStep(skillpilotId: string, course: string | null): NextStep {
  const key = course && `${skillpilotId} ${course}`
  const [known, setKnown] = useState<{ key: string; next: NextStep }>()
  useEffect(() => {
    if (!key) return
    const controller = new AbortController()
    const apiBase = (import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/u, '')
    fetch(`${apiBase}/api/ui/learners/${skillpilotId}/state`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then((state: { curriculum?: { title?: string }; activeGoal?: { title?: string; resourceLinks?: ResourceLink[] } | null } | null) => {
        if (!state || controller.signal.aborted) return
        const { title, resourceLinks } = state.activeGoal ?? {}
        setKnown({ key, next: { curriculum: state.curriculum?.title, goal: title ? { title, picture: goalMapPicture(resourceLinks, 'de') } : undefined } })
      })
      // The next step is an extra. The start works without it.
      .catch(() => undefined)
    return () => controller.abort()
  }, [key, skillpilotId])
  return known && known.key === key ? known.next : {}
}
