import { createHash } from 'node:crypto'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser, type Page } from 'playwright'
import tailwindcss from '@tailwindcss/vite'
import { startViteTestServer } from './viteTestServer'
import type { GoalBookOriginalSourcesPayload } from '../src/utils/goalBookOriginalSources'
import { parseGoalBookRuntimeModel } from '../src/utils/goalBookRuntime'
import { buildGoalBookUnitChaptersModel } from './goalBookModel'
import { addFormulaMaterialTitles, UNIT_FIXTURE_FIGURE, UNIT_FIXTURE_FIGURE_URL, unitChaptersFixtureInput } from './testGoalBookUnitChaptersModel'

const FIRST_GOAL_ID = '11111111-1111-4111-8111-111111111111'
const SECOND_GOAL_ID = '22222222-2222-4222-8222-222222222222'
const THIRD_GOAL_ID = '33333333-3333-4333-8333-333333333333'
const INDEX_PATH = '/lernzielbuch/index.json'
const MODEL_PATH = '/lernzielbuch/de-gym-mathematik-bundesweit.book-model.json'
const PDF_PATH = '/lernzielbuch/de-gym-mathematik-bundesweit.pdf'
const PHYSICS_MODEL_PATH = '/lernzielbuch/de-gym-physik-bundesweit.book-model.json'
const PHYSICS_PDF_PATH = '/lernzielbuch/de-gym-physik-bundesweit.pdf'
const ECONOMICS_BOOK_ID = 'de-gym-wirtschaftswissenschaften-bundesweit'
const ECONOMICS_MODEL_PATH = `/lernzielbuch/${ECONOMICS_BOOK_ID}.book-model.json`
const ECONOMICS_PDF_PATH = `/lernzielbuch/${ECONOMICS_BOOK_ID}.pdf`
const SOURCES_PATH = '/lernzielbuch/de-gym-mathematik-bundesweit.original-sources.json'
const PHYSICS_SOURCES_PATH = '/lernzielbuch/de-gym-physik-bundesweit.original-sources.json'
const MATHEMATICS_LANDSCAPE_ID = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
const PHYSICS_LANDSCAPE_ID = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
const ECONOMICS_LANDSCAPE_ID = '605bdaf6-32d5-56fd-8d92-5a80c2fd2901'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const appRoot = fileURLToPath(new URL('../', import.meta.url))
const rawModelFixture = await readFile(
  fileURLToPath(new URL('./fixtures/goalBookUi.model.json', import.meta.url)),
  'utf8',
)
const singleBookIndexFixture = await readFile(
  fileURLToPath(new URL('./fixtures/goalBookUi.index.json', import.meta.url)),
  'utf8',
)

