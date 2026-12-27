import assert from 'node:assert/strict'
import { loadVerifiedPrerequisiteReductionContext } from './prerequisiteReductionProof'
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import { testGoalBookInputIsolation } from './testGoalBookInputIsolation'
import { testGoalBookUnitChaptersModel } from './testGoalBookUnitChaptersModel'
import {
  normalizeCanonicalLandscape,
  resolveCanonicalNodeType,
} from '../src/utils/authoring/canonicalAuthoring'
import {
  collectCompositionProjectionRoleGoalIds,
  compileCompositionView,
  normalizeCompositionView,
  type CompositionView,
  type CompiledCompositionPreviewNode,
} from '../src/utils/authoring/compositionViewAuthoring'
import {
  buildGoalBookModel,
  buildGoalBookUnitChaptersModel,
  canonicalGoalMatchesDeclaredCourseProfile,
  fingerprintSemanticKindSourceGoal,
  loadGoalBookBuildInputs,
  loadGoalBookUnitChaptersBuildInputs,
  parseAndValidateGoalBookModel,
  parseSubjectDurationModelPolicy,
  stableGoalBookJson,
  type GoalBookBuildInput,
} from './goalBookModel'
import {
  fingerprintGoalEvidenceReviewInput,
  fingerprintGoalForEvidence,
} from './goalEvidenceProfileModel'
import { deriveBavariaOptionalOnlyGoalIds } from './mathBavariaOptionalCourseProjection'
import { parseGoalBookPublicationIndex } from './checkGoalBookPublication'

// Edition unit-chapters-v1 (model 1.2) needs no published book; it runs first.
await testGoalBookUnitChaptersModel()
const prerequisiteReductionContext = await loadVerifiedPrerequisiteReductionContext()
// The batch gives all editions one verified context. Both course books must still
// validate their current positive-evidence records exactly as standalone builds do.
for (const suffix of ['', '-de']) {
  const path = fileURLToPath(new URL(`./config/goal-books/us-linear-algebra-mit-1806-aligned${suffix}.json`, import.meta.url))
  const standalone = await loadGoalBookUnitChaptersBuildInputs(path)
  const batch = await loadGoalBookUnitChaptersBuildInputs(path, undefined, prerequisiteReductionContext)
  assert.deepEqual(batch.model, standalone.model)
  if (suffix === '') {
    const { config } = batch
    const read = (file: string) => readFile(new URL(`../../${file}`, import.meta.url), 'utf8')
    const qa = JSON.parse(await read(config.goalVisualizationQaPath)) as {
      records: Array<{ imageUrl: string; assetSha256: string }>
    }
    const evidenceReviewSources = await Promise.all(config.evidenceReviewPaths.map(async (path) => ({
      path, text: await read(path),
    })))
    const first = evidenceReviewSources[0]
    const rows = first.text.trim().split('\n')
    rows[0] = JSON.stringify({ ...JSON.parse(rows[0]), reviewInputFingerprint: `sha256:${'0'.repeat(64)}` })
    first.text = rows.join('\n')
    const landscape = JSON.parse(await read(config.landscapePath))
    assert.throws(() => buildGoalBookUnitChaptersModel({
      config, landscape, prerequisiteReductionContext, evidenceReviewSources, goalVisualizationQa: qa,
      goalVisualizationAssetDigests: Object.fromEntries(qa.records.map(row => [row.imageUrl, row.assetSha256])),
    }), /stale reviewInputFingerprint/u, 'A course outside the verified catalog still requires current evidence.')
  }
}
await testGoalBookInputIsolation(prerequisiteReductionContext)

const PILOT_GOAL_ID = '8dd9f210-2683-5902-acab-e3be22725232'
const PILOT_PREREQUISITE_ID = '65365dce-f33f-49d8-9516-42f75883aa86'
const LEGACY_PILOT_PREREQUISITE_ID = '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'
const LANDSCAPE_PATH = 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'
const SEKI_VIEW_PATH = 'curricula/DE/Gymnasium/composition-views/mathematik/de-de-seki.view.json'
const SEMANTIC_KIND_LEDGER_PATH = 'curricula/DE/Gymnasium/quality/release-model/mathematik.semantic-kinds.json'
const GOAL_VISUALIZATION_QA_PATH = 'curricula/DE/Gymnasium/quality/goal-visualization-qa/mathematik.qa.json'
const PILOT_EVIDENCE_REVIEW_PATH = 'curricula/DE/Gymnasium/quality/goal-evidence/canonical-math-representation-choice-pilot.review.jsonl'
const DESCRIPTION_UNDERSTANDING_EVIDENCE_CALIBRATION_CONFIG_PATH = './config/goal-books/de-de-gym-math-description-understanding-evidence-calibration.json'
const DESCRIPTION_UNDERSTANDING_EVIDENCE_CALIBRATION_GOAL_IDS = [
  'cf474eab-1379-4877-907e-58b0892ce734',
  '6b0075bb-f71c-59f6-ab98-fb894568cc26',
  '2242c379-ddbb-4f03-8aed-13f49a4674e8',
  '8dd9f210-2683-5902-acab-e3be22725232',
  'e09072f9-67d9-412c-b872-24ecbf329232',
  '0c8c1ae9-135e-4fe5-bf67-e497eb3a9909',
  '27b63e2e-6a34-483e-8e5a-fe0f49670d1d',
  '2143e9e8-b176-545b-b2fa-91bbb6c8cf5c',
  '3bfc2747-03e2-57db-b13f-01f78835eefd',
  '2afba4a2-287d-5e8f-aeee-a3bcf8652236',
  '6481fc23-d923-5ffc-ba49-f499328f43b8',
  '10a33d93-dc20-5edd-ae3b-32338d05407c',
  '3d4d510c-0fd7-55ea-9b79-1db8d640758f',
  '508292f2-671b-4fd3-acbf-53d705e44693',
  'f9c24dd8-eaa5-5395-8679-820c1a74e7b7',
] as const
const LEGACY_BOOK_MODEL_SCHEMA_PATH = 'contracts/goal-book/v1/goal-book-model.schema.json'
const BOOK_MODEL_SCHEMA_PATH = 'contracts/goal-book/v1/goal-book-model-1.1.schema.json'
const LEGACY_BOOK_MODEL_FIXTURE_PATH = (
  'curricula/DE/Gymnasium/quality/goal-description-review/mathematik/'
  + 'calibration-v2/2026-08-25/thales-current/bundle/book-model.json'
)
const LEGACY_PILOT_BOOK_MODEL_PATH = (
  'curricula/DE/Gymnasium/quality/goal-description-review/mathematik/'
  + 'calibration-v2/2026-08-25/representation-metadata-current/bundle/book-model.json'
)
const FIXTURE_ASSET_DIGEST = `sha256:${'1'.repeat(64)}`

const goal = ({
  id,
  title = id,
  description = `Description for ${id}`,
  contains = [],
  requires = [],
  type = contains.length > 0 ? 'cluster' : 'atomic',
  resourceLinks,
}: {
  id: string
  title?: string
  description?: string
  contains?: string[]
  requires?: string[]
  type?: 'atomic' | 'cluster'
  resourceLinks?: unknown[]
}) => ({
  id,
  title,
  description,
  weight: 1,
  contains,
  requires,
  type,
  dimensionTags: {
    framework: 'fixture',
    demandLevel: 'AB1',
    processCompetencies: [],
    guidingIdeas: [],
    phase: 'fixture',
  },
  ...(resourceLinks ? { resourceLinks } : {}),
})

const fixtureInput = (): GoalBookBuildInput => {
  const landscape = {
    landscapeId: 'fixture-landscape',
    locale: 'de-DE',
    title: 'Fixture',
    description: 'Fixture landscape',
    goals: [
      goal({ id: 'main', title: 'Main chapter', contains: ['D', 'C', 'B', 'A'] }),
      goal({ id: 'external', title: 'External foundation' }),
      goal({ id: 'future', title: 'External continuation', requires: ['D'] }),
      goal({ id: 'D', requires: ['B', 'C'] }),
      goal({ id: 'C', requires: ['external'] }),
      goal({ id: 'B', requires: ['A'] }),
      goal({
        id: 'A',
        resourceLinks: [{
          type: 'goal-visualization',
          resourceType: 'image',
          role: 'primary',
          skillpilotId: 'A',
          title: 'Visualization A',
          url: '/assets/a.png',
          altText: 'A visual',
        }],
      }),
    ],
  }
  const semanticKindByGoalId = new Map<string, 'curricularAtomic' | 'curricularArea'>([
    ['main', 'curricularArea'],
    ['external', 'curricularAtomic'],
    ['future', 'curricularAtomic'],
    ['A', 'curricularAtomic'],
    ['B', 'curricularAtomic'],
    ['C', 'curricularAtomic'],
    ['D', 'curricularAtomic'],
  ])
  return {
    landscape,
    compositionView: {
    viewId: 'fixture-view',
    landscapeId: 'fixture-landscape',
    scope: { schoolForm: 'Fixture', stage: 'Fixture' },
    rootNodes: [{
      kind: 'structure',
      id: 'subject',
      label: 'Subject',
      children: [{ kind: 'canonicalSubtree', goalId: 'main' }],
    }],
  },
    semanticKindLedger: {
      $schema: 'https://skillpilot.com/schemas/curriculum-package/v1/curriculum-ontology-profile.schema.json',
      documentType: 'semantic-kind-ledger',
      ledgerFormatVersion: 1,
      ledgerId: 'fixture-semantic-kinds',
      profileId: 'fixture-semantic-kinds',
      profileVersion: '1.0.0',
      sourceLandscapeId: 'fixture-landscape',
      sourceLandscapePath: 'fixtures/landscape.json',
      sourceFingerprintContractId: 'semantic-kind-source-fingerprint-v1',
      reviewMethod: 'one-time-reviewed-pilot-migration-v1',
      counts: {
        curricularAtomic: 6,
        curricularArea: 1,
        practiceAssessment: 0,
        programStructure: 0,
        memory: 0,
        runtimeSupport: 0,
        orientation: 0,
        total: 7,
      },
      decisions: landscape.goals.map((sourceGoal) => {
        const semanticKind = semanticKindByGoalId.get(sourceGoal.id)!
        return {
          goalId: sourceGoal.id,
          sourceFingerprint: fingerprintSemanticKindSourceGoal(sourceGoal),
          semanticKind,
          decisionStatus: 'authoritative',
          decisionBasis: semanticKind === 'curricularArea'
            ? 'reviewed-current-pilot-curricular-area'
            : 'reviewed-current-pilot-curricular-atomic',
        }
      }),
    },
  goalVisualizationQa: {
    records: [{
      goalId: 'A',
      landscapeId: 'fixture-landscape',
      visualizationState: 'available',
      imageUrl: '/assets/a.png',
      assetSha256: FIXTURE_ASSET_DIGEST,
      humanApproved: 'no',
      humanIssueIdentified: 'no',
      aiApproved: 'no',
      aiApprovedAssetSha256: '',
      aiReviewedAt: null,
    }],
  },
  goalVisualizationAssetDigests: {
    '/assets/a.png': FIXTURE_ASSET_DIGEST,
  },
  evidenceReviewSources: [],
    config: {
    bookId: 'fixture-book',
    title: 'Fixture book',
    landscapePath: 'fixtures/landscape.json',
    compositionViewPath: 'fixtures/view.json',
    semanticKindLedgerPath: 'fixtures/semantic-kinds.json',
    goalVisualizationQaPath: 'fixtures/goal-visualization-qa.json',
    publicationMode: 'review',
    evidenceReviewPaths: [],
    },
  }
}

const refreshFixtureSemanticKindFingerprint = (
  input: GoalBookBuildInput,
  goalId: string,
): void => {
  const sourceGoal = (input.landscape as { goals: Array<Record<string, unknown>> }).goals
    .find(({ id }) => id === goalId)
  assert(sourceGoal, `missing fixture source goal ${goalId}`)
  const decision = (input.semanticKindLedger as {
    decisions: Array<{ goalId: string; sourceFingerprint: string }>
  }).decisions.find((candidate) => candidate.goalId === goalId)
  assert(decision, `missing fixture semantic-kind decision ${goalId}`)
  decision.sourceFingerprint = fingerprintSemanticKindSourceGoal(sourceGoal)
}

const expectBuildFailure = (
  input: GoalBookBuildInput,
  pattern: RegExp,
  prerequisiteReductionContext?: GoalBookBuildInput['prerequisiteReductionContext'],
) => {
  assert.throws(() => buildGoalBookModel({ ...input, prerequisiteReductionContext }), pattern)
}

const fixture = fixtureInput()
const first = buildGoalBookModel(fixture)
const second = buildGoalBookModel(JSON.parse(JSON.stringify(fixture)) as GoalBookBuildInput)

