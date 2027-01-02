// SPDX-License-Identifier: Apache-2.0
/**
 * Checks the learning goal books as they were built, before an application with them is built or delivered: everything that
 * the page, a PDF or feedback names is there, and nothing else is.
 *
 *   npm run check:goal-books
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { contentsUrl, pageUrl, searchUrl, shelfUrl, shortId, sourcesUrl, type BookContents, type BookPage, type BookSources, type Language, type SearchEntry, type ShelfBook } from '../../src/utils/goalBook'
import { GOAL_BOOK_EDITION, GOAL_BOOKS, goalBookDefinitionByLandscapeId } from '../../src/utils/goalBookPublicationRegistry'
import { digestOf } from './pages'

const PUBLIC = resolve(fileURLToPath(new URL('../../public', import.meta.url))), ROOT = '/lernzielbuch/'
// The notes of the build about what it made, for its next run.
const named = new Set([`${ROOT}bilder/bilder.json`, `${ROOT}pdf/druck.json`])
const read = (url: string) => {
  const file = join(PUBLIC, url)
  assert.ok(existsSync(file) && statSync(file).size > 0, `${url} is missing`)
  named.add(url)
  return readFileSync(file)
}
const json = <T>(url: string) => JSON.parse(read(url).toString('utf8')) as T
const exists = (url: string) => { if (!named.has(url)) read(url) }

const shelf = json<ShelfBook[]>(shelfUrl), courses = [...new Set(GOAL_BOOKS.map(({ landscapeId }) => landscapeId))]
assert.deepEqual(shelf.map(({ landscapeId }) => landscapeId).sort(), courses.sort(), 'every registered course has its book on the shelf, and no other')
let pages = 0, pdfs = 0
for (const { bookId, landscapeId } of shelf) for (const language of ['de', 'en'] as const satisfies readonly Language[]) {
  const book = json<BookContents>(contentsUrl(bookId, language)), blocks = new Set(book.parts.flatMap(({ sections }) => sections.flatMap(section => section.blocks.map(({ id }) => shortId(id)))))
  const where = (id: string) => `${bookId}, ${language}, ${id}`
  assert.deepEqual([book.bookId, book.landscapeId, book.edition, book.language], [bookId, landscapeId, GOAL_BOOK_EDITION, language])
  const printed = GOAL_BOOKS.some(edition => edition.landscapeId === landscapeId && edition.language === language)
  for (const part of book.parts) {
    const page = json<BookPage>(pageUrl(bookId, part.id, language)), cards = part.sections.flatMap(section => section.blocks)
    assert.deepEqual(page.blocks.map(({ id }) => id), cards.map(({ id }) => id), where(`${part.id}: the page has the building blocks of the contents`))
    for (const [index, { id, goals, tasks, needs }] of page.blocks.entries()) {
      assert.deepEqual([goals.length, tasks.length], [cards[index].goals, cards[index].tasks], where(id))
      for (const one of [...goals, ...tasks]) assert.equal(book.places[shortId(one.id)], shortId(id), where(one.id))
      for (const place of needs) if (!place.book) assert.ok(blocks.has(book.places[shortId(place.id)]), where(`${id} needs ${place.id}`))
      for (const { picture } of [...goals, cards[index]]) if (picture) exists(picture)
      pages++
    }
    if (book.curricula) json<BookSources>(sourcesUrl(bookId, part.id))
    assert.equal(Boolean(part.pdf), printed, where(`${part.id}: a PDF`))
    if (!part.pdf) continue
    assert.equal(read(part.pdf.url).length, part.pdf.bytes, where(`${part.id}: the size of the PDF`))
    const about = execFileSync('pdfinfo', [join(PUBLIC, part.pdf.url)], { encoding: 'utf8' })
    assert.match(about, new RegExp(`^Pages:\\s+${part.pdf.pages}$`, 'mu'), where(`${part.id}: the pages of the PDF`))
    assert.match(about, /\(A4\)/u, where(`${part.id}: the PDF has the size A4`))
    // A machine without the font of the sheet (paper.css) would print with another one, and other widths, without a word.
    assert.match(execFileSync('pdffonts', [join(PUBLIC, part.pdf.url)], { encoding: 'utf8' }), /\+LiberationSans\s/u, where(`${part.id}: the font of the PDF`))
    // The PDF is printed from a server on this machine, and no link may lead back there.
    assert.doesNotMatch(execFileSync('pdfinfo', ['-url', join(PUBLIC, part.pdf.url)], { encoding: 'utf8', maxBuffer: 1 << 26 }), /127\.0\.0\.1|localhost/u, where(`${part.id}: the links of the PDF`))
    pdfs++
  }
  for (const [id, kind] of json<SearchEntry[]>(searchUrl(bookId, language))) assert.ok(blocks.has(kind === 0 || kind === 3 ? id : book.places[id]), where(`the search finds ${id}`))
}

// Feedback names an edition and the digest of its text (GoalFeedbackPublicationRegistry.java).
const index = json<{ books: { bookId: string; model: { url: string; sha256: string } }[] }>(`${ROOT}index.json`)
assert.deepEqual(index.books.map(({ bookId }) => bookId), GOAL_BOOKS.map(({ bookId }) => bookId))
for (const { bookId, model } of index.books) {
  assert.equal(digestOf(read(model.url)), model.sha256, `the digest of ${model.url}`)
  assert.ok(goalBookDefinitionByLandscapeId(json<{ book: { landscapeId: string } }>(model.url).book.landscapeId), `${bookId} has a course`)
}

const left = readdirSync(join(PUBLIC, ROOT), { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name).slice(PUBLIC.length)).filter(url => !named.has(url))
assert.deepEqual(left.slice(0, 10), [], `${left.length} files belong to no book`)
console.log(`Learning goal books: ${shelf.length} books in two languages, ${pages} pages and ${pdfs} PDFs are complete.`)
