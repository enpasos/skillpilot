import { learnerPlanStatus } from './fixtures/learnerPlanStatus'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { chromium, type Browser, type Download, type Locator, type Page } from 'playwright'
import tailwindcss from '@tailwindcss/vite'

import { startViteTestServer } from './viteTestServer'
import { CURRENT_TERMS_VERSION } from '../src/utils/legalTermsVersion'
import { goalBookPath } from '../src/utils/goalBookPath'
import { TEACHER_COURSE_PLAN_STORAGE_KEY, type TeacherCoursePlan } from '../src/coursePlanTypes'
import type { ActivateLearnerLearningPlansRequest, SaveLearnerLearningPlanRequest } from '../src/learnerLearningPlanTypes'
import type { ClassSession } from '../src/trainerTypes'
import { convertLearningGoal } from '../src/goalTypes'
import { GOAL_BOOK_PUBLICATION_REGISTRY, goalBookDefinitionForLanguage, goalBookRoute } from '../src/utils/goalBookPublicationRegistry'
import {
  getTeacherCoursePlanStorageId,
  teacherCoursePlanStoragePrefixForClass,
} from '../src/utils/teacherCoursePlanContext'
import { createTeacherCoursePlan } from '../src/utils/localTeacherCoursePlan'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const assertJsonEqual = (actual: unknown, expected: unknown, message: string) => {
  assert(
    JSON.stringify(actual) === JSON.stringify(expected),
    `${message}; got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`,
  )
}

const landscapeId = 'trainer-course-plan-landscape'
const classId = 'trainer-course-plan-class'
const studentId = '11111111-2222-4333-8444-555555555555'
const studentName = 'Nicht im Plan anzeigen'
const rootGoalId = 'trainer-course-plan-root'
const clusterGoalId = 'trainer-course-plan-mechanics'
const firstGoalId = 'trainer-course-plan-goal-one'
const secondGoalId = 'trainer-course-plan-goal-two'
const energyClusterGoalId = 'trainer-course-plan-energy'
const energyGoalId = 'trainer-course-plan-goal-three'
const personalizedClassId = 'trainer-course-plan-existing-learner-class'
const personalizedRootLandscapeId = 'a0e13c56-c25f-4742-9272-3a1a603ee52e'
const personalizedRootGoalId = 'trainer-course-plan-school-root-goal'
const personalizedMathRootGoalId = 'trainer-course-plan-math-root'
const personalizedCompositionViewId = 'merged:de-he-gym-math-lk-g9+de-he-gym-math-gk-g9'
const sekOneClusterGoalId = 'trainer-course-plan-sek-one'
const sekTwoClusterGoalId = 'trainer-course-plan-sek-two'
const sekTwoEClusterGoalId = 'trainer-course-plan-sek-two-e-phase'
const roleFilteredClusterGoalId = 'trainer-course-plan-role-filtered-cluster'
const prerequisiteOnlyGoalId = 'trainer-course-plan-prerequisite-only-atom'
const sekOneScopeGoalId = `composition:${personalizedCompositionViewId}:structure:sek1-g9`
const sekTwoScopeGoalId = `composition:${personalizedCompositionViewId}:structure:sek2-gk-lk`
const sekOneAtomicGoalIds = Array.from(
  { length: 259 },
  (_, index) => `trainer-course-plan-sek-one-${String(index + 1).padStart(3, '0')}`,
)
const sekTwoAtomicGoalIds = Array.from(
  { length: 3 },
  (_, index) => `trainer-course-plan-sek-two-${String(index + 1).padStart(3, '0')}`,
)
const crossPhaseLkGoalId = '49f9059a-876c-5051-8146-d008b5cc691c'
const personalizedScopeAtomicGoalIds = [
  ...sekOneAtomicGoalIds,
  ...sekTwoAtomicGoalIds,
  crossPhaseLkGoalId,
]
const personalizedOpenAtomicGoalIds = [
  ...sekOneAtomicGoalIds.slice(206),
  ...sekTwoAtomicGoalIds,
  crossPhaseLkGoalId,
]
const normalClassSession = {
  id: classId,
  name: 'Physik LK',
  landscapeId,
  activeFilter: 'LK',
  students: [{ id: studentId, name: studentName }],
  currentGoalId: rootGoalId,
}
const normalCoursePlanId = getTeacherCoursePlanStorageId(normalClassSession)
const personalizedConfig = {
  [personalizedRootLandscapeId]: {
    selected: true,
    filterId: 'DE-HE',
    stage: 'CrossStage',
    durationModel: 'G9',
  },
  [landscapeId]: {
    selected: true,
    filterId: 'GK+LK',
  },
}
const personalizedClassSession = {
  id: personalizedClassId,
  name: 'Mathematik Einzelbetreuung',
  landscapeId,
  activeFilter: 'DE-HE',
  rootLandscapeId: personalizedRootLandscapeId,
  personalConfig: personalizedConfig,
  students: [{ id: studentId, name: 'Alex', accessMode: 'learner-id' as const }],
  currentGoalId: sekOneClusterGoalId,
  source: 'existing-learner' as const,
}
const personalizedCoursePlanId = getTeacherCoursePlanStorageId(personalizedClassSession)

interface LearnerRequestGate {
  blocked: boolean
  releases: Array<() => void>
  progressUnavailable?: boolean
}

const goal = (id: string, title: string, contains: string[] = []) => ({
  id,
  title,
  description: `Die lernende Person kann ${title.toLowerCase()} erklären.`,
  core: true,
  weight: 1,
  tags: id === rootGoalId ? ['root', 'LK'] : ['LK'],
  dimensionTags: {
    framework: 'trainer-course-plan-test',
    demandLevel: 'AB1',
    processCompetencies: [],
    guidingIdeas: [],
    phase: 'GLOBAL',
    area: 'Mechanik',
  },
  courseLevel: 'LK',
  requires: [] as string[],
  contains,
  examples: [],
})

const landscape = {
  landscapeId,
  locale: 'de-DE',
  subject: 'Physik',
  frameworkId: 'trainer-course-plan-test',
  title: 'Physik Kursplan-Test',
  description: 'Deterministische Testlandschaft für den lokalen Kursplan.',
  filters: [
    { id: 'all', label: 'Alle' },
    { id: 'LK', label: 'Leistungskurs' },
  ],
  goals: [
    goal(rootGoalId, 'Physik', [clusterGoalId, energyClusterGoalId]),
    goal(clusterGoalId, 'Mechanik', [firstGoalId, secondGoalId]),
    goal(firstGoalId, 'Kräfte beschreiben'),
    goal(secondGoalId, 'Bewegungen auswerten'),
    goal(energyClusterGoalId, 'Energie', [energyGoalId]),
    { ...goal(energyGoalId, 'Energie $E=mgh$ berechnen'), requires: [firstGoalId] },
  ],
}

const personalizedGoal = (
  id: string,
  title: string,
  phase: string,
  contains: string[] = [],
  tags: string[] = ['GK'],
) => ({
  id,
  title,
  description: `Die lernende Person kann ${title.toLowerCase()} erklären.`,
  core: true,
  weight: 1,
  tags,
  dimensionTags: {
    framework: 'canonical-gymnasium-trainer-course-plan-test',
    demandLevel: 'AB1',
    processCompetencies: [],
    guidingIdeas: [],
    phase,
    area: 'Mathematik',
  },
  courseLevel: tags.includes('GK') && tags.includes('LK')
    ? 'both'
    : tags.includes('LK')
      ? 'LK'
      : 'GK',
  applicability: { jurisdiction: ['DE-HE'] },
  requires: [],
  contains,
  examples: [],
  type: contains.length > 0 ? 'cluster' : 'atomic',
})

const personalizedMathLandscape = {
  landscapeId,
  locale: 'de-DE',
  subject: 'Mathematik',
  frameworkId: 'canonical-gymnasium-trainer-course-plan-test',
  title: 'Mathematik Kursplan-Test',
  description: 'Personalisierte Testlandschaft mit beiden Schulstufen.',
  filters: [
    { id: 'all', label: 'Alle' },
    { id: 'GK', label: 'Grundkurs' },
    { id: 'LK', label: 'Leistungskurs' },
    { id: 'GK+LK', label: 'Grund- und Leistungskurs' },
  ],
  goals: [
    personalizedGoal(
      personalizedMathRootGoalId,
      'Mathematik',
      'GLOBAL',
      [sekOneClusterGoalId, sekTwoClusterGoalId],
      ['root', 'GK', 'LK'],
    ),
    personalizedGoal(sekOneClusterGoalId, 'Sekundarstufe I', 'J6', sekOneAtomicGoalIds),
    ...sekOneAtomicGoalIds.map((id, index) => (
      personalizedGoal(id, `Sek-I-Ziel ${index + 1}`, 'J6')
    )),
    personalizedGoal(
      sekTwoClusterGoalId,
      'Sekundarstufe II',
      'GLOBAL',
      [sekTwoEClusterGoalId, ...sekTwoAtomicGoalIds.slice(1), roleFilteredClusterGoalId],
      ['GK', 'LK'],
    ),
    personalizedGoal(
      sekTwoEClusterGoalId,
      'E.4 Exponentialfunktionen',
      'E',
      [sekTwoAtomicGoalIds[0]!, crossPhaseLkGoalId],
      ['GK', 'LK'],
    ),
    // The first goal of Sek II builds on the last one of Sek I, so their sections have an order.
    ...sekTwoAtomicGoalIds.map((id, index) => (
      { ...personalizedGoal(id, `Sek-II-Ziel ${index + 1}`, 'E'), requires: index ? [] : sekOneAtomicGoalIds.slice(-1) }
    )),
    personalizedGoal(
      crossPhaseLkGoalId,
      'Exponential- und Potenzfunktionen asymptotisch vergleichen (LK)',
      'Q4',
      [],
      ['LK'],
    ),
    // Regression: a valid canonical branch becomes empty in this course profile.
    // It must neither hide Sek II in the picker nor contribute a planned target.
    personalizedGoal(roleFilteredClusterGoalId, 'Ausgeblendeter Teilbereich', 'Q3', [prerequisiteOnlyGoalId]),
    personalizedGoal(prerequisiteOnlyGoalId, 'Nur als Voraussetzung verfügbar', 'Q3'),
  ],
}

const personalizedRootLandscape = {
  landscapeId: personalizedRootLandscapeId,
  locale: 'de-DE',
  subject: 'Gymnasium',
  frameworkId: 'canonical-gymnasium-trainer-course-plan-test-root',
  title: 'Gymnasium',
  description: 'Testwurzel für den personalisierten Kursplan.',
  filters: [{ id: 'DE-HE', label: 'Hessen' }],
  goals: [personalizedGoal(
    personalizedRootGoalId,
    'Gymnasium',
    'GLOBAL',
    [personalizedMathRootGoalId],
    ['root', 'DE-HE'],
  )],
}

const personalizedCompositionView = {
  viewId: personalizedCompositionViewId,
  landscapeId,
  scope: {
    schoolForm: 'Gymnasium',
    jurisdiction: 'DE-HE',
    stage: 'CrossStage',
    durationModel: 'G9',
    courseProfile: 'GK+LK',
  },
  rootNodes: [{
    kind: 'structure',
    id: 'mathematik',
    label: 'Mathematik',
    children: [
      {
        kind: 'structure',
        id: 'sek1-g9',
        label: 'Sekundarstufe I',
        children: [{ kind: 'canonicalSubtree', goalId: sekOneClusterGoalId }],
      },
      {
        kind: 'structure',
        id: 'sek2-gk-lk',
        label: 'Sekundarstufe II (GK + LK)',
        children: [
          { kind: 'canonicalSubtree', goalId: sekTwoClusterGoalId },
          { kind: 'goalEntry', goalId: prerequisiteOnlyGoalId, projectionRole: 'prerequisiteOnly' },
        ],
      },
    ],
  }],
}

const fixtureTime = new Date('2026-09-04T08:00:00.000Z')

const localDateString = (date = fixtureTime) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const addDays = (value: string, days: number) => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(Date.UTC(year!, month! - 1, day! + days)).toISOString().slice(0, 10)
}

const installApi = async (
  page: Page,
  learnerRequests: string[],
  learnerRequestGate: LearnerRequestGate,
  fixtureLandscape = landscape,
) => {
  await page.route('**/api/ui/**', async (route) => {
    const pathname = new URL(route.request().url()).pathname
    if (pathname.includes(`/learners/${studentId}/`)) {
      learnerRequests.push(`${route.request().method()} ${pathname.split(studentId)[1]}`)
      if (learnerRequestGate.blocked) {
        await new Promise<void>((resolve) => learnerRequestGate.releases.push(resolve))
      }
      try {
        if (pathname === `/api/ui/learners/${studentId}/planning-scope`) {
          assert(route.request().method() === 'GET', 'learning progress only reads saved learner results')
          assert(new URL(route.request().url()).searchParams.get('landscapeId') === landscapeId,
            'learning progress reads the current subject')
          await route.fulfill(learnerRequestGate.progressUnavailable
            ? { status: 503, body: '' }
            : {
                status: 200,
                contentType: 'application/json',
                headers: { 'Cache-Control': 'no-store' },
                body: JSON.stringify({
                  curriculumId: landscapeId,
                  landscapeId,
                  scopeAtomicGoalIds: [firstGoalId, secondGoalId, energyGoalId],
                  totalAtomicGoalCount: 3,
                  masteredAtomicGoalCount: 1,
                  openAtomicGoalIds: [secondGoalId, energyGoalId],
                  capturedAt: fixtureTime.toISOString(),
                }),
              })
          return
        }
        const saved = pathname.endsWith('/mastery') ? { mastery: { [firstGoalId]: 1 } } : pathname.endsWith('/planned') ? { goals: [] } : null
        await route.fulfill(saved ? { status: 200, contentType: 'application/json', body: JSON.stringify(saved) } : { status: 404, body: '' })
      } catch {
        // The plan workspace intentionally aborts in-flight learner requests.
      }
      return
    }

    if (pathname === '/api/ui/curriculum-catalog') {
      await route.fulfill({ status: 404, body: '' })
      return
    }
    if (pathname === `/api/ui/landscapes/${fixtureLandscape.landscapeId}/closure`) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([fixtureLandscape]),
      })
      return
    }
    if (pathname === '/api/ui/landscapes') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ summaries: [fixtureLandscape] }),
      })
      return
    }
    await route.fulfill({ status: 404, body: '' })
  })
}

const fixturePath = '/scripts/fixtures/trainerCoursePlanUi.html'
const planStorageKey = 'skillpilot_teacher_course_plans_v1'

/** All plans of this browser, exactly as they are stored. */
const storedPlans = (page: Page) => page.evaluate((key) => localStorage.getItem(key), planStorageKey)
const storedPlan = (page: Page, planId: string) => page.evaluate(({ key, id }) => {
  const store = JSON.parse(localStorage.getItem(key) ?? '{}') as { plansByClassId?: Record<string, TeacherCoursePlan | undefined> }
  return store.plansByClassId?.[id] ?? null
}, { key: planStorageKey, id: planId })

/** Everything the page sends to the server, with address and content. */
const recordRequests = (page: Page) => {
  const sent: string[] = []
  page.on('request', (request) => {
    const { pathname, search } = new URL(request.url())
    if (pathname.startsWith('/api/')) sent.push(`${request.method()} ${decodeURIComponent(`${pathname}${search}`.replaceAll('+', ' '))} ${request.postData() ?? ''}`)
  })
  return sent
}
const assertKeptInBrowser = (sent: readonly string[], kept: Readonly<Record<string, string>>) => {
  assert(sent.length > 0, 'the page talks to the server at all')
  for (const [what, value] of Object.entries(kept)) {
    const leak = sent.find((request) => request.includes(value))
    assert(!leak, `${what} never leaves the browser; got ${leak}`)
  }
}

/** Opens the page of the fixture and waits for the planning. What stands there instead helps to find the reason. */
const waitForPlanning = async (page: Page) => {
  const planning = page.getByTestId('trainer-course-plan-view')
  try {
    await planning.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }).waitFor()
  } catch (error) {
    const body = (await page.locator('body').textContent() ?? '').replace(/\s+/gu, ' ').trim()
    throw new Error(`${error instanceof Error ? error.message : String(error)}\nURL: ${page.url()}\nBody: ${body.slice(0, 2_000)}`)
  }
  return planning
}

