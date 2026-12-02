import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  Download,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Send,
  Trash2,
} from 'lucide-react'

import type { UiGoal } from '../goalTypes'
import type {
  TeacherCoursePlan,
  TeacherCoursePlanBlock,
  LearnerCoursePlanLandscapeBaseline,
  MilestoneCoursePlanBlock,
} from '../coursePlanTypes'
import type { ToastKind } from '../hooks/useToast'
import type { LearnerLearningPlanBlock, LearnerLearningPlanDetail } from '../learnerLearningPlanTypes'
import {
  addCoursePlanDays,
  compareCoursePlanDates,
  countCoursePlanWorkdaysInclusive,
  createTeacherCoursePlan,
  evaluateTeacherCoursePlan,
  loadTeacherCoursePlan,
  migrateTeacherCoursePlanBaseline,
  parseCoursePlanDate,
  resolveAtomicGoalDescendants,
  reviseTeacherCoursePlan,
  saveTeacherCoursePlan,
  undoLastTeacherCoursePlanRevision,
} from '../utils/localTeacherCoursePlan'
import { getCoursePlanCopy } from '../utils/coursePlanCopy'
import {
  hasActiveCoursePlanMilestoneScope,
  materializeLearnerLearningPlanCopy,
  type LearnerLearningPlanCopy,
} from '../utils/learnerCoursePlanPublication'
import {
  getLearnerLearningPlan,
  LearnerLearningPlanApiError,
  removeLearnerLearningPlan,
  saveLearnerLearningPlan,
} from '../utils/learnerLearningPlanApi'
import { fetchLearnerPlanningScope } from '../utils/learnerPlanningScope'
import {
  storedLearnerPlanImportObstacle,
  teacherCoursePlanFromStoredLearnerPlan,
} from '../utils/teacherCoursePlanImport'
import {
  berlinDateKey,
  millisecondsUntilNextBerlinDateBoundary,
} from '../utils/learnerLearningPlanReadModel'
import { ConfirmModal } from './ConfirmModal'
import { CoursePlanLearningBook } from './CoursePlanLearningBook'
import { CoursePlanTimeline } from './CoursePlanTimeline'
import { CoursePlanTopicPicker } from './CoursePlanTopicPicker'
import { CoursePlanExamPreparationPreview } from './CoursePlanExamPreparationPreview'
import { analyzeCoursePlanTaskCoverage, normalizeCoursePlanTopicGoalIds, resolveCoursePlanTopicSelection } from '../utils/coursePlanTopicSelection'

type CoursePlanBlockKind = TeacherCoursePlanBlock['kind']
export type CoursePlanSection = 'plan' | 'preview' | 'teaching'

interface CoursePlanPilotViewProps {
  classId: string
  classLabel: string
  goals: ReadonlyMap<string, UiGoal>
  visibleChildrenByParent?: ReadonlyMap<string, readonly string[]>
  prerequisiteGoals?: ReadonlyMap<string, UiGoal>
  referenceGoals?: ReadonlyMap<string, UiGoal>
  learnerId?: string
  landscapeId?: string
  language: 'de' | 'en'
  sharedActivationPanel?: ReactNode
  sharedActivationAvailable?: boolean
  sharedPreviewPanel?: ReactNode
  learnerProgressPanel?: ReactNode
  section?: CoursePlanSection
  onSectionChange?: (section: CoursePlanSection) => void
  onLocalPlanChange?: () => void
  onDraftStateChange?: (hasUnsavedDraft: boolean) => void
  onNotify?: (kind: ToastKind, message: string) => void
}

interface BlockDraft {
  kind: CoursePlanBlockKind
  goalId: string
  goalIds: string[]
  title: string
  startDate: string
  endDate: string
  active: boolean
}

interface PlanPublicationConfirmation {
  learnerId: string
  landscapeId: string
  sourcePlanRevision: number
  expectedRevision: number
  existingPlan: boolean
  copy: LearnerLearningPlanCopy
}

/** The plan stored for the learner, read only while this device holds no draft sections. */
type StoredPlanState =
  | { status: 'idle' | 'loading' | 'none' | 'error' }
  | { status: 'found'; plan: LearnerLearningPlanDetail }

const storedBlockSortDate = (block: LearnerLearningPlanBlock) => (
  block.kind === 'milestone' ? block.date : block.startDate
)

