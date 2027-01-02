import { localizedVideoPaths } from '../config/publicVideos'
import { goalPathRoute } from './goalPathSource'

interface SessionSetupRouteContext {
  pathname: string
  hasActiveSession: boolean
  canRenderAnonymousExplorer: boolean
}

export const isRootRoute = (pathname: string) => pathname === '/'

const isWithin = (pathname: string, area: string) => pathname === area || pathname.startsWith(`${area}/`)
export const isTrainerRoute = (pathname: string) => isWithin(pathname, '/trainer')

export type AppRole = 'learner' | 'trainer' | 'explorer'

/**
 * The address names the area, also in a browser where one person learns and teaches. So a link opens the area it names, and the
 * way back leads there again. The teacher area asks for the terms first, and the Cockpit needs the ID of a learner.
 */
export const roleAt = (
  pathname: string,
  role: AppRole | null,
  { termsAccepted, hasLearner }: { termsAccepted: () => boolean; hasLearner: () => boolean },
): AppRole | null => {
  if (role !== 'trainer' && isTrainerRoute(pathname)) return termsAccepted() ? 'trainer' : null
  if (role !== 'learner' && isWithin(pathname, '/learner') && hasLearner()) return 'learner'
  return role
}

const CORELESS_PUBLIC_PATHS = new Set([
  '/betreuung',
  '/lernzielbuch',
  '/lernziel-feedback',
  '/plugins',
  ...localizedVideoPaths().keys(),
])

const isCorelessPublicPath = (pathname: string) => {
  const normalized = pathname.replace(/\/+$/u, '')
  return CORELESS_PUBLIC_PATHS.has(normalized) || goalPathRoute(normalized) !== null
}

export const shouldRunApplicationCore = (pathname: string) => (
  !isRootRoute(pathname) && !isCorelessPublicPath(pathname)
)

export const shouldSyncRouteStateToUrl = shouldRunApplicationCore

export const shouldRenderSessionSetup = ({
  pathname,
  hasActiveSession,
  canRenderAnonymousExplorer,
}: SessionSetupRouteContext) => (
  isRootRoute(pathname) || (!hasActiveSession && !canRenderAnonymousExplorer)
)
