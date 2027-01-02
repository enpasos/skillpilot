import assert from 'node:assert/strict'
import { chromium, type Browser, type Locator } from 'playwright'

import type { ClassSession } from '../src/trainerTypes'
import { wishOf, type CourseWish } from '../src/utils/courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID as ROOT } from '../src/utils/curriculumDisplay'
import { getPublicLandingCopy } from '../src/utils/publicLandingCopy'
import { courseScope } from '../src/utils/trainerCourse'
import { CourseBackend, follow, MATHS, PHYSICS } from './fixtures/courseBackend'
import { courseFor, type TestLearner } from './fixtures/learnerApi'
import { startTrainerPages, type TrainerPage } from './fixtures/trainerPages'

// The learners of a course: how far everybody is, who comes and goes, and the page that hands out the SkillPilot IDs.

const physics: CourseWish = { curriculumId: ROOT, subjects: [{ id: PHYSICS, profile: 'LK' }], stage: 'SekII', jurisdiction: 'DE-HE', durationModel: 'G9' }
const maths: CourseWish = { ...physics, subjects: [{ id: MATHS, profile: 'GK' }] }
const people = (...names: string[]) => names.map(name => ({ id: `id-of-${name.toLowerCase()}`, name }))
const course = (name: string, wish: CourseWish, students: ClassSession['students']): ClassSession => ({ id: `course-${name}`, name, ...courseScope(wish), students })
const UNKNOWN = 'Der Lernstand ist gerade nicht erreichbar.', NO_COURSE = 'Noch nicht fertig eingerichtet.', ELSEWHERE = 'Lernt gerade in einem anderen Kurs.', REFUSED = 'Das Einrichten hat nicht geklappt.'

const row = (page: TrainerPage['page'], name: string) => page.getByTestId(`trainer-learner-id-of-${name.toLowerCase()}`)
const says = (page: TrainerPage['page'], name: string, text: string) => row(page, name).getByText(text, { exact: true }).waitFor()
const press = (page: TrainerPage['page'], name: string) => page.getByRole('button', { name, exact: true }).click()
/** Whoever works with the keyboard goes on from this button and not from the top of the page. */
const keepsKeyboard = async (page: TrainerPage['page'], name: string) => assert(await page.getByRole('button', { name, exact: true }).evaluate(button => button === document.activeElement), `the keyboard is at „${name}“`)
/** The page moves the keyboard with the next frame. */
const waitForKeyboard = async (page: TrainerPage['page'], target: Locator) => { await page.waitForFunction(element => element === document.activeElement, await target.elementHandle()) }
/** Whether the browser would ask before this page is closed or loaded again. */
const asksBeforeClosing = (page: TrainerPage['page']) => page.evaluate(() => !window.dispatchEvent(new Event('beforeunload', { cancelable: true })))
const openCourse = async (page: TrainerPage['page'], name: string) => {
  await press(page, `Kurs ${name} öffnen`)
  await page.getByRole('heading', { name, level: 1, exact: true }).waitFor()
}
const names = (sessions: ClassSession[]) => sessions.map(({ name, students }) => [name, ...students.map(student => student.name)])
/** What the server holds for an ID, in the words of the page. */
const heldBy = ({ course, curriculum }: TestLearner) => { const { seen, ...wish } = wishOf(course.plan(), curriculum ?? ''); return seen && wish }
const writes = ({ api }: TrainerPage) => api.calls.filter(({ call }) => !call.startsWith('GET'))

const { server, open } = await startTrainerPages()
let browser: Browser | null = null

