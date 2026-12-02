import { learnerPlanStatus } from './fixtures/learnerPlanStatus'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { chromium, type Browser, type Download, type Page } from 'playwright'
import tailwindcss from '@tailwindcss/vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { startViteTestServer } from './viteTestServer'
import { CURRENT_TERMS_VERSION } from '../src/utils/legalTermsVersion'
import { CoursePlanLearningBook } from '../src/components/CoursePlanLearningBook'
import { TEACHER_COURSE_PLAN_MAX_REVISION_HISTORY, type TeacherCoursePlan } from '../src/coursePlanTypes'
import type { ActivateLearnerLearningPlansRequest } from '../src/learnerLearningPlanTypes'
import type { ClassSession } from '../src/trainerTypes'
import { convertLearningGoal } from '../src/goalTypes'
import { GOAL_BOOK_PUBLICATION_REGISTRY, goalBookDefinitionForLanguage, goalBookRoute } from '../src/utils/goalBookPublicationRegistry'
import {
  getTeacherCoursePlanStorageId,
  teacherCoursePlanStoragePrefixForClass,
} from '../src/utils/teacherCoursePlanContext'
import { createTeacherCoursePlan, reviseTeacherCoursePlan } from '../src/utils/localTeacherCoursePlan'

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
  requires: [],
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
    goal(rootGoalId, 'Physik', [clusterGoalId]),
    goal(clusterGoalId, 'Mechanik', [firstGoalId, secondGoalId]),
    goal(firstGoalId, 'Kräfte beschreiben'),
    goal(secondGoalId, 'Bewegungen auswerten'),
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
    ...sekTwoAtomicGoalIds.map((id, index) => (
      personalizedGoal(id, `Sek-II-Ziel ${index + 1}`, 'E')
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
      learnerRequests.push(pathname)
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
                  scopeAtomicGoalIds: [firstGoalId, secondGoalId],
                  totalAtomicGoalCount: 2,
                  masteredAtomicGoalCount: 1,
                  openAtomicGoalIds: [secondGoalId],
                  capturedAt: fixtureTime.toISOString(),
                }),
              })
          return
        }
        await route.fulfill({ status: 404, body: '' })
      } catch {
        // The plan workspace intentionally aborts in-flight learner requests.
      }
      return
    }

    if (pathname === '/api/ui/curriculum-catalog') {
      await route.fulfill({ status: 404, body: '' })
      return
    }
    if (pathname === `/api/ui/landscapes/${landscapeId}/closure`) {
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

/** A separate plan keeps preparation mutations independent of the legacy flows. */
const verifyExamPreparationUi = async (browser: Browser, baseUrl: string, {
  includeAdditional = true, exhaustHistory = false, milestoneOnly = false,
}: { includeAdditional?: boolean; exhaustHistory?: boolean; milestoneOnly?: boolean } = {}) => {
  const assessmentId = 'trainer-course-plan-assessment'
  const foundationId = 'trainer-course-plan-foundation'
  const uncoveredId = 'trainer-course-plan-uncovered'
  const assessmentTitle = 'Mechanik-Aufgabenpaket'
  const foundationTitle = 'Einheiten sicher umrechnen'
  const uncoveredTitle = 'Messunsicherheit beschreiben'
  const broadTitle = 'Allgemeiner Physikplan'
  const examTitle = 'Klausur Mechanik'
  const today = localDateString()
  const deadline = addDays(today, 20)
  const preparationSession: ClassSession = includeAdditional
    ? { ...normalClassSession, students: [] }
    : {
        ...normalClassSession,
        rootLandscapeId: landscapeId,
        personalConfig: { [landscapeId]: { selected: true, filterId: 'LK' } },
        students: [{ id: studentId, name: 'Alex', accessMode: 'learner-id' }],
        source: 'existing-learner',
      }
  const preparationPlanId = getTeacherCoursePlanStorageId(preparationSession)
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
  const createdPlan = createTeacherCoursePlan({
    classId: preparationPlanId,
    createdOn: today,
    recordedAt: fixtureTime.toISOString(),
  })
  assert(createdPlan, 'the preparation fixture starts with a valid plan')
  let initialPlan = createdPlan
  initialPlan.blocks = milestoneOnly ? [] : [{
    id: 'general-learning', kind: 'learning', goalId: rootGoalId, title: broadTitle,
    startDate: today, endDate: addDays(today, 13),
  }]
  const scopeIds = [firstGoalId, secondGoalId, foundationId, uncoveredId, assessmentId]
  if (!includeAdditional) initialPlan.planningBaseline = {
    source: 'learner-planning-landscape-v1',
    curriculumId: landscapeId, landscapeId,
    scopeAtomicGoalIds: scopeIds, openAtomicGoalIds: scopeIds,
    totalAtomicGoalCount: scopeIds.length, masteredAtomicGoalCount: 0,
    capturedAt: fixtureTime.toISOString(),
  }
  if (exhaustHistory) {
    for (let index = 0; index < TEACHER_COURSE_PLAN_MAX_REVISION_HISTORY - 2; index += 1) {
      const revision = reviseTeacherCoursePlan(initialPlan, {
        changedOn: today, recordedAt: fixtureTime.toISOString(),
      })
      assert(revision, 'the storage-limit fixture starts from valid revisions')
      initialPlan = revision
    }
  }
  const context = await browser.newContext({ locale: 'de-DE', timezoneId: 'Europe/Berlin' })
  try {
    await context.addInitScript((seed) => {
      if (sessionStorage.getItem('skillpilot_preparation_ui_seeded')) return
      sessionStorage.setItem('skillpilot_preparation_ui_seeded', '1')
      localStorage.setItem('skillpilot_lang', 'de')
      localStorage.setItem('skillpilot_terms_accepted_version', seed.termsVersion)
      localStorage.setItem('skillpilot_role', 'trainer')
      localStorage.setItem('skillpilot_trainer_landscape', seed.session.landscapeId)
      localStorage.setItem('skillpilot_active_class', seed.session.id)
      localStorage.setItem('skillpilot_classes', JSON.stringify([seed.session]))
      localStorage.setItem('skillpilot_test_trainer_course_plan_goal', seed.session.currentGoalId)
      localStorage.setItem('skillpilot_teacher_course_plans_v1', JSON.stringify({
        schemaVersion: 1, plansByClassId: { [seed.plan.classId]: seed.plan },
      }))
    }, {
      termsVersion: CURRENT_TERMS_VERSION,
      session: preparationSession,
      plan: initialPlan,
    })
    const page = await context.newPage()
    await page.clock.install({ time: fixtureTime })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await installApi(page, [], { blocked: false, releases: [] }, fixtureLandscape)
    const activationBodies: ActivateLearnerLearningPlansRequest[] = []
    let activeServerPlan: Record<string, unknown> | null = null
    if (!includeAdditional) await page.route(`**/api/ui/learners/${studentId}**`, async (route) => {
      const request = route.request()
      const pathname = new URL(request.url()).pathname
      const json = async (body: unknown) => route.fulfill({
        status: 200, contentType: 'application/json',
        headers: { 'Cache-Control': 'no-store' }, body: JSON.stringify(body),
      })
      if (request.method() === 'GET' && pathname === `/api/ui/learners/${studentId}`) {
        await json({ skillpilotId: studentId, selectedCurriculum: landscapeId,
          personalCurriculum: JSON.stringify(preparationSession.personalConfig) })
      } else if (request.method() === 'GET' && pathname.endsWith('/planning-scope')) {
        // A real planning-scope read always has a new timestamp. Replacing the
        // plan's immutable capture would reject the revision instead of saving
        // its preparation section.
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
        await json({ asOf: body.asOf,
          days: Array.from({ length: 7 }, (_, index) => {
            const date = addDays(body.asOf, index)
            return { date, status: learnerPlanStatus(date, [landscapeId]) }
          }) })
      } else if (request.method() === 'POST' && pathname.endsWith('/learning-plans/activate')) {
        const body = request.postDataJSON() as ActivateLearnerLearningPlansRequest
        activationBodies.push(body)
        assert(body.plans.length === 1 && body.plans[0]?.expectedRevision === 0,
          'the selected-only plan activates the exact fresh learner-plan revision')
        const plan = body.plans[0]!
        activeServerPlan = {
          planId: landscapeId, revision: 1, landscapeId, planLabel: plan.planLabel, stale: false,
          period: { startDate: today, endDate: deadline }, currentBlock: null, nextMilestone: null,
          buffer: { totalWorkdays: 0, remainingWorkdays: 0 }, nextEligibleGoal: null,
          continueReason: 'no-open-due-frontier-goal', canContinue: false, blocks: plan.blocks,
          ...(milestoneOnly ? { learningScope: {
            kind: 'exam', sourceBlockId: plan.blocks.find((block) => block.kind === 'milestone')!.id,
            title: examTitle, goalIds: [firstGoalId, uncoveredId, assessmentId],
            achievedGoalCount: 0, targetGoalCount: 3, needlePosition: 0,
            schedulingState: 'unscheduled', progressText: 'Klausurvorbereitung: 0 von 3 Lernzielen',
          } } : {}),
        }
        await json({ asOf: body.asOf, followLearningPlans: true, plans: [activeServerPlan],
          selectedPlanId: milestoneOnly ? landscapeId : null,
          selectedLandscapeId: milestoneOnly ? landscapeId : null,
          focusGoalId: milestoneOnly ? firstGoalId : null,
          activeGoalId: milestoneOnly ? firstGoalId : null, state: {} })
      } else {
        throw new Error(`Unexpected preparation request: ${request.method()} ${pathname}`)
      }
    })
    const readPlan = () => page.evaluate((storageId) => {
      const store = JSON.parse(localStorage.getItem('skillpilot_teacher_course_plans_v1')!) as {
        plansByClassId: Record<string, TeacherCoursePlan>
      }
      return store.plansByClassId[storageId]!
    }, preparationPlanId)
    await page.goto(`${baseUrl}/scripts/fixtures/trainerCoursePlanUi.html`)
    await page.getByRole('heading', { name: 'Planung für Physik LK', exact: true }).waitFor()
    if (!milestoneOnly) {
      const broadBlock = page.getByTestId('course-plan-block').filter({
        has: page.getByRole('heading', { name: broadTitle, exact: true }),
      })
      const activeSwitch = broadBlock.getByRole('switch', { name: `${broadTitle}: Aktiv`, exact: true })
      assert(await activeSwitch.isChecked(), 'legacy sections without an active property remain active')
      await activeSwitch.click()
      assert(!(await activeSwitch.isChecked()), 'a section can be paused directly from its plan card')
      const pausedPlan = await readPlan()
      assert(pausedPlan.blocks[0]?.active === false, 'pausing is saved immediately as active:false')
      assert(pausedPlan.blocks[0]?.kind === 'learning'
        && pausedPlan.blocks[0].startDate === today
        && pausedPlan.blocks[0].endDate === addDays(today, 13), 'pausing preserves the section dates')
      // The isolated Vite server serves the fixture entry rather than SPA routes.
      await page.goto(`${baseUrl}/scripts/fixtures/trainerCoursePlanUi.html`)
      await page.getByRole('heading', { name: 'Planung für Physik LK', exact: true }).waitFor()
      assert(!(await activeSwitch.isChecked()), 'the paused section remains paused after reload')
      assert(await page.getByTestId('course-plan-timeline').getByText(/· Inaktiv$/u).count() > 0
        && await page.getByTestId('course-plan-timeline').getByRole('button', { name: new RegExp(broadTitle, 'u') })
          .getAttribute('data-active') === 'false',
        'the inactive section remains visible on the timeline')
    }

    await page.getByRole('button', { name: 'Klausur planen', exact: true }).click()
    const form = page.getByRole('heading', { name: 'Neuen Planabschnitt anlegen', exact: true }).locator('..').locator('..')
    const picker = form.getByTestId('course-plan-topic-picker')
    await picker.getByRole('button', { name: 'Mechanik aufklappen', exact: true }).click()
    await picker.getByRole('checkbox', { name: 'Kräfte beschreiben auswählen', exact: true }).check()
    await picker.getByRole('checkbox', { name: `${uncoveredTitle} auswählen`, exact: true }).check()
    await picker.getByRole('checkbox', { name: `${assessmentTitle} auswählen`, exact: true }).check()
    assert(await picker.getByRole('checkbox', { name: `${assessmentTitle} als Aufgabenpaket auswählen`, exact: true }).isChecked(),
      'the assessment package has one consistent selection in the tree and task panel')
    const coverage = picker.getByTestId('course-plan-task-coverage')
    await coverage.getByRole('heading', { name: 'Aufgabenabdeckung', exact: true }).waitFor()
    assert((await coverage.innerText()).includes(uncoveredTitle), 'coverage identifies selected material without a matching task')
    assert((await coverage.innerText()).includes('Bewegungen auswerten'), 'coverage identifies extra material required by the selected task')
    assert(!(await coverage.innerText()).includes(foundationTitle), 'task coverage does not pretend a transitive prerequisite is assessed')
    await form.getByLabel(/^Bezeichnung/u).fill(examTitle)
    await form.getByLabel('Fällig am', { exact: true }).fill(deadline)
    const screenshots = process.env.SKILLPILOT_EXAM_PREPARATION_SCREENSHOTS
    if (screenshots) await mkdir(screenshots, { recursive: true })
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 })
      assert(await picker.evaluate((element) => element.scrollWidth <= element.clientWidth),
        `assessment coverage fits the ${width}px viewport`)
      if (screenshots) {
        await coverage.scrollIntoViewIfNeeded()
        await page.screenshot({ path: `${screenshots}/coverage-${width}.png`, fullPage: true })
      }
    }
    await form.getByRole('button', { name: 'Abschnitt speichern', exact: true }).click()
    const examBlock = page.getByTestId('course-plan-block').filter({
      has: page.getByRole('heading', { name: examTitle, exact: true }),
    })
    const beforePreview = await readPlan()
    const savedExam = beforePreview.blocks.find((block) => block.title === examTitle)
    assert(savedExam?.kind === 'milestone' && savedExam.goalIds?.includes(assessmentId),
      'the selected task is retained with the exam scope')
    if (milestoneOnly) {
      assert(beforePreview.blocks.length === 1 && beforePreview.blocks[0]?.kind === 'milestone',
        'the exam-only regression has no dated or paused learning section')
      const sharedPlanning = page.getByTestId('trainer-learning-plan-activation')
      await sharedPlanning.getByText('Bereit zur Aktivierung', { exact: true }).waitFor()
      await sharedPlanning.getByText('Klausurstoff ausgewählt · Zeitplanung offen', { exact: true }).waitFor()
      await openPlanActions(page)
      const publishSubject = page.getByRole('button', { name: 'Nur dieses Fach aktualisieren', exact: true })
      assert(!(await publishSubject.isDisabled()), 'a selected exam scope also enables explicit subject publication')
      await publishSubject.click()
      const publication = page.getByTestId('course-plan-publication-confirmation')
      await publication.getByText('Klausurstoff ausgewählt · Zeitplanung offen').waitFor()
      assert(activationBodies.length === 0, 'opening subject publication does not activate exam topics')
      await publication.getByRole('button', { name: 'Abbrechen', exact: true }).click()
      await sharedPlanning.getByRole('button', { name: 'Für Schüler aktivieren', exact: true }).click()
      const confirmation = page.getByTestId('trainer-learning-plan-activation-confirmation')
      await confirmation.waitFor()
      assert(activationBodies.length === 0, 'an exam-only preview never publishes automatically')
      await confirmation.getByRole('button', { name: 'Planung jetzt übernehmen', exact: true }).click()
      await sharedPlanning.getByText('1 Fachplan ist wirksam. Ein zulässiges Lernziel ist ausgewählt.', { exact: true }).waitFor()
      assert(activationBodies.length === 1, 'the selected exam scope activates exactly once after confirmation')
      assertJsonEqual(activationBodies[0]!.plans[0]!.blocks, [savedExam],
        'activation transfers the selected topics and tasks without manufacturing a preparation section')
      assertJsonEqual(await readPlan(), beforePreview, 'activation does not change the local exam-only plan')
      await page.goto(`${baseUrl}/scripts/fixtures/trainerCoursePlanUi.html`)
      await sharedPlanning.getByRole('button', { name: 'Aktiv für den Schüler', exact: true }).waitFor()
      await sharedPlanning.getByText('Klausurstoff ausgewählt · Zeitplanung offen', { exact: true }).waitFor()
      assert(activationBodies.length === 1, 'reading an active exam-only plan does not activate it again')
      assert(errors.length === 0, `exam-only activation browser errors:\n${errors.join('\n')}`)
      return
    }
    await examBlock.getByRole('button', { name: 'Vorbereitung vervollständigen', exact: true }).click()
    const preview = page.getByTestId('course-plan-preparation-preview')
    await preview.waitFor()
    assertJsonEqual(await readPlan(), beforePreview, 'opening preparation is a read-only preview')
    assert(await preview.getByLabel('Vorbereitung bis', { exact: true }).inputValue() === addDays(deadline, -1),
      'the proposed preparation ends before the exam')
    assert((await preview.innerText()).includes('Kräfte beschreiben'),
      'an inactive general plan does not falsely cover the preparation')
    assert((await preview.innerText()).includes(foundationTitle),
      'preparation exposes additional foundations separately from task coverage')
    const acknowledge = preview.getByRole('checkbox', { name: 'Zusätzliche Themen und Grundlagen übernehmen', exact: true })
    const apply = preview.getByRole('button', { name: 'Vorbereitung übernehmen', exact: true })
    assert(!(await acknowledge.isChecked()), 'additional topics and foundations are optional and initially unselected')
    assert(!(await apply.isDisabled()), 'the selected preparation remains usable without accepting additional topics')
    if (includeAdditional) await acknowledge.check()
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 })
      assert(await preview.evaluate((element) => element.scrollWidth <= element.clientWidth),
        `preparation preview fits the ${width}px viewport`)
      if (screenshots) {
        await preview.scrollIntoViewIfNeeded()
        await page.screenshot({ path: `${screenshots}/${includeAdditional ? 'preparation' : 'selected-only-preparation'}-${width}.png`, fullPage: true })
      }
    }
    await apply.click()
    if (exhaustHistory) {
      await preview.getByRole('alert').filter({ hasText: 'Es wurde kein Lernabschnitt hinzugefügt.' }).waitFor()
      assertJsonEqual(await readPlan(), beforePreview,
        'a rejected preparation save keeps the stored plan and never pretends to add a learning section')
      assert(activationBodies.length === 0, 'a failed local save does not activate a learner plan')
      assert(errors.length === 0, `failed preparation save browser errors:\n${errors.join('\n')}`)
      return
    }
    await preview.waitFor({ state: 'detached' })
    if (!includeAdditional) await page.getByTestId('course-plan-save-status')
      .getByText(/Für den Schüler gilt er erst nach „Änderungen übernehmen“ oder „Für Schüler aktivieren“/u).waitFor()
    const preparedPlan = await readPlan()
    assertJsonEqual(preparedPlan.planningBaseline, initialPlan.planningBaseline,
      'adding preparation preserves the established planning capture and its open-goal population')
    const preparation = preparedPlan.blocks.find((block) => block.title === `Vorbereitung: ${examTitle}`)
    assert(preparation?.kind === 'learning' && preparation.active !== false,
      'acceptance creates an active learning section')
    assert(preparation.endDate === addDays(deadline, -1), 'the saved preparation ends before the exam')
    assertJsonEqual([...(preparation.goalIds ?? [])].sort(),
      (includeAdditional
        ? [firstGoalId, secondGoalId, uncoveredId, foundationId, assessmentId]
        : [firstGoalId, uncoveredId, assessmentId]).sort(),
      'the saved preparation respects whether additional topics and foundations were explicitly selected')
    assertJsonEqual(preparedPlan.blocks.find((block) => block.id === savedExam.id), savedExam,
      'preparation does not widen or rewrite the explicit exam selection')
    assert(preparedPlan.blocks.find((block) => block.id === 'general-learning')?.active === false,
      'creating preparation does not reactivate the general plan')
    await page.goto(`${baseUrl}/scripts/fixtures/trainerCoursePlanUi.html`)
    await page.getByRole('heading', { name: `Vorbereitung: ${examTitle}`, exact: true }).waitFor()
    assertJsonEqual(await readPlan(), preparedPlan, 'the completed preparation survives reload without rewriting the plan')
    if (!includeAdditional) {
      const sharedPlanning = page.getByTestId('trainer-learning-plan-activation')
      await sharedPlanning.getByText('Bereit zur Aktivierung', { exact: true }).waitFor()
      const activate = sharedPlanning.getByRole('button', { name: 'Für Schüler aktivieren', exact: true })
      assert(!(await activate.isDisabled()), 'the selected-only preparation enables activation for a linked learner')
      await activate.click()
      const confirmation = page.getByTestId('trainer-learning-plan-activation-confirmation')
      await confirmation.waitFor()
      assert(activationBodies.length === 0, 'the activation preview does not publish the learner plan')
      await confirmation.getByRole('button', { name: 'Planung jetzt übernehmen', exact: true }).click()
      await sharedPlanning.getByText('1 Fachplan ist wirksam. Aktuell ist kein startbares Planziel verfügbar.', { exact: true }).waitFor()
      assert(activationBodies.length === 1, 'explicit confirmation activates the selected-only preparation exactly once')
      const learnerBlocks = activationBodies[0]!.plans[0]!.blocks
      const activeLearning = learnerBlocks.flatMap((block) => block.kind === 'learning' && block.active !== false ? [block] : [])
      assert(activeLearning.length === 1, 'the paused general plan is not reactivated by shared activation')
      assertJsonEqual([...(activeLearning[0]!.atomicGoalIds ?? [])].sort(),
        [firstGoalId, uncoveredId, assessmentId].sort(),
        'activation sends only selected topics and the selected task, without suggested topics or foundations')
      assert(!JSON.stringify(activationBodies).includes('"mastery"'), 'activation does not manufacture learner mastery')
    }
    assert(errors.length === 0, `exam preparation browser errors:\n${errors.join('\n')}`)
  } finally {
    await context.close()
  }
}

