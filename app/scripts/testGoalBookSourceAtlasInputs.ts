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

  // Each listed mapping file decides every row of its extraction, and each witness is one of these decisions.
  const assertRowReading = (configPath: string, scopes: ReturnType<typeof checkGoalBookSourceAtlasInputs>['receipt']['scopes'], files: number) => {
    const readings = new Map(readGoalBookSourceAtlasInputConfig(configPath, root).mappingPaths.map(path => {
      const reading = JSON.parse(readFileSync(resolve(root, path), 'utf8')) as {
        replacesEarlierMappings?: boolean; sourceExtractionPath: string
        decisions: { sourceGoalId: string; canonicalGoalIds: string[]; evidence: { openRequirement?: string } }[]
      }
      assert.equal(reading.replacesEarlierMappings, true, path)
      const extraction = JSON.parse(readFileSync(resolve(root, reading.sourceExtractionPath), 'utf8')) as { sourceGoals: { id: string }[] }
      assert.deepEqual(reading.decisions.map(d => d.sourceGoalId), extraction.sourceGoals.map(g => g.id), `Every official row needs one decision: ${path}`)
      return [path, new Map(reading.decisions.map(d => [d.sourceGoalId, d]))] as const
    }))
    assert.equal(readings.size, files)
    assert.ok([...readings.values()].some(rows => [...rows.values()].some(d => d.evidence.openRequirement)),
      'A row that no goal covers must say what is missing')
    for (const scope of scopes) {
      for (const w of scope.witnesses) {
        assert.equal(w.coverage, 'direct', scope.key)
        assert.equal(w.goalId, w.mappedTargetGoalId, scope.key)
        assert.ok(readings.get(w.mappingPath)?.get(w.sourceGoalId)?.canonicalGoalIds.includes(w.goalId), `${scope.key}: ${w.sourceGoalId}`)
      }
    }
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
  // On 25 December 2026 every binding row of the Biology curricula was read again. The atlas uses this
  // reading only, so each witness is a decision about its own row and nothing is inherited from a cluster.
  assert.deepEqual(biology.receipt.counts, { canonicalCurricularAtomicGoals: 450, publishedCurricularAtomicGoals: 410, sourceViews: 46, unresolvedSourceScopeDecisions: 0, omittedGoals: 40 })
  // The 40 goals added for the KMK standards on 26 December 2026 have no official row yet.
  assert.ok(biology.receipt.omittedGoals.every(g => g.reason === 'no-reviewed-mapped-source-witness'))
  assertRowReading(biologyConfigPath, biology.receipt.scopes, 33)
  assert.deepEqual(biology.receipt.scopes.filter(s => s.jurisdiction === 'DE-BY' || s.jurisdiction === 'DE-HE').map(s => [s.key, s.goalIds.length]), [
    ['DE-BY/SekI/', 161], ['DE-BY/SekII/GK', 130], ['DE-BY/SekII/LK', 169], ['DE-HE/SekI/', 91], ['DE-HE/SekII/GK', 133], ['DE-HE/SekII/LK', 222],
  ], 'The scopes in Bayern and Hessen change only with a new reading')
  const biologyScopesOf = (goalId: string) => biology.receipt.scopes.filter(s => s.goalIds.includes(goalId)).map(s => s.key)
  // The vector methods are an LK row in Hessen and must not widen its GK.
  const heVectorGoalId = '528a3cd3-4a4d-550d-939a-8dc8656446e4'
  assert.ok(biologyScopesOf(heVectorGoalId).includes('DE-HE/SekII/LK'))
  assert.ok(!biologyScopesOf(heVectorGoalId).includes('DE-HE/SekII/GK'))
  for (const formerAtomId of ['523f7ef4-ed2b-5bda-8fc1-e4c4c94669a0', 'd11b3b18-deec-5d1a-bff6-512cddf595a2']) {
    assert.deepEqual(biologyScopesOf(formerAtomId), [], 'A current cluster must never be published as a curricular atomic target')
  }
  // Phylogenetic trees and human family pedigrees are distinct operators of distinct rows.
  const byWitnesses = biology.receipt.scopes.filter(s => s.jurisdiction === 'DE-BY').flatMap(s => s.witnesses)
  for (const [sourceGoalId, goalId, otherGoalId] of [
    ['550a30ba-48e0-5822-8733-38683473e37e', '35b016d8-ed2c-570c-ab64-ac39f8f962b2', '440854be-7f06-5678-91cb-ba8dcab56959'],
    ['f368e24c-c167-5f00-82ba-2bbab5597740', '440854be-7f06-5678-91cb-ba8dcab56959', '35b016d8-ed2c-570c-ab64-ac39f8f962b2'],
  ]) {
    assert.ok(byWitnesses.some(w => w.sourceGoalId === sourceGoalId && w.goalId === goalId), `${sourceGoalId}: ${goalId}`)
    assert.ok(byWitnesses.every(w => w.sourceGoalId !== sourceGoalId || w.goalId !== otherGoalId), `${sourceGoalId}: not ${otherGoalId}`)
  }
  const chemistry = checkGoalBookSourceAtlasInputs('app/scripts/config/goal-books/de-gym-chemistry-national-atlas.inputs.json', root, prerequisiteReductionContext)
  // On 25 December 2026 every row of the Chemistry source extractions was read again. The atlas uses this
  // reading only, so each witness is a decision about its own row and nothing is inherited from a cluster.
  // The 13 goals added for the KMK standards on 26 December 2026 have no official row yet.
  assert.deepEqual(chemistry.receipt.counts, { canonicalCurricularAtomicGoals: 493, publishedCurricularAtomicGoals: 452, sourceViews: 48, unresolvedSourceScopeDecisions: 504, omittedGoals: 41 })
  assert.equal(chemistry.receipt.omittedGoals.filter(g => g.reason === 'unresolved-source-scope').length, 11)
  assert.equal(chemistry.receipt.omittedGoals.filter(g => g.reason === 'no-reviewed-mapped-source-witness').length, 30)
  assertRowReading('app/scripts/config/goal-books/de-gym-chemistry-national-atlas.inputs.json', chemistry.receipt.scopes, 32)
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
    assert.equal(snapshotPaths.size, subject === 'biology' ? 21 : 30)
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
