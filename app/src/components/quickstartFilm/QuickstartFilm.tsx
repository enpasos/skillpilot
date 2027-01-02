import { ListChecks } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { LabelLanguage } from '../../utils/filterLabels'
import { LEARNER_START_PATH } from '../../utils/publicLearningMap'
import { FilmDialog } from '../coachFilm/FilmDialog'
import type { FilmSound } from '../coachFilm/filmSound'
import { QUICKSTART_FILMS } from './quickstartFlight'

/** The way to the first problem, above the written quickstart. Whoever closes it with the way `steps` wants to go on with them. */
export default function QuickstartFilm({ language, sound, onClose }: { language: LabelLanguage; sound: FilmSound; onClose: (way: string) => void }) {
  const film = QUICKSTART_FILMS[language], navigate = useNavigate()
  return <FilmDialog film={film} sound={sound} onClose={onClose} onStart={() => navigate(LEARNER_START_PATH)}
    onward={<form method="dialog"><button value="steps" className="story-action" data-testid="quickstart-film-steps"><ListChecks size={16} aria-hidden="true" /><span>{film.copy.path}</span></button></form>} />
}
