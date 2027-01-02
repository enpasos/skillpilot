// SPDX-License-Identifier: Apache-2.0
/**
 * Tests how the learning goal books are read from their courses and written for the page: every building block and every
 * goal of a course stands in its book once, every text can be drawn, no solution gets in, and the same courses always give
 * the same books. It needs neither pictures nor a browser. What a reader sees is tested by testGoalBookUi.ts, the finished
 * books by goalBooks/check.ts.
 */
import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import katex from 'katex'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import { contentsUrl, extentOf, landIndex, pageUrl, searchUrl, shelfUrl, shortId, sourcesUrl, type BookContents, type BookPage, type BookSources, type Passage, type SearchEntry, type ShelfBook } from '../src/utils/goalBook'
import { goalBookLinkMarksSolution, goalBookNormalizedLinkUrl, goalBookTextUrls } from '../src/utils/goalBookLinks'
import { GOAL_BOOKS, MAX_GOAL_BOOK_DESCRIPTION_LENGTH } from '../src/utils/goalBookPublicationRegistry'
import { readPassages } from './goalBooks/curriculumPassages'
import { writeFeedbackCatalog } from './goalBooks/feedbackCatalog'
import { digestOf, writePages } from './goalBooks/pages'
import { bookBlocks, germanOnly, pictureOf, readBooks, readGoals, relativesOf, SCHOOL_COURSE_NAMES } from './goalBooks/readCourse'

const ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url))), goals = readGoals(ROOT), books = readBooks(ROOT, goals)
assert.deepEqual(books.map(({ landscapeId }) => landscapeId).sort(), [...new Set(GOAL_BOOKS.map(({ landscapeId }) => landscapeId))].sort(), 'every registered course has a book')
assert.deepEqual(books.slice(0, SCHOOL_COURSE_NAMES.length).map(({ school }) => school), SCHOOL_COURSE_NAMES, 'the school subjects stand first on the shelf')

// The book and its course say the same.
type CourseBlock = { id: string; from?: string; title: string; question: string; goalIds: string[]; taskId: string; /** A task before the closing one. */ practiceIds?: string[] }
const courseOf = (subject: string) => JSON.parse(readFileSync(join(ROOT, `scripts/config/canonical-course-${subject}.json`), 'utf8')) as { blocks: CourseBlock[]; papers: { parts: { taskIds: string[] }[] }[] }
for (const book of books) {
  const all = bookBlocks(book), ids = all.flatMap(({ block }) => [...block.goals, ...block.tasks].map(({ id }) => id)), name = book.bookId
  assert.equal(new Set(ids).size, ids.length, `${name}: every goal and every task stands in it once`)
  for (const part of book.parts) {
    const numbers = part.sections.flatMap(({ blocks }) => blocks.flatMap(({ number }) => number ?? [])), first = numbers[0]?.split('.')[0]
    if (numbers.length > 1) assert.deepEqual(numbers, numbers.map((_, index) => `${first}.${index + 1}`), `${name}, ${part.id}: the building blocks are counted without a gap`)
    for (const { question, blocks } of part.sections) {
      assert.ok(blocks.length, `${name}, ${part.id}: no empty folder`)
      if (question) assert.match(question.de, /\?|!|\.$/u, `${name}: the big question of a folder`)
    }
  }
  // Word for word, so nothing of a solution can slip into a task.
  for (const { block } of all) {
    for (const { id, title, text } of block.goals) { const { goal } = goals.get(id)!; assert.deepEqual([title.de, text.de], [goal.title, goal.description], `${name}: the goal ${id}`) }
    for (const { id, title, intro, text, points, pass } of block.tasks) {
      const { goal } = goals.get(id)!, { taskContent, scoring } = goal.examData!
      assert.deepEqual([title.de, intro.de, text.de, points, pass], [goal.title, goal.description, taskContent, scoring!.maxPoints, scoring!.passingPoints], `${name}: the task ${id}`)
    }
  }
  for (const { block } of all) if (!block.kind) {
    assert.ok(block.number && block.question && block.goals.length && block.tasks.length, `${name}: the building block ${block.title.de} has a number, a question, goals and a closing task`)
    for (const { id, text, picture } of block.goals) {
      assert.ok(text.de.length <= MAX_GOAL_BOOK_DESCRIPTION_LENGTH, `${name}: ${id} is too long`)
      if (picture) assert.ok(picture.alt.de && picture.alt.en, `${name}: the picture of ${id} is described`)
    }
  }
  if (!book.school) continue
  const course = courseOf(book.school), from = new Map<string, CourseBlock>()
  for (const other of new Set(course.blocks.flatMap(block => block.from ?? []))) for (const block of courseOf(other).blocks) from.set(block.id, block)
  const drawn = new Map(all.map(({ block }) => [block.id, block]))
  for (const entry of course.blocks) {
    const { title, question, goalIds, practiceIds = [], taskId } = entry.from ? from.get(entry.id)! : entry, block = drawn.get(entry.id)
    assert.deepEqual([block?.title.de, block?.question?.de, block?.goals.map(({ id }) => id).sort(), block?.tasks.map(({ id }) => id)], [title, question, [...goalIds].sort(), [...practiceIds, taskId]], `${name}: the building block ${entry.id}`)
  }
  assert.deepEqual(all.filter(({ block }) => !block.kind).length, course.blocks.length, `${name}: no building block beside those of the course`)
  assert.deepEqual(all.filter(({ block }) => block.kind === 'paper').map(({ block }) => block.tasks.map(({ id }) => id)), course.papers.map(({ parts }) => parts[0].taskIds), `${name}: every examination paper`)
}

