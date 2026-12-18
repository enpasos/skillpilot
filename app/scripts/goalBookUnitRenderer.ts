// Renderer of edition unit-chapters-v1 (BookModel 1.2): a course book whose chapters are its
// declared learning units. Each chapter opens with its introduction (promise and opening); each
// understanding goal and released assessment starts on a new A4 page and continues onto as many
// pages as its text needs, the image row on its first page only and the title repeated as a
// running header. Descriptions and tasks go through the Cockpit's Markdown and KaTeX pipeline.
// The view-based editions keep goalBookRenderer.ts unchanged: one goal per page. The fixed words
// follow the book's locale (German or English edition of one course).
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtemp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { basename, dirname, extname, isAbsolute, join, relative, resolve } from 'node:path'
import { promisify } from 'node:util'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ReactMarkdown from 'react-markdown'
import { MathText } from '../src/components/MathText'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import type { Browser, Page } from 'playwright'
import {
  GOAL_BOOK_UNIT_CHAPTERS_EDITION,
  GOAL_BOOK_UNIT_CHAPTERS_MODEL_SCHEMA_VERSION,
  type GoalBookExternalReference,
  type GoalBookModel,
  type GoalBookReference,
  type GoalBookUnitChaptersChapter,
  type GoalBookUnitChaptersModel,
  type GoalBookUnitChaptersPage,
} from './goalBookModel'
import {
  GOAL_BOOK_COVER_PAGE_COUNT,
  GOAL_BOOK_STYLES,
  GOAL_BOOK_TOC_ENTRIES_PER_PAGE,
  assertImageSignature,
  chapterAnchor,
  escapeHtml,
  feedbackUrl,
  injectGoalBookPdfOutline,
  inspectGoalBookPdfOutline,
  katexStyles,
  goalBookChromiumExecutablePath,
  launchGoalBookBrowser,
  renderMathText,
} from './goalBookRenderer'
import { goalBookPlainText } from '../src/utils/goalBookPlainText'
import { goalBookNormalizedLinkUrl, goalBookPrintedTexts, goalBookTextUrls } from '../src/utils/goalBookLinks'

export { goalBookPlainText }

const execFileAsync = promisify(execFile)

export const GOAL_BOOK_UNIT_RENDERER_VERSION = 'goal-book-unit-renderer-v1' as const
export const GOAL_BOOK_UNIT_ARTIFACT_SIZE_LIMIT_BYTES = 90 * 1024 * 1024
const MAX_VISUALIZATION_BYTES = 8 * 1024 * 1024
const MAX_PHYSICAL_PAGES = 999
const VIRTUAL_ORIGIN = 'https://goal-book.skillpilot.invalid'
const VISUALIZATION_PREFIX = '/assets/goal-visualizations/'
const OWN_LICENCE = 'CC BY 4.0'

type UnitNotice = { provider: string; license: string }

/** The fixed words of a unit-chapters book in its language; the English words are the edition's original. */
type GoalBookUnitCopy = {
  pagePrefix: string
  none: string
  chapterPath: string
  page: string
  continued: string
  unitKind: string
  assessmentKind: string
  unitKicker: string
  chapterKicker: string
  chapterFooter: (count: number) => string
  contents: string
  practice: (topLevel: boolean) => string
  inThisChapter: string
  missingFigure: string
  assessment: string
  points: (value: number) => string
  passMark: (passing: number, max: number) => string
  task: string
  coveredGoals: string
  lecturePassages: string
  ideaComic: string
  comicSheet: string
  /** The language of linked material in parentheses, where it is not the book's language. */
  materialLanguage: (language: string) => string
  assessmentId: string
  goalId: string
  goalFingerprint: string
  bookDigest: string
  feedback: string
  aboutAssessment: string
  description: string
  directPrerequisites: string
  requiredBy: string
  externalPrerequisites: string
  externalDependants: string
  learningGoalBook: string
  coverView: string
  coverCounts: (goals: number, assessments: number) => string
  chapters: (count: number) => string
  licence: string
  licenceText: string
  credit: string
  figures: string
  figuresText: string
  linkedMaterial: string
  notice: (notices: readonly UnitNotice[], materialLanguage: string | null) => string
  openData: string
  openDataText: string
  openContents: string
  frontMatter: (page: number, total: number) => string
  tocGoals: (count: number) => string
  contentsContinued: string
  contentsIntroduction: string
  backToCover: string
}

const providersOf = (notices: readonly UnitNotice[], or: string) => [...new Set(notices.map(({ provider }) => provider))].join(` ${or} `)
const sourcesOf = (notices: readonly UnitNotice[]) => notices.map(({ provider, license }) => `${provider} (${license})`).join(', ')

const UNIT_COPY: Record<'de' | 'en', GoalBookUnitCopy> = {
  en: {
    pagePrefix: 'p.\u00a0',
    none: 'None',
    chapterPath: 'Chapter path',
    page: 'Page',
    continued: 'continued',
    unitKind: 'unit',
    assessmentKind: 'assessment',
    unitKicker: 'Unit',
    chapterKicker: 'Chapter',
    chapterFooter: (count) => `Chapter introduction · ${count} ${count === 1 ? 'goal or assessment' : 'goals and assessments'}`,
    contents: 'Contents',
    practice: (topLevel) => (topLevel ? 'Final review' : 'Review and practice'),
    inThisChapter: 'In this chapter',
    missingFigure: 'No visualization is available for this learning goal.',
    assessment: 'Assessment',
    points: (value) => `${value} points`,
    passMark: (passing, max) => `Pass mark: ${passing} of ${max} points`,
    task: 'Task',
    coveredGoals: 'Learning goals this assessment covers',
    lecturePassages: 'Linked lecture passages',
    ideaComic: 'Idea comic',
    comicSheet: `Printable sheet (PDF · ${OWN_LICENCE})`,
    materialLanguage: (language) => ({ de: 'German', en: 'English' }[language] ?? language),
    assessmentId: 'Assessment ID',
    goalId: 'Learning-goal ID',
    goalFingerprint: 'Goal fingerprint',
    bookDigest: 'Book digest',
    feedback: 'Feedback on this learning goal',
    aboutAssessment: 'About this assessment',
    description: 'Learning-goal description',
    directPrerequisites: 'Direct prerequisites',
    requiredBy: 'Directly required by',
    externalPrerequisites: 'Prerequisites outside this book',
    externalDependants: 'Direct dependants outside this book',
    learningGoalBook: 'Learning-goal book',
    coverView: "Chapters from the course's learning units",
    coverCounts: (goals, assessments) => `${goals} learning goals, ${assessments} assessments`,
    chapters: (count) => `${count} chapters`,
    licence: 'Licence',
    licenceText: `Open educational resource under ${OWN_LICENCE} (creativecommons.org/licenses/by/4.0): use, share and adapt, also commercially, with credit and a note of changes. This covers SkillPilot's own content.`,
    credit: 'Credit',
    figures: 'Figures',
    figuresText: `The figures are SkillPilot's own, drawn in code or generated with AI and curated by SkillPilot; ${OWN_LICENCE} applies to them as well.`,
    linkedMaterial: 'Linked material',
    notice: (notices, materialLanguage) => `Lecture passages and review material link to ${sourcesOf(notices)}.${materialLanguage ? ` The linked material is in ${materialLanguage}.` : ''} The linked material is not part of this book and not covered by its licence; it keeps its own terms. SkillPilot is not affiliated with or endorsed by ${providersOf(notices, 'or')}.`,
    openData: 'Open data',
    openDataText: 'The course data is available in editable form as JSON: github.com/enpasos/skillpilot',
    openContents: 'Open contents',
    frontMatter: (page, total) => `Front matter ${page} of ${total}`,
    tocGoals: (count) => `${count} ${count === 1 ? 'goal' : 'goals and assessments'}`,
    contentsContinued: 'Contents – continued',
    contentsIntroduction: 'Each chapter is a learning unit of the course and opens with its introduction. Its goals follow their prerequisites; a long goal continues on the next page.',
    backToCover: 'Back to cover',
  },
  de: {
    pagePrefix: 'S.\u00a0',
    none: 'Keine',
    chapterPath: 'Kapitelpfad',
    page: 'Seite',
    continued: 'Fortsetzung',
    unitKind: 'Lerneinheit',
    assessmentKind: 'Prüfung',
    unitKicker: 'Lerneinheit',
    chapterKicker: 'Kapitel',
    chapterFooter: (count) => `Einführung ins Kapitel · ${count} ${count === 1 ? 'Lernziel oder Prüfung' : 'Lernziele und Prüfungen'}`,
    contents: 'Gliederung',
    practice: (topLevel) => (topLevel ? 'Schlussrückblick' : 'Wiederholung und Übung'),
    inThisChapter: 'In diesem Kapitel',
    missingFigure: 'Für dieses Lernziel liegt keine Visualisierung vor.',
    assessment: 'Prüfung',
    points: (value) => `${value.toLocaleString('de-DE')} Punkte`,
    passMark: (passing, max) => `Bestanden ab ${passing.toLocaleString('de-DE')} von ${max.toLocaleString('de-DE')} Punkten`,
    task: 'Aufgabe',
    coveredGoals: 'Geprüfte Lernziele',
    lecturePassages: 'Vorlesungsabschnitte',
    ideaComic: 'Ideen-Comic',
    comicSheet: `Blatt zum Ausdrucken (PDF · ${OWN_LICENCE})`,
    materialLanguage: (language) => ({ de: 'deutsch', en: 'englisch' }[language] ?? language),
    assessmentId: 'Prüfungs-ID',
    goalId: 'Lernziel-ID',
    goalFingerprint: 'Ziel-Fingerprint',
    bookDigest: 'Buch-Digest',
    feedback: 'Feedback zu diesem Lernziel',
    aboutAssessment: 'Zur Prüfung',
    description: 'Lernzielbeschreibung',
    directPrerequisites: 'Direkte Voraussetzungen',
    requiredBy: 'Wird direkt vorausgesetzt von',
    externalPrerequisites: 'Voraussetzungen außerhalb dieses Buchs',
    externalDependants: 'Direkt aufbauende Ziele außerhalb dieses Buchs',
    learningGoalBook: 'Lernzielbuch',
    coverView: 'Kapitel aus den Lerneinheiten des Kurses',
    coverCounts: (goals, assessments) => `${goals} ${goals === 1 ? 'Lernziel' : 'Lernziele'}, ${assessments} ${assessments === 1 ? 'Prüfung' : 'Prüfungen'}`,
    chapters: (count) => `${count} Kapitel`,
    licence: 'Lizenz',
    // The approved wording of the German edition (concept of 30 November 2026), with the licence address.
    licenceText: `Freies Bildungsmaterial unter ${OWN_LICENCE}; das gilt für die eigenen Inhalte von SkillPilot. Lizenztext: creativecommons.org/licenses/by/4.0`,
    credit: 'Quellenangabe',
    figures: 'Abbildungen',
    figuresText: `Die Abbildungen stammen von SkillPilot: im Code gezeichnet oder mit KI erzeugt und von SkillPilot kuratiert; auch für sie gilt ${OWN_LICENCE}.`,
    linkedMaterial: 'Verlinktes Material',
    notice: (notices, materialLanguage) => `Die verlinkten Vorlesungsabschnitte und das Übungsmaterial stammen von ${sourcesOf(notices)}${materialLanguage ? `, sind ${materialLanguage}sprachig` : ''}, gehören nicht zu diesem Buch und behalten ihre eigenen Bedingungen. SkillPilot steht in keiner Verbindung zu ${providersOf(notices, 'oder')} und wird von ${providersOf(notices, 'oder')} nicht empfohlen.`,
    openData: 'Offene Daten',
    openDataText: 'Die Kursdaten liegen bearbeitbar als JSON vor: github.com/enpasos/skillpilot',
    openContents: 'Zur Gliederung',
    frontMatter: (page, total) => `Vorspann ${page} von ${total}`,
    tocGoals: (count) => `${count} ${count === 1 ? 'Lernziel oder Prüfung' : 'Lernziele und Prüfungen'}`,
    contentsContinued: 'Gliederung – Fortsetzung',
    contentsIntroduction: 'Jedes Kapitel ist eine Lerneinheit des Kurses und beginnt mit ihrer Einführung. Seine Lernziele folgen ihren Voraussetzungen; ein langes Lernziel läuft auf der nächsten Seite weiter.',
    backToCover: 'Zum Titel',
  },
}

