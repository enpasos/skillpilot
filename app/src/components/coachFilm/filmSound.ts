import type { LabelLanguage } from '../../utils/filterLabels'
import { savesData } from '../landingStory/storyStage'

/** The voices of the film. They set the pace while they can be heard; without them the pictures go on by themselves. */
export interface FilmSound {
  /** The second that is heard now, `waiting` while the line is slow, `null` when nothing is heard. */
  heard: () => number | 'waiting' | null
  play: (at: number) => void
  pause: () => void
  /** Turns the voices on or off, always after a click. */
  turn: (on: boolean, at: number, playing: boolean) => void
  listen: (onChange: (on: boolean) => void) => void
  close: () => void
}

/** The sound of a film that only shows a picture. */
export const SILENCE: FilmSound = { heard: () => null, play: () => undefined, pause: () => undefined, turn: () => undefined, listen: () => undefined, close: () => undefined }

/** Is called by the click that opens the film, because a browser only lets a page speak after a click. */
export function openFilmSound(film: 'coach-film' | 'quickstart-film', language: LabelLanguage): FilmSound {
  const audio = new Audio()
  let on = !savesData(), playing = false, tell: (on: boolean) => void = () => undefined
  const load = () => { if (!audio.src) { audio.preload = 'auto'; audio.src = `/media/${film}/${language}.m4a` } }
  const silence = () => { on = false; tell(on) }
  const start = (at?: number) => {
    load()
    if (at !== undefined && Math.abs(audio.currentTime - at) > .05) audio.currentTime = at
    audio.play().then(() => { if (!playing) audio.pause() }, (error: DOMException) => { if (error.name !== 'AbortError') silence() })
  }
  audio.addEventListener('error', silence)
  // The track begins with silence, so nothing is heard of this before the pictures are ready.
  if (on) start()
  return {
    heard: () => !on || !playing || audio.ended ? null : audio.readyState < 3 || audio.paused || audio.seeking ? 'waiting' : audio.currentTime,
    play(at) { playing = true; if (on) start(at) },
    pause() { playing = false; audio.pause() },
    turn(next, at, running) { on = next; playing = running; tell(on); if (!on) audio.pause(); else if (running) start(at) },
    listen(onChange) { tell = onChange; onChange(on) },
    close() { playing = false; on = false; tell = () => undefined; audio.pause(); audio.removeAttribute('src'); audio.load() },
  }
}