/** How far everybody is. The numbers come from the server alone, and what it does not say is no zero. */
async function progress() {
  const opened = await open(browser!, { viewport: { width: 360, height: 800 }, courses: [course('Physik LK Q1', physics, people('Ada', 'Bela', 'Cem', 'Dina', 'Eva', 'Gil', 'Hana')), course('Mathe GK', maths, people('Finn'))] })
  const { page, api } = opened
  api.add('id-of-ada', { ...courseFor(physics), progress: [1, 601] })
  api.add('id-of-bela', { ...courseFor(physics), progress: [0, 25] })
  api.add('id-of-cem')
  api.add('id-of-dina', { ...courseFor(physics), progress: [31, 30] })
  api.add('id-of-finn', { ...courseFor(maths), progress: [6, 30] })
  api.add('id-of-gil', { curriculum: 'radiation-law' })
  const hana = new CourseBackend(true)
  follow(hana, physics)
  api.add('id-of-hana', { course: hana, curriculum: ROOT })
  const kept = () => page.evaluate(() => ({ ...localStorage, skillpilot_active_class: '' })), before = await kept()
  assert.equal(api.calls.length, 0, 'the list of the courses asks for no learner')
  await openCourse(page, 'Physik LK Q1')

  await says(page, 'Ada', '1 von 601 Lernzielen')
  const bar = page.getByRole('progressbar', { name: 'Lernfortschritt von Ada', exact: true })
  assert.deepEqual(await Promise.all(['aria-valuenow', 'aria-valuemax', 'aria-valuetext'].map(name => bar.getAttribute(name))), ['1', '601', '1 von 601 Lernzielen'])
  await says(page, 'Bela', '0 von 25 Lernzielen')
  // Whoever has no number is told why. Only an ID that the teacher can set up has the button for it.
  await says(page, 'Cem', NO_COURSE)
  await says(page, 'Gil', ELSEWHERE)
  await says(page, 'Hana', 'Wählt beim ersten Öffnen noch selbst.')
  await page.getByRole('button', { name: 'ID einrichten', exact: true }).waitFor()
  // Numbers that do not fit together and an ID that the server does not know are no progress at all.
  await says(page, 'Dina', UNKNOWN)
  await says(page, 'Eva', UNKNOWN)
  assert.equal(await page.getByRole('progressbar').count(), 2)
  const text = await page.getByRole('main').innerText()
  assert(!/626|1 von 626|655/u.test(text), 'the learners of a course are not added up')
  assert(!/id-of-/u.test(text), 'no ID is shown before the teacher asks for it')
  assert.match(text, /auch abgeschlossene Orientierungsziele/u)
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the page fits on a narrow phone')
  assert.deepEqual(writes(opened), [], 'whoever looks at a course changes nothing')
  assert.deepEqual(await kept(), before, 'the progress stays on the server and is stored nowhere')

  // Somebody learns on, here or elsewhere. Other learners are not asked again for that.
  const learned = async (id: string) => page.evaluate(detail => window.dispatchEvent(new CustomEvent('skillpilot:learner-ui-refresh', { detail })), { skillpilotId: id })
  const ada = api.learners.get('id-of-ada')!
  ada.progress = [2, 601]
  await learned('id-of-ada')
  await says(page, 'Ada', '2 von 601 Lernzielen')
  // The other learners of the course are read after Ada.
  await page.locator('button:not([aria-disabled="true"])', { hasText: 'Lernstand aktualisieren' }).waitFor()
  const calls = api.calls.length
  await learned('somebody-else')
  await page.waitForTimeout(250)
  assert.equal(api.calls.length, calls)
  ada.progress = [3, 601]
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await says(page, 'Ada', '3 von 601 Lernzielen')

  // While the page reads again, the last answer stays. Only a failed call takes it away.
  let goOn = () => {}
  api.before = async call => { if (call.startsWith('GET /planning-scope id-of-ada')) await new Promise<void>(resolve => { goOn = resolve }) }
  ada.progress = [4, 601]
  await press(page, 'Lernstand aktualisieren')
  await page.waitForTimeout(150)
  await says(page, 'Ada', '3 von 601 Lernzielen')
  await keepsKeyboard(page, 'Lernstand aktualisieren')
  goOn()
  await says(page, 'Ada', '4 von 601 Lernzielen')
  await keepsKeyboard(page, 'Lernstand aktualisieren')
  api.before = () => 503
  await press(page, 'Lernstand aktualisieren')
  await page.waitForFunction(unknown => [...document.querySelectorAll('.tr-person')].every(person => person.textContent?.includes(unknown)), UNKNOWN)
  assert(!/\d+ von \d+/u.test(await page.getByRole('main').innerText()), 'a failed call shows neither a zero nor an old number')
  api.before = undefined
  await press(page, 'Lernstand aktualisieren')
  await says(page, 'Ada', '4 von 601 Lernzielen')

  // An answer that comes too late belongs to the course that the teacher has left.
  api.before = async call => { if (call.startsWith('GET /planning-scope id-of-bela')) await new Promise<void>(resolve => { goOn = resolve }) }
  await press(page, 'Lernstand aktualisieren')
  await page.waitForTimeout(100)
  await press(page, 'Alle Kurse')
  await openCourse(page, 'Mathe GK')
  goOn()
  api.before = undefined
  await says(page, 'Finn', '6 von 30 Lernzielen')
  await page.waitForTimeout(100)
  assert.deepEqual(await page.locator('.tr-person').allInnerTexts().then(all => all.map(one => one.replace(/\s+/gu, ' ').trim())), ['F Finn 6 von 30 Lernzielen'])

  // A server that says nothing for fifteen seconds counts as out of reach, and the next try helps.
  await page.clock.install()
  api.before = () => new Promise<void>(resolve => { goOn = resolve })
  await press(page, 'Lernstand aktualisieren')
  await page.clock.fastForward(14_000)
  await says(page, 'Finn', '6 von 30 Lernzielen')
  await page.clock.fastForward(1_100)
  await says(page, 'Finn', UNKNOWN)
  goOn()
  api.before = undefined
  await press(page, 'Lernstand aktualisieren')
  await says(page, 'Finn', '6 von 30 Lernzielen')

  // The goals of one learner are one click away.
  await row(page, 'Finn').click()
  await press(page, 'Lernziele ansehen')
  assert.equal(await page.getByTestId('opened').textContent(), `goals ${MATHS} DE-HE id-of-finn`)
  assert.deepEqual(writes(opened), [])
  return opened
}

