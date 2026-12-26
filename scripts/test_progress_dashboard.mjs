// SPDX-License-Identifier: Apache-2.0
// From the repository root, after installing the app dependencies and Chromium:
// node scripts/test_progress_dashboard.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const { chromium } = createRequire(new URL('../app/package.json', import.meta.url))('playwright')
const html = await readFile(new URL('config/progress-dashboard.html', import.meta.url), 'utf8')
const katex = new URL('../app/node_modules/katex/dist/', import.meta.url)

// The levels have the colours of the application, from white to dark green.
const levelColours = (source, pattern) => [...source.matchAll(pattern)].map(match => match.slice(1, 5).join(' '))
const application = await readFile(new URL('../app/src/utils/curriculumQualityPresentation.ts', import.meta.url), 'utf8')
const inPage = levelColours(html, /^\.m(\d) \{--edge:(#\w+); --fill:(#\w+); --text:(#\w+)\}$/gm)
assert.equal(inPage.length, 10)
assert.deepEqual(inPage, levelColours(application, /^ {2}M(\d): 'border-\[(#\w+)\] bg-\[(#\w+)\] text-\[(#\w+)\]/gm))

const all = ['path', 'closing', 'level', 'chat', 'acceptance']
const block = (id, part, state, extra = {}) => ({ id, part, state, name: 'Baustein ' + id, question: 'Warum ist $x^2$ nie negativ?',
  course: null, open: state === 3 ? [] : all, missing: [], ...extra })
const subject = (key, name, level, blocks, extra = {}) => ({ key, name, level, school: true, blocks,
  ...(blocks.length ? { recent: 0, eta: null } : {}), ...extra })
const row = (part, state, count) => Array.from({ length: count }, (_, i) => block(`${part}-${i}`, part, state))
const data = {
  commit: 'abc', committedAt: '2026-12-26T04:51:00+01:00', current: true, days: 7,
  subjects: [
    subject('mathematik', 'Mathematik', 'M7', [...row('Klasse 5', 3, 30), block('chat', 'Klasse 8', 2, { open: ['chat'] }),
      block('half', 'Q1', 1, { course: 'Leistungskurs', open: ['path', 'closing', 'chat'], missing: ['exercise', 'lesson'] }),
      block('<b>', 'Erweiterungen', 0, { missing: ['closingTask', 'exercise', 'goal', 'lesson'] })], { recent: 30, eta: '2026-12-31' }),
    subject('physik', 'Physik', 'M7', row('Klasse 6', 2, 2), { recent: 1 }),
    subject('chemie', 'Chemie', 'M7', row('Klasse 8', 3, 2)),
    subject('lineare-algebra', 'Lineare Algebra', 'M9', [...row('Auffrischung', 3, 1),
      ...row('Teil I · Lineare Gleichungssysteme und die vier Unterräume', 3, 15)], { school: false }),
    subject('wirtschaftswissenschaften', 'Wirtschaftswissenschaften', 'M7', []),
    subject('deutsch', 'Deutsch', 'M6', []),
    subject('musik', 'Musik', 'M0', []),
  ],
}
const withBlocks = data.subjects.filter(s => s.blocks.length)

const browser = await chromium.launch()
async function open(kurs, options = {}, answer = { json: data }) {
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 }, colorScheme: 'light', locale: 'de-DE', ...options })
  page.setDefaultTimeout(5000)
  page.problems = []
  page.on('pageerror', error => page.problems.push(String(error)))
  await page.route('http://dashboard.test/**', async route => {
    const path = new URL(route.request().url()).pathname
    if (path === '/') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html })
    if (path === '/data.json') return route.fulfill(answer)
    return route.fulfill({ contentType: path.endsWith('.css') ? 'text/css' : path.endsWith('.js') ? 'text/javascript' : 'font/woff2',
      body: await readFile(new URL(path.replace('/katex/', ''), katex)) })
  })
  await page.goto('http://dashboard.test/' + (kurs ? '?kurs=' + kurs : ''))
  await page.waitForFunction(() => document.querySelector('#view').childElementCount || document.querySelector('#note').textContent.startsWith('Das'))
  return page
}
async function close(page) {
  assert.deepEqual(page.problems, [])
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, 'horizontal overflow')
  await page.close()
}
const text = (page, selector) => page.locator(selector).innerText()

