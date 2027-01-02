import React, { useState } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { TermsAcceptance } from './TermsAcceptance'
import { CurriculumDropdown, type LandscapeSummary } from './CurriculumDropdown'
import { ChatGptDesktopStart } from './ChatGptDesktopStart'
import { chatGptDirectoryUrl } from '../coachVariants/openAiMcp/directory'
import { GeminiStart } from './GeminiStart'
import { PersonalCurriculumEditor } from './PersonalCurriculumEditor'
import { SkillpilotIdFilePasswordDialog } from './SkillpilotIdFilePasswordDialog'
import { LearnerDataManagementDialog } from './LearnerDataManagementDialog'
import { ArrowLeft, ArrowRight, Layers, LoaderCircle, School, Compass, ExternalLink, KeyRound, Bot, Plus } from 'lucide-react'
import { asksForCurriculumChoice, courseOfAddress, schoolLevels, schoolSubjectTitle, startPageCourses } from '../utils/publicLearningMap'

type Role = 'learner' | 'trainer' | 'explorer'
type ClaudeActionState = 'idle' | 'opening-setup' | 'setup-opened' | 'launching' | 'launched' | 'fallback' | 'failed'
type CoachProvider = 'claude' | 'chatgpt-desktop' | 'gemini'
type SkillpilotIdFileStatus = 'idle' | 'loading' | 'loaded' | 'saved' | 'load-failed' | 'save-failed'
/** What went wrong. The words follow the language that is shown. */
type SetupError = 'notFound' | 'resume' | 'check' | 'create' | 'curriculum'

interface SessionSetupProps {
  role: Role | null
  setRole: (r: Role | null) => void
  skillpilotId: string
  setSkillpilotId: (id: string) => void
  onStart: (id: string, landscapeId?: string, role?: Role, goalId?: string) => void
}

import { useTranslation } from '../hooks/useTranslation'
import { useLanguage } from '../contexts/LanguageContext'
import { PublicLandingPanels } from './PublicLandingPanels'
import { PublicLandingFooter } from './PublicLandingFooter'
import { StartPageBar } from './StartPageBar'
import {
  hasAcceptedCurrentTerms,
} from '../utils/legalTermsAcceptance'
import { prepareOrdinaryChatGptStart } from '../coachVariants/openAiMcp/ordinaryStart'
import { requestGeminiV1Start } from '../coachVariants/geminiV1/request'
import { getGeminiV1Copy } from '../coachVariants/geminiV1/copy'
import {
  getSafeClaudePluginSetupUrl,
  getSafeClaudeWebUrl,
  requestClaudeLaunch,
  requestClaudePluginSetupStart,
} from '../utils/claudeCoach'
import { createSynchronousInFlightGuard } from '../utils/synchronousInFlightGuard'
import {
  decryptSkillpilotIdFileContent,
  encryptSkillpilotIdFileContent,
  MAX_SKILLPILOT_ID_FILE_SIZE,
  parseSkillpilotIdFileEnvelope,
  SKILLPILOT_ID_FILE_NAME,
} from '../utils/skillpilotIdFile'
import { formatSkillpilotIdSummary, sanitizeSkillpilotId, type SkillpilotIdSource } from '../utils/skillpilotId'
import {
  isSkillpilotIdRemembered,
  noteNewSkillpilotId,
  readActiveSkillpilotId,
  readUnseenSkillpilotId,
  settleNewSkillpilotId,
  storeActiveSkillpilotId,
} from '../utils/skillpilotIdBrowserStorage'
import { readCompletionAssessmentStart } from '../utils/levelCompletionApi'
import { isTrainerRoute } from '../utils/rootRoutePolicy'
import {
  clearDeletedLearnerBrowserState,
  LearnerDataApiError,
  requestLearnerDeletion,
  requestLearnerResume,
  requestLearnerRetention,
  type LearnerRetentionStatus,
} from '../utils/learnerDataManagement'
import { getLearnerDataManagementCopy } from '../utils/learnerDataManagementCopy'
import { usePersonalCurriculumEditor } from '../hooks/usePersonalCurriculumEditor'
import { PersonalizationApiError } from '../utils/personalCurriculumEditorApi'
import {
  getLearnerPathToken,
  getLearnerSelectedLandscapeId,
  normalizeLearnerLandscapeId,
} from '../utils/learnerProfile'
import type { CurriculumQualityFilter } from '../utils/curriculumQualityTrafficLight'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../utils/curriculumDisplay'
import { afterStep, changeableQuestions, courseFromMap, courseQuestion, isSameWish, isWishSettled, levelAnswers, nextWishStep, onStored, openWish, pageQuestion, questionOptions, wishOf, withAnswer, type CourseWish, type StoredCourse } from '../utils/courseWish'
import { listNames } from '../utils/filterLabels'
import { answersOf, isCurriculumGone, isQuestionView, keepWaitingAnswer, learningStartView, readHistoryState, readWaitingAnswer, toHistoryState, type LearningStartEntry } from '../utils/learningStart'
import { getLearningStartCopy } from '../utils/learningStartCopy'
import { getPersonalizationOptionLabel } from '../utils/personalCurriculumOptionLabel'
import { LEVEL_SIGNS } from './courseBox/courseSigns'
import { subjectSign } from './courseBox/subjectSigns'
import { ChoiceQuestion, CoursesQuestion, LandQuestion, LevelsQuestion, SubjectQuestion } from './learningStart/CourseQuestions'
import { NextStepCard, OfferedCourseBox, OwnCourseBox } from './learningStart/OwnCourse'
import { curriculumCard, ownCourseCards } from './learningStart/ownCourseCards'
import { Question } from './learningStart/Question'
import { KnownSkillpilotId, SkillpilotIdEntry } from './learningStart/SkillpilotIdEntry'
import { SkillpilotIdKey } from './learningStart/SkillpilotIdKey'
import { StartPath } from './learningStart/StartPath'
import { useKeptCurricula } from './learningStart/useKeptCurricula'
import { useNextStep } from './learningStart/useNextStep'
import './learningStart/learningStart.css'

const isSchool = (course: CourseWish | undefined) => course?.curriculumId === CANONICAL_GYMNASIUM_ROOT_ID
/** The mark of answers that have been taken, or given in vain. They count in no later change, see `LearningStartEntry.of`. */
const TAKEN = '-'
/** The learner has just answered, and no call has followed yet. */
const ANSWERED = 'answered'
const hasBox = (subjectId: string) => startPageCourses('de').some(({ landscapeId, level }) => level === 'school' && landscapeId === subjectId)

/** „Andere Curricula“ below the boxes. What has a box, and the Gymnasium with its own entrance, is not offered twice. */
const withoutStartPageCourses = (options: LandscapeSummary[]) => {
  const boxes = startPageCourses('de')
  return boxes.length ? options.filter(({ curriculumId }) => curriculumId !== CANONICAL_GYMNASIUM_ROOT_ID
    && !boxes.some(({ landscapeId }) => landscapeId === curriculumId)) : options
}

