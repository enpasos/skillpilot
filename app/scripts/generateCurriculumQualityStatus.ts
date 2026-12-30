import { mathCourseTasks } from './lib/mathCourseTasks'
import { applyMappingReplacements } from './lib/goalMappingReplacement'
import { admittedNationalGoalIds, isNationalCourseView, nationalCoursePlacementIssues, nationalCourseTargets, nationalCourseViewIds, withdrawnNationalTasks, type NationalCourse } from './lib/nationalCourseEndpoints'
import { concreteExamReadinessIssues } from './lib/concreteExamReadiness'
import type { CoursePaper } from './lib/courseBlockTasks'
import { withSharedBlocks, type SchoolCourse } from './lib/schoolBuildingBlocks'
import { lendingSubjectGoalIds, wholeBlockCourseSubjects } from './lib/lendingSubjects'
import { learningFlowStatus } from './lib/learningFlowInventory'
import type { LearningFlowQuality } from './lib/learningFlowQuality'
import { wholeCourseLevel, type WholeCourseKey } from './lib/schoolCourseQuality'
import { validateSemanticAtomicityRecordShape } from './lib/semanticAtomicityRecordValidation'
import { evaluateDirectAtomicRouteCoverage } from './lib/directAtomicRouteCoverage'
import { explicitAtomicEndpointApplies, resolveExplicitAtomicRouteEndpoints } from './lib/explicitAtomicRouteEndpoints'
import { buildRouteCatalogContext, restrictForeignRouteSupport } from './lib/routeCatalogContext'
import { materializeNationalStageProjection, PHYSICS_NATIONAL_STAGE_EXPOSURE_SOURCES } from './lib/nationalStageProjection'
import { collectCompositionStageLearningBasis, collectExplicitAtomicSupportReferences, compositionStageAuthorityScopes, materializeCompositionStageMembership, restrictCompositionStageRouteSupport, selectCompositionStageAuthorities } from './lib/compositionStageRouteMembership'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { convertLearningGoal } from '../src/goalTypes'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import {
  collectCompositionProjectionRoleGoalIds,
  getCompositionProjectionRole,
  normalizeCompositionView,
  type CompositionView,
  type CompositionViewNode,
} from '../src/utils/authoring/compositionViewAuthoring'
import { applyCompositionViewProjection } from '../src/utils/compositionViewRuntime'
import { goalMatchesFilters } from '../src/utils/goalFilters'
import { JURISDICTION_LABELS } from '../src/utils/jurisdictionMetadata'
import { buildDirectChildrenMap, getRenderedChildIds } from '../src/utils/treeProjectionRuntime'
import type { ApplicabilityCompilationResult, ApplicabilityEvidence, ApplicabilityFinding } from './applicabilityCompiler'
import { buildApplicabilityCompilation, hasOnlyPartialMappingSourceEvidence } from './applicabilityCompiler'
import {
  defaultMemoryCardReviewConfigDir,
  discoverMemoryCardReviewConfigs,
} from './memoryCardReviewConfigDiscovery'
import { generateDeepUnderstandingRollout, type DeepUnderstandingRolloutReport } from './reportDeepUnderstandingRollout'
import { loadCurrentCurriculumCatalog } from './currentCurriculumCatalog'
import { loadOptionalHistoricalReviewContext } from './optionalHistoricalReviewContext'
import { withVerificationInputSnapshot, type VerificationInputReader } from './lib/verificationInputSnapshot'
import { evaluateGraphIntegrity, requireCompleteCurrentCatalog } from './curriculumGraphIntegrity'
import { createReviewedRequiresClosureCoverageChecker } from './sourceCoverageEvidence'
import { hasUnavailableCurricularAtomicAssessmentPrerequisite, shouldRequireCanonicalMathSek1AssessmentEndpoint } from './lib/canonicalMathSek1ReviewedExamRoutes'
import { createRepositorySourceAvailability } from './repositorySourceAvailability'
import { loadPhysicsQaStageTargets, PHYSICS_QA_SELECTOR_INPUT_PATHS, retainedPhysicsQaTargets } from './lib/physicsQaStageTargets'

type RuleStatus = 'pass' | 'warn' | 'fail' | 'not_configured'
type MaturityLevel = 'M0' | 'M1' | 'M2' | 'M3' | 'M4' | 'M5' | 'M6' | 'M7'
type SemanticReviewStatus = 'atomic' | 'needs_developer_review' | 'non_atomic'
type MemoryCardReviewStatus = 'no_memory_needed' | 'memory_required' | 'needs_developer_review'
type MemoryCardReviewCardStatus = 'kept' | 'remove' | 'needs_developer_review'
type DurationModel = 'G8' | 'G9'

interface QualityRuleDefinition {
  id: string
  label: string
  category: 'graph' | 'route' | 'assessment' | 'review' | 'view' | 'applicability' | 'visualization'
  maturityTarget: MaturityLevel
  description: string
}

interface RuleResult {
  id: string
  status: RuleStatus
  summary: string
  metrics?: Record<string, number>
  details?: string[]
}

interface ScopeStatus {
  scopeId: string
  label: string
  maturity: MaturityLevel
  selectedAtomicGoals: number
  rules: RuleResult[]
}

type JurisdictionCoverageStatus = 'covered' | 'partial' | 'error' | 'none'

interface JurisdictionCoverageEntry {
  jurisdiction: string
  labelDe: string
  labelEn: string
  visibleGoals: number
  visibleAtomicGoals: number
  visibleClusterGoals: number
  viewAtomicGoals: number
  sourceBackedAtomicGoals: number
  surrogateBackedAtomicGoals: number
  unsupportedAssignedAtomicGoals: number
  partialSourceLinkedAtomicGoals: number
  sourceAtomicGoals: number
  sourceMappedToViewAtomicGoals: number
  unmappedSourceAtomicGoals: number
  sourceExtractedGoals: number
  sourceUnregisteredGoals: number
  sourceExtractedAtomicGoals: number
  sourceUnregisteredAtomicGoals: number
  sourceOriginalGoals: number
  sourceFullyCoveredOriginalGoals: number
  sourcePartiallyCoveredOriginalGoals: number
  sourceUncoveredOriginalGoals: number
  errors: number
  warnings: number
  diagnosticPartialOnlyWarnings: number
  atomicCoveragePercent: number
  sourceBackedCoveragePercent: number
  sourceReverseCoveragePercent: number
  status: JurisdictionCoverageStatus
}

interface JurisdictionCoverage {
  dimension: 'jurisdiction'
  emptyCanonicalViewProjection?: boolean
  totalJurisdictions: number
  totalAtomicGoals: number
  rawAtomicGoals: number
  coveredJurisdictions: number
  sourceBackedJurisdictions: number
  sourceCompleteJurisdictions: number
  cleanJurisdictions: number
  partialJurisdictions: number
  errorJurisdictions: number
  maxVisibleAtomicGoals: number
  maxSourceBackedAtomicGoals: number
  maxAtomicCoveragePercent: number
  maxSourceBackedCoveragePercent: number
  unsupportedAssignedAtomicGoals: number
  surrogateBackedAtomicGoals: number
  partialSourceLinkedAtomicGoals: number
  sourceAtomicGoals: number
  sourceMappedToViewAtomicGoals: number
  unmappedSourceAtomicGoals: number
  sourceExtractedGoals: number
  sourceUnregisteredGoals: number
  sourceExtractedAtomicGoals: number
  sourceUnregisteredAtomicGoals: number
  sourceOriginalGoals: number
  sourceFullyCoveredOriginalGoals: number
  sourcePartiallyCoveredOriginalGoals: number
  sourceUncoveredOriginalGoals: number
  jurisdictions: JurisdictionCoverageEntry[]
}

type MappingPipelineStepState = 'complete' | 'incomplete' | 'blocked'

interface MappingPipelineCheck {
  id: string
  label: string
  passed: boolean
  details: string
}

interface MappingPipelineStep {
  id: string
  label: string
  status: MappingPipelineStepState
  dependsOn: string[]
  checks: MappingPipelineCheck[]
}

interface MappingPipelineSourceDocumentStatus {
  key?: string
  title: string
  path?: string
  url?: string
  landingUrl?: string
  official?: boolean
  available: boolean
  hasUsableUrl: boolean
}

interface DurationProjectionAuditStatus {
  evidenceLinks: number
  evidenceByDuration?: Record<string, number>
  canonicalGoalsWithDurationEvidence?: number
  canonicalGoalsWithDifferentG8G9Evidence?: number
  coveredEvidenceLinks: number
  uncoveredEvidenceLinks: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeMappingPipelineCheck(value: unknown): MappingPipelineCheck | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.label !== 'string') return null
  const rawStatus = String(value.status ?? '').toLowerCase()
  const passed = typeof value.passed === 'boolean'
    ? value.passed
    : rawStatus === 'pass' || rawStatus === 'passed' || rawStatus === 'complete'

  return {
    id: value.id,
    label: value.label,
    passed,
    details: String(value.details ?? ''),
  }
}

function normalizeMappingPipelineStep(value: unknown): MappingPipelineStep | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.label !== 'string') return null
  if (value.status !== 'complete' && value.status !== 'incomplete' && value.status !== 'blocked') return null
  const checks = Array.isArray(value.checks)
    ? value.checks.map(normalizeMappingPipelineCheck).filter((check): check is MappingPipelineCheck => check !== null)
    : []

  return {
    id: value.id,
    label: value.label,
    status: value.status,
    dependsOn: Array.isArray(value.dependsOn)
      ? value.dependsOn.filter((entry): entry is string => typeof entry === 'string')
      : [],
    checks,
  }
}

function normalizeSourceExtractionPipelineSteps(
  steps: MappingPipelineStep[],
  coverage: {
    totalSourceGoals: number
    mappedSourceGoals: number
    reviewedMappedSourceGoals: number
    unmappedSourceGoals: number
    explicitNeedsCanonicalGoal: number
    unreviewedSourceGoals: number
    hasM3ReviewFile: boolean
    extraDecisionGoals: number
    invalidMappedTargetGoals: number
  },
): MappingPipelineStep[] {
  const {
    totalSourceGoals,
    mappedSourceGoals,
    reviewedMappedSourceGoals,
    unmappedSourceGoals,
    explicitNeedsCanonicalGoal,
    unreviewedSourceGoals,
    hasM3ReviewFile,
    extraDecisionGoals,
    invalidMappedTargetGoals,
  } = coverage

  return steps.map((step) => {
    if (step.id !== 'MAPPING-3') return step

    const fullyCovered = unmappedSourceGoals <= 0
    const fullyReviewed = unreviewedSourceGoals <= 0
    const fachlichCovered = hasM3ReviewFile
      && fullyReviewed
      && fullyCovered
      && explicitNeedsCanonicalGoal <= 0
    const m3Complete = fachlichCovered

    const checks = step.checks
      .filter((check) => check.id !== 'm3-all-source-goals-exactly-mapped')
      .map((check) => {
        if (check.id === 'm3-review-file-present') {
          return {
            ...check,
            passed: hasM3ReviewFile,
            details: hasM3ReviewFile
              ? 'Review-Datei mit sourceExtractionPath fuer diese Source-Extraction ist vorhanden.'
              : check.details,
          }
        }

        if (check.id === 'm3-review-decisions-reference-source-goals') {
          return {
            ...check,
            passed: hasM3ReviewFile && extraDecisionGoals === 0,
            details: hasM3ReviewFile
              ? `Review-Entscheidungen mit unbekannter Source-ID: ${extraDecisionGoals}.`
              : check.details,
          }
        }

        if (check.id === 'm3-review-targets-exist') {
          return {
            ...check,
            passed: hasM3ReviewFile && invalidMappedTargetGoals === 0,
            details: hasM3ReviewFile
              ? `Unbekannte Canonical-Ziele in Mappings: ${invalidMappedTargetGoals}.`
              : check.details,
          }
        }

        if (check.id === 'm3-all-source-goals-reviewed') {
          return {
            ...check,
            passed: fullyReviewed,
            details: `${Math.max(0, totalSourceGoals - unreviewedSourceGoals)}/${totalSourceGoals} Source-Ziele reviewed; offen: ${unreviewedSourceGoals}.`,
          }
        }

        if (check.id === 'm3-all-source-goals-covered-by-canonical' || check.id === 'm3-all-source-goals-covered') {
          const blockedByUpstreamReview = step.status === 'blocked'
          return {
            ...check,
            label: blockedByUpstreamReview
              ? 'Vorläufige Abdeckung der aktuellen Source-IDs ist vorhanden'
              : 'Alle Source-Ziele sind durch SkillPilot-Ziele abgedeckt',
            passed: blockedByUpstreamReview ? fullyCovered : fachlichCovered,
            details: blockedByUpstreamReview
              ? `Abgedeckt: ${mappedSourceGoals}/${totalSourceGoals}; diese Abdeckung bewertet nur die aktuellen Source-IDs und ist kein fachlicher MAPPING-3-Abschluss, solange MAPPING-2 blockiert ist.`
              : `Fachlich abgedeckt: ${reviewedMappedSourceGoals}/${totalSourceGoals}; Mappings: ${mappedSourceGoals}/${totalSourceGoals}; verbleibend: ${explicitNeedsCanonicalGoal} explizite Canonical-Gaps, ${unreviewedSourceGoals} unreviewed.`,
          }
        }

        return check
      })

    return {
      ...step,
      status: step.status === 'blocked'
        ? step.status
        : m3Complete ? 'complete' : 'incomplete',
      checks,
    }
  })
}

interface MappingPipelineSourceStatus {
  sourceLandscapeId: string
  title: string
  jurisdiction: string
  subject?: string
  stage?: string
  durationModels?: string[]
  path: string
  sourceKind: 'source-extraction' | 'legacy-snapshot' | 'missing-extraction'
  sourceDocuments?: MappingPipelineSourceDocumentStatus[]
  currentStep: string
  completedSteps: number
  totalSteps: number
  sourceGoals: number
  passages: number
  mappedSourceGoals?: number
  unmappedSourceGoals?: number
  extraMappedGoals?: number
  exactMappings?: number
  partialMappings?: number
  otherMappings?: number
  sourceGoalCountPeerBaselineReview?: SourceGoalCountPeerBaselineReview
  sourceGoalGranularity?: SourceGoalGranularitySummary
  durationProjectionAudit?: DurationProjectionAuditStatus
  steps: MappingPipelineStep[]
}

interface SourceGoalCountPeerBaselineReview {
  accepted?: boolean
  details?: string
  status?: string
  rationale?: string
  assessment?: string
}

interface SourceGoalGranularitySummary {
  averageWords: number
  p90Words: number
  maxWords: number
  longGoals: number
  longGoalThreshold: number
  examples: Array<{
    id: string
    topicCode?: string
    words: number
    text: string
  }>
}

const SOURCE_GOAL_COUNT_DEVIATION_THRESHOLD = 0.3
const SOURCE_GOAL_COUNT_BASELINE_JURISDICTIONS = new Set(['DE-HE', 'DE-BW'])
const SOURCE_GOAL_GRANULARITY_LONG_GOAL_WORDS = 45

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  if (sorted.length === 0) return 0
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle]
}

function wordCount(value: string | undefined): number {
  return (value ?? '').trim().split(/\s+/).filter(Boolean).length
}

function sourceGoalText(sourceGoal: SourceExtractionGoal): string {
  return sourceGoal.sourceText
    ?? sourceGoal.sourceSpan
    ?? sourceGoal.description
    ?? sourceGoal.title
    ?? ''
}

function normalizeSourceGoalCountPeerBaselineReview(
  review: SourceGoalCountPeerBaselineReview | undefined,
): SourceGoalCountPeerBaselineReview | undefined {
  if (!review) return undefined
  const status = review.status?.trim().toLowerCase()
  const assessment = review.assessment?.trim().toLowerCase()
  const accepted = review.accepted === true
    || status === 'accepted'
    || assessment === 'accepted'
    || assessment === 'plausible'
  return {
    accepted,
    details: review.details ?? review.rationale ?? review.assessment,
    status: review.status,
    rationale: review.rationale,
    assessment: review.assessment,
  }
}

function normalizeDurationProjectionAudit(value: unknown): DurationProjectionAuditStatus | undefined {
  if (!isRecord(value)) return undefined
  if (
    typeof value.evidenceLinks !== 'number'
    || typeof value.coveredEvidenceLinks !== 'number'
    || typeof value.uncoveredEvidenceLinks !== 'number'
  ) {
    return undefined
  }

  const evidenceByDuration = isRecord(value.evidenceByDuration)
    ? Object.fromEntries(
        Object.entries(value.evidenceByDuration)
          .filter((entry): entry is [string, number] => typeof entry[1] === 'number'),
      )
    : undefined

  return {
    evidenceLinks: value.evidenceLinks,
    evidenceByDuration,
    canonicalGoalsWithDurationEvidence: typeof value.canonicalGoalsWithDurationEvidence === 'number'
      ? value.canonicalGoalsWithDurationEvidence
      : undefined,
    canonicalGoalsWithDifferentG8G9Evidence: typeof value.canonicalGoalsWithDifferentG8G9Evidence === 'number'
      ? value.canonicalGoalsWithDifferentG8G9Evidence
      : undefined,
    coveredEvidenceLinks: value.coveredEvidenceLinks,
    uncoveredEvidenceLinks: value.uncoveredEvidenceLinks,
  }
}

function normalizeDurationModels(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined
  const durationModels = value
    .filter((entry): entry is string => typeof entry === 'string' && entry.trim().length > 0)
    .map((entry) => entry.trim().toUpperCase())
  return durationModels.length > 0 ? Array.from(new Set(durationModels)).sort() : undefined
}

function isMultiDurationModelSource(source: MappingPipelineSourceStatus): boolean {
  return (source.durationModels?.length ?? 0) > 1
}

function summarizeSourceGoalGranularity(sourceGoals: SourceExtractionGoal[]): SourceGoalGranularitySummary {
  const goalWordCounts = sourceGoals
    .map((sourceGoal) => ({
      id: sourceGoal.id ?? '',
      topicCode: sourceGoal.topicCode,
      words: wordCount(sourceGoalText(sourceGoal)),
      text: sourceGoalText(sourceGoal),
    }))
    .filter((entry) => entry.words > 0)
  const sortedWordCounts = goalWordCounts.map((entry) => entry.words).sort((left, right) => left - right)
  const averageWords = sortedWordCounts.length === 0
    ? 0
    : sortedWordCounts.reduce((sum, count) => sum + count, 0) / sortedWordCounts.length
  const p90Index = sortedWordCounts.length === 0 ? 0 : Math.floor((sortedWordCounts.length - 1) * 0.9)
  const longGoalEntries = goalWordCounts
    .filter((entry) => entry.words > SOURCE_GOAL_GRANULARITY_LONG_GOAL_WORDS)
    .sort((left, right) => right.words - left.words)
  return {
    averageWords,
    p90Words: sortedWordCounts[p90Index] ?? 0,
    maxWords: sortedWordCounts[sortedWordCounts.length - 1] ?? 0,
    longGoals: longGoalEntries.length,
    longGoalThreshold: SOURCE_GOAL_GRANULARITY_LONG_GOAL_WORDS,
    examples: longGoalEntries.slice(0, 5).map((entry) => ({
      id: entry.id,
      topicCode: entry.topicCode,
      words: entry.words,
      text: entry.text.length > 160 ? `${entry.text.slice(0, 157)}...` : entry.text,
    })),
  }
}

function sourceGoalCountGroupKey(source: MappingPipelineSourceStatus): string | null {
  if (source.sourceKind !== 'source-extraction') return null
  const subject = normalizedSourceGoalCountSubject(source.subject)
  const stageKeys = sourceGoalCountStageKeys(source.stage)
  if (!subject || stageKeys.length !== 1) return null
  return `${subject}:${stageKeys[0]}`
}

function normalizedSourceGoalCountSubject(subject: string | undefined): string | null {
  const normalized = subject?.trim().toLowerCase()
  if (!normalized) return null
  if (normalized.includes('politik') || normalized.includes('gemeinschaftskunde')) return 'politik-wirtschaft'
  if (normalized.includes('wirtschaft')) return 'wirtschaft'
  return normalized
}

function sourceGoalCountStageKeys(stage: string | undefined): string[] {
  return (stage ?? '')
    .trim()
    .toLowerCase()
    .split(/[+/,;&]+/)
    .map((entry) => entry.trim())
    .filter(Boolean)
}

function sourceGoalCountBaselineParts(
  source: MappingPipelineSourceStatus,
  baselineByGroup: Map<string, number[]>,
): Array<{ stage: string, peerCounts: number[], baseline: number }> {
  const subject = normalizedSourceGoalCountSubject(source.subject)
  const stageKeys = sourceGoalCountStageKeys(source.stage)
  if (!subject || stageKeys.length === 0) return []

  return stageKeys
    .map((stage) => {
      const peerCounts = baselineByGroup.get(`${subject}:${stage}`) ?? []
      return {
        stage,
        peerCounts,
        baseline: peerCounts.length >= 1 ? median(peerCounts) : 0,
      }
    })
    .filter((part) => part.peerCounts.length >= 1)
}

function appendSourceGoalCountPeerChecks(sources: Map<string, MappingPipelineSourceStatus>): void {
  const sourceExtractionStatuses = Array.from(sources.values())
    .filter((source) => source.sourceKind === 'source-extraction' && source.sourceGoals > 0)
  const baselineByGroup = new Map<string, number[]>()

  sourceExtractionStatuses
    .filter((source) =>
      source.currentStep === ''
      && source.completedSteps === source.totalSteps
      && !isMultiDurationModelSource(source)
      && SOURCE_GOAL_COUNT_BASELINE_JURISDICTIONS.has(source.jurisdiction))
    .forEach((source) => {
      const key = sourceGoalCountGroupKey(source)
      if (!key) return
      const counts = baselineByGroup.get(key) ?? []
      counts.push(source.sourceGoals)
      baselineByGroup.set(key, counts)
    })

  sourceExtractionStatuses
    .filter((source) => !SOURCE_GOAL_COUNT_BASELINE_JURISDICTIONS.has(source.jurisdiction))
    .filter((source) => !isMultiDurationModelSource(source))
    .forEach((source) => {
      const stageKeys = sourceGoalCountStageKeys(source.stage)
      const baselineParts = sourceGoalCountBaselineParts(source, baselineByGroup)
      if (baselineParts.length !== stageKeys.length || baselineParts.length === 0) return

      const baseline = baselineParts.reduce((sum, part) => sum + part.baseline, 0)
      const lowerBound = baseline * (1 - SOURCE_GOAL_COUNT_DEVIATION_THRESHOLD)
      const upperBound = baseline * (1 + SOURCE_GOAL_COUNT_DEVIATION_THRESHOLD)
      const withinRange = source.sourceGoals >= lowerBound && source.sourceGoals <= upperBound
      const acceptedDeviation = !withinRange && source.sourceGoalCountPeerBaselineReview?.accepted === true
      const percent = baseline === 0 ? 0 : Math.round(((source.sourceGoals - baseline) / baseline) * 100)
      const reviewDetails = acceptedDeviation && source.sourceGoalCountPeerBaselineReview?.details
        ? ` Kritisch gepruefte Abweichung: ${source.sourceGoalCountPeerBaselineReview.details}`
        : ''
      const passed = withinRange || acceptedDeviation
      const baselineDetails = baselineParts
        .map((part) => `${part.stage.toUpperCase()} (${part.peerCounts.join('/')})`)
        .join(' + ')
      const details = `${source.sourceGoals} Source-Ziele; Vergleich HE/BW ${baselineDetails}; Median ${Math.round(baseline)}; zulässiger 30%-Median-Korridor ${Math.ceil(lowerBound)}-${Math.floor(upperBound)}; Abweichung vom Median ${percent}%.${reviewDetails}`
      const nextSteps = source.steps.map((step) => {
        if (step.id !== 'MAPPING-2') return step
        const checks = step.checks.filter((check) => check.id !== 'source-goal-count-peer-baseline')
          .filter((check) => check.id !== 'source-goal-granularity-peer-audit')
        checks.push({
          id: 'source-goal-count-peer-baseline',
          label: 'Source-Ziel-Anzahl ist gegen den geprüften HE/BW-Median plausibilisiert',
          passed,
          details,
        })
        if (!passed && source.sourceGoalGranularity) {
          const granularity = source.sourceGoalGranularity
          const examples = granularity.examples
            .map((example) => {
              const prefix = example.topicCode ? `${example.topicCode} ` : ''
              return `${prefix}${example.id} (${example.words} Woerter): ${example.text}`
            })
            .join(' | ')
          checks.push({
            id: 'source-goal-granularity-peer-audit',
            label: 'Source-Ziele sind ausreichend granular statt als Sammelziele modelliert',
            passed: granularity.longGoals === 0,
            details: `${granularity.longGoals}/${source.sourceGoals} Source-Ziele haben mehr als ${granularity.longGoalThreshold} Woerter; Durchschnitt ${Math.round(granularity.averageWords)} Woerter, P90 ${granularity.p90Words}, Maximum ${granularity.maxWords}. ${examples ? `Beispiele: ${examples}` : ''}`.trim(),
          })
        }
        return {
          ...step,
          status: passed ? step.status : 'incomplete',
          checks,
        }
      })
      source.steps = nextSteps
      source.completedSteps = nextSteps.filter((step) => step.status === 'complete').length
      source.currentStep = source.completedSteps === nextSteps.length
        ? ''
        : nextSteps.find((step) => step.status !== 'complete')?.id ?? source.currentStep
    })
}

interface MappingPipelineStatus {
  totalSources: number
  completeSources: number
  incompleteSources: number
  blockedSources: number
  maxCompletedSteps: number
  totalSteps: number
  currentStep: string
  sources: MappingPipelineSourceStatus[]
}

interface CurriculumStatus {
  landscapeId: string
  title: string
  subject?: string
  frameworkId?: string
  path: string
  maturity: MaturityLevel
  /** The courses without a Land of a subject cut into building blocks, each with its own level up to M9. */
  courses?: { course: WholeCourseKey; level: CourseLevel }[]
  /** The lowest level of these courses is the level of the subject. */
  level?: CourseLevel
  learningFlow?: LearningFlowQuality
  humanTrialBlockingFindings: number
  goals: number
  atomicGoals: number
  clusterGoals: number
  jurisdictionCoverage?: JurisdictionCoverage
  mappingPipeline?: MappingPipelineStatus
  scopes: ScopeStatus[]
  rules: RuleResult[]
}

/** M8 and M9 judge a whole course (docs/concept/curriculum-quality-and-human-trial.en.md, sections 1.5 and 1.6). */
type CourseLevel = MaturityLevel | 'M8' | 'M9'
interface SchoolCourseReport {
  courses: { landscapeId: string; wholeCourses: { course: WholeCourseKey; mapStands: boolean; learningHolds: boolean }[] }[]
}

interface StatusDocument {
  prerequisiteReductionProof?: DeepUnderstandingRolloutReport['prerequisiteReductionProof']
  historicalReviewReuseIssue?: string
  schemaVersion: 1
  rulesVersion: 'curriculum-quality-v6'
  generatedBy: string
  sources: {
    canonicalRoot: string
    sourceExtractionRoot: string
    semanticAtomicityRoot: string
    memoryCardReviewRoot: string
    goalVisualizationQaRoot: string
    deepUnderstandingReportGenerator: string
    compositionViewRoot: string
    acceptedWarningsPath: string
    sourceLandscapeRegistryPath: string
    sourceGoalMembershipRegistryPath: string
    sourceGoalClosureRegistryPath: string
    surrogateEvidencePath: string
  }
  summary: {
    curricula: number
    maturity: Record<MaturityLevel, number>
    ruleStatus: Record<RuleStatus, number>
  }
  ruleCatalog: QualityRuleDefinition[]
  curricula: CurriculumStatus[]
}

interface ReviewConfig {
  schemaVersion: 1
  reviewId: string
  ruleVersion: string
  landscapeId: string
  landscapePath: string
  reviewPath: string
  scope: {
    label: string
    rootGoalIds?: string[]
    leafGoalIds?: string[]
  }
}

interface ReviewRecord {
  schemaVersion: 1
  reviewId: string
  ruleVersion: string
  landscapeId: string
  goalId: string
  fingerprint: string
  status: SemanticReviewStatus
  semanticAtomic: boolean | null
  reviewedAt: string
  reviewer: string
  reason: string
}

interface MemoryCardReviewConfig {
  schemaVersion: 1
  reviewId: string
  ruleVersion: string
  landscapeId: string
  landscapePath: string
  reviewPath: string
  cardReviewPath?: string
  reportPath?: string
  visibilityScopeCoverageRequired?: boolean
  visibilityScopes?: MemoryVisibilityScope[]
  scope: {
    label: string
    rootGoalIds?: string[]
    leafGoalIds?: string[]
  }
}

interface MemoryVisibilityScope {
  label: string
  viewPath: string
}

interface MemoryCardReviewRecord {
  schemaVersion: 1
  reviewId: string
  ruleVersion: string
  landscapeId: string
  goalId: string
  fingerprint: string
  status: MemoryCardReviewStatus
  memoryUseful: boolean | null
  memoryGoalIds?: string[]
  deckIds?: string[]
  reviewedAt: string
  reviewer: string
  reason: string
}

interface MemoryCardReviewCardRecord {
  schemaVersion: 1
  reviewId: string
  ruleVersion: string
  landscapeId: string
  deckId: string
  cardId: string
  fingerprint: string
  status: MemoryCardReviewCardStatus
  necessary: boolean | null
  originGoalIds?: string[]
  reviewedAt: string
  reviewer: string
  reason: string
}

interface GoalVisualizationQaRecord {
  goalId: string
  landscapeId: string
  humanIssueIdentified: 'yes' | 'no'
}

interface GoalVisualizationQaLedger {
  schemaVersion: 1
  records: GoalVisualizationQaRecord[]
}

interface AcceptedWarningEntry {
  code: string
  landscapeId: string
  goalId?: string
  dimension?: string
  value?: string
  rationale?: string
}

interface SurrogateEvidenceEntry {
  landscapeId?: string
  goalId?: string
  jurisdiction?: string
  evidenceType?: 'requires-closure'
  requiredByGoalId?: string
  status?: 'accepted' | 'rejected' | 'stale'
  rationale?: string
}

interface GoalMappingEntry {
  legacyGoalId?: string
  canonicalGoalId?: string
  matchType?: string
  reviewDecisionId?: string
  courseLevelDecision?: string
  courseLevelRationale?: string
}

interface GoalMappingFile {
  sourceLandscapeId?: string
  targetLandscapeId?: string
  sourceExtractionPath?: string
  replacesEarlierMappings?: boolean
  mappings?: GoalMappingEntry[]
  decisions?: SourceMappingReviewDecision[]
}

interface SourceMappingReviewDecision {
  sourceGoalId?: string
  decision?: string
  canonicalGoalIds?: string[]
  courseLevelDecision?: string
  courseLevelRationale?: string
  rationale?: string
}

interface SourceExtractionGoal {
  id?: string
  title?: string
  description?: string
  topicCode?: string
  sourceSpan?: string
  sourceText?: string
  sourceRef?: string
  courseLevel?: string
  contains?: string[]
}

interface SourceExtractionSourceDocument {
  key?: string
  title?: string
  path?: string
  url?: string
  landingUrl?: string
  official?: boolean
}

interface SourceLandscapeRegistryEntry {
  landscapeId?: string
  title?: string
  jurisdiction?: string
  sourcePath?: string
  archiveSourcePath?: string
}

interface SourceExtractionDocument {
  sourceLandscapeId?: string
  extractionId?: string
  title?: string
  subject?: string
  jurisdiction?: string
  stage?: string
  durationModels?: unknown
  sourceDocument?: {
    key?: string
    title?: string
    path?: string
    url?: string
    landingUrl?: string
    official?: boolean
  } | string
  sourceDocuments?: SourceExtractionSourceDocument[]
  passages?: unknown[]
  sourceGoals?: SourceExtractionGoal[]
  qualityReview?: {
    sourceGoalCountPeerBaseline?: SourceGoalCountPeerBaselineReview
  }
  durationProjectionAudit?: unknown
  pipelineStatus?: {
    currentStep?: string
    steps?: unknown[]
  }
}

interface SourceGoalMembershipRegistry {
  landscapes?: Array<{
    landscapeId?: string
    goalIds?: string[]
  }>
}

interface SourceGoalClosureRegistry {
  landscapes?: Array<{
    landscapeId?: string
    goalAtomicClosures?: Record<string, string[]>
    closures?: Record<string, string[]>
    goalIds?: string[]
  }>
}

type CoverageReport = ApplicabilityCompilationResult['reports'][number]
type CoverageGoalReport = CoverageReport['goals'][number]

export interface RouteProfile {
  profileId: string
  landscapeId: string
  label: string
  motivationAnchorGoalIds: string[]
  terminalAutonomyClusterIds: string[]
  terminalAutonomyGoalIds?: string[]
  terminalAutonomyClusterIdsByDurationModel?: Partial<Record<DurationModel, string[]>>
  compositionViewStage?: 'SekI' | 'SekII' | 'CrossStage'
  compositionViewApplicabilityMode?: 'compiled-jurisdiction'
  compositionViewRoutePathMode?: 'visible-atomic'
  goalSelector: (goal: LearningGoal) => boolean
  clusterSelector: (goal: LearningGoal) => boolean
  /** Earlier subject knowledge available on a route without moving its own assessment to the later stage. */
  priorStageSupport?: (goal: LearningGoal) => boolean
  /** Goals taught in this stage of the course although their own tags file them elsewhere. */
  routeSupport?: (goal: LearningGoal) => boolean
  /** Broader inherited placement targets remain visible as scope-alignment debt. */
  inheritedStageTargetSelector?: (goal: LearningGoal) => boolean
  terminalCoursePaths?: ReadonlyMap<string, readonly string[]>
  /** Lower-stage closing tasks scheduled by the course without a Land. A Land view owes one once it places it. */
  courseTaskGoalIds?: ReadonlySet<string>
  /** Goals and closing tasks of the blocks that this course takes whole from another subject. The views of this course
   * decide who learns them, not the course tags and Länder of their own subject. */
  sharedGoalIds?: ReadonlySet<string>
}

const scriptDir = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(scriptDir, '../..')
const canonicalRoot = resolve(repoRoot, 'curricula/DE/Gymnasium/canonical')
const sourceExtractionRoot = resolve(repoRoot, 'curricula/DE/Gymnasium/input')
const semanticAtomicityRoot = resolve(repoRoot, 'curricula/DE/Gymnasium/quality/semantic-atomicity')
const memoryCardReviewRoot = resolve(repoRoot, defaultMemoryCardReviewConfigDir)
const deepUnderstandingRegistryPath = resolve(repoRoot, 'curricula/DE/Gymnasium/quality/deep-understanding-rollout/de-gymnasium-math-physics.config.json')
const goalVisualizationQaRoot = resolve(repoRoot, 'curricula/DE/Gymnasium/quality/goal-visualization-qa')
const compositionViewRoot = resolve(repoRoot, 'curricula/DE/Gymnasium/composition-views')
const acceptedWarningsPath = resolve(repoRoot, 'docs/qa-ci/applicability-accepted-warnings.json')
const sourceLandscapeRegistryPath = resolve(repoRoot, 'curricula/DE/Gymnasium/provenance/source-landscape-registry.json')
const sourceGoalMembershipRegistryPath = resolve(repoRoot, 'curricula/DE/Gymnasium/provenance/source-goal-membership-registry.json')
const sourceGoalClosureRegistryPath = resolve(repoRoot, 'curricula/DE/Gymnasium/provenance/source-goal-closure-registry.json')
const schoolCourseReportPath = 'docs/qa-ci/status/school-building-block-quality-status.json'
const surrogateEvidencePath = resolve(
  repoRoot,
  'curricula/DE/Gymnasium/provenance/canonical-goal-surrogate-evidence-registry.json',
)
const statusDir = resolve(repoRoot, 'docs/qa-ci/status')
const statusJsonPath = join(statusDir, 'curriculum-quality-status.json')
const statusMarkdownPath = join(statusDir, 'curriculum-quality-status.md')
const statusMarkdownDePath = join(statusDir, 'curriculum-quality-status.de.md')

const CANONICAL_GYM_MATH_LANDSCAPE_ID = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
const CANONICAL_GYM_MATH_SEK1_MOTIVATION_GOAL_ID = '65365dce-f33f-49d8-9516-42f75883aa86'
const CANONICAL_GYM_MATH_SEK1_EXAM_FOLDER_IDS = [
  '81c8da58-9258-488e-9ab8-48500ab31652',
  '7a2a5706-aff4-4fd0-b092-1779d6ecbc1f',
  '811d6d09-130e-47b2-aba8-a5c401fe3251',
  '5fb3ee61-059c-47f4-8c6f-7285d7982a41',
  'f6c9c2b8-3dbd-4839-972f-c60f33c44b63',
  'cb20dd6b-c4ff-4a1b-9636-3b3d6ea86aa8',
]
const CANONICAL_GYM_MATH_SEK1_DIRECT_EVIDENCE_CLUSTER_ID = 'a58ab751-8d16-54dc-839d-efafbf3030c6'
const CANONICAL_GYM_MATH_SEK2_DIRECT_EVIDENCE_CLUSTER_ID = 'd7290a35-dc08-588b-86d5-0cc725355b64'
const CANONICAL_GYM_MATH_SEK2_MOTIVATION_GOAL_ID = '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'
const CANONICAL_GYM_MATH_SEK2_PRACTICE_CLUSTER_IDS = [
  '28b45b93-11e1-5a96-97a1-4cfee171802b',
  'c25158fc-4860-59b2-8ef0-dca355f3a8b1',
  '14b19ee4-364e-50bd-b6a3-499471356ef3',
  '967d1863-1b9b-4798-8a35-ae4e9760e322',
  'f24096c6-6ca0-5c15-a2f5-7bdaec789a8d',
  '57f07e66-800c-5f7e-99ab-11dd6e520eb1',
  'd2560dc7-f29a-5e51-ba8c-ec2ca0fb8cc1',
  '6b0d2a97-cf9c-4778-9c68-16bb82b7afde',
]
// Pin the complete archived editions: the mixed Q4.3 exam, the two Q3 statistics exams and every closing task of the course
// that a later edition replaced. The register of these tasks carries the digests of its own.
const ARCHIVED_MATH_EXAM_SHA256: ReadonlyMap<string, string> = new Map([
  ['a8525adc-fad3-53f5-953f-213bd37b09e8', '3446fc891a82e6a5e0d0d47c00d29bf234947a30528ccd99949b4e3df0d0cf8f'],
  ['99e45593-8509-5f51-832e-39ed2a9c10d9', '5d0a32bcc5ebb047cf63a4cf5781e4ce7c6eeae9efaf1f323e7de4057390bca7'],
  ['c83dc2d1-f44f-5fae-86ce-280c68c3c55e', 'b69e4d15a19869556a3ac19a91d59b859943960a5fbc66f747caf1ef2f4b986b'],
  ['4d6094ba-128d-52c8-933a-198557bd9652', '67d93e55ca522cbc7b53928cf7b0d116a115533cc7af98c066fa17ae11c86176'],
  ['da541e89-01bf-5d65-895d-c1bb86793e1f', 'c607707085ee59ceceed8de4cba5c25af4accba6b490d85790d36721c7962b36'],
  ...mathCourseTasks.flatMap(task => task.archivedSha256 ? [[task.goalId, task.archivedSha256] as const] : []),
])
const CANONICAL_GYM_PHYSICS_LANDSCAPE_ID = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
const CANONICAL_GYM_PHYSICS_MOTIVATION_GOAL_ID = '5c44b9ba-9b05-4774-95d5-073230d3fc4f'
const CANONICAL_GYM_PHYSICS_SEK1_PRACTICE_CLUSTER_ID = '21ab0854-4d67-5233-9495-ae208e152a3c'
const CANONICAL_GYM_PHYSICS_SHARED_PRACTICE_CLUSTER_ID = '4ad7303d-22ad-56e6-aee0-f05b2ca42a07'
// Eligibility as an assessment endpoint does not assign a stage: each actual
// composition view must still expose the task in the checked stage.
const CANONICAL_GYM_PHYSICS_CURRENT_PRACTICE_CLUSTER_IDS = [
  '5630f93b-82ce-5d76-a781-31accc6854e9',
  '7bdd1853-164e-54ca-8255-497ea8edd1f1',
  'cc308bcc-435b-527d-b898-efafdf47c48a',
  '2a5dfdf6-73e7-5336-a37f-cbf2dabec55e',
]
const CANONICAL_GYM_PHYSICS_SEK2_PRACTICE_CLUSTER_IDS = [
  '424b07df-bf66-5d7f-99f5-f28b32ad1f22',
  '549a427d-f10a-5537-990e-6fdd7466848b',
  '9dd7c596-a751-523c-acba-916f73e900a5',
  'b47a2a23-b56d-5433-9036-075d6bb7c782',
  '85bbad98-2f48-5d64-85c4-ab6cf67f24c2',
  CANONICAL_GYM_PHYSICS_SHARED_PRACTICE_CLUSTER_ID,
  '8e5c7195-eb30-55c1-a19a-630742620ba0',
  ...CANONICAL_GYM_PHYSICS_CURRENT_PRACTICE_CLUSTER_IDS,
]
const CANONICAL_GYM_CHEMISTRY_LANDSCAPE_ID = 'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0'
const CANONICAL_GYM_CHEMISTRY_MOTIVATION_GOAL_ID = 'a9c22adc-b543-5b0c-a2d8-3189facdff08'
const CANONICAL_GYM_CHEMISTRY_SEK2_PRACTICE_CLUSTER_IDS = [
  '9abac0f3-308d-536d-8454-56ed4fd98312',
  '4beeb141-2a59-5093-b599-e513403221b0',
  'e0f19114-9609-500d-8194-da7ee9bff72e',
  '8ee41a31-2b8e-5dd5-9496-86aab61cdf27',
  'b5f0201a-bc5b-5159-a36c-0925f198c32f',
  '5964272f-e835-5a24-b2b1-c162be6b75cb',
]
const CANONICAL_GYM_BIOLOGY_LANDSCAPE_ID = '08a43a1b-d97e-522c-9dfa-c950a493364e'
const CANONICAL_GYM_BIOLOGY_MOTIVATION_GOAL_ID = '2d451684-6e53-565e-a987-f362da919d2c'
const CANONICAL_GYM_BIOLOGY_SEK2_PRACTICE_CLUSTER_IDS = [
  '625aa68d-71cd-597f-b4c1-e1066eed2830',
  '0136a8bd-f945-5e7d-b8de-db156581869f',
  '28788f27-f079-5d78-936f-b7684760ff31',
  'dc4edb9a-8c9f-5700-84e5-b5f52b7e0d36',
  '950cbe9f-8e63-5bbb-a1ce-74c8ada43247',
]
const CANONICAL_GYM_ECONOMICS_LANDSCAPE_ID = '605bdaf6-32d5-56fd-8d92-5a80c2fd2901'
const CANONICAL_GYM_ECONOMICS_MOTIVATION_GOAL_ID = '6bf2d1cc-e745-50dd-a617-71c06a6c6945'
const CANONICAL_GYM_ECONOMICS_PRACTICE_CLUSTER_IDS = [
  '14c05eec-87af-5fd6-832a-4f5d9d280e66',
  '1f0ed7e7-5f8b-512a-8d94-4bf05a065bbc',
  'a1c0e891-cb5b-56ef-9aa7-ac782e2099c3',
  '0fb8833c-4017-5052-819a-ecb5f6ebb36f',
  '5113c64b-405d-5f4b-bae9-70fe530b5e69',
  'f8922e23-f00e-53f7-be2f-1016e2b0ddf2',
  '5982abda-0b0e-51a5-930f-1f58bd757f30',
  '5317d078-413b-58bb-9262-d57387d51655',
  'cb53b170-d531-5267-9571-ec57004b0fb3',
  'f761852b-a0df-5ea6-a033-67bf3fb94ec1',
  'bc977eaf-b2f0-5cb2-af48-2dff948830af',
  'a5689d99-1ff6-57d1-b83e-b64c2dad480d',
  'd2b41a54-0d32-5cee-948f-77954b0c6e79',
  '86b0ed9d-3809-5402-92ad-89c2f9cbbe76',
]
const CANONICAL_GYM_POLITICS_ECONOMICS_LANDSCAPE_ID = '51b60137-46e8-5498-973e-ea38bb32f327'
const CANONICAL_GYM_POLITICS_ECONOMICS_MOTIVATION_GOAL_ID = 'b76a024a-55a6-5c77-85cd-b37ef10e5197'
// The two clusters of the Abitur papers. The older exercises rest since the course has closing tasks of its own.
const CANONICAL_GYM_POLITICS_ECONOMICS_PRACTICE_CLUSTER_IDS = [
  'cadc3bb3-e98d-5cda-893b-8b61811ba166',
  '858335d7-3336-5958-adf0-24c772091cf0',
]
const CANONICAL_GYM_INFORMATICS_LANDSCAPE_ID = '7d51b38c-a149-5407-bddc-d2ce7878b020'
const CANONICAL_GYM_INFORMATICS_MOTIVATION_GOAL_ID = 'd848ceb9-cd73-5a13-9407-f3364764c223'
const CANONICAL_GYM_INFORMATICS_PRACTICE_CLUSTER_IDS = [
  'f05a9276-f27c-5d74-af65-588f12ab4de3',
  '91c5be09-cc6b-5f57-bfe1-9f0038faf26a',
  '6982b63a-c6c8-5a6f-b5cb-51568301ac1c',
  '010651ba-ddd0-510b-8ed1-e3610031f6e1',
  '70ef7a45-540a-5d8c-b970-19b9f740c40a',
  '4d22b75a-c395-5785-9131-68a8a5e203c1',
]
const CANONICAL_GYM_HISTORY_LANDSCAPE_ID = '92406d94-e3c1-58ec-b7c6-12122278d25a'
const CANONICAL_GYM_HISTORY_MOTIVATION_GOAL_ID = '178c5d72-5a0c-514e-abed-0dc65c8d1aa2'
const CANONICAL_GYM_HISTORY_PRACTICE_CLUSTER_IDS = [
  '036c1ed0-c535-5fe2-9ffc-739938359583',
]
const CANONICAL_GYM_GERMAN_LANDSCAPE_ID = '67bd301b-e11a-582d-94ba-4f4b1a4cefff'
const CANONICAL_GYM_GERMAN_MOTIVATION_GOAL_ID = 'eff86a92-e048-5494-b561-6ecdda1fbf67'
const CANONICAL_GYM_GERMAN_PRACTICE_CLUSTER_IDS = [
  '9d602daf-f4ce-513f-a425-b67240b5c309',
]
const CANONICAL_GYM_LATIN_LANDSCAPE_ID = '668cf206-941e-51f8-8704-3e8938631235'
const CANONICAL_GYM_LATIN_MOTIVATION_GOAL_ID = '551f2d6c-a030-57cc-9dbd-af30b2c3972a'
const CANONICAL_GYM_LATIN_PRACTICE_CLUSTER_IDS = [
  'bfd9bf1e-5751-5f40-f29a-edfab8cea4bf',
  'e82cc731-ebf4-588f-9fea-f0d31f7ad0e7',
  'f87f482c-8046-57cd-894f-5141ed7cb385',
  'c561c31d-a58d-5b77-84fd-6e0a3e478d73',
  '23f878bb-2080-5b98-8ade-e6e24679ece0',
  'd603f0a7-4c3a-55db-895e-4b19e9e7db8d',
]

const ruleCatalog: QualityRuleDefinition[] = [
  {
    id: 'CQR-000',
    label: 'Source inventory ingestion',
    category: 'applicability',
    maturityTarget: 'M1',
    description: 'Original source inventories are readable, linked to official HTTP(S) source URLs, and their extracted goals are registered in the source membership/closure ledger.',
  },
  {
    id: 'CQR-001',
    label: 'Current graph integrity and atomic prerequisite normal form',
    category: 'graph',
    maturityTarget: 'M0',
    description: 'Every declared current canonical root passes the shared qualified-reference and effective-DAG auditor, structural atomic requires normal form, explicit type consistency and deterministic transitive minimality, including relevant foreign inheritance.',
  },
  {
    id: 'CQR-002',
    label: 'Explicit type consistency',
    category: 'graph',
    maturityTarget: 'M0',
    description: 'Stored type metadata agrees with structural atomic/cluster classification.',
  },
  {
    id: 'CQR-003',
    label: 'Bundesland atomic coverage',
    category: 'applicability',
    maturityTarget: 'M2',
    description: 'Bundesland composition-view source-coverage atoms are source-backed and registered source original goals are fully covered by view atoms.',
  },
  {
    id: 'CQR-004',
    label: 'Course-level mapping consistency',
    category: 'applicability',
    maturityTarget: 'M2',
    description: 'Upper-secondary GK/LK source-goal levels map only to canonical goals with compatible GK/LK tags; unspecified upper-secondary source goals default to GK/LK unless an LK-only decision is explicitly reviewed.',
  },
  {
    id: 'CQR-005',
    label: 'Source-goal count plausibility',
    category: 'applicability',
    maturityTarget: 'M2',
    description: 'Source-extraction goal counts are plausible against the reviewed HE/BW peer baseline or explicitly reviewed when they deviate strongly.',
  },
  {
    id: 'CQR-101',
    label: 'Effective full route coverage',
    category: 'route',
    maturityTarget: 'M3',
    description: 'Configured route scopes connect motivation anchors to terminal autonomy goals through effective requires.',
  },
  {
    id: 'CQR-102',
    label: 'Atomic direct route coverage',
    category: 'route',
    maturityTarget: 'M3',
    description: 'Configured route scopes connect motivation anchors to terminal autonomy goals through direct atomic requires.',
  },
  {
    id: 'CQR-103',
    label: 'No scoped cluster requires',
    category: 'route',
    maturityTarget: 'M3',
    description: 'Configured route scopes no longer depend on cluster-level requires for ordinary didactic sequencing.',
  },
  {
    id: 'CQR-104',
    label: 'Route endpoint composition visibility',
    category: 'route',
    maturityTarget: 'M4',
    description: 'Configured route scopes expose motivation anchors and terminal autonomy goals in relevant learner-facing composition views.',
  },
  {
    id: 'CQR-201',
    label: 'Terminal autonomy exam data presence',
    category: 'assessment',
    maturityTarget: 'M4',
    description: 'Terminal autonomy goals in configured scopes carry examData.',
  },
  {
    id: 'CQR-202',
    label: 'Concrete exam task readiness',
    category: 'assessment',
    maturityTarget: 'M4',
    description: 'Terminal autonomy examData is concrete enough for hard exam mode and is not placeholder prose.',
  },
  {
    id: 'CQR-203',
    label: 'Exam release and coverage metadata',
    category: 'assessment',
    maturityTarget: 'M5',
    description: 'Terminal autonomy examData has release status, covered goals, covered strands, and demand-level metadata. A complete paper that requires only the opening of its stage names strands and demand levels.',
  },
  {
    id: 'CQR-301',
    label: 'Semantic atomicity review freshness',
    category: 'review',
    maturityTarget: 'M5',
    description: 'Configured semantic-atomicity ledgers are complete, current, and free of unresolved review queue entries.',
  },
  {
    id: 'CQR-302',
    label: 'Memory-card decision trace',
    category: 'review',
    maturityTarget: 'M6',
    description: 'Configured memory-card ledgers explicitly decide for ordinary atomic goals whether memorization is justified; every kept primary card traces to such a decision, every existing memory deck remains traced, and configured composition views expose referenced memory nodes where memory-required goals are visible.',
  },
  {
    id: 'CQR-303',
    label: 'Deep curriculum QA completion',
    category: 'review',
    maturityTarget: 'M7',
    description: 'The central five-gate report proves a nonempty current curricularAtomic scope, complete D/P/A/M/V intersection, successful required validation checks, and no blocking findings. Technical visualization deferrals remain incomplete; AI evidence never becomes human approval.',
  },
  {
    id: 'CQR-401',
    label: 'Composition view availability',
    category: 'view',
    maturityTarget: 'M5',
    description: 'The curriculum has at least one reviewed learner-facing composition view.',
  },
  {
    id: 'CQR-501',
    label: 'Applicability warning debt',
    category: 'applicability',
    maturityTarget: 'M5',
    description: 'Active applicability warnings are resolved and accepted warning records still match current findings.',
  },
]

/** Registry metadata and established lanes; use createRouteProfiles for evaluation. */
export const routeProfileDefinitions: RouteProfile[] = [
  {
    profileId: 'canonical-math-sek1',
    landscapeId: CANONICAL_GYM_MATH_LANDSCAPE_ID,
    label: 'Sekundarstufe I',
    motivationAnchorGoalIds: [CANONICAL_GYM_MATH_SEK1_MOTIVATION_GOAL_ID],
    terminalAutonomyClusterIds: [...CANONICAL_GYM_MATH_SEK1_EXAM_FOLDER_IDS, CANONICAL_GYM_MATH_SEK1_DIRECT_EVIDENCE_CLUSTER_ID],
    // Keep the planar-vector assessments independent of the mandatory year folders.
    // A view requires an endpoint only when it selects its assessed goal and preparation.
    terminalAutonomyGoalIds: [
      'f9e8fbc1-7a1a-5492-a74e-8147ebfa1cf8',
      '9f165f6e-e31b-5f72-a810-a8259983d200',
      'eb357fda-5119-5d6a-8e4f-572d8eb07903',
    ],
    terminalAutonomyClusterIdsByDurationModel: {
      G8: [...CANONICAL_GYM_MATH_SEK1_EXAM_FOLDER_IDS.slice(0, 5), CANONICAL_GYM_MATH_SEK1_DIRECT_EVIDENCE_CLUSTER_ID],
      G9: [...CANONICAL_GYM_MATH_SEK1_EXAM_FOLDER_IDS, CANONICAL_GYM_MATH_SEK1_DIRECT_EVIDENCE_CLUSTER_ID],
    },
    compositionViewStage: 'SekI',
    goalSelector: (goal) => isAtomicGoal(goal)
      && isCanonicalGymMathSek1Goal(goal)
      && !isMemoryGoal(goal)
      && !isPracticeOrAssessmentGoal(goal),
    clusterSelector: isCanonicalGymMathSek1Goal,
  },
  {
    profileId: 'canonical-math-sek2',
    landscapeId: CANONICAL_GYM_MATH_LANDSCAPE_ID,
    label: 'Sekundarstufe II',
    // The upper opening remains a selected goal. A chain begun in Sek I keeps its own subject anchor.
    motivationAnchorGoalIds: [CANONICAL_GYM_MATH_SEK2_MOTIVATION_GOAL_ID, CANONICAL_GYM_MATH_SEK1_MOTIVATION_GOAL_ID],
    priorStageSupport: isCanonicalGymMathSek1Goal,
    terminalAutonomyClusterIds: [...CANONICAL_GYM_MATH_SEK2_PRACTICE_CLUSTER_IDS, CANONICAL_GYM_MATH_SEK2_DIRECT_EVIDENCE_CLUSTER_ID],
    // These exams stand beside their respective goals in the subject catalog.
    terminalAutonomyGoalIds: [
      '65cfab82-2269-4a28-880b-5d702e8cfe7a',
      '0908a10d-9b8c-4c09-8e8f-04e236bd2af8',
      'd4c44697-d842-4346-be8f-38c3b9a305a4',
      // Path A keeps these assessments in their units. The start-volume task belongs to the Q1 practice cluster.
      '44bfe7b6-53a1-5664-93ab-92fead52648e',
      '27c5c260-152c-5252-be39-0a7bbef9c76b',
      '7d059b8f-601f-5f7b-b926-0a95025cdc86',
      '061a2dea-7521-5a3e-b218-765ba906e050',
      'a025cf8a-e853-5ccf-9924-55b27698feed',
      'eba9f2b4-bd4e-5646-b4b5-f9b22d14b079',
      '8c523d15-865e-5dcf-bf30-4bab96faab30',
      'c6ed91ff-81e9-5945-a40f-2febf34be21d',
      '9c63daa7-f20b-5434-8a48-6b3caa06719c',
      // The harmonic series has its own LK task outside the historical practice folders.
      '2f4b2db0-c4e6-5229-bc51-6b6f189b21e3',
      // Path B closes each block on winnings and success counts with its own assessment.
      'a1bafddc-2969-5211-8e2a-58f497b47f14',
      'bb6ff941-f449-560d-a15e-a5e11d0d67ee',
      '0bec15f2-3120-57c7-bc57-b92127998c35',
      '6d1f4293-2973-5b1c-94bd-f3f61af2470d',
      'eabc6f4d-f079-54f8-a278-0abda01247f8',
      ...mathCourseTasks.filter(task => !task.replacedBy).map(task => task.goalId),
    ],
    // A unit opening is confirmed in its unit. It carries no subject prerequisite or exam.
    // Keep the stage anchor and the complete route check for subject goals and assessments.
    goalSelector: (goal) => isAtomicGoal(goal) && isCanonicalGymMathSek2Goal(goal) && !isMemoryGoal(goal)
      // Only exact editions retained for historical results leave the active scope.
      && !isArchivedMathExam(goal)
      && !(goal.semanticKind === 'orientation' && goal.id !== CANONICAL_GYM_MATH_SEK2_MOTIVATION_GOAL_ID
        && !goal.requires.length && !goal.examData),
    clusterSelector: isCanonicalGymMathSek2Goal,
  },
  {
    profileId: 'canonical-physics-sek1',
    landscapeId: CANONICAL_GYM_PHYSICS_LANDSCAPE_ID,
    label: 'Sekundarstufe I',
    motivationAnchorGoalIds: [CANONICAL_GYM_PHYSICS_MOTIVATION_GOAL_ID, '65365dce-f33f-49d8-9516-42f75883aa86'],
    terminalAutonomyClusterIds: [
      CANONICAL_GYM_PHYSICS_SEK1_PRACTICE_CLUSTER_ID,
      CANONICAL_GYM_PHYSICS_SHARED_PRACTICE_CLUSTER_ID,
      '8e5c7195-eb30-55c1-a19a-630742620ba0',
      ...CANONICAL_GYM_PHYSICS_CURRENT_PRACTICE_CLUSTER_IDS,
    ],
    // Existing released tasks may live in subject units or an upper-stage
    // collection. Eligibility is independent of that compatibility placement;
    // every projection still checks its actual source scope and whole demand.
    terminalAutonomyGoalIds: [
      // Own lower-stage closing tasks: current reviewed offering remains source-scope bounded.
      // The cart experiment closes the measurement itself, including where mechanics continues only in Sek II.
      'cd182a3c-be23-5f5a-87f6-0898ea16cb74',
      // Measured mean acceleration and the motion law are separate achievements.
      '3c5bfda6-7bce-5857-ba47-51e2f367a034',
      '627f0953-1c61-5215-922e-158b39b78428',
      // Paired voltage and current readings close the resistance unit.
      'af4ed192-0202-509a-8e01-8c23844aa54c',
      'd8fc6295-d0db-59e5-bd90-080bbc508c3a',
      'b50e9903-58b3-520d-96bf-d5bc1fe51ebf',
      '2569d84a-5bf1-542b-bc43-6ade1df971c4',
      'd513289a-80a3-5e48-95d3-5791736cddba',
      '4af06e7e-c566-566d-bc99-53ada98fbf0e',
      'a8dc0290-9f80-5763-8943-e16b8d2aa860',
      'b34f3e03-bbe7-5ede-941c-3f26c9b07bb8',
      'b3b365f4-4988-57d5-97cd-5d8446483ef7',
      '3efcce48-2a2d-5d81-958c-aa216eccaea3',
      '3b7b2b62-e39c-5936-b0d8-5406206e57b6',
      '57a03b38-5ec5-5e4f-b71a-4024bab1584c',
      '797f5e93-b5fd-5ee3-9fb2-fcc9e1d12a00',
      '7cfaf48e-e420-5c09-8ec2-932f0dba4d08',
      '884bd99b-2373-5174-af7c-c6813b91bd93',
      'bff1d8b0-fe2e-52e6-a467-dd0b6a1a4a04',
      'e6a89922-75ce-53dd-9e7b-3a683398431c',
      'f41e4e30-794e-5ce4-ba5e-cc72712cd691',
      'f602680f-ea75-5bed-ae87-72f6be34a99b',
      // Charge conservation and friction are regular targets in the common lower stage.
      '9fe94c34-8100-5f4c-b646-69c1983f8adc',
    ],
    compositionViewStage: 'SekI',
    compositionViewApplicabilityMode: 'compiled-jurisdiction',
    compositionViewRoutePathMode: 'visible-atomic',
    goalSelector: (goal) => isAtomicGoal(goal)
      && isCanonicalGymPhysicsSek1Goal(goal)
      && !isMemoryGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && !isMotivationOrOrientationGoal(goal),
    clusterSelector: isCanonicalGymPhysicsSek1Goal,
  },
  {
    profileId: 'canonical-physics-sek2',
    landscapeId: CANONICAL_GYM_PHYSICS_LANDSCAPE_ID,
    label: 'Sekundarstufe II',
    // The introductory acceleration experiment starts with the measured ratio.
    motivationAnchorGoalIds: [CANONICAL_GYM_PHYSICS_MOTIVATION_GOAL_ID, CANONICAL_GYM_MATH_SEK1_MOTIVATION_GOAL_ID],
    terminalAutonomyClusterIds: CANONICAL_GYM_PHYSICS_SEK2_PRACTICE_CLUSTER_IDS,
    // Each S1.06 extension ends in its own assessment. Neither the lesson nor the deck is an endpoint.
    terminalAutonomyGoalIds: [
      '13f07a51-71a4-5d5e-aa41-f50efa800590',
      '7837d03e-8ab8-5b59-bb0b-db4eb3f83e91',
      // A single S1.06 closing task where all four motion skills are regular targets.
      'eb19a416-1df6-5016-b7ef-1f0b99d42c46',
      // The measured discharge and its differential equation have separate assessments.
      'bba51b09-e00f-5ee2-ad45-64b88327d54e',
      '940f7db8-a810-5aca-9a11-a612c8ba00b7',
      // In courses that teach the laws here, the handover closes the modelling step.
      '627f0953-1c61-5215-922e-158b39b78428',
      // The experiment is in E1. Colour matching, visual resolution, sound,
      // transformers and spectra have their own released extension tasks.
      '7c2a3450-9b82-54e6-b302-358a964b34ec',
      '37eba8c7-c4be-5e27-86a1-9699af99387a',
      'a0f83a92-bf9e-5325-a914-4b5f09ac67e7',
      '3efcce48-2a2d-5d81-958c-aa216eccaea3',
      'f602680f-ea75-5bed-ae87-72f6be34a99b',
      'c2a6ce42-ba20-55c4-b958-c9edb4b98c4c',
    ],
    goalSelector: (goal) => isAtomicGoal(goal)
      && isCanonicalGymPhysicsSek2Goal(goal)
      && !isMemoryGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && !isMotivationOrOrientationGoal(goal),
    clusterSelector: isCanonicalGymPhysicsSek2Goal,
  },
  {
    profileId: 'canonical-chemistry-sek2',
    landscapeId: CANONICAL_GYM_CHEMISTRY_LANDSCAPE_ID,
    label: 'Sekundarstufe II',
    motivationAnchorGoalIds: [CANONICAL_GYM_CHEMISTRY_MOTIVATION_GOAL_ID],
    terminalAutonomyClusterIds: CANONICAL_GYM_CHEMISTRY_SEK2_PRACTICE_CLUSTER_IDS,
    // Topics that only some Länder name end in the closing task of their block, which stands beside its
    // goals in the subject catalog and not in the collection of Abitur tasks.
    terminalAutonomyGoalIds: [
      '0a4005c5-e33d-597e-8657-395931ce33ab',
      'b9a86e4c-46c6-5c97-9541-17c3d9ea3548',
      '587122b2-9918-51a4-a21c-e8a911ac83f1',
      '404ac698-bd44-5231-b126-6ac6c6f92bc6',
      'fe18fe15-d5ab-55df-aa6d-0fbd07734ea7',
      'ddf1d43e-dbfe-5382-a32a-5261240016c4',
      // Working with a computer model and the value of chemical knowledge, two requirements of the KMK standards.
      '2bdbe375-ca55-5a03-a75f-1c7656c5e5c6',
      '6c70d7d8-9e9f-58e6-9b80-64415e54ee93',
    ],
    goalSelector: (goal) => isAtomicGoal(goal)
      && isCanonicalGymChemistrySek2Goal(goal)
      && !isMemoryGoal(goal)
      && !isPracticeOrAssessmentGoal(goal),
    clusterSelector: isCanonicalGymChemistrySek2Goal,
  },
  {
    profileId: 'canonical-biology-sek2',
    landscapeId: CANONICAL_GYM_BIOLOGY_LANDSCAPE_ID,
    label: 'Sekundarstufe II',
    motivationAnchorGoalIds: [CANONICAL_GYM_BIOLOGY_MOTIVATION_GOAL_ID],
    terminalAutonomyClusterIds: CANONICAL_GYM_BIOLOGY_SEK2_PRACTICE_CLUSTER_IDS,
    // Every goal ends in the closing task of its block. The course names these tasks (createRouteProfiles).
    goalSelector: (goal) => isAtomicGoal(goal)
      && isCanonicalGymBiologySek2Goal(goal)
      && !isMemoryGoal(goal)
      && !isPracticeOrAssessmentGoal(goal),
    clusterSelector: isCanonicalGymBiologySek2Goal,
  },
  {
    profileId: 'canonical-economics-crossstage',
    landscapeId: CANONICAL_GYM_ECONOMICS_LANDSCAPE_ID,
    label: 'Sekundarstufe I/II',
    motivationAnchorGoalIds: [CANONICAL_GYM_ECONOMICS_MOTIVATION_GOAL_ID],
    terminalAutonomyClusterIds: CANONICAL_GYM_ECONOMICS_PRACTICE_CLUSTER_IDS,
    compositionViewStage: 'CrossStage',
    compositionViewApplicabilityMode: 'compiled-jurisdiction',
    compositionViewRoutePathMode: 'visible-atomic',
    goalSelector: (goal) => isAtomicGoal(goal)
      && isCanonicalGymEconomicsGoal(goal)
      && !isMemoryGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && !goal.tags?.includes('Motivation')
      && !goal.tags?.includes('Orientation'),
    clusterSelector: (goal) => isCanonicalGymEconomicsGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && goal.dimensionTags?.phase !== 'Abitur'
      && (goal as { phase?: string }).phase !== 'Abitur'
      && !goal.tags?.includes('Abitur'),
  },
  {
    profileId: 'canonical-politics-economics-crossstage',
    landscapeId: CANONICAL_GYM_POLITICS_ECONOMICS_LANDSCAPE_ID,
    label: 'Sekundarstufe I/II',
    // The blocks it takes from Economics start from the opening of that subject.
    motivationAnchorGoalIds: [CANONICAL_GYM_POLITICS_ECONOMICS_MOTIVATION_GOAL_ID, CANONICAL_GYM_ECONOMICS_MOTIVATION_GOAL_ID],
    terminalAutonomyClusterIds: CANONICAL_GYM_POLITICS_ECONOMICS_PRACTICE_CLUSTER_IDS,
    compositionViewStage: 'CrossStage',
    compositionViewApplicabilityMode: 'compiled-jurisdiction',
    compositionViewRoutePathMode: 'visible-atomic',
    goalSelector: (goal) => isAtomicGoal(goal)
      && isCanonicalGymPoliticsEconomicsGoal(goal)
      && !isMemoryGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && !goal.tags?.includes('Motivation')
      && !goal.tags?.includes('Orientation'),
    clusterSelector: (goal) => isCanonicalGymPoliticsEconomicsGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && goal.dimensionTags?.phase !== 'Abitur'
      && (goal as { phase?: string }).phase !== 'Abitur'
      && !goal.tags?.includes('Abitur'),
  },
  {
    profileId: 'canonical-informatics-crossstage',
    landscapeId: CANONICAL_GYM_INFORMATICS_LANDSCAPE_ID,
    label: 'Sekundarstufe I/II',
    motivationAnchorGoalIds: [CANONICAL_GYM_INFORMATICS_MOTIVATION_GOAL_ID],
    terminalAutonomyClusterIds: CANONICAL_GYM_INFORMATICS_PRACTICE_CLUSTER_IDS,
    compositionViewStage: 'CrossStage',
    goalSelector: (goal) => isAtomicGoal(goal)
      && isCanonicalGymInformaticsGoal(goal)
      && !isMemoryGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && !goal.tags?.includes('Motivation')
      && !goal.tags?.includes('Orientation')
      && goal.dimensionTags?.phase !== 'Abitur'
      && (goal as { phase?: string }).phase !== 'Abitur',
    clusterSelector: (goal) => isCanonicalGymInformaticsGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && goal.dimensionTags?.phase !== 'Abitur'
      && (goal as { phase?: string }).phase !== 'Abitur'
      && !goal.tags?.includes('Abitur'),
  },
  {
    profileId: 'canonical-history-crossstage',
    landscapeId: CANONICAL_GYM_HISTORY_LANDSCAPE_ID,
    label: 'Sekundarstufe I/II',
    motivationAnchorGoalIds: [CANONICAL_GYM_HISTORY_MOTIVATION_GOAL_ID],
    terminalAutonomyClusterIds: CANONICAL_GYM_HISTORY_PRACTICE_CLUSTER_IDS,
    compositionViewStage: 'CrossStage',
    goalSelector: (goal) => isAtomicGoal(goal)
      && isCanonicalGymHistoryGoal(goal)
      && !isMemoryGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && !goal.tags?.includes('Motivation')
      && !goal.tags?.includes('Orientation')
      && goal.dimensionTags?.phase !== 'Abitur'
      && (goal as { phase?: string }).phase !== 'Abitur',
    clusterSelector: (goal) => isCanonicalGymHistoryGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && goal.dimensionTags?.phase !== 'Abitur'
      && (goal as { phase?: string }).phase !== 'Abitur'
      && !goal.tags?.includes('Abitur'),
  },
  {
    profileId: 'canonical-german-crossstage',
    landscapeId: CANONICAL_GYM_GERMAN_LANDSCAPE_ID,
    label: 'Sekundarstufe I/II',
    motivationAnchorGoalIds: [CANONICAL_GYM_GERMAN_MOTIVATION_GOAL_ID],
    terminalAutonomyClusterIds: CANONICAL_GYM_GERMAN_PRACTICE_CLUSTER_IDS,
    compositionViewStage: 'CrossStage',
    goalSelector: (goal) => isAtomicGoal(goal)
      && isCanonicalGymGermanGoal(goal)
      && !isMemoryGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && !goal.tags?.includes('Motivation')
      && !goal.tags?.includes('Orientation')
      && goal.dimensionTags?.phase !== 'Abitur'
      && (goal as { phase?: string }).phase !== 'Abitur',
    clusterSelector: (goal) => isCanonicalGymGermanGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && goal.dimensionTags?.phase !== 'Abitur'
      && (goal as { phase?: string }).phase !== 'Abitur'
      && !goal.tags?.includes('Abitur'),
  },
  {
    profileId: 'canonical-latin-crossstage',
    landscapeId: CANONICAL_GYM_LATIN_LANDSCAPE_ID,
    label: 'Sekundarstufe I/II',
    motivationAnchorGoalIds: [CANONICAL_GYM_LATIN_MOTIVATION_GOAL_ID],
    terminalAutonomyClusterIds: CANONICAL_GYM_LATIN_PRACTICE_CLUSTER_IDS,
    compositionViewStage: 'CrossStage',
    goalSelector: (goal) => isAtomicGoal(goal)
      && isCanonicalGymLatinGoal(goal)
      && !isMemoryGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && !(goal as { examData?: unknown }).examData
      && !goal.tags?.includes('Motivation')
      && !goal.tags?.includes('Orientation')
      && goal.dimensionTags?.phase !== 'Abitur'
      && (goal as { phase?: string }).phase !== 'Abitur',
    clusterSelector: (goal) => isCanonicalGymLatinGoal(goal)
      && !isPracticeOrAssessmentGoal(goal)
      && !/^Übungen\b/.test(goal.title)
      && goal.dimensionTags?.phase !== 'Abitur'
      && (goal as { phase?: string }).phase !== 'Abitur'
      && !goal.tags?.includes('Abitur'),
  },
]

/** Every view without a Land owes each closing task of the course, a Land view only one that it places. */
export function viewOwesCourseTask(goalId: string, profile: Pick<RouteProfile, 'courseTaskGoalIds'>,
  viewJurisdiction: string | null | undefined, placedGoalIds: ReadonlySet<string>): boolean {
  return !viewJurisdiction || !profile.courseTaskGoalIds?.has(goalId) || placedGoalIds.has(goalId)
}

/** Bind the same reviewed stage overrides for CQR, graph validation and diagnostics. */
export function createRouteProfiles(
  repositoryRoot = repoRoot,
  inputs: Pick<VerificationInputReader, 'readText'> = { readText: path => readFileSync(path, 'utf8') },
): RouteProfile[] {
  const placements = loadPhysicsQaStageTargets(repositoryRoot, path => inputs.readText(path))
  // The course names the stage of its own Mathematics tasks and goals. New tasks need no entry here.
  const mathBlocks = (JSON.parse(inputs.readText(resolve(repositoryRoot, 'scripts/config/canonical-course-mathematik.json'))) as {
    blocks: { level: string; goalIds: string[]; taskId?: string; practiceIds?: string[] }[]
  }).blocks.filter(block => block.level === 'I')
  const lowerMathIds = new Set(mathBlocks.flatMap(block => [block.taskId, ...block.practiceIds ?? []]))
  const lowerMathTasks = mathCourseTasks.map(task => task.goalId).filter(id => lowerMathIds.has(id))
  const lowerMathGoals = new Set(mathBlocks.flatMap(block => block.goalIds))
  // So it does for the closing tasks of upper secondary Biology and of all grades in Economics and in Politics.
  const course = (subject: string): SchoolCourse => withSharedBlocks(JSON.parse(inputs.readText(
    resolve(repositoryRoot, `scripts/config/canonical-course-${subject}.json`))) as SchoolCourse, course)
  const closingTasks = (blocks: SchoolCourse['blocks']) => blocks.flatMap(block => block.taskId ? [block.taskId] : [])
  const upperBiologyTasks = closingTasks(course('biologie').blocks.filter(block => block.level !== 'I'))
  const economicsTasks = closingTasks(course('wirtschaft').blocks)
  const politicsCourse = course('politik-und-wirtschaft') as SchoolCourse & { papers?: CoursePaper[] }
  const politics = politicsCourse.blocks
  const politicsTasks = closingTasks(politics)
  // As in every subject, the complete papers stand in the courses without a Land.
  const politicsPapers = (politicsCourse.papers ?? []).flatMap(paper => paper.parts.flatMap(part => part.taskIds))
  const sharedPolitics = politics.filter(block => block.from)
  const sharedPoliticsGoals = new Set(sharedPolitics.flatMap(block => block.goalIds))
  return routeProfileDefinitions.map(profile => {
    if (profile.profileId === 'canonical-math-sek1') return { ...profile,
      terminalAutonomyGoalIds: [...profile.terminalAutonomyGoalIds ?? [], ...lowerMathTasks],
      courseTaskGoalIds: new Set(lowerMathTasks),
      routeSupport: (goal: LearningGoal) => lowerMathGoals.has(goal.id) }
    if (profile.profileId === 'canonical-biology-sek2') return { ...profile,
      terminalAutonomyGoalIds: upperBiologyTasks,
      courseTaskGoalIds: new Set(upperBiologyTasks) }
    if (profile.profileId === 'canonical-economics-crossstage') return { ...profile,
      terminalAutonomyGoalIds: economicsTasks,
      courseTaskGoalIds: new Set(economicsTasks) }
    if (profile.profileId === 'canonical-politics-economics-crossstage') return { ...profile,
      terminalAutonomyGoalIds: politicsTasks,
      courseTaskGoalIds: new Set([...politicsTasks, ...politicsPapers]),
      sharedGoalIds: new Set([...sharedPoliticsGoals, ...closingTasks(sharedPolitics)]),
      goalSelector: (goal: LearningGoal) => profile.goalSelector(goal) || sharedPoliticsGoals.has(goal.id) }
    if (profile.landscapeId !== CANONICAL_GYM_PHYSICS_LANDSCAPE_ID) return profile
    const stage = profile.profileId === 'canonical-physics-sek1' ? 'SekI' : 'SekII'
    const explicitTargets = placements.explicitTargetIdsByStage.get(stage)!
    const allTargets = placements.allTargetIdsByStage.get(stage)!
    const inStage = (id: string) => explicitTargets.has(id) || retainedPhysicsQaTargets[stage].has(id)
    return {
      ...profile,
      terminalAutonomyGoalIds: [...(profile.terminalAutonomyGoalIds ?? []), ...placements.courseEndpoints[stage]],
      terminalCoursePaths: placements.coursePathsByStage.get(stage),
      ...(stage === 'SekI' ? { courseTaskGoalIds: new Set(placements.courseEndpoints.SekI) } : {}),
      // Explicit reviewed goalEntry placements supplement the existing lane;
      // inherited subtree targets do not silently redefine that global lane.
      goalSelector: goal => profile.goalSelector(goal) || (inStage(goal.id)
        && !placements.assessed.has(goal.id) && isProjectedRouteTargetGoal(goal)),
      clusterSelector: goal => profile.clusterSelector(goal) || inStage(goal.id),
      inheritedStageTargetSelector: goal => allTargets.has(goal.id) && !explicitTargets.has(goal.id)
        && !profile.clusterSelector(goal),
    }
  })
}

function toRepoPath(path: string): string {
  return relative(repoRoot, path).split(/[\\/]/).join('/')
}

function loadJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T
}

const isRepoAvailableSourcePath = createRepositorySourceAvailability(repoRoot)

function hasUsableOriginalSourceUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const parsed = new URL(value.trim())
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false
    const hostname = parsed.hostname.toLowerCase()
    return ![
      'localhost',
      '127.0.0.1',
      '0.0.0.0',
    ].includes(hostname)
      && !hostname.endsWith('.local')
      && !hostname.includes('example.')
  } catch {
    return false
  }
}

function sourceDocumentsForExtraction(
  extraction: SourceExtractionDocument,
  repositoryRoot = repoRoot,
): MappingPipelineSourceDocumentStatus[] {
  const root = resolve(repositoryRoot)
  const sourceAvailable = root === repoRoot
    ? isRepoAvailableSourcePath
    : createRepositorySourceAvailability(root)
  const rawDocuments = Array.isArray(extraction.sourceDocuments) && extraction.sourceDocuments.length > 0
    ? extraction.sourceDocuments
    : extraction.sourceDocument
      ? [extraction.sourceDocument]
      : []

  return rawDocuments
    .map((document) => {
      const documentRecord = isRecord(document) ? document : null
      const title = typeof document === 'string' && document.trim()
        ? document.trim()
        : typeof documentRecord?.title === 'string' && documentRecord.title.trim()
          ? documentRecord.title.trim()
          : typeof documentRecord?.key === 'string' && documentRecord.key.trim()
            ? documentRecord.key.trim()
            : typeof documentRecord?.path === 'string' && documentRecord.path.trim()
              ? documentRecord.path.trim()
              : ''
      if (!title) return null
      const sourcePath = typeof document === 'string' && document.trim()
        ? document.trim().replace(/\\/g, '/')
        : typeof documentRecord?.path === 'string' && documentRecord.path.trim()
          ? documentRecord.path.trim().replace(/\\/g, '/')
          : undefined
      const rawUrl = typeof documentRecord?.url === 'string' && documentRecord.url.trim()
        ? documentRecord.url.trim()
        : undefined
      const landingUrl = typeof documentRecord?.landingUrl === 'string' && documentRecord.landingUrl.trim()
        ? documentRecord.landingUrl.trim()
        : undefined
      const absolutePath = sourcePath ? resolve(root, sourcePath) : undefined
      const repoPath = absolutePath ? relative(root, absolutePath).split(/[\\/]/).join('/') : undefined
      return {
        key: typeof documentRecord?.key === 'string' && documentRecord.key.trim() ? documentRecord.key.trim() : undefined,
        title,
        path: repoPath,
        url: rawUrl,
        landingUrl,
        official: typeof documentRecord?.official === 'boolean' ? documentRecord.official : undefined,
        available: repoPath ? sourceAvailable(repoPath) : false,
        hasUsableUrl: hasUsableOriginalSourceUrl(rawUrl),
      }
    })
    .filter((document): document is MappingPipelineSourceDocumentStatus => document !== null)
}

function collectFiles(root: string, predicate: (fileName: string) => boolean): string[] {
  if (!existsSync(root)) return []

  const result: string[] = []
  const visit = (directory: string) => {
    const entries = readdirSync(directory, { withFileTypes: true })
    entries.forEach((entry) => {
      const absolutePath = join(directory, entry.name)
      if (entry.isDirectory()) {
        visit(absolutePath)
        return
      }
      if (entry.isFile() && predicate(entry.name)) {
        result.push(absolutePath)
      }
    })
  }

  visit(root)
  return result.sort((left, right) => left.localeCompare(right))
}

function isAtomicGoal(goal: LearningGoal): boolean {
  return (goal.contains?.length ?? 0) === 0
}

function isSemanticAtomicityRelevantGoal(goal: LearningGoal): boolean {
  const tags = new Set(goal.tags ?? [])
  if (tags.has('Practice') || tags.has('Assessment')) return false
  if (tags.has('Motivation') || tags.has('Orientation')) return false
  if (isMemoryGoal(goal)) return false
  if ((goal as { examData?: unknown }).examData) return false
  return true
}

function isMemoryCardReviewRelevantGoal(goal: LearningGoal): boolean {
  return isSemanticAtomicityRelevantGoal(goal)
}

function isMemoryGoal(goal: LearningGoal): boolean {
  const tags = goal.tags ?? []
  return goal.nodeKind === 'memory'
    || tags.includes('memorization')
    || tags.some((tag) => tag.startsWith('srs-deck:'))
}

function isCanonicalGymMathSek1Goal(goal: LearningGoal): boolean {
  if (goal.id === CANONICAL_GYM_MATH_SEK1_MOTIVATION_GOAL_ID) return true
  if (goal.tags?.includes('phase:SekI')) return true
  const legacyPhase = (goal as { phase?: string }).phase
  if (/^J\d{1,2}$/.test(goal.dimensionTags?.phase ?? legacyPhase ?? '')) return true

  const topicCode = goal.dimensionTags?.topicCode ?? goal.themenfeld ?? ''
  return topicCode.includes('SEK1')
}

function isArchivedMathExam(goal: LearningGoal): boolean {
  const expected = ARCHIVED_MATH_EXAM_SHA256.get(goal.id)
  return expected !== undefined
    && goal.extendedData?.applicabilityProjection === 'excluded'
    && goal.extendedData?.applicabilityMappingInheritance === 'boundary'
    && createHash('sha256').update(JSON.stringify(goal)).digest('hex') === expected
}

function isCanonicalGymMathSek2Goal(goal: LearningGoal): boolean {
  if (goal.id === CANONICAL_GYM_MATH_SEK2_MOTIVATION_GOAL_ID) return true
  if (goal.tags?.includes('phase:SekII')) return true

  const legacyPhase = (goal as { phase?: string }).phase
  if (['E', 'Q1', 'Q2', 'Q3', 'Q4'].includes(goal.dimensionTags?.phase ?? legacyPhase ?? '')) return true

  const topicCode = goal.dimensionTags?.topicCode ?? goal.themenfeld ?? ''
  return topicCode.includes('SEK2')
}

function isCanonicalGymMathGoal(goal: LearningGoal): boolean {
  return goal.dimensionTags?.framework === 'canonical-gymnasium-math'
    || isCanonicalGymMathSek1Goal(goal)
    || isCanonicalGymMathSek2Goal(goal)
}

function isPracticeOrAssessmentGoal(goal: LearningGoal): boolean {
  return (goal.tags ?? []).includes('Practice') || (goal.tags ?? []).includes('Assessment')
}

function isMotivationOrOrientationGoal(goal: LearningGoal): boolean {
  const tags = goal.tags ?? []
  return goal.semanticKind === 'orientation'
    || tags.includes('Motivation')
    || tags.includes('Orientation')
}

function isProjectedRouteTargetGoal(goal: LearningGoal | undefined): goal is LearningGoal {
  return !!goal
    && isAtomicGoal(goal)
    && !isMemoryGoal(goal)
    && !isPracticeOrAssessmentGoal(goal)
    && !isMotivationOrOrientationGoal(goal)
}

function isCurriculumSourceCoverageGoal(goal: LearningGoal | undefined): boolean {
  if (!goal) return false
  if (isMemoryGoal(goal) || isPracticeOrAssessmentGoal(goal)) return false
  const tags = goal.tags ?? []
  if (tags.includes('Motivation') || tags.includes('Orientation')) return false
  if ((goal as { examData?: unknown }).examData) return false
  return true
}

function isCanonicalGymPhysicsSek1Goal(goal: LearningGoal): boolean {
  if (goal.id === CANONICAL_GYM_PHYSICS_MOTIVATION_GOAL_ID) return true
  return goal.tags?.includes('SekI') ?? false
}

function isCanonicalGymPhysicsSek2Goal(goal: LearningGoal): boolean {
  if (goal.id === CANONICAL_GYM_PHYSICS_MOTIVATION_GOAL_ID) return true
  const legacyPhase = (goal as { phase?: string }).phase
  return ['E', 'Q1', 'Q2', 'Q3', 'Q4'].includes(goal.dimensionTags?.phase ?? legacyPhase ?? '')
}

function isCanonicalGymChemistrySek2Goal(goal: LearningGoal): boolean {
  if (goal.id === CANONICAL_GYM_CHEMISTRY_MOTIVATION_GOAL_ID) return true
  if (goal.tags?.includes('SekII')) return true
  const legacyPhase = (goal as { phase?: string }).phase
  return ['E', 'Q1', 'Q2', 'Q3', 'Q4'].includes(goal.dimensionTags?.phase ?? legacyPhase ?? '')
}

function isCanonicalGymBiologySek2Goal(goal: LearningGoal): boolean {
  if (goal.id === CANONICAL_GYM_BIOLOGY_MOTIVATION_GOAL_ID) return true
  if (goal.tags?.includes('SekII')) return true
  const legacyPhase = (goal as { phase?: string }).phase
  return ['E', 'Q1', 'Q2', 'Q3', 'Q4'].includes(goal.dimensionTags?.phase ?? legacyPhase ?? '')
}

function isCanonicalGymEconomicsGoal(goal: LearningGoal): boolean {
  // A resting goal keeps its identity, but it stands in no course, so no route has to reach it.
  if (goal.extendedData?.applicabilityProjection === 'excluded') return false
  if (goal.id === CANONICAL_GYM_ECONOMICS_MOTIVATION_GOAL_ID) return true
  if (goal.dimensionTags?.framework === 'canonical-gymnasium-economics') return true
  if (goal.tags?.includes('subject:economics')) return true
  if (goal.tags?.includes('subject:Wirtschaft')) return true
  const legacyPhase = (goal as { phase?: string }).phase
  return ['E', 'Q1', 'Q2', 'Q3', 'Q4', 'Katalog'].includes(goal.dimensionTags?.phase ?? legacyPhase ?? '')
}

function isCanonicalGymPoliticsEconomicsGoal(goal: LearningGoal): boolean {
  if (goal.extendedData?.applicabilityProjection === 'excluded') return false
  if (goal.id === CANONICAL_GYM_POLITICS_ECONOMICS_MOTIVATION_GOAL_ID) return true
  if (goal.dimensionTags?.framework === 'canonical-gymnasium-politics-economics') return true
  if (goal.dimensionTags?.framework === 'hessen-kc-2024-politik-wirtschaft') return true
  if (goal.tags?.includes('subject:politics_economics')) return true
  if (goal.tags?.includes('subject:Politik und Wirtschaft')) return true
  if (goal.tags?.includes('SekI') || goal.tags?.includes('SekII')) return true
  const legacyPhase = (goal as { phase?: string }).phase
  return ['E', 'Q1', 'Q2', 'Q3', 'Q4', 'GLOBAL'].includes(goal.dimensionTags?.phase ?? legacyPhase ?? '')
}

function isCanonicalGymInformaticsGoal(goal: LearningGoal): boolean {
  if (goal.id === CANONICAL_GYM_INFORMATICS_MOTIVATION_GOAL_ID) return true
  if (goal.dimensionTags?.framework === 'canonical-gymnasium-informatics') return true
  if (goal.dimensionTags?.framework === 'canonical-de-gymnasium-informatics') return true
  if (goal.dimensionTags?.framework === 'hessen-kc-2024-informatics') return true
  if (goal.tags?.includes('subject:informatics')) return true
  if (goal.tags?.includes('SekI') || goal.tags?.includes('SekII')) return true
  const legacyPhase = (goal as { phase?: string }).phase
  return ['E', 'Q1', 'Q2', 'Q3', 'Q4', 'GLOBAL'].includes(goal.dimensionTags?.phase ?? legacyPhase ?? '')
}

function isCanonicalGymHistoryGoal(goal: LearningGoal): boolean {
  if (goal.id === CANONICAL_GYM_HISTORY_MOTIVATION_GOAL_ID) return true
  if (goal.dimensionTags?.framework === 'canonical-gymnasium-history') return true
  if (goal.dimensionTags?.framework === 'hessen-kc-2024-history') return true
  if (goal.tags?.includes('subject:history')) return true
  if (goal.tags?.includes('subject:Geschichte')) return true
  const legacyPhase = (goal as { phase?: string }).phase
  return ['E', 'Q1', 'Q2', 'Q3', 'Q4', 'GLOBAL'].includes(goal.dimensionTags?.phase ?? legacyPhase ?? '')
}

function isCanonicalGymGermanGoal(goal: LearningGoal): boolean {
  if (goal.id === CANONICAL_GYM_GERMAN_MOTIVATION_GOAL_ID) return true
  if (goal.dimensionTags?.framework === 'canonical-gymnasium-german') return true
  if (goal.dimensionTags?.framework === 'hessen-kc-2024-german') return true
  if (goal.tags?.includes('subject:german')) return true
  if (goal.tags?.includes('subject:Deutsch')) return true
  if (goal.tags?.includes('SekI') || goal.tags?.includes('SekII')) return true
  const legacyPhase = (goal as { phase?: string }).phase
  return ['E', 'Q1', 'Q2', 'Q3', 'Q4', 'GLOBAL', 'SekI'].includes(goal.dimensionTags?.phase ?? legacyPhase ?? '')
}

function isCanonicalGymLatinGoal(goal: LearningGoal): boolean {
  if (goal.id === CANONICAL_GYM_LATIN_MOTIVATION_GOAL_ID) return true
  if (goal.dimensionTags?.framework === 'canonical-gymnasium-latin') return true
  if (goal.tags?.includes('subject:latin')) return true
  if (goal.tags?.includes('subject:Latein')) return true
  const legacyPhase = (goal as { phase?: string }).phase
  return ['E', 'Q1', 'Q2', 'Q3', 'Q4', 'GLOBAL'].includes(goal.dimensionTags?.phase ?? legacyPhase ?? '')
}

function parseReference(raw: string, currentLandscapeId: string): { landscapeId: string; goalId: string } {
  if (raw.includes(':')) {
    const [landscapeId, goalId] = raw.split(':', 2)
    return { landscapeId: landscapeId || currentLandscapeId, goalId }
  }
  return { landscapeId: currentLandscapeId, goalId: raw }
}

function buildParentByChild(goals: LearningGoal[]): Map<string, string[]> {
  const parentByChild = new Map<string, string[]>()
  goals.forEach((goal) => {
    goal.contains?.forEach((childId) => {
      const parsedChild = parseReference(childId, '')
      const childGoalId = parsedChild.goalId
      const parents = parentByChild.get(childGoalId) ?? []
      parents.push(goal.id)
      parentByChild.set(childGoalId, parents)
    })
  })
  return parentByChild
}

function buildDirectRequiresEdges(landscape: SkillLandscape): Map<string, string[]> {
  const edges = new Map<string, string[]>()
  landscape.goals.forEach((goal) => {
    const localRequires = (goal.requires ?? [])
      .map((ref) => parseReference(ref, landscape.landscapeId))
      .filter((ref) => ref.landscapeId === landscape.landscapeId)
      .map((ref) => ref.goalId)
    edges.set(goal.id, localRequires)
  })
  return edges
}

function buildAtomicDirectRequiresEdges(landscape: SkillLandscape): Map<string, string[]> {
  const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal]))
  const edges = new Map<string, string[]>()
  landscape.goals.forEach((goal) => {
    if (!isAtomicGoal(goal)) {
      edges.set(goal.id, [])
      return
    }

    const atomicRequires = (goal.requires ?? [])
      .map((ref) => parseReference(ref, landscape.landscapeId))
      .filter((ref) => ref.landscapeId === landscape.landscapeId)
      .map((ref) => goalById.get(ref.goalId))
      .filter((requiredGoal): requiredGoal is LearningGoal => !!requiredGoal && isAtomicGoal(requiredGoal))
      .map((requiredGoal) => requiredGoal.id)
    edges.set(goal.id, atomicRequires)
  })
  return edges
}

export function buildEffectiveRequiresEdges(landscape: SkillLandscape): Map<string, string[]> {
  const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal]))
  const parentByChild = buildParentByChild(landscape.goals)
  const directEdges = buildDirectRequiresEdges(landscape)
  const ancestorCache = new Map<string, string[]>()

  const ancestorsOf = (goalId: string): string[] => {
    const cached = ancestorCache.get(goalId)
    if (cached) return cached

    const result: string[] = []
    const seen = new Set<string>()
    const stack = [...(parentByChild.get(goalId) ?? [])]
    while (stack.length > 0) {
      const current = stack.pop()
      if (!current || seen.has(current)) continue
      seen.add(current)
      result.push(current)
      stack.push(...(parentByChild.get(current) ?? []))
    }
    ancestorCache.set(goalId, result)
    return result
  }

  const effectiveEdges = new Map<string, string[]>()
  landscape.goals.forEach((goal) => {
    const requires = new Set(directEdges.get(goal.id) ?? [])
    ancestorsOf(goal.id).forEach((ancestorId) => {
      const ancestor = goalById.get(ancestorId)
      ancestor?.requires?.forEach((rawRef) => {
        const ref = parseReference(rawRef, landscape.landscapeId)
        if (ref.landscapeId === landscape.landscapeId) requires.add(ref.goalId)
      })
    })
    effectiveEdges.set(goal.id, Array.from(requires))
  })

  return effectiveEdges
}

function buildReverseEdges(edgeMap: Map<string, string[]>): Map<string, string[]> {
  const reverse = new Map<string, string[]>()
  edgeMap.forEach((targets, sourceId) => {
    if (!reverse.has(sourceId)) reverse.set(sourceId, [])
    targets.forEach((targetId) => {
      const existing = reverse.get(targetId) ?? []
      existing.push(sourceId)
      reverse.set(targetId, existing)
    })
  })
  return reverse
}

function createPathChecker(edgeMap: Map<string, string[]>): (startId: string, targetId: string) => boolean {
  const reachableByStart = new Map<string, Set<string>>()

  const reachableFrom = (startId: string): Set<string> => {
    const cached = reachableByStart.get(startId)
    if (cached) return cached

    const seen = new Set<string>()
    const stack = [startId]
    while (stack.length > 0) {
      const current = stack.pop()
      if (!current || seen.has(current)) continue
      seen.add(current)

      for (const next of edgeMap.get(current) ?? []) {
        if (!seen.has(next)) stack.push(next)
      }
    }

    reachableByStart.set(startId, seen)
    return seen
  }

  return (startId, targetId) => startId === targetId || reachableFrom(startId).has(targetId)
}

function createVisibleAtomicPathChecker(
  edgeMap: Map<string, string[]>,
  visibleAtomicGoalIds: Set<string>,
): (startId: string, targetId: string) => boolean {
  const reachableByStart = new Map<string, Set<string>>()

  const reachableFrom = (startId: string): Set<string> => {
    const cached = reachableByStart.get(startId)
    if (cached) return cached

    const seen = new Set<string>()
    const stack = visibleAtomicGoalIds.has(startId) ? [startId] : []
    while (stack.length > 0) {
      const current = stack.pop()
      if (!current || seen.has(current)) continue
      seen.add(current)
      for (const next of edgeMap.get(current) ?? []) {
        if (visibleAtomicGoalIds.has(next) && !seen.has(next)) stack.push(next)
      }
    }
    reachableByStart.set(startId, seen)
    return seen
  }

  return (startId, targetId) => (
    visibleAtomicGoalIds.has(startId)
    && visibleAtomicGoalIds.has(targetId)
    && (startId === targetId || reachableFrom(startId).has(targetId))
  )
}

function formatGoal(goal: LearningGoal | undefined, goalId: string): string {
  return goal ? `${goal.title} [${goalId}]` : goalId
}

function makeRule(
  id: string,
  status: RuleStatus,
  summary: string,
  metrics?: Record<string, number>,
  details?: string[],
): RuleResult {
  return {
    id,
    status,
    summary,
    ...(metrics ? { metrics } : {}),
    ...(details && details.length > 0 ? { details: details.slice(0, 20) } : {}),
  }
}

function evaluateTypeConsistency(landscape: SkillLandscape): RuleResult {
  const mismatches = landscape.goals.filter((goal) => {
    if (!goal.type) return false
    const canonicalType = isAtomicGoal(goal) ? 'atomic' : 'cluster'
    return goal.type !== canonicalType
  })

  return makeRule(
    'CQR-002',
    mismatches.length === 0 ? 'pass' : 'fail',
    mismatches.length === 0 ? 'Explicit type metadata matches graph structure.' : `${mismatches.length} explicit type mismatch(es).`,
    { mismatches: mismatches.length },
    mismatches.map((goal) => `${formatGoal(goal, goal.id)} declares ${goal.type}`),
  )
}

function normalizeDurationModelForRouteScope(value: unknown): DurationModel | null {
  return value === 'G8' || value === 'G9' ? value : null
}

function terminalAutonomyGoalsForRouteScope(
  goalById: Map<string, LearningGoal>,
  profile: RouteProfile,
  scope: Record<string, unknown>,
  fallbackTerminalAutonomyGoals: LearningGoal[],
): LearningGoal[] {
  const durationModel = normalizeDurationModelForRouteScope(scope.durationModel)
  const clusterIds = durationModel
    ? profile.terminalAutonomyClusterIdsByDurationModel?.[durationModel]
    : undefined
  if (!clusterIds) return fallbackTerminalAutonomyGoals

  return clusterIds
    .flatMap((clusterId) => goalById.get(clusterId)?.contains ?? [])
    .concat(profile.terminalAutonomyGoalIds ?? [])
    .map((goalId) => goalById.get(goalId))
    .filter((goal): goal is LearningGoal => !!goal)
    .filter((goal) => isAtomicGoal(goal) && !isMemoryGoal(goal))
}

/** Complete hard prerequisites of a whole assessment material. Cluster
 * prerequisites mean all of their atomic descendants; compatibility requires
 * inherited through actual contains ancestors remain hard gates as well.
 * Unresolved cross-landscape references are retained for fail-closed scope QA. */
export function collectWholeMaterialPrerequisiteClosure(
  landscape: SkillLandscape,
  terminalGoalId: string,
): { atomicGoalIds: Set<string>; unresolvedReferences: Set<string> } {
  const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal]))
  const parentByChild = buildParentByChild(landscape.goals)
  const inheritedReferences = (goalId: string): string[] => {
    const references = [...(goalById.get(goalId)?.requires ?? [])]
    const ancestors = [...(parentByChild.get(goalId) ?? [])]
    const seenAncestors = new Set<string>()
    while (ancestors.length > 0) {
      const ancestorId = ancestors.pop()!
      if (seenAncestors.has(ancestorId)) continue
      seenAncestors.add(ancestorId)
      references.push(...(goalById.get(ancestorId)?.requires ?? []))
      ancestors.push(...(parentByChild.get(ancestorId) ?? []))
    }
    return references
  }
  const atomicGoalIds = new Set<string>()
  const unresolvedReferences = new Set<string>()
  const seenGoalIds = new Set<string>()
  const pending = inheritedReferences(terminalGoalId)
  while (pending.length > 0) {
    const rawRef = pending.pop()!
    const ref = parseReference(rawRef, landscape.landscapeId)
    const goal = ref.landscapeId === landscape.landscapeId ? goalById.get(ref.goalId) : undefined
    if (!goal) {
      unresolvedReferences.add(rawRef)
      continue
    }
    if (seenGoalIds.has(goal.id)) continue
    seenGoalIds.add(goal.id)
    if (isAtomicGoal(goal)) {
      atomicGoalIds.add(goal.id)
    } else {
      pending.push(...(goal.contains ?? []))
    }
    pending.push(...inheritedReferences(goal.id))
  }
  return { atomicGoalIds, unresolvedReferences }
}

export function compositionStageAuthorityProjectionSetsAgree(
  projections: ReadonlyArray<{ targetGoalIds: ReadonlySet<string>; visibleGoalIds: ReadonlySet<string> }>,
): boolean {
  const first = projections[0]
  return !!first && projections.every(({ targetGoalIds, visibleGoalIds }) => (
    targetGoalIds.size === first.targetGoalIds.size
    && Array.from(targetGoalIds).every((goalId) => first.targetGoalIds.has(goalId))
    && visibleGoalIds.size === first.visibleGoalIds.size
    && Array.from(visibleGoalIds).every((goalId) => first.visibleGoalIds.has(goalId))
  ))
}

function evaluateRouteEndpointCompositionVisibility(
  landscape: SkillLandscape,
  profile: RouteProfile,
  selectedGoals: LearningGoal[],
  terminalAutonomyGoals: LearningGoal[],
  applicabilityCompilation: ApplicabilityCompilationResult,
  effectiveEdges: Map<string, string[]>,
  reverseEffectiveEdges: Map<string, string[]>,
  atomicDirectEdges: Map<string, string[]>,
  reverseAtomicDirectEdges: Map<string, string[]>,
  canonicalCatalog: readonly SkillLandscape[],
  ownGoalIds: ReadonlySet<string>,
  compositionViewFiles?: readonly string[],
  explicitTerminalConfigurationIssues: readonly string[] = [],
): RuleResult | null {
  if (!profile.compositionViewStage) return null
  const explicitTerminalGoalIds = new Set(profile.terminalAutonomyGoalIds ?? [])
  const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal]))
  const contextGoalIds = new Set(landscape.goals.map(goal => goal.id))
  const compiledJurisdictionsByGoalId = new Map(
    applicabilityCompilation.reports.flatMap(report => report.goals)
      .filter(goal => contextGoalIds.has(goal.goalId)).map((goal) => [
      goal.goalId,
      new Set(goal.compiledApplicability.jurisdiction ?? []),
    ]),
  )
  const wholeBlockCourse = wholeBlockCourseSubjects.has(profile.landscapeId)
  const goalIdsWithLandInTheirOwnSubject = new Set(
    [...compiledJurisdictionsByGoalId].filter(([, laender]) => laender.size > 0).map(([goalId]) => goalId),
  )
  // Another course took the block for its own Länder. Here count the Länder whose curriculum of this subject demands it.
  applicabilityCompilation.reports.find(report => report.landscapeId === profile.landscapeId)?.sharedGoals
    ?.forEach(goal => compiledJurisdictionsByGoalId.set(goal.goalId, new Set(goal.compiledApplicability.jurisdiction ?? [])))
  const useCompiledJurisdiction = profile.compositionViewApplicabilityMode === 'compiled-jurisdiction'
  const enforceProjectionLocalRoutes = profile.compositionViewRoutePathMode === 'visible-atomic'
  const enforceProjectionLocalAssessmentRequires = (
    profile.landscapeId === CANONICAL_GYM_PHYSICS_LANDSCAPE_ID || wholeBlockCourse
  )
  const mathSek1CurricularAtomicGoalIds = profile.profileId === 'canonical-math-sek1'
    ? new Set(loadJson<{ decisions: Array<{
      goalId: string; semanticKind: string; decisionStatus: string
    }> }>(resolve(repoRoot, 'curricula/DE/Gymnasium/quality/release-model/mathematik.semantic-kinds.json'))
      .decisions
      .filter((decision) => decision.decisionStatus === 'authoritative'
        && decision.semanticKind === 'curricularAtomic')
      .map((decision) => decision.goalId))
    : null

  const allViewEntries = (compositionViewFiles ?? readCompositionViewFilesForLandscapeId(profile.landscapeId))
    .map((file) => ({ file, view: normalizeCompositionView(loadJson<unknown>(file)) }))
  const viewEntries = allViewEntries.filter(({ view }) => view.landscapeId === profile.landscapeId
      && (view.scope.stage === profile.compositionViewStage || view.scope.stage === 'CrossStage'))
  const viewFiles = viewEntries.map(({ file }) => file)

  const missingMotivationScopes: string[] = []
  const missingTerminalScopes: string[] = []
  const unexpectedTerminalScopes: string[] = []
  const emptyExpectedTerminalScopes: string[] = []
  const invalidStageStructureScopes: string[] = []
  const terminalPrerequisiteClosureScopes: string[] = []
  const terminalMaterialCoverageBindingScopes: string[] = []
  const wholeMaterialPrerequisiteClosureScopes: string[] = []
  const wholeMaterialPrerequisiteClosureByTerminalId = new Map<string, ReturnType<typeof collectWholeMaterialPrerequisiteClosure>>()
  const missingEffectiveMotivationRouteScopes: string[] = []
  const missingDirectMotivationRouteScopes: string[] = []
  const missingEffectiveTerminalRouteScopes: string[] = []
  const missingDirectTerminalRouteScopes: string[] = []
  const missingJurisdictionStageAuthorityScopes: string[] = []
  const ambiguousJurisdictionStageAuthorityScopes: string[] = []
  const invalidNationalExposureFamilyScopes: string[] = []
  const invalidSourceStageAuthorityScopes: string[] = []
  const uniqueGoalsMissingEffectiveMotivationRoute = new Set<string>()
  const uniqueGoalsMissingDirectMotivationRoute = new Set<string>()
  const uniqueGoalsMissingEffectiveTerminalRoute = new Set<string>()
  const uniqueGoalsMissingDirectTerminalRoute = new Set<string>()
  const uniqueTerminalPrerequisitesMissingFromProjection = new Set<string>()
  const uniqueProjectedRouteTargetsExcludedByProfileSelector = new Set<string>()
  // A Land that only needs one goal of a shared block as a preparation gets no closing task. The task keeps its Länder in
  // its own subject and stands in the course without a Land.
  const terminalGoalsMissingCompiledApplicability = useCompiledJurisdiction
    ? terminalAutonomyGoals
      .filter((goal) => (compiledJurisdictionsByGoalId.get(goal.id)?.size ?? 0) === 0
        && !goalIdsWithLandInTheirOwnSubject.has(goal.id))
      .map((goal) => goal.id)
    : []
  let evaluatedProjectionScopes = 0
  let visibleSelectedAtomicGoalOccurrences = 0
  let visibleProfileSelectedAtomicGoalOccurrences = 0
  let visibleProjectedRouteTargetGoalOccurrences = 0
  let visibleProjectedRouteTargetGoalOccurrencesExcludedByProfileSelector = 0
  let visibleProjectedRouteTargetGoalOccurrencesExcludedFromRouteChecks = 0
  let visibleSelectedGoalOccurrencesMissingEffectiveMotivationRoute = 0
  let visibleSelectedGoalOccurrencesMissingDirectMotivationRoute = 0
  let visibleSelectedGoalOccurrencesMissingEffectiveTerminalRoute = 0
  let visibleSelectedGoalOccurrencesMissingDirectTerminalRoute = 0
  let profileSelectorExcludedGoalOccurrencesMissingEffectiveMotivationRoute = 0
  let profileSelectorExcludedGoalOccurrencesMissingDirectMotivationRoute = 0
  let profileSelectorExcludedGoalOccurrencesMissingEffectiveTerminalRoute = 0
  let profileSelectorExcludedGoalOccurrencesMissingDirectTerminalRoute = 0
  let terminalPrerequisiteOccurrencesMissingFromProjection = 0
  let terminalMaterialCoveredGoalOccurrencesWithoutVisiblePrerequisitePath = 0
  let wholeMaterialPrerequisiteOccurrencesMissingFromProjection = 0
  let nationalProjectionScopesUsingJurisdictionStageAuthority = 0
  let nationalTargetAtomicGoalOccurrencesExcludedByJurisdictionStageAuthority = 0
  let nationalSelectedGoalOccurrencesExcludedByJurisdictionStageAuthority = 0
  let nationalPrerequisiteOnlyGoalOccurrencesImportedByJurisdictionStageAuthority = 0
  let nationalStageTargetGoalOccurrencesMaterializedFromFullExposure = 0
  let minRequiredTerminalAutonomyGoals = Number.POSITIVE_INFINITY
  let maxRequiredTerminalAutonomyGoals = 0
  const selectedGoalIds = new Set(selectedGoals.map((goal) => goal.id))

  // Check each authored national course before the separate Land compatibility audit.
  // Read the actual rendered targets for every isolated stage and every full course.
  const nationalSubject = profile.profileId === 'canonical-math-sek1' ? 'mathematik'
    : profile.profileId === 'canonical-physics-sek1' ? 'physik'
      : profile.profileId === 'canonical-chemistry-sek2' ? 'chemie'
        : profile.profileId === 'canonical-biology-sek2' ? 'biologie'
          : wholeBlockCourseSubjects.get(profile.landscapeId) ?? null
  const nationalTargets = new Map<string, Map<string, string>>()
  if (nationalSubject && (!compositionViewFiles || allViewEntries.some(({ view }) =>
    !view.scope.jurisdiction && view.landscapeId === profile.landscapeId))) {
    const course = (subject: string): SchoolCourse => withSharedBlocks(
      loadJson<SchoolCourse>(resolve(repoRoot, `scripts/config/canonical-course-${subject}.json`)), course)
    const plan = course(nationalSubject) as unknown as NationalCourse
    const profiles = nationalCourseViewIds(nationalSubject)
    for (const [viewId, key] of profiles) {
      nationalTargets.set(viewId, nationalCourseTargets(nationalSubject, plan, key, ownGoalIds))
    }
    const scheduled = new Set([...nationalTargets.values()].flatMap(targets => [...targets.keys()]))
    for (const [viewId, key] of profiles) {
      const matches = allViewEntries.filter(({ view }) => view.viewId === viewId && view.landscapeId === profile.landscapeId)
      if (!matches.length && compositionViewFiles) continue
      if (matches.length !== 1) {
        invalidNationalExposureFamilyScopes.push(`Missing or ambiguous national view: ${viewId}`)
        continue
      }
      const { file, view } = matches[0]
      const filters = typeof view.scope.courseProfile === 'string' ? [view.scope.courseProfile] : []
      const rendered = collectRenderedAtomicGoalIdsFromCompositionView(
        landscape, file, filters, false, 'CrossStage', [], canonicalCatalog, profile.sharedGoalIds,
      )
      invalidNationalExposureFamilyScopes.push(...nationalCoursePlacementIssues(
        view, key, plan, nationalTargets.get(viewId)!, rendered, scheduled,
      ))
    }
  }

  viewEntries.forEach(({ file, view }) => {
    const explicitSupportReferences = collectExplicitAtomicSupportReferences(view.rootNodes,
      new Set(landscape.goals.filter(isAtomicGoal).map(goal => goal.id)))
    // CrossStage explicitly means the entire authored view, including both
    // school stages. Its root is not inferred from year, phase or display labels.
    const matchingStageStructures = profile.compositionViewStage === 'CrossStage'
      ? view.rootNodes.filter((node) => node.kind === 'structure')
      : collectCompositionStageStructures(view.rootNodes, profile.compositionViewStage!)
    const viewJurisdiction = typeof view.scope.jurisdiction === 'string'
      ? view.scope.jurisdiction
      : null
    const projectionJurisdictions: Array<string | null> = useCompiledJurisdiction
      ? (viewJurisdiction ? [viewJurisdiction] : [...applicabilityCompilation.summary.supportedValues])
      : [null]

    const projectionContexts = projectionJurisdictions.flatMap(jurisdiction => {
      const requested = { ...view.scope, ...(jurisdiction ? { jurisdiction } : {}) }
      const scopes = profile.compositionViewStage === 'CrossStage' ? [requested]
        : compositionStageAuthorityScopes(viewEntries, profile.landscapeId, requested, profile.compositionViewStage!)
      return scopes.map(scope => ({ jurisdiction, scope }))
    })
    projectionContexts.forEach(({ jurisdiction, scope }) => {
      evaluatedProjectionScopes += 1
      const scopeLabel = `${toRepoPath(file)}${jurisdiction ? ` [${jurisdiction}]` : ''}${scope.durationModel && scope.durationModel !== view.scope.durationModel ? ` [${scope.durationModel}]` : ''}`
      const scopedTerminalGoals = terminalAutonomyGoalsForRouteScope(goalById, profile, scope, terminalAutonomyGoals)

      const scopeFilters = [scope.courseProfile, scope.durationModel]
        .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
      const removeGoalsOutsideCompiledProjection = (goalIds: Set<string>) => {
        if (!useCompiledJurisdiction || !jurisdiction) return
        Array.from(goalIds).forEach((goalId) => {
          if (!compiledJurisdictionsByGoalId.get(goalId)?.has(jurisdiction)) {
            goalIds.delete(goalId)
          }
        })
      }
      const visibleTargetAtomicGoalIds = collectRenderedAtomicGoalIdsFromCompositionView(
        landscape,
        file,
        scopeFilters,
        false,
        'CrossStage',
        profile.motivationAnchorGoalIds,
        canonicalCatalog,
        profile.sharedGoalIds,
      )
      const visibleAtomicGoalIds = collectRenderedAtomicGoalIdsFromCompositionView(
        landscape,
        file,
        scopeFilters,
        true,
        'CrossStage',
        profile.motivationAnchorGoalIds,
        canonicalCatalog,
        profile.sharedGoalIds,
      )
      if (useCompiledJurisdiction && jurisdiction) {
        removeGoalsOutsideCompiledProjection(visibleTargetAtomicGoalIds)
        removeGoalsOutsideCompiledProjection(visibleAtomicGoalIds)
      }
      restrictForeignRouteSupport(visibleAtomicGoalIds, visibleTargetAtomicGoalIds,
        ownGoalIds, effectiveEdges, profile.motivationAnchorGoalIds)
      const explicitCourseSupportExclusions = new Set([...explicitSupportReferences]
        .filter(id => !visibleTargetAtomicGoalIds.has(id)))
      let jurisdictionStageTargetAuthorityGoalIds: Set<string> | null = null
      let jurisdictionStageVisibleAuthorityGoalIds: Set<string> | null = null
      const sourceStageAuthorities = (authorityEntries: typeof viewEntries) => authorityEntries.map(
        ({ file: authorityFile, view: authorityView }) => {
          const authorityScopeFilters = [authorityView.scope.courseProfile, authorityView.scope.durationModel ?? scope.durationModel]
            .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
          // An explicit stage view declares source membership over its complete
          // tree. Its required learning places may cross the displayed stage.
          const targetGoalIds = collectRenderedAtomicGoalIdsFromCompositionView(
            landscape, authorityFile, authorityScopeFilters, false, 'CrossStage',
            profile.motivationAnchorGoalIds, canonicalCatalog, profile.sharedGoalIds,
          )
          const visibleGoalIds = collectRenderedAtomicGoalIdsFromCompositionView(
            landscape, authorityFile, authorityScopeFilters, true, 'CrossStage',
            profile.motivationAnchorGoalIds, canonicalCatalog, profile.sharedGoalIds,
          )
          removeGoalsOutsideCompiledProjection(targetGoalIds)
          removeGoalsOutsideCompiledProjection(visibleGoalIds)
          restrictForeignRouteSupport(visibleGoalIds, targetGoalIds,
            ownGoalIds, effectiveEdges, profile.motivationAnchorGoalIds)
          if (enforceProjectionLocalRoutes) restrictCompositionStageRouteSupport(
            visibleGoalIds, targetGoalIds, effectiveEdges, profile.motivationAnchorGoalIds,
          )
          return { file: authorityFile, targetGoalIds, visibleGoalIds }
        },
      )
      if (view.scope.stage === 'CrossStage' && profile.compositionViewStage !== 'CrossStage'
        && !(useCompiledJurisdiction && enforceProjectionLocalRoutes && !viewJurisdiction && jurisdiction)) {
        const authorities = sourceStageAuthorities(selectCompositionStageAuthorities(
          viewEntries, profile.landscapeId, scope, profile.compositionViewStage!,
        ))
        const materialized = materializeCompositionStageMembership(
          { targetGoalIds: visibleTargetAtomicGoalIds, visibleGoalIds: visibleAtomicGoalIds }, authorities,
        )
        invalidSourceStageAuthorityScopes.push(...materialized.errors.map(error => `${scopeLabel}: ${error}`))
        jurisdictionStageTargetAuthorityGoalIds = materialized.authority
          ? new Set(materialized.authority.targetGoalIds) : null
        jurisdictionStageVisibleAuthorityGoalIds = materialized.authority
          ? new Set(materialized.authority.visibleGoalIds) : null
        visibleTargetAtomicGoalIds.clear()
        materialized.projection.targetGoalIds.forEach(id => visibleTargetAtomicGoalIds.add(id))
        visibleAtomicGoalIds.clear()
        materialized.projection.visibleGoalIds.forEach(id => visibleAtomicGoalIds.add(id))
      }
      if (useCompiledJurisdiction && enforceProjectionLocalRoutes && !viewJurisdiction && jurisdiction) {
        // A jurisdiction-resolved national view gets its stage boundary and explicit
        // prerequisite-only support from the matching state view. State targets that
        // the national view does not itself expose are never imported as hidden path nodes.
        const jurisdictionViewEntries = profile.compositionViewStage !== 'CrossStage'
          ? selectCompositionStageAuthorities(viewEntries, profile.landscapeId,
            scope, profile.compositionViewStage!)
          : viewEntries.filter(({ view: jurisdictionView }) => {
          if (jurisdictionView.scope.jurisdiction !== jurisdiction) return false
          if (
            typeof view.scope.courseProfile === 'string'
            && jurisdictionView.scope.courseProfile !== view.scope.courseProfile
          ) return false
          if (
            typeof view.scope.durationModel === 'string'
            && jurisdictionView.scope.durationModel !== view.scope.durationModel
          ) return false
          return true
        })
        const authorityProjectionSets = profile.compositionViewStage !== 'CrossStage'
          ? sourceStageAuthorities(jurisdictionViewEntries)
          : jurisdictionViewEntries.map(({ file: authorityFile, view: authorityView }) => {
          const authorityScopeFilters = [authorityView.scope.courseProfile, authorityView.scope.durationModel]
            .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
          const targetGoalIds = collectRenderedAtomicGoalIdsFromCompositionView(
            landscape,
            authorityFile,
            authorityScopeFilters,
            false,
            profile.compositionViewStage,
            profile.motivationAnchorGoalIds,
            canonicalCatalog,
            profile.sharedGoalIds,
          )
          const visibleGoalIds = collectRenderedAtomicGoalIdsFromCompositionView(
            landscape,
            authorityFile,
            authorityScopeFilters,
            true,
            profile.compositionViewStage,
            profile.motivationAnchorGoalIds,
            canonicalCatalog,
            profile.sharedGoalIds,
          )
          removeGoalsOutsideCompiledProjection(targetGoalIds)
          removeGoalsOutsideCompiledProjection(visibleGoalIds)
          restrictForeignRouteSupport(visibleGoalIds, targetGoalIds,
            ownGoalIds, effectiveEdges, profile.motivationAnchorGoalIds)
          return { file: authorityFile, targetGoalIds, visibleGoalIds }
        })

        if (authorityProjectionSets.length === 0) {
          missingJurisdictionStageAuthorityScopes.push(scopeLabel)
        } else {
          nationalProjectionScopesUsingJurisdictionStageAuthority += 1
          const jurisdictionStageTargetGoalIds = new Set(authorityProjectionSets[0].targetGoalIds)
          const jurisdictionStageVisibleGoalIds = new Set(authorityProjectionSets[0].visibleGoalIds)
          const authoritySetsAgree = compositionStageAuthorityProjectionSetsAgree(authorityProjectionSets)
          if (!authoritySetsAgree) {
            ambiguousJurisdictionStageAuthorityScopes.push(
              `${scopeLabel}: ${authorityProjectionSets.map(({ file: authorityFile }) => toRepoPath(authorityFile)).join(', ')}`,
            )
            authorityProjectionSets.slice(1).forEach(({ targetGoalIds, visibleGoalIds }) => {
              Array.from(jurisdictionStageTargetGoalIds).forEach((goalId) => {
                if (!targetGoalIds.has(goalId)) jurisdictionStageTargetGoalIds.delete(goalId)
              })
              Array.from(jurisdictionStageVisibleGoalIds).forEach((goalId) => {
                if (!visibleGoalIds.has(goalId)) jurisdictionStageVisibleGoalIds.delete(goalId)
              })
            })
          }
          jurisdictionStageTargetAuthorityGoalIds = new Set(jurisdictionStageTargetGoalIds)
          jurisdictionStageVisibleAuthorityGoalIds = new Set(jurisdictionStageVisibleGoalIds)

          // A national/[Land] row is a compatibility audit: the actual learner
          // API selects the Land view directly. Materialize the same Land stage
          // against the explicit national full-view exposure boundary, rather
          // than intersecting two incompatible national and Land stage cuts.
          if (profile.landscapeId === CANONICAL_GYM_PHYSICS_LANDSCAPE_ID) {
            // In a Land, Sek I can require material from either later national
            // course. Keep every obligation of the audited course in that course.
            const ownSchedule = nationalTargets.get(view.viewId)
            const commonLower = profile.compositionViewStage === 'SekI' && ownSchedule !== undefined
            const nationalExposureFamily = viewEntries
              .filter(({ view: source }) => !source.scope.jurisdiction && source.scope.stage === 'CrossStage')
              .map(({ file: sourceFile, view: source }) => {
                const sourceFilters = [source.scope.courseProfile, source.scope.durationModel ?? scope.durationModel]
                  .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
                const targetGoalIds = collectRenderedAtomicGoalIdsFromCompositionView(
                  landscape, sourceFile, sourceFilters, false, 'CrossStage', profile.motivationAnchorGoalIds, canonicalCatalog, profile.sharedGoalIds,
                )
                const visibleGoalIds = collectRenderedAtomicGoalIdsFromCompositionView(
                  landscape, sourceFile, sourceFilters, true, 'CrossStage', profile.motivationAnchorGoalIds, canonicalCatalog, profile.sharedGoalIds,
                )
                // The Länder keep the older tasks that left the course without a Land. They still close the
                // goals both sides teach, so this row reads them as exposed wherever the Land stage holds them.
                for (const id of withdrawnNationalTasks) {
                  const task = goalById.get(id)
                  if (!task || !goalMatchesFilters(convertLearningGoal(task, { landscapeId: landscape.landscapeId }), sourceFilters)) continue
                  targetGoalIds.add(id)
                  visibleGoalIds.add(id)
                }
                removeGoalsOutsideCompiledProjection(targetGoalIds)
                removeGoalsOutsideCompiledProjection(visibleGoalIds)
                if (commonLower && scope.courseProfile && source.scope.courseProfile !== scope.courseProfile) {
                  // Neither a missing own-course assignment nor its preparation
                  // can be repaired from the other course during this audit.
                  for (const id of visibleGoalIds) {
                    if (ownSchedule.has(id)) visibleGoalIds.delete(id)
                  }
                  for (const id of targetGoalIds) {
                    const goal = goalById.get(id)
                    if (!visibleGoalIds.has(id) || !goal || !goalMatchesFilters(
                      convertLearningGoal(goal, { landscapeId: landscape.landscapeId }), scopeFilters,
                    )) targetGoalIds.delete(id)
                  }
                }
                restrictForeignRouteSupport(visibleGoalIds, targetGoalIds,
                  ownGoalIds, effectiveEdges, profile.motivationAnchorGoalIds)
                return { viewId: source.viewId, landscapeId: source.landscapeId, scope: source.scope, targetGoalIds, visibleGoalIds }
              })
            const materialized = materializeNationalStageProjection({
              landscapeId: landscape.landscapeId,
              scope: commonLower ? { ...view.scope, courseProfile: undefined } : view.scope,
              defaultProjection: { targetGoalIds: visibleTargetAtomicGoalIds, visibleGoalIds: visibleAtomicGoalIds },
              jurisdiction,
              sourceViewIds: PHYSICS_NATIONAL_STAGE_EXPOSURE_SOURCES[commonLower ? 'de-de-gym-seki-physics' : view.viewId] ?? [],
              nationalExposureFamily,
              stageAuthorities: authorityProjectionSets,
            })
            invalidNationalExposureFamilyScopes.push(...materialized.errors.map(error => `${scopeLabel}: ${error}`))
            const beforeTargets = new Set(visibleTargetAtomicGoalIds)
            nationalTargetAtomicGoalOccurrencesExcludedByJurisdictionStageAuthority += [...beforeTargets]
              .filter(id => !materialized.projection.targetGoalIds.has(id)).length
            nationalSelectedGoalOccurrencesExcludedByJurisdictionStageAuthority += [...beforeTargets]
              .filter(id => selectedGoalIds.has(id) && !materialized.projection.targetGoalIds.has(id)).length
            nationalStageTargetGoalOccurrencesMaterializedFromFullExposure += [...materialized.projection.targetGoalIds]
              .filter(id => !beforeTargets.has(id)).length
            nationalPrerequisiteOnlyGoalOccurrencesImportedByJurisdictionStageAuthority += [...materialized.projection.visibleGoalIds]
              .filter(id => !materialized.projection.targetGoalIds.has(id) && !visibleAtomicGoalIds.has(id)).length
            visibleTargetAtomicGoalIds.clear()
            materialized.projection.targetGoalIds.forEach(id => visibleTargetAtomicGoalIds.add(id))
            visibleAtomicGoalIds.clear()
            materialized.projection.visibleGoalIds.forEach(id => visibleAtomicGoalIds.add(id))
          } else {
            const prerequisiteOnlySupportGoalIds = new Set(
              Array.from(visibleAtomicGoalIds)
                .filter((goalId) => !visibleTargetAtomicGoalIds.has(goalId)),
            )
            const excludedTargetGoalIds = Array.from(visibleTargetAtomicGoalIds)
              .filter((goalId) => !jurisdictionStageTargetGoalIds.has(goalId))
            nationalTargetAtomicGoalOccurrencesExcludedByJurisdictionStageAuthority += excludedTargetGoalIds.length
            nationalSelectedGoalOccurrencesExcludedByJurisdictionStageAuthority += excludedTargetGoalIds
              .filter((goalId) => selectedGoalIds.has(goalId))
              .length
            const jurisdictionPrerequisiteOnlySupportGoalIds = Array.from(jurisdictionStageVisibleGoalIds)
              .filter((goalId) => !jurisdictionStageTargetGoalIds.has(goalId))
            nationalPrerequisiteOnlyGoalOccurrencesImportedByJurisdictionStageAuthority += (
              jurisdictionPrerequisiteOnlySupportGoalIds.length
            )
            excludedTargetGoalIds.forEach((goalId) => visibleTargetAtomicGoalIds.delete(goalId))
            visibleAtomicGoalIds.clear()
            visibleTargetAtomicGoalIds.forEach((goalId) => visibleAtomicGoalIds.add(goalId))
            prerequisiteOnlySupportGoalIds.forEach((goalId) => visibleAtomicGoalIds.add(goalId))
            jurisdictionPrerequisiteOnlySupportGoalIds.forEach((goalId) => visibleAtomicGoalIds.add(goalId))
          }
        }
      }
      // Explicit support-only assessment declarations have a separate scope
      // meaning in the Mathematics endpoint contract. Preserve those raw roles
      // while projection-local route paths use only actually required support.
      const declaredVisibleAtomicGoalIds = new Set(visibleAtomicGoalIds)
      const sourceLearningBasis = collectCompositionStageLearningBasis(visibleTargetAtomicGoalIds,
        effectiveEdges, profile.motivationAnchorGoalIds)
      if (enforceProjectionLocalRoutes && profile.compositionViewStage !== 'CrossStage') {
        restrictCompositionStageRouteSupport(visibleAtomicGoalIds, visibleTargetAtomicGoalIds,
          effectiveEdges, profile.motivationAnchorGoalIds)
      }
      if (enforceProjectionLocalRoutes) {
        visibleTargetAtomicGoalIds.forEach((goalId) => {
          if (!visibleAtomicGoalIds.has(goalId)) {
            throw new Error(`Route projection lost visible target ${goalId} in ${toRepoPath(file)}`)
          }
        })
      }
      const expectedTerminalGoalIds = scopedTerminalGoals
        // Endpoint obligations follow the authored course and duration in every
        // subject. Compiled country applicability alone does not imply either;
        // the expected set is still derived independently of visible endpoints.
        .filter((goal) => scopeFilters.length === 0
          || goalMatchesFilters(
            convertLearningGoal(goal, { landscapeId: landscape.landscapeId }),
            scopeFilters,
          ))
        // An explicit prerequisite-only exam is support, not a route endpoint.
        // A wholly missing exam still fails unless CPV-211's exact prerequisite
        // condition makes it inapplicable in this target projection.
        // Older tasks of the withdrawn list stay in the Länder. Without a Land the
        // independent national check above requires the closing task of each block instead.
        .filter(goal => !(withdrawnNationalTasks.has(goal.id) && isNationalCourseView(view)
          && !visibleTargetAtomicGoalIds.has(goal.id)))
        .filter((goal) => !mathSek1CurricularAtomicGoalIds
          || (jurisdictionStageTargetAuthorityGoalIds?.has(goal.id) && !explicitCourseSupportExclusions.has(goal.id)
            && !hasUnavailableCurricularAtomicAssessmentPrerequisite(goal,
              mathSek1CurricularAtomicGoalIds, visibleTargetAtomicGoalIds))
          || shouldRequireCanonicalMathSek1AssessmentEndpoint(
            goal,
            mathSek1CurricularAtomicGoalIds,
            declaredVisibleAtomicGoalIds,
            // Prerequisite applicability follows this actual course target
            // space. The independent endpoint-membership clause above must
            // not enroll a different course's curricular prerequisites here.
            visibleTargetAtomicGoalIds,
          ))
        .filter((goal) => !useCompiledJurisdiction
          || (!!jurisdiction && compiledJurisdictionsByGoalId.get(goal.id)?.has(jurisdiction)))
        // An explicit released endpoint is eligible, not universally enrolled.
        // If the task is not itself selected, its complete real prerequisite
        // and assessed-content demand must belong to this S→requires basis.
        // This check cannot import a missing exposed preparation atom.
        // The national check above requires the course's own tasks in each of its views.
        // A Land view that does not place one keeps its own endpoints and its complete route check.
        .filter((goal) => viewOwesCourseTask(goal.id, profile, viewJurisdiction, visibleTargetAtomicGoalIds))
        .filter((goal) => !explicitTerminalGoalIds.has(goal.id)
          || explicitAtomicEndpointApplies(goal, visibleTargetAtomicGoalIds, sourceLearningBasis,
            visibleTargetAtomicGoalIds.has(goal.id)))
        .filter((goal) => !enforceProjectionLocalAssessmentRequires
          || !jurisdictionStageTargetAuthorityGoalIds
          || jurisdictionStageTargetAuthorityGoalIds.has(goal.id))
        .filter((goal) => {
          const extendedData = goal.extendedData as Record<string, unknown> | undefined
          if (
            !enforceProjectionLocalAssessmentRequires
            || extendedData?.applicabilityFromRequires !== true
          ) return true
          const authoritativeSupportGoalIds = jurisdictionStageVisibleAuthorityGoalIds
            ?? visibleAtomicGoalIds
          return (goal.requires ?? [])
            .map((rawRef) => parseReference(rawRef, landscape.landscapeId))
            .filter((ref) => ref.landscapeId === landscape.landscapeId)
            .every((ref) => authoritativeSupportGoalIds.has(ref.goalId))
        })
        .filter((goal) => {
          if (!wholeBlockCourse) return true
          // An endpoint of such a course must assess an actual target in this projection.
          // A whole assessment may also assess prerequisite-only competencies;
          // those still need the separate, complete visible prerequisite checks.
          // Use the assessed contract, not requires: a prerequisite need not
          // itself be assessed. Missing coverage still fails its binding check.
          const assessedLocalGoalIds = (goal.examData?.coveredGoalIds ?? [])
            .map((rawRef) => parseReference(rawRef, landscape.landscapeId))
            .filter((ref) => ref.landscapeId === landscape.landscapeId)
            .map((ref) => ref.goalId)
          return assessedLocalGoalIds.length === 0
            || assessedLocalGoalIds.some((goalId) => visibleTargetAtomicGoalIds.has(goalId))
        })
        .map((goal) => goal.id)
      minRequiredTerminalAutonomyGoals = Math.min(
        minRequiredTerminalAutonomyGoals,
        expectedTerminalGoalIds.length,
      )
      maxRequiredTerminalAutonomyGoals = Math.max(
        maxRequiredTerminalAutonomyGoals,
        expectedTerminalGoalIds.length,
      )
      const actualTerminalGoalIds = terminalAutonomyGoals
        .map((goal) => goal.id)
        .filter((goalId) => visibleTargetAtomicGoalIds.has(goalId))
      const expectedSet = new Set(expectedTerminalGoalIds)
      const actualSet = new Set(actualTerminalGoalIds)
      const visibleExpectedTerminalGoalIds = expectedTerminalGoalIds.filter((goalId) => actualSet.has(goalId))
      const missingGoalIds = expectedTerminalGoalIds.filter((goalId) => !actualSet.has(goalId))
      const unexpectedGoalIds = actualTerminalGoalIds.filter((goalId) => !expectedSet.has(goalId))
      const missingTerminalPrerequisiteIds = enforceProjectionLocalRoutes
        ? visibleExpectedTerminalGoalIds
          .filter((terminalId) => {
            const extendedData = goalById.get(terminalId)?.extendedData as Record<string, unknown> | undefined
            const overrides = extendedData?.applicabilityOverrides as Record<string, unknown> | undefined
            return wholeBlockCourse
              || explicitTerminalGoalIds.has(terminalId)
              || Array.isArray(overrides?.jurisdiction)
              || (
                enforceProjectionLocalAssessmentRequires
                && extendedData?.applicabilityFromRequires === true
              )
          })
          .flatMap((terminalId) => {
            const terminalGoal = goalById.get(terminalId)
            return (terminalGoal?.requires ?? [])
              .map((rawRef) => parseReference(rawRef, landscape.landscapeId))
              .filter((ref) => ref.landscapeId === landscape.landscapeId)
              .map((ref) => ref.goalId)
              .filter((goalId) => !visibleAtomicGoalIds.has(goalId))
              .map((goalId) => `${terminalId}->${goalId}`)
          })
        : []
      // A whole material's declared assessed competencies cannot be licensed by
      // a single convenient prerequisite when other assessed competencies are
      // absent from its actual visible prerequisite route.
      const hasVisibleMaterialPrerequisitePath = createVisibleAtomicPathChecker(
        effectiveEdges,
        visibleAtomicGoalIds,
      )
      const terminalMaterialCoverageBindingIssues = enforceProjectionLocalRoutes
        && wholeBlockCourse
        ? actualTerminalGoalIds.flatMap((terminalId) => (
          goalById.get(terminalId)?.examData?.coveredGoalIds ?? []
        ).flatMap((rawRef) => {
          const ref = parseReference(rawRef, landscape.landscapeId)
          return ref.landscapeId !== landscape.landscapeId
            || !goalById.has(ref.goalId)
            || !visibleAtomicGoalIds.has(ref.goalId)
            || !hasVisibleMaterialPrerequisitePath(terminalId, ref.goalId)
            ? [`${terminalId}->${rawRef}`]
            : []
        }))
        : []
      const wholeMaterialPrerequisiteClosureIssues = enforceProjectionLocalRoutes
        && wholeBlockCourse
        ? actualTerminalGoalIds.flatMap((terminalId) => {
          let closure = wholeMaterialPrerequisiteClosureByTerminalId.get(terminalId)
          if (!closure) {
            closure = collectWholeMaterialPrerequisiteClosure(landscape, terminalId)
            wholeMaterialPrerequisiteClosureByTerminalId.set(terminalId, closure)
          }
          return [
            ...Array.from(closure.unresolvedReferences),
            ...Array.from(closure.atomicGoalIds).filter((goalId) => !visibleAtomicGoalIds.has(goalId)),
          ].map((ref) => `${terminalId}->${ref}`)
        })
        : []
      const visibleProfileSelectedGoals = selectedGoals.filter((goal) => visibleTargetAtomicGoalIds.has(goal.id))
      const visibleProjectedRouteTargetGoals = enforceProjectionLocalRoutes
        ? Array.from(visibleTargetAtomicGoalIds)
          .map((goalId) => goalById.get(goalId))
          .filter(isProjectedRouteTargetGoal)
        : visibleProfileSelectedGoals
      // The resolved composition projection is authoritative for learner-facing
      // target semantics. A profile selector may describe the global route lane,
      // but it must never hide an explicitly projected target from a local route
      // check merely because phase/tag metadata is missing or differs.
      const visibleSelectedGoals = visibleProjectedRouteTargetGoals
      const visibleProfileSelectedGoalIds = new Set(visibleProfileSelectedGoals.map((goal) => goal.id))
      const routeCheckedGoalIds = new Set(visibleSelectedGoals.map((goal) => goal.id))
      const projectedTargetsExcludedByProfileSelector = visibleProjectedRouteTargetGoals
        .filter((goal) => !visibleProfileSelectedGoalIds.has(goal.id))
      const projectedTargetsExcludedFromRouteChecks = visibleProjectedRouteTargetGoals
        .filter((goal) => !routeCheckedGoalIds.has(goal.id))
      const projectedTargetIdsExcludedByProfileSelector = new Set(
        projectedTargetsExcludedByProfileSelector.map((goal) => goal.id),
      )
      const hasVisibleEffectiveMotivationPath = createVisibleAtomicPathChecker(
        effectiveEdges,
        visibleAtomicGoalIds,
      )
      const hasVisibleDirectMotivationPath = createVisibleAtomicPathChecker(
        atomicDirectEdges,
        visibleAtomicGoalIds,
      )
      const hasVisibleReverseEffectivePath = createVisibleAtomicPathChecker(
        reverseEffectiveEdges,
        visibleAtomicGoalIds,
      )
      const hasVisibleReverseDirectPath = createVisibleAtomicPathChecker(
        reverseAtomicDirectEdges,
        visibleAtomicGoalIds,
      )
      const goalsMissingEffectiveMotivationRoute = enforceProjectionLocalRoutes
        ? visibleSelectedGoals.filter((goal) => !profile.motivationAnchorGoalIds.some(
          (anchorId) => hasVisibleEffectiveMotivationPath(goal.id, anchorId),
        ))
        : []
      const goalsMissingDirectMotivationRoute = enforceProjectionLocalRoutes
        ? visibleSelectedGoals.filter((goal) => !profile.motivationAnchorGoalIds.some(
          (anchorId) => hasVisibleDirectMotivationPath(goal.id, anchorId),
        ))
        : []
      const goalsMissingEffectiveTerminalRoute = enforceProjectionLocalRoutes
        ? visibleSelectedGoals.filter((goal) => !visibleExpectedTerminalGoalIds.some(
          (terminalId) => hasVisibleReverseEffectivePath(goal.id, terminalId),
        ))
        : []
      const goalsMissingDirectTerminalRoute = enforceProjectionLocalRoutes
        ? visibleSelectedGoals.filter((goal) => !visibleExpectedTerminalGoalIds.some(
          (terminalId) => hasVisibleReverseDirectPath(goal.id, terminalId),
        ))
        : []
      visibleSelectedAtomicGoalOccurrences += visibleSelectedGoals.length
      visibleProfileSelectedAtomicGoalOccurrences += visibleProfileSelectedGoals.length
      visibleProjectedRouteTargetGoalOccurrences += visibleProjectedRouteTargetGoals.length
      visibleProjectedRouteTargetGoalOccurrencesExcludedByProfileSelector += (
        projectedTargetsExcludedByProfileSelector.length
      )
      visibleProjectedRouteTargetGoalOccurrencesExcludedFromRouteChecks += (
        projectedTargetsExcludedFromRouteChecks.length
      )
      visibleSelectedGoalOccurrencesMissingEffectiveMotivationRoute += goalsMissingEffectiveMotivationRoute.length
      visibleSelectedGoalOccurrencesMissingDirectMotivationRoute += goalsMissingDirectMotivationRoute.length
      visibleSelectedGoalOccurrencesMissingEffectiveTerminalRoute += goalsMissingEffectiveTerminalRoute.length
      visibleSelectedGoalOccurrencesMissingDirectTerminalRoute += goalsMissingDirectTerminalRoute.length
      profileSelectorExcludedGoalOccurrencesMissingEffectiveMotivationRoute += goalsMissingEffectiveMotivationRoute
        .filter((goal) => projectedTargetIdsExcludedByProfileSelector.has(goal.id))
        .length
      profileSelectorExcludedGoalOccurrencesMissingDirectMotivationRoute += goalsMissingDirectMotivationRoute
        .filter((goal) => projectedTargetIdsExcludedByProfileSelector.has(goal.id))
        .length
      profileSelectorExcludedGoalOccurrencesMissingEffectiveTerminalRoute += goalsMissingEffectiveTerminalRoute
        .filter((goal) => projectedTargetIdsExcludedByProfileSelector.has(goal.id))
        .length
      profileSelectorExcludedGoalOccurrencesMissingDirectTerminalRoute += goalsMissingDirectTerminalRoute
        .filter((goal) => projectedTargetIdsExcludedByProfileSelector.has(goal.id))
        .length
      terminalPrerequisiteOccurrencesMissingFromProjection += missingTerminalPrerequisiteIds.length
      terminalMaterialCoveredGoalOccurrencesWithoutVisiblePrerequisitePath += terminalMaterialCoverageBindingIssues.length
      wholeMaterialPrerequisiteOccurrencesMissingFromProjection += wholeMaterialPrerequisiteClosureIssues.length
      goalsMissingEffectiveMotivationRoute.forEach((goal) => uniqueGoalsMissingEffectiveMotivationRoute.add(goal.id))
      goalsMissingDirectMotivationRoute.forEach((goal) => uniqueGoalsMissingDirectMotivationRoute.add(goal.id))
      goalsMissingEffectiveTerminalRoute.forEach((goal) => uniqueGoalsMissingEffectiveTerminalRoute.add(goal.id))
      goalsMissingDirectTerminalRoute.forEach((goal) => uniqueGoalsMissingDirectTerminalRoute.add(goal.id))
      projectedTargetsExcludedByProfileSelector.forEach((goal) => {
        uniqueProjectedRouteTargetsExcludedByProfileSelector.add(goal.id)
      })
      missingTerminalPrerequisiteIds.forEach((pair) => {
        uniqueTerminalPrerequisitesMissingFromProjection.add(pair.split('->')[1] ?? pair)
      })

      if ((enforceProjectionLocalRoutes || profile.compositionViewStage !== 'CrossStage')
        && matchingStageStructures.length !== 1) {
        invalidStageStructureScopes.push(
          `${scopeLabel}: expected 1 ${profile.compositionViewStage} structure, got ${matchingStageStructures.length}`,
        )
      }

      if (!profile.motivationAnchorGoalIds.every((goalId) => visibleAtomicGoalIds.has(goalId))) {
        missingMotivationScopes.push(scopeLabel)
      }
      if (expectedTerminalGoalIds.length === 0) {
        emptyExpectedTerminalScopes.push(scopeLabel)
      }
      if (missingGoalIds.length > 0) {
        missingTerminalScopes.push(`${scopeLabel}: ${missingGoalIds.join(', ')}`)
      }
      if (unexpectedGoalIds.length > 0) {
        unexpectedTerminalScopes.push(`${scopeLabel}: ${unexpectedGoalIds.join(', ')}`)
      }
      if (missingTerminalPrerequisiteIds.length > 0) {
        terminalPrerequisiteClosureScopes.push(`${scopeLabel}: ${missingTerminalPrerequisiteIds.join(', ')}`)
      }
      if (wholeMaterialPrerequisiteClosureIssues.length > 0) {
        wholeMaterialPrerequisiteClosureScopes.push(`${scopeLabel}: ${wholeMaterialPrerequisiteClosureIssues.join(', ')}`)
      }
      if (terminalMaterialCoverageBindingIssues.length > 0) {
        terminalMaterialCoverageBindingScopes.push(`${scopeLabel}: ${terminalMaterialCoverageBindingIssues.join(', ')}`)
      }
      if (goalsMissingEffectiveMotivationRoute.length > 0) {
        missingEffectiveMotivationRouteScopes.push(
          `${scopeLabel}: ${goalsMissingEffectiveMotivationRoute.map((goal) => goal.id).join(', ')}`,
        )
      }
      if (goalsMissingDirectMotivationRoute.length > 0) {
        missingDirectMotivationRouteScopes.push(
          `${scopeLabel}: ${goalsMissingDirectMotivationRoute.map((goal) => goal.id).join(', ')}`,
        )
      }
      if (goalsMissingEffectiveTerminalRoute.length > 0) {
        missingEffectiveTerminalRouteScopes.push(
          `${scopeLabel}: ${goalsMissingEffectiveTerminalRoute.map((goal) => goal.id).join(', ')}`,
        )
      }
      if (goalsMissingDirectTerminalRoute.length > 0) {
        missingDirectTerminalRouteScopes.push(
          `${scopeLabel}: ${goalsMissingDirectTerminalRoute.map((goal) => goal.id).join(', ')}`,
        )
      }
    })
  })

  const pass = viewFiles.length > 0
    && explicitTerminalConfigurationIssues.length === 0
    && evaluatedProjectionScopes > 0
    && terminalGoalsMissingCompiledApplicability.length === 0
    && invalidStageStructureScopes.length === 0
    && missingJurisdictionStageAuthorityScopes.length === 0
    && ambiguousJurisdictionStageAuthorityScopes.length === 0
    && invalidNationalExposureFamilyScopes.length === 0
    && invalidSourceStageAuthorityScopes.length === 0
    && missingMotivationScopes.length === 0
    && missingTerminalScopes.length === 0
    && unexpectedTerminalScopes.length === 0
    && emptyExpectedTerminalScopes.length === 0
    && terminalPrerequisiteClosureScopes.length === 0
    && terminalMaterialCoverageBindingScopes.length === 0
    && wholeMaterialPrerequisiteClosureScopes.length === 0
    && missingEffectiveMotivationRouteScopes.length === 0
    && missingDirectMotivationRouteScopes.length === 0
    && missingEffectiveTerminalRouteScopes.length === 0
    && missingDirectTerminalRouteScopes.length === 0
    && visibleProjectedRouteTargetGoalOccurrencesExcludedFromRouteChecks === 0

  return makeRule(
    'CQR-104',
    pass ? 'pass' : 'fail',
    pass
      ? enforceProjectionLocalRoutes
        ? 'Route endpoints are exactly visible and every visible selected goal stays on a visible atomic route from motivation to a terminal in every relevant learner-facing projection scope.'
        : 'Route endpoints are exactly visible in every relevant learner-facing projection scope.'
      : 'Route endpoints or projection-local routes are missing, unexpected, or not applicability-bound in at least one learner-facing projection scope.',
    {
      relevantCompositionViews: viewFiles.length,
      invalidExplicitTerminalConfigurations: explicitTerminalConfigurationIssues.length,
      evaluatedProjectionScopes,
      requiredMotivationAnchors: profile.motivationAnchorGoalIds.length,
      minimumRequiredTerminalAutonomyGoals: Number.isFinite(minRequiredTerminalAutonomyGoals)
        ? minRequiredTerminalAutonomyGoals
        : 0,
      requiredTerminalAutonomyGoals: maxRequiredTerminalAutonomyGoals,
      projectionScopesMissingMotivationAnchors: missingMotivationScopes.length,
      projectionScopesMissingTerminalAutonomyGoals: missingTerminalScopes.length,
      projectionScopesWithUnexpectedTerminalAutonomyGoals: unexpectedTerminalScopes.length,
      projectionScopesWithoutExpectedTerminalAutonomyGoals: emptyExpectedTerminalScopes.length,
      terminalGoalsMissingCompiledApplicability: terminalGoalsMissingCompiledApplicability.length,
      projectionScopesWithInvalidStageStructure: invalidStageStructureScopes.length,
      nationalProjectionScopesUsingJurisdictionStageAuthority,
      nationalProjectionScopesMissingJurisdictionStageAuthority: missingJurisdictionStageAuthorityScopes.length,
      nationalProjectionScopesWithAmbiguousJurisdictionStageAuthority: ambiguousJurisdictionStageAuthorityScopes.length,
      nationalTargetAtomicGoalOccurrencesExcludedByJurisdictionStageAuthority,
      nationalSelectedGoalOccurrencesExcludedByJurisdictionStageAuthority,
      nationalPrerequisiteOnlyGoalOccurrencesImportedByJurisdictionStageAuthority,
      nationalStageTargetGoalOccurrencesMaterializedFromFullExposure,
      nationalProjectionScopesWithInvalidExposureFamily: invalidNationalExposureFamilyScopes.length,
      projectionScopesWithInvalidSourceStageAuthority: invalidSourceStageAuthorityScopes.length,
      projectionScopesWithIncompleteExplicitTerminalPrerequisites: terminalPrerequisiteClosureScopes.length,
      explicitTerminalPrerequisiteOccurrencesMissingFromProjection: terminalPrerequisiteOccurrencesMissingFromProjection,
      projectionScopesWithIncompleteWholeMaterialCoverageBindings: terminalMaterialCoverageBindingScopes.length,
      wholeMaterialCoveredGoalOccurrencesWithoutVisiblePrerequisitePath: terminalMaterialCoveredGoalOccurrencesWithoutVisiblePrerequisitePath,
      projectionScopesWithIncompleteWholeMaterialPrerequisiteClosure: wholeMaterialPrerequisiteClosureScopes.length,
      wholeMaterialPrerequisiteOccurrencesMissingFromProjection,
      uniqueExplicitTerminalPrerequisitesMissingFromProjection: uniqueTerminalPrerequisitesMissingFromProjection.size,
      projectionLocalRouteChecksEnabled: enforceProjectionLocalRoutes ? 1 : 0,
      visibleSelectedAtomicGoalOccurrences,
      visibleProfileSelectedAtomicGoalOccurrences,
      visibleProjectedRouteTargetGoalOccurrences,
      visibleProjectedRouteTargetGoalOccurrencesExcludedByProfileSelector,
      uniqueProjectedRouteTargetsExcludedByProfileSelector: uniqueProjectedRouteTargetsExcludedByProfileSelector.size,
      visibleProjectedRouteTargetGoalOccurrencesExcludedFromRouteChecks,
      projectionScopesMissingEffectiveMotivationRoutes: missingEffectiveMotivationRouteScopes.length,
      projectionScopesMissingDirectMotivationRoutes: missingDirectMotivationRouteScopes.length,
      projectionScopesMissingEffectiveTerminalRoutes: missingEffectiveTerminalRouteScopes.length,
      projectionScopesMissingDirectTerminalRoutes: missingDirectTerminalRouteScopes.length,
      visibleSelectedGoalOccurrencesMissingEffectiveMotivationRoute,
      visibleSelectedGoalOccurrencesMissingDirectMotivationRoute,
      visibleSelectedGoalOccurrencesMissingEffectiveTerminalRoute,
      visibleSelectedGoalOccurrencesMissingDirectTerminalRoute,
      profileSelectorExcludedGoalOccurrencesMissingEffectiveMotivationRoute,
      profileSelectorExcludedGoalOccurrencesMissingDirectMotivationRoute,
      profileSelectorExcludedGoalOccurrencesMissingEffectiveTerminalRoute,
      profileSelectorExcludedGoalOccurrencesMissingDirectTerminalRoute,
      uniqueVisibleSelectedGoalsMissingEffectiveMotivationRoute: uniqueGoalsMissingEffectiveMotivationRoute.size,
      uniqueVisibleSelectedGoalsMissingDirectMotivationRoute: uniqueGoalsMissingDirectMotivationRoute.size,
      uniqueVisibleSelectedGoalsMissingEffectiveTerminalRoute: uniqueGoalsMissingEffectiveTerminalRoute.size,
      uniqueVisibleSelectedGoalsMissingDirectTerminalRoute: uniqueGoalsMissingDirectTerminalRoute.size,
    },
    [
      ...explicitTerminalConfigurationIssues,
      ...(viewFiles.length === 0 ? ['No relevant composition view found for configured route scope.'] : []),
      ...terminalGoalsMissingCompiledApplicability.map((goalId) => `Missing compiled applicability: ${goalId}`),
      ...invalidStageStructureScopes.map((scope) => `Invalid stage-local composition structure: ${scope}`),
      ...missingJurisdictionStageAuthorityScopes.map(
        (scope) => `Missing jurisdiction-specific stage-placement authority for national projection: ${scope}`,
      ),
      ...ambiguousJurisdictionStageAuthorityScopes.map(
        (scope) => `Ambiguous jurisdiction-specific stage-placement authority for national projection: ${scope}`,
      ),
      ...invalidNationalExposureFamilyScopes.map(scope => `Invalid national stage exposure family: ${scope}`),
      ...invalidSourceStageAuthorityScopes.map(scope => `Invalid source-stage membership authority: ${scope}`),
      ...missingMotivationScopes.map((scope) => `Missing motivation anchor(s): ${scope}`),
      ...emptyExpectedTerminalScopes.map((scope) => `No applicable terminal autonomy goal: ${scope}`),
      ...missingTerminalScopes.map((scope) => `Missing terminal autonomy goal(s): ${scope}`),
      ...unexpectedTerminalScopes.map((scope) => `Unexpected terminal autonomy goal(s): ${scope}`),
      ...missingEffectiveTerminalRouteScopes.map((scope) => `No projection-local effective terminal route: ${scope}`),
      ...missingDirectTerminalRouteScopes.map((scope) => `No projection-local direct terminal route: ${scope}`),
      ...missingEffectiveMotivationRouteScopes.map((scope) => `No projection-local effective motivation route: ${scope}`),
      ...missingDirectMotivationRouteScopes.map((scope) => `No projection-local direct motivation route: ${scope}`),
      ...terminalPrerequisiteClosureScopes.map((scope) => `Explicitly scoped terminal prerequisite(s) missing from projection: ${scope}`),
      ...terminalMaterialCoverageBindingScopes.map((scope) => `Incomplete whole-material competency binding: ${scope}`),
      ...wholeMaterialPrerequisiteClosureScopes.map((scope) => `Incomplete whole-material hard prerequisite closure: ${scope}`),
    ],
  )
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === 'string' && entry.trim().length > 0)
    : []
}

/** A complete paper requires only the opening of its stage: it draws on the whole course and covers no single goal completely. */
export function examReleaseCoverageIssues(goal: LearningGoal, openingIds: readonly string[] = []): string[] {
  if (!goal.examData) return ['missing examData']
  const completePaper = goal.requires?.length === 1 && openingIds.includes(goal.requires[0])
  const issues: string[] = []
  if (String(goal.examData.reviewStatus ?? '').trim().toLowerCase() !== 'released') {
    issues.push('reviewStatus is not released')
  }
  if (!completePaper && stringArray(goal.examData.coveredGoalIds).length === 0) {
    issues.push('missing coveredGoalIds')
  }
  if (stringArray(goal.examData.coveredStrands).length === 0) {
    issues.push('missing coveredStrands')
  }
  if (stringArray(goal.examData.demandLevels).length === 0) {
    issues.push('missing demandLevels')
  }
  return issues
}

export function evaluateRouteProfile(
  landscape: SkillLandscape,
  profile: RouteProfile,
  applicabilityCompilation: ApplicabilityCompilationResult,
  canonicalCatalog?: readonly SkillLandscape[],
  compositionViewFiles?: readonly string[],
): ScopeStatus {
  // Preserve the subject's selection predicates while resolving its real
  // prerequisites across the current catalog. This never authors a view role.
  const ownGoalIds = new Set([...landscape.goals.map(goal => goal.id), ...(profile.sharedGoalIds ?? [])])
  const sourceCatalog = canonicalCatalog ?? [landscape]
  if (canonicalCatalog) landscape = buildRouteCatalogContext(landscape, canonicalCatalog).landscape
  const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal]))
  const selectedGoals = landscape.goals.filter(goal => ownGoalIds.has(goal.id) && profile.goalSelector(goal))
  const effectiveEdges = buildEffectiveRequiresEdges(landscape)
  const reverseEffectiveEdges = buildReverseEdges(effectiveEdges)
  const atomicDirectEdges = buildAtomicDirectRequiresEdges(landscape)
  const reverseAtomicDirectEdges = buildReverseEdges(atomicDirectEdges)
  const hasEffectivePath = createPathChecker(effectiveEdges)
  const hasReverseEffectivePath = createPathChecker(reverseEffectiveEdges)
  const clusterTerminalAutonomyGoals = profile.terminalAutonomyClusterIds
    .flatMap((clusterId) => goalById.get(clusterId)?.contains ?? [])
    .map((goalId) => goalById.get(goalId))
    .filter((goal): goal is LearningGoal => !!goal)
    .filter((goal) => isAtomicGoal(goal) && !isMemoryGoal(goal))
  const explicitTerminals = resolveExplicitAtomicRouteEndpoints(profile.terminalAutonomyGoalIds ?? [], goalById,
    new Set(clusterTerminalAutonomyGoals.map(goal => goal.id)), ownGoalIds)
  const terminalAutonomyGoals = [...clusterTerminalAutonomyGoals, ...explicitTerminals.goals]
  const globalSelectedIds = new Set(selectedGoals.map(goal => goal.id))
  const globalLearningBasis = collectCompositionStageLearningBasis(new Set([
    ...globalSelectedIds, ...clusterTerminalAutonomyGoals.map(goal => goal.id),
  ]), effectiveEdges, profile.motivationAnchorGoalIds)
  // The lower course teaches some goals that are filed under the upper stage, and an upper-stage goal
  // it teaches early ends in a task with earlier subject knowledge. Both belong to the learner's basis.
  const inBasis = profile.routeSupport ?? profile.priorStageSupport
  if (inBasis) for (const goal of landscape.goals) if (ownGoalIds.has(goal.id) && inBasis(goal)) globalLearningBasis.add(goal.id)
  const terminalGoalIds = [...clusterTerminalAutonomyGoals, ...explicitTerminals.goals
    .filter(goal => explicitAtomicEndpointApplies(goal, globalSelectedIds, globalLearningBasis))].map(goal => goal.id)

  const missingEffectiveMotivation = selectedGoals.filter((goal) =>
    !profile.motivationAnchorGoalIds.some((anchorId) => hasEffectivePath(goal.id, anchorId)))
  const missingEffectiveTerminal = selectedGoals.filter((goal) =>
    !terminalGoalIds.some((terminalId) => hasReverseEffectivePath(goal.id, terminalId)))

  const { missingDirectMotivation, missingDirectTerminal, configurationIssues } = evaluateDirectAtomicRouteCoverage(landscape, {
    ...profile, goalSelector: goal => ownGoalIds.has(goal.id) && profile.goalSelector(goal),
  })

  const scopedClusterRequires = landscape.goals.filter((goal) =>
    ownGoalIds.has(goal.id) && !isAtomicGoal(goal) && profile.clusterSelector(goal) && (goal.requires?.length ?? 0) > 0)

  const terminalAutonomyGoalsWithoutExamData = terminalAutonomyGoals.filter((goal) => !goal.examData)
  const terminalAutonomyGoalsWithWeakExamData = terminalAutonomyGoals
    .map((goal) => ({ goal, issues: concreteExamReadinessIssues(goal).filter((issue) => issue !== 'missing examData') }))
    .filter((entry) => entry.issues.length > 0)
  const terminalAutonomyGoalsWithMissingReleaseCoverage = terminalAutonomyGoals
    .map((goal) => ({ goal, issues: examReleaseCoverageIssues(goal, profile.motivationAnchorGoalIds).filter((issue) => issue !== 'missing examData') }))
    .filter((entry) => entry.issues.length > 0)
  const routeEndpointCompositionVisibility = evaluateRouteEndpointCompositionVisibility(
    landscape,
    profile,
    selectedGoals,
    terminalAutonomyGoals,
    applicabilityCompilation,
    effectiveEdges,
    reverseEffectiveEdges,
    atomicDirectEdges,
    reverseAtomicDirectEdges,
    sourceCatalog,
    ownGoalIds,
    compositionViewFiles,
    explicitTerminals.issues,
  )

  const rules: RuleResult[] = [
    makeRule(
      'CQR-101',
      missingEffectiveMotivation.length === 0 && missingEffectiveTerminal.length === 0 ? 'pass' : 'fail',
      missingEffectiveMotivation.length === 0 && missingEffectiveTerminal.length === 0
        ? 'Effective route coverage is complete for the configured scope.'
        : 'Effective route coverage has missing route segments.',
      {
        selectedAtomicGoals: selectedGoals.length,
        missingMotivationPath: missingEffectiveMotivation.length,
        missingTerminalPath: missingEffectiveTerminal.length,
      },
      [
        ...missingEffectiveMotivation.map((goal) => `No effective motivation path: ${formatGoal(goal, goal.id)}`),
        ...missingEffectiveTerminal.map((goal) => `No effective terminal path: ${formatGoal(goal, goal.id)}`),
      ],
    ),
    makeRule(
      'CQR-102',
      configurationIssues.length === 0 && missingDirectMotivation.length === 0 && missingDirectTerminal.length === 0 ? 'pass' : 'warn',
      configurationIssues.length === 0 && missingDirectMotivation.length === 0 && missingDirectTerminal.length === 0
        ? 'Direct atomic route coverage is complete for the configured scope.'
        : 'Direct atomic route coverage still needs migration work.',
      {
        selectedAtomicGoals: selectedGoals.length,
        missingDirectMotivationPath: missingDirectMotivation.length,
        missingDirectTerminalPath: missingDirectTerminal.length,
      },
      [
        ...configurationIssues,
        ...missingDirectMotivation.map((goal) => `No direct atomic motivation path: ${formatGoal(goal, goal.id)}`),
        ...missingDirectTerminal.map((goal) => `No direct atomic terminal path: ${formatGoal(goal, goal.id)}`),
      ],
    ),
    makeRule(
      'CQR-103',
      scopedClusterRequires.length === 0 ? 'pass' : 'warn',
      scopedClusterRequires.length === 0
        ? 'No scoped cluster-level requires remain.'
        : `${scopedClusterRequires.length} scoped cluster-level requires remain.`,
      { scopedClusterRequires: scopedClusterRequires.length },
      scopedClusterRequires.map((goal) => `${formatGoal(goal, goal.id)} has ${goal.requires.length} requires`),
    ),
    ...(routeEndpointCompositionVisibility ? [routeEndpointCompositionVisibility] : []),
    makeRule(
      'CQR-201',
      terminalAutonomyGoalsWithoutExamData.length === 0 ? 'pass' : 'warn',
      terminalAutonomyGoalsWithoutExamData.length === 0
        ? 'All configured terminal autonomy goals have examData.'
        : `${terminalAutonomyGoalsWithoutExamData.length} terminal autonomy goal(s) lack examData.`,
      {
        terminalAutonomyGoals: terminalAutonomyGoals.length,
        terminalAutonomyGoalsWithExamData: terminalAutonomyGoals.length - terminalAutonomyGoalsWithoutExamData.length,
        terminalAutonomyGoalsWithoutExamData: terminalAutonomyGoalsWithoutExamData.length,
      },
      terminalAutonomyGoalsWithoutExamData.map((goal) => `Missing examData: ${formatGoal(goal, goal.id)}`),
    ),
    makeRule(
      'CQR-202',
      terminalAutonomyGoalsWithWeakExamData.length === 0 ? 'pass' : 'fail',
      terminalAutonomyGoalsWithWeakExamData.length === 0
        ? 'All terminal autonomy examData is concrete enough for hard exam mode.'
        : `${terminalAutonomyGoalsWithWeakExamData.length} terminal autonomy examData item(s) are placeholders or incomplete.`,
      {
        terminalAutonomyGoals: terminalAutonomyGoals.length,
        concreteExamData: terminalAutonomyGoals.length - terminalAutonomyGoalsWithWeakExamData.length,
        weakExamData: terminalAutonomyGoalsWithWeakExamData.length,
      },
      terminalAutonomyGoalsWithWeakExamData.map(({ goal, issues }) =>
        `Weak examData: ${formatGoal(goal, goal.id)} (${issues.join(', ')})`),
    ),
    makeRule(
      'CQR-203',
      terminalAutonomyGoalsWithMissingReleaseCoverage.length === 0 ? 'pass' : 'warn',
      terminalAutonomyGoalsWithMissingReleaseCoverage.length === 0
        ? 'All terminal autonomy examData has release and coverage metadata.'
        : `${terminalAutonomyGoalsWithMissingReleaseCoverage.length} terminal autonomy examData item(s) lack release or coverage metadata.`,
      {
        terminalAutonomyGoals: terminalAutonomyGoals.length,
        releasedCoverageCompleteExamData: terminalAutonomyGoals.length - terminalAutonomyGoalsWithMissingReleaseCoverage.length,
        releaseCoverageIncompleteExamData: terminalAutonomyGoalsWithMissingReleaseCoverage.length,
      },
      terminalAutonomyGoalsWithMissingReleaseCoverage.map(({ goal, issues }) =>
        `Incomplete exam release/coverage: ${formatGoal(goal, goal.id)} (${issues.join(', ')})`),
    ),
  ]

  return {
    scopeId: profile.profileId,
    label: profile.label,
    selectedAtomicGoals: selectedGoals.length,
    maturity: deriveScopeMaturity(rules, profile.compositionViewStage !== undefined),
    rules,
  }
}

function normalizeText(value: unknown): string {
  return String(value ?? '').normalize('NFKC').replace(/\s+/g, ' ').trim()
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`
  if (value && typeof value === 'object') {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, nested]) => `${JSON.stringify(key)}:${stableJson(nested)}`)
      .join(',')}}`
  }
  return JSON.stringify(value)
}

/**
 * The overview of all Gymnasium subjects has no atomic goal of its own. Its graph counts are sums over the subjects,
 * which every pull request with a new goal would change in the same line of the report.
 */
function withoutSumsOverSubjects(landscape: SkillLandscape, rule: RuleResult): RuleResult {
  if (landscape.goals.some(goal => !goal.contains?.length)) return rule
  const sums = ['goals', 'authoredRequires', 'effectiveRequires', 'crossLandscapeReferences']
  return { ...rule, metrics: Object.fromEntries(Object.entries(rule.metrics ?? {}).filter(([name]) => !sums.includes(name))) }
}

export function fingerprintGoal(goal: LearningGoal, ruleVersion: string): string {
  const payload = stableJson({
    ruleVersion,
    goalId: goal.id,
    shortKey: goal.shortKey ?? '',
    title: normalizeText(goal.title),
    titleEn: normalizeText((goal as { titleEn?: string }).titleEn),
    description: normalizeText(goal.description),
    descriptionEn: normalizeText((goal as { descriptionEn?: string }).descriptionEn),
    phase: normalizeText(goal.dimensionTags?.phase),
    area: normalizeText(goal.dimensionTags?.area),
    topicCode: normalizeText(goal.dimensionTags?.topicCode),
    nodeKind: normalizeText(goal.nodeKind),
  })
  return `sha256:${createHash('sha256').update(payload).digest('hex')}`
}

function collectScopeGoalIds(rootGoalIds: string[], goalById: Map<string, LearningGoal>): Set<string> {
  const result = new Set<string>()
  const visiting = new Set<string>()

  const visit = (goalId: string) => {
    if (result.has(goalId) || visiting.has(goalId)) return
    const goal = goalById.get(goalId)
    if (!goal) return
    visiting.add(goalId)
    result.add(goalId)
    goal.contains?.forEach(visit)
    visiting.delete(goalId)
  }

  rootGoalIds.forEach(visit)
  return result
}

function parseReviewRecords(path: string): { records: ReviewRecord[]; parseErrors: string[] } {
  if (!existsSync(path)) return { records: [], parseErrors: [`Missing review file: ${toRepoPath(path)}`] }

  const parseErrors: string[] = []
  const records = readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .map((line, index) => ({ line: line.trim(), lineNumber: index + 1 }))
    .filter(({ line }) => line.length > 0)
    .flatMap(({ line, lineNumber }) => {
      try {
        return [JSON.parse(line) as ReviewRecord]
      } catch (error) {
        parseErrors.push(`Line ${lineNumber}: ${(error as Error).message}`)
        return []
      }
  })
  return { records, parseErrors }
}

function parseMemoryCardReviewRecords(path: string): { records: MemoryCardReviewRecord[]; parseErrors: string[] } {
  if (!existsSync(path)) return { records: [], parseErrors: [`Missing review file: ${toRepoPath(path)}`] }

  const parseErrors: string[] = []
  const records = readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .map((line, index) => ({ line: line.trim(), lineNumber: index + 1 }))
    .filter(({ line }) => line.length > 0)
    .flatMap(({ line, lineNumber }) => {
      try {
        return [JSON.parse(line) as MemoryCardReviewRecord]
      } catch (error) {
        parseErrors.push(`Line ${lineNumber}: ${(error as Error).message}`)
        return []
      }
    })
  return { records, parseErrors }
}

function parseMemoryCardReviewCardRecords(path: string): { records: MemoryCardReviewCardRecord[]; parseErrors: string[] } {
  if (!existsSync(path)) return { records: [], parseErrors: [`Missing card review file: ${toRepoPath(path)}`] }

  const parseErrors: string[] = []
  const records = readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .map((line, index) => ({ line: line.trim(), lineNumber: index + 1 }))
    .filter(({ line }) => line.length > 0)
    .flatMap(({ line, lineNumber }) => {
      try {
        return [JSON.parse(line) as MemoryCardReviewCardRecord]
      } catch (error) {
        parseErrors.push(`Line ${lineNumber}: ${(error as Error).message}`)
        return []
      }
    })
  return { records, parseErrors }
}

function memoryDeckIdsFromGoal(goal: LearningGoal): string[] {
  return (goal.tags ?? [])
    .filter((tag) => tag.startsWith('srs-deck:'))
    .map((tag) => tag.slice('srs-deck:'.length))
    .filter(Boolean)
}

function memoryVocabularySources(goal: LearningGoal): string[] {
  const extendedData = (goal as { extendedData?: Record<string, unknown> }).extendedData
  if (!extendedData) return []
  return [extendedData.vocabularySource, extendedData.vocabularySourceEn]
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
}

function resolveVocabularySourcePath(source: string): string {
  if (source.startsWith('/data/')) {
    return resolve(repoRoot, 'app/public', source.replace(/^\//, ''))
  }
  return resolve(repoRoot, source.replace(/^\//, ''))
}

function isPrimaryMemoryDeckSource(source: string): boolean {
  return !/(^|[._-])en(?=\.json$|[._-])/i.test(source)
}

function fingerprintMemoryCard(card: MemoryDeckCard, ruleVersion: string): string {
  const payload = stableJson({
    ruleVersion,
    deckId: card.deckId,
    cardId: card.cardId,
    front: card.front,
    back: card.back,
    category: card.category,
    tags: card.tags,
  })
  return `sha256:${createHash('sha256').update(payload).digest('hex')}`
}

function memoryCardKey(deckId: string, cardId: string): string {
  return `${deckId}::${cardId}`
}

interface MemoryDeckEvidence {
  memoryGoalIds: Set<string>
  deckIdsByMemoryGoalId: Map<string, Set<string>>
  knownDeckIds: Set<string>
  deckFiles: number
  cardRows: number
  primaryCards: MemoryDeckCard[]
  errors: string[]
}

interface MemoryDeckCard {
  deckId: string
  cardId: string
  source: string
  front: string
  back: string
  category: string
  tags: string[]
}

interface MemoryVisibilityReport {
  scopes: number
  checkedMemoryRequiredGoals: number
  missingVisibleMemoryGoals: number
  errors: string[]
}

function collectMemoryDeckEvidence(landscape: SkillLandscape): MemoryDeckEvidence {
  const evidence: MemoryDeckEvidence = {
    memoryGoalIds: new Set(),
    deckIdsByMemoryGoalId: new Map(),
    knownDeckIds: new Set(),
    deckFiles: 0,
    cardRows: 0,
    primaryCards: [],
    errors: [],
  }

  landscape.goals.filter(isMemoryGoal).forEach((goal) => {
    evidence.memoryGoalIds.add(goal.id)
    const deckIds = new Set(memoryDeckIdsFromGoal(goal))
    memoryVocabularySources(goal).forEach((source) => {
      const sourcePath = resolveVocabularySourcePath(source)
      if (!existsSync(sourcePath)) {
        evidence.errors.push(`${formatGoal(goal, goal.id)}: missing deck file ${source}`)
        return
      }
      try {
        const parsed = loadJson<{ deckId?: unknown, cards?: unknown[] }>(sourcePath)
        evidence.deckFiles += 1
        if (typeof parsed.deckId !== 'string' || parsed.deckId.trim().length === 0) {
          evidence.errors.push(`${formatGoal(goal, goal.id)}: deck file ${source} has no deckId`)
        } else {
          deckIds.add(parsed.deckId)
        }
        if (!Array.isArray(parsed.cards)) {
          evidence.errors.push(`${formatGoal(goal, goal.id)}: deck file ${source} has no cards array`)
        } else {
          evidence.cardRows += parsed.cards.length
          if (typeof parsed.deckId === 'string' && parsed.deckId.trim().length > 0 && isPrimaryMemoryDeckSource(source)) {
            parsed.cards.forEach((card, index) => {
              if (!card || typeof card !== 'object') {
                evidence.errors.push(`${formatGoal(goal, goal.id)}: deck file ${source} card ${index + 1} is not an object`)
                return
              }
              const row = card as Record<string, unknown>
              const cardId = typeof row.id === 'string' ? row.id.trim() : ''
              if (!cardId) {
                evidence.errors.push(`${formatGoal(goal, goal.id)}: deck file ${source} card ${index + 1} has no id`)
                return
              }
              evidence.primaryCards.push({
                deckId: parsed.deckId,
                cardId,
                source,
                front: normalizeText(row.front),
                back: normalizeText(row.back),
                category: normalizeText(row.category),
                tags: Array.isArray(row.tags) ? row.tags.map((tag) => normalizeText(tag)).filter(Boolean) : [],
              })
            })
          }
        }
      } catch (error) {
        evidence.errors.push(`${formatGoal(goal, goal.id)}: cannot parse deck file ${source}: ${(error as Error).message}`)
      }
    })
    if (deckIds.size === 0) {
      evidence.errors.push(`${formatGoal(goal, goal.id)}: memory goal has no srs-deck tag or readable deck file`)
    }
    evidence.deckIdsByMemoryGoalId.set(goal.id, deckIds)
    deckIds.forEach((deckId) => evidence.knownDeckIds.add(deckId))
  })

  return evidence
}

function collectCompositionViewVisibleGoalIds(
  viewPath: string,
  goalById: Map<string, LearningGoal>,
): { visibleGoalIds: Set<string>; errors: string[] } {
  const errors: string[] = []
  const visibleGoalIds = new Set<string>()
  let lentGoalIds: ReadonlySet<string> = new Set()
  const absoluteViewPath = resolve(repoRoot, viewPath)
  if (!existsSync(absoluteViewPath)) {
    return {
      visibleGoalIds,
      errors: [`Composition view missing: ${viewPath}`],
    }
  }

  const addSubtree = (goalId: string, visiting = new Set<string>()) => {
    if (visibleGoalIds.has(goalId) || visiting.has(goalId)) return
    const goal = goalById.get(goalId)
    if (!goal) {
      errors.push(`${viewPath}: references missing goal ${goalId}`)
      return
    }
    visiting.add(goalId)
    visibleGoalIds.add(goalId)
    ;(goal.contains ?? []).forEach((childId) => addSubtree(childId, visiting))
    visiting.delete(goalId)
  }

  const visitNode = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const row = node as {
      kind?: unknown
      goalId?: unknown
      projectionRole?: unknown
      children?: unknown
    }
    if (row.projectionRole === 'prerequisiteOnly') return
    if (row.kind === 'canonicalSubtree') {
      if (typeof row.goalId === 'string' && row.goalId.trim()) {
        addSubtree(row.goalId)
      } else {
        errors.push(`${viewPath}: canonicalSubtree without goalId`)
      }
      return
    }
    if (row.kind === 'goalEntry') {
      if (typeof row.goalId === 'string' && row.goalId.trim()) {
        if (goalById.has(row.goalId)) {
          visibleGoalIds.add(row.goalId)
        } else if (!lentGoalIds.has(row.goalId)) {
          errors.push(`${viewPath}: goalEntry references missing goal ${row.goalId}`)
        }
      } else {
        errors.push(`${viewPath}: goalEntry without goalId`)
      }
      return
    }
    if (Array.isArray(row.children)) {
      row.children.forEach(visitNode)
    }
  }

  try {
    const parsed = loadJson<Partial<Pick<CompositionView, 'rootNodes' | 'scope' | 'viewId' | 'landscapeId'>>>(absoluteViewPath)
    if (!Array.isArray(parsed.rootNodes)) {
      errors.push(`${viewPath}: rootNodes must be an array`)
      return { visibleGoalIds, errors }
    }
    lentGoalIds = lendingSubjectGoalIds(repoRoot, parsed.landscapeId)
    parsed.rootNodes.forEach(visitNode)
    const { targetGoalIds } = collectCompositionProjectionRoleGoalIds(parsed.rootNodes, goalById)
    // Match the reviewed learner scope used by the standalone Memory check.
    const admitted = admittedNationalGoalIds(parsed)
    visibleGoalIds.clear()
    targetGoalIds.forEach((goalId) => {
      const goal = goalById.get(goalId)
      if (goal && (admitted.has(goalId) || goalMatchesFilters(goal, parsed.scope?.courseProfile))) visibleGoalIds.add(goalId)
    })
  } catch (error) {
    errors.push(`${viewPath}: cannot parse composition view (${(error as Error).message})`)
  }

  return { visibleGoalIds, errors }
}

export function collectMemoryVisibilityReport(
  config: MemoryCardReviewConfig,
  goalById: Map<string, LearningGoal>,
  currentRecords: MemoryCardReviewRecord[],
): MemoryVisibilityReport {
  const report: MemoryVisibilityReport = {
    scopes: 0,
    checkedMemoryRequiredGoals: 0,
    missingVisibleMemoryGoals: 0,
    errors: [],
  }
  const configuredScopes = Array.isArray(config.visibilityScopes) ? config.visibilityScopes : []
  const memoryRequiredRecords = currentRecords.filter((record) => record.status === 'memory_required')
  const coveredMemoryRequiredGoalIds = new Set<string>()
  const visibleMemoryGoalIdsAcrossScopes = new Set<string>()

  if (config.visibilityScopes !== undefined && !Array.isArray(config.visibilityScopes)) {
    report.errors.push(`${config.reviewId}: visibilityScopes must be an array`)
  }
  if (
    config.visibilityScopeCoverageRequired !== undefined
    && typeof config.visibilityScopeCoverageRequired !== 'boolean'
  ) {
    report.errors.push(`${config.reviewId}: visibilityScopeCoverageRequired must be a boolean`)
  }
  if (config.visibilityScopeCoverageRequired === true && configuredScopes.length === 0) {
    report.errors.push(
      `${config.reviewId}: visibilityScopeCoverageRequired requires at least one visibilityScopes entry`,
    )
  }

  configuredScopes.forEach((scope, index) => {
    if (!scope || typeof scope.label !== 'string' || !scope.label.trim()) {
      report.errors.push(`${config.reviewId}: visibilityScopes[${index}].label must be a non-empty string`)
      return
    }
    if (typeof scope.viewPath !== 'string' || !scope.viewPath.trim()) {
      report.errors.push(`${config.reviewId}: visibilityScopes[${index}].viewPath must be a non-empty string`)
      return
    }
    report.scopes += 1
    const { visibleGoalIds, errors } = collectCompositionViewVisibleGoalIds(scope.viewPath, goalById)
    const visibleMemoryGoalIds = new Set(Array.from(visibleGoalIds)
      .filter((goalId) => {
        const goal = goalById.get(goalId)
        return !!goal && isMemoryGoal(goal)
      }))
    visibleMemoryGoalIds.forEach((goalId) => visibleMemoryGoalIdsAcrossScopes.add(goalId))
    const memoryRequiredInView = memoryRequiredRecords
      .filter((record) => visibleGoalIds.has(record.goalId))
    memoryRequiredInView.forEach((record) => coveredMemoryRequiredGoalIds.add(record.goalId))
    const missingVisibleMemoryGoalRecords = memoryRequiredInView
      .filter((record) => !(record.memoryGoalIds ?? []).some((memoryGoalId) => visibleMemoryGoalIds.has(memoryGoalId)))

    errors.forEach((error) => report.errors.push(`${config.reviewId}: ${error}`))
    missingVisibleMemoryGoalRecords.forEach((record) => {
      report.errors.push(
        `${config.reviewId}: ${scope.label}: ${formatGoal(goalById.get(record.goalId), record.goalId)} is visible, but none of its referenced memoryGoalIds is visible in ${scope.viewPath}`,
      )
    })
    report.checkedMemoryRequiredGoals += memoryRequiredInView.length
    report.missingVisibleMemoryGoals += missingVisibleMemoryGoalRecords.length
  })

  if (config.visibilityScopeCoverageRequired === true) {
    memoryRequiredRecords
      .filter((record) => !coveredMemoryRequiredGoalIds.has(record.goalId))
      .forEach((record) => report.errors.push(
        `${config.reviewId}: visibility coverage required: ${formatGoal(goalById.get(record.goalId), record.goalId)} is not visible in any configured scope`,
      ))
    const referencedMemoryGoalIds = new Set(memoryRequiredRecords
      .flatMap((record) => record.memoryGoalIds ?? []))
    referencedMemoryGoalIds.forEach((memoryGoalId) => {
      if (!visibleMemoryGoalIdsAcrossScopes.has(memoryGoalId)) {
        report.errors.push(
          `${config.reviewId}: visibility coverage required: referenced memory goal ${formatGoal(goalById.get(memoryGoalId), memoryGoalId)} is not visible in any configured scope`,
        )
      }
    })
  }

  return report
}

const memoryCardReviewStatuses: MemoryCardReviewStatus[] = [
  'no_memory_needed',
  'memory_required',
  'needs_developer_review',
]

const memoryCardReviewCardStatuses: MemoryCardReviewCardStatus[] = [
  'kept',
  'remove',
  'needs_developer_review',
]

function validateMemoryCardRecordShape(
  record: MemoryCardReviewRecord,
  config: MemoryCardReviewConfig,
  goalById: Map<string, LearningGoal>,
  deckEvidence: MemoryDeckEvidence,
): string[] {
  const errors: string[] = []
  if (record.schemaVersion !== 1) errors.push(`${record.goalId}: schemaVersion must be 1`)
  if (record.reviewId !== config.reviewId) errors.push(`${record.goalId}: reviewId does not match ${config.reviewId}`)
  if (record.ruleVersion !== config.ruleVersion) errors.push(`${record.goalId}: ruleVersion does not match ${config.ruleVersion}`)
  if (record.landscapeId !== config.landscapeId) errors.push(`${record.goalId}: landscapeId does not match ${config.landscapeId}`)
  if (!memoryCardReviewStatuses.includes(record.status)) {
    errors.push(`${record.goalId}: status ${String(record.status)} is not supported`)
  }
  if (!record.reason?.trim()) errors.push(`${record.goalId}: reason is required`)

  const memoryGoalIds = record.memoryGoalIds ?? []
  const deckIds = record.deckIds ?? []
  if (record.status === 'no_memory_needed') {
    if (record.memoryUseful !== false) errors.push(`${record.goalId}: no_memory_needed requires memoryUseful false`)
    if (memoryGoalIds.length > 0 || deckIds.length > 0) {
      errors.push(`${record.goalId}: no_memory_needed must not reference memory goals or decks`)
    }
  }
  if (record.status === 'memory_required') {
    if (record.memoryUseful !== true) errors.push(`${record.goalId}: memory_required requires memoryUseful true`)
    if (memoryGoalIds.length === 0) errors.push(`${record.goalId}: memory_required requires at least one memoryGoalId`)
    if (deckIds.length === 0) errors.push(`${record.goalId}: memory_required requires at least one deckId`)
  }
  if (record.status === 'needs_developer_review' && record.memoryUseful !== null) {
    errors.push(`${record.goalId}: needs_developer_review requires memoryUseful null`)
  }

  memoryGoalIds.forEach((memoryGoalId) => {
    const memoryGoal = goalById.get(memoryGoalId)
    if (!memoryGoal || !isMemoryGoal(memoryGoal)) {
      errors.push(`${record.goalId}: memoryGoalId ${memoryGoalId} does not reference a memory goal`)
    }
  })

  deckIds.forEach((deckId) => {
    if (!deckEvidence.knownDeckIds.has(deckId)) {
      errors.push(`${record.goalId}: deckId ${deckId} is not exposed by any memory goal deck`)
      return
    }
    const linkedByReferencedGoal = memoryGoalIds.some((memoryGoalId) =>
      deckEvidence.deckIdsByMemoryGoalId.get(memoryGoalId)?.has(deckId) === true)
    if (memoryGoalIds.length > 0 && !linkedByReferencedGoal) {
      errors.push(`${record.goalId}: deckId ${deckId} is not exposed by the referenced memoryGoalIds`)
    }
  })

  return errors
}

function validateMemoryCardReviewCardRecordShape(
  record: MemoryCardReviewCardRecord,
  config: MemoryCardReviewConfig,
  goalById: Map<string, LearningGoal>,
  currentGoalRecordsById: Map<string, MemoryCardReviewRecord>,
): string[] {
  const errors: string[] = []
  if (record.schemaVersion !== 1) errors.push(`${record.deckId}/${record.cardId}: schemaVersion must be 1`)
  if (record.reviewId !== config.reviewId) errors.push(`${record.deckId}/${record.cardId}: reviewId does not match ${config.reviewId}`)
  if (record.ruleVersion !== config.ruleVersion) errors.push(`${record.deckId}/${record.cardId}: ruleVersion does not match ${config.ruleVersion}`)
  if (record.landscapeId !== config.landscapeId) errors.push(`${record.deckId}/${record.cardId}: landscapeId does not match ${config.landscapeId}`)
  if (!memoryCardReviewCardStatuses.includes(record.status)) {
    errors.push(`${record.deckId}/${record.cardId}: status ${String(record.status)} is not supported`)
  }
  if (!record.reason?.trim()) errors.push(`${record.deckId}/${record.cardId}: reason is required`)

  const originGoalIds = record.originGoalIds ?? []
  if (record.status === 'kept') {
    if (record.necessary !== true) errors.push(`${record.deckId}/${record.cardId}: kept requires necessary true`)
    if (originGoalIds.length === 0) errors.push(`${record.deckId}/${record.cardId}: kept requires at least one originGoalId`)
  }
  if (record.status === 'remove') {
    if (record.necessary !== false) errors.push(`${record.deckId}/${record.cardId}: remove requires necessary false`)
  }
  if (record.status === 'needs_developer_review' && record.necessary !== null) {
    errors.push(`${record.deckId}/${record.cardId}: needs_developer_review requires necessary null`)
  }

  originGoalIds.forEach((goalId) => {
    const goal = goalById.get(goalId)
    if (!goal || !isAtomicGoal(goal) || !isMemoryCardReviewRelevantGoal(goal)) {
      errors.push(`${record.deckId}/${record.cardId}: originGoalId ${goalId} does not reference an ordinary atomic review goal`)
      return
    }
    const goalRecord = currentGoalRecordsById.get(goalId)
    if (!goalRecord || goalRecord.status !== 'memory_required') {
      errors.push(`${record.deckId}/${record.cardId}: originGoalId ${goalId} is not currently marked memory_required`)
    }
    if (record.status === 'kept' && !(goalRecord?.deckIds ?? []).includes(record.deckId)) {
      errors.push(`${record.deckId}/${record.cardId}: originGoalId ${goalId} does not reference deck ${record.deckId}`)
    }
  })

  return errors
}

export function evaluateSemanticAtomicity(landscape: SkillLandscape, configs: ReviewConfig[]): RuleResult {
  if (configs.length === 0) {
    return makeRule('CQR-301', 'not_configured', 'No semantic atomicity review config is registered for this curriculum.')
  }

  const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal]))
  let leafGoals = 0
  let atomic = 0
  let needsDeveloperReview = 0
  let nonAtomic = 0
  let missing = 0
  let stale = 0
  let obsolete = 0
  let invalidReviewRecords = 0
  let parseErrorCount = 0
  let duplicateReviewRecords = 0
  const details: string[] = []

  configs.forEach((config) => {
    const scopeGoalIds = Array.isArray(config.scope.leafGoalIds) && config.scope.leafGoalIds.length > 0
      ? new Set(config.scope.leafGoalIds)
      : collectScopeGoalIds(config.scope.rootGoalIds ?? [], goalById)
    const scopedLeafGoals = Array.from(scopeGoalIds)
      .map((goalId) => goalById.get(goalId))
      .filter((goal): goal is LearningGoal => !!goal && isAtomicGoal(goal) && isSemanticAtomicityRelevantGoal(goal))
    const scopedLeafGoalIds = new Set(scopedLeafGoals.map((goal) => goal.id))
    const fingerprintsByGoalId = new Map(scopedLeafGoals.map((goal) => [goal.id, fingerprintGoal(goal, config.ruleVersion)]))
    const reviewPath = resolve(repoRoot, config.reviewPath)
    const { records, parseErrors } = parseReviewRecords(reviewPath)
    parseErrorCount += parseErrors.length
    const validRecords = records.filter((record) => {
      const errors = validateSemanticAtomicityRecordShape(record, config)
      if (errors.length === 0) return true
      invalidReviewRecords += 1
      errors.forEach((issue) => details.push(`${config.reviewId}: ${issue}`))
      return false
    })
    const recordsByGoalId = new Map<string, ReviewRecord>()
    validRecords.forEach((record) => {
      if (recordsByGoalId.has(record.goalId)) {
        duplicateReviewRecords += 1
        details.push(`${config.reviewId}: duplicate review record for ${record.goalId}`)
      }
      recordsByGoalId.set(record.goalId, record)
    })

    leafGoals += scopedLeafGoals.length
    parseErrors.forEach((issue) => details.push(`${config.reviewId}: ${issue}`))

    scopedLeafGoals.forEach((goal) => {
      const record = recordsByGoalId.get(goal.id)
      if (!record) {
        missing += 1
        if (details.length < 20) details.push(`${config.reviewId}: missing ${formatGoal(goal, goal.id)}`)
        return
      }
      const expectedFingerprint = fingerprintsByGoalId.get(goal.id)
      if (record.fingerprint !== expectedFingerprint) {
        stale += 1
        if (details.length < 20) details.push(`${config.reviewId}: stale ${formatGoal(goal, goal.id)}`)
        return
      }
      if (record.status === 'atomic') atomic += 1
      if (record.status === 'needs_developer_review') needsDeveloperReview += 1
      if (record.status === 'non_atomic') nonAtomic += 1
    })

    validRecords.forEach((record) => {
      if (!scopedLeafGoalIds.has(record.goalId)) obsolete += 1
    })
  })

  const invalidInputs = invalidReviewRecords + parseErrorCount + duplicateReviewRecords
  const unresolved = missing + stale + needsDeveloperReview + nonAtomic + obsolete + invalidInputs
  return makeRule(
    'CQR-301',
    invalidInputs > 0 ? 'fail' : unresolved === 0 ? 'pass' : 'warn',
    unresolved === 0
      ? 'Semantic atomicity review ledgers are current and fully accepted.'
      : 'Semantic atomicity review still has missing, stale, invalid, or unresolved entries.',
    {
      configs: configs.length,
      leafGoals,
      atomic,
      needsDeveloperReview,
      nonAtomic,
      missing,
      stale,
      obsolete,
      ...(invalidInputs > 0 ? { invalidReviewRecords, parseErrors: parseErrorCount, duplicateReviewRecords } : {}),
    },
    details,
  )
}

interface ActiveDeepUnderstandingReviewConfigs {
  semanticAtomicityConfigPaths: string[]
  memoryReviewConfigPath: string
}

// The rollout registry selects current review evidence; versioned predecessors remain on disk as history.
function readActiveDeepUnderstandingReviewConfigs(): Map<string, ActiveDeepUnderstandingReviewConfigs> {
  const registry = loadJson<{
    subjects: Array<{
      landscapePath: string
      semanticAtomicityConfigPath?: string
      semanticAtomicityConfigPaths?: string[]
      memoryReviewConfigPath: string
    }>
  }>(deepUnderstandingRegistryPath)
  const activeByLandscapeId = new Map<string, ActiveDeepUnderstandingReviewConfigs>()
  for (const subject of registry.subjects) {
    const landscape = loadJson<SkillLandscape>(resolve(repoRoot, subject.landscapePath))
    const semanticAtomicityConfigPaths = [
      ...(subject.semanticAtomicityConfigPath ? [subject.semanticAtomicityConfigPath] : []),
      ...(subject.semanticAtomicityConfigPaths ?? []),
    ]
    if (semanticAtomicityConfigPaths.length === 0 || !subject.memoryReviewConfigPath) {
      throw new Error(`Incomplete active review config for ${landscape.landscapeId}`)
    }
    if (activeByLandscapeId.has(landscape.landscapeId)) {
      throw new Error(`Duplicate active review config for ${landscape.landscapeId}`)
    }
    activeByLandscapeId.set(landscape.landscapeId, {
      semanticAtomicityConfigPaths,
      memoryReviewConfigPath: subject.memoryReviewConfigPath,
    })
  }
  return activeByLandscapeId
}

function readSemanticConfigs(): Map<string, ReviewConfig[]> {
  const configsByLandscapeId = new Map<string, ReviewConfig[]>()
  const activeByLandscapeId = readActiveDeepUnderstandingReviewConfigs()
  for (const [landscapeId, active] of activeByLandscapeId) {
    const configs = active.semanticAtomicityConfigPaths.map((configPath) => {
      const config = loadJson<ReviewConfig>(resolve(repoRoot, configPath))
      if (config.landscapeId !== landscapeId) {
        throw new Error(`Active semantic-atomicity review config has wrong landscape ID: ${configPath}`)
      }
      return config
    })
    configsByLandscapeId.set(landscapeId, configs)
  }
  collectFiles(semanticAtomicityRoot, (fileName) => /\.config\.json$/i.test(fileName)).forEach((file) => {
    const config = loadJson<ReviewConfig>(file)
    if (activeByLandscapeId.has(config.landscapeId)) return
    const existing = configsByLandscapeId.get(config.landscapeId) ?? []
    existing.push(config)
    configsByLandscapeId.set(config.landscapeId, existing)
  })
  return configsByLandscapeId
}

function evaluateMemoryCardReview(landscape: SkillLandscape, configs: MemoryCardReviewConfig[]): RuleResult {
  if (configs.length === 0) {
    return makeRule('CQR-302', 'not_configured', 'No memory-card review config is registered for this curriculum.')
  }

  const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal]))
  const deckEvidence = collectMemoryDeckEvidence(landscape)
  let reviewedGoals = 0
  let noMemoryNeeded = 0
  let memoryRequired = 0
  let needsDeveloperReview = 0
  let missing = 0
  let stale = 0
  let obsolete = 0
  let duplicateRecords = 0
  let invalidRecords = 0
  let primaryCards = 0
  let keptCards = 0
  let cardsMarkedRemove = 0
  let cardNeedsDeveloperReview = 0
  let missingCardReviews = 0
  let staleCardReviews = 0
  let obsoleteCardReviews = 0
  let duplicateCardReviewRecords = 0
  let invalidCardReviewRecords = 0
  let untracedMemoryRequiredGoals = 0
  let visibilityScopes = 0
  let visibilityCheckedMemoryRequiredGoals = 0
  let visibilityMissingVisibleMemoryGoals = 0
  let visibilityErrors = 0
  const tracedMemoryGoalIds = new Set<string>()
  const scopedMemoryGoalIds = new Set<string>()
  const details: string[] = []

  configs.forEach((config) => {
    if (config.reportPath && details.length < 30) {
      details.push(`${config.reviewId}: audit report ${config.reportPath}`)
    }
    const scopeGoalIds = Array.isArray(config.scope.leafGoalIds) && config.scope.leafGoalIds.length > 0
      ? new Set(config.scope.leafGoalIds)
      : collectScopeGoalIds(config.scope.rootGoalIds ?? [], goalById)
    const configScopedMemoryGoalIds = new Set<string>()
    Array.from(scopeGoalIds)
      .map((goalId) => goalById.get(goalId))
      .filter((goal): goal is LearningGoal => !!goal && isMemoryGoal(goal))
      .forEach((goal) => {
        configScopedMemoryGoalIds.add(goal.id)
        scopedMemoryGoalIds.add(goal.id)
      })

    const scopedReviewGoals = Array.from(scopeGoalIds)
      .map((goalId) => goalById.get(goalId))
      .filter((goal): goal is LearningGoal => !!goal && isAtomicGoal(goal) && isMemoryCardReviewRelevantGoal(goal))
    const scopedReviewGoalIds = new Set(scopedReviewGoals.map((goal) => goal.id))
    const fingerprintsByGoalId = new Map(scopedReviewGoals.map((goal) => [goal.id, fingerprintGoal(goal, config.ruleVersion)]))
    const reviewPath = resolve(repoRoot, config.reviewPath)
    const { records, parseErrors } = parseMemoryCardReviewRecords(reviewPath)
    const seenRecordGoalIds = new Set<string>()
    const duplicateGoalIds = new Set<string>()
    records.forEach((record) => {
      if (seenRecordGoalIds.has(record.goalId)) duplicateGoalIds.add(record.goalId)
      seenRecordGoalIds.add(record.goalId)
    })
    duplicateRecords += duplicateGoalIds.size
    const shapeErrors = records.flatMap((record) => validateMemoryCardRecordShape(record, config, goalById, deckEvidence))
    invalidRecords += parseErrors.length + shapeErrors.length
    parseErrors.forEach((issue) => {
      if (details.length < 30) details.push(`${config.reviewId}: ${issue}`)
    })
    shapeErrors.forEach((issue) => {
      if (details.length < 30) details.push(`${config.reviewId}: ${issue}`)
    })
    duplicateGoalIds.forEach((goalId) => {
      if (details.length < 30) details.push(`${config.reviewId}: duplicate review record for ${goalId}`)
    })

    const recordsByGoalId = new Map(records.map((record) => [record.goalId, record]))
    reviewedGoals += scopedReviewGoals.length
    const currentGoalRecordsById = new Map<string, MemoryCardReviewRecord>()

    scopedReviewGoals.forEach((goal) => {
      const record = recordsByGoalId.get(goal.id)
      if (!record) {
        missing += 1
        if (details.length < 30) details.push(`${config.reviewId}: missing ${formatGoal(goal, goal.id)}`)
        return
      }
      const expectedFingerprint = fingerprintsByGoalId.get(goal.id)
      if (record.fingerprint !== expectedFingerprint) {
        stale += 1
        if (details.length < 30) details.push(`${config.reviewId}: stale ${formatGoal(goal, goal.id)}`)
        return
      }
      currentGoalRecordsById.set(goal.id, record)
      if (record.status === 'no_memory_needed') noMemoryNeeded += 1
      if (record.status === 'needs_developer_review') needsDeveloperReview += 1
      if (record.status === 'memory_required') {
        memoryRequired += 1
        record.memoryGoalIds?.forEach((memoryGoalId) => tracedMemoryGoalIds.add(memoryGoalId))
      }
    })

    records.forEach((record) => {
      if (!scopedReviewGoalIds.has(record.goalId)) obsolete += 1
    })

    const scopedDeckIds = new Set<string>()
    configScopedMemoryGoalIds.forEach((memoryGoalId) => {
      deckEvidence.deckIdsByMemoryGoalId.get(memoryGoalId)?.forEach((deckId) => scopedDeckIds.add(deckId))
    })
    const scopedPrimaryCards = deckEvidence.primaryCards
      .filter((card) => scopedDeckIds.has(card.deckId))
    const scopedPrimaryCardKeys = new Set(scopedPrimaryCards.map((card) => memoryCardKey(card.deckId, card.cardId)))
    const cardFingerprintsByKey = new Map(scopedPrimaryCards.map((card) => [
      memoryCardKey(card.deckId, card.cardId),
      fingerprintMemoryCard(card, config.ruleVersion),
    ]))
    primaryCards += scopedPrimaryCards.length

    const cardReviewPath = resolve(repoRoot, config.cardReviewPath
      ?? config.reviewPath.replace(/\.review\.jsonl$/i, '.cards.review.jsonl'))
    const { records: cardRecords, parseErrors: cardParseErrors } = parseMemoryCardReviewCardRecords(cardReviewPath)
    const seenCardKeys = new Set<string>()
    const duplicateCardKeys = new Set<string>()
    cardRecords.forEach((record) => {
      const key = memoryCardKey(record.deckId, record.cardId)
      if (seenCardKeys.has(key)) duplicateCardKeys.add(key)
      seenCardKeys.add(key)
    })
    duplicateCardReviewRecords += duplicateCardKeys.size
    const cardRecordsByKey = new Map(cardRecords.map((record) => [memoryCardKey(record.deckId, record.cardId), record]))
    cardParseErrors.forEach((issue) => {
      if (details.length < 30) details.push(`${config.reviewId}: ${issue}`)
    })
    invalidCardReviewRecords += cardParseErrors.length
    duplicateCardKeys.forEach((key) => {
      if (details.length < 30) details.push(`${config.reviewId}: duplicate card review record for ${key}`)
    })

    const tracedMemoryRequiredGoalIds = new Set<string>()
    scopedPrimaryCards.forEach((card) => {
      const key = memoryCardKey(card.deckId, card.cardId)
      const record = cardRecordsByKey.get(key)
      if (!record) {
        missingCardReviews += 1
        if (details.length < 30) details.push(`${config.reviewId}: missing card review ${card.deckId}/${card.cardId}`)
        return
      }
      const expectedFingerprint = cardFingerprintsByKey.get(key)
      if (record.fingerprint !== expectedFingerprint) {
        staleCardReviews += 1
        if (details.length < 30) details.push(`${config.reviewId}: stale card review ${card.deckId}/${card.cardId}`)
        return
      }
      const cardShapeErrors = validateMemoryCardReviewCardRecordShape(record, config, goalById, currentGoalRecordsById)
      invalidCardReviewRecords += cardShapeErrors.length
      cardShapeErrors.forEach((issue) => {
        if (details.length < 30) details.push(`${config.reviewId}: ${issue}`)
      })
      if (record.status === 'kept') {
        keptCards += 1
        record.originGoalIds?.forEach((goalId) => tracedMemoryRequiredGoalIds.add(goalId))
      }
      if (record.status === 'remove') cardsMarkedRemove += 1
      if (record.status === 'needs_developer_review') cardNeedsDeveloperReview += 1
    })

    cardRecords.forEach((record) => {
      if (!scopedPrimaryCardKeys.has(memoryCardKey(record.deckId, record.cardId)) && record.status !== 'remove') {
        obsoleteCardReviews += 1
      }
    })

    currentGoalRecordsById.forEach((record) => {
      if (record.status === 'memory_required' && !tracedMemoryRequiredGoalIds.has(record.goalId)) {
        untracedMemoryRequiredGoals += 1
        if (details.length < 30) {
          details.push(`${config.reviewId}: memory-required goal is not traced by a kept card: ${formatGoal(goalById.get(record.goalId), record.goalId)}`)
        }
      }
    })

    const visibilityReport = collectMemoryVisibilityReport(
      config,
      goalById,
      Array.from(currentGoalRecordsById.values()),
    )
    visibilityScopes += visibilityReport.scopes
    visibilityCheckedMemoryRequiredGoals += visibilityReport.checkedMemoryRequiredGoals
    visibilityMissingVisibleMemoryGoals += visibilityReport.missingVisibleMemoryGoals
    visibilityErrors += visibilityReport.errors.length
    visibilityReport.errors.forEach((issue) => {
      if (details.length < 30) details.push(issue)
    })
  })

  deckEvidence.errors.forEach((issue) => {
    if (details.length < 30) details.push(issue)
  })

  const untracedMemoryGoalIds = Array.from(scopedMemoryGoalIds)
    .filter((goalId) => !tracedMemoryGoalIds.has(goalId))
  untracedMemoryGoalIds.forEach((goalId) => {
    if (details.length < 30) details.push(`untraced memory goal: ${formatGoal(goalById.get(goalId), goalId)}`)
  })

  const unresolved = missing
    + stale
    + needsDeveloperReview
    + obsolete
    + duplicateRecords
    + invalidRecords
    + missingCardReviews
    + staleCardReviews
    + obsoleteCardReviews
    + duplicateCardReviewRecords
    + invalidCardReviewRecords
    + cardsMarkedRemove
    + cardNeedsDeveloperReview
    + untracedMemoryRequiredGoals
    + visibilityErrors
    + deckEvidence.errors.length
    + untracedMemoryGoalIds.length
  return makeRule(
    'CQR-302',
    unresolved === 0 ? 'pass' : 'warn',
    unresolved === 0
      ? `Memory-card review is current: ${memoryRequired}/${reviewedGoals} ordinary atomic goals intentionally use memorization support, ${keptCards}/${primaryCards} primary cards are kept with origin traces, all ${scopedMemoryGoalIds.size} memory goals are traced, and ${visibilityCheckedMemoryRequiredGoals} view-visible memory-required goals resolve to visible memory nodes.`
      : 'Memory-card review still has missing, stale, invalid, or untraced entries.',
    {
      configs: configs.length,
      reviewedGoals,
      noMemoryNeeded,
      memoryRequired,
      needsDeveloperReview,
      missing,
      stale,
      obsolete,
      duplicateRecords,
      invalidRecords,
      primaryCards,
      keptCards,
      cardsMarkedRemove,
      cardNeedsDeveloperReview,
      missingCardReviews,
      staleCardReviews,
      obsoleteCardReviews,
      duplicateCardReviewRecords,
      invalidCardReviewRecords,
      untracedMemoryRequiredGoals,
      visibilityScopes,
      visibilityCheckedMemoryRequiredGoals,
      visibilityMissingVisibleMemoryGoals,
      visibilityErrors,
      memoryGoals: scopedMemoryGoalIds.size,
      tracedMemoryGoals: tracedMemoryGoalIds.size,
      untracedMemoryGoals: untracedMemoryGoalIds.length,
      deckIds: deckEvidence.knownDeckIds.size,
      deckFiles: deckEvidence.deckFiles,
      cardRows: deckEvidence.cardRows,
    },
    details,
  )
}

function readMemoryCardReviewConfigs(): Map<string, MemoryCardReviewConfig[]> {
  const configsByLandscapeId = new Map<string, MemoryCardReviewConfig[]>()
  const activeByLandscapeId = readActiveDeepUnderstandingReviewConfigs()
  for (const [landscapeId, active] of activeByLandscapeId) {
    const config = loadJson<MemoryCardReviewConfig>(resolve(repoRoot, active.memoryReviewConfigPath))
    if (config.landscapeId !== landscapeId) {
      throw new Error(`Active memory-card review config has wrong landscape ID: ${active.memoryReviewConfigPath}`)
    }
    configsByLandscapeId.set(landscapeId, [config])
  }
  discoverMemoryCardReviewConfigs(defaultMemoryCardReviewConfigDir, { allowEmpty: true }).forEach(({ configPath }) => {
    const config = loadJson<MemoryCardReviewConfig>(resolve(repoRoot, configPath))
    if (activeByLandscapeId.has(config.landscapeId)) return
    const existing = configsByLandscapeId.get(config.landscapeId) ?? []
    existing.push(config)
    configsByLandscapeId.set(config.landscapeId, existing)
  })
  return configsByLandscapeId
}

function readGoalVisualizationQaLedgers(): GoalVisualizationQaLedger[] {
  return collectFiles(goalVisualizationQaRoot, (fileName) => /\.qa\.json$/i.test(fileName)).map((file) => {
    const ledger = loadJson<GoalVisualizationQaLedger>(file)
    if (ledger.schemaVersion !== 1 || !Array.isArray(ledger.records)
      || ledger.records.some((record) => typeof record.goalId !== 'string' || !record.goalId.trim()
        || typeof record.landscapeId !== 'string' || !record.landscapeId.trim()
        || !['yes', 'no'].includes(record.humanIssueIdentified))) {
      throw new Error(`Invalid goal-visualization QA findings ledger: ${toRepoPath(file)}`)
    }
    return ledger
  })
}

/** Public explicit findings only; unfinished reviews do not create human findings. */
export function countHumanTrialBlockingFindings(
  landscape: SkillLandscape,
  ledgers: GoalVisualizationQaLedger[],
): number {
  const currentIds = new Set(landscape.goals.map(({ id }) => id))
  return new Set(ledgers.flatMap(({ records }) => records)
    .filter((record) => record.landscapeId === landscape.landscapeId
      && currentIds.has(record.goalId) && record.humanIssueIdentified === 'yes')
    .map(({ goalId }) => goalId)).size
}

/** The report owns the five-gate decision; this is only its dashboard projection. */
export function evaluateDeepUnderstandingQa(
  landscape: SkillLandscape,
  landscapePath: string,
  report: DeepUnderstandingRolloutReport,
): RuleResult {
  const matches = report.subjects.filter((subject) => subject.landscapeId === landscape.landscapeId
    || subject.landscapePath === landscapePath)
  if (matches.length === 0) {
    return makeRule('CQR-303', 'not_configured', 'No central deep-understanding QA scope is configured for this curriculum.')
  }
  const subject = matches[0]
  if (matches.length !== 1 || subject.landscapeId !== landscape.landscapeId || subject.landscapePath !== landscapePath) {
    return makeRule('CQR-303', 'fail', 'The central deep-understanding report does not unambiguously identify this curriculum.')
  }
  const checksPassed = subject.requiredChecks.filter(({ status }) => status === 'pass').length
  const status: RuleStatus = subject.issues.length > 0 || subject.denominator === null || subject.denominator <= 0
    ? 'fail'
    : subject.strictCompletionReady ? 'pass' : 'warn'
  return makeRule(
    'CQR-303', status,
    subject.strictCompletionReady
      ? `Deep curriculum QA is complete for all ${subject.denominator} current curricularAtomic goals.`
      : `Deep curriculum QA is incomplete: ${subject.strictComplete}/${subject.denominator ?? 'unknown'} current curricularAtomic goals strictly complete.`,
    {
      ...(subject.denominator === null ? {} : { expectedGoals: subject.denominator, remaining: subject.remaining! }),
      strictComplete: subject.strictComplete,
      ...subject.gates,
      deferredVisualizations: subject.deferredVisualizationGoalIds.length,
      requiredChecksPassed: checksPassed,
      requiredChecksTotal: subject.requiredChecks.length,
      blockingIssues: subject.issues.length,
    },
    [
      ...subject.issues,
      ...(subject.deferredVisualizationGoalIds.length > 0
        ? [`${subject.deferredVisualizationGoalIds.length} current goals have deferred necessary visualization work; technical provider deferrals do not complete gate V.`]
        : []),
    ],
  )
}

function readCompositionViewCountsByLandscapeId(): Map<string, number> {
  const counts = new Map<string, number>()
  collectFiles(compositionViewRoot, (fileName) => /\.view\.json$/i.test(fileName)).forEach((file) => {
    const parsed = loadJson<{ landscapeId?: string }>(file)
    if (!parsed.landscapeId) return
    counts.set(parsed.landscapeId, (counts.get(parsed.landscapeId) ?? 0) + 1)
  })
  return counts
}

function applicabilityWarningKey(
  warning: Pick<ApplicabilityFinding, 'code' | 'landscapeId' | 'goalId' | 'dimension' | 'value'>,
): string {
  return [
    warning.code,
    warning.landscapeId,
    warning.goalId ?? '',
    warning.dimension ?? '',
    warning.value ?? '',
  ].join('|')
}

function readAcceptedWarningEntries(): AcceptedWarningEntry[] {
  if (!existsSync(acceptedWarningsPath)) return []
  const registry = loadJson<{ acceptedWarnings?: AcceptedWarningEntry[] }>(acceptedWarningsPath)
  return Array.isArray(registry.acceptedWarnings) ? registry.acceptedWarnings : []
}

function metricKeyPart(value: string): string {
  return value.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '')
}

function metricLabel(value: string): string {
  return value.replace(/_/g, '-')
}

function incrementMetric(metrics: Record<string, number>, key: string, amount = 1) {
  metrics[key] = (metrics[key] ?? 0) + amount
}

function addApplicabilityWarningBreakdown(
  metrics: Record<string, number>,
  prefix: 'active' | 'accepted' | 'obsolete' | 'diagnostic',
  warning: Pick<AcceptedWarningEntry, 'code' | 'dimension' | 'value'>,
) {
  incrementMetric(metrics, `${prefix}Code_${metricKeyPart(warning.code)}`)
  if (warning.dimension === 'jurisdiction' && warning.value) {
    incrementMetric(metrics, `${prefix}Jurisdiction_${metricKeyPart(warning.value)}`)
  } else {
    incrementMetric(metrics, `${prefix}GlobalWarnings`)
  }
}

function readSurrogateEvidenceEntries(): SurrogateEvidenceEntry[] {
  if (!existsSync(surrogateEvidencePath)) return []
  const registry = loadJson<{ entries?: SurrogateEvidenceEntry[] }>(surrogateEvidencePath)
  return Array.isArray(registry.entries) ? registry.entries : []
}

function readApplicabilityWarningMetricsByLandscapeId(
  applicabilityCompilation: ApplicabilityCompilationResult,
): Map<string, Record<string, number>> {
  const acceptedEntries = readAcceptedWarningEntries()
  const acceptedWarningEntries = acceptedEntries.filter((entry) => entry.code !== 'APV-202')
  const acceptedKeys = new Set(acceptedWarningEntries.map(applicabilityWarningKey))
  const currentWarningKeys = new Set<string>()
  const counts = new Map<string, Record<string, number>>()

  const ensureMetrics = (landscapeId: string): Record<string, number> => {
    const existing = counts.get(landscapeId)
    if (existing) return existing
    const metrics = {
      activeWarnings: 0,
      acceptedWarnings: 0,
      obsoleteAcceptedWarnings: 0,
      diagnostics: 0,
    }
    counts.set(landscapeId, metrics)
    return metrics
  }

  const warningFindings = Array.from(
    new Map(
      applicabilityCompilation.reports
        .flatMap((report) => report.findings)
        .filter((finding) => finding.severity === 'warning')
        .map((finding) => [
          [
            finding.severity,
            finding.code,
            finding.landscapeId,
            finding.goalId ?? '',
            finding.dimension ?? '',
            finding.value ?? '',
            finding.message,
          ].join('|'),
          finding,
        ]),
    ).values(),
  )

  const diagnosticFindings = Array.from(
    new Map(
      applicabilityCompilation.reports
        .flatMap((report) => report.findings)
        .filter((finding) => finding.severity === 'diagnostic')
        .map((finding) => [
          [
            finding.severity,
            finding.code,
            finding.landscapeId,
            finding.goalId ?? '',
            finding.dimension ?? '',
            finding.value ?? '',
            finding.message,
          ].join('|'),
          finding,
        ]),
    ).values(),
  )

  warningFindings.forEach((finding) => {
    const key = applicabilityWarningKey(finding)
    currentWarningKeys.add(key)
    const metrics = ensureMetrics(finding.landscapeId)
    if (acceptedKeys.has(key)) {
      metrics.acceptedWarnings += 1
      addApplicabilityWarningBreakdown(metrics, 'accepted', finding)
    } else {
      metrics.activeWarnings += 1
      addApplicabilityWarningBreakdown(metrics, 'active', finding)
    }
  })

  diagnosticFindings.forEach((finding) => {
    const metrics = ensureMetrics(finding.landscapeId)
    metrics.diagnostics += 1
    addApplicabilityWarningBreakdown(metrics, 'diagnostic', finding)
  })

  acceptedWarningEntries.forEach((entry) => {
    if (!entry.landscapeId || currentWarningKeys.has(applicabilityWarningKey(entry))) return
    const metrics = ensureMetrics(entry.landscapeId)
    metrics.obsoleteAcceptedWarnings += 1
    addApplicabilityWarningBreakdown(metrics, 'obsolete', entry)
  })

  return counts
}

function roundPercent(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0
  return Math.round((numerator / denominator) * 1000) / 10
}

function isSourceBackedJurisdictionEvidence(
  evidence: ApplicabilityEvidence,
  jurisdiction: string,
): boolean {
  return evidence.dimension === 'jurisdiction'
    && evidence.value === jurisdiction
    && (evidence.kind === 'provenance' || evidence.kind === 'mapping')
}

function isPartialSourceLinkedJurisdictionEvidence(
  evidence: ApplicabilityEvidence[],
  jurisdiction: string,
): boolean {
  return hasOnlyPartialMappingSourceEvidence(evidence, jurisdiction)
}

function surrogateEvidenceKey(
  landscapeId: string,
  goalId: string,
  jurisdiction: string,
): string {
  return [landscapeId, goalId, jurisdiction].join('|')
}

function readAcceptedSurrogateEvidenceByKey(): Map<string, SurrogateEvidenceEntry[]> {
  const entriesByKey = new Map<string, SurrogateEvidenceEntry[]>()
  readSurrogateEvidenceEntries()
    .filter((entry) =>
      entry.status === 'accepted'
      && entry.evidenceType === 'requires-closure'
      && typeof entry.landscapeId === 'string'
      && typeof entry.goalId === 'string'
      && typeof entry.jurisdiction === 'string'
      && typeof entry.requiredByGoalId === 'string'
      && typeof entry.rationale === 'string'
      && entry.rationale.trim().length > 0)
    .forEach((entry) => {
      const key = surrogateEvidenceKey(entry.landscapeId!, entry.goalId!, entry.jurisdiction!)
      entriesByKey.set(key, [...(entriesByKey.get(key) ?? []), entry])
    })
  return entriesByKey
}

function hasDirectSourceBackedJurisdictionEvidence(
  goal: CoverageGoalReport,
  jurisdiction: string,
): boolean {
  return goal.evidence.some((evidence) => isSourceBackedJurisdictionEvidence(evidence, jurisdiction))
}

function createCoverageEvidenceChecker(
  report: CoverageReport,
  jurisdiction: string,
  surrogateEntriesByKey: Map<string, SurrogateEvidenceEntry[]>,
  canonicalGoalById: Map<string, LearningGoal>,
): {
  hasCoverageBackedJurisdictionEvidence: (goal: CoverageGoalReport) => boolean
  hasReviewedRequiresClosureSurrogateEvidence: (goal: CoverageGoalReport) => boolean
} {
  return createReviewedRequiresClosureCoverageChecker({
    landscapeId: report.landscapeId,
    jurisdiction,
    goals: taughtGoalReports(report),
    canonicalGoalById,
    surrogateEntriesByKey,
    isEligibleCanonicalGoal: isCurriculumSourceCoverageGoal,
    getCanonicalRequires: (goal) => goal.requires,
  })
}

const compositionViewDirectoryByLandscapeId = new Map<string, string>([
  [CANONICAL_GYM_MATH_LANDSCAPE_ID, 'mathematik'],
  [CANONICAL_GYM_PHYSICS_LANDSCAPE_ID, 'physik'],
  [CANONICAL_GYM_CHEMISTRY_LANDSCAPE_ID, 'chemie'],
  [CANONICAL_GYM_BIOLOGY_LANDSCAPE_ID, 'biologie'],
  [CANONICAL_GYM_ECONOMICS_LANDSCAPE_ID, 'wirtschaft'],
  [CANONICAL_GYM_POLITICS_ECONOMICS_LANDSCAPE_ID, 'politik-und-wirtschaft'],
  [CANONICAL_GYM_INFORMATICS_LANDSCAPE_ID, 'informatik'],
  [CANONICAL_GYM_HISTORY_LANDSCAPE_ID, 'geschichte'],
  [CANONICAL_GYM_GERMAN_LANDSCAPE_ID, 'deutsch'],
  [CANONICAL_GYM_LATIN_LANDSCAPE_ID, 'latein'],
])

let canonicalGoalByIdCache: Map<string, LearningGoal> | null = null
/** The catalog of the report, with the goals of other subjects that its course teaches in whole blocks. */
function readLandscapeForReport(report: CoverageReport): SkillLandscape | null {
  const absolutePath = resolve(repoRoot, report.file)
  if (!existsSync(absolutePath)) return null
  const landscape = loadJson<SkillLandscape>(absolutePath)
  if (!report.sharedGoals?.length) return landscape
  canonicalGoalByIdCache ??= new Map(collectFiles(canonicalRoot, (fileName) => /\.json$/i.test(fileName) && !/_deck/i.test(fileName))
    .flatMap((file) => loadJson<SkillLandscape>(file).goals.map((goal) => [goal.id, goal] as const)))
  return { ...landscape, goals: [...landscape.goals, ...report.sharedGoals.map(({ goalId }) => canonicalGoalByIdCache!.get(goalId)!)] }
}

/** Every goal the course of the report teaches, its own and those of blocks shared with another subject. */
const taughtGoalReports = (report: CoverageReport): CoverageGoalReport[] => [...report.goals, ...(report.sharedGoals ?? [])]

function readCompositionViewFilesForLandscapeId(landscapeId: string): string[] {
  const directoryName = compositionViewDirectoryByLandscapeId.get(landscapeId)
  if (!directoryName) return []
  const directory = resolve(compositionViewRoot, directoryName)
  if (!existsSync(directory)) return []
  return collectFiles(directory, (fileName) => fileName.endsWith('.view.json'))
}

function readCompositionViewFilesForReport(report: CoverageReport): string[] {
  return readCompositionViewFilesForLandscapeId(report.landscapeId)
}

type CompositionRouteStage = 'SekI' | 'SekII' | 'CrossStage'

function compositionStructureStage(node: CompositionViewNode): CompositionRouteStage | null {
  if (node.kind !== 'structure') return null
  const normalizedLabel = node.label.trim().toLocaleUpperCase('de')
  if (
    /^SEKUNDARSTUFE II(?:$|[\s(:\-–])/u.test(normalizedLabel)
    || normalizedLabel === 'KURSSTUFE'
    || normalizedLabel.startsWith('KURSSTUFE ')
  ) return 'SekII'
  if (/^SEKUNDARSTUFE I(?:$|[\s(:\-–])/u.test(normalizedLabel)) return 'SekI'
  return null
}

function collectCompositionStageStructures(
  nodes: CompositionViewNode[],
  stage: CompositionRouteStage,
  matches: Extract<CompositionViewNode, { kind: 'structure' }>[] = [],
): Extract<CompositionViewNode, { kind: 'structure' }>[] {
  nodes.forEach((node) => {
    if (node.kind !== 'structure') return
    if (compositionStructureStage(node) === stage) matches.push(node)
    collectCompositionStageStructures(node.children, stage, matches)
  })
  return matches
}

export function collectRenderedAtomicGoalIdsFromCompositionView(
  landscape: SkillLandscape,
  viewFile: string,
  scopeFilters: string[] = [],
  includePrerequisiteOnly = false,
  compositionStage?: CompositionRouteStage,
  additionalVisibleGoalIds: string[] = [],
  canonicalCatalog: readonly SkillLandscape[] = [landscape],
  /** Goals of blocks shared with another subject. The view decides who learns them, not the course tags of that subject. */
  sharedGoalIds: ReadonlySet<string> = new Set(),
): Set<string> {
  const entries = canonicalCatalog.map(source => ({
    meta: source,
    goals: source.goals.map(goal => convertLearningGoal(goal, { landscapeId: source.landscapeId })),
  }))
  const rawView = loadJson<unknown>(viewFile)
  const normalizedView = normalizeCompositionView(rawView)
  const projectedEntry = applyCompositionViewProjection(entries, normalizedView)
    .find(entry => entry.meta.landscapeId === landscape.landscapeId)
  if (!projectedEntry) return new Set<string>()

  // The projected entry holds only the goals of its own catalog; its sections also name those of shared blocks.
  const lentGoals = entries.filter((entry) => entry.meta.landscapeId !== landscape.landscapeId)
    .flatMap((entry) => entry.goals.filter((goal) => sharedGoalIds.has(goal.id)))
  const goalById = new Map([...lentGoals, ...projectedEntry.goals].map((goal) => [goal.id, goal]))
  const directChildrenByParent = buildDirectChildrenMap(goalById)
  if (scopeFilters.length > 0) {
    directChildrenByParent.forEach((childIds, parentId) => {
      directChildrenByParent.set(
        parentId,
        childIds.filter((childId) => {
          const child = goalById.get(childId)
          return !!child && (sharedGoalIds.has(childId) || goalMatchesFilters(child, scopeFilters))
        }),
      )
    })
  }
  const rootGoalIds = projectedEntry.goals
    .filter((goal) => (goal.tags ?? []).includes('root'))
    .map((goal) => goal.id)
  const collectVisibleGoalIds = (startGoalIds: string[]): Set<string> => {
    const visibleGoalIds = new Set<string>()
    const stack = [...startGoalIds]
    while (stack.length > 0) {
      const goalId = stack.pop()
      if (!goalId || visibleGoalIds.has(goalId)) continue
      visibleGoalIds.add(goalId)
      getRenderedChildIds(goalId, goalById, directChildrenByParent).forEach((childId) => stack.push(childId))
    }
    return visibleGoalIds
  }
  const fullVisibleGoalIds = collectVisibleGoalIds(rootGoalIds)
  const restrictToSingleStage = !!compositionStage && compositionStage !== 'CrossStage'
  const stageStructureGoalIds = restrictToSingleStage
    ? collectCompositionStageStructures(normalizedView.rootNodes, compositionStage!)
      .map((node) => `composition:${normalizedView.viewId}:structure:${node.id}`)
      .filter((goalId) => goalById.has(goalId))
    : []
  const visibleGoalIds = restrictToSingleStage
    ? collectVisibleGoalIds(stageStructureGoalIds)
    : fullVisibleGoalIds

  const atomicGoalIds = new Set<string>()
  const addRenderedAtomicGoal = (goalId: string) => {
    if (goalId.startsWith('composition:')) return
    const goal = goalById.get(goalId)
    if (goal && (goal.contains?.length ?? 0) === 0) atomicGoalIds.add(goalId)
  }
  visibleGoalIds.forEach(addRenderedAtomicGoal)
  additionalVisibleGoalIds
    .filter((goalId) => fullVisibleGoalIds.has(goalId))
    .forEach(addRenderedAtomicGoal)
  if (includePrerequisiteOnly) {
    const sourceGoalById = new Map(entries.flatMap(entry => entry.goals.map(goal => [goal.id, goal] as const)))
    const sourceRootByLandscapeId = new Map(entries.flatMap(entry => {
      const root = entry.goals.find(goal => (goal.tags ?? []).includes('root') && goal.contains.length > 0)
      return root ? [[entry.meta.landscapeId, root.id] as const] : []
    }))
    const { prerequisiteOnlyGoalIds } = collectCompositionProjectionRoleGoalIds(
      normalizedView.rootNodes,
      sourceGoalById,
      sourceRootByLandscapeId,
    )
    const selectedStageRoleNodes: CompositionViewNode[] = []
    const collectSelectedStageRoleNodes = (nodes: CompositionViewNode[], insideSelectedStage = false) => {
      nodes.forEach((node) => {
        if (node.kind === 'structure') {
          const nodeStage = compositionStructureStage(node)
          if (nodeStage && nodeStage !== compositionStage) return
          collectSelectedStageRoleNodes(node.children, insideSelectedStage || nodeStage === compositionStage)
        } else if (insideSelectedStage) {
          selectedStageRoleNodes.push(node)
        }
      })
    }
    if (restrictToSingleStage) collectSelectedStageRoleNodes(normalizedView.rootNodes)
    const selectedStagePrerequisiteOnlyGoalIds = collectCompositionProjectionRoleGoalIds(
      selectedStageRoleNodes,
      sourceGoalById,
      sourceRootByLandscapeId,
    ).prerequisiteOnlyGoalIds
    const addAtomicIfIncluded = (goalId: string, resolvedSupportGoalIds: Set<string>) => {
      const goal = sourceGoalById.get(goalId)
      if (
        goal
        && (goal.contains?.length ?? 0) === 0
        && resolvedSupportGoalIds.has(goalId)
        && (scopeFilters.length === 0 || sharedGoalIds.has(goalId) || goalMatchesFilters(goal, scopeFilters))
      ) {
        atomicGoalIds.add(goalId)
      }
    }
    const addAtomicSubtree = (rootGoalId: string, resolvedSupportGoalIds: Set<string>) => {
      const stack = [rootGoalId]
      const seen = new Set<string>()
      while (stack.length > 0) {
        const goalId = stack.pop()
        if (!goalId || seen.has(goalId)) continue
        seen.add(goalId)
        const goal = sourceGoalById.get(goalId)
        if (!goal) continue
        if ((goal.contains?.length ?? 0) === 0) {
          addAtomicIfIncluded(goalId, resolvedSupportGoalIds)
        } else {
          stack.push(...(goal.contains ?? []))
        }
      }
    }
    const collectPrerequisiteOnly = (nodes: CompositionViewNode[], insideSelectedStage = false) => {
      nodes.forEach((node) => {
        if (node.kind === 'structure') {
          const nodeStage = compositionStructureStage(node)
          if (restrictToSingleStage && nodeStage && nodeStage !== compositionStage) return
          collectPrerequisiteOnly(node.children, insideSelectedStage || (restrictToSingleStage && nodeStage === compositionStage))
          return
        }
        if (getCompositionProjectionRole(node) !== 'prerequisiteOnly') return
        // Explicit stage-local support is independent of a target placement in another stage.
        // Global support still obeys the roles resolved over the complete view.
        const resolvedSupportGoalIds = insideSelectedStage
          ? selectedStagePrerequisiteOnlyGoalIds
          : prerequisiteOnlyGoalIds
        if (node.kind === 'canonicalSubtree') {
          addAtomicSubtree(node.goalId, resolvedSupportGoalIds)
        } else if (node.kind === 'goalEntry') {
          addAtomicIfIncluded(node.goalId, resolvedSupportGoalIds)
        }
      })
    }
    collectPrerequisiteOnly(normalizedView.rootNodes)
  }
  return atomicGoalIds
}

/** Mirror LearnerService.matchesStateFilter for atomic seeds. Selection uses raw
 * provenance/direct mappings, never the subsequent CQR source-quality verdict
 * or the compiler's assessment-requires evidence (which replaces raw evidence).
 */
export function sourceCoverageAtomicScopeMatcher(landscape: SkillLandscape) {
  const sourceJurisdictions = readSourceLandscapeJurisdictionById()
  const mappingsByState = new Map<string, Set<string>>()
  for (const mappingFile of readAllGoalMappingFiles()) {
    if (mappingFile.targetLandscapeId !== landscape.landscapeId || !mappingFile.sourceLandscapeId) continue
    const state = sourceJurisdictions.get(mappingFile.sourceLandscapeId)
    if (!state) continue
    const ids = mappingsByState.get(state) ?? new Set<string>()
    for (const mapping of mappingFile.mappings ?? []) if (mapping.canonicalGoalId) ids.add(mapping.canonicalGoalId)
    mappingsByState.set(state, ids)
  }
  const provenanceFile = resolve(repoRoot, 'curricula/DE/Gymnasium/provenance/canonical-goal-provenance-registry.json')
  const registry = existsSync(provenanceFile)
    ? loadJson<{ landscapes?: Array<{ landscapeId: string; goalProvenance?: Record<string, Record<string, unknown>> }> }>(provenanceFile)
      .landscapes?.find(source => source.landscapeId === landscape.landscapeId)?.goalProvenance ?? {}
    : {}
  const strings = (value: unknown): string[] => typeof value === 'string'
    ? [value] : Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
  return (goal: LearningGoal, scope: CompositionView['scope']): boolean => {
    const state = normalizeJurisdiction(scope.jurisdiction)
    if (state) {
      const embedded = (goal.extendedData as { provenance?: unknown } | undefined)?.provenance
      const embeddedEntries = embedded && typeof embedded === 'object' && !Array.isArray(embedded)
        ? Object.fromEntries(Object.entries(embedded).filter(([, value]) => value !== null && value !== undefined)) : {}
      const provenance = { ...(registry[goal.id] ?? {}), ...embeddedEntries }
      const hasProvenance = ['sourceLandscapeId', 'additionalSourceLandscapeIds', 'crossSubjectPrerequisiteLandscapeIds']
        .some(key => strings(provenance[key]).some(id => sourceJurisdictions.get(id) === state))
      const explicit = goal.applicability?.jurisdiction?.some(value => normalizeJurisdiction(value) === state) ?? false
      if (!explicit && !hasProvenance && !mappingsByState.get(state)?.has(goal.id)) return false
    }
    // Existing general runtime rule: the authored Bavarian Mathematics view
    // owns course selection; legacy goal GK/LK tags do not narrow it further.
    // LearnerService.java:10860-10866. This is not a goal-specific exception.
    const viewOwnsCourse = state === 'DE-BY' && landscape.landscapeId === CANONICAL_GYM_MATH_LANDSCAPE_ID
    const tags = goal.tags ?? []
    const releaseCourse = (goal as LearningGoal & { release?: { courseLevel?: string } }).release?.courseLevel?.trim().toUpperCase()
    const courseMatches = (course: string): boolean => tags.length === 0 || tags.includes(course)
      || releaseCourse === course || (!tags.includes('GK') && !tags.includes('LK') && !releaseCourse)
    if (!viewOwnsCourse && scope.courseProfile) {
      const course = scope.courseProfile.trim().toUpperCase()
      if (course === 'GK+LK' ? !courseMatches('GK') && !courseMatches('LK') : !courseMatches(course)) return false
    }
    if (scope.durationModel) {
      const duration = scope.durationModel.trim().toUpperCase()
      const explicitDuration = goal.applicability?.durationModel
      if (explicitDuration !== undefined) {
        if (!explicitDuration.some(value => value.trim().toUpperCase() === duration)) return false
      } else {
        const durationTags = tags.map(tag => tag.trim().toUpperCase().replace(/^DURATION-?MODEL:/u, ''))
          .filter(tag => tag === 'G8' || tag === 'G9')
        if (durationTags.length && !durationTags.includes(duration)) return false
      }
    }
    return true
  }
}

export function readCompositionViewAtomicGoalIds(report: CoverageReport, compositionViewFiles?: readonly string[]): {
  canonicalViewPresent: boolean
  canonicalViewAtomicGoalIds: Set<string>
  viewAtomicGoalIdsByJurisdiction: Map<string, Set<string>>
} {
  const landscape = readLandscapeForReport(report)
  const viewFiles = compositionViewFiles ?? readCompositionViewFilesForReport(report)
  const canonicalViewFiles = viewFiles.filter((file) => file.split(/[\\/]/).pop()?.toLowerCase().startsWith('de-de'))
  const canonicalViewPresent = canonicalViewFiles.length > 0
  const canonicalViewAtomicGoalIds = new Set<string>()
  const viewAtomicGoalIdsByJurisdiction = new Map<string, Set<string>>()
  if (!landscape || viewFiles.length === 0) {
    return { canonicalViewPresent, canonicalViewAtomicGoalIds, viewAtomicGoalIdsByJurisdiction }
  }
  const goalById = new Map(landscape.goals.map(goal => [goal.id, goal]))
  const root = landscape.goals.find(goal => goal.tags?.includes('root'))
  const roots = root ? new Map([[landscape.landscapeId, root.id]]) : new Map<string, string>()
  const matchesScope = sourceCoverageAtomicScopeMatcher(landscape)
  const sharedGoalIds = new Set((report.sharedGoals ?? []).map(({ goalId }) => goalId))

  const addViewAtoms = (target: Set<string>, file: string) => {
    const view = normalizeCompositionView(loadJson<unknown>(file))
    // Apply the declared view scope to target atoms. Ineligible parents never
    // prune eligible atomic seeds; prerequisiteOnly support never becomes a target.
    const roles = collectCompositionProjectionRoleGoalIds(view.rootNodes, goalById, roots)
    for (const id of roles.targetGoalIds) {
      const goal = goalById.get(id)
      // The server takes a shared goal wherever the view names it as a target.
      if (goal && isAtomicGoal(goal) && (sharedGoalIds.has(id) || matchesScope(goal, view.scope))) target.add(id)
    }
  }

  canonicalViewFiles.forEach((file) => addViewAtoms(canonicalViewAtomicGoalIds, file))

  Object.keys(JURISDICTION_LABELS).forEach((jurisdiction) => {
    const prefix = jurisdiction.toLowerCase()
    const target = new Set<string>()
    const jurisdictionViewFiles = viewFiles.filter((file) => file.split(/[\\/]/).pop()?.toLowerCase().startsWith(prefix))
    jurisdictionViewFiles.forEach((file) => addViewAtoms(target, file))
    if (jurisdictionViewFiles.length > 0) {
      viewAtomicGoalIdsByJurisdiction.set(jurisdiction, target)
    }
  })

  return { canonicalViewPresent, canonicalViewAtomicGoalIds, viewAtomicGoalIdsByJurisdiction }
}

function normalizeJurisdiction(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim().length === 0) return null
  const normalized = value.trim().toUpperCase()
  if (Object.prototype.hasOwnProperty.call(JURISDICTION_LABELS, normalized)) return normalized
  const prefixed = `DE-${normalized}`
  return Object.prototype.hasOwnProperty.call(JURISDICTION_LABELS, prefixed) ? prefixed : null
}

let sourceLandscapeJurisdictionByIdCache: Map<string, string> | null = null
function readSourceLandscapeJurisdictionById(): Map<string, string> {
  if (sourceLandscapeJurisdictionByIdCache) return sourceLandscapeJurisdictionByIdCache
  if (!existsSync(sourceLandscapeRegistryPath)) return new Map<string, string>()
  const registry = loadJson<{ entries?: SourceLandscapeRegistryEntry[] }>(sourceLandscapeRegistryPath)
  const result = new Map<string, string>()
  for (const entry of registry.entries ?? []) {
    if (typeof entry.landscapeId !== 'string') continue
    const jurisdiction = normalizeJurisdiction(entry.jurisdiction)
    if (jurisdiction) result.set(entry.landscapeId, jurisdiction)
  }
  sourceLandscapeJurisdictionByIdCache = result
  return result
}

let sourceLandscapeRegistryEntriesByIdCache: Map<string, SourceLandscapeRegistryEntry> | null = null
function readSourceLandscapeRegistryEntriesById(): Map<string, SourceLandscapeRegistryEntry> {
  if (sourceLandscapeRegistryEntriesByIdCache) return sourceLandscapeRegistryEntriesByIdCache
  if (!existsSync(sourceLandscapeRegistryPath)) return new Map<string, SourceLandscapeRegistryEntry>()
  const registry = loadJson<{ entries?: SourceLandscapeRegistryEntry[] }>(sourceLandscapeRegistryPath)
  const result = new Map<string, SourceLandscapeRegistryEntry>()
  for (const entry of registry.entries ?? []) {
    if (typeof entry.landscapeId !== 'string') continue
    result.set(entry.landscapeId, entry)
  }
  sourceLandscapeRegistryEntriesByIdCache = result
  return result
}

const sourceExtractionGoalIdsByAtomicOnlyCache = new Map<boolean, Map<string, Set<string>>>()
export function readSourceExtractionGoalIdsByLandscapeId(
  atomicOnly: boolean,
  extractionRoot = sourceExtractionRoot,
): Map<string, Set<string>> {
  const root = resolve(extractionRoot)
  const useDefaultCache = root === sourceExtractionRoot
  const cached = useDefaultCache ? sourceExtractionGoalIdsByAtomicOnlyCache.get(atomicOnly) : undefined
  if (cached) return cached
  const result = new Map<string, Set<string>>()
  if (!existsSync(root)) {
    if (useDefaultCache) sourceExtractionGoalIdsByAtomicOnlyCache.set(atomicOnly, result)
    return result
  }

  const files = collectFiles(root, (fileName) => /\.source-extraction\.json$/i.test(fileName))
  const componentGoalIds = new Map<string, Set<string>>()
  files.forEach((file) => {
    try {
      const extraction = loadJson<SourceExtractionDocument>(file)
      if (typeof extraction.sourceLandscapeId !== 'string' || !extraction.sourceLandscapeId.trim()) return
      const goalIds = new Set(
        (extraction.sourceGoals ?? [])
          .filter((goal) => !atomicOnly || !Array.isArray(goal.contains) || goal.contains.length === 0)
          .map((goal) => goal.id)
          .filter((goalId): goalId is string => typeof goalId === 'string' && goalId.trim().length > 0),
      )
      if (goalIds.size > 0) {
        if (relative(root, file).split(/[\\/]/).includes('source-components')) {
          // Components retain original-source obligations. They augment the
          // regular inventory and must never replace it with a bounded subset.
          const sourceGoalIds = componentGoalIds.get(extraction.sourceLandscapeId) ?? new Set<string>()
          goalIds.forEach((goalId) => sourceGoalIds.add(goalId))
          componentGoalIds.set(extraction.sourceLandscapeId, sourceGoalIds)
        } else {
          // Preserve the existing regular-extraction version selection. Unioning
          // all historical or author versions would invent a mixed inventory.
          result.set(extraction.sourceLandscapeId, goalIds)
        }
      }
    } catch {
      // Diagnostic source-extraction files should not block the quality dashboard.
    }
  })

  componentGoalIds.forEach((goalIds, landscapeId) => {
    const sourceGoalIds = result.get(landscapeId) ?? new Set<string>()
    goalIds.forEach((goalId) => sourceGoalIds.add(goalId))
    result.set(landscapeId, sourceGoalIds)
  })

  if (useDefaultCache) sourceExtractionGoalIdsByAtomicOnlyCache.set(atomicOnly, result)
  return result
}

let extractedSourceAtomicGoalIdsByLandscapeIdCache: Map<string, Set<string>> | null = null
function readExtractedSourceAtomicGoalIdsByLandscapeId(): Map<string, Set<string>> {
  if (extractedSourceAtomicGoalIdsByLandscapeIdCache) return extractedSourceAtomicGoalIdsByLandscapeIdCache
  const result = readSourceExtractionGoalIdsByLandscapeId(true)
  const allSourceGoalIdsByLandscapeId = readExtractedSourceGoalIdsByLandscapeId()
  const registryEntriesById = readSourceLandscapeRegistryEntriesById()
  for (const [landscapeId, allGoalIds] of allSourceGoalIdsByLandscapeId.entries()) {
    if (result.has(landscapeId)) continue
    const entry = registryEntriesById.get(landscapeId)
    const candidatePaths = [entry?.sourcePath, entry?.archiveSourcePath]
      .filter((candidate): candidate is string => typeof candidate === 'string' && candidate.trim().length > 0)
      .map((candidate) => resolve(repoRoot, candidate))
    const sourcePath = candidatePaths.find((candidate) => existsSync(candidate))
    if (!sourcePath) continue

    try {
      const sourceLandscape = loadJson<SkillLandscape>(sourcePath)
      const atomicGoalIds = new Set(
        (sourceLandscape.goals ?? [])
          .filter((goal) => allGoalIds.has(goal.id) && isAtomicGoal(goal))
          .map((goal) => goal.id),
      )
      result.set(landscapeId, atomicGoalIds)
    } catch {
      // Source snapshots are diagnostic input. A malformed archived source must not
      // prevent the dashboard from reporting the coverage data that is still usable.
    }
  }
  extractedSourceAtomicGoalIdsByLandscapeIdCache = result
  return result
}

let extractedSourceGoalIdsByLandscapeIdCache: Map<string, Set<string>> | null = null
function readExtractedSourceGoalIdsByLandscapeId(): Map<string, Set<string>> {
  if (extractedSourceGoalIdsByLandscapeIdCache) return extractedSourceGoalIdsByLandscapeIdCache
  const result = readSourceExtractionGoalIdsByLandscapeId(false)
  const registryEntriesById = readSourceLandscapeRegistryEntriesById()
  for (const [landscapeId, entry] of registryEntriesById.entries()) {
    if (result.has(landscapeId)) continue
    const candidatePaths = [entry.sourcePath, entry.archiveSourcePath]
      .filter((candidate): candidate is string => typeof candidate === 'string' && candidate.trim().length > 0)
      .map((candidate) => resolve(repoRoot, candidate))
    const sourcePath = candidatePaths.find((candidate) => existsSync(candidate))
    if (!sourcePath) continue

    try {
      const sourceLandscape = loadJson<SkillLandscape>(sourcePath)
      const goalIds = new Set(
        (sourceLandscape.goals ?? [])
          .map((goal) => goal.id),
      )
      result.set(landscapeId, goalIds)
    } catch {
      // Source snapshots are diagnostic input. A malformed archived source must not
      // prevent the dashboard from reporting the coverage data that is still usable.
    }
  }
  extractedSourceGoalIdsByLandscapeIdCache = result
  return result
}

let sourceGoalMembershipByLandscapeIdCache: Map<string, Set<string>> | null = null
function readSourceGoalMembershipByLandscapeId(): Map<string, Set<string>> {
  if (sourceGoalMembershipByLandscapeIdCache) return sourceGoalMembershipByLandscapeIdCache
  if (!existsSync(sourceGoalMembershipRegistryPath)) return new Map<string, Set<string>>()
  const registry = loadJson<SourceGoalMembershipRegistry>(sourceGoalMembershipRegistryPath)
  const result = new Map<string, Set<string>>()
  for (const entry of registry.landscapes ?? []) {
    if (typeof entry.landscapeId !== 'string' || !Array.isArray(entry.goalIds)) continue
    result.set(entry.landscapeId, new Set(entry.goalIds.filter((goalId) => typeof goalId === 'string' && goalId.trim())))
  }
  sourceGoalMembershipByLandscapeIdCache = result
  return result
}

let sourceGoalClosureByLandscapeIdCache: Map<string, Map<string, Set<string>>> | null = null
function readSourceGoalClosureByLandscapeId(): Map<string, Map<string, Set<string>>> {
  if (sourceGoalClosureByLandscapeIdCache) return sourceGoalClosureByLandscapeIdCache
  if (!existsSync(sourceGoalClosureRegistryPath)) return new Map<string, Map<string, Set<string>>>()
  const registry = loadJson<SourceGoalClosureRegistry>(sourceGoalClosureRegistryPath)
  const result = new Map<string, Map<string, Set<string>>>()
  for (const entry of registry.landscapes ?? []) {
    if (typeof entry.landscapeId !== 'string') continue
    const rawClosures = entry.goalAtomicClosures ?? entry.closures ?? {}
    const closures = new Map<string, Set<string>>()
    Object.entries(rawClosures).forEach(([goalId, atomicGoalIds]) => {
      if (!Array.isArray(atomicGoalIds)) return
      closures.set(goalId, new Set(atomicGoalIds.filter((atomicGoalId) =>
        typeof atomicGoalId === 'string' && atomicGoalId.trim())))
    })
    result.set(entry.landscapeId, closures)
  }
  sourceGoalClosureByLandscapeIdCache = result
  return result
}

let allGoalMappingFilesCache: Array<GoalMappingFile & { file: string }> | null = null
export function readAllGoalMappingFiles(
  mappingRoot = resolve(repoRoot, 'curricula/DE'),
): Array<GoalMappingFile & { file: string }> {
  const useDefaultCache = mappingRoot === resolve(repoRoot, 'curricula/DE')
  if (useDefaultCache && allGoalMappingFilesCache) return allGoalMappingFilesCache
  const mappingFiles = applyMappingReplacements(collectFiles(mappingRoot, (fileName) => fileName.endsWith('.json'))
    .filter((file) => {
      const directories = relative(mappingRoot, file).replace(/\\/g, '/').split('/').slice(0, -1)
      // Match runtime discovery: quality owns review inputs, historical copies
      // and candidates, including mapping snapshots. Explicitly supplied
      // mappings remain subject to the same strict consistency checks.
      return directories.includes('mapping') && !directories.includes('quality')
    })
    .map((file) => ({ ...loadJson<GoalMappingFile>(file), file: toRepoPath(file) })))
  if (useDefaultCache) allGoalMappingFilesCache = mappingFiles
  return mappingFiles
}

function readGoalMappingFilesForReport(report: CoverageReport): Array<GoalMappingFile & { file: string }> {
  return readAllGoalMappingFiles()
    .filter((mappingFile) => mappingFile.targetLandscapeId === report.landscapeId)
}

type CourseLevelTag = 'GK' | 'LK'

function addCourseLevelTokens(target: Set<CourseLevelTag>, value: unknown): void {
  if (Array.isArray(value)) {
    value.forEach((entry) => addCourseLevelTokens(target, entry))
    return
  }
  if (typeof value !== 'string') return

  const normalized = value.trim().toUpperCase().replace(/\s+/g, '_')
  if (!normalized) return
  if (normalized === 'GK' || normalized === 'GRUNDKURS') {
    target.add('GK')
    return
  }
  if (normalized === 'LK' || normalized === 'LEISTUNGSKURS') {
    target.add('LK')
    return
  }
  if (
    normalized === 'GK_LK'
    || normalized === 'GK+LK'
    || normalized === 'GK/LK'
    || normalized === 'BOTH'
    || normalized === 'ALL'
    || normalized.includes('GRUNDKURS_UND_LEISTUNGSKURS')
  ) {
    target.add('GK')
    target.add('LK')
  }
}

function readCanonicalGoalCourseLevels(goal: LearningGoal | undefined): Set<CourseLevelTag> {
  const levels = new Set<CourseLevelTag>()
  if (!goal) return levels

  ;(goal.tags ?? []).forEach((tag) => addCourseLevelTokens(levels, tag))
  const dimensionTags = goal.dimensionTags as Record<string, unknown> | undefined
  addCourseLevelTokens(levels, dimensionTags?.courseLevel)
  addCourseLevelTokens(levels, dimensionTags?.courseLevels)
  addCourseLevelTokens(levels, (goal as { courseLevel?: unknown }).courseLevel)
  addCourseLevelTokens(levels, (goal as { courseLevels?: unknown }).courseLevels)
  return levels
}

function readEffectiveCanonicalGoalCourseLevels(goal: LearningGoal | undefined): Set<CourseLevelTag> {
  const explicitLevels = readCanonicalGoalCourseLevels(goal)
  if (!goal || explicitLevels.size > 0) return explicitLevels

  const semanticText = `${goal.title ?? ''} ${goal.description ?? ''}`.toUpperCase()
  const inferredLevels = new Set<CourseLevelTag>()
  if (/\bGK\b/.test(semanticText) || semanticText.includes('GRUNDKURS')) inferredLevels.add('GK')
  if (/\bLK\b/.test(semanticText) || semanticText.includes('LEISTUNGSKURS')) inferredLevels.add('LK')
  if (inferredLevels.size > 0) return inferredLevels

  if (!isCanonicalGymMathGoal(goal)) return explicitLevels

  return new Set<CourseLevelTag>(['GK', 'LK'])
}

function hasNonEmptyRationale(...candidates: unknown[]): boolean {
  return candidates.some((candidate) => typeof candidate === 'string' && candidate.trim().length > 0)
}

function readReviewedCourseLevelDecision(
  sourceGoal: SourceExtractionGoal,
  mapping: GoalMappingEntry,
  decisionBySourceGoalId: Map<string, SourceMappingReviewDecision>,
): { levels: Set<CourseLevelTag>; reviewedException: boolean } | null {
  const reviewDecision = sourceGoal.id ? decisionBySourceGoalId.get(sourceGoal.id) : undefined
  const levelDecision = mapping.courseLevelDecision ?? reviewDecision?.courseLevelDecision
  if (!levelDecision) return null

  const levels = new Set<CourseLevelTag>()
  addCourseLevelTokens(levels, levelDecision)
  if (levels.size === 0) return null

  const reviewedException = hasNonEmptyRationale(
    mapping.courseLevelRationale,
    reviewDecision?.courseLevelRationale,
    reviewDecision?.rationale,
  )
  return reviewedException ? { levels, reviewedException } : null
}

function isUpperSecondarySourceGoal(sourceGoal: SourceExtractionGoal): boolean {
  const values = [
    sourceGoal.stage,
    sourceGoal.phase,
    sourceGoal.sourcePath,
    sourceGoal.sourceRef,
    sourceGoal.passageId,
    sourceGoal.id,
  ]
    .filter((value): value is string => typeof value === 'string')
    .map((value) => value.toLowerCase())

  return values.some((value) =>
    value.includes('upper-secondary')
    || value.includes('sekii')
    || value.includes('sek ii')
    || value.includes('oberstufe')
    || value.includes('kursstufe')
    || value.includes('qualifikationsphase')
    || value.includes('studienstufe')
    || value.includes('gost')
    || value.includes('mss'))
}

function expectedCourseLevelsForSourceGoal(
  sourceGoal: SourceExtractionGoal,
  mapping: GoalMappingEntry,
  decisionBySourceGoalId: Map<string, SourceMappingReviewDecision>,
): { levels: Set<CourseLevelTag>; defaultedFromUnspecified: boolean; reviewedException: boolean } | null {
  if (!isUpperSecondarySourceGoal(sourceGoal)) return null

  const rawCourseLevel = typeof sourceGoal.courseLevel === 'string'
    ? sourceGoal.courseLevel.trim()
    : ''
  const normalized = rawCourseLevel.toUpperCase()
  const reviewedDecision = readReviewedCourseLevelDecision(sourceGoal, mapping, decisionBySourceGoalId)

  if (reviewedDecision) {
    return {
      levels: reviewedDecision.levels,
      defaultedFromUnspecified: false,
      reviewedException: reviewedDecision.reviewedException,
    }
  }

  if (normalized === 'UNSPECIFIED' || normalized === '') {
    return {
      levels: new Set<CourseLevelTag>(['GK', 'LK']),
      defaultedFromUnspecified: true,
      reviewedException: false,
    }
  }

  const levels = new Set<CourseLevelTag>()
  addCourseLevelTokens(levels, rawCourseLevel)
  return levels.size > 0
    ? { levels, defaultedFromUnspecified: false, reviewedException: false }
    : null
}

function formatCourseLevelSet(levels: Set<CourseLevelTag>): string {
  return Array.from(levels).sort().join('+') || '-'
}

/** The tags of a goal say in which course its own subject teaches it. For a goal of a shared block the views of the
 * course that takes the block say it: each GK or LK view that names the goal as a target. */
function readSharedGoalCourseLevels(report: CoverageReport | undefined): Map<string, Set<CourseLevelTag>> {
  const levels = new Map((report?.sharedGoals ?? []).map(({ goalId }) => [goalId, new Set<CourseLevelTag>()]))
  const landscape = levels.size > 0 && report ? readLandscapeForReport(report) : null
  if (!landscape || !report) return levels
  const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal]))
  readCompositionViewFilesForReport(report).forEach((file) => {
    const view = normalizeCompositionView(loadJson<unknown>(file))
    const level = view.scope.courseProfile
    if (level !== 'GK' && level !== 'LK') return
    collectCompositionProjectionRoleGoalIds(view.rootNodes, goalById, new Map()).targetGoalIds
      .forEach((goalId) => levels.get(goalId)?.add(level))
  })
  return levels
}

export function evaluateCourseLevelMappingConsistency(
  landscape: SkillLandscape,
  mappingFiles: Array<GoalMappingFile & { file: string }> = readAllGoalMappingFiles(),
  sourceExtractionsByPath?: ReadonlyMap<string, SourceExtractionDocument>,
  sharedGoalCourseLevels: ReadonlyMap<string, ReadonlySet<CourseLevelTag>> = new Map(),
): RuleResult {
  const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal]))
  const configuredMappingFiles = mappingFiles
    .filter((mappingFile) =>
      mappingFile.targetLandscapeId === landscape.landscapeId
      && typeof mappingFile.sourceExtractionPath === 'string'
      && mappingFile.sourceExtractionPath.trim().length > 0)

  if (configuredMappingFiles.length === 0) {
    return makeRule(
      'CQR-004',
      'not_configured',
      'No persisted source-extraction mapping with GK/LK course-level metadata is configured for this curriculum.',
    )
  }

  let sourceGoals = 0
  let sourceGoalsWithCourseLevel = 0
  let gkLkSourceGoals = 0
  let lkSourceGoals = 0
  let unspecifiedSourceGoals = 0
  let checkedMappingEdges = 0
  let defaultedUnspecifiedMappingEdges = 0
  let reviewedCourseLevelExceptions = 0
  let missingSourceGoals = 0
  let missingTargetGoals = 0
  let unmappedCourseLevelSourceGoals = 0
  const mismatches: string[] = []
  const details: string[] = []
  const mappingFilesByExtractionPath = new Map<string, typeof configuredMappingFiles>()
  configuredMappingFiles.forEach((mappingFile) => {
    const sourcePath = mappingFile.sourceExtractionPath!
    const group = mappingFilesByExtractionPath.get(sourcePath) ?? []
    group.push(mappingFile)
    mappingFilesByExtractionPath.set(sourcePath, group)
  })
  const countedSourcePaths = new Set<string>()

  configuredMappingFiles.forEach((mappingFile) => {
    const sourcePath = mappingFile.sourceExtractionPath!
    const extractionPath = resolve(repoRoot, sourcePath)
    if (!sourceExtractionsByPath?.has(sourcePath) && !existsSync(extractionPath)) {
      details.push(`${mappingFile.file}: missing source-extraction file ${mappingFile.sourceExtractionPath}`)
      return
    }

    const extraction = sourceExtractionsByPath?.get(sourcePath)
      ?? loadJson<SourceExtractionDocument>(extractionPath)
    const sourceGoalById = new Map(
      (extraction.sourceGoals ?? [])
        .filter((goal): goal is SourceExtractionGoal & { id: string } =>
          typeof goal.id === 'string' && goal.id.trim().length > 0)
        .map((goal) => [goal.id, goal]),
    )
    // A row reading decides a row once for its source. Other extractions of the same source that repeat the row
    // keep its ID and find the decision there.
    const siblingMappingFiles = [...new Set([
      ...(mappingFilesByExtractionPath.get(sourcePath) ?? [mappingFile]),
      ...configuredMappingFiles.filter((file) => file.replacesEarlierMappings === true
        && file.sourceLandscapeId !== undefined && file.sourceLandscapeId === mappingFile.sourceLandscapeId),
    ])]
    const decisionBySourceGoalId = new Map(
      (mappingFile.decisions ?? [])
        .filter((decision): decision is SourceMappingReviewDecision & { sourceGoalId: string } =>
          typeof decision.sourceGoalId === 'string' && decision.sourceGoalId.trim().length > 0)
        .map((decision) => [decision.sourceGoalId, decision]),
    )

    if (!countedSourcePaths.has(sourcePath)) {
      countedSourcePaths.add(sourcePath)
      // A focused review can add mappings for a few source goals. Coverage is
      // a property of the source extraction across all its review files, while
      // every individual mapping edge is still checked below.
      const mappedSourceGoalIds = new Set(
        siblingMappingFiles.flatMap((file) => file.mappings ?? [])
          .map((mapping) => mapping.legacyGoalId)
          .filter((goalId): goalId is string => typeof goalId === 'string' && goalId.trim().length > 0),
      )
      const groupedDecisions = new Map<string, SourceMappingReviewDecision>()
      siblingMappingFiles.forEach((file) => {
        ;(file.decisions ?? []).forEach((decision) => {
          if (typeof decision.sourceGoalId !== 'string' || !decision.sourceGoalId.trim()) return
          const previous = groupedDecisions.get(decision.sourceGoalId)
          if (!previous || (!previous.courseLevelDecision && decision.courseLevelDecision)) {
            groupedDecisions.set(decision.sourceGoalId, decision)
          }
        })
      })

      const upperSecondarySourceGoals = Array.from(sourceGoalById.values()).filter(isUpperSecondarySourceGoal)
      sourceGoals += upperSecondarySourceGoals.length
      upperSecondarySourceGoals.forEach((sourceGoal) => {
        const expected = expectedCourseLevelsForSourceGoal(sourceGoal, {}, groupedDecisions)
        if (!expected) return
        sourceGoalsWithCourseLevel += 1
        if (expected.levels.has('GK') && expected.levels.has('LK')) gkLkSourceGoals += 1
        if (!expected.levels.has('GK') && expected.levels.has('LK')) lkSourceGoals += 1
        if (String(sourceGoal.courseLevel ?? '').trim().toUpperCase() === 'UNSPECIFIED') unspecifiedSourceGoals += 1
        if (!mappedSourceGoalIds.has(sourceGoal.id!)) {
          const hasNeedsCanonicalGoalDecision = siblingMappingFiles.some((file) =>
            (file.decisions ?? []).some((decision) =>
              decision.sourceGoalId === sourceGoal.id && decision.decision === 'needsCanonicalGoal'))
          if (hasNeedsCanonicalGoalDecision) return
          unmappedCourseLevelSourceGoals += 1
          if (details.length < 20) details.push(`${sourceGoal.id}: no canonical mapping exists for course-level checked source goal`)
        }
      })
    }

    ;(mappingFile.mappings ?? []).forEach((mapping) => {
      if (mapping.matchType === 'partial') return
      if (!mapping.legacyGoalId || !mapping.canonicalGoalId) return

      const sourceGoal = sourceGoalById.get(mapping.legacyGoalId)
      if (!sourceGoal) {
        missingSourceGoals += 1
        if (details.length < 20) details.push(`${mappingFile.file}: source goal ${mapping.legacyGoalId} is not present in ${mappingFile.sourceExtractionPath}`)
        return
      }

      const expected = expectedCourseLevelsForSourceGoal(sourceGoal, mapping, decisionBySourceGoalId)
      if (!expected) return

      const targetGoal = goalById.get(mapping.canonicalGoalId)
      const sharedLevels = sharedGoalCourseLevels.get(mapping.canonicalGoalId)
      if (!targetGoal && !sharedLevels) {
        missingTargetGoals += 1
        if (details.length < 20) details.push(`${mappingFile.file}: canonical goal ${mapping.canonicalGoalId} is missing`)
        return
      }

      checkedMappingEdges += 1
      if (expected.defaultedFromUnspecified) defaultedUnspecifiedMappingEdges += 1
      if (expected.reviewedException) reviewedCourseLevelExceptions += 1

      const targetLevels = targetGoal ? readEffectiveCanonicalGoalCourseLevels(targetGoal) : new Set(sharedLevels)
      const compatible = Array.from(expected.levels).every((level) => targetLevels.has(level))
      if (!compatible) {
        if (expected.reviewedException) return
        const message = `${sourceGoal.id} (${sourceGoal.courseLevel ?? 'unspecified'} -> ${formatCourseLevelSet(expected.levels)}) maps to ${formatGoal(targetGoal, mapping.canonicalGoalId)} with tags ${formatCourseLevelSet(targetLevels)}`
        mismatches.push(message)
        if (details.length < 20) details.push(message)
      }
    })
  })

  const issueCount = mismatches.length + missingSourceGoals + missingTargetGoals + unmappedCourseLevelSourceGoals
  return makeRule(
    'CQR-004',
    issueCount === 0 ? 'pass' : 'fail',
    issueCount === 0
      ? `Course-level mapping is clean for ${checkedMappingEdges} upper-secondary source-to-canonical mapping edge(s), including ${reviewedCourseLevelExceptions} reviewed course-level exception(s); unspecified upper-secondary source goals default to GK/LK unless explicitly reviewed.`
      : `${issueCount} upper-secondary course-level mapping issue(s); unspecified upper-secondary source goals default to GK/LK unless explicitly reviewed as LK-only.`,
    {
      configuredMappingFiles: configuredMappingFiles.length,
      sourceGoals,
      sourceGoalsWithCourseLevel,
      gkLkSourceGoals,
      lkSourceGoals,
      unspecifiedSourceGoals,
      checkedMappingEdges,
      defaultedUnspecifiedMappingEdges,
      reviewedCourseLevelExceptions,
      mismatches: mismatches.length,
      missingSourceGoals,
      missingTargetGoals,
      unmappedCourseLevelSourceGoals,
    },
    details,
  )
}

function readSourceExtractionPipelinesByLandscapeId(): Map<string, MappingPipelineSourceStatus> {
  const result = new Map<string, MappingPipelineSourceStatus>()
  const registryEntriesById = readSourceLandscapeRegistryEntriesById()
  const files = collectFiles(sourceExtractionRoot, (fileName) => /\.source-extraction\.json$/i.test(fileName))
  const knownCanonicalGoalIds = new Set(
    collectFiles(canonicalRoot, (fileName) => /\.json$/i.test(fileName) && !/_deck/i.test(fileName))
      .flatMap((file) => {
        try {
          const landscape = loadJson<SkillLandscape>(file)
          return landscape.goals.map((goal) => goal.id)
        } catch {
          return []
        }
      }),
  )
  const mappingFilesBySourceExtractionPath = new Map<string, Array<GoalMappingFile & { file: string }>>()

  readAllGoalMappingFiles().forEach((mappingFile) => {
    if (typeof mappingFile.sourceExtractionPath !== 'string' || !mappingFile.sourceExtractionPath.trim()) return
    const sourceExtractionPath = mappingFile.sourceExtractionPath.replace(/\\/g, '/')
    const mappingFiles = mappingFilesBySourceExtractionPath.get(sourceExtractionPath) ?? []
    mappingFiles.push(mappingFile)
    mappingFilesBySourceExtractionPath.set(sourceExtractionPath, mappingFiles)
  })

  files.forEach((file) => {
    try {
      const extraction = loadJson<SourceExtractionDocument>(file)
      if (typeof extraction.sourceLandscapeId !== 'string' || !extraction.sourceLandscapeId.trim()) return
      const steps = (extraction.pipelineStatus?.steps ?? [])
        .map(normalizeMappingPipelineStep)
        .filter((step): step is MappingPipelineStep => step !== null)
      if (steps.length === 0) return

      const registryEntry = registryEntriesById.get(extraction.sourceLandscapeId)
      const sourceGoals = Array.isArray(extraction.sourceGoals) ? extraction.sourceGoals : []
      const sourceGoalIds = new Set(
        sourceGoals
          .map((sourceGoal) => sourceGoal.id)
          .filter((sourceGoalId): sourceGoalId is string => typeof sourceGoalId === 'string' && sourceGoalId.trim().length > 0),
      )
      const repoPath = toRepoPath(file)
      const mappingFilesForExtraction = mappingFilesBySourceExtractionPath.get(repoPath) ?? []
      const mappingEntries = mappingFilesForExtraction
        .flatMap((mappingFile) => mappingFile.mappings ?? [])
        .filter((mapping): mapping is GoalMappingEntry & { legacyGoalId: string } =>
          typeof mapping.legacyGoalId === 'string' && mapping.legacyGoalId.trim().length > 0)
      const decisionEntries = mappingFilesForExtraction
        .flatMap((mappingFile) => mappingFile.decisions ?? [])
        .filter((decision): decision is SourceMappingReviewDecision & { sourceGoalId: string; decision: string } =>
          typeof decision.sourceGoalId === 'string'
          && decision.sourceGoalId.trim().length > 0
          && typeof decision.decision === 'string'
          && decision.decision.trim().length > 0)
      const mappedSourceGoalIds = new Set(mappingEntries.map((mapping) => mapping.legacyGoalId))
      const validMappedSourceGoalIds = new Set(Array.from(mappedSourceGoalIds).filter((sourceGoalId) => sourceGoalIds.has(sourceGoalId)))
      const extraMappedGoalIds = Array.from(mappedSourceGoalIds).filter((sourceGoalId) => !sourceGoalIds.has(sourceGoalId))
      const extraDecisionGoalIds = decisionEntries
        .map((decision) => decision.sourceGoalId)
        .filter((sourceGoalId) => !sourceGoalIds.has(sourceGoalId))
      const invalidMappedTargetGoalIds = mappingEntries
        .map((mapping) => mapping.canonicalGoalId)
        .filter((canonicalGoalId): canonicalGoalId is string => typeof canonicalGoalId === 'string' && canonicalGoalId.trim().length > 0)
        .filter((canonicalGoalId) => !knownCanonicalGoalIds.has(canonicalGoalId))
      const matchTypesBySourceGoalId = new Map<string, Set<string>>()
      mappingEntries.forEach((mapping) => {
        if (!sourceGoalIds.has(mapping.legacyGoalId)) return
        const matchTypes = matchTypesBySourceGoalId.get(mapping.legacyGoalId) ?? new Set<string>()
        if (typeof mapping.matchType === 'string' && mapping.matchType.trim().length > 0) {
          matchTypes.add(mapping.matchType)
        }
        matchTypesBySourceGoalId.set(mapping.legacyGoalId, matchTypes)
      })
      const exactMappings = Array.from(validMappedSourceGoalIds).filter((sourceGoalId) =>
        matchTypesBySourceGoalId.get(sourceGoalId)?.has('exact')).length
      const partialMappings = Array.from(validMappedSourceGoalIds).filter((sourceGoalId) => {
        const matchTypes = matchTypesBySourceGoalId.get(sourceGoalId)
        return !matchTypes?.has('exact') && matchTypes?.has('partial')
      }).length
      const otherMappings = Math.max(0, validMappedSourceGoalIds.size - exactMappings - partialMappings)
      const unmappedSourceGoals = Math.max(0, sourceGoalIds.size - validMappedSourceGoalIds.size)
      const reviewedSourceGoalIds = new Set(
        decisionEntries
          .map((decision) => decision.sourceGoalId)
          .filter((sourceGoalId) => sourceGoalIds.has(sourceGoalId)),
      )
      const reviewedMappedSourceGoalIds = new Set(
        Array.from(reviewedSourceGoalIds).filter((sourceGoalId) => validMappedSourceGoalIds.has(sourceGoalId)),
      )
      const explicitNeedsCanonicalGoal = decisionEntries.filter((decision) =>
        sourceGoalIds.has(decision.sourceGoalId)
        && decision.decision === 'needsCanonicalGoal'
        && !validMappedSourceGoalIds.has(decision.sourceGoalId)).length
      const unreviewedSourceGoals = Math.max(0, sourceGoalIds.size - reviewedSourceGoalIds.size)
      const normalizedSteps = normalizeSourceExtractionPipelineSteps(steps, {
        totalSourceGoals: sourceGoalIds.size,
        mappedSourceGoals: validMappedSourceGoalIds.size,
        reviewedMappedSourceGoals: reviewedMappedSourceGoalIds.size,
        unmappedSourceGoals,
        explicitNeedsCanonicalGoal,
        unreviewedSourceGoals,
        hasM3ReviewFile: mappingFilesForExtraction.length > 0,
        extraDecisionGoals: extraDecisionGoalIds.length,
        invalidMappedTargetGoals: invalidMappedTargetGoalIds.length,
      })
      const completedSteps = normalizedSteps.filter((step) => step.status === 'complete').length
      const currentStep = completedSteps === normalizedSteps.length
        ? ''
        : normalizedSteps.find((step) => step.status !== 'complete')?.id
          ?? extraction.pipelineStatus?.currentStep
          ?? ''
      result.set(extraction.sourceLandscapeId, {
        sourceLandscapeId: extraction.sourceLandscapeId,
        title: extraction.title ?? registryEntry?.title ?? extraction.extractionId ?? extraction.sourceLandscapeId,
        jurisdiction: normalizeJurisdiction(registryEntry?.jurisdiction ?? extraction.jurisdiction) ?? String(registryEntry?.jurisdiction ?? extraction.jurisdiction ?? ''),
        subject: typeof extraction.subject === 'string' ? extraction.subject : undefined,
        stage: typeof extraction.stage === 'string' ? extraction.stage : undefined,
        durationModels: normalizeDurationModels(extraction.durationModels),
        path: repoPath,
        sourceKind: 'source-extraction',
        sourceDocuments: sourceDocumentsForExtraction(extraction),
        currentStep,
        completedSteps,
        totalSteps: steps.length,
        sourceGoals: sourceGoals.length,
        passages: Array.isArray(extraction.passages) ? extraction.passages.length : 0,
        mappedSourceGoals: validMappedSourceGoalIds.size,
        unmappedSourceGoals,
        extraMappedGoals: extraMappedGoalIds.length,
        exactMappings,
        partialMappings,
        otherMappings,
        sourceGoalCountPeerBaselineReview: normalizeSourceGoalCountPeerBaselineReview(extraction.qualityReview?.sourceGoalCountPeerBaseline),
        sourceGoalGranularity: summarizeSourceGoalGranularity(sourceGoals),
        durationProjectionAudit: normalizeDurationProjectionAudit(extraction.durationProjectionAudit),
        steps: normalizedSteps,
      })
    } catch {
      // A malformed diagnostic extraction should not prevent the rest of the quality dashboard from rendering.
    }
  })

  appendSourceGoalCountPeerChecks(result)
  return result
}

export function createMissingSourceExtractionPipeline(
  mappingFile: GoalMappingFile & { file: string },
  registryEntriesById: Map<string, SourceLandscapeRegistryEntry>,
  repositoryRoot = repoRoot,
): MappingPipelineSourceStatus | null {
  if (typeof mappingFile.sourceLandscapeId !== 'string' || !mappingFile.sourceLandscapeId.trim()) return null
  const root = resolve(repositoryRoot)
  const registryEntry = registryEntriesById.get(mappingFile.sourceLandscapeId)
  let extraction: SourceExtractionDocument | undefined
  let extractionRepoPath: string | undefined
  let extractionFailure = 'Für diese Source-Landschaft ist noch keine geprüfte source-extraction-Datei registriert.'
  if (typeof mappingFile.sourceExtractionPath === 'string' && mappingFile.sourceExtractionPath.trim()) {
    const sourcePath = mappingFile.sourceExtractionPath.trim().replace(/\\/g, '/')
    const absolutePath = resolve(root, sourcePath)
    const relativePath = relative(root, absolutePath)
    if (isAbsolute(sourcePath) || relativePath.split(/[\\/]/).includes('..')) {
      extractionFailure = 'Die Source-Extraction-Referenz liegt nicht innerhalb des Repositorys.'
    } else {
      try {
        const actualRelativePath = relative(realpathSync(root), realpathSync(absolutePath))
        if (actualRelativePath.split(/[\\/]/).includes('..') || !statSync(absolutePath).isFile()) {
          extractionFailure = 'Die Source-Extraction-Referenz ist keine Datei innerhalb des Repositorys.'
        } else {
          const candidate = loadJson<SourceExtractionDocument>(absolutePath)
          if (candidate?.sourceLandscapeId !== mappingFile.sourceLandscapeId) {
            extractionFailure = 'Der referenzierte Extrakt gehört nicht zur Source-ID dieser Mapping-Datei.'
          } else {
            extraction = candidate
            extractionRepoPath = relativePath.split(/[\\/]/).join('/')
          }
        }
      } catch {
        extractionFailure = 'Der referenzierte Source-Extrakt ist nicht vorhanden oder nicht lesbar.'
      }
    }
  }
  const jurisdictionValue = registryEntry?.jurisdiction ?? extraction?.jurisdiction
  const jurisdiction = normalizeJurisdiction(jurisdictionValue) ?? String(jurisdictionValue ?? '')
  if (!extraction) {
    const sourceSnapshotPipeline = createSourceSnapshotMappingPipeline(mappingFile, registryEntry, jurisdiction, root)
    if (sourceSnapshotPipeline) return sourceSnapshotPipeline
  }

  const steps: MappingPipelineStep[] = [
    {
      id: 'MAPPING-1',
      label: 'Original-Lehrplanpassagen extrahiert',
      status: 'incomplete',
      dependsOn: [],
      checks: [
        {
          id: 'source-extraction-file-present',
          label: 'Persistiertes Source-Extraction-Artefakt vorhanden',
          passed: extraction !== undefined,
          details: extraction
            ? `Referenzierter Extrakt ist vorhanden: ${extractionRepoPath}. Dateiexistenz belegt keine abgeschlossene Pipelineprüfung.`
            : extractionFailure,
        },
        ...(extraction ? [
          {
            id: 'source-landscape-registered',
            label: 'Source-Landschaft im Register vorhanden',
            passed: registryEntry !== undefined,
            details: registryEntry
              ? 'Die Source-ID ist registriert; die Registrierung ersetzt keine Pipelineprüfung.'
              : 'Die referenzierte Source-ID ist nicht im Source-Landschaftsregister enthalten.',
          },
          {
            id: 'source-extraction-review-complete',
            label: 'Source-Extraction-Pipelineprüfung abgeschlossen',
            passed: false,
            details: 'Für diesen referenzierten Extrakt wurde keine abgeschlossene MAPPING-1/2/3-Pipeline geladen. Vorhandene Inhalte oder Mapping-Kanten gewähren keinen Abschluss.',
          },
        ] : []),
      ],
    },
    {
      id: 'MAPPING-2',
      label: 'Source-Ziele aus Lehrplanpassagen erstellt',
      status: 'blocked',
      dependsOn: ['MAPPING-1'],
      checks: [
        {
          id: 'mapping-1-complete',
          label: 'MAPPING-1 abgeschlossen',
          passed: false,
          details: 'Source-Ziele dürfen erst nach vollständig extrahierten Originalpassagen als abgeschlossen gelten.',
        },
      ],
    },
    {
      id: 'MAPPING-3',
      label: 'Source-Ziele auf SkillPilot-Ziele gemappt',
      status: 'blocked',
      dependsOn: ['MAPPING-2'],
      checks: [
        {
          id: 'mapping-2-complete',
          label: 'MAPPING-2 abgeschlossen',
          passed: false,
          details: 'Das Mapping auf SkillPilot-Ziele darf erst nach geprüften Source-Zielen als abgeschlossen gelten.',
        },
      ],
    },
  ]

  return {
    sourceLandscapeId: mappingFile.sourceLandscapeId,
    title: extraction?.title ?? registryEntry?.title ?? extraction?.extractionId ?? mappingFile.sourceLandscapeId,
    jurisdiction,
    subject: typeof extraction?.subject === 'string' ? extraction.subject : undefined,
    stage: typeof extraction?.stage === 'string' ? extraction.stage : undefined,
    durationModels: extraction ? normalizeDurationModels(extraction.durationModels) : undefined,
    path: extractionRepoPath ?? mappingFile.file,
    sourceKind: extraction ? 'source-extraction' : 'missing-extraction',
    sourceDocuments: extraction ? sourceDocumentsForExtraction(extraction, root) : undefined,
    currentStep: 'MAPPING-1',
    completedSteps: 0,
    totalSteps: steps.length,
    sourceGoals: Array.isArray(extraction?.sourceGoals) ? extraction.sourceGoals.length : 0,
    passages: Array.isArray(extraction?.passages) ? extraction.passages.length : 0,
    steps,
  }
}

function createSourceSnapshotMappingPipeline(
  mappingFile: GoalMappingFile & { file: string },
  registryEntry: SourceLandscapeRegistryEntry | undefined,
  jurisdiction: string,
  repositoryRoot = repoRoot,
): MappingPipelineSourceStatus | null {
  const candidatePaths = [registryEntry?.sourcePath, registryEntry?.archiveSourcePath]
    .filter((candidate): candidate is string => typeof candidate === 'string' && candidate.trim().length > 0)
    .map((candidate) => resolve(repositoryRoot, candidate))
  const sourcePath = candidatePaths.find((candidate) => existsSync(candidate))
  if (!sourcePath) return null

  let sourceLandscape: SkillLandscape
  try {
    sourceLandscape = loadJson<SkillLandscape>(sourcePath)
  } catch {
    return null
  }

  const sourceGoalIds = (sourceLandscape.goals ?? [])
    .map((goal) => goal.id)
    .filter((goalId): goalId is string => typeof goalId === 'string' && goalId.trim().length > 0)
  if (sourceGoalIds.length === 0) return null

  const sourceGoalIdSet = new Set(sourceGoalIds)
  const mappingEntries = mappingFile.mappings ?? []
  const mappedGoalIds = new Set(
    mappingEntries
      .map((mapping) => mapping.legacyGoalId)
      .filter((goalId): goalId is string => typeof goalId === 'string' && goalId.trim().length > 0),
  )
  const missingSourceGoalIds = sourceGoalIds.filter((goalId) => !mappedGoalIds.has(goalId))
  const extraMappedGoalIds = Array.from(mappedGoalIds).filter((goalId) => !sourceGoalIdSet.has(goalId))
  const mappingComplete = missingSourceGoalIds.length === 0 && extraMappedGoalIds.length === 0
  const exactMappings = mappingEntries.filter((mapping) => mapping.matchType === 'exact').length
  const partialMappings = mappingEntries.filter((mapping) => mapping.matchType === 'partial').length
  const otherMappings = mappingEntries.filter((mapping) => (
    typeof mapping.matchType === 'string'
    && mapping.matchType.length > 0
    && mapping.matchType !== 'exact'
    && mapping.matchType !== 'partial'
  )).length

  const detailsFor = (goalIds: string[], noun: string): string => {
    if (goalIds.length === 0) return `Keine ${noun}.`
    const sample = goalIds.slice(0, 8).join(', ')
    const suffix = goalIds.length > 8 ? `, ... (+${goalIds.length - 8})` : ''
    return `${goalIds.length} ${noun}: ${sample}${suffix}`
  }

  const steps: MappingPipelineStep[] = [
    {
      id: 'MAPPING-1',
      label: 'Original-Lehrplanpassagen extrahiert',
      status: 'incomplete',
      dependsOn: [],
      checks: [
        {
          id: 'source-extraction-file-present',
          label: 'Keine geprüfte Passage-Extraction',
          passed: false,
          details: `Snapshot-Diagnose ist registriert: ${relative(repositoryRoot, sourcePath).split(/[\\/]/).join('/')}. Diese Spur zählt nicht als abgeschlossene MAPPING-Pipeline, weil keine einzeln extrahierten Originalpassagen vorliegen.`,
        },
      ],
    },
    {
      id: 'MAPPING-2',
      label: 'Source-Ziele aus Lehrplanpassagen erstellt',
      status: 'blocked',
      dependsOn: ['MAPPING-1'],
      checks: [
        {
          id: 'mapping-1-complete',
          label: 'MAPPING-1 abgeschlossen',
          passed: false,
          details: 'Snapshot-Goals aus einem Archiv ersetzen keine geprüfte Herleitung aus Original-Lehrplanpassagen.',
        },
      ],
    },
    {
      id: 'MAPPING-3',
      label: 'Source-Ziele auf SkillPilot-Ziele gemappt',
      status: 'blocked',
      dependsOn: ['MAPPING-2'],
      checks: [
        {
          id: 'mapping-2-complete',
          label: 'MAPPING-2 abgeschlossen',
          passed: false,
          details: mappingComplete
            ? `${sourceGoalIds.length}/${sourceGoalIds.length} Snapshot-Goal(s) sind in ${mappingFile.file} inventarisiert, werden ohne MAPPING-1/2-Review aber nicht als abgeschlossenes Pipeline-Mapping gewertet.`
            : [
              detailsFor(missingSourceGoalIds, 'ungemappte Snapshot-Goal(s)'),
              detailsFor(extraMappedGoalIds, 'Mapping-Goal(s) ohne Snapshot-Eintrag'),
            ].join(' '),
        },
      ],
    },
  ]

  return {
    sourceLandscapeId: mappingFile.sourceLandscapeId!,
    title: registryEntry?.title ?? sourceLandscape.title ?? mappingFile.sourceLandscapeId!,
    jurisdiction,
    path: mappingFile.file,
    sourceKind: 'legacy-snapshot',
    currentStep: 'MAPPING-1',
    completedSteps: 0,
    totalSteps: steps.length,
    sourceGoals: sourceGoalIds.length,
    passages: 0,
    mappedSourceGoals: mappedGoalIds.size,
    unmappedSourceGoals: missingSourceGoalIds.length,
    extraMappedGoals: extraMappedGoalIds.length,
    exactMappings,
    partialMappings,
    otherMappings,
    steps,
  }
}

function readMappingPipelineByLandscapeId(): Map<string, MappingPipelineStatus> {
  const sourcePipelineBySourceLandscapeId = readSourceExtractionPipelinesByLandscapeId()
  const registryEntriesById = readSourceLandscapeRegistryEntriesById()
  const sourcesByTargetLandscapeId = new Map<string, MappingPipelineSourceStatus[]>()

  readAllGoalMappingFiles().forEach((mappingFile) => {
    if (typeof mappingFile.targetLandscapeId !== 'string' || typeof mappingFile.sourceLandscapeId !== 'string') return
    const sourcePipeline = sourcePipelineBySourceLandscapeId.get(mappingFile.sourceLandscapeId)
      ?? createMissingSourceExtractionPipeline(mappingFile, registryEntriesById)
    if (!sourcePipeline) return
    const sources = sourcesByTargetLandscapeId.get(mappingFile.targetLandscapeId) ?? []
    if (!sources.some((source) => source.sourceLandscapeId === sourcePipeline.sourceLandscapeId)) {
      sources.push(sourcePipeline)
      sourcesByTargetLandscapeId.set(mappingFile.targetLandscapeId, sources)
    }
  })

  const result = new Map<string, MappingPipelineStatus>()
  sourcesByTargetLandscapeId.forEach((sources, targetLandscapeId) => {
    const totalSteps = Math.max(0, ...sources.map((source) => source.totalSteps))
    const completeSources = sources.filter((source) => source.completedSteps === source.totalSteps).length
    const blockedSources = sources.filter((source) => source.steps.some((step) => step.status === 'blocked')).length
    const incompleteSources = sources.length - completeSources - blockedSources
    const currentStep = sources
      .map((source) => source.currentStep)
      .find((stepId) => stepId)
      ?? ''

    result.set(targetLandscapeId, {
      totalSources: sources.length,
      completeSources,
      incompleteSources,
      blockedSources,
      maxCompletedSteps: Math.max(0, ...sources.map((source) => source.completedSteps)),
      totalSteps,
      currentStep,
      sources: [...sources].sort((left, right) =>
        left.jurisdiction.localeCompare(right.jurisdiction)
        || left.title.localeCompare(right.title, 'de', { sensitivity: 'base' })),
    })
  })

  return result
}

function buildCanonicalAtomicDescendantsByGoalId(report: CoverageReport): Map<string, Set<string>> {
  const landscape = readLandscapeForReport(report)
  const result = new Map<string, Set<string>>()
  if (!landscape) return result
  const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal]))

  const collect = (goalId: string, visiting = new Set<string>()): Set<string> => {
    const cached = result.get(goalId)
    if (cached) return cached
    if (visiting.has(goalId)) return new Set<string>()
    visiting.add(goalId)

    const goal = goalById.get(goalId)
    const atomicGoalIds = new Set<string>()
    if (goal) {
      if (isAtomicGoal(goal)) {
        atomicGoalIds.add(goal.id)
      } else {
        ;(goal.contains ?? []).forEach((rawChildId) => {
          const childId = rawChildId.includes(':') ? rawChildId.split(':').pop()! : rawChildId
          collect(childId, visiting).forEach((atomicGoalId) => atomicGoalIds.add(atomicGoalId))
        })
      }
    }

    visiting.delete(goalId)
    result.set(goalId, atomicGoalIds)
    return atomicGoalIds
  }

  landscape.goals.forEach((goal) => collect(goal.id))
  return result
}

function targetIntersectsView(
  canonicalGoalId: string | undefined,
  viewAtomicGoalIds: Set<string>,
  canonicalAtomicDescendantsByGoalId: Map<string, Set<string>>,
): boolean {
  if (!canonicalGoalId) return false
  if (viewAtomicGoalIds.has(canonicalGoalId)) return true
  const descendants = canonicalAtomicDescendantsByGoalId.get(canonicalGoalId)
  if (!descendants) return false
  for (const goalId of descendants) {
    if (viewAtomicGoalIds.has(goalId)) return true
  }
  return false
}

function expandSourceAtomicGoalIds(
  sourceLandscapeId: string,
  goalId: string,
  sourceGoalClosureByLandscapeId: Map<string, Map<string, Set<string>>>,
): Set<string> {
  const closure = sourceGoalClosureByLandscapeId.get(sourceLandscapeId)?.get(goalId)
  return closure && closure.size > 0 ? closure : new Set([goalId])
}

function sourceGoalKey(sourceLandscapeId: string, goalId: string): string {
  return `${sourceLandscapeId}:${goalId}`
}

function readReverseSourceCoverageByJurisdiction(
  report: CoverageReport,
  viewAtomicGoalIdsByJurisdiction: Map<string, Set<string>>,
): Map<string, {
  sourceAtomicGoals: number
  sourceMappedToViewAtomicGoals: number
  unmappedSourceAtomicGoals: number
  sourceExtractedGoals: number
  sourceUnregisteredGoals: number
  sourceExtractedAtomicGoals: number
  sourceUnregisteredAtomicGoals: number
  sourceOriginalGoals: number
  sourceFullyCoveredOriginalGoals: number
  sourcePartiallyCoveredOriginalGoals: number
  sourceUncoveredOriginalGoals: number
}> {
  const sourceLandscapeJurisdictionById = readSourceLandscapeJurisdictionById()
  const sourceGoalMembershipByLandscapeId = readSourceGoalMembershipByLandscapeId()
  const sourceGoalClosureByLandscapeId = readSourceGoalClosureByLandscapeId()
  const sourceExtractedGoalIdsByLandscapeId = readExtractedSourceGoalIdsByLandscapeId()
  const sourceExtractedAtomicGoalIdsByLandscapeId = readExtractedSourceAtomicGoalIdsByLandscapeId()
  const sourceExtractionLandscapeIds = new Set(sourceExtractedGoalIdsByLandscapeId.keys())
  const canonicalAtomicDescendantsByGoalId = buildCanonicalAtomicDescendantsByGoalId(report)
  const landscape = readLandscapeForReport(report)
  const canonicalGoalById = new Map((landscape?.goals ?? []).map((goal) => [goal.id, goal]))
  const mappingFiles = readGoalMappingFilesForReport(report)
  const mappingsByJurisdiction = new Map<string, Array<GoalMappingEntry & { sourceLandscapeId: string }>>()
  const sourceLandscapeIdsByJurisdiction = new Map<string, Set<string>>()

  for (const mappingFile of mappingFiles) {
    if (typeof mappingFile.sourceLandscapeId !== 'string') continue
    if (
      sourceExtractionLandscapeIds.has(mappingFile.sourceLandscapeId)
      && (typeof mappingFile.sourceExtractionPath !== 'string' || mappingFile.sourceExtractionPath.trim().length === 0)
    ) {
      continue
    }
    const jurisdiction = sourceLandscapeJurisdictionById.get(mappingFile.sourceLandscapeId)
    if (!jurisdiction) continue
    const sourceLandscapeIds = sourceLandscapeIdsByJurisdiction.get(jurisdiction) ?? new Set<string>()
    sourceLandscapeIds.add(mappingFile.sourceLandscapeId)
    sourceLandscapeIdsByJurisdiction.set(jurisdiction, sourceLandscapeIds)

    const entries = mappingsByJurisdiction.get(jurisdiction) ?? []
    const reviewedCoveredSourceGoalIds = typeof mappingFile.sourceExtractionPath === 'string'
      && mappingFile.sourceExtractionPath.trim().length > 0
      ? new Set(
        (mappingFile.decisions ?? [])
          .filter((decision) => decision.decision === 'mapped')
          .map((decision) => decision.sourceGoalId)
          .filter((sourceGoalId): sourceGoalId is string => typeof sourceGoalId === 'string' && sourceGoalId.trim().length > 0),
      )
      : null
    for (const mapping of mappingFile.mappings ?? []) {
      if (
        reviewedCoveredSourceGoalIds
        && (!mapping.legacyGoalId || !reviewedCoveredSourceGoalIds.has(mapping.legacyGoalId))
      ) {
        continue
      }
      entries.push({ ...mapping, sourceLandscapeId: mappingFile.sourceLandscapeId })
    }
    mappingsByJurisdiction.set(jurisdiction, entries)
  }

  const result = new Map<string, {
    sourceAtomicGoals: number
    sourceMappedToViewAtomicGoals: number
    unmappedSourceAtomicGoals: number
    sourceExtractedGoals: number
    sourceUnregisteredGoals: number
    sourceExtractedAtomicGoals: number
    sourceUnregisteredAtomicGoals: number
    sourceOriginalGoals: number
    sourceFullyCoveredOriginalGoals: number
    sourcePartiallyCoveredOriginalGoals: number
    sourceUncoveredOriginalGoals: number
  }>()

  for (const [jurisdiction, sourceLandscapeIds] of sourceLandscapeIdsByJurisdiction.entries()) {
    const explicitViewAtomicGoalIds = viewAtomicGoalIdsByJurisdiction.get(jurisdiction)
    const viewAtomicGoalIds = explicitViewAtomicGoalIds !== undefined
      ? explicitViewAtomicGoalIds
      : new Set(
        taughtGoalReports(report)
          .filter((goal) =>
            goal.goalType === 'atomic'
            && (goal.compiledApplicability.jurisdiction ?? []).includes(jurisdiction)
            && isCurriculumSourceCoverageGoal(canonicalGoalById.get(goal.goalId)))
          .map((goal) => goal.goalId),
      )
    const sourceExtractedGoalIds = new Set<string>()
    const sourceExtractedAtomicGoalIds = new Set<string>()
    const sourceAtomicGoalIds = new Set<string>()
    const sourceOriginalGoalIds = new Set<string>()
    const atomicClosureBySourceOriginalGoalId = new Map<string, Set<string>>()
    const expandForCoverage = (sourceLandscapeId: string, goalId: string): Set<string> =>
      sourceExtractionLandscapeIds.has(sourceLandscapeId)
        ? new Set([goalId])
        : expandSourceAtomicGoalIds(sourceLandscapeId, goalId, sourceGoalClosureByLandscapeId)

    for (const sourceLandscapeId of sourceLandscapeIds) {
      ;(sourceExtractedGoalIdsByLandscapeId.get(sourceLandscapeId) ?? new Set<string>())
        .forEach((goalId) => sourceExtractedGoalIds.add(sourceGoalKey(sourceLandscapeId, goalId)))
      ;(sourceExtractedAtomicGoalIdsByLandscapeId.get(sourceLandscapeId) ?? new Set<string>())
        .forEach((goalId) => sourceExtractedAtomicGoalIds.add(sourceGoalKey(sourceLandscapeId, goalId)))

      const extractedMembershipGoalIds = sourceExtractedGoalIdsByLandscapeId.get(sourceLandscapeId)
      const membershipGoalIds = extractedMembershipGoalIds && extractedMembershipGoalIds.size > 0
        ? extractedMembershipGoalIds
        : sourceGoalMembershipByLandscapeId.get(sourceLandscapeId)
        ?? new Set((mappingsByJurisdiction.get(jurisdiction) ?? [])
          .filter((mapping) => mapping.sourceLandscapeId === sourceLandscapeId)
          .map((mapping) => mapping.legacyGoalId)
          .filter((goalId): goalId is string => typeof goalId === 'string' && goalId.trim().length > 0))
      membershipGoalIds.forEach((goalId) => {
        const sourceOriginalGoalId = sourceGoalKey(sourceLandscapeId, goalId)
        const atomicClosure = new Set<string>()
        expandForCoverage(sourceLandscapeId, goalId).forEach((atomicGoalId) => {
          const atomicGoalKey = sourceGoalKey(sourceLandscapeId, atomicGoalId)
          sourceAtomicGoalIds.add(atomicGoalKey)
          atomicClosure.add(atomicGoalKey)
        })
        sourceOriginalGoalIds.add(sourceOriginalGoalId)
        atomicClosureBySourceOriginalGoalId.set(sourceOriginalGoalId, atomicClosure)
      })
    }

    const mappedSourceAtomicGoalIds = new Set<string>()
    for (const mapping of mappingsByJurisdiction.get(jurisdiction) ?? []) {
      if (!mapping.legacyGoalId) continue
      if (!targetIntersectsView(mapping.canonicalGoalId, viewAtomicGoalIds, canonicalAtomicDescendantsByGoalId)) {
        continue
      }
      expandForCoverage(mapping.sourceLandscapeId, mapping.legacyGoalId)
        .forEach((atomicGoalId) => mappedSourceAtomicGoalIds.add(sourceGoalKey(mapping.sourceLandscapeId, atomicGoalId)))
    }

    const mappedSourceAtomicGoalIdsInUniverse = new Set(
      Array.from(mappedSourceAtomicGoalIds).filter((goalId) => sourceAtomicGoalIds.has(goalId)),
    )
    const unmappedSourceAtomicGoals = Array.from(sourceAtomicGoalIds)
      .filter((goalId) => !mappedSourceAtomicGoalIdsInUniverse.has(goalId)).length
    const sourceUnregisteredGoals = Array.from(sourceExtractedGoalIds)
      .filter((goalId) => !sourceOriginalGoalIds.has(goalId)).length
    const sourceUnregisteredAtomicGoals = Array.from(sourceExtractedAtomicGoalIds)
      .filter((goalId) => !sourceAtomicGoalIds.has(goalId)).length
    let sourceFullyCoveredOriginalGoals = 0
    let sourcePartiallyCoveredOriginalGoals = 0
    let sourceUncoveredOriginalGoals = 0
    for (const atomicClosure of atomicClosureBySourceOriginalGoalId.values()) {
      const closureGoalIds = Array.from(atomicClosure)
      const coveredGoalIds = closureGoalIds.filter((goalId) => mappedSourceAtomicGoalIdsInUniverse.has(goalId))
      if (closureGoalIds.length > 0 && coveredGoalIds.length === closureGoalIds.length) {
        sourceFullyCoveredOriginalGoals += 1
      } else if (coveredGoalIds.length > 0) {
        sourcePartiallyCoveredOriginalGoals += 1
      } else {
        sourceUncoveredOriginalGoals += 1
      }
    }
    result.set(jurisdiction, {
      sourceAtomicGoals: sourceAtomicGoalIds.size,
      sourceMappedToViewAtomicGoals: mappedSourceAtomicGoalIdsInUniverse.size,
      unmappedSourceAtomicGoals,
      sourceExtractedGoals: sourceExtractedGoalIds.size,
      sourceUnregisteredGoals,
      sourceExtractedAtomicGoals: sourceExtractedAtomicGoalIds.size,
      sourceUnregisteredAtomicGoals,
      sourceOriginalGoals: sourceOriginalGoalIds.size,
      sourceFullyCoveredOriginalGoals,
      sourcePartiallyCoveredOriginalGoals,
      sourceUncoveredOriginalGoals,
    })
  }

  return result
}

export function readJurisdictionCoverageByLandscapeId(
  applicabilityCompilation: ApplicabilityCompilationResult,
  compositionViewFilesByLandscapeId?: ReadonlyMap<string, readonly string[]>,
): Map<string, JurisdictionCoverage> {
  const coverageByLandscapeId = new Map<string, JurisdictionCoverage>()
  const surrogateEntriesByKey = readAcceptedSurrogateEvidenceByKey()

  applicabilityCompilation.reports.forEach((report) => {
    const rawAtomicGoals = report.goals.filter((goal) => goal.goalType === 'atomic')
    const taughtGoals = taughtGoalReports(report)
    const taughtAtomicGoals = taughtGoals.filter((goal) => goal.goalType === 'atomic')
    const landscape = readLandscapeForReport(report)
    const canonicalGoalById = new Map((landscape?.goals ?? []).map((goal) => [goal.id, goal]))
    const {
      canonicalViewPresent,
      canonicalViewAtomicGoalIds,
      viewAtomicGoalIdsByJurisdiction,
    } = readCompositionViewAtomicGoalIds(report, compositionViewFilesByLandscapeId?.get(report.landscapeId))
    const reverseSourceCoverageByJurisdiction = readReverseSourceCoverageByJurisdiction(
      report,
      viewAtomicGoalIdsByJurisdiction,
    )
    const canonicalAtomicGoalIds = canonicalViewPresent
      ? canonicalViewAtomicGoalIds
      : new Set(taughtAtomicGoals.map((goal) => goal.goalId))
    const sourceCoverageAtomicGoalIds = new Set(
      Array.from(canonicalAtomicGoalIds).filter((goalId) =>
        isCurriculumSourceCoverageGoal(canonicalGoalById.get(goalId))),
    )
    const totalAtomicGoals = sourceCoverageAtomicGoalIds.size
    const jurisdictions = report.projections.map((projection) => {
      const projectionFindings = report.findings.filter((finding) =>
        finding.dimension === 'jurisdiction' && finding.value === projection.value)
      const diagnosticPartialOnlyWarnings = projectionFindings.filter((finding) =>
        finding.severity === 'diagnostic' && finding.code === 'APV-202').length
      const blockingWarnings = projectionFindings.filter((finding) =>
        finding.severity === 'warning').length
      const visibleGoals = taughtGoals.filter((goal) =>
        (goal.compiledApplicability.jurisdiction ?? []).includes(projection.value))
      const viewAtomicGoalIds = viewAtomicGoalIdsByJurisdiction.get(projection.value)
      const visibleAtomicGoalReports = (viewAtomicGoalIds !== undefined
        ? taughtAtomicGoals.filter((goal) => viewAtomicGoalIds.has(goal.goalId))
        : visibleGoals.filter((goal) => goal.goalType === 'atomic' && canonicalAtomicGoalIds.has(goal.goalId)))
        .filter((goal) => sourceCoverageAtomicGoalIds.has(goal.goalId))
      const visibleAtomicGoals = visibleAtomicGoalReports.length
      const visibleClusterGoals = Math.max(0, visibleGoals.length - visibleAtomicGoals)
      const coverageEvidence = createCoverageEvidenceChecker(
        report,
        projection.value,
        surrogateEntriesByKey,
        canonicalGoalById,
      )
      const sourceBackedAtomicGoals = visibleAtomicGoalReports.filter((goal) =>
        coverageEvidence.hasCoverageBackedJurisdictionEvidence(goal)).length
      const surrogateBackedAtomicGoals = visibleAtomicGoalReports.filter((goal) =>
        !hasDirectSourceBackedJurisdictionEvidence(goal, projection.value)
        && coverageEvidence.hasReviewedRequiresClosureSurrogateEvidence(goal)).length
      const unsupportedAssignedAtomicGoals = visibleAtomicGoalReports.filter((goal) =>
        !coverageEvidence.hasCoverageBackedJurisdictionEvidence(goal)).length
      const partialSourceLinkedAtomicGoals = visibleAtomicGoalReports.filter((goal) =>
        !coverageEvidence.hasCoverageBackedJurisdictionEvidence(goal)
        && isPartialSourceLinkedJurisdictionEvidence(goal.evidence, projection.value)).length
      const reverseSourceCoverage = reverseSourceCoverageByJurisdiction.get(projection.value) ?? {
        sourceAtomicGoals: 0,
        sourceMappedToViewAtomicGoals: 0,
        unmappedSourceAtomicGoals: 0,
        sourceExtractedGoals: 0,
        sourceUnregisteredGoals: 0,
        sourceExtractedAtomicGoals: 0,
        sourceUnregisteredAtomicGoals: 0,
        sourceOriginalGoals: 0,
        sourceFullyCoveredOriginalGoals: 0,
        sourcePartiallyCoveredOriginalGoals: 0,
        sourceUncoveredOriginalGoals: 0,
      }
      const labels = JURISDICTION_LABELS[projection.value]
      const hasSourceBackedAtomicCoverage = sourceBackedAtomicGoals > 0
      const hasFullSourceBackedAtomicCoverage = visibleAtomicGoals > 0 && sourceBackedAtomicGoals === visibleAtomicGoals
      const hasFullReverseSourceCoverage = reverseSourceCoverage.sourceAtomicGoals === 0
        || reverseSourceCoverage.unmappedSourceAtomicGoals === 0
      const hasFullSourceRegistration = reverseSourceCoverage.sourceExtractedGoals === 0
        ? reverseSourceCoverage.sourceOriginalGoals === 0
        : reverseSourceCoverage.sourceUnregisteredGoals === 0
          && reverseSourceCoverage.sourceUnregisteredAtomicGoals === 0
      const status: JurisdictionCoverageStatus = projection.errors > 0
        || unsupportedAssignedAtomicGoals > 0
        || reverseSourceCoverage.unmappedSourceAtomicGoals > 0
        || reverseSourceCoverage.sourceUnregisteredGoals > 0
        || reverseSourceCoverage.sourceUnregisteredAtomicGoals > 0
        || (reverseSourceCoverage.sourceOriginalGoals > 0 && reverseSourceCoverage.sourceExtractedGoals === 0)
        ? 'error'
        : !hasSourceBackedAtomicCoverage
          ? 'none'
          : !hasFullSourceBackedAtomicCoverage
              || !hasFullReverseSourceCoverage
              || !hasFullSourceRegistration
              || blockingWarnings > 0
            ? 'partial'
            : 'covered'

      return {
        jurisdiction: projection.value,
        labelDe: labels.de,
        labelEn: labels.en,
        visibleGoals: visibleGoals.length,
        visibleAtomicGoals,
        visibleClusterGoals,
        viewAtomicGoals: visibleAtomicGoals,
        sourceBackedAtomicGoals,
        surrogateBackedAtomicGoals,
        unsupportedAssignedAtomicGoals,
        partialSourceLinkedAtomicGoals,
        sourceAtomicGoals: reverseSourceCoverage.sourceAtomicGoals,
        sourceMappedToViewAtomicGoals: reverseSourceCoverage.sourceMappedToViewAtomicGoals,
        unmappedSourceAtomicGoals: reverseSourceCoverage.unmappedSourceAtomicGoals,
        sourceExtractedGoals: reverseSourceCoverage.sourceExtractedGoals,
        sourceUnregisteredGoals: reverseSourceCoverage.sourceUnregisteredGoals,
        sourceExtractedAtomicGoals: reverseSourceCoverage.sourceExtractedAtomicGoals,
        sourceUnregisteredAtomicGoals: reverseSourceCoverage.sourceUnregisteredAtomicGoals,
        sourceOriginalGoals: reverseSourceCoverage.sourceOriginalGoals,
        sourceFullyCoveredOriginalGoals: reverseSourceCoverage.sourceFullyCoveredOriginalGoals,
        sourcePartiallyCoveredOriginalGoals: reverseSourceCoverage.sourcePartiallyCoveredOriginalGoals,
        sourceUncoveredOriginalGoals: reverseSourceCoverage.sourceUncoveredOriginalGoals,
        errors: projection.errors,
        warnings: blockingWarnings,
        diagnosticPartialOnlyWarnings,
        atomicCoveragePercent: roundPercent(visibleAtomicGoals, totalAtomicGoals),
        sourceBackedCoveragePercent: roundPercent(sourceBackedAtomicGoals, visibleAtomicGoals),
        sourceReverseCoveragePercent: roundPercent(
          reverseSourceCoverage.sourceMappedToViewAtomicGoals,
          reverseSourceCoverage.sourceAtomicGoals,
        ),
        status,
      } satisfies JurisdictionCoverageEntry
    })

    const maxVisibleAtomicGoals = Math.max(0, ...jurisdictions.map((entry) => entry.visibleAtomicGoals))
    const maxSourceBackedAtomicGoals = Math.max(0, ...jurisdictions.map((entry) => entry.sourceBackedAtomicGoals))
    const maxAtomicCoveragePercent = Math.max(0, ...jurisdictions.map((entry) => entry.atomicCoveragePercent))
    const maxSourceBackedCoveragePercent = Math.max(
      0,
      ...jurisdictions.map((entry) => entry.sourceBackedCoveragePercent),
    )
    const sourceCompleteJurisdictions = jurisdictions.filter((entry) =>
      entry.visibleAtomicGoals > 0
        && entry.sourceBackedAtomicGoals === entry.visibleAtomicGoals
        && entry.unsupportedAssignedAtomicGoals === 0
        && entry.unmappedSourceAtomicGoals === 0
        && entry.sourceUnregisteredGoals === 0
        && entry.sourceUnregisteredAtomicGoals === 0
        && !(entry.sourceOriginalGoals > 0 && entry.sourceExtractedGoals === 0)
        && entry.errors === 0).length
    coverageByLandscapeId.set(report.landscapeId, {
      dimension: 'jurisdiction',
      emptyCanonicalViewProjection: canonicalViewPresent && canonicalViewAtomicGoalIds.size === 0,
      totalJurisdictions: jurisdictions.length,
      totalAtomicGoals,
      rawAtomicGoals: rawAtomicGoals.length,
      coveredJurisdictions: jurisdictions.filter((entry) => entry.visibleAtomicGoals > 0).length,
      sourceBackedJurisdictions: jurisdictions.filter((entry) => entry.sourceBackedAtomicGoals > 0).length,
      sourceCompleteJurisdictions,
      cleanJurisdictions: jurisdictions.filter((entry) => entry.status === 'covered').length,
      partialJurisdictions: jurisdictions.filter((entry) => entry.status === 'partial').length,
      errorJurisdictions: jurisdictions.filter((entry) => entry.status === 'error').length,
      maxVisibleAtomicGoals,
      maxSourceBackedAtomicGoals,
      maxAtomicCoveragePercent,
      maxSourceBackedCoveragePercent,
      unsupportedAssignedAtomicGoals: jurisdictions.reduce(
        (sum, entry) => sum + entry.unsupportedAssignedAtomicGoals,
        0,
      ),
      surrogateBackedAtomicGoals: jurisdictions.reduce(
        (sum, entry) => sum + entry.surrogateBackedAtomicGoals,
        0,
      ),
      partialSourceLinkedAtomicGoals: jurisdictions.reduce(
        (sum, entry) => sum + entry.partialSourceLinkedAtomicGoals,
        0,
      ),
      sourceAtomicGoals: jurisdictions.reduce((sum, entry) => sum + entry.sourceAtomicGoals, 0),
      sourceMappedToViewAtomicGoals: jurisdictions.reduce(
        (sum, entry) => sum + entry.sourceMappedToViewAtomicGoals,
        0,
      ),
      unmappedSourceAtomicGoals: jurisdictions.reduce((sum, entry) => sum + entry.unmappedSourceAtomicGoals, 0),
      sourceExtractedGoals: jurisdictions.reduce((sum, entry) => sum + entry.sourceExtractedGoals, 0),
      sourceUnregisteredGoals: jurisdictions.reduce((sum, entry) => sum + entry.sourceUnregisteredGoals, 0),
      sourceExtractedAtomicGoals: jurisdictions.reduce((sum, entry) => sum + entry.sourceExtractedAtomicGoals, 0),
      sourceUnregisteredAtomicGoals: jurisdictions.reduce((sum, entry) => sum + entry.sourceUnregisteredAtomicGoals, 0),
      sourceOriginalGoals: jurisdictions.reduce((sum, entry) => sum + entry.sourceOriginalGoals, 0),
      sourceFullyCoveredOriginalGoals: jurisdictions.reduce(
        (sum, entry) => sum + entry.sourceFullyCoveredOriginalGoals,
        0,
      ),
      sourcePartiallyCoveredOriginalGoals: jurisdictions.reduce(
        (sum, entry) => sum + entry.sourcePartiallyCoveredOriginalGoals,
        0,
      ),
      sourceUncoveredOriginalGoals: jurisdictions.reduce((sum, entry) => sum + entry.sourceUncoveredOriginalGoals, 0),
      jurisdictions,
    })
  })

  return coverageByLandscapeId
}

function evaluateCompositionViews(count: number): RuleResult {
  return makeRule(
    'CQR-401',
    count > 0 ? 'pass' : 'not_configured',
    count > 0 ? `${count} composition view(s) are registered.` : 'No composition view is registered for this curriculum.',
    { compositionViews: count },
  )
}

function evaluateApplicabilityWarnings(
  metrics: Record<string, number> | undefined,
): RuleResult {
  const activeWarnings = metrics?.activeWarnings ?? 0
  const rawActiveWarnings = activeWarnings
  const diagnosticPartialOnlyWarnings = metrics?.diagnosticCode_APV_202 ?? 0
  const acceptedWarnings = metrics?.acceptedWarnings ?? 0
  const obsoleteAcceptedWarnings = metrics?.obsoleteAcceptedWarnings ?? 0
  const unresolvedWarnings = activeWarnings + obsoleteAcceptedWarnings
  const topMetricDetails = (
    prefix: string,
    label: string,
    limit: number,
    excludedKeys: string[] = [],
  ): string[] => Object.entries(metrics ?? {})
    .filter(([key]) => key.startsWith(prefix))
    .filter(([key]) => !excludedKeys.includes(key.slice(prefix.length)))
    .sort(([, left], [, right]) => right - left)
    .slice(0, limit)
    .map(([key, count]) => `${label} ${metricLabel(key.slice(prefix.length))}: ${count}`)

  const details = [
    ...(diagnosticPartialOnlyWarnings > 0
      ? [`non-blocking partial-only applicability diagnostics APV-202: ${diagnosticPartialOnlyWarnings}`]
      : []),
    ...topMetricDetails(
      'activeCode_',
      'active warning type',
      5,
    ),
    ...topMetricDetails(
      'activeJurisdiction_',
      'active warning jurisdiction',
      10,
    ),
    ...topMetricDetails('diagnosticCode_', 'diagnostic finding type', 3),
    ...topMetricDetails('acceptedCode_', 'accepted current warning type', 3),
    ...topMetricDetails('obsoleteCode_', 'obsolete accepted warning type', 3),
  ]

  return makeRule(
    'CQR-501',
    unresolvedWarnings === 0 ? 'pass' : 'warn',
    unresolvedWarnings === 0
      ? acceptedWarnings > 0
        ? `${acceptedWarnings} accepted applicability warning(s) are current and no active applicability warning debt is visible.`
        : 'No active applicability warning debt is visible.'
      : `${activeWarnings} active and ${obsoleteAcceptedWarnings} obsolete accepted applicability warning(s) need review${diagnosticPartialOnlyWarnings > 0 ? `; ${diagnosticPartialOnlyWarnings} partial-only diagnostic finding(s) are non-blocking` : ''}.`,
    {
      activeWarnings,
      rawActiveWarnings,
      diagnosticPartialOnlyWarnings,
      acceptedWarnings,
      obsoleteAcceptedWarnings,
    },
    details,
  )
}

function sourceOriginalUrlIssues(mappingPipeline: MappingPipelineStatus | undefined): string[] {
  if (!mappingPipeline) return []

  return mappingPipeline.sources
    .filter((source) => source.sourceKind === 'source-extraction')
    .flatMap((source) => {
      const documents = source.sourceDocuments ?? []
      if (documents.length === 0) {
        return [`${source.jurisdiction} ${source.title}: no structured original source document metadata is present`]
      }
      return documents
        .filter((document) => !document.hasUsableUrl)
        .map((document) =>
          `${source.jurisdiction} ${source.title}: original source document "${document.title}" has no usable official HTTP(S) URL`)
    })
}

function evaluateSourceSnapshotIngestion(
  coverage: JurisdictionCoverage | undefined,
  mappingPipeline: MappingPipelineStatus | undefined,
): RuleResult {
  if (!coverage) {
    return makeRule('CQR-000', 'not_configured', 'No source-ingestion projection is available for this curriculum.')
  }

  const urlIssues = sourceOriginalUrlIssues(mappingPipeline)
  const missingSourceInventories = coverage.jurisdictions.filter((entry) =>
    entry.sourceOriginalGoals > 0 && entry.sourceExtractedGoals === 0)
  const unregistered = coverage.jurisdictions.filter((entry) =>
    entry.sourceUnregisteredGoals > 0 || entry.sourceUnregisteredAtomicGoals > 0)
  const empty = coverage.jurisdictions.filter((entry) =>
    entry.sourceOriginalGoals === 0 && entry.sourceExtractedGoals === 0 && entry.sourceAtomicGoals === 0)
  const completeJurisdictions = coverage.jurisdictions.filter((entry) =>
    entry.sourceExtractedGoals > 0
      && entry.sourceUnregisteredGoals === 0
      && entry.sourceUnregisteredAtomicGoals === 0).length
  const status: RuleStatus = missingSourceInventories.length > 0 || unregistered.length > 0 || urlIssues.length > 0
    ? 'fail'
    : completeJurisdictions < coverage.totalJurisdictions
      ? 'warn'
      : 'pass'

  return makeRule(
    'CQR-000',
    status,
    status === 'pass'
      ? `All ${coverage.totalJurisdictions} declared Bundesland source inventories are readable, linked to official source URLs, and fully registered.`
      : `${completeJurisdictions}/${coverage.totalJurisdictions} declared Bundesland source inventories are readable and fully registered; ${urlIssues.length} original source URL issue(s).`,
    {
      totalJurisdictions: coverage.totalJurisdictions,
      completeSourceJurisdictions: completeJurisdictions,
      emptySourceJurisdictions: empty.length,
      missingReadableSourceInventoryJurisdictions: missingSourceInventories.length,
      originalSourceUrlIssues: urlIssues.length,
      sourceExtractedGoals: coverage.sourceExtractedGoals,
      sourceOriginalGoals: coverage.sourceOriginalGoals,
      sourceUnregisteredGoals: coverage.sourceUnregisteredGoals,
      sourceExtractedAtomicGoals: coverage.sourceExtractedAtomicGoals,
      sourceUnregisteredAtomicGoals: coverage.sourceUnregisteredAtomicGoals,
    },
    [
      ...missingSourceInventories.map((entry) =>
        `${entry.jurisdiction}: ${entry.sourceOriginalGoals} source original goal(s) are registered, but no readable source inventory goals were extracted`),
      ...unregistered.map((entry) =>
        `${entry.jurisdiction}: ${entry.sourceUnregisteredGoals} extracted source goal(s) and ${entry.sourceUnregisteredAtomicGoals} extracted source atom(s) are not registered in membership/closure`),
      ...empty.map((entry) => `${entry.jurisdiction}: no source inventory goals are registered or extracted`),
      ...urlIssues,
    ],
  )
}

export function evaluateJurisdictionCoverage(coverage: JurisdictionCoverage | undefined): RuleResult {
  if (!coverage) {
    return makeRule('CQR-003', 'not_configured', 'No Bundesland coverage projection is available for this curriculum.')
  }

  const uncovered = coverage.jurisdictions.filter((entry) => entry.sourceBackedAtomicGoals === 0)
  const incomplete = coverage.jurisdictions.filter((entry) => entry.sourceBackedAtomicGoals < entry.visibleAtomicGoals)
  const unsupported = coverage.jurisdictions.filter((entry) => entry.unsupportedAssignedAtomicGoals > 0)
  const sourceUnmapped = coverage.jurisdictions.filter((entry) => entry.unmappedSourceAtomicGoals > 0)
  const warninged = coverage.jurisdictions.filter((entry) => entry.warnings > 0)
  const errored = coverage.jurisdictions.filter((entry) => entry.errors > 0)
  const minSourceBackedAtomicGoals = coverage.jurisdictions.length > 0
    ? Math.min(...coverage.jurisdictions.map((entry) => entry.sourceBackedAtomicGoals))
    : 0
  const fullCoverageJurisdictions = coverage.sourceCompleteJurisdictions
  const emptyCanonicalViewProjection = coverage.emptyCanonicalViewProjection === true
  const status: RuleStatus = emptyCanonicalViewProjection
    || errored.length > 0
    || unsupported.length > 0
    || sourceUnmapped.length > 0
    ? 'fail'
    : fullCoverageJurisdictions < coverage.totalJurisdictions
      ? 'warn'
      : 'pass'

  return makeRule(
    'CQR-003',
    status,
    status === 'pass'
      ? `All ${coverage.totalJurisdictions} declared Bundesland projection(s) have source-backed atom-level view coverage, no unsupported assignments, and complete source-to-view mapping.`
      : `${fullCoverageJurisdictions}/${coverage.totalJurisdictions} declared Bundesland projection(s) have source-backed atom-level view coverage, no unsupported assignments, and complete source-to-view mapping.`,
    {
      totalJurisdictions: coverage.totalJurisdictions,
      emptyCanonicalViewProjection: emptyCanonicalViewProjection ? 1 : 0,
      coveredJurisdictions: coverage.coveredJurisdictions,
      sourceBackedJurisdictions: coverage.sourceBackedJurisdictions,
      sourceCompleteJurisdictions: coverage.sourceCompleteJurisdictions,
      fullCoverageJurisdictions,
      uncoveredJurisdictions: uncovered.length,
      incompleteJurisdictions: incomplete.length,
      unsupportedAssignmentJurisdictions: unsupported.length,
      sourceUnmappedJurisdictions: sourceUnmapped.length,
      unsupportedAssignedAtomicGoals: coverage.unsupportedAssignedAtomicGoals,
      unmappedSourceAtomicGoals: coverage.unmappedSourceAtomicGoals,
      sourceAtomicGoals: coverage.sourceAtomicGoals,
      sourceMappedToViewAtomicGoals: coverage.sourceMappedToViewAtomicGoals,
      sourceOriginalGoals: coverage.sourceOriginalGoals,
      sourceFullyCoveredOriginalGoals: coverage.sourceFullyCoveredOriginalGoals,
      sourcePartiallyCoveredOriginalGoals: coverage.sourcePartiallyCoveredOriginalGoals,
      sourceUncoveredOriginalGoals: coverage.sourceUncoveredOriginalGoals,
      surrogateBackedAtomicGoals: coverage.surrogateBackedAtomicGoals,
      partialSourceLinkedAtomicGoals: coverage.partialSourceLinkedAtomicGoals,
      warningedJurisdictions: warninged.length,
      cleanJurisdictions: coverage.cleanJurisdictions,
      partialJurisdictions: coverage.partialJurisdictions,
      errorJurisdictions: coverage.errorJurisdictions,
      minSourceBackedAtomicGoals,
      maxVisibleAtomicGoals: coverage.maxVisibleAtomicGoals,
      maxSourceBackedAtomicGoals: coverage.maxSourceBackedAtomicGoals,
      totalAtomicGoals: coverage.totalAtomicGoals,
    },
    [
      ...(emptyCanonicalViewProjection ? ['Existing national composition views expose no source-coverage targets. Registered source obligations remain required.'] : []),
      ...errored.map((entry) => `${entry.jurisdiction}: ${entry.errors} projection error(s), ${entry.sourceBackedAtomicGoals}/${entry.visibleAtomicGoals} source-backed view atomic goal(s)`),
      ...unsupported.map((entry) => `${entry.jurisdiction}: ${entry.unsupportedAssignedAtomicGoals} assigned atomic goal(s) without source-backed Lehrplan evidence`),
      ...sourceUnmapped.map((entry) => `${entry.jurisdiction}: ${entry.unmappedSourceAtomicGoals} source Lehrplan atom(s) do not map into the Bundesland view`),
      ...incomplete.map((entry) => `${entry.jurisdiction}: ${entry.sourceBackedAtomicGoals}/${entry.visibleAtomicGoals} source-backed view atomic goal(s)`),
      ...uncovered.map((entry) => `${entry.jurisdiction}: no source-backed atomic goals`),
    ],
  )
}

function evaluateSourceGoalCountPlausibility(pipeline: MappingPipelineStatus | undefined): RuleResult {
  if (!pipeline) {
    return makeRule(
      'CQR-005',
      'not_configured',
      'No source-extraction pipeline status is available for source-goal count plausibility.',
    )
  }

  const peerBaselineFailures: string[] = []
  const granularityFailures: string[] = []
  let peerBaselineChecks = 0
  let granularityChecks = 0
  const sourceExtractionSources = pipeline.sources.filter((source) => source.sourceKind === 'source-extraction')

  sourceExtractionSources.forEach((source) => {
    source.steps.forEach((step) => {
      step.checks.forEach((check) => {
        if (check.id === 'source-goal-count-peer-baseline') {
          peerBaselineChecks += 1
          if (!check.passed) {
            peerBaselineFailures.push(`${source.jurisdiction}: ${source.title} - ${check.details}`)
          }
        }
        if (check.id === 'source-goal-granularity-peer-audit') {
          granularityChecks += 1
          if (!check.passed) {
            granularityFailures.push(`${source.jurisdiction}: ${source.title} - ${check.details}`)
          }
        }
      })
    })
  })

  const failures = [...peerBaselineFailures, ...granularityFailures]
  const status: RuleStatus = failures.length > 0 ? 'warn' : 'pass'

  return makeRule(
    'CQR-005',
    status,
    status === 'pass'
      ? 'Source-goal counts are inside the configured peer-baseline corridor or explicitly reviewed.'
      : `${failures.length} source-goal count plausibility issue(s) need review before this curriculum can be treated as mature.`,
    {
      sourceExtractionSources: sourceExtractionSources.length,
      peerBaselineChecks,
      failedPeerBaselineChecks: peerBaselineFailures.length,
      granularityChecks,
      failedGranularityChecks: granularityFailures.length,
    },
    failures,
  )
}

export function deriveScopeMaturity(rules: RuleResult[], compositionVisibilityRequired = true): MaturityLevel {
  if (rules.find((rule) => rule.id === 'CQR-101')?.status !== 'pass') return 'M0'
  if (rules.find((rule) => rule.id === 'CQR-102')?.status !== 'pass') return 'M1'
  if (rules.find((rule) => rule.id === 'CQR-103')?.status !== 'pass') return 'M1'
  const routeEndpointVisibility = rules.find((rule) => rule.id === 'CQR-104')
  if ((compositionVisibilityRequired || routeEndpointVisibility) && routeEndpointVisibility?.status !== 'pass') return 'M2'
  if (rules.find((rule) => rule.id === 'CQR-201')?.status !== 'pass') return 'M2'
  if (rules.find((rule) => rule.id === 'CQR-202')?.status !== 'pass') return 'M2'
  if (rules.find((rule) => rule.id === 'CQR-203')?.status !== 'pass') return 'M3'
  return 'M4'
}

export function applyGraphMaturityCeiling(curriculumRules: RuleResult[], scopes: ScopeStatus[]): ScopeStatus[] {
  const graphReady = curriculumRules.find((rule) => rule.id === 'CQR-001')?.status === 'pass'
    && curriculumRules.find((rule) => rule.id === 'CQR-002')?.status === 'pass'
  return graphReady ? scopes : scopes.map((scope) => ({ ...scope, maturity: 'M0' }))
}

export function deriveCurriculumMaturity(curriculumRules: RuleResult[], scopes: ScopeStatus[]): MaturityLevel {
  const graphReady = curriculumRules.find((rule) => rule.id === 'CQR-001')?.status === 'pass'
    && curriculumRules.find((rule) => rule.id === 'CQR-002')?.status === 'pass'
  if (!graphReady) return 'M0'
  if (curriculumRules.find((rule) => rule.id === 'CQR-000')?.status !== 'pass') return 'M0'
  if (curriculumRules.find((rule) => rule.id === 'CQR-003')?.status !== 'pass') return 'M1'
  if (curriculumRules.find((rule) => rule.id === 'CQR-004')?.status !== 'pass') return 'M1'
  if (curriculumRules.find((rule) => rule.id === 'CQR-005')?.status !== 'pass') return 'M1'

  const routeScopes = scopes.filter((scope) => scope.rules.some((rule) => rule.id === 'CQR-101'))
  if (routeScopes.length === 0) return 'M2'
  if (!routeScopes.every((scope) => scope.rules.find((rule) => rule.id === 'CQR-101')?.status === 'pass')) return 'M2'
  if (!routeScopes.every((scope) => scope.maturity === 'M2' || scope.maturity === 'M3' || scope.maturity === 'M4')) return 'M2'
  if (!routeScopes.every((scope) => scope.maturity === 'M3' || scope.maturity === 'M4')) return 'M3'
  if (!routeScopes.every((scope) => scope.maturity === 'M4')) return 'M4'

  const m5Ready = curriculumRules.find((rule) => rule.id === 'CQR-301')?.status === 'pass'
    && curriculumRules.find((rule) => rule.id === 'CQR-401')?.status === 'pass'
    && curriculumRules.find((rule) => rule.id === 'CQR-501')?.status === 'pass'
  if (!m5Ready) return 'M4'

  if (curriculumRules.find((rule) => rule.id === 'CQR-302')?.status !== 'pass') return 'M5'
  return curriculumRules.find((rule) => rule.id === 'CQR-303')?.status === 'pass' ? 'M7' : 'M6'
}

function pushGeneratedMarkdownNotice(lines: string[]): void {
  lines.push('> Generated artifact. Do not edit manually.')
  lines.push('>')
  lines.push('> Generated by: `app/scripts/generateCurriculumQualityStatus.ts`')
  lines.push('> Regenerate with: `cd app && npm run quality:curriculum-status`')
  lines.push('> Source of truth: `app/scripts/generateCurriculumQualityStatus.ts`')
  lines.push('> Source of truth: `curricula/`')
  lines.push('')
}

function appendCourseLevels(lines: string[], status: StatusDocument, [heading, ...columns]: string[]) {
  const rows = status.curricula.filter(curriculum => curriculum.courses)
  if (!rows.length) return
  lines.push(heading, '', `| ${columns.join(' | ')} |`, `| ${columns.map(() => '---').join(' | ')} |`,
    ...rows.map(row => `| ${[row.subject, ...row.courses!.map(course => course.level)].join(' | ')} |`), '')
}

function appendLearningFlow(lines: string[], status: StatusDocument, de: boolean) {
  const subjects = status.curricula.filter(c => c.learningFlow)
  if (!subjects.length) return
  lines.push(de ? '## Didaktisch geprüfte Einheiten' : '## Reviewed learning units', '')
  for (const { subject, learningFlow } of subjects) {
    const { units, paths, pathsComplete } = learningFlow!
    const accepted = units.filter(u => u.accepted).length
    const routes = pathsComplete ? paths.filter(p => p.accepted).length + '/' + paths.length : de ? 'Umfang offen' : 'scope open'
    lines.push(de ? `- ${subject} · ${accepted}/${units.length} Einheiten · Abiturlernwege · ${routes}`
      : `- ${subject} · ${accepted}/${units.length} units · Abitur learning paths · ${routes}`)
  }
  lines.push('', de ? 'Die Erfassung der Kursangebote läuft. M8 bleibt offen.'
    : 'Course coverage is still being established. M8 remains open.', '')
}

function renderMarkdown(status: StatusDocument): string {
  const lines: string[] = []
  const sourceEvidenceLabel = (source: MappingPipelineSourceStatus): string => {
    if (source.sourceKind === 'source-extraction') {
      const documents = source.sourceDocuments ?? []
      const available = documents.filter((document) => document.available).length
      const linked = documents.filter((document) => document.hasUsableUrl).length
      return documents.length > 0
        ? `${linked}/${documents.length} URL; local cache ${available}/${documents.length}`
        : '0 original source(s)'
    }
    if (source.sourceKind === 'legacy-snapshot') return 'Snapshot diagnostic'
    return 'No extraction'
  }
  const sourceExtractionProgress = (pipeline?: MappingPipelineStatus): string => {
    if (!pipeline) return '-'
    const sourceExtractionSources = pipeline.sources.filter((source) => source.sourceKind === 'source-extraction')
    const ready = sourceExtractionSources.filter((source) =>
      source.steps.some((step) => step.id === 'MAPPING-1' && step.status === 'complete')).length
    return `${ready}/${pipeline.totalSources}`
  }

  lines.push('# Curriculum Quality Status')
  lines.push('')
  pushGeneratedMarkdownNotice(lines)
  lines.push(`Rules version: ${status.rulesVersion}`)
  const proof = status.prerequisiteReductionProof
  if (proof) lines.push(`Review binding: ${proof.proofContract}; ${proof.mode}; ${proof.auditScope}; registry=${proof.registryDigest}; goals=${proof.affectedGoalIds.join(',')}`)
  if (status.historicalReviewReuseIssue) lines.push(`Historical review reuse unavailable; reviews are checked against current content only: ${status.historicalReviewReuseIssue}`)
  lines.push('')
  lines.push('## Summary')
  lines.push('')
  lines.push('| Metric | Value |')
  lines.push('| --- | ---: |')
  lines.push(`| Curricula | ${status.summary.curricula} |`)
  Object.entries(status.summary.maturity).forEach(([level, count]) => {
    lines.push(`| ${level} | ${count} |`)
  })
  lines.push('')
  appendLearningFlow(lines, status, false)
  lines.push('## Curricula')
  lines.push('')
  lines.push('| Curriculum | Maturity | Goals | Atomic | Passage extraction | Bundeslaender | QA scopes | Warn | Fail |')
  lines.push('| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
  status.curricula.forEach((curriculum) => {
    const allRules = [...curriculum.rules, ...curriculum.scopes.flatMap((scope) => scope.rules)]
    const warnCount = allRules.filter((rule) => rule.status === 'warn').length
    const failCount = allRules.filter((rule) => rule.status === 'fail').length
    const jurisdictionCoverage = curriculum.jurisdictionCoverage
      ? `${curriculum.jurisdictionCoverage.sourceCompleteJurisdictions}/${curriculum.jurisdictionCoverage.totalJurisdictions}`
      : '-'
    const pipeline = sourceExtractionProgress(curriculum.mappingPipeline)
    lines.push(`| ${curriculum.title} | ${curriculum.maturity} | ${curriculum.goals} | ${curriculum.atomicGoals} | ${pipeline} | ${jurisdictionCoverage} | ${curriculum.scopes.length} | ${warnCount} | ${failCount} |`)
  })
  lines.push('')
  appendCourseLevels(lines, status, ['## Courses without a Land', 'Subject', 'Lower secondary', 'Basic course', 'Advanced course'])
  lines.push('## Mapping Pipeline')
  lines.push('')
  lines.push('| Curriculum | Source | Jurisdiction | Original sources | Complete | Current step | Passages | Source goals | Exact | Partial | Exact share | Duration projection | Evidence note |')
  lines.push('| --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |')
  status.curricula.forEach((curriculum) => {
    curriculum.mappingPipeline?.sources.forEach((source) => {
      const evidenceNote = source.sourceKind === 'legacy-snapshot' ? 'not pipeline-capable: no passage extraction' : ''
      const durationProjection = source.durationProjectionAudit
        ? `${source.durationProjectionAudit.coveredEvidenceLinks}/${source.durationProjectionAudit.evidenceLinks}; diff ${source.durationProjectionAudit.canonicalGoalsWithDifferentG8G9Evidence ?? 0}; open ${source.durationProjectionAudit.uncoveredEvidenceLinks}`
        : '-'
      const mappedSourceGoals = source.mappedSourceGoals ?? Math.max(0, source.sourceGoals - (source.unmappedSourceGoals ?? 0))
      const exactShare = mappedSourceGoals > 0
        ? Math.round(((source.exactMappings ?? 0) / mappedSourceGoals) * 100)
        : 0
      lines.push(`| ${curriculum.title} | ${source.title} | ${source.jurisdiction || '-'} | ${sourceEvidenceLabel(source)} | ${source.completedSteps}/${source.totalSteps} | ${source.currentStep || '-'} | ${source.passages} | ${source.sourceGoals} | ${source.exactMappings ?? 0} | ${source.partialMappings ?? 0} | ${exactShare}% | ${durationProjection} | ${evidenceNote} |`)
    })
  })
  lines.push('')
  lines.push('## Bundesland Coverage')
  lines.push('')
  lines.push('| Curriculum | Complete | DE source-view atoms | Raw atoms | Source-backed states | Extracted source goals | Registered source originals | Fully covered originals | Unregistered source goals | Extracted source atoms | Unregistered source atoms | Unsupported assignments | Unmapped source atoms | Partial | Error | Max source-backed view coverage |')
  lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
  status.curricula.forEach((curriculum) => {
    const coverage = curriculum.jurisdictionCoverage
    if (!coverage) return
    lines.push(`| ${curriculum.title} | ${coverage.sourceCompleteJurisdictions}/${coverage.totalJurisdictions} | ${coverage.totalAtomicGoals} | ${coverage.rawAtomicGoals} | ${coverage.sourceBackedJurisdictions} | ${coverage.sourceExtractedGoals} | ${coverage.sourceOriginalGoals} | ${coverage.sourceFullyCoveredOriginalGoals} | ${coverage.sourceUnregisteredGoals} | ${coverage.sourceExtractedAtomicGoals} | ${coverage.sourceUnregisteredAtomicGoals} | ${coverage.unsupportedAssignedAtomicGoals} | ${coverage.unmappedSourceAtomicGoals} | ${coverage.partialJurisdictions} | ${coverage.errorJurisdictions} | ${coverage.maxSourceBackedAtomicGoals} (${coverage.maxSourceBackedCoveragePercent}%) |`)
  })
  lines.push('')
  lines.push('## Rule Catalog')
  lines.push('')
  lines.push('| Rule | Target | Category | Description |')
  lines.push('| --- | --- | --- | --- |')
  status.ruleCatalog.forEach((rule) => {
    lines.push(`| ${rule.id} | ${rule.maturityTarget} | ${rule.category} | ${rule.description} |`)
  })
  lines.push('')
  return `${lines.join('\n')}\n`
}

const ruleCategoryLabelsDe: Record<QualityRuleDefinition['category'], string> = {
  graph: 'Graph',
  applicability: 'Geltungsbereich',
  route: 'Lernroute',
  assessment: 'Prüfung',
  review: 'Review',
  view: 'Sicht',
}

const ruleDescriptionsDe: Record<string, string> = {
  'CQR-000': 'Originale Quelleninventare sind lesbar, mit offiziellen HTTP(S)-Quell-URLs verknüpft und ihre extrahierten Ziele sind im Quellmitgliedschafts- und Abschluss-Ledger registriert.',
  'CQR-001': 'Jede deklarierte aktuelle kanonische Wurzel besteht die gemeinsame Prüfung qualifizierter Referenzen und effektiver DAG-Zyklenfreiheit, die strukturelle atomare `requires`-Normalform, explizite Typkonsistenz sowie deterministische transitive Minimalität einschließlich relevanter Fremdvererbung.',
  'CQR-002': 'Gespeicherte Typ-Metadaten stimmen mit der strukturellen Klassifikation in atomare Ziele und Cluster überein.',
  'CQR-003': 'Quellenabdeckungs-Atome der Bundesländer-Composition-Views sind quellgestützt und registrierte Quelloriginale werden vollständig durch Sichtatome abgedeckt.',
  'CQR-004': 'GK/LK-Stufen von Sek-II-Quellzielen sind nur kanonischen Zielen mit kompatiblen GK/LK-Tags zugeordnet; nicht näher spezifizierte Sek-II-Quellziele gelten standardmäßig als GK/LK, sofern keine reine LK-Entscheidung explizit geprüft wurde.',
  'CQR-005': 'Die Anzahl extrahierter Quellziele ist gegenüber der geprüften HE/BW-Vergleichsbasis plausibel oder bei starker Abweichung explizit geprüft.',
  'CQR-101': 'Konfigurierte Routen-Scopes verbinden Motivationsanker über effektive `requires`-Kanten mit den Abschluss-Autonomiezielen.',
  'CQR-102': 'Konfigurierte Routen-Scopes verbinden Motivationsanker über direkte atomare `requires`-Kanten mit den Abschluss-Autonomiezielen.',
  'CQR-103': 'Konfigurierte Routen-Scopes stützen die reguläre didaktische Sequenzierung nicht mehr auf Cluster-`requires`.',
  'CQR-104': 'Konfigurierte Routen-Scopes machen Motivationsanker und Abschluss-Autonomieziele in den relevanten lernendenseitigen Composition-Views sichtbar.',
  'CQR-201': 'Abschluss-Autonomieziele in konfigurierten Scopes verfügen über `examData`.',
  'CQR-202': '`examData` an Abschluss-Autonomiezielen ist für den Prüfungsmodus hinreichend konkret ausgearbeitet und kein Platzhaltertext.',
  'CQR-203': '`examData` an Abschluss-Autonomiezielen enthält Freigabestatus, abgedeckte Ziele, abgedeckte Stränge und Anforderungsniveau-Metadaten. Eine vollständige Arbeit, die nur den Einstieg ihrer Stufe voraussetzt, nennt Stränge und Anforderungsniveau.',
  'CQR-301': 'Konfigurierte Ledger zur semantischen Atomizität sind vollständig, aktuell und frei von offenen Prüfeinträgen.',
  'CQR-302': 'Konfigurierte Lernkarten-Ledger entscheiden für reguläre atomare Ziele explizit, ob Auswendiglernen fachlich begründet ist; jede beibehaltene Primärkarte und jedes bestehende Memory-Deck ist rückverfolgbar belegt, und konfigurierte Composition-Views zeigen referenzierte Memory-Knoten dort an, wo zugehörige Ziele sichtbar sind.',
  'CQR-303': 'Der zentrale Fünf-Gate-Bericht belegt einen nichtleeren aktuellen `curricularAtomic`-Umfang, den vollständigen D/P/A/M/V-Durchschnitt, bestandene Pflichtprüfungen und keine blockierenden Befunde. Technische Visualisierungs-Rückstellungen gelten weiterhin als unvollständig; KI-Evidenz ersetzt niemals menschliche Freigabe.',
  'CQR-401': 'Für das Curriculum liegt mindestens eine geprüfte lernendenseitige Composition-View vor.',
  'CQR-501': 'Aktive Geltungsbereichs-Warnungen sind behoben und akzeptierte Warneinträge passen weiterhin zum aktuellen Befundstand.',
}

function renderMarkdownDe(status: StatusDocument): string {
  const lines: string[] = []
  const sourceEvidenceLabelDe = (source: MappingPipelineSourceStatus): string => {
    if (source.sourceKind === 'source-extraction') {
      const documents = source.sourceDocuments ?? []
      const available = documents.filter((document) => document.available).length
      const linked = documents.filter((document) => document.hasUsableUrl).length
      return documents.length > 0
        ? `${linked}/${documents.length} URL; lokaler Cache ${available}/${documents.length}`
        : '0 Originalquelle(n)'
    }
    if (source.sourceKind === 'legacy-snapshot') return 'Snapshot-Diagnose'
    return 'Keine Extraktion'
  }
  const sourceExtractionProgress = (pipeline?: MappingPipelineStatus): string => {
    if (!pipeline) return '-'
    const sourceExtractionSources = pipeline.sources.filter((source) => source.sourceKind === 'source-extraction')
    const ready = sourceExtractionSources.filter((source) =>
      source.steps.some((step) => step.id === 'MAPPING-1' && step.status === 'complete')).length
    return `${ready}/${pipeline.totalSources}`
  }

  lines.push('# Curriculum-Qualitätsstatus')
  lines.push('')
  pushGeneratedMarkdownNotice(lines)
  lines.push(`Regelwerk-Version: ${status.rulesVersion}`)
  const proof = status.prerequisiteReductionProof
  if (proof) lines.push(`Review-Bindung: ${proof.proofContract}; ${proof.mode}; ${proof.auditScope}; registry=${proof.registryDigest}; goals=${proof.affectedGoalIds.join(',')}`)
  if (status.historicalReviewReuseIssue) lines.push(`Historische Review-Wiederverwendung nicht verfügbar; Reviews werden ausschließlich gegen den aktuellen Inhalt geprüft: ${status.historicalReviewReuseIssue}`)
  lines.push('')
  lines.push('## Zusammenfassung')
  lines.push('')
  lines.push('| Kennzahl | Wert |')
  lines.push('| --- | ---: |')
  lines.push(`| Curricula | ${status.summary.curricula} |`)
  Object.entries(status.summary.maturity).forEach(([level, count]) => {
    lines.push(`| ${level} | ${count} |`)
  })
  lines.push('')
  appendLearningFlow(lines, status, true)
  lines.push('## Curricula')
  lines.push('')
  lines.push('| Curriculum | Reifegrad | Ziele | Atomar | Passagenextraktion | Bundesländer | QS-Scopes | Warnungen | Fehler |')
  lines.push('| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
  status.curricula.forEach((curriculum) => {
    const allRules = [...curriculum.rules, ...curriculum.scopes.flatMap((scope) => scope.rules)]
    const warnCount = allRules.filter((rule) => rule.status === 'warn').length
    const failCount = allRules.filter((rule) => rule.status === 'fail').length
    const jurisdictionCoverage = curriculum.jurisdictionCoverage
      ? `${curriculum.jurisdictionCoverage.sourceCompleteJurisdictions}/${curriculum.jurisdictionCoverage.totalJurisdictions}`
      : '-'
    const pipeline = sourceExtractionProgress(curriculum.mappingPipeline)
    lines.push(`| ${curriculum.title} | ${curriculum.maturity} | ${curriculum.goals} | ${curriculum.atomicGoals} | ${pipeline} | ${jurisdictionCoverage} | ${curriculum.scopes.length} | ${warnCount} | ${failCount} |`)
  })
  lines.push('')
  appendCourseLevels(lines, status, ['## Kurse ohne Land', 'Fach', 'Bis Klasse 10', 'Grundkurs', 'Leistungskurs'])
  lines.push('## Mapping-Pipeline')
  lines.push('')
  lines.push('| Curriculum | Quelle | Bundesland | Originalquellen | Abgeschlossen | Aktueller Schritt | Passagen | Quellziele | Exakt | Teilweise | Exakt-Anteil | Dauerprojektion | Evidenzhinweis |')
  lines.push('| --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |')
  status.curricula.forEach((curriculum) => {
    curriculum.mappingPipeline?.sources.forEach((source) => {
      const evidenceNote = source.sourceKind === 'legacy-snapshot' ? 'nicht pipelinefähig: keine Passagenextraktion' : ''
      const durationProjection = source.durationProjectionAudit
        ? `${source.durationProjectionAudit.coveredEvidenceLinks}/${source.durationProjectionAudit.evidenceLinks}; Diff ${source.durationProjectionAudit.canonicalGoalsWithDifferentG8G9Evidence ?? 0}; offen ${source.durationProjectionAudit.uncoveredEvidenceLinks}`
        : '-'
      const mappedSourceGoals = source.mappedSourceGoals ?? Math.max(0, source.sourceGoals - (source.unmappedSourceGoals ?? 0))
      const exactShare = mappedSourceGoals > 0
        ? Math.round(((source.exactMappings ?? 0) / mappedSourceGoals) * 100)
        : 0
      lines.push(`| ${curriculum.title} | ${source.title} | ${source.jurisdiction || '-'} | ${sourceEvidenceLabelDe(source)} | ${source.completedSteps}/${source.totalSteps} | ${source.currentStep || '-'} | ${source.passages} | ${source.sourceGoals} | ${source.exactMappings ?? 0} | ${source.partialMappings ?? 0} | ${exactShare}% | ${durationProjection} | ${evidenceNote} |`)
    })
  })
  lines.push('')
  lines.push('## Bundesländer-Abdeckung')
  lines.push('')
  lines.push('| Curriculum | Vollständig | DE-Quellsicht-Atome | Rohatome | Quellgestützte Länder | Extrahierte Quellziele | Registrierte Quelloriginale | Voll abgedeckte Originale | Unregistrierte Quellziele | Extrahierte Quellatome | Unregistrierte Quellatome | Nicht gestützte Zuordnungen | Nicht zugeordnete Quellatome | Teilweise | Fehler | Max. quellgestützte Sichtabdeckung |')
  lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
  status.curricula.forEach((curriculum) => {
    const coverage = curriculum.jurisdictionCoverage
    if (!coverage) return
    lines.push(`| ${curriculum.title} | ${coverage.sourceCompleteJurisdictions}/${coverage.totalJurisdictions} | ${coverage.totalAtomicGoals} | ${coverage.rawAtomicGoals} | ${coverage.sourceBackedJurisdictions} | ${coverage.sourceExtractedGoals} | ${coverage.sourceOriginalGoals} | ${coverage.sourceFullyCoveredOriginalGoals} | ${coverage.sourceUnregisteredGoals} | ${coverage.sourceExtractedAtomicGoals} | ${coverage.sourceUnregisteredAtomicGoals} | ${coverage.unsupportedAssignedAtomicGoals} | ${coverage.unmappedSourceAtomicGoals} | ${coverage.partialJurisdictions} | ${coverage.errorJurisdictions} | ${coverage.maxSourceBackedAtomicGoals} (${coverage.maxSourceBackedCoveragePercent}%) |`)
  })
  lines.push('')
  lines.push('## Regelkatalog')
  lines.push('')
  lines.push('| Regel | Zielstufe | Kategorie | Beschreibung |')
  lines.push('| --- | --- | --- | --- |')
  status.ruleCatalog.forEach((rule) => {
    const categoryLabel = ruleCategoryLabelsDe[rule.category] ?? rule.category
    const descriptionDe = ruleDescriptionsDe[rule.id] ?? rule.description
    lines.push(`| ${rule.id} | ${rule.maturityTarget} | ${categoryLabel} | ${descriptionDe} |`)
  })
  return `${lines.join('\n')}\n`
}

async function generateStatus(inputs: VerificationInputReader, assertCurrent: () => void) {
  const shouldCheck = process.argv.includes('--check')
  inputs.readText(resolve(repoRoot, 'app/scripts/lib/learningFlowInventory.ts'))
  inputs.readText(resolve(repoRoot, 'app/scripts/reportMathPhysicsNativeInventory.ts'))
  inputs.readText(resolve(repoRoot, 'app/src/utils/unitLearningMaterial.ts'))
  inputs.readText(resolve(repoRoot, 'app/src/goalTypes.ts'))
  inputs.readText(resolve(repoRoot, 'app/scripts/lib/learningFlowQuality.ts'))
  inputs.readText(resolve(repoRoot, 'app/scripts/lib/nationalStageProjection.ts'))
  inputs.readText(resolve(repoRoot, 'app/scripts/lib/nationalCourseEndpoints.ts'))
  inputs.readText(resolve(repoRoot, 'scripts/config/canonical-course-mathematik.json'))
  inputs.readText(resolve(repoRoot, 'scripts/config/canonical-course-physik.json'))
  inputs.readText(resolve(repoRoot, 'scripts/config/canonical-course-chemie.json'))
  inputs.readText(resolve(repoRoot, 'scripts/config/canonical-course-biologie.json'))
  inputs.readText(resolve(repoRoot, 'scripts/config/canonical-course-wirtschaft.json'))
  inputs.readText(resolve(repoRoot, 'scripts/config/canonical-course-politik-und-wirtschaft.json'))
  inputs.readText(resolve(repoRoot, 'app/scripts/lib/explicitAtomicRouteEndpoints.ts'))
  inputs.readText(resolve(repoRoot, 'app/scripts/lib/compositionStageRouteMembership.ts'))
  inputs.readText(resolve(repoRoot, 'app/src/utils/learnerCompositionScopeMatching.ts'))
  for (const path of PHYSICS_QA_SELECTOR_INPUT_PATHS) inputs.readText(resolve(repoRoot, path))
  inputs.readText(resolve(repoRoot, 'app/scripts/lib/schoolCourseQuality.ts'))
  const schoolCourseReport = JSON.parse(inputs.readText(resolve(repoRoot, schoolCourseReportPath))) as SchoolCourseReport
  const routeProfiles = createRouteProfiles(repoRoot, inputs)
  const { entries, sources } = loadCurrentCurriculumCatalog(inputs)
  const currentCatalog = requireCompleteCurrentCatalog(entries, sources)
  // G17 always evaluates every complete current root, before optional reuse of
  // historical review evidence. No migration proof can replace this result.
  const graphRules = new Map(currentCatalog.map(landscape => [
    landscape.landscapeId, evaluateGraphIntegrity(currentCatalog, landscape.landscapeId),
  ]))
  const loadedLandscapes = entries.map(({ path, landscape }) => ({
    file: resolve(repoRoot, path), landscape: landscape as SkillLandscape,
  }))
  const { context: prerequisiteReductionContext, diagnostic: historicalReviewReuseIssue, detail: historicalReviewReuseDetail } = await loadOptionalHistoricalReviewContext()
  if (historicalReviewReuseIssue) console.warn(historicalReviewReuseIssue, historicalReviewReuseDetail ?? '')
  const applicabilityCompilation = buildApplicabilityCompilation()
  const semanticConfigsByLandscapeId = readSemanticConfigs()
  const memoryCardReviewConfigsByLandscapeId = readMemoryCardReviewConfigs()
  const goalVisualizationQaLedgers = readGoalVisualizationQaLedgers()
  const deepUnderstandingReport = await generateDeepUnderstandingRollout(undefined, prerequisiteReductionContext)
  const compositionViewCountsByLandscapeId = readCompositionViewCountsByLandscapeId()
  const applicabilityWarningMetricsByLandscapeId = readApplicabilityWarningMetricsByLandscapeId(applicabilityCompilation)
  const jurisdictionCoverageByLandscapeId = readJurisdictionCoverageByLandscapeId(applicabilityCompilation)
  const mappingPipelineByLandscapeId = readMappingPipelineByLandscapeId()


  const curricula = loadedLandscapes
    .map(({ file, landscape }) => {
      const atomicGoals = landscape.goals.filter(isAtomicGoal).length
      const jurisdictionCoverage = jurisdictionCoverageByLandscapeId.get(landscape.landscapeId)
      const mappingPipeline = mappingPipelineByLandscapeId.get(landscape.landscapeId)
      const memoryCardReviewConfigs = memoryCardReviewConfigsByLandscapeId.get(landscape.landscapeId) ?? []
      const curriculumRules: RuleResult[] = [
        withoutSumsOverSubjects(landscape, graphRules.get(landscape.landscapeId)!),
        evaluateTypeConsistency(landscape),
        evaluateSourceSnapshotIngestion(jurisdictionCoverage, mappingPipeline),
        evaluateJurisdictionCoverage(jurisdictionCoverage),
        evaluateCourseLevelMappingConsistency(landscape, undefined, undefined, readSharedGoalCourseLevels(
          applicabilityCompilation.reports.find(report => report.landscapeId === landscape.landscapeId))),
        evaluateSourceGoalCountPlausibility(mappingPipeline),
        evaluateSemanticAtomicity(landscape, semanticConfigsByLandscapeId.get(landscape.landscapeId) ?? []),
      ]
      curriculumRules.push(
        evaluateMemoryCardReview(landscape, memoryCardReviewConfigs),
        evaluateDeepUnderstandingQa(landscape, toRepoPath(file), deepUnderstandingReport),
        evaluateCompositionViews(compositionViewCountsByLandscapeId.get(landscape.landscapeId) ?? 0),
        evaluateApplicabilityWarnings(applicabilityWarningMetricsByLandscapeId.get(landscape.landscapeId)),
      )
      const scopedProfiles = routeProfiles.filter((profile) => profile.landscapeId === landscape.landscapeId)
      const scopes = applyGraphMaturityCeiling(curriculumRules, scopedProfiles.map((profile) => evaluateRouteProfile(
        landscape,
        profile,
        applicabilityCompilation,
        loadedLandscapes.map(entry => entry.landscape),
      )))
      if (scopes.length === 0) {
        curriculumRules.push(makeRule(
          'CQR-101',
          'not_configured',
          'No explicit route-coverage profile is registered for this curriculum.',
        ))
      }

      const maturity = deriveCurriculumMaturity(curriculumRules, scopes)
      const subject = landscape.landscapeId === CANONICAL_GYM_MATH_LANDSCAPE_ID ? 'mathematik'
        : landscape.landscapeId === CANONICAL_GYM_PHYSICS_LANDSCAPE_ID ? 'physik' : undefined
      const learningFlow = subject && learningFlowStatus(repoRoot, inputs, subject, landscape,
        loadedLandscapes.map(entry => entry.landscape), maturity === 'M7')
      const courses = schoolCourseReport.courses.find(row => row.landscapeId === landscape.landscapeId)?.wholeCourses
        .map(whole => ({ course: whole.course, level: wholeCourseLevel<MaturityLevel>(maturity, whole) }))
      return {
        landscapeId: landscape.landscapeId,
        title: landscape.title,
        subject: landscape.subject,
        frameworkId: landscape.frameworkId,
        path: toRepoPath(file),
        maturity,
        ...(courses ? { courses, level: courses.map(row => row.level).sort()[0] } : {}),
        ...(learningFlow ? { learningFlow } : {}),
        humanTrialBlockingFindings: countHumanTrialBlockingFindings(landscape, goalVisualizationQaLedgers),
        goals: landscape.goals.length,
        atomicGoals,
        clusterGoals: landscape.goals.length - atomicGoals,
        jurisdictionCoverage: jurisdictionCoverageByLandscapeId.get(landscape.landscapeId),
        mappingPipeline,
        scopes,
        rules: curriculumRules,
      } satisfies CurriculumStatus
    })
    .sort((left, right) => left.title.localeCompare(right.title, 'de', { sensitivity: 'base' }))

  const allRules = curricula.flatMap((curriculum) => [
    ...curriculum.rules,
    ...curriculum.scopes.flatMap((scope) => scope.rules),
  ])
  const maturity: Record<MaturityLevel, number> = { M0: 0, M1: 0, M2: 0, M3: 0, M4: 0, M5: 0, M6: 0, M7: 0 }
  curricula.forEach((curriculum) => {
    maturity[curriculum.maturity] += 1
  })
  const ruleStatus: Record<RuleStatus, number> = { pass: 0, warn: 0, fail: 0, not_configured: 0 }
  allRules.forEach((rule) => {
    ruleStatus[rule.status] += 1
  })

  // No time stamp: every pull request writes this file, and a line that all of them change is a merge conflict each time.
  const status: StatusDocument = {
    ...(deepUnderstandingReport.prerequisiteReductionProof ? {
      prerequisiteReductionProof: deepUnderstandingReport.prerequisiteReductionProof,
    } : {}),
    ...(historicalReviewReuseIssue ? { historicalReviewReuseIssue } : {}),
    schemaVersion: 1,
    rulesVersion: 'curriculum-quality-v6',
    generatedBy: 'app/scripts/generateCurriculumQualityStatus.ts',
    sources: {
      canonicalRoot: toRepoPath(canonicalRoot),
      sourceExtractionRoot: toRepoPath(sourceExtractionRoot),
      semanticAtomicityRoot: toRepoPath(semanticAtomicityRoot),
      memoryCardReviewRoot: toRepoPath(memoryCardReviewRoot),
      goalVisualizationQaRoot: toRepoPath(goalVisualizationQaRoot),
      deepUnderstandingReportGenerator: 'app/scripts/reportDeepUnderstandingRollout.ts',
      compositionViewRoot: toRepoPath(compositionViewRoot),
      acceptedWarningsPath: toRepoPath(acceptedWarningsPath),
      sourceLandscapeRegistryPath: toRepoPath(sourceLandscapeRegistryPath),
      sourceGoalMembershipRegistryPath: toRepoPath(sourceGoalMembershipRegistryPath),
      sourceGoalClosureRegistryPath: toRepoPath(sourceGoalClosureRegistryPath),
      surrogateEvidencePath: toRepoPath(surrogateEvidencePath),
    },
    summary: {
      curricula: curricula.length,
      maturity,
      ruleStatus,
    },
    ruleCatalog,
    curricula,
  }

  const jsonOutput = `${JSON.stringify(status, null, 2)}\n`
  const markdownOutput = renderMarkdown(status)
  const markdownDeOutput = renderMarkdownDe(status)
  // Long review checks must not let a changed or truncated current catalog
  // publish results computed from an earlier input generation.
  assertCurrent()
  if (shouldCheck) {
    const stale = [
      [statusJsonPath, jsonOutput],
      [statusMarkdownPath, markdownOutput],
      [statusMarkdownDePath, markdownDeOutput],
    ].filter(([file, expected]) => !existsSync(file) || readFileSync(file, 'utf8') !== expected)
    if (stale.length > 0) {
      stale.forEach(([file]) => console.error(`${toRepoPath(file)} is stale. Run: npm run quality:curriculum-status`))
      process.exitCode = 1
      return
    }
    console.log('Curriculum quality status is up to date.')
    return
  }

  mkdirSync(statusDir, { recursive: true })
  writeFileSync(statusJsonPath, jsonOutput, 'utf8')
  writeFileSync(statusMarkdownPath, markdownOutput, 'utf8')
  writeFileSync(statusMarkdownDePath, markdownDeOutput, 'utf8')
  console.log(`Wrote ${toRepoPath(statusJsonPath)}`)
  console.log(`Wrote ${toRepoPath(statusMarkdownPath)}`)
  console.log(`Wrote ${toRepoPath(statusMarkdownDePath)}`)
}

function renderStatusMarkdownFromExistingJson(): void {
  const status = JSON.parse(readFileSync(statusJsonPath, 'utf8')) as StatusDocument
  const markdownOutput = renderMarkdown(status)
  const markdownDeOutput = renderMarkdownDe(status)
  mkdirSync(statusDir, { recursive: true })
  writeFileSync(statusMarkdownPath, markdownOutput, 'utf8')
  writeFileSync(statusMarkdownDePath, markdownDeOutput, 'utf8')
  console.log(`Wrote ${toRepoPath(statusMarkdownPath)}`)
  console.log(`Wrote ${toRepoPath(statusMarkdownDePath)}`)
}

const main = async () => {
  if (process.argv.includes('--markdown-from-json')) {
    renderStatusMarkdownFromExistingJson()
    return
  }
  await withVerificationInputSnapshot(generateStatus)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  })
}
