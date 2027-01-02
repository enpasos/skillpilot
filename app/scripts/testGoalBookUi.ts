// SPDX-License-Identifier: Apache-2.0
/**
 * Walks through the learning goal books as a reader does: shelf, grade, building block, goal, task, search, federal state,
 * feedback, the other language, a phone and paper. The pages are written from the courses into a folder of this test, so it
 * needs no build. The pictures are drawn by the test.
 */
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import type { BrowserContextOptions, Page } from 'playwright'
import { bookCopy, landName } from '../src/components/goalBook/bookCopy'
import { bookAddress, contentsUrl, hasLand, pageUrl, shelfUrl, shortId, sourcesUrl, type BookContents, type Language } from '../src/utils/goalBook'
import { GOAL_BOOK_EDITION, GOAL_BOOKS, goalBookDefinitionForLanguage } from '../src/utils/goalBookPublicationRegistry'
import { openBrowser } from './goalBooks/browser'
import { readPassages } from './goalBooks/curriculumPassages'
import { writePages } from './goalBooks/pages'
import { bookBlocks, readBooks, readGoals } from './goalBooks/readCourse'
import { startViteTestServer } from './viteTestServer'

const ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url))), APP = join(ROOT, 'app'), FIXTURE = 'scripts/fixtures/goalBookUi.html', SHEET = 'scripts/goalBooks/paper/index.html'
const work = mkdtempSync(join(tmpdir(), 'skillpilot-book-ui-')), goals = readGoals(ROOT), books = readBooks(ROOT, goals), fileOf = (url: string) => join(work, url)
writePages(books, readPassages(ROOT, goals), fileOf('lernzielbuch/seiten'))

// What the walk needs, chosen from the courses as they are today.
const spots = books.flatMap(book => bookBlocks(book).map(spot => ({ book, ...spot }))), need = <T,>(value: T | undefined, what: string): T => value ?? assert.fail(`the walk needs ${what}`)
const mathematics = books[0], mathBlocks = spots.filter(({ book, block }) => book === mathematics && !block.kind)
const shown = need(mathBlocks.find(({ part, block }) => part !== mathematics.parts[0] && block.goals.length > 1 && block.goals.every(({ picture }) => picture) && block.goals.some(({ requires }) => requires.length)), 'a building block with pictures')
const notInLand = need(mathBlocks.flatMap(({ block }) => block.goals.map(goal => ({ block, goal }))).find(({ goal }) => goal.lands.length && !goal.lands.includes('DE-BY')), 'a goal outside Bavaria')
const inLand = need(mathBlocks.flatMap(({ part, block }) => block.goals.map(goal => ({ part, goal }))).find(({ goal }) => goal.lands.includes('DE-BY')), 'a goal in Bavaria')
const linearAlgebra = need(books.find(({ bookId }) => bookId === 'us-linear-algebra-mit-1806-aligned'), 'Linear Algebra')
const lecture = need(spots.find(({ book, block }) => book === linearAlgebra && block.goals.some(({ lectures }) => lectures?.some(({ passages }) => passages.length))), 'a building block with lectures')
const extension = need(mathBlocks.find(({ part, block }) => part.id !== 'X' && block.level === 'lk'), 'a building block of the advanced course')
const de = bookCopy.de, en = bookCopy.en, MATHEMATICS = mathematics.bookId
/** How a text with formulas looks without them. */
const plain = (text: string) => text.split('$')[0].trim()