const readDownload = async (download: Download) => {
  const path = await download.path()
  assert(path, 'course-plan export has a local download path')
  return readFile(path, 'utf8')
}

const openPlanActions = async (page: Page) => {
  const summary = page.locator('summary[aria-label="Weitere Aktionen"]')
  if (await summary.locator('..').getAttribute('open') === null) await summary.click()
}

const closePlanActions = async (page: Page) => {
  const summary = page.locator('summary[aria-label="Weitere Aktionen"]')
  if (await summary.locator('..').getAttribute('open') !== null) await summary.press('Escape')
}

const openPlanName = async (page: Page) => {
  const summary = page.locator('summary').filter({ hasText: 'Planname & Details' })
  if (await summary.locator('..').getAttribute('open') === null) await summary.click()
}

const cancelDiscardChanges = async (page: Page) => {
  const heading = page.getByRole('heading', { name: 'Ungespeicherte Änderungen verwerfen?', exact: true })
  await heading.waitFor()
  await heading.locator('..').getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await heading.waitFor({ state: 'detached' })
}

const cancelLocalDraftReplacement = async (page: Page) => {
  const heading = page.getByRole('heading', { name: 'Ungespeicherte Eingaben verwerfen?', exact: true })
  await heading.waitFor()
  await heading.locator('..').getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await heading.waitFor({ state: 'detached' })
}