const stableJson = (value: unknown): string => {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`
  if (value && typeof value === 'object') {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0)
      .map(([key, nested]) => `${JSON.stringify(key)}:${stableJson(nested)}`)
      .join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

const stableDigest = (value: unknown): string => (
  `sha256:${createHash('sha256').update(stableJson(value)).digest('hex')}`
)

const personalizedView = ({
  viewId,
  scope,
  targetGoalIds,
  chapterLabel,
}: {
  viewId: string
  scope: Record<string, string>
  targetGoalIds: string[]
  chapterLabel: string
}) => ({
  viewId,
  landscapeId: MATHEMATICS_LANDSCAPE_ID,
  scope,
  rootNodes: [{
    kind: 'structure',
    id: `${viewId}-root`,
    label: 'Mathematik',
    children: [{
      kind: 'structure',
      id: `${viewId}-chapter`,
      label: chapterLabel,
      children: targetGoalIds.map((goalId) => ({ kind: 'goalEntry', goalId })),
    }],
  }],
})

const matchedViews = {
  heSekIG8: personalizedView({
    viewId: 'goal-book-test-he-seki-g8',
    scope: {
      schoolForm: 'Gymnasium',
      jurisdiction: 'DE-HE',
      stage: 'SekI',
      durationModel: 'G8',
    },
    targetGoalIds: [FIRST_GOAL_ID],
    chapterLabel: 'Hessischer Zahlenpfad',
  }),
  bySekIG9: personalizedView({
    viewId: 'goal-book-test-by-seki',
    // The server may select this reviewed duration-neutral authored view for
    // the uniquely inferred G9 learner request.
    scope: {
      schoolForm: 'Gymnasium',
      jurisdiction: 'DE-BY',
      stage: 'SekI',
    },
    targetGoalIds: [SECOND_GOAL_ID, FIRST_GOAL_ID],
    chapterLabel: 'Bayerischer Zahlenpfad',
  }),
  bySekIIGk: personalizedView({
    viewId: 'goal-book-test-by-sekii-gk',
    scope: {
      schoolForm: 'Gymnasium',
      jurisdiction: 'DE-BY',
      stage: 'SekII',
      courseProfile: 'GK',
      durationModel: 'G9',
    },
    targetGoalIds: [THIRD_GOAL_ID],
    chapterLabel: 'Bayerische Oberstufe',
  }),
  heSekIIGk: personalizedView({
    viewId: 'goal-book-test-he-sekii-gk-bound-error',
    scope: {
      schoolForm: 'Gymnasium',
      jurisdiction: 'DE-HE',
      stage: 'SekII',
      courseProfile: 'GK',
    },
    targetGoalIds: [FIRST_GOAL_ID],
    chapterLabel: 'Gebundene hessische Oberstufe GK',
  }),
  heSekIILk: personalizedView({
    viewId: 'goal-book-test-he-sekii-lk-bound-no-match',
    scope: {
      schoolForm: 'Gymnasium',
      jurisdiction: 'DE-HE',
      stage: 'SekII',
      courseProfile: 'LK',
    },
    targetGoalIds: [SECOND_GOAL_ID],
    chapterLabel: 'Gebundene hessische Oberstufe LK',
  }),
}

const mathModel = JSON.parse(rawModelFixture) as Record<string, unknown>
mathModel.schemaVersion = '1.1.0'
const mathSource = mathModel.source as Record<string, unknown>
mathSource.compositionViewSources = Object.values(matchedViews).map((view) => ({
  path: `curricula/DE/Gymnasium/composition-views/mathematik/${view.viewId}.view.json`,
  viewId: view.viewId,
  scope: view.scope,
  digest: stableDigest(view),
    projectionFingerprint: stableDigest({
      viewId: view.viewId,
      scope: view.scope,
      curricularAtomicGoalIds: view.rootNodes[0].children[0].children
        .map(({ goalId }) => goalId)
        .sort(),
    }),
}))
mathModel.navigation = {
  schemaVersion: '1.0.0',
  canonicalProjectionSource: {
    path: 'app/scripts/config/goal-books/navigation/goal-book-ui.view.json',
    viewId: 'goal-book-ui-canonical',
    title: 'Kanonische Testgliederung',
    scope: { schoolForm: 'Gymnasium' },
    digest: `sha256:${'7'.repeat(64)}`,
    projectionFingerprint: `sha256:${'8'.repeat(64)}`,
  },
  goalGraph: {
    schemaVersion: '1.0.0',
    landscapeId: MATHEMATICS_LANDSCAPE_ID,
    title: 'Mathematik',
    goals: [{
      id: 'mathematik',
      title: 'Mathematik',
      contains: ['algebra', 'geometrie'],
      type: 'cluster',
      semanticKind: 'curricularArea',
    }, {
      id: 'algebra',
      title: 'Algebra',
      contains: [FIRST_GOAL_ID, SECOND_GOAL_ID],
      type: 'cluster',
      semanticKind: 'curricularArea',
    }, {
      id: 'geometrie',
      title: 'Geometrie',
      contains: [THIRD_GOAL_ID],
      type: 'cluster',
      semanticKind: 'curricularArea',
    }, ...[
      [FIRST_GOAL_ID, 'Natürliche Zahlen vergleichen'],
      [SECOND_GOAL_ID, 'Brüche addieren und begründen'],
      [THIRD_GOAL_ID, 'Flächeninhalte berechnen'],
    ].map(([id, title]) => ({
      id,
      title,
      contains: [],
      type: 'atomic',
      semanticKind: 'curricularAtomic',
    }))],
    digest: `sha256:${'6'.repeat(64)}`,
  },
}
const mathChapters = mathModel.chapters as Array<Record<string, unknown>>
mathChapters.forEach((chapter, index) => { chapter.order = index })
mathChapters[0].treeOrder = 0
mathChapters[1].treeOrder = 1
mathChapters[2].treeOrder = 4
const mathPages = mathModel.pages as Array<Record<string, unknown>>
mathPages.forEach((goalPage, index) => { goalPage.navigationOrder = index })
mathPages[0].treeOrder = 2
mathPages[1].treeOrder = 3
mathPages[2].treeOrder = 5
const modelFixture = `${JSON.stringify(mathModel, null, 2)}\n`

const physicsModel = JSON.parse(
  modelFixture.replaceAll(MATHEMATICS_LANDSCAPE_ID, PHYSICS_LANDSCAPE_ID),
) as Record<string, unknown>
const physicsBook = physicsModel.book as Record<string, unknown>
physicsBook.id = 'de-gym-physik-bundesweit'
physicsBook.title = 'Lernzielbuch Physik – bundesweiter Atlas'
const physicsSource = physicsModel.source as Record<string, unknown>
physicsSource.externalLandscapes = [{
  path: 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json',
  landscapeId: MATHEMATICS_LANDSCAPE_ID,
  digest: `sha256:${'9'.repeat(64)}`,
}]
const physicsPages = physicsModel.pages as Array<Record<string, unknown>>
const externalPrerequisites = physicsPages[2].externalPrerequisites as Array<Record<string, unknown>>
externalPrerequisites[0].landscapeId = MATHEMATICS_LANDSCAPE_ID
externalPrerequisites[0].canonicalUrl =
  `https://skillpilot.com/lernzielbuch?landscape=${MATHEMATICS_LANDSCAPE_ID}&edition=curricular-atomic-v1#goal-external-measurement-goal`
const physicsFixture = `${JSON.stringify(physicsModel, null, 2)}\n`
const physicsFixtureSha256 = `sha256:${createHash('sha256').update(physicsFixture).digest('hex')}`
const additionalSubjectFixtures = [
  ['de-gym-chemie-bundesweit', 'Chemie', 'Chemistry', 'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0'],
  ['de-gym-biologie-bundesweit', 'Biologie', 'Biology', '08a43a1b-d97e-522c-9dfa-c950a493364e'],
].map(([bookId, label, labelEn, landscapeId]) => {
  const fixture = JSON.parse(physicsFixture.replaceAll(PHYSICS_LANDSCAPE_ID, landscapeId))
  fixture.book.id = bookId
  fixture.book.title = `Lernzielbuch ${label} – Gymnasium bundesweit`
  fixture.book.scope = { schoolForm: 'Gymnasium' }
  fixture.navigation.canonicalProjectionSource.scope = {
    jurisdiction: 'DE', schoolForm: 'Gymnasium', stage: 'CrossStage',
  }
  const body = `${JSON.stringify(fixture, null, 2)}\n`
  return { bookId, label, labelEn, title: fixture.book.title, body, digest: fixture.digest,
    sha256: `sha256:${createHash('sha256').update(body).digest('hex')}` }
})

// Synthetic browser-contract pages, separate from the real current-ID build
// test. Economics uses its canonical review navigation, without borrowing the
// atlas scopes or source coverage of the Mathematics/Chemistry/Biology fixtures.
const economicsModel = JSON.parse(modelFixture.replaceAll(
  MATHEMATICS_LANDSCAPE_ID, ECONOMICS_LANDSCAPE_ID,
).replaceAll('"mathematik"', '"economics-ui-root"')
  .replaceAll('"algebra"', '"economics-ui-company"')
  .replaceAll('"geometrie"', '"economics-ui-models"'))
economicsModel.book.id = ECONOMICS_BOOK_ID
economicsModel.book.title = 'Lernzielbuch Wirtschaftswissenschaften – Gymnasium Deutschland (Review-Ausgabe)'
economicsModel.book.viewId = 'de-gym-economics-current-canonical'
economicsModel.book.scope = { schoolForm: 'Gymnasium', stage: 'CrossStage' }
economicsModel.source = {
  compositionViewPath: 'app/scripts/config/goal-books/navigation/de-gym-economics-current-canonical.view.json',
  compositionViewDigest: economicsModel.navigation.canonicalProjectionSource.digest,
}
economicsModel.navigation.canonicalProjectionSource = {
  ...economicsModel.navigation.canonicalProjectionSource,
  path: economicsModel.source.compositionViewPath,
  viewId: 'de-gym-economics-current-canonical',
  title: 'Kanonische Gliederung Wirtschaftswissenschaften – Gymnasium Deutschland',
  scope: { schoolForm: 'Gymnasium', stage: 'CrossStage' },
}
const economicsTitles = new Map([
  ['economics-ui-root', 'Wirtschaftswissenschaften'],
  ['economics-ui-company', 'Unternehmen'],
  ['economics-ui-models', 'Modelle'],
  [FIRST_GOAL_ID, 'Gewinn als Differenz von Erlös und Kosten deuten'],
  [SECOND_GOAL_ID, 'Opportunitätskosten einer Entscheidung erläutern'],
  [THIRD_GOAL_ID, 'Wirtschaftliche Modelle auf Annahmen prüfen'],
])
economicsModel.navigation.goalGraph.title = 'Wirtschaftswissenschaften'
for (const goal of economicsModel.navigation.goalGraph.goals) {
  goal.title = economicsTitles.get(goal.id)
}
for (const chapter of economicsModel.chapters) {
  chapter.label = economicsTitles.get(chapter.chapterId)
}
for (const goalPage of economicsModel.pages) {
  goalPage.title = economicsTitles.get(goalPage.goalId)
  goalPage.description = `Die lernende Person kann ${String(goalPage.title).toLocaleLowerCase('de-DE')}.`
  goalPage.breadcrumbs = goalPage.chapterIds.map((chapterId: string) => economicsTitles.get(chapterId))
  for (const relation of [...goalPage.requires, ...goalPage.reverseRequires]) {
    relation.title = economicsTitles.get(relation.goalId)
  }
  goalPage.externalPrerequisites = []
  goalPage.externalReverseRequires = []
  delete goalPage.applicability
  goalPage.visualization = null
  goalPage.evidenceReview = {
    reviewId: `synthetic-economics-ui-${goalPage.goalId}`,
    status: 'needs_human_review',
    reviewInputFingerprint: `sha256:${'4'.repeat(64)}`,
    profileFingerprint: `sha256:${'5'.repeat(64)}`,
    evidenceLevel: 'E1',
    maximumClaimScope: 'G1',
  }
}
economicsModel.digest = stableDigest({
  book: economicsModel.book, navigation: economicsModel.navigation, pages: economicsModel.pages,
})
const economicsFixture = `${JSON.stringify(economicsModel, null, 2)}\n`
const economicsFixtureSha256 = `sha256:${createHash('sha256').update(economicsFixture).digest('hex')}`
assert(parseGoalBookRuntimeModel(economicsModel).book.landscapeId === ECONOMICS_LANDSCAPE_ID,
  'the synthetic canonical Economics fixture must satisfy the actual browser model contract')
const sourcesFixture: GoalBookOriginalSourcesPayload = {
  schemaVersion: '1.0.0', bookId: 'de-gym-mathematik-bundesweit', bookDigest: String(mathModel.digest),
  documents: [
    { id: 'he-g8', title: 'Originalquelle Hessen G8', url: 'https://education.example/he-g8.pdf' },
    { id: 'he-topic', title: 'Hessischer Themenbereich', url: 'https://education.example/he-topic.pdf' },
    { id: 'he-context', title: 'Hessischer Quellenkontext', url: 'https://education.example/he-context' },
  ],
  evidence: [
    { id: 'direct', documentId: 'he-g8', sourceRef: 'Abschnitt 2.1: Zahlen vergleichen', kind: 'direct', scopeMatch: 'exact',
      mappedTargetGoalId: FIRST_GOAL_ID, sourceGoalId: 'source-direct', unspecifiedDimensions: [],
      sourceScope: { jurisdiction: 'DE-HE', stage: ['SekI'], durationModel: ['G8'], courseProfile: [] } },
    { id: 'topic', documentId: 'he-topic', sourceRef: 'Themenbereich Zahlen', kind: 'inherited', scopeMatch: 'exact',
      mappedTargetGoalId: 'algebra', sourceGoalId: 'source-topic', unspecifiedDimensions: [],
      sourceScope: { jurisdiction: 'DE-HE', stage: ['SekI'], durationModel: ['G8'], courseProfile: [] } },
    { id: 'context', documentId: 'he-context', sourceRef: 'Allgemeine Zahlbereichsanforderungen', kind: 'direct', scopeMatch: 'source-context',
      mappedTargetGoalId: FIRST_GOAL_ID, sourceGoalId: 'source-context', unspecifiedDimensions: ['durationModel'],
      sourceScope: { jurisdiction: 'DE-HE', stage: ['SekI'], durationModel: [], courseProfile: [] } },
  ],
  goals: Object.fromEntries(mathPages.map((goalPage) => {
    const goalId = String(goalPage.goalId)
    const applicability = goalPage.applicability as Array<{
      jurisdiction: string
      scopes: Array<{ stage: 'SekI' | 'SekII'; durationModel: 'G8' | 'G9' | null; courseProfile: 'GK' | 'LK' | null }>
    }>
    return [goalId, applicability.flatMap(({ jurisdiction, scopes }) => scopes.map((scope) => ({
      jurisdiction, ...scope,
      evidenceIds: goalId === FIRST_GOAL_ID && scope.stage === 'SekI'
        ? scope.durationModel === 'G8' ? ['direct', 'topic'] : ['context']
        : [],
    })))]
  })),
}
// The course book (edition unit-chapters-v1, English): chapters from declared units, Markdown, TeX labels.
const COURSE_BOOK_ID = 'us-linear-algebra-mit-1806-aligned'
const COURSE_LANDSCAPE_ID = '3bdc6a37-9468-50ab-aee4-0a6180db477b'
const COURSE_SOLUTION = 'The secret solution: x = 7.'
const courseInput = unitChaptersFixtureInput()
const courseLandscape = courseInput.landscape as { landscapeId: string; title: string; programUnits: Array<Record<string, unknown>>;
  goals: Array<Record<string, unknown>> }
addFormulaMaterialTitles(courseLandscape.goals)
courseLandscape.landscapeId = COURSE_LANDSCAPE_ID
courseLandscape.title = 'Linear Algebra · aligned with MIT 18.06 (MIT OpenCourseWare)'
courseLandscape.programUnits.find(({ id }) => id === 'u1')!.labelEn = 'Solving $A\\mathbf{x} = \\mathbf{0}$'
courseLandscape.goals.find(({ id }) => id === 'a-1')!.description = 'The learner can do a-1:\n\n1. read the row picture,\n2. solve by elimination.\n\n$$\nA = LU\n$$'
;(courseInput.goalVisualizationQa as { records: Array<Record<string, unknown>> }).records
  .forEach((record) => { record.landscapeId = COURSE_LANDSCAPE_ID })
courseInput.config = { ...courseInput.config, bookId: COURSE_BOOK_ID, title: courseLandscape.title }
const courseModel = buildGoalBookUnitChaptersModel(courseInput)
const courseFixture = `${JSON.stringify(courseModel, null, 2)}\n`
const courseFixtureSha256 = `sha256:${createHash('sha256').update(courseFixture).digest('hex')}`
// The German edition of the course, listed since its locale is German: German words, English MIT lectures.
const GERMAN_COURSE_BOOK_ID = 'us-linear-algebra-mit-1806-aligned-de'
const germanCourseInput = structuredClone(courseInput)
for (const goal of (germanCourseInput.landscape as { goals: Array<{ resourceLinks?: Array<Record<string, unknown>> }> }).goals) {
  for (const link of goal.resourceLinks ?? []) if (link.provider === 'MIT OpenCourseWare') link.lang = 'en'
}
germanCourseInput.config = { ...germanCourseInput.config, bookId: GERMAN_COURSE_BOOK_ID,
  title: 'Lineare Algebra · angelehnt an MIT 18.06 (MIT OpenCourseWare)', language: 'de' }
const germanCourseModel = buildGoalBookUnitChaptersModel(germanCourseInput)
const germanCourseFixture = `${JSON.stringify(germanCourseModel, null, 2)}\n`
const germanCourseFixtureSha256 = `sha256:${createHash('sha256').update(germanCourseFixture).digest('hex')}`

const index = JSON.parse(singleBookIndexFixture) as {
  schemaVersion: 1
  books: Array<Record<string, unknown>>
}
const mathFixtureSha256 = `sha256:${createHash('sha256').update(modelFixture).digest('hex')}`
const mathIndexModel = index.books[0].model as Record<string, unknown>
mathIndexModel.sha256 = mathFixtureSha256
index.books.push({
  bookId: 'de-gym-physik-bundesweit',
  title: physicsBook.title,
  locale: 'de-DE',
  publicationMode: 'review',
  pageCount: 3,
  model: {
    url: PHYSICS_MODEL_PATH,
    sha256: physicsFixtureSha256,
    modelDigest: physicsModel.digest,
  },
  pdf: {
    url: PHYSICS_PDF_PATH,
    sha256: `sha256:${'e'.repeat(64)}`,
    renderManifestUrl: `${PHYSICS_PDF_PATH}.render-manifest.json`,
    renderManifestSha256: `sha256:${'f'.repeat(64)}`,
  },
})
additionalSubjectFixtures.forEach(({ bookId, title, sha256, digest }) => index.books.push({
  bookId, title, locale: 'de-DE', publicationMode: 'review', pageCount: 3,
  model: { url: `/lernzielbuch/${bookId}.book-model.json`, sha256, modelDigest: digest },
  pdf: { url: `/lernzielbuch/${bookId}.pdf`, sha256: `sha256:${'e'.repeat(64)}`,
    renderManifestUrl: `/lernzielbuch/${bookId}.pdf.render-manifest.json`,
    renderManifestSha256: `sha256:${'f'.repeat(64)}` },
}))
index.books.push({
  bookId: ECONOMICS_BOOK_ID,
  title: economicsModel.book.title,
  locale: 'de-DE',
  publicationMode: 'review',
  pageCount: 3,
  model: { url: ECONOMICS_MODEL_PATH, sha256: economicsFixtureSha256, modelDigest: economicsModel.digest },
  pdf: { url: ECONOMICS_PDF_PATH, sha256: `sha256:${'e'.repeat(64)}`,
    renderManifestUrl: `${ECONOMICS_PDF_PATH}.render-manifest.json`,
    renderManifestSha256: `sha256:${'f'.repeat(64)}` },
})
index.books.push({
  bookId: COURSE_BOOK_ID,
  title: courseModel.book.title,
  locale: 'en-US',
  publicationMode: 'review',
  pageCount: courseModel.pages.length,
  model: { url: `/lernzielbuch/${COURSE_BOOK_ID}.book-model.json`, sha256: courseFixtureSha256, modelDigest: courseModel.digest },
  pdf: { url: `/lernzielbuch/${COURSE_BOOK_ID}.pdf`, sha256: `sha256:${'e'.repeat(64)}`,
    renderManifestUrl: `/lernzielbuch/${COURSE_BOOK_ID}.pdf.render-manifest.json`,
    renderManifestSha256: `sha256:${'f'.repeat(64)}` },
})
index.books.push({
  bookId: GERMAN_COURSE_BOOK_ID,
  title: germanCourseModel.book.title,
  locale: 'de-DE',
  publicationMode: 'review',
  pageCount: germanCourseModel.pages.length,
  model: { url: `/lernzielbuch/${GERMAN_COURSE_BOOK_ID}.book-model.json`, sha256: germanCourseFixtureSha256, modelDigest: germanCourseModel.digest },
  pdf: { url: `/lernzielbuch/${GERMAN_COURSE_BOOK_ID}.pdf`, sha256: `sha256:${'e'.repeat(64)}`,
    renderManifestUrl: `/lernzielbuch/${GERMAN_COURSE_BOOK_ID}.pdf.render-manifest.json`,
    renderManifestSha256: `sha256:${'f'.repeat(64)}` },
})
for (const [bookId, locale] of [['planck-radiation-law-de', 'de-DE'], ['planck-radiation-law', 'en-US']]) {
  const entry = structuredClone(index.books.at(-1)!)
  const path = `/lernzielbuch/${bookId}`
  index.books.push({ ...entry, bookId, locale, title: 'Planck',
    model: { ...entry.model, url: path + '.book-model.json' },
    pdf: { ...entry.pdf, url: path + '.pdf', renderManifestUrl: path + '.pdf.render-manifest.json' } })
}
const indexFixture = JSON.stringify(index)
const server = await startViteTestServer(
  appRoot,
  'scripts/fixtures/goalBookUi.html',
  { plugins: tailwindcss() },
)

let browser: Browser | null = null

const assertNoHorizontalOverflow = async (page: Page, width: number) => {
  await page.setViewportSize({ width, height: 900 })
  await page.waitForFunction(() => {
    const shell = document.querySelector('[data-testid="goal-book-shell"]')
    return shell !== null && Number.parseFloat(getComputedStyle(shell).minHeight) > 0
  })
  await page.waitForTimeout(50)
  const dimensions = await page.evaluate(() => ({
    bodyClientWidth: document.body.clientWidth,
    bodyScrollWidth: document.body.scrollWidth,
    documentClientWidth: document.documentElement.clientWidth,
    documentScrollWidth: document.documentElement.scrollWidth,
  }))
  const overflowSources = dimensions.documentScrollWidth > dimensions.documentClientWidth
    ? await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('body *')]
      .map((element) => {
        const rect = element.getBoundingClientRect()
        return {
          element: `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}.${element.className}`,
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth,
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
        }
      })
      .filter(({ right, scrollWidth, clientWidth }) => (
        right > document.documentElement.clientWidth + 1 || scrollWidth > clientWidth + 1
      ))
      .sort((left, right) => Math.max(right.right, right.scrollWidth) - Math.max(left.right, left.scrollWidth))
      .slice(0, 8))
    : []
  assert(
    dimensions.documentScrollWidth <= dimensions.documentClientWidth
      && dimensions.bodyScrollWidth <= dimensions.bodyClientWidth,
    `${width}px layout has horizontal overflow: ${JSON.stringify({ dimensions, overflowSources })}`,
  )
}

