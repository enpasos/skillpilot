import { useState } from 'react'
import { useLocation } from 'react-router-dom'

import { acceptedBackOrigin, type BackOrigin, type BackOriginState } from '../utils/backNavigation'

const sameOrigin = (left: BackOriginState | null, right: BackOriginState | null) => (
  left?.backOrigin === right?.backOrigin && left?.returnTo === right?.returnTo
)

/**
 * The listed origin that opened this page, if the page accepts it. It stays
 * while the page is shown: a jump to an anchor on the page adds a history
 * entry without router state, and the way back must not change because of it.
 */
export const useBackOrigin = (accepted: readonly BackOrigin[] | undefined): BackOriginState | null => {
  const location = useLocation()
  const current = acceptedBackOrigin(location.state, accepted)
  const [remembered, setRemembered] = useState<BackOriginState | null>(current)
  if (current && !sameOrigin(current, remembered)) setRemembered(current)
  return current ?? remembered
}
