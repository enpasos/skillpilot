import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Locator, type Page, type Route } from 'playwright'
import { SHOTS, TAKEN } from '../src/components/quickstartFilm/quickstartShots'

// Takes the pictures of the written quickstart and those of its film in one walk
// through the learning start, and notes where the film points in each picture.
// The guide shows a part of the page with a ring around the next click. Last comes
// the picture with which the film waits.
// Start serveQuickstartCapture.ts first. The optional port must point to that
// loopback fixture server, the optional second argument captures one language
// only: npx tsx scripts/captureQuickstartImages.ts 4177 en. ffmpeg converts the
// unretouched pixels to WebP.
const origin = `http://127.0.0.1:${process.argv[2] ?? '4177'}`
// Linux has neither Inter nor Segoe UI. Lato (Debian and Ubuntu: fonts-lato) is
// closer to what visitors see than the fallback of the system.
const typeface = 'html, body, button, input, select, textarea { font-family: Lato, sans-serif }'
// Photos of Claude and the chat in our own layout.
const sheets = new URL('../../tools/demo-video/assets/quickstart/quickstart-sheets.html', import.meta.url)
const film = new URL('../src/components/quickstartFilm/', import.meta.url)
const size = { width: 1180, height: 760 }
const languages = (['de', 'en'] as const).filter((language) => (process.argv[3] ?? language) === language)
assert(languages.length > 0, 'The second argument is de or en')
// Previously published and privacy-reviewed Claude Web recordings, 13 Sep 2026.
// Each setting records a source timestamp and an unaltered 1920×1080 crop
// (width:height:x:y). The connector crop isolates the relevant tab and status.
const claudeFrames = {
  de: {
    digest: '807d717e651bc789a6c5dadb0d2a6015510862c5e4ecfe517623a596cacf945a',
    marketplace: { second: '43', crop: '1252:776:334:155' },
    connector: { second: '110', crop: '1348:304:444:200' },
    'start-message': { second: '244', crop: '1640:598:140:474' },
  },
  en: {
    digest: '29c3a5606e9ca4f22815a13ba6f8e56990a32e9a151a11fdaee37605de0b54b2',
    marketplace: { second: '43', crop: '1252:712:334:188' },
    connector: { second: '79', crop: '1348:304:444:200' },
    'start-message': { second: '207', crop: '1640:598:140:474' },
  },
}
const copy = {
  de: {
    locale: 'de-DE', start: 'Jetzt lernen', acceptance: /Ich akzeptiere die Nutzungsbedingungen/u,
    accept: 'Akzeptieren & Fortfahren', course: 'Mathematik', next: 'Weiter',
    answers: [/^Bis Klasse 10/u, /^Hessen/u, /^Abitur nach 13 Jahren/u],
    save: 'Geschützt speichern', toCoach: 'Weiter zum Lerncoach', setup: 'Plugin einrichten', coachStart: 'Lernen mit Claude starten', cockpit: 'Cockpit öffnen',
  },
  en: {
    locale: 'en-GB', start: 'Learn now', acceptance: /I accept the Terms of Use/u,
    accept: 'Accept & Continue', course: /Linear Algebra$/u, next: 'Continue',
    // One choice is enough for this course.
    answers: [],
    save: 'Save protected', toCoach: 'Continue to the learning coach', setup: 'Set up plugin', coachStart: 'Start learning with Claude', cockpit: 'Open Cockpit',
  },
}

const stayLocal = (route: Route) => {
  const request = new URL(route.request().url())
  return request.origin === origin || request.protocol === 'file:' ? route.continue() : route.abort()
}

/** The pictures of the guide by their file name, those of the film by language and name. */
const images = new Map<string, Buffer>()
type Places = Record<string, readonly number[]>
const places: Record<string, Record<string, Places>> = { ...SHOTS }

function encodeWebp(name: string, inputArgs: string[], input?: Buffer) {
  const target = join(scratch, name.replace('/', '-'))
  // A seekable output lets the encoder fill the RIFF container length.
  // Some pictures of the guide carry pictures, the others are text and plain colour. The film is loaded as a whole.
  const quality = name.includes('/') ? ['-vf', 'scale=iw*.8:-1:flags=lanczos', '-quality', '82'] : /^quickstart-(?:home|curriculum|chat|film)\./u.test(name) ? ['-quality', '90'] : ['-lossless', '1']
  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', ...inputArgs,
    '-c:v', 'libwebp', ...quality, '-compression_level', '6', '-frames:v', '1', target,
  ], { input })
  const image = readFileSync(target)
  assert.equal(image.toString('ascii', 0, 4), 'RIFF')
  assert.equal(image.toString('ascii', 8, 12), 'WEBP')
  assert.equal(image.readUInt32LE(4), image.byteLength - 8)
  images.set(name, image)
}