const randomId = (prefix: string) => {
  const suffix = globalThis.crypto?.randomUUID?.()
    ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`
  return `${prefix}-${suffix}`
}

const createDraft = (asOf: string): BlockDraft => ({
  kind: 'learning',
  goalId: '',
  goalIds: [],
  title: '',
  startDate: asOf,
  endDate: addCoursePlanDays(asOf, 13) ?? asOf,
  active: true,
})

const serializeDraft = (draft: BlockDraft) => JSON.stringify(draft)

const formatDate = (value: string, language: 'de' | 'en', options?: Intl.DateTimeFormatOptions) => {
  const parsed = parseCoursePlanDate(value)
  if (!parsed) return value
  const date = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day))
  return new Intl.DateTimeFormat(language === 'de' ? 'de-DE' : 'en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
    ...options,
  }).format(date)
}

const formatDateRange = (
  block: TeacherCoursePlanBlock,
  language: 'de' | 'en',
) => block.kind === 'milestone'
  ? formatDate(block.date, language)
  : `${formatDate(block.startDate, language)} – ${formatDate(block.endDate, language)}`

const blockSortDate = (block: TeacherCoursePlanBlock) => (
  block.kind === 'milestone' ? block.date : block.startDate
)

const sortedBlocks = (blocks: readonly TeacherCoursePlanBlock[]) => [...blocks].sort((left, right) => (
  blockSortDate(left).localeCompare(blockSortDate(right))
  || left.id.localeCompare(right.id)
))

const planForClass = (classId: string, asOf: string) => {
  const loaded = loadTeacherCoursePlan(classId)
  if (loaded.quality.status === 'invalid') {
    return { plan: null, storageInvalid: true }
  }
  return {
    plan: loaded.plan ?? createTeacherCoursePlan({
      classId,
      createdOn: asOf,
      recordedAt: new Date().toISOString(),
    }),
    storageInvalid: false,
  }
}

export const CoursePlanPilotView = ({
  classId,
  classLabel,
  goals,
  visibleChildrenByParent,
  prerequisiteGoals,
  referenceGoals,
  learnerId,
  landscapeId,
  language,
  sharedActivationPanel,
  sharedActivationAvailable = false,
  sharedPreviewPanel,
  learnerProgressPanel,
  section: controlledSection,
  onSectionChange,
  onLocalPlanChange,
  onDraftStateChange,
  onNotify,
}: CoursePlanPilotViewProps) => {
  const copy = useMemo(() => getCoursePlanCopy(language), [language])
  const [localSection, setLocalSection] = useState<CoursePlanSection>('plan')
  const section = controlledSection ?? localSection
  const changeSection = (next: CoursePlanSection) => {
    setLocalSection(next)
    onSectionChange?.(next)
  }
  const moreActionsRef = useRef<HTMLDetailsElement | null>(null)
  const [asOf, setAsOf] = useState(() => berlinDateKey())
  const initial = useMemo(() => planForClass(classId, asOf), [asOf, classId])
  const [plan, setPlan] = useState<TeacherCoursePlan | null>(initial.plan)
  const [storageInvalid, setStorageInvalid] = useState(initial.storageInvalid)
  const [planLabelDraft, setPlanLabelDraft] = useState(initial.plan?.schoolYearLabel ?? '')
  const [draft, setDraft] = useState<BlockDraft>(() => createDraft(asOf))
  const [draftBaseline, setDraftBaseline] = useState<string | null>(null)
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null)
  const [showBlockForm, setShowBlockForm] = useState(false)
  const [showTopicPicker, setShowTopicPicker] = useState(false)
  const [formError, setFormError] = useState('')
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [pendingDraftAction, setPendingDraftAction] = useState<(() => void) | null>(null)
  const [storedPlan, setStoredPlan] = useState<StoredPlanState>({ status: 'idle' })
  const [storedPlanRetry, setStoredPlanRetry] = useState(0)
  const [importingStoredPlan, setImportingStoredPlan] = useState(false)
  const [storedPlanRemoval, setStoredPlanRemoval] = useState<'idle' | 'confirm' | 'running'>('idle')
  const storedPlanImportRef = useRef<AbortController | null>(null)
  const [baselineLoadState, setBaselineLoadState] = useState<'idle' | 'loading' | 'error'>('idle')
  const [baselineRetry, setBaselineRetry] = useState(0)
  const [savingBlock, setSavingBlock] = useState(false)
  const [preparationState, setPreparationState] = useState<{ milestoneId: string; baseline?: LearnerCoursePlanLandscapeBaseline } | null>(null)
  const [preparationLoading, setPreparationLoading] = useState(false)
  const preparationRequestRef = useRef<AbortController | null>(null)
  const [publicationState, setPublicationState] = useState<'idle' | 'checking' | 'saving'>('idle')
  const [publicationConfirmation, setPublicationConfirmation] = useState<PlanPublicationConfirmation | null>(null)
  const [publicationMessage, setPublicationMessage] = useState('')
  const [publicationError, setPublicationError] = useState('')
  const previousAsOfRef = useRef(asOf)
  const planRef = useRef(plan)
  const blockFormRef = useRef<HTMLElement | null>(null)
  const blockFormHeadingRef = useRef<HTMLHeadingElement | null>(null)
  const saveBlockRequestRef = useRef<{ token: number; controller: AbortController | null }>({
    token: 0,
    controller: null,
  })
  const publicationRequestRef = useRef<{ token: number; controller: AbortController | null }>({
    token: 0,
    controller: null,
  })
  planRef.current = plan

  useEffect(() => {
    let boundaryTimer: ReturnType<typeof setTimeout> | null = null

    const refreshDate = () => {
      const nextAsOf = berlinDateKey()
      const previousAsOf = previousAsOfRef.current
      if (nextAsOf === previousAsOf) return
      previousAsOfRef.current = nextAsOf
      setAsOf(nextAsOf)
    }
    const scheduleBoundary = () => {
      if (boundaryTimer !== null) clearTimeout(boundaryTimer)
      boundaryTimer = setTimeout(() => {
        refreshDate()
        scheduleBoundary()
      }, millisecondsUntilNextBerlinDateBoundary())
    }
    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return
      refreshDate()
      scheduleBoundary()
    }

    scheduleBoundary()
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      if (boundaryTimer !== null) clearTimeout(boundaryTimer)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  const normalizedPublicationLearnerId = learnerId?.trim() ?? ''
  const normalizedPublicationLandscapeId = landscapeId?.trim() ?? ''
  const publicationContextKey = JSON.stringify([
    normalizedPublicationLearnerId,
    normalizedPublicationLandscapeId,
  ])
  const latestPublicationContextRef = useRef({
    learnerId: normalizedPublicationLearnerId,
    landscapeId: normalizedPublicationLandscapeId,
  })
  const previousPublicationContextKeyRef = useRef(publicationContextKey)
  latestPublicationContextRef.current = {
    learnerId: normalizedPublicationLearnerId,
    landscapeId: normalizedPublicationLandscapeId,
  }

  const requiresLearnerBaseline = Boolean(learnerId && landscapeId)
  const canPublishToLearner = Boolean(
    normalizedPublicationLearnerId && normalizedPublicationLandscapeId,
  )
  const hasLearningBlock = plan?.blocks.some((block) => block.kind === 'learning') === true
  const landscapeBaseline = plan?.planningBaseline?.source === 'learner-planning-landscape-v1'
    ? plan.planningBaseline
    : null
  const baselineMatchesContext = !requiresLearnerBaseline
    || !hasLearningBlock
    || (landscapeBaseline?.landscapeId === landscapeId)
  const needsLearnerBaseline = requiresLearnerBaseline
    && hasLearningBlock
    && (!plan?.planningBaseline || plan.planningBaseline.source === 'learner-planning-scope-v1')

  const evaluation = useMemo(() => (
    plan && !needsLearnerBaseline && baselineMatchesContext
      ? evaluateTeacherCoursePlan(plan, goals, asOf, visibleChildrenByParent)
      : null
  ), [asOf, baselineMatchesContext, goals, needsLearnerBaseline, plan, visibleChildrenByParent])
  const planLabelDirty = planLabelDraft.trim() !== (plan?.schoolYearLabel ?? '')
  const blockDraftDirty = showBlockForm
    && draftBaseline !== null
    && serializeDraft(draft) !== draftBaseline
  const hasUnsavedDraft = planLabelDirty || blockDraftDirty
  const guardDraftReplacement = (action: () => void, includeLabel = false) => {
    if (blockDraftDirty || (includeLabel && planLabelDirty)) {
      setPendingDraftAction(() => action)
    } else {
      action()
    }
  }
  const publicationPlanReady = Boolean(
    evaluation
    && evaluation.quality.status !== 'invalid'
    && evaluation.metrics
    && (evaluation.metrics.plannedGoalCount > 0
      || hasActiveCoursePlanMilestoneScope(plan?.blocks ?? [])
      || plan?.blocks.some((block) => block.kind === 'learning' && block.active === false)),
  )

  useEffect(() => {
    onDraftStateChange?.(hasUnsavedDraft)
    return () => onDraftStateChange?.(false)
  }, [hasUnsavedDraft, onDraftStateChange])

  const assignmentByBlockId = useMemo(() => new Map(
    (evaluation?.assignments ?? []).map((assignment) => [assignment.blockId, assignment]),
  ), [evaluation?.assignments])
  const plannableGoalOptions = useMemo(() => {
    const scopeGoalIds = landscapeBaseline
      ? new Set(landscapeBaseline.scopeAtomicGoalIds)
      : null
    const openGoalIds = landscapeBaseline
      ? new Set(landscapeBaseline.openAtomicGoalIds)
      : null
    return Array.from(goals.values())
      .map((goal) => {
        const resolution = resolveAtomicGoalDescendants(goal.id, goals, visibleChildrenByParent)
        const scopeAtomicGoalIds = resolution.quality.status === 'complete'
          ? scopeGoalIds
            ? resolution.atomicGoalIds.filter((goalId) => scopeGoalIds.has(goalId))
            : resolution.atomicGoalIds
          : []
        return {
          goal,
          totalCount: scopeAtomicGoalIds.length,
          atomicGoalIds: openGoalIds
            ? scopeAtomicGoalIds.filter((goalId) => openGoalIds.has(goalId))
            : scopeAtomicGoalIds,
          count: openGoalIds
            ? scopeAtomicGoalIds.filter((goalId) => openGoalIds.has(goalId)).length
            : scopeAtomicGoalIds.length,
        }
      })
      .filter(({ totalCount }) => totalCount > 0)
      .sort((left, right) => (
        left.goal.phase.localeCompare(right.goal.phase)
        || left.goal.title.localeCompare(right.goal.title, language === 'de' ? 'de-DE' : 'en-GB')
      ))
  }, [goals, landscapeBaseline, language, visibleChildrenByParent])
  const topicGoals = useMemo(() => new Map([...goals].filter(([id]) => {
    const resolution = resolveAtomicGoalDescendants(id, goals, visibleChildrenByParent)
    return resolution.quality.status === 'complete' && resolution.atomicGoalIds.length > 0
  })), [goals, visibleChildrenByParent])
  const topicChildren = useMemo(() => new Map(
    [...topicGoals.values()].map((goal) => [
      goal.id,
      (visibleChildrenByParent?.get(goal.id) ?? goal.contains).filter((id) => topicGoals.has(id)),
    ]),
  ), [topicGoals, visibleChildrenByParent])
  const selectedTopics = useMemo(() => resolveCoursePlanTopicSelection(
    draft.goalIds, topicGoals, topicChildren,
  ), [draft.goalIds, topicGoals, topicChildren])
  const selectedTopicCoverage = useMemo(() => analyzeCoursePlanTaskCoverage(draft.goalIds, topicGoals, topicChildren, referenceGoals),
    [draft.goalIds, topicGoals, topicChildren, referenceGoals])
  const plannedGoalIds = useMemo(() => evaluation?.quality.status === 'complete' && evaluation.metrics
    ? new Set(evaluation.assignments.flatMap((assignment) => assignment.atomicGoalIds))
    : null, [evaluation])

  // A learning section names one topic (goalId) or several (goalIds); the tree shows either.
  const learningTopicIds = useMemo(() => (
    draft.goalIds.length > 0 ? draft.goalIds : draft.goalId ? [draft.goalId] : []
  ), [draft.goalId, draft.goalIds])
  const learningTopicGoalCount = useMemo(() => {
    const atomicGoalIds = resolveCoursePlanTopicSelection(learningTopicIds, topicGoals, topicChildren).atomicGoalIds
    if (!landscapeBaseline) return { open: atomicGoalIds.length, total: atomicGoalIds.length }
    const scope = new Set(landscapeBaseline.scopeAtomicGoalIds)
    const open = new Set(landscapeBaseline.openAtomicGoalIds)
    const inScope = atomicGoalIds.filter((goalId) => scope.has(goalId))
    return { open: inScope.filter((goalId) => open.has(goalId)).length, total: inScope.length }
  }, [landscapeBaseline, learningTopicIds, topicChildren, topicGoals])

  const persist = (nextPlan: TeacherCoursePlan | null) => {
    if (!nextPlan) {
      onNotify?.('error', copy.saveFailed)
      return false
    }
    const result = saveTeacherCoursePlan(nextPlan)
    if (!result.ok) {
      setStorageInvalid(true)
      onNotify?.('error', copy.saveFailed)
      return false
    }
    planRef.current = nextPlan
    setPlan(nextPlan)
    setStorageInvalid(false)
    onLocalPlanChange?.()
    return true
  }

  const revise = (
    blocks: readonly TeacherCoursePlanBlock[],
    schoolYearLabel?: string,
    planningBaseline = plan?.planningBaseline,
  ) => {
    if (!plan) return false
    const revisionInput = {
      blocks,
      ...(schoolYearLabel === undefined ? {} : { schoolYearLabel }),
      ...(planningBaseline ? { planningBaseline } : {}),
      changedOn: asOf,
      recordedAt: new Date().toISOString(),
    }
    return persist(plan.planningBaseline?.source === 'learner-planning-scope-v1'
      && planningBaseline?.source === 'learner-planning-landscape-v1'
      ? migrateTeacherCoursePlanBaseline(plan, { ...revisionInput, planningBaseline })
      : reviseTeacherCoursePlan(plan, revisionInput))
  }

  useEffect(() => {
    if (!plan || !needsLearnerBaseline || !learnerId || !landscapeId) {
      setBaselineLoadState('idle')
      return
    }
    const firstLearningBlock = sortedBlocks(plan.blocks).find((block) => block.kind === 'learning')
    if (!firstLearningBlock || firstLearningBlock.kind !== 'learning') return

    const controller = new AbortController()
    const sourceRevision = plan.revision
    let active = true
    setBaselineLoadState('loading')
    void fetchLearnerPlanningScope({
      learnerId,
      landscapeId,
      signal: controller.signal,
    }).then((planningBaseline) => {
      if (!active || planRef.current?.revision !== sourceRevision) return
      const revisionInput = {
        planningBaseline,
        changedOn: asOf,
        recordedAt: new Date().toISOString(),
      }
      const migrated = plan.planningBaseline?.source === 'learner-planning-scope-v1'
        ? migrateTeacherCoursePlanBaseline(plan, revisionInput)
        : reviseTeacherCoursePlan(plan, revisionInput)
      if (!migrated || !saveTeacherCoursePlan(migrated).ok) {
        throw new Error('Could not persist the authoritative planning basis.')
      }
      planRef.current = migrated
      setPlan(migrated)
      setStorageInvalid(false)
      onLocalPlanChange?.()
      setBaselineLoadState('idle')
    }).catch((error) => {
      if (!active || controller.signal.aborted) return
      console.warn('Could not load learner planning scope', error)
      setBaselineLoadState('error')
    })
    return () => {
      active = false
      controller.abort()
    }
  }, [asOf, baselineRetry, landscapeId, learnerId, needsLearnerBaseline, onLocalPlanChange, plan])

  const hasDraftSections = (plan?.blocks.length ?? 0) > 0
  useEffect(() => {
    // The draft of this device is the plan being edited. Without one, the plan the learner already
    // has is what the teacher expects to see here.
    if (!canPublishToLearner || hasDraftSections) {
      setStoredPlan({ status: 'idle' })
      return
    }
    const controller = new AbortController()
    setStoredPlan({ status: 'loading' })
    setStoredPlanRemoval('idle')
    void getLearnerLearningPlan(
      normalizedPublicationLearnerId,
      normalizedPublicationLandscapeId,
      asOf,
      { signal: controller.signal },
    ).then((stored) => {
      if (controller.signal.aborted) return
      setStoredPlan(stored.blocks.length > 0 ? { status: 'found', plan: stored } : { status: 'none' })
    }).catch((error) => {
      if (controller.signal.aborted) return
      if (error instanceof LearnerLearningPlanApiError && error.status === 404) {
        setStoredPlan({ status: 'none' })
        return
      }
      console.warn('Could not read the plan stored for the learner', error)
      setStoredPlan({ status: 'error' })
    })
    return () => controller.abort()
  }, [
    asOf,
    canPublishToLearner,
    hasDraftSections,
    normalizedPublicationLandscapeId,
    normalizedPublicationLearnerId,
    storedPlanRetry,
  ])

  useEffect(() => () => {
    storedPlanImportRef.current?.abort()
    preparationRequestRef.current?.abort()
    saveBlockRequestRef.current.token += 1
    saveBlockRequestRef.current.controller?.abort()
    saveBlockRequestRef.current.controller = null
    publicationRequestRef.current.token += 1
    publicationRequestRef.current.controller?.abort()
    publicationRequestRef.current.controller = null
  }, [])

  useEffect(() => {
    if (previousPublicationContextKeyRef.current === publicationContextKey) return
    previousPublicationContextKeyRef.current = publicationContextKey
    publicationRequestRef.current.token += 1
    publicationRequestRef.current.controller?.abort()
    publicationRequestRef.current.controller = null
    setPublicationState('idle')
    setPublicationConfirmation(null)
    setPublicationMessage('')
    setPublicationError('')
  }, [publicationContextKey])

  useEffect(() => {
    if (!hasUnsavedDraft || !publicationConfirmation) return
    publicationRequestRef.current.token += 1
    publicationRequestRef.current.controller?.abort()
    publicationRequestRef.current.controller = null
    setPublicationState('idle')
    setPublicationConfirmation(null)
    setPublicationMessage('')
    setPublicationError(copy.planChangedDuringSave)
  }, [copy.planChangedDuringSave, hasUnsavedDraft, publicationConfirmation])

  useEffect(() => {
    if (!showBlockForm || section !== 'plan') return
    const form = blockFormRef.current
    const heading = blockFormHeadingRef.current
    if (!form || !heading) return
    form.scrollIntoView({ block: 'start' })
    heading.focus({ preventScroll: true })
  }, [editingBlockId, section, showBlockForm])

  const cancelPendingBlockSave = () => {
    saveBlockRequestRef.current.token += 1
    saveBlockRequestRef.current.controller?.abort()
    saveBlockRequestRef.current.controller = null
    setSavingBlock(false)
  }

  const cancelPublication = () => {
    publicationRequestRef.current.token += 1
    publicationRequestRef.current.controller?.abort()
    publicationRequestRef.current.controller = null
    setPublicationState('idle')
    setPublicationConfirmation(null)
  }

  const preparePublication = async () => {
    const currentPlan = planRef.current
    const normalizedLearnerId = normalizedPublicationLearnerId
    const normalizedLandscapeId = normalizedPublicationLandscapeId
    if (
      !currentPlan
      || !normalizedLearnerId
      || !normalizedLandscapeId
      || hasUnsavedDraft
      || !publicationPlanReady
      || publicationState !== 'idle'
      || publicationRequestRef.current.controller !== null
    ) return

    const materialized = materializeLearnerLearningPlanCopy({
      plan: currentPlan,
      fallbackPlanLabel: classLabel,
      goals,
      visibleChildrenByParent,
    })
    if (!materialized.ok) {
      setPublicationConfirmation(null)
      setPublicationMessage('')
      setPublicationError(copy.publishUnavailable)
      onNotify?.('error', copy.publishUnavailable)
      return
    }
    if (materialized.copy.atomicGoalCount === 0
      && !hasActiveCoursePlanMilestoneScope(materialized.copy.blocks)
      && !materialized.copy.blocks.some((block) => block.kind === 'learning' && block.active === false)) {
      setPublicationConfirmation(null)
      setPublicationMessage('')
      setPublicationError(copy.publishUnavailable)
      onNotify?.('error', copy.publishUnavailable)
      return
    }

    const requestToken = publicationRequestRef.current.token + 1
    const controller = new AbortController()
    publicationRequestRef.current = { token: requestToken, controller }
    const sourcePlanRevision = currentPlan.revision
    setPublicationState('checking')
    setPublicationConfirmation(null)
    setPublicationMessage('')
    setPublicationError('')
    try {
      let existingPlan = false
      let expectedRevision = 0
      try {
        const cockpitPlan = await getLearnerLearningPlan(
          normalizedLearnerId,
          normalizedLandscapeId,
          asOf,
          { signal: controller.signal },
        )
        existingPlan = true
        expectedRevision = cockpitPlan.revision
      } catch (error) {
        if (!(error instanceof LearnerLearningPlanApiError) || error.status !== 404) throw error
      }
      if (
        controller.signal.aborted
        || publicationRequestRef.current.token !== requestToken
      ) return
      const latestContext = latestPublicationContextRef.current
      if (
        latestContext.learnerId !== normalizedLearnerId
        || latestContext.landscapeId !== normalizedLandscapeId
      ) return
      if (planRef.current?.revision !== sourcePlanRevision) {
        setPublicationError(copy.planChangedDuringSave)
        return
      }
      setPublicationConfirmation({
        learnerId: normalizedLearnerId,
        landscapeId: normalizedLandscapeId,
        sourcePlanRevision,
        expectedRevision,
        existingPlan,
        copy: materialized.copy,
      })
    } catch (error) {
      if (controller.signal.aborted || publicationRequestRef.current.token !== requestToken) return
      console.warn('Could not inspect learner cockpit plan', error)
      setPublicationError(copy.publishFailed)
      onNotify?.('error', copy.publishFailed)
    } finally {
      if (publicationRequestRef.current.token === requestToken) {
        publicationRequestRef.current.controller = null
        setPublicationState('idle')
      }
    }
  }

  const confirmPublication = async () => {
    const confirmation = publicationConfirmation
    const normalizedLearnerId = normalizedPublicationLearnerId
    const normalizedLandscapeId = normalizedPublicationLandscapeId
    if (
      !confirmation
      || !normalizedLearnerId
      || !normalizedLandscapeId
      || publicationState !== 'idle'
      || publicationRequestRef.current.controller !== null
    ) return
    if (hasUnsavedDraft) {
      setPublicationConfirmation(null)
      setPublicationMessage('')
      setPublicationError(copy.planChangedDuringSave)
      return
    }
    if (
      confirmation.learnerId !== normalizedLearnerId
      || confirmation.landscapeId !== normalizedLandscapeId
    ) {
      setPublicationConfirmation(null)
      setPublicationMessage('')
      setPublicationError(copy.publishFailed)
      return
    }
    if (planRef.current?.revision !== confirmation.sourcePlanRevision) {
      setPublicationConfirmation(null)
      setPublicationError(copy.planChangedDuringSave)
      return
    }

    const requestToken = publicationRequestRef.current.token + 1
    const controller = new AbortController()
    publicationRequestRef.current = { token: requestToken, controller }
    setPublicationState('saving')
    setPublicationMessage('')
    setPublicationError('')
    try {
      const savedPlan = await saveLearnerLearningPlan(
        normalizedLearnerId,
        normalizedLandscapeId,
        {
          expectedRevision: confirmation.expectedRevision,
          planLabel: confirmation.copy.planLabel,
          blocks: confirmation.copy.blocks,
        },
        { signal: controller.signal },
      )
      if (
        controller.signal.aborted
        || publicationRequestRef.current.token !== requestToken
      ) return
      const latestContext = latestPublicationContextRef.current
      if (
        latestContext.learnerId !== confirmation.learnerId
        || latestContext.landscapeId !== confirmation.landscapeId
      ) return
      const successMessage = copy.publishSuccess(savedPlan.revision)
      setPublicationConfirmation(null)
      setPublicationMessage(successMessage)
      onNotify?.('success', successMessage)
    } catch (error) {
      if (controller.signal.aborted || publicationRequestRef.current.token !== requestToken) return
      const revisionConflict = error instanceof LearnerLearningPlanApiError
        && error.status === 409
        && /revision|expectedRevision/iu.test(error.message)
      const noOpenGoals = error instanceof LearnerLearningPlanApiError
        && error.status === 409
        && /no currently open atomic goals/iu.test(error.message)
      const message = revisionConflict
        ? copy.publishConflict
        : noOpenGoals
          ? copy.publishNoOpenGoals
          : copy.publishFailed
      if (!revisionConflict && !noOpenGoals) {
        console.warn('Could not publish learner cockpit plan', error)
      }
      setPublicationConfirmation(null)
      setPublicationError(message)
      onNotify?.('error', message)
    } finally {
      if (publicationRequestRef.current.token === requestToken) {
        publicationRequestRef.current.controller = null
        setPublicationState('idle')
      }
    }
  }

  const storedPlanObstacle = storedPlan.status === 'found'
    ? storedLearnerPlanImportObstacle(storedPlan.plan, goals)
    : null
  const storedPlanEditable = storedPlan.status === 'found' && storedPlanObstacle === null

  /** Takes the plan stored for the learner over as the draft of this device, then runs `then`. */
  const editStoredPlan = async (then?: () => void) => {
    if (
      storedPlan.status !== 'found'
      || !storedPlanEditable
      || !learnerId
      || !landscapeId
      || storedPlanImportRef.current !== null
    ) return
    const controller = new AbortController()
    storedPlanImportRef.current = controller
    setImportingStoredPlan(true)
    try {
      const currentScope = await fetchLearnerPlanningScope({ learnerId, landscapeId, signal: controller.signal })
      if (controller.signal.aborted) return
      const imported = teacherCoursePlanFromStoredLearnerPlan({
        classId,
        storedPlan: storedPlan.plan,
        currentScope,
        goals,
        changedOn: asOf,
        recordedAt: new Date().toISOString(),
      })
      if (!imported) {
        onNotify?.('error', copy.storedPlanImportFailed)
        return
      }
      if (!persist(imported)) return
      setPlanLabelDraft(imported.schoolYearLabel ?? '')
      then?.()
    } catch (error) {
      if (controller.signal.aborted) return
      console.warn('Could not take over the plan stored for the learner', error)
      onNotify?.('error', copy.storedPlanImportFailed)
    } finally {
      if (storedPlanImportRef.current === controller) {
        storedPlanImportRef.current = null
        setImportingStoredPlan(false)
      }
    }
  }

  /**
   * Removes the plan the learner has in this subject. Taking the sections out of the draft of this
   * device changes nothing for the learner as long as the draft is not applied, and an empty draft
   * cannot be applied; so the plan the learner has is removed by this one confirmed step.
   */
  const removeStoredPlan = async () => {
    if (storedPlan.status !== 'found' || !learnerId || !landscapeId || storedPlanRemoval === 'running') return
    setStoredPlanRemoval('running')
    try {
      await removeLearnerLearningPlan(learnerId, landscapeId, storedPlan.plan.revision)
      setStoredPlan({ status: 'none' })
      onNotify?.('success', copy.storedPlanRemoved)
      onLocalPlanChange?.()
    } catch (error) {
      const status = error instanceof LearnerLearningPlanApiError ? error.status : 0
      if (status === 404) {
        // Already gone: the result the teacher asked for.
        setStoredPlan({ status: 'none' })
        onLocalPlanChange?.()
      } else if (status === 409 && /unit assignment/iu.test(error instanceof Error ? error.message : '')) {
        onNotify?.('error', copy.storedPlanRemoveRefused)
      } else if (status === 409) {
        onNotify?.('error', copy.storedPlanRemoveConflict)
        setStoredPlanRetry((current) => current + 1)
        onLocalPlanChange?.()
      } else {
        console.warn('Could not remove the plan stored for the learner', error)
        onNotify?.('error', copy.storedPlanRemoveFailed)
      }
    } finally {
      setStoredPlanRemoval('idle')
    }
  }

  const savePlanLabel = () => {
    if (!plan || planLabelDraft.trim() === (plan.schoolYearLabel ?? '')) return
    revise(plan.blocks, planLabelDraft.trim())
  }

  const prepareNewBlock = (goalId = '', kind: CoursePlanBlockKind = 'learning') => guardDraftReplacement(() => {
    if (goalId && !plannableGoalOptions.some((option) => option.goal.id === goalId && option.count > 0)) return
    changeSection('plan')
    cancelPendingBlockSave()
    const initialDraft = createDraft(asOf)
    const nextDraft = {
      ...initialDraft,
      kind,
      goalId,
      title: kind === 'milestone' ? (language === 'de' ? 'Klausur' : 'Exam') : '',
      endDate: kind === 'milestone' ? initialDraft.startDate : initialDraft.endDate,
    }
    setDraft(nextDraft)
    setDraftBaseline(serializeDraft(initialDraft))
    setEditingBlockId(null)
    setFormError('')
    setPendingDeleteId(null)
    setShowBlockForm(true)
    setShowTopicPicker(kind === 'milestone' || (kind === 'learning' && !goalId))
  })
  // A new section is added to the plan the learner already has, not to an empty plan beside it.
  const startNewBlock = (goalId = '', kind: CoursePlanBlockKind = 'learning') => {
    if (storedPlanEditable && !hasDraftSections) void editStoredPlan(() => prepareNewBlock(goalId, kind))
    else prepareNewBlock(goalId, kind)
  }
  const openNewBlock = () => startNewBlock()

  const openEditBlock = (block: TeacherCoursePlanBlock) => guardDraftReplacement(() => {
    changeSection('plan')
    cancelPendingBlockSave()
    const nextDraft = block.kind === 'milestone'
      ? {
          kind: block.kind,
          goalId: block.goalId ?? '',
          goalIds: [...(block.goalIds ?? (block.goalId ? [block.goalId] : []))],
          title: block.title,
          startDate: block.date,
          endDate: block.date,
          active: block.active !== false,
        }
      : {
          kind: block.kind,
          goalId: block.kind === 'learning' ? block.goalId : '',
          goalIds: block.kind === 'learning' ? [...(block.goalIds ?? [])] : [],
          title: block.title ?? '',
          startDate: block.startDate,
          endDate: block.endDate,
          active: block.active !== false,
        }
    setDraft(nextDraft)
    setDraftBaseline(serializeDraft(nextDraft))
    setEditingBlockId(block.id)
    setFormError('')
    setPendingDeleteId(null)
    setShowBlockForm(true)
    setShowTopicPicker(false)
  })

  const saveBlock = async () => {
    if (!plan || savingBlock) return
    if (!parseCoursePlanDate(draft.startDate) || !parseCoursePlanDate(draft.endDate)) {
      setFormError(copy.invalidDateRange)
      return
    }
    if (draft.kind !== 'milestone' && compareCoursePlanDates(draft.startDate, draft.endDate) === 1) {
      setFormError(copy.invalidDateRange)
      return
    }
    if (draft.kind === 'learning') {
      if (!draft.goalId && draft.goalIds.length === 0) {
        setFormError(copy.missingGoal)
        setShowTopicPicker(true)
        return
      }
      const resolution = resolveCoursePlanTopicSelection(draft.goalIds.length ? draft.goalIds : [draft.goalId], goals, visibleChildrenByParent)
      if (resolution.invalidGoalIds.length > 0 || resolution.atomicGoalIds.length === 0) {
        setFormError(copy.noPlannableGoals)
        return
      }
    } else if (draft.kind === 'milestone') {
      if (selectedTopics.invalidGoalIds.length > 0
        || (draft.goalIds.length > 0 && selectedTopics.atomicGoalIds.length === 0)) {
        setFormError(copy.noPlannableGoals)
        setShowTopicPicker(true)
        return
      }
      if (!draft.title.trim() && draft.goalIds.length === 0) {
        setFormError(copy.missingTitle)
        return
      }
    } else if (!draft.title.trim()) {
      setFormError(copy.missingTitle)
      return
    }

    const id = editingBlockId ?? randomId('course-plan-block')
    const nextBlock: TeacherCoursePlanBlock = draft.kind === 'learning'
      ? {
          id,
          kind: 'learning',
          goalId: draft.goalIds[0] ?? draft.goalId,
          ...(draft.goalIds.length ? { goalIds: normalizeCoursePlanTopicGoalIds(draft.goalIds, topicGoals, topicChildren) } : {}),
          ...(draft.title.trim() ? { title: draft.title.trim() } : {}),
          startDate: draft.startDate,
          endDate: draft.endDate,
          ...(draft.active ? {} : { active: false }),
        }
      : draft.kind === 'buffer'
        ? {
            id,
            kind: 'buffer',
            title: draft.title.trim(),
            startDate: draft.startDate,
            endDate: draft.endDate,
            ...(draft.active ? {} : { active: false }),
          }
        : {
            id,
            kind: 'milestone',
            title: draft.title.trim() || draft.goalIds.map((id) => goals.get(id)?.title || id).join(', ').slice(0, 500),
            goalIds: normalizeCoursePlanTopicGoalIds(draft.goalIds, topicGoals, topicChildren),
            date: draft.startDate,
            ...(draft.active ? {} : { active: false }),
          }
    const nextBlocks = editingBlockId
      ? plan.blocks.map((block) => block.id === editingBlockId ? nextBlock : block)
      : [...plan.blocks, nextBlock]
    let planningBaseline = plan.planningBaseline?.source === 'learner-planning-landscape-v1'
      ? plan.planningBaseline
      : undefined
    if (draft.kind === 'learning' && requiresLearnerBaseline && !planningBaseline) {
      if (!learnerId || !landscapeId) {
        setFormError(copy.planningScopeLoadError)
        return
      }
      const requestToken = saveBlockRequestRef.current.token + 1
      const controller = new AbortController()
      saveBlockRequestRef.current.controller?.abort()
      saveBlockRequestRef.current = { token: requestToken, controller }
      const sourceRevision = plan.revision
      setSavingBlock(true)
      try {
        planningBaseline = await fetchLearnerPlanningScope({
          learnerId,
          landscapeId,
          signal: controller.signal,
        })
      } catch (error) {
        if (controller.signal.aborted || saveBlockRequestRef.current.token !== requestToken) return
        console.warn('Could not establish learner planning scope', error)
        setFormError(copy.planningScopeLoadError)
        return
      } finally {
        if (saveBlockRequestRef.current.token === requestToken) {
          saveBlockRequestRef.current.controller = null
          setSavingBlock(false)
        }
      }
      if (
        controller.signal.aborted
        || saveBlockRequestRef.current.token !== requestToken
        || planRef.current?.revision !== sourceRevision
      ) {
        if (!controller.signal.aborted && saveBlockRequestRef.current.token === requestToken) {
          setFormError(copy.planChangedDuringSave)
        }
        return
      }
    }
    const revisionInput = {
      blocks: nextBlocks,
      ...(planningBaseline ? { planningBaseline } : {}),
      changedOn: asOf,
      recordedAt: new Date().toISOString(),
    }
    const revised = plan.planningBaseline?.source === 'learner-planning-scope-v1' && planningBaseline
      ? migrateTeacherCoursePlanBaseline(plan, { ...revisionInput, planningBaseline })
      : reviseTeacherCoursePlan(plan, revisionInput)
    if (planningBaseline && draft.kind === 'learning' && draft.active) {
      const validation = revised
        ? evaluateTeacherCoursePlan(revised, goals, asOf, visibleChildrenByParent)
        : null
      if (!validation || validation.quality.status === 'invalid' || !validation.metrics) {
        setFormError(copy.noPlannableGoals)
        return
      }
      const savedAssignment = validation.assignments.find(({ blockId }) => blockId === id)
      if (!savedAssignment || savedAssignment.atomicGoalIds.length === 0) {
        setFormError(copy.noPlannableGoals)
        return
      }
    }
    if (persist(revised)) {
      setShowBlockForm(false)
      setDraftBaseline(null)
      setEditingBlockId(null)
      setFormError('')
      }
  }

  const openPreparation = (milestone: MilestoneCoursePlanBlock) => guardDraftReplacement(() => {
    if (!plan) return
    preparationRequestRef.current?.abort()
    // Reuse the plan's immutable capture, just as when saving a learning block.
    // A fresh scope read carries a new capturedAt and cannot replace that basis.
    if (plan.planningBaseline?.source === 'learner-planning-landscape-v1'
      || !learnerId || !landscapeId) {
      setPreparationState({ milestoneId: milestone.id })
      return
    }
    const controller = new AbortController()
    preparationRequestRef.current = controller
    const revision = plan.revision
    setPreparationLoading(true)
    void fetchLearnerPlanningScope({ learnerId, landscapeId, signal: controller.signal }).then((baseline) => {
      if (controller.signal.aborted || planRef.current?.revision !== revision) return
      setPreparationState({ milestoneId: milestone.id, baseline })
    }).catch((error) => {
      if (controller.signal.aborted) return
      console.warn('Could not load preparation progress', error)
      onNotify?.('error', copy.planningScopeLoadError)
    }).finally(() => {
      if (preparationRequestRef.current === controller) {
        preparationRequestRef.current = null
        setPreparationLoading(false)
      }
    })
  })

  const toggleBlockActive = (block: TeacherCoursePlanBlock) => guardDraftReplacement(() => {
    if (!plan) return
    revise(plan.blocks.map((entry) => entry.id === block.id ? { ...entry, active: block.active === false } : entry))
  })

  const removeBlock = (blockId: string) => {
    if (!plan) return
    if (pendingDeleteId !== blockId) {
      setPendingDeleteId(blockId)
      return
    }
    if (revise(plan.blocks.filter((block) => block.id !== blockId))) {
      setPendingDeleteId(null)
      if (editingBlockId === blockId) {
        setEditingBlockId(null)
        setShowBlockForm(false)
        setDraftBaseline(null)
      }
    }
  }

  const undoLastChange = () => guardDraftReplacement(() => {
    cancelPendingBlockSave()
    if (!plan) return
    const undone = undoLastTeacherCoursePlanRevision(plan, {
      changedOn: asOf,
      recordedAt: new Date().toISOString(),
    })
    if (persist(undone)) {
      setPlanLabelDraft(undone?.schoolYearLabel ?? '')
      setShowBlockForm(false)
      setDraftBaseline(null)
      setEditingBlockId(null)
      setPendingDeleteId(null)
    }
  }, true)

  const exportPlan = () => {
    if (!plan) return
    const redactedPlan = Object.fromEntries(
      Object.entries(plan)
        .filter(([key]) => key !== 'classId' && key !== 'planningBaseline')
        .map(([key, value]) => [
          key,
          key === 'revisionHistory' && Array.isArray(value)
            ? value.map((snapshot) => Object.fromEntries(
                Object.entries(snapshot).filter(([snapshotKey]) => snapshotKey !== 'planningBaseline'),
              ))
            : value,
        ]),
    )
    const payload = {
      exportKind: 'skillpilot-local-course-plan-v1',
      exportedAt: new Date().toISOString(),
      localPreview: true,
      semantics: {
        plannedProgress: 'local weekday-based draft',
        historicalTeachingCoverage: 'legacy records; not learning progress',
        learnerDerivedPlanningBaselineIncluded: false,
        teacherEnteredFreeTextExportedUnchanged: true,
      },
      plan: redactedPlan,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `skillpilot-course-plan-${asOf}.json`
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    URL.revokeObjectURL(url)
    onNotify?.('success', copy.exportSuccess)
  }

  if (!plan || storageInvalid) {
    return (
      <main className="flex-1 overflow-y-auto bg-chat-bg p-6 lg:p-10" data-testid="trainer-course-plan-view">
        <div className="mx-auto max-w-4xl rounded-2xl border border-rose-300 bg-rose-50 p-6 text-rose-950 dark:border-rose-900/70 dark:bg-rose-950/30 dark:text-rose-100" role="alert">
          <AlertTriangle aria-hidden="true" />
          <h1 className="mt-4 text-xl font-semibold">{copy.planStatusUnavailable}</h1>
          <p className="mt-2 leading-6">{copy.saveFailed}</p>
        </div>
      </main>
    )
  }

  const metrics = evaluation?.metrics
  const calculationUnavailable = !evaluation
    || evaluation.quality.status === 'invalid'
    || !metrics
  const invalidBlockIds = new Set(
    evaluation?.quality.issues.flatMap((issue) => issue.blockId ? [issue.blockId] : []) ?? [],
  )
  const hasPlanBlocks = plan.blocks.length > 0
  const publishDisabledReason = publicationState !== 'idle'
    ? ''
    : hasUnsavedDraft
      ? copy.publishDisabledUnsaved
      : calculationUnavailable
        ? copy.publishDisabledNotCalculable
        : !publicationPlanReady
          ? copy.publishDisabledNoLearningGoals
          : ''
  const sorted = sortedBlocks(plan.blocks)
  const historyLength = plan.revisionHistory.length

  const blockForm = showBlockForm ? (
          <section ref={blockFormRef} className="scroll-mt-4 rounded-2xl border-2 border-sky-300 bg-sidebar-bg p-5 shadow-sm dark:border-sky-800" aria-labelledby="course-plan-form-title">
            <div className="flex items-center justify-between gap-3">
              <h2 ref={blockFormHeadingRef} id="course-plan-form-title" tabIndex={-1} className="text-lg font-semibold text-text-primary">
                {editingBlockId ? copy.formTitleEdit : copy.formTitleNew}
              </h2>
              <button
                type="button"
                onClick={() => {
                  cancelPendingBlockSave()
                  setShowBlockForm(false)
                  setDraftBaseline(null)
                  setEditingBlockId(null)
                  setFormError('')
                }}
                className="rounded-lg border border-border-color px-3 py-2 text-sm text-text-secondary hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                {copy.cancel}
              </button>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-text-primary">{copy.kindLabel}</span>
                <select
                  value={draft.kind}
                  onChange={(event) => {
                    const kind = event.target.value as CoursePlanBlockKind
                    setDraft((current) => ({
                      ...current,
                      kind,
                      goalId: kind === 'buffer' ? '' : current.goalId || current.goalIds[0] || '',
                      goalIds: kind === 'milestone' && current.goalIds.length === 0 && current.goalId
                        ? [current.goalId]
                        : current.goalIds,
                      title: kind === 'buffer' && !current.title ? copy.kindBuffer : current.title,
                      endDate: kind === 'milestone' ? current.startDate : current.endDate,
                    }))
                    setShowTopicPicker(kind !== 'buffer')
                    setFormError('')
                  }}
                  className="mt-2 min-h-11 w-full rounded-lg border border-border-color bg-chat-bg px-3 py-2 text-text-primary outline-none focus:border-sky-500"
                >
                  <option value="learning">{copy.kindLearning}</option>
                  <option value="buffer">{copy.kindBuffer}</option>
                  <option value="milestone">{copy.kindMilestone}</option>
                </select>
              </label>

              {draft.kind === 'learning' ? (
                <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 dark:border-sky-900/60 dark:bg-sky-950/20" data-testid="course-plan-learning-topic">
                  <p className="text-sm font-semibold text-text-primary">{copy.goalLabel}</p>
                  {learningTopicIds.length > 0 ? (
                    <>
                      <ul className="mt-1 max-h-32 space-y-1 overflow-y-auto text-sm text-text-primary">
                        {learningTopicIds.map((id) => <li key={id}>{goals.get(id)?.title ?? id}</li>)}
                      </ul>
                      <p className="mt-1 text-sm text-text-secondary">
                        {landscapeBaseline
                          ? copy.openLearningGoalCount(learningTopicGoalCount.open, learningTopicGoalCount.total)
                          : copy.learningGoalCount(learningTopicGoalCount.total)}
                      </p>
                    </>
                  ) : (
                    <p className="mt-1 text-sm text-text-secondary">{copy.goalPlaceholder}</p>
                  )}
                  <button
                    type="button"
                    aria-expanded={showTopicPicker}
                    aria-controls="course-plan-topic-picker"
                    onClick={() => setShowTopicPicker((current) => !current)}
                    className="mt-3 min-h-11 rounded-lg border border-sky-300 bg-sidebar-bg px-3 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-950/30"
                  >
                    {showTopicPicker
                      ? copy.closeTopicSelection
                      : learningTopicIds.length > 0 ? copy.changeTopic : copy.chooseTopic}
                  </button>
                </div>
              ) : draft.kind === 'milestone' ? (
                <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 dark:border-sky-900/60 dark:bg-sky-950/20">
                  <p className="text-sm font-semibold text-text-primary">{language === 'de' ? 'Klausurstoff' : 'Exam topics'}</p>
                  <p className="mt-1 text-sm text-text-secondary">
                    {draft.goalIds.length > 0
                      ? `${selectedTopicCoverage.topicGoalIds.length} ${language === 'de' ? 'Lernthemen' : 'learning topics'} · ${selectedTopicCoverage.taskGoalIds.length} ${language === 'de' ? 'Aufgabenpakete' : 'assessment packages'}`
                      : language === 'de' ? 'Noch keine Themen ausgewählt' : 'No topics selected yet'}
                  </p>
                  {!showTopicPicker && draft.goalIds.length > 0 && (
                    <ul className="mt-2 space-y-1 text-sm text-text-primary">
                      {draft.goalIds.map((id) => <li key={id}>{goals.get(id)?.title ?? id}</li>)}
                    </ul>
                  )}
                  <button
                    type="button"
                    aria-expanded={showTopicPicker}
                    aria-controls="course-plan-topic-picker"
                    onClick={() => setShowTopicPicker((current) => !current)}
                    className="mt-3 min-h-11 rounded-lg border border-sky-300 bg-sidebar-bg px-3 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-950/30"
                  >
                    {showTopicPicker
                      ? language === 'de' ? 'Themenauswahl schließen' : 'Close topic selection'
                      : language === 'de' ? 'Klausurstoff auswählen' : 'Select exam topics'}
                  </button>
                </div>
              ) : (
                <label className="block">
                  <span className="text-sm font-medium text-text-primary">{copy.customTitleLabel}</span>
                  <input
                    value={draft.title}
                    onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                    maxLength={500}
                    placeholder={copy.customTitlePlaceholder}
                    className="mt-2 min-h-11 w-full rounded-lg border border-border-color bg-chat-bg px-3 py-2 text-text-primary outline-none focus:border-sky-500"
                  />
                </label>
              )}

              {draft.kind !== 'buffer' && (
                <label className="block lg:col-span-2">
                  <span className="text-sm font-medium text-text-primary">
                    {copy.customTitleLabel} ({draft.kind === 'milestone'
                      ? language === 'de' ? 'optional bei gewählten Themen' : 'optional when topics are selected'
                      : language === 'de' ? 'optional' : 'optional'})
                  </span>
                  <input
                    value={draft.title}
                    onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                    maxLength={500}
                    placeholder={language === 'de' ? 'Leer lassen, um den Curriculum-Titel zu verwenden' : 'Leave blank to use the curriculum title'}
                    className="mt-2 min-h-11 w-full rounded-lg border border-border-color bg-chat-bg px-3 py-2 text-text-primary outline-none focus:border-sky-500"
                  />
                </label>
              )}

              {draft.kind === 'milestone' && (
                <p className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm leading-6 text-sky-950 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-100 lg:col-span-2">
                  {copy.milestonePlanningHint}
                </p>
              )}

              <label className="block">
                <span className="text-sm font-medium text-text-primary">{draft.kind === 'milestone' ? copy.dueDateLabel : copy.startDateLabel}</span>
                <input
                  type="date"
                  value={draft.startDate}
                  onChange={(event) => setDraft((current) => ({
                    ...current,
                    startDate: event.target.value,
                    endDate: current.kind === 'milestone' ? event.target.value : current.endDate,
                  }))}
                  className="mt-2 min-h-11 w-full rounded-lg border border-border-color bg-chat-bg px-3 py-2 text-text-primary outline-none focus:border-sky-500"
                />
              </label>
              {draft.kind !== 'milestone' && (
                <label className="block">
                  <span className="text-sm font-medium text-text-primary">{copy.endDateLabel}</span>
                  <input
                    type="date"
                    value={draft.endDate}
                    onChange={(event) => setDraft((current) => ({ ...current, endDate: event.target.value }))}
                    className="mt-2 min-h-11 w-full rounded-lg border border-border-color bg-chat-bg px-3 py-2 text-text-primary outline-none focus:border-sky-500"
                  />
                </label>
              )}
            </div>

            <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-2 text-sm text-text-primary"><input type="checkbox" checked={draft.active} onChange={(event) => setDraft((current) => ({ ...current, active: event.target.checked }))} className="h-4 w-4 accent-sky-600" />{language === 'de' ? 'Abschnitt aktiv' : 'Section active'}</label>
            {(draft.kind === 'milestone' || draft.kind === 'learning') && showTopicPicker && (
              <div id="course-plan-topic-picker" className="mt-5">
                <CoursePlanTopicPicker
                  goals={topicGoals}
                  referenceGoals={referenceGoals}
                  visibleChildrenByParent={topicChildren}
                  selectedGoalIds={draft.kind === 'learning' ? learningTopicIds : draft.goalIds}
                  onChange={(goalIds) => {
                    // One topic stays the section's single goal; several become its list.
                    setDraft((current) => current.kind === 'learning'
                      ? { ...current, goalId: goalIds[0] ?? '', goalIds: goalIds.length > 1 ? goalIds : [] }
                      : { ...current, goalIds })
                    setFormError('')
                  }}
                  variant={draft.kind === 'learning' ? 'learning' : 'exam'}
                  language={language}
                  disabled={savingBlock}
                />
              </div>
            )}
            {formError && <p className="mt-4 text-sm font-medium text-rose-700 dark:text-rose-300" role="alert">{formError}</p>}
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={saveBlock}
                disabled={savingBlock || baselineLoadState === 'loading'}
                className="min-h-11 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-wait disabled:opacity-60"
              >
                {copy.saveBlock}
              </button>
            </div>
          </section>
        ) : null

  return (
    <main className="min-w-0 flex-1 overflow-y-auto bg-chat-bg p-4 sm:p-6 lg:p-8" data-testid="trainer-course-plan-view">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">{language === 'de' ? 'Kurse planen' : 'Course planning'}</p>
            <h1 className="mt-1 break-words text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">{language === 'de' ? 'Planung für' : 'Planning for'} {classLabel}</h1>
            <p className="mt-2 text-sm text-text-secondary">{sharedActivationAvailable
              ? language === 'de' ? 'Fächer gemeinsam planen. Der Schüler wird im Chat geführt.' : 'Plan subjects together. The learner is guided in chat.'
              : language === 'de' ? 'Abschnitte und Termine planen. Gespeicherte Lernfortschritte ansehen.' : 'Plan sections and dates. View saved learning progress.'}</p>
          </div>
          <details ref={moreActionsRef} className="relative shrink-0" onKeyDown={(event) => {
            if (event.key === 'Escape' && moreActionsRef.current) {
              moreActionsRef.current.open = false
              moreActionsRef.current.querySelector('summary')?.focus()
            }
          }}>
            <summary aria-label={language === 'de' ? 'Weitere Aktionen' : 'More actions'} className="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-lg border border-border-color bg-sidebar-bg text-text-primary focus-visible:outline-sky-500"><MoreHorizontal size={22} /></summary>
            <div className="absolute right-0 z-20 mt-2 flex w-72 max-w-[80vw] flex-col gap-2 rounded-xl border border-border-color bg-sidebar-bg p-3 shadow-xl" onClick={(event) => {
              const button = event.target instanceof Element ? event.target.closest('button') : null
              if (button && !button.disabled && moreActionsRef.current) moreActionsRef.current.open = false
            }}>
            <button
              type="button"
              onClick={undoLastChange}
              disabled={historyLength === 0}
              title={historyLength === 0 ? copy.undoUnavailable : copy.undoLastChange}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-color bg-sidebar-bg px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:border-sky-400 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-sky-950/30"
            >
              <RotateCcw size={17} aria-hidden="true" />
              {copy.undoLastChange}
            </button>
            <button
              type="button"
              onClick={exportPlan}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-color bg-sidebar-bg px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:border-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/30"
              title={copy.exportHint}
            >
              <Download size={17} aria-hidden="true" />
              {copy.exportPlan}
            </button>
            {canPublishToLearner && (
              <div className="max-w-xs">
                <button
                  type="button"
                  onClick={() => void preparePublication()}
                  disabled={!publicationPlanReady || hasUnsavedDraft || publicationState !== 'idle'}
                  aria-describedby={publishDisabledReason ? 'course-plan-publish-disabled-reason' : undefined}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-lg border bg-sidebar-bg px-4 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${sharedActivationAvailable
                    ? 'border-border-color font-medium text-text-secondary hover:border-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/30'
                    : 'border-sky-500 font-semibold text-sky-700 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-950/30'}`}
                >
                  <Send size={17} aria-hidden="true" />
                  {publicationState === 'checking'
                    ? copy.publishPlanLoading
                    : sharedActivationAvailable
                      ? language === 'de' ? 'Nur dieses Fach aktualisieren' : 'Update this subject only'
                      : copy.publishPlan}
                </button>
                {publishDisabledReason && (
                  <p id="course-plan-publish-disabled-reason" className="mt-1 text-xs leading-5 text-text-secondary">
                    {publishDisabledReason}
                  </p>
                )}
              </div>
            )}

            </div>
          </details>
        </header>
        {sharedActivationPanel}
        <p role="status" data-testid="course-plan-save-status" className={`text-xs ${hasUnsavedDraft ? 'font-medium text-amber-800 dark:text-amber-200' : 'text-text-secondary'}`}>
          {hasUnsavedDraft ? copy.unsavedLocally : copy.savedLocally}
          {sharedActivationAvailable && !hasUnsavedDraft && <span> · {copy.applyChangesHint}</span>}
        </p>
        {publicationConfirmation && (
          <section
            className="rounded-2xl border-2 border-sky-400 bg-sky-50 p-5 text-sky-950 shadow-sm dark:border-sky-800 dark:bg-sky-950/30 dark:text-sky-100"
            aria-labelledby="course-plan-publication-title"
            data-testid="course-plan-publication-confirmation"
          >
            <h2 id="course-plan-publication-title" className="text-lg font-semibold">
              {copy.publishConfirmTitle}
            </h2>
            <p className="mt-2 max-w-4xl text-sm leading-6">{copy.publishIndependentCopyBody}</p>
            <p className="mt-3 text-sm font-semibold">
              {publicationConfirmation.existingPlan
                ? copy.publishReplaceBody(publicationConfirmation.expectedRevision)
                : copy.publishNewBody}
            </p>
            <p className="mt-2 text-xs text-sky-800 dark:text-sky-200">
              {publicationConfirmation.copy.atomicGoalCount === 0
                && hasActiveCoursePlanMilestoneScope(publicationConfirmation.copy.blocks)
                ? copy.milestoneScopeWithoutSchedule
                : copy.publishGoalCount(publicationConfirmation.copy.atomicGoalCount)}
              <span aria-hidden="true"> · </span>
              {publicationConfirmation.copy.blocks.length} {publicationConfirmation.copy.blocks.length === 1
                ? language === 'de' ? 'Planblock' : 'plan block'
                : language === 'de' ? 'Planblöcke' : 'plan blocks'}
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={cancelPublication}
                disabled={publicationState === 'saving'}
                className="min-h-11 rounded-lg border border-border-color bg-sidebar-bg px-4 py-2 text-sm font-medium text-text-primary hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-slate-800"
              >
                {copy.cancel}
              </button>
              <button
                type="button"
                onClick={() => void confirmPublication()}
                disabled={publicationState === 'saving'}
                className="min-h-11 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500 disabled:cursor-wait disabled:opacity-60"
              >
                {publicationState === 'saving'
                  ? copy.publishPlanSaving
                  : publicationConfirmation.existingPlan
                    ? copy.publishConfirmReplace
                    : copy.publishConfirmNew}
              </button>
            </div>
          </section>
        )}

        {publicationError && (
          <p
            className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm font-medium text-rose-950 dark:border-rose-900/70 dark:bg-rose-950/30 dark:text-rose-100"
            role="alert"
          >
            {publicationError}
          </p>
        )}

        {publicationMessage && (
          <p
            className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-medium text-emerald-950 dark:border-emerald-900/70 dark:bg-emerald-950/30 dark:text-emerald-100"
            role="status"
          >
            {publicationMessage}
          </p>
        )}


        <nav aria-label={language === 'de' ? 'Planungsbereiche' : 'Planning sections'} className="flex flex-wrap gap-1 border-b border-border-color">
          {([
            ['plan', language === 'de' ? 'Plan bearbeiten' : 'Edit plan'],
            ...(sharedActivationAvailable ? [['preview', language === 'de' ? 'Schülervorschau' : 'Learner preview']] : []),
            ['teaching', language === 'de' ? 'Lernfortschritt' : 'Learning progress'],
          ] as [CoursePlanSection, string][]).map(([value, label]) => (
            <button key={value} type="button" aria-current={section === value ? 'page' : undefined} aria-controls={`course-plan-section-${value}`} onClick={() => changeSection(value)} className={`min-h-11 border-b-2 px-3 py-3 text-sm font-medium transition-colors ${section === value ? 'border-sky-600 text-sky-700 dark:text-sky-300' : 'border-transparent text-text-secondary hover:text-text-primary'}`}>{label}</button>
          ))}
        </nav>
        <div id="course-plan-section-plan" hidden={section !== 'plan'} className="space-y-4">
        {hasPlanBlocks && <CoursePlanTimeline blocks={plan.blocks} goals={goals} language={language} onEditBlock={openEditBlock} />}
        {evaluation?.quality.issues.some((issue) => issue.code === 'CP-GOAL-PREREQUISITE-SCHEDULE') && (
          <p role="alert" className="rounded-lg border border-amber-300 p-3 text-sm text-amber-900 dark:text-amber-100">{language === 'de'
            ? 'Voraussetzungen und Zeiträume passen noch nicht zusammen. Prüfe die betroffenen Abschnitte; dies ist keine Aussage zum Lernstand.'
            : 'Prerequisites and planned periods do not align yet. Review the affected sections; this does not describe mastery.'}</p>
        )}
        {calculationUnavailable && hasPlanBlocks && (
          <section className="rounded-2xl border border-rose-300 bg-rose-50 p-5 text-rose-950 dark:border-rose-900/70 dark:bg-rose-950/30 dark:text-rose-100" role="alert">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 shrink-0" size={21} aria-hidden="true" />
              <div>
                <h2 className="font-semibold">{copy.calculationUnavailableTitle}</h2>
                <p className="mt-1 text-sm leading-6">
                  {needsLearnerBaseline
                    ? baselineLoadState === 'loading'
                      ? copy.planningScopeOnSave
                      : copy.planningScopeLoadError
                    : copy.calculationUnavailableBody}
                </p>
                {needsLearnerBaseline && baselineLoadState === 'error' && (
                  <button
                    type="button"
                    onClick={() => setBaselineRetry((current) => current + 1)}
                    className="mt-3 min-h-10 rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-600"
                  >
                    {copy.retryPlanningScope}
                  </button>
                )}
              </div>
            </div>
          </section>
        )}


          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-lg font-semibold text-text-primary">{language === 'de' ? 'Planabschnitte' : 'Plan sections'}</h2><p className="mt-1 text-sm text-text-secondary">{language === 'de' ? 'Was soll bis wann gelernt werden?' : 'What should be learned by when?'}</p></div>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={importingStoredPlan} onClick={() => startNewBlock('', 'milestone')} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-sky-300 bg-sidebar-bg px-4 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-50 disabled:opacity-50 dark:text-sky-300 dark:hover:bg-sky-950/30"><CalendarDays size={18} aria-hidden="true" />{language === 'de' ? 'Klausur planen' : 'Plan an exam'}</button>
              <button type="button" disabled={importingStoredPlan} onClick={openNewBlock} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-sky-300 bg-sidebar-bg px-4 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-50 disabled:opacity-50 dark:text-sky-300 dark:hover:bg-sky-950/30"><Plus size={18} />{copy.addBlock}</button>
            </div>
          </div>
          {editingBlockId === null && blockForm}
          {!hasPlanBlocks && storedPlan.status === 'loading' ? (
            <p className="rounded-2xl border border-border-color bg-sidebar-bg p-6 text-sm text-text-secondary" role="status">{copy.storedPlanLoading}</p>
          ) : !hasPlanBlocks && storedPlan.status === 'found' ? (
            <section className="rounded-2xl border border-border-color bg-sidebar-bg p-5" aria-labelledby="course-plan-stored-plan-title" data-testid="course-plan-stored-plan">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 basis-64">
                  <h3 id="course-plan-stored-plan-title" className="text-lg font-semibold text-text-primary">{copy.storedPlanTitle}</h3>
                  <p className="mt-1 text-sm leading-6 text-text-secondary">
                    {storedPlan.plan.stale ? copy.storedPlanOutdated : storedPlanEditable ? copy.storedPlanBody : copy.storedPlanReadOnly}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {storedPlanEditable && (
                    <button
                      type="button"
                      onClick={() => void editStoredPlan()}
                      disabled={importingStoredPlan || storedPlanRemoval === 'running'}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 disabled:cursor-wait disabled:opacity-60"
                    >
                      <Pencil size={16} aria-hidden="true" />
                      {copy.storedPlanEdit}
                    </button>
                  )}
                  {storedPlanObstacle !== 'unit-assignment' && storedPlanRemoval === 'idle' && (
                    <button
                      type="button"
                      onClick={() => setStoredPlanRemoval('confirm')}
                      disabled={importingStoredPlan}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-color bg-chat-bg px-4 py-2.5 text-sm font-semibold text-text-primary hover:bg-sidebar-bg disabled:opacity-60"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      {copy.storedPlanRemove}
                    </button>
                  )}
                </div>
              </div>
              {storedPlanRemoval !== 'idle' && (
                <div className="mt-4 rounded-xl border border-red-300 bg-red-50 p-4 dark:border-red-900/70 dark:bg-red-950/30" role="alertdialog" aria-labelledby="course-plan-stored-plan-remove-title" aria-describedby="course-plan-stored-plan-remove-body" data-testid="course-plan-stored-plan-remove">
                  <h4 id="course-plan-stored-plan-remove-title" className="font-semibold text-red-950 dark:text-red-100">{copy.storedPlanRemoveQuestion}</h4>
                  <p id="course-plan-stored-plan-remove-body" className="mt-1 text-sm leading-6 text-red-950 dark:text-red-100">{copy.storedPlanRemoveBody}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void removeStoredPlan()}
                      disabled={storedPlanRemoval === 'running'}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-wait disabled:opacity-60"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      {copy.storedPlanRemoveConfirm}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStoredPlanRemoval('idle')}
                      disabled={storedPlanRemoval === 'running'}
                      className="inline-flex min-h-11 items-center rounded-lg border border-border-color bg-chat-bg px-4 py-2 text-sm font-semibold text-text-primary hover:bg-sidebar-bg disabled:opacity-60"
                    >
                      {copy.cancel}
                    </button>
                  </div>
                </div>
              )}
              <ul className="mt-4 space-y-2">
                {[...storedPlan.plan.blocks]
                  .sort((left, right) => storedBlockSortDate(left).localeCompare(storedBlockSortDate(right)) || left.id.localeCompare(right.id))
                  .map((block) => {
                    const topicId = block.kind === 'buffer' ? '' : block.goalId ?? block.goalIds?.[0] ?? ''
                    const title = block.title || goals.get(topicId)?.title || topicId
                    return (
                      <li key={block.id} className={`rounded-xl border border-border-color p-3 ${block.active === false ? 'bg-slate-100/60 dark:bg-slate-900/50' : 'bg-chat-bg'}`} data-testid="course-plan-stored-block">
                        <p className="text-xs font-medium text-text-secondary">
                          {block.kind === 'learning' ? copy.kindLearning : block.kind === 'buffer' ? copy.kindBuffer : copy.kindMilestone}
                          {' · '}
                          {block.kind === 'milestone'
                            ? formatDate(block.date, language)
                            : `${formatDate(block.startDate, language)} – ${formatDate(block.endDate, language)}`}
                          {block.active === false ? ` · ${language === 'de' ? 'inaktiv' : 'inactive'}` : ''}
                        </p>
                        <p className="mt-1 break-words font-semibold text-text-primary">{title}</p>
                        {block.kind === 'learning' && <p className="mt-1 text-sm text-text-secondary">{copy.learningGoalCount(block.atomicGoalIds?.length ?? 0)}</p>}
                      </li>
                    )
                  })}
              </ul>
              {!storedPlanEditable && (
                <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-text-primary">
                  <AlertTriangle className="mt-0.5 shrink-0 text-amber-600" size={17} aria-hidden="true" />
                  {storedPlanObstacle === 'unit-assignment' ? copy.storedPlanHasUnitAssignment : copy.storedPlanNewPlanHint}
                </p>
              )}
            </section>
          ) : !hasPlanBlocks ? (

          <section className="rounded-2xl border-2 border-dashed border-border-color bg-sidebar-bg p-6 sm:p-10" data-testid="course-plan-empty-state">
            <div className="mx-auto max-w-3xl text-center">
              <CalendarDays className="mx-auto text-sky-500" size={38} aria-hidden="true" />
              <h2 className="mt-4 text-2xl font-semibold text-text-primary">{copy.emptyTitle}</h2>
              {storedPlan.status === 'error' && (
                <p className="mx-auto mt-3 max-w-2xl rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-100" role="alert">
                  {copy.storedPlanLoadFailed}{' '}
                  <button type="button" className="font-semibold underline" onClick={() => setStoredPlanRetry((current) => current + 1)}>{copy.retryPlanningScope}</button>
                </p>
              )}
              <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-text-secondary">{copy.emptyBody}</p>
              <ol className="mt-7 grid gap-3 text-left md:grid-cols-3">
                {copy.emptySteps.map((step, index) => (
                  <li key={step} className="rounded-xl border border-border-color bg-chat-bg p-4 text-sm leading-6 text-text-primary">
                    <span className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-sky-100 font-semibold text-sky-800 dark:bg-sky-900/50 dark:text-sky-100">{index + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
              <button
                type="button"
                onClick={openNewBlock}
                className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 font-semibold text-white hover:bg-sky-500"
              >
                <Plus size={18} aria-hidden="true" />
                {copy.addFirstBlock}
              </button>
            </div>
          </section>

          ) : (
            <section className="space-y-3" aria-label={language === 'de' ? 'Planabschnitte bearbeiten' : 'Edit plan sections'}>
              {sorted.map((block) => {
                const assignment = assignmentByBlockId.get(block.id)
                const milestoneGoalIds = block.kind === 'milestone'
                  ? block.goalIds ?? (block.goalId ? [block.goalId] : [])
                  : []
                const milestoneScope = block.kind === 'milestone' && milestoneGoalIds.length > 0
                  ? resolveCoursePlanTopicSelection(milestoneGoalIds, topicGoals, topicChildren)
                  : null
                const milestoneCoverage = block.kind === 'milestone'
                  ? analyzeCoursePlanTaskCoverage(milestoneGoalIds, topicGoals, topicChildren, referenceGoals) : null
                const title = block.kind === 'learning' ? block.title || goals.get(block.goalId)?.title || block.goalId : block.title
                const workdays = block.kind === 'milestone' ? 0 : countCoursePlanWorkdaysInclusive(block.startDate, block.endDate) ?? 0
                return (
                  <article key={block.id} className={`rounded-xl border border-border-color p-4 ${block.active === false ? 'bg-slate-100/60 dark:bg-slate-900/50' : 'bg-sidebar-bg'}`} data-testid="course-plan-block" data-active={block.active !== false}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 basis-56">
                        <p className="text-xs font-medium text-text-secondary">{block.kind === 'learning' ? copy.kindLearning : block.kind === 'buffer' ? copy.kindBuffer : copy.kindMilestone} · {formatDateRange(block, language)}</p>
                        <h3 className="mt-1 break-words font-semibold text-text-primary">{title}</h3>
                        <p className="mt-1 text-sm text-text-secondary">{block.active === false ? language === 'de' ? 'Inaktiv · kein Soll und keine Lernsteuerung' : 'Inactive · excluded from targets and learning guidance' : block.kind === 'learning'
                          ? assignment ? copy.learningGoalCount(assignment.atomicGoalIds.length) : copy.notCalculable
                          : block.kind === 'buffer' ? `${workdays} ${language === 'de' ? 'geschützte Werktage' : 'protected weekdays'}`
                            : milestoneScope ? milestoneScope.invalidGoalIds.length > 0 ? copy.notCalculable : `${milestoneCoverage!.topicGoalIds.length} ${language === 'de' ? 'Lernthemen' : 'learning topics'} · ${milestoneCoverage!.taskGoalIds.length} ${language === 'de' ? 'Aufgabenpakete' : 'assessment packages'}`
                              : copy.kindMilestone}</p>
                        {milestoneGoalIds.length > 0 && <p className="mt-1 text-sm text-text-secondary">{milestoneGoalIds.map((id) => goals.get(id)?.title ?? id).join(' · ')}</p>}
                        {assignment && assignment.duplicateAtomicGoalIds.length > 0 && <p className="mt-1 text-xs text-amber-800 dark:text-amber-200">{copy.duplicatedGoalCount(assignment.duplicateAtomicGoalIds.length)}</p>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" role="switch" aria-checked={block.active !== false} aria-label={`${title}: ${language === 'de' ? 'Aktiv' : 'Active'}`} onClick={() => toggleBlockActive(block)} className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm ${block.active === false ? 'border-border-color text-text-secondary' : 'border-sky-300 text-sky-700 dark:text-sky-300'}`}><span aria-hidden="true" className={`h-3 w-3 rounded-full ${block.active === false ? 'bg-slate-400' : 'bg-sky-600'}`} />{block.active === false ? language === 'de' ? 'Inaktiv' : 'Inactive' : language === 'de' ? 'Aktiv' : 'Active'}</button>
                        {block.kind === 'milestone' && block.active !== false && <button type="button" disabled={preparationLoading} onClick={() => openPreparation(block)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-sky-300 px-3 py-2 text-sm font-medium text-sky-700 disabled:opacity-50 dark:text-sky-300">{language === 'de' ? 'Vorbereitung vervollständigen' : 'Complete preparation'}</button>}
                        <button type="button" onClick={() => openEditBlock(block)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-color px-3 py-2 text-sm text-text-primary hover:bg-sky-50 dark:hover:bg-sky-950/30"><Pencil size={15} />{copy.edit}</button>
                        <button type="button" onClick={() => removeBlock(block.id)} className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm ${pendingDeleteId === block.id ? 'border-rose-600 bg-rose-600 text-white' : 'border-border-color text-text-secondary hover:border-rose-400'}`}><Trash2 size={15} />{pendingDeleteId === block.id ? copy.removeConfirm : copy.remove}</button>
                      </div>
                    </div>
                    {invalidBlockIds.has(block.id) && <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">{copy.blockNotCalculable}</p>}
                    {editingBlockId === block.id && <div className="mt-4">{blockForm}</div>}
                    {block.kind === 'milestone' && block.active !== false && preparationState?.milestoneId === block.id && <div className="mt-4"><CoursePlanExamPreparationPreview key={block.id} plan={preparationState.baseline ? { ...plan, planningBaseline: preparationState.baseline } : plan} milestone={block} goals={topicGoals} prerequisiteGoals={prerequisiteGoals} referenceGoals={referenceGoals} visibleChildren={topicChildren} asOf={asOf} language={language} onClose={() => setPreparationState(null)} onApply={(blocks) => {
                      const saved = revise(blocks, undefined, preparationState.baseline ?? plan.planningBaseline)
                      if (saved) setPreparationState(null)
                      return saved
                    }} /></div>}
                    {assignment && assignment.atomicGoalIds.length > 0 && <details className="mt-3 border-t border-border-color pt-2"><summary className="min-h-10 cursor-pointer py-2 text-sm text-text-secondary">{language === 'de' ? 'Enthaltene Lernziele' : 'Included learning goals'}</summary><ul className="space-y-2 pb-2 text-sm text-text-primary">{assignment.atomicGoalIds.map((id) => <li key={id}>{goals.get(id)?.title ?? id}</li>)}</ul></details>}
                  </article>
                )
              })}
            </section>
          )}
          <CoursePlanLearningBook options={plannableGoalOptions} goals={goals} plannedGoalIds={plannedGoalIds} language={language} onPrepareGoal={startNewBlock} />
          <details className="rounded-xl border border-border-color bg-sidebar-bg"><summary className="min-h-11 cursor-pointer px-4 py-3 text-sm font-medium text-text-secondary">{language === 'de' ? 'Planname & Details' : 'Plan name & details'}</summary>
        <section className="rounded-2xl border border-border-color bg-sidebar-bg p-5">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <label className="block">
                <span className="text-sm font-semibold text-text-primary">{copy.schoolYearLabel}</span>
                <input
                  value={planLabelDraft}
                  onChange={(event) => setPlanLabelDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      savePlanLabel()
                    }
                  }}
                  maxLength={100}
                  placeholder={copy.schoolYearPlaceholder}
                  className="mt-2 min-h-11 w-full rounded-lg border border-border-color bg-chat-bg px-3 py-2 text-text-primary outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                />
              </label>
              <button
                type="button"
                onClick={savePlanLabel}
                disabled={planLabelDraft.trim() === (plan.schoolYearLabel ?? '')}
                className="mt-2 min-h-10 rounded-lg border border-border-color px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:border-sky-400 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-sky-950/30"
              >
                {copy.savePlanLabel}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary lg:justify-end">
              <span className="rounded-full border border-border-color px-3 py-1.5">{copy.revisionLabel(plan.revision)}</span>

              <span className="rounded-full border border-border-color px-3 py-1.5">{formatDate(asOf, language)}</span>
            </div>
          </div>
        </section>


          </details>
        </div>
        <div id="course-plan-section-preview" hidden={section !== 'preview'}>{sharedPreviewPanel}</div>
        <div id="course-plan-section-teaching" hidden={section !== 'teaching'} className="space-y-5">
          <h2 className="text-xl font-semibold text-text-primary">
            {language === 'de' ? 'Lernfortschritt' : 'Learning progress'}
          </h2>
          {learnerProgressPanel ?? (
            <p className="text-sm text-text-secondary">
              {language === 'de'
                ? 'Wähle eine lernende Person, um ihre gespeicherten Lernzielergebnisse anzuzeigen.'
                : 'Select a learner to view their saved learning-goal results.'}
            </p>
          )}
        </div>
      </div>
      <ConfirmModal isOpen={pendingDraftAction !== null} onClose={() => setPendingDraftAction(null)} onConfirm={() => {
        const action = pendingDraftAction
        setPendingDraftAction(null)
        action?.()
      }} title={language === 'de' ? 'Ungespeicherte Eingaben verwerfen?' : 'Discard unsaved changes?'} confirmText={language === 'de' ? 'Verwerfen und fortfahren' : 'Discard and continue'}>
        {language === 'de' ? 'Der gespeicherte Plan bleibt erhalten. Die noch nicht gespeicherten Eingaben werden verworfen.' : 'The saved plan is kept. Unsaved form changes will be discarded.'}
      </ConfirmModal>
    </main>
  )
}
