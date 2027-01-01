import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react'
import { GraduationCap, Play, Send } from 'lucide-react'
import ReactMarkdown, { type Components } from 'react-markdown'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import remarkGfm from 'remark-gfm'
import { BackLink } from '../components/BackLink'
import { PublicLandingFooter } from '../components/PublicLandingFooter'
import { StartPageBar } from '../components/StartPageBar'
import { openFilmSound, type FilmSound } from '../components/coachFilm/filmSound'
import { CopiedText } from '../components/learningStart/CopiedText'
import { readGuide, withPicturesBeside, type Guide } from '../components/quickstart/guide'
import { useLanguage } from '../contexts/LanguageContext'
import type { LabelLanguage } from '../utils/filterLabels'
import { getLearningStartCopy } from '../utils/learningStartCopy'
import { getPublicLandingCopy } from '../utils/publicLandingCopy'
import { LEARNER_START_PATH } from '../utils/publicLearningMap'
import '../components/courseBox/courseBox.css'
import '../components/learningStart/learningStart.css'
import '../components/quickstart/quickstart.css'

const QuickstartFilm = lazy(() => import('../components/quickstartFilm/QuickstartFilm'))

const COPY = {
  de: { loading: 'Die Anleitung wird geladen …', error: 'Die Anleitung konnte nicht geladen werden.', newTab: ' (neuer Tab)', yourTurn: 'Und jetzt du!' },
  en: { loading: 'Loading the guide …', error: 'The guide could not be loaded.', newTab: ' (new tab)', yourTurn: 'Now it’s your turn!' },
} as const

/** Other pages of the documentation stand on its own site. */
const DOCUMENTATION = /^\.\.\/(.+)\.md(#.+)?$/u
const addressOf = (href = '') => href.replace(DOCUMENTATION, 'https://enpasos.github.io/skillpilot/$1/$2')

const components = (language: LabelLanguage): Components => ({
  // A learner who follows the steps keeps them open.
  a: ({ href, children }) => href?.startsWith('#') ? <a href={href}>{children}</a>
    : <a href={addressOf(href)} target="_blank" rel="noreferrer">{children}<span className="sr-only">{COPY[language].newTab}</span></a>,
  img: ({ src, alt }) => <img src={`/${src}`} alt={alt} loading="lazy" decoding="async" />,
  // An address of its own is there to be copied.
  p: ({ node, children }) => {
    const [only, ...others] = node?.children ?? []
    if (others.length || only?.type !== 'element' || only.tagName !== 'code' || only.children[0]?.type !== 'text') return <p>{children}</p>
    return <div className="qs-address ls-card"><CopiedText text={only.children[0].value} copy={getLearningStartCopy(language).key} /></div>
  },
})

/** The way from the start page to the first problem, as a film and step by step. The address names the language. */
export function StoryView() {
  const { language: shown, showLanguage, setLanguage } = useLanguage(), { lang } = useParams(), { hash } = useLocation(), navigate = useNavigate()
  const wanted = lang?.toLowerCase(), language = wanted === 'de' || wanted === 'en' ? wanted : shown
  // The address is no choice, so it is not kept.
  useLayoutEffect(() => { if (shown !== language) showLanguage(language) }, [shown, language, showLanguage])
  if (lang !== language) return <Navigate to={`/quickstart/${language}${hash}`} replace />
  return <div className="learning-start-page lum-palette relative flex min-h-screen flex-col items-center px-4 pt-3 pb-5 text-text-primary transition-colors sm:px-8 sm:pt-4 lg:px-10">
    <StartPageBar titled onChooseLanguage={choice => { setLanguage(choice); navigate(`/quickstart/${choice}`) }} />
    <main className="qs" data-testid="quickstart">
      <BackLink className="ls-back" />
      <Quickstart key={language} language={language} />
    </main>
    <PublicLandingFooter language={language} />
  </div>
}

function Quickstart({ language }: { language: LabelLanguage }) {
  const copy = COPY[language], landing = getPublicLandingCopy(language).learning
  const [guide, setGuide] = useState<Guide | 'missing' | null>(null), [filmSound, setFilmSound] = useState<FilmSound | null>(null)
  useEffect(() => {
    const visit = new AbortController()
    fetch(`/story.${language}.md`, { signal: visit.signal })
      .then(response => { if (!response.ok) throw new Error(`The guide answered with ${response.status}`); return response.text() })
      .then(text => setGuide(readGuide(text)))
      .catch(() => { if (!visit.signal.aborted) setGuide('missing') })
    return () => visit.abort()
  }, [language])
  // The places of the page exist only now, so the browser could not go there by itself.
  useEffect(() => { if (guide) [...document.querySelectorAll('.qs [id]')].find(({ id }) => `#${encodeURIComponent(id)}` === window.location.hash)?.scrollIntoView() }, [guide])

  if (!guide) return <p className="qs-state" role="status">{copy.loading}</p>
  if (guide === 'missing') return <p className="qs-state" role="alert">{copy.error}</p>
  const { title, lead, film, sections } = guide, words = components(language), steps = sections.filter(({ number }) => number), others = sections.filter(({ number }) => !number)
  const start = <Link to={LEARNER_START_PATH} className="ls-next"><GraduationCap size={18} aria-hidden="true" />{landing.primaryAction}</Link>
  const closeFilm = (way: string) => { filmSound?.close(); setFilmSound(null); if (way === 'steps') goToSteps() }
  /** Also the keyboard goes on from the first step. */
  const goToSteps = () => { const first = document.getElementById(steps[0].id); first?.scrollIntoView(); first?.focus({ preventScroll: true }) }
  const text = (markdown: string) => <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[withPicturesBeside]} components={words}>{markdown}</ReactMarkdown>
  return <>
    <header className="qs-opening">
      <div>
        <p className="public-landing-eyebrow">{landing.quickstartAction}</p>
        <h1>{title}</h1>
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={words}>{lead}</ReactMarkdown>
        {start}
      </div>
      <button type="button" id="video" className="qs-film" data-testid="quickstart-film-open" onClick={() => setFilmSound(openFilmSound('quickstart-film', language))}>
        <img src={`/${film.picture}`} alt={film.alt} width={1600} height={900} decoding="async" />
        <span><i><Play size={17} fill="currentColor" aria-hidden="true" /></i>{film.label}</span>
      </button>
    </header>
    {steps.map(({ id, number, title, text: markdown }) => <section key={id} className="qs-step" aria-labelledby={id}>
      <h2 id={id} tabIndex={-1}><span className="qs-sign">{number}</span>{title}</h2>
      <div className="qs-text">{text(markdown)}</div>
    </section>)}
    <div className="qs-step qs-turn"><p><span className="qs-sign"><Send size={25} aria-hidden="true" /></span>{copy.yourTurn}</p>{start}</div>
    {others.map(({ id, title, text: markdown }) => <section key={id} className="qs-other ls-card" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {text(markdown)}
    </section>)}
    {filmSound && <Suspense fallback={null}><QuickstartFilm language={language} sound={filmSound} onClose={closeFilm} /></Suspense>}
  </>
}
