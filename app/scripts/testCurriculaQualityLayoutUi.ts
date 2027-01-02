import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { chromium, type Browser, type Page, type Route } from 'playwright'
import { comicCoursePathForLandscape } from '../src/utils/comicLinks'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../src/utils/curriculumDisplay'
import { goalBookDefinitionById, goalBookRoute } from '../src/utils/goalBookPublicationRegistry'
import { startViteTestServer } from './viteTestServer'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const subjectMaturities = [
  ['Mathematik', 'M7'],
  ['Physik', 'M7'],
  ['Chemie', 'M6'],
  ['Biologie', 'M7'],
  ['Informatik', 'M0'],
  ['Deutsch', 'M0'],
  ['Englisch', 'M0'],
  ['Französisch', 'M0'],
  ['Latein', 'M0'],
  ['Geschichte', 'M6'],
  ['Politik und Wirtschaft', 'M7'],
  ['Wirtschaftswissenschaften', 'M7'],
] as const
/** The goal books, the comics and the look of a subject depend on its landscape. */
const landscapes: Record<string, string> = {
  Mathematik: '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', Physik: '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a',
  Chemie: 'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0', Biologie: '08a43a1b-d97e-522c-9dfa-c950a493364e',
  Wirtschaftswissenschaften: '605bdaf6-32d5-56fd-8d92-5a80c2fd2901', 'Politik und Wirtschaft': '51b60137-46e8-5498-973e-ea38bb32f327',
}
const LINEAR_ALGEBRA = '3bdc6a37-9468-50ab-aee4-0a6180db477b'

const systemFormula = String.raw`A\mathbf{x} = \mathbf{b}`

const curriculaPayload = {
  defaultCurriculumId: CANONICAL_GYMNASIUM_ROOT_ID,
  lastUpdatedAt: '2026-08-15T00:00:00Z',
  curricula: [{
    curriculumId: CANONICAL_GYMNASIUM_ROOT_ID,
    title: 'Gymnasium (DE)',
    description: 'Gemeinsamer Einstiegspunkt für das Gymnasium in Deutschland.',
    descriptionEn: 'Overview for secondary school.',
    country: 'DE',
    region: 'DE',
    subject: '',
    totalAtomicGoals: 4635,
    totalMastered: 0,
    qualityStatus: null,
    humanTrialSubjectCount: 1,
    topLevelTopics: subjectMaturities.map(([subject]) => subject),
    subjectQuality: subjectMaturities.map(([subject, maturity]) => ({
      subject,
      landscapeId: landscapes[subject] ?? `fixture-${subject}`,
      qualityStatus: subject === 'Physik' ? 'human_trial_in_progress' : maturity !== 'M0' ? 'machine_qa' : 'experimental',
      humanTrial: subject === 'Physik' ? {
        state: 'in_progress', scopeLabel: 'Physik Hessen Sek II', scopeCoverage: 'partial', requiredGoals: 20, practicedGoals: 3,
      } : null,
      maturity,
      goals: 100,
      atomicGoals: 80,
      warnings: 0,
      failures: 0,
      ...(subject === 'Physik' && { buildingBlocks: { blocks: 167, awardedBlocks: 126 }, courses: [
        { course: 'seki', level: 'M9', buildingBlocks: { blocks: 60, awardedBlocks: 60 } },
        { course: 'gk', level: 'M8', buildingBlocks: { blocks: 52, awardedBlocks: 40 } },
        { course: 'lk', level: 'M8', buildingBlocks: { blocks: 107, awardedBlocks: 66 } },
      ] }),
      ...(subject === 'Politik und Wirtschaft' && { buildingBlocks: { blocks: 281, awardedBlocks: 147 }, courses: [
        { course: 'seki', level: 'M7', buildingBlocks: { blocks: 95, awardedBlocks: 49 } },
        { course: 'gk', level: 'M7', buildingBlocks: { blocks: 115, awardedBlocks: 70 } },
        { course: 'lk', level: 'M7', buildingBlocks: { blocks: 186, awardedBlocks: 96 } },
      ] }),
    })),
    champions: [{
      id: 'fixture-champion',
      curriculumId: CANONICAL_GYMNASIUM_ROOT_ID,
      githubId: 'fixture',
      skillpilotIdMasked: '***',
      masteredCount: 1,
      totalTopicGoals: 1,
      issuesCount: 90123,
      pullRequestsCount: 80456,
    }, {
      // A subject that has neither a course nor a book.
      id: 'informatics-champion', curriculumId: CANONICAL_GYMNASIUM_ROOT_ID, githubId: 'informatics', topicTitle: 'Informatik', masteredCount: 0, totalTopicGoals: 1,
    }],
  }, {
    curriculumId: LINEAR_ALGEBRA, title: 'Lineare Algebra', titleEn: 'Linear Algebra',
    description: `Du löst Systeme $${systemFormula}$. Du stellst Gleichungssysteme als Matrix dar und deutest ihre Lösungsmenge geometrisch. Danach untersuchst du den Spaltenraum und den Nullraum, wählst eine Basis und bestimmst die Dimension. Zum Schluss prüfst du die Zerlegung $A = LU$ anhand von Beispielen. Es folgen Aufgaben zu Eigenwerten.`,
    descriptionEn: `You solve systems $${systemFormula}$. You write a system of equations as a matrix and interpret the geometry of its solutions. You then explore the column space and the null space, choose a basis and determine the dimension. Finally, you check the factorization $A = LU$ against worked examples. Exercises on eigenvalues follow.`,
    totalAtomicGoals: 189, totalMastered: 0,
    champions: [{ id: 'algebra-champion', curriculumId: LINEAR_ALGEBRA, githubId: 'algebra', masteredCount: 0, totalTopicGoals: 1 }],
  }, {
    curriculumId: 'fixture-bachelor', title: 'Bachelor Physik', description: 'Ein Studiengang ohne Prüfstand.',
    totalAtomicGoals: 164, totalMastered: 0, qualityStatus: 'experimental', champions: [],
  }],
}
/** Every subject of the Gymnasium and the course of its own stand on the stairs. */
const STANDING = subjectMaturities.length + 1

