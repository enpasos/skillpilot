import { useEffect, useState } from 'react'
import { requestKeptCurricula, type KeptCurriculum } from '../../utils/personalCurriculumEditorApi'

/** As long as this the first page waits for the answer. Then it goes on without. */
const PATIENCE = 4_000
/** When a call fails it is made again, each time a little later. */
const AGAIN = [1_000, 4_000, 15_000]

interface Known {
  key: string
  kept?: readonly KeptCurriculum[]
  /** All that were named on this page, also the one that has just been selected. */
  named: Readonly<Record<string, KeptCurriculum>>
}

/**
 * The curricula that the learner has set up besides the selected one. They are asked for again when another one is selected.
 * `kept` is undefined as long as the server has not named them. An answer that comes late still counts.
 */
export function useKeptCurricula(skillpilotId: string, selectedId: string) {
  const key = skillpilotId && `${skillpilotId} ${selectedId}`
  const [known, setKnown] = useState<Known>({ key: '', named: {} })
  useEffect(() => {
    if (!key) return
    const controller = new AbortController(), timers: number[] = []
    const ask = (again: readonly number[]) => {
      requestKeptCurricula(skillpilotId, { signal: controller.signal }).then(kept => {
        if (!controller.signal.aborted) setKnown(({ named }) => ({ key, kept, named: { ...named, ...Object.fromEntries(kept.map(course => [course.curriculumId, course])) } }))
      }).catch(() => {
        if (!controller.signal.aborted && again.length) timers.push(window.setTimeout(() => ask(again.slice(1)), again[0]))
      })
    }
    timers.push(window.setTimeout(() => setKnown(before => before.key === key ? before : { key, named: before.named }), PATIENCE))
    ask(AGAIN)
    return () => {
      controller.abort()
      timers.forEach(timer => window.clearTimeout(timer))
    }
  }, [key, skillpilotId])
  // Only the first answer about a learner is waited for. Whoever has just changed the curriculum keeps the page and what is chosen on it.
  return { kept: key && known.key === key ? known.kept : undefined, waiting: !!key && !known.key.startsWith(`${skillpilotId} `), named: known.named }
}