/** Who belongs to the course. Names stay in this browser; the server learns of a new ID and its course. */
async function comeAndGo() {
  const opened = await open(browser!, { courses: [course('Physik LK Q1', physics, [])] })
  const { page, api, stored } = opened
  await openCourse(page, 'Physik LK Q1')
  await page.getByText('Noch lernt hier niemand mit.', { exact: true }).waitFor()
  assert(!/0 von 0/u.test(await page.getByRole('main').innerText()), 'a course without learners has no progress')
  assert.equal(await page.getByRole('button', { name: 'IDs austeilen', exact: true }).count(), 0)

  // The second ID fails. Who has one belongs to the course already, and the other name stays in the form for the next try.
  await press(page, 'Lernende dazunehmen')
  assert(!await asksBeforeClosing(page), 'without a name nothing would be lost')
  await page.getByLabel('Namen, einer pro Zeile').fill('Ada Lovelace\nBela\n')
  await page.getByText('2 Lernende', { exact: true }).waitFor()
  assert(await asksBeforeClosing(page), 'the typed names are nowhere else')
  let created = 0
  api.before = call => call === 'POST' && ++created === 2 ? 503 : undefined
  await press(page, 'Dazunehmen')
  await page.getByRole('alert').getByText('Die SkillPilot-IDs konnten gerade nicht alle erstellt werden.', { exact: false }).waitFor()
  assert.equal(await page.getByLabel('Namen, einer pro Zeile').inputValue(), 'Bela')
  await keepsKeyboard(page, 'Dazunehmen')
  assert.deepEqual(names(await stored()), [['Physik LK Q1', 'Ada Lovelace']])
  api.before = undefined
  await press(page, 'Dazunehmen')
  await page.getByTestId('trainer-learner-id-2').getByText('0 von 30 Lernzielen', { exact: true }).waitFor()
  await page.getByTestId('trainer-learner-id-1').getByText('0 von 30 Lernzielen', { exact: true }).waitFor()
  await keepsKeyboard(page, 'Lernende dazunehmen')
  assert(!await asksBeforeClosing(page))
  assert.deepEqual([...api.learners.keys()], ['id-1', 'id-2'], 'no ID is left over')
  assert.deepEqual((await stored())[0].students, [{ id: 'id-1', name: 'Ada Lovelace' }, { id: 'id-2', name: 'Bela' }])
  for (const learner of api.learners.values()) assert.deepEqual(heldBy(learner), physics, 'a new ID comes with the course of the others')
  assert(!/ada|lovelace|bela|physik lk q1/iu.test(JSON.stringify(api.calls)), 'neither a name nor the course name leaves the browser')

  // A new name is stored here only, an empty one is none.
  const calls = writes(opened).length, ada = page.getByTestId('trainer-learner-id-1')
  await ada.click()
  await ada.getByText('id-1', { exact: true }).waitFor()
  await press(page, 'Umbenennen')
  const field = page.getByLabel('Neuer Name')
  assert.equal(await field.inputValue(), 'Ada Lovelace')
  await field.fill('  ')
  assert(await ada.getByRole('button', { name: 'Speichern', exact: true }).isDisabled())
  await ada.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await press(page, 'Umbenennen')
  await field.fill(' Ada L. ')
  await field.press('Enter')
  await ada.getByText('Ada L.', { exact: true }).waitFor()
  await keepsKeyboard(page, 'Umbenennen')
  assert.deepEqual(names(await stored()), [['Physik LK Q1', 'Ada L.', 'Bela']])

  // Somebody leaves the course after one question. The SkillPilot ID stays as it is.
  await press(page, 'Aus dem Kurs nehmen')
  const question = page.getByRole('dialog', { name: 'Ada L. aus dem Kurs nehmen?', exact: true })
  await question.getByText('Die SkillPilot-ID und der Lernstand bleiben bestehen.', { exact: false }).waitFor()
  await page.keyboard.press('Escape')
  await question.waitFor({ state: 'detached' })
  assert.equal((await stored())[0].students.length, 2)
  await press(page, 'Aus dem Kurs nehmen')
  await question.getByRole('button', { name: 'Herausnehmen', exact: true }).click()
  await ada.waitFor({ state: 'detached' })
  await waitForKeyboard(page, page.getByTestId('trainer-learner-id-2').locator('summary'))
  assert.deepEqual(names(await stored()), [['Physik LK Q1', 'Bela']])
  assert.equal(writes(opened).length, calls, 'a name or a list of a teacher is no matter of the server')

  // A browser whose storage is full says so and keeps the course as it is.
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full') } })
  const bela = page.getByTestId('trainer-learner-id-2')
  await bela.click()
  await press(page, 'Umbenennen')
  await field.fill('Béla')
  await field.press('Enter')
  await page.getByTestId('messages').getByText('Dieser Browser konnte den Kurs nicht speichern.', { exact: true }).waitFor()
  assert.equal(await field.inputValue(), 'Béla', 'what the teacher has written is not lost')
  assert.deepEqual(names(await stored()), [['Physik LK Q1', 'Bela']])
  return opened
}

