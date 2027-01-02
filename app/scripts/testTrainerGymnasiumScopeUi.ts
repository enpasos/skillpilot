import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import { chromium, type Browser, type Page } from 'playwright'
import { expect } from 'playwright/test'

import { completePlan, CourseBackend, follow } from './fixtures/courseBackend'
import { startViteTestServer } from './viteTestServer'
import { wishOf, type CourseWish } from '../src/utils/courseWish'
import { CURRENT_TERMS_VERSION } from '../src/utils/legalTermsVersion'

const appRoot = fileURLToPath(new URL('../', import.meta.url))
const source = (relativePath: string) => readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8')

const appSource = source('src/App.tsx')
const setupSource = source('src/components/trainer/CourseSetup.tsx')
const storageSource = source('src/utils/trainerStorage.ts')
const trainerSources = ['views/TrainerView.tsx', 'utils/trainerCourse.ts', 'utils/trainerStorage.ts',
  ...readdirSync(`${appRoot}src/components/trainer`).filter((name) => /\.tsx?$/u.test(name)).map((name) => `components/trainer/${name}`)]
  .map((path) => source(`src/${path}`))

assert(
  !appSource.includes('trainerClassSetupLandscapes')
    && !appSource.includes('trainerClassSetupRootLandscapeId')
    && setupSource.includes('useLandscapes(')
    && setupSource.includes('<CurriculumDropdown'),
  'the setup of a course owns its curriculum selection and closure without an App-level setup context',
)
assert(
  source('src/utils/curriculumParts.ts').includes('rawGoalId.slice(separatorIndex + 1)'),
  'the parts of a curriculum are found behind prefixed cross-landscape goal references',
)
assert(
  setupSource.includes('{ ...course, ...scope, name'),
  'changing a course keeps its existing learners instead of creating replacement IDs',
)
assert(
  storageSource.includes("COURSES = 'skillpilot_classes'")
    && storageSource.includes('localStorage.setItem(COURSES')
    && trainerSources.every((text) => !text.includes('/api/ui/classes')),
  'course data and name-to-SkillPilot-ID mappings remain local-only',
)

const rootLandscapeId = 'a0e13c56-c25f-4742-9272-3a1a603ee52e'
const mathLandscapeId = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
const physicsLandscapeId = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
const informaticsLandscapeId = '7d51b38c-a149-5407-bddc-d2ce7878b020'
const classId = 'trainer-gymnasium-scope-class'
const className = 'Mathe LK – Taunusgymnasium'
const studentId = '11111111-2222-4333-8444-555555555555'
const studentName = 'Erhaltene Schülerin'
const rootGoalId = 'trainer-gymnasium-root-goal'
const mathRootGoalId = 'trainer-gymnasium-math-root'
const physicsRootGoalId = 'trainer-gymnasium-physics-root'
const mathSek1DistractorGoalId = 'trainer-gymnasium-math-sek1-distractor'
const otherCourseGoalId = 'trainer-gymnasium-math-other-course'
/** The goals of the subject that the view of the course leaves out. */
const notInCourse = /Frühe Geometrie und Raumvorstellungen|Thema eines anderen Kurses/u
const mathSek2GoalId = 'trainer-gymnasium-math-sek2'
const physicsSek2GoalId = 'trainer-gymnasium-physics-sek2'

const goal = (
  id: string,
  title: string,
  contains: string[] = [],
  options: { root?: boolean; tags?: string[] } = {},
) => ({
  id,
  title,
  description: `Die lernende Person kann ${title.toLowerCase()} einordnen.`,
  core: true,
  weight: 1,
  tags: [
    ...(options.root ? ['root'] : []),
    'canonical',
    'GK',
    'LK',
    'DE-HE',
    'G8',
    'G9',
    ...(options.tags ?? []),
  ],
  dimensionTags: {
    framework: 'canonical-gymnasium-test',
    demandLevel: 'AB1',
    processCompetencies: [],
    guidingIdeas: [],
    phase: 'GLOBAL',
    area: 'Test',
  },
  courseLevel: 'GK+LK',
  applicability: { jurisdiction: ['DE-HE'] },
  requires: [],
  contains,
  examples: [],
})

const rootLandscape = {
  landscapeId: rootLandscapeId,
  locale: 'de-DE',
  subject: 'Gymnasium',
  frameworkId: 'canonical-gymnasium-overview',
  title: 'Gymnasium (DE)',
  description: 'Kanonischer Gymnasium-Einstieg.',
  filters: [
    { id: 'ALL', label: 'Alle Bundesländer' },
    { id: 'DE-HE', label: 'Hessen' },
  ],
  goals: [goal(rootGoalId, 'Gymnasium', [mathRootGoalId, physicsRootGoalId], { root: true })],
}

const courseFilters = [
  { id: 'GK', label: 'Grundkurs' },
  { id: 'LK', label: 'Leistungskurs' },
]

