import { useEffect, useState } from 'react'
import type { GoalPathData } from './goalPath'

type Language = 'de' | 'en'

/** The package-consumer edition has no learning map without signing in and therefore no paths of its own. */
export const GOAL_PATHS_AVAILABLE = import.meta.env?.MODE !== 'package-consumer'

/** The address names the language of the page. */
const PREFIXES: Readonly<Record<Language, string>> = { de: '/weg/', en: '/path/' }

/** `/weg/induktionsgesetz-eb1ea150`: only the last eight characters say which goal it is. */
export function goalPathRoute(pathname: string): { name: string; language: Language } | null {
  if (!GOAL_PATHS_AVAILABLE) return null
  const match = /^\/(weg|path)\/([^/]+)\/*$/u.exec(pathname)
  return match && { name: match[2], language: match[1] === 'path' ? 'en' : 'de' }
}

/** The third group has five characters in some goals of Politics and Economics. Some card decks have a name instead of a UUID. */
const GOAL_UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4,5}-){3}[0-9a-f]{12}$/u

/** A short address of a goal's path; the page replaces it by the full one. An ID that is no UUID has no short form. */
export const goalPathAddress = (goalId: string, language: Language) => `${PREFIXES[language]}${GOAL_UUID.test(goalId) ? goalId.slice(0, 8) : goalId}`

/** An address and a goal ID name the same path by the same eight characters. */
const pathKey = (name: string, language: Language) => `${language} ${GOAL_UUID.test(name) ? name.slice(0, 8) : name.slice(-8)}`

const loaded = new Map<string, Promise<GoalPathData | null>>()

/** The path of a goal, `null` where there is none. A failed request is not kept, so that the next look asks again. */
export function loadGoalPath(name: string, language: Language): Promise<GoalPathData | null> {
  const key = pathKey(name, language), known = loaded.get(key)
  if (known) return known
  const apiBase = (import.meta.env?.VITE_API_BASE ?? '').replace(/\/+$/, '')
  const request = fetch(`${apiBase}/api/ui/goal-paths/${encodeURIComponent(name)}?lang=${language}`).then(async response => {
    if (response.status === 204 || response.status === 404) return null
    if (!response.ok) throw new Error(`Goal path unavailable (${response.status})`)
    return await response.json() as GoalPathData
  })
  loaded.set(key, request)
  request.catch(() => loaded.delete(key))
  return request
}

export type GoalPathLoad = { status: 'loading' } | { status: 'ready'; path: GoalPathData | null } | { status: 'failed' }

export function useGoalPath(name: string | null, language: Language, attempt = 0): GoalPathLoad {
  const key = `${pathKey(name ?? '', language)} ${attempt}`
  const [answer, setAnswer] = useState<{ key: string; load: GoalPathLoad } | null>(null)
  useEffect(() => {
    if (!name) return
    let current = true
    loadGoalPath(name, language).then(path => { if (current) setAnswer({ key, load: { status: 'ready', path } }) },
      () => { if (current) setAnswer({ key, load: { status: 'failed' } }) })
    return () => { current = false }
    // The short and the full address share a key: the page rewrites its address without loading again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return answer?.key === key ? answer.load : { status: 'loading' }
}
