import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { chromium } from 'playwright'
import { startViteTestServer } from './viteTestServer'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../src/utils/curriculumDisplay'
import { centralLearningEvidenceUrl, centralMaturityEvidenceUrl, courseQualityMaturityLevels } from '../src/utils/curriculumQualityStatus'
import type { ChampionRole } from '../src/components/ChampionRoleManager'
import type { ChampionTrial } from '../src/components/CurriculumChampionTrialControls'

/**
 * The management of Champion roles on the curricula page, on the case it was rebuilt for: an
 * account holds two subject roles and a role whose scope was removed, ends the outdated role alone
 * and takes on a role for a course, without typing a SkillPilot ID.
 *
 * `CHAMPION_ROLE_SHOTS=<directory>` writes screenshots of the states for a review by eye.
 */
const shots = process.env.CHAMPION_ROLE_SHOTS
if (shots) mkdirSync(shots, { recursive: true })

const COURSE = 'fixture-linear-algebra'
const OLD_COURSES = 'fixture-old-courses'
const UNIVERSITY = 'fixture-university'
const COURSE_TITLE = 'Lineare Algebra · angelehnt an MIT 18.06 (MIT OpenCourseWare)'
const OLD_COURSES_TITLE = 'Grundlagen · angelehnt an MIT OpenCourseWare (USA, MA)'
const DEVICE_ID = 'abcde-device-learner'

const trial = (state: ChampionTrial['state'], scopeLabel: string, canStart = false): ChampionTrial => ({
  state, scopeLabel, scopeCoverage: 'partial', requiredGoals: 100, practicedGoals: 0, blockingFindings: 0,
  findingsAvailable: true, canStart, canComplete: false,
})
const role = (id: string, curriculumId: string, topicId: string | null, topicTitle: string | null,
  masked: string, roleTrial: ChampionTrial, masteredCount = 0, totalTopicGoals = 100): ChampionRole => ({
  id, curriculumId, topicId, topicTitle, githubId: 'fixture', skillpilotIdMasked: masked, masteredCount,
  totalTopicGoals, issuesCount: 0, pullRequestsCount: 0, trial: roleTrial,
})

