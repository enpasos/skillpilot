import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { chromium, type Browser, type Page } from 'playwright'
import { getCoachProviderMatrixCopy } from '../src/utils/coachProviderMatrixCopy'
import { getFaqViewCopy } from '../src/utils/faqViewCopy'
import { getPublicLandingCopy } from '../src/utils/publicLandingCopy'
import { startViteTestServer } from './viteTestServer'

const appRoot = fileURLToPath(new URL('../', import.meta.url)), fixture = 'scripts/fixtures/faqUi.html'
const app = readFileSync(`${appRoot}src/App.tsx`, 'utf8'), html = readFileSync(`${appRoot}${fixture}`, 'utf8')
for (const page of ['/faq', '/faq/coach-setup']) {
  assert(app.includes(`'${page}',`) && app.includes(`path === '${page}'`), `${page} is a public page with a title of its own`)
  assert.equal(app.split(`<Route path="${page}"`).length - 1, 2, `${page} opens with and without a session`)
}

const texts = (page: Page, selector: string) => page.locator(selector).evaluateAll(elements => elements.map(element => element.textContent))
const open = (page: Page) => page.locator('.faq-question[open]').evaluateAll(answers => answers.map(({ id }) => id))
/** The answer is open, and the learner sees it in the upper half of the window. */
const answers = async (page: Page, id: string, why: string) => {
  await page.waitForFunction(place => {
    const answer = document.getElementById(place), top = answer?.getBoundingClientRect().top
    return answer instanceof HTMLDetailsElement && answer.open && top !== undefined && top >= 0 && top < innerHeight / 2
  }, id, { timeout: 8_000 }).catch(() => { throw new Error(`${why}: ${id} is not open in the upper half of the window`) })
  assert.equal(new URL(page.url()).hash, `#${id}`, `${why}: the address names the answer`)
}
const atTop = (page: Page) => page.evaluate(() => scrollY)
const fits = async (page: Page, what: string) => {
  const [content, window] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
  assert(content <= window, `${what}: ${content} px do not fit into ${window} px`)
}