const [server, press, browser] = await Promise.all([startViteTestServer(APP, FIXTURE, { plugins: tailwindcss() }), startViteTestServer(APP, SHEET, { plugins: tailwindcss() }), openBrowser()])
const html = readFileSync(join(APP, FIXTURE), 'utf8').replace('./goalBookUi.tsx', '/scripts/fixtures/goalBookUi.tsx'), dot = Buffer.from('R0lGODlhEAAJAIAAAMzMzAAAACH5BAAAAAAALAAAAAAQAAkAAAIKhI+py+0Po5yUFQA7', 'base64')
const errors: string[] = [], failing = new Set<string>(), asked: string[] = []
async function open(address: string, options: BrowserContextOptions & { language?: Language; from?: string } = {}): Promise<Page> {
  const { language = 'de', from = server.baseUrl, ...rest } = options, context = await browser.newContext({ locale: 'de-DE', viewport: { width: 1366, height: 900 }, ...rest }), page = await context.newPage()
  // tsx marks every function that has a name, also those that run in the browser.
  await context.addInitScript({ content: 'globalThis.__name = one => one' })
  await context.addInitScript(([chosen]) => { if (!localStorage.getItem('skillpilot_lang')) localStorage.setItem('skillpilot_lang', chosen) }, [language])
  page.on('pageerror', error => errors.push(`${address}: ${String(error)}`))
  page.on('console', message => { if (message.type() === 'error' && !/Failed to load resource/u.test(message.text())) errors.push(`${address}: ${message.text()}`) })
  await context.route(url => url.pathname === '/lernzielbuch' || url.pathname === '/lernziel-feedback', route => route.fulfill({ contentType: 'text/html; charset=utf-8', body: html }))
  await context.route(url => url.pathname.startsWith('/lernzielbuch/'), async route => {
    const { pathname } = new URL(route.request().url())
    asked.push(pathname)
    if (failing.delete(pathname)) return route.fulfill({ status: 503, body: '' })
    if (pathname.startsWith('/lernzielbuch/bilder/')) return route.fulfill({ contentType: 'image/gif', body: dot })
    return existsSync(fileOf(pathname)) ? route.fulfill({ contentType: 'application/json', body: readFileSync(fileOf(pathname)) }) : route.fulfill({ status: 404, body: '' })
  })
  await page.goto(`${from}${address}`)
  return page
}
const close = (page: Page) => page.context().close()
const query = (page: Page) => new URL(page.url()).searchParams
const waitForQuery = (page: Page, name: string, value: string | null) => page.waitForURL(url => url.searchParams.get(name) === value)

/** What every page owes to somebody who listens to it or reads it on a phone. */
async function checkPage(page: Page, where: string) {
  const found = await page.evaluate(() => {
    const visible = (one: Element) => one.checkVisibility(), named = (one: Element) => one.getAttribute('aria-label') || one.textContent?.trim() || (one as HTMLInputElement).labels?.[0]?.textContent?.trim() || one.querySelector('img[alt]:not([alt=""])')
    const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter(visible).map(one => Number(one.tagName[1])), ids = [...document.querySelectorAll('[id]')].map(one => one.id)
    return {
      titles: headings.filter(level => level === 1).length, jumps: headings.filter((level, index) => index > 0 && level > headings[index - 1] + 1).length, mains: document.querySelectorAll('main').length,
      nameless: [...document.querySelectorAll('.ls :is(a, button, input, select)')].filter(one => visible(one) && !named(one)).map(one => one.outerHTML.slice(0, 120)), twice: ids.filter((id, index) => ids.indexOf(id) !== index),
      silent: [...document.querySelectorAll('.book-picture img')].filter(one => !one.getAttribute('alt')).length, wide: document.documentElement.scrollWidth - innerWidth, typed: /\$[^$]+\$/u.exec(document.querySelector('.ls')!.textContent ?? '')?.[0],
    }
  })
  assert.deepEqual({ ...found, wide: found.wide <= 0 }, { titles: 1, jumps: 0, mains: 1, nameless: [], twice: [], silent: 0, wide: true, typed: undefined }, where)
}

async function readShelf() {
  const page = await open('/lernzielbuch'), covers = page.locator('.book-cover')
  await covers.first().waitFor()
  assert.deepEqual(await covers.evaluateAll(all => all.map(one => one.getAttribute('href'))), books.map(({ bookId }) => bookAddress({ book: bookId })), 'the shelf has every book')
  const shelf = JSON.parse(readFileSync(fileOf(shelfUrl), 'utf8')) as { goals: number; blocks: number }[]
  await page.getByText(de.inBlocks(shelf[0].goals, shelf[0].blocks)).waitFor()
  await checkPage(page, 'the shelf')
  // The reader opens a book, a building block further down, and finds the way back to where it was.
  await covers.first().click()
  await page.locator('.book-block').first().waitFor()
  assert.equal(query(page).get('book'), MATHEMATICS)
  const part = mathematics.parts[0], box = page.locator('.book-block').last()
  assert.equal(await page.locator('.book-register a').count(), mathematics.parts.length, 'the thumb index has every part')
  assert.equal(await page.locator('.book-register [aria-current="page"]').getAttribute('title'), part.title.de)
  await checkPage(page, 'a grade')
  await box.click()
  await page.getByTestId('book-block').locator('.book-goal').first().waitFor()
  assert.equal(await page.evaluate(() => scrollY), 0, 'a building block begins at its top')
  await page.locator('.book-way a').click()
  await box.waitFor()
  await page.waitForFunction(() => { const last = [...document.querySelectorAll('.book-block')].at(-1)!.getBoundingClientRect(); return last.top >= 0 && last.bottom <= innerHeight })
  await page.goBack(); await page.locator('.book-goal').first().waitFor()
  await page.goBack(); await box.waitFor()
  await page.locator('.ls-top a').click(); await covers.first().waitFor()
  await close(page)
}

