import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'

import { RotateCw } from 'lucide-react'

import { BackLink } from './components/BackLink'
import { SessionSetup } from './components/SessionSetup'
import { ToastHost } from './components/ToastHost'
import { useAppCore } from './hooks/useAppCore'
import { useLandscapes } from './hooks/useLandscapes'
import { consumeQueuedToast, useToast } from './hooks/useToast'
import { useTranslation } from './hooks/useTranslation'
import { useLanguage } from './contexts/LanguageContext'
import { clearUnitStudyIntent } from './utils/unitStudyIntent'
import { sanitizeSkillpilotId } from './utils/skillpilotId'
import {
  clearActiveSkillpilotId,
  readActiveSkillpilotId,
  readTabSkillpilotId,
} from './utils/skillpilotIdBrowserStorage'
import { startCockpitRequests } from './utils/cockpitStartRequests'
import { getSkillPilotOverviewCopy } from './utils/skillPilotOverviewCopy'
import { getPublicVideo, localizedVideoPaths, publicVideoRoutes } from './config/publicVideos'
import { CANONICAL_GYMNASIUM_ROOT_ID, isRepositoryGymnasiumFramework } from './utils/curriculumDisplay'
import { hasAcceptedCurrentTerms } from './utils/legalTermsAcceptance'
import {
  isRootRoute,
  isTrainerRoute,
  roleAt,
  shouldRenderSessionSetup,
  shouldRunApplicationCore,
  type AppRole as Role,
} from './utils/rootRoutePolicy'
import {
  getLearnerPathToken,
  getSessionStartSearch,
  getStoredLandscapeIdForRole,
  normalizeLearnerLandscapeId,
} from './utils/learnerProfile'
import { GOAL_PATHS_AVAILABLE, goalPathRoute } from './utils/goalPathSource'
import { hasPublicLearningMap, publicMapCurriculum } from './utils/publicLearningMap'

const IS_PACKAGE_CONSUMER_BUILD = import.meta.env.MODE === 'package-consumer'
const VIDEO_ROUTES = IS_PACKAGE_CONSUMER_BUILD ? ['/presentation'] as const : publicVideoRoutes
const VIDEO_PATHS = localizedVideoPaths(VIDEO_ROUTES)
const REPOSITORY_AUTHORING_PATHS = [
  '/users',
  '/workbench',
  '/flashcard-editor',
  '/graph-editor',
  '/canonical-cluster-editor',
  '/composition-view-editor',
  '/semantic-atomicity-review',
  '/goal-visualization-qa',
  '/quality-dashboard',
  '/curriculum-mapping-workbench',
]
const PUBLIC_PATHS = new Set([
  '/curricula',
  '/faq',
  '/faq/coach-setup',
  '/plugins',
  '/privacy',
  '/imprint',
  '/legal',
  '/whitepaper',
  '/quickstart',
  '/stats',
  '/successes',
  '/start',
  ...VIDEO_PATHS.keys(),
  ...(IS_PACKAGE_CONSUMER_BUILD ? [] : ['/lernzielbuch', '/lernziel-feedback', ...REPOSITORY_AUTHORING_PATHS]),
])
const GOAL_VIEWS = new Set(['learner', 'trainer', 'explorer'])
const MAX_DESCRIPTION_LENGTH = 160
const SENSITIVE_SKILLPILOT_URL_PARAMS = ['skillpilotId', 'learnerId', 'id'] as const

const GoalPathView = lazy(() => import('./views/GoalPathView').then((module) => ({ default: module.GoalPathView })))
const ExplorerView = lazy(() => import('./views/ExplorerView').then((module) => ({ default: module.ExplorerView })))
const LearnerView = lazy(() => import('./views/LearnerView').then((module) => ({ default: module.LearnerView })))
const TrainerView = lazy(() => import('./views/TrainerView').then((module) => ({ default: module.TrainerView })))
const LegalView = lazy(() => import('./views/LegalView').then((module) => ({ default: module.LegalView })))
const FaqView = lazy(() => import('./views/FaqView').then((module) => ({ default: module.FaqView })))
const CoachProviderMatrixView = lazy(() => import('./views/CoachProviderMatrixView').then((module) => ({ default: module.CoachProviderMatrixView })))
const PluginCatalogView = lazy(() => import('./views/PluginCatalogView').then((module) => ({ default: module.PluginCatalogView })))
const PrivacyView = lazy(() => import('./views/PrivacyView').then((module) => ({ default: module.PrivacyView })))
const ImprintView = lazy(() => import('./views/ImprintView').then((module) => ({ default: module.ImprintView })))
const CurriculaView = lazy(() => import('./views/CurriculaView').then((module) => ({ default: module.CurriculaView })))
const WhitepaperView = lazy(() => import('./views/WhitepaperView').then((module) => ({ default: module.WhitepaperView })))
const StoryView = lazy(() => import('./views/StoryView').then((module) => ({ default: module.StoryView })))
const PublicVideoView = lazy(() => import('./views/PublicVideoView').then((module) => ({ default: module.PublicVideoView })))
const UsersView = IS_PACKAGE_CONSUMER_BUILD ? () => null : lazy(() => import('./views/UsersView').then((module) => ({ default: module.UsersView })))
const StatsView = lazy(() => import('./views/StatsView').then((module) => ({ default: module.StatsView })))
const SuccessView = lazy(() => import('./views/SuccessView').then((module) => ({ default: module.SuccessView })))
const GoalBookView = IS_PACKAGE_CONSUMER_BUILD ? () => null : lazy(() => import('./views/GoalBookView').then((module) => ({ default: module.GoalBookView })))
const GoalBookFeedbackPilotView = IS_PACKAGE_CONSUMER_BUILD
  ? () => null
  : lazy(() => import('./views/GoalBookFeedbackPilotView').then((module) => ({ default: module.GoalBookFeedbackPilotView })))
const Abi26MatheStartView = IS_PACKAGE_CONSUMER_BUILD
  ? () => null
  : lazy(() => import('./views/Abi26MatheStartView').then((module) => ({ default: module.Abi26MatheStartView })))
