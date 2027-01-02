import assert from 'node:assert/strict'
import { chromium, type Browser } from 'playwright'

import type { TrainerClassCurriculumConfig } from '../src/trainerTypes'
import type { CourseWish } from '../src/utils/courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID as ROOT } from '../src/utils/curriculumDisplay'
import { MATHS, PHYSICS } from './fixtures/courseBackend'
import { courseFor } from './fixtures/learnerApi'
import { startTrainerPages, type TrainerPage } from './fixtures/trainerPages'

// A course for somebody who has a SkillPilot ID already. The ID tells its subjects, and the page changes nothing about it.

const MIA = '11111111-2222-4333-8444-555555555555', NOBODY = '99999999-9999-4999-8999-999999999999', LINEAR_ALGEBRA = '3bdc6a37-9468-50ab-aee4-0a6180db477b'
const wish: CourseWish = { curriculumId: ROOT, subjects: [{ id: MATHS, profile: 'LK' }, { id: PHYSICS, profile: 'GK' }], stage: 'SekII', jurisdiction: 'DE-HE', durationModel: 'G9' }
const subjects: TrainerClassCurriculumConfig = {
  [ROOT]: { selected: true, filterId: 'DE-HE', stage: 'SekII' },
  [MATHS]: { selected: true, filterId: 'LK' },
  [PHYSICS]: { selected: true, filterId: 'GK' },
}

type Page = TrainerPage['page']
const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
const openForm = async (page: Page) => {
  // A browser without courses begins with them, later ones stand in the bar above the courses.
  await page.getByRole('button', { name: /^(Kurs anlegen|Neuer Kurs)$/u }).first().click()
  await page.getByRole('heading', { name: 'Was unterrichtest du?', exact: true }).waitFor()
  await page.getByRole('button', { name: /^Jemand hat schon eine SkillPilot-ID\?/u }).click()
  await page.getByRole('heading', { name: 'Jemanden mit eigener SkillPilot-ID begleiten', exact: true }).waitFor()
}
const fill = async (page: Page, id: string, alias: string) => {
  await page.getByLabel('SkillPilot-ID', { exact: true }).fill(id)
  await page.getByLabel('Name in deiner Ansicht').fill(alias)
}
const title = (page: Page) => page.getByLabel('Name des Kurses')
const row = (page: Page, subject: string) => page.getByRole('listitem').filter({ hasText: subject })

const { server, open } = await startTrainerPages()
let browser: Browser | null = null