const appRoot = fileURLToPath(new URL('../', import.meta.url))
const server = await startViteTestServer(
  appRoot,
  'scripts/fixtures/curriculaQualityLayoutUi.html',
  { plugins: [tailwindcss()] },
)

const configurePage = async (page: Page, theme = 'light', language = 'de') => {
  await page.addInitScript(({ theme, language }) => {
    localStorage.setItem('skillpilot_lang', language)
    localStorage.setItem('skillpilot_theme', theme)
  }, { theme, language })
  await page.route('**/api/ui/curricula/champions/me', (route) => route.fulfill({ status: 401, json: {} }))
  await page.route('**/api/ui/curricula/*/topics', (route) => route.fulfill({ json: [] }))
  await page.route('**/api/ui/curricula', (route) => route.fulfill({ json: curriculaPayload }))
}

/** What a course of its own is about opens right below its card, whole and with its formulas. */
const checkCourseDescription = async (page: Page, language: 'de' | 'en') => {
  const [start, end, name] = language === 'de'
    ? ['Du löst Systeme', 'Es folgen Aufgaben zu Eigenwerten.', 'Über den Kurs']
    : ['You solve systems', 'Exercises on eigenvalues follow.', 'About the course']
  const card = page.locator(`[id="${LINEAR_ALGEBRA}"]`)
  const toggle = card.getByRole('button', { name, exact: true })
  const description = page.locator('#curricula-details').getByTestId('curriculum-description')
  assert(await toggle.getAttribute('aria-expanded') === 'false' && await description.count() === 0, `the ${language} description waits until somebody asks for it`)
  await toggle.click()
  assert(await toggle.getAttribute('aria-expanded') === 'true', `the ${language} description opens`)
  const text = await description.innerText()
  assert(text.includes(start) && text.includes(end), `the ${language} description is there from its first to its last sentence`)
  assert(!text.includes('$'), `the ${language} description does not leak math delimiters`)
  const formula = description.locator('.katex').filter({ has: page.locator('annotation', { hasText: systemFormula }) })
  assert(await formula.locator('.katex-html').isVisible(), `the ${language} description renders the inline equation`)
  const boldVariables = await formula.locator('mi[mathvariant="bold"]').allTextContents()
  assert(boldVariables.join(',') === 'x,b', `the ${language} equation renders x and b as bold vectors`)
  const factorization = description.locator('.katex').filter({ has: page.locator('annotation', { hasText: 'A = LU' }) })
  assert(await factorization.locator('.katex-html').isVisible(), `the ${language} description typesets the later factorization`)
  const [above, below] = [await card.boundingBox(), await page.locator('#curricula-details').boundingBox()]
  assert(above && below && below.y >= above.y + above.height && below.y - above.y - above.height < 24, 'on a phone the description opens right below its card')
  assert(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth),
    `the ${language} course description fits the mobile viewport`)
  await toggle.click()
  assert(await toggle.getAttribute('aria-expanded') === 'false' && await description.count() === 0, `the ${language} description closes again`)
}