assert.equal(first.book.oneGoalPerPage, true)
assert.equal(first.book.pageCount, 4)
assert.equal(first.book.edition, 'curricular-atomic-v1')
assert.equal(first.book.publicationMode, 'review')
assert.equal(first.book.atlasBaseUrl, null)
assert.deepEqual(first.pages.map(({ goalId }) => goalId), ['C', 'A', 'B', 'D'])
assert.equal(first.digest, second.digest)
assert.equal(stableGoalBookJson(first), stableGoalBookJson(second))
assert.match(first.digest, /^sha256:[0-9a-f]{64}$/u)
assert.equal(new Set(first.pages.map(({ goalId }) => goalId)).size, first.pages.length)

const pageById = new Map(first.pages.map((page) => [page.goalId, page]))
const pageA = pageById.get('A')
const pageB = pageById.get('B')
const pageC = pageById.get('C')
const pageD = pageById.get('D')
assert.ok(pageA && pageB && pageC && pageD)
assert.deepEqual(pageD.breadcrumbs, ['Subject', 'Main chapter'])
assert.deepEqual(pageD.chapterIds, ['structure:subject', 'goal:main'])
assert.deepEqual(first.chapters.map(({ chapterId }) => chapterId), [
  'structure:subject',
  'goal:main',
])
assert.equal(pageA.anchor, 'goal-A')
assert.deepEqual(pageA.reverseRequires, [{
  goalId: 'B',
  title: 'B',
  anchor: 'goal-B',
  pageNumber: pageB.pageNumber,
}])
assert.deepEqual(pageB.requires, [{
  goalId: 'A',
  title: 'A',
  anchor: 'goal-A',
  pageNumber: pageA.pageNumber,
}])
assert.deepEqual(pageC.requires, [])
assert.deepEqual(pageC.externalPrerequisites, [{
  goalId: 'external',
  title: 'External foundation',
  canonicalUrl: null,
}])
assert.deepEqual(pageD.externalReverseRequires, [{
  goalId: 'future',
  title: 'External continuation',
  canonicalUrl: null,
}])
assert.deepEqual(pageA.visualization, {
  resourceType: 'image',
  title: 'Visualization A',
  url: '/assets/a.png',
  altText: 'A visual',
  originalDigest: FIXTURE_ASSET_DIGEST,
  qaStatus: 'review_candidate',
  approvedForPublication: false,
})
assert.match(pageA.goalFingerprint, /^sha256:[0-9a-f]{64}$/u)
assert.match(pageA.pageFingerprint, /^sha256:[0-9a-f]{64}$/u)
assert.equal(pageA.evidenceReview, null)

const changedAssetInput = JSON.parse(JSON.stringify(fixture)) as GoalBookBuildInput
changedAssetInput.goalVisualizationAssetDigests['/assets/a.png'] = `sha256:${'2'.repeat(64)}`
const changedAssetBook = buildGoalBookModel(changedAssetInput)
const changedAssetPage = changedAssetBook.pages.find(({ goalId }) => goalId === 'A')
assert.ok(changedAssetPage)
assert.equal(changedAssetPage.goalFingerprint, pageA.goalFingerprint)
assert.notEqual(changedAssetPage.pageFingerprint, pageA.pageFingerprint)
assert.notEqual(changedAssetBook.digest, first.digest)

const approvedAssetInput = JSON.parse(JSON.stringify(fixture)) as GoalBookBuildInput
const approvedAssetQa = approvedAssetInput.goalVisualizationQa as {
  records: Array<{ humanApproved: string }>
}
approvedAssetQa.records[0].humanApproved = 'yes'
const approvedAssetBook = buildGoalBookModel(approvedAssetInput)
const approvedAssetPage = approvedAssetBook.pages.find(({ goalId }) => goalId === 'A')
assert.ok(approvedAssetPage?.visualization)
assert.equal(approvedAssetPage.visualization.qaStatus, 'approved')
assert.equal(approvedAssetPage.visualization.approvedForPublication, true)
assert.notEqual(approvedAssetPage.pageFingerprint, pageA.pageFingerprint)
assert.notEqual(approvedAssetBook.digest, first.digest)
approvedAssetInput.config.publicationMode = 'public'
approvedAssetInput.config.atlasBaseUrl = 'https://skillpilot.com/goal-atlas'
const approvedPublicBook = buildGoalBookModel(approvedAssetInput)
assert.equal(
  approvedPublicBook.pages.find(({ goalId }) => goalId === 'A')?.visualization?.qaStatus,
  'approved',
)

const staleHumanApprovalInput = JSON.parse(JSON.stringify(approvedAssetInput)) as GoalBookBuildInput
staleHumanApprovalInput.goalVisualizationAssetDigests['/assets/a.png'] = `sha256:${'3'.repeat(64)}`
const staleHumanApprovalBook = buildGoalBookModel(staleHumanApprovalInput)
assert.equal(
  staleHumanApprovalBook.pages.find(({ goalId }) => goalId === 'A')?.visualization,
  null,
  'a human approval for different bytes cannot release the current asset',
)

const publicInput = JSON.parse(JSON.stringify(fixture)) as GoalBookBuildInput
publicInput.config.publicationMode = 'public'
publicInput.config.atlasBaseUrl = 'https://skillpilot.com/goal-atlas'
const publicBook = buildGoalBookModel(publicInput)
assert.equal(publicBook.book.publicationMode, 'public')
assert.equal(publicBook.pages.find(({ goalId }) => goalId === 'A')?.visualization, null)
assert.equal(
  publicBook.pages.find(({ goalId }) => goalId === 'D')?.externalReverseRequires[0].canonicalUrl,
  'https://skillpilot.com/goal-atlas?landscape=fixture-landscape&edition=curricular-atomic-v1#goal-future',
)

const publicWithoutAtlas = JSON.parse(JSON.stringify(fixture)) as GoalBookBuildInput
publicWithoutAtlas.config.publicationMode = 'public'
expectBuildFailure(publicWithoutAtlas, /cannot resolve external canonical URL/u)

const unsafeAtlas = JSON.parse(JSON.stringify(fixture)) as GoalBookBuildInput
unsafeAtlas.config.atlasBaseUrl = 'http://skillpilot.com/goal-atlas'
expectBuildFailure(unsafeAtlas, /must be an HTTPS URL/u)

const aiOnlyInput = JSON.parse(JSON.stringify(fixture)) as GoalBookBuildInput
const aiOnlyQa = aiOnlyInput.goalVisualizationQa as {
  records: Array<{
    aiApproved: string
    aiApprovedAssetSha256: string
    aiReviewedAt: string
  }>
}
aiOnlyQa.records[0].aiApproved = 'yes'
aiOnlyQa.records[0].aiApprovedAssetSha256 = FIXTURE_ASSET_DIGEST
aiOnlyQa.records[0].aiReviewedAt = '2026-08-10T00:00:00.000Z'
const aiOnlyReviewBook = buildGoalBookModel(aiOnlyInput)
const aiOnlyReviewVisualization = aiOnlyReviewBook.pages.find(({ goalId }) => goalId === 'A')?.visualization
assert.equal(aiOnlyReviewVisualization?.qaStatus, 'review_candidate')
assert.equal(aiOnlyReviewVisualization?.approvedForPublication, false)
aiOnlyInput.config.publicationMode = 'public'
aiOnlyInput.config.atlasBaseUrl = 'https://skillpilot.com/goal-atlas'
const aiOnlyPublicBook = buildGoalBookModel(aiOnlyInput)
assert.equal(aiOnlyPublicBook.pages.find(({ goalId }) => goalId === 'A')?.visualization, null)

first.pages.forEach((page) => {
  assert.equal(page.pageNumber, first.pages.indexOf(page) + 1)
  page.requires.forEach((reference) => {
    assert.ok(reference.pageNumber)
    assert.ok(reference.pageNumber < page.pageNumber)
    assert.equal(reference.anchor, `goal-${reference.goalId}`)
    assert.ok(
      pageById.get(reference.goalId)?.reverseRequires.some(({ goalId }) => goalId === page.goalId),
      `${reference.goalId} must carry the reciprocal reverseRequires reference to ${page.goalId}`,
    )
  })
  page.reverseRequires.forEach((reference) => {
    assert.ok(reference.pageNumber)
    assert.ok(reference.pageNumber > page.pageNumber)
    assert.equal(reference.anchor, `goal-${reference.goalId}`)
  })
})
const serializedFixture = JSON.stringify(first)
for (const forbiddenLearnerField of ['learnerId', 'skillpilotId', 'learningSessionId', 'mastery']) {
  assert.equal(serializedFixture.includes(`"${forbiddenLearnerField}"`), false)
}

const requiresCycle = fixtureInput()
const requiresCycleGoals = (requiresCycle.landscape as { goals: Array<{ id: string; requires: string[] }> }).goals
requiresCycleGoals.find(({ id }) => id === 'B')!.requires = ['D']
refreshFixtureSemanticKindFingerprint(requiresCycle, 'B')
expectBuildFailure(requiresCycle, /direct requires cycle/u)

const unresolvedRequires = fixtureInput()
const unresolvedGoals = (unresolvedRequires.landscape as { goals: Array<{ id: string; requires: string[] }> }).goals
unresolvedGoals.find(({ id }) => id === 'A')!.requires = ['missing']
refreshFixtureSemanticKindFingerprint(unresolvedRequires, 'A')
expectBuildFailure(unresolvedRequires, /unresolved cross-landscape prerequisite missing/u)

const containsCycle = fixtureInput()
const containsCycleGoals = (containsCycle.landscape as { goals: Array<{ id: string; contains: string[] }> }).goals
containsCycleGoals.find(({ id }) => id === 'main')!.contains.push('main')
refreshFixtureSemanticKindFingerprint(containsCycle, 'main')
expectBuildFailure(containsCycle, /invalid canonical landscape/u)

const unresolvedComposition = fixtureInput()
unresolvedComposition.compositionView = {
  viewId: 'broken-view',
  landscapeId: 'fixture-landscape',
  scope: { schoolForm: 'Fixture', stage: 'Fixture' },
  rootNodes: [{ kind: 'goalEntry', goalId: 'missing' }],
}
expectBuildFailure(unresolvedComposition, /invalid composition view.*missing/u)

const duplicateTarget = fixtureInput()
duplicateTarget.compositionView = {
  viewId: 'duplicate-view',
  landscapeId: 'fixture-landscape',
  scope: { schoolForm: 'Fixture', stage: 'Fixture' },
  rootNodes: [{
    kind: 'structure',
    id: 'duplicates',
    label: 'Duplicates',
    children: [
      { kind: 'goalEntry', goalId: 'A' },
      { kind: 'goalEntry', goalId: 'A' },
    ],
  }],
}
expectBuildFailure(duplicateTarget, /Kanonisches Ziel erscheint mehrfach/u)

const ambiguousVisualization = fixtureInput()
const ambiguousGoals = (ambiguousVisualization.landscape as {
  goals: Array<{ id: string; resourceLinks?: unknown[] }>
}).goals
ambiguousGoals.find(({ id }) => id === 'A')!.resourceLinks!.push({
  type: 'goal-visualization',
  resourceType: 'image',
  role: 'primary',
  skillpilotId: 'A',
  title: 'Second visualization A',
  url: '/assets/a-2.png',
})
expectBuildFailure(ambiguousVisualization, /more than one primary goal visualization/u)

const nonAuthoritativeSemanticKind = fixtureInput()
const nonAuthoritativeLedger = nonAuthoritativeSemanticKind.semanticKindLedger as {
  decisions: Array<{ goalId: string; decisionStatus: string }>
}
nonAuthoritativeLedger.decisions.find(({ goalId }) => goalId === 'A')!.decisionStatus = 'candidate'
expectBuildFailure(nonAuthoritativeSemanticKind, /closed JSON Schema/u)

const staleSemanticKindFingerprint = fixtureInput()
;(staleSemanticKindFingerprint.landscape as { goals: Array<{ id: string; title: string }> }).goals
  .find(({ id }) => id === 'A')!.title = 'Mutated source title'
expectBuildFailure(staleSemanticKindFingerprint, /stale semantic-kind decision for goal A/u)

const wrongSemanticKindContract = fixtureInput()
;(wrongSemanticKindContract.semanticKindLedger as { sourceFingerprintContractId: string })
  .sourceFingerprintContractId = 'semantic-kind-source-fingerprint-v2'
expectBuildFailure(wrongSemanticKindContract, /closed JSON Schema/u)

const openSemanticKindLedger = fixtureInput()
;(openSemanticKindLedger.semanticKindLedger as Record<string, unknown>).unexpected = true
expectBuildFailure(openSemanticKindLedger, /closed JSON Schema/u)

