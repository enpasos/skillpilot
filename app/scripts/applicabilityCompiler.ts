import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ApplicabilityMap, LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import { normalizeJurisdictionCode, type KnownJurisdiction } from '../src/utils/jurisdictionMetadata'
import { discoverActiveMemoryCardReviewConfigs } from './memoryCardReviewConfigDiscovery'
import { applyMappingReplacements } from './lib/goalMappingReplacement'
import { withSharedBlocks, type SchoolBlock, type SchoolCourse } from './lib/schoolBuildingBlocks'
import { liveVerificationInputs, withVerificationInputSnapshot, type VerificationInputReader } from './lib/verificationInputSnapshot'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(scriptDir, '../..')
const curriculaDir = join(repoRoot, 'curricula')
const canonicalDir = join(curriculaDir, 'DE', 'Gymnasium', 'canonical')
const canonicalOverviewFile = join(canonicalDir, 'DE_DEU_S_GYM_CANONICAL_OVERVIEW.de.json')
const sourceLandscapeRegistryFile = join(curriculaDir, 'DE', 'Gymnasium', 'provenance', 'source-landscape-registry.json')
const canonicalGoalProvenanceRegistryFile = join(curriculaDir, 'DE', 'Gymnasium', 'provenance', 'canonical-goal-provenance-registry.json')
const canonicalGoalApplicabilityOverrideRegistryFile = join(curriculaDir, 'DE', 'Gymnasium', 'provenance', 'canonical-goal-applicability-override-registry.json')
const courseConfigDir = join(repoRoot, 'scripts', 'config')
const reportDir = join(repoRoot, 'tmp', 'applicability')

const SUPPORTED_DIMENSION = 'jurisdiction' as const
type SupportedJurisdiction = KnownJurisdiction
type FindingSeverity = 'error' | 'warning' | 'diagnostic'
type FindingCode =
  | 'APV-001'
  | 'APV-002'
  | 'APV-003'
  | 'APV-101'
  | 'APV-102'
  | 'APV-103'
  | 'APV-104'
  | 'APV-201'
  | 'APV-202'
  | 'APV-203'

type EvidenceKind =
  | 'provenance'
  | 'mapping'
  | 'override'
  | 'child-union'
  | 'requires-closure'
  | 'course-block'
  | 'memory-review-origin'
  | 'assessment-requires'

interface GoalMappingEntry {
  legacyGoalId?: string
  canonicalGoalId?: string
  matchType?: string
}

interface GoalMappingFile {
  sourceLandscapeId?: string
  targetLandscapeId?: string
  mappings?: GoalMappingEntry[]
  decisions?: Array<{ sourceGoalId?: string }>
  replacesEarlierMappings?: boolean
  replacesSourceLandscapeIds?: string[]
}

interface SourceLandscapeRegistryEntry {
  landscapeId?: string
  jurisdiction?: string
  sourcePath?: string
  archivePath?: string
}

interface SourceLandscapeRegistryFile {
  version?: number
  entries?: SourceLandscapeRegistryEntry[]
}

interface LoadedCanonicalLandscape {
  file: string
  landscape: SkillLandscape
  goalById: Map<string, LearningGoal>
  rootGoalId: string | null
}

interface LoadedMappingFile {
  file: string
  sourceLandscapeId?: string
  targetLandscapeId?: string
  jurisdiction: KnownJurisdiction | null
  mappings: GoalMappingEntry[]
  decisions?: Array<{ sourceGoalId?: string }>
  replacesEarlierMappings?: boolean
  replacesSourceLandscapeIds?: string[]
}

interface MappingEvidenceReference {
  mappingFile: LoadedMappingFile
  targetGoalId: string
}

interface LoadedSourceLandscapeRegistryEntry {
  landscapeId: string
  jurisdiction: KnownJurisdiction | null
  sourcePath?: string
  archivePath?: string
}

interface LoadedSourceLandscapeRegistry {
  file: string
  entriesByLandscapeId: Map<string, LoadedSourceLandscapeRegistryEntry>
}

interface CanonicalGoalProvenanceRegistryFile {
  version?: number
  landscapes?: Array<{
    landscapeId?: string
    goalProvenance?: Record<string, unknown>
  }>
}

interface CanonicalGoalApplicabilityOverrideRegistryFile {
  version?: number
  landscapes?: Array<{
    landscapeId?: string
    goalApplicabilityOverrides?: Record<string, unknown>
  }>
}

interface LoadedCanonicalGoalProvenanceRegistry {
  file: string
  entriesByGoalId: Map<string, Record<string, unknown>>
}

interface LoadedCanonicalGoalApplicabilityOverrideRegistry {
  file: string
  entriesByGoalId: Map<string, Record<string, unknown>>
}

interface MemoryReviewOriginReference {
  reviewId: string
  reviewPath: string
  originGoalId: string
}

interface GoalRef {
  landscapeId: string
  goalId: string
}

export interface ApplicabilityEvidence {
  dimension: typeof SUPPORTED_DIMENSION
  value: SupportedJurisdiction
  kind: EvidenceKind
  source: string
  mappingStrength?: 'exact' | 'partial'
}

export interface ApplicabilityFinding {
  code: FindingCode
  severity: FindingSeverity
  landscapeId: string
  goalId?: string
  title?: string
  dimension?: string
  value?: string
  message: string
}

interface GoalApplicabilityReport {
  goalId: string
  title: string
  goalType: 'atomic' | 'cluster'
  compiledApplicability: ApplicabilityMap
  evidence: ApplicabilityEvidence[]
}

interface ProjectionReport {
  dimension: typeof SUPPORTED_DIMENSION
  value: SupportedJurisdiction
  visibleGoals: number
  errors: number
  warnings: number
  diagnostics: number
}

export interface LandscapeApplicabilityReport {
  landscapeId: string
  title: string
  file: string
  dimensions: [typeof SUPPORTED_DIMENSION]
  summary: {
    goals: number
    errors: number
    warnings: number
    diagnostics: number
  }
  goals: GoalApplicabilityReport[]
  /**
   * Goals of another subject that the course of this subject teaches with whole blocks, and the closing tasks of these
   * blocks. Their own catalog says where their own subject teaches them. Here stand the Länder whose curriculum of this
   * subject demands the block.
   */
  sharedGoals: GoalApplicabilityReport[]
  projections: ProjectionReport[]
  findings: ApplicabilityFinding[]
}

export interface ApplicabilityCompilationResult {
  reports: LandscapeApplicabilityReport[]
  summary: {
    dimensions: [typeof SUPPORTED_DIMENSION]
    supportedValues: SupportedJurisdiction[]
    landscapes: number
    goals: number
    errors: number
    warnings: number
    diagnostics: number
    reports: Array<{
      landscapeId: string
      title: string
      file: string
      goals: number
      errors: number
      warnings: number
      diagnostics: number
      projections: ProjectionReport[]
    }>
  }
}

export function hasOnlyPartialMappingSourceEvidence(
  evidence: ApplicabilityEvidence[],
  jurisdiction: string,
): boolean {
  const sourceEvidence = evidence.filter((entry) =>
    entry.dimension === SUPPORTED_DIMENSION
    && entry.value === jurisdiction
    && (entry.kind === 'provenance' || entry.kind === 'mapping'))
  return sourceEvidence.length > 0
    && sourceEvidence.every((entry) => entry.kind === 'mapping' && entry.mappingStrength === 'partial')
}

const supportedOverviewBytes = readFileSync(canonicalOverviewFile)
function loadSupportedJurisdictions(): SupportedJurisdiction[] {
  const json = JSON.parse(supportedOverviewBytes.toString('utf8')) as unknown
  if (!isSkillLandscapeJson(json)) {
    throw new Error(`Cannot load canonical overview landscape from ${canonicalOverviewFile}.`)
  }

  const supported = new Set<SupportedJurisdiction>()
  for (const filter of json.filters ?? []) {
    const jurisdiction = normalizeJurisdictionCode(filter.id)
    if (jurisdiction) {
      supported.add(jurisdiction)
    }
  }

  if (supported.size === 0) {
    throw new Error(`Canonical overview ${canonicalOverviewFile} does not declare any jurisdiction filters.`)
  }

  return Array.from(supported)
}

const SUPPORTED_JURISDICTIONS = loadSupportedJurisdictions()
const SUPPORTED_JURISDICTION_SET = new Set<SupportedJurisdiction>(SUPPORTED_JURISDICTIONS)

export function getAllJsonFiles(dir: string, files: string[] = [], inputs = liveVerificationInputs): string[] {
  const entries = [...inputs.readDirectory(dir)]
    .sort((a, b) => a.name.localeCompare(b.name))

  for (const entry of entries) {
    const file = join(dir, entry.name)
    if (entry.isDirectory()) {
      // Review inputs and historical snapshots are not live curriculum sources.
      // Their explicit QA bindings are checked by the dedicated review tools.
      if (entry.name === 'quality') continue
      getAllJsonFiles(file, files, inputs)
      continue
    }
    if (entry.name.endsWith('.json')) {
      files.push(file)
    }
  }
  return files
}

function repoRelative(file: string): string {
  return relative(repoRoot, file).replace(/\\/g, '/')
}

function isSkillLandscapeJson(value: unknown): value is SkillLandscape {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<SkillLandscape>
  return typeof candidate.landscapeId === 'string' && Array.isArray(candidate.goals)
}