async function readBlock() {
  const { part, block } = shown, page = await open(bookAddress({ book: MATHEMATICS, block: block.id })), sheet = page.getByTestId('book-block')
  await sheet.locator('.book-goal').first().waitFor()
  assert.match(await sheet.locator('h2').innerText(), new RegExp(`^${block.number!.replace('.', '\\.')}\\s`, 'u'), 'a building block has its number')
  assert.match(await page.title(), new RegExp(`^${block.number!.replace('.', '\\.')} .*\\| ${de.paperBook} \\| SkillPilot$`, 'u'))
  for (const text of [block.question!.de, block.idea!.de]) assert.ok((await sheet.locator('.book-opening').innerText()).includes(plain(text)), 'its question and its idea')
  assert.deepEqual(await sheet.locator('.book-goal').evaluateAll(all => all.map(one => one.id)), block.goals.map(({ id }) => `goal-${id}`))
  assert.deepEqual(await sheet.locator('.book-picture img').evaluateAll(all => all.map(one => one.getAttribute('alt'))), block.goals.map(({ picture }) => picture!.alt.de), 'every picture is described')
  await checkPage(page, 'a building block')
  // A picture becomes larger and smaller again.
  const goal = sheet.locator('.book-goal').first(), picture = goal.locator('.book-picture'), width = (await picture.boundingBox())!.width
  await picture.click()
  await page.waitForFunction(before => document.querySelector('.book-picture')!.getBoundingClientRect().width > before * 1.3, width)
  await goal.getByRole('button', { name: new RegExp(`^${de.shrink}`, 'u') }).click()
  // The closing task is there to read on request, without its solution.
  const task = sheet.locator('.book-task'), text = task.locator('.book-task-text')
  assert.equal(await text.evaluate(one => (one as HTMLElement).inert), true, 'a closed task is not read aloud')
  await task.getByRole('button', { name: de.readTask }).click()
  assert.equal(await text.evaluate(one => (one as HTMLElement).inert), false)
  const solution = goals.get(block.tasks[0].id)!.goal.examData as { solutionContent?: string }
  assert.ok(solution.solutionContent && !(await page.content()).includes(plain(solution.solutionContent).slice(0, 80)), 'no solution')
  await task.getByRole('button', { name: de.closeTask }).click()
  // The official curricula are loaded when somebody asks for them.
  const sources = sourcesUrl(MATHEMATICS, part.id)
  assert.ok(!asked.includes(sources))
  await goal.locator('.book-curriculum > summary').click()
  await goal.locator('.book-passage').first().waitFor()
  assert.ok(asked.includes(sources))
  assert.ok((await goal.locator('.book-curriculum').innerText()).includes(block.goals[0].id), 'the ID of the goal for somebody who quotes it')
  // To learn here leads into the same course, and the neighbours are one click away.
  assert.match((await page.getByRole('link', { name: de.learn }).getAttribute('href'))!, new RegExp(`&l=${mathematics.landscapeId}(?:&course=seki)?$`, 'u'))
  const all = bookBlocks(mathematics), at = all.findIndex(one => one.block === block)
  for (const [way, to] of [['next', all[at + 1].block], ['previous', block]] as const) {
    await page.locator(`.book-turn[data-way="${way}"]`).click(); await waitForQuery(page, 'baustein', shortId(to.id))
    await sheet.locator(`.book-goal[id="goal-${to.goals[0].id}"]`).waitFor()
  }
  // What a learner brings along leads to the goal itself.
  const before = page.locator('.book-places[data-places="before"] a').first(), name = await before.innerText()
  await before.click(); await page.waitForURL(url => url.hash.startsWith('#goal-'))
  const wanted = page.locator(`[id="${new URL(page.url()).hash.slice(1)}"]`)
  await wanted.waitFor(); assert.equal(await wanted.locator('h4').innerText(), name)
  await page.waitForFunction(id => { const { top, bottom } = document.getElementById(id)!.getBoundingClientRect(); return bottom > 0 && top < innerHeight }, new URL(page.url()).hash.slice(1))
  await close(page)
}

