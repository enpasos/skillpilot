import type { LandscapeEntry } from '../hooks/useLandscapes'
import type { UiGoal } from '../goalTypes'
import type { GoalPlacementContext } from '../landscapeTypes'
import {
  collectCompositionProjectionRoleGoalIds,
  getCompositionProjectionRole,
  normalizeCompositionView,
  readCompositionChildOrder,
  supportsCompositionLearningPlacements,
  type CompositionStructureNode,
  type CompositionView,
  type CompositionViewNode,
} from './authoring/compositionViewAuthoring'
import { readViewLearningUnitMetadata } from './authoring/compositionViewLearningUnits'
import { CANONICAL_GYMNASIUM_ROOT_ID, isRepositoryGymnasiumFramework } from './curriculumDisplay'
import { normalizeDurationModel } from './durationModel'
import { NATIONAL_COURSE_TARGET, splitFilterIds } from './goalFilters'
import { atomicGoalKind } from './taskUnitPlacement'
import nationalCourseTargets from '../../../backend/src/main/resources/curriculum-compatibility/national-course-targets.json'
import { normalizeJurisdictionCode } from './jurisdictionMetadata'
import {
  GLOBAL_STAGE_SCOPE_OPTIONS,
  isCourseProfileFilterId,
  resolvePersonalCurriculumStageScope,
} from './personalCurriculumStageScope'

const ROOT_TAG = 'root'
const SYNTHETIC_PROGRAM_UNIT_TAG = 'synthetic:program-unit'

type PersonalCurriculumConfig = Record<string, {
  selected?: boolean
  filterId?: string
  durationModel?: string
  stage?: string
}>

export interface RuntimeCompositionScope extends GoalPlacementContext {
  landscapeId: string
}

export const shouldApplyLearnerPlacementFallback = (
  landscapeId: string,
  compositionManagedLandscapeIds: ReadonlySet<string>,
) => !compositionManagedLandscapeIds.has(landscapeId)

const normalizeComparableToken = (value?: string) => value?.trim().toUpperCase() ?? ''

const getStructuralTreeOrder = (goal: UiGoal) =>
  typeof goal.extendedData?.treeOrder === 'number'
    ? goal.extendedData.treeOrder
    : Number.MAX_SAFE_INTEGER

const isSyntheticProgramUnit = (goal: UiGoal) =>
  (goal.tags ?? []).includes(SYNTHETIC_PROGRAM_UNIT_TAG)

const normalizeCourseProfileScope = (value?: string) => {
  const normalized = normalizeComparableToken(value)
  if (normalized === 'ALL') return 'GK+LK'
  return normalized || undefined
}

const isStageAnchorGoal = (goal: UiGoal, stage?: string) => {
  if (!(goal.tags ?? []).includes(SYNTHETIC_PROGRAM_UNIT_TAG)) {
    return false
  }

  const normalizedStage = normalizeComparableToken(stage)
  const normalizedTitle = normalizeComparableToken(goal.title)

  if (normalizedStage === 'SEKI') {
    return normalizedTitle === 'SEKUNDARSTUFE I'
      || normalizedTitle.startsWith('SEKUNDARSTUFE I ')
      || normalizedTitle.endsWith('(SEK I)')
  }

  if (normalizedStage === 'SEKII') {
    return normalizedTitle === 'SEKUNDARSTUFE II'
      || normalizedTitle.startsWith('SEKUNDARSTUFE II ')
      || normalizedTitle.endsWith('(SEK II)')
      || normalizedTitle === 'KURSSTUFE'
      || normalizedTitle.startsWith('KURSSTUFE ')
  }

  return false
}

const extractScopeToken = (goal: Pick<UiGoal, 'title' | 'phase'> | undefined): string | undefined => {
  if (!goal) return undefined

  const normalizedPhase = normalizeComparableToken(goal.phase)
  if (/^J([5-9]|10)$/u.test(normalizedPhase)) {
    return normalizedPhase
  }
  if (/^(E|Q[1-4]|ABITUR)$/u.test(normalizedPhase)) {
    return normalizedPhase
  }

  const normalizedTitle = normalizeComparableToken(goal.title)
  const yearMatch = /^JAHRGANG(?:SSTUFE)?\s+([5-9]|10)\b/u.exec(normalizedTitle)
  if (yearMatch) {
    return `J${yearMatch[1]}`
  }

  if (normalizedTitle.startsWith('E-PHASE')) {
    return 'E'
  }

  const qMatch = /^Q([1-4])(?:\b|[.\s:\-–(])/u.exec(normalizedTitle)
  if (qMatch) {
    return `Q${qMatch[1]}`
  }

  return undefined
}

const isExplicitScopeAnchor = (goal: UiGoal, scopeToken?: string) => {
  if (!scopeToken) return false
  const normalizedTitle = normalizeComparableToken(goal.title)
  if (scopeToken.startsWith('J')) {
    return normalizedTitle === `JAHRGANGSSTUFE ${scopeToken.slice(1)}`
      || normalizedTitle === `JAHRGANG ${scopeToken.slice(1)}`
      || normalizedTitle === scopeToken
  }
  if (scopeToken === 'E') {
    return normalizedTitle === 'E-PHASE' || normalizedTitle === 'E'
  }
  if (/^Q[1-4]$/u.test(scopeToken)) {
    return normalizedTitle === scopeToken
  }
  return false
}

const collectReachableGoalIds = (goalById: Map<string, UiGoal>) => {
  const reachable = new Set<string>()
  const stack = Array.from(goalById.values())
    .filter((goal) => (goal.tags ?? []).includes(ROOT_TAG))
    .map((goal) => goal.id)

  while (stack.length > 0) {
    const goalId = stack.pop()
    if (!goalId || reachable.has(goalId)) continue
    reachable.add(goalId)
    const goal = goalById.get(goalId)
    if (!goal) continue
    ;(goal.contains ?? []).forEach((childId) => {
      if (!reachable.has(childId)) {
        stack.push(childId)
      }
    })
  }

  return reachable
}

const buildParentIdsByChild = (goalById: Map<string, UiGoal>) => {
  const parentIdsByChild = new Map<string, string[]>()
  goalById.forEach((goal) => {
    ;(goal.contains ?? []).forEach((childId) => {
      const parentIds = parentIdsByChild.get(childId) ?? []
      parentIds.push(goal.id)
      parentIdsByChild.set(childId, parentIds)
    })
  })
  return parentIdsByChild
}

const compareSupplementCandidates = (
  left: { goal: UiGoal; distance: number },
  right: { goal: UiGoal; distance: number },
) => {
  if (left.distance !== right.distance) {
    return left.distance - right.distance
  }

  const leftIsCompositionStructure = isSyntheticProgramUnit(left.goal) && left.goal.extendedData?.syntheticStructureKind === 'compositionView'
  const rightIsCompositionStructure = isSyntheticProgramUnit(right.goal) && right.goal.extendedData?.syntheticStructureKind === 'compositionView'
  if (leftIsCompositionStructure !== rightIsCompositionStructure) {
    return leftIsCompositionStructure ? -1 : 1
  }

  const leftIsSynthetic = isSyntheticProgramUnit(left.goal)
  const rightIsSynthetic = isSyntheticProgramUnit(right.goal)
  if (leftIsSynthetic !== rightIsSynthetic) {
    return leftIsSynthetic ? -1 : 1
  }

  const leftTreeOrder = getStructuralTreeOrder(left.goal)
  const rightTreeOrder = getStructuralTreeOrder(right.goal)
  if (leftTreeOrder !== rightTreeOrder) {
    return leftTreeOrder - rightTreeOrder
  }

  return left.goal.title.localeCompare(right.goal.title, undefined, { sensitivity: 'base' })
}

const findBestReachableScopeParentId = (
  routeGoal: UiGoal,
  goalById: Map<string, UiGoal>,
  reachableGoalIds: Set<string>,
) => {
  const routeScopeToken = extractScopeToken(routeGoal)
  if (!routeScopeToken) return undefined

  const candidates = Array.from(reachableGoalIds)
    .map((goalId) => goalById.get(goalId))
    .filter((goal): goal is UiGoal => !!goal)
    .filter((goal) => goal.contains.length > 0 && extractScopeToken(goal) === routeScopeToken)
    .map((goal) => ({ goal, distance: 0 }))
    .sort(compareSupplementCandidates)

  return candidates[0]?.goal.id
}

const findBestSupplementAnchorId = ({
  routeGoalId,
  routeGoal,
  targetParentId,
  goalById,
  reachableGoalIds,
  parentIdsByChild,
}: {
  routeGoalId: string
  routeGoal: UiGoal
  targetParentId: string
  goalById: Map<string, UiGoal>
  reachableGoalIds: Set<string>
  parentIdsByChild: Map<string, string[]>
}) => {
  const routeScopeToken = extractScopeToken(routeGoal)
  const queue: Array<{ goalId: string; distance: number }> = [{ goalId: routeGoalId, distance: 0 }]
  const visited = new Set<string>([routeGoalId])
  const candidates: Array<{ goal: UiGoal; distance: number }> = []

  while (queue.length > 0) {
    const current = queue.shift()
    if (!current) continue
    const currentGoal = goalById.get(current.goalId)
    if (!currentGoal) continue

    if (
      current.goalId !== targetParentId
      && current.goalId !== routeGoalId
      && (currentGoal.contains ?? []).length > 0
      && !isExplicitScopeAnchor(currentGoal, routeScopeToken)
    ) {
      candidates.push({ goal: currentGoal, distance: current.distance })
    }

    const parentIds = parentIdsByChild.get(current.goalId) ?? []
    parentIds.forEach((parentId) => {
      if (visited.has(parentId) || reachableGoalIds.has(parentId)) return
      visited.add(parentId)
      queue.push({ goalId: parentId, distance: current.distance + 1 })
    })
  }

  if (candidates.length > 0) {
    return candidates.sort(compareSupplementCandidates)[0]?.goal.id
  }

  return routeGoalId !== targetParentId ? routeGoalId : undefined
}

const stripRootTag = (goal: UiGoal): UiGoal => ({
  ...goal,
  tags: (goal.tags ?? []).filter((tag) => tag !== ROOT_TAG),
  contains: [...goal.contains],
  requires: [...goal.requires],
  effectiveRequires: goal.effectiveRequires ? [...goal.effectiveRequires] : goal.effectiveRequires,
  inheritedRequires: goal.inheritedRequires ? [...goal.inheritedRequires] : goal.inheritedRequires,
})

// `soleWrapper`: unwrap {"personalCurriculum": {...}} only when it is the only key, as the backend reads a stored
// Personal Curriculum (LearnerService.coercePersonalCurriculumConfig); the learner's view lookups read it that way.
const parsePersonalCurriculum = (value?: string | null, { soleWrapper = false }: { soleWrapper?: boolean } = {}): PersonalCurriculumConfig => {
  if (!value) return {}

  try {
    const parsed = JSON.parse(value)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {}
    }

    const rawConfig = (() => {
      const nested = (parsed as Record<string, unknown>).personalCurriculum
      if (nested && typeof nested === 'object' && !Array.isArray(nested)
        && (!soleWrapper || Object.keys(parsed as Record<string, unknown>).length === 1)) {
        return nested as Record<string, unknown>
      }
      return parsed as Record<string, unknown>
    })()

    const config: PersonalCurriculumConfig = {}
    Object.entries(rawConfig).forEach(([key, entry]) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return
      const record = entry as Record<string, unknown>
      config[key] = {
        selected: typeof record.selected === 'boolean' ? record.selected : undefined,
        filterId: typeof record.filterId === 'string' ? record.filterId : undefined,
        durationModel: typeof record.durationModel === 'string' ? record.durationModel : undefined,
        stage: typeof record.stage === 'string' ? record.stage : undefined,
      }
    })
    return config
  } catch {
    return {}
  }
}

