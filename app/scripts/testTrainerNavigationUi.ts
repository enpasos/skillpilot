import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import { chromium, type BrowserContextOptions, type Locator, type Page, type Route } from 'playwright'

import { courseFor, learnerApi } from './fixtures/learnerApi'
import { learnerPlanStatus } from './fixtures/learnerPlanStatus'
import { startViteTestServer } from './viteTestServer'
import { CURRENT_TERMS_VERSION } from '../src/utils/legalTermsVersion'

// The ways through the teacher's courses: what each step writes into the history of the browser, and where back, forward, a reload and the links lead.

const rootLandscapeId = 'a0e13c56-c25f-4742-9272-3a1a603ee52e'
const mathLandscapeId = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
const physicsLandscapeId = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
/** A curriculum outside the Gymnasium. No view selects its goals. */
const landscapeId = 'trainer-navigation-landscape'
const learnerId = '11111111-2222-4333-8444-555555555555'

const goal = (id: string, title: string, contains: string[] = [], requires: string[] = []) => ({
  id,
  title,
  description: `Die lernende Person kann ${title.toLowerCase()} erklären.`,
  core: true,
  weight: 1,
  tags: [...(contains.length ? ['root'] : []), 'GK', 'LK', 'DE-HE'],
  dimensionTags: {
    framework: 'trainer-navigation-test',
    demandLevel: 'AB1',
    processCompetencies: [],
    guidingIdeas: [],
    phase: 'GLOBAL',
    area: 'Navigation',
  },
  courseLevel: 'GK+LK',
  applicability: { jurisdiction: ['DE-HE'] },
  requires,
  contains,
  examples: [],
})
const landscape = (id: string, subject: string, goals: ReturnType<typeof goal>[]) => ({
  landscapeId: id,
  curriculumId: id,
  locale: 'de-DE',
  subject,
  frameworkId: id === landscapeId ? 'trainer-navigation-test' : 'canonical-gymnasium-navigation-test',
  title: subject,
  description: 'Deterministische Testlandschaft für die Lehrkräfte-Navigation.',
  filters: [{ id: 'GK', label: 'Grundkurs' }, { id: 'LK', label: 'Leistungskurs' }],
  goals,
})
/** A subject with two goals. The second one needs the first. */
const twoGoals = (prefix: string, title: string) => [
  goal(`${prefix}-root`, title, [`${prefix}-one`, `${prefix}-two`]),
  goal(`${prefix}-one`, 'Erstes Ziel'),
  goal(`${prefix}-two`, 'Zweites Ziel', [], [`${prefix}-one`]),
]
const landscapes = [
  landscape(rootLandscapeId, 'Gymnasium', [goal('gymnasium-root', 'Gymnasium', ['mathematics-root', 'physics-root'])]),
  landscape(mathLandscapeId, 'Mathematik', twoGoals('mathematics', 'Mathematik')),
  landscape(physicsLandscapeId, 'Physik', twoGoals('physics', 'Physik')),
  landscape(landscapeId, 'Navigationstest', twoGoals('trainer', 'Navigationswurzel')),
]
const goalsOf = (id: string | null) => landscapes.find((other) => other.landscapeId === id)?.goals ?? []
/** The view that a course or the map asks for, with both goals of the subject in one block. */
const viewFor = ({ searchParams }: URL) => {
  const id = searchParams.get('landscapeId'), [root, ...parts] = goalsOf(id)
  return {
    viewId: `navigation-${id}`,
    landscapeId: id,
    scope: { jurisdiction: searchParams.get('jurisdiction') || undefined, schoolForm: 'Gymnasium', stage: 'SekII', courseProfile: 'LK' },
    rootNodes: [{ kind: 'structure', id: 'subject', label: root.title, children: [{ kind: 'structure', id: 'sek-ii', label: 'Sekundarstufe II', children: [
      { kind: 'structure', id: 'block', label: 'Erster Baustein', children: parts.map((part) => ({ kind: 'goalEntry', goalId: part.id })) },
    ] }] }],
  }
}

const schoolCourse = (id: string, name: string, subjectId: string) => ({
  id,
  name,
  landscapeId: subjectId,
  rootLandscapeId,
  activeFilter: 'DE-HE',
  personalConfig: { [rootLandscapeId]: { selected: true, filterId: 'DE-HE', stage: 'SekII' }, [subjectId]: { selected: true, filterId: 'LK', durationModel: 'G9' } },
  students: [{ id: learnerId, name: 'Alex' }],
})
const mathCourse = schoolCourse('navigation-mathematics', 'Mathe Q1', mathLandscapeId)
const physicsCourse = schoolCourse('navigation-physics', 'Physik Q3', physicsLandscapeId)

const appRoot = fileURLToPath(new URL('../', import.meta.url))
const fixtureEntry = 'scripts/fixtures/trainerNavigationUi.html'
const html = readFileSync(`${appRoot}${fixtureEntry}`, 'utf8')
const server = await startViteTestServer(appRoot, fixtureEntry, { plugins: [tailwindcss()] })
const browser = await chromium.launch({
  headless: true,
  args: ['--disable-background-networking', '--disable-dev-shm-usage', '--disable-gpu', '--no-first-run', '--no-sandbox'],
})

