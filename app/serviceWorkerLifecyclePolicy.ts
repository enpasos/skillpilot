/**
 * Keep one browser tab on one coherent frontend version.
 *
 * Immediate takeover can replace the active worker between serving index.html
 * and loading its hashed CSS/JS files. The new worker then no longer knows the
 * previous asset URLs and the page can render without styles. A new worker
 * therefore waits until the old clients are closed before it activates and
 * cleans the previous precache.
 *
 * One exception, once per browser: `sw-one-time-takeover.js` (below).
 */
export const serviceWorkerRegisterType = 'prompt' as const

// Registration is owned once by the application entry point through
// `virtual:pwa-register`. Injecting an additional registration script would
// create a second, uncoordinated service-worker lifecycle.
export const serviceWorkerInjectRegister = false as const

export const serviceWorkerLifecyclePolicy = Object.freeze({
  cleanupOutdatedCaches: true,
  clientsClaim: false,
  skipWaiting: false,
})

/**
 * Scripts the generated worker imports. They lie beside this file, and
 * `serviceWorkerImportScriptsPlugin.ts` writes them into every build.
 *
 * `sw-one-time-takeover.js` replaces a worker built before the navigation
 * allowlist without waiting and reloads the open windows, so that none of them keeps an
 * incoherent version. Such a worker answers addresses the server owns with its
 * stored shell (see `serviceWorkerNavigationPolicy.ts`), and on a phone its
 * tabs may stay open for weeks. The script recognises a worker that already
 * follows the allowlist by a mark in Cache Storage and then does nothing.
 */
export const serviceWorkerImportScripts = ['sw-one-time-takeover.js'] as const

/**
 * Names the takeover script and its tests share. They never change: a browser
 * that does not find the mark takes over once more and reloads its windows.
 */
export const serviceWorkerTakeoverMarks = Object.freeze({
  cache: 'skillpilot-navigation-policy',
  allowlist: '/__skillpilot/navigation-allowlist',
  pending: '/__skillpilot/navigation-allowlist-takeover',
})
