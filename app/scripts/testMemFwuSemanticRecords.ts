import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  emptyCounts,
  readGoalSemantics,
  readGoalVisualizationAssets,
  writeGoalVisualizationSemantics,
  writeLandscapeSemantics,
  writeMappingSemantics,
  writeProfile,
  writeSourceSemantics,
  writeViewSemantics,
} from './memFwuRoundtrip'
import {
  readRdfModel,
  reconstructMappings,
  reconstructSemantic,
  reconstructSourceGoalReferences,
  reconstructViews,
  validateSemanticReconstruction,
} from './semanticMemFwuRoundtrip'

const repositoryRoot = fileURLToPath(new URL('../../', import.meta.url))
const archiveRoot = 'semantic-record-regression'
// The semantic reconstruction only reads inputs inside the repository.
await mkdir(join(repositoryRoot, 'tmp'), { recursive: true })
const directory = await mkdtemp(join(repositoryRoot, 'tmp', 'semantic-records-'))
const readJson = async (path: string) => JSON.parse(await readFile(resolve(repositoryRoot, path), 'utf8'))
const entry = (path: string, data: unknown) => {
  const text = JSON.stringify(data)
  return { path: `${archiveRoot}/${path}`, text, content: null, uncompressedBytes: Buffer.byteLength(text), sha256: null }
}
const serializable = (value: unknown): unknown => JSON.parse(JSON.stringify(value))
const decisionSet = (records: Array<Record<string, unknown>>) => records
  .map((record): Record<string, unknown> => ({ ...record, canonicalGoalIds: [...record.canonicalGoalIds as string[]].sort() }))
  .sort((left, right) => String(left.sourceGoalId).localeCompare(String(right.sourceGoalId)))

