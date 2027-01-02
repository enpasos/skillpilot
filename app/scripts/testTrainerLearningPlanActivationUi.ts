import { learnerPlanStatus } from './fixtures/learnerPlanStatus'
import { fileURLToPath } from 'node:url'

import { chromium, type Browser, type Locator, type Route } from 'playwright'
import tailwindcss from '@tailwindcss/vite'

import { startViteTestServer } from './viteTestServer'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const learnerId = '77777777-2222-4333-8444-555555555555'
const mathLandscapeId = 'trainer-activation-math'
const physicsLandscapeId = 'trainer-activation-physics'
const mathGoalId = 'trainer-activation-math-goal'
const physicsGoalId = 'trainer-activation-physics-goal'

const berlinDateKey = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Berlin',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${value.year}-${value.month}-${value.day}`
}

const planDetail = ({
  landscapeId,
  goalId,
  revision,
  active,
}: {
  landscapeId: string
  goalId: string
  revision: number
  active: boolean
}) => {
  const asOf = berlinDateKey()
  const subject = landscapeId === mathLandscapeId ? 'Mathe' : 'Physik'
  const goalTitle = landscapeId === mathLandscapeId ? 'Mathematik Ziel' : 'Physik Ziel'
  const blockId = `${landscapeId}-block`
  return {
    planId: `plan-${landscapeId}`,
    revision,
    landscapeId,
    planLabel: `${subject}-Plan`,
    stale: false,
    period: { startDate: asOf, endDate: asOf },
    currentBlock: {
      blockId,
      kind: 'learning',
      title: goalTitle,
      goalId,
      startDate: asOf,
      endDate: asOf,
    },
    nextMilestone: null,
    buffer: { totalWorkdays: 0, remainingWorkdays: 0 },
    nextEligibleGoal: active ? null : { goalId },
    continueReason: active ? 'active-goal-in-progress' : null,
    canContinue: !active,
    blocks: [{
      id: blockId,
      kind: 'learning',
      goalId,
      title: goalTitle,
      startDate: asOf,
      endDate: asOf,
      atomicGoalIds: [goalId],
    }],
  }
}

