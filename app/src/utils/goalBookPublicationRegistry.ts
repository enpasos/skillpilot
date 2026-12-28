export type GoalBookSubject = 'mathematics' | 'physics' | 'chemistry' | 'biology' | 'economics'
export type GoalBookLanguage = 'de' | 'en'

export interface GoalBookPublicationDefinition {
  bookId: string
  landscapeId: string
  edition: string
  subject: GoalBookSubject
  artifactStem: string
  configPath: string
  /** The language of the book's text; its model's locale names the same language (publication gate). */
  language: GoalBookLanguage
  /**
   * An unlisted edition is built, gated and reachable at its own address, but no tab and no language
   * lookup offers it (the German edition of the linear algebra course was unlisted until its locale became
   * German on 1 December 2026).
   */
  listed?: false
  /** The book's own tab label and subtitle; without them the subject's Gymnasium wording applies. */
  label?: { de: string; en: string }
  subtitle?: { de: string; en: string }
}

/** One course in two languages: both editions share landscape, edition, tab label and subtitle. */
const LINEAR_ALGEBRA_COURSE = {
  landscapeId: '3bdc6a37-9468-50ab-aee4-0a6180db477b',
  edition: 'unit-chapters-v1',
  subject: 'mathematics',
  label: Object.freeze({ de: 'Lineare Algebra (Uni)', en: 'Linear Algebra (university)' }),
  // Aligned with the MIT course, never affiliated with or endorsed by MIT.
  subtitle: Object.freeze({
    de: 'Universitätskurs · angelehnt an MIT 18.06 (MIT OpenCourseWare), ohne Verbindung zum MIT',
    en: 'University course · aligned with MIT 18.06 (MIT OpenCourseWare), not affiliated with MIT',
  }),
} as const

const PLANCK_COURSE = {
  landscapeId: 'aebed442-a0f3-593b-aaa4-8d8bd48c8218',
  edition: 'unit-chapters-v1',
  subject: 'physics',
  label: Object.freeze({ de: 'Das Plancksche Strahlungsgesetz', en: "Planck's Radiation Law" }),
  subtitle: Object.freeze({ de: 'Bonuskurs nach der Schulphysik', en: 'Bonus course after school physics' }),
} as const