/** A section of the plan, by the name that its row tells a screen reader. */
const sectionRow = (page: Page, title: string) => page.getByTestId('course-plan-block').filter({
  has: page.getByRole('button', { name: `Bearbeiten: ${title} (` }),
})
/** A click on the row opens the form of the section in its place. */
const openSection = async (page: Page, title: string) => {
  await sectionRow(page, title).getByTestId('course-plan-timeline-block').click()
  const form = page.getByTestId('course-plan-form')
  await form.getByRole('heading', { name: 'Abschnitt ändern', exact: true }).waitFor()
  return form
}
/** What stands below the title of a section: its dates, its kind and how much it holds. */
const sectionFacts = (page: Page, title: string) => sectionRow(page, title).locator('.tr-plan-name > small').first().innerText()
const saveSection = async (form: Locator) => {
  await form.getByRole('button', { name: 'Speichern', exact: true }).click()
  await form.waitFor({ state: 'detached' })
}
const chosenTopics = (form: Locator) => form.locator('.tr-plan-topics > p > strong > span').allTextContents()
const dateField = (form: Locator, label: 'Von' | 'Bis einschließlich' | 'Termin') => form.getByLabel(label, { exact: true })

const isFocused = (target: Locator) => target.evaluate((element) => element === document.activeElement)
/** The page moves the focus with the next frame. */
const waitForFocus = async (page: Page, target: Locator, message: string) => {
  const isThere = await page.waitForFunction((element) => element === document.activeElement, await target.elementHandle(), { timeout: 5_000 }).then(() => true, () => false)
  assert(isThere, `${message}; the focus is at ${await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 120))}`)
}

/** Says no to a question of the page. Afterwards the keyboard is where it was before. */
const cancelQuestion = async (page: Page, title: string, trigger: Locator, by: 'button' | 'Escape' = 'button') => {
  const question = page.getByRole('dialog', { name: title, exact: true })
  await question.waitFor()
  if (by === 'Escape') await page.keyboard.press('Escape')
  else await question.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await question.waitFor({ state: 'detached' })
  await waitForFocus(page, trigger, `cancelling “${title}” restores the keyboard focus to its trigger`)
}
/** Whether the browser would ask before this page is closed or loaded again. */
const asksBeforeClosing = (page: Page) => page.evaluate(() => !window.dispatchEvent(new Event('beforeunload', { cancelable: true })))
const leaveQuestion = 'Ungespeicherte Änderungen verwerfen?'
const draftQuestion = 'Ungespeicherte Eingaben verwerfen?'

const assertNoOverflow = async (page: Page, what: string) => {
  const width = await page.evaluate(() => Object.fromEntries(['html', '[data-testid="trainer-course-plan-view"]', '[data-testid="course-plan-timeline"]', '[data-testid="trainer-learning-plan-preview"]']
    .flatMap((selector) => { const element = document.querySelector(selector); return element ? [[selector, { shown: element.clientWidth, needed: element.scrollWidth }]] : [] })))
  assert(Object.values(width).every(({ shown, needed }) => needed <= shown), `${what}: nothing is wider than the page; got ${JSON.stringify(width)}`)
}

/** Where the bars, today and the names of the days stand on the screen, in pixels. */
const measureTimeline = async (timeline: Locator) => {
  // A saved section grows into its place. Only where it ends up counts.
  await timeline.evaluate(async (element) => { await Promise.all(element.getAnimations({ subtree: true }).map(({ finished }) => finished)) })
  return timeline.evaluate((element) => {
    const card = element.getBoundingClientRect(), axis = element.querySelector('.tr-plan-axis > div')!.getBoundingClientRect(), word = element.querySelector('.tr-plan-axis b')!.getBoundingClientRect()
    return {
      card: { left: card.left, right: card.right },
      axis: { left: axis.left, right: axis.right },
      word: { left: word.left, right: word.right },
      days: [...element.querySelectorAll('.tr-plan-axis span')].map((day) => ({ name: day.textContent, left: day.getBoundingClientRect().left })),
      bars: [...element.querySelectorAll<HTMLElement>('[data-testid="course-plan-timeline-block"]')].map((row) => {
        const track = row.querySelector('.tr-plan-track')!, whole = track.getBoundingClientRect(), { left, right } = track.querySelector('i')!.getBoundingClientRect()
        return { start: row.dataset.start!, left, right, track: { left: whole.left, right: whole.right }, today: whole.left + Number.parseFloat(getComputedStyle(track, '::before').left) }
      }),
    }
  })
}

const readDownload = async (download: Download) => {
  const path = await download.path()
  assert(path, 'course-plan export has a local download path')
  return readFile(path, 'utf8')
}

const planActions = (page: Page) => page.locator('summary[aria-label="Weitere Aktionen"]')
const planActionsAreOpen = async (page: Page) => await planActions(page).locator('..').getAttribute('open') !== null
const openPlanActions = async (page: Page) => {
  if (!await planActionsAreOpen(page)) await planActions(page).click()
}
const closePlanActions = async (page: Page) => {
  if (await planActionsAreOpen(page)) await planActions(page).press('Escape')
}

const openPlanName = async (page: Page) => {
  const summary = page.locator('summary').filter({ hasText: 'Name des Plans' })
  if (await summary.locator('..').getAttribute('open') === null) await summary.click()
}

/**
 * The learning focus: a freely chosen set of learning goals the learner concentrates on. A focus is a plan
 * on its own (`withSection: false`, the case of a trainer who agreed six goals with a learner); beside a
 * paused general section it stays the only thing that guides the learner.
 */
const verifyLearningFocusUi = async (browser: Browser, baseUrl: string, {
  linkedLearner = false, withSection = true,
}: { linkedLearner?: boolean; withSection?: boolean } = {}) => {
  const assessmentId = 'trainer-course-plan-assessment'
  const foundationId = 'trainer-course-plan-foundation'
  const uncoveredId = 'trainer-course-plan-uncovered'
  const assessmentTitle = 'Mechanik-Aufgabenpaket'
  const foundationTitle = 'Einheiten sicher umrechnen'
  const uncoveredTitle = 'Messunsicherheit beschreiben'
  const broadTitle = 'Allgemeiner Physikplan'
  // A focus without a name of its own is stored as "Lernfokus", and the plan shows what it holds.
  const focusTitle = withSection ? 'Vor der Klausur Mechanik' : 'Lernfokus'
  const shownFocusTitle = withSection ? focusTitle : 'Kräfte beschreiben und 2 weitere Themen'
  const focusChip = 'Lernfokus gesetzt · kein Tages- oder Wochenziel'
  const today = localDateString()
  const deadline = addDays(today, 20)
  const focusSession: ClassSession = linkedLearner
    ? {
        ...normalClassSession,
        rootLandscapeId: landscapeId,
        personalConfig: { [landscapeId]: { selected: true, filterId: 'LK' } },
        students: [{ id: studentId, name: 'Alex', accessMode: 'learner-id' }],
        source: 'existing-learner',
      }
    : { ...normalClassSession, students: [] }
  const focusPlanId = getTeacherCoursePlanStorageId(focusSession)
  const fixtureLandscape = {
    ...landscape,
    goals: [
      goal(rootGoalId, 'Physik', [clusterGoalId, foundationId, uncoveredId, assessmentId]),
      goal(clusterGoalId, 'Mechanik', [firstGoalId, secondGoalId]),
      goal(firstGoalId, 'Kräfte beschreiben'),
      { ...goal(secondGoalId, 'Bewegungen auswerten'), requires: [foundationId] },
      goal(foundationId, foundationTitle),
      goal(uncoveredId, uncoveredTitle),
      {
        ...goal(assessmentId, assessmentTitle),
        requires: [firstGoalId, secondGoalId],
        examData: {
          reviewStatus: 'released',
          coveredGoalIds: [firstGoalId, secondGoalId],
          taskContent: 'Beschreibe Kräfte und werte die Bewegungen aus.',
          solutionContent: 'Die Kräfte und Bewegungen werden fachlich korrekt beschrieben.',
          scoring: {
            maxPoints: 10,
            passingPoints: 7,
            steps: [{ id: 'mechanics', points: 10, description: 'Kräfte und Bewegungen auswerten' }],
          },
        },
      },
    ],
  }
  const initialPlan = createTeacherCoursePlan({
    classId: focusPlanId,
    createdOn: today,
    recordedAt: fixtureTime.toISOString(),
  })
  assert(initialPlan, 'the learning-focus fixture starts with a valid plan')
  initialPlan.blocks = withSection ? [{
    id: 'general-learning', kind: 'learning', goalId: rootGoalId, title: broadTitle,
    startDate: today, endDate: addDays(today, 13),
  }] : []
  const scopeIds = [firstGoalId, secondGoalId, foundationId, uncoveredId, assessmentId]
  if (linkedLearner) initialPlan.planningBaseline = {
    source: 'learner-planning-landscape-v1',
    curriculumId: landscapeId, landscapeId,
    scopeAtomicGoalIds: scopeIds, openAtomicGoalIds: scopeIds,
    totalAtomicGoalCount: scopeIds.length, masteredAtomicGoalCount: 0,
    capturedAt: fixtureTime.toISOString(),
  }
  const context = await browser.newContext({ locale: 'de-DE', timezoneId: 'Europe/Berlin' })
  try {
    await context.addInitScript((seed) => {
      if (sessionStorage.getItem('skillpilot_learning_focus_ui_seeded')) return
      sessionStorage.setItem('skillpilot_learning_focus_ui_seeded', '1')
      localStorage.setItem('skillpilot_lang', 'de')
      localStorage.setItem('skillpilot_terms_accepted_version', seed.termsVersion)
      localStorage.setItem('skillpilot_role', 'trainer')
      localStorage.setItem('skillpilot_trainer_landscape', seed.session.landscapeId)
      localStorage.setItem('skillpilot_active_class', seed.session.id)
      localStorage.setItem('skillpilot_classes', JSON.stringify([seed.session]))
      localStorage.setItem('skillpilot_test_trainer_course_plan_goal', seed.session.currentGoalId!)
      localStorage.setItem('skillpilot_teacher_course_plans_v1', JSON.stringify({
        schemaVersion: 1, plansByClassId: { [seed.plan.classId]: seed.plan },
      }))
    }, {
      termsVersion: CURRENT_TERMS_VERSION,
      session: focusSession,
      plan: initialPlan,
    })
    const page = await context.newPage()
    await page.clock.install({ time: fixtureTime })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    const sent = recordRequests(page)
    await installApi(page, [], { blocked: false, releases: [] }, fixtureLandscape)
    const previewBodies: ActivateLearnerLearningPlansRequest[] = []
    const activationBodies: ActivateLearnerLearningPlansRequest[] = []
    const subjectBodies: SaveLearnerLearningPlanRequest[] = []
    let activeServerPlan: Record<string, unknown> | null = null
    if (linkedLearner) await page.route(`**/api/ui/learners/${studentId}**`, async (route) => {
      const request = route.request()
      const pathname = new URL(request.url()).pathname
      const json = async (body: unknown) => route.fulfill({
        status: 200, contentType: 'application/json',
        headers: { 'Cache-Control': 'no-store' }, body: JSON.stringify(body),
      })
      const planDetail = (revision: number, plan: Pick<SaveLearnerLearningPlanRequest, 'planLabel' | 'blocks'>) => ({
        planId: landscapeId, revision, landscapeId, planLabel: plan.planLabel, stale: false,
        period: { startDate: today, endDate: deadline }, currentBlock: null, nextMilestone: null,
        buffer: { totalWorkdays: 0, remainingWorkdays: 0 }, nextEligibleGoal: null,
        continueReason: 'no-open-due-frontier-goal', canContinue: false, blocks: plan.blocks,
        learningScope: {
          kind: 'exam', sourceBlockId: plan.blocks.find((block) => block.kind === 'milestone')!.id,
          title: focusTitle, goalIds: [firstGoalId, uncoveredId, assessmentId],
          achievedGoalCount: 0, targetGoalCount: 3, needlePosition: 0,
          schedulingState: 'unscheduled', progressText: 'Lernfokus: 0 von 3 Lernzielen',
        },
      })
      if (request.method() === 'GET' && pathname === `/api/ui/learners/${studentId}`) {
        await json({ skillpilotId: studentId, selectedCurriculum: landscapeId,
          personalCurriculum: JSON.stringify(focusSession.personalConfig) })
      } else if (request.method() === 'GET' && pathname.endsWith('/planning-scope')) {
        // A real planning-scope read always has a new timestamp. It must not replace the
        // capture the plan was made with.
        await json({ ...initialPlan.planningBaseline,
          capturedAt: new Date(fixtureTime.getTime() + 60_000).toISOString() })
      } else if (request.method() === 'GET' && pathname.endsWith('/learning-plans')) {
        await json({ asOf: today, followLearningPlans: Boolean(activeServerPlan),
          status: learnerPlanStatus(today, [landscapeId], { followLearningPlans: Boolean(activeServerPlan) }),
          plans: activeServerPlan ? [activeServerPlan] : [] })
      } else if (request.method() === 'GET' && pathname.endsWith('/learning-plans/by-landscape')) {
        if (activeServerPlan) await json(activeServerPlan)
        else await route.fulfill({ status: 404, body: '' })
      } else if (request.method() === 'POST' && pathname.endsWith('/learning-plans/preview')) {
        const body = request.postDataJSON() as ActivateLearnerLearningPlansRequest
        previewBodies.push(body)
        await json({ asOf: body.asOf,
          days: Array.from({ length: 7 }, (_, index) => {
            const date = addDays(body.asOf, index)
            return { date, status: learnerPlanStatus(date, [landscapeId]) }
          }) })
      } else if (request.method() === 'POST' && pathname.endsWith('/learning-plans/activate')) {
        const body = request.postDataJSON() as ActivateLearnerLearningPlansRequest
        activationBodies.push(body)
        assert(body.plans.length === 1 && body.plans[0]?.expectedRevision === 0,
          'the focus activates the exact fresh learner-plan revision')
        activeServerPlan = planDetail(1, body.plans[0]!)
        await json({ asOf: body.asOf, followLearningPlans: true, plans: [activeServerPlan],
          selectedPlanId: landscapeId, selectedLandscapeId: landscapeId,
          focusGoalId: firstGoalId, activeGoalId: firstGoalId, state: {} })
      } else if (request.method() === 'PUT' && pathname.endsWith('/learning-plans/by-landscape')) {
        const body = request.postDataJSON() as SaveLearnerLearningPlanRequest
        subjectBodies.push(body)
        activeServerPlan = planDetail(body.expectedRevision + 1, body)
        await json(activeServerPlan)
      } else {
        throw new Error(`Unexpected learning-focus request: ${request.method()} ${pathname}`)
      }
    })
    const readPlan = async () => (await storedPlan(page, focusPlanId))!
    await page.goto(`${baseUrl}${fixturePath}`)
    const planning = await waitForPlanning(page), form = page.getByTestId('course-plan-form')
    if (withSection) {
      const sectionSwitch = (await openSection(page, broadTitle)).getByRole('switch', { name: /^Abschnitt ist aktiv/u })
      assert(await sectionSwitch.isChecked(), 'legacy sections without an active property remain active')
      await form.getByText('Abschnitt ist aktiv', { exact: true }).click()
      assert(!(await sectionSwitch.isChecked()), 'a section can be paused directly in its form')
      assertJsonEqual(await readPlan(), initialPlan, 'the switch alone changes nothing in the saved plan')
      await saveSection(form)
      const pausedPlan = await readPlan()
      assert(pausedPlan.blocks[0]?.active === false, 'pausing is saved with the section as active:false')
      assert(pausedPlan.blocks[0]?.kind === 'learning'
        && pausedPlan.blocks[0].startDate === today
        && pausedPlan.blocks[0].endDate === addDays(today, 13), 'pausing preserves the section dates')
      // The isolated Vite server serves the fixture entry rather than SPA routes.
      await page.goto(`${baseUrl}${fixturePath}`)
      await waitForPlanning(page)
      assert(/^pausiert · 4\.\s?–\s?17\. Sept?\. · \d Lernziele$/u.test(await sectionFacts(page, broadTitle))
        && await sectionRow(page, broadTitle).getAttribute('data-active') === 'false'
        && await sectionRow(page, broadTitle).locator('.tr-plan-track > i').isVisible(),
        `the inactive section remains visible on the timeline after a reload; got ${await sectionFacts(page, broadTitle)}`)
      assert(!(await (await openSection(page, broadTitle)).getByRole('switch').isChecked()), 'the paused section remains paused after reload')
      await form.getByRole('button', { name: 'Abbrechen', exact: true }).click()
    }

    await page.getByRole('button', { name: 'Lernfokus einplanen', exact: true }).click()
    const focusGoals = form.getByTestId('course-plan-focus-goals')
    assert(await dateField(form, 'Termin').inputValue() === addDays(today, 13),
      'a new focus proposes the two weeks a new section proposes')
    const picker = form.getByTestId('course-plan-topic-picker')
    await picker.getByRole('heading', { name: 'Lernziele auswählen', exact: true }).waitFor()
    await picker.getByText('Wähle ein oder mehrere Lernziele aus.', { exact: true }).waitFor()
    const planWithoutFocus = await readPlan()
    await form.getByRole('button', { name: 'Speichern', exact: true }).click()
    await form.getByRole('alert').getByText('Bitte wähle mindestens ein Lernziel aus.', { exact: true }).waitFor()
    assertJsonEqual(await readPlan(), planWithoutFocus, 'a learning focus without learning goals is not saved')
    await picker.getByRole('button', { name: 'Mechanik aufklappen', exact: true }).click()
    // Goals of different sections: one of the cluster, one beside it, and a task.
    await picker.getByRole('checkbox', { name: 'Kräfte beschreiben auswählen', exact: true }).check()
    await picker.getByRole('checkbox', { name: `${uncoveredTitle} auswählen`, exact: true }).check()
    await picker.getByRole('checkbox', { name: `${assessmentTitle} auswählen`, exact: true }).check()
    const matchingTasks = picker.getByTestId('course-plan-focus-tasks')
    assert(await matchingTasks.getByRole('checkbox', { name: `${assessmentTitle} in den Lernfokus aufnehmen`, exact: true }).isChecked(),
      'a task has one consistent selection in the tree and in the list of matching tasks')
    await picker.getByText('2 Lernziele · 1 Aufgabe', { exact: true }).waitFor()
    // Only the explanation of the kind "Termin" may mention an exam.
    const focusWords = await form.evaluate((element) => [...element.children].filter((part) => part.tagName !== 'FIELDSET').map((part) => (part as HTMLElement).innerText).join('\n'))
    assert(focusWords.includes('Termin') && !focusWords.includes('Klausur'), 'the focus form names no exam')
    if (withSection) await form.getByLabel(/^Bezeichnung/u).fill(focusTitle)
    await dateField(form, 'Termin').fill(deadline)
    const screenshots = process.env.SKILLPILOT_LEARNING_FOCUS_SCREENSHOTS
    if (screenshots) await mkdir(screenshots, { recursive: true })
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 })
      assert(await picker.evaluate((element) => element.scrollWidth <= element.clientWidth),
        `the focus selection fits the ${width}px viewport`)
      if (screenshots) {
        await matchingTasks.scrollIntoViewIfNeeded()
        await page.screenshot({ path: `${screenshots}/focus-selection-${width}.png`, fullPage: true })
      }
    }
    await page.setViewportSize({ width: 1280, height: 720 })
    await focusGoals.getByRole('button', { name: 'Auswahl schließen', exact: true }).click()
    assertJsonEqual((await chosenTopics(form)).sort(), ['Kräfte beschreiben', assessmentTitle, uncoveredTitle], 'the form lists exactly the selected goals and the selected task')
    await focusGoals.getByText('2 Lernziele · 1 Aufgabe', { exact: true }).waitFor()
    await saveSection(form)
    await sectionRow(page, shownFocusTitle).waitFor()
    const savedPlan = await readPlan()
    const savedFocus = savedPlan.blocks.find((block) => block.kind === 'milestone')
    assert(savedFocus?.kind === 'milestone' && savedFocus.title === focusTitle && savedFocus.date === deadline,
      'the focus is saved with its name and date')
    assertJsonEqual([...(savedFocus.goalIds ?? [])].sort(), [firstGoalId, uncoveredId, assessmentId].sort(),
      'the focus holds exactly the selected learning goals and the selected task')
    assert(savedPlan.blocks.length === (withSection ? 2 : 1), 'setting a focus adds no learning section')
    assert(/^24\. Sept?\. · Lernfokus · 2 Lernziele · 1 Aufgabe$/u.test(await sectionFacts(page, shownFocusTitle)),
      `the plan names the learning focus, its day, its goals and its tasks; got ${await sectionFacts(page, shownFocusTitle)}`)
    assert(await planning.getByRole('alert').count() === 0, 'a focus needs no completed preparation')
    if (screenshots) await page.screenshot({ path: `${screenshots}/focus-plan-${withSection ? 'beside-section' : 'only'}.png`, fullPage: true })
    const kept = { 'the course ID': classId, 'the plan ID': focusPlanId, 'the name of the course': focusSession.name, 'the name of the learner': 'Alex' }
    if (!linkedLearner) {
      assertKeptInBrowser(sent, kept)
      assert(errors.length === 0, `learning-focus browser errors:\n${errors.join('\n')}`)
      return
    }

    // The focus alone, or the focus beside a paused section, can be applied to the learner.
    const sharedPlanning = page.getByTestId('trainer-learning-plan-activation')
    await sharedPlanning.getByText('Bereit zur Aktivierung', { exact: true }).waitFor()
    await sharedPlanning.getByText(focusChip, { exact: true }).waitFor()
    const publishSubject = page.getByRole('button', { name: 'Nur dieses Fach aktualisieren', exact: true })
    await openPlanActions(page)
    assert(!(await publishSubject.isDisabled()), 'a focus also enables explicit subject publication')
    await publishSubject.click()
    const publication = page.getByTestId('course-plan-publication-confirmation')
    await publication.getByText(focusChip).waitFor()
    await publication.getByText('Alex hat in diesem Fach noch keinen Plan.', { exact: true }).waitFor()
    assert(activationBodies.length === 0 && subjectBodies.length === 0, 'opening subject publication does not activate the focus')
    await publication.getByRole('button', { name: 'Abbrechen', exact: true }).click()
    await publication.waitFor({ state: 'detached' })
    await sharedPlanning.getByRole('button', { name: 'Für Alex aktivieren', exact: true }).click()
    const confirmation = page.getByTestId('trainer-learning-plan-activation-confirmation')
    await confirmation.waitFor()
    assert(previewBodies.length === 1, 'the plan is checked once before the confirmation')
    assertJsonEqual(previewBodies[0]!.plans[0]!.blocks.find((block) => block.kind === 'milestone'), savedFocus,
      'the check before the confirmation reads the focus as it was saved')
    assert(activationBodies.length === 0, 'the check before the confirmation never applies the focus')
    await confirmation.getByRole('button', { name: 'Planung jetzt übernehmen', exact: true }).click()
    await sharedPlanning.getByText('Der Plan gilt jetzt für Alex. Das nächste Lernziel ist ausgewählt.', { exact: true }).waitFor()
    assertJsonEqual([activationBodies.length, subjectBodies.length], [1, 0], 'the focus is applied exactly once after confirmation')
    const appliedPlan = activationBodies[0]!.plans[0]!, learnerBlocks = appliedPlan.blocks
    assertJsonEqual(learnerBlocks.find((block) => block.kind === 'milestone'), savedFocus,
      'the learner gets exactly the selected goals and task')
    if (withSection) {
      assert(learnerBlocks.length === 2
        && learnerBlocks.every((block) => block.kind !== 'learning' || block.active === false),
        'the paused general section stays paused beside the focus and no section is manufactured')
    } else {
      assert(learnerBlocks.length === 1, 'a focus is a plan on its own, without any learning section')
    }
    assert(!JSON.stringify(activationBodies).includes('"mastery"'), 'applying a focus does not manufacture learner mastery')
    assertJsonEqual(await readPlan(), savedPlan, 'applying the focus does not change the local plan')
    await page.goto(`${baseUrl}${fixturePath}`)
    await sharedPlanning.getByRole('button', { name: 'Aktiv für Alex', exact: true }).waitFor()
    await sharedPlanning.getByText(focusChip, { exact: true }).waitFor()
    assert(activationBodies.length === 1, 'reading an active focus does not apply it again')
    if (!withSection) {
      // A plan without a name of its own. Both ways to the learner send the same copy, so this way changes nothing.
      await openPlanActions(page)
      await publishSubject.click()
      await publication.getByRole('button', { name: 'Bei Alex ersetzen', exact: true }).click()
      await planning.getByRole('status').getByText('Der Plan für dieses Fach ist bei Alex gespeichert.', { exact: true }).waitFor()
      assertJsonEqual(subjectBodies, [{ expectedRevision: 1, planLabel: appliedPlan.planLabel, blocks: learnerBlocks }],
        'one subject alone is given with the same name and the same sections as all subjects together')
      await sharedPlanning.getByRole('button', { name: 'Aktiv für Alex', exact: true }).waitFor()
    }
    assertKeptInBrowser(sent, kept)
    assert(errors.length === 0, `learning-focus activation browser errors:\n${errors.join('\n')}`)
  } finally {
    await context.close()
  }
}

