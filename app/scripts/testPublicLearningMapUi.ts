import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { OVERVIEW_BOX_LIMIT } from '../src/components/learningUnitMap/layoutTypes'
import { comicPageForGoal } from '../src/utils/comicLinks'
import { plainMathText } from '../src/utils/plainMathText'

// „Lernkarte erkunden“: the Cockpit without signing in, on the real application and the real course. The browser
// remembers a learner, and nothing about this learner may be read or written.
const courseId = '3bdc6a37-9468-50ab-aee4-0a6180db477b'
const course = JSON.parse(await readFile(new URL(
  '../../curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json', import.meta.url), 'utf8')) as {
  landscapeId: string; goals: { id: string; title: string; type?: string; contains?: string[]; tags?: string[]; learningUnit?: { promise: string } }[] }
assert.equal(course.landscapeId, courseId)
/** The other course at university level, in another subject. */
const planckCourse = 'Das Plancksche Strahlungsgesetz'
const byId = new Map(course.goals.map(goal => [goal.id, goal]))
const isUnit = (id: string) => Boolean(byId.get(id)?.learningUnit)
const units = (id: string) => (byId.get(id)?.contains ?? []).filter(isUnit)
const top = course.goals.find(goal => goal.learningUnit && !course.goals.some(other => other.learningUnit && other.contains?.includes(goal.id)))!
// A part that needs a second row and still fits the screen whole in one row (Part II; Part I then opens at its beginning).
const part = units(top.id).find(id => units(id).length > 3 && (byId.get(id)?.contains ?? []).length <= OVERVIEW_BOX_LIMIT)!
const unit = units(part)[0]
/** The map names a declared unit by its landscape and goal, and a goal by its own ID. */
const entryId = (id: string) => isUnit(id) ? `__unit__:learning-unit:${courseId}:${id}` : id
const ordinary = byId.get(unit)!.contains!.filter(id => !byId.get(id)?.contains?.length)[1]
const comicGoals = byId.get(unit)!.contains!.filter(id => comicPageForGoal(id, 'de')).sort()
assert.ok(comicGoals.length > 1, 'the building block has idea comics')
const ordinaryComic = comicPageForGoal(ordinary, 'de')
assert.ok(ordinaryComic, 'the goal that is opened has an idea comic')