/** An address with its parameters in one order, so that only their values count. */
const inOrder = (address: string) => {
  const { pathname, searchParams } = new URL(address, server.baseUrl)
  searchParams.sort()
  return `${pathname}${searchParams.size ? `?${searchParams}` : ''}`
}
type Answer = (route: Route, url: URL) => Promise<void> | undefined
/** The page of the part that runs. */
let current: Page | undefined
/** What this browser knows about the person. A teacher has accepted the terms and was in the area before. */
const teacher = { skillpilot_terms_accepted_version: CURRENT_TERMS_VERSION, skillpilot_role: 'trainer' }
/** The app at its own addresses, for somebody with these courses in this browser. */
const openTrainer = async (courses: readonly object[], answer: Answer = () => undefined, { known = teacher, first = '/trainer', ...options }: BrowserContextOptions & { known?: Record<string, string>; first?: string } = {}) => {
  const context = await browser.newContext({ locale: 'de-DE', viewport: { width: 1280, height: 800 }, ...options })
  // tsx marks named functions with this helper, also those that run in the page.
  await context.addInitScript('globalThis.__name = value => value')
  await context.addInitScript(({ stored, known }) => {
    // Every change of the history, by the app or by the browser. The notes survive a reload.
    const note = (kind: string) => sessionStorage.setItem('test_history', `${sessionStorage.getItem('test_history') ?? ''}${kind} ${location.pathname}${location.search}\n`)
    const { pushState, replaceState } = history
    history.pushState = function (...change) { pushState.apply(this, change); note('push') }
    history.replaceState = function (...change) { replaceState.apply(this, change); note('replace') }
    window.addEventListener('popstate', () => note('pop'))
    if (localStorage.getItem('skillpilot_lang')) return
    localStorage.setItem('skillpilot_lang', 'de')
    for (const key in known) localStorage.setItem(key, known[key])
    localStorage.setItem('skillpilot_classes', stored)
    // A course is open from the last visit. The list of the courses comes all the same.
    localStorage.setItem('skillpilot_active_class', JSON.parse(stored)[0].id)
  }, { stored: JSON.stringify(courses), known })
  const page = current = await context.newPage(), errors: string[] = []
  page.setDefaultTimeout(15_000)
  // The first page waits until the test server has compiled every file of the area.
  page.setDefaultNavigationTimeout(60_000)
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/api/ui/**', async (route) => {
    const url = new URL(route.request().url()), { pathname, searchParams } = url
    const closureId = /^\/api\/ui\/landscapes\/([^/]+)\/closure$/u.exec(pathname)?.[1]
    if (pathname === '/api/ui/landscapes') return route.fulfill({ json: { summaries: landscapes.map((other) => ({ ...other, goals: undefined })) } })
    // A subject comes with the subjects that it builds on: physics with mathematics.
    if (closureId) return route.fulfill({ json: closureId === rootLandscapeId ? landscapes.slice(0, 3) : landscapes.filter((other) => other.landscapeId === closureId || (closureId === physicsLandscapeId && other.landscapeId === mathLandscapeId)) })
    const known = answer(route, url)
    if (known) return known
    if (pathname === '/api/ui/composition-views/match' && searchParams.get('landscapeId') !== rootLandscapeId) return route.fulfill({ json: viewFor(url) })
    return route.fulfill({ status: 404, json: {} })
  })
  // Every page of the app is the same document, so a reload and an address that is opened directly work as on the real site.
  await page.route(({ pathname }) => /^\/(?:(?:trainer|explorer|learner|lernzielbuch)(?:\/.*)?)?$/u.test(pathname),
    (route) => route.request().resourceType() === 'document' ? route.fulfill({ contentType: 'text/html', body: html }) : route.fallback())
  await page.goto(`${server.baseUrl}${first}`)

  const readHistory = () => page.evaluate(() => ({ length: history.length, notes: (sessionStorage.getItem('test_history') ?? '').split('\n').filter(Boolean) }))
  const trainer = {
    page,
    overview: page.getByRole('heading', { name: 'Deine Kurse', exact: true }),
    terms: page.getByRole('heading', { name: 'Bevor du startest', exact: true }),
    startPage: page.getByTestId('public-landing-action-learning'),
    learners: page.getByRole('region', { name: 'Lernende', exact: true }),
    plan: page.getByTestId('trainer-course-plan-view'),
    course: (name: string) => page.getByRole('heading', { level: 1, name, exact: true }),
    goal: (title: string) => page.getByRole('heading', { level: 2, name: title, exact: true }),
    row: (id: string) => page.getByTestId('trainer-competence-tree-panel').locator(`[data-goal-id="${id}"]`),
    tab: (name: 'learners' | 'plan' | 'goals') => page.getByTestId(`trainer-${name}-tab`),
    press: (name: string) => page.getByRole('button', { name, exact: true }).click(),
    /** The page reaches this address, shows what belongs to it, and stays so. */
    isAt: async (address: string, shown: Locator) => {
      await page.waitForURL((url) => inOrder(url.href) === address)
      await shown.waitFor()
      await page.waitForTimeout(250)
      assert.equal(inOrder(page.url()), address, 'the address stays as it is')
      assert.equal(await shown.count(), 1)
    },
    /** What an action writes into the history of the browser, and how many entries it adds. */
    written: async (action: () => Promise<unknown>) => {
      const before = await readHistory()
      await action()
      const after = await readHistory()
      return { added: after.length - before.length, notes: after.notes.slice(before.notes.length).map((note) => note.replace(/\/.*/u, inOrder)) }
    },
    close: async () => {
      assert.deepEqual((await readHistory()).notes.filter((note) => /[?&]f=all\b/iu.test(note)), [], 'no address of the teacher area ever flashes through f=all')
      assert.deepEqual(errors, [])
      await context.close()
    },
  }
  await (known === teacher ? trainer.overview : trainer.terms).waitFor({ timeout: 60_000 })
  return trainer
}

