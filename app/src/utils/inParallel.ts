/**
 * Works through a list with a few calls at a time. A course may have thirty learners, and the server has more to do than this one.
 * After a failure nothing new begins. The error is reported when the calls on their way have ended, so nothing changes after it.
 */
export async function inParallel<T>(items: readonly T[], work: (item: T) => Promise<void>, workers = 4): Promise<void> {
  let next = 0
  const ended = await Promise.allSettled(Array.from({ length: Math.min(workers, items.length) }, async () => {
    try {
      while (next < items.length) await work(items[next++])
    } catch (error) {
      next = items.length
      throw error
    }
  }))
  const failed = ended.find(({ status }) => status === 'rejected') as PromiseRejectedResult | undefined
  if (failed) throw failed.reason
}
