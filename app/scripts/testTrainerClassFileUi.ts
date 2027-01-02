import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

import { chromium, type Browser } from 'playwright'

import { startViteTestServer } from './viteTestServer'
import { COURSE_PLAN_FILE_KIND } from '../src/coursePlanTypes'
import { CURRENT_TERMS_VERSION } from '../src/utils/legalTermsVersion'

const landscapeId = 'trainer-class-file-landscape'
const studentId = '11111111-1111-4111-8111-111111111111'
const password = 'Sicherer Kurs 12!'
const classSession = {
  id: 'trainer-class-file-local-class',
  name: 'Physik LK 12',
  landscapeId,
  activeFilter: 'LK',
  personalConfig: {
    [landscapeId]: { selected: true, filterId: 'LK' },
  },
  students: [{ id: studentId, name: 'Ada Lovelace', accessMode: 'learner-id' }],
  currentGoalId: 'trainer-class-file-root',
  source: 'local-generated',
}

const rootGoalId = 'trainer-class-file-root'
const landscape = {
  landscapeId,
  locale: 'de-DE',
  subject: 'Physik',
  frameworkId: 'trainer-class-file-test',
  title: 'Physik Klassendateitest',
  description: 'Deterministische Landschaft für den geschützten Klassenexport.',
  filters: [
    { id: 'all', label: 'Alle' },
    { id: 'LK', label: 'Leistungskurs' },
  ],
  goals: [{
    id: rootGoalId,
    title: 'Physik Wurzel',
    description: 'Die lernende Person kann den Testkontext nachvollziehen.',
    core: true,
    weight: 1,
    tags: ['root'],
    dimensionTags: {
      framework: 'trainer-class-file-test',
      demandLevel: 'AB1',
      processCompetencies: [],
      guidingIdeas: [],
      phase: 'GLOBAL',
      area: 'Test',
    },
    requires: [],
    contains: [],
    examples: [],
  }],
}