/** IDs take their time. The teacher goes on meanwhile, and nothing is lost of it: neither the new names nor what has changed beside them. */
async function meanwhile() {
  const opened = await open(browser!, { courses: [course('Physik LK Q1', physics, people('Ada', 'Bela', 'Cem'))] }), { page, api, stored } = opened
  for (const { id } of people('Ada', 'Bela', 'Cem')) api.add(id, courseFor(physics))
  await openCourse(page, 'Physik LK Q1')
  const field = page.getByLabel('Namen, einer pro Zeile'), ask = async (names: string) => { await press(page, 'Lernende dazunehmen'); await field.fill(names) }
  let goOn = () => {}, asked = 0
  const late = new Promise<void>(resolve => { goOn = resolve })
  // The ID of the first name comes last.
  api.before = call => call === 'POST' && ++asked === 1 ? late : undefined
  await ask('Dina\nEva')
  await press(page, 'Dazunehmen')
  await page.getByTestId('trainer-learner-id-1').getByText('Eva', { exact: true }).waitFor()
  await page.getByRole('status').getByText('SkillPilot-ID 2 von 2 entsteht …', { exact: true }).waitFor()
  await row(page, 'Ada').click()
  await press(page, 'Umbenennen')
  await page.getByLabel('Neuer Name').fill('Ada L.')
  await page.getByLabel('Neuer Name').press('Enter')
  await row(page, 'Ada').getByText('Ada L.', { exact: true }).waitFor()
  await row(page, 'Bela').click()
  await row(page, 'Bela').getByRole('button', { name: 'Aus dem Kurs nehmen', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Herausnehmen', exact: true }).click()
  await row(page, 'Bela').waitFor({ state: 'detached' })
  // The course itself becomes another one, on another page.
  await press(page, 'Ändern')
  await press(page, 'Ändern: Niveau')
  await page.getByRole('button', { name: /^Grundkurs/u }).click()
  await press(page, 'Speichern')
  await page.getByRole('status').getByText('SkillPilot-ID 2 von 2 entsteht …', { exact: true }).waitFor()
  assert.equal(await field.inputValue(), 'Dina\nEva')
  await press(page, 'Alle Kurse')
  assert(await asksBeforeClosing(page), 'whoever closes the browser now loses the ID that is on its way')
  goOn()
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('skillpilot_classes')!)[0].students.length === 4)
  await openCourse(page, 'Physik LK Q1')
  assert.equal(await field.count(), 0, 'a form whose names are all done is closed')
  assert.deepEqual(names(await stored()), [['Physik LK Q1', 'Ada L.', 'Cem', 'Dina', 'Eva']], 'the new learners stand in the order in which they were typed')
  const basic: CourseWish = { ...physics, subjects: [{ id: PHYSICS, profile: 'GK' }] }
  for (const id of ['id-of-ada', 'id-of-cem', 'id-1', 'id-2']) {
    await page.getByTestId(`trainer-learner-${id}`).getByText('0 von 30 Lernzielen', { exact: true }).waitFor()
    assert.deepEqual(heldBy(api.learners.get(id)!), basic, `${id} has the course as it is now`)
  }
  assert.deepEqual(heldBy(api.learners.get('id-of-bela')!), physics, 'who has left gets nothing more')

  // Typed names wait while the teacher looks at something else. They belong to this course.
  await ask('Finn')
  await press(page, 'IDs austeilen')
  await press(page, 'Zum Kurs')
  assert.equal(await field.inputValue(), 'Finn')
  await page.getByRole('main').getByRole('button', { name: 'Abbrechen', exact: true }).click()
  await field.waitFor({ state: 'detached' })
  assert.equal((await stored())[0].students.length, 4)
  // A list of the school has the surname first. Each line is one person, also in the next try after a failure.
  await ask('Müller, Gina\nSchmidt, Hugo')
  await page.getByText('2 Lernende', { exact: true }).waitFor()
  let given = 0
  api.before = call => call === 'POST' && ++given === 1 ? 503 : undefined
  await press(page, 'Dazunehmen')
  await page.getByRole('alert').getByText('Die SkillPilot-IDs konnten gerade nicht alle erstellt werden.', { exact: false }).waitFor()
  assert.equal(await field.inputValue(), 'Müller, Gina')
  await page.getByText('1 Person', { exact: true }).waitFor()
  // The others keep their numbers while the page reads the longer list.
  api.before = call => call.startsWith('GET') ? new Promise<void>(() => {}) : undefined
  await press(page, 'Dazunehmen')
  await field.waitFor({ state: 'detached' })
  await page.getByTestId('trainer-learner-id-4').getByText('Der Kurs wird eingerichtet …', { exact: true }).waitFor()
  await says(page, 'Ada', '0 von 30 Lernzielen')
  api.before = undefined
  assert.deepEqual((await stored())[0].students.slice(4).map(({ name }) => name), ['Schmidt, Hugo', 'Müller, Gina'])
  return opened
}

