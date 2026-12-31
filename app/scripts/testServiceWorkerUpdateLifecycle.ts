import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

import { serviceWorkerImportScripts, serviceWorkerTakeoverMarks } from '../serviceWorkerLifecyclePolicy'

const configuredBuildRoot = process.env.SKILLPILOT_SERVICE_WORKER_BUILD_ROOT?.trim()
const buildRoot = configuredBuildRoot
  ? path.resolve(configuredBuildRoot)
  : fileURLToPath(new URL('../../backend/src/main/resources/static/', import.meta.url))
const baseIndex = await readFile(path.join(buildRoot, 'index.html'), 'utf8')
const baseServiceWorker = await readFile(path.join(buildRoot, 'sw.js'), 'utf8')
const baseVersion = JSON.parse(
  await readFile(path.join(buildRoot, 'version.json'), 'utf8'),
) as Record<string, unknown>

const mimeTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.ttf', 'font/ttf'],
  ['.webmanifest', 'application/manifest+json'],
  ['.woff', 'font/woff'],
  ['.woff2', 'font/woff2'],
])

type FixtureVersion = {
  buildId: string
  index: Buffer
  serviceWorker: Buffer
  version: Buffer
}

const createFixtureVersion = (buildId: string): FixtureVersion => {
  const indexHtml = baseIndex.replace(
    /(<meta\s+name="skillpilot-build-id"\s+content=")[^"]+("\s*>)/u,
    `$1${buildId}$2`,
  )
  assert.notEqual(indexHtml, baseIndex, 'the built index must expose a replaceable build ID')

  const indexRevision = createHash('md5').update(indexHtml).digest('hex')
  const serviceWorker = baseServiceWorker.replace(
    /(url:"index\.html",revision:")[^"]+("\})/u,
    `$1${indexRevision}$2`,
  )
  assert.notEqual(
    serviceWorker,
    baseServiceWorker,
    'the built worker must precache a revisioned index.html',
  )

  return {
    buildId,
    index: Buffer.from(indexHtml),
    serviceWorker: Buffer.from(serviceWorker),
    version: Buffer.from(JSON.stringify({ ...baseVersion, buildId })),
  }
}

/**
 * Stands for a worker from before the navigation allowlist: the built worker without the
 * takeover script, answering every navigation with its stored application shell.
 */
const asWorkerBeforeAllowlist = (version: FixtureVersion): FixtureVersion => ({
  ...version,
  serviceWorker: Buffer.concat([
    Buffer.from(`
const importScriptsOfBuild = self.importScripts.bind(self)
self.importScripts = (...urls) => importScriptsOfBuild(
  ...urls.filter(url => !${JSON.stringify([...serviceWorkerImportScripts])}.includes(String(url))),
)
self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return
  event.respondWith(
    caches.match(new URL('/index.html', self.location.href).href, { ignoreSearch: true })
      .then(storedShell => storedShell ?? fetch(event.request)),
  )
})
`),
    version.serviceWorker,
  ]),
})

const versions = {
  a: createFixtureVersion('service-worker-silent-a'),
  b: createFixtureVersion('service-worker-silent-b'),
  beforeAllowlist: asWorkerBeforeAllowlist(createFixtureVersion('service-worker-before-allowlist')),
  takeover: createFixtureVersion('service-worker-takeover'),
  afterTakeover: createFixtureVersion('service-worker-after-takeover'),
}
let currentVersion = versions.a

const comicAddress = '/comics/linear-algebra/u1/row-picture?via=qr'
const comicFixture = Buffer.from(
  '<!doctype html><html lang="de"><head><meta charset="utf-8">'
  + '<meta name="skillpilot-comic-fixture" content="static"><title>Comic</title></head>'
  + '<body><h1>Comic</h1></body></html>',
)
let comicRequests = 0

const server = createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url ?? '/', 'http://127.0.0.1')
    const pathname = decodeURIComponent(requestUrl.pathname)

    if (
      pathname === '/'
      || pathname === '/index.html'
      || pathname.startsWith('/learner/')
      || pathname === '/quickstart'
      || pathname.startsWith('/quickstart/')
      || pathname === '/whitepaper'
      || pathname.startsWith('/whitepaper/')
    ) {
      response.writeHead(200, {
        'cache-control': 'no-store',
        'content-type': 'text/html; charset=utf-8',
      })
      response.end(currentVersion.index)
      return
    }
    // Only the page of a comic counts. The start page shows small previews of some comics, and they are ordinary files.
    if (pathname.startsWith('/comics/') && !pathname.endsWith('.webp')) {
      comicRequests += 1
      response.writeHead(200, {
        'cache-control': 'no-store',
        'content-type': 'text/html; charset=utf-8',
      })
      response.end(comicFixture)
      return
    }
    if (pathname === '/sw.js') {
      response.writeHead(200, {
        'cache-control': 'no-store',
        'content-type': 'text/javascript; charset=utf-8',
        'service-worker-allowed': '/',
      })
      response.end(currentVersion.serviceWorker)
      return
    }
    if (pathname === '/version.json') {
      response.writeHead(200, {
        'cache-control': 'no-store',
        'content-type': 'application/json; charset=utf-8',
      })
      response.end(currentVersion.version)
      return
    }

    const requestedPath = path.resolve(buildRoot, `.${pathname}`)
    const relativePath = path.relative(buildRoot, requestedPath)
    if (
      relativePath === ''
      || relativePath.startsWith(`..${path.sep}`)
      || path.isAbsolute(relativePath)
    ) {
      response.writeHead(403).end()
      return
    }

    const fileStats = await stat(requestedPath)
    if (!fileStats.isFile()) {
      response.writeHead(404).end()
      return
    }
    const content = await readFile(requestedPath)
    response.writeHead(200, {
      'cache-control': 'no-store',
      'content-type': mimeTypes.get(path.extname(requestedPath)) ?? 'application/octet-stream',
    })
    response.end(content)
  } catch {
    response.writeHead(404).end()
  }
})

