import React, { Fragment, useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, BookOpenText, HandHeart, MessageSquareText, Repeat, Target, UserRound, Users, Wrench } from 'lucide-react'
import { ThemeToggle } from '../components/ThemeToggle'
import { LanguageToggle } from '../components/LanguageToggle'
import { BackLink } from '../components/BackLink'
import { PublicPageHeader } from '../components/PublicPageHeader'
import { ChampionRoleManager, type ChampionRole } from '../components/ChampionRoleManager'
import { CourseQualityLadder } from '../components/CurriculumQualityBadge'
import { LevelStairs } from '../components/curricula/LevelStairs'
import { CurriculumFacts, OtherCurricula } from '../components/curricula/OtherCurricula'
import { ChampionLine, GITHUB_ISSUES, SubjectCard } from '../components/curricula/SubjectCard'
import { useReturnToPlace } from '../hooks/useReturnToPlace'
import { useTranslation } from '../hooks/useTranslation'
import { useLanguage } from '../contexts/LanguageContext'
import { curriculaOverview, curriculumTitle, type CurriculumEntry } from '../utils/curriculaOverview'
import { getCurriculaViewCopy } from '../utils/curriculaViewCopy'
import { getCurriculumQualityCopy } from '../utils/curriculumQualityPresentation'
import { getCourseQualityProfile } from '../utils/curriculumQualityTrafficLight'
import '../components/courseBox/courseBox.css'
import '../components/curricula/curricula.css'