const openSemanticKindDecision = fixtureInput()
;(openSemanticKindDecision.semanticKindLedger as {
  decisions: Array<Record<string, unknown>>
}).decisions[0].unexpected = true
expectBuildFailure(openSemanticKindDecision, /closed JSON Schema/u)

const inconsistentSemanticKindCounts = fixtureInput()
;(inconsistentSemanticKindCounts.semanticKindLedger as {
  counts: { curricularAtomic: number }
}).counts.curricularAtomic = 5
expectBuildFailure(inconsistentSemanticKindCounts, /count for curricularAtomic/u)

const externalLandscapeFixture = {
  landscapeId: 'fixture-mathematics',
  locale: 'de-DE',
  title: 'External mathematics fixture',
  description: 'External mathematics fixture landscape',
  goals: [goal({ id: 'math-foundation', title: 'External mathematics foundation' })],
}
const crossLandscapePrerequisite = fixtureInput()
const crossLandscapeGoalA = (crossLandscapePrerequisite.landscape as {
  goals: Array<{ id: string; requires: string[] }>
}).goals.find(({ id }) => id === 'A')!
crossLandscapeGoalA.requires = ['math-foundation']
refreshFixtureSemanticKindFingerprint(crossLandscapePrerequisite, 'A')
crossLandscapePrerequisite.config.externalLandscapePaths = ['fixtures/mathematics.json']
crossLandscapePrerequisite.externalLandscapeSources = [{
  path: 'fixtures/mathematics.json',
  landscape: externalLandscapeFixture,
}]
crossLandscapePrerequisite.config.atlasBaseUrl = 'https://skillpilot.com/goal-atlas'
const crossLandscapeBook = buildGoalBookModel(crossLandscapePrerequisite)
assert.deepEqual(crossLandscapeBook.source.externalLandscapes, [{
  path: 'fixtures/mathematics.json',
  landscapeId: 'fixture-mathematics',
  digest: crossLandscapeBook.source.externalLandscapes?.[0].digest,
}])
assert.match(crossLandscapeBook.source.externalLandscapes![0].digest, /^sha256:[0-9a-f]{64}$/u)
assert.deepEqual(
  crossLandscapeBook.pages.find(({ goalId }) => goalId === 'A')?.externalPrerequisites,
  [{
    goalId: 'math-foundation',
    title: 'External mathematics foundation',
    landscapeId: 'fixture-mathematics',
    canonicalUrl: 'https://skillpilot.com/goal-atlas?landscape=fixture-mathematics&edition=curricular-atomic-v1#goal-math-foundation',
  }],
)
parseAndValidateGoalBookModel(crossLandscapeBook)

const wrongLandscapeLink = structuredClone(crossLandscapeBook)
wrongLandscapeLink.pages.find(({ goalId }) => goalId === 'A')!.externalPrerequisites[0].canonicalUrl =
  'https://skillpilot.com/goal-atlas?landscape=fixture-landscape&edition=curricular-atomic-v1#goal-math-foundation'
const wrongLinkPage = wrongLandscapeLink.pages.find(({ goalId }) => goalId === 'A')!
const { pageFingerprint: _wrongLinkFingerprint, ...wrongLinkPageContent } = wrongLinkPage
void _wrongLinkFingerprint
wrongLinkPage.pageFingerprint = `sha256:${createHash('sha256').update(stableGoalBookJson({
  modelSchemaVersion: wrongLandscapeLink.schemaVersion,
  edition: wrongLandscapeLink.book.edition,
  page: wrongLinkPageContent,
})).digest('hex')}`
assert.throws(() => parseAndValidateGoalBookModel(wrongLandscapeLink), /invalid external canonical URL/u)

const explicitExternalSubtree = structuredClone(crossLandscapePrerequisite)
explicitExternalSubtree.externalLandscapeSources![0].landscape = {
  ...externalLandscapeFixture,
  goals: [
    goal({ id: 'math-root', contains: ['math-branch', 'math-unused'] }),
    goal({ id: 'math-branch', contains: ['math-foundation'] }),
    goal({ id: 'math-foundation', title: 'External mathematics foundation' }),
    goal({ id: 'math-unused' }),
  ],
}
;(explicitExternalSubtree.compositionView as CompositionView).rootNodes.push({
  kind: 'canonicalSubtree', goalId: 'math-root', projectionRole: 'prerequisiteOnly',
})
const supportedBook = buildGoalBookModel(explicitExternalSubtree)
assert.deepEqual(supportedBook.pages.map(({ goalId }) => goalId), crossLandscapeBook.pages.map(({ goalId }) => goalId))
assert.deepEqual(supportedBook.excludedTargetGoals, crossLandscapeBook.excludedTargetGoals)
assert.deepEqual(supportedBook.pages.find(({ goalId }) => goalId === 'A')!.externalPrerequisites,
  crossLandscapeBook.pages.find(({ goalId }) => goalId === 'A')!.externalPrerequisites)
parseAndValidateGoalBookModel(supportedBook)

const unboundExternalSubtree = structuredClone(explicitExternalSubtree)
unboundExternalSubtree.externalLandscapeSources![0].landscape = externalLandscapeFixture
expectBuildFailure(unboundExternalSubtree, /CPV-002 math-root/u)

const externalSubtreeTarget = structuredClone(explicitExternalSubtree)
;(externalSubtreeTarget.compositionView as CompositionView).rootNodes.push({
  kind: 'goalEntry', goalId: 'math-unused', projectionRole: 'target',
})
expectBuildFailure(externalSubtreeTarget, /invalid bound navigation view: CPV-002 math-unused/u)

const openCrossLandscapeSource = structuredClone(crossLandscapeBook) as unknown as {
  source: { externalLandscapes: Array<Record<string, unknown>> }
}
openCrossLandscapeSource.source.externalLandscapes[0].unexpected = true
assert.throws(
  () => parseAndValidateGoalBookModel(openCrossLandscapeSource),
  /closed JSON Schema/u,
  'external landscape source bindings use a closed schema',
)

const openCrossLandscapeReference = structuredClone(crossLandscapeBook) as unknown as {
  pages: Array<{ externalPrerequisites: Array<Record<string, unknown>> }>
}
openCrossLandscapeReference.pages
  .find(({ externalPrerequisites }) => externalPrerequisites.length > 0)!
  .externalPrerequisites[0].unexpected = true
assert.throws(
  () => parseAndValidateGoalBookModel(openCrossLandscapeReference),
  /closed JSON Schema/u,
  'cross-landscape references use a closed schema',
)

const unboundCrossLandscapePrerequisite = fixtureInput()
;(unboundCrossLandscapePrerequisite.landscape as {
  goals: Array<{ id: string; requires: string[] }>
}).goals.find(({ id }) => id === 'A')!.requires = ['math-foundation']
refreshFixtureSemanticKindFingerprint(unboundCrossLandscapePrerequisite, 'A')
expectBuildFailure(unboundCrossLandscapePrerequisite, /unresolved cross-landscape prerequisite math-foundation/u)

const ambiguousExternalGoal = fixtureInput()
ambiguousExternalGoal.config.externalLandscapePaths = ['fixtures/colliding.json']
ambiguousExternalGoal.externalLandscapeSources = [{
  path: 'fixtures/colliding.json',
  landscape: {
    ...externalLandscapeFixture,
    landscapeId: 'fixture-colliding',
    goals: [goal({ id: 'A', title: 'Colliding goal' })],
  },
}]
expectBuildFailure(ambiguousExternalGoal, /external goal ID A is ambiguous/u)

const forbiddenCrossLandscapeContains = fixtureInput()
;(forbiddenCrossLandscapeContains.landscape as {
  goals: Array<{ id: string; contains: string[] }>
}).goals.find(({ id }) => id === 'main')!.contains.push('math-foundation')
refreshFixtureSemanticKindFingerprint(forbiddenCrossLandscapeContains, 'main')
forbiddenCrossLandscapeContains.config.externalLandscapePaths = ['fixtures/mathematics.json']
forbiddenCrossLandscapeContains.externalLandscapeSources = [{
  path: 'fixtures/mathematics.json',
  landscape: externalLandscapeFixture,
}]
expectBuildFailure(forbiddenCrossLandscapeContains, /foreign contains reference math-foundation/u)

const missingVisualizationQa = fixtureInput()
const missingVisualizationQaLedger = missingVisualizationQa.goalVisualizationQa as {
  records: unknown[]
}
missingVisualizationQaLedger.records = []
expectBuildFailure(missingVisualizationQa, /has no current available QA record/u)

const singleStatePolicy = {
  schemaVersion: 1,
  decisions: [{
    subject: 'Mathematik',
    jurisdiction: 'DE-BY',
    stage: 'SekI+SekII',
    status: 'reviewed',
    decision: 'single-duration-source',
    durationModels: ['G9'],
  }],
}
assert.deepEqual(
  parseSubjectDurationModelPolicy(singleStatePolicy, 'Mathematik', ['DE-BY'], []).get('DE-BY'),
  {
    jurisdiction: 'DE-BY',
    stage: 'SekI+SekII',
    durationModels: ['G9'],
    decision: 'single-duration-source',
    compositionViewIds: [],
  },
)
const stalePolicyStage = JSON.parse(JSON.stringify(singleStatePolicy)) as typeof singleStatePolicy
stalePolicyStage.decisions[0].stage = 'CrossStage'
assert.throws(
  () => parseSubjectDurationModelPolicy(stalePolicyStage, 'Mathematik', ['DE-BY'], []),
  /unsupported stage CrossStage/u,
)

const invalidSingleStatePolicy = JSON.parse(JSON.stringify(singleStatePolicy)) as typeof singleStatePolicy
invalidSingleStatePolicy.decisions[0].durationModels = ['G8', 'G9']
assert.throws(
  () => parseSubjectDurationModelPolicy(invalidSingleStatePolicy, 'Mathematik', ['DE-BY'], []),
  /single-duration policy.*exactly one duration/u,
)

const neutralStatePolicy = {
  schemaVersion: 1,
  decisions: [{
    subject: 'Mathematik',
    jurisdiction: 'DE-BB',
    stage: 'SekI',
    status: 'reviewed',
    decision: 'duration-neutral-projection',
    durationModels: ['G8', 'G9'],
  }],
}
assert.equal(
  parseSubjectDurationModelPolicy(neutralStatePolicy, 'Mathematik', ['DE-BB'], []).get('DE-BB')?.decision,
  'duration-neutral-projection',
)
assert.throws(
  () => parseSubjectDurationModelPolicy(neutralStatePolicy, 'Mathematik', ['DE-BB'], [{
    viewId: 'unexpected-bb-g8',
    jurisdiction: 'DE-BB',
    stage: 'SekI',
    durationModel: 'G8',
    courseProfile: null,
  }]),
  /duration-neutral-projection policy.*must not admit duration-specific atlas sources/u,
)

const heDualDurationSources = (['G8', 'G9'] as const).flatMap((durationModel) => ([{
  viewId: `he-seki-${durationModel.toLowerCase()}`,
  jurisdiction: 'DE-HE',
  stage: 'SekI',
  durationModel,
  courseProfile: null,
}, {
  viewId: `he-gk-${durationModel.toLowerCase()}`,
  jurisdiction: 'DE-HE',
  stage: 'CrossStage',
  durationModel,
  courseProfile: 'GK',
}, {
  viewId: `he-lk-${durationModel.toLowerCase()}`,
  jurisdiction: 'DE-HE',
  stage: 'CrossStage',
  durationModel,
  courseProfile: 'LK',
}] as const))
const heDualDurationPolicy = {
  schemaVersion: 1,
  decisions: [{
    subject: 'Mathematik',
    jurisdiction: 'DE-HE',
    stage: 'SekI',
    status: 'reviewed',
    decision: 'dual-duration-different-projection',
    durationModels: ['G8', 'G9'],
    compositionViewIds: heDualDurationSources.map(({ viewId }) => viewId),
  }],
}
assert.equal(
  parseSubjectDurationModelPolicy(
    heDualDurationPolicy,
    'Mathematik',
    ['DE-HE'],
    heDualDurationSources,
  ).get('DE-HE')?.compositionViewIds.length,
  6,
)

const hePolicyWithMissingBinding = JSON.parse(JSON.stringify(heDualDurationPolicy)) as typeof heDualDurationPolicy
hePolicyWithMissingBinding.decisions[0].compositionViewIds.pop()
assert.throws(
  () => parseSubjectDurationModelPolicy(
    hePolicyWithMissingBinding,
    'Mathematik',
    ['DE-HE'],
    heDualDurationSources,
  ),
  /must bind exactly every duration-specific atlas source/u,
)