const mathLandscape = {
  landscapeId: mathLandscapeId,
  locale: 'de-DE',
  subject: 'Mathematik',
  frameworkId: 'canonical-gymnasium-mathematik',
  title: 'Mathematik (Gymnasium, DE)',
  description: 'Kanonische Mathematik.',
  filters: courseFilters,
  goals: [
    goal(mathRootGoalId, 'Mathematik', [mathSek1DistractorGoalId, otherCourseGoalId, mathSek2GoalId], { root: true }),
    goal(mathSek1DistractorGoalId, 'Frühe Geometrie und Raumvorstellungen', [], { tags: ['phase:SekI'] }),
    // An old stage tag already hides the goal above. Only the view hides this one.
    goal(otherCourseGoalId, 'Thema eines anderen Kurses'),
    goal(mathSek2GoalId, 'Sekundarstufe II Mathematik', [], { tags: ['phase:SekI'] }),
  ],
}

const physicsLandscape = {
  landscapeId: physicsLandscapeId,
  locale: 'de-DE',
  subject: 'Physik',
  frameworkId: 'canonical-gymnasium-physik',
  title: 'Physik (Gymnasium, DE)',
  description: 'Kanonische Physik.',
  filters: courseFilters,
  goals: [
    goal(physicsRootGoalId, 'Physik', [physicsSek2GoalId], { root: true }),
    goal(physicsSek2GoalId, 'Sekundarstufe II Physik'),
  ],
}

/** Another curriculum with two parts. Its root names their goals with the prefix of their landscape. */
const otherLandscapeId = 'trainer-other-curriculum'
const otherPart = (id: string, subject: string) => ({
  landscapeId: id, locale: 'de-DE', subject, frameworkId: 'trainer-other', title: `${subject} (Musterschule)`, description: '', filters: [] as { id: string; label: string }[],
  goals: [goal(`${id}-root`, subject, [], { root: true })],
})
const otherParts = [otherPart('trainer-other-gardening', 'Gartenbau'), otherPart('trainer-other-weaving', 'Weberei')]
const otherLandscape = {
  ...otherPart(otherLandscapeId, 'Werkstattlehre'),
  title: 'Werkstattlehre (Musterschule)',
  goals: [goal('trainer-other-goal', 'Werkstattlehre', otherParts.map(({ landscapeId }) => `${landscapeId}:${landscapeId}-root`), { root: true })],
}

const summary = ({ landscapeId, title, subject, locale, description, filters }: typeof otherLandscape, more: object) => ({
  curriculumId: landscapeId, filename: `${landscapeId}.json`, country: 'DE', region: 'DE', level: 'Sekundarstufe I + II', subject, locale, description, filters, title, ...more,
})
const summaries = [
  summary(rootLandscape, { type: 'Gymnasium', schoolType: 'Gymnasium', subjectQuality: [
    { landscapeId: mathLandscapeId, subject: 'Mathematik' },
    { landscapeId: physicsLandscapeId, subject: 'Physik' },
    { landscapeId: informaticsLandscapeId, subject: 'Informatik' },
    { landscapeId: 'trainer-gymnasium-greek', subject: 'Griechisch' },
  ] }),
  summary(otherLandscape, { type: 'Realschule', schoolType: 'Realschule' }),
]
const closures: Record<string, object[]> = {
  [rootLandscapeId]: [rootLandscape, mathLandscape, physicsLandscape],
  [mathLandscapeId]: [mathLandscape],
  [physicsLandscapeId]: [physicsLandscape],
  [otherLandscapeId]: [otherLandscape, ...otherParts],
}

const compositionView = (
  landscapeId: string,
  targetGoalId: string,
  prerequisiteOnlyGoalId?: string,
) => ({
  viewId: `trainer-test-${landscapeId}-de-he-sekii-lk`,
  landscapeId,
  scope: {
    jurisdiction: 'DE-HE',
    schoolForm: 'Gymnasium',
    stage: 'SekII',
    courseProfile: 'LK',
  },
  rootNodes: [{
    kind: 'structure',
    id: 'sek2-lk',
    label: 'Sekundarstufe II (LK)',
    children: [
      { kind: 'canonicalSubtree', goalId: targetGoalId },
      ...(prerequisiteOnlyGoalId
        ? [{ kind: 'goalEntry', goalId: prerequisiteOnlyGoalId, projectionRole: 'prerequisiteOnly' }]
        : []),
    ],
  }],
})
const views: Record<string, object> = {
  [mathLandscapeId]: compositionView(mathLandscapeId, mathSek2GoalId, mathSek1DistractorGoalId),
  [physicsLandscapeId]: compositionView(physicsLandscapeId, physicsSek2GoalId),
}

interface StoredCourse {
  id: string
  name: string
  landscapeId: string
  rootLandscapeId?: string
  activeFilter: string
  personalConfig?: Record<string, { filterId?: string; durationModel?: string }>
  students: { name: string; id: string }[]
}
const mathCourse: StoredCourse = {
  id: classId,
  name: className,
  landscapeId: mathLandscapeId,
  activeFilter: 'DE-HE',
  rootLandscapeId,
  personalConfig: {
    [rootLandscapeId]: { selected: true, filterId: 'DE-HE', stage: 'SekII' },
    [mathLandscapeId]: { selected: true, filterId: 'LK', durationModel: 'G9' },
  } as StoredCourse['personalConfig'],
  students: [{ name: studentName, id: studentId }],
}
const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds))
/** The answers that a learner has, in one line. */
const inWords = ({ jurisdiction, durationModel, stage, subjects }: CourseWish) => [jurisdiction, durationModel, stage, ...(subjects ?? []).map(({ id, profile }) => `${id === mathLandscapeId ? 'Mathematik' : 'Physik'} ${profile}`)].join(' ')

