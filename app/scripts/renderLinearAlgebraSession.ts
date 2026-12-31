import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser, type Page } from 'playwright'

// Builds from tools/demo-video/assets/quickstart/linear-algebra-session.html the
// recording of the README, the silent English walkthrough with its poster and
// captions, and the chat picture of the written quickstart; and from
// repository-preview.html beside it the picture of the next step in the README
// and the preview picture of the repository, which is uploaded in the settings
// on GitHub. Run it from app/ after captureQuickstartImages.ts and name the day
// of the edition:
// npx tsx scripts/renderLinearAlgebraSession.ts 2026-12-26
// It needs ffmpeg and the typeface Lato (Debian and Ubuntu: fonts-lato). Enter
// the printed addresses in src/config/quickstartVideo.ts. A published file
// keeps its address, so a new edition gets a new day.
const day = process.argv[2] ?? ''
assert.match(day, /^\d{4}-\d{2}-\d{2}$/u, 'Name the day of the edition, for example 2026-12-26')
const repository = new URL('../../', import.meta.url)
const repositoryPath = (path: string) => fileURLToPath(new URL(path, repository))
const picture = (name: string) => new URL(`docs/quickstart/quickstart-${name}.en.webp`, repository).href
const host = ' · Claude Web, September 13, 2026'

/** Left, top, width and height of a mark as shares of the picture's width. */
type Mark = [left: number, top: number, width: number, height: number]
interface Step {
  title?: string
  lead?: string
  number?: number
  text: string
  note: string
  image?: string
  width?: number
  marks?: Mark[]
}
interface Scene {
  seconds: number
  /** The caption track gives a step in its own words and a scene of the lesson in this sentence. */
  say?: string
  step?: Step
  number?: number
  caption?: number
  /** Replace the wording of the caption and of the note below it. */
  text?: string
  note?: string
  cards?: string[]
  map?: 'before' | 'after'
  ring?: 'mastered' | 'next'
}

