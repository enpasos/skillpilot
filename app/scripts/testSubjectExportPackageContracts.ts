import assert from 'node:assert/strict'
import { readPreparationCanonicalGraphs } from './subjectExportPreparationEvidence'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { CompositionViewNode } from '../src/utils/authoring/compositionViewAuthoring'
import {
  SKILLPILOT_DATA_LICENSE_CATEGORY,
  SKILLPILOT_LICENSE_SCOPE_PATH,
  buildPackageLicense,
  buildSubjectExportLicensePolicy,
  canonicalGoalIndex,
  collectExternalCompositionGoalReferences,
  collectPreparationCanonicalGraphs,
  licenseCategoryForRepoSource,
  packageContentForRepoSource,
  sanitizeJsonForPackage,
  selectGoalVisualizationAssets,
  subjectExportLicenseEntries,
} from './buildSkillpilotExportPackage'
import {
  isKnownSubjectExportLicenseCategory,
  subjectExportLicenseIssues,
  unresolvedCompositionGoalReferences,
  validateExternalCompositionGoalReferences,
} from './validateSubjectExportPackages'
import { SUBJECT_EXPORT_MEMORY_CARD_REVIEW_CONFIGS } from './runSubjectExportReleaseGate'
import { readSharedBlocks, type SharedBlock } from './subjectExportSharedBlocks'
import { lentBlocks } from './lib/lendingSubjects'
import {
  isSubjectExportGoalVisualizationPath,
  legacySubjectExportGoalVisualizationPath,
  subjectExportGoalVisualizationPath,
  subjectExportMappingFileName,
  subjectExportSourceArtifactFileName,
} from './subjectExportPackagePaths'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const readJson = (path: string) => JSON.parse(readFileSync(resolve(repoRoot, path), 'utf8'))

const activeMemoryReviews = readJson(
  'curricula/DE/Gymnasium/quality/deep-understanding-rollout/de-gymnasium-math-physics.config.json',
).subjects as Array<{ landscapePath: string; memoryReviewConfigPath: string }>
for (const subject of activeMemoryReviews) {
  const landscapeId = readJson(subject.landscapePath).landscapeId
  const matching = SUBJECT_EXPORT_MEMORY_CARD_REVIEW_CONFIGS.filter(
    ({ configPath }) => readJson(configPath).landscapeId === landscapeId,
  )
  assert.equal(matching.length, 1, 'each export subject uses exactly one current memory review')
  assert.equal(matching[0].configPath, subject.memoryReviewConfigPath,
    'export release checks and report freshness follow the active evidence registry, preserving historical reviews')
}

const licensePolicy = buildSubjectExportLicensePolicy()
assert.equal(licensePolicy.defaultSkillpilotDataLicense, 'CC-BY-4.0')
assert.equal(licensePolicy.defaultSoftwareLicense, 'Apache-2.0')
assert.equal(licensePolicy.projectScopePath, SKILLPILOT_LICENSE_SCOPE_PATH)
for (const category of ['canonical-landscape', 'composition-view', 'mapping', 'provenance', 'card-deck', 'memory-card-review-audit']) {
  assert.equal(licenseCategoryForRepoSource('synthetic.json', category), SKILLPILOT_DATA_LICENSE_CATEGORY)
}
assert.equal(licenseCategoryForRepoSource('original.json', 'source-extraction'), 'official-source-provenance-only')
assert.equal(isKnownSubjectExportLicenseCategory(SKILLPILOT_DATA_LICENSE_CATEGORY), true)
assert.equal(isKnownSubjectExportLicenseCategory('skillpilot-data-apache-2.0'), true, 'Keep historical packages readable without rewriting them')
assert.equal(isKnownSubjectExportLicenseCategory('unknown-license'), false)
const licenseText = readFileSync(resolve(repoRoot, 'LICENSE'), 'utf8')
const contentLicenseText = readFileSync(resolve(repoRoot, 'LICENSES/CC-BY-4.0.txt'), 'utf8')
const scopeText = readFileSync(resolve(repoRoot, 'LICENSING.md'), 'utf8')
const licenseEntries = subjectExportLicenseEntries('synthetic-export', licenseText, contentLicenseText, scopeText)
assert.equal(licenseEntries[0].packagePath, 'synthetic-export/licenses/APACHE-2.0.txt')
assert.equal(licenseEntries[0].content?.toString('utf8'), licenseText)
assert.equal(licenseEntries[1].packagePath, 'synthetic-export/licenses/CC-BY-4.0.txt')
assert.equal(licenseEntries[1].content?.toString('utf8'), contentLicenseText)
assert.equal(licenseEntries[2].packagePath, `synthetic-export/${SKILLPILOT_LICENSE_SCOPE_PATH}`)
assert.equal(licenseEntries[2].content?.toString('utf8'), scopeText.replaceAll('(LICENSE)', '(APACHE-2.0.txt)').replaceAll('(LICENSES/CC-BY-4.0.txt)', '(CC-BY-4.0.txt)'))
const licensePaths = new Set(licenseEntries.map((entry) => entry.packagePath.replace('synthetic-export/', '')))
assert.deepEqual(subjectExportLicenseIssues(licensePolicy, licensePaths), [])
assert.equal(subjectExportLicenseIssues(licensePolicy, new Set()).length, 3)
assert.equal(subjectExportLicenseIssues({ ...licensePolicy, projectScopePath: 'missing.md' }, licensePaths).length, 1)
assert.deepEqual(subjectExportLicenseIssues({ defaultSkillpilotDataLicense: 'CC-BY-4.0' }, new Set()), [])
assert.deepEqual(subjectExportLicenseIssues({ defaultSkillpilotDataLicense: 'Apache-2.0' }, new Set()), [])
assert.deepEqual(subjectExportLicenseIssues({ ...licensePolicy, defaultSkillpilotDataLicense: 'Apache-2.0' }, new Set([
  'licenses/APACHE-2.0.txt', 'licenses/SKILLPILOT-LICENSING.md',
])), [])
const packageLicense = buildPackageLicense({ packageId: 'synthetic-export', publicationProfile: 'release' })
assert(packageLicense.includes('SPDX-License-Identifier: Apache-2.0'))
assert(packageLicense.includes('SPDX-License-Identifier: CC-BY-4.0'))
assert(packageLicense.includes('licenses/CC-BY-4.0.txt'))
assert(packageLicense.includes('Official curriculum source material remains attributable to its original publishers and is not relicensed'))
assert(packageLicense.includes('not inferred from generator, provider or curation labels'))
assert(packageLicense.includes('no review or approval is advanced by this export'))
const thirdPartyImage = { provider: 'External artist', license: 'CC-BY-SA-4.0', reviewStatus: 'pilot', url: 'https://example.org/image.png' }
assert.deepEqual(sanitizeJsonForPackage({ resourceLinks: [thirdPartyImage] }, 'canonical-landscape'), { resourceLinks: [thirdPartyImage] })

