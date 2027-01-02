import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/** A page opened by a link begins at its top, or at the place its address names. An answer opens there. */
export const useNamedPlace = () => {
  const { hash, key } = useLocation(), way = useNavigationType()
  useLayoutEffect(() => {
    const place = document.getElementById(hash.slice(1))
    if (!place) {
      if (way !== 'POP') window.scrollTo(0, 0)
      return
    }
    if (place instanceof HTMLDetailsElement) {
      place.open = true
      place.querySelector('summary')?.focus({ preventScroll: true })
    }
    place.scrollIntoView()
  }, [hash, key, way])
}
