import { COACH, DONE, ease, LENGTHS, mix, OPENING, PAPER, share, STARTS, STILLS, TOTAL, type View } from './storyPath'
import { createStoryDust } from './storyDust'
import { createStoryMap, loadPicture } from './storyMap'
import { faint } from './storySprites'
import { createStage, savesData } from './storyStage'
import { STORY_SCENES, type StoryPoint } from './storyWorld'

type Photo = { image: HTMLImageElement; ready: boolean; failed: boolean; left: number; width: number; part: StoryPoint; centre: StoryPoint }

/** Places in the photos, as shares of their width and height: the result in the notebook, the bubble and the robot. */
const RESULT = [{ x: .5953, y: .6694 }, { x: .7127, y: .675 }], BUBBLE = { x: .6053, y: .1785, width: .1083, height: .1137 }, ROBOT = { x: .7117, y: .218 }
/** A line that has not delivered the photos after this many seconds gets the story without them. */
const PATIENCE = 6

export interface StoryFlight {
  play(): void
  pause(): void
  show(scene: number, playing: boolean): void
  destroy(): void
}

interface StoryOptions {
  language: 'de' | 'en'
  nextStep: string
  /** What the coach says where the photo speaks another language. */
  bubble?: string
  onScene: (scene: number) => void
  track: () => HTMLElement | null
}

