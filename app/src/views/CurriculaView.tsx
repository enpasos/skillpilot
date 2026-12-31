import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ThemeToggle } from '../components/ThemeToggle'
import { LanguageToggle } from '../components/LanguageToggle'
import { MathText } from '../components/MathText'
import { mathTextPreview } from '../utils/mathSegments'
import { BackLink } from '../components/BackLink'
import { PublicPageHeader } from '../components/PublicPageHeader'
import { rememberPlace, useReturnToPlace } from '../hooks/useReturnToPlace'
import { useTranslation } from '../hooks/useTranslation'
import { useLanguage } from '../contexts/LanguageContext'
import { BadgeCheck, BookOpen } from 'lucide-react'
import { comicCoursePathForLandscape } from '../utils/comicLinks'
import {
  QualityStatusBadge, MaturityBadge, QualityLegend, CourseQualityLadder, BuildingBlockProgressLine, SchoolCourseLines,
} from '../components/CurriculumQualityBadge'
import { CurriculumQualityFilter as QualityFilterControls } from '../components/CurriculumQualityFilter'
import { ChampionRoleManager, type ChampionRole } from '../components/ChampionRoleManager'
import { levelOrder, maturityOrder, maturityClass, maturityCopy, type MaturityLevel } from '../utils/curriculumQualityPresentation'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../utils/curriculumDisplay'
import { getCurriculaChampionCopy } from '../utils/curriculaChampionCopy'
import { getCurriculaViewCopy } from '../utils/curriculaViewCopy'
import { goalBookDefinitionById, goalBookRoute } from '../utils/goalBookPublicationRegistry'
import {
  buildGymnasiumSubjectQualityRows,
  CURRICULUM_QUALITY_FILTER_AVAILABLE,
  getBuildingBlockProgress,
  getSchoolCourseQualities,
  getSubjectLevel,
  getCurriculumQualityStatus,
  getCourseQualityProfile,
  getGymnasiumSubjectQualityStatus,
  matchesCurriculumQualityFilter,
  type CurriculumQualityFilter,
  type CurriculumQualityStatus,
  type CurriculumHumanTrial,
  type BuildingBlockProgress,
  type SchoolCourseQuality,
  type CourseQualityProfile,
} from '../utils/curriculumQualityTrafficLight'

type ChampionEntry = ChampionRole

interface CurriculumSubjectQuality {
  landscapeId: string
  qualityStatus?: CurriculumQualityStatus | null
  humanTrial?: CurriculumHumanTrial | null
  subject: string
  maturity: MaturityLevel
  goals: number
  atomicGoals: number
  warnings: number
  failures: number
  buildingBlocks?: BuildingBlockProgress | null
  courses?: SchoolCourseQuality[] | null
}

interface CurriculumEntry {
  curriculumId: string
  title: string
  titleEn?: string
  description?: string
  descriptionEn?: string
  subject?: string
  country?: string
  region?: string
  totalAtomicGoals: number
  totalMastered: number
  qualityMaturity?: MaturityLevel | null
  courseQualityProfile?: CourseQualityProfile | null
  qualityStatus?: CurriculumQualityStatus | null
  humanTrial?: CurriculumHumanTrial | null
  humanTrialSubjectCount?: number
  qualityGoals?: number
  qualityAtomicGoals?: number
  qualityWarnings?: number
  qualityFailures?: number
  subjectQuality?: CurriculumSubjectQuality[]
  topLevelTopics?: string[]
  topLevelTopicsEn?: string[]
  champions: ChampionEntry[]
}

interface CurriculaData {
  curricula: CurriculumEntry[]
  defaultCurriculumId: string | null
  lastUpdatedAt: string
}

const isCurriculaData = (value: unknown): value is CurriculaData => {
  if (value === null || typeof value !== 'object') return false
  const curricula = (value as Record<string, unknown>).curricula
  return Array.isArray(curricula) && curricula.every((curriculum: unknown) => {
    if (curriculum === null || typeof curriculum !== 'object') return false
    const entry = curriculum as Record<string, unknown>
    return typeof entry.curriculumId === 'string'
      && typeof entry.title === 'string'
      && Array.isArray(entry.champions)
  })
}

type ChampionFilter = 'with' | 'without' | 'all'
type CategoryFilter = 'all' | 'school' | 'uni' | 'other'

