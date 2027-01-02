import { useCallback, useEffect, useRef, useState } from 'react'
import type { ClassSession } from '../../trainerTypes'
import type { CourseWish } from '../../utils/courseWish'
import { inParallel } from '../../utils/inParallel'
import { setUpLearner, type SetupChange, type SetupResult } from '../../utils/trainerCourse'
import { loadOpenSetups, storeOpenSetup } from '../../utils/trainerStorage'

export type LearnerSetup = 'running' | 'failed' | SetupResult
/** A call can fail once, for example while another tab sets up the same ID. After this time it is tried again. */
const AGAIN_AFTER = 1000

/** Two tabs of this browser can hold the same course. Only one of them works on an ID at a time; the other one then finds nothing left to do. */
const alone = async (id: string, work: () => Promise<void>) => { await (navigator.locks ? navigator.locks.request(`skillpilot-trainer-setup-${id}`, work) : work()) }

const idsOf = (courses: readonly ClassSession[]) => new Set(courses.flatMap(({ students }) => students.map(({ id }) => id)))

/**
 * Sets up SkillPilot IDs while the teacher goes on, also to another page of SkillPilot, so nobody has to wait for thirty IDs. What is left
 * to do stays in this browser and goes on by itself when the page is loaded again.
 */
export function useLearnerSetups(courses: readonly ClassSession[]) {
  const [left] = useState(() => loadOpenSetups().filter(([id]) => idsOf(courses).has(id)))
  const [setups, setSetups] = useState<Readonly<Record<string, LearnerSetup>>>(() => Object.fromEntries(left.map(([id]) => [id, 'running'])))
  const turns = useRef(new Map<string, Promise<unknown>>())
  /** What an ID still has to get, one change after the other. What has failed stays at the front until it is done. */
  const waiting = useRef(new Map<string, SetupChange[]>(left))

  const run = useCallback((ids: readonly string[]) => void inParallel(ids, async id => {
    // Two changes of one course follow each other. Otherwise their answers would mix.
    const turn = (turns.current.get(id) ?? Promise.resolve()).then(() => alone(id, async () => {
      const changes = waiting.current.get(id) ?? [], keep = () => storeOpenSetup(id, waiting.current.get(id))
      const goOn = async () => {
        let result: LearnerSetup | undefined
        for (; changes.length; changes.shift(), keep()) result = await setUpLearner(id, changes[0], rest => { changes[0] = rest; keep() })
        return result
      }
      const result = await goOn().catch(() => new Promise(resolve => setTimeout(resolve, AGAIN_AFTER)).then(goOn)).catch((error: unknown) => {
        console.warn('Could not set up a SkillPilot ID', error)
        return 'failed' as const
      })
      if (result) setSetups(all => ({ ...all, [id]: result }))
    }))
    turns.current.set(id, turn)
    await turn
  }), [])
  useEffect(() => { run([...waiting.current.keys()]) }, [run])
  // Who has left the course gets nothing more, and nothing about this ID stays here.
  useEffect(() => {
    const known = idsOf(courses)
    for (const [id] of loadOpenSetups()) if (!known.has(id)) {
      waiting.current.delete(id)
      storeOpenSetup(id)
    }
  }, [courses])

  /** Without `before` it is a first setup or another try. */
  const setUp = useCallback((ids: readonly string[], wish: CourseWish, before?: CourseWish) => {
    for (const id of ids) {
      const changes = waiting.current.get(id) ?? []
      if (before || !changes.length) changes.push({ wish, before })
      waiting.current.set(id, changes)
      storeOpenSetup(id, changes)
    }
    setSetups(all => ({ ...all, ...Object.fromEntries(ids.map(id => [id, 'running'])) }))
    run(ids)
  }, [run])
  return { setups, setUp }
}