const steps: Scene[] = [
  { seconds: 3.5, step: { title: 'From “Learn now”<br>to your first problem', lead: 'Linear Algebra with Claude as your coach', text: 'You need a Claude Pro account and must be at least 18', note: 'This video has no sound' } },
  { seconds: 4.5, step: { number: 1, text: 'Open skillpilot.com and select Learn now', note: 'Read and accept the terms of use', image: picture('home'), width: 745, marks: [[0.0445, 0.3236, 0.1101, 0.04]] } },
  { seconds: 7, step: { number: 1, text: 'Create a SkillPilot ID and save it securely', note: 'The ID opens your learning record. The protected copy brings you back to it later.', image: picture('start'), width: 462 } },
  { seconds: 7.5, step: { number: 2, text: 'Select University & Higher Ed, then Linear Algebra', note: 'One choice is enough. Your curriculum is set up.', image: picture('curriculum'), width: 640, marks: [[0.3509, 0.163, 0.2983, 0.0409], [0.0336, 0.3129, 0.9327, 0.0541]] } },
  { seconds: 5.5, step: { number: 3, text: 'Keep the Claude learning coach and select Set up plugin', note: 'You do this once', image: picture('provider'), width: 545, marks: [[0.7687, 0.3363, 0.186, 0.0595]] } },
  { seconds: 8, step: { number: 3, text: 'In Claude: Settings → Plugins → Add marketplace', note: `Enter enpasos/skillpilot-claude-marketplace and select Sync${host}`, image: picture('claude-marketplace'), width: 770, marks: [[0.8786, 0.4744, 0.0783, 0.0447]] } },
  { seconds: 5.5, step: { number: 3, text: 'Add SkillPilot Coach and connect it', note: `You are ready when it says Connected${host}`, image: picture('claude-connector'), width: 980 } },
  { seconds: 6.5, step: { number: 4, text: 'Select Start learning with Claude and send the message', note: `Keep the message private. The session ID is hidden here.${host}`, image: picture('claude-start-message'), width: 1000, marks: [[0.9207, 0.2646, 0.0494, 0.0494]] } },
]
const lesson: Scene[] = [
  { seconds: 8.5, caption: 0, cards: ['explain'], say: 'The coach explains how to read the components of an arrow and sets a problem.' },
  { seconds: 3, caption: 1, cards: ['explain', 'first'], say: 'The learner answers. One sign is wrong.' },
  { seconds: 7.5, caption: 2, cards: ['explain', 'first', 'correct'], say: 'The coach explains the slip: down means a negative component.' },
  { seconds: 3.6, caption: 2, cards: ['first', 'correct', 'again'], say: 'The coach sets a new problem.' },
  { seconds: 2.6, caption: 2, cards: ['first', 'correct', 'again', 'second'], say: 'This time every sign is right.' },
  { seconds: 7, caption: 3, cards: ['again', 'second', 'passed'], say: 'The goal is mastered, and the coach saves it.' },
  { seconds: 1.8, caption: 4, map: 'before', say: 'The learning map of the refresher.' },
  { seconds: 2.4, caption: 4, map: 'after', ring: 'mastered', say: 'The first goal is marked as mastered.' },
  { seconds: 2.4, caption: 4, map: 'after', ring: 'next', say: 'The next goal is marked as well.' },
  { seconds: 2.6, caption: 4, map: 'after', say: 'Your map shows what comes next.' },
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

const show = (page: Page, scene: Omit<Scene, 'seconds' | 'say'>) => page.evaluate(async (value) => {
  const { show } = window as unknown as { show: (scene: unknown) => void }
  // Twice, because the second layout knows the size of the pictures and formulas.
  for (let pass = 0; pass < 2; pass += 1) {
    show(value)
    await Promise.all([...document.images].map((image) => image.decode()))
    await document.fonts.ready
  }
}, scene)

/** Photographs the scenes and returns the list for ffmpeg, the frame files and the caption track. */
async function film(page: Page, scenes: Scene[], name: string) {
  const folder = join(scratch, name)
  await mkdir(folder)
  const files: string[] = []
  const cues: string[] = []
  let list = ''
  let time = 0
  let cardsBefore = false
  const frame = async (seconds: number) => {
    const file = join(folder, `${String(files.length).padStart(3, '0')}.png`)
    await page.screenshot({ path: file })
    files.push(file)
    list += `file '${file}'\nduration ${seconds}\n`
    time += seconds
  }
  const lift = (pixels: number) => page.evaluate((value) => (window as unknown as { lift: (pixels: number) => void }).lift(value), pixels)
  const clock = (seconds: number) => new Date(Math.round(seconds * 1000)).toISOString().slice(11, 23)
  for (const { seconds, say, ...scene } of scenes) {
    const start = time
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
    const step = scene.step
    const words = say ?? [
      `${step?.title ? `${step.title.replace('<br>', ' ')}. ` : ''}${step?.text}.`,
      `${step?.note.replace(host, '').replace(/\.$/u, '')}.`,
    ].join('\n')
    cues.push(`${cues.length + 1}\n${clock(start)} --> ${clock(time)}\n${words}\n`)
  }
  const listFile = join(folder, 'frames.txt')
  // ffmpeg shows the last frame for its full time only when it is named once more.
  await writeFile(listFile, `${list}file '${files.at(-1)}'\n`)
  return { input: ['-f', 'concat', '-safe', '0', '-i', listFile], files, captions: `WEBVTT\n\n${cues.join('\n')}`, seconds: time }
}

const browser = await chromium.launch()
try {
  // The README shows the lesson as an animated picture, which plays without a click. It presents
  // SkillPilot with any coach, so its first caption names none. The note says who took part.
  const note = 'Excerpt from a recorded test session, set in our own layout · Claude as the coach, a simulated learner, waiting time cut'
  const [explanation, ...rest] = lesson.map((scene) => ({ ...scene, note }))
  const recording = await film(await openPage(browser, 'linear-algebra-session', 1000, 625, 1.2),
    [{ ...explanation, text: 'The coach explains one small step' }, ...rest], 'recording')
  await mkdir(repositoryPath('docs/readme'), { recursive: true })
  ffmpeg(...recording.input, '-vf', 'split[a][b];[a]palettegen=max_colors=200:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle',
    '-vsync', 'vfr', '-loop', '0', repositoryPath('docs/readme/learning-session.en.gif'))
  console.log(`docs/readme/learning-session.en.gif (${recording.seconds.toFixed(1)} s)`)

  // In the walkthrough the whole lesson is step 4 of the written quickstart.
  const walkthrough = await film(await openPage(browser, 'linear-algebra-session', 1111, 625, 1.728), [...steps, ...lesson.map((scene) => ({ ...scene, number: 4 }))], 'walkthrough')
  const video = join(scratch, 'walkthrough.mp4')
  const poster = join(scratch, 'poster.webp')
  const captions = join(scratch, 'captions.vtt')
  ffmpeg(...walkthrough.input, '-vf', 'scale=1920:1080:flags=lanczos,fps=25,format=yuv420p', '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-movflags', '+faststart', video)
  webp(walkthrough.files[steps.length], poster, '-vf', 'scale=1600:-1', '-quality', '90')
  await writeFile(captions, walkthrough.captions)
  const folder = `media/quickstart/learning/${day}/en`
  await mkdir(repositoryPath(`app/public/${folder}`), { recursive: true })
  for (const file of [video, poster, captions]) {
    const digest = createHash('sha256').update(await readFile(file)).digest('hex')
    const address = `${folder}/sha256-${digest}.${file.split('.').at(-1)}`
    await copyFile(file, repositoryPath(`app/public/${address}`))
    console.log(`/${address}`)
  }
  console.log(`Walkthrough of ${walkthrough.seconds.toFixed(1)} s`)

  // The first card alone is the chat picture of the written quickstart.
  const chat = await openPage(browser, 'linear-algebra-session', 1000, 625, 2)
  await show(chat, { caption: 0, cards: ['explain'] })
  const card = await chat.locator('.card').boundingBox()
  assert(card)
  const chatPicture = join(scratch, 'chat.png')
  await chat.screenshot({ path: chatPicture, clip: { x: 0, y: 0, width: 1000, height: card.y + card.height + 22 } })
  for (const target of ['docs/quickstart', 'app/public']) webp(chatPicture, repositoryPath(`${target}/quickstart-chat.en.webp`), '-lossless', '1', '-compression_level', '6')
  console.log('quickstart-chat.en.webp')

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
