import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { chromium, type Page } from 'playwright'
import { createServer } from 'vite'
import type { GoalPathData } from '../src/utils/goalPath'

// The whole path to a goal, on the real application: under its own address, over the learning map and from the explorer.
// Only the sent link reads the progress of a learner signed in to this browser. Nothing is ever written.
const courseId = '3bdc6a37-9468-50ab-aee4-0a6180db477b', target = 'dc750adf-de41-529b-8eb0-cd96d85253dc'
const course = JSON.parse(await readFile(new URL(
  '../../curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json', import.meta.url), 'utf8')) as {
  goals: { id: string; title: string; titleEn: string; description: string; descriptionEn: string; requires?: string[]; contains?: string[] }[] }
const byId = new Map(course.goals.map(goal => [goal.id, goal]))
const longSlug = 'singulaerwerte-und-singulaervektoren-einer-matrix-bestimmen-dc750adf'

/** What the server answers: every goal the given one needs. */
function pathTo(goalId: string, english: boolean): GoalPathData {
  const ids = new Set([goalId])
  for (const id of ids) for (const need of byId.get(id)!.requires ?? []) ids.add(need)
  return { goalId, address: goalId === target && !english ? `/weg/${longSlug}` : `/${english ? 'path' : 'weg'}/goal-${goalId.slice(0, 8)}`,
    mapAddress: `/explorer/${goalId}?l=${courseId}&map=1`, timed: false, subjects: [{ id: courseId, title: english ? 'Linear Algebra' : 'Lineare Algebra' }],
    stages: [{ id: 'course', title: english ? 'Course' : 'Kurs' }], goals: [...ids].map(id => { const goal = byId.get(id)!
      return { id, title: english ? goal.titleEn : goal.title, description: english ? goal.descriptionEn : goal.description, subject: courseId, stage: 0, requires: goal.requires ?? [] } }) }
}
const leading = pathTo(target, false).goals.length - 1

/** The learner signed in to this browser: a goal reached, one credited, one active, and one outside the own course. */
const learnerId = 'SP-REMEMBERED-LEARNER', onPath = pathTo(target, false).goals.map(goal => goal.id).filter(id => id !== target)
const [reached, active, foreign] = [onPath[0], onPath[1], onPath[2]]
/** `none`: nobody is signed in. `gone`: the browser remembers an access that no longer exists. */
type Session = 'none' | 'learner' | 'gone'

const cacheDir = await mkdtemp(join(tmpdir(), 'skillpilot-goal-path-'))
const app = fileURLToPath(new URL('../', import.meta.url))
const server = await createServer({
  root: app, configFile: false, cacheDir, logLevel: 'error',
  define: { 'import.meta.env.VITE_API_BASE': JSON.stringify('') },
  plugins: [react(), tailwindcss(), {
    name: 'goal-path-test-no-service-worker',
    resolveId(source) { if (source === 'virtual:pwa-register') return '\0goal-path-test-pwa' },
    load(source) { if (source === '\0goal-path-test-pwa') return 'export const registerSW = () => () => {}' },
  }],
  optimizeDeps: { entries: ['index.html'], include: ['react/jsx-dev-runtime'] },
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, fs: { allow: [join(app, '..'), realpathSync(join(app, 'node_modules'))] } },
})
await server.listen()
const address = server.httpServer?.address()
assert.ok(address && typeof address !== 'string')
const origin = `http://127.0.0.1:${address.port}`
const browser = await chromium.launch({ headless: true })