const server = await startViteTestServer(appRoot, fixture, { plugins: [react(), tailwindcss()] })
let browser: Browser | null = null
try {
  browser = await chromium.launch({ headless: true, args: ['--disable-dev-shm-usage', '--disable-gpu', '--no-sandbox'] })
  for (const language of ['de', 'en'] as const) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }), errors: string[] = []
    await context.addInitScript(chosen => { if (!localStorage.getItem('skillpilot_lang')) localStorage.setItem('skillpilot_lang', chosen) }, language)
    const page = await context.newPage()
    page.setDefaultTimeout(20_000)
    page.on('pageerror', error => errors.push(error.stack ?? String(error)))
    await page.route(url => ['/', '/faq', '/faq/coach-setup', '/privacy'].includes(url.pathname), route => route.fulfill({ contentType: 'text/html', body: html }))
    await page.route('**/api/**', route => route.fulfill({ status: 404, json: {} }))
    const copy = getFaqViewCopy(language), questions = copy.sections.flatMap(section => section.questions), landing = getPublicLandingCopy(language).learning

    // From the lower end of the start page to the top of the questions.
    await page.goto(server.baseUrl)
    const entry = page.getByTestId('public-landing-action-faq')
    await entry.waitFor()
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
    assert(await atTop(page) > 300, `${language}: the start page is scrolled`)
    await entry.evaluate(link => (link as HTMLElement).click())
    await page.getByTestId('faq').waitFor()
    assert.equal(await atTop(page), 0, `${language}: the questions begin at their top`)
    assert.deepEqual(await texts(page, 'main h1'), [copy.title])
    assert.deepEqual(await texts(page, 'main h2'), [...copy.sections.map(({ title }) => title), copy.contact.title], `${language}: a heading for every topic`)
    assert.deepEqual(await texts(page, 'main h3'), questions.map(({ question }) => question), `${language}: a heading for every question`)
    assert.deepEqual(await page.locator('.faq-question').evaluateAll(items => items.map(({ id }) => id)), questions.map(({ id }) => id), `${language}: every question has its address`)
    assert.deepEqual(await open(page), [], `${language}: the page begins with questions, not with answers`)

    // A speech bubble leads to its answer, also a second time.
    const [first] = copy.shortcuts, bubble = page.locator(`.faq-bubbles a[href="/faq#${first}"]`)
    await bubble.click()
    await answers(page, first, `${language}, speech bubble`)
    assert.deepEqual(await open(page), [first])
    assert.equal(await page.evaluate(() => document.activeElement?.closest('details')?.id), first, `${language}: the keyboard goes on at the answer`)
    await page.locator(`#${first} > summary`).click()
    assert.deepEqual(await open(page), [])
    await bubble.click()
    await answers(page, first, `${language}, the same speech bubble again`)

    // An opened question writes its address. After the way to another page and back it is open again.
    await page.locator('#requirements > summary').press('Enter')
    await page.waitForFunction(() => location.hash === '#requirements')
    assert.deepEqual(await open(page), questions.map(({ id }) => id).filter(id => id === first || id === 'requirements'), `${language}: an answer stays open beside another`)
    await page.locator('#requirements').getByRole('link', { name: landing.access.compareAction }).click()
    await page.getByTestId('coach-setup').waitFor()
    assert.equal(await atTop(page), 0, `${language}: the comparison begins at its top`)
    assert.deepEqual(await texts(page, 'main h1'), [landing.access.compareAction])
    await page.goBack()
    await page.getByTestId('faq').waitFor()
    await answers(page, 'requirements', `${language}, way back`)

    // The comparison leads on to the guide of each coach.
    await page.goForward()
    for (const { guide } of getCoachProviderMatrixCopy(language).coaches) {
      await page.getByTestId('coach-comparison').getByRole('link', { name: guide.label }).click()
      await answers(page, guide.to.split('#')[1], `${language}, comparison`)
      await page.goBack()
    }

    // An address that somebody passed on opens its answer, and the other language keeps it open.
    await page.goto(`${server.baseUrl}/faq#under-18`)
    await answers(page, 'under-18', `${language}, address`)
    await page.getByRole('button', { name: language === 'de' ? 'EN' : 'DE', exact: true }).click()
    await page.getByRole('heading', { level: 1, name: getFaqViewCopy(language === 'de' ? 'en' : 'de').title }).waitFor()
    assert.deepEqual(await open(page), ['under-18'], `${language}: the answer stays open in the other language`)
    await page.getByRole('button', { name: language.toUpperCase(), exact: true }).click()
    await page.locator('.faq-topics a[href="/faq#data"]').click()
    await page.waitForFunction(() => { const top = document.getElementById('data')?.getBoundingClientRect().top; return top !== undefined && top >= 0 && top < innerHeight / 2 })
    assert(await page.locator('.faq-topics').evaluate(topics => topics.getBoundingClientRect().top >= 0), `${language}: the topics stay beside their answers`)

    // Every answer fits, from a small phone to a wide window.
    await page.evaluate(() => { for (const answer of document.querySelectorAll('details')) answer.open = true })
    for (const width of [320, 390, 800, 1000, 1440]) { await page.setViewportSize({ width, height: 800 }); await fits(page, `${language}, questions`) }
    await page.goto(`${server.baseUrl}/faq/coach-setup`)
    await page.getByTestId('coach-comparison').waitFor()
    for (const width of [320, 390, 800, 1000, 1440]) { await page.setViewportSize({ width, height: 800 }); await fits(page, `${language}, comparison`) }
    // Side by side the two cards share the lines of their rows.
    const lines = await page.locator('.faq-coach dl').evaluateAll(lists => lists.map(list => [...list.children].map(row => Math.round(row.getBoundingClientRect().top))))
    assert.deepEqual(lines[0], lines[1], `${language}: a row can be compared across the cards`)
    assert.deepEqual(errors, [])
    await context.close()
  }
} finally {
  await browser?.close()
  await server.close()
}

console.log('FAQ browser tests passed: structure, addresses of the answers, ways there and back, both languages, 320 to 1440 px')
