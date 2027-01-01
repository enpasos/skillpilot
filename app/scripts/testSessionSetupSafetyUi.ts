import { chromium, type Page } from 'playwright'
import { CANONICAL_GYMNASIUM_ROOT_ID as GYMNASIUM } from '../src/utils/curriculumDisplay'
import { BIOLOGY, ECONOMICS, MATHS, PHYSICS } from './fixtures/courseBackend'
import {
  alternativeLandscape, assert, calls, chooseLevel, existingLearnerId, generatedLearnerId, ID_FIELD, incompleteLearnerId, LINEAR_ALGEBRA, marked, noErrors, openLearner,
  otherLearnerId, ownCourse, press, question, ready, schoolOf, secondAlternative, startLearnerPages, storedId, type LearnerPage,
} from './fixtures/learnerPages'

// The way into learning must never give the answers of one learner to another one, never create a second ID by mistake and never
// take a setup away: not after a reload, not when the server fails, and not when somebody goes back in the browser.

const { server, openContext, openStartPage, openFirstPage } = await startLearnerPages()
const EXISTING = 'DE-HE G9 SekII Mathematik LK Physik GK', OTHER = 'DE-NW G9 SekII Mathematik GK'
const RADIATION = 'aebed442-a0f3-593b-aaa4-8d8bd48c8218'
const LEVEL = 'Welcher Kurs passt zu dir?', LAND = 'In welchem Bundesland lernst du?', COURSES = 'Was möchtest du lernen?', KEY = 'Das ist dein Schlüssel'
const unavailable = /status of 503/u