const WorkbenchView = IS_PACKAGE_CONSUMER_BUILD ? () => null : lazy(() => import('./views/WorkbenchView').then((module) => ({ default: module.WorkbenchView })))
const FlashcardEditorView = IS_PACKAGE_CONSUMER_BUILD ? () => null : lazy(() => import('./views/FlashcardEditorView').then((module) => ({ default: module.FlashcardEditorView })))
const GraphEditorView = IS_PACKAGE_CONSUMER_BUILD ? () => null : lazy(() => import('./views/GraphEditorView').then((module) => ({ default: module.GraphEditorView })))
const CanonicalClusterEditorView = IS_PACKAGE_CONSUMER_BUILD ? () => null : lazy(() => import('./views/CanonicalClusterEditorView').then((module) => ({ default: module.CanonicalClusterEditorView })))
const CompositionViewEditorView = IS_PACKAGE_CONSUMER_BUILD ? () => null : lazy(() => import('./views/CompositionViewEditorView').then((module) => ({ default: module.CompositionViewEditorView })))
const SemanticAtomicityReviewView = IS_PACKAGE_CONSUMER_BUILD ? () => null : lazy(() => import('./views/SemanticAtomicityReviewView').then((module) => ({ default: module.SemanticAtomicityReviewView })))
const GoalVisualizationQaView = IS_PACKAGE_CONSUMER_BUILD ? () => null : lazy(() => import('./views/GoalVisualizationQaView').then((module) => ({ default: module.GoalVisualizationQaView })))
const CurriculumQualityDashboardView = IS_PACKAGE_CONSUMER_BUILD ? () => null : lazy(() => import('./views/CurriculumQualityDashboardView').then((module) => ({ default: module.CurriculumQualityDashboardView })))
const CurriculumMappingWorkbenchView = IS_PACKAGE_CONSUMER_BUILD ? () => null : lazy(() => import('./views/CurriculumMappingWorkbenchView').then((module) => ({ default: module.CurriculumMappingWorkbenchView })))

const normalizeText = (text: string) => text.replace(/\s+/g, ' ').trim()

const trimDescription = (text: string, maxLength = MAX_DESCRIPTION_LENGTH) => {
  const normalized = normalizeText(text)
  if (!normalized) return ''
  if (normalized.length <= maxLength) return normalized
  return `${normalized.slice(0, Math.max(0, maxLength - 3)).trimEnd()}...`
}

const upsertMetaTag = (attrName: 'name' | 'property', attrValue: string, content: string) => {
  const selector = `meta[${attrName}="${attrValue}"]`
  let element = document.head.querySelector(selector) as HTMLMetaElement | null
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attrName, attrValue)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

const upsertLinkTag = (rel: string, href: string) => {
  let element = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', rel)
    document.head.appendChild(element)
  }
  element.setAttribute('href', href)
}

const updateQuickstartAlternateLinks = (origin: string, enabled: boolean) => {
  document.head
    .querySelectorAll('link[data-skillpilot-quickstart-alternate]')
    .forEach((element) => element.remove())

  if (!enabled) return

  const alternates = [
    { hrefLang: 'de', href: `${origin}/quickstart/de` },
    { hrefLang: 'en', href: `${origin}/quickstart/en` },
    { hrefLang: 'x-default', href: `${origin}/quickstart/en` },
  ]

  for (const alternate of alternates) {
    const element = document.createElement('link')
    element.setAttribute('rel', 'alternate')
    element.setAttribute('hreflang', alternate.hrefLang)
    element.setAttribute('href', alternate.href)
    element.setAttribute('data-skillpilot-quickstart-alternate', '')
    document.head.appendChild(element)
  }
}

const stripSensitiveSkillpilotUrlParams = (search: string) => {
  const params = new URLSearchParams(search)
  let changed = false
  for (const key of SENSITIVE_SKILLPILOT_URL_PARAMS) {
    if (params.has(key)) {
      params.delete(key)
      changed = true
    }
  }
  return {
    changed,
    search: params.toString(),
  }
}

// A status screen keeps the two ways out: home and a fresh load. While
// something is still loading they appear only once the wait has become long.
const STATUS_ACTIONS_DELAY_MS = 6000