const note = 'Focused AI correction review: see curricula/DE/Gymnasium/assessments/math/review.md. No human approval claimed.'
const input = {
  goals: [{
    id: 'local',
    description: 'Interpret \\(x\\) and explain the model limit.',
    examData: { reviewNote: note },
    sourceRef: 'curricula/DE/Gymnasium/assessments/math/draft.md#task-1',
    vocabularySource: '/data/math_deck.json',
    sourceExtractionPath: 'curricula/DE/Gymnasium/input/source.json',
  }],
}
const original = JSON.stringify(input)
assert.deepEqual(sanitizeJsonForPackage(input, 'canonical-landscape'), {
  goals: [{
    id: 'local',
    description: input.goals[0].description,
    examData: { reviewNote: 'Focused AI correction review: see review.md. No human approval claimed.' },
    sourceRef: 'draft.md#task-1',
    vocabularySource: 'data/cards/math_deck.json',
  }],
})
assert.equal(JSON.stringify(input), original, 'Export sanitation must not mutate authoring data')
assert.equal(
  sanitizeJsonForPackage('See [review](curricula/DE/Gymnasium/assessments/math/review.md#finding); then `app/public/data/deck.json`.', 'canonical-landscape'),
  'See [review](review.md#finding); then `data/cards/deck.json`.',
)
assert.equal(
  sanitizeJsonForPackage('Use \\(x\\); see curricula\\DE\\Gymnasium\\assessments\\review.md and /home/author/review.json.', 'canonical-landscape'),
  'Use \\(x\\); see review.md and review.json.',
)
assert.equal(
  sanitizeJsonForPackage('See curricula/DE/Gymnasium/mapping/DE-HE/upper-secondary/math.review.json', 'canonical-landscape'),
  'See data/mappings/DE-HE/upper/math.review.json',
)
const officialUrl = 'Original: https://example.org/curricula/DE/Gymnasium/curriculum.pdf'
assert.equal(sanitizeJsonForPackage(officialUrl, 'canonical-landscape'), officialUrl, 'Official links must not be rewritten as repository paths')
const longMappingSource = 'curricula/DE/Gymnasium/mapping/DE-HE/upper-secondary/hessen_chemistry_upper_secondary_source_extraction_to_canonical_chemistry.q1-atomic-split-author-proposal-20261005-v1.q4-four-bounded-reviewed-20261013-v1.review.json'
const compactMappingName = subjectExportMappingFileName(basename(longMappingSource))
assert(compactMappingName.length <= 72 && compactMappingName.endsWith('.review.json'))
assert.equal(subjectExportMappingFileName(basename(longMappingSource)), compactMappingName,
  'long package filenames are deterministic and retain the review classifier')
assert.notEqual(subjectExportMappingFileName(`${'same-prefix-'.repeat(20)}a.review.json`),
  subjectExportMappingFileName(`${'same-prefix-'.repeat(20)}b.review.json`),
  'truncated names retain distinct source identities through a content-independent path hash')
assert.equal(sanitizeJsonForPackage(`${longMappingSource}#finding`, 'canonical-landscape'),
  `data/mappings/DE-HE/upper/${compactMappingName}#finding`,
  'internal mapping references use the exact shortened entry path and preserve fragments')
assert(`skillpilot-de-gymnasium-chemie-v0.1.0/data/mappings/DE-HE/upper/${compactMappingName}`.length <= 180)
const sourceArtifactName = subjectExportSourceArtifactFileName('curricula/DE/Gymnasium/input/DE-HE/upper/source.json')
assert.equal(sourceArtifactName.length, 76)
assert.equal(subjectExportSourceArtifactFileName('curricula\\DE\\Gymnasium\\input\\DE-HE\\upper\\source.json'), sourceArtifactName,
  'source artifact identities normalize separators and remain independent of the checkout root')
assert.notEqual(subjectExportSourceArtifactFileName('curricula/DE/Gymnasium/input/DE-BY/upper/source.json'), sourceArtifactName,
  'identical source basenames from different authored collections retain different artifact identities')
assert(`skillpilot-de-gymnasium-wirtschaftswissenschaften-v0.1.0/data/sources/DE-HE/upper/${sourceArtifactName}`.length <= 180)
for (const unsafeSourcePath of ['/home/author/source.json', '../source.json', 'C:\\source.json']) {
  assert.throws(() => subjectExportSourceArtifactFileName(unsafeSourcePath), /repository-relative/u)
}

const economics = readJson('curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_WIRTSCHAFT.de.json')
const visualGoal = economics.goals.find((goal: { resourceLinks?: Array<{ type?: string }> }) =>
  goal.resourceLinks?.some((link) => link.type === 'goal-visualization'))
assert(visualGoal, 'the actual Economics landscape contains an active visualization')
const visualInput = { goals: [visualGoal] }
const originalVisualInput = JSON.stringify(visualInput)
const visualizationErrors: string[] = []
const [visualAsset] = selectGoalVisualizationAssets(visualInput, 'wirtschaftswissenschaften', visualizationErrors)
assert.deepEqual(visualizationErrors, [])
assert(visualAsset)
assert.equal(visualAsset.record.packagePath,
  subjectExportGoalVisualizationPath('wirtschaftswissenschaften', visualGoal.id, '.png'))