const testVisualizationLanguages = async () => {
  const primary = (index: number) => ({
    role: 'illustration', provider: 'SkillPilot', title: 'Kreis', description: 'Ein Kreis',
    altText: 'Roter Kreis', lang: index === 2 ? 'de-1996' : 'de', license: 'CC BY', reviewStatus: 'reviewed',
  })
  const english = { titleEn: 'Circle', descriptionEn: 'A circle', altTextEn: 'Red circle' }
  const englishEdition = { ...english, urlEn: '/assets/goal-3.en.png', reviewStatusEn: 'pilot' }
  const goals = [english, {}, { altTextEn: 'Only alt text' }, englishEdition].map((translation, index) => {
    const id = `goal-${index}`
    const image = {
      type: 'goal-visualization', resourceType: 'image', skillpilotId: id,
      url: `/assets/${id}.png`, ...primary(index), ...translation,
    }
    return {
      id, tags: [], examples: [], competencyRefs: [], contains: [], requires: [],
      resourceLinks: [{ type: 'video', titleEn: 'Other link' }, image],
    }
  })
  const assets = goals.map(({ id }, index) => ({
    goalId: id, order: 1, skillpilotId: id, packagePath: `assets/${id}.png`, publicUrl: `/assets/${id}.png`,
    mediaType: 'image/png', bytes: id.length, sha256: createHash('sha256').update(id).digest('hex'), ...primary(index),
  }))
  const entries = [
    entry('data/canonical/test.landscape.json', { goals }),
    entry('data/resources/goal-visualizations.json', { schemaVersion: 1, assets }),
    entry('data/sources/source-goal-references.json', { schemaVersion: 1, sourceGoalReferenceCount: 0, sources: [] }),
    entry('data/cards/card-index.json', { decks: [] }),
    ...assets.map(({ packagePath, goalId }) => ({
      path: `${archiveRoot}/${packagePath}`, text: goalId, content: null, uncompressedBytes: goalId.length, sha256: null,
    })),
  ]
  for (const { path, text } of entries) {
    await mkdir(dirname(join(directory, path)), { recursive: true })
    await writeFile(join(directory, path), text)
  }
  const zipPath = join(directory, 'images.zip')
  execFileSync('zip', ['-q', zipPath, ...entries.map(({ path }) => path)], { cwd: directory, stdio: 'ignore' })
  const initialZipSha256 = createHash('sha256').update(await readFile(zipPath)).digest('hex')
  const lines: string[] = []
  const write = (line: string) => lines.push(line)
  const semantics = readGoalSemantics(archiveRoot, entries)
  writeLandscapeSemantics(write, archiveRoot, entries, emptyCounts(), semantics.goalClassifications)
  writeGoalVisualizationSemantics(write, archiveRoot, readGoalVisualizationAssets(archiveRoot, entries), emptyCounts(), semantics)
  const rdfPath = join(directory, archiveRoot, 'images.nt')
  const checkImages = async (triples: string[], expected: boolean, referenceExpected = expected) => {
    await writeFile(rdfPath, triples.join(''))
    const { model, sha256 } = await readRdfModel(rdfPath)
    const reconstruction = reconstructSemantic(model)
    const { checks } = validateSemanticReconstruction({
      zipPath, rdfPath, outDir: directory, model, reconstruction, initialRdfSha256: sha256, initialZipSha256,
    })
    for (const [id, passes] of [
      ['semantic-goal-fields-match', expected], ['semantic-goal-visualization-metadata-match', referenceExpected],
    ] as const) {
      const check = checks.find((result) => result.id === id)
      assert.equal(check?.passed, passes, `${id}: ${check?.details}`)
    }
    assert.ok(checks.find((result) => result.id === 'semantic-goal-visualization-resource-index-match')?.passed)
    if (expected) {
      assert.deepEqual(reconstruction.landscape.goals, goals)
      const german = reconstruction.goalVisualizations.find((record) => record.goalId === 'goal-1')!
      for (const field of Object.keys(english)) assert.ok(!Object.hasOwn(german, field))
    }
  }
  await checkImages(lines, true)
  await checkImages([...lines].reverse(), true)
  await checkImages(lines.map((line) => line.replace('"@de .', '" .')), true)
  await checkImages(lines.filter((line) => !line.includes('"Red circle"@en')), false)
  await checkImages(lines.map((line) => line.replace(/"(Circle|A circle)"@en/u,
    (_, value) => value === 'Circle' ? '"A circle"@en' : '"Circle"@en')), false)
  await checkImages(lines.map((line) => line.replace('"A circle"@en', '"A square"@en')), false)
  // The reference does not carry the English edition of a picture, so a lost or changed one shows in the fields of the goal.
  for (const [carried, changed] of [
    ['/assets/goal-3.en.png', '/assets/goal-3.other.png'], ['\\"reviewStatusEn\\":\\"pilot\\"', '\\"reviewStatusEn\\":\\"approved\\"'],
  ]) {
    assert.ok(lines.some((line) => line.includes(carried)), carried)
    await checkImages(lines.map((line) => line.replace(carried, changed)), false, true)
  }
}

