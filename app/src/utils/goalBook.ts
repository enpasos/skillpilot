import { GOAL_BOOKS, goalBookDefinitionById, goalBookDefinitionByLandscapeId, type GoalBookLanguage } from './goalBookPublicationRegistry'

/**
 * The learning goal books in the browser. A book is read part by part: the page loads the contents once and then only the
 * part that is open. The scripts in app/scripts/goalBooks/ write these files.
 */
export type Language = GoalBookLanguage
export type Words = Record<Language, string>

/** A book on the shelf. Only a school subject begins with a grade. */
export type ShelfBook = { bookId: string; landscapeId: string; goals: number; blocks: number; from?: Words }

/** An examination paper: its time and how many of its tasks are chosen. */
export type Paper = { minutes: number; choose: number; passShare: number }
/** What stands between the building blocks: the opening of a course, an examination paper, unknown problems, goals of single states. */
export type PageKind = 'opening' | 'paper' | 'review' | 'states'
/** One box of the contents. Without a kind it is a building block. */
export type BlockCard = {
  id: string; kind?: PageKind; number?: string; title: string; question?: string; level?: 'lk' | 'x'
  goals: number; tasks: number; picture?: string; paper?: Paper
  /** One bit per federal state (LANDS) whose curriculum has a goal of this block. */
  lands: number
}
export type SectionCard = { id: string; title?: string; question?: string; path?: string[]; blocks: BlockCard[] }
export type BookPdf = { url: string; pages: number; bytes: number }
/** A grade, a half-year or a part of a course. */
export type PartCard = { id: string; short: string; title: string; question?: string; stage?: 'SekI' | 'SekII'; digest: string; pdf?: BookPdf; sections: SectionCard[] }
export type BookContents = {
  schemaVersion: 1; bookId: string; landscapeId: string; edition: string; digest: string; language: Language
  title: string; parts: PartCard[]
  /** The book knows where its goals stand in the official curricula. */
  curricula: boolean
  /** Whose material the book links to, and under which licence. */
  linked: { from: string; licence: string }[]
  /** The block of every goal and task, each by the first eight characters of its ID: the address of a goal finds its block. */
  places: Record<string, string>
}

/** A passage of a lecture somewhere else. One lecture may have several, each with the time at which it begins. */
export type Lecture = { title: string; url: string; from: string; passages: { at: string; url: string }[] }
export type PageGoal = { id: string; title: string; text: string; picture?: string; alt?: string; comic?: { title: string; path: string; sheet: string }; lectures?: Lecture[]
  lands: number; /** The national standard that asks for a goal of no state. */ standard?: string }
export type PageTask = { id: string; title: string; intro: string; text: string; points: number; pass: number }
/** A goal or a block somewhere else, perhaps in the book of another subject. */
export type Place = { id: string; title: string; book?: string; where: string }
export type PageBlock = {
  id: string; idea?: string; goals: PageGoal[]; tasks: PageTask[]
  /** What a learner brings along, and the blocks that build on this one. */
  needs: Place[]; leadsTo: Place[]
}
export type BookPage = { blocks: PageBlock[] }
/** Where a goal stands in the official curricula: the state, the document, the passage, and whether the goal itself or only its topic is mapped. */
export type Passage = [land: number, document: number, passage: string, direct: 0 | 1]
export type BookSources = { documents: { title: string; url: string }[]; goals: Record<string, Passage[]> }
/** One entry of the search: a building block or a paper (0), a goal (1), a task (2) or an opening (3). */
export type SearchEntry = [id: string, kind: 0 | 1 | 2 | 3, title: string, text: string]

export const LANDS = ['BW', 'BY', 'BE', 'BB', 'HB', 'HH', 'HE', 'MV', 'NI', 'NW', 'RP', 'SL', 'SN', 'ST', 'SH', 'TH'] as const
export type Land = typeof LANDS[number]
export const landIndex = (jurisdiction: string) => LANDS.indexOf(jurisdiction.replace(/^DE-/u, '') as Land)
export const landsToBits = (jurisdictions: readonly string[]) => jurisdictions.reduce((bits, land) => bits | 1 << landIndex(land), 0)
export const hasLand = (bits: number, land: Land | undefined) => !land || Boolean(bits >> LANDS.indexOf(land) & 1)
export const landsOf = (bits: number) => LANDS.filter((_, index) => bits >> index & 1)

const ROOT = '/lernzielbuch/seiten/'
export const shelfUrl = `${ROOT}regal.json`
export const contentsUrl = (bookId: string, language: Language) => `${ROOT}${bookId}/inhalt.${language}.json`
export const pageUrl = (bookId: string, part: string, language: Language) => `${ROOT}${bookId}/${part}.${language}.json`
export const sourcesUrl = (bookId: string, part: string) => `${ROOT}${bookId}/${part}.quellen.json`
export const searchUrl = (bookId: string, language: Language) => `${ROOT}${bookId}/suche.${language}.json`