// Every text can be read as the page reads it, and every formula in it can be drawn. A formula that is not recognised leaves
// its delimiter behind. The page draws with the same plugins (InlineMathText.tsx, GoalBookMarkdown.tsx), only much slower.
const formulas = new Map<string, string>()
type Node = { type: string; value?: string; properties?: { className?: unknown }; children?: Node[] }
const collect = (text: string) => () => (tree: Node) => {
  const walk = ({ type, value = '', properties, children = [] }: Node) => {
    const names = properties?.className
    if (type === 'text') assert.ok(!value.includes('$'), `a formula stays as it was typed: ${text.slice(0, 300)}`)
    else if (Array.isArray(names) && names.includes('language-math')) formulas.set(`${names.includes('math-display')} ${children[0].value}`, text)
    else children.forEach(walk)
  }
  walk(tree)
}
const lines = new Set<string>(), paragraphs = new Set<string>()
for (const { part, section, block } of books.flatMap(bookBlocks)) for (const language of ['de', 'en'] as const) {
  for (const one of [part.title, part.question, section.title, section.question, ...section.path ?? [], block.title, block.question, block.idea, ...block.goals.flatMap(({ title, comic, lectures = [] }) => [title, comic?.title, ...lectures.map(lecture => lecture.title)]), ...block.tasks.map(({ title }) => title)])
    if (one?.[language].includes('$')) lines.add(one[language])
  for (const { text } of [...block.goals, ...block.tasks]) if (text[language].includes('$')) paragraphs.add(text[language])
}
for (const text of lines) Markdown({ children: text, remarkPlugins: [remarkMath], rehypePlugins: [collect(text)] })
for (const text of paragraphs) Markdown({ children: text, remarkPlugins: [remarkGfm, remarkMath], rehypePlugins: [collect(text)] })
for (const [formula, text] of formulas) {
  const [, display, tex] = /^(true|false) ([\s\S]*)$/u.exec(formula)!
  try { katex.renderToString(tex, { displayMode: display === 'true', throwOnError: true, strict: 'error' }) } catch (error) { assert.fail(`${String(error)} in ${text.slice(0, 300)}`) }
}

