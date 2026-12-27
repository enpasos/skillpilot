import { localizedVideoPaths } from '../config/publicVideos'
import { goalPathRoute } from './goalPathSource'

interface SessionSetupRouteContext {
  pathname: string
  hasActiveSession: boolean
  canRenderAnonymousExplorer: boolean
}

export const isRootRoute = (pathname: string) => pathname === '/'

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
