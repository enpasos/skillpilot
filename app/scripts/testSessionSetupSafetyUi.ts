import { chromium, type Page } from 'playwright'
import {
  assert, calls, chooseLevel, existingLearnerId, generatedLearnerId, ID_FIELD, incompleteLearnerId, LINEAR_ALGEBRA, marked, noErrors, openLearner,
  otherLearnerId, ownCourse, press, question, ready, startLearnerPages, storedId, type LearnerPage,
} from './fixtures/learnerPages'

// The way into learning must never give the answers of one learner to another one, never create a second ID by mistake and never
// take a setup away without asking: not after a reload, not when the server fails, and not when somebody goes back in the browser.

const { server, openContext, openStartPage, openFirstPage } = await startLearnerPages()
const EXISTING = 'DE-HE G9 SekII Mathematik LK Physik GK', OTHER = 'DE-NW G9 SekII Mathematik GK'
const LEVEL = 'Welcher Kurs passt zu dir?', LAND = 'In welchem Bundesland lernst du?', COURSES = 'Was möchtest du lernen?', KEY = 'Das ist dein Schlüssel'
const unavailable = /status of 503/u

/** A call that waits until it is released. */
const held = (name: string) => {
  let release!: () => void
  const released = new Promise<void>(resolve => { release = resolve })
  return { release, before: (call: string) => call === name ? released : undefined }
}
const changeId = (page: Page) => page.getByRole('region', { name: 'Deine SkillPilot-ID' }).getByRole('button', { name: 'Ändern' }).click()
const openAnotherId = async (page: Page, id: string) => {
  await changeId(page)
  await page.getByRole('textbox', { name: 'Deine SkillPilot-ID' }).fill(id)
  await press(page, 'Weiter')
}
const chooseLinearAlgebra = async (page: Page) => {
  await page.getByRole('button', { name: /Lineare Algebra/u }).click()
  await press(page, 'Weiter')
}
/** Somebody new who learns Linear Algebra, up to the page with the new ID. */
const createLearner = async (page: Page) => {
  await chooseLinearAlgebra(page)
  await question(page, KEY)
}
const startPage = (page: Page) => page.getByTestId('public-landing-action-learning')

const browser = await chromium.launch({ headless: true, args: ['--disable-background-networking', '--disable-dev-shm-usage', '--disable-gpu', '--no-first-run', '--no-sandbox'] })
/** Each scenario has a browser of its own. `remembered` is the ID that it was asked to remember. */
const scenario = async (name: string, run: (learner: LearnerPage) => Promise<void>, { remembered = '', expected = /^$/u } = {}) => {
  const context = await openContext(browser)
  try {
    if (remembered) await context.addInitScript((id) => {
      if (!localStorage.getItem('test_prepared')) localStorage.setItem('skillpilot_id', id)
      localStorage.setItem('test_prepared', '1')
    }, remembered)
    const learner = remembered ? await openStartPage(context) : await openFirstPage(context)
    if (remembered) {
      await startPage(learner.page).click()
      await ready(learner.page)
    }
    await run(learner)
    noErrors(learner, name, expected)
  } catch (error) {
    throw new Error(`${name}: ${error instanceof Error ? error.message : String(error)}`)
  } finally {
    await context.close()
  }
}