const pushScopedFilter = (filters: string[], value?: string | null) => {
  splitFilterIds(value ?? undefined).forEach((normalized) => {
    if (!normalized || normalized.toLowerCase() === 'all') return
    if (!filters.includes(normalized)) {
      filters.push(normalized)
    }
  })
}

export const deriveRuntimeGoalPlacementFilters = ({
  landscapeId,
  rootLandscapeId = CANONICAL_GYMNASIUM_ROOT_ID,
  activeFilter,
  learnerPersonalCurriculum,
}: {
  landscapeId: string
  rootLandscapeId?: string
  activeFilter?: string
  learnerPersonalCurriculum?: string | null
}) => {
  const personalCurriculum = parsePersonalCurriculum(learnerPersonalCurriculum)
  const rootConfig = personalCurriculum[rootLandscapeId]
  const landscapeConfig = personalCurriculum[landscapeId]
  const filters: string[] = []

  pushScopedFilter(filters, rootConfig?.filterId)
  pushScopedFilter(filters, landscapeConfig?.filterId)
  pushScopedFilter(filters, activeFilter)

  const durationModel = [
    landscapeConfig?.durationModel,
    rootConfig?.durationModel,
  ]
    .map((value) => normalizeDurationModel(value))
    .find((value): value is NonNullable<typeof value> => !!value)

  if (durationModel && !filters.includes(durationModel)) {
    filters.push(durationModel)
  }

  return filters
}

/**
 * Whether the learner selected a subject, as the backend reads a view candidate (`LearnerService.isCompositionViewCandidate`):
 * the learner's curriculum itself, or a subject its Personal Curriculum marks `selected`. A subject that is neither
 * reaches the learner only as the source of prerequisites of a selected one.
 */
export const isPersonalCurriculumSubjectSelected = (
  learnerPersonalCurriculum: string | null | undefined,
  landscapeId: string,
  curriculumId?: string | null,
): boolean => !!landscapeId && (landscapeId === curriculumId
  || parsePersonalCurriculum(learnerPersonalCurriculum)[landscapeId]?.selected === true)

export const selectCompositionManagedLandscapeIds = (
  role: 'learner' | 'trainer' | 'explorer',
  requestedLandscapeIds: Iterable<string>,
): Set<string> => role === 'learner'
  ? new Set(requestedLandscapeIds)
  : new Set<string>()

/**
 * The view scope of a stored Personal Curriculum, completed by a trainer's class filter or the Explorer's display filter
 * (`activeFilter`) where the stored data leave a dimension open. A learner's own tree reads the stored data alone
 * (deriveLearnerCompositionScope).
 */
export const deriveRuntimeCompositionScope = ({
  landscapeId,
  rootLandscapeId = CANONICAL_GYMNASIUM_ROOT_ID,
  scopeEnabled,
  catalogJurisdictions,
  activeFilter,
  learnerPersonalCurriculum,
}: {
  landscapeId: string
  rootLandscapeId?: string
  scopeEnabled: boolean
  catalogJurisdictions?: readonly string[]
  activeFilter?: string
  learnerPersonalCurriculum?: string | null
}): RuntimeCompositionScope | null => {
  if (!landscapeId || !scopeEnabled) {
    return null
  }

  const personalCurriculum = parsePersonalCurriculum(learnerPersonalCurriculum)
  return compositionScopeOf(personalCurriculum, {
    landscapeId,
    rootLandscapeId,
    catalogJurisdictions,
    activeFilters: splitFilterIds(activeFilter),
    stage: resolvePersonalCurriculumStageScope(personalCurriculum, { landscapeId, rootLandscapeId }),
  })
}

// The backend's reading of a stored stage (LearnerService.resolveStageScope): the trimmed value, case ignored, exactly
// SekI, SekII or CrossStage; another spelling ("Sek II") names no stage.
const storedStageScope = (value?: string) => {
  const normalized = value?.trim().toUpperCase()
  return normalized === 'SEKI' ? 'SekI' : normalized === 'SEKII' ? 'SekII' : normalized === 'CROSSSTAGE' ? 'CrossStage' : undefined
}

/**
 * The view scope of a learner's own tree in the Cockpit: the stored Personal Curriculum alone, read as the backend reads
 * it for the learner's projection (LearnerService.deriveCompositionScope): the course is the subject's stored course
 * (ALL reads as GK+LK) and never part of a lower-stage scope, and nothing stored is no course, in every stage. The
 * Cockpit's display filter (the URL parameter f) is no input. Asserted with the backend on
 * contracts/composition-view/v1.4/examples/learner-scope/expected-learner-scopes.json.
 */