/** Fixed words as element text: markup characters escaped, apostrophes kept as typed. */
const words = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/** The words of a book in the language of its locale (de or en). */
export const goalBookUnitCopy = (locale: string): GoalBookUnitCopy => {
  const language = locale.trim().toLowerCase().split(/[-_]/u)[0]
  if (language !== 'de' && language !== 'en') throw new Error(`Unsupported goal-book locale ${locale}; the unit renderer supports de and en`)
  return UNIT_COPY[language]
}

/** The one language every printed link of a group shares where it is not the book's, else null. */
const foreignMaterialLanguage = (materials: ReadonlyArray<{ lang?: string }>): string | null => {
  const languages = new Set(materials.map(({ lang }) => lang ?? ''))
  return materials.length > 0 && languages.size === 1 && !languages.has('') ? [...languages][0] : null
}

export type GoalBookUnitVisualizationContentType = 'image/png' | 'image/jpeg' | 'image/svg+xml'

export type GoalBookUnitVisualization = {
  publicPath: string
  contentType: GoalBookUnitVisualizationContentType
  body: Buffer
  sha256: string
}

export type GoalBookUnitRenderOptions = {
  feedbackBaseUrl: string
  /** The figures by their public path, bound to the model's original digests. */
  visualizations: ReadonlyMap<string, GoalBookUnitVisualization>
  chromiumExecutablePath?: string
  allowNoSandbox?: boolean
}

export type GoalBookUnitSheetRange = {
  kind: 'chapter' | 'goal'
  id: string
  anchor: string
  firstPhysicalPage: number
  physicalPageCount: number
}

export type GoalBookUnitThirdPartyNotice = {
  provider: string
  license: string
  linkCount: number
}

export type GoalBookUnitRenderManifest = {
  schemaVersion: 3
  rendererVersion: typeof GOAL_BOOK_UNIT_RENDERER_VERSION
  bookId: string
  bookEdition: typeof GOAL_BOOK_UNIT_CHAPTERS_EDITION
  publicationMode: GoalBookUnitChaptersModel['book']['publicationMode']
  atlasBaseUrl: string | null
  feedbackBaseUrl: string
  modelDigest: string
  format: 'pdf'
  goalPageCount: number
  frontMatterPageCount: number
  physicalPageCount: number
  continuedGoalPageCount: number
  chapters: Array<{
    chapterId: string
    unitId: string
    label: string
    parentChapterId: string | null
    order: number
    treeOrder: number
    goalIds: string[]
    pageNumbers: number[]
  }>
  pages: Array<{
    pageNumber: number
    goalId: string
    anchor: string
    chapterIds: string[]
    goalFingerprint: string
    pageFingerprint: string
  }>
  sheets: GoalBookUnitSheetRange[]
  /** Displayed formulas and tables set smaller (to at least 70 percent) to fit the line width. */
  narrowedBlocks: Array<{ anchor: string; kind: 'formula' | 'table'; percent: number }>
  thirdPartyNotices: GoalBookUnitThirdPartyNotice[]
  assets: Array<{
    publicPath: string
    contentType: GoalBookUnitVisualizationContentType
    sha256: string
    bytes: number
  }>
  artifactSizeLimitBytes: number
  artifactSha256: `sha256:${string}`
}

// --- Markdown ---------------------------------------------------------------------------------

/** Renders Markdown with TeX like the Cockpit (remark-gfm, remark-math, rehype-katex); raw HTML stays text. */
export const renderGoalBookMarkdown = (text: string, label: string): string => {
  const html = renderToStaticMarkup(React.createElement(ReactMarkdown, {
    remarkPlugins: [remarkGfm, remarkMath],
    rehypePlugins: [[rehypeKatex, { errorColor: '#ff00fe' }]],
  }, text))
  if (html.includes('katex-error') || html.includes('#ff00fe')) throw new Error(`${label} contains invalid TeX`)
  if (/<(?:script|iframe|object|embed|img)\b/iu.test(html)) throw new Error(`${label} renders active or embedded content`)
  for (const match of html.matchAll(/href="([^"]*)"/gu)) {
    if (!/^https:\/\//u.test(match[1])) throw new Error(`${label} links outside HTTPS: ${match[1]}`)
  }
  return html
}

// --- Visualizations ---------------------------------------------------------------------------

const contentTypeForPath = (path: string): GoalBookUnitVisualizationContentType => {
  switch (extname(path).toLowerCase()) {
    case '.png': return 'image/png'
    case '.jpg':
    case '.jpeg': return 'image/jpeg'
    case '.svg': return 'image/svg+xml'
    default: throw new Error(`Unsupported course figure type: ${path}`)
  }
}