/** The comics are pages of their own. The way back from them ends at the course the visitor left, not at the top of the directory. */
const checkWayBackFromComics = async (browser: Browser, url: string) => {
  const page = await browser.newPage({ viewport: { width: 375, height: 664 } })
  await configurePage(page)
  await page.route('**/comics/**', (route) => route.fulfill({ contentType: 'text/html', body: '<h1>Comics</h1>' }))
  await page.goto(url)
  const link = page.locator(`[id="${LINEAR_ALGEBRA}"]`).getByTestId('curriculum-comics-link')
  await link.click()
  await page.waitForURL('**/comics/**')
  await page.goBack()
  await link.waitFor()
  await page.waitForLoadState('networkidle')
  const box = await link.boundingBox()
  assert(box && box.y >= 0 && box.y + box.height <= 664, `the way back from the comics ends at their course, not at ${box?.y}`)
  await page.close()
}

const loadFailureCases: { name: string; respond: (route: Route) => Promise<void> }[] = [
  {
    name: 'HTTP 500 JSON error',
    respond: (route) => route.fulfill({ status: 500, json: {
      status: 500, error: 'Internal Server Error', path: '/api/ui/curricula',
    } }),
  },
  {
    name: 'HTTP 500 with an empty curricula array',
    respond: (route) => route.fulfill({ status: 500, json: { curricula: [] } }),
  },
  {
    name: 'HTTP 200 without curricula',
    respond: (route) => route.fulfill({ json: { lastUpdatedAt: curriculaPayload.lastUpdatedAt } }),
  },
  {
    name: 'HTTP 200 with nonarray curricula',
    respond: (route) => route.fulfill({ json: { curricula: {} } }),
  },
  {
    name: 'HTTP 200 with a null curriculum',
    respond: (route) => route.fulfill({ json: { curricula: [null] } }),
  },
  {
    name: 'HTTP 200 with unavailable champions',
    respond: (route) => route.fulfill({ json: {
      curricula: [{ ...curriculaPayload.curricula[0], champions: null }],
    } }),
  },
  {
    name: 'network failure',
    respond: (route) => route.abort('failed'),
  },
  {
    name: 'HTML response',
    respond: (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><h1>Unavailable</h1>' }),
  },
  {
    name: 'invalid JSON response',
    respond: (route) => route.fulfill({ contentType: 'application/json', body: '{"curricula":' }),
  },
]

const loadingCopy = {
  de: {
    error: 'Die Curricula konnten nicht geladen werden. Bitte versuche es erneut.',
    retry: 'Erneut versuchen',
    noData: 'Noch keine Curricula verfügbar.',
    home: 'Startseite',
  },
  en: {
    error: 'The curricula could not be loaded. Please try again.',
    retry: 'Retry',
    noData: 'No curricula available yet.',
    home: 'Home',
  },
} as const

const testLoadingFailures = async (browser: Browser) => {
  await Promise.all((['de', 'en'] as const).map(async (language) => {
    const copy = loadingCopy[language]
    // Cover every failure shape in German, then the production HTTP error and
    // successful recovery in English as well. Both use a narrow mobile viewport.
    const cases = language === 'de' ? loadFailureCases : loadFailureCases.slice(0, 1)
    for (const failure of cases) {
      const page = await browser.newPage({
        locale: language === 'de' ? 'de-DE' : 'en-US',
        viewport: { width: 375, height: 900 },
      })
      const pageErrors: string[] = []
      page.on('pageerror', (error) => pageErrors.push(`${error.name}: ${error.message}`))
      await configurePage(page, 'light', language)
      let failing = true
      let requestCount = 0
      await page.route('**/api/ui/curricula', async (route) => {
        requestCount++
        if (failing) await failure.respond(route)
        else await route.fulfill({ json: curriculaPayload })
      })
      await page.goto(`${server.baseUrl}/scripts/fixtures/curriculaQualityLayoutUi.html`)

      const alert = page.getByRole('alert')
      await alert.waitFor()
      assert(await alert.innerText() === copy.error, `${failure.name} shows a readable ${language} loading error`)
      assert(await page.getByText(copy.noData, { exact: true }).count() === 0, `${failure.name} must not imply an empty directory`)
      assert(await page.getByRole('link', { name: copy.home, exact: true }).getAttribute('href') === '/', `${failure.name} retains navigation home`)
      const retry = page.getByRole('button', { name: copy.retry, exact: true })
      assert(await retry.isVisible() && await retry.isEnabled(), `${failure.name} offers an enabled retry`)
      const pageWidth = await page.evaluate(() => ({
        client: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth,
      }))
      assert(pageWidth.scroll === pageWidth.client, `${failure.name} error and retry fit at 375px in ${language}`)
      assert(pageErrors.length === 0, `${failure.name} causes no uncaught errors: ${pageErrors.join('; ')}`)

      const requestsBeforeRetry = requestCount
      failing = false
      await retry.click()
      const card = page.getByTestId('curriculum-quality-overview-card')
      await card.waitFor()
      assert(requestCount > requestsBeforeRetry, `${failure.name} retry makes a fresh API request`)
      assert(await page.getByTestId('curriculum-quality-row').count() === STANDING, `${failure.name} retry loads the existing complete curriculum fixture`)
      assert(await page.getByRole('alert').count() === 0, `${failure.name} successful retry removes the loading error`)
      assert(await page.getByRole('button', { name: copy.retry, exact: true }).count() === 0, `${failure.name} successful retry removes the retry action`)
      assert(pageErrors.length === 0, `${failure.name} recovery causes no uncaught errors: ${pageErrors.join('; ')}`)
      await page.close()
    }

    const page = await browser.newPage({
      locale: language === 'de' ? 'de-DE' : 'en-US',
      viewport: { width: 375, height: 900 },
    })
    const pageErrors: string[] = []
    page.on('pageerror', (error) => pageErrors.push(`${error.name}: ${error.message}`))
    await configurePage(page, 'light', language)
    await page.route('**/api/ui/curricula', (route) => route.fulfill({ json: {
      defaultCurriculumId: null, lastUpdatedAt: curriculaPayload.lastUpdatedAt, curricula: [],
    } }))
    await page.goto(`${server.baseUrl}/scripts/fixtures/curriculaQualityLayoutUi.html`)
    await page.getByText(copy.noData, { exact: true }).waitFor()
    assert(await page.getByRole('alert').count() === 0, `a valid empty directory is not a loading error in ${language}`)
    assert(await page.getByRole('button', { name: copy.retry, exact: true }).count() === 0, `a valid empty directory has no error retry in ${language}`)
    assert(pageErrors.length === 0, `a valid empty directory causes no uncaught errors: ${pageErrors.join('; ')}`)
    await page.close()
  }))
}

let browser: Browser | null = null

try {
  browser = await chromium.launch({
    headless: true,
    args: [
      '--disable-background-networking',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--no-first-run',
      '--no-sandbox',
    ],
  })

  await testLoadingFailures(browser)

  const screens = [
    { width: 320, columns: 1, theme: 'light' },
    { width: 768, columns: 2, theme: 'light' },
    { width: 1024, columns: 3, theme: 'light' },
    { width: 320, columns: 1, theme: 'dark' },
  ]
  const opened = browser
  await Promise.all(screens.map(async (expected) => {
    const page = await opened.newPage({
      locale: 'de-DE',
      viewport: { width: expected.width, height: 900 },
    })
    page.setDefaultTimeout(10000)
    await configurePage(page, expected.theme)
    await page.goto(`${server.baseUrl}/scripts/fixtures/curriculaQualityLayoutUi.html`)

    const levels = page.getByTestId('curriculum-quality-overview-card')
    await levels.waitFor()
    const feedback = page.getByTestId('curricula-feedback-entry')
    assert(await feedback.isVisible(), 'anonymous visitors can reach goal feedback before Champion registration')
    assert(await page.locator('form').count() === 0, 'optional Champion registration stays closed initially')
    assert(await page.getByText('Dafür brauchst du weder ein GitHub-Konto noch eine Champion-Rolle.', { exact: true }).count() === 1,
      'goal feedback is clearly independent of GitHub and Champion registration')
    const cards = feedback.getByTestId('curricula-subject')
    const card = (subject: string) => cards.filter({ has: page.locator('strong').getByText(subject, { exact: true }) })
    const subjects = [
      ['Mathematik', 'de-gym-mathematik-bundesweit'],
      ['Physik', 'de-gym-physik-bundesweit'],
      ['Chemie', 'de-gym-chemie-bundesweit'],
      ['Biologie', 'de-gym-biologie-bundesweit'],
      ['Wirtschaftswissenschaften', 'de-gym-wirtschaftswissenschaften-bundesweit'],
      ['Politik und Wirtschaft', 'de-gym-politik-und-wirtschaft-bundesweit'],
      ['Informatik', null],
      ['Lineare Algebra', 'us-linear-algebra-mit-1806-aligned-de'],
    ] as const
    const names = (await cards.locator('strong').allInnerTexts()).map((name) => name.replaceAll('\u00ad', ''))
    assert(JSON.stringify(names) === JSON.stringify(subjects.map(([subject]) => subject)),
      `every subject with a goal book, courses or a Champion has one card, in the order of the start page: ${names.join(', ')}`)
    for (const [subject, bookId] of subjects) {
      if (bookId) assert(goalBookDefinitionById(bookId), `${subject} has its book in the publication registry`)
      const link = card(subject).getByRole('link', { name: `${subject}: ${bookId ? 'Lernziele öffnen' : 'Auf GitHub besprechen'}`, exact: true })
      const href = bookId ? goalBookRoute(bookId) : 'https://github.com/enpasos/skillpilot/issues'
      assert(await link.getAttribute('href') === href, `${subject} opens its registered goal book, and without one the honest way over GitHub`)
      await card(subject).scrollIntoViewIfNeeded()
      // What a click meets in the middle of the head of the card, and on the link to its comics.
      const met = await card(subject).evaluate((element) => {
        const box = element.getBoundingClientRect(), spot = element.querySelector('[data-testid="curriculum-comics-link"]')?.getBoundingClientRect()
        return [[box.left + box.width / 2, box.top + 30], ...(spot ? [[spot.left + spot.width / 2, spot.top + spot.height / 2]] : [])]
          .map(([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('href'))
      })
      const comics = comicCoursePathForLandscape(subject === 'Lineare Algebra' ? LINEAR_ALGEBRA : landscapes[subject] ?? '', 'de')
      assert(JSON.stringify(met) === JSON.stringify([href, ...(comics ? [comics] : [])]), `the whole card of ${subject} leads to its goals, and its comics keep their own link: ${met.join(', ')}`)
    }
    const geometry = await cards.evaluateAll((elements) => elements.map((element) => {
      const box = element.getBoundingClientRect()
      return {
        left: Math.round(box.left), top: Math.round(box.top),
        outside: Array.from(element.querySelectorAll('.cur-body *, .cur-foot *')).filter((part) => {
          const partBox = part.getBoundingClientRect()
          return partBox.width > 0 && (partBox.left < box.left || partBox.right > box.right + .5)
        }).map((part) => `${element.id}: ${part.outerHTML.slice(0, 120)}`),
        lines: [element.querySelector('.cur-body')!.getBoundingClientRect().top, element.querySelector('.cur-foot')!.getBoundingClientRect().bottom].map(Math.round).join(),
      }
    }))
    assert(geometry.every(({ outside }) => !outside.length), `names, levels and links stay inside their cards at ${expected.width}px: ${geometry.flatMap(({ outside }) => outside).join(' | ')}`)
    assert(new Set(geometry.map(({ left }) => left)).size === expected.columns, `the cards use ${expected.columns} readable columns at ${expected.width}px`)
    assert(geometry.every((one) => geometry.every((other) => one.top !== other.top || one.lines === other.lines)), 'the cards of a row share their lines')
    assert(await feedback.getByText('Größere Ideen, technische Probleme und alle weiteren Curricula haben ihren Platz auf GitHub.', { exact: true }).count() === 1,
      'other curricula retain an explicit and honest GitHub fallback')
    assert(await feedback.getByRole('link', { name: 'Auf GitHub besprechen', exact: true }).getAttribute('href') === 'https://github.com/enpasos/skillpilot/issues',
      'GitHub remains available for larger and technical topics')
    const bodyText = await page.locator('body').innerText()
    assert(!bodyText.includes('90123') && !bodyText.includes('80456'), 'API issue and pull-request counts must not become visible contribution metrics')
    assert(await levels.getByText('Lernfortschritt: 1 / 1', { exact: true }).count() === 1, 'the learning progress of a Champion of the whole Gymnasium stays visible')
    const feedbackBeforeComic = await feedback.evaluate((element) => {
      const comic = document.querySelector('img[src="/comic3/champion.de.jpg"]')
      return comic != null && (element.compareDocumentPosition(comic) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
    })
    assert(feedbackBeforeComic, 'the actionable feedback entry precedes the explanatory Champion comic')

    // The stairs: every subject stands on the step of its level, and the steps climb to M9.
    assert(await page.getByTestId('curriculum-quality-row').count() === STANDING, 'every subject stands on the stairs once')
    const steps = await levels.locator('[data-step]').evaluateAll((elements) => elements.map((element) => {
      const tread = element.querySelector('dt')!.getBoundingClientRect()
      return { level: element.getAttribute('data-step'), left: tread.left, right: Math.round(tread.right), top: tread.top,
        subjects: Array.from(element.querySelectorAll('[data-testid="curriculum-quality-row"]'), (row) => row.getAttribute('title')?.split(' · ')[0]) }
    }))
    assert(JSON.stringify(steps.map(({ level, subjects }) => [level, ...subjects])) === JSON.stringify([
      ['M9'], ['M8', 'Physik'], ['M7', 'Mathematik', 'Biologie', 'Wirtschaftswissenschaften', 'Politik und Wirtschaft'], ['M6', 'Chemie', 'Geschichte'],
      ['M5'], ['M4'], ['M3'], ['M2'], ['M1'], ['M0', 'Deutsch', 'Englisch', 'Französisch', 'Informatik', 'Latein'],
    ]), `a subject stands at the lowest level of its courses, regardless of human trial status: ${JSON.stringify(steps.map(({ level, subjects }) => [level, ...subjects]))}`)
    assert(steps.every(({ left, right, top }, index) => !index || (left < steps[index - 1].left && right === steps[0].right && top > steps[index - 1].top)),
      'the treads form stairs that climb to M9')

    const physics = card('Physik')
    const courseLines = await physics.getByTestId('school-course-quality').locator('li').evaluateAll((lines) => lines.map((line) =>
      [line.firstElementChild?.textContent, line.querySelector('[data-maturity]')?.textContent, line.querySelector('[data-testid="building-block-progress"]')?.getAttribute('aria-label')].join(' ')))
    assert(JSON.stringify(courseLines) === JSON.stringify([
      'Bis Klasse 10 M9 60 von 60 Bausteinen auf M9', 'Grundkurs M8 40 von 52 Bausteinen auf M9', 'Leistungskurs M8 66 von 107 Bausteinen auf M9',
    ]), `each course names its own level and building blocks: ${JSON.stringify(courseLines)}`)
    assert(await physics.getByText('126 / 167', { exact: false }).count() === 0, 'the total of the subject gives way to its courses')
    assert(await page.getByTestId('school-course-quality').count() === 2, 'a subject without courses claims none')
    assert(await card('Mathematik').getByText('Maschinelle QS', { exact: true }).isVisible(), 'the formerly hardcoded green subject follows server evidence')
    assert(await physics.getByText('Menschliche QS läuft', { exact: true }).isVisible(), 'a confirmed active trial has a distinct label')
    assert(await physics.getByText('Teilumfang', { exact: true }).isVisible(), 'partial scope stays explicitly qualified')
    const scope = physics.getByText('Erprobungsumfang: Physik Hessen Sek II', { exact: true })
    assert(!await scope.isVisible(), 'the scope of a trial waits for a click')
    await physics.locator('summary').click()
    assert(await scope.isVisible(), 'the scope of a trial is told in full')
    const tested = await levels.getByTestId('curriculum-quality-row').filter({ has: page.getByRole('img', { name: 'Menschliche QS läuft', exact: true }) }).allInnerTexts()
    assert(JSON.stringify(tested) === '["Physik"]', `a trial marks its own subject, never the whole Gymnasium: ${JSON.stringify(tested)}`)
    assert(await page.locator('.lucide-badge-check, .lucide-trophy').count() === 0, 'registration and 1/1 mastery alone create no completion seal')

    // Everything that stands on no level is listed, but out of the way.
    const others = page.getByTestId('other-curricula')
    const bachelor = others.getByText('Bachelor Physik', { exact: true })
    assert(!await bachelor.isVisible(), 'curricula without a level do not lengthen the page')
    await others.getByText('1 weiteres Curriculum', { exact: true }).click()
    await bachelor.click()
    assert(await others.getByText('Ein Studiengang ohne Prüfstand.', { exact: true }).isVisible() && await others.getByText('Experimentell', { exact: true }).isVisible(),
      'each of them can be read, with its status')

    const pageWidth = await page.evaluate(() => ({
      client: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
    }))
    assert(
      pageWidth.scroll === pageWidth.client,
      `page must not overflow at ${expected.width}px (${pageWidth.scroll}px > ${pageWidth.client}px)`,
    )

    if (expected.width === 320 && expected.theme === 'light') await checkCourseDescription(page, 'de')

    if (expected.width === 1024) {
      // On a wide screen the description takes a row of its own below its card, and the row above stays full.
      await card('Lineare Algebra').getByRole('button', { name: 'Über den Kurs', exact: true }).click()
      // Places in the layout, not on the screen: a card under the mouse lifts a little.
      const places = await page.evaluate((id) => [`[id="${id}"]`, '.cur-elsewhere', '#curricula-details'].map((selector) => {
        const part = document.querySelector<HTMLElement>(selector)
        return part && { top: part.offsetTop, bottom: part.offsetTop + part.offsetHeight, right: part.offsetLeft + part.offsetWidth, width: part.offsetWidth }
      }), LINEAR_ALGEBRA)
      const [algebra, tile, details] = places
      assert(algebra && tile && details && tile.top === algebra.top && details.top >= algebra.bottom && details.width > 2 * algebra.width && Math.abs(tile.right - details.right) <= 1,
        `the last tile fills the row of the card, and the description spans the page below: ${JSON.stringify(places)}`)

      assert(await page.getByRole('button', { name: 'Mit GitHub verbinden', exact: true }).isVisible(), 'the Champion roles keep their GitHub connection, visible without opening anything')
      await page.getByRole('button', { name: 'EN', exact: true }).click()
      await page.getByRole('heading', { name: 'Improve curricula together', exact: true }).waitFor()
      assert(await page.getByText('You need neither a GitHub account nor a Champion role.', { exact: true }).count() === 1, 'English copy preserves the public-feedback boundary')
      assert(await cards.locator('strong').first().innerText() === 'Linear Algebra', 'as on the start page, English begins with the courses that need no Gymnasium')
      assert(await feedback.getByText('Larger ideas, technical problems and all other curricula have their place on GitHub.', { exact: true }).count() === 1, 'English GitHub copy names the same fallback')
      assert(await page.getByRole('button', { name: 'Connect with GitHub', exact: true }).isVisible(), 'English Champion registration keeps the same action')
      assert(await levels.getByText('Learning progress: 1 / 1', { exact: true }).count() === 1, 'English learning progress remains visible')
      assert(await feedback.getByRole('link', { name: 'Mathematics: Open learning goals', exact: true }).getAttribute('href') === goalBookRoute('de-gym-mathematik-bundesweit'), 'English feedback uses the same actual mathematics book')
      assert(await feedback.getByRole('link', { name: 'Economics: Open learning goals', exact: true }).getAttribute('href') === goalBookRoute('de-gym-wirtschaftswissenschaften-bundesweit'), 'English feedback opens the registered Economics book')
      assert(await feedback.getByRole('link', { name: 'Linear Algebra: Open learning goals', exact: true }).getAttribute('href') === goalBookRoute('us-linear-algebra-mit-1806-aligned'), 'English feedback opens the English edition of Linear Algebra')
      await page.locator(`[id="${LINEAR_ALGEBRA}"]`).getByRole('button', { name: 'About the course', exact: true }).click()
      await page.setViewportSize({ width: 320, height: 900 })
      await checkCourseDescription(page, 'en')
    }

    await page.close()
  }))

  await checkWayBackFromComics(browser, `${server.baseUrl}/scripts/fixtures/curriculaQualityLayoutUi.html`)
} finally {
  try {
    await browser?.close()
  } finally {
    await server.close()
  }
}

await import('./testCurriculumChampionTrialUi')
await import('./testChampionRoleManagementUi')
console.log('curricula quality layout, champion trial and champion role management UI tests passed')