export const deriveLearnerCompositionScope = ({
  landscapeId,
  rootLandscapeId = CANONICAL_GYMNASIUM_ROOT_ID,
  scopeEnabled,
  catalogJurisdictions,
  learnerPersonalCurriculum,
}: {
  landscapeId: string
  rootLandscapeId?: string
  scopeEnabled: boolean
  catalogJurisdictions?: readonly string[]
  learnerPersonalCurriculum?: string | null
}): RuntimeCompositionScope | null => {
  if (!landscapeId || !scopeEnabled) {
    return null
  }
  const personalCurriculum = parsePersonalCurriculum(learnerPersonalCurriculum, { soleWrapper: true })
  const legacy = GLOBAL_STAGE_SCOPE_OPTIONS.map(({ id }) => personalCurriculum[id]?.selected)
  const stage = storedStageScope(personalCurriculum[rootLandscapeId]?.stage)
    ?? storedStageScope(personalCurriculum[landscapeId]?.stage)
    ?? (legacy.every((selected) => selected === undefined) ? undefined
      : legacy[0] === true && legacy[1] === true ? 'CrossStage' : legacy[0] === true ? 'SekI' : legacy[1] === true ? 'SekII' : undefined)
  return compositionScopeOf(personalCurriculum, { landscapeId, rootLandscapeId, catalogJurisdictions, activeFilters: [], stage })
}

/**
 * Whether the backend looks up a view for a landscape of the learner's tree (LearnerService.isCompositionViewCandidate):
 * the learner's curriculum itself or a subject the stored Personal Curriculum marks `selected`, never the overview. A
 * subject that only supplies prerequisites of a selected one gets no view.
 */
export const isLearnerViewCandidate = (
  learnerPersonalCurriculum: string | null | undefined,
  landscapeId: string,
  curriculumId?: string | null,
  rootLandscapeId: string = CANONICAL_GYMNASIUM_ROOT_ID,
): boolean => !!landscapeId && landscapeId !== rootLandscapeId && (landscapeId === curriculumId
  || parsePersonalCurriculum(learnerPersonalCurriculum, { soleWrapper: true })[landscapeId]?.selected === true)

/**
 * What the Cockpit asks for one landscape of a learner's tree in repository mode: a view lookup with the learner's scope
 * (`scope`), the answer "no view" without a lookup (`scope: null`: the backend looks up no view for it either, so it is
 * delivered without one), or nothing (`undefined`: not a Gymnasium landscape; its own placement applies). The overview
 * root keeps its own lookup (its views name only school form and stage); without a scope it has no view either.
 */
export const planLearnerCompositionRequest = ({
  landscapeId,
  frameworkId,
  curriculumId,
  learnerPersonalCurriculum,
}: {
  landscapeId: string
  frameworkId?: string | null
  curriculumId?: string | null
  learnerPersonalCurriculum?: string | null
}): { scope: RuntimeCompositionScope | null } | undefined => {
  if (!isRepositoryGymnasiumFramework(frameworkId)) return undefined
  const scope = deriveLearnerCompositionScope({ landscapeId, scopeEnabled: true, learnerPersonalCurriculum })
  if (landscapeId === CANONICAL_GYMNASIUM_ROOT_ID) return { scope }
  return { scope: isLearnerViewCandidate(learnerPersonalCurriculum, landscapeId, curriculumId) ? scope : null }
}

/** The query of the view lookup (`/api/ui/composition-views/match`) for a scope, as the Cockpit sends it. */
export const learnerCompositionMatchQuery = (scope: RuntimeCompositionScope): Record<string, string> => ({
  landscapeId: scope.landscapeId,
  schoolForm: scope.schoolForm ?? '',
  jurisdiction: scope.jurisdiction ?? '',
  stage: scope.stage ?? '',
  courseProfile: scope.courseProfile ?? '',
  durationModel: scope.durationModel ?? '',
})

/**
 * The answer for one planned request: the matched view, or "no view" for a lookup that answered 204 and for a landscape
 * the plan settles without a lookup. A failed lookup throws (the Cockpit then shows no catalog units: fail-closed).
 */
export const resolveLearnerCompositionRequest = async <V>(
  request: { scope: RuntimeCompositionScope | null },
  fetchMatch: (query: Record<string, string>) => Promise<{ status: number; view?: V }>,
): Promise<{ view: V } | 'noView'> => {
  if (!request.scope) return 'noView'
  const answer = await fetchMatch(learnerCompositionMatchQuery(request.scope))
  if (answer.status === 204) return 'noView'
  if (answer.status < 200 || answer.status >= 300 || answer.view === undefined) {
    throw new Error(`Failed to load composition view for ${request.scope.landscapeId} (${answer.status})`)
  }
  return { view: answer.view }
}

const compositionScopeOf = (
  personalCurriculum: PersonalCurriculumConfig,
  { landscapeId, rootLandscapeId, catalogJurisdictions, activeFilters, stage }: {
    landscapeId: string
    rootLandscapeId: string
    catalogJurisdictions?: readonly string[]
    activeFilters: string[]
    stage: ReturnType<typeof resolvePersonalCurriculumStageScope>
  },
): RuntimeCompositionScope | null => {
  const rootFilterId = personalCurriculum[rootLandscapeId]?.filterId
  const landscapeFilterId = personalCurriculum[landscapeId]?.filterId
  const scopedFilters = [rootFilterId, landscapeFilterId, ...activeFilters]
  const catalogJurisdictionSet = new Set(catalogJurisdictions ?? [])
  const jurisdiction = scopedFilters
    .map((value) => value?.trim())
    .find((value): value is string => !!value && catalogJurisdictionSet.has(value))
    ?? scopedFilters
      .map((value) => normalizeJurisdictionCode(value))
      .find((value): value is NonNullable<typeof value> => !!value)
  const courseProfileCandidate = [landscapeFilterId, ...activeFilters].find((value) => isCourseProfileFilterId(value))
  const courseProfile = normalizeCourseProfileScope(courseProfileCandidate)
  const durationModel = [
    personalCurriculum[landscapeId]?.durationModel,
    personalCurriculum[rootLandscapeId]?.durationModel,
    rootFilterId,
    landscapeFilterId,
    ...activeFilters,
  ]
    .map((value) => normalizeDurationModel(value))
    .find((value): value is NonNullable<typeof value> => !!value)

  if (!jurisdiction && !stage && !courseProfile && !durationModel) {
    return null
  }

  if (stage === 'SekI') {
    return {
      landscapeId,
      schoolForm: 'Gymnasium',
      ...(jurisdiction ? { jurisdiction } : {}),
      stage,
      ...(durationModel ? { durationModel } : {}),
    }
  }

  return {
    landscapeId,
    schoolForm: 'Gymnasium',
    ...(jurisdiction ? { jurisdiction } : {}),
    ...(stage ? { stage } : {}),
    ...(courseProfile ? { courseProfile } : {}),
    ...(durationModel ? { durationModel } : {}),
  }
}

// Keep the label on its placement: another view or section may name the same source differently.
const compositionSubtrees = (nodes: CompositionViewNode[]) => nodes.flatMap(node =>
  node.kind === 'canonicalSubtree' && getCompositionProjectionRole(node) !== 'prerequisiteOnly'
    ? [{ id: node.goalId, title: node.displayLabel?.trim() ?? '' }] : [])

const createSyntheticStructureGoal = ({
  entry,
  view,
  node,
  contains,
  treeOrder,
  isRoot,
  sharedGoalIds = [],
}: {
  entry: LandscapeEntry
  view: CompositionView
  node: CompositionStructureNode
  contains: string[]
  treeOrder: number
  isRoot: boolean
  sharedGoalIds?: string[]
}): UiGoal => ({
  id: `composition:${view.viewId}:structure:${node.id}`,
  landscapeId: entry.meta.landscapeId,
  title: node.label,
  compositionSubtrees: compositionSubtrees(node.children),
  description: node.label,
  phase: 'GLOBAL',
  themenfeld: '',
  area: '',
  level: 0,
  core: true,
  weight: 1,
  tags: isRoot ? [SYNTHETIC_PROGRAM_UNIT_TAG, ROOT_TAG] : [SYNTHETIC_PROGRAM_UNIT_TAG],
  leitideen: [],
  kompetenzen: [],
  sourceRef: '',
  requires: [],
  contains,
  examples: [],
  competencyRefs: [],
  effectiveRequires: [],
  inheritedRequires: [],
  extendedData: {
    treeOrder,
    compositionSourceOrder: treeOrder,
    compositionViewFormatVersion: view.viewFormatVersion,
    syntheticStructureKind: 'compositionView',
    compositionViewId: view.viewId,
    compositionNodeId: node.id,
    ...(node.childOrder !== undefined ? { compositionChildOrder: readCompositionChildOrder(
      node.childOrder, node.children.filter(child => child.kind === 'structure').map(child => child.id),
    ), compositionChildOrderChildIds: node.children.filter(child => child.kind === 'structure').map(child => child.id) } : {}),
    // A learning unit declared on the node (view format 1.4); compositionViewUnits reads it.
    ...readViewLearningUnitMetadata(view, node),
    // Runtime metadata is resolved from the raw-pinned v1.3 index by the same
    // composition endpoint, including native GK/LK merges. It is not inferred
    // from a label, canonical phase or the position of a support reference.
    ...(view.stagePlanProjection ? { stagePlanProjection: view.stagePlanProjection } : {}),
    // Targets of another catalog: the course teaches a whole block of that subject, so here they count as its own.
    ...(sharedGoalIds.length ? { compositionSharedGoalIds: sharedGoalIds } : {}),
  },
  type: 'cluster',
  nodeKind: 'tutor',
})