const captureLinkedPlanningScreenshots = async (page: Page, prefix: string) => {
  await closePlanActions(page)
  const planNameSummary = page.locator('summary').filter({ hasText: 'Planname & Details' })
  if (await planNameSummary.locator('..').getAttribute('open') !== null) await planNameSummary.click()
  for (const viewport of [
    { name: 'desktop', width: 1440, height: 1000 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.getByRole('button', { name: 'Plan bearbeiten', exact: true }).click()
    await page.getByTestId('trainer-course-plan-view').evaluate((element) => { element.scrollTop = 0 })
    await page.screenshot({ path: `${prefix}-${viewport.name}.png`, fullPage: true })
    if (viewport.name === 'mobile') {
      await page.getByRole('heading', { name: 'Planabschnitte', exact: true }).evaluate((heading) => heading.scrollIntoView({ block: 'start' }))
      await page.screenshot({ path: `${prefix}-mobile-sections.png`, fullPage: true })
    }
    await page.getByRole('navigation', { name: 'Planungsbereiche', exact: true }).getByRole('button', { name: 'Schülervorschau', exact: true }).click()
    await page.getByTestId('trainer-learning-plan-preview-summary').waitFor()
    await page.getByRole('heading', { name: 'Das bedeutet die Planung für den Schüler', exact: true }).evaluate((heading) => heading.scrollIntoView({ block: 'start' }))
    const overflow = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      planner: document.querySelector('[data-testid="trainer-course-plan-view"]')?.scrollWidth,
      plannerViewport: document.querySelector('[data-testid="trainer-course-plan-view"]')?.clientWidth,
    }))
    assert(overflow.document <= overflow.viewport && overflow.planner === overflow.plannerViewport, `the ${viewport.name} linked planning/preview view has no horizontal overflow: ${JSON.stringify(overflow)}`)
    await page.screenshot({ path: `${prefix}-preview-${viewport.name}.png`, fullPage: true })
  }
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.getByRole('button', { name: 'Plan bearbeiten', exact: true }).click()
}

