import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import {
  assertW1RegistryRows, assertW1ScoredPayloads, assertW1SectionMatchesReceipt, loadW1GoalIndex, parseW1GoalIndex,
  readW1Rows, w1Digest, w1RowDigest, W1_GOAL_INDEX_PATH, W1_SCORED_SUCCESSORS_PATH,
  type W1RegistryRows, type W1RowSection, type W1ScoredSuccessor,
} from './lib/w1GoalScopedIndex'
import { w1AccelerationClosureIds } from './lib/w1AccelerationPreparation'
import { physicsContainmentBeforeCircuits, physicsViewAtPathA, physicsViewBeforeCircuits } from './lib/physicsCircuitPredecessor'
import type { CoursePaper } from './lib/courseBlockTasks'
import { goalBeforeEnglishImage, goalsBeforeEnglishImages } from './lib/goalsBeforeEnglishImages'
import { physicsBeforeCourse, withEarlierImageTexts, type ImageTextsByGoalId } from './lib/physicsCoursePredecessor'
import './testPhysicsCoursePredecessor'
import './testHePhysicsQuantumTemplate'
import { projectOutLearningUnits } from './learningUnitLayerProjection'
import { replayMathCoursePrerequisites } from './mathDurationStagePlacementPolicy'
import { achievableReviewRoot, coachScoringReviewRoot, verifiedCoachScoringReviewChain } from './lib/e1AchievableScoringReviews'
import { beforeReleasedMarkingHeadings, releasedHeadingsRoot } from './lib/e1ReleasedMarkingHeadings'
import { assertFinalPhysicsAtlasPublishedTargets, assertFinalPhysicsAtlasDraftTargets } from './lib/physicsFinalGoalBookAtlasTargets'
import { assessmentReviewRevisions } from './lib/learningUnitContracts'
import { acceptedExerciseSha256, accelerationCorrections, correctedFromSha256 } from './lib/correctedExercise'
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import { prepareLandscapeEntries } from '../src/hooks/useLandscapes'
import { applyCompositionViewProjection, applyPersonalCurriculumProjection } from '../src/utils/compositionViewRuntime'
import { goalMatchesFilters } from '../src/utils/goalFilters'
import { normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import {
  normalizeCanonicalLandscape,
  normalizeGoalRef,
  resolveCanonicalNodeType,
  type CanonicalAuthoringGoal,
  type CanonicalAuthoringLandscape,
} from '../src/utils/authoring/canonicalAuthoring'
import {
  compileCompositionView,
  collectCompositionProjectionRoleGoalIds,
  normalizeCompositionView,
  supportsCompositionLearningPlacements,
  type CompiledCompositionPreviewNode,
  type CompositionView,
  type CompositionViewNode,
} from '../src/utils/authoring/compositionViewAuthoring'
import { buildApplicabilityCompilation } from './applicabilityCompiler'
import { loadCurrentCurriculumCatalog } from './currentCurriculumCatalog'
import { requireCompleteCurrentCatalog } from './curriculumGraphIntegrity'
import { liveVerificationInputs } from './lib/verificationInputSnapshot'
import { collectRenderedAtomicGoalIdsFromCompositionView, collectWholeMaterialPrerequisiteClosure, createRouteProfiles, evaluateRouteProfile, routeProfileDefinitions, sourceCoverageAtomicScopeMatcher } from './generateCurriculumQualityStatus'
import type { ExamData, SkillLandscape } from '../src/landscapeTypes'
import { fingerprintSemanticKindSourceGoal, parseSubjectDurationModelPolicy, type GoalBookDurationPolicyViewSource } from './goalBookModel'
import { loadActiveGymnasiumDurationPolicy } from './gymnasiumDurationPolicy'
import {
  loadVerifiedPrerequisiteReductionContext,
  reviewBindingGoal,
  type VerifiedPrerequisiteReductionContext,
} from './prerequisiteReductionProof'
import { HE_LK_ONLY_QUANTUM_GOAL_IDS, stripHeQuantumOverridesFromClonedView } from './lib/hePhysicsQuantumScope'
import { isNationalCourseView, withdrawnNationalTasks } from './lib/nationalCourseEndpoints'

type SemanticKind =
  | 'curricularAtomic'
  | 'curricularArea'
  | 'practiceAssessment'
  | 'programStructure'
  | 'memory'
  | 'runtimeSupport'
  | 'orientation'

interface SemanticKindDecision {
  goalId: string
  sourceFingerprint: string
  semanticKind: SemanticKind
  decisionStatus: string
  decisionBasis: string
}

interface SemanticKindLedger {
  documentType: string
  ledgerFormatVersion: number
  ledgerId: string
  profileId: string
  profileVersion: string
  sourceLandscapeId: string
  sourceLandscapePath: string
  sourceFingerprintContractId: string
  reviewMethod: string
  counts: Record<SemanticKind | 'total', number>
  decisions: SemanticKindDecision[]
}

interface AtomicityReviewRecord {
  schemaVersion: number
  reviewId: string
  ruleVersion: string
  landscapeId: string
  goalId: string
  fingerprint: string
  status: string
  semanticAtomic: boolean | null
}

interface SourceFingerprintContract {
  contractId: string
  algorithm: string
  domain: string
  canonicalJsonProfile: string
  canonicalJsonProfileVersion: string
  canonicalJsonProfilePath: string
  canonicalJsonProfileSha256: string
  pointers: string[]
}

interface PhysicsDurationDecision {
  subject?: string
  jurisdiction?: string
  stage?: string
  sourceExtractionPath?: string
  status?: string
  decision?: string
  durationModels?: string[]
  learnerFacingProjection?: string
  compositionViewIds?: string[]
  evidenceSources?: string[]
  rationale?: string
}

interface SourceManifest {
  schemaVersion: number
  manifestId: string
  landscapeId: string
  navigationOwnership: string
  navigationViewPath: string
  expectedJurisdictions: string[]
  durationModelPolicyPath: string
  expectedCurricularAtomicGoalCount: number
  sourcePaths: string[]
}

const scriptDir = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(scriptDir, '../..')
const prerequisiteReductionContext = await loadVerifiedPrerequisiteReductionContext()
const LANDSCAPE_ID = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
const LANDSCAPE_PATH = 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json'
const LEDGER_PATH = 'curricula/DE/Gymnasium/quality/release-model/physik.semantic-kinds.json'
const MATH_PROFILE_PATH = 'contracts/curriculum-package/v1/profiles/de-gymnasium-mathematik-v1.profile.json'
const MATH_LANDSCAPE_PATH = 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'
const CHEMISTRY_LANDSCAPE_PATH = 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_CHEMIE.de.json'
const LEDGER_SCHEMA_PATH = 'contracts/curriculum-package/v2/curriculum-semantic-kind-ledger.schema.json'
const LEGACY_SOURCE_MANIFEST_SCHEMA_PATH = 'contracts/goal-book/v1/goal-book-source-manifest.schema.json'
const SOURCE_MANIFEST_SCHEMA_PATH = 'contracts/goal-book/v1/goal-book-source-manifest-v2.schema.json'
const SOURCE_MANIFEST_PATH = 'app/scripts/config/goal-books/de-gym-physics-national-atlas.sources.json'
const CONFIG_PATH = 'app/scripts/config/goal-books/de-gym-physics-national-atlas.json'
const LEGACY_DURATION_POLICY_PATH = 'curricula/DE/Gymnasium/provenance/gymnasium-physics-duration-model-policy.json'
const DURATION_POLICY_PATH = 'curricula/DE/Gymnasium/provenance/gymnasium-physics-duration-model-policy-2026-11-16.json'
const SHARED_DURATION_POLICY_PATH = 'curricula/DE/Gymnasium/provenance/gymnasium-duration-model-policy.json'
const CURRICULUM_QUALITY_STATUS_PATH = 'docs/qa-ci/status/curriculum-quality-status.json'
const APPLICABILITY_OVERRIDE_REGISTRY_PATH =
  'curricula/DE/Gymnasium/provenance/canonical-goal-applicability-override-registry.json'
const COMPOSITION_VIEW_DIRECTORY = 'curricula/DE/Gymnasium/composition-views/physik'
const HE_DURATION_VIEW_SPECS = (['g8', 'g9'] as const).flatMap((duration) => [
  { path: `${COMPOSITION_VIEW_DIRECTORY}/de-he-gk-${duration}.view.json`, viewId: `de-he-gym-physics-gk-${duration}`, stage: 'CrossStage', courseProfile: 'GK', durationModel: duration.toUpperCase() },
  { path: `${COMPOSITION_VIEW_DIRECTORY}/de-he-lk-${duration}.view.json`, viewId: `de-he-gym-physics-lk-${duration}`, stage: 'CrossStage', courseProfile: 'LK', durationModel: duration.toUpperCase() },
  { path: `${COMPOSITION_VIEW_DIRECTORY}/de-he-seki-${duration}.view.json`, viewId: `de-he-gym-seki-physics-${duration}`, stage: 'SekI', courseProfile: undefined, durationModel: duration.toUpperCase() },
])
const HE_DURATION_VIEW_BY_PATH = new Map(HE_DURATION_VIEW_SPECS.map((spec) => [spec.path, spec]))
const HE_SEKI_UPPER_SUPPORT_LEAK_IDS = [
  '09029573-864f-40ca-bf8a-cee7bf6dcb73', '09f2cdbd-64e0-55d2-ada7-1190f4fd50df',
  '1b833656-cd16-5b21-973a-9810960dcfd2', '206fe51d-cc78-5422-b139-32cc97eb1c37',
  '330808f6-789a-583d-86df-e271a7683d8b', '38e0ff49-f132-44c8-b17a-73dada5344db',
  '481ffd56-d585-56fe-b525-ed423e30eed3', '73b309ed-1aab-5778-8494-d9b65f5a352b',
  'a0aaedcb-41f8-4891-af77-a69a76b8c10d', 'ad984bb6-e225-432a-952d-d83cda40b7f8',
  'c968d263-8be4-5cf9-b320-e95398fe648f', 'e3bce51c-cfeb-4706-b95e-a22b76e7dd73',
  'e4b38061-1f28-43ad-8371-a3e7c0e81856',
]
const NATIONAL_PHYSICS_VIEW_IDS = new Set([
  'de-de-gym-physics-gk',
  'de-de-gym-physics-lk',
  'de-de-gym-sekii-physics-gk',
  'de-de-gym-sekii-physics-lk',
])
const GRAVITATION_ROOT_GOAL_ID = '0ade0d10-8b32-5a95-a1a9-8ac64e2a8089'
const GRAVITATION_LK_ONLY_PROJECTION_ROOTS = [
  {
    goalId: '16caf92e-2800-57d1-946c-5b92ce848a96',
    kind: 'goalEntry',
  },
  {
    goalId: '89cadf81-143b-5f6b-82bd-29ba20d92a1b',
    kind: 'goalEntry',
  },
  {
    goalId: '423e21b9-0d0c-5709-899d-7ab738b55e36',
    kind: 'canonicalSubtree',
  },
] as const
const GRAVITATION_LK_ONLY_GOAL_IDS = [
  ...GRAVITATION_LK_ONLY_PROJECTION_ROOTS.map(({ goalId }) => goalId),
  '481ffd56-d585-56fe-b525-ed423e30eed3',
  '1b833656-cd16-5b21-973a-9810960dcfd2',
  'c968d263-8be4-5cf9-b320-e95398fe648f',
] as const
const GRAVITATION_COMPOSITION_JURISDICTIONS = [
  'bb', 'be', 'hb', 'he', 'hh', 'mv', 'ni', 'nw', 'rp', 'sh', 'sl', 'sn', 'st', 'th',
] as const
const EXPECTED_GRAVITATION_GK_VIEW_IDS = new Set([
  'de-de-gym-physics-gk',
  'de-de-gym-sekii-physics-gk',
  ...GRAVITATION_COMPOSITION_JURISDICTIONS.flatMap((jurisdiction) => [
    `de-${jurisdiction}-gym-physics-gk`,
    `de-${jurisdiction}-gym-sekii-physics-gk`,
  ]),
  ...HE_DURATION_VIEW_SPECS.filter(({ courseProfile }) => courseProfile === 'GK').map(({ viewId }) => viewId),
])
const EXPECTED_GRAVITATION_LK_VIEW_IDS = new Set([
  'de-de-gym-physics-lk',
  'de-de-gym-sekii-physics-lk',
  ...GRAVITATION_COMPOSITION_JURISDICTIONS.flatMap((jurisdiction) => [
    `de-${jurisdiction}-gym-physics-lk`,
    `de-${jurisdiction}-gym-sekii-physics-lk`,
  ]),
  ...HE_DURATION_VIEW_SPECS.filter(({ courseProfile }) => courseProfile === 'LK').map(({ viewId }) => viewId),
])
const REVIEWED_NEWTON_ATOMIC_GOAL_IDS = [
  '31a2ef52-114b-4d2c-a720-6ef5a390b6dc',
  '32b896b9-f2f1-4d4e-96ad-e869ac3d3759',
  'a94cfe1c-6f87-47ff-b4f3-31a58d4c6c20',
  '5f289cdc-fda1-4058-b44f-041ba1398e79',
  'ad984bb6-e225-432a-952d-d83cda40b7f8',
  'a0aaedcb-41f8-4891-af77-a69a76b8c10d',
  '00245a43-eb89-47d2-92d7-21799dbec9f3',
] as const
const MOTION_PREDICTION_TARGET = 'ec183d9d-9d14-534c-a106-b788f3c8844a'
const MOTION_LIMITS_TARGET = 'fb45c7a0-61e2-553b-aeac-5c815b1870b7'
const MOTION_ATLAS_TARGETS = [MOTION_PREDICTION_TARGET, MOTION_LIMITS_TARGET]
const MEAN_ACCELERATION_TARGET = '19872eeb-cfb0-5251-9a54-faaccb780fe1'
// The seven goals on sources, reasons and advice of 27 Dec 2026, reviewed twice independently.
const SOURCES_AND_ADVICE_GOAL_IDS = [
  '8bb594c3-7097-5b5a-b553-88997c4cd697',
  '5eeef42f-ba66-522c-90e8-e9e8cf4fcf8d',
  'd0903df8-8ab2-5ca5-9943-1e3f3e4a6da9',
  '055136c8-3e9b-53d1-96c6-dcc6f2f1eeab',
  'db3e27c7-6e8d-5fef-b6eb-e1d9ffe48b39',
  '9947ad49-7fbb-57c2-ac05-827f1aead7d8',
  '6af38300-627c-58da-bff3-880e5711eb5a',
]
// The nine goals of grade 10 of 27 Dec 2026 on induction and the generator, radiation and the climate,
// sources and presentations, each reviewed twice independently.
const GRADE_10_COURSE_GOAL_IDS = [
  '42328777-a024-5979-9c84-b2a378dd891e',
  '1e2cb879-2a35-56b7-8516-61a6a717bb77',
  '6b10982f-e86d-5151-a70f-ac1fb35f2449',
  'cde54e89-4550-5655-a37f-9204fe99b4b7',
  '8af5b369-c3fb-5526-8ae3-2cafcd83fad7',
  '5909b0a5-05f0-5cde-9424-496071ef117b',
  'a7c5eb34-251a-59ca-a44a-61eace2106da',
  '71f5f98a-5616-58e0-9fa7-762befedf8ea',
  '8b6948c6-f5d4-5db8-b669-b564f258efd3',
]
const SEMANTIC_RECHECK_ATOMIC_GOAL_IDS = new Set([
  // National course goals of the eight blocks of 24 Dec 2026, reviewed twice independently.
  '185bba34-05b8-5159-b26a-0f7fefe36c1e',
  'f76f047b-afb1-579e-8701-4a58a498ca65',
  'b1cd5ae5-035f-5ce6-8b85-1ac9755b3b8c',
  'e5843313-d5b4-590c-95c0-e770c7d8ad67',
  'e8a2f235-3702-573a-a305-d13231acc501',
  '73d52175-f28e-5046-8193-9212da8d0ce9',
  'de332859-9dbb-5f0f-87ec-f9e1dc174332',
  ...SOURCES_AND_ADVICE_GOAL_IDS,
  ...GRADE_10_COURSE_GOAL_IDS,
  MEAN_ACCELERATION_TARGET,
  ...MOTION_ATLAS_TARGETS, // E.1: reviewed prediction and limiting-line skills.
  '6ba20688-8cbf-5db1-bda8-346893798d2f', // W1: individually reviewed force balance.
  '77b44d13-4368-5950-a943-decb377c7302', // W1: individually reviewed graphical weight resolution.
  // E.2 energy: the five independent current-input semantic reviews.
  '2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b',
  '6affc2ea-ecd2-4fcd-8877-3ffa15b0425b',
  '839ecc8f-3a60-418b-bc92-64bfeef33824',
  'e359f8bb-6106-44aa-9edf-694528d2d2a9',
  '78cf6eff-b3bc-5444-9ef8-5d39dae8d17d',
  // E.1: exact nine unanimously current-core reviewed curricular atoms.
  'ce431132-dfc4-42c2-aff6-bd72035190f8',
  '1e459a1b-4159-5049-84eb-9928129c1610',
  'e4b38061-1f28-43ad-8371-a3e7c0e81856',
  '262f807a-30d0-503e-986f-856cbd048e8e',
  '09029573-864f-40ca-bf8a-cee7bf6dcb73',
  'd9a6ea85-f7e8-5cbd-afe9-62596e22040d',
  'd6dc0e02-831d-4894-a61a-852bcc74f147',
  '89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2',
  '0fee53f2-1c02-5b12-9b6c-aa9fa462d921',
  // Individually reviewed current B043/B046 descriptions and B034 split competencies.
  '2825b528-00ee-52d0-870e-686890cb1195',
  '333ca92b-a92c-46a9-86be-dea8ddbd43e0',
  '50877233-7abf-54df-b347-6d3224678fc9',
  '5492f0e0-cbae-574e-a853-182616205ed3',
  '6f896466-e0ec-5f8d-82ad-2890433c82ba',
  '76bcbdcb-3003-5e6a-952e-aa36eb8f97ee',
  '7d78da7f-6af5-440a-9d6b-6cab4bee8dd2',
  '7e719cc2-0866-5267-a252-e7e7ac0d03f1',
  'af50bb9a-fd7b-50f5-9698-48c4efe99032',
  'bb5c5eab-2fc1-5336-b8cf-14d147695487',
  '922f32ba-f214-5a82-be5c-1111aca51d4a',
  'f505f039-3f07-5afe-88b8-f02532e9c2f0',
  '7d4d6a39-0c78-5fb0-b7bf-182ed00972f7',
  'c2af45aa-e3fc-5119-9159-c5a260b4135a',
  'e1b21fe9-ab6f-58c4-a0b6-9895061fbabb',
  '69280706-5af6-5788-85b7-93287c2ffe74',
  '68034218-8f3e-5f7f-ae4e-ed057dd4e44e',
  '37b33812-d428-5953-852e-57a53a4347fe',
  '7fe3022f-fad0-5f41-af1c-d55ff214ebc6',
  // B035: individually re-reviewed existing descriptions and the two separate well competencies.
  'bacae732-2016-5a83-bc61-d0f94ed5a0e4',
  'badb0ef3-233d-560e-bc2a-9df99f09fe7d',
  'd05a146f-7fcd-56ae-b9b9-b54203328579', // Discrete energies; no interval integration claim.
  'f2538793-8b0a-5c3b-b216-5d329a4e87bd', // Normalized interval probability; no energy calculation claim.
  // B053: substantive model-function recheck in model-wording-informed-layer-a-alignment-20260913-v1.receipt.json.
  'e5bc2227-d900-585f-8ac0-9d3f1cb40e27',
  // Feedback of 13 November 2026: targeted recheck after the umlaut correction of title and description,
  // quality/release-model/physics-feedback-spelling-semantic-review-2026-11-13.md.
  '727d0946-7019-50ed-8fc6-85db12508733',
])
const STRUCTURAL_SPLIT_ATOMIC_GOAL_IDS = new Set([
  'b77a7e93-22f9-5722-a4cc-f18a149ab030', // Independent arrow-reading competence from the accepted A2 cut.
  '53afbda1-5776-502b-8867-471975d7b766',
  'ecbaa101-cb10-5da3-9368-ae40ff587d74',
  '059c1adc-e4d2-5222-a923-15abc417d59f',
  '2a6ad2c6-3e1b-57a9-82a1-e6620a532f5c',
  '41d35667-0296-5f84-bc12-202ffc440be0',
  '33e3417c-e062-5f4a-8df9-3195dca50089',
  '3c8e5510-a12d-5770-8a01-e5fe741b259c',
  '51de4fd9-6827-5b3d-b2ca-5e27ba961a7f',
  '67ffd0f0-a5ab-518f-8c45-4c0e7eb18390',
  'af0e2efb-f634-5f2d-abea-b2e1a67a2894',
  'b57427c9-1af5-5daa-8c65-b84a4cc20785',
  'b60f63b6-e70b-5557-9f54-86d42fa80325',
  'b92827a7-5d62-5fdb-a6f5-ac44461f4a7b',
  'c2d6bdf1-8077-50fb-a8b5-2f0b7e3493f0',
  'f0046ae8-cbfc-526b-8414-04e3595b6075',
  'f827b00f-af7f-52de-84aa-2a2bbaa035bd',
  'f92b5b8a-327f-50d2-8313-6a142399ebf0',
  'f7f2c254-1663-5861-bed7-a32c00495b19',
  'da0837c7-95a7-5a6a-81db-f33cb7f42d85',
  '7ca44ba0-b77e-52bf-8562-f67b44767172',
  '69f8f59c-b0c3-5b0b-82db-834a0e655736',
  'dc7dd287-6eac-574d-818d-65cfb23a2d94',
  '28237994-9c24-5a06-82fe-be1f494768ba',
  '80dd0a2b-1422-5b00-89ff-ec4d0faa047e',
  '5ddba212-9e0a-5dd4-8274-239ec51ab6a8',
  'c156d2fb-0fe9-5f13-8baa-3e74d7da151e',
  '66256e22-44a3-5939-8862-821e29d6711d',
  'af7855a3-6aea-5e05-8505-248bc9a8c219',
  '4a42cddd-7827-5204-87e5-8d9eac7792f1',
  '27b90ce9-b650-5232-85fb-ce2cb69d59a3',
  'f74c691b-0b76-54e0-8fd6-a22211994e0a',
  '25d91cc0-d84c-5522-86b5-fdff73264f08',
  '861ba00a-e89c-5b3d-8c76-8ff0bcb0f1cd',
  '1593d95c-2aac-504c-8527-37cb61877da9',
  '16b94a12-ecc5-5b5c-85b6-87b4290bebf8',
  '9f85de48-1b3f-5afb-8a34-ce94cf7a1b49',
  'ce037050-f94c-5828-883a-76385c84d1f7',
  '5c5d6698-c056-5850-8ecd-6dd87fb44549',
  'f9c025ce-4327-5de7-8288-a3358e14a576',
  '89124b92-5769-5e13-8a5d-78497936260f',
  '2014791b-af68-58d0-838b-fc9701202096',
  '1b7e800a-1c0d-5faa-886b-7ef2f3b8348c',
  '09995ab9-86aa-5b02-8a58-62b16a37831d',
  'd024aa45-5dbb-51f7-87a6-9ba939858696',
  'e06dd9c7-8c36-5ca4-880b-57b02d837085',
  '0b8a4215-e6ed-56c8-88c3-b3a2a99723c7',
  'bebc3738-0be6-52cf-83db-f8b948f7cf7b',
  '5e9cd796-3887-5457-8a1f-26863ca7eb28',
  '9851bd02-ca48-5ce4-8e9f-9ec4af1c43b8',
  '23335a89-f8e6-5c22-8705-d71193aeac96',
  '6e1cd027-040b-51d9-8764-3cf3daddb5ec',
  '44766569-6379-5fbc-8976-cd3fc2fd6ec4',
  '206a7d3d-9b11-56be-89ff-73898445c4f5',
  '44f0eefa-2d93-5954-879f-f6c49e5cebc7',
  'f3dbcafa-1849-5ee1-8807-81e8d7fed73d',
  'c53b3f0c-b4fe-5509-8803-a36c2883e5d6',
  'bf8517a9-142b-5789-826a-767f3b277998',
])
const STRUCTURAL_SPLIT_CLUSTER_GOAL_IDS = new Set([
  // B034 keeps the old combined IDs as navigation clusters, not mastery atoms.
  '49872cc0-401f-5464-9235-4763df4db5cf',
  '7df923a0-6470-595e-8cea-53126fad9506',
  'd36727cc-ce42-51a3-9425-41afb0b9acdd',
  'ea17b0af-3d53-5a10-acda-7fd9348537ce',
  'ad021f2e-6b94-5e6e-a264-3d1110094b87', // B035: groups exactly the energy and interval children.
  '3e33813d-db75-4571-8345-3845b02b956d',
  '1fede37b-6554-5dd3-93d9-08ed1fd09c91',
  '10bb8262-fb0f-40cf-94ef-408420ec7cf2',
  '201d353a-dfe7-521b-b0f6-eccb4d42945b',
  '7c996528-5fae-5353-b8fb-d59382e225c6',
  'cca06d84-28fe-4b80-9bcd-968dda026e0e',
  'd27c8860-12a4-4d7d-9849-ccd8b7caca48',
  'e41356c1-968b-435a-af25-b663f080ae5a',
  '75bdf5ca-cda4-4658-9ec7-84c77b3759db',
  '32111497-d5ca-453e-906d-d352f885b126',
  '59d1145e-ac54-5917-880a-21b4b80526d3',
  '1911920e-b099-4310-82f2-b47f51a78b33',
  'ec5cac7b-ad31-590c-8ab0-5b3ef24d2bca',
  '50431e92-eec9-54d6-b437-ea7a51b6f474',
  'f6f646db-3544-49ed-8f55-67bc684e80ce',
  'cb0426b0-a973-5660-b6fe-79407934730f',
  'e07f36de-2819-59f8-a707-fa25b4633ed3',
  'a7bec355-48c5-5107-bfab-d6956f9c9205',
  '7c8f1e34-d81a-51a2-8aa0-a6ee8e1b03a4',
  '4ea39b40-1563-58ab-8d54-5fc20efa5365',
  '2bc068de-5d2b-5f94-bd51-755982befb6f',
  '94a3a80e-f1de-51a2-b834-1e3431c5d3ca',
  '0a172021-dfd9-5926-b92c-c01a9dfe9aa8',
  '61e84097-57b9-5434-9909-8ed8368a7823',
  'f203a552-fcf0-560c-baa2-47d4eb2379c8',
])
const POST_SPLIT_PRACTICE_ASSESSMENT_GOAL_IDS = new Set([
  'd8fc6295-d0db-59e5-bd90-080bbc508c3a', // Individual and total momenta (Hamburg and Thuringia).
  'b50e9903-58b3-520d-96bf-d5bc1fe51ebf', // Mean resultant force (Baden-Württemberg).
  '4ea1b93f-2dba-59ac-87ab-29af6c55cc37',
  // B034: actual individually counter-reviewed tasks for the separated competencies.
  '51af53cb-8866-52cd-b2ca-af8bd8a836e0',
  '4dbe6eb9-4d77-58a9-a15c-f0b8bb110a65',
  '5902ebe8-2025-5a7c-b95d-13057398d6e6',
  '6da29199-f086-512c-89f2-1b5ca865eef9',
  '6c87a996-9166-5c6e-8cda-01d40720f9c8',
  '74a32716-2b46-5d96-8b57-3f6edb90e088',
  '144007cb-e2bc-5c82-bf9d-dda705b15257',
  'b585ff81-6332-5d11-ae63-ee6a9928c00d', // B035: actual energy calculation, not interval integration.
  '6d25344c-35d7-5853-925d-2bccbaf50630', // B039: both independent rotation targets assessed.
  '7f83e25c-38f7-5ac2-8f9c-ec54eeef1026', // B039: E-phase terminal route retains both targets.
  '879491c0-7153-570b-91f4-c61d9fe8a143', // B039: rotation assessment covers the separated mean-torque atom.
  '3631c8f7-ff48-57ff-b7ee-8397ff1d166a',
  'ef2bb474-89e1-5deb-81c4-c6b05d174bbd',
  '44ada28b-8635-5481-8d09-2d91686d352b',
  '899481ae-2917-5fb0-805e-29e7c3c051be',
  '1a0dd12c-f30f-5e62-860b-93e393db9ce8',
  '0b8aff9a-6c77-51b9-82d4-725a21f32a90',
  'd8bad724-03ea-510a-8415-928332ed4979',
  '5353aabf-68c9-5788-8c25-8ed7e3ea42f3',
  '9fe4f83e-2065-53f5-8a35-ef4a3b76c17b',
  '924e1187-a067-5eb6-8d8d-85525ee6c837',
  '119cb138-b0c4-559d-8f1a-a4ae42db0656',
  '1ee79cae-a7da-53cb-86ff-872e8403f033',
  '5a530302-1303-517f-82cc-9cd457b792a8',
  '5f3bbce4-b0b9-5997-8c41-f58b2a8a8fa6',
  'def74475-7126-5e55-8517-498951118f26',
  '77257ded-ccf0-521f-8a8c-38c8f85fd3ca',
  '11c964ff-be82-5d02-8cd7-ccb41cda8f4f',
  '77b23e86-c39f-589e-8460-b28883baea51',
  '68061652-d617-5e51-8d2a-1c686c3c49df',
  'dfd2628f-b44e-51b3-86e8-99158861be8c',
  'b8c3dfb7-9286-52ac-8b0f-ad0a0ce941ed',
  'a77e53d5-246d-52df-86a2-d14f7a08fb77',
  'e1794352-ceee-5c27-8be4-224592ddbb89',
  'b637582c-a618-5698-817a-8d7bd1fa05f6',
  'b7e366e2-8323-5171-83a1-1f536c2062d8',
  'b1808b4c-5e02-5e1f-831f-47ee126e00ee',
  'ac6c578c-401b-5e4b-801a-6dff8fe8b93a',
  '198bfc8c-25f7-5a02-8618-47650ce36d14',
  '1abfd5ef-1f42-5b71-8c9a-80c0a6b0322e',
  'dbe230d5-31e1-5fca-8e11-2226821952ff',
  '93cdaa49-88e8-5e26-8506-656366d9ce3c',
  '8ff2a728-fba3-538e-83e9-69bdd8e1369e',
  '367b17f8-972a-5f3e-8915-8cfe743132a3',
  '654ec964-d982-593d-8c26-407a381675a6',
  '88f27aab-8724-5a4d-8543-e49ebcb54b8e',
  '8f62ab5e-20fc-562f-8121-63c082313e6e',
  '0cf2a5b0-8660-578d-8316-2b8a50fbdff7',
  'ca13e9cd-6377-540e-88c8-0308cddc8a7e',
  'a3c513d0-8fb9-5bd5-88cc-041527ff097d',
  'de7528cc-8c5d-5cd6-8d08-f8ce7457e666',
  'eb5e147f-a67c-542e-858b-533a00af7af2',
  '0b090935-1e43-581b-84ec-078741f8969e',
  '7cb0e5a0-c4ef-5e24-82b6-d8f85ffded8d',
  '2c195204-2e21-5369-8782-7bf4fc41bf9f',
  '44985d9f-7b49-52e4-86ec-eddc7b70429f',
  '35dd0a33-e5d5-53b9-8438-3d339173db1b',
  '00e2ddfe-18c1-57a4-86ad-ee467a1a3d61',
  '3f477f0d-4f79-5eed-8671-fb2667d60910',
  '0acb10a3-c5e2-5a76-8907-3dfe1b57e767',
  'bb7c5191-3c35-5ba6-85e0-795c7a049744',
  'd304cfd0-f87c-51f7-8dee-f5f405da4b3d',
  'e1d3c599-6964-5094-83ee-7fb1ecd161ce',
  '840a82e3-44aa-5d0f-8b6f-8a067d057d14',
  '7072dfbc-f684-5d4e-8c9a-ee74f7ebeeba',
  'd15764ce-ebea-5178-84ea-9351dd808b8c',
  '449d9732-a869-5126-8879-564da5c3d263',
  '4996346f-ab5d-4d09-9b9e-b9e559af153d',
  'bbe9a270-9b17-519f-8cd7-92c816ac4e29',
  '6c9d0ef3-c82f-534f-8024-6b0efcb88276',
])
const PHYSICS_MOTIVATION_GOAL_ID = '5c44b9ba-9b05-4774-95d5-073230d3fc4f'
const BAVARIA_PH10_1_GOAL_IDS = [
  '0f6b798b-594e-5480-8c5f-95e2486a4d85',
  '106417ed-80db-5490-a1ee-bb4160d3f2b4',
  'eb30189c-27c6-510b-b235-6543afa18b90',
  'a522c8c0-f3a4-5568-acae-3010ed9feb87',
  '1a037489-3c95-540b-8cae-0acd360358ee',
  'fdcd5faf-f9bf-4fa9-87f4-4e22d8d3387c',
  'af1094c1-511a-5aae-9e0a-3e9196a82d9a',
] as const
const BAVARIA_MOTOR_TRANSFORMER_ASSESSMENT_ID = '11c964ff-be82-5d02-8cd7-ccb41cda8f4f'
const GENERIC_SEKI_ASSESSMENT_ID = '3631c8f7-ff48-57ff-b7ee-8397ff1d166a'
const WITHDRAWN_ROUTE_ASSESSMENT_IDS = new Set([
  '8ff2a728-fba3-538e-83e9-69bdd8e1369e',
  '367b17f8-972a-5f3e-8915-8cfe743132a3',
  '44985d9f-7b49-52e4-86ec-eddc7b70429f',
])

const CQR104_ROUTE_ASSESSMENT_EVIDENCE = new Map<string, Map<string, string[]>>([
  ['924e1187-a067-5eb6-8d8d-85525ee6c837', new Map([
    ['baa2bf3c-798a-5ec3-a667-031bf062d96c', ['Kupfer, Aluminium, Glas und Kunststoff', 'Leiter und Nichtleiter']],
    ['66256e22-44a3-5939-8862-821e29d6711d', ['mindestens fünf U-I-Wertepaare', 'zeichnen und interpretieren Sie die Kennlinie']],
    ['af7855a3-6aea-5e05-8505-248bc9a8c219', ['Material, Leiterlänge und Querschnitt']],
    ['8f833b36-4126-52db-b210-79fb0023c7d9', ['Zwei gleiche Widerstände liegen zunächst in Reihe', 'parallele Zweige', 'Grenzfall']],
  ])],
  ['119cb138-b0c4-559d-8f1a-a4ae42db0656', new Map([
    ['dc7dd287-6eac-574d-818d-65cfb23a2d94', ['Richtung, in die sich Elektronen verschieben', 'keine elektrische Ladung erzeugt oder vernichtet', 'was bei einer leitenden Verbindung zwischen den entgegengesetzt geladenen Teilen geschieht']],
    ['80dd0a2b-1422-5b00-89ff-ec4d0faa047e', ['zwei voneinander isolierte Leiter mit getrennten entgegengesetzten Ladungen', 'für Stellung 2 die Ladungsvorzeichen beider Platten']],
  ])],
  ['1ee79cae-a7da-53cb-86ff-872e8403f033', new Map([
    ['f778a659-1467-4aa7-97b2-bed78c530634', ['Nordpol gegenüber einem Nordpol', 'Modell der Elementarmagnete']],
    ['a5f652cc-e091-4c90-bec2-c357ae54fcf1', ['Licht-, Wärme-, magnetischen und chemischen Wirkung', 'was nach dem Ausschalten']],
  ])],
  ['5a530302-1303-517f-82cc-9cd457b792a8', new Map([
    ['66256e22-44a3-5939-8862-821e29d6711d', ['mindestens fünf U-I-Wertepaare', 'zeichnen und interpretieren Sie die Kennlinie']],
    ['8f833b36-4126-52db-b210-79fb0023c7d9', ['hinzugefügt, entfernt oder stark vergrößert', 'Grenzfall eines nahezu offenen Zweigs']],
  ])],
  ['5f3bbce4-b0b9-5997-8c41-f58b2a8a8fa6', new Map([
    ['8a84de16-2fde-58ec-827a-f803e2ce8564', ['2,5 A = 1,5 A + I_L', 'an keinem Knoten Ladung ansammelt']],
    ['267170bd-f880-56a7-9719-ffb9751872c5', ['+12 V − 2 V − U_F = 0', 'Energie pro Ladung']],
  ])],
  ['68061652-d617-5e51-8d2a-1c686c3c49df', new Map([
    ['2eecd0e2-a7ca-4568-9b12-3d47706c65fb', ['mit Impulserhaltung die Geschwindigkeit', 'kinetischen Energien vor und nach dem Stoß']],
    ['e790de73-f8e5-4027-bc05-9f12a0e8c9cb', ['Bestimmen Sie den Kraftstoß', 'Impulsänderung']],
    ['32b896b9-f2f1-4d4e-96ad-e869ac3d3759', ['Newtons erstem Axiom', 'keine resultierende Kraft nötig']],
  ])],
  ['dfd2628f-b44e-51b3-86e8-99158861be8c', new Map([
    ['4a2bf015-052b-4af0-aed7-324259fa1a8a', ['Reaktionsweg', 'Anhalteweg', 'Sicherheitsabstand']],
  ])],
  ['b8c3dfb7-9286-52ac-8b0f-ad0a0ce941ed', new Map([
    ['b3f3f4f7-b5cc-40e1-b57a-3d93649baa61', ['Kennzeichnen Sie Quarks und Leptonen', 'Quarkzusammensetzung']],
    ['a12fddce-0215-58d9-bd91-21be8a960d25', ['separat gemessene Aktivität der Mutterkerne', 'Aktivität bereits entstandener Tochterkerne', 'Zerfallsfolge']],
  ])],
  ['a77e53d5-246d-52df-86a2-d14f7a08fb77', new Map([
    ['50877233-7abf-54df-b347-6d3224678fc9', ['für Spaltung und Fusion', 'Ausgangskerne', 'typische Produkte', 'Kettenreaktion']],
    ['7d78da7f-6af5-440a-9d6b-6cab4bee8dd2', ['Herkunft der frei werdenden Energie qualitativ']],
    ['7e719cc2-0866-5267-a252-e7e7ac0d03f1', ['physikalische Bewertungskriterien', 'Kennzeichnen Sie mindestens zwei Unsicherheiten']],
  ])],
  ['e1794352-ceee-5c27-8be4-224592ddbb89', new Map([
    ['37b33812-d428-5953-852e-57a53a4347fe', ['absoluten Temperaturen', 'mittlere kinetische Energie', 'Teilchenebene']],
  ])],
  ['b637582c-a618-5698-817a-8d7bd1fa05f6', new Map([
    ['0da13365-02c2-44f1-8a81-d524ca0ac3ae', ['gemeinsame Geschwindigkeit aus der Impulserhaltung', 'kinetischen Energien vor und nach dem Stoß', 'Umwandlungsformen']],
  ])],
  ['b7e366e2-8323-5171-83a1-1f536c2062d8', new Map([
    ['12260012-cf04-5409-b57d-f5b3a46d9126', ['0, 1,8, 3,0, 3,8, 4,3 und 4,5 m/s', 'Gewichtskraft, Luftwiderstand und resultierende Kraft', 'Grenzgeschwindigkeit']],
  ])],
  ['b1808b4c-5e02-5e1f-831f-47ee126e00ee', new Map([
    ['accb1d9e-cd48-5983-bcef-9b9bca4a9114', ['Zentripetalbeschleunigung und Zentripetalkraft', 'größte im Modell sichere Geschwindigkeit']],
  ])],
  ['ac6c578c-401b-5e4b-801a-6dff8fe8b93a', new Map([
    ['eb0ffdea-c12d-56df-b7e8-c0297d2f8aff', ['Gravitationsgesetz', 'örtliche Feldstärke', 'Masse und Gewichtskraft']],
    ['05af2893-0201-4d7f-985b-272d7b88e26e', ['Federkonstante', 'harmonischen Schwingung', 'Vergleichen Sie beide Kraftgesetze ausdrücklich']],
  ])],
  ['198bfc8c-25f7-5a02-8618-47650ce36d14', new Map([
    ['2088ccf0-48f4-51d4-be5f-67affd0fb099', ['irreversiblen beziehungsweise näherungsweise reversiblen Vorgang', 'Nutzbarkeit der Energie']],
    ['f322c268-dc16-5d50-82dd-209834f20208', ['Klimawirkung der Entscheidung', 'Modellunsicherheiten', 'bedingtes Urteil']],
  ])],
  ['1abfd5ef-1f42-5b71-8c9a-80c0a6b0322e', new Map([
    ['df010b2b-b182-5f7e-bbe4-49b72e48c27a', [
      'Bandmodelle A–C', 'erreichbare unbesetzte Energiezustände', 'Bandlücke',
      'n-Dotierung', 'p-Dotierung', 'vollständige Ladungsbilanz',
      'bloßer Erwärmung eines undotierten Halbleiters',
    ]],
  ])],
  ['dbe230d5-31e1-5fca-8e11-2226821952ff', new Map([
    ['fdcd5faf-f9bf-4fa9-87f4-4e22d8d3387c', ['Induktionsladegerät', 'zeitlich veränderliches Magnetfeld', 'Strom im geschlossenen Sekundärkreis', 'Ladeelektronik', 'nutzbaren beziehungsweise im Akku gespeicherten Energie']],
    ['106417ed-80db-5490-a1ee-bb4160d3f2b4', ['langer gerader Leiter', 'lange Luftspule', 'Bestimmen Sie mit']],
  ])],
  ['93cdaa49-88e8-5e26-8506-656366d9ce3c', new Map([
    ['904670af-8e4c-543e-bc9b-e6248d87a10d', ['passenden Übergang', 'Emissionsspektrum', 'Absorptionsvorgang']],
    ['a359c859-eee0-40ef-a9d1-88db2e6c55b2', ['Einzelphotonen-Doppelspalt', 'Elektronen zeigen', 'Wellen- und Teilchenaspekte']],
    ['d2860d7f-32ff-5d74-b2f8-b7bfc8d75aec', ['Energie in Joule, Frequenz, Wellenlänge und Impuls', 'E = hf', 'p = h/λ']],
  ])],
  ['8ff2a728-fba3-538e-83e9-69bdd8e1369e', new Map([
    ['1730c01d-8c85-57df-b031-c11e2a0511b1', ['Arbeit, die das elektrische Feld', 'U = W/q', 'U = E·d']],
    ['bbee4c52-4e95-5529-990f-706aa99316a3', ['Bestimmen Sie die Stromstärke', 'Coulomb pro Sekunde']],
  ])],
  ['367b17f8-972a-5f3e-8915-8cfe743132a3', new Map([
    ['d67502e3-5e0a-595b-a24b-65b1c40de36e', ['Ablauf von Kalibrierung, Koordinatenwahl und punktweiser Markierung', 't-s-Diagramm', 'mittleren Geschwindigkeiten']],
    ['72effc66-87f4-5f5e-8d36-1547677365fb', ['zufällige beziehungsweise systematische Abweichung', 'Gegenmaßnahme']],
  ])],
  ['654ec964-d982-593d-8c26-407a381675a6', new Map([
    ['58fc7852-722c-5a67-be6a-bfd1be0b527e', ['Bedingungen für Totalreflexion', 'optisch dünnerer Mantel', 'Grenzwinkel']],
  ])],
  ['88f27aab-8724-5a4d-8543-e49ebcb54b8e', new Map([
    ['7d4d6a39-0c78-5fb0-b7bf-182ed00972f7', [
      'Steuer- und Lastpfad', 'dünne Basis', 'Demonstrationsdaten sind vorgegeben',
      'bescheinigt keinen selbst hergestellten Aufbau', 'elektronische Schaltwirkung',
      'beim Tausch dieser Sensorwirkung',
    ]],
  ])],
  ['8f62ab5e-20fc-562f-8121-63c082313e6e', new Map([
    ['41d35667-0296-5f84-bc12-202ffc440be0', ['Zeichnen Sie beide Kräfte', 'Konstruieren Sie die Resultierende', 'Betrag und Richtung']],
  ])],
  ['0cf2a5b0-8660-578d-8316-2b8a50fbdff7', new Map([
    ['7eeff2de-6015-49a6-a96e-a488d886dc9f', ['Materialwagen mit Rettungsausrüstung', 'kinetische Energie', 'Abhängigkeit von Masse und Geschwindigkeit']],
    ['6affc2ea-ecd2-4fcd-8877-3ffa15b0425b', ['potenziellen Energie', 'Bezugshöhe']],
    ['327302e3-5b36-46f8-9c16-73f24583b0eb', ['Zugkraft und den Zugweg', 'warum die kleinere Kraft keine Arbeit einspart']],
  ])],
  ['ca13e9cd-6377-540e-88c8-0308cddc8a7e', new Map([
    ['50877233-7abf-54df-b347-6d3224678fc9', ['Kernspaltung beziehungsweise Kernfusion', 'Kernkraftwerk', 'Inneren eines Sterns']],
  ])],
  ['a3c513d0-8fb9-5bd5-88cc-041527ff097d', new Map([
    ['28237994-9c24-5a06-82fe-be1f494768ba', ['Amperemeter in Reihe und Voltmeter parallel', 'messen Sie Stromstärke und Spannung']],
    ['f1a078ae-6262-4444-a4bc-a5ab275621cf', ['Amperemeter wurde versehentlich parallel geschaltet', 'fachgerechte Korrektur']],
  ])],
  ['de7528cc-8c5d-5cd6-8d08-f8ce7457e666', new Map([
    ['4a42cddd-7827-5204-87e5-8d9eac7792f1', ['Gleich- und Wechselspannung', 'Funktion des Ladegeräts']],
    ['27b90ce9-b650-5232-85fb-ce2cb69d59a3', ['Angaben V, W und Ah']],
    ['267170bd-f880-56a7-9719-ffb9751872c5', ['beiden Maschen', 'vorzeichenrichtige Spannungsbilanz', 'Energie pro Ladung']],
    ['8a84de16-2fde-58ec-827a-f803e2ce8564', ['Verzweigungsknoten', 'Lüfterstrom', 'Knotenregel mit Ladungserhaltung']],
  ])],
  ['eb5e147f-a67c-542e-858b-533a00af7af2', new Map([
    ['5ddba212-9e0a-5dd4-8274-239ec51ab6a8', ['Isolierung, Schutzleiter, Sicherung und Fehlerstrom-Schutzeinrichtung']],
    ['c156d2fb-0fe9-5f13-8baa-3e74d7da151e', ['Gewitterorte', 'Seitenblitz, Schrittspannung']],
  ])],
  ['0b090935-1e43-581b-84ec-078741f8969e', new Map([
    ['fbe0faae-7fba-482b-888e-341f926770f3', ['Wärmeleitung, Konvektion und Wärmestrahlung', 'Stofftransport beziehungsweise elektromagnetischer Übertragung']],
    ['eeba6bf8-a2b9-4d7d-a1d6-67286c923cef', ['Kammer als System', 'gespeicherte innere Energie und mechanische Arbeit', 'qualitative Energiebilanz']],
    ['5a3716dd-ec67-5c48-ba3d-1a29f05ba2ce', ['natürlichen Treibhauseffekt', 'anthropogenen Anteil', 'Treibhausgaskonzentration']],
  ])],
  ['7cb0e5a0-c4ef-5e24-82b6-d8f85ffded8d', new Map([
    ['30a936ec-e427-57fe-bf3e-4abd64b1f0c1', ['Kette von Energieträger beziehungsweise Primärenergie', 'Übertragung und Nutzung', 'Energieabgaben an die Umgebung']],
    ['5be98160-5189-58aa-8183-1df1c400cc8c', ['10–18 ct/kWh', '13–24 ct/kWh', 'abgewogenes Urteil', 'Klimawirkungen']],
  ])],
  ['2c195204-2e21-5369-8782-7bf4fc41bf9f', new Map([
    // The exhibit asks for both explanations without disclosing the expected colour on the disc.
    ['a4681378-ade4-4f20-bf77-fb020469510f', [
      'Warum liegen die Farben auf dem Schirm nebeneinander?', 'drei gleich großen Kreissektoren',
      'wenn sich die Farben zu schnell zum einzelnen Erkennen abwechseln?', 'Erkläre den Unterschied zum Prisma.',
      'Vergleiche die Helligkeit mit der bei drei gleichzeitig eingeschalteten Scheinwerfern',
    ]],
    ['cdab9fd1-5054-4a7e-8c9a-4474062ddd23', [
      'Welche Farbe siehst du bei Rot und Grün zusammen, welche bei Rot und Blau?',
      'Was kommt durch Cyan und Magenta, was durch Magenta und Gelb?',
      'Erkläre den Unterschied zwischen der additiven und der subtraktiven Mischung an deinen Beispielen.',
    ]],
    ['9a9e2085-5ab6-534f-b622-83774d51f36b', [
      'von der Seite einen hellen, breiten Lichtkegel', 'Er erwärmt sich im Licht messbar stärker als im Schatten.',
      'bei einem dunkleren Schirm werde das fehlende Licht immer vollständig aufgenommen',
      'Was spricht jeweils für Streuung oder Absorption?', 'Können beide Vorgänge im selben Material auftreten?',
      'Wie könntest du das prüfen?',
    ]],
  ])],
  ['44985d9f-7b49-52e4-86ec-eddc7b70429f', new Map([
    ['6a4c6042-052b-502b-a39a-0ed8941247ac', ['Wasser-Luft-Grenze', 'Brechung sowie optische Hebung']],
    ['078ce4d2-3193-4cd0-ae59-4fb8ab16e9e5', ['mit Hauptstrahlen das reelle Bild', 'Zerstreuungswirkung der Konkavlinse']],
    ['e5bc2227-d900-585f-8ac0-9d3f1cb40e27', ['welche Fragen das Strahlenmodell', 'welche Annahmen es idealisiert', 'Teilchenmodell aus einem anderen Physikbereich']],
  ])],
  ['35dd0a33-e5d5-53b9-8438-3d339173db1b', new Map([
    ['1ab5f599-0927-579d-94cc-feecdf3b5603', ['Pfeilspitze und Pfeilfuß', 'geradlinigen Lichtweg', 'kleineres Loch Helligkeit und Schärfe']],
    ['90e1e6cf-4092-41d6-81f7-5206f9d68f84', ['Hornhaut, Linse und Netzhaut', 'Kurz- und Weitsichtigkeit', 'Zerstreuungs- beziehungsweise Sammellinse']],
  ])],
  ['00e2ddfe-18c1-57a4-86ad-ee467a1a3d61', new Map([
    ['c1006f55-0406-48cc-92d4-0d8345897cf4', ['Lautsprecher als Schallquelle', 'Mikrofon und Ohr als Empfänger']],
    ['10aad90e-a1db-42b6-8d1e-1d856e14b47d', ['Ton beziehungsweise Geräusch', 'Tonhöhe und Lautstärke', 'Frequenz und Amplitude']],
    ['a24c41ce-68c5-56a7-8235-ef9a7dba7042', ['drei Schallgeschwindigkeiten', 'elastischer Kopplung und Trägheit', 'Aggregatzustand allein']],
    ['2a6ad2c6-3e1b-57a9-82a1-e6620a532f5c', ['Weg des Schalls durch Außenohr, Mittelohr und Innenohr', 'Umwandlung der mechanischen Anregung in Nervensignale']],
    ['da0837c7-95a7-5a6a-81db-f33cb7f42d85', ['94 dB über 60 min', 'zwei konkrete Schutzmaßnahmen']],
  ])],
  ['3f477f0d-4f79-5eed-8671-fb2667d60910', new Map([
    ['6367d45e-919e-4c19-bcd9-7770a2d51139', ['Objektiv, Okular, optische Achse', 'reelle umgekehrte Zwischenbild', 'Grenzen des vereinfachten Strahlenmodells']],
  ])],
  ['0acb10a3-c5e2-5a76-8907-3dfe1b57e767', new Map([
    ['e62e48bc-2387-4b2b-8d6f-7a06c8e7580e', ['freie Saitenlänge', 'Lautstärke', 'unterschiedlich geformte periodische Signale', 'Resonanzkörper']],
  ])],
  ['bb7c5191-3c35-5ba6-85e0-795c7a049744', new Map([
    ['cc9eea77-2a7f-4f35-ac22-6c230c0d6fa5', ['Displayfarben mit additiver Farbmischung', 'Cyan- und Gelbtinte', 'subtraktive Farbmischung']],
    ['1c8dd14c-0fbf-44a5-85a3-25c8e3bd0075', ['Farbeindrücke der drei Kartenfelder', 'Beleuchtung', 'ins Auge gelangt']],
  ])],
  ['d304cfd0-f87c-51f7-8dee-f5f405da4b3d', new Map([
    ['af0e2efb-f634-5f2d-abea-b2e1a67a2894', ['geeignete Waage', 'Nullpunkt', 'beide Massen']],
    ['f827b00f-af7f-52de-84aa-2a2bbaa035bd', ['Länge, Breite und Höhe', 'sein Volumen', 'Größenordnung']],
    ['f92b5b8a-327f-50d2-8313-6a142399ebf0', ['Flüssigkeitsständen vor und nach', 'Meniskus', 'Luftblasen']],
    ['c2d6bdf1-8077-50fb-a8b5-2f0b7e3493f0', ['für beide Körper die Dichte', 'Dichtetabelle', 'Bei gleicher Masse']],
  ])],
  ['e1d3c599-6964-5094-83ee-7fb1ecd161ce', new Map([
    ['e11b2ee9-e528-4857-9ecd-59bd460fba81', ['Auftriebskraft', 'Gewichtskraft des verdrängten Wassers', 'Bedingung für Schweben', 'Gewichtskraft der verdrängten Luft', 'archimedische Prinzip auch in Luft']],
  ])],
  ['840a82e3-44aa-5d0f-8b6f-8a067d057d14', new Map([
    ['24b4686a-e8a6-4583-8952-33e6f653c2a3', ['Auftriebs- und Widerstandskraft', 'drei Messungen', 'energiesparenden Gleitflug']],
  ])],
  ['7072dfbc-f684-5d4e-8c9a-ee74f7ebeeba', new Map([
    ['581c0766-b84b-54cb-b8b6-375310329a41', ['Haftreibung', 'Gleitreibung', 'beim Gehen', 'auf Eis']],
  ])],
  ['d15764ce-ebea-5178-84ea-9351dd808b8c', new Map([
    ['327302e3-5b36-46f8-9c16-73f24583b0eb', ['vier tragenden Seilabschnitten', 'Zugkraft und den Zugweg', 'Hebelgesetz', 'kleinere Kraft keine mechanische Arbeit einspart']],
  ])],
  ['449d9732-a869-5126-8879-564da5c3d263', new Map([
    ['67ffd0f0-a5ab-518f-8c45-4c0e7eb18390', ['Angriffspunkt und Wirkungslinie', 'Schwerpunkt', 'resultierende Drehrichtung', 'Position, an die die einzelne Stütze für Gleichgewicht']],
  ])],
])

const EXPECTED_JURISDICTIONS = [
  'DE-BB', 'DE-BE', 'DE-BW', 'DE-BY', 'DE-HB', 'DE-HE', 'DE-HH', 'DE-MV',
  'DE-NI', 'DE-NW', 'DE-RP', 'DE-SH', 'DE-SL', 'DE-SN', 'DE-ST', 'DE-TH',
] as const

const historicalThrowExamId = '6ea3fb3c-abdc-568f-ab13-97c36dc274e4'
const currentThrowExamId = 'bcc56921-7107-5f5f-b721-3d5e0d7e1cd9'
const KINEMATICS_ASSESSMENT_IDS = new Set([
  '4ab1cf6d-b808-5b86-9291-85df0b9f2496',
  '6ea3fb3c-abdc-568f-ab13-97c36dc274e4',
])
const HESSE_E1_ASSESSMENT_IDS = new Set([
  'ee7d5f3d-858f-59d6-89b0-e5a7f437f458',
  '39f52dcb-ff1d-5cad-9ccb-30da803cfa85',
  'c933b7d2-edcb-5747-9378-9762659f260a',
  'f13ca187-b680-5f47-b4ad-76bd474bd8a2',
])
const readJson = <T>(repositoryPath: string): T => (
  JSON.parse(readFileSync(resolve(repoRoot, repositoryPath), 'utf8')) as T
)
const rawLandscape = readJson<Record<string, unknown> & { goals: Array<Record<string, unknown>> }>(LANDSCAPE_PATH)
const physicsHistory = physicsBeforeCourse(repoRoot, rawLandscape as unknown as SkillLandscape)
const COURSE_ASSESSMENT_IDS = new Set(physicsHistory.assessments.map(row => row.goalId))
// The pilot integration of 1 Dec 2026 adds eleven unit openings; the thirteen closing tasks of the Hessian units
// E.2 and E.3 enter with their release (then practiceAssessment 267, total 901). The curricular atoms are unchanged.
// KK3 (a) of 9 Dec 2026 adds the own Leistungskurs task 28c24066 (practiceAssessment 255, total 889).
// The Bell assessment adds one practice task for the existing quantum goal.
// Early measurement groups the existing experiment and its task with a new opening.
// Prediction and limiting lines each add one area, one atom, one task and one deck.
// The first acceleration experiment adds one area, one skill, its deck and a film task. The laws gain their own task.
// S1.06 adds one combined closing task. All four individual assessments stay available.
// Path A adds two electricity goals, two decks, three circuit tasks and a joint application.
// Each verified course addition is one new assessment. Every prior count stays fixed.
// The eight blocks of 24 Dec 2026 add six goals of the national course (prior curricularAtomic 503, total 921).
// The lower secondary course of 25 Dec 2026 adds one goal on air resistance and one deck.
// The basic course of 27 Dec 2026 adds seven goals on sources, reasons and advice.
const EXPECTED_COUNTS: SemanticKindLedger['counts'] = {
  curricularAtomic: 526,
  curricularArea: 117,
  practiceAssessment: 269 + COURSE_ASSESSMENT_IDS.size,
  programStructure: 1,
  memory: 12,
  runtimeSupport: 4,
  orientation: 16,
  total: 945 + COURSE_ASSESSMENT_IDS.size,
}
// One reviewed measurement-rate atom is preparation only in the atlas's
// current source views. It remains an ordinary curricular goal in the ledger.
const ATLAS_PREPARATION_ONLY_GOAL_ID = '13b338eb-f761-5817-9058-11043b9cb253'
const EXPECTED_ATLAS_TARGET_COUNT = 502
const AIR_RESISTANCE_GOAL_ID = 'de332859-9dbb-5f0f-87ec-f9e1dc174332'
// Goals of the national course that no Land places yet: they stand in the
// national views only and therefore have no page in the nationwide atlas.
const NATIONAL_COURSE_ONLY_GOAL_IDS = [
  '185bba34-05b8-5159-b26a-0f7fefe36c1e',
  'f76f047b-afb1-579e-8701-4a58a498ca65',
  'b1cd5ae5-035f-5ce6-8b85-1ac9755b3b8c',
  'e5843313-d5b4-590c-95c0-e770c7d8ad67',
  'e8a2f235-3702-573a-a305-d13231acc501',
  '73d52175-f28e-5046-8193-9212da8d0ce9',
  AIR_RESISTANCE_GOAL_ID,
  ...SOURCES_AND_ADVICE_GOAL_IDS,
  ...GRADE_10_COURSE_GOAL_IDS,
]
const RESISTANCE_ATLAS_TARGET = '14fc5a25-0c9b-510f-8bdc-b3ec14704d07'
const DISCHARGE_ATLAS_TARGET = '6d9cfc4f-2464-5ca6-9e50-361fa4cf658e'
const CIRCUIT_ATLAS_TARGETS = [RESISTANCE_ATLAS_TARGET, DISCHARGE_ATLAS_TARGET]
const MV_ENTANGLEMENT_ATLAS_GOAL_ID = 'dd725435-fcd1-5649-b1b2-ab93f23e032f'
const DIRECTED_QUANTITY_GOAL_ID = 'b77a7e93-22f9-5722-a4cc-f18a149ab030'
const ENERGY_DERIVATION_GOAL_ID = '2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b'
const FORCE_BALANCE_GOAL_ID = '6ba20688-8cbf-5db1-bda8-346893798d2f'
const GRAPHICAL_WEIGHT_GOAL_ID = '77b44d13-4368-5950-a943-decb377c7302'
const W1_ADDED_ATLAS_TARGET_IDS = [FORCE_BALANCE_GOAL_ID, GRAPHICAL_WEIGHT_GOAL_ID]
const W1_ADDED_CATALOG_IDS = [...W1_ADDED_ATLAS_TARGET_IDS,
  'd513289a-80a3-5e48-95d3-5791736cddba', '4af06e7e-c566-566d-bc99-53ada98fbf0e']
// These four reviewed E.1 split atoms extend the existing target set; every
// previous atlas and canonical-profile identity remains independently pinned.
const E1_ADDED_NATIONAL_TARGET_IDS = [
  '0fee53f2-1c02-5b12-9b6c-aa9fa462d921',
  '1e459a1b-4159-5049-84eb-9928129c1610',
  '262f807a-30d0-503e-986f-856cbd048e8e',
  'd9a6ea85-f7e8-5cbd-afe9-62596e22040d',
]
const E2_ADDED_ATLAS_TARGET_IDS = [
  '059c1adc-e4d2-5222-a923-15abc417d59f',
  '53afbda1-5776-502b-8867-471975d7b766',
  'ecbaa101-cb10-5da3-9368-ae40ff587d74',
]
const STAGE_PLAN_ADDED_NATIONAL_TARGET_IDS = [
  '3ed3279e-c524-5230-a277-dda89493df6d',
  '5355fee0-0477-5570-a234-561477bf77ba',
  '677a192d-8bbe-57fc-bb7a-1c1ed5fba32b',
  '72effc66-87f4-5f5e-8d36-1547677365fb',
  'd2e6f87d-795b-5631-a7cc-0bfb5dc5142e',
  'd61ea362-f6c3-5eab-ac30-2d0e265ac0f6',
  'd8b2b349-b83a-5225-a180-1afe205750cd',
  'e5bc2227-d900-585f-8ac0-9d3f1cb40e27',
]
// Approved final diode/astronomy splits: exactly eight children replace three
// mixed content leaves, and six new singleton-coverage assessment tasks are added.
const FINAL_SPLIT_CHILD_IDS = [
  '2084b7d4-300d-5fa0-8b8d-c480c40f853e',
  '3857891b-d328-585b-9936-85c7aff122ee',
  '3b586f2a-60e2-5019-aa08-6a47616a1f1f',
  '49bb609a-bfb7-5391-9120-f5fc737efb9a',
  '6dca3b0a-c872-543b-808f-97e855f5fafd',
  '6a73cacc-e86d-5248-a180-fd3da8454b0f',
  '3a4b2f86-5c59-5429-8fb4-75d9b2589cb5',
  '946ecf7b-0fcf-5776-9fb6-d397423c2f12',
]
const SEMICONDUCTOR_ADDED_GOAL_IDS = [
  '9f265f49-1342-5ba7-9c5d-54e97fdb2f19', // Elementary carrier/doping model.
  'dc55adac-91a5-5cc3-ab47-be008480616f', // Functional diode curve and polarity.
  '77ab31a9-8961-511c-8637-06e98023d869', // Actual transistor construction and investigation.
]
const SEMICONDUCTOR_ADDED_PROFILE_TARGET_IDS = [
  ...SEMICONDUCTOR_ADDED_GOAL_IDS,
  'df010b2b-b182-5f7e-bbe4-49b72e48c27a', // Explicit advanced target accompanying its relocated band assessment.
]
const SEMICONDUCTOR_ADDED_SEKI_ROUTE_TARGET_IDS = [
  ...SEMICONDUCTOR_ADDED_GOAL_IDS,
  '7badac4d-2874-5b3a-87e8-bf8f4440b2a6', // Existing qualitative classification, now explicit lower-stage target.
]
const SEMICONDUCTOR_ASSESSMENT_COVERAGE = new Map([
  ['a8d99168-62cc-5771-bb5d-9ba833d84193', SEMICONDUCTOR_ADDED_GOAL_IDS[0]],
  ['8670cff6-fe9c-5f7e-8cba-d170134965a6', SEMICONDUCTOR_ADDED_GOAL_IDS[1]],
  ['2cfd5c6a-a16a-5f90-aab7-b27b29271f72', SEMICONDUCTOR_ADDED_GOAL_IDS[2]],
])
const FINAL_SPLIT_PARENT_CHILDREN = new Map([
  ['7f0798cb-5966-5dcb-beb3-84f637ab6139', [SEMICONDUCTOR_ADDED_GOAL_IDS[1], ...FINAL_SPLIT_CHILD_IDS.slice(0, 3)]],
  ['5b8eaf71-96fe-50eb-b9ea-a8fa392df086', FINAL_SPLIT_CHILD_IDS.slice(3, 5)],
  ['f67550ac-df22-5a3e-8172-f04642efca64', FINAL_SPLIT_CHILD_IDS.slice(5, 8)],
])
const FINAL_SPLIT_ASSESSMENT_COVERAGE = new Map([
  ['c61b2a69-b5cd-5785-bb04-5d6bca53b218', FINAL_SPLIT_CHILD_IDS[0]],
  ['4ac5a07c-fff0-5eae-890d-89e13eaf69c3', FINAL_SPLIT_CHILD_IDS[1]],
  ['18fb1470-5a03-5277-9486-ae74c63c8a8c', FINAL_SPLIT_CHILD_IDS[2]],
  ['dfeda6e5-3256-557c-a706-bec0d0c89ff4', FINAL_SPLIT_CHILD_IDS[5]],
  ['092017a7-1ce1-54b7-a14c-1658b72d70a7', FINAL_SPLIT_CHILD_IDS[6]],
  ['027d25fc-b609-5383-ac44-5dd3327ca577', FINAL_SPLIT_CHILD_IDS[7]],
])
// Actual learner-facing occurrences across all 106 Physics Sek-I route contexts.
// The four new goals contribute 24 motion-law, 24 signed-area, 6 fall-comparison
// and 12 velocity-vector occurrences in the reviewed state views.
// The pre-E.2 diagnostic included 8,739 targets and retained every excluded occurrence in CQR-104.
// E.2 adds twelve system-momentum and three mean-force occurrences in the actual source views.
// A2 adds 84 selected curricular occurrences. K4 adds one explicit closing endpoint.
// W1 adds 52 source-supported force-balance/graphical-resolution occurrences.
// Six projections per Land (local and national Sek I, GK and LK) count the
// measurement in SL and both measurement and steady motion in SN and ST.
// The two promoted ST goals already occur in SN, so the unique count stays fixed.
const EARLY_MOTION_OCCURRENCES = 6 * (1 + 2 + 2)
// The six Bavarian projections add mean acceleration. ST promotes the model
// from preparation to a target in six projections outside the national selector.
const ACCELERATION_OCCURRENCES_PER_LAND = 6
// The new resistance skill is a target in every lower-stage projection scope.
// Only that skill enters the route count. Its exam is an endpoint, the deck is practice.
const RESISTANCE_ROUTE_OCCURRENCES = 106
const RESISTANCE_TERMINAL = 'af4ed192-0202-509a-8e01-8c23844aa54c'
const RESISTANCE_CLOSING_TASK = 'f20874c8-c367-5db2-ba26-c832350dcce3'
const DISCHARGE_TERMINALS = [
  'bba51b09-e00f-5ee2-ad45-64b88327d54e',
  '940f7db8-a810-5aca-9a11-a612c8ba00b7',
]
const FLASH_TERMINAL_TASK = 'cf93e0c9-f911-5305-af90-07dbb5c9f6fa'
// All 106 lower-stage contexts are still audited. Moving to the common
// course adds 312 occurrences, 279 selected by the expanded profile
// and 33 more covered only by the independent checks of Land projections.
const SHARED_SEKI_SELECTED = 279
const SHARED_SEKI_LOCAL = 33
const SHARED_SEKI_ALL = SHARED_SEKI_SELECTED + SHARED_SEKI_LOCAL
const EXPECTED_PHYSICS_SEKI_PROJECTED_ROUTE_TARGET_OCCURRENCES = 9233 + 12 + 3 + 84 + 52 + EARLY_MOTION_OCCURRENCES + 2 * ACCELERATION_OCCURRENCES_PER_LAND
  + RESISTANCE_ROUTE_OCCURRENCES + SHARED_SEKI_ALL
const EXPECTED_PHYSICS_SEKI_PROFILE_SELECTED_TARGET_OCCURRENCES = 8739 + 84 + 52 + ACCELERATION_OCCURRENCES_PER_LAND
  + RESISTANCE_ROUTE_OCCURRENCES + SHARED_SEKI_SELECTED
const EXPECTED_PHYSICS_SEKI_PROFILE_SELECTOR_EXCLUDED_OCCURRENCES = 494 + 12 + 3 + EARLY_MOTION_OCCURRENCES + ACCELERATION_OCCURRENCES_PER_LAND
  + SHARED_SEKI_LOCAL
const EXPECTED_PHYSICS_SEKI_PROFILE_SELECTOR_EXCLUDED_UNIQUE_GOALS = 61 + 2 - 9
const EXPECTED_PHYSICS_SEKI_ADDED_TARGET_OCCURRENCES = new Map([
  [FINAL_SPLIT_CHILD_IDS[0], 30], // p-n model: 25 prior + 5 new lower-view occurrences
  [FINAL_SPLIT_CHILD_IDS[1], 24], // diode experiment: 20 + 4
  [FINAL_SPLIT_CHILD_IDS[2], 12], // rectifier: 10 + 2
  ['7d4d6a39-0c78-5fb0-b7bf-182ed00972f7', 6], // transistor: 5 + 1
  ['68034218-8f3e-5f7f-ae4e-ed057dd4e44e', 6], // reactor: 5 + 1
])

const EXPECTED_DURATION_DECISIONS = new Map<string, {
  stage: 'SekI' | 'SekI+SekII'
  decision: 'single-duration-source' | 'duration-neutral-projection'
  durationModels: Array<'G8' | 'G9'>
}>([
  ['DE-BB', { stage: 'SekI+SekII', decision: 'single-duration-source', durationModels: ['G8'] }],
  ['DE-BE', { stage: 'SekI+SekII', decision: 'single-duration-source', durationModels: ['G8'] }],
  ['DE-BW', { stage: 'SekI', decision: 'duration-neutral-projection', durationModels: ['G8', 'G9'] }],
  ['DE-BY', { stage: 'SekI+SekII', decision: 'single-duration-source', durationModels: ['G9'] }],
  ['DE-HB', { stage: 'SekI', decision: 'single-duration-source', durationModels: ['G8'] }],
  ['DE-HE', { stage: 'SekI', decision: 'single-duration-source', durationModels: ['G9'] }],
  ['DE-HH', { stage: 'SekI', decision: 'single-duration-source', durationModels: ['G8'] }],
  ['DE-MV', { stage: 'SekI', decision: 'single-duration-source', durationModels: ['G8'] }],
  ['DE-NI', { stage: 'SekI+SekII', decision: 'single-duration-source', durationModels: ['G9'] }],
  ['DE-NW', { stage: 'SekI+SekII', decision: 'duration-neutral-projection', durationModels: ['G8', 'G9'] }],
  ['DE-RP', { stage: 'SekI+SekII', decision: 'duration-neutral-projection', durationModels: ['G8', 'G9'] }],
  ['DE-SH', { stage: 'SekI+SekII', decision: 'duration-neutral-projection', durationModels: ['G8', 'G9'] }],
  ['DE-SL', { stage: 'SekI', decision: 'single-duration-source', durationModels: ['G9'] }],
  ['DE-SN', { stage: 'SekI', decision: 'single-duration-source', durationModels: ['G8'] }],
  ['DE-ST', { stage: 'SekI', decision: 'single-duration-source', durationModels: ['G8'] }],
  ['DE-TH', { stage: 'SekI', decision: 'single-duration-source', durationModels: ['G8'] }],
])

const EXPECTED_SHARED_PHYSICS_JURISDICTIONS = [
  'DE-BW', 'DE-BY', 'DE-HB', 'DE-HE', 'DE-HH',
  'DE-MV', 'DE-SL', 'DE-SN', 'DE-ST', 'DE-TH',
] as const

const currentRelationRecheckGoalIds = new Set(readJson<{
  resolutions: Array<{ goalId: string }>
}>(
  'curricula/DE/Gymnasium/quality/goal-description-review/physik/rollout-v1/'
  + '2026-10-17/existing-math-prerequisites-current-v1/resolution-index.json',
).resolutions.map(({ goalId }) => goalId))
assert.equal(currentRelationRecheckGoalIds.size, 128, 'the current relation recheck binds exactly 128 Physics goals')

const readJsonLines = <T>(repositoryPath: string): T[] => (
  readFileSync(resolve(repoRoot, repositoryPath), 'utf8')
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => JSON.parse(line) as T)
)

const compareCodePoints = (left: string, right: string): number => {
  const leftPoints = Array.from(left, (value) => value.codePointAt(0) ?? 0)
  const rightPoints = Array.from(right, (value) => value.codePointAt(0) ?? 0)
  const length = Math.min(leftPoints.length, rightPoints.length)
  for (let index = 0; index < length; index += 1) {
    if (leftPoints[index] !== rightPoints[index]) return leftPoints[index] - rightPoints[index]
  }
  return leftPoints.length - rightPoints.length
}

const canonicalJson = (value: unknown): string => {
  if (value === null) return 'null'
  if (typeof value === 'boolean' || typeof value === 'string') return JSON.stringify(value)
  if (typeof value === 'number') {
    assert(Number.isFinite(value), 'canonical JSON rejects non-finite numbers')
    return JSON.stringify(Object.is(value, -0) ? 0 : value)
  }
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`
  assert.equal(typeof value, 'object', 'canonical JSON received an unsupported value')
  assert(value, 'canonical JSON received undefined')
  const members = Object.keys(value as Record<string, unknown>)
    .sort(compareCodePoints)
    .map((key) => `${JSON.stringify(key)}:${canonicalJson((value as Record<string, unknown>)[key])}`)
  return `{${members.join(',')}}`
}

const sha256 = (value: string): string => createHash('sha256').update(value, 'utf8').digest('hex')

const sourceFingerprint = (
  goal: Record<string, unknown>,
  contract: SourceFingerprintContract,
): string => {
  const fields = contract.pointers.map((pointer) => {
    assert.match(pointer, /^\/[A-Za-z]+$/u, `unsupported source-fingerprint pointer ${pointer}`)
    const key = pointer.slice(1)
    if (!Object.prototype.hasOwnProperty.call(goal, key)) return { path: pointer, state: 'missing' }
    let value = structuredClone(goal[key])
    if (pointer === '/tags') {
      assert(Array.isArray(value) && value.every((entry) => typeof entry === 'string'), `invalid tags on ${String(goal.id)}`)
      assert.equal(new Set(value).size, value.length, `duplicate tags on ${String(goal.id)}`)
      value = [...value].sort(compareCodePoints)
    }
    return { path: pointer, state: 'value', value }
  })
  return `sha256:${sha256(canonicalJson({ domain: contract.domain, fields }))}`
}

const normalizeAtomicityText = (value: unknown): string => String(value ?? '')
  .normalize('NFKC')
  .replace(/\s+/gu, ' ')
  .trim()

const stableAtomicityJson = (value: unknown): string => {
  if (Array.isArray(value)) return `[${value.map(stableAtomicityJson).join(',')}]`
  if (value && typeof value === 'object') {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, nested]) => `${JSON.stringify(key)}:${stableAtomicityJson(nested)}`)
      .join(',')}}`
  }
  return JSON.stringify(value)
}

const atomicityFingerprint = (goal: CanonicalAuthoringGoal, ruleVersion: string): string => {
  const dimensionTags = goal.dimensionTags as Record<string, unknown> | undefined
  const payload = {
    ruleVersion,
    goalId: goal.id,
    shortKey: goal.shortKey ?? '',
    title: normalizeAtomicityText(goal.title),
    titleEn: normalizeAtomicityText(goal.titleEn),
    description: normalizeAtomicityText(goal.description),
    descriptionEn: normalizeAtomicityText(goal.descriptionEn),
    phase: normalizeAtomicityText(dimensionTags?.phase),
    area: normalizeAtomicityText(dimensionTags?.area),
    topicCode: normalizeAtomicityText(dimensionTags?.topicCode),
    nodeKind: normalizeAtomicityText(goal.nodeKind),
  }
  return `sha256:${sha256(stableAtomicityJson(payload))}`
}

// The reviewed stage-plan repairs retain their explicit practice classification,
// including pure task containers with nested assessment subtrees.
const STAGE_PLAN_PRACTICE_GOAL_IDS = new Set([
  '3b7b2b62-e39c-5936-b0d8-5406206e57b6', // Zwei Linsenaugen konstruieren und simulieren
  '57a03b38-5ec5-5e4f-b71a-4024bab1584c', // Zwei astronomische Beobachtungsfälle
  '797f5e93-b5fd-5ee3-9fb2-fcc9e1d12a00', // Zwei Zerfallsreihen prüfen
  '7cfaf48e-e420-5c09-8ec2-932f0dba4d08', // Zwei Untersuchungen dokumentieren
  '884bd99b-2373-5174-af7c-c6813b91bd93', // Zwei Ruheenergie-Systemvergleiche
  'bff1d8b0-fe2e-52e6-a467-dd0b6a1a4a04', // Zwei elektromagnetische Anwendungsspektren
  'e6a89922-75ce-53dd-9e7b-3a683398431c', // Zwei eigene Motoraufbauten
  'f41e4e30-794e-5ce4-ba5e-cc72712cd691', // Zwei eigene freie Fallversuche
  'f602680f-ea75-5bed-ae87-72f6be34a99b', // Zwei ideale Transformatorfälle
  '85bbad98-2f48-5d64-85c4-ab6cf67f24c2', // Übungen Q4
  '020e9dd3-7f3d-55d8-bcdd-a8da0f779cdf', // Prüfungsaufgabe: Befund und physikalische Deutung trennen
  '2ff1abd4-1399-5e5a-aa91-7c6948e77ed1', // Prüfungsaufgabe: Gemeinsame SI-Bezüge sinnvoll nutzen
  'e5504ffe-b83f-50cd-87bb-2538ae0bfb75', // Prüfungsaufgabe: Zwei Modelle nutzen und begrenzen
  '84d4167d-415b-5c06-9d1f-23200b793837', // Prüfungsaufgabe: Quellen fachlich ordnen und prüfen
  'c19d58dc-2c6e-53a9-8c74-991b55e6f2d0', // Prüfungsaufgabe: Eigene Stromverstärkermessungen begründet auswerten
  'a6f40821-695f-5c38-a572-3bc912e3d8e7', // Prüfungsaufgabe: Brechung und scheinbare Lage in drei Anordnungen
  '2437c7ee-3d59-544a-b9a0-8c5de0af54ad', // Prüfungsaufgabe: Reelle und virtuelle Linsenbilder selbst konstruieren
  'a344295c-c346-58ea-8c69-f3e9caa9c7b6', // Messwerte: Änderungen im passenden Zeitintervall
  'cd182a3c-be23-5f5a-87f6-0898ea16cb74', // Eine Bewegung messen und im Zeit-Ort-Diagramm deuten
  'a8dc0290-9f80-5763-8943-e16b8d2aa860', // Beschleunigungsprotokoll: Geschwindigkeit, Ort und Modellgrenzen
  '28884133-b448-5eb2-a589-8907a78d7687', // Stromstärke: Nettoänderung, Puls und Zyklus
  '6345871e-eab4-59c1-a3b6-8456ab9bd7df', // Videoanalyse: eigene Kalibrierung und unabhängiger Wurftransfer
  'fbaeed34-81a0-5955-9777-bf103002feee', // Prüfungsaufgabe: Geschwindigkeitspfeile in einem echten Bewegungsvideo konstruieren
  '7c2a3450-9b82-54e6-b302-358a964b34ec', // Prüfungsaufgabe: Einen angeleiteten Beschleunigungsversuch planen, durchführen und vergleichen
  '04f643c6-74f5-56e9-a9c7-ea39ae98db31', // Prüfungsaufgabe: Zwei eigene Linse-Schirm-Untersuchungen begründet vergleichen
  '716acf20-d882-5152-9735-099876d631b4', // Prüfungsaufgabe: Coulombkräfte und Quellenfeld in zwei Fällen begründen
  'a0f83a92-bf9e-5325-a914-4b5f09ac67e7', // Prüfungsaufgabe: Eigene Augenauflösung unter zwei Bedingungen untersuchen
  '8939373f-a243-54e4-99c6-7a18f212edcf', // Prüfungsaufgabe: Ladung trennen und beim Ausgleich erhalten
  '4ad7303d-22ad-56e6-aee0-f05b2ca42a07', // Gemeinsame Grundlagen- und Methodenübungen
  '8e5c7195-eb30-55c1-a19a-630742620ba0', // Eigenständige Methodenübungen der E-Phase
  '5630f93b-82ce-5d76-a781-31accc6854e9', // Grundlagenaufgaben zu Sonnensystem und Galaxien
  '14cc61c4-4909-5671-b1ee-930a02cb9f51', // Sonnensystem: Rollen und Umlaufstruktur in zwei Fällen
  '50521f0d-71b1-51cf-b30d-650e3abf3036', // Sternsysteme und Galaxien in zwei Kontexten einordnen
  '0521c3ce-999b-5b35-bb3c-7042f24a30ce', // Prüfungsaufgabe: Messreihen, Unsicherheit und Gerätewahl
  'de1ed3f0-80b2-5544-9971-c8392f76a3e8', // Prüfungsaufgabe: Zwei Messkurven linearisieren
  '3791c574-2194-52fa-846b-ee1d4e2c5877', // Prüfungsaufgabe: Zwei Bewegungsmodelle in der Tabellenkalkulation
  'b4175564-4397-5c08-90ba-4f13231a75ec', // Feldbilder und Magnetfeldmodelle eigenständig anwenden
  'e0932fef-9e1c-5c95-b00c-7589e76d0e83', // Flussänderung und technische Induktion eigenständig erklären
  '7bdd1853-164e-54ca-8255-497ea8edd1f1', // Messgenauigkeit untersuchen
  'cc308bcc-435b-527d-b898-efafdf47c48a', // Messdaten und Bewegungen digital modellieren
  '2a5dfdf6-73e7-5336-a37f-cbf2dabec55e', // Magnetfelder und Induktion anwenden
])

const explicitClassification = (
  goal: CanonicalAuthoringGoal,
  reviewedAtomicGoalIds: ReadonlySet<string>,
  goalsById: ReadonlyMap<string, CanonicalAuthoringGoal>,
  parentIdsByChild: ReadonlyMap<string, string[]>,
): Pick<SemanticKindDecision, 'semanticKind' | 'decisionBasis'> => {
  if (reviewedAtomicGoalIds.has(goal.id)) {
    if (currentRelationRecheckGoalIds.has(goal.id)) {
      return {
        semanticKind: 'curricularAtomic',
        decisionBasis: 'reviewed-current-semantic-recheck-curricular-atomic',
      }
    }
    return {
      semanticKind: 'curricularAtomic',
      decisionBasis: STRUCTURAL_SPLIT_ATOMIC_GOAL_IDS.has(goal.id)
        && !['5e9cd796-3887-5457-8a1f-26863ca7eb28', '6f896466-e0ec-5f8d-82ad-2890433c82ba'].includes(goal.id)
        ? 'reviewed-current-structural-split-curricular-atomic'
        : new Set([
          ...FINAL_SPLIT_CHILD_IDS,
          'd8b2b349-b83a-5225-a180-1afe205750cd', // Independently reviewed own transistor experiment.
          '13b338eb-f761-5817-9058-11043b9cb253', // Measurement-rate preparation atom.
          'd61ea362-f6c3-5eab-ac30-2d0e265ac0f6', // Video velocity acquisition.
          '677a192d-8bbe-57fc-bb7a-1c1ed5fba32b', // Guided acceleration experiment.
          '14fc5a25-0c9b-510f-8bdc-b3ec14704d07', // Resistance from paired readings.
          '6d9cfc4f-2464-5ca6-9e50-361fa4cf658e', // Charge from a current graph.
          '7d4d6a39-0c78-5fb0-b7bf-182ed00972f7', // Narrowed prerequisite: pn model only.
          // Final astronomy package: four operationalised descriptions and one narrowed prerequisite.
          '4c5c7cb1-f238-52c8-b82c-159c6c299c0e',
          'db6b8de4-21e0-58e8-a347-2ae39f538f92',
          '5e9cd796-3887-5457-8a1f-26863ca7eb28',
          '6f896466-e0ec-5f8d-82ad-2890433c82ba',
          'e2014db8-c97f-5ce1-82c5-2a42741f4a61',
          '5a951a0b-fd6c-51a1-9ffb-2a34ed6d3931', // B039: rotational energy, separated from mean torque.
          'c2c3cdc5-3e87-47c4-89fd-4eb2c5c2f2ea', // B039: independent mean-torque goal.
          // B040: seven separately assessable competencies replace three compound leaves.
          'af5dfdbc-5fd6-5c3e-a81b-093cb7c14b93',
          '37013646-f13a-5faf-954c-940f2fd7502f',
          'c52d55c3-b687-586c-b0f9-8ffcd1069424',
          '3d466956-04fb-58d7-9008-ad8090f8706d',
          'b4772b06-b10c-52dd-841b-a96ffb7c7e28',
          '1b060e79-dc2d-5e4e-abb5-42eca39f9cc7',
          'db0394ca-297c-5892-b414-525ec186f928',
        ]).has(goal.id)
          ? 'reviewed-current-post-split-curricular-atomic'
          : SEMANTIC_RECHECK_ATOMIC_GOAL_IDS.has(goal.id)
          ? 'reviewed-current-semantic-recheck-curricular-atomic'
          : 'reviewed-current-pilot-curricular-atomic',
    }
  }
  if (
    goal.type === 'cluster'
    && goal.contains.length > 0
  ) {
    if (goal.tags?.includes('root')) {
      return {
        semanticKind: 'programStructure',
        decisionBasis: 'reviewed-current-pilot-program-structure',
      }
    }
    if ((goal.release as { kind?: string } | undefined)?.kind === 'offer') {
      return {
        semanticKind: 'practiceAssessment',
        decisionBasis: 'reviewed-current-pilot-practice-assessment',
      }
    }
    const parentGoals = (parentIdsByChild.get(goal.id) ?? [])
      .map((goalId) => goalsById.get(goalId))
    if (parentGoals.some((parent) => (
      (parent?.release as { kind?: string } | undefined)?.kind === 'offer'
    ))) {
      return {
        semanticKind: 'runtimeSupport',
        decisionBasis: 'reviewed-current-pilot-runtime-support',
      }
    }
    if (goal.id === '151edbf8-eb68-5ef7-8786-43e56a281b0b') {
      assert.equal((goal.extendedData as Record<string, unknown>).applicabilityProjection, 'excluded')
      // Eighteen identities since 24 Nov 2026; the mixed E.1 exam joined on 25 Nov 2026.
      assert.equal(goal.contains.length, 19, 'the archive keeps all nineteen original assessment identities')
      assert(goal.contains.every(id => goalsById.get(id)?.examData),
        'each child of the retained assessment collection must carry a scoring contract')
      return {
        semanticKind: 'practiceAssessment',
        decisionBasis: 'reviewed-current-pilot-practice-assessment',
      }
    }
    const isAssessmentSubtree = (goalId: string, ancestors = new Set<string>()): boolean => {
      const child = goalsById.get(goalId)
      assert(child, `missing practice subtree ${goalId}`)
      assert(!ancestors.has(goalId), `cyclic practice subtree ${goalId}`)
      if (child.examData !== undefined) return true
      const nextAncestors = new Set([...ancestors, goalId])
      return child.contains.length > 0
        && child.contains.every((id) => isAssessmentSubtree(id, nextAncestors))
    }
    if (goal.contains.every((goalId) => isAssessmentSubtree(goalId))) {
      return {
        semanticKind: 'practiceAssessment',
        decisionBasis: STAGE_PLAN_PRACTICE_GOAL_IDS.has(goal.id)
          ? 'reviewed-current-post-split-practice-assessment'
          : 'reviewed-current-pilot-practice-assessment',
      }
    }
    return {
      semanticKind: 'curricularArea',
      decisionBasis: STRUCTURAL_SPLIT_CLUSTER_GOAL_IDS.has(goal.id)
        ? 'reviewed-current-structural-split-curricular-area'
        : new Set([
          ...FINAL_SPLIT_PARENT_CHILDREN.keys(),
          '9743baad-9371-52b6-98ee-72bc6dc68701',
          'c9405043-bdc0-5995-8b4d-5bb56d97d05d',
          'e5b3d86c-0a74-5fa7-b9c4-7964bcb5ebc9',
          '5db07785-8cca-50d5-81a9-e0264d344af9',
        ]).has(goal.id)
          ? 'reviewed-current-post-split-curricular-area'
          : 'reviewed-current-pilot-curricular-area',
    }
  }
  if (
    goal.type === 'atomic'
    && goal.contains.length === 0
    && goal.examData !== undefined
    && (goal.nodeKind === undefined || (goal.nodeKind === 'exam'
      && (HESSE_E1_ASSESSMENT_IDS.has(goal.id) || COURSE_ASSESSMENT_IDS.has(goal.id))))
  ) {
    return {
      semanticKind: 'practiceAssessment',
      decisionBasis: (POST_SPLIT_PRACTICE_ASSESSMENT_GOAL_IDS.has(goal.id)
        || COURSE_ASSESSMENT_IDS.has(goal.id)
        || STAGE_PLAN_PRACTICE_GOAL_IDS.has(goal.id)
        || FINAL_SPLIT_ASSESSMENT_COVERAGE.has(goal.id)
        || SEMICONDUCTOR_ASSESSMENT_COVERAGE.has(goal.id)
        || ['0f5346d6-de1b-5e38-aaba-68db205e594b', '4a58df57-f791-502f-8b8d-9ba155e46035', 'f61c424e-f091-5f9d-9d58-c1bd29733fc8'].includes(goal.id))
        ? 'reviewed-current-post-split-practice-assessment'
        : 'reviewed-current-pilot-practice-assessment',
    }
  }
  if (
    goal.type === 'atomic'
    && goal.contains.length === 0
    && goal.examData === undefined
    && goal.nodeKind === 'memory'
  ) {
    return {
      semanticKind: 'memory',
      decisionBasis: 'reviewed-current-pilot-memory',
    }
  }
  if (
    goal.type === 'atomic'
    && goal.contains.length === 0
    && goal.examData === undefined
    && goal.nodeKind === undefined
    && goal.tags?.includes('Motivation')
    && goal.tags.includes('Orientation')
  ) {
    return {
      semanticKind: 'orientation',
      decisionBasis: 'reviewed-current-pilot-orientation',
    }
  }
  assert.fail(`goal ${goal.id} has no explicit authoritative Physics semantic-kind basis`)
}

const collectAtomicGoalIds = (
  nodes: CompiledCompositionPreviewNode[],
  goalById: ReadonlyMap<string, CanonicalAuthoringGoal>,
): Set<string> => {
  const result = new Set<string>()
  const visit = (node: CompiledCompositionPreviewNode) => {
    if (node.kind === 'goal' && node.sourceGoalId) {
      const goal = goalById.get(node.sourceGoalId)
      assert(goal, `compiled view references unknown goal ${node.sourceGoalId}`)
      if (resolveCanonicalNodeType(goal) === 'atomic') result.add(goal.id)
    }
    node.children.forEach(visit)
  }
  nodes.forEach(visit)
  return result
}

const collectVisibleGoalIds = (nodes: CompiledCompositionPreviewNode[]): Set<string> => {
  const result = new Set<string>()
  const visit = (node: CompiledCompositionPreviewNode) => {
    if (node.kind === 'goal' && node.sourceGoalId) result.add(node.sourceGoalId)
    node.children.forEach(visit)
  }
  nodes.forEach(visit)
  return result
}

interface AuthoredPrerequisiteRoot {
  goalId: string
  kind: 'goalEntry' | 'canonicalSubtree'
}

const collectAuthoredPrerequisiteRoots = (
  nodes: CompositionViewNode[],
  includeAcquisitionPlacements = true,
): AuthoredPrerequisiteRoot[] => {
  const result: AuthoredPrerequisiteRoot[] = []
  const visit = (node: CompositionViewNode) => {
    if (node.kind === 'structure') {
      node.children.forEach(visit)
      return
    }
    if (node.kind === 'landscapeEntry') return
    if (node.projectionRole === 'prerequisiteOnly'
      && (includeAcquisitionPlacements || node.kind !== 'goalEntry' || node.acquisitionPlacement !== true)) {
      result.push({ goalId: node.goalId, kind: node.kind })
    }
  }
  nodes.forEach(visit)
  return result
}

const collectCompositionStructures = (
  nodes: CompositionViewNode[],
  structureId: string,
  matches: Extract<CompositionViewNode, { kind: 'structure' }>[] = [],
): Extract<CompositionViewNode, { kind: 'structure' }>[] => {
  nodes.forEach((node) => {
    if (node.kind !== 'structure') return
    if (node.id === structureId) matches.push(node)
    collectCompositionStructures(node.children, structureId, matches)
  })
  return matches
}

const collectAuthoredProjectionGoalIds = (
  nodes: CompositionViewNode[],
  goalsById: ReadonlyMap<string, CanonicalAuthoringGoal>,
): Set<string> => {
  const result = new Set<string>()
  const addCanonicalSubtree = (rootGoalId: string) => {
    const stack = [rootGoalId]
    while (stack.length > 0) {
      const goalId = stack.pop()
      if (!goalId || result.has(goalId)) continue
      const goal = goalsById.get(goalId)
      assert(goal, `authored projection references unknown goal ${goalId}`)
      result.add(goalId)
      goal.contains.map(normalizeGoalRef).forEach((childId) => stack.push(childId))
    }
  }
  const visit = (node: CompositionViewNode) => {
    if (node.kind === 'structure') {
      node.children.forEach(visit)
      return
    }
    if (node.kind === 'landscapeEntry') return
    if (node.kind === 'canonicalSubtree') addCanonicalSubtree(normalizeGoalRef(node.goalId))
    else result.add(normalizeGoalRef(node.goalId))
  }
  nodes.forEach(visit)
  return result
}

const rawMathLandscape = readJson<Record<string, unknown> & { goals: Array<Record<string, unknown>> }>(MATH_LANDSCAPE_PATH)
const rawChemistryLandscape = readJson<Record<string, unknown> & { goals: Array<Record<string, unknown>> }>(CHEMISTRY_LANDSCAPE_PATH)
const mathLandscape = normalizeCanonicalLandscape(rawMathLandscape)
const chemistryLandscape = normalizeCanonicalLandscape(rawChemistryLandscape)
const preparationLandscape = {
  ...rawLandscape,
  goals: [...rawLandscape.goals, ...rawMathLandscape.goals, ...rawChemistryLandscape.goals],
} as unknown as SkillLandscape
assert.equal(new Set(preparationLandscape.goals.map(({ id }) => id)).size, preparationLandscape.goals.length,
  'the full Physics/Math/Chemistry preparation universe must have unique goal IDs')

function assertReviewedPreparation(
  assessmentId: string,
  reviewedRequires: string[],
  currentLandscape: SkillLandscape = preparationLandscape,
): void {
  assert(currentLandscape.goals.some(({ id }) => id === assessmentId), `missing assessment ${assessmentId}`)
  const expectedLandscape = {
    ...currentLandscape,
    goals: currentLandscape.goals.map((goal) => goal.id === assessmentId
      ? { ...goal, requires: reviewedRequires }
      : goal),
  }
  const current = collectWholeMaterialPrerequisiteClosure(currentLandscape, assessmentId)
  const reviewed = collectWholeMaterialPrerequisiteClosure(expectedLandscape, assessmentId)
  assert.deepEqual([...current.unresolvedReferences], [], `${assessmentId}: unresolved current preparation`)
  assert.deepEqual([...reviewed.unresolvedReferences], [], `${assessmentId}: unresolved reviewed preparation`)
  assert.deepEqual([...current.atomicGoalIds].sort(compareCodePoints), [...reviewed.atomicGoalIds].sort(compareCodePoints),
    `${assessmentId}: full atomic preparation must match its reviewed requirement seeds`)
}

const landscape = normalizeCanonicalLandscape(rawLandscape)
assert.equal(landscape.landscapeId, LANDSCAPE_ID)
assert.equal(rawLandscape.subject, 'Physik')
assert.equal(landscape.goals.length, EXPECTED_COUNTS.total)
const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal]))
const parentIdsByChild = new Map<string, string[]>()
landscape.goals.forEach((goal) => goal.contains.forEach((childId) => {
  const parents = parentIdsByChild.get(childId) ?? []
  parents.push(goal.id)
  parentIdsByChild.set(childId, parents)
}))
const rawGoalById = new Map(rawLandscape.goals.map((goal) => [String(goal.id), goal]))
assert.equal(goalById.size, EXPECTED_COUNTS.total, 'canonical Physics goal IDs must be unique')
const motionEvidence = 'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-motion-v1'
// The measurement task keeps its identity. Only its three neighbours are new assessments.
const motionReview = readJson<{
  rows: Array<{ goalId: string; currentExamDataSha256: string; directRequires: string[] }>
  additions: Array<{ goalId: string; currentExamDataSha256: string; requires: string[] }>
}>(`${motionEvidence}/assessment/measurement.successor.actual.json`)
assert.deepEqual(motionReview.rows.map(row => row.goalId), ['cd182a3c-be23-5f5a-87f6-0898ea16cb74'])
assert.deepEqual(motionReview.rows[0].directRequires, ['ce431132-dfc4-42c2-aff6-bd72035190f8'])
assert.deepEqual(motionReview.additions.map(row => [row.goalId, row.requires]), [
  ['74cc92a7-129c-5ba0-a4cc-96d89b68b458', ['971beafa-6ba5-4c82-ac8b-7ebf66eec3dd']],
  ['092df3f3-a556-547b-a9cc-3c50e9bbedc2', ['1e459a1b-4159-5049-84eb-9928129c1610']],
  ['235a6d5f-efc1-5c67-8cf4-c7301c82f6de', ['bf8517a9-142b-5789-826a-767f3b277998']],
])
for (const row of [...motionReview.rows, ...motionReview.additions]) {
  const task = rawGoalById.get(row.goalId)!
  const payload = task.examData as ExamData
  if (row.goalId === motionReview.rows[0].goalId) {
    // The reviewed attempt and scoring survive the motion-strand assignment.
    assert.deepEqual(payload.coveredStrands, ['LI_BEWEGUNG'])
    const prior = { ...payload, coveredStrands: [] }
    assert.equal(sha256(JSON.stringify(prior)), row.currentExamDataSha256)
    const file = 'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261214-measurement-v1/measurement-strand.successor.actual.json'
    const followup = readJson<{
      goalId: string; predecessor: { path: string; sha256: string }; predecessorExamDataSha256: string
      currentExamDataSha256: string; review: { path: string; sha256: string }
    }>(file)
    assert.equal(followup.goalId, row.goalId)
    assert.equal(followup.predecessor.path, motionEvidence + '/assessment/measurement.successor.actual.json')
    for (const binding of [followup.predecessor, followup.review]) {
      assert.equal(sha256(readFileSync(resolve(repoRoot, binding.path), 'utf8')), binding.sha256)
    }
    assert.equal(followup.predecessorExamDataSha256, row.currentExamDataSha256)
    assert.equal(followup.currentExamDataSha256, sha256(JSON.stringify(payload)))
  } else {
    assert.equal(sha256(JSON.stringify(payload)), row.currentExamDataSha256, row.goalId)
  }
  assert.deepEqual(task.requires, 'requires' in row ? row.requires : row.directRequires)
  assert.deepEqual((task.examData as ExamData).coveredGoalIds, task.requires)
}
const measurementSection = '8343c3eb-db9f-585f-b8a8-3bf721ad6f10'
assert.deepEqual(goalById.get(measurementSection)?.contains, [
  '156708d0-605f-5f94-8996-8ffa96e3ad13', 'ce431132-dfc4-42c2-aff6-bd72035190f8', motionReview.rows[0].goalId,
])
// Two separately assessed extensions follow the complete reviewed motion core.
const motionExtensionPath = 'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261215-measurement-uncertainty-v1/assessment/graded-additions.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, motionExtensionPath), 'utf8')),
  '1133e828c7dfd80472b007c867538d98a78b20c0ddde4640e35a0632df8a22e9')
const motionExtensionReview = readJson<{
  schemaVersion: number; reviewAuthority: string; humanApproval: boolean; previousMaterialRegistrySha256: string
  additions: Array<{
    goalId: string; sectionGoalId: string; skillGoalId: string; deckGoalId: string
    reviewedGoalSha256: string; reviewedNote: string; releasedGoalSha256: string; currentExamDataSha256: string
    currentReviewRevisions: ReturnType<typeof assessmentReviewRevisions>
    sourceArtifact: EvidenceFile; exercise: EvidenceFile
    maxPoints: number; passingPoints: number; pointsByStep: number[]
  }>
}>(motionExtensionPath)
assert.equal(motionExtensionReview.schemaVersion, 1)
assert.equal(motionExtensionReview.reviewAuthority, 'independent-ai-review')
assert.equal(motionExtensionReview.humanApproval, false)
const motionExtensions = motionExtensionReview.additions
assert.deepEqual(motionExtensions.map(row => [row.goalId, row.skillGoalId, row.passingPoints, row.maxPoints]), [
  ['13f07a51-71a4-5d5e-aa41-f50efa800590', 'ec183d9d-9d14-534c-a106-b788f3c8844a', 17, 20],
  ['7837d03e-8ab8-5b59-bb0b-db4eb3f83e91', 'fb45c7a0-61e2-553b-aeac-5c815b1870b7', 10, 12],
])
const motionClosingId = 'eb19a416-1df6-5016-b7ef-1f0b99d42c46'
const individualMotionTaskIds = [...motionReview.rows, ...motionReview.additions].map(row => row.goalId)
const motionSkillIds = [...motionReview.rows[0].directRequires, ...motionReview.additions.flatMap(row => row.requires)]
assert.deepEqual(goalById.get('7b025a5d-2fac-5a6c-9713-2ecb7c854c86')?.contains, [
  'd848a3f7-b4a8-51f4-8488-709ed645a82e', measurementSection,
  ...motionReview.additions.slice(0, 2).flatMap(row => [...row.requires, row.goalId]),
  ...motionExtensions.map(row => row.sectionGoalId),
  ...motionReview.additions[2].requires, motionReview.additions[2].goalId, motionClosingId,
])
{
  // S1.06 assesses all four skills. Only the two ends of the prerequisite chains are direct inputs.
  assert.deepEqual(parentIdsByChild.get(motionClosingId), ['7b025a5d-2fac-5a6c-9713-2ecb7c854c86'])
  const task = rawGoalById.get(motionClosingId)!
  const exam = task.examData as ExamData
  assert.deepEqual(task.requires, motionSkillIds.slice(2))
  assert.deepEqual(task.extendedData, { applicabilityMappingInheritance: 'boundary',
    applicabilityFromRequires: true, individualAssessmentGoalIds: individualMotionTaskIds })
  assert.deepEqual(exam.coveredGoalIds, motionSkillIds)
  assert.deepEqual(exam.coveredStrands, ['LI_BEWEGUNG'])
  assert.deepEqual(task.applicability, { jurisdiction: EXPECTED_JURISDICTIONS })
  assert.equal(exam.reviewStatus, 'released')
  assert.equal(w1RowDigest(task), '6efef271c1a8dff73b0ec48f3ce4e783637892bdb32b4fce4b091b0d86b34fdc')
  assert.deepEqual(assessmentReviewRevisions({ id: motionClosingId, examData: exam }), {
    taskRevision: 'sha256:202d2b2a353ff7d10a63226f6651d02615f5884ae7c7c218502b5b19f7adf7b3',
    rubricRevision: 'sha256:2606008a93ec9e21195a8931a3020151d0e628d55f624203543e83aaadb22f7d',
  })
  const review = readFileSync(resolve(repoRoot,
    'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261216-camera-v1/assessment.md'), 'utf8')
  assert.equal(w1Digest(review), '06107fbce84de1b54519222d46858482f04cb495c34bc3f30bb81a408fd7efbc')
  const draft = { ...task, examData: { ...exam, reviewStatus: 'draft', reviewNote: 'Independent scoring review pending.' } }
  assert(review.includes(`| camera-draft.json | ${w1Digest(JSON.stringify(draft, null, 2) + '\n')} |`))
  assert.equal(exam.sourceArtifactPath, 'curricula/DE/Gymnasium/assessments/physik/motion-camera-20261216-v1/camera.md')
  const source = readFileSync(resolve(repoRoot, exam.sourceArtifactPath), 'utf8')
  assert(review.includes(`| camera.md | ${w1Digest(source)} |`))

  for (const prompt of [exam.taskContent, exam.taskContentEn]) assert.doesNotMatch(String(prompt), /Bestanden ab|pass mark/i)
  const { maxPoints, passingPoints, steps } = exam.scoring
  assert.deepEqual([maxPoints, passingPoints], [60, 51])
  assert.deepEqual(steps.map(step => step.id), ['camera_1', 'camera_2', 'camera_3', 'camera_4', 'camera_5', 'camera_6'])
  assert(review.includes('**D · Rückwärtsfrage** · `' + steps[4].id + '`'))
  assert(review.includes('**E · Deutung** · `' + steps[5].id + '`'))
  assert.equal(steps.reduce((sum, step) => sum + step.points, 0), maxPoints)
  for (const step of steps) {
    assert.equal(step.points, 10)
    assert(maxPoints - step.points < passingPoints, step.id)
  }
  assert(steps.length * 9 >= passingPoints, 'all six essentials suffice without any optional evidence')
  // Six sound essentials, no additions, one independent minor slip in each criterion.
  assert.equal(steps.length * (9 - 0.5), passingPoints)
  const editions = source.trimEnd().split(/\n\n(?=# )/u)
  assert.equal(editions.length, 2)
  for (const [suffix, heading, edition] of [
    ['', 'Lösung und Bewertung', editions[0]], ['En', 'Solution and scoring', editions[1]],
  ] as const) {
    const prompt = exam[`taskContent${suffix}`]
    const solution = exam[`solutionContent${suffix}`]
    assert(prompt && solution)
    assert.deepEqual(prompt.match(/\*\*[A-E]\./gu), ['**A.', '**B.', '**C.', '**D.', '**E.'])
    const prefix = `# ${task[`title${suffix}`]}\n\n${prompt}\n\n## ${heading}\n\n${solution}\n\n`
    assert(edition.startsWith(prefix), heading)
    const [rule, ...criteria] = edition.slice(prefix.length).split('\n\n')
    assert.match(rule, suffix === ''
      ? /9 für den Kern.*entfallen alle 10 BE.*höchstens \$0\{,\}5\$ BE Abzug/u
      : /9 for the essentials.*award zero.*at most \$0\.5\$ points/u)
    assert.deepEqual(steps.map(step => step[`description${suffix}`]), criteria.map(text => text + ' ' + rule), heading)
  }
}
for (const row of motionExtensions) {
  const { goalId, sectionGoalId, skillGoalId, deckGoalId } = row
  assert.deepEqual(goalById.get(sectionGoalId)?.contains, [skillGoalId, deckGoalId, goalId])
  assert.deepEqual(parentIdsByChild.get(goalId), [sectionGoalId])
  assert.deepEqual(goalById.get(deckGoalId)?.requires, [skillGoalId])
  const task = rawGoalById.get(goalId)!
  const exam = task.examData as ExamData
  assert.deepEqual(task.requires, [skillGoalId])
  assert.deepEqual(exam.coveredGoalIds, [skillGoalId])
  assert.deepEqual(exam.coveredStrands, ['LI_BEWEGUNG'])
  assert.equal(exam.reviewStatus, 'released')
  // The reviewed candidate named its countries explicitly. Derive exactly that scope from the
  // assessed skill and restore only the original eligibility and release metadata for comparison.
  const eligibility = { jurisdiction: skillGoalId.startsWith('ec183d9d') ? ['DE-HB', 'DE-NI', 'DE-NW'] : ['DE-HB'] }
  assert.deepEqual(task.extendedData, { applicabilityMappingInheritance: 'boundary', applicabilityFromRequires: true })
  assert.deepEqual(task.applicability, eligibility)
  assert.deepEqual(rawGoalById.get(skillGoalId)?.applicability, eligibility)
  const reviewed = { ...task,
    extendedData: { applicabilityMappingInheritance: 'boundary', applicabilityOverrides: eligibility },
    examData: { ...exam, reviewStatus: 'needs_review', reviewNote: row.reviewedNote },
  }
  assert.equal(w1RowDigest(reviewed), row.reviewedGoalSha256, goalId)
  assert.equal(w1RowDigest(task), row.releasedGoalSha256, goalId)
  assert.equal(w1RowDigest(exam), row.currentExamDataSha256, goalId)
  assert.deepEqual(assessmentReviewRevisions({ id: goalId, examData: exam }), row.currentReviewRevisions)
  const { maxPoints, passingPoints, steps } = exam.scoring
  assert.deepEqual([maxPoints, passingPoints], [row.maxPoints, row.passingPoints])
  assert.deepEqual(steps.map(step => step.points), row.pointsByStep)
  assert.equal(steps.reduce((sum, step) => sum + step.points, 0), maxPoints)
  for (const step of steps) assert(maxPoints - step.points < passingPoints, step.id)
  assert.equal(exam.sourceArtifactPath, row.sourceArtifact.path)
  const readText = (path: string) => readFileSync(resolve(repoRoot, path), 'utf8')
  assert.equal(sha256(readText(row.sourceArtifact.path)), row.sourceArtifact.sha256, row.sourceArtifact.path)
  assert.equal(sha256(readText(row.exercise.path)), acceptedExerciseSha256(row.exercise, readText), row.exercise.path)
  const practice = readJson<{ landscapeId: string; exercises: Array<{ goalId: string }> }>(row.exercise.path)
  assert.equal(practice.landscapeId, LANDSCAPE_ID)
  assert.deepEqual(practice.exercises.map(entry => entry.goalId), [skillGoalId])
}
// S1.07 has two new task identities. The earlier attempts and their reviews keep their own editions.
const accelerationReviewPath = 'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261216-acceleration-v1/assessment/graded-additions.actual.json'
assert.equal(w1Digest(readFileSync(resolve(repoRoot, accelerationReviewPath))),
  'fbaab7a17cbfa2235daf297a63d8a8c762b107f2047f6634015273ee894c8399')
type AccelerationTask = Omit<(typeof motionExtensions)[number], 'sectionGoalId' | 'deckGoalId'> & {
  reviewedFileSha256: string; independentReview: EvidenceFile; performances: string[]
  inverseStep: string; interpretationStep: string
  beforeTypesetting: Pick<(typeof motionExtensions)[number],
    'releasedGoalSha256' | 'currentExamDataSha256' | 'currentReviewRevisions' | 'sourceArtifact'> & { decks?: EvidenceFile[] }
}
const accelerationReview = readJson<{
  schemaVersion: number; reviewAuthority: string; humanApproval: boolean
  previousMaterialRegistrySha256: string; goalExercises: EvidenceFile[]
  additions: [AccelerationTask & { clusterGoalId: string; deckGoalId: string; cardId: string; decks: EvidenceFile[] }, AccelerationTask]
  typesetting: { reviewedTextByFormula: Record<string, string> }
}>(accelerationReviewPath)
assert.equal(accelerationReview.schemaVersion, 1)
assert.equal(accelerationReview.reviewAuthority, 'independent-ai-review')
assert.equal(accelerationReview.humanApproval, false)
// Replay the entire original receipt, including its independent reviews and source bindings.
const { typesetting, ...originalAccelerationReview } = accelerationReview
const originalAdditions = accelerationReview.additions.map(({ beforeTypesetting, ...row }) => ({ ...row, ...beforeTypesetting }))
assert.equal(sha256(JSON.stringify({ ...originalAccelerationReview, additions: originalAdditions }, null, 2) + '\n'),
  '4502a869d74464b7ac2a25c3389161113a18b39dc0fe0f72ad255f3662dde74a')
const usedAccelerationFormulas = new Set<string>()
function beforeAccelerationTypesetting(text: string): string {
  const original = text.replace(/\$\$[^$\n]+\$\$|\$[^$\n]+\$/gu, formula => {
    const reviewed = typesetting.reviewedTextByFormula[formula]
    assert(reviewed, formula)
    usedAccelerationFormulas.add(formula)
    return reviewed
  })
  assert(!original.includes('$'), text)
  return original
}
const [film, handover] = accelerationReview.additions
assert.deepEqual(accelerationReview.additions.map(row => [row.goalId, row.skillGoalId, row.performances]), [
  ['3c5bfda6-7bce-5857-ba47-51e2f367a034', '19872eeb-cfb0-5251-9a54-faaccb780fe1',
    ['intervals-and-speed', 'whole-interval', 'reversal-assumptions', 'initial-velocity', 'two-readings']],
  ['627f0953-1c61-5215-922e-158b39b78428', '262f807a-30d0-503e-986f-856cbd048e8e',
    ['velocity-laws', 'position-laws', 'handover', 'initial-setting', 'average-and-instantaneous']],
])
assert.deepEqual(goalById.get(film.clusterGoalId)?.contains, [film.skillGoalId, film.deckGoalId, film.goalId])
assert.deepEqual(parentIdsByChild.get(film.goalId), [film.clusterGoalId])
assert.deepEqual(goalById.get(film.deckGoalId)?.requires, [film.skillGoalId])
assert.deepEqual(parentIdsByChild.get(handover.goalId), ['65ddd780-0323-45d1-8f94-5e31bf28da23'])

function readAccelerationEvidence(file: EvidenceFile): string {
  const bytes = readFileSync(resolve(repoRoot, file.path))
  assert.equal(w1Digest(bytes), file.sha256, file.path)
  return bytes.toString('utf8')
}
for (const [i, row] of accelerationReview.additions.entries()) {
  const { goalId, skillGoalId } = row
  const name = row === film ? 'film' : 'handover'
  const task = rawGoalById.get(goalId)!
  const exam = task.examData as ExamData
  assert.deepEqual(task.requires, [skillGoalId])
  assert.deepEqual(exam.coveredGoalIds, [skillGoalId])
  assert.deepEqual(exam.coveredStrands, ['LI_BEWEGUNG'])
  assert.deepEqual(task.extendedData, { applicabilityMappingInheritance: 'boundary', applicabilityFromRequires: true })
  assert.deepEqual(task.applicability, rawGoalById.get(skillGoalId)?.applicability)
  assert.equal(exam.reviewStatus, 'released')
  // Undo the documented formula substitutions in both languages. From this release
  // back to the independently solved draft only status and note may differ.
  const prior = row.beforeTypesetting
  const original = structuredClone(exam)
  for (const key of ['taskContent', 'taskContentEn', 'solutionContent', 'solutionContentEn'] as const) {
    original[key] = beforeAccelerationTypesetting(exam[key]!)
  }
  for (const step of original.scoring.steps) {
    step.description = beforeAccelerationTypesetting(step.description)
    step.descriptionEn = beforeAccelerationTypesetting(step.descriptionEn!)
  }
  assert.equal(w1RowDigest({ ...task, examData: original }), prior.releasedGoalSha256, goalId)
  assert.equal(w1RowDigest(original), prior.currentExamDataSha256, goalId)
  assert.deepEqual(assessmentReviewRevisions({ id: goalId, examData: original }), prior.currentReviewRevisions)
  const draft = { ...task, examData: { ...original, reviewStatus: 'draft', reviewNote: row.reviewedNote } }
  assert.equal(w1RowDigest(draft), row.reviewedGoalSha256, goalId)
  assert.equal(sha256(JSON.stringify(draft, null, 2) + '\n'), row.reviewedFileSha256, goalId)
  assert.equal(w1RowDigest(task), row.releasedGoalSha256, goalId)
  assert.equal(w1RowDigest(exam), row.currentExamDataSha256, goalId)
  assert.deepEqual(assessmentReviewRevisions({ id: goalId, examData: exam }), row.currentReviewRevisions)
  assert.equal(exam.sourceArtifactPath, row.sourceArtifact.path)
  assert.deepEqual(row.exercise, accelerationReview.goalExercises[i])
  const receipt = readAccelerationEvidence(row.independentReview).split('\n')
  assert(receipt.includes(`${row.reviewedFileSha256}  ${name}.json`), goalId)
  assert(receipt.includes(`${row.exercise.sha256}  ../${row.exercise.path.split('/').at(-1)}`), goalId)
  if (row === film) {
    // The reviewed lesson predates the separately reviewed illustration.
    const lesson = { ...rawGoalById.get(skillGoalId) }
    delete lesson.resourceLinks
    assert(receipt.includes(`${sha256(JSON.stringify(lesson, null, 2) + '\n')}  mittlere.json`), skillGoalId)
    assert.equal(film.decks.length, 2)
    for (const file of film.decks) {
      const deck = JSON.parse(readAccelerationEvidence(file))
      const earlier = film.beforeTypesetting.decks?.find(old => old.path === file.path)
      assert(earlier)
      const originalDeck = structuredClone(deck)
      const [card] = originalDeck.cards
      card.front = beforeAccelerationTypesetting(card.front)
      // The earlier wording shared one unit between the two speeds.
      card.back = beforeAccelerationTypesetting(card.back).replace(/8 m\/s (auf|to) 3 m\/s/u, '8 $1 3 m/s')
      assert.equal(sha256(JSON.stringify(originalDeck, null, 2) + '\n'), earlier.sha256)
      assert(receipt.some(line => line.startsWith(earlier.sha256 + '  ') && line.endsWith('/' + file.path)), file.path)
      assert.deepEqual(deck.cards.map(({ id, originGoalIds }: { id: string; originGoalIds: string[] }) =>
        [id, originGoalIds]), [[film.cardId, [skillGoalId]]])
    }
  } else {
    assert(receipt.includes(`${prior.sourceArtifact.sha256}  handover.md`), goalId)
    // The handover review also covers both existing versions of the preceding exercise.
    for (const file of ['motion-acceleration.json', 'he-e1-accelerated-and-free-fall.json']) {
      const digest = correctedFromSha256('curricula/DE/Gymnasium/materials/physics/' + file,
        path => readFileSync(resolve(repoRoot, path), 'utf8'), accelerationCorrections)
      assert(receipt.includes(`${digest}  ../${file}`), file)
    }
  }

  const { maxPoints, passingPoints, steps } = exam.scoring
  assert.deepEqual([row.maxPoints, row.passingPoints, row.pointsByStep], [20, 17, [4, 4, 4, 4, 4]])
  assert.deepEqual([maxPoints, passingPoints, steps.map(step => step.points)], [row.maxPoints, row.passingPoints, row.pointsByStep])
  assert.deepEqual(steps.map(step => step.id), row.performances.map((_, j) => `${name}_${j + 1}`))
  assert.deepEqual([row.inverseStep, row.interpretationStep], [steps[3].id, steps[4].id])
  assert.equal(steps.reduce((sum, step) => sum + step.points, 0), maxPoints)
  for (const step of steps) assert(maxPoints - step.points < passingPoints, step.id)

  // Both blind sheets must match. In the source the common rule appears once per
  // language, while each criterion delivered to the coach carries its own copy.
  const source = readAccelerationEvidence(row.sourceArtifact)
  assert.equal(row.sourceArtifact.path, prior.sourceArtifact.path)
  assert.equal(sha256(beforeAccelerationTypesetting(source)), prior.sourceArtifact.sha256, goalId)
  const editions = source.trimEnd().split(/\n\n(?=# )/u)
  assert.equal(editions.length, 2)
  for (const [lang, suffix, heading, edition] of [
    ['de', '', 'Lösung und Bewertung', editions[0]], ['en', 'En', 'Solution and scoring', editions[1]],
  ] as const) {
    const prompt = exam[`taskContent${suffix}`]
    const solution = exam[`solutionContent${suffix}`]
    assert(prompt && solution, `${goalId} ${lang}`)
    assert.deepEqual(prompt.match(/\*\*[A-C]\.\*\*/gu), ['**A.**', '**B.**', '**C.**'])
    const sheet = `# ${task[`title${suffix}`]}\n\n${prompt}\n`
    assert(receipt.includes(`${sha256(beforeAccelerationTypesetting(sheet))}  ${name}-${lang}.md`), goalId)
    const prefix = `${sheet}\n## ${heading}\n\n${solution}\n\n`
    assert(edition.startsWith(prefix), `${goalId} ${lang}`)
    const [rule, ...criteria] = edition.slice(prefix.length).split('\n\n')
    assert.match(rule, lang === 'de' ? /entfallen alle 4 BE/u : /loses all 4 points|Award zero for the entire criterion/u)
    assert.deepEqual(criteria, [steps.map((step, j) => {
      const description = step[`description${suffix}`]
      assert(description && description.endsWith(' ' + rule), step.id)
      return `${j + 1}. ${description.slice(0, -rule.length - 1)}`
    }).join('\n')], `${goalId} ${lang}`)
  }
}
assert.deepEqual(usedAccelerationFormulas, new Set(Object.keys(typesetting.reviewedTextByFormula)))
const reviewedMotionTasks = [...motionExtensions, ...accelerationReview.additions]
// Actual blind review receipts bind exact scored payloads. A useful prerequisite
// or directly graded domain never implies a whole-goal or planning credit.
const currentExamEvidenceRoot = 'curricula/DE/Gymnasium/quality/assessment-review/physik/e1-current-assessments-20261124-v1/'
interface ActualExamReview {
  goalId: string; candidateDecision: string; recommendedRequires: string[]
  recommendedCoveredGoalIds: string[]; recommendedPassingPoints: number
}
function assertActualExamRounds(roundFolder: string, ids: string[]): Map<string, ActualExamReview[]> {
  const reviews = new Map<string, ActualExamReview[]>(ids.map(id => [id, []]))
  const threads: string[] = []
  for (const [round, model] of [['a', 'gpt-6.1-sol'], ['b', 'gpt-6.2-astra']]) {
    const dir = `${roundFolder}/round-${round}/`
    const run = readJson<{ model: string; reasoningEffort: string; threadId: string; exitCode: number
      sandbox: { type: string }; blindToOtherRun: boolean
      inputArtifacts: Array<{ path: string; sha256: string; capsulePath?: string }>
      outputArtifacts: Array<{ path: string; sha256: string }> }>(`${dir}run.actual.json`)
    assert.equal(run.model, model)
    assert.equal(run.reasoningEffort, 'ultra')
    assert.equal(run.sandbox.type, 'read-only')
    assert.equal(run.exitCode, 0)
    assert.equal(run.blindToOtherRun, true)
    threads.push(run.threadId)
    for (const artifact of [...run.inputArtifacts, ...run.outputArtifacts]) {
      const path = 'capsulePath' in artifact ? artifact.path : `${dir}${artifact.path}`
      assert.equal(createHash('sha256').update(readFileSync(resolve(repoRoot, path))).digest('hex'), artifact.sha256,
        `${dir}: actual review artifact changed: ${artifact.path}`)
    }
    const events = readFileSync(resolve(repoRoot, `${dir}events.jsonl`), 'utf8').trim().split('\n')
      .map(line => JSON.parse(line) as { type: string; thread_id?: string })
    assert.equal(events[0].thread_id, run.threadId)
    assert.equal(events.at(-1)?.type, 'turn.completed')
    const result = readJson<{ reviews: ActualExamReview[] }>(`${dir}response.json`)
    for (const id of ids) {
      const row = result.reviews.filter(review => review.goalId === id)
      assert.equal(row.length, 1)
      reviews.get(id)!.push(row[0])
    }
  }
  assert.notEqual(threads[0], threads[1], 'independent review sessions must be disjoint')
  return reviews
}
const mpId = '2b9e565f-d9b4-5e23-b5b7-b7977cecff06'
const mpReviewRows = assertActualExamRounds(currentExamEvidenceRoot + 'round1', [mpId]).get(mpId)!
const mpReceipt = readJson<{ status: string; currentGoalPath: string; currentRawSha256: string }>(
  `${currentExamEvidenceRoot}mp-current/activation.actual.json`)
assert.equal(mpReceipt.status, 'APPLIED_REVIEWED_CONTENT_WITH_OPEN_CQR203_COVERAGE_GATE')
assert.equal(sha256(readFileSync(resolve(repoRoot, mpReceipt.currentGoalPath), 'utf8')), mpReceipt.currentRawSha256)
const mpCurrent = rawGoalById.get(mpId)!
assert.deepEqual(mpCurrent, {
  ...readJson<Record<string, unknown>>(mpReceipt.currentGoalPath),
  applicability: {},
  extendedData: { applicabilityProjection: 'excluded', applicabilityMappingInheritance: 'boundary' },
}, 'historical passes retain the entire original reviewed exam and scoring contract')
const proposedMpId = '05cfd298-cb80-54c4-a898-b521ef270843'
assert(!rawGoalById.has(proposedMpId), 'both final reviews require a rubric revision before this identity can be offered')
const mpDispositionDirectory = 'curricula/DE/Gymnasium/quality/assessment-review/physik/stage-source-route-repair-20261117-v1/e1-proposal-review-20261124/mp-revised-edition-v2'
for (const round of ['a', 'b']) {
  const result = readJson<{
    exactProposalDecision: string
    recommendedCoveredGoalIds: string[]
    semanticKindReviews: Array<{ scenario: string; goalId: string; semanticKind: string }>
  }>(`${mpDispositionDirectory}/round-${round}/response.json`)
  assert.equal(result.exactProposalDecision, 'revise')
  assert.deepEqual(result.recommendedCoveredGoalIds, [])
  const retained = result.semanticKindReviews.filter(row => row.scenario === 'STOP_NO_SUCCESSOR')
  assert.deepEqual(new Set(retained.map(row => row.goalId)), new Set([
    mpId, '151edbf8-eb68-5ef7-8786-43e56a281b0b', '424b07df-bf66-5d7f-99f5-f28b32ad1f22',
  ]))
  assert(retained.every(row => row.semanticKind === 'practiceAssessment'))
}
const mpParents = rawLandscape.goals.filter(goal => Array.isArray(goal.contains) && goal.contains.includes(mpId))
assert.deepEqual(mpParents.map(goal => goal.id), ['151edbf8-eb68-5ef7-8786-43e56a281b0b'])
assert.deepEqual(mpCurrent.requires, ['89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2', 'd6dc0e02-831d-4894-a61a-852bcc74f147'])
const mpExam = mpCurrent.examData as ExamData
assert.deepEqual(mpExam.coveredGoalIds, [])
assert.equal(mpExam.scoring!.maxPoints, 30)
assert.equal(mpExam.scoring!.passingPoints, 18)
for (const review of mpReviewRows) {
  assert.equal(review.candidateDecision, 'accept')
  assert.deepEqual(review.recommendedRequires, mpCurrent.requires)
  assert.deepEqual(review.recommendedCoveredGoalIds, [])
  assert.equal(review.recommendedPassingPoints, 18)
}
assertReviewedPreparation(mpId, ['89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2', 'd6dc0e02-831d-4894-a61a-852bcc74f147'])
const mpNativeGate = readJson<{ emptyMpCoverage: { id: string; status: string; details: string[] } }>(
  `${currentExamEvidenceRoot}native-contract/mp-empty-native.actual.json`)
assert.equal(mpNativeGate.emptyMpCoverage.id, 'CQR-203')
assert.equal(mpNativeGate.emptyMpCoverage.status, 'warn', 'an honest uncovered practice score must retain its native open coverage gate')
assert(mpNativeGate.emptyMpCoverage.details.some(detail => detail.includes(mpId) && detail.includes('missing coveredGoalIds')))
interface CurrentExamActivation {
  goals: Array<{ goalId: string; before: { path: string; sha256: string }
    reviewedCandidate: { path: string; sha256: string }; current: { path: string; sha256: string }
    postReviewMetadataOnlyDelta: string[] }>
}
interface PartialCreditDecision {
  goalId: string
  candidate: { path: string; sha256: string }
  currentGoalComparedTo: { path: string; sha256: string }
  reviewReceipts: Array<{ path: string; sha256: string }>
  judgments: Array<{ round: string; decision: string; eligibleForActivation: boolean; validationFindings: string[] }>
  eligibleForActivation: boolean
}
interface PartialCreditGrade {
  submissionId: string
  demonstratedCore: boolean
  scores: Array<{ criterionId: string; pointsAwarded: number }>
  total: number
  passes: boolean
}

function bindPartialCreditSuccessor(
  original: Record<string, unknown> & { examData: ExamData },
  id: string,
  dispositionPath: string,
  dispositionSha: string,
) {
  const directory = dispositionPath.slice(0, dispositionPath.lastIndexOf('/'))
  assert.equal(sha256(readFileSync(resolve(repoRoot, dispositionPath), 'utf8')), dispositionSha)
  const receipt = readJson<PartialCreditDecision>(dispositionPath)
  assert.equal(receipt.goalId, id)
  assert(receipt.eligibleForActivation)
  assert.deepEqual(receipt.judgments.map(r => r.round), ['a', 'b'])
  assert(receipt.judgments.every(r => r.decision === 'accept' && r.eligibleForActivation && !r.validationFindings.length))
  assert.deepEqual(receipt.reviewReceipts.map(row => row.path), ['a', 'b'].map(letter =>
    `${directory}/round-${letter}/run.actual.json`))
  for (const artifact of [receipt.currentGoalComparedTo, receipt.candidate, ...receipt.reviewReceipts]) {
    assert.equal(sha256(readFileSync(resolve(repoRoot, artifact.path), 'utf8')), artifact.sha256)
  }
  assert.deepEqual(readJson(receipt.currentGoalComparedTo.path), original)
  const current = readJson<typeof original>(receipt.candidate.path)
  const newEdition = id === currentThrowExamId
  assert.equal(original.id, newEdition ? historicalThrowExamId : id)
  assert.deepEqual({ ...original, id, examData: undefined }, { ...current, examData: undefined })
  if (newEdition) {
    for (const field of ['taskContent', 'taskContentEn'] as const) {
      const previousParts = original.examData[field]!.split('\n6. ')
      const currentParts = current.examData[field]!.split('\n6. ')
      assert.equal(previousParts.length, 2)
      assert.equal(currentParts.length, 2)
      assert.equal(currentParts[0], previousParts[0], 'the approved revision is confined to task 6')
      assert.notEqual(currentParts[1], previousParts[1])
    }
  }
  const scoring = current.examData.scoring
  assert(scoring && original.examData.scoring)
  assert.deepEqual({ ...current.examData, scoring: original.examData.scoring,
    ...(newEdition ? { taskContent: original.examData.taskContent, taskContentEn: original.examData.taskContentEn } : {}),
    solutionContent: original.examData.solutionContent, solutionContentEn: original.examData.solutionContentEn,
    ...(Object.hasOwn(original.examData, 'reviewNote') ? { reviewNote: original.examData.reviewNote } : {}) }, original.examData)
  assert.equal(scoring.maxPoints, original.examData.scoring.maxPoints)
  assert(scoring.passingPoints > 0 && scoring.passingPoints < scoring.maxPoints)
  const reviews = assertActualExamRounds(directory, [id]).get(id)!
  for (const [i, review] of reviews.entries()) {
    assert.equal(review.candidateDecision, 'accept')
    assert.deepEqual(review.recommendedRequires, current.requires)
    assert.deepEqual(review.recommendedCoveredGoalIds, current.examData.coveredGoalIds)
    assert.equal(review.recommendedPassingPoints, scoring.passingPoints)
    const letter = ['a', 'b'][i]
    const input = readJson<{ original: unknown; candidate: unknown }>(`${directory}/round-${letter}/canonical-input.json`)
    assert.deepEqual(input.original, original)
    assert.deepEqual(input.candidate, current)
    const delivery = readJson<{ reviews: Array<{ goalId: string; gradedSubmissions: PartialCreditGrade[] }> }>(
      `${directory}/round-${letter}/response.json`)
    const graded = delivery.reviews.find(r => r.goalId === id)!.gradedSubmissions
    assert.equal(graded.length, 2)
    assert.deepEqual(graded.map(g => g.submissionId).sort(), ['X', 'Y'])
    for (const grade of graded) {
      assert.deepEqual(grade.scores.map(row => row.criterionId).sort(), scoring.steps.map(step => step.id).sort())
      for (const row of grade.scores) {
        const step = scoring.steps.find(item => item.id === row.criterionId)!
        assert(Number.isFinite(row.pointsAwarded) && row.pointsAwarded >= 0 && row.pointsAwarded <= step.points)
      }
      assert.equal(grade.total, grade.scores.reduce((n, row) => n + row.pointsAwarded, 0))
      assert.equal(grade.passes, grade.total >= scoring.passingPoints)
      assert.equal(grade.demonstratedCore, grade.submissionId === (letter === 'a' ? 'X' : 'Y'))
      assert.equal(grade.passes, grade.demonstratedCore)
    }
  }
  return current
}

const partialCreditRounds = new Map<string, { version: string; dispositionSha256: string }>([
  ['dfd2628f-b44e-51b3-86e8-99158861be8c', { version: 'v4', dispositionSha256: 'f9ce0fd729a8f6a9bea3385bb2dcbdf7cb454aeb149a8a0a455bfdddabf7419b' }],
  ['a8dc0290-9f80-5763-8943-e16b8d2aa860', { version: 'v3', dispositionSha256: '7bd9a1fc4d27b7085b156a57dcca7d09a9f8a76990bfaac91681974bd58c0e7c' }],
  ['4ea1b93f-2dba-59ac-87ab-29af6c55cc37', { version: 'v4', dispositionSha256: 'fa55c7b482804b78fb1779ce07de652b9bdd5bb9046b5d618afb644a14ad9877' }],
])
const ffxBindingRoot = 'curricula/DE/Gymnasium/quality/assessment-review/physik/e1-ffx-zwei-messreihen-20261125-v2/'
const ffxSuccessor = readJson<{reviewPath: string; original: {path: string; sha256: string}; candidate: {path: string; sha256: string};
  supersedes: {path: string; sha256: string}}>(ffxBindingRoot + 'accepted.actual.json')
execFileSync('python3', [resolve(repoRoot, ffxBindingRoot, 'verify.py')], {cwd: repoRoot})
assert.equal(ffxSuccessor.supersedes.path, 'curricula/DE/Gymnasium/quality/assessment-review/physik/e1-ffx-zwei-messreihen-20261125-v1/parked.actual.json')
assert.equal(sha256(readFileSync(resolve(repoRoot, ffxSuccessor.supersedes.path), 'utf8')), ffxSuccessor.supersedes.sha256)
const ffxGoalId = 'f41e4e30-794e-5ce4-ba5e-cc72712cd691'
const acceptedFfxGoal = readJson<Record<string, unknown>>(ffxBindingRoot + ffxSuccessor.candidate.path)
assert.deepEqual(rawGoalById.get(ffxGoalId), acceptedFfxGoal, 'live scored goal must be the candidate both markers accepted')
assert.equal(ffxSuccessor.original.path, ffxSuccessor.reviewPath + '/original.goal.json')
const originalFfxBytes = readFileSync(resolve(repoRoot, ffxBindingRoot + ffxSuccessor.original.path), 'utf8')
assert.equal(sha256(originalFfxBytes), 'c7e5d36026233cd6d79d6226c4b8e2101e96774e8e1201b6123f2f79c05100e4')
assert.equal(ffxSuccessor.original.sha256, sha256(originalFfxBytes))
const arrowPayloadsPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-directed-quantity-arrows-20261126-v1/consumers/assessment-prerequisite-payloads.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, arrowPayloadsPath), 'utf8')), 'd3aaa22c3396e013e14d60289dd03ba132bbfac5fbbe1b987ca83e39a2e45a63')
const arrowInputRecords = readJson<{ records: Array<{goalId: string; before: Record<string, unknown> & {requires: string[]}; after: Record<string, unknown>}> }>(arrowPayloadsPath).records
assert.equal(arrowInputRecords.length, 14)
const arrowAssessmentReviewPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-directed-quantity-arrows-20261126-v1/consumers/assessment-prerequisite-review.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, arrowAssessmentReviewPath), 'utf8')), 'baba9ab4e50ef9f4d295326d270cc78b480649cadfca4c5c9d13815a63845448')
const arrowAssessmentReview = readJson<{ independentSourceReports: Array<{path: string; sha256: string}>; records: Array<{goalId: string}> }>(arrowAssessmentReviewPath)
assert.equal(arrowAssessmentReview.independentSourceReports.length, 2)
for (const report of arrowAssessmentReview.independentSourceReports) {
  assert.equal(sha256(readFileSync(resolve(repoRoot, report.path), 'utf8')), report.sha256)
}
assert.deepEqual(arrowAssessmentReview.records.map(row => row.goalId), arrowInputRecords.map(row => row.goalId))
assert.equal(new Set(arrowInputRecords.map(row => row.goalId)).size, 14)
const beforeFfx = new Map(rawGoalById)
for (const row of arrowInputRecords) {
  assert.equal(row.goalId, row.before.id)
  assert.deepEqual(row.after, {...row.before, requires: [...row.before.requires, DIRECTED_QUANTITY_GOAL_ID]})
  if (row.goalId === 'b1808b4c-5e02-5e1f-831f-47ee126e00ee') {
    // The cycling task still needs both reviewed seeds. The derivation now
    // uses velocity arrows, so a second direct edge would violate G17.
    const application = 'accb1d9e-cd48-5983-bcef-9b9bca4a9114'
    const derivation = 'e918b31f-6f39-5dee-ade6-3617080fb24f'
    assert.deepEqual(row.before.requires, [application])
    assert.deepEqual(rawGoalById.get(row.goalId), row.before)
    assert.deepEqual(rawGoalById.get(application)?.requires, [derivation])
    assert((rawGoalById.get(derivation)?.requires as string[]).includes(DIRECTED_QUANTITY_GOAL_ID))
  } else if (row.goalId === '449d9732-a869-5126-8879-564da5c3d263') {
    // Bavaria names no goal this plank task examines (applicability review of
    // 25 Dec 2026). The task itself is unchanged.
    const lands = (row.after.applicability as {jurisdiction: string[]}).jurisdiction
    assert(lands.includes('DE-BY'))
    const jurisdiction = lands.filter(land => land !== 'DE-BY')
    assert.deepEqual(rawGoalById.get(row.goalId), {
      ...row.after,
      applicability: {jurisdiction},
      extendedData: {applicabilityMappingInheritance: 'boundary', applicabilityOverrides: {jurisdiction}},
    })
  } else {
    assert.deepEqual(row.after, rawGoalById.get(row.goalId), row.goalId)
  }
  beforeFfx.set(row.goalId, row.before)
}
beforeFfx.set(ffxGoalId, JSON.parse(originalFfxBytes))
const beforeHeadings = beforeReleasedMarkingHeadings(repoRoot, beforeFfx)
const negativePowers = '26f668a0-6425-5466-9cf7-6295dd189005'
const scientificNotation = 'e331a425-e9c6-46eb-89cb-dedf72857974'
const naturalPowers = 'd658e26a-e351-4bca-824e-f346deaa87c5'
// The November rounds compared three covered goals and the throw preparation
// with their own editions. Pin the five live rows and replay those exact inputs
// on a copy. Neither the live closure nor the current release is rewritten.
const e1ReviewGoals = new Map(beforeHeadings)
// Keep the November scoring review on its own mathematics graph. The
// course replay verifies both full catalog hashes before returning a copy.
const mathBeforeCourse = replayMathCoursePrerequisites(
  goalsBeforeEnglishImages(projectOutLearningUnits(rawMathLandscape as unknown as SkillLandscape)),
  readJson('app/scripts/config/math-course-prerequisite-replay-20261217.json'))
const preparationBeforeCourse = {
  ...preparationLandscape,
  goals: [...(rawLandscape as unknown as SkillLandscape).goals, ...mathBeforeCourse.goals,
    ...(rawChemistryLandscape as unknown as SkillLandscape).goals],
}
const e1ReviewPreparation = new Map(preparationBeforeCourse.goals.map(goal =>
  [goal.id, goal as unknown as Record<string, unknown>]))
{
  // The lower secondary course of 25 Dec 2026 changes today's throw path: Pythagoras requires square roots,
  // which keeps the powers and adds the rules behind them, and four goals no later step uses have left.
  const throwGoal = '0fee53f2-1c02-5b12-9b6c-aa9fa462d921'
  const earlier = collectWholeMaterialPrerequisiteClosure(preparationBeforeCourse, throwGoal)
  const now = collectWholeMaterialPrerequisiteClosure(preparationLandscape, throwGoal)
  assert.deepEqual([...earlier.unresolvedReferences, ...now.unresolvedReferences], [])
  for (const id of [negativePowers, scientificNotation, naturalPowers]) assert(earlier.atomicGoalIds.has(id), id)
  for (const id of ['1a25ef44-f310-4c23-9ba8-44baec60d3b0', '02013455-72a0-5213-9509-ed77f7ede62b',
    'b5de0574-93ed-409c-80ee-312211420cd6', '2ae76eae-799c-463e-9ec9-82327f8209a8']) {
    assert(earlier.atomicGoalIds.delete(id), id)
  }
  for (const id of ['f8704a7b-e93d-4e32-b0f9-1b171545fe28', '6596405a-9728-41df-9163-53670ec2a937',
    '2c4830e6-a8d5-48d0-9202-3b7d18a419c2', 'fd860da9-73ba-47cd-a1a8-452424915a80',
    'f39c49c7-003b-471a-a33e-6cfea1d7b7b1', '0bd7dc9b-c7f9-52e6-b374-a019edfd821c']) {
    assert(!earlier.atomicGoalIds.has(id), id)
    earlier.atomicGoalIds.add(id)
  }
  assert.deepEqual(now.atomicGoalIds, earlier.atomicGoalIds, 'current horizontal throw preparation')
  const covered = [
    ['4a2bf015-052b-4af0-aed7-324259fa1a8a', 'dfd2628f-b44e-51b3-86e8-99158861be8c/v4'],
    ['e4b38061-1f28-43ad-8371-a3e7c0e81856', 'a8dc0290-9f80-5763-8943-e16b8d2aa860/v8'],
    ['d6dc0e02-831d-4894-a61a-852bcc74f147', currentThrowExamId + '/v5'],
  ] as const
  const vertical = 'c5807a37-129e-5df6-8989-482bc7f5683e'
  const ids = [...covered.map(([id]) => id), handover.skillGoalId, vertical]
  // Only the English texts of two pictures were completed since. The rows carry the texts of the pinned edition here.
  const { previousImageTextsByGoalId = {} } = readJson<{ previousImageTextsByGoalId?: ImageTextsByGoalId }>(
    'scripts/config/physics-course-assessment-replay-20261217.json')
  assert.equal(w1RowDigest(ids.map(id => {
    const goal = goalBeforeEnglishImage(rawGoalById.get(id)!), earlier = previousImageTextsByGoalId[id]
    return earlier ? withEarlierImageTexts(goal, earlier) : goal
  })), '643f0bf70d7ddd3b4353305ea906061a70017d69071e058e2bc42438305c7202')
  for (const [id, attempt] of covered) {
    const { directGoals } = readJson<{ directGoals: Array<{ id: string }> }>(
      `${achievableReviewRoot}/${attempt}/round-a/canonical-input.json`)
    const prior = directGoals.find(g => g.id === id)
    assert(prior, id)
    e1ReviewGoals.set(id, { ...beforeHeadings.get(id)!, ...prior })
  }
  for (const id of [handover.skillGoalId, vertical]) {
    const goal = beforeHeadings.get(id)!
    e1ReviewGoals.set(id, { ...goal, requires: (goal.requires as string[]).slice(0, -1) })
  }
  // Resource links are outside both scoring capsules. The pinned rows above include them.
  assert.equal(w1RowDigest(ids.map(id => {
    const goal = { ...e1ReviewGoals.get(id)! }
    delete goal.resourceLinks
    return goal
  })), '595bbd80cea924484e62f0702c78e128dc5680e1b625e51a732b32f540fb2784')
  for (const id of [covered[1][0], handover.skillGoalId]) e1ReviewPreparation.set(id, e1ReviewGoals.get(id)!)
}
const priorAchievableGoals = verifiedCoachScoringReviewChain(repoRoot, e1ReviewGoals, canonicalJson, e1ReviewPreparation)
// The last reviewed experimental rubric had one dissent. Its complete scored payload must fail activation.
const withParkedExperiment = new Map(e1ReviewGoals)
withParkedExperiment.set(ffxGoalId, readJson<Record<string, unknown>>(
  `${achievableReviewRoot}/${ffxGoalId}/v24/candidate.goal.json`,
))
assert.throws(() => verifiedCoachScoringReviewChain(repoRoot, withParkedExperiment, canonicalJson, e1ReviewPreparation),
  new RegExp(ffxGoalId + ': changed without two accepted reviews'))
const currentReviewedExams = new Map<string, { before: object; current: object }>()
function bindCurrentAssessmentSuccessors(round: string, expectedHashes: Record<string, string>): void {
  const rows = assertActualExamRounds(currentExamEvidenceRoot + round, Object.keys(expectedHashes))
  const receipt = readJson<CurrentExamActivation>(`${currentExamEvidenceRoot}${round}-activation.actual.json`)
  for (const [id, expectedHash] of Object.entries(expectedHashes)) {
    const binding = receipt.goals.find(row => row.goalId === id)
    assert(binding, `${id}: exact activation binding required`)
    for (const artifact of [binding.before, binding.reviewedCandidate, binding.current]) {
      assert.equal(sha256(readFileSync(resolve(repoRoot, artifact.path), 'utf8')), artifact.sha256)
    }
    assert.equal(binding.current.sha256, expectedHash, `${id}: unreviewed scored payload mutation`)
    const before = readJson<Record<string, unknown>>(binding.before.path)
    const candidate = readJson<Record<string, unknown> & { examData: ExamData }>(binding.reviewedCandidate.path)
    const current = readJson<Record<string, unknown> & { examData: ExamData }>(binding.current.path)
    const expected = structuredClone(candidate)
    if (id === '4ea1b93f-2dba-59ac-87ab-29af6c55cc37') {
      assert.deepEqual(binding.postReviewMetadataOnlyDelta, ['examData.reviewStatus', 'examData.reviewNote'])
      assert.equal(current.examData.reviewStatus, 'released')
      expected.examData.reviewStatus = current.examData.reviewStatus
      expected.examData.reviewNote = current.examData.reviewNote
    } else assert.deepEqual(binding.postReviewMetadataOnlyDelta, [])
    assert.deepEqual(current, expected, `${id}: only declared release metadata may follow exact reviewed scoring`)
    for (const review of rows.get(id)!) {
      assert.equal(review.candidateDecision, 'accept')
      assert.deepEqual(review.recommendedRequires, current.requires)
      assert.deepEqual(review.recommendedCoveredGoalIds, current.examData.coveredGoalIds)
      assert.equal(review.recommendedPassingPoints, current.examData.scoring!.passingPoints)
    }
    const partial = partialCreditRounds.get(id)
    if (id === historicalThrowExamId) {
      const successor = bindPartialCreditSuccessor(current, currentThrowExamId,
        'curricula/DE/Gymnasium/quality/assessment-review/physik/e1-partial-credit-20261124-v1/6ea3fb3c-abdc-568f-ab13-97c36dc274e4/v2-new-identity/review-disposition.actual.json',
        '1c3657ba3883f9bc39b6c92c557dc191c317c69bf5f219126471331b243f4dde')
      const formerPublishedGoal = readJson<Record<string, unknown>>(
        'contracts/stage-plan-review-evidence/2026-11-24/e1-zb-assessment-identity/historical-base22.goal.json')
      assert.deepEqual(formerPublishedGoal.requires, ['e4b38061-1f28-43ad-8371-a3e7c0e81856'])
      assert.deepEqual(rawGoalById.get(id), {
        ...formerPublishedGoal, requires: ['89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2'], applicability: {},
        extendedData: { applicabilityProjection: 'excluded', applicabilityMappingInheritance: 'boundary' },
      })
      assert.deepEqual(parentIdsByChild.get(id), ['151edbf8-eb68-5ef7-8786-43e56a281b0b'])
      assert.deepEqual(priorAchievableGoals.get(currentThrowExamId), successor)
      assert.deepEqual(parentIdsByChild.get(currentThrowExamId), ['424b07df-bf66-5d7f-99f5-f28b32ad1f22'])
      currentReviewedExams.set(id, { before, current: rawGoalById.get(currentThrowExamId)! })
      continue
    }
    const active = partial
      ? bindPartialCreditSuccessor(current, id,
        `curricula/DE/Gymnasium/quality/assessment-review/physik/e1-partial-credit-20261124-v1/${id}/${partial.version}/review-disposition.actual.json`,
        partial.dispositionSha256)
      : current
    assert.deepEqual(priorAchievableGoals.get(id) ?? rawGoalById.get(id), active)
    currentReviewedExams.set(id, { before, current: rawGoalById.get(id)! })
  }
}
bindCurrentAssessmentSuccessors('round3', {
  'a8dc0290-9f80-5763-8943-e16b8d2aa860': '78fc60eb42b54c884c7a8499ab549b028455a41cffc505c820b01583639f80db',
  'dfd2628f-b44e-51b3-86e8-99158861be8c': '3d698f7e9c16a0e7837be0b796e8e1cc8d92c99cd16960e4946f8968303a72ea',
  '6ea3fb3c-abdc-568f-ab13-97c36dc274e4': '7403d384a8e1b459410f1f545d1b9cefb0469cceef70663743bbc797ec65b874',
})
bindCurrentAssessmentSuccessors('round2', {
  'f13ca187-b680-5f47-b4ad-76bd474bd8a2': 'e12d8bcafaa2bcd824b76bbab56e63ed7d3ef87044eafaa24f30f877a4e3683f',
  '4ea1b93f-2dba-59ac-87ab-29af6c55cc37': 'aa29afc76356544e72b2deafc87cbe175d907592c17a7e94cb40644e6ceddcb6',
  'f41e4e30-794e-5ce4-ba5e-cc72712cd691': 'c7e5d36026233cd6d79d6226c4b8e2101e96774e8e1201b6123f2f79c05100e4',
})
// These assertions reproduce the predecessor's grading. The successor gate above scores every audit submission.
const dfdExam = priorAchievableGoals.get('dfd2628f-b44e-51b3-86e8-99158861be8c')!.examData
assert.deepEqual(dfdExam.coveredGoalIds, ['4a2bf015-052b-4af0-aed7-324259fa1a8a'])
assert.equal(dfdExam.scoring.maxPoints, 16)
assert.equal(dfdExam.scoring.passingPoints, 15.5)
for (const step of dfdExam.scoring.steps) assert(dfdExam.scoring.maxPoints - step.points < dfdExam.scoring.passingPoints,
  'DFD cannot pass while omitting its traffic assessment or projectile part')
const nvxId = '4ea1b93f-2dba-59ac-87ab-29af6c55cc37'
const nvxGoal = rawGoalById.get(nvxId)!
const nvxExam = priorAchievableGoals.get(nvxId)!.examData
assert.deepEqual(nvxGoal.requires, ['0fee53f2-1c02-5b12-9b6c-aa9fa462d921', DIRECTED_QUANTITY_GOAL_ID])
assertReviewedPreparation(nvxId, ['0fee53f2-1c02-5b12-9b6c-aa9fa462d921', DIRECTED_QUANTITY_GOAL_ID])
assert.deepEqual(nvxExam.coveredGoalIds, ['0fee53f2-1c02-5b12-9b6c-aa9fa462d921'], 'using assigned frames does not assess BZ frame selection')
assert.equal(nvxExam.scoring!.maxPoints, 16)
assert.equal(nvxExam.scoring!.passingPoints, 15.5)
for (const step of nvxExam.scoring!.steps) assert(nvxExam.scoring!.maxPoints - step.points < nvxExam.scoring!.passingPoints,
  'NVX cannot pass while omitting a scored vector or assigned-frame performance')
const ownTaskActivation = readJson<{ tasks: Array<{
  id: string; releasedPath: string; releasedSha256: string; contentReview: string
  sourceArtifactPath: string; sourceArtifactSha256: string; offeredJurisdictions: string[]
}> }>('curricula/DE/Gymnasium/quality/assessment-review/physik/stage-source-route-repair-20261117-v1/nine-offers-activation.actual.json')
const coveredStrandsFollowup = readJson<{
  schema: string; status: string; independentPriorApproval: { reviewer: string }
  changes: Array<{ goalId: string; beforeGoalPath: string; beforeGoalSha256: string
    currentGoalPath: string; currentGoalSha256: string
    allowedDelta: { path: string; before: string[]; after: string[] } }>
}>('curricula/DE/Gymnasium/quality/assessment-review/physik/stage-source-route-repair-20261117-v1/metadata-followup/covered-strands-20261117-v1.actual.json')
assert.equal(coveredStrandsFollowup.schema, 'metadata-only-assessment-covered-strands-followup-v1')
assert.equal(coveredStrandsFollowup.status, 'APPLIED_APPROVED_METADATA_ONLY')
assert.equal(coveredStrandsFollowup.independentPriorApproval.reviewer, '/root')
assert.deepEqual(coveredStrandsFollowup.changes.map(change => change.goalId).sort(compareCodePoints), [
  'a8dc0290-9f80-5763-8943-e16b8d2aa860', '7cfaf48e-e420-5c09-8ec2-932f0dba4d08',
  'f41e4e30-794e-5ce4-ba5e-cc72712cd691',
].sort(compareCodePoints))
// Validate the historical strand-only payload first, then apply the two
// independently reviewed E.1 changes to a copy. Every other field stays pinned.
const saxonAccelerationExam = 'a8dc0290-9f80-5763-8943-e16b8d2aa860'
const saxonFreeFallExam = ffxGoalId
const e1StageReview = readJson<{ schema: string; status: string; goalBindings: Array<{
  goalId: string; currentGoalPath: string; currentGoalSha256: string; previousGoalPath: string; previousGoalSha256: string
  allowedDeltas: Array<{ path: string; before: string[]; after: string[] }>; reviewScope: { jurisdictions: string[] }
}> }>('curricula/DE/Gymnasium/quality/assessment-review/physik/stage-source-route-repair-20261117-v1/e1-stage-20261124/sn/review.actual.json')
assert.equal(e1StageReview.schema, 'independent-e1-saxon-source-stage-assessment-supersession-v1')
assert.equal(e1StageReview.status, 'PASS')
assert.deepEqual(e1StageReview.goalBindings.map(row => row.goalId).sort(compareCodePoints), [saxonAccelerationExam, saxonFreeFallExam])
const currentRelease = (id: string, historical: object): object => {
  const row = e1StageReview.goalBindings.find(binding => binding.goalId === id)
  if (!row) return historical
  const previous = coveredStrandsFollowup.changes.find(change => change.goalId === id)!
  assert.equal(row.previousGoalPath, previous.currentGoalPath)
  assert.equal(row.previousGoalSha256, previous.currentGoalSha256)
  assert.deepEqual(historical, readJson(row.previousGoalPath))
  assert.deepEqual(row.reviewScope.jurisdictions, ['DE-SN'])
  const deltas = id === saxonAccelerationExam
    ? [{ path: 'requires', before: ['e4b38061-1f28-43ad-8371-a3e7c0e81856'], after: ['262f807a-30d0-503e-986f-856cbd048e8e'] }]
    : ['applicability.jurisdiction', 'extendedData.applicabilityOverrides.jurisdiction'].map(path => ({ path, before: ['DE-SN'], after: ['DE-HE', 'DE-SN'] }))
  assert.deepEqual(row.allowedDeltas, deltas)
  const expected = structuredClone(historical) as Record<string, unknown>
  for (const delta of deltas) {
    const keys = delta.path.split('.')
    const field = keys.pop()!
    const parent = keys.reduce((node, key) => node[key] as Record<string, unknown>, expected)
    assert.deepEqual(parent[field], delta.before)
    parent[field] = delta.after
  }
  assert.equal(sha256(readFileSync(resolve(repoRoot, row.currentGoalPath), 'utf8')), row.currentGoalSha256)
  assert.deepEqual(readJson(row.currentGoalPath), expected)
  const successor = currentReviewedExams.get(id)
  if (successor) {
    assert.deepEqual(successor.before, expected, `${id}: successor must start at the exact immutable Task4 payload`)
    return successor.current
  }
  return expected
}
for (const change of coveredStrandsFollowup.changes) {
  assert.deepEqual(change.allowedDelta, { path: 'examData.coveredStrands', before: [], after: ['LI_BEWEGUNG'] })
  assert.equal(sha256(readFileSync(resolve(repoRoot, change.beforeGoalPath), 'utf8')), change.beforeGoalSha256)
  assert.equal(sha256(readFileSync(resolve(repoRoot, change.currentGoalPath), 'utf8')), change.currentGoalSha256)
  const expected = readJson<{ examData: { coveredStrands: string[] } }>(change.beforeGoalPath)
  assert.deepEqual(expected.examData.coveredStrands, [])
  expected.examData.coveredStrands = ['LI_BEWEGUNG']
  assert.deepEqual(readJson(change.currentGoalPath), expected, `${change.goalId}: no other field may change in the followup`)
  assert.deepEqual(rawGoalById.get(change.goalId), currentRelease(change.goalId, expected), `${change.goalId}: exact separately approved current payload`)
}
assert.deepEqual(ownTaskActivation.tasks.map(task => task.id).sort(compareCodePoints), [
  '3b7b2b62-e39c-5936-b0d8-5406206e57b6', '57a03b38-5ec5-5e4f-b71a-4024bab1584c',
  '797f5e93-b5fd-5ee3-9fb2-fcc9e1d12a00', '7cfaf48e-e420-5c09-8ec2-932f0dba4d08',
  '884bd99b-2373-5174-af7c-c6813b91bd93', 'bff1d8b0-fe2e-52e6-a467-dd0b6a1a4a04',
  'e6a89922-75ce-53dd-9e7b-3a683398431c', 'f41e4e30-794e-5ce4-ba5e-cc72712cd691',
  'f602680f-ea75-5bed-ae87-72f6be34a99b',
].sort(compareCodePoints), 'exact nine independently reviewed own task offerings')
for (const row of ownTaskActivation.tasks) {
  const task = rawGoalById.get(row.id)
  assert(task, `${row.id}: released own assessment exists`)
  const acceptedRelease = readJson<{ examData: { coveredStrands: string[] } }>(row.releasedPath)
  const followup = coveredStrandsFollowup.changes.find(change => change.goalId === row.id)
  if (followup) {
    assert.deepEqual(acceptedRelease, readJson(followup.beforeGoalPath), `${row.id}: followup starts at the exact original release`)
    acceptedRelease.examData.coveredStrands = ['LI_BEWEGUNG']
  }
  assert.deepEqual(task, currentRelease(row.id, acceptedRelease), `${row.id}: exact accepted release and reviewed successors`)
  assert.equal(sha256(readFileSync(resolve(repoRoot, row.releasedPath), 'utf8')), row.releasedSha256)
  assert.equal(sha256(readFileSync(resolve(repoRoot, row.sourceArtifactPath), 'utf8')), row.sourceArtifactSha256)
  assert.equal(String(readJson<{ status: string }>(row.contentReview).status).toUpperCase(), 'PASS')
  const exam = task.examData as { reviewStatus: string; coveredGoalIds: string[] }
  assert.equal(exam.reviewStatus, 'released')
  assert.deepEqual(task.requires, exam.coveredGoalIds)
  assert.equal(exam.coveredGoalIds.length, 1)
  const extended = task.extendedData as { applicabilityFromRequires?: boolean; applicabilityMappingInheritance: string; applicabilityOverrides: { jurisdiction: string[] } }
  assert.equal(extended.applicabilityFromRequires, undefined)
  assert.equal(extended.applicabilityMappingInheritance, 'boundary')
  // The E.1 cut also places this task in Hesse. This assertion checks the
  // live payload. The Saxon source-stage decision covers only the Saxon offer.
  if (row.id === saxonFreeFallExam) assert.deepEqual(row.offeredJurisdictions, ['DE-SN'])
  const liveJurisdictions = row.id === saxonFreeFallExam ? ['DE-HE', 'DE-SN'] : row.offeredJurisdictions
  assert.deepEqual(extended.applicabilityOverrides.jurisdiction, liveJurisdictions)
  assert.deepEqual(task.applicability, { jurisdiction: liveJurisdictions })
}
// The pooled source-stage dossier binds both previous scored tasks and all 216
// preparation payloads. A scoring successor supplies its own current endpoint.
const currentStageOffersPath = `${currentExamEvidenceRoot}dprime-passmark-successor-20261124/current-stage-offers.actual.json`
assert.equal(sha256(readFileSync(resolve(repoRoot, currentStageOffersPath), 'utf8')),
  'd802486bacafdd04bbea0b430edc689309469785262084d95a973a0b4416d451')
const currentStageOffers = readJson<{ status: string; currentSharedPreparation: { path: string; sha256: string }
  assessments: Array<{ goalId: string; currentGoal: { path: string; sha256: string }; fullRealPrerequisiteClosureCount: number
    approvedScopes: Array<{ jurisdiction: string; stage: string }> }>
  ffxContentAndSourceStageReview: { path: string; sha256: string }
  dprimeContentAndSourceStageReview: { STSource: { path: string; sha256: string } }
  immutablePredecessors: Array<{ path: string; sha256: string }> }>(currentStageOffersPath)
assert.equal(currentStageOffers.status, 'ACCEPT_EXACT_CURRENT_OFFERS_WITH_SEPARATE_CURRENT_PREPARATION')
assert.equal(currentStageOffers.currentSharedPreparation.sha256,
  'c7ceff01355131a3d846c18e3559138459dd7ac3cb71f0edd4a02a6cd7537607')
assert.equal(sha256(readFileSync(resolve(repoRoot, currentStageOffers.currentSharedPreparation.path), 'utf8')),
  currentStageOffers.currentSharedPreparation.sha256)
for (const prior of currentStageOffers.immutablePredecessors) {
  assert.equal(sha256(readFileSync(resolve(repoRoot, prior.path), 'utf8')), prior.sha256)
}
assert.equal(sha256(readFileSync(resolve(repoRoot, currentStageOffers.ffxContentAndSourceStageReview.path), 'utf8')),
  currentStageOffers.ffxContentAndSourceStageReview.sha256)
const ffxPrimarySources = readJson<{ sourceStageEvidence: Array<{ path: string; sha256: string }> }>(
  currentStageOffers.ffxContentAndSourceStageReview.path).sourceStageEvidence
for (const source of [...ffxPrimarySources, currentStageOffers.dprimeContentAndSourceStageReview.STSource]) {
  assert.equal(createHash('sha256').update(readFileSync(resolve(repoRoot, source.path))).digest('hex'), source.sha256)
}
const currentStagePreparation = readJson<{ payloads: Array<{ goalId: string; rawSha256: string; normalizedSha256: string }>
  rejected: Array<{ goalId: string; fullRealPrerequisiteIds: string[] }>
  assessments: Array<{ goalId: string; assessmentRawSha256: string; assessmentNormalizedSha256: string
    jurisdictions: string[]; fullRealPrerequisiteIds: string[] }> }>(currentStageOffers.currentSharedPreparation.path)
const rawStagePreparationById = new Map(preparationLandscape.goals.map(goal => [goal.id, goal]))
const normalizedStagePreparationById = new Map(normalizeCanonicalLandscape(preparationLandscape as unknown as CanonicalAuthoringLandscape)
  .goals.map(goal => [goal.id, goal]))
// Goal-scoped reading of the W1 receipts (decision of 30 November 2026): the
// frozen index holds the digest of every Physics and Mathematics row and of
// the 224 chained preparation pins at the freeze commit. A goal that still has
// its frozen digest keeps the receipt statements below; a changed goal has
// left the proof and is not compared again; a goal outside the index is unbound.
const w1GoalIndex = loadW1GoalIndex(repoRoot)
const w1FrozenRowDigests = new Map<string, string>([...w1GoalIndex.physics.rows, ...w1GoalIndex.mathematics.rows,
  ...w1GoalIndex.preparationPins.map(([goalId, rawSha256]) => [goalId, rawSha256] as [string, string])])
const keepsW1Proof = (goalId: string): boolean => {
  const frozen = w1FrozenRowDigests.get(goalId)
  return frozen !== undefined && w1RowDigest(rawStagePreparationById.get(goalId)) === frozen
}
// A witness edge (`requires` or `contains`) of a retained claim is checked on
// the live graph whatever its source row's digest. A missing witness takes only
// its own claim out of the proof, and the claim is named here, never skipped.
const w1WitnessClaimsLeft: string[] = []
assert.equal(currentStagePreparation.payloads.length, 216)
type PreparationPin = { goalId: string; rawSha256: string; normalizedSha256: string }
const e2PreparationPath = 'curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/inventory/current-stage-preparation.successor.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, e2PreparationPath), 'utf8')), '267af7412b4c00e42d29d5881d805443537da73e5513cfc0145d2d0d7cdf66bd')
const e2Preparation = readJson<{
  predecessor: { path: string; sha256: string; payloadCount: number }
  changes: Array<{ goalId: string; before: PreparationPin; current: PreparationPin }>
  additionalPreparationPayloads: PreparationPin[]
  closures: Array<{ goalId: string; priorDisposition: 'assessments' | 'rejected'
    previousCount: number; currentCount: number; added: string[]; removed: string[] }>
}>(e2PreparationPath)
assert.deepEqual(e2Preparation.predecessor, { ...currentStageOffers.currentSharedPreparation, payloadCount: 216 })
const pinChanges = new Map(e2Preparation.changes.map(row => [row.goalId, row]))
assert.equal(pinChanges.size, 3)
const currentPreparationPins = currentStagePreparation.payloads.map(previous => {
  const successor = pinChanges.get(previous.goalId)
  if (!successor) return previous
  assert.deepEqual(successor.before, {
    goalId: previous.goalId, rawSha256: previous.rawSha256, normalizedSha256: previous.normalizedSha256,
  })
  assert.equal(successor.current.goalId, previous.goalId)
  return successor.current
})
const priorPreparationIds = new Set(currentStagePreparation.payloads.map(row => row.goalId))
const newClosureIds = new Set(e2Preparation.closures.flatMap(row => row.added)
  .filter(id => !priorPreparationIds.has(id)))
assert.deepEqual(e2Preparation.additionalPreparationPayloads.map(row => row.goalId),
  [...newClosureIds].sort(compareCodePoints))
currentPreparationPins.push(...e2Preparation.additionalPreparationPayloads)
assert.equal(new Set(currentPreparationPins.map(row => row.goalId)).size, 219)
const conservationPreparationPath = 'curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/inventory/conservation-preparation.successor.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, conservationPreparationPath), 'utf8')), '35cf6085d2fafa237ad67bb0fb70270076776e97c3031cfd0effd7b558bb02cb')
const conservationPreparation = readJson<{
  predecessor: { path: string; sha256: string; payloadCount: number }
  changedFields: string[]; before: PreparationPin; current: PreparationPin; unchangedPreparationPayloads: number
}>(conservationPreparationPath)
assert.deepEqual(conservationPreparation.predecessor, {
  path: e2PreparationPath, sha256: sha256(readFileSync(resolve(repoRoot, e2PreparationPath), 'utf8')), payloadCount: 219,
})
assert.deepEqual(conservationPreparation.changedFields, ['description', 'descriptionEn', 'resourceLinks'])
const conservationGoalId = '839ecc8f-3a60-418b-bc92-64bfeef33824'
assert.equal(conservationPreparation.current.goalId, conservationGoalId)
const conservationIndex = currentPreparationPins.findIndex(row => row.goalId === conservationGoalId)
assert.deepEqual(currentPreparationPins[conservationIndex], conservationPreparation.before)
currentPreparationPins[conservationIndex] = conservationPreparation.current
assert.equal(conservationPreparation.unchangedPreparationPayloads, currentPreparationPins.length - 1)
const vectorPreparationPath = 'curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/inventory/vector-scale-preparation.successor.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, vectorPreparationPath), 'utf8')), '67afc0f8e739c9b0ed24eb0999989d927a9bf67392c5fe15416c429c67f4a811')
const vectorPreparation = readJson<{
  predecessor: { path: string; sha256: string; payloadCount: number }
  changes: Array<{ goalId: string; changedFields: string[]; before: PreparationPin; current: PreparationPin }>
  retainedOtherPayloads: number
}>(vectorPreparationPath)
assert.deepEqual(vectorPreparation.predecessor, {
  path: conservationPreparationPath,
  sha256: sha256(readFileSync(resolve(repoRoot, conservationPreparationPath), 'utf8')),
  payloadCount: currentPreparationPins.length,
})
assert.deepEqual(vectorPreparation.changes.map(change => change.goalId).sort(compareCodePoints), [
  '53afbda1-5776-502b-8867-471975d7b766', conservationGoalId,
  'a94cfe1c-6f87-47ff-b4f3-31a58d4c6c20', 'ecbaa101-cb10-5da3-9368-ae40ff587d74',
])
assert.equal(vectorPreparation.retainedOtherPayloads, currentPreparationPins.length - 4)
for (const change of vectorPreparation.changes) {
  assert.deepEqual(change.changedFields, ['resourceLinks'])
  assert.equal(change.current.goalId, change.goalId)
  const index = currentPreparationPins.findIndex(pin => pin.goalId === change.goalId)
  assert.deepEqual(currentPreparationPins[index], change.before)
  currentPreparationPins[index] = change.current
}
const individualMomentumPreparationPath = 'curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/inventory/individual-momenta-preparation.successor.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, individualMomentumPreparationPath), 'utf8')), 'b94c94a682ab924f7400cdfd5044eb9bb2e9c1142196a3bd5084f6108a6789c6')
const individualMomentumPreparation = readJson<{
  predecessor: {path: string; sha256: string; payloadCount: number}
  before: PreparationPin; current: PreparationPin; changedFields: string[]; retainedOtherPayloads: number
}>(individualMomentumPreparationPath)
assert.deepEqual(individualMomentumPreparation.predecessor, {
  path: vectorPreparationPath, sha256: sha256(readFileSync(resolve(repoRoot, vectorPreparationPath), 'utf8')),
  payloadCount: currentPreparationPins.length,
})
assert.equal(individualMomentumPreparation.current.goalId, '53afbda1-5776-502b-8867-471975d7b766')
assert.deepEqual(individualMomentumPreparation.changedFields, ['resourceLinks'])
assert.equal(individualMomentumPreparation.retainedOtherPayloads, currentPreparationPins.length - 1)
const individualPreparationIndex = currentPreparationPins.findIndex(row => row.goalId === individualMomentumPreparation.current.goalId)
assert.deepEqual(currentPreparationPins[individualPreparationIndex], individualMomentumPreparation.before)
currentPreparationPins[individualPreparationIndex] = individualMomentumPreparation.current
const energyPreparationPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-e2-energy-derivation-20261126-v1/consumers/current-stage-preparation.successor.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, energyPreparationPath), 'utf8')),
  'a1d68fe440f51cb5e2328701bb6e509313eb38604d157f784f465043cf0e655b')
const energyPreparation = readJson<{
  predecessor: {path: string; sha256: string; payloadCount: number}
  historicalPayloadCount: number; currentPayloadCount: number; retainedOtherPayloads: number
  learnerResultTransfer: boolean; subjectMatterApprovalClaimed: boolean
  changes: Array<{goalId: string; changedFields: string[]; before: PreparationPin; current: PreparationPin
    beforeGoal: Record<string, unknown>; currentGoal: Record<string, unknown>}>
  closures: Array<{goalId: string; beforeIds: string[]; currentIds: string[]; added: string[]; removed: string[]}>
}>(energyPreparationPath)
assert.deepEqual(energyPreparation.predecessor, {
  path: individualMomentumPreparationPath,
  sha256: sha256(readFileSync(resolve(repoRoot, individualMomentumPreparationPath), 'utf8')), payloadCount: 219,
})
assert.equal(energyPreparation.historicalPayloadCount, 219)
assert.equal(energyPreparation.currentPayloadCount, 219)
assert.equal(energyPreparation.retainedOtherPayloads, 216)
assert.equal(energyPreparation.learnerResultTransfer, false)
assert.equal(energyPreparation.subjectMatterApprovalClaimed, false)
assert.deepEqual(energyPreparation.changes.map(row => row.goalId).sort(compareCodePoints), [
  '6affc2ea-ecd2-4fcd-8877-3ffa15b0425b', conservationGoalId, 'e359f8bb-6106-44aa-9edf-694528d2d2a9',
].sort(compareCodePoints))
for (const change of energyPreparation.changes) {
  const index = currentPreparationPins.findIndex(pin => pin.goalId === change.goalId)
  const previous = currentPreparationPins[index]
  assert.deepEqual({goalId: previous.goalId, rawSha256: previous.rawSha256,
    normalizedSha256: previous.normalizedSha256}, change.before)
  assert.deepEqual(change.changedFields, ['requires'])
  assert.equal(sha256(JSON.stringify(change.beforeGoal)), change.before.rawSha256)
  assert.equal(sha256(JSON.stringify(change.currentGoal)), change.current.rawSha256)
  if (keepsW1Proof(change.goalId)) assert.deepEqual(change.currentGoal, rawStagePreparationById.get(change.goalId))
  assert.deepEqual(change.currentGoal, {...change.beforeGoal, requires: change.currentGoal.requires})
  currentPreparationPins[index] = change.current
}
for (const closure of energyPreparation.closures) {
  assert.deepEqual(closure.currentIds, closure.beforeIds)
  assert.deepEqual(closure.added, [])
  assert.deepEqual(closure.removed, [])
}
const arrowPreparationPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-directed-quantity-arrows-20261126-v1/consumers/current-stage-preparation.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, arrowPreparationPath), 'utf8')), 'b76b79d22bd9d4c32e7ec69a033927cd37fda92b71d7b581a6e67a93ddbbc6bc')
const arrowPreparation = readJson<typeof energyPreparation & {additionalPreparationPayloads: PreparationPin[]}>(arrowPreparationPath)
assert.deepEqual(arrowPreparation.predecessor, {
  path: energyPreparationPath, sha256: sha256(readFileSync(resolve(repoRoot, energyPreparationPath), 'utf8')), payloadCount: 219,
})
assert.equal(arrowPreparation.currentPayloadCount, 220)
assert.equal(arrowPreparation.retainedOtherPayloads, 217)
assert.equal(arrowPreparation.learnerResultTransfer, false)
assert.equal(arrowPreparation.subjectMatterApprovalClaimed, false)
assert.deepEqual(arrowPreparation.changes.map(row => row.goalId).sort(compareCodePoints), [
  'ad984bb6-e225-432a-952d-d83cda40b7f8', 'b1808b4c-5e02-5e1f-831f-47ee126e00ee',
])
for (const change of arrowPreparation.changes) {
  const i = currentPreparationPins.findIndex(row => row.goalId === change.goalId)
  const prior = currentPreparationPins[i]
  assert.deepEqual(change.before, {goalId: prior.goalId, rawSha256: prior.rawSha256, normalizedSha256: prior.normalizedSha256})
  if (keepsW1Proof(change.goalId)) assert.deepEqual(change.currentGoal, rawStagePreparationById.get(change.goalId))
  const changedField = change.goalId.startsWith('ad984bb6') ? 'resourceLinks' : 'requires'
  assert.deepEqual(change.changedFields, [changedField])
  assert.deepEqual(change.currentGoal, {...change.beforeGoal, [changedField]: change.currentGoal[changedField]})
  currentPreparationPins[i] = change.current
}
assert.deepEqual(arrowPreparation.additionalPreparationPayloads.map(row => row.goalId), [DIRECTED_QUANTITY_GOAL_ID])
currentPreparationPins.push(...arrowPreparation.additionalPreparationPayloads)
assert.deepEqual(arrowPreparation.closures.map(row => row.goalId), energyPreparation.closures.map(row => row.goalId))
for (const [index, closure] of arrowPreparation.closures.entries()) {
  assert.deepEqual(closure.beforeIds, energyPreparation.closures[index].currentIds)
  assert.deepEqual(closure.removed, [])
  assert.deepEqual(closure.added, closure.goalId === 'b1808b4c-5e02-5e1f-831f-47ee126e00ee' ? [DIRECTED_QUANTITY_GOAL_ID] : [])
  assert.deepEqual(closure.currentIds, [...closure.beforeIds, ...closure.added].sort(compareCodePoints))
}
const forcePreparationPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-e2-forces-20261126-w1/consumers/current-stage-preparation.technical-final.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, forcePreparationPath), 'utf8')), '95ec0761769fdce70d059c09c28add4c402124846ab103c7e3b39b17853b9444')
const forcePreparation = readJson<typeof arrowPreparation>(forcePreparationPath)
assert.deepEqual(forcePreparation.predecessor, {path: arrowPreparationPath,
  sha256: sha256(readFileSync(resolve(repoRoot, arrowPreparationPath), 'utf8')), payloadCount: 220})
assert.equal(forcePreparation.historicalPayloadCount, 220)
assert.equal(forcePreparation.currentPayloadCount, 221)
assert.equal(forcePreparation.retainedOtherPayloads, 218)
assert.equal(forcePreparation.learnerResultTransfer, false)
assert.equal(forcePreparation.subjectMatterApprovalClaimed, false)
assert.deepEqual(forcePreparation.changes.map(row => row.goalId), [
  '5f289cdc-fda1-4058-b44f-041ba1398e79', 'be6d4895-65ab-545b-8df9-84e5a308a5e3'])
for (const change of forcePreparation.changes) {
  const index = currentPreparationPins.findIndex(row => row.goalId === change.goalId)
  const previous = currentPreparationPins[index]
  assert.deepEqual({goalId: previous.goalId, rawSha256: previous.rawSha256,
    normalizedSha256: previous.normalizedSha256}, change.before)
  assert.deepEqual(change.changedFields, change.goalId.startsWith('5f289cdc')
    ? ['description', 'descriptionEn', 'resourceLinks'] : ['requires'])
  assert.equal(sha256(JSON.stringify(change.beforeGoal)), change.before.rawSha256)
  if (keepsW1Proof(change.goalId)) assert.deepEqual(change.currentGoal, rawStagePreparationById.get(change.goalId))
  currentPreparationPins[index] = change.current
}
assert.deepEqual(forcePreparation.additionalPreparationPayloads.map(row => row.goalId), [FORCE_BALANCE_GOAL_ID])
currentPreparationPins.push(...forcePreparation.additionalPreparationPayloads)
assert.equal(currentPreparationPins.length, 221)
assert.deepEqual(forcePreparation.closures.map(row => row.goalId), arrowPreparation.closures.map(row => row.goalId))
const vectorE2PreparationPath = 'curricula/DE/Gymnasium/quality/learning-units/math-planar-vector-ladder-20261128-v1/goal-book-e2-stage-preparation.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, vectorE2PreparationPath), 'utf8')), '792994b9abe47bc6bd135377976c34067fd90510d915ebbc0264b01623e8a004')
const vectorE2Preparation = readJson<{
  schemaVersion: number; predecessor: { path: string; sha256: string; payloadCount: number }
  examId: string; assessment: PreparationPin; changes: Array<{ before: PreparationPin; current: PreparationPin }>
  additionalPreparationPayloads: PreparationPin[]
  previousIds: string[]; currentIds: string[]; added: string[]; removed: string[]
  paths: Array<{ change: 'added' | 'removed'; path: string[]; reason: string }>
  forceGoals: Array<{ goalId: string; previousIds: string[]; currentIds: string[] }>
  hesseViews: Array<{ viewId: string; path: string; sha256: string; forceGoals: string[]; planarDisplacementVisible: boolean }>
}>(vectorE2PreparationPath)
const vectorE2ExamId = '8a1d4093-9832-5010-b1ca-9d32d8c05afa'
const vectorE2Added = [
  '06194412-59dc-5768-96e0-71ca206b473c',
  '3b6fa042-af1e-5c48-a9d0-798a2ab876d0',
  'bffb05f4-9887-54d8-99f0-5ec670e8e04c',
]
const vectorE2Removed = ['94b48b93-473f-4bc5-8c93-8c1a5e2cd1a6', 'c63bbffd-8d1c-5fe2-a428-db194e6fe592']
assert.equal(vectorE2Preparation.schemaVersion, 1)
assert.equal(vectorE2Preparation.examId, vectorE2ExamId)
assert.deepEqual(vectorE2Preparation.predecessor, {
  path: forcePreparationPath,
  sha256: sha256(readFileSync(resolve(repoRoot, forcePreparationPath), 'utf8')),
  payloadCount: 221,
})
assert.deepEqual(vectorE2Preparation.added, vectorE2Added)
assert.deepEqual(vectorE2Preparation.removed, vectorE2Removed)
assert.deepEqual(vectorE2Preparation.currentIds, [...vectorE2Preparation.previousIds
  .filter(id => !vectorE2Removed.includes(id)), ...vectorE2Added].sort(compareCodePoints))
assert.deepEqual(vectorE2Preparation.paths.map(row => row.path.at(-1)), [...vectorE2Added, ...vectorE2Removed])
for (const [index, row] of vectorE2Preparation.paths.entries()) {
  assert.equal(row.path[0], vectorE2ExamId)
  assert(row.reason.trim())
  assert.equal(row.change, index < vectorE2Added.length ? 'added' : 'removed')
  const witnessed = row.path.slice(0, -1).every((id, edgeIndex) => {
    const missingEdge = row.change === 'removed' && id === 'f524f05c-4456-4fc3-a1f7-f40741fc1f16'
    return (rawStagePreparationById.get(id)?.requires?.includes(row.path[edgeIndex + 1]) ?? false) === !missingEdge
  })
  if (!witnessed) w1WitnessClaimsLeft.push(`E.2 preparation path ${row.change} ${row.path.at(-1)}`)
}
const vectorE2CurrentPin = (id: string): PreparationPin => ({
  goalId: id,
  rawSha256: sha256(JSON.stringify(rawStagePreparationById.get(id))),
  normalizedSha256: sha256(JSON.stringify(normalizedStagePreparationById.get(id))),
})
if (keepsW1Proof(vectorE2ExamId)) assert.deepEqual(vectorE2Preparation.assessment, vectorE2CurrentPin(vectorE2ExamId))
assert.deepEqual(vectorE2Preparation.changes.map(change => change.before.goalId).sort(compareCodePoints),
  ['c63bbffd-8d1c-5fe2-a428-db194e6fe592', 'f524f05c-4456-4fc3-a1f7-f40741fc1f16', 'fb7a4fa0-03b5-53b4-bd86-608480b748a1'])
for (const change of vectorE2Preparation.changes) {
  const index = currentPreparationPins.findIndex(row => row.goalId === change.before.goalId)
  assert.deepEqual(currentPreparationPins[index], change.before)
  if (keepsW1Proof(change.before.goalId)) assert.deepEqual(change.current, vectorE2CurrentPin(change.before.goalId))
  currentPreparationPins[index] = change.current
}
const vectorJurisdictionRoot = 'curricula/DE/Gymnasium/quality/learning-units/math-planar-vector-ladder-20261128-v1/round-0336/jurisdiction'
const vectorPreparationSuccessorPath = `${vectorJurisdictionRoot}/goal-book-e2-stage-preparation.successor.actual.json`
assert.equal(sha256(readFileSync(resolve(repoRoot, vectorPreparationSuccessorPath), 'utf8')),
  '42bc3464cda2f5ac3459a52e3a3de3d583f710b2304ad99a5fda2faf8e442344')
const vectorPreparationSuccessor = readJson<{
  predecessor: { path: string; sha256: string }; reviewedChanges: { path: string; sha256: string }
  changes: Array<{ goalId: string; applicability: { jurisdiction: string[] }; before: PreparationPin; current: PreparationPin }>
}>(vectorPreparationSuccessorPath)
assert.equal(vectorPreparationSuccessor.predecessor.path, vectorE2PreparationPath)
assert.equal(vectorPreparationSuccessor.reviewedChanges.path, `${vectorJurisdictionRoot}/changes.json`)
for (const binding of [vectorPreparationSuccessor.predecessor, vectorPreparationSuccessor.reviewedChanges]) {
  assert.equal(sha256(readFileSync(resolve(repoRoot, binding.path), 'utf8')), binding.sha256)
}
assert.deepEqual(vectorPreparationSuccessor.changes.map(row => row.goalId), [vectorE2Added[0], vectorE2Added[2]])
assert.deepEqual(vectorPreparationSuccessor.changes.map(row => ({
  goalId: row.goalId, operation: 'add', path: 'applicability', after: row.applicability,
})), readJson<{ operations: unknown[] }>(vectorPreparationSuccessor.reviewedChanges.path).operations)
assert.deepEqual(vectorE2Preparation.additionalPreparationPayloads.map(row => row.goalId), vectorE2Added)
for (const previous of vectorE2Preparation.additionalPreparationPayloads) {
  const row = vectorPreparationSuccessor.changes.find(change => change.goalId === previous.goalId)
  const pinned = row?.current ?? previous
  const keepsProof = keepsW1Proof(previous.goalId)
  if (row) {
    assert.deepEqual(row.before, previous)
    for (const [goal, historicalHash] of keepsProof ? [
      [rawStagePreparationById.get(row.goalId), previous.rawSha256],
      [normalizedStagePreparationById.get(row.goalId), previous.normalizedSha256],
    ] as const : []) {
      assert(goal)
      const { applicability, ...priorGoal } = goal
      assert.deepEqual(applicability, row.applicability)
      assert.equal(sha256(JSON.stringify(priorGoal)), historicalHash)
    }
  }
  if (keepsProof) assert.deepEqual(vectorE2CurrentPin(previous.goalId), pinned)
  currentPreparationPins.push(pinned)
}
assert.equal(new Set(currentPreparationPins.map(row => row.goalId)).size, 224)
// The chained pins are the frozen index entries; no further successor hop.
assert.deepEqual(currentPreparationPins.map(({ goalId, rawSha256, normalizedSha256 }) => ({ goalId, rawSha256, normalizedSha256 })),
  w1GoalIndex.preparationPins.map(([goalId, rawSha256, normalizedSha256]) => ({
  goalId, rawSha256, normalizedSha256,
})), 'the frozen W1 index holds exactly the 224 chained preparation pins')
// The lower secondary course of 25 Dec 2026 corrects prerequisites of grades 5 to 10. For every closure pinned
// below this record names exactly the goals that entered and left; a further change of a closure fails.
const lowerCourseChanges = readJson<{
  closures: Array<{ goalId: string; added: string[]; removed: string[] }>
  contexts: Array<{ projectionScope: string; added: string[]; removed: string[] }>
  supportViews: Array<{ viewIds: string[]; added: string[] }>
}>('app/scripts/config/lower-secondary-preparation-closures-20261225.json')
const lowerCourseClosureChanges = new Map(lowerCourseChanges.closures.map(row => [row.goalId, row]))
function lowerCourseClosureIds(goalId: string, earlierIds: string[]): string[] {
  const change = lowerCourseClosureChanges.get(goalId)
  if (!change) return earlierIds
  const ids = new Set(earlierIds)
  for (const id of change.removed) assert(ids.delete(id), `${goalId}: ${id}`)
  for (const id of change.added) { assert(!ids.has(id), `${goalId}: ${id}`); ids.add(id) }
  return [...ids].sort(compareCodePoints)
}
const vectorE2ForceGoalIds = [FORCE_BALANCE_GOAL_ID, '41d35667-0296-5f84-bc12-202ffc440be0']
assert.deepEqual(vectorE2Preparation.forceGoals.map(row => row.goalId), vectorE2ForceGoalIds)
for (const row of vectorE2Preparation.forceGoals) {
  const actual = collectWholeMaterialPrerequisiteClosure(preparationLandscape, row.goalId)
  assert.deepEqual([...actual.unresolvedReferences], [])
  assert.deepEqual([...actual.atomicGoalIds].sort(compareCodePoints), lowerCourseClosureIds(row.goalId, row.currentIds))
  assert.deepEqual(row.previousIds.filter(id => !row.currentIds.includes(id)), [])
}
const vectorE2HesseSources = [rawLandscape, rawMathLandscape, rawChemistryLandscape] as unknown as SkillLandscape[]
const vectorE2HessePaths = readdirSync(resolve(repoRoot, COMPOSITION_VIEW_DIRECTORY))
  .filter(name => /^de-he-.*\.view\.json$/.test(name)).sort().map(name => `${COMPOSITION_VIEW_DIRECTORY}/${name}`)
assert.equal(vectorE2HessePaths.length, 10)
assert.deepEqual(vectorE2Preparation.hesseViews.map(row => row.path), vectorE2HessePaths)
for (const row of vectorE2Preparation.hesseViews) {
  const path = resolve(repoRoot, row.path)
  // Only the visibility statements computed from the view are bound, not its bytes.
  const view = normalizeCompositionView(JSON.parse(readFileSync(path, 'utf8')))
  assert.equal(view.viewId, row.viewId)
  const filters = [view.scope.courseProfile, view.scope.durationModel]
    .filter((value): value is NonNullable<typeof value> => Boolean(value))
  const visible = collectRenderedAtomicGoalIdsFromCompositionView(vectorE2HesseSources[0], path,
    filters, true, 'CrossStage', [], vectorE2HesseSources)
  assert.deepEqual(vectorE2ForceGoalIds.filter(id => visible.has(id)), row.forceGoals, row.viewId)
  assert(row.planarDisplacementVisible && visible.has(vectorE2Added[0]), row.viewId)
}
// H2 adds exactly one atom to the thermodynamics material's historical
// W1 preparation closure. Keep every frozen list intact; compare complete
// live sets to the single, measured addition (all other rows unchanged).
const h2ThermodynamicsId = '6ba2e47f-7e88-5d30-8f1a-3f4b4f785ca1'
const h2FunctionAtomId = '7dea79d2-67f2-4d92-b6cc-ad1b953dca3d'
// #428 (8 December 2026) removes task edges that no subtask examines; of these
// closures only task 72649cf5 changes. Its closure loses exactly the removed
// direct prerequisites and the goals its record names as having left.
const k428TaskEdgeRecord = readJson<{tasks: Array<{goalId: string, goalsThatLeftTheClosure: string[],
  change: {requiresRemoved: Array<{goalId: string}>}}>}>(
  'curricula/DE/Gymnasium/quality/learning-units/physics-he-task-edges-428-2026-12-08/task-edge-successor.actual.json')
const k428LostClosureIds = new Map(k428TaskEdgeRecord.tasks.map(task => [task.goalId,
  new Set([...task.change.requiresRemoved.map(row => row.goalId), ...task.goalsThatLeftTheClosure])]))
function h2CurrentClosureIds(goalId: string, historicalIds: string[]): string[] {
  const lost = k428LostClosureIds.get(goalId)
  if (lost) {
    assert([...lost].every(id => historicalIds.includes(id)), goalId)
    historicalIds = historicalIds.filter(id => !lost.has(id))
  }
  if (goalId !== h2ThermodynamicsId) return historicalIds
  assert(!historicalIds.includes(h2FunctionAtomId), goalId)
  return [...historicalIds, h2FunctionAtomId].sort(compareCodePoints)
}
// Only gravitation and thermodynamics reach the revised calculus prerequisites.
// Check the complete S1.07 sets first. Path A adds the qualitative rate and
// two algebra skills for limits. Only thermodynamics loses elementary derivatives.
function pathAClosureIds(goalId: string, historicalIds: string[]): string[] {
  const prior = w1AccelerationClosureIds(goalId, h2CurrentClosureIds(goalId, historicalIds))
  if (goalId !== vectorE2ExamId && goalId !== h2ThermodynamicsId) return prior
  assert.equal(w1RowDigest(prior), goalId === vectorE2ExamId
    ? '0f4c24a6b83b9336f8b5648eb23663ceef8cf71f22ac71b2d330a5d19bb03941'
    : '8c9a19399666d45cf08285cfad6d22615a557017e9ea923336931e9354c5a361', goalId)
  const ids = new Set(prior)
  if (goalId === h2ThermodynamicsId) assert(ids.delete('858113c5-e53b-57bb-b01f-ba95c3ddcb6f'), goalId)
  for (const id of [
    '2143e9e8-b176-545b-b2fa-91bbb6c8cf5c', // instantaneous rate of change
    'c420e0be-1e74-4050-834c-d8da7f41095a', // rational expressions
    'e322310f-f33a-485d-bc23-2412a6b8fa12', // binomial identities
  ]) {
    assert(!ids.has(id), goalId)
    ids.add(id)
  }
  return [...ids].sort(compareCodePoints)
}
// The common maths course removes the detour through negative powers and
// powers of ten. Gravitation still uses natural powers independently.
// Account for each affected task, without recomputing expectations on the live graph.
const shorterMathPreparation = new Set([
  'a8dc0290-9f80-5763-8943-e16b8d2aa860',
  'f41e4e30-794e-5ce4-ba5e-cc72712cd691',
  '68061652-d617-5e51-8d2a-1c686c3c49df',
  '72649cf5-893c-5f03-88bd-a2497171d434',
  'be6d4895-65ab-545b-8df9-84e5a308a5e3',
  '7c0b94b9-2af7-59d4-bfae-278a3418f6a8',
  vectorE2ExamId,
  h2ThermodynamicsId,
])
function currentW1ClosureIds(goalId: string, historicalIds: string[]): string[] {
  return lowerCourseClosureIds(goalId, decemberClosureIds(goalId, historicalIds))
}
function decemberClosureIds(goalId: string, historicalIds: string[]): string[] {
  const prior = pathAClosureIds(goalId, historicalIds)
  if (!shorterMathPreparation.has(goalId)) return prior
  const ids = new Set(prior)
  assert(ids.delete(negativePowers) && ids.delete(scientificNotation), goalId)
  if (goalId !== vectorE2ExamId) assert(ids.delete(naturalPowers), goalId)
  else assert(ids.has(naturalPowers), goalId)
  // The momentum-change task uses the resultant force, already prepared,
  // and individual momenta. It no longer needs a collision or Newton III.
  if (goalId === '7c0b94b9-2af7-59d4-bfae-278a3418f6a8') {
    for (const id of [conservationGoalId, 'a0aaedcb-41f8-4891-af77-a69a76b8c10d',
      'ad984bb6-e225-432a-952d-d83cda40b7f8']) assert(ids.delete(id), goalId)
    assert(ids.has('5f289cdc-fda1-4058-b44f-041ba1398e79') && ids.has('53afbda1-5776-502b-8867-471975d7b766'))
  }
  return [...ids]
}
for (const [index, closure] of forcePreparation.closures.entries()) {
  assert.deepEqual(closure.beforeIds, arrowPreparation.closures[index].currentIds)
  assert.deepEqual(closure.removed, [])
  assert.deepEqual(closure.added, closure.goalId === 'be6d4895-65ab-545b-8df9-84e5a308a5e3'
    ? [FORCE_BALANCE_GOAL_ID, DIRECTED_QUANTITY_GOAL_ID] : [])
  assert.deepEqual(closure.currentIds, [...closure.beforeIds, ...closure.added].sort(compareCodePoints))
  const actual = collectWholeMaterialPrerequisiteClosure(preparationLandscape, closure.goalId)
  assert.deepEqual([...actual.unresolvedReferences], [], closure.goalId)
  const hasVectorSuccessor = closure.goalId === vectorE2ExamId
  if (hasVectorSuccessor) assert.deepEqual(closure.currentIds, vectorE2Preparation.previousIds)
  assert.deepEqual([...actual.atomicGoalIds].sort(compareCodePoints),
    currentW1ClosureIds(closure.goalId, hasVectorSuccessor ? vectorE2Preparation.currentIds : closure.currentIds), closure.goalId)
}
// Per pin: a goal with its frozen raw digest keeps the source-stage statement
// and must keep its frozen normalized digest too (normalization drift fails);
// a goal whose raw row changed has left the statement.
const w1PreparationPinsLeft = currentPreparationPins.filter(payload => {
  if (w1RowDigest(rawStagePreparationById.get(payload.goalId)) !== payload.rawSha256) return true
  assert.equal(w1RowDigest(normalizedStagePreparationById.get(payload.goalId)), payload.normalizedSha256,
    `${payload.goalId}: an unchanged goal keeps its frozen normalized preparation digest`)
  return false
}).length
for (const kind of ['assessments', 'rejected'] as const) {
  const before = currentStagePreparation[kind]
  const after = e2Preparation.closures.filter(row => row.priorDisposition === kind)
  assert.deepEqual(after.map(row => row.goalId), before.map(row => row.goalId))
  for (const [index, row] of after.entries()) {
    const previous = before[index].fullRealPrerequisiteIds
    assert.equal(row.previousCount, previous.length)
    assert.deepEqual(row.removed, [])
    if (kind === 'assessments') assert.deepEqual(row.added, [])
    const actual = collectWholeMaterialPrerequisiteClosure(preparationLandscape, row.goalId)
    assert.equal(actual.unresolvedReferences.size, 0)
    const arrow = arrowPreparation.closures.find(receipt => receipt.goalId === row.goalId)!
    assert.deepEqual([...previous, ...row.added].sort(compareCodePoints), arrow.beforeIds)
    const force = forcePreparation.closures.find(receipt => receipt.goalId === row.goalId)!
    const currentIds = row.goalId === vectorE2ExamId ? vectorE2Preparation.currentIds : force.currentIds
    const vectorDelta = row.goalId === vectorE2ExamId ? vectorE2Added.length - vectorE2Removed.length : 0
    const current = currentW1ClosureIds(row.goalId, currentIds)
    assert.equal(actual.atomicGoalIds.size, row.currentCount + arrow.added.length + force.added.length + vectorDelta + (current.length - currentIds.length))
    assert.deepEqual([...actual.atomicGoalIds].sort(compareCodePoints), current, row.goalId)
  }
}
assert.deepEqual(currentStageOffers.assessments.map(row => row.goalId), [saxonAccelerationExam, saxonFreeFallExam])
type EvidenceFile = { path: string; sha256: string }
// 25 Nov 2026: the mixed exam "Bewegungsanalyse und freier Fall" is retired for all Länder. The E.1
// material no longer names it as closing exam: one further one-field successor of the same bytes.
const mixedRetirementDir = 'curricula/DE/Gymnasium/quality/assessment-review/physik/e1-mixed-exam-retirement-20261125-v1/'
const retiredMixedExamId = 'a9562b05-c54d-5635-9244-3f7dd24a8642'
const mixedRetirement = readJson<{
  goalId: string
  goal: { before: EvidenceFile & { jsonStringifySha256: string }; after: EvidenceFile & { jsonStringifySha256: string }; changedFields: string[] }
  catalog: { changedGoalIds: string[] }
  views: { total: number; changed: number; files: Array<{ file: string; afterSha256: string }> }
  semanticKinds: { path: string; afterSha256: string; changes: Array<{ goalId: string; semanticKind: string; currentSourceFingerprint: string }> }
  material: { currentPath: string; before: EvidenceFile; after: EvidenceFile
    allowedDelta: { path: string; before: string; after: null; operation: string }; supersedes: EvidenceFile
    unchangedPlanningFingerprints: string[] }
  storedData: { noNewPlanningCredit: boolean }
}>(mixedRetirementDir + 'retirement.actual.json')
type StageScoringSuccessor = {
  goalId: string; status: string; predecessorOffer: EvidenceFile; predecessorPreparation: EvidenceFile
  approvedScopes: Array<{jurisdiction: string; stage: string}>; previousGoal: EvidenceFile; currentGoal: EvidenceFile
  accepted: EvidenceFile; sourceDocuments: EvidenceFile[]; reviews: Array<{receipt: EvidenceFile; response: EvidenceFile; scopeVerdict: string}>
  currentPreparation: { rawSha256: string; normalizedSha256: string; fullRealPrerequisiteIds: string[] }
  hessianMaterial: EvidenceFile; materialRegistry: EvidenceFile; hessianPlanningFingerprint: string
  requiredPlanningPartIds: string[]; planningCreditGoalIds: string[]
  reviewAuthority: string; humanApproval: boolean
  newOfficialWholeGoalCredit: boolean; cutAndPlacementsUnchanged: boolean; planningCreditGranted: boolean; learnerResultTransfer: boolean; r2?: EvidenceFile
}
type RegistryAppend = { before: EvidenceFile; after: EvidenceFile
  allowedDelta: { path: string; operation: string; appended: string[] }; unchangedReviewedPlanningReleases: Record<string, string> }
const materialRegistrySuccessor = readJson<RegistryAppend>(
  'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-e3-units-20261201-v1/integration/material-registry-successor.actual.json')
{
  const pilot = readJson<RegistryAppend>(
    'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-pilot-exams-v1/material-registry-successor.actual.json')
  const q43 = readJson<RegistryAppend>(
    'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-complex-entry-v1/material-registry-successor.actual.json')
  assert.deepEqual(pilot.before, materialRegistrySuccessor.after)
  assert.deepEqual(q43.before, pilot.after)
  assert.deepEqual(q43.allowedDelta.appended, ['DE/Gymnasium/materials/mathematik/he-q4-complex-numbers.json'])
  const raw = readFileSync(resolve(repoRoot, q43.after.path), 'utf8')
  const registry = JSON.parse(raw) as {
    materials: string[]; goalExercises?: string[]; goalLessons?: string[]; sharedUnitExercises?: unknown; reviewedPlanningReleases: Record<string, string>
  }
  assert.equal(raw, JSON.stringify(registry, null, 2) + '\n')
  // Undo the course additions on this local copy before replaying Path A.
  assert(registry.goalExercises && registry.goalLessons, 'the registry names exercises and lessons')
  // Lessons and the exercises beside them grow with every block. They are teaching texts and touch no planning release.
  assert.deepEqual(registry.goalLessons.filter(path =>
    !/^DE\/Gymnasium\/materials\/(?:biologie|chemie|mathematik|physics|politik-und-wirtschaft|wirtschaft)\/lessons\/[a-z0-9-]+\.json$/u.test(path)), [],
  'a lesson file outside the lesson folders of the subjects')
  const besideLessons = new Set(registry.goalLessons.map(path => path.replace('/lessons/', '/')))
  besideLessons.delete('DE/Gymnasium/materials/mathematik/winnings-and-success-counts.json')
  registry.goalExercises = registry.goalExercises.filter(path => !besideLessons.has(path))
  delete registry.goalLessons
  assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'),
    '132fc747820ff674c927678925137f7657ad7ff9ee19ba093984c4f32e705428')
  assert.equal(registry.goalExercises.pop(), 'DE/Gymnasium/materials/mathematik/winnings-and-success-counts.json')
  assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'),
    '96f96c63e6f948f630dbc538a02447d492613bce29cd55166cec3133700b9ebb')
  const courseExercises = registry.goalExercises.splice(-33)
  assert(courseExercises.every(path => path.startsWith('DE/Gymnasium/materials/physics/')))
  assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'),
    'b87237f33dca2e309255735dae1183483e6108a3b6b8ce79dda53d3d615fe4b7')
  assert.equal(registry.goalExercises.pop(), 'DE/Gymnasium/materials/mathematik/harmonic-steps.json')
  assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'),
    'e49d1296fdce2e09abdc31be65226a04ad6fed8eed9150b0e9448d1d4abbdcfe')
  // Path A adds 14 exercise files and shares just two existing exercises.
  // Remove exactly these additions to replay the unchanged S1.07 registry checks.
  assert(registry.goalExercises && Array.isArray(registry.sharedUnitExercises))
  const pathAExercises = [
    ...['rates-on-a-graph', 'rates-by-limits', 'slope-graphs', 'polynomial-rules', 'extrema-and-rates',
      'extrema-models', 'signed-changes', 'balance-rectangles', 'balance-antiderivatives', 'fading-glow', 'bright-pulse']
      .map(name => `DE/Gymnasium/materials/mathematik/${name}.json`),
    ...['resistance-pairs', 'discharge-record', 'discharge-equation']
      .map(name => `DE/Gymnasium/materials/physics/${name}.json`),
  ]
  assert.deepEqual(registry.goalExercises.splice(-pathAExercises.length), pathAExercises)
  assert.deepEqual(registry.sharedUnitExercises.splice(-2), [
    { material: 'DE/Gymnasium/materials/mathematik/be-gk-extrema.json', goalIds: ['d2b8f4e7-2418-412b-881f-917f04d26fca'] },
    { material: 'DE/Gymnasium/materials/mathematik/by-j12-balance.json', goalIds: ['23c8b5f9-ab35-4071-a3d4-b76a669a0995'] },
  ])
  assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'),
    '1c11deacb5c429d9e50f6a9e003f65d0bad5421955a4cd712471e38c14840a6e')
  // S1.07 appends five optional exercises. Recover the exact S1.06 registry first.
  assert(registry.goalExercises)
  const exerciseSpecs = [
    ['mean-acceleration', film.skillGoalId, 4], ['laws', handover.skillGoalId, 5],
    ['windows', '677a192d-8bbe-57fc-bb7a-1c1ed5fba32b', 4],
    ['stopping', '4a2bf015-052b-4af0-aed7-324259fa1a8a', 4],
    ['throw', 'fbecbd60-5db3-51e8-94be-d66b066ffa06', 4],
  ] as const
  const accelerationExercises = registry.goalExercises.splice(-exerciseSpecs.length)
  assert.deepEqual(accelerationExercises, exerciseSpecs.map(([name]) => `DE/Gymnasium/materials/physics/motion-${name}.json`))
  assert.deepEqual(accelerationReview.goalExercises.map(file => file.path), accelerationExercises.map(path => `curricula/${path}`))
  assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'), accelerationReview.previousMaterialRegistrySha256)
  for (const [i, file] of accelerationReview.goalExercises.entries()) {
    const [, skillGoalId, count] = exerciseSpecs[i]
    const readText = (path: string) => readFileSync(resolve(repoRoot, path), 'utf8')
    assert.equal(sha256(readText(file.path)), acceptedExerciseSha256(file, readText, accelerationCorrections), file.path)
    const practice = JSON.parse(readText(file.path))
    assert.equal(practice.landscapeId, LANDSCAPE_ID)
    assert.deepEqual(practice.exercises.map((entry: { goalId: string }) => entry.goalId), [skillGoalId])
    for (const lang of ['de', 'en']) {
      const { prompt, solution, evidenceCriteria } = practice.exercises[0][lang]
      assert(prompt.trim() && solution.trim(), file.path)
      assert.equal(evidenceCriteria.length, count, file.path)
      assert(evidenceCriteria.every((criterion: string) => criterion.trim()), file.path)
    }
  }
  assert.equal(registry.goalExercises?.pop(), 'DE/Gymnasium/materials/physics/motion-readings-and-bounds.json')
  assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'),
    'd12a804073c1f1ab90350de968e8f8bbcc7e79727e5e597c938028ed9bcd674e')
  assert.equal(registry.goalExercises?.pop(), 'DE/Gymnasium/materials/physics/motion-acceleration.json')
  assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'),
    '439c1ecbf54535aea97b2aad9646f1618ec9756041a88a48eb6905dc22eba420')
  // Coordinates, slope, graph reading and interval change use the optional goal slots.
  assert.deepEqual(registry.goalExercises?.splice(-2), [
    'DE/Gymnasium/materials/mathematik/motion-coordinates.json',
    'DE/Gymnasium/materials/physics/motion-reading.json',
  ])
  assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'),
    '773b5fc01b5a8fdd16218a66fcec74baafb66b04c64c043676acd005cbf41aec')
  // Explicit optional reuse changes no source unit or planning release.
  assert.deepEqual(registry.sharedUnitExercises, [{
    material: 'DE/Gymnasium/materials/physics/motion-cart.json',
    goalIds: ['ce431132-dfc4-42c2-aff6-bd72035190f8', '971beafa-6ba5-4c82-ac8b-7ebf66eec3dd',
      '1e459a1b-4159-5049-84eb-9928129c1610'],
  }])
  delete registry.sharedUnitExercises
  assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'),
    'bd662e0f39cefb2c3b4e09b0d574339532fe711d9af208acc2329b707b91ab13')
  // The two new standalone exercises extend only goalExercises.
  assert(registry.goalExercises)
  const addedPractice = registry.goalExercises.splice(-motionExtensions.length)
  assert.deepEqual(addedPractice, ['DE/Gymnasium/materials/physics/motion-prediction.json',
    'DE/Gymnasium/materials/physics/motion-limits.json'])
  assert.deepEqual(addedPractice.map(path => `curricula/${path}`), motionExtensions.map(row => row.exercise.path))
  assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'), motionExtensionReview.previousMaterialRegistrySha256)
  // Shared practice adds no unit or placement. Recover the reviewed unit registry byte for byte.
  assert.deepEqual(registry.goalExercises, [
    'DE/Gymnasium/materials/mathematik/solids-of-revolution.json',
    'DE/Gymnasium/materials/mathematik/complex-multiplication.json',
    'DE/Gymnasium/materials/physics/motion-tangent.json',
  ])
  delete registry.goalExercises
  assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'),
    '7990a3b68706cbddb85c6a9f66ddd7ca3d8880acee04937d248639efd922485c')
  assert.deepEqual(registry.materials.splice(-3), [
    'DE/Gymnasium/materials/mathematik/by-j12-balance.json',
    'DE/Gymnasium/materials/mathematik/by-j13-stored-energy.json',
    'DE/Gymnasium/materials/physics/motion-measurement.json',
  ])
  const cart = 'DE/Gymnasium/materials/physics/motion-cart.json'
  assert.deepEqual(registry.materials.splice(3, 1), [cart])
  const cartUnit = readJson<{ unit: { orientationGoalId: string; compositionNodeId: string } }>(`curricula/${cart}`).unit
  assert.equal(cartUnit.compositionNodeId, 'physics-motion-cart')
  assert.equal(cartUnit.orientationGoalId, 'd848a3f7-b4a8-51f4-8488-709ed645a82e')
  assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'), q43.after.sha256)
  // Peel off each append in reverse order. Reproduce the full, byte-exact registry at every review.
  for (const change of [q43, pilot, materialRegistrySuccessor]) {
    const { path, operation, appended } = change.allowedDelta
    assert.deepEqual([path, operation], ['/materials', 'append'])
    assert.equal(change.before.path, change.after.path)
    assert.deepEqual(registry.reviewedPlanningReleases, change.unchangedReviewedPlanningReleases)
    assert.ok(appended.length > 0)
    assert.deepEqual(registry.materials.splice(-appended.length), appended)
    assert.equal(sha256(JSON.stringify(registry, null, 2) + '\n'), change.before.sha256)
  }
}
const stageScoringHashes: Record<string, string> = {
  'a8dc0290-9f80-5763-8943-e16b8d2aa860': 'a868da38f0d2515b0d7f50139889e09785f67c02f63e5dccba0992a0130ff2b4',
}
const coachStageScoringHashes: Record<string, string> = {
  'a8dc0290-9f80-5763-8943-e16b8d2aa860': 'a40333754c4c87cf567fde4ff35f5c7b96ee754942116e5c5aee225b51938a67',
}
const stageScoring = new Map<string, {record: StageScoringSuccessor; path: string}>()
const ffxStageOfferPath = ffxBindingRoot + 'source-stage-offer.actual.json'
const priorStageCatalog = {...preparationLandscape, goals: preparationLandscape.goals.map(goal => priorAchievableGoals.get(goal.id) ?? goal)}
const priorStageNormalized = new Map(normalizeCanonicalLandscape(priorStageCatalog as unknown as CanonicalAuthoringLandscape)
  .goals.map(goal => [goal.id, goal]))
const lowerSourceBindings = readJson<{reviewedLowerAssessmentBindings: Record<string, {assessments: Record<string, {
  independentReview: string; offerReview: string; requires: string[]; coveredGoalIds: string[]
}>}>}>('scripts/generate_laender_physics_stage_views.sources.json').reviewedLowerAssessmentBindings
const headingOfferPath = releasedHeadingsRoot + '/source-stage-offer.actual.json'
const headingOffer = readJson<{previousOffer: EvidenceFile; r2: EvidenceFile; goalId: string; approvedScopes: unknown[];
  coveredGoalIds: string[]; requires: string[]; currentPreparation: StageScoringSuccessor['currentPreparation'];
  diffReview: EvidenceFile; planningCreditGranted: boolean; learnerResultTransfer: boolean}>(headingOfferPath)
assert.equal(sha256(readFileSync(resolve(repoRoot, headingOfferPath), 'utf8')), '30f9d4fb2b2a1903e2ae8440c9dbb995703c09565f96f83f1ae22acacb46f8b7')
assert.equal(headingOffer.goalId, saxonAccelerationExam)
assert.equal(headingOffer.planningCreditGranted, false)
assert.equal(headingOffer.learnerResultTransfer, false)
const normalizedBeforeHeadings = new Map(normalizeCanonicalLandscape({...preparationLandscape,
  goals: preparationLandscape.goals.map(goal => beforeHeadings.get(goal.id) ?? goal)} as unknown as CanonicalAuthoringLandscape).goals.map(g => [g.id,g]))
for (const row of currentStageOffers.assessments) {
  const id = row.goalId
  const current = beforeHeadings.get(id)!
  const prior = priorAchievableGoals.get(id)!
  const initialPath = `${achievableReviewRoot}/${id}/source-stage-offer.actual.json`
  const initialHash = stageScoringHashes[id]
  assert.equal(Boolean(initialHash), existsSync(resolve(repoRoot, initialPath)))
  assert.equal(Boolean(initialHash), existsSync(resolve(repoRoot, achievableReviewRoot, id, 'accepted.actual.json')))
  if (initialHash) assert.equal(sha256(readFileSync(resolve(repoRoot, initialPath), 'utf8')), initialHash)
  const initial = initialHash ? readJson<StageScoringSuccessor>(initialPath) : undefined
  const path = `${coachScoringReviewRoot}/${id}/source-stage-offer.actual.json`
  const bound = coachStageScoringHashes[id]
  assert.equal(Boolean(bound), Boolean(initial))
  assert.equal(Boolean(bound), existsSync(resolve(repoRoot, path)))
  assert.equal(Boolean(bound), existsSync(resolve(repoRoot, coachScoringReviewRoot, id, 'accepted.actual.json')))
  const offers = Object.entries(lowerSourceBindings).flatMap(([state, bindings]) =>
    bindings.assessments[id] ? [{state, row: bindings.assessments[id]}] : [])
  assert.deepEqual(offers.map(offer => offer.state).sort(), id === saxonAccelerationExam ? ['SN','ST'] : ['SN'])
  for (const offer of offers) {
    assert.equal(offer.row.independentReview, id === saxonFreeFallExam ? ffxStageOfferPath : bound ? headingOfferPath : currentStageOffersPath)
    assert.equal(offer.row.offerReview, offer.row.independentReview)
    assert.deepEqual(offer.row.requires, current.requires)
    assert.deepEqual(offer.row.coveredGoalIds, (current.examData as ExamData).coveredGoalIds)
  }
  assert.equal(sha256(readFileSync(resolve(repoRoot, row.currentGoal.path), 'utf8')), row.currentGoal.sha256)
  assert.deepEqual(prior, readJson(row.currentGoal.path))
  const prep = currentStagePreparation.assessments.find(binding => binding.goalId === id)!
  assert.equal(sha256(JSON.stringify(prior)), prep.assessmentRawSha256)
  assert.equal(sha256(JSON.stringify(priorStageNormalized.get(id))), prep.assessmentNormalizedSha256)
  const closure = collectWholeMaterialPrerequisiteClosure(preparationLandscape, id)
  assert.deepEqual([...closure.unresolvedReferences], [])
  // S1.07 exchanged three IDs in each offer. The new maths route then removes three powers.
  const pathA = pathAClosureIds(id, prep.fullRealPrerequisiteIds)
  assert.equal(pathA.length, row.fullRealPrerequisiteClosureCount)
  assert.equal(decemberClosureIds(id, prep.fullRealPrerequisiteIds).length, row.fullRealPrerequisiteClosureCount - 3)
  assert.deepEqual([...closure.atomicGoalIds].sort(compareCodePoints), currentW1ClosureIds(id, prep.fullRealPrerequisiteIds))
  assert.deepEqual(row.approvedScopes.map(scope => `${scope.jurisdiction}:${scope.stage}`), id === saxonAccelerationExam
    ? ['DE-SN:SekI', 'DE-ST:SekI'] : ['DE-HE:SekII', 'DE-SN:SekI'])
  if (!bound) {
    assert.deepEqual(current, prior)
    // The pooled record is historical. A new FFX rubric is verified against the live goal separately below.
    assert.equal(sha256(JSON.stringify(normalizedBeforeHeadings.get(id))), prep.assessmentNormalizedSha256)
    continue
  }
  assert.equal(sha256(readFileSync(resolve(repoRoot, path), 'utf8')), bound)
  const successor = readJson<StageScoringSuccessor>(path)
  stageScoring.set(id, {record: successor, path})
  assert.equal(successor.goalId, id)
  assert.equal(successor.status, 'ACCEPT_CURRENT_EXACT_PAYLOAD_FOR_OWN_OFFER')
  assert.deepEqual(successor.approvedScopes, row.approvedScopes)
  assert(initial)
  assert.equal(initial.predecessorOffer.path, currentStageOffersPath)
  assert.deepEqual(initial.previousGoal, row.currentGoal)
  assert.deepEqual(successor.predecessorOffer, {path: initialPath, sha256: initialHash})
  assert.deepEqual(successor.predecessorPreparation, currentStageOffers.currentSharedPreparation)
  assert.deepEqual(successor.previousGoal, initial.currentGoal)
  assert.equal(successor.accepted.path, `${coachScoringReviewRoot}/${id}/accepted.actual.json`)
  const attempt = `${coachScoringReviewRoot}/${id}/${readJson<{ reviewPath: string }>(successor.accepted.path).reviewPath}`
  assert.equal(successor.currentGoal.path, attempt + '/candidate.goal.json')
  assert.deepEqual(successor.reviews.map(review => review.receipt.path), ['a','b'].map(r => `${attempt}/round-${r}/run.actual.json`))
  assert.equal(successor.reviews.length, 2)
  for (const review of successor.reviews) {
    assert.equal(review.response.path, review.receipt.path.replace('run.actual.json', 'response.json'))
    assert.equal(review.scopeVerdict, readJson<{scopeVerdict: string}>(review.response.path).scopeVerdict)
    const context = readJson<{additionalFixedContext: {ownOfferScopes: unknown; currentPreparation: {goalIds: string[]}; sourceDocuments: EvidenceFile[]}}>(
      review.receipt.path.replace('run.actual.json','canonical-input.json')).additionalFixedContext
    assert.deepEqual(context.ownOfferScopes, row.approvedScopes)
    assert.deepEqual(context.currentPreparation.goalIds, prep.fullRealPrerequisiteIds)
    assert.deepEqual(context.sourceDocuments, successor.sourceDocuments)
  }
  for (const ref of [successor.predecessorOffer, successor.predecessorPreparation, successor.previousGoal, successor.currentGoal,
    successor.accepted, ...successor.sourceDocuments, ...successor.reviews.flatMap(r => [r.receipt, r.response])]) {
    assert.equal(createHash('sha256').update(readFileSync(resolve(repoRoot, ref.path))).digest('hex'), ref.sha256)
  }
  // The offer names the registry before the eleven physics introductions. The replay above
  // reconstructs that version through the Q4.3, mathematics pilot and physics additions.
  assert.deepEqual(materialRegistrySuccessor.before, successor.materialRegistry)
  // The offer bound the Hessian parent material in its state before the mixed E.1 exam was retired.
  // Bind the retirement first, then the shared exercise change verified in
  // testHessePhysicsGuidedEntryMaterials. Neither changes the planning contract.
  assert.deepEqual(successor.hessianMaterial, { path: mixedRetirement.material.currentPath, sha256: mixedRetirement.material.before.sha256 })
  assert.equal(createHash('sha256').update(readFileSync(resolve(repoRoot, mixedRetirement.material.after.path))).digest('hex'),
    mixedRetirement.material.after.sha256)
  assert.equal(createHash('sha256').update(readFileSync(resolve(repoRoot, successor.hessianMaterial.path))).digest('hex'),
    '5b5e2396a5d3ad7dfb1414b5bf81556e9c63c13dd88646ab5279b54fa929ce29')
  assert.deepEqual(current, readJson(successor.currentGoal.path))
  assert.equal(sha256(JSON.stringify(current)), successor.currentPreparation.rawSha256)
  assert.equal(sha256(JSON.stringify(normalizedBeforeHeadings.get(id))), successor.currentPreparation.normalizedSha256)
  assert.deepEqual(headingOffer.previousOffer, {path, sha256: bound})
  assert.deepEqual(headingOffer.requires, current.requires)
  assert.deepEqual(headingOffer.coveredGoalIds, (current.examData as ExamData).coveredGoalIds)
  assert.deepEqual(headingOffer.approvedScopes, successor.approvedScopes)
  assert.deepEqual(headingOffer.currentPreparation.fullRealPrerequisiteIds, prep.fullRealPrerequisiteIds)
  assert.equal(headingOffer.currentPreparation.rawSha256, sha256(JSON.stringify(rawGoalById.get(id))))
  assert.equal(headingOffer.currentPreparation.normalizedSha256, sha256(JSON.stringify(goalById.get(id))))
  assert.deepEqual(successor.currentPreparation.fullRealPrerequisiteIds, prep.fullRealPrerequisiteIds)
  assert.equal(successor.hessianMaterial.path, 'curricula/DE/Gymnasium/materials/physics/he-e1-motion-practice.json')
  assert.equal(successor.materialRegistry.path, 'curricula/unit-learning-materials.json')
  assert.deepEqual(successor.requiredPlanningPartIds, ['f13ca187-b680-5f47-b4ad-76bd474bd8a2'])
  assert.deepEqual(successor.planningCreditGoalIds, ['e4b38061-1f28-43ad-8371-a3e7c0e81856'])
  assert.equal(successor.hessianPlanningFingerprint, 'sha256:efb05e6c680bd40abe5a947fcce45e638f41c35909762c7f429b0016b75bb94d')
  assert.equal(successor.reviewAuthority, 'ai_review')
  assert.equal(successor.humanApproval, false)
  assert.equal(successor.newOfficialWholeGoalCredit, false)
  assert.equal(successor.cutAndPlacementsUnchanged, true)
  assert.equal(successor.planningCreditGranted, false)
  assert.equal(successor.learnerResultTransfer, false)
}


// The pooled HE/SN record above describes the original 23/24 task. Bind the separately accepted successor to the live offers.
const ffxManifestPath = ffxBindingRoot + 'binding-successors.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, ffxManifestPath), 'utf8')), '0b19b85864dc39476cd0fbd622b84db42d5c71147a6a02389af3540479e4349b')
const ffxBindings = readJson<{
  accepted: EvidenceFile; stage: EvidenceFile; coverage: EvidenceFile
  warningRows: { after: object }; sourceRows: Array<{ authority: string; after: object }>
}>(ffxManifestPath)
const ffxStageOffer = readJson<StageScoringSuccessor>(ffxStageOfferPath)
assert.equal(ffxBindings.stage.path, ffxStageOfferPath)
assert.deepEqual(ffxStageOffer.accepted, ffxBindings.accepted)
assert.equal(ffxBindings.accepted.path, ffxBindingRoot + 'accepted.actual.json')
assert.deepEqual(ffxStageOffer.currentGoal, {path: ffxBindingRoot + ffxSuccessor.candidate.path, sha256: ffxSuccessor.candidate.sha256})
const ffxPriorOffer = currentStageOffers.assessments.find(row => row.goalId === ffxGoalId)!
assert.deepEqual(ffxStageOffer.previousGoal, ffxPriorOffer.currentGoal)
assert.deepEqual(ffxStageOffer.approvedScopes, ffxPriorOffer.approvedScopes)
assert.deepEqual(ffxStageOffer.predecessorPreparation, currentStageOffers.currentSharedPreparation)
const ffxPriorPrep = currentStagePreparation.assessments.find(row => row.goalId === ffxGoalId)!
assert.deepEqual(ffxStageOffer.currentPreparation, {
  fullRealPrerequisiteIds: ffxPriorPrep.fullRealPrerequisiteIds,
  rawSha256: sha256(JSON.stringify(acceptedFfxGoal)), normalizedSha256: sha256(JSON.stringify(goalById.get(ffxGoalId))),
})
assert.deepEqual(ffxStageOffer.reviews.map(review => review.receipt.path), ['a', 'b'].map(round =>
  ffxBindingRoot + ffxSuccessor.reviewPath + '/round-' + round + '/run.actual.json'))
for (const review of ffxStageOffer.reviews) {
  const response = readJson<{scopeVerdict: string; candidateDecision: string}>(review.response.path)
  assert.equal(review.response.path, review.receipt.path.replace('run.actual.json', 'response.json'))
  assert.equal(response.candidateDecision, 'accept')
  assert.equal(review.scopeVerdict, response.scopeVerdict)
  const { additionalFixedContext } = readJson<{additionalFixedContext: {
    ownOfferScopes: unknown; currentPreparation: {goalIds: string[]}; sourceDocuments: EvidenceFile[]
  }}>(review.receipt.path.replace('run.actual.json', 'canonical-input.json'))
  assert.deepEqual(additionalFixedContext.ownOfferScopes, ffxStageOffer.approvedScopes)
  assert.deepEqual(additionalFixedContext.currentPreparation.goalIds, ffxPriorPrep.fullRealPrerequisiteIds)
  assert.deepEqual(additionalFixedContext.sourceDocuments, ffxStageOffer.sourceDocuments)
}
for (const file of [ffxBindings.accepted, ffxBindings.stage, ffxBindings.coverage, ffxStageOffer.predecessorOffer,
  ffxStageOffer.currentGoal, ...ffxStageOffer.sourceDocuments, ...ffxStageOffer.reviews.flatMap(review => [review.response, review.receipt])]) {
  assert.equal(createHash('sha256').update(readFileSync(resolve(repoRoot, file.path))).digest('hex'), file.sha256, file.path)
}
const nationalFfx = readJson<{reviewedCrossStageAssessmentExposures: {DE: Record<string, unknown>}}>(
  'scripts/generate_laender_physics_stage_views.sources.json').reviewedCrossStageAssessmentExposures.DE[ffxGoalId]
assert.deepEqual(ffxBindings.sourceRows.map(row => [row.authority, row.after]), [
  ['SN', lowerSourceBindings.SN.assessments[ffxGoalId]], ['DE', nationalFfx],
])
stageScoring.set(ffxGoalId, {record: ffxStageOffer, path: ffxStageOfferPath})

const ffxCoverage = readJson<{
  supersedes: EvidenceFile; previousPayload: {goalId: string; normalizedSha256: string}
  previousOfferedAssessmentRow: Record<string, unknown>; currentOfferedAssessmentRow: Record<string, unknown>
  currentPayload: {goalId: string; normalizedSha256: string}; currentAssessmentRevisions: object
  accepted: EvidenceFile; coveredGoalIds: string[]; planningCreditGranted: boolean; declaredOwningUnitId: null
}>(ffxBindings.coverage.path)
const oldFfxCoverage = readJson<{otherOfferedAssessmentRows: Array<{goalId: string}>;
  currentGoalPayloads: Array<{goalId: string}>}>(ffxCoverage.supersedes.path)
assert.equal(sha256(readFileSync(resolve(repoRoot, ffxCoverage.supersedes.path), 'utf8')), ffxCoverage.supersedes.sha256)
assert.deepEqual(ffxCoverage.previousOfferedAssessmentRow, oldFfxCoverage.otherOfferedAssessmentRows.find(row => row.goalId === ffxGoalId))
assert.deepEqual(ffxCoverage.previousPayload, oldFfxCoverage.currentGoalPayloads.find(row => row.goalId === ffxGoalId))
assert.deepEqual(ffxCoverage.currentPayload, {goalId: ffxGoalId, normalizedSha256: 'sha256:' + sha256(canonicalJson(acceptedFfxGoal))})
assert.deepEqual(ffxCoverage.currentOfferedAssessmentRow, {
  ...ffxCoverage.previousOfferedAssessmentRow, passingPoints: 22, maxPoints: 26,
  currentRawGoalArtifact: ffxStageOffer.currentGoal.path, currentNormalizedGoalSha256: ffxCoverage.currentPayload.normalizedSha256,
})
assert.deepEqual(ffxCoverage.accepted, ffxStageOffer.accepted)
const ffxExam = acceptedFfxGoal.examData as ExamData
assert.deepEqual(ffxCoverage.coveredGoalIds, ffxExam.coveredGoalIds)
assert.deepEqual([ffxCoverage.planningCreditGranted, ffxCoverage.declaredOwningUnitId], [false, null])
assert(!(rawLandscape.programUnits as Array<{coverageReviews?: Array<{assessmentGoalId: string}>}>)
  .some(unit => unit.coverageReviews?.some(review => review.assessmentGoalId === ffxGoalId)))
assert(!(rawLandscape.goalPlacements as Array<{goalId: string; relation: string}>)
  .some(placement => placement.goalId === ffxGoalId && placement.relation === 'own'))
const ffxTaskRevision = 'sha256:' + sha256(canonicalJson({taskContent: ffxExam.taskContent, solutionContent: ffxExam.solutionContent}))
const ffxRubricRevision = 'sha256:' + sha256(canonicalJson(ffxExam.scoring))
assert.deepEqual(ffxCoverage.currentAssessmentRevisions, {
  taskRevision: ffxTaskRevision, rubricRevision: ffxRubricRevision,
  fingerprint: 'sha256:' + sha256(canonicalJson({taskRevision: ffxTaskRevision, rubricRevision: ffxRubricRevision,
    taskContentEn: ffxExam.taskContentEn, solutionContentEn: ffxExam.solutionContentEn})),
})

// The V3 record bound R2 to the owned BES atom at 19/20. A reviewed scoring
// revision retains this coverage and the distinct D-only planning release.
const dprimeSuccessorRoot = `${currentExamEvidenceRoot}dprime-passmark-successor-20261124/`
const previousDprimeR2Path = `${dprimeSuccessorRoot}r2-coverage.actual.json`
const previousDprimeR2Hash = '3d9151f0e303cbfa302d1bf812580915a92f5765df33704273efc15defa3401b'
assert.equal(sha256(readFileSync(resolve(repoRoot, previousDprimeR2Path), 'utf8')), previousDprimeR2Hash)
const nextR2 = stageScoring.get(saxonAccelerationExam)?.record.r2
assert.equal(Boolean(nextR2), stageScoring.has(saxonAccelerationExam))
const dprimeR2Path = nextR2?.path ?? previousDprimeR2Path
if (nextR2) assert.equal(sha256(readFileSync(resolve(repoRoot, dprimeR2Path), 'utf8')), nextR2.sha256)
const dprimeR2 = readJson<{ status: string; unitId: string; unitRevision: string; ordinaryGoalIds: string[]
  coverage: { assessmentGoalId: string; goalIds: string[]; reference: string; taskRevision: string; rubricRevision: string }
  wholeUnitPromiseCertified: boolean; ownExperimentCertified: boolean; requiredHessianE1Part: boolean
  planningCreditGranted: boolean; reviewBindings: { path: string; sha256: string } }>(dprimeR2Path)
assert.equal(dprimeR2.status, 'ACCEPT_EXACT_BES_ONLY_R2_NO_PLANNING_CREDIT')
if (nextR2) {
  const currentReview = readJson<{technicalActivationFindings: string[]; priorCoverageReview: EvidenceFile}>(dprimeR2Path)
  assert.deepEqual(currentReview.technicalActivationFindings, [])
  const initialOffer = readJson<StageScoringSuccessor>(`${achievableReviewRoot}/${saxonAccelerationExam}/source-stage-offer.actual.json`)
  assert(initialOffer.r2)
  assert.deepEqual(currentReview.priorCoverageReview, initialOffer.r2)
  assert.equal(sha256(readFileSync(resolve(repoRoot, initialOffer.r2.path),'utf8')), initialOffer.r2.sha256)
  assert.deepEqual(readJson<{priorCoverageReview: EvidenceFile}>(initialOffer.r2.path).priorCoverageReview,
    {path: previousDprimeR2Path, sha256: previousDprimeR2Hash})
}
assert.equal(dprimeR2.unitId, 'physics-constant-acceleration')
assert.equal(dprimeR2.unitRevision, '2026-11-23-v4')
assert.deepEqual(dprimeR2.ordinaryGoalIds, ['e4b38061-1f28-43ad-8371-a3e7c0e81856'])
assert.deepEqual(dprimeR2.coverage.goalIds, dprimeR2.ordinaryGoalIds)
assert.equal(dprimeR2.coverage.assessmentGoalId, saxonAccelerationExam)
assert.equal(dprimeR2.coverage.reference, dprimeR2Path)
const previousDprimeR2 = readJson<typeof dprimeR2>(previousDprimeR2Path)
assert.equal(previousDprimeR2.coverage.taskRevision, 'sha256:76fe443cf24fd8ce18237c569eda70913087f7e515e4dec447ed71536ef1e0de')
assert.equal(previousDprimeR2.coverage.rubricRevision, 'sha256:f6a52fb1691cc147712c707af3a2488e996b7d78c0151127f644301132eef2e2')
const currentDprimeRevisions = assessmentReviewRevisions({ id: saxonAccelerationExam,
  examData: rawGoalById.get(saxonAccelerationExam)!.examData as ExamData })
const headingR2 = readJson<{previousReview: EvidenceFile; diffReview: EvidenceFile; coverage: typeof dprimeR2.coverage;
  unitId: string; unitRevision: string; planningCreditGranted: boolean; learnerResultTransfer: boolean}>(headingOffer.r2.path)
assert.equal(sha256(readFileSync(resolve(repoRoot, headingOffer.r2.path), 'utf8')), headingOffer.r2.sha256)
assert.deepEqual(headingR2.previousReview, nextR2)
assert.deepEqual(headingR2.diffReview, headingOffer.diffReview)
assert.deepEqual([headingR2.unitId,headingR2.unitRevision,headingR2.planningCreditGranted,headingR2.learnerResultTransfer],
  [dprimeR2.unitId,dprimeR2.unitRevision,false,false])
assert.deepEqual(headingR2.coverage, {...dprimeR2.coverage, reference: headingOffer.r2.path, taskRevision: currentDprimeRevisions.taskRevision})
assert.equal(dprimeR2.coverage.taskRevision, assessmentReviewRevisions({id: saxonAccelerationExam,
  examData: beforeHeadings.get(saxonAccelerationExam)!.examData as ExamData}).taskRevision)
assert.equal(headingR2.coverage.rubricRevision, currentDprimeRevisions.rubricRevision)
for (const claimed of [dprimeR2.wholeUnitPromiseCertified, dprimeR2.ownExperimentCertified,
  dprimeR2.requiredHessianE1Part, dprimeR2.planningCreditGranted]) assert.equal(claimed, false)
const dprimeOwningUnit = (rawLandscape.programUnits as Array<{ id: string; coverageReviews: unknown[] }>)
  .find(unit => unit.id === dprimeR2.unitId)!
assert.deepEqual(dprimeOwningUnit.coverageReviews.find(row => (row as { assessmentGoalId: string }).assessmentGoalId === saxonAccelerationExam),
  headingR2.coverage)
assert.equal(sha256(readFileSync(resolve(repoRoot, dprimeR2.reviewBindings.path), 'utf8')), dprimeR2.reviewBindings.sha256)
const dprimePlanning = readJson<{ material: { path: string; sha256: string }; registry: { path: string; sha256: string }
  credit: { requiredPartIds: string[]; goalIds: string[]; release: { fingerprint: string } }; DCoverage: unknown }>(
  `${dprimeSuccessorRoot}planning-invariance.actual.json`)
const scopeSuccessorDir = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-planning-release-2026-11-24/zb-successor-voluntary-scope-20261124/'
const scopeSuccessor = readJson<{
  materialBefore: { path: string; sha256: string }; materialAfter: { path: string; sha256: string }
  priorDprimePlanningProof: { path: string; sha256: string }; unchangedPlanningFingerprint: string
  noNewPlanningCredit: boolean; noStoredResultTransfer: boolean
}>(scopeSuccessorDir + 'scope-successor.actual.json')
const materialBefore = scopeSuccessorDir + 'parent.before.material.json'
const materialAfter = scopeSuccessorDir + 'parent.after.material.json'
assert.deepEqual(scopeSuccessor.materialBefore, { path: materialBefore, sha256: dprimePlanning.material.sha256 })
assert.deepEqual(scopeSuccessor.materialAfter, { path: materialAfter, sha256: '669005e570ca942b2bb2ce8083ce1a1baac2bdadf412aa12f35b3b99d9d838d9' })
assert.equal(scopeSuccessor.priorDprimePlanningProof.path, dprimeSuccessorRoot + 'planning-invariance.actual.json')
assert.equal(sha256(readFileSync(resolve(repoRoot, scopeSuccessor.priorDprimePlanningProof.path), 'utf8')), scopeSuccessor.priorDprimePlanningProof.sha256)
assert.equal(scopeSuccessor.unchangedPlanningFingerprint, dprimePlanning.credit.release.fingerprint)
assert.equal(scopeSuccessor.noNewPlanningCredit, true)
assert.equal(scopeSuccessor.noStoredResultTransfer, true)
assert.equal(sha256(readFileSync(resolve(repoRoot, materialBefore), 'utf8')), dprimePlanning.material.sha256)
assert.equal(sha256(readFileSync(resolve(repoRoot, materialAfter), 'utf8')), scopeSuccessor.materialAfter.sha256)
// The E.1 material no longer names the retired mixed exam as closing exam (record read above).
assert.equal(mixedRetirement.goalId, retiredMixedExamId)
assert.deepEqual(mixedRetirement.material.before, { path: mixedRetirementDir + 'material.before.json', sha256: scopeSuccessor.materialAfter.sha256 })
assert.deepEqual(readFileSync(resolve(repoRoot, mixedRetirement.material.before.path)), readFileSync(resolve(repoRoot, materialAfter)),
  'the retirement starts from the exact bytes the voluntary-identity successor ended with')
assert.equal(sha256(readFileSync(resolve(repoRoot, mixedRetirement.material.after.path), 'utf8')), mixedRetirement.material.after.sha256)
assert.deepEqual(mixedRetirement.material.supersedes, { path: scopeSuccessorDir + 'scope-successor.actual.json',
  sha256: sha256(readFileSync(resolve(repoRoot, scopeSuccessorDir + 'scope-successor.actual.json'), 'utf8')) })
assert.deepEqual(mixedRetirement.material.allowedDelta, { path: '/unit/assessmentGoalId', before: retiredMixedExamId, after: null, operation: 'remove' })
const materialWithoutClosingExam = readJson<{ unit: Record<string, unknown> }>(materialAfter)
assert.equal(materialWithoutClosingExam.unit.assessmentGoalId, retiredMixedExamId)
delete materialWithoutClosingExam.unit.assessmentGoalId
assert.deepEqual(readJson(mixedRetirement.material.after.path), materialWithoutClosingExam, 'only the closing-exam binding leaves the material')
assert.equal(mixedRetirement.material.currentPath, dprimePlanning.material.path)
{
  // Recreate the current bytes from the retired-exam edition and the canonical exercise.
  type Material = { exercises: { goalId: string; de: unknown; en: unknown; requiredForRegularLearning?: boolean }[] }
  const expected = readJson<Material>(mixedRetirement.material.after.path)
  const id = '971beafa-6ba5-4c82-ac8b-7ebf66eec3dd'
  const exercise = expected.exercises.find(ex => ex.goalId === id)!
  assert.equal(exercise.requiredForRegularLearning, true)
  const source = readJson<Material>('curricula/DE/Gymnasium/materials/physics/motion-cart.json')
    .exercises.find(ex => ex.goalId === id)!
  Object.assign(exercise, { de: source.de, en: source.en })
  assert.equal(readFileSync(resolve(repoRoot, dprimePlanning.material.path), 'utf8'), JSON.stringify(expected, null, 2) + '\n')
}
assert.deepEqual(mixedRetirement.material.unchangedPlanningFingerprints, [dprimePlanning.credit.release.fingerprint])
assert.equal(mixedRetirement.storedData.noNewPlanningCredit, true)
// The retired goal itself: only applicability and the exclusion marker changed; task, rubric and requires are the released bytes.
const retiredMixedExam = rawGoalById.get(retiredMixedExamId)!
for (const side of [mixedRetirement.goal.before, mixedRetirement.goal.after]) {
  assert.equal(sha256(readFileSync(resolve(repoRoot, side.path), 'utf8')), side.sha256)
  assert.equal(sha256(JSON.stringify(readJson(side.path))), side.jsonStringifySha256)
}
assert.deepEqual(readJson(mixedRetirement.goal.after.path), retiredMixedExam)
const retiredMixedExamBefore = readJson<Record<string, unknown>>(mixedRetirement.goal.before.path)
assert.deepEqual(mixedRetirement.goal.changedFields, ['applicability', 'extendedData'])
assert.deepEqual(Object.keys(retiredMixedExam).filter(key => JSON.stringify(retiredMixedExam[key]) !== JSON.stringify(retiredMixedExamBefore[key])).sort(),
  mixedRetirement.goal.changedFields)
assert.deepEqual(retiredMixedExam.applicability, {})
assert.deepEqual(retiredMixedExam.extendedData, { applicabilityProjection: 'excluded', applicabilityMappingInheritance: 'boundary' })
assert.deepEqual(mixedRetirement.catalog.changedGoalIds, ['151edbf8-eb68-5ef7-8786-43e56a281b0b', '424b07df-bf66-5d7f-99f5-f28b32ad1f22', retiredMixedExamId])
assert.deepEqual((rawLandscape.goals as Array<{ id: string; contains?: string[] }>).filter(goal => goal.contains?.includes(retiredMixedExamId))
  .map(goal => goal.id), ['151edbf8-eb68-5ef7-8786-43e56a281b0b'])
// Lasting state, checked on the current files: no Physics view names the retired exam. The hashes of
// the 64 views, of the catalog and of the semantic-kind ledger in the record are the state of
// 25 Nov 2026 and are deliberately not compared with later bytes.
assert.equal(mixedRetirement.views.changed, mixedRetirement.views.files.length)
assert.equal(mixedRetirement.views.changed, 64)
for (const name of readdirSync(resolve(repoRoot, 'curricula/DE/Gymnasium/composition-views/physik')).filter(file => file.endsWith('.view.json'))) {
  assert(!readFileSync(resolve(repoRoot, 'curricula/DE/Gymnasium/composition-views/physik', name), 'utf8').includes(retiredMixedExamId),
    `${name}: no Physics view offers the retired mixed exam`)
}
assert.deepEqual(mixedRetirement.semanticKinds.changes.map(change => change.goalId).sort(), [...mixedRetirement.catalog.changedGoalIds].sort())
for (const change of mixedRetirement.semanticKinds.changes) assert.equal(change.semanticKind, 'practiceAssessment')
// The retired goal itself is history and keeps its recorded fingerprint.
assert.equal(fingerprintSemanticKindSourceGoal(retiredMixedExam),
  mixedRetirement.semanticKinds.changes.find(change => change.goalId === retiredMixedExamId)!.currentSourceFingerprint)
// The bound registry is the predecessor of the pilot integration's registry successor (append only, checked above).
assert.deepEqual(dprimePlanning.registry, materialRegistrySuccessor.before)
const expectedMaterial = readJson<{ unit: { sectionAssessmentPolicy: { voluntaryAssessmentGoalIds: string[] } } }>(materialBefore)
const voluntary = expectedMaterial.unit.sectionAssessmentPolicy.voluntaryAssessmentGoalIds
assert.deepEqual(voluntary, [historicalThrowExamId, 'f41e4e30-794e-5ce4-ba5e-cc72712cd691'])
voluntary[0] = currentThrowExamId
assert.deepEqual(readJson(materialAfter), expectedMaterial, 'only the voluntary throw exam changes identity')
assert.deepEqual(dprimePlanning.credit.requiredPartIds, ['f13ca187-b680-5f47-b4ad-76bd474bd8a2'])
assert.deepEqual(dprimePlanning.credit.goalIds, dprimeR2.ordinaryGoalIds)
assert.equal(dprimePlanning.credit.release.fingerprint, 'sha256:efb05e6c680bd40abe5a947fcce45e638f41c35909762c7f429b0016b75bb94d')
assert.deepEqual(dprimeOwningUnit.coverageReviews.find(row => (row as { assessmentGoalId: string }).assessmentGoalId === 'f13ca187-b680-5f47-b4ad-76bd474bd8a2'),
  dprimePlanning.DCoverage)
const ffxWarningRows = readJson<{ acceptedWarnings: Array<{ code: string; goalId: string; evidence: {
  reviewPath: string; reviewFileSha256: string; releasedGoalPath: string; releasedGoalSha256: string
  currentGoalJsonStringifySha256: string; exactOverrideJurisdictions: string[]; compiledJurisdictions: string[]
  currentPreparationReviewPath: string; currentPreparationReviewSha256: string
} }> }>('docs/qa-ci/applicability-accepted-warnings.json').acceptedWarnings
  .filter(row => row.code === 'APV-201' && row.goalId === saxonFreeFallExam)
assert.equal(ffxWarningRows.length, 1)
assert.deepEqual(ffxWarningRows[0], ffxBindings.warningRows.after)
const ffxWarning = ffxWarningRows[0].evidence
const ffxStage = stageScoring.get(saxonFreeFallExam)
assert.equal(ffxWarning.reviewPath, ffxStage?.path ?? currentStageOffersPath)
assert.equal(ffxWarning.reviewFileSha256, sha256(readFileSync(resolve(repoRoot, ffxWarning.reviewPath), 'utf8')))
assert.deepEqual(readJson(ffxWarning.releasedGoalPath), rawGoalById.get(saxonFreeFallExam))
assert.equal(sha256(readFileSync(resolve(repoRoot, ffxWarning.releasedGoalPath), 'utf8')), ffxWarning.releasedGoalSha256)
assert.equal(sha256(JSON.stringify(rawGoalById.get(saxonFreeFallExam))), ffxWarning.currentGoalJsonStringifySha256)
assert.deepEqual(ffxWarning.exactOverrideJurisdictions, ['DE-HE', 'DE-SN'])
assert.deepEqual(ffxWarning.compiledJurisdictions, ['DE-HE', 'DE-SN'])
assert.equal(ffxWarning.currentPreparationReviewPath, ffxStage?.path ?? currentStageOffers.currentSharedPreparation.path)
assert.equal(ffxWarning.currentPreparationReviewSha256, sha256(readFileSync(resolve(repoRoot, ffxWarning.currentPreparationReviewPath), 'utf8')))
// The Fermi competency needs its own real band-model assessment; generic
// historical exam templates must not claim this newly checked coverage.
const fermiGoalId = '658cf33d-a0c2-5d47-801a-3dbcd5cac074'
const fermiAssessmentId = '71e8936b-fa8a-50dc-8c47-fca015b85ac5'
const fermiAssessment = rawGoalById.get(fermiAssessmentId)
assert(fermiAssessment, 'the concrete Fermi band-model assessment is required')
const fermiExam = fermiAssessment.examData as {
  reviewStatus: string; coveredGoalIds: string[]; taskContent: string
  solutionContent: string; scoring: { maxPoints: number; steps: Array<{ points: number }> }
}
assert.deepEqual(fermiAssessment.requires, [fermiGoalId])
assert.deepEqual(fermiExam.coveredGoalIds, [fermiGoalId])
assert.equal(
  (fermiAssessment.extendedData as Record<string, unknown>)?.applicabilityFromRequires,
  true,
  'the Fermi assessment must derive applicability from its exact competency prerequisite',
)
assert.equal(fermiExam.reviewStatus, 'released')
assert.equal(fermiExam.scoring.maxPoints, 16)
assert.equal(fermiExam.scoring.steps.reduce((sum, step) => sum + step.points, 0), 16)
for (const id of ['0f5346d6-de1b-5e38-aaba-68db205e594b', '4a58df57-f791-502f-8b8d-9ba155e46035']) {
  const historicalTask = rawGoalById.get(id)
  assert(historicalTask)
  assert(!(historicalTask.requires as string[]).includes(fermiGoalId))
  assert(!(historicalTask.examData as { coveredGoalIds: string[] }).coveredGoalIds.includes(fermiGoalId))
}
// B035: two independent competencies replace the mixed atomic goal. The old
// stable ID remains a cluster; interval probability has its own actual task.
const wellClusterId = 'ad021f2e-6b94-5e6e-a264-3d1110094b87'
const wellEnergyId = 'd05a146f-7fcd-56ae-b9b9-b54203328579'
const wellProbabilityId = 'f2538793-8b0a-5c3b-b216-5d329a4e87bd'
assert.deepEqual(
  goalById.get(wellClusterId)?.contains,
  [wellEnergyId, wellProbabilityId],
)
for (const [goalId, expectedRequires] of [
  [wellEnergyId, [
    '51bc5513-6879-548f-b19a-9746b667f1a3',
    'dfa53498-34f5-5326-9d94-87e7b528caf3', // Momentum from the de Broglie wavelength.
    'd5772db3-120c-5c37-ab46-2336d02236b0', // Standing waves that fit into the well.
  ]],
  [wellProbabilityId, [
    '51bc5513-6879-548f-b19a-9746b667f1a3',
    'b9bbd2a8-1379-5ffb-817f-41467d48abef', // Definite integral for interval probability.
  ]],
] as const) {
  assert.deepEqual(goalById.get(goalId)?.contains, [])
  assert.deepEqual(goalById.get(goalId)?.requires, expectedRequires)
}
const wellProbabilityAssessment = rawGoalById.get('2f8d4250-66c5-54e9-abb8-80735dc408d2')
assert(wellProbabilityAssessment, 'a genuine terminal task for interval probability is required')
const wellProbabilityExam = wellProbabilityAssessment.examData as {
  reviewStatus: string; coveredGoalIds: string[]; taskContent: string
  solutionContent: string; scoring: { maxPoints: number; steps: Array<{ points: number }> }
}
assert.deepEqual(wellProbabilityAssessment.requires, [wellProbabilityId])
assert.deepEqual(wellProbabilityExam.coveredGoalIds, [wellProbabilityId])
assert.equal(wellProbabilityExam.reviewStatus, 'released')
assert(wellProbabilityExam.taskContent.includes('L/4'))
assert(wellProbabilityExam.solutionContent.includes('1/2+1/\\pi'))
assert.equal(wellProbabilityExam.scoring.maxPoints, 10)
assert.equal(wellProbabilityExam.scoring.steps.reduce((sum, step) => sum + step.points, 0), 10)
const wellEnergyAssessmentId = 'b585ff81-6332-5d11-ae63-ee6a9928c00d'
const wellEnergyAssessment = goalById.get(wellEnergyAssessmentId)
const wellEnergyExam = rawGoalById.get(wellEnergyAssessmentId)?.examData as {
  coveredGoalIds: string[]; taskContent: string
} | undefined
assert(wellEnergyAssessment && wellEnergyExam, 'the existing energy calculation task must remain present')
const wellSplitGoalIds = new Set([wellClusterId, wellEnergyId, wellProbabilityId])
assert.deepEqual(
  wellEnergyAssessment.requires.filter((goalId) => wellSplitGoalIds.has(goalId)),
  [wellEnergyId],
  'the existing task requires the energy child, not the former cluster or the unassessed interval child',
)
assert.deepEqual(
  wellEnergyExam.coveredGoalIds.filter((goalId) => wellSplitGoalIds.has(goalId)),
  [wellEnergyId],
  'the existing task must claim only its actual B035 energy calculation',
)
assert(wellEnergyExam.taskContent.includes('Berechnen Sie die Energien $E_1$ und $E_2$'))
const bavariaMotorTransformerAssessment = rawGoalById.get(BAVARIA_MOTOR_TRANSFORMER_ASSESSMENT_ID)
assert(bavariaMotorTransformerAssessment, 'Bavaria motor/transformer assessment is missing')
const reviewedBavariaMotorAssessment = reviewBindingGoal(prerequisiteReductionContext,
  `${LANDSCAPE_ID}:${BAVARIA_MOTOR_TRANSFORMER_ASSESSMENT_ID}`, bavariaMotorTransformerAssessment)
const reviewedBavariaMotorRequires = reviewedBavariaMotorAssessment.requires as string[]
assert.deepEqual((bavariaMotorTransformerAssessment.examData as { coveredGoalIds: string[] }).coveredGoalIds,
  (reviewedBavariaMotorAssessment.examData as { coveredGoalIds: string[] }).coveredGoalIds,
  'Bavaria motor/transformer coverage must retain its exact reviewed goals')
assertReviewedPreparation(BAVARIA_MOTOR_TRANSFORMER_ASSESSMENT_ID, reviewedBavariaMotorRequires)

// Bavaria would gain these older tasks only through a goal it treats as a preparation. The applicability review
// of 25 Dec 2026 therefore names their Länder.
const ROUTE_ASSESSMENTS_WITHOUT_BAVARIA = new Set(['1ee79cae-a7da-53cb-86ff-872e8403f033', '449d9732-a869-5126-8879-564da5c3d263'])
CQR104_ROUTE_ASSESSMENT_EVIDENCE.forEach((evidenceByGoalId, assessmentId) => {
  const assessment = rawGoalById.get(assessmentId)
  assert(assessment, `CQR-104 route assessment ${assessmentId} is missing`)
  const examData = assessment.examData as {
    coveredGoalIds?: unknown
    taskContent?: unknown
  } | undefined
  // These reviewed tasks use the coverage IDs as preparation seeds, but a
  // transitive reduction may remove their redundant direct prerequisite edges.
  if (!WITHDRAWN_ROUTE_ASSESSMENT_IDS.has(assessmentId)) {
    const reviewedSeeds = assessmentId === 'dfd2628f-b44e-51b3-86e8-99158861be8c'
      ? ['89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2', '4a2bf015-052b-4af0-aed7-324259fa1a8a', 'd6dc0e02-831d-4894-a61a-852bcc74f147']
      : [...evidenceByGoalId.keys()]
    if (arrowInputRecords.some(row => row.goalId === assessmentId)) reviewedSeeds.push(DIRECTED_QUANTITY_GOAL_ID)
    assertReviewedPreparation(assessmentId, reviewedSeeds)
  }
  const extendedData = assessment.extendedData as Record<string, unknown> | undefined
  const withoutBavaria = ROUTE_ASSESSMENTS_WITHOUT_BAVARIA.has(assessmentId)
  assert.equal(
    extendedData?.applicabilityFromRequires,
    withoutBavaria ? undefined : true,
    `CQR-104 route assessment ${assessmentId} must derive applicability from its exact requires`,
  )
  assert.deepEqual(
    extendedData?.applicabilityOverrides,
    withoutBavaria ? assessment.applicability : undefined,
    `CQR-104 route assessment ${assessmentId} must not carry a jurisdiction override`,
  )
  if (withoutBavaria) assert.equal((assessment.applicability as {jurisdiction: string[]}).jurisdiction.includes('DE-BY'), false)
  if (WITHDRAWN_ROUTE_ASSESSMENT_IDS.has(assessmentId)) {
    // Retain the historical material below, without reviving its withdrawn
    // whole-competence claim or treating it as a current acquisition route.
    assert.deepEqual(examData?.coveredGoalIds, [])
    assert.equal(extendedData?.applicabilityProjection, 'excluded')
    assert.deepEqual(parentIdsByChild.get(assessmentId), ['151edbf8-eb68-5ef7-8786-43e56a281b0b'])
  } else {
    assert.deepEqual(
      [...evidenceByGoalId.keys()].sort(compareCodePoints),
      [...((examData?.coveredGoalIds ?? []) as string[])].sort(compareCodePoints),
      `CQR-104 route assessment ${assessmentId} needs an explicit task-content evidence binding for every covered goal`,
    )
  }
  const taskContent = String(examData?.taskContent ?? '')
  evidenceByGoalId.forEach((evidenceSnippets, coveredGoalId) => {
    evidenceSnippets.forEach((snippet) => {
      assert(
        taskContent.includes(snippet),
        `CQR-104 route assessment ${assessmentId} does not visibly assess ${coveredGoalId}; missing task evidence: ${snippet}`,
      )
    })
  })
})

// Actual transitive-reduction regression: the reviewed charge-conservation
// competency remains preparation through the retained charge-separation goal.
const reducedRouteAssessmentId = '119cb138-b0c4-559d-8f1a-a4ae42db0656'
/** The Bavarian upper courses prepare nerve signals with these Chemistry goals. */
const bavarianChemistryPreparations = [
  'a9c22adc-b543-5b0c-a2d8-3189facdff08',
  '13d4f336-ab16-54a7-9479-c920b458f385',
  '416dfd33-8b43-5c49-903c-9847b95e4208',
  'fcc73fb5-7413-557f-aea3-b9692a66ee75',
  '326d45bf-9f77-57d5-a054-93e76b034dd5',
  '988888bb-1f88-55f9-9a44-f3f60469a297',
  '5dd180f1-f1c8-5f76-9c9a-ea3fc3d921bf',
]
const retainedChargeGoalId = '80dd0a2b-1422-5b00-89ff-ec4d0faa047e'
const indirectChargeGoalId = 'dc7dd287-6eac-574d-818d-65cfb23a2d94'
const chargePreparationSeeds = [...CQR104_ROUTE_ASSESSMENT_EVIDENCE.get(reducedRouteAssessmentId)!.keys()]
assert(!(rawGoalById.get(reducedRouteAssessmentId)!.requires as string[]).includes(indirectChargeGoalId))
assert(collectWholeMaterialPrerequisiteClosure(preparationLandscape, reducedRouteAssessmentId)
  .atomicGoalIds.has(indirectChargeGoalId), 'the removed direct prerequisite must still have an actual preparation path')
const missingChargePath = structuredClone(preparationLandscape)
const retainedChargeGoal = missingChargePath.goals.find(({ id }) => id === retainedChargeGoalId)!
assert(retainedChargeGoal.requires.includes(indirectChargeGoalId))
retainedChargeGoal.requires = retainedChargeGoal.requires.filter((id) => id !== indirectChargeGoalId)
assert.deepEqual(missingChargePath.goals.find(({ id }) => id === reducedRouteAssessmentId)!.examData,
  rawGoalById.get(reducedRouteAssessmentId)!.examData, 'missing-path control must preserve the actual assessment material and coverage')
assert.throws(() => assertReviewedPreparation(reducedRouteAssessmentId, chargePreparationSeeds, missingChargePath),
  /full atomic preparation/u, 'removing the real retained path must fail despite unchanged assessment coverage')
const unresolvedChargeGoal = structuredClone(preparationLandscape)
unresolvedChargeGoal.goals = unresolvedChargeGoal.goals.filter(({ id }) => id !== indirectChargeGoalId)
assert.throws(() => assertReviewedPreparation(reducedRouteAssessmentId, chargePreparationSeeds, unresolvedChargeGoal),
  /unresolved current preparation/u, 'an unresolved prerequisite must remain a hard error')

const bwElectricalEnergyAssessment = rawGoalById.get('4996346f-ab5d-4d09-9b9e-b9e559af153d')
assert(bwElectricalEnergyAssessment, 'BW electrical-energy assessment is missing')
const reviewedBwElectricalEnergyAssessment = reviewBindingGoal(prerequisiteReductionContext,
  `${LANDSCAPE_ID}:4996346f-ab5d-4d09-9b9e-b9e559af153d`, bwElectricalEnergyAssessment)
const reviewedBwElectricalEnergyRequires = reviewedBwElectricalEnergyAssessment.requires as string[]
assert.deepEqual((bwElectricalEnergyAssessment.examData as { coveredGoalIds: string[] }).coveredGoalIds,
  (reviewedBwElectricalEnergyAssessment.examData as { coveredGoalIds: string[] }).coveredGoalIds,
  'BW electrical-energy coverage must retain its exact reviewed goals')
assertReviewedPreparation('4996346f-ab5d-4d09-9b9e-b9e559af153d', reviewedBwElectricalEnergyRequires)
assert.deepEqual(
  bwElectricalEnergyAssessment.applicability,
  { jurisdiction: ['DE-BW'] },
  'BW electrical-energy assessment must stay explicitly BW-only',
)
assert.deepEqual(
  bwElectricalEnergyAssessment.extendedData,
  {
    applicabilityMappingInheritance: 'boundary',
    applicabilityOverrides: { jurisdiction: ['DE-BW'] },
  },
  'BW electrical-energy assessment must retain its reviewed boundary override',
)
const bwElectricalEnergyTask = String(
  (bwElectricalEnergyAssessment.examData as { taskContent?: unknown })?.taskContent ?? '',
)
for (const snippet of [
  'Energieumwandlungskette',
  'nutzbare und unerwünschte Energieübertragungen',
  'unter gleichen Bedingungen energetisch geeigneter',
]) {
  assert(
    bwElectricalEnergyTask.includes(snippet),
    `BW electrical-energy assessment lacks task evidence: ${snippet}`,
  )
}

const genericSekIAssessment = rawGoalById.get(GENERIC_SEKI_ASSESSMENT_ID)
assert(genericSekIAssessment, 'generic Sek-I assessment is missing')
assert.equal(
  (genericSekIAssessment.extendedData as { applicabilityProjection?: unknown })?.applicabilityProjection,
  'excluded',
  'legacy aggregate Sek-I assessment must be excluded from applicability projection',
)
const genericSekIExtendedData = genericSekIAssessment.extendedData as {
  compatibilityOnly?: unknown
  applicabilityMappingInheritance?: unknown
  applicabilityOverrides?: unknown
}
assert.equal(
  genericSekIExtendedData.compatibilityOnly,
  true,
  'legacy aggregate Sek-I assessment must remain explicitly classified as compatibility-only',
)
assert.equal(
  genericSekIAssessment.applicability,
  undefined,
  'excluded legacy aggregate assessment must not retain compiled jurisdiction applicability',
)
assert.equal(
  genericSekIExtendedData.applicabilityMappingInheritance,
  undefined,
  'excluded legacy aggregate assessment needs no mapping-inheritance boundary',
)
assert.equal(
  genericSekIExtendedData.applicabilityOverrides,
  undefined,
  'excluded legacy aggregate assessment must not retain jurisdiction overrides',
)
const applicabilityOverrideRegistry = readJson<{
  version: number
  landscapes: Array<{
    landscapeId: string
    goalApplicabilityOverrides?: Record<string, { jurisdiction?: string[] }>
  }>
}>(APPLICABILITY_OVERRIDE_REGISTRY_PATH)
const genericSekIRegistryOverride = applicabilityOverrideRegistry.landscapes
  .find(({ landscapeId }) => landscapeId === LANDSCAPE_ID)
  ?.goalApplicabilityOverrides?.[GENERIC_SEKI_ASSESSMENT_ID]
assert.equal(
  genericSekIRegistryOverride,
  undefined,
  'excluded legacy aggregate assessment must not retain an external applicability override',
)
const applicabilityCompilation = buildApplicabilityCompilation()
const physicsApplicabilityReport = applicabilityCompilation.reports.find(
  ({ landscapeId }) => landscapeId === LANDSCAPE_ID,
)
assert(physicsApplicabilityReport, 'applicability compiler lacks canonical Physics report')
assert.equal(
  physicsApplicabilityReport.summary.errors,
  0,
  'Physics applicability compilation must not lose evidence for any goal',
)
for (const { goalId, skillGoalId } of reviewedMotionTasks) {
  const task = physicsApplicabilityReport.goals.find(row => row.goalId === goalId)!
  assert.deepEqual(task.compiledApplicability, rawGoalById.get(skillGoalId)?.applicability, goalId)
  assert(physicsApplicabilityReport.findings.every(f => f.goalId !== goalId || f.code !== 'APV-201'))
}
const closingApplicability = physicsApplicabilityReport.goals.find(row => row.goalId === motionClosingId)!
assert.deepEqual(closingApplicability.compiledApplicability, rawGoalById.get(motionClosingId)?.applicability)
assert(physicsApplicabilityReport.findings.every(f => f.goalId !== motionClosingId || f.code !== 'APV-201'))
// An experiment added directly below the subject root must not inherit broad
// parent mappings as if every Land explicitly required its personal execution.
const transistorExecutionId = '77ab31a9-8961-511c-8637-06e98023d869'
assert.equal(
  (rawGoalById.get(transistorExecutionId)?.extendedData as Record<string, unknown>)?.applicabilityMappingInheritance,
  'boundary',
)
for (const goalId of [transistorExecutionId, '2cfd5c6a-a16a-5f90-aab7-b27b29271f72']) {
  assert.deepEqual(rawGoalById.get(goalId)?.applicability, { jurisdiction: ['DE-BY'] })
  assert.deepEqual(physicsApplicabilityReport.goals.find(goal => goal.goalId === goalId)?.compiledApplicability,
    { jurisdiction: ['DE-BY'] }, 'own execution stays bound to its actual source clause')
}
for (const goalId of ['dc55adac-91a5-5cc3-ab47-be008480616f', '8670cff6-fe9c-5f7e-8cba-d170134965a6']) {
  const expected = { jurisdiction: ['DE-BW', 'DE-BY', 'DE-HE', 'DE-SL', 'DE-SN'] }
  assert.deepEqual(rawGoalById.get(goalId)?.applicability, expected)
  assert.deepEqual(physicsApplicabilityReport.goals.find(goal => goal.goalId === goalId)?.compiledApplicability,
    expected, 'functional diode scope follows source mappings and actual necessary preparation')
}
const compiledGenericSekIApplicability = physicsApplicabilityReport.goals.find(
  ({ goalId }) => goalId === GENERIC_SEKI_ASSESSMENT_ID,
)
assert(compiledGenericSekIApplicability, 'applicability compiler lacks generic compatibility endpoint')
assert.deepEqual(
  compiledGenericSekIApplicability.compiledApplicability,
  {},
  'excluded legacy aggregate assessment must compile to no jurisdiction',
)
assert.deepEqual(
  compiledGenericSekIApplicability.evidence,
  [],
  'excluded legacy aggregate assessment must compile without applicability evidence',
)
assert(
  (parentIdsByChild.get(GENERIC_SEKI_ASSESSMENT_ID) ?? []).length === 0,
  'excluded legacy aggregate assessment must not remain in the live practice cluster',
)

const rolloutSubjects = readJson<{subjects: Array<{subject: string; semanticAtomicityConfigPath: string}>}>(
  'curricula/DE/Gymnasium/quality/deep-understanding-rollout/de-gymnasium-math-physics.config.json',
).subjects
const physicsRollouts = rolloutSubjects.filter(({subject}) => subject === 'physik')
assert.equal(physicsRollouts.length, 1, 'one current Physics atomicity review must be configured')
const atomicityConfig = readJson<{
  reviewId: string
  ruleVersion: string
  landscapeId: string
  landscapePath: string
  reviewPath: string
}>(physicsRollouts[0].semanticAtomicityConfigPath)
assert.equal(atomicityConfig.landscapeId, LANDSCAPE_ID)
assert.equal(atomicityConfig.landscapePath, LANDSCAPE_PATH)
const atomicityRecords = readJsonLines<AtomicityReviewRecord>(atomicityConfig.reviewPath)
assert.equal(atomicityRecords.length, EXPECTED_COUNTS.curricularAtomic)
const reviewedAtomicGoalIds = new Set<string>()
atomicityRecords.forEach((record) => {
  assert.equal(record.schemaVersion, 1)
  assert.equal(record.reviewId, atomicityConfig.reviewId)
  assert.equal(record.ruleVersion, atomicityConfig.ruleVersion)
  assert.equal(record.landscapeId, LANDSCAPE_ID)
  assert.equal(record.status, 'atomic', `${record.goalId} is not an approved atomic goal`)
  assert.equal(record.semanticAtomic, true, `${record.goalId} is not marked semanticAtomic`)
  assert(!reviewedAtomicGoalIds.has(record.goalId), `duplicate atomicity record ${record.goalId}`)
  const goal = goalById.get(record.goalId)
  assert(goal, `obsolete atomicity record ${record.goalId}`)
  assert.equal(record.fingerprint, atomicityFingerprint(goal, record.ruleVersion), `stale atomicity record ${record.goalId}`)
  reviewedAtomicGoalIds.add(record.goalId)
})

const mathProfile = readJson<{
  semanticKindDecisions: { sourceFingerprint: SourceFingerprintContract }
}>(MATH_PROFILE_PATH)
const fingerprintContract = mathProfile.semanticKindDecisions.sourceFingerprint
assert.equal(fingerprintContract.contractId, 'semantic-kind-source-fingerprint-v1')
assert.equal(fingerprintContract.algorithm, 'sha-256-over-skillpilot-canonical-json-v1')
assert.equal(fingerprintContract.domain, 'skillpilot:semantic-kind-source-fingerprint:v1')
assert.equal(fingerprintContract.canonicalJsonProfile, 'semantic-normal-form-v1')
assert.equal(fingerprintContract.canonicalJsonProfileVersion, '1.0.0')
assert.equal(
  fingerprintContract.canonicalJsonProfileSha256,
  sha256(readFileSync(resolve(repoRoot, fingerprintContract.canonicalJsonProfilePath), 'utf8')),
)
const mathGoalIds = new Set(mathLandscape.goals.map(({ id }) => id))
const chemistryGoalIds = new Set(chemistryLandscape.goals.map(({ id }) => id))
const foreignContainsEdges: Array<{ ownerId: string; goalId: string }> = []
const foreignRequiresEdges: Array<{ ownerId: string; goalId: string }> = []
rawLandscape.goals.forEach((goal) => {
  for (const relation of ['contains', 'requires'] as const) {
    const references = Array.isArray(goal[relation]) ? goal[relation] as unknown[] : []
    references.forEach((reference) => {
      const goalId = typeof reference === 'string'
        ? reference
        : String((reference as { goalId?: unknown }).goalId ?? '')
      if (rawGoalById.has(goalId)) return
      const edge = { ownerId: String(goal.id), goalId }
      if (relation === 'contains') foreignContainsEdges.push(edge)
      else foreignRequiresEdges.push(edge)
    })
  }
})
assert.deepEqual(foreignContainsEdges, [], 'Physics canonical contains must remain subject-internal')
// Single-slit diffraction uses radian angles. Its scalar superposition model
// drops both spatial vector prerequisites from the 169 edges after the Bell task.
// Comparing wavelengths requires conversion to a common unit, not the harmonic wave model.
// S1.07 moves evaluation of functions out of the first acceleration model.
// Replay the exact 168 earlier edges, then check every current edge below.
const accelerationMathEdges = [
  ['0b4f2020-8486-5372-9cb9-6e59f698ac2d', '09f47964-2cd0-410e-93ee-9632b582fc91'],
  ['16caf92e-2800-57d1-946c-5b92ce848a96', '87c55be5-06a9-41e2-a0d4-c60f7c8b8078'],
  ['2622bef1-bdbc-504e-b468-b600b2ca3ed8', 'c65ecabf-d00b-4e2d-99ae-b64692325ffb'],
  ['262f807a-30d0-503e-986f-856cbd048e8e', 'a6469c01-6ca3-5eb2-a82c-94f3d0560b32'],
  ['4ab1cf6d-b808-5b86-9291-85df0b9f2496', '9023226b-fc17-412b-807c-2bb45cd551d5'],
  ['5f289cdc-fda1-4058-b44f-041ba1398e79', 'ca623958-c204-5d1b-bdd0-3f76765674cb'],
  ['5fd45dbc-0eb1-591b-99a9-7386336f1456', '2231c29b-eb4e-51ae-9cb1-eb033bf16099'],
  ['e790de73-f8e5-4027-bc05-9f12a0e8c9cb', '87c55be5-06a9-41e2-a0d4-c60f7c8b8078'],
  ['e918b31f-6f39-5dee-ade6-3617080fb24f', 'd658e26a-e351-4bca-824e-f346deaa87c5'],
] as const
const priorForeignEdges = new Set(foreignRequiresEdges.map(({ ownerId, goalId }) => ownerId + '>' + goalId))
assert.equal(priorForeignEdges.size, foreignRequiresEdges.length)
// Replay Path A before S1.07. Match each edge, including the owner, so a
// swap between tasks cannot preserve the proof by keeping the same totals.
// Predicting the effect of doubling a sphere's radius still requires
// substitution. The GK now reaches it directly, bypassing Coulomb's law.
assert.equal(foreignRequiresEdges.length, 180)
// Two goals of grade 10 of 27 Dec 2026 convert units and multiply rational numbers themselves.
for (const edge of [
  '6b10982f-e86d-5151-a70f-ac1fb35f2449>f2e42af5-67a6-477e-82ea-e65b09cc6cb3',
  '8af5b369-c3fb-5526-8ae3-2cafcd83fad7>ee48e811-4c9c-5080-9836-8403fc9f0810',
]) assert(priorForeignEdges.delete(edge), edge)
// The lower secondary course of 25 Dec 2026 adds five direct uses of Mathematics and drops eleven
// that no action uses or that another prerequisite already reaches.
for (const edge of [
  '16b94a12-ecc5-5b5c-85b6-87b4290bebf8>b7cc2fc4-c695-5a97-93b0-3a619c632ca8',
  'a12fddce-0215-58d9-bd91-21be8a960d25>346efb31-c400-5bd3-a698-dd9a7e1bc3f7',
  'b57427c9-1af5-5daa-8c65-b84a4cc20785>2f3d24e7-2450-55d8-97c2-3e106d2854c6',
  'c2d6bdf1-8077-50fb-a8b5-2f0b7e3493f0>2345ae25-5805-4c72-b830-32e63cc6262a',
  'f92b5b8a-327f-50d2-8313-6a142399ebf0>57fbbf31-9b8c-5408-9af5-fbc73acd12bb',
]) assert(priorForeignEdges.delete(edge), edge)
for (const edge of [
  '1730c01d-8c85-57df-b031-c11e2a0511b1>f08d06dc-139d-5fd2-892c-8cc919b1e4fc',
  '2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b>2c4830e6-a8d5-48d0-9202-3b7d18a419c2',
  '38e0ff49-f132-44c8-b17a-73dada5344db>2c4830e6-a8d5-48d0-9202-3b7d18a419c2',
  '58db62d4-458f-5e2d-9ca0-968e09f4944b>f8704a7b-e93d-4e32-b0f9-1b171545fe28',
  '66256e22-44a3-5939-8862-821e29d6711d>c1f50bcc-7848-4e49-b9de-0ec030cc6bca',
  '74a74132-fa39-541c-8d3c-696cf228452d>f8704a7b-e93d-4e32-b0f9-1b171545fe28',
  '78cf6eff-b3bc-5444-9ef8-5d39dae8d17d>f8704a7b-e93d-4e32-b0f9-1b171545fe28',
  '79cb1695-f985-443a-b93e-27b57ab474b7>2f3d24e7-2450-55d8-97c2-3e106d2854c6',
  '8c9394cb-f54a-508d-9750-4c49e31b3fa9>ee48e811-4c9c-5080-9836-8403fc9f0810',
  'b39ae8fb-4358-5866-8adf-3d5365368eeb>4eeab7d5-eeb3-579b-845e-1c52ffe9e89f',
  'e918b31f-6f39-5dee-ade6-3617080fb24f>d658e26a-e351-4bca-824e-f346deaa87c5',
]) {
  assert(!priorForeignEdges.has(edge), edge)
  priorForeignEdges.add(edge)
}
assert.equal(priorForeignEdges.size, 184)
// Two goals of the eight blocks of 24 Dec 2026 use Mathematics at first use.
for (const edge of [
  '73d52175-f28e-5046-8193-9212da8d0ce9>9db266a2-1889-5792-82b0-a7463f0832f1',
  'e8a2f235-3702-573a-a305-d13231acc501>8d30d241-0247-48ac-83d3-4e0de61584d3',
]) assert(priorForeignEdges.delete(edge), edge)
assert(priorForeignEdges.delete('98e42cda-9e5d-5910-b2c0-3e631fd20c78>a6469c01-6ca3-5eb2-a82c-94f3d0560b32'))
// The Q2 and Q3 blocks add two prerequisites where the first action needs them and drop one that no action used.
for (const edge of [
  '692db5b6-8be1-5c7b-8307-3a02afb21ea0>9db266a2-1889-5792-82b0-a7463f0832f1',
  'd2860d7f-32ff-5d74-b2f8-b7bfc8d75aec>6596405a-9728-41df-9163-53670ec2a937',
]) assert(priorForeignEdges.delete(edge), edge)
const droppedWellEdge = '51bc5513-6879-548f-b19a-9746b667f1a3>f08d06dc-139d-5fd2-892c-8cc919b1e4fc'
assert(!priorForeignEdges.has(droppedWellEdge))
priorForeignEdges.add(droppedWellEdge)
assert.equal(priorForeignEdges.size, 180)
for (const [ownerId, goalId] of [
  ['09f2cdbd-64e0-55d2-ada7-1190f4fd50df', 'd0a9e407-e654-5940-958f-6f608bf3d654'],
  [RESISTANCE_ATLAS_TARGET, 'c1f50bcc-7848-4e49-b9de-0ec030cc6bca'],
  [DISCHARGE_ATLAS_TARGET, '269675a9-13cd-4a3a-ab75-63794f5c9710'],
  [DISCHARGE_ATLAS_TARGET, '781f133a-08bb-54b9-8fda-efa2f8f9b12c'],
  ['cf93e0c9-f911-5305-af90-07dbb5c9f6fa', '350fc8b1-ead0-4239-b28a-217cbd3bd1c3'],
  ['cf93e0c9-f911-5305-af90-07dbb5c9f6fa', 'ece68088-71a8-466b-874c-09e6baac19fc'],
]) assert(priorForeignEdges.delete(ownerId + '>' + goalId), ownerId)
for (const edge of [
  '09f2cdbd-64e0-55d2-ada7-1190f4fd50df>ae5010cc-ea8d-5b14-aa4a-b0f2b5846a75',
  'e359f8bb-6106-44aa-9edf-694528d2d2a9>2c4830e6-a8d5-48d0-9202-3b7d18a419c2',
]) {
  assert(!priorForeignEdges.has(edge), edge)
  priorForeignEdges.add(edge)
}
assert.equal(priorForeignEdges.size, 176)
assert.equal(w1RowDigest([...priorForeignEdges].sort()), '2b570320f0d3dbc5c856863045309e943ece8f86507ef286964ac243fb0f637b')
const accelerationForeignGoals = new Set([...priorForeignEdges].map(edge => edge.split('>')[1]))
assert.equal(accelerationForeignGoals.size, 63)
assert.equal([...accelerationForeignGoals].filter(id => mathGoalIds.has(id)).length, 62)
for (const [ownerId, goalId] of accelerationMathEdges) assert(priorForeignEdges.delete(ownerId + '>' + goalId), ownerId)
const priorFunctionEdge = 'e4b38061-1f28-43ad-8371-a3e7c0e81856>c65ecabf-d00b-4e2d-99ae-b64692325ffb'
assert(!priorForeignEdges.has(priorFunctionEdge))
priorForeignEdges.add(priorFunctionEdge)
assert.equal(priorForeignEdges.size, 168)
assert.equal(w1RowDigest([...priorForeignEdges].sort()), '916699266ccd12bf3c9ec83719e219df4d43fe36feca28e4df16512a5814f998')
for (const [ownerId, required] of [
  ['4a7cbe83-b694-57d3-85ce-1eeca418daaf', ['f2e42af5-67a6-477e-82ea-e65b09cc6cb3']],
  ['f6a3a602-1e45-5018-b0ff-3d49933cf634', ['c8818eae-0c4d-4fa1-9085-04a9c95a668b']],
  ['b9fcbad4-a855-54b7-8017-4caac1e2ffb7', ['91571d3f-3651-4477-ba21-320fc4077453']],
  [FORCE_BALANCE_GOAL_ID, ['4b67bed9-06da-40b2-a306-24e9e7dfd390']],
  ['6affc2ea-ecd2-4fcd-8877-3ffa15b0425b', ['a6469c01-6ca3-5eb2-a82c-94f3d0560b32']],
  ['f532c772-7b6e-59aa-ad65-e0eeafc3767f', ['a6469c01-6ca3-5eb2-a82c-94f3d0560b32']],
  ['2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b', []],
  ['53afbda1-5776-502b-8867-471975d7b766', ['4eeab7d5-eeb3-579b-845e-1c52ffe9e89f', 'ee48e811-4c9c-5080-9836-8403fc9f0810']],
  ['059c1adc-e4d2-5222-a923-15abc417d59f', ['b1dcc191-d046-50de-984a-ee5c17157628']],
] as const) {
  assert.deepEqual(foreignRequiresEdges.filter(edge => edge.ownerId === ownerId).map(edge => edge.goalId).sort(compareCodePoints),
    required)
}
foreignRequiresEdges.forEach(({ ownerId, goalId }) => {
  assert(mathGoalIds.has(goalId) || chemistryGoalIds.has(goalId),
    `foreign prerequisite ${goalId} has no configured canonical owner`)
  const current = collectWholeMaterialPrerequisiteClosure(preparationLandscape, ownerId)
  assert.deepEqual([...current.unresolvedReferences], [], `unresolved current foreign preparation for ${ownerId}`)
  assert(current.atomicGoalIds.has(goalId), `current full preparation lost direct foreign demand ${ownerId}->${goalId}`)
})
// Displacement (06194412), planar norm (3b6fa042) and direction angle (b954088f)
// replace direct Pythagoras (4d78bbcc), which remains reachable through the planar norm.
assert.equal(
  new Set(foreignRequiresEdges.map(({ goalId }) => goalId)).size,
  70,
  'Physics directly requires 69 Mathematics atoms and one Chemistry atom',
)
assert.equal(new Set(foreignRequiresEdges.filter(({ goalId }) => mathGoalIds.has(goalId)).map(({ goalId }) => goalId)).size, 69)
assert.deepEqual(foreignRequiresEdges.filter(({ goalId }) => chemistryGoalIds.has(goalId)), [
  { ownerId: 'db47ac91-7bb0-5ba3-b39d-e2d6fc98396e', goalId: '5dd180f1-f1c8-5f76-9c9a-ea3fc3d921bf' },
])
assert(!foreignRequiresEdges.some(({ goalId }) => goalId === '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'))
const spectrumTransferAssessmentId = 'c2a6ce42-ba20-55c4-b958-c9edb4b98c4c'
const spectrumTransferGoalId = 'f06c581a-7157-584e-a692-99bcd613cff9'
const spectrumTransferMathPreparation = [
  '4eeab7d5-eeb3-579b-845e-1c52ffe9e89f', // Add/subtract the signed decimal time samples.
  'ee48e811-4c9c-5080-9836-8403fc9f0810', // Compute the reciprocal frequency for the period.
  'f2e42af5-67a6-477e-82ea-e65b09cc6cb3', // Convert the resulting seconds to milliseconds.
]
const spectrumTransferAssessment = rawGoalById.get(spectrumTransferAssessmentId)
assert(spectrumTransferAssessment, 'the released spectrum-transfer assessment is missing')
assert.deepEqual(spectrumTransferAssessment.requires,
  [...spectrumTransferMathPreparation, spectrumTransferGoalId].sort(compareCodePoints),
  'the existing independent spectrum task needs its own arithmetic and unit preparation')
const spectrumTransferPreparation = collectWholeMaterialPrerequisiteClosure(preparationLandscape, spectrumTransferAssessmentId)
assert.deepEqual([...spectrumTransferPreparation.unresolvedReferences], [])
for (const goalId of [spectrumTransferGoalId, ...spectrumTransferMathPreparation]) {
  assert(spectrumTransferPreparation.atomicGoalIds.has(goalId),
    `spectrum-transfer task preparation lost ${goalId}`)
}
assert.deepEqual((spectrumTransferAssessment.examData as { coveredGoalIds: string[] }).coveredGoalIds,
  [spectrumTransferGoalId], 'necessary Mathematics preparation must not become assessment coverage')
// The canary is a task whose frozen V9 review binds a reviewed value that differs from the current raw goal only
// in `requires`. Until 7 December 2026 it was the Hessian Abitur task LK C1 (`000b2764`); since its prerequisites
// name what it examines, that task left the frozen proof, and the grade 5 task 1 served instead. Its own
// prerequisites changed with the lower secondary course of 25 December 2026; since then an older task outside the
// course without a Land serves, because the work on the blocks of that course does not touch it.
const mathFixtureGoal = rawMathLandscape.goals.find(({ id }) => id === 'c34c6132-f85d-59be-8b95-032ddfc0d0de')
assert(mathFixtureGoal, 'known mathematics source-fingerprint fixture is missing')
const mathFixtureKey = `${String(rawMathLandscape.landscapeId)}:${String(mathFixtureGoal.id)}`
const reviewedMathFixtureGoal = reviewBindingGoal(prerequisiteReductionContext, mathFixtureKey, mathFixtureGoal)
assert.equal(
  sourceFingerprint(reviewedMathFixtureGoal, fingerprintContract),
  'sha256:a1db9729d2dfc35d0259f2ad3bd3ec0e82638627aac45579133fa2525e3a7a41',
  'semantic-kind source-fingerprint implementation drifted from the reviewed mathematics fixture',
)
assert.deepEqual(reviewedMathFixtureGoal.requires, [
  'f52e9d72-4995-5c80-91d2-7761ea0cbec0', '6bb52f96-6320-5a34-afb0-db9b471dd4ac',
  'bce2c2cb-5594-5c19-8ae7-bd8c5e1ada82', '11c88ea2-8502-5008-bec2-3e491c75ace4',
])
assert.deepEqual(mathFixtureGoal.requires, ['bce2c2cb-5594-5c19-8ae7-bd8c5e1ada82', '11c88ea2-8502-5008-bec2-3e491c75ace4'])
assert.deepEqual({ ...reviewedMathFixtureGoal, requires: mathFixtureGoal.requires }, mathFixtureGoal,
  'the reviewed Math canary differs only by the certified raw prerequisite materialization')
assert.notEqual(
  sourceFingerprint(reviewBindingGoal(undefined, mathFixtureKey, mathFixtureGoal), fingerprintContract),
  sourceFingerprint(reviewedMathFixtureGoal, fingerprintContract),
  'without the verified context the current raw Math value cannot satisfy the historical canary',
)
if (prerequisiteReductionContext) {
  assert.throws(() => reviewBindingGoal(prerequisiteReductionContext, `${LANDSCAPE_ID}:${String(mathFixtureGoal.id)}`,
    mathFixtureGoal), /snapshot/u, 'the Physics owner cannot bind the Math canary')
  assert.throws(() => reviewBindingGoal(prerequisiteReductionContext, mathFixtureKey,
    { ...mathFixtureGoal, examples: ['unreviewed drift'] }), /snapshot/u,
  'unrelated Math canary drift is rejected before historical comparison')
}

const ledger = readJson<SemanticKindLedger>(LEDGER_PATH)
const ledgerSchema = readJson<Record<string, unknown>>(LEDGER_SCHEMA_PATH)
const ledgerAjv = new Ajv2020({ allErrors: true, strict: true })
addFormats(ledgerAjv)
const validateLedger = ledgerAjv.compile(ledgerSchema)
assert(validateLedger(ledger), ledgerAjv.errorsText(validateLedger.errors, { separator: '; ' }))
assert.equal(ledger.documentType, 'semantic-kind-ledger')
assert.equal(ledger.ledgerFormatVersion, 2)
assert.equal(ledger.ledgerId, 'de-gymnasium-physik-semantic-kinds-v1')
assert.equal(
  ledger.profileId,
  ledger.ledgerId,
  'Physics profileId is the embedded decision-profile identity, not a phantom ontology profile',
)
assert.equal(ledger.profileVersion, '1.0.0')
assert.equal(ledger.sourceLandscapeId, LANDSCAPE_ID)
assert.equal(ledger.sourceLandscapePath, LANDSCAPE_PATH)
assert.equal(ledger.sourceFingerprintContractId, fingerprintContract.contractId)
assert.equal(ledger.reviewMethod, 'one-time-reviewed-pilot-migration-v1')
assert.deepEqual(ledger.counts, EXPECTED_COUNTS)
assert.equal(ledger.decisions.length, EXPECTED_COUNTS.total)
assert.deepEqual(
  ledger.decisions.map(({ goalId }) => goalId),
  landscape.goals.map(({ id }) => id),
  'Physics semantic-kind decisions must follow the complete current canonical inventory',
)
const decisionByGoalId = new Map<string, SemanticKindDecision>()
const actualCounts: SemanticKindLedger['counts'] = {
  curricularAtomic: 0,
  curricularArea: 0,
  practiceAssessment: 0,
  programStructure: 0,
  memory: 0,
  runtimeSupport: 0,
  orientation: 0,
  total: 0,
}
const e1CoreReviewBase = 'curricula/DE/Gymnasium/quality/goal-evidence/2026-11-24/e1-current-nine-v1/core-independent-review/'
const e1CoreActivationPath = `${e1CoreReviewBase}activation.receipt.json`
assert.equal(sha256(readFileSync(resolve(repoRoot, e1CoreActivationPath), 'utf8')),
  '77455058b522c5f145178da62a0c12592e81ec7548dbe33ea0dc9ec9f8a326c2')
const e1CoreActivation = readJson<{ atomicGoalIds: string[]; semanticKindGoalIds: string[]; unanimousAtomicityCount: number; unanimousKindCount: number }>(e1CoreActivationPath)
assert.equal(e1CoreActivation.unanimousAtomicityCount, 9)
assert.equal(e1CoreActivation.unanimousKindCount, 12)
assert.equal(e1CoreActivation.atomicGoalIds.length, 9)
assert.equal(e1CoreActivation.semanticKindGoalIds.length, 12)
for (const round of ['a', 'b']) {
  const result = readJson<{ semanticKindReviews: Array<{ goalId: string; semanticKind: SemanticKind }> }>(`${e1CoreReviewBase}round-${round}/response.json`)
  for (const id of e1CoreActivation.semanticKindGoalIds) {
    const kind = result.semanticKindReviews.filter(row => row.goalId === id)
    assert.equal(kind.length, 1)
    assert.equal(kind[0].semanticKind, e1CoreActivation.atomicGoalIds.includes(id) ? 'curricularAtomic' : 'practiceAssessment')
  }
}
const semanticKindSourceMatches = (
  decision: Pick<SemanticKindDecision, 'goalId' | 'sourceFingerprint'>,
  rawGoal: Record<string, unknown>,
  context: VerifiedPrerequisiteReductionContext | undefined,
): boolean => {
  // Validate even a currently matching fingerprint against the opaque snapshot.
  const historical = reviewBindingGoal(context, `${LANDSCAPE_ID}:${decision.goalId}`, rawGoal)
  return decision.sourceFingerprint === sourceFingerprint(rawGoal, fingerprintContract)
    || (context !== undefined && decision.sourceFingerprint === sourceFingerprint(historical, fingerprintContract))
}
const currentBindingFixture = rawLandscape.goals[0]
const currentMatchingDecision = {
  goalId: String(currentBindingFixture.id), sourceFingerprint: sourceFingerprint(currentBindingFixture, fingerprintContract),
}
assert.throws(() => semanticKindSourceMatches(currentMatchingDecision, currentBindingFixture,
  {} as VerifiedPrerequisiteReductionContext), /forged/u)
if (prerequisiteReductionContext) {
  assert.throws(() => semanticKindSourceMatches({ ...currentMatchingDecision, goalId: String(mathFixtureGoal.id) },
    currentBindingFixture, prerequisiteReductionContext), /snapshot/u, 'a foreign goal binding cannot authorize a matching hash')
  const changedBindingFixture = { ...currentBindingFixture, examples: ['unverified snapshot change'] }
  assert.throws(() => semanticKindSourceMatches({ ...currentMatchingDecision,
    sourceFingerprint: sourceFingerprint(changedBindingFixture, fingerprintContract),
  }, changedBindingFixture, prerequisiteReductionContext), /snapshot/u,
  'a freshly matching fingerprint cannot authorize a changed current snapshot')
}
ledger.decisions.forEach((decision) => {
  assert(!decisionByGoalId.has(decision.goalId), `duplicate semantic-kind decision ${decision.goalId}`)
  const goal = goalById.get(decision.goalId)
  const rawGoal = rawGoalById.get(decision.goalId)
  assert(goal && rawGoal, `obsolete semantic-kind decision ${decision.goalId}`)
  assert.equal(decision.decisionStatus, 'authoritative')
  if (decision.sourceFingerprint !== sourceFingerprint(rawGoal, fingerprintContract)) {
    assert.equal(semanticKindSourceMatches(decision, rawGoal, undefined), false,
      `without a context the original stale source guard remains strict: ${decision.goalId}`)
  }
  assert(semanticKindSourceMatches(decision, rawGoal, prerequisiteReductionContext),
    `stale source fingerprint ${decision.goalId}`)
  assert.deepEqual(
    { semanticKind: decision.semanticKind, decisionBasis: decision.decisionBasis },
    explicitClassification(goal, reviewedAtomicGoalIds, goalById, parentIdsByChild),
    `semantic-kind decision lacks its explicit reviewed Physics basis for ${decision.goalId}`,
  )
  actualCounts[decision.semanticKind] += 1
  actualCounts.total += 1
  decisionByGoalId.set(decision.goalId, decision)
})
assert.equal(decisionByGoalId.size, goalById.size, 'semantic-kind ledger must bind every Physics goal exactly once')
assert.deepEqual(actualCounts, EXPECTED_COUNTS)
const lowerMomentumKindsPath = 'curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/inventory/lower-assessments-kinds.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, lowerMomentumKindsPath), 'utf8')), 'b8da1f2bf192ca1039591a003ac975fff2eb49b6039bfbeeac0e2b939deaea8c')
const lowerMomentumKinds = readJson<{
  root: { goalId: string; previousChildren: number; currentChildren: number; currentSourceFingerprint: string }
  newExams: Array<{ goalId: string; canonicalPayloadSha256: string; sourceFingerprint: string; semanticKind: string; contentReview: EvidenceFile }>
}>(lowerMomentumKindsPath)
const examFormPath = 'curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/k1-v4/exam-form-successor.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, examFormPath), 'utf8')), 'd9dd798d0d119a19066a606de1b2ce982d3ce52d4e27463e0ee78954c9364a40')
type ExerciseParentReview = {
  goalId: string; previousChildren: number; currentChildren: number
  previousSourceFingerprint: string; currentSourceFingerprint: string
}
const examForms = readJson<{
  historicalK2Placement: EvidenceFile; root: ExerciseParentReview; lowerStageExercises: ExerciseParentReview
  total: number; practiceAssessments: number
  currentGoals: Array<{
    goalId: string; currentCanonicalPayloadSha256: string; currentParentGoalId: string; currentTag: string
    sourceFingerprint: string; reviewedCandidate: EvidenceFile; releasedGoal: EvidenceFile
    contentReview: EvidenceFile; reviewedSourceArtifact: EvidenceFile; sourceArtifact: EvidenceFile
    unchangedExamFields: Record<string, string>
  }>
}>(examFormPath)
const verifyExerciseArtifact = (file: EvidenceFile) =>
  assert.equal(sha256(readFileSync(resolve(repoRoot, file.path), 'utf8')), file.sha256, file.path)
verifyExerciseArtifact(examForms.historicalK2Placement)
assert.equal(examForms.historicalK2Placement.path, lowerMomentumKindsPath)
// These counts describe the sealed H release. N's complete current inventory
// is checked independently against the semantic-kind ledger above.
assert.equal(examForms.total, 869)
assert.equal(examForms.practiceAssessments, 250)
const priorMeanForce = lowerMomentumKinds.newExams[0]
assert.equal(priorMeanForce.goalId, 'b50e9903-58b3-520d-96bf-d5bc1fe51ebf')
const exerciseIds = examForms.currentGoals.map(r => r.goalId)
assert.deepEqual(exerciseIds, ['d8fc6295-d0db-59e5-bd90-080bbc508c3a', priorMeanForce.goalId])
const rootForPractice = rawGoalById.get(examForms.root.goalId)!
assert.equal(examForms.root.goalId, lowerMomentumKinds.root.goalId)
assert.equal(examForms.lowerStageExercises.goalId, '21ab0854-4d67-5233-9495-ae208e152a3c')
assert.equal(examForms.root.previousChildren, lowerMomentumKinds.root.currentChildren)
assert.equal(examForms.root.currentChildren, lowerMomentumKinds.root.currentChildren + 1)
assert.equal(examForms.root.previousSourceFingerprint, lowerMomentumKinds.root.currentSourceFingerprint)
const arrowAssessmentId = '2569d84a-5bf1-542b-bc43-6ade1df971c4'
const rootChildren = physicsHistory.prior.goals.find(goal => goal.id === rootForPractice.id)!.contains
assert.deepEqual(rootForPractice.contains, [...rootChildren, ...COURSE_ASSESSMENT_IDS])
assert.equal(rootChildren[1], DIRECTED_QUANTITY_GOAL_ID)
assert.deepEqual(rootChildren.slice(-4), W1_ADDED_CATALOG_IDS)
const rootAtArrows = {...rootForPractice, contains: rootChildren.filter(id => !W1_ADDED_CATALOG_IDS.includes(id))}
assert.equal(rootAtArrows.contains.at(-1), arrowAssessmentId)
const rootBeforeArrows = {...rootAtArrows, contains: rootAtArrows.contains.filter(id => id !== DIRECTED_QUANTITY_GOAL_ID && id !== arrowAssessmentId)}
assert.equal(rootBeforeArrows.contains.length + 2, rootAtArrows.contains.length)
assert.deepEqual(rootBeforeArrows.contains.slice(-2), [priorMeanForce.goalId, exerciseIds[0]])
assert.equal(fingerprintSemanticKindSourceGoal({...rootBeforeArrows, contains: rootBeforeArrows.contains.slice(0, -1)}), examForms.root.previousSourceFingerprint)
assert.equal(examForms.lowerStageExercises.previousChildren, 70)
assert.equal(examForms.lowerStageExercises.currentChildren, 70)
assert.equal(examForms.lowerStageExercises.previousSourceFingerprint, examForms.lowerStageExercises.currentSourceFingerprint)
for (const parent of [examForms.root, examForms.lowerStageExercises]) {
  const historicalParent = parent.goalId === rootForPractice.id ? rootBeforeArrows : rawGoalById.get(parent.goalId)!
  assert.equal((historicalParent.contains as string[]).length, parent.currentChildren)
  assert.equal(fingerprintSemanticKindSourceGoal(historicalParent), parent.currentSourceFingerprint)
  assert.equal(decisionByGoalId.get(parent.goalId)?.sourceFingerprint,
    fingerprintSemanticKindSourceGoal(rawGoalById.get(parent.goalId)!))
}
for (const row of examForms.currentGoals) {
  for (const file of [row.reviewedCandidate, row.releasedGoal, row.contentReview, row.reviewedSourceArtifact, row.sourceArtifact]) {
    verifyExerciseArtifact(file)
  }
  const reviewed = readJson<Record<string, unknown>>(row.reviewedCandidate.path)
  const released = readJson<Record<string, unknown>>(row.releasedGoal.path)
  assert.deepEqual(parentIdsByChild.get(row.goalId), [rootForPractice.id])
  assert.equal(row.currentParentGoalId, rootForPractice.id)
  assert.equal(row.currentTag, 'SekI')
  assert.deepEqual(released.tags, [...(reviewed.tags as string[]), row.currentTag])
  assert.equal(decisionByGoalId.get(row.goalId)?.semanticKind, 'practiceAssessment')
  assert.equal(fingerprintSemanticKindSourceGoal(released), row.sourceFingerprint)
  assert.equal(sha256(JSON.stringify(released)), row.currentCanonicalPayloadSha256)
  if (row.goalId === priorMeanForce.goalId) {
    assert.equal(sha256(JSON.stringify(reviewed)), priorMeanForce.canonicalPayloadSha256)
    assert.equal(fingerprintSemanticKindSourceGoal(reviewed), priorMeanForce.sourceFingerprint)
    assert.deepEqual(row.contentReview, priorMeanForce.contentReview)
  }
  const exam = released.examData as Record<string, unknown>
  const oldExam = reviewed.examData as Record<string, unknown>
  assert.deepEqual(Object.keys(row.unchangedExamFields).sort(), Object.keys(oldExam).filter(k => k !== 'sourceArtifactPath').sort())
  for (const [field, digest] of Object.entries(row.unchangedExamFields)) {
    assert.equal(sha256(JSON.stringify(exam[field])), digest)
    assert.deepEqual(exam[field], oldExam[field])
  }
  assert.deepEqual(released, {
    ...reviewed, title: released.title, titleEn: released.titleEn,
    description: released.description, descriptionEn: released.descriptionEn,
    tags: released.tags, examData: {...oldExam, sourceArtifactPath: row.sourceArtifact.path},
  })
  const source = (file: EvidenceFile) => readFileSync(resolve(repoRoot, file.path), 'utf8').split('\n')
  const oldLines = source(row.reviewedSourceArtifact)
  const oldHeadings = new Map([
    [`# ${reviewed.title} / ${reviewed.titleEn}`, `# ${released.title} / ${released.titleEn}`],
    [`# ${reviewed.title}`, `# ${released.title}`],
    [`# ${reviewed.titleEn}`, `# ${released.titleEn}`],
  ])
  assert.deepEqual(source(row.sourceArtifact), oldLines.map(line => oldHeadings.get(line) ?? line))
}

const closureStrandsPath = 'curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/k1-v4/exam-strand-successor.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, closureStrandsPath), 'utf8')), '7010c0d0a04096437ed7af34078cfe4f5b2cdfd724d1f982fa97232091e3f60d')
const closureStrands = readJson<{
  predecessorForm: EvidenceFile; diagnosis: EvidenceFile
  currentGoals: Array<typeof examForms.currentGoals[number] & {
    previousReleasedGoal: EvidenceFile; previousCanonicalPayloadSha256: string; previousSourceFingerprint: string
    metadataReview: EvidenceFile; currentCoveredStrands: string[]; beforeCoveredStrands: string[]
  }>
}>(closureStrandsPath)
assert.equal(closureStrands.predecessorForm.path, examFormPath)
for (const file of [closureStrands.predecessorForm, closureStrands.diagnosis]) verifyExerciseArtifact(file)
assert.deepEqual(closureStrands.currentGoals.map(row => row.goalId), exerciseIds)
for (const [index, row] of closureStrands.currentGoals.entries()) {
  const previous = examForms.currentGoals[index]
  assert.deepEqual(row.previousReleasedGoal, previous.releasedGoal)
  assert.equal(row.previousCanonicalPayloadSha256, previous.currentCanonicalPayloadSha256)
  assert.equal(row.previousSourceFingerprint, previous.sourceFingerprint)
  assert.deepEqual(row.beforeCoveredStrands, [])
  assert.deepEqual(row.currentCoveredStrands, ['LI_BEWEGUNG'])
  for (const file of [row.previousReleasedGoal, row.releasedGoal, row.metadataReview]) verifyExerciseArtifact(file)
  const before = readJson<Record<string, unknown>>(row.previousReleasedGoal.path)
  const exam = before.examData as Record<string, unknown>
  assert.deepEqual(exam.coveredStrands, row.beforeCoveredStrands)
  const active = rawGoalById.get(row.goalId)!
  assert.deepEqual(active, {...before, examData: {...exam, coveredStrands: row.currentCoveredStrands}})
  assert.deepEqual(readJson<Record<string, unknown>>(row.releasedGoal.path), active)
  assert.equal(row.currentCanonicalPayloadSha256, sha256(JSON.stringify(active)))
  assert.equal(row.sourceFingerprint, fingerprintSemanticKindSourceGoal(active))
  assert.equal(decisionByGoalId.get(row.goalId)?.sourceFingerprint, row.sourceFingerprint)
}

const closureWarningsPath = 'curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/k1-v4/applicability-warnings.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, closureWarningsPath), 'utf8')), '7fce8f9dfe68be3ec901f589c03e3e46c1eae00cfc6e45684084f91e3d23267a')
const closureWarnings = readJson<{
  currentRelease: EvidenceFile; exactOfferEvidence: EvidenceFile; sourceProjection: EvidenceFile
  decisions: Array<{code: string; landscapeId: string; goalId: string; dimension: string; evidence: {
    exactWarningKey: string; compiledJurisdictions: string[]; exactOverrideJurisdictions: string[]
    currentGoalJsonStringifySha256: string; offeredViewIds: string[]
  }}>
}>(closureWarningsPath)
for (const file of [closureWarnings.currentRelease, closureWarnings.exactOfferEvidence, closureWarnings.sourceProjection]) verifyExerciseArtifact(file)
assert.equal(closureWarnings.currentRelease.path, closureStrandsPath)
const acceptedClosureWarnings = readJson<{acceptedWarnings: typeof closureWarnings.decisions}>(
  'docs/qa-ci/applicability-accepted-warnings.json',
).acceptedWarnings.filter(row => row.landscapeId === LANDSCAPE_ID && exerciseIds.includes(row.goalId))
assert.deepEqual(acceptedClosureWarnings, closureWarnings.decisions)
assert.deepEqual(acceptedClosureWarnings.map(row => row.goalId), exerciseIds)
for (const [index, row] of acceptedClosureWarnings.entries()) {
  const jurisdictions = index === 0 ? ['DE-HH', 'DE-TH'] : ['DE-BW']
  assert.deepEqual(row.evidence.exactOverrideJurisdictions, jurisdictions)
  assert.deepEqual(row.evidence.compiledJurisdictions, jurisdictions)
  assert.equal(row.evidence.exactWarningKey, `APV-201|${LANDSCAPE_ID}|${row.goalId}|jurisdiction|`)
  const found = physicsApplicabilityReport.findings.filter(w => w.goalId === row.goalId && w.code === 'APV-201')
  assert.equal(found.length, 1)
  assert.equal(found[0].message, `Goal uses applicability override for ${jurisdictions.join(', ')}.`)
  const compiled = physicsApplicabilityReport.goals.find(g => g.goalId === row.goalId)
  assert.deepEqual(compiled?.compiledApplicability, {jurisdiction: jurisdictions})
  assert.equal(row.evidence.currentGoalJsonStringifySha256, closureStrands.currentGoals[index].currentCanonicalPayloadSha256)
  const expectedViews = jurisdictions.flatMap(land => ['gym-physics-gk', 'gym-physics-lk', 'gym-seki-physics'].map(scope => `${land.toLowerCase()}-${scope}`))
  assert.deepEqual([...row.evidence.offeredViewIds].sort(), expectedViews.sort())
}

const kinematicsReviewPath = 'curricula/DE/Gymnasium/quality/assessment-review/physics-kinematics-20261022/review.json'
// This immutable receipt binds the original material review, not today's
// narrowed/withdrawn coverage or the current acquisition-contract approval.
assert.equal(sha256(readFileSync(resolve(repoRoot, kinematicsReviewPath), 'utf8')),
  '2e85f07f92316968378141ce61ef911589b8859c3df2b5b392ed4c7bb216e46e')
const kinematicsReview = readJson<{
  reviewMethod: string
  result: string
  humanApproval: boolean
  assessments: Array<{
    goalId: string; sourceFingerprint: string; bodyHashes: Record<string, string>
    requires: string[]; coveredGoalIds: string[]
  }>
}>(kinematicsReviewPath)
assert.equal(kinematicsReview.reviewMethod, 'independent-ai-counterreview')
assert.equal(kinematicsReview.result, 'accepted')
assert.equal(kinematicsReview.humanApproval, false, 'AI counterreview must never become human approval')
assert.deepEqual(new Set(kinematicsReview.assessments.map(({ goalId }) => goalId)), KINEMATICS_ASSESSMENT_IDS)
const kinematicsBodyFields = ['taskContent', 'taskContentEn', 'solutionContent', 'solutionContentEn'] as const
const rawPhysicsAndMathGoals = new Map([...rawMathLandscape.goals, ...rawLandscape.goals]
  .map((goal) => [String(goal.id), goal]))
// The archived vertical throw now requires the motion laws and solving a quadratic.
const archivedVerticalThrowSeeds = [handover.skillGoalId, '9023226b-fc17-412b-807c-2bb45cd551d5']
for (const reviewed of kinematicsReview.assessments) {
  const activeId = reviewed.goalId === historicalThrowExamId ? currentThrowExamId : reviewed.goalId
  const goal = rawGoalById.get(activeId)!
  const exam = goal.examData as {
    reviewStatus: string; coveredGoalIds: string[]; taskContent: string; taskContentEn: string
    solutionContent: string; solutionContentEn: string
    scoring: { maxPoints: number; passingPoints: number; steps: Array<{ id: string; points: number }> }
  }
  assert.equal(exam.reviewStatus, 'released')
  assert.equal(decisionByGoalId.get(activeId)?.semanticKind, 'practiceAssessment')
  assert.equal((goal.extendedData as Record<string, unknown>).applicabilityFromRequires, true)
  for (const field of kinematicsBodyFields) {
    assert(exam[field].trim().length > 500, `${reviewed.goalId}: missing complete bilingual ${field}`)
    const historicExam = currentReviewedExams.get(reviewed.goalId)?.before as { examData?: Record<string, string> } | undefined
    assert.equal(reviewed.bodyHashes[field], `sha256:${sha256(historicExam?.examData?.[field] ?? exam[field])}`,
      `${reviewed.goalId}: stale immutable original ${field} review`)
  }
  // The E.1 cut (Product Owner, 23 Nov 2026) moved the two-motions exam behind the throw
  // goal and the narrowed model-limits goal; its preparation needs a fresh independent review.
  assert.deepEqual(goal.requires, reviewed.goalId === historicalThrowExamId
    ? ['89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2', 'd6dc0e02-831d-4894-a61a-852bcc74f147']
    : archivedVerticalThrowSeeds)
  assertReviewedPreparation(activeId, goal.requires as string[])
  assert.deepEqual(exam.coveredGoalIds, reviewed.goalId === '4ab1cf6d-b808-5b86-9291-85df0b9f2496'
    ? [] : ['d6dc0e02-831d-4894-a61a-852bcc74f147'])
  if (reviewed.goalId === '4ab1cf6d-b808-5b86-9291-85df0b9f2496') {
    assert.equal((goal.extendedData as Record<string, unknown>).applicabilityProjection, 'excluded')
    assert.deepEqual(parentIdsByChild.get(reviewed.goalId), ['151edbf8-eb68-5ef7-8786-43e56a281b0b'])
  }
  const originalScoring = reviewed.goalId === historicalThrowExamId
    ? priorAchievableGoals.get(currentThrowExamId)!.examData.scoring : exam.scoring
  assert.equal(originalScoring.maxPoints, 36)
  assert.equal(originalScoring.passingPoints, reviewed.goalId === historicalThrowExamId ? 35.5 : 22)
  assert.equal(originalScoring.steps.length, 36)
  if (reviewed.goalId === historicalThrowExamId) {
    for (const step of originalScoring.steps) assert(originalScoring.maxPoints - step.points < originalScoring.passingPoints,
      'ZB cannot pass while omitting an existing idealization or prediction-limit criterion')
  }
  assert.equal(new Set(originalScoring.steps.map(({ id }) => id)).size, 36)
  assert(originalScoring.steps.every(({ points }) => points === 1))
  assert.equal(originalScoring.steps.reduce((sum, { points }) => sum + points, 0), 36)
  const prerequisiteIds = new Set<string>()
  const pending = [...goal.requires as string[]]
  while (pending.length) {
    const id = normalizeGoalRef(pending.pop()!)
    if (prerequisiteIds.has(id)) continue
    prerequisiteIds.add(id)
    const required = rawPhysicsAndMathGoals.get(id)
    assert(required, `${reviewed.goalId}: missing prerequisite ${id}`)
    pending.push(...(required.requires as string[] ?? []), ...(required.contains as string[] ?? []))
  }
  for (const id of prerequisiteIds) {
    const required = rawPhysicsAndMathGoals.get(id)!
    assert(!/vektor|newton|reibung/iu.test(String(required.title)),
      `${reviewed.goalId}: vector-free kinematics must not require ${String(required.title)}`)
  }
  // Since the E.1 cut (23 Nov 2026) the narrowed model-limits goal is the covered goal and a direct prerequisite.
  if (reviewed.goalId === historicalThrowExamId) {
    assert(prerequisiteIds.has('d6dc0e02-831d-4894-a61a-852bcc74f147'), 'the covered model-limits goal lies on the prerequisite path')
  } else {
    assert(!prerequisiteIds.has('d6dc0e02-831d-4894-a61a-852bcc74f147'), 'assessed model limits must not import an unrelated prerequisite branch')
  }
  assert(!exam.coveredGoalIds.includes('09029573-864f-40ca-bf8a-cee7bf6dcb73'), 'a written model task does not establish a free-fall experiment')
  assert(!exam.coveredGoalIds.includes('89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2'), 'a written model task does not establish a horizontal-projection experiment')
}
const archivedVerticalThrow = rawGoalById.get('4ab1cf6d-b808-5b86-9291-85df0b9f2496')!
assert.deepEqual(archivedVerticalThrow.requires, archivedVerticalThrowSeeds)
assert.equal(w1RowDigest({ ...archivedVerticalThrow, requires: ['e4b38061-1f28-43ad-8371-a3e7c0e81856'] }),
  '0c3136eb31f45cc39c504e32984088d1cbd360fd9e93551b4608358555f1cb24')
assert.deepEqual(rawGoalById.get(currentThrowExamId)?.requires,
  ['89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2', 'd6dc0e02-831d-4894-a61a-852bcc74f147'])
assert.deepEqual((rawGoalById.get(currentThrowExamId)?.examData as { coveredGoalIds: string[] }).coveredGoalIds,
  ['d6dc0e02-831d-4894-a61a-852bcc74f147'])
const incompleteBilingualAtomicGoals = ledger.decisions
  .filter(({ semanticKind }) => semanticKind === 'curricularAtomic')
  .flatMap(({ goalId }) => {
    const goal = rawGoalById.get(goalId)
    return (
      typeof goal?.titleEn === 'string'
      && goal.titleEn.trim() !== ''
      && typeof goal.descriptionEn === 'string'
      && goal.descriptionEn.trim() !== ''
    ) ? [] : [goalId]
  })
assert.deepEqual(
  incompleteBilingualAtomicGoals,
  [],
  'Every Physics curricularAtomic goal must have complete titleEn and descriptionEn before bilingual review campaigns',
)

const config = readJson<Record<string, unknown>>(CONFIG_PATH)
assert.deepEqual(config, {
  schemaVersion: 1,
  bookId: 'de-gym-physik-bundesweit',
  title: 'Lernzielbuch Physik – Gymnasium bundesweit',
  landscapePath: LANDSCAPE_PATH,
  compositionViewManifestPath: SOURCE_MANIFEST_PATH,
  semanticKindLedgerPath: LEDGER_PATH,
  goalVisualizationQaPath: 'curricula/DE/Gymnasium/quality/goal-visualization-qa/physik.qa.json',
  externalLandscapePaths: [
    MATH_LANDSCAPE_PATH,
    'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_CHEMIE.de.json',
  ],
  publicationMode: 'review',
  atlasBaseUrl: 'https://skillpilot.com/lernzielbuch',
  evidenceReviewPaths: [],
  outputPath: 'tmp/goal-books/de-gym-physik-bundesweit.book-model.json',
})

// Keep the two electricity diagrams, their independent readings and the learner-facing copies together.
{
  const path = 'curricula/DE/Gymnasium/quality/goal-visualization-review/physics-electricity-20261216-v1/images.json'
  const bytes = (file: string) => readFileSync(resolve(repoRoot, file))
  assert.equal(w1Digest(bytes(path)), '6c181b73143edfc2e2417a0ad947b0ae68911dc78d8a8ed50de9c62748308838')
  const review = readJson<{
    drawing: EvidenceFile; reviews: EvidenceFile[]
    images: Array<{ goalId: string; source: EvidenceFile; asset: EvidenceFile; svg: EvidenceFile; brief: EvidenceFile }>
  }>(path)
  const qa = readJson<{ records: Array<{ goalId: string; aiApproved: string; aiApprovedAssetSha256: string }> }>(
    String(config.goalVisualizationQaPath),
  )
  const files = [review.drawing, ...review.reviews]
  for (const { goalId, source, asset, svg, brief } of review.images) {
    files.push(source, asset, svg, brief)
    const links = rawGoalById.get(goalId)?.resourceLinks as Array<{ skillpilotId: string; url: string; altText: string }>
    assert.equal(links.length, 1)
    assert.equal(links[0].skillpilotId, goalId)
    assert.equal('app/public' + links[0].url, asset.path)
    assert(bytes(svg.path).toString('utf8').includes(`<desc id="description">${links[0].altText}</desc>`))
    const record = qa.records.find(row => row.goalId === goalId)
    assert.equal(record?.aiApproved, 'yes')
    assert.equal(record?.aiApprovedAssetSha256, asset.sha256)
  }
  for (const file of files) assert.equal('sha256:' + w1Digest(bytes(file.path)), file.sha256, file.path)
}

const sourceManifest = readJson<SourceManifest>(SOURCE_MANIFEST_PATH)
const sourceManifestSchema = readJson<Record<string, unknown>>(SOURCE_MANIFEST_SCHEMA_PATH)
const sourceManifestAjv = new Ajv2020({ allErrors: true, strict: true })
const validateSourceManifest = sourceManifestAjv.compile(sourceManifestSchema)
assert(validateSourceManifest(sourceManifest), sourceManifestAjv.errorsText(validateSourceManifest.errors, { separator: '; ' }))
assert.equal(sourceManifest.schemaVersion, 2)
const legacySourceManifestSchema = readJson<Record<string, unknown>>(LEGACY_SOURCE_MANIFEST_SCHEMA_PATH)
const legacySourceManifestAjv = new Ajv2020({ allErrors: true, strict: true })
const validateLegacySourceManifest = legacySourceManifestAjv.compile(legacySourceManifestSchema)
const legacySourceManifest = {
  schemaVersion: 1,
  manifestId: sourceManifest.manifestId,
  landscapeId: sourceManifest.landscapeId,
  navigationOwnership: 'common-topic-suffix-v1',
  expectedJurisdictions: sourceManifest.expectedJurisdictions,
  durationModelPolicyPath: sourceManifest.durationModelPolicyPath,
  expectedCurricularAtomicGoalCount: sourceManifest.expectedCurricularAtomicGoalCount,
  sourcePaths: sourceManifest.sourcePaths,
}
assert(
  validateLegacySourceManifest(legacySourceManifest),
  legacySourceManifestAjv.errorsText(validateLegacySourceManifest.errors, { separator: '; ' }),
)
assert.equal(validateSourceManifest(legacySourceManifest), false)
assert.equal(validateLegacySourceManifest(sourceManifest), false)
assert.equal(sourceManifest.manifestId, 'de-gym-physics-national-atlas')
assert.equal(sourceManifest.landscapeId, LANDSCAPE_ID)
assert.equal(sourceManifest.navigationOwnership, 'canonical-composition-view-v1')
assert.equal(
  sourceManifest.navigationViewPath,
  'app/scripts/config/goal-books/navigation/de-gym-physics-national-atlas.view.json',
)
assert.deepEqual(sourceManifest.expectedJurisdictions, EXPECTED_JURISDICTIONS)
assert.equal(sourceManifest.durationModelPolicyPath, DURATION_POLICY_PATH)
assert.equal(sourceManifest.expectedCurricularAtomicGoalCount, EXPECTED_ATLAS_TARGET_COUNT)
assert.equal(sourceManifest.sourcePaths.length, 70)
assert.deepEqual(
  sourceManifest.sourcePaths,
  [...sourceManifest.sourcePaths].sort(compareCodePoints),
  'Physics atlas source paths must stay sorted',
)
const discoveredStateViewPaths = readdirSync(resolve(repoRoot, COMPOSITION_VIEW_DIRECTORY))
  .filter((fileName) => /^(?:de-[a-z]{2})-(?:gk|lk|sekii-gk|sekii-lk)\.view\.json$/u.test(fileName))
  .map((fileName) => `${COMPOSITION_VIEW_DIRECTORY}/${fileName}`)
  .sort(compareCodePoints)
assert.equal(discoveredStateViewPaths.length, 64, 'the complete 64 duration-neutral state-view floor remains present')
assert.deepEqual(
  sourceManifest.sourcePaths.filter((path) => !HE_DURATION_VIEW_BY_PATH.has(path)),
  discoveredStateViewPaths,
  'Physics atlas must retain all and only the original 64 duration-neutral state views',
)
assert.deepEqual(
  sourceManifest.sourcePaths.filter((path) => HE_DURATION_VIEW_BY_PATH.has(path)),
  HE_DURATION_VIEW_SPECS.map(({ path }) => path).sort(compareCodePoints),
  'Physics atlas must add exactly the six reviewed HE G8/G9 SekI/CrossStage views',
)

const landscapeWithSemanticKinds = {
  ...landscape,
  goals: landscape.goals.map((goal) => ({
    ...goal,
    semanticKind: decisionByGoalId.get(goal.id)?.semanticKind,
  })),
}
const semanticGoalById = new Map(landscapeWithSemanticKinds.goals.map((goal) => [goal.id, goal]))
const mathGoalById = new Map(mathLandscape.goals.map((goal) => [goal.id, goal]))
const canonicalGoalOwnerById = new Map<string, string>()
const physicsAndMathGoalUniverseGoals = [
  [LANDSCAPE_ID, landscapeWithSemanticKinds] as const,
  [mathLandscape.landscapeId, mathLandscape] as const,
  [chemistryLandscape.landscapeId, chemistryLandscape] as const,
].flatMap(([landscapeId, canonicalLandscape]) => canonicalLandscape.goals.map((goal) => {
  const previousOwner = canonicalGoalOwnerById.get(goal.id)
  assert(!previousOwner, `canonical goal ${goal.id} is duplicated in ${previousOwner} and ${landscapeId}`)
  canonicalGoalOwnerById.set(goal.id, landscapeId)
  return goal
}))
const physicsAndMathGoalUniverse: CanonicalAuthoringLandscape = {
  landscapeId: 'de-gymnasium-physics-goal-book-goal-universe',
  title: 'Canonical Physics goal-book goal universe',
  goals: physicsAndMathGoalUniverseGoals,
}
const physicsAndMathGoalById = new Map(
  physicsAndMathGoalUniverseGoals.map((goal) => [goal.id, goal]),
)
const materializationSourceEntries = prepareLandscapeEntries(
  [rawLandscape, rawMathLandscape, rawChemistryLandscape] as unknown as SkillLandscape[],
)
const materializationSeedScopeMatchers = new Map(materializationSourceEntries.flatMap(entry => {
  const matches = sourceCoverageAtomicScopeMatcher({ ...entry.meta, goals: entry.goals } as SkillLandscape)
  return entry.goals.map(goal => [goal.id, matches] as const)
}))
const effectivePhysicsRequiresByGoalId = new Map<string, string[]>()
landscapeWithSemanticKinds.goals.forEach((goal) => {
  const effectiveRequires = new Set(goal.requires.map(normalizeGoalRef))
  const seenAncestors = new Set<string>()
  const ancestorStack = [...(parentIdsByChild.get(goal.id) ?? [])]
  while (ancestorStack.length > 0) {
    const ancestorId = ancestorStack.pop()
    if (!ancestorId || seenAncestors.has(ancestorId)) continue
    seenAncestors.add(ancestorId)
    const ancestor = semanticGoalById.get(ancestorId)
    assert(ancestor, `Physics contains graph references unknown ancestor ${ancestorId}`)
    ancestor.requires.map(normalizeGoalRef).forEach((requiredGoalId) => {
      effectiveRequires.add(requiredGoalId)
    })
    ancestorStack.push(...(parentIdsByChild.get(ancestorId) ?? []))
  }
  effectivePhysicsRequiresByGoalId.set(goal.id, [...effectiveRequires].sort(compareCodePoints))
})
const allPhysicsViewPaths = readdirSync(resolve(repoRoot, COMPOSITION_VIEW_DIRECTORY))
  .filter((fileName) => fileName.endsWith('.view.json'))
  .map((fileName) => `${COMPOSITION_VIEW_DIRECTORY}/${fileName}`)
  .sort(compareCodePoints)
assert.equal(allPhysicsViewPaths.length, 90, 'Physics projection QA must bind all 75 original views and 15 explicit Land SekI excerpts')
const addedLandSekIStates = ['BB', 'BE', 'BW', 'BY', 'HB', 'HH', 'MV', 'NI', 'NW', 'RP', 'SH', 'SL', 'SN', 'ST', 'TH']
const addedLandSekIPaths = addedLandSekIStates.map(state => `${COMPOSITION_VIEW_DIRECTORY}/de-${state.toLowerCase()}-seki.view.json`).sort(compareCodePoints)
assert.deepEqual(allPhysicsViewPaths.filter(path => /\/de-[a-z]{2}-seki\.view\.json$/u.test(path)), addedLandSekIPaths,
  'All 15 formerly missing Land SekI selections must have their own source-scoped Physics view')
addedLandSekIPaths.forEach((path) => {
  const view = normalizeCompositionView(readJson(path))
  const state = path.match(/\/de-([a-z]{2})-seki\.view\.json$/u)?.[1]?.toUpperCase()
  assert.equal(view.scope.stage, 'SekI', `${view.viewId}: explicit lower-stage scope`)
  assert.equal(view.scope.jurisdiction, `DE-${state}`, `${view.viewId}: matching Land scope`)
  assert.equal(view.scope.courseProfile, undefined, `${view.viewId}: lower-stage excerpt must not imply a course profile`)
})
const validatedNationalPhysicsViewIds = new Set<string>()
const validatedStrictBwBySekIViewIds = new Set<string>()
const validatedGravitationGkViewIds = new Set<string>()
const validatedGravitationLkViewIds = new Set<string>()
const ROAD_SAFETY_GOAL_ID = '4a2bf015-052b-4af0-aed7-324259fa1a8a'
const roadSafetyExplicitUpperViewIds = new Set([
  'de-de-gym-sekii-physics-gk', 'de-de-gym-sekii-physics-lk',
  'de-rp-gym-sekii-physics-gk', 'de-rp-gym-sekii-physics-lk',
])
const retainedPhysicsProjectionAuthority = readJson<{
  authorities: Record<string, { prerequisiteOnlyAtomicGoalIds: string[] }>
}>('scripts/generate_laender_physics_stage_views.memberships.json').authorities

function assertLearningPlaces(view: ReturnType<typeof normalizeCompositionView>, visibleGoalIds: Set<string>) {
  const markers: Array<Extract<CompositionViewNode, { kind: 'goalEntry' }>> = []
  const markerParents = new Map<string, string>()
  const collectMarkers = (nodes: CompositionViewNode[], parent?: string) => nodes.forEach(node => {
    if (node.kind === 'structure') collectMarkers(node.children, node.id)
    else if (node.kind === 'goalEntry' && node.acquisitionPlacement === true) {
      assert(parent, `${view.viewId}: explicit acquisition has an authored unit`)
      markers.push(node)
      markerParents.set(node.goalId, parent)
    }
  })
  collectMarkers(view.rootNodes)
  assert.equal(new Set(markers.map(node => node.goalId)).size, markers.length,
    `${view.viewId}: one explicit acquisition location per canonical atom`)
  const actualSeeds = new Set([...visibleGoalIds].filter((id) => {
    const goal = physicsAndMathGoalById.get(id)
    if (!goal || goal.contains.length > 0 || resolveCanonicalNodeType(goal) !== 'atomic') return false
    const matchesScope = materializationSeedScopeMatchers.get(id)
    assert(matchesScope, `${view.viewId}: canonical owner for projected seed ${id}`)
    return matchesScope(goal as unknown as SkillLandscape['goals'][number], view.scope)
  }))
  const actualLearning = new Set(actualSeeds)
  const pending = [...actualSeeds]
  while (pending.length > 0) {
    const id = pending.pop()!
    const goal = physicsAndMathGoalById.get(id)
    assert(goal, `${view.viewId}: unknown canonical learning atom ${id}`)
    goal.requires.map(normalizeGoalRef).forEach((required) => {
      if (!actualLearning.has(required)) { actualLearning.add(required); pending.push(required) }
    })
  }
  markers.forEach(node => {
    assert(supportsCompositionLearningPlacements(view.viewFormatVersion))
    assert.equal(node.projectionRole, 'prerequisiteOnly')
    assert(!actualSeeds.has(node.goalId),
      `${view.viewId}: an acquisition template must never create a seed: ${node.goalId}`)
  })
  const personalSources = materializationSourceEntries.map(entry => ({ ...entry, meta: { ...entry.meta,
    personalCurriculumProjection: {
      revision: 'atomic-prerequisite-learning-v1' as const, rootLandscapeId: LANDSCAPE_ID, scopeRevision: view.viewId,
      seedAtomicGoalIds: entry.goals.filter(goal => actualSeeds.has(goal.id)).map(goal => goal.id),
      targetGoalIds: entry.goals.filter(goal => actualLearning.has(goal.id)).map(goal => goal.id), requiredByPaths: {},
    },
  } }))
  const materialized = applyPersonalCurriculumProjection(
    normalizeLearnerProjectedEntries(applyCompositionViewProjection(materializationSourceEntries, view)), personalSources,
  )
  const materializedGoals = new Map(materialized.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const localRoots = materialized.find(entry => entry.meta.landscapeId === LANDSCAPE_ID)?.goals
    .filter(goal => goal.tags.includes('root')) ?? []
  const visited = new Set<string>()
  const incoming = new Map<string, number>()
  const actualParents = new Map<string, string | undefined>()
  const visitMaterialized = (id: string) => {
    if (visited.has(id)) return
    visited.add(id)
    materializedGoals.get(id)?.contains.forEach(child => {
      incoming.set(child, (incoming.get(child) ?? 0) + 1)
      actualParents.set(child, materializedGoals.get(id)?.extendedData?.compositionNodeId as string | undefined)
      visitMaterialized(child)
    })
  }
  localRoots.forEach(goal => visitMaterialized(goal.id))
  markers.forEach(node => {
    if (!actualLearning.has(node.goalId)) {
      assert.equal(incoming.get(node.goalId) ?? 0, 0,
        `${view.viewId}: dormant acquisition template must stay invisible outside the actual learning basis: ${node.goalId}`)
      assert(!visited.has(node.goalId), `${view.viewId}: inactive acquisition creates no visible target`)
      return
    }
    assert.equal(incoming.get(node.goalId), 1,
      `${view.viewId}: active acquisition must materialize exactly once in the real learning tree: ${node.goalId}`)
    assert.equal(actualParents.get(node.goalId), markerParents.get(node.goalId),
      `${view.viewId}: needed nonseed must use its authored acquisition unit, not a broad support alias: ${node.goalId}`)
  })
}

// Source reviews bind the exact pre-course national editions. Preserve
// those assertions separately from compilation of the five live courses.
function reviewedPhysicsView(path: string) {
  const raw = readFileSync(resolve(repoRoot, path), 'utf8')
  return JSON.parse(path.includes('/de-de-gym-') ? physicsViewAtPathA(repoRoot, raw) : raw)
}
const physicsCourse = readJson<{
  blocks: Array<{ id: string; level: string; term: string; goalIds: string[]; taskId?: string; plannedGoalIds?: string[]
    practiceIds?: string[]; withdrawnPracticeIds?: string[] }>
  folders: Record<string, Array<{ id: string; openingId?: string; closingTaskId?: string }>>
  openingIds: Record<string, string>; decks: Record<string, string[]>
  practice: Array<{ profiles: string[]; taskIds: string[] }>
  papers: CoursePaper[]
}>('scripts/config/canonical-course-physik.json')
const courseLevels: Record<string, string> = { seki: 'I', gk: 'IEG', lk: 'IEGLX', 'sekii-gk': 'EG', 'sekii-lk': 'EGLX' }
// A task that a new edition has replaced stays with its block as an exercise or leaves the course.
// The task of a complete paper belongs to no block. It stands in every full course that names it: a paper of the
// basic course there alone, the final paper after grade 10 in all three.
const addedCourseTasks = [
  ...physicsCourse.blocks.flatMap(({ taskId, practiceIds, withdrawnPracticeIds, level }) =>
    [...(taskId ? [taskId] : []), ...(practiceIds ?? []), ...(withdrawnPracticeIds ?? [])].map(id => ({ taskId: id, level,
      withdrawn: Boolean(withdrawnPracticeIds?.includes(id)), courses: ['seki', 'gk', 'lk'].filter(course => courseLevels[course].includes(level)) }))),
  ...physicsCourse.papers.flatMap(({ course, parts }) => parts.flatMap(({ taskIds }) =>
    taskIds.map(id => ({ taskId: id, level: course === 'seki' ? 'I' : 'G', withdrawn: false,
      courses: ['seki', 'gk', 'lk'].filter(profile => physicsCourse.practice
        .some(({ profiles, taskIds: listed }) => profiles.includes(profile) && listed.includes(id))) })))),
].filter(row => COURSE_ASSESSMENT_IDS.has(row.taskId))
assert.equal(addedCourseTasks.length, COURSE_ASSESSMENT_IDS.size)
assert.deepEqual(new Set(addedCourseTasks.map(row => row.taskId)), COURSE_ASSESSMENT_IDS)
const livePhysicsProfiles = new Set<string>()
function checkNationalPhysicsCourse(path: string) {
  const view = normalizeCompositionView(readJson(path))
  const { courseProfile, stage, jurisdiction } = view.scope
  assert(!jurisdiction && view.landscapeId === LANDSCAPE_ID, path)
  const track = courseProfile?.toLowerCase()
  const profile = stage === 'SekI' ? 'seki' : stage === 'SekII' ? 'sekii-' + track : track
  assert(profile && courseLevels[profile] && !livePhysicsProfiles.has(profile), path)
  livePhysicsProfiles.add(profile)
  const expected = new Set(physicsCourse.decks[profile])
  // Check direct homes independently of the generator. A deck shared by several
  // blocks belongs to their grade or semester, never to one of the blocks alone.
  const decksByUnit = new Map<string, string>()
  const expectDeck = (unitId: string, deckId: string, offered: boolean) => {
    assert.equal(expected.has(deckId), offered, view.viewId + ': ' + deckId)
    if (!offered) return
    const units = collectCompositionStructures(view.rootNodes, unitId)
    assert.equal(units.length, 1, unitId)
    const entries = units[0].children.filter(node => node.kind === 'goalEntry'
      && node.goalId === deckId && node.projectionRole !== 'prerequisiteOnly')
    assert.equal(entries.length, 1, view.viewId + ': ' + deckId + ' in ' + unitId)
    decksByUnit.set(unitId, deckId)
  }
  expectDeck('physics-seki', 'd01eab0c-35d5-5b3f-b683-4e591dc19b00', stage !== 'SekII')
  expectDeck('physics-j8', '616e5896-9ad0-53a4-96ca-4c941aebe431', stage !== 'SekII')
  expectDeck('e5aeee62-98e5-5e14-a939-1d475ccf2a20', 'c1812ded-4ed2-50af-80ae-7f3e52af9b1a', stage !== 'SekI')
  expectDeck('7108eee3-95d4-5f99-aeec-c6575259b7a5', '327d1635-b6fe-546d-a779-3c82b57b6f62', stage !== 'SekI')
  expectDeck('physics-q1', '3701f1c3-aa3d-59e9-8cfc-cac6df053f0c', stage !== 'SekI')
  expectDeck('4e9a85c8-f1d2-5516-a615-2301863a6214', '39eb74b9-41fa-5980-87d9-aaf819d9fc8b', courseProfile === 'LK')
  expectDeck('45bba9ee-8538-5222-8926-0d5cd4777dca', '3bf7cf08-daa9-556b-9f02-7c83914be8f6', courseProfile === 'LK')
  for (const [phase, opening] of Object.entries(physicsCourse.openingIds)) {
    if (stage === 'CrossStage' || stage === phase) expected.add(opening)
  }
  for (const block of physicsCourse.blocks) {
    if (!courseLevels[profile].includes(block.level)) continue
    const ids = block.goalIds.filter(id => !block.plannedGoalIds?.includes(id))
    ids.push(...(block.practiceIds ?? []))
    const deck = decksByUnit.get(block.id)
    if (deck) ids.push(deck)
    if (block.taskId) ids.push(block.taskId)
    if (!ids.length) continue
    const units = collectCompositionStructures(view.rootNodes, block.id)
    assert.equal(units.length, 1, block.id)
    const targets = collectCompositionProjectionRoleGoalIds(units, physicsAndMathGoalById).targetGoalIds
    assert.deepEqual(targets, new Set(ids), block.id)
    for (const id of ids) expected.add(id)
  }
  for (const group of stage === 'CrossStage' ? ['seki', profile] : [profile.replace('sekii-', '')]) {
    for (const folder of physicsCourse.folders[group]) {
      if (folder.openingId) expected.add(folder.openingId)
      if (folder.closingTaskId) expected.add(folder.closingTaskId)
    }
  }
  for (const practice of physicsCourse.practice) {
    if (practice.profiles.includes(profile)) for (const id of practice.taskIds) expected.add(id)
  }
  const compilation = compileCompositionView(view, landscapeWithSemanticKinds, physicsAndMathGoalUniverse)
  assert.deepEqual(compilation.findings.filter(row => row.severity === 'error'), [], view.viewId)
  const visible = collectVisibleGoalIds(compilation.compiledRootNodes)
  assert.deepEqual(visible, expected, view.viewId)
  const roles = collectCompositionProjectionRoleGoalIds(view.rootNodes, physicsAndMathGoalById)
  assert.deepEqual(roles.targetGoalIds, expected, view.viewId)
  const support = new Set<string>()
  const pending = [...expected]
  while (pending.length) {
    const id = pending.pop()!
    const goal = physicsAndMathGoalById.get(id)
    assert(goal, id)
    for (const ref of goal.requires.map(normalizeGoalRef)) {
      if (!expected.has(ref) && !support.has(ref)) { support.add(ref); pending.push(ref) }
    }
  }
  assert.deepEqual(roles.prerequisiteOnlyGoalIds, support, view.viewId)
  assertLearningPlaces(view, visible)
}

allPhysicsViewPaths.forEach((viewPath) => {
  if (viewPath.includes('/de-de-gym-')) checkNationalPhysicsCourse(viewPath)
  const view = normalizeCompositionView(reviewedPhysicsView(viewPath))
  assert.equal(view.landscapeId, LANDSCAPE_ID, `${view.viewId} must reference canonical Physics`)
  const compilation = compileCompositionView(
    view,
    landscapeWithSemanticKinds,
    physicsAndMathGoalUniverse,
  )
  const errors = compilation.findings.filter(({ severity }) => severity === 'error')
  assert.deepEqual(errors, [], `invalid Physics composition view ${viewPath}`)

  const visibleGoalIds = collectVisibleGoalIds(compilation.compiledRootNodes)
  // The archived national courses and Land views never offered the new closing tasks.
  for (const id of COURSE_ASSESSMENT_IDS) assert(!visibleGoalIds.has(id), viewPath + ': ' + id)
  assert.equal(
    visibleGoalIds.has(ROAD_SAFETY_GOAL_ID),
    view.scope.stage === 'CrossStage'
      || (view.scope.stage === 'SekII' && !['DE-BW', 'DE-BY'].includes(view.scope.jurisdiction ?? ''))
      || ['de-bw-gym-seki-physics', 'de-by-gym-seki-physics'].includes(view.viewId),
    `${view.viewId}: preserve road-safety membership, including the existing source-selected BW/BY lower targets and four national/RP upper additions`,
  )
  if (roadSafetyExplicitUpperViewIds.has(view.viewId)) {
    const directTargets: string[] = []
    const collectRoadSafetyRefs = (nodes: CompositionViewNode[]) => nodes.forEach((node) => {
      if (node.kind === 'structure') collectRoadSafetyRefs(node.children)
      else if ((node.kind === 'goalEntry' || node.kind === 'canonicalSubtree') && node.goalId === ROAD_SAFETY_GOAL_ID && node.projectionRole !== 'prerequisiteOnly') directTargets.push(node.goalId)
    })
    collectRoadSafetyRefs(view.rootNodes)
    assert.deepEqual(directTargets, [ROAD_SAFETY_GOAL_ID], `${view.viewId}: one explicit road-safety target`)
  }
  // Fermi target visibility is checked after learner course/jurisdiction
  // filtering in testPhysicsAssessmentProjection; this preview retains the
  // shared exercise collections before those filters are applied.
  const hesseGravitationUnitId = `he-physics-topic-${GRAVITATION_ROOT_GOAL_ID}`
  const knownHesseView = ['de-he-gym-physics-gk', 'de-he-gym-physics-lk',
    'de-he-gym-sekii-physics-gk', 'de-he-gym-sekii-physics-lk',
    ...HE_DURATION_VIEW_SPECS.filter(({ stage }) => stage === 'CrossStage').map(({ viewId }) => viewId)].includes(view.viewId)
  const compiledHesseGravitation = (nodes: CompiledCompositionPreviewNode[]): boolean => nodes.some(node =>
    (node.kind === 'structure' && node.runtimeId === `structure:${hesseGravitationUnitId}`) || compiledHesseGravitation(node.children))
  if (knownHesseView) assert.equal(collectCompositionStructures(view.rootNodes, hesseGravitationUnitId).length, 1,
    `${view.viewId}: retain exactly one opened gravitation topic`)
  const gravitationRootIsTarget = EXPECTED_GRAVITATION_GK_VIEW_IDS.has(view.viewId)
    || EXPECTED_GRAVITATION_LK_VIEW_IDS.has(view.viewId)
  if (knownHesseView) assert(compiledHesseGravitation(compilation.compiledRootNodes))
  const gravitationAtomicIds = [...collectAuthoredProjectionGoalIds([
    { kind: 'canonicalSubtree', goalId: GRAVITATION_ROOT_GOAL_ID },
  ], semanticGoalById)].filter(id => resolveCanonicalNodeType(semanticGoalById.get(id)!) === 'atomic')
  if (gravitationRootIsTarget) gravitationAtomicIds.forEach(goalId => {
    const retainedSupport = retainedPhysicsProjectionAuthority[view.viewId]?.prerequisiteOnlyAtomicGoalIds ?? []
    const expectedTarget = !retainedSupport.includes(goalId)
      && (view.scope.courseProfile === 'LK' || !GRAVITATION_LK_ONLY_GOAL_IDS.some(id => id === goalId))
    assert.equal(visibleGoalIds.has(goalId), expectedTarget,
      `${view.viewId}: opened gravitation retains the exact reviewed atomic course scope ${goalId}`)
  })
  const authoredGravitationProjectionRoots = collectAuthoredPrerequisiteRoots(view.rootNodes, false)
    .filter(({ goalId }) => GRAVITATION_LK_ONLY_PROJECTION_ROOTS.some((root) => root.goalId === goalId))
    .sort((left, right) => compareCodePoints(left.goalId, right.goalId))
  if (view.scope.courseProfile === 'GK') {
    GRAVITATION_LK_ONLY_GOAL_IDS.forEach((goalId) => {
      if (resolveCanonicalNodeType(semanticGoalById.get(goalId)!) !== 'atomic') return
      assert(
        !visibleGoalIds.has(goalId),
        `${view.viewId} must not expose LK-only gravitation goal ${goalId} as a GK target`,
      )
    })
    if (gravitationRootIsTarget) {
      assert.deepEqual(
        authoredGravitationProjectionRoots,
        [...GRAVITATION_LK_ONLY_PROJECTION_ROOTS,
          ...(['de-de-gym-physics-gk', 'de-de-gym-sekii-physics-gk'].includes(view.viewId)
            ? ['16caf92e-2800-57d1-946c-5b92ce848a96', '89cadf81-143b-5f6b-82bd-29ba20d92a1b']
              .map(goalId => ({ goalId, kind: 'canonicalSubtree' as const })) : []),
        ]
          .sort((left, right) => compareCodePoints(left.goalId, right.goalId)),
        `${view.viewId} must retain all three explicit gravitation prerequisiteOnly overrides`,
      )
      validatedGravitationGkViewIds.add(view.viewId)
    }
  }
  if (view.scope.courseProfile === 'LK' && gravitationRootIsTarget) {
    assert.deepEqual(
      authoredGravitationProjectionRoots,
      [],
      `${view.viewId} must not downgrade LK gravitation targets to prerequisite-only`,
    )
    GRAVITATION_LK_ONLY_GOAL_IDS.forEach((goalId) => {
      if (resolveCanonicalNodeType(semanticGoalById.get(goalId)!) !== 'atomic') return
      assert(
        visibleGoalIds.has(goalId),
        `${view.viewId} must retain LK gravitation target ${goalId}`,
      )
    })
    validatedGravitationLkViewIds.add(view.viewId)
  }
  if (
    (view.scope.jurisdiction === 'DE-BW' || view.scope.jurisdiction === 'DE-BY')
    && view.scope.stage === 'CrossStage'
  ) {
    const sekIAnchorId = view.scope.jurisdiction === 'DE-BW' ? 'physics-bw-seki' : 'physics-seki'
    const sekIStructures = collectCompositionStructures(view.rootNodes, sekIAnchorId)
    assert.equal(sekIStructures.length, 1, `${view.viewId} must expose exactly one strict Sek-I structure`)
    const sekIStructure = sekIStructures[0]
    if (view.scope.jurisdiction === 'DE-BY') {
      const ph10Structures = collectCompositionStructures([sekIStructure], 'physics-by-ph10-1')
      assert.equal(ph10Structures.length, 1, `${view.viewId} must expose exactly one Ph10.1 structure`)
      const ph10PreparationIds = [
        '8c9394cb-f54a-508d-9750-4c49e31b3fa9',
        'a5f652cc-e091-4c90-bec2-c357ae54fcf1',
        // The force on a current needs magnets and the point where a force acts (25 Dec 2026).
        '67ffd0f0-a5ab-518f-8c45-4c0e7eb18390',
        'f778a659-1467-4aa7-97b2-bed78c530634',
      ]
      assert.deepEqual(
        [...collectAuthoredProjectionGoalIds([ph10Structures[0]], semanticGoalById)].sort(compareCodePoints),
        [...BAVARIA_PH10_1_GOAL_IDS,
          'b4175564-4397-5c08-90ba-4f13231a75ec',
          'e0932fef-9e1c-5c95-b00c-7589e76d0e83',
          ...ph10PreparationIds,
        ].sort(compareCodePoints),
        `${view.viewId} must retain the seven Ph10.1 goals, their two reviewed tasks, and exactly four conditional preparations`,
      )
      ph10PreparationIds.forEach(goalId => {
        const node = ph10Structures[0].children.find(child => child.kind === 'goalEntry' && child.goalId === goalId)
        assert(node?.kind === 'goalEntry', `${view.viewId}: explicit Ph10.1 preparation ${goalId}`)
        assert.equal(node.projectionRole, 'prerequisiteOnly')
        assert.equal(node.acquisitionPlacement, true)
      })
    }

    assert(
      visibleGoalIds.has(PHYSICS_MOTIVATION_GOAL_ID),
      `${view.viewId} must expose the Physics motivation anchor`,
    )

    const strictSekICompilation = compileCompositionView(
      {
        ...view,
        viewId: `${view.viewId}-strict-seki-closure`,
        rootNodes: [sekIStructure],
      },
      landscapeWithSemanticKinds,
      physicsAndMathGoalUniverse,
    )
    assert.deepEqual(
      strictSekICompilation.findings.filter(({ severity }) => severity === 'error'),
      [],
      `${view.viewId} strict Sek-I subtree must compile independently`,
    )
    const strictSekITargetGoalIds = collectVisibleGoalIds(strictSekICompilation.compiledRootNodes)
    const strictSekIProjectionGoalIds = collectAuthoredProjectionGoalIds(
      [sekIStructure],
      physicsAndMathGoalById,
    )

    // Root-level prerequisite-only references are explicit shared support for
    // the stage branch. Do not admit target goals from the sibling Sek-II
    // branch into this strict availability set.
    const rootStructures = collectCompositionStructures(view.rootNodes, 'physics-root')
    assert.equal(rootStructures.length, 1, `${view.viewId} must expose exactly one Physics root structure`)
    const rootLevelPrerequisiteNodes = [
      ...view.rootNodes,
      ...rootStructures[0].children,
    ].filter((node) => (
      node.kind !== 'structure'
      && node.kind !== 'landscapeEntry'
      && node.projectionRole === 'prerequisiteOnly'
    ))
    collectAuthoredProjectionGoalIds(rootLevelPrerequisiteNodes, physicsAndMathGoalById)
      .forEach((goalId) => strictSekIProjectionGoalIds.add(goalId))
    strictSekIProjectionGoalIds.add(PHYSICS_MOTIVATION_GOAL_ID)

    const strictRouteStartGoalIds = [...strictSekITargetGoalIds]
      .filter((goalId) => {
        const goal = semanticGoalById.get(goalId)
        return !!goal && resolveCanonicalNodeType(goal) === 'atomic'
      })
      .sort(compareCodePoints)
    assert(strictRouteStartGoalIds.length > 0, `${view.viewId} strict Sek-I route needs target atoms`)
    const strictLearningBasisGoalIds = new Set(strictRouteStartGoalIds)
    strictRouteStartGoalIds.forEach((goalId) => {
      const closure = collectWholeMaterialPrerequisiteClosure(preparationLandscape, goalId)
      assert.deepEqual([...closure.unresolvedReferences], [], `${view.viewId}: unresolved learning-basis preparation for ${goalId}`)
      closure.atomicGoalIds.forEach((id) => strictLearningBasisGoalIds.add(id))
    })
    CQR104_ROUTE_ASSESSMENT_EVIDENCE.forEach((_evidence, assessmentId) => {
      const assessment = semanticGoalById.get(assessmentId)
      assert(assessment, `Missing route assessment ${assessmentId}`)
      assert.equal(
        (assessment.extendedData as { applicabilityFromRequires?: unknown })?.applicabilityFromRequires,
        ROUTE_ASSESSMENTS_WITHOUT_BAVARIA.has(assessmentId) ? undefined : true,
        `${assessmentId} must derive local visibility from its exact requires`,
      )
      const requiredGoalIds = effectivePhysicsRequiresByGoalId.get(assessmentId) ?? []
      const hasCompleteLocalSupport = requiredGoalIds.every((requiredGoalId) =>
        strictSekIProjectionGoalIds.has(requiredGoalId) && strictLearningBasisGoalIds.has(requiredGoalId),
      )
      assert.equal(
        strictRouteStartGoalIds.includes(assessmentId),
        !WITHDRAWN_ROUTE_ASSESSMENT_IDS.has(assessmentId) && hasCompleteLocalSupport
          && !(view.scope.jurisdiction === 'DE-BY' && ROUTE_ASSESSMENTS_WITHOUT_BAVARIA.has(assessmentId)),
        `${view.viewId} must project ${assessmentId} exactly when all requires are authoritatively visible`,
      )
    })

    const visitedPrerequisiteGoalIds = new Set<string>()
    const visitingPrerequisiteGoalIds = new Set<string>()
    let traversedPrerequisiteEdges = 0
    const visitAllPrerequisites = (goalId: string, routePath: string[]) => {
      if (visitingPrerequisiteGoalIds.has(goalId)) {
        assert.fail(`${view.viewId} strict Sek-I prerequisite cycle: ${[...routePath, goalId].join(' -> ')}`)
      }
      if (visitedPrerequisiteGoalIds.has(goalId)) return
      visitingPrerequisiteGoalIds.add(goalId)
      const goal = physicsAndMathGoalById.get(goalId)
      assert(goal, `${view.viewId} strict Sek-I route references unknown canonical goal ${goalId}`)
      // A foreign canonical root hands off to its configured owner's graph.
      // The full closure above resolves those atoms; this separate walk checks
      // Physics paths rather than claiming backend emission or acquisition.
      // Within Physics, no visible local prerequisite may terminate recursion.
      if (!semanticGoalById.has(goalId)) {
        visitingPrerequisiteGoalIds.delete(goalId)
        visitedPrerequisiteGoalIds.add(goalId)
        return
      }
      const requiredGoalIds = effectivePhysicsRequiresByGoalId.get(goalId)
        ?? []
      requiredGoalIds.forEach((requiredGoalId) => {
        traversedPrerequisiteEdges += 1
        const nextRoutePath = [...routePath, goalId, requiredGoalId]
        assert(
          strictLearningBasisGoalIds.has(requiredGoalId),
          `${view.viewId} strict Sek-I all-of prerequisite closure leaves its native learning basis: ${nextRoutePath.join(' -> ')}`,
        )
        visitAllPrerequisites(requiredGoalId, [...routePath, goalId])
      })
      visitingPrerequisiteGoalIds.delete(goalId)
      visitedPrerequisiteGoalIds.add(goalId)
    }
    strictRouteStartGoalIds.forEach((goalId) => {
      assert(
        strictSekIProjectionGoalIds.has(goalId),
        `${view.viewId} strict Sek-I route start is not authoritatively projected: ${goalId}`,
      )
      visitAllPrerequisites(goalId, [])
    })
    assert(
      traversedPrerequisiteEdges > 0,
      `${view.viewId} strict Sek-I closure regression must traverse prerequisite edges`,
    )
    validatedStrictBwBySekIViewIds.add(view.viewId)
  }
  const expectedForeignPrerequisiteIds = new Set<string>()
  visibleGoalIds.forEach((goalId) => {
    const physicsGoal = semanticGoalById.get(goalId)
    if (!physicsGoal) return
    physicsGoal.requires
      .map(normalizeGoalRef)
      .filter((requiredGoalId) => !semanticGoalById.has(requiredGoalId))
      .forEach((requiredGoalId) => expectedForeignPrerequisiteIds.add(requiredGoalId))
  })

  const declaredForeignPrerequisiteRoots = collectAuthoredPrerequisiteRoots(view.rootNodes, false)
    .map((root) => ({ ...root, goalId: normalizeGoalRef(root.goalId) }))
    // The Chemistry preparations of the Bavarian views are checked on their own below.
    .filter(({ goalId }) => !semanticGoalById.has(goalId) && !chemistryGoalIds.has(goalId))
  const authoredForeignPrerequisiteRootById = new Map<string, AuthoredPrerequisiteRoot>()
  declaredForeignPrerequisiteRoots.forEach((root) => {
    const previous = authoredForeignPrerequisiteRootById.get(root.goalId)
    if (previous) {
      assert.deepEqual(root, previous, `${view.viewId}: repeated support must retain the same canonical role/kind`)
      assert.equal(root.kind, 'goalEntry', `${view.viewId}: broad legacy support roots must stay unique`)
      assert.equal(physicsAndMathGoalById.get(root.goalId)?.contains.length, 0,
        `${view.viewId}: repeated unmarked support must be the identical atomic alias`)
    }
    authoredForeignPrerequisiteRootById.set(root.goalId, root)
  })
  const authoredForeignPrerequisiteRoots = [...authoredForeignPrerequisiteRootById.values()]

  // Retain the exact legacy support roots and the reviewed shared Mathematics
  // subtree; its descendants supply the newly explicit direct prerequisites.
  const strictStateUpperScope = ['DE-BW', 'DE-BY'].includes(view.scope.jurisdiction ?? '')
    && view.scope.stage === 'SekII'
  const expectedForeignRoots: AuthoredPrerequisiteRoot[] = [
    { goalId: 'c01b1ce9-a667-4a46-b251-ec33ae602b15', kind: 'canonicalSubtree' },
  ]
  // The two HE Sek-I excerpts retain their CrossStage source's exact support
  // roots. The existing national Sek-I view keeps its narrower c01b-only floor.
  const hesseDurationSekI = HE_DURATION_VIEW_BY_PATH.get(viewPath)?.stage === 'SekI'
  if ((view.scope.stage !== 'SekI' || hesseDurationSekI || addedLandSekIPaths.includes(viewPath)) && !strictStateUpperScope) {
    expectedForeignRoots.push(
      { goalId: '09f47964-2cd0-410e-93ee-9632b582fc91', kind: 'goalEntry' },
      { goalId: '5a9702f4-7e4d-457d-b98c-f0bafcd1e386', kind: 'canonicalSubtree' },
      { goalId: 'a8c42ee9-2898-4247-819f-c235032ac78a', kind: 'goalEntry' },
      { goalId: 'af3d6bff-c5fb-4ec6-a9f0-c0be09fc9186', kind: 'goalEntry' },
      { goalId: 'c1f50bcc-7848-4e49-b9de-0ec030cc6bca', kind: 'goalEntry' },
      { goalId: 'e4f3a846-d2b8-4ee5-b0a2-4dc2833b2ecb', kind: 'canonicalSubtree' },
    )
    if (view.scope.jurisdiction !== 'DE-BY') {
      expectedForeignRoots.push({ goalId: 'c65ecabf-d00b-4e2d-99ae-b64692325ffb', kind: 'goalEntry' })
    }
    if (!['DE-BW', 'DE-BY'].includes(view.scope.jurisdiction ?? '')) {
      expectedForeignRoots.push({ goalId: '858113c5-e53b-57bb-b01f-ba95c3ddcb6f', kind: 'goalEntry' })
    }
  }
  const expectedRootIds = new Set(expectedForeignRoots.map(root => root.goalId))
  const reviewedForeignSupport = collectAuthoredProjectionGoalIds(
    expectedForeignRoots.map(root => ({ ...root, projectionRole: 'prerequisiteOnly' })), physicsAndMathGoalById,
  )
  authoredForeignPrerequisiteRoots.filter(root => !expectedRootIds.has(root.goalId)).forEach((root) => {
    const goal = physicsAndMathGoalById.get(root.goalId)
    assert(goal && goal.contains.length === 0 && root.kind === 'goalEntry',
      `${view.viewId}: additional support alias must be an atomic entry: ${root.goalId}`)
    assert(reviewedForeignSupport.has(root.goalId),
      `${view.viewId}: additional support alias must stay inside its reviewed legacy support: ${root.goalId}`)
  })
  assert.deepEqual(
    authoredForeignPrerequisiteRoots.filter(root => expectedRootIds.has(root.goalId)).sort((left, right) => compareCodePoints(left.goalId, right.goalId)),
    expectedForeignRoots.sort((left, right) => compareCodePoints(left.goalId, right.goalId)),
    `${view.viewId} must retain exactly its reviewed foreign prerequisite roots and node kinds`,
  )
  const foreignProjectionGoalIds = collectAuthoredProjectionGoalIds(
    authoredForeignPrerequisiteRoots.map((root) => ({ ...root, projectionRole: 'prerequisiteOnly' })),
    physicsAndMathGoalById,
  )
  const chemistryPreparationNodes: Array<Extract<CompositionViewNode, { kind: 'goalEntry' }>> = []
  const collectChemistryPreparation = (nodes: CompositionViewNode[]) => nodes.forEach((node) => {
    if (node.kind === 'structure') collectChemistryPreparation(node.children)
    else if (node.kind === 'goalEntry' && chemistryGoalIds.has(node.goalId)) chemistryPreparationNodes.push(node)
  })
  collectChemistryPreparation(view.rootNodes)
  assert.deepEqual(chemistryPreparationNodes.map(({ goalId }) => goalId).sort(compareCodePoints),
    view.scope.jurisdiction === 'DE-BY' && view.scope.stage !== 'SekI' ? [...bavarianChemistryPreparations].sort(compareCodePoints) : [],
    `${view.viewId}: the seven reviewed Chemistry preparations retain their places`)
  chemistryPreparationNodes.forEach((node) => {
    assert.equal(node.projectionRole, 'prerequisiteOnly', 'Physics prepares Chemistry goals here, their own subject teaches them')
    const evidence = node.placementEvidence as {
      role?: string; consumerGoalId?: string; requiredByPath?: string[]
    } | undefined
    assert.equal(evidence?.role, 'reviewedPreparation')
    assert.equal(evidence?.consumerGoalId, 'db47ac91-7bb0-5ba3-b39d-e2d6fc98396e')
    const path = evidence?.requiredByPath ?? []
    assert.equal(path[0], evidence?.consumerGoalId)
    assert.equal(path.at(-1), node.goalId)
    path.slice(0, -1).forEach((id, index) => assert(
      physicsAndMathGoalById.get(id)?.requires.includes(path[index + 1]),
      `${view.viewId}: invalid reviewed preparation path ${id} -> ${path[index + 1]}`,
    ))
    foreignProjectionGoalIds.add(node.goalId)
  })
  expectedForeignPrerequisiteIds.forEach((goalId) => {
    assert(mathGoalIds.has(goalId) || chemistryGoalIds.has(goalId), `${view.viewId} foreign prerequisite ${goalId} has no configured canonical owner`)
    assert(
      foreignProjectionGoalIds.has(goalId),
      `${view.viewId} direct foreign prerequisite ${goalId} is absent from its authored support/target preparation`,
    )
  })
  authoredForeignPrerequisiteRoots.forEach(({ goalId }) => {
    const mathGoal = mathGoalById.get(goalId)
    assert(mathGoal, `${view.viewId} foreign prerequisite ${goalId} is not canonical mathematics`)
    const expectedKind = resolveCanonicalNodeType(mathGoal) === 'cluster'
      ? 'canonicalSubtree'
      : 'goalEntry'
    assert.equal(
      authoredForeignPrerequisiteRootById.get(goalId)?.kind,
      expectedKind,
      `${view.viewId} prerequisite-only support root ${goalId} must use ${expectedKind}`,
    )
  })

  assertLearningPlaces(view, visibleGoalIds)

  if (NATIONAL_PHYSICS_VIEW_IDS.has(view.viewId)) {
    REVIEWED_NEWTON_ATOMIC_GOAL_IDS.forEach((goalId) => {
      assert(
        visibleGoalIds.has(goalId),
        `${view.viewId} must retain reviewed Newton atom ${goalId}`,
      )
    })
    assert(
      !visibleGoalIds.has('4dc9a094-66d7-4d4d-9436-134aabe48f39'),
      `${view.viewId} must not expose the Newton curricular-area cluster as an opaque target`,
    )
    validatedNationalPhysicsViewIds.add(view.viewId)
  }
})
assert.deepEqual(livePhysicsProfiles, new Set(Object.keys(courseLevels)))
assert.deepEqual(
  [...validatedNationalPhysicsViewIds].sort(compareCodePoints),
  [...NATIONAL_PHYSICS_VIEW_IDS].sort(compareCodePoints),
  'Physics projection QA must bind all four national CrossStage/SekII GK/LK views',
)
assert.deepEqual(
  [...validatedStrictBwBySekIViewIds].sort(compareCodePoints),
  [
    'de-bw-gym-physics-gk',
    'de-bw-gym-physics-lk',
    'de-by-gym-physics-gk',
    'de-by-gym-physics-lk',
  ],
  'Physics projection QA must bind all strict BW/BY CrossStage Sek-I routes',
)
assert.deepEqual(
  [...validatedGravitationGkViewIds].sort(compareCodePoints),
  [...EXPECTED_GRAVITATION_GK_VIEW_IDS].sort(compareCodePoints),
  'Physics projection QA must bind all 30 existing GK views plus both HE duration GK views with the broad gravitation target',
)
assert.deepEqual(
  [...validatedGravitationLkViewIds].sort(compareCodePoints),
  [...EXPECTED_GRAVITATION_LK_VIEW_IDS].sort(compareCodePoints),
  'Physics projection QA must bind all 30 existing matching LK views plus both HE duration LK views with the broad gravitation target',
)

type AtlasTargetSetDigest = { count: number; sha256: string }
type MvAtlasView = AtlasTargetSetDigest & { viewId: string; withMvGoal?: AtlasTargetSetDigest }
const mvAtlasPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-mv-entanglement-no-message-20261210-v1/atlas/atlas-targets.successor.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, mvAtlasPath), 'utf8')),
  '7acf612779cb7e2a08beedb5ca438af551b19e73ca66df8031ffe273eb9ef953')
const mvAtlas = readJson<{
  predecessor: EvidenceFile; archivedSourceManifest: EvidenceFile; currentSourceManifest: EvidenceFile
  navigation: { path: string; previousSha256: string; currentSha256: string }
  addedCurricularTarget: string; removedCurricularTargets: string[]
  previousUnion: AtlasTargetSetDigest; currentUnion: AtlasTargetSetDigest
  sourceViews: MvAtlasView[]; canonicalNationalProfiles: MvAtlasView[]
}>(mvAtlasPath)
const atlasSetDigest = (ids: Iterable<string>): AtlasTargetSetDigest => {
  const sorted = [...ids].sort(compareCodePoints)
  return { count: sorted.length, sha256: sha256(JSON.stringify(sorted)) }
}
function assertMvAtlasView(viewId: string, ids: Set<string>, row: MvAtlasView | undefined): void {
  assert(row, `missing MV atlas receipt for ${viewId}`)
  assert.equal(row.viewId, viewId)
  const { count, sha256: digest } = row
  assert.deepEqual(atlasSetDigest([...ids].filter(id => id !== MV_ENTANGLEMENT_ATLAS_GOAL_ID)), { count, sha256: digest })
  assert.equal(ids.has(MV_ENTANGLEMENT_ATLAS_GOAL_ID), Boolean(row.withMvGoal))
  if (row.withMvGoal) assert.deepEqual(atlasSetDigest(ids), row.withMvGoal)
}
const mvAtlasSources = new Map(mvAtlas.sourceViews.map(row => [row.viewId, row]))
assert.equal(mvAtlasSources.size, sourceManifest.sourcePaths.length)
assert.deepEqual(mvAtlas.sourceViews.filter(row => row.withMvGoal).map(row => row.viewId).sort(compareCodePoints),
  ['de-mv-gym-physics-lk', 'de-mv-gym-sekii-physics-lk'])
// The extensions are the same in the full course and the upper-stage excerpt.
// Check all 70 sources before replaying the complete 497-page MV inventory.
const motionAtlasAdditions = new Map<string, string[]>()
for (const stagePrefix of ['', 'sekii-']) {
  for (const course of ['gk', 'lk']) {
    motionAtlasAdditions.set(`de-hb-gym-${stagePrefix}physics-${course}`, MOTION_ATLAS_TARGETS)
    for (const state of ['ni', 'nw']) {
      motionAtlasAdditions.set(`de-${state}-gym-${stagePrefix}physics-${course}`, [MOTION_PREDICTION_TARGET])
    }
  }
}
const earlyAccelerationProfiles = new Set(['de-by-gym-physics-gk', 'de-by-gym-physics-lk',
  'de-de-gym-physics-gk', 'de-de-gym-physics-lk'])
function checkMotionAtlasDelta(viewId: string, nodes: CompositionViewNode[], ids: Set<string>): Set<string> {
  const early = earlyAccelerationProfiles.has(viewId)
  const expected = early ? [MEAN_ACCELERATION_TARGET] : motionAtlasAdditions.get(viewId) ?? []
  const additions = [...MOTION_ATLAS_TARGETS, MEAN_ACCELERATION_TARGET]
  const explicit: string[] = []
  const accelerationSupport: string[] = []
  const visit = (node: CompositionViewNode, parent?: string) => {
    if (node.kind === 'structure') node.children.forEach(child => visit(child, node.id))
    else if (node.kind !== 'landscapeEntry' && additions.includes(node.goalId)) {
      assert(node.kind === 'goalEntry', viewId)
      if (node.goalId === MEAN_ACCELERATION_TARGET && !early && node.projectionRole === 'prerequisiteOnly') {
        // The root alias references the same acquisition. It is not a second learning place.
        if (parent === 'physics-root') {
          assert.equal(node.acquisitionPlacement, undefined, viewId)
          accelerationSupport.push('alias')
        } else {
          assert(node.acquisitionPlacement === true, viewId)
          accelerationSupport.push('acquisition')
        }
        return
      }
      assert.notEqual(node.projectionRole, 'prerequisiteOnly', viewId)
      explicit.push(node.goalId)
    }
  }
  nodes.forEach(node => visit(node))
  const expectedSupport = early || viewId.startsWith('de-he-gym-seki-') ? []
    : viewId.startsWith('de-he-') ? ['acquisition'] : ['acquisition', 'alias']
  assert.deepEqual(accelerationSupport, expectedSupport, viewId)
  assert.deepEqual(explicit, expected, viewId)
  assert.deepEqual(additions.filter(id => ids.has(id)), expected, viewId)
  const previous = new Set(ids)
  for (const id of expected) assert(previous.delete(id), viewId)
  return previous
}
// Path A adds one regular target in each stage. The upper-stage excerpt
// still teaches resistance as a preparation. Only regular targets get pages.
function targetsBeforeCircuits(view: ReturnType<typeof normalizeCompositionView>, ids: Set<string>): Set<string> {
  const { viewId, scope, rootNodes } = view
  const expected = scope.stage === 'SekI' ? [RESISTANCE_ATLAS_TARGET]
    : scope.stage === 'SekII' ? [DISCHARGE_ATLAS_TARGET] : CIRCUIT_ATLAS_TARGETS
  const targets: string[] = []
  const preparations: string[] = []
  const visit = (node: CompositionViewNode) => {
    if (node.kind === 'structure') node.children.forEach(visit)
    else if (node.kind !== 'landscapeEntry' && CIRCUIT_ATLAS_TARGETS.includes(node.goalId)) {
      assert(node.kind === 'goalEntry', viewId)
      if (node.projectionRole === 'prerequisiteOnly') {
        assert.equal(node.acquisitionPlacement, true, viewId)
        preparations.push(node.goalId)
      } else {
        targets.push(node.goalId)
      }
    }
  }
  rootNodes.forEach(visit)
  assert.deepEqual(preparations, scope.stage === 'SekII' ? [RESISTANCE_ATLAS_TARGET] : [], viewId)
  assert.deepEqual(targets, expected, viewId)
  assert.deepEqual(CIRCUIT_ATLAS_TARGETS.filter(id => ids.has(id)), expected, viewId)
  const previous = new Set(ids)
  for (const id of expected) assert(previous.delete(id), viewId)
  return previous
}
const mvCurricularAtomicGoalIds = new Set<string>()
const atlasCurricularAtomicGoalIds = new Set<string>()
let atlasPreparationOnlyOccurrences = 0
const sourceViews: GoalBookDurationPolicyViewSource[] = []
const roleCountByJurisdiction = new Map<string, Set<string>>()
sourceManifest.sourcePaths.forEach((sourcePath) => {
  assert(existsSync(resolve(repoRoot, sourcePath)), `missing Physics atlas source ${sourcePath}`)
  const view = normalizeCompositionView(readJson(sourcePath))
  atlasPreparationOnlyOccurrences += collectAuthoredPrerequisiteRoots(view.rootNodes)
    .filter(({ goalId }) => goalId === ATLAS_PREPARATION_ONLY_GOAL_ID).length
  assert.equal(view.landscapeId, LANDSCAPE_ID)
  assert(EXPECTED_JURISDICTIONS.includes(view.scope.jurisdiction as typeof EXPECTED_JURISDICTIONS[number]))
  const durationSpec = HE_DURATION_VIEW_BY_PATH.get(sourcePath)
  if (durationSpec) {
    assert.equal(view.viewId, durationSpec.viewId)
    assert.equal(view.scope.jurisdiction, 'DE-HE')
    assert.equal(view.scope.schoolForm, 'Gymnasium')
    assert.equal(view.scope.stage, durationSpec.stage)
    assert.equal(view.scope.courseProfile, durationSpec.courseProfile)
    assert.equal(view.scope.durationModel, durationSpec.durationModel)
    if (durationSpec.stage === 'CrossStage') {
      const original = normalizeCompositionView(readJson(
        `${COMPOSITION_VIEW_DIRECTORY}/de-he-${durationSpec.courseProfile!.toLowerCase()}.view.json`,
      ))
      const originalRoles = collectCompositionProjectionRoleGoalIds(original.rootNodes, physicsAndMathGoalById)
      const durationRoles = collectCompositionProjectionRoleGoalIds(view.rootNodes, physicsAndMathGoalById)
      for (const role of ['targetGoalIds', 'prerequisiteOnlyGoalIds'] as const) {
        const atoms = (ids: Set<string>) => [...ids]
          .filter((id) => physicsAndMathGoalById.get(id)?.contains.length === 0).sort(compareCodePoints)
        assert.deepEqual(atoms(durationRoles[role]), atoms(originalRoles[role]),
          `${view.viewId}: retain the exact canonical atomic ${role} from the reviewed neutral course`)
      }
      if (durationSpec.durationModel === 'G9') assert.deepEqual(view.rootNodes, original.rootNodes,
        'G9 duration alias must retain the entire existing reviewed tree, including every reference payload')
    } else {
      const crossStage = normalizeCompositionView(readJson(
        `${COMPOSITION_VIEW_DIRECTORY}/de-he-gk-${durationSpec.durationModel.toLowerCase()}.view.json`,
      ))
      const sourceStages = collectCompositionStructures(crossStage.rootNodes, 'physics-seki')
      const excerptStages = collectCompositionStructures(view.rootNodes, 'physics-seki')
      assert.equal(sourceStages.length, 1)
      const beforeForceCut = (nodes: CompositionViewNode[]): CompositionViewNode[] => nodes
        .filter(node => node.kind === 'structure' || node.kind === 'landscapeEntry' || !W1_ADDED_CATALOG_IDS.includes(node.goalId))
        .map(node => node.kind === 'structure' ? {...node, children: beforeForceCut(node.children)} : node)
      // Upper secondary goals of the combined course need natural powers and the work with
      // quadrilaterals themselves. There one entry names the learning place. The separate lower
      // view refers to powers once more and to quadrilaterals without a learning place.
      const quadrilaterals = 'd98849c7-bd0b-50d4-90aa-6293a3adb211'
      const beforeMathCourse = (nodes: CompositionViewNode[], combined: boolean) => {
        const entries = new Map<string, unknown[]>([[naturalPowers, []], [quadrilaterals, []]])
        const replay = (children: CompositionViewNode[]): CompositionViewNode[] => children.flatMap(node => {
          if (node.kind === 'structure') return [{ ...node, children: replay(node.children) }]
          if (node.kind === 'landscapeEntry' || !entries.has(node.goalId)) return [node]
          const seen = entries.get(node.goalId)!
          seen.push(node)
          return seen.length > 1 ? [] : [{ ...node, acquisitionPlacement: true }]
        })
        const previous = replay(nodes)
        const reference = (goalId: string) => ({ kind: 'goalEntry', goalId, projectionRole: 'prerequisiteOnly' })
        const placed = (goalId: string) => ({ ...reference(goalId), acquisitionPlacement: true })
        assert.deepEqual(entries.get(quadrilaterals),
          [combined ? placed(quadrilaterals) : reference(quadrilaterals)], view.viewId)
        assert.deepEqual(entries.get(naturalPowers),
          combined ? [placed(naturalPowers)] : [reference(naturalPowers), placed(naturalPowers)], view.viewId)
        return previous
      }
      assert.deepEqual(beforeMathCourse(beforeForceCut(excerptStages), false), beforeMathCourse(sourceStages, true),
        `${view.viewId}: retain every previous lower-stage reference; W1 adds only B and KB to the separate lower view`)
      const ownAtoms = (ids: Set<string>) => [...ids]
        .filter((id) => semanticGoalById.get(id)?.contains.length === 0).sort(compareCodePoints)
      const stageRoles = collectCompositionProjectionRoleGoalIds(sourceStages, physicsAndMathGoalById)
      const excerptRoles = collectCompositionProjectionRoleGoalIds(excerptStages, physicsAndMathGoalById)
      assert.deepEqual([...excerptRoles.targetGoalIds].filter(id => W1_ADDED_CATALOG_IDS.includes(id)).sort(compareCodePoints),
        [FORCE_BALANCE_GOAL_ID, W1_ADDED_CATALOG_IDS[2]].sort(compareCodePoints))
      assert.deepEqual([...stageRoles.targetGoalIds].filter(id => W1_ADDED_CATALOG_IDS.includes(id)), [],
        'The combined Hessian view owns B and KB once in E.2; the separate lower view keeps its own source-backed pair')
      const sourceRoles = collectCompositionProjectionRoleGoalIds(crossStage.rootNodes, physicsAndMathGoalById)
      const sourceTargetIds = new Set([...ownAtoms(stageRoles.targetGoalIds), FORCE_BALANCE_GOAL_ID, W1_ADDED_CATALOG_IDS[2]])
      const required = new Set<string>()
      const pending = [...sourceTargetIds]
      while (pending.length > 0) {
        const id = pending.pop()!
        if (required.has(id)) continue
        required.add(id)
        pending.push(...(physicsAndMathGoalById.get(id)?.requires ?? []).map(normalizeGoalRef))
      }
      // Sizes in the atom need powers of ten, so the lower stage requires them itself.
      assert([naturalPowers, negativePowers, scientificNotation].every(id => required.has(id)), view.viewId)
      assert(sourceRoles.targetGoalIds.has(vectorE2ExamId) && !sourceTargetIds.has(vectorE2ExamId), view.viewId)
      const explicitStageSupport = new Set(ownAtoms(stageRoles.prerequisiteOnlyGoalIds))
      const expectedSupport = new Set(ownAtoms(sourceRoles.prerequisiteOnlyGoalIds)
        .filter((id) => required.has(id) || explicitStageSupport.has(id)))
      explicitStageSupport.forEach((id) => expectedSupport.add(id))
      assert.deepEqual([...expectedSupport].sort(compareCodePoints),
        ['13b338eb-f761-5817-9058-11043b9cb253', 'f74c691b-0b76-54e0-8fd6-a22211994e0a',
          'b378c8b3-5e83-5abf-8243-b0f345037bfc', 'd3c153b9-e09b-5668-8386-73105546a7c1',
          'da26294f-4316-5bd5-a37a-bd89397b3b8b', DIRECTED_QUANTITY_GOAL_ID].sort(compareCodePoints),
        'the stage-resolved excerpt retains the two declared supports, three method preparations and the arrow preparation')
      for (const neededMethod of [DIRECTED_QUANTITY_GOAL_ID, 'b378c8b3-5e83-5abf-8243-b0f345037bfc',
        'd3c153b9-e09b-5668-8386-73105546a7c1', 'da26294f-4316-5bd5-a37a-bd89397b3b8b']) {
        assert(required.has(neededMethod), `${view.viewId}: added method support must have a real unpruned source-seed requirement`)
      }
      const assertBoundStageRoles = (nodes: CompositionViewNode[]) => {
        const roles = collectCompositionProjectionRoleGoalIds(nodes, physicsAndMathGoalById)
        assert.deepEqual(ownAtoms(roles.targetGoalIds), [...sourceTargetIds].sort(compareCodePoints),
          'SekI excerpt must preserve every prior own target and the two approved W1 additions')
        assert.deepEqual(ownAtoms(roles.prerequisiteOnlyGoalIds), [...expectedSupport].sort(compareCodePoints),
          'SekI excerpt must preserve exactly the resolved required/explicit own support')
      }
      assertBoundStageRoles(view.rootNodes)
      const renderedOwnVisibleIds = collectRenderedAtomicGoalIdsFromCompositionView(
        rawLandscape as unknown as SkillLandscape, resolve(repoRoot, sourcePath), [durationSpec.durationModel],
        true, 'SekI', [], [rawLandscape, rawMathLandscape, rawChemistryLandscape] as unknown as SkillLandscape[],
      )
      assert.deepEqual(ownAtoms(renderedOwnVisibleIds), [...sourceTargetIds, ...expectedSupport].sort(compareCodePoints),
        'actual Sek-I own-Physics visibility agrees with its resolved target/support roles')
      for (const leakedId of HE_SEKI_UPPER_SUPPORT_LEAK_IDS) {
        assert(!required.has(leakedId), `${view.viewId}: do not prune a real required preparation ${leakedId}`)
        assert.throws(() => assertBoundStageRoles([...view.rootNodes,
          { kind: 'goalEntry', goalId: leakedId, projectionRole: 'prerequisiteOnly' }]),
        /resolved required\/explicit own support/u,
        `${view.viewId}: reject reintroduced upper-stage support ${leakedId}`)
      }
      for (const supportId of expectedSupport) {
        const removeSupport = (nodes: CompositionViewNode[]): CompositionViewNode[] => nodes.flatMap((node) => (
          node.kind === 'structure' ? [{ ...node, children: removeSupport(node.children) }]
            : collectCompositionProjectionRoleGoalIds([node], physicsAndMathGoalById).prerequisiteOnlyGoalIds.has(supportId) ? [] : [node]
        ))
        assert.throws(() => assertBoundStageRoles(removeSupport(view.rootNodes)),
          /resolved required\/explicit own support/u,
          `${view.viewId}: reject loss of necessary/explicit preparation ${supportId}`)
      }
    }
  } else {
    assert(view.scope.stage === 'CrossStage' || view.scope.stage === 'SekII')
    assert(view.scope.courseProfile === 'GK' || view.scope.courseProfile === 'LK')
    assert.equal(view.scope.durationModel, undefined, `${view.viewId} must stay duration-neutral`)
  }
  const expectedRole = sourcePath.endsWith('-sekii-gk.view.json')
    ? 'SekII:GK'
    : sourcePath.endsWith('-sekii-lk.view.json')
      ? 'SekII:LK'
      : sourcePath.endsWith('-gk.view.json')
        ? 'CrossStage:GK'
        : 'CrossStage:LK'
  if (!durationSpec) {
    assert.equal(`${view.scope.stage}:${view.scope.courseProfile}`, expectedRole, `${sourcePath} has the wrong state-view role`)
    const roleSet = roleCountByJurisdiction.get(view.scope.jurisdiction!) ?? new Set<string>()
    assert(!roleSet.has(expectedRole), `${view.scope.jurisdiction} has duplicate ${expectedRole} views`)
    roleSet.add(expectedRole)
    roleCountByJurisdiction.set(view.scope.jurisdiction!, roleSet)
  }
  const compilation = compileCompositionView(
    view,
    landscapeWithSemanticKinds,
    physicsAndMathGoalUniverse,
  )
  const errors = compilation.findings.filter(({ severity }) => severity === 'error')
  assert.deepEqual(errors, [], `invalid Physics atlas source ${sourcePath}`)
  if (view.scope.jurisdiction === 'DE-HE') {
    const targetIds = new Set(collectAtomicGoalIds(compilation.compiledRootNodes, physicsAndMathGoalById))
    for (const goalId of HE_LK_ONLY_QUANTUM_GOAL_IDS) {
      assert.equal(targetIds.has(goalId), view.scope.courseProfile === 'LK',
        `${view.viewId}: HE KC2024 Q3.3 p42 binds hydrogen-like energies and Pauli to LK, not GK`)
    }
    const clone = structuredClone(view)
    stripHeQuantumOverridesFromClonedView(clone)
    // In this counterfixture both former exclusions become ordinary targets.
    // Their conditional acquisition aliases consequently have no independent
    // placement role and must not override the restored target reference.
    const removeRestoredTargetTemplates = (nodes: CompositionViewNode[]): CompositionViewNode[] => nodes
      .filter(node => !(node.kind === 'goalEntry' && node.projectionRole === 'prerequisiteOnly'
        && node.acquisitionPlacement === true && HE_LK_ONLY_QUANTUM_GOAL_IDS.some(id => id === node.goalId)))
      .map(node => node.kind === 'structure' ? { ...node, children: removeRestoredTargetTemplates(node.children) } : node)
    clone.rootNodes = removeRestoredTargetTemplates(clone.rootNodes)
    const template = compileCompositionView(clone, landscapeWithSemanticKinds, physicsAndMathGoalUniverse)
    assert.deepEqual(template.findings.filter(({ severity }) => severity === 'error'), [])
    const templateIds = new Set(collectAtomicGoalIds(template.compiledRootNodes, physicsAndMathGoalById))
    assert.deepEqual([...targetIds].filter((id) => !templateIds.has(id)), [], 'template cleanup must not remove targets')
    assert.deepEqual([...templateIds].filter((id) => !targetIds.has(id)).sort(compareCodePoints),
      view.scope.courseProfile === 'GK' ? [...HE_LK_ONLY_QUANTUM_GOAL_IDS].sort(compareCodePoints) : [],
      'BB/BE template cloning removes only the two HE-specific quantum exclusions')
  }
  const viewAtlasTargets = new Set([...collectAtomicGoalIds(compilation.compiledRootNodes, physicsAndMathGoalById)]
    .filter(id => decisionByGoalId.get(id)?.semanticKind === 'curricularAtomic'))
  viewAtlasTargets.forEach(id => atlasCurricularAtomicGoalIds.add(id))
  const beforeCircuits = targetsBeforeCircuits(view, viewAtlasTargets)
  const previousTargets = checkMotionAtlasDelta(view.viewId, view.rootNodes, beforeCircuits)
  assertMvAtlasView(view.viewId, previousTargets, mvAtlasSources.get(view.viewId))
  previousTargets.forEach(id => mvCurricularAtomicGoalIds.add(id))
  sourceViews.push({
    viewId: view.viewId,
    jurisdiction: view.scope.jurisdiction!,
    stage: view.scope.stage!,
    courseProfile: view.scope.courseProfile ?? null,
    durationModel: view.scope.durationModel ?? null,
  })
})
EXPECTED_JURISDICTIONS.forEach((jurisdiction) => {
  assert.deepEqual(
    [...(roleCountByJurisdiction.get(jurisdiction) ?? [])].sort(compareCodePoints),
    ['CrossStage:GK', 'CrossStage:LK', 'SekII:GK', 'SekII:LK'],
    `${jurisdiction} must contribute exactly four Physics atlas roles`,
  )
})
const e1NationalEvidenceRoot = 'curricula/DE/Gymnasium/quality/goal-evidence/2026-11-24/e1-current-nine-v1/'
const atlasDeltaPath = `${e1NationalEvidenceRoot}national-atlas-inventory-delta.actual.json`
assert.equal(sha256(readFileSync(resolve(repoRoot, atlasDeltaPath), 'utf8')),
  '0677a4248f61248a29f9ebfe295051ec64d428115b2189811d1b1779f0295dcc')
const atlasDelta = readJson<{ beforeActualUnionCount: number; currentActualUnionCount: number
  addedTargetGoalIds: string[]; removedTargetGoalIds: string[]; beforeUnionGoalIds: string[]; currentUnionGoalIds: string[] }>(atlasDeltaPath)
assert.equal(atlasDelta.beforeActualUnionCount, 485)
assert.equal(atlasDelta.currentActualUnionCount, 489)
assert.deepEqual(atlasDelta.addedTargetGoalIds, E1_ADDED_NATIONAL_TARGET_IDS)
assert.deepEqual(atlasDelta.removedTargetGoalIds, [])
const atlasTargetsBeforeMv = [...mvCurricularAtomicGoalIds].filter(id => id !== MV_ENTANGLEMENT_ATLAS_GOAL_ID)
const beforeE2AtlasTargetIds = atlasTargetsBeforeMv
  .filter(id => !E2_ADDED_ATLAS_TARGET_IDS.includes(id) && !W1_ADDED_ATLAS_TARGET_IDS.includes(id)
    && id !== ENERGY_DERIVATION_GOAL_ID && id !== DIRECTED_QUANTITY_GOAL_ID)
assert.deepEqual(beforeE2AtlasTargetIds.sort(compareCodePoints), atlasDelta.currentUnionGoalIds)
assert.deepEqual(beforeE2AtlasTargetIds.filter(id => !E1_ADDED_NATIONAL_TARGET_IDS.includes(id)).sort(compareCodePoints),
  atlasDelta.beforeUnionGoalIds, 'E.1 must preserve every independently bound prior atlas target')
const e2AtlasDeltaPath = 'curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/inventory/national-atlas-inventory-delta.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, e2AtlasDeltaPath), 'utf8')),
  '7cb906ab484602378ff83db0548a3436ded783f058cdcb125c364215f585f59c')
const e2AtlasDelta = readJson<{ beforeActualUnionCount: number; currentActualUnionCount: number
  addedTargetGoalIds: string[]; removedTargetGoalIds: string[]; beforeUnionGoalIds: string[]; currentUnionGoalIds: string[]
  predecessor: { path: string; sha256: string }; sourceViews: Array<{ path: string; sha256: string }>
  canonicalProfileTargets: { count: number; unchangedFromE1: boolean; goalIds: string[] }
}>(e2AtlasDeltaPath)
assert.equal(e2AtlasDelta.predecessor.path, atlasDeltaPath)
assert.equal(sha256(readFileSync(resolve(repoRoot, e2AtlasDelta.predecessor.path), 'utf8')), e2AtlasDelta.predecessor.sha256)
assert.equal(e2AtlasDelta.beforeActualUnionCount, atlasDelta.currentActualUnionCount)
assert.equal(e2AtlasDelta.currentActualUnionCount, 492)
assert.deepEqual(e2AtlasDelta.beforeUnionGoalIds, atlasDelta.currentUnionGoalIds)
assert.deepEqual(e2AtlasDelta.addedTargetGoalIds, E2_ADDED_ATLAS_TARGET_IDS)
assert.deepEqual(e2AtlasDelta.removedTargetGoalIds, [])
assert.deepEqual(atlasTargetsBeforeMv.filter(id => !W1_ADDED_ATLAS_TARGET_IDS.includes(id)
  && id !== ENERGY_DERIVATION_GOAL_ID && id !== DIRECTED_QUANTITY_GOAL_ID)
  .sort(compareCodePoints), e2AtlasDelta.currentUnionGoalIds,
  'E.2 adds exactly its three source-backed atlas targets and retains the complete previous target set')
assert.deepEqual(e2AtlasDelta.sourceViews.map(row => row.path), sourceManifest.sourcePaths)
const lowerMomentumAtlasPath = 'curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/views/lower-closures-v1/national-atlas-current-sources.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, lowerMomentumAtlasPath), 'utf8')), 'db56e1e8232bae9dd20cec4b2249408b506d9e2b0732e8b7a380cbcc129382dc')
const lowerMomentumAtlas = readJson<{
  predecessor: { path: string; sha256: string }
  sourceViews: Array<{ path: string; previousSha256: string; sha256: string }>
  changedSourceViews: Array<{ path: string }>
  currentUnionGoalIds: string[]
  canonicalProfileTargets: { goalIds: string[] }
}>(lowerMomentumAtlasPath)
assert.deepEqual(lowerMomentumAtlas.predecessor, {
  path: e2AtlasDeltaPath, sha256: sha256(readFileSync(resolve(repoRoot, e2AtlasDeltaPath), 'utf8')),
})
assert.deepEqual(lowerMomentumAtlas.currentUnionGoalIds, e2AtlasDelta.currentUnionGoalIds)
assert.deepEqual(lowerMomentumAtlas.canonicalProfileTargets.goalIds, e2AtlasDelta.canonicalProfileTargets.goalIds)
assert.deepEqual(lowerMomentumAtlas.sourceViews.map(row => ({ path: row.path, sha256: row.previousSha256 })),
  e2AtlasDelta.sourceViews.map(row => ({ path: row.path, sha256: row.sha256 })))
const changedMomentumAtlasPaths = [
  `${COMPOSITION_VIEW_DIRECTORY}/de-bw-gk.view.json`,
  `${COMPOSITION_VIEW_DIRECTORY}/de-bw-lk.view.json`,
]
assert.deepEqual(lowerMomentumAtlas.changedSourceViews.map(row => row.path).sort(compareCodePoints), changedMomentumAtlasPaths)
assert.deepEqual(lowerMomentumAtlas.sourceViews.filter(row => row.previousSha256 !== row.sha256)
  .map(row => row.path).sort(compareCodePoints), changedMomentumAtlasPaths)
const signedMomentumAtlasPath = 'curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/views/lower-closures-v4/national-atlas-current-sources.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, signedMomentumAtlasPath), 'utf8')), 'de351715bfee09d102ee215e938e7d8f9cc36e78433e2ac319515a9488ee0fc4')
const signedMomentumAtlas = readJson<typeof lowerMomentumAtlas>(signedMomentumAtlasPath)
assert.deepEqual(signedMomentumAtlas.predecessor, {
  path: lowerMomentumAtlasPath, sha256: sha256(readFileSync(resolve(repoRoot, lowerMomentumAtlasPath), 'utf8')),
})
assert.deepEqual(signedMomentumAtlas.currentUnionGoalIds, lowerMomentumAtlas.currentUnionGoalIds)
assert.deepEqual(signedMomentumAtlas.canonicalProfileTargets.goalIds, lowerMomentumAtlas.canonicalProfileTargets.goalIds)
assert.deepEqual(signedMomentumAtlas.sourceViews.map(r => ({path: r.path, sha256: r.previousSha256})),
  lowerMomentumAtlas.sourceViews.map(r => ({path: r.path, sha256: r.sha256})))
const signedMomentumAtlasChanges = [
  `${COMPOSITION_VIEW_DIRECTORY}/de-hh-gk.view.json`, `${COMPOSITION_VIEW_DIRECTORY}/de-hh-lk.view.json`,
  `${COMPOSITION_VIEW_DIRECTORY}/de-th-gk.view.json`, `${COMPOSITION_VIEW_DIRECTORY}/de-th-lk.view.json`,
]
assert.deepEqual(signedMomentumAtlas.changedSourceViews.map(r => r.path).sort(compareCodePoints), signedMomentumAtlasChanges)
assert.deepEqual(signedMomentumAtlas.sourceViews.filter(r => r.sha256 !== r.previousSha256)
  .map(r => r.path).sort(compareCodePoints), signedMomentumAtlasChanges)
const closureStrandsAtlasPath = 'curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/views/lower-closures-v5/national-atlas-current-sources.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, closureStrandsAtlasPath), 'utf8')), 'afb980498719cc55652bad8eccf058b90289eb34495c4b711fa64b4d31c40025')
const closureStrandsAtlas = readJson<typeof signedMomentumAtlas>(closureStrandsAtlasPath)
assert.deepEqual(closureStrandsAtlas.predecessor, {
  path: signedMomentumAtlasPath, sha256: sha256(readFileSync(resolve(repoRoot, signedMomentumAtlasPath), 'utf8')),
})
assert.deepEqual(closureStrandsAtlas.currentUnionGoalIds, signedMomentumAtlas.currentUnionGoalIds)
assert.deepEqual(closureStrandsAtlas.canonicalProfileTargets.goalIds, signedMomentumAtlas.canonicalProfileTargets.goalIds)
assert.deepEqual(closureStrandsAtlas.changedSourceViews, [])
assert.deepEqual(closureStrandsAtlas.sourceViews.map(row => ({path: row.path, sha256: row.previousSha256})),
  signedMomentumAtlas.sourceViews.map(row => ({path: row.path, sha256: row.sha256})))
for (const row of closureStrandsAtlas.sourceViews) {
  assert.equal(row.sha256, row.previousSha256)
}
// Retain the first current-input measurement and bind the final native compile after ledger ordering.
assert.equal(sha256(readFileSync(resolve(repoRoot, 'curricula/DE/Gymnasium/quality/learning-units/physics-e2-energy-derivation-20261126-v1/consumers/national-atlas-current-sources.actual.json'), 'utf8')),
  '1ee5d489117a847c607c5b83e9e71b8e410b66975b63dfc94493c378bc8999c6')
const energyAtlasPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-e2-energy-derivation-20261126-v1/consumers/national-atlas-final-current-sources.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, energyAtlasPath), 'utf8')),
  '0a61987416e29bfa044b196600214192a97f2430f91e11119dd4cd894fabf79b')
const energyAtlas = readJson<typeof closureStrandsAtlas & {
  sourceViewCount: number; ordinarySourceViewCount: number; durationSourceViewCount: number
  currentActualUnionCount: number; addedCurricularTargetGoalIds: string[]; removedCurricularTargetGoalIds: string[]
  inputs: EvidenceFile[]; currentManifest: EvidenceFile
}>(energyAtlasPath)
assert.deepEqual(energyAtlas.predecessor, {
  path: closureStrandsAtlasPath, sha256: sha256(readFileSync(resolve(repoRoot, closureStrandsAtlasPath), 'utf8')),
})
assert.equal(energyAtlas.sourceViewCount, 70)
assert.equal(energyAtlas.ordinarySourceViewCount, 64)
assert.equal(energyAtlas.durationSourceViewCount, 6)
assert.equal(energyAtlas.changedSourceViews.length, 22)
// N remains immutable history at its exact former 493-target union.
assert.equal(energyAtlas.currentActualUnionCount, 493)
assert.deepEqual(energyAtlas.sourceViews.map(row => ({path: row.path, sha256: row.previousSha256})),
  closureStrandsAtlas.sourceViews.map(row => ({path: row.path, sha256: row.sha256})))
assert.deepEqual(energyAtlas.addedCurricularTargetGoalIds, [ENERGY_DERIVATION_GOAL_ID])
assert.deepEqual(energyAtlas.removedCurricularTargetGoalIds, [])
assert.deepEqual(energyAtlas.currentUnionGoalIds,
  [...closureStrandsAtlas.currentUnionGoalIds, ENERGY_DERIVATION_GOAL_ID].sort(compareCodePoints))
assert.deepEqual(energyAtlas.canonicalProfileTargets.goalIds, closureStrandsAtlas.canonicalProfileTargets.goalIds)
assert.equal(energyAtlas.currentManifest.path, SOURCE_MANIFEST_PATH)

// A2 is immutable history, with the entire N source set retained.
const arrowAtlasPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-directed-quantity-arrows-20261126-v1/routes/national-atlas-current-sources.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, arrowAtlasPath), 'utf8')), '9f4c73a1b61cc02081ec50ba222b2461101b8c3b4df8239c27350358c6fa7db8')
const arrowAtlas = readJson<typeof energyAtlas & {
  canonicalProfileTargets: {count: number; goalIds: string[]; addedGoalIds: string[]; retainedPredecessorTargetIdsUnchanged: boolean}
}>(arrowAtlasPath)
assert.deepEqual(arrowAtlas.predecessor, {path: energyAtlasPath,
  sha256: sha256(readFileSync(resolve(repoRoot, energyAtlasPath), 'utf8'))})
assert.equal(arrowAtlas.sourceViewCount, 70)
assert.equal(arrowAtlas.ordinarySourceViewCount, 64)
assert.equal(arrowAtlas.durationSourceViewCount, 6)
assert.equal(arrowAtlas.changedSourceViews.length, 70)
assert.equal(arrowAtlas.currentActualUnionCount, 494)
assert.deepEqual(arrowAtlas.sourceViews.map(row => ({path: row.path, sha256: row.previousSha256})),
  energyAtlas.sourceViews.map(row => ({path: row.path, sha256: row.sha256})))
assert.deepEqual(arrowAtlas.addedCurricularTargetGoalIds, [DIRECTED_QUANTITY_GOAL_ID])
assert.deepEqual(arrowAtlas.removedCurricularTargetGoalIds, [])
assert.deepEqual(arrowAtlas.currentUnionGoalIds,
  [...energyAtlas.currentUnionGoalIds, DIRECTED_QUANTITY_GOAL_ID].sort(compareCodePoints))
assert.equal(arrowAtlas.canonicalProfileTargets.count, 425)
assert.equal(arrowAtlas.canonicalProfileTargets.retainedPredecessorTargetIdsUnchanged, true)
assert.deepEqual(arrowAtlas.canonicalProfileTargets.addedGoalIds, [DIRECTED_QUANTITY_GOAL_ID])
assert.deepEqual(arrowAtlas.canonicalProfileTargets.goalIds,
  [...energyAtlas.canonicalProfileTargets.goalIds, DIRECTED_QUANTITY_GOAL_ID].sort(compareCodePoints))
assert.equal(arrowAtlas.currentManifest.path, SOURCE_MANIFEST_PATH)
const w1AssessmentCorrectionPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-e2-forces-20261126-w1/takeover-20261126-v4/catalog-consumers.successor.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, w1AssessmentCorrectionPath), 'utf8')),
  'fbe2bafe0f54ddf4b543d4cc938c22a602ffb66d560634c104d9730dae455805')
const w1AssessmentCorrection = readJson<{
  previousCatalog: EvidenceFile
  currentCatalog: EvidenceFile
  previousSemanticLedger: EvidenceFile
  currentSemanticLedger: EvidenceFile
  ledgerDecisionsCompared: number
  changedLedgerDecisions: Array<{goalId: string; currentFingerprint: string}>
  goalsCompared: number
  changedGoals: Array<{goalId: string; changedFields: string[]}>
}>(w1AssessmentCorrectionPath)
// The receipt totals (goalsCompared, ledgerDecisionsCompared) are compared with
// the next receipt below, not with the live catalog: new goals are unbound.
assert.deepEqual(w1AssessmentCorrection.changedGoals.map(row => row.goalId).sort(compareCodePoints),
  [...W1_ADDED_CATALOG_IDS.slice(2)].sort(compareCodePoints))
assert.ok(w1AssessmentCorrection.changedGoals.every(row =>
  row.changedFields.length === 1 && row.changedFields[0] === 'examData'))
assert.equal(w1AssessmentCorrection.currentCatalog.path, w1AssessmentCorrection.previousCatalog.path)
// The V1 correction binds three typeset tasks, two jurisdiction declarations and
// their reviewed warnings. The four earlier W1 receipts still supply the exact
// roles, routes, scores and original input hashes.
const v1CorrectionW1Path = 'curricula/DE/Gymnasium/quality/learning-units/math-planar-vector-ladder-20261128-v1/round-0336/goal-book-w1-current-inputs.successor.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, v1CorrectionW1Path), 'utf8')), 'a67babc6136e6ef07a61550c31db8df13dbaab987441ba83f12be5f64cc7f263')
const v1CorrectionW1 = readJson<{
  predecessors: EvidenceFile[]
  files: Array<{ path: string; previousSha256: string; currentSha256: string }>
  goals: Array<{ id: string; previousRowSha256: string; currentRowSha256: string; addedFields: string[] }>
  addedJurisdictionWarnings: Array<{ goalId: string; code: string; rowSha256: string; evidence: EvidenceFile }>
  drawingWarning: {
    previousRowSha256: string; currentRowSha256: string
    evidenceUpdates: { reviewPath: string; reviewFileSha256: string; currentGoalJsonStringifySha256: string }
  }
}>(v1CorrectionW1Path)
for (const receipt of v1CorrectionW1.predecessors) {
  assert.equal(sha256(readFileSync(resolve(repoRoot, receipt.path), 'utf8')), receipt.sha256, receipt.path)
}
function currentW1Binding(previous: EvidenceFile): EvidenceFile {
  const change = v1CorrectionW1.files.find(input => input.path === previous.path)
  if (!change) return previous
  assert.equal(previous.sha256, change.previousSha256, previous.path)
  return { path: previous.path, sha256: change.currentSha256 }
}

const w1VectorCatalogPath = 'curricula/DE/Gymnasium/quality/learning-units/math-planar-vector-ladder-20261128-v1/goal-book-w1-catalog-semantic.actual.json'
const w1VectorCatalogSha = '3aaca50f9f37ac24b0ddc100937846bf52f48ed4a55997fe7440489c638666fc'
assert.equal(sha256(readFileSync(resolve(repoRoot, w1VectorCatalogPath), 'utf8')), w1VectorCatalogSha)
type W1VectorPayloadPin = {
  previous: EvidenceFile; current: EvidenceFile; previousCount: number; currentCount: number
  unchangedCount: number; unchangedSha256: string
  changed: Array<{ id: string; changedFields: string[]; reason: string
    before: Record<string, unknown> | null; currentRowSha256: string }>
}
const w1VectorCatalog = readJson<{
  schemaVersion: number; predecessor: EvidenceFile; physics: W1VectorPayloadPin
  mathematics: W1VectorPayloadPin; semanticLedger: W1VectorPayloadPin
  physicsPerformance: { count: number; sha256: string }
}>(w1VectorCatalogPath)
assert.equal(w1VectorCatalog.schemaVersion, 1)
assert.deepEqual(w1VectorCatalog.predecessor, { path: w1AssessmentCorrectionPath,
  sha256: sha256(readFileSync(resolve(repoRoot, w1AssessmentCorrectionPath), 'utf8')) })
assert.deepEqual(w1VectorCatalog.physics.previous, w1AssessmentCorrection.currentCatalog)
assert.deepEqual(w1VectorCatalog.semanticLedger.previous, w1AssessmentCorrection.currentSemanticLedger)

// Goal-scoped (30 November 2026): the frozen index replaces the file hash, the
// row count and the hash over all unchanged rows. The index is checked against
// the receipt; per live row only the frozen digest decides whether the receipt
// statement still applies. New rows are unbound.
function assertW1VectorPayload(pin: W1VectorPayloadPin, section: W1RowSection,
  rows: ReadonlyArray<Record<string, unknown>>): ReturnType<typeof readW1Rows> {
  assert.equal(pin.previous.path, pin.current.path)
  assert.equal(new Set(pin.changed.map(row => row.id)).size, pin.changed.length)
  assert.equal(pin.unchangedCount + pin.changed.filter(row => row.before !== null).length, pin.previousCount)
  assertW1SectionMatchesReceipt(section, pin, currentW1Binding(pin.current).sha256, v1CorrectionW1.goals)
  const live = readW1Rows(section, rows)
  for (const { id, changedFields, before, reason } of pin.changed) {
    assert(reason.trim())
    if (before) assert.equal(before[section.idKey], id)
    const current = live.kept.get(id)
    if (!current) continue
    const correction = v1CorrectionW1.goals.find(goal => goal.id === id)
    const previous = before ?? {}
    assert.deepEqual([...new Set([...Object.keys(previous), ...Object.keys(current)])]
      .filter(key => JSON.stringify(previous[key]) !== JSON.stringify(current[key])).sort(compareCodePoints),
      [...changedFields, ...(correction?.addedFields ?? [])].sort(compareCodePoints), id)
  }
  return live
}

assert.deepEqual(w1GoalIndex.receipts, [
  { path: w1VectorCatalogPath, sha256: w1VectorCatalogSha },
  { path: 'curricula/DE/Gymnasium/quality/learning-units/math-planar-vector-ladder-20261128-v1/goal-book-w1-atlas.actual.json',
    sha256: '10856250e58af12c2791e1a621c233df873eea0e991dffee46a4267ddb4ebc66' },
  { path: 'curricula/DE/Gymnasium/quality/learning-units/math-planar-vector-ladder-20261128-v1/goal-book-w1-cqr104.actual.json',
    sha256: '514a2493c87e876157a8cb32d1e3aa9da52878eb55adddee132b3d633f032c99' },
  { path: 'curricula/DE/Gymnasium/quality/learning-units/math-planar-vector-ladder-20261128-v1/goal-book-w1-applicability.actual.json',
    sha256: '3e08211fb2558b35d3dbb4c485ccbe360ec3b90579a0400e6e58f38042fa7e4f' },
  { path: v1CorrectionW1Path, sha256: 'a67babc6136e6ef07a61550c31db8df13dbaab987441ba83f12be5f64cc7f263' },
])
const w1PhysicsRows = assertW1VectorPayload(w1VectorCatalog.physics, w1GoalIndex.physics, rawLandscape.goals)
const w1MathRows = assertW1VectorPayload(w1VectorCatalog.mathematics, w1GoalIndex.mathematics, rawMathLandscape.goals)
const w1LedgerRows = assertW1VectorPayload(w1VectorCatalog.semanticLedger, w1GoalIndex.semanticLedger,
  ledger.decisions as unknown as Array<Record<string, unknown>>)
assert.equal(w1VectorCatalog.physics.previousCount, w1AssessmentCorrection.goalsCompared)
assert.equal(w1VectorCatalog.semanticLedger.previousCount, w1AssessmentCorrection.ledgerDecisionsCompared)
// Per scored task: the frozen payload digest, or an entry in the pointer file
// that names the successor record of exactly this change. New tasks are unbound.
assert.equal(w1GoalIndex.scoredPhysicsPayloads.length, w1VectorCatalog.physicsPerformance.count)
const w1ScoredSuccessors = readJson<{ successors: W1ScoredSuccessor[] }>(W1_SCORED_SUCCESSORS_PATH).successors
const w1ScoredPayloads = assertW1ScoredPayloads(repoRoot, w1GoalIndex.scoredPhysicsPayloads, rawLandscape.goals, w1ScoredSuccessors)
// These additions have their own review above. None inherits a frozen W1 claim.
for (const { goalId } of [...reviewedMotionTasks, { goalId: motionClosingId }, ...physicsHistory.assessments]) {
  assert(w1PhysicsRows.unbound.includes(goalId) && w1LedgerRows.unbound.includes(goalId), goalId)
  assert(!w1GoalIndex.scoredPhysicsPayloads.some(([id]) => id === goalId), goalId)
  assert(!w1ScoredSuccessors.some(entry => entry.goalId === goalId), goalId)
}

assert.deepEqual(w1AssessmentCorrection.changedLedgerDecisions.map(row => row.goalId).sort(compareCodePoints),
  [...W1_ADDED_CATALOG_IDS.slice(2)].sort(compareCodePoints))
for (const row of w1AssessmentCorrection.changedLedgerDecisions) {
  // A ledger decision with its frozen digest keeps the receipt's fingerprint.
  if (w1LedgerRows.kept.has(row.goalId)) assert.equal(decisionByGoalId.get(row.goalId)?.sourceFingerprint, row.currentFingerprint)
}
assert.equal(w1AssessmentCorrection.currentSemanticLedger.path, w1AssessmentCorrection.previousSemanticLedger.path)

type W1VectorInputTransition = { predecessor: EvidenceFile; previous: EvidenceFile; current: EvidenceFile }

function assertW1SuccessorInputs(
  inputs: EvidenceFile[], transitions: W1VectorInputTransition[], bindsSemanticLedger: boolean,
): void {
  const bindings = new Map([[w1AssessmentCorrection.previousCatalog.path, w1AssessmentCorrection.currentCatalog]])
  if (bindsSemanticLedger) {
    bindings.set(w1AssessmentCorrection.previousSemanticLedger.path, w1AssessmentCorrection.currentSemanticLedger)
  }
  for (const path of bindings.keys()) assert.equal(inputs.filter(input => input.path === path).length, 1, path)
  assert.deepEqual(transitions.map(({ predecessor }) => predecessor), inputs)
  for (const { predecessor, previous, current } of transitions) {
    assert.deepEqual(previous, bindings.get(predecessor.path) ?? predecessor)
    // Only the receipts and their predecessors are verified; no live input file is hashed.
    assert.equal(current.path, previous.path)
  }
}

const forceAtlasPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-e2-forces-20261126-w1/consumers/national-atlas.final-v5.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, forceAtlasPath), 'utf8')), 'a04e8a323ae56edfe824b81cd816ea325ed590c5c4c990e0b33beb93b0246b50')
const forceAtlas = readJson<typeof arrowAtlas>(forceAtlasPath)
assert.deepEqual(forceAtlas.predecessor, {path: arrowAtlasPath,
  sha256: sha256(readFileSync(resolve(repoRoot, arrowAtlasPath), 'utf8'))})
assert.equal(forceAtlas.sourceViewCount, 70)
assert.equal(forceAtlas.ordinarySourceViewCount, 64)
assert.equal(forceAtlas.durationSourceViewCount, 6)
assert.equal(forceAtlas.currentActualUnionCount, 496)
assert.deepEqual(forceAtlas.sourceViews.map(row => ({path: row.path, sha256: row.previousSha256})),
  arrowAtlas.sourceViews.map(row => ({path: row.path, sha256: row.sha256})))
assert.deepEqual(forceAtlas.addedCurricularTargetGoalIds, W1_ADDED_ATLAS_TARGET_IDS)
assert.deepEqual(forceAtlas.removedCurricularTargetGoalIds, [])
assert.deepEqual(forceAtlas.currentUnionGoalIds,
  [...arrowAtlas.currentUnionGoalIds, ...W1_ADDED_ATLAS_TARGET_IDS].sort(compareCodePoints))
assert.deepEqual(atlasTargetsBeforeMv.sort(compareCodePoints), forceAtlas.currentUnionGoalIds)
assert.deepEqual(mvAtlas.previousUnion, atlasSetDigest(forceAtlas.currentUnionGoalIds))
assert.equal(mvAtlas.addedCurricularTarget, MV_ENTANGLEMENT_ATLAS_GOAL_ID)
assert.deepEqual(mvAtlas.removedCurricularTargets, [])
assert.deepEqual(mvAtlas.currentUnion, atlasSetDigest(mvCurricularAtomicGoalIds))
assert.deepEqual(atlasSetDigest(atlasCurricularAtomicGoalIds), {
  count: 502, sha256: '1dad875c001af3c53477e922f25420871469985c359cf26c53e6059ae4d9e715',
})
const atlasBeforeCircuits = [...atlasCurricularAtomicGoalIds].filter(id => !CIRCUIT_ATLAS_TARGETS.includes(id))
assert.deepEqual(atlasBeforeCircuits.sort(compareCodePoints),
  [...mvCurricularAtomicGoalIds, ...MOTION_ATLAS_TARGETS, MEAN_ACCELERATION_TARGET].sort(compareCodePoints))
assert.deepEqual(atlasSetDigest(atlasBeforeCircuits), {
  count: 500, sha256: '86d2a395701465bc81f5f07d0096547032711d15e211e97c40728a26c43d1ef6',
})
assert.deepEqual(atlasSetDigest(atlasBeforeCircuits.filter(id => id !== MEAN_ACCELERATION_TARGET)), {
  count: 499, sha256: '8bf018d26a7c542b4eb0aafe78fe005c4ee2957baf064ade1b8b66671b0ccf82',
})
assert.deepEqual(forceAtlas.canonicalProfileTargets.goalIds, arrowAtlas.canonicalProfileTargets.goalIds)
assert.deepEqual(forceAtlas.canonicalProfileTargets.addedGoalIds, [])
const w1VectorAtlasPath = 'curricula/DE/Gymnasium/quality/learning-units/math-planar-vector-ladder-20261128-v1/goal-book-w1-atlas.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, w1VectorAtlasPath), 'utf8')), '10856250e58af12c2791e1a621c233df873eea0e991dffee46a4267ddb4ebc66')
const w1VectorAtlas = readJson<{
  schemaVersion: number; predecessor: EvidenceFile; catalogEvidence: EvidenceFile; sourceManifest: EvidenceFile
  previousSourceCounts: { total: number; ordinary: number; duration: number }
  atlasTargetIdsSha256: string; profileTargetIdsSha256: string
  inputs: W1VectorInputTransition[]
  views: Array<{
    path: string; viewId: string; beforeSha256: string; currentSha256: string
    priorTargetCount: number; targetIdsSha256: string; priorSupportCount: number; priorSupportIdsSha256: string
    currentSupportCount: number; addedSupport: Array<{ goalId: string; path: string[] }>
    addedByContainment: Array<{ goalId: string; existingSupportRoot: string }>
  }>
}>(w1VectorAtlasPath)
assert.equal(w1VectorAtlas.schemaVersion, 1)
assert.deepEqual(w1VectorAtlas.predecessor, { path: forceAtlasPath, sha256: sha256(readFileSync(resolve(repoRoot, forceAtlasPath), 'utf8')) })
assert.deepEqual(w1VectorAtlas.catalogEvidence, { path: w1VectorCatalogPath, sha256: w1VectorCatalogSha })
assert.deepEqual(w1VectorAtlas.sourceManifest, forceAtlas.currentManifest)
assert.equal(forceAtlas.currentManifest.path, SOURCE_MANIFEST_PATH)
assert.deepEqual(mvAtlas.predecessor, { path: w1VectorAtlasPath, sha256: sha256(readFileSync(resolve(repoRoot, w1VectorAtlasPath), 'utf8')) })
const archivedAtlasManifest = readFileSync(resolve(repoRoot, mvAtlas.archivedSourceManifest.path), 'utf8')
assert.equal(sha256(archivedAtlasManifest), forceAtlas.currentManifest.sha256)
assert.equal(mvAtlas.archivedSourceManifest.sha256, forceAtlas.currentManifest.sha256)
assert.deepEqual(JSON.parse(archivedAtlasManifest),
  { ...sourceManifest, expectedCurricularAtomicGoalCount: forceAtlas.currentActualUnionCount })
// Replay the byte-exact MV inputs. The sole manifest delta is its count.
assert.equal(sha256(readFileSync(resolve(repoRoot, SOURCE_MANIFEST_PATH), 'utf8')),
  '5030cf3a23fb02c188cffdb59bdd00317c343ada5fa010108dd8c4308a5897b7')
const accelerationManifest = { ...sourceManifest, expectedCurricularAtomicGoalCount: 500 }
assert.equal(sha256(JSON.stringify(accelerationManifest, null, 2) + '\n'),
  'e01f8bf8788fc39daad6e49d183f3ab4d7e9f816debf101977be84f2119a9d5c')
const previousManifest = { ...sourceManifest, expectedCurricularAtomicGoalCount: 499 }
assert.equal(sha256(`${JSON.stringify(previousManifest, null, 2)}\n`),
  '2f01f075d5438c82b01abf48b3fb69ab5f305b66153d289788e7ded780b03633')
const mvSourceManifest = { ...sourceManifest, expectedCurricularAtomicGoalCount: mvAtlas.currentUnion.count }
assert.deepEqual(mvAtlas.currentSourceManifest,
  { path: SOURCE_MANIFEST_PATH, sha256: sha256(`${JSON.stringify(mvSourceManifest, null, 2)}\n`) })
assert.equal(mvAtlas.navigation.path, sourceManifest.navigationViewPath)
assert.equal(sha256(readFileSync(resolve(repoRoot, mvAtlas.navigation.path), 'utf8')),
  '9a377c378d82fe4e6f9fd5458eeedef24474d6dce8b2d0d43c87e316c7f75f0c')
const precedingNavigation = readJson<{rootNodes: CompositionViewNode[]}>(mvAtlas.navigation.path)
for (const [chapterId, anchor, target] of [
  ['canonical-structure:physics-seki-voltage-circuits-safety-batch-011', '53196a71-9dbd-4835-b2f9-ff21b8a8962c', RESISTANCE_ATLAS_TARGET],
  ['canonical-goal-8fca14c7-3251-5526-adde-2567ea6816b2', '0b4f2020-8486-5372-9cb9-6e59f698ac2d', DISCHARGE_ATLAS_TARGET],
] as const) {
  const chapters = collectCompositionStructures(precedingNavigation.rootNodes, chapterId)
  assert.equal(chapters.length, 1, chapterId)
  const entries = chapters[0].children
  const index = entries.findIndex(entry => entry.kind === 'goalEntry' && entry.goalId === anchor)
  assert(index >= 0, anchor)
  assert.deepEqual(entries.splice(index + 1, 1), [{ kind: 'goalEntry', goalId: target }])
}
assert.equal(sha256(JSON.stringify(precedingNavigation, null, 2) + '\n'),
  'e18f41ef8eb49810baffd31951f49900f66b00f7bb24c6892246f84232754ccf')
const earlyChapters = collectCompositionStructures(precedingNavigation.rootNodes, 'canonical-goal-9645f0d8-43a3-5f29-873c-daa5ace638db')
assert.equal(earlyChapters.length, 1)
const earlyEntries = earlyChapters[0].children
const experiment = earlyEntries.findIndex(n => n.kind === 'goalEntry' && n.goalId === '677a192d-8bbe-57fc-bb7a-1c1ed5fba32b')
assert(experiment > 0)
assert.deepEqual(earlyEntries.splice(experiment - 1, 1), [{ kind: 'goalEntry', goalId: MEAN_ACCELERATION_TARGET }])
assert.equal(sha256(`${JSON.stringify(precedingNavigation, null, 2)}\n`),
  '0488b482baa85dc61f713e04ee71433bb2e8fd985047c2ad2f4a587eb41918af')
const motionChapters = collectCompositionStructures(precedingNavigation.rootNodes, 'canonical-structure:physics-e1-motion')
assert.equal(motionChapters.length, 1)
const motionEntries = motionChapters[0].children
const uniformMotion = motionEntries.findIndex(node => node.kind === 'goalEntry' && node.goalId === '971beafa-6ba5-4c82-ac8b-7ebf66eec3dd')
assert(uniformMotion >= 0)
assert.deepEqual(motionEntries.splice(uniformMotion + 1, MOTION_ATLAS_TARGETS.length),
  MOTION_ATLAS_TARGETS.map(goalId => ({ kind: 'goalEntry', goalId })))
assert.equal(sha256(`${JSON.stringify(precedingNavigation, null, 2)}\n`), mvAtlas.navigation.currentSha256,
  'removing exactly the two measurement pages must reproduce the MV navigation')
const quantumChapters = collectCompositionStructures(precedingNavigation.rootNodes, 'canonical-goal-ab636b78-6031-5a5b-afa2-9ffefbdd5dda')
assert.equal(quantumChapters.length, 1)
const quantumEntries = quantumChapters[0].children
assert.deepEqual(quantumEntries.filter(node => node.kind === 'goalEntry' && node.goalId === MV_ENTANGLEMENT_ATLAS_GOAL_ID),
  [{kind: 'goalEntry', goalId: MV_ENTANGLEMENT_ATLAS_GOAL_ID}])
quantumChapters[0].children = quantumEntries.filter(node => node.kind !== 'goalEntry' || node.goalId !== MV_ENTANGLEMENT_ATLAS_GOAL_ID)
assert.equal(sha256(`${JSON.stringify(precedingNavigation, null, 2)}\n`), mvAtlas.navigation.previousSha256,
  'removing the one MV page must reproduce the prior navigation exactly')
assert.deepEqual(w1VectorAtlas.previousSourceCounts, {
  total: forceAtlas.sourceViewCount, ordinary: forceAtlas.ordinarySourceViewCount, duration: forceAtlas.durationSourceViewCount,
})
assert.equal(sha256(JSON.stringify(forceAtlas.currentUnionGoalIds)), w1VectorAtlas.atlasTargetIdsSha256)
assert.equal(sha256(JSON.stringify(forceAtlas.canonicalProfileTargets.goalIds)), w1VectorAtlas.profileTargetIdsSha256)
assertW1SuccessorInputs(forceAtlas.inputs, w1VectorAtlas.inputs, true)
const w1VectorAtlasViews = new Map(w1VectorAtlas.views.map(row => [row.path, row]))
assert.equal(w1VectorAtlasViews.size, 72)
for (const row of forceAtlas.sourceViews) {
  assert.equal(w1VectorAtlasViews.get(row.path)?.beforeSha256, row.sha256)
}
assert.deepEqual([...w1VectorAtlasViews.keys()].sort(compareCodePoints),
  forceAtlas.inputs.filter(row => row.path.endsWith('.view.json')).map(row => row.path).sort(compareCodePoints))
// Goal-scoped: the target and support sets of each view are compared on the
// goals of the frozen index (Physics, Mathematics and the few goals of other
// subjects the 72 views held); the view bytes are not bound.
const w1FrozenPhysicsIds = new Set(w1GoalIndex.physics.rows.map(([id]) => id))
const w1FrozenViewGoalIds = new Set([...w1FrozenPhysicsIds, ...w1GoalIndex.mathematics.rows.map(([id]) => id),
  ...w1GoalIndex.viewGoalsOfOtherSubjects])
const w1FrozenOnly = (ids: ReadonlySet<string>) => new Set([...ids].filter(id => w1FrozenViewGoalIds.has(id)))
// H1's source-backed charge promotion changes one old frozen goal
// role in each of the two upper-only HE views. Keep the W1 set checks exact by undoing
// those measured promotions only for the historical comparison.
const h1RoleReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-h1-task-places-20261203-v1/reference-place-successor.actual.json'
const h1RoleReceipt = readJson<{views: Array<{path: string; viewId: string; currentSha256: string;
  promotedGoalIds: string[]}>}>(h1RoleReceiptPath)
const h1RolePromotions = new Map(h1RoleReceipt.views.map(row => [row.viewId, row.promotedGoalIds]))
assert.equal(h1RolePromotions.size, 2)
// H2's mathematical prerequisite repair changes 84 authored Physics views.
// Replay its exact byte deltas to keep every historical H1/P1 source pin;
// independently test the physical reference additions, ordered regular
// references and raw role sets, rather than replacing the old hashes.
type H2Ref = {path: string[]; reference: Record<string, unknown>}
const h2PlaceReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-h2-math-preparation-20261204-v1/reference-place-successor.actual.json'
const h2PlaceReceipt = readJson<{
  predecessorPath: string; predecessorSha256: string
  views: Array<{
    path: string; viewId: string; previousSha256: string; currentSha256: string
    removedExactReferences: H2Ref[]; addedExactReferences: H2Ref[]; admittedTargetGoalIds?: string[]
    reverseLineHunks: Array<{newStart: number; oldLines: string[]; newLines: string[]}>
  }>
}>(h2PlaceReceiptPath)
assert.equal(h2PlaceReceipt.predecessorPath, h1RoleReceiptPath)
assert.equal(h2PlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, h1RoleReceiptPath), 'utf8')))
const h2ExpectedViewPaths = allPhysicsViewPaths.filter(path => !/de-(?:bw-(?:gk|seki|sekii-gk)|de-gym-seki-physics|he-seki-g[89])\.view\.json$/u.test(path))
assert.equal(h2ExpectedViewPaths.length, 84)
assert.deepEqual(h2PlaceReceipt.views.map(row => row.path).sort(compareCodePoints), h2ExpectedViewPaths)
const h1OrPilotSha = new Map(readJson<{views: Array<{path: string; currentSourceSha256: string}>}>(
  'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-e3-units-20261201-v1/integration/reference-place-successor.actual.json',
).views.map(row => [row.path, row.currentSourceSha256]))
for (const row of h1RoleReceipt.views) h1OrPilotSha.set(row.path, row.currentSha256)
function h2ReferencePlaces(nodes: CompositionViewNode[], path: string[] = []): H2Ref[] {
  return nodes.flatMap(node => node.kind === 'structure'
    ? h2ReferencePlaces(node.children, [...path, node.id])
    : [{path, reference: node as unknown as Record<string, unknown>}])
}
const h2RefKey = ({path, reference}: H2Ref) => JSON.stringify([path,
  Object.entries(reference).sort(([a], [b]) => compareCodePoints(a, b))])
const h2Subtract = (left: string[], right: string[]) => {
  const available = [...right]
  return left.filter(key => {
    const i = available.indexOf(key)
    if (i < 0) return true
    available.splice(i, 1)
    return false
  }).sort(compareCodePoints)
}
// Q1 changes only the authored place/order of goals in the eight upper-stage
// HE views. Verify its exact successor and replay it before the H2 checks.
const q1PlaceReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-q1-child-structures-2026-12-04/reference-place-successor.actual.json'
type HessenRelocationReceipt = {
  predecessorPath: string; predecessorSha256: string
  views: Array<{path: string; viewId: string; previousSha256: string; currentSha256: string
    removedExactReferences: H2Ref[]; addedExactReferences: H2Ref[]; admittedTargetGoalIds?: string[]
    reverseLineHunks: Array<{newStart: number; oldLines: string[]; newLines: string[]}>}>
}
const q1PlaceReceipt = readJson<HessenRelocationReceipt>(q1PlaceReceiptPath)
assert.equal(q1PlaceReceipt.predecessorPath, h2PlaceReceiptPath)
assert.equal(q1PlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, h2PlaceReceiptPath), 'utf8')))
const q1ExpectedPaths = h2ExpectedViewPaths.filter(path => path.split('/').at(-1)!.startsWith('de-he-'))
assert.equal(q1ExpectedPaths.length, 8)
assert.deepEqual(q1PlaceReceipt.views.map(row => row.path).sort(compareCodePoints), q1ExpectedPaths)
// Q2's place/structure cut preserves the entire Q1 raw target and support sets.
// Replay its exact successor before re-reading the historical Q1 and H2 bytes.
const q2PlaceReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-q2-child-structures-2026-12-04/reference-place-successor.actual.json'
const q2PlaceReceipt = readJson<HessenRelocationReceipt>(q2PlaceReceiptPath)
assert.equal(q2PlaceReceipt.predecessorPath, q1PlaceReceiptPath)
assert.equal(q2PlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, q1PlaceReceiptPath), 'utf8')))
assert.deepEqual(q2PlaceReceipt.views.map(row => row.path).sort(compareCodePoints), q1ExpectedPaths)
function replayHessenRelocation(row: HessenRelocationReceipt['views'][number], raw: string, previousSha256: string | undefined) {
  assert.equal(sha256(raw), row.currentSha256, row.path)
  assert.equal(row.previousSha256, previousSha256, row.path)
  const lines = raw.match(/[^\n]*\n|[^\n]+$/gu) ?? []
  for (const hunk of [...row.reverseLineHunks].reverse()) {
    assert.deepEqual(lines.slice(hunk.newStart, hunk.newStart + hunk.newLines.length), hunk.newLines, row.path)
    lines.splice(hunk.newStart, hunk.newLines.length, ...hunk.oldLines)
  }
  const priorRaw = lines.join('')
  assert.equal(sha256(priorRaw), row.previousSha256, row.path)
  const before = JSON.parse(priorRaw) as {viewId: string; scope: unknown; rootNodes: CompositionViewNode[]}
  const after = JSON.parse(raw) as typeof before
  assert.equal(before.viewId, row.viewId)
  assert.equal(after.viewId, row.viewId)
  assert.deepEqual(before.scope, after.scope, row.path)
  const oldKeys = h2ReferencePlaces(before.rootNodes).map(h2RefKey)
  const newKeys = h2ReferencePlaces(after.rootNodes).map(h2RefKey)
  assert.deepEqual(h2Subtract(newKeys, oldKeys), row.addedExactReferences.map(h2RefKey).sort(compareCodePoints), row.path)
  assert.deepEqual(h2Subtract(oldKeys, newKeys), row.removedExactReferences.map(h2RefKey).sort(compareCodePoints), row.path)
  return {priorRaw, before, after}
}
// Replay Q3 before the immutable Q2/Q1/H2 receipts.
const q3PlaceReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-q3-child-structures-2026-12-04/reference-place-successor.actual.json'
const q3PlaceReceipt = readJson<HessenRelocationReceipt>(q3PlaceReceiptPath)
assert.equal(q3PlaceReceipt.predecessorPath, q2PlaceReceiptPath)
assert.equal(q3PlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, q2PlaceReceiptPath), 'utf8')))
assert.deepEqual(q3PlaceReceipt.views.map(row => row.path).sort(compareCodePoints), q1ExpectedPaths)
// Replay Q4 before the immutable Q3/Q2/Q1/H2 receipts.
const q4PlaceReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-q4-child-structures-2026-12-04/reference-place-successor.actual.json'
const q4PlaceReceipt = readJson<HessenRelocationReceipt>(q4PlaceReceiptPath)
assert.equal(q4PlaceReceipt.predecessorPath, q3PlaceReceiptPath)
assert.equal(q4PlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, q3PlaceReceiptPath), 'utf8')))
assert.deepEqual(q4PlaceReceipt.views.map(row => row.path).sort(compareCodePoints), q1ExpectedPaths)
// Replay the E.5 to E.7 cut (package PE) before Q4.
const pePlaceReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-e5-e7-child-structures-2026-12-05/reference-place-successor.actual.json'
const pePlaceReceipt = readJson<HessenRelocationReceipt>(pePlaceReceiptPath)
assert.equal(pePlaceReceipt.predecessorPath, q4PlaceReceiptPath)
assert.equal(pePlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, q4PlaceReceiptPath), 'utf8')))
assert.deepEqual(pePlaceReceipt.views.map(row => row.path).sort(compareCodePoints), q1ExpectedPaths)
// Replay the lower-stage cut of 7.1, 7.4 and 8.2 (package PS) before PE. It changes the four cross-stage views and
// the lower-stage G9 view; that view was last changed before the Hessian pilot P1 bound its bytes.
const psPlaceReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-seki-child-structures-2026-12-05/reference-place-successor.actual.json'
const psPlaceReceipt = readJson<HessenRelocationReceipt>(psPlaceReceiptPath)
assert.equal(psPlaceReceipt.predecessorPath, pePlaceReceiptPath)
assert.equal(psPlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, pePlaceReceiptPath), 'utf8')))
const heSekiG9Path = `${COMPOSITION_VIEW_DIRECTORY}/de-he-seki-g9.view.json`
const psExpectedPaths = [...q1ExpectedPaths.filter(path => /de-he-(?:gk|lk)(?:-g9)?\.view\.json$/u.test(path)), heSekiG9Path]
  .sort(compareCodePoints)
assert.equal(psExpectedPaths.length, 5)
assert.deepEqual(psPlaceReceipt.views.map(row => row.path).sort(compareCodePoints), psExpectedPaths)
// Replay the course-boundary package KK, case 4 (7 December 2026), before PS. It changes only the `requires` of the
// star goal 6f896466; the generators then rewrite 15 views (learning places and preparation order) and keep every raw role.
const kkPlaceReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-course-boundary-core-2026-12-06/reference-place-successor.actual.json'
const kkPlaceReceipt = readJson<HessenRelocationReceipt>(kkPlaceReceiptPath)
assert.equal(kkPlaceReceipt.predecessorPath, psPlaceReceiptPath)
assert.equal(kkPlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, psPlaceReceiptPath), 'utf8')))
const kkChangedViewNames = new Set(['de-bw-sekii-lk', 'de-de-gym-sekii-physics-gk', 'de-de-gym-sekii-physics-lk',
  'de-he-gk-g8', 'de-he-gk-g9', 'de-he-gk', 'de-he-sekii-gk', 'de-he-sekii-lk', 'de-nw-sekii-gk', 'de-st-gk', 'de-st-lk',
  'de-st-sekii-gk', 'de-st-sekii-lk', 'de-th-sekii-gk', 'de-th-sekii-lk'])
const kkExpectedPaths = allPhysicsViewPaths.filter(path => kkChangedViewNames.has(path.split('/').at(-1)!.replace(/\.view\.json$/u, '')))
assert.equal(kkExpectedPaths.length, 15)
assert.deepEqual(kkPlaceReceipt.views.map(row => row.path).sort(compareCodePoints), kkExpectedPaths)
const kkPreviousSha = (path: string) => psPlaceReceipt.views.find(item => item.path === path)?.currentSha256
  ?? pePlaceReceipt.views.find(item => item.path === path)?.currentSha256
  ?? h2PlaceReceipt.views.find(item => item.path === path)?.currentSha256
  ?? h1OrPilotSha.get(path)
// Replay the course-boundary case 6 (7 December 2026) before KK. It removes the three Leistungskurs prerequisites of
// the AC circuit goal ef0f2391; the generators then rewrite 63 views (learning places and preparation order) and keep
// every raw role.
const k6PlaceReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-course-boundary-case-6-2026-12-07/reference-place-successor.actual.json'
const k6PlaceReceipt = readJson<HessenRelocationReceipt>(k6PlaceReceiptPath)
assert.equal(k6PlaceReceipt.predecessorPath, kkPlaceReceiptPath)
assert.equal(k6PlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, kkPlaceReceiptPath), 'utf8')))
const k6UnchangedViewNames = new Set(['de-bw-gk', 'de-bw-lk', 'de-bw-seki', 'de-bw-sekii-gk', 'de-bw-sekii-lk',
  'de-by-gk', 'de-by-seki', 'de-by-sekii-gk', 'de-de-gym-physics-lk', 'de-de-gym-seki-physics',
  'de-de-gym-sekii-physics-lk', 'de-he-lk', 'de-he-lk-g8', 'de-he-lk-g9', 'de-he-seki-g8', 'de-he-seki-g9',
  'de-he-sekii-lk', 'de-hh-lk', 'de-hh-sekii-lk', 'de-ni-lk', 'de-ni-sekii-lk', 'de-nw-lk', 'de-nw-sekii-lk',
  'de-sl-lk', 'de-sl-sekii-lk', 'de-th-lk', 'de-th-sekii-lk'])
const k6ExpectedPaths = allPhysicsViewPaths.filter(path => !k6UnchangedViewNames.has(path.split('/').at(-1)!.replace(/\.view\.json$/u, '')))
assert.equal(k6ExpectedPaths.length, 63)
assert.deepEqual(k6PlaceReceipt.views.map(row => row.path).sort(compareCodePoints), k6ExpectedPaths)
// Replay package "Diodenaufgaben" (6 December 2026, corrected the same day, re-chained on case 6 on 8 December 2026)
// before case 6. It moves the two semiconductor tasks into "Dioden" and gives each of the two preparations they examine
// one place, its learning place in the semiconductor section, in the eight Hessian views with the upper stage: case 6
// changed four of them last, KK the upper-stage Leistungskurs view, PS or PE the other three.
const diodeTaskPlaceReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-diode-tasks-2026-12-06/reference-place-successor.actual.json'
const diodeTaskPlaceReceipt = readJson<HessenRelocationReceipt>(diodeTaskPlaceReceiptPath)
assert.equal(diodeTaskPlaceReceipt.predecessorPath, k6PlaceReceiptPath)
assert.equal(diodeTaskPlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, k6PlaceReceiptPath), 'utf8')))
assert.deepEqual(diodeTaskPlaceReceipt.views.map(row => row.path).sort(compareCodePoints), q1ExpectedPaths)
// Replay the task-edge correction of #428 (8 December 2026) before the diode package. 18 task edges that no subtask
// examines leave nine Hessian Physics tasks; the Laender generator then rewrites 22 views (learning places and
// preparation order) and keeps every raw role. The Hessian views keep their bytes.
const k428PlaceReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-task-edges-428-2026-12-08/reference-place-successor.actual.json'
const k428PlaceReceipt = readJson<HessenRelocationReceipt>(k428PlaceReceiptPath)
assert.equal(k428PlaceReceipt.predecessorPath, diodeTaskPlaceReceiptPath)
assert.equal(k428PlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, diodeTaskPlaceReceiptPath), 'utf8')))
const k428ChangedViewNames = new Set(['de-hb-gk', 'de-hb-sekii-gk', 'de-mv-gk', 'de-mv-sekii-gk', 'de-ni-gk', 'de-ni-sekii-gk',
  'de-nw-gk', 'de-nw-sekii-gk', 'de-rp-gk', 'de-rp-lk', 'de-rp-seki', 'de-rp-sekii-gk',
  'de-rp-sekii-lk', 'de-sh-gk', 'de-sh-sekii-gk', 'de-sl-gk', 'de-sl-lk', 'de-sl-seki',
  'de-sl-sekii-gk', 'de-sl-sekii-lk', 'de-sn-gk', 'de-sn-sekii-gk'])
const k428ExpectedPaths = allPhysicsViewPaths.filter(path => k428ChangedViewNames.has(path.split('/').at(-1)!.replace(/\.view\.json$/u, '')))
assert.equal(k428ExpectedPaths.length, 22)
assert.deepEqual(k428PlaceReceipt.views.map(row => row.path).sort(compareCodePoints), k428ExpectedPaths)
const k428PriorRawByPath = new Map<string, string>()
// Replay the course-boundary package KK3 (a) (9 December 2026) before #428 and the diode package. 2c6af966, 4245c54f
// and e296aba6 require the double slit 6270e558 instead of the Leistungskurs goal c71315c1, and the own Leistungskurs
// task 28c24066 examines c71315c1. Both generators rewrite 56 views (learning places and preparation order); the 36
// Leistungskurs views in which c71315c1 is a target gain the task as a target (`admittedTargetGoalIds`), every other raw
// role stays. Four of them are Hessian Leistungskurs views the diode package changed before.
const kk3aPlaceReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-course-boundary-kk3a-2026-12-09/reference-place-successor.actual.json'
const kk3aPlaceReceipt = readJson<HessenRelocationReceipt>(kk3aPlaceReceiptPath)
assert.equal(kk3aPlaceReceipt.predecessorPath, k428PlaceReceiptPath)
assert.equal(kk3aPlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, k428PlaceReceiptPath), 'utf8')))
const kk3aChangedViewNames = new Set(['de-bb-gk', 'de-bb-lk', 'de-bb-sekii-gk', 'de-bb-sekii-lk', 'de-be-gk',
  'de-be-lk', 'de-be-sekii-gk', 'de-be-sekii-lk', 'de-bw-gk', 'de-bw-lk', 'de-bw-seki', 'de-bw-sekii-gk',
  'de-bw-sekii-lk', 'de-by-lk', 'de-by-sekii-lk', 'de-de-gym-physics-lk', 'de-de-gym-sekii-physics-lk', 'de-hb-lk',
  'de-hb-sekii-lk', 'de-he-lk', 'de-he-lk-g8', 'de-he-lk-g9', 'de-he-sekii-lk', 'de-hh-lk', 'de-hh-sekii-lk',
  'de-mv-gk', 'de-mv-lk', 'de-mv-sekii-gk', 'de-mv-sekii-lk', 'de-ni-lk', 'de-ni-sekii-lk', 'de-nw-gk', 'de-nw-lk',
  'de-nw-sekii-gk', 'de-nw-sekii-lk', 'de-rp-gk', 'de-rp-lk', 'de-rp-sekii-gk', 'de-rp-sekii-lk', 'de-sh-gk',
  'de-sh-lk', 'de-sh-sekii-gk', 'de-sh-sekii-lk', 'de-sl-gk', 'de-sl-lk', 'de-sl-seki', 'de-sl-sekii-gk',
  'de-sl-sekii-lk', 'de-sn-lk', 'de-sn-sekii-lk', 'de-st-lk', 'de-st-sekii-lk', 'de-th-gk', 'de-th-lk',
  'de-th-sekii-gk', 'de-th-sekii-lk'])
const kk3aExpectedPaths = allPhysicsViewPaths.filter(path => kk3aChangedViewNames.has(path.split('/').at(-1)!.replace(/\.view\.json$/u, '')))
assert.equal(kk3aExpectedPaths.length, 56)
assert.deepEqual(kk3aPlaceReceipt.views.map(row => row.path).sort(compareCodePoints), kk3aExpectedPaths)
const case7PlaceReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-course-boundary-case-7-2026-12-10/reference-place-successor.actual.json'
const case7PlaceReceipt = readJson<HessenRelocationReceipt>(case7PlaceReceiptPath)
assert.equal(case7PlaceReceipt.predecessorPath, kk3aPlaceReceiptPath)
assert.equal(case7PlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, kk3aPlaceReceiptPath), 'utf8')))
const expectedCase7Views = new Set([
  ...'bb be hb hh mv ni nw rp sh sl st th'.split(' ').flatMap(land => [`de-${land}-gk`, `de-${land}-sekii-gk`]),
  ...'hh mv sh'.split(' ').flatMap(land => [`de-${land}-lk`, `de-${land}-sekii-lk`]),
])
assert.deepEqual(case7PlaceReceipt.views.map(row => row.path).sort(compareCodePoints),
  allPhysicsViewPaths.filter(path => expectedCase7Views.has(path.split('/').at(-1)!.replace(/\.view\.json$/u, ''))))
const bellReviewPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-quantenlokalitaet-k428b-2026-12-10'
const bellPlaceReceipt = readJson<HessenRelocationReceipt>(`${bellReviewPath}/reference-place-successor.actual.json`)
assert.equal(bellPlaceReceipt.predecessorPath, case7PlaceReceiptPath)
assert.equal(bellPlaceReceipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, case7PlaceReceiptPath), 'utf8')))
const bellRuntime = readJson<{views: Array<{filename: string; viewSha256: string; jointAssessment: boolean; mvGoalTaskAndDeck: boolean}>}>(
  `${bellReviewPath}/kursangebot-und-bestand.actual.json`)
assert.deepEqual(bellRuntime.views.map(row => row.filename).sort(compareCodePoints),
  allPhysicsViewPaths.map(path => path.split('/').at(-1)!).sort(compareCodePoints))
const bellRuntimeByFile = new Map(bellRuntime.views.map(row => [row.filename, row]))
// C2 moved the SI target before the balance. C14 moved current before force in six other views.
// Both receipts undo placements only. Bell still binds all 90 files, including the Sek I excerpts.
const c2ReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-physics-v1/c2/reference-place-successor.actual.json'
const c2Receipt = readJson<HessenRelocationReceipt>(c2ReceiptPath)
assert.equal(c2Receipt.predecessorPath, `${bellReviewPath}/reference-place-successor.actual.json`)
assert.equal(c2Receipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, c2Receipt.predecessorPath), 'utf8')))
const c2Paths = allPhysicsViewPaths.filter(path => /\/de-(mv|st)-(gk|lk|seki)\.view\.json$/u.test(path))
assert.equal(c2Paths.length, 6)
assert.deepEqual(c2Receipt.views.map(row => row.path).sort(compareCodePoints), c2Paths)
const c14ReceiptPath = 'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-current-force-v1/c14/reference-place-successor.actual.json'
const c14Receipt = readJson<HessenRelocationReceipt>(c14ReceiptPath)
assert.equal(c14Receipt.predecessorPath, c2ReceiptPath)
assert.equal(c14Receipt.predecessorSha256, sha256(readFileSync(resolve(repoRoot, c2ReceiptPath), 'utf8')))
const c14Paths = allPhysicsViewPaths.filter(path => /\/de-(de-gym-sekii-physics|sn|sn-sekii)-(gk|lk)\.view\.json$/u.test(path))
assert.equal(c14Paths.length, 6)
assert.deepEqual(c14Receipt.views.map(row => row.path).sort(compareCodePoints), c14Paths)
// Only Saxony crosses a topic boundary. The Sek II excerpts carry the acquisition place
// of the preparation with the current target. All other changes stay inside one topic.
function currentReferences(path: string, topic: string): H2Ref[] {
  const sn = /\/de-sn(-sekii)?-(gk|lk)\.view\.json$/u.exec(path)
  if (!sn) return []
  const place = ['physics-root', `physics-sekii-${sn[2]}`, 'physics-sn-unit-q11', `physics-sn-q11-topic-${topic}`]
  const refs: H2Ref[] = []
  if (sn[1]) refs.push({path: place, reference: {kind: 'goalEntry', projectionRole: 'prerequisiteOnly',
    acquisitionPlacement: true, goalId: 'dc7dd287-6eac-574d-818d-65cfb23a2d94'}})
  refs.push({path: place, reference: {kind: 'canonicalSubtree', projectionRole: 'target',
    goalId: 'bbee4c52-4e95-5529-990f-706aa99316a3'}})
  return refs
}
// Reverse the cart in both stages before replaying ST, the earlier placements and S1.06.
// The same byte-level checks protect the single-slit, C14, C2 and Bell predecessors.
const motionBindings = readJson<{ viewBindings: EvidenceFile[] }>(
  readJson<{ k4CurrentOffer: string }>('scripts/config/physics-arrow-current-receipts.json').k4CurrentOffer).viewBindings
assert.deepEqual(motionBindings.map(row => row.path).sort(compareCodePoints), allPhysicsViewPaths)
const beforeClosingPath = 'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261216-acceleration-v1/k4-current-offer.successor.actual.json'
assert.equal(w1Digest(readFileSync(resolve(repoRoot, beforeClosingPath))),
  '4b4d0b398742b81ac204a0ad79b0288b31560397ce69aaa47997eaec09aa7079')
const beforeClosing = new Map(readJson<{ viewBindings: EvidenceFile[] }>(beforeClosingPath).viewBindings
  .map(row => [row.path, row.sha256]))
assert.equal(beforeClosing.size, allPhysicsViewPaths.length)
let closingOffers = 0
let parentClosings = 0
for (const row of motionBindings) {
  const raw = readFileSync(resolve(repoRoot, row.path), 'utf8')
  assert.equal(sha256(raw), row.sha256, row.path)
  const authored = JSON.parse(raw) as CompositionView
  const { targetGoalIds, prerequisiteOnlyGoalIds } = collectCompositionProjectionRoleGoalIds(
    authored.rootNodes, physicsAndMathGoalById)
  const offered = motionSkillIds.every(id => targetGoalIds.has(id))
  // Without a Land the four blocks close with tasks of their own, so the individual tasks are offered in the Länder only.
  const national = isNationalCourseView(authored)
  assert.equal(individualMotionTaskIds.every(id => targetGoalIds.has(id)), offered && !national, row.path)
  if (national) assert(!individualMotionTaskIds.some(id => targetGoalIds.has(id)), row.path)
  assert.equal(targetGoalIds.has(motionClosingId), offered, row.path)
  assert(!prerequisiteOnlyGoalIds.has(motionClosingId), row.path)
  // Keep the offer checks on the live course. Reverse the circuit changes before the camera entry.
  const cameraBytes = physicsViewBeforeCircuits(repoRoot, raw)
  if (offered) {
    // Removing only the new entry must reproduce the exact earlier course.
    closingOffers++
    const undoClosing = (nodes: CompositionViewNode[], parent?: string) => {
      nodes.forEach((node, i) => {
        if (node.kind === 'structure') undoClosing(node.children, node.id)
        if (node.kind !== 'goalEntry' || node.goalId !== motionClosingId) return
        assert.deepEqual(node, { kind: 'goalEntry', goalId: motionClosingId }, row.path)
        const single = { kind: 'goalEntry', goalId: individualMotionTaskIds[3] }
        const previous = nodes[i - 1]
        if (parent === 'physics-motion-and-acceleration') {
          parentClosings++
          assert(previous.kind === 'structure' && previous.id === 'physics-motion-speed', row.path)
          assert.deepEqual(previous.children.at(-1), single, row.path)
        } else {
          assert.equal(parent, 'physics-e-phase', row.path)
          assert.deepEqual(previous, single, row.path)
        }
        nodes.splice(i, 1)
      })
    }
    const cameraView = JSON.parse(cameraBytes) as { rootNodes: CompositionViewNode[] }
    undoClosing(cameraView.rootNodes)
    assert.equal(sha256(JSON.stringify(cameraView, null, 2) + '\n'), beforeClosing.get(row.path), row.path)
  } else {
    assert.equal(sha256(cameraBytes), beforeClosing.get(row.path), row.path)
  }
}
assert.equal(closingOffers, 32)
assert.equal(parentClosings, 24)
const beforeMotion = JSON.parse(execFileSync('python3', ['-B', '-c', `
from generate_hessen_physics_stage_views import DIRECTORY, ROOT
from test_generate_laender_physics_stage_views import preceding_circuit_bytes, acceleration_prior_bytes, upper_cart_prior_bytes, st_prior_bytes, early_prior_bytes, motion_prior_bytes
import json
changed, upper, st, early, motion = {}, set(), set(), set(), set()
additional = {}
for path in sorted(DIRECTORY.glob('*.view.json')):
    name = path.relative_to(ROOT).as_posix()
    at_st = upper_cart_prior_bytes(name)
    # Replay the exact 90 pre-acceleration view digests before counting the cart delta.
    if acceleration_prior_bytes(name) != at_st:
        upper.add(path.name)
    current = st_prior_bytes(name)
    if at_st != current:
        st.add(path.name)
    previous = early_prior_bytes(name)
    prior = motion_prior_bytes(name)
    if current != previous:
        early.add(path.name)
    if previous != prior:
        motion.add(path.name)
    if current != prior or path.name == 'de-de-gym-seki-physics.view.json':
        changed[name] = prior.decode('utf-8')
    elif preceding_circuit_bytes(name) != prior:
        # Acceleration also changed views that retained the old cart placements.
        additional[name] = prior.decode('utf-8')
# Keep every predecessor pinned, including the national chapter now shown in E.
excerpts = {f'de-{state}-sekii-{level}.view.json' for state in
            ('bb', 'st', 'hb', 'ni', 'nw', 'mv', 'sh', 'sl', 'sn', 'th', 'hh', 'rp') for level in ('gk', 'lk')}
full = {f'de-{state}-{level}.view.json' for state in
        ('bb', 'hb', 'ni', 'nw', 'mv', 'sh', 'th', 'hh', 'rp') for level in ('gk', 'lk')}
national = {f'de-de-gym-{stage}physics-{level}.view.json' for stage in ('', 'sekii-') for level in ('gk', 'lk')}
# The lower-only view changes just the measurement placement, with no upper cart tasks.
upper.remove('de-de-gym-seki-physics.view.json')
second_visit = {f'de-{land}-{level}.view.json' for land in ('sn', 'sl', 'st') for level in ('gk', 'lk')}
transfer = {f'de-{state}-{level}.view.json' for state in ('by', 'bw') for level in ('gk', 'lk', 'seki')}
transfer |= {f'de-be-{stage}{level}.view.json' for stage in ('', 'sekii-') for level in ('gk', 'lk')}
assert upper == excerpts | full | national | second_visit | transfer
# BY retains its earlier preparation section inside the speed unit.
shared_history = second_visit | {'de-by-seki.view.json'}
assert upper <= motion and upper & (st | early) == shared_history
assert upper & early & transfer == {'de-by-seki.view.json'}
assert (upper - shared_history).isdisjoint(st | early)
assert st == {'de-st-seki.view.json', 'de-st-gk.view.json', 'de-st-lk.view.json'}
assert st <= motion and st.isdisjoint(early)
assert len(early) == 8 and len(motion) == 72
assert early - motion == {'de-rp-seki.view.json', 'de-sl-seki.view.json'}
assert len(changed) == 74 + 1 and len(additional) == 13
print(json.dumps({**changed, **additional}, ensure_ascii=False))
`], { cwd: resolve(repoRoot, 'scripts'), encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })) as Record<string, string>
assert.equal(Object.keys(beforeMotion).length, 74 + 1 + 13)
const rawAtSlit = (path: string) => beforeMotion[path] ?? physicsViewBeforeCircuits(repoRoot, readFileSync(resolve(repoRoot, path), 'utf8'))
// Single slit (#232). Undo placement changes before reading the exact C14, C2 and Bell bytes.
const slitPlaces = readJson<HessenRelocationReceipt>(
  'curricula/DE/Gymnasium/quality/learning-units/math-physics-single-slit-232-20261212-v1/reference-place-successor.actual.json')
assert.equal(slitPlaces.predecessorPath, c14ReceiptPath)
assert.equal(slitPlaces.predecessorSha256, sha256(readFileSync(resolve(repoRoot, c14ReceiptPath), 'utf8')))
const slitPaths = allPhysicsViewPaths.filter(path => !/-seki[.-]|[/]de-bw-(sekii-)?gk[.]view[.]json$/u.test(path))
// These lower-stage excerpts retain their own learning path. Only root lookups change.
slitPaths.push(...allPhysicsViewPaths.filter(path => /[/]de-(?:bb|be|by|hh|rp|sn|th)-seki[.]view[.]json$/u.test(path)))
slitPaths.sort(compareCodePoints)
assert.equal(slitPaths.length, 77)
assert.deepEqual(slitPlaces.views.map(row => row.path).sort(compareCodePoints), slitPaths)
const atC14 = new Map([...c14Receipt.views, ...c2Receipt.views].map(row => [row.path, row.currentSha256]))
const beforeSlit = new Map<string, string>()
for (const row of slitPlaces.views) {
  const priorSha = atC14.get(row.path) ?? bellRuntimeByFile.get(row.path.split('/').at(-1)!)!.viewSha256
  const {priorRaw, before, after} = replayHessenRelocation(row, rawAtSlit(row.path), priorSha)
  assert.deepEqual(row.admittedTargetGoalIds, [], row.path)
  assert.deepEqual(collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById),
    collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById), row.path)
  if (row.path.endsWith('-seki.view.json')) {
    assert.deepEqual(row.addedExactReferences, [], row.path)
    const by = row.path.endsWith('/de-by-seki.view.json')
    assert.deepEqual(row.removedExactReferences.map(r => String(r.reference.goalId).slice(0, 8)).sort(),
      by ? ['19f170e4', '571793bd', '94b48b93', 'c63bbffd'] : [], row.path)
    for (const removed of row.removedExactReferences) {
      assert.deepEqual(removed.path, ['physics-root'])
      assert.equal(removed.reference.projectionRole, 'prerequisiteOnly')
      assert.equal(h2ReferencePlaces(after.rootNodes).filter(ref => h2RefKey(ref) === h2RefKey(removed)).length, 1)
    }
  }
  beforeSlit.set(row.path, priorRaw)
}
const rawAtC14 = (path: string) => beforeSlit.get(path) ?? rawAtSlit(path)
const beforeC2 = new Map<string, string>()
for (const row of [...c14Receipt.views, ...c2Receipt.views]) {
  assert.ok(!beforeC2.has(row.path), row.path)
  const priorSha = bellRuntimeByFile.get(row.path.split('/').at(-1)!)!.viewSha256
  const {priorRaw, before, after} = replayHessenRelocation(row, rawAtC14(row.path), priorSha)
  assert.deepEqual(row.addedExactReferences, currentReferences(row.path, 'ab144bb3aa87'), row.path)
  assert.deepEqual(row.removedExactReferences, currentReferences(row.path, 'c4407de522ff'), row.path)
  assert.deepEqual(collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById),
    collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById), row.path)
  beforeC2.set(row.path, priorRaw)
}
const rawAtBell = (path: string) => beforeC2.get(path) ?? rawAtC14(path)
for (const path of allPhysicsViewPaths) {
  assert.equal(sha256(rawAtBell(path)), bellRuntimeByFile.get(path.split('/').at(-1)!)!.viewSha256, path)
}
const bellPriorRawByPath = new Map<string, string>()
const jointTaskId = '528c6dca-bf5f-51c5-990e-ed3cd2c7d446'
for (const row of bellPlaceReceipt.views) {
  const priorSha = [case7PlaceReceipt, kk3aPlaceReceipt, k428PlaceReceipt, diodeTaskPlaceReceipt, k6PlaceReceipt, kkPlaceReceipt]
    .map(receipt => receipt.views.find(item => item.path === row.path)?.currentSha256).find(Boolean) ?? kkPreviousSha(row.path)
  const {priorRaw, before, after} = replayHessenRelocation(row, rawAtBell(row.path), priorSha)
  const rolesBefore = collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById)
  const rolesAfter = collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById)
  const runtime = bellRuntimeByFile.get(row.path.split('/').at(-1)!)!
  const mvTask = '82f9324b-dc65-5623-b7e7-828a1f91d4bc'
  const mvGoal = 'dd725435-fcd1-5649-b1b2-ab93f23e032f'
  const mvDeck = '39eb74b9-41fa-5980-87d9-aaf819d9fc8b'
  const rawHessianTask = after.scope.jurisdiction === 'DE-HE' && after.scope.stage === 'SekII'
  assert.equal(rolesAfter.targetGoalIds.has(jointTaskId), runtime.jointAssessment, row.path)
  assert.equal(rolesAfter.targetGoalIds.has(mvTask), runtime.mvGoalTaskAndDeck || rawHessianTask, row.path)
  for (const id of [mvGoal, mvDeck]) assert.equal(rolesAfter.targetGoalIds.has(id), runtime.mvGoalTaskAndDeck, row.path)
  for (const id of row.admittedTargetGoalIds ?? []) {
    assert([jointTaskId, mvTask, mvGoal, mvDeck].includes(id), id)
    assert(!rolesBefore.targetGoalIds.has(id) && rolesAfter.targetGoalIds.delete(id), `${row.path}: ${id}`)
  }
  assert.deepEqual(rolesAfter, rolesBefore, row.path)
  bellPriorRawByPath.set(row.path, priorRaw)
}
assert.equal(bellPriorRawByPath.size, 62)
const bellPriorOrCurrentRaw = (path: string) => bellPriorRawByPath.get(path) ?? rawAtBell(path)
const case7PriorRawByPath = new Map<string, string>()
for (const row of case7PlaceReceipt.views) {
  const priorSha = [kk3aPlaceReceipt, k428PlaceReceipt, diodeTaskPlaceReceipt, k6PlaceReceipt, kkPlaceReceipt]
    .map(receipt => receipt.views.find(item => item.path === row.path)?.currentSha256).find(Boolean) ?? kkPreviousSha(row.path)
  const {priorRaw, before, after} = replayHessenRelocation(row, bellPriorOrCurrentRaw(row.path), priorSha)
  assert.deepEqual(collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById),
    collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById), row.path)
  case7PriorRawByPath.set(row.path, priorRaw)
}
const case7PriorOrCurrentRaw = (path: string) => case7PriorRawByPath.get(path) ?? bellPriorOrCurrentRaw(path)
const kk3aPriorRawByPath = new Map<string, string>()
const KK3A_ADMITTED_TASK_ID = '28c24066-77e9-5e41-8aee-5b6d4b67cb05'
for (const row of kk3aPlaceReceipt.views as Array<HessenRelocationReceipt['views'][number] & {admittedTargetGoalIds?: string[]}>) {
  const {priorRaw, before, after} = replayHessenRelocation(row, case7PriorOrCurrentRaw(row.path),
    k428PlaceReceipt.views.find(item => item.path === row.path)?.currentSha256
      ?? diodeTaskPlaceReceipt.views.find(item => item.path === row.path)?.currentSha256
      ?? k6PlaceReceipt.views.find(item => item.path === row.path)?.currentSha256
      ?? kkPlaceReceipt.views.find(item => item.path === row.path)?.currentSha256 ?? kkPreviousSha(row.path))
  const admitted = row.admittedTargetGoalIds ?? []
  assert(admitted.every(id => id === KK3A_ADMITTED_TASK_ID), row.path)
  const rolesBefore = collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById)
  const rolesAfter = collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById)
  assert(admitted.every(id => !rolesBefore.targetGoalIds.has(id) && rolesAfter.targetGoalIds.has(id)), row.path)
  assert.deepEqual({targetGoalIds: new Set([...rolesAfter.targetGoalIds].filter(id => !admitted.includes(id))),
    prerequisiteOnlyGoalIds: rolesAfter.prerequisiteOnlyGoalIds}, rolesBefore, row.path)
  kk3aPriorRawByPath.set(row.path, priorRaw)
}
assert.equal(kk3aPlaceReceipt.views.filter(row => (row as {admittedTargetGoalIds?: string[]}).admittedTargetGoalIds?.length).length, 36)
assert.equal(kk3aPlaceReceipt.views.filter(row => diodeTaskPlaceReceipt.views.some(item => item.path === row.path)).length, 4)
const kk3aPriorOrCurrentRaw = (path: string) => kk3aPriorRawByPath.get(path) ?? case7PriorOrCurrentRaw(path)
for (const row of k428PlaceReceipt.views) {
  const {priorRaw, before, after} = replayHessenRelocation(row, kk3aPriorOrCurrentRaw(row.path),
    k6PlaceReceipt.views.find(item => item.path === row.path)?.currentSha256
      ?? kkPlaceReceipt.views.find(item => item.path === row.path)?.currentSha256 ?? kkPreviousSha(row.path))
  assert.deepEqual(collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById),
    collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById), row.path)
  k428PriorRawByPath.set(row.path, priorRaw)
}
assert(!k428PlaceReceipt.views.some(row => diodeTaskPlaceReceipt.views.some(item => item.path === row.path)))
// The diode package replays its eight views from the bytes KK3 (a) and #428 left.
const diodeTaskPriorRawByPath = new Map<string, string>()
for (const row of diodeTaskPlaceReceipt.views) {
  const {priorRaw, before, after} = replayHessenRelocation(row, k428PriorRawByPath.get(row.path) ?? kk3aPriorOrCurrentRaw(row.path),
    k6PlaceReceipt.views.find(item => item.path === row.path)?.currentSha256
      ?? kkPlaceReceipt.views.find(item => item.path === row.path)?.currentSha256 ?? kkPreviousSha(row.path))
  assert.deepEqual(collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById),
    collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById), row.path)
  diodeTaskPriorRawByPath.set(row.path, priorRaw)
}
assert.equal(diodeTaskPlaceReceipt.views.filter(row => k6ExpectedPaths.includes(row.path)).length, 4)
const diodeTaskPriorOrCurrentRaw = (path: string) => diodeTaskPriorRawByPath.get(path) ?? k428PriorRawByPath.get(path)
  ?? kk3aPriorOrCurrentRaw(path)
const k6PriorRawByPath = new Map<string, string>()
for (const row of k6PlaceReceipt.views) {
  const {priorRaw, before, after} = replayHessenRelocation(row, diodeTaskPriorOrCurrentRaw(row.path),
    kkPlaceReceipt.views.find(item => item.path === row.path)?.currentSha256 ?? kkPreviousSha(row.path))
  assert.deepEqual(collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById),
    collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById), row.path)
  k6PriorRawByPath.set(row.path, priorRaw)
}
const k6PriorOrCurrentRaw = (path: string) => k6PriorRawByPath.get(path) ?? diodeTaskPriorOrCurrentRaw(path)
const kkPriorRawByPath = new Map<string, string>()
for (const row of kkPlaceReceipt.views) {
  const {priorRaw, before, after} = replayHessenRelocation(row, k6PriorOrCurrentRaw(row.path),
    kkPreviousSha(row.path))
  assert.deepEqual(collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById),
    collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById), row.path)
  kkPriorRawByPath.set(row.path, priorRaw)
}
const kkPriorOrCurrentRaw = (path: string) => kkPriorRawByPath.get(path) ?? k6PriorOrCurrentRaw(path)
const psPriorRawByPath = new Map<string, string>()
for (const row of psPlaceReceipt.views) {
  const {priorRaw, before, after} = replayHessenRelocation(row, kkPriorOrCurrentRaw(row.path),
    row.path === heSekiG9Path ? h1OrPilotSha.get(row.path)
      : pePlaceReceipt.views.find(item => item.path === row.path)?.currentSha256)
  assert.deepEqual(collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById),
    collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById), row.path)
  psPriorRawByPath.set(row.path, priorRaw)
}
assert(!pePlaceReceipt.views.some(row => row.path === heSekiG9Path))
const pePriorRawByPath = new Map<string, string>()
for (const row of pePlaceReceipt.views) {
  const {priorRaw, before, after} = replayHessenRelocation(row, psPriorRawByPath.get(row.path) ?? kkPriorOrCurrentRaw(row.path),
    q4PlaceReceipt.views.find(item => item.path === row.path)?.currentSha256)
  assert.deepEqual(collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById),
    collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById), row.path)
  pePriorRawByPath.set(row.path, priorRaw)
}
const q4PriorRawByPath = new Map<string, string>()
for (const row of q4PlaceReceipt.views) {
  const {priorRaw, before, after} = replayHessenRelocation(row, pePriorRawByPath.get(row.path)!,
    q3PlaceReceipt.views.find(item => item.path === row.path)?.currentSha256)
  assert.deepEqual(collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById),
    collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById), row.path)
  q4PriorRawByPath.set(row.path, priorRaw)
}
const q3PriorRawByPath = new Map<string, string>()
for (const row of q3PlaceReceipt.views) {
  const {priorRaw, before, after} = replayHessenRelocation(row, q4PriorRawByPath.get(row.path)!,
    q2PlaceReceipt.views.find(item => item.path === row.path)?.currentSha256)
  assert.deepEqual(collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById),
    collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById), row.path)
  q3PriorRawByPath.set(row.path, priorRaw)
}
const q2PriorRawByPath = new Map<string, string>()
for (const row of q2PlaceReceipt.views) {
  const {priorRaw, before, after} = replayHessenRelocation(row, q3PriorRawByPath.get(row.path)!,
    q1PlaceReceipt.views.find(item => item.path === row.path)?.currentSha256)
  assert.deepEqual(collectCompositionProjectionRoleGoalIds(before.rootNodes, rawStagePreparationById),
    collectCompositionProjectionRoleGoalIds(after.rootNodes, rawStagePreparationById), row.path)
  q2PriorRawByPath.set(row.path, priorRaw)
}
const q1PriorRawByPath = new Map<string, string>()
// Opening a canonical grouping removes only its raw non-atomic target ID,
// not the targets it contains. Preserve that exact historical delta for W1.
const q1OpenedTargetGroupIds = [
  '43eb9b9e-cfdf-5cf1-88db-87391c7ba595', // Ladungen in Feldern
  '47f76c5c-05d1-59eb-876d-cafb98a66c5b', // Bewegung geladener Teilchen im elektrischen Feld
  '6a955b34-1b90-5193-8f7e-ebb777f7b7bd', // Mikroskopische und makroskopische Wirkung magnetischer Felder
  '7df599e8-21ac-5be4-89f9-9b2a6f2e4465', // Grundlagen des elektrischen Feldes
  '8fca14c7-3251-5526-adde-2567ea6816b2', // Kondensator (already opened in upper-only GK)
  'c0634f78-efb9-51cb-ad4f-0e0e4d18bad0', // Technische Anwendungen magnetischer Felder
  'ed6cfd98-38fa-59c3-af0d-0f9f61d52d25', // Grundlagen und Entstehung des Magnetfeldes
]
// Q1 opened the capacitor subtree before it gained its four circuit entries.
// Resolve both sides of Q1 and its H2 predecessor with the same earlier containment.
const pathAGoals = new Map(rawStagePreparationById)
for (const id of COURSE_ASSESSMENT_IDS) pathAGoals.delete(id)
for (const goal of physicsHistory.prior.goals) pathAGoals.set(goal.id, goal)
const q1AndH2Goals = physicsContainmentBeforeCircuits(repoRoot, pathAGoals)
const q1OpenedTargetGroupsByView = new Map<string, string[]>()
for (const row of q1PlaceReceipt.views) {
  const {priorRaw, before, after} = replayHessenRelocation(row, q2PriorRawByPath.get(row.path)!,
    h2PlaceReceipt.views.find(item => item.path === row.path)?.currentSha256)
  const beforeRoles = collectCompositionProjectionRoleGoalIds(before.rootNodes, q1AndH2Goals)
  const afterRoles = collectCompositionProjectionRoleGoalIds(after.rootNodes, q1AndH2Goals)
  const opened = q1OpenedTargetGroupIds.filter(id => beforeRoles.targetGoalIds.has(id))
  assert.equal(opened.length, row.viewId === 'de-he-gym-sekii-physics-gk' ? 6 : 7, row.path)
  for (const id of opened) {
    assert((rawStagePreparationById.get(id)?.contains?.length ?? 0) > 0, `Q1 open group is atomic: ${id}`)
    assert(!afterRoles.targetGoalIds.has(id), `Q1 group not opened: ${id}`)
  }
  assert.deepEqual(afterRoles.targetGoalIds, new Set([...beforeRoles.targetGoalIds].filter(id => !opened.includes(id))), row.path)
  assert.deepEqual(afterRoles.prerequisiteOnlyGoalIds, beforeRoles.prerequisiteOnlyGoalIds, row.path)
  q1OpenedTargetGroupsByView.set(row.viewId, opened)
  q1PriorRawByPath.set(row.path, priorRaw)
}
const h2PriorRawByPath = new Map<string, string>()
let h2MarkedCount = 0
let h2UnmarkedCount = 0
for (const row of h2PlaceReceipt.views) {
  const raw = q1PriorRawByPath.get(row.path) ?? kkPriorOrCurrentRaw(row.path)
  assert.equal(sha256(raw), row.currentSha256)
  assert.equal(row.previousSha256, h1OrPilotSha.get(row.path))
  const lines = raw.match(/[^\n]*\n|[^\n]+$/gu) ?? []
  for (const hunk of [...row.reverseLineHunks].reverse()) {
    assert.deepEqual(lines.slice(hunk.newStart, hunk.newStart + hunk.newLines.length), hunk.newLines, row.path)
    lines.splice(hunk.newStart, hunk.newLines.length, ...hunk.oldLines)
  }
  const priorRaw = lines.join('')
  assert.equal(sha256(priorRaw), row.previousSha256, row.path)
  const before = JSON.parse(priorRaw) as {viewId: string; scope: unknown; rootNodes: CompositionViewNode[]}
  const after = JSON.parse(raw) as typeof before
  assert.equal(before.viewId, row.viewId)
  assert.equal(after.viewId, row.viewId)
  assert.deepEqual(before.scope, after.scope, row.path)
  assert.deepEqual(row.removedExactReferences, [])
  for (const {reference} of row.addedExactReferences) {
    const marked = reference.acquisitionPlacement === true
    assert.deepEqual(reference, {kind: 'goalEntry', goalId: h2FunctionAtomId, projectionRole: 'prerequisiteOnly',
      ...(marked ? {acquisitionPlacement: true} : {})})
    if (marked) h2MarkedCount++; else h2UnmarkedCount++
  }
  const oldRefs = h2ReferencePlaces(before.rootNodes), newRefs = h2ReferencePlaces(after.rootNodes)
  const oldKeys = oldRefs.map(h2RefKey), newKeys = newRefs.map(h2RefKey)
  assert.deepEqual(h2Subtract(newKeys, oldKeys), row.addedExactReferences.map(h2RefKey).sort(compareCodePoints), row.path)
  assert.deepEqual(h2Subtract(oldKeys, newKeys), [], row.path)
  const regular = (refs: H2Ref[]) => refs.filter(({reference}) => reference.projectionRole !== 'prerequisiteOnly').map(h2RefKey)
  assert.deepEqual(regular(oldRefs), regular(newRefs), row.path)
  assert.deepEqual(collectCompositionProjectionRoleGoalIds(before.rootNodes, q1AndH2Goals),
    collectCompositionProjectionRoleGoalIds(after.rootNodes, q1AndH2Goals), row.path)
  h2PriorRawByPath.set(row.path, priorRaw)
}
assert.equal(h2MarkedCount, 70)
assert.equal(h2UnmarkedCount, 90)
for (const row of h1RoleReceipt.views) {
  assert.equal(sha256(h2PriorRawByPath.get(row.path) ?? kkPriorOrCurrentRaw(row.path)), row.currentSha256)
}
type W1AtlasViewRow = (typeof w1VectorAtlas.views)[number]
// The Physics views include the maths subtree as possible preparation. W1 saw the
// combined Q4 exam and the earlier Q3 editions. Check their live roles before replay.
const w1ComplexSplit = {
  former: 'a8525adc-fad3-53f5-953f-213bd37b09e8',
  core: '95445a98-d6c5-53e5-b4d9-b11e8a0ea962',
  matrix: '29a3514b-f2fa-577f-8888-f0bd6f408194',
  group: '57f07e66-800c-5f7e-99ab-11dd6e520eb1',
}
const w1Q3Group = 'f24096c6-6ca0-5c15-a2f5-7bdaec789a8d'
const w1Q3Editions = [
  { slot: 2, former: '99e45593-8509-5f51-832e-39ed2a9c10d9', current: '76f38b00-03a8-5afd-8bc8-f737abbb30cb' },
  { slot: 4, former: 'c83dc2d1-f44f-5fae-86ce-280c68c3c55e', current: 'a03dc5af-44b4-53a6-9d82-fa5103d69374' },
]
// Per frozen view: target and support sets on the goals of the index; each
// added support goal is a claim whose witness path is checked on the live
// graph. A missing witness edge takes that claim out of the proof, by name.
function checkW1AtlasView(row: W1AtlasViewRow, viewSource: unknown,
  goalsById: ReadonlyMap<string, { requires?: readonly string[]; contains?: readonly string[] }>): string[] {
  const view = normalizeCompositionView(viewSource as Parameters<typeof normalizeCompositionView>[0])
  assert.equal(view.viewId, row.viewId)
  const liveRoles = collectCompositionProjectionRoleGoalIds(view.rootNodes, goalsById)
  const { former, core, matrix, group } = w1ComplexSplit
  assert([former, core, matrix].every(id => goalsById.has(id)), row.viewId)
  const children = goalsById.get(group)?.contains ?? []
  const slot = children.indexOf(core)
  assert(slot >= 0 && children[slot + 1] === matrix && !children.includes(former), row.viewId)
  const archive = goalsById.get('72c22362-17b9-5b6a-804e-286819e380ef')?.contains ?? []
  assert(archive.includes(former))
  assert(!liveRoles.prerequisiteOnlyGoalIds.has(former) && !liveRoles.targetGoalIds.has(former), row.viewId)
  for (const id of [core, matrix]) {
    assert(liveRoles.prerequisiteOnlyGoalIds.has(id) && !liveRoles.targetGoalIds.has(id), row.viewId)
  }
  const prior = new Map(goalsById)
  prior.set(group, { contains: [...children.slice(0, slot), former, ...children.slice(slot + 2)] })
  const expected = new Set(liveRoles.prerequisiteOnlyGoalIds)
  expected.delete(core)
  expected.delete(matrix)
  expected.add(former)
  const q3 = [...(goalsById.get(w1Q3Group)?.contains ?? [])]
  for (const edition of w1Q3Editions) {
    const { slot, former, current } = edition
    assert(goalsById.has(former) && goalsById.has(current), row.viewId)
    assert(q3[slot] === current && !q3.includes(former), row.viewId)
    assert(archive.includes(former) && !archive.includes(current), row.viewId)
    assert(!liveRoles.prerequisiteOnlyGoalIds.has(former) && !liveRoles.targetGoalIds.has(former), row.viewId)
    assert(liveRoles.prerequisiteOnlyGoalIds.has(current) && !liveRoles.targetGoalIds.has(current), row.viewId)
    q3[slot] = former
    expected.delete(current)
    expected.add(former)
  }
  prior.set(w1Q3Group, { contains: q3 })
  const replay = collectCompositionProjectionRoleGoalIds(view.rootNodes, prior)
  assert.deepEqual(replay.targetGoalIds, liveRoles.targetGoalIds, row.viewId)
  assert.deepEqual(replay.prerequisiteOnlyGoalIds, expected, row.viewId)
  const roles = { targetGoalIds: w1FrozenOnly(liveRoles.targetGoalIds), prerequisiteOnlyGoalIds: w1FrozenOnly(replay.prerequisiteOnlyGoalIds) }
  // S1.06 now offers the mechanics deck in lower-stage BW and BY. The
  // frozen W1 inventory includes only their four combined-stage courses.
  if (['de-bw-gym-physics-gk', 'de-bw-gym-physics-lk', 'de-by-gym-physics-gk', 'de-by-gym-physics-lk'].includes(row.viewId)) {
    const deck = '9f2f5ab8-0ae4-5792-b831-82a05af5895c'
    assert(roles.targetGoalIds.delete(deck), `${row.viewId}: missing motion deck`)
    assert(!roles.prerequisiteOnlyGoalIds.has(deck))
  }
  // Restore only the exact opened Q1 non-atomic group IDs for the W1 raw
  // membership comparison. All live atom roles and witness edges remain checked.
  for (const id of q1OpenedTargetGroupsByView.get(row.viewId) ?? []) {
    assert(!liveRoles.targetGoalIds.has(id), `Q1 group unexpectedly restored: ${row.viewId} ${id}`)
    if (w1FrozenViewGoalIds.has(id)) roles.targetGoalIds.add(id)
  }
  for (const id of h1RolePromotions.get(row.viewId) ?? []) {
    assert(roles.targetGoalIds.delete(id), `H1 regular goal missing: ${row.viewId} ${id}`)
    assert(!roles.prerequisiteOnlyGoalIds.has(id), `H1 preparation still present: ${row.viewId} ${id}`)
    roles.prerequisiteOnlyGoalIds.add(id)
  }
  // Bavaria prepares nerve signals with seven Chemistry goals. The frozen inventory still has them as targets.
  for (const id of row.viewId.startsWith('de-by-') ? bavarianChemistryPreparations : []) {
    assert(roles.prerequisiteOnlyGoalIds.delete(id), `Chemistry preparation missing: ${row.viewId} ${id}`)
    roles.targetGoalIds.add(id)
  }
  // The lower secondary course gave these Länder further preparations of grades 5 to 10.
  for (const { viewIds, added } of lowerCourseChanges.supportViews.filter(({ viewIds }) => viewIds.includes(row.viewId))) {
    for (const id of added) assert(roles.prerequisiteOnlyGoalIds.delete(id), `${viewIds.length} views, ${row.viewId}: ${id}`)
  }
  assert.equal(roles.targetGoalIds.size, row.priorTargetCount, row.viewId)
  assert.equal(sha256(JSON.stringify([...roles.targetGoalIds].sort(compareCodePoints))), row.targetIdsSha256, row.viewId)
  const newerSupport = [...row.addedSupport, ...row.addedByContainment]
  const newerIds = new Set(newerSupport.map(support => support.goalId))
  assert.equal(newerIds.size, newerSupport.length, row.viewId)
  assert.equal(roles.prerequisiteOnlyGoalIds.size, row.currentSupportCount, row.viewId)
  for (const id of newerIds) assert(roles.prerequisiteOnlyGoalIds.has(id), `${row.viewId}: ${id}`)
  const retainedSupport = [...roles.prerequisiteOnlyGoalIds].filter(id => !newerIds.has(id)).sort(compareCodePoints)
  assert.equal(retainedSupport.length, row.priorSupportCount, row.viewId)
  assert.equal(sha256(JSON.stringify(retainedSupport)), row.priorSupportIdsSha256, row.viewId)
  const claimsLeft: string[] = []
  for (const support of row.addedSupport) {
    assert.equal(support.path.at(-1), support.goalId)
    assert(roles.targetGoalIds.has(support.path[0]))
    assert(w1FrozenPhysicsIds.has(support.path[0]))
    const witnessed = support.path.slice(0, -1)
      .every((id, index) => goalsById.get(id)?.requires?.includes(support.path[index + 1]) ?? false)
    if (!witnessed) claimsLeft.push(`${row.viewId}: support ${support.goalId} (requires path)`)
  }
  for (const support of row.addedByContainment) {
    assert(retainedSupport.includes(support.existingSupportRoot))
    if (!(goalsById.get(support.existingSupportRoot)?.contains?.includes(support.goalId) ?? false)) {
      claimsLeft.push(`${row.viewId}: support ${support.goalId} (contains ${support.existingSupportRoot})`)
    }
  }
  return claimsLeft
}
for (const { group, missing } of [
  { group: w1ComplexSplit.group, missing: w1ComplexSplit.core },
  { group: w1ComplexSplit.group, missing: w1ComplexSplit.matrix },
  ...w1Q3Editions.map(({ current }) => ({ group: w1Q3Group, missing: current })),
]) {
  const incomplete = new Map(rawStagePreparationById)
  const entry = incomplete.get(group)!
  incomplete.set(group, { ...entry, contains: entry.contains!.filter(id => id !== missing) })
  const row = w1VectorAtlas.views[0]
  assert.throws(() => checkW1AtlasView(row, readJson(row.path), incomplete), { message: row.viewId })
  incomplete.set(group, entry)
  incomplete.delete(missing)
  assert.throws(() => checkW1AtlasView(row, readJson(row.path), incomplete), { message: row.viewId })
}
for (const row of w1VectorAtlas.views) {
  w1WitnessClaimsLeft.push(...checkW1AtlasView(row, reviewedPhysicsView(row.path),
    rawStagePreparationById))
}
assert.equal(atlasCurricularAtomicGoalIds.size, EXPECTED_ATLAS_TARGET_COUNT)
assert(atlasPreparationOnlyOccurrences > 0, 'the omitted target page must have a real authored prerequisite-only placement')
assert.deepEqual(
  [...reviewedAtomicGoalIds].filter((goalId) => !atlasCurricularAtomicGoalIds.has(goalId)).sort(compareCodePoints),
  [ATLAS_PREPARATION_ONLY_GOAL_ID, ...NATIONAL_COURSE_ONLY_GOAL_IDS].sort(compareCodePoints),
  'the nationwide atlas contains all current ordinary targets except the preparation-only atom and the goals no Land places yet',
)
const nationalAdvancedView = readFileSync(resolve(repoRoot,
  'curricula/DE/Gymnasium/composition-views/physik/de-de-gym-physics-lk.view.json'), 'utf8')
NATIONAL_COURSE_ONLY_GOAL_IDS.forEach((id) => assert(nationalAdvancedView.includes(id), `${id}: missing in the national course`))

assert.equal(mvAtlas.canonicalNationalProfiles.length, 2)
const canonicalProfileTargetIds = new Set<string>()
for (const profilePath of [
  'curricula/DE/Gymnasium/composition-views/physik/de-de-gym-physics-gk.view.json',
  'curricula/DE/Gymnasium/composition-views/physik/de-de-gym-physics-lk.view.json',
]) {
  const view = normalizeCompositionView(reviewedPhysicsView(profilePath))
  const compilation = compileCompositionView(
    view,
    landscapeWithSemanticKinds,
    physicsAndMathGoalUniverse,
  )
  assert.deepEqual(
    compilation.findings.filter(({ severity }) => severity === 'error'),
    [],
    `invalid canonical Physics profile ${profilePath}`,
  )
  const profileTargetIds = new Set<string>()
  collectAtomicGoalIds(compilation.compiledRootNodes, physicsAndMathGoalById).forEach((goalId) => {
    if (decisionByGoalId.get(goalId)?.semanticKind === 'curricularAtomic') {
      canonicalProfileTargetIds.add(goalId)
      profileTargetIds.add(goalId)
    }
  })
  assert.equal(profileTargetIds.has(MV_ENTANGLEMENT_ATLAS_GOAL_ID), false)
  assert.equal(view.scope.stage, 'CrossStage')
  const beforeCircuits = targetsBeforeCircuits(view, profileTargetIds)
  const earlierProfile = checkMotionAtlasDelta(view.viewId, view.rootNodes, beforeCircuits)
  assert.deepEqual([...beforeCircuits].filter(id => !earlierProfile.has(id)), [MEAN_ACCELERATION_TARGET])
  assertMvAtlasView(view.viewId, earlierProfile, mvAtlas.canonicalNationalProfiles.find(row => row.viewId === view.viewId))
  assert.deepEqual(
    [...profileTargetIds].filter((goalId) => wellSplitGoalIds.has(goalId)).sort(compareCodePoints),
    (view.scope.courseProfile === 'GK' ? [wellEnergyId] : [wellEnergyId, wellProbabilityId])
      .sort(compareCodePoints),
    `${view.viewId}: B035 projects energy in GK/LK and interval probability only in LK, never the cluster as an atom`,
  )
}
// Native projection against the pre-B035 checkpoint proved the exact delta:
// remove the former mixed atom, add energy and interval probability, keep all
// other target IDs unchanged. Bind that full prior set, not only the new count.
assert.equal(canonicalProfileTargetIds.size, 428)
const profilesBeforeCircuits = [...canonicalProfileTargetIds].filter(id => !CIRCUIT_ATLAS_TARGETS.includes(id))
assert.equal(profilesBeforeCircuits.length, 426)
assert.ok(canonicalProfileTargetIds.has(MEAN_ACCELERATION_TARGET))
assert.ok(canonicalProfileTargetIds.has(DIRECTED_QUANTITY_GOAL_ID))
const profileTargetsBeforeArrow = profilesBeforeCircuits.filter(id => id !== MEAN_ACCELERATION_TARGET && id !== DIRECTED_QUANTITY_GOAL_ID).sort(compareCodePoints)
assert.equal(e2AtlasDelta.canonicalProfileTargets.unchangedFromE1, true)
assert.equal(e2AtlasDelta.canonicalProfileTargets.count, 424)
assert.deepEqual(profileTargetsBeforeArrow, e2AtlasDelta.canonicalProfileTargets.goalIds,
  'The E.2 source-specific additions must not invent national-profile targets')
const profileDeltaPath = `${e1NationalEvidenceRoot}national-canonical-profile-target-delta.actual.json`
assert.equal(sha256(readFileSync(resolve(repoRoot, profileDeltaPath), 'utf8')),
  '0a4ba6221468745be35580ec53f773c76706d19b6fbcb11fc0a1ecdb471241de')
const profileDelta = readJson<{ beforeCount: number; currentCount: number; addedGoalIds: string[]; removedGoalIds: string[]
  before: { union: string[] }; current: { union: string[] } }>(profileDeltaPath)
assert.equal(profileDelta.beforeCount, 420)
assert.equal(profileDelta.currentCount, 424)
assert.deepEqual(profileDelta.addedGoalIds, E1_ADDED_NATIONAL_TARGET_IDS)
assert.deepEqual(profileDelta.removedGoalIds, [])
assert.deepEqual(profileTargetsBeforeArrow, profileDelta.current.union)
assert.deepEqual(profileTargetsBeforeArrow.filter(id => !E1_ADDED_NATIONAL_TARGET_IDS.includes(id)),
  profileDelta.before.union, 'E.1 must preserve every independently bound prior canonical-profile target')
STAGE_PLAN_ADDED_NATIONAL_TARGET_IDS.forEach((id) => assert(canonicalProfileTargetIds.has(id)))
SEMICONDUCTOR_ADDED_PROFILE_TARGET_IDS.forEach((id) => assert(canonicalProfileTargetIds.has(id)))
FINAL_SPLIT_PARENT_CHILDREN.forEach((children, parentId) => {
  assert.deepEqual(semanticGoalById.get(parentId)?.contains, children)
  assert(!canonicalProfileTargetIds.has(parentId), `${parentId}: cluster is not a content atom`)
})
FINAL_SPLIT_CHILD_IDS.forEach((id) => assert(canonicalProfileTargetIds.has(id)))
const assessmentDataFor = (goalId: string) => rawGoalById.get(goalId)?.examData as ExamData | undefined
FINAL_SPLIT_ASSESSMENT_COVERAGE.forEach((coveredId, taskId) => {
  const task = semanticGoalById.get(taskId)
  assert.deepEqual(task?.requires, [coveredId])
  assert.deepEqual(assessmentDataFor(taskId)?.coveredGoalIds, [coveredId])
})
SEMICONDUCTOR_ASSESSMENT_COVERAGE.forEach((coveredId, taskId) => {
  const task = semanticGoalById.get(taskId)
  assert.deepEqual(task?.requires, [coveredId])
  assert.deepEqual(assessmentDataFor(taskId)?.coveredGoalIds, [coveredId])
})
assert.deepEqual(assessmentDataFor('88f27aab-8724-5a4d-8543-e49ebcb54b8e')?.coveredGoalIds,
  ['7d4d6a39-0c78-5fb0-b7bf-182ed00972f7'],
  'the historical transistor interpretation assessment must not acquire an own-experiment coverage claim')
// These content-reviewed rubrics score scientific essentials individually.
// Checking omission of a whole old point group missed within-group holes:
// correct labels/numbers could compensate for a false carrier/energy model.
// This is a score-contract regression for the reviewed criteria, not an
// automatic judgement of a learner's free-text scientific explanation.
const SEMICONDUCTOR_ESSENTIAL_CRITERIA = new Map([
  ['a8d99168-62cc-5771-bb5d-9ba833d84193', [
    'doping-donor-mobile', 'doping-donor-balance', 'doping-acceptor-hole',
    'doping-acceptor-balance', 'doping-hole-motion',
  ]],
  ['8670cff6-fe9c-5f7e-8cba-d170134965a6', [
    'diode-forward-appreciable', 'diode-forward-small', 'diode-reverse-nonzero',
    'diode-threshold-evidence', 'diode-applicability',
  ]],
  ['1abfd5ef-1f42-5b71-8c9a-80c0a6b0322e', [
    'band-conductor-states', 'band-gap-thermal-pairs', 'band-donor-carriers',
    'band-acceptor-hole', 'band-doping-versus-heating', 'band-both-charge-balances',
  ]],
  ['144007cb-e2bc-5c82-bf9d-dda705b15257', [
    'amplifier-a1', 'amplifier-a2', 'amplifier-a3', 'amplifier-a4',
    'amplifier-b1', 'amplifier-b2', 'amplifier-b3', 'amplifier-b4',
  ]],
  ['88f27aab-8724-5a4d-8543-e49ebcb54b8e', [
    'switch-paths-thin-base', 'switch-energy-control', 'switch-supplied-states',
    'switch-sensor-transfer', 'switch-electronic-limits',
  ]],
  ['2cfd5c6a-a16a-5f90-aab7-b27b29271f72', [
    'experiment-personal-assembly', 'experiment-own-switching', 'experiment-open-control',
    'experiment-fresh-mapping', 'experiment-evidence-boundary',
  ]],
])
for (const [taskId, essentialIds] of SEMICONDUCTOR_ESSENTIAL_CRITERIA) {
  const scoring = assessmentDataFor(taskId)?.scoring as {
    maxPoints: number; passingPoints: number; steps: Array<{ id: string; points: number }>
  } | undefined
  assert(scoring, `${taskId}: explicit analytical scoring is required`)
  assert.deepEqual(scoring.steps.map(step => step.id), essentialIds,
    `${taskId}: scientific criteria must remain separately assessable`)
  assert.equal(scoring.steps.reduce((sum, step) => sum + step.points, 0), scoring.maxPoints)
  assert(scoring.steps.every(step => step.points > 0))
  assert(scoring.maxPoints >= scoring.passingPoints, `${taskId}: complete evidence must pass`)
  for (const step of scoring.steps) {
    assert(scoring.maxPoints - step.points < scoring.passingPoints,
      `${taskId}: missing or contradicted ${step.id} cannot be compensated by all other criteria`)
  }
}
for (const taskId of ['8670cff6-fe9c-5f7e-8cba-d170134965a6', '1abfd5ef-1f42-5b71-8c9a-80c0a6b0322e',
  '144007cb-e2bc-5c82-bf9d-dda705b15257', '2cfd5c6a-a16a-5f90-aab7-b27b29271f72']) {
  const content = assessmentDataFor(taskId)?.taskContent as string
  const stimulus = content.match(/!\[[^\]]+\]\((\/assets\/(?:goal-visualizations|assessment-materials)\/physik\/[^)]+)\)/u)?.[1]
  assert(stimulus, `${taskId}: the described diagram must actually be supplied`)
  const expectedRoot = taskId === '2cfd5c6a-a16a-5f90-aab7-b27b29271f72'
    ? '/assets/goal-visualizations/physik/' : '/assets/assessment-materials/physik/'
  assert(stimulus.startsWith(expectedRoot), `${taskId}: primary goal image and assessment-only stimulus must use their declared roots`)
  assert(existsSync(resolve(repoRoot, 'app/public', stimulus.slice(1))), `${taskId}: missing diagram stimulus`)
}
// Undo the three added semiconductor atoms and explicit advanced band target,
// then the earlier final delta
// (+8 children, -3 former leaves, +road safety); preserve the old full-set proof.
// Keep the independently pinned 402 -> 393 -> 392 full-set proof below intact.
const preFinalProfileTargetIds = new Set([
  ...profileTargetsBeforeArrow.filter((id) => !FINAL_SPLIT_CHILD_IDS.includes(id)
    && !SEMICONDUCTOR_ADDED_PROFILE_TARGET_IDS.includes(id) && id !== ROAD_SAFETY_GOAL_ID
    && !STAGE_PLAN_ADDED_NATIONAL_TARGET_IDS.includes(id)
    && !E1_ADDED_NATIONAL_TARGET_IDS.includes(id)),
  ...FINAL_SPLIT_PARENT_CHILDREN.keys(),
])
assert.equal(preFinalProfileTargetIds.size, 402)
// The B034 electronics/nuclear and B040 astronomy completion introduces exactly
// fourteen current atoms in place of five formerly visible mixed atoms. Undo
// only that reviewed delta before checking the independent B035 conservation
// proof below; no unrelated profile target may silently enter or disappear.
const completionAddedProfileTargetIds = [
  '7d4d6a39-0c78-5fb0-b7bf-182ed00972f7',
  '68034218-8f3e-5f7f-ae4e-ed057dd4e44e',
  'af5dfdbc-5fd6-5c3e-a81b-093cb7c14b93',
  '37013646-f13a-5faf-954c-940f2fd7502f',
  'c52d55c3-b687-586c-b0f9-8ffcd1069424',
  '3d466956-04fb-58d7-9008-ad8090f8706d',
  'b4772b06-b10c-52dd-841b-a96ffb7c7e28',
  '1b060e79-dc2d-5e4e-abb5-42eca39f9cc7',
  'db0394ca-297c-5892-b414-525ec186f928',
  'c2af45aa-e3fc-5119-9159-c5a260b4135a',
  'e1b21fe9-ab6f-58c4-a0b6-9895061fbabb',
  '69280706-5af6-5788-85b7-93287c2ffe74',
  '922f32ba-f214-5a82-be5c-1111aca51d4a',
  'f505f039-3f07-5afe-88b8-f02532e9c2f0',
]
const completionReplacedProfileTargetIds = [
  'ea17b0af-3d53-5a10-acda-7fd9348537ce',
  'c9405043-bdc0-5995-8b4d-5bb56d97d05d',
  'e5b3d86c-0a74-5fa7-b9c4-7964bcb5ebc9',
  '5db07785-8cca-50d5-81a9-e0264d344af9',
  '7df923a0-6470-595e-8cea-53126fad9506',
]
completionAddedProfileTargetIds.forEach((id) => assert(canonicalProfileTargetIds.has(id)))
completionReplacedProfileTargetIds.forEach((id) => assert(!canonicalProfileTargetIds.has(id)))
const preCompletionProfileTargetIds = new Set([
  ...[...preFinalProfileTargetIds].filter((id) => !completionAddedProfileTargetIds.includes(id)),
  ...completionReplacedProfileTargetIds,
])
assert.equal(preCompletionProfileTargetIds.size, 393)
const preWellSplitProfileTargetIds = new Set(
  [...preCompletionProfileTargetIds].filter((goalId) => !wellSplitGoalIds.has(goalId)),
)
preWellSplitProfileTargetIds.add(wellClusterId)
assert.equal(preWellSplitProfileTargetIds.size, 392)
assert.equal(
  sha256(`${[...preWellSplitProfileTargetIds].sort(compareCodePoints).join('\n')}\n`),
  '04cd2a9e19a6e49001f6fe1f322af35011f116131004159ca28cc0213cabfed5',
  'B035 must preserve every other canonical GK/LK target ID from the verified pre-split projection',
)
assert.equal(
  canonicalProfileTargetIds.has(ROAD_SAFETY_GOAL_ID),
  true,
  'the source-supported road-safety goal is explicitly restored to the national CrossStage target union',
)

const navigationView = normalizeCompositionView(readJson(sourceManifest.navigationViewPath))
assertFinalPhysicsAtlasPublishedTargets(atlasCurricularAtomicGoalIds)
assertFinalPhysicsAtlasDraftTargets(navigationView.rootNodes)
// Split-goal additions belong to the existing subject chapters, not alongside
// the Physics root. Keep the original branch IDs and explicit target roles.
const physicsRoot = collectCompositionStructures(navigationView.rootNodes, 'goal-book-physics-root')
assert.equal(physicsRoot.length, 1)
const expectedPhysicsBranchParents = [
  ['physics-b034-optical', 'canonical-goal-c1563745-2722-503d-819f-95d336937e2b'],
  ['physics-b034-transistor', 'canonical-goal-620d4320-6b93-500b-8a62-86d02b1ed1f0'],
  ['physics-b034-stars', 'canonical-goal-b59cb1ef-05c2-5b09-abb3-8b6903ca0fd6'],
  ['physics-b034-nuclear', 'canonical-goal-72c2bf5d-c62b-5744-9971-4c117f2a432d'],
] as const
for (const [branchId, parentId] of expectedPhysicsBranchParents) {
  const parents = collectCompositionStructures(physicsRoot[0].children, parentId)
  assert.equal(parents.length, 1, `missing unique Physics chapter ${parentId}`)
  assert.equal(collectCompositionStructures(navigationView.rootNodes, branchId).length, 1)
  assert.equal(
    parents[0].children.filter((node) => node.kind === 'structure' && node.id === branchId).length,
    1,
    `${branchId} must be nested in ${parentId}, not beside Physics`,
  )
}
const requiredAtlasIds = [...FINAL_SPLIT_CHILD_IDS, ...MOTION_ATLAS_TARGETS, MEAN_ACCELERATION_TARGET, ...CIRCUIT_ATLAS_TARGETS]
const requiredAtlasDraft = requiredAtlasIds.map(goalId => ({ kind: 'goalEntry', goalId }))
assertFinalPhysicsAtlasDraftTargets(requiredAtlasDraft)
for (const id of requiredAtlasIds) {
  const stalePublishedIds = new Set(atlasCurricularAtomicGoalIds)
  stalePublishedIds.delete(id)
  assert.throws(() => assertFinalPhysicsAtlasPublishedTargets(stalePublishedIds), /stale published model/u)
  const missing = requiredAtlasDraft.filter(entry => entry.goalId !== id)
  assert.throws(() => assertFinalPhysicsAtlasDraftTargets(missing), /exactly one explicit target/u)
  assert.throws(() => assertFinalPhysicsAtlasDraftTargets([
    ...missing, { kind: 'goalEntry', goalId: id, projectionRole: 'prerequisiteOnly' },
  ]), /exactly one explicit target/u)
  assert.throws(() => assertFinalPhysicsAtlasDraftTargets([
    ...requiredAtlasDraft, { kind: 'goalEntry', goalId: id },
  ]), /exactly one explicit target/u)
}
const combinedProfileBranches = collectCompositionStructures(
  navigationView.rootNodes,
  'goal-book-physics-sekii-gk-lk',
)
assert.equal(combinedProfileBranches.length, 1)
assert.equal(combinedProfileBranches[0].label, 'Sekundarstufe II (GK und LK)')
assert.equal(
  collectCompositionStructures(
    navigationView.rootNodes,
    'canonical-structure:physics-sekii-gk',
  ).length,
  0,
  'the nationwide Physics atlas must not retain a GK-only label for its GK/LK union',
)
const navigationCompilation = compileCompositionView(
  navigationView,
  landscapeWithSemanticKinds,
  physicsAndMathGoalUniverse,
)
assert.deepEqual(
  navigationCompilation.findings.filter(({ severity }) => severity === 'error'),
  [],
  'invalid canonical Physics goal-book navigation view',
)
const compiledPhysicsRoot = navigationCompilation.compiledRootNodes
  .filter((node) => node.runtimeId === 'structure:goal-book-physics-root')
assert.equal(compiledPhysicsRoot.length, 1)
// Inspect the compiled tree: two current targets come from authored subtrees,
// not direct goalEntry references. Compare lists, not sets, to catch duplicates.
const collectCompiledPhysicsTargets = (nodes: CompiledCompositionPreviewNode[]): string[] => nodes.flatMap((node) => [
  ...(node.kind === 'goal' && node.sourceGoalId
    && decisionByGoalId.get(node.sourceGoalId)?.semanticKind === 'curricularAtomic'
    ? [node.sourceGoalId] : []),
  ...collectCompiledPhysicsTargets(node.children),
])
assert.deepEqual(
  collectCompiledPhysicsTargets(compiledPhysicsRoot).sort(compareCodePoints),
  [...atlasCurricularAtomicGoalIds].sort(compareCodePoints),
  'every current curricularAtomic atlas target must occur exactly once below Physics',
)
const navigationGoalIds = new Set([...collectAtomicGoalIds(
  navigationCompilation.compiledRootNodes,
  physicsAndMathGoalById,
)].filter((goalId) => decisionByGoalId.get(goalId)?.semanticKind === 'curricularAtomic'))
assert.deepEqual(
  [...navigationGoalIds].sort(compareCodePoints),
  [...atlasCurricularAtomicGoalIds].sort(compareCodePoints),
  'canonical goal-book navigation must place all current atlas goals exactly once',
)

const durationPolicy = readJson<{
  schemaVersion: number
  updatedAt: string
  decisions: PhysicsDurationDecision[]
}>(LEGACY_DURATION_POLICY_PATH)
assert.equal(sha256(readFileSync(resolve(repoRoot, LEGACY_DURATION_POLICY_PATH), 'utf8')),
  '80f8697ebdbc457f2accd3f552b84f072d89b5852ebbd5e33b1da8116c6aaa07',
  'the complete 2026-08-20 Physics snapshot is immutable historical evidence')
assert.equal(durationPolicy.schemaVersion, 1)
assert.equal(durationPolicy.updatedAt, '2026-08-20')
const physicsDurationDecisions = durationPolicy.decisions.filter(({ subject }) => subject === 'Physik')
assert.equal(physicsDurationDecisions.length, EXPECTED_JURISDICTIONS.length)
const physicsDurationDecisionByJurisdiction = new Map<string, PhysicsDurationDecision>()
physicsDurationDecisions.forEach((decision) => {
  assert(decision.jurisdiction, 'Physics duration decision lacks jurisdiction')
  assert(!physicsDurationDecisionByJurisdiction.has(decision.jurisdiction), `duplicate Physics duration decision ${decision.jurisdiction}`)
  const expected = EXPECTED_DURATION_DECISIONS.get(decision.jurisdiction)
  assert(expected, `unexpected Physics duration jurisdiction ${decision.jurisdiction}`)
  assert.equal(decision.status, 'reviewed')
  assert.equal(decision.stage, expected.stage)
  assert.equal(decision.decision, expected.decision)
  assert.deepEqual(decision.durationModels, expected.durationModels)
  assert.equal(decision.learnerFacingProjection, 'duration-neutral-composition-view')
  assert.equal(decision.compositionViewIds, undefined, `${decision.jurisdiction} must not invent duration-specific Physics views`)
  assert(decision.sourceExtractionPath && existsSync(resolve(repoRoot, decision.sourceExtractionPath)), `missing source extraction for ${decision.jurisdiction}`)
  const extraction = readJson<{ subject?: string; jurisdiction?: string; sourceDocument?: { official?: boolean } }>(decision.sourceExtractionPath)
  assert.equal(extraction.subject, 'Physik')
  assert.equal(extraction.jurisdiction, decision.jurisdiction)
  assert.equal(extraction.sourceDocument?.official, true, `${decision.jurisdiction} must bind an official Physics extraction`)
  physicsDurationDecisionByJurisdiction.set(decision.jurisdiction, decision)
})
assert.deepEqual(
  [...physicsDurationDecisionByJurisdiction.keys()].sort(compareCodePoints),
  [...EXPECTED_JURISDICTIONS],
)
for (const jurisdiction of ['DE-BB', 'DE-BE', 'DE-NI', 'DE-NW', 'DE-RP', 'DE-SH']) {
  const decision = physicsDurationDecisionByJurisdiction.get(jurisdiction)
  assert(decision)
  assert.equal(decision.stage, 'SekI+SekII')
  assert.equal(decision.evidenceSources?.length, 1, `${jurisdiction} must bind one reviewed official duration source`)
  assert.match(decision.evidenceSources![0], /^https:\/\//u)
  assert.match(decision.rationale ?? '', /reviewed on 2026-08-20/u)
  assert.match(decision.rationale ?? '', /Physics (?:extraction|source)/u)
}
parseSubjectDurationModelPolicy(
  durationPolicy,
  'Physik',
  [...EXPECTED_JURISDICTIONS],
  sourceViews.filter(({ durationModel }) => durationModel === null),
)

const sharedDurationPolicy = readJson<{ decisions: PhysicsDurationDecision[] }>(
  SHARED_DURATION_POLICY_PATH,
)
const sharedPhysicsDecisions = sharedDurationPolicy.decisions
  .filter(({ subject }) => subject === 'Physik')
const sharedPhysicsJurisdictions = sharedPhysicsDecisions
  .map(({ jurisdiction }) => jurisdiction ?? '')
  .sort(compareCodePoints)
assert.deepEqual(
  sharedPhysicsJurisdictions,
  [...EXPECTED_SHARED_PHYSICS_JURISDICTIONS],
  'the shared legacy policy must retain exactly its ten byte-frozen Physics decisions',
)
sharedPhysicsDecisions.forEach((sharedDecision) => {
  const snapshotDecision = physicsDurationDecisionByJurisdiction.get(sharedDecision.jurisdiction!)
  assert(snapshotDecision, `Physics snapshot lacks shared decision ${sharedDecision.jurisdiction}`)
  assert.equal(
    canonicalJson(snapshotDecision),
    canonicalJson(sharedDecision),
    `${sharedDecision.jurisdiction} drifted between the shared legacy policy and Physics atlas snapshot`,
  )
})

const activeDurationPolicy = readJson<{
  schemaVersion: number
  updatedAt: string
  parentPolicy: { path: string; sha256: string }
  decisions: PhysicsDurationDecision[]
}>(DURATION_POLICY_PATH)
assert.equal(activeDurationPolicy.schemaVersion, 1)
assert.equal(activeDurationPolicy.updatedAt, '2026-11-16')
assert.deepEqual(activeDurationPolicy.parentPolicy, {
  path: LEGACY_DURATION_POLICY_PATH,
  sha256: sha256(readFileSync(resolve(repoRoot, LEGACY_DURATION_POLICY_PATH), 'utf8')),
})
assert.equal(activeDurationPolicy.decisions.length, 17)
assert.deepEqual(
  activeDurationPolicy.decisions.filter(({ jurisdiction }) => jurisdiction !== 'DE-HE'),
  durationPolicy.decisions.filter(({ jurisdiction }) => jurisdiction !== 'DE-HE'),
  'all fifteen non-Hessen Physics decisions must exactly retain the complete parent rows',
)
const activeHeDecisions = activeDurationPolicy.decisions.filter(({ jurisdiction }) => jurisdiction === 'DE-HE')
assert.equal(activeHeDecisions.length, 2)
activeHeDecisions.forEach((decision, index) => {
  assert.equal(decision.subject, 'Physik')
  assert.equal(decision.status, 'reviewed')
  assert.equal(decision.stage, 'SekI')
  assert.equal(decision.decision, 'dual-duration-different-projection')
  assert.deepEqual(decision.durationModels, ['G8', 'G9'])
  assert.equal(decision.learnerFacingProjection, 'duration-specific-composition-views')
  assert.deepEqual(decision.compositionViewIds, HE_DURATION_VIEW_SPECS.map(({ viewId }) => viewId).sort(compareCodePoints))
  const durationModel = index === 0 ? 'G8' : 'G9'
  assert.equal(decision.sourceExtractionPath,
    `curricula/DE/Gymnasium/input/HE/lower-secondary/source-extraction/DE_HE_PHYSIK_SEKI_${durationModel}.source-extraction.json`)
  const extraction = readJson<{
    subject: string; jurisdiction: string; stage: string; durationModel?: string
    sourceDocument: { key: string; official: boolean; path: string; sha256?: string }
  }>(decision.sourceExtractionPath!)
  assert.equal(extraction.subject, 'Physik')
  assert.equal(extraction.jurisdiction, 'DE-HE')
  assert.equal(extraction.stage, 'SekI')
  assert.equal(extraction.sourceDocument.key, durationModel)
  if (durationModel === 'G8') {
    assert.equal(extraction.durationModel, 'G8')
    assert.match(extraction.sourceDocument.sha256 ?? '', /^[0-9a-f]{64}$/u)
  }
  assert.equal(extraction.sourceDocument.official, true)
  // Retained PDFs are optional in repository checkouts; their extraction and
  // official locator stay mandatory. Verify bytes wherever the PDF is present.
  if (extraction.sourceDocument.sha256 && existsSync(resolve(repoRoot, extraction.sourceDocument.path))) {
    assert.equal(createHash('sha256').update(readFileSync(resolve(repoRoot, extraction.sourceDocument.path))).digest('hex'),
      extraction.sourceDocument.sha256)
  }
})
parseSubjectDurationModelPolicy(activeDurationPolicy, 'Physik', [...EXPECTED_JURISDICTIONS], sourceViews)
const activeOfferingPolicy = loadActiveGymnasiumDurationPolicy(repoRoot)
assert.deepEqual(
  activeOfferingPolicy.decisions.filter(({ subject, jurisdiction }) => subject !== 'Physik' || jurisdiction !== 'DE-HE'),
  sharedDurationPolicy.decisions.filter(({ subject, jurisdiction }) => subject !== 'Physik' || jurisdiction !== 'DE-HE'),
  'live offerings/readiness must retain every shared non-Hessen row exactly, including the other nine Physics rows',
)
assert.deepEqual(
  activeOfferingPolicy.decisions.filter(({ subject, jurisdiction }) => subject === 'Physik' && jurisdiction === 'DE-HE'),
  activeHeDecisions,
  'live offerings/readiness must replace only Hessen Physics with both active source rows',
)

const curriculumQualityStatus = readJson<{
  curricula: Array<{
    landscapeId: string
    scopes: Array<{
      scopeId: string
      rules: Array<{
        id: string
        status: string
        metrics?: Record<string, number>
      }>
    }>
  }>
}>(CURRICULUM_QUALITY_STATUS_PATH)
const physicsQuality = curriculumQualityStatus.curricula.find(({ landscapeId }) => landscapeId === LANDSCAPE_ID)
assert(physicsQuality, 'curriculum-quality status lacks canonical Physics')
const physicsSekIRouteScope = physicsQuality.scopes.find(({ scopeId }) => scopeId === 'canonical-physics-sek1')
assert(physicsSekIRouteScope, 'curriculum-quality status lacks canonical Physics Sek-I route scope')
const routeProjectionRule = physicsSekIRouteScope.rules.find(({ id }) => id === 'CQR-104')
assert(routeProjectionRule, 'curriculum-quality status lacks Physics Sek-I CQR-104')
assert.equal(routeProjectionRule.status, 'pass', 'current acquisition routes must retain the protected Physics quality floor')
const routeMetrics = routeProjectionRule.metrics ?? {}
const currentE2RouteCountsPath = 'curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/k1-v4/route-counts.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, currentE2RouteCountsPath), 'utf8')), '7f372a5b57c595be77879bc02b8aec54260c9cc44730ed75d3367c41aeddf7b1')
const currentE2RouteCounts = readJson<{
  observedWithBothAssessments: { metrics: Record<string, number>; perNewGoalWhenSelected: Record<string, number> }
}>(currentE2RouteCountsPath).observedWithBothAssessments
const arrowRoutePath = 'curricula/DE/Gymnasium/quality/learning-units/physics-directed-quantity-arrows-20261126-v1/consumers/cqr104-route-counts.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, arrowRoutePath), 'utf8')), 'd43cd7162459b934c4be717df8911be68c80cd1d14fad0475b5983ac17d9d9f5')
const arrowRoute = readJson<{metricsBefore: Record<string,number>; metricsAfter: Record<string,number>}>(arrowRoutePath)
assert.deepEqual(arrowRoute.metricsBefore, currentE2RouteCounts.metrics)
const forceRoutePath = 'curricula/DE/Gymnasium/quality/learning-units/physics-e2-forces-20261126-w1/consumers/cqr104-route-counts.final-v5.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, forceRoutePath), 'utf8')), '4d1ae1120777529b15bd3b833b5f79f34dc0ecfe94e1871a9ecaaded3943f9cc')
const forceRoute = readJson<typeof arrowRoute & {predecessor: EvidenceFile; inputs: EvidenceFile[]}>(forceRoutePath)
assert.deepEqual(forceRoute.predecessor, {path: arrowRoutePath,
  sha256: sha256(readFileSync(resolve(repoRoot, arrowRoutePath), 'utf8'))})
assert.deepEqual(forceRoute.metricsBefore, arrowRoute.metricsAfter)
const w1VectorRoutePath = 'curricula/DE/Gymnasium/quality/learning-units/math-planar-vector-ladder-20261128-v1/goal-book-w1-cqr104.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, w1VectorRoutePath), 'utf8')), '514a2493c87e876157a8cb32d1e3aa9da52878eb55adddee132b3d633f032c99')
type W1ImportedPreparation = {
  viewId: string; projectionScope: string; role: string; goalId: string
  targetBeforeAfter: boolean[]; directRequiresPathsFromTargetsBefore: string[][]; directRequiresPathsFromTargetsAfter: string[][]
}
const w1VectorRoute = readJson<{
  schemaVersion: number; kind: string; predecessor: EvidenceFile; catalogEvidence: EvidenceFile
  atlasEvidence: EvidenceFile; status: EvidenceFile; inputs: W1VectorInputTransition[]
  choice: { tasks: Array<{ id: string; pathFrom68c90ba6: string[]; declares68c90ba6InCoveredGoalIds: boolean
    examDataSha256: string; caseEvidence: string }> }
  nativeMeasurement: {
    scopeId: string; metric: string; countBefore: number; countAfter: number; otherMetricCount: number
    ruleStatusBeforeAfter: string[]; metricsBefore: Record<string, number>; metricsAfter: Record<string, number>
    authorityContexts: Array<{ scope: string; targetCount: number; targetIdsSha256: string
      previousImportedIds: string[]; currentImportedIds: string[] }>
    removed: W1ImportedPreparation[]; added: W1ImportedPreparation[]
    causalDirectRequires: Record<string, { before: string[]; after: string[] }>
    contextsWithoutRemovedRequirements: Array<{ projectionScope: string; activeTargetIds: string[];
      testedGoalIds: string[]; removedIds: string[]; prerequisiteAtomsSha256: string }>
  }
  learnerEffects: { earnedResultsRetained: boolean; catalogGoalsRetained: string[]; assessmentPayloadsChanged: number }
}>(w1VectorRoutePath)
assert.equal(w1VectorRoute.schemaVersion, 1)
assert.equal(w1VectorRoute.kind, 'contentSuccessor')
assert.deepEqual(w1VectorRoute.predecessor, { path: forceRoutePath, sha256: sha256(readFileSync(resolve(repoRoot, forceRoutePath), 'utf8')) })
assert.deepEqual(w1VectorRoute.catalogEvidence, { path: w1VectorCatalogPath, sha256: w1VectorCatalogSha })
assert.deepEqual(w1VectorRoute.atlasEvidence, { path: w1VectorAtlasPath, sha256: sha256(readFileSync(resolve(repoRoot, w1VectorAtlasPath), 'utf8')) })
assert.equal(w1VectorRoute.status.path, CURRICULUM_QUALITY_STATUS_PATH)
assertW1SuccessorInputs(forceRoute.inputs, w1VectorRoute.inputs, false)
const w1VectorMeasured = w1VectorRoute.nativeMeasurement
const w1VectorImportMetric = 'nationalPrerequisiteOnlyGoalOccurrencesImportedByJurisdictionStageAuthority'
assert.equal(w1VectorMeasured.scopeId, physicsSekIRouteScope.scopeId)
assert.deepEqual(w1VectorMeasured.ruleStatusBeforeAfter, ['pass', 'pass'])
assert.deepEqual(w1VectorMeasured.metricsBefore, forceRoute.metricsAfter)
assert.deepEqual(w1VectorMeasured.metricsAfter, { ...forceRoute.metricsAfter, [w1VectorImportMetric]: 208 })
assert.equal(w1VectorMeasured.metric, w1VectorImportMetric)
assert.deepEqual([w1VectorMeasured.countBefore, w1VectorMeasured.countAfter, w1VectorMeasured.otherMetricCount],
  [210, 208, 50])
assert.equal(Object.keys(w1VectorMeasured.metricsAfter).length, 51)
// #428 (8 December 2026): the quantum task b585ff81 names the Leistungskurs only, so the national cross-stage
// Grundkurs views no longer give it as a target that the lower-stage authority excludes; one count of the lane moves.
const k428RoutePath = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-task-edges-428-2026-12-08/physics-sek1-route-metrics.successor.actual.json'
const k428Route = readJson<{
  schemaVersion: number; kind: string; predecessor: EvidenceFile; scopeId: string; ruleId: string
  ruleStatusBeforeAfter: string[]; metricsBefore: Record<string, number>; metricsAfter: Record<string, number>
  changedMetrics: Array<{ metric: string; before: number; after: number }>
  cause: { goalId: string; tagsBefore: string[]; tagsAfter: string[] }
}>(k428RoutePath)
assert.equal(k428Route.schemaVersion, 1)
assert.equal(k428Route.kind, 'contentSuccessor')
assert.deepEqual(k428Route.predecessor, { path: w1VectorRoutePath, sha256: sha256(readFileSync(resolve(repoRoot, w1VectorRoutePath), 'utf8')) })
assert.equal(k428Route.scopeId, physicsSekIRouteScope.scopeId)
assert.equal(k428Route.ruleId, 'CQR-104')
assert.deepEqual(k428Route.ruleStatusBeforeAfter, ['pass', 'pass'])
assert.deepEqual(k428Route.metricsBefore, w1VectorMeasured.metricsAfter)
assert.deepEqual(Object.keys(k428Route.metricsAfter).sort(compareCodePoints), Object.keys(k428Route.metricsBefore).sort(compareCodePoints))
assert.deepEqual(k428Route.changedMetrics, Object.keys(k428Route.metricsBefore)
  .filter(metric => k428Route.metricsBefore[metric] !== k428Route.metricsAfter[metric])
  .map(metric => ({ metric, before: k428Route.metricsBefore[metric], after: k428Route.metricsAfter[metric] })))
assert.deepEqual(k428Route.changedMetrics, [
  { metric: 'nationalTargetAtomicGoalOccurrencesExcludedByJurisdictionStageAuthority', before: 13714, after: 13698 }])
assert.equal(k428Route.cause.goalId, 'b585ff81-6332-5d11-ae63-ee6a9928c00d')
assert.deepEqual(rawGoalById.get(k428Route.cause.goalId)?.tags, k428Route.cause.tagsAfter)
assert.deepEqual(k428Route.cause.tagsBefore, ['GK', ...k428Route.cause.tagsAfter])
// KK3 (a) (9 December 2026): the own Leistungskurs task 28c24066 on interference patterns is a target of the national
// cross-stage Leistungskurs views, which the lower-stage authority excludes there; one count of the lane moves again.
const kk3aRoutePath = 'curricula/DE/Gymnasium/quality/learning-units/physics-course-boundary-kk3a-2026-12-09/physics-sek1-route-metrics.successor.actual.json'
const kk3aRoute = readJson<{
  schemaVersion: number; kind: string; predecessor: EvidenceFile; scopeId: string; ruleId: string
  ruleStatusBeforeAfter: string[]; metricsBefore: Record<string, number>; metricsAfter: Record<string, number>
  changedMetrics: Array<{ metric: string; before: number; after: number }>
  cause: { goalId: string; tags: string[] }
}>(kk3aRoutePath)
assert.equal(kk3aRoute.schemaVersion, 1)
assert.equal(kk3aRoute.kind, 'contentSuccessor')
assert.deepEqual(kk3aRoute.predecessor, { path: k428RoutePath, sha256: sha256(readFileSync(resolve(repoRoot, k428RoutePath), 'utf8')) })
assert.equal(kk3aRoute.scopeId, physicsSekIRouteScope.scopeId)
assert.equal(kk3aRoute.ruleId, 'CQR-104')
assert.deepEqual(kk3aRoute.ruleStatusBeforeAfter, ['pass', 'pass'])
assert.deepEqual(kk3aRoute.metricsBefore, k428Route.metricsAfter)
assert.deepEqual(Object.keys(kk3aRoute.metricsAfter).sort(compareCodePoints), Object.keys(kk3aRoute.metricsBefore).sort(compareCodePoints))
assert.deepEqual(kk3aRoute.changedMetrics, Object.keys(kk3aRoute.metricsBefore)
  .filter(metric => kk3aRoute.metricsBefore[metric] !== kk3aRoute.metricsAfter[metric])
  .map(metric => ({ metric, before: kk3aRoute.metricsBefore[metric], after: kk3aRoute.metricsAfter[metric] })))
assert.deepEqual(kk3aRoute.changedMetrics, [
  { metric: 'nationalTargetAtomicGoalOccurrencesExcludedByJurisdictionStageAuthority', before: 13698, after: 13715 }])
assert.equal(kk3aRoute.cause.goalId, '28c24066-77e9-5e41-8aee-5b6d4b67cb05')
assert.deepEqual(rawGoalById.get(kk3aRoute.cause.goalId)?.tags, kk3aRoute.cause.tags)
assert(kk3aRoute.cause.tags.includes('LK') && !kk3aRoute.cause.tags.includes('GK'))
const bellMvRoutePath = 'curricula/DE/Gymnasium/quality/learning-units/physics-quantenlokalitaet-k428b-2026-12-10/physics-route-and-terminal.successor.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, bellMvRoutePath), 'utf8')), '9d22e2f87ffc26cfc2233e012458e7bab5a5c414114ac514ef524fffbf6c4156')
type BellMvRouteRule = { status: string; metrics: Record<string, number> }
type BellMvSample = { cqr104: BellMvRouteRule; cqr203: BellMvRouteRule }
const bellMvRoute = readJson<{
  predecessor: EvidenceFile
  goalIds: { bell: string; mv: string; mvUnderstanding: string; mvDeck: string; upperPracticeCluster: string }
  samples: { baseline: BellMvSample; bell: BellMvSample; bellAndMv: BellMvSample }
  controls: { bellAtFinalStep: { cqr203: BellMvRouteRule } }
}>(bellMvRoutePath)
assert.deepEqual(bellMvRoute.predecessor, { path: kk3aRoutePath, sha256: sha256(readFileSync(resolve(repoRoot, kk3aRoutePath), 'utf8')) })
const bellMvSamples = bellMvRoute.samples
assert.deepEqual(bellMvSamples.baseline.cqr104.metrics, kk3aRoute.metricsAfter)
assert.deepEqual(bellMvSamples.bell.cqr104.metrics, {
  ...kk3aRoute.metricsAfter, nationalTargetAtomicGoalOccurrencesExcludedByJurisdictionStageAuthority: 13749,
})
assert.deepEqual(bellMvSamples.bellAndMv.cqr104, bellMvSamples.bell.cqr104)
// The 17 lower-stage authorities include both Hessian durations. Check which
// tasks survive their stage cut, and where the existing measurement and deck occur.
const [steadyTask, areaTask, tangentTask] = motionReview.additions.map(row => row.goalId)
const measurementTask = motionReview.rows[0].goalId
const mechanicsDeck = '9f2f5ab8-0ae4-5792-b831-82a05af5895c'
const motionOpening = 'd848a3f7-b4a8-51f4-8488-709ed645a82e'
const motionTargets = [motionOpening, measurementTask, steadyTask, areaTask, tangentTask, mechanicsDeck, motionClosingId]
const lowerAuthorities = allPhysicsViewPaths.filter(path => /\/de-[a-z]{2}-seki(?:-g[89])?\.view\.json$/u.test(path))
assert.equal(lowerAuthorities.length, 17)
function motionTargetsIn(path: string) {
  const view = normalizeCompositionView(readJson(path))
  const { targetGoalIds } = collectCompositionProjectionRoleGoalIds(view.rootNodes, physicsAndMathGoalById)
  return motionTargets.filter(id => targetGoalIds.has(id))
}
assert.deepEqual(lowerAuthorities.map(path => [path.split('/').at(-1), motionTargetsIn(path)] as const)
  .filter(([, ids]) => ids.length > 0), [
  ['de-bw-seki.view.json', [motionOpening, measurementTask, steadyTask, areaTask, mechanicsDeck]],
  ['de-by-seki.view.json', [motionOpening, measurementTask, steadyTask, areaTask, mechanicsDeck]],
  ['de-sl-seki.view.json', [measurementTask, mechanicsDeck]],
  ['de-sn-seki.view.json', [motionOpening, measurementTask, steadyTask, areaTask, mechanicsDeck]],
  ['de-st-seki.view.json', [motionOpening, measurementTask, steadyTask, areaTask, mechanicsDeck]],
])
for (const course of ['gk', 'lk']) {
  assert.deepEqual(motionTargetsIn(`${COMPOSITION_VIEW_DIRECTORY}/de-de-gym-physics-${course}.view.json`),
    motionTargets.filter(id => !withdrawnNationalTasks.has(id)))
}
assert.deepEqual(motionTargetsIn(`${COMPOSITION_VIEW_DIRECTORY}/de-de-gym-seki-physics.view.json`), [])
// The two cart promotions and the later model promotion in ST enter separately.
// The tangent and mean acceleration still serve as preparation there.
const stLower = normalizeCompositionView(readJson(`${COMPOSITION_VIEW_DIRECTORY}/de-st-seki.view.json`))
const stRoles = collectCompositionProjectionRoleGoalIds(stLower.rootNodes, physicsAndMathGoalById)
const stPromotions = [motionReview.rows[0].directRequires[0], motionReview.additions[0].requires[0]]
for (const id of stPromotions) {
  assert(stRoles.targetGoalIds.has(id) && !stRoles.prerequisiteOnlyGoalIds.has(id), id)
}
const stAccelerationModel = 'e4b38061-1f28-43ad-8371-a3e7c0e81856'
assert(stRoles.targetGoalIds.has(stAccelerationModel) && !stRoles.prerequisiteOnlyGoalIds.has(stAccelerationModel))
for (const id of [motionReview.additions[2].requires[0], film.skillGoalId]) {
  assert(stRoles.prerequisiteOnlyGoalIds.has(id) && !stRoles.targetGoalIds.has(id), id)
}
// The cart opening reaches every jurisdiction. HE contributes separate G8 and G9
// projections. BW, BY, SN and ST keep the opening in the lower stage.
const openingLands = physicsApplicabilityReport.goals.find(row => row.goalId === motionOpening)!.compiledApplicability.jurisdiction
assert(openingLands)
assert.deepEqual([...openingLands].sort(), applicabilityCompilation.summary.supportedValues.slice().sort())
const openingContexts = openingLands.length + 1
const openingImports = 4
function withCart(rule: BellMvRouteRule): BellMvRouteRule {
  const excluded = 'nationalTargetAtomicGoalOccurrencesExcludedByJurisdictionStageAuthority'
  const imported = 'nationalStageTargetGoalOccurrencesMaterializedFromFullExposure'
  const preparations = 'nationalPrerequisiteOnlyGoalOccurrencesImportedByJurisdictionStageAuthority'
  // SL adds three targets and SN five. ST adds two promotions, both tasks
  // and the deck. Count the newly exposed national opening separately.
  // BW now also offers the four motion cards from the mechanics deck.
  const early = 3 + 5 + stPromotions.length + 2 + 1 + 1
  const projected = EARLY_MOTION_OCCURRENCES
  return { ...rule, metrics: { ...rule.metrics,
    [excluded]: rule.metrics[excluded] + 2 * (17 * 3 - 6 - 1 - early + openingContexts - openingImports),
    [imported]: rule.metrics[imported] + 6 + 2 + early + openingImports,
    [preparations]: rule.metrics[preparations] - (7 + 5 + 19 + 9 + stPromotions.length),
    visibleSelectedAtomicGoalOccurrences: rule.metrics.visibleSelectedAtomicGoalOccurrences + projected,
    visibleProjectedRouteTargetGoalOccurrences: rule.metrics.visibleProjectedRouteTargetGoalOccurrences + projected,
    visibleProjectedRouteTargetGoalOccurrencesExcludedByProfileSelector:
      rule.metrics.visibleProjectedRouteTargetGoalOccurrencesExcludedByProfileSelector + projected,
  } }
}
const lowerAccelerationTargets = [film.skillGoalId, film.deckGoalId, film.goalId]
const lowerHandover = ['bw', 'by', 'sn', 'st']
for (const path of lowerAuthorities) {
  const view = normalizeCompositionView(readJson(path))
  const { targetGoalIds } = collectCompositionProjectionRoleGoalIds(view.rootNodes, physicsAndMathGoalById)
  for (const id of lowerAccelerationTargets) assert.equal(targetGoalIds.has(id), path.endsWith('/de-by-seki.view.json'), path)
  assert.equal(targetGoalIds.has(handover.goalId), lowerHandover.some(land => path.endsWith(`/de-${land}-seki.view.json`)), path)
}
function withMotion(rule: BellMvRouteRule): BellMvRouteRule {
  const { metrics } = withCart(rule)
  const excluded = 'nationalTargetAtomicGoalOccurrencesExcludedByJurisdictionStageAuthority'
  const selected = 'nationalSelectedGoalOccurrencesExcludedByJurisdictionStageAuthority'
  const imported = 'nationalStageTargetGoalOccurrencesMaterializedFromFullExposure'
  const preparations = 'nationalPrerequisiteOnlyGoalOccurrencesImportedByJurisdictionStageAuthority'
  // The national Sek I and both full courses expose the new experiment.
  // Only BY retains it as a target. Both full courses also expose the handover.
  const outsideBY = lowerAuthorities.length - 1
  const projected = ACCELERATION_OCCURRENCES_PER_LAND
  return { ...rule, metrics: { ...metrics,
    [excluded]: metrics[excluded] + 3 * outsideBY * lowerAccelerationTargets.length
      + 2 * (lowerAuthorities.length - lowerHandover.length - 1)
      // The combined closing appears in both full courses, never in the lower stage.
      + 2 * lowerAuthorities.length,
    [selected]: metrics[selected] + 3 * outsideBY,
    [imported]: metrics[imported] + lowerHandover.length + 1,
    [preparations]: metrics[preparations] - 16,
    visibleSelectedAtomicGoalOccurrences: metrics.visibleSelectedAtomicGoalOccurrences + 2 * projected,
    visibleProfileSelectedAtomicGoalOccurrences: metrics.visibleProfileSelectedAtomicGoalOccurrences + projected,
    visibleProjectedRouteTargetGoalOccurrences: metrics.visibleProjectedRouteTargetGoalOccurrences + 2 * projected,
    visibleProjectedRouteTargetGoalOccurrencesExcludedByProfileSelector:
      metrics.visibleProjectedRouteTargetGoalOccurrencesExcludedByProfileSelector + projected,
  } }
}
// Each full national course adds the charge skill, its deck, the measured
// discharge and the flash. Only LK adds the differential equation exam.
// All of those stay out of Sek I in each of the 17 stage authorities.
const upperCircuitTargets = [DISCHARGE_ATLAS_TARGET, '3701f1c3-aa3d-59e9-8cfc-cac6df053f0c',
  DISCHARGE_TERMINALS[0], FLASH_TERMINAL_TASK]
const upperCircuitLk = [...upperCircuitTargets, DISCHARGE_TERMINALS[1]]
function withMotionAndCircuits(rule: BellMvRouteRule): BellMvRouteRule {
  const prior = withMotion(rule)
  const { metrics } = prior
  // Two further imports are required after the shared maths course.
  const preparations = 'nationalPrerequisiteOnlyGoalOccurrencesImportedByJurisdictionStageAuthority'
  const excluded = 'nationalTargetAtomicGoalOccurrencesExcludedByJurisdictionStageAuthority'
  return { ...prior, metrics: { ...metrics,
    [preparations]: metrics[preparations] + 2,
    [excluded]: metrics[excluded] + lowerAuthorities.length * (upperCircuitTargets.length + upperCircuitLk.length),
    requiredTerminalAutonomyGoals: metrics.requiredTerminalAutonomyGoals + 1,
    minimumRequiredTerminalAutonomyGoals: metrics.minimumRequiredTerminalAutonomyGoals + 1,
    visibleSelectedAtomicGoalOccurrences: metrics.visibleSelectedAtomicGoalOccurrences + RESISTANCE_ROUTE_OCCURRENCES,
    visibleProfileSelectedAtomicGoalOccurrences: metrics.visibleProfileSelectedAtomicGoalOccurrences + RESISTANCE_ROUTE_OCCURRENCES,
    visibleProjectedRouteTargetGoalOccurrences: metrics.visibleProjectedRouteTargetGoalOccurrences + RESISTANCE_ROUTE_OCCURRENCES,
  } }
}
// For each Land duration the lower-stage comparison starts with three national
// views. Count the new tasks exposed there and absent from the Land view.
const additionalExclusions = addedCourseTasks.reduce((count, { taskId, withdrawn, courses }) => {
  const lands = physicsApplicabilityReport.goals.find(row => row.goalId === taskId)!.compiledApplicability.jurisdiction ?? []
  assert(lands.length || withdrawn, taskId)
  const scopes = activeDurationPolicy.decisions.filter(row => row.jurisdiction && lands.includes(row.jurisdiction))
  return count + scopes.length * courses.length
}, 0)
// "Fortschreitende ebene Transversalwellen und Momentanbilder beschreiben" is an
// LK goal by its tag. Its block moved to the LK, so the national GK no longer
// exposes it to any of the stage authorities.
const movedToAdvancedBlocks = ['158e1c19-7ccb-4c8c-931c-b685951ab161']
for (const goalId of movedToAdvancedBlocks) {
  assert.equal(physicsCourse.blocks.find(({ goalIds }) => goalIds.includes(goalId))?.level, 'L', goalId)
}
// "Erklären, warum Verschränkung allein keine Nachricht überträgt" is an LK goal of one Land.
// Its block is now an extension, which the national GK does not show, so the stage
// authority of that Land no longer has to exclude it there.
const movedToExtensions = [MV_ENTANGLEMENT_ATLAS_GOAL_ID]
const extensionExclusions = movedToExtensions.reduce((count, goalId) => {
  assert.equal(physicsCourse.blocks.find(({ goalIds }) => goalIds.includes(goalId))?.level, 'X', goalId)
  const lands = physicsApplicabilityReport.goals.find(row => row.goalId === goalId)!.compiledApplicability.jurisdiction
  assert(lands?.length, goalId)
  return count + activeDurationPolicy.decisions.filter(row => row.jurisdiction && lands.includes(row.jurisdiction)).length
}, 0)
assert.equal(extensionExclusions, 1)
// The goals no Land places yet stand in the national full courses only, so every
// lower-stage authority leaves them out there.
const exclusionsOf = (goalIds: string[]) => goalIds.reduce((count, goalId) => {
  const level = physicsCourse.blocks.find(({ goalIds }) => goalIds.includes(goalId))?.level
  assert(level, goalId)
  // Bavaria does not apply the goals on air resistance, sources and advice, nor seven of the nine goals of grade 10,
  // so its projections never contain them.
  const bavaria = rawGoalById.get(goalId)?.applicability?.jurisdiction?.includes('DE-BY')
  const authorities = lowerAuthorities.length - (bavaria ? 0 : 1)
  return count + authorities * ['seki', 'gk', 'lk'].filter(profile => courseLevels[profile].includes(level)).length
}, 0)
const nationalGoalExclusions = exclusionsOf(NATIONAL_COURSE_ONLY_GOAL_IDS)
const gradeTenExclusions = exclusionsOf(GRADE_10_COURSE_GOAL_IDS)
assert.deepEqual([nationalGoalExclusions, gradeTenExclusions], [863, 438])
assert(!rawGoalById.get(AIR_RESISTANCE_GOAL_ID)?.applicability?.jurisdiction?.includes('DE-BY'))
// Bavaria now holds measuring mass and the magnetic poles as preparations of its lower stage.
// Its authority therefore leaves them out of the three national views. The older task on
// lines of action no longer applies there and needs no exclusion.
const bavarianPreparations = ['af0e2efb-f634-5f2d-abea-b2e1a67a2894', 'f778a659-1467-4aa7-97b2-bed78c530634']
const bavarianFormerTask = '449d9732-a869-5126-8879-564da5c3d263'
for (const goalId of [...bavarianPreparations, bavarianFormerTask]) {
  assert(!rawGoalById.get(goalId)?.applicability?.jurisdiction?.includes('DE-BY'), goalId)
}
const lowerCourseExclusions = 3 * bavarianPreparations.length
// The harmonic pendulum needs the graphical resolution of a weight. That goal therefore
// also applies in the Länder that do not name it: the three national views expose it
// there, and the stage authority of each of these Länder leaves it out.
const HARMONIC_PENDULUM_GOAL_ID = 'e8a2f235-3702-573a-a305-d13231acc501'
assert(rawGoalById.get(HARMONIC_PENDULUM_GOAL_ID)?.requires?.includes(GRAPHICAL_WEIGHT_GOAL_ID))
const landsNamingGraphicalWeight = rawGoalById.get(GRAPHICAL_WEIGHT_GOAL_ID)?.applicability?.jurisdiction
assert(landsNamingGraphicalWeight?.length === 5)
const widenedExclusions = 3 * activeDurationPolicy.decisions
  .filter(row => row.jurisdiction && !landsNamingGraphicalWeight.includes(row.jurisdiction)).length
assert.equal(widenedExclusions, 36)
// The older tasks from E1 to Q3 left the national GK and LK, and the Länder keep them. Those of grades 5 to 10 left the
// national lower stage as well. A lower stage of a Land that holds one now takes it from the full exposure. The others
// no longer have to leave it out.
// Some of them carry both course tags but stood in the national LK only: those that examine a goal of an LK block or of an
// extension, and the collection "Photonenmodell und Fotoeffekt", which belonged to the exercises of the LK.
const photonCollection = '22bdd29e-00d3-5d43-97d6-8b442b8bfc8c'
const advancedCourseGoals = new Set(physicsCourse.blocks.filter(({ level }) => level === 'L' || level === 'X').flatMap(({ goalIds }) => goalIds))
const withdrawnInCourses = [['GK', 'LK'], ['LK', 'GK']].flatMap(([course, other]) => [...withdrawnNationalTasks].filter(id => {
  const task = goalById.get(id)
  if (!task || (task.tags?.includes(other) && !task.tags.includes(course))) return false
  return course === 'LK' || (id !== photonCollection && !task.requires?.some(goalId => advancedCourseGoals.has(goalId)))
}))
const lowerCourseGoals = new Set(physicsCourse.blocks.filter(({ level }) => level === 'I').flatMap(({ goalIds }) => goalIds))
const upperCourseGoals = new Set(physicsCourse.blocks.filter(({ level }) => level !== 'I').flatMap(({ goalIds }) => goalIds))
const withdrawnInLowerStage = [...withdrawnNationalTasks].filter(id => {
  const requires = goalById.get(id)?.requires ?? []
  return requires.some(goalId => lowerCourseGoals.has(goalId)) && !requires.some(goalId => upperCourseGoals.has(goalId))
})
assert.equal(withdrawnInLowerStage.length, 72)
const withdrawnOccurrences = { held: 0, leftOut: 0 }
for (const path of lowerAuthorities) {
  const view = normalizeCompositionView(readJson(path))
  const { targetGoalIds } = collectCompositionProjectionRoleGoalIds(view.rootNodes, physicsAndMathGoalById)
  for (const id of [...withdrawnInCourses, ...withdrawnInLowerStage]) {
    const lands = physicsApplicabilityReport.goals.find(row => row.goalId === id)!.compiledApplicability.jurisdiction
    if (lands?.includes(view.scope.jurisdiction!)) withdrawnOccurrences[targetGoalIds.has(id) ? 'held' : 'leftOut'] += 1
  }
}
// Since 27 December 2026 three more older tasks have left the national courses and stay in the Länder: the joint outcomes
// for four pairs of settings in both courses (2 times 17 lower stages) and the two exam proposals A "Felder und Induktion"
// in the GK of every Land except Bavaria (2 times 16). No lower stage holds one of them.
const withdrawnBell = 2 * 17
// Since 28 December 2026 the older tasks of the extensions have left as well. All 70 stood in the national LK, one of them
// also in the GK. The lower stages hold six of them in eight places and no longer have to leave them out in the other 966.
const withdrawnExtensions = { held: 8, leftOut: 966 }
// One of them is the task on entanglement that only Mecklenburg-Vorpommern names. Its one lower stage left it out.
const withdrawnMv = 1
assert(withdrawnNationalTasks.has(bellMvRoute.goalIds.mv))
assert.deepEqual(withdrawnOccurrences, {
  held: 2391 + withdrawnExtensions.held, leftOut: 2310 + withdrawnBell + 2 * 16 + withdrawnExtensions.leftOut,
})
// Two counterexamples below take one LK task out of its course. The older task on interference patterns they were measured
// with has left the LK, so the closing task of the block that teaches its goal takes its part. It does not apply in Bavaria.
const formerControlTask = goalById.get(kk3aRoute.cause.goalId)!
assert(withdrawnNationalTasks.has(formerControlTask.id))
const controlBlocks = physicsCourse.blocks.filter(({ goalIds }) => formerControlTask.requires!.some(id => goalIds.includes(id)))
assert.equal(controlBlocks.length, 1)
const controlTaskId = controlBlocks[0].taskId!
const lowerStagesOf = (goalId: string) => {
  const lands = physicsApplicabilityReport.goals.find(row => row.goalId === goalId)!.compiledApplicability.jurisdiction ?? []
  return lowerAuthorities.filter(path => lands.includes(path.split('/').at(-1)!.slice(0, 5).toUpperCase())).length
}
const fewerControlPlaces = lowerStagesOf(formerControlTask.id) - lowerStagesOf(controlTaskId)
assert.equal(fewerControlPlaces, 1)
// Sek I has no upper-course choice. The three national views now expose
// the whole lower stage of each Land. Bind the measured changes separately
// from the earlier editions and keep every other metric exactly as before.
function withPhysicsCourse(rule: BellMvRouteRule, control?: 'noBell' | 'noMv' | 'interference' | 'both'): BellMvRouteRule {
  const { metrics } = withMotionAndCircuits(rule)
  const excluded = 'nationalTargetAtomicGoalOccurrencesExcludedByJurisdictionStageAuthority'
  const selected = 'nationalSelectedGoalOccurrencesExcludedByJurisdictionStageAuthority'
  const imported = 'nationalStageTargetGoalOccurrencesMaterializedFromFullExposure'
  const preparations = 'nationalPrerequisiteOnlyGoalOccurrencesImportedByJurisdictionStageAuthority'
  // The MV control loses three exposures, among them the one its extension takes from the GK.
  // The former quantum tag cannot
  // add 16 GK exposures back to the explicit, independently authored schedule.
  const tagControl = control === 'interference' || control === 'both'
  const extraExclusions = control === 'noMv' ? 3 : control === 'both' ? 16 : 0
  // The tasks on joint outcomes and on entanglement are themselves withdrawn: a control that leaves one of them out has nothing left to withdraw there.
  const leftOut = withdrawnOccurrences.leftOut - (control === 'noMv' ? withdrawnMv : control ? withdrawnBell : 0)
  return { status: tagControl ? 'fail' : rule.status, metrics: { ...metrics,
    [excluded]: metrics[excluded] - 1266 - extraExclusions + additionalExclusions + nationalGoalExclusions + widenedExclusions
      + lowerCourseExclusions - 3
      - lowerAuthorities.length * movedToAdvancedBlocks.length - (control === 'noMv' ? 0 : extensionExclusions)
      - leftOut + (tagControl ? fewerControlPlaces : 0),
    [selected]: metrics[selected] + 945 + widenedExclusions + 3 * (lowerAuthorities.length - 1) + lowerCourseExclusions
      + gradeTenExclusions,
    [imported]: metrics[imported] + 53 + withdrawnOccurrences.held,
    // In five Länder the lower stage swaps mathematical preparations: proportional and linear functions
    // go, the rectangle formula, quadrilaterals and the circle come. Together that is one less.
    [preparations]: metrics[preparations] + 26 - 1,
    nationalProjectionScopesWithInvalidExposureFamily: tagControl ? 2 : 0,
    visibleSelectedAtomicGoalOccurrences: metrics.visibleSelectedAtomicGoalOccurrences + SHARED_SEKI_ALL,
    visibleProfileSelectedAtomicGoalOccurrences: metrics.visibleProfileSelectedAtomicGoalOccurrences + SHARED_SEKI_SELECTED,
    visibleProjectedRouteTargetGoalOccurrences: metrics.visibleProjectedRouteTargetGoalOccurrences + SHARED_SEKI_ALL,
    visibleProjectedRouteTargetGoalOccurrencesExcludedByProfileSelector:
      metrics.visibleProjectedRouteTargetGoalOccurrencesExcludedByProfileSelector + SHARED_SEKI_LOCAL,
    uniqueProjectedRouteTargetsExcludedByProfileSelector: metrics.uniqueProjectedRouteTargetsExcludedByProfileSelector - 9,
  } }
}
assert.deepEqual(routeMetrics, withPhysicsCourse(bellMvSamples.bellAndMv.cqr104).metrics)

const w1VectorContexts = new Map(w1VectorMeasured.authorityContexts.map(row => [row.scope, row]))
assert.equal(w1VectorContexts.size, 51)
const importedRoleDelta = { removed: [] as string[], added: [] as string[] }
let previousImported = 0
let currentImported = 0
for (const { scope, previousImportedIds, currentImportedIds } of w1VectorContexts.values()) {
  assert.equal(new Set(previousImportedIds).size, previousImportedIds.length, scope)
  assert.equal(new Set(currentImportedIds).size, currentImportedIds.length, scope)
  previousImported += previousImportedIds.length
  currentImported += currentImportedIds.length
  importedRoleDelta.removed.push(...previousImportedIds.filter(id => !currentImportedIds.includes(id)).map(id => `${scope}>${id}`))
  importedRoleDelta.added.push(...currentImportedIds.filter(id => !previousImportedIds.includes(id)).map(id => `${scope}>${id}`))
}
assert.deepEqual([previousImported, currentImported], [210, 208])
assert.deepEqual([importedRoleDelta.removed.length, importedRoleDelta.added.length], [6, 4])
for (const kind of ['removed', 'added'] as const) {
  const tuples = w1VectorMeasured[kind]
  assert.deepEqual(importedRoleDelta[kind].sort(compareCodePoints),
    tuples.map(row => `${row.projectionScope}>${row.goalId}`).sort(compareCodePoints))
  for (const row of tuples) {
    assert.equal(row.viewId, 'de-de-gym-seki-physics')
    assert.equal(row.role, 'prerequisiteOnly')
    assert.deepEqual(row.targetBeforeAfter, [false, false])
    assert.equal(row.directRequiresPathsFromTargetsBefore.length > 0, kind === 'removed')
    assert.equal(row.directRequiresPathsFromTargetsAfter.length > 0, kind === 'added')
  }
}
assert.equal(w1VectorMeasured.contextsWithoutRemovedRequirements.length, 2)
for (const { projectionScope, activeTargetIds, testedGoalIds, removedIds, prerequisiteAtomsSha256 } of
  w1VectorMeasured.contextsWithoutRemovedRequirements) {
  const row = w1VectorContexts.get(projectionScope)!
  assert.equal(activeTargetIds.length, row.targetCount)
  assert.equal(sha256(JSON.stringify(activeTargetIds)), row.targetIdsSha256)
  assert(activeTargetIds.every(id => testedGoalIds.includes(id)))
  assert.deepEqual(removedIds, w1VectorMeasured.removed.filter(item => item.projectionScope === projectionScope)
    .map(item => item.goalId).sort(compareCodePoints))
  assert.equal(removedIds.length, 3)
  function prerequisites(landscape: SkillLandscape): Set<string> {
    const atoms = new Set<string>()
    for (const id of testedGoalIds) {
      const closure = collectWholeMaterialPrerequisiteClosure(landscape, id)
      assert.deepEqual([...closure.unresolvedReferences], [], id)
      closure.atomicGoalIds.forEach(goal => atoms.add(goal))
    }
    return atoms
  }
  // Recover the W1 graph by restoring only the former spectrum prerequisite.
  // In Bavaria only the harmonic wave drops out. Its other uses remain intact.
  const spectrum = '4a7cbe83-b694-57d3-85ce-1eeca418daaf'
  const wave = 'cb0ced6d-b7c1-5b7d-9922-8c394f6030e8'
  assert.deepEqual(rawGoalById.get(spectrum)?.requires, [
    '5c44b9ba-9b05-4774-95d5-073230d3fc4f', 'f2e42af5-67a6-477e-82ea-e65b09cc6cb3',
  ])
  const prior = prerequisites({
    ...preparationLandscape,
    goals: preparationLandscape.goals.map(goal => goal.id === spectrum ? { ...goal, requires: [wave] } : goal),
  })
  // In both measured contexts S1.07 replaces function evaluation with mean acceleration.
  // Reverse just this exchange to check the original digest. Compare the live sets below.
  const frozen = new Set(prior)
  // The lower secondary course of 25 Dec 2026 is named goal by goal and taken back first.
  const lowerCourse = lowerCourseChanges.contexts.find(change => change.projectionScope === projectionScope)
  assert(lowerCourse, projectionScope)
  for (const id of lowerCourse.added) assert(frozen.delete(id), `${projectionScope}: ${id}`)
  for (const id of lowerCourse.removed) { assert(!frozen.has(id), `${projectionScope}: ${id}`); frozen.add(id) }
  // Both historical lower stages reached negative powers before the common maths course.
  assert(!frozen.has(negativePowers), projectionScope)
  frozen.add(negativePowers)
  const mathOpening = '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'
  assert(!frozen.has(mathOpening) && mathGoalIds.has(mathOpening), projectionScope)
  frozen.add(mathOpening)
  // The Bavarian current-amplifier experiment still needs a lab record.
  // Presenting a result alone no longer imports that skill.
  if (projectionScope.endsWith('[DE-BY]')) {
    const documentation = 'ad62f563-4fee-5399-8d9c-03a214658aa9'
    assert(frozen.has(documentation) && rawGoalById.has(documentation), projectionScope)
  }
  const evaluateFunctions = 'c65ecabf-d00b-4e2d-99ae-b64692325ffb'
  assert(frozen.delete(film.skillGoalId), projectionScope)
  assert(!frozen.has(evaluateFunctions), projectionScope)
  frozen.add(evaluateFunctions)
  assert.equal(sha256(JSON.stringify([...frozen].sort(compareCodePoints))), prerequisiteAtomsSha256)
  assert.deepEqual(removedIds.filter(id => frozen.has(id)), [], projectionScope)
  assert.deepEqual(removedIds.filter(id => prior.has(id)), [], projectionScope)
  const current = prerequisites(preparationLandscape)
  assert.deepEqual(removedIds.filter(id => current.has(id)), [], projectionScope)
  if (projectionScope.endsWith('[DE-BY]')) assert(prior.delete(wave))
  assert.deepEqual(current, prior, projectionScope)
}
for (const [id, { before, after }] of Object.entries(w1VectorMeasured.causalDirectRequires)) {
  assert.deepEqual(w1VectorCatalog.physics.changed.find(row => row.id === id)?.before?.requires, before, id)
  assert.deepEqual(rawGoalById.get(id)?.requires, after, id)
}
assert.deepEqual(w1VectorRoute.choice.tasks.map(({ id }) => id).sort(compareCodePoints),
  ['4ea1b93f-2dba-59ac-87ab-29af6c55cc37', '7f83e25c-38f7-5ac2-8f9c-ec54eeef1026', 'dd99528a-bae5-5b78-89e6-c6092c927f8d'])
for (const task of w1VectorRoute.choice.tasks) {
  const exam = rawGoalById.get(task.id)?.examData as ExamData
  assert.equal(sha256(JSON.stringify(exam)), task.examDataSha256, task.id)
  assert(task.caseEvidence.trim())
  assert.equal(task.pathFrom68c90ba6[0], '68c90ba6-c438-463c-9a53-cf61062d416a')
  assert.equal(task.pathFrom68c90ba6.at(-1), task.id)
  assert.equal(exam.coveredGoalIds.includes(task.pathFrom68c90ba6[0]), task.declares68c90ba6InCoveredGoalIds)
  for (const [index, id] of task.pathFrom68c90ba6.slice(1).entries()) {
    assert((rawGoalById.get(id)?.requires as string[]).includes(task.pathFrom68c90ba6[index]), task.id)
  }
}
assert.equal(w1VectorRoute.learnerEffects.earnedResultsRetained, true)
assert.equal(w1VectorRoute.learnerEffects.assessmentPayloadsChanged, 0)
assert.deepEqual(w1VectorRoute.learnerEffects.catalogGoalsRetained,
  [...new Set(w1VectorMeasured.removed.map(({ goalId }) => goalId))].sort(compareCodePoints))
for (const id of w1VectorRoute.learnerEffects.catalogGoalsRetained) assert(mathGoalIds.has(id), id)

const legacyRouteProfile = routeProfileDefinitions.find(profile => profile.profileId === 'canonical-physics-sek1')!
const currentRouteProfile = createRouteProfiles(repoRoot).find(profile => profile.profileId === legacyRouteProfile.profileId)!
const currentPhysics = rawLandscape as unknown as SkillLandscape
{
  const catalog = loadCurrentCurriculumCatalog(liveVerificationInputs, repoRoot)
  const completeCatalog = requireCompleteCurrentCatalog(catalog.entries, catalog.sources).map(doc => doc as SkillLandscape)
  const upperProfile = createRouteProfiles(repoRoot).find(profile => profile.profileId === 'canonical-physics-sek2')!
  for (const { goalId, skillGoalId, deckGoalId } of motionExtensions) {
    assert(upperProfile.terminalAutonomyGoalIds?.includes(goalId))
    assert(!upperProfile.terminalAutonomyGoalIds?.includes(skillGoalId))
    assert(!upperProfile.terminalAutonomyGoalIds?.includes(deckGoalId))
  }
  assert(currentRouteProfile.terminalAutonomyGoalIds?.includes(RESISTANCE_TERMINAL))
  for (const id of DISCHARGE_TERMINALS) assert(upperProfile.terminalAutonomyGoalIds?.includes(id))
  assert(!upperProfile.terminalAutonomyGoalIds?.includes(FLASH_TERMINAL_TASK))
  // Check each side of the stage cut independently of the aggregate offsets.
  for (const [file, expected] of [
    ...lowerAuthorities.map(path => [path, []] as const),
    ['curricula/DE/Gymnasium/composition-views/physik/de-de-gym-physics-gk.view.json', upperCircuitTargets],
    ['curricula/DE/Gymnasium/composition-views/physik/de-de-gym-physics-lk.view.json', upperCircuitLk],
  ] as const) {
    const view = normalizeCompositionView(readJson(file))
    const { targetGoalIds } = collectCompositionProjectionRoleGoalIds(view.rootNodes, physicsAndMathGoalById)
    // Without a Land the closing task of its block examines this goal; the older task has left the course there.
    const national = file.includes('/de-de-gym-')
    assert(targetGoalIds.has(RESISTANCE_ATLAS_TARGET), file)
    assert.equal(targetGoalIds.has(RESISTANCE_CLOSING_TASK), national, file)
    assert.equal(targetGoalIds.has(RESISTANCE_TERMINAL), !national, file)
    assert.deepEqual(upperCircuitLk.filter(id => targetGoalIds.has(id)),
      expected.filter(id => !withdrawnNationalTasks.has(id)), file)
  }
  const ids = bellMvRoute.goalIds
  function measure(landscape: SkillLandscape, id: 'CQR-104' | 'CQR-203',
    compilation = applicabilityCompilation, missingTask?: string): BellMvRouteRule {
    const documents = completeCatalog.map(doc => doc.landscapeId === landscape.landscapeId ? landscape : doc)
    const result = evaluateRouteProfile(landscape, id === 'CQR-203' ? upperProfile : currentRouteProfile, compilation, documents)
    const rule = result.rules.find(row => row.id === id)!
    if (missingTask) {
      assert.deepEqual(rule.details, ['de-de-gym-physics-lk', 'de-de-gym-sekii-physics-lk'].map(view =>
        `Invalid national stage exposure family: ${view}: Missing national target: ${missingTask}`))
    }
    return { status: rule.status, metrics: rule.metrics ?? {} }
  }
  function excludeFromJurisdictions(goalIds: string[]) {
    const compilation = structuredClone(applicabilityCompilation)
    const goals = compilation.reports.find(row => row.landscapeId === currentPhysics.landscapeId)!.goals
    for (const id of goalIds) {
      const row = goals.find(goal => goal.goalId === id)!
      assert(row.compiledApplicability.jurisdiction?.length, id)
      row.compiledApplicability = { jurisdiction: [] }
    }
    return compilation
  }
  function withoutTerminal(goalIds: string[]) {
    const copy = structuredClone(currentPhysics)
    const cluster = copy.goals.find(goal => goal.id === ids.upperPracticeCluster)!
    for (const id of goalIds) assert(cluster.contains?.includes(id), id)
    cluster.contains = cluster.contains!.filter(id => !goalIds.includes(id))
    return copy
  }
  const withoutBell = excludeFromJurisdictions([ids.bell])
  const withoutMv = excludeFromJurisdictions([ids.mvUnderstanding, ids.mv])
  assert.deepEqual(measure(currentPhysics, 'CQR-104'), withPhysicsCourse(bellMvSamples.bellAndMv.cqr104))
  assert.deepEqual(measure(currentPhysics, 'CQR-104', withoutBell), withPhysicsCourse(bellMvSamples.baseline.cqr104, 'noBell'))
  assert.deepEqual(measure(currentPhysics, 'CQR-104', withoutMv), withPhysicsCourse(bellMvSamples.bell.cqr104, 'noMv'))

  // The historical counterfactuals passed under inherited placement. With
  // explicit courses, changing this LK task to GK must fail in both LK views.
  const withoutOwnTask = structuredClone(currentPhysics)
  const ownTask = withoutOwnTask.goals.find(goal => goal.id === controlTaskId)!
  assert(ownTask.tags!.includes('LK') && !ownTask.tags!.includes('GK'), ownTask.id)
  ownTask.tags = ownTask.tags!.map(tag => tag === 'LK' ? 'GK' : tag)
  assert.deepEqual(measure(withoutOwnTask, 'CQR-104', withoutBell, ownTask.id),
    withPhysicsCourse({ status: 'pass', metrics: kk3aRoute.metricsBefore }, 'interference'))
  const withGrundkurs = structuredClone(withoutOwnTask)
  const quantumTask = withGrundkurs.goals.find(goal => goal.id === k428Route.cause.goalId)!
  quantumTask.tags = [...k428Route.cause.tagsBefore]
  assert.deepEqual(measure(withGrundkurs, 'CQR-104', withoutBell, ownTask.id),
    withPhysicsCourse({ status: 'pass', metrics: k428Route.metricsBefore }, 'both'))

  // Both S1.06 extensions and the S1.07 handover remain complete in every historical Bell/MV counterexample.
  assert(upperProfile.terminalAutonomyGoalIds?.includes(handover.goalId))
  assert(upperProfile.terminalAutonomyGoalIds?.includes(motionClosingId))
  // Keep the six existing upper-stage tasks and check the new endpoints on both sides of the cut.
  // A former edition whose offer is closed ends no route on either side.
  const endsRoute = ({ taskId, withdrawn }: { taskId: string; withdrawn: boolean }) =>
    !withdrawn || rawGoalById.get(taskId)?.extendedData?.applicabilityProjection !== 'excluded'
  assert(addedCourseTasks.some(row => !endsRoute(row)))
  for (const row of addedCourseTasks) {
    assert.equal(currentRouteProfile.terminalAutonomyGoalIds?.includes(row.taskId), endsRoute(row) && row.level === 'I', row.taskId)
    assert.equal(upperProfile.terminalAutonomyGoalIds?.includes(row.taskId), endsRoute(row) && row.level !== 'I', row.taskId)
  }
  const courseTerminals = 6 + addedCourseTasks.filter(row => row.level !== 'I' && endsRoute(row)).length
  const addedTerminals = motionExtensions.length + 2 + DISCHARGE_TERMINALS.length + courseTerminals
  function withExtensions(rule: BellMvRouteRule): BellMvRouteRule {
    const { terminalAutonomyGoals, releasedCoverageCompleteExamData } = rule.metrics
    return { ...rule, metrics: { ...rule.metrics,
      terminalAutonomyGoals: terminalAutonomyGoals + addedTerminals,
      releasedCoverageCompleteExamData: releasedCoverageCompleteExamData + addedTerminals,
    } }
  }
  assert.deepEqual(measure(currentPhysics, 'CQR-203'), withExtensions(bellMvSamples.bellAndMv.cqr203))
  assert.deepEqual(measure(withoutTerminal([ids.mv]), 'CQR-203'), withExtensions(bellMvSamples.bell.cqr203))
  assert.deepEqual(measure(withoutTerminal([ids.bell]), 'CQR-203'), withExtensions(bellMvRoute.controls.bellAtFinalStep.cqr203))
  assert.deepEqual(measure(withoutTerminal([ids.bell, ids.mv]), 'CQR-203'), withExtensions(bellMvSamples.baseline.cqr203))
}

const legacySelectedGoalIds = currentPhysics.goals.filter(legacyRouteProfile.goalSelector).map(goal => goal.id)
const currentSelectedGoalIds = currentPhysics.goals.filter(currentRouteProfile.goalSelector).map(goal => goal.id)
assert(legacySelectedGoalIds.includes(film.skillGoalId))
assert(legacySelectedGoalIds.includes(RESISTANCE_ATLAS_TARGET))
// The nine goals of grade 10 of 27 Dec 2026 join the 103 earlier ones.
assert.equal(legacySelectedGoalIds.filter(id => id !== film.skillGoalId && id !== RESISTANCE_ATLAS_TARGET).length,
  103 + GRADE_10_COURSE_GOAL_IDS.length)
for (const id of GRADE_10_COURSE_GOAL_IDS) assert(legacySelectedGoalIds.includes(id), id)
assert(legacySelectedGoalIds.includes(AIR_RESISTANCE_GOAL_ID))
assert(legacySelectedGoalIds.includes(DIRECTED_QUANTITY_GOAL_ID))
for (const id of W1_ADDED_ATLAS_TARGET_IDS) assert(legacySelectedGoalIds.includes(id))
// The seven measurement methods move together to E1. Preserve their
// historic selector explicitly, then check every addition in the new course.
const reviewedRouteProfile = createRouteProfiles(repoRoot, {
  readText: path => {
    const raw = readFileSync(path, 'utf8')
    return path.includes('/de-de-gym-') ? physicsViewAtPathA(repoRoot, raw) : raw
  },
}).find(profile => profile.profileId === legacyRouteProfile.profileId)!
const reviewedSelectedGoalIds = currentPhysics.goals.filter(reviewedRouteProfile.goalSelector).map(goal => goal.id)
// These remain part of the shared QA scope, including the Land offers
// that still teach these methods during the lower stage.
const movedToE1 = [
  '8aff7aac-321b-5172-ac55-877876bfd2cd',
  'f6b1d812-ce8b-5852-b417-e6c29b533c7a',
  'b615830a-e8b0-5754-81e0-99da98343a8d',
  'f23fdfa9-38b6-5157-8301-ed302476c456',
  '75b9ca4c-178e-5df2-adc4-f7f78e9d28e5',
  '691c11d0-fa6a-5d2e-a19c-086e89c3c233',
  '72effc66-87f4-5f5e-8d36-1547677365fb',
]
for (const id of movedToE1) {
  assert(physicsCourse.blocks.some(block => block.level === 'E' && block.term === 'E1' && block.goalIds.includes(id)), id)
}
assert.deepEqual(
  [...reviewedSelectedGoalIds].sort(compareCodePoints),
  [...legacySelectedGoalIds, ...EXPECTED_PHYSICS_SEKI_ADDED_TARGET_OCCURRENCES.keys(),
    ...SEMICONDUCTOR_ADDED_SEKI_ROUTE_TARGET_IDS, ...movedToE1, 'd8b2b349-b83a-5225-a180-1afe205750cd',
  ].sort(compareCodePoints),
)
const addedToCommonSekI = [
  '0f6b798b-594e-5480-8c5f-95e2486a4d85',
  '25998fed-ea4d-4c3e-b606-e965b5d7f290',
  '58fc7852-722c-5a67-be6a-bfd1be0b527e',
  '7e719cc2-0866-5267-a252-e7e7ac0d03f1',
  '84ddb244-e560-592f-9d43-e84c801fe5b4',
  '982df2f3-e040-5f4b-b668-0fe05d994b29',
  'a12fddce-0215-58d9-bd91-21be8a960d25',
  'a6e48b88-51ed-5942-bdb8-8d2192652e0d',
  'aed9161b-ddc4-559c-be8f-baeeddf224f3',
  'af1c3116-5b55-55f5-86da-8c2cfe2c550c',
  'af5dfdbc-5fd6-5c3e-a81b-093cb7c14b93',
  'b3f3f4f7-b5cc-40e1-b57a-3d93649baa61',
  'bbee4c52-4e95-5529-990f-706aa99316a3',
  'ce14a7e7-7e2a-517f-a465-78ba3fbe414d',
]
assert.deepEqual([...currentSelectedGoalIds].sort(compareCodePoints),
  [...reviewedSelectedGoalIds, ...addedToCommonSekI].sort(compareCodePoints))
const resistanceRoutes = evaluateRouteProfile(currentPhysics, {
  ...currentRouteProfile, goalSelector: goal => goal.id === RESISTANCE_ATLAS_TARGET,
}, applicabilityCompilation).rules.find(rule => rule.id === 'CQR-104')!.metrics!
assert.equal(resistanceRoutes.evaluatedProjectionScopes, RESISTANCE_ROUTE_OCCURRENCES)
assert.equal(resistanceRoutes.visibleProfileSelectedAtomicGoalOccurrences, RESISTANCE_ROUTE_OCCURRENCES)
const addedTargetOccurrences = new Map([...EXPECTED_PHYSICS_SEKI_ADDED_TARGET_OCCURRENCES.keys()].map(goalId => {
  const measured = evaluateRouteProfile(currentPhysics, {
    ...currentRouteProfile, goalSelector: goal => goal.id === goalId,
  }, applicabilityCompilation).rules.find(rule => rule.id === 'CQR-104')!
  return [goalId, measured.metrics?.visibleProfileSelectedAtomicGoalOccurrences]
}))
assert.deepEqual(
  addedTargetOccurrences,
  EXPECTED_PHYSICS_SEKI_ADDED_TARGET_OCCURRENCES,
  'The 78 selected occurrences retain exactly the five reviewed targets across the expanded view inventory',
)
assert.equal([...addedTargetOccurrences.values()].reduce((sum, count) => sum + (count ?? 0), 0), 78)
assert.equal(
  routeMetrics.visibleProjectedRouteTargetGoalOccurrences,
  EXPECTED_PHYSICS_SEKI_PROJECTED_ROUTE_TARGET_OCCURRENCES,
  'Physics Sek-I CQR-104 must count every resolved learner-facing target occurrence',
)
assert.equal(
  routeMetrics.visibleProfileSelectedAtomicGoalOccurrences,
  EXPECTED_PHYSICS_SEKI_PROFILE_SELECTED_TARGET_OCCURRENCES,
)
assert.equal(
  routeMetrics.visibleProjectedRouteTargetGoalOccurrencesExcludedByProfileSelector,
  EXPECTED_PHYSICS_SEKI_PROFILE_SELECTOR_EXCLUDED_OCCURRENCES,
  'The profile selector diagnostic must retain every remaining tag/phase mismatch after the five-target correction',
)
assert.equal(
  routeMetrics.uniqueProjectedRouteTargetsExcludedByProfileSelector,
  EXPECTED_PHYSICS_SEKI_PROFILE_SELECTOR_EXCLUDED_UNIQUE_GOALS,
)
assert.equal(
  (routeMetrics.visibleProfileSelectedAtomicGoalOccurrences ?? 0)
    + (routeMetrics.visibleProjectedRouteTargetGoalOccurrencesExcludedByProfileSelector ?? 0),
  routeMetrics.visibleProjectedRouteTargetGoalOccurrences,
)
assert.equal(
  routeMetrics.visibleSelectedAtomicGoalOccurrences,
  routeMetrics.visibleProjectedRouteTargetGoalOccurrences,
  'Every projected route target occurrence must enter the route checks',
)
assert.equal(
  routeMetrics.visibleProjectedRouteTargetGoalOccurrencesExcludedFromRouteChecks,
  0,
  'CQR-104 must fail closed if any projected route target escapes route checks',
)
for (const suffix of [
  'EffectiveMotivationRoute',
  'DirectMotivationRoute',
  'EffectiveTerminalRoute',
  'DirectTerminalRoute',
] as const) {
  assert.equal(
    routeMetrics[`profileSelectorExcludedGoalOccurrencesMissing${suffix}`],
    routeMetrics[`visibleSelectedGoalOccurrencesMissing${suffix}`],
    `Known Physics Sek-I projection-local ${suffix} failures must not be removed by profile preselection`,
  )
}
const hasProjectionRouteFailure = [
  'visibleSelectedGoalOccurrencesMissingEffectiveMotivationRoute',
  'visibleSelectedGoalOccurrencesMissingDirectMotivationRoute',
  'visibleSelectedGoalOccurrencesMissingEffectiveTerminalRoute',
  'visibleSelectedGoalOccurrencesMissingDirectTerminalRoute',
].some((metric) => (routeMetrics[metric] ?? 0) > 0)
assert.equal(
  routeProjectionRule.status,
  hasProjectionRouteFailure ? 'fail' : 'pass',
  'Physics Sek-I CQR-104 status must reflect all projection-local route failures',
)

const forceWarningRoot = 'curricula/DE/Gymnasium/quality/learning-units/physics-e2-forces-20261126-w1/routes/applicability'
assert.equal(sha256(readFileSync(resolve(repoRoot, forceWarningRoot, 'check-current.kb5-kg4.mts'), 'utf8')),
  '95e87b5f71fb33c05f65b8982f5d8438831e50f4673d4072831f7df577c7fb92')
assert.equal(sha256(readFileSync(resolve(repoRoot, forceWarningRoot, 'warning-review.kb5-kg4.actual.json'), 'utf8')),
  '038bbf9fcf54b3109dd0a83e3233ffe4b64336a0fb1b04ecd15bc9ef53ab31a3')
assert.equal(sha256(readFileSync(resolve(repoRoot, forceWarningRoot, 'verify-final.kb5-kg4-arrow.mts'), 'utf8')),
  '292b72d177f4d35316e7aa4136be1c85c7d24463f5a24cca7e02a7dcbb2f9364')
assert.equal(sha256(readFileSync(resolve(repoRoot, forceWarningRoot, 'verification-inputs.kb5-kg4-arrow.actual.json'), 'utf8')),
  '63f64c1bb4f148dfcee253ba230838b68dc78685baf9cd00e4fe29c45ea9410c')
assert.equal(sha256(readFileSync(resolve(repoRoot, forceWarningRoot, 'verification.kb5-kg4-arrow.actual.json'), 'utf8')),
  '08f962c4a687719e65f4452750ff75282b8ca3e12ec1b3b0c0080837e2dc7173')
// Maintained successor of the sealed V5 verifier
// (physics-e2-forces-20261126-w1/assessments/v5/verify-current.mts, bound by
// its digest and no longer executed, because it binds the total of 877 ledger
// rows). Its sealed result stays a receipt; it holds for each of the two tasks
// while the task keeps its frozen digest. Present state, without a total: every
// semantic-kind decision carries the fingerprint of its current goal.
const forceTaskRoot = 'curricula/DE/Gymnasium/quality/learning-units/physics-e2-forces-20261126-w1/assessments/v5'
for (const [file, digest] of [
  ['verify-current.mts', '40b041dd88485af1189c308302d56727c651eff5d80af0ea5578d646a554a119'],
  ['native-material-checks.actual.json', 'e6fdee38b0830a27fa9910d2e897e516029801cf4393b652242b787c547f86bf'],
  ['content-acceptance.actual.json', '2f80ef3a5f13c8187628d27db1c0e0e40ba595ce3c9c00495909df09e781cfaf'],
] as const) assert.equal(w1Digest(readFileSync(resolve(repoRoot, forceTaskRoot, file))), digest, file)
const sealedForceTasks = readJson<{
  status: string; independentCriterionRatingsVerified: number; nativeSemanticRowsVerified: number
  tasks: Array<{ key: string; assessmentGoalId: string; assetBindings: EvidenceFile[] }>
}>(`${forceTaskRoot}/native-material-checks.actual.json`)
assert.equal(sealedForceTasks.status, 'PASS')
assert.equal(sealedForceTasks.independentCriterionRatingsVerified, 240)
assert.equal(sealedForceTasks.nativeSemanticRowsVerified, 877)
const forceTaskContent = readJson<{ finalAssessments: Array<{ key: string; assessmentGoalId: string; releasedPayload: EvidenceFile }> }>(
  `${forceTaskRoot}/content-acceptance.actual.json`)
assert.deepEqual(forceTaskContent.finalAssessments.map(({ key, assessmentGoalId }) => ({ key, assessmentGoalId })),
  sealedForceTasks.tasks.map(({ key, assessmentGoalId }) => ({ key, assessmentGoalId })))
const w1FrozenPhysicsDigests = new Map(w1GoalIndex.physics.rows)
function checkW1ForceTasks(keptPhysicsRows: ReadonlyMap<string, unknown>,
  decisions: ReadonlyArray<SemanticKindDecision>, goalsById: ReadonlyMap<string, Record<string, unknown>>): string[] {
  const kept: string[] = []
  for (const entry of forceTaskContent.finalAssessments) {
    const released = readFileSync(resolve(repoRoot, entry.releasedPayload.path))
    assert.equal(w1Digest(released), entry.releasedPayload.sha256, entry.releasedPayload.path)
    assert.equal(w1RowDigest(JSON.parse(released.toString('utf8'))), w1FrozenPhysicsDigests.get(entry.assessmentGoalId),
      `${entry.key}: the frozen index holds the released task`)
    if (!keptPhysicsRows.has(entry.assessmentGoalId)) continue
    kept.push(entry.key)
    for (const asset of sealedForceTasks.tasks.find(row => row.assessmentGoalId === entry.assessmentGoalId)!.assetBindings) {
      assert.equal(w1Digest(readFileSync(resolve(repoRoot, asset.path))), asset.sha256, asset.path)
    }
  }
  for (const decision of decisions) {
    const goal = goalsById.get(decision.goalId)
    assert(goal, `obsolete semantic-kind decision ${decision.goalId}`)
    assert.equal(decision.sourceFingerprint, fingerprintSemanticKindSourceGoal(goal as Parameters<typeof fingerprintSemanticKindSourceGoal>[0]),
      `${decision.goalId}: semantic-kind fingerprint of the current goal`)
  }
  return kept
}
const w1ForceTasksKept = checkW1ForceTasks(w1PhysicsRows.kept, ledger.decisions,
  rawGoalById as ReadonlyMap<string, Record<string, unknown>>)
const w1VectorWarningPath = 'curricula/DE/Gymnasium/quality/learning-units/math-planar-vector-ladder-20261128-v1/goal-book-w1-applicability.actual.json'
assert.equal(sha256(readFileSync(resolve(repoRoot, w1VectorWarningPath), 'utf8')), '3e08211fb2558b35d3dbb4c485ccbe360ec3b90579a0400e6e58f38042fa7e4f')
type W1WarningResult = {
  status: string; mode: string; views: number; ownAcceptedKeys: string[]; offers: { KB: number; KG: number }
  negativeControls: number; priorRows: number; registryRows: number; GAccepted: boolean
  physicsRawWarnings: number; physicsActiveWarnings: number
}
type W1WarningOffer = {
  goalId: string; currentGoalJsonStringifySha256: string; compiledJurisdictions: string[]
  offeredViewIds: string[]; exactWarning: unknown; exactWarningKey: string
}
const w1VectorWarning = readJson<{
  schemaVersion: number; predecessor: EvidenceFile; sealedManifest: EvidenceFile; previousCompilation: EvidenceFile
  catalogEvidence: EvidenceFile; atlasEvidence: EvidenceFile; cqr104Evidence: EvidenceFile
  exactSealedInputs: Array<{ previous: EvidenceFile; current: EvidenceFile }>
  exactCompilationInputs: Array<{ previous: EvidenceFile; current: EvidenceFile }>
  previousNativeResult: W1WarningResult; currentNativeResult: W1WarningResult; scopedOffers: W1WarningOffer[]
  registryTransition: {
    previous: EvidenceFile; current: EvidenceFile; previousRowCount: number; currentRowCount: number
    retainedPrefixBytes: number; retainedPrefixSha256: string; retainedRowsSha256: string
    addedMathRow: { goalId: string; landscapeId: string; evidence: {
      reviewPath: string; reviewFileSha256: string; humanApproval: boolean } }
  }
}>(w1VectorWarningPath)
assert.equal(w1VectorWarning.schemaVersion, 1)
const warningBinding = (path: string): EvidenceFile => ({ path,
  sha256: createHash('sha256').update(readFileSync(resolve(repoRoot, path))).digest('hex') })
assert.deepEqual(w1VectorWarning.predecessor, warningBinding(`${forceWarningRoot}/verification.kb5-kg4-arrow.actual.json`))
assert.deepEqual(w1VectorWarning.sealedManifest, warningBinding(`${forceWarningRoot}/verification-inputs.kb5-kg4-arrow.actual.json`))
assert.deepEqual(w1VectorWarning.previousCompilation, warningBinding(`${forceWarningRoot}/current-offer.kb5-kg4.actual.json`))
assert.deepEqual(w1VectorWarning.catalogEvidence, { path: w1VectorCatalogPath, sha256: w1VectorCatalogSha })
assert.deepEqual(w1VectorWarning.atlasEvidence, warningBinding(w1VectorAtlasPath))
assert.deepEqual(w1VectorWarning.cqr104Evidence, warningBinding(w1VectorRoutePath))
const oldW1Warning = readJson<{
  envelope: { nativeCompilationInputBindings: number; sealedInputBindings: number; priorRegistryBytesRetained: boolean }
  nativeResult: W1WarningResult
}>(w1VectorWarning.predecessor.path)
assert.equal(oldW1Warning.envelope.sealedInputBindings, 115)
assert.equal(oldW1Warning.envelope.nativeCompilationInputBindings, 117)
assert.equal(oldW1Warning.envelope.priorRegistryBytesRetained, true)
const sealedW1Warning = readJson<{ bindings: EvidenceFile[] }>(w1VectorWarning.sealedManifest.path)
const previousW1WarningCompilation = readJson<{ inputs: EvidenceFile[]; registry: EvidenceFile }>(w1VectorWarning.previousCompilation.path)
assert.equal(w1VectorWarning.exactSealedInputs.length, oldW1Warning.envelope.sealedInputBindings)
assert.equal(w1VectorWarning.exactCompilationInputs.length, oldW1Warning.envelope.nativeCompilationInputBindings)
assert.deepEqual(w1VectorWarning.exactSealedInputs.map(({ previous }) => previous), sealedW1Warning.bindings)
assert.deepEqual(w1VectorWarning.exactCompilationInputs.map(({ previous }) => previous), previousW1WarningCompilation.inputs)
for (const { previous, current } of [...w1VectorWarning.exactSealedInputs, ...w1VectorWarning.exactCompilationInputs]) {
  assert.equal(current.path, previous.path)
}
const currentW1WarningRegistry = w1VectorWarning.registryTransition
assert.equal(currentW1WarningRegistry.current.path, 'docs/qa-ci/applicability-accepted-warnings.json')
assert.deepEqual(currentW1WarningRegistry.previous, previousW1WarningCompilation.registry)
assert.deepEqual([currentW1WarningRegistry.previousRowCount, currentW1WarningRegistry.currentRowCount], [131, 132])
assert.equal(sha256(JSON.stringify(currentW1WarningRegistry.addedMathRow)), v1CorrectionW1.drawingWarning.previousRowSha256)
const currentDrawingWarning = { ...currentW1WarningRegistry.addedMathRow,
  evidence: { ...currentW1WarningRegistry.addedMathRow.evidence, ...v1CorrectionW1.drawingWarning.evidenceUpdates } }
assert.equal(sha256(JSON.stringify(currentDrawingWarning)), v1CorrectionW1.drawingWarning.currentRowSha256)
// Goal-scoped: the registry keeps its retained prefix, its 131 retained rows and
// the three W1 row digests; no file hash and no total, so later rows are unbound.
const w1RegistryRows: W1RegistryRows = {
  retainedPrefixBytes: currentW1WarningRegistry.retainedPrefixBytes,
  retainedPrefixSha256: currentW1WarningRegistry.retainedPrefixSha256,
  retainedRowCount: currentW1WarningRegistry.previousRowCount,
  retainedRowsSha256: currentW1WarningRegistry.retainedRowsSha256,
  addedRowSha256s: [v1CorrectionW1.drawingWarning.currentRowSha256,
    ...v1CorrectionW1.addedJurisdictionWarnings.map(({ rowSha256 }) => rowSha256)],
}
const w1WarningRegistryBytes = readFileSync(resolve(repoRoot, currentW1WarningRegistry.current.path))
assertW1RegistryRows(w1WarningRegistryBytes, w1RegistryRows)
const w1WarningRegistry = readJson<{ acceptedWarnings: Array<{ goalId: string; code: string }> }>(currentW1WarningRegistry.current.path)
assert.deepEqual(w1WarningRegistry.acceptedWarnings[currentW1WarningRegistry.previousRowCount], currentDrawingWarning)
const jurisdictionWarnings = w1WarningRegistry.acceptedWarnings.slice(currentW1WarningRegistry.currentRowCount,
  currentW1WarningRegistry.currentRowCount + v1CorrectionW1.addedJurisdictionWarnings.length)
assert.deepEqual(jurisdictionWarnings.map(row => row.goalId).sort(compareCodePoints),
  ['06194412-59dc-5768-96e0-71ca206b473c', 'bffb05f4-9887-54d8-99f0-5ec670e8e04c'])
assert.deepEqual(jurisdictionWarnings.map(row => ({ goalId: row.goalId, code: row.code, rowSha256: sha256(JSON.stringify(row)) })),
  v1CorrectionW1.addedJurisdictionWarnings.map(({ goalId, code, rowSha256 }) => ({ goalId, code, rowSha256 })))
for (const { code, evidence } of v1CorrectionW1.addedJurisdictionWarnings) {
  assert.equal(code, 'APV-203')
  assert.deepEqual(warningBinding(evidence.path), evidence)
}
assert.equal(currentW1WarningRegistry.addedMathRow.landscapeId, mathLandscape.landscapeId)
assert.equal(currentW1WarningRegistry.addedMathRow.goalId, 'f9e8fbc1-7a1a-5492-a74e-8147ebfa1cf8')
assert.equal(currentW1WarningRegistry.addedMathRow.evidence.humanApproval, false)
assert.equal(warningBinding(currentDrawingWarning.evidence.reviewPath).sha256, currentDrawingWarning.evidence.reviewFileSha256)
const oldW1WarningReview = readJson<{
  humanApproval: boolean; newSubjectOrTaskApprovalClaimed: boolean; decisions: W1WarningOffer[]
}>(`${forceWarningRoot}/warning-review.kb5-kg4.actual.json`)
assert.equal(oldW1WarningReview.humanApproval, false)
assert.equal(oldW1WarningReview.newSubjectOrTaskApprovalClaimed, false)
assert.equal(w1VectorWarning.scopedOffers.length, 2)
for (const measured of w1VectorWarning.scopedOffers) {
  const earlier = oldW1WarningReview.decisions.find(row => row.goalId === measured.goalId)!
  for (const key of ['currentGoalJsonStringifySha256', 'compiledJurisdictions', 'offeredViewIds',
    'exactWarning', 'exactWarningKey'] as const) {
    assert.deepEqual(measured[key], earlier[key], measured.goalId)
  }
}
assert.deepEqual(w1VectorWarning.previousNativeResult, oldW1Warning.nativeResult)
assert.deepEqual(w1VectorWarning.currentNativeResult, { ...oldW1Warning.nativeResult, registryRows: 132 })
// The replay of the sealed W1 verifier ended with the goal-scoped reading; the
// sealed envelope and result above stay bound as receipts.
// Maintained successor of check-current.kb5-kg4.mts --mode=verify (the sealed
// script stays bound by its digest above and is no longer executed, because it
// binds 90 views and the registry total). For each of the two W1 tasks: the
// offers in the sealed source views, the compiled jurisdictions, the exact
// APV-201 warning, its single registry row and five countermodels. A task that
// no longer has its reviewed digest has left the proof; views outside the
// sealed source decisions and new goals are unbound.
const w1WarningTaskIds = { KB: 'd513289a-80a3-5e48-95d3-5791736cddba', KG: '4af06e7e-c566-566d-bc99-53ada98fbf0e' } as const
type W1WarningLabel = keyof typeof w1WarningTaskIds
const w1WarningPhysicsId = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
const w1WarningSourcePath = 'curricula/DE/Gymnasium/quality/learning-units/physics-e2-forces-20261126-w1/source-roles/active-bg-v5/source-decisions.actual.json'
assert.equal(w1Digest(readFileSync(resolve(repoRoot, w1WarningSourcePath))), 'e346d64967c61d032cfbf325205dccfd66a3e89a2c6cadaeb37170e2ca6f83aa')
const w1WarningSource = readJson<{ views: Array<{ viewId: string
  placements: Array<{ assessmentGoalId: string; assessmentOffered: boolean }> }> }>(w1WarningSourcePath)
const w1SealedSourceViewIds = new Set(w1WarningSource.views.map(view => view.viewId))
const w1DesiredOffers = (label: W1WarningLabel) => w1WarningSource.views.filter(view => view.placements.some(placement =>
  placement.assessmentGoalId === w1WarningTaskIds[label] && placement.assessmentOffered)).map(view => view.viewId).sort()
const w1WarningKey = (finding: { code: string; landscapeId: string; goalId?: string; dimension?: string; value?: string }) =>
  [finding.code, finding.landscapeId, finding.goalId ?? '', finding.dimension ?? '', finding.value ?? ''].join('|')
const w1CatalogPaths = readdirSync(resolve(repoRoot, 'curricula/DE/Gymnasium/canonical')).filter(name => name.endsWith('.json'))
  .sort().map(name => `curricula/DE/Gymnasium/canonical/${name}`)
type W1CatalogDoc = { landscapeId: string; goals: Array<Record<string, unknown> & { id: string }> }
type CompositionViewDocument = { viewId: string; rootNodes: CompositionViewNode[]
  scope: { courseProfile?: string; jurisdiction?: string; durationModel?: string } }
function w1WarningOfferFlags(prepared: ReturnType<typeof prepareLandscapeEntries>,
  goals: ReadonlyMap<string, { contains?: readonly string[] }>, view: CompositionViewDocument): Record<W1WarningLabel, boolean> {
  const roles = collectCompositionProjectionRoleGoalIds(view.rootNodes, goals)
  const projected = applyCompositionViewProjection(prepared, view).find(entry => entry.meta.landscapeId === w1WarningPhysicsId)!
  const visible = new Set(projected.goals.flatMap(goal => goal.contains ?? []))
  const filters = [view.scope.courseProfile, view.scope.jurisdiction, view.scope.durationModel].filter((value): value is string => Boolean(value))
  return Object.fromEntries((Object.keys(w1WarningTaskIds) as W1WarningLabel[]).map(label => [label,
    roles.targetGoalIds.has(w1WarningTaskIds[label]) && visible.has(w1WarningTaskIds[label])
      && goalMatchesFilters(goals.get(w1WarningTaskIds[label]) as Parameters<typeof goalMatchesFilters>[0], filters)])) as Record<W1WarningLabel, boolean>
}
type W1WarningControl = 'current' | 'withoutOverride' | 'withoutBoundary' | 'explicitWidening'
function compileW1WarningTask(docs: readonly W1CatalogDoc[], label: W1WarningLabel, control: W1WarningControl = 'current') {
  const copies = structuredClone(docs) as W1CatalogDoc[]
  const goal = copies.find(doc => doc.landscapeId === w1WarningPhysicsId)!.goals.find(row => row.id === w1WarningTaskIds[label]) as unknown as
    Record<string, unknown> & { applicability: { jurisdiction: string[] }; extendedData: Record<string, unknown> & {
      applicabilityOverrides?: { jurisdiction: string[] } } }
  if (control === 'withoutOverride') delete goal.extendedData.applicabilityOverrides
  if (control === 'withoutBoundary') delete goal.extendedData.applicabilityMappingInheritance
  if (control === 'explicitWidening') {
    const extra = label === 'KB' ? 'DE-BW' : 'DE-HE'
    goal.applicability.jurisdiction = [...goal.applicability.jurisdiction, extra].sort()
    goal.extendedData.applicabilityOverrides!.jurisdiction = [...goal.extendedData.applicabilityOverrides!.jurisdiction, extra].sort()
  }
  const report = buildApplicabilityCompilation(copies.map((landscape, index) => ({ file: resolve(repoRoot, w1CatalogPaths[index]),
    landscape: landscape as unknown as SkillLandscape }))).reports.find(row => row.landscapeId === w1WarningPhysicsId)!
  const compiled = report.goals.find(row => row.goalId === goal.id)!
  return { goal, findings: report.findings.filter(row => row.goalId === goal.id),
    compiledJurisdictions: compiled.compiledApplicability.jurisdiction ?? [],
    physicsWarnings: report.findings.filter(row => row.severity === 'warning') }
}
const w1BoundedAccept = (warning: { code: string; landscapeId: string; goalId?: string; message: string }, goal: unknown,
  compiled: readonly string[], offers: readonly string[], decision: W1WarningOffer) =>
  w1WarningKey(warning) === decision.exactWarningKey && warning.message === (decision.exactWarning as { message: string }).message
  && sha256(JSON.stringify(goal)) === decision.currentGoalJsonStringifySha256
  && JSON.stringify(compiled) === JSON.stringify(decision.compiledJurisdictions) && JSON.stringify(offers) === JSON.stringify(decision.offeredViewIds)
const w1CatalogDocs = w1CatalogPaths.map(path => readJson<W1CatalogDoc>(path))
const w1Prepared = prepareLandscapeEntries(w1CatalogDocs as unknown as SkillLandscape[])
const w1PreparedGoals = new Map(w1Prepared.flatMap(entry => entry.goals.map(goal => [goal.id, goal])))
const w1PhysicsViewSources = readdirSync(resolve(repoRoot, COMPOSITION_VIEW_DIRECTORY)).filter(name => name.endsWith('.view.json')).sort()
  .map(name => readJson<CompositionViewDocument>(`${COMPOSITION_VIEW_DIRECTORY}/${name}`))
const w1OfferFlagsByView = new Map(w1PhysicsViewSources.map(view => [view.viewId, w1WarningOfferFlags(w1Prepared, w1PreparedGoals, view)]))
// The sealed source decisions and their APV-201 registry rows are tested
// against the earlier national views, which offered neither task. The live
// ones offer neither since 26 December 2026: each block of the common lower
// stage closes with its own task.
const w1ReviewedFlags = new Map(w1OfferFlagsByView)
for (const path of allPhysicsViewPaths.filter(p => p.includes('/de-de-gym-'))) {
  const before = reviewedPhysicsView(path) as CompositionViewDocument
  const flags = w1WarningOfferFlags(w1Prepared, w1PreparedGoals, before)
  assert.deepEqual(flags, { KB: false, KG: false }, path)
  assert.deepEqual(w1OfferFlagsByView.get(before.viewId), { KB: false, KG: false }, path)
  w1ReviewedFlags.set(before.viewId, flags)
}
const w1Offers = (label: W1WarningLabel) => [...w1ReviewedFlags].filter(([viewId, flags]) =>
  flags[label] && w1SealedSourceViewIds.has(viewId)).map(([viewId]) => viewId).sort()
const w1WarningRegistryRows = (JSON.parse(w1WarningRegistryBytes.toString('utf8')) as {
  acceptedWarnings: Array<{ goalId: string; landscapeId: string; evidence?: Record<string, unknown> }> }).acceptedWarnings
const w1WarningReviewPath = `${forceWarningRoot}/warning-review.kb5-kg4.actual.json`
let w1NegativeControls = 0
const w1WarningTasksLeft: string[] = []
const w1CurrentTaskCompilations: Array<ReturnType<typeof compileW1WarningTask>> = []
for (const label of Object.keys(w1WarningTaskIds) as W1WarningLabel[]) {
  const offers = w1Offers(label)
  assert.deepEqual(offers, w1DesiredOffers(label), `${label}: offers in the sealed source views`)
  const decision = oldW1WarningReview.decisions.find(row => row.goalId === w1WarningTaskIds[label])!
  const current = compileW1WarningTask(w1CatalogDocs, label)
  w1CurrentTaskCompilations.push(current)
  if (sha256(JSON.stringify(current.goal)) !== decision.currentGoalJsonStringifySha256) {
    w1WarningTasksLeft.push(label)
    continue
  }
  const warnings = current.findings.filter(row => row.severity === 'warning' && row.code === 'APV-201')
  assert.equal(warnings.length, 1, `${label}: exactly one APV-201 warning`)
  const [warning] = warnings
  assert(w1BoundedAccept(warning, current.goal, current.compiledJurisdictions, offers, decision), `${label}: exact disposition is stale`)
  const rows = w1WarningRegistryRows.filter(row => row.goalId === w1WarningTaskIds[label] && row.landscapeId === w1WarningPhysicsId)
  assert.equal(rows.length, 1, `${label}: one registry row`)
  assert.deepEqual(rows[0].evidence && {
    reviewPath: rows[0].evidence.reviewPath, reviewFileSha256: rows[0].evidence.reviewFileSha256,
    exactWarningKey: rows[0].evidence.exactWarningKey, currentGoalJsonStringifySha256: rows[0].evidence.currentGoalJsonStringifySha256,
    exactWarningMessage: rows[0].evidence.exactWarningMessage, exactOverrideJurisdictions: rows[0].evidence.exactOverrideJurisdictions,
    offeredViewIds: rows[0].evidence.offeredViewIds,
  }, {
    reviewPath: w1WarningReviewPath, reviewFileSha256: '038bbf9fcf54b3109dd0a83e3233ffe4b64336a0fb1b04ecd15bc9ef53ab31a3',
    exactWarningKey: decision.exactWarningKey, currentGoalJsonStringifySha256: decision.currentGoalJsonStringifySha256,
    exactWarningMessage: (decision.exactWarning as { message: string }).message,
    exactOverrideJurisdictions: (decision as W1WarningOffer & { authoredJurisdictions: string[] }).authoredJurisdictions,
    offeredViewIds: decision.offeredViewIds,
  }, `${label}: registry row`)
  assert(!w1BoundedAccept({ ...warning, message: `${warning.message} altered` }, current.goal, current.compiledJurisdictions, offers, decision))
  assert(!w1BoundedAccept({ ...warning, goalId: '77b44d13-4368-5950-a943-decb377c7302' }, current.goal, current.compiledJurisdictions, offers, decision))
  w1NegativeControls += 2
  for (const control of ['withoutOverride', 'withoutBoundary', 'explicitWidening'] as const) {
    const altered = compileW1WarningTask(w1CatalogDocs, label, control)
    const finding = altered.findings.find(row => row.code === 'APV-201') ?? { ...warning, code: 'APV-203' }
    assert(!w1BoundedAccept(finding, altered.goal, altered.compiledJurisdictions, offers, decision), `${label}: countermodel ${control}`)
    w1NegativeControls += 1
  }
}
// Present state, no totals: the registry keeps its 129 earlier rows, and no
// Physics warning is left unaccepted.
const w1PriorWarningRows = readJson<{ acceptedWarnings: unknown[] }>(`${forceWarningRoot}/accepted-warnings.predecessor.json`).acceptedWarnings
assert.deepEqual(w1WarningRegistryRows.slice(0, w1PriorWarningRows.length), w1PriorWarningRows)
// The harmonic pendulum of 24 Dec 2026 widens G beyond its five Länder. One review of its own
// explains that; the W1 lane still accepts nothing for G.
assert.deepEqual(
  w1WarningRegistryRows.filter(row => row.goalId === GRAPHICAL_WEIGHT_GOAL_ID)
    .map(row => (row as unknown as { evidence: { reviewPath: string } }).evidence.reviewPath),
  ['curricula/DE/Gymnasium/quality/learning-units/math-physics-m9-20261223-v1/applicability-review-20261224.json'],
  'only the review of the harmonic pendulum may accept the wider scope of the graphical weight resolution',
)
const w1AcceptedWarningKeys = new Set(w1WarningRegistryRows.map(row => w1WarningKey(row as unknown as Parameters<typeof w1WarningKey>[0])))
assert.deepEqual(w1CurrentTaskCompilations[0].physicsWarnings.filter(row => !w1AcceptedWarningKeys.has(w1WarningKey(row))), [],
  'no Physics applicability warning is left unaccepted')
const w1ReceiptResult = w1VectorWarning.currentNativeResult
assert.equal(w1ReceiptResult.status, 'PASS')
assert.deepEqual(w1ReceiptResult.ownAcceptedKeys, oldW1WarningReview.decisions.map(row => row.exactWarningKey))
assert.deepEqual(w1ReceiptResult.ownAcceptedKeys.map(key => key.split('|')[2]).sort(compareCodePoints),
  W1_ADDED_CATALOG_IDS.slice(2).sort(compareCodePoints))
assert.deepEqual(w1ReceiptResult.offers, { KB: w1DesiredOffers('KB').length, KG: w1DesiredOffers('KG').length })
assert.deepEqual(w1ReceiptResult.offers, { KB: 61, KG: 18 })
assert.equal(w1ReceiptResult.priorRows, w1PriorWarningRows.length)
assert.equal(w1ReceiptResult.priorRows, 129)
assert.equal(w1ReceiptResult.GAccepted, false)
assert.equal(w1NegativeControls, 5 * (2 - w1WarningTasksLeft.length))
assert.equal(w1ReceiptResult.negativeControls, 10)

// Controls of the goal-scoped W1 reading. The index controls use the frozen
// index and the receipts; the scored-payload and registry controls run on
// isolated fixtures, so a legitimate live change never trips them.
{
  const indexBytes = readFileSync(resolve(repoRoot, W1_GOAL_INDEX_PATH))
  const firstDigest = w1GoalIndex.physics.rows[0][1]
  const wrongDigest = Buffer.from(indexBytes.toString('utf8').replace(firstDigest, `${firstDigest.slice(0, -1)}${firstDigest.endsWith('0') ? '1' : '0'}`))
  assert.throws(() => parseW1GoalIndex(wrongDigest), /immutable evidence/u, 'a wrong index digest fails')
  const changedRow = w1VectorCatalog.physics.changed[0].id
  assert.throws(() => assertW1SectionMatchesReceipt({ ...w1GoalIndex.physics,
    rows: w1GoalIndex.physics.rows.map(([id, digest]) => [id, id === changedRow ? w1Digest(digest) : digest] as [string, string]) },
  w1VectorCatalog.physics, currentW1Binding(w1VectorCatalog.physics.current).sha256, v1CorrectionW1.goals),
  /index digest differs from the receipt/u, 'a wrong index digest of a changed row fails against its receipt')
}
{
  const fixtureId = (n: number) => `ffffffff-0000-4000-8000-00000000010${n}`
  const task = (n: number, text: string) => ({ id: fixtureId(n), examData: { taskContent: text, scoring: { maxPoints: 4 } } })
  const frozen = [task(1, 'A'), task(2, 'B'), task(3, 'C')]
  const frozenDigests = frozen.map(goal => [goal.id, w1RowDigest(goal.examData)!] as [string, string])
  const changed = [task(1, 'A, typeset'), task(2, 'B, typeset'), task(3, 'C')]
  const transition = (n: number) => ({ goalId: fixtureId(n), previousExamDataSha256: frozenDigests[n - 1][1],
    currentExamDataSha256: `sha256:${w1RowDigest(changed[n - 1].examData)}` })
  const scratch = mkdtempSync(join(tmpdir(), 'skillpilot-w1-successor-'))
  try {
    const write = (name: string, value: unknown) => {
      const path = join(scratch, name)
      writeFileSync(path, JSON.stringify(value))
      return { path, sha256: w1Digest(readFileSync(path)) }
    }
    const record = write('batch-record.json', { batch: 'fixture', tasks: [transition(1), transition(2)] })
    const entry = (n: number, successorRecord: { path: string; sha256: string }): W1ScoredSuccessor => ({
      goalId: fixtureId(n), frozenExamDataSha256: frozenDigests[n - 1][1],
      currentExamDataSha256: w1RowDigest(changed[n - 1].examData), successorRecord })
    assert.throws(() => assertW1ScoredPayloads(repoRoot, frozenDigests, changed, []),
      /changed without a successor record/u, 'a changed scored payload without pointer entry fails')
    assert.deepEqual(assertW1ScoredPayloads(repoRoot, frozenDigests, changed, [entry(1, record), entry(2, record)]),
      { unchanged: 1, successors: 2, unbound: 0 }, 'two valid successors pass together')
    const unrelated = { path: resolve(repoRoot, W1_GOAL_INDEX_PATH), sha256: w1Digest(readFileSync(resolve(repoRoot, W1_GOAL_INDEX_PATH))) }
    assert.throws(() => assertW1ScoredPayloads(repoRoot, frozenDigests, changed, [entry(1, record), entry(2, unrelated)]),
      /does not record the reviewed transition/u, 'an unrelated record cannot authorize a scored change')
    const namesOnly = write('names-only.json', { goalIds: [fixtureId(1), fixtureId(2)] })
    assert.throws(() => assertW1ScoredPayloads(repoRoot, frozenDigests, changed, [entry(1, record), entry(2, namesOnly)]),
      /does not record the reviewed transition/u, 'a record that only names the task cannot authorize its change')
    const otherTransition = write('other.json', [{ ...transition(2), currentExamDataSha256: w1RowDigest({ taskContent: 'other' }) }])
    assert.throws(() => assertW1ScoredPayloads(repoRoot, frozenDigests, changed, [entry(1, record), entry(2, otherTransition)]),
      /does not record the reviewed transition/u, 'a record of another transition of the task cannot authorize this one')
    assert.throws(() => assertW1ScoredPayloads(repoRoot, frozenDigests, frozen, [entry(1, record)]),
      /stale successor entry/u, 'a pointer entry for an unchanged payload fails')
    assert.equal(assertW1ScoredPayloads(repoRoot, frozenDigests, [...changed, task(4, 'D')], [entry(1, record), entry(2, record)]).unbound, 1,
      'a new task passes unbound')
  } finally {
    rmSync(scratch, { recursive: true, force: true })
  }
}
{
  const row = (n: number) => ({ code: 'APV-201', landscapeId: 'fixture', goalId: `fixture-${n}`, rationale: `row ${n}` })
  const serialize = (rows: unknown[]) => `${JSON.stringify({ version: 1, acceptedWarnings: rows }, null, 2)}\n`
  const retained = [0, 1, 2, 3].map(row)
  const added = [4, 5, 6].map(row)
  const previous = serialize(retained)
  const prefix = previous.slice(0, previous.lastIndexOf('\n  ]'))
  const expected: W1RegistryRows = { retainedPrefixBytes: Buffer.byteLength(prefix), retainedPrefixSha256: w1Digest(prefix),
    retainedRowCount: retained.length, retainedRowsSha256: w1Digest(JSON.stringify(retained)),
    addedRowSha256s: added.map(value => w1RowDigest(value)!) }
  const all = [...retained, ...added]
  assertW1RegistryRows(Buffer.from(serialize(all)), expected)
  assertW1RegistryRows(Buffer.from(`${serialize(all)}\n`), expected)
  assertW1RegistryRows(Buffer.from(serialize([...all, row(7)])), expected)
  for (const index of [1, retained.length, retained.length + added.length - 1]) {
    assert.throws(() => assertW1RegistryRows(Buffer.from(serialize(all.filter((_, position) => position !== index))), expected),
      /accepted-warnings registry keeps/u, `removing registry row ${index} fails`)
  }
  assertW1RegistryRows(Buffer.concat([w1WarningRegistryBytes, Buffer.from('\n')]), w1RegistryRows)
}
// Positive control: one new Physics goal with its ledger decision, one new task
// on it, and a new placement of the new goal in a frozen view need nothing here.
{
  const newGoalId = 'ffffffff-0000-4000-8000-000000000201'
  const newTaskId = 'ffffffff-0000-4000-8000-000000000202'
  const parentId = parentIdsByChild.get(DIRECTED_QUANTITY_GOAL_ID)![0]
  const [taskTemplateId] = w1GoalIndex.scoredPhysicsPayloads[0]
  const newGoal = { ...structuredClone(rawGoalById.get(DIRECTED_QUANTITY_GOAL_ID)!), id: newGoalId, title: 'Kontrollziel',
    requires: [DIRECTED_QUANTITY_GOAL_ID] }
  const taskTemplate = structuredClone(rawGoalById.get(taskTemplateId)!) as Record<string, unknown> & { examData: Record<string, unknown> }
  const newTask = { ...taskTemplate, id: newTaskId, requires: [newGoalId], examData: { ...taskTemplate.examData, coveredGoalIds: [newGoalId] } }
  const physicsGoals = [...rawLandscape.goals.map(goal => goal.id === parentId
    ? { ...goal, contains: [...(goal.contains as string[]), newGoalId, newTaskId] } : goal), newGoal, newTask]
  const physicsById = new Map(physicsGoals.map(goal => [String(goal.id), goal as Record<string, unknown>]))
  const fingerprint = (id: string) => fingerprintSemanticKindSourceGoal(physicsById.get(id) as Parameters<typeof fingerprintSemanticKindSourceGoal>[0])
  const decisions: SemanticKindDecision[] = [
    ...ledger.decisions.map(decision => decision.goalId === parentId ? { ...decision, sourceFingerprint: fingerprint(parentId) } : decision),
    { ...decisionByGoalId.get(DIRECTED_QUANTITY_GOAL_ID)!, goalId: newGoalId, sourceFingerprint: fingerprint(newGoalId) },
    { ...decisionByGoalId.get(taskTemplateId)!, goalId: newTaskId, sourceFingerprint: fingerprint(newTaskId) },
  ]
  const physicsRows = assertW1VectorPayload(w1VectorCatalog.physics, w1GoalIndex.physics, physicsGoals)
  // Goals added after the freeze (the openings of the Hessian pilot, 1 Dec 2026) are unbound already.
  assert.deepEqual(physicsRows.unbound, [...w1PhysicsRows.unbound, newGoalId, newTaskId], 'the new goal and task are unbound')
  // Compared as sets: the parent may already have left the proof (the root, since the pilot's openings, 1 Dec 2026).
  assert.deepEqual([...physicsRows.left].sort(), [...new Set([...w1PhysicsRows.left, parentId])].sort(),
    'only the parent that gained them leaves the proof')
  const ledgerRows = assertW1VectorPayload(w1VectorCatalog.semanticLedger, w1GoalIndex.semanticLedger,
    decisions as unknown as Array<Record<string, unknown>>)
  assert.deepEqual(ledgerRows.unbound, [...w1LedgerRows.unbound, newGoalId, newTaskId])
  assert.equal(assertW1ScoredPayloads(repoRoot, w1GoalIndex.scoredPhysicsPayloads, physicsGoals, w1ScoredSuccessors).unbound,
    w1ScoredPayloads.unbound + 1, 'the new task is unbound')
  assert.deepEqual(checkW1ForceTasks(physicsRows.kept, decisions, physicsById), w1ForceTasksKept)
  const preparationById = new Map<string, { requires?: readonly string[]; contains?: readonly string[] }>(rawStagePreparationById)
  for (const id of [parentId, newGoalId, newTaskId]) preparationById.set(id, physicsById.get(id) as { requires?: string[] })
  const viewRow = w1VectorAtlas.views[0]
  const view = readJson<CompositionViewDocument & { rootNodes: Array<{ kind: string; children?: unknown[] }> }>(viewRow.path)
  const placed = { ...view, rootNodes: [{ ...view.rootNodes[0], children: [...(view.rootNodes[0].children ?? []),
    { kind: 'goalEntry', goalId: newGoalId }] }, ...view.rootNodes.slice(1)] } as CompositionViewDocument
  assert.deepEqual(checkW1AtlasView(viewRow, placed, preparationById),
    checkW1AtlasView(viewRow, view, rawStagePreparationById), 'a new placement of a new goal leaves the frozen view statements')
  const witnessRow = w1VectorAtlas.views.find(row => row.addedSupport.length > 0)!
  const [witnessed] = witnessRow.addedSupport
  const witnessSource = witnessed.path[witnessed.path.length - 2]
  const withoutWitness = new Map<string, { requires?: readonly string[]; contains?: readonly string[] }>(rawStagePreparationById)
  withoutWitness.set(witnessSource, { ...rawStagePreparationById.get(witnessSource)!,
    requires: (rawStagePreparationById.get(witnessSource)!.requires ?? []).filter(id => id !== witnessed.goalId) })
  assert(checkW1AtlasView(witnessRow, readJson(witnessRow.path), withoutWitness)
    .includes(`${witnessRow.viewId}: support ${witnessed.goalId} (requires path)`), 'a removed witness edge names its claim as left')
  const docs = w1CatalogDocs.map(doc => doc.landscapeId === w1WarningPhysicsId ? { ...doc, goals: physicsGoals } as W1CatalogDoc : doc)
  const prepared = prepareLandscapeEntries(docs as unknown as SkillLandscape[])
  const preparedGoals = new Map(prepared.flatMap(entry => entry.goals.map(goal => [goal.id, goal])))
  assert.deepEqual(w1WarningOfferFlags(prepared, preparedGoals, placed), w1OfferFlagsByView.get(view.viewId))
  for (const [index, label] of (Object.keys(w1WarningTaskIds) as W1WarningLabel[]).entries()) {
    const compiled = compileW1WarningTask(docs, label)
    assert.deepEqual(compiled.compiledJurisdictions, w1CurrentTaskCompilations[index].compiledJurisdictions, label)
    assert.deepEqual(compiled.findings, w1CurrentTaskCompilations[index].findings, label)
  }
}

console.log(
  `Physics goal-book inputs verified: ${EXPECTED_COUNTS.total} semantic-kind decisions; `
  + `${EXPECTED_COUNTS.curricularAtomic} ordinary curricular atoms, ${EXPECTED_ATLAS_TARGET_COUNT} atlas targets in 64 neutral plus six HE duration state views; `
  + `${EXPECTED_JURISDICTIONS.length} reviewed duration decisions; `
  + `W1 read goal by goal: ${w1PhysicsRows.kept.size}/${w1MathRows.kept.size}/${w1LedgerRows.kept.size} Physics/Mathematics/ledger rows `
  + `keep the proof, ${w1PhysicsRows.left.length + w1MathRows.left.length + w1LedgerRows.left.length} left it, `
  + `${w1PhysicsRows.unbound.length + w1MathRows.unbound.length + w1LedgerRows.unbound.length} unbound; `
  + `${w1ScoredPayloads.unchanged} scored payloads unchanged, ${w1ScoredPayloads.successors} with successor record; `
  + `${currentPreparationPins.length - w1PreparationPinsLeft}/${currentPreparationPins.length} preparation pins kept; `
  + `force tasks kept: ${w1ForceTasksKept.join(', ') || 'none'}; warning tasks left: ${w1WarningTasksLeft.join(', ') || 'none'}; `
  + `witness claims left: ${w1WitnessClaimsLeft.length === 0 ? 'none' : w1WitnessClaimsLeft.join('; ')}.`,
)