assert(`skillpilot-de-gymnasium-wirtschaftswissenschaften-v0.1.0/${visualAsset.record.packagePath}`.length <= 180,
  'the actual Economics visualization fits the unchanged Windows extraction-path limit')
const sourceVisualBytes = readFileSync(visualAsset.sourcePath)
assert.equal(visualAsset.record.bytes, sourceVisualBytes.length)
assert.equal(visualAsset.record.sha256, createHash('sha256').update(sourceVisualBytes).digest('hex'),
  'only the package path changes; the exact source asset remains hash-bound')
const rewrittenVisual = sanitizeJsonForPackage(visualInput, 'canonical-landscape', undefined,
  new Map([[visualAsset.sourcePublicUrl, visualAsset.record.publicUrl]])) as typeof visualInput
assert.equal(rewrittenVisual.goals[0].resourceLinks[visualAsset.record.order].url, visualAsset.record.publicUrl,
  'the copied canonical link and visualization index point to the same compact binary path')
assert.equal(JSON.stringify(visualInput), originalVisualInput, 'source links and authored metadata remain unchanged')
for (const path of [visualAsset.record.packagePath,
  legacySubjectExportGoalVisualizationPath('wirtschaftswissenschaften', visualGoal.id, '.png')]) {
  assert(isSubjectExportGoalVisualizationPath(path, 'wirtschaftswissenschaften', visualGoal.id, '.png'),
    'validation recognizes the exact compact and historical deterministic layouts')
}
assert.equal(isSubjectExportGoalVisualizationPath(visualAsset.record.packagePath.replace('image.png', 'arbitrary.png'),
  'wirtschaftswissenschaften', visualGoal.id, '.png'), false, 'unrecognized asset layouts remain invalid')
assert.equal(
  sanitizeJsonForPackage('Unsupported asset: app/public/other.json', 'canonical-landscape'),
  'Unsupported asset: app/public/other.json',
  'Unsupported local paths must remain visible to the fail-closed package validator',
)

// A declaration resolves a legacy cross-subject dependency, not an arbitrary
// typo. Cover nested views, direct entries and subtree roots, and keep missing
// local/foreign IDs blocking even when another foreign goal is declared.
const view: Parameters<typeof unresolvedCompositionGoalReferences>[0] = {
  viewId: 'fixture-physics-view',
  landscapeId: 'fixture-physics',
  rootNodes: [{ kind: 'structure', id: 'root', children: [
    { kind: 'goalEntry', goalId: 'local' },
    { kind: 'goalEntry', goalId: 'external-entry', projectionRole: 'prerequisiteOnly' },
    { kind: 'canonicalSubtree', goalId: 'external-subtree', projectionRole: 'prerequisiteOnly' },
  ] }],
}
const local = new Set(['local'])
const external = new Set(['external-entry', 'external-subtree'])
assert.deepEqual(unresolvedCompositionGoalReferences(view, local, external), [])
assert.deepEqual(unresolvedCompositionGoalReferences(view, local, new Set()), ['external-entry', 'external-subtree'])
assert.deepEqual(unresolvedCompositionGoalReferences(view, local, new Set(['external-entry'])), ['external-subtree'])
assert.deepEqual(unresolvedCompositionGoalReferences(
  { rootNodes: [{ kind: 'goalEntry', goalId: 'undeclared' }] }, local, external,
), ['undeclared'])
assert.deepEqual(unresolvedCompositionGoalReferences(
  { rootNodes: [{ kind: 'goalEntry', goalId: 'local-typo' }] }, local, external,
), ['local-typo'])

const externalOwners = new Map([...external].map((goalId) => [goalId, {
  goalId, targetLandscapeId: 'fixture-mathematics', targetFrameworkId: null,
  targetSubject: 'Mathematik', targetTitle: goalId,
}]))
const fixtureViews = [{ path: 'data/views/fixture.view.json', data: view }]
const compositionErrors: string[] = []
const viewReferences = collectExternalCompositionGoalReferences(fixtureViews, local, externalOwners, compositionErrors)
assert.deepEqual(compositionErrors, [])
assert.equal(viewReferences.length, 2, 'explicit entries and subtree roots receive separate source-bound declarations')
const validatedViewReferences = validateExternalCompositionGoalReferences(viewReferences, fixtureViews, local)
assert.deepEqual(validatedViewReferences.issues, [])
assert.deepEqual([...validatedViewReferences.byViewPath.get(fixtureViews[0].path) ?? []], [...external])
for (const replacement of [
  { fromViewId: 'another-view' },
  { fromViewPath: 'data/views/another.view.json' },
  { targetGoalId: 'unknown-goal' },
  { targetLandscapeId: null },
  { nodeKind: 'canonicalSubtree' },
  { projectionRole: 'target' },
]) {
  const invalid = structuredClone(viewReferences)
  Object.assign(invalid[0] as Record<string, unknown>, replacement)
  assert(validateExternalCompositionGoalReferences(invalid, fixtureViews, local).issues.length > 0,
    'invalid view ownership, goal, role and node-kind declarations must fail closed')
}
for (const conflictingNode of [
  { kind: 'goalEntry', goalId: 'external-entry', projectionRole: 'target' },
  { kind: 'canonicalSubtree', goalId: 'external-entry', projectionRole: 'prerequisiteOnly' },
]) {
  const conflictingView = {
    ...view,
    rootNodes: [...(Array.isArray(view.rootNodes) ? view.rootNodes : []), conflictingNode],
  }
  const checked = validateExternalCompositionGoalReferences(
    viewReferences, [{ path: fixtureViews[0].path, data: conflictingView }], local,
  )
  assert(checked.issues.length > 0,
    'one legitimate prerequisite occurrence cannot authorize a second target or undeclared node-kind occurrence')
  assert.equal(checked.byViewPath.get(fixtureViews[0].path)?.has('external-entry'), false,
    'a mixed external goal is excluded from the declared composition closure')
}
const unknownViewErrors: string[] = []
collectExternalCompositionGoalReferences([{ path: 'data/views/unknown.view.json', data: {
  viewId: 'unknown', rootNodes: [{ kind: 'goalEntry', goalId: 'unknown', projectionRole: 'prerequisiteOnly' }],
} }], local, externalOwners, unknownViewErrors)
assert.equal(unknownViewErrors.length, 1, 'unknown canonical owners cannot be declared as external prerequisites')

