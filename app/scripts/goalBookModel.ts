import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import type { GoalPlacement, LearningGoal, ProgramUnit } from '../src/landscapeTypes'
import { withCatalogLearningUnits, type CatalogUnitLandscape } from '../src/utils/catalogLearningUnits'
import { reviewBindingGoal, verifiedPrerequisiteReductionCatalogSources, type VerifiedPrerequisiteReductionContext } from './prerequisiteReductionProof'
import {
  buildCanonicalGraphIndex,
  normalizeCanonicalLandscape,
  normalizeGoalRef,
  resolveCanonicalNodeType,
  validateCanonicalLandscape,
  type CanonicalAuthoringGoal,
  type CanonicalAuthoringLandscape,
} from '../src/utils/authoring/canonicalAuthoring'
import {
  collectCompositionProjectionRoleGoalIds,
  compileCompositionView,
  normalizeCompositionView,
  type CompositionView,
  type CompositionViewNode,
  type CompositionCompileResult,
  type CompiledCompositionPreviewNode,
} from '../src/utils/authoring/compositionViewAuthoring'
import {
  compileGoalBookChapterProjection,
  compileGoalBookUnitChapterProjection,
  GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION,
  GOAL_BOOK_UNIT_CHAPTER_SOURCE,
  type GoalBookChapterProjection,
  type GoalBookNavigationGoalGraph,
} from '../src/utils/goalBookChapterProjection'
import { aiApprovalStatus } from '../src/utils/goalVisualizationQaStatus'
import { resourceLinkInLanguage } from '../src/utils/resourceLinkLanguage'
import type { GoalBookLanguage } from '../src/utils/goalBookPublicationRegistry'
import { COMICS } from '../src/generated/comicIndex'
import {
  goalBookLinkMarksSolution,
  goalBookNormalizedLinkUrl,
  goalBookPrintedLinkProblems,
} from '../src/utils/goalBookLinks'
import {
  fingerprintGoalForEvidence,
  type GoalEvidenceReviewStatus,
} from './goalEvidenceProfileModel'
import {
  parseGoalBookEvidenceReviewRecord,
  validateGoalBookEvidenceReviewRecordSemantics,
} from './goalBookEvidenceReviewLoader'
import type { DirectedQuantityArrowDecision } from './lib/directedQuantityArrows'
import { unitCourses } from './lib/unitCourses'

export const GOAL_BOOK_MODEL_SCHEMA_VERSION = '1.1.0' as const
export const GOAL_BOOK_CONFIG_SCHEMA_VERSION = 1 as const
export const GOAL_BOOK_GOAL_FINGERPRINT_RULE_VERSION = 'goal-evidence-v1' as const
export const GOAL_BOOK_EDITION = 'curricular-atomic-v1' as const
export const GOAL_BOOK_ATLAS_NAVIGATION_OWNERSHIP = 'canonical-composition-view-v1' as const
export const GOAL_BOOK_ATLAS_COURSE_PROFILE_POLICY = 'canonical-course-markers-v1' as const

export type GoalBookPublicationMode = 'review' | 'public'
export type GoalBookVisualizationQaStatus = 'approved' | 'review_candidate' | 'rejected'

const SEMANTIC_KINDS = new Set([
  'orientation',
  'curricularAtomic',
  'curricularArea',
  'practiceAssessment',
  'memory',
  'programStructure',
  'runtimeSupport',
])

const REPOSITORY_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const GOAL_BOOK_MODEL_SCHEMA_PATH = resolve(
  REPOSITORY_ROOT,
  'contracts/goal-book/v1/goal-book-model-1.1.schema.json',
)
const GOAL_BOOK_SOURCE_MANIFEST_SCHEMA_PATH = resolve(
  REPOSITORY_ROOT,
  'contracts/goal-book/v1/goal-book-source-manifest-v2.schema.json',
)
const SEMANTIC_KIND_LEDGER_SCHEMA_PATH = resolve(
  REPOSITORY_ROOT,
  'contracts/curriculum-package/v1/curriculum-ontology-profile.schema.json',
)
export const SEMANTIC_KIND_SOURCE_FINGERPRINT_CONTRACT_ID = (
  'semantic-kind-source-fingerprint-v1'
) as const
const SEMANTIC_KIND_SOURCE_FINGERPRINT_DOMAIN = (
  'skillpilot:semantic-kind-source-fingerprint:v1'
) as const
const SEMANTIC_KIND_SOURCE_FINGERPRINT_PROFILE_ID = 'semantic-normal-form-v1' as const
const SEMANTIC_KIND_SOURCE_FINGERPRINT_PROFILE_VERSION = '1.0.0' as const
const SEMANTIC_KIND_SOURCE_FINGERPRINT_PROFILE_PATH = (
  'contracts/curriculum-package/v1/profiles/semantic-normal-form-v1.profile.json'
) as const
const SEMANTIC_KIND_SOURCE_FINGERPRINT_PROFILE_SHA256 = (
  '22e48f2dea55fbc3d6b39fc196c31258ab1559ef6751df4882f43318eadd48ca'
) as const
const SEMANTIC_KIND_SOURCE_FINGERPRINT_POINTERS = [
  '/id',
  '/type',
  '/nodeKind',
  '/title',
  '/titleEn',
  '/description',
  '/descriptionEn',
  '/tags',
  '/contains',
  '/requires',
  '/semanticAtomic',
  '/dimensionTags',
  '/examData',
  '/extendedData',
  '/release',
] as const
const SAFE_GOAL_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/u

const createSchemaValidator = (schemaPath: string, includeFormats = false) => {
  const ajv = new Ajv2020({ allErrors: true, strict: true })
  if (includeFormats) addFormats(ajv)
  const schema = JSON.parse(readFileSync(schemaPath, 'utf8')) as Record<string, unknown>
  return { ajv, validate: ajv.compile(schema) }
}

let cachedGoalBookSchemaValidator: ReturnType<typeof createSchemaValidator> | null = null
let cachedSourceManifestSchemaValidator: ReturnType<typeof createSchemaValidator> | null = null
const cachedSemanticKindLedgerSchemaValidators = new Map<number, ReturnType<typeof createSchemaValidator>>()
let semanticKindFingerprintProfileVerified = false

export interface GoalBookApplicabilityScope {
  stage: 'SekI' | 'SekII'
  durationModel: 'G8' | 'G9' | null
  courseProfile: 'GK' | 'LK' | null
}

export interface GoalBookApplicabilityGroup {
  jurisdiction: string
  scopes: GoalBookApplicabilityScope[]
}

export interface GoalBookReference {
  goalId: string
  title: string
  anchor?: string
  pageNumber?: number
}

export interface GoalBookExternalReference extends GoalBookReference {
  landscapeId?: string
  canonicalUrl: string | null
}

export interface GoalBookExternalLandscapeSource {
  path: string
  landscapeId: string
  digest: string
}

export interface GoalBookChapter {
  chapterId: string
  label: string
  parentChapterId: string | null
  order: number
  treeOrder: number
  goalIds: string[]
  pageNumbers: number[]
}

export interface GoalBookVisualization {
  resourceType: 'image'
  title: string
  url: string
  altText?: string
  originalDigest: string
  qaStatus: GoalBookVisualizationQaStatus
  approvedForPublication: boolean
}

export interface GoalBookPage {
  pageNumber: number
  navigationOrder: number
  treeOrder: number
  goalId: string
  shortKey?: string
  anchor: string
  title: string
  description: string
  breadcrumbs: string[]
  chapterIds: string[]
  applicability?: GoalBookApplicabilityGroup[]
  requires: GoalBookReference[]
  reverseRequires: GoalBookReference[]
  externalPrerequisites: GoalBookExternalReference[]
  externalReverseRequires: GoalBookExternalReference[]
  visualization: GoalBookVisualization | null
  evidenceReview: GoalBookEvidenceReviewSummary | null
  goalFingerprint: string
  pageFingerprint: string
}

export interface GoalBookEvidenceReviewSummary {
  reviewId: string
  status: GoalEvidenceReviewStatus
  reviewInputFingerprint: string
  profileFingerprint: string
  evidenceLevel: 'E0' | 'E1' | 'E2' | 'E3' | 'E4' | 'E5'
  maximumClaimScope: 'G0' | 'G1' | 'G2' | 'G3' | 'G4'
}

export interface GoalBookEvidenceReviewSource {
  path: string
  digest: string
}

export interface GoalBookCompositionViewSource {
  path: string
  viewId: string
  scope: Record<string, string>
  digest: string
  projectionFingerprint: string
}

export interface GoalBookExcludedTarget {
  goalId: string
  title: string
  semanticKind: string
  reason: 'not-curricular-atomic'
}

export interface GoalBookModel {
  schemaVersion: typeof GOAL_BOOK_MODEL_SCHEMA_VERSION
  book: {
    id: string
    title: string
    locale: string
    landscapeId: string
    viewId: string
    scope: Record<string, string>
    pageCount: number
    projectedAtomicGoalCount: number
    excludedTargetAtomicGoalCount: number
    edition: typeof GOAL_BOOK_EDITION
    publicationMode: GoalBookPublicationMode
    atlasBaseUrl: string | null
    oneGoalPerPage: true
  }
  source: {
    landscapePath: string
    compositionViewPath: string
    semanticKindLedgerPath: string
    goalVisualizationQaPath: string
    landscapeDigest: string
    compositionViewDigest: string
    semanticKindLedgerDigest: string
    goalVisualizationQaDigest: string
    compositionViewManifestPath?: string
    compositionViewManifestDigest?: string
    compositionViewSources?: GoalBookCompositionViewSource[]
    navigationOwnership?: typeof GOAL_BOOK_ATLAS_NAVIGATION_OWNERSHIP
    navigationViewPath?: string
    navigationViewDigest?: string
    navigationProjectionFingerprint?: string
    durationModelPolicyPath?: string
    durationModelPolicyDigest?: string
    atlasCourseProfilePolicy?: typeof GOAL_BOOK_ATLAS_COURSE_PROFILE_POLICY
    externalLandscapes?: GoalBookExternalLandscapeSource[]
    evidenceReviewSources: GoalBookEvidenceReviewSource[]
    goalFingerprintRuleVersion: typeof GOAL_BOOK_GOAL_FINGERPRINT_RULE_VERSION
  }
  navigation: {
    schemaVersion: typeof GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION
    canonicalProjectionSource: {
      path: string
      viewId: string
      title: string
      scope: Record<string, string>
      digest: string
      projectionFingerprint: string
    }
    derivedProjection?: {
      kind: 'goal-description-review-subset-v1'
      baseModelDigest: string
      baseProjectionFingerprint: string
      projectionFingerprint: string
      selectedGoalIds: string[]
    }
    goalGraph: GoalBookNavigationGoalGraph
  }
  chapters: GoalBookChapter[]
  pages: GoalBookPage[]
  excludedTargetGoals: GoalBookExcludedTarget[]
  digest: string
}

export interface GoalBookConfigFile {
  schemaVersion: typeof GOAL_BOOK_CONFIG_SCHEMA_VERSION
  bookId: string
  title: string
  landscapePath: string
  compositionViewPath?: string
  compositionViewManifestPath?: string
  atlasCourseProfilePolicy?: typeof GOAL_BOOK_ATLAS_COURSE_PROFILE_POLICY
  semanticKindLedgerPath: string
  goalVisualizationQaPath: string
  publicationMode: GoalBookPublicationMode
  atlasBaseUrl?: string
  evidenceReviewPaths: string[]
  externalLandscapePaths?: string[]
  outputPath: string
}

export interface GoalBookBuildConfig {
  bookId: string
  title: string
  landscapePath: string
  compositionViewPath?: string
  compositionViewManifestPath?: string
  atlasCourseProfilePolicy?: typeof GOAL_BOOK_ATLAS_COURSE_PROFILE_POLICY
  semanticKindLedgerPath: string
  goalVisualizationQaPath: string
  publicationMode: GoalBookPublicationMode
  atlasBaseUrl?: string
  evidenceReviewPaths: string[]
  externalLandscapePaths?: string[]
}

export interface GoalBookEvidenceReviewBuildSource {
  path: string
  text: string
}

export interface GoalBookBuildInput {
  prerequisiteReductionContext?: VerifiedPrerequisiteReductionContext
  landscape: unknown
  compositionView?: unknown
  compositionViewManifest?: unknown
  compositionViewSources?: GoalBookCompositionViewBuildSource[]
  navigationView?: unknown
  externalLandscapeSources?: GoalBookExternalLandscapeBuildSource[]
  durationModelPolicy?: unknown
  semanticKindLedger: unknown
  goalVisualizationQa: unknown
  goalVisualizationAssetDigests: Record<string, string>
  evidenceReviewSources: GoalBookEvidenceReviewBuildSource[]
  config: GoalBookBuildConfig
}

export interface GoalBookCompositionViewBuildSource {
  path: string
  view: unknown
}

export interface GoalBookExternalLandscapeBuildSource {
  path: string
  landscape: unknown
}

interface GoalBookSourceManifest {
  schemaVersion: 2
  manifestId: string
  landscapeId: string
  navigationOwnership: typeof GOAL_BOOK_ATLAS_NAVIGATION_OWNERSHIP
  navigationViewPath: string
  expectedJurisdictions: string[]
  durationModelPolicyPath: string
  expectedCurricularAtomicGoalCount: number
  sourcePaths: string[]
}

interface GoalBookDurationModelPolicyDecision {
  jurisdiction: string
  stage: 'SekI' | 'SekI+SekII'
  durationModels: Array<'G8' | 'G9'>
  decision: 'single-duration-source' | 'duration-neutral-projection' | 'dual-duration-different-projection'
  compositionViewIds: string[]
}

export interface GoalBookDurationPolicyViewSource {
  viewId: string
  jurisdiction: string
  stage: string
  durationModel: 'G8' | 'G9' | null
  courseProfile: 'GK' | 'LK' | null
}

export interface LoadedGoalBookBuildInputs {
  config: GoalBookConfigFile
  configPath: string
  outputPath: string
  model: GoalBookModel
}

interface TargetGoalOccurrence {
  goalId: string
  breadcrumbs: string[]
  chapterIds: string[]
  viewOrder: number
  treeOrder: number
}

interface GoalBookChapterDraft {
  chapterId: string
  label: string
  parentChapterId: string | null
  treeOrder: number
}

interface TargetGoalCollection {
  occurrences: TargetGoalOccurrence[]
  chapterDrafts: GoalBookChapterDraft[]
}

interface CompiledGoalBookViewSource {
  path: string
  rawView: unknown
  view: CompositionView
  compilation: CompositionCompileResult
  targetCollection: TargetGoalCollection
  curricularAtomicGoalIds: Set<string>
}

interface SemanticKindLedgerResult {
  semanticKindByGoalId: Map<string, string>
  directedQuantityArrowsByGoalId: Map<string, DirectedQuantityArrowDecision>
  ledgerId: string
}

interface ResolvedExternalLandscapes {
  landscape: CanonicalAuthoringLandscape
  primaryGoalIds: Set<string>
  externalLandscapeIdByGoalId: Map<string, string>
  sourceBindings: GoalBookExternalLandscapeSource[]
}

interface GoalVisualizationQaRecord {
  goalId: string
  /** `en` for the QA record of a goal image's English file; absent for the main file. */
  language?: 'en'
  imageUrl: string
  assetSha256: string
  qaStatus: GoalBookVisualizationQaStatus
  approvedForPublication: boolean
}

interface EvidenceReviewParseResult {
  summaryByGoalId: Map<string, GoalBookEvidenceReviewSummary>
  sources: GoalBookEvidenceReviewSource[]
}

const fail = (message: string): never => {
  throw new Error(`Goal-book model: ${message}`)
}

const compareStrings = (left: string, right: string): number => {
  if (left < right) return -1
  if (left > right) return 1
  return 0
}

