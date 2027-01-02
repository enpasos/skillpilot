/**
 * The two learning-map figures of the Whitepaper, in German and English:
 *
 *   learning-map-unit         the board of one folder: opening, building blocks and the closing task
 *                             that connects them
 *   learning-map-connections  the board of its first building block with one goal selected: what it
 *                             needs from other units (here a Mathematics goal) and where it is needed later
 *
 * The map is the application's own component on the repository's catalogs and views
 * (fixtures/whitepaperMapCapture.tsx), with a demonstration learning state and no backend.
 * Usage, from app/: npx tsx scripts/captureWhitepaperMap.ts
 * After a run, update docs/legal/ai-transparency-inventory.json with the printed digests.
 */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { chromium, type Page } from 'playwright'
import { createServer } from 'vite'
import { readUnitMapMaterials } from './lib/unitLearningMaterialCatalog'

const appRoot = fileURLToPath(new URL('../', import.meta.url))
const repoRoot = path.resolve(appRoot, '..')
const outDir = process.env.WHITEPAPER_MAP_OUT ?? path.join(repoRoot, 'docs', 'whitepaper')

// The shared basic course in Physics, half-year E1: the folder "Eine Fahrt aus Messdaten vorhersagen"
// and its first building block.
const folder = 'composition:de-de-gym-physics-gk:structure:physics-motion-cart'
const goal = {
  distanceTime: 'ae67bcf1-f3ee-50d6-9a12-25a159dff659',
  opening: 'd848a3f7-b4a8-51f4-8488-709ed645a82e',
  measure: 'ce431132-dfc4-42c2-aff6-bd72035190f8',
  uniform: '971beafa-6ba5-4c82-ac8b-7ebf66eec3dd',
  coordinates: '25593605-5e13-55cc-9a05-8f3d737e15e9', // Mathematics, required by `measure`
  linearFunctions: 'af3d6bff-c5fb-4ec6-a9f0-c0be09fc9186', // Mathematics, required by `uniform`
}
// The Cockpit figure of the Whitepaper a few learning steps later: the folder's opening, the block's
// first goal and the goals these steps require.
const done = [goal.distanceTime, goal.opening, goal.measure, goal.coordinates, goal.linearFunctions]
const text = {
  de: { folder: 'Eine Fahrt aus Messdaten vorhersagen', block: 'Gleichförmige Fahrt im Zeit-Ort-Diagramm',
    needs: 'Lineare Funktionen beschreiben', opening: 'Einstieg', task: 'Prüfung' },
  en: { folder: 'Predicting motion from measurements', block: 'Uniform motion on a position–time graph',
    needs: 'Describe linear functions', opening: 'Introduction', task: 'Assessment' },
}

// As wide as a board and the boxes beside it need without covering each other, and no higher.
const viewports = { unit: { width: 1460, height: 400 }, connections: { width: 1520, height: 560 } }

const cacheDir = await mkdtemp(path.join(tmpdir(), 'skillpilot-whitepaper-map-'))
// The application's sources with Tailwind, without its service worker, API and build plugins.
const server = await createServer({
  root: appRoot, configFile: false, cacheDir, logLevel: 'silent',
  define: { 'import.meta.env.VITE_API_BASE': JSON.stringify(''),
    __UNIT_MAP_LEARNING_MATERIALS__: JSON.stringify(readUnitMapMaterials(path.join(repoRoot, 'curricula'))) },
  plugins: [react(), tailwindcss()],
  optimizeDeps: { entries: ['scripts/fixtures/whitepaperMapCapture.html'], include: ['react/jsx-dev-runtime'] },
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, fs: { allow: [repoRoot] } },
})
await server.listen()
const address = server.httpServer?.address()
assert.ok(address && typeof address !== 'string')
const origin = `http://127.0.0.1:${address.port}`
const browser = await chromium.launch({ headless: true })

