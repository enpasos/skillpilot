import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser, type Page } from 'playwright'

// Builds from tools/demo-video/assets/quickstart/linear-algebra-session.html the
// recording of the README, and from repository-preview.html beside it the picture
// of the next step in the README and the preview picture of the repository, which
// is uploaded in the settings on GitHub. Run it from app/:
// npx tsx scripts/renderLinearAlgebraSession.ts
// It needs ffmpeg and the typeface Lato (Debian and Ubuntu: fonts-lato).
const repository = new URL('../../', import.meta.url)
const repositoryPath = (path: string) => fileURLToPath(new URL(path, repository))

interface Scene {
  seconds: number
  caption: number
  cards?: string[]
  map?: 'before' | 'after'
  ring?: 'mastered' | 'next'
}
const lesson: Scene[] = [
  { seconds: 8.5, caption: 0, cards: ['explain'] },
  { seconds: 3, caption: 1, cards: ['explain', 'first'] },
  { seconds: 7.5, caption: 2, cards: ['explain', 'first', 'correct'] },
  { seconds: 3.6, caption: 2, cards: ['first', 'correct', 'again'] },
  { seconds: 2.6, caption: 2, cards: ['first', 'correct', 'again', 'second'] },
  { seconds: 7, caption: 3, cards: ['again', 'second', 'passed'] },
  { seconds: 1.8, caption: 4, map: 'before' },
  { seconds: 2.4, caption: 4, map: 'after', ring: 'mastered' },
  { seconds: 2.4, caption: 4, map: 'after', ring: 'next' },
  { seconds: 2.6, caption: 4, map: 'after' },
]

const scratch = await mkdtemp(join(tmpdir(), 'skillpilot-linear-algebra-session-'))
const ffmpeg = (...args: string[]) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args])
const webp = (source: string, target: string, ...options: string[]) => ffmpeg('-i', source, ...options, '-c:v', 'libwebp', '-frames:v', '1', target)

async function openPage(browser: Browser, name: string, width: number, height: number, deviceScaleFactor: number) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor })
  page.on('pageerror', (error) => { throw error })
  page.on('requestfailed', (request) => { throw new Error(`Missing file: ${request.url()}`) })
  await page.goto(new URL(`tools/demo-video/assets/quickstart/${name}.html`, repository).href)
  const [withLato, without] = await page.evaluate(() => ['Lato, monospace', 'monospace'].map((family) => {
    const context = document.createElement('canvas').getContext('2d')!
    context.font = `500 23px ${family}`
    return context.measureText('SkillPilot').width
  }))
  assert.notEqual(withLato, without, 'Install the typeface Lato (Debian and Ubuntu: fonts-lato)')
  return page
}

const show = (page: Page, scene: Omit<Scene, 'seconds'>) => page.evaluate(async (value) => {
  const { show } = window as unknown as { show: (scene: unknown) => void }
  // Twice, because the second layout knows the size of the pictures and formulas.
  for (let pass = 0; pass < 2; pass += 1) {
    show(value)
    await Promise.all([...document.images].map((image) => image.decode()))
    await document.fonts.ready
  }
}, scene)

/** Photographs the scenes and returns the list for ffmpeg. */
async function film(page: Page) {
  let list = '', file = '', frames = 0, time = 0, cardsBefore = false
  const frame = async (seconds: number) => {
    file = join(scratch, `${String(frames++).padStart(3, '0')}.png`)
    await page.screenshot({ path: file })
    list += `file '${file}'\nduration ${seconds}\n`
    time += seconds
  }
  const lift = (pixels: number) => page.evaluate((value) => (window as unknown as { lift: (pixels: number) => void }).lift(value), pixels)
  for (const { seconds, ...scene } of lesson) {
    await show(page, scene)
    if (scene.cards && cardsBefore) {
      // A new card slides in from below.
      for (const pixels of [70, 32, 11]) {
        await lift(pixels)
        await frame(0.08)
      }
      await lift(0)
    }
    await frame(seconds)
    cardsBefore = Boolean(scene.cards)
  }
  const listFile = join(scratch, 'frames.txt')
  // ffmpeg shows the last frame for its full time only when it is named once more.
  await writeFile(listFile, `${list}file '${file}'\n`)
  return { input: ['-f', 'concat', '-safe', '0', '-i', listFile], seconds: time }
}

const browser = await chromium.launch()
try {
  // The README shows the lesson as an animated picture, which plays without a click.
  const recording = await film(await openPage(browser, 'linear-algebra-session', 1000, 625, 1.2))
  await mkdir(repositoryPath('docs/readme'), { recursive: true })
  ffmpeg(...recording.input, '-vf', 'split[a][b];[a]palettegen=max_colors=200:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle',
    '-vsync', 'vfr', '-loop', '0', repositoryPath('docs/readme/learning-session.en.gif'))
  console.log(`docs/readme/learning-session.en.gif (${recording.seconds.toFixed(1)} s)`)

  const nextStep = join(scratch, 'next-step.png')
  await (await openPage(browser, 'repository-preview', 1280, 1000, 2)).locator('#next-step').screenshot({ path: nextStep })
  webp(nextStep, repositoryPath('docs/readme/next-step.en.webp'), '-lossless', '1', '-compression_level', '6')
  console.log('docs/readme/next-step.en.webp')
  await (await openPage(browser, 'repository-preview', 1280, 1000, 1)).locator('#preview').screenshot({ path: repositoryPath('docs/readme/social-preview.png') })
  // The website shows the same picture when somebody shares a link to it.
  await copyFile(repositoryPath('docs/readme/social-preview.png'), repositoryPath('app/public/images/social-preview.png'))
  console.log('docs/readme/social-preview.png, app/public/images/social-preview.png')
} finally {
  await browser.close()
  await rm(scratch, { recursive: true, force: true })
}
