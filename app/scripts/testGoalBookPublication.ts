import assert from 'node:assert/strict'
import { loadVerifiedPrerequisiteReductionContext } from './prerequisiteReductionProof'
import { createHash } from 'node:crypto'
import { copyFile, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import {
  assertCanonicalRelationUrls,
  assertGoalBookSourceAtlasConfigBinding,
  defaultGoalBookPublicationPaths,
  goalBookNarrowingDifferences,
  goalBookPublicationPaths,
  parseGoalBookPublicationIndex,
  verifyPublishedGoalBook,
  verifyPublishedGoalBookModel,
  verifyPublishedGoalBooks,
} from './checkGoalBookPublication'
import { unitChaptersFixtureModel } from './testGoalBookUnitChaptersModel'
import { serviceWorkerPrecacheGlobIgnores } from '../serviceWorkerNavigationPolicy'
import { GOAL_BOOK_PUBLICATION_REGISTRY } from '../src/utils/goalBookPublicationRegistry'
import { buildApplicabilityCompilation } from './applicabilityCompiler'
import { buildGoalBookOriginalSources } from './goalBookOriginalSources'

const sourceBindingFixture = {
  bookId: 'fixture-atlas', landscapePath: 'fixture-landscape.json',
  semanticKindLedgerPath: 'fixture-types.json', manifestPath: 'fixture.sources.json',
}
const nativeBindingFixture = {
  bookId: sourceBindingFixture.bookId, landscapePath: sourceBindingFixture.landscapePath,
  semanticKindLedgerPath: sourceBindingFixture.semanticKindLedgerPath,
  compositionViewManifestPath: sourceBindingFixture.manifestPath,
}
assert.doesNotThrow(() => assertGoalBookSourceAtlasConfigBinding(sourceBindingFixture, nativeBindingFixture))
for (const key of ['bookId', 'landscapePath', 'semanticKindLedgerPath', 'manifestPath'] as const) {
  assert.throws(
    () => assertGoalBookSourceAtlasConfigBinding({ ...sourceBindingFixture, [key]: 'different-input' }, nativeBindingFixture),
    /input companion does not match/u,
    `a source-input companion cannot verify another ${key}`,
  )
}

/**
 * The gate binds a unit-chapters manifest to the model's figures (URL and SHA-256) and to the
 * narrowing its layout applies: an emptied or invented record fails with an unchanged PDF.
 */
async function verifyUnitManifestBinding() {
  const definition = GOAL_BOOK_PUBLICATION_REGISTRY.find(({ edition }) => edition === 'unit-chapters-v1')!
  const published = goalBookPublicationPaths(definition)
  const directory = await mkdtemp(join(tmpdir(), 'skillpilot-unit-gate.'))
  try {
    const copy = goalBookPublicationPaths(definition, directory)
    for (const key of ['indexPath', 'modelPath', 'originalSourcesPath', 'pdfPath'] as const) await copyFile(published[key], copy[key])
    const tamper = async (change: (manifest: Record<string, unknown[]>) => void, pattern: RegExp) => {
      const manifest = JSON.parse(await readFile(published.renderManifestPath, 'utf8')) as Record<string, unknown[]>
      change(manifest)
      const raw = `${JSON.stringify(manifest, null, 2)}\n`
      await writeFile(copy.renderManifestPath, raw, 'utf8')
      const index = JSON.parse(await readFile(published.indexPath, 'utf8')) as { books: Array<{ bookId: string; pdf: { renderManifestSha256: string } }> }
      index.books.find(({ bookId }) => bookId === definition.bookId)!.pdf.renderManifestSha256 = `sha256:${createHash('sha256').update(raw).digest('hex')}`
      await writeFile(copy.indexPath, `${JSON.stringify(index, null, 2)}\n`, 'utf8')
      await assert.rejects(verifyPublishedGoalBook(copy, prerequisiteReductionContext), pattern)
    }
    await tamper((manifest) => { manifest.assets = manifest.assets.slice(1) }, /render manifest assets differ from the figures of the model/u)
    await tamper((manifest) => { manifest.assets = [] }, /render manifest assets differ from the figures of the model|closed schema/u)
    await tamper((manifest) => {
      manifest.narrowedBlocks = manifest.narrowedBlocks.length ? []
        : [{ anchor: (manifest.pages[0] as { anchor: string }).anchor, kind: 'formula', percent: 90 }]
    }, /render manifest narrowedBlocks differ from the layout of the model: block 1: recorded/u)
    const firstNarrowed = (JSON.parse(await readFile(published.renderManifestPath, 'utf8')) as { narrowedBlocks: Array<{ percent: number }> })
      .narrowedBlocks[0]
    if (firstNarrowed) {
      const changed = firstNarrowed.percent >= 75 ? firstNarrowed.percent - 5 : firstNarrowed.percent + 5
      await tamper((manifest) => { (manifest.narrowedBlocks[0] as { percent: number }).percent = changed },
        new RegExp(`narrowedBlocks differ from the layout of the model: .*recorded ${changed}%, measured ${firstNarrowed.percent}%`, 'u'))
    }
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}

// The recorded narrowing of formulas and tables must match the layout: same blocks, at most one point apart.
{
  const block = { anchor: 'goal-a', kind: 'formula', percent: 97 }
  assert.deepEqual(goalBookNarrowingDifferences([block], [block]), [])
  assert.deepEqual(goalBookNarrowingDifferences([block], [{ ...block, percent: 98 }]), [], 'one point is sub-pixel text width')
  assert.deepEqual(goalBookNarrowingDifferences([block], [{ ...block, percent: 99 }]), ['goal-a formula: recorded 97%, measured 99%'])
  assert.deepEqual(goalBookNarrowingDifferences([], [block]), ['block 1: recorded none, measured goal-a formula 97%'])
  assert.deepEqual(goalBookNarrowingDifferences([block], [{ ...block, kind: 'table' }]),
    ['block 1: recorded goal-a formula 97%, measured goal-a table 97%'])
}

// Edition unit-chapters-v1 (model 1.2): the model checks of the publication gate, without a published book.
// The full gate of the registered course book (sources, PDF, manifest v3) runs below with the real publication.
const unitModel = unitChaptersFixtureModel()
const unitModelRaw = `${JSON.stringify(unitModel, null, 2)}\n`
const unitDefinition = {
  bookId: unitModel.book.id, landscapeId: unitModel.book.landscapeId, edition: 'unit-chapters-v1',
  subject: 'mathematics' as const, artifactStem: unitModel.book.id, configPath: 'scripts/config/goal-books/fixture-course.json',
  language: 'en' as const,
}
const unitPublication = {
  bookId: unitModel.book.id, landscapeId: unitModel.book.landscapeId, edition: unitModel.book.edition,
  title: unitModel.book.title, locale: unitModel.book.locale, publicationMode: unitModel.book.publicationMode,
  pageCount: unitModel.pages.length, modelUrl: '/lernzielbuch/fixture.book-model.json', modelSha256: `sha256:${'a'.repeat(64)}`,
  modelDigest: unitModel.digest, pdfUrl: '/lernzielbuch/fixture.pdf',
}
assert.equal(verifyPublishedGoalBookModel(unitModelRaw, unitDefinition, unitPublication, unitModel).digest, unitModel.digest)
assert.throws(() => verifyPublishedGoalBookModel(unitModelRaw, { ...unitDefinition, edition: 'curricular-atomic-v1' },
  unitPublication, unitModel), /edition differs from the closed publication registry/u)
assert.throws(() => verifyPublishedGoalBookModel(unitModelRaw, { ...unitDefinition, language: 'de' },
  unitPublication, unitModel), /language differs from the closed publication registry/u, 'an English model cannot publish as a German edition')
assert.throws(() => verifyPublishedGoalBookModel(unitModelRaw, unitDefinition, { ...unitPublication, pageCount: 4 }, unitModel),
  /incompatible with the browser runtime/u)
assert.throws(() => verifyPublishedGoalBookModel(unitModelRaw.trimEnd(), unitDefinition, unitPublication, unitModel),
  /stale relative to its canonical config/u)
const unitWithLearnerKey = JSON.parse(unitModelRaw) as { pages: Array<Record<string, unknown>> }
unitWithLearnerKey.pages[0].mastery = 1
assert.throws(() => verifyPublishedGoalBookModel(JSON.stringify(unitWithLearnerKey), unitDefinition, unitPublication, unitModel),
  /incompatible with the browser runtime|closed JSON Schema|learner-private key/u)
assert.throws(() => verifyPublishedGoalBookModel(' '.repeat(8 * 1024 * 1024 + 1), unitDefinition, unitPublication, unitModel),
  /size budget/u)
console.log('Goal-book publication model checks passed for edition unit-chapters-v1 (fixture).')

const prerequisiteReductionContext = await loadVerifiedPrerequisiteReductionContext()
const verifiedBooks = await verifyPublishedGoalBooks(prerequisiteReductionContext)
assert.deepEqual(
  verifiedBooks.map(({ model }) => model.book.id),
  GOAL_BOOK_PUBLICATION_REGISTRY.map(({ bookId }) => bookId),
  'the real publication gate verifies every registered book in canonical order',
)
const applicabilityReportByLandscapeId = new Map(
  buildApplicabilityCompilation().reports.map((report) => [report.landscapeId, report] as const),
)
// A course book has no applicability across German states; the Gymnasium books must agree with the compiler.
verifiedBooks.filter(({ model }) => model.book.edition !== 'unit-chapters-v1').forEach(({ model }) => {
  const report = applicabilityReportByLandscapeId.get(model.book.landscapeId)
  assert.ok(report, `missing compiled applicability for ${model.book.landscapeId}`)
  const compiledJurisdictionsByGoalId = new Map(report.goals.map(({ goalId, compiledApplicability }) => [
    goalId,
    new Set(compiledApplicability.jurisdiction ?? []),
  ] as const))
  model.pages.forEach((page) => {
    const compiledJurisdictions = compiledJurisdictionsByGoalId.get(page.goalId)
    assert.ok(compiledJurisdictions, `missing compiled applicability for goal ${page.goalId}`)
    const unsupportedJurisdictions = (page.applicability ?? [])
      .map(({ jurisdiction }) => jurisdiction)
      .filter((jurisdiction) => !compiledJurisdictions.has(jurisdiction))
    assert.deepEqual(
      unsupportedJurisdictions,
      [],
      `${model.book.id} must not publish ${page.goalId} in a jurisdiction without compiled applicability`,
    )
  })
})
const courseBook = verifiedBooks.find(({ model }) => model.book.id === 'us-linear-algebra-mit-1806-aligned')
assert.ok(courseBook, 'the real publication contains the linear algebra course book')
assert.equal(courseBook.model.book.edition, 'unit-chapters-v1')
assert.ok(courseBook.index.books.some(({ bookId }) => bookId === 'us-linear-algebra-mit-1806-aligned'),
  'the publication index lists the course book, wherever the registry places it')
// One course in two languages: the German edition passes the same gate, page for page with the English one.
const germanCourseBook = verifiedBooks.find(({ model }) => model.book.id === 'us-linear-algebra-mit-1806-aligned-de')
assert.ok(germanCourseBook, 'the real publication contains the German edition of the course book')
assert.equal(germanCourseBook.model.book.locale, 'de-DE')
assert.equal(germanCourseBook.model.book.landscapeId, courseBook.model.book.landscapeId)
assert.deepEqual(germanCourseBook.model.pages.map(({ goalId, goalFingerprint }) => [goalId, goalFingerprint]),
  courseBook.model.pages.map(({ goalId, goalFingerprint }) => [goalId, goalFingerprint]),
  'both editions print the same goals in the same order, each bound to the same goal fingerprint')
await verifyUnitManifestBinding()
const verified = verifiedBooks.find(({ model }) => model.book.id === 'de-gym-mathematik-bundesweit')
assert.ok(verified, 'the real publication contains the registered mathematics atlas')
assert.equal(verified.model.book.id, 'de-gym-mathematik-bundesweit')
assert.equal(verified.model.pages.length, verified.index.books[0].pageCount)
assert.equal(verified.index.books[0].model.url, '/lernzielbuch/de-gym-mathematik-bundesweit.book-model.json')
assert.equal(verified.index.books[0].pdf.url, '/lernzielbuch/de-gym-mathematik-bundesweit.pdf')
const registryFixture = {
  schemaVersion: 1,
  books: [verified.index.books[0], {
    bookId: 'de-gym-physik-bundesweit',
    title: 'Lernzielbuch Physik – Gymnasium bundesweit',
    locale: 'de-DE',
    publicationMode: 'review' as const,
    pageCount: 429,
    model: {
      url: '/lernzielbuch/de-gym-physik-bundesweit.book-model.json',
      sha256: `sha256:${'a'.repeat(64)}`,
      modelDigest: `sha256:${'b'.repeat(64)}`,
    },
    pdf: {
      url: '/lernzielbuch/de-gym-physik-bundesweit.pdf',
      sha256: `sha256:${'c'.repeat(64)}`,
      renderManifestUrl: '/lernzielbuch/de-gym-physik-bundesweit.pdf.render-manifest.json',
      renderManifestSha256: `sha256:${'d'.repeat(64)}`,
    },
  }, ...verified.index.books.slice(2)],
}
assert.equal(
  parseGoalBookPublicationIndex(JSON.stringify(registryFixture)).books.length,
  GOAL_BOOK_PUBLICATION_REGISTRY.length,
  'the publication index contains every registered book',
)
const nationwideJurisdictions = [
  'DE-BB', 'DE-BE', 'DE-BW', 'DE-BY', 'DE-HB', 'DE-HE', 'DE-HH', 'DE-MV',
  'DE-NI', 'DE-NW', 'DE-RP', 'DE-SH', 'DE-SL', 'DE-SN', 'DE-ST', 'DE-TH',
]
for (const bookId of ['de-gym-chemie-bundesweit', 'de-gym-biologie-bundesweit']) {
  const atlas = verifiedBooks.find(({ model }) => model.book.id === bookId)
  assert.ok(atlas, `missing native nationwide publication ${bookId}`)
  const { model } = atlas
  assert.ok(model.pages.length > 0)
  assert.equal(model.pages.length, model.book.pageCount)
  assert.deepEqual(model.book.scope, { schoolForm: 'Gymnasium' }, 'the atlas is not restricted to one course profile or stage')
  assert.deepEqual(model.navigation.canonicalProjectionSource.scope, {
    jurisdiction: 'DE', schoolForm: 'Gymnasium', stage: 'CrossStage',
  })
  assert.equal(model.source.navigationOwnership, 'canonical-composition-view-v1')
  assert.ok(model.source.compositionViewManifestPath?.endsWith('.sources.json'))
  assert.equal(model.source.compositionViewPath, model.source.compositionViewManifestPath)
  assert.equal(model.source.navigationViewPath, model.navigation.canonicalProjectionSource.path)
  assert.ok(model.source.durationModelPolicyPath && model.source.durationModelPolicyDigest)
  assert.deepEqual([...new Set(model.source.compositionViewSources?.map(({ scope }) => scope.jurisdiction))].sort(), nationwideJurisdictions)
  assert.deepEqual([...new Set(model.pages.flatMap(({ applicability }) => (
    (applicability ?? []).map(({ jurisdiction }) => jurisdiction)
  )))].sort(), nationwideJurisdictions)
  assert.ok(model.pages.every(({ applicability }) => applicability && applicability.length > 0))

  // The unchanged publication gate already byte-binds this sidecar to the
  // current native inputs. Missing row-level evidence remains an honest gap.
  const sources = buildGoalBookOriginalSources(model)
  assert.equal(sources.bookId, bookId)
  assert.equal(sources.bookDigest, model.digest)
  assert.ok(sources.documents.length > 0 && sources.evidence.length > 0, 'the atlas exposes real original-source documents, not an empty placeholder')
  assert.ok(Object.values(sources.goals).some((rows) => rows.some(({ evidenceIds }) => evidenceIds.length > 0)))
  for (const page of model.pages) {
    const tuples = (page.applicability ?? []).flatMap(({ jurisdiction, scopes }) => (
      scopes.map((scope) => ({ jurisdiction, ...scope }))
    ))
    assert.deepEqual(sources.goals[page.goalId].map(({ jurisdiction, stage, durationModel, courseProfile }) => (
      { jurisdiction, stage, durationModel, courseProfile }
    )), tuples)
  }
}
assert.throws(
  () => parseGoalBookPublicationIndex(JSON.stringify({
    ...registryFixture,
    books: registryFixture.books.slice(0, 1),
  })),
  /complete publication registry/u,
  'removing a registered book fails the publication contract',
)
assert.throws(
  () => parseGoalBookPublicationIndex(JSON.stringify({
    ...registryFixture,
    books: registryFixture.books.map((entry, index) => index === 1
      ? { ...entry, bookId: 'unregistered-book' }
      : entry),
  })),
  /closed publication registry/u,
  'an unregistered publication fails closed',
)
assert.ok(
  serviceWorkerPrecacheGlobIgnores.includes('lernzielbuch/**'),
  'the large publication must not be added to the service-worker precache',
)

const tamperedRelationModel = (mutate: (url: URL) => void) => {
  const model = structuredClone(verified.model)
  const reference = model.pages
    .flatMap((page) => [...page.externalPrerequisites, ...page.externalReverseRequires])
    .find((candidate) => candidate.canonicalUrl !== null)
  assert.ok(reference?.canonicalUrl, 'the real publication must exercise canonical external relations')
  const url = new URL(reference.canonicalUrl)
  mutate(url)
  reference.canonicalUrl = url.toString()
  return model
}

assert.doesNotThrow(
  () => assertCanonicalRelationUrls(verified.model),
  'the current publication binds every external relation to its atlas and edition',
)
assert.throws(
  () => assertCanonicalRelationUrls(tamperedRelationModel((url) => url.searchParams.append('debug', '1'))),
  /unsafe canonical URL/u,
  'extra relation query parameters fail closed',
)
assert.throws(
  () => assertCanonicalRelationUrls(tamperedRelationModel((url) => (
    url.searchParams.append('landscape', verified.model.book.landscapeId)
  ))),
  /unsafe canonical URL/u,
  'duplicate relation query parameters fail closed',
)
assert.throws(
  () => assertCanonicalRelationUrls(tamperedRelationModel((url) => (
    url.searchParams.set('landscape', 'wrong-landscape')
  ))),
  /unsafe canonical URL/u,
  'relation links cannot silently select a different atlas',
)
assert.throws(
  () => assertCanonicalRelationUrls(tamperedRelationModel((url) => (
    url.searchParams.set('edition', 'wrong-edition')
  ))),
  /unsafe canonical URL/u,
  'relation links cannot silently select a different edition',
)
assert.throws(
  () => assertCanonicalRelationUrls(tamperedRelationModel((url) => {
    url.username = 'unexpected'
  })),
  /unsafe canonical URL/u,
  'relation links cannot carry credentials',
)

const physics = verifiedBooks.find(({ model }) => model.book.id === 'de-gym-physik-bundesweit')
assert.ok(physics, 'the real publication contains the registered Physics atlas')
const mathPrerequisites = physics.model.pages.flatMap(({ externalPrerequisites }) => (
  externalPrerequisites.filter(({ landscapeId }) => landscapeId === verified.model.book.landscapeId)
))
assert.ok(mathPrerequisites.length > 0, 'Physics exercises bound Mathematics prerequisite URLs')
assert.doesNotThrow(
  () => assertCanonicalRelationUrls(physics.model),
  'bound Mathematics prerequisites retain their own canonical landscape in the Physics publication',
)
for (const reference of mathPrerequisites) {
  assert.ok(reference.canonicalUrl)
  assert.equal(new URL(reference.canonicalUrl).searchParams.get('landscape'), verified.model.book.landscapeId)
}

const unboundPhysicsModel = structuredClone(physics.model)
unboundPhysicsModel.source.externalLandscapes = []
assert.throws(
  () => assertCanonicalRelationUrls(unboundPhysicsModel),
  /unbound canonical landscape/u,
  'a foreign canonical target requires an explicit bound source landscape',
)
const wrongPhysicsLandscapeModel = structuredClone(physics.model)
const mathPrerequisite = wrongPhysicsLandscapeModel.pages
  .flatMap(({ externalPrerequisites }) => externalPrerequisites)
  .find(({ landscapeId }) => landscapeId === verified.model.book.landscapeId)
assert.ok(mathPrerequisite?.canonicalUrl)
const wrongPhysicsLandscapeUrl = new URL(mathPrerequisite.canonicalUrl)
wrongPhysicsLandscapeUrl.searchParams.set('landscape', physics.model.book.landscapeId)
mathPrerequisite.canonicalUrl = wrongPhysicsLandscapeUrl.toString()
assert.throws(
  () => assertCanonicalRelationUrls(wrongPhysicsLandscapeModel),
  /unsafe canonical URL/u,
  'a bound Mathematics prerequisite cannot silently resolve to the Physics atlas',
)

const temporaryDirectory = await mkdtemp(join(tmpdir(), 'skillpilot-published-goal-book.'))
try {
  for (const subject of ['chemistry', 'biology']) {
    const definition = GOAL_BOOK_PUBLICATION_REGISTRY.find((entry) => entry.subject === subject)
    assert.ok(definition)
    const paths = goalBookPublicationPaths(definition)
    await assert.rejects(
      verifyPublishedGoalBook({
        ...paths,
        configPath: join(dirname(paths.configPath), 'missing-publication-input-companion.json'),
      }, prerequisiteReductionContext),
      /ENOENT.*missing-publication-input-companion\.inputs\.json/u,
      `${subject}: missing source-input companions must fail before artifact verification`,
    )
  }
  const staleSourcesPath = join(temporaryDirectory, 'stale.original-sources.json')
  await writeFile(staleSourcesPath, '{}\n', 'utf8')
  await assert.rejects(
    verifyPublishedGoalBook({
      ...defaultGoalBookPublicationPaths,
      originalSourcesPath: staleSourcesPath,
    }, prerequisiteReductionContext),
    /original sources are stale/u,
    'source changes cannot silently publish stale original-source links',
  )

  const browserIncompatibleModel = structuredClone(verified.model)
  browserIncompatibleModel.pages[0].description = 'x'.repeat(20_001)
  const browserIncompatibleModelPath = join(temporaryDirectory, 'browser-incompatible.book-model.json')
  await writeFile(browserIncompatibleModelPath, JSON.stringify(browserIncompatibleModel), 'utf8')
  await assert.rejects(
    verifyPublishedGoalBook({
      ...defaultGoalBookPublicationPaths,
      modelPath: browserIncompatibleModelPath,
    }, prerequisiteReductionContext),
    /BookModel is incompatible with the browser runtime/u,
    'publication runs the actual browser parser before native model and artifact checks',
  )

  const oversizedSourcesPath = join(temporaryDirectory, 'oversized.original-sources.json')
  await writeFile(oversizedSourcesPath, ' '.repeat(8 * 1024 * 1024 + 1), 'utf8')
  await assert.rejects(
    verifyPublishedGoalBook({
      ...defaultGoalBookPublicationPaths,
      originalSourcesPath: oversizedSourcesPath,
    }, prerequisiteReductionContext),
    /original sources exceed the browser runtime size budget/u,
    'original sources that the browser cannot load cannot pass publication',
  )

  const tamperedPdfPath = join(temporaryDirectory, 'tampered.pdf')
  await writeFile(tamperedPdfPath, '%PDF-1.7\nintentionally tampered\n%%EOF\n', 'latin1')
  await assert.rejects(
    verifyPublishedGoalBook({
      ...defaultGoalBookPublicationPaths,
      pdfPath: tamperedPdfPath,
    }, prerequisiteReductionContext),
    /PDF byte digest does not match index\.json/u,
    'a changed PDF fails closed before publication',
  )

  const oversizedModelPath = join(temporaryDirectory, 'oversized-model.json')
  await writeFile(oversizedModelPath, ' '.repeat((8 * 1024 * 1024) + 1), 'utf8')
  await assert.rejects(
    verifyPublishedGoalBook({
      ...defaultGoalBookPublicationPaths,
      modelPath: oversizedModelPath,
    }, prerequisiteReductionContext),
    /BookModel exceeds the browser runtime size budget/u,
    'a BookModel that the browser runtime cannot load fails the publication gate',
  )
} finally {
  await rm(temporaryDirectory, { force: true, recursive: true })
}

console.log('Published goal-book artifact and dependency-free build gate passed.')
