import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fingerprintSemanticKindSourceGoal } from './goalBookModel'
import { verifiedPrerequisiteReductionSummary, type VerifiedPrerequisiteReductionContext } from './prerequisiteReductionProof'
import { verifyGoalBookSourceAtlasInputs } from './checkGoalBookPublication'
import {
  buildGoalBookSourceAtlasInputs,
  checkGoalBookSourceAtlasInputs,
  compactGoalBookSourceAtlasReceipt,
  expandGoalBookSourceAtlasReceipt,
  readGoalBookSourceAtlasInputConfig,
  sourceAtlasDescendants,
  sourceAtlasFacet,
  type GoalBookSourceAtlasInputConfig,
} from './goalBookSourceAtlasInputs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
export const testGoalBookSourceAtlasInputs = (prerequisiteReductionContext?: VerifiedPrerequisiteReductionContext): void => {
  assert.deepEqual(sourceAtlasFacet([{ stage: 'Sekundarstufe I' }], 'stage'), ['SekI'])
  assert.deepEqual(sourceAtlasFacet([{ tags: ['phase:SekI'] }, { stage: 'SekI+SekII' }], 'stage'), ['SekI'])
  assert.deepEqual(sourceAtlasFacet([{ phase: 'Q1', title: 'LK', core: false }], 'stage'), [])
  assert.deepEqual(sourceAtlasFacet([{ stage: 'SekI+SekII' }], 'stage'), [])
  assert.equal(sourceAtlasFacet([{ stage: 'SekI' }, { stage: 'SekII' }], 'stage'), null)
  assert.deepEqual(sourceAtlasFacet([{ courseLevel: 'GK_LK+LK' }], 'courseProfile'), ['GK', 'LK'])
  assert.deepEqual(sourceAtlasFacet([{ courseLevel: 'both' }, { courseLevel: 'LK' }], 'courseProfile'), ['LK'])
  assert.deepEqual(sourceAtlasFacet([{ courseLevel: 'unspecified' }], 'courseProfile'), [])
  assert.equal(sourceAtlasFacet([{ courseLevel: 'GK' }, { courseLevel: 'LK' }], 'courseProfile'), null)
  const tree = new Map([
    ['root', { id: 'root', contains: ['ordinary', 'boundary', 'excluded'] }],
    ['ordinary', { id: 'ordinary', contains: [] }],
    ['boundary', { id: 'boundary', contains: ['supplement'], extendedData: { applicabilityMappingInheritance: 'boundary' } }],
    ['supplement', { id: 'supplement', contains: [] }],
    ['excluded', { id: 'excluded', contains: [], extendedData: { applicabilityProjection: 'excluded' } }],
  ])
  const atomIds = new Set(['ordinary', 'supplement', 'excluded'])
  assert.deepEqual(sourceAtlasDescendants('root', tree, atomIds, 'landscape'), ['ordinary'])
  assert.deepEqual(sourceAtlasDescendants('boundary', tree, atomIds, 'landscape'), ['supplement'])
  assert.throws(() => sourceAtlasDescendants('unknown', tree, atomIds, 'landscape'), /Unknown mapped canonical target/)

  // A private fixture verifies failures without touching canonical/source/public files.
  const fixtureRoot = mkdtempSync(resolve(tmpdir(), 'skillpilot-source-atlas-test-'))
  const write = (path: string, value: unknown) => {
    const absolute = resolve(fixtureRoot, path)
    mkdirSync(dirname(absolute), { recursive: true })
    writeFileSync(absolute, `${JSON.stringify(value, null, 2)}\n`)
  }
  try {
    const actual = readGoalBookSourceAtlasInputConfig('app/scripts/config/goal-books/de-gym-biology-national-atlas.inputs.json', root)
    const config: GoalBookSourceAtlasInputConfig = { ...actual, sourceDocumentSnapshots: [], expectedJurisdictions: ['DE-HE'], expectedCurricularAtomicGoalCount: 1, mappingPaths: ['mapping.json'], landscapePath: 'landscape.json', semanticKindLedgerPath: 'ledger.json', durationModelPolicyPath: 'duration.json' }
    const goal = { id: '00000000-0000-4000-8000-000000000001', title: 'Fixture', description: 'Fixture', type: 'atomic', contains: [], requires: [], phase: 'Q1', courseLevel: 'LK' }
    const landscape = { landscapeId: '00000000-0000-4000-8000-000000000002', title: 'Biologie', subject: 'Biologie', goals: [goal] }
    const mapping = { sourceLandscapeId: 'fixture-source', targetLandscapeId: landscape.landscapeId, sourceExtractionPath: 'source.json', decisions: [{ sourceGoalId: 'source-goal', decision: 'mapped', canonicalGoalIds: [goal.id], reviewer: 'existing-fixture-review', reviewedAt: '2026-01-01', rationale: 'Fixture only' }], mappings: [{ legacyGoalId: 'ignored', canonicalGoalId: 'not-a-goal' }] }
    const source = { sourceLandscapeId: 'fixture-source', subject: 'Biologie', jurisdiction: 'DE-HE', stage: 'SekI', sourceDocument: { key: 'doc', path: 'doc.txt', official: true, title: 'Fixture document', url: 'https://example.org/source' }, sourceGoals: [{ id: 'source-goal', sourceRef: 'Fixture passage' }] }
    write('landscape.json', landscape)
    write('ledger.json', { sourceLandscapeId: landscape.landscapeId, decisions: [{ goalId: goal.id, semanticKind: 'curricularAtomic', decisionStatus: 'authoritative', sourceFingerprint: fingerprintSemanticKindSourceGoal(goal) }] })
    const duration = JSON.parse(readFileSync(resolve(root, actual.durationModelPolicyPath), 'utf8'))
    duration.decisions = duration.decisions.filter((d: { subject: string, jurisdiction: string }) => d.subject === 'Biologie' && d.jurisdiction === 'DE-HE')
    write('duration.json', duration)
    write('mapping.json', mapping)
    write('source.json', source)
    write('doc.txt', 'fixture source bytes')
    const pdfPath = 'curricula/DE/Gymnasium/input/HE/fixture.pdf'
    const snapshot = { path: pdfPath, url: source.sourceDocument.url, sha256: `sha256:${createHash('sha256').update(readFileSync(resolve(fixtureRoot, 'doc.txt'))).digest('hex')}` }
    const snapshotConfig = { ...config, sourceDocumentSnapshots: [snapshot] }
    write('source.json', { ...source, sourceDocument: { ...source.sourceDocument, path: pdfPath } })
    // A clean checkout has no ignored PDF downloads and must derive identical bytes.
    const offline = buildGoalBookSourceAtlasInputs(snapshotConfig, fixtureRoot)
    assert.throws(() => buildGoalBookSourceAtlasInputs(snapshotConfig, fixtureRoot,
      {} as VerifiedPrerequisiteReductionContext), /unregistered or forged context/,
    'A matching current source fingerprint must not bypass capability validation')
    write(pdfPath, 'fixture source bytes')
    assert.deepEqual(buildGoalBookSourceAtlasInputs(snapshotConfig, fixtureRoot), offline)
    write(pdfPath, 'corrupted local cache')
    assert.throws(() => buildGoalBookSourceAtlasInputs(snapshotConfig, fixtureRoot), /Source document snapshot mismatch/)
    rmSync(resolve(fixtureRoot, pdfPath))
    assert.throws(() => buildGoalBookSourceAtlasInputs(config, fixtureRoot), /ENOENT/)
    assert.throws(() => buildGoalBookSourceAtlasInputs({ ...snapshotConfig, sourceDocumentSnapshots: [snapshot, snapshot] }, fixtureRoot), /Duplicate source document snapshot/)
    assert.throws(() => buildGoalBookSourceAtlasInputs({ ...snapshotConfig, sourceDocumentSnapshots: [{ ...snapshot, sha256: 'sha256:invalid' }] }, fixtureRoot), /Invalid source snapshot digest/)
    assert.throws(() => buildGoalBookSourceAtlasInputs({ ...snapshotConfig, sourceDocumentSnapshots: [{ ...snapshot, url: 'https://example.org/wrong-source' }] }, fixtureRoot), /Source snapshot URL mismatch/)
    assert.throws(() => buildGoalBookSourceAtlasInputs({ ...snapshotConfig, sourceDocumentSnapshots: [snapshot, { ...snapshot, path: 'curricula/DE/Gymnasium/input/HE/unused.pdf' }] }, fixtureRoot), /Unused source document snapshot/)
    assert.throws(() => buildGoalBookSourceAtlasInputs({ ...snapshotConfig, sourceDocumentSnapshots: [{ ...snapshot, path: 'curricula/DE/Gymnasium/input/../outside.pdf' }] }, fixtureRoot), /Invalid source snapshot path/)
    rmSync(resolve(fixtureRoot, 'source.json'))
    assert.throws(() => buildGoalBookSourceAtlasInputs(snapshotConfig, fixtureRoot), /ENOENT/, 'A snapshot must never replace the required source extraction')
    const htmlPath = 'curricula/DE/Gymnasium/quality/goal-evidence/fixture/primary/official.html'
    const htmlBytes = '<!doctype html><html><body>Reviewed official source fixture</body></html>\n'
    const htmlSnapshot = { path: htmlPath, url: source.sourceDocument.url, sha256: `sha256:${createHash('sha256').update(htmlBytes).digest('hex')}` }
    const htmlConfig = { ...config, sourceDocumentSnapshots: [htmlSnapshot] }
    assert.throws(() => buildGoalBookSourceAtlasInputs(htmlConfig, fixtureRoot), /ENOENT/, 'An HTML snapshot must never replace the required source extraction')
    write('source.json', { ...source, sourceDocument: { ...source.sourceDocument, path: htmlPath } })
    const offlineHtml = buildGoalBookSourceAtlasInputs(htmlConfig, fixtureRoot)
    mkdirSync(dirname(resolve(fixtureRoot, htmlPath)), { recursive: true })
    writeFileSync(resolve(fixtureRoot, htmlPath), htmlBytes)
    assert.deepEqual(buildGoalBookSourceAtlasInputs(htmlConfig, fixtureRoot), offlineHtml, 'A matching HTML download must preserve the exact offline derivation')
    writeFileSync(resolve(fixtureRoot, htmlPath), '<html>Corrupted download</html>\n')
    assert.throws(() => buildGoalBookSourceAtlasInputs(htmlConfig, fixtureRoot), /Source document snapshot mismatch/)
    rmSync(resolve(fixtureRoot, htmlPath))
    assert.throws(() => buildGoalBookSourceAtlasInputs(config, fixtureRoot), /ENOENT/, 'An undeclared HTML source document remains a required input')
    for (const path of [
      'app/official.html',
      'curricula/DE/other/official.html',
      'curricula/DE/Gymnasium/../official.html',
      'curricula/DE/Gymnasium/./quality/official.html',
      'curricula/DE/Gymnasium//quality/official.html',
      'curricula/DE/Gymnasium/quality/official.json',
    ]) {
      assert.throws(() => buildGoalBookSourceAtlasInputs({ ...htmlConfig, sourceDocumentSnapshots: [{ ...htmlSnapshot, path }] }, fixtureRoot), /Invalid source snapshot path/)
    }
    write('source.json', source)
    rmSync(resolve(fixtureRoot, 'doc.txt'))
    assert.throws(() => buildGoalBookSourceAtlasInputs(config, fixtureRoot), /ENOENT/, 'Non-snapshot source inputs remain mandatory')
    write('doc.txt', 'fixture source bytes')
    write('config.json', config)
    const initial = buildGoalBookSourceAtlasInputs(config, fixtureRoot)
    assert.deepEqual(initial.receipt.scopes.map(s => [s.stage, s.courseProfile]), [['SekI', null]], 'Canonical Q1/LK metadata must not infer source scope')
    for (const [path, bytes] of Object.entries(initial.outputs)) {
      mkdirSync(dirname(resolve(fixtureRoot, path)), { recursive: true })
      writeFileSync(resolve(fixtureRoot, path), bytes)
    }
    checkGoalBookSourceAtlasInputs('config.json', fixtureRoot)
    write('book.inputs.json', config)
    write('book.json', {
      bookId: config.bookId,
      landscapePath: config.landscapePath,
      semanticKindLedgerPath: config.semanticKindLedgerPath,
      compositionViewManifestPath: config.manifestPath,
    })
    const publication = { bookId: config.bookId, configPath: resolve(fixtureRoot, 'book.json') }
    verifyGoalBookSourceAtlasInputs(publication, fixtureRoot)
    write('doc.txt', 'changed bytes')
    assert.throws(() => checkGoalBookSourceAtlasInputs('config.json', fixtureRoot), /Stale generated atlas input/)
    assert.throws(() => verifyGoalBookSourceAtlasInputs(publication, fixtureRoot), (error: unknown) =>
      error instanceof Error && error.message.includes('Stale generated atlas input:')
      && error.message.includes('source-projection.receipt.json') && error.message.length < 500,
    'publication preflight rejects stale source bindings before rendering with a bounded file-specific error')
    write('doc.txt', 'fixture source bytes')
    write('source.json', { ...source, stage: 'SekII' })
    assert.throws(() => buildGoalBookSourceAtlasInputs(config, fixtureRoot), /Source-scope uncertainty changed/)
    write('source.json', { ...source, sourceLandscapeId: 'wrong-source' })
    assert.throws(() => buildGoalBookSourceAtlasInputs(config, fixtureRoot), /Source landscape mismatch/)
    write('source.json', source)
    write('mapping.json', { ...mapping, decisions: [] })
    assert.throws(() => buildGoalBookSourceAtlasInputs(config, fixtureRoot), /Incomplete source decision coverage/)
    write('mapping.json', mapping)
    // A later split adds a goal: a supplement decides its rows again beside the complete file.
    const splitGoal = { ...goal, id: '00000000-0000-4000-8000-000000000003', title: 'Split fixture' }
    write('landscape.json', { ...landscape, goals: [goal, splitGoal] })
    write('ledger.json', { sourceLandscapeId: landscape.landscapeId, decisions: [goal, splitGoal].map(g => ({ goalId: g.id, semanticKind: 'curricularAtomic', decisionStatus: 'authoritative', sourceFingerprint: fingerprintSemanticKindSourceGoal(g) })) })
    write('source.json', { ...source, sourceGoals: [source.sourceGoals[0], { ...source.sourceGoals[0], id: 'second-goal' }] })
    write('mapping.json', { ...mapping, decisions: [mapping.decisions[0], { ...mapping.decisions[0], sourceGoalId: 'second-goal' }] })
    write('mapping.supplement.json', { ...mapping, decisions: [{ ...mapping.decisions[0], canonicalGoalIds: [splitGoal.id] }] })
    const splitConfig = { ...config, expectedCurricularAtomicGoalCount: 2, mappingPaths: ['mapping.json', 'mapping.supplement.json'] }
    assert.deepEqual(buildGoalBookSourceAtlasInputs(splitConfig, fixtureRoot).receipt.scopes.map(s => s.goalIds), [[goal.id, splitGoal.id]])
    assert.throws(() => buildGoalBookSourceAtlasInputs({ ...splitConfig, mappingPaths: ['mapping.supplement.json'] }, fixtureRoot), /Incomplete source decision coverage/, 'A supplement never replaces the complete file')
    // The second row contradicts its document's stage. Its open scope counts once, not once per file.
    write('source.json', { ...source, sourceGoals: [source.sourceGoals[0], { ...source.sourceGoals[0], id: 'second-goal', stage: 'SekII' }] })
    write('mapping.supplement.json', { ...mapping, decisions: [{ ...mapping.decisions[0], sourceGoalId: 'second-goal', canonicalGoalIds: [splitGoal.id] }] })
    assert.deepEqual(buildGoalBookSourceAtlasInputs({ ...splitConfig, expectedCurricularAtomicGoalCount: 1, expectedUnresolvedScopeDecisionCount: 1 }, fixtureRoot).receipt.omittedGoals, [{ goalId: splitGoal.id, reason: 'unresolved-source-scope' }])
    write('source.json', { ...source, sourceGoals: [source.sourceGoals[0], { ...source.sourceGoals[0], id: 'second-goal' }] })
    write('mapping.supplement.json', { ...mapping, decisions: [mapping.decisions[0]] })
    assert.throws(() => buildGoalBookSourceAtlasInputs(splitConfig, fixtureRoot), /Source row mapped to one goal by two files/)
    write('landscape.json', landscape)
    write('ledger.json', { sourceLandscapeId: landscape.landscapeId, decisions: [{ goalId: goal.id, semanticKind: 'curricularAtomic', decisionStatus: 'authoritative', sourceFingerprint: fingerprintSemanticKindSourceGoal(goal) }] })
    write('source.json', source)
    write('mapping.json', mapping)
    assert.throws(() => buildGoalBookSourceAtlasInputs({ ...config, navigationViewPath: 'curricula/global.view.json' }, fixtureRoot), /must remain book-local/)
    assert.throws(() => buildGoalBookSourceAtlasInputs({ ...config, navigationViewPath: 'app/scripts/config/goal-books/../../outside.view.json' }, fixtureRoot), /must remain book-local/)
    assert.throws(() => buildGoalBookSourceAtlasInputs({ ...config, subject: 'Chemie' }, fixtureRoot), /Canonical landscape subject mismatch/)
    assert.throws(() => buildGoalBookSourceAtlasInputs({ ...config, fallbackViewPaths: ['curricula/DE/Gymnasium/composition-views/chemie/de-bb-gk.view.json'] }, fixtureRoot), /authorized only for Chemistry/)
    const fallbackPath = 'curricula/DE/Gymnasium/composition-views/chemie/de-bb-gk.view.json'
    const chemistryConfig = { ...config, subject: 'Chemie', fallbackViewPaths: [fallbackPath] }
    write('landscape.json', { ...landscape, subject: 'Chemie' })
    const fallback = { viewId: 'fixture-authored-gk', landscapeId: landscape.landscapeId, scope: { schoolForm: 'Gymnasium', jurisdiction: 'DE-BB', stage: 'SekII', courseProfile: 'GK' }, rootNodes: [{ kind: 'goalEntry', goalId: goal.id }] }
    for (const [change, error] of [
      [{ jurisdiction: 'DE-BY' }, /Unsupported fallback jurisdiction/],
      [{ stage: 'SekI' }, /Invalid fallback stage/],
      [{ courseProfile: 'unspecified' }, /Invalid fallback course/],
      [{ durationModel: 'G8' }, /Unexpected fallback duration/],
    ] as const) {
      write(fallbackPath, { ...fallback, scope: { ...fallback.scope, ...change } })
      assert.throws(() => buildGoalBookSourceAtlasInputs(chemistryConfig, fixtureRoot), error)
    }
  } finally {
    rmSync(fixtureRoot, { recursive: true, force: true })
  }

  const biologyConfigPath = 'app/scripts/config/goal-books/de-gym-biology-national-atlas.inputs.json'
  const hasBiologyReductions = prerequisiteReductionContext !== undefined
    && verifiedPrerequisiteReductionSummary(prerequisiteReductionContext)!.affectedGoalIds
      .some(id => id.startsWith('08a43a1b-d97e-522c-9dfa-c950a493364e:'))
  // Every Biology goal with changed prerequisites has a fresh semantic-kind binding since 25 December 2026,
  // so the atlas holds on the current goals alone. The verified context must not change what it says.
  assert.deepEqual(checkGoalBookSourceAtlasInputs(biologyConfigPath, root).receipt,
    checkGoalBookSourceAtlasInputs(biologyConfigPath, root, prerequisiteReductionContext).receipt)
  const biology = checkGoalBookSourceAtlasInputs(biologyConfigPath, root, prerequisiteReductionContext)
  // The atlas publishes the 397 atoms an official row supports. The 13 atoms the
  // course added on 25 December 2026 have no such row and stay out.
  assert.deepEqual(biology.receipt.counts, { canonicalCurricularAtomicGoals: 410, publishedCurricularAtomicGoals: 397, sourceViews: 24, unresolvedSourceScopeDecisions: 0, omittedGoals: 13 })
  const reflectionGoalId = '55036b74-af78-5217-9e43-c5bdc975c958'
  const hbReflectionSourceId = 'hb-biology-seki-bp2006-2022-3-1-koerperleistungen-gesundheit-037-a47d64cd'
  const hbAddictionSourceId = 'hb-biology-seki-bp2006-2022-3-2-sinne-wahrnehmung-051-a74ab90c'
  assert.deepEqual(biology.receipt.scopes.filter(s => s.goalIds.includes(reflectionGoalId)).map(s => s.key), ['DE-HB/SekI/'])
  const reflectionWitnesses = biology.receipt.scopes.flatMap(s => s.witnesses.filter(w => w.goalId === reflectionGoalId))
  assert.deepEqual(reflectionWitnesses.map(w => [w.sourceGoalId, w.mappedTargetGoalId, w.coverage]), [
    [hbReflectionSourceId, reflectionGoalId, 'direct'],
  ], 'HB037 must cover reflection on nature objects, without importing broader health or method competencies')
  // General health/drug operators do not establish these two specific
  // competencies; the genuine current-context reviews retain that boundary.
  for (const goalId of ['0e1065b9-9d1d-5299-b900-32c74d352e56', 'a6f57e17-9f0c-5327-91bc-c6f31ff375a2']) {
    assert.deepEqual(biology.receipt.scopes.filter(s => s.goalIds.includes(goalId)).map(s => s.key), [
      'DE-BY/SekI/', 'DE-HB/SekI/', 'DE-MV/SekI/', 'DE-SN/SekI/', 'DE-ST/SekI/', 'DE-TH/SekI/',
    ], `${goalId}: no unsupported HE or HH source scope`)
  }
  // Removing a false direct or inherited witness must not remove the goal's
  // other, independently supported routes or reintroduce the false witness.
  for (const [scopeKey, sourceGoalId, goalId] of [
    ['DE-HB/SekI/', hbReflectionSourceId, '26aa47b7-e5cc-5131-8980-0ec3271758b6'],
    ['DE-HB/SekI/', hbReflectionSourceId, '6ae33a8e-874c-53ee-858f-c64f1848cfbc'],
    ['DE-HB/SekI/', hbAddictionSourceId, '3d822550-c14a-52ee-9908-6bcb873afdd6'],
    ['DE-HB/SekI/', hbAddictionSourceId, '5a5eeff5-ae97-5b5b-bc80-df03eba8e095'],
    ['DE-HB/SekI/', hbAddictionSourceId, '5dd66bfd-616f-5a2a-be7c-49aaf12581a0'],
  ]) {
    const scope = biology.receipt.scopes.find(s => s.key === scopeKey)!
    assert.ok(scope.goalIds.includes(goalId), `${goalId}: valid source routes remain available`)
    assert.ok(scope.witnesses.every(w => w.goalId !== goalId || w.sourceGoalId !== sourceGoalId), `${goalId}: no false HB source witness`)
  }
  const flowerOnlySource = biology.receipt.scopes.find(s => s.key === 'DE-SL/SekI/')!
  assert.ok(flowerOnlySource.goalIds.includes('4e12ba43-a58c-5611-8c43-3cc0c8465e33'), 'Other reviewed routes still cover animal development')
  assert.ok(flowerOnlySource.witnesses.every(w => w.goalId !== '4e12ba43-a58c-5611-8c43-3cc0c8465e33' || w.sourceGoalId !== 'sl-biology-seki-nw56-2012-pfl5-003-b5650cc6'), 'A flower operator must not cover animal development')
  // Current independent source reviews correct the selected neurobiology and
  // genetic-method scopes without closing broad source HOLDs. HE Q1.2 vector
  // methods are an elevated-course operator, so their old GK route is removed.
  assert.deepEqual(biology.receipt.scopes.filter(s => s.stage === 'SekII').map(s => [s.key, s.goalIds.length]), [
    ['DE-BY/SekII/GK', 93], ['DE-BY/SekII/LK', 123], ['DE-HE/SekII/GK', 80], ['DE-HE/SekII/LK', 160],
    ['DE-SH/SekII/GK', 1], ['DE-SH/SekII/LK', 1],
    ['DE-ST/SekII/GK', 6], ['DE-ST/SekII/LK', 6],
  ])
  // Technical carrier successors keep the official source identity. Select the
  // active carrier from its config and extraction instead of a dated filename.
  const biologyInputConfig = readGoalBookSourceAtlasInputConfig('app/scripts/config/goal-books/de-gym-biology-national-atlas.inputs.json', root)
  type BiologySourceMapping = {
    sourceLandscapeId: string
    sourceExtractionPath: string
    mappings: { legacyGoalId: string; canonicalGoalId: string; matchType: string }[]
    decisions: { sourceGoalId: string; canonicalGoalIds: string[]; matchType: string }[]
  }
  const currentBiologyMapping = (sourceLandscapeId: string, jurisdiction: string, stage: string) => {
    const candidates = biologyInputConfig.mappingPaths.map(path => ({
      path,
      mapping: JSON.parse(readFileSync(resolve(root, path), 'utf8')) as BiologySourceMapping,
    })).filter(({ mapping }) => mapping.sourceLandscapeId === sourceLandscapeId)
      .filter(({ mapping }) => {
        const extraction = JSON.parse(readFileSync(resolve(root, mapping.sourceExtractionPath), 'utf8'))
        assert.equal(extraction.sourceLandscapeId, sourceLandscapeId, 'Active carrier must retain the exact official source identity')
        return extraction.jurisdiction === jurisdiction && extraction.subject === 'Biologie' && extraction.stage === stage
      })
    assert.equal(candidates.length, 1, `${sourceLandscapeId}: one active carrier for the exact source, jurisdiction and stage`)
    return candidates[0]
  }
  const heBiologyMappingPath = currentBiologyMapping('3e56aa75-c76c-4de5-883b-0aac98297846', 'DE-HE', 'SekII').path
  const heVectorGoalId = '528a3cd3-4a4d-550d-939a-8dc8656446e4'
  const heVectorSourceGoalId = '46f4ea54-367f-4f40-b3f2-0d7fd4dff90e'
  const heGk = biology.receipt.scopes.find(s => s.key === 'DE-HE/SekII/GK')!
  const heLk = biology.receipt.scopes.find(s => s.key === 'DE-HE/SekII/LK')!
  assert.ok(!heGk.goalIds.includes(heVectorGoalId), 'HE Q1.2 LK vector methods must not create a GK target')
  assert.ok(heGk.witnesses.every(w => w.sourceGoalId !== heVectorSourceGoalId), 'The elevated-course source must provide no GK witness')
  assert.ok(heLk.goalIds.includes(heVectorGoalId), 'The independently reviewed HE LK route must remain available')
  assert.deepEqual(heLk.witnesses.filter(w => w.goalId === heVectorGoalId && w.sourceGoalId === heVectorSourceGoalId).map(w => [w.sourceGoalId, w.mappedTargetGoalId, w.mappingPath]), [[
    heVectorSourceGoalId, heVectorGoalId,
    heBiologyMappingPath,
  ]], 'Retain the exact bounded HE source contribution without whole-course approval')
  for (const formerAtomId of ['523f7ef4-ed2b-5bda-8fc1-e4c4c94669a0', 'd11b3b18-deec-5d1a-bff6-512cddf595a2']) {
    assert.ok(biology.receipt.scopes.every(s => !s.goalIds.includes(formerAtomId)), 'A current cluster must never be published as a curricular atomic target')
  }
  // The corrected HE source operator provides no direct gene-flow witness.
  // The independently reviewed SH E13/E15 component supplies only this bounded
  // supplemental route through its active mapping; no whole-course approval.
  const geneFlowGoalId = 'e5f97788-c2ac-5f42-b5a5-55605b563a79'
  const geneFlowMappingPath = 'curricula/DE/Gymnasium/mapping/DE-SH/source-components/sh_biology_gene_flow_bounded_source_contribution.reviewed-20261009-v1.review.json'
  assert.deepEqual(biology.receipt.scopes.filter(s => s.goalIds.includes(geneFlowGoalId)).map(s => s.key), [
    'DE-SH/SekII/GK', 'DE-SH/SekII/LK',
  ])
  for (const key of ['DE-SH/SekII/GK', 'DE-SH/SekII/LK']) {
    const scope = biology.receipt.scopes.find(s => s.key === key)!
    assert.deepEqual(scope.goalIds, [geneFlowGoalId], 'The SH source component must not import the whole evolution branch')
    assert.deepEqual(scope.witnesses.map(w => [w.sourceGoalId, w.mappedTargetGoalId, w.coverage, w.profileBasis]), [
      ['sh-biology-sekii-fa2023-e13-e15-migration-genfluss-source-component', geneFlowGoalId, 'direct', 'source-metadata'],
    ], 'Gene flow must retain its exact SH E13/E15 source operator')
    assert.deepEqual(scope.witnesses.map(w => w.mappingPath), [geneFlowMappingPath],
      'A book-local author candidate must not replace the active independently reviewed SH mapping')
  }
  for (const key of ['DE-HE/SekII/GK', 'DE-HE/SekII/LK']) {
    const scope = biology.receipt.scopes.find(s => s.key === key)!
    assert.ok(scope.witnesses.every(w => w.goalId !== geneFlowGoalId), 'An authored HE transfer must not be presented as a direct source witness')
  }
  // The reviewed BY chromatography duty does not cover light-harvesting
  // complex structure/function; retain its removal from both source routes.
  const lightHarvestingGoalId = 'ec782ce3-475e-5628-b3fe-947d72e74a74'
  for (const key of ['DE-BY/SekII/GK', 'DE-BY/SekII/LK']) {
    const scope = biology.receipt.scopes.find(s => s.key === key)!
    assert.ok(!scope.goalIds.includes(lightHarvestingGoalId), `Chromatography must not place light-harvesting complexes in ${key}`)
    assert.ok(scope.witnesses.every(w => w.goalId !== lightHarvestingGoalId), `No false light-harvesting source witness in ${key}`)
  }
  // Direct source scope remains bounded: prerequisite availability does not
  // become source coverage; ST's common entry phase is projected into both
  // technical upper-secondary course routes, never into its SekI target set.
  for (const [goalId, expectedScopes] of [
    ['0f50cad3-8c4e-5bc4-8833-3a1ecdd71d38', ['DE-BB/SekI/', 'DE-BE/SekI/', 'DE-MV/SekI/', 'DE-NW/SekI/', 'DE-SH/SekI/', 'DE-SN/SekI/', 'DE-ST/SekI/', 'DE-TH/SekI/']],
    ['32483d30-2162-50a5-a6cc-05b7f2467ab1', ['DE-SN/SekI/']],
    ['ac9e824f-003c-50ac-8751-2b8456004c63', ['DE-BB/SekI/', 'DE-BE/SekI/']],
    ['5eb7c923-469d-5934-b1e8-292e1bb40d95', ['DE-SN/SekI/', 'DE-TH/SekI/']],
    ['bfb5dfb6-8e35-5452-b581-96e061d8b826', ['DE-ST/SekII/GK', 'DE-ST/SekII/LK']],
    ['3a0d6c82-f9f0-5ad1-bb0b-b948e4450d04', ['DE-MV/SekI/', 'DE-ST/SekII/GK', 'DE-ST/SekII/LK']],
    ['9d830422-acc7-5fa8-aee9-4dae4cedbf49', ['DE-MV/SekI/']],
    ['d0c3e6a7-581b-57bd-8027-e940c6b77af8', ['DE-MV/SekI/', 'DE-SN/SekI/', 'DE-ST/SekII/GK', 'DE-ST/SekII/LK', 'DE-TH/SekI/']],
    ['aab2a358-b2ee-57a5-a957-8fb9845506b1', ['DE-TH/SekI/']],
    // HE's reviewed common sensory-organ operator supports these bounded
    // visual/auditory routes; its brain overview belongs only to LK.
    ['146d70e0-b494-59fa-b8b6-29da18b36893', ['DE-BY/SekI/', 'DE-HE/SekII/GK', 'DE-HE/SekII/LK']],
    ['97a15c19-c345-589e-8b3c-9f2b97a60095', ['DE-BY/SekI/', 'DE-HE/SekII/GK', 'DE-HE/SekII/LK']],
    ['2706c28e-1c21-50de-8a63-c450f5fe8b07', ['DE-BY/SekI/', 'DE-HE/SekII/LK', 'DE-MV/SekI/', 'DE-SN/SekI/', 'DE-ST/SekI/', 'DE-TH/SekI/']],
    ['4f631f78-e13a-58e5-9092-f4db0b8d377a', ['DE-BY/SekII/LK', 'DE-HE/SekII/LK']],
    ['8b23f8fb-555d-5720-b5f2-dd6f28a0e786', ['DE-BY/SekII/LK']],
    ['97b24279-def0-5ce6-8726-a1cac9cd38ad', ['DE-BY/SekII/LK', 'DE-HE/SekII/LK']],
    ['9b966664-906b-5a5d-8008-cae18de043aa', ['DE-BY/SekII/GK', 'DE-BY/SekII/LK']],
    ['485ef1c3-8997-52b7-91f5-b1ddf179013d', ['DE-BY/SekII/LK', 'DE-HE/SekII/LK']],
    ['afde0001-d7d7-5ed3-8a60-383e8da5620e', ['DE-HE/SekII/LK']],
    ['11675f1a-5de2-5926-be78-1e8275f19f5b', ['DE-BY/SekII/LK']],
    ['a46cafde-7359-5249-8754-19aaa3174ba4', ['DE-BY/SekII/LK', 'DE-HE/SekII/LK']],
    ['c9a06264-cce2-54dd-9604-46dd5949f02e', ['DE-BY/SekII/LK', 'DE-HE/SekII/LK']],
    ['f6280154-d57c-599c-94bf-73313005a6df', ['DE-BY/SekII/GK', 'DE-BY/SekII/LK', 'DE-HE/SekII/GK', 'DE-HE/SekII/LK']],
    // BY names the PCR mechanism within its replication/PCR comparison.
    ['a3f483ce-126e-595c-999c-aa4d95106221', ['DE-BY/SekII/GK', 'DE-BY/SekII/LK', 'DE-HE/SekII/GK', 'DE-HE/SekII/LK']],
  ] as const) {
    assert.deepEqual(biology.receipt.scopes.filter(s => s.goalIds.includes(goalId)).map(s => s.key), expectedScopes, `${goalId}: exact independently reviewed source scope`)
    assert.ok(biology.receipt.scopes.flatMap(s => s.witnesses.filter(w => w.goalId === goalId)).every(w => w.coverage === 'direct'), `${goalId}: no inherited source-coverage claim`)
  }
  const pcrGoalId = 'a3f483ce-126e-595c-999c-aa4d95106221'
  const byPcrSourceGoalId = '2170fbb3-d82f-56d1-bf7e-03f1cf9a3146'
  const { path: byBiologyMappingPath, mapping: byBiologyMapping } = currentBiologyMapping(
    '357a7003-b636-570e-a0bd-6bb63518d2f6', 'DE-BY', 'SekI+SekII',
  )
  assert.deepEqual(byBiologyMapping.mappings.filter(row => row.canonicalGoalId === pcrGoalId)
    .map(row => [row.legacyGoalId, row.canonicalGoalId, row.matchType]), [
    [byPcrSourceGoalId, pcrGoalId, 'partial'],
  ], 'BY PCR requires its explicit mechanism contribution; broad method mappings cannot supply it')
  for (const key of ['DE-BY/SekII/GK', 'DE-BY/SekII/LK']) {
    const scope = biology.receipt.scopes.find(s => s.key === key)!
    assert.deepEqual(scope.witnesses.filter(w => w.goalId === pcrGoalId)
      .map(w => [w.sourceGoalId, w.mappedTargetGoalId, w.coverage, w.profileBasis, w.mappingPath]), [
      [byPcrSourceGoalId, pcrGoalId, 'direct', 'source-metadata', byBiologyMappingPath],
    ], 'Retain the direct PCR-principle witness without inherited or complete-comparison coverage')
  }
  // Phylogenetic tree construction and human-family pedigrees use distinct
  // original operators. Preserve the genuine partial reroute and the separate
  // family operator without converting either into whole-source coverage.
  const phylogeneticSourceGoalId = '550a30ba-48e0-5822-8733-38683473e37e'
  const phylogeneticConstructionGoalId = '35b016d8-ed2c-570c-ab64-ac39f8f962b2'
  const familySourceGoalId = 'f368e24c-c167-5f00-82ba-2bbab5597740'
  const familyPedigreeGoalId = '440854be-7f06-5678-91cb-ba8dcab56959'
  for (const [sourceGoalId, goalId, matchType] of [
    [phylogeneticSourceGoalId, phylogeneticConstructionGoalId, 'partial'],
    [familySourceGoalId, familyPedigreeGoalId, 'exact'],
  ] as const) {
    assert.deepEqual(byBiologyMapping.mappings.filter(row => row.legacyGoalId === sourceGoalId)
      .map(row => [row.canonicalGoalId, row.matchType]), [[goalId, matchType]],
    'The actual original source operator must retain its reviewed individual target and coverage limit')
    assert.deepEqual(byBiologyMapping.decisions.filter(row => row.sourceGoalId === sourceGoalId)
      .map(row => [row.canonicalGoalIds, row.matchType]), [[[goalId], matchType]],
    'Source decision and materialized mapping must agree without broadening the operator')
    for (const key of ['DE-BY/SekII/GK', 'DE-BY/SekII/LK']) {
      const scope = biology.receipt.scopes.find(s => s.key === key)!
      assert.deepEqual(scope.witnesses.filter(w => w.sourceGoalId === sourceGoalId)
        .map(w => [w.goalId, w.mappedTargetGoalId, w.coverage, w.profileBasis, w.mappingPath]), [
        [goalId, goalId, 'direct', 'source-metadata', byBiologyMappingPath],
      ], 'The source must provide exactly its direct reviewed contribution in both BY profiles')
    }
  }
  assert.ok(biology.receipt.scopes.every(scope => scope.witnesses.every(w =>
    w.sourceGoalId !== phylogeneticSourceGoalId || w.goalId !== familyPedigreeGoalId)),
  'The phylogenetic tree operator must never supply human-family pedigree coverage')
  // The reviewed gel-method binding adds this existing atom to both BY profiles.
  const gelGoalId = '8eb86a82-122d-5cae-8f80-bb2850b29c2f'
  for (const key of ['DE-BY/SekII/GK', 'DE-BY/SekII/LK']) {
    const scope = biology.receipt.scopes.find(s => s.key === key)!
    assert.ok(scope.goalIds.includes(gelGoalId), `Gelelektrophorese must remain in ${key}`)
    assert.deepEqual(scope.witnesses.filter(w => w.goalId === gelGoalId).map(w => [w.sourceGoalId, w.mappedTargetGoalId, w.coverage, w.profileBasis]), [
      ['43240b1a-10e4-5c51-ad89-92dbed53d3f1', gelGoalId, 'direct', 'source-metadata'],
    ], 'The gel-method scope must retain its direct GA/EA source witness')
  }
  assert.ok(biology.receipt.scopes.filter(s => s.stage === 'SekII').every(s => s.witnesses.every(w => w.coverage === 'direct')), 'No coarse mapped-cluster inheritance into biology GK/LK')
  const chemistry = checkGoalBookSourceAtlasInputs('app/scripts/config/goal-books/de-gym-chemistry-national-atlas.inputs.json', root, prerequisiteReductionContext)
  // On 25 December 2026 every row of the Chemistry source extractions was read again. The atlas uses this
  // reading only, so each witness is a decision about its own row and nothing is inherited from a cluster.
  assert.deepEqual(chemistry.receipt.counts, { canonicalCurricularAtomicGoals: 480, publishedCurricularAtomicGoals: 452, sourceViews: 48, unresolvedSourceScopeDecisions: 504, omittedGoals: 28 })
  assert.equal(chemistry.receipt.omittedGoals.filter(g => g.reason === 'unresolved-source-scope').length, 11)
  assert.equal(chemistry.receipt.omittedGoals.filter(g => g.reason === 'no-reviewed-mapped-source-witness').length, 17)
  const chemistryReadings = new Map(readGoalBookSourceAtlasInputConfig('app/scripts/config/goal-books/de-gym-chemistry-national-atlas.inputs.json', root)
    .mappingPaths.map(path => {
      const reading = JSON.parse(readFileSync(resolve(root, path), 'utf8')) as {
        replacesEarlierMappings?: boolean; sourceExtractionPath: string
        decisions: { sourceGoalId: string; canonicalGoalIds: string[]; evidence: { openRequirement?: string } }[]
      }
      assert.equal(reading.replacesEarlierMappings, true, path)
      const extraction = JSON.parse(readFileSync(resolve(root, reading.sourceExtractionPath), 'utf8')) as { sourceGoals: { id: string }[] }
      assert.deepEqual(reading.decisions.map(d => d.sourceGoalId), extraction.sourceGoals.map(g => g.id), `Every official row needs one decision: ${path}`)
      return [path, new Map(reading.decisions.map(d => [d.sourceGoalId, d]))] as const
    }))
  assert.equal(chemistryReadings.size, 32)
  assert.ok([...chemistryReadings.values()].some(rows => [...rows.values()].some(d => d.evidence.openRequirement)),
    'A row that no goal covers must say what is missing')
  for (const scope of chemistry.receipt.scopes) {
    for (const w of scope.witnesses) {
      assert.equal(w.coverage, 'direct', scope.key)
      assert.equal(w.goalId, w.mappedTargetGoalId, scope.key)
      assert.ok(chemistryReadings.get(w.mappingPath)?.get(w.sourceGoalId)?.canonicalGoalIds.includes(w.goalId), `${scope.key}: ${w.sourceGoalId}`)
    }
  }
  const chemistryScopesOf = (goalId: string) => chemistry.receipt.scopes.filter(s => s.goalIds.includes(goalId)).map(s => s.key)
  const formerCompoundGoalId = 'd3cd250f-5221-589d-aa1c-44a4692d1acb'
  assert.deepEqual(chemistryScopesOf(formerCompoundGoalId), [], 'The former compound atom is now a cluster, not an atlas atom')
  assert.ok(chemistry.receipt.omittedGoals.every(g => g.goalId !== formerCompoundGoalId))
  // The Gibbs-Helmholtz calculation is an LK row in Hessen and must not widen its GK.
  const quantitativeGibbsGoalId = 'dcbad4e4-e954-51d7-97ca-3bacb6f0d8d5'
  assert.ok(chemistryScopesOf(quantitativeGibbsGoalId).includes('DE-HE/SekII/LK'))
  assert.ok(!chemistryScopesOf(quantitativeGibbsGoalId).includes('DE-HE/SekII/GK'))
  // The authored quantitative paraben transfer has no official row.
  const quantitativeParabenGoalId = '18819a59-2442-530f-a7c3-26755398ec66'
  assert.deepEqual(chemistry.receipt.omittedGoals.filter(g => g.goalId === quantitativeParabenGoalId), [
    { goalId: quantitativeParabenGoalId, reason: 'no-reviewed-mapped-source-witness' },
  ])
  assert.deepEqual(chemistry.receipt.scopes.filter(s => s.jurisdiction === 'DE-BY' || s.jurisdiction === 'DE-HE').map(s => [s.key, s.goalIds.length]), [
    ['DE-BY/SekI/', 123], ['DE-BY/SekII/GK', 143], ['DE-BY/SekII/LK', 184], ['DE-HE/SekI/', 98], ['DE-HE/SekII/GK', 171], ['DE-HE/SekII/LK', 223],
  ], 'The scopes in Bayern and Hessen change only with a new reading')
  assert.deepEqual([...new Set(chemistry.receipt.scopes.flatMap(s => s.witnesses.filter(w => w.profileBasis === 'authored-view').map(() => s.jurisdiction)))].sort(), ['DE-BB', 'DE-BE'])
  // Every grouped witness expands back to the exact original provenance record.
  for (const [subject, result] of [['biology', biology], ['chemistry', chemistry]] as const) {
    assert.deepEqual(expandGoalBookSourceAtlasReceipt(compactGoalBookSourceAtlasReceipt(result.receipt)), result.receipt)
    const configPath = `app/scripts/config/goal-books/de-gym-${subject}-national-atlas.inputs.json`
    const config = readGoalBookSourceAtlasInputConfig(configPath, root)
    const snapshotPaths = new Set(config.sourceDocumentSnapshots?.map(snapshot => snapshot.path))
    // Biology's reviewed whole-source inputs now bind six primary PDFs as
    // mandatory committed files; the still-used download aliases remain declared.
    assert.equal(snapshotPaths.size, subject === 'biology' ? 20 : 30)
    if (subject === 'biology') {
      const snapshots = new Map(config.sourceDocumentSnapshots?.map(snapshot => [snapshot.path, snapshot]))
      const primaryDirectory = 'curricula/DE/Gymnasium/quality/goal-evidence/2026-10-09/biologie-82ac-nine-lower-jurisdictions-and-SN-ST-digital-prerequisite-source-author-v1/primary'
      for (const [cachePath, primaryName, expectedSha256] of [
        ['curricula/DE/Gymnasium/input/BB/lower-secondary/Teil_C_Biologie_2015_11_10.pdf', 'BB-whole-current.original.pdf', 'sha256:e9a386033898659b9c2fe865886f00632403f2242c91e0844afed811a906d1b9'],
        ['curricula/DE/Gymnasium/input/BE/lower-secondary/Teil_C_Biologie_2015_11_10.pdf', 'BE-whole-current.original.pdf', 'sha256:e9a386033898659b9c2fe865886f00632403f2242c91e0844afed811a906d1b9'],
        ['curricula/DE/Gymnasium/input/SN/lehrplan-gymnasium-biologie-sachsen-2025.pdf', 'SN-whole-current.original.pdf', 'sha256:bde9c7af4c25fe1c6346abcb544626514a9e5c1d6c2528b2764df15430156252'],
        ['curricula/DE/Gymnasium/input/ST/FLP_Biologie_Gym_01082022_swd.pdf', 'ST-whole-current.original.pdf', 'sha256:58b106c65a71478a096f31cf8e9743a238a59aec085414ac472ee0ab5da10c38'],
      ]) {
        const cache = snapshots.get(cachePath)
        const primary = snapshots.get(`${primaryDirectory}/${primaryName}`)
        assert.ok(cache && primary, `Both current source path aliases must remain declared: ${cachePath}`)
        assert.equal(cache.sha256, expectedSha256)
        assert.equal(primary.sha256, expectedSha256)
        assert.equal(cache.url, primary.url, 'Path aliases must identify the same official source document')
      }
    }
    const checkoutRoot = mkdtempSync(resolve(tmpdir(), 'skillpilot-atlas-without-downloads-'))
    try {
      // A local ignored file must not conceal a missing deployment input. Copy
      // only Git-tracked mandatory inputs, with declared source caches absent.
      const paths = new Set([configPath, ...result.receipt.inputBindings.map(binding => binding.path), ...Object.keys(result.outputs)])
      const mandatoryPaths = [...paths].filter(path => !snapshotPaths.has(path))
      const resolvedPaths = new Map(mandatoryPaths.map(path => [path, relative(realpathSync(root), realpathSync(resolve(root, path)))]))
      // Query just this book's input closure: the complete repository index can
      // exceed the subprocess output limit because it retains review history.
      const queryPaths = [...new Set([...mandatoryPaths, ...resolvedPaths.values()])]
      const trackedPaths = new Set(execFileSync('git', ['ls-files', '--cached', '-z', '--', ...queryPaths.map(path => `:(literal)${path}`)], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean))
      for (const path of mandatoryPaths) {
        assert.ok(trackedPaths.has(path), `${subject}: mandatory source-atlas input must be Git-tracked: ${path}`)
        const resolvedPath = resolvedPaths.get(path)!
        assert.ok(trackedPaths.has(resolvedPath), `${subject}: mandatory source-atlas input target must be Git-tracked: ${path} -> ${resolvedPath}`)
        mkdirSync(dirname(resolve(checkoutRoot, path)), { recursive: true })
        copyFileSync(resolve(root, path), resolve(checkoutRoot, path))
      }
      for (const path of snapshotPaths) assert.equal(existsSync(resolve(checkoutRoot, path)), false, `${subject}: the checkout fixture must omit every declared source cache: ${path}`)
      assert.deepEqual(checkGoalBookSourceAtlasInputs(configPath, checkoutRoot, prerequisiteReductionContext), result)
      if (subject === 'biology' && hasBiologyReductions) {
        const landscapePath = resolve(checkoutRoot, config.landscapePath)
        const changed = JSON.parse(readFileSync(landscapePath, 'utf8')) as { goals: Record<string, unknown>[] }
        const goal = changed.goals.find(goal => goal.id === '002543f9-2d14-5c57-99b4-fb4bf7e53734')!
        goal.title = `${String(goal.title)} unsupported mutation`
        writeFileSync(landscapePath, `${JSON.stringify(changed, null, 2)}\n`)
        const ledgerPath = resolve(checkoutRoot, config.semanticKindLedgerPath)
        const ledger = JSON.parse(readFileSync(ledgerPath, 'utf8')) as { decisions: Record<string, unknown>[] }
        ledger.decisions.find(decision => decision.goalId === goal.id)!.sourceFingerprint = fingerprintSemanticKindSourceGoal(goal)
        writeFileSync(ledgerPath, `${JSON.stringify(ledger, null, 2)}\n`)
        assert.throws(() => buildGoalBookSourceAtlasInputs(config, checkoutRoot, prerequisiteReductionContext),
          /current goal differs from verified snapshot/,
          'A newly matching current ledger must not bypass the verified full raw-goal snapshot')
      }
    } finally {
      rmSync(checkoutRoot, { recursive: true, force: true })
    }
  }
  console.log('PASS source-atlas input derivation, offline PDF/HTML snapshot/binding/boundary checks and current Biology/Chemistry coverage with only Git-tracked mandatory inputs')
}