export const stableGoalBookJson = (value: unknown): string => {
  if (Array.isArray(value)) {
    return `[${value.map(stableGoalBookJson).join(',')}]`
  }
  if (value && typeof value === 'object') {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => compareStrings(left, right))
      .map(([key, nested]) => `${JSON.stringify(key)}:${stableGoalBookJson(nested)}`)
      .join(',')}}`
  }
  const serialized = JSON.stringify(value)
  return serialized === undefined ? 'null' : serialized
}

const digest = (value: unknown): string => (
  `sha256:${createHash('sha256').update(stableGoalBookJson(value)).digest('hex')}`
)

const digestBytes = (value: Uint8Array): string => (
  `sha256:${createHash('sha256').update(value).digest('hex')}`
)

const nonEmptyString = (value: unknown, label: string): string => {
  if (typeof value !== 'string' || value.trim() === '') {
    return fail(`${label} must be a non-empty string.`)
  }
  return value.trim()
}

const optionalString = (value: unknown): string | undefined => (
  typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
)

const sha256Digest = (value: unknown, label: string): string => {
  const normalized = nonEmptyString(value, label)
  if (!/^sha256:[0-9a-f]{64}$/u.test(normalized)) {
    return fail(`${label} must be a sha256 digest.`)
  }
  return normalized
}

const uniqueStringArray = (value: unknown, label: string): string[] => {
  if (!Array.isArray(value)) return fail(`${label} must be an array.`)
  const result = value.map((entry, index) => nonEmptyString(entry, `${label}[${index}]`))
  if (new Set(result).size !== result.length) return fail(`${label} must not contain duplicates.`)
  return result
}

const publicationMode = (value: unknown, label: string): GoalBookPublicationMode => {
  if (value === 'review' || value === 'public') return value
  return fail(`${label} must be review or public.`)
}

const atlasBaseUrl = (value: unknown, label: string): string | undefined => {
  const normalized = optionalString(value)
  if (!normalized) return undefined
  let parsed: URL
  try {
    parsed = new URL(normalized)
  } catch {
    return fail(`${label} must be a valid HTTPS URL.`)
  }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.hash) {
    return fail(`${label} must be an HTTPS URL without credentials or fragment.`)
  }
  return parsed.toString()
}

const canonicalGoalUrl = (
  baseUrl: string | undefined,
  landscapeId: string,
  goalId: string,
  linkingBook: { landscapeId: string; edition: string },
): string | null => {
  if (!baseUrl) return null
  const url = new URL(baseUrl)
  url.searchParams.set('landscape', landscapeId)
  // A goal of another landscape opens in that landscape's book and edition.
  url.searchParams.set('edition', goalBookReferenceEdition(landscapeId, linkingBook))
  url.hash = goalAnchor(goalId)
  return url.toString()
}

const asRecord = (value: unknown, label: string): Record<string, unknown> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return fail(`${label} must be an object.`)
  }
  return value as Record<string, unknown>
}

const compareUnicodeCodePoints = (left: string, right: string): number => {
  const leftPoints = Array.from(left, (value) => value.codePointAt(0) ?? 0)
  const rightPoints = Array.from(right, (value) => value.codePointAt(0) ?? 0)
  const length = Math.min(leftPoints.length, rightPoints.length)
  for (let index = 0; index < length; index += 1) {
    if (leftPoints[index] !== rightPoints[index]) return leftPoints[index] - rightPoints[index]
  }
  return leftPoints.length - rightPoints.length
}

const assertSemanticKindCanonicalString = (value: string, label: string): void => {
  for (let index = 0; index < value.length; index += 1) {
    const codeUnit = value.charCodeAt(index)
    let codePoint = codeUnit
    if (codeUnit >= 0xd800 && codeUnit <= 0xdbff) {
      const low = value.charCodeAt(index + 1)
      if (!(low >= 0xdc00 && low <= 0xdfff)) {
        fail(`${label} contains an unpaired Unicode surrogate.`)
      }
      codePoint = ((codeUnit - 0xd800) * 0x400) + (low - 0xdc00) + 0x10000
      index += 1
    } else if (codeUnit >= 0xdc00 && codeUnit <= 0xdfff) {
      fail(`${label} contains an unpaired Unicode surrogate.`)
    }
    if (
      (codePoint < 0x20 && codePoint !== 0x09 && codePoint !== 0x0a && codePoint !== 0x0d)
      || codePoint === 0xfffe
      || codePoint === 0xffff
    ) {
      fail(`${label} contains a character forbidden by semantic-normal-form-v1.`)
    }
  }
}

const semanticKindCanonicalJson = (value: unknown, label: string): string => {
  if (value === null) return 'null'
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (typeof value === 'string') {
    assertSemanticKindCanonicalString(value, label)
    return JSON.stringify(value)
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) fail(`${label} contains a non-finite number.`)
    return JSON.stringify(Object.is(value, -0) ? 0 : value)
  }
  if (Array.isArray(value)) {
    return `[${value.map((item, index) => semanticKindCanonicalJson(item, `${label}[${index}]`)).join(',')}]`
  }
  if (value && typeof value === 'object') {
    return `{${Object.keys(value as Record<string, unknown>)
      .sort(compareUnicodeCodePoints)
      .map((key) => {
        assertSemanticKindCanonicalString(key, `${label} object key`)
        return `${JSON.stringify(key)}:${semanticKindCanonicalJson(
          (value as Record<string, unknown>)[key],
          `${label}.${key}`,
        )}`
      })
      .join(',')}}`
  }
  return fail(`${label} contains an unsupported canonical JSON value.`)
}

const assertPinnedSemanticKindFingerprintProfile = (): void => {
  if (semanticKindFingerprintProfileVerified) return
  const absolutePath = resolve(REPOSITORY_ROOT, SEMANTIC_KIND_SOURCE_FINGERPRINT_PROFILE_PATH)
  const bytes = readFileSync(absolutePath)
  const actualSha256 = createHash('sha256').update(bytes).digest('hex')
  if (actualSha256 !== SEMANTIC_KIND_SOURCE_FINGERPRINT_PROFILE_SHA256) {
    fail(
      `pinned ${SEMANTIC_KIND_SOURCE_FINGERPRINT_PROFILE_ID} bytes have SHA-256 ${actualSha256}, `
      + `expected ${SEMANTIC_KIND_SOURCE_FINGERPRINT_PROFILE_SHA256}.`,
    )
  }
  let profile: Record<string, unknown>
  try {
    profile = asRecord(JSON.parse(bytes.toString('utf8')), 'semantic-kind normalization profile')
  } catch (error) {
    fail(`pinned semantic-kind normalization profile is not valid JSON: ${String(error)}.`)
  }
  if (
    profile.profileId !== SEMANTIC_KIND_SOURCE_FINGERPRINT_PROFILE_ID
    || profile.version !== SEMANTIC_KIND_SOURCE_FINGERPRINT_PROFILE_VERSION
    || asRecord(profile.canonicalJson, 'semantic-kind normalization profile canonicalJson').algorithm
      !== 'skillpilot-canonical-json-v1'
  ) {
    fail('pinned semantic-kind normalization profile identity or algorithm is inconsistent.')
  }
  semanticKindFingerprintProfileVerified = true
}

export const fingerprintSemanticKindSourceGoal = (
  rawGoal: Record<string, unknown>,
): string => {
  assertPinnedSemanticKindFingerprintProfile()
  const goalId = nonEmptyString(rawGoal.id, 'semantic-kind source goal id')
  const fields = SEMANTIC_KIND_SOURCE_FINGERPRINT_POINTERS.map((pointer) => {
    const key = pointer.slice(1)
    if (!Object.prototype.hasOwnProperty.call(rawGoal, key)) {
      return { path: pointer, state: 'missing' }
    }
    let value = rawGoal[key]
    if (pointer === '/tags') {
      if (!Array.isArray(value) || !value.every((entry) => typeof entry === 'string')) {
        fail(`goal ${goalId} has invalid tags for semantic-kind fingerprint.`)
      }
      if (new Set(value).size !== value.length) {
        fail(`goal ${goalId} has duplicate tags for semantic-kind fingerprint.`)
      }
      value = [...value].sort(compareUnicodeCodePoints)
    }
    return { path: pointer, state: 'value', value }
  })
  const canonicalBytes = semanticKindCanonicalJson(
    { domain: SEMANTIC_KIND_SOURCE_FINGERPRINT_DOMAIN, fields },
    `semantic-kind source goal ${goalId}`,
  )
  return `sha256:${createHash('sha256').update(canonicalBytes, 'utf8').digest('hex')}`
}

const assertUniqueCanonicalGoalIds = (landscape: unknown) => {
  const record = asRecord(landscape, 'landscape')
  const rawGoals = record.goals
  if (!Array.isArray(rawGoals)) return fail('landscape.goals must be an array.')
  const seen = new Set<string>()
  rawGoals.forEach((rawGoal, index) => {
    const goal = asRecord(rawGoal, `landscape.goals[${index}]`)
    const goalId = nonEmptyString(goal.id, `landscape.goals[${index}].id`)
    if (seen.has(goalId)) fail(`duplicate canonical goal ID ${goalId}.`)
    seen.add(goalId)
  })
}

const resolveExternalLandscapes = (
  rawLandscape: unknown,
  externalSources: GoalBookExternalLandscapeBuildSource[],
  rawViews: unknown[],
): ResolvedExternalLandscapes => {
  assertUniqueCanonicalGoalIds(rawLandscape)
  const primaryRecord = asRecord(rawLandscape, 'landscape')
  const rawPrimaryGoals = Array.isArray(primaryRecord.goals)
    ? primaryRecord.goals.map((goal, index) => asRecord(goal, `landscape.goals[${index}]`))
    : fail('landscape.goals must be an array.')
  const primaryGoalIds = new Set(rawPrimaryGoals.map((goal, index) => (
    nonEmptyString(goal.id, `landscape.goals[${index}].id`)
  )))
  const externalLandscapeIdByGoalId = new Map<string, string>()
  const rawExternalGoalById = new Map<string, Record<string, unknown>>()
  const sourceBindings: GoalBookExternalLandscapeSource[] = []
  const seenPaths = new Set<string>()
  const seenLandscapeIds = new Set<string>()

  externalSources.forEach((source, sourceIndex) => {
    const path = nonEmptyString(source.path, `externalLandscapeSources[${sourceIndex}].path`)
    if (seenPaths.has(path)) fail(`external landscape source path ${path} is duplicated.`)
    seenPaths.add(path)
    assertUniqueCanonicalGoalIds(source.landscape)
    const externalLandscape = normalizeCanonicalLandscape(source.landscape)
    const externalErrors = validateCanonicalLandscape(externalLandscape)
      .filter(({ severity }) => severity === 'error')
    if (externalErrors.length > 0) {
      fail(`invalid external canonical landscape ${path}: ${externalErrors
        .map((finding) => `${finding.goalId ?? 'landscape'}: ${finding.message}`)
        .join(' | ')}`)
    }
    if (externalLandscape.landscapeId === primaryRecord.landscapeId) {
      fail(`external landscape ${path} duplicates the primary landscape identity.`)
    }
    if (seenLandscapeIds.has(externalLandscape.landscapeId)) {
      fail(`external landscape ID ${externalLandscape.landscapeId} is bound more than once.`)
    }
    seenLandscapeIds.add(externalLandscape.landscapeId)
    const externalRecord = asRecord(source.landscape, `external landscape ${path}`)
    const rawExternalGoals = Array.isArray(externalRecord.goals)
      ? externalRecord.goals
      : fail(`external landscape ${path}.goals must be an array.`)
    rawExternalGoals.forEach((rawGoal, goalIndex) => {
      const goal = asRecord(rawGoal, `external landscape ${path}.goals[${goalIndex}]`)
      const goalId = nonEmptyString(goal.id, `external landscape ${path}.goals[${goalIndex}].id`)
      if (primaryGoalIds.has(goalId) || externalLandscapeIdByGoalId.has(goalId)) {
        fail(`external goal ID ${goalId} is ambiguous across bound landscapes.`)
      }
      externalLandscapeIdByGoalId.set(goalId, externalLandscape.landscapeId)
      rawExternalGoalById.set(goalId, goal)
    })
    sourceBindings.push({
      path,
      landscapeId: externalLandscape.landscapeId,
      digest: digest(source.landscape),
    })
  })

  const requiredExternalGoalIds = new Set<string>()
  rawPrimaryGoals.forEach((goal, goalIndex) => {
    const ownerId = nonEmptyString(goal.id, `landscape.goals[${goalIndex}].id`)
    const contains = Array.isArray(goal.contains) ? goal.contains : []
    contains.forEach((reference) => {
      const goalId = normalizeGoalRef(reference)
      if (!goalId) fail(`goal ${ownerId} has malformed contains reference.`)
      if (!primaryGoalIds.has(goalId)) {
        const relation = externalLandscapeIdByGoalId.has(goalId) ? 'foreign' : 'unresolved'
        fail(`goal ${ownerId} has ${relation} contains reference ${goalId}; cross-landscape composition is forbidden.`)
      }
    })
    const requires = Array.isArray(goal.requires) ? goal.requires : []
    requires.forEach((reference) => {
      const goalId = normalizeGoalRef(reference)
      if (!goalId) fail(`goal ${ownerId} has malformed requires reference.`)
      if (primaryGoalIds.has(goalId)) return
      if (!externalLandscapeIdByGoalId.has(goalId)) {
        fail(`goal ${ownerId} has unresolved cross-landscape prerequisite ${goalId}.`)
      }
      requiredExternalGoalIds.add(goalId)
    })
  })

  // Source views may place necessary foreign preparation as acquisition
  // targets. Resolve their explicit references from bound sources too; only
  // primary-landscape goals become pages in this subject's book. Preserve a
  // referenced subtree so the composition compiler can validate its role.
  const externalSubtreeGoalIds = new Set<string>()
  const addSubtree = (goalId: string) => {
    if (externalSubtreeGoalIds.has(goalId)) return
    const goal = rawExternalGoalById.get(goalId)
    if (!goal) return
    externalSubtreeGoalIds.add(goalId)
    requiredExternalGoalIds.add(goalId)
    const contains = Array.isArray(goal.contains) ? goal.contains : []
    contains.forEach((reference) => addSubtree(normalizeGoalRef(reference)))
  }
  const visitReference = (node: CompositionViewNode) => {
    if (node.kind === 'structure') {
      node.children.forEach(visitReference)
      return
    }
    if (node.kind === 'landscapeEntry') return
    if (!rawExternalGoalById.has(node.goalId)) return
    if (node.kind === 'canonicalSubtree') addSubtree(node.goalId)
    else requiredExternalGoalIds.add(node.goalId)
  }
  rawViews.forEach((rawView) => normalizeCompositionView(rawView).rootNodes.forEach(visitReference))

  const externalGoalStubs = [...requiredExternalGoalIds]
    .sort(compareStrings)
    .map((goalId) => {
      const goal = rawExternalGoalById.get(goalId)
        ?? fail(`cannot materialize external prerequisite ${goalId}.`)
      return {
        ...structuredClone(goal),
        ...(externalSubtreeGoalIds.has(goalId) ? {} : { type: 'atomic' }),
        contains: externalSubtreeGoalIds.has(goalId) ? structuredClone(goal.contains ?? []) : [],
        requires: [],
      }
    })
  const augmentedRawLandscape = {
    ...structuredClone(primaryRecord),
    goals: [...structuredClone(rawPrimaryGoals), ...externalGoalStubs],
  }
  const landscape = normalizeCanonicalLandscape(augmentedRawLandscape)
  const canonicalFindings = validateCanonicalLandscape(landscape)
    .filter(({ severity }) => severity === 'error')
  if (canonicalFindings.length > 0) {
    fail(`invalid canonical landscape: ${canonicalFindings
      .map((finding) => `${finding.goalId ?? 'landscape'}: ${finding.message}`)
      .join(' | ')}`)
  }
  return {
    landscape,
    primaryGoalIds,
    externalLandscapeIdByGoalId,
    sourceBindings,
  }
}

export const parseSemanticKindLedger = (
  value: unknown,
  rawLandscape: unknown,
  landscapeId: string,
  landscapePath: string,
  prerequisiteReductionContext?: VerifiedPrerequisiteReductionContext,
): SemanticKindLedgerResult => {
  const declaredLedgerVersion = (value as { ledgerFormatVersion?: unknown } | null)?.ledgerFormatVersion
  const ledgerVersion = declaredLedgerVersion === 1 || declaredLedgerVersion === 2
    ? declaredLedgerVersion : fail('unsupported semantic-kind ledger version.')
  let validator = cachedSemanticKindLedgerSchemaValidators.get(ledgerVersion)
  if (!validator) {
    validator = createSchemaValidator(ledgerVersion === 1 ? SEMANTIC_KIND_LEDGER_SCHEMA_PATH
      : resolve(REPOSITORY_ROOT, 'contracts/curriculum-package/v2/curriculum-semantic-kind-ledger.schema.json'), true)
    cachedSemanticKindLedgerSchemaValidators.set(ledgerVersion, validator)
  }
  if (!validator.validate(value)) {
    fail(`semantic-kind ledger violates its closed JSON Schema: ${validator.ajv.errorsText(
      validator.validate.errors,
      { separator: '; ' },
    )}.`)
  }
  const record = asRecord(value, 'semanticKindLedger')
  const ledgerId = nonEmptyString(record.ledgerId, 'semanticKindLedger.ledgerId')
  const sourceLandscapeId = nonEmptyString(
    record.sourceLandscapeId,
    'semanticKindLedger.sourceLandscapeId',
  )
  if (sourceLandscapeId !== landscapeId) {
    fail(`semantic-kind ledger targets ${sourceLandscapeId}, expected ${landscapeId}.`)
  }
  const sourceLandscapePath = nonEmptyString(
    record.sourceLandscapePath,
    'semanticKindLedger.sourceLandscapePath',
  )
  if (sourceLandscapePath !== landscapePath) {
    fail(`semantic-kind ledger binds ${sourceLandscapePath}, expected ${landscapePath}.`)
  }
  if (record.sourceFingerprintContractId !== SEMANTIC_KIND_SOURCE_FINGERPRINT_CONTRACT_ID) {
    fail(
      `semantic-kind ledger uses unsupported source fingerprint contract `
      + `${String(record.sourceFingerprintContractId)}.`,
    )
  }
  const decisions = Array.isArray(record.decisions)
    ? record.decisions
    : fail('semanticKindLedger.decisions must be an array.')

  const rawLandscapeRecord = asRecord(rawLandscape, 'landscape')
  const rawGoals = Array.isArray(rawLandscapeRecord.goals)
    ? rawLandscapeRecord.goals
    : fail('landscape.goals must be an array.')
  const rawGoalById = new Map<string, Record<string, unknown>>()
  rawGoals.forEach((rawGoal, index) => {
    const goal = asRecord(rawGoal, `landscape.goals[${index}]`)
    const goalId = nonEmptyString(goal.id, `landscape.goals[${index}].id`)
    if (rawGoalById.has(goalId)) fail(`duplicate canonical goal ID ${goalId}.`)
    rawGoalById.set(goalId, goal)
  })
  const canonicalGoalIds = new Set(rawGoalById.keys())
  const semanticKindByGoalId = new Map<string, string>()
  const directedQuantityArrowsByGoalId = new Map<string, DirectedQuantityArrowDecision>()
  const actualCounts = new Map<string, number>([...SEMANTIC_KINDS].map((kind) => [kind, 0]))
  decisions.forEach((rawDecision, index) => {
    const decision = asRecord(rawDecision, `semanticKindLedger.decisions[${index}]`)
    const goalId = nonEmptyString(decision.goalId, `semanticKindLedger.decisions[${index}].goalId`)
    const semanticKind = nonEmptyString(
      decision.semanticKind,
      `semanticKindLedger.decisions[${index}].semanticKind`,
    )
    if (!SEMANTIC_KINDS.has(semanticKind)) {
      fail(`semantic-kind ledger has unsupported semanticKind ${semanticKind} for ${goalId}.`)
    }
    if (decision.decisionStatus !== 'authoritative') {
      fail(`semantic-kind decision for ${goalId} is not authoritative.`)
    }
    if (!canonicalGoalIds.has(goalId)) {
      fail(`semantic-kind ledger references unknown goal ${goalId}.`)
    }
    if (semanticKindByGoalId.has(goalId)) {
      fail(`semantic-kind ledger contains duplicate decision for ${goalId}.`)
    }
    const historicalFingerprint = fingerprintSemanticKindSourceGoal(reviewBindingGoal(
      prerequisiteReductionContext, `${landscapeId}:${goalId}`, rawGoalById.get(goalId)!,
    ))
    const currentFingerprint = fingerprintSemanticKindSourceGoal(rawGoalById.get(goalId)!)
    if (decision.sourceFingerprint !== currentFingerprint && decision.sourceFingerprint !== historicalFingerprint) {
      fail(`stale semantic-kind decision for goal ${goalId}; expected ${currentFingerprint}.`)
    }
    semanticKindByGoalId.set(goalId, semanticKind)
    if (ledgerVersion === 2) directedQuantityArrowsByGoalId.set(goalId,
      decision.directedQuantityArrows as unknown as DirectedQuantityArrowDecision)
    actualCounts.set(semanticKind, (actualCounts.get(semanticKind) ?? 0) + 1)
  })

  const missingGoalIds = [...canonicalGoalIds]
    .filter((goalId) => !semanticKindByGoalId.has(goalId))
  if (missingGoalIds.length > 0) {
    fail(`semantic-kind ledger has no authoritative decision for ${missingGoalIds.slice(0, 10).join(', ')}${missingGoalIds.length > 10 ? ' ...' : ''}.`)
  }

  const declaredCounts = asRecord(record.counts, 'semanticKindLedger.counts')
  SEMANTIC_KINDS.forEach((semanticKind) => {
    if (declaredCounts[semanticKind] !== actualCounts.get(semanticKind)) {
      fail(`semantic-kind ledger count for ${semanticKind} does not match its decisions.`)
    }
  })
  if (declaredCounts.total !== decisions.length || decisions.length !== canonicalGoalIds.size) {
    fail('semantic-kind ledger total count must match exactly every canonical goal.')
  }

  return { semanticKindByGoalId, directedQuantityArrowsByGoalId, ledgerId }
}

/** The key of a QA record: one record per goal and language edition of its image. */
export const goalVisualizationQaKey = (goalId: string, language?: 'en'): string =>
  language ? `${goalId}#${language}` : goalId

export const parseGoalVisualizationQa = (
  value: unknown,
  landscapeId: string,
  assetDigestsByUrl: Readonly<Record<string, string>>,
): Map<string, GoalVisualizationQaRecord> => {
  const record = asRecord(value, 'goalVisualizationQa')
  const records = Array.isArray(record.records)
    ? record.records
    : fail('goalVisualizationQa.records must be an array.')
  const recordsByGoalId = new Map<string, GoalVisualizationQaRecord>()
  const seenGoalIds = new Set<string>()
  records.forEach((rawQaRecord, index) => {
    const qaRecord = asRecord(rawQaRecord, `goalVisualizationQa.records[${index}]`)
    const recordLandscapeId = nonEmptyString(
      qaRecord.landscapeId,
      `goalVisualizationQa.records[${index}].landscapeId`,
    )
    if (recordLandscapeId !== landscapeId) {
      fail(`goal-visualization QA record ${index} targets ${recordLandscapeId}, expected ${landscapeId}.`)
    }
    const goalId = nonEmptyString(qaRecord.goalId, `goalVisualizationQa.records[${index}].goalId`)
    const language = qaRecord.language === undefined ? undefined
      : qaRecord.language === 'en' ? 'en' as const
        : fail(`goalVisualizationQa.records[${index}].language must be en when present.`)
    const key = goalVisualizationQaKey(goalId, language)
    if (seenGoalIds.has(key)) {
      fail(`goal-visualization QA contains duplicate record for ${goalId}${language ? ` (${language})` : ''}.`)
    }
    seenGoalIds.add(key)
    if (qaRecord.visualizationState !== 'available') return
    const ledgerAssetSha256 = sha256Digest(
      qaRecord.assetSha256,
      `goalVisualizationQa.records[${index}].assetSha256`,
    )
    const imageUrl = nonEmptyString(
      qaRecord.imageUrl,
      `goalVisualizationQa.records[${index}].imageUrl`,
    )
    const assetSha256 = sha256Digest(
      assetDigestsByUrl[imageUrl],
      `goalVisualization asset digest for ${imageUrl}`,
    )
    const qaMatchesCurrentAsset = ledgerAssetSha256 === assetSha256
    const humanApproved = qaRecord.humanApproved === 'yes'
    const humanRejected = qaRecord.humanIssueIdentified === 'yes'
    const aiStatus = aiApprovalStatus(qaRecord)
    const approvedForPublication = qaMatchesCurrentAsset && humanApproved && !humanRejected
    const qaStatus: GoalBookVisualizationQaStatus = approvedForPublication
      ? 'approved'
      : qaMatchesCurrentAsset && (humanRejected || aiStatus === 'rejected')
        ? 'rejected'
        : 'review_candidate'
    recordsByGoalId.set(key, {
      goalId,
      ...(language ? { language } : {}),
      imageUrl,
      assetSha256,
      qaStatus,
      approvedForPublication,
    })
  })
  return recordsByGoalId
}

const parseEvidenceReviewSources = (
  sources: GoalBookEvidenceReviewBuildSource[],
  configuredPaths: string[],
  landscape: CanonicalAuthoringLandscape,
  semanticKindByGoalId: ReadonlyMap<string, string>,
  qaRecordsByGoalId: ReadonlyMap<string, GoalVisualizationQaRecord>,
  rawLandscape: unknown,
  prerequisiteReductionContext?: VerifiedPrerequisiteReductionContext,
): EvidenceReviewParseResult => {
  const rawGoals = asRecord(rawLandscape, 'landscape').goals as Record<string, unknown>[]
  const rawGoalById = new Map(rawGoals.map((goal) => [String(goal.id), goal]))
  if (!Array.isArray(sources)) fail('evidenceReviewSources must be an array.')
  if (sources.length !== configuredPaths.length) {
    fail('evidenceReviewSources must match config.evidenceReviewPaths exactly.')
  }

  const goalById = buildCanonicalGraphIndex(landscape).goalById
  const summaryByGoalId = new Map<string, GoalBookEvidenceReviewSummary>()
  const parsedSources: GoalBookEvidenceReviewSource[] = []

  sources.forEach((source, sourceIndex) => {
    const sourceRecord = asRecord(source, `evidenceReviewSources[${sourceIndex}]`)
    const path = nonEmptyString(sourceRecord.path, `evidenceReviewSources[${sourceIndex}].path`)
    if (path !== configuredPaths[sourceIndex]) {
      fail(`evidenceReviewSources[${sourceIndex}].path does not match config.evidenceReviewPaths.`)
    }
    const text = nonEmptyString(sourceRecord.text, `evidenceReviewSources[${sourceIndex}].text`)
    const records = text
      .split(/\r?\n/u)
      .map((line, lineIndex) => ({ line: line.trim(), lineNumber: lineIndex + 1 }))
      .filter(({ line }) => line !== '')
      .map(({ line, lineNumber }) => parseJson(line, `${path}:${lineNumber}`))
    if (records.length === 0) fail(`evidence review source ${path} contains no records.`)
    parsedSources.push({ path, digest: digest(records) })

    records.forEach((rawRecord, recordIndex) => {
      const label = `${path} record ${recordIndex + 1}`
      const record = parseGoalBookEvidenceReviewRecord(rawRecord, label)
      if (record.landscapeId !== landscape.landscapeId) {
        fail(`${label} targets ${record.landscapeId}, expected ${landscape.landscapeId}.`)
      }
      const goalId = record.goalId
      if (summaryByGoalId.has(goalId)) fail(`duplicate evidence review record for ${goalId}.`)
      const goal = goalById.get(goalId)
        ?? fail(`${label} references unknown goal ${goalId}.`)
      const semanticKind = semanticKindByGoalId.get(goalId)
        ?? fail(`${label} references unclassified goal ${goalId}.`)

      const resourceDigests: Record<string, string> = {}
      for (const qaRecord of [qaRecordsByGoalId.get(goalId), qaRecordsByGoalId.get(goalVisualizationQaKey(goalId, 'en'))]) {
        if (qaRecord) resourceDigests[qaRecord.imageUrl] = qaRecord.assetSha256
      }
      const semanticErrors = validateGoalBookEvidenceReviewRecordSemantics(
        record,
        goal as unknown as LearningGoal,
        resourceDigests,
        semanticKind,
        prerequisiteReductionContext,
        rawGoalById.get(goalId),
      )
      if (semanticErrors.length > 0) {
        fail(`${label} violates goal-evidence semantics: ${semanticErrors.join(' | ')}.`)
      }
      summaryByGoalId.set(goalId, {
        reviewId: record.reviewId,
        status: record.status,
        reviewInputFingerprint: record.reviewInputFingerprint,
        profileFingerprint: record.profileFingerprint,
        evidenceLevel: record.evidenceLevel,
        maximumClaimScope: record.maximumClaimScope,
      })
    })
  })

  return { summaryByGoalId, sources: parsedSources }
}

const normalizeScope = (scope: Record<string, unknown>): Record<string, string> => {
  const normalized: Record<string, string> = {}
  Object.entries(scope)
    .sort(([left], [right]) => compareStrings(left, right))
    .forEach(([key, value]) => {
      if (typeof value === 'string' && value.trim() !== '') normalized[key] = value.trim()
    })
  return normalized
}

const goalAnchor = (goalId: string): string => {
  if (!SAFE_GOAL_ID_PATTERN.test(goalId)) {
    return fail(`goal ID ${JSON.stringify(goalId)} cannot form the required goal-<id> anchor.`)
  }
  return `goal-${goalId}`
}

