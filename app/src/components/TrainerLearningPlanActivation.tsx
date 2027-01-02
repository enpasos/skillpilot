import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, Check, Eye, Info, LoaderCircle, RotateCw, Send } from 'lucide-react'

import type { LandscapeEntry } from '../hooks/useLandscapes'
import type { ToastKind } from '../hooks/useToast'
import type { LearnerLearningPlanDetail, PreviewLearnerLearningPlansResponse } from '../learnerLearningPlanTypes'
import type { ClassSession } from '../trainerTypes'
import {
  activateLearnerLearningPlans,
  previewLearnerLearningPlans,
  LEARNING_PLAN_NO_OPEN_GOALS,
  LEARNING_PLAN_PREREQUISITE_SCHEDULE_CONFLICT,
  LearnerLearningPlanApiError,
} from '../utils/learnerLearningPlanApi'
import { berlinDateKey, millisecondsUntilNextBerlinDateBoundary } from '../utils/learnerLearningPlanReadModel'
import type { RuntimeCurriculumCatalogState } from '../utils/runtimeCurriculumCatalog'
import {
  isOutdatedStoredPlanReplay,
  learnerPlanCopyMatchesServer,
  loadTeacherLearningPlanActivation,
  storedPlanReplayKey,
  teacherLearningPlanActivationRequest,
  teacherLearningPlanDraftsMatch,
  teacherLearningPlanSubjectBlocksActivation,
  type TeacherLearningPlanActivationSubject,
} from '../utils/teacherLearningPlanActivation'
import { getExistingLearnerSubjectIds } from '../utils/existingLearnerClass'
import { hasActiveCoursePlanMilestoneScope } from '../utils/learnerCoursePlanPublication'
import { getTrainerActivationCopy } from '../utils/trainerActivationCopy'
import { SubjectSign } from './courseBox/SubjectSign'
import { subjectSign } from './courseBox/subjectSigns'
import { TrainerLearningPlanPreviewSummary } from './TrainerLearningPlanPreview'
import './trainer/plan.css'

interface TrainerLearningPlanActivationProps {
  classSession: ClassSession
  learnerId: string
  landscapeEntries: LandscapeEntry[]
  runtimeCatalogState: RuntimeCurriculumCatalogState
  language: 'de' | 'en'
  refreshToken: number
  hasUnsavedActiveDraft: boolean
  onSelectSubject: (landscapeId: string) => void
  onPreview?: () => void
  /** The preview is shown already. */
  isPreviewed?: boolean
  onNotify?: (kind: ToastKind, message: string) => void
}

interface ActivationSnapshot {
  context: unknown
  asOf: string
  subjects: TeacherLearningPlanActivationSubject[]
  allSubjects: TeacherLearningPlanActivationSubject[]
  preview: PreviewLearnerLearningPlansResponse
}

/**
 * Outdated stored plans the server refused when they were sent back unchanged, by stored revision.
 * Kept for the page's lifetime: asking the server again for the same revision would only repeat the
 * refusal.
 */
const refusedStoredPlanReplays = new Set<string>()

/** How long the page waits after a change of the plan before it asks the server again. */
const PAUSE_BEFORE_CHECK_MS = 600

const labelsOf = (subjects: readonly TeacherLearningPlanActivationSubject[]) => (
  subjects.map((subject) => subject.label).join(', ')
)

/** The server answered and said no; a timeout, a rate limit or a server fault says nothing about the plan. */
const isDefiniteRejection = (error: unknown) => error instanceof LearnerLearningPlanApiError
  && error.status >= 400
  && error.status < 500
  && error.status !== 408
  && error.status !== 429

/**
 * The one refusal a trainer can act on at once: every scheduled goal of a plan is already achieved.
 * The server names it by code; its error bodies carry no message text.
 */
const isNoOpenGoalsRejection = (error: unknown) => error instanceof LearnerLearningPlanApiError
  && error.errorCode === LEARNING_PLAN_NO_OPEN_GOALS