/** A call that waits until it is released: the first one of this name, or a later one. */
const held = (name: string, number = 1) => {
  let release!: () => void, count = 0
  const released = new Promise<void>(resolve => { release = resolve })
  const before = (call: string) => call === name && ++count >= number ? released : undefined
  const waits = async () => {
    for (let round = 0; count < number; round++) {
      assert(round < 500, `the page never sends ${name} (${number})`)
      await new Promise(resolve => setTimeout(resolve, 20))
    }
  }
  return { release, before, waits }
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
/** Goes back with the button of the page until the start page stands there. */
const leave = async (page: Page) => {
  for (let step = 0; step < 8 && !await startPage(page).isVisible(); step++) {
    await page.getByRole('button', { name: 'Zurück' }).click()
    await page.waitForTimeout(150)
  }
}
const opening = (page: Page) => page.getByText('Dein Lernstand wird geöffnet').waitFor()
/** The other courses that the page offers, each in words. */
const others = async (page: Page) => (await page.getByTestId('kept-course').allTextContents()).map(text => text.replaceAll('\u00ad', ''))
/** The existing learner with a further subject, as another device leaves the school behind. */
const school = { subjects: [{ id: MATHS, profile: 'LK' }, { id: PHYSICS, profile: 'GK' }], stage: 'SekII', jurisdiction: 'DE-HE', durationModel: 'G9' }
const largerSchool = () => schoolOf({ ...school, subjects: [...school.subjects, { id: BIOLOGY, profile: 'LK' }] })
/** The page is opened anew with Linear Algebra as the selected course and this school besides. */
const atUniversity = async ({ page, apiMetrics }: LearnerPage, kept = schoolOf(school)) => {
  apiMetrics.elsewhere(existingLearnerId, GYMNASIUM, kept)
  apiMetrics.elsewhere(existingLearnerId, LINEAR_ALGEBRA)
  await page.goto(`${server.baseUrl}/?start=coach`)
  await ready(page)
}
/** Notes every screen that the page shows from now on. */
const watched = async (page: Page) => {
  await page.evaluate(() => {
    const seen = (window as unknown as { seen: string[] }).seen = [document.querySelector<HTMLElement>('.ls')?.dataset.view ?? '']
    new MutationObserver(() => {
      const view = document.querySelector<HTMLElement>('.ls')?.dataset.view ?? ''
      if (seen.at(-1) !== view) seen.push(view)
    }).observe(document.body, { subtree: true, childList: true, attributes: true })
  })
  return () => page.evaluate(() => (window as unknown as { seen: string[] }).seen.join())
}
/** A call that fails from its nth time on, or only then. */
const failing = (name: string, { from = 1, once = false, as = 'fail' as 'fail' | 'lost' } = {}) => {
  let count = 0
  return (call: string) => call === name && (once ? ++count === from : ++count >= from) ? as : undefined
}
/** The page is opened anew with this school as the selected course. */
const openAgain = async ({ page, apiMetrics }: LearnerPage, setup: ReturnType<typeof schoolOf>) => {
  apiMetrics.elsewhere(existingLearnerId, GYMNASIUM, setup)
  await page.goto(`${server.baseUrl}/?start=coach`)
  await ready(page)
}
/** Mathematics and physics up to grade 10. */
const withoutLevels = () => schoolOf({ ...school, stage: 'SekI', subjects: [{ id: MATHS }, { id: PHYSICS }] })
/** What the page writes: answers, and questions that it takes back. */
const writes = ({ apiMetrics }: LearnerPage) => `${apiMetrics.answerRequests} ${apiMetrics.rewindRequests}`
const addBiology = async (page: Page) => {
  await press(page, 'Biologie')
  await press(page, 'Weiter')
  await chooseLevel(page, 'Biologie', 'Leistungskurs')
  await press(page, 'Weiter')
}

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
    // Whoever leaves a change that has only begun finds the course as it is, also on an earlier question.
    await press(page, 'Fächer')
    await press(page, 'Physik')
    await press(page, 'Weiter')
    await question(page, 'Grundkurs oder Leistungskurs?')
    await page.evaluate(() => history.go(-3))
    await question(page, LEVEL)
    assert((await marked(page)).join().startsWith('Grundkurs'), `nothing of it is left: ${(await marked(page)).join()}`)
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
    await opening(page)
    await page.waitForTimeout(200)
    assert(await page.getByRole('heading', { name: COURSES }).count() === 0, 'no course can be chosen before the stored one is known')
    plan.release()
    await question(page, COURSES)
    await chooseLinearAlgebra(page)
    await ready(page)
    await page.getByTestId('kept-course').click()
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === EXISTING, `the setup is still there: ${apiMetrics.course(existingLearnerId)}`)
  }, { remembered: existingLearnerId }),

  () => scenario('a further subject never takes the kept ones away', async ({ page, apiMetrics }) => {
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    await chooseLinearAlgebra(page)
    await ready(page)
    // The first page waits until it knows the school of the learner.
    const kept = held('GET kept-curricula')
    apiMetrics.before = kept.before
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    await page.reload()
    await opening(page)
    await page.waitForTimeout(200)
    assert(await page.getByRole('heading', { name: COURSES }).count() === 0, 'no subject can be chosen before the own ones are known')
    kept.release()
    await question(page, COURSES)
    await press(page, 'Biologie')
    await press(page, 'Weiter')
    await chooseLevel(page, 'Biologie', 'Leistungskurs')
    await press(page, 'Weiter')
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === `${EXISTING} Biologie LK`, `the school has one more subject: ${apiMetrics.course(existingLearnerId)}`)
  }, { remembered: existingLearnerId }),

  () => scenario('the selected course never stands among the others', async ({ page, apiMetrics }) => {
    const other = page.getByTestId('kept-course')
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    await chooseLinearAlgebra(page)
    await ready(page)
    await other.waitFor()
    const kept = held('GET kept-curricula')
    apiMetrics.before = kept.before
    await other.click()
    await ready(page)
    assert((await ownCourse(page)).length === 2 && await other.count() === 0, 'the list of before is gone as soon as the school is back')
    kept.release()
    await other.waitFor()
    assert((await other.allTextContents()).join().replaceAll('\u00ad', '').includes('Lineare Algebra') && await other.count() === 1, 'now the course that was left stands there')
    assert(apiMetrics.course(existingLearnerId) === EXISTING, `the school is complete: ${apiMetrics.course(existingLearnerId)}`)
  }, { remembered: existingLearnerId }),

  () => scenario('the course of a map stands first and takes nothing away', async ({ page, apiMetrics }) => {
    const offer = page.getByTestId('map-course-offer')
    /** The learner comes from a map, takes its course and has this setup then. */
    const fromMap = async (course: string, offered: string, result: string) => {
      const kept = held('GET kept-curricula')
      apiMetrics.before = kept.before
      await page.goto(`${server.baseUrl}/?start=coach&l=${course}`)
      await ready(page)
      assert(await offer.count() === 0, 'the map offers nothing before the own courses are known')
      kept.release()
      await offer.waitFor()
      const text = (await offer.textContent() ?? '').replaceAll('\u00ad', '')
      assert(text === offered, `the map offers its course: ${text}`)
      assert(await page.getByTestId('kept-course').count() === 0, 'and the same course does not stand there twice')
      await offer.click()
      await ready(page)
      assert(apiMetrics.course(existingLearnerId) === result && await offer.count() === 0, `one click is enough: ${apiMetrics.course(existingLearnerId)}`)
    }
    await fromMap(`${BIOLOGY}&course=lk`, 'LeistungskursBiologieDazunehmen', `${EXISTING} Biologie LK`)
    await fromMap(LINEAR_ALGEBRA, 'HochschuleLineare AlgebraWechseln', LINEAR_ALGEBRA)
    // The own school has mathematics already, with another level. It comes back as it is.
    await fromMap(`${MATHS}&course=gk`, 'Hessen · G9Mathematik, Physik und BiologieWechseln', `${EXISTING} Biologie LK`)
    await fromMap(LINEAR_ALGEBRA, 'Hochschule · MathematikLineare AlgebraWechseln', LINEAR_ALGEBRA)
  }, { remembered: existingLearnerId }),

  () => scenario('without the kept curricula only the way back is missing', async (learner) => {
    const { page, apiMetrics } = learner
    for (const fails of [false, true]) {
      await atUniversity(learner)
      let asked = 0
      apiMetrics.before = (call) => { if (call === 'GET kept-curricula') { asked++; return 'fail' } }
      await page.reload()
      await ready(page)
      assert((await others(page)).length === 0, 'the page starts without them')
      await press(page, 'Anderes Curriculum')
      // The first page does not wait for ever.
      await question(page, COURSES)
      assert(asked > 1, `the page asks again by itself: ${asked}`)
      await press(page, 'Biologie')
      await press(page, 'Weiter')
      await page.getByRole('button', { name: /^Leistungskurs/u }).click()
      const opens = failing('GET learner', { once: true })
      if (fails) apiMetrics.before = (call) => call === 'GET kept-curricula' ? 'fail' : opens(call)
      await page.getByRole('button', { name: 'Nordrhein-Westfalen' }).click()
      // The server has brought the school back by then, and the page cannot know since when it is like that.
      if (fails) await press(page, 'Noch einmal versuchen')
      await ready(page)
      assert(apiMetrics.course(existingLearnerId) === 'DE-NW G9 SekII Mathematik LK Physik GK Biologie LK', `every answer counts, and the school that the page did not know keeps the rest: ${apiMetrics.course(existingLearnerId)}`)
      assert((await ownCourse(page)).length === 3, 'and the learner sees it')
      apiMetrics.before = undefined
    }
  }, { remembered: existingLearnerId, expected: unavailable }),

  () => scenario('the other courses appear as soon as the server answers again', async (learner) => {
    const { page, apiMetrics } = learner
    await atUniversity(learner)
    let asked = 0
    apiMetrics.before = (call) => call === 'GET kept-curricula' && ++asked === 1 ? 'fail' : undefined
    await page.reload()
    await ready(page)
    await page.getByTestId('kept-course').waitFor()
    assert((await others(page)).join() === 'Hessen · G9Mathematik und PhysikWechseln', `without a click: ${(await others(page)).join()}`)
  }, { remembered: existingLearnerId, expected: unavailable }),

  () => scenario('the own school may become known while the learner is choosing', async (learner) => {
    const { page, apiMetrics } = learner
    await atUniversity(learner)
    const kept = held('GET kept-curricula')
    apiMetrics.before = kept.before
    await page.reload()
    await ready(page)
    await press(page, 'Anderes Curriculum')
    await opening(page)
    await question(page, COURSES)
    // Somebody looks at the next question, goes back and takes one of both subjects out again.
    await press(page, 'Biologie')
    await press(page, 'Physik')
    await press(page, 'Weiter')
    await question(page, 'In welcher Stufe lernst du?')
    await page.goBack()
    await question(page, COURSES)
    await press(page, 'Physik')
    assert((await marked(page)).join().trim() === 'Biologie', `only the new subject is chosen: ${(await marked(page)).join()}`)
    kept.release()
    await page.waitForFunction(() => document.querySelectorAll('.ls-view button[aria-pressed="true"]').length === 2)
    assert((await marked(page)).join() === 'Mathematik,Biologie', `the own subject joins it, and what has just been taken out does not: ${(await marked(page)).join()}`)
    await press(page, 'Physik')
    await press(page, 'Weiter')
    await chooseLevel(page, 'Biologie', 'Leistungskurs')
    await press(page, 'Weiter')
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === `${EXISTING} Biologie LK`, `nothing was taken away: ${apiMetrics.course(existingLearnerId)}`)

    // The choice also stays when another curriculum is being taken behind the page.
    const save = held('PUT curriculum')
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    apiMetrics.before = save.before
    await chooseLinearAlgebra(page)
    await save.waits()
    await page.goBack()
    await question(page, COURSES)
    await press(page, 'Wirtschaftswissenschaften')
    save.release()
    await page.waitForFunction(() => document.querySelectorAll('.ls-view button[aria-pressed="true"]').length === 4)
    await press(page, 'Weiter')
    await chooseLevel(page, 'Wirtschaftswissenschaften', 'Grundkurs')
    await press(page, 'Weiter')
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === `${EXISTING} Biologie LK Wirtschaftswissenschaften GK`, `the last answer counts: ${apiMetrics.course(existingLearnerId)}`)
  }, { remembered: existingLearnerId }),

  () => scenario('a page that was left open does not overwrite what another device has changed', async (learner) => {
    const { page, apiMetrics } = learner
    const is = (course: string, when: string) => assert(apiMetrics.course(existingLearnerId) === course, `${when}: ${apiMetrics.course(existingLearnerId)}`)
    await atUniversity(learner)
    // One click back to the school, which has one more subject by now.
    apiMetrics.elsewhere(existingLearnerId, GYMNASIUM, largerSchool())
    const before = writes(learner)
    await page.getByTestId('kept-course').click()
    await ready(page)
    is(`${EXISTING} Biologie LK`, 'the school comes as it is now')
    assert((await ownCourse(page)).length === 3 && writes(learner) === before, `and the page writes nothing: ${writes(learner)}`)

    // The school is open here with one subject less and another level.
    apiMetrics.elsewhere(existingLearnerId, GYMNASIUM, schoolOf(school))
    await page.reload()
    await ready(page)
    apiMetrics.elsewhere(existingLearnerId, GYMNASIUM, schoolOf({ ...school, subjects: [{ id: MATHS, profile: 'GK' }, { id: PHYSICS, profile: 'GK' }, { id: BIOLOGY, profile: 'LK' }] }))
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Physik', 'Leistungskurs')
    await press(page, 'Weiter')
    await ready(page)
    is('DE-HE G9 SekII Mathematik GK Physik LK Biologie LK', 'only the level changes that was answered here')

    // Meanwhile the learner has gone to another course there.
    apiMetrics.elsewhere(existingLearnerId, LINEAR_ALGEBRA)
    await press(page, 'Fächer')
    await press(page, 'Physik')
    await press(page, 'Weiter')
    await ready(page)
    is('DE-HE G9 SekII Mathematik GK Biologie LK', 'the change goes to the school, and only one subject leaves')

    // A subject that has been taken out there gets another level here. So the learner wants it.
    apiMetrics.elsewhere(existingLearnerId, GYMNASIUM, schoolOf({ ...school, subjects: [{ id: MATHS, profile: 'LK' }] }))
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Biologie', 'Grundkurs')
    await press(page, 'Weiter')
    await ready(page)
    is('DE-HE G9 SekII Mathematik LK Biologie GK', 'a new level brings its subject back')

    // The Land is being changed there, which has taken the subjects back. One click here fills them in again.
    await atUniversity(learner)
    apiMetrics.elsewhere(existingLearnerId, GYMNASIUM, schoolOf({ jurisdiction: 'DE-NW' }))
    apiMetrics.elsewhere(existingLearnerId, LINEAR_ALGEBRA)
    await page.getByTestId('kept-course').click()
    await ready(page)
    is('DE-NW G9 SekII Mathematik LK Physik GK', 'the Land of the other device and the subjects of before')

    // A subject that was added there also stays when the page has to ask one more question.
    apiMetrics.elsewhere(existingLearnerId, GYMNASIUM, schoolOf({ ...school, jurisdiction: 'DE-NW', subjects: [...school.subjects, { id: BIOLOGY, profile: 'LK' }] }))
    await press(page, 'Bundesland')
    await press(page, 'Hessen')
    await question(page, 'G8 oder G9?')
    await page.getByRole('button', { name: /Abitur nach 13 Jahren/u }).click()
    await ready(page)
    is(`${EXISTING} Biologie LK`, 'with the Land that was answered here')

    // A further subject joins the school of the other device. This page only knows the one of before, and Linear Algebra is selected.
    await atUniversity(learner)
    await page.getByTestId('kept-course').waitFor()
    apiMetrics.elsewhere(existingLearnerId, GYMNASIUM, schoolOf({ ...school, jurisdiction: 'DE-NW', subjects: [{ id: MATHS, profile: 'GK' }, { id: PHYSICS, profile: 'LK' }] }))
    apiMetrics.elsewhere(existingLearnerId, LINEAR_ALGEBRA)
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    await addBiology(page)
    await ready(page)
    is('DE-NW G9 SekII Mathematik GK Physik LK Biologie LK', 'the Land and the levels of the other device stay')
  }, { remembered: existingLearnerId }),

  () => scenario('a new learner corrects an answer before the setup is finished', async ({ page, apiMetrics }) => {
    await press(page, 'Mathematik')
    await press(page, 'Weiter')
    await page.getByRole('button', { name: /^Grundkurs/u }).click()
    await press(page, 'Hessen')
    await question(page, 'G8 oder G9?')
    await page.goBack()
    await question(page, LAND)
    await press(page, 'Nordrhein-Westfalen')
    await question(page, KEY)
    await press(page, 'Weiter zum Lerncoach')
    await ready(page)
    assert(apiMetrics.course(generatedLearnerId) === OTHER, `the corrected Land counts: ${apiMetrics.course(generatedLearnerId)}`)
  }),

  () => scenario('a Land that was chosen by mistake takes no subject away', async ({ page, apiMetrics }) => {
    for (const reload of [false, true]) {
      await press(page, 'Bundesland')
      await press(page, 'Hessen')
      await question(page, 'G8 oder G9?')
      // By now the server has taken back everything that came after the Land.
      if (reload) {
        await page.reload()
        await question(page, 'G8 oder G9?')
      }
      await page.goBack()
      await question(page, LAND)
      await press(page, 'Nordrhein-Westfalen')
      await ready(page)
      assert(apiMetrics.course(otherLearnerId) === OTHER, `the subject and its level come back${reload ? ' after a reload' : ''}: ${apiMetrics.course(otherLearnerId)}`)
    }
    // Whoever goes back as far as the course of before still answers for the Land that is shown, also when the calls were under way.
    for (const save of [held('PUT curriculum', 2), held('PUT curriculum')]) {
      await press(page, 'Bundesland')
      await press(page, 'Nordrhein-Westfalen')
      await ready(page)
      await press(page, 'Bundesland')
      apiMetrics.before = save.before
      await press(page, 'Hessen')
      for (let back = 0; back < 2; back++) {
        await page.goBack()
        await page.waitForTimeout(100)
      }
      save.release()
      await question(page, 'G8 oder G9?')
      await page.getByRole('button', { name: /Abitur nach 13 Jahren/u }).click()
      await ready(page)
      assert(apiMetrics.course(otherLearnerId) === 'DE-HE G9 SekII Mathematik GK', `G9 belongs to Hessen: ${apiMetrics.course(otherLearnerId)}`)
    }
    // What has been finished once fills no setup that is begun anew on another device.
    await openAnotherId(page, existingLearnerId)
    await ready(page)
    apiMetrics.elsewhere(otherLearnerId, GYMNASIUM, schoolOf({ jurisdiction: 'DE-BW' }))
    await openAnotherId(page, otherLearnerId)
    await question(page, 'In welcher Stufe lernst du?')
    await page.getByRole('button', { name: /^Oberstufe/u }).click()
    await question(page, 'Welche Fächer möchtest du lernen?')
    assert(apiMetrics.course(otherLearnerId).startsWith('DE-BW'), `the Land stays as it was chosen there: ${apiMetrics.course(otherLearnerId)}`)
  }, { remembered: otherLearnerId }),

  () => scenario('the last answer counts while those before it are being stored', async (learner) => {
    const { page, apiMetrics } = learner
    const is = (course: string, when: string) => assert(apiMetrics.course(existingLearnerId) === course, `${when}: ${apiMetrics.course(existingLearnerId)}`)
    const LEVELS = 'Grundkurs oder Leistungskurs?', SUBJECTS = 'Welche Fächer möchtest du lernen?'
    /** The learner answers, goes back while this call waits, and answers again. */
    const meanwhile = async (call: ReturnType<typeof held>, first: () => Promise<void>, screens: string[], second: () => Promise<void>) => {
      apiMetrics.before = call.before
      await first()
      await call.waits()
      for (const screen of screens) {
        await page.goBack()
        await question(page, screen)
      }
      const sent = apiMetrics.curriculumSaveRequests
      await second()
      // The server takes its time. Until it answers the page cannot know what will be stored, so it sends nothing else.
      await page.waitForTimeout(250)
      assert(apiMetrics.curriculumSaveRequests === sent, 'one call waits for the other')
      call.release()
    }
    // Biology was a mistake, and the server is just taking it.
    await press(page, 'Fächer')
    await meanwhile(held('POST personalization-options', 4), () => addBiology(page), [LEVELS, SUBJECTS], async () => {
      await press(page, 'Biologie')
      await press(page, 'Weiter')
    })
    await ready(page)
    is(EXISTING, 'a subject that was added by mistake leaves again')

    await press(page, 'Bundesland')
    await meanwhile(held('POST personalization-options', 3), () => press(page, 'Nordrhein-Westfalen'), [LAND], () => press(page, 'Hessen'))
    await page.getByRole('button', { name: /Abitur nach 13 Jahren/u }).click()
    await ready(page)
    is(EXISTING, 'the Land of before comes back')

    // The correction leads to a question of its own. It stays open, whatever the server has stored meanwhile.
    for (const [change, screen, call] of [['Anderes Curriculum', COURSES, held('PUT curriculum')], ['Fächer', SUBJECTS, held('POST personalization-options', 2)]] as const) {
      await press(page, change)
      await meanwhile(call, async () => {
        await press(page, 'Physik')
        await press(page, 'Weiter')
      }, [screen], async () => {
        await press(page, 'Physik')
        await press(page, 'Weiter')
        await question(page, LEVELS)
      })
      await page.waitForTimeout(300)
      await chooseLevel(page, 'Physik', 'Grundkurs')
      await press(page, 'Weiter')
      await ready(page)
      is(EXISTING, 'a subject that was taken out by mistake comes back')
    }

    // While the server is naming its course, which has one more subject by now.
    apiMetrics.elsewhere(existingLearnerId, GYMNASIUM, largerSchool())
    await press(page, 'Niveaus')
    await meanwhile(held('PUT curriculum'), async () => {
      await chooseLevel(page, 'Physik', 'Leistungskurs')
      await press(page, 'Weiter')
    }, [LEVELS], async () => {
      await chooseLevel(page, 'Mathematik', 'Grundkurs')
      await press(page, 'Weiter')
    })
    await ready(page)
    is('DE-HE G9 SekII Mathematik GK Physik LK Biologie LK', 'both answers count, and nothing of another device is lost')

    // Another curriculum waits until the school is complete, so it is not left half filled.
    await press(page, 'Anderes Curriculum')
    await meanwhile(held('POST personalization-options', 2), async () => {
      await press(page, 'Biologie')
      await press(page, 'Weiter')
    }, [COURSES], async () => {
      await page.getByRole('button', { name: /Lineare Algebra/u }).click()
      assert(await page.getByRole('button', { name: 'Weiter', exact: true }).isDisabled(), 'the school comes first')
      await page.getByText('Andere Curricula').click()
      await page.locator('#sessionCurriculumSelect').selectOption(alternativeLandscape.curriculumId)
      assert(await page.getByRole('button', { name: 'Damit lernen' }).isDisabled(), 'also before a curriculum of the list')
    })
    await press(page, 'Weiter')
    await ready(page)
    is(LINEAR_ALGEBRA, 'then it is taken')
    await page.getByTestId('kept-course').click()
    await ready(page)
    is('DE-HE G9 SekII Mathematik GK Physik LK', 'and the school is complete')

    // Up to grade 10 the last subject finishes the setup. Meanwhile the learner takes another one out on the first page.
    for (const call of [3, 4]) {
      await openAgain(learner, withoutLevels())
      await press(page, 'Anderes Curriculum')
      await question(page, COURSES)
      await meanwhile(held('POST personalization-options', call), async () => {
        await press(page, 'Biologie')
        await press(page, 'Weiter')
      }, [COURSES], async () => {
        await press(page, 'Physik')
        await press(page, 'Weiter')
      })
      await ready(page)
      is('DE-HE G9 SekI Mathematik Biologie', `one subject joins and the other one leaves, call ${call}`)
    }
  }, { remembered: existingLearnerId }),

  () => scenario('the question behind a correction stays on the screen', async ({ page, apiMetrics }) => {
    const BEHIND = 'Mathematik: Grundkurs oder Leistungskurs?'
    const say = (answer: string) => page.getByRole('button', { name: new RegExp(`^${answer}`, 'u') }).click()
    // The first answer is taken back, the other one is said once more. Either way the server is just storing it.
    for (const [first, screens, call] of [
      [['Bis Klasse 10'], [LEVEL], held('POST personalization-rewind')],
      [['Alle Klassen', 'Grundkurs'], [BEHIND, LEVEL], held('POST personalization-options')],
    ] as const) {
      await press(page, 'Niveau')
      for (const answer of first.slice(0, -1)) await say(answer)
      apiMetrics.before = call.before
      await say(first.at(-1)!)
      await call.waits()
      for (const screen of screens) {
        await page.goBack()
        await question(page, screen)
      }
      await say('Alle Klassen')
      await question(page, BEHIND)
      const views = await watched(page)
      call.release()
      await page.waitForTimeout(600)
      assert(await views() === 'levels', `nothing takes its place while the server stores what it knows: ${await views()}`)
      await say('Leistungskurs')
      await ready(page)
      assert(apiMetrics.course(otherLearnerId) === 'DE-NW G9 CrossStage Mathematik LK', `both answers count: ${apiMetrics.course(otherLearnerId)}`)
    }
    for (const screen of [BEHIND, LEVEL, 'Los geht’s']) {
      await page.goBack()
      await question(page, screen)
    }
  }, { remembered: otherLearnerId }),

  () => scenario('going back leads to the question before, also at the moment when the calls end', async ({ page, apiMetrics }) => {
    await press(page, 'Bundesland')
    // The page is just drawing that everything is stored. The browser goes back meanwhile, and the page learns it a moment later.
    await page.evaluate(() => {
      const { removeAttribute } = Element.prototype
      Element.prototype.removeAttribute = function (name) {
        removeAttribute.call(this, name)
        if (name !== 'disabled' || this.getAttribute('data-testid') !== 'claude-plugin-start') return
        Element.prototype.removeAttribute = removeAttribute
        history.back()
        for (const end = performance.now() + 150; performance.now() < end;) { /* busy */ }
      }
    })
    await press(page, 'Saarland')
    await page.waitForTimeout(1_000)
    await question(page, LAND)
    assert((await marked(page)).join().trim() === 'Saarland', `the question stays with its answer: ${(await marked(page)).join()}`)
    assert(apiMetrics.course(otherLearnerId) === 'DE-SL G9 SekII Mathematik GK', `and the answer is stored: ${apiMetrics.course(otherLearnerId)}`)
  }, { remembered: otherLearnerId }),

  () => scenario('a failure in the middle loses nothing of what another device has added', async (learner) => {
    const { page, apiMetrics } = learner
    await ready(page)
    apiMetrics.elsewhere(existingLearnerId, GYMNASIUM, largerSchool())
    let answers = 0
    apiMetrics.before = (call) => call === 'POST personalization-options' && ++answers > 1 ? 'fail' : undefined
    await press(page, 'Fächer')
    await press(page, 'Wirtschaftswissenschaften')
    await press(page, 'Weiter')
    await chooseLevel(page, 'Wirtschaftswissenschaften', 'Grundkurs')
    await press(page, 'Weiter')
    await page.getByRole('alert').first().waitFor()
    apiMetrics.before = undefined
    await page.reload()
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === `${EXISTING} Biologie LK Wirtschaftswissenschaften GK`, `the answers go on where they stopped: ${apiMetrics.course(existingLearnerId)}`)
  }, { remembered: existingLearnerId, expected: unavailable }),

  () => scenario('nobody is held in a setup that is not finished', async (learner) => {
    const { page, apiMetrics } = learner
    await atUniversity(learner, schoolOf({ jurisdiction: 'DE-HE' }))
    await page.waitForTimeout(200)
    assert((await others(page)).length === 0, 'one click never leads into a question')
    // The learner begins with the school again and stops at the next question.
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    await press(page, 'Mathematik')
    await press(page, 'Weiter')
    await page.getByRole('button', { name: /^Grundkurs/u }).click()
    await question(page, 'G8 oder G9?')
    await page.goto(`${server.baseUrl}/?start=coach`)
    await question(page, 'G8 oder G9?')
    await page.getByTestId('kept-course').waitFor()
    assert((await others(page)).join() === 'Hochschule · MathematikLineare AlgebraWechseln', `the finished course stands below the question: ${(await others(page)).join()}`)
    // The click fails. Then the next answer belongs to the question that is still shown.
    apiMetrics.before = (call) => call === 'PUT curriculum' ? 'fail' : undefined
    await page.getByTestId('kept-course').click()
    await page.getByText('Deine Auswahl konnte nicht gespeichert werden').waitFor()
    apiMetrics.before = undefined
    await page.getByRole('button', { name: /Abitur nach 13 Jahren/u }).click()
    await question(page, 'In welcher Stufe lernst du?')
    assert(apiMetrics.course(existingLearnerId).startsWith('DE-HE G9'), `the answer goes to the school: ${apiMetrics.course(existingLearnerId)}`)
    await page.getByTestId('kept-course').click()
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === LINEAR_ALGEBRA, 'and one click leads back to it')
  }, { remembered: existingLearnerId, expected: unavailable }),

  () => scenario('a learner without a selected curriculum finds the kept ones', async (learner) => {
    const { page, apiMetrics } = learner
    await atUniversity(learner)
    // A backup without a curriculum was read into this learning state.
    const nothingSelected = () => apiMetrics.elsewhere(existingLearnerId, '')
    nothingSelected()
    const kept = held('GET kept-curricula')
    apiMetrics.before = kept.before
    await page.reload()
    await opening(page)
    await page.waitForTimeout(200)
    assert(await page.getByRole('heading', { name: COURSES }).count() === 0, 'no subject can be chosen before the own ones are known')
    kept.release()
    await question(page, COURSES)
    assert((await others(page)).join('|') === 'Hochschule · MathematikLineare AlgebraWechseln|Hessen · G9Mathematik und PhysikWechseln', `both courses are one click away: ${(await others(page)).join('|')}`)
    assert((await marked(page)).join() === 'Mathematik,Physik', `and the school is chosen already: ${(await marked(page)).join()}`)
    await press(page, 'Biologie')
    await press(page, 'Weiter')
    await question(page, 'Grundkurs oder Leistungskurs?')
    assert((await others(page)).length === 0, 'a question does not repeat what the page before it offers')
    await chooseLevel(page, 'Biologie', 'Leistungskurs')
    await press(page, 'Weiter')
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === `${EXISTING} Biologie LK`, `a further subject joins it: ${apiMetrics.course(existingLearnerId)}`)
  }, { remembered: existingLearnerId }),

  () => scenario('a curriculum that is gone does not take the school along', async (learner) => {
    const { page, apiMetrics } = learner
    apiMetrics.elsewhere(existingLearnerId, alternativeLandscape.curriculumId)
    apiMetrics.gone.push(alternativeLandscape.curriculumId)
    const kept = held('GET kept-curricula')
    apiMetrics.before = kept.before
    await page.goto(`${server.baseUrl}/?start=coach`)
    await opening(page)
    await page.waitForTimeout(300)
    assert(await page.getByRole('heading', { name: COURSES }).count() === 0, 'no subject can be chosen before the own ones are known')
    kept.release()
    await page.getByText('Dein bisheriges Curriculum gibt es nicht mehr').waitFor()
    assert((await others(page)).join() === 'Hessen · G9Mathematik und PhysikWechseln', `the school is one click away: ${(await others(page)).join()}`)
    await addBiology(page)
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === `${EXISTING} Biologie LK` && (await others(page)).length === 0, `the school has one more subject: ${apiMetrics.course(existingLearnerId)}`)
  }, { remembered: existingLearnerId }),

  () => scenario('a subject that the own school cannot take changes nothing', async (learner) => {
    const { page, apiMetrics } = learner
    const SAARLAND = 'DE-SL G9 SekII Mathematik LK Physik GK'
    const saarland = { ...school, jurisdiction: 'DE-SL' }
    await atUniversity(learner, schoolOf(saarland))
    // The map does not promise it.
    await page.goto(`${server.baseUrl}/?start=coach&l=${BIOLOGY}&course=lk`)
    await ready(page)
    await page.getByTestId('kept-course').waitFor()
    assert(await page.getByTestId('map-course-offer').count() === 0, 'biology does not exist in the upper grades of this Land')
    // On the first page somebody chooses it nevertheless. Whoever goes back before the server has answered stays there.
    const before = writes(learner), save = held('PUT curriculum')
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    apiMetrics.before = save.before
    await addBiology(page)
    await save.waits()
    for (const screen of ['Grundkurs oder Leistungskurs?', COURSES]) {
      await page.goBack()
      await question(page, screen)
    }
    const views = await watched(page)
    save.release()
    await page.waitForTimeout(500)
    assert(await views() === 'courses', `no question takes the place of this page: ${await views()}`)
    await press(page, 'Weiter')
    await chooseLevel(page, 'Biologie', 'Leistungskurs')
    await press(page, 'Weiter')
    await page.getByText('Biologie gibt es für deine Auswahl noch nicht').waitFor()
    assert((await marked(page)).join() === 'Mathematik,Physik' && writes(learner) === before, `the learner is asked and nothing is taken back: ${(await marked(page)).join()}`)
    await page.goto(`${server.baseUrl}/?start=coach`)
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === SAARLAND, `whoever leaves then has the school as it was: ${apiMetrics.course(existingLearnerId)}`)
    await press(page, 'Anderes Curriculum')
    await addBiology(page)
    await page.getByText('Biologie gibt es für deine Auswahl noch nicht').waitFor()
    await press(page, 'Weiter')
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === SAARLAND && writes(learner) === before, `and so has whoever goes on: ${apiMetrics.course(existingLearnerId)}`)
  }, { remembered: existingLearnerId }),

  () => scenario('a school of an earlier version comes back and opens in the general editor', async (learner) => {
    const { page, apiMetrics } = learner
    const legacy = schoolOf(school)
    legacy.legacy = true
    await atUniversity(learner, legacy)
    await page.goto(`${server.baseUrl}/?start=coach&l=${BIOLOGY}&course=lk`)
    await ready(page)
    await page.getByTestId('kept-course').waitFor()
    assert(await page.getByTestId('map-course-offer').count() === 0, 'the map adds nothing to it')
    await page.getByTestId('kept-course').click()
    await ready(page)
    assert((await page.locator('.ls-changes').first().getByRole('button').allTextContents()).join() === 'Auswahl prüfen,Anderes Curriculum', 'its questions stay with the general editor, and the learner can still go elsewhere')
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    await addBiology(page)
    await question(page, 'Persönliches Curriculum festlegen')
    assert(apiMetrics.course(existingLearnerId) === EXISTING, `nothing vanishes without a word: ${apiMetrics.course(existingLearnerId)}`)
    // The same for a subject that shall leave.
    await page.goto(`${server.baseUrl}/?start=coach`)
    await ready(page)
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    await press(page, 'Physik')
    await press(page, 'Weiter')
    await question(page, 'Persönliches Curriculum festlegen')
  }, { remembered: existingLearnerId }),

  () => scenario('every course carries its own name', async ({ page, apiMetrics }) => {
    for (const curriculumId of [secondAlternative.curriculumId, alternativeLandscape.curriculumId, LINEAR_ALGEBRA]) apiMetrics.elsewhere(existingLearnerId, curriculumId)
    await page.goto(`${server.baseUrl}/?start=coach`)
    await ready(page)
    await page.getByTestId('kept-course').first().waitFor()
    for (const { subject } of [alternativeLandscape, secondAlternative]) assert((await others(page)).filter(text => text.includes(`Realschule ${subject}`)).length === 1, `one box for ${subject}: ${(await others(page)).join('|')}`)
    // Another curriculum is chosen in the list, and the learner does not take it.
    await press(page, 'Anderes Curriculum')
    await page.getByText('Andere Curricula').click()
    await page.locator('#sessionCurriculumSelect').selectOption(alternativeLandscape.curriculumId)
    await page.goBack()
    await ready(page)
    apiMetrics.before = (call) => call === 'GET state' ? 'fail' : undefined
    const plan = held('GET personalization-plan')
    const withoutState = apiMetrics.before
    apiMetrics.before = (call) => withoutState(call) ?? plan.before(call)
    await page.getByTestId('kept-course').filter({ hasText: 'Französisch' }).click()
    await page.getByText('Dein Kurs wird eingerichtet').waitFor()
    await page.waitForTimeout(300)
    const working = (await page.locator('.ls-working li').allTextContents()).join()
    assert(working.includes('Realschule Französisch'), `while it is being set up: ${working}`)
    plan.release()
    await ready(page)
    assert((await ownCourse(page)).join().includes('Realschule Französisch'), `and at the end: ${(await ownCourse(page)).join()}`)
  }, { remembered: existingLearnerId, expected: unavailable }),

  () => scenario('on the way to another course only one picture is shown', async (learner) => {
    const { page, apiMetrics } = learner
    await atUniversity(learner)
    const views = await watched(page), check = held('GET learner')
    apiMetrics.before = check.before
    await page.getByTestId('kept-course').click()
    await page.waitForTimeout(300)
    check.release()
    await ready(page)
    assert(await views() === 'start,working,start', `no other page flashes: ${await views()}`)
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

  () => scenario('a new ID keeps the answer for which it was created', async ({ page, apiMetrics }) => {
    const save = held('PUT curriculum')
    apiMetrics.before = save.before
    await chooseLinearAlgebra(page)
    await save.waits()
    apiMetrics.before = undefined
    await page.reload()
    await question(page, KEY)
    assert(await page.getByTestId('new-skillpilot-id').textContent() === generatedLearnerId && apiMetrics.createRequests === 1, 'the page goes on with the ID that was created')
    assert(apiMetrics.course(generatedLearnerId) === LINEAR_ALGEBRA, `and with the course: ${apiMetrics.course(generatedLearnerId)}`)
  }),

  () => scenario('a reload before the first call has arrived loses no answer', async (learner) => {
    const { page, apiMetrics } = learner
    const is = (course: string, when: string) => assert(apiMetrics.course(existingLearnerId) === course, `${when}: ${apiMetrics.course(existingLearnerId)}`)
    const save = held('PUT curriculum')
    apiMetrics.before = save.before
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Mathematik', 'Grundkurs')
    await press(page, 'Weiter')
    await save.waits()
    apiMetrics.before = undefined
    await page.reload()
    await ready(page)
    is('DE-HE G9 SekII Mathematik GK Physik GK', 'the answer is taken after the reload')
    // Somebody corrects the answer first.
    const corrected = held('PUT curriculum')
    apiMetrics.before = corrected.before
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Mathematik', 'Leistungskurs')
    await press(page, 'Weiter')
    await corrected.waits()
    await page.goBack()
    await question(page, 'Grundkurs oder Leistungskurs?')
    await chooseLevel(page, 'Physik', 'Leistungskurs')
    await press(page, 'Weiter')
    apiMetrics.before = undefined
    await page.reload()
    await ready(page)
    is('DE-HE G9 SekII Mathematik LK Physik LK', 'and with it the correction')
    // From now on it is no answer that waits, also when the course is changed back and somebody comes past here again.
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Physik', 'Grundkurs')
    await press(page, 'Weiter')
    await ready(page)
    for (const screen of ['Grundkurs oder Leistungskurs?', 'Los geht’s']) {
      await page.goBack()
      await question(page, screen)
    }
    await page.reload()
    await ready(page)
    await page.waitForTimeout(200)
    is(EXISTING, 'looking back stores nothing')
    // What could not be stored is no answer that waits either: the learner was told to try again.
    apiMetrics.before = (call) => call === 'PUT curriculum' ? 'fail' : undefined
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Physik', 'Leistungskurs')
    await press(page, 'Weiter')
    await page.getByText('Deine Auswahl konnte nicht gespeichert werden').waitFor()
    // A moment after the message the page gives the answer up.
    await page.waitForFunction(() => !sessionStorage.getItem('skillpilot_waiting_answer'))
    apiMetrics.before = undefined
    await page.reload()
    await ready(page)
    await page.waitForTimeout(200)
    is(EXISTING, 'a reload does not try again by itself')
    // On the way from another curriculum to the school, before the server has taken the school and after it.
    for (const call of ['PUT curriculum', 'POST personalization-rewind']) {
      await atUniversity(learner)
      const first = held(call)
      await press(page, 'Anderes Curriculum')
      await question(page, COURSES)
      apiMetrics.before = first.before
      await addBiology(page)
      await first.waits()
      apiMetrics.before = undefined
      await page.reload()
      await ready(page)
      is(`${EXISTING} Biologie LK`, call)
    }
    // Another course is chosen before the server has taken the first one.
    const university = held('PUT curriculum')
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    apiMetrics.before = university.before
    await chooseLinearAlgebra(page)
    await university.waits()
    await page.goBack()
    await question(page, COURSES)
    await page.getByRole('button', { name: /Strahlungsgesetz/u }).click()
    await press(page, 'Weiter')
    apiMetrics.before = undefined
    await page.reload()
    await ready(page)
    is(RADIATION, 'the last choice counts')
  }, { remembered: existingLearnerId, expected: unavailable }),

  () => scenario('a call that fails once loses no answer', async (learner) => {
    const { page, apiMetrics } = learner
    const UNOPENED = 'Dein Lernstand lässt sich gerade nicht öffnen'
    const is = (course: string, when: string) => assert(apiMetrics.course(existingLearnerId) === course, `${when}: ${apiMetrics.course(existingLearnerId)}`)
    const setPhysics = async (level: string) => {
      await press(page, 'Niveaus')
      await chooseLevel(page, 'Physik', level)
    }
    const names = ['GET learner', 'GET personalization-plan', 'POST personalization-rewind', 'POST personalization-options']
    // An answer also counts when the server has taken the call and only says nothing.
    const failures = [...names.map((call) => [call, 'fail'] as const), ...names.slice(2).map((call) => [call, 'lost'] as const)]
    for (const [index, [call, as]] of failures.entries()) {
      const level = index % 2 ? 'Grundkurs' : 'Leistungskurs'
      await setPhysics(level)
      apiMetrics.before = failing(call, { once: true, as })
      await press(page, 'Weiter')
      await press(page, call === 'GET learner' ? 'Noch einmal versuchen' : 'Erneut versuchen')
      await ready(page)
      is(`DE-HE G9 SekII Mathematik LK Physik ${index % 2 ? 'GK' : 'LK'}`, `${call} at the school, ${as}`)
    }
    for (const call of names.slice(0, 2)) {
      await atUniversity(learner)
      await press(page, 'Anderes Curriculum')
      await question(page, COURSES)
      await press(page, 'Biologie')
      await press(page, 'Weiter')
      await chooseLevel(page, 'Biologie', 'Leistungskurs')
      apiMetrics.before = failing(call, { once: true })
      await press(page, 'Weiter')
      await press(page, call === 'GET learner' ? 'Noch einmal versuchen' : 'Erneut versuchen')
      await ready(page)
      is(`${EXISTING} Biologie LK`, `${call} on the way from another curriculum`)
    }
    // Without a connection every call fails, however often the learner tries.
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Biologie', 'Grundkurs')
    apiMetrics.before = () => 'fail'
    await press(page, 'Weiter')
    for (let attempt = 0; attempt < 2; attempt++) {
      await question(page, UNOPENED)
      if (attempt) apiMetrics.before = undefined
      await press(page, 'Noch einmal versuchen')
      if (!attempt) await page.waitForTimeout(200)
    }
    await ready(page)
    is(`${EXISTING} Biologie GK`, 'the answer is taken as soon as there is a connection')
  }, { remembered: existingLearnerId, expected: unavailable }),

  () => scenario('what another device has settled stays, also when an answer had stopped in the middle', async (learner) => {
    const { page, apiMetrics } = learner
    const saved = () => `${writes(learner)} ${apiMetrics.curriculumSaveRequests}`
    const reload = () => page.reload(), again = () => press(page, 'Erneut versuchen')
    for (const [land, goOn, curriculumId, profile] of [['Hessen', reload, GYMNASIUM, 'GK'], ['Saarland', again, GYMNASIUM, 'LK'], ['Saarland', reload, GYMNASIUM, 'LK'], ['Saarland', reload, LINEAR_ALGEBRA, '']] as const) {
      // For Hessen the page asks one more question and is put away. For the Saarland a call fails, and the learner gives up here.
      await press(page, 'Bundesland')
      if (land === 'Saarland') apiMetrics.before = failing('POST personalization-options', { from: 2 })
      await press(page, land)
      await (land === 'Hessen' ? question(page, 'G8 oder G9?') : page.getByRole('alert').first().waitFor())
      apiMetrics.before = undefined
      // With another device the learner finishes the setup as it was before or with another level, or takes another course.
      apiMetrics.elsewhere(otherLearnerId, curriculumId, curriculumId === GYMNASIUM ? schoolOf({ subjects: [{ id: MATHS, profile }], stage: 'SekII', jurisdiction: 'DE-NW', durationModel: 'G9' }) : undefined)
      const before = saved()
      await goOn()
      await ready(page)
      await page.waitForTimeout(200)
      const expected = curriculumId === GYMNASIUM ? `DE-NW G9 SekII Mathematik ${profile}` : LINEAR_ALGEBRA
      assert(apiMetrics.course(otherLearnerId) === expected && saved() === before, `nothing of it is given again: ${apiMetrics.course(otherLearnerId)}, ${before} → ${saved()}`)
    }
  }, { remembered: otherLearnerId, expected: unavailable }),

  () => scenario('what was decided on another device while an answer waited stays', async (learner) => {
    const { page, apiMetrics } = learner
    const reload = () => page.reload(), again = () => press(page, 'Noch einmal versuchen')
    const added = schoolOf({ ...school, subjects: [...school.subjects, { id: ECONOMICS, profile: 'GK' }] })
    for (const [goOn, curriculumId, setup, expected] of [
      [reload, GYMNASIUM, added, `${EXISTING} Biologie GK Wirtschaftswissenschaften GK`],
      [again, GYMNASIUM, added, `${EXISTING} Biologie GK Wirtschaftswissenschaften GK`],
      [reload, GYMNASIUM, largerSchool(), `${EXISTING} Biologie LK`],
      [reload, LINEAR_ALGEBRA, undefined, LINEAR_ALGEBRA],
    ] as const) {
      // The server cannot be reached at the last answer, so nothing of it has arrived.
      await press(page, 'Fächer')
      await press(page, 'Biologie')
      await press(page, 'Weiter')
      await chooseLevel(page, 'Biologie', 'Grundkurs')
      apiMetrics.before = () => 'fail'
      await press(page, 'Weiter')
      await question(page, 'Dein Lernstand lässt sich gerade nicht öffnen')
      apiMetrics.before = undefined
      apiMetrics.elsewhere(existingLearnerId, curriculumId, setup)
      await goOn()
      await ready(page)
      await page.waitForTimeout(200)
      assert(apiMetrics.course(existingLearnerId) === expected, `${expected}: ${apiMetrics.course(existingLearnerId)}`)
      await openAgain(learner, schoolOf(school))
    }
    // The same when the school is not selected, neither before nor after.
    await atUniversity(learner)
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    apiMetrics.before = () => 'fail'
    await press(page, 'Biologie')
    await press(page, 'Weiter')
    await chooseLevel(page, 'Biologie', 'Grundkurs')
    await press(page, 'Weiter')
    await question(page, 'Dein Lernstand lässt sich gerade nicht öffnen')
    apiMetrics.before = undefined
    apiMetrics.elsewhere(existingLearnerId, GYMNASIUM, largerSchool())
    apiMetrics.elsewhere(existingLearnerId, LINEAR_ALGEBRA)
    await page.reload()
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === `${EXISTING} Biologie LK`, `the later level stays: ${apiMetrics.course(existingLearnerId)}`)
  }, { remembered: existingLearnerId, expected: unavailable }),

  () => scenario('an answer that waits is not taken after a newer one', async ({ page, apiMetrics }) => {
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    apiMetrics.before = () => 'fail'
    await addBiology(page)
    await question(page, 'Dein Lernstand lässt sich gerade nicht öffnen')
    for (let step = 0; step < 4 && !await page.getByRole('heading', { name: COURSES, exact: true }).isVisible(); step++) {
      await page.goBack()
      await page.waitForTimeout(150)
    }
    await press(page, 'Mathematik')
    apiMetrics.before = undefined
    await press(page, 'Weiter')
    await ready(page)
    await page.waitForTimeout(200)
    assert(apiMetrics.course(existingLearnerId) === EXISTING && writes({ apiMetrics } as LearnerPage) === '0 0', `the learner sees the own course first: ${apiMetrics.course(existingLearnerId)}`)
  }, { remembered: existingLearnerId, expected: unavailable }),

  () => scenario('an answer waits for its learner, also when the ID has been typed anew', async ({ page, apiMetrics }) => {
    await openLearner(page, existingLearnerId)
    await ready(page)
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Physik', 'Leistungskurs')
    apiMetrics.before = () => 'fail'
    await press(page, 'Weiter')
    await question(page, 'Dein Lernstand lässt sich gerade nicht öffnen')
    await press(page, 'Andere ID eingeben')
    const field = page.locator('#skillpilotIdInput')
    await field.fill(existingLearnerId.slice(0, -1))
    await field.fill(existingLearnerId)
    apiMetrics.before = undefined
    await page.goBack()
    await question(page, COURSES)
    await press(page, 'Weiterlernen')
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === 'DE-HE G9 SekII Mathematik LK Physik LK', `the answer has waited: ${apiMetrics.course(existingLearnerId)}`)
    // While the server names the stored course no other page comes in between.
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Physik', 'Grundkurs')
    const views = await watched(page)
    await press(page, 'Weiter')
    await ready(page)
    assert(/^levels(,working)?,start$/u.test(await views()), `the page goes straight on: ${await views()}`)
  }, { expected: unavailable }),

  () => scenario('a setup that stops in the middle goes on after a reload', async ({ page, apiMetrics }) => {
    apiMetrics.before = failing('POST personalization-options')
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Mathematik', 'Grundkurs')
    await press(page, 'Weiter')
    await page.getByRole('alert').first().waitFor()
    apiMetrics.before = undefined
    await page.reload()
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === 'DE-HE G9 SekII Mathematik GK Physik GK', `the answers still count: ${apiMetrics.course(existingLearnerId)}`)
  }, { remembered: existingLearnerId, expected: unavailable }),

  () => scenario('after a failure the next answer counts', async (learner) => {
    const { page, apiMetrics } = learner
    apiMetrics.before = failing('POST personalization-options')
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Mathematik', 'Grundkurs')
    await press(page, 'Weiter')
    await page.getByRole('alert').first().waitFor()
    apiMetrics.before = undefined
    await page.goBack()
    await chooseLevel(page, 'Physik', 'Leistungskurs')
    await press(page, 'Weiter')
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === 'DE-HE G9 SekII Mathematik GK Physik LK', `with everything that was said before: ${apiMetrics.course(existingLearnerId)}`)
    // The same when the page asks one more question while it does not know the stored course.
    apiMetrics.before = failing('GET personalization-plan', { once: true })
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    await chooseLinearAlgebra(page)
    await page.getByRole('alert').first().waitFor()
    await page.goBack()
    await question(page, COURSES)
    await addBiology(page)
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === 'DE-HE G9 SekII Mathematik GK Physik LK Biologie LK', `and the school keeps what it has: ${apiMetrics.course(existingLearnerId)}`)
    // Meanwhile another device adds a subject. The next answer here does not take it away.
    apiMetrics.before = failing('POST personalization-rewind', { once: true })
    await press(page, 'Niveaus')
    await chooseLevel(page, 'Biologie', 'Grundkurs')
    await press(page, 'Weiter')
    await page.getByRole('alert').first().waitFor()
    apiMetrics.elsewhere(existingLearnerId, GYMNASIUM, schoolOf({ ...school, subjects: [{ id: MATHS, profile: 'GK' }, { id: PHYSICS, profile: 'LK' }, { id: BIOLOGY, profile: 'LK' }, { id: ECONOMICS, profile: 'GK' }] }))
    await page.goBack()
    await chooseLevel(page, 'Physik', 'Grundkurs')
    await press(page, 'Weiter')
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === 'DE-HE G9 SekII Mathematik GK Physik GK Biologie GK Wirtschaftswissenschaften GK', `both answers count, and the other subject stays: ${apiMetrics.course(existingLearnerId)}`)
    // The server has taken the last call, and only its answer is lost. The next answer knows that.
    await openAgain(learner, withoutLevels())
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    apiMetrics.before = failing('POST personalization-options', { from: 4, once: true, as: 'lost' })
    await press(page, 'Biologie')
    await press(page, 'Weiter')
    await page.getByRole('alert').first().waitFor()
    await page.goBack()
    await question(page, COURSES)
    await press(page, 'Physik')
    await press(page, 'Weiter')
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === 'DE-HE G9 SekI Mathematik Biologie', `one subject joins and the other one leaves: ${apiMetrics.course(existingLearnerId)}`)
    // The same when the next answer leads to another question first.
    await openAgain(learner, schoolOf(school))
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    apiMetrics.before = failing('POST personalization-options', { from: 4, once: true, as: 'lost' })
    await addBiology(page)
    await page.getByRole('alert').first().waitFor()
    await page.goBack()
    await page.goBack()
    await question(page, COURSES)
    await press(page, 'Biologie')
    await press(page, 'Wirtschaftswissenschaften')
    await press(page, 'Weiter')
    await chooseLevel(page, 'Wirtschaftswissenschaften', 'Grundkurs')
    await press(page, 'Weiter')
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === `${EXISTING} Wirtschaftswissenschaften GK`, `the other subject takes its place: ${apiMetrics.course(existingLearnerId)}`)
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
    await leave(page)
    await startPage(page).click()
    await ready(page)
    assert((await ownCourse(page)).join().includes('Lineare Algebra'), `the tab keeps its own learner: ${(await ownCourse(page)).join()}`)
    assert((await storedId(page)).remembered === existingLearnerId && (await storedId(page)).tab === generatedLearnerId && apiMetrics.createRequests === 1, 'and the browser still remembers the other one')
  }, { remembered: existingLearnerId }),

  () => scenario('„Jetzt lernen“ goes on with an answer that was still on its way', async ({ page, apiMetrics }) => {
    const save = held('PUT curriculum')
    await press(page, 'Anderes Curriculum')
    await question(page, COURSES)
    apiMetrics.before = save.before
    await chooseLinearAlgebra(page)
    await save.waits()
    apiMetrics.before = undefined
    await leave(page)
    await startPage(page).click()
    await ready(page)
    assert(apiMetrics.course(existingLearnerId) === LINEAR_ALGEBRA && apiMetrics.createRequests === 0, `the course is taken: ${apiMetrics.course(existingLearnerId)}`)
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

  () => scenario('nor does the page after the general editor', async ({ page, apiMetrics }) => {
    apiMetrics.elsewhere(otherLearnerId, GYMNASIUM, schoolOf({ subjects: [{ id: MATHS, profile: 'GK' }], stage: 'SekII', jurisdiction: 'DE-NW', durationModel: 'G9' }, true))
    await press(page, 'Bundesland')
    await press(page, 'Saarland')
    await page.getByRole('button', { name: 'Mit Erweiterung' }).waitFor()
    await page.getByRole('button', { name: /stage/u }).click()
    await page.waitForTimeout(300)
    await page.goBack()
    await question(page, LAND)
    await page.waitForTimeout(300)
    assert(apiMetrics.course(otherLearnerId) === 'DE-SL G9 ', `going back answers nothing: ${apiMetrics.course(otherLearnerId)}`)
  }, { remembered: otherLearnerId }),

  () => scenario('a curriculum that the server does not take is asked for only once', async ({ page, apiMetrics }) => {
    apiMetrics.keepsCurriculum = true
    await chooseLinearAlgebra(page)
    await page.getByText('Deine Auswahl konnte nicht gespeichert werden').waitFor()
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
