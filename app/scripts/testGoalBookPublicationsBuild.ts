import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { GOAL_BOOK_PUBLICATION_REGISTRY, type GoalBookPublicationDefinition } from '../src/utils/goalBookPublicationRegistry'
import { parseVerifiedGoalBookRuntimeModel } from '../src/utils/goalBookRuntime'
import {
  buildGoalBookPublications,
  carryForwardReleasedGoalBookPdf,
  goalBookBuildArtifactNames,
  goalBookPdfWithoutGenerationTime,
  verifyGoalBookPrintFonts,
} from './buildGoalBookPublications'
import { writeGoalBookRenderManifest } from './goalBookRenderer'
import { writeGoalBookUnitPdf } from './goalBookUnitRenderer'
import { UNIT_FIXTURE_FIGURE, UNIT_FIXTURE_FIGURE_URL, unitChaptersFixtureModel } from './testGoalBookUnitChaptersModel'
import { loadGoalBookBuildInputs, loadGoalBookUnitChaptersBuildInputs } from './goalBookModel'
import { loadVerifiedPrerequisiteReductionContext } from './prerequisiteReductionProof'
import {
  GOAL_BOOK_BUILD_CACHE_FILE,
  goalBookBuildCacheMatches,
  hashGoalBookBuildBytes,
  hashGoalBookBuildFile,
  promoteGoalBookBuildDirectory,
  readGoalBookBuildCache,
} from './goalBookBuildCache'

