import { matchPath } from 'react-router-dom'

import { publicVideoRoutes } from '../config/publicVideos'

/**
 * The one table behind the back link at the top left of every page.
 *
 * A back link names its destination ("← Startseite", "← Häufige Fragen") and
 * leads to the parent page of the table, never through the browser history,
 * so it also works after a deep link or in a new tab. Only the origins listed
 * in BACK_ORIGINS replace the parent: a page they open in the same tab
 * receives router state with their exact address and leads back there.
 */

export type BackLinkLanguage = 'de' | 'en'

export interface BackDestination {
  /** Address of the destination; a page may name a more exact one (an anchor, a class). */
  path: string
  /** One name per destination and language. */
  label: Readonly<Record<BackLinkLanguage, string>>
}

export const BACK_DESTINATIONS = {
  home: { path: '/', label: { de: 'Startseite', en: 'Home' } },
  faq: { path: '/faq', label: { de: 'Häufige Fragen', en: 'FAQ' } },
  stats: { path: '/stats', label: { de: 'Statistik', en: 'Statistics' } },
  workbench: { path: '/workbench', label: { de: 'Workbench', en: 'Workbench' } },
  goalBook: { path: '/lernzielbuch', label: { de: 'Lernzielbuch', en: 'Learning goal book' } },
  allBooks: { path: '/lernzielbuch', label: { de: 'Alle Bücher', en: 'All books' } },
  allClasses: { path: '/trainer', label: { de: 'Alle Kurse', en: 'All courses' } },
  cockpit: { path: '/learner', label: { de: 'Cockpit', en: 'Cockpit' } },
  course: { path: '/trainer', label: { de: 'Kurs', en: 'Course' } },
} as const satisfies Record<string, BackDestination>

export type BackDestinationKey = keyof typeof BACK_DESTINATIONS

/**
 * The fixed list of origins. Nothing else counts as an origin: every other
 * way into a page leads back to its parent.
 */
export const BACK_ORIGINS = {
  // The Cockpit, signed in or looking around without signing in.
  cockpit: { destination: 'cockpit', pathPatterns: ['/learner/:goalId?', '/explorer/:goalId?'] },
  // A page of a teacher's course, such as its plan (`/trainer?view=plan`).
  trainerCoursePlan: { destination: 'course', pathPatterns: ['/trainer/:goalId?'] },
} as const satisfies Record<string, { destination: BackDestinationKey; pathPatterns: readonly string[] }>

export type BackOrigin = keyof typeof BACK_ORIGINS

export interface BackLinkPage {
  route: string
  parent: BackDestinationKey
  /** Origins whose router state this page accepts. */
  origins?: readonly BackOrigin[]
  note?: string
}

const WORKBENCH_TOOLS = [
  '/flashcard-editor',
  '/graph-editor',
  '/canonical-cluster-editor',
  '/composition-view-editor',
  '/semantic-atomicity-review',
  '/goal-visualization-qa',
  '/quality-dashboard',
  '/curriculum-mapping-workbench',
] as const

/** Every page with a back link and its parent. */
export const BACK_LINK_PAGES: readonly BackLinkPage[] = [
  { route: '/faq', parent: 'home' },
  { route: '/faq/coach-setup', parent: 'faq' },
  { route: '/plugins', parent: 'home' },
  { route: '/legal', parent: 'home' },
  { route: '/privacy', parent: 'home' },
  { route: '/imprint', parent: 'home' },
  { route: '/curricula', parent: 'home' },
  { route: '/quickstart/:lang?', parent: 'home' },
  { route: '/whitepaper/:lang?', parent: 'home' },
  ...publicVideoRoutes.map((route): BackLinkPage => ({ route: `${route}/:lang?`, parent: 'home' })),
  { route: '/weg/:name', parent: 'home', note: 'The whole path to a goal, opened by a sent link. A learner signed in to this browser goes back to the Cockpit.' },
  { route: '/path/:name', parent: 'home', note: 'The same page in English.' },
  {
    route: '/lernzielbuch',
    parent: 'home',
    origins: ['cockpit', 'trainerCoursePlan'],
    note: 'The shelf leads home; an open book of a school subject leads to "Alle Bücher".',
  },
  {
    route: '/lernziel-feedback',
    parent: 'goalBook',
    origins: ['cockpit'],
    note: 'Feedback on a goal leads to that goal in its book; general feedback leads home.',
  },
  { route: '/stats', parent: 'home' },
  { route: '/successes', parent: 'stats' },
  { route: '/users', parent: 'stats' },
  { route: '/workbench', parent: 'home' },
  ...WORKBENCH_TOOLS.map((route): BackLinkPage => ({ route, parent: 'workbench' })),
  {
    route: '/trainer/:goalId?',
    parent: 'home',
    note: 'The list of courses leads home; an open course leads to "Alle Kurse".',
  },
  {
    route: '/explorer/:goalId?',
    parent: 'home',
    origins: ['trainerCoursePlan'],
    note: 'Looking around without signing in: the link stands at the top of the outline, as in the Cockpit. A teacher goes back to the course.',
  },
]

