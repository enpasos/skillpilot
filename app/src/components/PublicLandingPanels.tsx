import { lazy, Suspense, useState } from 'react'
import { BookOpen, BookOpenText, CircleHelp, ClipboardList, GraduationCap, Play, Timer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { rememberPlace, useReturnToPlace } from '../hooks/useReturnToPlace'
import type { LabelLanguage } from '../utils/filterLabels'
import { comicCollectionPath, comicSamples } from '../utils/comicLinks'
import { getPublicLandingCopy } from '../utils/publicLandingCopy'
import { FILM_COPY } from './coachFilm/filmScript'
import { openFilmSound, type FilmSound } from './coachFilm/filmSound'
import { LandingCourses } from './LandingCourses'
import { landingPill } from './landingPill'
import { LandingStoryStage, LandingStoryTrack } from './landingStory/LandingStory'
import { useLandingStory } from './landingStory/useLandingStory'
import { SkillPilotOverviewCard } from './SkillPilotOverviewCard'

const CoachFilm = lazy(() => import('./coachFilm/CoachFilm'))

interface PublicLandingPanelsProps {
  language: LabelLanguage
  onStartLearning: () => void
  onOpenCoursePlanning: () => void
}

const heroActionClassName =
  'inline-flex items-center gap-2 rounded-full border shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 dark:focus-visible:ring-amber-400 dark:focus-visible:ring-offset-slate-900'

/**
 * The start page answers in this order: what SkillPilot is (the story), what learning feels like (the film), what there is to
 * learn (the courses). Teachers and the idea follow. A link stands here once.
 */
export const PublicLandingPanels = ({ language, onStartLearning, onOpenCoursePlanning }: PublicLandingPanelsProps) => {
  const copy = getPublicLandingCopy(language)
  const { story, stage, track } = useLandingStory(language, copy.learning.story)
  const publicEdition = import.meta.env.MODE !== 'package-consumer'
  const comics = publicEdition ? comicSamples(language, 3) : []
  const [filmSound, setFilmSound] = useState<FilmSound | null>(null)
  const openFilm = () => { story.rest(true); setFilmSound(openFilmSound('coach-film', language)) }
  const closeFilm = () => { filmSound?.close(); setFilmSound(null); story.rest(false) }
  useReturnToPlace()

  return (
    <section
      aria-label={copy.sectionLabel}
      data-testid="public-landing-panels"
      className="public-landing-panels grid w-full gap-4 lg:grid-cols-[1.25fr_1fr]"
    >
      <article
        data-testid="public-landing-panel-learning"
        className="public-landing-hero group relative overflow-hidden rounded-xl border border-border-color p-5 transition-all duration-300 hover:border-amber-400/70 hover:shadow-md focus-within:border-amber-500 focus-within:shadow-md dark:hover:border-amber-500/60 dark:focus-within:border-amber-400"
      >
        <LandingStoryStage story={story} stage={stage} copy={copy.learning.story} language={language} imageCaption={copy.learning.imageCaption} />
        {filmSound && <Suspense fallback={null}><CoachFilm language={language} sound={filmSound} onClose={closeFilm} onStart={() => { closeFilm(); onStartLearning() }} /></Suspense>}
        <div className="public-landing-hero-veil" aria-hidden="true" />
        <LandingStoryTrack story={story} track={track} copy={copy.learning.story} />
        <p className="public-landing-eyebrow">{copy.learning.eyebrow}</p>
        <h2 className="public-landing-hero-title text-text-primary transition-colors group-hover:text-amber-700 group-focus-within:text-amber-700 dark:group-hover:text-amber-300 dark:group-focus-within:text-amber-300">
          <span className="story-texts">{copy.learning.story.scenes.map(({ name, title }, index) => <span key={name} data-active={index === story.scene}>{title}</span>)}</span>
        </h2>
        <p className="public-landing-hero-description mt-1 text-sm leading-relaxed text-text-secondary">
          <span className="story-texts">{copy.learning.story.scenes.map(({ name, description }, index) => <span key={name} data-active={index === story.scene}>{description}</span>)}</span>
        </p>
        <div className="public-landing-hero-actions" role="group" aria-label={copy.learning.title}>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onStartLearning}
              data-testid="public-landing-action-learning"
              className={`public-landing-hero-primary ${heroActionClassName}`}
            >
              <GraduationCap size={16} aria-hidden="true" />
              <span>{copy.learning.primaryAction}</span>
            </button>
            {publicEdition && (
              <button
                type="button"
                onClick={openFilm}
                data-testid="public-landing-action-film"
                className={`public-landing-hero-film ${heroActionClassName}`}
              >
                <Play size={15} aria-hidden="true" />
                <span>{FILM_COPY[language].open}</span>
              </button>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link to={`/quickstart/${language}`} data-testid="public-landing-action-quickstart" className={landingPill.learning}>
              <Timer size={15} className="shrink-0 text-amber-600 dark:text-amber-300" aria-hidden="true" />
              <span>{copy.learning.quickstartAction}</span>
            </Link>
            <Link to="/faq" data-testid="public-landing-action-faq" className={landingPill.learning}>
              <CircleHelp size={15} className="shrink-0 text-amber-600 dark:text-amber-300" aria-hidden="true" />
              <span>{copy.learning.faqAction}</span>
            </Link>
          </div>
        </div>
        <p data-testid="public-landing-access-notice" className="public-landing-hero-access text-[13px] leading-relaxed text-text-secondary">
          {copy.learning.access.text}{' '}
          <Link
            to="/faq/coach-setup"
            data-testid="public-landing-access-link"
            className="font-semibold text-amber-700 underline decoration-amber-300 underline-offset-2 hover:text-amber-800 dark:text-amber-300 dark:hover:text-amber-200"
          >
            {copy.learning.access.compareAction}
          </Link>
        </p>
      </article>

      <LandingCourses copy={copy.courses} language={language} />

      {/* The comics lead back to this address (scripts/generate_comic_pages.py). */}
      <article
        id="teaching"
        data-testid="public-landing-panel-teaching"
        className="group relative flex scroll-mt-6 flex-col-reverse justify-end gap-5 overflow-hidden rounded-xl border border-border-color bg-white/50 p-6 transition-all duration-300 hover:border-violet-400/70 hover:shadow-md focus-within:border-violet-500 focus-within:shadow-md min-[560px]:flex-row min-[560px]:justify-between dark:bg-slate-800/50 dark:hover:border-violet-500/60 dark:focus-within:border-violet-400"
      >
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-text-primary transition-colors group-hover:text-violet-700 group-focus-within:text-violet-700 dark:group-hover:text-violet-300 dark:group-focus-within:text-violet-300">
            {copy.teaching.title}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
            {publicEdition ? copy.teaching.description : copy.teaching.planningDescription}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {publicEdition && <>
              <a href={comicCollectionPath(language)} onClick={() => rememberPlace('teaching')} data-testid="public-landing-action-comics" className={landingPill.teaching}>
                <BookOpen size={15} className="shrink-0 text-violet-600 dark:text-violet-300" aria-hidden="true" />
                <span>{copy.teaching.comicsAction}</span>
              </a>
              <Link to="/lernzielbuch" data-testid="public-landing-action-goal-book" className={landingPill.teaching}>
                <BookOpenText size={15} className="shrink-0 text-violet-600 dark:text-violet-300" aria-hidden="true" />
                <span>{copy.teaching.goalBookAction}</span>
              </Link>
            </>}
            <button type="button" onClick={onOpenCoursePlanning} data-testid="public-landing-action-course-planning" className={landingPill.teaching}>
              <ClipboardList size={15} className="shrink-0 text-violet-600 dark:text-violet-300" aria-hidden="true" />
              <span>{copy.teaching.planningAction}</span>
            </button>
          </div>
          {publicEdition && <p data-testid="public-landing-license" className="mt-4 text-xs text-text-secondary">{copy.teaching.license}</p>}
        </div>
        {comics.length > 0 && (
          // The picture leads where the first link leads, so screen readers and the keyboard meet it once.
          <a href={comicCollectionPath(language)} onClick={() => rememberPlace('teaching')} aria-hidden="true" tabIndex={-1} data-testid="public-landing-comics" className="landing-comics">
            {comics.map(({ thumbPath }) => <img key={thumbPath} src={thumbPath} alt="" width={360} height={640} loading="lazy" decoding="async" />)}
          </a>
        )}
      </article>

      <SkillPilotOverviewCard language={language} />
    </section>
  )
}
