// SPDX-License-Identifier: Apache-2.0
/**
 * Writes the files that the page reads: the shelf with all books, and for every book and language its contents, one file for
 * every part and the search. The passages of the official curricula stand in files of their own, so that a reader loads only
 * what is open.
 */
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { extentOf, landsToBits, readingPicture, shortId as short, type BlockCard, type BookContents, type BookPage, type BookSources, type Language, type PageBlock, type Passage, type Place, type SearchEntry, type ShelfBook } from '../../src/utils/goalBook'
import { GOAL_BOOK_EDITION } from '../../src/utils/goalBookPublicationRegistry'
import { courseName } from '../../src/utils/publicLearningMap'
import type { PassagesOf } from './curriculumPassages'
import { bookBlocks, type Book, type BookBlock, type BookPart } from './readCourse'

export const digestOf = (value: unknown) => `sha256:${createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex')}`
const unique = <T,>(values: readonly T[], key: (value: T) => string) => [...new Map(values.map(value => [key(value), value])).values()]
export const save = (path: string, value: unknown) => writeFileSync(path, JSON.stringify(value))
/** The picture of a goal in this language, or the German one where no reviewed English one exists. */
export const pictureIn = ({ picture }: { picture?: { de: string; en?: string } }, language: Language) => picture && (language === 'en' && picture.en ? picture.en : picture.de)

type Spot = { book: Book; part: BookPart; block: BookBlock }
/** Where every goal stands, and which building blocks need it. */
function readPlaces(books: readonly Book[]) {
  const goalSpots = new Map<string, Spot[]>(), users = new Map<string, Spot[]>()
  // An opening is good for the whole course, so no block names it as something that a learner brings along.
  for (const book of books) for (const { part, block } of bookBlocks(book)) if (block.kind !== 'opening') for (const goal of block.goals) {
    const spot = { book, part, block }
    goalSpots.set(goal.id, [...goalSpots.get(goal.id) ?? [], spot])
    for (const id of goal.requires) users.set(id, [...users.get(id) ?? [], spot])
  }
  const placeOf = (id: string, title: string, spot: Spot, book: Book, language: Language): Place => {
    const elsewhere = spot.book !== book
    return { id, title, ...elsewhere ? { book: spot.book.bookId } : {}, where: [...elsewhere ? [courseName(spot.book.landscapeId, language)] : [], spot.part.title[language]].join(' · ') }
  }
  return {
    /** What a learner brings along. A building block that two books share is meant in the one that is open. */
    needs: (book: Book, block: BookBlock, language: Language) => {
      const own = new Set(block.goals.map(({ id }) => id))
      return [...new Set(block.goals.flatMap(({ requires }) => requires))].filter(id => !own.has(id)).flatMap(id => {
        const spots = goalSpots.get(id), spot = spots?.find(one => one.book === book) ?? spots?.[0], goal = spot?.block.goals.find(one => one.id === id)
        return spot && goal ? [placeOf(id, goal.title[language], spot, book, language)] : []
      })
    },
    /** The building blocks that go on from here, those of the same book first. */
    leadsTo: (book: Book, block: BookBlock, language: Language) => block.kind === 'opening' ? [] : unique(block.goals.flatMap(({ id }) => users.get(id) ?? []).filter(spot => spot.block.id !== block.id)
      .sort((a, b) => Number(b.book === book) - Number(a.book === book)), ({ block: { id } }) => id).map(spot => placeOf(spot.block.id, spot.block.title[language], spot, book, language)),
  }
}

/** An address names a goal or a block by the beginning of its ID, so no two of a book may begin alike. */
function checkAddresses(book: Book) {
  const blocks = bookBlocks(book).map(({ block }) => block)
  for (const ids of [blocks.map(({ id }) => id), blocks.flatMap(({ goals, tasks }) => [...goals, ...tasks].map(({ id }) => id))]) {
    const known = new Set<string>()
    for (const id of ids) {
      if (known.has(short(id))) throw new Error(`${book.bookId}: two entries have the address ${short(id)}`)
      known.add(short(id))
    }
  }
}

function cardOf(block: BookBlock, language: Language): BlockCard {
  const shown = block.goals.find(({ picture }) => picture), picture = shown && pictureIn(shown, language)
  return { id: block.id, ...block.kind ? { kind: block.kind } : {}, ...block.number ? { number: block.number } : {}, title: block.title[language], ...block.question ? { question: block.question[language] } : {},
    ...block.level ? { level: block.level } : {}, goals: block.goals.length, tasks: block.tasks.length, ...block.paper ? { paper: block.paper } : {},
    ...picture ? { picture: readingPicture(picture, 'karte') } : {}, lands: block.goals.reduce((bits, goal) => bits | landsToBits(goal.lands), 0) }
}