await new Promise<void>((resolve, reject) => {
  server.once('error', reject)
  server.listen(0, '127.0.0.1', resolve)
})

const address = server.address()
assert(address && typeof address !== 'string', 'test server did not expose a TCP port')
const origin = `http://127.0.0.1:${address.port}`
const browser = await chromium.launch({
  headless: true,
  args: ['--disable-dev-shm-usage', '--disable-gpu', '--no-sandbox'],
})

type Page = import('playwright').Page

const readBuildId = (page: Page) =>
  page.locator('meta[name="skillpilot-build-id"]').getAttribute('content')

const showsComicFixture = async (page: Page) =>
  await page.locator('meta[name="skillpilot-comic-fixture"]').count() === 1

/** Polls through reloads: a page the worker reloads loses its script context in between. */
const eventually = async (condition: () => Promise<boolean>, message: string) => {
  const deadline = Date.now() + 20_000
  while (Date.now() < deadline) {
    try {
      if (await condition()) return
    } catch {
      // The page is between two documents.
    }
    await new Promise(resolve => globalThis.setTimeout(resolve, 100))
  }
  assert.fail(message)
}

const startWorkerUpdate = (page: Page) => page.evaluate(() => {
  void navigator.serviceWorker.getRegistration().then(registration => registration?.update())
})

const hasWaitingWorker = (page: Page) => page.evaluate(
  async () => Boolean((await navigator.serviceWorker.getRegistration())?.waiting),
)