const assertInertSvg = (body: Buffer, path: string) => {
  const text = body.toString('utf8')
  if (!/<svg[\s>]/u.test(text)) throw new Error(`Figure is not an SVG document: ${path}`)
  if (/<script\b|<foreignObject\b|\son[a-z]+\s*=|javascript:|(?:href|src)\s*=\s*["'](?!#)/iu.test(text)) {
    throw new Error(`SVG figure is not self-contained and inert: ${path}`)
  }
}

/**
 * Loads each figure the book shows from the path its QA ledger record names (a course keeps its
 * figures beside its data), and binds the bytes to the model's original digest.
 */
export const loadGoalBookUnitVisualizations = async (
  model: GoalBookUnitChaptersModel,
  goalVisualizationQa: unknown,
  repositoryRoot: string,
): Promise<Map<string, GoalBookUnitVisualization>> => {
  const records = (goalVisualizationQa as { records?: unknown }).records
  if (!Array.isArray(records)) throw new Error('Goal-visualization QA records are missing')
  const sourceByUrl = new Map<string, string>()
  for (const record of records as Array<Record<string, unknown>>) {
    if (record.visualizationState === 'available' && typeof record.imageUrl === 'string'
      && typeof record.publicAssetPath === 'string') sourceByUrl.set(record.imageUrl, record.publicAssetPath)
  }
  const root = resolve(repositoryRoot)
  const result = new Map<string, GoalBookUnitVisualization>()
  for (const page of model.pages) {
    const visualization = page.visualization
    if (!visualization || result.has(visualization.url)) continue
    if (!visualization.url.startsWith(VISUALIZATION_PREFIX)) throw new Error(`Figure outside the asset root: ${visualization.url}`)
    const sourcePath = sourceByUrl.get(visualization.url)
    if (!sourcePath) throw new Error(`No QA record names the file of ${visualization.url}`)
    const absolutePath = resolve(root, sourcePath)
    const local = relative(root, absolutePath)
    if (local.startsWith('..') || isAbsolute(local)) throw new Error(`Figure path leaves the repository: ${sourcePath}`)
    const body = await readFile(absolutePath)
    if (body.length < 1 || body.length > MAX_VISUALIZATION_BYTES) throw new Error(`Figure size is invalid: ${sourcePath}`)
    const contentType = contentTypeForPath(sourcePath)
    if (contentType === 'image/svg+xml') assertInertSvg(body, sourcePath)
    else assertImageSignature(body, contentType, sourcePath)
    const sha256 = `sha256:${createHash('sha256').update(body).digest('hex')}`
    if (sha256 !== visualization.originalDigest) {
      throw new Error(`Figure ${visualization.url} digest ${sha256} differs from the model's ${visualization.originalDigest}`)
    }
    result.set(visualization.url, { publicPath: visualization.url, contentType, body, sha256 })
  }
  return result
}

// --- Notices ----------------------------------------------------------------------------------

/**
 * One notice per provider and licence of every link the book prints: its lecture passages, its
 * review material and the links in its texts (which name printed material; the model refuses others).
 */
export const goalBookUnitThirdPartyNotices = (model: GoalBookUnitChaptersModel): GoalBookUnitThirdPartyNotice[] => {
  const counts = new Map<string, GoalBookUnitThirdPartyNotice>()
  const materials = [...model.pages.flatMap(({ linkedMaterial }) => linkedMaterial),
    ...model.chapters.flatMap(({ introduction }) => introduction.practiceMaterial)]
  const materialByUrl = new Map(materials.map((material) => [goalBookNormalizedLinkUrl(material.url), material]))
  const textLinks = goalBookPrintedTexts(model).flatMap(({ text }) => goalBookTextUrls(text))
    .flatMap((url) => materialByUrl.get(goalBookNormalizedLinkUrl(url)) ?? [])
  for (const material of [...materials, ...textLinks]) {
    const key = `${material.provider}\u0000${material.license}`
    const notice = counts.get(key) ?? { provider: material.provider, license: material.license, linkCount: 0 }
    notice.linkCount += 1
    counts.set(key, notice)
  }
  return [...counts.values()].sort((left, right) => left.provider.localeCompare(right.provider, 'en')
    || left.license.localeCompare(right.license, 'en'))
}


// --- HTML -------------------------------------------------------------------------------------

export const goalBookUnitFrontMatterPageCount = (model: Pick<GoalBookUnitChaptersModel, 'chapters'>) => (
  GOAL_BOOK_COVER_PAGE_COUNT + Math.ceil(model.chapters.length / GOAL_BOOK_TOC_ENTRIES_PER_PAGE)
)

const PAGE_SLOT = '000'
const pageSlot = (anchor: string, prefix: string) => (
  `<span class="page-slot" data-page-of="${escapeHtml(anchor)}" data-prefix="${escapeHtml(prefix)}">${escapeHtml(prefix)}${PAGE_SLOT}</span>`
)

const UNIT_STYLES = `
    .unit-sheet {
      width: 210mm; height: 297mm; padding: 8mm 10mm 6mm; margin: 0 auto 8mm; background: #fff;
      display: grid; grid-template-rows: auto minmax(0, 1fr) auto; gap: 3mm;
      break-after: page; page-break-after: always; break-inside: avoid; page-break-inside: avoid;
      overflow: hidden; print-color-adjust: exact;
    }
    .unit-sheet:last-child { break-after: auto; page-break-after: auto; }
    .sheet-header { min-width: 0; }
    .sheet-running { margin: 0; display: flex; justify-content: space-between; gap: 4mm; padding-bottom: 1.5mm; border-bottom: 0.25mm solid #d6dee9; color: #54647c; font-size: 9pt; line-height: 1.25; }
    .sheet-running strong { min-width: 0; color: #243956; }
    .sheet-running span { white-space: nowrap; }
    .sheet-body { min-height: 0; min-width: 0; overflow: hidden; }
    .sheet-body > * { margin-top: 0; }
    .unit-figure { height: 106mm; margin: 0 0 3mm; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .unit-figure img { display: block; width: 100%; height: 100%; object-fit: contain; }
    .unit-missing-figure { margin: 0 0 2mm; color: #66768c; font-size: 9pt; }
    .unit-heading { margin: 2.2mm 0 0.8mm; color: #243956; font-size: 9pt; font-weight: 700; }
    .md { font-size: 11pt; line-height: 1.3; color: #172238; }
    .md p { margin: 0 0 1.6mm; hyphens: auto; }
    .md ul, .md ol { margin: 0 0 1.6mm; padding-left: 6mm; }
    .md li { margin: 0 0 0.6mm; }
    .md li > p { margin: 0 0 0.6mm; }
    .md li.continued { list-style: none; }
    .md .katex-display { margin: 1.2mm 0 1.6mm; }
    .md table { border-collapse: collapse; margin: 0 0 1.6mm; font-size: 10pt; }
    .md th, .md td { border: 0.25mm solid #c6d8e8; padding: 0.6mm 1.6mm; text-align: left; vertical-align: top; }
    .md blockquote { margin: 0 0 1.6mm; padding-left: 3mm; border-left: 0.6mm solid #c6d8e8; }
    .md code { font-family: "Courier New", Courier, monospace; }
    .md a { color: #075c9d; }
    .chapter-kicker { margin: 0; color: #0871aa; font-size: 9pt; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
    .chapter-title { margin: 1mm 0 0; font-size: 26pt; line-height: 1.12; color: #132036; }
    .chapter-promise { margin: 0 0 4mm; padding: 3mm 4mm; border-left: 1.2mm solid #0878b9; background: #f2f8fd; }
    .chapter-promise.md { font-size: 12pt; line-height: 1.35; }
    .chapter-promise p:last-child { margin-bottom: 0; }
    .chapter-contents { margin: 0 0 2mm; padding: 0; list-style: none; display: grid; gap: 0.6mm; }
    .chapter-contents li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 3mm; padding: 0.8mm 0; border-bottom: 0.2mm solid #e1e8ef; font-size: 9.5pt; line-height: 1.2; }
    .chapter-contents a { color: #0a3e6e; text-decoration: none; }
    .chapter-contents .kind { color: #5a6c82; font-size: 7.5pt; }
    .assessment-facts { margin: 0 0 2mm; display: flex; flex-wrap: wrap; gap: 2mm 6mm; color: #243956; font-size: 10pt; font-weight: 700; }
    .covered-goals { margin: 0 0 2mm; }
    .passages { margin: 0 0 2mm; padding: 0; list-style: none; display: grid; gap: 1mm; }
    .passages li { color: #2b3e57; font-size: 8pt; line-height: 1.22; }
    .passages .passage-meta { color: #4b617d; }
    .passages .passage-url { display: block; font-family: "Courier New", Courier, monospace; font-size: 6.8pt; color: #52657d; overflow-wrap: anywhere; }
    .relations { display: grid; gap: 1mm; margin-top: 2mm; }
    .relations > section { min-width: 0; }
    .page-slot { font-variant-numeric: tabular-nums; }
    .front-matter-page .cover-facts { gap: 2.2mm; }
`

const referenceItems = (references: readonly GoalBookReference[], c: GoalBookUnitCopy) => references.map((reference) => (
  `<li><a href="#${escapeHtml(reference.anchor!)}"><span>${renderMathText(reference.title, `reference ${reference.goalId}`)}</span><code>${escapeHtml(reference.goalId)}</code><span class="reference-page">${pageSlot(reference.anchor!, c.pagePrefix)}</span></a></li>`
)).join('')

const referenceSection = (heading: string, references: readonly GoalBookReference[], c: GoalBookUnitCopy) => `
  <section class="split-children"><p class="unit-heading keep-with-next">${escapeHtml(heading)}</p>${references.length
    ? `<ul class="reference-list">${referenceItems(references, c)}</ul>`
    : `<p class="empty-reference-list">${words(c.none)}</p>`}</section>`

const externalSection = (heading: string, references: readonly GoalBookExternalReference[]) => (references.length === 0 ? '' : `
  <section class="external-references split-children"><p class="unit-heading keep-with-next">${escapeHtml(heading)}</p><ul>${references.map((reference) => (
    `<li>${reference.canonicalUrl
      ? `<a href="${escapeHtml(reference.canonicalUrl)}"><span>${renderMathText(reference.title, `external ${reference.goalId}`)}</span> <code>${escapeHtml(reference.goalId)}</code></a>`
      : `<span>${renderMathText(reference.title, `external ${reference.goalId}`)}</span> <code>${escapeHtml(reference.goalId)}</code>`}</li>`
  )).join('')}</ul></section>`)

/**
 * Linked material as printed: title, sections (time range or problems), provider, licence and URL; the
 * heading names the language of material that is not in the book's language.
 */
const materialSection = (heading: string, materials: GoalBookUnitChaptersPage['linkedMaterial'], c: GoalBookUnitCopy) => {
  const language = foreignMaterialLanguage(materials)
  return materialList(language ? `${heading} (${c.materialLanguage(language)})` : heading, materials)
}

// Keep source titles literal outside formulas, including Markdown punctuation and HTML-like text.
const materialTitle = (title: string) => title.includes('$')
  ? renderToStaticMarkup(React.createElement(MathText, { text: title }))
  : escapeHtml(title)

const materialList = (heading: string, materials: GoalBookUnitChaptersPage['linkedMaterial']) => (materials.length ? `
    <section class="split-children"><p class="unit-heading keep-with-next">${escapeHtml(heading)}</p><ul class="passages">${materials.map((material) => (
      `<li><a href="${escapeHtml(material.url)}">${materialTitle(material.title)}</a> <span class="passage-meta">· ${escapeHtml(material.sections.join(', '))} · ${escapeHtml(material.provider)} · ${escapeHtml(material.license)}</span><span class="passage-url">${escapeHtml(material.url)}</span></li>`
    )).join('')}</ul></section>` : '')

/**
 * The idea comic of a goal as printed: its title linking its page, the link to its printable sheet and
 * the page address, so that a printed book leads there too; the comic image stays online.
 */
const comicSection = (comic: GoalBookUnitChaptersPage['comic'], c: GoalBookUnitCopy) => (comic ? `
    <section class="split-children"><p class="unit-heading keep-with-next">${escapeHtml(comic.lang ? `${c.ideaComic} (${c.materialLanguage(comic.lang)})` : c.ideaComic)}</p><ul class="passages"><li><a href="${escapeHtml(comic.url)}">${materialTitle(comic.title)}</a> <span class="passage-meta">· <a href="${escapeHtml(comic.sheetUrl)}">${words(c.comicSheet)}</a></span><span class="passage-url">${escapeHtml(comic.url)}</span></li></ul></section>` : '')

const markdownBlocks = (text: string, label: string, className = '') => (
  `<div class="md split-children${className ? ` ${className}` : ''}">${renderGoalBookMarkdown(text, label)}</div>`
)

const breadcrumbs = (labels: readonly string[], chapterIds: readonly string[], c: GoalBookUnitCopy) => (
  `<nav class="breadcrumbs" aria-label="${escapeHtml(c.chapterPath)}"><ol>${labels.map((label, index) => (
    `<li><a href="#${escapeHtml(chapterAnchor(chapterIds[index]))}">${renderMathText(label, `breadcrumb ${chapterIds[index]}`)}</a></li>`
  )).join('')}</ol></nav>`
)

const sheetFooter = (left: string, middle: string, right: string, c: GoalBookUnitCopy) => `<template class="sheet-footer"><footer class="goal-footer">
  <span>${words(c.page)} ${`<span class="page-slot" data-sheet-page>${PAGE_SLOT}</span>`}</span><span>${middle}</span><span>${left}</span>${right}</footer></template>`

const runningHeader = (titleHtml: string, c: GoalBookUnitCopy) => `<template class="running-header"><p class="sheet-running"><strong>${titleHtml}</strong><span>${words(c.continued)} · <span data-sheet-position>00 / 00</span></span></p></template>`

const renderChapterFlow = (
  model: GoalBookUnitChaptersModel,
  chapter: GoalBookUnitChaptersChapter,
  chapterById: ReadonlyMap<string, GoalBookUnitChaptersChapter>,
  pageById: ReadonlyMap<string, GoalBookUnitChaptersPage>,
  c: GoalBookUnitCopy,
) => {
  const anchor = chapterAnchor(chapter.chapterId)
  const parents: GoalBookUnitChaptersChapter[] = []
  for (let parentId = chapter.parentChapterId; parentId !== null; parentId = chapterById.get(parentId)?.parentChapterId ?? null) {
    parents.unshift(chapterById.get(parentId)!)
  }
  const titleHtml = renderMathText(chapter.label, `chapter ${chapter.chapterId} label`)
  const children = [
    ...model.chapters.filter(({ parentChapterId }) => parentChapterId === chapter.chapterId)
      .map((child) => ({ treeOrder: child.treeOrder, html: `<li><a href="#${escapeHtml(chapterAnchor(child.chapterId))}">${renderMathText(child.label, `chapter ${child.chapterId}`)} <span class="kind">· ${words(c.unitKind)}</span></a><span>${pageSlot(chapterAnchor(child.chapterId), c.pagePrefix)}</span></li>` })),
    ...chapter.goalIds.map((goalId) => pageById.get(goalId)!).filter((page) => page.chapterIds.at(-1) === chapter.chapterId)
      .map((page) => ({ treeOrder: page.treeOrder, html: `<li><a href="#${escapeHtml(page.anchor)}">${renderMathText(page.title, `goal ${page.goalId}`)}${page.assessment ? ` <span class="kind">· ${words(c.assessmentKind)}</span>` : ''}</a><span>${pageSlot(page.anchor, c.pagePrefix)}</span></li>` })),
  ].sort((left, right) => left.treeOrder - right.treeOrder).map(({ html }) => html)
  const opening = chapter.introduction.opening
  return `<section class="flow" data-flow="chapter" data-id="${escapeHtml(chapter.chapterId)}" data-anchor="${escapeHtml(anchor)}">
  <template class="first-header">${parents.length ? breadcrumbs(parents.map(({ label }) => label), parents.map(({ chapterId }) => chapterId), c) : ''}
    <p class="chapter-kicker">${words(parents.length ? c.unitKicker : c.chapterKicker)}</p>
    <h2 class="chapter-title" id="${escapeHtml(anchor)}-title" aria-label="${escapeHtml(goalBookPlainText(chapter.label))}"><a class="goal-self-link" href="#${escapeHtml(anchor)}">${titleHtml}</a></h2></template>
  ${runningHeader(titleHtml, c)}
  ${sheetFooter('', words(c.chapterFooter(chapter.goalIds.length)), `<a href="#contents">${words(c.contents)}</a>`, c)}
  <div class="flow-blocks">
    ${markdownBlocks(chapter.introduction.promise, `chapter ${chapter.chapterId} promise`, 'chapter-promise')}
    ${opening ? `<p class="unit-heading keep-with-next">${renderMathText(opening.title, `opening ${opening.goalId}`)}</p>
    ${markdownBlocks(opening.description, `opening ${opening.goalId}`)}` : ''}
    ${materialSection(c.practice(parents.length === 0), chapter.introduction.practiceMaterial, c)}
    ${children.length ? `<p class="unit-heading keep-with-next">${words(c.inThisChapter)}</p>
    <ul class="chapter-contents">${children.join('')}</ul>` : ''}
  </div>
</section>`
}

const renderGoalFlow = (
  model: GoalBookUnitChaptersModel,
  page: GoalBookUnitChaptersPage,
  options: GoalBookUnitRenderOptions,
  c: GoalBookUnitCopy,
) => {
  const titleHtml = renderMathText(page.title, `goal ${page.goalId} title`)
  const visualization = page.visualization
  const figure = visualization
    ? (() => {
      const asset = options.visualizations.get(visualization.url)
      if (!asset || asset.sha256 !== visualization.originalDigest) throw new Error(`Figure of ${page.goalId} is not loaded`)
      return `<figure class="unit-figure"><img src="${escapeHtml(asset.publicPath)}" alt="${escapeHtml(visualization.altText ?? visualization.title)}"></figure>`
    })()
    : page.semanticKind === 'curricularAtomic'
      ? `<p class="unit-missing-figure">${words(c.missingFigure)}</p>`
      : ''
  const assessment = page.assessment
  const assessmentBlocks = assessment ? `
    <p class="unit-heading keep-with-next">${words(c.assessment)}</p>
    <p class="assessment-facts"><span>${words(c.points(assessment.maxPoints))}</span><span>${words(c.passMark(assessment.passingPoints, assessment.maxPoints))}</span></p>
    <p class="unit-heading keep-with-next">${words(c.task)}</p>
    ${markdownBlocks(assessment.task, `assessment ${page.goalId} task`)}
    <section class="covered-goals split-children"><p class="unit-heading keep-with-next">${words(c.coveredGoals)}</p><ul class="reference-list">${referenceItems(assessment.coveredGoals, c)}</ul></section>` : ''
  const passages = materialSection(c.lecturePassages, page.linkedMaterial, c)
  const comic = comicSection(page.comic, c)
  return `<section class="flow" data-flow="goal" data-id="${escapeHtml(page.goalId)}" data-anchor="${escapeHtml(page.anchor)}">
  <template class="first-header">${breadcrumbs(page.breadcrumbs, page.chapterIds, c)}
    <h2 class="goal-title" id="${escapeHtml(page.anchor)}-title" aria-label="${escapeHtml(goalBookPlainText(page.title))}"><a class="goal-self-link" href="#${escapeHtml(page.anchor)}">${titleHtml}</a></h2>
    <p class="goal-id"><span>${words(page.assessment ? c.assessmentId : c.goalId)}</span> <code>${escapeHtml(page.goalId)}</code></p></template>
  ${runningHeader(titleHtml, c)}
  ${sheetFooter(`${words(c.goalFingerprint)} <code>${escapeHtml(page.goalFingerprint)}</code>`, `${words(c.bookDigest)} <code>${escapeHtml(model.digest)}</code>`,
    `<a href="${escapeHtml(feedbackUrl(options.feedbackBaseUrl, model, page))}">${words(c.feedback)}</a>`, c)}
  <div class="flow-blocks">
    ${figure}
    <p class="unit-heading keep-with-next">${words(page.assessment ? c.aboutAssessment : c.description)}</p>
    ${markdownBlocks(page.description, `goal ${page.goalId} description`)}
    ${assessmentBlocks}
    ${passages}
    ${comic}
    <div class="relations split-children">
      ${referenceSection(c.directPrerequisites, page.requires, c)}
      ${assessment && page.reverseRequires.length === 0 ? '' : referenceSection(c.requiredBy, page.reverseRequires, c)}
      ${externalSection(c.externalPrerequisites, page.externalPrerequisites)}
      ${externalSection(c.externalDependants, page.externalReverseRequires)}
    </div>
  </div>
</section>`
}

const renderFrontMatter = (model: GoalBookUnitChaptersModel, notices: readonly GoalBookUnitThirdPartyNotice[], c: GoalBookUnitCopy) => {
  const materialLanguage = foreignMaterialLanguage([...model.pages.flatMap(({ linkedMaterial }) => linkedMaterial),
    ...model.chapters.flatMap(({ introduction }) => introduction.practiceMaterial)])
  const frontMatterPageCount = goalBookUnitFrontMatterPageCount(model)
  const depthOf = (chapter: GoalBookUnitChaptersChapter) => {
    let depth = 0
    for (let parent = chapter.parentChapterId; parent !== null; parent = model.chapters.find(({ chapterId }) => chapterId === parent)?.parentChapterId ?? null) depth += 1
    return depth
  }
  const bookAddress = `${model.book.atlasBaseUrl ?? 'https://skillpilot.com/lernzielbuch'}?book=${model.book.id}`.replace(/^https:\/\//u, '')
  const cover = `<section class="front-matter-page cover-page" id="book-cover" data-front-matter-page="1" aria-labelledby="book-title">
    <div class="cover-rule" aria-hidden="true"></div>
    <p class="cover-kicker">${words(c.learningGoalBook)}</p>
    <h1 id="book-title">${escapeHtml(model.book.title)}</h1>
    <p class="cover-view">${words(c.coverView)}</p>
    <dl class="cover-facts">
      <div><dt>${words(c.coverCounts(model.pages.filter(({ assessment }) => !assessment).length, model.pages.filter(({ assessment }) => assessment).length))}</dt><dd>${words(c.chapters(model.chapters.length))}</dd></div>
      <div><dt>${escapeHtml(model.book.edition)}</dt><dd><code>${escapeHtml(model.digest)}</code></dd></div>
      <div class="cover-license"><dt>${words(c.licence)}</dt><dd>${words(c.licenceText)}</dd></div>
      <div class="cover-license"><dt>${words(c.credit)}</dt><dd>${escapeHtml(`SkillPilot — ${model.book.title}, ${model.book.edition}, ${bookAddress}, ${OWN_LICENCE}`)}</dd></div>
      <div class="cover-license"><dt>${words(c.figures)}</dt><dd>${words(c.figuresText)}</dd></div>
      ${notices.length ? `<div class="cover-license"><dt>${words(c.linkedMaterial)}</dt><dd>${words(model.book.linkedMaterialNotice
        ?? c.notice(notices, materialLanguage ? c.materialLanguage(materialLanguage) : null))}</dd></div>` : ''}
      <div class="cover-license"><dt>${words(c.openData)}</dt><dd>${words(c.openDataText)}</dd></div>
    </dl>
    <a class="cover-contents-link" href="#contents">${words(c.openContents)}</a>
    <footer class="front-matter-footer"><span>${words(c.frontMatter(1, frontMatterPageCount))}</span></footer>
  </section>`
  const contents = Array.from({ length: frontMatterPageCount - GOAL_BOOK_COVER_PAGE_COUNT }, (_, index) => {
    const physicalPage = GOAL_BOOK_COVER_PAGE_COUNT + index + 1
    const titleId = index === 0 ? 'contents' : `contents-page-${index + 1}`
    const entries = model.chapters.slice(index * GOAL_BOOK_TOC_ENTRIES_PER_PAGE, (index + 1) * GOAL_BOOK_TOC_ENTRIES_PER_PAGE)
      .map((chapter) => {
        const depth = depthOf(chapter)
        const anchor = chapterAnchor(chapter.chapterId)
        return `<div class="toc-entry" style="--toc-depth:${Math.min(depth, 8)}">
          <h${Math.min(6, depth + 2)} class="toc-entry-heading" aria-label="${escapeHtml(goalBookPlainText(chapter.label))}"><a href="#${escapeHtml(anchor)}"><span class="toc-entry-label">${renderMathText(chapter.label, `contents ${chapter.chapterId}`)}</span></a></h${Math.min(6, depth + 2)}>
          <span class="toc-entry-meta"><span>${words(c.tocGoals(chapter.goalIds.length))}</span><span>${pageSlot(anchor, c.pagePrefix)}</span></span>
        </div>`
      }).join('\n')
    return `<section class="front-matter-page contents-page" id="${escapeHtml(titleId)}" data-front-matter-page="${physicalPage}" aria-labelledby="${escapeHtml(titleId)}-title">
      <header class="contents-header"><p class="contents-title" id="${escapeHtml(titleId)}-title">${words(index === 0 ? c.contents : c.contentsContinued)}</p>
      ${index === 0 ? `<p>${words(c.contentsIntroduction)}</p>` : ''}</header>
      <nav class="toc-tree" aria-label="${escapeHtml(c.contents)}">${entries}</nav>
      <footer class="front-matter-footer"><a href="#book-cover">${words(c.backToCover)}</a><span>${words(c.frontMatter(physicalPage, frontMatterPageCount))}</span></footer>
    </section>`
  }).join('\n')
  return `${cover}\n${contents}`
}

export const assertGoalBookUnitRenderable = (model: GoalBookUnitChaptersModel) => {
  if (model.schemaVersion !== GOAL_BOOK_UNIT_CHAPTERS_MODEL_SCHEMA_VERSION || model.book.edition !== GOAL_BOOK_UNIT_CHAPTERS_EDITION) {
    throw new Error(`The unit renderer needs edition ${GOAL_BOOK_UNIT_CHAPTERS_EDITION}`)
  }
  if (model.pages.length === 0 || model.chapters.length === 0) throw new Error('A unit-chapters book needs pages and chapters')
}

/** The book as one HTML flow per chapter introduction and per page; paginateGoalBookUnitSheets lays them out. */
export const renderGoalBookUnitHtml = (model: GoalBookUnitChaptersModel, options: GoalBookUnitRenderOptions): string => {
  assertGoalBookUnitRenderable(model)
  const c = goalBookUnitCopy(model.book.locale)
  const notices = goalBookUnitThirdPartyNotices(model)
  const chapterById = new Map(model.chapters.map((chapter) => [chapter.chapterId, chapter]))
  const pageById = new Map(model.pages.map((page) => [page.goalId, page]))
  // Chapters and pages in reading order: a chapter's introduction comes before its first page.
  const items = [
    ...model.chapters.map((chapter) => ({ treeOrder: chapter.treeOrder, html: () => renderChapterFlow(model, chapter, chapterById, pageById, c) })),
    ...model.pages.map((page) => ({ treeOrder: page.treeOrder, html: () => renderGoalFlow(model, page, options, c) })),
  ].sort((left, right) => left.treeOrder - right.treeOrder)
  return `<!doctype html>
<html lang="${escapeHtml(model.book.locale)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="skillpilot-goal-book-renderer" content="${GOAL_BOOK_UNIT_RENDERER_VERSION}">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; font-src data:; script-src 'none'; connect-src 'none'; media-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'">
  <title>${escapeHtml(model.book.title)}</title>
  <style>${GOAL_BOOK_STYLES}${UNIT_STYLES}</style>
  <style>${katexStyles()}</style>
</head>
<body>
${renderFrontMatter(model, notices, c)}
${items.map(({ html }) => html()).join('\n')}
</body>
</html>`
}

// --- Pagination (runs in the browser) ---------------------------------------------------------

type PaginationResult = {
  flows: Array<{ kind: 'chapter' | 'goal'; id: string; anchor: string; firstPhysicalPage: number; physicalPageCount: number }>
  physicalPageCount: number
  overflows: string[]
  /** Displayed formulas and tables set smaller to fit the line width (at least 70 percent). */
  narrowedBlocks: Array<{ anchor: string; kind: 'formula' | 'table'; percent: number }>
}

/**
 * A displayed formula or table wider than the line is set smaller, to at least 70 percent, never
 * clipped; anything wider fails. Runs in the browser before pagination and in the publication
 * gate, which compares the result with the manifest's record.
 */
const narrowGoalBookUnitBlocks = (): PaginationResult['narrowedBlocks'] => {
  const narrowedBlocks: PaginationResult['narrowedBlocks'] = []
  const probe = document.createElement('article')
  probe.className = 'unit-sheet'
  probe.innerHTML = '<header class="sheet-header"></header><div class="sheet-body"><div class="md"></div></div><footer></footer>'
  document.body.appendChild(probe)
  const probeHost = probe.querySelector('.md')!
  for (const flow of [...document.querySelectorAll<HTMLElement>('section.flow')]) {
    for (const wide of [...flow.querySelectorAll<HTMLElement>('.flow-blocks .katex-display, .flow-blocks .md table')]) {
      const copy = wide.cloneNode(true) as HTMLElement
      probeHost.replaceChildren(copy)
      const width = probeHost.clientWidth
      if (copy.scrollWidth <= width + 1) continue
      let percent = Math.floor((width / copy.scrollWidth) * 100)
      for (; percent >= 70; percent -= 1) {
        copy.style.fontSize = `${percent}%`
        if (copy.scrollWidth <= width + 1) break
      }
      if (percent < 70) throw new Error(`A ${wide.tagName === 'TABLE' ? 'table' : 'formula'} of ${flow.dataset.anchor} is too wide for the page: ${(wide.textContent ?? '').slice(0, 80)}`)
      wide.style.fontSize = `${percent}%`
      narrowedBlocks.push({ anchor: flow.dataset.anchor!, kind: wide.tagName === 'TABLE' ? 'table' : 'formula', percent })
    }
  }
  probe.remove()
  return narrowedBlocks
}

/**
 * Lays each flow out on fixed A4 sheets: blocks fill a sheet in order; a paragraph or list that
 * does not fit is split at a word or item, a table, formula or figure moves whole, and a heading
 * stays with what follows. A block taller than an empty page fails. Afterwards page numbers fill
 * the reserved slots, and every sheet is checked for overflow.
 */
const paginateGoalBookUnitSheets = (): PaginationResult => {
  const overflows = (element: Element) => element.scrollHeight > element.clientHeight + 1
    || element.scrollWidth > element.clientWidth + 1
  type Kind = 'words' | 'children' | null
  const splitKind = (node: Element): Kind => {
    if (node.matches('ul, ol, blockquote, .split-children')) return 'children'
    if (node.matches('p:not(.keep-with-next)')) return 'words'
    if (node.matches('li')) return node.querySelector(':scope > p, :scope > ul, :scope > ol') ? 'children' : 'words'
    return null
  }
  // A container splits between its child nodes in document order, text included (the line of a
  // tight list item before its nested list); whitespace is a token only inside a list item's line.
  const tokensOf = (node: Element, kind: Exclude<Kind, null>): Node[] => {
    if (kind === 'children') {
      return [...node.childNodes].filter((child) => child.nodeType === Node.ELEMENT_NODE
        || (child.nodeType === Node.TEXT_NODE && (node.matches('li') || (child.textContent ?? '').trim() !== '')))
    }
    const tokens: Node[] = []
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.TEXT_NODE) {
        for (const part of (child.textContent ?? '').match(/\S+\s*|\s+/gu) ?? []) tokens.push(document.createTextNode(part))
      } else tokens.push(child.cloneNode(true))
    }
    return tokens
  }
  const fit = (block: Element, parent: Element, body: Element, hasEarlierContent: boolean): { placed: boolean; rest: Element | null } => {
    parent.appendChild(block)
    if (!overflows(body)) return { placed: true, rest: null }
    block.remove()
    const kind = splitKind(block)
    if (!kind) return { placed: false, rest: block }
    const tokens = tokensOf(block, kind)
    if (tokens.length === 0) return { placed: false, rest: block }
    const head = block.cloneNode(false) as Element
    parent.appendChild(head)
    const fill = (count: number) => head.replaceChildren(...tokens.slice(0, count).map((token) => token.cloneNode(true)))
    let low = 0
    let high = tokens.length - 1
    while (low < high) {
      const middle = Math.ceil((low + high) / 2)
      fill(middle)
      if (overflows(body)) high = middle - 1
      else low = middle
    }
    fill(low)
    let partial: { placed: boolean; rest: Element | null } | null = null
    if (kind === 'children' && low < tokens.length && tokens[low].nodeType === Node.ELEMENT_NODE) {
      const next = tokens[low].cloneNode(true) as Element
      partial = fit(next, head, body, hasEarlierContent || head.childElementCount > 0 || Boolean(head.textContent?.trim()))
      if (!partial.placed) partial = null
    }
    // Keep a one-line numbered introduction with its display or inline matrix. An inline
    // matrix may be the first token of a split paragraph's continuation. Retrying the whole
    // item preserves its number. On an empty sheet the ordinary split still applies.
    if (hasEarlierContent && head.matches('li') && parent.matches('ol') && head.childElementCount === 1) {
      const lead = head.firstElementChild!
      const next = tokens[low]
      const inline = partial?.rest?.firstChild
      const beforeDisplay = !partial && next instanceof Element && next.matches('.katex-display')
      const beforeMatrix = inline instanceof Element && inline.matches('.katex') && inline.querySelector('math mtable')
      if ((beforeDisplay || beforeMatrix) && lead.matches('p')
        && lead.getBoundingClientRect().height <= parseFloat(getComputedStyle(lead).lineHeight) + 1) {
        head.remove()
        return { placed: false, rest: block }
      }
    }
    if (kind === 'children' && !partial) {
      // Nothing from the next child fits. Move any trailing headings into the continuation.
      while (low > 0 && head.lastChild instanceof Element && head.lastChild.classList.contains('keep-with-next')) {
        head.lastChild.remove()
        low -= 1
      }
    }
    if (low === 0 && !partial) {
      head.remove()
      return { placed: false, rest: block }
    }
    const rest = block.cloneNode(false) as Element
    rest.removeAttribute('id')
    rest.classList.add('continued')
    if (partial?.rest) {
      partial.rest.classList.add('continued')
      rest.appendChild(partial.rest)
    }
    tokens.slice(partial ? low + 1 : low).forEach((token) => rest.appendChild(token.cloneNode(true)))
    if (kind === 'words') {
      while (rest.firstChild?.nodeType === Node.TEXT_NODE && !(rest.firstChild.textContent ?? '').trim()) rest.firstChild.remove()
      if (rest.firstChild?.nodeType === Node.TEXT_NODE) rest.firstChild.textContent = (rest.firstChild.textContent ?? '').trimStart()
    }
    if (block instanceof HTMLOListElement) (rest as HTMLOListElement).start = (block.start || 1) + low
    const empty = kind === 'words' ? !(rest.textContent ?? '').trim()
      : ![...rest.childNodes].some((child) => child.nodeType === Node.ELEMENT_NODE || (child.textContent ?? '').trim())
    return { placed: true, rest: empty ? null : rest }
  }


  const flows: PaginationResult['flows'] = []
  const sheetsOf = new Map<string, HTMLElement[]>()
  for (const flow of [...document.querySelectorAll<HTMLElement>('section.flow')]) {
    const sheets: HTMLElement[] = []
    const template = (name: string) => flow.querySelector<HTMLTemplateElement>(`:scope > template.${name}`)!
    const newSheet = () => {
      const sheet = document.createElement('article')
      sheet.className = `unit-sheet unit-sheet--${flow.dataset.flow}`
      if (sheets.length === 0) sheet.id = flow.dataset.anchor!
      sheet.dataset.flowAnchor = flow.dataset.anchor!
      const header = document.createElement('header')
      header.className = 'sheet-header'
      header.append(template(sheets.length === 0 ? 'first-header' : 'running-header').content.cloneNode(true))
      const body = document.createElement('div')
      body.className = 'sheet-body'
      sheet.append(header, body, template('sheet-footer').content.cloneNode(true))
      flow.before(sheet)
      sheets.push(sheet)
      return body
    }
    let body = newSheet()
    for (const block of [...flow.querySelector(':scope > .flow-blocks')!.children]) {
      let rest: Element | null = block
      while (rest) {
        const outcome = fit(rest, body, body, body.childElementCount > 0)
        if (outcome.placed) {
          rest = outcome.rest
          if (rest) body = newSheet()
          continue
        }
        if (!body.hasChildNodes()) {
          body.appendChild(rest)
          const detail = `${rest.tagName.toLowerCase()}.${[...rest.classList].join('.')} ${rest.scrollWidth}x${rest.scrollHeight} in ${body.clientWidth}x${body.clientHeight}: ${(rest.textContent ?? '').slice(0, 80)}`
          rest.remove()
          throw new Error(`A block of ${flow.dataset.anchor} does not fit on an empty page: ${detail}`)
        }
        const moved: Element[] = []
        while (body.lastElementChild?.classList.contains('keep-with-next') && body.childElementCount > moved.length + 1) {
          const heading = body.lastElementChild
          heading.remove()
          moved.unshift(heading)
        }
        body = newSheet()
        moved.forEach((heading) => body.appendChild(heading))
      }
    }
    sheets.forEach((sheet, index) => sheet.querySelectorAll('[data-sheet-position]').forEach((slot) => {
      slot.textContent = `${index + 1} / ${sheets.length}`
    }))
    flow.remove()
    sheetsOf.set(flow.dataset.anchor!, sheets)
    flows.push({ kind: flow.dataset.flow as 'chapter' | 'goal', id: flow.dataset.id!, anchor: flow.dataset.anchor!,
      firstPhysicalPage: 0, physicalPageCount: sheets.length })
  }
  const all = [...document.querySelectorAll<HTMLElement>('.front-matter-page, .unit-sheet')]
  const pageOf = new Map<string, number>()
  all.forEach((sheet, index) => {
    if (sheet.id) pageOf.set(sheet.id, index + 1)
    sheet.querySelectorAll('[data-sheet-page]').forEach((slot) => { slot.textContent = String(index + 1) })
  })
  flows.forEach((flow) => { flow.firstPhysicalPage = pageOf.get(flow.anchor) ?? 0 })
  document.querySelectorAll<HTMLElement>('[data-page-of]').forEach((slot) => {
    const page = pageOf.get(slot.dataset.pageOf!)
    if (!page) throw new Error(`No page carries ${slot.dataset.pageOf}`)
    slot.textContent = `${slot.dataset.prefix ?? ''}${page}`
  })
  const problems = all.flatMap((sheet, index) => {
    // A formula may reach a little above or below its own box; the page body includes that.
    const tooWide = (element: Element) => element.scrollWidth > element.clientWidth + 1
    const part = [sheet, ...sheet.querySelectorAll('.sheet-body')].find(overflows)
      ?? [...sheet.querySelectorAll('.katex-display, .unit-figure, table')].find(tooWide)
    return part ? [`page ${index + 1} (${sheet.id || sheet.dataset.flowAnchor || 'front matter'}: ${part.className || part.tagName} ${part.scrollWidth}x${part.scrollHeight} > ${part.clientWidth}x${part.clientHeight})`] : []
  })
  return { flows, physicalPageCount: all.length, overflows: problems, narrowedBlocks: [] }
}