const source = await import('node:fs/promises').then(({ readFile }) => readFile(
  new URL('../src/views/TrainerView.tsx', import.meta.url),
  'utf8',
))
assert(source.includes('encryptTrainerClassFileContent(fileDialog.course, password)'))
assert(source.includes('classifyTrainerClassFileContent(content)'))
assert(source.includes('decryptTrainerClassFileContent(fileDialog.content, password)'))
assert(source.includes('MAX_TRAINER_CLASS_FILE_SIZE'))
assert(!/skillpilot-class-\$\{/u.test(source), 'the name of the course must not enter the filename')
assert(!/new Blob|createObjectURL/u.test(source), 'the page writes no file itself, so nothing leaves it unencrypted')

const appRoot = fileURLToPath(new URL('../', import.meta.url))
const server = await startViteTestServer(
  appRoot,
  'scripts/fixtures/trainerClassFileUi.html',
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
  const context = await browser.newContext({ locale: 'de-DE', timezoneId: 'Europe/Berlin' })
  await context.addInitScript((seed) => {
    localStorage.setItem('skillpilot_lang', 'de')
    localStorage.setItem('skillpilot_terms_accepted_version', seed.termsVersion)
    localStorage.setItem('skillpilot_role', 'trainer')
    localStorage.setItem('skillpilot_trainer_landscape', seed.landscapeId)
    localStorage.setItem('skillpilot_classes', JSON.stringify([seed.classSession]))
  }, { landscapeId, classSession, termsVersion: CURRENT_TERMS_VERSION })

  const page = await context.newPage()
  const browserErrors: string[] = []
  page.on('pageerror', error => browserErrors.push(error.message))
  await page.route('**/api/ui/**', async (route) => {
    const url = new URL(route.request().url())
    if (url.pathname === '/api/ui/curriculum-catalog') {
      await route.fulfill({ status: 404, body: '' })
      return
    }
    if (url.pathname === '/api/ui/landscapes') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ summaries: [landscape] }),
      })
      return
    }
    if (url.pathname === `/api/ui/landscapes/${landscapeId}/closure`) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([landscape]),
      })
      return
    }
    await route.fulfill({ status: 404, body: '' })
  })

  const courseBox = page.getByRole('button', { name: `Kurs ${classSession.name} öffnen` })
  const openCourse = async () => {
    await courseBox.click()
    await page.getByRole('heading', { level: 1, name: classSession.name }).waitFor()
  }
  const removeCourse = async () => {
    await openCourse()
    await page.getByRole('button', { name: 'Löschen', exact: true }).click()
    const question = page.getByRole('dialog', { name: `Kurs „${classSession.name}“ löschen?` })
    await question.waitFor()
    assert(await question.getByText(/Sichere den Kurs vorher als Datei/u).isVisible(), 'the question says what is lost')
    await question.getByRole('button', { name: 'Löschen', exact: true }).click()
    await page.getByRole('heading', { name: 'Deine Kurse' }).waitFor()
    assert.equal(await courseBox.count(), 0)
  }
  const chooseFile = async (name: string, content: string) => {
    const chooser = page.waitForEvent('filechooser')
    await page.getByRole('button', { name: 'Kurs aus Datei laden' }).click()
    await (await chooser).setFiles({ name, mimeType: 'application/json', buffer: Buffer.from(content) })
  }
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('skillpilot_classes') ?? '[]')) as Promise<Array<typeof classSession>>

  await page.goto(`${server.baseUrl}/scripts/fixtures/trainerClassFileUi.html`)
  await page.getByRole('heading', { name: 'Deine Kurse' }).waitFor()
  await openCourse()

  const save = page.getByRole('button', { name: 'Als Datei sichern' })
  await save.click()
  const exportDialog = page.getByRole('dialog', { name: 'Kurs als Datei sichern' })
  await exportDialog.waitFor()
  assert(await exportDialog.getByText(/Der Kursplan ist nicht in der Datei/u).isVisible(), 'the dialog says what the file does not hold')
  const password1 = exportDialog.getByLabel('Passwort', { exact: true }), password2 = exportDialog.getByLabel('Passwort wiederholen')
  const download = exportDialog.getByRole('button', { name: 'Datei herunterladen' })
  assert.equal(await password1.evaluate(field => field === document.activeElement), true, 'the password can be typed at once')
  await password1.fill('kurz')
  await password2.fill('kurz')
  await download.click()
  assert(
    await exportDialog.getByText('Das Passwort braucht mindestens 15 Zeichen.').isVisible(),
    'the export dialog enforces the stronger class-file password floor',
  )

  await password1.fill(password)
  await password2.fill(`${password}-falsch`)
  await download.click()
  assert(
    await exportDialog.getByText('Die beiden Passwörter stimmen nicht überein.').isVisible(),
    'the export dialog requires password confirmation',
  )

  assert.equal(await password1.getAttribute('type'), 'password')
  await exportDialog.getByRole('button', { name: 'Passwort zeigen' }).click()
  assert.equal(await password1.getAttribute('type'), 'text')
  await exportDialog.getByRole('button', { name: 'Passwort verbergen' }).click()
  await password2.fill(password)
  const downloadPromise = page.waitForEvent('download')
  await download.click()
  const file = await downloadPromise
  assert.match(file.suggestedFilename(), /^skillpilot-class-\d{4}-\d{2}-\d{2}\.skillpilot$/u)
  assert(!file.suggestedFilename().includes('physik'), 'the filename must not expose the class name')
  const stream = await file.createReadStream()
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(Buffer.from(chunk))
  const encryptedContent = Buffer.concat(chunks).toString('utf8')
  assert(encryptedContent.includes('"purpose": "trainer-class"'))
  assert(!encryptedContent.includes(classSession.name), 'the encrypted file must hide the class name')
  assert(!encryptedContent.includes(studentId), 'the encrypted file must hide the SkillPilot ID')
  assert(!encryptedContent.includes(classSession.students[0].name), 'the encrypted file must hide student names')
  assert(!encryptedContent.includes(password), 'the encrypted file must not contain the password')
  await page.getByText('Der Kurs ist als Datei gesichert.').waitFor()
  await exportDialog.waitFor({ state: 'detached' })

  await page.getByRole('button', { name: 'Alle Kurse' }).or(page.getByRole('link', { name: 'Alle Kurse' })).click()
  await removeCourse()

  await chooseFile('geschuetzte-klasse.skillpilot', encryptedContent)
  const importDialog = page.getByRole('dialog', { name: 'Kurs aus Datei laden' })
  await importDialog.waitFor()
  await importDialog.getByText('Gib das Passwort für „geschuetzte-klasse.skillpilot“ ein.').waitFor()
  assert.equal(await importDialog.getByLabel('Passwort wiederholen').count(), 0, 'an existing password is asked for once')
  const password3 = importDialog.getByLabel('Passwort', { exact: true }), load = importDialog.getByRole('button', { name: 'Kurs laden' })
  await password3.fill('Falscher Kurs 12!')
  await load.click()
  const decryptError = importDialog.getByText(/Prüfe das Passwort und ob die Datei vollständig ist/u)
  await decryptError.waitFor()
  assert.deepEqual(await stored(), [])

  await password3.fill(password)
  await decryptError.waitFor({ state: 'hidden' })
  await load.click()
  await courseBox.waitFor()
  assert.deepEqual(
    (await stored())[0],
    classSession,
    'the encrypted class must survive browser import without losing current state',
  )

  // The same course once more takes the place of the first one only after a question.
  const renamed = { ...classSession, name: `${classSession.name} (älter)` }
  await chooseFile('alte-klasse.json', JSON.stringify(renamed))
  const replaceQuestion = page.getByRole('dialog', { name: `Kurs „${renamed.name}“ ersetzen?` })
  await replaceQuestion.waitFor()
  await replaceQuestion.getByRole('button', { name: 'Abbrechen' }).click()
  await replaceQuestion.waitFor({ state: 'hidden' })
  assert.deepEqual(await stored(), [classSession])
  // Somebody came into the course after its file was saved. This browser can hold the only copy of that ID.
  const later = { id: '99999999-2222-4333-8444-555555555555', name: 'Später dabei' }
  await page.evaluate(course => localStorage.setItem('skillpilot_classes', JSON.stringify([course])), { ...classSession, students: [...classSession.students, later] })
  await chooseFile('alte-klasse.json', JSON.stringify(renamed))
  await replaceQuestion.getByText('Wer nur hier mitlernt, bleibt dabei.', { exact: false }).waitFor()
  await replaceQuestion.getByRole('button', { name: 'Ersetzen', exact: true }).click()
  await page.getByRole('button', { name: `Kurs ${renamed.name} öffnen` }).waitFor()
  assert.deepEqual(await stored(), [{ ...renamed, students: [...renamed.students, later] }])
  await chooseFile('alte-klasse.json', JSON.stringify(classSession))
  await page.getByRole('dialog', { name: `Kurs „${classSession.name}“ ersetzen?` }).getByRole('button', { name: 'Ersetzen', exact: true }).click()
  await courseBox.waitFor()

  await removeCourse()
  await chooseFile('alte-klasse.json', JSON.stringify(classSession))
  await courseBox.waitFor()
  assert(
    await page.getByText(/Seine Datei ist alt und noch ungeschützt/u).isVisible(),
    'legacy plaintext import remains possible but is disclosed as unprotected',
  )
  await chooseFile('etwas-anderes.json', '{"purpose":"something else"}')
  await page.getByText(/Aus dieser Datei lässt sich kein Kurs laden/u).waitFor()
  // The other file that a teacher can save here is no damaged one. The page says what it is.
  await chooseFile('kursplan.json', JSON.stringify({ kind: COURSE_PLAN_FILE_KIND, plan: { blocks: [] } }))
  await page.getByText(/^Das ist ein exportierter Kursplan\./u).waitFor()
  assert.deepEqual(await stored(), [classSession])

  let downloadCount = 0
  page.on('download', () => { downloadCount += 1 })
  await openCourse()
  for (const close of [() => exportDialog.getByRole('button', { name: 'Abbrechen' }).click(), () => page.keyboard.press('Escape')]) {
    await save.click()
    await exportDialog.waitFor()
    await close()
    await exportDialog.waitFor({ state: 'detached' })
    assert.equal(await save.evaluate(button => button === document.activeElement), true, 'the focus returns to the button')
  }
  assert.equal(downloadCount, 0, 'cancelling the password dialog must not create a file')
  assert.equal(browserErrors.length, 0, `browser errors:\n${browserErrors.join('\n')}`)

  await context.close()
} finally {
  try {
    await browser?.close()
  } finally {
    await server.close()
  }
}

console.log('trainer class file UI tests passed')