export const GOAL_BOOK_PUBLICATION_REGISTRY = Object.freeze([
  Object.freeze({
    bookId: 'de-gym-mathematik-bundesweit',
    landscapeId: '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced',
    edition: 'curricular-atomic-v1',
    subject: 'mathematics',
    artifactStem: 'de-gym-mathematik-bundesweit',
    configPath: 'scripts/config/goal-books/de-gym-math-national-atlas.json',
    language: 'de',
  }),
  Object.freeze({
    bookId: 'de-gym-physik-bundesweit',
    landscapeId: '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a',
    edition: 'curricular-atomic-v1',
    subject: 'physics',
    artifactStem: 'de-gym-physik-bundesweit',
    configPath: 'scripts/config/goal-books/de-gym-physics-national-atlas.json',
    language: 'de',
  }),
  Object.freeze({
    bookId: 'de-gym-chemie-bundesweit',
    landscapeId: 'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0',
    edition: 'curricular-atomic-v1',
    subject: 'chemistry',
    artifactStem: 'de-gym-chemie-bundesweit',
    configPath: 'scripts/config/goal-books/de-gym-chemistry-national-atlas.json',
    language: 'de',
  }),
  Object.freeze({
    bookId: 'de-gym-biologie-bundesweit',
    landscapeId: '08a43a1b-d97e-522c-9dfa-c950a493364e',
    edition: 'curricular-atomic-v1',
    subject: 'biology',
    artifactStem: 'de-gym-biologie-bundesweit',
    configPath: 'scripts/config/goal-books/de-gym-biology-national-atlas.json',
    language: 'de',
  }),
  Object.freeze({
    bookId: 'de-gym-wirtschaftswissenschaften-bundesweit',
    landscapeId: '605bdaf6-32d5-56fd-8d92-5a80c2fd2901',
    edition: 'curricular-atomic-v1',
    subject: 'economics',
    artifactStem: 'de-gym-wirtschaftswissenschaften-bundesweit',
    configPath: 'scripts/config/goal-books/de-gym-economics-current-canonical.json',
    language: 'de',
  }),
  Object.freeze({
    ...LINEAR_ALGEBRA_COURSE,
    bookId: 'us-linear-algebra-mit-1806-aligned',
    artifactStem: 'us-linear-algebra-mit-1806-aligned',
    configPath: 'scripts/config/goal-books/us-linear-algebra-mit-1806-aligned.json',
    language: 'en',
  }),
  // The German edition, the edition of the course's own locale (de-DE): it reads the main fields.
  Object.freeze({
    ...LINEAR_ALGEBRA_COURSE,
    bookId: 'us-linear-algebra-mit-1806-aligned-de',
    artifactStem: 'us-linear-algebra-mit-1806-aligned-de',
    configPath: 'scripts/config/goal-books/us-linear-algebra-mit-1806-aligned-de.json',
    language: 'de',
  }),
  ...(['de', 'en'] as const).map(language => {
    const bookId = language === 'de' ? 'planck-radiation-law-de' : 'planck-radiation-law'
    return Object.freeze({ ...PLANCK_COURSE, bookId, artifactStem: bookId, language,
      configPath: `scripts/config/goal-books/${bookId}.json` })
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

/** The first registered edition of a landscape (its `?landscape=` address and its goal links). */
export const goalBookDefinitionByLandscapeId = (
  landscapeId: string,
): GoalBookPublicationDefinition | undefined => (
  GOAL_BOOK_PUBLICATION_REGISTRY.find((definition) => definition.landscapeId === landscapeId)
)

/**
 * The language of a locale such as de-DE or en-US by its primary subtag; null for any other language
 * (fr-FR) and for a string that is no locale (enigma).
 */
export const goalBookLanguageOfLocale = (locale: string): GoalBookLanguage | null => {
  const primary = /^([a-z]{2,3})(?:[-_][a-z0-9]{1,8})*$/iu.exec(locale.trim())?.[1].toLowerCase()
  return primary === 'de' || primary === 'en' ? primary : null
}

/**
 * The edition of a course for an interface language: its listed edition in that language, otherwise
 * its first listed edition. An unlisted edition is reachable only by its own address.
 */
export const goalBookEditionForLanguage = (
  registry: readonly GoalBookPublicationDefinition[],
  landscapeId: string,
  language: GoalBookLanguage,
): GoalBookPublicationDefinition | undefined => {
  const listed = registry.filter((definition) => definition.landscapeId === landscapeId && definition.listed !== false)
  return listed.find((definition) => definition.language === language) ?? listed[0]
}

export const goalBookDefinitionForLanguage = (
  landscapeId: string,
  language: GoalBookLanguage,
): GoalBookPublicationDefinition | undefined => (
  goalBookEditionForLanguage(GOAL_BOOK_PUBLICATION_REGISTRY, landscapeId, language)
)

/**
 * One tab per course with a listed edition, in registry order: `course` is its first listed edition
 * (a stable name for the tab) and `edition` the one the tab opens for the interface language.
 */
export const goalBookCourseTabs = (
  language: GoalBookLanguage,
  registry: readonly GoalBookPublicationDefinition[] = GOAL_BOOK_PUBLICATION_REGISTRY,
): Array<{ course: GoalBookPublicationDefinition; edition: GoalBookPublicationDefinition }> => {
  const landscapeIds = [...new Set(registry.filter(({ listed }) => listed !== false).map(({ landscapeId }) => landscapeId))]
  return landscapeIds.map((landscapeId) => ({
    course: registry.find((definition) => definition.landscapeId === landscapeId && definition.listed !== false)!,
    edition: goalBookEditionForLanguage(registry, landscapeId, language)!,
  }))
}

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