const collectTargetAtomicGoals = (
  roots: CompiledCompositionPreviewNode[],
  landscape: CanonicalAuthoringLandscape,
): TargetGoalCollection => {
  const goalById = buildCanonicalGraphIndex(landscape).goalById
  const occurrences: TargetGoalOccurrence[] = []
  const chapterDrafts: GoalBookChapterDraft[] = []
  const chapterById = new Map<string, GoalBookChapterDraft>()
  let viewOrder = 0
  let treeOrder = 0

  const enterChapter = (
    chapterId: string,
    label: string,
    parentChapterId: string | null,
  ) => {
    const existing = chapterById.get(chapterId)
    if (existing) {
      fail(`compiled composition produces duplicate chapter ID ${chapterId}.`)
    }
    const draft = { chapterId, label, parentChapterId, treeOrder }
    treeOrder += 1
    chapterById.set(chapterId, draft)
    chapterDrafts.push(draft)
  }

  const visit = (
    node: CompiledCompositionPreviewNode,
    breadcrumbs: string[],
    chapterIds: string[],
  ) => {
    if (node.kind === 'structure') {
      const chapterId = node.runtimeId
      enterChapter(chapterId, node.label, chapterIds.at(-1) ?? null)
      const nextBreadcrumbs = [...breadcrumbs, node.label]
      const nextChapterIds = [...chapterIds, chapterId]
      node.children.forEach((child) => visit(child, nextBreadcrumbs, nextChapterIds))
      return
    }

    const goalId = nonEmptyString(node.sourceGoalId, `compiled goal ${node.runtimeId}.sourceGoalId`)
    const goal = goalById.get(goalId)
      ?? fail(`compiled composition references missing goal ${goalId}.`)
    if (resolveCanonicalNodeType(goal) === 'atomic') {
      occurrences.push({ goalId, breadcrumbs, chapterIds, viewOrder, treeOrder })
      viewOrder += 1
      treeOrder += 1
      return
    }

    const chapterId = `goal:${goalId}`
    enterChapter(chapterId, node.label, chapterIds.at(-1) ?? null)
    const nextBreadcrumbs = [...breadcrumbs, node.label]
    const nextChapterIds = [...chapterIds, chapterId]
    node.children.forEach((child) => visit(child, nextBreadcrumbs, nextChapterIds))
  }

  roots.forEach((root) => visit(root, [], []))
  if (occurrences.length === 0) fail('compiled target projection contains no atomic goals.')

  const seen = new Set<string>()
  occurrences.forEach(({ goalId }) => {
    if (seen.has(goalId)) fail(`target atomic goal ${goalId} appears more than once.`)
    seen.add(goalId)
  })
  return { occurrences, chapterDrafts }
}

const collectAtlasTargetUnion = (
  sources: CompiledGoalBookViewSource[],
): TargetGoalCollection => {
  const occurrences: TargetGoalOccurrence[] = []
  const seenGoalIds = new Set<string>()
  sources.forEach(({ targetCollection }) => targetCollection.occurrences.forEach(({ goalId }) => {
    if (seenGoalIds.has(goalId)) return
    seenGoalIds.add(goalId)
    occurrences.push({
      goalId,
      breadcrumbs: [],
      chapterIds: [],
      viewOrder: occurrences.length,
      treeOrder: occurrences.length,
    })
  }))
  if (occurrences.length === 0) fail('composition-view source union contains no atomic goals.')
  return { occurrences, chapterDrafts: [] }
}

const normalizeAtlasApplicability = (
  sources: CompiledGoalBookViewSource[],
  targetGoalIds: ReadonlySet<string>,
  expectedJurisdictions: string[],
  durationPolicyByJurisdiction: ReadonlyMap<string, GoalBookDurationModelPolicyDecision>,
  goalById: ReadonlyMap<string, CanonicalAuthoringGoal>,
  courseProfilePolicy?: typeof GOAL_BOOK_ATLAS_COURSE_PROFILE_POLICY,
): Map<string, GoalBookApplicabilityGroup[]> => {
  const jurisdictionSet = new Set(expectedJurisdictions)
  const sourceJurisdictions = new Set<string>()
  const directSekiJurisdictions = new Set<string>()
  const upperIdsByJurisdiction = new Map<string, Set<string>>()
  const scopeKeysByGoalId = new Map<string, Set<string>>()

  const scopeKey = (
    jurisdiction: string,
    scope: GoalBookApplicabilityScope,
  ) => [jurisdiction, scope.stage, scope.durationModel ?? '', scope.courseProfile ?? ''].join('\0')
  const addScope = (
    goalId: string,
    jurisdiction: string,
    scope: GoalBookApplicabilityScope,
  ) => {
    if (!targetGoalIds.has(goalId)) return
    const goal = goalById.get(goalId)
      ?? fail(`atlas scope references unknown goal ${goalId}.`)
    // Book pages are curricular atoms, not assessments whose applicability
    // may instead derive from requires. Their materialized jurisdiction is
    // bound with the canonical input and limits broad containing source views.
    if (!canonicalGoalMatchesDeclaredJurisdiction(goal, jurisdiction)) return
    const keys = scopeKeysByGoalId.get(goalId) ?? new Set<string>()
    keys.add(scopeKey(jurisdiction, scope))
    scopeKeysByGoalId.set(goalId, keys)
  }

  sources.forEach(({ view, curricularAtomicGoalIds, path }) => {
    const jurisdiction = optionalString(view.scope.jurisdiction)
      ?? fail(`atlas source ${path} must have a jurisdiction.`)
    if (!jurisdictionSet.has(jurisdiction)) {
      fail(`atlas source ${path} has unexpected jurisdiction ${jurisdiction}.`)
    }
    sourceJurisdictions.add(jurisdiction)
    const stage = optionalString(view.scope.stage)
    if (stage === 'SekI') directSekiJurisdictions.add(jurisdiction)
    if (stage === 'SekII') {
      const upperIds = upperIdsByJurisdiction.get(jurisdiction) ?? new Set<string>()
      curricularAtomicGoalIds.forEach((goalId) => upperIds.add(goalId))
      upperIdsByJurisdiction.set(jurisdiction, upperIds)
    }
  })

  const missingJurisdictions = expectedJurisdictions.filter((id) => !sourceJurisdictions.has(id))
  if (missingJurisdictions.length > 0 || sourceJurisdictions.size !== jurisdictionSet.size) {
    fail(`atlas source manifest does not cover exactly its jurisdictions; missing ${missingJurisdictions.join(', ') || 'none'}.`)
  }

  sources.forEach(({ view, curricularAtomicGoalIds, path }) => {
    const jurisdiction = nonEmptyString(view.scope.jurisdiction, `${path}.scope.jurisdiction`)
    const stage = nonEmptyString(view.scope.stage, `${path}.scope.stage`)
    const duration = optionalString(view.scope.durationModel)
    const profile = optionalString(view.scope.courseProfile)
    if (duration && duration !== 'G8' && duration !== 'G9') {
      fail(`atlas source ${path} has unsupported durationModel ${duration}.`)
    }
    if (profile && profile !== 'GK' && profile !== 'LK') {
      fail(`atlas source ${path} has unsupported courseProfile ${profile}.`)
    }

    if (stage === 'SekI') {
      if (profile) fail(`atlas SekI source ${path} must not constrain courseProfile.`)
      const policy = durationPolicyByJurisdiction.get(jurisdiction)
        ?? fail(`atlas has no duration-model policy for ${jurisdiction}.`)
      const effectiveDurations = duration ? [duration as 'G8' | 'G9'] : policy.durationModels
      if (duration && !policy.durationModels.includes(duration as 'G8' | 'G9')) {
        fail(`atlas source ${path} contradicts the duration-model policy.`)
      }
      curricularAtomicGoalIds.forEach((goalId) => effectiveDurations.forEach((durationModel) => (
        addScope(goalId, jurisdiction, {
          stage: 'SekI',
          durationModel,
          courseProfile: null,
        })
      )))
      return
    }
    if (stage === 'SekII') {
      if (!profile) fail(`atlas SekII source ${path} must constrain courseProfile.`)
      const policy = durationPolicyByJurisdiction.get(jurisdiction)
        ?? fail(`atlas has no duration-model policy for ${jurisdiction}.`)
      const effectiveDurations: Array<'G8' | 'G9' | null> = duration
        ? [duration as 'G8' | 'G9']
        : policy.stage === 'SekI+SekII'
          ? policy.durationModels
          : [null]
      if (duration && (
        policy.stage !== 'SekI+SekII'
        || !policy.durationModels.includes(duration as 'G8' | 'G9')
      )) {
        fail(`atlas SekII source ${path} contradicts the duration-model policy.`)
      }
      curricularAtomicGoalIds.forEach((goalId) => {
        const goal = goalById.get(goalId)
          ?? fail(`atlas source ${path} references unknown goal ${goalId}.`)
        // In Bavaria the Mathematics view assigns compulsory goals to GK and
        // adds the separate Vertiefungskurs only in LK. Canonical course
        // markers also serve other states and cannot narrow that BY view.
        const bavarianMathematicsView = jurisdiction === 'DE-BY'
          && view.landscapeId === '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
        if (!bavarianMathematicsView) {
          if (!canonicalGoalMatchesDeclaredCourseProfile(goal, profile)) return
          if (courseProfilePolicy && !canonicalGoalMatchesCourseProfile(goal, profile)) return
        }
        effectiveDurations.forEach((durationModel) => addScope(goalId, jurisdiction, {
          stage: 'SekII',
          durationModel,
          courseProfile: profile,
        }))
      })
      return
    }
    if (stage !== 'CrossStage') fail(`atlas source ${path} has unsupported stage ${stage}.`)

    // A CrossStage view is used only to recover Sek-I membership where the
    // jurisdiction has no authored Sek-I view. Authored Sek-II views identify
    // and remove the upper-secondary targets; profile is intentionally dropped
    // for the remaining lower-secondary scope.
    if (directSekiJurisdictions.has(jurisdiction)) return
    const upperIds = upperIdsByJurisdiction.get(jurisdiction)
      ?? fail(`atlas jurisdiction ${jurisdiction} has no authored SekII source.`)
    const policy = durationPolicyByJurisdiction.get(jurisdiction)
      ?? fail(`atlas has no duration-model policy for ${jurisdiction}.`)
    const effectiveDurations = duration ? [duration as 'G8' | 'G9'] : policy.durationModels
    if (duration && !policy.durationModels.includes(duration as 'G8' | 'G9')) {
      fail(`atlas source ${path} contradicts the duration-model policy.`)
    }
    curricularAtomicGoalIds.forEach((goalId) => {
      if (upperIds.has(goalId)) return
      effectiveDurations.forEach((durationModel) => addScope(goalId, jurisdiction, {
        stage: 'SekI',
        durationModel,
        courseProfile: null,
      }))
    })
  })

  const result = new Map<string, GoalBookApplicabilityGroup[]>()
  targetGoalIds.forEach((goalId) => {
    const keys = [...(scopeKeysByGoalId.get(goalId) ?? [])].sort(compareStrings)
    if (keys.length === 0) fail(`atlas target goal ${goalId} has no effective applicability scope.`)
    const scopesByJurisdiction = new Map<string, GoalBookApplicabilityScope[]>()
    keys.forEach((key) => {
      const [jurisdiction, stage, durationModel, courseProfile] = key.split('\0')
      const scopes = scopesByJurisdiction.get(jurisdiction) ?? []
      scopes.push({
        stage: stage as 'SekI' | 'SekII',
        durationModel: (durationModel || null) as 'G8' | 'G9' | null,
        courseProfile: (courseProfile || null) as 'GK' | 'LK' | null,
      })
      scopesByJurisdiction.set(jurisdiction, scopes)
    })
    result.set(goalId, [...scopesByJurisdiction.entries()]
      .sort(([left], [right]) => compareStrings(left, right))
      .map(([jurisdiction, scopes]) => ({ jurisdiction, scopes })))
  })
  return result
}

const canonicalGoalMatchesDeclaredJurisdiction = (
  goal: CanonicalAuthoringGoal,
  jurisdiction: string,
): boolean => {
  if (goal.applicability === undefined) return true
  const applicability = asRecord(goal.applicability, `goal ${goal.id}.applicability`)
  const declared = applicability.jurisdiction
  if (declared === undefined) return true
  if (!Array.isArray(declared) || declared.length === 0 || declared.some((value) => (
    typeof value !== 'string' || !value.trim()
  ))) {
    fail(`goal ${goal.id}.applicability.jurisdiction must contain non-empty jurisdiction codes.`)
  }
  return declared.includes(jurisdiction)
}

/** Explicit per-goal applicability is binding even without the optional global tag policy. */
export const canonicalGoalMatchesDeclaredCourseProfile = (
  goal: CanonicalAuthoringGoal,
  profile: 'GK' | 'LK',
): boolean => {
  if (goal.applicability === undefined) return true
  const applicability = asRecord(goal.applicability, `goal ${goal.id}.applicability`)
  const declared = applicability.courseProfile
  if (declared === undefined) return true
  if (!Array.isArray(declared) || declared.length === 0 || declared.some((value) => (
    value !== 'GK' && value !== 'LK' && value !== 'GK+LK'
  ))) {
    fail(`goal ${goal.id}.applicability.courseProfile must contain GK, LK or GK+LK.`)
  }
  return declared.includes(profile) || declared.includes('GK+LK')
}

/** Mirrors LearnerService.matchesCourseFilter, including its legacy empty-tags case. */
export const canonicalGoalMatchesCourseProfile = (
  goal: CanonicalAuthoringGoal,
  profile: 'GK' | 'LK',
): boolean => {
  const tags = (goal.tags ?? []).map((tag) => tag.trim().toUpperCase())
  const release = goal.release && typeof goal.release === 'object' && !Array.isArray(goal.release)
    ? goal.release as Record<string, unknown>
    : {}
  const releaseLevel = typeof release.courseLevel === 'string'
    ? release.courseLevel.trim().toUpperCase()
    : ''
  if (tags.length === 0) return true
  if (tags.includes(profile) || releaseLevel === profile) return true
  return !tags.includes('GK') && !tags.includes('LK') && releaseLevel === ''
}

const directRequires = (
  goal: CanonicalAuthoringGoal,
  goalById: ReadonlyMap<string, CanonicalAuthoringGoal>,
): string[] => {
  const result: string[] = []
  const seen = new Set<string>()
  goal.requires.forEach((rawReference) => {
    const goalId = normalizeGoalRef(rawReference)
    if (!goalId || !goalById.has(goalId)) {
      fail(`goal ${goal.id} has unresolved direct prerequisite ${JSON.stringify(rawReference)}.`)
    }
    if (!seen.has(goalId)) {
      seen.add(goalId)
      result.push(goalId)
    }
  })
  return result
}

const topologicallyOrderTargets = (
  occurrences: TargetGoalOccurrence[],
  landscape: CanonicalAuthoringLandscape,
): string[] => {
  const graph = buildCanonicalGraphIndex(landscape)
  const targetIds = new Set(occurrences.map(({ goalId }) => goalId))
  const viewOrderById = new Map(occurrences.map(({ goalId, viewOrder }) => [goalId, viewOrder]))
  const prerequisiteIdsByGoalId = new Map<string, string[]>()
  const dependentIdsByPrerequisiteId = new Map<string, string[]>()
  const indegreeById = new Map<string, number>()

  const compareTargetIds = (leftId: string, rightId: string) => {
    const byView = (viewOrderById.get(leftId) ?? Number.MAX_SAFE_INTEGER)
      - (viewOrderById.get(rightId) ?? Number.MAX_SAFE_INTEGER)
    return byView || compareStrings(leftId, rightId)
  }

  occurrences.forEach(({ goalId }) => {
    const goal = graph.goalById.get(goalId)
      ?? fail(`target goal ${goalId} does not exist.`)
    const prerequisites = directRequires(goal, graph.goalById)
      .filter((prerequisiteId) => targetIds.has(prerequisiteId))
    prerequisiteIdsByGoalId.set(goalId, prerequisites)
    indegreeById.set(goalId, prerequisites.length)
    prerequisites.forEach((prerequisiteId) => {
      const dependents = dependentIdsByPrerequisiteId.get(prerequisiteId) ?? []
      dependents.push(goalId)
      dependentIdsByPrerequisiteId.set(prerequisiteId, dependents)
    })
  })

  const ready = occurrences
    .map(({ goalId }) => goalId)
    .filter((goalId) => (indegreeById.get(goalId) ?? 0) === 0)
    .sort(compareTargetIds)
  const ordered: string[] = []

  while (ready.length > 0) {
    const goalId = ready.shift()
    if (!goalId) break
    ordered.push(goalId)
    const dependents = [...(dependentIdsByPrerequisiteId.get(goalId) ?? [])].sort(compareTargetIds)
    dependents.forEach((dependentId) => {
      const nextIndegree = (indegreeById.get(dependentId) ?? 0) - 1
      indegreeById.set(dependentId, nextIndegree)
      if (nextIndegree === 0) {
        ready.push(dependentId)
        ready.sort(compareTargetIds)
      }
    })
  }

  if (ordered.length !== occurrences.length) {
    const cyclicGoalIds = occurrences
      .map(({ goalId }) => goalId)
      .filter((goalId) => (indegreeById.get(goalId) ?? 0) > 0)
      .sort(compareTargetIds)
    fail(`direct requires cycle inside the target projection: ${cyclicGoalIds.join(', ')}.`)
  }

  return ordered
}

/** The book's language: its links read their English fields in an English book (`resourceLinkInLanguage`). */
const bookLanguage = (locale: string): 'de' | 'en' => (locale.toLowerCase().startsWith('en') ? 'en' : 'de')

/**
 * The primary image of a goal page. An English book shows the English file only through its own
 * QA record (goal, `en`, that URL and the digest of its bytes) and, in a public book, only when
 * that record is approved; otherwise the main image with its own record, under English text.
 */
export const primaryVisualization = (
  goal: CanonicalAuthoringGoal,
  qaRecordsByGoalId: ReadonlyMap<string, GoalVisualizationQaRecord>,
  mode: GoalBookPublicationMode,
  language: 'de' | 'en',
): GoalBookVisualization | null => {
  const rawLinks = Array.isArray(goal.resourceLinks) ? goal.resourceLinks : []
  const primaryLinks = rawLinks
    .map((link, index) => ({
      record: resourceLinkInLanguage(asRecord(link, `goal ${goal.id} resourceLinks[${index}]`), language),
      index,
    }))
    .filter(({ record }) => record.type === 'goal-visualization' && record.role === 'primary')

  if (primaryLinks.length > 1) {
    fail(`goal ${goal.id} has more than one primary goal visualization.`)
  }
  if (primaryLinks.length === 0) return null

  const link = primaryLinks[0].record
  if (link.resourceType !== 'image') {
    fail(`goal ${goal.id} primary visualization must have resourceType image.`)
  }
  const linkedGoalId = optionalString(link.skillpilotId)
  if (linkedGoalId && linkedGoalId !== goal.id) {
    fail(`goal ${goal.id} primary visualization carries mismatching skillpilotId ${linkedGoalId}.`)
  }
  const authored = asRecord(rawLinks[primaryLinks[0].index], `goal ${goal.id} primary visualization`)
  const englishUrl = language === 'en' ? optionalString(authored.urlEn) : undefined
  const englishRecord = englishUrl ? qaRecordsByGoalId.get(goalVisualizationQaKey(goal.id, 'en')) : undefined
  if (englishRecord && englishRecord.imageUrl !== englishUrl) {
    fail(`goal ${goal.id} English primary visualization URL does not match its QA record.`)
  }
  const english = englishRecord !== undefined && (mode !== 'public' || englishRecord.approvedForPublication)
  const mainUrl = nonEmptyString(authored.url, `goal ${goal.id} primary visualization URL`)
  const qaRecord = english ? englishRecord : (qaRecordsByGoalId.get(goal.id)
    ?? fail(`goal ${goal.id} primary visualization has no current available QA record.`))
  const url = english ? englishRecord.imageUrl : mainUrl
  if (qaRecord.imageUrl !== url) {
    fail(`goal ${goal.id} primary visualization URL does not match its QA record.`)
  }
  if (mode === 'public' && !qaRecord.approvedForPublication) return null
  return {
    resourceType: 'image',
    title: nonEmptyString(link.title, `goal ${goal.id} primary visualization title`),
    url,
    ...(optionalString(link.altText) ? { altText: optionalString(link.altText) } : {}),
    originalDigest: qaRecord.assetSha256,
    qaStatus: qaRecord.qaStatus,
    approvedForPublication: qaRecord.approvedForPublication,
  }
}

const resolvedInternalReference = (
  goalId: string,
  goalById: ReadonlyMap<string, CanonicalAuthoringGoal>,
  pageNumberById: ReadonlyMap<string, number>,
): GoalBookReference => {
  const goal = goalById.get(goalId)
    ?? fail(`cannot resolve in-book reference ${goalId}.`)
  const pageNumber = pageNumberById.get(goalId)
  if (pageNumber === undefined) fail(`cannot resolve in-book reference ${goalId}.`)
  return {
    goalId,
    title: nonEmptyString(goal.title, `goal ${goalId} title`),
    anchor: goalAnchor(goalId),
    pageNumber,
  }
}

const resolvedExternalReference = (
  goalId: string,
  goalById: ReadonlyMap<string, CanonicalAuthoringGoal>,
  referenceLandscapeId: string | undefined,
  canonicalUrl: string | null,
  mode: GoalBookPublicationMode,
): GoalBookExternalReference => {
  const goal = goalById.get(goalId)
    ?? fail(`cannot resolve external prerequisite ${goalId}.`)
  if (mode === 'public' && canonicalUrl === null) {
    fail(`public model cannot resolve external canonical URL for ${goalId}.`)
  }
  return {
    goalId,
    title: nonEmptyString(goal.title, `goal ${goalId} title`),
    ...(referenceLandscapeId ? { landscapeId: referenceLandscapeId } : {}),
    canonicalUrl,
  }
}

const parseSourceManifest = (value: unknown): GoalBookSourceManifest => {
  const validator = cachedSourceManifestSchemaValidator
    ?? (cachedSourceManifestSchemaValidator = createSchemaValidator(
      GOAL_BOOK_SOURCE_MANIFEST_SCHEMA_PATH,
    ))
  if (!validator.validate(value)) {
    fail(`composition-view source manifest violates its closed JSON Schema: ${validator.ajv.errorsText(
      validator.validate.errors,
      { separator: '; ' },
    )}.`)
  }
  const manifest = value as GoalBookSourceManifest
  if ([...manifest.expectedJurisdictions].sort(compareStrings).join('\0')
    !== manifest.expectedJurisdictions.join('\0')) {
    fail('composition-view source manifest expectedJurisdictions must be sorted.')
  }
  if ([...manifest.sourcePaths].sort(compareStrings).join('\0') !== manifest.sourcePaths.join('\0')) {
    fail('composition-view source manifest sourcePaths must be sorted.')
  }
  return manifest
}