/** Pages without a back link. */
export const PAGES_WITHOUT_BACK_LINK: readonly { route: string; reason: string }[] = [
  { route: '/', reason: 'The home page itself.' },
  {
    route: '/learner/:goalId?',
    reason: 'The Cockpit: "← Startseite" stands at the top of its outline, "Abmelden" is a button of its own.',
  },
  { route: '/start/*', reason: 'Campaign start pages are entry pages.' },
  { route: '/review/:caseId?', reason: 'The reviewer portal is a closed entry of its own.' },
]

const matches = (pattern: string, pathname: string) => matchPath({ path: pattern, end: true }, pathname) !== null

export const backLinkPageFor = (pathname: string): BackLinkPage | undefined => (
  BACK_LINK_PAGES.find((page) => matches(page.route, pathname))
)

/** The table entry of a route as the table writes it, such as '/lernzielbuch'. */
export const backLinkPageByRoute = (route: string): BackLinkPage | undefined => (
  BACK_LINK_PAGES.find((page) => page.route === route)
)

export const backDestinationLabel = (destination: BackDestinationKey, language: string): string => (
  BACK_DESTINATIONS[destination].label[language === 'en' ? 'en' : 'de']
)

export interface BackOriginState {
  backOrigin: BackOrigin
  returnTo: string
}

const MAX_RETURN_ADDRESS_LENGTH = 2048

/** An address inside this application that one of the origin's own pages has. */
const isOriginAddress = (origin: BackOrigin, address: string): boolean => {
  if (typeof address !== 'string' || address.length > MAX_RETURN_ADDRESS_LENGTH) return false
  if (!address.startsWith('/') || address.startsWith('//') || /[\\\s]/u.test(address)) return false
  let url: URL
  try {
    url = new URL(address, 'https://skillpilot.invalid')
  } catch {
    return false
  }
  if (url.origin !== 'https://skillpilot.invalid') return false
  return BACK_ORIGINS[origin].pathPatterns.some((pattern) => matches(pattern, url.pathname))
}

/** The router state an origin passes when it opens a page in the same tab. */
export const backOriginState = (
  origin: BackOrigin,
  location: { pathname: string; search?: string },
): BackOriginState | undefined => {
  const returnTo = `${location.pathname}${location.search ?? ''}`
  return isOriginAddress(origin, returnTo) ? { backOrigin: origin, returnTo } : undefined
}

/** Reads router state strictly: exactly an origin of the list and its own address. */
export const readBackOriginState = (value: unknown): BackOriginState | null => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null
  const candidate = value as Record<string, unknown>
  const keys = Object.keys(candidate).sort()
  if (keys.length !== 2 || keys[0] !== 'backOrigin' || keys[1] !== 'returnTo') return null
  const { backOrigin, returnTo } = candidate
  if (typeof backOrigin !== 'string' || !Object.hasOwn(BACK_ORIGINS, backOrigin)) return null
  if (typeof returnTo !== 'string' || !isOriginAddress(backOrigin as BackOrigin, returnTo)) return null
  return { backOrigin: backOrigin as BackOrigin, returnTo }
}

/** The origin a page accepts, or null; every other state counts as no origin. */
export const acceptedBackOrigin = (
  value: unknown,
  accepted: readonly BackOrigin[] | undefined,
): BackOriginState | null => {
  const state = readBackOriginState(value)
  return state && accepted?.includes(state.backOrigin) ? state : null
}