function parseReference(raw: string, currentLandscapeId: string) {
  if (raw.includes(':')) {
    const [landscapeId, goalId] = raw.split(':', 2)
    return { landscapeId: landscapeId || currentLandscapeId, goalId }
  }
  return { landscapeId: currentLandscapeId, goalId: raw }
}

function goalKey(landscapeId: string, goalId: string): string {
  return `${landscapeId}:${goalId}`
}

function isAtomicGoal(goal: LearningGoal): boolean {
  return !Array.isArray(goal.contains) || goal.contains.length === 0
}

function isMemoryGoal(goal: LearningGoal): boolean {
  const tags = goal.tags ?? []
  return goal.nodeKind === 'memory'
    || tags.includes('memorization')
    || tags.some((tag) => tag.startsWith('srs-deck:'))
}

function isPracticeOrAssessmentGoal(goal: LearningGoal): boolean {
  const tags = goal.tags ?? []
  return tags.includes('Practice') || tags.includes('Assessment') || goal.examData !== undefined
}

function isApplicabilityProjectionExcluded(goal: LearningGoal): boolean {
  if (!goal.extendedData || typeof goal.extendedData !== 'object') return false
  return (goal.extendedData as Record<string, unknown>).applicabilityProjection === 'excluded'
}

function isApplicabilityMappingInheritanceBoundary(goal: LearningGoal): boolean {
  if (!goal.extendedData || typeof goal.extendedData !== 'object') return false
  return (goal.extendedData as Record<string, unknown>).applicabilityMappingInheritance === 'boundary'
}

function isApplicabilityFromRequiresEnabled(goal: LearningGoal): boolean {
  if (!isPracticeOrAssessmentGoal(goal)) return false
  if (!goal.extendedData || typeof goal.extendedData !== 'object') return false
  return (goal.extendedData as Record<string, unknown>).applicabilityFromRequires === true
}

/** Local live seed-eligibility predicate; independent of learning demand and cached applicability. */
export function assessmentApplicabilityBasisGoalRefs(goal: LearningGoal): readonly string[] | undefined {
  const extended = goal.extendedData
  if (!extended || typeof extended !== 'object' || !Object.hasOwn(extended, 'assessmentApplicabilityBasis')) return undefined
  const fail = (message: string): never => {
    throw new Error(`Assessment applicability basis at ${goal.id}: ${message}`)
  }
  if (!isAtomicGoal(goal) || goal.type === 'cluster' || !isApplicabilityFromRequiresEnabled(goal))
    return fail('requires an atomic practice/assessment with applicabilityFromRequires=true')
  if (isMemoryGoal(goal)) return fail('does not support memory endpoints')
  const basis: unknown = (extended as Record<string, unknown>).assessmentApplicabilityBasis
  if (!basis || typeof basis !== 'object' || Array.isArray(basis)
    || Object.keys(basis).length !== 2 || !Object.hasOwn(basis, 'kind') || !Object.hasOwn(basis, 'goalRefs'))
    return fail('expected exactly kind and goalRefs')
  const value = basis as Record<string, unknown>
  if (value.kind !== 'allOfGoalApplicability' || !Array.isArray(value.goalRefs) || value.goalRefs.length === 0
    || !value.goalRefs.every((ref): ref is string => typeof ref === 'string' && /^[^:\s]+(?::[^:\s]+)?$/u.test(ref)))
    return fail('expected nonempty allOfGoalApplicability goalRefs')
  if (new Set(value.goalRefs).size !== value.goalRefs.length) return fail('duplicate goalRefs')
  return Object.freeze([...value.goalRefs])
}

function isSupportedJurisdiction(value: KnownJurisdiction | null): value is SupportedJurisdiction {
  return value !== null && SUPPORTED_JURISDICTION_SET.has(value)
}

function jurisdictionFromPath(file: string): KnownJurisdiction | null {
  const normalized = file.replace(/\\/g, '/').toUpperCase()
  for (const segment of normalized.split('/')) {
    const jurisdiction = normalizeJurisdictionCode(segment)
    if (jurisdiction) {
      return jurisdiction
    }
  }
  return null
}

function loadLandscapePathIndex(inputs: VerificationInputReader = liveVerificationInputs) {
  const files = getAllJsonFiles(curriculaDir, [], inputs)
  const pathByLandscapeId = new Map<string, string>()

  for (const file of files) {
    try {
      const json = JSON.parse(inputs.readText(file)) as unknown
      if (!isSkillLandscapeJson(json)) continue

      const existing = pathByLandscapeId.get(json.landscapeId)
      if (!existing) {
        pathByLandscapeId.set(json.landscapeId, file)
        continue
      }

      const existingIsGerman = existing.endsWith('.de.json')
      const nextIsGerman = file.endsWith('.de.json')
      if (!existingIsGerman && nextIsGerman) {
        pathByLandscapeId.set(json.landscapeId, file)
      }
    } catch {
      // Ignore non-landscape JSON while building the path index.
    }
  }

  return pathByLandscapeId
}

function loadSourceLandscapeRegistry(inputs: VerificationInputReader = liveVerificationInputs): LoadedSourceLandscapeRegistry {
  const entriesByLandscapeId = new Map<string, LoadedSourceLandscapeRegistryEntry>()

  try {
    const raw = JSON.parse(inputs.readText(sourceLandscapeRegistryFile)) as SourceLandscapeRegistryFile
    if (raw.version !== 1) {
      throw new Error(`Unsupported source landscape registry version in ${repoRelative(sourceLandscapeRegistryFile)}.`)
    }

    for (const entry of raw.entries ?? []) {
      if (!entry || typeof entry.landscapeId !== 'string' || !entry.landscapeId.trim()) {
        continue
      }
      const landscapeId = entry.landscapeId.trim()
      const sourcePath = typeof entry.sourcePath === 'string' && entry.sourcePath.trim()
        ? entry.sourcePath.trim().replace(/\\/g, '/')
        : undefined
      const archivePath = typeof entry.archivePath === 'string' && entry.archivePath.trim()
        ? entry.archivePath.trim().replace(/\\/g, '/')
        : undefined

      entriesByLandscapeId.set(landscapeId, {
        landscapeId,
        jurisdiction: typeof entry.jurisdiction === 'string' ? normalizeJurisdictionCode(entry.jurisdiction) : null,
        sourcePath,
        archivePath,
      })
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error
    }
  }

  return {
    file: sourceLandscapeRegistryFile,
    entriesByLandscapeId,
  }
}

function formatRegistryEvidenceSource(
  registry: LoadedSourceLandscapeRegistry,
  entry: LoadedSourceLandscapeRegistryEntry,
): string {
  const registryRef = `${repoRelative(registry.file)}#${entry.landscapeId}`
  if (entry.archivePath) {
    return `${entry.archivePath} (${registryRef})`
  }
  if (entry.sourcePath) {
    return `${entry.sourcePath} (${registryRef})`
  }
  return registryRef
}

function loadCanonicalGoalProvenanceRegistry(inputs: VerificationInputReader = liveVerificationInputs): LoadedCanonicalGoalProvenanceRegistry {
  const entriesByGoalId = new Map<string, Record<string, unknown>>()

  try {
    const raw = JSON.parse(inputs.readText(canonicalGoalProvenanceRegistryFile)) as CanonicalGoalProvenanceRegistryFile
    if (raw.version !== 1) {
      throw new Error(`Unsupported canonical goal provenance registry version in ${repoRelative(canonicalGoalProvenanceRegistryFile)}.`)
    }

    for (const landscapeEntry of raw.landscapes ?? []) {
      if (!landscapeEntry || typeof landscapeEntry.goalProvenance !== 'object' || !landscapeEntry.goalProvenance) {
        continue
      }
      for (const [goalId, provenance] of Object.entries(landscapeEntry.goalProvenance)) {
        if (!goalId.trim() || !provenance || typeof provenance !== 'object' || Array.isArray(provenance)) continue
        entriesByGoalId.set(goalId.trim(), provenance as Record<string, unknown>)
      }
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error
    }
  }

  return {
    file: canonicalGoalProvenanceRegistryFile,
    entriesByGoalId,
  }
}

function loadCanonicalGoalApplicabilityOverrideRegistry(inputs: VerificationInputReader = liveVerificationInputs): LoadedCanonicalGoalApplicabilityOverrideRegistry {
  const entriesByGoalId = new Map<string, Record<string, unknown>>()

  try {
    const raw = JSON.parse(inputs.readText(canonicalGoalApplicabilityOverrideRegistryFile)) as CanonicalGoalApplicabilityOverrideRegistryFile
    if (raw.version !== 1) {
      throw new Error(`Unsupported canonical goal applicability override registry version in ${repoRelative(canonicalGoalApplicabilityOverrideRegistryFile)}.`)
    }

    for (const landscapeEntry of raw.landscapes ?? []) {
      if (!landscapeEntry || typeof landscapeEntry.goalApplicabilityOverrides !== 'object' || !landscapeEntry.goalApplicabilityOverrides) {
        continue
      }
      for (const [goalId, overrides] of Object.entries(landscapeEntry.goalApplicabilityOverrides)) {
        if (!goalId.trim() || !overrides || typeof overrides !== 'object' || Array.isArray(overrides)) continue
        entriesByGoalId.set(goalId.trim(), overrides as Record<string, unknown>)
      }
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error
    }
  }

  return {
    file: canonicalGoalApplicabilityOverrideRegistryFile,
    entriesByGoalId,
  }
}

