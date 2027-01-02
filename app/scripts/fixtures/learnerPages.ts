import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import type { Browser, BrowserContext, Page } from 'playwright'
import type { CourseWish } from '../../src/utils/courseWish'
import { wishOf } from '../../src/utils/courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../../src/utils/curriculumDisplay'
import { CURRENT_TERMS_VERSION } from '../../src/utils/legalTermsVersion'
import { schoolSubjectTitle } from '../../src/utils/publicLearningMap'
import { startViteTestServer } from '../viteTestServer'
import { CourseBackend, follow, MATHS, PHYSICS } from './courseBackend'

// The way into learning in a real browser, with a small model of the server behind it.

export function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

export const existingLearnerId = '11111111-1111-4111-8111-111111111111'
export const incompleteLearnerId = '33333333-3333-4333-8333-333333333333'
export const unknownLearnerId = '99999999-9999-4999-8999-999999999999'
/** Another learner with a complete setup of a single subject. */
export const otherLearnerId = '55555555-5555-4555-8555-555555555555'
/** The IDs that the server creates, one after the other. */
export const generatedLearnerIds = ['22222222-2222-4222-8222-222222222222', '44444444-4444-4444-8444-444444444444']
export const [generatedLearnerId, secondGeneratedLearnerId] = generatedLearnerIds
export const LINEAR_ALGEBRA = '3bdc6a37-9468-50ab-aee4-0a6180db477b'
export const ID_FIELD = 'Schon eine SkillPilot-ID?'
export const landscape = {
  curriculumId: CANONICAL_GYMNASIUM_ROOT_ID,
  filename: 'canonical-gymnasium.json',
  country: 'DE',
  region: 'DE',
  type: 'GYMNASIUM',
  level: 'Sekundarstufe',
  subject: 'Gymnasium',
  locale: 'de-DE',
  title: 'Gymnasium (DE)',
  schoolType: 'Gymnasium',
  qualityMaturity: 'M6',
}
export const alternativeLandscape = {
  ...landscape,
  curriculumId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  filename: 'realschule.json',
  type: 'REALSCHULE',
  subject: 'Mathematik',
  title: 'Realschule Mathematik (DE)',
  schoolType: 'Realschule',
}
export const secondAlternative = { ...alternativeLandscape, curriculumId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', filename: 'franzoesisch.json', subject: 'Französisch', title: 'Realschule Französisch (DE)' }
/** What the existing learner has set up: several subjects with a level each. */
const existingCourse: CourseWish = {
  curriculumId: CANONICAL_GYMNASIUM_ROOT_ID,
  subjects: [{ id: MATHS, profile: 'LK' }, { id: PHYSICS, profile: 'GK' }],
  stage: 'SekII', jurisdiction: 'DE-HE', durationModel: 'G9',
}
const otherCourse: CourseWish = { curriculumId: CANONICAL_GYMNASIUM_ROOT_ID, subjects: [{ id: MATHS, profile: 'GK' }], stage: 'SekII', jurisdiction: 'DE-NW', durationModel: 'G9' }
const courseNames = (course: CourseWish) => [course.jurisdiction, course.durationModel, course.stage, ...(course.subjects ?? []).flatMap(({ id, profile }) => [schoolSubjectTitle(id, 'de') ?? id, profile ?? []].flat())].join(' ')

/** A learner with the setup of the selected curriculum and those of the others, the last one that was left at the end. */
interface StoredLearner { curriculumId: string; backend: CourseBackend; kept: Map<string, CourseBackend> }
const newLearner = (curriculumId: string, backend = new CourseBackend()): StoredLearner => ({ curriculumId, backend, kept: new Map() })
/** A setup of the Gymnasium, as far as `course` says it. */
export const schoolOf = (course: Omit<CourseWish, 'curriculumId'>, asksMore = false) => {
  const backend = new CourseBackend(asksMore)
  follow(backend, { curriculumId: CANONICAL_GYMNASIUM_ROOT_ID, ...course })
  return backend
}
const TITLES: Record<string, string> = { [CANONICAL_GYMNASIUM_ROOT_ID]: landscape.title, [alternativeLandscape.curriculumId]: alternativeLandscape.title, [secondAlternative.curriculumId]: secondAlternative.title, [LINEAR_ALGEBRA]: 'Lineare Algebra' }

type Failure = 'fail' | 'lost'

export const installApi = async (page: Page) => {
  const learners = new Map<string, StoredLearner>([
    [existingLearnerId, newLearner(CANONICAL_GYMNASIUM_ROOT_ID, schoolOf(existingCourse))],
    [otherLearnerId, newLearner(CANONICAL_GYMNASIUM_ROOT_ID, schoolOf(otherCourse))],
    [incompleteLearnerId, newLearner(CANONICAL_GYMNASIUM_ROOT_ID)],
  ])
  const metrics = {
    learners,
    /**
     * Holds a call back, or lets it fail: it never arrives, or the server takes it and only the answer is lost. A call is named like
     * „POST learners“, „GET learner“ or „PUT curriculum“.
     */
    before: undefined as ((call: string) => Promise<Failure | void> | Failure | void) | undefined,
    /** The server takes another curriculum and still names the old one. */
    keepsCurriculum: false,
    /** New learners are asked one more question that only the general editor knows. */
    asksMore: false,
    /** Curricula that have left the catalogue since they were set up. */
    gone: [] as string[],
    /** The stored course of a learner in words. */
    course: (id: string) => {
      const learner = learners.get(id)
      return learner?.curriculumId === CANONICAL_GYMNASIUM_ROOT_ID ? courseNames(wishOf(learner.backend.plan(), learner.curriculumId)) : learner?.curriculumId ?? ''
    },
    /** Another device: the learner selects a curriculum there, or sets one up anew. */
    elsewhere: (id: string, curriculumId: string, setup?: CourseBackend) => {
      const { curriculumId: selected, backend, kept } = learners.get(id)!
      if (selected !== curriculumId && selected) kept.set(selected, backend)
      learners.set(id, { curriculumId, backend: setup ?? kept.get(curriculumId) ?? new CourseBackend(), kept })
      kept.delete(curriculumId)
    },
    landscapeRequests: 0,
    createRequests: 0,
    answerRequests: 0,
    rewindRequests: 0,
    curriculumSaveRequests: 0,
    resumeRequests: 0,
    retentionRequests: 0,
    deletionRequests: 0,
    lastDeletionConfirmation: '',
  }
  // The previews of the comics come from the build and are missing in a fresh checkout.
  await page.route('**/comics/**/*.thumb.webp', (route) => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="640"/>' }))
  await page.route('**/api/ui/**', async (route) => {
    const request = route.request()
    const method = request.method()
    const path = new URL(request.url()).pathname
    let failure: Failure | void = undefined
    const respond = (body: unknown) => route.fulfill({
      status: failure ? 503 : 200,
      contentType: 'application/json',
      body: JSON.stringify(failure ? {} : body),
    })
    const absent = () => route.fulfill({
      status: 404,
      contentType: 'application/json',
      body: JSON.stringify({ path, method }),
    })

    const [, learnerId = '', call = ''] = /^\/api\/ui\/learners\/([^/]+)(?:\/(.+))?$/u.exec(path) ?? []
    failure = await metrics.before?.(`${method} ${learnerId ? call || 'learner' : path.replace('/api/ui/', '')}`)
    if (failure === 'fail') {
      await respond({})
      return
    }
    if (path === '/api/ui/landscapes' && method === 'GET') {
      metrics.landscapeRequests += 1
      await respond({ summaries: [landscape, alternativeLandscape, secondAlternative] })
      return
    }
    if (path === '/api/ui/learners' && method === 'POST') {
      const id = generatedLearnerIds[metrics.createRequests]
      assert(id, 'the page creates no more IDs than the learner asks for')
      metrics.createRequests += 1
      learners.set(id, newLearner('', new CourseBackend(metrics.asksMore)))
      // Keep ID creation observably asynchronous so the browser contract must
      // wait for the backend-created value instead of relying on local timing.
      await new Promise(resolve => setTimeout(resolve, 75))
      await respond({ skillpilotId: id, availableCurricula: [landscape] })
      return
    }
    const learner = learners.get(learnerId)
    if (!learner) {
      await absent()
      return
    }
    const school = learner.curriculumId === CANONICAL_GYMNASIUM_ROOT_ID
    const planOf = (curriculumId: string, backend: CourseBackend) => curriculumId === CANONICAL_GYMNASIUM_ROOT_ID ? backend.plan() : {
      ...new CourseBackend().plan(), stageId: null, groupId: null, options: [], displayOptions: [], navigationOptions: [], currentRewindId: null,
      ...(metrics.gone.includes(curriculumId) ? { stage: 'INVALID', problemCode: 'personalization-root-unknown' } : { stage: 'COMPLETE' }),
    }
    const plan = () => planOf(learner.curriculumId, learner.backend)
    if (!call && method === 'GET') {
      await respond({ selectedCurriculum: learner.curriculumId || null })
    } else if (call === 'kept-curricula' && method === 'GET') {
      await respond([...learner.kept].reverse().flatMap(([curriculumId, backend]) => metrics.gone.includes(curriculumId) ? []
        : { curriculumId, title: TITLES[curriculumId], titleEn: null, plan: planOf(curriculumId, backend) }))
    } else if (call === 'personalization-plan' && method === 'GET') {
      await respond(plan())
    } else if (call === 'personalization-options' && method === 'POST') {
      metrics.answerRequests += 1
      learner.backend.answer((request.postDataJSON() as { optionId: string }).optionId)
      await respond(plan())
    } else if (call === 'personalization-rewind' && method === 'POST') {
      metrics.rewindRequests += 1
      learner.backend.reopen((request.postDataJSON() as { rewindId: string }).rewindId)
      await respond(plan())
    } else if (call === 'curriculum' && method === 'PUT') {
      const body = request.postDataJSON() as { curriculumId?: string }
      assert(body.curriculumId, 'the curriculum update carries a curriculumId')
      metrics.curriculumSaveRequests += 1
      // The server keeps what has been set up and brings back the setup of the new curriculum.
      const { curriculumId, backend, kept } = learner
      if (body.curriculumId !== curriculumId && !metrics.keepsCurriculum) {
        if (curriculumId && (!school || backend.given.length)) kept.set(curriculumId, backend)
        learners.set(learnerId, { curriculumId: body.curriculumId, backend: kept.get(body.curriculumId) ?? new CourseBackend(metrics.asksMore), kept })
        kept.delete(body.curriculumId)
      }
      await respond({ status: 'updated' })
    } else if (call === 'state' && method === 'GET') {
      await respond({ curriculum: { title: TITLES[learner.curriculumId] }, activeGoal: { title: 'Lineare Funktionen erkennen' } })
    } else if (call === 'resume' && method === 'POST') {
      metrics.resumeRequests += 1
      await respond({ lastActivityAt: '2026-08-13T08:00:00Z', scheduledDeletionAt: '2027-08-13T08:00:00Z' })
    } else if (call === 'retention' && method === 'GET') {
      metrics.retentionRequests += 1
      // Retention arrives after the dialog opens, as it does over the network.
      await new Promise(resolve => setTimeout(resolve, 75))
      await respond({ lastActivityAt: '2026-08-13T08:00:00Z', scheduledDeletionAt: '2027-08-13T08:00:00Z' })
    } else if (!call && method === 'DELETE') {
      metrics.deletionRequests += 1
      metrics.lastDeletionConfirmation = (request.postDataJSON() as { confirmationSkillpilotId?: string }).confirmationSkillpilotId ?? ''
      await route.fulfill({ status: learnerId === incompleteLearnerId ? 404 : 204 })
    } else {
      await absent()
    }
  })
  return metrics
}

export interface LearnerPage { page: Page; browserErrors: string[]; apiMetrics: Awaited<ReturnType<typeof installApi>> }

/** Somebody who has an ID enters it on the first page. */
export const openLearner = async (page: Page, id: string) => {
  await page.getByLabel(ID_FIELD).fill(id)
  await page.getByRole('button', { name: 'Weiterlernen' }).click()
}
export const question = (page: Page, name: string) => page.getByRole('heading', { name, exact: true }).waitFor()
export const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
export const chooseLevel = (page: Page, subject: string, level: string) => page.getByRole('group', { name: subject, exact: true }).getByText(level, { exact: true }).click()
export const ready = async (page: Page) => {
  await question(page, 'Los geht’s')
  await page.waitForFunction(() => document.querySelector<HTMLButtonElement>('[data-testid="claude-plugin-start"]')?.disabled === false)
}
/** The boxes of the learner's course, each with every value that was chosen. */
export const ownCourse = async (page: Page) => (await page.getByTestId('learner-courses').getByRole('listitem').allTextContents()).map(text => text.replaceAll('\u00ad', ''))
/** The answers that are marked on a question. */
export const marked = (page: Page) => page.evaluate(() => [...document.querySelectorAll('.ls-view :is(button[aria-pressed="true"], button[aria-current="true"], .ls-levels label[data-chosen])')]
  .map(element => `${element.closest('fieldset')?.querySelector('legend')?.textContent ?? ''} ${element.textContent ?? ''}`.replaceAll('\u00ad', '').trim()))
export const storedId = (page: Page) => page.evaluate(() => ({
  remembered: localStorage.getItem('skillpilot_id'),
  tab: sessionStorage.getItem('skillpilot_id'),
}))
export const noErrors = ({ browserErrors }: LearnerPage, what: string, expected = /^$/u) => {
  const unexpected = browserErrors.filter(error => !expected.test(error))
  assert(unexpected.length === 0, `${what} browser errors:\n${unexpected.join('\n')}`)
}
/** What the page has asked the server to change: new IDs, answers, reopened questions, curricula and opened learning states. */
export const calls = ({ apiMetrics }: LearnerPage) => [
  apiMetrics.createRequests, apiMetrics.answerRequests, apiMetrics.rewindRequests, apiMetrics.curriculumSaveRequests, apiMetrics.resumeRequests,
].join(' ')

const fixtureEntry = 'scripts/fixtures/sessionSetupCompletionUi.html'

export async function startLearnerPages(options?: Parameters<typeof startViteTestServer>[2]) {
  const appRoot = fileURLToPath(new URL('../../', import.meta.url))
  const server = await startViteTestServer(appRoot, fixtureEntry, options)
  // A learner finds the page at „/“, as on the real site: with an address, a history and a reload of its own.
  const pageAtRoot = (await readFile(`${appRoot}${fixtureEntry}`, 'utf8')).replace('./sessionSetupCompletionUi.tsx', '/scripts/fixtures/sessionSetupCompletionUi.tsx')

  /** Somebody who has accepted the Terms before. */
  const openContext = async (browser: Browser, options: Parameters<Browser['newContext']>[0] = {}) => {
    const opened = await browser.newContext({ locale: 'de-DE', ...options })
    await opened.addInitScript((termsVersion) => {
      localStorage.setItem('skillpilot_lang', 'de')
      localStorage.setItem('skillpilot_terms_accepted_version', termsVersion)
    }, CURRENT_TERMS_VERSION)
    return opened
  }

  const openStartPage = async (context: BrowserContext): Promise<LearnerPage> => {
    const page = await context.newPage()
    page.setDefaultTimeout(10_000)
    const browserErrors: string[] = []
    page.on('pageerror', (error) => browserErrors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') browserErrors.push(message.text())
    })
    const apiMetrics = await installApi(page)
    await page.route((url) => url.pathname === '/', (route) => route.fulfill({ contentType: 'text/html', body: pageAtRoot }))
    await page.goto(`${server.baseUrl}/`)
    await page.getByTestId('public-landing-action-learning').waitFor().catch((error: unknown) => {
      throw new Error(`${error instanceof Error ? error.message : String(error)}\nBrowser errors:\n${browserErrors.join('\n')}`)
    })
    return { page, browserErrors, apiMetrics }
  }

  /** „Jetzt lernen“ as somebody whose browser remembers no ID: the first page asks for the course and has the field for an ID. */
  const openFirstPage = async (context: BrowserContext): Promise<LearnerPage> => {
    const opened = await openStartPage(context)
    await opened.page.getByTestId('public-landing-action-learning').click()
    await opened.page.getByLabel(ID_FIELD).waitFor().catch((error: unknown) => {
      throw new Error(`${error instanceof Error ? error.message : String(error)}\nBrowser errors:\n${opened.browserErrors.join('\n')}`)
    })
    assert(opened.page.url() === `${server.baseUrl}/?start=coach`, `the way into learning has an address of its own: ${opened.page.url()}`)
    return opened
  }

  return { server, fixtureUrl: `${server.baseUrl}/${fixtureEntry}`, openContext, openStartPage, openFirstPage }
}
