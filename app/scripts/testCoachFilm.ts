import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright'
import { FILM_COPY, TIMELINES } from '../src/components/coachFilm/filmScript'
import { VOICE_SECONDS } from '../src/components/coachFilm/filmVoices'
import { checkFilmSound } from './filmSoundCheck'
import { startViteTestServer } from './viteTestServer'

const appRoot = fileURLToPath(new URL('../', import.meta.url))

for (const language of ['de', 'en'] as const) checkFilmSound('coach-film', language, TIMELINES[language], VOICE_SECONDS[language], FILM_COPY[language].open)

const fixture = 'scripts/fixtures/coachFilmUi.html', server = await startViteTestServer(appRoot, fixture, { plugins: [react(), tailwindcss()] })
let browser: Browser | null = null
try {
  browser = await chromium.launch({ headless: true, args: ['--disable-dev-shm-usage', '--disable-gpu', '--no-sandbox'] })
  const visit = async (address: string, options: BrowserContextOptions, check: (page: Page, tracks: string[]) => Promise<void>, prepare?: (page: Page) => Promise<unknown>) => {
    const context = await browser!.newContext({ locale: 'de-DE', viewport: { width: 1280, height: 800 }, ...options }), tracks: string[] = [], errors: string[] = []
    try {
      const page = await context.newPage()
      page.setDefaultTimeout(20_000)
      page.on('pageerror', error => errors.push(error.stack ?? String(error)))
      page.on('request', request => { const name = /\/media\/coach-film\/(.+)$/u.exec(request.url())?.[1]; if (name && tracks.at(-1) !== name) tracks.push(name) })
      await prepare?.(page)
      await page.goto(`${server.baseUrl}/${fixture}?page=${address}`)
      await check(page, tracks)
      assert.deepEqual(errors, [])
    } catch (error) {
      throw errors.length ? new Error(errors.join('\n'), { cause: error }) : error
    } finally { await context.close() }
  }
  const film = (page: Page) => page.getByTestId('coach-film'), address = (page: Page, path: string) => page.waitForFunction(wanted => document.querySelector('[data-testid=address]')?.textContent === wanted, path)
  /** What a screen reader says about an element after its name. */
  const described = (page: Page, id: string) => page.getByTestId(id).evaluate(element => document.getElementById(element.getAttribute('aria-describedby') ?? '')?.textContent)
  const scene = async (page: Page, number: number) => { await page.waitForFunction(wanted => document.querySelector('[data-testid=coach-film]')?.getAttribute('data-scene') === wanted, String(number)) }
  const goTo = (page: Page, language: 'de' | 'en', number: number) => page.getByRole('button', { name: FILM_COPY[language].scenes[number], exact: true }).click()

  await Promise.all([
    visit('/', {}, async (page, tracks) => {
      const story = page.getByTestId('public-landing-story')
      const open = page.getByTestId('public-landing-action-film')
      assert.equal(await open.innerText(), FILM_COPY.de.open)
      assert.deepEqual(tracks, [], 'nothing of the film is loaded before somebody asks for it')
      await open.click()
      await film(page).getByText(TIMELINES.de.lines.opening.text).waitFor()
      assert.deepEqual(tracks, ['de.m4a'])
      assert.equal(await page.getByText(FILM_COPY.de.origin).isVisible(), true, 'the film says where it comes from and that its voices are generated')
      assert.equal(await described(page, 'coach-film-dialog'), FILM_COPY.de.origin, 'a screen reader says it when the film opens')
      const before = await story.getAttribute('data-scene')

      await goTo(page, 'de', 2)
      await film(page).getByText(TIMELINES.de.lines.point.text).waitFor()
      await page.keyboard.press('Space')
      assert.equal(await film(page).getAttribute('data-playing'), 'true', 'the space bar presses the button that has the focus')
      await page.locator('.film-stage').click()
      assert.equal(await film(page).getAttribute('data-playing'), 'false', 'a click on the picture stops the film')
      await page.keyboard.press('ArrowRight')
      await scene(page, 3)
      assert.equal(await film(page).getAttribute('data-playing'), 'true', 'the arrow keys lead to the next scene')

      const sound = page.getByTestId('coach-film-sound')
      if (await sound.getAttribute('data-on') === 'true') { await sound.click(); assert.equal(await sound.getAttribute('aria-label'), FILM_COPY.de.soundOn, 'the voices can be turned off') }

      await goTo(page, 'de', 0)
      await scene(page, 0)
      assert.equal(await story.getAttribute('data-scene'), before, 'the story of the start page rests behind the film')
      await page.keyboard.press('Escape')
      await film(page).waitFor({ state: 'detached' })
      await open.click()
      await page.getByTestId('coach-film-close').click()
      await film(page).waitFor({ state: 'detached' })
    }),

    visit('/', {}, async page => {
      await page.getByTestId('public-landing-action-film').click()
      await goTo(page, 'de', 5)
      const end = page.getByTestId('coach-film-end')
      await end.waitFor()
      await page.getByTestId('coach-film-close').click({ trial: true })
      await end.getByRole('button', { name: FILM_COPY.de.again }).click({ trial: true })
      await end.getByRole('button', { name: FILM_COPY.de.start }).click()
      await page.waitForFunction('document.body.dataset.started === "true"')
      await film(page).waitFor({ state: 'detached' })
    }),

    visit('/coaching', { viewport: { width: 375, height: 800 } }, async (page, tracks) => {
      await address(page, '/coaching/de')
      const play = page.getByTestId('coach-film-play')
      await play.waitFor()
      assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1)
      assert.equal(await described(page, 'coach-film-play'), FILM_COPY.de.origin, 'a screen reader says at the button that the voices are generated')
      await page.waitForTimeout(1500)
      assert.equal(await film(page).getAttribute('data-playing'), 'false', 'on its own page the film waits for a click')
      assert.deepEqual(tracks, [])
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'the page fits a phone')
      await page.getByRole('link', { name: 'English' }).click()
      await address(page, '/coaching/en')
      await play.click()
      await film(page).getByText(TIMELINES.en.lines.opening.text).waitFor()
      assert.deepEqual(tracks, ['en.m4a'], 'the English page speaks English')
      await goTo(page, 'en', 5)
      const end = page.getByTestId('coach-film-end')
      await end.waitFor()
      assert.equal(await end.getByRole('link', { name: FILM_COPY.en.start }).getAttribute('href'), '/')
      await page.getByRole('link', { name: 'Home' }).click()
      await address(page, '/')
    }),

    visit('/coaching/de', {}, async (page, tracks) => {
      await page.getByTestId('coach-film-play').click()
      await film(page).getByText(TIMELINES.de.lines.tries.text).waitFor()
      assert.deepEqual(tracks, ['de.m4a'])
      assert.equal(await page.getByTestId('coach-film-sound').getAttribute('data-on'), 'false', 'without the voices the film goes on with its words')
    }, page => page.route(/\/media\/coach-film\//u, route => route.abort('failed'))),

    visit('/coaching/de', {}, async (page, tracks) => {
      await page.getByTestId('coach-film-play').click()
      await film(page).getByText(TIMELINES.de.lines.opening.text).waitFor()
      assert.deepEqual(tracks, [], 'whoever saves data gets the voices on request')
      assert.equal(await page.getByTestId('coach-film-sound').getAttribute('data-on'), 'false')
    }, page => page.addInitScript('Object.defineProperty(navigator, "connection", { value: { saveData: true } })')),
  ])
  console.log('The coach film speaks and shows the same in both languages, on the start page and on its own page.')
} finally {
  await browser?.close()
  await server.close()
}
