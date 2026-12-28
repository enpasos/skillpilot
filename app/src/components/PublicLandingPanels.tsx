import { lazy, Suspense, useState } from 'react'
import {
  BookOpen,
  BookOpenText,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  GraduationCap,
  Network,
  Play,
  Route,
  ShieldCheck,
  Timer,
  Trophy,
} from 'lucide-react'
import { useFilmLinkProps } from '../hooks/useFilmLinkProps'
import { Link } from 'react-router-dom'
import type { LabelLanguage } from '../utils/filterLabels'
import { comicCollectionPath } from '../utils/comicLinks'
import { getPublicLandingCopy } from '../utils/publicLandingCopy'
import { SkillPilotOverviewCard } from './SkillPilotOverviewCard'
import { LandingStoryStage, LandingStoryTrack } from './landingStory/LandingStory'
import { useLandingStory } from './landingStory/useLandingStory'
import { PublicLandingOer } from './PublicLandingOer'
import { goalPathExamples, PUBLIC_LEARNING_MAP_PATH } from '../utils/publicLearningMap'
import { openFilmSound, type FilmSound } from './coachFilm/filmSound'

const CoachFilm = lazy(() => import('./coachFilm/CoachFilm'))

interface AccessBannerCopy {
  text: string
  linkLabel: string
}

interface PublicLandingPanelsProps {
  language: LabelLanguage
  accessBanner: AccessBannerCopy
  onStartLearning: () => void
  onOpenCoursePlanning: () => void
}

const PUBLIC_GOAL_BOOK_PROMOTION_ENABLED = true

const panelClassName =
  'group relative overflow-hidden rounded-xl border border-border-color bg-white/50 transition-all duration-300 hover:shadow-md focus-within:shadow-md dark:bg-slate-800/50'

const actionGeometryClassName =
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900'

const neutralActionClassName =
  `${actionGeometryClassName} border-border-color bg-input-bg text-text-secondary`

const learningActionClassName =
  `${neutralActionClassName} hover:border-amber-300/80 hover:bg-amber-50/70 hover:text-amber-900 focus-visible:ring-amber-600 dark:hover:border-amber-600/70 dark:hover:bg-amber-950/25 dark:hover:text-amber-200 dark:focus-visible:ring-amber-400`

const teachingActionClassName =
  `${neutralActionClassName} hover:border-violet-300/80 hover:bg-violet-50/70 hover:text-violet-800 focus-visible:ring-violet-600 dark:hover:border-violet-600/70 dark:hover:bg-violet-950/25 dark:hover:text-violet-200 dark:focus-visible:ring-violet-400`

const curriculaActionClassName =
  `${neutralActionClassName} hover:border-sky-300/80 hover:bg-sky-50/70 hover:text-sky-800 focus-visible:ring-sky-600 dark:hover:border-sky-600/70 dark:hover:bg-sky-950/25 dark:hover:text-sky-200 dark:focus-visible:ring-sky-400`

const primaryActionClassName =
  `${actionGeometryClassName} shadow-sm focus-visible:ring-amber-600 dark:focus-visible:ring-amber-400`

const learningPanelClassName =
  'hover:border-amber-400/70 focus-within:border-amber-500 dark:hover:border-amber-500/60 dark:focus-within:border-amber-400'

const learningHeadingClassName =
  'transition-colors group-hover:text-amber-700 group-focus-within:text-amber-700 dark:group-hover:text-amber-300 dark:group-focus-within:text-amber-300'

const violetPanelClassName =
  'hover:border-violet-400/70 focus-within:border-violet-500 dark:hover:border-violet-500/60 dark:focus-within:border-violet-400'

const violetHeadingClassName =
  'transition-colors group-hover:text-violet-700 group-focus-within:text-violet-700 dark:group-hover:text-violet-300 dark:group-focus-within:text-violet-300'

const curriculaPanelClassName =
  'hover:border-sky-400/70 focus-within:border-sky-500 dark:hover:border-sky-500/60 dark:focus-within:border-sky-400'

const curriculaHeadingClassName =
  'transition-colors group-hover:text-sky-700 group-focus-within:text-sky-700 dark:group-hover:text-sky-300 dark:group-focus-within:text-sky-300'