async function visit(width: number, session: Session, run: (page: Page, requests: string[]) => Promise<void>, readsLearner = false) {
  const context = await browser.newContext({ viewport: { width, height: 860 }, hasTouch: width < 760, reducedMotion: 'reduce', serviceWorkers: 'block',
    permissions: ['clipboard-read', 'clipboard-write'] })
  await context.addInitScript('globalThis.__name = value => value')
  await context.addInitScript(id => {
    if (!localStorage.getItem('skillpilot_lang')) localStorage.setItem('skillpilot_lang', 'de')
    if (!id) return
    localStorage.setItem('skillpilot_role', 'learner')
    localStorage.setItem('skillpilot_id', id)
  }, session === 'none' ? '' : learnerId)
  const requests: string[] = [], errors: string[] = []
  await context.route('**/*', route => {
    const request = route.request(), url = new URL(request.url())
    if (url.origin !== origin) return /^(blob|data):/.test(request.url()) ? route.continue() : route.abort()
    if (!url.pathname.startsWith('/api/')) return route.continue()
    requests.push(`${request.method()} ${url.pathname}`)
    const asked = /^\/api\/ui\/goal-paths\/(?:.*-)?([0-9a-f]{8})(?:-[0-9a-f-]{27})?$/u.exec(url.pathname)?.[1]
    const goal = asked && course.goals.find(entry => entry.id.startsWith(asked) && !entry.contains?.length)
    if (goal) return route.fulfill({ json: pathTo(goal.id, url.searchParams.get('lang') === 'en') })
    if (url.pathname.startsWith('/api/ui/goal-paths/')) return route.fulfill({ status: 204 })
    if (url.pathname === `/api/ui/landscapes/${courseId}/closure`) return route.fulfill({ json: [course] })
    const about = session === 'learner' && url.pathname.startsWith(`/api/ui/learners/${learnerId}/`) && url.pathname.split('/').pop()
    if (about === 'mastery') return route.fulfill({ json: { mastery: { [reached]: 1, [active]: 0 } } })
    if (about === 'state') return route.fulfill({ json: { activeGoal: { id: active } } })
    if (about === 'planning-scope') return route.fulfill({ json: { scopeAtomicGoalIds: [target, ...onPath.filter(id => id !== foreign)] } })
    return route.fulfill({ status: 404, json: {} })
  })
  const page = await context.newPage()
  page.on('pageerror', error => errors.push(error.message))
  await run(page, requests)
  assert.deepEqual(requests.filter(request => !request.startsWith('GET ')), [], 'nothing is written')
  if (!readsLearner) assert.deepEqual(requests.filter(request => /learners|updates/u.test(request)), [], 'nothing about a learner is read')
  assert.deepEqual(errors, [])
  await context.close()
}
/** The page itself never moves sideways, and no name leaves the screen. */
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth
  && [...document.querySelectorAll('.gp-list *')].every(element => element.closest('.katex') || element.getBoundingClientRect().right <= innerWidth + 1))

/** What everyone gets: no progress, the way home, the public map and the start of learning. */
async function seenByVisitor(page: Page) {
  assert.equal(await page.locator('.gp-reached, .gp-dot--own').count(), 0, 'a visitor sees no progress')
  assert.equal(await page.getByTestId('goal-path-home').getAttribute('href'), '/')
  assert.equal(await page.getByTestId('goal-path-map').getAttribute('href'), `/explorer/${target}?l=${courseId}&map=1`)
  assert.equal(await page.getByTestId('goal-path-start').count(), 1)
}