const appRoot = fileURLToPath(new URL('../', import.meta.url))
const server = await startViteTestServer(
  appRoot,
  'scripts/fixtures/trainerLearningPlanActivationUi.html',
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
  const page = await context.newPage()
  const browserErrors: string[] = []
  page.on('pageerror', (pageError) => browserErrors.push(pageError.message))
  const activationBodies: unknown[] = []
  const previewBodies: unknown[] = []
  const planReadTimes: number[] = []
  let followLearningPlans = true
  let failNextPreview = false
  let refusePreviewWithPhysics = false
  let refuseNextPreviewWithoutOpenGoals = false
  let pendingPlans: Promise<void> | null = null
  let pendingPreview: Promise<void> | null = null
  let pendingActivation: Promise<void> | null = null
  let failNextActivation = false
  let failNextActivationWithScheduleConflict = false
  let returnIncoherentActivation = false
  let failPhysicsRead = false
  const serverPlans = new Map<string, ReturnType<typeof planDetail> | null>([
    [mathLandscapeId, planDetail({
      landscapeId: mathLandscapeId,
      goalId: mathGoalId,
      revision: 3,
      active: false,
    })],
    [physicsLandscapeId, null],
  ])
  const originalMathPlan = serverPlans.get(mathLandscapeId)!
  serverPlans.set(mathLandscapeId, {
    ...originalMathPlan,
    blocks: originalMathPlan.blocks.map((block) => ({ ...block, title: 'Früherer Curriculumtitel' })),
  })

  const fulfillPlan = async (route: Route, landscapeId: string) => {
    const plan = serverPlans.get(landscapeId)
    if (!plan) {
      await route.fulfill({ status: 404, body: '' })
      return
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(plan),
    })
  }

  await page.route('**/api/ui/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (request.method() === 'GET' && url.pathname === `/api/ui/learners/${learnerId}/learning-plans`) {
      planReadTimes.push(Date.now())
      if (pendingPlans) await pendingPlans
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
        asOf: berlinDateKey(), followLearningPlans,
        status: learnerPlanStatus(berlinDateKey(), [...serverPlans.keys()], { followLearningPlans }),
        plans: [...serverPlans.values()].filter(Boolean),
      }) })
      return
    }
    if (request.method() === 'POST' && url.pathname === `/api/ui/learners/${learnerId}/learning-plans/preview`) {
      const body = request.postDataJSON() as { asOf: string; plans: Array<{ landscapeId: string }> }
      previewBodies.push(body)
      if (pendingPreview) await pendingPreview
      if (failNextPreview) {
        failNextPreview = false
        await route.fulfill({ status: 503, body: 'preview unavailable' })
        return
      }
      if (refuseNextPreviewWithoutOpenGoals) {
        refuseNextPreviewWithoutOpenGoals = false
        // The server names this refusal by code; its error bodies carry no message text.
        await route.fulfill({
          status: 409,
          contentType: 'application/json',
          body: JSON.stringify({ errorCode: 'LEARNING_PLAN_NO_OPEN_GOALS' }),
        })
        return
      }
      if (refusePreviewWithPhysics && body.plans.some(({ landscapeId }) => landscapeId === physicsLandscapeId)) {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Learning-plan block focus is not a subject-local ancestor of its atomic goals' }),
        })
        return
      }
      const days = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(`${body.asOf}T00:00:00Z`)
        date.setUTCDate(date.getUTCDate() + index)
        const day = date.toISOString().slice(0, 10)
        return { date: day, status: learnerPlanStatus(day, body.plans.map(({ landscapeId }) => landscapeId), {
          statusText: 'Mathematik: Tagesziel 0 von 1 · im Plan\nPhysik: Tagesziel 0 von 1 · im Plan',
        }) }

      })
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ asOf: body.asOf, days }) })
      return
    }
    if (
      request.method() === 'GET'
      && url.pathname === `/api/ui/learners/${learnerId}/learning-plans/by-landscape`
    ) {
      if (failPhysicsRead && url.searchParams.get('landscapeId') === physicsLandscapeId) {
        await route.fulfill({ status: 503, body: 'temporarily unavailable' })
        return
      }
      await fulfillPlan(route, url.searchParams.get('landscapeId') ?? '')
      return
    }
    if (
      request.method() === 'POST'
      && url.pathname === `/api/ui/learners/${learnerId}/learning-plans/activate`
    ) {
      const activationRequest = request.postDataJSON() as { plans: Array<{ landscapeId: string }> }
      activationBodies.push(activationRequest)
      const requestedLandscapeIds = new Set(activationRequest.plans.map(({ landscapeId }) => landscapeId))
      if (pendingActivation) await pendingActivation
      if (failNextActivationWithScheduleConflict) {
        failNextActivationWithScheduleConflict = false
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({
            errorCode: 'LEARNING_PLAN_PREREQUISITE_SCHEDULE_CONFLICT',
          }),
        })
        return
      }
      if (failNextActivation) {
        failNextActivation = false
        await route.fulfill({ status: 409, body: 'atomic activation rejected' })
        return
      }
      const mathPlan = planDetail({
        landscapeId: mathLandscapeId,
        goalId: mathGoalId,
        revision: 4,
        active: true,
      })
      const physicsPlan = planDetail({
        landscapeId: physicsLandscapeId,
        goalId: physicsGoalId,
        revision: 1,
        active: false,
      })
      const savedPlans = [mathPlan, physicsPlan].filter(({ landscapeId }) => requestedLandscapeIds.has(landscapeId))
      savedPlans.forEach((plan) => serverPlans.set(plan.landscapeId, plan))
      followLearningPlans = true
      const activeGoalId = returnIncoherentActivation
        ? 'goal-not-contained-in-selected-plan'
        : mathGoalId
      returnIncoherentActivation = false
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          asOf: berlinDateKey(),
          followLearningPlans: true,
          plans: savedPlans,
          selectedPlanId: mathPlan.planId,
          selectedLandscapeId: mathLandscapeId,
          focusGoalId: mathGoalId,
          activeGoalId,
          state: {},
        }),
      })
      return
    }
    await route.fulfill({ status: 404, body: '' })
  })

  await page.goto(`${server.baseUrl}/scripts/fixtures/trainerLearningPlanActivationUi.html`)
  const subjectOverview = page.getByRole('list', { name: 'Gemeinsame Lernplanung', exact: true })
  // While the panel asks the server again, its last answer stays in sight. This waits for the new one.
  const afterCheck = async (change: () => Promise<void>) => {
    const read = page.waitForResponse((response) => new URL(response.url()).pathname.endsWith('/learning-plans'))
    await change()
    await read
    await subjectOverview.and(page.locator('[aria-busy="false"]')).waitFor()
  }
  const hasFocus = (locator: Locator) => locator.evaluate((element) => element === document.activeElement)
  const checkAgain = async () => {
    const button = page.getByRole('button', { name: 'Erneut prüfen', exact: true })
    await afterCheck(() => button.click())
    assert(await hasFocus(button), 'the keyboard stays on the button while the server is asked')
  }
  try {
    await page.getByRole('heading', { name: 'Alle Fächer gemeinsam', exact: true }).waitFor()
  } catch (waitError) {
    const body = (await page.locator('body').textContent() ?? '').replace(/\s+/gu, ' ').trim()
    throw new Error(`${waitError instanceof Error ? waitError.message : String(waitError)}; body=${body.slice(0, 2_000)}; errors=${JSON.stringify(browserErrors)}`)
  }
  try {
    await subjectOverview.getByText('Aktiv für Alex', { exact: true }).waitFor()
  } catch (waitError) {
    const body = (await page.locator('body').textContent() ?? '').replace(/\s+/gu, ' ').trim()
    throw new Error(`${waitError instanceof Error ? waitError.message : String(waitError)}; body=${body.slice(0, 3_000)}; errors=${JSON.stringify(browserErrors)}`)
  }
  assert(
    await subjectOverview.getByText('Aktiv für Alex', { exact: true }).count() === 1,
    'Mathematics stays current after a curriculum fallback-title change without a teacher plan edit',
  )
  assert(await page.getByRole('button', { name: 'Fachplan bearbeiten: Mathematik', exact: true }).evaluate((button) =>
    button.getAttribute('aria-describedby')?.split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' ').trim()) === 'Aktiv für Alex',
    'a screen reader says the state of each subject with its button')
  assert(
    await page.getByText('Bereit zur Aktivierung', { exact: true }).count() === 1,
    'the unpublished Physics copy is clearly shown as ready',
  )

  // The same section holds other learning goals today than the plan stored for the learner
  // (the curriculum grew since it was applied): the panel says what applying will do.
  const unchangedMathPlan = serverPlans.get(mathLandscapeId)!
  serverPlans.set(mathLandscapeId, {
    ...unchangedMathPlan,
    blocks: unchangedMathPlan.blocks.map((block) => ({
      ...block,
      atomicGoalIds: [...block.atomicGoalIds, 'trainer-activation-former-math-goal'],
    })),
  })
  await checkAgain()
  await subjectOverview.getByText('Nicht mehr aktuell – neu übernehmen', { exact: true }).waitFor()
  await page.getByText(/^Mathematik: Der Entwurf umfasst heute andere Lernziele als der Plan, der für Alex gilt\./u).waitFor()
  assert(await page.getByRole('alert').count() === 0, 'changed learning goals under an unchanged section are no failed check')
  serverPlans.set(mathLandscapeId, unchangedMathPlan)
  await checkAgain()
  await subjectOverview.getByText('Aktiv für Alex', { exact: true }).waitFor()

  const activateButton = page.getByRole('button', {
    name: /^(Für Alex aktivieren|Änderungen übernehmen)$/u,
    exact: true,
  })
  // Sections are often planned one after the other: the panel asks the server again once, 0.6 s after the last of them.
  // Until the answer is there, its subjects stay in sight and nothing can be handed over.
  assert(await activateButton.isEnabled(), 'the unpublished Physics copy can be handed over')
  let releasePlans: (() => void) | undefined
  pendingPlans = new Promise<void>((resolve) => { releasePlans = resolve })
  const readsBeforeChanges = planReadTimes.length
  const askedAgain = page.waitForRequest((request) => new URL(request.url()).pathname.endsWith('/learning-plans'))
  const lastChangeAt = await page.getByRole('button', { name: 'Abschnitt gespeichert', exact: true }).evaluate(async (button) => {
    let changedAt = 0
    for (let change = 0; change < 3; change += 1) {
      await new Promise((resolve) => setTimeout(resolve, 100))
      changedAt = Date.now()
      ;(button as HTMLButtonElement).click()
    }
    return changedAt
  })
  await askedAgain
  assert(await subjectOverview.count() === 1 && await subjectOverview.getAttribute('aria-busy') === 'true'
    && await subjectOverview.getByRole('listitem').count() === 2, 'the subjects stay in sight while the server is asked again')
  assert(await activateButton.isDisabled(), 'the previous answer hands nothing over')
  pendingPlans = null
  releasePlans?.()
  await subjectOverview.and(page.locator('[aria-busy="false"]')).waitFor()
  assert(planReadTimes.length === readsBeforeChanges + 1, `several quick changes ask the server once; got ${planReadTimes.length - readsBeforeChanges}`)
  assert(planReadTimes[readsBeforeChanges] - lastChangeAt >= 600, 'the server is asked only after a pause behind the last change')
  assert(await activateButton.isEnabled(), 'the new answer can be handed over')

  assert(previewBodies.length === 0, 'opening the planning page does not calculate a preview or write data')
  const previewButton = page.getByRole('button', { name: 'Vorschau', exact: true })
  await previewButton.click()
  const previewPanel = page.getByTestId('trainer-learning-plan-preview')
  await previewPanel.getByTestId('trainer-learning-plan-preview-summary').waitFor()
  assert(await previewPanel.getByRole('table').locator('tbody tr').count() === 6, 'today is displayed once, followed by the remaining six days')
  await previewPanel.getByRole('heading', { name: 'Ausblick für die nächsten 7 Tage', exact: true }).waitFor()
  assert((await previewPanel.getByTestId('trainer-learning-plan-status').textContent())?.includes('Mathematik: Tagesziel 0 von 1 · im Plan'), 'preview renders the backend statement verbatim')
  await previewPanel.getByText(/Auch für die kommenden Tage zählt der heutige Lernstand\./u).waitFor()
  assert(await page.getByText(/Tagesanforderungen aller aktiven Fächer zählen zusammen|im Chat automatisch geführt/u).count() === 0, 'planning neither combines subject balances nor promises unobserved automatic host behaviour')
  assert(await previewPanel.getByText('Offen aus früheren Tagen', { exact: true }).count() === 0, 'residual quota backlog is not presented as a count of past-date goal IDs')
  assert(activationBodies.length === 0, 'the learner preview never activates the draft')
  assert(previewBodies.length === 1, 'the preview uses one read-only backend projection')
  if (process.env.SKILLPILOT_ISSUE48_SCREENSHOTS) {
    await page.screenshot({ path: fileURLToPath(new URL('../../tmp/issue48/planning-preview.png', import.meta.url)), fullPage: true })
  }
  assert(await previewButton.getAttribute('aria-pressed') === 'true', 'the button says that the preview is open')
  await previewButton.click()
  await previewPanel.waitFor({ state: 'detached' })
  await activateButton.click()
  const confirmation = page.getByTestId('trainer-learning-plan-activation-confirmation')
  await confirmation.waitFor()
  assert(await confirmation.count() === 1, 'one shared confirmation is rendered')
  assert(await confirmation.getByRole('heading', { name: 'Diese Planung für Alex übernehmen?', exact: true })
    .evaluate((heading) => heading === document.activeElement), 'the confirmation names the learner and gets the focus')
  assert(previewBodies.length === 2, 'confirmation requires a fresh server preview')
  assert((await confirmation.getByTestId('trainer-learning-plan-status').textContent())?.includes('Mathematik:'), 'confirmation includes Mathematics')
  assert((await confirmation.getByTestId('trainer-learning-plan-status').textContent())?.includes('Physik:'), 'confirmation includes Physics')

  await page.getByRole('button', { name: 'Entwurf ändern', exact: true }).click()
  await page.getByRole('alert').filter({ hasText: 'Ein Plan hat sich inzwischen geändert.' }).waitFor()
  assert(await confirmation.count() === 0, 'an unsaved draft invalidates the complete confirmation')
  assert(activationBodies.length === 0, 'confirmation invalidation does not send an activation request')
  await page.getByRole('button', { name: 'Entwurf speichern', exact: true }).click()

  let releasePreview: (() => void) | undefined
  pendingPreview = new Promise<void>((resolve) => { releasePreview = resolve })
  const previewStarted = page.waitForRequest((request) => new URL(request.url()).pathname.endsWith('/learning-plans/preview'))
  await activateButton.click()
  await previewStarted
  assert(await page.getByRole('button', { name: 'Planung wird geprüft …', exact: true }).isDisabled(),
    'while the server calculates, the button says so and cannot be pressed again')
  assert(await page.getByText(/Bei einem großen Plan kann das einige Minuten dauern\./u)
    .evaluate((note) => note.getAnimations()[0]?.effect?.getTiming().delay) === 3_000, 'only a long calculation is explained')
  await page.getByRole('button', { name: 'Entwurf ändern', exact: true }).click()
  pendingPreview = null
  releasePreview?.()
  await page.getByRole('alert').filter({ hasText: 'Ein Plan hat sich inzwischen geändert.' }).waitFor()
  assert(await confirmation.count() === 0 && activationBodies.length === 0,
    'unsaved changes during an in-flight preview cannot produce a stale confirmation or activation')
  await page.getByRole('button', { name: 'Entwurf speichern', exact: true }).click()

  await activateButton.click()
  await confirmation.waitFor()
  const confirmButton = confirmation.getByRole('button', { name: 'Planung jetzt übernehmen', exact: true })
  await confirmButton.evaluate((button) => {
    ;(button as HTMLButtonElement).click()
    ;(button as HTMLButtonElement).click()
  })

  await page.getByText('Die Pläne für 2 Fächer gelten jetzt für Alex. Das nächste Lernziel ist ausgewählt.', { exact: true }).waitFor()
  assert(activationBodies.length === 1, `the synchronous guard turns a double click into exactly one activation request; got ${activationBodies.length}`)
  const activationBody = activationBodies[0] as {
    asOf?: string
    plans?: Array<{ landscapeId: string; expectedRevision: number; planLabel: string; blocks: unknown[] }>
  }
  assert(activationBody.asOf === berlinDateKey(), 'activation is bound to the current Europe/Berlin day')
  assert(activationBody.plans?.length === 2, 'both subject plans are sent in the same request')
  assert(
    JSON.stringify(activationBody.plans?.map(({ landscapeId, expectedRevision }) => ({ landscapeId, expectedRevision })))
      === JSON.stringify([
        { landscapeId: mathLandscapeId, expectedRevision: 3 },
        { landscapeId: physicsLandscapeId, expectedRevision: 0 },
      ]),
    `activation preserves both server revisions; got ${JSON.stringify(activationBody.plans)}`,
  )
  assert(
    await subjectOverview.getByText('Aktiv für Alex', { exact: true }).count() === 2,
    'the successful atomic response marks both subject copies current',
  )
  assert(await page.getByRole('button', { name: 'Aktiv für Alex', exact: true }).isDisabled(),
    'a fully active unchanged batch does not offer a redundant activation')

  await page.reload()
  await page.getByRole('heading', { name: 'Alle Fächer gemeinsam', exact: true }).waitFor()
  await subjectOverview.getByText('Aktiv für Alex', { exact: true }).first().waitFor()
  assert(
    await subjectOverview.getByText('Aktiv für Alex', { exact: true }).count() === 2,
    'current status is reconstructed from server details after reload',
  )

  await afterCheck(() => page.getByRole('button', { name: 'Lokalen Physikplan löschen', exact: true }).click())
  await subjectOverview.getByText('Aktiv für Alex', { exact: true }).first().waitFor()
  assert(
    await subjectOverview.getByText('Aktiv für Alex', { exact: true }).count() === 2,
    'a plan that is active for the learner reads the same whether or not this device holds a draft of it',
  )
  assert(await page.getByText(/kein lokaler Entwurf/u).count() === 0,
    'the subject status does not report where a draft is stored')

  followLearningPlans = false
  await checkAgain()
  await page.getByText('Planbegleitetes Lernen ist derzeit ausgeschaltet.', { exact: false }).waitFor()
  assert(await subjectOverview.getByText('Bereit zur Aktivierung', { exact: true }).count() === 2,
    'stored copies are not falsely called active when the backend following mode is off')
  failNextPreview = true
  await activateButton.click()
  await page.getByRole('alert').filter({ hasText: 'Die Planung konnte gerade nicht geprüft werden.' }).waitFor()
  assert(await page.getByRole('alert').count() === 1, 'a failed check is reported once')
  assert(activationBodies.length === 1, 'a failed preview cannot send an activation')
  assert(await confirmation.count() === 0, 'a failed preview cannot show a confirmation')
  assert(await activateButton.isEnabled(), 'a check that could not run can be tried again right away')
  assert(await hasFocus(activateButton), 'after a failed check the keyboard is still on the button')
  await checkAgain()
  await subjectOverview.getByText('Bereit zur Aktivierung', { exact: true }).first().waitFor()

  failNextActivation = true
  await page.getByRole('button', {
    name: /^(Für Alex aktivieren|Änderungen übernehmen)$/u,
    exact: true,
  }).click()
  await page.getByTestId('trainer-learning-plan-activation-confirmation')
    .getByRole('button', { name: 'Planung jetzt übernehmen', exact: true })
    .click()
  await page.getByRole('alert').filter({ hasText: 'Die Planung konnte nicht übernommen werden.' }).waitFor()
  assert(await hasFocus(activateButton), 'when the question closes, the keyboard is back on the button that opened it')
  assert(activationBodies.length === 2, 'a retry still sends one atomic request')
  const serverOnlyRetry = activationBodies[1] as {
    plans?: Array<{ landscapeId: string; expectedRevision: number; blocks: unknown[] }>
  }
  assert(
    JSON.stringify(serverOnlyRetry.plans?.map(({ landscapeId, expectedRevision }) => ({ landscapeId, expectedRevision })))
      === JSON.stringify([
        { landscapeId: mathLandscapeId, expectedRevision: 4 },
        { landscapeId: physicsLandscapeId, expectedRevision: 1 },
      ]),
    `the server-only Physics plan is not hidden or undercounted; got ${JSON.stringify(serverOnlyRetry.plans)}`,
  )
  const replayedPhysicsPlan = serverOnlyRetry.plans?.find(
    ({ landscapeId }) => landscapeId === physicsLandscapeId,
  )
  const storedPhysicsPlan = serverPlans.get(physicsLandscapeId)
  assert(
    replayedPhysicsPlan?.blocks
      && storedPhysicsPlan
      && JSON.stringify(replayedPhysicsPlan.blocks) === JSON.stringify(storedPhysicsPlan.blocks),
    'the server-only Physics blocks are replayed unchanged for server-side fingerprint validation',
  )
  assert(
    await subjectOverview.getByText('Bereit zur Aktivierung', { exact: true }).count() === 2,
    'a rejected batch does not claim or render a partial status change',
  )

  failNextActivationWithScheduleConflict = true
  await page.getByRole('button', {
    name: /^(Für Alex aktivieren|Änderungen übernehmen)$/u,
    exact: true,
  }).click()
  await page.getByTestId('trainer-learning-plan-activation-confirmation')
    .getByRole('button', { name: 'Planung jetzt übernehmen', exact: true })
    .click()
  await page.getByRole('alert').filter({
    hasText: 'passen die Zeiträume nicht zu den Voraussetzungen der Lernziele',
  }).waitFor()
  assert(
    await page.getByRole('alert').filter({ hasText: 'Es wurde nichts übernommen.' }).count() === 1,
    'a prerequisite schedule conflict receives a safe, actionable teacher message',
  )

  const physicsPlan = serverPlans.get(physicsLandscapeId)
  assert(physicsPlan, 'the successful activation created the Physics cockpit plan')
  serverPlans.set(physicsLandscapeId, { ...physicsPlan, stale: true })
  await checkAgain()
  await page.getByText('Curriculum geändert – Plan prüfen', { exact: true }).waitFor()
  assert(await page.getByText('Änderungen noch nicht übernommen', { exact: true }).count() === 0,
    'curriculum staleness does not falsely claim an unapplied teacher edit')
  assert(
    await page.getByRole('button', { name: /^(Für Alex aktivieren|Änderungen übernehmen)$/u, exact: true }).isEnabled(),
    'a replayable stale server-only plan stays visible and is included for atomic server revalidation',
  )

  // The server refuses a batch that sends the outdated Physics plan back unchanged. Nobody edited
  // that plan here, so the planning goes on without it instead of ending in a failed check.
  refusePreviewWithPhysics = true
  const previewsBeforeRefusal = previewBodies.length
  await activateButton.click()
  await confirmation.waitFor()
  const landscapeIdsOf = (body: unknown) => (body as { plans: Array<{ landscapeId: string }> }).plans.map(({ landscapeId }) => landscapeId)
  assert(
    JSON.stringify(previewBodies.slice(previewsBeforeRefusal).map(landscapeIdsOf))
      === JSON.stringify([[mathLandscapeId, physicsLandscapeId], [mathLandscapeId]]),
    `the refused batch is tried once more without the outdated stored plan; got ${JSON.stringify(previewBodies.slice(previewsBeforeRefusal).map(landscapeIdsOf))}`,
  )
  await page.getByText(/^Physik: Der gespeicherte Plan passt nicht mehr zum aktuellen Curriculum/u).waitFor()
  assert(await page.getByRole('alert').count() === 0, 'an outdated stored plan that stays out is no failed check')
  assert(activationBodies.every((body) => landscapeIdsOf(body).length === 2),
    'trying the planning without the outdated plan writes nothing')
  await confirmation.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  assert(await hasFocus(activateButton), 'whoever cancels is back on the button')
  await activateButton.click()
  await confirmation.waitFor()
  assert(
    JSON.stringify(previewBodies.slice(previewsBeforeRefusal + 2).map(landscapeIdsOf)) === JSON.stringify([[mathLandscapeId]]),
    'the refusal of one stored revision is remembered and not provoked again',
  )
  await confirmation.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  refusePreviewWithPhysics = false

  // A plan with nothing left to work on is named as such, with what the trainer can do about it.
  refuseNextPreviewWithoutOpenGoals = true
  const activationsBeforeNoOpenGoals = activationBodies.length
  await activateButton.click()
  await page.getByRole('alert').filter({ hasText: 'Wähle dort andere Lernziele oder setze einen Lernfokus.' }).waitFor()
  assert(await confirmation.count() === 0 && activationBodies.length === activationsBeforeNoOpenGoals,
    'a plan without open goals opens no confirmation and writes nothing')

  returnIncoherentActivation = true
  await page.getByRole('button', {
    name: /^(Für Alex aktivieren|Änderungen übernehmen)$/u,
    exact: true,
  }).click()
  await page.getByTestId('trainer-learning-plan-activation-confirmation')
    .getByRole('button', { name: 'Planung jetzt übernehmen', exact: true })
    .click()
  await page.getByRole('alert').filter({ hasText: 'Ob die Planung übernommen wurde, ist nicht sicher.' }).waitFor()
  assert(
    await page.getByText('Curriculum geändert – Plan prüfen', { exact: true }).count() === 1,
    'an incoherent success response does not produce a partial or verified-success status',
  )

  failPhysicsRead = true
  await checkAgain()
  await page.getByText('Prüfung nicht möglich', { exact: true }).waitFor()
  assert(
    await page.getByRole('button', { name: /^(Für Alex aktivieren|Änderungen übernehmen)$/u }).isDisabled(),
    'an unverifiable server-only plan blocks activation instead of becoming hidden active state',
  )

  await page.getByRole('button', { name: 'Fachplan bearbeiten: Physik', exact: true }).click()
  assert(
    await page.getByTestId('selected-subject').textContent() === physicsLandscapeId,
    'each subject row provides a direct edit switch',
  )

  failPhysicsRead = false
  followLearningPlans = false
  await checkAgain()
  await subjectOverview.getByText('Bereit zur Aktivierung', { exact: true }).first().waitFor()
  let releaseActivation: (() => void) | undefined
  pendingActivation = new Promise<void>((resolve) => { releaseActivation = resolve })
  await activateButton.click()
  await confirmation.waitFor()
  const activationStarted = page.waitForRequest((request) => new URL(request.url()).pathname.endsWith('/learning-plans/activate'))
  await confirmation.getByRole('button', { name: 'Planung jetzt übernehmen', exact: true }).click()
  const sentActivation = await activationStarted
  const activationFinished = page.waitForResponse((response) => response.request() === sentActivation)
  await page.getByRole('button', { name: 'Planungsansicht verlassen', exact: true }).click()
  pendingActivation = null
  releaseActivation?.()
  await activationFinished
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  assert(await page.getByTestId('activation-notification').getAttribute('data-message') === '',
    'a late activation response after leaving the planning context cannot show success in another view')
  assert(browserErrors.length === 0, `browser errors: ${JSON.stringify(browserErrors)}`)

  console.log('Trainer multi-subject learning-plan activation UI regression passed.')
} finally {
  await browser?.close()
  await server.close()
}