/** The ring of the film around the place of the next click. */
const ring = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect(), mark = document.createElement('div'), grow = 9
  mark.id = 'quickstart-ring'
  mark.style.cssText = `position: absolute; z-index: 99; left: ${left + scrollX - grow}px; top: ${top + scrollY - grow}px; width: ${width + 2 * grow}px; height: ${height + 2 * grow}px; box-sizing: border-box; border: 4px solid #d9480f; border-radius: ${height < 62 ? height : 22}px; box-shadow: 0 0 0 3px rgb(255 255 255 / 85%), inset 0 0 0 3px rgb(255 255 255 / 85%)`
  document.body.append(mark)
}

/** A target without a frame of its own keeps some of the page around it. `part` is the upper left part of a large target. */
async function capture(target: Locator, name: string, { privacyStyle = '', margin = 0, next, part }: { privacyStyle?: string; margin?: number; next?: Locator; part?: { width: number; height: number } } = {}) {
  const page = target.page()
  await page.evaluate(() => document.fonts.ready)
  // A new screen glides in, so its place counts only when it has arrived.
  await page.waitForFunction(() => document.getAnimations().length === 0)
  const { x, y, width, height } = await target.evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect()
    return { x: left + scrollX, y: top + scrollY, width, height }
  })
  assert(!part || part.width <= width && part.height <= height, `${name} is a part of its target`)
  await next?.evaluate(ring)
  const clip = { x: x - margin, y: y - margin, width: (part?.width ?? width) + 2 * margin, height: (part?.height ?? height) + 2 * margin }
  const png = await page.screenshot({ animations: 'disabled', caret: 'hide', style: typeface + privacyStyle, fullPage: true, clip })
  await page.evaluate(() => document.getElementById('quickstart-ring')?.remove())
  encodeWebp(name, ['-f', 'image2pipe', '-i', 'pipe:0'], png)
  console.log(`Captured ${name}`)
}

/** A picture of the film shows the window. The film points at some places in it. */
async function shoot(page: Page, name: `${'de' | 'en'}/${string}`, targets: Record<string, Locator>, privacyStyle = '') {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => document.getAnimations().length === 0)
  for (const target of Object.values(targets)) await target.scrollIntoViewIfNeeded()
  const found: Places = {}
  for (const [target, locator] of Object.entries(targets)) {
    const { x, y, width, height } = (await locator.boundingBox())!
    assert(x >= 0 && y >= 0 && x + width <= size.width && y + height <= size.height, `${name} shows ${target} completely`)
    found[target] = [x, y, width, height].map(Math.round)
  }
  const [language, shot] = name.split('/')
  places[language] = { ...places[language], [shot]: found }
  encodeWebp(`${name}.webp`, ['-f', 'image2pipe', '-i', 'pipe:0'], await page.screenshot({ animations: 'disabled', caret: 'hide', style: typeface + privacyStyle }))
  console.log(`Captured ${name}`)
}

function captureClaudeFrames(language: typeof languages[number]) {
  const frames = claudeFrames[language]
  const source = fileURLToPath(new URL(`../public/media/quickstart/claude/2026-09-13/${language}/sha256-${frames.digest}.mp4`, import.meta.url))
  for (const name of ['marketplace', 'connector', 'start-message'] as const) {
    const frame = frames[name]
    encodeWebp(`quickstart-claude-${name}.${language}.webp`, [
      '-ss', frame.second, '-i', source, '-vf', `crop=${frame.crop}`,
    ])
  }
}