// --- PDF ---------------------------------------------------------------------------------------

/** The outline in plain text: chapter labels and titles may carry TeX. */
const outlineModel = (model: GoalBookUnitChaptersModel): GoalBookModel => ({
  book: { id: model.book.id, title: goalBookPlainText(model.book.title) },
  chapters: model.chapters.map((chapter) => ({ ...chapter, label: goalBookPlainText(chapter.label) })),
  pages: model.pages.map((page) => ({ ...page, title: goalBookPlainText(page.title) })),
}) as unknown as GoalBookModel

/** The unit books render and are checked in one browser (goalBookChromiumExecutablePath). */
const launchUnitBrowser = async (options: GoalBookUnitRenderOptions) => launchGoalBookBrowser({
  ...options,
  chromiumExecutablePath: await goalBookChromiumExecutablePath(options.chromiumExecutablePath),
})

/** Runs a browser function in the page; the bundler's name helper is supplied. */
const evaluateInPage = (page: Page, run: () => unknown) => page.evaluate(
  `(() => { const __name = (target) => target; return (${run.toString()})() })()`)

/** Lay out the book flows in a browser page using their measured print geometry. */
export const paginateGoalBookUnitPage = (page: Page) =>
  evaluateInPage(page, paginateGoalBookUnitSheets) as Promise<PaginationResult>