async function searchBook() {
  const page = await open(bookAddress({ book: MATHEMATICS })), field = page.getByRole('searchbox'), { goal, block } = notInLand
  await page.locator('.book-block').first().waitFor()
  await field.fill('Pythagoras'); await page.locator('.book-results li').first().waitFor()
  assert.match(await page.getByRole('status').innerText(), /^\d+ Treffer$/u)
  assert.equal(query(page).get('suche'), 'Pythagoras', 'a search has an address')
  await checkPage(page, 'a search')
  await field.fill('xyzzy'); await page.getByText(de.found(0)).waitFor()
  await field.fill(goal.id); await page.locator('.book-results a').first().click()
  await page.locator(`[id="goal-${goal.id}"]`).waitFor()
  assert.ok((await page.locator('.book-opening h2').innerText()).startsWith(block.number!), 'a goal opens in its building block')
  // The reader's state: here this goal stands in no curriculum, and the book says so.
  await page.getByLabel(de.land).selectOption('BY'); await waitForQuery(page, 'land', 'BY')
  await page.locator(`[id="goal-${goal.id}"]`).getByText(de.notHere('Bayern')).waitFor()
  await page.goto(`${server.baseUrl}${bookAddress({ book: MATHEMATICS, goal: shortId(inLand.goal.id), land: 'BY' })}`)
  const here = page.locator(`[id="goal-${inLand.goal.id}"] .book-here`)
  await here.locator('.book-passage').first().waitFor()
  assert.equal(await here.locator('b').innerText(), landName('BY', 'de'))
  await page.locator('.book-way a').click(); await page.locator('.book-blocks').first().waitFor()
  assert.equal(query(page).get('land'), 'BY', 'the state stays while the reader turns the pages')
  const { parts } = JSON.parse(readFileSync(fileOf(contentsUrl(MATHEMATICS, 'de')), 'utf8')) as BookContents, cards = parts.find(({ id }) => id === inLand.part.id)!.sections.flatMap(({ blocks }) => blocks)
  assert.equal(await page.locator('.book-blocks > [data-absent]').count(), cards.filter(({ kind, goals: count, lands }) => kind !== 'opening' && count > 0 && !hasLand(lands, 'BY')).length, 'what is not in the curriculum steps back')
  await close(page)
}

async function giveFeedback() {
  const bindings: string[] = []
  for (const [language, book, block] of [['de', mathematics, shown.block], ['en', mathematics, shown.block], ['en', linearAlgebra, lecture.block]] as const) {
    const page = await open(bookAddress({ book: book.bookId, block: block.id }), { language }), goal = block.goals[0], edition = goalBookDefinitionForLanguage(book.landscapeId, language)!, button = page.locator('.book-goal').first().locator('.book-feedback button')
    let works = false
    await page.route('**/api/public/goal-feedback/v1/current-binding?*', route => {
      const { bookId, goalId } = Object.fromEntries(new URL(route.request().url()).searchParams), digest = (letter: string) => `sha256:${letter.repeat(64)}`
      bindings.push(`${bookId} ${goalId}`)
      return works ? route.fulfill({ contentType: 'application/json', body: JSON.stringify({ bookId, goalId, edition: GOAL_BOOK_EDITION, goalFingerprint: digest('a'), pageFingerprint: digest('b'), bookDigest: digest('c'), page: 7 }) }) : route.fulfill({ status: 503, body: '' })
    })
    await button.click(); await page.getByRole('alert').getByText(bookCopy[language].feedbackFailed).waitFor()
    works = true
    await button.click(); await page.waitForURL(url => url.pathname === '/lernziel-feedback')
    assert.deepEqual([query(page).get('bookId'), query(page).get('goalId')], [edition.bookId, goal.id], 'feedback names the edition in the language of the reader')
    await close(page)
  }
  assert.equal(bindings.length, 6)
}

