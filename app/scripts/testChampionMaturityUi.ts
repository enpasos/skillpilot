import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium, type Page } from 'playwright'
import { createServer } from 'vite'
import { centralLearningEvidenceUrl, centralMaturityEvidenceUrl } from '../src/utils/curriculumQualityStatus'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../src/utils/curriculumDisplay'

/** Exercises the public /curricula route, including the real application shell.
 * CHAMPION_MATURITY_SHOTS=<directory> keeps desktop/mobile DE/EN captures for visual review.
 * CHAMPION_MATURITY_BASE_URL may point at an already running local Vite application.
 */
const appRoot = fileURLToPath(new URL('../', import.meta.url))
const shots = process.env.CHAMPION_MATURITY_SHOTS
if (shots) mkdirSync(shots, { recursive: true })
const app = process.env.CHAMPION_MATURITY_BASE_URL ? null : await createServer({
  root: appRoot, configFile: fileURLToPath(new URL('../vite.config.ts', import.meta.url)),
  logLevel: 'error', server: { host: '127.0.0.1', port: 0 },
})
if (app) await app.listen()
const address = app?.httpServer?.address()
const baseUrl = process.env.CHAMPION_MATURITY_BASE_URL ?? (
  address && typeof address !== 'string' ? `http://127.0.0.1:${address.port}` : null
)
assert(baseUrl, 'the real Vite application exposes a local address')
const browser = await chromium.launch({ headless: true, args: ['--disable-dev-shm-usage', '--no-sandbox'] })

const courseId = '3bdc6a37-9468-50ab-aee4-0a6180db477b'
const levels = Array.from({ length: 9 }, (_, index) => `M${index + 1}`)
const profile = () => ({
  profileId: 'unit-course-v1', scope: 'full', bindingStatus: 'current', highestVerifiedLevel: 'M5',
  levels: levels.map((level, index) => ({
    level, status: index < 5 ? 'verified' : index < 7 ? 'partial' : 'planned',
    evidence: index === 0 ? [
      'https://example.test/quality/review-1', 'https://example.test/quality/review-2',
      'https://example.test/quality/review-1', 'http://example.test/insecure',
      'javascript:alert(1)', '/relative-evidence', 'https://user:secret@example.test/private',
    ] : index < 5 ? ['https://example.test/quality/review'] : [],
  })),
})
const champion = (id: string) => ({
  id, curriculumId: id, githubId: 'render-fixture', masteredCount: 0, totalTopicGoals: 100,
})
const payload = () => ({
  defaultCurriculumId: CANONICAL_GYMNASIUM_ROOT_ID, lastUpdatedAt: '2026-12-12T12:00:00Z',
  curricula: [{
    curriculumId: CANONICAL_GYMNASIUM_ROOT_ID, title: 'Gymnasium (DE)', titleEn: 'Gymnasium (DE)',
    description: 'Curricula für das Gymnasium in Deutschland.', descriptionEn: 'Curricula for German secondary schools.',
    country: 'DE', subject: '', totalAtomicGoals: 200, totalMastered: 0, qualityStatus: null,
    humanTrialSubjectCount: 2, topLevelTopics: ['Mathematik', 'Physik'], topLevelTopicsEn: ['Mathematics', 'Physics'],
    champions: [champion('gym-champion')], subjectQuality: [{
      landscapeId: 'fixture-math', subject: 'Mathematik', maturity: 'M7', qualityStatus: 'human_trial_in_progress',
      goals: 100, atomicGoals: 100, warnings: 0, failures: 0, buildingBlocks: { blocks: 283, awardedBlocks: 18 },
    }, {
      landscapeId: 'fixture-physics', subject: 'Physik', maturity: 'M6', qualityStatus: 'human_trial_completed',
      goals: 100, atomicGoals: 100, warnings: 0, failures: 0,
    }],
  }, {
    curriculumId: courseId, title: 'Lineare Algebra', titleEn: 'Linear Algebra',
    description: 'Ein selbstständiger Kurs mit Lerneinheiten.', descriptionEn: 'A standalone course with learning units.',
    country: 'US', subject: 'Mathematik', totalAtomicGoals: 190, totalMastered: 0,
    qualityStatus: 'machine_qa', qualityMaturity: 'M7', courseQualityProfile: profile(),
    champions: [champion('algebra-champion')], topLevelTopics: ['Lerneinheiten'], topLevelTopicsEn: ['Learning units'],
  }, {
    curriculumId: 'other-course', title: 'Weiterer Universitätskurs', titleEn: 'Another university course',
    description: 'Ein Kurs ohne freigegebenes Reifegradprofil.', descriptionEn: 'A course without an approved maturity profile.',
    country: 'US', subject: 'Physics', totalAtomicGoals: 100, totalMastered: 0,
    qualityStatus: 'machine_qa', qualityMaturity: 'M7', champions: [champion('other-champion')],
    topLevelTopics: [], topLevelTopicsEn: [],
  }],
})

