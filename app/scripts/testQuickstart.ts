import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright'
import { readGuide } from '../src/components/quickstart/guide'
import { QUICKSTART_COPY, QUICKSTART_TIMELINES } from '../src/components/quickstartFilm/quickstartScript'
import { SHOTS } from '../src/components/quickstartFilm/quickstartShots'
import { VOICE_SECONDS } from '../src/components/quickstartFilm/quickstartVoices'
import { CHATGPT_DESKTOP_MINIMUM_PLUGIN_VERSION } from '../src/utils/chatGptDesktopBeta'
import { CLAUDE_MARKETPLACE_REPOSITORY_URL } from '../src/utils/claudePluginPublication'
import { LEARNER_START_PATH, publicMapStart } from '../src/utils/publicLearningMap'
import { checkFilmSound } from './filmSoundCheck'
import { startViteTestServer } from './viteTestServer'

const appRoot = fileURLToPath(new URL('../', import.meta.url)), languages = ['de', 'en'] as const
type Language = typeof languages[number]

// The guide and its film are one offer: they name the same steps, and both are what the pages say today.
const guides = Object.fromEntries(languages.map(language => {
  const source = readFileSync(`${appRoot}../docs/quickstart/story.${language}.md`, 'utf8'), guide = readGuide(source), copy = QUICKSTART_COPY[language]
  assert.equal(readFileSync(`${appRoot}public/story.${language}.md`, 'utf8'), source, `${language}: run scripts/deploy_story.py after a change of the guide`)
  assert.deepEqual(guide.sections.map(({ number }) => number), ['1', '2', '3', '4', null])
  assert.deepEqual(guide.sections.slice(0, 4).map(({ title }) => title), copy.scenes, `${language}: the film and the guide name the steps alike`)
  assert.equal(guide.film.label, copy.open, `${language}: the guide names the true length of the film`)
  assert(guide.sections[2].text.includes(`\`${CLAUDE_MARKETPLACE_REPOSITORY_URL}\``), `${language}: the address of the marketplace`)
  assert(guide.sections[4].text.includes(`**${CHATGPT_DESKTOP_MINIMUM_PLUGIN_VERSION}**`), `${language}: the version that ChatGPT Desktop needs`)
  const pictures = [...source.matchAll(/!\[([^\]]+)\]\(([^)]+)\)/gu)]
  assert.equal(pictures.length, 9)
  for (const [, , name] of pictures) assert(readFileSync(`${appRoot}public/${name}`).equals(readFileSync(`${appRoot}../docs/quickstart/${name}`)), `${name} is the same in the app and in the documentation`)
  return [language, guide]
})) as Record<Language, ReturnType<typeof readGuide>>

const map = publicMapStart('', 'de').courses.find(({ subject, level }) => subject === '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced' && level === 'seki')
assert(map?.name === 'Mathematik' && guides.de.sections[1].text.includes(`(https://skillpilot.com${map.path})`), 'the German guide leads to the map of its example')

for (const language of languages) {
  const shots: Record<string, Record<string, readonly number[]>> = SHOTS[language], folder = `${appRoot}src/components/quickstartFilm/shots/${language}`, files = readdirSync(folder)
  assert.deepEqual(files.map(name => name.replace('.webp', '')).sort(), Object.keys(shots).sort(), `${language}: run captureQuickstartImages.ts after a change of the pages`)
  assert(files.reduce((sum, name) => sum + statSync(`${folder}/${name}`).size, 0) <= 1250 * 1024, `${language}: not every visitor has a fast line`)
  for (const [name, places] of Object.entries(shots)) for (const [place, [left, top, width, height]] of Object.entries(places))
    assert(left >= 0 && top >= 0 && left + width <= 1180 && top + height <= 760, `${language}: "${place}" lies in the picture "${name}"`)
  const { lines, acts, end } = QUICKSTART_TIMELINES[language], words = Object.entries(lines)
  checkFilmSound('quickstart-film', language, QUICKSTART_TIMELINES[language], VOICE_SECONDS[language], QUICKSTART_COPY[language].open)
  words.forEach(([name, { at, text }], index) => assert((words[index + 1]?.[1].at ?? end) - at >= text.length / 18, `${language}: whoever hears nothing has the time to read "${name}"`))
  assert(acts.every(({ arrives, presses, leaves }, index) => arrives < presses && presses < leaves && leaves <= (acts[index + 1]?.arrives ?? end)), `${language}: the camera looks at one place after the other`)
}

