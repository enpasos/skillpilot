/**
 * The learning goal books. Every course has one book, and its pages follow the language of the reader. Feedback on a goal
 * is bound to an edition in one language: a course outside the school has both, a school subject has the German one.
 */
export type GoalBookLanguage = 'de' | 'en'
/** How the books are made from their courses. Another order or another cut is another edition. */
export const GOAL_BOOK_EDITION = 'course-blocks-v1'

export interface GoalBookDefinition {
  /** Names the edition in an address and in feedback. The first one of a course names the folder of its files. */
  bookId: string
  landscapeId: string
  edition: typeof GOAL_BOOK_EDITION
  language: GoalBookLanguage
  /** What kind of course this is, for a course outside the school. */
  subtitle?: Readonly<Record<GoalBookLanguage, string>>
}

const book = (bookId: string, landscapeId: string, language: GoalBookLanguage, subtitle?: GoalBookDefinition['subtitle']): GoalBookDefinition => ({ bookId, landscapeId, edition: GOAL_BOOK_EDITION, language, subtitle })
const LINEAR_ALGEBRA = '3bdc6a37-9468-50ab-aee4-0a6180db477b', RADIATION = 'aebed442-a0f3-593b-aaa4-8d8bd48c8218'
/** Aligned with the MIT course, never affiliated with or endorsed by MIT. */
const LINEAR_ALGEBRA_KIND = { de: 'Universitätskurs · angelehnt an MIT 18.06 (MIT OpenCourseWare), ohne Verbindung zum MIT', en: 'University course · aligned with MIT 18.06 (MIT OpenCourseWare), not affiliated with MIT' }
const RADIATION_KIND = { de: 'Bonuskurs nach der Schulphysik', en: 'Bonus course after school physics' }

export const GOAL_BOOKS: readonly GoalBookDefinition[] = [
  book('de-gym-mathematik-bundesweit', '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', 'de'),
  book('de-gym-physik-bundesweit', '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a', 'de'),
  book('de-gym-chemie-bundesweit', 'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0', 'de'),
  book('de-gym-biologie-bundesweit', '08a43a1b-d97e-522c-9dfa-c950a493364e', 'de'),
  book('de-gym-wirtschaftswissenschaften-bundesweit', '605bdaf6-32d5-56fd-8d92-5a80c2fd2901', 'de'),
  book('de-gym-politik-und-wirtschaft-bundesweit', '51b60137-46e8-5498-973e-ea38bb32f327', 'de'),
  book('us-linear-algebra-mit-1806-aligned', LINEAR_ALGEBRA, 'en', LINEAR_ALGEBRA_KIND),
  book('us-linear-algebra-mit-1806-aligned-de', LINEAR_ALGEBRA, 'de', LINEAR_ALGEBRA_KIND),
  book('planck-radiation-law-de', RADIATION, 'de', RADIATION_KIND),
  book('planck-radiation-law', RADIATION, 'en', RADIATION_KIND),
]

/** Longest text of a goal or task in a book. The feedback registry of the backend accepts the same. */
export const MAX_GOAL_BOOK_DESCRIPTION_LENGTH = 20_000

export const goalBookDefinitionById = (bookId: string): GoalBookDefinition | undefined => GOAL_BOOKS.find(one => one.bookId === bookId)
/** The book of a course, by its first edition. */
export const goalBookDefinitionByLandscapeId = (landscapeId: string): GoalBookDefinition | undefined => GOAL_BOOKS.find(one => one.landscapeId === landscapeId)
/** The edition of a course in the language of the reader, or the one it has. */
export const goalBookDefinitionForLanguage = (landscapeId: string, language: GoalBookLanguage): GoalBookDefinition | undefined =>
  GOAL_BOOKS.find(one => one.landscapeId === landscapeId && one.language === language) ?? goalBookDefinitionByLandscapeId(landscapeId)
export const goalBookRoute = (bookId: string): string => `/lernzielbuch?book=${encodeURIComponent(bookId)}`