/** A goal's picture in a size for reading, or the small one for a box of the contents. A line drawing (SVG) fits every size. */
export const PICTURE_SOURCE = '/assets/goal-visualizations/', BOOK_PICTURES = '/lernzielbuch/bilder/'
export const readingPicture = (url: string, size: 'seite' | 'karte') => {
  const name = url.slice(PICTURE_SOURCE.length)
  return name.endsWith('.svg') ? `${BOOK_PICTURES}seite/${name}` : `${BOOK_PICTURES}${size}/${name.replace(/\.\w+$/u, '.webp')}`
}

/** How many building blocks there are, and how many goals they teach. */
export const extentOf = (cards: readonly { kind?: PageKind; goals: number }[]) => {
  const blocks = cards.filter(({ kind }) => !kind)
  return { blocks: blocks.length, goals: blocks.reduce((count, { goals }) => count + goals, 0) }
}

/** How a box of the contents is called where it stands alone. */
export const cardTitle = ({ number, title }: Pick<BlockCard, 'number' | 'title'>) => number ? `${number} ${title}` : title

export const shortId = (id: string) => /^[0-9a-f]{8}-/u.test(id) ? id.slice(0, 8) : id

/** What the address names: a book, a part of it, a block or a goal, the words of a search and the federal state of the reader. */
export type BookAddress = { book?: string; part?: string; block?: string; goal?: string; find?: string; land?: Land }
export function readBookAddress(search: string, hash: string): BookAddress {
  const query = new URLSearchParams(search), goal = /^#goal-([0-9a-f]{8}(?:-[0-9a-f-]{27})?)$/u.exec(hash)?.[1], land = query.get('land')?.toUpperCase() as Land
  // Every edition of a course is the same book. An address from before the shelf names none when it means a goal of Mathematics.
  const course = goalBookDefinitionById(query.get('book') ?? '')?.landscapeId ?? query.get('landscape') ?? (goal ? GOAL_BOOKS[0]?.landscapeId : undefined)
  return {
    book: course && goalBookDefinitionByLandscapeId(course)?.bookId,
    part: query.get('teil') ?? undefined, block: query.get('baustein') ?? undefined, goal, find: query.get('suche') ?? undefined, land: LANDS.includes(land) ? land : undefined }
}
export function bookAddress({ book, part, block, goal, find, land }: BookAddress): string {
  const query = new URLSearchParams()
  if (book) query.set('book', book)
  if (part) query.set('teil', part)
  if (block) query.set('baustein', shortId(block))
  if (find) query.set('suche', find)
  if (land) query.set('land', land)
  return `/lernzielbuch${query.size ? `?${query}` : ''}${goal ? `#goal-${goal}` : ''}`
}

const values = new Map<string, unknown>(), loading = new Map<string, Promise<unknown>>()
/** A file of a book that is there already, so that a page that was open before is drawn at once. */
export const knownBookFile = <T,>(url: string | undefined) => (url === undefined ? undefined : values.get(url)) as T | undefined
/** Loads a file of a book once. A failed attempt may be repeated. */
export function loadBookFile<T>(url: string): Promise<T> {
  const running = loading.get(url) ?? fetch(url).then(response => response.ok ? response.json() : Promise.reject(new Error(`${url}: ${response.status}`)))
    .then(value => { values.set(url, value); return value as unknown }).catch((error: unknown) => { loading.delete(url); throw error })
  loading.set(url, running)
  return running as Promise<T>
}

const plain = (text: string) => text.toLocaleLowerCase('de').replace(/\$|\\[a-z]+|[{}\\]/gu, ' ').replaceAll('ß', 'ss').replace(/\s+/gu, ' ')
/** The entries that contain every word, those with the words in their title first. An ID finds its goal. */
export function searchBook(entries: readonly SearchEntry[], find: string): SearchEntry[] {
  const words = plain(find).split(' ').filter(Boolean)
  if (!words.length) return []
  const id = /^[0-9a-f]{8}(?:-[0-9a-f-]*)?$/u.test(find.trim()) ? shortId(find.trim()) : undefined
  return entries.flatMap(entry => {
    if (id === entry[0]) return [{ entry, rank: 0 }]
    const title = plain(entry[2]), all = `${title} ${plain(entry[3])}`
    if (!words.every(word => all.includes(word))) return []
    return [{ entry, rank: words.every(word => title.includes(word)) ? 1 : 2 }]
  }).sort((a, b) => a.rank - b.rank).map(({ entry }) => entry)
}