function loadMemoryReviewOriginReferences(inputs: VerificationInputReader = liveVerificationInputs): Map<string, MemoryReviewOriginReference[]> {
  const referencesByMemoryGoalKey = new Map<string, MemoryReviewOriginReference[]>()
  // The central registry owns current Memory evidence, including successors
  // outside the original authoring directory. Discovery validates that the
  // retained scope and visibility requirements are preserved.
  const configFiles = discoverActiveMemoryCardReviewConfigs(undefined, undefined, inputs)
    .map(({ configPath }) => resolve(repoRoot, configPath))

  for (const configFile of configFiles) {
    const config = JSON.parse(inputs.readText(configFile)) as {
      reviewId?: unknown
      landscapeId?: unknown
      reviewPath?: unknown
    }
    if (
      typeof config.reviewId !== 'string'
      || typeof config.landscapeId !== 'string'
      || typeof config.reviewPath !== 'string'
    ) {
      continue
    }

    const reviewPath = resolve(repoRoot, config.reviewPath)
    const lines = inputs.readText(reviewPath)
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)

    for (const line of lines) {
      const record = JSON.parse(line) as {
        status?: unknown
        goalId?: unknown
        memoryGoalIds?: unknown
      }
      if (record.status !== 'memory_required' || typeof record.goalId !== 'string') continue
      if (!Array.isArray(record.memoryGoalIds)) continue

      record.memoryGoalIds
        .filter((memoryGoalId): memoryGoalId is string => typeof memoryGoalId === 'string' && memoryGoalId.length > 0)
        .forEach((memoryGoalId) => {
          const key = goalKey(config.landscapeId, memoryGoalId)
          const references = referencesByMemoryGoalKey.get(key) ?? []
          references.push({
            reviewId: config.reviewId,
            reviewPath: config.reviewPath,
            originGoalId: record.goalId,
          })
          referencesByMemoryGoalKey.set(key, references)
        })
    }
  }

  return referencesByMemoryGoalKey
}

export interface ApplicabilityCanonicalInput {
  file: string
  landscape: SkillLandscape
}

function loadCanonicalLandscapes(suppliedCatalog?: readonly ApplicabilityCanonicalInput[], inputReader = liveVerificationInputs): LoadedCanonicalLandscape[] {
  const inputs = suppliedCatalog ?? getAllJsonFiles(canonicalDir, [], inputReader)
    .sort((a, b) => a.localeCompare(b))
    .map((file) => ({ file, landscape: JSON.parse(inputReader.readText(file)) as SkillLandscape }))
  return inputs.map(({ file, landscape }) => {
    const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal]))
    const rootGoal = landscape.goals.find((goal) => goal.tags?.includes('root')) ?? landscape.goals[0]

    return {
      file,
      landscape,
      goalById,
      rootGoalId: rootGoal?.id ?? null,
    }
  })
}

function loadMappingFiles(inputs: VerificationInputReader = liveVerificationInputs): LoadedMappingFile[] {
  return getAllJsonFiles(join(curriculaDir, 'DE'), [], inputs)
    .filter((file) => file.replace(/\\/g, '/').includes('/mapping/'))
    .sort((a, b) => a.localeCompare(b))
    .map((file) => {
      const raw = JSON.parse(inputs.readText(file)) as GoalMappingFile
      return {
        file,
        sourceLandscapeId: raw.sourceLandscapeId,
        targetLandscapeId: raw.targetLandscapeId,
        jurisdiction: jurisdictionFromPath(file),
        mappings: Array.isArray(raw.mappings) ? raw.mappings : [],
        ...(raw.replacesEarlierMappings === true ? {
          decisions: raw.decisions, replacesEarlierMappings: true, replacesSourceLandscapeIds: raw.replacesSourceLandscapeIds,
        } : {}),
      }
    })
}

interface WholeBlockCourse extends SchoolCourse { landsTakeWholeBlocks?: boolean }

/** The courses of which every Land takes whole blocks (`landsTakeWholeBlocks`), with the blocks they share. */
function loadWholeBlockCourses(inputs: VerificationInputReader = liveVerificationInputs): WholeBlockCourse[] {
  if (!inputs.exists(courseConfigDir)) return []
  const course = (name: string) => JSON.parse(inputs.readText(join(courseConfigDir, name))) as WholeBlockCourse
  return [...inputs.readDirectory(courseConfigDir)]
    .map((entry) => entry.name)
    .filter((name) => /^canonical-course-[a-z-]+\.json$/u.test(name))
    .sort()
    .map(course)
    .filter((entry) => entry.landsTakeWholeBlocks === true)
    .map((entry) => withSharedBlocks(entry, (subject) => course(`canonical-course-${subject}.json`)))
}

function getProvenanceLandscapeIds(
  goal: LearningGoal,
  canonicalGoalProvenanceRegistry: LoadedCanonicalGoalProvenanceRegistry,
): string[] {
  const sources: Record<string, unknown>[] = []
  const registryEntry = canonicalGoalProvenanceRegistry.entriesByGoalId.get(goal.id)
  if (registryEntry) {
    sources.push(registryEntry)
  }
  if (goal.extendedData && typeof goal.extendedData === 'object') {
    const provenance = (goal.extendedData as Record<string, unknown>).provenance
    if (provenance && typeof provenance === 'object' && !Array.isArray(provenance)) {
      sources.push(provenance as Record<string, unknown>)
    }
  }

  const ids = new Set<string>()

  for (const data of sources) {
    for (const key of ['sourceLandscapeId'] as const) {
      const value = data[key]
      if (typeof value === 'string' && value.trim()) {
        ids.add(value.trim())
      }
    }

    for (const key of ['additionalSourceLandscapeIds', 'crossSubjectPrerequisiteLandscapeIds'] as const) {
      const value = data[key]
      if (!Array.isArray(value)) continue
      value.forEach((entry) => {
        if (typeof entry === 'string' && entry.trim()) {
          ids.add(entry.trim())
        }
      })
    }
  }

  return Array.from(ids)
}

interface ApplicabilityOverrideValue {
  value: SupportedJurisdiction
  source: string
}

function collectApplicabilityOverrideValues(
  overrideRecord: Record<string, unknown>,
  landscapeId: string,
  goal: LearningGoal,
  findings: ApplicabilityFinding[],
  source: string,
): ApplicabilityOverrideValue[] {
  const overrideKeys = Object.keys(overrideRecord).sort()
  const supportedValues: ApplicabilityOverrideValue[] = []

  for (const key of overrideKeys) {
    if (key !== SUPPORTED_DIMENSION) {
      findings.push({
        code: 'APV-001',
        severity: 'error',
        landscapeId,
        goalId: goal.id,
        title: goal.title,
        dimension: key,
        message: `Unsupported applicability override dimension "${key}".`,
      })
      continue
    }

    const rawValues = overrideRecord[key]
    if (!Array.isArray(rawValues)) {
      findings.push({
        code: 'APV-001',
        severity: 'error',
        landscapeId,
        goalId: goal.id,
        title: goal.title,
        dimension: key,
        message: 'Applicability override must be an array of strings.',
      })
      continue
    }

    const seen = new Set<string>()
    let hasDuplicate = false
    let hasOutOfOrder = false
    let previous = ''

    for (const rawValue of rawValues) {
      if (typeof rawValue !== 'string') {
        findings.push({
          code: 'APV-001',
          severity: 'error',
          landscapeId,
          goalId: goal.id,
          title: goal.title,
          dimension: key,
          message: 'Applicability override contains a non-string value.',
        })
        continue
      }
      const normalized = normalizeJurisdictionCode(rawValue)
      if (!normalized || !isSupportedJurisdiction(normalized)) {
        findings.push({
          code: 'APV-001',
          severity: 'error',
          landscapeId,
          goalId: goal.id,
          title: goal.title,
          dimension: key,
          value: rawValue,
          message: `Unsupported applicability override value "${rawValue}".`,
        })
        continue
      }
      if (seen.has(normalized)) {
        hasDuplicate = true
        continue
      }
      if (previous && normalized.localeCompare(previous) < 0) {
        hasOutOfOrder = true
      }
      previous = normalized
      seen.add(normalized)
      supportedValues.push({ value: normalized, source })
    }

    if (hasDuplicate || hasOutOfOrder) {
      findings.push({
        code: 'APV-002',
        severity: 'error',
        landscapeId,
        goalId: goal.id,
        title: goal.title,
        dimension: key,
        message: 'Applicability override values must be unique and sorted.',
      })
    }
  }

  return supportedValues
}

function getApplicabilityOverrideValues(
  goal: LearningGoal,
  landscapeId: string,
  findings: ApplicabilityFinding[],
  canonicalGoalApplicabilityOverrideRegistry: LoadedCanonicalGoalApplicabilityOverrideRegistry,
): ApplicabilityOverrideValue[] {
  const collected: ApplicabilityOverrideValue[] = []
  const registryEntry = canonicalGoalApplicabilityOverrideRegistry.entriesByGoalId.get(goal.id)
  if (registryEntry) {
    collected.push(...collectApplicabilityOverrideValues(
      registryEntry,
      landscapeId,
      goal,
      findings,
      `${repoRelative(canonicalGoalApplicabilityOverrideRegistry.file)}#${goal.id}`,
    ))
  }

  if (goal.extendedData && typeof goal.extendedData === 'object') {
    const overrides = (goal.extendedData as Record<string, unknown>).applicabilityOverrides
    if (overrides && typeof overrides === 'object' && !Array.isArray(overrides)) {
      collected.push(...collectApplicabilityOverrideValues(
        overrides as Record<string, unknown>,
        landscapeId,
        goal,
        findings,
        'extendedData.applicabilityOverrides',
      ))
    }
  }

  const deduped = new Map<string, ApplicabilityOverrideValue>()
  for (const entry of collected) {
    const key = `${entry.value}|${entry.source}`
    if (!deduped.has(key)) {
      deduped.set(key, entry)
    }
  }
  return Array.from(deduped.values()).sort((a, b) => a.value.localeCompare(b.value) || a.source.localeCompare(b.source))
}