/** Every step is one entry of the history. Back, forward and a reload find the same page again. */
async function stepsOfOneCourse() {
  const { page, overview, learners, plan, goal: shownGoal, row, tab, press, isAt, written, close } = await openTrainer([
    { id: 'navigation-other', name: 'Navigationstest', landscapeId, activeFilter: 'GK', students: [], currentGoalId: 'trainer-root' },
  ])
  const at = (goalId: string, view = '') => `/trainer${goalId && `/${goalId}`}?f=GK&l=${landscapeId}${view && `&view=${view}`}`
  const beside = (list: string, title: string) => page.locator('.tr-goal-list').filter({ has: page.getByRole('heading', { level: 3, name: list, exact: true }) }).getByRole('button', { name: title, exact: true }).click()
  const goalsOpenAt = (goalId: string) => [`push ${at('', 'goals')}`, `replace ${at(goalId)}`]
  const places: { address: string; title: string; shown: Locator; go?: () => Promise<void>; notes?: string[] }[] = [
    { address: '/trainer', title: 'Deine Kurse', shown: overview },
    { address: '/trainer?view=learners', title: 'Lernende', shown: learners, go: () => press('Kurs Navigationstest öffnen') },
    { address: at('trainer-root'), title: 'Lernziele', shown: shownGoal('Navigationswurzel'), go: () => tab('goals').click(), notes: goalsOpenAt('trainer-root') },
    { address: at('trainer-one'), title: 'Lernziele', shown: shownGoal('Erstes Ziel'), go: () => row('trainer-one').click() },
    { address: at('trainer-two'), title: 'Lernziele', shown: shownGoal('Zweites Ziel'), go: () => beside('Danach', 'Zweites Ziel') },
    { address: at('', 'plan'), title: 'Planung', shown: plan, go: () => tab('plan').click() },
    { address: at('', 'learners'), title: 'Lernende', shown: learners, go: () => tab('learners').click() },
  ]
  for (const { address, title, shown, go, notes = [`push ${address}`] } of places.slice(1)) {
    assert.deepEqual(await written(async () => { await go!(); await isAt(address, shown) }), { added: 1, notes }, `${address} adds exactly one entry`)
    assert.equal(await page.title(), `${title} | SkillPilot`, 'the tab of the browser names the page, and never the course')
  }
  for (const [move, way] of [['goBack', places.slice(0, -1).reverse()], ['goForward', places.slice(1)]] as const) for (const { address, shown } of way) {
    assert.deepEqual(await written(async () => { await page[move](); await isAt(address, shown) }), { added: 0, notes: [`pop ${address}`] }, `${move} to ${address} writes nothing`)
  }

  // The goals open where they were left. Each page survives a reload, with the way back.
  assert.deepEqual(await written(async () => { await tab('goals').click(); await isAt(at('trainer-two'), shownGoal('Zweites Ziel')) }), { added: 1, notes: goalsOpenAt('trainer-two') })
  assert.deepEqual(await written(async () => { await press('Einplanen'); await isAt(at('', 'plan'), plan) }), { added: 1, notes: [`push ${at('', 'plan')}`] }, 'a goal leads into the plan')
  await page.getByTestId('course-plan-form').getByText('Zweites Ziel', { exact: true }).waitFor()
  await page.goBack()
  await isAt(at('trainer-two'), shownGoal('Zweites Ziel'))
  await beside('Davor', 'Erstes Ziel')
  await isAt(at('trainer-one'), shownGoal('Erstes Ziel'))
  await page.reload()
  await isAt(at('trainer-one'), shownGoal('Erstes Ziel'))
  await page.goBack()
  await isAt(at('trainer-two'), shownGoal('Zweites Ziel'))
  for (const { address, shown, go } of places.slice(5)) {
    await go!()
    await isAt(address, shown)
    await page.reload()
    await isAt(address, shown)
  }

  // An older link to the plan also names a goal. A goal that the course does not have leads to the whole course.
  await page.goto(server.baseUrl + at('trainer-one', 'plan'))
  await isAt(at('trainer-one', 'plan'), plan)
  await page.goto(server.baseUrl + at('gone'))
  await isAt(at('trainer-root'), shownGoal('Navigationswurzel'))

  assert.deepEqual(await written(async () => { await press('Alle Kurse'); await isAt('/trainer', overview) }), { added: 1, notes: ['push /trainer'] }, 'the list of the courses stays open')
  assert.deepEqual(await written(async () => { await page.goBack(); await isAt(at('trainer-root'), shownGoal('Navigationswurzel')) }), { added: 0, notes: [`pop ${at('trainer-root')}`] }, 'back restores the course')
  await page.goForward()
  await isAt('/trainer', overview)
  await page.getByRole('link', { name: 'Startseite', exact: true }).click()
  await isAt('/', page.getByTestId('public-landing-action-learning'))
  await page.goBack()
  await isAt('/trainer', overview)
  await close()
}

/** The address opens the area: for a first visitor once the terms are accepted, and also in a browser that remembers a learner. */
async function waysIntoTheArea() {
  const link = `/trainer/mathematics-one?f=DE-HE&l=${mathLandscapeId}`, learner = { skillpilot_role: 'learner', skillpilot_id: 'id-of-the-teacher' }
  const { page, press, overview, terms, startPage, goal: shownGoal, isAt, written, close } = await openTrainer([mathCourse], undefined, { known: learner, first: link })
  const accept = async () => {
    await page.getByRole('checkbox', { name: /^Ich akzeptiere die Nutzungsbedingungen/u }).check()
    await press('Akzeptieren & Fortfahren')
  }
  const planCourses = page.getByTestId('public-landing-action-course-planning'), place = () => page.evaluate(() => scrollY)
  await isAt(link, terms)
  // Whoever does not want to go on gets to the start page. From there the terms are a step of their own, and the way back keeps the place.
  assert.deepEqual(await written(async () => { await press('Zurück'); await isAt('/', startPage) }), { added: 0, notes: ['replace /'] })
  await planCourses.scrollIntoViewIfNeeded()
  const before = await place()
  assert(before > 0, 'the button stands further down on the start page')
  for (const back of [() => page.goBack(), () => press('Zurück')]) {
    assert.deepEqual((await written(async () => { await planCourses.click(); await isAt('/trainer', terms) })).notes, ['push /trainer'])
    assert.equal(await place(), 0)
    await back()
    await isAt('/', startPage)
    assert.equal(await place(), before)
  }
  assert.equal(await page.evaluate(() => localStorage.getItem('skillpilot_role')), 'learner', 'nobody is a teacher before the terms are accepted')
  // The link opens what it names. The terms leave no step behind.
  await page.goto(server.baseUrl + link)
  await isAt(link, terms)
  assert.deepEqual(await written(async () => { await accept(); await isAt(link, shownGoal('Erstes Ziel')) }), { added: 0, notes: [] })
  await page.reload()
  await isAt(link, shownGoal('Erstes Ziel'))

  // One person learns and teaches in this browser. Each address opens its own area, and the way back goes through both.
  await press('Alle Kurse')
  await isAt('/trainer', overview)
  await page.getByRole('link', { name: 'Startseite', exact: true }).click()
  await isAt('/', startPage)
  await startPage.click()
  await page.waitForURL((url) => url.search === '?start=coach')
  await page.goBack()
  await isAt('/', startPage)
  await page.goBack()
  await isAt('/trainer', overview)
  assert.equal(await page.evaluate(() => localStorage.getItem('skillpilot_id')), learner.skillpilot_id, 'the teacher area leaves the ID of the learner')
  for (const move of [() => page.goto(`${server.baseUrl}/learner`), () => page.reload()]) {
    await move()
    await page.waitForTimeout(600)
    assert.equal(new URL(page.url()).pathname, '/learner', 'a link to the Cockpit opens the Cockpit')
    assert.equal(await overview.count(), 0)
  }
  await page.goBack()
  await isAt('/trainer', overview)
  await close()
}

/** A click on what is open already is no step: otherwise back seems to do nothing. */
async function openPagesAgain() {
  const { tab, press, row, learners, plan, goal: shownGoal, page, written, close } = await openTrainer([mathCourse])
  await press('Kurs Mathe Q1 öffnen')
  for (const [name, shown] of [['learners', learners], ['plan', plan], ['goals', shownGoal('Mathematik')]] as const) {
    await tab(name).click()
    await shown.waitFor()
    const again = await written(async () => { await tab(name).click(); await page.waitForTimeout(400) })
    assert.equal(again.added, 0, `${name}: the open page is not added again; got ${again.notes.join(', ')}`)
  }
  await row('mathematics-one').click()
  await shownGoal('Erstes Ziel').waitFor()
  assert.deepEqual(await written(async () => { await row('mathematics-one').click(); await page.waitForTimeout(400) }), { added: 0, notes: [] })
  await close()
}