// A foreign acquisition target is supported only by a real prerequisite path
// from a target consumer in this view, and the package preserves that evidence.
type PreparationNode = { kind: string; goalId: string; projectionRole: string }
type AcquisitionNode = PreparationNode & { placementEvidence: {
  role: string; consumerGoalId: string; requiredByPath: string[]; rationale: string
} }
const preparationView = {
  viewId: 'prepared-view', landscapeId: 'fixture-physics', rootNodes: [
    { kind: 'goalEntry', goalId: 'local', projectionRole: 'target' },
    { kind: 'goalEntry', goalId: 'external-entry', projectionRole: 'target', placementEvidence: {
      role: 'reviewedPreparation', consumerGoalId: 'local',
      requiredByPath: ['local', 'external-entry'], rationale: 'Acquire the existing prerequisite before its consumer.',
    } },
  ] as [PreparationNode, AcquisitionNode],
}
const preparationGraph = new Map([['local', { requires: ['external-entry'] }], ['external-entry', { requires: [] }]])
const preparationViews = [{ path: 'data/views/prepared.view.json', data: preparationView }]
const preparationErrors: string[] = []
const preparationRefs = collectExternalCompositionGoalReferences(preparationViews, local, externalOwners, preparationErrors, preparationGraph)
assert.deepEqual(preparationErrors, [])
assert.equal(preparationRefs.length, 1)
assert.deepEqual(validateExternalCompositionGoalReferences(preparationRefs, preparationViews, local, preparationGraph).issues, [])
const sanitizedPreparation = sanitizeJsonForPackage({
  ...preparationView, rationale: 'Unrelated source rationale is still omitted.',
  rootNodes: [preparationView.rootNodes[0], { ...preparationView.rootNodes[1], placementEvidence: {
    ...preparationView.rootNodes[1].placementEvidence,
    rationale: 'Placement reviewed in curricula/DE/Gymnasium/review.json.',
  } }],
}, 'composition-view') as typeof preparationView & { rationale?: string }
assert.equal(sanitizedPreparation.rationale, undefined)
assert.equal(sanitizedPreparation.rootNodes[1].placementEvidence.rationale, 'Placement reviewed in review.json.')
assert.deepEqual(validateExternalCompositionGoalReferences(preparationRefs,
  [{ path: preparationViews[0].path, data: sanitizedPreparation }], local, preparationGraph).issues, [],
  'the finished sanitized payload retains the required acquisition rationale and rewrites its local references')
for (const change of ['broken-edge', 'missing-consumer', 'wrong-endpoint', 'missing-evidence'] as const) {
  const altered = structuredClone(preparationView)
  const graph = new Map(preparationGraph)
  if (change === 'broken-edge') graph.set('local', { requires: [] })
  if (change === 'missing-consumer') altered.rootNodes.shift()
  if (change === 'wrong-endpoint') altered.rootNodes[1].placementEvidence!.requiredByPath = ['local', 'unrelated']
  if (change === 'missing-evidence') delete (altered.rootNodes[1] as Partial<AcquisitionNode>).placementEvidence
  const errors: string[] = []
  collectExternalCompositionGoalReferences([{ path: preparationViews[0].path, data: altered }], local, externalOwners, errors, graph)
  assert(errors.length > 0, `${change}: unproved external acquisition must fail`)
}
const forgedPreparation = structuredClone(preparationRefs)
;(forgedPreparation[0] as Record<string, unknown>).preparationEvidence = { consumerGoalId: 'local', requiredByPath: ['local', 'other', 'external-entry'] }
assert(validateExternalCompositionGoalReferences(forgedPreparation, preparationViews, local).issues.length > 0,
  'changing the declared path independently of its source must fail')
const indirectPreparation = structuredClone(preparationView)
indirectPreparation.rootNodes[1].placementEvidence!.requiredByPath = ['local', 'middle', 'external-entry']
const indirectViews = [{ path: preparationViews[0].path, data: indirectPreparation }]
const validIndirectGraph = new Map([
  ['local', { requires: ['middle'] }], ['middle', { requires: ['external-entry'] }], ['external-entry', { requires: [] }],
])
const indirectErrors: string[] = []
const indirectRefs = collectExternalCompositionGoalReferences(indirectViews, local, externalOwners, indirectErrors, validIndirectGraph)
assert.deepEqual(indirectErrors, [])
assert.deepEqual(validateExternalCompositionGoalReferences(indirectRefs, indirectViews, local, validIndirectGraph).issues, [])
for (const missing of [true, false]) {
  const invalidGraph = new Map(validIndirectGraph)
  if (missing) invalidGraph.delete('middle')
  else invalidGraph.set('middle', { requires: [] })
  const result = validateExternalCompositionGoalReferences(indirectRefs, indirectViews, local, invalidGraph)
  assert(result.issues.length > 0, 'matching source/declaration cannot authorize a missing or fabricated downstream edge')
  assert(!result.byViewPath.get(preparationViews[0].path)?.has('external-entry'))
}
const graphProof = { schemaVersion: 1, catalogs: [{ landscapeId: 'foreign', canonicalSourceSha256: 'a'.repeat(64),
  goals: [{ id: 'middle', requires: ['external-entry'], contains: [] }, { id: 'external-entry', requires: [], contains: [] }] }] }
