import { clamp, share } from '../landingStory/storyPath'
import { createStage, type Stage } from '../landingStory/storyStage'
import type { FilmSound } from './filmSound'

export interface FilmLine<Speaker extends string = string> { at: number; until: number; who: Speaker; text: string }
export interface FilmCopy {
  /** The button that opens the film. */
  open: string
  title: string; origin: string; scenes: readonly string[]
  play: string; pause: string; close: string; soundOn: string; soundOff: string; again: string; start: string; path: string; coach: string
}
/** What a film shows. Everything but the dust follows from the time, so that it can stop and jump. */
export interface FilmScenery {
  measured: () => void
  /** The page changed between light and dark. */
  themed: () => void
  scatter: (before: number, now: number, seconds: number) => void
  clear: () => void
  draw: (now: number) => void
  /** What has to be there before the film begins. */
  load: () => Promise<unknown>
  /** A picture that is needed now is still on its way. */
  lacks?: (now: number) => boolean
}
/** The words of a film, their moments in seconds, and its pictures. The line `ending` stands on the last one. */
export interface Film {
  copy: FilmCopy
  lines: Readonly<Record<string, FilmLine>>
  /** Where the scenes begin. */
  scenes: readonly number[]
  end: number
  /** The moment whose picture waits for a click. */
  still: number
  /** These lines stand in the picture. */
  pictured?: ReadonlySet<string>
  scenery: (stage: Stage) => FilmScenery
}
export interface FilmFlight {
  play: () => void
  pause: () => void
  /** Goes on, or stands still, from this second. */
  seek: (seconds: number) => void
  now: () => number
  destroy: () => void
}
interface FilmAudience {
  sound: FilmSound
  onLine: (line: string | null) => void
  onScene: (scene: number) => void
  onEnd: () => void
  track: () => HTMLElement | null
}

/** The film waits this many seconds for its voices or a picture, then it goes on without them. */
const PATIENCE = 4

/** Plays a film: one clock for its voices, its words and its pictures. */
export function playFilm(canvas: HTMLCanvasElement, film: Film, { sound, onLine, onScene, onEnd, track }: FilmAudience): FilmFlight {
  const { lines, scenes, end } = film, names = Object.keys(lines)
  let time = 0, line: string | null = null, scene = -1, wanted = false, ready = false, voiceLate = 0, pictureLate = 0, held = false
  const tell = () => {
    const spoken = names.find((name, index) => time >= lines[name].at && time < Math.min(lines[name].until + .8, lines[names[index + 1]]?.at ?? Infinity)) ?? null, current = scenes.filter(start => time >= start).length - 1
    if (spoken !== line) { line = spoken; onLine(line) }
    if (current !== scene) { scene = current; onScene(scene) }
    track()?.style.setProperty('--film-progress', share(time, scenes[scene], scenes[scene + 1] ?? end).toFixed(3))
  }
  const draw = () => { scenery.draw(time); tell() }
  const stage = createStage(canvas, {
    measured: () => scenery.measured(),
    themed: () => scenery.themed(),
    tick(seconds) {
      const before = time, heard = sound.heard(), lacks = scenery.lacks?.(time)
      pictureLate = lacks ? pictureLate + seconds : 0
      voiceLate = heard === 'waiting' ? voiceLate + seconds : 0
      // The voice waits with its film, so nobody misses what a late picture shows.
      if (lacks && pictureLate < PATIENCE) { if (heard !== null) { held = true; sound.pause() } }
      else if (held) { held = false; sound.play(time) }
      // A voice that came later still would turn the film back. The button for the sound can bring it back at the right place.
      else if (heard === 'waiting') { if (voiceLate >= PATIENCE) sound.turn(false, time, true) }
      else if (heard === null) time += seconds
      else time = Math.abs(heard - time) > .3 ? heard : Math.max(time, time + seconds + (heard - time) * Math.min(1, seconds * 4))
      time = Math.min(end, time)
      scenery.scatter(before, time, seconds)
      if (time >= end) { stage.pause(); sound.pause(); wanted = false; onEnd() }
    },
    draw,
    seen(visible) { if (visible && wanted) sound.play(time); else sound.pause() },
  })
  const scenery = film.scenery(stage)
  const start = () => { voiceLate = pictureLate = 0; held = false; stage.play(); sound.play(time) }
  scenery.themed()
  stage.begin()
  draw()
  // The film begins when its pictures and the handwriting are there. A slow line does not have to wait for all of them.
  void Promise.race([scenery.load(), new Promise(resolve => setTimeout(resolve, 2500))]).catch(() => undefined).then(() => {
    if (stage.signal.aborted) return
    ready = true
    if (wanted) start()
    else stage.refresh()
  })

  return {
    play() { wanted = true; if (time >= end) time = 0; if (ready) start() },
    pause() { wanted = false; stage.pause(); sound.pause() },
    seek(seconds) {
      scenery.clear()
      // A still picture has its dust too.
      for (time = Math.max(0, seconds - 1.2); time < seconds - .04; time += .04) scenery.scatter(time - .04, time, .04)
      time = clamp(seconds, 0, end)
      draw()
    },
    now: () => time,
    destroy() { sound.pause(); stage.destroy() },
  }
}
