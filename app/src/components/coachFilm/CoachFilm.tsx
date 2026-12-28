import { useEffect, useRef, useState } from 'react'
import { ArrowRight, GraduationCap, Pause, Play, RotateCcw, Send, Volume2, VolumeX, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { LabelLanguage } from '../../utils/filterLabels'
import { storyPathAddress } from '../../utils/publicLearningMap'
import { createFilmFlight, type FilmFlight } from './filmFlight'
import { FILM_COPY, IN_CHAT, TIMELINES, type FilmLineName } from './filmScript'
import type { FilmSound } from './filmSound'
import './coachFilm.css'

interface CoachFilmProps { language: LabelLanguage; nextStep: string; sound: FilmSound; onClose: () => void; onStart: () => void }

/** A real learning scene of eighty seconds. The browser draws it, so only the voices have to be loaded. */
export default function CoachFilm({ language, nextStep, sound, onClose, onStart }: CoachFilmProps) {
  const copy = FILM_COPY[language], path = storyPathAddress(language), timeline = TIMELINES[language], { scenes, lines, end } = timeline
  const dialog = useRef<HTMLDialogElement>(null), canvas = useRef<HTMLCanvasElement>(null), track = useRef<HTMLDivElement>(null), flight = useRef<FilmFlight | null>(null)
  const [line, setLine] = useState<FilmLineName | null>(null), [scene, setScene] = useState(0), [playing, setPlaying] = useState(true), [ended, setEnded] = useState(false), [loud, setLoud] = useState(true)

  useEffect(() => {
    if (!canvas.current || !dialog.current) return
    if (!dialog.current.open) dialog.current.showModal()
    const film = createFilmFlight(canvas.current, { language, timeline, sound, nextStep, onLine: setLine, onScene: setScene, onEnd: () => { setPlaying(false); setEnded(true) }, track: () => track.current })
    flight.current = film
    sound.listen(setLoud)
    film.play()
    return () => { flight.current = null; film.destroy() }
  }, [language, timeline, nextStep, sound])

  const toggle = () => {
    if (playing) flight.current?.pause()
    else { if (ended) flight.current?.seek(0); flight.current?.play() }
    setEnded(false); setPlaying(!playing)
  }
  const show = (next: number) => {
    if (next < 0 || next >= scenes.length) return
    setEnded(false); setPlaying(true)
    flight.current?.seek(scenes[next]); flight.current?.play()
  }
  const spoken = line && lines[line], Toggle = playing ? Pause : Play, Sound = loud ? Volume2 : VolumeX
  return <dialog ref={dialog} className="film" aria-label={copy.title} data-testid="coach-film" data-scene={scene} data-playing={playing} onClose={onClose} onKeyDown={event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); show(scene + (event.key === 'ArrowLeft' ? -1 : 1)) }
    else if (event.key === ' ' && !(event.target as Element).closest('button, a')) { event.preventDefault(); toggle() }
  }}>
    <canvas ref={canvas} className="film-stage" aria-hidden="true" onClick={toggle} />
    <p className="film-title"><strong>{copy.title}</strong><span>{copy.origin}</span></p>
    <div className="film-words" aria-live="polite">
      {spoken && !ended && <p key={line} className={IN_CHAT.has(line) ? 'sr-only' : 'film-line'} data-who={spoken.who}>
        {spoken.who !== 'narrator' && <span className="film-face"><span className="sr-only">{spoken.who === 'mia' ? 'Mia: ' : `${copy.coach}: `}</span><span aria-hidden="true">{spoken.who === 'mia' ? 'M' : <Send size={20} />}</span></span>}
        <span className="film-says">{spoken.text}</span>
      </p>}
    </div>
    {ended && <div className="film-end" data-testid="coach-film-end">
      <h2>{lines.ending.text}</h2>
      <div>
        <button type="button" className="film-start" onClick={onStart}><GraduationCap size={18} aria-hidden="true" />{copy.start}</button>
        {path && <Link className="story-action" to={path}><span>{copy.path}</span><ArrowRight size={16} aria-hidden="true" /></Link>}
        <button type="button" className="story-action" onClick={() => show(0)}><RotateCcw size={15} aria-hidden="true" /><span>{copy.again}</span></button>
      </div>
    </div>}
    <div className="film-controls">
      <button type="button" className="film-toggle" data-testid="coach-film-toggle" aria-label={playing ? copy.pause : copy.play} title={playing ? copy.pause : copy.play} onClick={toggle}><Toggle size={18} aria-hidden="true" /></button>
      <div className="film-track" ref={track} role="group" aria-label={copy.title}>
        {scenes.map((start, index) => <button key={start} type="button" aria-label={copy.scenes[index]} title={copy.scenes[index]} aria-pressed={index === scene} data-passed={index < scene || undefined}
          style={{ flexGrow: (scenes[index + 1] ?? end) - start }} onClick={() => show(index)} />)}
      </div>
      <button type="button" className="film-sound" data-testid="coach-film-sound" data-on={loud} aria-label={loud ? copy.soundOff : copy.soundOn} title={loud ? copy.soundOff : copy.soundOn} onClick={() => sound.turn(!loud, flight.current?.now() ?? 0, playing)}><Sound size={19} aria-hidden="true" /></button>
    </div>
    <button type="button" className="film-close" data-testid="coach-film-close" aria-label={copy.close} title={copy.close} onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button>
  </dialog>
}
