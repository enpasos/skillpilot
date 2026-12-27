// SPDX-License-Identifier: Apache-2.0
/**
 * „Lernkarte erkunden“ of a school course on the real application, without a backend: the catalogs and the course's view
 * come from this working copy. Used by the measurement of the map (measureSchoolCourseMap.ts) and by its test.
 */
import { readFileSync, realpathSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { chromium, type Browser, type Page } from 'playwright'
import { createServer } from 'vite'
import type { SkillLandscape } from '../../src/landscapeTypes'
import { courseView, schoolCourses } from '../generateSchoolBuildingBlockStatus'
import type { WholeCourseKey } from './schoolCourseQuality'
import { readUnitMapMaterials } from './unitLearningMaterialCatalog'

export type MapLanguage = 'de' | 'en'
export type MapSize = { width: number; height: number }
export type SchoolCourseMapPage = { subject: string; course: WholeCourseKey; language: MapLanguage; size: MapSize }

const repository = fileURLToPath(new URL('../../../', import.meta.url))

/** The application on a free port, and one browser for all pages. */
export async function openSchoolCourseMaps() {
  const cacheDir = await mkdtemp(join(tmpdir(), 'skillpilot-school-map-'))
  const server = await createServer({
    root: join(repository, 'app'), configFile: false, cacheDir, logLevel: 'error',
    define: { 'import.meta.env.VITE_API_BASE': JSON.stringify(''),
      __UNIT_MAP_LEARNING_MATERIALS__: JSON.stringify(readUnitMapMaterials(join(repository, 'curricula'))) },
    plugins: [react(), tailwindcss(), {
      name: 'school-map-no-service-worker',
      resolveId(source) { if (source === 'virtual:pwa-register') return '\0school-map-pwa' },
      load(source) { if (source === '\0school-map-pwa') return 'export const registerSW = () => () => {}' },
    }],
    optimizeDeps: { entries: ['index.html'], include: ['react/jsx-dev-runtime'] },
    // A slim working copy links node_modules to another checkout. Without its real path the fonts of the formulas are refused.
    server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, fs: { allow: [repository, realpathSync(join(repository, 'app/node_modules'))] } },
  })
  await server.listen()
  const address = server.httpServer?.address()
  if (!address || typeof address === 'string') throw new Error('The application has no port')
  const origin = `http://127.0.0.1:${address.port}`
  const catalogs = new Map(schoolCourses.map(source => [source.subject,
    JSON.parse(readFileSync(join(repository, 'curricula/DE/Gymnasium/canonical', source.catalog), 'utf8')) as SkillLandscape] as const))
  const browser: Browser = await chromium.launch({ headless: true })
  // The backend delivers an English session the English titles and texts where a goal has them.
  const english = <T extends object>(entry: T) => {
    const { title, titleEn, description, descriptionEn } = entry as Record<string, string | undefined>
    return { ...entry, title: titleEn ?? title, description: descriptionEn ?? description }
  }
  const inEnglish = [...catalogs.values()].map(catalog => ({ ...english(catalog), goals: catalog.goals.map(english) }))

  /** A page with the map of one course on its top level, what went wrong on it so far and what it asked the backend. */
  async function open({ subject, course, language, size }: SchoolCourseMapPage): Promise<{ page: Page; errors: string[]; requests: string[] }> {
    const catalog = catalogs.get(subject), view = courseView(subject, course)
    if (!catalog) throw new Error(`${subject} is no subject with a school course`)
    const context = await browser.newContext({ viewport: size, hasTouch: size.width < 760, reducedMotion: 'reduce', serviceWorkers: 'block',
      locale: language === 'de' ? 'de-DE' : 'en-GB' })
    await context.addInitScript(value => localStorage.setItem('skillpilot_lang', value), language)
    // tsx marks named functions with this helper, also those that run in the page.
    await context.addInitScript('globalThis.__name = value => value')
    const errors: string[] = [], requests: string[] = []
    await context.route('**/*', async route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin) return /^(blob|data):/.test(url.href) ? route.continue() : route.abort()
      if (!url.pathname.startsWith('/api/')) return route.continue()
      requests.push(`${route.request().method()} ${url.pathname}`)
      if (url.pathname === `/api/ui/landscapes/${catalog.landscapeId}/closure`) return route.fulfill({ json: language === 'en' ? inEnglish : [...catalogs.values()] })
      if (url.pathname === '/api/ui/composition-views/match' && url.searchParams.get('landscapeId') === catalog.landscapeId) return route.fulfill({ json: view })
      return route.fulfill({ status: 404, json: {} })
    })
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(`${origin}/explorer?l=${catalog.landscapeId}&course=${course}&map=1`)
    await page.locator('.lum-canvas[aria-busy="false"] .react-flow__node').first().waitFor({ timeout: 120_000 })
    return { page, errors, requests }
  }
  return { open, landscapeId: (subject: string) => catalogs.get(subject)?.landscapeId, close: async () => {
    await browser.close()
    await server.close()
    await rm(cacheDir, { recursive: true, force: true })
  } }
}
