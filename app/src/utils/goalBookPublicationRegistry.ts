export type GoalBookSubject = 'mathematics' | 'physics' | 'chemistry' | 'biology' | 'economics'

export interface GoalBookPublicationDefinition {
  bookId: string
  landscapeId: string
  edition: string
  subject: GoalBookSubject
  artifactStem: string
  configPath: string
  /** The book's own tab label and subtitle; without them the subject's Gymnasium wording applies. */
  label?: { de: string; en: string }
  subtitle?: { de: string; en: string }
}

export const GOAL_BOOK_PUBLICATION_REGISTRY = Object.freeze([
  Object.freeze({
    bookId: 'de-gym-mathematik-bundesweit',
    landscapeId: '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced',
    edition: 'curricular-atomic-v1',
    subject: 'mathematics',
    artifactStem: 'de-gym-mathematik-bundesweit',
    configPath: 'scripts/config/goal-books/de-gym-math-national-atlas.json',
  }),
  Object.freeze({
    bookId: 'de-gym-physik-bundesweit',
    landscapeId: '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a',
    edition: 'curricular-atomic-v1',
    subject: 'physics',
    artifactStem: 'de-gym-physik-bundesweit',
    configPath: 'scripts/config/goal-books/de-gym-physics-national-atlas.json',
  }),
  Object.freeze({
    bookId: 'de-gym-chemie-bundesweit',
    landscapeId: 'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0',
    edition: 'curricular-atomic-v1',
    subject: 'chemistry',
    artifactStem: 'de-gym-chemie-bundesweit',
    configPath: 'scripts/config/goal-books/de-gym-chemistry-national-atlas.json',
  }),
  Object.freeze({
    bookId: 'de-gym-biologie-bundesweit',
    landscapeId: '08a43a1b-d97e-522c-9dfa-c950a493364e',
    edition: 'curricular-atomic-v1',
    subject: 'biology',
    artifactStem: 'de-gym-biologie-bundesweit',
    configPath: 'scripts/config/goal-books/de-gym-biology-national-atlas.json',
  }),
  Object.freeze({
    bookId: 'de-gym-wirtschaftswissenschaften-bundesweit',
    landscapeId: '605bdaf6-32d5-56fd-8d92-5a80c2fd2901',
    edition: 'curricular-atomic-v1',
    subject: 'economics',
    artifactStem: 'de-gym-wirtschaftswissenschaften-bundesweit',
    configPath: 'scripts/config/goal-books/de-gym-economics-current-canonical.json',
  }),
  Object.freeze({
    bookId: 'us-linear-algebra-mit-1806-aligned',
    landscapeId: '3bdc6a37-9468-50ab-aee4-0a6180db477b',
    edition: 'unit-chapters-v1',
    subject: 'mathematics',
    artifactStem: 'us-linear-algebra-mit-1806-aligned',
    configPath: 'scripts/config/goal-books/us-linear-algebra-mit-1806-aligned.json',
    label: { de: 'Lineare Algebra (Uni)', en: 'Linear Algebra (university)' },
    // Aligned with the MIT course, never affiliated with or endorsed by MIT.
    subtitle: {
      de: 'Universitätskurs · ausgerichtet an MIT 18.06 (MIT OpenCourseWare), ohne Verbindung zum MIT',
      en: 'University course · aligned with MIT 18.06 (MIT OpenCourseWare), not affiliated with MIT',
    },
  }),
]) satisfies readonly GoalBookPublicationDefinition[]

export const DEFAULT_GOAL_BOOK_ID = GOAL_BOOK_PUBLICATION_REGISTRY[0].bookId
/** Longest goal text a book page may carry; the backend feedback registry accepts the same. */
export const MAX_GOAL_BOOK_DESCRIPTION_LENGTH = 20_000
export const GOAL_BOOK_INDEX_URL = '/lernzielbuch/index.json'

export const goalBookDefinitionById = (
  bookId: string,
): GoalBookPublicationDefinition | undefined => (
  GOAL_BOOK_PUBLICATION_REGISTRY.find((definition) => definition.bookId === bookId)
)

export const goalBookDefinitionByLandscapeId = (
  landscapeId: string,
): GoalBookPublicationDefinition | undefined => (
  GOAL_BOOK_PUBLICATION_REGISTRY.find((definition) => definition.landscapeId === landscapeId)
)

export const goalBookModelUrl = (definition: GoalBookPublicationDefinition): string => (
  `/lernzielbuch/${definition.artifactStem}.book-model.json`
)

export const goalBookPdfUrl = (definition: GoalBookPublicationDefinition): string => (
  `/lernzielbuch/${definition.artifactStem}.pdf`
)

export const goalBookRenderManifestUrl = (
  definition: GoalBookPublicationDefinition,
): string => `${goalBookPdfUrl(definition)}.render-manifest.json`

export const goalBookRoute = (bookId: string): string => (
  bookId === DEFAULT_GOAL_BOOK_ID
    ? '/lernzielbuch'
    : `/lernzielbuch?book=${encodeURIComponent(bookId)}`
)

/**
 * The edition a goal link opens: a goal of the linking book's own landscape opens in that book; a
 * goal of another landscape opens in that landscape's registered book, in its edition.
 */
export const goalBookReferenceEdition = (
  referenceLandscapeId: string,
  linkingBook: { landscapeId: string; edition: string },
): string => (referenceLandscapeId === linkingBook.landscapeId
  ? linkingBook.edition
  : goalBookDefinitionByLandscapeId(referenceLandscapeId)?.edition ?? linkingBook.edition)