async function readInEnglish() {
  const page = await open('/lernzielbuch', { language: 'en', locale: 'en-GB' })
  await page.getByRole('heading', { level: 1, name: en.shelf }).waitFor()
  assert.deepEqual(await page.locator('.book-shelf h2').allInnerTexts(), [en.university, en.school], 'an English reader sees the university courses first')
  await checkPage(page, 'the English shelf')
  await page.goto(`${server.baseUrl}${bookAddress({ book: linearAlgebra.bookId, block: lecture.block.id })}`)
  await page.locator('.book-goal').first().waitFor()
  assert.ok((await page.locator('.book-opening h2').innerText()).includes(plain(lecture.block.title.en)))
  const links = page.locator('.book-goal .book-comic a')
  assert.ok(await links.count() > 1)
  for (const href of await links.evaluateAll(all => all.map(one => (one as HTMLAnchorElement).getAttribute('href')!))) assert.match(href, /^(?:https:\/\/|\/)/u)
  await checkPage(page, 'a building block of Linear Algebra')
  assert.equal(await page.getByLabel(en.land).count(), 0, 'a university course has no federal state')
  // The other language shows the same place.
  const address = page.url()
  await page.locator('button[data-language="de"]').click()
  await page.getByRole('link', { name: de.learn }).waitFor()
  assert.equal(page.url(), address)
  assert.ok((await page.locator('.book-opening h2').innerText()).includes(plain(lecture.block.title.de)))
  await close(page)
}

/** Addresses from before the shelf, in comics, in saved feedback and in bookmarks. */
async function openOldAddresses() {
  const goal = shown.block.goals[0].id, title = plain(shown.block.goals[0].title.de)
  for (const address of [`/lernzielbuch#goal-${goal}`, `/lernzielbuch?landscape=${mathematics.landscapeId}#goal-${goal}`, `/lernzielbuch?book=${MATHEMATICS}&landscape=${mathematics.landscapeId}&view=de-he-gk#goal-${goal}`]) {
    const page = await open(address)
    await page.locator(`[id="goal-${goal}"] h4`).filter({ hasText: title }).waitFor()
    await close(page)
  }
  for (const { bookId, landscapeId } of GOAL_BOOKS) {
    const page = await open(bookAddress({ book: bookId })), book = need(books.find(one => one.landscapeId === landscapeId), bookId)
    await page.locator('.book-register a').nth(book.parts.length - 1).waitFor()
    await close(page)
  }
  const lost = await open(bookAddress({ book: MATHEMATICS, block: 'ffffffff' }))
  await lost.getByText(de.missing).waitFor(); await lost.locator('.book-block').first().waitFor()
  await close(lost)
}

async function recover() {
  const contents = contentsUrl(MATHEMATICS, 'de'), pages = pageUrl(MATHEMATICS, shown.part.id, 'de')
  failing.add(contents)
  const page = await open(bookAddress({ book: MATHEMATICS, block: shown.block.id }))
  await page.getByText(de.failed).waitFor()
  failing.add(pages)
  await page.getByRole('button', { name: de.retry }).click()
  await page.locator('.book-opening h2').waitFor(); await page.getByText(de.failed).waitFor()
  await page.getByRole('button', { name: de.retry }).click()
  await page.locator('.book-goal').first().waitFor()
  await close(page)
}