const contentsOf = (book: Book, language: Language, digest: string): BookContents => ({
  schemaVersion: 1, bookId: book.bookId, landscapeId: book.landscapeId, edition: GOAL_BOOK_EDITION, digest, language, title: courseName(book.landscapeId, language)!, curricula: book.school !== undefined,
  linked: unique(bookBlocks(book).flatMap(({ block }) => block.goals.flatMap(({ lectures = [] }) => lectures.map(({ from, licence }) => ({ from, licence })))), ({ from, licence }) => `${from} ${licence}`),
  parts: book.parts.map(part => ({ id: part.id, short: part.short[language], title: part.title[language], ...part.question ? { question: part.question[language] } : {}, ...part.stage ? { stage: part.stage } : {},
    digest: digestOf(part), sections: part.sections.map(section => ({
      id: section.id, ...section.title ? { title: section.title[language] } : {}, ...section.question ? { question: section.question[language] } : {},
      ...section.path ? { path: section.path.map(step => step[language]) } : {}, blocks: section.blocks.map(block => cardOf(block, language)) })) })),
  places: Object.fromEntries(bookBlocks(book).flatMap(({ block }) => [...block.goals, ...block.tasks].map(({ id }) => [short(id), short(block.id)]))),
})

const searchOf = (book: Book, language: Language): SearchEntry[] => bookBlocks(book).flatMap(({ block }): SearchEntry[] => block.kind === 'opening'
  ? [[short(block.id), 3, block.title[language], block.goals[0].text[language]]]
  : [[short(block.id), 0, block.title[language], block.question?.[language] ?? ''],
    ...block.goals.map((goal): SearchEntry => [short(goal.id), 1, goal.title[language], goal.text[language]]),
    ...block.tasks.map((task): SearchEntry => [short(task.id), 2, task.title[language], task.intro[language]])])

/** The passages of a part. A document is named once, and every passage points to it. */
function sourcesOf(book: Book, part: BookPart, passagesOf: PassagesOf): BookSources {
  const documents: BookSources['documents'] = [], goals: BookSources['goals'] = {}
  const documentOf = (title: string, url: string) => {
    const known = documents.findIndex(one => one.title === title && one.url === url)
    return known < 0 ? documents.push({ title, url }) - 1 : known
  }
  for (const { id, lands } of part.sections.flatMap(({ blocks }) => blocks.flatMap(block => block.goals))) {
    const passages = passagesOf(id, lands, book.landscapeId).map(({ land, name, place, url, direct }): Passage => [land, documentOf(name, url), place, direct ? 1 : 0])
    if (passages.length) goals[short(id)] = passages
  }
  return { documents, goals }
}

/** Writes all books into the folder and says for every book and language what has been published. */
export function writePages(books: readonly Book[], passagesOf: PassagesOf, folder: string): ReadonlyMap<string, string> {
  const places = readPlaces(books), published = new Map<string, string>()
  for (const book of books) {
    const own = join(folder, book.bookId), digest = digestOf(book)
    checkAddresses(book)
    mkdirSync(own, { recursive: true })
    for (const language of ['de', 'en'] as const) {
      const pages = book.parts.map((part): [string, BookPage] => [`${part.id}.${language}.json`, { blocks: part.sections.flatMap(({ blocks }) => blocks).map((block): PageBlock => ({
        id: block.id, ...block.idea?.[language] ? { idea: block.idea[language] } : {},
        goals: block.goals.map(({ id, title, text, picture, comic, lectures, lands, standard }) => ({
          id, title: title[language], text: text[language], ...picture ? { picture: readingPicture(pictureIn({ picture }, language)!, 'seite'), alt: picture.alt[language] } : {},
          ...comic ? { comic: { title: comic.title[language], path: comic.path[language], sheet: comic.sheet[language] } } : {},
          ...lectures ? { lectures: lectures.map(({ title: lecture, url, from, passages }) => ({ title: lecture[language], url, from, passages })) } : {}, lands: landsToBits(lands), ...standard ? { standard } : {} })),
        tasks: block.tasks.map(({ id, title, intro, text, points, pass }) => ({ id, title: title[language], intro: intro[language], text: text[language], points, pass })),
        needs: places.needs(book, block, language), leadsTo: places.leadsTo(book, block, language) })) }])
      const files: [string, unknown][] = [[`inhalt.${language}.json`, contentsOf(book, language, digest)], ...pages, [`suche.${language}.json`, searchOf(book, language)]]
      for (const [name, value] of files) save(join(own, name), value)
      published.set(`${book.bookId}.${language}`, digestOf(files))
    }
    if (book.school) for (const part of book.parts) save(join(own, `${part.id}.quellen.json`), sourcesOf(book, part, passagesOf))
  }
  save(join(folder, 'regal.json'), books.map((book): ShelfBook => ({ bookId: book.bookId, landscapeId: book.landscapeId,
    ...extentOf(bookBlocks(book).map(({ block }) => ({ kind: block.kind, goals: block.goals.length }))), ...book.school ? { from: book.parts[0].title } : {} })))
  return published
}
