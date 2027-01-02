import { useEffect, useState } from 'react'
import { Languages, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { LabelLanguage } from '../../utils/filterLabels'
import { BackLink } from '../BackLink'
import { CoachFilmPath } from './CoachFilm'
import { COACH_FILMS } from './filmFlight'
import { FilmStage } from './FilmStage'
import { openFilmSound, type FilmSound } from './filmSound'

interface CoachFilmPageProps { language: LabelLanguage; route: string; title: string; description: string }

/** The film on its own page. A browser only lets it speak after a click, so it waits with its best picture. */
export default function CoachFilmPage({ language, route, title, description }: CoachFilmPageProps) {
  const film = COACH_FILMS[language], other = language === 'en' ? 'de' : 'en', [sound, setSound] = useState<FilmSound | null>(null)
  useEffect(() => () => sound?.close(), [sound])
  return <main className="film" aria-labelledby="film-heading">
    <h1 id="film-heading" className="sr-only">{title}</h1>
    <FilmStage key={sound ? 'film' : 'picture'} film={film} sound={sound} onward={<CoachFilmPath language={language} />}
      before={<BackLink className="film-link" />}
      after={<Link className="film-link" to={`${route}/${other}`} lang={other} hrefLang={other}><Languages size={17} aria-hidden="true" /><span>{other === 'de' ? 'Deutsch' : 'English'}</span></Link>}
      invitation={<div className="film-invitation">
        <button type="button" data-testid="coach-film-play" aria-describedby="film-origin" onClick={() => setSound(openFilmSound('coach-film', language))}><span className="film-play"><Play size={34} fill="currentColor" aria-hidden="true" /></span><span className="sr-only">{film.copy.play}</span></button>
        <p>{description}</p>
      </div>} />
  </main>
}
