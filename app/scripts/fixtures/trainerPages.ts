import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import type { Browser, BrowserContextOptions, Page } from 'playwright'

import type { ClassSession } from '../../src/trainerTypes'
import { startViteTestServer } from '../viteTestServer'
import { learnerApi } from './learnerApi'

// The teacher's courses in a real browser, with the SkillPilot IDs of a small server in memory.

const entry = 'scripts/fixtures/trainerPagesUi.html'

export interface TrainerPage {
  page: Page
  api: ReturnType<typeof learnerApi> & {
    /** Holds a call back or refuses it with a status. A call is named like „GET /planning-scope ada“. */
    before?: (call: string) => Promise<number | void> | number | void
    /** The curricula that can be loaded, by their ID. */
    curricula: Map<string, unknown[]>
  }
  /** The curricula that the page has loaded. */
  loaded: string[]
  /** Everything that the browser has complained about. */
  errors: string[]
  /** The courses as this browser keeps them. */
  stored: () => Promise<ClassSession[]>
  /** Another tab of the same browser. */
  openTab: () => Promise<Page>
}

export async function startTrainerPages() {
  const appRoot = fileURLToPath(new URL('../../', import.meta.url))
  const server = await startViteTestServer(appRoot, entry, { plugins: [tailwindcss(), {
    name: 'learners-with-an-id-of-their-own',
    config: () => ({ define: { 'import.meta.env.VITE_EXISTING_LEARNER_LINKING_ENABLED': JSON.stringify('true'), 'import.meta.env.VITE_API_BASE': JSON.stringify('') } }),
  }] })
  // The page has the addresses of the real site, with a history and a reload of its own.
  const html = (await readFile(`${appRoot}${entry}`, 'utf8')).replace('./trainerPagesUi.tsx', '/scripts/fixtures/trainerPagesUi.tsx')

  const open = async (browser: Browser, { courses = [], language = 'de', ...options }: BrowserContextOptions & { courses?: readonly ClassSession[]; language?: 'de' | 'en' } = {}): Promise<TrainerPage> => {
    const context = await browser.newContext({ locale: 'de-DE', ...options })
    await context.addInitScript(({ courses, language }) => {
      if (localStorage.getItem('skillpilot_lang')) return
      localStorage.setItem('skillpilot_lang', language)
      localStorage.setItem('skillpilot_classes', courses)
    }, { courses: JSON.stringify(courses), language })
    const api: TrainerPage['api'] = { ...learnerApi(), curricula: new Map() }, errors: string[] = [], loaded: string[] = []
    await context.route(({ pathname }) => pathname === '/trainer', route => route.fulfill({ contentType: 'text/html', body: html }))
    await context.route('**/api/ui/**', async route => {
      const request = route.request(), { pathname, searchParams } = new URL(request.url()), [, , , kind, id = '', action = ''] = pathname.split('/')
      if (kind === 'landscapes' && action === 'closure') {
        loaded.push(id)
        return route.fulfill(api.curricula.has(id) ? { contentType: 'application/json', body: JSON.stringify(api.curricula.get(id)) } : { status: 404, body: '' })
      }
      if (kind !== 'learners') return route.fulfill({ status: 404, body: '' })
      const refused = await api.before?.([`${request.method()} ${action && `/${action}`}`.trim(), id, searchParams.get('landscapeId') ?? ''].filter(Boolean).join(' '))
      // A page that has been left takes no answer any more.
      await route.fulfill(refused ? { status: refused, body: '' } : { contentType: 'application/json', ...api.respond(request.url(), request.method(), request.postData()) }).catch(() => undefined)
    })
    const openTab = async () => {
      const page = await context.newPage()
      page.setDefaultTimeout(10_000)
      // The first page waits until the test server has compiled every file of the area.
      page.setDefaultNavigationTimeout(60_000)
      page.on('pageerror', error => errors.push(error.message))
      await page.goto(`${server.baseUrl}/trainer`)
      await page.getByRole('main').waitFor()
      return page
    }
    const page = await openTab()
    return { page, api, errors, loaded, openTab, stored: () => page.evaluate(() => JSON.parse(localStorage.getItem('skillpilot_classes') ?? '[]') as ClassSession[]) }
  }
  return { server, open }
}