/** The map and the goal book open from every page of a course, and their link „Kurs“ leads back to the same page. */
async function materialAndBack() {
  const { page, tab, press, row, learners, plan, goal: shownGoal, isAt, close } = await openTrainer([mathCourse])
  const link = (name: string) => page.getByRole('link', { name, exact: true }), scope = `f=DE-HE&l=${mathLandscapeId}`
  const openMap = async () => {
    await link('Lernkarte').click()
    await page.waitForURL((url) => url.pathname === '/explorer')
    await page.locator('.lum-canvas[aria-busy="false"] .react-flow__node').first().waitFor()
    const { searchParams } = new URL(page.url())
    assert.deepEqual(['l', 'course', 'map'].map((name) => searchParams.get(name)), [mathLandscapeId, 'lk', '1'], 'the map is that of the course')
  }
  await press('Kurs Mathe Q1 öffnen')
  // The page of the learners loads no curriculum, the other two have it.
  for (const [name, address, shown, go] of [
    ['learners', '/trainer?view=learners', learners, () => tab('learners').click()],
    ['plan', `/trainer?${scope}&view=plan`, plan, () => tab('plan').click()],
    ['goals', `/trainer/mathematics-root?${scope}`, shownGoal('Mathematik'), () => tab('goals').click()],
    ['goals', `/trainer/mathematics-one?${scope}`, shownGoal('Erstes Ziel'), () => row('mathematics-one').click()],
  ] as const) {
    await go()
    await isAt(address, shown)
    // Whoever has only looked at the map is back in the course as soon as it closes.
    for (const close of [() => page.getByRole('button', { name: /^Lernkarte schließen/u }).click(), () => page.keyboard.press('Escape'), () => page.goBack()]) {
      await openMap()
      await close()
      await isAt(address, shown)
      assert.equal(await tab(name).getAttribute('aria-current'), 'page')
    }
  }
  // A goal that was opened on the map is shown, and from there one link leads back.
  await openMap()
  const box = (title: string) => page.locator('.lum-canvas .react-flow__node').filter({ hasText: title })
  await box('Erster Baustein').locator('.lum-node-open').click()
  await box('Zweites Ziel').locator('.lum-node-main').dblclick()
  await page.waitForURL((url) => url.pathname === '/explorer/mathematics-two' && !url.searchParams.has('map'))
  assert.equal((await page.getByTestId('guest-start-page').innerText()).trim(), 'Kurs', 'the goal knows the course it was opened from')
  await page.getByTestId('guest-start-page').click()
  await isAt(`/trainer/mathematics-one?${scope}`, shownGoal('Erstes Ziel'))
  for (const name of ['Lernzielbuch', 'Im Lernzielbuch']) {
    await link(name).click()
    await page.waitForURL((url) => url.pathname === '/lernzielbuch')
    await link('Kurs').click()
    await isAt(`/trainer/mathematics-one?${scope}`, shownGoal('Erstes Ziel'))
  }
  assert.equal(await link('Ideen-Comics').getAttribute('href'), '/comics/mathematik')
  await close()
}

/** Each answer of the setup is an entry of the history. Typed names stay out of it, and a finished course leaves no question behind it. */
async function questionsOfANewCourse() {
  let created = 0
  const { page, overview, learners, press, isAt, written, course, close } = await openTrainer([mathCourse],
    (route, { pathname }) => pathname === '/api/ui/learners' ? route.fulfill({ json: { skillpilotId: `navigation-${++created}` } }) : undefined)
  const asks = (title: string) => page.getByRole('heading', { level: 2, name: title, exact: true }), give = (name: string | RegExp) => page.getByRole('main').getByRole('button', { name }).click()
  const names = page.getByLabel('Namen, einer pro Zeile'), title = page.getByLabel('Name des Kurses')
  for (const [shown, go] of [
    ['Was unterrichtest du?', () => press('Neuer Kurs')], ['Welcher Kurs ist es?', () => give(/^Physik$/u)], ['Wer lernt mit?', () => give(/^Leistungskurs/u)],
  ] as const) {
    assert.deepEqual(await written(async () => { await go(); await isAt('/trainer?new=1', asks(shown)) }), { added: 1, notes: ['push /trainer?new=1'] }, `${shown} is one entry`)
  }
  await names.fill('Ada Ahrens')
  await title.fill('Physik am Dienstag')
  for (const [look, goOn] of [
    [() => page.goBack(), () => page.goForward()], [() => press('Zurück'), () => page.goForward()], [() => give(/^Ändern: Niveau$/u), () => give(/^Leistungskurs/u)],
  ] as const) {
    for (const [go, shown] of [[look, 'Welcher Kurs ist es?'], [goOn, 'Wer lernt mit?']] as const) {
      await go()
      await isAt('/trainer?new=1', asks(shown))
      assert.doesNotMatch(await page.evaluate(() => JSON.stringify(history.state)), /Ada|Ahrens|Dienstag/u, 'what has been typed never goes into the history')
    }
    assert.deepEqual([await names.inputValue(), await title.inputValue()], ['Ada Ahrens', 'Physik am Dienstag'], 'the names stay while the teacher looks at an answer again')
  }
  const questions: string[] = []
  page.on('dialog', (dialog) => {
    questions.push(dialog.type())
    void dialog.accept()
  })
  await page.reload()
  assert.deepEqual(questions, ['beforeunload'], 'the browser asks before typed names are lost')
  await isAt('/trainer?new=1', asks('Wer lernt mit?'))
  assert.match((await page.locator('.tr-who .lum-course').innerText()).replaceAll('\u00ad', ''), /Physik\s+Leistungskurs/u, 'a reload keeps the answers')
  await names.fill('Ada Ahrens')
  await title.fill('Physik am Dienstag')
  await press('Kurs anlegen')
  await isAt('/trainer?view=keys', page.getByRole('heading', { name: 'SkillPilot-IDs austeilen', exact: true }))
  await page.goBack()
  await isAt('/trainer', overview)

  // A change that began in the course ends there, and its questions are gone, too.
  await press('Kurs Mathe Q1 öffnen')
  await press('Ändern')
  await isAt('/trainer?view=edit', asks('Kurs ändern'))
  await give(/^Ändern: Niveau$/u)
  await asks('Welcher Kurs ist es?').waitFor()
  await give(/^Grundkurs/u)
  await asks('Kurs ändern').waitFor()
  await press('Speichern')
  await isAt('/trainer?view=learners', learners)
  await course('Mathe Q1').waitFor()
  await page.goBack()
  await isAt('/trainer', overview)
  await close()
}