try {
  browser = await chromium.launch({
    headless: true,
    args: [
      '--disable-background-networking',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--no-first-run',
      '--no-sandbox',
    ],
  })
  const context = await browser.newContext({
    locale: 'de-DE',
    viewport: { width: 1440, height: 900 },
  })
  await context.addInitScript(() => {
    localStorage.setItem('skillpilot_lang', 'de')
    localStorage.setItem('skillpilot_theme', 'light')
  })

  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  const browserErrors: string[] = []
  const requests: Array<{ method: string; pathname: string }> = []
  let indexRequests = 0
  let mathModelRequests = 0
  let physicsModelRequests = 0
  let economicsModelRequests = 0
  let delayNextMathModelResponse = false
  let imageRequests = 0
  let sourceRequests = 0
  let physicsSourceRequests = 0
  const additionalSourceRequests = new Map<string, number>()
  const compositionViewRequests: URL[] = []
  let qualityAvailable = true
  let directQualityRows = false
  let malformedQualityResponse = false
  const subjectMaturity = new Map([
    [MATHEMATICS_LANDSCAPE_ID, 'M7'],
    [PHYSICS_LANDSCAPE_ID, 'M6'],
    ['c436b994-8f44-5134-b9f8-0c9f5d6a5ba0', 'M5'],
    ['08a43a1b-d97e-522c-9dfa-c950a493364e', 'M4'],
    // Distinct synthetic API status verifies binding, not actual Economics maturity.
    [ECONOMICS_LANDSCAPE_ID, 'M2'],
  ])

  page.on('pageerror', (error) => browserErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') browserErrors.push(message.text())
  })
  page.on('request', (request) => {
    const url = new URL(request.url())
    requests.push({ method: request.method(), pathname: url.pathname })
  })

  await page.route('**/api/ui/curricula', (route) => malformedQualityResponse
    ? route.fulfill({ contentType: 'application/json', body: '{invalid-json' })
    : route.fulfill({ json: {
      curricula: directQualityRows
        ? [...subjectMaturity].map(([curriculumId, qualityMaturity]) => ({ curriculumId, qualityMaturity }))
        : [{ curriculumId: 'gymnasium-overview', qualityMaturity: 'M1', subjectQuality:
          qualityAvailable ? [...subjectMaturity].map(([landscapeId, maturity]) => ({
            landscapeId, maturity, qualityStatus: 'machine_qa',
          })) : [],
        }],
    } }))

  await page.route(`**${INDEX_PATH}`, async (route) => {
    indexRequests += 1
    await route.fulfill({
      status: 200,
      contentType: 'application/json; charset=utf-8',
      body: indexFixture,
    })
  })
  await page.route(`**${MODEL_PATH}`, async (route) => {
    mathModelRequests += 1
    if (delayNextMathModelResponse) {
      delayNextMathModelResponse = false
      await new Promise((resolve) => setTimeout(resolve, 400))
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json; charset=utf-8',
      body: modelFixture,
    })
  })
  await page.route(`**${PHYSICS_MODEL_PATH}`, async (route) => {
    physicsModelRequests += 1
    await route.fulfill({
      status: 200,
      contentType: 'application/json; charset=utf-8',
      body: physicsFixture,
    })
  })
  await page.route(`**${ECONOMICS_MODEL_PATH}`, async (route) => {
    economicsModelRequests += 1
    await route.fulfill({ status: 200, contentType: 'application/json', body: economicsFixture })
  })
  for (const fixture of additionalSubjectFixtures) {
    await page.route(`**/lernzielbuch/${fixture.bookId}.book-model.json`, async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: fixture.body })
    })
    await page.route(`**/lernzielbuch/${fixture.bookId}.original-sources.json`, async (route) => {
      additionalSourceRequests.set(fixture.bookId, (additionalSourceRequests.get(fixture.bookId) ?? 0) + 1)
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
        ...sourcesFixture,
        bookId: fixture.bookId,
        bookDigest: fixture.digest,
        documents: sourcesFixture.documents.map((document) => ({
          ...document,
          title: `${fixture.label}: ${document.title}`,
          url: `https://education.example/${fixture.bookId}/${document.id}.pdf`,
        })),
      }) })
    })
  }
  await page.route(`**/lernzielbuch/${COURSE_BOOK_ID}.book-model.json`, async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: courseFixture })
  })
  await page.route(`**/lernzielbuch/${GERMAN_COURSE_BOOK_ID}.book-model.json`, async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: germanCourseFixture })
  })
  await page.route(`**/lernzielbuch/${COURSE_BOOK_ID}.original-sources.json`, async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      schemaVersion: '1.0.0', bookId: COURSE_BOOK_ID, bookDigest: courseModel.digest, documents: [], evidence: [],
      goals: Object.fromEntries(courseModel.pages.map(({ goalId }) => [goalId, []])),
    }) })
  })
  await page.route(`**${UNIT_FIXTURE_FIGURE_URL}`, async (route) => {
    await route.fulfill({ status: 200, contentType: 'image/svg+xml', body: UNIT_FIXTURE_FIGURE })
  })
  await page.route(`**${SOURCES_PATH}`, async (route) => {
    sourceRequests += 1
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(sourcesFixture) })
  })
  await page.route(`**${PHYSICS_SOURCES_PATH}`, async (route) => {
    physicsSourceRequests += 1
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      ...sourcesFixture, bookId: physicsBook.id, bookDigest: `sha256:${'0'.repeat(64)}`,
    }) })
  })
  await page.route('**/api/ui/composition-views/match?*', async (route) => {
    const url = new URL(route.request().url())
    compositionViewRequests.push(url)
    const scopeKey = [
      url.searchParams.get('jurisdiction'),
      url.searchParams.get('stage'),
      url.searchParams.get('durationModel'),
      url.searchParams.get('courseProfile'),
    ].join('|')
    const view = scopeKey === 'DE-HE|SekI|G8|'
      ? matchedViews.heSekIG8
      : scopeKey === 'DE-BY|SekI|G9|'
        ? matchedViews.bySekIG9
        : scopeKey === 'DE-BY|SekII|G9|GK'
          ? matchedViews.bySekIIGk
          : null
    if (scopeKey === 'DE-HE|SekII||GK') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json; charset=utf-8',
        body: '{invalid-json',
      })
      return
    }
    if (!view) {
      await route.fulfill({ status: 204, body: '' })
      return
    }
    if (scopeKey === 'DE-HE|SekI|G8|') {
      await new Promise((resolve) => setTimeout(resolve, 120))
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json; charset=utf-8',
      body: JSON.stringify(view),
    })
  })
  await page.route('**/assets/goal-visualizations/goal-book-ui-*.svg', async (route) => {
    imageRequests += 1
    const title = new URL(route.request().url()).pathname.split('/').at(-1) ?? 'visualization'
    await route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      body: `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="#e0f2fe"/><text x="20" y="50">${title}</text></svg>`,
    })
  })
  const fixtureUrl = `${server.baseUrl}/scripts/fixtures/goalBookUi.html`
  await page.goto(`${fixtureUrl}#goal-${SECOND_GOAL_ID}`)
  await page.getByRole('heading', { name: 'Brüche addieren und begründen' }).waitFor()
    .catch(async (error: unknown) => {
      throw new Error(
        `${error instanceof Error ? error.message : String(error)}\nBrowser errors:\n${browserErrors.join('\n')}\nIndex requests: ${indexRequests}; math model requests: ${mathModelRequests}; physics model requests: ${physicsModelRequests}\nPage text:\n${(await page.locator('body').innerText()).slice(0, 4_000)}`,
      )
    })

  // The license is stated at the resource itself, not only on the legal page.
  const license = page.getByTestId('goal-book-license')
  assert(await license.isVisible(), 'the goal book states its license on the page')
  const licenseLink = license.getByTestId('goal-book-license-link')
  assert(
    await licenseLink.getAttribute('rel') === 'license'
      && await licenseLink.getAttribute('href') === 'https://creativecommons.org/licenses/by/4.0/deed.de'
      && (await licenseLink.innerText()) === 'CC BY 4.0',
    'the license link is machine-readable and names CC BY 4.0',
  )
  assert(
    (await license.innerText()).includes('Offene Bildungsressource (OER)')
      && (await license.innerText()).includes('behalten ihre eigenen Bedingungen'),
    'the notice names the OER status and keeps third-party material apart',
  )
  const licenseImages = license.getByTestId('goal-book-license-images')
  assert(
    (await licenseImages.innerText()).includes('KI-generiert und von SkillPilot kuratiert. Das ist eine Herkunftsangabe')
      && await licenseImages.getByRole('link').getAttribute('href') === 'https://github.com/enpasos/skillpilot',
    'AI origin is stated as provenance and the editable data is linked',
  )
  const oerLogo = license.getByTestId('goal-book-license-oer-logo')
  assert(
    await oerLogo.getAttribute('href') === '/legal#oer-logo'
      && await oerLogo.locator('img').getAttribute('src') === '/assets/third-party/oer/global-oer-logo.png',
    'the third-party OER logo links to its own source and license credit',
  )
  const attribution = await license.getByTestId('goal-book-license-attribution').textContent() ?? ''
  assert(
    attribution.startsWith('SkillPilot — ') && attribution.includes('https://skillpilot.com/lernzielbuch')
      && attribution.endsWith('CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)'),
    `the suggested credit names title, edition, link and license: ${attribution}`,
  )

  const goalBookShell = page.getByTestId('goal-book-shell')
  const qualityStatus = page.getByTestId('goal-book-quality-status')
  await qualityStatus.locator('[data-maturity="M7"]').waitFor()
  assert((await qualityStatus.innerText()).includes('Maschinelle QS')
    && await qualityStatus.getByRole('link', { name: 'Details zur Curriculum-QS' }).getAttribute('href') === '/curricula'
    && !(await qualityStatus.innerText()).includes('menschlich'),
  'the book shows its exact canonical machine-QA maturity and the public details link, without inferring human acceptance')
  await mkdir('../tmp/goal-book-quality-status-ui', { recursive: true })
  for (const width of [1440, 360, 320]) {
    await assertNoHorizontalOverflow(page, width)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.screenshot({ path: `../tmp/goal-book-quality-status-ui/math-${width}.png` })
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  const shellClasses = (await goalBookShell.getAttribute('class'))?.split(/\s+/u) ?? []
  assert(
    shellClasses.includes('bg-slate-50')
      && shellClasses.includes('dark:bg-app-gradient')
      && !shellClasses.includes('bg-app-gradient'),
    'the learning-goal-book shell binds the light surface separately from the dark application gradient',
  )
  assert(
    await page.locator('html.light').count() === 1
      && await page.locator('meta[name="theme-color"]').getAttribute('content') === '#ffffff'
      && await page.evaluate(() => localStorage.getItem('skillpilot_theme')) === 'light',
    'the learning-goal-book fixture starts with the explicit light theme contract',
  )
  await page.getByLabel('Zum dunklen Modus wechseln').click()
  assert(
    await page.locator('html.dark').count() === 1
      && await page.locator('meta[name="theme-color"]').getAttribute('content') === '#343541'
      && await page.evaluate(() => localStorage.getItem('skillpilot_theme')) === 'dark',
    'the theme control switches the learning-goal-book view to dark mode',
  )
  await assertNoHorizontalOverflow(page, 375)
  await assertNoHorizontalOverflow(page, 1440)
  await page.getByLabel('Zum hellen Modus wechseln').click()
  assert(
    await page.locator('html.light').count() === 1
      && await page.locator('meta[name="theme-color"]').getAttribute('content') === '#ffffff'
      && await page.evaluate(() => localStorage.getItem('skillpilot_theme')) === 'light',
    'the theme control switches the learning-goal-book view back to light mode',
  )

  assert(
    indexRequests >= 1 && mathModelRequests >= 1 && physicsModelRequests === 0,
    'the read-only view loads its publication index and bound goal-book model',
  )
  assert(
    await page.getByTestId('goal-book-page').count() === 1,
    'the view renders exactly one selected learning-goal detail page',
  )
  assert(
    await page.getByTestId('goal-book-page').locator('img').count() === 1,
    'the selected detail renders exactly one visualization',
  )
  await page.getByTestId('goal-book-page').locator('img').waitFor()
  assert(
    imageRequests === 1,
    'the browser requests only the selected visualization instead of all book images',
  )
  assert(
    page.url().endsWith(`#goal-${SECOND_GOAL_ID}`),
    'a stable goal hash opens the requested learning goal directly',
  )

  const search = page.getByLabel('Lernziele durchsuchen')
  const applicabilityFilters = page.getByRole('group', { name: 'Curriculum filtern' })
  const jurisdictionFilter = applicabilityFilters.getByLabel('Bundesland')
  const stageFilter = applicabilityFilters.getByLabel('Stufe')
  const durationFilter = applicabilityFilters.getByLabel('Bildungsgang')
  const courseFilter = applicabilityFilters.getByLabel('Kursprofil')
  assert(
    await stageFilter.isDisabled()
      && await durationFilter.isDisabled()
      && await courseFilter.isDisabled(),
    'state-dependent filters stay disabled until a German state is selected',
  )
  await jurisdictionFilter.selectOption('DE-HE')
  await stageFilter.selectOption('SekI')
  assert(
    !await durationFilter.isDisabled()
      && await courseFilter.isDisabled()
      && await durationFilter.locator('option[value="G8"]').count() === 1
      && await durationFilter.locator('option[value="G9"]').count() === 1,
    'Hesse lower-secondary exposes only its authored G8/G9 variants and no upper-secondary course profile',
  )
  await durationFilter.selectOption('G8')
  const results = page.getByRole('region', { name: 'Lernziele' })
  const chapterNavigation = page.getByRole('navigation', { name: 'Kapitel' })
  await chapterNavigation.getByTestId('goal-book-view-label')
    .filter({ hasText: 'Personalisierte Kapitelsicht' })
    .waitFor()
  assert(
    await results.getByRole('link').count() === 1
      && await results.getByRole('link', { name: /Natürliche Zahlen vergleichen/u }).count() === 1,
    'the coupled Hesse, lower-secondary, G8 tuple filters without creating a false G9 or course-profile combination',
  )
  assert(
    (await chapterNavigation.getByTestId('goal-book-view-label').innerText())
      === 'Personalisierte Kapitelsicht · Hessen · Sekundarstufe I · G8'
      && await chapterNavigation.getByRole('button', { name: 'Alle Lernziele (1)', exact: true }).count() === 1
      && await chapterNavigation.getByRole('button', { name: /^Hessischer Zahlenpfad.*1 Lernziele$/u }).count() === 1
      && await chapterNavigation.getByRole('button', { name: /^Algebra/u }).count() === 0,
    'the complete Level-2 filter switches both target membership and tree to the bound Cockpit composition view',
  )
  const applicability = page.getByRole('heading', { name: 'Curriculare Geltung' })
    .locator('xpath=ancestor::section[1]')
  assert(sourceRequests === 0 && physicsSourceRequests === 0, 'source metadata is not requested before the matrix opens')
  assert(
    (await applicability.innerText()).includes('Hessen: G8/G9'),
    'the page exposes a compact state-coupled applicability summary',
  )
  await applicability.getByText('Vollständige Geltungsmatrix anzeigen', { exact: true }).click()
  assert(
    await applicability.getByRole('table').count() === 1
      && (await applicability.getByRole('table').innerText()).includes('Sekundarstufe II'),
    'the exact applicability tuples are available in an expandable detail matrix',
  )
  const rows = applicability.locator('tbody tr')
  const sourceLink = rows.nth(0).getByRole('link', { name: 'Originalquelle Hessen G8', exact: true })
  await sourceLink.waitFor()
  assert(sourceRequests === 1, 'all matrix rows share exactly one source metadata request')
  assert(await sourceLink.getAttribute('href') === 'https://education.example/he-g8.pdf'
    && await sourceLink.getAttribute('target') === '_blank'
    && await sourceLink.getAttribute('rel') === 'noopener noreferrer', 'official links open safely without invented PDF page fragments')
  assert((await rows.nth(0).innerText()).includes('Abschnitt 2.1: Zahlen vergleichen')
    && (await rows.nth(0).innerText()).includes('Direkt zugeordnet'), 'the direct source exposes its actual locator')
  assert(await rows.nth(0).getByRole('link').count() === 1, 'additional references are not eagerly mounted')
  await rows.nth(0).getByText('Weitere Belege (1)', { exact: true }).click()
  await rows.nth(0).getByRole('link', { name: 'Hessischer Themenbereich', exact: true }).waitFor()
  assert((await rows.nth(0).innerText()).includes('Über Themenbereich zugeordnet'), 'inherited topic evidence stays distinguishable')
  assert((await rows.nth(1).innerText()).includes('Nur Quellenkontext')
    && (await rows.nth(1).innerText()).includes('Direkt zugeordnet')
    && (await rows.nth(1).innerText()).includes('In den erfassten Quellenangaben nicht differenziert: G8/G9')
    && await rows.nth(1).getByRole('link', { name: 'Originalquelle Hessen G8', exact: true }).count() === 0,
  'a G8-specific reference never appears in the G9 row; underspecified evidence is clearly contextual')
  assert((await rows.nth(2).innerText()).includes('Keine Originalquelle für diese Geltungszeile zugeordnet.'),
    'a missing upper-secondary mapping is honestly empty instead of borrowing lower-secondary evidence')
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  const englishRows = page.getByRole('heading', { name: 'Curricular applicability' })
    .locator('xpath=ancestor::section[1]').locator('tbody tr')
  assert((await englishRows.nth(0).innerText()).includes('Directly mapped')
    && (await englishRows.nth(1).innerText()).includes('Source context only'), 'source metadata chrome supports English')
  await page.getByRole('button', { name: 'DE', exact: true }).click()
  await assertNoHorizontalOverflow(page, 375)
  await assertNoHorizontalOverflow(page, 1440)
  await page.getByTestId('goal-book-page')
    .getByRole('link', { name: new RegExp(`Brüche addieren.*${SECOND_GOAL_ID}`, 'su') })
    .click()
  await page.getByRole('heading', { name: 'Brüche addieren und begründen' }).waitFor()
  assert(
    await results.getByRole('link').count() === 1
      && await page.getByTestId('goal-book-outside-current-selection').count() === 1,
    'a bound personalized target set can show an internal prerequisite or dependent as a marked reference without widening its results',
  )
  await search.fill('kein vorhandenes lernziel')
  await results.getByRole('button', { name: 'Suche und Kapitel zurücksetzen' }).click()
  assert(
    await results.getByRole('link').count() === 1
      && (await chapterNavigation.getByTestId('goal-book-view-label').innerText())
        === 'Personalisierte Kapitelsicht · Hessen · Sekundarstufe I · G8',
    'clearing an empty search preserves the committed personalization scope',
  )
  await jurisdictionFilter.selectOption('DE-BY')
  await stageFilter.selectOption('SekI')
  await chapterNavigation.getByTestId('goal-book-view-label')
    .filter({ hasText: 'Personalisierte Kapitelsicht · Bayern · Sekundarstufe I · G9' })
    .waitFor()
  assert(
    !await durationFilter.isDisabled()
      && await durationFilter.locator('option[value="G8"]').count() === 0
      && await durationFilter.locator('option[value="G9"]').count() === 1,
    'Bavaria lower-secondary infers its sole G9 scope, requests the matching view, and labels that resolved scope',
  )
  const bavariaSekIResultTexts = await results.getByRole('link').allInnerTexts()
  assert(
    bavariaSekIResultTexts.length === 2
      && bavariaSekIResultTexts[0].includes('Brüche addieren und begründen')
      && bavariaSekIResultTexts[1].includes('Natürliche Zahlen vergleichen'),
    'the personalized result list follows authored Composition View order instead of BookModel page order',
  )
  await page.getByRole('heading', { name: 'Brüche addieren und begründen' }).waitFor()
  await page.getByTestId('goal-book-page')
    .getByRole('link', { name: 'Nächstes Lernziel' })
    .click()
  await page.getByRole('heading', { name: 'Natürliche Zahlen vergleichen' }).waitFor()
  assert(
    page.url().endsWith(`#goal-${FIRST_GOAL_ID}`),
    'the personalized next-goal action follows the same authored Composition View order',
  )
  await stageFilter.selectOption('SekII')
  assert(
    !await durationFilter.isDisabled()
      && await durationFilter.locator('option[value="G9"]').count() === 1
      && !await courseFilter.isDisabled()
      && await courseFilter.locator('option[value="GK"]').count() === 1,
    'a state-specific upper-secondary G9 scope remains available when it is explicitly authored',
  )
  await durationFilter.selectOption('G9')
  await courseFilter.selectOption('GK')
  await chapterNavigation.getByTestId('goal-book-view-label')
    .filter({ hasText: 'Personalisierte Kapitelsicht · Bayern · Sekundarstufe II · G9 · GK' })
    .waitFor()
  assert(
    await results.getByRole('link').count() === 1
      && await results.getByRole('link', { name: /Flächeninhalte berechnen/u }).count() === 1,
    'duration and course profile match one exact upper-secondary state tuple',
  )

  await jurisdictionFilter.selectOption('DE-HE')
  await stageFilter.selectOption('SekII')
  await courseFilter.selectOption('GK')
  await page.getByTestId('goal-book-personalized-projection-status')
    .filter({ hasText: 'konnte nicht geladen werden' })
    .waitFor()
  assert(
    await page.getByRole('navigation', { name: 'Kapitel' }).count() === 0
      && await page.getByRole('region', { name: 'Lernziele' }).count() === 0,
    'a matcher error fails closed without exposing the canonical tree or target list',
  )
  await courseFilter.selectOption('LK')
  await page.getByTestId('goal-book-personalized-projection-status')
    .filter({ hasText: 'keine geprüfte Kapitelsicht verfügbar' })
    .waitFor()
  assert(
    await page.getByRole('navigation', { name: 'Kapitel' }).count() === 0,
    'a 204 no-match response also fails closed instead of widening to the atlas',
  )

  await jurisdictionFilter.selectOption('')
  await jurisdictionFilter.selectOption('DE-HE')
  await stageFilter.selectOption('SekI')
  await durationFilter.selectOption('G8')
  await jurisdictionFilter.selectOption('')
  await page.waitForTimeout(180)
  assert(
    await stageFilter.isDisabled()
      && await results.getByRole('link').count() === 3
      && await chapterNavigation.getByRole('button', { name: 'Alle Lernziele (3)', exact: true }).count() === 1
      && await chapterNavigation.getByTestId('goal-book-view-label').innerText() === 'Kanonische Gesamtsicht',
    'clearing the state aborts the delayed matcher and keeps the canonical view instead of applying a stale response',
  )
  await search.fill(THIRD_GOAL_ID)
  assert(
    await results.getByRole('link').count() === 1
      && await results.getByText(THIRD_GOAL_ID, { exact: true }).count() === 1,
    'search matches a full stable learning-goal ID',
  )
  await search.fill('natürliche vergleichen')
  assert(
    await results.getByRole('link', { name: /Natürliche Zahlen vergleichen/u }).count() === 1
      && await chapterNavigation.getByRole('button', { name: 'Alle Lernziele (3)', exact: true }).count() === 1,
    'search matches normalized title terms without rewriting the chapter projection or its counts',
  )

  await search.fill('')
  const geometryToggle = chapterNavigation.getByRole('button', {
    name: 'Kapitel aufklappen: Geometrie',
    exact: true,
  })
  await geometryToggle.click()
  const expandedGeometryToggle = chapterNavigation.getByRole('button', {
    name: 'Kapitel einklappen: Geometrie',
    exact: true,
  })
  assert(
    await expandedGeometryToggle.getAttribute('aria-expanded') === 'true'
      && await results.getByRole('link').count() === 3
      && await chapterNavigation.getByRole('link', { name: /Flächeninhalte berechnen/u }).count() === 1,
    'the dedicated chapter chevron expands the recursive tree without selecting or filtering the row',
  )
  await chapterNavigation
    .getByRole('button', { name: /^Geometrie.*1 Lernziele$/u })
    .click()
  await results.getByRole('link', { name: /Natürliche Zahlen vergleichen/u })
    .waitFor({ state: 'hidden' })
  assert(
    await results.getByRole('link').count() === 1
      && await results.getByRole('link', { name: /Flächeninhalte berechnen/u }).count() === 1,
    'chapter navigation restricts the result list to the selected chapter',
  )
  await chapterNavigation.getByRole('button', {
    name: 'Kapitel einklappen: Geometrie',
    exact: true,
  }).click()
  assert(
    await chapterNavigation.getByRole('button', {
      name: 'Kapitel aufklappen: Geometrie',
      exact: true,
    }).getAttribute('aria-expanded') === 'false'
      && await chapterNavigation.getByRole('link', { name: /Flächeninhalte berechnen/u }).count() === 0
      && await results.getByRole('link', { name: /Flächeninhalte berechnen/u }).count() === 1,
    'a selected chapter can still be collapsed without changing its result scope',
  )
  await results.getByRole('link', { name: /Flächeninhalte berechnen/u }).click()
  await page.getByRole('heading', { name: 'Flächeninhalte berechnen' }).waitFor()
  assert(
    await page.getByTestId('goal-book-page')
      .getByRole('link', { name: /Längen sicher messen/u })
      .getAttribute('href')
      === 'https://skillpilot.com/lernzielbuch?landscape=68a8ac50-f5f5-4e24-8aa9-5e408ca01ced&edition=curricular-atomic-v1#goal-external-measurement-goal',
    'an external prerequisite remains a canonical, edition-bound atlas link',
  )
  await page.getByTestId('goal-book-page')
    .getByRole('link', { name: new RegExp(`Brüche addieren.*${SECOND_GOAL_ID}`, 'su') })
    .click()
  await page.getByRole('heading', { name: 'Brüche addieren und begründen' }).waitFor()
  assert(
    await results.getByRole('link').count() === 3,
    'an internal relation outside the selected chapter clears only that chapter narrowing and opens its target',
  )

  await chapterNavigation
    .getByRole('button', { name: /Alle Lernziele/u })
    .click()
  const algebraRow = chapterNavigation.getByRole('button', { name: /^Algebra.*2 Lernziele$/u })
  await algebraRow.focus()
  await algebraRow.press('ArrowRight')
  assert(
    await chapterNavigation.getByRole('button', {
      name: 'Kapitel einklappen: Algebra',
      exact: true,
    }).getAttribute('aria-expanded') === 'true'
      && await results.getByRole('link').count() === 3,
    'right-arrow keyboard navigation expands a chapter without changing the selected result scope',
  )
  await chapterNavigation
    .getByRole('link', { name: new RegExp(`Brüche addieren.*${SECOND_GOAL_ID}`, 'su') })
    .click()
  await page.getByRole('heading', { name: 'Brüche addieren und begründen' }).waitFor()
  assert(
    await results.getByRole('link').count() === 3,
    'selecting an atomic tree leaf clears a different chapter filter so the requested goal opens',
  )
  await page.getByTestId('goal-book-page')
    .getByRole('link', { name: new RegExp(`Natürliche Zahlen vergleichen.*${FIRST_GOAL_ID}`, 'su') })
    .click()
  await page.getByRole('heading', { name: 'Natürliche Zahlen vergleichen' }).waitFor()
  assert(
    page.url().endsWith(`#goal-${FIRST_GOAL_ID}`),
    'an internal prerequisite relation updates the stable hash deep-link',
  )
  assert(
    await page.getByTestId('goal-book-page').count() === 1,
    'following an internal relation replaces the detail instead of appending pages',
  )

  const pdfLink = page.getByTestId('goal-book-pdf')
  assert(
    await pdfLink.getAttribute('href') === PDF_PATH
      && await pdfLink.getAttribute('download') !== null,
    'the UI exposes the published PDF as a real download link',
  )
  const subjectNavigation = page.getByRole('navigation', { name: 'Fach auswählen' })
  assert(
    await subjectNavigation.getByRole('link', { name: 'Mathematik', exact: true }).getAttribute('aria-current') === 'page'
      && await subjectNavigation.getByRole('link', { name: 'Physik', exact: true }).count() === 1
      && await subjectNavigation.getByRole('link', { name: 'Chemie', exact: true }).count() === 1
      && await subjectNavigation.getByRole('link', { name: 'Biologie', exact: true }).count() === 1
      && await subjectNavigation.getByRole('link', { name: 'Wirtschaftswissenschaften', exact: true }).count() === 1,
    'the complete closed publication catalog is presented as a subject selector',
  )
  await subjectNavigation.getByRole('link', { name: 'Physik', exact: true }).click()
  await page.getByRole('heading', { name: 'Lernzielbuch Physik – bundesweiter Atlas' }).waitFor()
  await qualityStatus.locator('[data-maturity="M6"]').waitFor()
  assert(await qualityStatus.locator('[data-maturity="M7"]').count() === 0,
    'changing subjects switches the canonical quality binding instead of retaining Mathematics M7')
  assert(
    mathModelRequests >= 1
      && physicsModelRequests === 1
      && page.url().includes('?book=de-gym-physik-bundesweit')
      && await page.getByTestId('goal-book-pdf').getAttribute('href') === PHYSICS_PDF_PATH
      && await page.getByText('Das verlinkte Lernziel gehört nicht zu dieser Ausgabe.').count() === 0,
    'a stable subject deep link loads only the selected physics model and follows it with the physics PDF',
  )
  const physicsSearch = page.getByLabel('Lernziele durchsuchen')
  const physicsJurisdiction = page.getByLabel('Bundesland')
  await physicsJurisdiction.selectOption('DE-HE')
  await page.getByRole('navigation', { name: 'Kapitel' })
    .getByRole('button', { name: /^Algebra.*2 Lernziele$/u })
    .click()
  await physicsSearch.fill('physik-zustand-aus-vorherigem-fach')
  delayNextMathModelResponse = true
  await page.goBack()
  await page.getByRole('status').filter({ hasText: 'Lernzielbuch wird geladen' }).waitFor()
  assert(
    await page.getByRole('heading', { name: 'Lernzielbuch Physik – bundesweiter Atlas' }).count() === 0
      && await page.getByTestId('goal-book-page').count() === 0
      && await qualityStatus.count() === 0
      && await page.getByTestId('goal-book-pdf').getAttribute('aria-disabled') === 'true',
    'browser history hides the stale subject model, detail, and PDF while the previous subject reloads',
  )
  await page.getByRole('heading', { name: 'Lernzielbuch Mathematik – bundesweiter Atlas' }).waitFor()
  assert(
    await page.getByLabel('Lernziele durchsuchen').inputValue() === ''
      && await page.getByLabel('Bundesland').inputValue() === ''
      && await page.getByRole('region', { name: 'Lernziele' }).getByRole('link').count() === 3
      && await page.evaluate(() => window.location.hash) === '',
    'browser Back resets search, chapter, hash, and Level-2 filters like an explicit subject-tab change',
  )
  await page.goForward()
  await page.getByRole('heading', { name: 'Lernzielbuch Physik – bundesweiter Atlas' }).waitFor()
  assert(
    await page.getByLabel('Lernziele durchsuchen').inputValue() === ''
      && await page.getByLabel('Bundesland').inputValue() === ''
      && await page.getByRole('region', { name: 'Lernziele' }).getByRole('link').count() === 3,
    'browser Forward applies the same centralized clean subject state',
  )
  await page.getByRole('region', { name: 'Lernziele' })
    .getByRole('link', { name: /Flächeninhalte berechnen/u }).click()
  await page.getByRole('heading', { name: 'Flächeninhalte berechnen' }).waitFor()
  const mathPrerequisite = page.getByTestId('goal-book-page')
    .getByRole('link', { name: /Längen sicher messen/u })
  const mathPrerequisiteUrl = String(externalPrerequisites[0].canonicalUrl)
  assert(
    await mathPrerequisite.getAttribute('href') === mathPrerequisiteUrl
      && await mathPrerequisite.getByText('Fachliche Herkunft: Mathematik', { exact: true }).count() === 1,
    'physics loads with a source-bound mathematics prerequisite and links to the mathematics atlas',
  )
  // Keep the canonical link intact and serve its destination through the local
  // fixture, so following it exercises subject selection without live requests.
  await page.route(mathPrerequisiteUrl.split('#')[0], (route) => route.fulfill({
    status: 302,
    headers: { location: `${fixtureUrl}${new URL(mathPrerequisiteUrl).search}${new URL(mathPrerequisiteUrl).hash}` },
  }), { times: 1 })
  const mathRequestsBeforePrerequisite = mathModelRequests
  await mathPrerequisite.click()
  await page.getByRole('heading', { name: 'Lernzielbuch Mathematik – bundesweiter Atlas' }).waitFor()
  await page.getByRole('heading', { name: 'Lernziel außerhalb dieser Ausgabe' }).waitFor()
  assert(
    mathModelRequests === mathRequestsBeforePrerequisite + 1
      && new URL(page.url()).searchParams.get('landscape') === MATHEMATICS_LANDSCAPE_ID
      && new URL(page.url()).hash === '#goal-external-measurement-goal'
      && await page.getByTestId('goal-book-pdf').getAttribute('href') === PDF_PATH,
    'following a physics mathematics prerequisite opens its mathematics book and preserves the exact goal destination',
  )
  await subjectNavigation.getByRole('link', { name: 'Physik', exact: true }).click()
  await page.getByRole('heading', { name: 'Lernzielbuch Physik – bundesweiter Atlas' }).waitFor()
  await page.evaluate(() => {
    window.location.hash = '#goal-external-measurement-goal'
  })
  await page.getByRole('heading', { name: 'Lernziel außerhalb dieser Ausgabe' }).waitFor()
  assert(
    await page.getByText('Fachliche Herkunft: Mathematik', { exact: true }).count() === 1,
    'a cross-subject relation identifies mathematics as its bound subject source',
  )
  await page.evaluate((goalId) => {
    window.location.hash = `#goal-${goalId}`
  }, FIRST_GOAL_ID)
  await page.getByRole('heading', { name: 'Natürliche Zahlen vergleichen' }).waitFor()
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  assert(
    await page.getByRole('link', { name: /Download PDF/u }).count() === 1
      && await page.getByLabel('Search learning goals').count() === 1
      && await page.getByText('The book content is currently available in German.').count() === 1
      && await page.getByRole('group', { name: 'Filter curriculum' }).count() === 1
      && await page.getByLabel('German state').count() === 1
      && await page.getByRole('heading', { name: 'Curricular applicability' }).count() === 1,
    'the navigation chrome switches from German to English while identifying German book content',
  )
  const englishApplicability = page.getByRole('heading', { name: 'Curricular applicability' })
    .locator('xpath=ancestor::section[1]')
  await englishApplicability.getByText('Show complete applicability matrix', { exact: true }).click()
  await englishApplicability.getByText('Source information is currently unavailable.', { exact: true }).first().waitFor()
  assert(await englishApplicability.getByRole('columnheader', { name: 'Original sources', exact: true }).count() === 1
    && await englishApplicability.getByRole('link').count() === 0 && physicsSourceRequests === 1,
  'a stale sidecar fails closed without breaking the book or borrowing the other subject sources')
  await page.getByRole('button', { name: 'DE', exact: true }).click()
  assert(
    await page.getByLabel('Lernziele durchsuchen').count() === 1,
    'the navigation chrome can switch back to German',
  )

  await assertNoHorizontalOverflow(page, 375)
  await assertNoHorizontalOverflow(page, 1440)

  const goalPage = page.getByTestId('goal-book-page')
  const feedbackLink = goalPage.getByRole('link', {
    name: 'Feedback zu „Natürliche Zahlen vergleichen“',
  })
  assert(
    await feedbackLink.count() === 1
      && await page.locator('form').count() === 0
      && await page.getByText('Feedback-Pilot', { exact: true }).count() === 0,
    'feedback is attached to the visible goal page without placing a form or ambiguous global pilot below the book',
  )
  const feedbackHref = await feedbackLink.getAttribute('href')
  const feedbackUrl = new URL(feedbackHref ?? '', 'https://skillpilot.test')
  assert(
    feedbackUrl.origin === 'https://skillpilot.com'
      && feedbackUrl.pathname === '/lernziel-feedback'
      && feedbackUrl.searchParams.get('bookId') === 'de-gym-physik-bundesweit'
      && feedbackUrl.searchParams.get('goalId') === FIRST_GOAL_ID
      && feedbackUrl.searchParams.get('edition') === 'curricular-atomic-v1'
      && feedbackUrl.searchParams.get('goalFingerprint')?.startsWith('sha256:') === true
      && feedbackUrl.searchParams.get('pageFingerprint')?.startsWith('sha256:') === true
      && feedbackUrl.searchParams.get('bookDigest')?.startsWith('sha256:') === true,
    'the goal-local feedback action uses the canonical production origin and exact edition fingerprints',
  )
  assert(
    requests.every(({ method }) => method === 'GET')
      && requests.every(({ pathname }) => (
        !pathname.startsWith('/api/')
        || pathname === '/api/ui/composition-views/match'
        || pathname === '/api/ui/curricula'
      ))
      && requests.filter(({ pathname }) => pathname.startsWith('/api/')).every(({ pathname }) => (
        !pathname.toLocaleLowerCase('en-US').includes('learner')
        && !pathname.toLocaleLowerCase('en-US').includes('feedback')
      )),
    `the book view made a learner, feedback-intake, or mutation request before the action was opened: ${JSON.stringify(requests)}`,
  )
  assert(
    compositionViewRequests.length >= 3
      && compositionViewRequests.every((url) => (
        url.origin === new URL(server.baseUrl).origin
        && url.searchParams.get('landscapeId') === MATHEMATICS_LANDSCAPE_ID
        && url.searchParams.get('schoolForm') === 'Gymnasium'
      )),
    'personalized chapter views are resolved only through same-origin, scope-bound matcher GETs',
  )

  for (const fixture of additionalSubjectFixtures) {
    await page.getByRole('navigation', { name: 'Fach auswählen' })
      .getByRole('link', { name: fixture.label, exact: true }).click()
    await page.getByRole('heading', { name: fixture.title }).waitFor()
    const expectedMaturity = fixture.label === 'Chemie' ? 'M5' : 'M4'
    await qualityStatus.locator(`[data-maturity="${expectedMaturity}"]`).waitFor()
    assert(await qualityStatus.locator('[data-maturity]').count() === 1,
      'each book uses the subject row, never the overview maturity or another subject')
    assert(page.url().includes(`?book=${fixture.bookId}`), 'subject navigation keeps the nationwide atlas ID')
    assert(await page.getByTestId('goal-book-pdf').getAttribute('href') === `/lernzielbuch/${fixture.bookId}.pdf`, 'PDF follows the selected subject')
    const atlasFilters = page.getByRole('group', { name: 'Curriculum filtern' })
    assert(await atlasFilters.getByLabel('Bundesland').count() === 1
      && await atlasFilters.getByLabel('Stufe').count() === 1
      && await atlasFilters.getByLabel('Kursprofil').count() === 1,
    'each new atlas exposes the same state, stage and course-profile filters')
    assert((additionalSourceRequests.get(fixture.bookId) ?? 0) === 0, 'atlas source metadata remains lazy')
    const matrix = page.getByRole('heading', { name: 'Curriculare Geltung' }).locator('xpath=ancestor::section[1]')
    await matrix.getByText('Vollständige Geltungsmatrix anzeigen', { exact: true }).click()
    const originalSource = matrix.getByRole('link', { name: `${fixture.label}: Originalquelle Hessen G8`, exact: true })
    await originalSource.first().waitFor()
    assert(additionalSourceRequests.get(fixture.bookId) === 1, 'the subject matrix shares one bound original-source request')
    assert(await originalSource.first().getAttribute('href') === `https://education.example/${fixture.bookId}/he-g8.pdf`, 'source links belong to the selected atlas, not another subject')
    assert(await matrix.getByRole('table').count() === 1
      && (await matrix.innerText()).includes('Keine Originalquelle für diese Geltungszeile zugeordnet.'),
    'the atlas shows exact applicability rows and retains honest source gaps')
    const link = page.getByTestId('goal-book-page').getByRole('link', { name: 'Feedback zu „Natürliche Zahlen vergleichen“' })
    const url = new URL(await link.getAttribute('href') ?? '', 'https://skillpilot.test')
    assert(url.origin === 'https://skillpilot.com' && url.pathname === '/lernziel-feedback'
      && url.searchParams.get('bookId') === fixture.bookId
      && url.searchParams.get('goalId') === FIRST_GOAL_ID
      && url.searchParams.get('edition') === 'curricular-atomic-v1'
      && url.searchParams.get('bookDigest') === fixture.digest
      && url.searchParams.get('goalFingerprint')?.startsWith('sha256:')
      && url.searchParams.get('pageFingerprint')?.startsWith('sha256:')
      && Number(url.searchParams.get('page')) > 0
      && [...url.searchParams.keys()].sort().join(',') === 'bookDigest,bookId,edition,goalFingerprint,goalId,page,pageFingerprint',
    'Chemistry/Biology retain exactly the seven-field production feedback binding')
    await page.getByRole('button', { name: 'EN', exact: true }).click()
    assert(await page.getByRole('navigation', { name: 'Select subject' }).getByRole('link', { name: fixture.labelEn, exact: true }).count() === 1, 'English subject labels are available')
    await page.getByRole('button', { name: 'DE', exact: true }).click()
    await assertNoHorizontalOverflow(page, 375)
  }

  const beforeEconomicsRequests = requests.length
  const beforeEconomicsMathModels = mathModelRequests
  const beforeEconomicsPhysicsModels = physicsModelRequests
  await page.goto(`${fixtureUrl}?book=${ECONOMICS_BOOK_ID}#goal-${FIRST_GOAL_ID}`)
  await page.getByRole('heading', { name: economicsModel.book.title, exact: true }).waitFor()
  assert((await page.getByRole('heading', { name: economicsModel.book.title, exact: true }).innerText())
    .includes('(Review-Ausgabe)'), 'the Economics title visibly identifies its review edition')
  await page.getByRole('heading', { name: economicsTitles.get(FIRST_GOAL_ID), exact: true }).waitFor()
  await qualityStatus.locator('[data-maturity="M2"]').waitFor()
  assert(
    economicsModelRequests === 1
      && mathModelRequests === beforeEconomicsMathModels
      && physicsModelRequests === beforeEconomicsPhysicsModels
      && requests.slice(beforeEconomicsRequests).filter(({ pathname }) => pathname.endsWith('.book-model.json'))
        .every(({ pathname }) => pathname === ECONOMICS_MODEL_PATH)
      && await page.getByTestId('goal-book-pdf').getAttribute('href') === ECONOMICS_PDF_PATH
      && page.url().endsWith(`#goal-${FIRST_GOAL_ID}`),
    'a direct Economics book/goal link loads only its model and binds its own PDF and selected goal',
  )
  assert(
    await qualityStatus.locator('[data-maturity]').count() === 1
      && await qualityStatus.locator('[data-maturity="M7"]').count() === 0
      && (await qualityStatus.innerText()).includes('Maschinelle QS')
      && await page.getByText('Didaktisches Evidenzprofil in Prüfung · E1/G1', { exact: true }).count() === 1
      && await page.getByText('Didaktisches Evidenzprofil geprüft', { exact: false }).count() === 0,
    'Economics retains its own machine-QA status and pending E1/G1 review, without inheriting Mathematics M7 or human approval',
  )
  const economicsCanonicalChecks = {
    selectedSubject: await page.getByRole('navigation', { name: 'Fach auswählen' })
      .getByRole('link', { name: 'Wirtschaftswissenschaften', exact: true }).getAttribute('aria-current') === 'page',
    noAtlasFilters: await page.getByRole('group', { name: 'Curriculum filtern' }).count() === 0,
    noApplicabilityMatrix: await page.getByRole('heading', { name: 'Curriculare Geltung', exact: true }).count() === 0,
    canonicalOverview: await page.getByTestId('goal-book-view-label').innerText() === 'Kanonische Gesamtsicht',
    noAtlasSourceRequests: requests.slice(beforeEconomicsRequests)
      .every(({ pathname }) => !pathname.endsWith('.original-sources.json')),
  }
  assert(Object.values(economicsCanonicalChecks).every(Boolean),
    `the canonical Economics fixture does not advertise borrowed atlas applicability or original-source coverage: ${JSON.stringify(economicsCanonicalChecks)}`)
  await assertNoHorizontalOverflow(page, 360)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: '../tmp/goal-book-quality-status-ui/economics-review-edition-360.png' })
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  assert(
    await page.getByRole('navigation', { name: 'Select subject' })
      .getByRole('link', { name: 'Economics', exact: true }).getAttribute('aria-current') === 'page'
      && (await qualityStatus.innerText()).includes('Automated QA')
      && await page.getByText('Didactic evidence profile under review · E1/G1', { exact: true }).count() === 1
      && await page.getByTestId('goal-book-pdf').getAttribute('href') === ECONOMICS_PDF_PATH,
    'English Economics labels preserve the same selected model, PDF and pending evidence status',
  )
  await assertNoHorizontalOverflow(page, 360)
  await page.getByRole('button', { name: 'DE', exact: true }).click()
  qualityAvailable = false
  const biologyFixtureUrl = `${fixtureUrl}?book=${additionalSubjectFixtures[1].bookId}`
  const openBiologyFixture = async () => {
    const qualityResponse = page.waitForResponse((response) => new URL(response.url()).pathname === '/api/ui/curricula')
    await page.goto(biologyFixtureUrl)
    await qualityResponse
    await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  }
  await openBiologyFixture()
  await page.getByRole('heading', { name: additionalSubjectFixtures[1].title }).waitFor()
  await qualityStatus.getByText('QS-Status: Prüfstand nicht verfügbar', { exact: true }).waitFor()
  assert(await qualityStatus.locator('[data-maturity]').count() === 0,
    'missing subject evidence stays unknown and never inherits the overview or previous maturity')
  qualityAvailable = true
  subjectMaturity.set('08a43a1b-d97e-522c-9dfa-c950a493364e', 'M99')
  await openBiologyFixture()
  await page.getByRole('heading', { name: additionalSubjectFixtures[1].title }).waitFor()
  assert(await qualityStatus.locator('[data-maturity]').count() === 0,
    'an invalid maturity cannot become an approved badge')
  directQualityRows = true
  subjectMaturity.set('08a43a1b-d97e-522c-9dfa-c950a493364e', 'M3')
  await openBiologyFixture()
  await qualityStatus.locator('[data-maturity="M3"]').waitFor()
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  assert((await qualityStatus.innerText()).includes('Automated QA'), 'machine-QA wording follows the selected language')
  await page.getByRole('button', { name: 'DE', exact: true }).click()
  await assertNoHorizontalOverflow(page, 360)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: '../tmp/goal-book-quality-status-ui/biology-360.png' })
  malformedQualityResponse = true
  await openBiologyFixture()
  await page.getByRole('heading', { name: additionalSubjectFixtures[1].title }).waitFor()
  await qualityStatus.getByText('QS-Status: Prüfstand nicht verfügbar', { exact: true }).waitFor()
  assert(await page.getByTestId('goal-book-page').count() === 1
    && await qualityStatus.locator('[data-maturity]').count() === 0,
    'a failed quality read withdraws the previous status while the book remains usable')

  // The course book: its own label and subtitle, English content, Markdown, TeX labels, chapter introductions.
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(`${fixtureUrl}?book=${COURSE_BOOK_ID}`)
  await page.getByRole('heading', { name: courseModel.book.title }).waitFor()
  await page.getByTestId(`goal-book-select-${COURSE_BOOK_ID}`).getByText('Lineare Algebra (Uni)', { exact: true }).waitFor()
  await page.getByText('Universitätskurs · angelehnt an MIT 18.06 (MIT OpenCourseWare), ohne Verbindung zum MIT', { exact: true }).waitFor()
  // One tab per course, named by its first edition; it opens the edition of the interface language.
  assert(await page.getByTestId(`goal-book-select-${GERMAN_COURSE_BOOK_ID}`).count() === 0, 'both editions share one tab')
  assert(await page.getByTestId(`goal-book-select-${COURSE_BOOK_ID}`).getAttribute('href') === `/lernzielbuch?book=${GERMAN_COURSE_BOOK_ID}`,
    'in a German page the course tab opens the German edition')
  assert((await page.getByTestId('goal-book-content-language').innerText()) === 'Die Buchinhalte liegen auf Englisch vor.',
    'a German page names the English book content')
  const coursePage = page.getByTestId('goal-book-page')
  await coursePage.getByTestId('goal-book-description').locator('ol > li').nth(1).waitFor()
  assert(await coursePage.getByTestId('goal-book-description').locator('.katex-display').count() === 1,
    'a displayed formula of a course goal is rendered by KaTeX')
  const lectureLink = coursePage.getByTestId('goal-book-linked-material').locator('a[href="https://ocw.mit.edu/lecture-1/"]')
  await lectureLink.locator('.katex').waitFor()
  assert((await lectureLink.innerText()).includes('& comparing <rows> for $5') && await lectureLink.locator('rows').count() === 0,
    'a source link typesets its formula and keeps surrounding punctuation, markup-like text and a lone dollar literal')
  await coursePage.getByTestId('goal-book-linked-material').getByRole('heading', { name: 'Vorlesungsabschnitte (englisch)', exact: true }).waitFor()
  // The idea comic stands on its goal's page: its page and its printable sheet on skillpilot.com.
  const courseComic = coursePage.getByTestId('goal-book-comic')
  await courseComic.getByRole('heading', { name: 'Ideen-Comic (englisch)', exact: true }).waitFor()
  assert(await courseComic.locator('a[href="https://skillpilot.com/comics/fixture-course/u1/a-1/en"]').getByText('A comic on a-1').count() === 1
    && await courseComic.locator('a[href="https://skillpilot.com/comics/fixture-course/u1/u1-01-a-1.en.oer.pdf"]').count() === 1,
  'the goal page links its idea comic and its printable sheet')
  assert((await page.getByTestId('goal-book-license-linked-material').innerText()).includes('MIT OpenCourseWare (CC BY-NC-SA 4.0)'),
    'the licence notice names the linked material and its own licence')
  assert(await page.locator('nav[aria-label="Kapitel"] .katex').count() > 0, 'a TeX chapter label is typeset in the tree')
  await page.locator('nav[aria-label="Kapitel"]:visible button[aria-pressed]').filter({ hasText: 'Solving' }).click()
  const introduction = page.getByTestId('goal-book-chapter-introduction')
  await introduction.getByTestId('goal-book-chapter-promise').getByText('Do one.').waitFor()
  await introduction.getByText('Unit opening.').waitFor()
  // The single root chapter is not listed in the tree; "all goals" shows its introduction with its final review.
  await page.locator('nav[aria-label="Kapitel"]:visible button[aria-pressed]').filter({ hasText: 'Alle Lernziele' }).click()
  await introduction.getByTestId('goal-book-chapter-promise').getByText('Combine.').waitFor()
  const review = page.getByTestId('goal-book-chapter-practice')
  await review.getByRole('heading', { name: 'Schlussrückblick' }).waitFor()
  const reviewLink = review.locator('a[href="https://ocw.mit.edu/lecture-9/"]')
  await reviewLink.locator('.katex').waitFor()
  assert((await reviewLink.innerText()).includes('*Practice*') && (await reviewLink.innerText()).includes('<review>'),
    'the chapter material link preserves literal prose around its formula')
  assert(!/exam-key|exam_answers|ocw\.mit\.edu\/key\//u.test(await page.content()), 'no solution link reaches the web view')
  await page.goto(`${fixtureUrl}?book=${COURSE_BOOK_ID}#goal-task`)
  const assessment = page.getByTestId('goal-book-assessment')
  await assessment.getByText('Bestanden ab 5 von 6 Punkten').waitFor()
  await assessment.getByText('a-1 · S. 1', { exact: true }).waitFor()
  await assessment.getByTestId('goal-book-task').getByText('Solve the unit task.').waitFor()
  assert(!(await page.content()).includes(COURSE_SOLUTION), 'no solution reaches the web view')
  // A goal link scrolls to its goal, past the course introduction shown above it.
  await page.getByTestId('goal-book-chapter-introduction').waitFor()
  await page.waitForFunction(() => {
    const top = document.getElementById('goal-task')?.getBoundingClientRect().top
    return top !== undefined && top >= 0 && top < 200
  })
  // On a phone the collapsed chapter picker typesets the TeX of the chosen chapter's label.
  await page.setViewportSize({ width: 360, height: 800 })
  const mobilePicker = page.locator('details:visible').filter({ has: page.locator('nav[aria-label="Kapitel"]') })
  await mobilePicker.locator('summary').click()
  await mobilePicker.locator('button[aria-pressed]').filter({ hasText: 'Solving' }).click()
  await mobilePicker.locator('summary .katex').first().waitFor()
  assert(!(await mobilePicker.locator('summary').innerText()).includes('\\mathbf'), 'no literal TeX in the collapsed chapter label')
  await assertNoHorizontalOverflow(page, 360)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  await page.getByTestId(`goal-book-select-${COURSE_BOOK_ID}`).getByText('Linear Algebra (university)', { exact: true }).waitFor()
  assert(await page.getByTestId(`goal-book-select-${COURSE_BOOK_ID}`).getAttribute('href') === `/lernzielbuch?book=${COURSE_BOOK_ID}`,
    'in an English page the course tab opens the English edition')
  assert(await page.getByTestId('goal-book-content-language').count() === 0, 'an English page needs no content-language notice')
  await page.evaluate(() => { window.location.hash = '#goal-task' })
  await page.getByTestId('goal-book-assessment').getByText('a-1 · p. 1', { exact: true }).waitFor()
  const englishPrerequisites = page.getByTestId('goal-book-page').locator('section')
    .filter({ has: page.getByRole('heading', { name: 'Direct prerequisites', exact: true }) })
  await englishPrerequisites.getByText('a-2 · p. 2', { exact: true }).waitFor()
  assert(!(await englishPrerequisites.innerText()).includes('S. '), 'an English relation link prints p., not S.')
  await page.getByRole('button', { name: 'DE', exact: true }).click()

  // The German edition at its own address: the course tab stays active, the MIT lectures are marked as English.
  await page.goto(`${fixtureUrl}?book=${GERMAN_COURSE_BOOK_ID}`)
  await page.getByRole('heading', { name: germanCourseModel.book.title }).waitFor()
  assert(await page.getByTestId(`goal-book-select-${COURSE_BOOK_ID}`).getAttribute('aria-current') === 'page',
    'the course tab is active on its German edition')
  assert(await page.getByTestId('goal-book-content-language').count() === 0, 'a German edition needs no notice in a German page')
  await page.getByTestId('goal-book-page').getByTestId('goal-book-linked-material')
    .getByRole('heading', { name: 'Vorlesungsabschnitte (englisch)', exact: true }).waitFor()
  await page.getByTestId('goal-book-page').getByTestId('goal-book-comic').getByRole('heading', { name: 'Ideen-Comic', exact: true }).waitFor()
  assert(await page.getByTestId('goal-book-comic').locator('a[href="https://skillpilot.com/comics/fixture-course/u1/a-1"]')
    .getByText('Ein Comic zu a-1').count() === 1, 'the German edition links the German comic')
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  await page.getByTestId('goal-book-page').getByTestId('goal-book-linked-material')
    .getByRole('heading', { name: 'Linked lecture passages', exact: true }).waitFor()
  await page.getByRole('button', { name: 'DE', exact: true }).click()

  assert(browserErrors.length === 0, `browser errors: ${browserErrors.join('\n')}`)
} finally {
  try {
    await browser?.close()
  } finally {
    await server.close()
  }
}

console.log('goal-book UI browser tests passed')