function CurriculumDescription({ text, language }: { text: string; language: 'de' | 'en' }) {
  const [expanded, setExpanded] = useState(false)
  const id = React.useId()
  const preview = mathTextPreview(text, 180)
  const more = language === 'de' ? 'Mehr anzeigen' : 'Show more'
  const less = language === 'de' ? 'Weniger anzeigen' : 'Show less'

  return (
    <div data-testid="curriculum-description" className="mt-1 text-sm text-text-secondary">
      <p id={id} className="overflow-x-auto whitespace-pre-line break-words">
        <MathText text={expanded ? text : preview} />
      </p>
      {preview !== text && (
        <button type="button" aria-expanded={expanded} aria-controls={id}
          className="mt-1 text-sky-700 underline underline-offset-2 dark:text-sky-300"
          onClick={() => setExpanded(!expanded)}>
          {expanded ? less : more}
        </button>
      )}
    </div>
  )
}

const isMaturityLevel = (value: unknown): value is MaturityLevel =>
  maturityOrder.includes(value as MaturityLevel)

const getQualityTooltip = (
  quality: CurriculumSubjectQuality,
  copy: typeof maturityCopy.de | typeof maturityCopy.en,
): string => {
  const details = [
    `${copy.label}: ${quality.maturity}`,
    `${copy.goals}: ${quality.goals}`,
    `${copy.atomicGoals}: ${quality.atomicGoals}`,
    `${copy.warnings}: ${quality.warnings}`,
    `${copy.failures}: ${quality.failures}`,
  ]
  return `${details.join(' · ')} · ${copy.legend[quality.maturity]}`
}