/** The boxes of the board in page coordinates, once the layout has stopped moving. */
async function settledBoard(page: Page, nodes: number) {
  const read = () => page.locator('.react-flow__node').evaluateAll(elements => elements.map(element => {
    const box = element.getBoundingClientRect()
    return [box.left, box.top, box.right, box.bottom].map(Math.round)
  }))
  let previous = ''
  for (let attempt = 0; attempt < 120; attempt++) {
    const boxes = await read()
    const current = JSON.stringify(boxes)
    if (boxes.length === nodes && current === previous) return boxes
    previous = current
    await page.waitForTimeout(500)
  }
  throw new Error(`The board did not settle with ${nodes} entries`)
}

try {
  for (const language of ['de', 'en'] as const) {
    for (const figure of ['unit', 'connections'] as const) {
      const viewport = viewports[figure]
      const context = await browser.newContext({ locale: language === 'de' ? 'de-DE' : 'en-GB', viewport,
        deviceScaleFactor: 2, colorScheme: 'light', reducedMotion: 'reduce', serviceWorkers: 'block' })
      const errors: string[] = []
      await context.route('**/*', route => {
        const url = new URL(route.request().url())
        if (url.origin === origin && !url.pathname.startsWith('/api/')) return route.continue()
        errors.push(`Blocked request: ${url.origin}${url.pathname}`)
        return route.abort()
      })
      const page = await context.newPage()
      page.on('pageerror', error => errors.push(error.message))
      // `unit` enters the board from its parent, so no entry of it is selected and none is dimmed.
      const selected = figure === 'unit' ? folder : goal.uniform
      await page.goto(`${origin}/scripts/fixtures/whitepaperMapCapture.html?${new URLSearchParams({
        lang: language, selected, active: goal.uniform, done: done.join(',') })}`)
      const map = page.getByTestId('native-cockpit-map')
      await map.waitFor({ timeout: 120000 })
      if (figure === 'unit') {
        await page.locator(`[data-entry-id="${folder}"] .lum-node-main`).dblclick()
        await page.waitForFunction(id => document.querySelector('.lum-canvas')?.getAttribute('data-scope-id') === id, folder)
      }
      const boxes = await settledBoard(page, figure === 'unit' ? 5 : 3)
      const copy = text[language]
      await map.getByText(figure === 'unit' ? copy.folder : copy.block, { exact: true }).first().waitFor()
      assert.equal(await map.locator('.react-flow__node').getByText(copy.opening, { exact: true }).count(), figure === 'unit' ? 1 : 0, 'only the folder has an opening')
      assert.equal(await map.locator('.react-flow__node').getByText(copy.task, { exact: true }).count(), 1, 'the folder and the block end with one task each')
      let bottom = Math.max(...boxes.map(box => box[3]))
      if (figure === 'connections') {
        // The rails name the Mathematics goal the selected goal requires and the later goal that needs it.
        const rails = map.locator('.lum-rail')
        assert.equal(await rails.count(), 2)
        await rails.first().getByText(copy.needs, { exact: true }).waitFor()
        for (const entry of await rails.locator('.lum-rail-entry').all()) {
          const box = (await entry.boundingBox())!
          bottom = Math.max(bottom, Math.round(box.y + box.height))
        }
      }
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await page.locator('html').getAttribute('lang'), language)
      assert.deepEqual(errors, [])
      const file = path.join(outDir, `learning-map-${figure}.${language}.png`)
      // The whole map as the Cockpit shows it: header, board and the zoom controls below the board.
      const controls = (await map.locator('.lum-map-controls').boundingBox())!
      assert.ok(bottom < controls.y, 'the board must end above the zoom controls')
      const png = await page.screenshot({ path: file, animations: 'disabled' })
      console.log(JSON.stringify({ file: path.relative(repoRoot, file), sha256: createHash('sha256').update(png).digest('hex'),
        width: viewport.width * 2, height: viewport.height * 2 }))
      await context.close()
    }
  }
} finally {
  await browser.close()
  await server.close()
  await rm(cacheDir, { recursive: true, force: true })
}
