// SPDX-License-Identifier: Apache-2.0
/**
 * The preview pictures of sent paths: one per example of the learning map and language, and the general one for every
 * other path. The paths come from a running server: npx tsx scripts/makeGoalPathPreviews.ts [http://localhost:8080]
 */
import { mkdirSync, realpathSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import type { GoalPathData } from '../src/utils/goalPath'

const app = fileURLToPath(new URL('../', import.meta.url)), target = join(app, 'public/path-previews')
const backend = (process.argv[2] ?? 'http://localhost:8080').replace(/\/+$/, '')
/** `goalPathExamples` in src/utils/publicLearningMap.ts names the same goals. */
const EXAMPLES = ['eb1ea150', 'f36a5946', 'dc750adf']

const cacheDir = await mkdtemp(join(tmpdir(), 'skillpilot-path-previews-'))
const server = await createServer({ root: app, configFile: false, cacheDir, logLevel: 'error', appType: 'custom',
  plugins: [react(), tailwindcss(), { name: 'preview-page', configureServer(vite) {
    vite.middlewares.use('/preview.html', (_request, response) => {
      void vite.transformIndexHtml('/preview.html', '<!doctype html><html><body style="margin:0"><div id="root"></div><script type="module" src="/scripts/lib/goalPathPreview.tsx"></script></body></html>')
        .then(html => response.setHeader('Content-Type', 'text/html; charset=utf-8').end(html))
    })
  } }],
  optimizeDeps: { entries: ['scripts/lib/goalPathPreview.tsx'] },
  server: { host: '127.0.0.1', port: 0, hmr: false, fs: { allow: [join(app, '..'), realpathSync(join(app, 'node_modules'))] } } })
await server.listen()
const address = server.httpServer!.address() as { port: number }
const browser = await chromium.launch({ headless: true })
try {
  mkdirSync(target, { recursive: true })
  for (const language of ['de', 'en'] as const) for (const [index, id] of EXAMPLES.entries()) {
    const response = await fetch(`${backend}/api/ui/goal-paths/${id}?lang=${language}`)
    if (response.status !== 200) throw new Error(`${backend} has no path ${id} (${response.status})`)
    const data = await response.json() as GoalPathData
    for (const general of index ? [false] : [false, true]) {
      const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
      await page.addInitScript(preview => { window.goalPathPreview = preview }, { data, language, general })
      await page.goto(`http://127.0.0.1:${address.port}/preview.html`)
      await page.locator('.gp-point--target').waitFor({ state: 'attached' })
      await page.evaluate(() => document.fonts.ready)
      const file = `${general ? 'path' : id}.${language}.jpg`
      await page.screenshot({ path: join(target, file), type: 'jpeg', quality: 90 })
      console.log(file)
      await page.close()
    }
  }
} finally {
  await browser.close()
  await server.close()
  await rm(cacheDir, { recursive: true, force: true })
}