const resolveLandscapeEntryGoalId = (
  landscapeId: string,
  rootGoalIdByLandscapeId: Map<string, string>,
): string | null => rootGoalIdByLandscapeId.get(landscapeId) ?? null

const collectReferencedGoalIds = (
  node: CompositionViewNode,
  goalIds: Set<string>,
  rootGoalIdByLandscapeId: Map<string, string>,
) => {
  if (node.kind === 'canonicalSubtree') {
    if (getCompositionProjectionRole(node) === 'prerequisiteOnly') return
    goalIds.add(node.goalId)
    return
  }

  if (node.kind === 'goalEntry') {
    if (getCompositionProjectionRole(node) === 'prerequisiteOnly') return
    goalIds.add(node.goalId)
    return
  }

  if (node.kind === 'landscapeEntry') {
    const goalId = resolveLandscapeEntryGoalId(node.landscapeId, rootGoalIdByLandscapeId)
    if (goalId) {
      goalIds.add(goalId)
    }
    return
  }

  node.children.forEach((child) => collectReferencedGoalIds(child, goalIds, rootGoalIdByLandscapeId))
}

interface CanonicalSubtreePresentation {
  displayLabel?: string
  treeOrder?: number
  opaque?: boolean
  directParentId?: string
}

const collectCanonicalSubtreePresentation = (
  nodes: CompositionViewNode[],
  presentationByGoalId: Map<string, CanonicalSubtreePresentation>,
  rootGoalIdByLandscapeId: Map<string, string>,
  parentId?: string,
) => {
  nodes.forEach((node, index) => {
    if (node.kind === 'canonicalSubtree') {
      if (getCompositionProjectionRole(node) === 'prerequisiteOnly') return
      const existing = presentationByGoalId.get(node.goalId) ?? {}
      const displayLabel = node.displayLabel?.trim()
      presentationByGoalId.set(node.goalId, {
        ...existing,
        ...(displayLabel ? { displayLabel } : {}),
        treeOrder: index,
      })
      return
    }

    if (node.kind === 'goalEntry') {
      if (getCompositionProjectionRole(node) === 'prerequisiteOnly') return
      const existing = presentationByGoalId.get(node.goalId) ?? {}
      const displayLabel = node.displayLabel?.trim()
      presentationByGoalId.set(node.goalId, {
        ...existing,
        ...(displayLabel ? { displayLabel } : {}),
        treeOrder: index,
        opaque: true,
        directParentId: node.projectionRole === undefined || node.projectionRole === 'target' ? parentId : undefined,
      })
      return
    }

    if (node.kind === 'landscapeEntry') {
      const resolvedGoalId = resolveLandscapeEntryGoalId(node.landscapeId, rootGoalIdByLandscapeId)
      if (!resolvedGoalId) return
      const existing = presentationByGoalId.get(resolvedGoalId) ?? {}
      const displayLabel = node.displayLabel?.trim()
      presentationByGoalId.set(resolvedGoalId, {
        ...existing,
        ...(displayLabel ? { displayLabel } : {}),
        treeOrder: index,
      })
      return
    }

    collectCanonicalSubtreePresentation(node.children, presentationByGoalId, rootGoalIdByLandscapeId, node.id)
  })
}

const buildSyntheticGoals = (
  entry: LandscapeEntry,
  view: CompositionView,
  goalById: Map<string, UiGoal>,
  rootGoalIdByLandscapeId: Map<string, string>,
) => {
  const syntheticGoals: UiGoal[] = []

  const materializeNode = (
    node: CompositionViewNode,
    siblingOrder: number,
    isRoot: boolean,
  ): string | null => {
    if (node.kind === 'canonicalSubtree') {
      if (getCompositionProjectionRole(node) === 'prerequisiteOnly') return null
      return goalById.has(node.goalId) ? node.goalId : null
    }

    if (node.kind === 'goalEntry') {
      if (getCompositionProjectionRole(node) === 'prerequisiteOnly') return null
      return goalById.has(node.goalId) ? node.goalId : null
    }

    if (node.kind === 'landscapeEntry') {
      const goalId = resolveLandscapeEntryGoalId(node.landscapeId, rootGoalIdByLandscapeId)
      return goalId && goalById.has(goalId) ? goalId : null
    }

    const childIds = node.children
      .map((child, childIndex) => materializeNode(child, childIndex, false))
      .filter((childId): childId is string => typeof childId === 'string')

    if (childIds.length === 0) {
      return null
    }

    const syntheticGoal = createSyntheticStructureGoal({
      entry,
      view,
      node,
      contains: childIds,
      treeOrder: siblingOrder,
      isRoot,
    })
    syntheticGoals.push(syntheticGoal)
    return syntheticGoal.id
  }

  view.rootNodes.forEach((node, index) => {
    materializeNode(node, index, true)
  })

  return syntheticGoals
}

const buildSyntheticGoalsForNodes = (
  entry: LandscapeEntry,
  view: CompositionView,
  goalById: Map<string, UiGoal>,
  nodes: CompositionViewNode[],
  rootGoalIdByLandscapeId: Map<string, string>,
) => {
  const syntheticGoals: UiGoal[] = []

  const materializeNode = (
    node: CompositionViewNode,
    siblingOrder: number,
  ): string | null => {
    if (node.kind === 'canonicalSubtree') {
      if (getCompositionProjectionRole(node) === 'prerequisiteOnly') return null
      return goalById.has(node.goalId) ? node.goalId : null
    }

    if (node.kind === 'goalEntry') {
      if (getCompositionProjectionRole(node) === 'prerequisiteOnly') return null
      return goalById.has(node.goalId) ? node.goalId : null
    }

    if (node.kind === 'landscapeEntry') {
      const goalId = resolveLandscapeEntryGoalId(node.landscapeId, rootGoalIdByLandscapeId)
      return goalId && goalById.has(goalId) ? goalId : null
    }

    const childIds = node.children
      .map((child, childIndex) => materializeNode(child, childIndex))
      .filter((childId): childId is string => typeof childId === 'string')

    if (childIds.length === 0) {
      return null
    }

    const syntheticGoal = createSyntheticStructureGoal({
      entry,
      view,
      node,
      contains: childIds,
      treeOrder: siblingOrder,
      isRoot: false,
      sharedGoalIds: node.children.flatMap((child) => child.kind === 'goalEntry' && childIds.includes(child.goalId)
        && goalById.get(child.goalId)?.landscapeId !== entry.meta.landscapeId ? [child.goalId] : []),
    })
    syntheticGoals.push(syntheticGoal)
    return syntheticGoal.id
  }

  const childIds = nodes
    .map((node, index) => materializeNode(node, index))
    .filter((childId): childId is string => typeof childId === 'string')

  return { syntheticGoals, childIds }
}