/** The planning of a linked learner and its preview fit a wide and a narrow screen. The pictures are only for looking at them. */
const verifyLinkedPlanningLayout = async (page: Page, screenshots?: string) => {
  const size = page.viewportSize()!, planName = page.locator('summary').filter({ hasText: 'Name des Plans' })
  await closePlanActions(page)
  if (await planName.locator('..').getAttribute('open') !== null) await planName.click()
  for (const [name, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]] as const) {
    await page.setViewportSize({ width, height })
    await assertNoOverflow(page, `the ${name} planning of a linked learner`)
    if (screenshots) await page.screenshot({ path: `${screenshots}-${name}.png`, fullPage: true })
    await page.getByRole('button', { name: 'Vorschau', exact: true }).click()
    await page.getByTestId('trainer-learning-plan-preview-summary').waitFor()
    await assertNoOverflow(page, `the ${name} preview of a linked learner`)
    if (screenshots) await page.screenshot({ path: `${screenshots}-preview-${name}.png`, fullPage: true })
    await page.getByRole('button', { name: 'Zurück zur Planung', exact: true }).click()
  }
  await page.setViewportSize(size)
}

/** A goal leads to its place in the published book of the subject, in the edition of the interface language, and from there back to the course. */
const verifyGoalBookLink = async (browser: Browser, baseUrl: string, language: 'de' | 'en', words: { open: string; book: string; back: string }) => {
  // A course with an edition in both languages.
  const bookLandscapeId = '3bdc6a37-9468-50ab-aee4-0a6180db477b', session: ClassSession = { ...normalClassSession, landscapeId: bookLandscapeId, students: [], currentGoalId: firstGoalId }
  const address = goalBookPath(convertLearningGoal(goal(firstGoalId, 'Kräfte beschreiben') as Parameters<typeof convertLearningGoal>[0], { landscapeId: bookLandscapeId }), language)
  const context = await browser.newContext({ locale: language === 'de' ? 'de-DE' : 'en-US', timezoneId: 'Europe/Berlin' })
  try {
    await context.addInitScript((seed) => {
      localStorage.setItem('skillpilot_lang', seed.language)
      localStorage.setItem('skillpilot_terms_accepted_version', seed.termsVersion)
      localStorage.setItem('skillpilot_role', 'trainer')
      localStorage.setItem('skillpilot_classes', JSON.stringify([seed.session]))
    }, { language, termsVersion: CURRENT_TERMS_VERSION, session })
    const page = await context.newPage()
    await installApi(page, [], { blocked: false, releases: [] }, { ...landscape, landscapeId: bookLandscapeId })
    await page.goto(`${baseUrl}${fixturePath}`)
    await page.getByRole('button', { name: words.open, exact: true }).click()
    await page.getByTestId('trainer-goals-tab').click()
    const goalTitle = page.getByRole('heading', { name: 'Kräfte beschreiben', exact: true }), link = page.getByRole('link', { name: words.book, exact: true })
    await goalTitle.waitFor()
    assertJsonEqual([await link.getAttribute('href'), await link.getAttribute('target')], [address, null], `the goal links its place in the ${language} edition, in this tab`)
    const courseAddress = page.url()
    await link.click()
    await page.getByTestId('goal-book-shell').waitFor()
    const { pathname, search, hash } = new URL(page.url())
    assertJsonEqual([`${pathname}${search}${hash}`, context.pages().length], [address, 1], 'the public book opens in this tab')
    await page.getByRole('link', { name: words.back, exact: true }).click()
    await goalTitle.waitFor()
    assert(page.url() === courseAddress, `the book leads back to the goal of the course; got ${page.url()}`)
  } finally {
    await context.close()
  }
}

/** The same plan is open in two tabs. What one of them saves appears in the other, also beside an open form, and no tab writes over the other. */
const verifyTwoTabs = async (browser: Browser, baseUrl: string) => {
  const context = await browser.newContext({ locale: 'de-DE', timezoneId: 'Europe/Berlin' })
  try {
    await context.addInitScript((seed) => {
      if (localStorage.getItem('skillpilot_role')) return
      localStorage.setItem('skillpilot_lang', 'de')
      localStorage.setItem('skillpilot_terms_accepted_version', seed.termsVersion)
      localStorage.setItem('skillpilot_role', 'trainer')
      localStorage.setItem('skillpilot_classes', JSON.stringify([seed.session]))
    }, { termsVersion: CURRENT_TERMS_VERSION, session: { ...normalClassSession, students: [] } })
    const openPlan = async () => {
      const page = await context.newPage()
      await installApi(page, [], { blocked: false, releases: [] })
      await page.goto(`${baseUrl}${fixturePath}`)
      await page.getByRole('button', { name: 'Kurs Physik LK öffnen', exact: true }).click()
      await page.getByTestId('trainer-plan-tab').click()
      await waitForPlanning(page)
      return page
    }
    const one = await openPlan(), other = await openPlan()
    const newDate = async (page: Page, title: string) => {
      await page.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }).click()
      const form = page.getByTestId('course-plan-form')
      await form.getByRole('radio', { name: /^Termin/u }).check()
      await form.getByLabel(/^Bezeichnung/u).fill(title)
      await dateField(form, 'Termin').fill(addDays(localDateString(new Date()), 20))
      return form
    }
    const dates = (page: Page) => page.getByTestId('course-plan-block').locator('strong').allInnerTexts().then((titles) => titles.toSorted())
    const stored = () => one.evaluate((key) => Object.values((JSON.parse(localStorage.getItem(key) ?? '{}') as { plansByClassId: Record<string, { blocks: { title: string }[] }> }).plansByClassId)
      .flatMap(({ blocks }) => blocks.map(({ title }) => title)).toSorted(), TEACHER_COURSE_PLAN_STORAGE_KEY)
    await saveSection(await newDate(one, 'Klausur'))
    await sectionRow(other, 'Klausur').waitFor()
    const open = await newDate(other, 'Ausflug')
    await saveSection(await newDate(one, 'Zeugnisse'))
    await sectionRow(other, 'Zeugnisse').waitFor()
    assert(await open.getByLabel(/^Bezeichnung/u).inputValue() === 'Ausflug', 'the form that is open keeps what the teacher has written')
    await saveSection(open)
    await sectionRow(one, 'Ausflug').waitFor()
    for (const page of [one, other]) assertJsonEqual(await dates(page), ['Ausflug', 'Klausur', 'Zeugnisse'], 'both tabs show the whole plan')
    assertJsonEqual(await stored(), ['Ausflug', 'Klausur', 'Zeugnisse'], 'nothing that one tab has saved is lost')
    // A section is open here while the other tab removes it. An unchanged one closes, and a change becomes a new section.
    const remove = async (title: string) => {
      const form = await openSection(one, title)
      await form.getByRole('button', { name: 'Entfernen', exact: true }).click()
      await form.getByRole('button', { name: 'Wirklich entfernen', exact: true }).click()
      await sectionRow(one, title).waitFor({ state: 'detached' })
    }
    const unchanged = await openSection(other, 'Ausflug')
    await remove('Ausflug')
    await unchanged.waitFor({ state: 'detached' })
    const changed = await openSection(other, 'Klausur')
    await changed.getByLabel(/^Bezeichnung/u).fill('Klausur Mechanik')
    await remove('Klausur')
    await changed.getByRole('heading', { name: 'Neuer Abschnitt', exact: true }).waitFor()
    await saveSection(changed)
    await sectionRow(one, 'Klausur Mechanik').waitFor()
    assertJsonEqual(await stored(), ['Klausur Mechanik', 'Zeugnisse'], 'what the teacher has changed is not lost')
  } finally {
    await context.close()
  }
}