const appRoot = fileURLToPath(new URL('../', import.meta.url))
for (const definition of GOAL_BOOK_PUBLICATION_REGISTRY) {
  const selectedGoal = convertLearningGoal(landscape.goals[2] as Parameters<typeof convertLearningGoal>[0], { landscapeId: definition.landscapeId })
  const outside = { ...selectedGoal, id: 'outside-current-course', title: 'OUTSIDE COURSE MUST NOT RENDER' }
  const markup = renderToStaticMarkup(createElement(CoursePlanLearningBook, {
    goals: new Map([[selectedGoal.id, selectedGoal]]),
    options: [{ goal: outside, count: 1, totalCount: 1, atomicGoalIds: [outside.id] },
      { goal: selectedGoal, count: 1, totalCount: 1, atomicGoalIds: [selectedGoal.id] }],
    plannedGoalIds: new Set<string>(), language: definition.language, onPrepareGoal: () => { throw new Error('render cannot prepare or save a plan') },
  }))
  // A course in two languages links the edition of the interface language; an unlisted edition is never offered.
  const edition = goalBookDefinitionForLanguage(definition.landscapeId, definition.language)!
  assert(definition.listed === false ? edition.bookId !== definition.bookId : edition.bookId === definition.bookId,
    'the language lookup offers every listed edition and no unlisted one')
  assert(markup.includes(`${goalBookRoute(edition.bookId)}#goal-${selectedGoal.id}`), 'compatible ordinary atoms link to the exact registered public book route')
  assert(markup.includes('rel="noopener noreferrer"'), 'public book links keep new-tab navigation isolated')
  assert(!markup.includes(outside.title), 'the authoritative goal map excludes a foreign picker option')
}
const trainerViewSource = await readFile(
  fileURLToPath(new URL('../src/views/TrainerView.tsx', import.meta.url)),
  'utf8',
)
const coursePlanViewSource = await readFile(
  fileURLToPath(new URL('../src/components/CoursePlanPilotView.tsx', import.meta.url)),
  'utf8',
)
assert(
  trainerViewSource.includes(
    'key={`${activeCoursePlanStorageId}:${activeCoursePlanLearnerId}:${localizedLanguage}`}',
  ),
  'the trainer remounts the course-plan workspace when the linked learner identity changes',
)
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
    if (pathname.includes(`/learners/${studentId}/`)) failedLearnerRequests.push(pathname)
  })
  await installApi(page, learnerRequests, learnerRequestGate)

  await page.goto(`${server.baseUrl}/scripts/fixtures/trainerCoursePlanUi.html`)
  await page.getByRole('heading', { name: 'Kursorganisation', exact: true }).waitFor()
  const openCourseButton = page.getByRole('button', { name: 'Kurs Physik LK öffnen', exact: true })
  await openCourseButton.focus()
  await page.keyboard.press('Enter')
  try {
    await page.getByRole('heading', { name: 'Planung für Physik LK', exact: true }).waitFor()
  } catch (error) {
    const body = (await page.locator('body').textContent() ?? '').replace(/\s+/gu, ' ').trim()
    throw new Error(`${error instanceof Error ? error.message : String(error)}\nURL: ${page.url()}\nBody: ${body.slice(0, 2_000)}`)
  }
  await page.waitForTimeout(300)

  const url = new URL(page.url())
  assert(url.searchParams.get('view') === 'plan', 'the plan workspace is represented in the trainer URL')
  assert(!(await page.getByText('Die Lehrkraft führt', { exact: true }).isVisible()), 'teaching guidance does not precede editing in the plan workspace')
  assert(await page.getByRole('button', { name: 'Plan bearbeiten', exact: true }).getAttribute('aria-current') === 'page', 'planning opens in the editing view')
  assert(await page.getByRole('button', { name: 'Schülervorschau', exact: true }).count() === 0, 'local-only courses offer no learner-specific preview')
  assert(await page.getByText(studentName, { exact: true }).count() === 0, 'the local plan workspace does not render learner names')
  assert(
    await page.getByRole('button', { name: 'Im Cockpit bereitstellen', exact: true }).count() === 0,
    'classes without an existing-learner subject link expose no cockpit publication action',
  )
  assert(learnerRequests.length === 0, `the local plan workspace does not request learner data; got ${JSON.stringify(learnerRequests)}`)
  assert(await page.getByTestId('course-plan-empty-state').count() === 1, 'a guided three-step empty state is visible')

  const today = localDateString()
  const blockEnd = addDays(today, 13)
  const selectionPanel = page.getByTestId('course-plan-learning-book')
  const planBeforeSelection = await page.evaluate(() => localStorage.getItem('skillpilot_teacher_course_plans_v1'))
  await selectionPanel.getByText('Lernziele auswählen', { exact: true }).click()
  await selectionPanel.getByRole('searchbox', { name: 'Lernziele durchsuchen' }).fill('Mechanik')
  await selectionPanel.getByRole('button', { name: /Mechanik.*2 planbare Ziele/u }).click()
  assert(await selectionPanel.getByTestId('course-plan-goal-description').getByText('Die lernende Person kann mechanik erklären.', { exact: true }).isVisible(),
    'the current scope-selected cluster description is readable before planning')
  assert(await selectionPanel.getByRole('link').count() === 0, 'unsupported curriculum fixtures do not invent public book links')
  await selectionPanel.getByRole('button', { name: 'Als Planabschnitt vorbereiten', exact: true }).click()
  assertJsonEqual(await page.evaluate(() => localStorage.getItem('skillpilot_teacher_course_plans_v1')), planBeforeSelection,
    'reading and preparing a curriculum goal do not write the local plan')
  await selectionPanel.getByText('Lernziele auswählen', { exact: true }).click()
  const form = page.getByRole('heading', { name: 'Neuen Planabschnitt anlegen', exact: true }).locator('..').locator('..')
  const learningTopic = form.getByTestId('course-plan-learning-topic')
  assert((await learningTopic.getByRole('listitem').allTextContents()).join('|') === 'Mechanik',
    'the picker prepares the existing section form with the exact authorized cluster')
  assert(await form.getByRole('combobox').count() === 1,
    'the section form offers the topic through the curriculum tree, not through a list of every goal')
  await learningTopic.getByRole('button', { name: 'Thema ändern', exact: true }).click()
  const learningTopicTree = form.getByTestId('course-plan-topic-picker')
  assert(await learningTopicTree.locator(`[data-topic-goal-id="${clusterGoalId}"]`).count() === 1
    && await learningTopicTree.getByRole('checkbox', { name: 'Mechanik auswählen', exact: true }).isChecked(),
    'the projected cluster is offered for planning and shown as the selected topic')
  assert(await learningTopicTree.getByTestId('course-plan-task-coverage').count() === 0
    && await learningTopicTree.getByRole('heading', { name: 'Passende Aufgaben', exact: true }).count() === 0,
    'a learning section chooses topics without the exam task comparison')
  await learningTopic.getByRole('button', { name: 'Themenauswahl schließen', exact: true }).click()
  assert(
    await page.getByTestId('course-plan-save-status').getByText('Nicht gespeicherte Änderungen', { exact: true }).count() === 1,
    'editing a block draft exposes an explicit unsaved status',
  )
  await form.getByLabel('Von', { exact: true }).fill(today)
  await form.getByLabel('Bis einschließlich', { exact: true }).fill(blockEnd)
  await form.getByRole('button', { name: 'Abschnitt speichern', exact: true }).click()

  await page.getByRole('heading', { name: 'Mechanik', exact: true }).waitFor()
  assert(await page.getByText('2 Lernziele', { exact: true }).count() >= 1, 'the selected cluster is expanded to two planning units')

  const mechanicsBlock = page.getByTestId('course-plan-block').filter({ has: page.getByRole('heading', { name: 'Mechanik', exact: true }) })
  const timeline = page.getByTestId('course-plan-timeline')
  await timeline.getByTestId('course-plan-timeline-block').first().focus()
  await page.keyboard.press('Enter')
  const timelineForm = page.getByRole('heading', { name: 'Planabschnitt bearbeiten', exact: true }).locator('..').locator('..')
  assert(await timelineForm.getByLabel('Von', { exact: true }).inputValue() === today, 'keyboard activation on a timeline bar opens the existing date form')
  assert(await timelineForm.getByRole('heading').evaluate((heading) => document.activeElement === heading), 'the timeline edit action focuses the existing form heading')
  await timelineForm.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  assert(await mechanicsBlock.getByRole('checkbox').count() === 0, 'compact planning cards do not expose teaching-coverage controls')
  const planBeforeProgress = await page.evaluate(() => localStorage.getItem('skillpilot_teacher_course_plans_v1'))
  await page.getByRole('button', { name: 'Lernfortschritt', exact: true }).click()
  const progressPanel = page.getByTestId('course-plan-learner-progress')
  await progressPanel.getByText('1 von 2 Lernzielen abgeschlossen', { exact: true }).waitFor()
  assert(await progressPanel.getByText(studentName, { exact: true }).isVisible(),
    'saved learning results are associated with the enrolled learner')
  assert(await progressPanel.getByRole('checkbox').count() === 0,
    'saved progress has no manual teaching or mastery confirmation controls')
  assert(await page.getByRole('button', { name: 'Stand bis heute vollständig nachgetragen', exact: true }).count() === 0,
    'manual teaching attestation is removed')
  assert(await page.getByText('Tempo der letzten 7 Tage', { exact: true }).count() === 0,
    'historical teaching events no longer create a learner-progress pacing gauge')
  learnerRequestGate.progressUnavailable = true
  await progressPanel.getByRole('button', { name: 'Aktualisieren', exact: true }).click()
  await progressPanel.getByText('Lernfortschritt derzeit nicht verfügbar. Bitte erneut aktualisieren.', { exact: true }).waitFor()
  assert(await progressPanel.getByText(/\d+ von \d+ Lernzielen abgeschlossen/u).count() === 0,
    'an unavailable learner result is unknown rather than zero or a stale completed count')
  learnerRequestGate.progressUnavailable = false
  await progressPanel.getByRole('button', { name: 'Aktualisieren', exact: true }).click()
  await progressPanel.getByText('1 von 2 Lernzielen abgeschlossen', { exact: true }).waitFor()
  assertJsonEqual(await page.evaluate(() => localStorage.getItem('skillpilot_teacher_course_plans_v1')), planBeforeProgress,
    'reading and refreshing saved learning results never changes the local plan or historical teaching records')
  await page.setViewportSize({ width: 390, height: 844 })
  await progressPanel.scrollIntoViewIfNeeded()
  const progressFits = await progressPanel.evaluate((element) => element.scrollWidth <= element.clientWidth)
  assert(progressFits, 'saved learner progress fits on mobile')
  if (process.env.SKILLPILOT_COURSE_PLAN_PROGRESS_SCREENSHOT) {
    await progressPanel.screenshot({ path: process.env.SKILLPILOT_COURSE_PLAN_PROGRESS_SCREENSHOT })
  }
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.getByRole('button', { name: 'Plan bearbeiten', exact: true }).click()

  await page.setViewportSize({ width: 1280, height: 360 })
  const coursePlanScroller = page.getByTestId('trainer-course-plan-view')
  await coursePlanScroller.evaluate((element) => { element.scrollTop = element.scrollHeight })
  const editMechanicsButton = mechanicsBlock.getByRole('button', { name: 'Bearbeiten', exact: true })
  await editMechanicsButton.scrollIntoViewIfNeeded()
  const scrollTopBeforeEdit = await coursePlanScroller.evaluate((element) => element.scrollTop)
  assert(scrollTopBeforeEdit > 0, 'editing starts from a compact plan card scrolled into view')
  await editMechanicsButton.click()
  const editFormHeading = page.getByRole('heading', { name: 'Planabschnitt bearbeiten', exact: true })
  await editFormHeading.waitFor()
  const editFormIsInView = await editFormHeading.evaluate((heading) => {
    const scroller = heading.closest<HTMLElement>('[data-testid="trainer-course-plan-view"]')
    if (!scroller) return false
    const headingRect = heading.getBoundingClientRect()
    const scrollerRect = scroller.getBoundingClientRect()
    return headingRect.top >= scrollerRect.top && headingRect.bottom <= scrollerRect.bottom
  })
  assert(editFormIsInView, 'editing scrolls the existing plan-section form into the visible plan workspace')
  assert(
    await editFormHeading.evaluate((heading) => document.activeElement === heading),
    'editing moves keyboard focus to the plan-section form heading',
  )
  const editForm = editFormHeading.locator('..').locator('..')
  assert(
    (await editForm.getByTestId('course-plan-learning-topic').getByRole('listitem').allTextContents()).join('|') === 'Mechanik',
    'the visible edit form is prefilled with the existing curriculum target',
  )
  assert(await editForm.getByLabel('Von', { exact: true }).inputValue() === today, 'the edit form keeps the existing start date')
  assert(await editForm.getByLabel('Bis einschließlich', { exact: true }).inputValue() === blockEnd, 'the edit form keeps the existing end date')
  const unsavedBlockEnd = addDays(blockEnd, 2)
  await editForm.getByLabel('Bis einschließlich', { exact: true }).fill(unsavedBlockEnd)
  const storageBeforeDraftNavigation = await page.evaluate(() => localStorage.getItem('skillpilot_teacher_course_plans_v1'))
  const urlBeforeDraftNavigation = page.url()
  await page.getByRole('button', { name: 'Lernfortschritt', exact: true }).click()
  assert(!(await editFormHeading.isVisible()), 'switching to learner progress hides the editor without presenting a second form')
  await page.getByRole('button', { name: 'Plan bearbeiten', exact: true }).click()
  assert(await editForm.getByLabel('Bis einschließlich', { exact: true }).inputValue() === unsavedBlockEnd, 'switching internal views preserves the unsaved block draft')
  await page.getByTestId('trainer-goals-tab').click()
  await cancelDiscardChanges(page)
  assert(await page.getByTestId('trainer-goals-tab').evaluate((button) => document.activeElement === button), 'cancelling a workspace change restores keyboard focus to its trigger')
  assert(page.url() === urlBeforeDraftNavigation, 'cancelling a workspace change preserves the URL and active plan context')
  assert(await editForm.getByLabel('Bis einschließlich', { exact: true }).inputValue() === unsavedBlockEnd, 'cancelling a workspace change preserves a local-only course draft')
  await page.getByRole('button', { name: /Alle Klassen/u }).click()
  await cancelDiscardChanges(page)
  assert(await page.getByRole('button', { name: /Alle Klassen/u }).evaluate((button) => document.activeElement === button), 'cancelling return to the course list restores focus to its trigger')
  assert(page.url() === urlBeforeDraftNavigation, 'cancelling return to the course list keeps the current route')
  assert(await editForm.getByLabel('Bis einschließlich', { exact: true }).inputValue() === unsavedBlockEnd, 'cancelling return to the course list keeps the editor values')
  assertJsonEqual(await page.evaluate(() => localStorage.getItem('skillpilot_teacher_course_plans_v1')), storageBeforeDraftNavigation, 'tab navigation and cancelled exits neither save nor replace the draft')
  await editForm.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await page.setViewportSize({ width: 1280, height: 720 })

  await page.getByRole('button', { name: 'Klausur planen', exact: true }).click()
  const milestoneFormHeading = page.getByRole('heading', { name: 'Neuen Planabschnitt anlegen', exact: true })
  await milestoneFormHeading.waitFor()
  const milestoneForm = milestoneFormHeading.locator('..').locator('..')
  assert(await milestoneForm.getByRole('combobox').first().inputValue() === 'milestone',
    'the exam entry opens a dated milestone directly')
  const topicPicker = milestoneForm.getByTestId('course-plan-topic-picker')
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
  await milestoneForm.getByLabel(/^Bezeichnung/u).fill('Mechanik-Aufgaben sicher bearbeiten')
  await milestoneForm.getByLabel('Fällig am', { exact: true }).fill(addDays(today, 20))
  const examScreenshotDir = process.env.SKILLPILOT_EXAM_PLAN_SCREENSHOTS
  if (examScreenshotDir) await mkdir(examScreenshotDir, { recursive: true })
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 })
    assert(await topicPicker.evaluate((element) => element.scrollWidth <= element.clientWidth),
      `topic picker fits the ${width}px viewport without horizontal overflow`)
    if (examScreenshotDir) {
      await topicPicker.scrollIntoViewIfNeeded()
      await page.screenshot({ path: `${examScreenshotDir}/topic-picker-${width}.png`, fullPage: true })
    }
  }
  await page.setViewportSize({ width: 1280, height: 720 })
  await milestoneForm.getByRole('button', { name: 'Abschnitt speichern', exact: true }).click()
  await page.getByRole('heading', { name: 'Mechanik-Aufgaben sicher bearbeiten', exact: true }).waitFor()
  const milestoneBlock = page.getByTestId('course-plan-block').filter({
    has: page.getByRole('heading', { name: 'Mechanik-Aufgaben sicher bearbeiten', exact: true }),
  })
  await milestoneBlock.getByRole('button', { name: 'Bearbeiten', exact: true }).click()
  const savedMilestoneForm = page.getByRole('heading', { name: 'Planabschnitt bearbeiten', exact: true }).locator('..').locator('..')
  await savedMilestoneForm.getByRole('button', { name: 'Klausurstoff auswählen', exact: true }).click()
  const savedPicker = savedMilestoneForm.getByTestId('course-plan-topic-picker')
  assert(await savedPicker.getByRole('button', { name: 'Kräfte beschreiben entfernen', exact: true }).count() === 1
    && await savedPicker.getByRole('button', { name: 'Bewegungen auswerten entfernen', exact: true }).count() === 1,
  'a saved milestone retains both selected topics')
  assert(await savedMilestoneForm.getByLabel('Fällig am', { exact: true }).inputValue() === addDays(today, 20),
    'the saved milestone retains its explicit due date')
  await savedMilestoneForm.getByRole('button', { name: 'Abbrechen', exact: true }).click()

  await page.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }).click()
  const secondFormHeading = page.getByRole('heading', { name: 'Neuen Planabschnitt anlegen', exact: true })
  await secondFormHeading.waitFor()
  const secondForm = secondFormHeading.locator('..').locator('..')
  await secondForm.getByRole('combobox').first().selectOption('buffer')
  await secondForm.getByLabel('Bezeichnung', { exact: true }).fill('Reserve')
  await secondForm.getByLabel('Von', { exact: true }).fill(addDays(today, 14))
  await secondForm.getByLabel('Bis einschließlich', { exact: true }).fill(addDays(today, 18))
  await secondForm.getByRole('button', { name: 'Abschnitt speichern', exact: true }).click()
  await page.getByRole('heading', { name: 'Reserve', exact: true }).waitFor()

  const timelineBars = await timeline.getByTestId('course-plan-timeline-block').evaluateAll((buttons) => buttons.map((button) => {
    const bar = button.querySelector<HTMLElement>('[aria-hidden="true"]')
    return { start: (button as HTMLElement).dataset.start, end: (button as HTMLElement).dataset.end,
      left: bar?.style.left, width: bar?.style.width }
  }))
  const learningBar = timelineBars.find((bar) => bar.start === today && bar.end === blockEnd)
  const bufferBar = timelineBars.find((bar) => bar.start === addDays(today, 14) && bar.end === addDays(today, 18))
  assert(learningBar && bufferBar && Math.abs(Number.parseFloat(learningBar.width ?? '') / Number.parseFloat(bufferBar.width ?? '') - 14 / 5) < 0.001,
    'learning and buffer bar widths share one proportional calendar axis')
  assert(Number.parseFloat(bufferBar.left ?? '') > Number.parseFloat(learningBar.left ?? ''), 'later sections start farther right on the same timeline')
  await selectionPanel.getByText('Lernziele auswählen', { exact: true }).click()
  for (const viewport of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }]) {
    await page.setViewportSize(viewport)
    await selectionPanel.scrollIntoViewIfNeeded()
    const overflow = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      planner: document.querySelector('[data-testid="trainer-course-plan-view"]')?.scrollWidth,
      plannerViewport: document.querySelector('[data-testid="trainer-course-plan-view"]')?.clientWidth }))
    assert(overflow.document <= overflow.viewport && overflow.planner === overflow.plannerViewport,
      `the open picker and timeline have no ${viewport.name} viewport overflow: ${JSON.stringify(overflow)}`)
    await page.screenshot({ path: `/tmp/skillpilot-course-plan-picker-${viewport.name}-20260905.png`, fullPage: true })
    await timeline.scrollIntoViewIfNeeded()
    await page.screenshot({ path: `/tmp/skillpilot-course-plan-timeline-${viewport.name}-20260905.png`, fullPage: true })
  }
  await page.setViewportSize({ width: 1280, height: 720 })
  await selectionPanel.getByText('Lernziele auswählen', { exact: true }).click()

  await mechanicsBlock.getByRole('button', { name: 'Bearbeiten', exact: true }).click()
  const guardedEditForm = page.getByRole('heading', { name: 'Planabschnitt bearbeiten', exact: true }).locator('..').locator('..')
  await guardedEditForm.getByLabel(/^Bezeichnung/u).fill('Noch nicht gespeicherter Abschnittstitel')
  const planBeforeGuardedActions = await page.evaluate(() => localStorage.getItem('skillpilot_teacher_course_plans_v1'))
  await selectionPanel.getByText('Lernziele auswählen', { exact: true }).click()
  await selectionPanel.getByRole('button', { name: 'Als Planabschnitt vorbereiten', exact: true }).click()
  await cancelLocalDraftReplacement(page)
  assert(await guardedEditForm.getByLabel(/^Bezeichnung/u).inputValue() === 'Noch nicht gespeicherter Abschnittstitel',
    'preparing a book selection cannot overwrite an active unsaved section draft')
  await selectionPanel.getByText('Lernziele auswählen', { exact: true }).click()
  await page.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }).click()
  await cancelLocalDraftReplacement(page)
  assert(await guardedEditForm.getByLabel(/^Bezeichnung/u).inputValue() === 'Noch nicht gespeicherter Abschnittstitel', 'cancelling a new-section action keeps the existing unsaved editor')
  await page.getByTestId('course-plan-block').filter({ has: page.getByRole('heading', { name: 'Mechanik-Aufgaben sicher bearbeiten', exact: true }) }).getByRole('button', { name: 'Bearbeiten', exact: true }).click()
  await cancelLocalDraftReplacement(page)
  assert(await guardedEditForm.getByLabel(/^Bezeichnung/u).inputValue() === 'Noch nicht gespeicherter Abschnittstitel', 'cancelling another-section edit keeps the current draft title')
  assert(await guardedEditForm.getByLabel('Von', { exact: true }).inputValue() === today, 'cancelling another-section edit does not replace the current section dates')
  await openPlanActions(page)
  await page.getByRole('button', { name: 'Letzte Planänderung rückgängig machen', exact: true }).click()
  await cancelLocalDraftReplacement(page)
  assert(await guardedEditForm.getByLabel(/^Bezeichnung/u).inputValue() === 'Noch nicht gespeicherter Abschnittstitel', 'cancelling undo leaves the draft intact')
  assertJsonEqual(await page.evaluate(() => localStorage.getItem('skillpilot_teacher_course_plans_v1')), planBeforeGuardedActions, 'cancelled add/edit/undo actions leave every saved plan revision unchanged')
  await page.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }).click()
  await page.getByRole('button', { name: 'Verwerfen und fortfahren', exact: true }).click()
  const newFormAfterDiscard = page.getByRole('heading', { name: 'Neuen Planabschnitt anlegen', exact: true }).locator('..').locator('..')
  assert(await newFormAfterDiscard.getByLabel(/^Bezeichnung/u).inputValue() === '', 'only an explicit discard replaces the draft with a fresh section')
  assertJsonEqual(await page.evaluate(() => localStorage.getItem('skillpilot_teacher_course_plans_v1')), planBeforeGuardedActions, 'discarding a form does not change the saved plan')
  await newFormAfterDiscard.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await openPlanActions(page)
  await page.getByRole('button', { name: 'Letzte Planänderung rückgängig machen', exact: true }).click()
  await page.getByRole('heading', { name: 'Reserve', exact: true }).waitFor({ state: 'detached' })
  assert(await page.getByRole('heading', { name: 'Mechanik', exact: true }).count() === 1, 'undo creates a new revision while restoring the previous plan')

  const downloadPromise = page.waitForEvent('download')
  await openPlanActions(page)
  await page.getByRole('button', { name: 'Plan exportieren', exact: true }).click()
  const exported = await readDownload(await downloadPromise)
  await closePlanActions(page)
  assert(!exported.includes(classId), 'plan export omits the local class ID')
  assert(!exported.includes(studentId), 'plan export omits learner SkillPilot IDs')
  assert(!exported.includes(studentName), 'plan export omits learner names')
  assert(!/"mastery"\s*:/iu.test(exported), 'plan export omits learner mastery fields')
  const exportPayload = JSON.parse(exported) as { plan?: { blocks?: unknown[] } }
  assert(Array.isArray(exportPayload.plan?.blocks), 'plan export remains a schema-shaped reusable plan document')

  const persistedPlan = await page.evaluate(({ storageKey, activeClassId }) => {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return null
    const store = JSON.parse(raw) as { plansByClassId?: Record<string, { blocks?: Array<{ title?: string }> }> }
    return store.plansByClassId?.[activeClassId] ?? null
  }, { storageKey: 'skillpilot_teacher_course_plans_v1', activeClassId: normalCoursePlanId })
  assert(
    persistedPlan?.blocks?.some((block) => (
      'goalId' in block && block.goalId === clusterGoalId
    )) === true,
    `the restored plan revision persists locally; got ${JSON.stringify(persistedPlan)}`,
  )
  assert(persistedPlan?.blocks?.some((block) => block.title === 'Reserve') === false, 'the reverted plan block does not persist')
  assert(persistedPlan?.blocks?.some((block) => block.title === 'Mechanik-Aufgaben sicher bearbeiten') === true, 'the concrete dated target remains after reverting the later buffer change')
  assertJsonEqual((persistedPlan as { coverageEvents?: unknown[] } | null)?.coverageEvents, [],
    'learning progress never creates manual teaching events')
  assert(await page.getByText(studentName, { exact: true }).count() === 0, 'learner names remain absent after plan edits')
  assert(learnerRequests.length > 0 && learnerRequests.every((pathname) => pathname.endsWith('/planning-scope')),
    `opening learner progress reads only the current subject snapshot; got ${JSON.stringify(learnerRequests)}`)

  learnerRequestGate.blocked = true
  const learnerRequestStarted = page.waitForRequest((request) => (
    new URL(request.url()).pathname.includes(`/learners/${studentId}/`)
  ))
  await page.getByTestId('trainer-goals-tab').click()
  await learnerRequestStarted
  await page.getByTestId('trainer-plan-tab').click()
  await page.getByRole('heading', { name: 'Planung für Physik LK', exact: true }).waitFor()
  learnerRequestGate.blocked = false
  learnerRequestGate.releases.splice(0).forEach((release) => release())
  await page.waitForTimeout(100)
  assert(failedLearnerRequests.length > 0, 'switching to the plan workspace aborts in-flight learner requests')
  assert(await page.getByText(studentName, { exact: true }).count() === 0, 'the plan workspace remains free of learner names after an aborted request')
  assert(browserErrors.length === 0, `trainer course-plan browser errors:\n${browserErrors.join('\n')}`)

  if (process.env.SKILLPILOT_COURSE_PLAN_SCREENSHOT) {
    const scrollOffset = Number(process.env.SKILLPILOT_COURSE_PLAN_SCREENSHOT_SCROLL ?? 0)
    if (Number.isFinite(scrollOffset) && scrollOffset > 0) {
      await page.getByTestId('trainer-course-plan-view').evaluate((element, top) => {
        element.scrollTop = top
      }, scrollOffset)
    }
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
  await page.goto(`${server.baseUrl}/scripts/fixtures/trainerCoursePlanUi.html`)
  try {
    await page.getByRole('heading', { name: 'Planung für Physik LK', exact: true }).waitFor()
  } catch (error) {
    const body = (await page.locator('body').textContent() ?? '').replace(/\s+/gu, ' ').trim()
    throw new Error(`${error instanceof Error ? error.message : String(error)}\nURL: ${page.url()}\nBody: ${body.slice(0, 2_000)}`)
  }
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
    storageKey: 'skillpilot_teacher_course_plans_v1',
    sourcePlanId: normalCoursePlanId,
    legacyPlanId: classId,
    foreignId: foreignPlanId,
  })
  await page.getByRole('button', { name: /Alle Klassen/u }).click()
  await page.getByRole('heading', { name: 'Kursorganisation', exact: true }).waitFor()
  await page.getByRole('button', { name: 'Klasse löschen: Physik LK', exact: true }).click()
  await page.getByRole('button', { name: 'Löschen', exact: true }).click()
  await page.getByText('Noch keine Klassen angelegt. Starte jetzt!', { exact: true }).waitFor()
  const cleanupResult = await page.evaluate(({ storageKey, classPrefix, legacyPlanId, foreignId }) => {
    const store = JSON.parse(localStorage.getItem(storageKey) ?? '{}') as {
      plansByClassId?: Record<string, unknown>
    }
    const planIds = Object.keys(store.plansByClassId ?? {})
    return {
      classPlans: planIds.filter((planId) => planId.startsWith(classPrefix)),
      legacyExists: planIds.includes(legacyPlanId),
      foreignExists: planIds.includes(foreignId),
    }
  }, {
    storageKey: 'skillpilot_teacher_course_plans_v1',
    classPrefix: teacherCoursePlanStoragePrefixForClass(classId),
    legacyPlanId: classId,
    foreignId: foreignPlanId,
  })
  assertJsonEqual(cleanupResult.classPlans, [], 'class deletion removes every contextual plan variant')
  assert(cleanupResult.legacyExists === false, 'class deletion removes the legacy class-keyed plan')
  assert(cleanupResult.foreignExists === true, 'class deletion preserves foreign class plans')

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
  const learnerPlanPreviewBodies: unknown[] = []
  const unexpectedLearnerWrites: string[] = []
  const learnerPlanRemovals: Array<{ landscapeId: string | null; expectedRevision: string | null }> = []
  let serverPlanRemoved = false
  const existingLearnerPlanRevision = 7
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
  let currentServerPlan: ReturnType<typeof learnerPlanDetail> | null = null
  personalizedPage.on('pageerror', (error) => personalizedBrowserErrors.push(error.message))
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
          plans: serverPlanRemoved ? [] : [currentServerPlan ?? learnerPlanDetail({
            revision: existingLearnerPlanRevision,
            planLabel: 'Bestehender Fachplan',
            blocks: [],
          })],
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
        serverPlanRemoved = true
        await route.fulfill({ status: 204, body: '' })
        return
      }
      if (request.method() === 'GET') {
        assert(url.searchParams.get('asOf') === personalizedToday, 'publication reads the current learner plan revision with an explicit date')
        if (serverPlanRemoved) {
          await route.fulfill({ status: 404, body: '' })
          return
        }
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'Cache-Control': 'no-store' },
          body: JSON.stringify(currentServerPlan ?? learnerPlanDetail({
            revision: existingLearnerPlanRevision,
            planLabel: 'Bestehender Fachplan',
            blocks: [],
          })),
        })
        return
      }
      assert(request.method() === 'PUT', 'publication uses the subject-plan PUT endpoint')
      const body = request.postDataJSON() as {
        planLabel?: string
        blocks?: unknown[]
      }
      learnerPlanWrites.push(body)
      // Persist the mock before acknowledging the write, just like the API.
      // Every subsequent collection/detail read must see this same revision.
      currentServerPlan = learnerPlanDetail({
        revision: existingLearnerPlanRevision + 1,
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
  await personalizedPage.goto(`${server.baseUrl}/scripts/fixtures/trainerCoursePlanUi.html`)
  await personalizedPage.getByRole('heading', { name: 'Planung für Mathematik Einzelbetreuung', exact: true }).waitFor()
  await planningScopeRequest
  const pendingSelectionPanel = personalizedPage.getByTestId('course-plan-learning-book')
  await pendingSelectionPanel.getByText('Lernziele auswählen', { exact: true }).click()
  assert(await pendingSelectionPanel.getByTestId('course-plan-unplanned-goals').textContent() === 'Die Planzuordnung ist derzeit nicht verlässlich auswertbar.',
    'pending authoritative evaluation reports unknown assignments, not an invented unscheduled count')
  assert(await pendingSelectionPanel.getByRole('checkbox', { name: 'Mit noch nicht eingeplanten Zielen', exact: true }).isDisabled(),
    'the unscheduled-only filter is disabled while assignments are unknown')
  assert(await pendingSelectionPanel.getByRole('list', { name: 'Planbare Lernziele' }).getByRole('button').count() > 0,
    'an unavailable assignment evaluation does not hide the authoritative selectable goals')
  await pendingSelectionPanel.getByText('Lernziele auswählen', { exact: true }).click()
  await openPlanActions(personalizedPage)
  const earlyPublishButton = personalizedPage.getByRole('button', {
    name: 'Nur dieses Fach aktualisieren',
    exact: true,
  })
  assert(await earlyPublishButton.isDisabled(), 'publication stays disabled while the learning plan cannot be calculated')
  const earlyPublishDisabledReason = personalizedPage.locator('#course-plan-publish-disabled-reason')
  await earlyPublishDisabledReason.waitFor()
  assert(
    await earlyPublishButton.getAttribute('aria-describedby') === 'course-plan-publish-disabled-reason'
      && (await earlyPublishDisabledReason.textContent())?.trim()
        === 'Der Plan muss vollständig auswertbar sein, bevor er bereitgestellt werden kann.',
    'the disabled publication action explains the missing calculation basis',
  )
  assert(
    decodeURIComponent(new URL(personalizedPage.url()).pathname).endsWith(`/${sekOneClusterGoalId}`),
    `the current Level-3 route remains the Sek-I focus goal; got ${personalizedPage.url()}`,
  )
  await closePlanActions(personalizedPage)

  await personalizedPage.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }).click()
  const preBaselineForm = personalizedPage
    .getByRole('heading', { name: 'Neuen Planabschnitt anlegen', exact: true })
    .locator('..')
    .locator('..')
  const preBaselineTree = preBaselineForm.getByTestId('course-plan-topic-picker')
  await preBaselineTree.waitFor()
  const offeredTopicIds = (tree: typeof preBaselineTree) => tree.locator('[data-topic-goal-id]')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-topic-goal-id') ?? ''))
  // The search shows every level, so the offered topics do not depend on which branches are open.
  await preBaselineTree.getByRole('searchbox', { name: 'Themen durchsuchen', exact: true }).fill('e')
  const preBaselineGoalValues = await offeredTopicIds(preBaselineTree)
  assert(
    preBaselineGoalValues.includes(sekTwoScopeGoalId),
    'Sek II is selectable from the full Level-2 personalization despite the Sek-I route',
  )
  assert(preBaselineGoalValues.includes(sekOneScopeGoalId), 'the existing synthetic Sek-I target remains selectable')
  assert(!preBaselineGoalValues.includes(roleFilteredClusterGoalId), 'an empty profile branch is not a planning target')
  assert(!preBaselineGoalValues.includes(prerequisiteOnlyGoalId), 'prerequisite-only atoms stay outside the plan picker')
  await preBaselineTree.getByRole('searchbox', { name: 'Themen durchsuchen', exact: true }).fill('Sekun')
  assert(
    await preBaselineTree.locator(`[data-topic-goal-id="${sekTwoScopeGoalId}"]`).getByRole('checkbox').first().isEnabled(),
    'searching Sekun still offers Sek II when a nested cluster has no targets in this profile',
  )
  await preBaselineForm.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  releasePlanningScope?.()

  try {
    await personalizedPage.getByRole('button', { name: 'Lernfortschritt', exact: true }).click()
    await personalizedPage.getByTestId('course-plan-learner-progress')
      .getByText('206 von 263 Lernzielen abgeschlossen', { exact: true }).waitFor()
    assert(await personalizedPage.getByTestId('course-plan-learner-progress').getByRole('checkbox').count() === 0,
      'individual learner progress is read from saved results without manual confirmation')
  } catch (error) {
    const body = (await personalizedPage.locator('body').textContent() ?? '').replace(/\s+/gu, ' ').trim()
    throw new Error(`${error instanceof Error ? error.message : String(error)}\nBody: ${body.slice(0, 4_000)}`)
  }
  await personalizedPage.getByRole('button', { name: 'Plan bearbeiten', exact: true }).click()
  assert(await personalizedPage.getByTestId('course-plan-block').getByText('53 Lernziele', { exact: true }).count() === 1,
    'reading current progress preserves the captured 53-goal Sek-I planning population')

  await personalizedPage.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }).click()
  const sekTwoForm = personalizedPage
    .getByRole('heading', { name: 'Neuen Planabschnitt anlegen', exact: true })
    .locator('..')
    .locator('..')
  const sekTwoTopicCheckbox = sekTwoForm.getByTestId('course-plan-topic-picker')
    .locator(`[data-topic-goal-id="${sekTwoScopeGoalId}"]`).getByRole('checkbox').first()
  assert(await sekTwoTopicCheckbox.isEnabled(), 'Sek II remains selectable after the authoritative baseline is loaded')
  await sekTwoTopicCheckbox.check()
  assert(
    (await sekTwoForm.getByTestId('course-plan-learning-topic').textContent())?.includes('4 von 4 Zielen bei Planerstellung offen') === true,
    'the synthetic Sek-II option retains the cross-phase Q4 target from the authoritative baseline',
  )
  await sekTwoForm.getByLabel('Von', { exact: true }).fill(addDays(personalizedBlockEnd, 1))
  await sekTwoForm.getByLabel('Bis einschließlich', { exact: true }).fill(addDays(personalizedBlockEnd, 5))
  await sekTwoForm.getByRole('button', { name: 'Abschnitt speichern', exact: true }).click()
  await personalizedPage.getByRole('heading', { name: 'Sekundarstufe II (GK + LK)', exact: true }).waitFor()

  const persistedPersonalizedPlan = await personalizedPage.evaluate(({ storageKey, coursePlanId }) => {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return null
    const store = JSON.parse(raw) as {
      plansByClassId?: Record<string, {
        planningBaseline?: { source?: string; scopeAtomicGoalIds?: string[]; focusGoalIds?: string[] }
        blocks?: Array<{ goalId?: string }>
      }>
    }
    return store.plansByClassId?.[coursePlanId] ?? null
  }, {
    storageKey: 'skillpilot_teacher_course_plans_v1',
    coursePlanId: personalizedCoursePlanId,
  })
  assert(
    persistedPersonalizedPlan?.planningBaseline?.source === 'learner-planning-landscape-v1',
    'the course plan persists the focus-independent landscape baseline',
  )
  assert(
    persistedPersonalizedPlan?.planningBaseline?.scopeAtomicGoalIds?.length === 263,
    'the persisted baseline contains both personalized stages',
  )
  assert(
    !('focusGoalIds' in (persistedPersonalizedPlan?.planningBaseline ?? {})),
    'the v2 baseline persists no Level-3 focus identifiers',
  )
  assert(
    persistedPersonalizedPlan?.blocks?.some(({ goalId }) => goalId === sekTwoScopeGoalId) === true,
    'the newly selected synthetic Sek-II block is saved locally',
  )

  await openPlanActions(personalizedPage)
  const publishButton = personalizedPage.getByRole('button', {
    name: 'Nur dieses Fach aktualisieren',
    exact: true,
  })
  assert(await publishButton.count() === 1, 'a linked learner and subject expose the explicit cockpit publication action')
  assert(!(await publishButton.isDisabled()), 'a calculable learning plan with atomic goals enables publication')
  await openPlanName(personalizedPage)
  const planLabelInput = personalizedPage.getByLabel('Schuljahr / Planbezeichnung', { exact: true })
  await planLabelInput.fill('Noch nicht gespeichert')
  assert(await publishButton.isDisabled(), 'publication is disabled while the plan label draft is unsaved')
  assert(
    await personalizedPage.getByText('Speichere oder verwirf zuerst die noch offenen Änderungen.', { exact: true }).count() === 1,
    'the disabled publication action explains the unsaved draft',
  )
  assert(
    await personalizedPage.getByTestId('course-plan-save-status').getByText('Nicht gespeicherte Änderungen', { exact: true }).count() === 1,
    'the plan status exposes the unsaved label draft',
  )
  const storedPlanBeforePreview = await personalizedPage.evaluate(() => localStorage.getItem('skillpilot_teacher_course_plans_v1'))
  const previewsBeforeUnsavedNavigation = learnerPlanPreviewBodies.length
  await closePlanActions(personalizedPage)
  await personalizedPage.getByRole('navigation', { name: 'Planungsbereiche', exact: true }).getByRole('button', { name: 'Schülervorschau', exact: true }).click()
  await personalizedPage.getByText('Speichere oder verwirf zuerst die Änderungen im Fachplan. Die Vorschau darf keine ungespeicherten Änderungen übergehen.', { exact: true }).waitFor()
  assert(learnerPlanPreviewBodies.length === previewsBeforeUnsavedNavigation, 'an unsaved draft blocks preview calculation instead of silently previewing a different plan')
  assert(await personalizedPage.getByTestId('trainer-learning-plan-preview-summary').count() === 0, 'an unsaved draft displays no stale daily totals')
  await personalizedPage.getByRole('button', { name: 'Lernfortschritt', exact: true }).click()
  await personalizedPage.getByRole('button', { name: 'Plan bearbeiten', exact: true }).click()
  await openPlanName(personalizedPage)
  assert(await planLabelInput.inputValue() === 'Noch nicht gespeichert', 'a linked learner plan preserves the unsaved label across both other views')
  assertJsonEqual(await personalizedPage.evaluate(() => localStorage.getItem('skillpilot_teacher_course_plans_v1')), storedPlanBeforePreview, 'preview and learner-progress navigation do not silently persist a draft')
  await planLabelInput.fill('2026/27')
  await personalizedPage.getByRole('navigation', { name: 'Planungsbereiche', exact: true }).getByRole('button', { name: 'Schülervorschau', exact: true }).click()
  const learnerPreview = personalizedPage.getByTestId('trainer-learning-plan-preview')
  assertJsonEqual(await learnerPreview.getByTestId('trainer-learning-plan-status').textContent(),
    'Mathematik: Tagesziel 2 von 6 · im Plan', 'preview renders the authoritative backend text without local balances')
  assert(await learnerPreview.getByRole('region', { name: 'Planvorschau', exact: true }).locator('tbody tr').count() === 6, 'today is displayed once, followed by the remaining six days')
  assert(learnerPlanPreviewBodies.length > previewsBeforeUnsavedNavigation, 'restoring the saved draft enables the read-only calculation')
  assert(learnerPlanWrites.length === 0 && unexpectedLearnerWrites.length === 0, 'opening and reading a preview never activates plans, changes focus, or records mastery')
  assertJsonEqual(await personalizedPage.evaluate(() => localStorage.getItem('skillpilot_teacher_course_plans_v1')), storedPlanBeforePreview, 'the successful preview does not modify the local teacher plan')
  await personalizedPage.getByRole('button', { name: 'Plan bearbeiten', exact: true }).click()
  if (process.env.SKILLPILOT_COURSE_PLAN_SCREENSHOT_LINKED_PREFIX) {
    await captureLinkedPlanningScreenshots(personalizedPage, process.env.SKILLPILOT_COURSE_PLAN_SCREENSHOT_LINKED_PREFIX)
  }
  await openPlanActions(personalizedPage)
  await openPlanName(personalizedPage)
  assert(!(await publishButton.isDisabled()), 'restoring the persisted label re-enables publication')
  await publishButton.click()
  const publicationConfirmation = personalizedPage.getByTestId('course-plan-publication-confirmation')
  await publicationConfirmation.getByRole('heading', {
    name: 'Plan als unabhängige Kopie bereitstellen?',
    exact: true,
  }).waitFor()
  assert(
    await publicationConfirmation.getByText(/Spätere Planänderungen werden nicht automatisch synchronisiert/u).count() === 1,
    'the confirmation explains that teacher and learner plans remain independent',
  )
  assert(
    await publicationConfirmation.getByText(`Im Cockpit besteht bereits ein Fachplan (Revision ${existingLearnerPlanRevision}). Beim Bestätigen wird er durch eine neue Revision ersetzt.`, { exact: true }).count() === 1,
    'the confirmation names the exact learner-plan revision that will be replaced',
  )
  assert(
    await publicationConfirmation.getByText(/57 Lernziele werden geprüft/u).count() === 1,
    'the confirmation limits publication to the immutable open-goal planning baseline',
  )
  assert(learnerPlanWrites.length === 0, 'opening the confirmation performs no write')
  await planLabelInput.fill('Während der Bestätigung geändert')
  await publicationConfirmation.waitFor({ state: 'detached' })
  assert(learnerPlanWrites.length === 0, 'editing after inspection invalidates the confirmation without writing')
  assert(
    await personalizedPage.getByText('Der Plan wurde während des Ladens geändert. Bitte speichere den Abschnitt erneut.', { exact: true }).count() === 1,
    'an invalidated confirmation explains that the plan must be checked again',
  )
  await planLabelInput.fill('2026/27')
  await openPlanActions(personalizedPage)
  await publishButton.click()
  await personalizedPage.getByTestId('course-plan-publication-confirmation').waitFor()
  await publicationConfirmation.getByRole('button', { name: 'Fachplan ersetzen', exact: true }).click()
  await personalizedPage.getByTestId('trainer-course-plan-view').getByRole('status').filter({
    hasText: `Als unabhängige Kopie im Cockpit bereitgestellt · Revision ${existingLearnerPlanRevision + 1}`,
  }).waitFor()
  assert(learnerPlanWrites.length === 1, 'explicit confirmation performs exactly one learner-plan write')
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
  assert(learnerPlanWrite.expectedRevision === existingLearnerPlanRevision, 'the PUT guards the revision read before confirmation')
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
  await personalizedPage.getByTestId('trainer-course-plan-view').waitFor({ state: 'detached' })
  await personalizedPage.getByTestId('trainer-competence-tree-panel').waitFor()
  const historicalPlan = await personalizedPage.evaluate((coursePlanId) => {
    const key = 'skillpilot_teacher_course_plans_v1'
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
  }, personalizedCoursePlanId)
  await personalizedPage.getByTestId('trainer-plan-tab').click()
  const sharedPlanning = personalizedPage.getByTestId('trainer-learning-plan-activation')
  await sharedPlanning.getByRole('button', { name: 'Fachplan bearbeiten: Mathematik', exact: true })
    .getByText('Aktiv für den Schüler', { exact: true }).waitFor().catch(async (error) => {
      console.error('Reopened course-plan activation state:', {
        url: personalizedPage.url(),
        panel: await sharedPlanning.innerText().catch(() => 'Activation panel missing'),
        browserErrors: personalizedBrowserErrors,
      })
      throw error
    })
  assert(await sharedPlanning.getByText('Unvollständig', { exact: true }).count() === 0,
    'an unrelated retired baseline atom does not demand reactivation of a current subject plan')
  await personalizedPage.getByRole('button', { name: 'Lernfortschritt', exact: true }).click()
  await personalizedPage.getByTestId('course-plan-learner-progress')
    .getByText('206 von 263 Lernzielen abgeschlossen', { exact: true }).waitFor()
  assert(await personalizedPage.getByText('Plan kann nicht ausgewertet werden', { exact: true }).count() === 0,
    'historical atoms outside the current plan do not invalidate its calculation')
  const readPersonalizedPlan = () => personalizedPage.evaluate((coursePlanId) => {
    const store = JSON.parse(localStorage.getItem('skillpilot_teacher_course_plans_v1')!) as {
      plansByClassId: Record<string, TeacherCoursePlan>
    }
    return store.plansByClassId[coursePlanId]!
  }, personalizedCoursePlanId)
  assertJsonEqual(await readPersonalizedPlan(), historicalPlan,
    'reading the repaired plan does not rewrite the baseline, revisions, blocks, or history')
  await personalizedPage.getByRole('button', { name: 'Plan bearbeiten', exact: true }).click()
  const sekTwoBlock = personalizedPage.getByTestId('course-plan-block').filter({
    has: personalizedPage.getByRole('heading', { name: 'Sekundarstufe II (GK + LK)', exact: true }),
  })
  await sekTwoBlock.getByRole('button', { name: 'Bearbeiten', exact: true }).click()
  const reopenedForm = personalizedPage.getByRole('heading', { name: 'Planabschnitt bearbeiten', exact: true })
    .locator('..').locator('..')
  const reopenedTopic = reopenedForm.getByTestId('course-plan-learning-topic')
  assert((await reopenedTopic.getByRole('listitem').allTextContents()).join('|') === 'Sekundarstufe II (GK + LK)',
    'editing preserves the existing synthetic Sek-II cluster reference')
  assert((await reopenedTopic.textContent())?.includes('4 von 4 Zielen bei Planerstellung offen'),
    'the selected cluster remains visibly plannable after the curriculum update')
  await reopenedForm.getByRole('button', { name: 'Abschnitt speichern', exact: true }).click()
  await reopenedForm.waitFor({ state: 'detached' })
  const resavedPlan = await readPersonalizedPlan()
  assert(resavedPlan.revision === historicalPlan.revision + 1, 'explicit section saving succeeds in one local revision')
  assertJsonEqual(resavedPlan.blocks, historicalPlan.blocks, 'resaving keeps the existing clusters and dates')
  assertJsonEqual(resavedPlan.planningBaseline, historicalPlan.planningBaseline, 'resaving retains the historical planning capture')
  assert(learnerPlanWrites.length === 1, 'reading and locally resaving after an update never republishes the learner plan')
  await personalizedPage.getByRole('button', { name: 'Klausur planen', exact: true }).click()
  const projectedExamForm = personalizedPage.getByRole('heading', { name: 'Neuen Planabschnitt anlegen', exact: true })
    .locator('..').locator('..')
  const projectedPicker = projectedExamForm.getByTestId('course-plan-topic-picker')
  await projectedPicker.getByRole('searchbox', { name: 'Themen durchsuchen', exact: true }).fill('Sekundarstufe II')
  await projectedPicker.getByRole('checkbox', { name: 'Sekundarstufe II (GK + LK) auswählen', exact: true }).check()
  await projectedExamForm.getByLabel(/^Bezeichnung/u).fill('Klausur im ausgewählten Kurs')
  await projectedExamForm.getByRole('button', { name: 'Abschnitt speichern', exact: true }).click()
  await projectedExamForm.waitFor({ state: 'detached' })
  const savedExam = (await readPersonalizedPlan()).blocks.find((block) => block.title === 'Klausur im ausgewählten Kurs')
  assert(savedExam?.kind === 'milestone' && Boolean(savedExam.goalIds?.length),
    'the personal curriculum exam stores selected topic roots')
  assert(savedExam.goalIds?.every((id) => !id.startsWith('composition:') && id !== prerequisiteOnlyGoalId),
    'synthetic program containers become canonical roots and prerequisite-only goals stay excluded')
  assert(learnerPlanWrites.length === 1, 'saving exam topics locally does not publish a learner plan')

  // A device without a draft shows the plan the learner already has, and changing the plan starts
  // from that plan instead of from an empty one beside it.
  const forgetDeviceDraft = async () => {
    await personalizedPage.getByTestId('trainer-goals-tab').click()
    await personalizedPage.getByTestId('trainer-course-plan-view').waitFor({ state: 'detached' })
    await personalizedPage.evaluate((coursePlanId) => {
      const key = 'skillpilot_teacher_course_plans_v1'
      const store = JSON.parse(localStorage.getItem(key)!) as { plansByClassId: Record<string, unknown> }
      delete store.plansByClassId[coursePlanId]
      localStorage.setItem(key, JSON.stringify(store))
    }, personalizedCoursePlanId)
    await personalizedPage.getByTestId('trainer-plan-tab').click()
  }
  const deviceDraft = () => personalizedPage.evaluate((coursePlanId) => {
    const store = JSON.parse(localStorage.getItem('skillpilot_teacher_course_plans_v1')!) as {
      plansByClassId: Record<string, TeacherCoursePlan | undefined>
    }
    return store.plansByClassId[coursePlanId] ?? null
  }, personalizedCoursePlanId)
  const storedLearnerPlan = currentServerPlan as { planLabel: string; blocks: Array<{ id: string }> } | null
  assert(storedLearnerPlan && storedLearnerPlan.blocks.length === 2, 'the learner has the plan published above')
  await forgetDeviceDraft()
  const storedPlanCard = personalizedPage.getByTestId('course-plan-stored-plan')
  await storedPlanCard.waitFor()
  assert(await personalizedPage.getByTestId('course-plan-empty-state').count() === 0,
    'a learner who has a plan is not offered a first plan section')
  assertJsonEqual(
    await storedPlanCard.getByTestId('course-plan-stored-block').locator('p.font-semibold').allTextContents(),
    ['Sek I', 'Sekundarstufe II (GK + LK)'],
    'the stored sections are shown in their order',
  )
  assert(await deviceDraft() === null, 'showing the learner plan writes no draft')
  await personalizedPage.getByRole('button', { name: 'Abschnitt hinzufügen', exact: true }).click()
  const addToStoredForm = personalizedPage.getByRole('heading', { name: 'Neuen Planabschnitt anlegen', exact: true })
    .locator('..').locator('..')
  await addToStoredForm.waitFor()
  const takenOverDraft = await deviceDraft()
  assertJsonEqual(takenOverDraft?.blocks.map(({ id }) => id), storedLearnerPlan.blocks.map(({ id }) => id),
    'a new section is added to the plan the learner has')
  assert(takenOverDraft?.schoolYearLabel === storedLearnerPlan.planLabel, 'the plan keeps its name')
  await addToStoredForm.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await sharedPlanning.getByRole('button', { name: 'Fachplan bearbeiten: Mathematik', exact: true })
    .getByText('Aktiv für den Schüler', { exact: true }).waitFor()
  assert(await personalizedPage.getByTestId('course-plan-block').count() === 2,
    'the taken-over plan is the plan being edited')

  await forgetDeviceDraft()
  await storedPlanCard.getByRole('button', { name: 'Diesen Plan bearbeiten', exact: true }).click()
  await personalizedPage.getByTestId('course-plan-block').first().waitFor()
  assertJsonEqual((await deviceDraft())?.blocks, takenOverDraft?.blocks, 'the explicit action takes the same plan over')
  await sharedPlanning.getByRole('button', { name: 'Fachplan bearbeiten: Mathematik', exact: true })
    .getByText('Aktiv für den Schüler', { exact: true }).waitFor()
  assert(await sharedPlanning.getByText(/noch nicht übernommen|Nicht mehr aktuell/u).count() === 0,
    'an unchanged taken-over plan is the plan that is active for the learner')
  assert(learnerPlanWrites.length === 1, 'taking the learner plan over as a draft writes nothing for the learner')

  // The reported case: the teacher takes every section out of the draft. That changes nothing for
  // the learner, so the plan the learner still has is shown again, and one confirmed step removes it.
  const draftBlocks = personalizedPage.getByTestId('course-plan-block')
  for (let remaining = await draftBlocks.count(); remaining > 0; remaining -= 1) {
    await draftBlocks.first().getByRole('button', { name: 'Entfernen', exact: true }).click()
    await draftBlocks.first().getByRole('button', { name: 'Wirklich entfernen', exact: true }).click()
    await personalizedPage.waitForFunction(
      (expected) => document.querySelectorAll('[data-testid="course-plan-block"]').length === expected,
      remaining - 1,
    )
  }
  await storedPlanCard.waitFor()
  assert((await deviceDraft())?.blocks.length === 0, 'the draft of this device holds no section any more')
  assert(learnerPlanRemovals.length === 0, 'taking the sections out of the draft removes nothing for the learner')
  await sharedPlanning.getByRole('button', { name: 'Fachplan bearbeiten: Mathematik', exact: true })
    .getByText('Aktiv für den Schüler', { exact: true }).waitFor()
  const removeFromLearner = storedPlanCard.getByRole('button', { name: 'Beim Schüler entfernen', exact: true })
  await removeFromLearner.click()
  const removalQuestion = personalizedPage.getByTestId('course-plan-stored-plan-remove')
  await removalQuestion.getByText('Plan beim Schüler entfernen?', { exact: true }).waitFor()
  await removalQuestion.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await removalQuestion.waitFor({ state: 'detached' })
  assert(learnerPlanRemovals.length === 0, 'the question alone removes nothing')
  await removeFromLearner.click()
  await removalQuestion.getByRole('button', { name: 'Ja, Plan entfernen', exact: true }).click()
  await storedPlanCard.waitFor({ state: 'detached' })
  assertJsonEqual(learnerPlanRemovals, [{
    landscapeId,
    expectedRevision: String((currentServerPlan as { revision: number } | null)?.revision),
  }], 'the plan of this subject is removed for the learner at the revision that was shown')
  await personalizedPage.getByTestId('course-plan-empty-state').waitFor()
  await sharedPlanning.getByRole('button', { name: 'Fachplan bearbeiten: Mathematik', exact: true })
    .getByText('Noch kein Plan', { exact: true }).waitFor()
  assert(learnerPlanWrites.length === 1, 'removing the plan sends no other plan to the learner')
  assert(
    personalizedBrowserErrors.length === 0,
    `focus-independent course-plan browser errors:\n${personalizedBrowserErrors.join('\n')}`,
  )
  assertJsonEqual(unexpectedLearnerWrites, [], 'planning UI navigation never invokes unrelated learner writes')
  await personalizedContext.close()
  await verifyExamPreparationUi(browser, server.baseUrl)
  await verifyExamPreparationUi(browser, server.baseUrl, { includeAdditional: false })
  await verifyExamPreparationUi(browser, server.baseUrl, { includeAdditional: false, exhaustHistory: true })
  await verifyExamPreparationUi(browser, server.baseUrl, { includeAdditional: false, milestoneOnly: true })
  console.log('Trainer course-plan UI regression test passed.')
} finally {
  await browser?.close()
  await server.close()
}
