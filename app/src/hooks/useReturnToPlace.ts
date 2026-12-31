import { useLayoutEffect } from 'react'

/**
 * The idea comics are pages of their own. The way back from them loads the application anew, and the browser looks for the
 * old place before the page is drawn. So a link to the comics writes its place into the address, and the page returns there.
 */
export const rememberPlace = (id: string) => window.history.replaceState(window.history.state, '', `#${id}`)

/** Goes to the place the address names, as soon as the page is `drawn`. */
export const useReturnToPlace = (drawn = true) => useLayoutEffect(() => {
  if (drawn) document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
}, [drawn])