const applyAnchoredProjection = ({
  entry,
  view,
  strippedGoals,
  strippedGoalById,
  referencedGoalById = strippedGoalById,
  rootGoalIdByLandscapeId,
  anchorGoalId,
  anchorStructure,
  nodes,
  referencedGoalIds,
  ensureRootTag = false,
  preserveExistingChildren = true,
}: {
  entry: LandscapeEntry
  view: CompositionView
  strippedGoals: UiGoal[]
  strippedGoalById: Map<string, UiGoal>
  referencedGoalById?: Map<string, UiGoal>
  rootGoalIdByLandscapeId: Map<string, string>
  anchorGoalId: string
  anchorStructure?: CompositionStructureNode
  nodes: CompositionViewNode[]
  referencedGoalIds: Set<string>
  ensureRootTag?: boolean
  preserveExistingChildren?: boolean
}) => {
  const anchorGoal = strippedGoalById.get(anchorGoalId)
  if (!anchorGoal) {
    return null
  }

  const { syntheticGoals, childIds } = buildSyntheticGoalsForNodes(
    entry,
    view,
    referencedGoalById,
    nodes,
    rootGoalIdByLandscapeId,
  )
  const preservedAnchorChildren = preserveExistingChildren
    ? (anchorGoal.contains ?? []).filter((childId) => {
      const child = strippedGoalById.get(childId)
      if (!child) return false
      if ((child.tags ?? []).includes(SYNTHETIC_PROGRAM_UNIT_TAG)) return false
      if (referencedGoalIds.has(childId)) return false
      const referencedSubtreeCache = new Map<string, boolean>()
      if (subtreeReferencesAnyGoal(childId, strippedGoalById, referencedGoalIds, referencedSubtreeCache)) {
        return false
      }
      return true
    })
    : []

  const finalAnchorChildIds = [...preservedAnchorChildren, ...childIds]
  anchorGoal.contains = finalAnchorChildIds
  anchorGoal.compositionSubtrees = compositionSubtrees(nodes)
  if (anchorStructure && supportsCompositionLearningPlacements(view.viewFormatVersion)) {
    anchorGoal.extendedData = { ...anchorGoal.extendedData, compositionViewFormatVersion: view.viewFormatVersion }
  }
  if (anchorStructure) {
    // The runtime states here, where it unwraps the single root structure, which goal stands for it: in every view
    // format the anchor keeps the node's id and carries its authored facts as a section goal does (English label,
    // authored first child, preparation places), so that the readers of the node's unit need not guess it.
    anchorGoal.extendedData = { ...anchorGoal.extendedData, compositionViewId: view.viewId, compositionAnchorNodeId: anchorStructure.id,
      ...readViewLearningUnitMetadata(view, anchorStructure) }
  }
  if (anchorStructure?.childOrder !== undefined) {
    const childIds = anchorStructure.children.filter(child => child.kind === 'structure').map(child => child.id)
    anchorGoal.extendedData = { ...anchorGoal.extendedData, compositionViewId: view.viewId,
      compositionChildOrder: readCompositionChildOrder(anchorStructure.childOrder, childIds),
      compositionChildOrderChildIds: childIds }
  }
  if (ensureRootTag && !(anchorGoal.tags ?? []).includes(ROOT_TAG)) {
    anchorGoal.tags = [...(anchorGoal.tags ?? []), ROOT_TAG]
  }

  const treeOrderById = new Map(finalAnchorChildIds.map((childId, index) => [childId, index]))
  const applyTreeOrder = (goal: UiGoal): UiGoal => {
    const treeOrder = treeOrderById.get(goal.id)
    if (treeOrder === undefined) return goal
    return {
      ...goal,
      extendedData: {
        ...(goal.extendedData ?? {}),
        treeOrder,
      },
    }
  }

  return {
    ...entry,
    goals: [...syntheticGoals.map(applyTreeOrder), ...strippedGoals.map(applyTreeOrder)],
  }
}

const subtreeReferencesAnyGoal = (
  goalId: string,
  goalById: Map<string, UiGoal>,
  referencedGoalIds: Set<string>,
  cache: Map<string, boolean>,
  visiting: Set<string> = new Set(),
): boolean => {
  const cached = cache.get(goalId)
  if (cached !== undefined) return cached
  if (visiting.has(goalId)) return false

  const goal = goalById.get(goalId)
  if (!goal) {
    cache.set(goalId, false)
    return false
  }

  if (referencedGoalIds.has(goalId)) {
    cache.set(goalId, true)
    return true
  }

  const nextVisiting = new Set(visiting)
  nextVisiting.add(goalId)
  const hasReferencedDescendant = (goal.contains ?? []).some((childId) =>
    subtreeReferencesAnyGoal(childId, goalById, referencedGoalIds, cache, nextVisiting),
  )
  cache.set(goalId, hasReferencedDescendant)
  return hasReferencedDescendant
}

export const compositionViewExposesGoal = (
  entries: LandscapeEntry[],
  rawView: unknown,
  goalId: string,
): boolean => {
  if (!goalId || !rawView) return false

  const view = normalizeCompositionView(rawView)
  if (!view.landscapeId || view.rootNodes.length === 0) {
    return false
  }

  const goalByIdAcrossEntries = new Map(entries.flatMap((entry) => entry.goals.map((goal) => [goal.id, goal] as const)))
  if (!goalByIdAcrossEntries.has(goalId)) {
    return false
  }

  const rootGoalIdByLandscapeId = new Map(
    entries.flatMap((entry) => {
      const rootGoal = entry.goals.find((goal) => (goal.tags ?? []).includes(ROOT_TAG) && goal.contains.length > 0)
      return rootGoal ? [[entry.meta.landscapeId, rootGoal.id] as const] : []
    }),
  )
  const { targetGoalIds } = collectCompositionProjectionRoleGoalIds(
    view.rootNodes,
    goalByIdAcrossEntries,
    rootGoalIdByLandscapeId,
  )
  return targetGoalIds.has(goalId)
}

// An old topic may now have separate lessons. Open their nearest common
// section without giving the whole section the old topic's focus or mastery.
export const findSplitTopicSection = (
  topic: UiGoal,
  goals: Map<string, UiGoal>,
): UiGoal | undefined => {
  if (topic.type !== 'cluster' || !topic.contains.length) return undefined
  const visible = collectReachableGoalIds(goals)
  if (visible.has(topic.id) || !topic.contains.every(id => goals.has(id) && visible.has(id))) return undefined

  const parents = buildParentIdsByChild(goals)
  const paths = topic.contains.map(id => {
    const path: string[] = []
    const seen = new Set([id])
    let current = id
    while (true) {
      const above = parents.get(current)?.filter(parent => visible.has(parent)) ?? []
      if (above.length !== 1 || seen.has(above[0])) break
      current = above[0]
      seen.add(current)
      path.push(current)
    }
    return path
  })
  for (const id of paths[0]) {
    const section = goals.get(id)
    if (section && section.landscapeId === topic.landscapeId && section.extendedData?.syntheticStructureKind === 'compositionView'
      && paths.every(path => path.includes(id))) return section
  }
  return undefined
}

export const applyMatchedCompositionRouteGoalProjection = (
  entries: LandscapeEntry[],
  routeGoalId?: string | null,
): LandscapeEntry[] => {
  if (!routeGoalId) return entries

  return entries.map((entry) => {
    // The authoritative closed projection supplies its own placement for every
    // target. Route selection must not graft one into a guessed topic focus.
    if (entry.meta.personalCurriculumProjection) return entry
    const goalById = new Map(entry.goals.map((goal) => [goal.id, goal] as const))
    const routeGoal = goalById.get(routeGoalId)
    if (!routeGoal) {
      return entry
    }

    const reachableGoalIds = collectReachableGoalIds(goalById)
    // Never graft a second copy of already placed competencies onto a
    // phase inferred from the old catalog. Resolve this link after placement.
    if (reachableGoalIds.has(routeGoalId) || (routeGoal.type === 'cluster' && routeGoal.contains.length > 0
      && routeGoal.contains.every(id => reachableGoalIds.has(id)))) {
      return entry
    }

    const targetParentId = findBestReachableScopeParentId(routeGoal, goalById, reachableGoalIds)
    if (!targetParentId) {
      return entry
    }

    const parentIdsByChild = buildParentIdsByChild(goalById)
    const supplementalAnchorId = findBestSupplementAnchorId({
      routeGoalId,
      routeGoal,
      targetParentId,
      goalById,
      reachableGoalIds,
      parentIdsByChild,
    })
    if (!supplementalAnchorId) {
      return entry
    }

    const targetParent = goalById.get(targetParentId)
    if (!targetParent || (targetParent.contains ?? []).includes(supplementalAnchorId)) {
      return entry
    }

    const clonedGoals = entry.goals.map((goal) =>
      goal.id === targetParentId
        ? {
          ...goal,
          contains: [...(goal.contains ?? []), supplementalAnchorId],
        }
        : {
          ...goal,
          contains: Array.isArray(goal.contains) ? [...goal.contains] : [],
        },
    )

    return {
      ...entry,
      goals: clonedGoals,
    }
  })
}