/** Back and forward lead to the course that was open there, also when another one has been opened since. */
async function betweenCourses() {
  const { page, tab, press, overview, learners, plan, goal: shownGoal, course, isAt, close } = await openTrainer([mathCourse, physicsCourse, { ...mathCourse, id: 'navigation-third', name: 'Mathe Q3' }])
  const scope = `f=DE-HE&l=${mathLandscapeId}`
  await press('Kurs Mathe Q1 öffnen')
  await isAt('/trainer?view=learners', learners)
  await tab('plan').click()
  await isAt(`/trainer?${scope}&view=plan`, plan)
  await tab('goals').click()
  await isAt(`/trainer/mathematics-root?${scope}`, shownGoal('Mathematik'))
  for (const other of ['Physik Q3', 'Mathe Q3']) {
    await press('Alle Kurse')
    await isAt('/trainer', overview)
    await press(`Kurs ${other} öffnen`)
    await isAt('/trainer?view=learners', course(other))
    await page.goBack()
    await isAt('/trainer', overview)
    await page.goBack()
    await isAt(`/trainer/mathematics-root?${scope}`, shownGoal('Mathematik'))
    assert.equal(await course('Mathe Q1').count(), 1, `back leads to the course that was open there, not to ${other}`)
  }
  // Another tab has opened another course meanwhile. A reload keeps this one.
  await page.goBack()
  await isAt(`/trainer?${scope}&view=plan`, plan)
  await page.evaluate((id) => localStorage.setItem('skillpilot_active_class', id), physicsCourse.id)
  await page.reload()
  await isAt(`/trainer?${scope}&view=plan`, plan)
  assert.equal(await course('Mathe Q1').count(), 1)
  await close()
}

/** An address and the open course can disagree. Nobody waits for ever: either another course fits the address, or the address follows the course. */
async function addressesThatDoNotFit() {
  const { page, press, overview, course, plan, goal: shownGoal, row, tab, isAt, close } = await openTrainer([mathCourse, physicsCourse])
  const at = (id: string, goalId = '', view = '') => `/trainer${goalId && `/${goalId}`}?f=DE-HE&l=${id}${view && `&view=${view}`}`
  const visit = (address: string) => page.goto(server.baseUrl + address), active = () => page.evaluate(() => localStorage.getItem('skillpilot_active_class'))
  // A link from earlier names the subject and the goal. The course that teaches it opens, although the last visit was in another one.
  await visit(at(physicsLandscapeId, 'physics-two'))
  await isAt(at(physicsLandscapeId, 'physics-two'), shownGoal('Zweites Ziel'))
  assert.deepEqual([await course('Physik Q3').count(), await active()], [1, physicsCourse.id])
  // No course has this subject, or the address names none: the open course decides.
  for (const address of [at(landscapeId, '', 'plan'), '/trainer?view=plan']) {
    await visit(address)
    await isAt(at(physicsLandscapeId, '', 'plan'), plan)
  }
  await visit(at(landscapeId, 'trainer-one'))
  await isAt(at(physicsLandscapeId, 'physics-root'), shownGoal('Physik'))

  // A course gets another subject while its learning goals are open.
  await press('Alle Kurse')
  await press('Kurs Mathe Q1 öffnen')
  await tab('goals').click()
  await row('mathematics-one').click()
  await shownGoal('Erstes Ziel').waitFor()
  await press('Ändern')
  await press('Ändern: Fach')
  await press('Physik')
  await page.getByRole('heading', { level: 2, name: 'Kurs ändern', exact: true }).waitFor()
  await press('Speichern')
  await isAt(at(physicsLandscapeId, 'physics-root'), shownGoal('Physik'))
  assert.equal(await course('Mathe Q1').count(), 1, 'the course that was changed is open, not another one with the same subject')
  await press('Alle Kurse')
  await isAt('/trainer', overview)
  await close()
}

/** A course can take whole blocks of another subject. Their goals open in it like its own. */
async function blocksOfAnotherSubject() {
  const { page, tab, press, goal: shownGoal, isAt, close } = await openTrainer([physicsCourse], (route, url) => {
    if (url.pathname !== '/api/ui/composition-views/match' || url.searchParams.get('landscapeId') !== physicsLandscapeId) return undefined
    const view = viewFor(url), [upper] = view.rootNodes[0].children
    upper.children.push({ kind: 'structure', id: 'shared', label: 'Werkzeuge aus der Mathematik', children: goalsOf(mathLandscapeId).slice(1).map((part) => ({ kind: 'goalEntry', goalId: part.id })) })
    return route.fulfill({ json: view })
  })
  const at = (goalId: string) => `/trainer/${encodeURIComponent(goalId)}?f=DE-HE&l=${physicsLandscapeId}`
  const beside = (list: string, title: string) => page.locator('.tr-goal-list').filter({ has: page.getByRole('heading', { level: 3, name: list, exact: true }) }).getByRole('button', { name: title, exact: true }).click()
  await press('Kurs Physik Q3 öffnen')
  await tab('goals').click()
  await isAt(at('physics-root'), shownGoal('Physik'))
  await beside('Gehört dazu', 'Werkzeuge aus der Mathematik')
  await shownGoal('Werkzeuge aus der Mathematik').waitFor()
  await beside('Gehört dazu', 'Zweites Ziel')
  await isAt(at('mathematics-two'), shownGoal('Zweites Ziel'))
  await beside('Davor', 'Erstes Ziel')
  await isAt(at('mathematics-one'), shownGoal('Erstes Ziel'))
  await beside('Danach', 'Zweites Ziel')
  await isAt(at('mathematics-two'), shownGoal('Zweites Ziel'))
  await page.reload()
  await isAt(at('mathematics-two'), shownGoal('Zweites Ziel'))
  // Such a goal is remembered like every other one.
  await tab('learners').click()
  await tab('goals').click()
  await isAt(at('mathematics-two'), shownGoal('Zweites Ziel'))
  await close()
}