export const parseSubjectDurationModelPolicy = (
  value: unknown,
  subject: string,
  expectedJurisdictions: string[],
  sourceViews: readonly GoalBookDurationPolicyViewSource[],
): Map<string, GoalBookDurationModelPolicyDecision> => {
  const normalizedSubject = nonEmptyString(subject, 'landscape.subject')
  const record = asRecord(value, 'durationModelPolicy')
  if (record.schemaVersion !== 1) fail('durationModelPolicy.schemaVersion must be 1.')
  const sourceByViewId = new Map<string, GoalBookDurationPolicyViewSource>()
  sourceViews.forEach((source, index) => {
    const viewId = nonEmptyString(source.viewId, `durationPolicySourceViews[${index}].viewId`)
    if (sourceByViewId.has(viewId)) {
      fail(`atlas source manifest contains duplicate composition view ID ${viewId}.`)
    }
    sourceByViewId.set(viewId, source)
  })
  const decisions = Array.isArray(record.decisions)
    ? record.decisions
    : fail('durationModelPolicy.decisions must be an array.')
  const byJurisdiction = new Map<string, GoalBookDurationModelPolicyDecision>()
  const sourcePathsByJurisdiction = new Map<string, Set<string | undefined>>()
  const jurisdictionsBySourcePath = new Map<string, string>()
  decisions.forEach((rawDecision, index) => {
    const decision = asRecord(rawDecision, `durationModelPolicy.decisions[${index}]`)
    if (decision.subject !== normalizedSubject) return
    if (decision.status !== 'reviewed') {
      fail(`${normalizedSubject} duration-model decision ${index} is not reviewed.`)
    }
    const jurisdiction = nonEmptyString(
      decision.jurisdiction,
      `durationModelPolicy.decisions[${index}].jurisdiction`,
    )
    const durationModels = uniqueStringArray(
      decision.durationModels,
      `durationModelPolicy.decisions[${index}].durationModels`,
    )
    if (durationModels.some((duration) => duration !== 'G8' && duration !== 'G9')) {
      fail(`duration-model policy has unsupported duration for ${jurisdiction}.`)
    }
    const normalizedDurations = durationModels as Array<'G8' | 'G9'>
    if ([...normalizedDurations].sort(compareStrings).join('\0') !== normalizedDurations.join('\0')) {
      fail(`duration-model policy durations for ${jurisdiction} must be sorted.`)
    }
    const policyDecision = nonEmptyString(
      decision.decision,
      `durationModelPolicy.decisions[${index}].decision`,
    )
    if (![
      'single-duration-source',
      'duration-neutral-projection',
      'dual-duration-different-projection',
    ].includes(policyDecision)) {
      fail(`duration-model policy has unsupported decision for ${jurisdiction}.`)
    }
    if (policyDecision === 'single-duration-source' && normalizedDurations.length !== 1) {
      fail(`single-duration policy for ${jurisdiction} must declare exactly one duration.`)
    }
    if (
      policyDecision === 'duration-neutral-projection'
      && normalizedDurations.join('\0') !== 'G8\0G9'
    ) {
      fail(`duration-neutral policy for ${jurisdiction} must declare G8 and G9 exactly.`)
    }
    const stage = nonEmptyString(
      decision.stage,
      `durationModelPolicy.decisions[${index}].stage`,
    )
    if (stage !== 'SekI' && stage !== 'SekI+SekII') {
      fail(`duration-model policy has unsupported stage ${stage} for ${jurisdiction}.`)
    }
    const compositionViewIds = decision.compositionViewIds === undefined
      ? []
      : uniqueStringArray(
        decision.compositionViewIds,
        `durationModelPolicy.decisions[${index}].compositionViewIds`,
      )
    compositionViewIds.forEach((viewId) => {
      if (!sourceByViewId.has(viewId)) {
        fail(`duration-model policy for ${jurisdiction} references unbound composition view ${viewId}.`)
      }
    })
    if (policyDecision === 'dual-duration-different-projection') {
      if (normalizedDurations.join('\0') !== 'G8\0G9' || compositionViewIds.length === 0) {
        fail(`dual-duration policy for ${jurisdiction} lacks G8/G9 view bindings.`)
      }
    } else if (compositionViewIds.length > 0) {
      fail(`${policyDecision} policy for ${jurisdiction} must not bind duration-specific views.`)
    }
    const effectiveDecision: GoalBookDurationModelPolicyDecision = {
      jurisdiction,
      stage,
      durationModels: normalizedDurations,
      decision: policyDecision as GoalBookDurationModelPolicyDecision['decision'],
      compositionViewIds,
    }
    const sourcePath = decision.sourceExtractionPath === undefined
      ? undefined
      : nonEmptyString(
        decision.sourceExtractionPath,
        `durationModelPolicy.decisions[${index}].sourceExtractionPath`,
      )
    const existing = byJurisdiction.get(jurisdiction)
    if (existing) {
      const sourcePaths = sourcePathsByJurisdiction.get(jurisdiction)!
      if (!sourcePath || sourcePaths.has(undefined)) {
        fail(`multiple ${normalizedSubject} duration-model decisions for ${jurisdiction} must each declare sourceExtractionPath.`)
      }
      if (stableGoalBookJson(existing) !== stableGoalBookJson(effectiveDecision)) {
        fail(`duration-model policy contains conflicting ${normalizedSubject} decisions for ${jurisdiction}.`)
      }
    }
    if (sourcePath && jurisdictionsBySourcePath.has(sourcePath)) {
      fail(`duration-model policy contains duplicate ${normalizedSubject} sourceExtractionPath ${sourcePath}.`)
    }
    if (sourcePath) jurisdictionsBySourcePath.set(sourcePath, jurisdiction)
    if (!existing) {
      byJurisdiction.set(jurisdiction, effectiveDecision)
      sourcePathsByJurisdiction.set(jurisdiction, new Set())
    }
    // Each source row has been validated; only identical effective policies merge.
    sourcePathsByJurisdiction.get(jurisdiction)!.add(sourcePath)
  })
  const actualJurisdictions = [...byJurisdiction.keys()].sort(compareStrings)
  if (actualJurisdictions.join('\0') !== expectedJurisdictions.join('\0')) {
    fail(`duration-model policy must contain exactly one reviewed ${normalizedSubject} decision per atlas jurisdiction.`)
  }

  const durationRole = (source: GoalBookDurationPolicyViewSource): string => {
    if (source.stage === 'SekI' && source.courseProfile === null) return 'SekI'
    if (source.stage === 'CrossStage' && source.courseProfile === 'GK') return 'CrossStage:GK'
    if (source.stage === 'CrossStage' && source.courseProfile === 'LK') return 'CrossStage:LK'
    return fail(
      `duration-specific atlas source ${source.viewId} has unsupported role ${source.stage}/${source.courseProfile ?? 'none'}.`,
    )
  }
  expectedJurisdictions.forEach((jurisdiction) => {
    const decision = byJurisdiction.get(jurisdiction)
      ?? fail(`atlas has no duration-model policy for ${jurisdiction}.`)
    const durationSources = sourceViews.filter((source) => (
      source.jurisdiction === jurisdiction && source.durationModel !== null
    ))
    if (decision.decision !== 'dual-duration-different-projection') {
      if (durationSources.length > 0) {
        fail(
          `${decision.decision} policy for ${jurisdiction} must not admit duration-specific atlas sources.`,
        )
      }
      return
    }

    const declaredSources = decision.compositionViewIds.map((viewId) => {
      const source = sourceByViewId.get(viewId)
        ?? fail(`duration-model policy for ${jurisdiction} references unbound composition view ${viewId}.`)
      if (source.jurisdiction !== jurisdiction) {
        fail(`duration-model policy for ${jurisdiction} binds foreign view ${viewId} from ${source.jurisdiction}.`)
      }
      if (source.durationModel === null) {
        fail(`dual-duration policy for ${jurisdiction} binds duration-neutral view ${viewId}.`)
      }
      return source
    })
    const declaredIds = [...decision.compositionViewIds].sort(compareStrings)
    const actualIds = durationSources.map(({ viewId }) => viewId).sort(compareStrings)
    if (declaredIds.join('\0') !== actualIds.join('\0')) {
      fail(
        `dual-duration policy for ${jurisdiction} must bind exactly every duration-specific atlas source.`,
      )
    }

    const actualRoleKeys = declaredSources
      .map((source) => `${source.durationModel}\0${durationRole(source)}`)
      .sort(compareStrings)
    const expectedRoleKeys = (['G8', 'G9'] as const)
      .flatMap((durationModel) => [
        `${durationModel}\0CrossStage:GK`,
        `${durationModel}\0CrossStage:LK`,
        `${durationModel}\0SekI`,
      ])
      .sort(compareStrings)
    if (
      actualRoleKeys.length !== expectedRoleKeys.length
      || actualRoleKeys.join('\0') !== expectedRoleKeys.join('\0')
    ) {
      fail(
        `dual-duration policy for ${jurisdiction} must bind exactly one SekI, CrossStage/GK, and CrossStage/LK view for each of G8 and G9.`,
      )
    }
  })
  return byJurisdiction
}

const compileGoalBookViewSource = (
  source: GoalBookCompositionViewBuildSource,
  landscape: CanonicalAuthoringLandscape,
  semanticKindByGoalId: ReadonlyMap<string, string>,
): CompiledGoalBookViewSource => {
  const path = nonEmptyString(source.path, 'composition-view source path')
  const view = normalizeCompositionView(source.view)
  if (view.landscapeId !== landscape.landscapeId) {
    fail(`composition view ${path} landscapeId ${view.landscapeId} does not match ${landscape.landscapeId}.`)
  }
  const compilation = compileCompositionView(view, landscape)
  const errors = compilation.findings.filter(({ severity }) => severity === 'error')
  if (errors.length > 0) {
    fail(`invalid composition view ${path}: ${errors
      .map((finding) => `${finding.code}${finding.goalId ? ` ${finding.goalId}` : ''}: ${finding.message}`)
      .join(' | ')}`)
  }
  const unfilteredTargetCollection = collectTargetAtomicGoals(
    compilation.compiledRootNodes,
    landscape,
  )
  const { targetGoalIds } = collectCompositionProjectionRoleGoalIds(
    view.rootNodes,
    new Map(landscape.goals.map((goal) => [goal.id, goal] as const)),
  )
  const targetCollection = {
    ...unfilteredTargetCollection,
    occurrences: unfilteredTargetCollection.occurrences
      .filter(({ goalId }) => targetGoalIds.has(goalId)),
  }
  const curricularAtomicGoalIds = new Set(targetCollection.occurrences
    .filter(({ goalId }) => semanticKindByGoalId.get(goalId) === 'curricularAtomic')
    .map(({ goalId }) => goalId))
  return { path, rawView: source.view, view, compilation, targetCollection, curricularAtomicGoalIds }
}

const buildNavigationGoalGraph = (
  landscape: CanonicalAuthoringLandscape,
  primaryGoalIds: ReadonlySet<string>,
  semanticKindByGoalId: ReadonlyMap<string, string>,
): GoalBookNavigationGoalGraph => {
  const graphWithoutDigest = {
    schemaVersion: GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION,
    landscapeId: nonEmptyString(landscape.landscapeId, 'navigation skill graph landscapeId'),
    title: nonEmptyString(landscape.title, 'navigation skill graph title'),
    goals: landscape.goals
      .filter(({ id }) => primaryGoalIds.has(id))
      .map((goal) => ({
        id: goal.id,
        title: nonEmptyString(goal.title, `navigation goal ${goal.id} title`),
        contains: goal.contains.map(normalizeGoalRef),
        type: resolveCanonicalNodeType(goal),
        ...(goal.tags && goal.tags.length > 0 ? { tags: [...goal.tags] } : {}),
        semanticKind: semanticKindByGoalId.get(goal.id)
          ?? fail(`navigation goal ${goal.id} has no authoritative semanticKind.`),
      })),
  }
  return { ...graphWithoutDigest, digest: digest(graphWithoutDigest) }
}

const exactGoalSetDifference = (
  left: ReadonlySet<string>,
  right: ReadonlySet<string>,
): string[] => [...left].filter((goalId) => !right.has(goalId)).sort(compareStrings)

const compileBoundNavigationProjection = (
  rawView: unknown,
  goalGraph: GoalBookNavigationGoalGraph,
  expectedGoalIds: ReadonlySet<string>,
): GoalBookChapterProjection => {
  const allCurricularAtomicGoalIds = new Set(goalGraph.goals
    .filter(({ semanticKind }) => semanticKind === 'curricularAtomic')
    .map(({ id }) => id))
  const result = compileGoalBookChapterProjection(
    rawView,
    goalGraph,
    allCurricularAtomicGoalIds,
  )
  if (!result.projection) {
    fail(`invalid bound navigation view: ${result.findings
      .filter(({ severity }) => severity === 'error')
      .map((finding) => `${finding.code}${finding.goalId ? ` ${finding.goalId}` : ''}: ${finding.message}`)
      .join(' | ')}`)
  }

  const actualGoalIds = new Set(result.projection.placements.map(({ goalId }) => goalId))
  const missingGoalIds = exactGoalSetDifference(expectedGoalIds, actualGoalIds)
  const unexpectedGoalIds = exactGoalSetDifference(actualGoalIds, expectedGoalIds)
  if (missingGoalIds.length > 0 || unexpectedGoalIds.length > 0) {
    const summarize = (goalIds: string[]) => (
      `${goalIds.slice(0, 8).join(', ')}${goalIds.length > 8 ? ` (+${goalIds.length - 8})` : ''}`
    )
    fail(
      'bound navigation view must place every atlas curricularAtomic goal exactly once; '
      + `missing [${summarize(missingGoalIds)}], unexpected [${summarize(unexpectedGoalIds)}].`,
    )
  }
  return result.projection
}

const targetCollectionFromProjection = (
  projection: GoalBookChapterProjection,
): TargetGoalCollection => ({
  occurrences: projection.placements.map((placement) => ({
    goalId: placement.goalId,
    breadcrumbs: [...placement.breadcrumbs],
    chapterIds: [...placement.chapterIds],
    viewOrder: placement.navigationOrder,
    treeOrder: placement.treeOrder,
  })),
  chapterDrafts: projection.chapters.map(({ chapterId, label, parentChapterId, treeOrder }) => ({
    chapterId,
    label,
    parentChapterId,
    treeOrder,
  })),
})

export const buildGoalBookModel = ({
  prerequisiteReductionContext,
  landscape: rawLandscape,
  compositionView: rawCompositionView,
  compositionViewManifest: rawCompositionViewManifest,
  compositionViewSources: rawCompositionViewSources,
  navigationView: rawNavigationView,
  externalLandscapeSources: rawExternalLandscapeSources,
  durationModelPolicy: rawDurationModelPolicy,
  semanticKindLedger: rawSemanticKindLedger,
  goalVisualizationQa: rawGoalVisualizationQa,
  goalVisualizationAssetDigests,
  evidenceReviewSources: rawEvidenceReviewSources,
  config,
}: GoalBookBuildInput): GoalBookModel => {
  const bookId = nonEmptyString(config.bookId, 'config.bookId')
  const bookTitle = nonEmptyString(config.title, 'config.title')
  const landscapePath = nonEmptyString(config.landscapePath, 'config.landscapePath')
  const compositionViewPath = optionalString(config.compositionViewPath)
  const compositionViewManifestPath = optionalString(config.compositionViewManifestPath)
  const atlasCourseProfilePolicy = config.atlasCourseProfilePolicy
  if (atlasCourseProfilePolicy !== undefined && atlasCourseProfilePolicy !== GOAL_BOOK_ATLAS_COURSE_PROFILE_POLICY) {
    fail(`config.atlasCourseProfilePolicy must be ${GOAL_BOOK_ATLAS_COURSE_PROFILE_POLICY}.`)
  }
  if (atlasCourseProfilePolicy && !compositionViewManifestPath) {
    fail('config.atlasCourseProfilePolicy requires a composition-view source manifest.')
  }
  if ((compositionViewPath ? 1 : 0) + (compositionViewManifestPath ? 1 : 0) !== 1) {
    fail('config must define exactly one of compositionViewPath or compositionViewManifestPath.')
  }
  const semanticKindLedgerPath = nonEmptyString(
    config.semanticKindLedgerPath,
    'config.semanticKindLedgerPath',
  )
  const goalVisualizationQaPath = nonEmptyString(
    config.goalVisualizationQaPath,
    'config.goalVisualizationQaPath',
  )
  const mode = publicationMode(config.publicationMode, 'config.publicationMode')
  const normalizedAtlasBaseUrl = atlasBaseUrl(config.atlasBaseUrl, 'config.atlasBaseUrl')
  const evidenceReviewPaths = uniqueStringArray(
    config.evidenceReviewPaths,
    'config.evidenceReviewPaths',
  )
  const externalLandscapePaths = config.externalLandscapePaths
    ? uniqueStringArray(config.externalLandscapePaths, 'config.externalLandscapePaths')
    : []
  const externalLandscapeSources = rawExternalLandscapeSources ?? []
  if (externalLandscapeSources.length !== externalLandscapePaths.length) {
    fail('externalLandscapeSources must match config.externalLandscapePaths exactly.')
  }
  externalLandscapeSources.forEach((source, index) => {
    if (source.path !== externalLandscapePaths[index]) {
      fail(`externalLandscapeSources[${index}].path does not match config.externalLandscapePaths.`)
    }
  })

  const resolvedExternalLandscapes = resolveExternalLandscapes(
    rawLandscape,
    externalLandscapeSources,
    [rawCompositionView, ...(rawCompositionViewSources ?? []).map(({ view }) => view)]
      .filter((view) => view !== undefined),
  )
  const {
    landscape,
    primaryGoalIds,
    externalLandscapeIdByGoalId,
    sourceBindings: externalLandscapeBindings,
  } = resolvedExternalLandscapes

  const locale = nonEmptyString((landscape as Record<string, unknown>).locale, 'landscape.locale')
  const landscapeId = nonEmptyString(landscape.landscapeId, 'landscape.landscapeId')

  const semanticKindLedger = parseSemanticKindLedger(
    rawSemanticKindLedger,
    rawLandscape,
    landscapeId,
    landscapePath,
    prerequisiteReductionContext,
  )
  const sourceManifest = compositionViewManifestPath
    ? parseSourceManifest(rawCompositionViewManifest)
    : null
  if (sourceManifest && sourceManifest.landscapeId !== landscapeId) {
    fail(`composition-view source manifest targets ${sourceManifest.landscapeId}, expected ${landscapeId}.`)
  }
  let compiledViewSources: CompiledGoalBookViewSource[]
  if (sourceManifest) {
    if (!Array.isArray(rawCompositionViewSources)) {
      fail('compositionViewSources must be provided for a source manifest.')
    }
    if (rawCompositionViewSources.length !== sourceManifest.sourcePaths.length) {
      fail('compositionViewSources must match source manifest paths exactly.')
    }
    compiledViewSources = rawCompositionViewSources.map((source, index) => {
      if (source.path !== sourceManifest.sourcePaths[index]) {
        fail(`compositionViewSources[${index}].path does not match the source manifest.`)
      }
      return compileGoalBookViewSource(source, landscape, semanticKindLedger.semanticKindByGoalId)
    })
  } else {
    if (rawCompositionView === undefined || !compositionViewPath) {
      fail('compositionView must be provided for a single-view build.')
    }
    compiledViewSources = [compileGoalBookViewSource(
      { path: compositionViewPath, view: rawCompositionView },
      landscape,
      semanticKindLedger.semanticKindByGoalId,
    )]
  }
  const viewId = sourceManifest?.manifestId ?? compiledViewSources[0].view.viewId
  const subject = sourceManifest
    ? nonEmptyString((landscape as Record<string, unknown>).subject, 'landscape.subject')
    : null
  const durationPolicyByJurisdiction = sourceManifest
    ? parseSubjectDurationModelPolicy(
      rawDurationModelPolicy,
      subject!,
      sourceManifest.expectedJurisdictions,
      compiledViewSources.map(({ view }) => ({
        viewId: view.viewId,
        jurisdiction: optionalString(view.scope.jurisdiction) ?? '',
        stage: optionalString(view.scope.stage) ?? '',
        durationModel: (optionalString(view.scope.durationModel) ?? null) as 'G8' | 'G9' | null,
        courseProfile: (optionalString(view.scope.courseProfile) ?? null) as 'GK' | 'LK' | null,
      })),
    )
    : null
  const membershipTargetCollection = sourceManifest
    ? collectAtlasTargetUnion(compiledViewSources)
    : compiledViewSources[0].targetCollection
  const compositionScope = sourceManifest
    ? { schoolForm: 'Gymnasium' }
    : compiledViewSources[0].view.scope
  const goalVisualizationQaRecords = parseGoalVisualizationQa(
    rawGoalVisualizationQa,
    landscapeId,
    goalVisualizationAssetDigests,
  )
  const evidenceReviews = parseEvidenceReviewSources(
    rawEvidenceReviewSources,
    evidenceReviewPaths,
    landscape,
    semanticKindLedger.semanticKindByGoalId,
    goalVisualizationQaRecords,
    rawLandscape,
    prerequisiteReductionContext,
  )
  const projectedOccurrences = membershipTargetCollection.occurrences
    .filter(({ goalId }) => primaryGoalIds.has(goalId))
  const membershipOccurrences = projectedOccurrences.filter(({ goalId }) => (
    semanticKindLedger.semanticKindByGoalId.get(goalId) === 'curricularAtomic'
  ))
  if (membershipOccurrences.length === 0) {
    fail(`edition ${GOAL_BOOK_EDITION} contains no target curricularAtomic goals.`)
  }
  if (sourceManifest && membershipOccurrences.length !== sourceManifest.expectedCurricularAtomicGoalCount) {
    fail(`atlas source union has ${membershipOccurrences.length} curricularAtomic targets; expected ${sourceManifest.expectedCurricularAtomicGoalCount}.`)
  }
  const navigationGoalGraph = buildNavigationGoalGraph(
    landscape,
    primaryGoalIds,
    semanticKindLedger.semanticKindByGoalId,
  )
  const navigationViewPath = sourceManifest?.navigationViewPath ?? compositionViewPath!
  const navigationView = sourceManifest ? rawNavigationView : rawCompositionView
  if (navigationView === undefined) {
    fail('navigationView must be provided for an atlas source manifest.')
  }
  const navigationProjection = compileBoundNavigationProjection(
    navigationView,
    navigationGoalGraph,
    new Set(membershipOccurrences.map(({ goalId }) => goalId)),
  )
  const targetCollection = targetCollectionFromProjection(navigationProjection)
  const occurrences = targetCollection.occurrences
  const excludedTargetGoals: GoalBookExcludedTarget[] = projectedOccurrences
    .filter(({ goalId }) => semanticKindLedger.semanticKindByGoalId.get(goalId) !== 'curricularAtomic')
    .map(({ goalId }) => {
      const goal = landscape.goals.find((candidate) => candidate.id === goalId)
        ?? fail(`cannot classify projected target goal ${goalId}.`)
      const semanticKind = semanticKindLedger.semanticKindByGoalId.get(goalId)
        ?? fail(`cannot classify projected target goal ${goalId}.`)
      return {
        goalId,
        title: nonEmptyString(goal.title, `goal ${goalId} title`),
        semanticKind,
        reason: 'not-curricular-atomic' as const,
      }
    })
  const occurrenceById = new Map(occurrences.map((occurrence) => [occurrence.goalId, occurrence]))
  const orderedGoalIds = topologicallyOrderTargets(occurrences, landscape)
  const pageNumberById = new Map(orderedGoalIds.map((goalId, index) => [goalId, index + 1]))
  const targetIds = new Set(orderedGoalIds)
  const applicabilityByGoalId = sourceManifest
    ? normalizeAtlasApplicability(
      compiledViewSources,
      targetIds,
      sourceManifest.expectedJurisdictions,
      durationPolicyByJurisdiction!,
      new Map(landscape.goals.map((goal) => [goal.id, goal])),
      atlasCourseProfilePolicy,
    )
    : null
  const graph = buildCanonicalGraphIndex(landscape)
  const internalDependentsById = new Map<string, string[]>()
  const allDependentsById = new Map<string, string[]>()

  landscape.goals.filter(({ id }) => primaryGoalIds.has(id)).forEach((goal) => {
    directRequires(goal, graph.goalById).forEach((prerequisiteId) => {
      const dependents = allDependentsById.get(prerequisiteId) ?? []
      dependents.push(goal.id)
      allDependentsById.set(prerequisiteId, dependents)
    })
  })

  orderedGoalIds.forEach((goalId) => {
    const goal = graph.goalById.get(goalId)
      ?? fail(`target goal ${goalId} is missing after ordering.`)
    directRequires(goal, graph.goalById)
      .filter((prerequisiteId) => targetIds.has(prerequisiteId))
      .forEach((prerequisiteId) => {
        const dependents = internalDependentsById.get(prerequisiteId) ?? []
        dependents.push(goalId)
        internalDependentsById.set(prerequisiteId, dependents)
      })
  })

  const pagesWithoutFingerprints = orderedGoalIds.map((goalId, index) => {
    const goal = graph.goalById.get(goalId)
      ?? fail(`cannot materialize target goal ${goalId}.`)
    const occurrence = occurrenceById.get(goalId)
      ?? fail(`cannot materialize target goal ${goalId}.`)
    const allPrerequisiteIds = directRequires(goal, graph.goalById)
    const internalPrerequisiteIds = allPrerequisiteIds.filter((prerequisiteId) => targetIds.has(prerequisiteId))
    const externalPrerequisiteIds = allPrerequisiteIds.filter((prerequisiteId) => !targetIds.has(prerequisiteId))
    const compareByPage = (leftId: string, rightId: string) => (
      (pageNumberById.get(leftId) ?? Number.MAX_SAFE_INTEGER)
      - (pageNumberById.get(rightId) ?? Number.MAX_SAFE_INTEGER)
      || compareStrings(leftId, rightId)
    )
    const shortKey = optionalString(goal.shortKey)
    return {
      pageNumber: index + 1,
      navigationOrder: occurrence.viewOrder,
      treeOrder: occurrence.treeOrder,
      goalId,
      ...(shortKey ? { shortKey } : {}),
      anchor: goalAnchor(goalId),
      title: nonEmptyString(goal.title, `goal ${goalId} title`),
      description: nonEmptyString(goal.description, `goal ${goalId} description`),
      breadcrumbs: [...occurrence.breadcrumbs],
      chapterIds: [...occurrence.chapterIds],
      ...(applicabilityByGoalId
        ? { applicability: applicabilityByGoalId.get(goalId)
          ?? fail(`cannot materialize applicability for ${goalId}.`) }
        : {}),
      requires: internalPrerequisiteIds
        .sort(compareByPage)
        .map((prerequisiteId) => resolvedInternalReference(prerequisiteId, graph.goalById, pageNumberById)),
      reverseRequires: [...(internalDependentsById.get(goalId) ?? [])]
        .sort(compareByPage)
        .map((dependentId) => resolvedInternalReference(dependentId, graph.goalById, pageNumberById)),
      externalPrerequisites: externalPrerequisiteIds
        .map((prerequisiteId) => {
          const referenceLandscapeId = externalLandscapeIdByGoalId.get(prerequisiteId)
          return resolvedExternalReference(
            prerequisiteId,
            graph.goalById,
            referenceLandscapeId,
            canonicalGoalUrl(normalizedAtlasBaseUrl, referenceLandscapeId ?? landscapeId, prerequisiteId,
              { landscapeId, edition: GOAL_BOOK_EDITION }),
            mode,
          )
        }),
      externalReverseRequires: [...(allDependentsById.get(goalId) ?? [])]
        .filter((dependentId) => !targetIds.has(dependentId))
        .sort(compareStrings)
        .map((dependentId) => resolvedExternalReference(
          dependentId,
          graph.goalById,
          undefined,
          canonicalGoalUrl(normalizedAtlasBaseUrl, landscapeId, dependentId, { landscapeId, edition: GOAL_BOOK_EDITION }),
          mode,
        )),
      visualization: primaryVisualization(goal, goalVisualizationQaRecords, mode, bookLanguage(locale)),
      evidenceReview: evidenceReviews.summaryByGoalId.get(goalId) ?? null,
    }
  })

  const pages: GoalBookPage[] = pagesWithoutFingerprints.map((page) => {
    const goal = graph.goalById.get(page.goalId)
      ?? fail(`cannot fingerprint target goal ${page.goalId}.`)
    const effectiveSemanticKind = semanticKindLedger.semanticKindByGoalId.get(goal.id)
      ?? fail(`cannot bind authoritative semanticKind for target goal ${page.goalId}.`)
    const pageWithGoalFingerprint = {
      ...page,
      goalFingerprint: fingerprintGoalForEvidence(
        goal as unknown as LearningGoal,
        GOAL_BOOK_GOAL_FINGERPRINT_RULE_VERSION,
        effectiveSemanticKind,
      ),
    }
    return {
      ...pageWithGoalFingerprint,
      pageFingerprint: digest({
        modelSchemaVersion: GOAL_BOOK_MODEL_SCHEMA_VERSION,
        edition: GOAL_BOOK_EDITION,
        page: pageWithGoalFingerprint,
      }),
    }
  })

  const chapters: GoalBookChapter[] = targetCollection.chapterDrafts
    .map((chapter, order) => {
      const chapterPages = pages.filter((page) => page.chapterIds.includes(chapter.chapterId))
      return {
        ...chapter,
        order,
        goalIds: chapterPages.map(({ goalId }) => goalId),
        pageNumbers: chapterPages.map(({ pageNumber }) => pageNumber),
      }
    })
    .filter(({ goalIds }) => goalIds.length > 0)
  const navigationTitle = navigationProjection.title ?? bookTitle
  const navigationViewDigest = digest(navigationView)
  const navigationProjectionFingerprint = digest({
    ...navigationProjection,
    title: navigationTitle,
  })

  const modelWithoutDigest = {
    schemaVersion: GOAL_BOOK_MODEL_SCHEMA_VERSION,
    book: {
      id: bookId,
      title: bookTitle,
      locale,
      landscapeId,
      viewId,
      scope: normalizeScope(compositionScope),
      pageCount: pages.length,
      projectedAtomicGoalCount: projectedOccurrences.length,
      excludedTargetAtomicGoalCount: excludedTargetGoals.length,
      edition: GOAL_BOOK_EDITION,
      publicationMode: mode,
      atlasBaseUrl: normalizedAtlasBaseUrl ?? null,
      oneGoalPerPage: true as const,
    },
    source: {
      landscapePath,
      compositionViewPath: compositionViewPath ?? compositionViewManifestPath!,
      semanticKindLedgerPath,
      goalVisualizationQaPath,
      landscapeDigest: digest(rawLandscape),
      compositionViewDigest: digest(sourceManifest ? rawCompositionViewManifest : rawCompositionView),
      semanticKindLedgerDigest: digest(rawSemanticKindLedger),
      goalVisualizationQaDigest: digest(rawGoalVisualizationQa),
      ...(sourceManifest && compositionViewManifestPath ? {
        ...(atlasCourseProfilePolicy ? { atlasCourseProfilePolicy } : {}),
        compositionViewManifestPath,
        compositionViewManifestDigest: digest(rawCompositionViewManifest),
        compositionViewSources: compiledViewSources.map((source) => ({
          path: source.path,
          viewId: source.view.viewId,
          scope: normalizeScope(source.view.scope),
          digest: digest(source.rawView),
          projectionFingerprint: digest({
            viewId: source.view.viewId,
            scope: normalizeScope(source.view.scope),
            curricularAtomicGoalIds: [...source.curricularAtomicGoalIds].sort(compareStrings),
          }),
        })),
        navigationOwnership: sourceManifest.navigationOwnership,
        navigationViewPath: sourceManifest.navigationViewPath,
        navigationViewDigest,
        navigationProjectionFingerprint,
        durationModelPolicyPath: sourceManifest.durationModelPolicyPath,
        durationModelPolicyDigest: digest(rawDurationModelPolicy),
      } : {}),
      ...(externalLandscapeBindings.length > 0
        ? { externalLandscapes: externalLandscapeBindings }
        : {}),
      evidenceReviewSources: evidenceReviews.sources,
      goalFingerprintRuleVersion: GOAL_BOOK_GOAL_FINGERPRINT_RULE_VERSION,
    },
    navigation: {
      schemaVersion: GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION,
      canonicalProjectionSource: {
        path: navigationViewPath,
        viewId: navigationProjection.viewId,
        title: navigationTitle,
        scope: normalizeScope(navigationProjection.scope),
        digest: navigationViewDigest,
        projectionFingerprint: navigationProjectionFingerprint,
      },
      goalGraph: navigationGoalGraph,
    },
    chapters,
    pages,
    excludedTargetGoals,
  }

  return {
    ...modelWithoutDigest,
    digest: digest(modelWithoutDigest),
  }
}

