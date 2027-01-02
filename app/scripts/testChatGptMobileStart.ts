import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { chromium, type Browser } from 'playwright'
import { parseChatGptDirectoryUrl } from '../src/coachVariants/openAiMcp/directory'
import { OPENAI_MCP_ELIGIBILITY_SESSION_KEY } from '../src/coachVariants/openAiMcp/providerEligibility'
import { existingLearnerId, generatedLearnerId, installApi, press } from './fixtures/learnerPages'
import { startViteTestServer } from './viteTestServer'
import { CANONICAL_GYMNASIUM_ROOT_ID as curriculum } from '../src/utils/curriculumDisplay'
import { CURRENT_TERMS_VERSION } from '../src/utils/legalTermsVersion'
import { getLegalTermsCopy } from '../src/utils/legalTermsCopy'

// Simulate availability before and after the listing goes live. Neither the
// test listing nor a learner message ever leaves the isolated browser.
const listing = 'https://chatgpt.com/plugins/plugin_test_skillpilot'
for (const unsafe of [
  undefined, '', 'https://chatgpt.com/plugins', listing + '?view=personal', listing + '?prompt=private',
  listing + '#fragment', listing + '/../../c/private', 'https://chatgpt.com.evil.example/plugins/plugin_test',
  'https://viewer@chatgpt.com/plugins/plugin_test', 'https://chatgpt.com/c/thread', 'http://chatgpt.com/plugins/plugin_test',
]) assert.equal(parseChatGptDirectoryUrl(unsafe), null)
assert.equal(parseChatGptDirectoryUrl(listing), listing)
assert.equal(parseChatGptDirectoryUrl(listing + '?open_in_app'), listing + '?open_in_app')
process.env.VITE_API_BASE = ''
async function checkHandoff(browser: Browser, published: boolean) {
  const server = await startViteTestServer(fileURLToPath(new URL('../', import.meta.url)), 'index.html', {
    chatGptDirectoryUrl: published ? listing : '',
    plugins: [...tailwindcss(), {
      name: 'mobile-test-service-worker',
      config: () => ({ envDir: false, publicDir: false }),
      resolveId: source => source === 'virtual:pwa-register' ? '\0mobile-test-sw' : undefined,
      load: id => id === '\0mobile-test-sw' ? 'export const registerSW = () => {}' : undefined,
    }],
  })
  try {
    const html = await readFile(new URL('../index.html', import.meta.url), 'utf8')
    for (const { language, fresh } of [
      { language: 'de', fresh: true },
      { language: 'de', fresh: false },
      { language: 'en', fresh: false },
    ] as const) {
      const id = fresh ? generatedLearnerId : existingLearnerId
      const startTime = Date.now()
      const lifetime = 24 * 60 * 60 * 1000
      function message(time: number) {
        const learningSessionId = 'sps_' + randomBytes(32).toString('base64url')
        const prompt = (language === 'de' ? 'Verwende SkillPilot Coach und fahre fort.' : 'Use SkillPilot Coach and continue.')
          + '\nlearningSessionId: ' + learningSessionId
        return {
          prompt, learningSessionId,
          expiresAt: new Date(time + lifetime).toISOString(),
          webUrl: 'https://chatgpt.com/?q=' + learningSessionId,
        }
      }
      const messages = [message(startTime), message(startTime + lifetime), message(startTime + lifetime)]
      const malformed = message(startTime + lifetime)
      malformed.prompt += '\n' + id
      const { prompt } = messages[0]
      const context = await browser.newContext({
        isMobile: true, hasTouch: true, viewport: { width: language === 'de' ? 360 : 390, height: 800 },
        serviceWorkers: 'block',
        permissions: ['clipboard-read', 'clipboard-write'],
      })
      const page = await context.newPage()
      if (fresh) await page.clock.install({ time: startTime })
      else await page.clock.setFixedTime(startTime)
      page.setDefaultTimeout(15000)
      page.setDefaultNavigationTimeout(60000)
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      await page.addInitScript(data => {
        localStorage.setItem('skillpilot_lang', data.language)
        if (data.fresh) return
        localStorage.setItem('skillpilot_terms_accepted_version', data.terms)
        localStorage.setItem('skillpilot_role', 'learner')
        localStorage.setItem('skillpilot_id', data.id)
        localStorage.setItem('skillpilot_learner_landscape', data.curriculum)
      }, { id, language, fresh, curriculum, terms: CURRENT_TERMS_VERSION })
      const launches: unknown[] = []
      const api = await installApi(page)
      await page.route('**/api/ui/learners/' + id + '/openai/v1/launch', route => {
        launches.push(route.request().postDataJSON())
        return route.fulfill({ json: launches.length === 4 ? malformed : messages[launches.length - 1] })
      })
      const outbound: { url: string; referer?: string; body: string | null }[] = []
      await context.route('**/*', route => {
        const request = route.request()
        const url = new URL(request.url())
        if (url.origin === 'https://chatgpt.com') {
          outbound.push({ url: request.url(), referer: request.headers().referer, body: request.postData() })
          return route.fulfill({ contentType: 'text/html', body: '<title>Mock chat</title>' })
        }
        if (url.origin !== server.baseUrl) return route.abort()
        if (['/', '/faq', '/plugins'].includes(url.pathname)) {
          return route.fulfill({ contentType: 'text/html', body: html })
        }
        // The catalog's unrelated static index stays offline.
        if (url.pathname.startsWith('/api/public/') && url.pathname.endsWith('/plugins/index.json')) {
          return route.fulfill({ status: 404 })
        }
        if (!url.pathname.startsWith('/api/')) return route.continue()
        errors.push('Unexpected request outside the fixture')
        return route.fulfill({ status: 404 })
      })
      const usePicker = published && fresh
      const entry = server.baseUrl + '/?start=coach' + (usePicker ? '' : published ? '&coach=chatgpt' : '&coach=chatgpt-mobile-test')
      if (fresh) {
        await page.goto(server.baseUrl + '/plugins')
        await page.getByTestId('chatgpt-desktop-plugin-guide').waitFor()
        assert.equal(await page.locator('#chatgpt a[href="/?start=coach&coach=chatgpt"]').count(), published ? 1 : 0)
        assert.equal(await page.locator('a[href^="https://chatgpt.com/plugins/"]').count(), 0)
      }
      if (published && language === 'en') {
        await page.goto(server.baseUrl + '/faq')
        const answer = page.locator('details#chatgpt')
        await answer.getByRole('heading', { name: 'How do I set up ChatGPT?', exact: true }).tap()
        await answer.getByRole('link', { name: 'Learn with ChatGPT' }).tap()
      } else {
        await page.goto(entry)
      }
      const panel = page.getByTestId(published ? 'chatgpt-directory-start' : 'chatgpt-mobile-test')
      if (fresh) {
        assert.equal(await panel.count(), 0)
        assert.deepEqual(outbound, [])
        await page.getByRole('checkbox', { name: getLegalTermsCopy(language).acceptanceLabel }).check()
        await page.getByRole('button', { name: getLegalTermsCopy(language).confirmButton }).tap()
        await press(page, 'Mathematik')
        await press(page, 'Weiter')
        await page.getByRole('button', { name: /^Leistungskurs/u }).tap()
        await press(page, 'Hessen')
        await page.getByRole('button', { name: /Abitur nach 13 Jahren/u }).tap()
        await page.getByTestId('new-skillpilot-id').waitFor()
        assert.equal(await page.getByTestId('coach-provider-choice').count(), 0)
        assert.equal(await panel.count(), 0)
        assert.equal(api.createRequests, 1)
        assert.deepEqual(outbound, [])
        await press(page, 'Weiter zum Lerncoach')
      }
      const choice = page.getByTestId('coach-provider-choice')
      await choice.waitFor()
      if (usePicker) await choice.getByRole('radio', { name: /^ChatGPT\b/ }).check()
      await panel.waitFor()
      if (fresh) assert.equal(api.course(id), 'DE-HE G9 SekII Mathematik LK')
      assert.equal(launches.length, 0)
      await page.evaluate(() => window.scrollTo(0, 0))
      if (language === 'de') await page.getByText('Lineare Funktionen erkennen', { exact: true }).waitFor()
      assert.ok(await panel.getByRole('button').evaluate(btn => {
        const rect = btn.getBoundingClientRect()
        return rect.top >= 0 && rect.bottom <= innerHeight && rect.height >= 44
      }), 'The start button needs to be in view after setup.')
      const cockpit = await page.locator('a[href^="/learner?"]').getAttribute('href')
      assert.equal(cockpit, '/learner?l=' + curriculum + (published ? '&coach=chatgpt' : '&coach=chatgpt-mobile-test'))
      const pluginUrl = published ? listing : 'https://chatgpt.com/plugins'
      const setup = panel.getByRole('link')
      assert.equal(await setup.getAttribute('href'), pluginUrl)
      assert.equal(await page.getByTestId('chatgpt-desktop-start').count(), 0)
      await page.evaluate(() => navigator.clipboard.writeText('unchanged'))
      assert.deepEqual(outbound, [])
      if (fresh) {
        const [plugins] = await Promise.all([context.waitForEvent('page'), setup.tap()])
        await plugins.waitForLoadState()
        assert.equal(plugins.url(), pluginUrl)
        assert.equal(await plugins.evaluate(() => window.opener), null)
        assert.deepEqual(outbound.splice(0), [{ url: pluginUrl, referer: undefined, body: null }])
        await plugins.close()
        await page.reload()
        await panel.waitFor()
        assert.equal(api.createRequests, 1)
        assert.equal(launches.length, 0)
        assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'unchanged')
      }
      page.once('dialog', dialog => dialog.dismiss())
      await panel.getByRole('button').tap()
      assert.equal(launches.length, 0)
      page.once('dialog', dialog => dialog.accept())
      await panel.getByRole('button').tap()
      await panel.getByText(/\bLive\b/).waitFor()
      assert.match(await panel.innerText(), /@SkillPilot Coach\b/)
      const copy = panel.getByRole('button', { name: language === 'de' ? 'Startnachricht kopieren' : 'Copy start message' })
      assert.ok(await copy.evaluate(btn => btn.getBoundingClientRect().height >= 44))
      const expectedLaunch = {
        client: published ? 'chatgpt-directory' : 'chatgpt-mobile-test', communicationLocale: language, selectedCurriculum: curriculum,
        providerEligibilityConfirmed: true,
      }
      assert.deepEqual(launches, [expectedLaunch])
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'unchanged')
      assert.equal(await page.locator('a[href^="codex:"], a[href*="sps_"]').count(), 0)
      assert.equal(page.url(), usePicker ? entry + '&coach=chatgpt' : entry)
      assert.equal(context.pages().length, 1)
      assert.deepEqual(outbound, [])
      assert.equal(await panel.locator('textarea').isVisible(), false)
      assert.equal(await panel.locator('textarea').inputValue(), prompt)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
      assert.equal(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]).includes('sps_')), false)
      if (language === 'en') {
        await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
        await copy.tap()
        await panel.getByRole('alert').waitFor()
        assert.equal(await panel.locator('textarea').isVisible(), true)
        assert.equal(await panel.locator('textarea').evaluate(field =>
          field instanceof HTMLTextAreaElement && field.selectionEnd - field.selectionStart === field.value.length), true)
      } else {
        await copy.tap()
        await panel.getByText('Startnachricht kopiert').waitFor()
        assert.equal(await page.evaluate(() => navigator.clipboard.readText()), prompt)
      }
      const openChat = panel.getByRole('link', { name: language === 'de' ? 'ChatGPT öffnen' : 'Open ChatGPT' })
      assert.equal(await openChat.getAttribute('href'), 'https://chatgpt.com/')
      assert.ok(await openChat.evaluate(link => link.getBoundingClientRect().height >= 44))
      const [chat] = await Promise.all([context.waitForEvent('page'), openChat.tap()])
      await chat.waitForLoadState()
      assert.equal(chat.url(), 'https://chatgpt.com/')
      assert.equal(await chat.evaluate(() => window.opener), null)
      assert.deepEqual(outbound.splice(0), [{ url: 'https://chatgpt.com/', referer: undefined, body: null }])
      await chat.close()
      assert.equal(await panel.locator('textarea').inputValue(), prompt)
      // Declining the normal eligibility check must preserve a still usable message.
      await page.evaluate(key => sessionStorage.removeItem(key), OPENAI_MCP_ELIGIBILITY_SESSION_KEY)
      const restart = panel.getByRole('button', { name: language === 'de' ? 'Neue Lernsitzung starten' : 'Start a new learning session' })
      page.once('dialog', dialog => dialog.dismiss())
      await restart.tap()
      assert.equal(await panel.locator('textarea').inputValue(), prompt)
      assert.equal(launches.length, 1)

      if (fresh) {
        await page.clock.fastForward(lifetime)
      } else {
        // Simulate a suspended tab where the timer has not run yet.
        await page.clock.setFixedTime(startTime + lifetime)
        if (language === 'en') {
          assert.equal(await panel.locator('textarea').isVisible(), true)
          if (published) await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
          else await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })))
        } else if (published) {
          await page.evaluate(() => window.dispatchEvent(new Event('focus')))
        } else {
          await page.evaluate(() => navigator.clipboard.writeText('unchanged'))
          await panel.getByRole('button', { name: 'Startnachricht kopiert' }).tap()
          assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'unchanged')
        }
      }
      await panel.getByRole('status').filter({ hasText: /abgelaufen|expired/ }).waitFor()
      assert.equal(await panel.locator('textarea, a').count(), 0)
      assert.equal(launches.length, 1)
      assert.deepEqual(outbound, [])
      page.once('dialog', dialog => dialog.accept())
      await panel.getByRole('button').tap()
      await copy.waitFor()
      assert.equal(await panel.locator('textarea').inputValue(), messages[1].prompt)
      assert.equal(await panel.locator('textarea').isVisible(), false)
      assert.equal(await panel.getByRole('alert').count(), 0)
      assert.deepEqual(launches, [expectedLaunch, expectedLaunch])

      // Replacing a valid message closes the manual copy field and keeps the new one private.
      await panel.locator('summary').tap()
      await panel.locator('textarea').waitFor()
      await restart.tap()
      await panel.locator('textarea').waitFor({ state: 'hidden' })
      assert.equal(await panel.locator('textarea').inputValue(), messages[2].prompt)
      assert.deepEqual(launches, [expectedLaunch, expectedLaunch, expectedLaunch])
      assert.deepEqual(outbound, [])
      assert.equal(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]).includes('sps_')), false)

      // Even if the service accidentally appends the profile ID, the new
      // message must never reach the manual field, clipboard or a chat link.
      if (language === 'de') await page.evaluate(() => navigator.clipboard.writeText('unchanged'))
      await restart.tap()
      await panel.getByRole('alert').waitFor()
      assert.equal(launches.length, 4)
      assert.equal(await panel.locator('textarea').inputValue(), messages[2].prompt)
      assert.equal((await panel.innerText()).includes(id), false)
      assert.equal(await panel.getByRole('link').getAttribute('href'), 'https://chatgpt.com/')
      if (language === 'de') assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'unchanged')
      assert.deepEqual(outbound, [])
      if (!published && fresh) {
        await page.goto(server.baseUrl + '/?start=coach&coach=chatgpt')
        await choice.getByRole('radio', { name: /ChatGPT Desktop/ }).check()
        await page.getByTestId('chatgpt-desktop-start').waitFor()
        assert.equal(await page.getByTestId('chatgpt-directory-start').count(), 0)
      }
      await page.goto(server.baseUrl + '/?start=coach' + (fresh ? '&coach=chatgpt-desktop' : '&chatgptTest=1'))
      await page.getByTestId('chatgpt-desktop-start').waitFor()
      assert.equal(await panel.count(), 0)
      assert.equal(launches.length, 4)
      assert.deepEqual(errors, [])
      await context.close()
    }
    console.log('ChatGPT phone handoff passed in German and English, listing enabled = ' + published)
  } finally {
    await server.close()
  }
}

const browser = await chromium.launch({ args: ['--disable-background-networking', '--disable-dev-shm-usage', '--no-sandbox'] })
try {
  await checkHandoff(browser, false)
  await checkHandoff(browser, true)
} finally {
  await browser.close()
}
