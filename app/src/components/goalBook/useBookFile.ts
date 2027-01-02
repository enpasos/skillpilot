import { useEffect, useState } from 'react'
import { knownBookFile, loadBookFile } from '../../utils/goalBook'

/** One file of a book. What was open before is there at once, so nothing flickers on the way back. */
export function useBookFile<T>(url: string | undefined) {
  const [state, setState] = useState<{ url?: string; failed?: boolean; round: number }>({ round: 0 })
  useEffect(() => {
    if (!url || knownBookFile(url)) return
    let here = true
    loadBookFile<T>(url).then(() => { if (here) setState(({ round }) => ({ url, round })) }, () => { if (here) setState(({ round }) => ({ url, failed: true, round })) })
    return () => { here = false }
  }, [url, state.round])
  return { value: knownBookFile<T>(url), failed: state.url === url && state.failed === true, retry: () => setState(({ round }) => ({ round: round + 1 })) }
}