/** The view of physics for the level that is asked for. Each level has addresses of its own, and the second section is only in the advanced course. */
const viewOfLevel = (url: URL) => {
  const level = url.searchParams.get('courseProfile') ?? '', short = level.toLowerCase(), view = viewFor(url), [first, second] = goalsOf(physicsLandscapeId).slice(1)
  const section = (id: string, label: string, goalId: string) => ({ kind: 'structure', id: `physics-${short}-${id}`, label, children: [{ kind: 'goalEntry', goalId }] })
  view.rootNodes[0].children[0].children = [section('first', 'Erster Baustein', first.id), ...(level === 'LK' ? [section('second', 'Nur im Leistungskurs', second.id)] : [])]
  return { ...view, viewId: `navigation-physics-${short}`, scope: { ...view.scope, courseProfile: level } }
}
/** The plan belongs to the course. It goes along when the course gets another level, and back again. */
async function planOfAChangedCourse() {
  const { page, tab, press, plan, course, isAt, close } = await openTrainer([physicsCourse], (route, url) =>
    url.pathname === '/api/ui/composition-views/match' && url.searchParams.get('landscapeId') === physicsLandscapeId ? route.fulfill({ json: viewOfLevel(url) }) : undefined)
  const address = `/trainer?f=DE-HE&l=${physicsLandscapeId}&view=plan`, form = page.getByTestId('course-plan-form'), rows = page.getByTestId('course-plan-block')
  const shown = () => rows.evaluateAll((all) => all.map((row) => [row.querySelector('strong')!.textContent, row.querySelector('[data-problem]')?.textContent ?? '']))
  const plans = () => page.evaluate(() => Object.keys((JSON.parse(localStorage.getItem('skillpilot_teacher_course_plans_v1') ?? '{}') as { plansByClassId?: object }).plansByClassId ?? {}))
  const change = async (level: RegExp) => {
    await press('Ändern')
    await press('Ändern: Niveau')
    await page.getByRole('button', { name: level }).click()
    await press('Speichern')
    await isAt(address, plan)
  }
  await press('Kurs Physik Q3 öffnen')
  await tab('plan').click()
  for (const topic of ['Erster Baustein', 'Nur im Leistungskurs']) {
    await press(`${topic} einplanen, 1 Lernziel`)
    await form.getByRole('button', { name: 'Speichern', exact: true }).click()
    await form.waitFor({ state: 'detached' })
  }
  const whole = [['Erster Baustein', ''], ['Nur im Leistungskurs', '']]
  assert.deepEqual(await shown(), whole)
  const [before] = await plans()
  await change(/^Grundkurs/u)
  await rows.first().getByText('1 Lernziel', { exact: true }).waitFor()
  assert.deepEqual(await shown(), [['Erster Baustein', ''], ['Ein Thema, das dieser Kurs nicht hat', 'Dieses Thema hat der Kurs nicht.']], 'the same section, and what the basic course lacks is named')
  assert.equal((await plans()).length, 1, 'the plan is there once')
  await change(/^Leistungskurs/u)
  await rows.nth(1).getByText('1 Lernziel', { exact: true }).waitFor()
  assert.deepEqual([await shown(), await plans()], [whole, [before]], 'whoever changes the course back finds everything again')

  // A browser whose storage is full keeps the plan where it is and says so.
  await page.evaluate(() => {
    const { setItem } = Storage.prototype
    Storage.prototype.setItem = function (key, value) {
      if (key === 'skillpilot_teacher_course_plans_v1') throw new Error('full')
      setItem.call(this, key, value)
    }
  })
  await change(/^Grundkurs/u)
  await page.getByText('Der Kurs ist geändert, aber sein Kursplan konnte nicht mitgehen.', { exact: false }).waitFor()
  await course('Physik Q3').waitFor()
  assert.deepEqual([await rows.count(), await plans()], [0, [before]])
  await page.reload()
  await change(/^Leistungskurs/u)
  await rows.first().waitFor()
  assert.deepEqual(await shown(), whole)
  await close()
}

/** A section that is being written is not lost by a link or by the other language. */
async function linksBesideAnOpenSection() {
  const { page, tab, press, plan, isAt, close } = await openTrainer([mathCourse])
  const address = `/trainer?f=DE-HE&l=${mathLandscapeId}&view=plan`, form = page.getByTestId('course-plan-form'), title = form.getByLabel(/^Bezeichnung/u)
  const question = page.getByRole('dialog', { name: 'Ungespeicherte Änderungen verwerfen?', exact: true }), link = (name: string) => page.getByRole('link', { name, exact: true })
  const privacy = page.getByRole('heading', { level: 1, name: /Datenschutz/u })
  await page.route(({ pathname }) => pathname.startsWith('/comics/'), (route) => route.fulfill({ contentType: 'text/html', body: '<h1>Comics</h1>' }))
  await press('Kurs Mathe Q1 öffnen')
  await tab('plan').click()
  for (const [way, arrived] of [
    [link('Lernzielbuch'), () => link('Kurs').waitFor()],
    [link('Datenschutz'), () => privacy.waitFor()],
    // A page that is no page of this app. The browser itself does not ask once more.
    [link('Ideen-Comics'), () => page.getByRole('heading', { name: 'Comics', exact: true }).waitFor()],
    [page.getByRole('button', { name: 'EN', exact: true }), () => page.getByRole('button', { name: 'Add section', exact: true }).waitFor()],
  ] as const) {
    await press('Abschnitt hinzufügen')
    await title.fill('Wiederholung')
    await way.click()
    await question.getByRole('button', { name: 'Abbrechen', exact: true }).click()
    await question.waitFor({ state: 'detached' })
    await isAt(address, form)
    assert.equal(await title.inputValue(), 'Wiederholung', 'nothing is lost')
    await way.click()
    await question.getByRole('button', { name: 'Verwerfen und wechseln', exact: true }).click()
    await arrived()
    if (new URL(page.url()).pathname === '/trainer') await press('DE')
    else await page.goBack()
    await isAt(address, plan)
    assert.equal(await form.count(), 0, `the section is gone once the page after “${await way.innerText()}” has been there`)
  }
  // Without a change nobody is asked, and the language that is shown already changes nothing.
  await press('Abschnitt hinzufügen')
  await link('Datenschutz').click()
  await privacy.waitFor()
  await page.goBack()
  await isAt(address, plan)
  await press('Abschnitt hinzufügen')
  await title.fill('Wiederholung')
  await press('DE')
  assert.deepEqual([await question.count(), await title.inputValue()], [0, 'Wiederholung'])
  await close()
}