assert.throws(
  () => parseSubjectDurationModelPolicy(
    heDualDurationPolicy,
    'Mathematik',
    ['DE-HE'],
    [...heDualDurationSources, {
      viewId: 'he-extra-g8',
      jurisdiction: 'DE-HE',
      stage: 'SekI',
      durationModel: 'G8',
      courseProfile: null,
    }],
  ),
  /must bind exactly every duration-specific atlas source/u,
)

const heSourcesWithWrongRole = heDualDurationSources.map((source) => (
  source.viewId === 'he-lk-g9' ? { ...source, courseProfile: 'GK' as const } : source
))
assert.throws(
  () => parseSubjectDurationModelPolicy(
    heDualDurationPolicy,
    'Mathematik',
    ['DE-HE'],
    heSourcesWithWrongRole,
  ),
  /exactly one SekI, CrossStage\/GK, and CrossStage\/LK view/u,
)

const sourceBoundSingleRows = ['parent', 'component', 'second-component'].map((name) => ({
  ...singleStatePolicy.decisions[0],
  sourceExtractionPath: `fixtures/${name}.source-extraction.json`,
}))
const policyRows = (...decisions: Record<string, unknown>[]) => ({ schemaVersion: 1, decisions })
const singleEffectivePolicy = parseSubjectDurationModelPolicy(singleStatePolicy, 'Mathematik', ['DE-BY'], [])
assert.deepEqual(
  parseSubjectDurationModelPolicy(policyRows(...sourceBoundSingleRows), 'Mathematik', ['DE-BY'], []),
  singleEffectivePolicy,
  'different reviewed source paths with identical effective policy yield one country decision',
)
assert.deepEqual(
  parseSubjectDurationModelPolicy(policyRows(...[...sourceBoundSingleRows].reverse()), 'Mathematik', ['DE-BY'], []),
  singleEffectivePolicy,
  'effective policy does not depend on which equivalent source row comes first',
)
assert.deepEqual(
  parseSubjectDurationModelPolicy(policyRows(...sourceBoundSingleRows.map((row, index) => ({
    ...row,
    rationale: `Different source-specific explanation ${index}`,
  }))), 'Mathematik', ['DE-BY'], []),
  singleEffectivePolicy,
  'source-specific provenance explanations do not change effective duration policy',
)
assert.throws(
  () => parseSubjectDurationModelPolicy(policyRows(sourceBoundSingleRows[0], sourceBoundSingleRows[0]), 'Mathematik', ['DE-BY'], []),
  /duplicate Mathematik sourceExtractionPath/u,
  'the same source path is never a second reviewed component',
)
for (const rows of [
  [singleStatePolicy.decisions[0], sourceBoundSingleRows[1]],
  [sourceBoundSingleRows[0], singleStatePolicy.decisions[0]],
  [singleStatePolicy.decisions[0], singleStatePolicy.decisions[0]],
]) {
  assert.throws(
    () => parseSubjectDurationModelPolicy(policyRows(...rows), 'Mathematik', ['DE-BY'], []),
    /must each declare sourceExtractionPath/u,
    'every row in a repeated country group needs its own source path',
  )
}
assert.throws(
  () => parseSubjectDurationModelPolicy(policyRows(sourceBoundSingleRows[0], {
    ...sourceBoundSingleRows[1], sourceExtractionPath: ' ',
  }), 'Mathematik', ['DE-BY'], []),
  /sourceExtractionPath must be a non-empty string/u,
)
for (const changed of [{ durationModels: ['G8'] }, { stage: 'SekI' }]) {
  for (const rows of [
    [sourceBoundSingleRows[0], { ...sourceBoundSingleRows[1], ...changed }],
    [{ ...sourceBoundSingleRows[1], ...changed }, sourceBoundSingleRows[0]],
  ]) {
    assert.throws(
      () => parseSubjectDurationModelPolicy(policyRows(...rows), 'Mathematik', ['DE-BY'], []),
      /conflicting Mathematik decisions/u,
      'valid but incompatible country policies cannot be resolved by row order',
    )
  }
}
for (const [changed, failure] of [
  [{ status: 'candidate' }, /is not reviewed/u],
  [{ stage: 'CrossStage' }, /unsupported stage/u],
  [{ durationModels: ['G10'] }, /unsupported duration/u],
  [{ durationModels: ['G8', 'G9'] }, /single-duration policy.*exactly one duration/u],
  [{ decision: 'unknown-decision' }, /unsupported decision/u],
  [{ compositionViewIds: ['unbound'] }, /references unbound composition view/u],
  [{ compositionViewIds: 'unbound' }, /compositionViewIds must be an array/u],
] as const) {
  assert.throws(
    () => parseSubjectDurationModelPolicy(policyRows(sourceBoundSingleRows[0], {
      ...sourceBoundSingleRows[1], ...changed,
    }), 'Mathematik', ['DE-BY'], []),
    failure,
    'later source rows must pass the same review, stage, duration and view guards',
  )
}
assert.throws(
  () => parseSubjectDurationModelPolicy(policyRows(sourceBoundSingleRows[0], {
    ...sourceBoundSingleRows[1], jurisdiction: 'DE-BB',
    sourceExtractionPath: sourceBoundSingleRows[0].sourceExtractionPath,
  }), 'Mathematik', ['DE-BB', 'DE-BY'], []),
  /duplicate Mathematik sourceExtractionPath/u,
  'a source path cannot silently acquire another country decision',
)
const sourceBoundNeutralRows = ['parent', 'component'].map((name) => ({
  ...neutralStatePolicy.decisions[0], sourceExtractionPath: `fixtures/neutral-${name}.json`,
}))
assert.deepEqual(
  parseSubjectDurationModelPolicy(policyRows(...sourceBoundNeutralRows), 'Mathematik', ['DE-BB'], []),
  parseSubjectDurationModelPolicy(neutralStatePolicy, 'Mathematik', ['DE-BB'], []),
)
assert.throws(
  () => parseSubjectDurationModelPolicy(policyRows(...sourceBoundNeutralRows), 'Mathematik', ['DE-BB'], [{
    viewId: 'unexpected-bb-g8', jurisdiction: 'DE-BB', stage: 'SekI',
    durationModel: 'G8', courseProfile: null,
  }]),
  /duration-neutral-projection policy.*must not admit duration-specific atlas sources/u,
  'merging neutral rows retains the atlas-source guard',
)
const sourceBoundDualRows = ['parent', 'component'].map((name) => ({
  ...heDualDurationPolicy.decisions[0], sourceExtractionPath: `fixtures/dual-${name}.json`,
}))
assert.deepEqual(
  parseSubjectDurationModelPolicy(policyRows(...sourceBoundDualRows), 'Mathematik', ['DE-HE'], heDualDurationSources),
  parseSubjectDurationModelPolicy(heDualDurationPolicy, 'Mathematik', ['DE-HE'], heDualDurationSources),
)
assert.throws(
  () => parseSubjectDurationModelPolicy(policyRows(sourceBoundDualRows[0], {
    ...sourceBoundDualRows[1], compositionViewIds: sourceBoundDualRows[1].compositionViewIds.slice(1),
  }), 'Mathematik', ['DE-HE'], heDualDurationSources),
  /conflicting Mathematik decisions/u,
  'source rows cannot union incomplete or conflicting view bindings',
)
assert.throws(
  () => parseSubjectDurationModelPolicy(policyRows(sourceBoundDualRows[0], {
    ...sourceBoundDualRows[1], decision: 'duration-neutral-projection', compositionViewIds: [],
  }), 'Mathematik', ['DE-HE'], heDualDurationSources),
  /conflicting Mathematik decisions/u,
  'two individually valid decision types still have to agree',
)
assert.throws(
  () => parseSubjectDurationModelPolicy(policyRows(...sourceBoundDualRows), 'Mathematik', ['DE-HE'], heSourcesWithWrongRole),
  /exactly one SekI, CrossStage\/GK, and CrossStage\/LK view/u,
  'merged dual rows retain the exact duration/stage/course-view guard',
)
assert.throws(
  () => parseSubjectDurationModelPolicy(policyRows(...sourceBoundSingleRows), 'Mathematik', ['DE-BB', 'DE-BY'], []),
  /exactly one reviewed.*decision per atlas jurisdiction/u,
  'merging does not fabricate a missing country policy',
)

const physicsAtlasInput = fixtureInput()
;(physicsAtlasInput.landscape as Record<string, unknown>).subject = 'Physik'
const physicsAtlasView = JSON.parse(JSON.stringify(physicsAtlasInput.compositionView)) as {
  scope: Record<string, string>
  rootNodes: Array<{ label: string }>
}
physicsAtlasView.scope = {
  schoolForm: 'Gymnasium',
  jurisdiction: 'DE-BY',
  stage: 'SekI',
}
physicsAtlasView.rootNodes[0].label = 'Physik'
delete physicsAtlasInput.compositionView
delete physicsAtlasInput.config.compositionViewPath
physicsAtlasInput.config.compositionViewManifestPath = 'fixtures/physics-atlas.sources.json'
physicsAtlasInput.compositionViewManifest = {
  schemaVersion: 2,
  manifestId: 'fixture-physics-atlas',
  landscapeId: 'fixture-landscape',
  navigationOwnership: 'canonical-composition-view-v1',
  navigationViewPath: 'fixtures/physics-atlas-navigation.view.json',
  expectedJurisdictions: ['DE-BY'],
  durationModelPolicyPath: 'fixtures/duration-model-policy.json',
  expectedCurricularAtomicGoalCount: 4,
  sourcePaths: ['fixtures/physics.view.json'],
}
physicsAtlasInput.navigationView = physicsAtlasView
physicsAtlasInput.compositionViewSources = [{
  path: 'fixtures/physics.view.json',
  view: physicsAtlasView,
}]
physicsAtlasInput.durationModelPolicy = {
  schemaVersion: 1,
  decisions: [
    ...singleStatePolicy.decisions,
    {
      subject: 'Physik',
      jurisdiction: 'DE-BY',
      stage: 'SekI+SekII',
      status: 'reviewed',
      decision: 'single-duration-source',
      durationModels: ['G9'],
    },
  ],
}
const physicsAtlas = buildGoalBookModel(physicsAtlasInput)
const physicsAtlasRootChapters = physicsAtlas.chapters
  .filter(({ parentChapterId }) => parentChapterId === null)
assert.deepEqual(physicsAtlasRootChapters.map(({ label }) => label), ['Physik'])
assert.ok(physicsAtlas.pages.every(({ breadcrumbs }) => breadcrumbs[0] === 'Physik'))
assert.ok(physicsAtlas.pages.every(({ applicability }) => (
  applicability?.[0]?.jurisdiction === 'DE-BY'
  && applicability[0].scopes[0]?.durationModel === 'G9'
)))

const foreignPreparationAtlasInput = structuredClone(physicsAtlasInput)
foreignPreparationAtlasInput.config.externalLandscapePaths = ['fixtures/mathematics.json']
foreignPreparationAtlasInput.externalLandscapeSources = [{
  path: 'fixtures/mathematics.json',
  landscape: externalLandscapeFixture,
}]
const foreignPreparationSourceView = structuredClone(physicsAtlasView) as CompositionView
foreignPreparationSourceView.rootNodes.push({
  kind: 'goalEntry', goalId: 'math-foundation', projectionRole: 'target',
})
foreignPreparationAtlasInput.compositionViewSources![0].view = foreignPreparationSourceView
const foreignPreparationAtlas = buildGoalBookModel(foreignPreparationAtlasInput)
assert.deepEqual(foreignPreparationAtlas.pages, physicsAtlas.pages,
  'a source view can place foreign acquisition targets without changing the subject book pages')
assert.deepEqual(foreignPreparationAtlas.excludedTargetGoals, physicsAtlas.excludedTargetGoals,
  'foreign preparation is not misclassified using the primary subject semantic-kind ledger')
const missingForeignPreparationSource = structuredClone(foreignPreparationAtlasInput)
missingForeignPreparationSource.config.externalLandscapePaths = []
missingForeignPreparationSource.externalLandscapeSources = []
expectBuildFailure(missingForeignPreparationSource, /CPV-002 math-foundation/u)
const foreignPreparationNavigation = structuredClone(foreignPreparationAtlasInput)
foreignPreparationNavigation.navigationView = foreignPreparationSourceView
expectBuildFailure(foreignPreparationNavigation, /invalid bound navigation view: CPV-002 math-foundation/u)

