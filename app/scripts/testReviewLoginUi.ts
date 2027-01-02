import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { startViteTestServer } from './viteTestServer'

const appRoot = fileURLToPath(new URL('../', import.meta.url))
const server = await startViteTestServer(appRoot, 'index.html', { plugins: [{
  name: 'review-test-service-worker',
  resolveId: source => source === 'virtual:pwa-register' ? '\0review-test-sw' : undefined,
  load: id => id === '\0review-test-sw' ? 'export const registerSW = () => {}' : undefined,
}] })
let browser
try {
  const recipes = JSON.parse(await readFile(new URL('../../ai/openai plugin/skillpilot-coach/submission/review-recipes.json', import.meta.url), 'utf8'))
  const template = await readFile(new URL('../index.html', import.meta.url), 'utf8')
  browser = await chromium.launch({ args: ['--disable-dev-shm-usage', '--no-sandbox'] })
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] })
  const page = await context.newPage()
  const ordinary = randomUUID()
  const token = randomUUID()
  const sessionId = 'sps_' + randomBytes(32).toString('base64url')
  const prompt = 'Use SkillPilot Coach and continue.\nlearningSessionId: ' + sessionId
  await page.addInitScript(id => {
    localStorage.setItem('skillpilot_id', id)
    localStorage.setItem('skillpilot_role', 'learner')
    localStorage.setItem('skillpilot_learner_landscape', 'ordinary-curriculum')
    sessionStorage.setItem('skillpilot_openai_mcp_eligibility_confirmed', id)
  }, ordinary)
  const apiCalls: string[] = []
  let off = true
  let created = 0
  let sampleId = ''
  let launches = 0
  await page.route('**/review/P1*', route => route.fulfill({ contentType: 'text/html', body: template }))
  await page.route('**/api/**', async route => {
    const path = new URL(route.request().url()).pathname
    const method = route.request().method()
    apiCalls.push(method + ' ' + path)
    if (path === '/api/ui/review/cases') {
      if (off) return route.fulfill({ status: 404 })
      if (route.request().headers().authorization !== 'Bearer ' + token) return route.fulfill({ status: 401 })
      return route.fulfill({ json: { entranceId: 'example', cases: Object.entries(recipes).map(([id, value]) => {
        const recipe = value as { language: string }
        return { id, title: 'Portal case ' + id, preparedState: 'Prepared sample.', reviewPageDe: { title: 'Beispielfall ' + id, preparedState: 'Vorbereitetes Profil.' }, language: recipe.language, recipe }
      }) } })
    }
    if (path === '/api/ui/review/sign-in') return route.fulfill({ json: { token } })
    if (path === '/api/ui/learners' && method === 'POST') {
      created++
      sampleId = randomUUID()
      return route.fulfill({ json: { state: { skillpilotId: sampleId } } })
    }
    const base = '/api/ui/learners/' + sampleId
    if (path === base + '/curriculum' || path === base + '/preferences') return route.fulfill({ status: 204 })
    if (path === base + '/planned') return route.fulfill({ json: { goals: ['course-opening'] } })
    if (path === base && method === 'GET') return route.fulfill({ json: { selectedCurriculum: recipes.P1.curriculumId, ...recipes.P1.preferences } })
    if (path === base && method === 'DELETE') {
      assert.deepEqual(route.request().postDataJSON(), { confirmationSkillpilotId: sampleId })
      return route.fulfill({ status: 204 })
    }
    if (path === base + '/landscapes/' + recipes.P1.curriculumId + '/closure') return route.fulfill({ json: [{
      landscapeId: recipes.P1.curriculumId, title: 'Linear Algebra', goals: [{ id: 'course-opening', title: 'Start Linear Algebra' }],
    }] })
    if (path === base + '/openai/v1/launch') {
      launches++
      assert.deepEqual(route.request().postDataJSON(), {
        client: 'chatgpt-desktop-beta', communicationLocale: 'en', selectedCurriculum: recipes.P1.curriculumId, providerEligibilityConfirmed: true,
      })
      return route.fulfill({ json: { prompt, webUrl: 'https://chatgpt.com/', learningSessionId: sessionId, expiresAt: new Date(Date.now() + 86400000).toISOString() } })
    }
    return route.fulfill({ status: 404 })
  })

  await page.goto(server.baseUrl + '/review/P1?learnerId=' + ordinary)
  await page.getByText('The review entrance is not available.').waitFor()
  assert.equal(await page.getByRole('textbox').count(), 0)
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex, nofollow')
  off = false
  await page.reload()
  await page.getByRole('button', { name: 'Sign in', exact: true }).waitFor()
  await page.getByRole('button', { name: 'DE', exact: true }).click()
  await page.getByLabel('Benutzername').fill(randomUUID())
  await page.getByLabel('Passwort').fill(randomUUID())
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await page.getByRole('heading', { name: 'P1 · Beispielfall P1' }).waitFor()
  await page.getByText('Vorbereitetes Profil.').waitFor()
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  await page.getByRole('button', { name: 'Prepare this sample' }).click()
  await page.getByText('Linear Algebra', { exact: true }).waitFor()
  assert.equal(created, 1)
  assert.equal(launches, 0)
  await page.reload()
  await page.getByText('Linear Algebra', { exact: true }).waitFor()
  assert.equal(created, 1)
  assert.equal(await page.getByRole('button', { name: 'Start learning' }).count(), 0)
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Accept & Continue' }).click()
  await Promise.all([
    page.waitForEvent('dialog').then(dialog => dialog.dismiss()),
    page.getByRole('button', { name: 'Start learning' }).click(),
  ])
  assert.equal(launches, 0)
  await Promise.all([
    page.waitForEvent('dialog').then(dialog => dialog.accept()),
    page.getByRole('button', { name: 'Start learning' }).click(),
  ])
  await page.getByRole('link', { name: 'Open a new ChatGPT chat.' }).waitFor()
  assert.equal(await page.locator('textarea').inputValue(), prompt)
  await page.getByRole('button', { name: /copy/i }).click()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), prompt)
  assert.equal(launches, 1)
  await page.reload()
  await page.getByRole('button', { name: 'Start learning' }).click()
  // With no confirmation handler, Playwright dismisses a new prompt. This
  // second personal start succeeds using only the review tab's confirmation.
  await page.getByRole('link', { name: 'Open a new ChatGPT chat.' }).waitFor()
  assert.equal(launches, 2)
  assert(!(await page.locator('body').innerText()).includes(sampleId))
  await page.getByRole('button', { name: 'Start this case again' }).click()
  await page.getByText('Linear Algebra', { exact: true }).waitFor()
  assert.equal(created, 2)
  assert.equal(await page.locator('textarea').count(), 0)
  await Promise.all([
    page.waitForEvent('dialog').then(dialog => dialog.dismiss()),
    page.getByRole('button', { name: 'Start learning' }).click(),
  ])
  await page.getByRole('button', { name: 'Delete this sample' }).click()
  await page.getByRole('button', { name: 'Prepare this sample' }).waitFor()
  assert.equal(launches, 2)
  assert(!apiCalls.some(path => path.includes(ordinary)))
  assert.deepEqual(await page.evaluate(() => [
    localStorage.getItem('skillpilot_id'), localStorage.getItem('skillpilot_role'),
    localStorage.getItem('skillpilot_learner_landscape'), sessionStorage.getItem('skillpilot_openai_mcp_eligibility_confirmed'),
    ...Object.keys(sessionStorage).filter(key => key.includes('review_sample')),
  ]), [ordinary, 'learner', 'ordinary-curriculum', ordinary])
  console.log('Review login browser flow, language, confirmations, Web handoff, reset and deletion passed.')
} finally {
  await browser?.close()
  await server.close()
}