const openPaginatedPage = async (browser: Browser, model: GoalBookUnitChaptersModel, html: string,
  options: GoalBookUnitRenderOptions, paginate = true): Promise<{ page: Page; layout: PaginationResult }> => {
  const page = await browser.newPage({ locale: model.book.locale })
  const unexpected = new Set<string>()
  await page.route(`${VIRTUAL_ORIGIN}/**`, async (route) => {
    const url = new URL(route.request().url())
    if (url.pathname === '/book.html') {
      await route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })
      return
    }
    const asset = options.visualizations.get(decodeURIComponent(url.pathname))
    if (!asset) {
      unexpected.add(url.toString())
      await route.abort('blockedbyclient')
      return
    }
    await route.fulfill({ status: 200, contentType: asset.contentType, body: asset.body, headers: { 'Cache-Control': 'no-store' } })
  })
  page.on('request', (request) => {
    const url = request.url()
    if (url.startsWith('data:')) return
    try {
      if (new URL(url).origin === VIRTUAL_ORIGIN) return
    } catch {
      // reported below
    }
    unexpected.add(url)
  })
  try {
    await page.emulateMedia({ media: 'print' })
    await page.goto(`${VIRTUAL_ORIGIN}/book.html`, { waitUntil: 'load' })
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(Array.from(document.images, (image) => image.complete ? undefined : new Promise<void>((done) => {
        image.addEventListener('load', () => done(), { once: true })
        image.addEventListener('error', () => done(), { once: true })
      })))
    })
    const broken = await page.evaluate(() => Array.from(document.images).filter((image) => !image.naturalWidth).map((image) => image.src))
    if (broken.length) throw new Error(`Goal-book figures did not load: ${broken.join(', ')}`)
    if (unexpected.size) throw new Error(`Goal-book rendering attempted network access: ${[...unexpected].join(', ')}`)
    // The bundler names inner functions with a helper the page does not have; supply it.
    const narrowedBlocks = await evaluateInPage(page, narrowGoalBookUnitBlocks) as PaginationResult['narrowedBlocks']
    if (!paginate) return { page, layout: { flows: [], physicalPageCount: 0, overflows: [], narrowedBlocks } }
    const layout = { ...await paginateGoalBookUnitPage(page), narrowedBlocks }
    if (layout.overflows.length) throw new Error(`Goal-book layout overflows: ${layout.overflows.join('; ')}`)
    if (layout.physicalPageCount > MAX_PHYSICAL_PAGES) throw new Error(`Goal book has ${layout.physicalPageCount} pages; the page slots hold three digits`)
    return { page, layout }
  } catch (error) {
    await page.close()
    throw error
  }
}