/** The form asks for the ID and two names. What is wrong with an ID is said, and nothing is stored for it. */
async function create() {
  const opened = await open(browser!), { page, api, loaded, stored } = opened
  api.add(MIA, { ...courseFor(wish), personalCurriculum: subjects, progress: [12, 30] })
  await openForm(page)
  const form = page.locator('.tr-form'), text = await page.getByRole('main').innerText()
  assert.equal(await form.getByRole('textbox').count(), 3, 'the ID tells its curriculum, so nobody is asked for it')
  assert(!/Einladung|Curriculum|Bundesland/u.test(text), text)
  assert.match(text, /Fächer und Lernstand kommen von dieser ID und bleiben unverändert\./u)
  assert.match(text, /nur in einer passwortverschlüsselten Datei/u, 'the form names the one place outside of this browser')
  assert.match(text, /voller? Zugang/u)
  const create = page.getByRole('button', { name: 'Begleiten', exact: true })
  assert(await create.isDisabled())
  await fill(page, NOBODY, 'Mia')
  assert.equal(await title(page).inputValue(), 'Nachhilfe Mia', 'a name for the course stands ready')

  const says = async (message: string) => {
    await create.click()
    await page.getByRole('alert').getByText(message, { exact: true }).waitFor()
    assert.deepEqual(await stored(), [])
    assert.equal(await page.getByLabel('Name in deiner Ansicht').inputValue(), 'Mia')
  }
  await says('Diese SkillPilot-ID gibt es nicht. Prüfe, ob sie vollständig ist.')
  // An ID that nobody has set up yet has no subject, whether its curriculum is chosen or not.
  const empty = api.add(NOBODY)
  await says('Zu dieser SkillPilot-ID ist noch kein Fach eingerichtet.')
  empty.curriculum = ROOT
  await says('Zu dieser SkillPilot-ID ist noch kein Fach eingerichtet.')
  empty.personalCurriculum = { [ROOT]: { selected: true, filterId: 'DE-HE' } }
  api.before = () => 503
  await says('Die Fächer konnten gerade nicht gelesen werden. Bitte versuche es später noch einmal.')
  api.before = undefined
  await page.getByLabel('SkillPilot-ID', { exact: true }).fill(MIA)
  assert.equal(await page.getByRole('alert').count(), 0, 'a new ID takes the old message away')

  api.calls.length = 0
  await title(page).fill('Einzelbetreuung')
  await create.click()
  await page.getByRole('heading', { name: 'Einzelbetreuung', level: 1, exact: true }).waitFor()
  const [course, ...others] = await stored()
  assert.deepEqual(others, [])
  assert.deepEqual({ ...course, id: '' }, { id: '', name: 'Einzelbetreuung', source: 'existing-learner', landscapeId: MATHS, rootLandscapeId: ROOT, activeFilter: 'DE-HE', personalConfig: subjects,
    students: [{ id: MIA, name: 'Mia', accessMode: 'learner-id' }] })
  assert.equal(api.calls.filter(({ call }) => call === 'GET').length, 1, 'the ID is read once')
  // Its course opens at once, with the progress of every subject.
  await row(page, 'Mathematik').getByText('12 von 30 Lernzielen', { exact: true }).waitFor()
  await row(page, 'Physik').getByText('12 von 30 Lernzielen', { exact: true }).waitFor()
  for (const name of ['Lernende dazunehmen', 'IDs austeilen', 'ID einrichten']) assert.equal(await page.getByRole('button', { name, exact: true }).count(), 0, name)
  await row(page, 'Physik').getByRole('button').click()
  assert.match(await page.getByTestId('opened').innerText(), new RegExp(`^goals ${PHYSICS} `, 'u'))
  assert.deepEqual(loaded, [], 'no curriculum is loaded for that')

  // Back leads to the courses and not into the form that is done.
  await page.goBack()
  await page.getByRole('heading', { name: 'Deine Kurse', exact: true }).waitFor()

  // The same ID once more is the same course. Its names are the new ones.
  await openForm(page)
  await fill(page, ` ${MIA} `, 'Mia K.')
  await create.click()
  await page.getByRole('heading', { name: 'Nachhilfe Mia K.', level: 1, exact: true }).waitFor()
  assert.deepEqual((await stored()).map(({ id, name, students }) => [id, name, students[0].id]), [[course.id, 'Nachhilfe Mia K.', MIA]])

  // Later only the names can be changed. The subjects are read again, and the ID stays hidden.
  subjects[PHYSICS].selected = false
  await press(page, 'Ändern')
  await page.getByRole('heading', { name: 'Bezeichnungen ändern', exact: true }).waitFor()
  assert.equal(await form.getByRole('textbox').count(), 2)
  assert(!(await page.getByRole('main').innerText()).includes(MIA))
  await page.getByLabel('Name in deiner Ansicht').fill('Mia')
  await title(page).fill('Mathe mit Mia')
  await press(page, 'Speichern')
  await page.getByRole('heading', { name: 'Mathe mit Mia', level: 1, exact: true }).waitFor()
  await row(page, 'Mathematik').getByText('12 von 30 Lernzielen', { exact: true }).waitFor()
  assert.equal(await row(page, 'Physik').count(), 0)
  assert.equal((await stored())[0].students[0].name, 'Mia')
  subjects[PHYSICS].selected = true

  assert(api.calls.every(({ call }) => call.startsWith('GET')), 'nothing about the ID is changed')
  assert(!/mia|nachhilfe|einzelbetreuung/iu.test(JSON.stringify(api.calls)), 'neither name leaves the browser')
  return opened
}

/** Whoever leaves the form while the subjects are still being read has created nothing. */
async function leave() {
  const opened = await open(browser!), { page, api, stored } = opened
  api.add(MIA, { ...courseFor(wish), personalCurriculum: subjects })
  let goOn = () => {}, asked = () => {}
  const isAsked = new Promise<void>(resolve => { asked = resolve })
  api.before = () => { asked(); return new Promise<void>(resolve => { goOn = resolve }) }
  await openForm(page)
  await fill(page, MIA, 'Mia')
  await press(page, 'Begleiten')
  await page.getByRole('status').getByText('Die Fächer werden gelesen …', { exact: true }).waitFor()
  await isAsked
  await press(page, 'Zurück')
  await page.getByRole('heading', { name: 'Was unterrichtest du?', exact: true }).waitFor()
  goOn()
  await page.waitForTimeout(150)
  assert.deepEqual(await stored(), [])
  await page.getByRole('heading', { name: 'Was unterrichtest du?', exact: true }).waitFor()
  return opened
}