/** The picture with which the film waits. It also stands in the guide where the film cannot be played. */
async function captureWaitingFilm(language: typeof languages[number]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.25, reducedMotion: 'reduce', serviceWorkers: 'block' })
  await page.route('**/*', stayLocal)
  await page.goto(`${origin}/imprint`, { waitUntil: 'domcontentloaded' })
  await page.evaluate(`(async () => {
    const [{ playFilm }, { QUICKSTART_FILMS }, { SILENCE }] = await Promise.all([import('/src/components/coachFilm/filmReel.ts'), import('/src/components/quickstartFilm/quickstartFlight.ts'), import('/src/components/coachFilm/filmSound.ts'), import('/src/components/coachFilm/coachFilm.css')])
    document.documentElement.classList.remove('dark')
    document.body.innerHTML = '<div class="film"><canvas class="film-stage"></canvas></div>'
    const film = QUICKSTART_FILMS['${language}'], nobody = () => undefined
    await new Promise(loaded => {
      const scenery = stage => { const made = film.scenery(stage); return { ...made, load: async () => { await made.load(); loaded() } } }
      playFilm(document.querySelector('canvas'), { ...film, scenery }, { sound: SILENCE, onLine: nobody, onScene: nobody, onEnd: nobody, track: () => null }).seek(film.still)
    })
  })()`)
  await page.waitForTimeout(800)
  const png = await page.screenshot({ animations: 'disabled' })
  await page.close()
  encodeWebp(`quickstart-film.${language}.webp`, ['-f', 'image2pipe', '-i', 'pipe:0'], png)
  console.log(`Captured quickstart-film.${language}.webp`)
}

const scratch = await mkdtemp(join(tmpdir(), 'skillpilot-quickstart-images-'))
const browser = await chromium.launch()
try {
  await Promise.all(languages.map(async (language) => {
    const labels = copy[language]
    const context = await browser.newContext({
      viewport: size, deviceScaleFactor: 2,
      locale: labels.locale, colorScheme: 'light', reducedMotion: 'reduce', serviceWorkers: 'block',
    })
    context.setDefaultTimeout(15_000)
    await context.route('**/*', stayLocal)
    await context.route('**/docs/quickstart/quickstart-claude-*', (route) => route.fulfill({ contentType: 'image/webp', body: images.get(new URL(route.request().url()).pathname.split('/').at(-1)!) }))
    await context.addInitScript(({ locale, fixtureOrigin }) => {
      if (location.origin === fixtureOrigin) localStorage.setItem('skillpilot_lang', locale)
    }, { locale: language, fixtureOrigin: origin })
    const captureForLanguage = (target: Locator, name: string, options?: Parameters<typeof capture>[2]) => (
      capture(target, `quickstart-${name}.${language}.webp`, options)
    )

    const page = await context.newPage()
    const healthCheck = await page.request.get(`${origin}/__quickstart_capture__`)
    assert.equal(await healthCheck.text(), '"skillpilot-local-quickstart-fixtures"', 'Start the local Quickstart fixture server before capturing')
    await page.goto(origin, { waitUntil: 'domcontentloaded' })
    // A picture of the whole page has no scrollbar, so the page must not move when it goes away.
    await page.addStyleTag({ content: `${typeface} html { scrollbar-width: none }` })
    const question = page.locator('.ls-view')
    const start = page.getByRole('button', { name: labels.start, exact: true })
    await start.waitFor()
    await page.waitForLoadState('networkidle')
    await captureForLanguage(page.getByTestId('public-landing-panel-learning'), 'home', { next: start, part: { width: 820, height: 468 } })
    await shoot(page, `${language}/home`, { learn: start })
    await start.click()
    const agree = page.getByRole('checkbox', { name: labels.acceptance }), accept = page.getByRole('button', { name: labels.accept, exact: true })
    await agree.waitFor()
    await page.mouse.move(0, 0)
    await shoot(page, `${language}/terms`, { agree })
    await agree.check()
    await page.mouse.move(0, 0)
    await shoot(page, `${language}/agreed`, { accept })
    await accept.click()
    const creation = page.waitForResponse((response) => (
      response.url() === `${origin}/api/ui/learners` && response.request().method() === 'POST'
    ))
    const course = page.getByRole('button', typeof labels.course === 'string' ? { name: labels.course, exact: true } : { name: labels.course })
    await course.waitFor()
    await page.mouse.move(0, 0)
    await shoot(page, `${language}/courses`, { course })
    await course.click()
    // The pointer would leave the chosen box in its hover state.
    await page.mouse.move(0, 0)
    const next = page.getByRole('button', { name: labels.next, exact: true })
    // In the guide the picture stands beside the text, so the window is narrower and its words are larger.
    await page.setViewportSize({ width: 980, height: 1000 })
    const [top, end] = await Promise.all([question, next].map(async (place) => (await place.boundingBox())!))
    await captureForLanguage(question, 'curriculum', { margin: 16, next: course, part: { width: top.width, height: end.y + end.height - top.y } })
    await page.setViewportSize(size)
    await shoot(page, `${language}/chosen`, { next })
    await next.click()
    for (const [index, name] of labels.answers.entries()) {
      const answer = page.getByRole('button', { name })
      await answer.waitFor()
      await page.mouse.move(0, 0)
      await shoot(page, `${language}/question-${index + 1}`, { answer })
      await answer.click()
    }
    const { state: { skillpilotId } } = await (await creation).json()
    assert.match(skillpilotId, /^00000000-0000-4000-8000-\d{12}$/u)

    // The ID comes with the last answer and is shown once as a step of its own.
    const id = page.getByTestId('new-skillpilot-id')
    await page.getByTestId('skillpilot-id-retention').waitFor()
    assert.equal(await id.textContent(), skillpilotId)
    await page.mouse.move(0, 0)
    const privacyStyle = '[data-testid="new-skillpilot-id"] { -webkit-text-security: disc; }', toCoach = page.getByRole('button', { name: labels.toCoach, exact: true })
    const save = page.getByRole('button', { name: labels.save, exact: true })
    await captureForLanguage(question, 'start', { margin: 16, privacyStyle, next: save })
    await shoot(page, `${language}/id`, { save, on: toCoach }, privacyStyle)
    await toCoach.click()

    const provider = page.getByTestId('coach-provider-choice')
    assert.equal(await provider.getByRole('radio').count(), 3)
    await page.getByRole('button', { name: labels.coachStart, exact: true }).waitFor()
    await page.getByRole('link', { name: labels.cockpit, exact: true }).waitFor()
    const setup = page.getByRole('button', { name: labels.setup, exact: true })
    await captureForLanguage(provider.locator('xpath=..'), 'provider', { margin: 16, next: setup })
    await shoot(page, `${language}/coach`, { setup, start: page.getByRole('button', { name: labels.coachStart, exact: true }) })
    const response = await page.request.delete(`${origin}/api/ui/learners/${skillpilotId}`)
    assert.equal(response.status(), 204)

    captureClaudeFrames(language)

    await page.goto(sheets.href)
    for (const name of ['claude-marketplace', 'claude-connector', 'claude-start-message', 'chat-1', 'chat-2', 'chat-3']) {
      await page.evaluate(([scene, locale]) => (window as unknown as { show: (scene: string, locale: string) => Promise<void> }).show(scene, locale), [name, language])
      await shoot(page, `${language}/${name}`, { here: page.locator('[data-here]') })
    }
    await captureForLanguage(page.locator('body'), 'chat')
    await context.close()
  }))

  await publish()
  // The film is drawn from the pictures that have just been taken. The server needs a moment to see them.
  await new Promise((resolve) => setTimeout(resolve, 1000))
  await Promise.all(languages.map(captureWaitingFilm))
  await publish()
} finally {
  await browser.close()
  await rm(scratch, { recursive: true, force: true })
}