try {
  await testVisualizationLanguages()
  const views = [entry('data/views/regression.view.json', {
    viewId: 'projection-role-regression', landscapeId: 'math', scope: { stage: 'SekII' },
    rootNodes: [{ kind: 'structure', id: 'root', label: 'Prerequisites and targets', children: [
      { kind: 'canonicalSubtree', goalId: 'foundation', projectionRole: 'prerequisiteOnly' },
      { kind: 'goalEntry', goalId: 'foundation-exception', projectionRole: 'target' },
      { kind: 'goalEntry', goalId: 'ordinary-target' },
    ] }],
  }), entry('data/views/partial-order.view.json', {
    $schema: 'https://skillpilot.com/schemas/composition-view/v1.2/composition-view.schema.json',
    viewFormatVersion: '1.2', language: 'de', title: 'Teilordnung', viewId: 'partial-order', landscapeId: 'math',
    scope: { schoolForm: 'Gymnasium', stage: 'SekII' },
    rootNodes: [{ kind: 'structure', id: 'course', label: 'Kurs', childOrder: { after: [{ unit: 'b', after: 'a' }] },
      children: [
        { kind: 'structure', id: 'a', label: 'Vorbereitung', childOrder: { after: [] },
          children: [{ kind: 'goalEntry', goalId: 'foundation', projectionRole: 'prerequisiteOnly', acquisitionPlacement: true }] },
        { kind: 'structure', id: 'b', label: 'Anwendung', children: [
          { kind: 'goalEntry', goalId: 'explicit', projectionRole: 'target' },
          { kind: 'goalEntry', goalId: 'default' },
        ] },
        { kind: 'structure', id: 'c', label: 'Ausblick', children: [] },
      ],
    }],
  }), entry('data/views/de-bb-sekii-gk.view.json', await readJson(
    'curricula/DE/Gymnasium/composition-views/mathematik/de-bb-sekii-gk.view.json',
  ))]
  const unsupported = [
    await readJson('contracts/composition-view/v1.3/examples/extensions/neutral.view.json'),
    { viewFormatVersion: '1.3' },
    { $schema: 'https://skillpilot.com/schemas/composition-view/v1.3/composition-view.schema.json' },
    { viewFormatVersion: '1.0', electionGroups: [] },
    { viewFormatVersion: '1.0', historicalAssessmentPlacements: {} },
    { viewFormatVersion: '1.0', rootNodes: [{ kind: 'structure', extension: {} }] },
  ]
  for (const view of unsupported) {
    assert.throws(() => writeViewSemantics(() => {}, archiveRoot, [entry('data/views/unsupported.view.json', view)],
      emptyCounts(), { semanticIris: true }), /composition view format 1\.3 is unsupported/u)
  }
  for (const view of [
    await readJson('contracts/composition-view/v1.4/examples/units/units-lk.view.json'),
    { viewFormatVersion: '1.4' },
    { $schema: 'https://skillpilot.com/schemas/composition-view/v1.4/composition-view.schema.json' },
    { viewFormatVersion: '1.0', learningUnitCoverage: 'complete' },
    { viewFormatVersion: '1.0', rootNodes: [{ kind: 'structure', learningUnit: {} }] },
  ]) {
    assert.throws(() => writeViewSemantics(() => {}, archiveRoot, [entry('data/views/unsupported.view.json', view)],
      emptyCounts(), { semanticIris: true }), /composition view format 1\.4 is unsupported/u)
  }
  const markedRdf = join(directory, 'unsupported-view.nt')
  const sp = 'https://skillpilot.de/ns/roundtrip#'
  const type = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type'
  const root = '<urn:legacy:marked-view>'
  const child = '<urn:legacy:marked-child>'
  for (const [owner, predicate, literal] of [
    [root, 'compositionViewFormatVersion', '1.3'],
    [root, 'compositionViewHistoricalAssessmentPlacementsJson', '{}'],
    [child, 'compositionNodeExtensionJson', '{}'],
  ]) {
    await writeFile(markedRdf, [
      `${root} <${type}> <${sp}CompositionView> .`,
      `${root} <${sp}hasCompositionChild> ${child} .`,
      `${owner} <${sp}${predicate}> ${JSON.stringify(literal)} .`,
    ].join('\n') + '\n')
    const { model } = await readRdfModel(markedRdf)
    assert.throws(() => reconstructViews(model), /composition view format 1\.3 is unsupported/u)
  }
  await writeFile(markedRdf, [
    `${root} <${type}> <${sp}CompositionView> .`,
    `${root} <${sp}compositionViewFormatVersion> "1.4" .`,
  ].join('\n') + '\n')
  const unitModel = (await readRdfModel(markedRdf)).model
  assert.throws(() => reconstructViews(unitModel), /composition view format 1\.4 is unsupported/u)
  // The fields of 1.4 under an older header are refused too, never silently dropped.
  for (const [owner, predicate, literal] of [
    [root, 'compositionViewLearningUnitCoverage', 'complete'],
    [root, 'learningUnitCoverage', 'partial'],
    [child, 'compositionNodeLearningUnitJson', '{}'],
    [child, 'learningUnit', '{}'],
  ]) {
    await writeFile(markedRdf, [
      `${root} <${type}> <${sp}CompositionView> .`,
      `${root} <${sp}compositionViewFormatVersion> "1.0" .`,
      `${root} <${sp}hasCompositionChild> ${child} .`,
      `${owner} <${sp}${predicate}> ${JSON.stringify(literal)} .`,
    ].join('\n') + '\n')
    const relabelled = (await readRdfModel(markedRdf)).model
    assert.throws(() => reconstructViews(relabelled), /composition view format 1\.4 is unsupported/u, predicate)
  }

  const reviewPaths = [
    ['DE-BW', 'de-bw_math_upper_secondary_bf17_bounded_source.review.json'],
    ['DE-RP', 'rp_math_upper_secondary_source_extraction_to_canonical_math.review.json'],
  ] as const
  const reviews = await Promise.all(reviewPaths.map(async ([state, filename]) => {
    const data = await readJson(`curricula/DE/Gymnasium/mapping/${state}/upper-secondary/${filename}`)
    return entry(`data/mappings/${state}/upper/${filename}`, data)
  }))
  const lines: string[] = []
  const counts = emptyCounts()
  writeViewSemantics((line) => lines.push(line), archiveRoot, views, counts, { semanticIris: true })
  writeMappingSemantics((line) => lines.push(line), archiveRoot, reviews, counts, { semanticIris: true })
  const rdfPath = join(directory, 'records.nt')
  await writeFile(rdfPath, `${lines.join('\n')}\n`)
  const { model } = await readRdfModel(rdfPath)
  const reconstructedViews = reconstructViews(model)
  for (const view of views) {
    assert.deepEqual(serializable(reconstructedViews[view.path]), JSON.parse(view.text),
      `RDF reconstruction must retain exact explicit and omitted projection roles: ${view.path}`)
  }
  const { reviewDecisions } = reconstructMappings(model)
  for (const review of reviews) {
    const original = JSON.parse(review.text)
    assert.deepEqual(decisionSet(reviewDecisions[review.path] as Array<Record<string, unknown>>),
      decisionSet(original.decisions ?? original.mappings),
      `RDF reconstruction must retain complete BF17/RP review evidence: ${review.path}`)
  }

  // Reused raw IDs belong to separately versioned source artifacts. A mapping
  // can deliberately bind more than one version, but cannot acquire an unbound one.
  const collection = (version: string) => ({
    artifactPath: `data/sources/source-extractions/${version}.json`,
    extractionId: 'same-extraction-id', jurisdiction: 'DE-HE', stage: 'SekII', subject: 'Mathematik',
    sourceLandscapeId: 'same-source-landscape',
    sourceDocuments: [{ key: 'primary', title: `Official ${version}`, url: `https://official.example/${version}`,
      landingUrl: null, role: 'primary', official: true }],
    sourceGoals: [{ sourceGoalId: 'shared-clause', title: `Clause ${version}`, sourceText: `Different text ${version}`,
      sourceTextSha256: createHash('sha256').update(`Different text ${version}`).digest('hex'),
      sourceDocumentKey: 'primary', sourceDocumentUrl: `https://official.example/${version}`,
      phase: null, courseLevel: null, category: null }],
  })
  const versionedSources = [collection('v1'), collection('v2'), collection('unbound')]
  const firstMappingPath = 'data/mappings/DE-HE/upper/versions.review.json'
  const secondMappingPath = 'data/mappings/DE-HE/upper/other.review.json'
  const versionedIndex = {
    schemaVersion: 2, note: 'Version-bound source fixture', sourceGoalReferenceCount: 3,
    sources: versionedSources,
    mappingSourceBindings: [
      { mappingPath: firstMappingPath, sourceArtifactPaths: versionedSources.slice(0, 2).map((source) => source.artifactPath) },
      { mappingPath: secondMappingPath, sourceArtifactPaths: [versionedSources[2].artifactPath] },
    ],
  }
  const sourceEntryPath = 'data/sources/source-goal-references.json'
  const mappingEntries = [firstMappingPath, secondMappingPath].map((path) => entry(path, {
    decisions: [{ sourceGoalId: 'shared-clause', canonicalGoalIds: [], decision: 'mapped' }],
  }))
  const versionedEntries = [entry(sourceEntryPath, versionedIndex), ...mappingEntries,
    ...versionedSources.map((source) => entry(source.artifactPath, { extractionId: source.extractionId }))]
  const versionedLines: string[] = []
  writeSourceSemantics((line) => versionedLines.push(line), archiveRoot, versionedEntries, emptyCounts(),
    { includeSourceIndexSummary: false })
  writeMappingSemantics((line) => versionedLines.push(line), archiveRoot, versionedEntries, emptyCounts(),
    { semanticIris: true })
  const versionedRdfPath = join(directory, 'versioned-sources.nt')
  await writeFile(versionedRdfPath, `${versionedLines.join('\n')}\n`)
  const versionedModel = (await readRdfModel(versionedRdfPath)).model
  const reconstructedSources = reconstructSourceGoalReferences(versionedModel)
  assert.equal(reconstructedSources.schemaVersion, 2)
  assert.equal(reconstructedSources.note, versionedIndex.note)
  assert.equal(reconstructedSources.sourceGoalReferenceCount, 3)
  assert.deepEqual(reconstructedSources.mappingSourceBindings, versionedIndex.mappingSourceBindings)
  assert.deepEqual(reconstructedSources.sources.map((source) => ({
    artifactPath: source.artifactPath, extractionId: source.extractionId,
    documentUrl: source.sourceDocuments[0].url, sourceText: source.sourceGoals[0].sourceText,
    sourceGoalId: source.sourceGoals[0].sourceGoalId,
  })), versionedSources.map((source) => ({
    artifactPath: source.artifactPath, extractionId: source.extractionId,
    documentUrl: source.sourceDocuments[0].url, sourceText: source.sourceGoals[0].sourceText,
    sourceGoalId: source.sourceGoals[0].sourceGoalId,
  })))
  const versionedDecisions = reconstructMappings(versionedModel).reviewDecisions
  for (const mapping of mappingEntries) {
    assert.deepEqual(versionedDecisions[mapping.path], JSON.parse(mapping.text).decisions)
  }
  assert.equal(versionedLines.filter((line) => line.includes('#mapsSourceGoal>')).length, 3,
    'both explicitly bound versions receive their own RDF edge; the third is bound only to its own mapping')
  const droppedBoundVersion = versionedLines.filter((line) => !(
    line.includes('#mapsSourceGoal>') && line.includes(encodeURIComponent(versionedSources[1].artifactPath))
  ))
  await writeFile(versionedRdfPath, `${droppedBoundVersion.join('\n')}\n`)
  const missingVersionModel = (await readRdfModel(versionedRdfPath)).model
  assert.throws(() => reconstructMappings(missingVersionModel), /authored collection binding/u,
    'reusing the raw ID cannot conceal a missing bound source-version edge')
  const unboundVersion = versionedLines.map((line) => line.includes('#mapsSourceGoal>')
    ? line.replace(encodeURIComponent(versionedSources[1].artifactPath), encodeURIComponent(versionedSources[2].artifactPath))
    : line)
  await writeFile(versionedRdfPath, `${unboundVersion.join('\n')}\n`)
  const unboundVersionModel = (await readRdfModel(versionedRdfPath)).model
  assert.throws(() => reconstructMappings(unboundVersionModel), /authored collection binding/u)
  const versionTriple = versionedLines.find((line) => line.includes('#sourceGoalReferenceSchemaVersion>'))!
  await writeFile(versionedRdfPath, `${versionedLines.join('\n')}\n${versionTriple.replace('"2"', '"1"')}\n`)
  const conflictingVersionModel = (await readRdfModel(versionedRdfPath)).model
  assert.throws(() => reconstructSourceGoalReferences(conflictingVersionModel), /Ambiguous RDF source identity/u,
    'contradictory RDF version assertions cannot select a first-value fallback')

  const legacyCollection = Object.fromEntries(Object.entries(versionedSources[0]).filter(([key]) => key !== 'artifactPath'))
  const legacyEntries = [entry(sourceEntryPath, {
    schemaVersion: 1, sourceGoalReferenceCount: 1, sources: [legacyCollection],
  }), mappingEntries[0]]
  const legacyLines: string[] = []
  writeSourceSemantics((line) => legacyLines.push(line), archiveRoot, legacyEntries, emptyCounts(),
    { includeSourceIndexSummary: false })
  writeMappingSemantics((line) => legacyLines.push(line), archiveRoot, legacyEntries, emptyCounts())
  await writeFile(versionedRdfPath, `${legacyLines.join('\n')}\n`)
  const legacyModel = (await readRdfModel(versionedRdfPath)).model
  const reconstructedLegacySources = reconstructSourceGoalReferences(legacyModel)
  assert.equal(reconstructedLegacySources.schemaVersion, 1)
  assert.equal(reconstructedLegacySources.sourceGoalReferenceCount, 1)
  assert.ok(!Object.hasOwn(reconstructedLegacySources.sources[0], 'artifactPath'))
  assert.ok(!Object.hasOwn(reconstructedLegacySources, 'mappingSourceBindings'))
  assert.deepEqual(reconstructMappings(legacyModel).reviewDecisions[mappingEntries[0].path],
    JSON.parse(mappingEntries[0].text).decisions, 'valid globally unique v1 source references remain readable')

  const legacyIndex = { ...versionedIndex, schemaVersion: 1,
    sources: versionedSources.map((source, index) => ({ ...source, extractionId: `legacy-${index}` })) }
  delete (legacyIndex as Record<string, unknown>).mappingSourceBindings
  assert.throws(() => writeSourceSemantics(() => {}, archiveRoot, [entry(sourceEntryPath, legacyIndex)], emptyCounts(),
    { includeSourceIndexSummary: false }), /Duplicate legacy sourceGoalId/u,
  'legacy v1 continues to require globally unique raw source-goal IDs')
  const duplicateInsideCollection = structuredClone(versionedIndex)
  duplicateInsideCollection.sources[0].sourceGoals.push(duplicateInsideCollection.sources[0].sourceGoals[0])
  assert.throws(() => writeSourceSemantics(() => {}, archiveRoot,
    [entry(sourceEntryPath, duplicateInsideCollection), ...versionedEntries.slice(1)], emptyCounts(), { includeSourceIndexSummary: false }),
  /Duplicate sourceGoalId within collection/u, 'v2 still rejects duplicate raw IDs within one versioned source artifact')
  const profilePath = join(directory, 'profile.ttl')
  writeProfile(profilePath, { includeCarrier: false })
  const profile = await readFile(profilePath, 'utf8')
  for (const property of ['projectionRole', 'reviewDecisionId', 'rationale', 'partialSourceEvidenceJson', 'withdrawnMappingsJson',
    'sourceGoalReferenceSchemaVersion', 'sourceGoalReferenceNote', 'sourceArtifactPath', 'mappingPath']) {
    assert.ok(profile.includes(`sp:${property} a owl:DatatypeProperty`),
      `the slim ontology declares the added semantic property ${property}`)
  }
  console.log(`MEM/FWU semantic records regression passed: bilingual images, ${counts.compositionNodes} view nodes, ${counts.reviewDecisions} review decisions, strict v1 and version-bound v2 sources`)
} finally {
  await rm(directory, { recursive: true, force: true })
}
