import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright'
import { STORY_ARROWS, STORY_PATH, STORY_STEP, STORY_SURROUNDINGS } from '../src/components/landingStory/storyWorld'
import { storyPathAddress } from '../src/utils/publicLearningMap'
import { startViteTestServer } from './viteTestServer'

const file = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url))
const read = <T>(path: string) => JSON.parse(readFileSync(file(path), 'utf8')) as T

// What the story shows is true: every card is a goal of a course, and every step and arrow is a prerequisite of it.
type Goal = { id: string; title: string; titleEn?: string; requires?: string[] }
const canonical = 'curricula/DE/Gymnasium/canonical'
const goals = new Map(readdirSync(file(canonical)).filter(name => name.endsWith('.json'))
  .flatMap(name => read<{ goals: Goal[] }>(`${canonical}/${name}`).goals.map(goal => [goal.id, goal] as const)))
const chosen = read<Record<'path' | 'surroundings', { name: string; goal: string }[]>>('scripts/config/landing-story-pictures.json')
const goalOf = new Map<string, Goal>()
for (const [part, cards] of [['path', STORY_PATH], ['surroundings', STORY_SURROUNDINGS]] as const) {
  assert.deepEqual(chosen[part].map(({ name }) => name), cards.map(({ picture }) => picture), `the sheets hold the cards of the ${part} in their order`)
  for (const [index, card] of cards.entries()) {
    const found = [...goals.values()].filter(({ id }) => id.startsWith(chosen[part][index].goal))
    assert.equal(found.length, 1, `${card.picture} stands for one goal`)
    assert.deepEqual(card.title, { de: found[0].title, en: found[0].titleEn }, `${card.picture} has the title of its goal`)
    goalOf.set(card.picture, found[0])
  }
}
const buildsOn = (later: Goal, earlier: Goal, seen = new Set<string>()): boolean => (later.requires ?? []).some(id =>
  id === earlier.id || (!seen.has(id) && goals.has(id) && buildsOn(goals.get(id)!, earlier, seen.add(id))))
for (const [from, to] of [...STORY_PATH.slice(1).map((card, index) => [STORY_PATH[index].picture, card.picture]), ...STORY_ARROWS])
  assert(buildsOn(goalOf.get(to)!, goalOf.get(from)!), `${to} builds on ${from}`)
for (const language of ['de', 'en'] as const)
  assert(storyPathAddress(language)!.endsWith(goalOf.get(STORY_PATH[STORY_STEP].picture)!.id.slice(0, 8)), 'the action of the second scene leads to the step of the photos')

// Not every visitor has a fast line.
const kilobytes = (name: string) => {
  const path = file(`app/public/images/story/${name}.webp`)
  assert(existsSync(path), `${name} exists`)
  return statSync(path).size / 1024
}
const sum = (...names: string[]) => names.reduce((all, name) => all + kilobytes(name), 0)
assert(sum('cards-small') <= 40, 'the first pictures come within a moment')
assert(sum('cards-small', 'cards-path', 'cards-surroundings', 'paper', 'coach') <= 500, 'the whole story stays below 500 KB')
assert(sum('cards-small', 'paper-small', 'coach-small') <= 120, 'whoever saves data gets it for less')