const roleAwareAtlasInput = JSON.parse(JSON.stringify(physicsAtlasInput)) as GoalBookBuildInput
roleAwareAtlasInput.compositionViewManifest = {
  schemaVersion: 2,
  manifestId: 'fixture-role-aware-physics-atlas',
  landscapeId: 'fixture-landscape',
  navigationOwnership: 'canonical-composition-view-v1',
  navigationViewPath: 'fixtures/physics-atlas-navigation.view.json',
  expectedJurisdictions: ['DE-BY', 'DE-HE'],
  durationModelPolicyPath: 'fixtures/duration-model-policy.json',
  expectedCurricularAtomicGoalCount: 4,
  sourcePaths: ['fixtures/by-physics.view.json', 'fixtures/he-physics.view.json'],
}
const roleAwareBaseView = JSON.parse(JSON.stringify(physicsAtlasView)) as {
  viewId: string
  scope: Record<string, string>
  rootNodes: Array<{ kind: string, children: Array<Record<string, unknown>> }>
}
roleAwareBaseView.viewId = 'fixture-by-role-aware-physics'
roleAwareBaseView.scope.jurisdiction = 'DE-BY'
const roleAwareExcludedView = JSON.parse(JSON.stringify(roleAwareBaseView)) as typeof roleAwareBaseView
roleAwareExcludedView.viewId = 'fixture-he-role-aware-physics'
roleAwareExcludedView.scope.jurisdiction = 'DE-HE'
roleAwareExcludedView.rootNodes[0].children.push({
  kind: 'goalEntry',
  goalId: 'A',
  projectionRole: 'prerequisiteOnly',
})
roleAwareAtlasInput.compositionViewSources = [{
  path: 'fixtures/by-physics.view.json',
  view: roleAwareBaseView,
}, {
  path: 'fixtures/he-physics.view.json',
  view: roleAwareExcludedView,
}]
roleAwareAtlasInput.durationModelPolicy = {
  schemaVersion: 1,
  decisions: [
    ...singleStatePolicy.decisions,
    {
      subject: 'Physik',
      jurisdiction: 'DE-BY',
      stage: 'SekI+SekII',
      status: 'reviewed',
      decision: 'single-duration-source',
      durationModels: ['G9'],
    },
    {
      subject: 'Physik',
      jurisdiction: 'DE-HE',
      stage: 'SekI+SekII',
      status: 'reviewed',
      decision: 'single-duration-source',
      durationModels: ['G9'],
    },
  ],
}
const roleAwareAtlas = buildGoalBookModel(roleAwareAtlasInput)
assert.equal(roleAwareAtlas.pages.length, 4)
assert.deepEqual(
  roleAwareAtlas.pages.find(({ goalId }) => goalId === 'A')?.applicability
    ?.map(({ jurisdiction }) => jurisdiction),
  ['DE-BY'],
  'A direct prerequisiteOnly goalEntry must remove an inherited target from that atlas source.',
)
assert.deepEqual(
  roleAwareAtlas.pages.find(({ goalId }) => goalId === 'B')?.applicability
    ?.map(({ jurisdiction }) => jurisdiction),
  ['DE-BY', 'DE-HE'],
  'The role override must not remove unaffected siblings from the atlas source.',
)
const roleAwareHeSource = roleAwareAtlas.source.compositionViewSources
  ?.find(({ viewId }) => viewId === roleAwareExcludedView.viewId)
assert.ok(roleAwareHeSource)
const jurisdictionBoundAtlasInput = structuredClone(roleAwareAtlasInput)
const jurisdictionBoundGoal = (jurisdictionBoundAtlasInput.landscape as {
  goals: Array<{ id: string; applicability?: { jurisdiction: string[] } }>
}).goals.find(({ id }) => id === 'B')!
jurisdictionBoundGoal.applicability = { jurisdiction: ['DE-BY'] }
refreshFixtureSemanticKindFingerprint(jurisdictionBoundAtlasInput, 'B')
const jurisdictionBoundAtlas = buildGoalBookModel(jurisdictionBoundAtlasInput)
assert.deepEqual(jurisdictionBoundAtlas.pages.map(({ goalId }) => goalId),
  roleAwareAtlas.pages.map(({ goalId }) => goalId))
assert.deepEqual(jurisdictionBoundAtlas.pages.find(({ goalId }) => goalId === 'B')
  ?.applicability?.map(({ jurisdiction }) => jurisdiction), ['DE-BY'],
'a broad source subtree cannot widen a curricular atom beyond its bound jurisdiction')
assert.deepEqual(jurisdictionBoundAtlas.pages.find(({ goalId }) => goalId === 'C')
  ?.applicability?.map(({ jurisdiction }) => jurisdiction), ['DE-BY', 'DE-HE'],
'jurisdiction filtering preserves the unaffected sibling scopes')
const explicitRoleAwareAtlasInput = JSON.parse(JSON.stringify(roleAwareAtlasInput)) as GoalBookBuildInput
const explicitHeView = (explicitRoleAwareAtlasInput.compositionViewSources ?? [])[1]
  ?.view as typeof roleAwareExcludedView
assert.ok(explicitHeView)
explicitHeView.rootNodes[0].children = ['B', 'C', 'D'].map((goalId) => ({
  kind: 'goalEntry',
  goalId,
}))
const explicitRoleAwareAtlas = buildGoalBookModel(explicitRoleAwareAtlasInput)
assert.equal(
  roleAwareHeSource.projectionFingerprint,
  explicitRoleAwareAtlas.source.compositionViewSources
    ?.find(({ viewId }) => viewId === explicitHeView.viewId)?.projectionFingerprint,
  'The source projection fingerprint must bind the effective role-aware target IDs.',
)

const sekIBookConfigPath = fileURLToPath(new URL(
  './config/goal-books/de-de-gym-seki-math.json',
  import.meta.url,
))
const sekIBook = (await loadGoalBookBuildInputs(sekIBookConfigPath, undefined, prerequisiteReductionContext)).model
assert.equal(sekIBook.book.id, 'de-de-gym-seki-mathematik')
assert.equal(sekIBook.book.viewId, 'de-de-gym-seki-math')
assert.equal(sekIBook.book.scope.stage, 'SekI')
assert.ok(sekIBook.pages.length > 100)
assert.equal(new Set(sekIBook.pages.map(({ goalId }) => goalId)).size, sekIBook.pages.length)
sekIBook.pages.forEach((page, index) => {
  assert.equal(page.pageNumber, index + 1)
  assert.equal(page.anchor, `goal-${page.goalId}`)
  page.requires.forEach((reference) => {
    assert.ok(reference.pageNumber)
    assert.ok(reference.pageNumber < page.pageNumber)
  })
})

const [
  canonicalLandscapeText,
  sekIViewText,
  goalVisualizationQaText,
  archivedPilotEvidenceReviewText,
] = await Promise.all([
  readFile(fileURLToPath(new URL(`../../${LANDSCAPE_PATH}`, import.meta.url)), 'utf8'),
  readFile(fileURLToPath(new URL(`../../${SEKI_VIEW_PATH}`, import.meta.url)), 'utf8'),
  readFile(fileURLToPath(new URL(`../../${GOAL_VISUALIZATION_QA_PATH}`, import.meta.url)), 'utf8'),
  readFile(fileURLToPath(new URL(`../../${PILOT_EVIDENCE_REVIEW_PATH}`, import.meta.url)), 'utf8'),
])
const semanticKindLedgerText = await readFile(
  fileURLToPath(new URL(`../../${SEMANTIC_KIND_LEDGER_PATH}`, import.meta.url)),
  'utf8',
)
const semanticKindLedger = JSON.parse(semanticKindLedgerText) as {
  decisions: Array<{ goalId: string; semanticKind: string; decisionStatus: string }>
}
const goalVisualizationQa = JSON.parse(goalVisualizationQaText) as {
  records: Array<{
    visualizationState: string
    imageUrl: string
    assetSha256: string
  }>
}
const goalVisualizationAssetDigests = Object.fromEntries(goalVisualizationQa.records
  .filter(({ visualizationState }) => visualizationState === 'available')
  .map(({ imageUrl, assetSha256 }) => [imageUrl, assetSha256]))
const curricularAtomicGoalIds = new Set(semanticKindLedger.decisions
  .filter(({ semanticKind, decisionStatus }) => (
    semanticKind === 'curricularAtomic' && decisionStatus === 'authoritative'
  ))
  .map(({ goalId }) => goalId))
const canonicalLandscapeForProjection = normalizeCanonicalLandscape(JSON.parse(canonicalLandscapeText))
const canonicalGoalById = new Map(canonicalLandscapeForProjection.goals.map((item) => [item.id, item]))
const complexQ4Assessment = canonicalGoalById.get('a8525adc-fad3-53f5-953f-213bd37b09e8') as
  | { requires: string[]; examData?: { coveredGoalIds: string[]; taskContent: string } }
  | undefined
assert.ok(complexQ4Assessment?.examData)
assert.deepEqual(
  complexQ4Assessment.examData.coveredGoalIds,
  [
    '5922affd-b1f9-5ad9-963e-25d3734c3b72',
    'eda8580e-1f10-5dbd-9aaf-92367f40a6bd',
    '9a0987cd-1e6e-5c09-a602-9fda43b8f655',
    '5ba7b5aa-7ad5-5605-bcb5-f4aa4b4c6b2d',
    'a7fb1a7a-8315-5bcb-842e-48293293dfcc',
  ],
  // Since issue #437 (9 December 2026) the exam no longer requires or credits the unexamined Leistungskurs goal 8e18154d.
  'The Q4 complex-number exam retains its five explicitly authored assessment coverage goals',
)
assert.deepEqual(
  complexQ4Assessment.requires,
  [
    '5922affd-b1f9-5ad9-963e-25d3734c3b72',
    'eda8580e-1f10-5dbd-9aaf-92367f40a6bd',
    '5ba7b5aa-7ad5-5605-bcb5-f4aa4b4c6b2d',
    'a7fb1a7a-8315-5bcb-842e-48293293dfcc',
  ],
  'The Q4 complex-number exam has four current directly authored preparation goals',
)
// Atomic tail[688] preserves the literal exam -> division -> multiplication
// preparation witness while assessment coverage remains explicitly authored.
const complexQ4DivisionGoal = canonicalGoalById.get('5ba7b5aa-7ad5-5605-bcb5-f4aa4b4c6b2d')
assert.ok(complexQ4DivisionGoal)
assert.deepEqual(
  complexQ4DivisionGoal.requires,
  ['9a0987cd-1e6e-5c09-a602-9fda43b8f655'],
  'The actual division goal retains multiplication as its literal prerequisite in the certified Q4 witness',
)
assert.ok(
  !complexQ4Assessment.examData.coveredGoalIds.includes('9b339361-7719-573d-a913-432246c502ee'),
  'The Q4 complex-number task does not claim assessment coverage of optional Mandelbrot iterations',
)
assert.ok(
  !complexQ4Assessment.requires.includes('9b339361-7719-573d-a913-432246c502ee'),
  'The Q4 complex-number exam does not directly require optional Mandelbrot iterations for preparation',
)
const pilotGoal = canonicalGoalById.get(PILOT_GOAL_ID)
assert.ok(pilotGoal)
const pilotSemanticKind = semanticKindLedger.decisions.find(({ goalId }) => goalId === PILOT_GOAL_ID)
  ?.semanticKind
assert.ok(pilotSemanticKind)
const currentV1CompatibilityRecord = JSON.parse(archivedPilotEvidenceReviewText) as Record<string, unknown>
const currentV1RuleVersion = String(currentV1CompatibilityRecord.ruleVersion)
currentV1CompatibilityRecord.goalFingerprint = fingerprintGoalForEvidence(
  pilotGoal,
  currentV1RuleVersion,
  pilotSemanticKind,
)
currentV1CompatibilityRecord.reviewInputFingerprint = fingerprintGoalEvidenceReviewInput(
  pilotGoal,
  currentV1RuleVersion,
  goalVisualizationAssetDigests,
  pilotSemanticKind,
)
const currentV1CompatibilityText = `${JSON.stringify(currentV1CompatibilityRecord)}\n`
const sekICompilation = compileCompositionView(
  normalizeCompositionView(JSON.parse(sekIViewText)),
  canonicalLandscapeForProjection,
)
assert.equal(sekICompilation.findings.filter(({ severity }) => severity === 'error').length, 0)
const expectedTargetAtomicIds = new Set<string>()
const collectExpectedTargetAtoms = (node: CompiledCompositionPreviewNode) => {
  if (node.kind === 'goal' && node.sourceGoalId) {
    const sourceGoal = canonicalGoalById.get(node.sourceGoalId)
    assert.ok(sourceGoal)
    if (
      resolveCanonicalNodeType(sourceGoal) === 'atomic'
      && curricularAtomicGoalIds.has(sourceGoal.id)
    ) expectedTargetAtomicIds.add(sourceGoal.id)
  }
  node.children.forEach(collectExpectedTargetAtoms)
}
sekICompilation.compiledRootNodes.forEach(collectExpectedTargetAtoms)
assert.deepEqual(
  new Set(sekIBook.pages.map(({ goalId }) => goalId)),
  expectedTargetAtomicIds,
  'every target atomic goal from the reviewed composition view appears exactly once',
)
assert.equal(
  sekIBook.book.projectedAtomicGoalCount,
  sekIBook.book.pageCount + sekIBook.book.excludedTargetAtomicGoalCount,
)
assert.equal(sekIBook.excludedTargetGoals.length, sekIBook.book.excludedTargetAtomicGoalCount)
assert.ok(sekIBook.excludedTargetGoals.every(({ semanticKind }) => semanticKind !== 'curricularAtomic'))

