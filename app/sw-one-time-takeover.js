// SkillPilot service worker: one takeover from a worker without the navigation allowlist.
// Imported by the generated worker (app/serviceWorkerLifecyclePolicy.ts) and written into the
// build by app/serviceWorkerImportScriptsPlugin.ts. Written by hand.
//
// A worker built before the allowlist answers every address outside its own exclusion list with
// its stored application shell. It hides pages the server gained later (first seen with
// /comics), and it stays in charge until every SkillPilot tab is closed, which on a phone can
// take weeks.
//
// The first worker that carries the allowlist therefore does not wait: it takes over at once and
// reloads the open SkillPilot windows, so that each of them shows one coherent version. It leaves
// a mark in Cache Storage. A worker that finds the mark waits for the old tabs as before.
//
// Limits. The mark says that a worker with the allowlist was active once: after a rollback to a
// build without the allowlist the takeover does not repeat. A window is loaded anew at the
// address the browser reports for it. Chromium reports the address the application last set,
// other browsers may report the address the document was opened with.
(() => {
  const POLICY_CACHE = 'skillpilot-navigation-policy'
  const ALLOWLIST_MARK = '/__skillpilot/navigation-allowlist'
  const TAKEOVER_MARK = '/__skillpilot/navigation-allowlist-takeover'

  self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
      try {
        // No active worker: a first installation, nothing to take over.
        if (!self.registration.active) return
        const cache = await caches.open(POLICY_CACHE)
        if (await cache.match(ALLOWLIST_MARK)) return
        await cache.put(TAKEOVER_MARK, new Response('pending'))
        await self.skipWaiting()
      } catch (error) {
        // Without Cache Storage the worker installs and waits like every later one.
        console.warn('[service-worker] takeover check failed', error)
      }
    })())
  })

  self.addEventListener('activate', (event) => {
    const takeover = (async () => {
      try {
        const cache = await caches.open(POLICY_CACHE)
        const pending = Boolean(await cache.match(TAKEOVER_MARK))
        await cache.put(ALLOWLIST_MARK, new Response('active'))
        if (!pending) return []
        await cache.delete(TAKEOVER_MARK)
        await self.clients.claim()
        const windows = await self.clients.matchAll({ type: 'window' })
        return windows.filter((client) => client.frameType !== 'nested')
      } catch (error) {
        console.warn('[service-worker] takeover failed', error)
        return []
      }
    })()
    event.waitUntil(takeover)
    // The reloads are no part of the activation. A navigation waits until the worker is active,
    // so an activation that waited for a navigation would never end. A window whose address has
    // a fragment only jumps to it and keeps its version until its next navigation.
    takeover.then((windows) => {
      for (const client of windows) {
        // A browser without WindowClient.navigate keeps the window as it is.
        Promise.resolve().then(() => client.navigate(client.url)).catch(() => undefined)
      }
    })
  })
})()