try {
  // The overview names every subject once, with its level and in one table for all of them.
  let page = await open()
  assert.deepEqual(await page.locator('tbody tr').evaluateAll(rows => rows.map(r => [r.querySelector('a').textContent, r.querySelector('.level').textContent])),
    data.subjects.map(s => [s.name, s.level]))
  assert.match(await text(page, '#view .count'), /^48 von 53\s+Bausteinen auf M9$/)
  assert.deepEqual(await page.locator('nav a').allTextContents(), ['Überblick', ...withBlocks.map(s => s.name)])
  const finish = await page.locator('tbody tr td:last-child').allInnerTexts()
  assert.match(finish[0], /etwa 31\. Dezember\s+\+30 in 7 Tagen/)
  assert.match(finish[1], /noch nicht abschätzbar\s+\+1 in 7 Tagen/)
  assert.deepEqual(finish.slice(2), ['erreicht', 'erreicht', '', '', ''])
  await page.getByText('Was bedeuten M0–M9?').click()
  assert.equal(await page.locator('dl dt:visible').count(), 10)
  await page.getByRole('link', { name: 'Mathematik' }).last().click()
  await page.waitForFunction(() => document.querySelector('h1')?.textContent === 'Mathematik')
  await close(page)

  // Every course has the same page: the same parts in the same order, also the course outside the school.
  const shapes = new Map()
  for (const s of data.subjects) {
    page = await open(s.key)
    assert.equal(await text(page, 'h1'), s.name)
    assert.equal(await text(page, 'h1 + .level'), s.level)
    assert.equal(await text(page, '.ladder [aria-current=step]'), s.level)
    assert.equal(await page.locator('.ladder li').count(), 10)
    // Every level wears its own colour, also one that the subject has not reached; the frame marks where it stands.
    assert.equal(new Set(await page.locator('.ladder li').evaluateAll(all => all.map(e => getComputedStyle(e).backgroundColor))).size, 10)
    assert.equal(await page.locator('nav [aria-current=page]').count(), s.blocks.length ? 1 : 0)
    shapes.set(s.key, await page.locator('#view > *, #view h1, #view h2, #view summary, #block').evaluateAll(all => all.map(e => e.localName + '.' + e.className)))
    await close(page)
  }
  for (const s of withBlocks) assert.deepEqual(shapes.get(s.key), shapes.get('mathematik'), s.name)
  assert.deepEqual(shapes.get('musik'), shapes.get('deutsch'))

  // One tile per block says which question it answers and what is still open.
  page = await open('mathematik')
  assert.match(await text(page, '#view'), /Nächste Stufe: M8 · Die Karte steht\./)
  assert.match(await text(page, '#view'), /Bei diesem Tempo sind alle etwa am 31\. Dezember 2026 fertig\./)
  assert.deepEqual(await page.locator('.part strong').allTextContents(), ['Klasse 5', 'Klasse 8', 'Q1', 'Erweiterungen'])
  assert.deepEqual(await page.locator('.part > span').allTextContents(), ['30 von 30', '0 von 1', '0 von 1', '0 von 1'])
  await page.locator('.tiles button').first().click()
  assert.match(await text(page, '#block'), /Baustein Klasse 5-0 · M9[\s\S]*Alle fünf Punkte sind belegt\./)
  assert.equal(await page.locator('#block .katex').count(), 1)
  await page.locator('[data-id="Klasse 5-29"]').focus()
  await page.keyboard.press('ArrowRight')
  assert.match(await text(page, '#block'), /Baustein chat · nur Chat offen[\s\S]*Klasse 8 · Noch nicht belegt: Durchlauf im Chat\./)
  await page.locator('[data-id=half]').hover()
  assert.match(await text(page, '#block'), /Q1 · Leistungskurs · Es fehlt noch: Lerntext und Übung\./)
  await page.locator('.tiles button').last().click()
  assert.match(await text(page, '#block'), /Baustein <b> · noch nicht gebaut[\s\S]*Lernziele im Katalog, Lerntext, Übung und Abschlussaufgabe\./)
  assert.equal(await page.locator('.tiles [aria-pressed=true]').count(), 1)
  await close(page)

  page = await open('deutsch')
  assert.match(await text(page, '#view'), /Nächste Stufe: M7[\s\S]*Dieses Fach ist noch nicht in Bausteine geteilt\./)
  await close(page)

  // A narrow phone in the dark shows the same without a horizontal scroll bar.
  for (const kurs of [undefined, 'mathematik', 'lineare-algebra', 'musik']) {
    page = await open(kurs, { viewport: { width: 320, height: 640 }, colorScheme: 'dark', hasTouch: true, isMobile: true })
    if (kurs === 'mathematik') {
      await page.locator('[data-id=half]').tap()
      assert.match(await text(page, '#block'), /Baustein half/)
    }
    if (!kurs) assert.match(await text(page, 'tbody tr:first-child'), /Mathematik\s+M7\s+30 von 33 Bausteinen auf M9\s+fertig etwa 31\. Dezember/)
    await close(page)
  }

  // A failure is named, and the last state stays in view.
  page = await open(undefined, {}, { json: { ...data, error: true } })
  assert.match(await text(page, '#note'), /Messung ist fehlgeschlagen.+Zu sehen ist der letzte Stand\./)
  assert.equal(await page.locator('tbody tr').count(), data.subjects.length)
  await close(page)
  page = await open(undefined, {}, { json: { ...data, current: false } })
  assert.match(await text(page, '#note'), /GitHub war nicht erreichbar/)
  await close(page)
  page = await open(undefined, {}, { status: 502, body: '' })
  assert.equal(await text(page, '#note'), 'Das Dashboard antwortet nicht.')
  await close(page)
} finally {
  await browser.close()
}
console.log('Dashboard: every subject with its level, one page shape, tiles, phone and failures are right.')
