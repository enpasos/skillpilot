/**
 * The links a goal book may print, shared by the books of the website (scripts/goalBooks) and their review model
 * (scripts/goalBookModel.ts). A book prints lecture passages and review material with their provider and licence; it
 * never prints a link to solutions.
 */

/** A link that marks itself as solutions, by its title or URL (English or German). */
const SOLUTION_MARK = /solution|answer|l(?:ö|oe)sung/iu

export const goalBookLinkMarksSolution = (title: string, url: string): boolean => SOLUTION_MARK.test(`${title} ${url}`)

/** A URL in comparable form: lower-case scheme and host, no fragment, no trailing slash. */
export const goalBookNormalizedLinkUrl = (value: string): string => {
  try {
    const url = new URL(value.trim())
    return `${url.protocol}//${url.host.toLowerCase()}${url.pathname.replace(/\/+$/u, '') || '/'}${url.search}`
  } catch {
    return value.trim()
  }
}

/**
 * Every URL a printable text names: Markdown link targets, autolinks and bare URLs alike
 * (`www.` too, which Markdown turns into a link). Deliberately coarse: anything URL-like counts.
 */
export const goalBookTextUrls = (text: string): string[] => [
  ...text.matchAll(/(?:[a-z][a-z0-9+.-]*:\/\/|www\.)[^\s<>()[\]"'`]+/giu),
].map(([url]) => url.replace(/[.,;:!?]+$/u, ''))

export interface GoalBookPrintedText {
  /** Where the text is printed, for the message. */
  label: string
  text: string
}

/**
 * The problems of the URLs that printed texts name: each must be a link the book prints as
 * linked material (with its provider and licence), never one marked as or designated a solution.
 */
export const goalBookTextLinkProblems = (
  texts: readonly GoalBookPrintedText[],
  printedMaterialUrls: ReadonlySet<string>,
  designatedSolutionUrls: ReadonlySet<string> = new Set(),
): string[] => texts.flatMap(({ label, text }) => [
  // A Markdown link's own text can mark it too.
  ...[...text.matchAll(/\[([^\]]*)\]\(\s*<?([^)\s>]+)/gu)]
    .filter(([, title, url]) => goalBookLinkMarksSolution(title, url))
    .map(([, , url]) => `${label} links a solution: ${url}`),
  ...goalBookTextUrls(text).flatMap((url) => {
    const normalized = goalBookNormalizedLinkUrl(url)
    if (goalBookLinkMarksSolution('', url) || designatedSolutionUrls.has(normalized)) return [`${label} links a solution: ${url}`]
    if (!printedMaterialUrls.has(normalized)) return [`${label} links ${url}, which the book does not print as material with provider and licence`]
    return []
  }),
])

/** The model parts the printed texts and links of a unit-chapters book come from. */
export interface GoalBookPrintedLinkSource {
  pages: ReadonlyArray<{
    goalId: string
    title: string
    description: string
    linkedMaterial?: ReadonlyArray<{ url: string }>
    assessment?: { task: string } | null
    externalPrerequisites: ReadonlyArray<{ title: string }>
    externalReverseRequires: ReadonlyArray<{ title: string }>
  }>
  chapters: ReadonlyArray<{
    chapterId: string
    label: string
    introduction?: {
      promise: string
      opening: { title: string; description: string } | null
      practiceMaterial: ReadonlyArray<{ url: string }>
    }
  }>
}

/** Every text the book prints, labelled by its place. */
export const goalBookPrintedTexts = (model: GoalBookPrintedLinkSource): GoalBookPrintedText[] => [
  ...model.pages.flatMap((page) => [
    { label: `${page.goalId} title`, text: page.title },
    { label: `${page.goalId} description`, text: page.description },
    ...(page.assessment ? [{ label: `${page.goalId} task`, text: page.assessment.task }] : []),
    ...[...page.externalPrerequisites, ...page.externalReverseRequires]
      .map(({ title }) => ({ label: `${page.goalId} reference`, text: title })),
  ]),
  ...model.chapters.flatMap((chapter) => [
    { label: `${chapter.chapterId} label`, text: chapter.label },
    ...(chapter.introduction ? [
      { label: `${chapter.chapterId} promise`, text: chapter.introduction.promise },
      ...(chapter.introduction.opening ? [
        { label: `${chapter.chapterId} opening`, text: `${chapter.introduction.opening.title}\n${chapter.introduction.opening.description}` },
      ] : []),
    ] : []),
  ]),
]

/** The normalized URLs of the material the book prints with provider and licence. */
export const goalBookPrintedMaterialUrls = (model: GoalBookPrintedLinkSource): Set<string> => new Set([
  ...model.pages.flatMap(({ linkedMaterial }) => linkedMaterial ?? []),
  ...model.chapters.flatMap(({ introduction }) => introduction?.practiceMaterial ?? []),
].map(({ url }) => goalBookNormalizedLinkUrl(url)))

/** The problems of every link a unit-chapters book prints in its texts. */
export const goalBookPrintedLinkProblems = (
  model: GoalBookPrintedLinkSource,
  designatedSolutionUrls?: ReadonlySet<string>,
): string[] => goalBookTextLinkProblems(goalBookPrintedTexts(model), goalBookPrintedMaterialUrls(model), designatedSolutionUrls)