const appRoot = fileURLToPath(new URL('../', import.meta.url)), fixture = 'scripts/fixtures/sessionSetupCompletionUi.html'
const server = await startViteTestServer(appRoot, fixture, { plugins: [tailwindcss()] })
let browser: Browser | null = null
try {
  browser = await chromium.launch({ headless: true, args: ['--disable-dev-shm-usage', '--disable-gpu', '--no-sandbox'] })
  const pictures = (seen: string[]) => [...new Set(seen)].sort()
  const visit = async (options: BrowserContextOptions, check: (page: Page, asked: string[]) => Promise<void>, prepare?: (page: Page) => Promise<unknown>, language = 'de') => {
    const context = await browser!.newContext({ locale: 'de-DE', viewport: { width: 375, height: 800 }, ...options })
    try {
      await context.addInitScript(`localStorage.setItem('skillpilot_lang', '${language}')`)
      // Counts every surface that is painted and every word that is drawn on one of them.
      await context.addInitScript(`window.__painted = 0; window.__words = []
        const create = document.createElement.bind(document)
        document.createElement = (name, options) => { if (String(name).toLowerCase() === 'canvas') window.__painted++; return create(name, options) }
        const write = CanvasRenderingContext2D.prototype.fillText
        CanvasRenderingContext2D.prototype.fillText = function (text, ...rest) { if (window.__words.length < 5000) window.__words.push(String(text)); return write.call(this, text, ...rest) }`)
      const page = await context.newPage(), asked: string[] = [], errors: string[] = []
      page.setDefaultTimeout(15_000)
      page.on('pageerror', error => errors.push(String(error)))
      page.on('request', request => { const name = /\/images\/story\/(.+)\.webp$/u.exec(request.url())?.[1]; if (name) asked.push(name) })
      await page.clock.install()
      await prepare?.(page)
      await page.goto(`${server.baseUrl}/${fixture}`)
      await page.addStyleTag({ url: `${server.baseUrl}/src/index.css` })
      await page.getByTestId('public-landing-story').waitFor()
      await check(page, asked)
      assert.deepEqual(errors, [])
    } finally { await context.close() }
  }
  const scene = (page: Page) => page.getByTestId('public-landing-story').getAttribute('data-scene')
  /** Lets the time of the page run, in the steps of a slow device, and tells when each scene began. */
  const watch = async (page: Page, seconds: number) => {
    const begins: [string, number][] = []
    for (let at = 0; at < seconds; at += .5) {
      const now = await scene(page)
      if (begins.at(-1)?.[0] !== now) begins.push([now!, at])
      await page.clock.runFor(500)
    }
    return begins
  }
  const all = ['cards-path', 'cards-small', 'cards-surroundings']
  const pause = (page: Page) => page.clock.pauseAt(new Date(Date.now() + 3_600_000))

  await Promise.all([
    visit({}, async (page, asked) => {
      await page.waitForLoadState('networkidle')
      const begins = await watch(page, 36)
      assert.deepEqual(begins.map(([name]) => name).slice(-5).toSorted(), ['coach', 'done', 'map', 'paper', 'path'], 'the story runs by itself, through all scenes and on to the first one')
      assert.deepEqual(pictures(asked), [...all, 'coach-small', 'paper-small'], 'a phone gets small photos')
      const painted = await page.evaluate('window.__painted') as number
      assert(painted > STORY_PATH.length + STORY_SURROUNDINGS.length, 'the counting works')
      await watch(page, 10)
      assert.equal(await page.evaluate('window.__painted'), painted, 'a card is painted once and then only moved')
      assert.equal(await page.getByTestId('public-landing-story').locator('*').count() < 12, true, 'the map consists of one surface, not of many elements')

      await page.getByTestId('public-landing-story-toggle').click()
      const still = await scene(page)
      assert.equal((await watch(page, 12)).length, 1, 'a visitor can stop the story')
      assert.equal(await scene(page), still)
      await page.getByTestId('public-landing-story-paper').click()
      assert.deepEqual((await watch(page, 8)).map(([name]) => name), ['paper'], 'a chosen scene stays while the story stands still')
      await page.getByTestId('public-landing-story-toggle').click()
      assert.deepEqual((await watch(page, 6)).map(([name]) => name), ['paper', 'coach'], 'and it goes on from there')
    }, pause),

    visit({ reducedMotion: 'reduce' }, async (page) => {
      assert.equal(await page.getByTestId('public-landing-story').getAttribute('data-playing'), 'false', 'less motion: the story waits for a click')
      assert.equal((await watch(page, 12)).length, 1)
      await page.getByTestId('public-landing-story-coach').click()
      assert.equal(await scene(page), 'coach', 'but every scene can be looked at')
    }, pause),

    visit({}, async (page) => {
      const begins = await watch(page, 38)
      assert(begins.some(([name]) => name === 'done'), 'without the photos the story goes on')
      assert(begins.some(([name], index) => name === 'map' && index > 0))
    }, async page => { await pause(page); await page.route(/\/images\/story\/(paper|coach)/u, route => route.abort('failed')) }),

    visit({ viewport: { width: 1400, height: 900 } }, async (page, asked) => {
      await page.getByTestId('public-landing-story-coach').click()
      await page.waitForFunction('window.__words.includes("together!")')
      const words = await page.evaluate('window.__words') as string[]
      assert(words.includes('Mathematics') && !words.includes('Mathematik'), 'the English page tells the story in English')
      assert(asked.includes('coach'), 'a wide stage gets the sharp photo')
      assert.equal(await page.getByTestId('public-landing-story').locator('canvas').evaluate(element => (element as HTMLCanvasElement).width * (element as HTMLCanvasElement).height <= 3.3e6), true, 'no stage has more pixels than a small laptop can fill')
    }, undefined, 'en'),

    visit({}, async (page, asked) => {
      await page.waitForLoadState('networkidle')
      await page.getByTestId('public-landing-story-coach').click()
      await page.waitForLoadState('networkidle')
      assert.deepEqual(pictures(asked), ['cards-small', 'coach-small', 'paper-small'], 'whoever saves data gets only the small pictures')
    }, page => page.addInitScript('Object.defineProperty(navigator, "connection", { value: { saveData: true } })')),
  ])
  console.log('The story of the start page is true to the courses, light, and runs by itself.')
} finally {
  await browser?.close()
  await server.close()
}