export const TrainerLearningPlanActivation = ({
  classSession,
  learnerId,
  landscapeEntries,
  runtimeCatalogState,
  language,
  refreshToken,
  hasUnsavedActiveDraft,
  onSelectSubject,
  onPreview,
  isPreviewed = false,
  onNotify,
}: TrainerLearningPlanActivationProps) => {
  const learnerName = classSession.students[0]?.name || classSession.name
  const copy = useMemo(() => getTrainerActivationCopy(language, learnerName), [language, learnerName])
  const [subjects, setSubjects] = useState<TeacherLearningPlanActivationSubject[]>([])
  const [followLearningPlans, setFollowLearningPlans] = useState(false)
  const [loadedContext, setLoadedContext] = useState<unknown>(null)
  const [checkedAsOf, setCheckedAsOf] = useState('')
  const [checkedRefreshToken, setCheckedRefreshToken] = useState(refreshToken)
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [reloadToken, setReloadToken] = useState(0)
  const [confirmation, setConfirmation] = useState<ActivationSnapshot | null>(null)
  const [activationState, setActivationState] = useState<'idle' | 'saving'>('idle')
  const [isPreparing, setIsPreparing] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  // Only re-renders after the module-level record of refused replays changed.
  const [, setRefusedReplayCount] = useState(refusedStoredPlanReplays.size)
  const loadRequestTokenRef = useRef(0)
  const seenRefreshTokenRef = useRef(refreshToken)
  const prepareInFlightRef = useRef(false)
  const activationInFlightRef = useRef(false)
  const activationRequestTokenRef = useRef(0)
  const prepareControllerRef = useRef<AbortController | null>(null)
  const activeContextRef = useRef<unknown>(null)
  const confirmationHeadingRef = useRef<HTMLHeadingElement>(null)
  const applyRef = useRef<HTMLButtonElement>(null)
  const hasUnsavedActiveDraftRef = useRef(hasUnsavedActiveDraft)
  hasUnsavedActiveDraftRef.current = hasUnsavedActiveDraft

  const subjectIds = useMemo(() => getExistingLearnerSubjectIds(
    classSession.personalConfig ?? {},
    landscapeEntries,
    classSession.rootLandscapeId,
  ), [classSession.personalConfig, classSession.rootLandscapeId, landscapeEntries])
  const subjectKey = subjectIds.join('\u0000')

  const context = useMemo(() => ({ classSession, learnerId, landscapeEntries, runtimeCatalogState, language }),
    [classSession, learnerId, landscapeEntries, runtimeCatalogState, language])
  activeContextRef.current = context
  const loadSubjects = useCallback((asOf: string, signal?: AbortSignal) => (
    loadTeacherLearningPlanActivation(context, asOf, signal)
  ), [context])

  useEffect(() => {
    const controller = new AbortController()
    const token = loadRequestTokenRef.current + 1
    loadRequestTokenRef.current = token
    setLoadState('loading')
    setActivationState('idle')
    setConfirmation(null)
    setMessage('')
    setError('')
    // Sections are often planned one after the other. Then the server is asked once, after the last of them.
    const pause = seenRefreshTokenRef.current === refreshToken ? 0 : PAUSE_BEFORE_CHECK_MS
    seenRefreshTokenRef.current = refreshToken
    const start = window.setTimeout(() => void loadSubjects(berlinDateKey(), controller.signal).then((snapshot) => {
      if (controller.signal.aborted || loadRequestTokenRef.current !== token) return
      setSubjects(snapshot.subjects)
      setFollowLearningPlans(snapshot.followLearningPlans)
      setLoadedContext(context)
      setCheckedAsOf(snapshot.asOf)
      setCheckedRefreshToken(refreshToken)
      setLoadState('ready')
    }).catch((loadError) => {
      if (controller.signal.aborted || loadRequestTokenRef.current !== token) return
      console.warn('Could not inspect shared teacher learning plans', loadError)
      setLoadState('error')
      if (loadError instanceof Error && loadError.message === 'learning-plan-subject-scope-changed') setError(copy.scopeChanged)
    }), pause)
    const timer = window.setTimeout(() => setReloadToken((value) => value + 1), millisecondsUntilNextBerlinDateBoundary())
    return () => {
      controller.abort()
      prepareControllerRef.current?.abort()
      loadRequestTokenRef.current += 1
      activationRequestTokenRef.current += 1
      prepareInFlightRef.current = false
      activationInFlightRef.current = false
      window.clearTimeout(start)
      window.clearTimeout(timer)
    }
  }, [context, copy.scopeChanged, loadSubjects, refreshToken, reloadToken, subjectKey])

  useEffect(() => {
    if (!hasUnsavedActiveDraft || !confirmation || activationState !== 'idle') return
    loadRequestTokenRef.current += 1
    prepareControllerRef.current?.abort()
    prepareInFlightRef.current = false
    setConfirmation(null)
    setMessage('')
    setError(copy.changed)
    setLoadState('ready')
  }, [activationState, confirmation, copy.changed, hasUnsavedActiveDraft])

  useEffect(() => {
    if (!confirmation || confirmation.context !== context || hasUnsavedActiveDraft) return
    confirmationHeadingRef.current?.scrollIntoView({ block: 'nearest' })
    confirmationHeadingRef.current?.focus({ preventScroll: true })
  }, [confirmation, context, hasUnsavedActiveDraft])

  const snapshotIsCurrent = loadedContext === context && checkedRefreshToken === refreshToken && checkedAsOf === berlinDateKey()
  const currentSubjects = snapshotIsCurrent ? subjects : []
  // While the plans are read again, the subjects stay where they are. Only a failed reading leaves nothing to show.
  const shownSubjects = snapshotIsCurrent || loadState !== 'error' ? subjects : []
  const isLeftOut = (subject: TeacherLearningPlanActivationSubject) => (
    isOutdatedStoredPlanReplay(subject) && refusedStoredPlanReplays.has(storedPlanReplayKey(subject))
  )
  const activatableSubjects = currentSubjects.filter((subject) => subject.copy !== null && !isLeftOut(subject))
  const blockingSubjects = currentSubjects.filter(teacherLearningPlanSubjectBlocksActivation)
  const unavailableSubjects = currentSubjects.filter((subject) => subject.status === 'unavailable')
  // Outdated stored plans that stay as they are until the subject gets a new plan.
  const outdatedSubjects = currentSubjects.filter((subject) => (
    subject.serverPlan?.stale === true && !subject.localPlan?.blocks.length
    && (subject.copy === null || isLeftOut(subject))
  ))
  // Same sections as the learner's plan, other learning goals under them: applying changes the learner's plan.
  const goalsChangedSubjects = activatableSubjects.filter((subject) => (
    subject.status === 'review-required' && subject.issue === 'projected-goals-changed'
  ))
  const hasBlockingPlan = blockingSubjects.length > 0
  const hasUnavailableState = loadState === 'error' || unavailableSubjects.length > 0
  const allCurrent = followLearningPlans && activatableSubjects.length > 0
    && !hasBlockingPlan && !hasUnavailableState
    && activatableSubjects.every((subject) => subject.status === 'current' || subject.status === 'cockpit-only')
  const hasActivePlans = followLearningPlans && currentSubjects.some((subject) => subject.serverPlan !== null)
  const activationDisabled = loadState !== 'ready'
    || activationState !== 'idle'
    || activatableSubjects.length === 0
    || hasBlockingPlan
    || hasUnavailableState
    || hasUnsavedActiveDraft
    || allCurrent
    || !snapshotIsCurrent

  const prepareActivation = async () => {
    if (
      activationDisabled
      || prepareInFlightRef.current
      || activationInFlightRef.current
      || hasUnsavedActiveDraftRef.current
    ) return
    prepareInFlightRef.current = true
    setIsPreparing(true)
    const controller = new AbortController()
    prepareControllerRef.current = controller
    const token = loadRequestTokenRef.current + 1
    loadRequestTokenRef.current = token
    const asOf = berlinDateKey()
    const superseded = () => controller.signal.aborted
      || loadRequestTokenRef.current !== token
      || activeContextRef.current !== context
    setLoadState('loading')
    setMessage('')
    setError('')
    let subjectsWereRead = false
    try {
      const snapshot = await loadSubjects(asOf, controller.signal)
      if (superseded()) return
      const latest = snapshot.subjects
      setSubjects(latest)
      setFollowLearningPlans(snapshot.followLearningPlans)
      setLoadedContext(context)
      setCheckedAsOf(asOf)
      setCheckedRefreshToken(refreshToken)
      subjectsWereRead = true
      let batch = latest.filter((subject) => subject.copy !== null && !isLeftOut(subject))
      if (
        hasUnsavedActiveDraftRef.current
        || berlinDateKey() !== asOf
        || batch.length === 0
        || latest.some(teacherLearningPlanSubjectBlocksActivation)
        || latest.some((subject) => subject.status === 'unavailable')
      ) {
        if (hasUnsavedActiveDraftRef.current) setError(copy.changed)
        else if (berlinDateKey() !== asOf) setError(copy.dayChanged)
        setLoadState('ready')
        return
      }
      const previewOf = (plans: readonly TeacherLearningPlanActivationSubject[]) => previewLearnerLearningPlans(
        learnerId, teacherLearningPlanActivationRequest(asOf, plans), { signal: controller.signal, language })
      let preview: PreviewLearnerLearningPlansResponse
      try {
        preview = await previewOf(batch)
      } catch (previewError) {
        // An outdated stored plan sent back unchanged is the one part of the batch nobody edited
        // here. When the server refuses the batch, the planning is tried without it: the server
        // lets an outdated plan stay out, and the other subjects must not wait for it.
        const replays = batch.filter(isOutdatedStoredPlanReplay)
        if (superseded() || !isDefiniteRejection(previewError) || replays.length === 0) throw previewError
        const others = batch.filter((subject) => !isOutdatedStoredPlanReplay(subject))
        if (others.length === 0) {
          replays.forEach((subject) => refusedStoredPlanReplays.add(storedPlanReplayKey(subject)))
          setRefusedReplayCount(refusedStoredPlanReplays.size)
          setLoadState('ready')
          return
        }
        preview = await previewOf(others)
        replays.forEach((subject) => refusedStoredPlanReplays.add(storedPlanReplayKey(subject)))
        setRefusedReplayCount(refusedStoredPlanReplays.size)
        batch = others
      }
      if (superseded()) return
      setLoadState('ready')
      if (hasUnsavedActiveDraftRef.current || !teacherLearningPlanDraftsMatch(latest)) {
        setError(copy.changed)
        return
      }
      if (berlinDateKey() !== asOf) { setError(copy.dayChanged); return }
      // Without the refused plan nothing may be left to apply.
      if (snapshot.followLearningPlans
        && batch.every((subject) => subject.status === 'current' || subject.status === 'cockpit-only')) return
      setConfirmation({ context, asOf, subjects: batch, allSubjects: latest, preview })
    } catch (loadError) {
      if (controller.signal.aborted || loadRequestTokenRef.current !== token) return
      console.warn('Could not prepare shared teacher learning plans', loadError)
      // A failed preview leaves the subject list as it was read; only a failed read hides it.
      setLoadState(subjectsWereRead ? 'ready' : 'error')
      setError(loadError instanceof LearnerLearningPlanApiError
        && loadError.errorCode === LEARNING_PLAN_PREREQUISITE_SCHEDULE_CONFLICT
        ? copy.prerequisiteScheduleConflict
        : loadError instanceof Error && loadError.message === 'learning-plan-subject-scope-changed'
          ? copy.scopeChanged
          : !subjectsWereRead
            ? ''
            : isNoOpenGoalsRejection(loadError)
              ? copy.noOpenGoals
              : isDefiniteRejection(loadError) ? copy.previewRejected : copy.previewUnavailable)
    } finally {
      if (loadRequestTokenRef.current === token) prepareInFlightRef.current = false
      setIsPreparing(prepareInFlightRef.current)
    }
  }

  /** The keyboard goes back to the button that has opened the question. */
  const closeConfirmation = () => {
    setConfirmation(null)
    applyRef.current?.focus()
  }

  const confirmActivation = async () => {
    if (
      !confirmation
      || confirmation.context !== context
      || !snapshotIsCurrent
      || activationState !== 'idle'
      || activationInFlightRef.current
      || hasUnsavedActiveDraftRef.current
    ) {
      if (confirmation && hasUnsavedActiveDraftRef.current) {
        closeConfirmation()
        setError(copy.changed)
      }
      return
    }
    if (confirmation.asOf !== berlinDateKey()) {
      closeConfirmation()
      setError(copy.dayChanged)
      setReloadToken((current) => current + 1)
      return
    }
    const changed = !teacherLearningPlanDraftsMatch(confirmation.allSubjects)
    if (changed) {
      closeConfirmation()
      setError(copy.changed)
      return
    }

    activationInFlightRef.current = true
    const token = activationRequestTokenRef.current + 1
    activationRequestTokenRef.current = token
    setActivationState('saving')
    setMessage('')
    setError('')
    try {
      const response = await activateLearnerLearningPlans(learnerId,
        teacherLearningPlanActivationRequest(confirmation.asOf, confirmation.subjects))
      if (activationRequestTokenRef.current !== token || activeContextRef.current !== context) return
      const responseByLandscape = new Map(
        response.plans.map((plan) => [plan.landscapeId, plan]),
      )
      const selectedPlan = response.selectedLandscapeId
        ? responseByLandscape.get(response.selectedLandscapeId)
        : null
      const selectedScopeGoalIds = selectedPlan?.learningScope === undefined
        ? selectedPlan?.blocks.flatMap((block) => (
          block.kind === 'learning' && block.active !== false ? block.atomicGoalIds ?? [] : []
        )) ?? []
        : selectedPlan.learningScope?.goalIds ?? []
      const responseSelectionIsCoherent = response.activeGoalId
        ? Boolean(
            response.selectedPlanId
            && response.selectedLandscapeId
            && response.focusGoalId
            && selectedPlan
            && selectedPlan.planId === response.selectedPlanId
            && selectedScopeGoalIds.includes(response.activeGoalId!),
          )
        : response.selectedPlanId === null
          && response.selectedLandscapeId === null
          && response.focusGoalId === null
      const responseMatchesWholeBatch = response.asOf === confirmation.asOf
        && response.plans.length === confirmation.subjects.length
        && responseSelectionIsCoherent
        && confirmation.subjects.every((subject) => {
          const savedPlan = responseByLandscape.get(subject.landscapeId)
          return Boolean(
            savedPlan
            && subject.copy
            && !savedPlan.stale
            && learnerPlanCopyMatchesServer(subject.copy, savedPlan),
          )
        })
      if (!responseMatchesWholeBatch) {
        throw new Error('incomplete-learning-plan-activation-response')
      }
      const successMessage = response.activeGoalId
        ? copy.successStarted(confirmation.subjects.length)
        : copy.successIdle(confirmation.subjects.length)
      closeConfirmation()
      setFollowLearningPlans(true)
      setMessage(successMessage)
      onNotify?.('success', successMessage)
      const serverByLandscape = responseByLandscape as Map<string, LearnerLearningPlanDetail>
      setSubjects((current) => current.map((subject) => {
        const serverPlan = serverByLandscape.get(subject.landscapeId)
        if (!serverPlan || !subject.copy) return subject
        return {
          ...subject,
          serverPlan,
          expectedRevision: serverPlan.revision,
          status: serverPlan.stale || !learnerPlanCopyMatchesServer(subject.copy, serverPlan)
            ? 'update-required'
            : subject.activationSource === 'server'
              ? 'cockpit-only'
              : 'current',
        }
      }))
    } catch (activationError) {
      if (activationRequestTokenRef.current !== token || activeContextRef.current !== context) return
      console.warn('Could not activate shared teacher learning plans', activationError)
      closeConfirmation()
      const failureMessage = activationError instanceof LearnerLearningPlanApiError
        && activationError.errorCode === LEARNING_PLAN_PREREQUISITE_SCHEDULE_CONFLICT
        ? copy.prerequisiteScheduleConflict
        : isDefiniteRejection(activationError)
          ? copy.rejected
          : copy.outcomeUnknown
      setError(failureMessage)
      onNotify?.('error', failureMessage)
    } finally {
      if (activationRequestTokenRef.current === token) {
        activationInFlightRef.current = false
        setActivationState('idle')
      }
    }
  }

  // One statement at a time: what happened last, else what keeps the planning from being applied,
  // else what stays out of it.
  const obstacle = loadState === 'error'
    ? copy.loadFailed
    : unavailableSubjects.length > 0
      ? copy.subjectUnavailable(labelsOf(unavailableSubjects))
      : hasUnsavedActiveDraft
        ? copy.unsaved
        : hasBlockingPlan
          ? copy.blocked(labelsOf(blockingSubjects))
          : ''
  const notice = outdatedSubjects.length > 0
    ? copy.outdated(labelsOf(outdatedSubjects))
    : goalsChangedSubjects.length > 0
      ? copy.goalsChanged(labelsOf(goalsChangedSubjects))
      : activatableSubjects.length === 0 ? copy.noPlans : ''
  const explanation = error ? '' : obstacle || notice
  const explanationIsAlert = Boolean(obstacle) && (loadState === 'error' || unavailableSubjects.length > 0)
  const isBusy = loadState === 'loading' || activationState === 'saving'
  const showPaused = loadState === 'ready' && !followLearningPlans
    && currentSubjects.some((subject) => subject.serverPlan)

  return <section className="tr-activation ls-card" aria-labelledby="trainer-learning-plan-activation-title" data-testid="trainer-learning-plan-activation">
    <div className="tr-activation-head">
      <h3 id="trainer-learning-plan-activation-title" className={subjectIds.length > 1 ? undefined : 'sr-only'}>{copy.title}</h3>
      {loadState === 'loading' && <p role="status" className={shownSubjects.length ? 'sr-only' : undefined}><LoaderCircle size={16} className="animate-spin" aria-hidden="true" />{copy.loading}</p>}
      {shownSubjects.length > 0 && <ul aria-label={copy.listLabel} aria-busy={loadState === 'loading'}>
        {shownSubjects.map((subject) => {
          const { look, sign } = subjectSign(subject.landscapeId, subject.label)
          return <li key={subject.landscapeId}>
            <button type="button" data-look={look} data-status={subject.status} aria-label={`${copy.edit}: ${subject.label}`} aria-describedby={`plan-${subject.landscapeId} focus-${subject.landscapeId}`} aria-pressed={subject.landscapeId === classSession.landscapeId} disabled={activationState === 'saving'} onClick={() => onSelectSubject(subject.landscapeId)}>
              <span className="lum-course-sign"><SubjectSign sign={sign} size={18} /></span>
              <span>
                <strong>{subject.label}</strong>
                <small id={`plan-${subject.landscapeId}`}>{subject.status === 'review-required' && subject.issue === 'server-plan-stale' ? copy.curriculumReview : copy.status[subject.status]}</small>
                {subject.copy?.atomicGoalCount === 0 && hasActiveCoursePlanMilestoneScope(subject.copy.blocks) && <small id={`focus-${subject.landscapeId}`}>{copy.focusWithoutSchedule}</small>}
              </span>
            </button>
          </li>
        })}
      </ul>}
      {/* A button that rests keeps the keyboard, see `aria-disabled`. */}
      {(loadState !== 'loading' || shownSubjects.length > 0 || reloadToken > 0) && <button type="button" className="tr-again" aria-label={copy.retry} title={copy.retry} aria-disabled={isBusy || undefined} onClick={() => { if (!isBusy) setReloadToken((current) => current + 1) }}><RotateCw size={16} className={loadState === 'loading' ? 'animate-spin' : undefined} aria-hidden="true" /></button>}
    </div>
    <div className="tr-actions">
      {onPreview && <button type="button" className="ls-pill" aria-pressed={isPreviewed} disabled={activationState === 'saving' || (!isPreviewed && !activatableSubjects.length)} onClick={onPreview}><Eye size={17} aria-hidden="true" />{copy.preview}</button>}
      <button ref={applyRef} type="button" className="ls-next" aria-describedby={explanation ? 'trainer-learning-plan-activation-explanation' : undefined} aria-disabled={activationDisabled || undefined} data-done={allCurrent || undefined} onClick={() => void prepareActivation()}>
        {isPreparing ? <LoaderCircle size={17} className="animate-spin" aria-hidden="true" /> : allCurrent ? <Check size={17} aria-hidden="true" /> : <Send size={17} aria-hidden="true" />}
        {isPreparing ? copy.checking : allCurrent ? copy.current : hasActivePlans ? copy.update : copy.activate}
      </button>
    </div>
    {(isPreparing || activationState === 'saving') && <p className="ls-note tr-late" role="status">{copy.takesLong}</p>}
    {showPaused && <p className="ls-note">{copy.paused}</p>}
    {explanation && loadState !== 'loading' && <p id="trainer-learning-plan-activation-explanation" className="tr-activation-note" role={explanationIsAlert ? 'alert' : undefined}>
      {obstacle ? <AlertTriangle size={17} aria-hidden="true" /> : <Info size={17} aria-hidden="true" />}{explanation}
    </p>}
    {confirmation && snapshotIsCurrent && confirmation.context === context && confirmation.asOf === berlinDateKey() && <div className="tr-plan-ask ls-card" data-testid="trainer-learning-plan-activation-confirmation">
      <h4 ref={confirmationHeadingRef} tabIndex={-1}>{copy.confirmTitle}</h4>
      <p>{copy.confirmBody}</p>
      <TrainerLearningPlanPreviewSummary preview={confirmation.preview} subjects={confirmation.subjects} language={language} compact />
      <div className="tr-plan-end">
        <button type="button" className="ls-pill" disabled={activationState === 'saving'} onClick={closeConfirmation}>{copy.cancel}</button>
        <button type="button" className="ls-next" aria-disabled={activationState === 'saving' || undefined} onClick={() => void confirmActivation()}>{activationState === 'saving' ? copy.saving : copy.confirm}</button>
      </div>
    </div>}
    {error && <p className="ls-error" role="alert">{error}</p>}
    {message && <p className="tr-plan-good" role="status">{message}</p>}
  </section>
}