assert.deepEqual(readPreparationCanonicalGraphs(graphProof, local).issues, [])
for (const change of ['overlap', 'duplicate', 'cluster', 'source-hash', 'unknown-field']) {
  const proof = structuredClone(graphProof)
  if (change === 'overlap') proof.catalogs[0].goals[0].id = 'local'
  if (change === 'duplicate') proof.catalogs[0].goals.push(proof.catalogs[0].goals[0])
  if (change === 'cluster') (proof.catalogs[0].goals[0].contains as string[]).push('external-entry')
  if (change === 'source-hash') proof.catalogs[0].canonicalSourceSha256 = 'invalid'
  if (change === 'unknown-field') Object.assign(proof.catalogs[0], { trusted: true })
  const result = readPreparationCanonicalGraphs(proof, local)
  assert(result.issues.length > 0, change)
  assert.equal(result.graph.size, 0, 'malformed evidence cannot contribute any graph nodes')
}
const mixedPreparations = structuredClone(preparationView)
mixedPreparations.rootNodes.push({ kind: 'goalEntry', goalId: 'external-entry', projectionRole: 'target' })
const mixedResult = validateExternalCompositionGoalReferences(preparationRefs,
  [{ path: preparationViews[0].path, data: mixedPreparations }], local, preparationGraph)
assert(mixedResult.issues.length > 0)
assert.equal(mixedResult.byViewPath.get(preparationViews[0].path)?.has('external-entry'), false,
  'one proved acquisition occurrence never authorizes an unproved second occurrence')
assert(validateExternalCompositionGoalReferences(preparationRefs,
  [{ path: preparationViews[0].path, data: { ...preparationView, rootNodes: [preparationView.rootNodes[1]] } }],
  local, preparationGraph).issues.length > 0, 'package validation also requires the selected local consumer')
const overriddenConsumerView = { ...preparationView, rootNodes: [
  { kind: 'canonicalSubtree', goalId: 'consumer-cluster', projectionRole: 'target' },
  { kind: 'goalEntry', goalId: 'local', projectionRole: 'prerequisiteOnly' },
  preparationView.rootNodes[1],
] }
const overrideGraph = new Map<string, { requires?: string[]; contains?: string[] }>([
  ...preparationGraph, ['consumer-cluster', { contains: ['local'] }],
])
const overrideLocalIds = new Set([...local, 'consumer-cluster'])
const overrideErrors: string[] = []
collectExternalCompositionGoalReferences([{ path: preparationViews[0].path, data: overriddenConsumerView }],
  overrideLocalIds, externalOwners, overrideErrors, overrideGraph)
assert(overrideErrors.length > 0, 'a specific prerequisite-only override excludes the consumer from the target scope')
assert(validateExternalCompositionGoalReferences(preparationRefs,
  [{ path: preparationViews[0].path, data: overriddenConsumerView }], overrideLocalIds, overrideGraph).issues.length > 0,
  'package validation honors the same source-role specificity')

// A course can teach whole blocks of another subject. Its views name them as ordinary targets, without a role, and the
// package names each block, so that a reader can check that a view takes it whole.
const lentBlock: SharedBlock = { blockId: 'lent-block', landscapeId: 'fixture-economics', goalIds: ['lent-a', 'lent-b'], taskId: 'lent-task' }
const lentOwners = new Map(['lent-a', 'lent-b', 'lent-task', 'lent-deck', 'other-goal'].map(goalId => [goalId, {
  goalId, targetLandscapeId: 'fixture-economics', targetFrameworkId: null, targetSubject: 'Wirtschaftswissenschaften', targetTitle: goalId,
}]))
const lentView = (goalIds: string[], extra: Array<Record<string, string>> = []) => [{ path: 'data/views/lent.view.json', data: {
  viewId: 'lent-view', landscapeId: 'fixture-politics',
  rootNodes: [{ kind: 'structure', children: [...['local', ...goalIds].map(goalId => ({ kind: 'goalEntry', goalId })), ...extra] }],
} }]
const collectLent = (views: ReturnType<typeof lentView>, errors: string[]) => collectExternalCompositionGoalReferences(
  views, local, lentOwners, errors, new Map(), { blocks: [lentBlock], deckIds: new Set(['lent-deck']) })
const checkLent = (references: Parameters<typeof validateExternalCompositionGoalReferences>[0], views: ReturnType<typeof lentView>, blocks = [lentBlock]) =>
  validateExternalCompositionGoalReferences(references, views, local, new Map(), blocks).issues
const wholeBlock = lentView(['lent-a', 'lent-b', 'lent-task', 'lent-deck'])
const lentErrors: string[] = []
const lentReferences = collectLent(wholeBlock, lentErrors)
assert.deepEqual(lentErrors, [])
assert.deepEqual(lentReferences.map(reference => (reference as Record<string, unknown>).sharedBlockEvidence), [
  ...Array(3).fill({ kind: 'block', blockId: 'lent-block' }), { kind: 'cardDeck' }])
assert.deepEqual(checkLent(lentReferences, wholeBlock), [])
const sortedKeys = (value: unknown) => JSON.parse(JSON.stringify(value, (_key, part) => part && typeof part === 'object' && !Array.isArray(part)
  ? Object.fromEntries(Object.entries(part).sort(([left], [right]) => left < right ? -1 : 1)) : part))
assert.deepEqual(checkLent(sortedKeys(lentReferences), wholeBlock), [], 'a package writes the fields of its files in alphabetical order')
const preparedPart = lentView(['lent-a', 'lent-task'], [{ kind: 'goalEntry', goalId: 'lent-b', projectionRole: 'prerequisiteOnly' }])
const preparedErrors: string[] = []
assert.deepEqual(checkLent(collectLent(preparedPart, preparedErrors), preparedPart), [], 'a Land can need one goal of the block only as a preparation')
assert.deepEqual(preparedErrors, [])
for (const goalIds of [['lent-a', 'lent-task'], ['lent-a', 'lent-b'], ['other-goal']]) {
  const errors: string[] = [], views = lentView(goalIds)
  collectLent(views, errors)
  assert.equal(errors.length, goalIds.length, 'a part of a block, a block without its task and a goal outside every block are no targets')
  const claimed = goalIds.map(targetGoalId => ({ ...lentReferences[0] as Record<string, unknown>, targetGoalId })) as typeof lentReferences
  assert.equal(checkLent(claimed, views).length, goalIds.length, 'nor can a package claim them')
}
assert(checkLent(lentReferences, wholeBlock, []).length > 0, 'a package that names no shared block cannot teach its goals')
assert(checkLent(lentReferences, wholeBlock, [{ ...lentBlock, landscapeId: 'fixture-physics' }]).length > 0, 'the owner of the block has to match')
for (const evidence of [{ kind: 'block', blockId: 'another-block' }, { kind: 'cardDeck' }, { kind: 'block' }, 'lent-block']) {
  const forged = structuredClone(lentReferences)
  Object.assign(forged[0] as Record<string, unknown>, { sharedBlockEvidence: evidence })
  assert(checkLent(forged, wholeBlock).length > 0, 'the reason of a target is checked at the view, never believed')
}
assert.deepEqual(readSharedBlocks(undefined, local), { blocks: [], issues: [] })
assert.deepEqual(readSharedBlocks([lentBlock], local).issues, [])
for (const wrong of [{}, [{ ...lentBlock, title: 'extra' }], [{ ...lentBlock, goalIds: [] }], [lentBlock, lentBlock], [{ ...lentBlock, taskId: 'local' }]]) {
  assert(readSharedBlocks(wrong, local).issues.length > 0)
  assert.equal(readSharedBlocks(wrong, local).blocks.length, 0, 'a malformed list proves nothing')
}