/** Flies through the story. Everything follows from one time, so that it can stop and jump. */
export function createStoryFlight(canvas: HTMLCanvasElement, { language, nextStep, bubble, onScene, track }: StoryOptions): StoryFlight {
  let time = 0, scene = -1, waited = 0, owed = 0
  const photo = (centre: StoryPoint): Photo => ({ image: new Image(), ready: false, failed: false, left: 0, width: 1, part: { x: .5, y: .5 }, centre })
  const paper = photo({ x: .66, y: .58 }), coach = photo({ x: .62, y: .34 })
  const photosReady = () => paper.ready && coach.ready

  const stage = createStage(canvas, {
    measured() {
      const { wide } = stage
      map.measure()
      paper.left = wide ? .23 : 0; paper.width = 1 - paper.left; paper.part = wide ? { x: .5, y: .38 } : { x: .5, y: .55 }
      coach.left = wide ? .25 : 0; coach.width = 1 - coach.left; coach.part = wide ? { x: 0, y: .5 } : { x: 1, y: .5 }
    },
    themed() { map.paint(); map.sharpen() },
    tick(seconds) {
      const before = time
      if (time > 1.5 || photosReady()) loadPhotos()
      const next = time + seconds, withPhotos = next >= PAPER && time < DONE + OPENING
      if (withPhotos && !photosReady() && time < DONE) {
        // The plane waits at the step for the photos. A slow line gets the story without them.
        waited += seconds
        if (paper.failed || coach.failed || waited > PATIENCE) { time = DONE + OPENING * .5; waited = 0 } else if (time < PAPER) time = PAPER - .001
      } else { time = next; waited = 0 }
      if (time >= TOTAL) { time -= TOTAL; clear() }
      scatter(before, seconds)
    },
    draw: () => draw(),
  })
  // Beside the map stands the text of the story, on a phone it stands below.
  const map = createStoryMap(stage, { language, nextStep, focus: () => stage.wide ? { x: .69, y: .47 } : { x: .5, y: .44 } })
  const { context } = stage, photoDust = createStoryDust(context, 9)

  let photosAsked = false
  const loadPhotos = () => {
    if (photosAsked) return
    photosAsked = true
    const small = savesData() || stage.width * stage.ratio < 900 ? '-small' : ''
    for (const [entry, name] of [[paper, 'paper'], [coach, 'coach']] as const) {
      entry.failed = false
      loadPicture(name + small).then(image => { entry.image = image; entry.ready = true; stage.refresh() }, () => { entry.failed = true; photosAsked = false })
    }
  }

  const clear = () => { map.clear(); photoDust.clear() }
  /** Dust falls along the result in the notebook and around the coach too. */
  const scatter = (before: number, seconds: number) => {
    map.scatter(before, time, seconds)
    if (photosReady()) for (owed = Math.min(20, owed + seconds * 14); owed >= 1; owed--) {
      if (time >= PAPER + 1.7 && time < PAPER + 2.8) {
        const part = share(time, PAPER + 1.7, PAPER + 2.6), place = inPhoto(paper, PAPER, { x: mix(RESULT[0].x, RESULT[1].x, part), y: mix(RESULT[0].y, RESULT[1].y, part) })
        photoDust.sprinkle(place, 5, 26, 4)
      } else if (time >= COACH + .8 && time < DONE - .4) photoDust.sprinkle(inPhoto(coach, COACH, ROBOT), coach.width * stage.width * .07, 9)
    }
    photoDust.settle(seconds)
  }

  /** A photo fills its part of the stage and comes slowly closer. */
  const frameOf = ({ image, left, width: part, part: cut, centre }: Photo, start: number) => {
    const { width, height } = stage, boxWidth = part * width, natural = { width: image.naturalWidth || 1, height: image.naturalHeight || 1 }, zoom = 1.015 + .055 * share(time, start, start + 7.5)
    const scale = Math.max(boxWidth / natural.width, height / natural.height), w = natural.width * scale, h = natural.height * scale
    const x = left * width + (boxWidth - w) * cut.x, y = (height - h) * cut.y, middle = { x: left * width + boxWidth * centre.x, y: height * centre.y }
    return { x: middle.x + (x - middle.x) * zoom, y: middle.y + (y - middle.y) * zoom, width: w * zoom, height: h * zoom }
  }
  const inPhoto = (entry: Photo, start: number, { x, y }: StoryPoint) => { const box = frameOf(entry, start); return { x: box.x + x * box.width, y: box.y + y * box.height } }
  const drawPhoto = (entry: Photo, start: number, alpha: number) => {
    const { width, height } = stage, box = frameOf(entry, start)
    context.save()
    context.globalAlpha = alpha
    context.beginPath(); context.rect(entry.left * width, 0, entry.width * width, height); context.clip()
    context.drawImage(entry.image, box.x, box.y, box.width, box.height)
    context.restore()
  }
  const photosOpen = () => !photosReady() || time < PAPER || time >= DONE + OPENING ? 0 : time < DONE ? ease(share(time, PAPER, PAPER + OPENING)) : 1 - ease(share(time, DONE, DONE + OPENING))
  const drawPhotos = (view: View, open: number) => map.through(view, open, () => {
    const { width, height } = stage, talking = ease(share(time, COACH, COACH + .8))
    if (talking < 1) drawPhoto(paper, PAPER, 1)
    if (talking > 0) {
      context.globalAlpha = talking; context.fillStyle = map.ground(); context.fillRect(0, 0, width, height); context.globalAlpha = 1
      drawPhoto(coach, COACH, talking)
      if (bubble) drawBubble(bubble, talking)
    }
    const line = share(time, PAPER + 1.7, PAPER + 2.6), faded = 1 - share(time, COACH, COACH + .5)
    if (line > 0 && faded > 0) {
      const [from, to] = RESULT.map(point => inPhoto(paper, PAPER, point)), size = frameOf(paper, PAPER).width / 1448
      context.lineCap = 'round'
      for (const [thick, tone] of [[13, faint('#ffd45e', .4 * faded)], [5, faint('#f9b81f', .95 * faded)]] as const) {
        context.strokeStyle = tone; context.lineWidth = thick * size
        context.beginPath(); context.moveTo(from.x, from.y); context.lineTo(mix(from.x, to.x, line), mix(from.y, to.y, line)); context.stroke()
      }
    }
  })
  const drawBubble = (text: string, alpha: number) => {
    const box = frameOf(coach, COACH), w = BUBBLE.width * box.width, h = BUBBLE.height * box.height, x = box.x + BUBBLE.x * box.width, y = box.y + BUBBLE.y * box.height, size = w * .108
    context.save()
    context.globalAlpha = alpha; context.fillStyle = '#e4ecf8'
    context.beginPath(); context.roundRect(x - w / 2, y - h / 2, w, h, w * .07); context.fill()
    context.fillStyle = '#263041'; context.font = `500 ${size}px 'Segoe UI', system-ui, sans-serif`; context.textBaseline = 'middle'
    text.split('\n').forEach((line, index, all) => context.fillText(line, x - w / 2 + w * .08, y + (index - (all.length - 1) / 2) * size * 1.35))
    context.restore()
  }

  const draw = () => {
    const view = map.viewAt(time), open = photosOpen()
    stage.flat(); context.clearRect(0, 0, stage.width, stage.height)
    if (open < 1) map.draw(view)
    if (open > 0) { drawPhotos(view, open); photoDust.draw(place => ({ ...place, near: .8 })) }
    const current = STARTS.filter(start => time >= start).length - 1
    if (current !== scene) { scene = current; onScene(current) }
    track()?.style.setProperty('--story-progress', share(time, STARTS[current], STARTS[current] + LENGTHS[STORY_SCENES[current]]).toFixed(3))
  }
  /** A still picture has its dust too. */
  const settle = (moment: number) => {
    clear()
    for (time = Math.max(0, moment - 1.4); time < moment; time += .04) scatter(time - .04, .04)
    time = moment
    draw()
  }

  map.paint()
  stage.begin()
  // The words and the buttons of the page come first.
  if (document.readyState === 'complete') void map.load()
  else window.addEventListener('load', () => void map.load(), { once: true, signal: stage.signal })

  return {
    play: stage.play,
    pause: stage.pause,
    show(next, play) {
      if (next === 2 || next === 3) loadPhotos()
      if (play) { time = STARTS[next] + .001; waited = 0; clear(); draw(); stage.play() } else { stage.pause(); settle(STILLS[next]) }
    },
    destroy: stage.destroy,
  }
}
