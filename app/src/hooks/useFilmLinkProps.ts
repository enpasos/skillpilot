import { useSyncExternalStore } from 'react'
import type { LabelLanguage } from '../utils/filterLabels'
import { getPublicLandingCopy } from '../utils/publicLandingCopy'

const desktopFilmQuery = '(min-width: 1024px) and (hover: hover) and (pointer: fine)'

function subscribeToDesktopFilmQuery(onChange: () => void) {
  const media = window.matchMedia(desktopFilmQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

const matchesDesktopFilmQuery = () => window.matchMedia(desktopFilmQuery).matches

export function useFilmLinkProps(language: LabelLanguage) {
  const desktop = useSyncExternalStore(subscribeToDesktopFilmQuery, matchesDesktopFilmQuery, () => false)
  const notice = getPublicLandingCopy(language).opensInNewTab
  return desktop ? { target: '_blank', rel: 'noopener', title: notice, 'aria-description': notice } : {}
}