// A course names solutions of somebody else for the coach. Neither a text nor a link below it leads a reader to one.
const solutions = new Set([...goals.values()].flatMap(({ goal }) => (goal.resourceLinks ?? []).flatMap(({ type, url, urlEn }) => type === 'solution' ? [url, ...urlEn ? [urlEn] : []] : [])).map(goalBookNormalizedLinkUrl))
assert.ok(solutions.size > 0)
for (const book of books) for (const { block } of bookBlocks(book)) for (const { id, text, ...one } of [...block.goals, ...block.tasks]) {
  const lectures = 'lectures' in one ? one.lectures ?? [] : []
  for (const url of [...goalBookTextUrls(`${text.de} ${text.en}`), ...lectures.flatMap(({ url, passages }) => [url, ...passages.map(passage => passage.url)])])
    assert.ok(!solutions.has(goalBookNormalizedLinkUrl(url)) && !goalBookLinkMarksSolution('', url), `${book.bookId}: ${id} leads to the solution ${url}`)
}

// A picture stands in the book as in the Cockpit: only with its approval, and its English file only with an approval of its own.
const shown = (link: object) => pictureOf({ id: 'a goal', title: 'Ein Lernziel', description: '', resourceLinks: [{ type: 'goal-visualization', resourceType: 'image', url: 'bild.webp', urlEn: 'picture.webp', altText: 'Ein Bild', altTextEn: 'A picture', reviewStatus: 'pilot', reviewStatusEn: 'pilot', ...link }] }), alt = { de: 'Ein Bild', en: 'A picture' }
assert.deepEqual([shown({}), shown({ reviewStatusEn: 'rejected' }), shown({ reviewStatus: 'rejected' })], [{ de: 'bild.webp', en: 'picture.webp', alt }, { de: 'bild.webp', alt }, undefined])

// A text without English stays German in the English book. This list only becomes shorter.
assert.deepEqual([...germanOnly].filter(one => one !== 'task 93cdaa49-88e8-5e26-8506-656366d9ce3c'), [], 'these texts have no English edition')

