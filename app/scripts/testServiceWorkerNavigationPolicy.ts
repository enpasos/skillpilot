import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

import {
  serviceWorkerImportScripts,
  serviceWorkerInjectRegister,
  serviceWorkerLifecyclePolicy,
  serviceWorkerRegisterType,
  serviceWorkerTakeoverMarks,
} from '../serviceWorkerLifecyclePolicy'
import {
  serviceWorkerAnswersWithShell,
  serviceWorkerAuthoringPages,
  serviceWorkerPrecacheGlobIgnores,
  serviceWorkerShellPages,
  serviceWorkerShellSections,
} from '../serviceWorkerNavigationPolicy'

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
  '/lectures/planck',
  '/lectures/planck/de',
  '/lectures/planck/en',
  '/privacy',
  '/privacy?lang=en',
  '/privacy/',
  '/privacy/index.html',
  '/privacy/index.html?lang=en',
  '/api/public/openai/review/skillpilot-coach-v1/1.0.0/example.mp4',
  '/api/public/quickstart/videos/skillpilot-coach-v1/1.0.0/de/example.mp4',
  '/plugins/gemini/skillpilot-coach-v1-0.1.0.zip',
  '/plugins/gemini/skillpilot-coach-v1-0.1.0.zip?download=1',
  '/curricula?auth_success=1',
  '/oauth2/authorization/github',
  '/login/oauth2/code/github',
  '/robots.txt',
  '/sitemap.xml',
  '/lernzielbuch/mathematik-hessen.pdf',
  '/lernzielbuch/mathematik-hessen/index.html',
  // The application draws nothing below /privacy.
  '/privacy/archive',
  // The server has no such pages today. A page it gains tomorrow is its own from the first day.
  '/comicsandmore',
  '/some-page-of-tomorrow',
  '/some-page-of-tomorrow/de?via=qr',
  '/workbench/below',
  '/statsx',
  '/startsomething',
]

for (const urlPath of networkOnlyNavigations) {
  assert.equal(
    serviceWorkerAnswersWithShell(urlPath),
    false,
    `${urlPath} must always load through the network instead of a cached SPA shell`,
  )
}

const applicationNavigations = [
  '/',
  '/?source=pwa',
  '/curricula',
  '/curricula?l=example-landscape',
  '/explorer',
  '/explorer/example-goal?l=example-landscape',
  '/trainer?view=plan',
  '/faq/coach-setup',
  '/plugins',
  '/plugins/gemini',
  '/start/abi26-he-mathe-k1',
  '/users',
  '/stats',
  '/successes',
  '/imprint',
  '/legal',
  '/lernzielbuch',
  '/lernziel-feedback?book=example',
  '/workbench',
  '/quality-dashboard?subject=example',
]

for (const urlPath of applicationNavigations) {
  assert.equal(
    serviceWorkerAnswersWithShell(urlPath),
    true,
    `${urlPath} must remain eligible for the SPA navigation fallback`,
  )
}

// The worker answers with the shell only where the server does: every allowed section and page
// is one SpaController forwards to index.html.
const spaController = readFileSync(
  new URL('../../backend/src/main/java/com/skillpilot/backend/controller/SpaController.java', import.meta.url),
  'utf8',
)
const forwardMethod = spaController.indexOf('public String redirect()')
const forwardMapping = spaController.lastIndexOf('@RequestMapping(value = {', forwardMethod)
assert.ok(
  forwardMethod > 0 && forwardMapping > 0,
  'SpaController must list the addresses it forwards to the application shell',
)
const forwarded = new Set(Array.from(
  spaController.slice(forwardMapping, forwardMethod).matchAll(/"(\/[^"]*)"/gu),
  match => match[1],
))
for (const section of serviceWorkerShellSections) {
  assert.ok(
    forwarded.has(`/${section}`) && forwarded.has(`/${section}/**`),
    `the server must hand /${section} and everything below it to the application shell`,
  )
}
for (const page of serviceWorkerShellPages) {
  assert.ok(forwarded.has(`/${page}`), `the server must hand /${page} to the application shell`)
  assert.ok(!forwarded.has(`/${page}/**`), `/${page} has no shell address below it`)
}

// The one group the server does not hand out: the authoring pages the application draws.
const application = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const authoringList = /const REPOSITORY_AUTHORING_PATHS = \[([^\]]*)\]/u.exec(application)?.[1]
assert.ok(authoringList, 'App.tsx must list its authoring pages')
const authoringPaths = Array.from(authoringList.matchAll(/'(\/[^']*)'/gu), match => match[1])
assert.deepEqual(
  authoringPaths.filter(pagePath => !forwarded.has(pagePath)).sort(),
  serviceWorkerAuthoringPages.map(page => `/${page}`).sort(),
  'the authoring pages the server does not forward must be exactly the ones the worker answers',
)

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
assert.ok(
  serviceWorkerPrecacheGlobIgnores.includes('lectures/**'),
  'lecture pages, pictures and formula fonts must stay outside the application-shell precache',
)