/** A curriculum without a choice stores nothing about an ID. Then the course is all of it: the curriculum itself or each of its parts. */
async function otherCurricula() {
  const opened = await open(browser!), { page, api, loaded, stored } = opened
  const curriculum = (landscapeId: string, subject: string, contains: string[] = []) => ({ landscapeId, locale: 'de-DE', subject, frameworkId: 'test', title: subject, description: '', filters: [],
    goals: [{ id: `${landscapeId}-root`, title: subject, description: '', core: true, weight: 1, tags: ['root'], requires: [], contains, examples: [] }] })
  const parts = Array.from({ length: 14 }, (_, index) => `part-${index + 1}`)
  api.curricula.set(LINEAR_ALGEBRA, [curriculum(LINEAR_ALGEBRA, 'Mathematics')])
  api.curricula.set('school', [curriculum('school', 'Overview', parts.map(part => `${part}:${part}-root`)), ...parts.map((part, index) => curriculum(part, `Fach ${index + 1}`))])
  const algebra = { ...courseFor({ curriculumId: LINEAR_ALGEBRA }), progress: [3, 9] as [number, number] }, school = { ...courseFor({ curriculumId: 'school' }), progress: [1, 5] as [number, number] }
  api.add(MIA, algebra)
  api.add(NOBODY, { ...school, parts })

  await openForm(page)
  await fill(page, MIA, 'Mia')
  await press(page, 'Begleiten')
  await page.getByRole('heading', { name: 'Nachhilfe Mia', level: 1, exact: true }).waitFor()
  await page.getByText('3 von 9 Lernzielen', { exact: true }).waitFor()
  // The subject of this curriculum is stored as „Mathematics“. People know the course by the name on the start page.
  assert.match(await page.locator('.tr-person').innerText(), /^Lineare Algebra\n/u)
  assert.deepEqual((({ landscapeId, rootLandscapeId, personalConfig }) => ({ landscapeId, rootLandscapeId, personalConfig }))((await stored())[0]), { landscapeId: LINEAR_ALGEBRA, rootLandscapeId: LINEAR_ALGEBRA, personalConfig: { [LINEAR_ALGEBRA]: { selected: true } } })
  await press(page, 'Alle Kurse')
  await openForm(page)
  await fill(page, NOBODY, 'Noah')
  const asked = new Set<string>()
  api.before = call => { if (call.startsWith('GET /planning-scope')) asked.add(call) }
  await press(page, 'Begleiten')
  await page.getByRole('heading', { name: 'Nachhilfe Noah', level: 1, exact: true }).waitFor()
  // Many parts: the first ones are there, the others one click away, and only what is shown is asked for.
  await page.getByText('1 von 5 Lernzielen', { exact: true }).nth(11).waitFor()
  assert.equal(await page.locator('.tr-person').count(), 12)
  assert.equal(asked.size, 12)
  await press(page, '2 weitere Fächer')
  await page.getByText('1 von 5 Lernzielen', { exact: true }).nth(13).waitFor()
  // The next visit loads no curriculum again.
  assert.deepEqual([...new Set(loaded)], [LINEAR_ALGEBRA, 'school'])
  loaded.length = 0
  await press(page, 'Alle Kurse')
  await press(page, 'Kurs Nachhilfe Mia öffnen')
  await page.getByText('3 von 9 Lernzielen', { exact: true }).waitFor()
  assert(!loaded.includes(LINEAR_ALGEBRA))
  assert(api.calls.every(({ call }) => call.startsWith('GET')))
  return opened
}

try {
  browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] })
  for (const part of [create, leave, otherCurricula]) {
    const { page, errors } = await part()
    assert.deepEqual(errors, [], part.name)
    await page.context().close()
  }
  console.log('trainer linked learner UI tests passed')
} finally {
  await browser?.close()
  await server.close()
}