const temporaryRoot = await mkdtemp(join(tmpdir(), 'skillpilot-goal-book-build-test-'))
try {
  const fontCalls: string[] = []
  const reviewedFontMatch = async (family: string, style: string) => {
    fontCalls.push(`${family}/${style}`)
    return {
      family: family === 'Arial' ? 'Liberation Sans' : 'Liberation Mono',
      style,
      weight: style.includes('Bold') ? 200 : 80,
      slant: style.includes('Italic') ? 100 : 0,
    }
  }
  await verifyGoalBookPrintFonts(reviewedFontMatch)
  assert.deepEqual(fontCalls, [
    'Arial/Regular', 'Arial/Bold', 'Arial/Italic', 'Arial/Bold Italic',
    'Courier New/Regular', 'Courier New/Bold', 'Courier New/Italic', 'Courier New/Bold Italic',
  ], 'both reviewed print font families require all four real faces')
  for (const requested of ['Arial', 'Courier New']) {
    await assert.rejects(verifyGoalBookPrintFonts(async (family, style) => ({
      ...await reviewedFontMatch(family, style),
      ...(family === requested ? { family: 'Noto Sans' } : {}),
    })), (error: unknown) => error instanceof Error
      && error.message.includes(`print font mismatch: ${requested}`)
      && error.message.includes('Noto Sans')
      && error.message.includes('apt-get install fonts-liberation')
      && error.message.includes('dnf install liberation-sans-fonts liberation-mono-fonts'),
    'silent Noto fallback fails early with concrete installation guidance')
  }
  for (const missingFace of ['Bold', 'Italic', 'Bold Italic']) {
    await assert.rejects(verifyGoalBookPrintFonts(async (family, style) => ({
      ...await reviewedFontMatch(family, style),
      ...(style === missingFace ? { style: 'Regular', weight: 80, slant: 0 } : {}),
    })), /print font mismatch/u, `${missingFace} cannot silently resolve to the Regular face`)
  }
  await assert.rejects(verifyGoalBookPrintFonts(async () => {
    throw new Error('fc-match unavailable')
  }), /font preflight failed.*fc-match unavailable.*fontconfig/u)

  assert.deepEqual(GOAL_BOOK_PUBLICATION_REGISTRY.map(({ subject }) => subject), [
    'mathematics', 'physics', 'chemistry', 'biology', 'economics', 'mathematics', 'mathematics',
  ])
  assert.deepEqual(GOAL_BOOK_PUBLICATION_REGISTRY.map(({ edition }) => edition), [
    ...Array(5).fill('curricular-atomic-v1'), 'unit-chapters-v1', 'unit-chapters-v1',
  ], 'the five Gymnasium books keep their edition; the linear algebra course is the first unit-chapters book, in two editions')
  assert.deepEqual(GOAL_BOOK_PUBLICATION_REGISTRY.map(({ language }) => language), ['de', 'de', 'de', 'de', 'de', 'en', 'de'])
  assert.deepEqual(GOAL_BOOK_PUBLICATION_REGISTRY.filter((definition: GoalBookPublicationDefinition) => definition.listed === false).map(({ bookId }) => bookId),
    [], 'both course editions are listed since the course\'s locale is German')
  const names = GOAL_BOOK_PUBLICATION_REGISTRY.flatMap(goalBookBuildArtifactNames)
  assert.equal(names.length, GOAL_BOOK_PUBLICATION_REGISTRY.length * 4,
    'every registered book has model, original sources, PDF and render manifest')
  assert.equal(new Set(names).size, names.length, 'publication artifact names cannot collide')
  for (const definition of GOAL_BOOK_PUBLICATION_REGISTRY) {
    assert.ok(goalBookBuildArtifactNames(definition).includes(`${definition.artifactStem}.pdf`))
  }

  const biologyConfigPath = fileURLToPath(new URL(
    './config/goal-books/de-gym-biology-national-atlas.json',
    import.meta.url,
  ))
  const prerequisiteReductionContext = await loadVerifiedPrerequisiteReductionContext()
  const physicsConfigPath = fileURLToPath(new URL(
    './config/goal-books/de-gym-physics-national-atlas.json',
    import.meta.url,
  ))
  const physicsBook = (await loadGoalBookBuildInputs(physicsConfigPath, undefined, prerequisiteReductionContext)).model
  // Only the standalone upper-stage views contribute Sek II applicability.
  // CrossStage contributes the remaining lower-stage scope.
  const measurementScopes = (durationModel: 'G8' | 'G9' | null) =>
    ['GK', 'LK'].map(courseProfile => ({ stage: 'SekII', durationModel, courseProfile }))
  const bremen = { jurisdiction: 'DE-HB', scopes: measurementScopes(null) }
  assert.deepEqual(physicsBook.pages.find(page => page.goalId === 'ec183d9d-9d14-534c-a106-b788f3c8844a')?.applicability,
    [bremen, { jurisdiction: 'DE-NI', scopes: measurementScopes('G9') },
      { jurisdiction: 'DE-NW', scopes: [...measurementScopes('G8'), ...measurementScopes('G9')] }])
  assert.deepEqual(physicsBook.pages.find(page => page.goalId === 'fb45c7a0-61e2-553b-aeac-5c815b1870b7')?.applicability,
    [bremen])
  const restingPotentialPage = physicsBook.pages.find(
    (page) => page.goalId === 'db47ac91-7bb0-5ba3-b39d-e2d6fc98396e',
  )
  const diffusionPrerequisite = restingPotentialPage?.externalPrerequisites.find(
    ({ goalId }) => goalId === '5dd180f1-f1c8-5f76-9c9a-ea3fc3d921bf',
  )
  assert.equal(diffusionPrerequisite?.landscapeId, 'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0',
    'the actual Physics publication resolves its required Chemistry competency')
  assert.equal(diffusionPrerequisite?.canonicalUrl,
    'https://skillpilot.com/lernzielbuch?landscape=c436b994-8f44-5134-b9f8-0c9f5d6a5ba0&edition=curricular-atomic-v1#goal-5dd180f1-f1c8-5f76-9c9a-ea3fc3d921bf')
  assert.equal(physicsBook.pages.some(({ goalId }) => goalId === diffusionPrerequisite?.goalId), false,
    'a foreign prerequisite stays a linked competency rather than becoming a Physics book page')
  for (const goalId of ['677a192d-8bbe-57fc-bb7a-1c1ed5fba32b', 'd61ea362-f6c3-5eab-ac30-2d0e265ac0f6']) {
    assert.deepEqual(physicsBook.pages.find((page) => page.goalId === goalId)
      ?.applicability?.map(({ jurisdiction }) => jurisdiction), ['DE-BY'],
    'Bavarian acquisition goals must not receive unsupported country labels from containing views')
  }
  const biologyBook = (await loadGoalBookBuildInputs(biologyConfigPath, undefined, prerequisiteReductionContext)).model
  const biologyMethodsPage = biologyBook.pages.find(
    (page) => page.goalId === 'd97f6957-fbc9-569c-8648-f7df5eb9dfd8',
  )
  assert.equal(biologyMethodsPage?.visualization?.qaStatus, 'review_candidate',
    'an active Biology image must be bound to its current QA record in the review book')
  assert.equal(biologyMethodsPage?.visualization?.approvedForPublication, false,
    'machine image review must not imply human publication approval')

  // The course book: chapters from its declared units, pages for goals and released assessments only.
  const courseBook = (await loadGoalBookUnitChaptersBuildInputs(fileURLToPath(new URL(
    './config/goal-books/us-linear-algebra-mit-1806-aligned.json', import.meta.url,
  )), undefined, prerequisiteReductionContext)).model
  assert.equal(courseBook.book.edition, 'unit-chapters-v1')
  assert.equal(courseBook.book.locale, 'en-US')
  assert.ok(courseBook.pages.every(({ assessment }) => !assessment || assessment.reviewStatus === 'released'),
    'a draft assessment never reaches the course book')
  assert.ok(courseBook.chapters.some(({ parentChapterId }) => parentChapterId !== null), 'the parts nest their units')
  const courseRuntime = await parseVerifiedGoalBookRuntimeModel(new TextEncoder().encode(JSON.stringify(courseBook)).buffer,
    hashGoalBookBuildBytes(new TextEncoder().encode(JSON.stringify(courseBook))))
  assert.equal(courseRuntime.pages.length, courseBook.pages.length, 'the browser reads the course book')
  assert.ok(courseBook.pages.every(({ linkedMaterial }) => linkedMaterial.every(({ lang }) => lang === undefined)),
    'the English edition marks no lecture as foreign')
  // The German edition: the same course in the main fields, the edition of the course's own locale.
  const germanCourseBook = (await loadGoalBookUnitChaptersBuildInputs(fileURLToPath(new URL(
    './config/goal-books/us-linear-algebra-mit-1806-aligned-de.json', import.meta.url,
  )), undefined, prerequisiteReductionContext)).model
  assert.equal(germanCourseBook.book.id, 'us-linear-algebra-mit-1806-aligned-de')
  assert.equal(germanCourseBook.book.locale, 'de-DE')
  assert.equal(germanCourseBook.book.title, 'Lineare Algebra · angelehnt an MIT 18.06 (MIT OpenCourseWare)')
  assert.equal(germanCourseBook.book.linkedMaterialNotice, 'Die verlinkten Vorlesungen von Prof. Gilbert Strang und das Übungsmaterial stammen von MIT OpenCourseWare (CC BY-NC-SA 4.0), sind englischsprachig, gehören nicht zu diesem Buch und behalten ihre eigenen Bedingungen. SkillPilot steht in keiner Verbindung zum MIT und wird vom MIT nicht empfohlen.',
    'the German cover carries the approved notice of the concept, naming the lecturer')
  assert.equal(courseBook.book.linkedMaterialNotice, undefined, 'the English book keeps its derived notice')
  assert.deepEqual(germanCourseBook.pages.map(({ goalId, goalFingerprint }) => [goalId, goalFingerprint]),
    courseBook.pages.map(({ goalId, goalFingerprint }) => [goalId, goalFingerprint]),
    'both editions print the same goals in the same order, bound to the same goal fingerprints')
  assert.deepEqual(germanCourseBook.chapters.map(({ chapterId }) => chapterId), courseBook.chapters.map(({ chapterId }) => chapterId))
  // Since S2 (1 Dec 2026) the course unit is declared on its root cluster, so its chapter anchor is that cluster's ID.
  const courseUnitChapter = 'unit:a8a56fa9-3f55-57fc-ab16-963750ebce0e'
  assert.deepEqual([germanCourseBook, courseBook].map(({ chapters }) => chapters.find(({ chapterId }) => chapterId === courseUnitChapter)?.label),
    ['Lineare Algebra', 'Linear Algebra'], 'each edition names the course unit in its own language')
  assert.ok(germanCourseBook.pages.some(({ linkedMaterial }) => linkedMaterial.length > 0)
    && germanCourseBook.pages.every(({ linkedMaterial }) => linkedMaterial.every(({ lang }) => lang === 'en')),
  'the German edition marks the MIT lectures as English')

  const economicsConfigPath = fileURLToPath(new URL(
    './config/goal-books/de-gym-economics-current-canonical.json',
    import.meta.url,
  ))
  const economicsConfig = JSON.parse(await readFile(economicsConfigPath, 'utf8'))
  const economicsLedger = JSON.parse(await readFile(fileURLToPath(new URL(
    `../../${economicsConfig.semanticKindLedgerPath}`,
    import.meta.url,
  )), 'utf8')) as { decisions: Array<{ goalId: string; semanticKind: string }> }
  const economicsBook = (await loadGoalBookBuildInputs(economicsConfigPath, undefined, prerequisiteReductionContext)).model
  // A goal that rests belongs to no course: it hangs in no cluster of the catalog and so has no page in the book.
  const restingEconomicsIds = new Set((JSON.parse(await readFile(fileURLToPath(new URL(
    `../../${economicsConfig.landscapePath}`, import.meta.url,
  )), 'utf8')) as { goals: Array<{ id: string; extendedData?: { applicabilityProjection?: string } }> }).goals
    .filter(({ extendedData }) => extendedData?.applicabilityProjection === 'excluded').map(({ id }) => id))
  const expectedEconomicsIds = economicsLedger.decisions
    .filter(({ goalId, semanticKind }) => semanticKind === 'curricularAtomic' && !restingEconomicsIds.has(goalId))
    .map(({ goalId }) => goalId).sort()
  assert.deepEqual(economicsBook.pages.map(({ goalId }) => goalId).sort(), expectedEconomicsIds,
    'the registered Economics book covers exactly the current curricular atoms, excluding orientation, memory and assessments')
  const economicsBytes = new TextEncoder().encode(JSON.stringify(economicsBook))
  const economicsRuntimeBook = await parseVerifiedGoalBookRuntimeModel(
    economicsBytes.buffer,
    hashGoalBookBuildBytes(economicsBytes),
  )
  assert.deepEqual(economicsRuntimeBook.pages.map(({ goalId }) => goalId).sort(), expectedEconomicsIds,
    'the browser accepts every current Economics page through the verified single-view publication contract')
  assert.equal(economicsBook.book.publicationMode, 'review',
    'the catalog entry does not imply human release or completed Economics M7')
  assert.match(economicsBook.book.title, /Review-Ausgabe/u,
    'the Economics PDF cover must visibly identify the review edition')
  assert.ok(economicsBook.pages.every(({ evidenceReview }) => !evidenceReview),
    'like the other school subjects, the book carries no evidence: it stands in the central register')
  for (const { visualization } of economicsBook.pages) {
    if (visualization) assert.equal(visualization.approvedForPublication, false,
      'machine Economics image review must retain the separate human publication gate')
  }

  // A rebuild keeps the released bytes of an unchanged book: two renders differ only in their dates.
  assert.equal(goalBookPdfWithoutGenerationTime(Buffer.from("/CreationDate (D:20261130223922+01'00')\n%M source-sha256=" + 'ab'.repeat(32), 'latin1'))
    .toString('latin1'), "/CreationDate (D:00000000000000+00'00')\n%M source-sha256=" + '0'.repeat(64))
  const fixtureModel = unitChaptersFixtureModel()
  const fixtureModelBytes = `${JSON.stringify(fixtureModel, null, 2)}\n`
  const renderFixture = async (directory: string, modelBytes = fixtureModelBytes) => {
    await mkdir(directory)
    const paths = { modelPath: join(directory, 'model.json'), originalSourcesPath: join(directory, 'sources.json'),
      pdfPath: join(directory, 'book.pdf'), renderManifestPath: join(directory, 'book.pdf.render-manifest.json') }
    await writeFile(paths.modelPath, modelBytes)
    await writeFile(paths.originalSourcesPath, '{}\n')
    await writeGoalBookRenderManifest(await writeGoalBookUnitPdf(fixtureModel, paths.pdfPath, {
      feedbackBaseUrl: 'https://skillpilot.com/lernziel-feedback',
      visualizations: new Map([[UNIT_FIXTURE_FIGURE_URL, { publicPath: UNIT_FIXTURE_FIGURE_URL, contentType: 'image/svg+xml' as const,
        body: Buffer.from(UNIT_FIXTURE_FIGURE), sha256: hashGoalBookBuildBytes(UNIT_FIXTURE_FIGURE) }]]),
    }), paths.renderManifestPath)
    return paths
  }
  const released = await renderFixture(join(temporaryRoot, 'released'))
  const releasedPdfSha256 = await hashGoalBookBuildFile(released.pdfPath)
  await new Promise((done) => setTimeout(done, 1_100))
  const rebuilt = await renderFixture(join(temporaryRoot, 'rebuilt'))
  assert.notEqual(await hashGoalBookBuildFile(rebuilt.pdfPath), releasedPdfSha256, 'a fresh render carries a new generation time')
  assert.equal(await carryForwardReleasedGoalBookPdf(released, rebuilt), true)
  assert.equal(await hashGoalBookBuildFile(rebuilt.pdfPath), releasedPdfSha256, 'the rebuilt book keeps the SHA-256 of its released PDF')
  assert.equal(await hashGoalBookBuildFile(rebuilt.renderManifestPath), await hashGoalBookBuildFile(released.renderManifestPath))
  const changed = await renderFixture(join(temporaryRoot, 'changed'), fixtureModelBytes.replace('"review"', '"review" '))
  assert.equal(await carryForwardReleasedGoalBookPdf(released, changed), false, 'a changed model is rendered anew')
  const tampered = await readFile(released.pdfPath)
  tampered[Math.floor(tampered.length / 2)] ^= 1
  await writeFile(released.pdfPath, tampered)
  assert.equal(await carryForwardReleasedGoalBookPdf(released, await renderFixture(join(temporaryRoot, 'after-tamper'))), false,
    'a released PDF that differs beyond its dates is not carried forward')
  assert.equal(await carryForwardReleasedGoalBookPdf({ ...released, pdfPath: join(temporaryRoot, 'missing.pdf') }, rebuilt), false)

  const cached = join(temporaryRoot, 'cached')
  await mkdir(cached)
  const filenames = ['model.json', 'sources.json', 'book.pdf', 'manifest.json']
  for (const name of filenames) await writeFile(join(cached, name), `original ${name}`)
  const inputDigest = hashGoalBookBuildBytes('current model + original sources + renderer + tools + font bytes')
  const outputs = Object.fromEntries(await Promise.all(filenames.map(async (name) => [
    name, await hashGoalBookBuildFile(join(cached, name)),
  ])))
  const entry = { inputDigest, outputs }
  assert.equal(await goalBookBuildCacheMatches(entry, inputDigest, cached, filenames), true)
  assert.equal(await goalBookBuildCacheMatches(entry, hashGoalBookBuildBytes('changed source'), cached, filenames), false)
  assert.equal(await goalBookBuildCacheMatches(undefined, inputDigest, cached, filenames), false)
  assert.equal(await goalBookBuildCacheMatches({ ...entry, outputs: { ...outputs, extra: 'digest' } }, inputDigest, cached, filenames), false)

  for (const name of filenames) {
    await writeFile(join(cached, name), `tampered ${name}`)
    assert.equal(await goalBookBuildCacheMatches(entry, inputDigest, cached, filenames), false, `${name} cannot bypass content verification`)
    await rm(join(cached, name))
    assert.equal(await goalBookBuildCacheMatches(entry, inputDigest, cached, filenames), false, `${name} is mandatory`)
    await writeFile(join(cached, name), `original ${name}`)
  }
  await rm(join(cached, 'book.pdf'))
  await symlink(join(cached, 'model.json'), join(cached, 'book.pdf'))
  assert.equal(await goalBookBuildCacheMatches(entry, inputDigest, cached, filenames), false, 'symlinks cannot become published artifacts')
  await rm(join(cached, 'book.pdf'))
  await writeFile(join(cached, 'book.pdf'), 'original book.pdf')

  assert.deepEqual(await readGoalBookBuildCache(cached), { schemaVersion: 1, books: {} })
  await writeFile(join(cached, GOAL_BOOK_BUILD_CACHE_FILE), '{invalid')
  assert.deepEqual(await readGoalBookBuildCache(cached), { schemaVersion: 1, books: {} })
  const receipt = { schemaVersion: 1, books: { fixture: entry } }
  await writeFile(join(cached, GOAL_BOOK_BUILD_CACHE_FILE), JSON.stringify(receipt))
  assert.deepEqual(await readGoalBookBuildCache(cached), receipt)

  const output = join(temporaryRoot, 'published')
  const staging = join(temporaryRoot, 'staging')
  await mkdir(output)
  await mkdir(staging)
  await writeFile(join(output, 'index.json'), 'previous complete publication')
  await writeFile(join(staging, 'index.json'), 'new validated publication')
  await promoteGoalBookBuildDirectory(staging, output, ['index.json'])
  assert.equal(await readFile(join(output, 'index.json'), 'utf8'), 'new validated publication')
  assert.ok(!(await readdir(temporaryRoot)).some((name) => name.startsWith('.goal-book-previous-')))

  // Simulate the final staging rename failing after the previous directory was moved.
  await assert.rejects(promoteGoalBookBuildDirectory(join(temporaryRoot, 'missing-stage'), output, ['index.json']))
  assert.equal(await readFile(join(output, 'index.json'), 'utf8'), 'new validated publication', 'failed promotion restores the previous complete publication')
  assert.ok(!(await readdir(temporaryRoot)).some((name) => name.startsWith('.goal-book-previous-')))

  await mkdir(staging)
  await writeFile(join(staging, 'index.json'), 'would replace')
  await writeFile(join(output, 'teacher-notes.txt'), 'unrelated user file')
  await assert.rejects(promoteGoalBookBuildDirectory(staging, output, ['index.json']), /unrelated publication files/u)
  assert.equal(await readFile(join(output, 'teacher-notes.txt'), 'utf8'), 'unrelated user file')
  assert.equal(await readFile(join(output, 'index.json'), 'utf8'), 'new validated publication')

  await assert.rejects(buildGoalBookPublications({ outputDirectory: '/' }), /dedicated generated publication directory/u)
  const badBrowserOutput = join(temporaryRoot, 'bad-browser-output')
  await assert.rejects(buildGoalBookPublications({ outputDirectory: badBrowserOutput, chromiumExecutablePath: join(temporaryRoot, 'missing-chromium') }))
  assert.ok(!(await readdir(temporaryRoot)).includes('.bad-browser-output.build-lock'), 'preflight failure releases the lock')
  const concurrentOutput = join(temporaryRoot, 'concurrent')
  await mkdir(join(temporaryRoot, '.concurrent.build-lock'))
  await assert.rejects(buildGoalBookPublications({ outputDirectory: concurrentOutput }), /Another goal-book build holds/u)
  assert.ok((await readdir(temporaryRoot)).includes('.concurrent.build-lock'), 'a competing build never removes the original lock')

  console.log('Goal-book publication build tests passed (reviewed font families/faces, registry, hashes, carried-forward released PDFs, missing/tampered artifacts, cache receipts, rollback, unrelated-file protection and locks)')
} finally {
  await rm(temporaryRoot, { recursive: true, force: true })
}