const StatusScreen: React.FC<{
  children: React.ReactNode
  loading?: boolean
  testId?: string
}> = ({ children, loading = false, testId }) => {
  const { language } = useLanguage()
  // The same screen can turn from loading into an error; an error shows the ways out at once.
  const [longWait, setLongWait] = useState(false)
  useEffect(() => {
    if (!loading) return
    const timer = window.setTimeout(() => setLongWait(true), STATUS_ACTIONS_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [loading])
  const actionsShown = !loading || longWait

  return (
    <div className="min-h-screen bg-chat-bg p-6 text-text-primary" data-testid={testId}>
      <div className="min-h-11">{actionsShown && <BackLink destination="home" />}</div>
      <div className="mx-auto mt-10 flex max-w-2xl flex-col items-start gap-4">
        <div className={loading ? 'text-sm text-text-secondary' : 'text-lg'} role={loading ? 'status' : 'alert'}>
          {children}
        </div>
        {actionsShown && (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-color px-4 py-2 text-sm font-semibold transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:hover:bg-slate-800"
          >
            <RotateCw size={16} aria-hidden="true" />
            {language === 'en' ? 'Reload' : 'Neu laden'}
          </button>
        )}
      </div>
    </div>
  )
}

const RouteLoadingFallback: React.FC = () => (
  <StatusScreen loading>Ansicht laden ...</StatusScreen>
)

const App: React.FC = () => {
  const { language } = useLanguage()
  const t = useTranslation()
  const [role, setRole] = useState<Role | null>(() => {
    return (localStorage.getItem('skillpilot_role') as Role) || null
  })
  // The access of this tab: its own ID first, then the one the browser remembers.
  const [skillpilotId, setSkillpilotId] = useState(() => {
    return readActiveSkillpilotId(localStorage, sessionStorage)
  })
  const [hasSession, setHasSession] = useState(() => {
    const storedRole = localStorage.getItem('skillpilot_role')
    const storedId = readActiveSkillpilotId(localStorage, sessionStorage)
    if (!storedRole) return false
    if (storedRole === 'learner') return !!storedId
    return true
  })
  // Track pending landscape selection to prevent SessionSetup re-mount during navigation
  const [pendingLandscapeId, setPendingLandscapeId] = useState<string | null>(null)
  const logoutInProgressRef = useRef(false)
  const [trainerLearnerId, setTrainerLearnerId] = useState('__ALL__')
  const [, setLearnerMeta] = useState<{ lastUpdated: string }>({
    lastUpdated: new Date().toISOString(),
  })
  const { toast, showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const sanitizedSkillpilotId = sanitizeSkillpilotId(skillpilotId)
  const hasActiveSession = hasSession && (role !== 'learner' || !!sanitizedSkillpilotId)
  // Use window.location as fallback for initial load after OAuth redirect (SPA cache issue)
  const actualPath = window.location.pathname
  const normalizedPath = location.pathname === '/' ? '/' : location.pathname.replace(/\/+$/, '')
  const areaRole = roleAt(normalizedPath, role, {
    termsAccepted: () => hasAcceptedCurrentTerms(localStorage),
    hasLearner: () => !!readActiveSkillpilotId(localStorage, sessionStorage),
  })
  if (areaRole !== role) {
    setRole(areaRole)
    setHasSession(areaRole !== null)
    if (areaRole === 'learner') {
      // The teacher area puts the ID aside. It stays in the browser with the curriculum that belongs to it.
      setSkillpilotId(readActiveSkillpilotId(localStorage, sessionStorage))
      setPendingLandscapeId(normalizeLearnerLandscapeId(
        new URLSearchParams(location.search).get('l') ?? getStoredLandscapeIdForRole('learner'),
      ) || null)
    }
  }
  const normalizedActualPath = actualPath === '/' ? '/' : actualPath.replace(/\/+$/, '')
  const learnerPathToken = useMemo(
    () => getLearnerPathToken(location.pathname),
    [location.pathname],
  )
  const routeGoalToken = useMemo(() => {
    const match = /^\/(?:learner|trainer|explorer)\/([^/]+)\/?$/.exec(location.pathname)
    if (!match?.[1]) return ''
    try {
      return decodeURIComponent(match[1])
    } catch {
      return match[1]
    }
  }, [location.pathname])
  const isWhitepaperRoute = normalizedPath === '/whitepaper' || normalizedPath.startsWith('/whitepaper/') ||
    normalizedActualPath === '/whitepaper' || normalizedActualPath.startsWith('/whitepaper/')
  const isQuickstartRoute = normalizedPath === '/quickstart' || normalizedPath.startsWith('/quickstart/') ||
    normalizedActualPath === '/quickstart' || normalizedActualPath.startsWith('/quickstart/')
  const isStartRoute = normalizedPath === '/start' || normalizedPath.startsWith('/start/') ||
    normalizedActualPath === '/start' || normalizedActualPath.startsWith('/start/')

  const isGoalPathRoute = goalPathRoute(normalizedPath) !== null || goalPathRoute(normalizedActualPath) !== null

  // Allow public routes to render without session
  // Check both React Router location AND actual window.location for reliability after OAuth redirects
  const isPublicRoute =
    PUBLIC_PATHS.has(normalizedPath) ||
    PUBLIC_PATHS.has(normalizedActualPath) ||
    isWhitepaperRoute ||
    isQuickstartRoute ||
    isStartRoute ||
    isGoalPathRoute
  const isTeacherArea = isTrainerRoute(normalizedPath)
  /** Somebody opens the teacher area for the first time. The address waits until the terms are accepted. */
  const asksForTerms = isTeacherArea && !hasActiveSession
  const isExplorerRoute =
    normalizedPath === '/explorer' ||
    normalizedPath.startsWith('/explorer/')

  // The Cockpit needs the learner state, the plans and its own code. Asking
  // for them now, beside the skill graph, instead of after it shortens the
  // wait for the first view by the time the graph takes to arrive.
  const startsLearnerCockpit = role === 'learner' && hasActiveSession
    && (normalizedPath === '/learner' || normalizedPath.startsWith('/learner/'))
  useEffect(() => {
    if (!startsLearnerCockpit || !sanitizedSkillpilotId) return
    startCockpitRequests(sanitizedSkillpilotId, language === 'en' ? 'en' : 'de')
    void import('./views/LearnerView').catch(() => undefined)
  }, [language, sanitizedSkillpilotId, startsLearnerCockpit])

  // The Cockpit without signing in: whatever this browser remembers about a learner stays out of it.
  const isGuestCockpit = isExplorerRoute && hasPublicLearningMap(location.search)

  const core = useAppCore({
    role: isGuestCockpit ? 'explorer' : isTeacherArea ? 'trainer' : role || 'explorer',
    setLearnerMeta,
    skillpilotId: isGuestCockpit ? '' : sanitizedSkillpilotId,
    guestCurriculum: isGuestCockpit ? publicMapCurriculum(location.search) : null,
    enabled: shouldRunApplicationCore(normalizedPath) && !asksForTerms,
  })
  const { currentLandscapeEntry, landscapeEntries } = core
  const selectedLandscapeId = core.selectedLandscapeId
  // The core reads the curriculum of a new address one step later. Until then it is on its way, not missing.
  const isReadingAddress = isExplorerRoute && !selectedLandscapeId && !!new URLSearchParams(location.search).get('l')
  const canRenderAnonymousExplorer = isExplorerRoute && (!!selectedLandscapeId || isReadingAddress)
  // The teacher's own pages load by themselves. The open map shows a teacher what it shows every visitor.
  const isCoursePage = role === 'trainer' && !isGuestCockpit
  const renderSessionSetup = shouldRenderSessionSetup({
    pathname: normalizedPath,
    hasActiveSession,
    canRenderAnonymousExplorer,
  })
  const setupClosureRootLandscapeId = core.runtimeCatalogState.mode === 'package'
    ? core.runtimeRootLandscapeId
    : (
        isRepositoryGymnasiumFramework(currentLandscapeEntry?.meta.frameworkId)
          ? CANONICAL_GYMNASIUM_ROOT_ID
          : undefined
      )
  // Only the setup dialog offers every subject of the Gymnasium. A visitor has no such dialog and loads only the course.
  const needsSetupLandscapeClosure = Boolean(
    !isGuestCockpit
    && setupClosureRootLandscapeId
    && core.selectedLandscapeId !== setupClosureRootLandscapeId,
  )
  const {
    landscapeEntries: canonicalGymnasiumSetupLandscapeEntries,
  } = useLandscapes(
    setupClosureRootLandscapeId,
    language,
    { enabled: needsSetupLandscapeClosure },
  )
  const setupRootLandscapeId = setupClosureRootLandscapeId ?? core.selectedLandscapeId

  useEffect(() => {
    const storedId = localStorage.getItem('skillpilot_id')
    const sanitizedStoredId = sanitizeSkillpilotId(storedId)
    if ((storedId ?? '') === sanitizedStoredId) return
    if (sanitizedStoredId) {
      localStorage.setItem('skillpilot_id', sanitizedStoredId)
    } else {
      localStorage.removeItem('skillpilot_id')
    }
  }, [])

  useEffect(() => {
    const queuedToast = consumeQueuedToast()
    if (!queuedToast) return
    showToast(queuedToast.kind, queuedToast.message)
  }, [showToast])

  useEffect(() => {
    const cleaned = stripSensitiveSkillpilotUrlParams(location.search)
    if (!cleaned.changed) return
    navigate(
      `${location.pathname}${cleaned.search ? `?${cleaned.search}` : ''}${location.hash}`,
      { replace: true },
    )
  }, [location.hash, location.pathname, location.search, navigate])

  const handleNotify = React.useCallback((kind: 'success' | 'error' | 'info', message: string) => {
    showToast(kind, message)
  }, [showToast])

  // Handle OAuth success redirect at App level
  // This is needed because after OAuth redirect, the SPA might be loaded from service worker cache
  // with the wrong initial route. We force navigation to ensure the URL and rendered component match.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('auth_success') && window.location.pathname.startsWith('/curricula')) {
      // Force a navigation to ensure React Router is in sync with the actual URL
      navigate('/curricula#champion-roles', { replace: true })
    }
  }, [navigate])

  useEffect(() => {
    if (normalizedPath === '/') {
      logoutInProgressRef.current = false
    }
  }, [normalizedPath])

  useEffect(() => {
    if (role !== 'learner') return
    if (!learnerPathToken) return

    const params = new URLSearchParams(location.search)
    const tokenIsCurrentLearner = !!sanitizedSkillpilotId && learnerPathToken === sanitizedSkillpilotId
    if (!tokenIsCurrentLearner) return

    const rawFallbackLandscapeId = params.get('l') || selectedLandscapeId || getStoredLandscapeIdForRole(role)
    const fallbackLandscapeId = normalizeLearnerLandscapeId(rawFallbackLandscapeId)
    if (fallbackLandscapeId && params.get('l') !== fallbackLandscapeId) {
      params.set('l', fallbackLandscapeId)
    }
    if (fallbackLandscapeId) {
      localStorage.setItem('skillpilot_learner_landscape', fallbackLandscapeId)
    }

    const nextSearch = params.toString()
    navigate(`/learner${nextSearch ? `?${nextSearch}` : ''}`, { replace: true })
  }, [
    learnerPathToken,
    location.search,
    navigate,
    role,
    sanitizedSkillpilotId,
    selectedLandscapeId,
  ])

  const availableLandscapes = useMemo(
    () => {
      const toSummary = (entry: (typeof landscapeEntries)[number]) => ({
        landscapeId: entry.meta.landscapeId,
        title: entry.meta.title,
        subject: entry.meta.subject,
        filters: entry.meta.filters,
        compatibilityOnly: entry.meta.compatibilityOnly,
      })

      const setupLandscapeEntries = needsSetupLandscapeClosure && canonicalGymnasiumSetupLandscapeEntries.length > 0
        ? canonicalGymnasiumSetupLandscapeEntries
        : landscapeEntries
      const setupGoalIndex = new Map(
        setupLandscapeEntries.flatMap((entry) => entry.goals.map((goal) => [goal.id, goal] as const)),
      )
      const currentEntry = needsSetupLandscapeClosure
        ? setupLandscapeEntries.find((entry) => entry.meta.landscapeId === setupClosureRootLandscapeId) ?? null
        : currentLandscapeEntry
      if (!currentEntry) {
        return setupLandscapeEntries.map(toSummary)
      }

      const summaries = [toSummary(currentEntry)]
      const seenLandscapeIds = new Set([currentEntry.meta.landscapeId])
      const entriesById = new Map(setupLandscapeEntries.map((entry) => [entry.meta.landscapeId, entry]))
      const rootGoal = currentEntry.goals.find((goal) => goal.tags?.includes('root')) ?? currentEntry.goals[0]

      for (const childId of rootGoal?.contains ?? []) {
        const normalizedChildId = childId.includes(':') ? childId.split(':', 2)[1] : childId
        const childGoal = setupGoalIndex.get(normalizedChildId)
        const childLandscapeId = childGoal?.landscapeId
        if (!childLandscapeId || seenLandscapeIds.has(childLandscapeId) || childLandscapeId === currentEntry.meta.landscapeId) {
          continue
        }

        const childEntry = entriesById.get(childLandscapeId)
        if (!childEntry) {
          continue
        }

        summaries.push(toSummary(childEntry))
        seenLandscapeIds.add(childLandscapeId)
      }

      return summaries
    },
    [
      canonicalGymnasiumSetupLandscapeEntries,
      currentLandscapeEntry,
      landscapeEntries,
      needsSetupLandscapeClosure,
      setupClosureRootLandscapeId,
    ],
  )

  useEffect(() => {
    if (!pendingLandscapeId) return
    if (core.selectedLandscapeId !== pendingLandscapeId) return
    if (normalizedPath === '/') return
    const timeoutId = window.setTimeout(() => {
      setPendingLandscapeId((current) => (current === core.selectedLandscapeId ? null : current))
    }, 0)
    return () => window.clearTimeout(timeoutId)
  }, [core.selectedLandscapeId, normalizedPath, pendingLandscapeId])

  useEffect(() => {
    const rawPath = location.pathname || '/'
    const path = rawPath === '/' ? '/' : rawPath.replace(/\/+$/, '')
    // The server describes the page of a path; its view names the goal in the title.
    if (goalPathRoute(path)) return
    const view = path.split('/')[1] || ''
    const isPublicPath = PUBLIC_PATHS.has(path) ||
      path === '/whitepaper' || path.startsWith('/whitepaper/') ||
      path === '/quickstart' || path.startsWith('/quickstart/') ||
      path === '/start' || path.startsWith('/start/')
    const isQuickstartPath = path === '/quickstart' || path.startsWith('/quickstart/')
    const isWhitepaperPath = path === '/whitepaper' || path.startsWith('/whitepaper/')
    const publicDocumentRouteLanguage = path.split('/')[2]?.toLowerCase()
    const videoRoute = VIDEO_PATHS.get(path)
    const metadataLanguage = (isQuickstartPath || isWhitepaperPath || videoRoute)
      && (publicDocumentRouteLanguage === 'de' || publicDocumentRouteLanguage === 'en')
      ? publicDocumentRouteLanguage
      : language
    const isGoalView = GOAL_VIEWS.has(view)
    const hasAccess = hasActiveSession || isPublicPath || path === '/'
    const baseTitle = 'SkillPilot'
    const defaultDescription =
      language === 'en'
        ? 'SkillPilot turns a curriculum into an open map of learning goals, guides you through it with an AI coach and saves what you have mastered.'
        : 'SkillPilot macht aus einem Lehrplan eine offene Karte aus Lernzielen. Ein KI-Coach begleitet dich, und SkillPilot merkt sich, was du kannst.'

    const privacyDescription =
      language === 'en'
        ? 'SkillPilot privacy policy and data protection information.'
        : 'Datenschutz und Datenverarbeitung bei SkillPilot.'
    const imprintDescription =
      language === 'en'
        ? 'Legal imprint and contact information for SkillPilot.'
        : 'Impressum und Kontaktinformationen für SkillPilot.'
    const legalDescription =
      language === 'en'
        ? 'Terms of Use, legal notices, licensing, and AI transparency for SkillPilot.'
        : 'Nutzungsbedingungen, rechtliche Hinweise, Lizenz und KI-Transparenz für SkillPilot.'
    const faqDescription =
      language === 'en'
        ? 'Short answers about learning with SkillPilot: courses, cost, age, setting up the coach, your data and teaching.'
        : 'Kurze Antworten rund ums Lernen mit SkillPilot: Kurse, Kosten, Alter, Coach einrichten, deine Daten und Unterricht.'
    const coachSetupDescription =
      language === 'en'
        ? 'Which learning coach suits you? Account, age, cost, devices and features of Claude and ChatGPT Desktop side by side.'
        : 'Welcher Lerncoach passt zu dir? Konto, Alter, Kosten, Geräte und Funktionen von Claude und ChatGPT Desktop nebeneinander.'
    const pluginCatalogDescription =
      language === 'en'
        ? 'Set up and update SkillPilot in Claude and ChatGPT Desktop; view setup for the controlled Gemini beta test.'
        : 'SkillPilot in Claude und ChatGPT Desktop einrichten und aktualisieren; Einrichtung für den kontrollierten Gemini-Betatest ansehen.'

    let title = baseTitle
    let description = defaultDescription

    if (isPublicPath) {
      if (path === '/curricula') {
        const curriculaTitle = t.startPage.cards.curricula?.title || 'Curricula'
        title = `${curriculaTitle} | ${baseTitle}`
        description = t.curriculaPage.subtitle || defaultDescription
      } else if (path === '/lernzielbuch') {
        title = `${language === 'en' ? 'Learning goal books' : 'Lernzielbücher'} | ${baseTitle}`
        description = language === 'en'
          ? 'Every subject as a book: building blocks with a question, an idea, learning goals with pictures and a task, and the curricula of all federal states.'
          : 'Jedes Fach als Buch: Bausteine mit Frage, Idee, Lernzielen, Bildern und einer Aufgabe, dazu die Lehrpläne aller Bundesländer.'
      } else if (path === '/lernziel-feedback') {
        title = `${language === 'en' ? 'Give feedback' : 'Feedback geben'} | ${baseTitle}`
        description = language === 'en'
          ? 'Share feedback about SkillPilot, learning content, the coach, or usability in one simple form.'
          : 'Feedback zu SkillPilot, Lerninhalten, Coach oder Bedienung einfach in einem Textfeld geben.'
      } else if (videoRoute) {
        const video = getPublicVideo(videoRoute, metadataLanguage)
        title = `${video.title} | ${baseTitle}`
        description = video.description
      } else if (isWhitepaperPath) {
        const overview = getSkillPilotOverviewCopy(metadataLanguage)
        title = `${overview.title} | ${baseTitle}`
        description = overview.description
      } else if (isQuickstartPath) {
        title = metadataLanguage === 'en'
          ? `Your first problem in five minutes | ${baseTitle}`
          : `In fünf Minuten zur ersten Aufgabe | ${baseTitle}`
        description = metadataLanguage === 'en'
          ? 'Four steps with pictures and a short film: choose your course, keep your SkillPilot ID, set up your coach in Claude and solve your first problem in the chat.'
          : 'Vier Schritte mit Bildern und einem kurzen Film: Kurs wählen, SkillPilot-ID sichern, Coach in Claude einrichten und die erste Aufgabe im Chat lösen.'
      } else if (path === '/users') {
        const usersTitle = t.usersPage?.title || 'SkillPilot IDs'
        title = `${usersTitle} | ${baseTitle}`
        description = t.usersPage?.subtitle || defaultDescription
      } else if (path === '/stats') {
        title = `Statistics | ${baseTitle}`
        description = 'Explore the growth of our learning community.'
      } else if (path === '/successes') {
        title = `Successes | ${baseTitle}`
        description = 'Total number of mastered learning goals.'
      } else if (path === '/workbench') {
        title = `Workbench | ${baseTitle}`
        description = language === 'en'
          ? 'Central overview of local authoring and maintenance tools.'
          : 'Zentrale Übersicht lokaler Authoring- und Wartungstools.'
      } else if (path === '/flashcard-editor') {
        title = `Flashcard Editor | ${baseTitle}`
        description = language === 'en'
          ? 'Local flashcard deck editor with live front/back preview.'
          : 'Lokaler Flashcard-Deck-Editor mit Live-Vorschau für Vorder- und Rückseite.'
      } else if (path === '/graph-editor') {
        title = `Graph Editor | ${baseTitle}`
        description = language === 'en'
          ? 'Local graph editor to refactor requires relations to atomic goals.'
          : 'Lokaler Graph-Editor zum Umbau von requires-Relationen auf atomare Ziele.'
      } else if (path === '/canonical-cluster-editor') {
        title = `Canonical Cluster Editor | ${baseTitle}`
        description = language === 'en'
          ? 'Local editor for canonical clusters, contains structure, and child order.'
          : 'Lokaler Editor für kanonische Cluster, contains-Struktur und Kindreihenfolge.'
      } else if (path === '/composition-view-editor') {
        title = `Composition View Editor | ${baseTitle}`
        description = language === 'en'
          ? 'Local editor for scope-specific learner-facing composition views.'
          : 'Lokaler Editor für scope-spezifische learner-facing Composition Views.'
      } else if (path === '/semantic-atomicity-review') {
        title = `Semantic Atomicity Review | ${baseTitle}`
        description = language === 'en'
          ? 'Local editor for semantic atomicity review ledgers.'
          : 'Lokaler Editor für Semantic-Atomicity-Review-Ledger.'
      } else if (path === '/goal-visualization-qa') {
        title = `Goal Visualization QA | ${baseTitle}`
        description = language === 'en'
          ? 'Local subject-level review list for generated learning-goal images.'
          : 'Lokale fachbezogene Review-Liste für erzeugte Lernzielbilder.'
      } else if (path === '/quality-dashboard') {
        title = `Curriculum Quality | ${baseTitle}`
        description = language === 'en'
          ? 'Local dashboard for generated curriculum quality status snapshots.'
          : 'Lokales Dashboard für generierte Curriculum-Qualitätsstände.'
      } else if (path === '/curriculum-mapping-workbench') {
        title = `Curriculum Mapping | ${baseTitle}`
        description = language === 'en'
          ? 'Local two-pane audit view from curriculum source snapshots to SkillPilot trees.'
          : 'Lokale Zwei-Fenster-Auditsicht von Curriculum-Source-Snapshots zu SkillPilot-Trees.'
      } else if (path === '/start' || path.startsWith('/start/')) {
        title = `Abi 2026 Mathe Hessen | ${baseTitle}`
        description = language === 'en'
          ? 'Create your free SkillPilot ID and start directly in your Abitur cockpit.'
          : 'Kostenlose SkillPilot-ID erstellen und direkt im Abi-Cockpit starten.'
      } else if (path === '/privacy') {
        title = `${t.startPage.footer.privacy} | ${baseTitle}`
        description = privacyDescription
      } else if (path === '/faq/coach-setup') {
        title = `${language === 'en' ? 'Compare access options' : 'Zugänge vergleichen'} | ${baseTitle}`
        description = coachSetupDescription
      } else if (path === '/plugins') {
        title = `${language === 'en' ? 'Learning coach plugin beta' : 'Lerncoach-Plugin-Beta'} | ${baseTitle}`
        description = pluginCatalogDescription
      } else if (path === '/faq') {
        title = `${t.startPage.links.faq} | ${baseTitle}`
        description = faqDescription
      } else if (path === '/imprint') {
        title = `${t.startPage.footer.imprint} | ${baseTitle}`
        description = imprintDescription
      } else if (path === '/legal') {
        title = `${t.startPage.footer.legal} | ${baseTitle}`
        description = legalDescription
      } else {
        title = `${baseTitle} | ${t.startPage.subtitle}`
      }
    } else if (!hasActiveSession) {
      title = `${baseTitle} | ${t.startPage.subtitle}`
    } else if (isGoalView && core.currentGoal) {
      title = `${core.currentGoal.title} | ${baseTitle}`
      description = core.currentGoal.description || defaultDescription
    }

    const canonicalPath = !hasAccess
      ? '/'
      : isQuickstartPath
        ? `/quickstart/${metadataLanguage}`
        : isWhitepaperPath
          ? `/whitepaper/${metadataLanguage}`
        : path
    const canonicalUrl = `${window.location.origin}${canonicalPath}`
    const finalDescription = trimDescription(description) || defaultDescription
    const robots = !hasAccess
      ? 'noindex, follow'
      : path === '/plugins'
        ? 'noindex, nofollow'
        : path === '/lernziel-feedback'
          ? 'noindex, follow'
          : 'index, follow'
    const imageUrl = `${window.location.origin}/images/social-preview.png`

    // The pages of the teacher area and of the books name themselves.
    if ((!isTrainerRoute(path) || !hasActiveSession) && path !== '/lernzielbuch') document.title = title
    document.documentElement.lang = metadataLanguage
    upsertMetaTag('name', 'description', finalDescription)
    upsertMetaTag('name', 'robots', robots)
    upsertMetaTag('name', 'googlebot', `${robots}, max-image-preview:large, max-snippet:-1, max-video-preview:-1`)
    upsertLinkTag('canonical', canonicalUrl)
    updateQuickstartAlternateLinks(window.location.origin, isQuickstartPath)
    upsertMetaTag('property', 'og:title', title)
    upsertMetaTag('property', 'og:description', finalDescription)
    upsertMetaTag('property', 'og:type', 'website')
    upsertMetaTag('property', 'og:url', canonicalUrl)
    upsertMetaTag('property', 'og:locale', metadataLanguage === 'en' ? 'en_US' : 'de_DE')
    upsertMetaTag('property', 'og:image', imageUrl)
    upsertMetaTag('name', 'twitter:card', 'summary_large_image')
    upsertMetaTag('name', 'twitter:title', title)
    upsertMetaTag('name', 'twitter:description', finalDescription)
    upsertMetaTag('name', 'twitter:image', imageUrl)
  }, [location, hasActiveSession, language, t, core.currentGoal])

  const handleLogout = () => {
    logoutInProgressRef.current = true
    clearActiveSkillpilotId(localStorage, sessionStorage)
    localStorage.removeItem('skillpilot_role')
    localStorage.removeItem('skillpilot_learner_landscape')
    sessionStorage.removeItem('skillpilot_ui_session_id')
    clearUnitStudyIntent()
    setHasSession(false)
    setSkillpilotId('')
    setPendingLandscapeId(null)
    setRole(null)
    core.setSelectedLandscapeId('')
    navigate('/', { replace: true })
  }

  useEffect(() => {
    if (!hasActiveSession) return
    if (isPublicRoute || isGuestCockpit) return // Don't redirect if on public route

    // Deep Link Enforcer for Goal Navigation
    if (role === 'learner') {
      const params = new URLSearchParams(location.search)
      const goalParam = params.get('goal') || params.get('g') || (
        window.location.pathname.startsWith('/learner/') ? '' : routeGoalToken
      )

      if (goalParam) {
        const targetPath = `/learner/${goalParam}`
        // Check if we are already at the target path (or deeper)
        if (window.location.pathname.startsWith(targetPath)) {
          // We successfully reached the goal. Clean up the query param to avoid locking navigation.
          params.delete('goal')
          params.delete('g')
          const newSearch = params.toString()
          navigate(`${window.location.pathname}${newSearch ? '?' + newSearch : ''}`, { replace: true })
          return
        } else {
          // We are meant to be at the goal but aren't yet. Force redirect.
          params.delete('goal')
          params.delete('g')
          const newSearch = params.toString()
          navigate(`${targetPath}${newSearch ? '?' + newSearch : ''}`, { replace: true })
          return
        }
      }
    }

    const desiredPath =
      role === 'learner' ? '/learner' : role === 'trainer' ? '/trainer' : '/explorer'
    // While a newer address is still on its way into this render, the two paths differ and nothing needs correcting.
    if (!location.pathname.startsWith(desiredPath) && !window.location.pathname.startsWith(desiredPath) && window.location.pathname !== '/') {
      const targetPath = routeGoalToken ? `${desiredPath}/${routeGoalToken}` : desiredPath
      navigate(targetPath + location.search, { replace: true })
    }
  }, [role, hasActiveSession, navigate, isPublicRoute, isGuestCockpit, location.pathname, location.search, routeGoalToken])

  // Direct check for /curricula using window.location to handle OAuth redirect cache issues
  // This ensures CurriculaView is rendered even if React Router state is out of sync
  if (isPublicRoute || window.location.pathname.startsWith('/curricula')) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <>
          <Routes>
            <Route path="/whitepaper/:lang?" element={<WhitepaperView />} />
            {VIDEO_ROUTES.map(route => (
              <Route key={route} path={`${route}/:lang?`} element={<PublicVideoView route={route} />} />
            ))}
            <Route path="/faq" element={<FaqView />} />
            <Route path="/faq/coach-setup" element={<CoachProviderMatrixView />} />
            <Route path="/plugins" element={<PluginCatalogView />} />
            {GOAL_PATHS_AVAILABLE && ['/weg/:name', '/path/:name'].map(path => <Route key={path} path={path} element={<GoalPathView learnerId={role === 'learner' && hasActiveSession ? sanitizedSkillpilotId : ''} />} />)}
        <Route path="/legal" element={<LegalView />} />
            <Route path="/privacy" element={<PrivacyView />} />
            <Route path="/imprint" element={<ImprintView />} />
            <Route path="/curricula" element={<CurriculaView />} />
            {!IS_PACKAGE_CONSUMER_BUILD && (
              <>
                <Route path="/lernzielbuch" element={<GoalBookView />} />
                <Route path="/lernziel-feedback" element={<GoalBookFeedbackPilotView />} />
              </>
            )}
            <Route path="/stats" element={<StatsView />} />
            <Route path="/successes" element={<SuccessView />} />
            <Route path="/quickstart/:lang?" element={<StoryView />} />
            {!IS_PACKAGE_CONSUMER_BUILD && (
              <>
              </>
            )}
            {!IS_PACKAGE_CONSUMER_BUILD && (
              <>
                <Route path="/users" element={<UsersView />} />
                <Route path="/workbench" element={<WorkbenchView />} />
                <Route path="/flashcard-editor" element={<FlashcardEditorView />} />
                <Route path="/graph-editor" element={<GraphEditorView />} />
                <Route path="/canonical-cluster-editor" element={<CanonicalClusterEditorView />} />
                <Route path="/composition-view-editor" element={<CompositionViewEditorView />} />
                <Route path="/semantic-atomicity-review" element={<SemanticAtomicityReviewView />} />
                <Route path="/goal-visualization-qa" element={<GoalVisualizationQaView />} />
                <Route path="/quality-dashboard" element={<CurriculumQualityDashboardView />} />
                <Route path="/curriculum-mapping-workbench" element={<CurriculumMappingWorkbenchView />} />
              </>
            )}
            {!IS_PACKAGE_CONSUMER_BUILD && (
              <Route path="/start/abi26-he-mathe-k1" element={<Abi26MatheStartView />} />
            )}
            {!IS_PACKAGE_CONSUMER_BUILD && (
              <Route path="/start/:campaignId" element={<Abi26MatheStartView />} />
            )}
          </Routes>
        </>
      </Suspense>
    )
  }

  const handleSessionStart = (
    id: string,
    landscapeId?: string,
    forceRole?: Role,
    forceGoalId?: string,
  ) => {
    const activeRole = forceRole || role
    if (!activeRole) return
    const sanitizedId = sanitizeSkillpilotId(id)
    setSkillpilotId(sanitizedId)
    setHasSession(true)
    setRole(activeRole) // Explicitly set role to avoid redirect race
    // An access the learner keeps with this tab only stays out of the durable storage. A start without an ID, as the course
    // planning or the map of a curriculum, leaves the ID that this browser remembers.
    if (sanitizedId && (activeRole !== 'learner' || readTabSkillpilotId(sessionStorage) !== sanitizedId)) {
      localStorage.setItem('skillpilot_id', sanitizedId)
    }
    localStorage.setItem('skillpilot_role', activeRole)
    const effectiveLandscapeId = activeRole === 'trainer'
      ? (landscapeId?.trim() ?? '')
      : normalizeLearnerLandscapeId(landscapeId)
    if (activeRole === 'trainer') {
      try {
        localStorage.removeItem('skillpilot_trainer_landscape')
      } catch {
        // The retired global trainer context is not required for the local
        // course organization.
      }
      // Whoever accepts the terms at an address of the teacher area stays there, with the curriculum that it names.
      if (isTeacherArea) return
      setPendingLandscapeId(effectiveLandscapeId || null)
      core.setSelectedLandscapeId(effectiveLandscapeId)
    } else if (effectiveLandscapeId) {
      setPendingLandscapeId(effectiveLandscapeId)
      core.setSelectedLandscapeId(effectiveLandscapeId)
    }
    const search = getSessionStartSearch(effectiveLandscapeId, activeRole, location.search)
    // Fallback to URL if not passed explicitly (for manual clicks). The route token is a goal id only.
    const params = new URLSearchParams(location.search)
    const routeGoalId = routeGoalToken && routeGoalToken !== sanitizedId ? routeGoalToken : ''
    const deepLinkGoal = forceGoalId || params.get('goal') || params.get('g') || routeGoalId

    if (activeRole === 'learner') {
      if (deepLinkGoal) {
        navigate(`/learner/${deepLinkGoal}${search}`)
      } else {
        navigate(`/learner${search}`)
      }
    } else if (activeRole === 'trainer') {
      navigate(`/trainer${search}`)
    } else {
      navigate(`/explorer${search}`)
    }
  }

  const sessionSetupElement = (
    <>
      <ToastHost toast={toast} />
      <SessionSetup
        role={role}
        setRole={setRole}
        skillpilotId={sanitizedSkillpilotId}
        setSkillpilotId={setSkillpilotId}
        onStart={handleSessionStart}
      />
    </>
  )

  if (isRootRoute(normalizedPath)) {
    return sessionSetupElement
  }

  if (asksForTerms) {
    return sessionSetupElement
  }

  if (core.runtimeCatalogState.mode === 'unavailable' && !isCoursePage) {
    return (
      <StatusScreen testId="runtime-catalog-error">
        Fehler beim Laden der Skill-Landschaften: {core.runtimeCatalogState.error.message}
      </StatusScreen>
    )
  }

  if (renderSessionSetup) {
    return sessionSetupElement
  }

  if (isReadingAddress || (core.loadingLandscapes && !isCoursePage)) {
    return (
      <StatusScreen loading>
        {role === 'learner' && !isGuestCockpit
          ? (language === 'en' ? 'Loading your cockpit …' : 'Dein Cockpit wird geladen …')
          : (language === 'en' ? 'Loading learning goals …' : 'Lernziele werden geladen …')}
      </StatusScreen>
    )
  }

  if (hasActiveSession && !core.selectedLandscapeId && !core.loadingLandscapes && !pendingLandscapeId && isExplorerRoute) {
    return <Navigate to="/" replace />
  }

  // Learners and explorers still need a landscape before entering their
  // workspace. Trainer course organization is the exception: each course owns
  // its curriculum, so the class overview intentionally starts without one.
  if (!core.selectedLandscapeId && !core.loadingLandscapes && !pendingLandscapeId && !isTeacherArea) {
    return sessionSetupElement
  }

  if (core.landscapeError && !isCoursePage) {
    return (
      <StatusScreen>
        Fehler beim Laden der Skill-Landschaften: {core.landscapeError.message}
      </StatusScreen>
    )
  }

  // Nur Fehler anzeigen, wenn wirklich keine Landscapes geladen wurden.
  if (core.landscapeEntries.length === 0 && !core.loadingLandscapes && !isCoursePage) {
    return (
      <StatusScreen>
        Keine Skill-Landschaften verfügbar.
      </StatusScreen>
    )
  }

  if (!core.currentGoal && !isCoursePage) {
    return (
      <StatusScreen>
        Für diese Landschaft wurden keine Lernziele gefunden.
      </StatusScreen>
    )
  }

  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <>
        <ToastHost toast={toast} />
        <Routes>
        <Route
          path="/learner/:goalId?"
          element={
            <LearnerView
              rootGoals={core.breadcrumbRootGoals}
              goalIndexAll={core.goalIndexAll}
              shownGoalIdOf={core.shownGoalIdOf}
              canonicalGoalSources={core.prerequisiteGoalSources}
              getMastery={core.getMasteryValue}
              currentGoal={core.currentGoal}
              onSelectGoal={core.handleSelectAbsolute}
              onSelectGoalInLandscape={core.handleNavigateToExternal}
              routeGoalId={core.currentRouteGoalId}
              skillpilotId={sanitizedSkillpilotId}
              landscapeId={core.selectedLandscapeId}
              landscapeSubject={currentLandscapeEntry?.meta.subject}
              currentLandscapeHasMatchedCompositionView={core.currentLandscapeHasMatchedCompositionView}
              activeFilter={core.activeFilter}
              onNotify={handleNotify}
              onLogout={handleLogout}
              availableLandscapes={availableLandscapes}
              rootLandscapeId={setupRootLandscapeId}
              onRefresh={core.refreshMastery}
              onScopeDataRefresh={core.refreshLearnerGraphData}
              parentMap={core.parentMapAll}
              onLandscapeChange={core.setSelectedLandscapeId}
            />
          }
        />
        <Route
          path="/trainer/:goalId?"
          element={
            <TrainerView
              landscapeEntries={core.landscapeEntries}
              loadingLandscapes={core.loadingLandscapes}
              landscapeError={core.landscapeError}
              runtimeCatalogState={core.runtimeCatalogState}
              onContextChange={core.handleTrainerContextChange}
              routeGoalId={core.currentRouteGoalId}
              currentLearnerId={trainerLearnerId}
              onSelectLearner={setTrainerLearnerId}
              goalShortKeyMap={core.goalShortKeyMap}
              onNotify={handleNotify}
            />
          }
        />
        <Route
          path="/explorer/:goalId?"
          element={isGuestCockpit ? (
            <LearnerView
              guest
              rootGoals={core.breadcrumbRootGoals}
              goalIndexAll={core.goalIndexAll}
              shownGoalIdOf={core.shownGoalIdOf}
              canonicalGoalSources={core.prerequisiteGoalSources}
              getMastery={core.getMasteryValue}
              currentGoal={core.currentGoal}
              onSelectGoal={core.handleSelectAbsolute}
              routeGoalId={core.currentRouteGoalId}
              skillpilotId=""
              landscapeId={core.selectedLandscapeId}
              landscapeSubject={currentLandscapeEntry?.meta.subject}
              currentLandscapeHasMatchedCompositionView={core.currentLandscapeHasMatchedCompositionView}
              activeFilter={core.activeFilter}
              onNotify={handleNotify}
              availableLandscapes={availableLandscapes}
              rootLandscapeId={setupRootLandscapeId}
              parentMap={core.parentMapAll}
            />
          ) : (
            <ExplorerView
              breadcrumbCrumbs={core.breadcrumbCrumbs}
              neighbors={core.filteredNeighbors}
              activeFilter={core.activeFilter}
              availableFilters={core.availableFilters}
              onFilterChange={core.handleFilterChange}
              externalRequires={core.externalRequires}
              currentGoal={core.currentGoal}
              getMastery={core.getMasteryValue}
              onNavigate={core.handleNavigateTo}
              onNavigateExternal={core.handleNavigateToExternal}
              onMasteryChange={core.handleMasteryChange}
              showLearnerTools={core.showLearnerTools}
              onLogout={handleLogout}
            />
          )}
        />
        <Route path="/legal" element={<LegalView />} />
        <Route path="/faq" element={<FaqView />} />
        <Route path="/faq/coach-setup" element={<CoachProviderMatrixView />} />
        <Route path="/plugins" element={<PluginCatalogView />} />
        <Route path="/privacy" element={<PrivacyView />} />
        <Route path="/imprint" element={<ImprintView />} />
        <Route path="/quickstart/:lang?" element={<StoryView />} />
        <Route path="/whitepaper/:lang?" element={<WhitepaperView />} />
        {!IS_PACKAGE_CONSUMER_BUILD && (
          <>
          </>
        )}
        {!IS_PACKAGE_CONSUMER_BUILD && (
          <Route path="/start/abi26-he-mathe-k1" element={<Abi26MatheStartView />} />
        )}
        {!IS_PACKAGE_CONSUMER_BUILD && (
          <Route path="/start/:campaignId" element={<Abi26MatheStartView />} />
        )}

        <Route path="/" element={null} />
        </Routes>
      </>
    </Suspense>
  )
}
export default App