const sekIIGkBookConfigPath = fileURLToPath(new URL(
  './config/goal-books/de-de-gym-sekii-gk-math.json',
  import.meta.url,
))
const sekIIGkBook = (await loadGoalBookBuildInputs(sekIIGkBookConfigPath, undefined, prerequisiteReductionContext)).model
assert.equal(sekIIGkBook.book.viewId, 'de-de-gym-sekii-math-gk')
assert.ok(sekIIGkBook.pages.length > 100)
assert.equal(new Set(sekIIGkBook.pages.map(({ goalId }) => goalId)).size, sekIIGkBook.pages.length)
// The common Sek I course teaches the pilot. The upper course only needs it as preparation.
const sekIIGkView = normalizeCompositionView(JSON.parse(await readFile(
  new URL(`../../${sekIIGkBook.source.compositionViewPath}`, import.meta.url), 'utf8',
)))
const sekIIGkRoles = collectCompositionProjectionRoleGoalIds(sekIIGkView.rootNodes, canonicalGoalById)
assert.ok(sekIIGkRoles.prerequisiteOnlyGoalIds.has(PILOT_GOAL_ID))
assert.ok(!sekIIGkRoles.targetGoalIds.has(PILOT_GOAL_ID))
assert.ok(!sekIIGkBook.pages.some(({ goalId }) => goalId === PILOT_GOAL_ID))
assert.ok(sekIIGkBook.excludedTargetGoals.some(({ semanticKind }) => semanticKind === 'memory'))
assert.ok(sekIIGkBook.excludedTargetGoals.some(({ semanticKind }) => semanticKind === 'orientation'))
assert.ok(sekIIGkBook.excludedTargetGoals.some(({ semanticKind }) => semanticKind === 'practiceAssessment'))
const sekIPilotPage = sekIBook.pages.find(({ goalId }) => goalId === PILOT_GOAL_ID)
assert.ok(sekIPilotPage)
assert.deepEqual(sekIPilotPage.externalPrerequisites.map(({ goalId }) => goalId), [PILOT_PREREQUISITE_ID])
assert.equal(
  sekIPilotPage.visualization?.originalDigest,
  'sha256:48a273f60eb6503ac45c8309559824b9842f91b0d8541d76c1d41751b9338950',
)
assert.equal(sekIPilotPage.evidenceReview, null)

const nationalAtlasConfigPath = fileURLToPath(new URL(
  './config/goal-books/de-gym-math-national-atlas.json',
  import.meta.url,
))
const nationalAtlas = (await loadGoalBookBuildInputs(nationalAtlasConfigPath, undefined, prerequisiteReductionContext)).model
const publishedNationalAtlasText = await readFile(fileURLToPath(new URL(
  '../public/lernzielbuch/de-gym-mathematik-bundesweit.book-model.json',
  import.meta.url,
)), 'utf8')
const publicationIndex = parseGoalBookPublicationIndex(await readFile(fileURLToPath(new URL(
  '../public/lernzielbuch/index.json',
  import.meta.url,
)), 'utf8'))
const publishedNationalAtlas = parseAndValidateGoalBookModel(publishedNationalAtlasText)
const publicationEntry = publicationIndex.books.find(({ bookId }) => (
  bookId === 'de-gym-mathematik-bundesweit'
))
assert.ok(publicationEntry)
assert.equal(publishedNationalAtlas.book.id, publicationEntry.bookId)
assert.equal(publishedNationalAtlas.digest, publicationEntry.model.modelDigest)
assert.equal(
  `sha256:${createHash('sha256').update(publishedNationalAtlasText).digest('hex')}`,
  publicationEntry.model.sha256,
  'the available mathematics publication must remain bound to its index',
)
assert.equal(nationalAtlas.book.id, 'de-gym-mathematik-bundesweit')
assert.equal(nationalAtlas.book.viewId, 'de-gym-math-national-atlas')
assert.equal(nationalAtlas.book.scope.schoolForm, 'Gymnasium')
assert.deepEqual(Object.keys(nationalAtlas.book.scope), ['schoolForm'])
// The Länder use these three steps only as preparations. The course without a Land
// teaches the two vector steps in Sek I and the complex plane in the full LK.
const MATH_ATLAS_PREPARATION_ONLY_GOAL_IDS = [
  'b2fab23f-4b80-5f94-97a8-4e821a1bb642',
  '3b6fa042-af1e-5c48-a9d0-798a2ab876d0',
  'b954088f-edef-5009-b82e-02a2f05d3bc8',
]
const [complexPlane, vectorLength, vectorAngle] = MATH_ATLAS_PREPARATION_ONLY_GOAL_IDS
// No Land teaches these steps yet. They belong to the courses without a Land only: the first to the upper secondary, the
// others to grades 5 to 10 (27 December 2026, educational standards for the Mittlerer Schulabschluss).
const MATH_NATIONAL_LOWER_STAGE_ONLY_GOAL_IDS = [
  '6bf1f69b-a98d-5bda-b7fa-e9258be3b69e',
  '8965dbd2-ec7f-5f29-b10b-373f973c2446',
  'f63e01b5-2719-5f4b-8755-9faaee9e1743',
  '61220fea-42db-5ca7-93bb-24d465686d8a',
  '568eea29-1ac7-58a3-a8b6-a6e5a15eda49',
  '955c8fa3-0ad5-5881-adde-3d7657515a5b',
  '4b9c210b-efd8-5b26-a9ec-57a377c313c6',
  'e4b354d0-0479-5af0-8027-0801d2d858b4',
  'a7b647f1-3d7a-5a2b-9dcc-7439f3bebd6c',
  'c7f25a62-d617-543c-b392-99ca02c6e079',
]
const MATH_NATIONAL_COURSE_ONLY_GOAL_IDS = ['e712d450-9fd7-5f99-8148-4ae27f4f777e', ...MATH_NATIONAL_LOWER_STAGE_ONLY_GOAL_IDS]
const courseTargets = new Map<string, string[]>([
  ['de-de-gym-seki-math', [vectorLength, vectorAngle]],
  ['de-de-gym-sekii-math-gk', []],
  ['de-de-gym-sekii-math-lk', [complexPlane]],
  ['de-de-gym-math-gk', [vectorLength, vectorAngle]],
  ['de-de-gym-math-lk', [complexPlane, vectorLength, vectorAngle]],
])
const mathAtlasSources = new Set(nationalAtlas.source.compositionViewSources?.map(source => source.path))
const mathViewDirectory = 'curricula/DE/Gymnasium/composition-views/mathematik/'
const mathViewFiles = await readdir(new URL(`../../${mathViewDirectory}`, import.meta.url))
const mathRoot = canonicalLandscapeForProjection.goals.find(goal => goal.tags?.includes('root'))
assert.ok(mathRoot)
const mathRootGoalIds = new Map([[canonicalLandscapeForProjection.landscapeId, mathRoot.id]])
const preparedInAtlasSources = new Set<string>()
for (const file of mathViewFiles.filter(name => name.endsWith('.view.json'))) {
  const path = mathViewDirectory + file
  const view = normalizeCompositionView(JSON.parse(await readFile(new URL(`../../${path}`, import.meta.url), 'utf8')))
  const { targetGoalIds, prerequisiteOnlyGoalIds } = collectCompositionProjectionRoleGoalIds(
    view.rootNodes, canonicalGoalById, mathRootGoalIds,
  )
  const targets = courseTargets.get(view.viewId)
  if (targets) {
    assert.ok(!mathAtlasSources.has(path), `${view.viewId} cannot supply Land applicability`)
    assert.deepEqual(MATH_ATLAS_PREPARATION_ONLY_GOAL_IDS.filter(id => targetGoalIds.has(id)), targets)
    for (const id of MATH_NATIONAL_COURSE_ONLY_GOAL_IDS) {
      const taughtHere = MATH_NATIONAL_LOWER_STAGE_ONLY_GOAL_IDS.includes(id)
        ? !view.viewId.startsWith('de-de-gym-sekii-') : view.viewId !== 'de-de-gym-seki-math'
      assert.equal(targetGoalIds.has(id), taughtHere, `${id} in ${view.viewId}`)
    }
    courseTargets.delete(view.viewId)
    continue
  }
  for (const id of MATH_NATIONAL_COURSE_ONLY_GOAL_IDS) {
    assert.ok(!targetGoalIds.has(id) && !prerequisiteOnlyGoalIds.has(id), `${id} is now in ${view.viewId}; it belongs in the atlas`)
  }
  for (const id of MATH_ATLAS_PREPARATION_ONLY_GOAL_IDS) {
    assert.ok(!targetGoalIds.has(id), `${id} is now a target of ${view.viewId}; review the atlas exception`)
    if (mathAtlasSources.has(path) && prerequisiteOnlyGoalIds.has(id)) preparedInAtlasSources.add(id)
  }
}
assert.equal(courseTargets.size, 0, 'all five views without a Land must be checked')
for (const id of MATH_ATLAS_PREPARATION_ONLY_GOAL_IDS) {
  assert.ok(curricularAtomicGoalIds.has(id), `${id} must remain an authoritative curricularAtomic goal`)
  assert.ok(preparedInAtlasSources.has(id), `${id} must have a preparation role in an atlas source view`)
}
const mathAtlasPageIds = nationalAtlas.pages.map(({ goalId }) => goalId)
assert.equal(nationalAtlas.book.pageCount, 811)
const additionIndex = mathAtlasPageIds.indexOf('22b66c1e-50b1-505f-a388-c39131a4e1c3')
assert.ok(additionIndex >= 0)
assert.equal(mathAtlasPageIds[additionIndex + 1], 'f198e1c7-2c58-4c41-a444-7b3b4040b07e')
assert.equal(mathAtlasPageIds.length, nationalAtlas.book.pageCount)
assert.equal(new Set(mathAtlasPageIds).size, mathAtlasPageIds.length)
assert.deepEqual(
  mathAtlasPageIds.sort(),
  [...curricularAtomicGoalIds].filter(id => !MATH_ATLAS_PREPARATION_ONLY_GOAL_IDS.includes(id)
    && !MATH_NATIONAL_COURSE_ONLY_GOAL_IDS.includes(id)).sort(),
  'Every curricularAtomic goal outside the three named preparations and the national course has exactly one atlas page',
)
const retiredSpecialPositionsId = '6b2a1c04-8c28-51ff-905b-9c9492a26cc3'
const retiredSpecialPositions = canonicalGoalById.get(retiredSpecialPositionsId)
assert.ok(retiredSpecialPositions, 'retired goal ID must remain resolvable for historical mastery')
assert.equal(retiredSpecialPositions.extendedData?.compatibilityOnly, true)
assert.equal(retiredSpecialPositions.extendedData?.applicabilityProjection, 'excluded')
assert.deepEqual(retiredSpecialPositions.contains, [
  '58f613da-03be-5c6a-90a9-ff0958aa7849',
  '24174bba-a654-5f81-8de3-ca5bd09d9b6f',
  '0f4f9957-8afe-4aab-9dd8-c26c9aee2afd',
])
assert.equal(nationalAtlas.pages.some(({ goalId }) => goalId === retiredSpecialPositionsId), false)
assert.ok(nationalAtlas.pages.some(({ goalId }) => goalId === '58f613da-03be-5c6a-90a9-ff0958aa7849'))
assert.ok(nationalAtlas.pages.some(({ goalId }) => goalId === '24174bba-a654-5f81-8de3-ca5bd09d9b6f'))
assert.ok(nationalAtlas.pages.some(({ goalId }) => goalId === '0f4f9957-8afe-4aab-9dd8-c26c9aee2afd'))
assert.equal(canonicalGoalById.get('7d37513b-fa1a-54cc-9e2a-9279a381f0f0')?.requires?.includes(retiredSpecialPositionsId), false)
for (const [goalId, jurisdiction] of [
  ['d3c42193-f1b7-5c6d-a991-bf034d99359f', 'DE-HE'],
  ['803d910d-96d1-5118-b9ca-29e93d0da76d', 'DE-HE'],
] as const) {
  const canonicalGoal = canonicalGoalById.get(goalId)
  assert.ok(canonicalGoal)
  assert.equal(canonicalGoalMatchesDeclaredCourseProfile(canonicalGoal, 'GK'), false)
  assert.equal(canonicalGoalMatchesDeclaredCourseProfile(canonicalGoal, 'LK'), true)
  const page = nationalAtlas.pages.find((candidate) => candidate.goalId === goalId)
  assert.ok(page)
  const scopes = page.applicability?.find((group) => group.jurisdiction === jurisdiction)?.scopes ?? []
  assert.ok(scopes.some((scope) => scope.stage === 'SekII' && scope.courseProfile === 'LK'))
  assert.equal(scopes.some((scope) => scope.stage === 'SekII' && scope.courseProfile === 'GK'), false)
}
// The q2-matrix source-scope decision limits this full R³ projection goal to HE/LK.
// NI's narrower 2×3 Schrägbild projection remains a prerequisite reference only.
const niMatrixGoalId = '803d910d-96d1-5118-b9ca-29e93d0da76d'
const niMatrixPage = nationalAtlas.pages.find(({ goalId }) => goalId === niMatrixGoalId)
assert.ok(niMatrixPage)
assert.equal(niMatrixPage.applicability?.some(({ jurisdiction }) => jurisdiction === 'DE-NI'), false)
const niLkView = JSON.parse(await readFile(fileURLToPath(new URL(
  '../../curricula/DE/Gymnasium/composition-views/mathematik/de-ni-sekii-lk.view.json',
  import.meta.url,
)), 'utf8')) as {
  rootNodes: Array<{ kind: string; goalId?: string; projectionRole?: string }>
}
assert.equal(
  niLkView.rootNodes.find(({ kind, goalId }) => kind === 'goalEntry' && goalId === niMatrixGoalId)?.projectionRole,
  'prerequisiteOnly',
)
const bavarianIntegralApplicationId = '0b162cb0-8507-5ac2-b9d6-57f40f4d3f35'
const bavarianIntegralApplication = canonicalGoalById.get(bavarianIntegralApplicationId)
assert.ok(bavarianIntegralApplication)
assert.equal(canonicalGoalMatchesDeclaredCourseProfile(bavarianIntegralApplication, 'GK'), true)
assert.equal(canonicalGoalMatchesDeclaredCourseProfile(bavarianIntegralApplication, 'LK'), true)
assert.deepEqual(bavarianIntegralApplication.applicability?.jurisdiction, ['DE-BY'])
const bavarianIntegralPage = nationalAtlas.pages.find(({ goalId }) => goalId === bavarianIntegralApplicationId)
assert.ok(bavarianIntegralPage)
assert.deepEqual(
  bavarianIntegralPage.applicability?.map(({ jurisdiction }) => jurisdiction).sort(),
  ['DE-BY'],
  'M13.4 integral applications must not leak into another state through a shared subtree',
)
for (const goalId of [
  '71fe4a39-38e8-5c6a-8eef-ff4783fe70c2',
  '0b162cb0-8507-5ac2-b9d6-57f40f4d3f35',
  'b431148b-526c-4bde-b04b-48d23101d0d3',
  '49f9059a-876c-5051-8146-d008b5cc691c',
]) {
  const page = nationalAtlas.pages.find((candidate) => candidate.goalId === goalId)
  assert.ok(page)
  const scopes = page.applicability?.find((group) => group.jurisdiction === 'DE-BY')?.scopes ?? []
  assert.ok(scopes.some((scope) => scope.stage === 'SekII' && scope.courseProfile === 'GK'),
    `Bavarian compulsory goal ${goalId} must be in GK despite shared canonical LK markers`)
  assert.ok(scopes.some((scope) => scope.stage === 'SekII' && scope.courseProfile === 'LK'),
    `Bavarian compulsory goal ${goalId} must also be in LK`)
}
const mandelbrotPage = nationalAtlas.pages.find((candidate) => (
  candidate.goalId === '9b339361-7719-573d-a913-432246c502ee'
))
assert.ok(mandelbrotPage)
const mandelbrotByScopes = mandelbrotPage.applicability
  ?.find((group) => group.jurisdiction === 'DE-BY')?.scopes ?? []