/** The page with the SkillPilot IDs, to copy and to print. It says how far the setup is and what it could not do. */
async function keys() {
  const opened = await open(browser!, { permissions: ['clipboard-read', 'clipboard-write'], courses: [course('Physik LK Q1', physics, people('Ada', 'Bela', 'Cem'))] })
  const { page, api } = opened
  api.add('id-of-ada', courseFor(physics))
  api.add('id-of-bela')
  // Cem has chosen another curriculum, and that stays.
  api.add('id-of-cem', { curriculum: 'radiation-law' })
  await openCourse(page, 'Physik LK Q1')
  await press(page, 'IDs austeilen')
  await page.getByRole('heading', { name: 'SkillPilot-IDs austeilen', exact: true }).waitFor()
  assert.equal(await page.getByTestId('trainer-keys-state').count(), 0, 'nothing is said about IDs that nobody has just set up')
  const cards = page.locator('.tr-key')
  assert.equal(await cards.count(), 3)
  const printed = (await cards.first().innerText()).replace(/\s+/gu, ' ')
  assert.match(printed, /^Ada Physik LK Q1 · Hessen.* id-of-ada .*„Jetzt lernen“ wählen und diese ID eingeben/u)
  assert(printed.includes(getPublicLandingCopy('de').learning.access.text), 'the card says what a learner needs, in the words of the start page')
  await press(page, 'Alle kopieren')
  await page.getByRole('button', { name: 'Kopiert', exact: true }).waitFor()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'Ada\tid-of-ada\nBela\tid-of-bela\nCem\tid-of-cem')
  await page.evaluate(() => { window.print = () => { document.title = 'printed' } })
  await press(page, 'Drucken')
  assert.equal(await page.title(), 'printed')
  // On paper there is one card per learner and nothing that only works on a screen.
  await page.emulateMedia({ media: 'print' })
  assert.equal(await cards.filter({ visible: true }).count(), 3)
  assert.equal(await page.getByRole('button').filter({ visible: true }).count(), 0)
  assert.equal(await page.getByRole('contentinfo').filter({ visible: true }).count(), 0)
  assert.equal(await cards.first().locator('.lum-course-sign').evaluate(sign => getComputedStyle(sign).getPropertyValue('-webkit-print-color-adjust')), 'exact', 'a browser prints the colour behind the white sign')
  await page.emulateMedia({ media: null })
  // Somebody who joins later needs only one card. After that all of them can be printed again.
  const onPaper = async () => {
    await page.emulateMedia({ media: 'print' })
    const names = await cards.filter({ visible: true }).locator('strong').allInnerTexts()
    await page.emulateMedia({ media: null })
    return names
  }
  await page.evaluate(() => { window.print = () => { document.title = [...document.querySelectorAll('.tr-key:not([data-stays]) strong')].map(name => name.textContent).join() } })
  await press(page, 'Nur die Karte von Bela drucken')
  await page.waitForFunction(() => document.title === 'Bela')
  assert.deepEqual(await onPaper(), ['Bela'])
  assert.equal(await cards.filter({ visible: true }).count(), 3, 'on the screen nobody is missing')
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')))
  await page.waitForFunction(() => !document.querySelector('.tr-key[data-stays]'))
  assert.deepEqual(await onPaper(), ['Ada', 'Bela', 'Cem'])
  await press(page, 'Zum Kurs')

  // Bela's ID still has no course. One click sets it up, and the page says what happened. Cem's choice is none of the teacher's business.
  await says(page, 'Bela', NO_COURSE)
  await says(page, 'Cem', ELSEWHERE)
  let goOn = () => {}
  api.before = async call => { if (call === 'PUT /curriculum id-of-bela') await new Promise<void>(resolve => { goOn = resolve }) }
  await press(page, 'ID einrichten')
  await says(page, 'Bela', 'Der Kurs wird eingerichtet …')
  assert.equal(await page.getByRole('button', { name: 'ID einrichten', exact: true }).count(), 0)
  await press(page, 'IDs austeilen')
  await page.getByTestId('trainer-keys-state').getByText('0 von 1 IDs sind eingerichtet …', { exact: true }).waitFor()
  goOn()
  api.before = undefined
  await page.getByTestId('trainer-keys-state').getByText('Die ID ist eingerichtet. Lernende können sofort beginnen.', { exact: true }).waitFor()
  assert.deepEqual(heldBy(api.learners.get('id-of-bela')!), physics)
  assert.deepEqual(writes(opened).filter(({ id }) => id !== 'id-of-bela'), [], 'only the ID without a course is set up')
  await press(page, 'Zum Kurs')
  await says(page, 'Bela', '0 von 30 Lernzielen')

  // What the server has said before a setup is no news any more. Until it answers again, nobody is told that something is missing.
  api.add('id-of-bela')
  await press(page, 'Lernstand aktualisieren')
  await says(page, 'Bela', NO_COURSE)
  const late = new Promise<void>(resolve => { goOn = resolve })
  api.before = call => call.startsWith('GET /planning-scope id-of-bela') ? late : undefined
  await press(page, 'ID einrichten')
  await says(page, 'Bela', 'Lernstand wird geladen …')
  assert.equal(await page.getByRole('button', { name: 'ID einrichten', exact: true }).count(), 0)
  goOn()
  await says(page, 'Bela', '0 von 30 Lernzielen')
  return opened
}