interface CurriculaData {
  curricula: CurriculumEntry[]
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

const STEP_SIGNS = [BookOpenText, Target, MessageSquareText]
const PANEL_SIGNS = [HandHeart, Repeat, Wrench, Users]

export const CurriculaView: React.FC = () => {
  const [data, setData] = useState<CurriculaData | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [champions, setChampions] = useState<ChampionRole[]>([])
  const [championAccess, setChampionAccess] = useState<'loading' | 'ready' | 'signed_out' | 'error'>('loading')
  const [openDetails, setOpenDetails] = useState<string | null>(null)
  const t = useTranslation()
  const language = useLanguage().language === 'en' ? 'en' : 'de'
  const copy = getCurriculaViewCopy(language)
  // A refresh after a change keeps the page as it is until the answer arrives: the role
  // management stays mounted and can say what happened.
  const fetchUser = useCallback(async (refresh = false) => {
    if (!refresh) setChampionAccess('loading')
    try {
      const res = await fetch('/api/ui/curricula/champions/me')
      if (res.status === 401 || res.status === 403) {
        setChampions([])
        setChampionAccess('signed_out')
        return
      }
      if (!res.ok) throw new Error('Champion roles unavailable')
      setChampions(await res.json())
      setChampionAccess('ready')
    } catch {
      setChampions([])
      setChampionAccess('error')
    }
  }, [])

  useEffect(() => {
    fetchUser()
    const url = new URL(window.location.href)
    if (url.searchParams.get('auth_success')) {
      // Whoever comes back from GitHub signed in for the roles.
      window.history.replaceState({}, '', '/curricula#champion-roles')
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

  const overview = useMemo(() => curriculaOverview(data?.curricula ?? [], language), [data, language])

  if (loading) {
    return (
      <div role="status" className="curricula-page flex min-h-screen items-center justify-center p-6 text-text-primary">
        {t.curriculaPage.loading}
      </div>
    )
  }

  const header = <div className="cur-bar-top">
    <BackLink />
    <div className="flex items-center gap-3">
      <LanguageToggle />
      <ThemeToggle />
    </div>
  </div>

  if (!data || data.curricula.length === 0) {
    return (
      <div className="curricula-page min-h-screen px-4 py-4 text-text-primary sm:px-6 lg:px-10">
        <main className="mx-auto w-full max-w-6xl">
          {header}
          <PublicPageHeader align="left" title={copy.pageTitle} />
          {loadError ? (
            <>
              <p role="alert" className="mt-6 text-text-secondary">{copy.loadError}</p>
              <button
                type="button"
                onClick={() => void loadData()}
                className="mt-4 min-h-11 rounded-lg border border-border-color px-4 py-2 font-medium text-text-primary"
              >
                {copy.retry}
              </button>
            </>
          ) : <p className="mt-6 text-text-secondary">{t.curriculaPage.noData.title}</p>}
        </main>
      </div>
    )
  }

  const { cards, entries, others, school } = overview

  return (
    <div className="curricula-page lum-palette min-h-screen px-4 pb-14 pt-4 text-text-primary transition-colors sm:px-6 lg:px-10">
      <main className="mx-auto w-full max-w-6xl">
        {header}
        <div className="cur-intro">
          <PublicPageHeader align="left" title={copy.pageTitle} subtitle={copy.pageSubtitle} />
          <div>
            <ol className="cur-path">{copy.feedbackSteps.map((step, index) => {
              const Sign = STEP_SIGNS[index]
              return <li key={step}><span><Sign size={19} aria-hidden="true" /></span>{step}</li>
            })}</ol>
            <p>{copy.feedbackAccessNote}</p>
          </div>
        </div>

        <section aria-labelledby="curricula-subjects" data-testid="curricula-feedback-entry">
          <h2 id="curricula-subjects" className="cur-title">{copy.subjectsTitle}</h2>
          <p className="cur-lead">{copy.subjectsDescription} <a href="#levels" className="cur-link">{copy.levelsLink}</a></p>
          <ul className="cur-cards">
            {cards.map((entry) => {
              const { curriculum } = entry, profile = curriculum && getCourseQualityProfile(curriculum), open = openDetails === entry.id
              return <Fragment key={entry.id}>
                <SubjectCard entry={entry} language={language} details={curriculum ? { id: 'curricula-details', open,
                  name: profile ? copy.evidence : copy.aboutCourse, toggle: () => setOpenDetails(open ? null : entry.id) } : undefined} />
                {/* On a phone right below its card, on a wider screen below the row, whose other cards move up. */}
                {curriculum && open && <li id="curricula-details" className="cur-details cur-panel">
                  <h3>{curriculumTitle(curriculum, language)}</h3>
                  {profile && <CourseQualityLadder profile={profile} language={language} />}
                  <CurriculumFacts curriculum={curriculum} language={language} />
                </li>}
              </Fragment>
            })}
            <li className="cur-elsewhere">
              <strong>{copy.otherTitle}</strong>
              <span>{copy.otherDescription}</span>
              <a href={GITHUB_ISSUES} target="_blank" rel="noopener noreferrer">{copy.otherAction}<ArrowUpRight size={17} aria-hidden="true" /></a>
            </li>
          </ul>
        </section>

        <section id="levels" aria-labelledby="curricula-levels" className="scroll-mt-6" data-testid="curriculum-quality-overview-card">
          <h2 id="curricula-levels" className="cur-title">{copy.levelsTitle}</h2>
          <p className="cur-lead">{copy.levelsDescription}</p>
          <div className="cur-panel">
            {school && <p className="cur-extent">{copy.levelsExtent(school.goals.toLocaleString(language), school.subjects)}</p>}
            <LevelStairs entries={entries} language={language} />
            <p className="cur-note">
              {copy.statusLegend}{' '}<span className="cur-sign"><UserRound size={15} aria-hidden="true" /></span> {copy.humanTrialSign}. {getCurriculumQualityCopy(language).trialExplanation}
            </p>
            {school && school.champions.length > 0 && <div className="cur-note">
              {copy.schoolChampions}
              <ul>{school.champions.map((champion, index) => <ChampionLine key={champion.id ?? index} champion={champion} language={language} />)}</ul>
            </div>}
          </div>
          <OtherCurricula curricula={others} language={language} />
        </section>

        <section aria-labelledby="curricula-champion" className="cur-panel cur-champions">
          <img src={`/comic3/champion.${language}.jpg`} alt={copy.championComicAlt} width={1408} height={768} loading="lazy" decoding="async" />
          <div>
            <h2 id="curricula-champion" className="cur-title">{copy.championTitle}</h2>
            <p className="cur-lead">{copy.championDescription}</p>
            <dl>{copy.championPanels.map(({ title, text }, index) => {
              const Sign = PANEL_SIGNS[index]
              return <div key={title}><dt><Sign size={18} aria-hidden="true" />{title}</dt><dd>{text}</dd></div>
            })}</dl>
          </div>
        </section>

        <ChampionRoleManager
          language={language}
          access={championAccess}
          roles={champions}
          curricula={data.curricula}
          onSignIn={() => { window.location.href = '/oauth2/authorization/github' }}
          onReloadRoles={() => fetchUser(championAccess === 'ready')}
          onChanged={async () => { await Promise.all([fetchUser(true), loadData(true)]) }}
        />
      </main>
    </div>
  )
}