const sheetRanges = (model: GoalBookUnitChaptersModel, layout: PaginationResult): GoalBookUnitSheetRange[] => {
  const ranges = layout.flows.map((flow) => ({
    kind: flow.kind, id: flow.id, anchor: flow.anchor, firstPhysicalPage: flow.firstPhysicalPage, physicalPageCount: flow.physicalPageCount,
  }))
  let expected = goalBookUnitFrontMatterPageCount(model) + 1
  for (const range of ranges) {
    if (range.firstPhysicalPage !== expected || range.physicalPageCount < 1) throw new Error(`Goal-book sheets of ${range.anchor} are not contiguous`)
    expected += range.physicalPageCount
  }
  if (expected - 1 !== layout.physicalPageCount) throw new Error('Goal-book sheets do not cover the book')
  const goalRanges = ranges.filter(({ kind }) => kind === 'goal')
  if (goalRanges.length !== model.pages.length || goalRanges.some(({ id }, index) => id !== model.pages[index].goalId)) {
    throw new Error('Goal-book sheets do not follow the model page order')
  }
  return ranges
}

export const createGoalBookUnitRenderManifest = (
  model: GoalBookUnitChaptersModel,
  sheets: readonly GoalBookUnitSheetRange[],
  narrowedBlocks: GoalBookUnitRenderManifest['narrowedBlocks'],
  options: GoalBookUnitRenderOptions,
  pdfBytes: Buffer,
): GoalBookUnitRenderManifest => ({
  schemaVersion: 3,
  rendererVersion: GOAL_BOOK_UNIT_RENDERER_VERSION,
  bookId: model.book.id,
  bookEdition: GOAL_BOOK_UNIT_CHAPTERS_EDITION,
  publicationMode: model.book.publicationMode,
  atlasBaseUrl: model.book.atlasBaseUrl,
  feedbackBaseUrl: new URL(options.feedbackBaseUrl).toString(),
  modelDigest: model.digest,
  format: 'pdf',
  goalPageCount: model.pages.length,
  frontMatterPageCount: goalBookUnitFrontMatterPageCount(model),
  physicalPageCount: goalBookUnitFrontMatterPageCount(model) + sheets.reduce((sum, { physicalPageCount }) => sum + physicalPageCount, 0),
  continuedGoalPageCount: sheets.filter(({ kind, physicalPageCount }) => kind === 'goal' && physicalPageCount > 1).length,
  chapters: model.chapters.map(({ chapterId, unitId, label, parentChapterId, order, treeOrder, goalIds, pageNumbers }) => ({
    chapterId, unitId, label, parentChapterId, order, treeOrder, goalIds: [...goalIds], pageNumbers: [...pageNumbers],
  })),
  pages: model.pages.map(({ pageNumber, goalId, anchor, chapterIds, goalFingerprint, pageFingerprint }) => ({
    pageNumber, goalId, anchor, chapterIds: [...chapterIds], goalFingerprint, pageFingerprint,
  })),
  sheets: sheets.map((sheet) => ({ ...sheet })),
  narrowedBlocks: narrowedBlocks.map((block) => ({ ...block })),
  thirdPartyNotices: goalBookUnitThirdPartyNotices(model),
  assets: [...options.visualizations.values()].sort((left, right) => left.publicPath.localeCompare(right.publicPath, 'en'))
    .map(({ publicPath, contentType, sha256, body }) => ({ publicPath, contentType, sha256, bytes: body.length })),
  artifactSizeLimitBytes: GOAL_BOOK_UNIT_ARTIFACT_SIZE_LIMIT_BYTES,
  artifactSha256: `sha256:${createHash('sha256').update(pdfBytes).digest('hex')}`,
})