/** A changed course reaches its IDs. What a learner has chosen stays, and a failure can be repeated. */
async function changedCourse() {
  const opened = await open(browser!, { courses: [course('Physik LK Q1', physics, people('Ada', 'Bela', 'Cem'))] })
  const { page, api, stored } = opened
  const basic: CourseWish = { ...physics, subjects: [{ id: PHYSICS, profile: 'GK' }] }, own: CourseWish = { ...physics, subjects: [{ id: MATHS, profile: 'LK' }, { id: PHYSICS, profile: 'LK' }] }
  api.add('id-of-ada', courseFor(physics))
  api.add('id-of-bela', courseFor(own))
  api.add('id-of-cem', { curriculum: 'radiation-law' })
  await openCourse(page, 'Physik LK Q1')

  // A new name alone is no matter of the server.
  await press(page, 'Ändern')
  await page.getByText('Die SkillPilot-IDs bleiben dieselben und bekommen den geänderten Kurs. Lernergebnisse und was Lernende selbst gewählt haben, bleiben.', { exact: true }).waitFor()
  await page.getByLabel('Name des Kurses').fill('Physik Q1')
  await press(page, 'Speichern')
  await page.getByRole('heading', { name: 'Physik Q1', level: 1, exact: true }).waitFor()
  assert.deepEqual(writes(opened), [])

  // Another level reaches every ID. One that fails says so, and the next click sets it up.
  const change = async (question: string, answer: RegExp) => {
    await press(page, 'Ändern')
    await press(page, `Ändern: ${question}`)
    await page.getByRole('button', { name: answer }).click()
    await press(page, 'Speichern')
    await page.getByRole('heading', { name: 'Physik Q1', level: 1, exact: true }).waitFor()
  }
  const answers = /^POST .* id-of-ada$/u, everything = / id-of-ada$/u
  let refused: RegExp | undefined = answers
  api.before = call => refused?.test(call) ? 503 : undefined
  const readBefore = api.calls.length
  await change('Niveau', /^Grundkurs/u)
  assert.equal((await stored())[0].personalConfig?.[PHYSICS].filterId, 'GK')
  await says(page, 'Ada', REFUSED)
  await says(page, 'Bela', '0 von 30 Lernzielen')
  await says(page, 'Cem', ELSEWHERE)
  const read = api.calls.slice(readBefore).filter(({ call }) => call.startsWith('GET /planning-scope')).length
  // Once when the page opens, which React does twice in a test, and once when all IDs are set up.
  assert(read <= 9, `the list is not read again after each of the IDs; got ${read} calls for 3 learners`)
  await press(page, 'IDs austeilen')
  const state = page.getByTestId('trainer-keys-state')
  await state.getByText('Eine ID konnte nicht eingerichtet werden.').waitFor()
  await state.getByText('Eine Person lernt gerade in einem anderen Kurs, und dabei bleibt es.', { exact: true }).waitFor()
  refused = undefined
  await press(page, 'Noch einmal einrichten')
  await page.locator('.tr-key[data-setup="ready"]').filter({ hasText: 'Ada' }).waitFor()
  assert.equal(await state.getByText('Eine ID konnte nicht eingerichtet werden.').count(), 0)
  assert.deepEqual(heldBy(api.learners.get('id-of-ada')!), basic)
  assert.deepEqual(heldBy(api.learners.get('id-of-bela')!), { ...own, subjects: [{ id: MATHS, profile: 'LK' }, { id: PHYSICS, profile: 'GK' }] }, 'the second subject of a learner stays')
  assert.equal(api.learners.get('id-of-cem')!.curriculum, 'radiation-law')
  await press(page, 'Zum Kurs')

  // Two changes while the server refuses: the next click makes up for both, in their order.
  refused = answers
  await change('Niveau', /^Leistungskurs/u)
  await says(page, 'Ada', REFUSED)
  await change('Bundesland', /^Nordrhein-Westfalen/u)
  await says(page, 'Ada', REFUSED)
  assert.deepEqual(heldBy(api.learners.get('id-of-ada')!), basic)
  refused = undefined
  await press(page, 'ID einrichten')
  await says(page, 'Ada', '0 von 30 Lernzielen')
  assert.deepEqual(heldBy(api.learners.get('id-of-ada')!), { ...physics, jurisdiction: 'DE-NW' })
  assert.deepEqual(heldBy(api.learners.get('id-of-bela')!), { ...own, jurisdiction: 'DE-NW' })
  assert.equal(await page.getByRole('button', { name: 'ID einrichten', exact: true }).count(), 0)
  assert.deepEqual((await stored())[0].students.map(({ id }) => id), ['id-of-ada', 'id-of-bela', 'id-of-cem'], 'the IDs are the same as before')

  // The page is loaded again before the change has reached everybody. It goes on by itself, and then nothing about it is left in the browser.
  const left = () => page.evaluate(() => localStorage.getItem('skillpilot_trainer_setups')), allDone = () => page.waitForFunction(() => localStorage.getItem('skillpilot_trainer_setups') === null)
  await allDone()
  refused = everything
  await change('Niveau', /^Grundkurs/u)
  await says(page, 'Ada', REFUSED)
  assert.match((await left())!, /id-of-ada/u)
  refused = undefined
  await page.reload()
  await says(page, 'Ada', '0 von 30 Lernzielen')
  await allDone()
  assert.deepEqual(heldBy(api.learners.get('id-of-ada')!), { ...basic, jurisdiction: 'DE-NW' })
  // The change of Bela stops halfway, when the server has cleared the answers already. The second subject that Bela had chosen is not lost by the reload.
  refused = /^POST \/personalization-options id-of-bela$/u
  await change('Bundesland', /^Hessen/u)
  await says(page, 'Bela', REFUSED)
  assert.equal(heldBy(api.learners.get('id-of-bela')!)!.subjects, undefined)
  refused = undefined
  await page.reload()
  await says(page, 'Bela', '0 von 30 Lernzielen')
  await allDone()
  assert.deepEqual(heldBy(api.learners.get('id-of-bela')!), { ...own, subjects: [{ id: MATHS, profile: 'LK' }, { id: PHYSICS, profile: 'GK' }] })
  // Who is taken out of the course gets nothing more, and the browser forgets the ID.
  refused = answers
  await change('Niveau', /^Leistungskurs/u)
  await says(page, 'Ada', REFUSED)
  await row(page, 'Ada').click()
  await press(page, 'Aus dem Kurs nehmen')
  await page.getByRole('dialog').getByRole('button', { name: 'Herausnehmen', exact: true }).click()
  await row(page, 'Ada').waitFor({ state: 'detached' })
  assert.doesNotMatch(await left() ?? '', /id-of-ada/u)
  refused = undefined
  await page.reload()
  await says(page, 'Bela', '0 von 30 Lernzielen')
  await allDone()
  assert.deepEqual(heldBy(api.learners.get('id-of-ada')!), basic)
  // A single call that fails is made again. Nobody notices it.
  let fails = 1
  api.before = call => /^POST .* id-of-bela$/u.test(call) && fails-- > 0 ? 503 : undefined
  await change('Niveau', /^Grundkurs/u)
  await allDone()
  assert.deepEqual([heldBy(api.learners.get('id-of-bela')!)!.subjects?.map(({ profile }) => profile), await page.getByText(REFUSED).count()], [['LK', 'GK'], 0])
  return opened
}

