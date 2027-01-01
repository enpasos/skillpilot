/**
 * The stored application shell answers a browser navigation only where the
 * server answers with the shell as well (`SpaController`) and where an
 * outdated shell does no harm, and for the authoring pages below. Every other
 * address reaches the network.
 *
 * An installed worker therefore never hides a page the server gains later.
 * Workers built before the allowlist did the opposite: they answered every
 * address outside their own exclusion list, so a comic address showed the
 * cockpit of an outdated application until every tab had been closed.
 *
 * Addresses the server hands to the shell that stay network-only on purpose:
 * learner cockpits, the review entrance, quickstart, whitepaper and the video
 * pages, because a newly opened one must not run on an outdated frontend while
 * another tab keeps the previous worker alive; and the privacy notice, a
 * static document. Machine endpoints (OAuth, MCP, discovery, `/api`) are no
 * shell addresses at all.
 */
export const serviceWorkerShellSections = [
  'curricula',
  'directory',
  'explorer',
  'faq',
  'halloffame',
  'imprint',
  'legal',
  'mobi',
  'plugins',
  'start',
  'statistics',
  'stats',
  'successes',
  'trainer',
  'users',
] as const

/**
 * Shell addresses with nothing below them: the folder of the same name holds
 * published files, which always come from the network.
 */
export const serviceWorkerShellPages = ['lernzielbuch', 'lernziel-feedback'] as const

/**
 * The authoring pages of the repository build (`REPOSITORY_AUTHORING_PATHS` in
 * `src/App.tsx`, without `/users`, which is a section above). The server hands
 * none of them to the application, so a direct entry works only in a browser
 * with an installed worker. People who work with these pages rely on that; it
 * stays as it was.
 */
export const serviceWorkerAuthoringPages = [
  'workbench',
  'flashcard-editor',
  'graph-editor',
  'canonical-cluster-editor',
  'composition-view-editor',
  'semantic-atomicity-review',
  'goal-visualization-qa',
  'quality-dashboard',
  'curriculum-mapping-workbench',
] as const

export const serviceWorkerNavigationFallbackAllowlist = [
  /^\/(?:\?|$)/,
  new RegExp(`^/(?:${serviceWorkerShellSections.join('|')})(?:/|\\?|$)`),
  new RegExp(`^/(?:${[...serviceWorkerShellPages, ...serviceWorkerAuthoringPages].join('|')})(?:\\?|$)`),
]

/** Exceptions inside the allowed sections: downloads and the return from the sign-in. */
export const serviceWorkerNavigationFallbackDenylist = [
  /^\/.*\.pdf$/,
  /^\/.*\.mp4$/,
  /^\/plugins\/gemini\/[^/?]+\.zip(?:\?|$)/,
  /^\/curricula\?auth_success/,
]

/** Workbox's rule for a navigation: no exception matches and an allowed address does. */
export const serviceWorkerAnswersWithShell = (pathAndSearch: string) =>
  !serviceWorkerNavigationFallbackDenylist.some(pattern => pattern.test(pathAndSearch))
  && serviceWorkerNavigationFallbackAllowlist.some(pattern => pattern.test(pathAndSearch))

/**
 * Large, immutable publication downloads stay network-only. In particular,
 * learning-goal PDFs are tens of megabytes and must not enter the application
 * shell precache or its 5 MB per-file budget.
 */
export const serviceWorkerPrecacheGlobIgnores = [
  '**/version.json',
  'comics/**',
  'lectures/**',
  'lernzielbuch/**',
  // The optional cockpit map and its layout worker load only after switching
  // navigation modes. Precaching would otherwise fetch them on classic startup.
  'assets/LearnerGoalNavigationMap-*.{js,css}',
  'assets/elk-worker*.{js,css}',
] as const