export const SessionSetup: React.FC<SessionSetupProps> = ({ role, setRole, skillpilotId, setSkillpilotId, onStart }) => {
  const t = useTranslation()
  const { language } = useLanguage()
  const copy = getLearningStartCopy(language)
  const learnerDataManagementCopy = getLearnerDataManagementCopy(language === 'en' ? 'en' : 'de')
  /** The curriculum in the list of all curricula. Choosing it there stores nothing. */
  const [selectedLandscapeId, setSelectedLandscapeId] = useState('')
  const [selectedCurriculumTitle, setSelectedCurriculumTitle] = useState('')
  /** The stored curriculum of the learner. */
  const [learnerLandscapeId, setLearnerLandscapeId] = useState('')
  const [curriculumSaving, setCurriculumSaving] = useState(false)
  // The learning start offers at least machine-checked curricula; weaker ones need a deliberate choice.
  const [curriculumQualityFilter, setCurriculumQualityFilter] =
    useState<CurriculumQualityFilter>('machine_qa')
  const curriculumSelectionRequestRef = React.useRef(0)
  const learnerCheckRequestRef = React.useRef(0)
  const idAcquisitionRequestRef = React.useRef(0)
  const idAcquisitionInFlightRef = React.useRef(createSynchronousInFlightGuard())
  const idCreationRef = React.useRef<Promise<string> | null>(null)
  const learnerDeletionInFlightRef = React.useRef(createSynchronousInFlightGuard())
  const resetTransientSetupStateRef = React.useRef<(clearSkillpilotId?: boolean) => void>(() => undefined)
  const location = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  const isCoachEntry = new URLSearchParams(location.search).get('start') === 'coach'
  const choosesCurriculum = asksForCurriculumChoice(location.search)
  // „Kurse planen“ and every link into the teacher area lead here until the terms are accepted.
  const opensTrainer = isTrainerRoute(location.pathname)
  const completionChoice = React.useMemo(() => {
    try { return { intent: readCompletionAssessmentStart(location.search), invalid: false } }
    catch { return { intent: null, invalid: true } }
  }, [location.search])
  const completionChoiceRequested = completionChoice.intent !== null || completionChoice.invalid
  const search = new URLSearchParams(location.search)
  const completionRouteRequested = completionChoiceRequested || search.has('completionRoute')
  const requestedCoach = search.get('coach')
  const desktopBetaRequested = requestedCoach === 'chatgpt-desktop' || search.get('chatgptTest') === '1'
  const chatGptMode = completionRouteRequested || desktopBetaRequested ? 'desktop'
    : chatGptDirectoryUrl ? 'directory'
    : requestedCoach === 'chatgpt-mobile-test' ? 'mobile-test' : 'desktop'
  const chatGptLabel = chatGptMode === 'directory' ? t.startPage.login.chatGptDirectory
    : chatGptMode === 'mobile-test' ? t.startPage.login.chatGptMobileTest : null
  const [coachProvider, setCoachProvider] = useState<CoachProvider>(() => {
    if (completionRouteRequested) return 'claude'
    if (requestedCoach === 'gemini') return 'gemini'
    return desktopBetaRequested || requestedCoach === 'chatgpt-mobile-test' || (chatGptMode === 'directory' && requestedCoach === 'chatgpt')
      ? 'chatgpt-desktop' : 'claude'
  })
  React.useEffect(() => {
    if (completionRouteRequested && coachProvider !== 'claude') setCoachProvider('claude')
  }, [coachProvider, completionRouteRequested])

  React.useEffect(() => {
    const params = new URLSearchParams(location.search)
    const deepLinkGoal = params.get('goal') || params.get('g') || getLearnerPathToken(location.pathname)
    if (deepLinkGoal && role !== 'learner') {
      setRole('learner')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<SetupError | null>(null)
  const [hasCheckedId, setHasCheckedId] = useState(false)
  const [validatedLearnerId, setValidatedLearnerId] = useState('')
  const [isDataManagementOpen, setIsDataManagementOpen] = useState(false)
  const [learnerRetention, setLearnerRetention] = useState<LearnerRetentionStatus | null>(null)
  const [learnerRetentionLoading, setLearnerRetentionLoading] = useState(false)
  const [learnerRetentionError, setLearnerRetentionError] = useState<'missing' | 'failed' | null>(null)
  const [learnerDeleteBusy, setLearnerDeleteBusy] = useState(false)
  const [learnerDeleteError, setLearnerDeleteError] = useState<'missing' | 'failed' | null>(null)

  const [skillpilotIdFileStatus, setSkillpilotIdFileStatus] = useState<SkillpilotIdFileStatus>('idle')
  const [skillpilotIdFileDialogMode, setSkillpilotIdFileDialogMode] = useState<'save' | 'load' | null>(null)
  const [skillpilotIdFileDialogBusy, setSkillpilotIdFileDialogBusy] = useState(false)
  const [skillpilotIdFileDialogError, setSkillpilotIdFileDialogError] = useState('')
  const [pendingSkillpilotIdFile, setPendingSkillpilotIdFile] = useState<{
    name: string
    content: string
  } | null>(null)
  const [skillpilotIdSource, setSkillpilotIdSource] = useState<SkillpilotIdSource>(() => (
    sanitizeSkillpilotId(skillpilotId) ? 'existing' : null
  ))
  const [unseenSkillpilotId, setUnseenSkillpilotId] = useState(() => readUnseenSkillpilotId(window.sessionStorage))
  const [rememberNewId, setRememberNewId] = useState(false)
  // The learner's own choice between "secure" (ID stays with this tab) and
  // "convenient" (this browser remembers it). An ID the browser already holds
  // starts as remembered; any other ID starts secure.
  const [rememberId, setRememberId] = useState(() => {
    try {
      return isSkillpilotIdRemembered(window.localStorage, skillpilotId)
    } catch {
      return false
    }
  })
  // The access that the learner start opens without a further click: the one this browser remembers, or the one that
  // this tab already has when a link or a reload opens the way. Another ID in the field waits for its own click.
  const [autoResumeLearnerId, setAutoResumeLearnerId] = useState(() => (
    isCoachEntry ? sanitizeSkillpilotId(skillpilotId) : ''
  ))
  const [termsAccepted, setTermsAccepted] = useState(() => (
    hasAcceptedCurrentTerms(window.localStorage)
  ))
  const [claudeActionState, setClaudeActionState] = useState<ClaudeActionState>('idle')
  const [claudeInstallFallbackUrl, setClaudeInstallFallbackUrl] = useState<string | null>(null)
  const [completionLaunchFailed, setCompletionLaunchFailed] = useState(false)
  const claudeActionRequestRef = React.useRef(0)
  const claudeLaunchInFlightRef = React.useRef(createSynchronousInFlightGuard())
  const claudeActionLoading = claudeActionState === 'opening-setup'
    || claudeActionState === 'launching'
  const sanitizedLearnerId = sanitizeSkillpilotId(skillpilotId)

  // The way into learning. Every answer adds an entry to the browser history, so the browser's own way back leads to the
  // question before. Going back only shows: a call that stores something follows an answer, never a look back.
  const entry = readHistoryState(location.state)
  const learnerConfirmed = hasCheckedId && !!sanitizedLearnerId && validatedLearnerId === sanitizedLearnerId
  /** The server could not say whether it knows the ID. It has to be asked again before anything else. */
  const unopened = !!sanitizedLearnerId && !learnerConfirmed && !!error && error !== 'notFound' && error !== 'create'
  /** A new ID that the learner has asked for and not gone on with. The present one stays active until then. */
  const offeredId = unseenSkillpilotId !== sanitizedLearnerId ? unseenSkillpilotId : ''
  /** The last answer until the server has taken it. It stays with the tab, so neither a reload nor a failed call loses it. */
  const [waiting, setWaiting] = useState(readWaitingAnswer)
  React.useEffect(() => keepWaitingAnswer(waiting), [waiting])
  const [lastCall, setLastCall] = useState('')
  const addressWish = React.useMemo(() => courseOfAddress(location.search), [location.search])
  const personalCurriculumEditorEnabled =
    isCoachEntry && role === 'learner' && learnerConfirmed && !!learnerLandscapeId && !curriculumSaving
  const personalCurriculumEditor = usePersonalCurriculumEditor({
    skillpilotId: sanitizedLearnerId,
    enabled: personalCurriculumEditorEnabled,
  })
  const { plan } = personalCurriculumEditor
  const storedWish = plan ? wishOf(plan, learnerLandscapeId) : undefined
  const setupComplete = plan?.stage === 'COMPLETE'
  // Another curriculum does not take this one away: the server keeps the setup of each, and the learner goes back with one click.
  const keptCurricula = useKeptCurricula(learnerConfirmed ? sanitizedLearnerId : '', learnerLandscapeId)
  const keptCourses = (keptCurricula.kept ?? []).map((kept): StoredCourse => ({ plan: kept.plan, wish: wishOf(kept.plan, kept.curriculumId) }))
  const ownCourses: StoredCourse[] = [...(plan && storedWish ? [{ plan, wish: storedWish }] : []), ...keptCourses]
  const ownSchool = ownCourses.find((own) => isSchool(own.wish))
  const schoolSubjects = ownSchool?.wish.subjects ?? []
  /** Answers about the Gymnasium on top of what the learner has there, also when that became known after them. */
  const onOwnSchool = (answers: CourseWish | undefined) => answers && ownSchool && isSchool(answers) ? onStored(answers, ownSchool) : answers
  // The history may hold answers of another learner, or answers from before the last change. They count no more: every question
  // then begins with the stored course. What was said without an ID belongs to the new learner whose setup follows from it.
  const answersNow = learnerConfirmed ? answersOf(sanitizedLearnerId, setupComplete ? storedWish : undefined) : undefined
  /** The same mark as long as the setup is not finished. */
  const unfinished = answersOf(sanitizedLearnerId)
  const waitingWish = waiting && (!waiting.of || waiting.of === unfinished) ? waiting.wish : undefined
  const curriculumFollowed = !waitingWish || (learnerConfirmed && learnerLandscapeId === waitingWish.curriculumId)
  // A plan that cannot be read does not keep the learner from another curriculum.
  const setupFailed = !!error || (curriculumFollowed && !!personalCurriculumEditor.error)
  /**
   * The course the learner has just answered for. The calls below bring the stored course to it. They rest when one has failed, until
   * the next try, and as long as the ID only stands in its field again.
   */
  const followed = setupFailed || (waiting?.of && !learnerConfirmed && !loading) ? undefined : waitingWish
  /**
   * Nobody has answered since this page was opened or a call has failed. What was decided elsewhere meanwhile counts more. An older
   * answer stays one while its curriculum is being selected.
   */
  const hasWaited = !!followed && (!lastCall || !!waiting?.hasWaited)
  const answersCount = entry.of ? entry.of === answersNow
    : !learnerConfirmed || (unseenSkillpilotId === sanitizedLearnerId && !setupComplete)
  // A question that is opened again takes every later answer along on the server. Until the setup is finished the page remembers the newest answers.
  const newestRef = React.useRef<LearningStartEntry>({})
  const latest = answersCount ? entry.wish : answersNow && newestRef.current.of === answersNow ? newestRef.current.wish : undefined
  // Another curriculum is taken at once. When that has failed, the questions of the selected one do not go there.
  const said = latest && learnerLandscapeId && !isSchool(latest) && latest.curriculumId !== learnerLandscapeId ? undefined : latest
  React.useEffect(() => {
    if (followed) newestRef.current = { of: unfinished, wish: followed }
    else if (setupComplete) newestRef.current = {}
    else if (answersCount) newestRef.current = entry
  })
  const curriculumCall = `curriculum ${followed?.curriculumId}`
  // After this call the page knows the course as the server holds it now, and so it does when it has just been opened. Only what the
  // learner has answered goes on top of it.
  const target = followed && curriculumFollowed && plan && storedWish && (hasWaited || lastCall === curriculumCall)
    ? onStored(followed, { plan, wish: storedWish }, hasWaited) : followed
  // A stored course counts more than the one that the address brings along.
  const wish = target ?? said ?? (learnerConfirmed && learnerLandscapeId ? undefined : addressWish)
  const wishStep = curriculumFollowed && !setupFailed ? nextWishStep(plan, target ?? said) : null
  // Open questions that the learner has answered before are filled in, also after a reload. Only a new answer changes one.
  // A call that has changed nothing is not repeated: then the learner is asked.
  const nextCall = (followed || wishStep?.kind === 'answer')
    && (personalCurriculumEditor.busy || JSON.stringify(wishStep) !== lastCall) ? wishStep : null
  /** The answers for the Gymnasium are on their way to the server. */
  const schoolIsFilled = (!!followed || !!nextCall) && isSchool(followed ?? said)
  const personalCurriculumReady =
    personalCurriculumEditorEnabled
    && setupComplete
    && !personalCurriculumEditor.error
    && !personalCurriculumEditor.loading
    && !personalCurriculumEditor.busy
    && !followed
  const coachLaunchScope = JSON.stringify([
    coachProvider, sanitizedLearnerId, learnerLandscapeId,
    language, personalCurriculumReady, plan?.completedDecisions,
    completionChoice,
    completionRouteRequested,
  ])
  const coachLaunchRevisionRef = React.useRef(0)
  React.useLayoutEffect(() => {
    coachLaunchRevisionRef.current += 1
    return () => { coachLaunchRevisionRef.current += 1 }
  }, [coachLaunchScope])

  const chooseCoachProvider = (provider: CoachProvider) => {
    if (completionRouteRequested && provider !== 'claude') return
    claudeActionRequestRef.current += 1
    setClaudeActionState('idle')
    setClaudeInstallFallbackUrl(null)
    setCoachProvider(provider)
    // A phone may reload this tab while the user connects the plugin in ChatGPT.
    // Preserve the choice in this step, without storing any learner or session data.
    if (chatGptMode === 'directory' && (provider === 'chatgpt-desktop' || requestedCoach === 'chatgpt')) {
      const params = new URLSearchParams(location.search)
      if (provider === 'chatgpt-desktop') params.set('coach', 'chatgpt')
      else if (provider === 'gemini') params.set('coach', 'gemini')
      else params.delete('coach')
      navigate({ pathname: location.pathname, search: params.toString(), hash: location.hash },
        { replace: true, state: location.state })
    }
  }
  const learnerCockpitHref = React.useMemo(() => {
    const params = new URLSearchParams(location.search)
    const pathToken = getLearnerPathToken(location.pathname)
    const routeGoalId = pathToken && pathToken !== sanitizedLearnerId ? pathToken : ''
    const deepLinkGoal = params.get('goal') || params.get('g') || routeGoalId
    const path = deepLinkGoal ? `/learner/${encodeURIComponent(deepLinkGoal)}` : '/learner'
    const cockpitParams = new URLSearchParams()
    if (learnerLandscapeId) {
      cockpitParams.set('l', learnerLandscapeId)
    }
    if (chatGptMode !== 'desktop' && coachProvider === 'chatgpt-desktop') {
      cockpitParams.set('coach', chatGptMode === 'directory' ? 'chatgpt' : 'chatgpt-mobile-test')
    }
    const search = cockpitParams.toString()
    return `${path}${search ? `?${search}` : ''}`
  }, [
    location.pathname,
    location.search,
    learnerLandscapeId,
    sanitizedLearnerId,
    chatGptMode,
    coachProvider,
  ])
  const idAcquisitionBusy =
    loading
    || skillpilotIdFileStatus === 'loading'
    || skillpilotIdFileDialogBusy

  /** What can be changed at the start. A course of an earlier version opens in the general editor only. */
  const changes = [...(plan?.canReopenMigratedPersonalization ? ['editor'] as const : changeableQuestions(plan, target ?? storedWish)), 'courses'] as const
  /** Whoever learns a single subject in every grade is asked for its level in two steps. */
  const hasSecondStep = changes.some((change) => change === 'level') && (target ?? storedWish)?.stage === 'CrossStage'
  const view = learningStartView({
    entry,
    counts: answersCount,
    changeable: [...changes, 'courses', 'editor', ...(hasSecondStep ? ['levels'] as const : [])],
    // Behind an ID that could not be opened an answer may still wait.
    wish: wish ?? (unopened ? waitingWish : undefined),
    termsAccepted,
    opening: !followed && !!sanitizedLearnerId && sanitizedLearnerId === autoResumeLearnerId && !learnerConfirmed && !error,
    unopened,
    hasId: !!sanitizedLearnerId,
    hasKey: learnerConfirmed || !!offeredId,
    confirmed: learnerConfirmed,
    unseen: !!sanitizedLearnerId && unseenSkillpilotId === sanitizedLearnerId,
    curriculumId: learnerLandscapeId,
    plan,
    planFailed: !!personalCurriculumEditor.error,
    othersOpen: keptCurricula.waiting,
    closed: !plan && personalCurriculumEditor.error instanceof PersonalizationApiError && personalCurriculumEditor.error.status === 409,
    working: !!followed || !!nextCall,
    settled: curriculumFollowed && isWishSettled(plan, wish),
  })
  /** The ID that this screen shows and saves. */
  const shownId = (view === 'key' && offeredId) || sanitizedLearnerId
  /** The course as far as it is known at this screen. A new ID has none of the present one. */
  const course = view === 'key' && offeredId ? said : (setupComplete && !followed && view === 'start' ? storedWish : undefined)
    ?? wish ?? storedWish ?? (learnerConfirmed && learnerLandscapeId ? { curriculumId: learnerLandscapeId } : undefined)
  const questionSubjectId = view === 'subjectProfile' ? entry.subjectId ?? plan?.options[0]?.landscapeId ?? undefined : undefined
  const startsNow = isCoachEntry && view === 'start' && personalCurriculumReady
  // The learning state names its goals in German only.
  const nextLearningStep = useNextStep(sanitizedLearnerId, startsNow ? JSON.stringify(storedWish) : null)

  // Each screen begins at its top. The first one and the start page keep the place that the browser restores.
  const shownScreen = isCoachEntry ? `${view} ${questionSubjectId ?? ''}` : choosesCurriculum ? 'choice' : opensTrainer ? 'trainer' : ''
  const shownScreenRef = React.useRef(shownScreen)
  React.useLayoutEffect(() => {
    if (shownScreenRef.current === shownScreen) return
    shownScreenRef.current = shownScreen
    if (shownScreen || navigationType !== 'POP') window.scrollTo(0, 0)
  }, [navigationType, shownScreen])

  /** Opens the next screen. The entry that stays behind notes its question, so the way back finds it again. */
  const showNext = (next: LearningStartEntry, given?: CourseWish, question = view, of = answersNow) => {
    const address = { pathname: location.pathname, search: location.search }
    if (isQuestionView(question)) {
      // A new ID takes over what was said without an ID, and nothing of the course that the present one has.
      const before = question === 'key' ? said : wish ?? storedWish
      navigate(address, { replace: true, state: toHistoryState({ ...entry, of, view: question, wish: before, given: given ?? (answersCount ? entry.given : undefined), subjectId: questionSubjectId }) })
    }
    navigate(address, { state: toHistoryState({ idFirst: entry.idFirst, of, ...next, depth: (entry.depth ?? 0) + 1 }) })
  }
  const goBack = () => {
    if (entry.depth) navigate(-1)
    else navigate('/', { replace: true })
  }
  /** Takes an answer. The page asks for the level and the Land itself, everything else follows from the calls. */
  const answer = (given: CourseWish, question = pageQuestion(given)) => {
    // An answer stands on the course as this page has left it. The answer before it has noted that at its last call, otherwise it is the
    // stored course. After a failed call the page does not know what is stored. Then the answer keeps what was known before.
    const known = [waitingWish, personalCurriculumEditor.error ? undefined : storedWish].find((course) => course?.seen && course.curriculumId === given.curriculumId)
    const next = known ? { ...given, seen: known.seen } : given
    // While a curriculum is being stored the page opens its learner anew.
    const isKnown = learnerConfirmed || curriculumSaving
    if (!isKnown && sanitizedLearnerId) {
      // An ID in the field goes first, as long as nobody has refused it. Otherwise its learner would get a second one by mistake.
      if (error !== 'notFound') {
        // An older answer that waits for this learner is none any more.
        setWaiting(undefined)
        // What is wrong with it is said where the ID stands: in the field of the first page or on the page of the ID.
        void handleOpenLearner().then((opened) => {
          if (!opened && view !== 'courses') openIdEntry()
          window.scrollTo(0, 0)
        })
        return
      }
      // Nobody has this ID, so somebody who chooses a course wants a new one.
      resetTransientSetupState(true)
    }
    setError(null)
    // The last answer starts the calls. Until they are done the setup is unfinished, and so the answers count after a reload, too.
    // An answer that corrects one on its way goes along at once, also when a question is still open behind it.
    const isOnItsWay = !question || !!followed, of = isOnItsWay && isKnown ? unfinished : answersNow
    showNext({ wish: next, view: question ?? undefined, of }, next)
    setWaiting(isOnItsWay ? { of, wish: next } : undefined)
    // A failed call is tried again with the last answer. Before that the stored course would change behind a question that is still open.
    if (isOnItsWay && personalCurriculumEditor.error) void personalCurriculumEditor.reload()
    setLastCall(ANSWERED)
  }
  /** Goes back to a course that is set up already, so nothing is asked. */
  const switchTo = (kept: CourseWish) => answer(kept, null)
  /** Takes subjects of the Gymnasium. What stays the same keeps its answers: the school of the learner and the level of every subject. */
  const chooseSubjects = (ids: readonly string[], moreSubjects?: true) => {
    const { subjects, stage, jurisdiction, durationModel, seen } = (isSchool(wish) ? onOwnSchool(wish) : ownSchool?.wish) ?? {}
    const next: CourseWish = { curriculumId: CANONICAL_GYMNASIUM_ROOT_ID, subjects: ids.map((id) => subjects?.find((subject) => subject.id === id) ?? { id }), moreSubjects, stage, jurisdiction, durationModel, seen }
    if (moreSubjects && questionOptions(plan, 'subject').length) showNext({ view: 'subject', wish: next }, next)
    else answer(next)
  }
  const chooseCurriculum = (curriculumId: string) => {
    if (curriculumId === CANONICAL_GYMNASIUM_ROOT_ID) chooseSubjects(schoolSubjects.map(({ id }) => id), true)
    else answer({ curriculumId })
  }
  const openIdEntry = () => showNext({ view: 'id', wish: said, idFirst: undefined })
  const noteNewId = (id: string) => {
    setUnseenSkillpilotId(id)
    setRememberNewId(false)
    setSkillpilotIdFileStatus('idle')
    try {
      noteNewSkillpilotId(window.sessionStorage, id)
    } catch {
      // Without browser storage the ID lives as long as the page.
    }
  }
  /** „Neue ID erstellen“ brings one at once. Nothing changes for the present ID before the learner goes on with the new one. */
  const startWithNewId = async () => {
    const id = await createSkillpilotId()
    if (!id) return
    noteNewId(id)
    // A new learning state begins with a new course. Only the answers that were given without an ID count.
    showNext({ view: 'key', idFirst: true, wish: learnerConfirmed ? undefined : said })
  }
  /** Goes on from the screen with the key. Now the browser takes over the new ID. */
  const leaveKey = () => {
    if (offeredId) adoptNewId(offeredId, rememberNewId)
    try {
      settleNewSkillpilotId(window.sessionStorage)
    } catch {
      // Blocked storage has nothing to forget.
    }
    setUnseenSkillpilotId('')
    const hasCourse = !!said || (!offeredId && !!learnerLandscapeId)
    showNext({ wish: offeredId ? said : course, view: hasCourse ? undefined : 'courses' }, undefined, view, offeredId ? answersOf(offeredId) : answersNow)
  }

  const resetTransientSetupState = (clearSkillpilotId = false) => {
    curriculumSelectionRequestRef.current += 1
    learnerCheckRequestRef.current += 1
    idAcquisitionRequestRef.current += 1
    setError(null)
    setLoading(false)
    // The answer of a learner waits until this learner is opened again.
    setWaiting((answer) => answer?.of ? answer : undefined)
    setLastCall('')
    setSelectedLandscapeId('')
    setLearnerLandscapeId('')
    setCurriculumSaving(false)
    setSelectedCurriculumTitle('')
    setHasCheckedId(false)
    setValidatedLearnerId('')
    setIsDataManagementOpen(false)
    setLearnerRetention(null)
    setLearnerRetentionLoading(false)
    setLearnerRetentionError(null)
    setLearnerDeleteBusy(false)
    setLearnerDeleteError(null)
    setClaudeActionState('idle')
    setClaudeInstallFallbackUrl(null)
    setSkillpilotIdFileStatus('idle')
    setSkillpilotIdFileDialogMode(null)
    setSkillpilotIdFileDialogBusy(false)
    setSkillpilotIdFileDialogError('')
    setPendingSkillpilotIdFile(null)
    if (clearSkillpilotId) {
      setSkillpilotId('')
      setSkillpilotIdSource(null)
      setRememberId(false)
      setAutoResumeLearnerId('')
    }
  }
  resetTransientSetupStateRef.current = resetTransientSetupState

  // A newly entered ID starts secure unless this browser already remembers it.
  const applyRetentionDefaultFor = (nextId: string) => {
    try {
      setRememberId(isSkillpilotIdRemembered(window.localStorage, nextId))
    } catch {
      setRememberId(false)
    }
  }

  const chooseIdRetention = (remember: boolean) => {
    setRememberId(remember)
    if (remember || !sanitizedLearnerId) return
    try {
      // Choosing "secure" takes effect at once, also while the server cannot open the ID: from now on only the tab keeps it.
      if (isSkillpilotIdRemembered(window.localStorage, sanitizedLearnerId)) {
        storeActiveSkillpilotId(window.localStorage, window.sessionStorage, sanitizedLearnerId, false)
      }
    } catch {
      // Blocked storage holds no remembered copy.
    }
  }

  const handleSkillpilotIdFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (!file || !idAcquisitionInFlightRef.current.tryStart()) return

    const acquisitionRequestId = idAcquisitionRequestRef.current + 1
    idAcquisitionRequestRef.current = acquisitionRequestId
    setSkillpilotIdFileStatus('loading')
    setError(null)
    try {
      if (file.size > MAX_SKILLPILOT_ID_FILE_SIZE) {
        throw new Error('invalid-skillpilot-id-file')
      }
      const content = await file.text()
      parseSkillpilotIdFileEnvelope(content)
      if (idAcquisitionRequestRef.current !== acquisitionRequestId) return

      setPendingSkillpilotIdFile({ name: file.name, content })
      setSkillpilotIdFileDialogError('')
      setSkillpilotIdFileDialogMode('load')
      setSkillpilotIdFileStatus('idle')
    } catch {
      if (idAcquisitionRequestRef.current === acquisitionRequestId) {
        setSkillpilotIdFileStatus('load-failed')
      }
    } finally {
      idAcquisitionInFlightRef.current.finish()
    }
  }

  const handleOpenSaveSkillpilotIdFileDialog = () => {
    if (!shownId) return
    setSkillpilotIdFileDialogError('')
    setSkillpilotIdFileStatus('idle')
    setSkillpilotIdFileDialogMode('save')
  }

  const handleCloseSkillpilotIdFileDialog = () => {
    if (skillpilotIdFileDialogBusy) return
    setSkillpilotIdFileDialogMode(null)
    setSkillpilotIdFileDialogError('')
    setPendingSkillpilotIdFile(null)
  }

  const handleSkillpilotIdFilePasswordSubmit = async (password: string) => {
    if (!skillpilotIdFileDialogMode || !idAcquisitionInFlightRef.current.tryStart()) return
    const dialogMode = skillpilotIdFileDialogMode
    const acquisitionRequestId = idAcquisitionRequestRef.current + 1
    idAcquisitionRequestRef.current = acquisitionRequestId
    setSkillpilotIdFileDialogBusy(true)
    setSkillpilotIdFileDialogError('')
    try {
      if (dialogMode === 'save') {
        if (!shownId) throw new Error('missing-skillpilot-id')
        const encryptedContent = await encryptSkillpilotIdFileContent(shownId, password)
        if (idAcquisitionRequestRef.current !== acquisitionRequestId) return
        const blob = new Blob(
          [encryptedContent],
          { type: 'application/json;charset=utf-8' },
        )
        const downloadUrl = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = downloadUrl
        link.download = SKILLPILOT_ID_FILE_NAME
        document.body.appendChild(link)
        link.click()
        link.remove()
        URL.revokeObjectURL(downloadUrl)
        setSkillpilotIdFileStatus('saved')
        setSkillpilotIdFileDialogMode(null)
        return
      }

      if (!pendingSkillpilotIdFile) throw new Error('missing-skillpilot-id-file')
      const loadedId = await decryptSkillpilotIdFileContent(
        pendingSkillpilotIdFile.content,
        password,
      )
      if (idAcquisitionRequestRef.current !== acquisitionRequestId) return
      resetTransientSetupState()
      setSkillpilotId(loadedId)
      setSkillpilotIdSource('file')
      applyRetentionDefaultFor(sanitizeSkillpilotId(loadedId))
      setSkillpilotIdFileStatus('loaded')
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : ''
      if (message === 'browser-encryption-unavailable') {
        setSkillpilotIdFileDialogError(t.startPage.login.idFileEncryptionUnavailable)
      } else {
        setSkillpilotIdFileDialogError(
          dialogMode === 'load'
            ? t.startPage.login.idFileDecryptFailed
            : t.startPage.login.idFileSaveFailed,
        )
      }
    } finally {
      setSkillpilotIdFileDialogBusy(false)
      idAcquisitionInFlightRef.current.finish()
    }
  }

  const requestSkillpilotId = async () => {
    const apiBase = (import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/, '')
    const url = apiBase ? `${apiBase}/api/ui/learners` : '/api/ui/learners'
    const res = await fetch(url, { method: 'POST' })
    if (!res.ok) throw new Error(`Server ${res.status}`)
    const data = await res.json()
    const id = data.state?.skillpilotId || data.skillpilotId || data.learnerId || data.id
    if (!id) throw new Error('Keine SkillPilot-ID im Response')
    return sanitizeSkillpilotId(String(id))
  }

  /**
   * Brings a new ID, or returns an empty string and says what went wrong. A new ID that nobody has gone on with is used first, and
   * whoever asks again before the server has answered gets the same one. So no ID stays behind on the server unused.
   */
  const createSkillpilotId = async () => {
    const acquisitionRequestId = idAcquisitionRequestRef.current + 1
    idAcquisitionRequestRef.current = acquisitionRequestId
    setLoading(true)
    setError(null)
    try {
      const id = offeredId || await (idCreationRef.current ??= requestSkillpilotId().finally(() => { idCreationRef.current = null }))
      return idAcquisitionRequestRef.current === acquisitionRequestId ? id : ''
    } catch {
      if (idAcquisitionRequestRef.current === acquisitionRequestId) setError('create')
      return ''
    } finally {
      if (idAcquisitionRequestRef.current === acquisitionRequestId) setLoading(false)
    }
  }

  /** From here on the page works with the new ID, and with it the browser. */
  const adoptNewId = (id: string, remember = false) => {
    setSkillpilotId(id)
    setSkillpilotIdSource('generated')
    setSkillpilotIdFileStatus('idle')
    setRememberId(remember)
    setAutoResumeLearnerId('')
    setLearnerLandscapeId('')
    setValidatedLearnerId(id)
    setHasCheckedId(true)
    setClaudeActionState('idle')
    setClaudeInstallFallbackUrl(null)
  }

  /** The answers of a new learner are complete, so there is something to keep: the learner gets an ID and sees it next. */
  const requestNewId = async () => {
    const id = await createSkillpilotId()
    if (!id) return
    adoptNewId(id)
    noteNewId(id)
    setWaiting((answer) => answer && { ...answer, of: answersOf(id) })
  }

  const checkLearner = React.useCallback(async (id: string, markActivity = false): Promise<boolean> => {
    const sanitizedId = sanitizeSkillpilotId(id)
    if (!sanitizedId) {
      curriculumSelectionRequestRef.current += 1
      learnerCheckRequestRef.current += 1
      setLearnerLandscapeId('')
      setCurriculumSaving(false)
      setHasCheckedId(false)
      return false
    }
    setHasCheckedId(false)
    setLoading(true)
    setError(null)
    const requestId = learnerCheckRequestRef.current + 1
    learnerCheckRequestRef.current = requestId
    let checked = false
    try {
      const apiBase = (import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/, '')
      if (markActivity) {
        await requestLearnerResume(fetch, apiBase, sanitizedId)
        if (learnerCheckRequestRef.current !== requestId) return false
      }
      const url = apiBase ? `${apiBase}/api/ui/learners/${sanitizedId}` : `/api/ui/learners/${sanitizedId}`
      const res = await fetch(url)
      if (!res.ok) {
        throw new LearnerDataApiError(res.status, `learner-check-failed:${res.status}`)
      }
      const data = await res.json() as Record<string, unknown>
      if (learnerCheckRequestRef.current !== requestId) return false
      const storedLandscapeId = getLearnerSelectedLandscapeId(data)
      setLearnerLandscapeId(storedLandscapeId)
      if (storedLandscapeId) localStorage.setItem('skillpilot_learner_landscape', storedLandscapeId)
      else localStorage.removeItem('skillpilot_learner_landscape')
      checked = true
      setValidatedLearnerId(sanitizedId)
    } catch (caught) {
      if (learnerCheckRequestRef.current !== requestId) return false
      setLearnerLandscapeId('')
      setValidatedLearnerId('')
      if (caught instanceof LearnerDataApiError && caught.status === 404) {
        setError('notFound')
      } else if (
        caught instanceof LearnerDataApiError
        && caught.message.startsWith('learner-resume-failed:')
      ) {
        setError('resume')
      } else {
        setError('check')
      }
    } finally {
      if (learnerCheckRequestRef.current === requestId) {
        setHasCheckedId(checked)
        setLoading(false)
      }
    }
    return checked && learnerCheckRequestRef.current === requestId
  }, [])

  const openLearnerStart = () => {
    setRole('learner')
    // The ID of this tab, or else the one that the learner let this browser remember, continues without a further click.
    const activeId = readActiveSkillpilotId(window.localStorage, window.sessionStorage)
    resetTransientSetupState(!activeId)
    if (!activeId) return
    setSkillpilotId(activeId)
    setSkillpilotIdSource('existing')
    applyRetentionDefaultFor(activeId)
    setAutoResumeLearnerId(activeId)
  }

  const openTrainerStart = () => {
    resetTransientSetupState(true)
    if (termsAccepted) startTrainerSession()
    else navigate('/trainer', { state: toHistoryState({ depth: 1 }) })
  }

  /** „Jetzt lernen“ has an address of its own, so the way back leads to the start page again. */
  const showLearnerStart = () => {
    const params = new URLSearchParams(location.search)
    params.set('start', 'coach')
    navigate({ pathname: location.pathname, search: `?${params}` }, { state: toHistoryState({ depth: 1 }) })
  }

  // The start page and the way into learning are views of one component. Whoever leaves the way leaves no open access behind.
  const shownCoachEntryRef = React.useRef(isCoachEntry)
  React.useLayoutEffect(() => {
    if (shownCoachEntryRef.current === isCoachEntry) return
    shownCoachEntryRef.current = isCoachEntry
    if (isCoachEntry) {
      openLearnerStart()
    } else {
      resetTransientSetupState(true)
      setRole(null)
    }
  })

  React.useEffect(() => {
    if (isCoachEntry) setRole('learner')
  }, [isCoachEntry, setRole])

  React.useEffect(() => {
    // Only the access that was already present resumes on its own. Another ID in the field waits for a click.
    if (!isCoachEntry || !termsAccepted || role !== 'learner' || !sanitizedLearnerId
      || sanitizedLearnerId !== autoResumeLearnerId) return
    void checkLearner(sanitizedLearnerId, true)
    return () => {
      learnerCheckRequestRef.current += 1
    }
  }, [autoResumeLearnerId, checkLearner, isCoachEntry, role, sanitizedLearnerId, termsAccepted])

  React.useEffect(() => {
    // The browser keeps an ID as soon as it is confirmed, for this tab or for the next visit. So a reload never goes on with another one.
    if (role !== 'learner' || !sanitizedLearnerId || validatedLearnerId !== sanitizedLearnerId) return
    try {
      storeActiveSkillpilotId(window.localStorage, window.sessionStorage, sanitizedLearnerId, rememberId)
    } catch {
      // Without browser storage the ID lives as long as the page.
    }
  }, [rememberId, role, sanitizedLearnerId, validatedLearnerId])

  const persistLearnerStart = (effectiveId: string) => {
    const sanitizedId = sanitizeSkillpilotId(effectiveId)
    if (!sanitizedId) return ''

    try {
      storeActiveSkillpilotId(window.localStorage, window.sessionStorage, sanitizedId, rememberId)
    } catch {
      // Without browser storage no access can be handed to the Cockpit or a coach.
      return ''
    }
    localStorage.setItem('skillpilot_role', 'learner')
    try {
      sessionStorage.setItem('skillpilot_ui_session_id', globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`)
    } catch {
      // Session marker is only a browser-local convenience.
    }

    const normalizedLandscapeId = normalizeLearnerLandscapeId(learnerLandscapeId)
    if (!normalizedLandscapeId) return ''

    localStorage.setItem('skillpilot_learner_landscape', normalizedLandscapeId)
    return normalizedLandscapeId
  }

  const handleOpenLearnerCockpit = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!personalCurriculumReady || !persistLearnerStart(sanitizedLearnerId)) {
      event.preventDefault()
    }
  }

  const saveLearnerCurriculum = async (curriculumId: string) => {
    const requestId = curriculumSelectionRequestRef.current + 1
    curriculumSelectionRequestRef.current = requestId
    setCurriculumSaving(true)
    try {
      const apiBase = (import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/, '')
      const url = apiBase
        ? `${apiBase}/api/ui/learners/${sanitizedLearnerId}/curriculum`
        : `/api/ui/learners/${sanitizedLearnerId}/curriculum`
      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ curriculumId }),
      })
      if (!response.ok) {
        throw new Error(`curriculum-save-failed:${response.status}`)
      }
      if (curriculumSelectionRequestRef.current !== requestId) return

      await checkLearner(sanitizedLearnerId)
    } catch {
      if (curriculumSelectionRequestRef.current !== requestId) return
      const isOpen = await checkLearner(sanitizedLearnerId)
      if (curriculumSelectionRequestRef.current !== requestId) return
      // When the server does not answer at all, this is what the learner reads. The answer waits until it does.
      if (isOpen) setError('curriculum')
    } finally {
      if (curriculumSelectionRequestRef.current === requestId) {
        setCurriculumSaving(false)
      }
    }
  }

  // One call after the other brings the stored course to the learner's answers. Only now the learner gets an ID: whoever
  // just looks at the questions leaves nothing behind. Every render may bring the next call, so the effect has no list.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    if (!isCoachEntry || !termsAccepted || role !== 'learner') return
    // The browser takes an answer or a step back at once, the page draws it a moment later. Until then `entry` is not the present one.
    const present = (window.history.state as { key?: string } | null)?.key
    if (present && present !== location.key) return
    const replaceEntry = (next: LearningStartEntry) => navigate({ pathname: location.pathname, search: location.search }, { replace: true, state: toHistoryState({ ...entry, ...next }) })
    if (setupFailed) {
      // The learner sees what went wrong, and the answer waits for the next try. Only when there is no ID or no curriculum for it, it is given again.
      setLastCall('')
      if (waitingWish && (!waiting?.of || error === 'curriculum')) {
        setWaiting(undefined)
        if (entry.of === unfinished) replaceEntry({ of: TAKEN })
      }
      return
    }
    if (!followed && !nextCall) {
      if (setupComplete && entry.of === unfinished) replaceEntry({ of: TAKEN })
      return
    }
    if (idAcquisitionBusy || curriculumSaving) return
    if (followed && !waiting?.of) {
      void requestNewId()
      return
    }
    // While the answer waited, the learner has selected another curriculum on another device. That counts.
    if (hasWaited && !curriculumFollowed && waiting?.selected !== undefined && waiting.selected !== learnerLandscapeId) {
      setWaiting(undefined)
      return
    }
    // Nothing is taken back before the server has named the course that it holds now: another device may have changed it meanwhile.
    if (followed && (!curriculumFollowed || (lastCall === ANSWERED && nextCall?.kind === 'reopen' && !personalCurriculumEditor.busy))) {
      if (lastCall === curriculumCall) {
        // The server has taken the call and still names another curriculum. Asking again would never end.
        setError('curriculum')
        return
      }
      setLastCall(curriculumCall)
      setWaiting({ of: unfinished, selected: learnerLandscapeId, hasWaited, wish: followed })
      void saveLearnerCurriculum(followed.curriculumId)
      return
    }
    if (!plan || personalCurriculumEditor.loading || personalCurriculumEditor.busy) return
    if (target && target !== followed) {
      setLastCall('on top of the stored course')
      setWaiting({ of: unfinished, selected: learnerLandscapeId, wish: target })
      if (isSameWish(entry.wish, followed)) replaceEntry({ wish: target })
      return
    }
    if (!nextCall) {
      // What is still open is asked now, unless the learner has gone to another question meanwhile.
      const question = followed && isSameWish(entry.wish, followed) && openWish(plan, followed)
      // Both at once, so the last page does not flash before its question.
      React.startTransition(() => {
        setWaiting(undefined)
        if (question) replaceEntry({ of: answersNow, view: question, wish: question === 'editor' ? undefined : followed })
      })
      return
    }
    setLastCall(JSON.stringify(nextCall))
    if (followed) setWaiting({ of: unfinished, selected: learnerLandscapeId, wish: { ...followed, seen: afterStep(plan, learnerLandscapeId, nextCall) } })
    void (nextCall.kind === 'answer' ? personalCurriculumEditor.applyOption(nextCall.optionId) : personalCurriculumEditor.rewind(nextCall.rewindId))
  })

  function startTrainerSession() {
    try {
      localStorage.removeItem('skillpilot_trainer_landscape')
    } catch {
      // The obsolete global trainer context must never block the local
      // course organization from opening.
    }
    setSelectedLandscapeId('')
    onStart('', '', 'trainer')
  }

  const handleAcceptTerms = () => {
    setTermsAccepted(true)
    if (opensTrainer) startTrainerSession()
  }

  /** Opens the learning state of the ID in the field, and says whether that worked. */
  const handleOpenLearner = async () => {
    const sanitizedId = sanitizeSkillpilotId(skillpilotId)
    if (!sanitizedId || idAcquisitionBusy) return false
    if (!learnerConfirmed && !await checkLearner(sanitizedId, true)) return false
    // The way back leads to the page of the ID, also from the field on the first page.
    showNext({ wish: said }, undefined, 'id', learnerConfirmed ? answersNow : answersOf(sanitizedId))
    return true
  }

  /** Asks the server again for an ID that it could not open. The question that waits behind it comes back by itself. */
  const openAgain = () => {
    if (sanitizedLearnerId === autoResumeLearnerId) void checkLearner(sanitizedLearnerId, true)
    else {
      setError(null)
      setAutoResumeLearnerId(sanitizedLearnerId)
    }
  }

  const loadLearnerRetention = React.useCallback(async () => {
    if (!validatedLearnerId) return
    setLearnerRetentionLoading(true)
    setLearnerRetention(null)
    setLearnerRetentionError(null)
    try {
      const apiBase = (import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/, '')
      const retention = await requestLearnerRetention(fetch, apiBase, validatedLearnerId)
      setLearnerRetention(retention)
    } catch (caught) {
      setLearnerRetentionError(
        caught instanceof LearnerDataApiError && caught.status === 404
          ? 'missing'
          : 'failed',
      )
    } finally {
      setLearnerRetentionLoading(false)
    }
  }, [validatedLearnerId])

  React.useEffect(() => {
    if (!isDataManagementOpen) return
    void loadLearnerRetention()
  }, [isDataManagementOpen, loadLearnerRetention])

  const finishDeletedLearnerSetup = React.useCallback((learnerId: string) => {
    try {
      clearDeletedLearnerBrowserState(
        window.localStorage,
        window.sessionStorage,
        learnerId,
      )
    } catch (caught) {
      console.warn('Deleted learner browser cleanup was incomplete', caught)
    }
    resetTransientSetupStateRef.current(true)
    setRole(null)
    navigate('/', { replace: true })
  }, [navigate, setRole])

  const handleLearnerDeletion = React.useCallback(async () => {
    const learnerId = validatedLearnerId
    if (!learnerId || !learnerDeletionInFlightRef.current.tryStart()) return
    setLearnerDeleteBusy(true)
    setLearnerDeleteError(null)
    try {
      const apiBase = (import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/, '')
      await requestLearnerDeletion(fetch, apiBase, learnerId)
      finishDeletedLearnerSetup(learnerId)
    } catch (caught) {
      if (caught instanceof LearnerDataApiError && caught.status === 404) {
        finishDeletedLearnerSetup(learnerId)
        return
      }
      setLearnerDeleteError('failed')
    } finally {
      setLearnerDeleteBusy(false)
      learnerDeletionInFlightRef.current.finish()
    }
  }, [finishDeletedLearnerSetup, validatedLearnerId])

  const prepareChatGptStart = async () => {
    if (coachProvider !== 'chatgpt-desktop' || !personalCurriculumReady) return null
    if (completionRouteRequested) return null
    const effectiveId = sanitizeSkillpilotId(skillpilotId)
    return prepareOrdinaryChatGptStart({
      client: chatGptMode === 'directory' ? 'chatgpt-directory' : chatGptMode === 'mobile-test' ? 'chatgpt-mobile-test' : 'chatgpt-desktop-beta',
      skillpilotId: effectiveId, language, selectCurriculum: () => persistLearnerStart(effectiveId),
    })
  }

  const prepareGeminiStart = async () => {
    if (coachProvider !== 'gemini' || !personalCurriculumReady) return null
    if (completionRouteRequested) return null
    const effectiveId = sanitizeSkillpilotId(skillpilotId)
    if (!effectiveId || !persistLearnerStart(effectiveId)) return null
    const launchRevision = coachLaunchRevisionRef.current
    const result = await requestGeminiV1Start({ skillpilotId: effectiveId, language })
    return coachLaunchRevisionRef.current === launchRevision ? result : null
  }

  const getClaudeStartContext = () => {
    if (coachProvider !== 'claude' || !personalCurriculumReady) return null
    if (completionChoice.invalid) return null
    const effectiveId = sanitizeSkillpilotId(skillpilotId)
    if (!effectiveId) return null
    const normalizedLandscapeId = persistLearnerStart(effectiveId)
    if (!normalizedLandscapeId) return null
    return { effectiveId, normalizedLandscapeId, launchRevision: coachLaunchRevisionRef.current }
  }

  const handleOpenClaudePluginSetup = async () => {
    const context = getClaudeStartContext()
    if (!context) return
    const requestVersion = ++claudeActionRequestRef.current

    const setupWindow = window.open('', '_blank')
    setClaudeActionState('opening-setup')
    setClaudeInstallFallbackUrl(null)
    try {
      const result = await requestClaudePluginSetupStart({
        skillpilotId: context.effectiveId,
        language,
        selectedCurriculum: context.normalizedLandscapeId,
        client: 'web-start',
      })
      if (coachLaunchRevisionRef.current !== context.launchRevision
        || claudeActionRequestRef.current !== requestVersion) {
        setupWindow?.close()
        if (claudeActionRequestRef.current === requestVersion) setClaudeActionState('idle')
        return
      }

      const setupUrl = getSafeClaudePluginSetupUrl(result.setupUrl)
      if (!setupUrl) {
        throw new Error('Invalid Claude plugin setup URL')
      }

      if (setupWindow) {
        setupWindow.opener = null
        setupWindow.location.href = setupUrl
        setClaudeActionState('setup-opened')
        return
      }

      const openedWindow = window.open(setupUrl, '_blank', 'noopener,noreferrer')
      if (openedWindow) {
        setClaudeActionState('setup-opened')
      } else {
        setClaudeInstallFallbackUrl(setupUrl)
        setClaudeActionState('fallback')
      }
    } catch {
      setupWindow?.close()
      if (claudeActionRequestRef.current === requestVersion) {
        setClaudeActionState(coachLaunchRevisionRef.current === context.launchRevision ? 'failed' : 'idle')
      }
    }
  }

  const handleLaunchClaude = async () => {
    const context = getClaudeStartContext()
    if (!context) return
    const launchGuard = claudeLaunchInFlightRef.current
    if (!launchGuard.tryStart()) return
    const requestVersion = ++claudeActionRequestRef.current

    setClaudeActionState('launching')
    setCompletionLaunchFailed(false)
    setClaudeInstallFallbackUrl(null)
    const claudeWindow = window.open('', '_blank')
    if (!claudeWindow) {
      setClaudeActionState('failed')
      launchGuard.finish()
      return
    }
    try {
      const result = await requestClaudeLaunch({
        skillpilotId: context.effectiveId,
        language,
        selectedCurriculum: context.normalizedLandscapeId,
        client: 'web-start',
        completionAssessment: completionChoice.intent ?? undefined,
      })
      if (coachLaunchRevisionRef.current !== context.launchRevision
        || claudeActionRequestRef.current !== requestVersion) {
        claudeWindow.close()
        if (claudeActionRequestRef.current === requestVersion) setClaudeActionState('idle')
        return
      }
      const webUrl = getSafeClaudeWebUrl(result.webUrl)
      if (!webUrl) throw new Error('Invalid Claude Web launch URL')

      claudeWindow.opener = null
      claudeWindow.location.href = webUrl
      setClaudeActionState('launched')
    } catch {
      claudeWindow?.close()
      if (completionChoiceRequested) setCompletionLaunchFailed(true)
      if (claudeActionRequestRef.current === requestVersion) {
        setClaudeActionState(coachLaunchRevisionRef.current === context.launchRevision ? 'failed' : 'idle')
      }
    } finally {
      launchGuard.finish()
    }
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (termsAccepted && selectedLandscapeId) onStart('', selectedLandscapeId, 'explorer')
  }

  // The choice of all curricula has its own address: „Andere Curricula“ leads here.
  React.useEffect(() => {
    if (!choosesCurriculum) return
    setRole('explorer')
    resetTransientSetupStateRef.current(true)
  }, [choosesCurriculum, setRole])

  const errorText = error && {
    notFound: t.startPage.login.idNotFound,
    resume: t.startPage.login.resumeFailed,
    check: t.startPage.login.learnerCheckFailed,
    create: copy.createFailed,
    curriculum: t.startPage.login.curriculumSaveFailed,
  }[error]
  const idFileMessage = skillpilotIdFileStatus === 'loaded' ? <p className="ls-good">{t.startPage.login.idFileLoaded}</p>
    : skillpilotIdFileStatus === 'saved' ? <p className="ls-good">{t.startPage.login.idFileSaved}</p>
      : skillpilotIdFileStatus === 'load-failed' ? <p className="ls-bad">{t.startPage.login.idFileLoadFailed}</p>
        : skillpilotIdFileStatus === 'save-failed' ? <p className="ls-bad">{t.startPage.login.idFileSaveFailed}</p> : null

  /** The field for an ID, the same on the first page and on the page of the ID. */
  const idField = {
    id: skillpilotId,
    busy: idAcquisitionBusy,
    checking: loading,
    loadingFile: skillpilotIdFileStatus === 'loading',
    remember: rememberId,
    message: errorText ? <p className="ls-bad">{errorText}</p> : idFileMessage,
    onChange: (value: string) => {
      const nextId = sanitizeSkillpilotId(value)
      resetTransientSetupState()
      setSkillpilotId(nextId)
      setSkillpilotIdSource(nextId ? 'existing' : null)
      applyRetentionDefaultFor(nextId)
    },
    onFileChange: handleSkillpilotIdFileChange,
    onRememberChange: chooseIdRetention,
    onNext: () => { void handleOpenLearner() },
  }
  const asksForId = view === 'id' || (view === 'courses' && !learnerConfirmed)

  /** What the server calls the subjects. The names stay while it answers the next call. */
  const subjectLabels = React.useRef(new Map<string, string>())
  for (const { completedDecisions, preservedDecisions, navigationOptions, options, displayOptions } of ownCourses.map((own) => own.plan)) {
    for (const { landscapeId, landscapeLabel } of [...[...completedDecisions, ...preservedDecisions].flatMap(({ selectedOptions }) => selectedOptions), ...navigationOptions, ...options, ...displayOptions]) {
      if (landscapeId && landscapeLabel) subjectLabels.current.set(landscapeId, landscapeLabel)
    }
  }
  const subjectName = (id: string) => schoolSubjectTitle(id, language) ?? subjectLabels.current.get(id) ?? ''
  const curriculumName = (id: string) => keptCurricula.named[id]?.[language === 'en' ? 'titleEn' : 'title']
    ?? (id === learnerLandscapeId ? nextLearningStep.curriculum : undefined) ?? (id === selectedLandscapeId ? selectedCurriculumTitle : '')
  const names = { language, copy, subjectName, curriculumName }
  const cardsOf = (shown: CourseWish | undefined) => shown ? ownCourseCards(shown, names) : []
  const courseCards = cardsOf(course)
  const [onlyCourse] = courseCards.length === 1 ? courseCards : []
  // A learner who comes from the map of a further course can take it from here. An answer given since then counts more than the map.
  const mapCourse = view === 'start' && keptCurricula.kept && !entry.wish ? courseFromMap(ownCourses, addressWish) : undefined
  const mapAddsSubject = mapCourse?.curriculumId === learnerLandscapeId, mapIsKept = keptCourses.some((kept) => kept.wish === mapCourse)
  const addedCard = cardsOf(mapCourse).at(-1)
  const mapCard = mapCourse && mapIsKept ? curriculumCard(mapCourse, names) : addedCard && { ...addedCard, place: addedCard.level || addedCard.place }
  /** The courses that are set up completely: one click, and the learner goes on there. */
  const otherCards = keptCourses.flatMap(({ wish: keptWish, plan: keptPlan }) => {
    const card = keptPlan.stage === 'COMPLETE' && keptWish !== mapCourse && curriculumCard(keptWish, names)
    return card ? { wish: keptWish, card } : []
  })
  const otherCourses = otherCards.length > 0 && (
    <section className="ls-others">
      <h3>{copy.start.others}</h3>
      <ul className="ls-courses" data-testid="kept-courses">
        {otherCards.map(({ card, wish: keptWish }) => (
          <li key={keptWish.curriculumId}>
            <OfferedCourseBox card={card} action={copy.start.switchCurriculum} sign={ArrowRight} testId="kept-course" onClick={() => switchTo(keptWish)}
              disabled={!!followed || idAcquisitionBusy || curriculumSaving || personalCurriculumEditor.loading || personalCurriculumEditor.busy} />
          </li>
        ))}
      </ul>
    </section>
  )
  /** Nobody is held in a setup that is not finished. */
  const waysOut = !setupComplete && !followed && otherCourses
  /** The whole screen takes the colour of the course, or of the subject that is asked for. */
  const look = questionSubjectId ? subjectSign(questionSubjectId, subjectName(questionSubjectId)).look : onlyCourse?.look
  /** The answers that are marked: those given on this screen before, otherwise the course so far. */
  const marked = (answersCount ? entry.given : undefined) ?? course
  const markedLevel = marked?.subjects?.length === 1
    ? schoolLevels(language).find(({ stage, profile }) => stage === marked.stage && profile === marked.subjects?.[0].profile)?.id ?? marked.stage : undefined
  const levelsOf = (shown: CourseWish | undefined) => (shown?.subjects ?? []).map((subject) => ({ id: subject.id, name: subjectName(subject.id), levels: shown ? levelAnswers(plan, shown, subject) : [] }))

  const coachProviders = [
    ['claude', t.startPage.login.claudeBetaTitle, t.startPage.login.coachProviderCaptions.claude],
    ['chatgpt-desktop', chatGptLabel?.title ?? t.startPage.login.chatGptDesktop.title,
      chatGptLabel?.caption ?? t.startPage.login.coachProviderCaptions.chatGptDesktop],
    ['gemini', getGeminiV1Copy(language).title, t.startPage.login.coachProviderCaptions.gemini],
  ] as const

  const curriculumChoice = (
    <CurriculumDropdown
      filterOptions={isCoachEntry ? withoutStartPageCourses : undefined}
      selectId="sessionCurriculumSelect"
      currentLandscapeId={selectedLandscapeId}
      onSelect={setSelectedLandscapeId}
      onSelectedTitleChange={setSelectedCurriculumTitle}
      qualityFilter={curriculumQualityFilter}
      onQualityFilterChange={setCurriculumQualityFilter}
      showCompatibilityViews={false}
      showQualityFilter
    />
  )

  const renderChoice = (question: 'durationModel' | 'stage' | 'subjectProfile', offered: readonly { id: string; label: string }[], subjectId?: string) => {
    const { title, text } = copy[question], texts: Readonly<Record<string, { title: string; text: string }>> = copy[question].answers
    const signs = { G8: '12', G9: '13', SekI: LEVEL_SIGNS.seki, SekII: LEVEL_SIGNS.gk, CrossStage: School, GK: LEVEL_SIGNS.gk, LK: LEVEL_SIGNS.lk, 'GK+LK': Layers }
    const levels: Readonly<Record<string, string>> = { SekI: 'seki', GK: 'gk' }
    return (
      <ChoiceQuestion
        title={typeof title === 'string' ? title : title(subjectName(subjectId ?? ''))}
        text={text}
        given={question === 'subjectProfile' ? marked?.subjects?.find(({ id }) => id === subjectId)?.profile : marked?.[question]}
        answers={offered.map(({ id, label }) => ({ id, ...(texts[id] ?? { title: label, text: '' }), sign: signs[id as keyof typeof signs] ?? id.slice(0, 2), level: levels[id] }))}
        onAnswer={(id) => { if (course) answer(withAnswer(course, question, id, subjectId)) }}
      />
    )
  }

  /** What the learner changes in the general editor counts from now on. So the answers of before leave before the call, or they would be given again. */
  const fromEditor = <Argument extends unknown[]>(call: (...argument: Argument) => Promise<unknown>) => (...argument: Argument) => {
    setWaiting(undefined)
    navigate({ pathname: location.pathname, search: location.search }, { replace: true, state: toHistoryState({ ...entry, of: answersNow, view: 'editor', wish: undefined }) })
    return call(...argument)
  }

  const renderLearnerStart = () => {
    switch (view) {
      case 'terms':
        return <TermsAcceptance onAccepted={handleAcceptTerms} />
      case 'opening':
        return <p className="ls-opening" role="status"><LoaderCircle size={20} className="animate-spin" aria-hidden="true" />{copy.opening}</p>
      case 'id':
        return (
          <SkillpilotIdEntry
            {...idField}
            source={skillpilotIdSource}
            confirmed={learnerConfirmed}
            copy={copy.id}
            next={copy.next}
            dataLabel={learnerDataManagementCopy.openAction}
            onSaveFile={handleOpenSaveSkillpilotIdFileDialog}
            onManageData={() => {
              setLearnerDeleteError(null)
              setIsDataManagementOpen(true)
            }}
          />
        )
      case 'courses':
        return (
          <CoursesQuestion
            copy={copy.courses}
            text={isCurriculumGone(plan) ? copy.courses.gone : copy.courses.text}
            note={learnerConfirmed ? waysOut : <KnownSkillpilotId {...idField} copy={copy.known} />}
            next={copy.next}
            language={language}
            given={onOwnSchool(marked)}
            school={schoolSubjects.map(({ id }) => id)}
            otherSubjects={[...new Set([...marked?.subjects ?? [], ...schoolSubjects].map(({ id }) => id))].flatMap((id) => hasBox(id) || !subjectName(id) ? [] : { id, name: subjectName(id) })}
            schoolIsFilled={schoolIsFilled}
            onSubjects={chooseSubjects}
            onMoreSubjects={(ids) => chooseSubjects(ids, true)}
            onCourse={chooseCurriculum}
          >
            <div className="ls-card">
              {curriculumChoice}
              <button type="button" className="ls-next" disabled={!selectedLandscapeId || schoolIsFilled} onClick={() => chooseCurriculum(selectedLandscapeId)}>
                {copy.courses.learnWith}<ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </CoursesQuestion>
        )
      case 'unopened':
        return (
          <Question title={copy.unopened.title} text={errorText ?? ''}>
            <div className="ls-decide">
              <button type="button" className="ls-next" onClick={openAgain}>{copy.unopened.again}</button>
              <button type="button" className="ls-pill" onClick={openIdEntry}>{copy.closed.otherId}</button>
            </div>
          </Question>
        )
      case 'closed':
        return (
          <Question title={copy.closed.title} text={copy.closed.text}>
            <div className="ls-decide">
              <button type="button" className="ls-next" disabled={idAcquisitionBusy} onClick={() => void startWithNewId()}>{copy.closed.restart}</button>
              <button type="button" className="ls-pill" onClick={openIdEntry}>{copy.closed.otherId}</button>
            </div>
          </Question>
        )
      case 'level':
        return (
          <ChoiceQuestion
            title={copy.level.title}
            text={copy.level.text}
            given={markedLevel}
            answers={[
              ...schoolLevels(language).map(({ id }) => ({ id, ...copy.level.answers[id], sign: LEVEL_SIGNS[id], level: id })),
              { id: 'CrossStage', ...copy.level.answers.CrossStage, sign: School, level: 'school' },
            ]}
            onAnswer={(id) => {
              const level = schoolLevels(language).find((candidate) => candidate.id === id)
              const subjects = course?.subjects?.map(({ id: subjectId }) => ({ id: subjectId, profile: level?.profile }))
              if (course) answer({ ...course, subjects, stage: level?.stage ?? id })
            }}
          />
        )
      case 'jurisdiction':
        return (
          <LandQuestion
            copy={copy.jurisdiction}
            language={language}
            offered={questionOptions(plan, 'jurisdiction').flatMap(({ filterId }) => filterId ?? [])}
            given={marked?.jurisdiction}
            onAnswer={(id) => {
              // Whether there is G8 or G9 depends on the Land.
              const durationModel = id === course?.jurisdiction ? course.durationModel : undefined
              if (course) answer({ ...course, jurisdiction: id, durationModel })
            }}
          />
        )
      case 'levels': {
        const subjects = levelsOf(course).map((subject) => ({ ...subject, given: marked?.subjects?.find(({ id }) => id === subject.id)?.profile }))
        const open = subjects.filter(({ levels }) => levels.length > 1)
        if (open.length === 1) return renderChoice('subjectProfile', open[0].levels.map((id) => ({ id, label: id })), open[0].id)
        return (
          <LevelsQuestion
            copy={copy.levels}
            next={copy.next}
            subjects={open.length ? open : subjects}
            onAnswer={(levels) => { if (course) answer({ ...course, subjects: course.subjects?.map(({ id, profile }) => ({ id, profile: levels[id] ?? profile })) }) }}
          />
        )
      }
      case 'durationModel':
      case 'stage':
      case 'subjectProfile': {
        const offered = questionOptions(plan, view, questionSubjectId).map((option) => ({
          id: (view === 'subjectProfile' ? option.filterId : option.scopeValue) ?? '', label: getPersonalizationOptionLabel(option, language) }))
        // The stages are known before there is a learner.
        return renderChoice(view, offered.length || view !== 'stage' ? offered : ['SekI', 'SekII', 'CrossStage'].map((id) => ({ id, label: id })), questionSubjectId)
      }
      case 'subject': {
        const subjects = questionOptions(plan, 'subject').map((option) => ({ id: option.landscapeId ?? '', name: subjectName(option.landscapeId ?? ''), qualityStatus: option.qualityStatus }))
        const isOffered = (id: string | null) => subjects.some((subject) => subject.id === id)
        const given = marked?.subjects?.map(({ id }) => id) ?? plan?.currentSelectedOptions.flatMap(({ landscapeId }) => landscapeId ?? []) ?? []
        return (
          <SubjectQuestion
            key={given.join()}
            copy={copy.subject}
            next={copy.next}
            language={language}
            subjects={subjects}
            unavailable={courseQuestion(plan) === 'subject'
              ? (plan?.displayOptions ?? []).flatMap(({ landscapeId, landscapeLabel }) => landscapeId && landscapeLabel && !isOffered(landscapeId) ? subjectName(landscapeId) : []) : []}
            missing={given.flatMap((id) => isOffered(id) ? [] : subjectName(id))}
            given={given}
            quality={curriculumQualityFilter}
            onQualityChange={setCurriculumQualityFilter}
            onAnswer={(ids) => {
              // A subject that stays keeps its level.
              if (course) answer({ ...course, subjects: ids.map((id) => course.subjects?.find((subject) => subject.id === id) ?? { id }), moreSubjects: undefined })
            }}
          />
        )
      }
      case 'working':
        return (
          <div className="ls-working" role="status">
            {courseCards.length > 0 && <ul>{courseCards.map((card) => <li key={card.id}><OwnCourseBox card={card} working /></li>)}</ul>}
            <p>{copy.working}</p>
            <i aria-hidden="true" />
          </div>
        )
      case 'editor':
        return (
          <Question title={t.startPage.login.personalCurriculumStepTitle} text={t.startPage.login.personalCurriculumStepText}>
            <div className="ls-editor ls-card">
              <PersonalCurriculumEditor
                {...personalCurriculumEditor}
                applyOption={fromEditor(personalCurriculumEditor.applyOption)}
                reopen={fromEditor(personalCurriculumEditor.reopen)}
                rewind={fromEditor(personalCurriculumEditor.rewind)}
                qualityFilter={curriculumQualityFilter}
              />
            </div>
            {personalCurriculumReady && (
              <div className="ls-onward">
                <button type="button" className="ls-next" onClick={() => showNext({})}>{copy.next}<ArrowRight size={18} aria-hidden="true" /></button>
              </div>
            )}
          </Question>
        )
      case 'key':
        return (
          <SkillpilotIdKey
            id={shownId}
            presentId={offeredId && learnerConfirmed ? sanitizedLearnerId : undefined}
            presentStays={rememberId && !rememberNewId}
            first={entry.idFirst}
            copy={copy.key}
            remember={offeredId ? rememberNewId : rememberId}
            // The last change of the present ID is stored before the new one takes its place.
            busy={idAcquisitionBusy || (!!offeredId && !!followed)}
            message={idFileMessage}
            onRememberChange={offeredId ? setRememberNewId : chooseIdRetention}
            onSaveFile={handleOpenSaveSkillpilotIdFileDialog}
            onNext={leaveKey}
          />
        )
      case 'start':
        return (
          <Question title={t.startPage.login.startStepTitle} text={entry.wish ? t.startPage.login.startStepText : undefined}>
            <div className="ls-start">
              <div className="ls-own">
                <section aria-label={copy.start.course}>
                  <ul className="ls-courses" data-several={courseCards.length + (mapCard ? 1 : 0) > 1 || undefined} data-testid="learner-courses">
                    {courseCards.map((card) => <li key={card.id}><OwnCourseBox card={card} working={!personalCurriculumReady} /></li>)}
                    {mapCourse && mapCard && (
                      <li>
                        <OfferedCourseBox
                          card={mapCard}
                          action={mapAddsSubject ? copy.start.addSubject : copy.start.switchCurriculum}
                          sign={mapAddsSubject ? Plus : ArrowRight}
                          testId="map-course-offer"
                          disabled={!personalCurriculumReady}
                          onClick={() => { if (mapIsKept) switchTo(mapCourse); else answer(mapCourse) }}
                        />
                      </li>
                    )}
                  </ul>
                </section>
                {nextLearningStep.goal && language === 'de' && <NextStepCard goal={nextLearningStep.goal} label={copy.start.goal} />}
              </div>

              <div className="ls-coach ls-card">
                <fieldset data-testid="coach-provider-choice" className="ls-choice">
                  <legend>{t.startPage.login.coachProviderLabel}<span className="ls-badge">{t.startPage.login.claudeBetaBadge}</span></legend>
                  <div>
                    {coachProviders.map(([provider, title, caption]) => {
                      const providerDisabled = completionRouteRequested && provider !== 'claude'
                      return (
                        <label key={provider} data-chosen={coachProvider === provider || undefined} data-disabled={providerDisabled || undefined}>
                          <input type="radio" name="coach-provider" value={provider}
                            checked={coachProvider === provider}
                            disabled={providerDisabled}
                            onChange={() => chooseCoachProvider(provider)} />
                          <span><strong>{title}</strong><small>{caption}</small></span>
                        </label>
                      )
                    })}
                  </div>
                  {/* A phone has no room for three captions. It shows the one of the chosen coach. */}
                  <p className="ls-caption" aria-hidden="true">{coachProviders.find(([provider]) => provider === coachProvider)?.[2]}</p>
                </fieldset>
                {completionRouteRequested ? (
                  <p data-testid="completion-assessment-launch-notice" role={completionChoice.invalid || completionLaunchFailed ? 'alert' : 'status'} className="rounded-xl border border-sky-300 p-3 text-sm text-text-secondary dark:border-sky-900/60">
                    {completionChoice.invalid || completionLaunchFailed
                      ? (language === 'en'
                        ? 'This assessment choice could not be confirmed. Return to the Cockpit, reload your current state and select the assessment again.'
                        : 'Diese Prüfungsauswahl konnte nicht bestätigt werden. Kehre ins Cockpit zurück, lade den aktuellen Stand und wähle die Prüfung erneut.')
                      : completionChoiceRequested
                        ? (language === 'en'
                          ? 'You are starting the selected assessment directly. This learning route currently supports Claude. Your assessment starts only after you choose to start learning.'
                          : 'Du startest die gewählte Prüfung direkt. Dieser Lernweg unterstützt derzeit Claude. Deine Prüfung beginnt erst, wenn du Lernen starten wählst.')
                        : (language === 'en'
                          ? 'You are working on completing your selected learning section. This learning route currently supports Claude.'
                          : 'Du arbeitest am Abschluss deines gewählten Lernabschnitts. Dieser Lernweg unterstützt derzeit Claude.')}
                  </p>
                ) : null}
                {coachProvider === 'claude' && (
                <div data-testid="claude-v1-start-options" className="ls-provider">
                    <div>
                      {/* The one-time setup stays first; the everyday start is the one primary action. */}
                      <ol
                        data-testid="claude-plugin-setup-guide"
                        aria-label={t.startPage.login.claudeSetupTitle}
                        className="space-y-2.5"
                      >
                        <li
                          data-testid="claude-plugin-setup-step-1"
                          className="flex items-center justify-between gap-x-4 gap-y-2 sm:flex-wrap"
                        >
                          <p className="min-w-0 flex-1 text-sm leading-snug text-text-secondary sm:basis-56 sm:leading-relaxed">
                            <span className="font-semibold text-text-primary">
                              {t.startPage.login.claudeSetupStepOneTitle}
                            </span>
                            {/* On a phone the button beside the question says the rest. */}
                            <span className="max-sm:sr-only">{' '}{t.startPage.login.claudeSetupStepOne}</span>
                          </p>
                          <button
                            data-testid="claude-plugin-setup-open"
                            type="button"
                            onClick={handleOpenClaudePluginSetup}
                            disabled={!personalCurriculumReady || claudeActionLoading}
                            className="ls-pill"
                          >
                            <KeyRound size={16} aria-hidden="true" />
                            {claudeActionState === 'opening-setup'
                              ? t.startPage.login.claudeConnecting
                              : t.startPage.login.claudeConnect}
                          </button>
                        </li>
                        <li data-testid="claude-plugin-setup-step-2">
                          <button
                            data-testid="claude-plugin-start"
                            type="button"
                            onClick={handleLaunchClaude}
                            disabled={!personalCurriculumReady || claudeActionLoading || completionChoice.invalid}
                            className="ls-next w-full"
                          >
                            <Bot size={19} aria-hidden="true" />
                            {claudeActionState === 'launching'
                              ? t.startPage.login.claudeStarting
                              : t.startPage.login.claudeStart}
                            <ExternalLink size={15} aria-hidden="true" />
                          </button>
                        </li>
                      </ol>

                      <div aria-live="polite" className="space-y-2 [&:not(:empty)]:mt-2.5">
                        {claudeActionState === 'setup-opened' && (
                          <p className="text-sm font-semibold text-text-primary">
                            {t.startPage.login.claudeInstallOpened}
                          </p>
                        )}
                        {claudeActionState === 'launched' && (
                          <p className="text-sm font-semibold text-text-primary">
                            {t.startPage.login.claudeLaunched}
                          </p>
                        )}
                        {claudeInstallFallbackUrl && (
                          <a
                            href={claudeInstallFallbackUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 underline hover:text-sky-600 dark:text-sky-300"
                          >
                            {t.startPage.login.claudeInstallFallback}
                            <ExternalLink size={12} />
                          </a>
                        )}
                        {claudeActionState === 'failed' && (
                          <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                            {t.startPage.login.claudeFailed}
                          </p>
                        )}
                      </div>
                    </div>

                    <p className="text-[11px] leading-relaxed text-text-secondary">
                      {t.startPage.login.claudeAdultsOnly}
                    </p>
                  </div>
                )}
                {coachProvider === 'chatgpt-desktop' && (
                  <ChatGptDesktopStart
                    key={`${sanitizedLearnerId}:${learnerLandscapeId}:${language}:${chatGptMode}`}
                    mode={chatGptMode}
                    onPrepare={prepareChatGptStart}
                  />
                )}
                {coachProvider === 'gemini' && (
                  <GeminiStart
                    key={coachLaunchScope}
                    onPrepare={prepareGeminiStart}
                  />
                )}
                <p
                  role="note"
                  className="flex items-start gap-2 text-xs leading-relaxed text-text-secondary"
                >
                  <Bot size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{t.startPage.login.aiCoachNotice}</span>
                </p>
              </div>

              <div className="ls-own">
                {otherCourses}
                <section className="ls-own-course ls-card">
                  <h3>{copy.start.changeCourse}</h3>
                  <div className="ls-changes">
                    {changes.map((change) => (
                      <button key={change} type="button" disabled={!personalCurriculumReady} onClick={() => showNext({ view: change, wish: change === 'editor' ? undefined : storedWish })}>
                        {copy.start.changes[change]}
                      </button>
                    ))}
                  </div>
                </section>
                <section className="ls-own-id ls-card" aria-label={copy.start.id}>
                  <h3>{copy.start.id}</h3>
                  <p data-testid="learner-id-summary">{formatSkillpilotIdSummary(sanitizedLearnerId)} · {rememberId
                    ? t.startPage.login.idRetention.convenientSummary
                    : t.startPage.login.idRetention.secureSummary}</p>
                  <div className="ls-changes">
                    <button type="button" onClick={openIdEntry}>{copy.start.change}</button>
                    <button type="button" data-testid="new-skillpilot-id-start" disabled={idAcquisitionBusy} onClick={() => void startWithNewId()}>{copy.newId}</button>
                  </div>
                </section>
                {/* The Cockpit supports the learning with overview and settings; it is not a second way to learn. */}
                <section data-testid="learner-cockpit-start" className="ls-own-cockpit ls-card">
                  <h3>{t.startPage.login.cockpitSectionTitle}</h3>
                  <p>{t.startPage.login.cockpitSectionText}</p>
                  {/* The Cockpit opens in this tab, so a tab-only access stays with it;
                      its "Startseite" leads back here. */}
                  <a
                    href={personalCurriculumReady ? learnerCockpitHref : undefined}
                    aria-disabled={!personalCurriculumReady}
                    tabIndex={personalCurriculumReady ? undefined : -1}
                    onClick={handleOpenLearnerCockpit}
                    className="ls-pill"
                  >
                    <Compass size={16} aria-hidden="true" />
                    {t.startPage.login.cockpitButton}
                  </a>
                </section>
              </div>
            </div>
          </Question>
        )
    }
  }

  const showsStartPage = !isCoachEntry && !choosesCurriculum && !opensTrainer

  return (
    <div className={`min-h-screen flex flex-col items-center text-text-primary transition-colors relative px-4 pt-3 pb-5 sm:px-8 sm:pt-4 lg:px-10 ${showsStartPage ? 'public-landing-page' : 'learning-start-page lum-palette'}`}>
      <StartPageBar />

      <div className="flex-grow flex flex-col items-center w-full max-w-[1440px]">
        {showsStartPage ? (
          <div className="w-full space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
            <PublicLandingPanels
              language={language === 'en' ? 'en' : 'de'}
              onStartLearning={showLearnerStart}
              onOpenCoursePlanning={openTrainerStart}
            />
          </div>
        ) : (
          <main className="ls" data-view={isCoachEntry ? view : 'terms'} data-look={isCoachEntry ? look : undefined}>
            <div className="ls-top">
              <button type="button" className="ls-back" onClick={goBack}>
                <ArrowLeft size={16} aria-hidden="true" />{t.startPage.login.back}
              </button>
              {isCoachEntry && !learnerConfirmed && ['level', 'stage', 'levels', 'jurisdiction'].includes(view) && (
                <button type="button" className="ls-pill" data-testid="known-skillpilot-id" onClick={openIdEntry}>
                  <KeyRound size={16} aria-hidden="true" />{copy.knownId}
                </button>
              )}
              {isCoachEntry && view === 'id' && (
                <button type="button" className="ls-pill" data-testid="new-skillpilot-id-entry" disabled={idAcquisitionBusy} onClick={() => void startWithNewId()}>
                  <Plus size={16} aria-hidden="true" />{copy.newId}
                </button>
              )}
            </div>
            {isCoachEntry ? (
              <>
                {/* Who comes back to a finished setup has no way left to go. */}
                {!['terms', 'opening', 'unopened', 'closed', 'id'].includes(view) && (view !== 'start' || !!entry.wish) && (
                  <StartPath
                    at={view === 'start' ? 'coach' : view === 'key' ? 'id' : 'course'}
                    idFirst={entry.idFirst}
                    course={onlyCourse ?? (courseCards.length ? { name: listNames(courseCards.map(({ name }) => name), language), sign: Layers } : undefined)}
                    hasId={learnerConfirmed && unseenSkillpilotId !== sanitizedLearnerId}
                    copy={copy.path}
                  />
                )}
                {errorText && !asksForId && view !== 'unopened' && <p className="ls-error" role="alert">{errorText}</p>}
                <div key={shownScreen} className="ls-view" data-way={navigationType === 'POP' ? 'back' : undefined}>
                  {renderLearnerStart()}
                  {learnerLandscapeId && isQuestionView(view) && !['id', 'key', 'courses'].includes(view) && waysOut}
                </div>
              </>
            ) : !termsAccepted ? (
              <TermsAcceptance onAccepted={handleAcceptTerms} />
            ) : choosesCurriculum && (
              <Question title={t.startPage.login.explorerCurriculumStepTitle} text={t.startPage.login.explorerCurriculumStepText}>
                <form onSubmit={handleSubmit} className="ls-editor ls-card">
                  <label htmlFor="sessionCurriculumSelect" className="sr-only">{t.startPage.login.curriculumLabel.select}</label>
                  {curriculumChoice}
                  <button type="submit" className="ls-next" disabled={!selectedLandscapeId}>{t.startPage.login.explorerDashboardButton}<ArrowRight size={18} aria-hidden="true" /></button>
                </form>
              </Question>
            )}
          </main>
        )}
      </div>

      <SkillpilotIdFilePasswordDialog
        isOpen={skillpilotIdFileDialogMode !== null}
        mode={skillpilotIdFileDialogMode ?? 'save'}
        fileName={pendingSkillpilotIdFile?.name}
        busy={skillpilotIdFileDialogBusy}
        error={skillpilotIdFileDialogError}
        copy={t.startPage.login.idFileDialog}
        onClose={handleCloseSkillpilotIdFileDialog}
        onSubmit={handleSkillpilotIdFilePasswordSubmit}
      />

      <LearnerDataManagementDialog
        isOpen={isDataManagementOpen}
        skillpilotId={validatedLearnerId}
        retention={learnerRetention}
        retentionLoading={learnerRetentionLoading}
        retentionError={learnerRetentionError}
        deleteBusy={learnerDeleteBusy}
        deleteError={learnerDeleteError}
        onClose={() => setIsDataManagementOpen(false)}
        onExport={() => undefined}
        onImportFileChange={() => undefined}
        onDelete={() => { void handleLearnerDeletion() }}
        showTransferActions={false}
      />

      <PublicLandingFooter language={language === 'en' ? 'en' : 'de'} />
    </div>
  )
}