const cacheDir = await mkdtemp(join(tmpdir(), 'skillpilot-public-map-'))
const server = await createServer({
  root: fileURLToPath(new URL('../', import.meta.url)), configFile: false, cacheDir, logLevel: 'error',
  define: { 'import.meta.env.VITE_API_BASE': JSON.stringify('') },
  plugins: [react(), tailwindcss(), {
    name: 'public-map-test-no-service-worker',
    resolveId(source) { if (source === 'virtual:pwa-register') return '\0public-map-test-pwa' },
    load(source) { if (source === '\0public-map-test-pwa') return 'export const registerSW = () => () => {}' },
  }],
  optimizeDeps: { entries: ['index.html'], include: ['react/jsx-dev-runtime'] },
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
})
await server.listen()
const address = server.httpServer?.address()
assert.ok(address && typeof address !== 'string')
const origin = `http://127.0.0.1:${address.port}`
const browser = await chromium.launch({ headless: true })
try {
  for (const width of [1440, 390]) {
    const phone = width < 760
    const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: phone, reducedMotion: 'reduce',
      serviceWorkers: 'block', acceptDownloads: true })
    await context.addInitScript(() => {
      localStorage.setItem('skillpilot_lang', 'de')
      localStorage.setItem('skillpilot_role', 'learner')
      localStorage.setItem('skillpilot_id', 'SP-REMEMBERED-LEARNER')
    })
    const page = await context.newPage()
    const requests: string[] = [], errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await context.route('**/*', route => {
      const request = route.request(), url = new URL(request.url())
      if (url.origin !== origin) return /^(blob|data):/.test(request.url()) ? route.continue() : route.abort()
      if (!url.pathname.startsWith('/api/')) return route.continue()
      requests.push(`${request.method()} ${url.pathname}`)
      if (url.pathname === `/api/ui/landscapes/${courseId}/closure`) return route.fulfill({ json: [course] })
      if (url.pathname === '/api/ui/landscapes') return route.fulfill({ json: { summaries: [{ ...course, curriculumId: courseId, goals: undefined }] } })
      return route.fulfill({ status: 404, json: {} })
    })

    await page.goto(`${origin}/`)
    await page.getByTestId('public-landing-action-explorer').click()
    const dialog = page.getByTestId('learner-learning-map-dialog')
    const board = (id: string) => dialog.locator(`.lum-canvas[data-scope-id="${entryId(id)}"][aria-busy="false"]`)
    const box = (id: string) => dialog.locator(`.lum-node[data-entry-id="${entryId(id)}"]`)
    // The map starts with the choice of courses: one box per course, all in the same form.
    const choice = page.getByTestId('learning-map-courses'), names = () => choice.locator('.lum-course').evaluateAll(boxes => boxes.map(entry => entry.getAttribute('data-course')!))
    const filter = (key: 'subject' | 'level', name: string) => page.getByTestId(`course-filter-${key}`).getByRole('button', { name, exact: true })
    await choice.waitFor()
    assert.equal(new URL(page.url()).searchParams.get('map'), 'courses')
    assert.equal(await page.getByTestId('learning-map-up').count(), 0, 'nothing is above the start')
    assert.equal(await page.getByTestId('learning-map-root-note').innerText(), 'Hier stehen die Kurse, deren Lernkarte schon fertig ist. Weitere folgen.',
      'the start says why it shows these courses')
    const everyCourse = await names()
    // `testPublicSchoolMapUi.ts` compares the school courses with the published levels.
    assert.ok(everyCourse.includes('Lineare Algebra') && everyCourse.length > 1, 'the course in linear algebra stands among the others')
    assert.deepEqual(new Set(await choice.locator('.lum-course').evaluateAll(boxes => boxes.map(entry => `${entry.tagName} ${entry.className} ${entry.children.length}`))).size, 1,
      'no course looks different from the others')
    assert.ok(await choice.evaluate(element => element.scrollWidth <= element.clientWidth), 'the choice fits the width of the screen')
    await filter('subject', 'Chemie').click()
    assert.ok((await names()).length && (await names()).every(name => name.startsWith('Chemie')), 'the subject filters the courses')
    assert.equal(await filter('level', 'Hochschule').isDisabled(), true, 'a choice without a course is not offered')
    await filter('subject', 'Physik').click()
    await filter('level', 'Hochschule').click()
    assert.deepEqual(await names(), [planckCourse], 'a standalone course stands under its own subject')
    await filter('level', 'Grundkurs').click()
    assert.deepEqual(await names(), ['Physik · Grundkurs'], 'both filters work together')
    await page.reload()
    await choice.waitFor()
    assert.deepEqual(await names(), ['Physik · Grundkurs'], 'the filters stay for this visit')
    // A subject on the start page opens the choice with its courses, „Alle Kurse ansehen“ with every course.
    await page.goto(`${origin}/`)
    await page.getByTestId('public-landing-panel-courses').getByRole('link', { name: /Chemie/u }).click()
    await choice.waitFor()
    assert.deepEqual(await names(), ['Chemie · Bis Klasse 10', 'Chemie · Grundkurs', 'Chemie · Leistungskurs'])
    await page.goto(`${origin}/`)
    await page.getByTestId('public-landing-action-explorer').click()
    await choice.waitFor()
    assert.deepEqual(await names(), everyCourse)
    await filter('level', 'Hochschule').click()
    assert.deepEqual(await names(), ['Lineare Algebra', planckCourse])
    await filter('level', 'Alle').click()
    assert.deepEqual(await names(), everyCourse)

    const openCourse = async () => {
      await choice.getByRole('link', { name: /Lineare Algebra/u }).click()
      await board(top.id).waitFor()
    }
    await dialog.locator('.lum-canvas[aria-busy="false"]').waitFor()
    assert.equal(await page.getByTestId('guest-start-learning').getAttribute('href'), '/?start=coach', 'the way into learning stands on the map')
    // Whoever leaves the choice has seen no course yet.
    await page.getByTestId('learner-learning-map-close').click()
    await page.getByTestId('public-landing-panels').waitFor()
    assert.equal(new URL(page.url()).pathname + new URL(page.url()).search, '/', 'closing the choice leads back to the start page')
    await page.getByTestId('public-landing-action-explorer').click()
    await choice.waitFor()
    await dialog.locator('.lum-canvas[aria-busy="false"]').waitFor()
    await openCourse()
    assert.equal(new URL(page.url()).searchParams.get('map'), 'courses', 'the course that is loaded already opens without a new page')
    assert.equal(await choice.count(), 0, 'inside a course the choice gives way')
    await page.getByRole('button', { name: 'Zurück zu: Kurse', exact: true }).click()
    await dialog.locator('.lum-canvas[aria-busy="false"]').waitFor()
    await openCourse()
    assert.deepEqual((await box(part).locator('.lum-node-topics').getAttribute('title'))!.split('\u00a0· '), units(part).map(id => plainMathText(byId.get(id)!.title)), 'a box names what it holds')
    const question = page.getByTestId('learning-map-question'), questionSwitch = page.getByTestId('learning-map-question-switch')
    assert.equal(await question.count() + await questionSwitch.count(), 0, 'the course states what it offers, not a question')

    await box(part).locator('.lum-node-open').click()
    await board(part).waitFor()
    assert.equal(await question.innerText(), `Die große Frage: ${byId.get(part)!.learningUnit!.promise}`, 'a part asks its big question')
    assert.match(await box(unit).locator('.lum-node-meta').innerText(), /^Baustein · \d+ Lernziele/u)
    const lefts = new Set(await dialog.locator('.react-flow__node').evaluateAll(nodes => nodes.map(node => Math.round(node.getBoundingClientRect().x))))
    if (phone) assert.equal(lefts.size, 1, 'a phone reads the map in one column')
    else {
      assert.ok(lefts.size > 1)
      const wrap = page.getByTestId('learning-map-wrap')
      assert.equal(await wrap.getAttribute('aria-pressed'), 'true', 'a long board is wrapped')
      const readable = Number.parseInt(await dialog.getByLabel('Zoomwert').innerText())
      await wrap.click()
      await board(part).waitFor()
      assert.ok(Number.parseInt(await dialog.getByLabel('Zoomwert').innerText()) < readable, 'in one row the same board is smaller')
      await wrap.click()
      await board(part).waitFor()
    }
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('learning-map-save').click()])
    assert.match(download.suggestedFilename(), /^SkillPilot Lernkarte - .*\.pdf$/u)

    await box(unit).locator('.lum-node-open').click()
    await board(unit).waitFor()
    assert.equal(await question.innerText(), `Die große Frage: ${byId.get(unit)!.learningUnit!.promise}`, 'a building block asks its big question')
    // A comic belongs to its goal: a small mark on the goal's box, no row of comics beside the board.
    assert.deepEqual((await dialog.locator('.lum-node:has([data-testid="learning-map-comic-mark"])').evaluateAll(nodes =>
      nodes.map(node => node.getAttribute('data-entry-id')))).sort(), comicGoals, 'each goal with a comic carries the mark')
    assert.match(await box(ordinary).locator('.lum-node-main').getAttribute('aria-description') ?? '', /Mit Ideen-Comic/u)
    assert.equal(await page.getByTestId('learning-map-comics').count() + await page.getByTestId('learning-map-comics-switch').count(), 0,
      'no row of comics and no switch for it')
    // The switch gives the question's height to the board; the choice stays after reloading.
    const boardHeight = async () => (await dialog.locator('.lum-flow').boundingBox())!.height
    const withQuestion = await boardHeight()
    await questionSwitch.click()
    await board(unit).waitFor()
    assert.ok(withQuestion < await boardHeight(), 'hiding the question makes the board higher')
    await page.reload()
    await openCourse()
    await box(part).locator('.lum-node-open').click()
    await board(part).waitFor()
    await box(unit).locator('.lum-node-open').click()
    await board(unit).waitFor()
    assert.equal(await question.count(), 0, 'the question stays hidden after reloading')
    assert.equal(await questionSwitch.getAttribute('aria-pressed'), 'false')
    await questionSwitch.click()
    await Promise.all([question.waitFor(), board(unit).waitFor()])
    await box(ordinary).locator('.lum-node-main').click()
    await dialog.locator(`.lum-node[data-entry-id="${ordinary}"].is-focused`).waitFor()
    assert.equal(await dialog.evaluate((element: HTMLDialogElement) => element.open), true, 'the first click only selects')
    await box(ordinary).locator('.lum-node-main').click()
    await dialog.waitFor({ state: 'hidden' })
    await page.waitForFunction(() => !location.search.includes('map='))
    assert.equal(new URL(page.url()).pathname, `/explorer/${ordinary}`)
    // Looking around offers no start, and on a wide screen the goal comes first: the outline stays one click away.
    await page.getByRole('heading', { name: byId.get(ordinary)!.title }).first().waitFor()
    assert.equal(await page.getByTestId('learner-coach-start-link').count(), 0, 'exploring offers no start of learning')
    // The goal card holds the comic of its goal with its preview.
    assert.equal(await page.getByTestId('goal-comic-link').getAttribute('href'), ordinaryComic!.path)
    assert.equal(await page.getByTestId('goal-comic-preview').getAttribute('src'), ordinaryComic!.thumbPath, 'the goal card shows the comic with its preview')
    if (!phone) {
      const showOutline = page.getByRole('button', { name: 'Gliederung anzeigen' })
      await showOutline.waitFor()
      assert.equal(await page.locator('#learner-goal-sidebar').isVisible(), false, 'the outline starts collapsed')
      await showOutline.click()
      await page.getByRole('heading', { name: 'Gliederung' }).waitFor()
    }
    assert.equal(await page.getByRole('button', { name: 'Einstellungen öffnen' }).count(), 0)
    assert.equal(await page.locator('.learner-tree-navigation button[aria-pressed], [data-testid="completion-tree-progress"]').count(), 0,
      'the tree shows neither a focus to set nor progress')

    await page.getByTestId('learner-learning-map-open').click()
    await board(unit).waitFor()
    await page.getByTestId('learning-map-up').click()
    await board(part).waitFor()
    await page.getByTestId('learner-learning-map-close').click()
    await page.getByTestId('guest-other-curricula').click()
    await page.getByRole('checkbox', { name: /^Ich akzeptiere die Nutzungsbedingungen/u }).check()
    await page.getByRole('button', { name: 'Akzeptieren & Fortfahren' }).click()
    await page.getByLabel('Curriculum wählen').waitFor()
    assert.equal(new URL(page.url()).search, '?choose=explorer', 'every other curriculum stays within reach')

    if (!phone) {
      // The address of a course opens the course itself.
      await page.goto(`${origin}/explorer?l=${courseId}&map=1`)
      await board(top.id).waitFor()
      await box(part).locator('.lum-node-open').click()
      await board(part).waitFor()
      await box(unit).locator('.lum-node-open').click()
      await board(unit).waitFor()
      // The second click comes before the Cockpit has rendered the address of the first one.
      await box(ordinary).locator('.lum-node-main').evaluate((element: HTMLElement) => {
        element.click()
        requestAnimationFrame(() => element.click())
      })
      await dialog.waitFor({ state: 'hidden' })
      await page.waitForFunction(() => !location.search.includes('map='))
      assert.equal(new URL(page.url()).pathname, `/explorer/${ordinary}`, 'a quick double click opens the goal, not the course')
    }

    assert.deepEqual(requests.filter(request => !request.startsWith('GET ')), [], 'nothing is written')
    assert.deepEqual(requests.filter(request => /learners|updates/u.test(request)), [], 'nothing about the remembered learner is read')
    assert.deepEqual(errors, [])
    await context.close()
  }
  console.log('Public learning map passed: entry without signing in, choice of courses with its filters, levels, big questions with their switch, idea comics at their goals, wrapping, one column on a phone, PDF, goal, way out; no learner is read or written.')
} finally {
  await browser.close()
  await server.close()
  await rm(cacheDir, { recursive: true, force: true })
}