const scenarios = [
  () => scenario('a reload goes on with the ID that was typed', async ({ page, apiMetrics }) => {
    await openAnotherId(page, otherLearnerId)
    await ready(page)
    assert((await storedId(page)).tab === otherLearnerId && (await storedId(page)).remembered === existingLearnerId, 'the typed ID belongs to the tab, the remembered one stays')
    await press(page, 'Niveau')
    await question(page, LEVEL)
    await page.reload()
    await question(page, LEVEL)
    await page.getByRole('button', { name: /^Leistungskurs/u }).click()
    await ready(page)
    assert(apiMetrics.course(otherLearnerId) === 'DE-NW G9 SekII Mathematik LK', `the answer changes the typed ID: ${apiMetrics.course(otherLearnerId)}`)
    assert(apiMetrics.course(existingLearnerId) === EXISTING && apiMetrics.createRequests === 0, `and no other one: ${apiMetrics.course(existingLearnerId)}`)

    // The questions of this learner stay in the history of the browser. For the next one they say nothing.
    await openAnotherId(page, existingLearnerId)
    await ready(page)
    const before = calls({ page, apiMetrics, browserErrors: [] })
    for (let step = 0; step < 7 && !await startPage(page).isVisible(); step++) {
      await page.goBack()
      await page.waitForTimeout(150)
      if (await page.getByTestId('learner-courses').count()) assert((await ownCourse(page)).length === 2, 'every screen shows the course of the learner whose ID is open')
      assert(await page.getByRole('heading', { name: LEVEL }).count() === 0, 'a question about a single subject is not shown to somebody with two')
    }
    assert(calls({ page, apiMetrics, browserErrors: [] }) === before && apiMetrics.course(existingLearnerId) === EXISTING, 'going back through the questions of another learner stores nothing')
  }, { remembered: existingLearnerId }),

  () => scenario('an earlier question begins with the stored course', async ({ page, apiMetrics }) => {
    await press(page, 'Niveau')
    await page.getByRole('button', { name: /^Leistungskurs/u }).click()
    await ready(page)
    await press(page, 'Bundesland')
    await question(page, LAND)
    await press(page, 'Hessen')
    await question(page, 'G8 oder G9?')
    await page.getByRole('button', { name: /Abitur nach 13 Jahren/u }).click()
    await ready(page)
    for (const name of ['G8 oder G9?', LAND, 'Los geht’s', LEVEL]) {
      await page.goBack()
      await question(page, name)
    }
    assert((await marked(page)).join().startsWith('Leistungskurs'), `the stored level is marked: ${(await marked(page)).join()}`)
    await page.getByRole('button', { name: /^Grundkurs/u }).click()
    await ready(page)
    assert(apiMetrics.course(otherLearnerId) === 'DE-HE G9 SekII Mathematik GK', `the level changes and the Land stays: ${apiMetrics.course(otherLearnerId)}`)
  }, { remembered: otherLearnerId }),

  () => scenario('the answers of one learner do not fill the setup of another', async (learner) => {
    const { page, apiMetrics } = learner
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Physik', 'Leistungskurs')
    await press(page, 'Weiter')
    await ready(page)
    const answers = apiMetrics.answerRequests
    await openAnotherId(page, incompleteLearnerId)
    await question(page, LAND)
    await page.waitForTimeout(150)
    assert(apiMetrics.answerRequests === answers && apiMetrics.course(incompleteLearnerId).trim() === '', `nothing is answered for the other ID: ${apiMetrics.course(incompleteLearnerId)}`)
    assert((await marked(page)).length === 0, 'and nothing is marked')
  }, { remembered: existingLearnerId }),

  () => scenario('a new ID begins with an empty choice, also after going back to its key', async ({ page, apiMetrics }) => {
    await page.getByTestId('new-skillpilot-id-start').click()
    await question(page, 'Deine neue SkillPilot-ID')
    await press(page, 'Weiter zur Kurswahl')
    await question(page, COURSES)
    await page.goBack()
    await question(page, 'Deine neue SkillPilot-ID')
    assert(await page.getByTestId('new-skillpilot-id').textContent() === generatedLearnerId, 'the key belongs to the new ID')
    await press(page, 'Weiter zur Kurswahl')
    await question(page, COURSES)
    assert((await marked(page)).length === 0 && apiMetrics.course(generatedLearnerId) === '', 'the new ID has none of the courses of the other one')
  }, { remembered: existingLearnerId }),

  () => scenario('the last change of the present ID is stored before the new one takes its place', async ({ page, apiMetrics }) => {
    const answer = held('POST personalization-options')
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Physik', 'Leistungskurs')
    apiMetrics.before = answer.before
    await press(page, 'Weiter')
    await page.getByTestId('new-skillpilot-id-start').click()
    await question(page, 'Deine neue SkillPilot-ID')
    assert(await page.getByRole('button', { name: 'Weiter zur Kurswahl' }).isDisabled(), 'the learner cannot leave the present ID half changed')
    answer.release()
    await press(page, 'Weiter zur Kurswahl')
    await question(page, COURSES)
    assert(apiMetrics.course(existingLearnerId) === 'DE-HE G9 SekII Mathematik LK Physik LK' && apiMetrics.course(generatedLearnerId) === '', 'the change is complete and stays with the present ID')
  }, { remembered: existingLearnerId }),

  () => scenario('a reload before the stored course is known takes no setup away', async ({ page, apiMetrics }) => {
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    const plan = held('GET personalization-plan')
    apiMetrics.before = plan.before
    await page.reload()
    await page.getByText('Dein Lernstand wird geöffnet').waitFor()
    await page.waitForTimeout(200)
    assert(await page.getByRole('heading', { name: COURSES }).count() === 0, 'no course can be chosen before the stored one is known')
    plan.release()
    await question(page, COURSES)
    await chooseLinearAlgebra(page)
    await question(page, 'Zu „Lineare Algebra“ wechseln?')
    assert(apiMetrics.curriculumSaveRequests === 0 && apiMetrics.course(existingLearnerId) === EXISTING, 'the learner is asked before anything is stored')
  }, { remembered: existingLearnerId }),

  () => scenario('a failing server creates no second ID', async ({ page, apiMetrics }) => {
    await createLearner(page)
    await press(page, 'Weiter zum Lerncoach')
    await ready(page)
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    await press(page, 'Mathematik')
    await press(page, 'Weiter')
    await question(page, LEVEL)
    apiMetrics.before = (call) => call === 'GET learner' ? 'fail' : undefined
    await page.reload()
    await question(page, 'Dein Lernstand lässt sich gerade nicht öffnen')
    assert(await page.getByRole('heading', { name: LEVEL }).count() === 0, 'no question is asked as long as it is open whose answer it would be')
    await press(page, 'Noch einmal versuchen')
    await question(page, 'Dein Lernstand lässt sich gerade nicht öffnen')
    apiMetrics.before = undefined
    await press(page, 'Noch einmal versuchen')
    await question(page, LEVEL)
    await page.getByRole('button', { name: /^Bis Klasse 10/u }).click()
    await question(page, LAND)
    await page.getByRole('button', { name: 'Nordrhein-Westfalen' }).click()
    await ready(page)
    assert(apiMetrics.createRequests === 1 && (await storedId(page)).tab === generatedLearnerId, 'the answer goes to the ID of this tab')
    assert(apiMetrics.course(generatedLearnerId).startsWith('DE-NW G9 SekI Mathematik'), `with everything that was said before: ${apiMetrics.course(generatedLearnerId)}`)
  }, { expected: unavailable }),

  () => scenario('a new ID survives a failure in the middle of its setup', async ({ page, apiMetrics }) => {
    apiMetrics.before = (call) => call === 'GET learner' ? 'fail' : undefined
    await chooseLinearAlgebra(page)
    await question(page, 'Dein Lernstand lässt sich gerade nicht öffnen')
    apiMetrics.before = undefined
    await press(page, 'Noch einmal versuchen')
    await question(page, KEY)
    assert(await page.getByTestId('new-skillpilot-id').textContent() === generatedLearnerId && apiMetrics.createRequests === 1, 'the learner sees the ID that was created')
    assert(apiMetrics.course(generatedLearnerId) === LINEAR_ALGEBRA, 'with the course that was chosen')
  }, { expected: unavailable }),

  () => scenario('a setup that stops in the middle goes on after a reload', async ({ page, apiMetrics }) => {
    let answers = 0
    apiMetrics.before = (call) => call === 'POST personalization-options' && ++answers > 1 ? 'fail' : undefined
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Mathematik', 'Grundkurs')
    await press(page, 'Weiter')
    await page.getByRole('alert').first().waitFor()
    apiMetrics.before = undefined
    await page.reload()
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === 'DE-HE G9 SekII Mathematik GK Physik GK', `the answers still count: ${apiMetrics.course(existingLearnerId)}`)
  }, { remembered: existingLearnerId, expected: unavailable }),

  () => scenario('a slow server creates one ID, whatever the learner answers meanwhile', async ({ page, apiMetrics }) => {
    const creation = held('POST learners')
    apiMetrics.before = creation.before
    await chooseLinearAlgebra(page)
    await page.getByText('Dein Kurs wird eingerichtet').waitFor()
    await page.goBack()
    await question(page, COURSES)
    assert((await marked(page)).join().includes('Lineare Algebra'), `the chosen course is still marked: ${(await marked(page)).join()}`)
    await press(page, 'Weiter')
    await page.getByText('Dein Kurs wird eingerichtet').waitFor()
    // Also somebody who leaves the way and comes back.
    await page.goBack()
    await question(page, COURSES)
    await page.goBack()
    await startPage(page).click()
    await question(page, COURSES)
    await chooseLinearAlgebra(page)
    await page.getByText('Dein Kurs wird eingerichtet').waitFor()
    creation.release()
    await question(page, KEY)
    assert(apiMetrics.createRequests === 1 && apiMetrics.course(generatedLearnerId) === LINEAR_ALGEBRA, `one ID with one course: ${apiMetrics.createRequests}`)
  }),

  () => scenario('„Jetzt lernen“ goes on with the ID of this tab', async ({ page, apiMetrics }) => {
    await page.getByTestId('new-skillpilot-id-start').click()
    await press(page, 'Weiter zur Kurswahl')
    await chooseLinearAlgebra(page)
    await ready(page)
    for (let step = 0; step < 8 && !await startPage(page).isVisible(); step++) {
      await page.getByRole('button', { name: 'Zurück' }).click()
      await page.waitForTimeout(150)
    }
    await startPage(page).click()
    await ready(page)
    assert((await ownCourse(page)).join().includes('Lineare Algebra'), `the tab keeps its own learner: ${(await ownCourse(page)).join()}`)
    assert((await storedId(page)).remembered === existingLearnerId && (await storedId(page)).tab === generatedLearnerId && apiMetrics.createRequests === 1, 'and the browser still remembers the other one')
  }, { remembered: existingLearnerId }),

  () => scenario('a key that was not read is shown again', async ({ page, apiMetrics }) => {
    await createLearner(page)
    await page.goBack()
    await question(page, COURSES)
    await page.goBack()
    await startPage(page).click()
    await question(page, KEY)
    assert(await page.getByTestId('new-skillpilot-id').textContent() === generatedLearnerId && apiMetrics.createRequests === 1, 'the same ID comes back')
  }),

  () => scenario('„Sicher“ after „Bequem“ keeps the new ID with the tab', async ({ page, apiMetrics }) => {
    await createLearner(page)
    const retention = page.getByTestId('skillpilot-id-retention')
    await retention.getByRole('radio', { name: /^Bequem/u }).check()
    await retention.getByRole('radio', { name: /^Sicher/u }).check()
    await press(page, 'Weiter zum Lerncoach')
    await ready(page)
    assert((await storedId(page)).tab === generatedLearnerId && (await storedId(page)).remembered === null, 'the browser gives up its copy and the tab keeps the ID')
    await page.reload()
    await ready(page)
    assert(apiMetrics.createRequests === 1 && (await ownCourse(page)).join().includes('Lineare Algebra'), 'a reload opens it again')
  }),

  () => scenario('„Sicher“ counts at once, also while the server cannot open the ID', async ({ page, apiMetrics }) => {
    apiMetrics.before = (call) => call === 'GET learner' ? 'fail' : undefined
    await page.reload()
    await page.getByText('konnte gerade nicht geprüft werden').waitFor()
    assert(await page.getByLabel(ID_FIELD).inputValue() === existingLearnerId, 'the remembered ID stands in the field of the first page')
    await page.getByTestId('skillpilot-id-retention').getByRole('radio', { name: /^Sicher/u }).check()
    assert((await storedId(page)).remembered === null && (await storedId(page)).tab === existingLearnerId, 'the ID moves from the browser into the tab')
    apiMetrics.before = undefined
    await page.reload()
    await ready(page)
    assert((await storedId(page)).remembered === null && apiMetrics.createRequests === 0, 'and a reload goes on with it')
  }, { remembered: existingLearnerId, expected: unavailable }),

  () => scenario('the general editor does not repeat an answer that the learner takes back', async ({ page, apiMetrics }) => {
    apiMetrics.asksMore = true
    await press(page, 'Mathematik')
    await press(page, 'Weiter')
    await page.getByRole('button', { name: /^Leistungskurs/u }).click()
    await page.getByRole('button', { name: 'Nordrhein-Westfalen' }).click()
    await page.getByRole('button', { name: 'Mit Erweiterung' }).waitFor()
    await page.getByRole('button', { name: /stage/u }).click()
    await page.waitForTimeout(400)
    assert(!apiMetrics.course(generatedLearnerId).includes('SekII') && await page.getByRole('button', { name: 'Mit Erweiterung' }).count() === 0, `the question stays open: ${apiMetrics.course(generatedLearnerId)}`)
  }),

  () => scenario('a curriculum that the server does not take is asked for only once', async ({ page, apiMetrics }) => {
    apiMetrics.keepsCurriculum = true
    await chooseLinearAlgebra(page)
    await page.getByText('Das Curriculum konnte nicht gespeichert werden').waitFor()
    await page.waitForTimeout(400)
    assert(apiMetrics.curriculumSaveRequests === 1, `the page does not ask again by itself: ${apiMetrics.curriculumSaveRequests}`)
  }),

  () => scenario('an ID that stays in the field goes before an answer', async ({ page, apiMetrics }) => {
    await press(page, 'Mathematik')
    await press(page, 'Weiter')
    await question(page, LEVEL)
    await page.getByTestId('known-skillpilot-id').click()
    await page.getByRole('textbox', { name: 'Deine SkillPilot-ID' }).fill(otherLearnerId)
    await page.goBack()
    await question(page, LEVEL)
    await page.getByRole('button', { name: /^Leistungskurs/u }).click()
    await ready(page)
    assert(apiMetrics.createRequests === 0 && apiMetrics.course(otherLearnerId) === OTHER, `the ID is opened as it is: ${apiMetrics.course(otherLearnerId)}`)
    assert(await page.getByLabel(ID_FIELD).count() === 0, 'nobody is asked for an ID any more')
  }),

  () => scenario('a half typed ID is pointed out where it stands', async ({ page, apiMetrics }) => {
    await press(page, 'Mathematik')
    await press(page, 'Weiter')
    await page.getByRole('button', { name: /^Grundkurs/u }).click()
    await question(page, LAND)
    await page.getByTestId('known-skillpilot-id').click()
    await page.getByRole('textbox', { name: 'Deine SkillPilot-ID' }).fill('5555-half')
    await page.goBack()
    await question(page, LAND)
    await page.getByRole('button', { name: 'Nordrhein-Westfalen' }).click()
    await page.getByText('Diese SkillPilot-ID wurde nicht gefunden').waitFor()
    assert(await page.getByRole('textbox', { name: 'Deine SkillPilot-ID' }).inputValue() === '5555-half', 'the message stands beside the ID that it is about')
    assert(apiMetrics.createRequests === 0, 'and no new ID takes its place yet')
    await page.goBack()
    await question(page, LAND)
    await page.getByRole('button', { name: 'Nordrhein-Westfalen' }).click()
    await question(page, KEY)
    assert(apiMetrics.createRequests === 1, 'who goes on without it gets a new one')
    // The key is shown while the last answers are still being stored.
    await press(page, 'Weiter zum Lerncoach')
    await ready(page)
    assert(apiMetrics.course(generatedLearnerId) === OTHER, `with the course that was chosen: ${apiMetrics.course(generatedLearnerId)}`)
  }, { expected: /status of 404/u }),

  () => scenario('the first page keeps an ID that the server could not open', async ({ page, apiMetrics }) => {
    apiMetrics.before = (call) => call === 'GET learner' ? 'fail' : undefined
    await openLearner(page, otherLearnerId)
    await page.getByText('konnte gerade nicht geprüft werden').waitFor()
    assert(await page.getByLabel(ID_FIELD).inputValue() === otherLearnerId, 'the ID stays in its field')
    apiMetrics.before = undefined
    await chooseLinearAlgebra(page)
    await ready(page)
    assert(apiMetrics.createRequests === 0 && apiMetrics.course(otherLearnerId) === OTHER, 'a chosen course creates no second ID')
  }, { expected: unavailable }),
]

try {
  // Each scenario is a browser context of its own, so two can run side by side.
  const waiting = [...scenarios], failures: string[] = []
  await Promise.all(Array.from({ length: 2 }, async () => {
    for (let run = waiting.shift(); run; run = waiting.shift()) await run().catch((error: unknown) => { failures.push(error instanceof Error ? error.message : String(error)) })
  }))
  if (failures.length) throw new Error(`${failures.length} of ${scenarios.length} scenarios failed:\n${failures.join('\n\n')}`)
} finally {
  await browser.close()
  await server.close()
}

console.log(`session setup safety UI tests passed (${scenarios.length} scenarios)`)