type GoalBookReferencePage = Pick<GoalBookPage, 'goalId' | 'title' | 'anchor' | 'pageNumber' | 'requires'
  | 'reverseRequires' | 'externalPrerequisites' | 'externalReverseRequires'>

/** In-book references resolve exactly, point backward (requires) or forward (reverse), and are reciprocal. */
const assertExactPageReferences = (
  pages: readonly GoalBookReferencePage[],
  pageByGoalId: ReadonlyMap<string, GoalBookReferencePage>,
  externalLandscapeIds: ReadonlySet<string>,
  book: { landscapeId: string; atlasBaseUrl: string | null; publicationMode: GoalBookPublicationMode; edition: string },
): void => {
  const exactInternalReference = (
    owner: GoalBookReferencePage,
    relation: 'requires' | 'reverseRequires',
    reference: GoalBookReference,
  ) => {
    const target = pageByGoalId.get(reference.goalId)
      ?? fail(`${owner.goalId}.${relation} references missing in-book goal ${reference.goalId}.`)
    if (
      reference.title !== target.title
      || reference.anchor !== target.anchor
      || reference.pageNumber !== target.pageNumber
    ) {
      fail(`${owner.goalId}.${relation} does not resolve exactly to ${reference.goalId}.`)
    }
    if (relation === 'requires' && target.pageNumber >= owner.pageNumber) {
      fail(`${owner.goalId}.requires points forward to ${reference.goalId}.`)
    }
    if (relation === 'reverseRequires' && target.pageNumber <= owner.pageNumber) {
      fail(`${owner.goalId}.reverseRequires points backward to ${reference.goalId}.`)
    }
    const reciprocal = relation === 'requires' ? target.reverseRequires : target.requires
    if (!reciprocal.some(({ goalId }) => goalId === owner.goalId)) {
      fail(`${owner.goalId}.${relation} has no reciprocal reference at ${reference.goalId}.`)
    }
  }

  pages.forEach((page) => {
    page.requires.forEach((reference) => exactInternalReference(page, 'requires', reference))
    page.reverseRequires.forEach((reference) => (
      exactInternalReference(page, 'reverseRequires', reference)
    ))
    const validateExternalReference = (reference: GoalBookExternalReference) => {
      const { goalId } = reference
      if (pageByGoalId.has(goalId)) {
        fail(`${page.goalId} contains in-book goal ${goalId} as external reference.`)
      }
      if (reference.landscapeId !== undefined) {
        if (
          reference.landscapeId === book.landscapeId
          || !externalLandscapeIds.has(reference.landscapeId)
        ) {
          fail(`${page.goalId} references unbound external landscape ${reference.landscapeId}.`)
        }
      }
      const expectedUrl = canonicalGoalUrl(
        book.atlasBaseUrl ?? undefined,
        reference.landscapeId ?? book.landscapeId,
        goalId,
        book,
      )
      if (reference.canonicalUrl !== expectedUrl) {
        fail(`${page.goalId} has invalid external canonical URL for ${goalId}.`)
      }
      if (book.publicationMode === 'public' && reference.canonicalUrl === null) {
        fail(`public model has no external canonical URL for ${goalId}.`)
      }
    }
    page.externalPrerequisites.forEach(validateExternalReference)
    page.externalReverseRequires.forEach(validateExternalReference)
  })
}

type GoalBookChapterPage = Pick<GoalBookPage, 'goalId' | 'pageNumber' | 'breadcrumbs' | 'chapterIds' | 'treeOrder'>

/** Chapters list exactly their pages, parents come first, and chapters and pages form one preorder. */
const assertChapterMembership = (chapters: readonly GoalBookChapter[], pages: readonly GoalBookChapterPage[]): void => {
  const chapterById = new Map<string, GoalBookChapter>()
  chapters.forEach((chapter, index) => {
    if (chapterById.has(chapter.chapterId)) fail(`duplicate chapter ${chapter.chapterId}.`)
    if (chapter.order !== index) {
      fail(`chapter ${chapter.chapterId} has non-contiguous order ${chapter.order}.`)
    }
    if (chapter.parentChapterId !== null && !chapterById.has(chapter.parentChapterId)) {
      fail(`chapter ${chapter.chapterId} has missing or forward parent ${chapter.parentChapterId}.`)
    }
    const expectedPages = pages.filter((page) => page.chapterIds.includes(chapter.chapterId))
    if (
      stableGoalBookJson(chapter.goalIds) !== stableGoalBookJson(expectedPages.map(({ goalId }) => goalId))
      || stableGoalBookJson(chapter.pageNumbers)
        !== stableGoalBookJson(expectedPages.map(({ pageNumber }) => pageNumber))
    ) {
      fail(`chapter ${chapter.chapterId} page membership is inconsistent.`)
    }
    expectedPages.forEach((page) => {
      const pathIndex = page.chapterIds.indexOf(chapter.chapterId)
      if (page.breadcrumbs[pathIndex] !== chapter.label) {
        fail(`page ${page.goalId} has inconsistent label for chapter ${chapter.chapterId}.`)
      }
      const expectedParent = pathIndex === 0 ? null : page.chapterIds[pathIndex - 1]
      if (chapter.parentChapterId !== expectedParent) {
        fail(`page ${page.goalId} has inconsistent parent for chapter ${chapter.chapterId}.`)
      }
    })
    chapterById.set(chapter.chapterId, chapter)
  })
  pages.forEach((page) => page.chapterIds.forEach((chapterId) => {
    if (!chapterById.has(chapterId)) fail(`page ${page.goalId} references missing chapter ${chapterId}.`)
  }))
  const treeOrders = [
    ...chapters.map(({ treeOrder }) => treeOrder),
    ...pages.map(({ treeOrder }) => treeOrder),
  ].sort((left, right) => left - right)
  if (treeOrders.some((order, index) => order !== index)) {
    fail('chapter and page treeOrder values must form one unique contiguous preorder from zero.')
  }
}

/** The navigation `goalGraph` is bound by its digest and closed under `contains`. */
const assertNavigationGoalGraph = (goalGraph: GoalBookNavigationGoalGraph): void => {
  const { digest: graphDigest, ...goalGraphWithoutDigest } = goalGraph
  if (graphDigest !== digest(goalGraphWithoutDigest)) {
    fail(`navigation.goalGraph has stale digest; expected ${digest(goalGraphWithoutDigest)}.`)
  }
  const graphGoalIds = goalGraph.goals.map(({ id }) => id)
  if (new Set(graphGoalIds).size !== graphGoalIds.length) {
    fail('navigation.goalGraph contains duplicate goal IDs.')
  }
  const graphGoalIdSet = new Set(graphGoalIds)
  goalGraph.goals.forEach((goal) => {
    if (new Set(goal.contains).size !== goal.contains.length) {
      fail(`navigation goal ${goal.id} contains duplicate children.`)
    }
    goal.contains.forEach((childId) => {
      if (!graphGoalIdSet.has(childId)) {
        fail(`navigation goal ${goal.id} references missing child ${childId}.`)
      }
    })
    if (goal.type === 'atomic' && goal.contains.length > 0) {
      fail(`navigation atomic goal ${goal.id} contains children.`)
    }
    if (goal.type === 'cluster' && goal.contains.length === 0) {
      fail(`navigation cluster goal ${goal.id} has no children.`)
    }
  })
}

export const parseAndValidateGoalBookModel = (raw: unknown): GoalBookModel => {
  const value = typeof raw === 'string'
    ? parseJson(raw, 'goal-book model')
    : raw
  const schemaValidator = cachedGoalBookSchemaValidator
    ?? (cachedGoalBookSchemaValidator = createSchemaValidator(GOAL_BOOK_MODEL_SCHEMA_PATH))
  if (!schemaValidator.validate(value)) {
    fail(`model violates its closed JSON Schema: ${schemaValidator.ajv.errorsText(
      schemaValidator.validate.errors,
      { separator: '; ' },
    )}.`)
  }
  const model = value as GoalBookModel
  if (model.book.pageCount !== model.pages.length) {
    fail(`book.pageCount ${model.book.pageCount} does not match ${model.pages.length} pages.`)
  }
  if (
    model.book.projectedAtomicGoalCount
    !== model.book.pageCount + model.book.excludedTargetAtomicGoalCount
  ) {
    fail('projected atomic goal counts are inconsistent.')
  }
  if (model.book.excludedTargetAtomicGoalCount !== model.excludedTargetGoals.length) {
    fail('excluded target goal count is inconsistent.')
  }

  const pageByGoalId = new Map<string, GoalBookPage>()
  const hasManifestSources = (model.source.compositionViewSources?.length ?? 0) > 0
  if (model.source.atlasCourseProfilePolicy && !hasManifestSources) {
    fail('atlasCourseProfilePolicy requires composition-view manifest sources.')
  }
  const manifestBindingFlags = [
    hasManifestSources,
    Boolean(model.source.compositionViewManifestPath),
    Boolean(model.source.compositionViewManifestDigest),
    Boolean(model.source.navigationOwnership),
    Boolean(model.source.navigationViewPath),
    Boolean(model.source.navigationViewDigest),
    Boolean(model.source.navigationProjectionFingerprint),
    Boolean(model.source.durationModelPolicyPath),
    Boolean(model.source.durationModelPolicyDigest),
  ]
  if (manifestBindingFlags.some(Boolean) && !manifestBindingFlags.every(Boolean)) {
    fail('composition-view manifest source bindings are incomplete.')
  }
  if (model.source.compositionViewSources) {
    const sourcePaths = model.source.compositionViewSources.map(({ path }) => path)
    const sourceViewIds = model.source.compositionViewSources.map(({ viewId }) => viewId)
    if (new Set(sourcePaths).size !== sourcePaths.length) {
      fail('source.compositionViewSources contains duplicate paths.')
    }
    if (new Set(sourceViewIds).size !== sourceViewIds.length) {
      fail('source.compositionViewSources contains duplicate view IDs.')
    }
  }
  const externalLandscapeIds = new Set<string>()
  const externalLandscapePaths = new Set<string>()
  ;(model.source.externalLandscapes ?? []).forEach(({ path, landscapeId: externalId }) => {
    if (
      externalId === model.book.landscapeId
      || externalLandscapeIds.has(externalId)
      || externalLandscapePaths.has(path)
    ) {
      fail('source.externalLandscapes must bind unique foreign paths and landscape IDs.')
    }
    externalLandscapeIds.add(externalId)
    externalLandscapePaths.add(path)
  })
  model.pages.forEach((page, index) => {
    if (pageByGoalId.has(page.goalId)) fail(`duplicate page for goal ${page.goalId}.`)
    pageByGoalId.set(page.goalId, page)
    if (page.pageNumber !== index + 1) {
      fail(`page ${page.goalId} has non-contiguous pageNumber ${page.pageNumber}.`)
    }
    if (!Number.isInteger(page.navigationOrder) || page.navigationOrder < 0) {
      fail(`page ${page.goalId} has invalid navigationOrder ${page.navigationOrder}.`)
    }
    if (page.anchor !== goalAnchor(page.goalId)) {
      fail(`page ${page.goalId} has invalid anchor ${page.anchor}.`)
    }
    if (page.breadcrumbs.length !== page.chapterIds.length) {
      fail(`page ${page.goalId} breadcrumb and chapter paths differ in length.`)
    }
    if (hasManifestSources !== Boolean(page.applicability)) {
      fail(`page ${page.goalId} applicability does not match the model source kind.`)
    }
    if (page.applicability) {
      const jurisdictions = page.applicability.map(({ jurisdiction }) => jurisdiction)
      if (new Set(jurisdictions).size !== jurisdictions.length
        || [...jurisdictions].sort(compareStrings).join('\0') !== jurisdictions.join('\0')) {
        fail(`page ${page.goalId} applicability jurisdictions must be unique and sorted.`)
      }
      page.applicability.forEach(({ jurisdiction, scopes }) => {
        const scopeKeys = scopes.map((scope) => [
          scope.stage,
          scope.durationModel ?? '',
          scope.courseProfile ?? '',
        ].join('\0'))
        if (new Set(scopeKeys).size !== scopeKeys.length
          || [...scopeKeys].sort(compareStrings).join('\u0001') !== scopeKeys.join('\u0001')) {
          fail(`page ${page.goalId} applicability scopes for ${jurisdiction} must be unique and sorted.`)
        }
        scopes.forEach((scope) => {
          if (scope.stage === 'SekI' && scope.courseProfile !== null) {
            fail(`page ${page.goalId} SekI applicability must not carry courseProfile.`)
          }
          if (scope.stage === 'SekII' && scope.courseProfile === null) {
            fail(`page ${page.goalId} SekII applicability must carry courseProfile.`)
          }
        })
      })
    }
    if (page.visualization) {
      const approvalFieldsAgree = page.visualization.approvedForPublication
        === (page.visualization.qaStatus === 'approved')
      if (!approvalFieldsAgree) {
        fail(`page ${page.goalId} visualization QA approval fields disagree.`)
      }
      if (model.book.publicationMode === 'public' && !page.visualization.approvedForPublication) {
        fail(`public model contains an unapproved visualization for ${page.goalId}.`)
      }
    }
    const { pageFingerprint, ...pageWithoutFingerprint } = page
    const expectedPageFingerprint = digest({
      modelSchemaVersion: model.schemaVersion,
      edition: model.book.edition,
      page: pageWithoutFingerprint,
    })
    if (pageFingerprint !== expectedPageFingerprint) {
      fail(`page ${page.goalId} has stale pageFingerprint; expected ${expectedPageFingerprint}.`)
    }
  })
  const navigationOrders = model.pages.map(({ navigationOrder }) => navigationOrder).sort((a, b) => a - b)
  if (navigationOrders.some((order, index) => order !== index)) {
    fail('page navigationOrder values must be unique and contiguous from zero.')
  }

  assertExactPageReferences(model.pages, pageByGoalId, externalLandscapeIds, model.book)

  assertChapterMembership(model.chapters, model.pages)

  if (model.navigation.schemaVersion !== GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION) {
    fail(`navigation.schemaVersion must be ${GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION}.`)
  }
  if (model.navigation.goalGraph.landscapeId !== model.book.landscapeId) {
    fail('navigation.goalGraph landscapeId does not match the book landscapeId.')
  }
  assertNavigationGoalGraph(model.navigation.goalGraph)
  const canonicalSource = model.navigation.canonicalProjectionSource
  const expectedNavigationPath = hasManifestSources
    ? model.source.navigationViewPath
    : model.source.compositionViewPath
  if (canonicalSource.path !== expectedNavigationPath) {
    fail('canonical navigation projection path does not match its source binding.')
  }
  if (hasManifestSources && (
    canonicalSource.digest !== model.source.navigationViewDigest
    || canonicalSource.projectionFingerprint !== model.source.navigationProjectionFingerprint
  )) {
    fail('canonical navigation projection source binding is inconsistent.')
  }
  const reconstructedProjection: GoalBookChapterProjection = {
    schemaVersion: model.navigation.schemaVersion,
    viewId: canonicalSource.viewId,
    landscapeId: model.book.landscapeId,
    title: canonicalSource.title,
    scope: canonicalSource.scope,
    chapters: model.chapters.map(({ chapterId, label, parentChapterId, order, treeOrder }) => ({
      chapterId,
      label,
      parentChapterId,
      order,
      treeOrder,
    })),
    placements: [...model.pages]
      .sort((left, right) => left.navigationOrder - right.navigationOrder)
      .map(({ goalId, breadcrumbs, chapterIds, navigationOrder, treeOrder }) => ({
        goalId,
        breadcrumbs,
        chapterIds,
        navigationOrder,
        treeOrder,
      })),
  }
  const expectedProjectionFingerprint = digest(reconstructedProjection)
  const derivedProjection = model.navigation.derivedProjection
  if (derivedProjection) {
    if (model.book.publicationMode !== 'review') {
      fail('derived navigation projections are allowed only for review-mode books.')
    }
    if (derivedProjection.baseProjectionFingerprint !== canonicalSource.projectionFingerprint) {
      fail('derived navigation projection does not bind the canonical base projection.')
    }
    if (
      stableGoalBookJson(derivedProjection.selectedGoalIds)
      !== stableGoalBookJson(model.pages.map(({ goalId }) => goalId))
    ) {
      fail('derived navigation projection selectedGoalIds do not match the review pages.')
    }
    if (derivedProjection.projectionFingerprint !== expectedProjectionFingerprint) {
      fail(`derived navigation projection has stale fingerprint; expected ${expectedProjectionFingerprint}.`)
    }
  } else if (canonicalSource.projectionFingerprint !== expectedProjectionFingerprint) {
    fail(`canonical navigation projection has stale fingerprint; expected ${expectedProjectionFingerprint}.`)
  }

  const excludedGoalIds = new Set<string>()
  model.excludedTargetGoals.forEach(({ goalId }) => {
    if (excludedGoalIds.has(goalId)) fail(`duplicate excluded target goal ${goalId}.`)
    if (pageByGoalId.has(goalId)) fail(`goal ${goalId} is both included and excluded.`)
    excludedGoalIds.add(goalId)
  })
  const evidenceSourcePaths = model.source.evidenceReviewSources.map(({ path }) => path)
  if (new Set(evidenceSourcePaths).size !== evidenceSourcePaths.length) {
    fail('source.evidenceReviewSources contains duplicate paths.')
  }

  const { digest: modelDigest, ...modelWithoutDigest } = model
  const expectedModelDigest = digest(modelWithoutDigest)
  if (modelDigest !== expectedModelDigest) {
    fail(`model has stale digest; expected ${expectedModelDigest}.`)
  }
  return model
}