const ownAddress = (width: number) => visit(width, 'none', async (page, requests) => {
  const wide = width >= 900
  await page.goto(`${origin}/weg/dc750adf`)
  await page.getByTestId('goal-path').waitFor()
  await page.waitForURL(`${origin}/weg/${longSlug}`)
  assert.deepEqual([...new Set(requests)], ['GET /api/ui/goal-paths/dc750adf'], 'a sent link loads this path and no catalog')
  await page.waitForFunction(() => document.title.startsWith('Der ganze Weg zu: Singulärwerte'))
  assert.equal(await page.locator('[data-picture-goal]').count(), leading + 1, 'the picture holds every goal')
  const spine = await page.locator('.gp-step').count()
  assert.equal(await page.locator('[data-list-goal]').count(), spine, 'the list begins with the longest path alone')
  assert.ok(spine < leading)
  assert.ok(await fits(page))
  await page.getByRole('button', { name: `Alle ${leading} Lernziele zeigen` }).click()
  assert.equal(await page.locator('[data-list-goal]').count(), leading + 1, 'on request the list holds every goal')
  assert.ok(await fits(page))
  await seenByVisitor(page)

  // A chosen goal opens in its place, and the picture lights what leads to it.
  const chosen = await page.locator('.gp-step > .gp-entry').nth(4).getAttribute('data-list-goal')
  await page.locator('.gp-step > .gp-entry > .gp-entry-title').nth(4).click()
  await page.getByTestId('goal-path-detail').waitFor()
  await page.mouse.move(0, 0)
  assert.equal(await page.locator('.gp-point.is-lit').count(), pathTo(chosen!, false).goals.length)
  assert.ok(await fits(page))
  if (wide) {
    // A point of the picture leads to its goal in the list, also to one beside the longest path.
    await page.getByRole('button', { name: 'Nur den längsten Weg zeigen' }).click()
    const beside = await page.locator('.gp-point:not(.gp-point--spine)').first().getAttribute('data-picture-goal')
    await page.locator(`[data-picture-goal="${beside}"]`).click()
    await page.locator(`[data-list-goal="${beside}"].is-open`).waitFor()
    await page.waitForFunction(id => { const box = document.querySelector(`[data-list-goal="${id}"]`)!.getBoundingClientRect(); return box.top >= 0 && box.top < innerHeight }, beside)
  }

  // The link is copied where the device has no way of its own to send it.
  await page.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }) })
  await page.getByTestId('goal-path-share').click()
  await page.getByText('Link kopiert').waitFor()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${origin}/weg/${longSlug}`)

  // The other language is another address. Looking at it is no choice, choosing it is.
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  await page.waitForURL(`${origin}/path/goal-dc750adf`)
  await page.getByText('The whole path to', { exact: true }).waitFor()
  assert.equal(await page.evaluate(() => localStorage.getItem('skillpilot_lang')), 'en')
  await page.goto(`${origin}/weg/dc750adf`)
  await page.getByText('Der ganze Weg zu', { exact: true }).waitFor()
  assert.equal(await page.evaluate(() => localStorage.getItem('skillpilot_lang')), 'en', 'a German link keeps the English choice')

  await page.goto(`${origin}/weg/nothing-00000000`)
  await page.getByTestId('goal-path-missing').waitFor()
  assert.equal(await page.getByTestId('goal-path-missing').getByRole('link').count(), 3, 'an unknown address offers the examples')
})

// The link a learner sends or keeps leads them back to what they saw: their progress and their own map.
const ownAddressSignedIn = (width: number) => visit(width, 'learner', async (page, requests) => {
  await page.goto(`${origin}/weg/dc750adf`)
  await page.getByText(new RegExp(`1 von ${leading}`, 'u')).waitFor()
  assert.equal(page.url(), `${origin}/weg/${longSlug}`, 'the address says nothing about the learner')
  const learner = `GET /api/ui/learners/${learnerId}`
  assert.deepEqual([...new Set(requests)].sort(), ['GET /api/ui/goal-paths/dc750adf', `${learner}/mastery`, `${learner}/planning-scope`, `${learner}/state`],
    'the progress comes without the catalogs')
  assert.equal(await page.getByTestId('goal-path-home').getAttribute('href'), '/learner')
  assert.equal(await page.getByTestId('goal-path-start').count(), 0, 'nobody who learns here is asked to start')
  assert.equal(await page.getByTestId('goal-path-map').getAttribute('href'), `/learner/${target}?map=1`)
  assert.ok(await fits(page))
  await page.getByRole('button', { name: `Alle ${leading} Lernziele zeigen` }).click()
  await page.locator(`[data-list-goal="${reached}"] .gp-dot--own`).first().waitFor()
  await page.locator(`[data-list-goal="${active}"] .gp-dot--active`).first().waitFor()
  // Only a goal of the own course opens in the own Cockpit.
  const opens = page.getByTestId('goal-path-detail').getByRole('button', { name: 'Lernziel öffnen' })
  await page.locator(`[data-list-goal="${foreign}"] .gp-entry-title`).first().click()
  await page.locator(`[data-list-goal="${foreign}"].is-open`).waitFor()
  assert.equal(await opens.count(), 0)
  await page.locator(`[data-list-goal="${reached}"] .gp-entry-title`).first().click()
  await page.locator(`[data-list-goal="${reached}"].is-open`).waitFor()
  assert.equal(await opens.count(), 1)
}, true)

// An access that no longer exists leaves the page as everyone sees it.
const ownAddressWithoutAccess = () => visit(1440, 'gone', async page => {
  await page.goto(`${origin}/weg/dc750adf`)
  await page.getByTestId('goal-path-start').waitFor()
  await seenByVisitor(page)
}, true)

const overTheMap = (width: number) => visit(width, 'learner', async page => {
  const dialog = page.getByTestId('learner-learning-map-dialog'), chip = page.getByTestId('learning-map-goal-path')
  const isOpen = () => dialog.evaluate((element: HTMLDialogElement) => element.open)
  await page.goto(`${origin}/explorer?l=${courseId}&map=courses`)
  await page.getByTestId('learning-map-example-paths').waitFor()
  assert.equal(await page.getByTestId('learning-map-example-paths').getByRole('link').count(), 3, 'the start of the map names three paths')
  await page.goto(`${origin}/explorer/${target}?l=${courseId}&map=1`)
  await chip.waitFor()
  assert.match((await chip.textContent())!, new RegExp(`Ganzer Weg hierher\\s*${leading} Lernziele`, 'u'))
  await chip.click()
  await page.getByTestId('goal-path').waitFor()
  assert.equal(await page.locator('.learner-goal-map-below').evaluate((element: HTMLElement) => element.inert), true, 'the map below takes no input')
  assert.ok(await fits(page))
  // Escape leaves the path first and the map second.
  await page.keyboard.press('Escape')
  await page.getByTestId('goal-path').waitFor({ state: 'detached' })
  assert.equal(await isOpen(), true)
  await page.waitForFunction(() => document.activeElement?.getAttribute('data-testid') === 'learning-map-goal-path')
  await chip.click()
  await page.getByTestId('goal-path-back').click()
  await page.getByTestId('goal-path').waitFor({ state: 'detached' })
  // A goal of the path shows its own path, and opens as on the map.
  await chip.click()
  await page.locator('.gp-step > .gp-entry > .gp-entry-title').nth(6).click()
  const next = await page.locator('.gp-entry.is-open').getAttribute('data-list-goal')
  await page.getByRole('button', { name: /^Nur den Weg hierher zeigen/u }).click()
  await page.locator(`[data-testid="goal-path"][data-goal-id="${next}"]`).waitFor()
  await page.locator('.gp-step--target .gp-entry-title').click()
  await page.getByRole('button', { name: 'Lernziel öffnen' }).click()
  await dialog.waitFor({ state: 'hidden' })
  await page.waitForFunction(id => location.pathname === `/explorer/${id}`, next)
})

const fromStartPage = () => visit(1440, 'learner', async page => {
  await page.goto(`${origin}/`)
  await page.getByTestId('public-landing-story-path').click()
  assert.equal(await page.getByTestId('public-landing-story-action').getAttribute('href'), '/weg/nullstellen-linearer-funktionen-berechnen-4acca6ef')
})

try {
  await fromStartPage()
  // The pages stand on their own, so they run side by side.
  await Promise.all([ownAddress(1440), ownAddress(390), overTheMap(1440), overTheMap(390)])
  await Promise.all([ownAddressSignedIn(1440), ownAddressSignedIn(390), ownAddressWithoutAccess()])
  console.log('Goal path UI: ok')
} finally {
  await browser.close()
  await server.close()
  await rm(cacheDir, { recursive: true, force: true })
}