export const PublicLandingPanels = ({
  language,
  accessBanner,
  onStartLearning,
  onOpenCoursePlanning,
}: PublicLandingPanelsProps) => {
  const copy = getPublicLandingCopy(language)
  const filmLinkProps = useFilmLinkProps(language)
  const { story, stage, track } = useLandingStory(language, copy.learning.story)
  const publicEdition = import.meta.env.MODE !== 'package-consumer'
  const showGoalBook = PUBLIC_GOAL_BOOK_PROMOTION_ENABLED && publicEdition
  const [filmSound, setFilmSound] = useState<FilmSound | null>(null)
  const openFilm = () => { story.rest(true); setFilmSound(openFilmSound(language)) }
  const closeFilm = () => { filmSound?.close(); setFilmSound(null); story.rest(false) }

  return (
    <section
      aria-label={copy.sectionLabel}
      data-testid="public-landing-panels"
      className="public-landing-panels grid w-full gap-4 lg:grid-cols-3"
    >
      <article
        data-testid="public-landing-panel-learning"
        className={`public-landing-hero ${panelClassName} p-5 ${learningPanelClassName}`}
      >
        <LandingStoryStage story={story} stage={stage} copy={copy.learning.story} language={language} imageCaption={copy.learning.imageCaption} onWatchFilm={publicEdition ? openFilm : undefined} />
        {filmSound && <Suspense fallback={null}><CoachFilm language={language} nextStep={copy.learning.story.nextStep} sound={filmSound} onClose={closeFilm} onStart={() => { closeFilm(); onStartLearning() }} /></Suspense>}
        <div className="public-landing-hero-veil" aria-hidden="true" />
        <LandingStoryTrack story={story} track={track} copy={copy.learning.story} />
        <p className="public-landing-eyebrow">{copy.learning.eyebrow}</p>
        <h2 className={`public-landing-hero-title text-text-primary ${learningHeadingClassName}`}>
          <span className="story-texts">{copy.learning.story.scenes.map(({ name, title }, index) => <span key={name} data-active={index === story.scene}>{title}</span>)}</span>
        </h2>
        <p className="public-landing-hero-description mt-1 text-sm leading-relaxed text-text-secondary">
          <span className="story-texts">{copy.learning.story.scenes.map(({ name, description }, index) => <span key={name} data-active={index === story.scene}>{description}</span>)}</span>
        </p>
        <div className="public-landing-hero-actions" role="group" aria-label={copy.learning.title}>
          <div className="flex flex-col items-start gap-2 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-center">
            <button
              type="button"
              onClick={onStartLearning}
              data-testid="public-landing-action-learning"
              className={`public-landing-hero-primary ${primaryActionClassName}`}
            >
              <GraduationCap size={14} aria-hidden="true" />
              <span>{copy.learning.primaryAction}</span>
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link
              to={`/quickstart/${language}`}
              data-testid="public-landing-action-quickstart"
              className={learningActionClassName}
            >
              <Timer size={14} className="text-amber-600 dark:text-amber-300" aria-hidden="true" />
              <span>{copy.learning.quickstartAction}</span>
            </Link>
            <Link
              to="/faq"
              data-testid="public-landing-action-faq"
              className={learningActionClassName}
            >
              <CircleHelp size={14} className="text-amber-600 dark:text-amber-300" aria-hidden="true" />
              <span>{copy.learning.faqAction}</span>
            </Link>
          </div>
        </div>

        <details
          data-testid="public-landing-access-notice"
          className="public-landing-hero-access group/access mt-4 border-t border-border-color pt-3 text-xs leading-relaxed text-text-secondary"
        >
          <summary className="flex cursor-pointer list-none items-start gap-2 font-semibold text-text-secondary marker:content-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 [&::-webkit-details-marker]:hidden">
            <ShieldCheck
              className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-300"
              size={16}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1">{copy.learning.accessSummary}</span>
            <ChevronDown
              aria-hidden="true"
              className="shrink-0 transition-transform group-open/access:rotate-180"
              size={16}
            />
          </summary>
          <div className="mt-3 min-w-0 whitespace-pre-line pl-6">
            {accessBanner.text.split('**').map((part, index) =>
              index % 2 === 1
                ? <strong key={index} className="font-bold text-text-primary">{part}</strong>
                : part
            )}{' '}
            <Link
              to="/faq/coach-setup"
              data-testid="public-landing-access-link"
              className="font-semibold text-amber-700 underline decoration-amber-300 underline-offset-2 hover:text-amber-800 dark:text-amber-300 dark:hover:text-amber-200"
            >
              {accessBanner.linkLabel}
            </Link>
          </div>
        </details>
      </article>

      <SkillPilotOverviewCard language={language} />

      <article
        data-testid="public-landing-panel-teaching"
        className={`${panelClassName} p-5 ${violetPanelClassName}`}
      >
        <h2 className={`flex items-center gap-2 text-lg font-semibold text-text-primary ${violetHeadingClassName}`}>
          <span>{copy.teaching.title}</span>
          <ClipboardList size={18} className="text-violet-500" aria-hidden="true" />
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-text-secondary">
          {copy.teaching.description}
        </p>
        <div className="mt-3">
          <button
            type="button"
            onClick={onOpenCoursePlanning}
            data-testid="public-landing-action-course-planning"
            className={teachingActionClassName}
          >
            <ClipboardList size={14} className="text-violet-600 dark:text-violet-300" aria-hidden="true" />
            <span>{copy.teaching.primaryAction}</span>
          </button>
        </div>
      </article>

      <article
        data-testid="public-landing-panel-curricula"
        className={`${panelClassName} ${curriculaPanelClassName} grid grid-cols-1 min-[480px]:grid-cols-[minmax(0,1fr)_38%]`}
      >
        <div data-testid="public-landing-curricula-content" className="min-w-0 p-5">
          <h2 className={`flex min-w-0 items-center gap-2 text-lg font-semibold text-text-primary ${curriculaHeadingClassName}`}>
            <span>{copy.curricula.title}</span>
            <Network size={18} className="shrink-0 text-sky-500" aria-hidden="true" />
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-text-secondary">
            {copy.curricula.description}
          </p>
          <ul className="mt-3 flex flex-wrap items-center gap-2" aria-label={copy.curricula.title}>
            {import.meta.env.MODE !== 'package-consumer' && (
              <li className="w-full">
                <Link
                  to={`/learning-map/${language}`}
                  {...filmLinkProps}
                  data-testid="public-landing-action-map-video"
                  className={curriculaActionClassName}
                >
                  <Play size={14} className="shrink-0 text-sky-600 dark:text-sky-300" aria-hidden="true" />
                  <span>{copy.curricula.mapVideoAction}</span>
                </Link>
              </li>
            )}
            <li>
              <Link
                to={PUBLIC_LEARNING_MAP_PATH}
                data-testid="public-landing-action-explorer"
                className={curriculaActionClassName}
              >
                <Network size={14} className="shrink-0 text-sky-600 dark:text-sky-300" aria-hidden="true" />
                <span>{copy.curricula.explorerAction}</span>
              </Link>
            </li>
            {goalPathExamples(language).slice(0, 1).map(example => (
              <li key={example.path}>
                <Link
                  to={example.path}
                  data-testid="public-landing-action-goal-path"
                  className={curriculaActionClassName}
                >
                  <Route size={14} className="shrink-0 text-sky-600 dark:text-sky-300" aria-hidden="true" />
                  <span>{copy.curricula.goalPathAction} {example.title}</span>
                </Link>
              </li>
            ))}
            {showGoalBook && (
              <li>
                <Link
                  to="/lernzielbuch"
                  data-testid="public-landing-action-goal-book"
                  className={curriculaActionClassName}
                >
                  <BookOpenText size={14} className="shrink-0 text-sky-600 dark:text-sky-300" aria-hidden="true" />
                  <span>{copy.curricula.goalBookAction}</span>
                </Link>
              </li>
            )}
            {import.meta.env.MODE !== 'package-consumer' && (
              <li>
                <a
                  href={comicCollectionPath(language)}
                  data-testid="public-landing-action-comics"
                  className={curriculaActionClassName}
                >
                  <BookOpen size={14} className="shrink-0 text-sky-600 dark:text-sky-300" aria-hidden="true" />
                  <span>{copy.curricula.comicsAction}</span>
                </a>
              </li>
            )}
            <li>
              <Link
                to="/curricula"
                data-testid="public-landing-action-curriculum-champions"
                className={curriculaActionClassName}
              >
                <Trophy size={14} className="shrink-0 text-sky-600 dark:text-sky-300" aria-hidden="true" />
                <span>{copy.curricula.championsAction}</span>
              </Link>
            </li>
          </ul>
        </div>
        <PublicLandingOer copy={copy.oer} />
      </article>
    </section>
  )
}
