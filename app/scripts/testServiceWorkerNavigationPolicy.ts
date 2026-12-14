import assert from 'node:assert/strict'

import {
  serviceWorkerInjectRegister,
  serviceWorkerLifecyclePolicy,
  serviceWorkerRegisterType,
} from '../serviceWorkerLifecyclePolicy'
import {
  serviceWorkerNavigationFallbackDenylist,
  serviceWorkerPrecacheGlobIgnores,
} from '../serviceWorkerNavigationPolicy'

const isDenied = (urlPath: string) =>
  serviceWorkerNavigationFallbackDenylist.some(pattern => pattern.test(urlPath))

const networkOnlyNavigations = [
  '/.well-known/oauth-protected-resource',
  '/.well-known/oauth-authorization-server/api/openai/v1',
  '/api/openai/v1/oauth2/authorize',
  '/api/openai/v1/oauth2/token',
  '/internal/openai/v1/mcp',
  '/api/ui/learners/example',
  '/review',
  '/review/P1',
  '/learner?l=example-focus',
  '/learner/example-goal',
  '/learner/example-goal?l=example-focus',
  '/quickstart',
  '/quickstart/de',
  '/quickstart/en',
  '/learning-map/de',
  '/learning-map/en',
  '/presentation',
  '/presentation/de',
  '/presentation/en',
  '/coaching',
  '/coaching/de',
  '/coaching/en',
  '/whitepaper',
  '/whitepaper/de',
  '/whitepaper/en',
  '/comics',
  '/comics/de',
  '/comics?via=qr',
  '/comics/linear-algebra/u1',
  '/comics/linear-algebra/u1/row-picture',
  '/comics/linear-algebra/u1/row-picture/en?via=qr',
  '/comics/linear-algebra/u1/no-such-comic',
  '/privacy',
  '/privacy?lang=en',
  '/privacy/',
  '/privacy/index.html',
  '/privacy/index.html?lang=en',
  '/api/public/openai/review/skillpilot-coach-v1/1.0.0/example.mp4',
  '/api/public/quickstart/videos/skillpilot-coach-v1/1.0.0/de/example.mp4',
  '/plugins/gemini/skillpilot-coach-v1-0.1.0.zip',
  '/plugins/gemini/skillpilot-coach-v1-0.1.0.zip?download=1',
]

for (const urlPath of networkOnlyNavigations) {
  assert.equal(
    isDenied(urlPath),
    true,
    `${urlPath} must always load through the network instead of a cached SPA shell`,
  )
}

const applicationNavigations = [
  '/',
  '/explorer',
  '/plugins',
  '/plugins/gemini',
  '/privacy/archive',
  '/comicsandmore',
]

for (const urlPath of applicationNavigations) {
  assert.equal(
    isDenied(urlPath),
    false,
    `${urlPath} must remain eligible for the SPA navigation fallback`,
  )
}

assert.equal(
  serviceWorkerRegisterType,
  'prompt',
  'a new service worker must wait until all clients using the old version are closed',
)
assert.equal(
  serviceWorkerInjectRegister,
  false,
  'the application entry point must own the only service-worker registration',
)
assert.equal(
  serviceWorkerLifecyclePolicy.skipWaiting,
  false,
  'a new service worker must not activate while an old frontend is open',
)
assert.equal(
  serviceWorkerLifecyclePolicy.clientsClaim,
  false,
  'a new service worker must not take over an existing frontend mid-session',
)
assert.equal(
  serviceWorkerLifecyclePolicy.cleanupOutdatedCaches,
  true,
  'old precaches are cleaned only after a coherent worker activation',
)

assert.ok(
  serviceWorkerPrecacheGlobIgnores.includes('lernzielbuch/**'),
  'large learning-goal publications must stay outside the application-shell precache',
)
assert.ok(
  serviceWorkerPrecacheGlobIgnores.includes('comics/**'),
  'comic pages, images and printable sheets must stay outside the application-shell precache',
)

assert.ok(serviceWorkerPrecacheGlobIgnores.includes('assets/LearnerGoalNavigationMap-*.{js,css}'),
  'optional native map chunks must not download through the shell precache')
assert.ok(serviceWorkerPrecacheGlobIgnores.includes('assets/elk-worker*.{js,css}'),
  'ELK worker, URL wrapper and generated CSS must stay outside shell precaching')

console.log('Service-worker navigation and silent lifecycle policy passed.')