const appRoot = fileURLToPath(new URL('../', import.meta.url))
for (const definition of GOAL_BOOK_PUBLICATION_REGISTRY) {
  const asUiGoal = (raw: object, landscape: string = definition.landscapeId) => convertLearningGoal(raw as Parameters<typeof convertLearningGoal>[0], { landscapeId: landscape })
  const atomicGoal = goal(firstGoalId, 'Kräfte beschreiben')
  // A course in two languages links the edition of the interface language; an unlisted edition is never offered.
  const edition = goalBookDefinitionForLanguage(definition.landscapeId, definition.language)!
  assert(definition.listed === false ? edition.bookId !== definition.bookId : edition.bookId === definition.bookId,
    'the language lookup offers every listed edition and no unlisted one')
  assert(goalBookPath(asUiGoal(atomicGoal), definition.language) === `${goalBookRoute(edition.bookId)}#goal-${firstGoalId}`,
    'compatible ordinary atoms link to the exact registered public book route')
  for (const [what, other] of Object.entries({
    'a section': asUiGoal(goal(clusterGoalId, 'Mechanik', [firstGoalId])),
    'an exam': asUiGoal({ ...atomicGoal, examData: { taskContent: 'Beschreibe die Kräfte.' } }),
    'a card deck': asUiGoal({ ...atomicGoal, tags: ['LK', 'srs-deck:mechanics'] }),
    'a goal with an unsafe ID': asUiGoal({ ...atomicGoal, id: 'goal"><script>' }),
    'a goal of an unpublished curriculum': asUiGoal(atomicGoal, landscapeId),
  })) assert(goalBookPath(other, definition.language) === undefined, `${what} has no place of its own in a public book`)
}
const readSource = (path: string) => readFile(fileURLToPath(new URL(path, import.meta.url)), 'utf8')
assert(
  (await readSource('../src/components/trainer/CourseWorkspace.tsx')).includes('key={`${activeCoursePlanStorageId}:${activeCoursePlanLearnerId}:${language}`}'),
  'the trainer remounts the course-plan workspace when the linked learner identity changes',
)
const coursePlanViewSource = await readSource('../src/components/CoursePlanPilotView.tsx')
assert(
  coursePlanViewSource.includes('confirmation.learnerId !== normalizedLearnerId')
    && coursePlanViewSource.includes('confirmation.landscapeId !== normalizedLandscapeId'),
  'publication confirmation is bound to the learner and subject inspected before the write',
)
const server = await startViteTestServer(
  appRoot,
  'scripts/fixtures/trainerCoursePlanUi.html',
  { plugins: [tailwindcss()] },
)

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
  const context = await browser.newContext({ locale: 'de-DE' })
  await context.addInitScript(({ fixtureClassId, fixtureLandscapeId, fixtureSession, termsVersion }) => {
    if (sessionStorage.getItem('skillpilot_trainer_course_plan_seeded') === '1') return
    sessionStorage.setItem('skillpilot_trainer_course_plan_seeded', '1')
    localStorage.setItem('skillpilot_lang', 'de')
    localStorage.setItem('skillpilot_terms_accepted_version', termsVersion)
    localStorage.setItem('skillpilot_role', 'trainer')
    localStorage.setItem('skillpilot_trainer_landscape', fixtureLandscapeId)
    localStorage.setItem('skillpilot_active_class', fixtureClassId)
    localStorage.setItem('skillpilot_classes', JSON.stringify([fixtureSession]))
  }, {
    fixtureClassId: classId,
    fixtureLandscapeId: landscapeId,
    fixtureSession: normalClassSession,
    termsVersion: CURRENT_TERMS_VERSION,
  })

  const page = await context.newPage()
  await page.clock.install({ time: fixtureTime })
  const browserErrors: string[] = []
  const learnerRequests: string[] = []
  const failedLearnerRequests: string[] = []
  const learnerRequestGate: LearnerRequestGate = { blocked: false, releases: [] }
  page.on('pageerror', (error) => browserErrors.push(error.message))
  page.on('requestfailed', (request) => {
    const pathname = new URL(request.url()).pathname
    if (pathname.includes(`/learners/${studentId}/`)) failedLearnerRequests.push(pathname.split(studentId)[1]!)
  })
  const sent = recordRequests(page)
  await installApi(page, learnerRequests, learnerRequestGate)

  await page.goto(`${server.baseUrl}${fixturePath}`)
  await page.getByRole('heading', { name: 'Deine Kurse', exact: true }).waitFor()
  assertJsonEqual(learnerRequests, [], 'the list of courses asks for no learner data')
  await page.getByRole('button', { name: 'Kurs Physik LK öffnen', exact: true }).focus()
  await page.keyboard.press('Enter')
  const learnersTab = page.getByTestId('trainer-learners-tab'), planTab = page.getByTestId('trainer-plan-tab'), goalsTab = page.getByTestId('trainer-goals-tab')
  const learners = page.getByRole('region', { name: 'Lernende', exact: true }), learner = page.getByTestId(`trainer-learner-${studentId}`)
  await learner.getByText('1 von 3 Lernzielen', { exact: true }).waitFor()
  assert(await learnersTab.getAttribute('aria-current') === 'page', 'a course opens with its learners')
  learnerRequests.length = 0
  await planTab.focus()
  await page.keyboard.press('Enter')
  const planning = await waitForPlanning(page)
  await page.waitForTimeout(300)

  const url = new URL(page.url())
  assert(url.searchParams.get('view') === 'plan', 'the plan workspace is represented in the trainer URL')
  assert(await planTab.getAttribute('aria-current') === 'page', 'the tab of the planning is the current one')
  assert((await planning.innerText()).startsWith('Abschnitt hinzufügen'), 'teaching guidance does not precede editing in the plan workspace')
  assert(await page.getByTestId('trainer-learning-plan-activation').count() === 0 && await page.getByRole('button', { name: 'Vorschau', exact: true }).count() === 0,
    'local-only courses offer no learner-specific preview')
  assert(await page.getByText(studentName, { exact: true }).count() === 0, 'the local plan workspace does not render learner names')
  assert(await planActions(page).count() === 0, 'an empty plan has nothing to export or to give away')
  assertJsonEqual(learnerRequests, [], 'the local plan workspace does not request learner data')
  assert(await page.getByTestId('course-plan-empty-state').getByRole('heading', { name: 'Was kommt wann dran?', exact: true }).isVisible(), 'an empty plan says how it begins')

  const today = localDateString()
  const blockEnd = addDays(today, 13)
  const planBeforeSelection = await storedPlans(page)
  await goalsTab.click()
  await page.getByTestId('trainer-competence-tree-panel').locator(`[data-goal-id="${clusterGoalId}"]`).getByText('Mechanik').click()
  await page.getByText('Die lernende Person kann mechanik erklären.', { exact: true }).waitFor()
  assert(await page.getByRole('link', { name: 'Im Lernzielbuch', exact: true }).count() === 0, 'unsupported curriculum fixtures do not invent public book links')
  await page.getByRole('button', { name: 'Einplanen', exact: true }).click()
  const form = page.getByTestId('course-plan-form'), learningTopic = form.getByTestId('course-plan-learning-topic')
  await form.getByRole('heading', { name: 'Neuer Abschnitt', exact: true }).waitFor()
  assertJsonEqual(await chosenTopics(form), ['Mechanik'], 'the page of a learning goal prepares the existing section form with the exact authorized cluster')
  assertJsonEqual([...new Set(learnerRequests.splice(0))].sort(), ['GET /mastery', 'GET /planned', 'GET /planning-scope'], 'the learning goals only read what is saved')
  await form.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  const openTopics = page.getByTestId('course-plan-open-topics').getByRole('button'), planEnergy = page.getByRole('button', { name: 'Energie einplanen, 1 Lernziel', exact: true })
  await page.getByRole('button', { name: 'Mechanik einplanen, 2 Lernziele', exact: true }).click()
  assertJsonEqual(await chosenTopics(form), ['Mechanik'], 'a topic that is not planned yet prepares the same form')
  assertJsonEqual(await storedPlans(page), planBeforeSelection, 'reading and preparing a curriculum goal do not write the local plan')
  assert(await isFocused(form.getByRole('heading', { name: 'Neuer Abschnitt', exact: true })), 'a prepared form takes the keyboard')
  assert(await form.getByRole('combobox').count() === 0 && await form.getByRole('radio').count() === 4,
    'the section form offers the topic through the curriculum tree, not through a list of every goal')
  await learningTopic.getByRole('button', { name: 'Auswahl ändern', exact: true }).click()
  const learningTopicTree = form.getByTestId('course-plan-topic-picker')
  assert(await learningTopicTree.locator(`[data-topic-goal-id="${clusterGoalId}"]`).count() === 1
    && await learningTopicTree.getByRole('checkbox', { name: 'Mechanik auswählen', exact: true }).isChecked(),
    'the projected cluster is offered for planning and shown as the selected topic')
  assert(await learningTopicTree.getByTestId('course-plan-focus-tasks').count() === 0
    && await learningTopicTree.getByRole('heading', { name: 'Passende Aufgaben', exact: true }).count() === 0,
    'a learning section chooses topics without the tasks a learning focus offers')
  await learningTopic.getByRole('button', { name: 'Auswahl schließen', exact: true }).click()
  assertJsonEqual([await dateField(form, 'Von').inputValue(), await dateField(form, 'Bis einschließlich').inputValue()], [today, blockEnd], 'a first section proposes two weeks from today')
  await form.getByText('2 Lernziele in 10 Werktagen, also etwa 1 pro Woche. Ferien und Feiertage sind nicht abgezogen.', { exact: true }).waitFor()
  const saveStatus = page.getByTestId('course-plan-save-status')
  assert(await saveStatus.textContent() === '', 'a prepared section that nobody has touched is nothing to lose')
  await dateField(form, 'Bis einschließlich').fill(addDays(blockEnd, 1))
  assert(await saveStatus.textContent() === 'Nicht gespeicherte Änderungen', 'editing a block draft exposes an explicit unsaved status')
  // A browser without room refuses the plan. The section stays open with everything that was chosen, and can be saved as soon as there is room.
  await page.evaluate((key) => {
    const write = Storage.prototype.setItem
    Storage.prototype.setItem = function (name, value) {
      if (name === key && document.documentElement.dataset.storage === 'full') throw new DOMException('No room left', 'QuotaExceededError')
      write.call(this, name, value)
    }
    document.documentElement.dataset.storage = 'full'
  }, planStorageKey)
  await form.getByRole('button', { name: 'Speichern', exact: true }).click()
  await page.getByText('Der Kursplan konnte in diesem Browser nicht gespeichert werden.', { exact: true }).waitFor()
  assertJsonEqual([await chosenTopics(form), await dateField(form, 'Bis einschließlich').inputValue(), await saveStatus.textContent(), await storedPlans(page)],
    [['Mechanik'], addDays(blockEnd, 1), 'Nicht gespeicherte Änderungen', planBeforeSelection], 'a full storage loses nothing of an open section, and the page does not call it saved')
  await page.evaluate(() => { delete document.documentElement.dataset.storage })
  await dateField(form, 'Von').fill(today)
  await dateField(form, 'Bis einschließlich').fill(blockEnd)
  await saveSection(form)

  const mechanicsBlock = sectionRow(page, 'Mechanik'), mechanicsButton = mechanicsBlock.getByTestId('course-plan-timeline-block')
  await mechanicsBlock.waitFor()
  assert(/^4\.\s?–\s?17\. Sept?\. · 2 Lernziele$/u.test(await sectionFacts(page, 'Mechanik')), `the selected cluster is expanded to two planning units in its dates; got ${await sectionFacts(page, 'Mechanik')}`)
  assert(await saveStatus.textContent() === 'Auf diesem Gerät gespeichert', 'the plan says where it is saved')
  const offeredTopics = () => openTopics.evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label')))
  assertJsonEqual(await offeredTopics(), ['Energie einplanen, 1 Lernziel'], 'a planned topic is not offered again')
  await waitForFocus(page, mechanicsButton, 'after saving the keyboard goes on at the section')

  const timeline = page.getByTestId('course-plan-timeline')
  await page.keyboard.press('Enter')
  await mechanicsBlock.getByTestId('course-plan-form').waitFor()
  assert(await dateField(form, 'Von').inputValue() === today && await mechanicsButton.getAttribute('aria-expanded') === 'true', 'keyboard activation on a section of the timeline opens the existing date form in its place')
  const formHeading = form.getByRole('heading', { name: 'Abschnitt ändern', exact: true })
  assert(await isFocused(formHeading), 'the timeline edit action focuses the existing form heading')
  await form.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await waitForFocus(page, mechanicsButton, 'after the form the keyboard goes on at its section')
  assert(await mechanicsBlock.getByRole('checkbox').or(mechanicsBlock.getByRole('switch')).count() === 0, 'a closed section does not expose teaching-coverage controls')
  const planBeforeProgress = await storedPlans(page)
  assertJsonEqual(learnerRequests, [], 'planning a section asks for no learner data')
  await learnersTab.click()
  await learner.getByText('1 von 3 Lernzielen', { exact: true }).waitFor()
  const progressBar = learner.getByRole('progressbar', { name: `Lernfortschritt von ${studentName}`, exact: true })
  assertJsonEqual([await progressBar.getAttribute('aria-valuenow'), await progressBar.getAttribute('aria-valuemax')], ['1', '3'],
    'saved learning results are associated with the enrolled learner')
  assertJsonEqual((await learner.innerText()).split('\n'), ['NA', studentName, '1 von 3 Lernzielen'], 'a learner is shown with what is saved, without a pace or a teaching record')
  assert(await learners.getByRole('checkbox').or(learners.getByRole('switch')).count() === 0,
    'saved progress has no manual teaching or mastery confirmation controls')
  learnerRequestGate.progressUnavailable = true
  await learners.getByRole('button', { name: 'Lernstand aktualisieren', exact: true }).click()
  await learner.getByText('Der Lernstand ist gerade nicht erreichbar.', { exact: true }).waitFor()
  assert(await learners.getByText(/\d+ von \d+ Lernzielen/u).or(learners.getByRole('progressbar')).count() === 0,
    'an unavailable learner result is unknown rather than zero or a stale completed count')
  learnerRequestGate.progressUnavailable = false
  await learners.getByRole('button', { name: 'Lernstand aktualisieren', exact: true }).click()
  await learner.getByText('1 von 3 Lernzielen', { exact: true }).waitFor()
  assertJsonEqual(await storedPlans(page), planBeforeProgress,
    'reading and refreshing saved learning results never changes the local plan or historical teaching records')
  assertJsonEqual([...new Set(learnerRequests.splice(0))], ['GET /planning-scope'], 'learner progress reads only the current subject snapshot')
  await page.setViewportSize({ width: 390, height: 844 })
  await learners.scrollIntoViewIfNeeded()
  assert(await learners.evaluate((element) => element.scrollWidth <= element.clientWidth), 'saved learner progress fits on mobile')
  await assertNoOverflow(page, 'the learners on mobile')
  if (process.env.SKILLPILOT_COURSE_PLAN_PROGRESS_SCREENSHOT) {
    await learners.screenshot({ path: process.env.SKILLPILOT_COURSE_PLAN_PROGRESS_SCREENSHOT })
  }

  await page.setViewportSize({ width: 1280, height: 360 })
  await planTab.click()
  await waitForPlanning(page)
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await mechanicsButton.scrollIntoViewIfNeeded()
  assert(await page.evaluate(() => window.scrollY) > 0, 'editing starts from a section scrolled into view')
  await openSection(page, 'Mechanik')
  const editFormIsInView = await mechanicsBlock.evaluate((row) => ['[data-testid="course-plan-timeline-block"]', 'h3', 'fieldset'].every((selector) => {
    const { top, bottom } = row.querySelector(selector)!.getBoundingClientRect()
    return top >= 0 && bottom <= window.innerHeight
  }))
  assert(editFormIsInView, 'editing scrolls the section and the beginning of its form into the visible page')
  assert(await isFocused(formHeading), 'editing moves keyboard focus to the plan-section form heading')
  assertJsonEqual(await chosenTopics(form), ['Mechanik'], 'the visible edit form is prefilled with the existing curriculum target')
  assert(await dateField(form, 'Von').inputValue() === today, 'the edit form keeps the existing start date')
  assert(await dateField(form, 'Bis einschließlich').inputValue() === blockEnd, 'the edit form keeps the existing end date')
  const unsavedBlockEnd = addDays(blockEnd, 2)
  await dateField(form, 'Bis einschließlich').fill(unsavedBlockEnd)
  const storageBeforeDraftNavigation = await storedPlans(page)
  const urlBeforeDraftNavigation = page.url()
  for (const [what, trigger, by] of [
    ['the learners', learnersTab, 'button'],
    ['the learning goals', goalsTab, 'Escape'],
    ['the list of courses', page.getByRole('button', { name: 'Alle Kurse', exact: true }), 'button'],
  ] as const) {
    await trigger.click()
    await cancelQuestion(page, leaveQuestion, trigger, by)
    assert(page.url() === urlBeforeDraftNavigation, `cancelling the way to ${what} preserves the URL and active plan context`)
    assert(await dateField(form, 'Bis einschließlich').inputValue() === unsavedBlockEnd, `cancelling the way to ${what} preserves a local-only course draft`)
  }
  assertJsonEqual(await storedPlans(page), storageBeforeDraftNavigation, 'cancelled exits neither save nor replace the draft')
  assert(await asksBeforeClosing(page), 'the browser asks before a page with an unsaved draft is closed')
  await form.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  // Without a draft the page closes without a question. On a slow computer it notices a moment later that the draft is gone.
  await page.waitForFunction(() => window.dispatchEvent(new Event('beforeunload', { cancelable: true })))
  await page.setViewportSize({ width: 1280, height: 720 })

  await page.getByRole('button', { name: 'Lernfokus einplanen', exact: true }).click()
  await form.getByRole('heading', { name: 'Neuer Abschnitt', exact: true }).waitFor()
  assert(await form.getByRole('radio', { name: /^Lernfokus/u }).isChecked(), 'the focus entry opens the focus form directly')
  const topicPicker = form.getByTestId('course-plan-topic-picker')
  await topicPicker.getByRole('checkbox', { name: 'Mechanik auswählen', exact: true }).check()
  await topicPicker.getByRole('button', { name: 'Mechanik aufklappen', exact: true }).click()
  await topicPicker.getByRole('checkbox', { name: 'Kräfte beschreiben auswählen', exact: true }).uncheck()
  assert(await topicPicker.getByRole('checkbox', { name: 'Mechanik auswählen', exact: true }).evaluate((input) => (input as HTMLInputElement).indeterminate),
    'deselecting a child leaves its parent partly selected')
  await topicPicker.getByRole('checkbox', { name: 'Kräfte beschreiben auswählen', exact: true }).check()
  await topicPicker.getByRole('searchbox', { name: 'Themen durchsuchen', exact: true }).fill('Kräfte')
  assert(await topicPicker.getByRole('checkbox', { name: 'Mechanik auswählen', exact: true }).isDisabled(),
    'search ancestors cannot select invisible siblings')
  assert(await topicPicker.getByRole('button', { name: 'Bewegungen auswerten entfernen', exact: true }).count() === 1,
    'search does not clear a selected topic outside the visible results')
  await topicPicker.getByRole('searchbox', { name: 'Themen durchsuchen', exact: true }).fill('')
  const focusTitle = 'Mechanik-Aufgaben sicher bearbeiten'
  await form.getByLabel(/^Bezeichnung/u).fill(focusTitle)
  await dateField(form, 'Termin').fill(addDays(today, 20))
  const focusScreenshotDir = process.env.SKILLPILOT_LEARNING_FOCUS_SCREENSHOTS
  if (focusScreenshotDir) await mkdir(focusScreenshotDir, { recursive: true })
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 })
    assert(await topicPicker.evaluate((element) => element.scrollWidth <= element.clientWidth),
      `topic picker fits the ${width}px viewport without horizontal overflow`)
    await assertNoOverflow(page, `the form of a new focus at ${width}px`)
    if (focusScreenshotDir) {
      await topicPicker.scrollIntoViewIfNeeded()
      await page.screenshot({ path: `${focusScreenshotDir}/topic-picker-${width}.png`, fullPage: true })
    }
  }
  await page.setViewportSize({ width: 1280, height: 720 })
  await saveSection(form)
  // All topics of a section carry its name, in the form and in the list.
  await openSection(page, focusTitle)
  assertJsonEqual(await chosenTopics(form), ['Mechanik'], 'the topics of a whole section carry its name')
  await form.getByLabel(/^Bezeichnung/u).fill('')
  await saveSection(form)
  const unnamed = page.getByRole('button', { name: /^Bearbeiten: Mechanik \(Lernfokus,/u })
  await unnamed.click()
  await form.getByLabel(/^Bezeichnung/u).fill(focusTitle)
  await saveSection(form)
  await openSection(page, focusTitle)
  await form.getByRole('button', { name: 'Auswahl ändern', exact: true }).click()
  assert(await topicPicker.getByRole('button', { name: 'Kräfte beschreiben entfernen', exact: true }).count() === 1
    && await topicPicker.getByRole('button', { name: 'Bewegungen auswerten entfernen', exact: true }).count() === 1,
  'a saved milestone retains both selected topics')
  assert(await dateField(form, 'Termin').inputValue() === addDays(today, 20),
    'the saved focus retains its explicit date')
  await form.getByRole('button', { name: 'Abbrechen', exact: true }).click()

  await page.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }).click()
  await form.getByRole('radio', { name: /^Puffer/u }).check()
  assert(await dateField(form, 'Von').inputValue() === addDays(today, 14), 'a new section follows the last one, and a learning focus does not move it')
  await form.getByLabel(/^Bezeichnung/u).fill('Reserve')
  await dateField(form, 'Von').fill(addDays(today, 14))
  await dateField(form, 'Bis einschließlich').fill(addDays(today, 18))
  await saveSection(form)
  await sectionRow(page, 'Reserve').waitFor()
  // Moving a section takes one date. It stays as long as it is, also after a moment in which the field holds no day.
  await openSection(page, 'Reserve')
  for (const [start, end] of [[21, 25], [null, 25], [7, 11], [14, 18]] as const) {
    await dateField(form, 'Von').fill(start === null ? '' : addDays(today, start))
    assert(await dateField(form, 'Bis einschließlich').inputValue() === addDays(today, end), `a section that begins ${start === null ? 'on no day' : `${start} days later`} ends ${end} days later`)
  }
  await form.getByRole('button', { name: 'Abbrechen', exact: true }).click()

  const timelineBars = await timeline.getByTestId('course-plan-timeline-block').evaluateAll((buttons) => buttons.map((button) => {
    const bar = button.querySelector<HTMLElement>('.tr-plan-track > i')
    return { start: (button as HTMLElement).dataset.start, end: (button as HTMLElement).dataset.end,
      left: bar?.style.left, width: bar?.style.width }
  }))
  const learningBar = timelineBars.find((bar) => bar.start === today && bar.end === blockEnd)
  const bufferBar = timelineBars.find((bar) => bar.start === addDays(today, 14) && bar.end === addDays(today, 18))
  assert(learningBar && bufferBar && Math.abs(Number.parseFloat(learningBar.width ?? '') / Number.parseFloat(bufferBar.width ?? '') - 14 / 5) < 0.001,
    'learning and buffer bar widths share one proportional calendar axis')
  assert(Number.parseFloat(bufferBar.left ?? '') > Number.parseFloat(learningBar.left ?? ''), 'later sections start farther right on the same timeline')
  for (const viewport of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }]) {
    await page.setViewportSize(viewport)
    const measured = await measureTimeline(timeline), { bars, card, axis, word, days } = measured
    const [first, reserve, focus] = [today, addDays(today, 14), addDays(today, 20)].map((start) => bars.find((bar) => bar.start === start)!)
    // The first bar holds 14 days from today on. Everything else has to lie on the same scale.
    const day = (first.right - first.left) / 14, at = (offset: number) => first.left + offset * day, isAt = (place: number, offset: number) => Math.abs(place - at(offset)) < 1
    const check = (holds: boolean, what: string) => assert(holds, `${viewport.name}: ${what}; got ${JSON.stringify(measured)}`)
    check(day > 5 && isAt(reserve.left, 14) && isAt(reserve.right, 19), 'the bar of a section covers exactly its days')
    check((focus.left + focus.right) / 2 > at(20) && (focus.left + focus.right) / 2 < at(21), 'the sign of the learning focus stands at its day')
    check(bars.every((bar) => Math.abs(bar.today - at(0.5)) < 1), 'the line of today runs through the middle of this day in every row')
    check(bars.every(({ left, right, track }) => left >= track.left && right <= track.right && track.left === axis.left && track.right === axis.right), 'every bar stays on the axis')
    check(JSON.stringify(days.map(({ name }) => name)) === '["7.9.","14.9.","21.9."]' && days.every(({ left }, index) => isAt(left, 3 + 7 * index)), 'the axis names the Mondays where they begin')
    // At the edge the word for today moves only as far as it needs to stay whole. What leaves the card is cut off.
    check(word.left >= card.left && word.right <= card.right && word.left <= at(0.5) && word.right >= at(0.5), 'the word for today is whole and touches its line')
    await openSection(page, 'Mechanik')
    await form.getByRole('button', { name: 'Auswahl ändern', exact: true }).click()
    await assertNoOverflow(page, `the open picker and timeline on ${viewport.name}`)
    if (process.env.SKILLPILOT_COURSE_PLAN_TIMELINE_SCREENSHOT_PREFIX) await page.screenshot({ path: `${process.env.SKILLPILOT_COURSE_PLAN_TIMELINE_SCREENSHOT_PREFIX}-${viewport.name}.png`, fullPage: true })
    await form.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  }
  await page.setViewportSize({ width: 1280, height: 720 })

  await openSection(page, 'Mechanik')
  assertJsonEqual(await offeredTopics(), ['Energie einplanen, 1 Lernziel'], 'a topic stays planned while its section is open')
  const titleField = form.getByLabel(/^Bezeichnung/u), draftTitle = 'Noch nicht gespeicherter Abschnittstitel'
  await titleField.fill(draftTitle)
  const planBeforeGuardedActions = await storedPlans(page)
  const addButton = page.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }), undoButton = page.getByRole('button', { name: 'Letzte Planänderung rückgängig machen', exact: true })
  for (const [what, trigger, by] of [
    ['preparing another topic', planEnergy, 'button'],
    ['a new section', addButton, 'Escape'],
    ['editing another section', sectionRow(page, focusTitle).getByTestId('course-plan-timeline-block'), 'button'],
    ['undo', undoButton, 'button'],
  ] as const) {
    await trigger.click()
    await cancelQuestion(page, draftQuestion, trigger, by)
    assertJsonEqual([await titleField.inputValue(), await dateField(form, 'Von').inputValue()], [draftTitle, today], `cancelling ${what} keeps the title and the dates of the unsaved section`)
  }
  assertJsonEqual(await storedPlans(page), planBeforeGuardedActions, 'cancelled add/edit/undo actions leave every saved plan revision unchanged')
  await addButton.click()
  await page.getByRole('button', { name: 'Verwerfen und fortfahren', exact: true }).click()
  const newFormHeading = form.getByRole('heading', { name: 'Neuer Abschnitt', exact: true })
  await newFormHeading.waitFor()
  assert(await titleField.inputValue() === '', 'only an explicit discard replaces the draft with a fresh section')
  await waitForFocus(page, newFormHeading, 'after an explicit discard the keyboard goes on in the fresh section')
  assertJsonEqual(await storedPlans(page), planBeforeGuardedActions, 'discarding a form does not change the saved plan')
  await form.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await undoButton.click()
  await sectionRow(page, 'Reserve').waitFor({ state: 'detached' })
  assert(await mechanicsBlock.count() === 1, 'undo creates a new revision while restoring the previous plan')

  // A section needs a weekday, and its end is not before its beginning.
  await planEnergy.click()
  const planBeforeWrongDates = await storedPlans(page)
  for (const [start, end, problem] of [
    [addDays(today, 1), addDays(today, 2), 'In diesem Zeitraum liegt kein Werktag.'],
    [today, addDays(today, -1), 'Das Enddatum darf nicht vor dem Startdatum liegen.'],
  ] as const) {
    await dateField(form, 'Von').fill(start)
    await dateField(form, 'Bis einschließlich').fill(end)
    await form.getByRole('button', { name: 'Speichern', exact: true }).click()
    await form.getByRole('alert').getByText(problem, { exact: true }).waitFor()
  }
  assertJsonEqual(await storedPlans(page), planBeforeWrongDates, 'a section is not saved with dates in which nobody can learn')
  // A topic before the one it builds on: the plan says so at its section, and the dates stay free to choose.
  await dateField(form, 'Von').fill(addDays(today, -7))
  await dateField(form, 'Bis einschließlich').fill(addDays(today, -3))
  await saveSection(form)
  const tooEarly = sectionRow(page, 'Energie').getByRole('alert')
  await tooEarly.getByText('braucht Lernziele, die erst danach geplant sind.').waitFor()
  assert(await tooEarly.locator('.katex').count() === 1 && !(await tooEarly.innerText()).includes('$'), `the formula in the title of a goal is typeset; got ${await tooEarly.innerText()}`)
  assert(await page.locator('[data-problem]').count() === 1, 'only the section with the problem is marked')
  assert(await planning.getByText('Der Plan kann nicht ausgewertet werden', { exact: true }).isVisible(), 'the page says that the plan has a problem')
  await undoButton.click()
  await sectionRow(page, 'Energie').waitFor({ state: 'detached' })
  assert(await planning.getByRole('alert').count() === 0, 'undo takes the problem away together with its section')

  // An appointment is a day without learning goals. It needs a name, because nothing else says what it is.
  await addButton.click()
  await form.getByRole('radio', { name: /^Termin/u }).check()
  await dateField(form, 'Termin').fill('')
  await form.getByRole('button', { name: 'Speichern', exact: true }).click()
  await form.getByRole('alert').getByText('Bitte wähle einen Tag aus.', { exact: true }).waitFor()
  await dateField(form, 'Termin').fill(addDays(today, 19))
  assert(await form.getByRole('alert').count() === 0, 'the message leaves with the next input')
  await form.getByRole('button', { name: 'Speichern', exact: true }).click()
  await form.getByRole('alert').getByText('Bitte gib eine verständliche Bezeichnung ein.', { exact: true }).waitFor()
  await titleField.fill('Klausur')
  await saveSection(form)
  const appointment = (await storedPlan(page, normalCoursePlanId))?.blocks.find(({ title }) => title === 'Klausur')
  assertJsonEqual(appointment?.kind === 'milestone' && [appointment.date, appointment.goalIds], [addDays(today, 19), []], 'an appointment is saved as a day without learning goals')
  assert(/^23\. Sept?\. · Termin$/u.test(await sectionFacts(page, 'Klausur')), `an appointment is no learning focus; got ${await sectionFacts(page, 'Klausur')}`)
  const removeButton = (await openSection(page, 'Klausur')).getByRole('button', { name: 'Entfernen', exact: true })
  await removeButton.click()
  assert(await sectionRow(page, 'Klausur').count() === 1, 'the first click on “Entfernen” only asks')
  await form.getByRole('button', { name: 'Wirklich entfernen', exact: true }).click()
  await sectionRow(page, 'Klausur').waitFor({ state: 'detached' })
  await waitForFocus(page, addButton, 'after removing a section the keyboard goes on at the button for a new one')

  await openPlanActions(page)
  assert(await page.getByRole('button', { name: 'Nur dieses Fach aktualisieren', exact: true }).count() === 0,
    'classes without an existing-learner subject link expose no cockpit publication action')
  assert(await page.locator('summary').filter({ hasText: 'Name des Plans' }).count() === 0, 'a plan that nobody else sees needs no name')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: /^Plan exportieren/u }).click()
  const exported = await readDownload(await downloadPromise)
  assert(!await planActionsAreOpen(page), 'the menu closes with the choice')
  assert(!exported.includes(classId), 'plan export omits the local class ID')
  assert(!exported.includes(normalClassSession.name), 'plan export omits the name of the course')
  assert(!exported.includes(studentId), 'plan export omits learner SkillPilot IDs')
  assert(!exported.includes(studentName), 'plan export omits learner names')
  assert(!/"mastery"\s*:/iu.test(exported), 'plan export omits learner mastery fields')
  const exportPayload = JSON.parse(exported) as { plan?: { blocks?: unknown[] } }
  assert(Array.isArray(exportPayload.plan?.blocks), 'plan export remains a schema-shaped reusable plan document')

  const persistedPlan = await storedPlan(page, normalCoursePlanId)
  assert(
    persistedPlan && persistedPlan.blocks.some((block) => block.kind === 'learning' && block.goalId === clusterGoalId),
    `the restored plan revision persists locally; got ${JSON.stringify(persistedPlan)}`,
  )
  assert(!persistedPlan.blocks.some((block) => block.title === 'Reserve'), 'the reverted plan block does not persist')
  assert(persistedPlan.blocks.some((block) => block.title === focusTitle), 'the concrete dated target remains after reverting the later buffer change')
  assertJsonEqual(persistedPlan.coverageEvents, [], 'learning progress never creates manual teaching events')
  assert(await page.getByText(studentName, { exact: true }).count() === 0, 'learner names remain absent after plan edits')
  assertJsonEqual(learnerRequests, [], 'editing, undoing and exporting a local plan asks for no learner data')

  // Discarding is the other answer to the question on the way out. It saves nothing either.
  const planBeforeLeaving = await storedPlans(page)
  await openSection(page, 'Mechanik')
  await titleField.fill(draftTitle)
  learnerRequestGate.blocked = true
  const learnerRequestStarted = page.waitForRequest((request) => (
    new URL(request.url()).pathname.includes(`/learners/${studentId}/`)
  ))
  await goalsTab.click()
  await page.getByRole('dialog', { name: leaveQuestion, exact: true }).getByRole('button', { name: 'Verwerfen und wechseln', exact: true }).click()
  await learnerRequestStarted
  await page.getByTestId('trainer-competence-tree-panel').waitFor()
  await planTab.click()
  await waitForPlanning(page)
  learnerRequestGate.blocked = false
  learnerRequestGate.releases.splice(0).forEach((release) => release())
  await page.waitForTimeout(100)
  assertJsonEqual([...new Set(failedLearnerRequests)].sort(), ['/mastery', '/planned', '/planning-scope'], 'switching to the plan workspace aborts in-flight learner requests')
  assert(await page.getByText(studentName, { exact: true }).count() === 0, 'the plan workspace remains free of learner names after an aborted request')
  assert(await form.count() === 0 && await mechanicsBlock.count() === 1, 'a discarded draft does not come back')
  assertJsonEqual(await storedPlans(page), planBeforeLeaving, 'discarding a draft on the way out keeps the saved plan')
  assert(browserErrors.length === 0, `trainer course-plan browser errors:\n${browserErrors.join('\n')}`)

  if (process.env.SKILLPILOT_COURSE_PLAN_SCREENSHOT) {
    const scrollOffset = Number(process.env.SKILLPILOT_COURSE_PLAN_SCREENSHOT_SCROLL ?? 0)
    if (Number.isFinite(scrollOffset) && scrollOffset > 0) await page.evaluate((top) => window.scrollTo(0, top), scrollOffset)
    await page.screenshot({
      path: process.env.SKILLPILOT_COURSE_PLAN_SCREENSHOT,
      fullPage: true,
    })
  }

  await page.evaluate(() => {
    const classes = JSON.parse(localStorage.getItem('skillpilot_classes') ?? '[]') as Array<{
      activeFilter?: string
    }>
    if (classes[0]) classes[0].activeFilter = 'all'
    localStorage.setItem('skillpilot_classes', JSON.stringify(classes))
    localStorage.setItem('skillpilot_test_trainer_course_plan_goal', 'trainer-course-plan-root')
  })
  await page.goto(`${server.baseUrl}${fixturePath}`)
  await waitForPlanning(page)
  assert(
    await page.getByTestId('course-plan-empty-state').count() === 1,
    'changing the active course profile opens an isolated plan context instead of the old plan',
  )

  const foreignPlanId = 'foreign-class-plan'
  await page.evaluate(({ storageKey, sourcePlanId, legacyPlanId, foreignId }) => {
    const raw = localStorage.getItem(storageKey)
    if (!raw) throw new Error('missing seeded course-plan store')
    const store = JSON.parse(raw) as {
      plansByClassId: Record<string, { classId: string }>
    }
    const sourcePlan = store.plansByClassId[sourcePlanId]
    if (!sourcePlan) throw new Error('missing source plan for cleanup regression')
    store.plansByClassId[legacyPlanId] = { ...structuredClone(sourcePlan), classId: legacyPlanId }
    store.plansByClassId[foreignId] = { ...structuredClone(sourcePlan), classId: foreignId }
    localStorage.setItem(storageKey, JSON.stringify(store))
  }, {
    storageKey: planStorageKey,
    sourcePlanId: normalCoursePlanId,
    legacyPlanId: classId,
    foreignId: foreignPlanId,
  })
  const plansBeforeDeletion = await storedPlans(page), removeCourse = page.getByRole('button', { name: 'Löschen', exact: true }), removalQuestion = 'Kurs „Physik LK“ löschen?'
  await removeCourse.click()
  await cancelQuestion(page, removalQuestion, removeCourse)
  assertJsonEqual(await storedPlans(page), plansBeforeDeletion, 'the question alone deletes nothing')
  await removeCourse.click()
  await page.getByRole('dialog', { name: removalQuestion, exact: true }).getByRole('button', { name: 'Löschen', exact: true }).click()
  await page.getByRole('button', { name: 'Kurs anlegen', exact: true }).waitFor()
  assert(await page.getByRole('button', { name: 'Kurs Physik LK öffnen', exact: true }).count() === 0, 'the deleted course leaves the list')
  const planIds = Object.keys((JSON.parse(await storedPlans(page) ?? '{}') as { plansByClassId?: Record<string, unknown> }).plansByClassId ?? {})
  assertJsonEqual(planIds.filter((planId) => planId.startsWith(teacherCoursePlanStoragePrefixForClass(classId))), [], 'class deletion removes every contextual plan variant')
  assert(!planIds.includes(classId), 'class deletion removes the legacy class-keyed plan')
  assert(planIds.includes(foreignPlanId), 'class deletion preserves foreign class plans')
  assertKeptInBrowser(sent, { 'the course ID': classId, 'the plan ID': normalCoursePlanId, 'the name of the course': normalClassSession.name, 'the name of a learner': studentName })

  await context.close()
  const personalizedContext = await browser.newContext({
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
  })
  const personalizedToday = localDateString()
  const personalizedBlockEnd = addDays(personalizedToday, 12)
  await personalizedContext.addInitScript((seed) => {
    localStorage.setItem('skillpilot_lang', 'de')
    localStorage.setItem('skillpilot_terms_accepted_version', seed.termsVersion)
    localStorage.setItem('skillpilot_role', 'trainer')
    localStorage.setItem('skillpilot_trainer_landscape', seed.landscapeId)
    localStorage.setItem('skillpilot_active_class', seed.classId)
    localStorage.setItem('skillpilot_test_trainer_course_plan_goal', seed.routeGoalId)
    localStorage.setItem('skillpilot_classes', JSON.stringify([{
      id: seed.classId,
      name: 'Mathematik Einzelbetreuung',
      landscapeId: seed.landscapeId,
      activeFilter: 'DE-HE',
      rootLandscapeId: seed.rootLandscapeId,
      personalConfig: seed.personalConfig,
      students: [{ id: seed.studentId, name: 'Alex', accessMode: 'learner-id' }],
      currentGoalId: seed.routeGoalId,
      source: 'existing-learner',
    }]))
    localStorage.setItem('skillpilot_teacher_course_plans_v1', JSON.stringify({
      schemaVersion: 1,
      plansByClassId: {
        [seed.coursePlanId]: {
          schemaVersion: 1,
          classId: seed.coursePlanId,
          revision: 1,
          revisionChangedOn: seed.today,
          revisionChangedAt: `${seed.today}T00:00:00.000Z`,
          revisionOrigin: 'initial',
          createdAt: `${seed.today}T00:00:00.000Z`,
          updatedAt: `${seed.today}T00:00:00.000Z`,
          schoolYearLabel: '2026/27',
          blocks: [{
            id: 'sek-one-learning-block',
            kind: 'learning',
            goalId: seed.sekOneScopeGoalId,
            title: 'Sek I',
            startDate: seed.today,
            endDate: seed.blockEnd,
          }],
          revisionHistory: [],
          coverageEvents: [],
          coverageAttestations: [],
        },
      },
    }))
  }, {
    landscapeId,
    classId: personalizedClassId,
    termsVersion: CURRENT_TERMS_VERSION,
    coursePlanId: personalizedCoursePlanId,
    rootLandscapeId: personalizedRootLandscapeId,
    personalConfig: personalizedConfig,
    studentId,
    routeGoalId: sekOneClusterGoalId,
    sekOneScopeGoalId,
    today: personalizedToday,
    blockEnd: personalizedBlockEnd,
  })

  const personalizedPage = await personalizedContext.newPage()
  await personalizedPage.clock.install({ time: fixtureTime })
  const personalizedBrowserErrors: string[] = []
  const learnerPlanWrites: unknown[] = []
  const refusedPlanWrites: unknown[] = []
  const learnerPlanPreviewBodies: unknown[] = []
  const unexpectedLearnerWrites: string[] = []
  const learnerPlanRemovals: Array<{ landscapeId: string | null; expectedRevision: string | null }> = []
  const learnerPlanDetail = ({
    revision,
    planLabel,
    blocks,
  }: {
    revision: number
    planLabel: string
    blocks: unknown[]
  }) => {
    return {
      planId: landscapeId,
      revision,
      landscapeId,
      planLabel,
      stale: false,
      period: {
        startDate: personalizedToday,
        endDate: addDays(personalizedBlockEnd, 5),
      },
      currentBlock: null,
      nextMilestone: null,
      buffer: { totalWorkdays: 0, remainingWorkdays: 0 },
      nextEligibleGoal: null,
      continueReason: 'no-open-due-frontier-goal',
      canContinue: false,
      blocks,
    }
  }
  const existingLearnerPlanRevision = 7
  /** The plan the learner has in this subject, as the server holds it. */
  let currentServerPlan: ReturnType<typeof learnerPlanDetail> | null = learnerPlanDetail({
    revision: existingLearnerPlanRevision,
    planLabel: 'Bestehender Fachplan',
    blocks: [],
  })
  personalizedPage.on('pageerror', (error) => personalizedBrowserErrors.push(error.message))
  const personalizedSent = recordRequests(personalizedPage)
  let releasePlanningScope: (() => void) | undefined
  const planningScopeHold = new Promise<void>((resolve) => {
    releasePlanningScope = resolve
  })
  await personalizedPage.route('**/api/ui/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const pathname = url.pathname
    if (
      pathname.startsWith(`/api/ui/learners/${studentId}`)
      && request.method() !== 'GET'
      && !(request.method() === 'POST' && pathname.endsWith('/learning-plans/preview'))
      && !(request.method() === 'PUT' && pathname.endsWith('/learning-plans/by-landscape'))
      && !(request.method() === 'DELETE' && pathname.endsWith('/learning-plans/by-landscape'))
    ) unexpectedLearnerWrites.push(`${request.method()} ${pathname}`)
    if (pathname === '/api/ui/curriculum-catalog') {
      await route.fulfill({ status: 404, body: '' })
      return
    }
    if (pathname === '/api/ui/landscapes') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ summaries: [personalizedRootLandscape, personalizedMathLandscape] }),
      })
      return
    }
    if (
      pathname === `/api/ui/landscapes/${landscapeId}/closure`
      || pathname === `/api/ui/landscapes/${personalizedRootLandscapeId}/closure`
    ) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([personalizedRootLandscape, personalizedMathLandscape]),
      })
      return
    }
    if (pathname === '/api/ui/composition-views/match') {
      assert(url.searchParams.get('landscapeId') === landscapeId, 'composition request targets Mathematics')
      assert(url.searchParams.get('stage') === 'CrossStage', 'Level-2 composition includes both school stages')
      assert(url.searchParams.get('durationModel') === 'G9', 'Level-2 composition uses the G9 duration model')
      assert(url.searchParams.get('courseProfile') === 'GK+LK', 'Level-2 composition merges GK and LK')
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(personalizedCompositionView),
      })
      return
    }
    if (pathname === `/api/ui/learners/${studentId}`) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          skillpilotId: studentId,
          personalCurriculum: JSON.stringify(personalizedConfig),
        }),
      })
      return
    }
    if (pathname === `/api/ui/learners/${studentId}/planning-scope`) {
      assert(request.method() === 'GET', 'planning scope remains read-only')
      assert(url.searchParams.get('landscapeId') === landscapeId, 'planning scope targets the active subject')
      assert(!url.searchParams.has('scopeGoalId'), 'landscape baseline is independent of a selected block')
      await planningScopeHold
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'Cache-Control': 'no-store' },
        body: JSON.stringify({
          curriculumId: personalizedRootLandscapeId,
          landscapeId,
          scopeAtomicGoalIds: personalizedScopeAtomicGoalIds,
          totalAtomicGoalCount: personalizedScopeAtomicGoalIds.length,
          masteredAtomicGoalCount: 206,
          openAtomicGoalIds: personalizedOpenAtomicGoalIds,
          capturedAt: `${personalizedToday}T00:00:00.000Z`,
        }),
      })
      return
    }
    if (pathname === `/api/ui/learners/${studentId}/learning-plans`) {
      assert(request.method() === 'GET', 'the shared planning header only reads the learner collection')
      assert(url.searchParams.get('asOf') === personalizedToday, 'collection lookup is bound to the current Berlin date')
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'Cache-Control': 'no-store' },
        body: JSON.stringify({
          asOf: personalizedToday,
          followLearningPlans: true,
          status: learnerPlanStatus(personalizedToday, [landscapeId]),
          plans: currentServerPlan ? [currentServerPlan] : [],
        }),
      })
      return
    }
    if (pathname === `/api/ui/learners/${studentId}/learning-plans/preview`) {
      assert(request.method() === 'POST', 'the read-only preview uses the dedicated calculation endpoint')
      const body = request.postDataJSON() as {
        asOf: string
        plans: Array<{ landscapeId: string; expectedRevision: number; blocks: unknown[] }>
      }
      assert(body.asOf === personalizedToday, 'the preview is bound to the current Berlin date')
      assertJsonEqual(body.plans.map(({ landscapeId, expectedRevision }) => ({ landscapeId, expectedRevision })), [{ landscapeId, expectedRevision: existingLearnerPlanRevision }], 'the preview sends the exact current learner-plan revision')
      learnerPlanPreviewBodies.push(body)
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'Cache-Control': 'no-store' },
        body: JSON.stringify({
          asOf: body.asOf,
          days: Array.from({ length: 7 }, (_, index) => {
            const date = addDays(body.asOf, index)
            return { date, status: learnerPlanStatus(date, [landscapeId], {
              statusText: 'Mathematik: Tagesziel 2 von 6 · im Plan',
            }) }

          }),
        }),
      })
      return
    }
    if (
      pathname === `/api/ui/learners/${studentId}/learning-plans/by-landscape`
      && url.searchParams.get('landscapeId') === landscapeId
    ) {
      if (request.method() === 'DELETE') {
        learnerPlanRemovals.push({
          landscapeId: url.searchParams.get('landscapeId'),
          expectedRevision: url.searchParams.get('expectedRevision'),
        })
        currentServerPlan = null
        await route.fulfill({ status: 204, body: '' })
        return
      }
      if (request.method() === 'GET') {
        assert(url.searchParams.get('asOf') === personalizedToday, 'publication reads the current learner plan revision with an explicit date')
        await route.fulfill(currentServerPlan ? {
          status: 200,
          contentType: 'application/json',
          headers: { 'Cache-Control': 'no-store' },
          body: JSON.stringify(currentServerPlan),
        } : { status: 404, body: '' })
        return
      }
      assert(request.method() === 'PUT', 'publication uses the subject-plan PUT endpoint')
      const body = request.postDataJSON() as {
        expectedRevision?: number
        planLabel?: string
        blocks?: unknown[]
      }
      const revision = currentServerPlan?.revision ?? 0
      if (body.expectedRevision !== revision) {
        // The answer of the server to another revision: a conflict without an error code of its own.
        refusedPlanWrites.push(body)
        await route.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ status: 409, error: 'Conflict' }) })
        return
      }
      learnerPlanWrites.push(body)
      // Persist the mock before acknowledging the write, just like the API.
      // Every subsequent collection/detail read must see this same revision.
      currentServerPlan = learnerPlanDetail({
        revision: revision + 1,
        planLabel: body.planLabel ?? '',
        blocks: body.blocks ?? [],
      })
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(currentServerPlan),
      })
      return
    }
    await route.fulfill({ status: 404, body: '' })
  })

  const planningScopeRequest = personalizedPage.waitForRequest((request) => (
    new URL(request.url()).pathname === `/api/ui/learners/${studentId}/planning-scope`
  ))
  await personalizedPage.goto(`${server.baseUrl}${fixturePath}`)
  const personalizedPlanning = await waitForPlanning(personalizedPage)
  await planningScopeRequest
  const personalizedForm = personalizedPage.getByTestId('course-plan-form'), personalizedSections = personalizedPage.getByTestId('course-plan-block')
  const publishedSekTwoTitle = 'Sekundarstufe II (GK + LK)'
  assert(await personalizedPage.getByTestId('course-plan-open-topics').count() === 0,
    'pending authoritative evaluation reports nothing as unscheduled, because nobody knows it yet')
  assert(!/\d+ Lernziel/u.test(await sectionFacts(personalizedPage, 'Sek I')),
    `a section does not tell an invented number of goals while the open ones are unknown; got ${await sectionFacts(personalizedPage, 'Sek I')}`)
  await openPlanActions(personalizedPage)
  const publishButton = personalizedPage.getByRole('button', { name: 'Nur dieses Fach aktualisieren' })
  assert(await publishButton.isDisabled(), 'publication stays disabled while the learning plan cannot be calculated')
  const publishDisabledReason = personalizedPage.locator('#course-plan-publish-disabled-reason')
  assert(
    await publishButton.getAttribute('aria-describedby') === 'course-plan-publish-disabled-reason'
      && await publishDisabledReason.textContent() === 'Zuerst muss sich jeder Abschnitt auswerten lassen.',
    'the disabled publication action explains the missing calculation basis',
  )
  assert(
    decodeURIComponent(new URL(personalizedPage.url()).pathname).endsWith(`/${sekOneClusterGoalId}`),
    `the current Level-3 route remains the Sek-I focus goal; got ${personalizedPage.url()}`,
  )
  await closePlanActions(personalizedPage)
  assert(await isFocused(planActions(personalizedPage)), 'Escape closes the menu and keeps the keyboard at it')

  await personalizedPage.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }).click()
  const topicTree = personalizedForm.getByTestId('course-plan-topic-picker')
  await topicTree.waitFor()
  const topicSearch = topicTree.getByRole('searchbox', { name: 'Themen durchsuchen', exact: true })
  const sekTwoCheckbox = topicTree.locator(`[data-topic-goal-id="${sekTwoScopeGoalId}"]`).getByRole('checkbox').first()
  // The search shows every level, so the offered topics do not depend on which branches are open.
  await topicSearch.fill('e')
  const offeredTopicIds = await topicTree.locator('[data-topic-goal-id]')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-topic-goal-id') ?? ''))
  assert(
    offeredTopicIds.includes(sekTwoScopeGoalId),
    'Sek II is selectable from the full Level-2 personalization despite the Sek-I route',
  )
  assert(offeredTopicIds.includes(sekOneScopeGoalId), 'the existing synthetic Sek-I target remains selectable')
  assert(!offeredTopicIds.includes(roleFilteredClusterGoalId), 'an empty profile branch is not a planning target')
  assert(!offeredTopicIds.includes(prerequisiteOnlyGoalId), 'prerequisite-only atoms stay outside the plan picker')
  await topicSearch.fill('Sekun')
  assert(
    await sekTwoCheckbox.isEnabled(),
    'searching Sekun still offers Sek II when a nested cluster has no targets in this profile',
  )
  await personalizedForm.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  releasePlanningScope?.()
  const sekOneRow = sectionRow(personalizedPage, 'Sek I')
  await sekOneRow.getByText('53 Lernziele', { exact: true }).waitFor()

  const personalizedLearners = personalizedPage.getByRole('region', { name: 'Lernende', exact: true })
  await personalizedPage.getByTestId('trainer-learners-tab').click()
  await personalizedLearners.getByRole('button', { name: /^Mathematik/u }).getByText('206 von 263 Lernzielen', { exact: true }).waitFor()
  assert(await personalizedLearners.getByRole('checkbox').or(personalizedLearners.getByRole('switch')).count() === 0,
    'individual learner progress is read from saved results without manual confirmation')
  await personalizedPage.getByTestId('trainer-plan-tab').click()
  await waitForPlanning(personalizedPage)
  assert(/^4\.\s?–\s?16\. Sept?\. · 53 Lernziele$/u.test(await sectionFacts(personalizedPage, 'Sek I')),
    `reading current progress preserves the captured 53-goal Sek-I planning population; got ${await sectionFacts(personalizedPage, 'Sek I')}`)

  await personalizedPage.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }).click()
  assert(await sekTwoCheckbox.isEnabled(), 'Sek II remains selectable after the authoritative baseline is loaded')
  await sekTwoCheckbox.check()
  await personalizedForm.getByRole('button', { name: 'Auswahl schließen', exact: true }).click()
  await personalizedForm.getByText('4 von 4 Lernzielen offen, als der Plan angelegt wurde', { exact: true }).waitFor()
  assertJsonEqual(await chosenTopics(personalizedForm), [publishedSekTwoTitle],
    'the synthetic Sek-II option retains the cross-phase Q4 target from the authoritative baseline')
  assert(await dateField(personalizedForm, 'Von').inputValue() === addDays(personalizedBlockEnd, 1), 'the new section follows the one before')
  await dateField(personalizedForm, 'Von').fill(addDays(personalizedBlockEnd, 1))
  await dateField(personalizedForm, 'Bis einschließlich').fill(addDays(personalizedBlockEnd, 5))
  await saveSection(personalizedForm)
  const sekTwoRow = sectionRow(personalizedPage, publishedSekTwoTitle)
  await sekTwoRow.getByText('4 Lernziele', { exact: true }).waitFor()

  const readPersonalizedPlan = async () => (await storedPlan(personalizedPage, personalizedCoursePlanId))!
  const persistedPersonalizedPlan = await readPersonalizedPlan()
  // A section at the wrong time is refused with its reason: which goal waits for what, and where the section belongs.
  for (const [section, start, end, reason] of [
    [publishedSekTwoTitle, addDays(personalizedToday, -7), addDays(personalizedToday, -3), '„Sek-II-Ziel 1“ braucht Lernziele, die erst danach geplant sind. Lege diesen Abschnitt später.'],
    ['Sek I', addDays(personalizedBlockEnd, 8), addDays(personalizedBlockEnd, 12), '„Sek-II-Ziel 1“ baut auf diesem Thema auf. Lege diesen Abschnitt davor.'],
  ] as const) {
    await openSection(personalizedPage, section)
    await dateField(personalizedForm, 'Von').fill(start)
    await dateField(personalizedForm, 'Bis einschließlich').fill(end)
    await personalizedForm.getByRole('button', { name: 'Speichern', exact: true }).click()
    await personalizedForm.getByRole('alert').getByText(reason, { exact: true }).waitFor()
    await personalizedForm.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  }
  assertJsonEqual(await readPersonalizedPlan(), persistedPersonalizedPlan, 'a refused section changes nothing in the plan')
  assert(
    persistedPersonalizedPlan.planningBaseline?.source === 'learner-planning-landscape-v1',
    'the course plan persists the focus-independent landscape baseline',
  )
  assert(
    persistedPersonalizedPlan.planningBaseline.scopeAtomicGoalIds.length === 263,
    'the persisted baseline contains both personalized stages',
  )
  assert(
    !('focusGoalIds' in persistedPersonalizedPlan.planningBaseline),
    'the v2 baseline persists no Level-3 focus identifiers',
  )
  assert(
    persistedPersonalizedPlan.blocks.some((block) => block.kind === 'learning' && block.goalId === sekTwoScopeGoalId),
    'the newly selected synthetic Sek-II block is saved locally',
  )

  const sharedPlanning = personalizedPage.getByTestId('trainer-learning-plan-activation')
  const subjectPlan = sharedPlanning.getByRole('button', { name: 'Fachplan bearbeiten: Mathematik', exact: true })
  const previewButton = sharedPlanning.getByRole('button', { name: 'Vorschau', exact: true }), backToPlan = personalizedPage.getByRole('button', { name: 'Zurück zur Planung', exact: true })
  const learnerPreview = personalizedPage.getByTestId('trainer-learning-plan-preview'), previewOfDraft = learnerPreview.getByText('Speichere oder verwirf zuerst deine offenen Änderungen. Die Vorschau zeigt nur, was gespeichert ist.', { exact: true })
  const storedPlanBeforePreview = await storedPlans(personalizedPage)
  // The preview is a view inside the planning, so an open section waits there unsaved.
  await openSection(personalizedPage, 'Sek I')
  await dateField(personalizedForm, 'Bis einschließlich').fill(addDays(personalizedBlockEnd, -1))
  await previewButton.click()
  await previewOfDraft.waitFor()
  assert(!(await personalizedForm.isVisible()), 'the preview hides the open section')
  await backToPlan.click()
  assert(await dateField(personalizedForm, 'Bis einschließlich').inputValue() === addDays(personalizedBlockEnd, -1), 'the preview keeps the unsaved dates of an open section')
  await personalizedForm.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await openPlanActions(personalizedPage)
  assert(await publishButton.count() === 1, 'a linked learner and subject expose the explicit publication action')
  assert(!(await publishButton.isDisabled()), 'a calculable learning plan with atomic goals enables publication')
  await openPlanName(personalizedPage)
  const planLabelInput = personalizedPage.getByRole('textbox', { name: 'Name des Plans', exact: true })
  await planLabelInput.fill('Noch nicht gespeichert')
  await openPlanActions(personalizedPage)
  assert(await publishButton.isDisabled(), 'publication is disabled while the plan label draft is unsaved')
  assert(
    await publishDisabledReason.textContent() === 'Speichere oder verwirf zuerst die noch offenen Änderungen.',
    'the disabled publication action explains the unsaved draft',
  )
  assert(
    (await personalizedPage.getByTestId('course-plan-save-status').textContent())?.trim() === 'Nicht gespeicherte Änderungen',
    'the plan status exposes the unsaved label draft',
  )
  await previewButton.click()
  await previewOfDraft.waitFor()
  assert(learnerPlanPreviewBodies.length === 0, 'an unsaved draft blocks preview calculation instead of silently previewing a different plan')
  assert(await personalizedPage.getByTestId('trainer-learning-plan-preview-summary').count() === 0, 'an unsaved draft displays no stale daily totals')
  await backToPlan.click()
  assert(await planLabelInput.inputValue() === 'Noch nicht gespeichert', 'the preview keeps the unsaved label')
  const personalizedLearnersTab = personalizedPage.getByTestId('trainer-learners-tab')
  await personalizedLearnersTab.click()
  await cancelQuestion(personalizedPage, leaveQuestion, personalizedLearnersTab)
  assert(await planLabelInput.inputValue() === 'Noch nicht gespeichert', 'a cancelled way to the learners keeps the unsaved label')
  assertJsonEqual(await storedPlans(personalizedPage), storedPlanBeforePreview, 'neither the preview nor a cancelled way out silently persists a draft')
  await planLabelInput.fill('2026/27')
  await previewButton.click()
  assertJsonEqual(await learnerPreview.getByTestId('trainer-learning-plan-status').textContent(),
    'Mathematik: Tagesziel 2 von 6 · im Plan', 'preview renders the authoritative backend text without local balances')
  assert(await learnerPreview.getByRole('region', { name: 'Planvorschau', exact: true }).locator('tbody tr').count() === 6, 'today is displayed once, followed by the remaining six days')
  assert(learnerPlanPreviewBodies.length > 0, 'restoring the saved draft enables the read-only calculation')
  assert(learnerPlanWrites.length === 0 && unexpectedLearnerWrites.length === 0, 'opening and reading a preview never activates plans, changes focus, or records mastery')
  assertJsonEqual(await storedPlans(personalizedPage), storedPlanBeforePreview, 'the successful preview does not modify the local teacher plan')
  await backToPlan.click()
  await verifyLinkedPlanningLayout(personalizedPage, process.env.SKILLPILOT_COURSE_PLAN_SCREENSHOT_LINKED_PREFIX)

  await openPlanActions(personalizedPage)
  assert(!(await publishButton.isDisabled()), 'restoring the persisted label re-enables publication')
  await publishButton.click()
  const publicationConfirmation = personalizedPage.getByTestId('course-plan-publication-confirmation')
  const publicationQuestion = publicationConfirmation.getByRole('heading', { name: 'Plan für dieses Fach bei Alex speichern?', exact: true })
  await publicationQuestion.waitFor()
  assert(await isFocused(publicationQuestion), 'the question takes the keyboard')
  assert(
    await publicationConfirmation.getByText(/Änderst du den Plan später hier, gilt das erst, wenn du ihn wieder speicherst\.$/u).count() === 1,
    'the confirmation explains that teacher and learner plans remain independent',
  )
  assert(
    await publicationConfirmation.getByText('Alex hat in diesem Fach schon einen Plan. Er wird ersetzt.', { exact: true }).count() === 1,
    'the confirmation says that the plan the learner has will be replaced',
  )
  assert(
    await publicationConfirmation.getByText('2 Abschnitte · 57 Lernziele. Gespeichert werden davon die, die noch offen sind oder schon im bisherigen Plan stehen.', { exact: true }).count() === 1,
    'the confirmation limits publication to the immutable open-goal planning baseline',
  )
  assert(learnerPlanWrites.length === 0, 'opening the confirmation performs no write')
  await openPlanName(personalizedPage)
  await planLabelInput.fill('Während der Bestätigung geändert')
  await publicationConfirmation.waitFor({ state: 'detached' })
  assert(learnerPlanWrites.length === 0, 'editing after inspection invalidates the confirmation without writing')
  assert(
    await personalizedPlanning.getByRole('alert').getByText('Der Plan wurde während des Ladens geändert. Bitte speichere den Abschnitt erneut.', { exact: true }).count() === 1,
    'an invalidated confirmation explains that the plan must be checked again',
  )
  await planLabelInput.fill('2026/27')

  // Somebody else changes the plan of the learner between the question and the answer.
  await openPlanActions(personalizedPage)
  await publishButton.click()
  await publicationConfirmation.waitFor()
  const otherServerPlan = learnerPlanDetail({ revision: existingLearnerPlanRevision + 1, planLabel: 'Inzwischen geändert', blocks: [] })
  currentServerPlan = otherServerPlan
  const collectionReads = () => personalizedSent.filter((request) => request.startsWith(`GET /api/ui/learners/${studentId}/learning-plans?`)).length
  const readsBeforeConflict = collectionReads(), plansBeforeConflict = await storedPlans(personalizedPage)
  const collectionReadAgain = personalizedPage.waitForRequest((request) => new URL(request.url()).pathname === `/api/ui/learners/${studentId}/learning-plans`)
  await publicationConfirmation.getByRole('button', { name: 'Bei Alex ersetzen', exact: true }).click()
  await personalizedPlanning.getByRole('alert')
    .getByText('Der Plan wurde inzwischen geändert. Nichts wurde überschrieben. Bitte prüfe den aktuellen Stand erneut.', { exact: true }).waitFor()
  await publicationConfirmation.waitFor({ state: 'detached' })
  await collectionReadAgain
  assert(collectionReads() === readsBeforeConflict + 1, 'after a conflict the panel of all subjects asks for the present state again')
  assertJsonEqual(refusedPlanWrites.map((body) => (body as { expectedRevision?: unknown }).expectedRevision), [existingLearnerPlanRevision],
    'the PUT guards the revision read before the confirmation, and a conflict is not repeated by itself')
  assert(learnerPlanWrites.length === 0 && currentServerPlan === otherServerPlan, 'a conflict overwrites nothing for the learner')
  assertJsonEqual(await storedPlans(personalizedPage), plansBeforeConflict, 'a conflict keeps the plan of this device')
  assert(await isFocused(planActions(personalizedPage)), 'after the answer the keyboard is back at the menu')

  await openPlanActions(personalizedPage)
  await publishButton.click()
  await publicationConfirmation.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await publicationConfirmation.waitFor({ state: 'detached' })
  assert(await isFocused(planActions(personalizedPage)) && learnerPlanWrites.length === 0, 'whoever cancels is back at the menu, and nothing was written')
  await openPlanActions(personalizedPage)
  await publishButton.click()
  await publicationConfirmation.getByRole('button', { name: 'Bei Alex ersetzen', exact: true }).click()
  await personalizedPlanning.getByRole('status').getByText('Der Plan für dieses Fach ist bei Alex gespeichert.', { exact: true }).waitFor()
  assert(await personalizedPlanning.getByRole('alert').count() === 0, 'the success takes the message about the conflict away')
  assertJsonEqual(learnerPlanWrites.length, 1, 'explicit confirmation performs exactly one learner-plan write')
  await subjectPlan.getByText('Aktiv für Alex', { exact: true }).waitFor()
  const learnerPlanWrite = learnerPlanWrites[0] as {
    expectedRevision?: unknown
    planLabel?: unknown
    blocks?: Array<{
      id?: string
      kind?: string
      goalId?: string
      atomicGoalIds?: string[]
    }>
  }
  assertJsonEqual(
    Object.keys(learnerPlanWrite).sort(),
    ['blocks', 'expectedRevision', 'planLabel'],
    'the request contains only optimistic revision, title, and independent plan blocks',
  )
  assert(learnerPlanWrite.expectedRevision === existingLearnerPlanRevision + 1, 'after a conflict the next question reads the present revision again')
  assert(learnerPlanWrite.planLabel === '2026/27', 'the saved local plan label becomes the learner subject-plan title')
  const publishedSekOne = learnerPlanWrite.blocks?.find(({ id }) => id === 'sek-one-learning-block')
  assertJsonEqual(
    publishedSekOne?.atomicGoalIds,
    sekOneAtomicGoalIds.slice(206),
    'publication materializes only the Sek-I atoms captured as open in the teacher planning baseline',
  )
  const publishedSekTwo = learnerPlanWrite.blocks?.find(({ goalId }) => goalId === sekTwoScopeGoalId)
  assertJsonEqual(
    publishedSekTwo?.atomicGoalIds,
    [sekTwoAtomicGoalIds[0], crossPhaseLkGoalId, ...sekTwoAtomicGoalIds.slice(1)],
    'publication resolves a different stage and cross-phase goal through the complete subject projection',
  )
  const serializedLearnerPlanWrite = JSON.stringify(learnerPlanWrite)
  for (const forbidden of [
    personalizedClassId,
    personalizedCoursePlanId,
    personalizedClassSession.name,
    'Alex',
    'planningBaseline',
    'coverageEvents',
    'coverageAttestations',
    'revisionHistory',
    'mastery',
  ]) {
    assert(!serializedLearnerPlanWrite.includes(forbidden), `learner-plan write excludes ${forbidden}`)
  }

  // Reopen an unchanged plan after a curriculum update removed an unrelated
  // atom from its historical, landscape-wide capture. The planned clusters
  // and every atom in the already activated learner plan still exist.
  await personalizedPage.getByTestId('trainer-goals-tab').click()
  // A click dispatch is not a completed router transition. Do not modify the
  // stored fixture or return to planning until the old workspace is unmounted.
  await personalizedPlanning.waitFor({ state: 'detached' })
  await personalizedPage.getByTestId('trainer-competence-tree-panel').waitFor()
  const historicalPlan = await personalizedPage.evaluate(({ key, coursePlanId }) => {
    const store = JSON.parse(localStorage.getItem(key)!) as {
      plansByClassId: Record<string, TeacherCoursePlan>
    }
    const plan = store.plansByClassId[coursePlanId]!
    const baseline = plan.planningBaseline!
    baseline.scopeAtomicGoalIds.push('retired-unplanned-curriculum-atom')
    baseline.totalAtomicGoalCount += 1
    baseline.masteredAtomicGoalCount += 1
    localStorage.setItem(key, JSON.stringify(store))
    return plan
  }, { key: planStorageKey, coursePlanId: personalizedCoursePlanId })
  await personalizedPage.getByTestId('trainer-plan-tab').click()
  await subjectPlan.getByText('Aktiv für Alex', { exact: true }).waitFor().catch(async (error) => {
    console.error('Reopened course-plan activation state:', {
      url: personalizedPage.url(),
      panel: await sharedPlanning.innerText().catch(() => 'Activation panel missing'),
      browserErrors: personalizedBrowserErrors,
    })
    throw error
  })
  assert(await sharedPlanning.getByText('Unvollständig', { exact: true }).count() === 0,
    'an unrelated retired baseline atom does not demand reactivation of a current subject plan')
  assert(await personalizedPlanning.getByRole('alert').count() === 0 && (await sectionFacts(personalizedPage, 'Sek I')).endsWith(' · 53 Lernziele'),
    'historical atoms outside the current plan do not invalidate its calculation')
  await personalizedLearnersTab.click()
  await personalizedLearners.getByRole('button', { name: /^Mathematik/u }).getByText('206 von 263 Lernzielen', { exact: true }).waitFor()
  assertJsonEqual(await readPersonalizedPlan(), historicalPlan,
    'reading the repaired plan does not rewrite the baseline, revisions, blocks, or history')
  await personalizedPage.getByTestId('trainer-plan-tab').click()
  await waitForPlanning(personalizedPage)
  await openSection(personalizedPage, publishedSekTwoTitle)
  assertJsonEqual(await chosenTopics(personalizedForm), [publishedSekTwoTitle],
    'editing preserves the existing synthetic Sek-II cluster reference')
  assert(await personalizedForm.getByText('4 von 4 Lernzielen offen, als der Plan angelegt wurde', { exact: true }).count() === 1,
    'the selected cluster remains visibly plannable after the curriculum update')
  await saveSection(personalizedForm)
  const resavedPlan = await readPersonalizedPlan()
  assert(resavedPlan.revision === historicalPlan.revision + 1, 'explicit section saving succeeds in one local revision')
  assertJsonEqual(resavedPlan.blocks, historicalPlan.blocks, 'resaving keeps the existing clusters and dates')
  assertJsonEqual(resavedPlan.planningBaseline, historicalPlan.planningBaseline, 'resaving retains the historical planning capture')
  assert(learnerPlanWrites.length === 1, 'reading and locally resaving after an update never republishes the learner plan')
  await personalizedPage.getByRole('button', { name: 'Lernfokus einplanen', exact: true }).click()
  await topicSearch.fill('Sekundarstufe II')
  await topicTree.getByRole('checkbox', { name: 'Sekundarstufe II (GK + LK) auswählen', exact: true }).check()
  await personalizedForm.getByLabel(/^Bezeichnung/u).fill('Fokus im ausgewählten Kurs')
  await saveSection(personalizedForm)
  const projectedFocus = (await readPersonalizedPlan()).blocks.find((block) => block.title === 'Fokus im ausgewählten Kurs')
  assert(projectedFocus?.kind === 'milestone' && Boolean(projectedFocus.goalIds?.length),
    'the learning focus of a personal curriculum stores selected topic roots')
  assert(projectedFocus.goalIds?.every((id) => !id.startsWith('composition:') && id !== prerequisiteOnlyGoalId),
    'synthetic program containers become canonical roots and prerequisite-only goals stay excluded')
  assert(learnerPlanWrites.length === 1, 'saving a learning focus locally does not publish a learner plan')

  // A device without a draft shows the plan the learner already has, and changing the plan starts
  // from that plan instead of from an empty one beside it.
  const forgetDeviceDraft = async () => {
    await personalizedPage.getByTestId('trainer-goals-tab').click()
    await personalizedPlanning.waitFor({ state: 'detached' })
    await personalizedPage.evaluate(({ key, coursePlanId }) => {
      const store = JSON.parse(localStorage.getItem(key)!) as { plansByClassId: Record<string, unknown> }
      delete store.plansByClassId[coursePlanId]
      localStorage.setItem(key, JSON.stringify(store))
    }, { key: planStorageKey, coursePlanId: personalizedCoursePlanId })
    await personalizedPage.getByTestId('trainer-plan-tab').click()
  }
  const deviceDraft = () => storedPlan(personalizedPage, personalizedCoursePlanId)
  const storedLearnerPlan = currentServerPlan as { revision: number; planLabel: string; blocks: Array<{ id: string }> } | null
  assert(storedLearnerPlan && storedLearnerPlan.blocks.length === 2, 'the learner has the plan published above')
  await forgetDeviceDraft()
  const storedPlanCard = personalizedPage.getByTestId('course-plan-stored-plan')
  await storedPlanCard.waitFor()
  assert(await personalizedPage.getByTestId('course-plan-empty-state').count() === 0,
    'a learner who has a plan is not offered a first plan section')
  assertJsonEqual(
    await storedPlanCard.getByTestId('course-plan-stored-block').locator('strong').allTextContents(),
    ['Sek I', publishedSekTwoTitle],
    'the stored sections are shown in their order',
  )
  assert(await deviceDraft() === null, 'showing the learner plan writes no draft')
  await personalizedPage.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }).click()
  await personalizedForm.getByRole('heading', { name: 'Neuer Abschnitt', exact: true }).waitFor()
  const takenOverDraft = await deviceDraft()
  assertJsonEqual(takenOverDraft?.blocks.map(({ id }) => id), storedLearnerPlan.blocks.map(({ id }) => id),
    'a new section is added to the plan the learner has')
  assert(takenOverDraft?.schoolYearLabel === storedLearnerPlan.planLabel, 'the plan keeps its name')
  await personalizedForm.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await subjectPlan.getByText('Aktiv für Alex', { exact: true }).waitFor()
  assert(await personalizedSections.count() === 2,
    'the taken-over plan is the plan being edited')

  await forgetDeviceDraft()
  await storedPlanCard.getByRole('button', { name: 'Diesen Plan bearbeiten', exact: true }).click()
  await personalizedSections.first().waitFor()
  assertJsonEqual((await deviceDraft())?.blocks, takenOverDraft?.blocks, 'the explicit action takes the same plan over')
  await subjectPlan.getByText('Aktiv für Alex', { exact: true }).waitFor()
  assert(await sharedPlanning.getByText(/noch nicht übernommen|Nicht mehr aktuell/u).count() === 0,
    'an unchanged taken-over plan is the plan that is active for the learner')
  assert(learnerPlanWrites.length === 1, 'taking the learner plan over as a draft writes nothing for the learner')

  // The reported case: the teacher takes every section out of the draft. That changes nothing for
  // the learner, so the plan the learner still has is shown again, and one confirmed step removes it.
  for (let remaining = await personalizedSections.count(); remaining > 0; remaining -= 1) {
    await personalizedSections.first().getByTestId('course-plan-timeline-block').click()
    await personalizedForm.getByRole('button', { name: 'Entfernen', exact: true }).click()
    await personalizedForm.getByRole('button', { name: 'Wirklich entfernen', exact: true }).click()
    await personalizedPage.waitForFunction(
      (expected) => document.querySelectorAll('[data-testid="course-plan-block"]').length === expected,
      remaining - 1,
    )
  }
  await storedPlanCard.waitFor()
  assert((await deviceDraft())?.blocks.length === 0, 'the draft of this device holds no section any more')
  assert(learnerPlanRemovals.length === 0, 'taking the sections out of the draft removes nothing for the learner')
  await subjectPlan.getByText('Aktiv für Alex', { exact: true }).waitFor()
  const removeFromLearner = storedPlanCard.getByRole('button', { name: 'Bei Alex entfernen', exact: true })
  await removeFromLearner.click()
  const storedPlanQuestion = personalizedPage.getByTestId('course-plan-stored-plan-remove')
  const storedPlanQuestionTitle = storedPlanQuestion.getByText('Plan bei Alex entfernen?', { exact: true })
  await storedPlanQuestionTitle.waitFor()
  assert(await isFocused(storedPlanQuestionTitle), 'the question takes the keyboard')
  await storedPlanQuestion.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await storedPlanQuestion.waitFor({ state: 'detached' })
  await waitForFocus(personalizedPage, removeFromLearner, 'cancelling the removal gives the keyboard back to its trigger')
  assert(learnerPlanRemovals.length === 0, 'the question alone removes nothing')
  await removeFromLearner.click()
  await storedPlanQuestion.getByRole('button', { name: 'Ja, Plan entfernen', exact: true }).click()
  await storedPlanCard.waitFor({ state: 'detached' })
  assertJsonEqual(learnerPlanRemovals, [{ landscapeId, expectedRevision: String(storedLearnerPlan.revision) }],
    'the plan of this subject is removed for the learner at the revision that was shown')
  await personalizedPage.getByTestId('course-plan-empty-state').waitFor()
  await waitForFocus(personalizedPage, personalizedPage.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }), 'after the removal the keyboard goes on where a new section begins')
  await subjectPlan.getByText('Noch kein Plan', { exact: true }).waitFor()

  // The first section of a learner counts only what is still open, in the offer, in the form and in the plan.
  await forgetDeviceDraft()
  await personalizedPage.getByRole('button', { name: 'Sekundarstufe I einplanen, 53 Lernziele', exact: true }).click()
  const numbersOfFirstSection = (await personalizedForm.innerText()).split('\n').filter((line) => /^\d+ /u.test(line))
  assert(numbersOfFirstSection.at(-1)?.startsWith('53 Lernziele in 10 Werktagen, also etwa 27 pro Woche. ') && numbersOfFirstSection.every((line) => line.startsWith('53 ')),
    `the form of a first section counts only the open goals; got ${JSON.stringify(numbersOfFirstSection)}`)
  await saveSection(personalizedForm)
  await personalizedSections.getByText('53 Lernziele', { exact: true }).waitFor()
  assert(learnerPlanWrites.length === 1 && refusedPlanWrites.length === 1, 'removing the plan sends no other plan to the learner')
  assert(
    personalizedBrowserErrors.length === 0,
    `focus-independent course-plan browser errors:\n${personalizedBrowserErrors.join('\n')}`,
  )
  assertJsonEqual(unexpectedLearnerWrites, [], 'planning UI navigation never invokes unrelated learner writes')
  assertKeptInBrowser(personalizedSent, { 'the course ID': personalizedClassId, 'the plan ID': personalizedCoursePlanId, 'the name of the course': personalizedClassSession.name, 'the name of the learner': 'Alex' })
  await personalizedContext.close()
  await verifyGoalBookLink(browser, server.baseUrl, 'de', { open: 'Kurs Physik LK öffnen', book: 'Im Lernzielbuch', back: 'Kurs' })
  await verifyGoalBookLink(browser, server.baseUrl, 'en', { open: 'Open course Physik LK', book: 'In the goal book', back: 'Course' })
  await verifyTwoTabs(browser, server.baseUrl)
  await verifyLearningFocusUi(browser, server.baseUrl)
  await verifyLearningFocusUi(browser, server.baseUrl, { linkedLearner: true })
  await verifyLearningFocusUi(browser, server.baseUrl, { linkedLearner: true, withSection: false })
  console.log('Trainer course-plan UI regression test passed.')
} finally {
  await browser?.close()
  await server.close()
}