/** Renders the PDF, installs the plain-text outline, checks the artifact and returns its manifest. */
export const writeGoalBookUnitPdf = async (
  model: GoalBookUnitChaptersModel,
  outputPath: string,
  options: GoalBookUnitRenderOptions,
): Promise<GoalBookUnitRenderManifest> => {
  if (!outputPath.toLowerCase().endsWith('.pdf')) throw new Error(`Goal-book PDF output path must end in .pdf: ${outputPath}`)
  const html = renderGoalBookUnitHtml(model, options)
  await mkdir(dirname(outputPath), { recursive: true })
  const temporaryDirectory = await mkdtemp(join(dirname(outputPath), '.goal-book-pdf-'))
  const temporaryOutput = join(temporaryDirectory, basename(outputPath))
  let browser: Browser | null = null
  try {
    browser = await launchUnitBrowser(options)
    const { page, layout } = await openPaginatedPage(browser, model, html, options)
    let sheets: GoalBookUnitSheetRange[]
    const narrowedBlocks = layout.narrowedBlocks
    try {
      sheets = sheetRanges(model, layout)
      await page.pdf({ path: temporaryOutput, format: 'A4', landscape: false, printBackground: true,
        preferCSSPageSize: true, tagged: true, outline: false })
    } finally {
      await page.close()
    }
    const pdfBytes = injectGoalBookPdfOutline(await readFile(temporaryOutput), outlineModel(model))
    if (pdfBytes.length > GOAL_BOOK_UNIT_ARTIFACT_SIZE_LIMIT_BYTES) {
      throw new Error(`Goal-book PDF is ${pdfBytes.length} bytes; exceeds ${GOAL_BOOK_UNIT_ARTIFACT_SIZE_LIMIT_BYTES}`)
    }
    await writeFile(temporaryOutput, pdfBytes)
    const manifest = createGoalBookUnitRenderManifest(model, sheets, narrowedBlocks, options, pdfBytes)
    await inspectGoalBookUnitPdfArtifact(temporaryOutput, model, manifest, options.feedbackBaseUrl)
    await rename(temporaryOutput, outputPath)
    return manifest
  } finally {
    try {
      await browser?.close()
    } finally {
      await rm(temporaryDirectory, { recursive: true, force: true })
    }
  }
}