/** @param deliveredEntries all catalogs at hand, also those of subjects that get no tree of their own */
export const applyCompositionViewProjection = (
  entries: LandscapeEntry[],
  rawView: unknown,
  learnerLanguage = 'de',
  deliveredEntries: LandscapeEntry[] = entries,
): LandscapeEntry[] => {
  if (!rawView) return entries

  const view = normalizeCompositionView(rawView)
  if (!view.landscapeId || view.rootNodes.length === 0) {
    return entries
  }

  const goalByIdAcrossEntries = new Map(entries.flatMap((entry) => entry.goals.map((goal) => [goal.id, goal] as const)))
  const rootGoalIdByLandscapeId = new Map(
    entries.flatMap((entry) => {
      const rootGoal = entry.goals.find((goal) => (goal.tags ?? []).includes(ROOT_TAG) && goal.contains.length > 0)
      return rootGoal ? [[entry.meta.landscapeId, rootGoal.id] as const] : []
    }),
  )
  const referencedGoalIds = new Set<string>()
  view.rootNodes.forEach((node) => collectReferencedGoalIds(node, referencedGoalIds, rootGoalIdByLandscapeId))
  // A course can teach whole blocks of another subject. If that subject has no tree of its own here, because the
  // learner did not choose it, the goals of these blocks join this course from the delivered catalogs. What the course
  // only needs from another subject is no target of its view and stays a foundation.
  const borrowedGoalById = new Map(deliveredEntries.flatMap((entry) => entry.goals)
    .filter((goal) => referencedGoalIds.has(goal.id) && !goalByIdAcrossEntries.has(goal.id))
    .map((goal) => [goal.id, goal] as const))
  borrowedGoalById.forEach((goal, goalId) => goalByIdAcrossEntries.set(goalId, goal))
  const { prerequisiteOnlyGoalIds } = collectCompositionProjectionRoleGoalIds(
    view.rootNodes,
    goalByIdAcrossEntries,
    rootGoalIdByLandscapeId,
  )

  return entries.map((listed) => {
    if (listed.meta.landscapeId !== view.landscapeId) {
      return listed
    }
    const entry = borrowedGoalById.size > 0 ? { ...listed, goals: [...listed.goals, ...borrowedGoalById.values()] } : listed

    const presentationByGoalId = new Map<string, CanonicalSubtreePresentation>()
    collectCanonicalSubtreePresentation(view.rootNodes, presentationByGoalId, rootGoalIdByLandscapeId)

    const presentReferencedGoalIds = Array.from(referencedGoalIds).filter((goalId) => goalByIdAcrossEntries.has(goalId))
    if (presentReferencedGoalIds.length === 0 && prerequisiteOnlyGoalIds.size === 0) {
      return entry
    }

    const authoredRootGoal = entry.goals.find((goal) =>
      (goal.tags ?? []).includes(ROOT_TAG) && goal.contains.length > 0,
    )

    // NationalCourseTargets in the backend uses the same reviewed pairs. A former section or an
    // unselected extension cannot confer a course, even when it mentions the same goal.
    const { stage, courseProfile, schoolForm, jurisdiction } = view.scope
    const reviewed = schoolForm === 'Gymnasium' && !jurisdiction && (stage === 'SekII' || stage === 'CrossStage')
      ? nationalCourseTargets.find(row => row.landscapeId === view.landscapeId
        && row.courseProfile === courseProfile && row.views[stage] === view.viewId) : undefined
    const blockByGoal: Record<string, string | undefined> = reviewed?.blockByGoal ?? {}
    const strippedGoals = entry.goals.map((goal) => {
      const originalChildren = goal.contains ?? []
      const targetChildren = originalChildren.filter((childId) => !prerequisiteOnlyGoalIds.has(childId))
      const strippedGoal: UiGoal & { [NATIONAL_COURSE_TARGET]?: string } = stripRootTag({
        ...goal,
        contains: targetChildren,
        // Preserve the distinction between malformed source clusters and valid
        // branches with no targets in this authored course profile. Planning
        // must not reject their entire school stage as an empty-source error.
        ...(originalChildren.length > 0 && targetChildren.length === 0 ? {
          extendedData: {
            ...(goal.extendedData ?? {}),
            compositionEmptyAfterRoleProjection: true,
          },
        } : {}),
      })
      delete strippedGoal[NATIONAL_COURSE_TARGET]
      const presentation = presentationByGoalId.get(strippedGoal.id)
      if (reviewed && presentation?.directParentId && presentation.directParentId === blockByGoal[goal.id]
        && !prerequisiteOnlyGoalIds.has(goal.id) && goal.type !== 'cluster' && !originalChildren.length
        && goal.release?.courseLevel == null && atomicGoalKind(goal) === 'ordinary') {
        strippedGoal[NATIONAL_COURSE_TARGET] = reviewed.courseProfile
      }
      const withRootTag = authoredRootGoal?.id === strippedGoal.id
        && !prerequisiteOnlyGoalIds.has(strippedGoal.id)
        && !(strippedGoal.tags ?? []).includes(ROOT_TAG)
        ? {
          ...strippedGoal,
          tags: [...(strippedGoal.tags ?? []), ROOT_TAG],
        }
        : strippedGoal
      const maybeOpaque = presentation?.opaque
        ? {
          ...withRootTag,
          contains: [],
        }
        : withRootTag
      if (!presentation) return maybeOpaque
      return {
        ...maybeOpaque,
        title: presentation.displayLabel ?? maybeOpaque.title,
        extendedData: {
          ...(maybeOpaque.extendedData ?? {}),
          ...(presentation.displayLabel ? { compositionDisplayLabel: presentation.displayLabel, compositionCanonicalTitle: goal.title } : {}),
          ...(typeof presentation.treeOrder === 'number' ? {
            treeOrder: presentation.treeOrder,
            compositionSourceOrder: presentation.treeOrder,
          } : {}),
          ...(presentation.opaque ? { compositionEntryKind: 'goalEntry' } : {}),
          compositionViewId: view.viewId,
          compositionViewFormatVersion: view.viewFormatVersion,
        },
      }
    })
    // Structure references must obey the resolved roles too: a direct
    // prerequisite-only goalEntry can override a broader target subtree.
    // Keep support goals in the returned data for prerequisite checks, but
    // never rematerialize them as visible children through a structure node.
    const strippedGoalById = new Map(strippedGoals
      .filter((goal) => !prerequisiteOnlyGoalIds.has(goal.id))
      .map((goal) => [goal.id, goal]))
    const projectedGoalById = new Map([...goalByIdAcrossEntries]
      .filter(([goalId]) => !prerequisiteOnlyGoalIds.has(goalId)))
    strippedGoalById.forEach((goal, goalId) => projectedGoalById.set(goalId, goal))

    // The catalog localizes titles, but its subject and the view's main labels stay in the source language.
    // Keep that identity separate from presentation, including when two different sections translate alike.
    const english = learnerLanguage === 'en'
    // The Gymnasium overview groups subjects. Its own heading is the catalog root in both languages.
    const subjectTitle = (english && view.landscapeId !== CANONICAL_GYMNASIUM_ROOT_ID && entry.meta.subject?.trim())
      || authoredRootGoal?.title
    const presentSection = (goal: UiGoal): UiGoal => {
      if (!english) return goal
      if (goal.id === authoredRootGoal?.id && subjectTitle && goal.title !== subjectTitle) {
        return { ...goal, extendedData: { ...goal.extendedData, compositionMainTitle: subjectTitle } }
      }
      const label = goal.extendedData?.compositionLabelEn
      if (goal.extendedData?.syntheticStructureKind !== 'compositionView' || typeof label !== 'string' || !label.trim()) return goal
      return { ...goal, title: label, description: label, extendedData: { ...goal.extendedData, compositionMainTitle: goal.title } }
    }

    const withPreparationPlacements = (projected: LandscapeEntry, nodes: CompositionViewNode[], anchorGoalId?: string): LandscapeEntry => {
      const placements: NonNullable<LandscapeEntry['compositionPreparationPlacements']> = []
      // Scope exclusions are not learning places. Only an explicit acquisition
      // declaration provides a template, and it never supplies target authority.
      if (supportsCompositionLearningPlacements(view.viewFormatVersion)) {
        const visit = (node: CompositionViewNode, treeOrder: number, ancestors: UiGoal[], parent?: CompositionStructureNode) => {
          if (node.kind === 'goalEntry' && getCompositionProjectionRole(node) === 'prerequisiteOnly'
            && node.acquisitionPlacement === true
            && ancestors.length > 0 && prerequisiteOnlyGoalIds.has(node.goalId)
            && !(goalByIdAcrossEntries.get(node.goalId)?.contains.length)) {
            placements.push({ goalId: node.goalId, ...(anchorGoalId ? { anchorGoalId } : {}), ancestors, treeOrder })
          }
          if (node.kind !== 'structure') return
          const template = createSyntheticStructureGoal({ entry, view, node, contains: [], treeOrder,
            isRoot: !anchorGoalId && ancestors.length === 0 })
          // An explicitly unordered folder that only places one prerequisite provides
          // source context for that atom. A stage binding or sibling order keeps its own place.
          const onlyChild = node.children.length === 1 ? node.children[0] : undefined
          if (onlyChild?.kind === 'goalEntry' && onlyChild.projectionRole === 'prerequisiteOnly'
            && onlyChild.acquisitionPlacement === true && !view.stagePlanProjection && node.childOrder === undefined
            && parent?.childOrder && !parent.childOrder.after.some(pair => pair.unit === node.id || pair.after === node.id)) {
            template.extendedData = { ...template.extendedData, compositionSinglePreparationGoalId: onlyChild.goalId }
          }
          const localizedTemplate = presentSection(template)
          node.children.forEach((child, index) => visit(child, index, [...ancestors, localizedTemplate], node))
        }
        nodes.forEach((node, index) => visit(node, index, []))
      }
      const goals = english ? projected.goals.map(presentSection) : projected.goals
      return { ...projected, goals, compositionPreparationPlacements: placements }
    }

    // A declared root (view format 1.4) keeps its node and focus id: it is never unwrapped into the canonical root.
    const declaredRoot = view.rootNodes.length === 1 && view.rootNodes[0]?.kind === 'structure' && 'learningUnit' in view.rootNodes[0]
    if (authoredRootGoal) {
      const rootProjectionNodes = view.rootNodes.length === 1
        && view.rootNodes[0]?.kind === 'structure' && !declaredRoot
        && normalizeComparableToken(view.rootNodes[0].label) === normalizeComparableToken(subjectTitle)
        ? view.rootNodes[0].children
        : view.rootNodes
      const anchoredRootEntry = applyAnchoredProjection({
        entry,
        view,
        strippedGoals,
        strippedGoalById,
        referencedGoalById: projectedGoalById,
        rootGoalIdByLandscapeId,
        anchorGoalId: authoredRootGoal.id,
        ...(rootProjectionNodes !== view.rootNodes && view.rootNodes[0]?.kind === 'structure'
          ? { anchorStructure: view.rootNodes[0] } : {}),
        nodes: rootProjectionNodes,
        referencedGoalIds,
        ensureRootTag: true,
        preserveExistingChildren: false,
      })
      if (anchoredRootEntry) {
        return withPreparationPlacements(anchoredRootEntry, rootProjectionNodes, authoredRootGoal.id)
      }
    }

    const stageAnchorGoal = strippedGoals.find((goal) => isStageAnchorGoal(goal, view.scope.stage))

    if (stageAnchorGoal && view.rootNodes.length === 1 && view.rootNodes[0]?.kind === 'structure' && !declaredRoot) {
      const rootStructure = view.rootNodes[0]
      const anchoredStageEntry = applyAnchoredProjection({
        entry,
        view,
        strippedGoals,
        strippedGoalById: projectedGoalById,
        referencedGoalById: projectedGoalById,
        rootGoalIdByLandscapeId,
        anchorGoalId: stageAnchorGoal.id,
        anchorStructure: rootStructure,
        nodes: rootStructure.children,
        referencedGoalIds,
      })
      if (anchoredStageEntry) {
        return withPreparationPlacements(anchoredStageEntry, rootStructure.children, stageAnchorGoal.id)
      }
    }

    const syntheticGoals = buildSyntheticGoals(entry, view, projectedGoalById, rootGoalIdByLandscapeId)

    return withPreparationPlacements({
      ...entry,
      goals: [...syntheticGoals, ...strippedGoals],
    }, view.rootNodes)
  })
}