// Exercise the current regressions with the actual production sanitizer and
// view resolver. These checks only read the curricula; no QA state is written.
const canonicalDir = 'curricula/DE/Gymnasium/canonical'
const math = readJson(`${canonicalDir}/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json`)
const sanitizedMath = JSON.stringify(sanitizeJsonForPackage(math, 'canonical-landscape'))
assert(!sanitizedMath.includes('curricula/DE/Gymnasium/'), 'Exported Mathematics must not contain repository-local paths')

type Goal = { id: string, contains?: string[], requires?: string[] }
const physics = readJson(`${canonicalDir}/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json`) as { goals: Goal[] }
const sanitizedPhysics = JSON.stringify(sanitizeJsonForPackage(
  readJson(`${canonicalDir}/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json`), 'canonical-landscape',
))
assert(!sanitizedPhysics.includes('curricula/DE/Gymnasium/'), 'Exported Physics must not contain repository-local paths')
const physicsIds = new Set(physics.goals.map((goal) => goal.id))
const declaredPhysicsDependencies = new Set(physics.goals.flatMap((goal) => [
  ...(goal.contains ?? []), ...(goal.requires ?? []),
]).filter((id) => !physicsIds.has(id)))
const foreignGoalIds = new Set(readdirSync(resolve(repoRoot, canonicalDir))
  .filter((file) => file.endsWith('.json') && file !== 'DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json')
  .flatMap((file) => (readJson(`${canonicalDir}/${file}`).goals as Goal[]).map((goal) => goal.id)))
for (const id of declaredPhysicsDependencies) {
  assert(foreignGoalIds.has(id), `External Physics dependency must have a canonical owner: ${id}`)
}
const physicsViewDir = 'curricula/DE/Gymnasium/composition-views/physik'
const physicsViews = readdirSync(resolve(repoRoot, physicsViewDir))
  .filter((file) => file.endsWith('.view.json'))
  .map((file) => ({ path: `data/views/${file}`, data: readJson(`${physicsViewDir}/${file}`) }))
const legacyViewError = /composition view format 1\.3 is unsupported/u
const extensionFixturePath = 'contracts/composition-view/v1.3/examples/extensions/neutral.view.json'
const extensionView = { path: 'data/views/neutral-extensions.view.json', data: readJson(extensionFixturePath) }
assert.throws(() => packageContentForRepoSource(resolve(repoRoot, extensionFixturePath), 'composition-view'), legacyViewError)
assert.throws(() => collectExternalCompositionGoalReferences([extensionView], local, externalOwners, []), legacyViewError)
assert.throws(() => validateExternalCompositionGoalReferences(undefined, [extensionView], local), legacyViewError)
const mislabelledViews: Parameters<typeof validateExternalCompositionGoalReferences>[1] = [
  { path: 'data/views/mislabelled-groups.view.json', data: { viewFormatVersion: '1.0', electionGroups: [] } },
  { path: 'data/views/mislabelled-history.view.json', data: { viewFormatVersion: '1.0', historicalAssessmentPlacements: {} } },
  { path: 'data/views/mislabelled-extension.view.json', data: {
    viewFormatVersion: '1.0', rootNodes: [{ kind: 'structure', children: [{ kind: 'structure', extension: {} }] }],
  } },
]
for (const view of mislabelledViews) {
  assert.throws(() => collectExternalCompositionGoalReferences([view], local, externalOwners, []), legacyViewError)
  assert.throws(() => validateExternalCompositionGoalReferences(undefined, [view], local), legacyViewError)
}
// Learning units declared on view nodes (view format 1.4) wait for a lossless package transport.
const unitViewError = /composition view format 1\.4 is unsupported/u
const unitFixturePath = 'contracts/composition-view/v1.4/examples/units/units-gk.view.json'
assert.throws(() => packageContentForRepoSource(resolve(repoRoot, unitFixturePath), 'composition-view'), unitViewError)
const unitViews: Parameters<typeof validateExternalCompositionGoalReferences>[1] = [
  { path: 'data/views/units.view.json', data: readJson(unitFixturePath) },
  { path: 'data/views/mislabelled-coverage.view.json', data: { viewFormatVersion: '1.0', learningUnitCoverage: 'partial' } },
  { path: 'data/views/mislabelled-unit.view.json', data: {
    viewFormatVersion: '1.0', rootNodes: [{ kind: 'structure', children: [{ kind: 'structure', learningUnit: {} }] }],
  } },
]
for (const view of unitViews) {
  assert.throws(() => collectExternalCompositionGoalReferences([view], local, externalOwners, []), unitViewError)
  assert.throws(() => validateExternalCompositionGoalReferences(undefined, [view], local), unitViewError)
}
const partialOrderSchema = 'https://skillpilot.com/schemas/composition-view/v1.2/composition-view.schema.json'
const partialOrderViews = physicsViews.filter(({ data }) => data.$schema === partialOrderSchema)
assert.equal(partialOrderViews.filter(({ path }) => /\/de-he-/.test(path)).length, 10,
  'all ten Hessen stage and duration views exercise the source-format 1.2 export route')