/** Checks that a browser shows every new picture, then writes them, and where the film points in them. */
async function publish() {
  const verification = await browser.newPage()
  for (const [name, image] of images) {
    const dimensions = await verification.evaluate(async (source) => {
      const picture = new Image()
      picture.src = source
      await picture.decode()
      return [picture.naturalWidth, picture.naturalHeight]
    }, `data:image/webp;base64,${image.toString('base64')}`)
    assert(dimensions.every((value) => value > 0), `Chromium failed to decode ${name}`)
  }
  await verification.close()
  for (const [filename, image] of images) {
    const targets = filename.includes('/') ? [new URL(`shots/${filename}`, film)] : [new URL(`../public/${filename}`, import.meta.url), new URL(`../../docs/quickstart/${filename}`, import.meta.url)]
    for (const target of targets) { await mkdir(new URL('.', target), { recursive: true }); await writeFile(target, image) }
    console.log(`${filename} (${image.byteLength} bytes)`)
  }
  images.clear()
  const listed = Object.entries(places).map(([language, shots]) => `  ${language}: {\n${Object.entries(shots).map(([name, found]) => `    '${name}': { ${Object.entries(found).map(([target, place]) => `${target}: [${place.join(', ')}]`).join(', ')} },\n`).join('')}  },\n`)
  const taken = { ...TAKEN, ...Object.fromEntries(languages.map((language) => [language, new Date().toLocaleDateString('sv')])) }
  await writeFile(new URL('quickstartShots.ts', film), `/** Written by scripts/captureQuickstartImages.ts: where the film points in each of its pictures (left, top, width, height). A picture has ${size.width} by ${size.height} units. */\nexport const SHOTS = {\n${listed.join('')}} as const\n/** The day on which the pictures were taken. */\nexport const TAKEN = { de: '${taken.de}', en: '${taken.en}' } as const\n`)
}