const fixture = 'scripts/fixtures/coachFilmUi.html', server = await startViteTestServer(appRoot, fixture, { plugins: [react(), tailwindcss()] })
let browser: Browser | null = null
try {
  browser = await chromium.launch({ headless: true, args: ['--disable-dev-shm-usage', '--disable-gpu', '--no-sandbox'] })
  const visit = async (address: string, options: BrowserContextOptions, check: (page: Page, asked: string[]) => Promise<void>, prepare?: (page: Page) => Promise<unknown>) => {
    const context = await browser!.newContext({ locale: 'de-DE', viewport: { width: 1280, height: 800 }, ...options }), asked: string[] = [], errors: string[] = []
    try {
      const page = await context.newPage()
      page.setDefaultTimeout(20_000)
      page.on('pageerror', error => errors.push(error.stack ?? String(error)))
      // The development server wraps the address of a picture into a module; only the picture itself costs the visitor something.
      page.on('request', request => { const name = /\/(?:quickstartFilm|media)\/(.+)$/u.exec(request.url())?.[1]; if (name && !name.includes('?import')) asked.push(name) })
      await prepare?.(page)
      await page.goto(`${server.baseUrl}/${fixture}?page=${address}`)
      await check(page, asked)
      assert.deepEqual(errors, [])
    } catch (error) {
      throw errors.length ? new Error(errors.join('\n'), { cause: error }) : error
    } finally { await context.close() }
  }
  const address = (page: Page, path: string) => page.waitForFunction(wanted => document.querySelector('[data-testid=address]')?.textContent === wanted, path)
  const choice = (page: Page) => page.evaluate(() => localStorage.getItem('skillpilot_lang'))
  const film = (page: Page) => page.getByTestId('coach-film')
  /** The guide stands there with its words and all its pictures, and nothing is wider than the window. */
  const reads = async (page: Page, language: Language) => {
    const guide = page.getByTestId('quickstart'), { title, sections } = guides[language]
    await guide.getByRole('heading', { level: 1, name: title, exact: true }).waitFor()
    assert.deepEqual(await guide.getByRole('heading', { level: 2 }).allInnerTexts().then(texts => texts.map(text => text.replace(/\s+/gu, ' '))), sections.map(({ number, title: name }) => number ? `${number} ${name}` : name))
    assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1)
    for (const picture of await guide.locator('img').all()) {
      await picture.scrollIntoViewIfNeeded()
      await picture.evaluate((element: HTMLImageElement) => element.decode())
      assert(await picture.getAttribute('alt'), 'every picture is described')
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${language}: the guide fits a window of ${page.viewportSize()!.width}px`)
    return guide
  }
  /** Where the words of a picture stand, and where the picture does. */
  const places = (page: Page) => page.locator('.qs-picture').evaluateAll(pictures => pictures.map(picture => {
    const words = picture.parentElement!.querySelector('.qs-words')!.getBoundingClientRect(), { left, top } = picture.getBoundingClientRect()
    return { beside: left >= words.right, below: top >= words.bottom }
  }))

  await Promise.all([
    visit('/quickstart', { permissions: ['clipboard-read', 'clipboard-write'] }, async (page, asked) => {
      await address(page, '/quickstart/de')
      const guide = await reads(page, 'de')
      assert.equal(await choice(page), null, 'the language of an address is no choice')
      assert((await places(page)).every(({ beside }) => beside), 'on a wide page every picture stands beside its words')
      await guide.getByRole('button', { name: 'Kopieren' }).click()
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), CLAUDE_MARKETPLACE_REPOSITORY_URL)
      assert.equal(await guide.getByRole('link', { name: 'Anmeldung über Windows PowerShell' }).getAttribute('href'), 'https://enpasos.github.io/skillpilot/deploy/openai-personal-marketplace-release.de/#windows-oauth-fallback')
      await guide.getByRole('link', { name: 'Das ist dann anders' }).click()
      await page.waitForFunction(() => { const { top } = document.getElementById('mit-chatgpt-desktop-lernen-beta')!.getBoundingClientRect(); return top >= 0 && top < innerHeight })
      assert.deepEqual(asked, [], 'nothing of the film is loaded before somebody asks for it')
    }),

    visit('/quickstart/de', {}, async (page, asked) => {
      const open = page.getByTestId('quickstart-film-open'), { lines, scenes } = { ...QUICKSTART_TIMELINES.de, scenes: QUICKSTART_COPY.de.scenes }
      await open.click()
      await film(page).getByText(lines.opening.text).waitFor()
      assert(asked.includes('shots/de/home.webp') && !asked.some(name => name.startsWith('shots/en/')), 'the German film shows German pages')
      assert(asked.includes('quickstart-film/de.m4a') && !asked.includes('quickstart-film/en.m4a'), 'the German film speaks German')
      assert.equal(await page.getByText(QUICKSTART_COPY.de.origin).isVisible(), true, 'the film says where its pictures and its chat come from and that its voice is generated')
      await page.keyboard.press('ArrowRight')
      await film(page).getByText(lines.course.text).waitFor()
      await page.getByTestId('coach-film-close').click()
      await film(page).waitFor({ state: 'detached' })
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'video', 'whoever closes the film is back at its button')

      await page.clock.install()
      await open.click()
      // One picture of the film moves its clock by a quarter of a second at most, so this is the fastest way to its end.
      const end = page.getByTestId('coach-film-end'), toEnd = async () => {
        await page.getByRole('button', { name: scenes[3], exact: true }).click()
        for (let step = 0; step < 400 && !await end.isVisible(); step++) await page.clock.fastForward(250)
      }
      await toEnd()
      await page.getByTestId('quickstart-film-steps').click()
      await film(page).waitFor({ state: 'detached' })
      await page.waitForFunction(title => { const step = document.activeElement, top = step?.getBoundingClientRect().top; return step?.textContent?.includes(title) && top! >= 0 && top! < 80 }, scenes[0])
      await open.click()
      await toEnd()
      await end.getByRole('button', { name: QUICKSTART_COPY.de.start }).click()
      await address(page, LEARNER_START_PATH)
    }),

    // The voice belongs to the film, so it also ends when somebody leaves the page, for example with the button of the browser.
    visit('/quickstart/de', {}, async page => {
      await page.getByTestId('quickstart-film-open').click()
      await film(page).getByText(QUICKSTART_TIMELINES.de.lines.opening.text).waitFor()
      assert.equal(await page.evaluate('window.speaks'), true)
      await page.locator('.ls-back').evaluate((link: HTMLElement) => link.click())
      await address(page, '/')
      assert.equal(await page.evaluate('window.speaks'), false, 'no voice without its film')
    }, page => page.addInitScript(`
      // The browser of the test cannot play the track.
      Object.defineProperty(HTMLMediaElement.prototype, 'src', { get: () => 'track' })
      HTMLMediaElement.prototype.play = async () => { window.speaks = true }
      HTMLMediaElement.prototype.pause = () => { window.speaks = false }
    `)),

    // An earlier picture hangs while somebody jumps ahead: what the film shows now goes first.
    visit('/quickstart/de', {}, async page => {
      await page.getByTestId('quickstart-film-open').click()
      await page.getByRole('button', { name: QUICKSTART_COPY.de.scenes[3], exact: true }).click()
      await page.waitForRequest(request => request.url().endsWith('/shots/de/claude-start-message.webp'))
    }, page => page.route('**/shots/de/terms.webp', () => undefined)),

    visit('/quickstart/EN', { viewport: { width: 375, height: 800 } }, async page => {
      await address(page, '/quickstart/en')
      await reads(page, 'en')
      assert.equal(await choice(page), null)
      assert((await places(page)).every(({ below }) => below), 'on a phone every picture follows its words')
      /** The film keeps 80 pixels free above its cards. */
      const titleLeavesTheCardsFree = async (language: Language) => {
        await page.getByTestId('quickstart-film-open').click()
        await film(page).getByText(QUICKSTART_TIMELINES[language].lines.opening.text).waitFor()
        const { y, height } = (await page.locator('.film-title').boundingBox())!
        assert(y + height < 80, `${language}: on a phone of ${page.viewportSize()!.width}px the title of the film ends at ${y + height}px`)
        await page.keyboard.press('Escape')
        await film(page).waitFor({ state: 'detached' })
      }
      await titleLeavesTheCardsFree('en')
      await page.setViewportSize({ width: 320, height: 640 })
      await reads(page, 'en')
      await titleLeavesTheCardsFree('en')
      await page.getByRole('button', { name: 'DE', exact: true }).click()
      await address(page, '/quickstart/de')
      await reads(page, 'de')
      await titleLeavesTheCardsFree('de')
      assert.equal(await choice(page), 'de', 'the button for the language is a choice')
      await page.getByRole('link', { name: 'Startseite' }).click()
      await address(page, '/')
    }),

    // Links from other places lead straight to the film.
    visit('/quickstart/en#video', { viewport: { width: 768, height: 600 } }, async page => {
      await reads(page, 'en')
      await page.reload()
      await page.waitForFunction(() => { const button = document.getElementById('video')?.getBoundingClientRect(); return button && button.top >= 0 && button.top < innerHeight / 2 })
    }),

    // A broken address leads to the page, too.
    visit('/quickstart/de#%', {}, async page => { await reads(page, 'de') }),

    visit('/quickstart%23video', {}, async page => {
      await address(page, '/quickstart/de#video')
      await page.getByRole('alert').waitFor()
      assert.equal(await page.getByRole('link', { name: 'Startseite' }).isVisible(), true)
    }, page => page.route('**/story.de.md', route => route.fulfill({ status: 503 }))),
  ])
  console.log('The quickstart leads to the first problem in both languages, as a film and step by step.')
} finally {
  await browser?.close()
  await server.close()
}