async function checkWithinViewport(page: Page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
    'the complete public route has no horizontal overflow')
  for (const element of await page.locator('[data-course-milestone], [data-maturity-target]').all()) {
    const box = await element.boundingBox()
    const width = page.viewportSize()!.width
    assert(box && box.x >= 0 && box.x + box.width <= width + 1,
      'each milestone and planned target fits the viewport without horizontal clipping')
  }
}

try {
  for (const language of ['de', 'en'] as const) {
    for (const size of ['desktop', 'narrow-desktop', 'mobile'] as const) {
      const page = await browser.newPage({ viewport: size === 'desktop'
        ? { width: 1440, height: 1100 } : size === 'narrow-desktop'
          ? { width: 900, height: 1000 } : { width: 360, height: 812 } })
      page.setDefaultTimeout(15000)
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.addInitScript((lang) => {
        localStorage.setItem('skillpilot_lang', lang)
        localStorage.setItem('skillpilot_theme', 'light')
      }, language)
      const response = payload()
      let writes = 0
      page.on('request', (request) => {
        if (new URL(request.url()).pathname.startsWith('/api/') && request.method() !== 'GET') writes++
      })
      await page.route('**/api/**', (route) => {
        return route.fulfill({ status: 404, json: {} })
      })
      await page.route('**/api/ui/curricula/champions/me', (route) => route.fulfill({ status: 401, json: {} }))
      await page.route('**/api/ui/curricula/*/topics', (route) => route.fulfill({ json: [] }))
      await page.route('**/api/ui/curricula', (route) => route.fulfill({ json: response }))
      await page.goto(`${baseUrl}/curricula`)
      const overview = page.getByTestId('curriculum-quality-overview-card')
      const ladder = page.getByTestId('unit-course-quality-ladder')
      await overview.waitFor()
      await ladder.waitFor()
      assert.equal(new URL(page.url()).pathname, '/curricula', 'test uses the actual public application route')
      assert.equal(await ladder.count(), 1, 'only the course with an explicit supported profile receives its ladder')
      assert.deepEqual(await ladder.locator('[data-course-milestone]').evaluateAll((rows) => rows.map((row) => row.getAttribute('data-course-milestone'))), levels)
      assert.deepEqual(await ladder.locator('[data-course-milestone]').evaluateAll((rows) => rows.map((row) => row.getAttribute('data-evidence-status'))),
        ['verified', 'verified', 'verified', 'verified', 'verified', 'partial', 'partial', 'planned', 'planned'])
      assert.equal(await ladder.locator('[data-course-maturity="M5"]').count(), 1)
      assert.equal(await page.locator('[data-course-maturity="M7"]').count(), 0, 'legacy school maturity never replaces the explicit course evidence')
      for (const level of ['M8', 'M9']) {
        assert.equal(await page.locator(`[data-course-maturity="${level}"], [data-maturity="${level}"]`).count(), 0, `${level} is never awarded without its central proof`)
        const target = overview.locator(`[data-maturity-target="${level}"]`)
        assert.equal(await target.count(), 1)
        assert((await target.innerText()).includes(level === 'M8' ? language === 'de' ? 'Je Kurs' : 'Per course'
          : language === 'de' ? 'Je Baustein' : 'Per building block'))
      }
      assert((await overview.innerText()).includes('M0–M9'))
      assert((await ladder.innerText()).toUpperCase().includes('M1–M9'))
      const readScale = (items: Element[]) => items.map(item => ({
        level: item.textContent, fill: getComputedStyle(item).backgroundColor, ink: getComputedStyle(item).color,
      }))
      const legendBadges = overview.locator('dt > span')
      const courseBadges = ladder.locator('dt > span:first-child')
      const scale = await courseBadges.evaluateAll(readScale)
      assert.deepEqual(scale.map(item => item.level), levels)
      assert.deepEqual(scale, (await legendBadges.evaluateAll(readScale)).slice(1),
        'verified, partial and planned levels use the same scale as the legend')
      assert.equal(new Set(scale.map(item => item.fill)).size, levels.length)
      const subjects = await overview.locator('dd').allTextContents()
      const courses = await ladder.locator('dd > span:first-child').allTextContents()
      for (const [index, level] of levels.entries()) {
        const subject = subjects[index + 1]
        const course = courses[index]
        if (level === 'M2') assert(subject.startsWith(course), 'school M2 adds the state and course check')
        else if (level === 'M5') assert(course.startsWith(subject), 'course M5 adds the independent review')
        else if (['M8', 'M9'].includes(level)) assert(subject.endsWith(course), `school ${level} also says how it is awarded`)
        else assert.equal(subject, course, `${level} shares its criterion across views`)
      }
      const math = page.getByTestId('curriculum-quality-row').filter({ hasText: language === 'de' ? 'Mathematik' : 'Mathematics' })
      const physics = page.getByTestId('curriculum-quality-row').filter({ hasText: language === 'de' ? 'Physik' : 'Physics' })
      assert.equal(await math.locator('[data-maturity="M7"]').count(), 1)
      assert((await math.innerText()).includes(language === 'de' ? 'Menschliche QS läuft' : 'Human QA in progress'))
      assert.equal(await math.locator('.lucide-badge-check').count(), 0, 'ongoing human QA does not give a completion seal')
      assert.equal(await math.getByTestId('building-block-progress').innerText(),
        language === 'de' ? '18 von 283 Bausteinen auf M9' : '18 of 283 building blocks on M9', 'a subject counts its building blocks on M9')
      assert.equal(await physics.getByTestId('building-block-progress').count(), 0, 'a subject without a count claims none')
      assert.equal(await physics.locator('[data-maturity="M6"]').count(), 1)
      assert((await physics.innerText()).includes(language === 'de' ? 'Menschlich erprobt' : 'Human-tested'))
      assert.equal(await physics.locator('.lucide-badge-check').count(), 1, 'completed human QA remains separate from M6')
      await checkWithinViewport(page)
      if (size === 'narrow-desktop') {
        const first = await ladder.locator('[data-course-milestone="M1"]').boundingBox()
        const second = await ladder.locator('[data-course-milestone="M2"]').boundingBox()
        assert(first && second && second.y > first.y && Math.abs(first.x - second.x) < 1,
          'a narrow card uses one readable milestone column even on a desktop viewport')
      }
      if (shots) {
        await overview.screenshot({ path: `${shots}/${language}-${size}-gymnasium.png` })
        await ladder.screenshot({ path: `${shots}/${language}-${size}-linear-algebra.png` })
      }
      if (size === 'desktop') {
        await page.evaluate(() => document.documentElement.classList.replace('light', 'dark'))
        assert.deepEqual(await courseBadges.evaluateAll(readScale), scale, 'course keeps the green scale in dark mode')
        assert.deepEqual((await legendBadges.evaluateAll(readScale)).slice(1), scale, 'legend keeps the green scale in dark mode')
        if (shots) await ladder.screenshot({ path: `${shots}/${language}-desktop-dark-linear-algebra.png` })
        await page.evaluate(() => document.documentElement.classList.replace('dark', 'light'))
      }
      const evidence = ladder.locator('[data-course-milestone="M1"]')
      assert.deepEqual(await evidence.getByRole('link').evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
        ['https://example.test/quality/review-1'], 'only the first safe evidence link is initially exposed')
      const more = evidence.locator('summary')
      assert.equal(await more.innerText(), '+1', 'unsafe and duplicate links are excluded from the additional count')
      await more.click()
      assert.deepEqual(await evidence.getByRole('link').evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
        ['https://example.test/quality/review-1', 'https://example.test/quality/review-2'])
      assert.equal(await evidence.getByRole('link').last().getAttribute('target'), '_blank')
      assert.equal(await evidence.getByRole('link').last().getAttribute('rel'), 'noopener noreferrer')
      assert((await evidence.getByRole('link').last().getAttribute('aria-label'))?.startsWith('M1:'),
        'expanded evidence names the milestone for assistive technology')
      await checkWithinViewport(page)
      if (shots) await evidence.screenshot({ path: `${shots}/${language}-${size}-evidence.png` })
      await more.click()

      // Human trial evidence changes no authored maturity evidence.
      const completedLabel = language === 'de' ? 'Menschlich erprobt' : 'Human-tested'
      const completedBefore = await page.getByText(completedLabel, { exact: true }).count()
      response.curricula[1].qualityStatus = 'human_trial_completed'
      await page.reload()
      await ladder.waitFor()
      assert.equal(await ladder.locator('[data-course-maturity="M5"]').count(), 1)
      assert.equal(await page.getByText(completedLabel, { exact: true }).count(), completedBefore + 1)
      assert.deepEqual(await ladder.locator('[data-course-milestone]').evaluateAll((rows) => rows.map((row) => row.getAttribute('data-evidence-status'))),
        ['verified', 'verified', 'verified', 'verified', 'verified', 'partial', 'partial', 'planned', 'planned'])

      const course = response.curricula[1] as unknown as Record<string, unknown>
      const award = {
        rulesVersion: 'learning-unit-quality-v2', offeringId: courseId,
        contentSha256: 'sha256:' + 'a'.repeat(64), projectionSha256: 'sha256:' + 'b'.repeat(64),
        evidenceSha256: 'sha256:' + 'c'.repeat(64), units: 41, understandingGoals: 114, assessments: 37,
      }
      // The course on its way to M9: its map stands, and some of its building blocks have M9.
      const mapStands = { ...profile(), highestVerifiedLevel: 'M8', centralAward: award,
        buildingBlocks: { blocks: 38, awardedBlocks: 12 },
        levels: levels.map(level => ({ level, status: level === 'M9' ? 'partial' : 'verified', evidence: [level === 'M9'
          ? centralLearningEvidenceUrl : level === 'M8' ? centralMaturityEvidenceUrl : 'https://example.test/course-review'] })) }
      const onTheWay = language === 'de' ? '12 von 38 Bausteinen auf M9' : '12 of 38 building blocks on M9'
      course.courseQualityProfile = mapStands
      await page.reload()
      await ladder.locator('[data-course-maturity="M8"]').waitFor()
      const m8 = ladder.locator('[data-course-milestone="M8"]')
      assert.equal(await m8.getAttribute('data-evidence-status'), 'verified')
      assert.equal(await m8.getByRole('link').getAttribute('href'), centralMaturityEvidenceUrl)
      assert((await m8.getByRole('link').innerText()).includes(language === 'de' ? 'Belegt' : 'Evidenced'))
      assert.equal(await ladder.getByTestId('building-block-progress').innerText(), onTheWay, 'M8 names what is reached of M9')
      const m9 = ladder.locator('[data-course-milestone="M9"]')
      assert.equal(await m9.getAttribute('data-evidence-status'), 'partial')
      assert.equal(await m9.getByRole('link').innerText(), onTheWay)
      const learningHolds = { ...mapStands, highestVerifiedLevel: 'M9', buildingBlocks: { blocks: 38, awardedBlocks: 38 },
        levels: mapStands.levels.map(entry => ({ ...entry, status: 'verified' })) }
      course.courseQualityProfile = learningHolds
      await page.reload()
      await ladder.locator('[data-course-maturity="M9"]').waitFor()
      assert.equal(await m9.getAttribute('data-evidence-status'), 'verified')
      assert.equal(await m9.getByRole('link').getAttribute('href'), centralLearningEvidenceUrl)
      assert((await m9.getByRole('link').innerText()).includes(language === 'de' ? 'Belegt' : 'Evidenced'))
      assert.equal(await ladder.getByTestId('building-block-progress').count(), 0, 'a finished course needs no count')
      if (shots) await ladder.screenshot({ path: `${shots}/${language}-${size}-linear-algebra-m9.png` })
      assert.equal(await overview.locator('[data-course-maturity]').count(), 0)
      assert.equal(await page.getByText(completedLabel, { exact: true }).count(), completedBefore + 1)
      for (const change of [{ centralAward: null }, { centralAward: { ...award, offeringId: 'other-course' } },
        { centralAward: { ...award, evidenceSha256: '' } }, { scope: 'partial' }, { bindingStatus: 'stale' },
        { buildingBlocks: null }, { buildingBlocks: { blocks: 38, awardedBlocks: 37 } },
        { levels: mapStands.levels }]) {
        course.courseQualityProfile = { ...learningHolds, ...change }
        await page.reload()
        await overview.waitFor()
        assert.equal(await page.locator('[data-course-maturity="M8"], [data-course-maturity="M9"]').count(), 0)
      }
      for (const bindingStatus of ['stale', 'unavailable']) {
        course.courseQualityProfile = { ...profile(), bindingStatus }
        await page.reload()
        await ladder.waitFor()
        assert.equal(await page.locator('[data-course-maturity]').count(), 0,
          'noncurrent content bindings never display an awarded course level')
        assert.deepEqual(await ladder.locator('[data-course-milestone]').evaluateAll((rows) => rows.map((row) => row.getAttribute('data-evidence-status'))),
          ['not_evidenced', 'not_evidenced', 'not_evidenced', 'not_evidenced', 'not_evidenced', 'not_evidenced', 'not_evidenced', 'planned', 'planned'])
      }
      course.courseQualityProfile = { ...profile(), scope: 'partial' }
      await page.reload()
      await ladder.waitFor()
      assert((await ladder.locator('[data-course-maturity="M5"]').innerText()).includes(language === 'de' ? 'Teilumfang' : 'Partial scope'),
        'partial coverage is named beside the awarded level')
      course.courseQualityProfile = {
        ...profile(), levels: profile().levels.map((entry) => entry.level === 'M3' ? { ...entry, status: 'partial' } : entry),
      }
      await page.reload()
      await ladder.waitFor()
      assert.equal(await page.locator('[data-course-maturity]').count(), 0,
        'a gap in earlier evidence cannot be presented as a verified M5')

      // No profile, an unsupported profile and an invalid planned level must
      // never acquire course-specific awards from a title, id or legacy badge.
      for (const invalidProfile of [undefined, { ...profile(), profileId: 'unit-course-v99' }, {
        ...profile(), highestVerifiedLevel: 'M8',
        levels: profile().levels.map((entry) => entry.level === 'M8' ? { ...entry, status: 'verified' } : entry),
      }]) {
        course.courseQualityProfile = invalidProfile
        await page.reload()
        await overview.waitFor()
        assert.equal(await page.getByTestId('unit-course-quality-ladder').count(), 0)
        assert.equal(await page.locator('[data-course-maturity]').count(), 0)
      }
      assert.equal(writes, 0, 'viewing QA evidence never sends Champion or learner writes')
      assert.deepEqual(errors, [], 'the normal public route raises no browser runtime errors')
      await page.close()
      console.log(`champion maturity route: ${language} ${size} passed`)
    }
  }
} finally {
  await browser.close()
  await app?.close()
}
console.log('champion maturity M8 targets, explicit course evidence and independent human-trial badges passed')