const server = await startViteTestServer(fileURLToPath(new URL('../', import.meta.url)), 'scripts/fixtures/curriculaQualityLayoutUi.html', { plugins: [tailwindcss()] })
const browser = await chromium.launch({ headless: true, args: ['--disable-dev-shm-usage', '--no-sandbox'] })
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 1000 } })
  page.setDefaultTimeout(10000)
  await page.addInitScript((deviceId) => {
    if (!localStorage.getItem('skillpilot_lang')) localStorage.setItem('skillpilot_lang', 'de')
    localStorage.setItem('skillpilot_theme', 'light')
    localStorage.setItem('skillpilot_id', deviceId)
  }, DEVICE_ID)

  let roles: ChampionRole[] = [
    role('math-role', CANONICAL_GYMNASIUM_ROOT_ID, 'fixture-mathematics', 'Mathematik', '85511...',
      trial('in_progress', 'Mathematik: persönlicher Umfang'), 558, 971),
    role('physics-role', CANONICAL_GYMNASIUM_ROOT_ID, 'fixture-physics', 'Physik', '85511...',
      trial('in_progress', 'Physik: persönlicher Umfang'), 169, 679),
    // The scope of this role was removed from its curriculum: no title, nothing to count.
    role('outdated-role', OLD_COURSES, 'removed-topic', null, '99cae...', trial('not_started', OLD_COURSES_TITLE), 0, 0),
  ]
  const directoryChampions = (curriculumId: string) => roles.filter((entry) => entry.curriculumId === curriculumId)
  const writes: Array<{ url: string; body: unknown }> = []
  let endStatus = 200
  let registerRefusal: string | null = null

  await page.route('**/api/ui/curricula/champions/me', (route) => route.fulfill({ json: roles }))
  await page.route('**/api/ui/curricula/*/topics', (route) => {
    const curriculumId = new URL(route.request().url()).pathname.split('/').at(-2)
    return route.fulfill({ json: curriculumId === CANONICAL_GYMNASIUM_ROOT_ID
      ? [{ id: 'fixture-mathematics', title: 'Mathematik' }, { id: 'fixture-physics', title: 'Physik' }, { id: 'fixture-chemistry', title: 'Chemie' }]
      : curriculumId === COURSE ? [{ id: 'fixture-part-1', title: 'Teil I · Lineare Gleichungssysteme', titleEn: 'Part I · Linear systems' }] : [] })
  })
  await page.route('**/api/ui/curricula', (route) => route.fulfill({ json: {
    defaultCurriculumId: CANONICAL_GYMNASIUM_ROOT_ID, lastUpdatedAt: '2026-12-03T00:00:00Z', curricula: [
      { curriculumId: CANONICAL_GYMNASIUM_ROOT_ID, title: 'Gymnasium (DE)', subject: '', totalAtomicGoals: 5671, totalMastered: 0,
        qualityStatus: null, topLevelTopics: ['Mathematik', 'Physik', 'Chemie'], champions: directoryChampions(CANONICAL_GYMNASIUM_ROOT_ID),
        subjectQuality: ['mathematics', 'physics', 'chemistry'].map((subject) => ({
          landscapeId: `fixture-${subject}`, subject: subject === 'mathematics' ? 'Mathematik' : subject === 'physics' ? 'Physik' : 'Chemie',
          maturity: 'M7', qualityStatus: subject === 'chemistry' ? 'machine_qa' : 'human_trial_in_progress',
          goals: 1000, atomicGoals: 900, warnings: 0, failures: 0,
        })) },
      { curriculumId: COURSE, title: COURSE_TITLE, titleEn: 'Linear Algebra · aligned with MIT 18.06 (MIT OpenCourseWare)',
        courseQualityProfile: { profileId: 'unit-course-v1', scope: 'full', bindingStatus: 'current', highestVerifiedLevel: 'M9',
          buildingBlocks: { blocks: 38, awardedBlocks: 38 },
          levels: courseQualityMaturityLevels.map(level => ({ level, status: 'verified',
            evidence: [level === 'M8' ? centralMaturityEvidenceUrl : level === 'M9' ? centralLearningEvidenceUrl : 'https://example.test/course-review'] })),
          centralAward: { rulesVersion: 'learning-unit-quality-v2', offeringId: COURSE,
            contentSha256: 'sha256:' + 'a'.repeat(64), projectionSha256: 'sha256:' + 'b'.repeat(64),
            evidenceSha256: 'sha256:' + 'c'.repeat(64), units: 41, understandingGoals: 114, assessments: 37 } },
        subject: 'Mathematics', totalAtomicGoals: 189, totalMastered: 0, qualityStatus: 'machine_qa', champions: directoryChampions(COURSE) },
      { curriculumId: OLD_COURSES, title: OLD_COURSES_TITLE, subject: 'MIT OCW', totalAtomicGoals: 100, totalMastered: 0,
        qualityStatus: 'experimental', champions: directoryChampions(OLD_COURSES) },
      { curriculumId: UNIVERSITY, title: 'Bachelor Mathematik (DE, BY, TUM)', subject: 'Mathematik', totalAtomicGoals: 2485,
        totalMastered: 0, qualityStatus: 'experimental', champions: [] },
    ],
  } }))
  await page.route('**/api/ui/curricula/champions/*/end', (route) => {
    assert.equal(route.request().method(), 'POST')
    const id = new URL(route.request().url()).pathname.split('/').at(-2)
    writes.push({ url: `end:${id}`, body: route.request().postData() })
    if (endStatus !== 200) return route.fulfill({ status: endStatus, json: { status: endStatus, error: 'Internal Server Error' } })
    roles = roles.filter((entry) => entry.id !== id)
    return route.fulfill({ status: 204 })
  })
  await page.route('**/api/ui/curricula/champions/register', (route) => {
    assert.equal(route.request().method(), 'POST')
    const body = route.request().postDataJSON() as { curriculumId: string; topicId: string | null; skillpilotId?: string; learnerFromRoleId?: string }
    writes.push({ url: 'register', body })
    if (registerRefusal) return route.fulfill({ status: 409, json: { errorCode: registerRefusal } })
    const added = role('new-role', body.curriculumId, body.topicId, null, 'abcde...', trial('not_started', COURSE_TITLE, true), 0, 189)
    roles = [...roles, added]
    return route.fulfill({ json: { champion: added } })
  })
  // Nothing but the routes above may be written to.
  await page.route('**/api/ui/learners**', (route) => {
    writes.push({ url: `unexpected:${route.request().url()}`, body: null })
    return route.fulfill({ status: 500, json: {} })
  })

  await page.goto(`${server.baseUrl}/scripts/fixtures/curriculaQualityLayoutUi.html`)
  const area = page.getByRole('region', { name: 'Meine Champion-Rollen', exact: true })
  const cards = area.getByTestId('champion-role')
  await cards.first().waitFor()

  // Every role is shown on its own, with its scope, and can be ended on its own.
  assert.equal(await cards.count(), 3, 'each role has its own card')
  await area.getByText('Angemeldet als @fixture', { exact: true }).waitFor()
  const mathematics = cards.filter({ hasText: 'Gymnasium (DE) · Mathematik' })
  const physics = cards.filter({ hasText: 'Gymnasium (DE) · Physik' })
  const outdated = cards.filter({ hasText: OLD_COURSES_TITLE })
  await mathematics.getByText('Lernfortschritt: 558 / 971 · SkillPilot-ID: 85511...', { exact: true }).waitFor()
  await mathematics.getByText('Menschliche QS läuft', { exact: true }).first().waitFor()
  assert.equal(await area.getByRole('button', { name: 'Rolle beenden', exact: true }).count(), 3, 'one end action per role, none for all at once')
  await outdated.getByText('Veraltet', { exact: true }).waitFor()
  await outdated.getByText('Den Bereich dieser Rolle gibt es im Curriculum nicht mehr, die Rolle erprobt also nichts mehr. Du kannst sie beenden.', { exact: true }).waitFor()
  assert.equal(await outdated.getByRole('region', { name: 'Deine Curriculum-Erprobung', exact: true }).count(), 0, 'an outdated role offers no trial')
  assert.equal(await mathematics.getByRole('region', { name: 'Deine Curriculum-Erprobung', exact: true }).count(), 1, 'a role is tried from its own card')
  assert.equal(await page.locator('form').count(), 0, 'no form is open before a role is added')
  if (shots) await area.screenshot({ path: `${shots}/1-roles.png` })

  // Ending asks once, in the card, and names what happens.
  await outdated.getByRole('button', { name: 'Rolle beenden', exact: true }).click()
  const confirmation = outdated.getByRole('group', { name: 'Beenden der Rolle bestätigen', exact: true })
  await confirmation.getByText(`Rolle „${OLD_COURSES_TITLE}“ beenden?`, { exact: true }).waitFor()
  await confirmation.getByText('Deine anderen Rollen sind nicht betroffen.', { exact: false }).waitFor()
  if (shots) await area.screenshot({ path: `${shots}/2-end-confirmation.png` })
  await confirmation.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  assert.equal(writes.length, 0, 'opening and cancelling the confirmation writes nothing')

  // A failure is said in the card; the role stays.
  endStatus = 500
  await outdated.getByRole('button', { name: 'Rolle beenden', exact: true }).click()
  await outdated.getByRole('button', { name: 'Ja, Rolle beenden', exact: true }).click()
  await outdated.getByRole('alert').getByText('Die Rolle konnte nicht beendet werden. Bitte versuche es erneut.', { exact: true }).waitFor()
  assert.equal(await cards.count(), 3, 'a failed end keeps the role')
  endStatus = 200
  await outdated.getByRole('button', { name: 'Ja, Rolle beenden', exact: true }).click()
  await area.getByTestId('champion-role-notice').getByText(`Die Rolle „${OLD_COURSES_TITLE}“ ist beendet.`, { exact: true }).waitFor()
  // The notice is shown before the roles are read again, so the card is awaited, not assumed.
  await outdated.waitFor({ state: 'detached' })
  assert.equal(await cards.count(), 2, 'only the ended role is gone')
  assert.equal(await mathematics.count(), 1, 'the other roles of the account stay')
  assert.equal(await physics.count(), 1, 'the other roles of the account stay')
  assert.deepEqual(writes.map((write) => write.url), ['end:outdated-role', 'end:outdated-role'], 'exactly the chosen role is ended')
  if (shots) await area.screenshot({ path: `${shots}/3-role-ended.png` })

  // Adding a role: the curricula with automated QA are offered first.
  await area.getByRole('button', { name: 'Rolle hinzufügen', exact: true }).click()
  const form = area.locator('form')
  const choices = form.getByRole('radiogroup', { name: 'Curriculum der neuen Rolle', exact: true }).getByRole('radio')
  const filter = form.getByRole('group', { name: 'QS-Status mindestens', exact: true })
  assert.equal(await filter.getByRole('button', { name: 'Maschinelle QS', exact: true }).getAttribute('aria-pressed'), 'true', 'the filter presets automated QA, as the learning start does')
  assert.equal(await choices.count(), 2, 'experimental curricula are not offered at first')
  await form.getByRole('radio', { name: /^Gymnasium \(DE\)/ }).waitFor()
  await form.getByRole('radio', { name: new RegExp(`^${COURSE_TITLE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) }).waitFor()
  await form.getByTestId('champion-role-summary').getByText('Wähle zuerst ein Curriculum.', { exact: true }).waitFor()
  const submit = form.getByRole('button', { name: 'Rolle übernehmen', exact: true })
  assert(await submit.isDisabled(), 'nothing can be saved before a curriculum is chosen')
  await filter.getByRole('button', { name: 'Alle', exact: true }).click()
  assert.equal(await choices.count(), 4, '"Alle" offers the experimental curricula too')
  await form.getByRole('searchbox', { name: 'Curricula durchsuchen', exact: true }).fill('lineare')
  assert.equal(await choices.count(), 1, 'the search narrows the list by title')
  await choices.first().check()
  await form.getByTestId('champion-role-summary').getByText(`Du übernimmst: ${COURSE_TITLE} · Gesamtes Curriculum`, { exact: true }).waitFor()

  // The learning record is chosen, not typed: this device or an own role.
  const deviceLearner = form.getByRole('radio', { name: 'Die SkillPilot-ID dieses Geräts (abcde...)', exact: true })
  const roleLearner = form.getByRole('radio', { name: 'Wie in meiner Rolle „Gymnasium (DE) · Mathematik“ und 1 weiteren (85511...)', exact: true })
  assert(await deviceLearner.isChecked(), 'the learning record of this device is preselected')
  await roleLearner.check()
  if (shots) await area.screenshot({ path: `${shots}/4-add-role.png` })
  registerRefusal = 'CHAMPION_LEARNER_HOLDS_ROLE'
  await submit.click()
  await form.getByRole('alert').getByText('Dieser Lernstand zählt in diesem Bereich schon für eine andere Champion-Rolle. Wähle einen anderen Lernstand.', { exact: true }).waitFor()
  assert.deepEqual(writes.at(-1), { url: 'register', body: { curriculumId: COURSE, topicId: null, learnerFromRoleId: 'math-role' } },
    'a role lends its learning record by its own id; no SkillPilot ID is sent')
  registerRefusal = null
  await deviceLearner.check()
  await submit.click()
  await area.getByTestId('champion-role-notice').getByText(`Du hast jetzt die Rolle „${COURSE_TITLE} · Gesamtes Curriculum“. Danke für dein Engagement!`, { exact: true }).waitFor()
  assert.deepEqual(writes.at(-1), { url: 'register', body: { curriculumId: COURSE, topicId: null, skillpilotId: DEVICE_ID } })
  assert.equal(await area.locator('form').count(), 0, 'the form closes after the role is taken on')
  // Here too the notice comes before the roles are read again.
  await cards.filter({ hasText: `${COURSE_TITLE} · Gesamtes Curriculum` }).getByText('Maschinelle QS', { exact: true }).waitFor()
  assert.equal(await cards.count(), 3, 'the new role is listed')
  assert.equal(await area.locator('[data-course-maturity="M9"]').count(), 1, 'only the complete current course role gets M9')
  if (shots) await area.screenshot({ path: `${shots}/5-role-added.png` })

  // A scope the account already holds cannot be chosen again.
  await area.getByRole('button', { name: 'Rolle hinzufügen', exact: true }).click()
  await form.getByRole('radio', { name: /^Gymnasium \(DE\)/ }).check()
  const scope = form.getByRole('combobox', { name: '2 · Bereich', exact: true })
  await scope.locator('option', { hasText: 'Chemie' }).waitFor({ state: 'attached' })
  assert.deepEqual(await scope.locator('option').evaluateAll((options) => options.map((option) => [option.textContent, (option as HTMLOptionElement).disabled])), [
    ['Gesamtes Curriculum', false], ['Mathematik (bereits deine Rolle)', true], ['Physik (bereits deine Rolle)', true], ['Chemie', false],
  ])
  await form.getByRole('radio', { name: 'Eine andere SkillPilot-ID', exact: true }).check()
  assert(await submit.isDisabled(), 'another learning record must be named before it can be saved')
  await form.getByRole('button', { name: 'Abbrechen', exact: true }).click()
  assert.equal(writes.length, 4, 'opening, choosing and cancelling write nothing')
  assert(!writes.some((write) => write.url.startsWith('unexpected')), 'the role management creates no learner and reads none')

  // English and a narrow screen.
  await page.evaluate(() => localStorage.setItem('skillpilot_lang', 'en'))
  await page.setViewportSize({ width: 375, height: 812 })
  await page.reload()
  const englishArea = page.getByRole('region', { name: 'My Champion roles', exact: true })
  const englishBadge = englishArea.locator('[data-course-maturity="M9"]')
  await englishBadge.waitFor()
  assert.match(await englishBadge.getAttribute('aria-label') ?? '', /Course QA M9.*Full course/)
  await englishArea.getByRole('button', { name: 'Add a role', exact: true }).click()
  await englishArea.getByRole('radio', { name: /^Linear Algebra · aligned with MIT 18\.06/ }).check()
  await englishArea.getByTestId('champion-role-summary').getByText('You take on: Linear Algebra · aligned with MIT 18.06 (MIT OpenCourseWare) · Entire curriculum', { exact: true }).waitFor()
  const width = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }))
  assert.equal(width.scroll, width.client, 'the role management does not overflow a narrow screen')
  if (shots) await englishArea.screenshot({ path: `${shots}/6-mobile-en.png` })
  await page.close()
} finally {
  await browser.close(); await server.close()
}
console.log('champion role management UI tests passed')
