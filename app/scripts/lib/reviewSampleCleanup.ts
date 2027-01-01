import { setTimeout as wait } from 'node:timers/promises'

// Keep the sample in reviewSamples' storage until a fresh GET confirms removal.
// Only retry the test profile DELETE. Never replay a launch, creation or coach call.
export function withVerifiedSampleDeletion(
  request: typeof fetch,
  delays: readonly number[] = [2, 5, 10, 20, 30, 45, 60, 60, 60],
): typeof fetch {
  return async (input, init) => {
    if (init?.method !== 'DELETE') return request(input, init)
    if (typeof input !== 'string' || !/^\/api\/ui\/learners\/[a-f0-9-]{36}$/i.test(input)) {
      throw new Error('Unexpected sample deletion path')
    }

    let confirmed: Response | undefined
    for (const seconds of [0, ...delays]) {
      if (seconds) await wait(seconds * 1000)
      try {
        if (!confirmed) {
          const response = await request(input, init)
          if (response.status === 204 || response.status === 404) confirmed = response
          else if (response.status >= 500 || response.status === 429) continue
          else return response
        }
        const check = await request(input, { cache: 'no-store', redirect: 'error' })
        if (check.status === 404) return confirmed
      } catch {
        // A restart can interrupt either request. Retain the same sample and retry.
      }
    }
    throw new Error('Could not verify sample deletion')
  }
}
