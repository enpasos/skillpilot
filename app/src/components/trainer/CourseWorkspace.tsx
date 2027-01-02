import { useCallback, useEffect, useMemo, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { useCompetenceGraph } from '../../hooks/useCompetenceGraph'
import { useGoalIndex } from '../../hooks/useGoalIndex'
import { useLandscapes, type LandscapeEntry } from '../../hooks/useLandscapes'
import type { ToastKind } from '../../hooks/useToast'
import type { UiGoal } from '../../goalTypes'
import type { MasteryMap } from '../../learnerTypes'
import type { ClassSession } from '../../trainerTypes'
import { normalizeCompositionView, type CompositionView } from '../../utils/authoring/compositionViewAuthoring'
import {
  applyCompositionViewProjection,
  applyMatchedCompositionRouteGoalProjection,
  deriveRuntimeCompositionScope,
  findSplitTopicSection,
} from '../../utils/compositionViewRuntime'
import { isRepositoryGymnasiumFramework } from '../../utils/curriculumDisplay'
import { normalizeDurationModel } from '../../utils/durationModel'
import { isExistingLearnerClassSession } from '../../utils/existingLearnerClass'
import type { LabelLanguage } from '../../utils/filterLabels'
import { isMastered } from '../../goalUiUtils'
import { goalCounter } from '../../utils/goalCount'
import { goalMatchesFilters, isWildcardFilter } from '../../utils/goalFilters'
import { applyGoalPlacementProjection } from '../../utils/goalPlacementProjection'
import { inParallel } from '../../utils/inParallel'
import { landscapeEntriesBelongToRoot } from '../../utils/landscapeClosure'
import { normalizeLearnerProjectedEntries } from '../../utils/learnerTreeProjection'
import { goalMatchesGlobalStageScope } from '../../utils/personalCurriculumStageScope'
import {
  findRuntimeRootLandscapeId,
  resolveLearnerRuntimeOfferingId,
  resolveRuntimeApiHref,
  type RuntimeCurriculumCatalogState,
} from '../../utils/runtimeCurriculumCatalog'
import { getTeacherCoursePlanStorageId } from '../../utils/teacherCoursePlanContext'
import { subjectName } from '../../utils/subjectName'
import { wishOfCourse } from '../../utils/trainerCourse'
import { goalsOfCourse, placeCourseTasks } from '../../utils/trainerTree'
import { goalBookPath } from '../../utils/goalBookPath'
import { formatPlanDates, inPlanOrder, planBlockDates, planBlockGoalIds } from '../../utils/coursePlanRows'
import { planBlocksInCourse, resolveCoursePlanTopicSelection } from '../../utils/coursePlanTopicSelection'
import { berlinDateKey } from '../../utils/learnerLearningPlanReadModel'
import { loadTeacherCoursePlan } from '../../utils/localTeacherCoursePlan'
import type { TrainerCopy } from '../../utils/trainerCopy'
import { buildDirectChildrenMap } from '../../utils/treeProjectionRuntime'
import { CoursePlanPilotView, type CoursePlanSection } from '../CoursePlanPilotView'
import { InlineMathText } from '../InlineMathText'
import { TrainerLearningPlanActivation } from '../TrainerLearningPlanActivation'
import { TrainerLearningPlanPreview } from '../TrainerLearningPlanPreview'
import { CourseGoals } from './CourseGoals'
import { SubjectChoice } from './SubjectChoice'
import { EVERYONE } from './everyone'
import type { TrainerQuestion } from './trainerQuestion'
import { progressKey, useLearnerProgress } from './useLearnerProgress'

const apiBase = (import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/, '')
const toApi = (path: string) => (apiBase ? `${apiBase}${path}` : path)

const readMasteryValue = (
  mastery: MasteryMap,
  canonicalGoalId: string,
  legacyShortKey?: string,
): number => {
  const canonicalValue = mastery[canonicalGoalId]
  if (canonicalValue !== undefined) return canonicalValue
  return legacyShortKey ? mastery[legacyShortKey] ?? 0 : 0
}
const collectGoalIdsBelowEntryRoots = (
  entry: LandscapeEntry | null,
  goalIndex: ReadonlyMap<string, UiGoal>,
) => {
  const goalIds = new Set<string>()
  const pendingGoalIds = (entry?.goals ?? [])
    .filter((goal) => (goal.tags ?? []).includes('root'))
    .map((goal) => goal.id)
  while (pendingGoalIds.length > 0) {
    const goalId = pendingGoalIds.pop()
    if (!goalId || goalIds.has(goalId)) continue
    const goal = goalIndex.get(goalId)
    if (!goal) continue
    goalIds.add(goalId)
    ;(goal.contains ?? []).forEach((childId) => {
      if (!goalIds.has(childId)) pendingGoalIds.push(childId)
    })
  }
  return goalIds
}

interface TrainerCompositionRequest {
  key: string
  landscapeId: string
  url: string | null
}

type TrainerCompositionResolution =
  | { key: string; status: 'ready'; view: CompositionView }
  | { key: string; status: 'no-match' | 'error' }

export interface CourseWorkspaceProps {
  course: ClassSession
  view: 'plan' | 'goals'
  copy: TrainerCopy
  language: LabelLanguage
  landscapeEntries: LandscapeEntry[]
  loadingLandscapes: boolean
  landscapeError: Error | null
  runtimeCatalogState: RuntimeCurriculumCatalogState
  routeGoalId: string
  currentLearnerId: string
  /** The subjects of somebody with an own ID. */
  subjects: readonly { id: string; name: string }[]
  goalShortKeyMap: Map<string, string>
  onSelectLearner: (id: string) => void
  /** Shows a goal of this course. `replace` is for the page itself when the address names none. It does nothing when the teacher has gone on. */
  onShowGoal: (goalId: string, replace?: boolean) => void
  /** The goal at which the course is opened the next time. */
  onRememberGoal: (goalId: string) => void
  /** Another subject of somebody with an own SkillPilot ID. */
  onSubject: (landscapeId: string) => void
  onAsk: (question: TrainerQuestion) => void
  onDraftStateChange: (hasUnsavedDraft: boolean) => void
  /** Shows the page of the plan. */
  onShowPlan: () => void
  onNotify?: (kind: ToastKind, message: string) => void
}

type CourseContent = Pick<ClassSession, 'landscapeId' | 'rootLandscapeId' | 'activeFilter' | 'personalConfig'>
/**
 * What decides about the goals of a course. The course itself is a new object after every click on a goal, because it
 * remembers the goal. Its tree and its plan are not built again for that.
 */
const useCourseContent = ({ landscapeId, rootLandscapeId, activeFilter, personalConfig }: ClassSession) => {
  const key = JSON.stringify({ landscapeId, rootLandscapeId, activeFilter, personalConfig } satisfies CourseContent)
  return useMemo(() => JSON.parse(key) as CourseContent, [key])
}

/** What a course needs its curriculum for: the plan and the learning goals. It is loaded only when one of them is opened. */
export function CourseWorkspace({
  course: activeClass,
  view,
  copy,
  language,
  landscapeEntries,
  loadingLandscapes,
  landscapeError,
  runtimeCatalogState,
  routeGoalId,
  currentLearnerId,
  subjects,
  goalShortKeyMap,
  onSelectLearner,
  onShowGoal,
  onRememberGoal,
  onSubject,
  onAsk,
  onDraftStateChange,
  onShowPlan,
  onNotify,
}: CourseWorkspaceProps) {
  const [masteryByStudent, setMasteryByStudent] = useState<Map<string, MasteryMap>>(new Map())
  const [plannedGoalsByStudent, setPlannedGoalsByStudent] = useState<Map<string, Set<string>>>(new Map())
  const [missingStudents, setMissingStudents] = useState<readonly string[]>([])
  const [compositionResolution, setCompositionResolution] = useState<TrainerCompositionResolution | null>(null)
  const [compositionRetryToken, setCompositionRetryToken] = useState(0)
  const [coursePlanActivationRefreshToken, setCoursePlanActivationRefreshToken] = useState(0)
  const [coursePlanHasUnsavedDraft, setCoursePlanHasUnsavedDraft] = useState(false)
  const [coursePlanSection, setCoursePlanSection] = useState<CoursePlanSection>('plan')
  const [isSavingFocus, setIsSavingFocus] = useState(false)
  const [goalToPlan, setGoalToPlan] = useState<string>()

  const courseContent = useCourseContent(activeClass)
  const activeClassIsExistingLearner = isExistingLearnerClassSession(activeClass)
  const {
    landscapeEntries: activeExistingLearnerRootLandscapes,
    loadingLandscapes: loadingActiveExistingLearnerRootLandscapes,
  } = useLandscapes(
    activeClassIsExistingLearner ? activeClass.rootLandscapeId : undefined,
    language,
    {
      enabled: activeClassIsExistingLearner && !!activeClass.rootLandscapeId,
    },
  )
  const activeExistingLearnerLandscapeEntries = useMemo(() => {
    const activeRootLandscapeId = activeClass.rootLandscapeId
    if (!activeRootLandscapeId) return []
    return landscapeEntriesBelongToRoot(activeExistingLearnerRootLandscapes, activeRootLandscapeId) ? activeExistingLearnerRootLandscapes : []
  }, [activeClass.rootLandscapeId, activeExistingLearnerRootLandscapes])
  const activeCoursePlanStorageId = getTeacherCoursePlanStorageId(activeClass)
  const activeCoursePlanLearnerId = activeClassIsExistingLearner
    ? activeClass.students[0]?.id ?? ''
    : ''
  const activeClassRootFilterId = useMemo(() => {
    if (!courseContent.rootLandscapeId) return undefined
    return courseContent.personalConfig?.[courseContent.rootLandscapeId]?.filterId
  }, [courseContent])
  const activeClassRootDurationModel = useMemo(() => {
    if (!courseContent.rootLandscapeId) return undefined
    return normalizeDurationModel(courseContent.personalConfig?.[courseContent.rootLandscapeId]?.durationModel) ?? undefined
  }, [courseContent])
  const activeClassLandscapeFilterId = useMemo(() => {
    return courseContent.personalConfig?.[courseContent.landscapeId]?.filterId
  }, [courseContent])
  const activeClassLandscapeDurationModel = useMemo(() => {
    return normalizeDurationModel(courseContent.personalConfig?.[courseContent.landscapeId]?.durationModel)
  }, [courseContent])
  const activeClassSourceLandscapeEntry = useMemo(
    () => (activeClassIsExistingLearner
      ? activeExistingLearnerLandscapeEntries
      : landscapeEntries
    ).find((entry) => entry.meta.landscapeId === courseContent.landscapeId) ?? null,
    [
      courseContent.landscapeId,
      activeClassIsExistingLearner,
      activeExistingLearnerLandscapeEntries,
      landscapeEntries,
    ],
  )
  const activeClassPersonalCurriculum = useMemo(
    () => JSON.stringify({ personalCurriculum: courseContent.personalConfig ?? {} }),
    [courseContent],
  )
  const trainerContextFilter = useMemo(() => {
    if (activeClassRootFilterId && !isWildcardFilter(activeClassRootFilterId)) {
      return activeClassRootFilterId
    }
    if (activeClassLandscapeFilterId && !isWildcardFilter(activeClassLandscapeFilterId)) {
      return activeClassLandscapeFilterId
    }
    if (courseContent.activeFilter && !isWildcardFilter(courseContent.activeFilter)) {
      return courseContent.activeFilter
    }
    return 'all'
  }, [courseContent, activeClassLandscapeFilterId, activeClassRootFilterId])
  const activeClassFilterIds = useMemo(() => {
    const next = new Set<string>()
    if (activeClassRootFilterId && !isWildcardFilter(activeClassRootFilterId)) {
      next.add(activeClassRootFilterId)
    }
    if (activeClassLandscapeFilterId && !isWildcardFilter(activeClassLandscapeFilterId)) {
      next.add(activeClassLandscapeFilterId)
    }
    const durationModel = activeClassLandscapeDurationModel ?? activeClassRootDurationModel
    if (durationModel) {
      next.add(durationModel)
    }
    if (next.size === 0 && courseContent.activeFilter && !isWildcardFilter(courseContent.activeFilter)) {
      next.add(courseContent.activeFilter)
    }
    return Array.from(next)
  }, [courseContent, activeClassLandscapeDurationModel, activeClassLandscapeFilterId, activeClassRootDurationModel, activeClassRootFilterId])
  const trainerCompositionRequest = useMemo<TrainerCompositionRequest | null>(() => {
    const existingLearnerFailClosedRequest = (reason: string): TrainerCompositionRequest => ({
      key: `existing-learner-unavailable:${reason}:${courseContent.landscapeId}`,
      landscapeId: courseContent.landscapeId,
      url: null,
    })
    if (runtimeCatalogState.mode === 'loading' || runtimeCatalogState.mode === 'unavailable') {
      return activeClassIsExistingLearner
        ? existingLearnerFailClosedRequest(`catalog-${runtimeCatalogState.mode}`)
        : null
    }

    const packageRootLandscapeId = runtimeCatalogState.mode === 'package'
      ? findRuntimeRootLandscapeId(runtimeCatalogState.catalog, courseContent.landscapeId)
      : undefined
    const rootLandscapeId = packageRootLandscapeId ?? courseContent.rootLandscapeId
    const compositionScopeEnabled = runtimeCatalogState.mode === 'package'
      || isRepositoryGymnasiumFramework(activeClassSourceLandscapeEntry?.meta.frameworkId)
    const scope = deriveRuntimeCompositionScope({
      landscapeId: courseContent.landscapeId,
      rootLandscapeId,
      scopeEnabled: compositionScopeEnabled,
      catalogJurisdictions: runtimeCatalogState.mode === 'package'
        ? runtimeCatalogState.catalog.offerings
            .filter((offering) => offering.landscapeId === courseContent.landscapeId)
            .map((offering) => offering.scope.jurisdiction)
            .filter((jurisdiction): jurisdiction is string => typeof jurisdiction === 'string')
        : undefined,
      activeFilter: courseContent.activeFilter,
      learnerPersonalCurriculum: activeClassPersonalCurriculum,
    })

    if (!scope && activeClassIsExistingLearner && compositionScopeEnabled) {
      return existingLearnerFailClosedRequest('scope')
    }

    if (runtimeCatalogState.mode === 'repository') {
      if (!scope) return null
      const params = new URLSearchParams({
        landscapeId: scope.landscapeId,
        schoolForm: scope.schoolForm ?? '',
        jurisdiction: scope.jurisdiction ?? '',
        stage: scope.stage ?? '',
        courseProfile: scope.courseProfile ?? '',
        durationModel: scope.durationModel ?? '',
      })
      const url = `/api/ui/composition-views/match?${params.toString()}`
      return {
        key: `repository:${url}`,
        landscapeId: courseContent.landscapeId,
        url,
      }
    }

    const catalogLandscape = runtimeCatalogState.catalog.landscapes.find(
      (candidate) => candidate.landscapeId === courseContent.landscapeId,
    )
    if (!catalogLandscape) {
      return activeClassIsExistingLearner ? existingLearnerFailClosedRequest('catalog-landscape') : null
    }
    const hasOfferings = runtimeCatalogState.catalog.offerings.some(
      (candidate) => candidate.landscapeId === courseContent.landscapeId,
    )
    if (!hasOfferings && !catalogLandscape.defaultOfferingId) {
      return activeClassIsExistingLearner ? existingLearnerFailClosedRequest('catalog-offering') : null
    }

    const requestedScope = scope
      ? Object.entries(scope).reduce<Record<string, string>>((result, [key, value]) => {
          if (key !== 'landscapeId' && typeof value === 'string' && value.length > 0) {
            result[key] = value
          }
          return result
        }, {})
      : null
    const offeringId = resolveLearnerRuntimeOfferingId(
      runtimeCatalogState.catalog,
      courseContent.landscapeId,
      requestedScope,
    )
    const scopeKey = new URLSearchParams(requestedScope ?? {}).toString()
    if (!offeringId) {
      return {
        key: `package:no-offering:${courseContent.landscapeId}:${scopeKey}`,
        landscapeId: courseContent.landscapeId,
        url: null,
      }
    }
    const href = `/api/ui/composition-views/offerings/${encodeURIComponent(offeringId)}`
    const url = resolveRuntimeApiHref(runtimeCatalogState.apiBase, href)
    return {
      key: `package:${url}`,
      landscapeId: courseContent.landscapeId,
      url,
    }
  }, [
    courseContent,
    activeClassIsExistingLearner,
    activeClassPersonalCurriculum,
    activeClassSourceLandscapeEntry?.meta.frameworkId,
    runtimeCatalogState,
  ])
  const trainerCompositionRequestKey = trainerCompositionRequest?.key ?? null
  const trainerCompositionRequestLandscapeId = trainerCompositionRequest?.landscapeId ?? null
  const trainerCompositionRequestUrl = trainerCompositionRequest?.url ?? null

  useEffect(() => {
    if (!trainerCompositionRequestKey || !trainerCompositionRequestLandscapeId || !trainerCompositionRequestUrl) return
    const requestKey = trainerCompositionRequestKey
    const requestLandscapeId = trainerCompositionRequestLandscapeId
    const controller = new AbortController()
    const signal = controller.signal
    void fetch(trainerCompositionRequestUrl, { signal })
      .then(async (response) => {
        if (response.status === 204) {
          return null
        }
        if (!response.ok) {
          throw new Error(`Failed to load composition view for ${requestLandscapeId} (${response.status})`)
        }
        const view = normalizeCompositionView(await response.json())
        if (view.landscapeId !== requestLandscapeId) {
          throw new Error(`Composition view landscape mismatch for ${requestLandscapeId}`)
        }
        return view
      })
      .then((view) => {
        if (signal.aborted) return
        setCompositionResolution(view
          ? { key: requestKey, status: 'ready', view }
          : { key: requestKey, status: 'no-match' })
      })
      .catch((error) => {
        if (signal.aborted) return
        console.warn('[CourseWorkspace] Failed to load matching class composition view', error)
        setCompositionResolution({ key: requestKey, status: 'error' })
      })

    return () => controller.abort()
  }, [
    compositionRetryToken,
    trainerCompositionRequestKey,
    trainerCompositionRequestLandscapeId,
    trainerCompositionRequestUrl,
  ])

  // An answer counts only for its own request. Until then the view is pending, and a request without an address finds none.
  const currentCompositionResolution = trainerCompositionRequest && compositionResolution?.key === trainerCompositionRequest.key
    ? compositionResolution
    : null
  // Until the learner's curriculum has arrived, the scope of an existing-learner class cannot be
  // decided and no composition request exists yet. Showing the plan editor in that gap would mount
  // it without goals and replace it a moment later, discarding a form the teacher has just opened.
  const isExistingLearnerCurriculumPending = activeClassIsExistingLearner
    && loadingActiveExistingLearnerRootLandscapes
    && !activeClassSourceLandscapeEntry
  const isTrainerCompositionPending = isExistingLearnerCurriculumPending
    || (!!trainerCompositionRequest?.url && !currentCompositionResolution)
  const isTrainerCompositionUnavailable = !!trainerCompositionRequest
    && (!trainerCompositionRequest.url || (!!currentCompositionResolution && currentCompositionResolution.status !== 'ready'))
  const matchedTrainerCompositionView = currentCompositionResolution?.status === 'ready'
    ? currentCompositionResolution.view
    : null
  const placementProjectedTrainerLandscapeEntries = useMemo(
    () => applyGoalPlacementProjection(landscapeEntries, activeClassFilterIds),
    [activeClassFilterIds, landscapeEntries],
  )
  const levelTwoProjectedTrainerLandscapeEntries = useMemo(() => {
    if (!trainerCompositionRequest) {
      return placementProjectedTrainerLandscapeEntries
    }
    if (!matchedTrainerCompositionView) {
      return [] as LandscapeEntry[]
    }

    const placementByLandscapeId = new Map(
      placementProjectedTrainerLandscapeEntries.map((entry) => [entry.meta.landscapeId, entry] as const),
    )
    const compositionSourceEntries = landscapeEntries.map((entry) => (
      entry.meta.landscapeId === trainerCompositionRequest.landscapeId
        ? entry
        : placementByLandscapeId.get(entry.meta.landscapeId) ?? entry
    ))
    const compositionProjectedEntries = applyCompositionViewProjection(
      compositionSourceEntries,
      matchedTrainerCompositionView,
      language,
    )
    return goalsOfCourse(compositionProjectedEntries, landscapeEntries, trainerCompositionRequest.landscapeId, activeClassFilterIds)
  }, [
    activeClassFilterIds,
    landscapeEntries,
    language,
    matchedTrainerCompositionView,
    placementProjectedTrainerLandscapeEntries,
    trainerCompositionRequest,
  ])
  // The address adds a goal only where the course does not hold it. Otherwise the tree stays the same object.
  const routedTrainerLandscapeEntries = useMemo(() => {
    const routed = applyMatchedCompositionRouteGoalProjection(levelTwoProjectedTrainerLandscapeEntries, routeGoalId)
    return routed.every((entry, index) => entry === levelTwoProjectedTrainerLandscapeEntries[index])
      ? levelTwoProjectedTrainerLandscapeEntries : routed
  }, [levelTwoProjectedTrainerLandscapeEntries, routeGoalId])
  const courseTree = useMemo(() => placeCourseTasks(
    trainerCompositionRequest
      ? routedTrainerLandscapeEntries.map((entry) => normalizeLearnerProjectedEntries([entry])[0] ?? entry)
      : levelTwoProjectedTrainerLandscapeEntries,
    landscapeEntries,
  ), [landscapeEntries, levelTwoProjectedTrainerLandscapeEntries, routedTrainerLandscapeEntries, trainerCompositionRequest])
  const projectedTrainerLandscapeEntries = courseTree.entries
  // The authored Level-2 composition is authoritative for planning. Its canonical
  // nodes may carry legacy phase metadata that presentation normalization hides.
  const planTree = useMemo(
    () => placeCourseTasks(levelTwoProjectedTrainerLandscapeEntries, landscapeEntries),
    [landscapeEntries, levelTwoProjectedTrainerLandscapeEntries],
  )
  const coursePlanProjectedTrainerLandscapeEntries = planTree.entries
  const activeLandscapeEntry = useMemo(
    () => projectedTrainerLandscapeEntries.find((entry) => entry.meta.landscapeId === courseContent.landscapeId) ?? null,
    [courseContent, projectedTrainerLandscapeEntries],
  )
  const classAllGoals = useMemo(
    () => projectedTrainerLandscapeEntries.flatMap((entry) => entry.goals),
    [projectedTrainerLandscapeEntries],
  )
  const { goalIndexAll: classGoalIndexAll } = useGoalIndex(classAllGoals)
  const trainerVisibleChildrenByParent = useMemo(
    () => matchedTrainerCompositionView ? buildDirectChildrenMap(classGoalIndexAll) : undefined,
    [classGoalIndexAll, matchedTrainerCompositionView],
  )
  const trainerCompositionTargetGoalIds = useMemo(() => {
    if (!matchedTrainerCompositionView || !activeLandscapeEntry) return null
    return collectGoalIdsBelowEntryRoots(activeLandscapeEntry, classGoalIndexAll)
  }, [activeLandscapeEntry, classGoalIndexAll, matchedTrainerCompositionView])
  // What stands in the tree belongs to the course, also the blocks that it shares with another subject.
  const goalMatchesActiveClassConfig = useCallback((goal: UiGoal | null | undefined) => {
    if (!goal) return false
    if (trainerCompositionTargetGoalIds) {
      return trainerCompositionTargetGoalIds.has(goal.id)
    }
    if (goal.landscapeId !== courseContent.landscapeId || !goalMatchesGlobalStageScope(
      goal,
      courseContent.personalConfig ?? {},
      { rootLandscapeId: courseContent.rootLandscapeId },
    )) {
      return false
    }
    return goalMatchesFilters(goal, activeClassFilterIds)
  }, [courseContent, activeClassFilterIds, trainerCompositionTargetGoalIds])
  const coursePlanActiveLandscapeEntry = useMemo(
    () => coursePlanProjectedTrainerLandscapeEntries.find(
      (entry) => entry.meta.landscapeId === courseContent.landscapeId,
    ) ?? null,
    [courseContent, coursePlanProjectedTrainerLandscapeEntries],
  )
  const coursePlanAllGoals = useMemo(
    () => coursePlanProjectedTrainerLandscapeEntries.flatMap((entry) => entry.goals),
    [coursePlanProjectedTrainerLandscapeEntries],
  )
  const { goalIndexAll: coursePlanGoalIndexAll } = useGoalIndex(coursePlanAllGoals)
  // Reference metadata may name canonical clusters flattened by the Level-2
  // view. Keep that lookup separate from the authoritative target projection.
  const coursePlanReferenceGoals = useMemo(() => new Map(
    landscapeEntries.flatMap((entry) => entry.goals).map((goal) => [goal.id, goal]),
  ), [landscapeEntries])
  const coursePlanVisibleChildrenByParent = useMemo(
    () => matchedTrainerCompositionView ? buildDirectChildrenMap(coursePlanGoalIndexAll) : undefined,
    [coursePlanGoalIndexAll, matchedTrainerCompositionView],
  )
  const coursePlanCompositionTargetGoalIds = useMemo(() => {
    if (!matchedTrainerCompositionView || !coursePlanActiveLandscapeEntry) return null
    return collectGoalIdsBelowEntryRoots(coursePlanActiveLandscapeEntry, coursePlanGoalIndexAll)
  }, [coursePlanActiveLandscapeEntry, coursePlanGoalIndexAll, matchedTrainerCompositionView])
  const coursePlanGoalMatchesActiveClassConfig = useCallback((goal: UiGoal | null | undefined) => {
    if (!goal) return false
    if (coursePlanCompositionTargetGoalIds) {
      return coursePlanCompositionTargetGoalIds.has(goal.id)
    }
    if (!goalMatchesGlobalStageScope(
      goal,
      courseContent.personalConfig ?? {},
      { rootLandscapeId: courseContent.rootLandscapeId },
    )) {
      return false
    }
    return goalMatchesFilters(goal, activeClassFilterIds)
  }, [courseContent, activeClassFilterIds, coursePlanCompositionTargetGoalIds])
  const coursePlanGoalIndex = useMemo(() => {
    const result = new Map<string, UiGoal>()
    coursePlanGoalIndexAll.forEach((goal, goalId) => {
      if (coursePlanGoalMatchesActiveClassConfig(goal)) result.set(goalId, goal)
    })
    planTree.formerSections.forEach((section) => result.set(section.id, section))
    return result
  }, [coursePlanGoalIndexAll, coursePlanGoalMatchesActiveClassConfig, planTree])
  const coursePlanChildrenByParent = useMemo(() => {
    const result = new Map<string, string[]>()
    coursePlanGoalIndex.forEach((goal) => {
      const childIds = coursePlanVisibleChildrenByParent?.get(goal.id) ?? goal.contains ?? []
      result.set(goal.id, childIds.filter((childId) => coursePlanGoalIndex.has(childId)))
    })
    return result
  }, [coursePlanGoalIndex, coursePlanVisibleChildrenByParent])
  const classRootGoals = useMemo(() => {
    const entryRoots = (activeLandscapeEntry?.goals ?? []).filter((goal) => (goal.tags ?? []).includes('root'))
    if (entryRoots.length > 0) {
      return entryRoots
    }

    const directLandscapeRoots = Array.from(classGoalIndexAll.values()).filter(
      (goal) =>
        goal.landscapeId === courseContent.landscapeId &&
        (goal.tags ?? []).includes('root'),
    )

    if (directLandscapeRoots.length > 0) {
      return directLandscapeRoots
    }

    return (activeLandscapeEntry?.goals ?? []).filter((goal) => goal.landscapeId === courseContent.landscapeId && goal.contains.length > 0)
  }, [courseContent, activeLandscapeEntry, classGoalIndexAll])
  // A section that the tree does not show stands for the nearest one above it, and without one for the whole course.
  const shownIdOf = useCallback((goalId: string) => {
    const above = courseTree.shownSectionAbove.get(goalId)
    return above === undefined ? goalId : above ?? classRootGoals[0]?.id ?? goalId
  }, [classRootGoals, courseTree])
  const focusByStudent = useMemo(() => new Map([...plannedGoalsByStudent]
    .map(([id, goalIds]) => [id, new Set([...goalIds].map(shownIdOf))] as const)), [plannedGoalsByStudent, shownIdOf])
  const aggregatedPlannedGoals = useMemo(() => {
    if (currentLearnerId !== EVERYONE || focusByStudent.size === 0) return undefined
    const result = new Map<string, number>()
    focusByStudent.forEach((plannedSet) => {
      plannedSet.forEach((goalId) => {
        result.set(goalId, (result.get(goalId) ?? 0) + 1)
      })
    })
    return result
  }, [currentLearnerId, focusByStudent])
  const landscapeGoals = useMemo(
    () => Array.from(classGoalIndexAll.values()).filter((g) => g.landscapeId === courseContent.landscapeId || trainerCompositionTargetGoalIds?.has(g.id)),
    [courseContent, classGoalIndexAll, trainerCompositionTargetGoalIds],
  )
  const rememberedGoalId = activeClass.currentGoalId
  const currentGoal = useMemo(() => (
    [routeGoalId, rememberedGoalId].map((id) => id ? classGoalIndexAll.get(id) : undefined).find(goalMatchesActiveClassConfig)
      ?? classGoalIndexAll.get(classRootGoals[0]?.id ?? '') ?? null
  ), [classGoalIndexAll, classRootGoals, goalMatchesActiveClassConfig, rememberedGoalId, routeGoalId])

  const { neighbors } = useCompetenceGraph(currentGoal, landscapeGoals)
  const neighborsInCourse = useMemo(() => {
    const partsOf = (goal: UiGoal) => goal.contains.flatMap((id) => classGoalIndexAll.get(id) ?? []).filter(goalMatchesActiveClassConfig)
    let parts = currentGoal ? partsOf(currentGoal) : []
    // A section that stands alone says nothing new: its own parts are shown.
    while (parts.length === 1 && parts[0].contains.length) parts = partsOf(parts[0])
    return {
      before: neighbors.effectiveRequires.filter(goalMatchesActiveClassConfig),
      parts,
      after: neighbors.forward.filter(goalMatchesActiveClassConfig),
    }
  }, [classGoalIndexAll, currentGoal, goalMatchesActiveClassConfig, neighbors])

  // What is not known about a learner is left out and never counted as zero. For the whole course the server counts, as on the page of the learners.
  const learnerIds = useMemo(() => view === 'goals' ? activeClass.students.map(({ id }) => id) : [], [activeClass.students, view])
  const { progress: savedProgress, round, refresh } = useLearnerProgress(learnerIds, [activeClass.landscapeId], activeClassIsExistingLearner ? undefined : wishOfCourse(activeClass))
  const progress = useMemo(() => {
    const countGoals = goalCounter(classGoalIndexAll), wholeCourse = classRootGoals[0]?.id
    const valueOf = (results: MasteryMap, goalId: string) => readMasteryValue(results, goalId, goalShortKeyMap.get(goalId))
    const countFor = (learnerId: string, goalId: string) => {
      const saved = savedProgress[progressKey(learnerId, activeClass.landscapeId)], results = masteryByStudent.get(learnerId)
      if (goalId === wholeCourse) return saved?.status === 'ready' ? saved : undefined
      return results && countGoals(goalId, (id) => isMastered(valueOf(results, id)))
    }
    const reasonFor = (learnerId: string) => {
      const status = savedProgress[progressKey(learnerId, activeClass.landscapeId)]?.status
      return status && status !== 'ready' ? status : missingStudents.includes(learnerId) ? 'error' : undefined
    }
    const results = currentLearnerId === EVERYONE ? [...masteryByStudent.values()] : [masteryByStudent.get(currentLearnerId)].filter((known) => !!known)
    return { countFor, reasonFor, getMastery: (goalId: string) => results.reduce((sum, known) => sum + valueOf(known, goalId), 0) / (results.length || 1) }
  }, [activeClass.landscapeId, classGoalIndexAll, classRootGoals, currentLearnerId, goalShortKeyMap, masteryByStudent, missingStudents, savedProgress])
  const refreshActivation = useCallback(() => setCoursePlanActivationRefreshToken((current) => current + 1), [])

  // The address names the goal, so back and forward lead through the goals. Without one, the course opens where it was left.
  const isCurriculumLoaded = !!activeClassSourceLandscapeEntry && landscapeEntries.some((entry) => entry.meta.landscapeId === activeClass.landscapeId)
  const isReady = isCurriculumLoaded && !isTrainerCompositionPending && !isTrainerCompositionUnavailable
  useEffect(() => {
    if (view !== 'goals' || !isReady) return
    const routeGoal = routeGoalId ? classGoalIndexAll.get(routeGoalId) : undefined
    if (goalMatchesActiveClassConfig(routeGoal)) {
      if (activeClass.currentGoalId !== routeGoalId) onRememberGoal(routeGoalId)
      return
    }
    const section = routeGoal?.landscapeId === activeClass.landscapeId
      ? findSplitTopicSection(coursePlanReferenceGoals.get(routeGoalId) ?? routeGoal, classGoalIndexAll) : classGoalIndexAll.get(shownIdOf(routeGoalId))
    const remembered = !routeGoalId && activeClass.currentGoalId ? classGoalIndexAll.get(activeClass.currentGoalId) : undefined
    const goal = [section, remembered].find(goalMatchesActiveClassConfig) ?? classRootGoals[0]
    if (goal && goal.id !== routeGoalId) onShowGoal(goal.id, true)
  }, [activeClass, classGoalIndexAll, classRootGoals, coursePlanReferenceGoals, goalMatchesActiveClassConfig, isReady, onRememberGoal, onShowGoal, routeGoalId, shownIdOf, view])

  const learnerIdsKey = learnerIds.join(' ')
  useEffect(() => {
    const controller = new AbortController(), ids = learnerIdsKey.split(' ').filter(Boolean)
    if (!ids.length) return
    const read = async (path: string) => {
      const response = await fetch(toApi(path), { signal: controller.signal, cache: 'no-store' })
      if (!response.ok) throw new Error(`Unexpected status ${response.status}`)
      return await response.json() as { mastery?: MasteryMap; goals?: string[] }
    }
    const mastery = new Map<string, MasteryMap>(), planned = new Map<string, Set<string>>(), failed: string[] = []
    void inParallel(ids, async (id) => {
      const path = `/api/ui/learners/${encodeURIComponent(id)}`
      try {
        const [results, focus] = await Promise.all([read(`${path}/mastery`), activeClassIsExistingLearner ? { goals: [] } : read(`${path}/planned`)])
        mastery.set(id, results.mastery ?? {})
        planned.set(id, new Set(focus.goals ?? []))
      } catch (error) {
        if (controller.signal.aborted) return
        console.warn('Could not read the results of a learner', error)
        failed.push(id)
      }
    }).then(() => {
      if (controller.signal.aborted) return
      setMasteryByStudent(mastery)
      setPlannedGoalsByStudent(planned)
      setMissingStudents(failed)
    })
    return () => controller.abort()
  }, [activeClassIsExistingLearner, learnerIdsKey, round])

  // One focus for every learner, as in the Cockpit: a new one replaces the one before.
  const saveFocus = (goalId: string, learnerIds: readonly string[]) => {
    setIsSavingFocus(true)
    const saved = new Map(plannedGoalsByStudent), failed = new Set<string>()
    void inParallel(learnerIds, async (id) => {
      try {
        const response = await fetch(toApi(`/api/ui/learners/${encodeURIComponent(id)}/planned`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ goals: [goalId] }),
        })
        if (!response.ok) throw new Error(`Unexpected status ${response.status}`)
        const answer = await response.json() as { goals?: string[] }
        saved.set(id, new Set(answer.goals ?? [goalId]))
      } catch (error) {
        // One learner without a complete course does not keep the focus from the others.
        console.warn('Could not save a learning focus', error)
        failed.add(id)
      }
    }).then(() => {
      if (failed.size) onNotify?.('error', copy.goals.focusFailed(activeClass.students.filter(({ id }) => failed.has(id)).map(({ name }) => name)))
      setPlannedGoalsByStudent(saved)
      setIsSavingFocus(false)
      refresh()
    })
  }
  const setFocus = (goalId: string) => {
    const goal = classGoalIndexAll.get(goalId), learnerIds = [...plannedGoalsByStudent.keys()].filter((id) => currentLearnerId === EVERYONE || id === currentLearnerId)
    if (activeClassIsExistingLearner || !goal || isSavingFocus || !learnerIds.length) return
    const words = copy.goals, onConfirm = () => saveFocus(goalId, learnerIds)
    if (learnerIds.length === 1) onConfirm()
    else onAsk(goalId === classRootGoals[0]?.id ? { title: words.unfocusTitle, text: words.unfocusText(learnerIds.length), confirm: words.unfocusConfirm, onConfirm }
      : { title: words.focusTitle, text: <InlineMathText text={words.focusText(goal.title, learnerIds.length)} />, confirm: words.focusConfirm, onConfirm })
  }

  // Where the goal on the page stands in the plan that this browser holds.
  const planned = useMemo(() => {
    if (view !== 'goals' || !currentGoal) return undefined
    const atomsOf = (ids: readonly string[]) => resolveCoursePlanTopicSelection(ids, coursePlanGoalIndex, coursePlanChildrenByParent).atomicGoalIds
    const wanted = atomsOf([currentGoal.id]), asOf = berlinDateKey()
    const block = wanted.length ? inPlanOrder(planBlocksInCourse(loadTeacherCoursePlan(activeCoursePlanStorageId).plan?.blocks ?? [], coursePlanGoalIndex))
      .find((other) => other.kind === 'learning' && other.active !== false && (atoms => wanted.every((id) => atoms.has(id)))(new Set(atomsOf(planBlockGoalIds(other))))) : undefined
    if (!block) return { canPlan: wanted.length > 0 }
    const { start, end } = planBlockDates(block)
    return { canPlan: false, dates: formatPlanDates(start, end, asOf, language) }
  }, [activeCoursePlanStorageId, coursePlanChildrenByParent, coursePlanGoalIndex, currentGoal, language, view])

  const withoutCurriculum = landscapeError ? <div className="tr-problem ls-card" role="alert">
    <p>{copy.course.failed}</p>
    <button type="button" className="ls-pill" onClick={() => window.location.reload()}>{copy.course.again}</button>
  </div> : isTrainerCompositionUnavailable ? <div className="tr-problem ls-card" role="alert">
    <p>{copy.course.noView}</p>
    <button type="button" className="ls-pill" onClick={() => {
      setCompositionResolution(null)
      setCompositionRetryToken((current) => current + 1)
    }}>{copy.course.again}</button>
  </div> : loadingLandscapes || !isReady ? <p className="ls-opening" role="status" data-testid="trainer-composition-loading">
    <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />{copy.course.loading}
  </p> : undefined

  // The choice of the subject stays while another one is read and when it cannot be shown. So nobody is stuck, and the keyboard keeps its place.
  if (view === 'goals') return <section className="tr-goals" aria-label={copy.course.goals}>
    <SubjectChoice subjects={subjects} chosen={activeClass.landscapeId} copy={copy} onSubject={onSubject} />
    {withoutCurriculum ?? <CourseGoals
      course={activeClass}
      copy={copy}
      rootGoals={classRootGoals}
      allGoals={classGoalIndexAll}
      goal={currentGoal}
      neighbors={neighborsInCourse}
      getMastery={progress.getMastery}
      countFor={progress.countFor}
      reasonFor={progress.reasonFor}
      focusOf={(learnerId) => focusByStudent.get(learnerId)}
      focusCounts={aggregatedPlannedGoals}
      learnerId={currentLearnerId}
      missing={missingStudents}
      onRefresh={refresh}
      readOnly={activeClassIsExistingLearner}
      isSaving={isSavingFocus}
      filter={trainerContextFilter}
      childrenByParent={trainerVisibleChildrenByParent}
      useRawTitles={!!matchedTrainerCompositionView}
      onLearner={onSelectLearner}
      onGoal={onShowGoal}
      onFocus={setFocus}
      planned={planned}
      onPlan={(goalId) => {
        setGoalToPlan(goalId)
        onShowPlan()
      }}
      bookPath={currentGoal ? goalBookPath(currentGoal, language) : undefined}
    />}
  </section>

  const draftState = (hasUnsavedDraft: boolean) => {
    setCoursePlanHasUnsavedDraft(hasUnsavedDraft)
    onDraftStateChange(hasUnsavedDraft)
  }
  const shared = {
    classSession: activeClass,
    learnerId: activeCoursePlanLearnerId,
    landscapeEntries: activeExistingLearnerLandscapeEntries,
    runtimeCatalogState,
    language,
    refreshToken: coursePlanActivationRefreshToken,
    hasUnsavedActiveDraft: coursePlanHasUnsavedDraft,
    onSelectSubject: (landscapeId: string) => {
      setCoursePlanSection('plan')
      if (landscapeId !== activeClass.landscapeId) onSubject(landscapeId)
    },
  }
  return <div className="tr-planning">
    {activeClassIsExistingLearner && activeClassSourceLandscapeEntry && <TrainerLearningPlanActivation key={activeCoursePlanLearnerId} {...shared} isPreviewed={coursePlanSection === 'preview'} onPreview={() => setCoursePlanSection((current) => current === 'preview' ? 'plan' : 'preview')} onNotify={onNotify} />}
    {withoutCurriculum ?? <CoursePlanPilotView
      key={`${activeCoursePlanStorageId}:${activeCoursePlanLearnerId}:${language}`}
      classId={activeCoursePlanStorageId}
      subjectName={activeClassSourceLandscapeEntry ? subjectName(activeClassSourceLandscapeEntry.meta, language) : ''}
      goals={coursePlanGoalIndex}
      referenceGoals={coursePlanReferenceGoals}
      visibleChildrenByParent={coursePlanChildrenByParent}
      learnerId={activeCoursePlanLearnerId || undefined}
      learnerName={activeClassIsExistingLearner ? activeClass.students[0]?.name || activeClass.name : undefined}
      landscapeId={activeClassIsExistingLearner ? activeClass.landscapeId : undefined}
      language={language}
      section={coursePlanSection}
      onSectionChange={setCoursePlanSection}
      sharedActivationAvailable={activeClassIsExistingLearner}
      sharedPreviewPanel={activeClassIsExistingLearner && coursePlanSection === 'preview' ? <TrainerLearningPlanPreview {...shared} /> : undefined}
      onLocalPlanChange={activeClassIsExistingLearner ? refreshActivation : undefined}
      onDraftStateChange={draftState}
      goalToPlan={goalToPlan}
      onGoalToPlanTaken={() => setGoalToPlan(undefined)}
      onNotify={onNotify}
    />}
  </div>
}
