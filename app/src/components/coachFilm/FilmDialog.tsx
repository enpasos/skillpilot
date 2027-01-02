import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { FilmStage } from './FilmStage'
import type { Film } from './filmReel'
import type { FilmSound } from './filmSound'

interface FilmDialogProps {
  film: Film
  sound: FilmSound
  /** Hears the value of the button that closed the film, or nothing. */
  onClose: (way: string) => void
  onStart: () => void
  /** Another way on from the last picture. A form with the method `dialog` closes the film. */
  onward?: ReactNode
}

/** A film above the page from which it was opened. */
export function FilmDialog({ film, sound, onClose, onStart, onward }: FilmDialogProps) {
  const { title, close: label } = film.copy, dialog = useRef<HTMLDialogElement>(null), close = () => dialog.current?.close()
  useEffect(() => { if (dialog.current && !dialog.current.open) dialog.current.showModal() }, [])
  return <dialog ref={dialog} className="film" aria-label={title} aria-describedby="film-origin" data-testid="coach-film-dialog" onClose={event => onClose(event.currentTarget.returnValue)}>
    <FilmStage film={film} sound={sound} onStart={onStart} onward={onward} after={<button type="button" className="film-close" data-testid="coach-film-close" aria-label={label} title={label} onClick={close}><X size={20} aria-hidden="true" /></button>} />
  </dialog>
}
