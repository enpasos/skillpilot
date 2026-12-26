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
const conditions = ['complete', 'buildingBlocks', 'folders', 'order', 'readable', 'whole']
/** One course with what is open; everything else is fulfilled. */
const course = (name, short, level, open = {}, extra = {}) => ({ name, short, level, blocks: 4, done: 3, folders: 7, walks: 8,
  map: Object.fromEntries(conditions.map(key => [key, open[key] ?? []])),
  learning: { buildingBlocks: open.blocks ?? [], papers: open.papers === undefined ? [] : open.papers, walk: open.walk ?? [] }, ...extra })
const three = (open = {}, level = 'M7') => [course('Klassen 5 bis 10', '5–10', level, open), course('Grundkurs', 'GK', level, open),
  course('Leistungskurs', 'LK', level, open)]
const subject = (key, name, level, blocks, extra = {}) => ({ key, name, level, school: true, blocks,
  ...(blocks.length ? { recent: 0, eta: null, courses: three({ whole: [{ code: 'notRead' }] }) } : { courses: [] }), ...extra })
const row = (part, state, count) => Array.from({ length: count }, (_, i) => block(`${part}-${i}`, part, state))
const data = {
  commit: 'abc', committedAt: '2026-12-26T04:51:00+01:00', current: true, days: 7,
  subjects: [
    subject('mathematik', 'Mathematik', 'M7', [...row('Klasse 5', 3, 30), block('chat', 'Klasse 8', 2, { open: ['chat'] }),
      block('half', 'Q1', 1, { course: 'Leistungskurs', open: ['path', 'closing', 'chat'], missing: ['exercise', 'lesson'] }),
      block('<b>', 'Erweiterungen', 0, { missing: ['closingTask', 'exercise', 'goal', 'lesson'] })], { recent: 30, eta: '2026-12-31', courses: [
      course('Klassen 5 bis 10', '5–10', 'M8', { walk: [{ code: 'notWalked', autoPilot: true, items: ['route', '5-6', 'exam'] }] }),
      course('Grundkurs', 'GK', 'M7', { complete: [{ code: 'noRequirements' }], blocks: [{ code: 'blocksOpen' }],
        folders: [{ code: 'noEnglishQuestion', items: ['Raum <i>', 'Zufall'] }, { code: 'notConnected', title: 'Raum <i>', items: ['Kugel $r^2$'] }] }),
      course('Leistungskurs', 'LK', 'M7', { complete: [{ code: 'noRequirements' }], papers: [{ code: 'noPaper' }],
        folders: [{ code: 'noEnglishQuestion', items: ['Raum <i>'] }] })] }),
    subject('physik', 'Physik', 'M7', row('Klasse 6', 2, 2), { recent: 1 }),
    subject('chemie', 'Chemie', 'M9', row('Klasse 8', 3, 2), { courses: three({}, 'M9') }),
    subject('lineare-algebra', 'Lineare Algebra', 'M9', [...row('Auffrischung', 3, 1),
      ...row('Teil I · Lineare Gleichungssysteme und die vier Unterräume', 3, 15)], { school: false,
      courses: [course('Ganzer Kurs', 'Kurs', 'M9', { papers: null })] }),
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
  const finish = await page.locator('tbody tr td:nth-child(4)').allInnerTexts()
  assert.match(finish[0], /etwa 31\. Dezember\s+\+30 in 7 Tagen/)
  assert.match(finish[1], /noch nicht abschätzbar\s+\+1 in 7 Tagen/)
  assert.deepEqual(finish.slice(2), ['erreicht', 'erreicht', '', '', ''])
  assert.deepEqual(await page.locator('tbody tr td:last-child').allInnerTexts(),
    ['2 Punkte bis M8, dann 3 bis M9', '1 Punkt bis M8', 'nichts', 'nichts', '', '', ''])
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

  // What M8 and M9 still ask of the courses: one row per condition, one column per course, the names inside.
  page = await open('mathematik')
  const [forM8, forM9] = [page.locator('.checks').first(), page.locator('.checks').last()]
  assert.deepEqual(await page.locator('.checks h2').allTextContents(), ['Was für M8 noch zu tun ist', 'Was für M9 noch zu tun ist'])
  assert.match(await text(page, '#view'), /niedrigsten Stufe seiner Kurse:\s+Klassen 5 bis 10 M8 · Grundkurs M7 · Leistungskurs M7/)
  const cells = async (panel, name) => (await panel.locator('summary', { hasText: name }).locator('> span').allInnerTexts()).map(value => value.replace(/\s+/g, ' '))
  assert.deepEqual(await cells(forM8, 'Lernziele'), ['erfüllt', 'erfüllt', 'erfüllt'])
  assert.deepEqual(await cells(forM8, 'Umfang'), ['erfüllt', 'Liste fehlt', 'Liste fehlt'])
  assert.deepEqual(await cells(forM8, 'Ordner'), ['erfüllt', '2 von 7 ohne englische Frage 1 von 7 nicht verbunden', '1 von 7 ohne englische Frage'])
  assert.deepEqual(await cells(forM9, 'Karte'), ['erfüllt', 'M8 fehlt', 'M8 fehlt'])
  assert.deepEqual(await cells(forM9, 'Bausteine'), ['erfüllt', '1 von 4 offen', 'erfüllt'])
  assert.deepEqual(await cells(forM9, 'Vollständige Arbeit'), ['erfüllt', 'erfüllt', 'fehlt'])
  assert.deepEqual(await cells(forM9, 'Weg im Chat'), ['3 von 8 Läufe offen', 'erfüllt', 'erfüllt'])
  await forM8.locator('summary', { hasText: 'Ordner' }).click()
  const named = forM8.locator('details[open] li')
  assert.deepEqual(await named.evaluateAll(all => all.map(e => [e.firstChild.textContent.trim(), e.querySelector('small').textContent])),
    [['Raum <i>', 'GK, LK'], ['Zufall', 'GK'], ['Raum <i>', 'GK']])
  assert.equal(await named.last().locator('.katex').count(), 1)
  await forM9.locator('summary', { hasText: 'Weg im Chat' }).click()
  assert.match(await forM9.locator('details[open]').innerText(), /Mit AutoPilot fehlt noch:\s+der ganze Kurs am Stück 5–10\s+Klasse 5 → Klasse 6 5–10\s+Abschlussarbeit 5–10/)
  await close(page)
  page = await open('lineare-algebra')
  assert.deepEqual(await page.locator('.checks h2').allTextContents(), ['Für M8 ist nichts mehr zu tun', 'Für M9 ist nichts mehr zu tun'])
  assert.deepEqual(await cells(page.locator('.checks').last(), 'Vollständige Arbeit'), ['entfällt'])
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
      await page.locator('.checks summary', { hasText: 'Ordner' }).tap()
      assert.match(await text(page, '.checks details[open] summary'), /Ordner\s+5–10\s+erfüllt\s+GK\s+2 von 7 ohne englische Frage/)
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
  // A branch before its merge is never taken for main.
  page = await open(undefined, {}, { json: { ...data, preview: 'feat/<x>' } })
  assert.equal(await text(page, '#note'), 'Vorschau: Zu sehen ist der Zweig feat/<x>. Er ist noch nicht auf main.')
  assert.match(await text(page, '#foot'), /^Stand von feat\/<x> vom /)
  await close(page)
  page = await open(undefined, {}, { status: 502, body: '' })
  assert.equal(await text(page, '#note'), 'Das Dashboard antwortet nicht.')
  await close(page)
} finally {
  await browser.close()
}
console.log('Dashboard: every subject with its level, one page shape, tiles, phone and failures are right.')