const viewNodes = (nodes: CompositionViewNode[]): CompositionViewNode[] =>
  nodes.flatMap(node => [node, ...viewNodes(Array.isArray(node.children) ? node.children : [])])
const structureOrders = (nodes: CompositionViewNode[]) => viewNodes(nodes).flatMap(node =>
  Object.hasOwn(node, 'childOrder') ? [{ id: node.id, order: node.childOrder }] : [])
for (const { path, data } of partialOrderViews) {
  const original = JSON.stringify(data)
  const payload = packageContentForRepoSource(resolve(repoRoot, physicsViewDir, basename(path)), 'composition-view')
  const packaged = JSON.parse(payload.toString('utf8'))
  assert.equal(packaged.$schema, partialOrderSchema, `${path}: export must retain the source schema`)
  assert.equal(packaged.viewFormatVersion, '1.2', `${path}: export must not downgrade a new source view`)
  const sourceOrders = structureOrders(data.rootNodes)
  assert(sourceOrders.length > 0, `${path}: exercise an authored partial-order payload`)
  assert.deepEqual(structureOrders(packaged.rootNodes), sourceOrders, `${path}: recursive package sanitation must retain every order endpoint`)
  assert.deepEqual(unresolvedCompositionGoalReferences(packaged, physicsIds, new Set([
    ...declaredPhysicsDependencies,
    ...foreignGoalIds,
  ])), [], `${path}: retained order metadata must not replace canonical goal references`)
  assert.equal(JSON.stringify(data), original, `${path}: authoring payload stays unchanged`)
}
const physicsViewErrors: string[] = []
const physicsViewReferences = collectExternalCompositionGoalReferences(
  physicsViews, physicsIds, canonicalGoalIndex(resolve(repoRoot, `${canonicalDir}/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json`)), physicsViewErrors,
)
assert.deepEqual(physicsViewErrors, [], 'all external Physics composition prerequisites have canonical owners')
const validatedPhysicsViewReferences = validateExternalCompositionGoalReferences(physicsViewReferences, physicsViews, physicsIds,
  new Map<string, { requires?: readonly string[]; contains?: readonly string[] }>([...readPreparationCanonicalGraphs(collectPreparationCanonicalGraphs(physicsViewReferences, physicsIds), physicsIds).graph,
    ...physics.goals.map(goal => [goal.id, goal] as const)]))
assert.deepEqual(validatedPhysicsViewReferences.issues, [])
const packagedPhysicsViews = physicsViews.map(({ path }) => ({ path,
  data: JSON.parse(packageContentForRepoSource(resolve(repoRoot, physicsViewDir, basename(path)), 'composition-view').toString('utf8')),
}))
assert.deepEqual(validateExternalCompositionGoalReferences(physicsViewReferences, packagedPhysicsViews, physicsIds,
  new Map<string, { requires?: readonly string[]; contains?: readonly string[] }>([
    ...readPreparationCanonicalGraphs(collectPreparationCanonicalGraphs(physicsViewReferences, physicsIds), physicsIds).graph,
    ...physics.goals.map(goal => [goal.id, goal] as const),
  ])).issues, [], 'finished package payloads retain every declared foreign acquisition contract')
// Politics and Economics teaches whole blocks of Economics: every view declares them, and the finished package proves them.
const politicsViewDir = 'curricula/DE/Gymnasium/composition-views/politik-und-wirtschaft'
const politicsPath = `${canonicalDir}/DE_DEU_S_GYM_CANONICAL_POLITIKWIRTSCHAFT.de.json`
const politics = readJson(politicsPath) as { landscapeId: string; goals: Goal[] }
const politicsIds = new Set(politics.goals.map(goal => goal.id))
const politicsViews = readdirSync(resolve(repoRoot, politicsViewDir)).filter(file => file.endsWith('.view.json'))
  .map(file => ({ path: `data/views/${file}`, data: readJson(`${politicsViewDir}/${file}`) }))
const politicsLent = lentBlocks(repoRoot, politics.landscapeId), politicsErrors: string[] = []
const politicsReferences = collectExternalCompositionGoalReferences(
  politicsViews, politicsIds, canonicalGoalIndex(resolve(repoRoot, politicsPath)), politicsErrors, undefined, politicsLent)
assert.deepEqual(politicsErrors, [])
assert(politicsLent.blocks.length > 100 && politicsReferences.length > 1000)
assert.deepEqual(readSharedBlocks(politicsLent.blocks, politicsIds).issues, [])
assert.deepEqual(validateExternalCompositionGoalReferences(politicsReferences, politicsViews, politicsIds,
  new Map(politics.goals.map(goal => [goal.id, goal] as const)), politicsLent.blocks).issues, [])