/** The server in small: curricula, views and the SkillPilot IDs with their setup. */
const installApi = async (page: Page) => {
  const learners = new Map<string, { curriculumId: string; backend: CourseBackend; focus: string[] }>()
  const server = {
    /** Everything that left the page, with its address and its content. */
    sent: [] as string[],
    /** The calls for learners, like `POST learners` or `PUT curriculum`. */
    calls: [] as string[],
    /** Lets such a call wait or fail. */
    before: undefined as ((call: string) => Promise<'fail' | void> | 'fail' | void) | undefined,
    closures: [] as string[],
    abortedClosures: [] as string[],
    viewRequests: [] as URL[],
    hasMathView: true,
    created: [] as string[],
    courseOf: (id: string) => {
      const { curriculumId, backend } = learners.get(id)!
      return inWords(wishOf(backend.plan(), curriculumId))
    },
    focusOf: (id: string) => learners.get(id)!.focus,
  }
  const existing = new CourseBackend()
  follow(existing, { curriculumId: rootLandscapeId, subjects: [{ id: mathLandscapeId, profile: 'LK' }], stage: 'SekII', jurisdiction: 'DE-HE', durationModel: 'G9' })
  learners.set(studentId, { curriculumId: rootLandscapeId, backend: existing, focus: [] })
  page.on('request', (request) => server.sent.push(`${request.method()} ${decodeURIComponent(request.url())} ${request.postData() ?? ''}`))
  page.on('requestfailed', (request) => {
    const closureId = /\/landscapes\/([^/]+)\/closure/u.exec(request.url())?.[1]
    if (closureId) server.abortedClosures.push(closureId)
  })
  await page.route('**/api/ui/**', async (route) => {
    const request = route.request(), url = new URL(request.url()), { pathname } = url
    const respond = (json: unknown) => route.fulfill({ json })
    const refuse = (status = 404) => route.fulfill({ status, json: {} })

    if (pathname === '/api/ui/landscapes') return respond({ summaries })
    const closureId = /^\/api\/ui\/landscapes\/([^/]+)\/closure$/u.exec(pathname)?.[1]
    if (closureId) {
      server.closures.push(closureId)
      return closures[closureId] ? respond(closures[closureId]) : refuse()
    }
    if (pathname === '/api/ui/composition-views/match') {
      server.viewRequests.push(url)
      await wait(150)
      const landscapeId = url.searchParams.get('landscapeId') ?? ''
      return views[landscapeId] && (server.hasMathView || landscapeId !== mathLandscapeId) ? respond(views[landscapeId]) : route.fulfill({ status: 204, body: '' })
    }

    const [, learnerId, action = 'learner'] = /^\/api\/ui\/learners(?:\/([^/]+)(?:\/(.+))?)?$/u.exec(pathname) ?? []
    if (!pathname.startsWith('/api/ui/learners')) return refuse()
    const call = `${request.method()} ${learnerId ? action : 'learners'}`
    server.calls.push(call)
    if (await server.before?.(call) === 'fail') return refuse(503)
    if (call === 'POST learners') {
      const id = `aaaaaaaa-0000-4000-8000-${String(server.created.length + 1).padStart(12, '0')}`
      server.created.push(id)
      learners.set(id, { curriculumId: '', backend: new CourseBackend(), focus: [] })
      return respond({ skillpilotId: id })
    }
    const learner = learners.get(learnerId)
    if (!learner) return refuse()
    // Only the Gymnasium asks questions.
    const plan = () => learner.curriculumId === otherLandscapeId ? completePlan() : learner.backend.plan()
    const body = request.postDataJSON() as { curriculumId: string; optionId: string; rewindId: string; goals: string[] } | null
    switch (call) {
      case 'GET learner': return respond({ skillpilotId: learnerId, selectedCurriculum: learner.curriculumId || null })
      case 'PUT curriculum': learner.curriculumId = body!.curriculumId; return respond({ status: 'updated' })
      case 'POST personalization-options': learner.backend.answer(body!.optionId); return respond(plan())
      case 'POST personalization-rewind': learner.backend.reopen(body!.rewindId); return respond(plan())
      case 'GET personalization-plan': return respond(plan())
      case 'GET mastery': return respond({ mastery: {} })
      case 'PUT planned': learner.focus = body!.goals; return respond({ goals: learner.focus })
      case 'GET planned': return respond({ goals: learner.focus })
      case 'GET planning-scope': {
        // As long as an ID has no complete course, nobody can count its learning goals.
        if (plan().stage !== 'COMPLETE') return refuse(409)
        const landscapeId = url.searchParams.get('landscapeId') ?? '', goalIds = [landscapeId === mathLandscapeId ? mathSek2GoalId : physicsSek2GoalId]
        return respond({ curriculumId: learner.curriculumId, landscapeId, scopeAtomicGoalIds: goalIds, openAtomicGoalIds: goalIds,
          totalAtomicGoalCount: 1, masteredAtomicGoalCount: 0, capturedAt: new Date().toISOString() })
      }
      default: return refuse()
    }
  })
  return server
}