assert.ok(serviceWorkerPrecacheGlobIgnores.includes('assets/LearnerGoalNavigationMap-*.{js,css}'),
  'optional native map chunks must not download through the shell precache')
assert.ok(serviceWorkerPrecacheGlobIgnores.includes('assets/elk-worker*.{js,css}'),
  'ELK worker, URL wrapper and generated CSS must stay outside shell precaching')

// The one takeover from a worker without the allowlist (sw-one-time-takeover.js).
assert.deepEqual([...serviceWorkerImportScripts], ['sw-one-time-takeover.js'])
const takeoverSource = readFileSync(new URL('../sw-one-time-takeover.js', import.meta.url), 'utf8')
for (const name of Object.values(serviceWorkerTakeoverMarks)) {
  assert.ok(takeoverSource.includes(`'${name}'`), `the takeover script must use the shared name ${name}`)
}

type FakeClient = { url: string; frameType: string; navigated: string[]; navigate: (url: string) => Promise<never> }

const runTakeoverWorker = async (state: { activeWorker: boolean; marked: boolean }) => {
  const stored = new Map<string, string>()
  if (state.marked) stored.set(serviceWorkerTakeoverMarks.allowlist, 'active')
  const listeners = new Map<string, (event: { waitUntil: (promise: Promise<unknown>) => void }) => void>()
  const calls = { skipWaiting: 0, claim: 0 }
  const fakeClient = (url: string, frameType: string): FakeClient => {
    const client: FakeClient = {
      url,
      frameType,
      navigated: [],
      // A real navigation settles only after the activation; the activation must not wait for it.
      navigate: (target: string) => { client.navigated.push(target); return new Promise<never>(() => undefined) },
    }
    return client
  }
  // A browser without WindowClient.navigate must not stop the reload of the other windows.
  const windowWithoutNavigate = { url: 'https://skillpilot.example/faq', frameType: 'top-level' }
  const windows = [
    fakeClient('https://skillpilot.example/comics/linear-algebra/u1/row-picture?via=qr', 'top-level'),
    fakeClient('https://skillpilot.example/learner?l=example', 'auxiliary'),
    fakeClient('https://skillpilot.example/embedded', 'nested'),
  ]
  const cache = {
    match: async (key: string) => (stored.has(key) ? {} : undefined),
    put: async (key: string) => { stored.set(key, 'set') },
    delete: async (key: string) => stored.delete(key),
  }
  const worker = {
    registration: { active: state.activeWorker ? {} : null },
    addEventListener: (type: string, listener: (event: { waitUntil: (promise: Promise<unknown>) => void }) => void) => {
      listeners.set(type, listener)
    },
    skipWaiting: async () => { calls.skipWaiting += 1 },
    clients: {
      claim: async () => { calls.claim += 1 },
      matchAll: async () => [windowWithoutNavigate, ...windows],
    },
  }
  vm.runInNewContext(takeoverSource, {
    self: worker,
    caches: { open: async (name: string) => { assert.equal(name, serviceWorkerTakeoverMarks.cache); return cache } },
    Response: class { },
    console,
  })
  const dispatch = async (type: string) => {
    const pending: Promise<unknown>[] = []
    listeners.get(type)?.({ waitUntil: promise => { pending.push(promise) } })
    await Promise.all(pending)
    await new Promise(resolve => setImmediate(resolve))
  }
  await dispatch('install')
  await dispatch('activate')
  return { calls, stored, windows }
}

const overOldWorker = await runTakeoverWorker({ activeWorker: true, marked: false })
assert.equal(overOldWorker.calls.skipWaiting, 1, 'a worker without the allowlist mark must be replaced without waiting')
assert.equal(overOldWorker.calls.claim, 1)
assert.deepEqual(
  overOldWorker.windows.map(client => client.navigated),
  [[overOldWorker.windows[0].url], [overOldWorker.windows[1].url], []],
  'the takeover must reload every window once and leave embedded frames alone',
)
assert.ok(overOldWorker.stored.has(serviceWorkerTakeoverMarks.allowlist))
assert.ok(!overOldWorker.stored.has(serviceWorkerTakeoverMarks.pending))

const overCurrentWorker = await runTakeoverWorker({ activeWorker: true, marked: true })
assert.equal(overCurrentWorker.calls.skipWaiting, 0, 'a worker with the allowlist mark is replaced only after its tabs are closed')
assert.equal(overCurrentWorker.calls.claim, 0)
assert.deepEqual(overCurrentWorker.windows.map(client => client.navigated), [[], [], []])

const firstInstallation = await runTakeoverWorker({ activeWorker: false, marked: false })
assert.equal(firstInstallation.calls.skipWaiting, 0)
assert.equal(firstInstallation.calls.claim, 0, 'a first installation takes over no open window')
assert.deepEqual(firstInstallation.windows.map(client => client.navigated), [[], [], []])
assert.ok(firstInstallation.stored.has(serviceWorkerTakeoverMarks.allowlist), 'a first installation leaves the mark')

console.log('Service-worker navigation and silent lifecycle policy passed.')