// The first child opens each regular section. In Saarland the cart follows in upper secondary.
const motionClosingId = 'eb19a416-1df6-5016-b7ef-1f0b99d42c46'
// In the common course the cart experiment opens E1 and its closing task
// follows all three blocks. The Land routes below keep their own placement.
const nationalMotionViews = physicsViews.filter(({ path }) => path.startsWith('data/views/de-de-gym-'))
assert.equal(nationalMotionViews.length, 5)
for (const { path, data } of nationalMotionViews) {
  const exported = packagedPhysicsViews.find(view => view.path === path)
  assert(exported, path)
  assert.deepEqual(exported.data.rootNodes, data.rootNodes, path)
  const nodes = viewNodes(exported.data.rootNodes)
  const upper = !path.endsWith('/de-de-gym-seki-physics.view.json')
  const carts = nodes.filter(node => node.kind === 'structure' && node.id === 'physics-motion-cart')
  assert.equal(carts.length, Number(upper), path)
  assert.equal(nodes.filter(node => node.goalId === motionClosingId).length, Number(upper), path)
  if (!upper) continue
  const [cart] = carts
  assert(cart?.kind === 'structure', path)
  assert.deepEqual(nodes.filter(node => node.kind === 'structure' && node.children.includes(cart))
    .map(node => node.id), ['physics-e1'], path)
  const uniform = '71774e62-0942-5c6c-b518-121a0e797c4a'
  const reversal = 'f8e48cda-0bc0-51a9-877f-1602136eb95c'
  const speed = '8eafd1ce-aec4-5942-bf1f-f0a8a89a31be'
  assert.deepEqual(cart.children.map(child => child.kind === 'structure' ? child.id : child), [
    { kind: 'goalEntry', goalId: 'd848a3f7-b4a8-51f4-8488-709ed645a82e' },
    uniform, speed, reversal, { kind: 'goalEntry', goalId: motionClosingId },
  ], path)
  assert.deepEqual(cart.childOrder, { after: [{ unit: speed, after: uniform }, { unit: reversal, after: speed }] }, path)
}
const earlyMotionViews = partialOrderViews.filter(({ path }) => /\/de-(sl|sn|st)-(seki|gk|lk)\.view\.json$/u.test(path))
assert.equal(earlyMotionViews.length, 9, 'all early measurement views use the 1.2 export route')
for (const { path, data } of earlyMotionViews) {
  const packaged = packagedPhysicsViews.find(view => view.path === path)
  assert(packaged, path)
  assert.deepEqual(packaged.data.rootNodes, data.rootNodes, `${path}: retain every placement and its order`)
  const nodes = viewNodes(packaged.data.rootNodes)
  const full = !path.endsWith('-seki.view.json')
  assert.equal(nodes.filter(node => node.kind === 'goalEntry' && node.goalId === motionClosingId).length, Number(full), path)
  const groups = nodes.filter(node => node.kind === 'structure' && node.id === 'physics-motion-and-acceleration')
  assert.equal(groups.length, Number(full), path)
  const sections = nodes.flatMap(node => {
    if (node.kind !== 'structure' || !node.id.startsWith('physics-motion-')) return []
    if (node.id === 'physics-motion-and-acceleration') {
      assert.deepEqual(node.children.map(child => child.kind === 'structure' ? child.id : child),
        ['physics-motion-cart', 'physics-motion-speed', { kind: 'goalEntry', goalId: motionClosingId }], path)
      assert.deepEqual(node.childOrder, { after: [{ unit: 'physics-motion-speed', after: 'physics-motion-cart' }] }, path)
      return []
    }
    if (node.id === 'physics-motion-speed') {
      assert.deepEqual(node.children.map(child => child.kind), ['canonicalSubtree', 'goalEntry'], path)
    } else assert.equal(node.children[0]?.kind, 'goalEntry', `${path}: ${node.id} opening`)
    return [[node.id, ...node.children.map(child => {
      assert(typeof child.goalId === 'string' && physicsIds.has(child.goalId) && child.projectionRole !== 'prerequisiteOnly', node.id)
      return child.goalId.slice(0, 8)
    })]]
  })
  const expected = [['physics-motion-measurement', '156708d0', 'ce431132', 'cd182a3c']]
  if (!path.endsWith('/de-sl-seki.view.json')) {
    expected.push(['physics-motion-cart', 'd848a3f7', '971beafa', '74cc92a7', '1e459a1b', '092df3f3'])
  }
  if (full) expected.push(['physics-motion-speed', 'bf8517a9', '235a6d5f'])
  assert.deepEqual(sections, expected, path)
  if (path.includes('/de-st-')) {
    const lower = path.endsWith('/de-st-seki.view.json')
    const parents = (id: string) => nodes.flatMap(node => node.kind === 'structure'
      && node.children.some(child => child.kind === 'structure' ? child.id === id : child.goalId === id)
      ? [node.id] : [])
    assert.deepEqual(parents('physics-motion-measurement'), ['physics-st-j6-topic-dc91c82d464d'], path)
    assert.deepEqual(parents(lower ? 'physics-motion-cart' : 'physics-motion-and-acceleration'),
      ['physics-st-j9-topic-c3f9e8323c3a'], path)
    const deck = '9f2f5ab8-0ae4-5792-b831-82a05af5895c'
    assert.deepEqual(nodes.filter(node => node.goalId === deck).map(node => node.projectionRole ?? 'target'), ['target'], path)
    if (lower) assert.deepEqual(parents(deck), ['physics-st-unit-j9-practice'], path)
    const tangent = nodes.filter(node => node.goalId === 'bf8517a9-142b-5789-826a-767f3b277998')
    assert.deepEqual(tangent.map(node => node.projectionRole ?? 'target'), [lower ? 'prerequisiteOnly' : 'target'], path)
    if (lower) assert.equal(tangent[0].acquisitionPlacement, true, path)
  }
  // An acquisition place and a prerequisite can refer to the same goal. Count both occurrences.
  const externalIds = unresolvedCompositionGoalReferences(data, physicsIds, new Set())
  assert(externalIds.length > 0, path)
  const declaredIds = physicsViewReferences.flatMap(ref =>
    ref && typeof ref === 'object' && !Array.isArray(ref) && ref.fromViewPath === path ? [ref.targetGoalId] : [])
  assert.deepEqual(declaredIds, externalIds, `${path}: declare every external occurrence`)
}
const bbViewPrerequisites = validatedPhysicsViewReferences.byViewPath.get('data/views/de-bb-gk.view.json')
assert(bbViewPrerequisites?.has('09f47964-2cd0-410e-93ee-9632b582fc91'),
  'the source-bound Mathematics function concept is retained even without a direct Physics prerequisite edge')
let checkedViews = 0
for (const { path, data } of physicsViews) {
  assert.deepEqual(unresolvedCompositionGoalReferences(
    data, physicsIds, new Set([...declaredPhysicsDependencies, ...(validatedPhysicsViewReferences.byViewPath.get(path) ?? [])]),
  ), [], `${path}: every composition reference must be local or declared external`)
  checkedViews += 1
}
assert(checkedViews > 0)
process.stdout.write(`Subject export contracts passed: own-work licensing, retained third-party terms, sanitation, unresolved-reference negatives, current Mathematics, ${checkedViews} Physics views.\n`)
