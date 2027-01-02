import { chromium, type Browser, type Page } from 'playwright'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../src/utils/curriculumDisplay'
import { getLegalTermsCopy } from '../src/utils/legalTermsCopy'
import { CURRENT_TERMS_VERSION } from '../src/utils/legalTermsVersion'
import {
  alternativeLandscape, assert, calls, chooseLevel, existingLearnerId, generatedLearnerId, ID_FIELD, incompleteLearnerId, installApi, LINEAR_ALGEBRA,
  marked, noErrors, openLearner, ownCourse, press, question, ready, startLearnerPages, storedId, unknownLearnerId,
} from './fixtures/learnerPages'

const { server, fixtureUrl: baseUrl, openContext: openLearnerContext, openStartPage, openFirstPage } = await startLearnerPages()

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
  const termsContext = await browser.newContext({ locale: 'de-DE' })
  await termsContext.addInitScript(() => {
    localStorage.setItem('skillpilot_lang', 'de')
  })
  const termsPage = await termsContext.newPage()
  await installApi(termsPage)
  await termsPage.goto(baseUrl)
  assert(
    await termsPage.getByTestId('public-landing-action-goal-book').count() === 1,
    'the public start page exposes exactly one learning-goal book link',
  )
  assert(
    await termsPage.getByTestId('public-landing-action-goal-book').getAttribute('href')
      === '/lernzielbuch',
    'the public learning-goal book link uses the existing read-only route',
  )
  await termsPage.getByTestId('public-landing-action-learning').click()
  await termsPage.getByRole('heading', {
    name: 'Bevor du startest',
  }).waitFor()
  assert(
    await termsPage.getByLabel(ID_FIELD).count() === 0,
    'learner setup remains hidden before accepting the current Terms',
  )
  await termsPage.getByRole('checkbox', { name: /Ich akzeptiere die Nutzungsbedingungen/u }).check()
  await termsPage.getByRole('button', { name: 'Akzeptieren & Fortfahren' }).click()
  await termsPage.getByLabel(ID_FIELD).waitFor()
  assert(
    await termsPage.evaluate(() => localStorage.getItem('skillpilot_terms_accepted_version')) === CURRENT_TERMS_VERSION,
    'the first-party gate stores exactly the canonical current Terms acceptance',
  )
  await termsContext.close()

  // One accepts the full Terms behind the link. Only somebody who accepted an earlier version is told what is new.
  for (const [lang, earlier] of [['de', ''], ['de', '1.0.0'], ['en', ''], ['en', '1.0.0']] as const) {
    const shortTerms = getLegalTermsCopy(lang)
    const shortTermsContext = await browser.newContext()
    await shortTermsContext.addInitScript(([language, version]) => {
      localStorage.setItem('skillpilot_lang', language)
      if (version) localStorage.setItem('skillpilot_terms_accepted_version', version)
    }, [lang, earlier])
    const shortTermsPage = await shortTermsContext.newPage()
    await installApi(shortTermsPage)
    await shortTermsPage.goto(baseUrl)
    await shortTermsPage.getByTestId('public-landing-action-learning').click()
    const terms = shortTermsPage.getByRole('region', { name: shortTerms.title, exact: true })
    await terms.waitFor()
    assert(
      await terms.getByText(shortTerms.changeNote, { exact: true }).count() === (earlier ? 1 : 0),
      'only somebody who accepted an earlier version is told what is new',
    )
    assert(
      await terms.locator('a[href="/legal"][target="_blank"]').count() === 1
        && await terms.locator('a[href="/privacy"][target="_blank"]').count() === 1,
      'the full Terms and the privacy notice open from the acceptance step',
    )
    await shortTermsContext.close()
  }

  const trainerTermsContext = await browser.newContext({ locale: 'de-DE' })
  await trainerTermsContext.addInitScript(() => {
    localStorage.setItem('skillpilot_lang', 'de')
    localStorage.setItem('skillpilot_trainer_landscape', 'obsolete-global-trainer-context')
  })
  const trainerTermsPage = await trainerTermsContext.newPage()
  await installApi(trainerTermsPage)
  await trainerTermsPage.goto(baseUrl)
  await trainerTermsPage.getByTestId('public-landing-action-course-planning').click()
  await trainerTermsPage.getByRole('heading', {
    name: 'Bevor du startest',
  }).waitFor()
  assert(
    await trainerTermsPage.getByRole('heading', { name: 'Kurs vorbereiten' }).count() === 0,
    'trainer setup remains hidden before accepting the same current Terms',
  )
  await trainerTermsPage.getByRole('checkbox', { name: /Ich akzeptiere die Nutzungsbedingungen/u }).check()
  await trainerTermsPage.getByRole('button', { name: 'Akzeptieren & Fortfahren' }).click()
  await trainerTermsPage.waitForFunction(() => (
    (window as Window & { __sessionSetupStartProbe?: unknown[] })
      .__sessionSetupStartProbe?.length === 1
  ))
  const trainerStart = await trainerTermsPage.evaluate(() => (
    (window as Window & {
      __sessionSetupStartProbe?: Array<{
        id: string
        landscapeId?: string
        role?: string
      }>
    }).__sessionSetupStartProbe?.[0]
  ))
  assert(
    trainerStart?.id === ''
      && trainerStart.landscapeId === ''
      && trainerStart.role === 'trainer'
      && await trainerTermsPage.getByRole('button', {
        name: 'Kursorganisation öffnen',
        exact: true,
      }).count() === 0
      && await trainerTermsPage.getByText(
        'Das Curriculum wählst du beim Anlegen des jeweiligen Kurses.',
        { exact: false },
      ).count() === 0
      && await trainerTermsPage.evaluate(() => localStorage.getItem('skillpilot_trainer_landscape')) === null,
    'accepting the required Terms starts course organization directly with an empty context and no redundant confirmation',
  )
  await trainerTermsContext.close()

  const emptyTrainerContext = await browser.newContext({ locale: 'de-DE' })
  await emptyTrainerContext.addInitScript(({ termsVersion, remembered }) => {
    localStorage.setItem('skillpilot_lang', 'de')
    localStorage.setItem('skillpilot_terms_accepted_version', termsVersion)
    localStorage.setItem('skillpilot_trainer_landscape', 'obsolete-global-trainer-context')
    localStorage.setItem('skillpilot_id', remembered)
  }, { termsVersion: CURRENT_TERMS_VERSION, remembered: existingLearnerId })
  const emptyTrainerPage = await emptyTrainerContext.newPage()
  emptyTrainerPage.setDefaultTimeout(60_000)
  const emptyTrainerErrors: string[] = []
  emptyTrainerPage.on('pageerror', (error) => emptyTrainerErrors.push(error.message))
  emptyTrainerPage.on('console', (message) => {
    if (message.type() === 'error') emptyTrainerErrors.push(message.text())
  })
  await installApi(emptyTrainerPage)
  await emptyTrainerPage.goto(`${baseUrl}?fixture=trainer-app-entry`)
  await emptyTrainerPage.getByTestId('public-landing-action-course-planning').click()
  await emptyTrainerPage.getByRole('heading', { name: 'Deine Kurse', exact: true }).waitFor()
    .catch(async (error: unknown) => {
      throw new Error(
        `${error instanceof Error ? error.message : String(error)}\n`
        + `URL: ${emptyTrainerPage.url()}\n`
        + `Body: ${(await emptyTrainerPage.locator('body').innerText()).slice(0, 2_000)}\n`
        + `Browser errors:\n${emptyTrainerErrors.join('\n')}`,
      )
    })
  assert(
    new URL(emptyTrainerPage.url()).pathname === '/trainer'
      && !new URL(emptyTrainerPage.url()).searchParams.has('l')
      && await emptyTrainerPage.getByText(
        'Das Curriculum wählst du beim Anlegen des jeweiligen Kurses.',
        { exact: false },
      ).count() === 0
      && await emptyTrainerPage.evaluate(() => localStorage.getItem('skillpilot_trainer_landscape')) === null,
    'the real App opens trainer course organization directly with an empty landscape context',
  )
  assert((await storedId(emptyTrainerPage)).remembered === existingLearnerId, 'the course planning leaves the ID that this browser remembers for a learner')
  await emptyTrainerContext.close()

  const directTrainerContext = await browser.newContext({ locale: 'de-DE' })
  await directTrainerContext.addInitScript((termsVersion) => {
    localStorage.setItem('skillpilot_lang', 'de')
    localStorage.setItem('skillpilot_terms_accepted_version', termsVersion)
    localStorage.setItem('skillpilot_role', 'trainer')
    localStorage.setItem('skillpilot_trainer_landscape', 'obsolete-global-trainer-context')
  }, CURRENT_TERMS_VERSION)
  const directTrainerPage = await directTrainerContext.newPage()
  directTrainerPage.setDefaultTimeout(60_000)
  await installApi(directTrainerPage)
  await directTrainerPage.goto(`${baseUrl}?fixture=trainer-direct-entry`)
  await directTrainerPage.getByRole('heading', { name: 'Deine Kurse', exact: true }).waitFor()
  assert(
    new URL(directTrainerPage.url()).pathname === '/trainer'
      && !new URL(directTrainerPage.url()).searchParams.has('l')
      && await directTrainerPage.evaluate(() => localStorage.getItem('skillpilot_trainer_landscape')) === null,
    'direct trainer entry also retires the obsolete global curriculum context',
  )
  await directTrainerContext.close()

  const unavailableOverviewContext = await browser.newContext({ locale: 'de-DE' })
  await unavailableOverviewContext.addInitScript((termsVersion) => {
    localStorage.setItem('skillpilot_lang', 'de')
    localStorage.setItem('skillpilot_terms_accepted_version', termsVersion)
    localStorage.setItem('skillpilot_role', 'trainer')
  }, CURRENT_TERMS_VERSION)
  const unavailableOverviewPage = await unavailableOverviewContext.newPage()
  unavailableOverviewPage.setDefaultTimeout(60_000)
  await installApi(unavailableOverviewPage)
  await unavailableOverviewPage.route(/\/api\/ui\/landscapes(?:\?.*)?$/u, async (route) => {
    await route.fulfill({ status: 503, body: 'overview unavailable' })
  })
  await unavailableOverviewPage.goto(`${baseUrl}?fixture=trainer-direct-entry`)
  await unavailableOverviewPage.getByRole('heading', { name: 'Deine Kurse', exact: true }).waitFor()
  assert(
    await unavailableOverviewPage.getByText('Fehler beim Laden der Skill-Landschaften', { exact: false }).count() === 0,
    'an unavailable curriculum overview does not block the local course organization',
  )
  await unavailableOverviewContext.close()

  const unavailableCourseContext = await browser.newContext({ locale: 'de-DE' })
  await unavailableCourseContext.addInitScript(({ rootLandscapeId, termsVersion }) => {
    localStorage.setItem('skillpilot_lang', 'de')
    localStorage.setItem('skillpilot_terms_accepted_version', termsVersion)
    localStorage.setItem('skillpilot_role', 'trainer')
    localStorage.setItem('skillpilot_classes', JSON.stringify([{
      id: 'unavailable-course',
      name: 'Nicht ladbarer Kurs',
      landscapeId: rootLandscapeId,
      rootLandscapeId,
      activeFilter: 'all',
      personalConfig: { [rootLandscapeId]: { selected: true } },
      students: [],
      source: 'local-generated',
    }]))
  }, { rootLandscapeId: CANONICAL_GYMNASIUM_ROOT_ID, termsVersion: CURRENT_TERMS_VERSION })
  const unavailableCoursePage = await unavailableCourseContext.newPage()
  unavailableCoursePage.setDefaultTimeout(60_000)
  await installApi(unavailableCoursePage)
  await unavailableCoursePage.goto(`${baseUrl}?fixture=trainer-direct-entry`)
  // The learners need no curriculum. Only the goals and the planning do.
  await unavailableCoursePage.getByRole('button', { name: 'Kurs Nicht ladbarer Kurs öffnen', exact: true }).click()
  await unavailableCoursePage.getByText('Noch lernt hier niemand mit.', { exact: true }).waitFor()
  for (const tab of ['Lernziele', 'Planung']) {
    await unavailableCoursePage.getByRole('button', { name: tab, exact: true }).click()
    await unavailableCoursePage.getByRole('alert').getByText('Die Lernziele dieses Kurses konnten nicht geladen werden. Dein Kurs bleibt gespeichert.', { exact: true }).waitFor()
  }
  await unavailableCoursePage.getByRole('button', { name: 'Alle Kurse', exact: true }).click()
  await unavailableCoursePage.getByRole('heading', { name: 'Deine Kurse', exact: true }).waitFor()
  await unavailableCourseContext.close()

  const blockedStorageContext = await browser.newContext({ locale: 'de-DE' })
  await blockedStorageContext.addInitScript(() => {
    localStorage.setItem('skillpilot_lang', 'de')
    const originalSetItem = Storage.prototype.setItem
    Storage.prototype.setItem = function (key: string, value: string) {
      if (key === 'skillpilot_terms_accepted_version') {
        throw new DOMException('Storage blocked', 'SecurityError')
      }
      originalSetItem.call(this, key, value)
    }
  })
  const blockedStoragePage = await blockedStorageContext.newPage()
  await installApi(blockedStoragePage)
  await blockedStoragePage.goto(baseUrl)
  await blockedStoragePage.getByTestId('public-landing-action-learning').click()
  await blockedStoragePage.getByRole('checkbox', { name: /Ich akzeptiere die Nutzungsbedingungen/u }).check()
  await blockedStoragePage.getByRole('button', { name: 'Akzeptieren & Fortfahren' }).click()
  await blockedStoragePage.getByRole('alert').waitFor()
  assert(
    await blockedStoragePage.getByLabel(ID_FIELD).count() === 0,
    'a failed Terms write remains fail-closed instead of creating a page-only acceptance',
  )
  await blockedStorageContext.close()

  const openContext = (options?: Parameters<Browser['newContext']>[0]) => openLearnerContext(browser!, options)

  // ---------------------------------------------------------------------------------------------------------------------
  // Somebody who has an ID goes on with it on the first page.
  const context = await openContext()
  const returning = await openFirstPage(context)
  assert(
    await returning.page.getByTestId('skillpilot-id-retention').count() === 0
      && await returning.page.getByRole('button', { name: 'Weiterlernen' }).count() === 0,
    'the field for an ID stays one line as long as it is empty',
  )
  await openLearner(returning.page, existingLearnerId)
  await ready(returning.page)
  const claudeStart = returning.page.getByTestId('claude-plugin-start')
  assert(await claudeStart.isEnabled(), 'the completed setup offers the working Claude beta')
  // Who continues with a complete setup sees the start action at once.
  await returning.page.waitForFunction(() => {
    const start = document.querySelector('[data-testid="claude-plugin-start"]')
    if (!start) return false
    const box = start.getBoundingClientRect()
    return box.top >= 0 && box.bottom <= window.innerHeight
  })
  const providerChoice = returning.page.getByTestId('coach-provider-choice')
  assert(await providerChoice.getByRole('radio', { name: /Claude-Lerncoach/u }).isChecked(),
    'Claude remains the default provider')
  assert(await providerChoice.getByRole('radio', { name: /ChatGPT Desktop/u }).count() === 1,
    'ChatGPT Desktop is selectable in the normal authored start flow')
  const claudeStartText = await returning.page.getByTestId('claude-v1-start-options').textContent() ?? ''
  assert(
    !claudeStartText.includes('Voice') && claudeStartText.includes('ab 18 Jahren'),
    'the compact Claude start keeps the age notice and leaves voice-mode guidance to the FAQ',
  )
  assert(
    await providerChoice.getByRole('radio', { name: /Claude-Lerncoach.*Voice-Mode/u }).count() === 1,
    'the Claude choice still names voice mode as available',
  )
  assert(
    returning.apiMetrics.resumeRequests === 1,
    'continuing with an existing learner records exactly one resume activity',
  )
  assert(await returning.page.getByTestId('chatgpt-desktop-start').count() === 0,
    'the desktop handoff is absent while Claude is selected')

  const chatTestContext = await browser.newContext({ locale: 'de-DE', permissions: ['clipboard-read', 'clipboard-write'] })
  await chatTestContext.addInitScript((termsVersion) => {
    localStorage.setItem('skillpilot_lang', 'de')
    localStorage.setItem('skillpilot_terms_accepted_version', termsVersion)
  }, CURRENT_TERMS_VERSION)
  const nativeTest = await openFirstPage(chatTestContext)
  await openLearner(nativeTest.page, existingLearnerId)
  await nativeTest.page.getByRole('heading', { name: 'Los geht’s' }).waitFor()
  await nativeTest.page.getByRole('radio', { name: /ChatGPT Desktop/u }).check()
  assert(await nativeTest.page.getByTestId('claude-plugin-start').count() === 0,
    'selecting ChatGPT hides the Claude launch to prevent provider-mixed starts')
  const desktopStart = nativeTest.page.getByTestId('chatgpt-desktop-start')
  assert((await desktopStart.textContent())?.includes('Browser und Mobil-App sind dafür noch nicht bestätigt'),
    'the beta makes its confirmed desktop scope clear')
  const setupLink = desktopStart.getByRole('link', { name: 'Plugin einrichten' })
  assert(await setupLink.getAttribute('href') === '/plugins#chatgpt-desktop'
    && await setupLink.getAttribute('target') === '_blank',
    'the one-time setup opens the maintained desktop plugin guide in its own tab')
  assert((await desktopStart.textContent())?.includes('Zum ersten Mal mit ChatGPT?')
    && await desktopStart.getByText('GitHub-Adresse des SkillPilot-Marketplace').count() === 0,
    'the start step keeps the setup to one line, as the Claude start does')
  await nativeTest.page.evaluate(() => navigator.clipboard.writeText('clipboard before the start'))
  let nativeLaunches = 0
  let heldPreparation: { started: () => void; release: Promise<void> } | null = null
  let claudeLaunches = 0
  await nativeTest.page.route('**/claude/v1/launch', async (route) => {
    claudeLaunches += 1
    await route.fulfill({ status: 500, body: 'Wrong provider' })
  })
  const startMessage = `Verwende SkillPilot Coach und fahre fort.\nlearningSessionId: sps_${'A'.repeat(43)}`
  await nativeTest.page.route('**/openai/v1/launch', async (route) => {
    nativeLaunches += 1
    const held = heldPreparation
    held?.started()
    if (held) await held.release
    const request = route.request()
    const body = request.postDataJSON() as Record<string, unknown>
    assert(request.method() === 'POST', 'test start uses the existing first-party launch')
    assert(body.providerEligibilityConfirmed === true && body.communicationLocale === 'de',
      'test start preserves explicit eligibility and communication locale')
    assert(body.client === 'chatgpt-desktop-beta', 'launch identifies the selected desktop beta')
    assert(body.selectedCurriculum === CANONICAL_GYMNASIUM_ROOT_ID,
      'test start uses the configured personal curriculum')
    await new Promise(resolve => setTimeout(resolve, 100))
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      prompt: startMessage, learningSessionId: `sps_${'A'.repeat(43)}`,
      expiresAt: '2099-09-25T10:00:00Z', webUrl: 'https://chatgpt.com/',
    }) })
  })
  // The test browser has no desktop app: record each followed app link instead of leaving the page.
  await nativeTest.page.evaluate(() => {
    const opened: string[] = []
    ;(window as unknown as { __chatLinkOpens: string[] }).__chatLinkOpens = opened
    document.addEventListener('click', (event) => {
      const link = (event.target as Element | null)?.closest?.('a[href^="codex:"]')
      if (!link) return
      opened.push(link.getAttribute('href') ?? '')
      event.preventDefault()
    }, true)
  })
  const chatLinkOpens = () => nativeTest.page.evaluate(
    () => (window as unknown as { __chatLinkOpens: string[] }).__chatLinkOpens,
  )
  const startButton = nativeTest.page.getByRole('button', { name: 'Lernen mit ChatGPT starten' })
  nativeTest.page.once('dialog', dialog => void dialog.dismiss())
  await startButton.click()
  assert(nativeLaunches === 0, 'declining eligibility does not create a learning session')
  assert(await nativeTest.page.getByTestId('chatgpt-desktop-open-codex').count() === 0
    && (await chatLinkOpens()).length === 0,
    'without a learning session no chat is opened')
  const locationBeforeStart = nativeTest.page.url()
  nativeTest.page.once('dialog', dialog => void dialog.accept())
  await startButton.click()
  const handoff = nativeTest.page.getByTestId('chatgpt-desktop-handoff')
  await handoff.waitFor()
  await nativeTest.page.waitForFunction(
    () => (window as unknown as { __chatLinkOpens: string[] }).__chatLinkOpens.length === 1,
  )
  const chatLink = nativeTest.page.getByRole('link', { name: 'Chat erneut öffnen' })
  const href = await chatLink.getAttribute('href')
  assert(href && Number(nativeLaunches) === 1 && (await chatLinkOpens())[0] === href,
    'one click creates one learning session and opens the chat through the visible app link')
  const localCodexStart = new URL(href)
  assert(localCodexStart.protocol === 'codex:' && localCodexStart.hostname === 'threads'
    && localCodexStart.pathname === '/new' && !localCodexStart.hash,
    'the link opens a new local Codex thread')
  assert([...localCodexStart.searchParams.keys()].join(',') === 'prompt'
    && localCodexStart.searchParams.get('prompt') ===
      `[@SkillPilot Coach](plugin://skillpilot-coach@skillpilot-chatgpt-marketplace) ${startMessage}`,
    'the link carries the Git plugin mention and the authoritative start message as its only argument')
  assert(!href.includes(existingLearnerId) && !decodeURIComponent(href).includes(existingLearnerId),
    'the app link excludes the permanent learner ID')
  assert((await handoff.getByRole('status').textContent())?.includes('Startnachricht bereits eingetragen'),
    'the learner is told that the start message is already in the chat')
  assert(nativeTest.page.url() === locationBeforeStart
    && await nativeTest.page.evaluate(() => navigator.clipboard.readText()) === 'clipboard before the start',
    'starting leaves the page and the clipboard alone')
  await chatLink.click()
  assert((await chatLinkOpens()).length === 2 && Number(nativeLaunches) === 1,
    'the visible link opens the same chat again without creating another session')
  const fallback = nativeTest.page.getByTestId('chatgpt-desktop-fallback')
  const preparedMessage = nativeTest.page.getByLabel('Startnachricht für ChatGPT Desktop')
  assert(!await preparedMessage.isVisible(), 'the manual way stays closed while the direct start is the main path')
  await fallback.getByText('Der Chat öffnet sich nicht?', { exact: true }).click()
  assert(await preparedMessage.inputValue() === startMessage,
    'the fallback shows the authoritative session handoff unchanged')
  await nativeTest.page.getByRole('button', { name: 'ChatGPT-Startnachricht kopieren' }).click()
  await nativeTest.page.getByRole('button', { name: 'ChatGPT-Startnachricht kopiert', exact: true }).waitFor()
  assert(await nativeTest.page.evaluate(() => navigator.clipboard.readText()) === startMessage,
    'the fallback copy hands the exact server prompt to the clipboard')
  assert(await nativeTest.page.evaluate(() => !JSON.stringify(localStorage).includes('sps_')
    && !JSON.stringify(sessionStorage).includes('sps_')), 'session capabilities are not persisted in browser storage')
  assert(chatTestContext.pages().length === 1, 'a desktop start does not navigate to an unselected web chat')
  assert(claudeLaunches === 0, 'a ChatGPT start never falls back to a Claude launch')
  await nativeTest.page.getByRole('radio', { name: /Claude-Lerncoach/u }).check()
  assert(await nativeTest.page.getByTestId('chatgpt-desktop-handoff').count() === 0,
    'switching provider removes the provider-bound start message')
  await nativeTest.page.getByRole('radio', { name: /ChatGPT Desktop/u }).check()
  assert(await nativeTest.page.getByTestId('chatgpt-desktop-handoff').count() === 0,
    'returning to ChatGPT requires a fresh explicit start')
  let releasePreparation!: () => void
  let preparationStarted!: () => void
  const started = new Promise<void>(resolve => { preparationStarted = resolve })
  heldPreparation = {
    started: preparationStarted,
    release: new Promise<void>(resolve => { releasePreparation = resolve }),
  }
  await nativeTest.page.getByRole('button', { name: 'Lernen mit ChatGPT starten' }).click()
  await started
  await nativeTest.page.getByRole('radio', { name: /Claude-Lerncoach/u }).check()
  await nativeTest.page.getByRole('radio', { name: /ChatGPT Desktop/u }).check()
  const finished = nativeTest.page.waitForResponse('**/openai/v1/launch')
  releasePreparation()
  await finished
  await nativeTest.page.waitForTimeout(150)
  assert(await nativeTest.page.getByTestId('chatgpt-desktop-handoff').count() === 0
    && (await chatLinkOpens()).length === 2,
    'an in-flight launch from the previous provider mount can neither resurrect its prompt nor open a chat')
  assert(Number(nativeLaunches) === 2 && claudeLaunches === 0,
    'provider switching does not generate a substitute session')
  await nativeTest.page.unroute('**/claude/v1/launch')
  let staleClaudeNavigations = 0
  await chatTestContext.route('https://claude.ai/**', async (route) => {
    staleClaudeNavigations += 1
    await route.fulfill({ status: 200, contentType: 'text/html', body: 'Unexpected stale launch' })
  })
  let releaseClaudeLaunch!: () => void
  let claudeLaunchStarted!: () => void
  const claudeStarted = new Promise<void>(resolve => { claudeLaunchStarted = resolve })
  const claudeHeld = new Promise<void>(resolve => { releaseClaudeLaunch = resolve })
  await nativeTest.page.route('**/claude/v1/launch', async (route) => {
    claudeLaunchStarted()
    await claudeHeld
    const learningSessionId = `spc_${'B'.repeat(43)}`
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      prompt: `Nutze den SkillPilot-Coach-Skill. learningSessionId: ${learningSessionId}`,
      learningSessionId, expiresAt: '2099-09-25T10:00:00Z', webUrl: 'https://claude.ai/new',
    }) })
  })
  await nativeTest.page.getByRole('radio', { name: /Claude-Lerncoach/u }).check()
  const placeholder = nativeTest.page.waitForEvent('popup')
  await nativeTest.page.getByTestId('claude-plugin-start').click()
  const pendingClaudeWindow = await placeholder
  await claudeStarted
  await nativeTest.page.getByRole('radio', { name: /ChatGPT Desktop/u }).check()
  await nativeTest.page.getByRole('radio', { name: /Claude-Lerncoach/u }).check()
  const staleClosed = pendingClaudeWindow.waitForEvent('close')
  releaseClaudeLaunch()
  await staleClosed
  assert(staleClaudeNavigations === 0 && chatTestContext.pages().length === 1,
    'a pending Claude launch closes its placeholder without delivering a stale session after switching away and back')
  assert(await nativeTest.page.getByTestId('claude-plugin-start').isEnabled(),
    'an invalidated launch does not leave the selected provider stuck in a busy state')
  await chatTestContext.close()

  // Every chosen value is named, never a count of hidden ones.
  const courses = await ownCourse(returning.page)
  assert(
    courses.length === 2
      && ['Hessen · G9', 'Mathematik', 'Leistungskurs'].every(value => courses[0].includes(value))
      && ['Hessen · G9', 'Physik', 'Grundkurs'].every(value => courses[1].includes(value))
      && !/\+\d|weitere Angabe/u.test(courses.join(' ')),
    `the start names every chosen value of every subject: ${courses.join(' | ')}`,
  )
  assert(
    (await returning.page.getByTestId('learner-next-step').textContent())?.includes('Lineare Funktionen erkennen'),
    'the start names the next step of the learner',
  )
  const idSummary = await returning.page.getByTestId('learner-id-summary').textContent() ?? ''
  assert(
    idSummary === '11111111…1111 · Sicher: nur in diesem Tab',
    `the start shows a short form of the SkillPilot ID and where it is kept: ${idSummary}`,
  )
  const cockpitStart = returning.page.getByTestId('learner-cockpit-start')
  assert(
    await cockpitStart.getByRole('heading', { name: 'Cockpit: Überblick und Einstellungen' }).isVisible()
      && await cockpitStart.getByRole('link', { name: 'Cockpit öffnen' }).getAttribute('target') === null,
    'the start step offers the Cockpit separately as overview and settings, in this tab',
  )
  assert(
    await returning.page.getByRole('button', { name: /Lernen mit Claude starten/u }).isVisible()
      && (await cockpitStart.textContent())?.includes('Gelernt wird mit dem Lerncoach'),
    'the coach start is named as the way to learn, and the Cockpit says so too',
  )
  assert(
    calls(returning) === '0 0 0 0 1' && returning.apiMetrics.landscapeRequests === 0,
    `opening a complete setup stores nothing and needs no list of curricula: ${calls(returning)}`,
  )

  // The ID page restores the full ID and its data management. The browser's own way back leads to the start again.
  await returning.page.getByRole('region', { name: 'Deine SkillPilot-ID' }).getByRole('button', { name: 'Ändern' }).click()
  const idInput = returning.page.getByRole('textbox', { name: 'Deine SkillPilot-ID' })
  assert(
    await idInput.inputValue() === existingLearnerId
      && await returning.page.getByText('SkillPilot-ID bestätigt').isVisible()
      && await returning.page.getByRole('button', { name: 'Daten & SkillPilot-ID' }).isVisible(),
    'the page of the ID shows the confirmed ID and its data management',
  )
  await returning.page.goBack()
  await ready(returning.page)

  // A change keeps everything that it does not touch.
  await press(returning.page, 'Niveaus')
  await question(returning.page, 'Grundkurs oder Leistungskurs?')
  assert(
    await returning.page.getByRole('heading', { name: 'Grundkurs oder Leistungskurs?' }).evaluate((heading) => document.activeElement === heading),
    'each question moves the focus to its heading',
  )
  assert((await marked(returning.page)).join(', ') === 'Mathematik Leistungskurs, Physik Grundkurs', 'the stored levels are marked')
  assert(calls(returning) === '0 0 0 0 1', 'looking at a question changes nothing')
  await chooseLevel(returning.page, 'Physik', 'Leistungskurs')
  await press(returning.page, 'Weiter')
  await ready(returning.page)
  assert(
    returning.apiMetrics.course(existingLearnerId) === 'DE-HE G9 SekII Mathematik LK Physik LK' && returning.apiMetrics.resumeRequests === 1,
    `another level of one subject keeps the rest and opens the learner only once: ${returning.apiMetrics.course(existingLearnerId)}`,
  )
  noErrors(returning, 'returning learner')
  await returning.page.close()

  // ---------------------------------------------------------------------------------------------------------------------
  // A new learner chooses several subjects at once. Whoever just looks at the questions leaves nothing behind.
  const fresh = await openFirstPage(context)
  const { page: freshPage, apiMetrics: freshApi } = fresh
  assert(await freshPage.getByRole('button', { name: 'Weiter', exact: true }).isDisabled(), 'nothing is chosen for the learner')
  await press(freshPage, 'Mathematik')
  await press(freshPage, 'Physik')
  await press(freshPage, 'Weiter')
  await question(freshPage, 'In welcher Stufe lernst du?')
  await freshPage.getByRole('button', { name: /^Oberstufe/u }).click()
  await question(freshPage, 'Grundkurs oder Leistungskurs?')
  assert(await freshPage.getByRole('button', { name: 'Weiter', exact: true }).isDisabled(), 'every subject needs its level')
  await chooseLevel(freshPage, 'Mathematik', 'Leistungskurs')
  await chooseLevel(freshPage, 'Physik', 'Grundkurs')
  await press(freshPage, 'Weiter')
  await question(freshPage, 'In welchem Bundesland lernst du?')
  assert(calls(fresh) === '0 0 0 0 0', 'no ID is created and nothing is stored before the learner has named the Land')

  // The way back shows the answers. It calls nothing.
  await freshPage.goBack()
  await question(freshPage, 'Grundkurs oder Leistungskurs?')
  assert((await marked(freshPage)).join(', ') === 'Mathematik Leistungskurs, Physik Grundkurs', 'the way back marks the levels')
  await freshPage.getByRole('button', { name: 'Zurück' }).click()
  await freshPage.getByRole('button', { name: 'Zurück' }).click()
  await question(freshPage, 'Was möchtest du lernen?')
  assert((await marked(freshPage)).join(', ') === 'Mathematik, Physik', 'the way back marks the subjects')
  for (const name of ['In welcher Stufe lernst du?', 'Grundkurs oder Leistungskurs?', 'In welchem Bundesland lernst du?']) {
    await freshPage.goForward()
    await question(freshPage, name)
  }
  // A reload keeps what has been said.
  await freshPage.reload()
  await question(freshPage, 'In welchem Bundesland lernst du?')
  assert(calls(fresh) === '0 0 0 0 0', 'going back, going on and a reload call nothing')
  await press(freshPage, 'Hessen')
  await question(freshPage, 'G8 oder G9?')
  assert(freshApi.createRequests === 1, 'the last answer that the page can ask for itself creates the ID')
  await freshPage.getByRole('button', { name: /Abitur nach 13 Jahren/u }).click()

  // The new ID is a step of its own, because it is the only key to the learning state.
  await question(freshPage, 'Das ist dein Schlüssel')
  assert(await freshPage.getByTestId('new-skillpilot-id').textContent() === generatedLearnerId, 'the ID comes from the server')
  assert(await freshPage.getByTestId('present-skillpilot-id').count() === 0, 'a new learner has no present ID')
  const keptId = await storedId(freshPage)
  assert(keptId.tab === generatedLearnerId && keptId.remembered === null, 'a new ID is kept with the tab at once and not remembered')
  assert(
    await freshPage.getByTestId('skillpilot-id-retention').getByRole('radio', { name: /^Sicher/u }).isChecked(),
    'a new ID starts with the secure choice',
  )
  await freshPage.reload()
  await question(freshPage, 'Das ist dein Schlüssel')
  assert(
    await freshPage.getByTestId('new-skillpilot-id').textContent() === generatedLearnerId && freshApi.createRequests === 1,
    'a reload shows the same ID instead of creating a second one',
  )
  await press(freshPage, 'Weiter zum Lerncoach')
  await ready(freshPage)
  assert(
    freshApi.course(generatedLearnerId) === 'DE-HE G9 SekII Mathematik LK Physik GK'
      && (await ownCourse(freshPage)).length === 2 && freshApi.curriculumSaveRequests === 1,
    `both subjects are stored with their levels: ${freshApi.course(generatedLearnerId)}`,
  )

  // The learner can delete everything again.
  await freshPage.getByRole('region', { name: 'Deine SkillPilot-ID' }).getByRole('button', { name: 'Ändern' }).click()
  await press(freshPage, 'Daten & SkillPilot-ID')
  const dataDialog = freshPage.getByRole('dialog', { name: 'Daten & SkillPilot-ID' })
  await dataDialog.waitFor()
  const scheduledDeletion = dataDialog.locator('time[datetime="2027-08-13T08:00:00Z"]')
  await scheduledDeletion.waitFor()
  assert(
    freshApi.retentionRequests === 1 && await scheduledDeletion.count() === 1,
    'the data dialog loads authoritative retention data',
  )
  assert(
    await freshPage.getByRole('button', { name: 'Lernstand exportieren' }).count() === 0
      && await freshPage.getByRole('button', { name: 'Sicherungsdatei importieren' }).count() === 0,
    'SessionSetup exposes a delete-only data dialog without non-functional transfer actions',
  )
  const deleteEverything = async (page: Page) => {
    await press(page, 'SkillPilot-ID und Daten löschen')
    await page.getByRole('checkbox', { name: /Ich verstehe, dass die SkillPilot-ID/u }).check()
    await press(page, 'Endgültig löschen')
    await page.getByTestId('public-landing-action-learning').waitFor()
  }
  await deleteEverything(freshPage)
  assert(
    freshApi.deletionRequests === 1 && freshApi.lastDeletionConfirmation === generatedLearnerId,
    'the deletion sends exactly one ID-confirmed DELETE before resetting setup',
  )
  const afterDeletion = await storedId(freshPage)
  assert(afterDeletion.remembered === null && afterDeletion.tab === null, 'the server-confirmed deletion leaves no access in the browser')
  noErrors(fresh, 'new learner')
  await freshPage.close()

  // ---------------------------------------------------------------------------------------------------------------------
  // One curriculum at a time. Going to another one and back costs nothing, because the server keeps the setup of each.
  const switching = await openFirstPage(context)
  const EXISTING = 'DE-HE G9 SekII Mathematik LK Physik GK'
  const keptCourses = async () => (await switching.page.getByTestId('kept-courses').getByRole('button').allTextContents()).map(text => text.replaceAll('\u00ad', ''))
  const chooseLinearAlgebra = async () => {
    await press(switching.page, 'Anderes Curriculum')
    await question(switching.page, 'Was möchtest du lernen?')
    await switching.page.getByRole('button', { name: /Lineare Algebra/u }).click()
  }
  await openLearner(switching.page, existingLearnerId)
  await ready(switching.page)
  assert(await switching.page.getByTestId('kept-courses').count() === 0, 'a learner with one curriculum sees no others')
  await press(switching.page, 'Anderes Curriculum')
  await question(switching.page, 'Was möchtest du lernen?')
  assert((await marked(switching.page)).join(', ') === 'Mathematik, Physik', 'the subjects of the learner are marked')
  assert(await switching.page.getByLabel(ID_FIELD).count() === 0, 'somebody with an open ID is not asked for one')
  await switching.page.getByRole('button', { name: /Lineare Algebra/u }).click()
  assert((await marked(switching.page)).every(name => name.includes('Lineare Algebra')), 'a course of the university excludes the subjects of the Gymnasium')
  await press(switching.page, 'Weiter')
  await ready(switching.page)
  assert(switching.apiMetrics.course(existingLearnerId) === LINEAR_ALGEBRA && switching.apiMetrics.curriculumSaveRequests === 1, 'another curriculum needs no question')
  await switching.page.getByTestId('kept-course').waitFor()
  assert((await keptCourses()).join() === 'Hessen · G9Mathematik und PhysikWechseln', `the school stands in one box: ${await keptCourses()}`)
  await switching.page.getByTestId('kept-course').click()
  await ready(switching.page)
  assert(
    switching.apiMetrics.course(existingLearnerId) === EXISTING && switching.apiMetrics.answerRequests + switching.apiMetrics.rewindRequests === 0
      && (await ownCourse(switching.page)).join(' ') === 'Hessen · G9MathematikLeistungskurs Hessen · G9PhysikGrundkurs',
    'one click brings the whole setup back, and nothing is answered again',
  )
  await switching.page.getByTestId('kept-course').waitFor()
  assert((await keptCourses()).length === 1 && (await keptCourses())[0].includes('Lineare Algebra'), `now the other course is the kept one: ${await keptCourses()}`)

  // Who comes back to the Gymnasium through the first page finds the own subjects there and adds to them.
  await chooseLinearAlgebra()
  await press(switching.page, 'Weiter')
  await ready(switching.page)
  await press(switching.page, 'Anderes Curriculum')
  await question(switching.page, 'Was möchtest du lernen?')
  await press(switching.page, 'Biologie')
  assert((await marked(switching.page)).join(', ') === 'Mathematik, Physik, Biologie', `a further subject joins the own ones: ${await marked(switching.page)}`)
  await press(switching.page, 'Weiter')
  await question(switching.page, 'Grundkurs oder Leistungskurs?')
  assert((await marked(switching.page)).join(', ') === 'Mathematik Leistungskurs, Physik Grundkurs', `the own subjects keep their levels: ${await marked(switching.page)}`)
  await chooseLevel(switching.page, 'Biologie', 'Grundkurs')
  await press(switching.page, 'Weiter')
  await ready(switching.page)
  assert(switching.apiMetrics.course(existingLearnerId) === `${EXISTING} Biologie GK`, `only the new subject needed an answer: ${switching.apiMetrics.course(existingLearnerId)}`)
  await chooseLinearAlgebra()
  await press(switching.page, 'Weiter')
  await ready(switching.page)
  await press(switching.page, 'Anderes Curriculum')
  await question(switching.page, 'Was möchtest du lernen?')
  await switching.page.getByRole('button', { name: 'Weitere Fächer' }).click()
  await question(switching.page, 'Welche Fächer möchtest du lernen?')
  assert((await marked(switching.page)).join(', ') === 'Mathematik, Physik, Biologie', `the list of all subjects knows the own ones: ${await marked(switching.page)}`)
  await press(switching.page, 'Biologie')
  await press(switching.page, 'Weiter')
  await ready(switching.page)
  assert(switching.apiMetrics.course(existingLearnerId) === EXISTING, `a subject leaves only when the learner takes it out: ${switching.apiMetrics.course(existingLearnerId)}`)

  // Every other curriculum stands in the list below the boxes. It is loaded when somebody opens it.
  await press(switching.page, 'Anderes Curriculum')
  await question(switching.page, 'Was möchtest du lernen?')
  assert(switching.apiMetrics.landscapeRequests === 0, 'the list of curricula is not loaded before somebody opens it')
  await switching.page.getByText('Andere Curricula', { exact: true }).click()
  await switching.page.getByRole('button', { name: 'Alle', exact: true }).first().click()
  const curriculumSelect = switching.page.locator('#sessionCurriculumSelect')
  await curriculumSelect.selectOption(alternativeLandscape.curriculumId)
  // The list may still be loading when it can already be used.
  for (let before = 0; before !== switching.apiMetrics.landscapeRequests;) {
    before = switching.apiMetrics.landscapeRequests
    await switching.page.waitForTimeout(400)
  }
  const landscapeRequests = switching.apiMetrics.landscapeRequests, saveRequests = switching.apiMetrics.curriculumSaveRequests
  await press(switching.page, 'Damit lernen')
  await ready(switching.page)
  await switching.page.waitForTimeout(150)
  assert(
    switching.apiMetrics.course(existingLearnerId) === alternativeLandscape.curriculumId
      && switching.apiMetrics.curriculumSaveRequests === saveRequests + 1 && switching.apiMetrics.resumeRequests === 1
      && switching.apiMetrics.landscapeRequests === landscapeRequests,
    'the change saves the curriculum once, opens the learner only once and loads the list only once',
  )
  assert((await keptCourses()).map(text => text.replace(/Wechseln$/u, '')).join(', ') === 'Hessen · G9Mathematik und Physik, Hochschule · MathematikLineare Algebra', `both others can be taken again: ${await keptCourses()}`)
  noErrors(switching, 'curriculum change')
  await switching.page.close()

  // ---------------------------------------------------------------------------------------------------------------------
  // A setup that is not finished goes on with its next question and cannot be skipped.
  const incomplete = await openFirstPage(context)
  await openLearner(incomplete.page, incompleteLearnerId)
  await question(incomplete.page, 'In welchem Bundesland lernst du?')
  assert(
    await incomplete.page.getByRole('heading', { name: 'Los geht’s' }).count() === 0
      && await incomplete.page.getByTestId('claude-plugin-start').count() === 0,
    'a learner with an incomplete personal curriculum cannot skip to the coach',
  )
  await incomplete.page.goBack()
  await press(incomplete.page, 'Daten & SkillPilot-ID')
  await deleteEverything(incomplete.page)
  assert(
    incomplete.apiMetrics.deletionRequests === 1
      && incomplete.apiMetrics.lastDeletionConfirmation === incompleteLearnerId,
    'a deletion 404 is treated as already absent and resets incomplete setup',
  )
  noErrors(incomplete, 'incomplete learner', /404/u)
  await incomplete.page.close()

  // ---------------------------------------------------------------------------------------------------------------------
  // Nobody gets a second ID by mistake: an ID in the field goes before a chosen course. An unknown one is named first.
  const both = await openFirstPage(context)
  await both.page.getByLabel(ID_FIELD).fill(existingLearnerId)
  await press(both.page, 'Biologie')
  await press(both.page, 'Weiter')
  await ready(both.page)
  assert(
    both.apiMetrics.createRequests === 0 && both.apiMetrics.course(existingLearnerId) === 'DE-HE G9 SekII Mathematik LK Physik GK',
    'the entered ID is opened as it is, and no other one is created',
  )
  noErrors(both, 'ID and course')
  await both.page.close()
  const unknown = await openFirstPage(context)
  await openLearner(unknown.page, unknownLearnerId)
  await unknown.page.getByText('Diese SkillPilot-ID wurde nicht gefunden.', { exact: false }).waitFor()
  assert(await unknown.page.getByLabel(ID_FIELD).inputValue() === unknownLearnerId, 'an unknown ID stays in its field on the first page')
  await press(unknown.page, 'Biologie')
  await press(unknown.page, 'Weiter')
  await question(unknown.page, 'Welcher Kurs passt zu dir?')
  noErrors(unknown, 'unknown ID', /404/u)
  await unknown.page.goBack()
  await unknown.page.getByLabel(ID_FIELD).waitFor()
  await unknown.page.goBack()
  await unknown.page.getByTestId('public-landing-action-learning').waitFor()
  assert(unknown.page.url() === `${server.baseUrl}/`, 'the way back of the browser leads from the first question to the start page')
  await unknown.page.close()
  await context.close()

  // ---------------------------------------------------------------------------------------------------------------------
  // The learner decides whether this browser remembers the SkillPilot ID.
  const retentionContext = await openContext()
  // Stand-in for the Cockpit document only; module requests must reach the test server.
  await retentionContext.route((url) => url.pathname === '/learner', (route) => route.fulfill({
    status: 200,
    contentType: 'text/html',
    body: '<!doctype html><title>Cockpit</title>',
  }))

  const secure = await openFirstPage(retentionContext)
  await secure.page.getByLabel(ID_FIELD).fill(existingLearnerId)
  const retention = secure.page.getByTestId('skillpilot-id-retention')
  assert(
    await retention.getByRole('radio', { name: /^Sicher/u }).isChecked()
      && !await retention.getByRole('radio', { name: /^Bequem/u }).isChecked(),
    'a newly entered ID starts with the secure choice',
  )
  await press(secure.page, 'Weiterlernen')
  await ready(secure.page)
  const afterSecureConfirm = await storedId(secure.page)
  assert(
    afterSecureConfirm.remembered === null && afterSecureConfirm.tab === existingLearnerId,
    'a confirmed secure ID is kept with the tab at once, so a reload goes on with it, and it is not remembered',
  )
  // The Cockpit opens in this tab. Its navigation is held back here so that the
  // start page stays for the following steps; the start itself has run.
  await secure.page.evaluate(() => {
    document.addEventListener('click', (event) => {
      if ((event.target as Element | null)?.closest('[data-testid="learner-cockpit-start"] a')) event.preventDefault()
    }, { once: true })
  })
  await secure.page.getByTestId('learner-cockpit-start').getByRole('link').click()
  const afterSecureStart = await storedId(secure.page)
  assert(
    afterSecureStart.remembered === null && afterSecureStart.tab === existingLearnerId,
    'a secure start keeps the ID with the tab, where the Cockpit opens, and out of the durable browser storage',
  )
  const unrelatedTab = await retentionContext.newPage()
  await installApi(unrelatedTab)
  await unrelatedTab.goto(baseUrl)
  const unrelated = await storedId(unrelatedTab)
  assert(
    unrelated.remembered === null && unrelated.tab === null,
    'another tab of the same browser finds no access after a secure start',
  )
  await unrelatedTab.close()

  const changeId = (page: Page) => page.getByRole('region', { name: 'Deine SkillPilot-ID' }).getByRole('button', { name: 'Ändern' }).click()
  await changeId(secure.page)
  await retention.getByRole('radio', { name: /^Bequem/u }).check()
  await secure.page.waitForFunction(
    (learnerId) => localStorage.getItem('skillpilot_id') === learnerId
      && sessionStorage.getItem('skillpilot_id') === null,
    existingLearnerId,
  )
  await press(secure.page, 'Weiter')
  await ready(secure.page)
  assert(
    await secure.page.getByTestId('learner-id-summary').textContent() === '11111111…1111 · Bequem: im Browser gemerkt',
    'the start names the convenient choice',
  )
  noErrors(secure, 'secure choice')
  await secure.page.close()

  const later = await openStartPage(retentionContext)
  await later.page.getByTestId('public-landing-action-learning').click()
  await ready(later.page)
  assert(
    later.apiMetrics.resumeRequests === 1 && calls(later) === '0 0 0 0 1',
    'a remembered ID continues with exactly one resume and no further click',
  )

  // „Neue ID erstellen“ brings a new ID at once. The present one stays active until the learner goes on.
  await later.page.getByTestId('new-skillpilot-id-start').click()
  await question(later.page, 'Deine neue SkillPilot-ID')
  const present = later.page.getByTestId('present-skillpilot-id')
  assert(
    await later.page.getByTestId('new-skillpilot-id').textContent() === generatedLearnerId && await present.textContent() === existingLearnerId,
    'the new ID is shown big and the present one below it',
  )
  assert((await storedId(later.page)).remembered === existingLearnerId && (await storedId(later.page)).tab === null, 'nothing changes for the present ID yet')
  await later.page.getByRole('button', { name: 'Zurück' }).click()
  await ready(later.page)
  assert(
    (await ownCourse(later.page)).length === 2 && later.apiMetrics.resumeRequests === 1,
    'the way back leads to the present ID without opening it again',
  )
  await later.page.getByTestId('new-skillpilot-id-start').click()
  await question(later.page, 'Deine neue SkillPilot-ID')
  assert(
    await later.page.getByTestId('new-skillpilot-id').textContent() === generatedLearnerId && later.apiMetrics.createRequests === 1,
    'who asks again gets the new ID of before, so none stays behind unused',
  )
  assert(await later.page.getByText('dieser Browser merkt sie sich weiter', { exact: false }).count() === 1, 'the learner is told that the next visit opens the present ID')
  await later.page.getByTestId('skillpilot-id-retention').getByRole('radio', { name: /^Bequem/u }).check()
  assert(await later.page.getByText('Bewahre sie auf, damit du zu ihr zurückkannst', { exact: false }).count() === 1, 'the learner is told that the browser gives up the present ID')
  await press(later.page, 'Weiter zur Kurswahl')
  await question(later.page, 'Was möchtest du lernen?')
  assert(
    (await marked(later.page)).length === 0 && await later.page.getByLabel(ID_FIELD).count() === 0,
    'the setup of the new ID begins empty and asks for no ID',
  )
  assert((await storedId(later.page)).remembered === generatedLearnerId, 'now the browser remembers the new ID')
  await later.page.getByRole('button', { name: /Lineare Algebra/u }).click()
  await press(later.page, 'Weiter')
  await ready(later.page)
  assert(
    later.apiMetrics.course(generatedLearnerId) === LINEAR_ALGEBRA
      && later.apiMetrics.course(existingLearnerId) === 'DE-HE G9 SekII Mathematik LK Physik GK'
      && later.apiMetrics.createRequests === 1,
    'the new ID gets its own course and the other one keeps its setup',
  )

  // Switching back to secure takes effect at once.
  await changeId(later.page)
  await later.page.getByTestId('skillpilot-id-retention').getByRole('radio', { name: /^Sicher/u }).check()
  assert(
    (await storedId(later.page)).remembered === null && (await storedId(later.page)).tab === generatedLearnerId,
    'switching back to secure removes the remembered ID at once and keeps it with the tab',
  )
  assert(
    await later.page.getByRole('textbox', { name: 'Deine SkillPilot-ID' }).inputValue() === generatedLearnerId,
    'switching to secure keeps the confirmed ID of the open page',
  )
  await press(later.page, 'Weiter')
  await ready(later.page)
  noErrors(later, 'later visit')
  await retentionContext.close()
} finally {
  try {
    await browser?.close()
  } finally {
    await server.close()
  }
}

console.log('session setup completion UI tests passed')