function normalizeCompiledApplicability(values: Iterable<SupportedJurisdiction>): ApplicabilityMap {
  const sorted = Array.from(new Set(values)).sort()
  return sorted.length > 0 ? { [SUPPORTED_DIMENSION]: sorted } : {}
}

export function intersectApplicabilityJurisdictions(
  requirementApplicabilities: ApplicabilityMap[],
): SupportedJurisdiction[] {
  if (requirementApplicabilities.length === 0) return []

  const intersection = new Set(
    (requirementApplicabilities[0][SUPPORTED_DIMENSION] ?? [])
      .map((value) => normalizeJurisdictionCode(value))
      .filter(isSupportedJurisdiction),
  )
  for (const applicability of requirementApplicabilities.slice(1)) {
    const values = new Set(
      (applicability[SUPPORTED_DIMENSION] ?? [])
        .map((value) => normalizeJurisdictionCode(value))
        .filter(isSupportedJurisdiction),
    )
    for (const jurisdiction of intersection) {
      if (!values.has(jurisdiction)) intersection.delete(jurisdiction)
    }
  }
  return Array.from(intersection).sort()
}

function currentApplicabilityForGoal(goal: LearningGoal): ApplicabilityMap {
  const current = goal.applicability
  if (!current || typeof current !== 'object') return {}
  const jurisdictions = Array.isArray(current[SUPPORTED_DIMENSION]) ? current[SUPPORTED_DIMENSION] : []
  const normalized = jurisdictions
    .filter((value): value is string => typeof value === 'string')
    .map((value) => normalizeJurisdictionCode(value))
    .filter(isSupportedJurisdiction)
  return normalizeCompiledApplicability(normalized)
}

declare const applicabilitySnapshot: unique symbol
export type ApplicabilityInputSnapshot = Readonly<{ [applicabilitySnapshot]: true }>
const loadedCompilerInputs = [
  'app/scripts/applicabilityCompiler.ts', 'app/scripts/memoryCardReviewConfigDiscovery.ts',
  'app/scripts/lib/verificationInputSnapshot.ts', 'app/scripts/lib/goalMappingReplacement.ts',
  'app/src/utils/jurisdictionMetadata.ts',
  'app/scripts/prerequisiteReductionProof.ts', 'app/scripts/auditTransitiveMinimality.ts', 'app/package-lock.json',
].map(relativePath => {
  const path = resolve(repoRoot, relativePath)
  try { return { path, bytes: readFileSync(path) } }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    return { path, bytes: null }
  }
})
function loadApplicabilityInputs(inputs: VerificationInputReader, bindGeneration = false) {
  if (bindGeneration) for (const { path, bytes } of loadedCompilerInputs) {
    if (bytes === null || !Buffer.from(inputs.readText(path), 'utf8').equals(bytes))
      throw new Error(`Applicability compiler generation changed; start a fresh process: ${path}`)
  }
  if (bindGeneration && !Buffer.from(inputs.readText(canonicalOverviewFile), 'utf8').equals(supportedOverviewBytes))
    throw new Error('Applicability overview changed; start a fresh process')
  return {
    mappingFiles: loadMappingFiles(inputs), landscapePathById: loadLandscapePathIndex(inputs),
    wholeBlockCourses: loadWholeBlockCourses(inputs),
    sourceLandscapeRegistry: loadSourceLandscapeRegistry(inputs),
    canonicalGoalProvenanceRegistry: loadCanonicalGoalProvenanceRegistry(inputs),
    canonicalGoalApplicabilityOverrideRegistry: loadCanonicalGoalApplicabilityOverrideRegistry(inputs),
    memoryReviewOriginReferencesByMemoryGoalKey: loadMemoryReviewOriginReferences(inputs),
  }
}
const applicabilitySnapshots = new WeakMap<ApplicabilityInputSnapshot, {
  inputs: VerificationInputReader; assertCurrent: () => void; loaded?: ReturnType<typeof loadApplicabilityInputs>
}>()
export function assertApplicabilityInputSnapshotCurrent(snapshot: ApplicabilityInputSnapshot): void {
  const entry = applicabilitySnapshots.get(snapshot)
  if (!entry) throw new Error('Unregistered or closed applicability input snapshot')
  entry.assertCurrent()
}
/** Lazy input capture: malformed proof fixtures still fail before ambient evidence loading. */
export async function withApplicabilityInputSnapshot<T>(
  work: (snapshot: ApplicabilityInputSnapshot) => T | Promise<T>,
): Promise<T> {
  return withVerificationInputSnapshot(async (inputs, assertCurrent) => {
    const snapshot = Object.freeze({}) as ApplicabilityInputSnapshot
    applicabilitySnapshots.set(snapshot, { inputs, assertCurrent })
    try { return await work(snapshot) }
    finally { applicabilitySnapshots.delete(snapshot) }
  })
}