/** While the server still counts, nobody is told that it is out of reach. */
async function answersThatComeLate() {
  let goOn = () => {}
  const late = new Promise<void>((resolve) => { goOn = resolve }), students = [{ id: learnerId, name: 'Alex' }, { id: 'navigation-bodo', name: 'Bodo' }]
  const { page, tab, press, goal: shownGoal, close } = await openTrainer([{ ...mathCourse, students }], (route, { pathname }) => pathname.startsWith('/api/ui/learners/') ? late.then(() => route.fulfill({ status: 503, json: {} })) : undefined)
  await press('Kurs Mathe Q1 öffnen')
  await tab('goals').click()
  await shownGoal('Mathematik').waitFor()
  const [alex, bodo] = students.map(({ name }) => (text: string) => page.getByRole('button', { name: `${name}: ${text}`, exact: true }).waitFor())
  await alex('Lernstand wird geladen …')
  await bodo('Lernstand wird geladen …')
  assert.equal(await page.getByText('nicht erreichbar').count(), 0)
  goOn()
  await alex('Der Lernstand ist gerade nicht erreichbar.')
  await page.getByText('Gerade nicht erreichbar: der Lernstand von Alex, Bodo.').waitFor()
  await close()
}

/** An ID gets its changed course also when the teacher has gone on to another page of SkillPilot. */
async function setupGoesOn() {
  const api = learnerApi(), student = { id: learnerId, name: 'Alex' }
  api.add(student.id, courseFor({ curriculumId: rootLandscapeId, subjects: [{ id: physicsLandscapeId, profile: 'LK' }], stage: 'SekII', jurisdiction: 'DE-HE', durationModel: 'G9' }))
  let goOn = () => {}
  const held = new Promise<void>((resolve) => { goOn = resolve })
  const { page, press, overview, learners, startPage, isAt, close } = await openTrainer([{ ...physicsCourse, students: [student] }], (route, { pathname }) => {
    if (!pathname.startsWith('/api/ui/learners/')) return undefined
    const request = route.request(), answer = () => route.fulfill({ contentType: 'application/json', ...api.respond(request.url(), request.method(), request.postData()) })
    return request.method() === 'POST' ? held.then(answer) : answer()
  })
  await press('Kurs Physik Q3 öffnen')
  await press('Ändern')
  await press('Ändern: Niveau')
  await page.getByRole('button', { name: /^Grundkurs/u }).click()
  await press('Speichern')
  await learners.getByText('Der Kurs wird eingerichtet …', { exact: true }).waitFor()
  await press('Alle Kurse')
  await isAt('/trainer', overview)
  await page.getByRole('link', { name: 'Startseite', exact: true }).click()
  await isAt('/', startPage)
  goOn()
  await page.waitForFunction(() => localStorage.getItem('skillpilot_trainer_setups') === null)
  const { profile } = api.learners.get(student.id)!.course.plan() as { profile?: unknown }
  assert(JSON.stringify(api.learners.get(student.id)!.course).includes('GK'), `the ID has the basic course; got ${JSON.stringify(profile)}`)
  await close()
}

/** Somebody with an own ID has several subjects in one course. */
const ownConfig = { [rootLandscapeId]: { selected: true, filterId: 'DE-HE', stage: 'sek2' }, [mathLandscapeId]: { selected: true, filterId: 'LK' }, [physicsLandscapeId]: { selected: true, filterId: 'LK' } }
const ownCourse = {
  id: 'navigation-own-id', name: 'Fächerübergreifende Planung', landscapeId: mathLandscapeId, rootLandscapeId, activeFilter: 'DE-HE', personalConfig: ownConfig,
  students: [{ id: learnerId, name: 'Alex', accessMode: 'learner-id' }], source: 'existing-learner',
}
const ownAnswer: Answer = (route, { pathname, searchParams }) => {
  const subjectId = searchParams.get('landscapeId'), asOf = searchParams.get('asOf')
  const [, action] = new RegExp(`^/api/ui/learners/${learnerId}(.*)$`, 'u').exec(pathname) ?? []
  if (action === '') return route.fulfill({ json: { skillpilotId: learnerId, personalCurriculum: JSON.stringify(ownConfig) } })
  if (action === '/mastery') return route.fulfill({ json: { mastery: {} } })
  if (action === '/planning-scope') {
    const goalIds = goalsOf(subjectId).slice(1).map(({ id }) => id)
    return route.fulfill({ json: { curriculumId: rootLandscapeId, landscapeId: subjectId, scopeAtomicGoalIds: goalIds, openAtomicGoalIds: goalIds,
      totalAtomicGoalCount: goalIds.length, masteredAtomicGoalCount: 0, capturedAt: new Date().toISOString() } })
  }
  if (action !== '/learning-plans') return undefined
  assert(asOf, 'the planning collection requests a dated snapshot')
  return route.fulfill({ json: { asOf, followLearningPlans: false, plans: [], status: learnerPlanStatus(asOf, [], { followLearningPlans: false, evaluable: false, resumeAvailable: false }) } })
}
async function subjectsOfOneLearner() {
  let view = Promise.resolve(), withoutView = ''
  const { page, tab, press, overview, learners, course, goal: shownGoal, isAt, written, close } = await openTrainer([ownCourse], (route, url) =>
    url.pathname === '/api/ui/composition-views/match' ? view.then(() => route.fulfill(url.searchParams.get('landscapeId') === withoutView ? { status: 204 } : { json: viewFor(url) })) : ownAnswer(route, url))
  const subject = (name: string) => page.getByTestId('trainer-learning-plan-activation').getByRole('button', { name: `Fachplan bearbeiten: ${name}`, exact: true })
  await press('Kurs Fächerübergreifende Planung öffnen')
  await tab('plan').click()
  await subject('Physik').waitFor()
  for (const [id, name] of [[physicsLandscapeId, 'Physik'], [mathLandscapeId, 'Mathematik']] as const) {
    let release = () => {}
    view = new Promise((resolve) => { release = resolve })
    const address = `/trainer?f=DE-HE&l=${id}&view=plan`
    const switched = await written(async () => {
      const asked = page.waitForRequest((request) => request.url().includes('/composition-views/match') && request.url().includes(id))
      await subject(name).focus()
      await page.keyboard.press('Enter')
      await asked
      await page.getByTestId('trainer-composition-loading').waitFor()
      assert(await subject(name).evaluate((chosen) => chosen === document.activeElement), `the keyboard stays at ${name} while its plan is loading`)
      assert.deepEqual([await course('Fächerübergreifende Planung').count(), await tab('plan').getAttribute('aria-current'), await overview.count()], [1, 'page', 0],
        `switching to ${name} keeps the course and its planning open while the view is loading`)
      release()
      await isAt(address, page.getByTestId('trainer-course-plan-view'))
    })
    assert.deepEqual(switched, { added: 0, notes: [`replace ${address}`] }, `${name} takes the place of the other subject`)
    assert.equal(await subject(name).getAttribute('aria-pressed'), 'true', `the ${name} plan is active after its delayed view resolves`)
    await page.waitForTimeout(300)
    assert(await subject(name).evaluate((chosen) => chosen === document.activeElement), `the keyboard stays at ${name} when its plan is there`)
  }

  // One subject has no learning goals to show. Nobody is stuck there: the other subjects can still be chosen, in the plan and among the goals.
  withoutView = physicsLandscapeId
  const noGoals = page.getByText('Zu diesem Kurs wurden keine passenden Lernziele gefunden.'), choice = page.getByRole('group', { name: 'Fächer', exact: true })
  await subject('Physik').click()
  await isAt(`/trainer?f=DE-HE&l=${physicsLandscapeId}&view=plan`, noGoals)
  await subject('Mathematik').click()
  await isAt(`/trainer?f=DE-HE&l=${mathLandscapeId}&view=plan`, page.getByTestId('trainer-course-plan-view'))
  await tab('goals').click()
  await shownGoal('Mathematik').waitFor()
  await choice.getByRole('button', { name: 'Physik', exact: true }).click()
  await isAt(`/trainer?f=DE-HE&l=${physicsLandscapeId}&view=goals`, noGoals)
  withoutView = ''
  for (const [name, prefix, id] of [['Mathematik', 'mathematics', mathLandscapeId], ['Physik', 'physics', physicsLandscapeId]] as const) {
    await choice.getByRole('button', { name, exact: true }).focus()
    await page.keyboard.press('Enter')
    await isAt(`/trainer/${prefix}-root?f=DE-HE&l=${id}`, shownGoal(name))
    assert(await choice.getByRole('button', { name, exact: true }).evaluate((chosen) => chosen === document.activeElement), `the keyboard stays at ${name} among the learning goals`)
  }

  // The list of the learner's subjects leads to each of them, and back leads to the one that was open there.
  for (const [name, prefix, id] of [['Mathematik', 'mathematics', mathLandscapeId], ['Physik', 'physics', physicsLandscapeId]] as const) {
    await tab('learners').click()
    await learners.getByRole('button', { name: new RegExp(`^${name}`, 'u') }).click()
    await isAt(`/trainer/${prefix}-root?f=DE-HE&l=${id}`, shownGoal(name))
  }
  await page.goBack()
  await learners.waitFor()
  await page.goBack()
  await isAt(`/trainer/mathematics-root?f=DE-HE&l=${mathLandscapeId}`, shownGoal('Mathematik'))
  await press('Alle Kurse')
  await isAt('/trainer', overview)
  await close()
}

