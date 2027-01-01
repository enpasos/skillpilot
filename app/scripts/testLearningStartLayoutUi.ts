import tailwindcss from '@tailwindcss/vite'
import { chromium, type Page } from 'playwright'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../src/utils/curriculumDisplay'
import type { LearningStartView } from '../src/utils/learningStart'
import { assert, generatedLearnerId, LINEAR_ALGEBRA, noErrors, schoolOf, startLearnerPages } from './fixtures/learnerPages'

// Every word of the way into learning stays inside its box and no page is wider than its screen, from the narrowest phone to a
// wide window. Long names decide here: „Wirtschaftswissenschaften“, „Baden-Wuerttemberg“, „Advanced course“.

const WIDTHS = [320, 360, 390, 480, 600, 720, 820, 900, 1000, 1100, 1200, 1260, 1440]

const shown = (page: Page, view: LearningStartView) => page.waitForFunction((name) => document.querySelector<HTMLElement>('.ls')?.dataset.view === name, view)

/** The words that run out of their box, each with the number of pixels. */
const cutWords = (page: Page) => page.evaluate(() => {
  const boxes = document.querySelectorAll('.lum-course, .landing-courses-all, .ls-lands button, .ls-levels label, .ls-choice label, .ls-next, .ls-pill')
  const cut = [...boxes].filter(box => box.getBoundingClientRect().width).flatMap((box) => {
    const edge = box.getBoundingClientRect().right, texts = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), found: string[] = []
    for (let text = texts.nextNode(); text; text = texts.nextNode()) {
      const range = document.createRange()
      range.selectNodeContents(text)
      const over = Math.max(0, ...[...range.getClientRects()].map(part => part.right)) - edge
      if (over > .5) found.push(`„${text.textContent?.replaceAll('\u00ad', '')}“ by ${Math.ceil(over)} px`)
    }
    return found
  })
  const wide = document.documentElement.scrollWidth - window.innerWidth
  return wide > 0 ? [...cut, `the page by ${wide} px`] : cut
})

const { server, openContext, openStartPage } = await startLearnerPages({ plugins: [tailwindcss()] })
const browser = await chromium.launch({ headless: true, args: ['--disable-background-networking', '--disable-dev-shm-usage', '--disable-gpu', '--no-first-run', '--no-sandbox'] })

try {
  const failures = (await Promise.all((['de', 'en'] as const).map(async (language) => {
    const context = await openContext(browser, { reducedMotion: 'reduce', viewport: { width: 1280, height: 900 } })
    await context.addInitScript((lang) => { localStorage.setItem('skillpilot_lang', lang) }, language)
    const learner = await openStartPage(context), { page } = learner, found: string[] = []
    await page.addStyleTag({ url: `${server.baseUrl}/src/index.css` })
    await page.getByTestId('public-landing-action-learning').click()
    const fits = async (view: LearningStartView) => {
      await shown(page, view)
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 })
        await page.evaluate(() => new Promise(resolve => { requestAnimationFrame(() => requestAnimationFrame(resolve)) }))
        found.push(...(await cutWords(page)).map(words => `${language}, ${view}, ${width} px: ${words}`))
      }
      await page.setViewportSize({ width: 1280, height: 900 })
    }
    const next = () => page.locator('.ls-view .ls-next').last().click()

    await fits('courses')
    await page.locator('.landing-courses-all').click()
    await fits('jurisdiction')
    await page.locator('.ls-lands button', { hasText: /^Hess/u }).click()
    await fits('durationModel')
    await page.locator('.ls-answers button').last().click()
    await fits('stage')
    await page.locator('.ls-answers button').nth(1).click()
    await shown(page, 'subject')
    for (const subject of [/^Mathemati/u, /^Physi/u, /^(?:Wirtschaft|Econom)/u]) await page.locator('.ls-subjects button', { hasText: subject }).click()
    await fits('subject')
    await next()
    await shown(page, 'levels')
    for (const subject of await page.locator('.ls-levels fieldset').all()) await subject.locator('label').last().click()
    await fits('levels')
    await next()
    await fits('key')
    await next()
    await fits('start')
    // Beside another course the whole school stands in one box.
    await page.locator('.ls-own-course button').last().click()
    await shown(page, 'courses')
    await page.locator('.lum-course', { hasText: /Linear/u }).click()
    await next()
    await page.getByTestId('kept-course').waitFor()
    await fits('start')
    // The other courses stand above the first choice as long as no curriculum is selected, and below a question of a setup that is not finished.
    const fitsWithOthers = async (view: LearningStartView, ...selected: [curriculumId: string, setup?: ReturnType<typeof schoolOf>]) => {
      learner.apiMetrics.elsewhere(generatedLearnerId, ...selected)
      await page.goto(`${server.baseUrl}/?start=coach`)
      await page.addStyleTag({ url: `${server.baseUrl}/src/index.css` })
      await page.getByTestId('kept-course').first().waitFor()
      await fits(view)
    }
    await fitsWithOthers('courses', '')
    learner.apiMetrics.elsewhere(generatedLearnerId, LINEAR_ALGEBRA)
    await fitsWithOthers('durationModel', CANONICAL_GYMNASIUM_ROOT_ID, schoolOf({ jurisdiction: 'DE-HE' }))
    noErrors(learner, `${language} layout`)
    await context.close()
    return found
  }))).flat()
  assert(failures.length === 0, `words run out of their box:\n${failures.join('\n')}`)
} finally {
  await browser.close()
  await server.close()
}

console.log(`learning start layout UI tests passed (11 pages, ${WIDTHS.length} widths, 2 languages)`)