export function buildApplicabilityCompilation(
  suppliedCatalog?: readonly ApplicabilityCanonicalInput[], snapshot?: ApplicabilityInputSnapshot,
): ApplicabilityCompilationResult {
  const captured = snapshot === undefined ? undefined : applicabilitySnapshots.get(snapshot)
  if (snapshot !== undefined && !captured) throw new Error('Unregistered or closed applicability input snapshot')
  const inputs = captured?.inputs ?? liveVerificationInputs
  const canonicalLandscapes = loadCanonicalLandscapes(suppliedCatalog, inputs)
  const canonicalLandscapeById = new Map(
    canonicalLandscapes.map((entry) => [entry.landscape.landscapeId, entry]),
  )
  const mappingEvidenceByTarget = new Map<string, Map<string, LoadedMappingFile[]>>()
  const canonicalGoalToLandscapeId = new Map<string, string>()
  const ambiguousCanonicalGoalIds = new Set<string>()

  for (const canonical of canonicalLandscapes) {
    for (const goal of canonical.landscape.goals) {
      const existing = canonicalGoalToLandscapeId.get(goal.id)
      if (!existing) {
        canonicalGoalToLandscapeId.set(goal.id, canonical.landscape.landscapeId)
        continue
      }
      if (existing !== canonical.landscape.landscapeId) {
        canonicalGoalToLandscapeId.delete(goal.id)
        ambiguousCanonicalGoalIds.add(goal.id)
      }
    }
  }

  const assessmentBasisByGoalKey = new Map<string, readonly string[]>()
  for (const canonical of canonicalLandscapes) for (const goal of canonical.landscape.goals) {
    const refs = assessmentApplicabilityBasisGoalRefs(goal)
    if (refs) assessmentBasisByGoalKey.set(goalKey(canonical.landscape.landscapeId, goal.id), refs)
  }
  // New expressions must resolve completely and must not introduce a dependency
  // cycle through another assessment predicate or a cluster's child-union.
  const checked = new Set<string>(), visiting = new Set<string>()
  const validateBasisReference = (ref: GoalRef): void => {
    const key = goalKey(ref.landscapeId, ref.goalId)
    if (checked.has(key)) return
    if (visiting.has(key)) throw new Error(`Assessment applicability basis cycle: ${key}`)
    const goal = canonicalLandscapeById.get(ref.landscapeId)?.goalById.get(ref.goalId)
    if (!goal) throw new Error(`Assessment applicability basis unresolved reference: ${key}`)
    if (isMemoryGoal(goal)) throw new Error(`Assessment applicability basis unsupported memory dependency: ${key}`)
    visiting.add(key)
    const refs = !isAtomicGoal(goal) ? goal.contains ?? []
      : isApplicabilityFromRequiresEnabled(goal)
        ? assessmentBasisByGoalKey.get(key) ?? goal.requires ?? [] : []
    const resolved = refs.map(raw => {
      if (typeof raw !== 'string' || !/^[^:\s]+(?::[^:\s]+)?$/u.test(raw))
        throw new Error(`Assessment applicability basis malformed expression reference: ${String(raw)}`)
      const child = parseReference(raw, ref.landscapeId)
      if (child.landscapeId !== ref.landscapeId)
        throw new Error(`Assessment applicability basis unsupported foreign reference: ${raw}`)
      if (!canonicalLandscapeById.get(ref.landscapeId)?.goalById.has(child.goalId))
        throw new Error(`Assessment applicability basis unresolved local reference: ${raw}`)
      return child
    })
    if (assessmentBasisByGoalKey.has(key)
      && new Set(resolved.map(child => goalKey(child.landscapeId, child.goalId))).size !== resolved.length)
      throw new Error(`Assessment applicability basis duplicate resolved reference: ${key}`)
    resolved.forEach(validateBasisReference)
    visiting.delete(key)
    checked.add(key)
  }
  for (const key of assessmentBasisByGoalKey.keys()) {
    const [landscapeId, goalId] = key.split(':')
    validateBasisReference({ landscapeId, goalId })
  }

  const { mappingFiles, wholeBlockCourses, landscapePathById, sourceLandscapeRegistry, canonicalGoalProvenanceRegistry,
    canonicalGoalApplicabilityOverrideRegistry, memoryReviewOriginReferencesByMemoryGoalKey } = captured
    ? captured.loaded ??= loadApplicabilityInputs(inputs, true) : loadApplicabilityInputs(inputs)

  for (const mappingFile of mappingFiles) {
    if (!mappingFile.targetLandscapeId) continue
    const goalMap = mappingEvidenceByTarget.get(mappingFile.targetLandscapeId) ?? new Map<string, LoadedMappingFile[]>()
    for (const entry of mappingFile.mappings) {
      if (!entry.canonicalGoalId) continue
      const files = goalMap.get(entry.canonicalGoalId) ?? []
      if (!files.includes(mappingFile)) {
        files.push(mappingFile)
      }
      goalMap.set(entry.canonicalGoalId, files)
    }
    mappingEvidenceByTarget.set(mappingFile.targetLandscapeId, goalMap)
  }

  // What the curricula of the Länder name today. An earlier mapping keeps a goal valid but chooses no block.
  const namedByGoalKey = new Map<string, Set<SupportedJurisdiction>>()
  for (const { targetLandscapeId, jurisdiction, mappings } of applyMappingReplacements(mappingFiles)) {
    if (!targetLandscapeId || !isSupportedJurisdiction(jurisdiction)) continue
    for (const { canonicalGoalId } of mappings) {
      if (!canonicalGoalId) continue
      const key = goalKey(targetLandscapeId, canonicalGoalId)
      namedByGoalKey.set(key, (namedByGoalKey.get(key) ?? new Set()).add(jurisdiction!))
    }
  }

  const reports: LandscapeApplicabilityReport[] = []

  for (const canonical of canonicalLandscapes) {
    const findings: ApplicabilityFinding[] = []
    const reportGoals: GoalApplicabilityReport[] = []
    const compiledByGoalId = new Map<string, ApplicabilityMap>()
    const evidenceByGoalId = new Map<string, ApplicabilityEvidence[]>()
    const goalTypeById = new Map<string, 'atomic' | 'cluster'>()
    const childRefsByGoalId = new Map<string, GoalRef[]>()

    const resolveCanonicalReference = (raw: string, baseLandscapeId = canonical.landscape.landscapeId): GoalRef => {
      const parsed = parseReference(raw, baseLandscapeId)
      if (parsed.landscapeId !== baseLandscapeId) {
        return parsed
      }
      const baseLandscape = canonicalLandscapeById.get(baseLandscapeId)
      if (baseLandscape?.goalById.has(parsed.goalId)) {
        return parsed
      }
      if (ambiguousCanonicalGoalIds.has(parsed.goalId)) {
        return parsed
      }
      const targetLandscapeId = canonicalGoalToLandscapeId.get(parsed.goalId)
      if (targetLandscapeId) {
        return { landscapeId: targetLandscapeId, goalId: parsed.goalId }
      }
      return parsed
    }

    for (const goal of canonical.landscape.goals) {
      const childRefs = (goal.contains ?? [])
        .map((ref) => resolveCanonicalReference(ref))
        .filter((ref) => canonicalLandscapeById.get(ref.landscapeId)?.goalById.has(ref.goalId) ?? false)
      childRefsByGoalId.set(goal.id, childRefs)
      goalTypeById.set(goal.id, isAtomicGoal(goal) ? 'atomic' : 'cluster')
    }

    const sortEvidence = (entries: ApplicabilityEvidence[]): ApplicabilityEvidence[] => entries.sort((a, b) => {
      return a.value.localeCompare(b.value)
        || a.kind.localeCompare(b.kind)
        || a.source.localeCompare(b.source)
    })

    const getGoalChildRefs = (
      sourceLandscape: LoadedCanonicalLandscape | undefined,
      landscapeId: string,
      goal: LearningGoal,
    ): GoalRef[] => {
      if (!sourceLandscape) return []
      if (sourceLandscape.landscape.landscapeId === canonical.landscape.landscapeId) {
        return childRefsByGoalId.get(goal.id) ?? []
      }
      return (goal.contains ?? [])
        .map((ref) => resolveCanonicalReference(ref, landscapeId))
        .filter((ref) => canonicalLandscapeById.get(ref.landscapeId)?.goalById.has(ref.goalId) ?? false)
    }

    const parentRefsByGoalKey = new Map<string, GoalRef[]>()
    for (const sourceLandscape of canonicalLandscapes) {
      const landscapeId = sourceLandscape.landscape.landscapeId
      for (const goal of sourceLandscape.landscape.goals) {
        for (const childRef of getGoalChildRefs(sourceLandscape, landscapeId, goal)) {
          const key = goalKey(childRef.landscapeId, childRef.goalId)
          const parents = parentRefsByGoalKey.get(key) ?? []
          parents.push({ landscapeId, goalId: goal.id })
          parentRefsByGoalKey.set(key, parents)
        }
      }
    }

    const getOrdinaryRequirementRefs = (goal: LearningGoal): GoalRef[] => {
      const requirements = new Map<string, GoalRef>()
      const pending = [{ landscapeId: canonical.landscape.landscapeId, goalId: goal.id }]
      const visited = new Set<string>()
      while (pending.length > 0) {
        const source = pending.pop()!
        const key = goalKey(source.landscapeId, source.goalId)
        if (visited.has(key)) continue
        visited.add(key)
        const sourceGoal = canonicalLandscapeById.get(source.landscapeId)?.goalById.get(source.goalId)
        for (const rawReq of sourceGoal?.requires ?? []) {
          const ref = resolveCanonicalReference(rawReq, source.landscapeId)
          requirements.set(goalKey(ref.landscapeId, ref.goalId), ref)
        }
        pending.push(...(parentRefsByGoalKey.get(key) ?? []))
      }
      return [...requirements.values()]
    }

    const inheritedMappingAtomicDescendantKeysByTraversalKey = new Map<string, Set<string>>()

    const getInheritedMappingAtomicDescendantKeys = (
      landscapeId: string,
      goalId: string,
      targetKey = goalKey(landscapeId, goalId),
      visiting = new Set<string>(),
    ): Set<string> => {
      const key = goalKey(landscapeId, goalId)
      const cacheKey = `${targetKey}|${key}`
      const cached = inheritedMappingAtomicDescendantKeysByTraversalKey.get(cacheKey)
      if (cached) return cached
      if (visiting.has(key)) return new Set()
      visiting.add(key)

      const sourceLandscape = canonicalLandscapeById.get(landscapeId)
      const goal = sourceLandscape?.goalById.get(goalId)
      const descendants = new Set<string>()

      if (goal && !(key !== targetKey && isApplicabilityMappingInheritanceBoundary(goal))) {
        if (isAtomicGoal(goal) && !isMemoryGoal(goal)) {
          descendants.add(key)
        } else {
          for (const childRef of getGoalChildRefs(sourceLandscape, landscapeId, goal)) {
            getInheritedMappingAtomicDescendantKeys(childRef.landscapeId, childRef.goalId, targetKey, visiting)
              .forEach((descendantKey) => descendants.add(descendantKey))
          }
        }
      }

      visiting.delete(key)
      inheritedMappingAtomicDescendantKeysByTraversalKey.set(cacheKey, descendants)
      return descendants
    }

    const getMappingEvidenceReferencesForAtomicGoal = (
      landscapeId: string,
      goalId: string,
    ): MappingEvidenceReference[] => {
      const goalMap = mappingEvidenceByTarget.get(landscapeId)
      if (!goalMap) return []

      const atomicGoalKey = goalKey(landscapeId, goalId)
      const references: MappingEvidenceReference[] = []
      const seenReferences = new Set<string>()

      const addReferences = (targetGoalId: string, files: LoadedMappingFile[]) => {
        for (const mappingFile of files) {
          const referenceKey = `${mappingFile.file}|${targetGoalId}`
          if (seenReferences.has(referenceKey)) continue
          seenReferences.add(referenceKey)
          references.push({ mappingFile, targetGoalId })
        }
      }

      for (const [targetGoalId, files] of goalMap.entries()) {
        if (targetGoalId === goalId) {
          addReferences(targetGoalId, files)
          continue
        }

        const targetGoal = canonicalLandscapeById.get(landscapeId)?.goalById.get(targetGoalId)
        if (!targetGoal || isAtomicGoal(targetGoal)) continue
        if (getInheritedMappingAtomicDescendantKeys(landscapeId, targetGoalId).has(atomicGoalKey)) {
          addReferences(targetGoalId, files)
        }
      }

      return references
    }

    const addJurisdictionApplicability = (
      landscapeId: string,
      goalId: string,
      value: SupportedJurisdiction,
      evidenceEntry: ApplicabilityEvidence,
    ): boolean => {
      const key = goalKey(landscapeId, goalId)
      const current = compiledByGoalId.get(key) ?? {}
      const jurisdictions = new Set(current[SUPPORTED_DIMENSION] ?? [])
      const hadJurisdiction = jurisdictions.has(value)
      if (!hadJurisdiction) {
        jurisdictions.add(value)
        compiledByGoalId.set(key, normalizeCompiledApplicability(jurisdictions))
      }

      const evidence = evidenceByGoalId.get(key) ?? []
      const hasEvidence = evidence.some((entry) =>
        entry.dimension === evidenceEntry.dimension
        && entry.value === evidenceEntry.value
        && entry.kind === evidenceEntry.kind
        && entry.source === evidenceEntry.source,
      )
      if (!hasEvidence) {
        evidence.push(evidenceEntry)
        evidenceByGoalId.set(key, sortEvidence(evidence))
      }

      return !hadJurisdiction || !hasEvidence
    }

    const compileGoal = (landscapeId: string, goalId: string, visiting = new Set<string>()): ApplicabilityMap => {
      const key = goalKey(landscapeId, goalId)
      const cached = compiledByGoalId.get(key)
      if (cached) return cached

      if (visiting.has(key)) {
        return {}
      }
      visiting.add(key)

      const sourceLandscape = canonicalLandscapeById.get(landscapeId)
      const goal = sourceLandscape?.goalById.get(goalId)
      if (!goal) {
        const empty: ApplicabilityMap = {}
        compiledByGoalId.set(key, empty)
        visiting.delete(key)
        return empty
      }

      if (isApplicabilityProjectionExcluded(goal)) {
        const empty: ApplicabilityMap = {}
        compiledByGoalId.set(key, empty)
        evidenceByGoalId.set(key, [])
        visiting.delete(key)
        return empty
      }

      if (!isAtomicGoal(goal)) {
        const jurisdictions = new Set<SupportedJurisdiction>()
        const evidence: ApplicabilityEvidence[] = []
        const childRefs = getGoalChildRefs(sourceLandscape, landscapeId, goal)
        for (const childRef of childRefs) {
          const childApplicability = compileGoal(childRef.landscapeId, childRef.goalId, visiting)
          for (const value of childApplicability[SUPPORTED_DIMENSION] ?? []) {
            jurisdictions.add(value as SupportedJurisdiction)
          }
        }

        for (const value of Array.from(jurisdictions).sort()) {
          const visibleChildren = childRefs
            .filter((childRef) => (compiledByGoalId.get(goalKey(childRef.landscapeId, childRef.goalId))?.[SUPPORTED_DIMENSION] ?? []).includes(value))
          evidence.push({
            dimension: SUPPORTED_DIMENSION,
            value,
            kind: 'child-union',
            source: `${visibleChildren.length} visible child goal(s)`,
          })
        }

        const compiled = normalizeCompiledApplicability(jurisdictions)
        compiledByGoalId.set(key, compiled)
        evidenceByGoalId.set(key, sortEvidence(evidence))
        visiting.delete(key)
        return compiled
      }

      const jurisdictions = new Set<SupportedJurisdiction>()
      const evidence: ApplicabilityEvidence[] = []

      for (const sourceLandscapeId of getProvenanceLandscapeIds(goal, canonicalGoalProvenanceRegistry)) {
        const registryEntry = sourceLandscapeRegistry.entriesByLandscapeId.get(sourceLandscapeId)
        if (registryEntry) {
          if (!registryEntry.jurisdiction) {
            findings.push({
              code: 'APV-003',
              severity: 'error',
              landscapeId,
              goalId: goal.id,
              title: goal.title,
              dimension: SUPPORTED_DIMENSION,
              message: `Cannot resolve jurisdiction from source landscape registry entry ${repoRelative(sourceLandscapeRegistry.file)}#${sourceLandscapeId}.`,
            })
            continue
          }
          if (!isSupportedJurisdiction(registryEntry.jurisdiction)) {
            continue
          }

          jurisdictions.add(registryEntry.jurisdiction)
          evidence.push({
            dimension: SUPPORTED_DIMENSION,
            value: registryEntry.jurisdiction,
            kind: 'provenance',
            source: formatRegistryEvidenceSource(sourceLandscapeRegistry, registryEntry),
          })
          continue
        }

        const sourcePath = landscapePathById.get(sourceLandscapeId)
        if (!sourcePath) {
          findings.push({
            code: 'APV-003',
            severity: 'error',
            landscapeId,
            goalId: goal.id,
            title: goal.title,
            dimension: SUPPORTED_DIMENSION,
            message: `Cannot resolve provenance source landscape ${sourceLandscapeId}.`,
          })
          continue
        }
        const jurisdiction = jurisdictionFromPath(sourcePath)
        if (!jurisdiction) {
          findings.push({
            code: 'APV-003',
            severity: 'error',
            landscapeId,
            goalId: goal.id,
            title: goal.title,
            dimension: SUPPORTED_DIMENSION,
            message: `Cannot resolve jurisdiction from provenance source ${repoRelative(sourcePath)}.`,
          })
          continue
        }
        if (!isSupportedJurisdiction(jurisdiction)) {
          continue
        }
        jurisdictions.add(jurisdiction)
        evidence.push({
          dimension: SUPPORTED_DIMENSION,
          value: jurisdiction,
          kind: 'provenance',
          source: repoRelative(sourcePath),
        })
      }

      for (const { mappingFile, targetGoalId } of getMappingEvidenceReferencesForAtomicGoal(landscapeId, goal.id)) {
        if (!mappingFile.jurisdiction) {
          findings.push({
            code: 'APV-003',
            severity: 'error',
            landscapeId,
            goalId: goal.id,
            title: goal.title,
            dimension: SUPPORTED_DIMENSION,
            message: `Cannot resolve jurisdiction from mapping file ${repoRelative(mappingFile.file)}.`,
          })
          continue
        }
        if (!isSupportedJurisdiction(mappingFile.jurisdiction)) {
          continue
        }
        const matchTypes = mappingFile.mappings
          .filter((entry) => entry.canonicalGoalId === targetGoalId)
          .map((entry) => (entry.matchType === 'partial' ? 'partial' : 'exact'))
        const strongest = matchTypes.includes('exact') ? 'exact' : 'partial'

        jurisdictions.add(mappingFile.jurisdiction)
        evidence.push({
          dimension: SUPPORTED_DIMENSION,
          value: mappingFile.jurisdiction,
          kind: 'mapping',
          source: repoRelative(mappingFile.file),
          mappingStrength: strongest,
        })
      }

      const overrideEntries = getApplicabilityOverrideValues(
        goal,
        landscapeId,
        findings,
        canonicalGoalApplicabilityOverrideRegistry,
      )
      const overrideValues = Array.from(new Set(overrideEntries.map((entry) => entry.value))).sort() as SupportedJurisdiction[]
      if (overrideValues.length > 0) {
        findings.push({
          code: 'APV-201',
          severity: 'warning',
          landscapeId,
          goalId: goal.id,
          title: goal.title,
          dimension: SUPPORTED_DIMENSION,
          message: `Goal uses applicability override for ${overrideValues.join(', ')}.`,
        })
      }
      for (const overrideEntry of overrideEntries) {
        jurisdictions.add(overrideEntry.value)
        evidence.push({
          dimension: SUPPORTED_DIMENSION,
          value: overrideEntry.value,
          kind: 'override',
          source: overrideEntry.source,
        })
      }

      for (const reference of memoryReviewOriginReferencesByMemoryGoalKey.get(key) ?? []) {
        const originApplicability = compileGoal(landscapeId, reference.originGoalId, visiting)
        for (const rawValue of originApplicability[SUPPORTED_DIMENSION] ?? []) {
          const jurisdiction = normalizeJurisdictionCode(rawValue)
          if (!jurisdiction || !isSupportedJurisdiction(jurisdiction)) continue
          jurisdictions.add(jurisdiction)
          evidence.push({
            dimension: SUPPORTED_DIMENSION,
            value: jurisdiction,
            kind: 'memory-review-origin',
            source: `${reference.reviewId}:${reference.originGoalId} (${reference.reviewPath})`,
          })
        }
      }

      if (isApplicabilityFromRequiresEnabled(goal)) {
        // A local practice/assessment endpoint is visible only where every
        // live eligibility reference is independently applicable. The explicit
        // assessment basis, when present, replaces this seed predicate only;
        // raw requires still defines the complete learning demand. Its own broad
        // placement/mapping must not reintroduce a jurisdiction that one of
        // the required competencies does not support.
        jurisdictions.clear()
        evidence.length = 0
      }

      for (const jurisdiction of Array.from(jurisdictions).sort()) {
        if (hasOnlyPartialMappingSourceEvidence(evidence, jurisdiction)) {
          findings.push({
            code: 'APV-202',
            severity: 'diagnostic',
            landscapeId,
            goalId: goal.id,
            title: goal.title,
            dimension: SUPPORTED_DIMENSION,
            value: jurisdiction,
            message: `Applicability for ${jurisdiction} is backed only by partial mappings.`,
          })
        }
      }

      const compiled = normalizeCompiledApplicability(jurisdictions)
      if ((compiled[SUPPORTED_DIMENSION]?.length ?? 0) > 0 && evidence.length === 0) {
        findings.push({
          code: 'APV-104',
          severity: 'error',
          landscapeId,
          goalId: goal.id,
          title: goal.title,
          dimension: SUPPORTED_DIMENSION,
          message: 'Goal is visible without provenance, mapping, or override evidence.',
        })
      }

      compiledByGoalId.set(key, compiled)
      evidenceByGoalId.set(key, sortEvidence(evidence))
      visiting.delete(key)
      return compiled
    }

    const ensureRequiredGoalVisible = (
      landscapeId: string,
      goalId: string,
      value: SupportedJurisdiction,
      sourceGoalId: string,
      visiting = new Set<string>(),
    ): boolean => {
      const key = goalKey(landscapeId, goalId)
      if (visiting.has(key)) return false
      visiting.add(key)

      compileGoal(landscapeId, goalId)
      const sourceLandscape = canonicalLandscapeById.get(landscapeId)
      const goal = sourceLandscape?.goalById.get(goalId)
      if (!goal) return false

      let changed = addJurisdictionApplicability(landscapeId, goalId, value, {
        dimension: SUPPORTED_DIMENSION,
        value,
        kind: 'requires-closure',
        source: `required by ${sourceGoalId}`,
      })

      if (!isAtomicGoal(goal)) {
        for (const childRef of getGoalChildRefs(sourceLandscape, landscapeId, goal)) {
          changed = ensureRequiredGoalVisible(childRef.landscapeId, childRef.goalId, value, goalId, visiting) || changed
        }
      }

      return changed
    }

    const propagateChildUnionApplicability = (): boolean => {
      let changed = false
      for (const goal of canonical.landscape.goals) {
        if (isAtomicGoal(goal)) continue
        if (isApplicabilityProjectionExcluded(goal)) continue
        const childRefs = childRefsByGoalId.get(goal.id) ?? []
        const visibleChildrenCountByJurisdiction = new Map<SupportedJurisdiction, number>()

        for (const childRef of childRefs) {
          compileGoal(childRef.landscapeId, childRef.goalId)
          const childApplicability = compiledByGoalId.get(goalKey(childRef.landscapeId, childRef.goalId))
          for (const value of childApplicability?.[SUPPORTED_DIMENSION] ?? []) {
            const jurisdiction = value as SupportedJurisdiction
            visibleChildrenCountByJurisdiction.set(
              jurisdiction,
              (visibleChildrenCountByJurisdiction.get(jurisdiction) ?? 0) + 1,
            )
          }
        }

        for (const [value, visibleChildren] of visibleChildrenCountByJurisdiction.entries()) {
          changed = addJurisdictionApplicability(canonical.landscape.landscapeId, goal.id, value, {
            dimension: SUPPORTED_DIMENSION,
            value,
            kind: 'child-union',
            source: `${visibleChildren} visible child goal(s)`,
          }) || changed
        }
      }

      return changed
    }

    // The goals of whole blocks that this course takes from another subject, with the Länder they have in this course.
    const sharedGoals = new Map<string, GoalApplicabilityReport>()
    const sharedValues = (goalId: string) =>
      new Set(sharedGoals.get(goalId)!.evidence.map(({ value }) => value).filter(isSupportedJurisdiction))

    const refreshRequiresDerivedApplicability = (): boolean => {
      let changed = false
      for (const goal of canonical.landscape.goals) {
        if (!isAtomicGoal(goal) || !isApplicabilityFromRequiresEnabled(goal)
          || isApplicabilityProjectionExcluded(goal)) continue
        const key = goalKey(canonical.landscape.landscapeId, goal.id)
        const refs = (assessmentBasisByGoalKey.get(key) ?? goal.requires ?? []).map((rawReq) =>
          resolveCanonicalReference(rawReq, canonical.landscape.landscapeId))
        const requirementApplicabilities = refs.map((ref) => sharedGoals.has(ref.goalId)
          ? normalizeCompiledApplicability(sharedValues(ref.goalId))
          : assessmentBasisByGoalKey.has(key)
            ? compileGoal(ref.landscapeId, ref.goalId)
            : compiledByGoalId.get(goalKey(ref.landscapeId, ref.goalId)) ?? {})
        const jurisdictions = intersectApplicabilityJurisdictions(requirementApplicabilities)
        const compiled = normalizeCompiledApplicability(jurisdictions)
        const evidence = jurisdictions.flatMap((jurisdiction) => refs.map((ref) => ({
          dimension: SUPPORTED_DIMENSION,
          value: jurisdiction,
          kind: 'assessment-requires' as const,
          source: assessmentBasisByGoalKey.has(key)
            ? `assessment basis ${ref.landscapeId}:${ref.goalId}` : `requires ${ref.goalId}`,
        })))
        const beforeCompiled = compiledByGoalId.get(key) ?? {}
        const beforeEvidence = evidenceByGoalId.get(key) ?? []
        const afterEvidence = sortEvidence(evidence)
        if (
          JSON.stringify(beforeCompiled) !== JSON.stringify(compiled)
          || JSON.stringify(beforeEvidence) !== JSON.stringify(afterEvidence)
        ) {
          compiledByGoalId.set(key, compiled)
          evidenceByGoalId.set(key, afterEvidence)
          changed = true
        }
      }
      return changed
    }

    const refreshMemoryReviewOriginApplicability = (): boolean => {
      // Prerequisite closure can widen an origin after its initial compilation.
      // Memory support must follow that final reviewed scope in the same fixed point.
      let changed = false
      for (const goal of canonical.landscape.goals) {
        const key = goalKey(canonical.landscape.landscapeId, goal.id)
        for (const reference of memoryReviewOriginReferencesByMemoryGoalKey.get(key) ?? []) {
          const originApplicability = compiledByGoalId.get(
            goalKey(canonical.landscape.landscapeId, reference.originGoalId),
          ) ?? {}
          for (const value of originApplicability[SUPPORTED_DIMENSION] ?? []) {
            const jurisdiction = normalizeJurisdictionCode(value)
            if (!isSupportedJurisdiction(jurisdiction)) continue
            changed = addJurisdictionApplicability(canonical.landscape.landscapeId, goal.id, jurisdiction, {
              dimension: SUPPORTED_DIMENSION,
              value: jurisdiction,
              kind: 'memory-review-origin',
              source: `${reference.reviewId}:${reference.originGoalId} (${reference.reviewPath})`,
            }) || changed
          }
        }
      }
      return changed
    }

    canonical.landscape.goals.forEach((goal) => {
      compileGoal(canonical.landscape.landscapeId, goal.id)
    })

    // A Land chooses whole building blocks. Where its curriculum names one goal of a block, the other goals of the
    // block are prepared there, and the block ends with its own closing task.
    const landscapeId = canonical.landscape.landscapeId
    const courses = wholeBlockCourses.filter(({ blocks }) => blocks.some((block) =>
      !block.from && block.goalIds.some((goalId) => canonical.goalById.has(goalId))))
    const takeWholeBlock = (
      block: SchoolBlock, goalIds: string[], add: (goalId: string, value: SupportedJurisdiction, entry: ApplicabilityEvidence) => void,
    ) => {
      for (const namedGoalId of goalIds) {
        for (const value of namedByGoalKey.get(goalKey(landscapeId, namedGoalId)) ?? []) {
          for (const goalId of goalIds) {
            if (goalId === namedGoalId) continue
            add(goalId, value, {
              dimension: SUPPORTED_DIMENSION, value, kind: 'course-block', source: `block ${block.id} with ${namedGoalId}`,
            })
          }
        }
      }
    }
    const ownerOf = (goalId: string) => canonicalLandscapeById.get(canonicalGoalToLandscapeId.get(goalId) ?? '')
    for (const block of courses.flatMap((course) => course.blocks)) {
      if (!block.from) {
        takeWholeBlock(block, block.goalIds.filter((goalId) => canonical.goalById.has(goalId)
          && !isApplicabilityProjectionExcluded(canonical.goalById.get(goalId)!)),
        (goalId, value, entry) => addJurisdictionApplicability(landscapeId, goalId, value, entry))
        continue
      }
      for (const goalId of block.goalIds) {
        const evidence = (mappingEvidenceByTarget.get(landscapeId)?.get(goalId) ?? []).flatMap((mappingFile) =>
          isSupportedJurisdiction(mappingFile.jurisdiction) ? [{
            dimension: SUPPORTED_DIMENSION, value: mappingFile.jurisdiction, kind: 'mapping' as const, source: repoRelative(mappingFile.file),
            mappingStrength: mappingFile.mappings.some((entry) => entry.canonicalGoalId === goalId && entry.matchType !== 'partial')
              ? 'exact' as const : 'partial' as const,
          }] : [])
        sharedGoals.set(goalId, {
          goalId, title: ownerOf(goalId)?.goalById.get(goalId)?.title ?? goalId, goalType: 'atomic', compiledApplicability: {}, evidence,
        })
      }
      takeWholeBlock(block, block.goalIds, (goalId, _value, entry) => sharedGoals.get(goalId)!.evidence.push(entry))
    }

    // A shared goal is also needed wherever a goal of this course that a Land has builds on it.
    const refreshSharedGoals = (): boolean => {
      if (sharedGoals.size === 0) return false
      let changed = false
      const passOn = (goalId: string, needed: Iterable<SupportedJurisdiction>, requires: string[]) => {
        for (const rawReq of requires) {
          const required = resolveCanonicalReference(rawReq, landscapeId).goalId
          const goal = sharedGoals.get(required)
          if (!goal) continue
          const present = sharedValues(required)
          const added = [...needed].filter((value) => !present.has(value))
          if (added.length === 0) continue
          changed = true
          goal.evidence.push(...added.map((value) => (
            { dimension: SUPPORTED_DIMENSION, value, kind: 'requires-closure' as const, source: `required by ${goalId}` })))
          passOn(required, added, ownerOf(required)?.goalById.get(required)?.requires ?? [])
        }
      }
      for (const goal of canonical.landscape.goals) {
        if (!isAtomicGoal(goal) || isMemoryGoal(goal) || isApplicabilityFromRequiresEnabled(goal)) continue
        const valid = (compiledByGoalId.get(goalKey(landscapeId, goal.id))?.[SUPPORTED_DIMENSION] ?? []) as SupportedJurisdiction[]
        passOn(goal.id, valid, goal.requires ?? [])
      }
      for (const goalId of [...sharedGoals.keys()]) {
        passOn(goalId, sharedValues(goalId), ownerOf(goalId)?.goalById.get(goalId)?.requires ?? [])
      }
      return changed
    }

    let applicabilityChanged = true
    while (applicabilityChanged) {
      applicabilityChanged = false

      for (const goal of canonical.landscape.goals) {
        if (!isAtomicGoal(goal)) continue
        if (isMemoryGoal(goal)) continue
        if (isApplicabilityFromRequiresEnabled(goal)) continue
        const currentApplicability = compiledByGoalId.get(goalKey(canonical.landscape.landscapeId, goal.id))
        const jurisdictions = currentApplicability?.[SUPPORTED_DIMENSION] ?? []
        if (jurisdictions.length === 0) continue

        const requirementRefs = getOrdinaryRequirementRefs(goal)
        for (const value of jurisdictions) {
          for (const req of requirementRefs) {
            applicabilityChanged = ensureRequiredGoalVisible(
              req.landscapeId,
              req.goalId,
              value as SupportedJurisdiction,
              goal.id,
            ) || applicabilityChanged
          }
        }
      }

      applicabilityChanged = refreshSharedGoals() || applicabilityChanged
      applicabilityChanged = refreshRequiresDerivedApplicability() || applicabilityChanged
      applicabilityChanged = refreshMemoryReviewOriginApplicability() || applicabilityChanged
      applicabilityChanged = propagateChildUnionApplicability() || applicabilityChanged
    }

    // The closing task of a shared block is valid, as in its own subject, where all goals of the block are.
    if (sharedGoals.size > 0) {
      for (const { from, taskId, goalIds, id } of courses.flatMap((course) => course.blocks)) {
        if (!from || !taskId) continue
        sharedGoals.set(taskId, {
          goalId: taskId, title: ownerOf(taskId)?.goalById.get(taskId)?.title ?? taskId, goalType: 'atomic', compiledApplicability: {},
          evidence: [...sharedValues(goalIds[0])].filter((value) => goalIds.every((goalId) => sharedValues(goalId).has(value)))
            .map((value) => (
              { dimension: SUPPORTED_DIMENSION, value, kind: 'assessment-requires', source: `closing task of block ${id}` })),
        })
      }
      for (const goal of sharedGoals.values()) {
        goal.compiledApplicability = normalizeCompiledApplicability(sharedValues(goal.goalId))
        sortEvidence(goal.evidence)
      }
    }

    for (const goal of canonical.landscape.goals) {
      const currentApplicability = currentApplicabilityForGoal(goal)
      const compiledApplicability = compiledByGoalId.get(goalKey(canonical.landscape.landscapeId, goal.id)) ?? {}
      if (
        Object.prototype.hasOwnProperty.call(goal, 'applicability')
        && JSON.stringify(currentApplicability) !== JSON.stringify(compiledApplicability)
      ) {
        findings.push({
          code: 'APV-203',
          severity: 'warning',
          landscapeId: canonical.landscape.landscapeId,
          goalId: goal.id,
          title: goal.title,
          dimension: SUPPORTED_DIMENSION,
          message: 'Compiled applicability differs from the currently committed applicability field.',
        })
      }
    }

    // APV-102 checks actual emitted prerequisite learning in the mandatory
    // native scope/emission tests. Source-country membership cannot prove L completeness.
    for (const value of SUPPORTED_JURISDICTIONS) {
      const visibleGoalIds = new Set(
        canonical.landscape.goals
          .filter((goal) => (compiledByGoalId.get(goalKey(canonical.landscape.landscapeId, goal.id))?.[SUPPORTED_DIMENSION] ?? []).includes(value))
          .map((goal) => goal.id),
      )

      for (const goal of canonical.landscape.goals) {
        if (!visibleGoalIds.has(goal.id)) continue

        if (!isAtomicGoal(goal)) {
          const visibleChildren = (childRefsByGoalId.get(goal.id) ?? []).filter(
            (childRef) => (compiledByGoalId.get(goalKey(childRef.landscapeId, childRef.goalId))?.[SUPPORTED_DIMENSION] ?? []).includes(value),
          )
          if (visibleChildren.length === 0) {
            findings.push({
              code: 'APV-101',
              severity: 'error',
              landscapeId: canonical.landscape.landscapeId,
              goalId: goal.id,
              title: goal.title,
              dimension: SUPPORTED_DIMENSION,
              value,
              message: `Visible cluster has no visible child in projection ${SUPPORTED_DIMENSION}=${value}.`,
            })
          }
        }

      }

      if (canonical.rootGoalId) {
        const reachable = new Set<string>()
        const stack = visibleGoalIds.has(canonical.rootGoalId) ? [canonical.rootGoalId] : []

        while (stack.length > 0) {
          const current = stack.pop()
          if (!current || reachable.has(current)) continue
          reachable.add(current)
          for (const childRef of childRefsByGoalId.get(current) ?? []) {
            if (childRef.landscapeId !== canonical.landscape.landscapeId) continue
            if (visibleGoalIds.has(childRef.goalId) && !reachable.has(childRef.goalId)) {
              stack.push(childRef.goalId)
            }
          }
        }

        for (const goalId of visibleGoalIds) {
          if (reachable.has(goalId)) continue
          const goal = canonical.goalById.get(goalId)
          if (!goal) continue
          findings.push({
            code: 'APV-103',
            severity: 'error',
            landscapeId: canonical.landscape.landscapeId,
            goalId,
            title: goal.title,
            dimension: SUPPORTED_DIMENSION,
            value,
            message: `Visible goal is not reachable from the visible root in projection ${SUPPORTED_DIMENSION}=${value}.`,
          })
        }
      }
    }

    for (const goal of canonical.landscape.goals) {
      reportGoals.push({
        goalId: goal.id,
        title: goal.title,
        goalType: goalTypeById.get(goal.id) ?? 'atomic',
        compiledApplicability: compiledByGoalId.get(goalKey(canonical.landscape.landscapeId, goal.id)) ?? {},
        evidence: evidenceByGoalId.get(goalKey(canonical.landscape.landscapeId, goal.id)) ?? evidenceByGoalId.get(goal.id) ?? [],
      })
    }

    const sortedFindings = Array.from(
      new Map(
        findings.map((finding) => [
          `${finding.severity}|${finding.code}|${finding.landscapeId}|${finding.goalId ?? ''}|${finding.dimension ?? ''}|${finding.value ?? ''}|${finding.message}`,
          finding,
        ]),
      ).values(),
    ).sort((a, b) => {
      return a.severity.localeCompare(b.severity)
        || a.code.localeCompare(b.code)
        || (a.dimension ?? '').localeCompare(b.dimension ?? '')
        || (a.value ?? '').localeCompare(b.value ?? '')
        || (a.goalId ?? '').localeCompare(b.goalId ?? '')
        || a.message.localeCompare(b.message)
    })

    const projections: ProjectionReport[] = SUPPORTED_JURISDICTIONS.map((value) => {
      const projectionFindings = sortedFindings.filter(
        (finding) => finding.dimension === SUPPORTED_DIMENSION && finding.value === value,
      )
      return {
        dimension: SUPPORTED_DIMENSION,
        value,
        visibleGoals: reportGoals.filter((goal) => (goal.compiledApplicability[SUPPORTED_DIMENSION] ?? []).includes(value)).length,
        errors: projectionFindings.filter((finding) => finding.severity === 'error').length,
        warnings: projectionFindings.filter((finding) => finding.severity === 'warning').length,
        diagnostics: projectionFindings.filter((finding) => finding.severity === 'diagnostic').length,
      }
    })

    reports.push({
      landscapeId: canonical.landscape.landscapeId,
      title: canonical.landscape.title,
      file: repoRelative(canonical.file),
      dimensions: [SUPPORTED_DIMENSION],
      summary: {
        goals: reportGoals.length,
        errors: sortedFindings.filter((finding) => finding.severity === 'error').length,
        warnings: sortedFindings.filter((finding) => finding.severity === 'warning').length,
        diagnostics: sortedFindings.filter((finding) => finding.severity === 'diagnostic').length,
      },
      goals: reportGoals,
      sharedGoals: [...sharedGoals.values()],
      projections,
      findings: sortedFindings,
    })
  }

  const sortedReports = reports.sort((a, b) => a.landscapeId.localeCompare(b.landscapeId))

  return {
    reports: sortedReports,
    summary: {
      dimensions: [SUPPORTED_DIMENSION],
      supportedValues: [...SUPPORTED_JURISDICTIONS],
      landscapes: sortedReports.length,
      goals: sortedReports.reduce((sum, report) => sum + report.summary.goals, 0),
      errors: sortedReports.reduce((sum, report) => sum + report.summary.errors, 0),
      warnings: sortedReports.reduce((sum, report) => sum + report.summary.warnings, 0),
      diagnostics: sortedReports.reduce((sum, report) => sum + report.summary.diagnostics, 0),
      reports: sortedReports.map((report) => ({
        landscapeId: report.landscapeId,
        title: report.title,
        file: report.file,
        goals: report.summary.goals,
        errors: report.summary.errors,
        warnings: report.summary.warnings,
        diagnostics: report.summary.diagnostics,
        projections: report.projections,
      })),
    },
  }
}

export function writeApplicabilityReports(result: ApplicabilityCompilationResult) {
  mkdirSync(reportDir, { recursive: true })
  writeFileSync(join(reportDir, 'summary.json'), `${JSON.stringify(result.summary, null, 2)}\n`, 'utf8')
  for (const report of result.reports) {
    writeFileSync(join(reportDir, `${report.landscapeId}.json`), `${JSON.stringify(report, null, 2)}\n`, 'utf8')
  }
}

export function getApplicabilityReportDir(): string {
  return reportDir
}