try {
  const context = await browser.newContext({ locale: 'de-DE', serviceWorkers: 'allow' })
  try {
    const firstPage = await context.newPage()
    await firstPage.goto(origin, { waitUntil: 'domcontentloaded' })
    await firstPage.evaluate(async () => { await navigator.serviceWorker.ready })
    await firstPage.reload({ waitUntil: 'domcontentloaded' })
    await firstPage.waitForFunction(() => navigator.serviceWorker.controller !== null)

    const secondPage = await context.newPage()
    await secondPage.goto(origin, { waitUntil: 'domcontentloaded' })
    await secondPage.waitForFunction(() => navigator.serviceWorker.controller !== null)

    assert.equal(await readBuildId(firstPage), versions.a.buildId)
    assert.equal(await readBuildId(secondPage), versions.a.buildId)

    currentVersion = versions.b
    await firstPage.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration()
      if (!registration) throw new Error('No service-worker registration in browser fixture')
      await registration.update()
    })
    await firstPage.waitForFunction(
      async () => Boolean((await navigator.serviceWorker.getRegistration())?.waiting),
      undefined,
      { timeout: 10_000 },
    )

    assert.equal(
      await firstPage.getByText('Neue Version verfügbar', { exact: true }).count(),
      0,
      'the application must not render the removed update notice',
    )
    assert.equal(
      await firstPage.getByRole('button', { name: 'Neu laden', exact: true }).count(),
      0,
      'the application must not render the removed update action',
    )
    assert.equal(await readBuildId(firstPage), versions.a.buildId)

    const cockpitPage = await context.newPage()
    await cockpitPage.goto(
      `${origin}/learner/example-goal?l=example-focus`,
      { waitUntil: 'domcontentloaded' },
    )
    assert.equal(
      await readBuildId(cockpitPage),
      versions.b.buildId,
      'a newly opened learner cockpit must load the current network shell even while an older worker waits',
    )
    await cockpitPage.reload({ waitUntil: 'domcontentloaded' })
    assert.equal(
      await readBuildId(cockpitPage),
      versions.b.buildId,
      'reloading the learner cockpit must not be required to leave a stale shell',
    )
    await cockpitPage.close()

    const whitepaperPage = await context.newPage()
    await whitepaperPage.goto(
      `${origin}/whitepaper/de`,
      { waitUntil: 'domcontentloaded' },
    )
    assert.equal(
      await readBuildId(whitepaperPage),
      versions.b.buildId,
      'a newly opened whitepaper must load the current network shell while an older worker waits',
    )
    await whitepaperPage.reload({ waitUntil: 'domcontentloaded' })
    assert.equal(
      await readBuildId(whitepaperPage),
      versions.b.buildId,
      'reloading the whitepaper must not fall back to a stale cached shell',
    )
    await whitepaperPage.close()

    const quickstartPage = await context.newPage()
    await quickstartPage.goto(
      `${origin}/quickstart/de`,
      { waitUntil: 'domcontentloaded' },
    )
    assert.equal(
      await readBuildId(quickstartPage),
      versions.b.buildId,
      'a newly opened quickstart must load the current network shell while an older worker waits',
    )
    await quickstartPage.reload({ waitUntil: 'domcontentloaded' })
    assert.equal(
      await readBuildId(quickstartPage),
      versions.b.buildId,
      'reloading the quickstart must not fall back to a stale cached shell',
    )
    await quickstartPage.close()

    await firstPage.close()
    assert.equal(
      await readBuildId(secondPage),
      versions.a.buildId,
      'closing a sibling tab must not reload or replace the version already shown',
    )

    await secondPage.close()
    await new Promise(resolve => globalThis.setTimeout(resolve, 1_000))

    const nextStart = await context.newPage()
    await nextStart.goto(origin, { waitUntil: 'domcontentloaded' })
    assert.equal(
      await readBuildId(nextStart),
      versions.b.buildId,
      'the waiting worker must activate naturally after all old clients close',
    )
    assert.equal(
      await nextStart.getByText('Neue Version verfügbar', { exact: true }).count(),
      0,
    )
  } finally {
    await context.close()
  }

  // Once per browser: a worker from before the allowlist is replaced without waiting.
  // The visitor here has no learning session, so the earlier application leaves the comic address
  // as it is. With a session it rewrites the address to the cockpit, and the takeover then loads
  // the cockpit anew; the comic shows on the next visit of its address.
  const takeoverContext = await browser.newContext({ locale: 'de-DE', serviceWorkers: 'allow' })
  try {
    currentVersion = versions.beforeAllowlist
    const startPage = await takeoverContext.newPage()
    await startPage.goto(origin, { waitUntil: 'domcontentloaded' })
    await startPage.evaluate(async () => { await navigator.serviceWorker.ready })
    await startPage.reload({ waitUntil: 'domcontentloaded' })
    await startPage.waitForFunction(() => navigator.serviceWorker.controller !== null)

    const comicPage = await takeoverContext.newPage()
    await comicPage.goto(`${origin}${comicAddress}`, { waitUntil: 'domcontentloaded' })
    assert.equal(
      await readBuildId(comicPage),
      versions.beforeAllowlist.buildId,
      'the fixture must reproduce the fault: the earlier worker answers a comic address with its stored application',
    )
    assert.equal(comicRequests, 0, 'the earlier worker must not have asked the server for the comic page')

    currentVersion = versions.takeover
    await startWorkerUpdate(startPage)
    await eventually(
      () => showsComicFixture(comicPage),
      'after the takeover the open comic address must show the page of the server',
    )
    await eventually(
      async () => await readBuildId(startPage) === versions.takeover.buildId,
      'after the takeover every open window must show the new application',
    )
    assert.equal(comicRequests, 1, 'the takeover must reload an open window exactly once')
    assert.equal(await hasWaitingWorker(startPage), false)
    assert.deepEqual(
      await startPage.evaluate(async (marks) => {
        const cache = await caches.open(marks.cache)
        return {
          allowlist: Boolean(await cache.match(marks.allowlist)),
          pending: Boolean(await cache.match(marks.pending)),
        }
      }, serviceWorkerTakeoverMarks),
      { allowlist: true, pending: false },
      'the new worker must leave the mark that ends the takeover',
    )

    // The next version waits again, and the allowlist decides what the active worker answers.
    currentVersion = versions.afterTakeover
    await startWorkerUpdate(startPage)
    await eventually(() => hasWaitingWorker(startPage), 'the version after the takeover must wait')
    await new Promise(resolve => globalThis.setTimeout(resolve, 1_000))
    assert.equal(
      await readBuildId(startPage),
      versions.takeover.buildId,
      'a worker with the allowlist must not be replaced under an open window',
    )
    assert.equal(comicRequests, 1, 'no window may be reloaded a second time')
    assert.equal(await showsComicFixture(comicPage), true)

    const shellPage = await takeoverContext.newPage()
    await shellPage.goto(`${origin}/explorer`, { waitUntil: 'domcontentloaded' })
    assert.equal(
      await readBuildId(shellPage),
      versions.takeover.buildId,
      'an address on the allowlist must be answered with the stored application of the active worker',
    )
    await shellPage.close()

    const laterPage = await takeoverContext.newPage()
    const laterResponse = await laterPage.goto(
      `${origin}/some-page-of-tomorrow`,
      { waitUntil: 'domcontentloaded' },
    )
    assert.equal(
      laterResponse?.status(),
      404,
      'an address outside the allowlist must get the answer of the server, here that no such page exists',
    )
    await laterPage.close()
  } finally {
    await takeoverContext.close()
  }
} finally {
  await browser.close()
  await new Promise<void>((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve())
  })
}

console.log('Silent service-worker update lifecycle passed.')