/**
 * Expose the learner API's fixed target basis after authored presentation has
 * been applied. This adapter never derives prerequisites or source membership.
 */
export const applyPersonalCurriculumProjection = (
  entries: LandscapeEntry[],
  learnerSourceEntries: LandscapeEntry[],
  language = 'de',
): LandscapeEntry[] => {
  const sourceEntries = learnerSourceEntries.filter((entry) => entry.meta.personalCurriculumProjection)
  if (sourceEntries.length === 0) return entries

  const revision = 'atomic-prerequisite-learning-v1' as const
  const scope = sourceEntries[0].meta.personalCurriculumProjection!
  const targetIds = new Set<string>()
  const sourceGoalById = new Map<string, UiGoal>()
  const canonicalGoalById = new Map(learnerSourceEntries.flatMap((entry) => entry.goals.map((goal) => [goal.id, goal] as const)))
  const requiredByPaths = new Map<string, string[]>()
  sourceEntries.forEach((entry) => {
    const projection = entry.meta.personalCurriculumProjection!
    if (projection.revision !== revision || projection.rootLandscapeId !== scope.rootLandscapeId
      || projection.scopeRevision !== scope.scopeRevision) {
      throw new Error('Inconsistent Personal Curriculum projection metadata')
    }
    const ownedGoals = new Map(entry.goals.map((goal) => [goal.id, goal]))
    projection.targetGoalIds.forEach((goalId) => {
      const goal = ownedGoals.get(goalId)
      if (!goal || goal.type === 'cluster' || goal.contains.length > 0) {
        throw new Error(`Missing canonical atomic Personal Curriculum target: ${goalId}`)
      }
      targetIds.add(goalId)
      sourceGoalById.set(goalId, goal)
      const path = projection.requiredByPaths[goalId]
      if (path) requiredByPaths.set(goalId, [...path])
    })
  })

  const preparationId = `personal-curriculum:${scope.rootLandscapeId}:preparation`
  const result: LandscapeEntry[] = entries.map((entry) => ({
    ...entry,
    goals: entry.goals.filter((goal) => goal.id !== preparationId).map((goal) => ({
      ...goal,
      contains: goal.contains.filter((childId) => childId !== preparationId),
      tags: [...(goal.tags ?? [])],
    })),
  }))
  const goalById = new Map(result.flatMap((entry) => entry.goals.map((goal) => [goal.id, goal] as const)))

  // Composition lookup may omit a foreign owner entirely. Hydrate only its
  // declared targets, keeping stable IDs and untouched source fields.
  sourceEntries.forEach((sourceEntry) => {
    const missing = sourceEntry.meta.personalCurriculumProjection!.targetGoalIds
      .filter((goalId) => !goalById.has(goalId))
      .map((goalId) => ({ ...sourceGoalById.get(goalId)!, contains: [] }))
    if (missing.length === 0) return
    let entry = result.find((candidate) => candidate.meta.landscapeId === sourceEntry.meta.landscapeId)
    if (!entry) {
      entry = { ...sourceEntry, goals: [] }
      result.push(entry)
    }
    entry.goals.push(...missing)
    missing.forEach((goal) => goalById.set(goal.id, goal))
  })

  // A direct canonical cluster entry still represents its canonical atomic
  // basis. Restore only target-bearing canonical contains paths, so its focus
  // alias retains those atoms without acquiring outside prerequisites.
  const restoreCanonicalTargets = (goalId: string, visiting = new Set<string>()): boolean => {
    if (targetIds.has(goalId)) return true
    if (visiting.has(goalId)) return false
    const canonical = canonicalGoalById.get(goalId)
    const presented = goalById.get(goalId)
    if (!canonical || !presented) return false
    const path = new Set(visiting).add(goalId)
    const children = canonical.contains.filter((childId) => restoreCanonicalTargets(childId, path))
    if (children.length === 0) return false
    presented.contains = [...new Set([...presented.contains, ...children])]
    presented.type = 'cluster'
    return true
  }
  goalById.forEach((goal) => {
    if (goal.extendedData?.compositionEntryKind === 'goalEntry'
      && (canonicalGoalById.get(goal.id)?.contains.length ?? 0) > 0) {
      restoreCanonicalTargets(goal.id)
    }
  })

  const displayedRootsNow = () => {
    const roots = result.flatMap(entry => entry.goals.filter(goal => goal.tags?.includes(ROOT_TAG)))
    const localRoots = result.find(entry => entry.meta.landscapeId === scope.rootLandscapeId)?.goals
      .filter(goal => goal.tags?.includes(ROOT_TAG)) ?? []
    const presentsGoals = (goal: UiGoal) => goal.contains.length > 0
    return [localRoots.filter(presentsGoals), roots.filter(presentsGoals), localRoots, roots]
      .find(candidates => candidates.length > 0) ?? []
  }
  const reachable = new Set<string>()
  const markReachable = (id: string) => {
    if (reachable.has(id)) return
    reachable.add(id)
    goalById.get(id)?.contains.forEach(markReachable)
  }
  displayedRootsNow().forEach(root => markReachable(root.id))
  const placements = result.flatMap(entry => (entry.compositionPreparationPlacements ?? []).map(placement => ({ entry, placement })))
    .sort((left, right) => {
      // Wrapper depth is incomparable across subjects. A declared acquisition
      // place in the goal's own subject takes precedence over a foreign-subject
      // fallback; curricular timing still needs validation in the combined map.
      const owned = ({ entry, placement }: typeof left) =>
        sourceGoalById.get(placement.goalId)?.landscapeId === entry.meta.landscapeId
      return Number(owned(right)) - Number(owned(left))
        || right.placement.ancestors.length - left.placement.ancestors.length
    })
  const attachTemplate = (parent: UiGoal, child: UiGoal) => {
    if (parent.contains.includes(child.id)) return
    const order = child.extendedData?.compositionSourceOrder
    const sourceView = child.extendedData?.compositionViewId
    const following = typeof order === 'number' && typeof sourceView === 'string'
      ? parent.contains.findIndex(id => {
        const sibling = goalById.get(id)?.extendedData
        return sibling?.compositionViewId === sourceView && typeof sibling.compositionSourceOrder === 'number' && sibling.compositionSourceOrder > order
      }) : -1
    // Restoring an initially empty branch preserves its authored list position.
    // It neither adds an after edge nor reorders unrelated subject children.
    if (following < 0) parent.contains.push(child.id)
    else parent.contains.splice(following, 0, child.id)
  }
  for (const { entry, placement } of placements) {
    // The authoritative closed basis is the only acquisition authority. Never
    // move a target already placed by its reviewed target view into a support
    // location, and never make an unselected support atom visible.
    if (!targetIds.has(placement.goalId) || reachable.has(placement.goalId) || !placement.ancestors.length) continue
    let parent = placement.anchorGoalId ? goalById.get(placement.anchorGoalId) : undefined
    if (placement.anchorGoalId && !parent) continue
    for (const template of placement.ancestors) {
      let goal = goalById.get(template.id)
      if (!goal) {
        goal = { ...template, contains: [], tags: [...(template.tags ?? [])], extendedData: { ...template.extendedData } }
        entry.goals.push(goal)
        goalById.set(goal.id, goal)
      }
      if (parent) attachTemplate(parent, goal)
      parent = goal
    }
    if (parent && !parent.contains.includes(placement.goalId)) parent.contains.push(placement.goalId)
    const atom = goalById.get(placement.goalId)!
    let displayOrder = placement.treeOrder
    if (parent?.extendedData?.compositionSinglePreparationGoalId === atom.id) {
      atom.preparationSource = { id: parent.id, title: parent.title }
      if (typeof parent.extendedData.treeOrder === 'number') displayOrder = parent.extendedData.treeOrder
    }
    atom.extendedData = { ...atom.extendedData, treeOrder: displayOrder }
    displayedRootsNow().forEach(root => markReachable(root.id))
    // Existing roots may already have been visited before their new children.
    placement.ancestors.forEach(goal => markReachable(goal.id))
    markReachable(placement.goalId)
  }

  // A collapsed canonical cluster remains structural. It cannot substitute
  // for its atoms or add a false leaf to progress totals.
  const keepCache = new Map<string, boolean>()
  const keep = (goalId: string, path = new Set<string>()): boolean => {
    if (targetIds.has(goalId)) return true
    if (path.has(goalId)) return false
    const cached = keepCache.get(goalId)
    if (cached !== undefined) return cached
    const goal = goalById.get(goalId)
    const nextPath = new Set(path).add(goalId)
    const retained = !!goal?.contains.some((childId) => keep(childId, nextPath))
    keepCache.set(goalId, retained)
    return retained
  }
  goalById.forEach((goal) => {
    goal.contains = goal.contains.filter((childId) => keep(childId))
    if (targetIds.has(goal.id)) {
      goal.personalCurriculumProjection = {
        revision,
        role: 'target',
        ...(requiredByPaths.has(goal.id) ? { requiredByPath: requiredByPaths.get(goal.id) } : {}),
      }
    } else if (keep(goal.id)) {
      goal.personalCurriculumProjection = { revision, role: 'structure' }
    }
  })

  const fullPlanEntry = result.find((entry) => entry.meta.landscapeId === scope.rootLandscapeId)
  // The authored overview of a multi-subject plan leaves its own root without
  // children: the cockpit then displays the subject roots of the other entries.
  // Placement must follow those roots, or every authored target counts as
  // unplaced and collapses into one flat preparation branch.
  const displayedRoots = displayedRootsNow()
  const fullPlanRoot = displayedRoots[0]
  // A course can teach whole blocks of another subject. With both subjects chosen, each shows them in its own
  // tree, so a goal has one place per subject root, not one in the whole plan.
  const placed = new Set<string>()
  const placeSubject = (root: UiGoal) => {
    const inSubject = new Set<string>()
    const visit = (goal: UiGoal) => {
      inSubject.add(goal.id)
      placed.add(goal.id)
      goal.contains = goal.contains.filter((childId) => {
        const child = goalById.get(childId)
        if (!child || inSubject.has(childId)) return false
        if (!child.tags?.includes(ROOT_TAG)) visit(child)
        else if (placed.has(childId)) return false
        else placeSubject(child)
        return true
      })
    }
    visit(root)
  }
  displayedRoots.forEach((root) => { if (!placed.has(root.id)) placeSubject(root) })
  const unplacedTargetIds = [...targetIds].filter((goalId) => !placed.has(goalId)).sort()
  if (unplacedTargetIds.length === 0) return result

  const unplacedIds = new Set(unplacedTargetIds)
  goalById.forEach((goal) => {
    goal.contains = goal.contains.filter((childId) => !unplacedIds.has(childId))
  })

  const preparationTitle = language === 'en' ? 'Required foundations' : 'Notwendige Grundlagen'
  // The preparation branch lives beside the root that displays it.
  const fullPlanRootEntry = fullPlanRoot ? result.find((entry) => entry.goals.includes(fullPlanRoot)) : undefined
  const preparation: UiGoal = {
    id: preparationId,
    landscapeId: fullPlanRootEntry?.meta.landscapeId ?? fullPlanEntry?.meta.landscapeId
      ?? fullPlanRoot?.landscapeId ?? scope.rootLandscapeId,
    title: preparationTitle,
    description: preparationTitle,
    phase: 'GLOBAL', themenfeld: '', area: '', level: 0, core: true, weight: 1,
    tags: [SYNTHETIC_PROGRAM_UNIT_TAG, ...(fullPlanRoot ? [] : [ROOT_TAG])],
    leitideen: [], kompetenzen: [], sourceRef: '', requires: [],
    contains: unplacedTargetIds, examples: [],
    type: 'cluster', nodeKind: 'tutor',
    personalCurriculumProjection: { revision, role: 'structure', presentationOnly: true },
  }
  if (fullPlanRoot) fullPlanRoot.contains.push(preparation.id)
  const owner = fullPlanRootEntry ?? fullPlanEntry ?? result[0]
  owner.goals.push(preparation)
  return result
}