assert.ok(mandelbrotByScopes.some((scope) => scope.stage === 'SekII' && scope.courseProfile === 'LK'))
assert.equal(mandelbrotByScopes.some((scope) => scope.stage === 'SekII' && scope.courseProfile === 'GK'), false)
const [bavariaSourceText, bavariaMappingText] = await Promise.all([
  readFile(fileURLToPath(new URL(
    '../../curricula/DE/Gymnasium/input/BY/gymnasium/source-extraction/'
    + 'DE_BY_MATHEMATIK_GYMNASIUM_LEHRPLANPLUS.source-extraction.json',
    import.meta.url,
  )), 'utf8'),
  readFile(fileURLToPath(new URL(
    '../../curricula/DE/Gymnasium/mapping/DE-BY/gymnasium/'
    + 'bavaria_math_source_extraction_to_canonical_math.review.json',
    import.meta.url,
  )), 'utf8'),
])
const bavariaOptionalOnly = deriveBavariaOptionalOnlyGoalIds(
  JSON.parse(bavariaSourceText), JSON.parse(bavariaMappingText),
)
const atlasPagesByGoalId = new Map(nationalAtlas.pages.map((page) => [page.goalId, page]))
for (const goalId of bavariaOptionalOnly.optionalOnlyCanonicalIds) {
  const page = atlasPagesByGoalId.get(goalId)
  if (!page) continue // Source-mapped clusters are not curricularAtomic book pages.
  const scopes = page.applicability?.find((group) => group.jurisdiction === 'DE-BY')?.scopes ?? []
  assert.ok(scopes.some((scope) => scope.stage === 'SekII' && scope.courseProfile === 'LK'),
    `Bavarian Vertiefungskurs goal ${goalId} must be a LK target`)
  assert.equal(scopes.some((scope) => scope.stage === 'SekII' && scope.courseProfile === 'GK'), false,
    `Bavarian Vertiefungskurs goal ${goalId} must not be a GK target`)
}
assert.equal(
  canonicalGoalById.get('4cba85d3-2e25-5c4b-9c4c-37e5b201dce7')?.sourceRef,
  'Bildungsplan BW Mathematik Gymnasium 2016, 3.3.3, Kompetenz 7, S. 34.',
)
// The authoring model may advance before the next publication build. Its
// page coverage, source scope and digest are checked here; the publication
// build/check separately requires byte-exact current model, PDF and index.
const saarlandSekISourcePath = 'curricula/DE/Gymnasium/composition-views/mathematik/de-sl-seki.view.json'
assert.equal(nationalAtlas.source.compositionViewSources?.length, 84)
assert.equal(
  nationalAtlas.source.compositionViewSources?.filter(({ path }) => path === saarlandSekISourcePath).length,
  1,
  'The existing Saarland Sek I view must appear exactly once among the atlas sources.',
)
assert.match(nationalAtlas.source.compositionViewManifestDigest ?? '', /^sha256:[0-9a-f]{64}$/u)
assert.equal(nationalAtlas.source.navigationOwnership, 'canonical-composition-view-v1')
assert.match(nationalAtlas.source.durationModelPolicyDigest ?? '', /^sha256:[0-9a-f]{64}$/u)
assert.equal(
  nationalAtlas.source.durationModelPolicyPath,
  'curricula/DE/Gymnasium/provenance/gymnasium-duration-model-policy.json',
)
const atlasRootChapters = nationalAtlas.chapters.filter(({ parentChapterId }) => parentChapterId === null)
assert.deepEqual(atlasRootChapters.map(({ label }) => label), ['Mathematik'])
assert.equal(
  nationalAtlas.chapters.filter(({ label }) => label === 'Sekundarstufe II (GK und LK)').length,
  1,
  'the nationwide atlas must label its combined canonical profile branch truthfully',
)
assert.equal(
  nationalAtlas.chapters.some(({ label }) => label === 'Sekundarstufe II (GK)'),
  false,
  'the nationwide atlas must not present its GK/LK union as a GK-only branch',
)
const atlasSiblingKeys = nationalAtlas.chapters.map(({ parentChapterId, label }) => (
  `${parentChapterId ?? 'ROOT'}\0${label}`
))
assert.equal(new Set(atlasSiblingKeys).size, atlasSiblingKeys.length)
const atlasChapterById = new Map(nationalAtlas.chapters.map((chapter) => [chapter.chapterId, chapter]))
nationalAtlas.pages.forEach((page) => {
  assert.ok(page.applicability && page.applicability.length > 0)
  assert.ok(page.chapterIds.length > 0)
  assert.equal(page.chapterIds[0], atlasRootChapters[0].chapterId)
  page.chapterIds.forEach((chapterId, index) => {
    const chapter = atlasChapterById.get(chapterId)
    assert.ok(chapter)
    assert.equal(chapter.parentChapterId, index === 0 ? null : page.chapterIds[index - 1])
  })
})
const crossStageNavigationPage = nationalAtlas.pages.find(({ goalId }) => (
  goalId === '30c013ac-5164-4c3c-8bc1-9a10b2f49533'
))
assert.ok(crossStageNavigationPage)
const crossStageHesseScopes = crossStageNavigationPage.applicability
  ?.find(({ jurisdiction }) => jurisdiction === 'DE-HE')?.scopes ?? []
assert.ok(crossStageHesseScopes.some(({ stage }) => stage === 'SekI'))
assert.ok(crossStageHesseScopes.some(({ stage }) => stage === 'SekII'))
assert.deepEqual(crossStageNavigationPage.breadcrumbs, [
  'Mathematik',
  'Sekundarstufe II (GK und LK)',
  'Grundlagen der Analysis und mathematische Modelle',
  'Funktionen und ihre Darstellung',
  'Potenzfunktionen und ganzrationale Funktionen in Grundzügen beschreiben',
])
assert.equal(crossStageNavigationPage.breadcrumbs.some((label) => (
  /(?:G8|G9|Hessen|Bayern|Nordrhein-Westfalen)/u.test(label)
)), false)
const allAtlasScopes = nationalAtlas.pages.flatMap((page) => (
  page.applicability?.flatMap(({ jurisdiction, scopes }) => scopes.map((scope) => ({
    jurisdiction,
    ...scope,
  }))) ?? []
))
const expectedSaarlandCrossStageGoalIds = [
  '06194412-59dc-5768-96e0-71ca206b473c',
  '30c013ac-5164-4c3c-8bc1-9a10b2f49533',
  '496f16a0-c031-5753-b988-d6cd3cab595e',
  '5390691d-1b7c-5572-9589-a69c2bba9a27',
  '571793bd-34f1-539e-969c-dfcc2dfa96b3',
  '5ab17678-bba7-4e6b-9aff-5a909e24d40e',
  '80c232f1-8f72-5829-9dbe-5a610ccab3be',
  'b04bd2d6-21d4-5ac5-9a77-b5f950a41c24',
  'c63bbffd-8d1c-5fe2-a428-db194e6fe592',
  'd668c22d-caeb-5e91-8980-721c931a2bcf',
  'd6b74b15-1cbc-512b-a160-0f40aecafe8c',
  'fcfbff12-bd03-52ec-b242-a693212b3d2b',
]
const saarlandPages = nationalAtlas.pages.flatMap(({ goalId, applicability }) => {
  const group = applicability?.find(({ jurisdiction }) => jurisdiction === 'DE-SL')
  return group ? [{ goalId, scopes: group.scopes }] : []
})
assert.ok(saarlandPages.some(({ scopes }) => (
  scopes.length === 1 && scopes[0].stage === 'SekI' && scopes[0].durationModel === 'G9'
)), 'The atlas must still include Saarland goals whose only Saarland scope is Sek I G9.')
// The combined view already covered the Sek I-only goals. The explicit stage
// source adds Sek I G9 to the twelve goals previously labelled as Sek II only.
const saarlandCrossStagePages = saarlandPages.filter(({ scopes }) => (
  scopes.some(({ stage }) => stage === 'SekI') && scopes.some(({ stage }) => stage === 'SekII')
))
assert.deepEqual(saarlandCrossStagePages.map(({ goalId }) => goalId).sort(), expectedSaarlandCrossStageGoalIds,
  'Exactly the twelve reviewed atlas pages must span both Saarland stages.')
