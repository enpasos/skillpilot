// SPDX-License-Identifier: Apache-2.0
/**
 * The preview pictures of sent paths: one per example of the learning map and language, and the general one for every
 * other path. With them comes the first picture of the README, the path of a learner on the way (this one needs ffmpeg).
 * The paths come from a running server: npx tsx scripts/makeGoalPathPreviews.ts [http://localhost:8080]
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { chromium, type Page } from 'playwright'
import { createServer } from 'vite'
import { buildGoalPath, type GoalPathData } from '../src/utils/goalPath'

const app = fileURLToPath(new URL('../', import.meta.url)), target = join(app, 'public/path-previews')
const backend = (process.argv[2] ?? 'http://localhost:8080').replace(/\/+$/, '')
/** `goalPathExamples` in src/utils/publicLearningMap.ts names the same goals. */
const EXAMPLES = ['eb1ea150', 'f36a5946', 'dc750adf']
/** README.md names this goal, the next step and the numbers of the picture in its text. */
const README = { goal: '00245a43', next: 'af3d6bff', scale: 1.5, file: join(app, '../docs/readme/learning-path.en.webp') }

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
async function read(id: string, language: 'de' | 'en') {
  const response = await fetch(`${backend}/api/ui/goal-paths/${id}?lang=${language}`)
  if (response.status !== 200) throw new Error(`${backend} has no path ${id} (${response.status})`)
  return await response.json() as GoalPathData
}
async function show(page: Page, preview: typeof window.goalPathPreview) {
  await page.addInitScript(value => { window.goalPathPreview = value }, preview)
  await page.goto(`http://127.0.0.1:${address.port}/preview.html`)
  await page.locator('.gp-point--target').waitFor({ state: 'attached' })
  await page.evaluate(() => document.fonts.ready)
}
async function drawPreviews() {
  mkdirSync(target, { recursive: true })
  for (const language of ['de', 'en'] as const) for (const [index, id] of EXAMPLES.entries()) {
    const data = await read(id, language)
    for (const general of index ? [false] : [false, true]) {
      const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
      await show(page, { data, language, general })
      const file = `${general ? 'path' : id}.${language}.jpg`
      await page.screenshot({ path: join(target, file), type: 'jpeg', quality: 90 })
      console.log(file)
      await page.close()
    }
  }
}
async function filmLearner() {
  const data = await read(README.goal, 'en'), steps = buildGoalPath(data, 6)!.spine.findIndex(id => id.startsWith(README.next))
  const page = await browser.newPage({ viewport: { width: 1120, height: 688 }, deviceScaleFactor: README.scale, reducedMotion: 'reduce' })
  await show(page, { data, language: 'en', general: false, learner: true })
  await page.locator('.learner-path > .next').waitFor()
  // A learner's way as a short film. It is the view itself: the script only points at goals, opens one and moves the label.
  let film = '', count = 0, at = 0
  const take = async (seconds: number) => {
    const file = join(cacheDir, `learner-${String(count++).padStart(3, '0')}.png`)
    await page.locator('.learner-path').screenshot({ path: file, omitBackground: true })
    film += `file '${file}'\nduration ${seconds}\n`
  }
  /** One picture every 0.04 seconds, slow at both ends. */
  const run = async (seconds: number, show: (share: number) => Promise<unknown>) => {
    const pictures = Math.round(seconds / 0.04)
    for (let picture = 1; picture <= pictures; picture++) {
      const time = picture / pictures
      await show(time * time * (3 - 2 * time))
      await take(0.04)
    }
  }
  const walk = async (to: number, seconds: number) => {
    const from = at
    await run(seconds, share => page.evaluate(goals => window.moveLearner!(goals), from + (to - from) * share))
    at = to
  }
  /** Lets the view fade as in the browser, picture by picture. */
  const fade = async () => {
    for (const time of [60, 120, 180]) {
      await page.evaluate(now => { for (const change of document.getAnimations()) { change.pause(); change.currentTime = now } }, time)
      await take(0.04)
    }
    await page.evaluate(() => { for (const change of document.getAnimations()) change.finish() })
  }
  const point = page.locator('.gp-point--active .gp-core'), list = page.locator('.gp-list')
  const leave = () => page.mouse.move(1110, 8)
  const scroll = async (to: number, seconds: number) => {
    const from = await list.evaluate(element => element.scrollTop)
    await run(seconds, share => list.evaluate((element, top) => element.scrollTo({ top, behavior: 'instant' }), from + (to - from) * share))
  }
  await leave()
  await take(1)
  for (const [goal, seconds] of [[5, 1], [9, 0.9], [steps, 1.2]]) {
    await walk(goal, seconds)
    await point.hover()
    await fade()
    await take(1.1)
    if (goal === steps) break
    await leave()
    await fade()
  }
  await point.click()
  await leave()
  await page.locator('.gp-detail img').evaluate((image: HTMLImageElement) => image.decode())
  await page.waitForTimeout(200)
  const opened = await list.evaluate(element => element.scrollTop)
  await list.evaluate(element => element.scrollTo({ top: 0, behavior: 'instant' }))
  await scroll(opened, 0.44)
  await take(3)
  await scroll(0, 0.36)
  await page.locator('.gp-entry.is-open > .gp-entry-title').evaluate((title: HTMLElement) => title.click())
  await fade()
  await take(1)
  writeFileSync(join(cacheDir, 'learner.txt'), `${film}file '${join(cacheDir, `learner-${String(count - 1).padStart(3, '0')}.png`)}'\n`)
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(cacheDir, 'learner.txt'), '-vsync', 'vfr',
    '-c:v', 'libwebp_anim', '-pix_fmt', 'yuva420p', '-quality', '78', '-compression_level', '6', README.file])
  // ffmpeg writes an endless loop into an animated WebP, whatever it is told: the number of runs stands in the ANIM chunk.
  const animation = readFileSync(README.file)
  animation.writeUInt16LE(1, animation.indexOf('ANIM') + 12)
  writeFileSync(README.file, animation)
  console.log('docs/readme/learning-path.en.webp')
}
try {
  await Promise.all([drawPreviews(), filmLearner()])
} finally {
  await browser.close()
  await server.close()
  await rm(cacheDir, { recursive: true, force: true })
}
