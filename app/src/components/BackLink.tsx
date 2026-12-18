import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, type To } from 'react-router-dom'

import { useLanguage } from '../contexts/LanguageContext'
import { useBackOrigin } from '../hooks/useBackOrigin'
import {
  BACK_DESTINATIONS,
  BACK_ORIGINS,
  backDestinationLabel,
  backLinkPageByRoute,
  backLinkPageFor,
  type BackDestinationKey,
} from '../utils/backNavigation'

const BACK_LINK_CLASS_NAME = '-ml-1.5 inline-flex min-h-11 items-center gap-2 rounded-md px-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500'

export interface BackLinkProps {
  /** The page's entry in the table; without it, the entry whose route matches the address. */
  route?: string
  /** Destination of the table; without it, the parent of the current page. */
  destination?: BackDestinationKey
  /** A more exact address of the destination, such as a goal in its book. */
  to?: To
  /** A destination that is a state of the page (the trainer's class list) acts instead of linking. */
  onClick?: () => void
  /** Replaces the standard look, for a surface with a style of its own (the film bar). */
  className?: string
  testId?: string
}

/** "← Name of the destination", always at the top left. See utils/backNavigation.ts. */
export const BackLink: React.FC<BackLinkProps> = ({
  route,
  destination,
  to,
  onClick,
  className = BACK_LINK_CLASS_NAME,
  testId,
}) => {
  const { language } = useLanguage()
  const location = useLocation()
  const page = route ? backLinkPageByRoute(route) : backLinkPageFor(location.pathname)
  const origin = useBackOrigin(page?.origins)
  const target: BackDestinationKey = origin
    ? BACK_ORIGINS[origin.backOrigin].destination
    : destination ?? page?.parent ?? 'home'
  const content = (
    <>
      <ArrowLeft size={18} aria-hidden="true" className="shrink-0" />
      <span>{backDestinationLabel(target, language)}</span>
    </>
  )

  if (onClick && !origin) {
    return (
      <button type="button" onClick={onClick} className={className} data-testid={testId}>
        {content}
      </button>
    )
  }
  return (
    <Link to={origin ? origin.returnTo : to ?? BACK_DESTINATIONS[target].path} className={className} data-testid={testId}>
      {content}
    </Link>
  )
}