const work = mkdtempSync(join(tmpdir(), 'skillpilot-books-test-'))
try {
  const passagesOf = readPassages(ROOT, goals), [folder, again] = [join(work, 'a/lernzielbuch/seiten'), join(work, 'b/lernzielbuch/seiten')], published = writePages(books, passagesOf, folder)
  assert.deepEqual([...writePages([...readBooks(ROOT, goals)], passagesOf, again)], [...published], 'the same courses always give the same books')
  const json = <T>(url: string) => JSON.parse(readFileSync(join(work, 'a', url), 'utf8')) as T
  const shelf = json<ShelfBook[]>(shelfUrl)
  assert.deepEqual(shelf.map(({ bookId }) => bookId), books.map(({ bookId }) => bookId))
  for (const [index, book] of books.entries()) for (const language of ['de', 'en'] as const) {
    const { bookId } = book, contents = json<BookContents>(contentsUrl(bookId, language)), cards = contents.parts.flatMap(({ sections }) => sections.flatMap(({ blocks }) => blocks)), known = new Set(cards.map(({ id }) => shortId(id)))
    assert.deepEqual(extentOf(cards), { goals: shelf[index].goals, blocks: shelf[index].blocks }, `${bookId}: the shelf names the extent of the book`)
    for (const { id } of contents.parts) {
      const text = readFileSync(join(work, 'a', pageUrl(bookId, id, language)), 'utf8'), { blocks } = JSON.parse(text) as BookPage
      assert.doesNotMatch(text, /solutionContent|passingCriteria/u, `${bookId}, ${id}: no solution`)
      for (const { goals: shown, tasks, needs, leadsTo, id: blockId } of blocks) {
        for (const task of tasks) assert.deepEqual(Object.keys(task), ['id', 'title', 'intro', 'text', 'points', 'pass'], `${bookId}: a task without its solution`)
        for (const { lectures = [] } of shown) for (const { title, url } of lectures) assert.ok(!goalBookLinkMarksSolution(title, url), `${bookId}: no link to a solution`)
        for (const place of [...needs, ...leadsTo]) assert.ok(place.title && place.where && place.id !== blockId, `${bookId}: ${blockId} names ${place.id}`)
        for (const place of leadsTo) if (!place.book) assert.ok(known.has(shortId(place.id)), `${bookId}: ${blockId} leads to ${place.id}`)
      }
      if (!contents.curricula || language === 'en') continue
      const sources = json<BookSources>(sourcesUrl(bookId, id)), goalsHere = new Map(blocks.flatMap(block => block.goals.map(goal => [shortId(goal.id), goal])))
      for (const [goal, passages] of Object.entries(sources.goals) as [string, Passage[]][]) for (const [land, document] of passages) {
        assert.ok(goalsHere.get(goal)!.lands >> land & 1, `${bookId}: a passage of ${goal} only from a state with this goal`)
        assert.match(sources.documents[document].url, /^https:\/\//u)
        assert.doesNotMatch(sources.documents[document].title, /fuer|ueber|oe(?=r|n|k)/u, `${bookId}: the title of a curriculum as a reader knows it`)
      }
    }
    const search = json<SearchEntry[]>(searchUrl(bookId, language))
    assert.equal(new Set(search.map(([id, kind]) => `${kind}${id}`)).size, search.length)
    assert.equal(search.length, cards.length + Object.keys(contents.places).length - cards.filter(({ kind }) => kind === 'opening').length, `${bookId}: the search knows every building block, goal and task`)
  }

  // Feedback names the edition and the text that a reader saw, each goal and each task once.
  const pictures = new Map(books.flatMap(bookBlocks).flatMap(({ block }) => block.goals.flatMap(({ picture }) => picture ? [picture.de, picture.en ?? picture.de] : [])).map(url => [url, digestOf(url)]))
  const files = writeFeedbackCatalog(books, goals, published, pictures, work), index = JSON.parse(readFileSync(join(work, 'index.json'), 'utf8')) as { books: { bookId: string; locale: string; pageCount: number; model: { sha256: string } }[] }
  assert.deepEqual(files, ['index.json', ...GOAL_BOOKS.map(({ bookId }) => `${bookId}.book-model.json`)])
  for (const { bookId, locale, pageCount, model } of index.books) {
    const bytes = readFileSync(join(work, `${bookId}.book-model.json`)), { pages } = JSON.parse(bytes.toString('utf8')) as { pages: { goalId: string; title: string; breadcrumbs: string[] }[] }
    const { language, landscapeId } = GOAL_BOOKS.find(one => one.bookId === bookId)!, book = books.find(one => one.landscapeId === landscapeId)!
    assert.equal(digestOf(bytes), model.sha256)
    assert.equal(locale.slice(0, 2), language)
    assert.deepEqual(pages.map(({ goalId }) => goalId), bookBlocks(book).flatMap(({ block }) => [...block.goals, ...block.tasks].map(({ id }) => id)))
    assert.equal(pages.length, pageCount)
  }
  assert.deepEqual(readdirSync(folder).sort(), ['regal.json', ...books.map(({ bookId }) => bookId)].sort())

  // Passages: those of the book's own subject first, at most four of a state, and the topic speaks for a goal without one.
  const mathematics = books[0], spots = bookBlocks(mathematics).flatMap(({ block }) => block.goals).filter(({ lands }) => lands.length)
  let direct = 0, topics = 0
  for (const { id, lands } of spots) {
    const found = passagesOf(id, lands, mathematics.landscapeId)
    assert.equal(new Set(found.map(({ land, name, place }) => `${land}, ${name}, ${place}`)).size, found.length, `${id}: every passage once`)
    for (const { land } of found) assert.ok(lands.map(landIndex).includes(land) && found.filter(one => one.land === land).length <= 4, `${id}: at most four passages of a state that has it`)
    if (found.some(one => one.direct)) direct++
    if (found.some(one => !one.direct)) topics++
  }
  assert.ok(direct > spots.length * .8 && topics, `most goals of Mathematics have a passage of their own (${direct} of ${spots.length}), some only their topic (${topics})`)
  assert.deepEqual(relativesOf(ROOT, 'politik-und-wirtschaft'), ['wirtschaft', 'politik-und-wirtschaft'], 'two subjects share building blocks, so each counts the states of both')
  assert.deepEqual(relativesOf(ROOT, 'mathematik'), ['mathematik'])
} finally {
  rmSync(work, { recursive: true, force: true })
}
console.log(`Learning goal books: ${books.length} courses read and written, ${formulas.size} formulas in ${lines.size + paragraphs.size} texts drawn.`)