/** Two tabs of one browser hold the same courses, and with them the only copy of the SkillPilot IDs. No tab writes over the other. */
async function twoTabs() {
  const opened = await open(browser!, { courses: [course('Physik LK Q1', physics, people('Ada')), course('Mathe GK', maths, people('Finn'))] }), { page, api, stored, openTab } = opened
  api.add('id-of-ada', courseFor(physics))
  api.add('id-of-finn', courseFor(maths))
  const rename = async (tab: TrainerPage['page'], name: string) => {
    await press(tab, 'Ändern')
    await tab.getByLabel('Name des Kurses').fill(name)
    await press(tab, 'Speichern')
    await tab.getByRole('heading', { name, level: 1, exact: true }).waitFor()
  }
  const add = async (name: string, id: string) => {
    await press(page, 'Lernende dazunehmen')
    await page.getByLabel('Namen, einer pro Zeile').fill(name)
    await press(page, 'Dazunehmen')
    await page.getByTestId(`trainer-learner-${id}`).waitFor()
  }
  await openCourse(page, 'Physik LK Q1')
  const other = await openTab()
  await openCourse(other, 'Mathe GK')
  await rename(other, 'Mathe am Montag')
  await add('Bela', 'id-1')
  assert.deepEqual(names(await stored()), [['Physik LK Q1', 'Ada', 'Bela'], ['Mathe am Montag', 'Finn']])
  // A tab that the browser has put to sleep hears nothing of the change. It still starts from what is stored.
  await page.evaluate(() => window.addEventListener('storage', event => event.stopImmediatePropagation(), true))
  await rename(other, 'Mathe am Dienstag')
  await add('Cem', 'id-2')
  assert.deepEqual(names(await stored()), [['Physik LK Q1', 'Ada', 'Bela', 'Cem'], ['Mathe am Dienstag', 'Finn']])
  await press(page, 'Alle Kurse')
  await openCourse(page, 'Mathe am Dienstag')
  // The course that is open in one tab is deleted in the other one. Then there is the list and no empty page.
  await press(page, 'Löschen')
  await page.getByRole('dialog').getByRole('button', { name: 'Löschen', exact: true }).click()
  for (const tab of [page, other]) await tab.getByRole('heading', { name: 'Deine Kurse', exact: true }).waitFor()
  assert.deepEqual(names(await stored()), [['Physik LK Q1', 'Ada', 'Bela', 'Cem']])
  await openCourse(other, 'Physik LK Q1')
  return opened
}