const resolveRepositoryPath = (repositoryRoot: string, configuredPath: string, label: string): string => {
  const root = resolve(repositoryRoot)
  const absolutePath = isAbsolute(configuredPath) ? resolve(configuredPath) : resolve(root, configuredPath)
  const relativePath = relative(root, absolutePath)
  if (relativePath === '..' || relativePath.startsWith(`..${process.platform === 'win32' ? '\\' : '/'}`)) {
    fail(`${label} must stay inside the repository root.`)
  }
  return absolutePath
}

const loadGoalVisualizationAssetDigests = async (
  rawGoalVisualizationQa: unknown,
  repositoryRoot: string,
): Promise<Record<string, string>> => {
  const qa = asRecord(rawGoalVisualizationQa, 'goalVisualizationQa')
  const records = Array.isArray(qa.records)
    ? qa.records
    : fail('goalVisualizationQa.records must be an array.')
  const result: Record<string, string> = {}
  // A course may show one figure for several goals: each URL names exactly one file.
  const assetPathByUrl = new Map<string, string>()

  await Promise.all(records.map(async (rawRecord, index) => {
    const record = asRecord(rawRecord, `goalVisualizationQa.records[${index}]`)
    if (record.visualizationState !== 'available') return
    const imageUrl = nonEmptyString(record.imageUrl, `goalVisualizationQa.records[${index}].imageUrl`)
    if (!imageUrl.startsWith('/assets/goal-visualizations/')) {
      fail(`goalVisualizationQa.records[${index}].imageUrl is outside the goal-visualization asset root.`)
    }
    const configuredAssetPath = nonEmptyString(
      record.publicAssetPath,
      `goalVisualizationQa.records[${index}].publicAssetPath`,
    )
    const claimedAssetPath = assetPathByUrl.get(imageUrl)
    if (claimedAssetPath !== undefined) {
      if (claimedAssetPath !== configuredAssetPath) {
        fail(`goalVisualizationQa contains duplicate available image URL ${imageUrl}.`)
      }
      return
    }
    assetPathByUrl.set(imageUrl, configuredAssetPath)
    const assetPath = resolveRepositoryPath(
      repositoryRoot,
      configuredAssetPath,
      `goalVisualizationQa.records[${index}].publicAssetPath`,
    )
    const expectedAssetPath = resolveRepositoryPath(
      repositoryRoot,
      `app/public${imageUrl}`,
      `goalVisualizationQa.records[${index}].imageUrl`,
    )
    // A course outside the Gymnasium catalogs keeps its images beside its data in
    // <course>/static/assets/goal-visualizations/ (scripts/deploy_goal_visualizations.ts).
    const courseAssetPath = /^curricula\/(?:[A-Za-z0-9._-]+\/)+static\/assets\/goal-visualizations\//u
      .test(configuredAssetPath) && configuredAssetPath.endsWith(`/static${imageUrl}`)
    if (assetPath !== expectedAssetPath && !courseAssetPath) {
      fail(`goalVisualizationQa.records[${index}] publicAssetPath does not match imageUrl.`)
    }
    result[imageUrl] = digestBytes(await readFile(assetPath))
  }))
  return result
}

const parseGoalBookConfig = (value: unknown): GoalBookConfigFile => {
  const record = asRecord(value, 'config')
  if (record.schemaVersion !== GOAL_BOOK_CONFIG_SCHEMA_VERSION) {
    fail(`config.schemaVersion must be ${GOAL_BOOK_CONFIG_SCHEMA_VERSION}.`)
  }
  if (record.edition !== undefined && record.edition !== GOAL_BOOK_EDITION) {
    fail(`config.edition ${String(record.edition)} is not built from a composition view; use loadAnyGoalBookBuildInputs.`)
  }
  const compositionViewPath = optionalString(record.compositionViewPath)
  const compositionViewManifestPath = optionalString(record.compositionViewManifestPath)
  const atlasCourseProfilePolicy = record.atlasCourseProfilePolicy
  if (atlasCourseProfilePolicy !== undefined && atlasCourseProfilePolicy !== GOAL_BOOK_ATLAS_COURSE_PROFILE_POLICY) {
    fail(`config.atlasCourseProfilePolicy must be ${GOAL_BOOK_ATLAS_COURSE_PROFILE_POLICY}.`)
  }
  if (atlasCourseProfilePolicy && !compositionViewManifestPath) {
    fail('config.atlasCourseProfilePolicy requires a composition-view source manifest.')
  }
  if ((compositionViewPath ? 1 : 0) + (compositionViewManifestPath ? 1 : 0) !== 1) {
    fail('config must define exactly one of compositionViewPath or compositionViewManifestPath.')
  }
  return {
    schemaVersion: GOAL_BOOK_CONFIG_SCHEMA_VERSION,
    bookId: nonEmptyString(record.bookId, 'config.bookId'),
    title: nonEmptyString(record.title, 'config.title'),
    landscapePath: nonEmptyString(record.landscapePath, 'config.landscapePath'),
    ...(compositionViewPath ? { compositionViewPath } : {}),
    ...(compositionViewManifestPath ? { compositionViewManifestPath } : {}),
    ...(atlasCourseProfilePolicy ? { atlasCourseProfilePolicy: GOAL_BOOK_ATLAS_COURSE_PROFILE_POLICY } : {}),
    semanticKindLedgerPath: nonEmptyString(
      record.semanticKindLedgerPath,
      'config.semanticKindLedgerPath',
    ),
    goalVisualizationQaPath: nonEmptyString(
      record.goalVisualizationQaPath,
      'config.goalVisualizationQaPath',
    ),
    publicationMode: publicationMode(record.publicationMode, 'config.publicationMode'),
    ...(atlasBaseUrl(record.atlasBaseUrl, 'config.atlasBaseUrl')
      ? { atlasBaseUrl: atlasBaseUrl(record.atlasBaseUrl, 'config.atlasBaseUrl') }
      : {}),
    evidenceReviewPaths: uniqueStringArray(
      record.evidenceReviewPaths,
      'config.evidenceReviewPaths',
    ),
    ...(record.externalLandscapePaths === undefined
      ? {}
      : {
          externalLandscapePaths: uniqueStringArray(
            record.externalLandscapePaths,
            'config.externalLandscapePaths',
          ),
        }),
    outputPath: nonEmptyString(record.outputPath, 'config.outputPath'),
  }
}

const parseJson = (text: string, label: string): unknown => {
  try {
    return JSON.parse(text)
  } catch (error) {
    fail(`${label} is not valid JSON: ${error instanceof Error ? error.message : String(error)}.`)
  }
}

export const loadGoalBookBuildInputs = async (
  configPath: string,
  repositoryRoot = REPOSITORY_ROOT,
  prerequisiteReductionContext?: VerifiedPrerequisiteReductionContext,
): Promise<LoadedGoalBookBuildInputs> => {
  const absoluteConfigPath = resolveRepositoryPath(repositoryRoot, configPath, 'configPath')
  const config = parseGoalBookConfig(parseJson(await readFile(absoluteConfigPath, 'utf8'), absoluteConfigPath))
  const landscapePath = resolveRepositoryPath(repositoryRoot, config.landscapePath, 'config.landscapePath')
  const compositionViewPath = config.compositionViewPath
    ? resolveRepositoryPath(repositoryRoot, config.compositionViewPath, 'config.compositionViewPath')
    : null
  const compositionViewManifestPath = config.compositionViewManifestPath
    ? resolveRepositoryPath(
      repositoryRoot,
      config.compositionViewManifestPath,
      'config.compositionViewManifestPath',
    )
    : null
  const semanticKindLedgerPath = resolveRepositoryPath(
    repositoryRoot,
    config.semanticKindLedgerPath,
    'config.semanticKindLedgerPath',
  )
  const goalVisualizationQaPath = resolveRepositoryPath(
    repositoryRoot,
    config.goalVisualizationQaPath,
    'config.goalVisualizationQaPath',
  )
  const outputPath = resolveRepositoryPath(repositoryRoot, config.outputPath, 'config.outputPath')
  const evidenceReviewAbsolutePaths = config.evidenceReviewPaths.map((configuredPath, index) => (
    resolveRepositoryPath(repositoryRoot, configuredPath, `config.evidenceReviewPaths[${index}]`)
  ))
  const externalLandscapeAbsolutePaths = (config.externalLandscapePaths ?? [])
    .map((configuredPath, index) => resolveRepositoryPath(
      repositoryRoot,
      configuredPath,
      `config.externalLandscapePaths[${index}]`,
    ))
  const [
    landscapeText,
    compositionViewText,
    compositionViewManifestText,
    semanticKindLedgerText,
    goalVisualizationQaText,
    evidenceReviewTexts,
    externalLandscapeTexts,
  ] = await Promise.all([
    readFile(landscapePath, 'utf8'),
    compositionViewPath ? readFile(compositionViewPath, 'utf8') : Promise.resolve(null),
    compositionViewManifestPath
      ? readFile(compositionViewManifestPath, 'utf8')
      : Promise.resolve(null),
    readFile(semanticKindLedgerPath, 'utf8'),
    readFile(goalVisualizationQaPath, 'utf8'),
    Promise.all(evidenceReviewAbsolutePaths.map((path) => readFile(path, 'utf8'))),
    Promise.all(externalLandscapeAbsolutePaths.map((path) => readFile(path, 'utf8'))),
  ])
  const goalVisualizationQa = parseJson(goalVisualizationQaText, config.goalVisualizationQaPath)
  const compositionViewManifest = compositionViewManifestText
    ? parseJson(compositionViewManifestText, config.compositionViewManifestPath!)
    : undefined
  const sourceManifest = compositionViewManifest
    ? parseSourceManifest(compositionViewManifest)
    : null
  const compositionViewSources = sourceManifest
    ? await Promise.all(sourceManifest.sourcePaths.map(async (configuredPath, index) => {
      const sourcePath = resolveRepositoryPath(
        repositoryRoot,
        configuredPath,
        `compositionViewManifest.sourcePaths[${index}]`,
      )
      return {
        path: configuredPath,
        view: parseJson(await readFile(sourcePath, 'utf8'), configuredPath),
      }
    }))
    : undefined
  const navigationView = sourceManifest
    ? parseJson(
      await readFile(resolveRepositoryPath(
        repositoryRoot,
        sourceManifest.navigationViewPath,
        'compositionViewManifest.navigationViewPath',
      ), 'utf8'),
      sourceManifest.navigationViewPath,
    )
    : undefined
  const durationModelPolicy = sourceManifest
    ? parseJson(
      await readFile(resolveRepositoryPath(
        repositoryRoot,
        sourceManifest.durationModelPolicyPath,
        'compositionViewManifest.durationModelPolicyPath',
      ), 'utf8'),
      sourceManifest.durationModelPolicyPath,
    )
    : undefined
  const goalVisualizationAssetDigests = await loadGoalVisualizationAssetDigests(
    goalVisualizationQa,
    repositoryRoot,
  )
  const model = buildGoalBookModel({
    prerequisiteReductionContext,
    landscape: parseJson(landscapeText, config.landscapePath),
    ...(compositionViewText && config.compositionViewPath
      ? { compositionView: parseJson(compositionViewText, config.compositionViewPath) }
      : {}),
    ...(compositionViewManifest ? { compositionViewManifest } : {}),
    ...(compositionViewSources ? { compositionViewSources } : {}),
    ...(navigationView ? { navigationView } : {}),
    ...(externalLandscapeTexts.length > 0 ? {
      externalLandscapeSources: externalLandscapeTexts.map((text, index) => ({
        path: config.externalLandscapePaths![index],
        landscape: parseJson(text, config.externalLandscapePaths![index]),
      })),
    } : {}),
    ...(durationModelPolicy ? { durationModelPolicy } : {}),
    semanticKindLedger: parseJson(semanticKindLedgerText, config.semanticKindLedgerPath),
    goalVisualizationQa,
    goalVisualizationAssetDigests,
    evidenceReviewSources: config.evidenceReviewPaths.map((path, index) => ({
      path,
      text: evidenceReviewTexts[index],
    })),
    config,
  })
  return {
    config,
    configPath: absoluteConfigPath,
    outputPath,
    model,
  }
}

