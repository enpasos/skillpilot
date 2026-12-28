import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, GraduationCap, Pause, Play, RotateCcw, Send, Volume2, VolumeX } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { LabelLanguage } from '../../utils/filterLabels'
import { getPublicLandingCopy } from '../../utils/publicLandingCopy'
import { storyPathAddress } from '../../utils/publicLearningMap'
import { createFilmFlight, type FilmFlight } from './filmFlight'
import { FILM_COPY, IN_CHAT, TIMELINES, type FilmLineName } from './filmScript'
import { SILENCE, type FilmSound } from './filmSound'
import '../landingStory/landingStory.css'
import './coachFilm.css'

interface FilmStageProps {
  language: LabelLanguage
  /** Without a sound the film shows one picture and waits for the click that starts it. */
  sound: FilmSound | null
  /** Stands before and after the title. */
  before?: ReactNode
  after?: ReactNode
  /** Lies above the waiting picture. */
  invitation?: ReactNode
  /** Without it the last picture leads to the home page. */
  onStart?: () => void
}

/** A learning scene of seventy seconds. The browser draws it, so only the voices have to be loaded. */
export function FilmStage({ language, sound, before, after, invitation, onStart }: FilmStageProps) {
  const copy = FILM_COPY[language], path = storyPathAddress(language), timeline = TIMELINES[language], { scenes, lines, end, moments } = timeline
  const canvas = useRef<HTMLCanvasElement>(null), track = useRef<HTMLDivElement>(null), flight = useRef<FilmFlight | null>(null)
  const [line, setLine] = useState<FilmLineName | null>(null), [scene, setScene] = useState(0), [playing, setPlaying] = useState(Boolean(sound)), [ended, setEnded] = useState(false), [loud, setLoud] = useState(true)

  useEffect(() => {
    if (!canvas.current) return
    const { nextStep } = getPublicLandingCopy(language).learning.story
    const film = createFilmFlight(canvas.current, { language, timeline, sound: sound ?? SILENCE, nextStep, onLine: setLine, onScene: setScene, onEnd: () => { setPlaying(false); setEnded(true) }, track: () => track.current })
    flight.current = film
    if (sound) { sound.listen(setLoud); film.play() } else film.seek(moments.opens - .3)
    return () => { flight.current = null; film.destroy() }
  }, [language, timeline, moments, sound])

  const toggle = () => {
    if (!sound) return
    if (playing) flight.current?.pause()
    else { if (ended) flight.current?.seek(0); flight.current?.play() }
    setEnded(false); setPlaying(!playing)
  }
  const show = (next: number) => {
    if (!sound || next < 0 || next >= scenes.length) return
    setEnded(false); setPlaying(true)
    flight.current?.seek(scenes[next]); flight.current?.play()
  }
  // The keys also work after a click on the picture, which takes the focus from every button.
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); show(scene + (event.key === 'ArrowLeft' ? -1 : 1)) }
      else if (event.key === ' ' && !(event.target as Element).closest?.('button, a')) { event.preventDefault(); toggle() }
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  })

  const spoken = sound && line && lines[line], Toggle = playing ? Pause : Play, Sound = loud ? Volume2 : VolumeX
  const start = <><GraduationCap size={18} aria-hidden="true" />{copy.start}</>
  return <div className="film-body" data-testid="coach-film" data-scene={scene} data-playing={playing}>
    <canvas ref={canvas} className="film-stage" aria-hidden="true" onClick={toggle} />
    <div className="film-top">{before}<p className="film-title"><strong>{copy.title}</strong><span>{copy.origin}</span></p>{after}</div>
    <div className="film-words" aria-live="polite">
      {spoken && !ended && <p key={line} className={IN_CHAT.has(line) ? 'sr-only' : 'film-line'} data-who={spoken.who}>
        {spoken.who !== 'narrator' && <span className="film-face"><span className="sr-only">{spoken.who === 'mia' ? 'Mia: ' : `${copy.coach}: `}</span><span aria-hidden="true">{spoken.who === 'mia' ? 'M' : <Send size={20} />}</span></span>}
        <span className="film-says">{spoken.text}</span>
      </p>}
    </div>
    {!sound && invitation}
    {ended && <div className="film-end" data-testid="coach-film-end">
      <h2>{lines.ending.text}</h2>
      <div>
        {onStart ? <button type="button" className="film-start" onClick={onStart}>{start}</button> : <Link className="film-start" to="/">{start}</Link>}
        {path && <Link className="story-action" to={path}><span>{copy.path}</span><ArrowRight size={16} aria-hidden="true" /></Link>}
        <button type="button" className="story-action" onClick={() => show(0)}><RotateCcw size={15} aria-hidden="true" /><span>{copy.again}</span></button>
      </div>
    </div>}
    {sound && <div className="film-controls">
      <button type="button" className="film-toggle" data-testid="coach-film-toggle" aria-label={playing ? copy.pause : copy.play} title={playing ? copy.pause : copy.play} onClick={toggle}><Toggle size={18} aria-hidden="true" /></button>
      <div className="film-track" ref={track} role="group" aria-label={copy.title}>
        {scenes.map((begin, index) => <button key={begin} type="button" aria-label={copy.scenes[index]} title={copy.scenes[index]} aria-pressed={index === scene} data-passed={index < scene || undefined}
          style={{ flexGrow: (scenes[index + 1] ?? end) - begin }} onClick={() => show(index)} />)}
      </div>
      <button type="button" className="film-sound" data-testid="coach-film-sound" data-on={loud} aria-label={loud ? copy.soundOff : copy.soundOn} title={loud ? copy.soundOff : copy.soundOn} onClick={() => sound.turn(!loud, flight.current?.now() ?? 0, playing)}><Sound size={19} aria-hidden="true" /></button>
    </div>}
  </div>
}