/**
 * The narrowing of displayed formulas and tables that the layout applies to this model, measured
 * afresh in the browser without paginating; the publication gate compares it with the manifest.
 */
export const measureGoalBookUnitNarrowing = async (
  model: GoalBookUnitChaptersModel,
  options: GoalBookUnitRenderOptions,
): Promise<GoalBookUnitRenderManifest['narrowedBlocks']> => {
  const browser = await launchUnitBrowser(options)
  try {
    const { page, layout } = await openPaginatedPage(browser, model, renderGoalBookUnitHtml(model, options), options, false)
    await page.close()
    return layout.narrowedBlocks
  } finally {
    await browser.close()
  }
}

/** Screenshots of chosen sheets, for review (not part of a publication). */
export const screenshotGoalBookUnitSheets = async (
  model: GoalBookUnitChaptersModel,
  options: GoalBookUnitRenderOptions,
  shots: ReadonlyArray<{ physicalPage: number; path: string }>,
) => {
  const browser = await launchUnitBrowser(options)
  try {
    const { page } = await openPaginatedPage(browser, model, renderGoalBookUnitHtml(model, options), options)
    try {
      for (const shot of shots) {
        await page.locator('.front-matter-page, .unit-sheet').nth(shot.physicalPage - 1).screenshot({ path: shot.path })
      }
    } finally {
      await page.close()
    }
  } finally {
    await browser.close()
  }
}

/** Checks a rendered PDF against its model and manifest: pages, destinations, links and outline. */
export const inspectGoalBookUnitPdfArtifact = async (
  pdfPath: string,
  model: GoalBookUnitChaptersModel,
  manifest: Pick<GoalBookUnitRenderManifest, 'sheets' | 'physicalPageCount' | 'frontMatterPageCount'>,
  feedbackBaseUrl: string,
) => {
  let info: string
  let destinations: string
  let linkXml: string
  let structure: string
  try {
    info = (await execFileAsync('pdfinfo', [pdfPath], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })).stdout
    destinations = (await execFileAsync('pdfinfo', ['-dests', pdfPath], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })).stdout
    linkXml = (await execFileAsync('pdftohtml', ['-xml', '-i', '-q', '-stdout', pdfPath], { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 })).stdout
    structure = (await execFileAsync('pdfinfo', ['-struct', pdfPath], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })).stdout
  } catch (error) {
    throw new Error(`Goal-book PDF validation requires working pdfinfo and pdftohtml commands: ${error instanceof Error ? error.message : String(error)}`)
  }
  const pageCount = Number(/^Pages:\s+(\d+)\s*$/mu.exec(info)?.[1])
  if (pageCount !== manifest.physicalPageCount) {
    throw new Error(`Goal-book PDF contains ${pageCount} physical pages; expected ${manifest.physicalPageCount}`)
  }
  const size = /^Page size:\s+([\d.]+) x ([\d.]+) pts/mu.exec(info)
  if (!size || Math.abs(Number(size[1]) - 595.28) > 2 || Math.abs(Number(size[2]) - 841.89) > 2) {
    throw new Error('Goal-book PDF page size is not A4 portrait')
  }
  const firstPageOf = new Map(manifest.sheets.map(({ anchor, firstPhysicalPage }) => [anchor, firstPhysicalPage]))
  const destinationPage = new Map<string, number>()
  for (const match of destinations.matchAll(/^\s*(\d+)\s+\[[^\]]+\]\s+"([^"]+)"\s*$/gmu)) destinationPage.set(match[2], Number(match[1]))
  const wrong = [['book-cover', 1] as const, ['contents', GOAL_BOOK_COVER_PAGE_COUNT + 1] as const, ...firstPageOf]
    .filter(([anchor, page]) => destinationPage.get(anchor) !== page)
    .map(([anchor, page]) => `${anchor} expected page ${page}, got ${destinationPage.get(anchor) ?? 'missing'}`)
  if (wrong.length) throw new Error(`Goal-book PDF has missing or wrong named destinations: ${wrong.join('; ')}`)

  const xmlByPage = new Map<number, string>()
  for (const match of linkXml.matchAll(/<page number="(\d+)"[^>]*>[\s\S]*?<\/page>/gu)) xmlByPage.set(Number(match[1]), match[0])
  const sheetXml = (anchor: string) => {
    const sheet = manifest.sheets.find((candidate) => candidate.anchor === anchor)!
    return Array.from({ length: sheet.physicalPageCount }, (_, index) => xmlByPage.get(sheet.firstPhysicalPage + index) ?? '').join('\n')
  }
  const href = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  const linksTo = (xml: string, page: number) => new RegExp(`href="[^"]+\\.html#${page}"`, 'u').test(xml)
  const missing: string[] = []
  for (const page of model.pages) {
    const xml = sheetXml(page.anchor)
    const internal = [...page.requires, ...page.reverseRequires, ...page.assessment?.coveredGoals ?? []]
    for (const reference of internal) {
      if (!linksTo(xml, firstPageOf.get(reference.anchor!)!)) missing.push(`${page.goalId}->${reference.goalId}`)
    }
    const external = [...page.externalPrerequisites, ...page.externalReverseRequires]
      .flatMap(({ canonicalUrl }) => canonicalUrl ? [canonicalUrl] : [])
    const comic = page.comic ? [page.comic.url, page.comic.sheetUrl] : []
    for (const url of [...external, ...page.linkedMaterial.map(({ url: materialUrl }) => materialUrl), ...comic]) {
      if (!xml.includes(`href="${href(url)}"`)) missing.push(`${page.goalId}->${url}`)
    }
    if (!xml.includes(`href="${href(feedbackUrl(feedbackBaseUrl, model, page))}"`)) missing.push(`${page.goalId}->feedback`)
  }
  for (const chapter of model.chapters) {
    const anchor = chapterAnchor(chapter.chapterId)
    for (const { url } of chapter.introduction.practiceMaterial) {
      if (!sheetXml(anchor).includes(`href="${href(url)}"`)) missing.push(`${chapter.chapterId}->${url}`)
    }
    if (!linksTo(xmlByPage.get(GOAL_BOOK_COVER_PAGE_COUNT + 1 + Math.floor(model.chapters.indexOf(chapter) / GOAL_BOOK_TOC_ENTRIES_PER_PAGE)) ?? '', firstPageOf.get(anchor)!)) {
      missing.push(`contents->${chapter.chapterId}`)
    }
  }
  if (!linksTo(xmlByPage.get(1) ?? '', GOAL_BOOK_COVER_PAGE_COUNT + 1)) missing.push('cover->contents')
  if (missing.length) throw new Error(`Goal-book PDF is missing link annotations: ${missing.slice(0, 20).join(', ')}${missing.length > 20 ? ` (+${missing.length - 20})` : ''}`)
  if (!/^\s*H1\b/mu.test(structure) || !/^\s*H2\b/mu.test(structure)) throw new Error('Goal-book PDF is missing its tagged heading structure')
  const { outlineTitles } = inspectGoalBookPdfOutline(await readFile(pdfPath), outlineModel(model))
  return { pageCount, outlineTitles, linkXml }
}
