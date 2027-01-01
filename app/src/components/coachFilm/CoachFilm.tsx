import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { LabelLanguage } from '../../utils/filterLabels'
import { storyPathAddress } from '../../utils/publicLearningMap'
import { FilmDialog } from './FilmDialog'
import { COACH_FILMS } from './filmFlight'
import type { FilmSound } from './filmSound'

interface CoachFilmProps { language: LabelLanguage; sound: FilmSound; onClose: () => void; onStart: () => void }

/** Mia's scene above the start page. */
export default function CoachFilm({ language, ...rest }: CoachFilmProps) {
  return <FilmDialog film={COACH_FILMS[language]} {...rest} onward={<CoachFilmPath language={language} />} />
}

/** Leads to the path that Mia is on. */
export function CoachFilmPath({ language }: { language: LabelLanguage }) {
  const path = storyPathAddress(language)
  return path && <Link className="story-action" to={path}><span>{COACH_FILMS[language].copy.path}</span><ArrowRight size={16} aria-hidden="true" /></Link>
}