const fixtureEntry = 'scripts/fixtures/trainerGymnasiumScopeUi.html'
const viteServer = await startViteTestServer(appRoot, fixtureEntry, { plugins: [tailwindcss()] })
const browser: Browser = await chromium.launch({
  headless: true,
  args: ['--disable-background-networking', '--disable-dev-shm-usage', '--disable-gpu', '--no-first-run', '--no-sandbox'],
})

/** The page of the part that runs. */
let current: Page | undefined
/** A teacher with these courses in this browser, at the list of the courses. */
const openTeacher = async (courses: readonly StoredCourse[]) => {
  const context = await browser.newContext({ locale: 'de-DE', viewport: { width: 1280, height: 800 } })
  await context.addInitScript(({ courses: stored, lastLandscape, termsVersion }) => {
    // Every further page finds what the one before it has left.
    if (localStorage.getItem('skillpilot_role')) return
    localStorage.setItem('skillpilot_lang', 'de')
    localStorage.setItem('skillpilot_terms_accepted_version', termsVersion)
    localStorage.setItem('skillpilot_role', 'trainer')
    localStorage.setItem('skillpilot_trainer_landscape', lastLandscape)
    localStorage.setItem('skillpilot_last_landscape', lastLandscape)
    localStorage.setItem('skillpilot_classes', JSON.stringify(stored))
  }, { courses, lastLandscape: mathLandscapeId, termsVersion: CURRENT_TERMS_VERSION })
  const page = current = await context.newPage()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) errors.push(message.text()) })
  const api = await installApi(page)
  await page.route((url) => /^\/trainer(?:\/|$)/u.test(url.pathname), (route) => route.fulfill({ contentType: 'text/html', body: source(fixtureEntry) }))
  await page.goto(`${viteServer.baseUrl}/trainer`)
  await overview(page).waitFor({ timeout: 60_000 })
  return { context, page, api, errors }
}
const overview = (page: Page) => page.getByRole('heading', { name: 'Deine Kurse', exact: true })
const courseBox = (page: Page, name: string) => page.getByRole('button', { name: `Kurs ${name} öffnen`, exact: true })
const textOf = async (locator: ReturnType<Page['locator']>) => (await locator.innerText()).replaceAll('\u00ad', '').replace(/\s+/gu, ' ').trim()
const question = (page: Page, title: string) => page.getByRole('heading', { level: 2, name: title, exact: true }).waitFor()
/** An answer of the setup. The box of a level also says what it means, so it is named by its beginning. */
const answer = (page: Page, name: string | RegExp) => page.locator('main').getByRole('button', { name, exact: typeof name === 'string' }).click()
const address = (page: Page) => { const { pathname, search } = new URL(page.url()); return pathname + search }
/** Everything that the page has written into this browser. */
const stored = (page: Page) => page.evaluate(() => ({ ...sessionStorage, ...localStorage }) as Record<string, string>)
const storedCourses = async (page: Page) => JSON.parse((await stored(page)).skillpilot_classes) as StoredCourse[]
const uuid = /[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-/u
/** The results of a learner are read as soon as the SkillPilot ID has a complete course. */
const progressOf = (page: Page, id: string) => page.getByTestId(`trainer-learner-${id}`).getByText('0 von 1 Lernzielen', { exact: true }).waitFor()
const staysHere = (sent: readonly string[], words: readonly string[]) => assert.deepEqual(
  sent.filter((request) => words.some((word) => request.includes(word))), [], 'the names and the course never leave this browser')

type TextProbe = { observer: MutationObserver | null; seen: boolean }
/** Notes whether such a text was on the page at any moment, however short. */
const watchFor = (page: Page, unwanted: RegExp) => page.evaluate((pattern) => {
  const text = new RegExp(pattern, 'u'), probe: TextProbe = { observer: null, seen: text.test(document.body.innerText) }
  probe.observer = new MutationObserver(() => { probe.seen ||= text.test(document.body.innerText) })
  probe.observer.observe(document.body, { childList: true, characterData: true, subtree: true })
  ;(window as Window & { __unwantedText?: TextProbe }).__unwantedText = probe
}, unwanted.source)
const wasSeen = (page: Page) => page.evaluate(() => {
  const probe = (window as Window & { __unwantedText?: TextProbe }).__unwantedText
  probe?.observer?.disconnect()
  return probe?.seen ?? true
})

/** A teacher with a course: its box, its learning goals, a change, and a second course. */
async function courseOfATeacher() {
  const { context, page, api, errors } = await openTeacher([mathCourse])
  const main = page.locator('main'), tree = page.getByTestId('trainer-competence-tree-panel')
  const box = courseBox(page, className), goalsTab = page.getByTestId('trainer-goals-tab')
  const toCourses = async () => {
    await page.getByRole('button', { name: 'Alle Kurse', exact: true }).click()
    await overview(page).waitFor()
  }

  assert.equal(await textOf(box), `Mathematik · Hessen · G9 ${className} Leistungskurs ES 1 Person`, 'the box of a course shows the readable subject, the Land, G8 or G9 and the level')
  assert.doesNotMatch(await textOf(page.locator('body')), uuid, 'the list of the courses exposes no raw UUID')

  await watchFor(page, notInCourse)
  await box.click()
  await progressOf(page, studentId)
  assert.equal(address(page), '/trainer?view=learners')
  assert.deepEqual(api.closures, [], 'the list of the courses and that of the learners load no curriculum')
  await goalsTab.click()
  await page.waitForURL((url) => url.pathname === `/trainer/${mathRootGoalId}`)
  const compositionLabel = tree.getByText('Sekundarstufe II (LK)', { exact: true })
  await compositionLabel.waitFor()
  assert.equal(await wasSeen(page), false, 'the trainer tree never flashes a goal of another course while opening this one')
  await expect(compositionLabel).toHaveCount(1)
  const targetTitle = 'Sekundarstufe II Mathematik'
  const targetRow = tree.locator(`[data-goal-id="${mathSek2GoalId}"]`), targetLabel = targetRow.getByText(targetTitle, { exact: true })
  await targetLabel.click()
  await page.waitForURL((url) => url.pathname === `/trainer/${mathSek2GoalId}`)
  await page.getByRole('heading', { level: 2, name: targetTitle, exact: true }).waitFor()
  await expect(targetRow).toHaveCount(1)
  await expect(
    targetLabel,
    'an explicit composition target remains authoritative even when legacy stage tags disagree',
  ).toBeVisible()

  assert.equal(api.viewRequests.length, 1, `opening the learning goals resolves exactly one composition view; got ${api.viewRequests.join(' ')}`)
  assert.deepEqual(
    Object.fromEntries(api.viewRequests[0].searchParams),
    { landscapeId: mathLandscapeId, schoolForm: 'Gymnasium', jurisdiction: 'DE-HE', stage: 'SekII', courseProfile: 'LK', durationModel: 'G9' },
    'composition matching sends the scope of the course and nothing else: no name, no course ID and no learner',
  )
  const settledUrl = page.url()
  await page.waitForTimeout(500)
  assert.equal(page.url(), settledUrl, 'the route of the matched Mathematics course remains stable')
  assert.equal(api.viewRequests.length, 1, 'the settled Mathematics course does not repeat composition matching')
  await toCourses()

  api.hasMathView = false
  await box.click()
  for (const tab of ['trainer-goals-tab', 'trainer-plan-tab']) {
    await page.getByTestId(tab).click()
    await page.getByRole('alert').getByText('Zu diesem Kurs wurden keine passenden Lernziele gefunden. Prüfe unter „Ändern“ Land und Niveau, oder versuche es noch einmal.', { exact: true }).waitFor()
    assert.doesNotMatch(await page.locator('body').innerText(), notInCourse, 'a missing composition view stays fail-closed instead of exposing the broad canonical tree')
    await expect(page.getByTestId('trainer-course-plan-view')).toHaveCount(0)
  }
  api.hasMathView = true
  await page.getByRole('button', { name: 'Erneut versuchen', exact: true }).click()
  await page.getByTestId('trainer-course-plan-view').waitFor()
  await toCourses()

  // A draft leaves no trace before it is finished.
  const draftBaseline = await stored(page)
  const isUntouched = async (place: string) => {
    assert.equal(address(page), '/trainer?new=1', `${place}: the draft of a course writes nothing into the address`)
    assert.deepEqual(await stored(page), draftBaseline, `${place}: the draft of a course writes nothing into this browser`)
  }
  const back = page.getByRole('button', { name: 'Zurück', exact: true }), nameField = page.getByLabel('Name des Kurses')
  const courseNow = () => textOf(main.locator('.tr-who .lum-course')), subjects = main.locator('.ls-subjects').getByRole('button')
  await page.getByRole('button', { name: 'Neuer Kurs', exact: true }).click()
  await question(page, 'Was unterrichtest du?')
  await page.getByText('Andere Curricula', { exact: true }).click()
  await page.locator('#trainer-course-curriculum').selectOption(otherLandscapeId)
  await page.getByRole('button', { name: 'Kurs damit anlegen', exact: true }).click()
  await question(page, 'Welcher Teil ist es?')
  await expect(subjects, 'the parts of another curriculum come from its own root').toHaveText([/Gartenbau$/u, /Weberei$/u])
  await answer(page, 'Gartenbau')
  await question(page, 'Wer lernt mit?')
  assert.match(await courseNow(), / Werkstattlehre \(Musterschule\) Gartenbau$/u, 'the box names the curriculum with its full title and its part with the short one')
  await isUntouched('a part of another curriculum')
  await back.click()
  await question(page, 'Welcher Teil ist es?')
  await back.click()

  await answer(page, 'Weitere Fächer')
  await question(page, 'Welches Fach unterrichtest du?')
  await expect(subjects, 'every subject of the Gymnasium that has a course is offered').toHaveText([/Informatik$/u, /Mathematik$/u, /Physik$/u])
  await main.getByText('Noch nicht verfügbar: Griechisch.', { exact: true }).waitFor()
  await isUntouched('more subjects')
  await back.click()

  // The second course of a teacher is at the same school, so only its level is asked for.
  await answer(page, 'Physik')
  for (const [level, shown] of [[/^Bis Klasse 10/u, 'Hessen · G9 Physik Bis Klasse 10'], [/^Leistungskurs/u, 'Hessen · G9 Physik Leistungskurs']] as const) {
    await question(page, 'Welcher Kurs ist es?')
    await answer(page, level)
    await question(page, 'Wer lernt mit?')
    assert.equal(await courseNow(), shown)
    await answer(page, 'Ändern: G8 oder G9')
    await question(page, 'G8 oder G9?')
    await expect(main.locator('.ls-answers').getByRole('button'), `both ways to the Abitur are offered for ${shown}`).toHaveText([/Abitur nach 12 Jahren/u, /Abitur nach 13 Jahren/u])
    await back.click()
    await question(page, 'Wer lernt mit?')
    await answer(page, 'Ändern: Niveau')
  }
  await question(page, 'Welcher Kurs ist es?')
  await isUntouched('every answer')
  await page.goto(`${viteServer.baseUrl}/trainer`)
  await overview(page).waitFor()
  assert.deepEqual(await stored(page), draftBaseline, 'a draft that is left writes nothing into this browser')
  assert.deepEqual(api.created, [], 'a draft creates no SkillPilot ID')

  // A change keeps the learners and their IDs.
  await box.click()
  await page.getByRole('button', { name: 'Ändern', exact: true }).click()
  await question(page, 'Kurs ändern')
  assert.equal(await nameField.inputValue(), className, 'a change begins with the name of the course')
  assert.equal(await courseNow(), 'Hessen · G9 Mathematik Leistungskurs', 'a change begins with the answers of the course')
  assert.equal(await page.getByLabel('Namen, einer pro Zeile').count(), 0, 'a change does not recreate or rewrite the local learner mapping')
  await answer(page, 'Ändern: G8 oder G9')
  await question(page, 'G8 oder G9?')
  await answer(page, /^Abitur nach 12 Jahren/u)
  await question(page, 'Kurs ändern')
  api.calls.length = 0
  await page.getByRole('button', { name: 'Speichern', exact: true }).click()
  await expect.poll(() => api.courseOf(studentId), 'the SkillPilot ID of the course gets the new answer, too').toBe('DE-HE G8 SekII Mathematik LK')
  await progressOf(page, studentId)
  assert.equal(address(page), '/trainer?view=learners', 'a change leads back to the course')
  const [changed] = await storedCourses(page)
  assert.deepEqual([changed.id, changed.name, changed.students], [classId, className, mathCourse.students], 'a change preserves the course and the IDs of its learners')
  assert.equal(changed.personalConfig?.[mathLandscapeId]?.durationModel, 'G8', 'a change replaces the scope of the course with the new answer')
  assert(!api.calls.some((call) => call === 'POST learners' || call === 'PUT curriculum'), 'a change creates no SkillPilot ID and no new curriculum')
  await toCourses()

  // A course without learners opens at once.
  const physicsName = 'Physik LK – Regressionskurs'
  await page.getByRole('button', { name: 'Neuer Kurs', exact: true }).click()
  await answer(page, 'Physik')
  await answer(page, /^Leistungskurs/u)
  await question(page, 'Wer lernt mit?')
  await nameField.fill(physicsName)
  const closuresBefore = api.closures.length, abortedBefore = api.abortedClosures.length
  await page.getByRole('button', { name: 'Kurs anlegen', exact: true }).click()
  await page.getByText('Noch lernt hier niemand mit.', { exact: true }).waitFor()
  await goalsTab.click()
  await page.waitForURL((url) => url.pathname === `/trainer/${physicsRootGoalId}`)
  const physicsHeading = page.getByRole('heading', { level: 2, name: 'Physik', exact: true })
  await physicsHeading.waitFor()
  await page.waitForTimeout(500)
  const stableUrl = page.url(), loaded = api.closures.slice(closuresBefore)
  assert.deepEqual(loaded.filter((id) => id !== rootLandscapeId), [physicsLandscapeId], 'creating and opening a course loads its subject exactly once and no other one')
  assert(loaded.length <= 2, `the Gymnasium itself comes once at most; got ${loaded.join(' ')}`)
  assert(!api.abortedClosures.slice(abortedBefore).includes(physicsLandscapeId), 'creating and opening a course does not abort the loading of its subject')
  const [, created] = await storedCourses(page)
  assert.deepEqual([created.name, created.students, created.id], [physicsName, [], (await stored(page)).skillpilot_active_class], 'the created course remains the active one after its subject has loaded')
  await page.waitForTimeout(750)
  assert.equal(page.url(), stableUrl, 'the route of the created course remains stable')
  assert.equal(new URL(stableUrl).searchParams.get('l'), physicsLandscapeId)
  assert.equal(api.closures.length, closuresBefore + loaded.length, 'the settled course loads nothing again')
  await expect(physicsHeading).toHaveCount(1)
  await expect(page.getByTestId('trainer-composition-loading')).toHaveCount(0)
  await toCourses()
  assert.equal(await textOf(courseBox(page, physicsName)), `Hessen · G8 ${physicsName} Leistungskurs Noch keine Lernenden`, 'the box names the subject only where the name of the course leaves it open')

  staysHere(api.sent, [classId, created.id, 'Taunusgymnasium', 'Regressionskurs', studentName])
  assert.deepEqual(errors, [])
  await context.close()
}

/** The curriculum of a course never changes, because the SkillPilot IDs of its learners stay in it. Another subject of the same school is fine. */
async function curriculumOfACourse() {
  const { context, page, errors } = await openTeacher([mathCourse]), main = page.locator('main')
  await courseBox(page, className).click()
  await answer(page, 'Ändern')
  await question(page, 'Kurs ändern')
  await answer(page, 'Ändern: Fach')
  await question(page, 'Was unterrichtest du?')
  await main.getByRole('button', { name: 'Physik', exact: true }).waitFor()
  await expect(main.getByText('Andere Curricula', { exact: true })).toHaveCount(0)
  await expect(page.getByTestId('trainer-linked-learner')).toHaveCount(0)
  await expect(main.getByRole('button', { name: /Lineare Algebra|Strahlungsgesetz/u }), 'only subjects of the same curriculum are offered').toHaveCount(0)
  assert.deepEqual(errors, [])
  await context.close()
}

/** A part of another curriculum: its learners have the whole curriculum, so the part can be changed without them. */
async function partOfAnotherCurriculum() {
  const { context, page, api, errors } = await openTeacher([]), main = page.locator('main'), name = page.getByLabel('Name des Kurses')
  const press = (label: string) => page.getByRole('button', { name: label, exact: true }).click()
  await press('Kurs anlegen')
  await page.getByText('Andere Curricula', { exact: true }).click()
  await page.locator('#trainer-course-curriculum').selectOption(otherLandscapeId)
  await press('Kurs damit anlegen')
  await answer(page, 'Gartenbau')
  await question(page, 'Wer lernt mit?')
  assert.equal(await name.inputValue(), 'Gartenbau')
  await page.getByLabel('Namen, einer pro Zeile').fill('Ada')
  await press('Kurs anlegen')
  await page.getByTestId('trainer-keys-state').getByText('Die ID ist eingerichtet. Lernende können sofort beginnen.', { exact: true }).waitFor()
  await press('Zum Kurs')
  await progressOf(page, api.created[0])
  api.calls.length = 0
  await press('Ändern')
  await press('Ändern: Teil')
  await question(page, 'Welcher Teil ist es?')
  await answer(page, 'Weberei')
  await question(page, 'Kurs ändern')
  assert.equal(await name.inputValue(), 'Weberei', 'a name that is still the proposed one follows the change')
  await press('Speichern')
  await page.getByRole('heading', { level: 1, name: 'Weberei', exact: true }).waitFor()
  await progressOf(page, api.created[0])
  await expect(main.getByText('Lernt gerade in einem anderen Kurs.', { exact: true })).toHaveCount(0)
  assert.deepEqual(api.calls.filter((call) => !call.startsWith('GET')), [], 'the learner keeps the curriculum as it is')
  const [course] = await storedCourses(page)
  assert.deepEqual([course.landscapeId, course.students], [otherParts[1].landscapeId, [{ name: 'Ada', id: api.created[0] }]])

  // A name that the teacher has given stays.
  await press('Ändern')
  await name.fill('Webgruppe am Dienstag')
  await press('Ändern: Teil')
  await answer(page, 'Gartenbau')
  await question(page, 'Kurs ändern')
  assert.equal(await name.inputValue(), 'Webgruppe am Dienstag')
  await press('Speichern')
  await page.getByRole('heading', { level: 1, name: 'Webgruppe am Dienstag', exact: true }).waitFor()
  assert.deepEqual(errors, [])
  await context.close()
}

/** A new teacher: the first course with its learners, each with a SkillPilot ID that is set up. */
async function firstCourse() {
  const { context, page, api, errors } = await openTeacher([])
  const main = page.locator('main'), names = page.getByLabel('Namen, einer pro Zeile'), create = page.getByRole('button', { name: 'Kurs anlegen', exact: true })
  const press = (name: string) => page.getByRole('button', { name, exact: true }).click()
  /** Of several calls of one kind these fail at once, while the others are still on their way. */
  const fail = (kind: string, ...which: number[]) => {
    let asked = 0
    api.before = async (call) => {
      if (call !== kind) return
      if (which.includes(++asked)) return 'fail'
      await wait(200)
    }
  }
  const calls = (kind: string) => api.calls.filter((call) => call === kind).length

  await create.click()
  for (const [title, given] of [
    ['Was unterrichtest du?', 'Physik'], ['In welchem Bundesland unterrichtest du?', 'Hessen'], ['Welcher Kurs ist es?', /^Leistungskurs/u], ['G8 oder G9?', /^Abitur nach 13 Jahren/u],
  ] as const) {
    await question(page, title)
    await answer(page, given)
  }
  await question(page, 'Wer lernt mit?')
  const typed = 'Ada Ahrens\nBen Brockmann\n\nCem Cetinkaya'
  await names.fill(typed)
  fail('POST learners', 2)
  await create.click()
  await page.getByRole('alert').getByText('Die SkillPilot-IDs konnten gerade nicht alle erstellt werden. Bitte versuche es noch einmal, deine Eingaben bleiben stehen.', { exact: true }).waitFor()
  await page.waitForTimeout(400)
  assert.equal(api.created.length, 2)
  await expect(create, 'after a failed creation the form can be used again, also when other answers came later').toBeEnabled()
  assert.equal(await names.inputValue(), typed, 'a failed creation keeps the typed names')
  assert.deepEqual(await storedCourses(page), [], 'no course is stored before all of its learners have an ID')

  // The third ID is created now. Then the setup of one ID fails, and the second try that follows by itself as well.
  api.calls.length = 0
  fail('PUT curriculum', 2, 4)
  await create.click()
  const state = page.getByTestId('trainer-keys-state')
  await state.getByText('Eine ID konnte nicht eingerichtet werden.').waitFor()
  assert.equal(address(page), '/trainer?view=keys')
  assert.equal(calls('POST learners'), 1, 'trying again creates only the SkillPilot IDs that are missing')
  const [course] = await storedCourses(page), ids = course.students.map(({ id }) => id)
  assert.deepEqual(course.students.map(({ name }) => name), ['Ada Ahrens', 'Ben Brockmann', 'Cem Cetinkaya'])
  assert.deepEqual(ids.toSorted(), api.created.toSorted(), 'each name has an ID of its own, and no ID is left over')
  await press('Noch einmal einrichten')
  await state.getByText('Alle 3 IDs sind eingerichtet. Lernende können sofort beginnen.', { exact: true }).waitFor()
  assert.equal(calls('PUT curriculum'), 5, 'only the ID that failed is set up again')
  assert.deepEqual(ids.map(api.courseOf), Array(3).fill('DE-HE G9 SekII Physik LK'), 'each SkillPilot ID has the whole course')
  await press('Zum Kurs')
  for (const id of ids) await progressOf(page, id)

  // The learning focus of all, of one, and the whole course again. It replaces the one before.
  const focus = () => ids.map(api.focusOf), dialog = page.getByRole('dialog', { name: 'Als Lernfokus setzen?', exact: true })
  await page.getByTestId('trainer-goals-tab').click()
  await page.getByTestId('trainer-competence-tree-panel').locator(`[data-goal-id="${physicsSek2GoalId}"]`).click()
  await press('Für alle 3 als Lernfokus setzen')
  await dialog.getByText('„Sekundarstufe II Physik“ wird bei 3 Lernenden der Lernfokus und ersetzt ihren bisherigen. Er gilt, bis du ihn zurücknimmst oder sie selbst etwas anderes wählen.', { exact: true }).waitFor()
  await dialog.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  assert.equal(calls('PUT planned'), 0, 'a cancelled question changes no learning focus')
  await press('Für alle 3 als Lernfokus setzen')
  await dialog.getByRole('button', { name: 'Setzen', exact: true }).click()
  await main.getByText('Das ist gerade der Lernfokus von allen.').waitFor()
  assert.deepEqual(focus(), Array(3).fill([physicsSek2GoalId]))
  const back = page.getByRole('button', { name: 'Wieder der ganze Kurs', exact: true })
  assert(await back.evaluate((button) => button === document.activeElement), 'the same button takes the focus back, also for the keyboard')
  await press('Ben Brockmann: 0 von 1 Lernzielen')
  await main.getByText('Das ist gerade der Lernfokus von Ben Brockmann.').waitFor()
  fail('PUT planned', 1)
  await press('Wieder der ganze Kurs')
  await page.getByText('Der Lernfokus konnte bei Ben Brockmann nicht gespeichert werden.', { exact: true }).waitFor()
  await main.getByText('Das ist gerade der Lernfokus von Ben Brockmann.').waitFor()
  await press('Wieder der ganze Kurs')
  const forBen = page.locator('.tr-goal-card').getByRole('button', { name: 'Als Lernfokus setzen', exact: true })
  await forBen.waitFor()
  assert.deepEqual(focus(), [[physicsSek2GoalId], [physicsRootGoalId], [physicsSek2GoalId]], 'only the chosen learner gets the whole course again')

  // For everybody the page asks first. Where the server refuses, it says for whom, and the others have it.
  await forBen.click()
  await main.getByText('Das ist gerade der Lernfokus von Ben Brockmann.').waitFor()
  await press('Alle')
  await main.getByText('Das ist gerade der Lernfokus von allen.').waitFor()
  fail('PUT planned', 1, 3)
  await press('Wieder der ganze Kurs')
  const whole = page.getByRole('dialog', { name: 'Wieder der ganze Kurs?', exact: true })
  await whole.getByText('Der Lernfokus von 3 Lernenden endet, und für sie gilt wieder der ganze Kurs.', { exact: true }).waitFor()
  await whole.getByRole('button', { name: 'Lernfokus beenden', exact: true }).click()
  await page.getByText('Der Lernfokus konnte bei Ada Ahrens, Cem Cetinkaya nicht gespeichert werden.', { exact: true }).waitFor()
  assert.deepEqual(focus(), [[physicsSek2GoalId], [physicsRootGoalId], [physicsSek2GoalId]])

  staysHere(api.sent, ['Ahrens', 'Brockmann', 'Cetinkaya', course.id, course.name])
  assert.deepEqual(errors, [])
  await context.close()
}

// Every part runs, so that one fault does not hide another.
const faults: string[] = []
try {
  for (const part of [courseOfATeacher, curriculumOfACourse, partOfAnotherCurriculum, firstCourse]) {
    try {
      await part()
    } catch (error) {
      faults.push(`${part.name}: ${error instanceof Error ? error.stack : String(error)}\n${current?.url()}\n${(await current?.locator('body').innerText())?.slice(0, 600)}`)
    }
  }
} finally {
  await browser.close()
  await viteServer.close()
}
assert.equal(faults.length, 0, `\n${faults.join('\n\n')}`)
console.log('Trainer Gymnasium scope UI regression test passed.')