export const writeGoalBookModel = async (
  model: GoalBookModel | GoalBookUnitChaptersModel,
  outputPath: string,
): Promise<void> => {
  const parentDirectory = dirname(outputPath)
  await mkdir(parentDirectory, { recursive: true })
  const temporaryPath = `${outputPath}.tmp-${process.pid}`
  try {
    await writeFile(temporaryPath, `${JSON.stringify(model, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' })
    await rename(temporaryPath, outputPath)
  } finally {
    await rm(temporaryPath, { force: true })
  }
}

// ---------------------------------------------------------------------------
// Edition unit-chapters-v1: a course book whose chapters are its declared
// learning units (model schema 1.2.0, contract goal-book-model-1.2).
// ---------------------------------------------------------------------------

export const GOAL_BOOK_UNIT_CHAPTERS_MODEL_SCHEMA_VERSION = '1.2.0' as const
export const GOAL_BOOK_UNIT_CHAPTERS_EDITION = 'unit-chapters-v1' as const

/** A goal of the book's own landscape opens in that book, a goal of another one in the edition of its landscape. */
const goalBookReferenceEdition = (landscapeId: string, linkingBook: { landscapeId: string; edition: string }): string =>
  landscapeId === linkingBook.landscapeId ? linkingBook.edition : unitCourses.some(course => course.landscapeId === landscapeId) ? GOAL_BOOK_UNIT_CHAPTERS_EDITION : GOAL_BOOK_EDITION

/** The language of a locale such as de-DE, and none for any other language. */
const goalBookLanguageOfLocale = (locale: string): GoalBookLanguage | null => {
  const primary = /^([a-z]{2,3})(?:[-_][a-z0-9]{1,8})*$/iu.exec(locale.trim())?.[1].toLowerCase()
  return primary === 'de' || primary === 'en' ? primary : null
}
/** The locale of a book whose language differs from its landscape's locale. */
const GOAL_BOOK_LANGUAGE_LOCALES: Record<GoalBookLanguage, string> = { de: 'de-DE', en: 'en-US' }
export const GOAL_BOOK_INLINE_SEMANTIC_KIND_SOURCE = 'inline-goal-semantic-kind-v1' as const
export const GOAL_BOOK_LEDGER_SEMANTIC_KIND_SOURCE = 'semantic-kind-ledger-v1' as const
const GOAL_BOOK_UNIT_CHAPTERS_MODEL_SCHEMA_PATH = resolve(
  REPOSITORY_ROOT,
  'contracts/goal-book/v1/goal-book-model-1.2.schema.json',
)
/** Understanding goals and assessments get pages; openings introduce chapters; decks wait for a later edition. */
const UNIT_CHAPTERS_PAGE_KINDS = ['curricularAtomic', 'practiceAssessment'] as const
type GoalBookUnitChaptersPageKind = typeof UNIT_CHAPTERS_PAGE_KINDS[number]
let cachedUnitChaptersSchemaValidator: ReturnType<typeof createSchemaValidator> | null = null

/** A lecture passage a goal links: shown with its time sections, provider and licence. */
export interface GoalBookLinkedMaterial {
  title: string
  url: string
  provider: string
  license: string
  sections: string[]
  /** The language of the material, only where it differs from the book's (the MIT lectures in the German edition). */
  lang?: string
}

/** The printable part of an assessment: never its solution or its scoring steps. */
export interface GoalBookAssessment {
  reviewStatus: string
  coveredGoals: GoalBookReference[]
  maxPoints: number
  passingPoints: number
  task: string
}

/**
 * The idea comic of a goal (a goal has at most one): its public page and its printable sheet on
 * skillpilot.com, in the book's language or else the comic's first language. The book prints links,
 * never the comic image.
 */
export interface GoalBookComic {
  title: string
  url: string
  sheetUrl: string
  /** The language of the comic, only where it differs from the book's. */
  lang?: string
}

/** One idea comic as the app's generated comic index carries it (src/generated/comicIndex.ts). */
export interface GoalBookComicSource {
  goalId: string
  firstLanguage: string
  pages: Readonly<Record<string, { title: string; path: string; pdfPath: string }>>
}

/** The origin of the comic pages and sheets (the comic manifests' baseWebOrigin). */
export const GOAL_BOOK_COMIC_ORIGIN = 'https://skillpilot.com' as const

export interface GoalBookUnitChaptersPage extends Omit<GoalBookPage, 'applicability'> {
  semanticKind: GoalBookUnitChaptersPageKind
  linkedMaterial: GoalBookLinkedMaterial[]
  assessment: GoalBookAssessment | null
  comic: GoalBookComic | null
}

export interface GoalBookChapterIntroduction {
  promise: string
  opening: { goalId: string; title: string; description: string } | null
  /** The practice links of the unit's structure node (for a course: its final review), never solutions. */
  practiceMaterial: GoalBookLinkedMaterial[]
}

export interface GoalBookUnitChaptersChapter extends GoalBookChapter {
  unitId: string
  introduction: GoalBookChapterIntroduction
}

export interface GoalBookUnitChaptersExcludedGoal {
  goalId: string
  title: string
  semanticKind: string
  reason: 'chapter-introduction' | 'not-in-edition' | 'unreleased-assessment'
}

export interface GoalBookUnitChaptersModel {
  schemaVersion: typeof GOAL_BOOK_UNIT_CHAPTERS_MODEL_SCHEMA_VERSION
  book: {
    id: string
    title: string
    locale: string
    landscapeId: string
    pageCount: number
    projectedAtomicGoalCount: number
    excludedTargetAtomicGoalCount: number
    edition: typeof GOAL_BOOK_UNIT_CHAPTERS_EDITION
    publicationMode: GoalBookPublicationMode
    atlasBaseUrl: string | null
    /** No page carries two goals. */
    oneGoalPerPage: true
    /** A goal text too long for one A4 page continues on the next page (this edition only). */
    goalTextContinuation: true
    /** The book's own notice on its linked material, printed verbatim on the cover (see the config). */
    linkedMaterialNotice?: string
  }
  source: {
    landscapePath: string
    landscapeDigest: string
    chapterSource: typeof GOAL_BOOK_UNIT_CHAPTER_SOURCE
    semanticKindSource: typeof GOAL_BOOK_INLINE_SEMANTIC_KIND_SOURCE | typeof GOAL_BOOK_LEDGER_SEMANTIC_KIND_SOURCE
    semanticKindLedgerPath?: string
    semanticKindLedgerDigest?: string
    goalVisualizationQaPath: string
    goalVisualizationQaDigest: string
    externalLandscapes?: GoalBookExternalLandscapeSource[]
    evidenceReviewSources: GoalBookEvidenceReviewSource[]
    goalFingerprintRuleVersion: typeof GOAL_BOOK_GOAL_FINGERPRINT_RULE_VERSION
  }
  navigation: {
    schemaVersion: typeof GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION
    unitProjectionSource: {
      source: typeof GOAL_BOOK_UNIT_CHAPTER_SOURCE
      title: string
      projectionFingerprint: string
    }
    goalGraph: GoalBookNavigationGoalGraph
  }
  chapters: GoalBookUnitChaptersChapter[]
  pages: GoalBookUnitChaptersPage[]
  excludedTargetGoals: GoalBookUnitChaptersExcludedGoal[]
  digest: string
}

export interface GoalBookUnitChaptersConfigFile {
  schemaVersion: typeof GOAL_BOOK_CONFIG_SCHEMA_VERSION
  edition: typeof GOAL_BOOK_UNIT_CHAPTERS_EDITION
  bookId: string
  title: string
  /**
   * The language of the book (default: the language of the landscape's locale). The main fields carry
   * the authoring language; an English book reads the `*En` fields and falls back to the main field
   * while a text exists only there, a German book reads the main fields.
   */
  language?: GoalBookLanguage
  /**
   * The book's own notice on its linked material in the book's language, printed verbatim on the cover
   * in place of the derived one, so that it can name the lecturer the link data does not carry. It
   * names every provider and licence of the printed links as "provider (licence)".
   */
  linkedMaterialNotice?: string
  landscapePath: string
  /** Without a ledger every goal must carry its own semanticKind. */
  semanticKindLedgerPath?: string
  goalVisualizationQaPath: string
  publicationMode: GoalBookPublicationMode
  atlasBaseUrl?: string
  evidenceReviewPaths: string[]
  externalLandscapePaths?: string[]
  outputPath: string
}

export interface GoalBookUnitChaptersBuildInput {
  prerequisiteReductionContext?: VerifiedPrerequisiteReductionContext
  landscape: unknown
  externalLandscapeSources?: GoalBookExternalLandscapeBuildSource[]
  semanticKindLedger?: unknown
  goalVisualizationQa: unknown
  goalVisualizationAssetDigests: Record<string, string>
  evidenceReviewSources: GoalBookEvidenceReviewBuildSource[]
  /** The idea comics (the loader passes the app's comic index); a goal without an entry has no comic. */
  comics?: readonly GoalBookComicSource[]
  config: Omit<GoalBookUnitChaptersConfigFile, 'schemaVersion' | 'outputPath'>
}

const inlineSemanticKinds = (rawLandscape: unknown): Map<string, string> => {
  const goals = asRecord(rawLandscape, 'landscape').goals as unknown[]
  const result = new Map<string, string>()
  goals.forEach((rawGoal, index) => {
    const goal = asRecord(rawGoal, `landscape.goals[${index}]`)
    const semanticKind = typeof goal.semanticKind === 'string' && SEMANTIC_KINDS.has(goal.semanticKind)
      ? goal.semanticKind
      : fail(`goal ${String(goal.id)} has no supported inline semanticKind; configure a semantic-kind ledger instead.`)
    result.set(String(goal.id), semanticKind)
  })
  return result
}

/** A text in the book's language: English reads the non-blank `*En` field, otherwise the main field. */
const goalBookText = (record: Record<string, unknown>, key: string, language: GoalBookLanguage): unknown => {
  const english = record[`${key}En`]
  return language === 'en' && typeof english === 'string' && english.trim() ? english : record[key]
}

/**
 * The link texts a book prints in its language; an English book reads each one's `*En` field. The
 * English image file (`urlEn`) is chosen by `primaryVisualization` through its own QA record only.
 */
const GOAL_BOOK_LINK_TEXT_FIELDS = ['title', 'description', 'altText'] as const

/**
 * A goal with its printed texts in the book's language: title, description, an assessment's task and
 * the title, description and alternative text of each link (also where only the English field exists).
 * Structure, requirements, the image file and the goal fingerprint stay with the authored goal.
 */
export const goalBookGoalInLanguage = (goal: CanonicalAuthoringGoal, language: GoalBookLanguage): CanonicalAuthoringGoal => {
  if (language !== 'en') return goal
  const record = goal as Record<string, unknown>
  const examData = record.examData && typeof record.examData === 'object' && !Array.isArray(record.examData)
    ? record.examData as Record<string, unknown> : null
  const links = Array.isArray(goal.resourceLinks) ? goal.resourceLinks as unknown[] : null
  return {
    ...goal,
    title: goalBookText(record, 'title', language) as string,
    description: goalBookText(record, 'description', language) as string | undefined,
    ...(examData ? { examData: { ...examData, taskContent: goalBookText(examData, 'taskContent', language) } } : {}),
    ...(links ? { resourceLinks: links.map((link) => {
      if (!link || typeof link !== 'object' || Array.isArray(link)) return link
      const linkRecord = link as Record<string, unknown>
      return { ...linkRecord, ...Object.fromEntries(GOAL_BOOK_LINK_TEXT_FIELDS.flatMap((key) => {
        const text = goalBookText(linkRecord, key, language)
        return text === undefined ? [] : [[key, text]]
      })) }
    }) } : {}),
  }
}

/**
 * The printed links of a goal: its lecture passages (concept webpages) or, for a structure node,
 * its review material (practice webpages), each naming sections. A link to a URL the course
 * designates as a solution is never printed, nor review material that marks itself as solutions.
 * A link in another language than the book's keeps that language.
 */
const linkedMaterial = (goal: CanonicalAuthoringGoal, kind: 'lecture' | 'practice', solutionUrls: ReadonlySet<string>,
  language: GoalBookLanguage): GoalBookLinkedMaterial[] => {
  const links = Array.isArray(goal.resourceLinks) ? goal.resourceLinks : []
  return links
    .map((link, index) => resourceLinkInLanguage(asRecord(link, `goal ${goal.id} resourceLinks[${index}]`), language))
    .filter((link) => link.type === (kind === 'lecture' ? 'concept' : 'practice') && link.resourceType === 'webpage'
      && !solutionUrls.has(goalBookNormalizedLinkUrl(String(link.url)))
      && (kind === 'lecture' || !goalBookLinkMarksSolution(String(link.title), String(link.url)))
      && Array.isArray(link.sections) && link.sections.length > 0)
    .map((link) => {
      const url = nonEmptyString(link.url, `goal ${goal.id} linked material URL`)
      if (!/^https:\/\/[^\s]+$/u.test(url)) fail(`goal ${goal.id} links material outside HTTPS: ${url}.`)
      const materialLanguage = typeof link.lang === 'string' ? link.lang.trim().toLowerCase().split(/[-_]/u)[0] : ''
      return {
        title: nonEmptyString(link.title, `goal ${goal.id} linked material title`),
        url,
        provider: nonEmptyString(link.provider, `goal ${goal.id} linked material provider`),
        license: nonEmptyString(link.license, `goal ${goal.id} linked material licence`),
        sections: uniqueStringArray(link.sections, `goal ${goal.id} linked material sections`),
        ...(materialLanguage && materialLanguage !== language ? { lang: materialLanguage } : {}),
      }
    })
}

/**
 * The idea comic of each goal that has one, in the book's language or else the comic's first language,
 * as absolute addresses on skillpilot.com. A goal with two comics is refused.
 */
const goalBookComicsByGoalId = (comics: readonly GoalBookComicSource[], language: GoalBookLanguage): Map<string, GoalBookComic> => {
  const result = new Map<string, GoalBookComic>()
  const address = (path: unknown, label: string) => {
    const value = nonEmptyString(path, label)
    if (!/^\/comics\/\S+$/u.test(value)) fail(`${label} ${value} lies outside /comics/.`)
    return `${GOAL_BOOK_COMIC_ORIGIN}${value}`
  }
  for (const comic of comics) {
    const goalId = nonEmptyString(comic.goalId, 'comic goalId')
    if (result.has(goalId)) fail(`goal ${goalId} has two idea comics; a goal has at most one.`)
    const comicLanguage = comic.pages[language] ? language : comic.firstLanguage
    const page = comic.pages[comicLanguage] ?? fail(`the comic of goal ${goalId} has no page in its first language ${comicLanguage}.`)
    const sheetUrl = address(page.pdfPath, `comic sheet of goal ${goalId}`)
    if (!sheetUrl.endsWith('.pdf')) fail(`comic sheet of goal ${goalId} is no PDF: ${sheetUrl}.`)
    result.set(goalId, {
      title: nonEmptyString(page.title, `comic title of goal ${goalId}`),
      url: address(page.path, `comic page of goal ${goalId}`),
      sheetUrl,
      ...(comicLanguage !== language ? { lang: comicLanguage } : {}),
    })
  }
  return result
}

/** A book's own notice on linked material must name every provider and licence its printed links carry. */
const goalBookLinkedMaterialNoticeProblems = (model: {
  book: { linkedMaterialNotice?: string }
  pages: ReadonlyArray<{ linkedMaterial: readonly GoalBookLinkedMaterial[] }>
  chapters: ReadonlyArray<{ introduction: { practiceMaterial: readonly GoalBookLinkedMaterial[] } }>
}): string[] => {
  const notice = model.book.linkedMaterialNotice
  if (notice === undefined) return []
  const sources = new Set([...model.pages.flatMap(({ linkedMaterial: materials }) => materials),
    ...model.chapters.flatMap(({ introduction }) => introduction.practiceMaterial)]
    .map(({ provider, license }) => `${provider} (${license})`))
  if (sources.size === 0) return ['names linked material, but the book prints none']
  return [...sources].filter((source) => !notice.includes(source)).map((source) => `does not name ${source}`)
}

/** Points of an assessment: positive and finite; fractional points are valid. */
const positivePoints = (value: unknown, label: string): number => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) fail(`${label} must be a positive number.`)
  return value as number
}

const reconstructUnitChapterProjection = (
  model: Pick<GoalBookUnitChaptersModel, 'book' | 'chapters' | 'pages'> & { navigation: { unitProjectionSource: { title: string } } },
) => ({
  schemaVersion: GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION,
  source: GOAL_BOOK_UNIT_CHAPTER_SOURCE,
  landscapeId: model.book.landscapeId,
  title: model.navigation.unitProjectionSource.title,
  chapters: model.chapters.map(({ chapterId, unitId, label, parentChapterId, order, treeOrder, introduction }) => ({
    chapterId,
    unitId,
    label,
    parentChapterId,
    order,
    treeOrder,
    introduction: { promise: introduction.promise, openingGoalId: introduction.opening?.goalId ?? null },
  })),
  placements: model.pages.map(({ goalId, breadcrumbs, chapterIds, navigationOrder, treeOrder }) => ({
    goalId,
    breadcrumbs,
    chapterIds,
    navigationOrder,
    treeOrder,
  })),
})

/**
 * Builds the BookModel of edition unit-chapters-v1. Chapters come from the course's
 * declared learning units (compileGoalBookUnitChapterProjection); understanding goals and
 * assessments get one page each in that order; a unit's opening introduces its chapter;
 * decks are left out. Assessment pages carry covered goals, points, pass mark and the task,
 * never the solution. Only a course that declares its units completely qualifies.
 */
export const buildGoalBookUnitChaptersModel = ({
  prerequisiteReductionContext,
  landscape: rawLandscape,
  externalLandscapeSources: rawExternalLandscapeSources,
  semanticKindLedger: rawSemanticKindLedger,
  goalVisualizationQa: rawGoalVisualizationQa,
  goalVisualizationAssetDigests,
  evidenceReviewSources: rawEvidenceReviewSources,
  comics = [],
  config,
}: GoalBookUnitChaptersBuildInput): GoalBookUnitChaptersModel => {
  if (config.edition !== GOAL_BOOK_UNIT_CHAPTERS_EDITION) {
    fail(`config.edition must be ${GOAL_BOOK_UNIT_CHAPTERS_EDITION}.`)
  }
  const bookId = nonEmptyString(config.bookId, 'config.bookId')
  const bookTitle = nonEmptyString(config.title, 'config.title')
  const landscapePath = nonEmptyString(config.landscapePath, 'config.landscapePath')
  const semanticKindLedgerPath = optionalString(config.semanticKindLedgerPath)
  if ((semanticKindLedgerPath === undefined) !== (rawSemanticKindLedger === undefined)) {
    fail('semanticKindLedger must be given exactly when config.semanticKindLedgerPath is.')
  }
  const goalVisualizationQaPath = nonEmptyString(config.goalVisualizationQaPath, 'config.goalVisualizationQaPath')
  const mode = publicationMode(config.publicationMode, 'config.publicationMode')
  const normalizedAtlasBaseUrl = atlasBaseUrl(config.atlasBaseUrl, 'config.atlasBaseUrl')
  const evidenceReviewPaths = uniqueStringArray(config.evidenceReviewPaths, 'config.evidenceReviewPaths')
  const externalLandscapePaths = config.externalLandscapePaths
    ? uniqueStringArray(config.externalLandscapePaths, 'config.externalLandscapePaths')
    : []
  const externalLandscapeSources = rawExternalLandscapeSources ?? []
  if (externalLandscapeSources.length !== externalLandscapePaths.length
    || externalLandscapeSources.some((source, index) => source.path !== externalLandscapePaths[index])) {
    fail('externalLandscapeSources must match config.externalLandscapePaths exactly.')
  }

  const { landscape, primaryGoalIds, externalLandscapeIdByGoalId, sourceBindings: externalLandscapeBindings }
    = resolveExternalLandscapes(rawLandscape, externalLandscapeSources, [])
  const landscapeLocale = nonEmptyString((landscape as Record<string, unknown>).locale, 'landscape.locale')
  // One course in two languages: the book's language picks its texts; its locale names that language.
  const landscapeLanguage = goalBookLanguageOfLocale(landscapeLocale)
    ?? fail(`landscape.locale ${landscapeLocale} is neither German nor English.`)
  const language: GoalBookLanguage = config.language ?? landscapeLanguage
  if (language !== 'de' && language !== 'en') fail('config.language must be de or en.')
  const locale = landscapeLanguage === language ? landscapeLocale : GOAL_BOOK_LANGUAGE_LOCALES[language]
  const landscapeId = nonEmptyString(landscape.landscapeId, 'landscape.landscapeId')
  // The publication batch includes courses outside the prerequisite proof. Their reviews
  // must match the current course alone. Keep the proof on either match to fail closed on a renamed source.
  const courseProof = verifiedPrerequisiteReductionCatalogSources(prerequisiteReductionContext)
    ?.some(source => source.landscapeId === landscapeId || source.path === landscapePath)
    ? prerequisiteReductionContext : undefined
  const semanticKindByGoalId = semanticKindLedgerPath
    ? parseSemanticKindLedger(rawSemanticKindLedger, rawLandscape, landscapeId, landscapePath,
      courseProof).semanticKindByGoalId
    : inlineSemanticKinds(rawLandscape)
  const graph = buildCanonicalGraphIndex(landscape)
  const primaryGoals = landscape.goals.filter(({ id }) => primaryGoalIds.has(id))
  // The printed texts in the book's language; structure and fingerprints read the authored goals.
  const textGoals = landscape.goals.map((goal) => goalBookGoalInLanguage(goal, language))
  const textGoalById = new Map(textGoals.map((goal) => [goal.id, goal]))
  const textOf = (goalId: string) => textGoalById.get(goalId) ?? fail(`cannot resolve goal ${goalId}.`)
  const semanticKindOf = (goalId: string) => semanticKindByGoalId.get(goalId)
    ?? fail(`goal ${goalId} has no authoritative semanticKind.`)
  // Only released assessments appear; a draft stays out until it is released.
  const isUnreleasedAssessment = (goal: CanonicalAuthoringGoal) => semanticKindOf(goal.id) === 'practiceAssessment'
    && asRecord(goal.examData, `assessment ${goal.id} examData`).reviewStatus !== 'released'
  const unreleasedAssessmentIds = new Set(primaryGoals.filter(isUnreleasedAssessment).map(({ id }) => id))
  const pageGoalIds = new Set(primaryGoals
    .filter((goal) => resolveCanonicalNodeType(goal) === 'atomic'
      && (UNIT_CHAPTERS_PAGE_KINDS as readonly string[]).includes(semanticKindOf(goal.id))
      && !unreleasedAssessmentIds.has(goal.id))
    .map(({ id }) => id))
  // Links the course designates as solutions, in either language; no printed link may lead there.
  const solutionUrls = new Set([...primaryGoals, ...primaryGoals.map(({ id }) => textOf(id))]
    .flatMap((goal) => (Array.isArray(goal.resourceLinks) ? goal.resourceLinks : [])
    .flatMap((link) => {
      const record = link && typeof link === 'object' ? link as Record<string, unknown> : {}
      return record.type === 'solution' && typeof record.url === 'string' ? [goalBookNormalizedLinkUrl(record.url)] : []
    })))
  // Units declared on catalog clusters join the course model of the old form (catalogLearningUnits.ts).
  const landscapeRecord = withCatalogLearningUnits(landscape as unknown as CatalogUnitLandscape) as unknown as Record<string, unknown>
  const landscapeTitle = nonEmptyString(goalBookText(landscapeRecord, 'title', language), 'landscape.title')
  const projectionResult = compileGoalBookUnitChapterProjection({
    landscapeId,
    title: landscapeTitle,
    language,
    goals: primaryGoals.map((goal) => ({
      id: goal.id,
      title: textOf(goal.id).title,
      type: resolveCanonicalNodeType(goal),
      requires: goal.requires.map(normalizeGoalRef),
      semanticKind: semanticKindOf(goal.id),
      ...(Array.isArray(goal.tags) ? { tags: goal.tags as string[] } : {}),
      ...(goal.extendedData && typeof goal.extendedData === 'object' ? { extendedData: goal.extendedData as Record<string, unknown> } : {}),
    })),
    programUnits: Array.isArray(landscapeRecord.programUnits) ? landscapeRecord.programUnits as ProgramUnit[] : [],
    goalPlacements: Array.isArray(landscapeRecord.goalPlacements) ? landscapeRecord.goalPlacements as GoalPlacement[] : [],
    ...(landscapeRecord.learningUnitCoverage === 'complete' || landscapeRecord.learningUnitCoverage === 'partial'
      ? { learningUnitCoverage: landscapeRecord.learningUnitCoverage } : {}),
    pageGoalIds,
  })
  const projection = projectionResult.projection ?? fail(`declared learning units cannot form chapters: ${
    projectionResult.findings.map((finding) => `${finding.code}${finding.goalId ? ` ${finding.goalId}` : ''}: ${finding.message}`)
      .join(' | ')}`)

  const goalVisualizationQaRecords = parseGoalVisualizationQa(rawGoalVisualizationQa, landscapeId, goalVisualizationAssetDigests)
  const evidenceReviews = parseEvidenceReviewSources(rawEvidenceReviewSources, evidenceReviewPaths, landscape,
    semanticKindByGoalId, goalVisualizationQaRecords, rawLandscape, courseProof)
  const comicByGoalId = goalBookComicsByGoalId(comics, language)
  const orderedGoalIds = projection.placements.map(({ goalId }) => goalId)
  const pageNumberById = new Map(orderedGoalIds.map((goalId, index) => [goalId, index + 1]))
  const placementById = new Map(projection.placements.map((placement) => [placement.goalId, placement]))
  const internalDependentsById = new Map<string, string[]>()
  const allDependentsById = new Map<string, string[]>()
  primaryGoals.forEach((goal) => directRequires(goal, graph.goalById).forEach((prerequisiteId) => {
    allDependentsById.set(prerequisiteId, [...allDependentsById.get(prerequisiteId) ?? [], goal.id])
    if (pageNumberById.has(goal.id) && pageNumberById.has(prerequisiteId)) {
      internalDependentsById.set(prerequisiteId, [...internalDependentsById.get(prerequisiteId) ?? [], goal.id])
    }
  }))
  const compareByPage = (leftId: string, rightId: string) => (
    (pageNumberById.get(leftId) ?? Number.MAX_SAFE_INTEGER) - (pageNumberById.get(rightId) ?? Number.MAX_SAFE_INTEGER)
    || compareStrings(leftId, rightId)
  )
  const goalUrl = (referenceLandscapeId: string, goalId: string) => (
    canonicalGoalUrl(normalizedAtlasBaseUrl, referenceLandscapeId, goalId, { landscapeId, edition: GOAL_BOOK_UNIT_CHAPTERS_EDITION })
  )

  const pages: GoalBookUnitChaptersPage[] = orderedGoalIds.map((goalId, index) => {
    const goal = graph.goalById.get(goalId) ?? fail(`cannot materialize page goal ${goalId}.`)
    const placement = placementById.get(goalId)!
    const semanticKind = semanticKindOf(goalId) as GoalBookUnitChaptersPageKind
    const prerequisiteIds = directRequires(goal, graph.goalById)
    const shortKey = optionalString(goal.shortKey)
    let assessment: GoalBookAssessment | null = null
    if (semanticKind === 'practiceAssessment') {
      const examData = asRecord(goal.examData, `assessment ${goalId} examData`)
      const scoring = asRecord(examData.scoring, `assessment ${goalId} examData.scoring`)
      const maxPoints = positivePoints(scoring.maxPoints, `assessment ${goalId} maxPoints`)
      const passingPoints = positivePoints(scoring.passingPoints, `assessment ${goalId} passingPoints`)
      if (passingPoints > maxPoints) fail(`assessment ${goalId} has a pass mark above its points.`)
      if (examData.reviewStatus !== 'released') fail(`assessment ${goalId} is not released.`)
      assessment = {
        reviewStatus: 'released',
        coveredGoals: uniqueStringArray(examData.coveredGoalIds, `assessment ${goalId} coveredGoalIds`)
          .map((coveredId) => {
            const coveredPage = pageNumberById.get(coveredId)
            if (coveredPage === undefined || coveredPage >= index + 1) {
              fail(`assessment ${goalId} covers ${coveredId}, which has no earlier page.`)
            }
            return resolvedInternalReference(coveredId, textGoalById, pageNumberById)
          })
          .sort((left, right) => left.pageNumber! - right.pageNumber!),
        maxPoints,
        passingPoints,
        task: nonEmptyString(goalBookText(examData, 'taskContent', language), `assessment ${goalId} taskContent`),
      }
    }
    const text = textOf(goalId)
    const pageWithoutFingerprints = {
      pageNumber: index + 1,
      navigationOrder: placement.navigationOrder,
      treeOrder: placement.treeOrder,
      goalId,
      ...(shortKey ? { shortKey } : {}),
      anchor: goalAnchor(goalId),
      title: nonEmptyString(text.title, `goal ${goalId} title`),
      description: nonEmptyString(text.description, `goal ${goalId} description`),
      semanticKind,
      breadcrumbs: [...placement.breadcrumbs],
      chapterIds: [...placement.chapterIds],
      requires: prerequisiteIds.filter((id) => pageNumberById.has(id)).sort(compareByPage)
        .map((id) => resolvedInternalReference(id, textGoalById, pageNumberById)),
      reverseRequires: [...internalDependentsById.get(goalId) ?? []].sort(compareByPage)
        .map((id) => resolvedInternalReference(id, textGoalById, pageNumberById)),
      // A draft assessment is not in the book yet: no title, no link.
      externalPrerequisites: prerequisiteIds.filter((id) => !pageNumberById.has(id) && !unreleasedAssessmentIds.has(id)).map((id) => {
        const referenceLandscapeId = externalLandscapeIdByGoalId.get(id)
        return resolvedExternalReference(id, textGoalById, referenceLandscapeId,
          goalUrl(referenceLandscapeId ?? landscapeId, id), mode)
      }),
      externalReverseRequires: [...allDependentsById.get(goalId) ?? []]
        .filter((id) => !pageNumberById.has(id) && !unreleasedAssessmentIds.has(id)).sort(compareStrings)
        .map((id) => resolvedExternalReference(id, textGoalById, undefined, goalUrl(landscapeId, id), mode)),
      linkedMaterial: linkedMaterial(text, 'lecture', solutionUrls, language),
      assessment,
      comic: comicByGoalId.get(goalId) ?? null,
      visualization: primaryVisualization(goal, goalVisualizationQaRecords, mode, language),
      evidenceReview: evidenceReviews.summaryByGoalId.get(goalId) ?? null,
    }
    const pageWithGoalFingerprint = {
      ...pageWithoutFingerprints,
      goalFingerprint: fingerprintGoalForEvidence(goal as unknown as LearningGoal,
        GOAL_BOOK_GOAL_FINGERPRINT_RULE_VERSION, semanticKind),
    }
    return {
      ...pageWithGoalFingerprint,
      pageFingerprint: digest({
        modelSchemaVersion: GOAL_BOOK_UNIT_CHAPTERS_MODEL_SCHEMA_VERSION,
        edition: GOAL_BOOK_UNIT_CHAPTERS_EDITION,
        page: pageWithGoalFingerprint,
      }),
    }
  })

  // A unit's structure node: the one cluster whose atomic children are exactly the unit's own goals.
  const ownGoalsByUnit = new Map<string, string[]>()
  for (const placement of Array.isArray(landscapeRecord.goalPlacements) ? landscapeRecord.goalPlacements as GoalPlacement[] : []) {
    if (placement.relation === 'own') ownGoalsByUnit.set(placement.unitId, [...ownGoalsByUnit.get(placement.unitId) ?? [], placement.goalId])
  }
  const clusterKeys = new Map<string, CanonicalAuthoringGoal[]>()
  for (const cluster of primaryGoals.filter((goal) => resolveCanonicalNodeType(goal) === 'cluster')) {
    const atoms = cluster.contains.map(normalizeGoalRef)
      .filter((id) => graph.goalById.get(id) && resolveCanonicalNodeType(graph.goalById.get(id)!) === 'atomic').sort(compareStrings)
    if (atoms.length) clusterKeys.set(atoms.join('\u0000'), [...clusterKeys.get(atoms.join('\u0000')) ?? [], cluster])
  }
  const structureNodeOf = (unitId: string) => {
    // A unit declared on its catalog cluster is that cluster.
    const declared = primaryGoals.find((goal) => goal.id === unitId && resolveCanonicalNodeType(goal) === 'cluster'
      && (goal as { learningUnit?: unknown }).learningUnit !== undefined)
    if (declared) return declared
    const matches = clusterKeys.get([...ownGoalsByUnit.get(unitId) ?? []].sort(compareStrings).join('\u0000')) ?? []
    return matches.length === 1 ? matches[0] : null
  }
  const chapters: GoalBookUnitChaptersChapter[] = projection.chapters.map((chapter) => {
    const chapterPages = pages.filter((page) => page.chapterIds.includes(chapter.chapterId))
    const structureNode = structureNodeOf(chapter.unitId)
    const openingId = chapter.introduction.openingGoalId
    const opening = openingId ? textGoalById.get(openingId) ?? fail(`cannot resolve opening ${openingId}.`) : null
    return {
      chapterId: chapter.chapterId,
      unitId: chapter.unitId,
      label: chapter.label,
      parentChapterId: chapter.parentChapterId,
      order: chapter.order,
      treeOrder: chapter.treeOrder,
      introduction: {
        promise: chapter.introduction.promise,
        opening: opening ? {
          goalId: opening.id,
          title: nonEmptyString(opening.title, `opening ${opening.id} title`),
          description: nonEmptyString(opening.description, `opening ${opening.id} description`),
        } : null,
        practiceMaterial: structureNode ? linkedMaterial(textOf(structureNode.id), 'practice', solutionUrls, language) : [],
      },
      goalIds: chapterPages.map(({ goalId }) => goalId),
      pageNumbers: chapterPages.map(({ pageNumber }) => pageNumber),
    }
  })
  // Every link a printed text names is printed material with its provider and licence, never a solution.
  const textLinkProblems = goalBookPrintedLinkProblems({ pages, chapters }, solutionUrls)
  if (textLinkProblems.length) fail(`printed texts link outside the book's material: ${textLinkProblems.join(' | ')}.`)
  const introducingGoalIds = new Set(chapters.flatMap(({ introduction }) => introduction.opening?.goalId ?? []))
  const projectedAtomicGoals = primaryGoals.filter((goal) => resolveCanonicalNodeType(goal) === 'atomic')
  const excludedTargetGoals: GoalBookUnitChaptersExcludedGoal[] = projectedAtomicGoals
    .filter(({ id }) => !pageNumberById.has(id))
    .map((goal) => ({
      goalId: goal.id,
      title: nonEmptyString(textOf(goal.id).title, `goal ${goal.id} title`),
      semanticKind: semanticKindOf(goal.id),
      reason: introducingGoalIds.has(goal.id) ? 'chapter-introduction' as const
        : semanticKindOf(goal.id) === 'practiceAssessment' ? 'unreleased-assessment' as const : 'not-in-edition' as const,
    }))

  const book = {
    id: bookId,
    title: bookTitle,
    locale,
    landscapeId,
    pageCount: pages.length,
    projectedAtomicGoalCount: projectedAtomicGoals.length,
    excludedTargetAtomicGoalCount: excludedTargetGoals.length,
    edition: GOAL_BOOK_UNIT_CHAPTERS_EDITION,
    publicationMode: mode,
    atlasBaseUrl: normalizedAtlasBaseUrl ?? null,
    oneGoalPerPage: true as const,
    goalTextContinuation: true as const,
    ...(config.linkedMaterialNotice === undefined
      ? {} : { linkedMaterialNotice: nonEmptyString(config.linkedMaterialNotice, 'config.linkedMaterialNotice') }),
  }
  const noticeProblems = goalBookLinkedMaterialNoticeProblems({ book, pages, chapters })
  if (noticeProblems.length) fail(`config.linkedMaterialNotice ${noticeProblems.join('; ')}.`)
  const unitProjectionTitle = projection.title
  const modelWithoutDigest = {
    schemaVersion: GOAL_BOOK_UNIT_CHAPTERS_MODEL_SCHEMA_VERSION,
    book,
    source: {
      landscapePath,
      landscapeDigest: digest(rawLandscape),
      chapterSource: GOAL_BOOK_UNIT_CHAPTER_SOURCE,
      ...(semanticKindLedgerPath ? {
        semanticKindSource: GOAL_BOOK_LEDGER_SEMANTIC_KIND_SOURCE,
        semanticKindLedgerPath,
        semanticKindLedgerDigest: digest(rawSemanticKindLedger),
      } : { semanticKindSource: GOAL_BOOK_INLINE_SEMANTIC_KIND_SOURCE }),
      goalVisualizationQaPath,
      goalVisualizationQaDigest: digest(rawGoalVisualizationQa),
      ...(externalLandscapeBindings.length > 0 ? { externalLandscapes: externalLandscapeBindings } : {}),
      evidenceReviewSources: evidenceReviews.sources,
      goalFingerprintRuleVersion: GOAL_BOOK_GOAL_FINGERPRINT_RULE_VERSION,
    },
    navigation: {
      schemaVersion: GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION,
      unitProjectionSource: {
        source: GOAL_BOOK_UNIT_CHAPTER_SOURCE,
        title: unitProjectionTitle,
        projectionFingerprint: digest(reconstructUnitChapterProjection({
          book, chapters, pages, navigation: { unitProjectionSource: { title: unitProjectionTitle } },
        })),
      },
      goalGraph: buildNavigationGoalGraph({ ...landscape, title: landscapeTitle, goals: textGoals }, primaryGoalIds, semanticKindByGoalId),
    },
    chapters,
    pages,
    excludedTargetGoals,
  }
  return { ...modelWithoutDigest, digest: digest(modelWithoutDigest) } as GoalBookUnitChaptersModel
}

export const parseAndValidateGoalBookUnitChaptersModel = (raw: unknown): GoalBookUnitChaptersModel => {
  const value = typeof raw === 'string' ? parseJson(raw, 'goal-book model') : raw
  const schemaValidator = cachedUnitChaptersSchemaValidator
    ?? (cachedUnitChaptersSchemaValidator = createSchemaValidator(GOAL_BOOK_UNIT_CHAPTERS_MODEL_SCHEMA_PATH))
  if (!schemaValidator.validate(value)) {
    fail(`model violates its closed JSON Schema: ${schemaValidator.ajv.errorsText(
      schemaValidator.validate.errors,
      { separator: '; ' },
    )}.`)
  }
  const model = value as GoalBookUnitChaptersModel
  if (model.book.pageCount !== model.pages.length) {
    fail(`book.pageCount ${model.book.pageCount} does not match ${model.pages.length} pages.`)
  }
  if (model.book.projectedAtomicGoalCount !== model.book.pageCount + model.book.excludedTargetAtomicGoalCount
    || model.book.excludedTargetAtomicGoalCount !== model.excludedTargetGoals.length) {
    fail('projected atomic goal counts are inconsistent.')
  }
  const ledgerBinding = [model.source.semanticKindLedgerPath, model.source.semanticKindLedgerDigest]
  if ((model.source.semanticKindSource === GOAL_BOOK_LEDGER_SEMANTIC_KIND_SOURCE) !== ledgerBinding.every(Boolean)
    || (ledgerBinding.some(Boolean) && !ledgerBinding.every(Boolean))) {
    fail('semantic-kind source binding is inconsistent.')
  }
  const externalLandscapeIds = new Set<string>()
  ;(model.source.externalLandscapes ?? []).forEach(({ path, landscapeId }) => {
    if (landscapeId === model.book.landscapeId || externalLandscapeIds.has(landscapeId)
      || (model.source.externalLandscapes ?? []).filter((source) => source.path === path).length > 1) {
      fail('source.externalLandscapes must bind unique foreign paths and landscape IDs.')
    }
    externalLandscapeIds.add(landscapeId)
  })
  const pageByGoalId = new Map<string, GoalBookUnitChaptersPage>()
  model.pages.forEach((page, index) => {
    if (pageByGoalId.has(page.goalId)) fail(`duplicate page for goal ${page.goalId}.`)
    pageByGoalId.set(page.goalId, page)
    if (page.pageNumber !== index + 1) fail(`page ${page.goalId} has non-contiguous pageNumber ${page.pageNumber}.`)
    // In this edition the page order is the navigation order.
    if (page.navigationOrder !== index) fail(`page ${page.goalId} has navigationOrder ${page.navigationOrder}; expected ${index}.`)
    if (page.anchor !== goalAnchor(page.goalId)) fail(`page ${page.goalId} has invalid anchor ${page.anchor}.`)
    if (page.breadcrumbs.length !== page.chapterIds.length || page.chapterIds.length === 0) {
      fail(`page ${page.goalId} must lie in a chapter with one breadcrumb per chapter.`)
    }
    if ((page.semanticKind === 'practiceAssessment') !== (page.assessment !== null)) {
      fail(`page ${page.goalId} carries an assessment exactly when it is one.`)
    }
    if (page.assessment) {
      if (page.assessment.passingPoints > page.assessment.maxPoints) {
        fail(`assessment ${page.goalId} has a pass mark above its points.`)
      }
      if (page.assessment.reviewStatus !== 'released') fail(`model contains unreleased assessment ${page.goalId}.`)
    }
    if (page.comic?.lang !== undefined && page.comic.lang === goalBookLanguageOfLocale(model.book.locale)) {
      fail(`page ${page.goalId} marks its comic with the book's own language.`)
    }
    if (page.visualization) {
      if (page.visualization.approvedForPublication !== (page.visualization.qaStatus === 'approved')) {
        fail(`page ${page.goalId} visualization QA approval fields disagree.`)
      }
      if (model.book.publicationMode === 'public' && !page.visualization.approvedForPublication) {
        fail(`public model contains an unapproved visualization for ${page.goalId}.`)
      }
    }
    const { pageFingerprint, ...pageWithoutFingerprint } = page
    const expectedPageFingerprint = digest({
      modelSchemaVersion: model.schemaVersion,
      edition: model.book.edition,
      page: pageWithoutFingerprint,
    })
    if (pageFingerprint !== expectedPageFingerprint) {
      fail(`page ${page.goalId} has stale pageFingerprint; expected ${expectedPageFingerprint}.`)
    }
  })
  model.pages.forEach((page) => page.assessment?.coveredGoals.forEach((covered) => {
    const target = pageByGoalId.get(covered.goalId)
    if (!target || target.pageNumber !== covered.pageNumber || target.title !== covered.title
      || target.anchor !== covered.anchor || target.pageNumber >= page.pageNumber) {
      fail(`assessment ${page.goalId} does not cover ${covered.goalId} on an earlier page.`)
    }
  }))
  assertExactPageReferences(model.pages, pageByGoalId, externalLandscapeIds, model.book)
  assertChapterMembership(model.chapters, model.pages)
  model.chapters.forEach((chapter) => {
    if (chapter.chapterId !== `unit:${chapter.unitId}`) fail(`chapter ${chapter.chapterId} does not name its unit.`)
    if (chapter.introduction.practiceMaterial.some(({ title, url }) => goalBookLinkMarksSolution(title, url))) {
      fail(`chapter ${chapter.chapterId} prints a solution link.`)
    }
    // Chapters are contiguous: their pages follow one another.
    if (chapter.pageNumbers.some((pageNumber, index) => index > 0 && pageNumber !== chapter.pageNumbers[index - 1] + 1)) {
      fail(`chapter ${chapter.chapterId} is not contiguous.`)
    }
  })
  if (model.navigation.goalGraph.landscapeId !== model.book.landscapeId) {
    fail('navigation.goalGraph landscapeId does not match the book landscapeId.')
  }
  assertNavigationGoalGraph(model.navigation.goalGraph)
  const expectedProjectionFingerprint = digest(reconstructUnitChapterProjection(model))
  if (model.navigation.unitProjectionSource.projectionFingerprint !== expectedProjectionFingerprint) {
    fail(`unit chapter projection has stale fingerprint; expected ${expectedProjectionFingerprint}.`)
  }
  const graphKinds = new Map(model.navigation.goalGraph.goals.map(({ id, semanticKind }) => [id, semanticKind]))
  model.pages.forEach((page) => {
    if (graphKinds.get(page.goalId) !== page.semanticKind) fail(`page ${page.goalId} semanticKind differs from navigation.goalGraph.`)
  })
  const introducingGoalIds = new Set(model.chapters.flatMap(({ introduction }) => introduction.opening?.goalId ?? []))
  const excludedGoalIds = new Set<string>()
  model.excludedTargetGoals.forEach(({ goalId, reason, semanticKind }) => {
    if (excludedGoalIds.has(goalId)) fail(`duplicate excluded target goal ${goalId}.`)
    if (pageByGoalId.has(goalId)) fail(`goal ${goalId} is both included and excluded.`)
    if ((reason === 'chapter-introduction') !== introducingGoalIds.has(goalId)) {
      fail(`excluded goal ${goalId} has reason ${reason}, which its chapters contradict.`)
    }
    if ((reason === 'unreleased-assessment') !== (semanticKind === 'practiceAssessment')) {
      fail(`excluded goal ${goalId} has reason ${reason} for kind ${semanticKind}.`)
    }
    excludedGoalIds.add(goalId)
  })
  if ([...introducingGoalIds].some((goalId) => !excludedGoalIds.has(goalId))) {
    fail('every chapter opening must be listed as a chapter introduction.')
  }
  // A draft assessment is not in the book yet: no page names it.
  const draftIds = new Set(model.excludedTargetGoals.filter(({ reason }) => reason === 'unreleased-assessment').map(({ goalId }) => goalId))
  model.pages.forEach((page) => [...page.externalPrerequisites, ...page.externalReverseRequires].forEach(({ goalId }) => {
    if (draftIds.has(goalId)) fail(`page ${page.goalId} names the unreleased assessment ${goalId}.`)
  }))
  const textLinkProblems = goalBookPrintedLinkProblems(model)
  if (textLinkProblems.length) fail(`printed texts link outside the book's material: ${textLinkProblems.join(' | ')}.`)
  const noticeProblems = goalBookLinkedMaterialNoticeProblems(model)
  if (noticeProblems.length) fail(`book.linkedMaterialNotice ${noticeProblems.join('; ')}.`)
  const evidenceSourcePaths = model.source.evidenceReviewSources.map(({ path }) => path)
  if (new Set(evidenceSourcePaths).size !== evidenceSourcePaths.length) {
    fail('source.evidenceReviewSources contains duplicate paths.')
  }
  const { digest: modelDigest, ...modelWithoutDigest } = model
  const expectedModelDigest = digest(modelWithoutDigest)
  if (modelDigest !== expectedModelDigest) fail(`model has stale digest; expected ${expectedModelDigest}.`)
  return model
}

/** Validates a model of either contract: 1.1.0 (view-based editions) or 1.2.0 (unit-chapters-v1). */
export const parseAndValidateAnyGoalBookModel = (raw: unknown): GoalBookModel | GoalBookUnitChaptersModel => {
  const value = typeof raw === 'string' ? parseJson(raw, 'goal-book model') : raw
  return (value as { schemaVersion?: unknown } | null)?.schemaVersion === GOAL_BOOK_UNIT_CHAPTERS_MODEL_SCHEMA_VERSION
    ? parseAndValidateGoalBookUnitChaptersModel(value)
    : parseAndValidateGoalBookModel(value)
}

const parseGoalBookUnitChaptersConfig = (value: unknown): GoalBookUnitChaptersConfigFile => {
  const record = asRecord(value, 'config')
  if (record.schemaVersion !== GOAL_BOOK_CONFIG_SCHEMA_VERSION) {
    fail(`config.schemaVersion must be ${GOAL_BOOK_CONFIG_SCHEMA_VERSION}.`)
  }
  if (record.edition !== GOAL_BOOK_UNIT_CHAPTERS_EDITION) fail(`config.edition must be ${GOAL_BOOK_UNIT_CHAPTERS_EDITION}.`)
  for (const key of ['compositionViewPath', 'compositionViewManifestPath', 'atlasCourseProfilePolicy']) {
    if (record[key] !== undefined) fail(`config.${key} does not apply to edition ${GOAL_BOOK_UNIT_CHAPTERS_EDITION}.`)
  }
  const semanticKindLedgerPath = optionalString(record.semanticKindLedgerPath)
  const normalizedAtlasBaseUrl = atlasBaseUrl(record.atlasBaseUrl, 'config.atlasBaseUrl')
  if (record.language !== undefined && record.language !== 'de' && record.language !== 'en') {
    fail('config.language must be de or en.')
  }
  return {
    schemaVersion: GOAL_BOOK_CONFIG_SCHEMA_VERSION,
    edition: GOAL_BOOK_UNIT_CHAPTERS_EDITION,
    bookId: nonEmptyString(record.bookId, 'config.bookId'),
    title: nonEmptyString(record.title, 'config.title'),
    ...(record.language === undefined ? {} : { language: record.language as GoalBookLanguage }),
    ...(record.linkedMaterialNotice === undefined ? {} : {
      linkedMaterialNotice: nonEmptyString(record.linkedMaterialNotice, 'config.linkedMaterialNotice'),
    }),
    landscapePath: nonEmptyString(record.landscapePath, 'config.landscapePath'),
    ...(semanticKindLedgerPath ? { semanticKindLedgerPath } : {}),
    goalVisualizationQaPath: nonEmptyString(record.goalVisualizationQaPath, 'config.goalVisualizationQaPath'),
    publicationMode: publicationMode(record.publicationMode, 'config.publicationMode'),
    ...(normalizedAtlasBaseUrl ? { atlasBaseUrl: normalizedAtlasBaseUrl } : {}),
    evidenceReviewPaths: uniqueStringArray(record.evidenceReviewPaths, 'config.evidenceReviewPaths'),
    ...(record.externalLandscapePaths === undefined ? {} : {
      externalLandscapePaths: uniqueStringArray(record.externalLandscapePaths, 'config.externalLandscapePaths'),
    }),
    outputPath: nonEmptyString(record.outputPath, 'config.outputPath'),
  }
}

export interface LoadedGoalBookUnitChaptersBuildInputs {
  config: GoalBookUnitChaptersConfigFile
  configPath: string
  outputPath: string
  model: GoalBookUnitChaptersModel
}

export const loadGoalBookUnitChaptersBuildInputs = async (
  configPath: string,
  repositoryRoot = REPOSITORY_ROOT,
  prerequisiteReductionContext?: VerifiedPrerequisiteReductionContext,
): Promise<LoadedGoalBookUnitChaptersBuildInputs> => {
  const absoluteConfigPath = resolveRepositoryPath(repositoryRoot, configPath, 'configPath')
  const read = async (path: string, label: string) => readFile(resolveRepositoryPath(repositoryRoot, path, label), 'utf8')
  const raw = asRecord(parseJson(await readFile(absoluteConfigPath, 'utf8'), absoluteConfigPath), 'config')
  const landscapePath = nonEmptyString(raw.landscapePath, 'config.landscapePath')
  const landscape = asRecord(parseJson(await read(landscapePath, 'config.landscapePath'), landscapePath), 'landscape')
  if (raw.evidenceReviewIndexPath !== undefined) {
    if (raw.evidenceReviewPaths !== undefined) fail('Configure either the review index or explicit review paths.')
    const path = nonEmptyString(raw.evidenceReviewIndexPath, 'config.evidenceReviewIndexPath')
    const index = asRecord(parseJson(await read(path, 'review index'), path), 'review index')
    if (index.landscapeId !== landscape.landscapeId) fail('Understanding review index belongs to another landscape.')
    if (index.schemaVersion !== 2 || !Array.isArray(index.reviews)) return fail('Invalid understanding review index.')
    raw.evidenceReviewPaths = index.reviews.map(review => {
      const file = asRecord(asRecord(review, 'review').profiles, 'profiles').file
      if (typeof file !== 'string' || !/^[a-z0-9][a-z0-9.-]*\.jsonl$/u.test(file)) return fail('Invalid review profile file.')
      return dirname(path) + '/' + file
    })
  }
  const config = parseGoalBookUnitChaptersConfig(raw)
  const goalVisualizationQa = parseJson(await read(config.goalVisualizationQaPath, 'config.goalVisualizationQaPath'),
    config.goalVisualizationQaPath)
  const model = buildGoalBookUnitChaptersModel({
    prerequisiteReductionContext,
    landscape,
    ...(config.externalLandscapePaths ? {
      externalLandscapeSources: await Promise.all(config.externalLandscapePaths.map(async (path, index) => ({
        path, landscape: parseJson(await read(path, `config.externalLandscapePaths[${index}]`), path),
      }))),
    } : {}),
    ...(config.semanticKindLedgerPath ? {
      semanticKindLedger: parseJson(await read(config.semanticKindLedgerPath, 'config.semanticKindLedgerPath'),
        config.semanticKindLedgerPath),
    } : {}),
    goalVisualizationQa,
    goalVisualizationAssetDigests: await loadGoalVisualizationAssetDigests(goalVisualizationQa, repositoryRoot),
    evidenceReviewSources: await Promise.all(config.evidenceReviewPaths.map(async (path, index) => ({
      path, text: await read(path, `config.evidenceReviewPaths[${index}]`),
    }))),
    // The idea comics stand at their goals: the app's index, generated from the comic manifests.
    comics: COMICS,
    config,
  })
  return {
    config,
    configPath: absoluteConfigPath,
    outputPath: resolveRepositoryPath(repositoryRoot, config.outputPath, 'config.outputPath'),
    model,
  }
}

/** Reads a goal-book config of either edition and builds its model. */
export const loadAnyGoalBookBuildInputs = async (
  configPath: string,
  repositoryRoot = REPOSITORY_ROOT,
  prerequisiteReductionContext?: VerifiedPrerequisiteReductionContext,
): Promise<LoadedGoalBookBuildInputs | LoadedGoalBookUnitChaptersBuildInputs> => {
  const absoluteConfigPath = resolveRepositoryPath(repositoryRoot, configPath, 'configPath')
  const config = asRecord(parseJson(await readFile(absoluteConfigPath, 'utf8'), absoluteConfigPath), 'config')
  return config.edition === GOAL_BOOK_UNIT_CHAPTERS_EDITION
    ? loadGoalBookUnitChaptersBuildInputs(configPath, repositoryRoot, prerequisiteReductionContext)
    : loadGoalBookBuildInputs(configPath, repositoryRoot, prerequisiteReductionContext)
}
