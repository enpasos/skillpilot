import { createStoryDust } from '../landingStory/storyDust'
import { createStoryMap } from '../landingStory/storyMap'
import { clamp, DONE, ease, mix, NEXT_LANDING, NEXT_START, REACHED, share, TOTAL } from '../landingStory/storyPath'
import { faint, FONT, HAND, paperPlane } from '../landingStory/storySprites'
import { createStage } from '../landingStory/storyStage'
import type { StoryPoint } from '../landingStory/storyWorld'
import { basketAt, bikeAt, createFilmPaper, MOMENTS, pop, startPoint, TALL, WIDE, zeroPoint, type Camera } from './filmPaper'
import { FILM_END, LINES, NOTES, sceneAt, SCENES, SCRIPT, type FilmLineName } from './filmScript'

export interface FilmFlight {
  play: () => void
  pause: () => void
  /** Goes on, or stands still, from this second. */
  seek: (seconds: number) => void
  destroy: () => void
}
interface FilmOptions {
  language: 'de' | 'en'
  nextStep: string
  onLine: (line: FilmLineName | null) => void
  onScene: (scene: number) => void
  onEnd: () => void
  track: () => HTMLElement | null
}

const { tries, finished, asks, notYet, point, saved, next, bringItOn, aha } = LINES
const OPENS = tries.at - 1.6, SHOT = finished.until + .45, CLOSES = SCENES[5]
/** The film borrows the flight over the map from the story of the start page: its moments, and the seconds of the story. */
const MAP_START = 10.8, MAP_END: readonly (readonly [number, number])[] = [[CLOSES, DONE], [saved.at, REACHED], [next.at - .3, NEXT_START], [next.until - .2, NEXT_LANDING + .1], [bringItOn.at + .5, NEXT_LANDING + .4], [FILM_END, TOTAL - 1.2]]
const mapTime = (time: number) => {
  if (time < CLOSES) return MAP_START + Math.min(time, OPENS + 1.4)
  const index = Math.max(1, MAP_END.findIndex(([at]) => at >= time)), [from, to] = [MAP_END[index - 1], MAP_END[index]]
  return mix(from[1], to[1], share(time, from[0], to[0]))
}
const paperOpen = (time: number) => time < CLOSES ? ease(share(time, OPENS, OPENS + 1.1)) : 1 - ease(share(time, CLOSES, CLOSES + 1.1))

const bend = (a: StoryPoint, b: StoryPoint, c: StoryPoint, t: number): StoryPoint => ({ x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * b.x + t * t * c.x, y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * b.y + t * t * c.y })
/** The photo in the chat: its place in the phone and the part of the paper that it shows. */
const PHOTO = { x: -96, y: 112, width: 330, height: 250 }, CROP = 800

