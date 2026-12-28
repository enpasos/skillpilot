import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import type { LabelLanguage } from '../../utils/filterLabels'
import { FilmStage } from './FilmStage'
import { FILM_COPY } from './filmScript'
import type { FilmSound } from './filmSound'

interface CoachFilmProps { language: LabelLanguage; sound: FilmSound; onClose: () => void; onStart: () => void }

/** The film above the start page. */
export default function CoachFilm({ language, sound, onClose, onStart }: CoachFilmProps) {
  const { title, close } = FILM_COPY[language], dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (dialog.current && !dialog.current.open) dialog.current.showModal() }, [])
  return <dialog ref={dialog} className="film" aria-label={title} data-testid="coach-film-dialog" onClose={onClose}>
    <FilmStage language={language} sound={sound} onStart={onStart} after={<button type="button" className="film-close" data-testid="coach-film-close" aria-label={close} title={close} onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button>} />
  </dialog>
}
