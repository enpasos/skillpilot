import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AlertTriangle, ArrowLeft, ChevronDown, CircleDot, Download, MoreHorizontal, Pencil, Plus, RotateCcw, Send, Trash2 } from 'lucide-react'

import type { UiGoal } from '../goalTypes'
import { COURSE_PLAN_FILE_KIND, TEACHER_COURSE_PLAN_STORAGE_KEY, type TeacherCoursePlan, type TeacherCoursePlanBlock } from '../coursePlanTypes'
import type { ToastKind } from '../hooks/useToast'
import type { LearnerLearningPlanBlock, LearnerLearningPlanDetail } from '../learnerLearningPlanTypes'
import {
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
import { openPlanTopics } from '../utils/coursePlanOpenTopics'
import { inPlanOrder, planBlockDates, planBlockGoalIds, planBlockKind, proposePlanDates, type PlanKind, type PlanRow } from '../utils/coursePlanRows'
import {
  hasActiveCoursePlanMilestoneScope,
  materializeLearnerLearningPlanCopy,
  type LearnerLearningPlanCopy,
} from '../utils/learnerCoursePlanPublication'
import {
  getLearnerLearningPlan,
  LEARNING_PLAN_NO_OPEN_GOALS,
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
import { CoursePlanBlockForm, type PlanBlockDraft } from './CoursePlanBlockForm'
import { CoursePlanOpenTopics } from './CoursePlanOpenTopics'
import { CoursePlanTimeline } from './CoursePlanTimeline'
import { CoursePlanTopicPicker } from './CoursePlanTopicPicker'
import { analyzeCoursePlanTaskCoverage, coursePlanTopicNames, normalizeCoursePlanTopicGoalIds, planBlocksInCourse, resolveCoursePlanTopicSelection, sectionOfTopics } from '../utils/coursePlanTopicSelection'
import './trainer/plan.css'

export type CoursePlanSection = 'plan' | 'preview'

interface CoursePlanPilotViewProps {
  classId: string
  /** The name of the plan for the learner as long as the teacher gives it none. */
  subjectName: string
  goals: ReadonlyMap<string, UiGoal>
  visibleChildrenByParent?: ReadonlyMap<string, readonly string[]>
  referenceGoals?: ReadonlyMap<string, UiGoal>
  /** Somebody with an own SkillPilot ID, to whom the plan can be given. */
  learnerId?: string
  learnerName?: string
  landscapeId?: string
  language: 'de' | 'en'
  /** The plans of all subjects are given together, above this one. */
  sharedActivationAvailable?: boolean
  sharedPreviewPanel?: ReactNode
  /** A topic or goal that the page of the learning goals hands over to be planned. */
  goalToPlan?: string
  onGoalToPlanTaken?: () => void
  section?: CoursePlanSection
  onSectionChange?: (section: CoursePlanSection) => void
  onLocalPlanChange?: () => void
  onDraftStateChange?: (hasUnsavedDraft: boolean) => void
  onNotify?: (kind: ToastKind, message: string) => void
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

const randomId = (prefix: string) => {
  const suffix = globalThis.crypto?.randomUUID?.()
    ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`
  return `${prefix}-${suffix}`
}

const emptyDraft = (kind: PlanKind, startDate: string, endDate: string, goalIds: string[] = []): PlanBlockDraft => ({ kind, goalIds, title: '', startDate, endDate, active: true })

const serializeDraft = (draft: PlanBlockDraft) => JSON.stringify(draft)

/** A question takes the keyboard when it opens. */
const takeFocus = (element: HTMLElement | null) => element?.focus()

const plannedGoals = (blocks: readonly TeacherCoursePlanBlock[], atomsByGoalId: ReadonlyMap<string, readonly string[]>) => (
  new Set(blocks.flatMap((block) => block.kind === 'learning' ? planBlockGoalIds(block).flatMap((id) => atomsByGoalId.get(id) ?? []) : []))
)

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
  subjectName,
  goals,
  visibleChildrenByParent,
  referenceGoals,
  learnerId,
  learnerName = '',
  landscapeId,
  language,
  sharedActivationAvailable = false,
  sharedPreviewPanel,
  goalToPlan,
  onGoalToPlanTaken,
  section: controlledSection,
  onSectionChange,
  onLocalPlanChange,
  onDraftStateChange,
  onNotify,
}: CoursePlanPilotViewProps) => {
  const copy = useMemo(() => getCoursePlanCopy(language, learnerName), [language, learnerName])
  const [localSection, setLocalSection] = useState<CoursePlanSection>('plan')
  const section = controlledSection ?? localSection
  const changeSection = (next: CoursePlanSection) => {
    setLocalSection(next)
    onSectionChange?.(next)
  }
  const moreActionsRef = useRef<HTMLDetailsElement | null>(null)
  const [asOf, setAsOf] = useState(() => berlinDateKey())
  const initial = useMemo(() => planForClass(classId, asOf), [asOf, classId])
  const [keptPlan, setPlan] = useState<TeacherCoursePlan | null>(initial.plan)
  // A plan can come from the same course with another level. Its sections are those of the present course.
  const plan = useMemo(() => keptPlan && { ...keptPlan, blocks: planBlocksInCourse(keptPlan.blocks, goals) }, [goals, keptPlan])
  const [storageInvalid, setStorageInvalid] = useState(initial.storageInvalid)
  const [planLabelDraft, setPlanLabelDraft] = useState(initial.plan?.schoolYearLabel ?? '')
  const [draft, setDraft] = useState<PlanBlockDraft>(() => emptyDraft('learning', asOf, asOf))
  const [draftBaseline, setDraftBaseline] = useState<string | null>(null)
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null)
  const [showBlockForm, setShowBlockForm] = useState(false)
  const [showTopicPicker, setShowTopicPicker] = useState(false)
  const [formError, setFormError] = useState('')
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [savedBlockId, setSavedBlockId] = useState<string | null>(null)
  const [learnerScope, setLearnerScope] = useState<Awaited<ReturnType<typeof fetchLearnerPlanningScope>> | null>(null)
  const [pendingDraftAction, setPendingDraftAction] = useState<(() => void) | null>(null)
  const [storedPlan, setStoredPlan] = useState<StoredPlanState>({ status: 'idle' })
  const [storedPlanRetry, setStoredPlanRetry] = useState(0)
  const [importingStoredPlan, setImportingStoredPlan] = useState(false)
  const [storedPlanRemoval, setStoredPlanRemoval] = useState<'idle' | 'confirm' | 'running'>('idle')
  const storedPlanImportRef = useRef<AbortController | null>(null)
  const [baselineLoadState, setBaselineLoadState] = useState<'idle' | 'loading' | 'error'>('idle')
  const [baselineRetry, setBaselineRetry] = useState(0)
  const [savingBlock, setSavingBlock] = useState(false)
  const [publicationState, setPublicationState] = useState<'idle' | 'checking' | 'saving'>('idle')
  const [publicationConfirmation, setPublicationConfirmation] = useState<PlanPublicationConfirmation | null>(null)
  const [publicationMessage, setPublicationMessage] = useState('')
  const [publicationError, setPublicationError] = useState('')
  const previousAsOfRef = useRef(asOf)
  const planRef = useRef(plan)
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

  // The same plan can be open in another tab of this browser. What is saved there is shown here, so no tab writes over the other.
  useEffect(() => {
    const follow = ({ key }: StorageEvent) => {
      const stored = key === TEACHER_COURSE_PLAN_STORAGE_KEY ? loadTeacherCoursePlan(classId).plan : null
      if (!stored || JSON.stringify(stored) === JSON.stringify(keptPlan)) return
      setPlan(stored)
      setPlanLabelDraft((typed) => typed.trim() === (keptPlan?.schoolYearLabel ?? '') ? stored.schoolYearLabel ?? '' : typed)
      // The open section has been removed there. What the teacher has changed in it becomes a new one.
      if (editingBlockId && !stored.blocks.some(({ id }) => id === editingBlockId)) {
        setEditingBlockId(null)
        setPendingDeleteId(null)
        if (!blockDraftDirty) {
          setShowBlockForm(false)
          setDraftBaseline(null)
        }
      }
      onLocalPlanChange?.()
    }
    window.addEventListener('storage', follow)
    return () => window.removeEventListener('storage', follow)
  }, [blockDraftDirty, classId, editingBlockId, keptPlan, onLocalPlanChange])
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
  const atomsByGoalId = useMemo(() => new Map([...goals.keys()].flatMap((id) => {
    const resolution = resolveAtomicGoalDescendants(id, goals, visibleChildrenByParent)
    return resolution.quality.status === 'complete' && resolution.atomicGoalIds.length > 0 ? [[id, resolution.atomicGoalIds] as const] : []
  })), [goals, visibleChildrenByParent])
  const topicGoals = useMemo(() => new Map([...goals].filter(([id]) => atomsByGoalId.has(id))), [atomsByGoalId, goals])
  // What can be planned: every goal of the course, and for somebody with an own ID only what is still open.
  const openScope = landscapeBaseline ?? learnerScope
  const plannableGoalIds = useMemo(() => {
    if (requiresLearnerBaseline && !openScope) return null
    const scope = openScope && new Set(openScope.scopeAtomicGoalIds), open = openScope && new Set(openScope.openAtomicGoalIds)
    return new Set([...atomsByGoalId].flatMap(([id, atoms]) => atoms.length === 1 && atoms[0] === id && (!scope || (scope.has(id) && open?.has(id))) ? [id] : []))
  }, [atomsByGoalId, openScope, requiresLearnerBaseline])
  const plannedGoalIds = useMemo(() => plannedGoals(plan?.blocks ?? [], atomsByGoalId), [atomsByGoalId, plan?.blocks])
  // The topics of the section that is open can be chosen again in it.
  const plannedElsewhere = useMemo(() => plannedGoals((plan?.blocks ?? []).filter(({ id }) => id !== editingBlockId), atomsByGoalId), [atomsByGoalId, editingBlockId, plan?.blocks])
  const topicChildren = useMemo(() => new Map(
    [...topicGoals.values()].map((goal) => [
      goal.id,
      (visibleChildrenByParent?.get(goal.id) ?? goal.contains).filter((id) => topicGoals.has(id)),
    ]),
  ), [topicGoals, visibleChildrenByParent])
  const titleOf = useMemo(() => coursePlanTopicNames(goals, topicChildren, (id) => referenceGoals?.get(id)?.title ?? copy.topicGone), [copy.topicGone, goals, referenceGoals, topicChildren])
  const selectedTopics = useMemo(() => resolveCoursePlanTopicSelection(
    draft.goalIds, topicGoals, topicChildren,
  ), [draft.goalIds, topicGoals, topicChildren])
  const openTopics = useMemo(() => plannableGoalIds ? openPlanTopics(goals, topicChildren, plannableGoalIds, plannedGoalIds) : [], [goals, plannableGoalIds, plannedGoalIds, topicChildren])
  /** The goals of a section that can be learned in it. Nobody knows them before the server has said what is open for the learner. */
  const learnableIn = (goalIds: readonly string[]) => {
    if (!plannableGoalIds) return undefined
    const atoms = resolveCoursePlanTopicSelection(goalIds, topicGoals, topicChildren).atomicGoalIds
    if (!openScope) return { open: atoms.length, total: atoms.length }
    const scope = new Set(openScope.scopeAtomicGoalIds), open = new Set(openScope.openAtomicGoalIds), inScope = atoms.filter((id) => scope.has(id))
    return { open: inScope.filter((id) => open.has(id)).length, total: inScope.length }
  }
  const countOf = (goals?: number) => goals === undefined ? '' : copy.goals(goals)

  const persist = (nextPlan: TeacherCoursePlan | null) => {
    if (!nextPlan) {
      onNotify?.('error', copy.saveFailed)
      return false
    }
    // What the teacher has written stays on the page, for example when the storage of this browser is full.
    if (!saveTeacherCoursePlan(nextPlan).ok) {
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
    const firstLearningBlock = inPlanOrder(plan.blocks).find((block) => block.kind === 'learning')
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

  // Before the first section is saved, the page shows what is open for the learner at the moment.
  useEffect(() => {
    if (!requiresLearnerBaseline || landscapeBaseline || !learnerId || !landscapeId) return
    const controller = new AbortController()
    void fetchLearnerPlanningScope({ learnerId, landscapeId, signal: controller.signal }).then(setLearnerScope, (error) => {
      if (!controller.signal.aborted) console.warn('Could not read the open learning goals', error)
    })
    return () => controller.abort()
  }, [landscapeBaseline, landscapeId, learnerId, requiresLearnerBaseline])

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

  /** The keyboard goes back to the menu that has opened the question. */
  const closePublicationQuestion = () => {
    setPublicationConfirmation(null)
    moreActionsRef.current?.querySelector('summary')?.focus()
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
      fallbackPlanLabel: subjectName,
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
      await saveLearnerLearningPlan(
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
      const successMessage = copy.publishSuccess
      closePublicationQuestion()
      setPublicationMessage(successMessage)
      onNotify?.('success', successMessage)
      onLocalPlanChange?.()
    } catch (error) {
      if (controller.signal.aborted || publicationRequestRef.current.token !== requestToken) return
      // The server names no reason in words. A conflict without a code of its own means another revision.
      const revisionConflict = error instanceof LearnerLearningPlanApiError
        && error.status === 409
        && !error.errorCode
      const noOpenGoals = error instanceof LearnerLearningPlanApiError
        && error.errorCode === LEARNING_PLAN_NO_OPEN_GOALS
      const message = revisionConflict
        ? copy.publishConflict
        : noOpenGoals
          ? copy.publishNoOpenGoals
          : copy.publishFailed
      if (!revisionConflict && !noOpenGoals) {
        console.warn('Could not publish learner cockpit plan', error)
      }
      closePublicationQuestion()
      setPublicationError(message)
      onNotify?.('error', message)
      if (revisionConflict) onLocalPlanChange?.()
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
      goOnAt()
      onNotify?.('success', copy.storedPlanRemoved)
      onLocalPlanChange?.()
    } catch (error) {
      const status = error instanceof LearnerLearningPlanApiError ? error.status : 0
      if (status === 404) {
        // Already gone: the result the teacher asked for.
        setStoredPlan({ status: 'none' })
        onLocalPlanChange?.()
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

  const prepareNewBlock = (goalId = '', kind: PlanKind = 'learning') => guardDraftReplacement(() => {
    if (goalId && plannableGoalIds && !atomsByGoalId.get(goalId)?.some((id) => plannableGoalIds.has(id))) return
    changeSection('plan')
    cancelPendingBlockSave()
    const count = goalId ? atomsByGoalId.get(goalId)?.filter((id) => plannableGoalIds?.has(id) !== false && !plannedGoalIds.has(id)).length ?? 0 : 0
    // A section follows the last one. A learning focus begins now, and two weeks are proposed for it.
    const isDay = kind === 'focus' || kind === 'date'
    const { start, end } = isDay ? proposePlanDates([], asOf) : proposePlanDates(plan?.blocks ?? [], asOf, { count, of: (id) => assignmentByBlockId.get(id)?.atomicGoalIds.length ?? 0 })
    const prepared = emptyDraft(kind, isDay ? end : start, end, goalId ? [goalId] : [])
    setDraft(prepared)
    setDraftBaseline(serializeDraft(prepared))
    setEditingBlockId(null)
    setFormError('')
    setPendingDeleteId(null)
    setShowBlockForm(true)
    setShowTopicPicker(!goalId && (kind === 'focus' || kind === 'learning'))
  })
  // A new section is added to the plan the learner already has, not to an empty plan beside it.
  const startNewBlock = (goalId = '', kind: PlanKind = 'learning') => {
    if (storedPlanEditable && !hasDraftSections) void editStoredPlan(() => prepareNewBlock(goalId, kind))
    else prepareNewBlock(goalId, kind)
  }
  const isStoredPlanPending = canPublishToLearner && !hasDraftSections && (storedPlan.status === 'idle' || storedPlan.status === 'loading')
  useEffect(() => {
    if (!goalToPlan || isStoredPlanPending) return
    onGoalToPlanTaken?.()
    startNewBlock(goalToPlan)
  // The goal is taken once, as soon as it is known which plan it belongs to.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goalToPlan, isStoredPlanPending])

  /** Where the keyboard goes on after the next picture of the page: at a section, or else where a new one begins. */
  const goOnAt = (placeId = 'course-plan-add') => requestAnimationFrame(() => {
    const place = document.getElementById(placeId)
    place?.focus({ preventScroll: true })
    place?.scrollIntoView({ block: 'nearest' })
  })
  const closeForm = (goOnWith = editingBlockId) => {
    goOnAt(goOnWith ? `course-plan-block-${goOnWith}` : undefined)
    cancelPendingBlockSave()
    setShowBlockForm(false)
    setDraftBaseline(null)
    setEditingBlockId(null)
    setPendingDeleteId(null)
    setFormError('')
  }
  const openBlock = (blockId: string) => guardDraftReplacement(() => {
    const block = plan?.blocks.find(({ id }) => id === blockId)
    if (!block || (showBlockForm && editingBlockId === blockId)) return closeForm()
    changeSection('plan')
    cancelPendingBlockSave()
    const { start, end } = planBlockDates(block), kind = planBlockKind(block)
    const nextDraft = {
      kind,
      goalIds: [...planBlockGoalIds(block)],
      title: kind === 'focus' && block.title === copy.focusDefaultTitle ? '' : block.title ?? '',
      startDate: start,
      endDate: end,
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
      setFormError(draft.kind === 'focus' || draft.kind === 'date' ? copy.missingDay : copy.missingDates)
      return
    }
    if (compareCoursePlanDates(draft.startDate, draft.endDate) === 1) {
      setFormError(copy.invalidDateRange)
      return
    }
    if (draft.kind === 'learning' || draft.kind === 'focus') {
      const resolution = draft.kind === 'learning' ? resolveCoursePlanTopicSelection(draft.goalIds, goals, visibleChildrenByParent) : selectedTopics
      const problem = !draft.goalIds.length ? draft.kind === 'learning' ? copy.missingGoal : copy.missingFocus
        : resolution.invalidGoalIds.length > 0 || resolution.atomicGoalIds.length === 0 ? copy.noPlannableGoals : ''
      if (problem) {
        setFormError(problem)
        setShowTopicPicker(true)
        return
      }
    }
    if (draft.kind === 'learning' && countCoursePlanWorkdaysInclusive(draft.startDate, draft.endDate) === 0) {
      setFormError(copy.noWorkday)
      return
    }
    if (draft.kind === 'date' && !draft.title.trim()) {
      setFormError(copy.missingTitle)
      return
    }

    const id = editingBlockId ?? randomId('course-plan-block')
    const title = draft.title.trim(), goalIds = normalizeCoursePlanTopicGoalIds(draft.goalIds, topicGoals, topicChildren)
    const state = draft.active ? {} : { active: false }
    const nextBlock: TeacherCoursePlanBlock = draft.kind === 'learning'
      ? {
          id,
          kind: 'learning',
          // One topic is the section's single goal; several become its list.
          goalId: draft.goalIds[0],
          ...(draft.goalIds.length > 1 ? { goalIds } : {}),
          ...(title ? { title } : {}),
          startDate: draft.startDate,
          endDate: draft.endDate,
          ...state,
        }
      : draft.kind === 'buffer'
        ? { id, kind: 'buffer', title: title || copy.kinds.buffer.title, startDate: draft.startDate, endDate: draft.endDate, ...state }
        : { id, kind: 'milestone', title: title || copy.focusDefaultTitle, goalIds: draft.kind === 'focus' ? goalIds : [], date: draft.startDate, ...state }
    const nextBlocks = editingBlockId
      ? plan.blocks.map((block) => block.id === editingBlockId ? nextBlock : block)
      : [...plan.blocks, nextBlock]
    let planningBaseline = plan.planningBaseline?.source === 'learner-planning-landscape-v1'
      ? plan.planningBaseline
      : undefined
    if (draft.kind === 'learning' && requiresLearnerBaseline && !planningBaseline) {
      if (!learnerId || !landscapeId) {
        setFormError(copy.blockNotSaved)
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
        setFormError(copy.blockNotSaved)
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
        // A section can hold many open goals and still stand at the wrong time.
        const order = validation?.quality.issues.find(({ code }) => code === 'CP-GOAL-PREREQUISITE-SCHEDULE'), goal = titleOf(order?.goalId ?? '')
        setFormError(!order ? copy.noPlannableGoals : order.blockId === id ? copy.planLater(goal) : copy.planEarlier(goal))
        return
      }
      const savedAssignment = validation.assignments.find(({ blockId }) => blockId === id)
      if (!savedAssignment || savedAssignment.atomicGoalIds.length === 0) {
        setFormError(copy.noPlannableGoals)
        return
      }
    }
    if (persist(revised)) {
      setSavedBlockId(id)
      closeForm(id)
    }
  }

  const removeBlock = (blockId: string) => {
    if (!plan) return
    if (pendingDeleteId !== blockId) {
      setPendingDeleteId(blockId)
      return
    }
    if (revise(plan.blocks.filter((block) => block.id !== blockId))) closeForm(null)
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
      if (showBlockForm) closeForm(null)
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
      exportKind: COURSE_PLAN_FILE_KIND,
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

  if (!plan || storageInvalid) return <section className="tr-plan-trouble" role="alert" data-testid="trainer-course-plan-view">
    <AlertTriangle size={20} aria-hidden="true" />
    <div><strong>{copy.planUnavailable}</strong><p>{copy.planUnavailableText}</p></div>
  </section>

  // A learning focus keeps the topics of a chosen section one by one. Here they carry its name again.
  const topicsOf = (goalIds: readonly string[]) => [sectionOfTopics(goalIds, atomsByGoalId) ?? goalIds].flat()
  const titleOfAll = (goalIds: readonly string[]) => {
    const [first = '', ...others] = topicsOf(goalIds)
    return others.length ? copy.andMore(titleOf(first), others.length) : titleOf(first)
  }
  const sizeOfFocus = (goalIds: readonly string[]) => {
    const { topicGoalIds, taskGoalIds } = analyzeCoursePlanTaskCoverage(goalIds, topicGoals, topicChildren, referenceGoals)
    return copy.focusSize(topicGoalIds.length, taskGoalIds.length)
  }
  const isResolved = (goalIds: readonly string[]) => goalIds.every((id) => atomsByGoalId.has(id))
  const issues = evaluation?.quality.status === 'invalid' ? evaluation.quality.issues : []
  const isTooEarly = issues.some(({ code }) => code === 'CP-GOAL-PREREQUISITE-SCHEDULE')
  const rowOf = (block: TeacherCoursePlanBlock | LearnerLearningPlanBlock, isStored = false): PlanRow => {
    const kind = planBlockKind(block), goalIds = planBlockGoalIds(block), assignment = assignmentByBlockId.get(block.id), issue = isStored ? undefined : issues.find(({ blockId }) => blockId === block.id)
    const ownTitle = kind === 'focus' && block.title === copy.focusDefaultTitle ? '' : block.title
    const size = kind === 'learning' ? isStored ? block.kind === 'learning' && 'atomicGoalIds' in block ? copy.goals(block.atomicGoalIds?.length ?? 0) : ''
      : isResolved(goalIds) ? countOf(assignment && !issues.length ? assignment.atomicGoalIds.length : learnableIn(goalIds)?.open) : copy.notCalculable
      : kind === 'focus' ? isResolved(goalIds) ? sizeOfFocus(goalIds) : isStored ? '' : copy.notCalculable
      : kind === 'buffer' && block.kind === 'buffer' ? copy.workdays(countCoursePlanWorkdaysInclusive(block.startDate, block.endDate) ?? 0) : ''
    const kindWord = copy.kinds[kind].title, title = ownTitle || (goalIds.length ? titleOfAll(goalIds) : kindWord)
    return {
      id: block.id, kind, title, ...planBlockDates(block), isActive: block.active !== false,
      details: [...(kind === 'learning' || title === kindWord ? [] : [kindWord]), size].filter(Boolean),
      note: assignment?.duplicateAtomicGoalIds.length ? copy.plannedBefore(assignment.duplicateAtomicGoalIds.length) : undefined,
      problem: !issue ? undefined : issue.code === 'CP-GOAL-PREREQUISITE-SCHEDULE' ? copy.tooEarly(titleOf(issue.goalId ?? '')) : issue.code === 'CP-WORKDAYS' ? copy.noWorkday : copy.notInCourse,
    }
  }

  const calculationUnavailable = !evaluation || evaluation.quality.status === 'invalid' || !evaluation.metrics
  const hasPlanBlocks = plan.blocks.length > 0, historyLength = plan.revisionHistory.length, isNewBlock = editingBlockId === null
  const publishDisabledReason = publicationState !== 'idle' ? '' : hasUnsavedDraft ? copy.publishDisabledUnsaved
    : calculationUnavailable ? copy.publishDisabledNotCalculable : !publicationPlanReady ? copy.publishDisabledNoLearningGoals : ''
  const draftGoals = draft.kind === 'learning' ? learnableIn(draft.goalIds) : undefined
  const draftWorkdays = draft.kind === 'learning' || draft.kind === 'buffer' ? countCoursePlanWorkdaysInclusive(draft.startDate, draft.endDate) : null
  const chooseKind = (kind: PlanKind) => {
    setDraft((current) => ({ ...current, kind, endDate: kind === 'focus' || kind === 'date' ? current.startDate : current.endDate }))
    setShowTopicPicker((kind === 'learning' || kind === 'focus') && !draft.goalIds.length)
    setFormError('')
  }
  const blockForm = showBlockForm && <CoursePlanBlockForm
    key={editingBlockId ?? 'new'}
    draft={draft}
    isNew={isNewBlock}
    copy={copy}
    topics={topicsOf(draft.goalIds).map(titleOf)}
    size={!draft.goalIds.length ? undefined : draft.kind !== 'learning' ? sizeOfFocus(draft.goalIds) : draftGoals && landscapeBaseline ? copy.openGoals(draftGoals.open, draftGoals.total) : countOf(draftGoals?.open)}
    pace={draftWorkdays ? copy.pace(draftWorkdays, draftGoals?.open ?? 0) : undefined}
    picker={<CoursePlanTopicPicker
      goals={topicGoals}
      referenceGoals={referenceGoals}
      visibleChildrenByParent={topicChildren}
      selectedGoalIds={draft.goalIds}
      plannedGoalIds={draft.kind === 'learning' ? plannedElsewhere : undefined}
      onChange={(goalIds) => {
        setDraft((current) => ({ ...current, goalIds }))
        setFormError('')
      }}
      variant={draft.kind === 'learning' ? 'learning' : 'focus'}
      language={language}
      disabled={savingBlock}
    />}
    isPicking={showTopicPicker}
    error={formError}
    isSaving={savingBlock}
    isBlocked={baselineLoadState === 'loading'}
    isRemovalAsked={pendingDeleteId !== null && pendingDeleteId === editingBlockId}
    onChange={(changed) => {
      setDraft((current) => ({ ...current, ...changed }))
      setFormError('')
    }}
    onKind={chooseKind}
    onPicking={setShowTopicPicker}
    onSave={() => void saveBlock()}
    onCancel={() => closeForm()}
    onRemove={editingBlockId === null ? undefined : () => removeBlock(editingBlockId)}
  />

  const openTopicsList = openTopics.length > 0 && <CoursePlanOpenTopics parts={openTopics} isBusy={importingStoredPlan} copy={copy} onPlan={startNewBlock} />
  const closeMenu = () => { if (moreActionsRef.current) moreActionsRef.current.open = false }

  return <section className="tr-planning" aria-label={copy.planning} data-testid="trainer-course-plan-view">
    <div id="course-plan-section-preview" hidden={section !== 'preview'} className="tr-planning">
      <button type="button" className="ls-back" onClick={() => changeSection('plan')}><ArrowLeft size={17} aria-hidden="true" />{copy.backToPlan}</button>
      {sharedPreviewPanel}
    </div>
    <div id="course-plan-section-plan" hidden={section !== 'plan'} className="tr-planning">
      <div className="tr-plan-bar">
        <button type="button" id="course-plan-add" className={sharedActivationAvailable ? 'ls-pill' : 'ls-next'} disabled={importingStoredPlan} onClick={() => startNewBlock()}><Plus size={18} aria-hidden="true" />{copy.addBlock}</button>
        <button type="button" className="ls-pill" disabled={importingStoredPlan} onClick={() => startNewBlock('', 'focus')}><CircleDot size={17} aria-hidden="true" />{copy.setFocus}</button>
        <p role="status" data-testid="course-plan-save-status" data-unsaved={hasUnsavedDraft || undefined}>
          {hasUnsavedDraft ? copy.unsaved : hasPlanBlocks && copy.saved}
        </p>
        {historyLength > 0 && <button type="button" className="ls-pill" aria-label={copy.undoLastChange} title={copy.undoLastChange} onClick={undoLastChange}><RotateCcw size={16} aria-hidden="true" /><span>{copy.undo}</span></button>}
        {(hasPlanBlocks || canPublishToLearner) && <details ref={moreActionsRef} className="tr-plan-more" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) closeMenu() }} onKeyDown={(event) => {
          if (event.key !== 'Escape' || !moreActionsRef.current?.open) return
          closeMenu()
          moreActionsRef.current.querySelector('summary')?.focus()
        }}>
          <summary className="ls-pill" aria-label={copy.moreActions}><MoreHorizontal size={19} aria-hidden="true" /></summary>
          <div className="ls-card">
            <button type="button" onClick={() => { closeMenu(); exportPlan() }}><Download size={17} aria-hidden="true" /><span>{copy.exportPlan}<small>{copy.exportHint}</small></span></button>
            {canPublishToLearner && <button
              type="button"
              disabled={!publicationPlanReady || hasUnsavedDraft || publicationState !== 'idle'}
              aria-describedby={publishDisabledReason ? 'course-plan-publish-disabled-reason' : undefined}
              onClick={() => { closeMenu(); void preparePublication() }}
            >
              <Send size={17} aria-hidden="true" />
              <span>{publicationState === 'checking' ? copy.publishPlanLoading : copy.publishPlanOnly}
                {publishDisabledReason && <small id="course-plan-publish-disabled-reason">{publishDisabledReason}</small>}</span>
            </button>}
          </div>
        </details>}
      </div>

      {!canPublishToLearner && <p className="ls-note">{copy.ownPlan}</p>}

      {publicationConfirmation && <section className="tr-plan-ask ls-card" aria-labelledby="course-plan-publication-title" data-testid="course-plan-publication-confirmation">
        <h3 ref={takeFocus} tabIndex={-1} id="course-plan-publication-title">{copy.publishConfirmTitle}</h3>
        <p>{copy.publishCopyBody}</p>
        <p><strong>{publicationConfirmation.existingPlan ? copy.publishReplaceBody : copy.publishNewBody}</strong></p>
        <p><small>
          {copy.publishBlocks(publicationConfirmation.copy.blocks.length)}{' · '}
          {publicationConfirmation.copy.atomicGoalCount === 0 && hasActiveCoursePlanMilestoneScope(publicationConfirmation.copy.blocks) ? copy.publishFocusOnly : copy.publishGoalCount(publicationConfirmation.copy.atomicGoalCount)}
        </small></p>
        <div className="tr-plan-end">
          <button type="button" className="ls-pill" onClick={() => { cancelPublication(); closePublicationQuestion() }} disabled={publicationState === 'saving'}>{copy.cancel}</button>
          <button type="button" className="ls-next" onClick={() => void confirmPublication()} aria-disabled={publicationState === 'saving' || undefined}>
            {publicationState === 'saving' ? copy.publishPlanSaving : publicationConfirmation.existingPlan ? copy.publishConfirmReplace : copy.publishConfirmNew}
          </button>
        </div>
      </section>}
      {publicationError && <p className="ls-error" role="alert">{publicationError}</p>}
      {publicationMessage && <p className="tr-plan-good" role="status">{publicationMessage}</p>}

      {calculationUnavailable && hasPlanBlocks && <div className="tr-plan-trouble" role="alert">
        <AlertTriangle size={20} aria-hidden="true" />
        <div>
          <strong>{copy.invalidTitle}</strong>
          <p>{needsLearnerBaseline ? baselineLoadState === 'loading' ? copy.planningScopeOnSave : copy.planningScopeLoadError : isTooEarly ? copy.prerequisiteSchedule : copy.invalidText}</p>
          {needsLearnerBaseline && baselineLoadState === 'error' && <button type="button" className="ls-pill" onClick={() => setBaselineRetry((current) => current + 1)}>{copy.retry}</button>}
        </div>
      </div>}

      {isNewBlock && blockForm && <div className="tr-plan-new ls-card">{blockForm}</div>}

      {hasPlanBlocks ? <CoursePlanTimeline rows={inPlanOrder(plan.blocks).map((block) => rowOf(block))} asOf={asOf} copy={copy} language={language} openId={showBlockForm ? editingBlockId : null} savedId={savedBlockId} onOpen={openBlock}>
        {!isNewBlock && blockForm}
      </CoursePlanTimeline>
        : storedPlan.status === 'loading' ? <p className="ls-opening" role="status">{copy.storedPlanLoading}</p>
        : storedPlan.status === 'found' ? <section className="tr-plan-stored" aria-labelledby="course-plan-stored-plan-title" data-testid="course-plan-stored-plan">
          <header>
            <div>
              <h3 id="course-plan-stored-plan-title">{copy.storedPlanTitle}</h3>
              <p>{storedPlan.plan.stale ? copy.storedPlanOutdated : storedPlanEditable && copy.storedPlanBody}</p>
            </div>
            {storedPlanEditable && <button type="button" className="ls-next" onClick={() => void editStoredPlan()} disabled={importingStoredPlan || storedPlanRemoval === 'running'}><Pencil size={16} aria-hidden="true" />{copy.storedPlanEdit}</button>}
            {storedPlanRemoval === 'idle' && <button type="button" id="course-plan-stored-remove" className="ls-pill" onClick={() => setStoredPlanRemoval('confirm')} disabled={importingStoredPlan}><Trash2 size={16} aria-hidden="true" />{copy.storedPlanRemove}</button>}
          </header>
          {storedPlanRemoval !== 'idle' && <div className="tr-plan-ask ls-card" role="alertdialog" aria-labelledby="course-plan-stored-plan-remove-title" aria-describedby="course-plan-stored-plan-remove-body" data-testid="course-plan-stored-plan-remove">
            <h4 ref={takeFocus} tabIndex={-1} id="course-plan-stored-plan-remove-title">{copy.storedPlanRemoveQuestion}</h4>
            <p id="course-plan-stored-plan-remove-body">
              {copy.storedPlanRemoveBody}
              {storedPlan.plan.blocks.some((block) => block.kind === 'learning' && block.unitAssignment) ? ` ${copy.storedPlanRemoveUnitAssignment}` : ''}
            </p>
            <div className="tr-plan-end">
              <button type="button" className="ls-pill" onClick={() => { setStoredPlanRemoval('idle'); goOnAt('course-plan-stored-remove') }} disabled={storedPlanRemoval === 'running'}>{copy.cancel}</button>
              <button type="button" className="ls-pill" data-removal onClick={() => void removeStoredPlan()} aria-disabled={storedPlanRemoval === 'running' || undefined}><Trash2 size={16} aria-hidden="true" />{copy.storedPlanRemoveConfirm}</button>
            </div>
          </div>}
          {!storedPlanEditable && <p className="tr-plan-trouble"><AlertTriangle size={18} aria-hidden="true" />{storedPlanObstacle === 'unit-assignment' ? copy.storedPlanHasUnitAssignment : copy.storedPlanNewPlanHint}</p>}
          <CoursePlanTimeline rows={inPlanOrder(storedPlan.plan.blocks).map((block) => rowOf(block, true))} asOf={asOf} copy={copy} language={language} />
        </section>
        : !showBlockForm && <section className="tr-plan-empty ls-card" data-testid="course-plan-empty-state">
          <div>
            <h3>{copy.emptyTitle}</h3>
            <p>{copy.emptyBody}</p>
            {storedPlan.status === 'error' && <p className="ls-error" role="alert">{copy.storedPlanLoadFailed} <button type="button" onClick={() => setStoredPlanRetry((current) => current + 1)}>{copy.retry}</button></p>}
          </div>
          <ol aria-hidden="true">{copy.emptyRows.map((name) => <li key={name}><span>{name}</span><i /></li>)}</ol>
          {openTopicsList}
        </section>}

      {hasPlanBlocks && openTopicsList && <details className="tr-plan-left ls-card" open={plan.blocks.length < 4}>
        <summary>{copy.leftOver}<small>{copy.leftOverText}</small><ChevronDown size={18} aria-hidden="true" /></summary>
        {openTopicsList}
      </details>}

      {/* Nobody but a learner with an own plan ever sees its name. */}
      {hasPlanBlocks && (canPublishToLearner || plan.schoolYearLabel) && <details className="ls-more">
        <summary>{copy.planName}{plan.schoolYearLabel && `: ${plan.schoolYearLabel}`}<ChevronDown size={16} aria-hidden="true" /></summary>
        <form className="tr-rename" onSubmit={(event) => { event.preventDefault(); savePlanLabel() }}>
          <input aria-label={copy.planName} value={planLabelDraft} maxLength={100} placeholder={copy.planNamePlaceholder} onChange={(event) => setPlanLabelDraft(event.target.value)} />
          <button type="submit" className="ls-pill" disabled={!planLabelDirty}>{copy.planNameSave}</button>
        </form>
      </details>}
    </div>

    <ConfirmModal isOpen={pendingDraftAction !== null} onClose={() => setPendingDraftAction(null)} onConfirm={() => {
      const action = pendingDraftAction
      setPendingDraftAction(null)
      action?.()
    }} title={copy.discardTitle} confirmText={copy.discardConfirm}>{copy.discardText}</ConfirmModal>
  </section>
}
