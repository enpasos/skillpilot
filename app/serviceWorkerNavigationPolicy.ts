/**
 * Browser navigations to machine endpoints, learner cockpits, and public
 * documents that can change independently of an open app shell must always
 * reach the network.
 *
 * Workbox otherwise serves the cached SPA shell for navigation requests. That
 * would turn OAuth, MCP, and discovery endpoints into React routes whenever an
 * installed SkillPilot service worker controls the browser tab. For learner
 * routes it would also keep a newly opened cockpit on an outdated frontend
 * while another tab still uses the previous application version.
 */
export const serviceWorkerNavigationFallbackDenylist = [
  /^\/\.well-known(?:\/|$)/,
  /^\/api(?:\/|$)/,
  /^\/internal(?:\/|$)/,
  /^\/learner(?:\/|\?|$)/,
  /^\/review(?:\/|\?|$)/,
  /^\/quickstart(?:\/|\?|$)/,
  /^\/learning-map(?:\/|\?|$)/,
  /^\/coaching(?:\/|\?|$)/,
  /^\/presentation(?:\/|\?|$)/,
  /^\/whitepaper(?:\/|\?|$)/,
  // The idea comics are complete static pages; the application shell has no route for them.
  /^\/comics(?:\/|\?|$)/,
  /^\/privacy(?:\/index\.html|\/)?(?:\?|$)/,
  /^\/.*\.pdf$/,
  /^\/.*\.mp4$/,
  /^\/plugins\/gemini\/[^/?]+\.zip(?:\?|$)/,
  /^\/openai\/custom-gpt-action-regression(?:\/|$)/,
  /^\/claude\/mcp-regression(?:\/|$)/,
  /^\/curricula\?auth_success/,
  /^\/oauth2/,
  /^\/login/,
  /^\/robots\.txt$/,
  /^\/sitemap\.xml$/,
]

/**
 * Large, immutable publication downloads stay network-only. In particular,
 * learning-goal PDFs are tens of megabytes and must not enter the application
 * shell precache or its 5 MB per-file budget.
 */
export const serviceWorkerPrecacheGlobIgnores = [
  '**/version.json',
  'comics/**',
  'lernzielbuch/**',
  // The optional cockpit map and its layout worker load only after switching
  // navigation modes. Precaching would otherwise fetch them on classic startup.
  'assets/LearnerGoalNavigationMap-*.{js,css}',
  'assets/elk-worker*.{js,css}',
] as const
