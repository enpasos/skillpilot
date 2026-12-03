import { learnerPlanStatus } from './fixtures/learnerPlanStatus'
import { fileURLToPath } from 'node:url'

import { chromium, type Browser, type Route } from 'playwright'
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
  let followLearningPlans = true
  let failNextPreview = false
  let refusePreviewWithPhysics = false
  let refuseNextPreviewWithoutOpenGoals = false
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
  try {
    await page.getByRole('heading', { name: 'Alle Fächer gemeinsam', exact: true }).waitFor()
  } catch (waitError) {
    const body = (await page.locator('body').textContent() ?? '').replace(/\s+/gu, ' ').trim()
    throw new Error(`${waitError instanceof Error ? waitError.message : String(waitError)}; body=${body.slice(0, 2_000)}; errors=${JSON.stringify(browserErrors)}`)
  }
  try {
    await subjectOverview.getByText('Aktiv für den Schüler', { exact: true }).waitFor()
  } catch (waitError) {
    const body = (await page.locator('body').textContent() ?? '').replace(/\s+/gu, ' ').trim()
    throw new Error(`${waitError instanceof Error ? waitError.message : String(waitError)}; body=${body.slice(0, 3_000)}; errors=${JSON.stringify(browserErrors)}`)
  }
  assert(
    await subjectOverview.getByText('Aktiv für den Schüler', { exact: true }).count() === 1,
    'Mathematics stays current after a curriculum fallback-title change without a teacher plan edit',
  )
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
  await page.getByRole('button', { name: 'Erneut prüfen', exact: true }).click()
  await subjectOverview.getByText('Nicht mehr aktuell – neu übernehmen', { exact: true }).waitFor()
  await page.getByText(/^Mathematik: Der Entwurf umfasst heute andere Lernziele als der Plan des Schülers\./u).waitFor()
  assert(await page.getByRole('alert').count() === 0, 'changed learning goals under an unchanged section are no failed check')
  serverPlans.set(mathLandscapeId, unchangedMathPlan)
  await page.getByRole('button', { name: 'Erneut prüfen', exact: true }).click()
  await subjectOverview.getByText('Aktiv für den Schüler', { exact: true }).waitFor()

  const activateButton = page.getByRole('button', {
    name: /^(Für Schüler aktivieren|Änderungen übernehmen)$/u,
    exact: true,
  })
  assert(previewBodies.length === 0, 'opening the planning page does not calculate a preview or write data')
  await page.getByRole('button', { name: 'Schülervorschau', exact: true }).click()
  const previewPanel = page.getByTestId('trainer-learning-plan-preview')
  await previewPanel.getByTestId('trainer-learning-plan-preview-summary').waitFor()
  assert(await previewPanel.getByRole('table').locator('tbody tr').count() === 6, 'today is displayed once, followed by the remaining six days')
  await previewPanel.getByRole('heading', { name: 'Ausblick für die nächsten 7 Tage', exact: true }).waitFor()
  assert((await previewPanel.getByTestId('trainer-learning-plan-status').textContent())?.includes('Mathematik: Tagesziel 0 von 1 · im Plan'), 'preview renders the backend statement verbatim')
  await previewPanel.getByText(/Für die kommenden Tage bleibt der aktuelle Lernstand unverändert/u).waitFor()
  assert(await page.getByText(/Tagesanforderungen aller aktiven Fächer zählen zusammen|im Chat automatisch geführt/u).count() === 0, 'planning neither combines subject balances nor promises unobserved automatic host behaviour')
  assert(await previewPanel.getByText('Offen aus früheren Tagen', { exact: true }).count() === 0, 'residual quota backlog is not presented as a count of past-date goal IDs')
  assert(activationBodies.length === 0, 'the learner preview never activates the draft')
  assert(previewBodies.length === 1, 'the preview uses one read-only backend projection')
  if (process.env.SKILLPILOT_ISSUE48_SCREENSHOTS) {
    await page.screenshot({ path: fileURLToPath(new URL('../../tmp/issue48/planning-preview.png', import.meta.url)), fullPage: true })
  }
  await page.getByRole('button', { name: 'Schülervorschau', exact: true }).click()
  await activateButton.click()
  const confirmation = page.getByTestId('trainer-learning-plan-activation-confirmation')
  await confirmation.waitFor()
  assert(await confirmation.count() === 1, 'one shared confirmation is rendered')
  assert(previewBodies.length === 2, 'confirmation requires a fresh server preview')
  assert((await confirmation.getByTestId('trainer-learning-plan-status').textContent())?.includes('Mathematik:'), 'confirmation includes Mathematics')
  assert((await confirmation.getByTestId('trainer-learning-plan-status').textContent())?.includes('Physik:'), 'confirmation includes Physics')

  await page.getByRole('button', { name: 'Entwurf ändern', exact: true }).click()
  await page.getByRole('alert').filter({ hasText: 'Ein Fachplan hat sich während der Bestätigung geändert.' }).waitFor()
  assert(await confirmation.count() === 0, 'an unsaved draft invalidates the complete confirmation')
  assert(activationBodies.length === 0, 'confirmation invalidation does not send an activation request')
  await page.getByRole('button', { name: 'Entwurf speichern', exact: true }).click()

  let releasePreview: (() => void) | undefined
  pendingPreview = new Promise<void>((resolve) => { releasePreview = resolve })
  const previewStarted = page.waitForRequest((request) => new URL(request.url()).pathname.endsWith('/learning-plans/preview'))
  await activateButton.click()
  await previewStarted
  await page.getByRole('button', { name: 'Entwurf ändern', exact: true }).click()
  pendingPreview = null
  releasePreview?.()
  await page.getByRole('alert').filter({ hasText: 'Ein Fachplan hat sich während der Bestätigung geändert.' }).waitFor()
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

  await page.getByText('2 Fachpläne sind gemeinsam wirksam. Ein zulässiges Lernziel ist ausgewählt.', { exact: true }).waitFor()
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
    await subjectOverview.getByText('Aktiv für den Schüler', { exact: true }).count() === 2,
    'the successful atomic response marks both subject copies current',
  )
  assert(await page.getByRole('button', { name: 'Aktiv für den Schüler', exact: true }).isDisabled(),
    'a fully active unchanged batch does not offer a redundant activation')

  await page.reload()
  await page.getByRole('heading', { name: 'Alle Fächer gemeinsam', exact: true }).waitFor()
  await subjectOverview.getByText('Aktiv für den Schüler', { exact: true }).first().waitFor()
  assert(
    await subjectOverview.getByText('Aktiv für den Schüler', { exact: true }).count() === 2,
    'current status is reconstructed from server details after reload',
  )

  await page.getByRole('button', { name: 'Lokalen Physikplan löschen', exact: true }).click()
  await subjectOverview.getByText('Aktiv für den Schüler', { exact: true }).first().waitFor()
  assert(
    await subjectOverview.getByText('Aktiv für den Schüler', { exact: true }).count() === 2,
    'a plan that is active for the learner reads the same whether or not this device holds a draft of it',
  )
  assert(await page.getByText(/kein lokaler Entwurf/u).count() === 0,
    'the subject status does not report where a draft is stored')

  followLearningPlans = false
  await page.getByRole('button', { name: 'Erneut prüfen', exact: true }).click()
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
  await page.getByRole('button', { name: 'Erneut prüfen', exact: true }).click()
  await subjectOverview.getByText('Bereit zur Aktivierung', { exact: true }).first().waitFor()

  failNextActivation = true
  await page.getByRole('button', {
    name: /^(Für Schüler aktivieren|Änderungen übernehmen)$/u,
    exact: true,
  }).click()
  await page.getByTestId('trainer-learning-plan-activation-confirmation')
    .getByRole('button', { name: 'Planung jetzt übernehmen', exact: true })
    .click()
  await page.getByRole('alert').filter({ hasText: 'Die Planung konnte nicht übernommen werden.' }).waitFor()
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
    name: /^(Für Schüler aktivieren|Änderungen übernehmen)$/u,
    exact: true,
  }).click()
  await page.getByTestId('trainer-learning-plan-activation-confirmation')
    .getByRole('button', { name: 'Planung jetzt übernehmen', exact: true })
    .click()
  await page.getByRole('alert').filter({
    hasText: 'nicht automatisch voraussetzungsgerecht verteilt werden',
  }).waitFor()
  assert(
    await page.getByRole('alert').filter({ hasText: 'Es wurde nichts übernommen.' }).count() === 1,
    'a prerequisite schedule conflict receives a safe, actionable teacher message',
  )

  const physicsPlan = serverPlans.get(physicsLandscapeId)
  assert(physicsPlan, 'the successful activation created the Physics cockpit plan')
  serverPlans.set(physicsLandscapeId, { ...physicsPlan, stale: true })
  await page.getByRole('button', { name: 'Erneut prüfen', exact: true }).click()
  await page.getByText('Curriculum geändert – Plan prüfen', { exact: true }).waitFor()
  assert(await page.getByText('Änderungen noch nicht übernommen', { exact: true }).count() === 0,
    'curriculum staleness does not falsely claim an unapplied teacher edit')
  assert(
    await page.getByRole('button', { name: /^(Für Schüler aktivieren|Änderungen übernehmen)$/u, exact: true }).isEnabled(),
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
  await page.getByRole('alert').filter({ hasText: 'Wähle andere Lernziele oder setze einen Lernfokus.' }).waitFor()
  assert(await confirmation.count() === 0 && activationBodies.length === activationsBeforeNoOpenGoals,
    'a plan without open goals opens no confirmation and writes nothing')

  returnIncoherentActivation = true
  await page.getByRole('button', {
    name: /^(Für Schüler aktivieren|Änderungen übernehmen)$/u,
    exact: true,
  }).click()
  await page.getByTestId('trainer-learning-plan-activation-confirmation')
    .getByRole('button', { name: 'Planung jetzt übernehmen', exact: true })
    .click()
  await page.getByRole('alert').filter({ hasText: 'konnte nicht sicher bestätigt werden' }).waitFor()
  assert(
    await page.getByText('Curriculum geändert – Plan prüfen', { exact: true }).count() === 1,
    'an incoherent success response does not produce a partial or verified-success status',
  )

  failPhysicsRead = true
  await page.getByRole('button', { name: 'Erneut prüfen', exact: true }).click()
  await page.getByText('Prüfung nicht möglich', { exact: true }).waitFor()
  assert(
    await page.getByRole('button', { name: /^(Für Schüler aktivieren|Änderungen übernehmen)$/u }).isDisabled(),
    'an unverifiable server-only plan blocks activation instead of becoming hidden active state',
  )

  await page.getByRole('button', { name: 'Fachplan bearbeiten: Physik', exact: true }).click()
  assert(
    await page.getByTestId('selected-subject').textContent() === physicsLandscapeId,
    'each subject row provides a direct edit switch',
  )

  failPhysicsRead = false
  followLearningPlans = false
  await page.getByRole('button', { name: 'Erneut prüfen', exact: true }).click()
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