/** A second tab is opened while SkillPilot IDs get a changed course. Both know of it, one works on an ID at a time, and no tab reports a failure. */
async function twoTabsAtOnce() {
  const opened = await open(browser!, { courses: [course('Physik LK Q1', physics, people('Ada', 'Bela'))] }), { page, api, openTab } = opened
  for (const { id } of people('Ada', 'Bela')) api.add(id, courseFor(physics))
  await openCourse(page, 'Physik LK Q1')
  let goOn = () => {}
  const held = new Promise<void>(resolve => { goOn = resolve }), running = new Map<string, number>()
  let most = 0
  api.before = async call => {
    const [, action, id] = call.split(' ')
    if (!action?.startsWith('/personalization-') || !call.startsWith('POST')) return
    running.set(id, (running.get(id) ?? 0) + 1)
    most = Math.max(most, running.get(id)!)
    await held
    await new Promise(resolve => setTimeout(resolve, 30))
    running.set(id, running.get(id)! - 1)
  }
  await press(page, 'Ändern')
  await press(page, 'Ändern: Niveau')
  await page.getByRole('button', { name: /^Grundkurs/u }).click()
  await press(page, 'Speichern')
  await says(page, 'Ada', 'Der Kurs wird eingerichtet …')
  assert(await asksBeforeClosing(page), 'the browser asks while an ID has only half of its course')
  const other = await openTab()
  await openCourse(other, 'Physik LK Q1')
  await says(other, 'Ada', 'Der Kurs wird eingerichtet …')
  goOn()
  for (const tab of [page, other]) for (const name of ['Ada', 'Bela']) await says(tab, name, '0 von 30 Lernzielen')
  assert.equal(most, 1, 'the answers of two tabs never mix')
  for (const { id } of people('Ada', 'Bela')) assert.deepEqual(heldBy(api.learners.get(id)!)?.subjects, [{ id: PHYSICS, profile: 'GK' }])
  for (const tab of [page, other]) assert.deepEqual([await tab.getByText(REFUSED).count(), await asksBeforeClosing(tab)], [0, false])
  assert.equal(await page.evaluate(() => localStorage.getItem('skillpilot_trainer_setups')), null)
  return opened
}

/** What an earlier version has left in this browser. A course that lacks an answer keeps lacking it when only its name changes, and a damaged entry hides no other course. */
async function olderEntries() {
  const old = { id: 'course-old', name: 'Physik', landscapeId: PHYSICS, rootLandscapeId: ROOT, activeFilter: 'DE-HE', personalConfig: { [ROOT]: { selected: true, filterId: 'DE-HE' }, [PHYSICS]: { selected: true } }, students: people('Ada') }
  const damaged = [null, { id: 'half', name: 'Halber Kurs', students: [{ id: 'the-only-copy', name: 'Bela' }] }]
  const opened = await open(browser!, { courses: [...damaged, old] as ClassSession[] }), { page, api } = opened
  api.add('id-of-ada', courseFor(physics))
  const kept = () => page.evaluate(() => JSON.parse(localStorage.getItem('skillpilot_classes')!) as unknown[])
  assert.equal(await page.getByRole('button', { name: /^Kurs .* öffnen$/u }).count(), 1)
  await openCourse(page, 'Physik')
  await press(page, 'Ändern')
  await page.getByLabel('Name des Kurses').fill('Physik am Montag')
  await press(page, 'Speichern')
  await page.getByRole('heading', { name: 'Physik am Montag', level: 1, exact: true }).waitFor()
  assert.deepEqual(await kept(), [{ ...old, name: 'Physik am Montag' }, ...damaged], 'nothing else has changed, and what cannot be read is still there')
  assert.deepEqual(writes(opened), [])
  return opened
}

async function inEnglish() {
  const opened = await open(browser!, { language: 'en', courses: [course('Physics', physics, people('Ada'))] }), { page, api } = opened
  api.add('id-of-ada', { ...courseFor(physics), progress: [2, 30] })
  await press(page, 'Open course Physics')
  await says(page, 'Ada', '2 of 30 learning goals')
  await press(page, 'Hand out IDs')
  const text = await page.getByRole('main').innerText()
  assert(!/Lernstand|Kurs |austeilen|eingeben|Drucken/u.test(text), text)
  // After the last learner has left, the keyboard goes on at the button for a new one.
  await press(page, 'To the course')
  await row(page, 'Ada').click()
  await press(page, 'Take out of the course')
  await page.getByRole('dialog', { name: 'Take Ada out of the course?', exact: true }).getByRole('button', { name: 'Take out', exact: true }).click()
  await waitForKeyboard(page, page.getByRole('button', { name: 'Add learners', exact: true }))
  return opened
}

try {
  browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] })
  for (const part of [progress, comeAndGo, meanwhile, keys, changedCourse, twoTabs, twoTabsAtOnce, olderEntries, inEnglish]) {
    const { page, errors } = await part()
    assert.deepEqual(errors, [], part.name)
    await page.context().close()
  }
  console.log('trainer learners UI tests passed')
} finally {
  await browser?.close()
  await server.close()
}