async function readOnPhone() {
  const phone = { viewport: { width: 360, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
  const addresses = ['/lernzielbuch', bookAddress({ book: MATHEMATICS }), bookAddress({ book: MATHEMATICS, block: shown.block.id, land: 'BY' }), bookAddress({ book: MATHEMATICS, find: 'Dreieck' }), bookAddress({ book: linearAlgebra.bookId, block: lecture.block.id })]
  for (const address of addresses) {
    const page = await open(address, phone)
    await page.locator('.book-cover, .book-block, .book-goal, .book-results li').first().waitFor()
    await checkPage(page, `${address} on a phone`)
    await close(page)
  }
}

async function print() {
  const page = await open(bookAddress({ book: MATHEMATICS, block: extension.block.id }))
  await page.locator('.book-task').waitFor()
  // The reviews so far were made with AI. Everybody who reads the book can learn that, on the screen and on paper.
  const STATE = /mit KI geprüft und können sich noch ändern|checked with AI and may still change/u
  await page.locator('.book-about > summary').click()
  assert.match(await page.locator('.book-about').innerText(), STATE)
  assert.equal(await page.locator('.book-about a[href="/curricula"]').count(), 1, 'the way to the levels of all subjects')
  await page.locator('.book-about > summary').click()
  await page.emulateMedia({ media: 'print' })
  for (const gone of ['.book-tools', '.book-register', '.book-way', '.book-actions', '.book-turns', '.book-goal footer', '.ls-top']) assert.equal(await page.locator(gone).first().isVisible(), false, `${gone} is not printed`)
  assert.ok(await page.locator('.book-task-text').evaluate(one => one.scrollHeight <= one.clientHeight + 1), 'a printed task stands in full')
  assert.ok(await page.locator('.book-on-paper').first().isVisible(), 'the ID of a goal leads back to its page')
  await close(page)
  // The book of a whole part, as the build prints it. The sheet itself refuses anything that is wider than the page.
  for (const [bookId, partId, language] of [[linearAlgebra.bookId, 'I', 'en'], [MATHEMATICS, '5', 'de']] as const) {
    const sheet = await open(`/${SHEET}`, { from: press.baseUrl, viewport: { width: 680, height: 1000 } }), book = need(books.find(one => one.bookId === bookId), bookId), blocks = need(book.parts.find(({ id }) => id === partId), partId).sections.flatMap(section => section.blocks)
    await sheet.emulateMedia({ media: 'print' })
    await sheet.waitForFunction(() => typeof window.drawBook === 'function')
    const numbers = Object.fromEntries(blocks.map(({ id }, index) => [`baustein-${id}`, index + 3]))
    const title = await sheet.evaluate(([name, part, tongue, pages]) => window.drawBook(name, part, tongue, pages), [bookId, partId, language, numbers] as const)
    assert.ok(title.endsWith(book.parts.find(({ id }) => id === partId)!.title[language]))
    assert.deepEqual(await sheet.locator('.paper-block').evaluateAll(all => all.map(one => one.id)), blocks.map(({ id }) => `baustein-${id}`), 'every building block is printed')
    assert.deepEqual(await sheet.locator('.paper-contents li > a > i').allTextContents(), blocks.map((_, index) => String(index + 3)), 'the contents name the pages')
    assert.equal(await sheet.locator('.paper-block .book-task').count(), blocks.reduce((count, { tasks }) => count + tasks.length, 0))
    assert.equal(await sheet.locator('.paper-block button').count(), 0, 'nothing that only works on a screen')
    assert.match(await sheet.locator('.paper-about').innerText(), STATE)
    // The sheet comes from a server on this machine. In the PDF a link leads to a place in it or to the web.
    const links = await sheet.locator('a[href]').evaluateAll(all => all.map(one => one.getAttribute('href')!))
    assert.deepEqual(links.filter(one => !/^(?:#|https:\/\/)/u.test(one)), [], 'no link leads back to the machine that printed the book')
    assert.ok(links.some(one => one.startsWith('#goal-')), 'a goal of this part is linked in the PDF itself')
    // Grade 5 opens its book, so nothing that it needs stands in another part.
    assert.equal(links.some(one => one.startsWith('https://skillpilot.com/lernzielbuch?')), partId !== '5', 'a goal of another part is linked on the website')
    assert.deepEqual(await sheet.evaluate(all => all.filter(one => one.startsWith('#') && !document.getElementById(one.slice(1))), links), [], 'every link inside finds its place')
    await close(sheet)
  }
}

try {
  // One after the other for the walks that watch which files are asked for, the others side by side.
  await readBlock()
  await recover()
  await Promise.all([readShelf(), searchBook(), giveFeedback()])
  await Promise.all([readInEnglish(), openOldAddresses(), readOnPhone(), print()])
  assert.deepEqual(errors, [])
  console.log(`Learning goal books in the browser: ${books.length} books, ${asked.length} files read.`)
} finally {
  await browser.close()
  await Promise.all([server.close(), press.close()])
  rmSync(work, { recursive: true, force: true })
}