/** A click counts also when the page is still busy with the one before, as on a slow phone. */
async function quickClicks() {
  const { page, tab, press, course, learners, plan, goal: shownGoal, isAt, written, close } = await openTrainer([ownCourse], ownAnswer)
  await press('Kurs Fächerübergreifende Planung öffnen')
  await course('Fächerübergreifende Planung').waitFor()
  // The other subject is chosen in the moment in which the learning goals appear. The page has not written its first goal into the address by then.
  const chosen = page.evaluate(() => new Promise<void>((done) => {
    const observer = new MutationObserver(() => {
      const physics = [...document.querySelectorAll<HTMLButtonElement>('[role=group] button')].find((button) => button.lastChild?.textContent === 'Physik')
      if (!physics || ![...document.querySelectorAll('h2')].some((heading) => heading.textContent === 'Mathematik')) return
      observer.disconnect()
      physics.click()
      done()
    })
    observer.observe(document.body, { childList: true, subtree: true })
  }))
  await tab('goals').click()
  await chosen
  await isAt(`/trainer/physics-root?f=DE-HE&l=${physicsLandscapeId}`, shownGoal('Physik'))

  // Two pages of the course, one click right after the other: the second one counts. After that every page can be opened as before.
  const both = (...names: ('learners' | 'plan' | 'goals')[]) => page.evaluate((ids) => ids.forEach((id) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!.click()), names.map((name) => `trainer-${name}-tab`))
  const at = (view: string) => `/trainer?f=DE-HE&l=${physicsLandscapeId}&view=${view}`
  await both('plan', 'learners')
  await isAt(at('learners'), learners)
  await tab('plan').click()
  await isAt(at('plan'), plan)
  await both('learners', 'plan')
  await isAt(at('plan'), plan)
  await both('learners', 'goals')
  await isAt(`/trainer/physics-root?f=DE-HE&l=${physicsLandscapeId}`, shownGoal('Physik'))
  // A double click is one step.
  for (const [name, address, shown] of [['learners', at('learners'), learners], ['plan', at('plan'), plan], ['goals', `/trainer/physics-root?f=DE-HE&l=${physicsLandscapeId}`, shownGoal('Physik')]] as const) {
    assert.equal((await written(async () => { await both(name, name); await isAt(address, shown) })).added, 1, `${name}: a double click adds one entry`)
  }
  await close()
}

/** On a phone the tree closes when a goal is chosen, so the goal itself is in sight. */
async function goalsOnAPhone() {
  const { page, tab, press, row, goal: shownGoal, close } = await openTrainer([mathCourse], undefined, { viewport: { width: 360, height: 740 } })
  const tree = page.getByTestId('trainer-competence-tree-panel')
  await press('Kurs Mathe Q1 öffnen')
  await tab('goals').click()
  await shownGoal('Mathematik').waitFor()
  assert.equal(await tree.getAttribute('open'), null, 'the tree is closed at first')
  await tree.getByText('Themen und Lernziele', { exact: true }).click()
  await row('mathematics-two').click()
  await shownGoal('Zweites Ziel').waitFor()
  await page.waitForTimeout(400)
  assert.equal(await tree.getAttribute('open'), null)
  const box = await shownGoal('Zweites Ziel').boundingBox()
  assert(box && box.y >= 0 && box.y + box.height <= 740, 'the chosen goal is in sight')
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nothing is wider than the phone')
  await close()
}

// Every part runs, so that one fault does not hide another.
const faults: string[] = []
try {
  for (const part of [stepsOfOneCourse, waysIntoTheArea, openPagesAgain, materialAndBack, questionsOfANewCourse, betweenCourses, addressesThatDoNotFit, blocksOfAnotherSubject, planOfAChangedCourse, linksBesideAnOpenSection, answersThatComeLate, setupGoesOn, subjectsOfOneLearner, quickClicks, goalsOnAPhone]) {
    try {
      await part()
    } catch (error) {
      faults.push(`${part.name}: ${error instanceof Error ? error.stack : String(error)}\n${current?.url()}\n${(await current?.locator('body').innerText())?.slice(0, 600)}`)
    }
  }
} finally {
  await browser.close()
  await server.close()
}
assert.equal(faults.length, 0, `\n${faults.join('\n\n')}`)
console.log('Trainer navigation UI regression test passed.')