export const CurriculaView: React.FC = () => {
  const [data, setData] = useState<CurriculaData | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [championFilter, setChampionFilter] = useState<ChampionFilter>('with')
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all')
  const [qualityFilter, setQualityFilter] = useState<CurriculumQualityFilter>('all')
  const [user, setUser] = useState<{ githubId: string; champions: ChampionEntry[] } | null>(null)
  const [championAccess, setChampionAccess] = useState<'loading' | 'ready' | 'signed_out' | 'error'>('loading')
  const t = useTranslation()
  const { language } = useLanguage()
  const localizedLanguage = language === 'en' ? 'en' : 'de'
  const championCopy = getCurriculaChampionCopy(localizedLanguage)
  const curriculaViewCopy = getCurriculaViewCopy(localizedLanguage)
  const qualityCopy = maturityCopy[localizedLanguage]
  const getCurriculumTitle = useCallback((curriculum: CurriculumEntry) => {
    return language === 'en'
      ? (curriculum.titleEn || curriculum.title)
      : curriculum.title
  }, [language])
  const getCurriculumDescription = useCallback((curriculum: CurriculumEntry) => {
    const fallback = curriculum.description ?? ''
    return language === 'en'
      ? (curriculum.descriptionEn || fallback)
      : fallback
  }, [language])
  const getChampionTopicTitle = useCallback((champion: ChampionEntry) => {
    return language === 'en'
      ? (champion.topicTitleEn || champion.topicTitle)
      : champion.topicTitle
  }, [language])
  const isChampionCertified = useCallback((champion: ChampionEntry) => (
    champion.trial?.state === 'completed'
  ), [])
  const getSubjectQuality = useCallback((curriculum: CurriculumEntry, landscapeId?: string | null) => (
    (curriculum.subjectQuality ?? []).find((quality) => quality.landscapeId === landscapeId) ?? null
  ), [])
  const getCurriculumQuality = useCallback((curriculum: CurriculumEntry): CurriculumSubjectQuality | null => {
    if (getCourseQualityProfile(curriculum) || !isMaturityLevel(curriculum.qualityMaturity)) {
      return null
    }
    return {
      landscapeId: curriculum.curriculumId,
      qualityStatus: curriculum.qualityStatus,
      humanTrial: curriculum.humanTrial,
      subject: curriculum.subject || getCurriculumTitle(curriculum),
      maturity: curriculum.qualityMaturity,
      goals: curriculum.qualityGoals ?? 0,
      atomicGoals: curriculum.qualityAtomicGoals ?? 0,
      warnings: curriculum.qualityWarnings ?? 0,
      failures: curriculum.qualityFailures ?? 0,
    }
  }, [getCurriculumTitle])
  const isCanonicalGymnasiumOverview = useCallback((curriculum: CurriculumEntry) => (
    curriculum.curriculumId === CANONICAL_GYMNASIUM_ROOT_ID
  ), [])
  // A refresh after a change keeps the page as it is until the answer arrives: the role
  // management stays mounted and can say what happened.
  const fetchUser = useCallback(async (refresh = false) => {
    if (!refresh) setChampionAccess('loading')
    try {
      const res = await fetch('/api/ui/curricula/champions/me')
      if (res.status === 401 || res.status === 403) {
        setUser(null)
        setChampionAccess('signed_out')
        return
      }
      if (!res.ok) throw new Error('Champion roles unavailable')
      const champions: ChampionEntry[] = await res.json()
      setUser({ githubId: champions[0]?.githubId ?? 'GitHub User', champions })
      setChampionAccess('ready')
    } catch {
      setUser(null)
      setChampionAccess('error')
    }
  }, [])

  useEffect(() => {
    fetchUser()
    const url = new URL(window.location.href)
    if (url.searchParams.get('auth_success')) {
      // Clear param
      window.history.replaceState({}, '', '/curricula')
    }
  }, [fetchUser])

  const loadData = useCallback(async (refresh = false) => {
    if (!refresh) {
      setLoading(true)
      setLoadError(false)
    }
    try {
      const response = await fetch('/api/ui/curricula')
      if (!response.ok) throw new Error(`Curricula unavailable (HTTP ${response.status})`)
      const payload: unknown = await response.json()
      if (!isCurriculaData(payload)) throw new Error('Invalid curricula response')
      setData(payload)
    } catch (err) {
      console.error('Failed to load curricula', err)
      // A failed refresh keeps the directory already shown.
      if (refresh) return
      setData(null)
      setLoadError(true)
    } finally {
      if (!refresh) setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  useReturnToPlace(!loading)

  const championComicSrc = language === 'de' ? '/comic3/champion.de.png' : '/comic3/champion.en.png'

  const getCategory = useCallback((curriculum: CurriculumEntry): CategoryFilter => {
    const title = (curriculum.title ?? '').toUpperCase()
    const titleEn = (curriculum.titleEn ?? '').toUpperCase()
    const subject = (curriculum.subject ?? '').toUpperCase()
    const combined = `${title} ${titleEn} ${subject}`

    const schoolKeywords = [
      'GRUNDSCHULE',
      'MITTELSCHULE',
      'REALSCHULE',
      'GYMNASIUM',
      'FOS',
      'BOS',
      'WIRTSCHAFTSSCHULE',
      'BERUFSOBERSCHULE',
      'FACHOBERSCHULE',
      'GYM',
      'GESAMT',
      'SEKUNDARSTUFE',
      'SCHULE',
    ]
    if (schoolKeywords.some((keyword) => combined.includes(keyword))) {
      return 'school'
    }

    const uniKeywords = [
      'BACHELOR',
      'MASTER',
      'UNIVERSITÄT',
      'UNIVERSITAET',
      'UNIVERSITY',
      'HOCHSCHULE',
      'UNI',
      'TUM',
      'HEIDELBERG',
      'MANNHEIM',
      'DARMSTADT',
    ]
    if (uniKeywords.some((keyword) => combined.includes(keyword))) {
      return 'uni'
    }

    const otherKeywords = ['CEFR', 'SPRACHE', 'LANGUAGE', 'WEITERBILDUNG']
    if (otherKeywords.some((keyword) => combined.includes(keyword))) {
      return 'other'
    }

    return 'other'
  }, [])

  const filteredCurricula = useMemo(() => {
    if (!data) {
      return []
    }
    return data.curricula.filter((curriculum) => {
      const hasChampions = curriculum.champions.length > 0
      const championMatch =
        championFilter === 'all' ||
        (championFilter === 'with' ? hasChampions : !hasChampions)

      const categoryMatch =
        categoryFilter === 'all' || getCategory(curriculum) === categoryFilter

      const qualityStatus = getCurriculumQualityStatus(curriculum)
      const qualityMatch = !CURRICULUM_QUALITY_FILTER_AVAILABLE
        || (isCanonicalGymnasiumOverview(curriculum)
          ? qualityFilter === 'all' || (curriculum.subjectQuality ?? []).some((quality) => matchesCurriculumQualityFilter(getCurriculumQualityStatus(quality), qualityFilter))
          : matchesCurriculumQualityFilter(qualityStatus, qualityFilter))

      return championMatch && categoryMatch && qualityMatch
    })
  }, [data, championFilter, categoryFilter, qualityFilter, getCategory, isCanonicalGymnasiumOverview])

  const handleConnect = () => {
    window.location.href = '/oauth2/authorization/github'
  }

  if (loading) {
    return (
      <div role="status" className="min-h-screen bg-chat-bg text-text-primary p-6 flex items-center justify-center">
        {t.curriculaPage.loading}
      </div>
    )
  }

  if (!data || data.curricula.length === 0) {
    return (
      <div className="min-h-screen bg-chat-bg text-text-primary p-6 flex flex-col items-center justify-center space-y-4 relative">
        <div className="absolute left-6 top-[18px]">
          <BackLink />
        </div>
        <div className="absolute top-6 right-6 flex items-center gap-4">
          <LanguageToggle />
          <ThemeToggle />
        </div>
        <h1 className="text-3xl font-bold text-slate-700 dark:text-slate-200">
          {t.startPage.cards.curricula?.title || 'Curricula'}
        </h1>
        {loadError ? (
          <>
            <p role="alert" className="text-text-secondary">{curriculaViewCopy.loadError}</p>
            <button
              type="button"
              onClick={() => void loadData()}
              className="min-h-11 rounded-lg border border-border-color px-4 py-2 font-medium text-text-primary"
            >
              {curriculaViewCopy.retry}
            </button>
          </>
        ) : <p className="text-text-secondary">{t.curriculaPage.noData.title}</p>}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-chat-bg text-text-primary overflow-y-auto transition-colors duration-300 relative">
      <div className="absolute left-6 top-[18px]">
        <BackLink />
      </div>
      <div className="absolute top-6 right-6 flex items-center gap-4">
        <LanguageToggle />
        <ThemeToggle />
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-10">
        <PublicPageHeader
          className="pt-10 md:pt-0"
          title={curriculaViewCopy.pageTitle}
          subtitle={curriculaViewCopy.pageSubtitle}
        />

        <section
          aria-labelledby="curricula-feedback-title"
          data-testid="curricula-feedback-entry"
          className="rounded-3xl border border-sky-200 bg-sky-50/80 p-6 shadow-sm dark:border-sky-900 dark:bg-sky-950/30 md:p-8"
        >
          <h2 id="curricula-feedback-title" className="text-2xl font-semibold text-text-primary">
            {curriculaViewCopy.feedbackTitle}
          </h2>
          <p className="mt-2 text-text-secondary">{curriculaViewCopy.feedbackDescription}</p>
          <p className="mt-3 text-sm text-text-primary">{curriculaViewCopy.feedbackSteps}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {curriculaViewCopy.feedbackSubjects.map(({ label, bookId }) => (
              <div key={bookId} data-testid="curricula-feedback-subject" className="flex min-w-0 flex-col gap-3 rounded-xl border border-border-color bg-white/80 p-4 dark:bg-slate-900/60">
                <h3 className="break-words font-semibold text-text-primary">{label}</h3>
                {goalBookDefinitionById(bookId) ? (
                  <Link
                    to={goalBookRoute(bookId)}
                    aria-label={`${label}: ${curriculaViewCopy.openGoals}`}
                    className="mt-auto rounded-lg bg-sky-700 px-3 py-2 text-center text-sm font-medium text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                  >
                    {curriculaViewCopy.openGoals}
                  </Link>
                ) : (
                  <>
                    <p className="text-xs text-text-secondary">{curriculaViewCopy.feedbackNotAvailable}</p>
                    <a
                      href="https://github.com/enpasos/skillpilot/issues"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${label}: ${curriculaViewCopy.githubFallback}`}
                      className="mt-auto text-sm text-sky-700 underline underline-offset-4 dark:text-sky-300"
                    >
                      {curriculaViewCopy.githubFallback}
                    </a>
                  </>
                )}
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-text-secondary">{curriculaViewCopy.feedbackAccessNote}</p>
          <div className="mt-6 border-t border-border-color pt-4">
            <h3 className="font-semibold text-text-primary">{curriculaViewCopy.githubTitle}</h3>
            <p className="mt-2 text-sm text-text-secondary">{curriculaViewCopy.githubDescription}</p>
            <p className="mt-2 text-sm text-text-secondary">{curriculaViewCopy.otherCurriculaFeedback}</p>
            <a
              href="https://github.com/enpasos/skillpilot/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm text-sky-700 underline underline-offset-4 dark:text-sky-300"
            >
              {curriculaViewCopy.githubAction}
            </a>
          </div>
        </section>

        <ChampionRoleManager
          language={localizedLanguage}
          access={championAccess}
          roles={user?.champions ?? []}
          curricula={data.curricula}
          onSignIn={handleConnect}
          onReloadRoles={() => fetchUser(championAccess === 'ready')}
          onChanged={async () => { await Promise.all([fetchUser(true), loadData(true)]) }}
        />

        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-md rounded-3xl border border-border-color p-6 md:p-8 shadow-xl">
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="text-2xl font-semibold text-text-primary">
                {curriculaViewCopy.championIntroTitle}
              </h2>
              <p className="text-text-secondary mt-2">
                {curriculaViewCopy.championIntroDescription}
              </p>
            </div>
            <div className="rounded-2xl border border-border-color bg-white/70 dark:bg-slate-900/40 p-4">
              <img
                src={championComicSrc}
                alt={t.curriculaPage.intro.comicAlt}
                className="w-full h-auto rounded-xl"
                loading="lazy"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {curriculaViewCopy.championPanels.map((panel, index) => (
                <div
                  key={`${panel.title}-${index}`}
                  className="rounded-2xl border border-border-color bg-white/60 dark:bg-slate-900/30 p-4"
                >
                  <div className="text-xs uppercase tracking-wider text-text-secondary">{panel.title}</div>
                  <div className="text-sm text-text-primary mt-2">{panel.text}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-text-primary">
                {t.curriculaPage.directory.title}
              </h2>
              <p className="text-text-secondary mt-2">
                {t.curriculaPage.directory.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-xs uppercase tracking-wider text-text-secondary">
                  {t.curriculaPage.directory.filters.championsLabel}
                </span>
                <div className="flex flex-wrap gap-1 rounded-lg border border-border-color bg-input-bg p-1">
                  {(['with', 'without', 'all'] as ChampionFilter[]).map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setChampionFilter(filter)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${championFilter === filter
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'text-text-secondary hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                    >
                      {t.curriculaPage.directory.filters.champions[filter]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs uppercase tracking-wider text-text-secondary">
                  {t.curriculaPage.directory.filters.categoryLabel}
                </span>
                <div className="flex flex-wrap gap-1 rounded-lg border border-border-color bg-input-bg p-1">
                  {(['all', 'school', 'uni', 'other'] as CategoryFilter[]).map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setCategoryFilter(filter)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${categoryFilter === filter
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'text-text-secondary hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                    >
                      {t.curriculaPage.directory.filters.categories[filter]}
                    </button>
                  ))}
                </div>
              </div>
              {CURRICULUM_QUALITY_FILTER_AVAILABLE && (
                <div className="flex flex-col gap-1">
                  <span className="text-xs uppercase tracking-wider text-text-secondary">
                    {curriculaViewCopy.qualityFilterLabel}
                  </span>
                  <QualityFilterControls value={qualityFilter} onChange={setQualityFilter} language={localizedLanguage} />
                </div>
              )}
            </div>
          </div>
          {filteredCurricula.length === 0 ? (
            <div className="text-sm text-text-secondary">
              {t.curriculaPage.directory.filters.empty}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCurricula.map((curriculum) => (
                <div
                  key={curriculum.curriculumId}
                  id={curriculum.curriculumId}
                  className={`min-w-0 scroll-mt-6 rounded-2xl border border-border-color bg-white/40 p-5 dark:bg-slate-800/40 ${
                    isCanonicalGymnasiumOverview(curriculum) ? 'md:col-span-2' : ''
                  }`}
                  data-testid={isCanonicalGymnasiumOverview(curriculum)
                    ? 'curriculum-quality-overview-card'
                    : undefined}
                >
                  {(() => {
                    const hasCurriculumCertificate = !isCanonicalGymnasiumOverview(curriculum) && curriculum.qualityStatus === 'human_trial_completed'
                    const curriculumTitle = getCurriculumTitle(curriculum)
                    const curriculumQuality = getCurriculumQuality(curriculum)
                    const showCurriculumQuality = curriculumQuality && !isCanonicalGymnasiumOverview(curriculum)
                    const qualityStatus = getCurriculumQualityStatus(curriculum)
                    return (
                      <div className="text-lg font-semibold text-text-primary flex flex-wrap items-center gap-2">
                        <span>{curriculumTitle}</span>
                        {hasCurriculumCertificate && (
                          <BadgeCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        )}
                        {showCurriculumQuality && (
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${maturityClass[curriculumQuality.maturity]}`}
                            title={getQualityTooltip(curriculumQuality, qualityCopy)}
                          >
                            {curriculumQuality.maturity}
                          </span>
                        )}
                        {CURRICULUM_QUALITY_FILTER_AVAILABLE && !isCanonicalGymnasiumOverview(curriculum) && (
                          <QualityStatusBadge status={qualityStatus} language={localizedLanguage} />
                        )}
                      </div>
                    )
                  })()}
                  <CurriculumDescription
                    key={localizedLanguage}
                    text={getCurriculumDescription(curriculum).trim() || t.curriculaPage.directory.noDescription}
                    language={localizedLanguage}
                  />
                  {curriculum.humanTrial?.state === 'in_progress' && curriculum.humanTrial.scopeCoverage === 'partial' && (
                    <p className="mt-1 text-xs text-text-secondary">{localizedLanguage === 'en' ? 'Trial scope: ' : 'Erprobungsumfang: '}{curriculum.humanTrial.scopeLabel}</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-text-secondary">
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                        {t.curriculaPage.stats.goals}: {curriculum.totalAtomicGoals}
                      </span>
                      {comicCoursePathForLandscape(curriculum.curriculumId, localizedLanguage) && (
                        <a
                          href={comicCoursePathForLandscape(curriculum.curriculumId, localizedLanguage)}
                          onClick={() => rememberPlace(curriculum.curriculumId)}
                          data-testid="curriculum-comics-link"
                          className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-500/10 px-2.5 py-0.5 text-xs font-medium text-sky-700 hover:bg-sky-500/20 dark:text-sky-300 transition-colors"
                        >
                          <BookOpen aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {localizedLanguage === 'en'
                              ? 'Idea comics with printable sheets'
                              : 'Ideen-Comics mit Blättern zum Ausdrucken'}
                          </span>
                        </a>
                      )}
                    </div>

                    <div className="mt-2 flex items-center">
                      {/* Hiding Mastered badge
                    <span className="inline-flex items-center rounded-full bg-emerald-50 dark:bg-emerald-900/30 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 ring-1 ring-inset ring-emerald-600/20 dark:ring-emerald-500/30">
                      {t.curriculaPage.stats.masteredShort}: {curriculum.totalMastered}
                    </span>
                    */}
                    </div>
                  </div>
                  <div className="mt-4 flex justify-between items-end">
                    <div className="text-xs text-text-secondary">
                      {/* Spacer or additional info */}
                    </div>
                  </div>

                  {CURRICULUM_QUALITY_FILTER_AVAILABLE && isCanonicalGymnasiumOverview(curriculum) && (() => {
                    const qualityRows = buildGymnasiumSubjectQualityRows(
                      curriculum.topLevelTopics,
                      curriculum.topLevelTopicsEn,
                      curriculum.subjectQuality,
                      localizedLanguage,
                    ).map((row) => {
                      const courses = getSchoolCourseQualities(row.quality?.courses)
                      return { ...row, courses, level: getSubjectLevel(row.quality?.maturity, courses) }
                    }).sort((left, right) => (
                      levelOrder.findIndex((level) => level === right.level)
                      - levelOrder.findIndex((level) => level === left.level)
                      || left.subject.localeCompare(right.subject, localizedLanguage)
                    ))
                    if (qualityRows.length === 0) return null
                    const hasMaturityDetails = qualityRows.some((row) => row.quality != null)
                    return (
                      <div className="mt-4 rounded-xl border border-border-color bg-white/60 p-3 dark:bg-slate-900/30">
                        <div className="text-xs uppercase tracking-wider text-text-secondary">
                          {qualityCopy.subjectStatusTitle}
                        </div>
                        <p className="mt-1 text-xs text-text-secondary">
                          {localizedLanguage === 'en'
                            ? `Human QA in ${curriculum.humanTrialSubjectCount ?? 0} subjects`
                            : `Menschliche QS in ${curriculum.humanTrialSubjectCount ?? 0} Fächern`}
                        </p>
                        <div
                          className="mt-3 grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr))]"
                          data-testid="curriculum-quality-grid"
                        >
                          {qualityRows.map(({ subject, quality, courses, level }) => {
                            const qualityStatus = getGymnasiumSubjectQualityStatus(quality)
                            const statusTitle = qualityStatus ? curriculaViewCopy.qualityStatusTitle(qualityStatus) : (localizedLanguage === 'en' ? 'Quality status unavailable' : 'Prüfstand nicht verfügbar')
                            const blockProgress = courses.length ? null : getBuildingBlockProgress(quality?.buildingBlocks)
                            const trialScope = quality?.humanTrial?.state === 'in_progress' && quality.humanTrial.scopeCoverage === 'partial'
                              ? quality.humanTrial.scopeLabel : null
                            return (
                              <div
                                key={quality?.landscapeId ?? subject}
                                className="grid min-w-0 grid-cols-1 gap-2 rounded-lg border border-border-color bg-white/70 px-3 py-2 text-xs sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center dark:bg-slate-900/40"
                                data-testid="curriculum-quality-row"
                                title={quality
                                  ? `${statusTitle} · ${getQualityTooltip(quality, qualityCopy)}`
                                  : statusTitle}
                              >
                                <span lang={localizedLanguage} className="min-w-0 hyphens-auto break-words font-medium text-text-primary">{subject}</span>
                                <span className="flex max-w-full flex-wrap items-center gap-1.5 sm:justify-end">
                                  <QualityStatusBadge status={qualityStatus} language={localizedLanguage} />
                                  <MaturityBadge level={level} language={localizedLanguage} />
                                </span>
                                {courses.length > 0 && <SchoolCourseLines courses={courses} language={localizedLanguage} />}
                                {(blockProgress || trialScope) && <span className="col-span-full flex min-w-0 flex-wrap gap-x-3 gap-y-1 break-words text-text-secondary">
                                  {blockProgress && <BuildingBlockProgressLine progress={blockProgress} language={localizedLanguage} />}
                                  {trialScope && <span>{localizedLanguage === 'en' ? 'Trial scope: ' : 'Erprobungsumfang: '}{trialScope}</span>}
                                </span>}
                              </div>
                            )
                          })}
                        </div>
                        {hasMaturityDetails && (
                          <div className="mt-3 border-t border-border-color pt-3">
                            <QualityLegend language={localizedLanguage} />
                          </div>
                        )}
                      </div>
                    )
                  })()}

                  {(() => {
                    const courseProfile = getCourseQualityProfile(curriculum)
                    return courseProfile ? <CourseQualityLadder profile={courseProfile} language={localizedLanguage} /> : null
                  })()}

                  {/* Topics Preview */}
                  <div className="mt-4 border-t border-border-color pt-3">
                    <div className="text-xs uppercase tracking-wider text-text-secondary mb-2">
                      {t.curriculaPage.directory.filters.scopeLabel || curriculaViewCopy.topicsLabel}
                    </div>
                    {(() => {
                      const topics = language === 'en'
                        ? (curriculum.topLevelTopicsEn && curriculum.topLevelTopicsEn.length > 0
                          ? curriculum.topLevelTopicsEn
                          : curriculum.topLevelTopics)
                        : curriculum.topLevelTopics
                      return topics && topics.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {topics.map((topic, idx) => (
                          <span key={idx} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-text-secondary dark:bg-slate-800">{topic}</span>
                        ))}
                      </div>
                    ) : (
                      <div className="text-xs text-text-secondary italic">
                        {curriculaViewCopy.noTopicsAvailable}
                      </div>
                    )
                    })()}
                  </div>

                  <div className="mt-4 border-t border-border-color pt-4">
                    <div className="text-xs uppercase tracking-wider text-text-secondary">
                      {t.curriculaPage.directory.championsLabel}
                    </div>
                    {curriculum.champions.length === 0 ? (
                      <div className="text-xs text-text-secondary mt-2">
                        {t.curriculaPage.directory.noChampions}
                      </div>
                    ) : (
                      <div className="mt-3 space-y-3">
                        {curriculum.champions.map((champion, index) => {
                          const championTopicTitle = getChampionTopicTitle(champion)
                          const championQuality = champion.topicId
                            ? getSubjectQuality(curriculum, champion.topicId)
                            : getCurriculumQuality(curriculum)
                          return (
                          <div
                            key={`${curriculum.curriculumId}-${champion.githubId}-${index}`}
                            className="flex flex-col gap-3 rounded-xl border border-border-color bg-white/70 dark:bg-slate-900/40 p-3"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <a
                                  href={`https://github.com/${champion.githubId}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm font-semibold text-sky-700 dark:text-sky-300 hover:underline"
                                >
                                  @{champion.githubId}
                                </a>
                                {isChampionCertified(champion) && (
                                  <BadgeCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-300" aria-label={localizedLanguage === 'en' ? 'Human-tested within the displayed scope' : 'Im angezeigten Umfang menschlich erprobt'} />
                                )}
                              </div>
                              {championTopicTitle && (
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${isChampionCertified(champion)
                                    ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 ring-emerald-700/10 dark:ring-emerald-300/20'
                                    : 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 ring-sky-700/10 dark:ring-sky-300/20'
                                    }`}
                                  title={championQuality ? getQualityTooltip(championQuality, qualityCopy) : undefined}
                                >
                                  {championTopicTitle}
                                  {championQuality && (
                                    <span className={`rounded-full border px-1.5 py-0 text-[10px] font-semibold ${maturityClass[championQuality.maturity]}`}>
                                      {championQuality.maturity}
                                    </span>
                                  )}
                                  {isChampionCertified(champion) && (
                                    <BadgeCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                  )}
                                </span>
                              )}
                              <div className="text-xs text-text-secondary">
                                {t.curriculaPage.table.skillpilotId}: {champion.skillpilotIdMasked}
                              </div>
                            </div>
                            {champion.trial && champion.trial.state !== 'not_started' && (
                              <p className="text-xs text-text-secondary">
                                {champion.trial.state === 'completed'
                                  ? (localizedLanguage === 'en' ? 'Human-tested' : 'Menschlich erprobt')
                                  : champion.trial.state === 'in_progress'
                                    ? (localizedLanguage === 'en' ? 'Human QA in progress' : 'Menschliche QS läuft')
                                    : (localizedLanguage === 'en' ? 'Trial paused or needs updating' : 'Erprobung pausiert oder zu aktualisieren')}
                                {' · '}{champion.trial.scopeLabel}
                                {champion.trial.scopeCoverage === 'partial' ? (localizedLanguage === 'en' ? ' · limited scope' : ' · begrenzter Umfang') : ''}
                                {' · '}{localizedLanguage === 'en' ? 'Content-bound practice evidence' : 'Inhaltsgebundene Praxisnachweise'}: {champion.trial.practicedGoals} / {champion.trial.requiredGoals}
                              </p>
                            )}
                            <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
                              <div className="flex flex-col">
                                <span className="uppercase tracking-wider" title={championCopy.achievementsTooltip}>
                                  {curriculaViewCopy.learningProgressLabel}
                                </span>
                                <span className="text-sm font-semibold text-text-primary">
                                  {champion.masteredCount ?? 0}
                                  {champion.totalTopicGoals ? ` / ${champion.totalTopicGoals}` : ''}
                                </span>
                              </div>
                              {championQuality && (
                                <div className="flex flex-col">
                                  <span
                                    className="uppercase tracking-wider"
                                    title={getQualityTooltip(championQuality, qualityCopy)}
                                  >
                                    {qualityCopy.label}
                                  </span>
                                  <span className={`mt-0.5 inline-flex w-fit rounded-full border px-2 py-0.5 text-xs font-semibold ${maturityClass[championQuality.maturity]}`}>
                                    {championQuality.maturity}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div >
    </div >
  )
}