for (const { goalId, scopes } of saarlandCrossStagePages) {
  assert.deepEqual(scopes, [
    { stage: 'SekI', durationModel: 'G9', courseProfile: null },
    { stage: 'SekII', durationModel: null, courseProfile: 'GK' },
    { stage: 'SekII', durationModel: null, courseProfile: 'LK' },
  ], `Saarland goal ${goalId} must cover Sek I G9 and retain both Sek II profiles.`)
}
assert.deepEqual(
  [...new Set(allAtlasScopes.map(({ jurisdiction }) => jurisdiction))].sort(),
  ['DE-BB', 'DE-BE', 'DE-BW', 'DE-BY', 'DE-HB', 'DE-HE', 'DE-HH', 'DE-MV',
    'DE-NI', 'DE-NW', 'DE-RP', 'DE-SH', 'DE-SL', 'DE-SN', 'DE-ST', 'DE-TH'],
)
assert.ok(allAtlasScopes.some((scope) => (
  scope.jurisdiction === 'DE-BY'
  && scope.stage === 'SekII'
  && scope.durationModel === 'G9'
  && scope.courseProfile === 'GK'
)))
assert.equal(allAtlasScopes.some((scope) => (
  scope.jurisdiction === 'DE-BY' && scope.stage === 'SekII' && scope.durationModel === null
)), false)
assert.ok(allAtlasScopes.some((scope) => (
  scope.jurisdiction === 'DE-BB' && scope.stage === 'SekI' && scope.durationModel === 'G8'
)))
assert.ok(allAtlasScopes.some((scope) => (
  scope.jurisdiction === 'DE-BB' && scope.stage === 'SekI' && scope.durationModel === 'G9'
)))
assert.ok(allAtlasScopes.every(({ stage, durationModel, courseProfile }) => (
  (stage === 'SekI' && (durationModel === 'G8' || durationModel === 'G9') && courseProfile === null)
  || (stage === 'SekII' && (courseProfile === 'GK' || courseProfile === 'LK'))
)))

const descriptionUnderstandingEvidenceCalibrationConfigPath = fileURLToPath(new URL(
  DESCRIPTION_UNDERSTANDING_EVIDENCE_CALIBRATION_CONFIG_PATH,
  import.meta.url,
))
const descriptionUnderstandingEvidenceCalibration = (
  await loadGoalBookBuildInputs(descriptionUnderstandingEvidenceCalibrationConfigPath, undefined, prerequisiteReductionContext)
).model
assert.equal(
  descriptionUnderstandingEvidenceCalibration.book.id,
  'de-de-gym-math-description-understanding-evidence-calibration-v1',
)
assert.equal(descriptionUnderstandingEvidenceCalibration.book.publicationMode, 'review')
assert.deepEqual(
  descriptionUnderstandingEvidenceCalibration.pages.map(({ goalId }) => goalId),
  DESCRIPTION_UNDERSTANDING_EVIDENCE_CALIBRATION_GOAL_IDS,
  'the versioned calibration book must retain all 15 goals in the reviewed order',
)
assert.equal(descriptionUnderstandingEvidenceCalibration.book.pageCount, 15)
assert.equal(
  new Set(descriptionUnderstandingEvidenceCalibration.pages.map(({ goalId }) => goalId)).size,
  15,
)

const canonicalLandscape = JSON.parse(canonicalLandscapeText) as {
  landscapeId: string
  goals: Array<{ id: string }>
}
assert.ok(canonicalLandscape.goals.some(({ id }) => id === PILOT_GOAL_ID))
const pilotBuildInput: GoalBookBuildInput = {
  landscape: canonicalLandscape,
  compositionView: {
    viewId: 'pilot-goal-book-test',
    landscapeId: canonicalLandscape.landscapeId,
    scope: { schoolForm: 'Gymnasium', stage: 'SekI' },
    rootNodes: [{
      kind: 'structure',
      id: 'pilot',
      label: 'Mathematik',
      children: [{ kind: 'goalEntry', goalId: PILOT_GOAL_ID }],
    }],
  },
  semanticKindLedger,
  goalVisualizationQa,
  goalVisualizationAssetDigests,
  evidenceReviewSources: [{
    path: PILOT_EVIDENCE_REVIEW_PATH,
    text: currentV1CompatibilityText,
  }],
  config: {
    bookId: 'pilot-goal',
    title: 'Pilot goal',
    landscapePath: LANDSCAPE_PATH,
    compositionViewPath: 'synthetic/pilot-goal.view.json',
    semanticKindLedgerPath: SEMANTIC_KIND_LEDGER_PATH,
    goalVisualizationQaPath: GOAL_VISUALIZATION_QA_PATH,
    publicationMode: 'review',
    evidenceReviewPaths: [PILOT_EVIDENCE_REVIEW_PATH],
  },
}
const pilotBook = buildGoalBookModel({ ...pilotBuildInput, prerequisiteReductionContext })
assert.equal(pilotBook.pages.length, 1)
const pilotPage = pilotBook.pages[0]
assert.equal(pilotPage.goalId, PILOT_GOAL_ID)
assert.equal(pilotPage.anchor, `goal-${PILOT_GOAL_ID}`)
assert.equal(pilotPage.title, 'Darstellungsform auswählen und begründen')
assert.equal(
  pilotPage.goalFingerprint,
  'sha256:15f95e5f0446c03383df700b0c3d94fa1962deeac12cab5c36c13965399e27d5',
  'the book reuses the goal-evidence semantic fingerprint contract',
)
assert.match(pilotPage.pageFingerprint, /^sha256:[0-9a-f]{64}$/u)
assert.notEqual(pilotPage.pageFingerprint, pilotPage.goalFingerprint)
assert.deepEqual(pilotPage.breadcrumbs, ['Mathematik'])
assert.deepEqual(pilotPage.requires, [])
assert.deepEqual(pilotPage.externalPrerequisites.map(({ goalId }) => goalId), [PILOT_PREREQUISITE_ID])
assert.equal(
  pilotPage.visualization?.url,
  `/assets/goal-visualizations/mathematik/${PILOT_GOAL_ID}/${PILOT_GOAL_ID}.m9-20261224.png`,
)
assert.equal(pilotPage.evidenceReview?.reviewId, 'canonical-math-representation-choice-pilot')
assert.equal(pilotPage.evidenceReview?.status, 'needs_human_review')

const archivedV1EvidenceInput = JSON.parse(JSON.stringify(pilotBuildInput)) as GoalBookBuildInput
archivedV1EvidenceInput.evidenceReviewSources[0].text = archivedPilotEvidenceReviewText
expectBuildFailure(archivedV1EvidenceInput, /stale goalFingerprint/u, prerequisiteReductionContext)

const changedEvidenceInput = JSON.parse(JSON.stringify(pilotBuildInput)) as GoalBookBuildInput
const changedEvidenceRecord = JSON.parse(currentV1CompatibilityText.trim()) as Record<string, unknown>
changedEvidenceRecord.status = 'rejected'
changedEvidenceInput.evidenceReviewSources[0].text = `${JSON.stringify(changedEvidenceRecord)}\n`
const changedEvidenceBook = buildGoalBookModel({ ...changedEvidenceInput, prerequisiteReductionContext })
assert.equal(changedEvidenceBook.pages[0].goalFingerprint, pilotPage.goalFingerprint)
assert.notEqual(changedEvidenceBook.pages[0].pageFingerprint, pilotPage.pageFingerprint)
assert.notEqual(changedEvidenceBook.digest, pilotBook.digest)

const staleEvidenceInput = JSON.parse(JSON.stringify(pilotBuildInput)) as GoalBookBuildInput
const staleEvidenceRecord = JSON.parse(currentV1CompatibilityText.trim()) as Record<string, unknown>
staleEvidenceRecord.reviewInputFingerprint = `sha256:${'f'.repeat(64)}`
staleEvidenceInput.evidenceReviewSources[0].text = `${JSON.stringify(staleEvidenceRecord)}\n`
expectBuildFailure(staleEvidenceInput, /stale reviewInputFingerprint/u, prerequisiteReductionContext)

const evidenceWithUnknownFieldInput = JSON.parse(JSON.stringify(pilotBuildInput)) as GoalBookBuildInput
const evidenceWithUnknownField = JSON.parse(currentV1CompatibilityText.trim()) as Record<string, unknown>
evidenceWithUnknownField.unexpected = true
evidenceWithUnknownFieldInput.evidenceReviewSources[0].text = `${JSON.stringify(evidenceWithUnknownField)}\n`
expectBuildFailure(evidenceWithUnknownFieldInput, /violates the closed goal-evidence schema/u, prerequisiteReductionContext)

const evidenceWithUnknownFacetInput = JSON.parse(JSON.stringify(pilotBuildInput)) as GoalBookBuildInput
const evidenceWithUnknownFacet = JSON.parse(currentV1CompatibilityText.trim()) as {
  profile: { coverageRequirements: { allOf: string[] } }
}
evidenceWithUnknownFacet.profile.coverageRequirements.allOf.push('unknown-facet')
evidenceWithUnknownFacetInput.evidenceReviewSources[0].text = `${JSON.stringify(evidenceWithUnknownFacet)}\n`
expectBuildFailure(evidenceWithUnknownFacetInput, /coverage references unknown facet/u, prerequisiteReductionContext)

const bookModelSchema = JSON.parse(await readFile(
  fileURLToPath(new URL(`../../${BOOK_MODEL_SCHEMA_PATH}`, import.meta.url)),
  'utf8',
))
const validateBookModel = new Ajv2020({ allErrors: true, strict: true }).compile(bookModelSchema)
const legacyBookModelSchema = JSON.parse(await readFile(
  fileURLToPath(new URL(`../../${LEGACY_BOOK_MODEL_SCHEMA_PATH}`, import.meta.url)),
  'utf8',
))
const validateLegacyBookModel = new Ajv2020({ allErrors: true, strict: true })
  .compile(legacyBookModelSchema)
const legacyBookModel = JSON.parse(await readFile(
  fileURLToPath(new URL(`../../${LEGACY_BOOK_MODEL_FIXTURE_PATH}`, import.meta.url)),
  'utf8',
))
assert.equal(
  validateLegacyBookModel(legacyBookModel),
  true,
  `archived 1.0 model must remain valid: ${JSON.stringify(validateLegacyBookModel.errors)}`,
)
assert.equal(validateBookModel(legacyBookModel), false, '1.1 schema must reject an archived 1.0 model')
// Keep the original Sek II pilot and its orientation bound to the reviewed 1.0 edition.
const legacyPilotBook = JSON.parse(await readFile(
  new URL(`../../${LEGACY_PILOT_BOOK_MODEL_PATH}`, import.meta.url), 'utf8',
)) as Pick<typeof sekIBook, 'book' | 'pages'>
assert.equal(validateLegacyBookModel(legacyPilotBook), true)
assert.equal(legacyPilotBook.book.scope.stage, 'SekII')
assert.equal(legacyPilotBook.pages.length, 1)
const [legacyPilotPage] = legacyPilotBook.pages
assert.equal(legacyPilotPage.goalId, PILOT_GOAL_ID)
assert.equal(legacyPilotPage.goalFingerprint, pilotPage.goalFingerprint)
assert.deepEqual(legacyPilotPage.externalPrerequisites.map(({ goalId }) => goalId), [LEGACY_PILOT_PREREQUISITE_ID])
// The archived edition keeps the picture it was reviewed with; the course shows a newer one.
assert.equal(legacyPilotPage.visualization?.originalDigest, 'sha256:c016cda41bb13375f1ec5eec23ca3fdace458322e4bd174ce9b7601e7fca5cd2')
assert.equal(legacyPilotPage.evidenceReview, null)
for (const [label, model] of [
  ['SekI', sekIBook],
  ['SekII-GK', sekIIGkBook],
  ['national atlas', nationalAtlas],
] as const) {
  assert.equal(
    validateBookModel(model),
    true,
    `${label} model must satisfy the closed GoalBookModel schema: ${JSON.stringify(validateBookModel.errors)}`,
  )
  assert.equal(parseAndValidateGoalBookModel(JSON.stringify(model)).digest, model.digest)
}
assert.equal(
  validateLegacyBookModel(nationalAtlas),
  false,
  'legacy 1.0 schema must reject a current 1.1 model',
)
const modelWithUnknownField = JSON.parse(JSON.stringify(sekIBook)) as Record<string, unknown>
modelWithUnknownField.unexpected = true
assert.equal(validateBookModel(modelWithUnknownField), false, 'closed schema rejects unknown fields')
assert.throws(
  () => parseAndValidateGoalBookModel(modelWithUnknownField),
  /violates its closed JSON Schema/u,
)

const stalePageModel = JSON.parse(JSON.stringify(sekIBook)) as typeof sekIBook
stalePageModel.pages[0].title = `${stalePageModel.pages[0].title} changed`
assert.throws(() => parseAndValidateGoalBookModel(stalePageModel), /stale pageFingerprint/u)

const staleBookDigestModel = JSON.parse(JSON.stringify(sekIBook)) as typeof sekIBook
staleBookDigestModel.digest = `sha256:${'0'.repeat(64)}`
assert.throws(() => parseAndValidateGoalBookModel(staleBookDigestModel), /stale digest/u)

console.log(
  `Goal-book model tests passed (${sekIBook.pages.length} Sek-I, ${sekIIGkBook.pages.length} SekII-GK, ${nationalAtlas.pages.length} nationwide curricular pages, and ${descriptionUnderstandingEvidenceCalibration.pages.length} calibration pages).`,
)