/** Plays the film. Everything follows from one time, so that it can stop and jump. */
export function createFilmFlight(canvas: HTMLCanvasElement, { language, nextStep, onLine, onScene, onEnd, track }: FilmOptions): FilmFlight {
  let time = 0, plan = WIDE, scale = 1, centre: StoryPoint = { x: 0, y: 0 }, owed = 0, line: FilmLineName | null = null, scene = -1, wanted = false, ready = false
  const stage = createStage(canvas, {
    measured() {
      map.measure()
      const { width, height } = stage, tall = height > width, top = 52, below = tall ? 200 : Math.min(160, height * .3)
      plan = tall ? TALL : WIDE; paper.set(plan)
      scale = Math.min(width / plan.width, (height - top - below) / plan.height); centre = { x: width / 2, y: top + (height - top - below) / 2 }
    },
    themed() { map.paint(); map.sharpen() },
    tick(seconds) {
      const before = time
      time = Math.min(FILM_END, time + seconds)
      scatter(before, seconds)
      if (time >= FILM_END) { stage.pause(); wanted = false; onEnd() }
    },
    draw: () => draw(),
  })
  const { context } = stage, paper = createFilmPaper(context, language), dust = createStoryDust(context)
  const map = createStoryMap(stage, { language, nextStep, focus: () => ({ x: .5, y: stage.height > stage.width ? .42 : .44 }) })

  const cameraAt = (now: number): Camera => {
    const between = (a: Camera, b: Camera, part: number): Camera => ({ x: mix(a.x, b.x, part), y: mix(a.y, b.y, part), zoom: a.zoom * (b.zoom / a.zoom) ** part })
    if (now < notYet.until) return between(plan.closer, plan.close, ease(share(now, tries.until - 1, finished.until - 1)))
    if (now < MOMENTS.leaving) return between(plan.close, plan.whole, ease(share(now, notYet.until + .3, point.at + .3)))
    return between(plan.whole, plan.second, ease(share(now, MOMENTS.leaving + .3, MOMENTS.basket)))
  }

  /** The paper plane shows the way from the wrong point to the right one, and flies on to the next problem. */
  const planeAt = (now: number): StoryPoint | null => {
    if (now < MOMENTS.planeComes || now >= MOMENTS.basket) return null
    const first = startPoint(plan), found = zeroPoint(plan), rest = { x: first.x - 58, y: first.y + 22 }, seat = { x: found.x - 74, y: found.y - 66 }, sway = 4 * Math.sin(now * 2.4)
    if (now < MOMENTS.takeOff) return bend({ x: first.x - 900, y: first.y + 420 }, { x: first.x - 420, y: first.y + 330 }, { x: rest.x, y: rest.y + sway }, ease(share(now, MOMENTS.planeComes, aha.at)))
    if (now < MOMENTS.leaving) {
      const part = ease(share(now, MOMENTS.takeOff, MOMENTS.landing))
      return { x: mix(rest.x, seat.x, part), y: mix(rest.y, seat.y, part) - 46 * Math.sin(part * Math.PI) + sway }
    }
    const basket = basketAt(plan, MOMENTS.basket), part = ease(share(now, MOMENTS.leaving, MOMENTS.basket))
    return bend(seat, { x: mix(seat.x, basket.x, .55), y: Math.min(seat.y, basket.y) - 330 }, basket, part)
  }
  const drawPlane = () => {
    const here = planeAt(time)
    if (!here) return
    const later = planeAt(time + .04) ?? here, earlier = planeAt(time - .04) ?? here, speed = Math.hypot(later.x - earlier.x, later.y - earlier.y)
    const rest = clamp(1 - speed / 14), angle = mix(Math.atan2(later.y - earlier.y, later.x - earlier.x), -.36, rest)
    context.lineCap = 'round'; context.strokeStyle = '#f9b81f'
    let from = here
    for (let back = 1; back < 24; back++) {
      const past = planeAt(time - back * .05)
      if (!past) break
      context.globalAlpha = .6 * (1 - back / 24); context.lineWidth = 8 * (1 - back / 28)
      context.beginPath(); context.moveTo(from.x, from.y); context.lineTo(past.x, past.y); context.stroke()
      from = past
    }
    context.globalAlpha = 1
    context.save(); context.translate(here.x, here.y); context.rotate(angle); context.scale(1.45, 1.45); paperPlane(context); context.restore()
  }

  const scatter = (before: number, seconds: number) => {
    if (paperOpen(time) < 1) map.scatter(mapTime(before), mapTime(time), seconds)
    const plane = planeAt(time), earlier = planeAt(time - .05), flying = plane && earlier && Math.hypot(plane.x - earlier.x, plane.y - earlier.y) > 5
    const riding = time > MOMENTS.ride && time < MOMENTS.rideEnd
    for (owed = Math.min(40, owed + seconds * (flying ? 60 : riding ? 34 : 9)); owed >= 1; owed--) {
      if (plane) dust.sprinkle(plane, 16, flying ? 40 : 30)
      else if (riding) { const { front } = bikeAt(plan, time); dust.sprinkle({ x: front.x - 60, y: front.y - 8 }, 26, 46) }
    }
    const found = zeroPoint(plan)
    for (const [moment, place, count, speed] of [[MOMENTS.marked, startPoint(plan), 30, 130], [MOMENTS.landing, found, 40, 170], [MOMENTS.solved + .3, found, 80, 300], [MOMENTS.rideEnd, { x: plan.hill.x + 150 * plan.hill.minute, y: plan.hill.y }, 90, 320]] as const)
      if (before < moment && time >= moment) dust.sprinkle(place, 30, speed, count)
    dust.settle(seconds)
  }

  /** Puts a point of the paper on a point of the screen, and paints the paper around it between these edges. */
  const paintPaper = (from: StoryPoint, at: StoryPoint, size: number, left: number, top: number, wide: number, high: number) => {
    const { ratio } = stage
    context.setTransform(ratio * size, 0, 0, ratio * size, ratio * (at.x - from.x * size), ratio * (at.y - from.y * size))
    paper.draw(time, from.x + (left - at.x) / size, from.y + (top - at.y) / size, from.x + (left + wide - at.x) / size, from.y + (top + high - at.y) / size)
  }
  const words = (language === 'de' ? notYet.de : notYet.en).split(' ')
  /** The chat in units of the phone, whose upper middle is the origin. */
  const drawPhone = () => {
    const body = (inset: number, radius: number, tone: string) => { context.fillStyle = tone; context.beginPath(); context.roundRect(-270 + inset, inset, 540 - 2 * inset, 1300, radius); context.fill() }
    context.save(); context.shadowColor = 'rgb(20 14 4 / 45%)'; context.shadowBlur = 50; context.shadowOffsetY = 16; body(0, 66, '#1b2126'); context.restore()
    body(14, 52, '#f6f8fb')
    context.fillStyle = '#1b2126'; context.beginPath(); context.roundRect(-52, 25, 104, 20, 10); context.fill()
    context.fillStyle = '#fff'; context.fillRect(-256, 52, 512, 48); context.fillStyle = '#dfe5ec'; context.fillRect(-256, 100, 512, 1.5)
    context.save(); context.translate(-218, 77); context.scale(.44, .44); paperPlane(context); context.restore()
    context.textBaseline = 'middle'; context.textAlign = 'left'; context.fillStyle = '#26323d'; context.font = `700 23px ${FONT}`; context.fillText(NOTES[language].chat, -190, 77)
    const from = (age: number, corner: StoryPoint, paint: () => void) => { const size = pop(age); if (size > 0) { context.save(); context.translate(corner.x, corner.y); context.scale(size, size); context.translate(-corner.x, -corner.y); paint(); context.restore() } }
    const font = `500 27px ${FONT}`, strong = `700 27px ${FONT}`
    from(time - asks.at, { x: 234, y: 428 }, () => {
      context.font = font
      const wide = context.measureText(asks[language]).width + 40
      context.fillStyle = '#ffe3a3'; context.beginPath(); context.roundRect(234 - wide, 376, wide, 52, [22, 22, 6, 22]); context.fill()
      context.fillStyle = '#3b2500'; context.fillText(asks[language], 254 - wide, 403)
    })
    if (time >= asks.until && time < notYet.at) from(time - asks.until, { x: -234, y: 500 }, () => {
      context.fillStyle = '#e3ecf8'; context.beginPath(); context.roundRect(-234, 446, 92, 50, [22, 22, 22, 6]); context.fill()
      for (const place of [0, 1, 2]) { context.fillStyle = faint('#1f6fb2', .45 + .45 * Math.sin(time * 8 - place)); context.beginPath(); context.arc(-211 + place * 23, 471, 6.5, 0, Math.PI * 2); context.fill() }
    })
    from(time - notYet.at, { x: -234, y: 610 }, () => {
      context.font = font
      const space = context.measureText(' ').width, rows: { word: string; x: number; row: number }[] = []
      let x = 0, row = 0
      words.forEach((word, index) => { context.font = index < 3 ? strong : font; const wide = context.measureText(word).width; if (x + wide > 372) { x = 0; row++ } rows.push({ word, x, row }); x += wide + space })
      context.fillStyle = '#e3ecf8'; context.beginPath(); context.roundRect(-234, 446, 412, 34 + (row + 1) * 36, [22, 22, 22, 6]); context.fill()
      const pace = (notYet.until - notYet.at - 1.2) / words.length
      rows.forEach((entry, index) => { const seen = share(time, notYet.at + .15 + index * pace, notYet.at + .5 + index * pace); context.fillStyle = faint(index < 3 ? '#1f4f86' : '#26323d', seen); context.font = index < 3 ? strong : font; context.fillText(entry.word, -214 + entry.x, 482 + entry.row * 36) })
    })
  }

  const drawPaper = () => {
    const { width, height } = stage, camera = cameraAt(time), size = scale * camera.zoom
    paintPaper(camera, centre, size, 0, 0, width, height)
    drawPlane()
    stage.flat()
    dust.draw(({ x, y }) => ({ x: centre.x + (x - camera.x) * size, y: centre.y + (y - camera.y) * size, near: .4 + .8 * scale }))
    if (time < finished.until - .2 || time > notYet.until + 1.2) return
    // Mia takes a photo of the paper, and it flies into the chat.
    const away = ease(share(time, SHOT + .3, SHOT + 1.15)) * (1 - ease(share(time, notYet.until, notYet.until + 1))), up = ease(share(time, SHOT + .1, SHOT + 1)) * (1 - ease(share(time, notYet.until - .1, notYet.until + .8)))
    if (away > 0) {
      const { phone } = plan, unit = scale * phone.scale, origin = { x: centre.x + (phone.x - plan.width / 2) * scale, y: centre.y + (phone.y - plan.height / 2) * scale }
      context.fillStyle = `rgb(58 40 16 / ${.42 * up})`; context.fillRect(0, 0, width, height)
      context.save(); context.translate(origin.x, origin.y + (1 - up) * (height - origin.y + 60)); context.scale(unit, unit); drawPhone(); context.restore()
      const small = { x: origin.x + PHOTO.x * unit, y: origin.y + PHOTO.y * unit, width: PHOTO.width * unit, height: PHOTO.height * unit }
      const box = { x: mix(0, small.x, away), y: mix(0, small.y, away), width: mix(width, small.width, away), height: mix(height, small.height, away) }
      const from = { x: mix(camera.x, plan.column.x + 330, away), y: mix(camera.y, plan.column.lines[1] + 55, away) }, at = { x: mix(centre.x, small.x + small.width / 2, away), y: mix(centre.y, small.y + small.height / 2, away) }
      context.save()
      context.beginPath(); context.roundRect(box.x, box.y, box.width, box.height, 22 * unit * away)
      context.save(); context.shadowColor = 'rgb(20 14 4 / 40%)'; context.shadowBlur = 24 * (1 - away) + 8; context.shadowOffsetY = 6; context.fillStyle = '#fdfcf6'; context.fill(); context.restore()
      context.clip()
      paintPaper(from, at, size * (small.width / CROP / size) ** away, box.x, box.y, box.width, box.height)
      context.restore()
    }
    const framed = ease(share(time, finished.until - .2, SHOT)) * (time < SHOT + .12 ? 1 : 0)
    if (framed > 0) {
      const inset = mix(Math.min(width, height) * .02, Math.min(width, height) * .08, framed), arm = Math.min(width, height) * .09, [left, top, far, low] = [inset, inset, width - inset, height - inset]
      context.globalAlpha = framed; context.strokeStyle = '#26323d'; context.lineWidth = 5; context.lineCap = 'round'; context.lineJoin = 'round'
      for (const [x, y, dx, dy] of [[left, top, 1, 1], [far, top, -1, 1], [left, low, 1, -1], [far, low, -1, -1]] as const) { context.beginPath(); context.moveTo(x, y + dy * arm); context.lineTo(x, y); context.lineTo(x + dx * arm, y); context.stroke() }
      context.globalAlpha = 1
    }
    if (time >= SHOT && time < SHOT + .4) { context.fillStyle = `rgb(255 255 255 / ${.75 * (1 - share(time, SHOT, SHOT + .4))})`; context.fillRect(0, 0, width, height) }
  }

  const tell = () => {
    const index = SCRIPT.findIndex(([, entry], place) => time >= entry.at && time < Math.min(entry.until + .9, SCRIPT[place + 1]?.[1].at ?? Infinity)), spoken = index < 0 ? null : SCRIPT[index][0], current = sceneAt(time)
    if (spoken !== line) { line = spoken; onLine(line) }
    if (current !== scene) { scene = current; onScene(scene) }
    track()?.style.setProperty('--film-progress', share(time, SCENES[scene], SCENES[scene + 1] ?? FILM_END).toFixed(3))
  }
  const draw = () => {
    const view = map.viewAt(mapTime(time)), open = paperOpen(time)
    stage.flat(); context.clearRect(0, 0, stage.width, stage.height)
    if (open < 1) map.draw(view)
    if (open >= 1) drawPaper()
    else if (open > 0) map.through(view, open, drawPaper)
    stage.flat()
    tell()
  }

  map.paint()
  stage.begin()
  draw()
  // The film begins when the handwriting and the cards are there. A slow line does not have to wait for all of them.
  void Promise.race([Promise.all([document.fonts.load(`600 90px ${HAND}`), map.load()]), new Promise(resolve => setTimeout(resolve, 2500))]).catch(() => undefined).then(() => {
    if (stage.signal.aborted) return
    ready = true
    if (wanted) stage.play()
    else stage.refresh()
  })

  return {
    play() { wanted = true; if (time >= FILM_END) time = 0; if (ready) stage.play() },
    pause() { wanted = false; stage.pause() },
    seek(seconds) {
      dust.clear(); map.clear(); owed = 0
      // A still picture has its dust too.
      for (time = Math.max(0, seconds - 1.2); time < seconds - .04; time += .04) scatter(time - .04, .04)
      time = clamp(seconds, 0, FILM_END)
      draw()
    },
    destroy: stage.destroy,
  }
}
