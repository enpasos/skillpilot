import type { LabelLanguage } from '../../utils/filterLabels'
import type { Film, FilmScenery } from '../coachFilm/filmReel'
import { createStoryDust } from '../landingStory/storyDust'
import { clamp, curve, ease, mix, share } from '../landingStory/storyPath'
import { blend, DARK, faint, FONT, GREEN, HAND, LIGHT, markSprite, paperPlane, sprite, type Palette, type Sprite } from '../landingStory/storySprites'
import { isDark, type Stage } from '../landingStory/storyStage'
import type { StoryPoint } from '../landingStory/storyWorld'
import { QUICKSTART_COPY, QUICKSTART_TIMELINES, type Act } from './quickstartScript'

/** Each step is a large card on the dotted ground of the learning map. It shows real pages, and the camera flies from one step to the next. */
const WIDTH = 1180, HEIGHT = 760, RIM = 16, HEAD = 122, SHADE = 130
/** The upper left corners of the cards on a wide and on a tall screen. */
const WIDE: readonly StoryPoint[] = [{ x: 0, y: 0 }, { x: 720, y: 1130 }, { x: 1440, y: 0 }, { x: 2160, y: 1130 }]
const TALL: readonly StoryPoint[] = [{ x: 0, y: 0 }, { x: 260, y: 1080 }, { x: 0, y: 2160 }, { x: 260, y: 3240 }]
const PICTURES = import.meta.glob('./shots/*/*.webp', { eager: true, query: '?url', import: 'default' }) as Readonly<Record<string, string>>
const AMBER = '#f5a30b'

interface Camera { x: number; y: number; scale: number; tilt: number; roll: number }
/** A picture is small in memory until the camera comes near it, because all of them in full size are too much for a phone. */
interface Shot { file?: Blob; small?: HTMLCanvasElement; sharp?: ImageBitmap; wanted: boolean; asked: boolean }

const between = (a: Camera, b: Camera, part: number): Camera => ({ x: mix(a.x, b.x, part), y: mix(a.y, b.y, part), scale: a.scale * (b.scale / a.scale) ** part, tilt: mix(a.tilt, b.tilt, part), roll: mix(a.roll, b.roll, part) })
/** Something appears a little too large and settles. */
const pop = (age: number) => age <= 0 ? 0 : 1 - Math.exp(-7 * age) * Math.cos(9 * age)
const bend = (a: StoryPoint, b: StoryPoint, c: StoryPoint, t: number): StoryPoint => ({ x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * b.x + t * t * c.x, y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * b.y + t * t * c.y })

function createQuickstartScenery(stage: Stage, language: LabelLanguage): FilmScenery {
  const { context } = stage, { lines: { opening, ending }, acts, end } = QUICKSTART_TIMELINES[language], titles = QUICKSTART_COPY[language].scenes
  const steps = titles.map((_, step) => acts.filter(act => act.step === step)), last = acts[acts.length - 1], done = steps.map(own => own[own.length - 1]).map(act => act === last ? act.arrives + .6 : act.presses + .2)
  /** What a card shows: from afar its clearest picture, near by one page after the other. */
  const views = steps.map((own, step) => [
    ...(step === 3 ? [{ shot: 'chat-1', from: 0 }] : []),
    ...own.map(({ shot, shown }, index) => ({ shot, from: step === 3 && !index ? steps[2][steps[2].length - 1].leaves + .2 : shown })),
    ...(step < 3 ? [{ shot: ['home', 'chosen', 'coach'][step], from: last.arrives }] : []),
  ].filter(({ shot }, index, all) => shot !== all[index - 1]?.shot))
  const shots = new Map<string, Shot>([...views.map(([first]) => first.shot), ...acts.map(({ shot }) => shot)].map(shot => [shot, { wanted: false, asked: false }]))

  let time = 0, tall = false, focus: StoryPoint = { x: 0, y: 0 }, room = { top: 0, width: 1, height: 1 }, depth = 1500, owed = 0, near = -1
  let corners = WIDE, camera: Camera = { x: 0, y: 0, scale: 1, tilt: 0, roll: 0 }, keys: { at: number; camera: Camera }[] = [], colours: Palette = LIGHT, heads: Sprite[] = [], mark: Sprite | undefined, shade: Sprite | undefined
  let arrival = curve([{ x: 0, y: 0 }, { x: 1, y: 1 }]), route = arrival
  const dust = createStoryDust(context)
  /** The plane comes in over the four cards, and each one appears below it. */
  const ENTERS = .35, PASSES = opening.until - 2.1, appears = (step: number) => mix(ENTERS, PASSES, arrival.passes[step + 1] ?? 1)
  const middle = (step: number): StoryPoint => ({ x: corners[step].x + WIDTH / 2, y: corners[step].y + HEIGHT / 2 })

  /** Looks at the ground from above: where a place of it lies on the screen, and how many pixels one unit has there. */
  const project = (x: number, y: number, h = 0) => {
    const { scale, tilt } = camera, v = (y - camera.y) * scale, cos = Math.cos(tilt), sin = Math.sin(tilt), size = depth / Math.max(depth * .2, depth - v * sin - h * scale * cos)
    return { x: focus.x + (x - camera.x) * scale * size, y: focus.y + (v * cos - h * scale * sin) * size, near: size * scale }
  }

  /** All four cards fill the room between the title and the words. */
  const overview = (): Camera => {
    const seen: Camera = { x: 0, y: 0, scale: 1, tilt: tall ? .72 : .8, roll: tall ? 0 : -.05 }, before = camera
    camera = seen
    for (seen.scale = 1; seen.scale > .04; seen.scale *= .97) {
      let box = { left: 0, right: 0, top: 0, bottom: 0 }
      for (let turn = 0; turn < 4; turn++) {
        const places = corners.flatMap(({ x, y }) => [project(x - 40, y - HEAD), project(x + WIDTH + 40, y - HEAD), project(x - 40, y + HEIGHT + 50), project(x + WIDTH + 40, y + HEIGHT + 50)])
        box = { left: Math.min(...places.map(place => place.x)), right: Math.max(...places.map(place => place.x)), top: Math.min(...places.map(place => place.y)), bottom: Math.max(...places.map(place => place.y)) }
        seen.x += ((box.left + box.right) / 2 - focus.x) / seen.scale; seen.y += ((box.top + box.bottom) / 2 - focus.y) / seen.scale
      }
      if (box.right - box.left <= room.width && box.bottom - box.top <= room.height) break
    }
    camera = before
    return seen
  }
  /** The camera shows the whole card with its title first, then it comes as near to the place as its words need to be read. */
  const look = ({ shot, step, place: [left, top, width, height] }: Act, part: number): Camera => {
    const around = shot.startsWith('claude-') ? 800 : shot.startsWith('chat-') ? 740 : 540, whole = Math.min(room.width / (WIDTH + 2 * RIM + 20), room.height / (HEIGHT + HEAD + 2 * RIM)), close = clamp(Math.min(room.width / Math.max(around, width * 1.1), room.height / Math.max(360, height * 1.5), tall ? 1.15 : Math.max(whole * 1.28, .72)), whole)
    const scale = whole * (close / whole) ** part, hold = (at: number, from: number, to: number, space: number) => space >= to - from ? (from + to) / 2 : clamp(at, from + space / 2, to - space / 2)
    return { x: corners[step].x + hold(left + width / 2, -RIM - 10, WIDTH + RIM + 10, room.width / scale), y: corners[step].y + hold(top + height / 2, part ? -RIM - 10 : -HEAD, HEIGHT + RIM + 10, room.height / scale), scale, tilt: 0, roll: 0 }
  }
  const cameraAt = (now: number): Camera => {
    const index = clamp(keys.findIndex(({ at }) => at >= now), 1, keys.length - 1), from = keys[index - 1], to = keys[index], part = share(now, from.at, to.at)
    const seen = between(from.camera, to.camera, ease(part)), turn = acts.findIndex((act, place) => place > 0 && act.step > acts[place - 1].step && now > acts[place - 1].leaves && now < act.arrives)
    if (turn < 0) return seen
    // On the way to the next step the camera rises and leans into the curve.
    const rise = Math.sin(Math.PI * share(now, acts[turn - 1].leaves, acts[turn].arrives)) ** 2
    return { ...seen, scale: seen.scale * (1 - .5 * rise), tilt: .84 * rise, roll: (acts[turn].step % 2 ? .07 : -.07) * rise }
  }

  /** The nose of the plane points at the place. Beside a speech bubble it only sits on the corner. */
  const seat = ({ step, place: [left, top, width, height], how }: Act): StoryPoint => how === 'look' ? { x: corners[step].x + left + width - 34, y: corners[step].y + top - 30 } : { x: corners[step].x + left + width * (width > 130 ? .84 : .68), y: corners[step].y + top + height * .72 }
  const planeAt = (now: number): StoryPoint & { h: number; rest: number; points: boolean } => {
    const sway = Math.sin(now * 2.4)
    if (now < PASSES) return { ...arrival.point(share(now, ENTERS, PASSES)), h: 90, rest: 0, points: false }
    const next = acts.findIndex(act => now < act.leaves), act = acts[next]
    if (!act) {
      // A last round above the cards.
      const part = ease(share(now, last.leaves, end - .3)), from = seat(last), goal = { x: corners[3].x + WIDTH + 30, y: corners[3].y - 90 }, wide = Math.sin(part * Math.PI) * (tall ? 700 : 1100)
      return { x: mix(from.x, goal.x, part) - wide * Math.sin(part * Math.PI * 2 + .3), y: mix(from.y, goal.y, part) - wide * .9 * Math.sin(part * Math.PI), h: 60 + 120 * Math.sin(part * Math.PI), rest: ease((part - .9) * 10), points: false }
    }
    const before = acts[next - 1], from = before ? seat(before) : arrival.point(1), goal = seat(act), start = before ? before.leaves : PASSES, part = ease(share(now, start, act.arrives + .15)), far = before?.step !== act.step, rest = ease(share(now, act.arrives - .25, act.arrives + .2))
    const place = bend(from, { x: mix(from.x, goal.x, .5) + (far ? 0 : 60), y: Math.min(from.y, goal.y) - (far ? 260 : 60 + Math.hypot(goal.x - from.x, goal.y - from.y) * .25) }, goal, part)
    return { x: place.x + (act.how === 'look' ? 0 : 3 * sway * rest), y: place.y + 4 * sway * rest, h: (far ? 170 : 40) * Math.sin(part * Math.PI), rest, points: act.how !== 'look' }
  }

  const colour = () => {
    colours = isDark() ? DARK : LIGHT
    const density = clamp(Math.min(room.width / WIDTH, 1) * stage.ratio, .5, 1.6)
    mark = markSprite(colours, density * 1.9)
    // A shadow is soft, so a small picture of it is enough.
    shade = sprite(WIDTH + 2 * SHADE, HEIGHT + 2 * SHADE, .125, 0, paint => {
      paint.shadowColor = colours.shadow; paint.shadowBlur = 8; paint.shadowOffsetY = 4; paint.fillStyle = colours.shadow
      paint.beginPath(); paint.roundRect(SHADE - 4, SHADE + 14, WIDTH + 8, HEIGHT + 8, 30); paint.fill()
    })
    heads = titles.map((title, step) => {
      const font = `700 88px ${HAND}`, probe = document.createElement('canvas').getContext('2d')!
      probe.font = font
      return sprite(Math.ceil(probe.measureText(title).width) + 130, HEAD - 10, density, 2, paint => {
        const tone = paint.createLinearGradient(0, 8, 0, 100)
        tone.addColorStop(0, '#ffd45e'); tone.addColorStop(1, AMBER)
        paint.fillStyle = tone; paint.beginPath(); paint.arc(50, 54, 44, 0, Math.PI * 2); paint.fill()
        paint.textBaseline = 'middle'; paint.textAlign = 'center'; paint.fillStyle = '#3b2500'; paint.font = `800 54px ${FONT}`; paint.fillText(String(step + 1), 50, 57)
        paint.textAlign = 'left'; paint.fillStyle = colours.ink; paint.font = font; paint.fillText(title, 112, 54)
      })
    })
  }

  /** Lays a picture on the ground. Every row of it has its own distance, so a tilted card looks as it does on a table. */
  const lay = (image: CanvasImageSource, wide: number, high: number, left: number, top: number, width: number, height: number) => {
    const first = project(left, top).y, size = project(left, top + height).y - first, rows = camera.tilt < .004 ? 1 : clamp(Math.ceil(size / 5), 1, 150)
    for (let row = 0; row < rows; row++) {
      const a = project(left, top + height * row / rows), b = project(left, top + height * (row + 1) / rows), scale = (a.near + b.near) / 2
      if (b.y > -90 && a.y < stage.height + 90) context.drawImage(image, 0, high * row / rows, wide, high / rows, focus.x + (left - camera.x) * scale, a.y, width * scale, b.y - a.y + (row < rows - 1 ? .8 : 0))
    }
  }
  const layFitting = ({ levels, density, width, height }: Sprite, left: number, top: number, scale = 1) => {
    const needed = project(left, top).near * scale * stage.ratio
    let level = 0
    while (level < levels.length - 1 && density / 2 ** (level + 1) >= needed * .92) level++
    lay(levels[level], levels[level].width, levels[level].height, left, top, width * scale, height * scale)
  }
  const box = (left: number, top: number, width: number, height: number, radius: number) => {
    context.beginPath()
    for (const [x, y, from] of [[left + width - radius, top + radius, -.5], [left + width - radius, top + height - radius, 0], [left + radius, top + height - radius, .5], [left + radius, top + radius, 1]]) for (let step = 0; step <= 6; step++) {
      const angle = (from + step / 12) * Math.PI, place = project(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius)
      context.lineTo(place.x, place.y)
    }
    context.closePath()
  }

  const show = (name: string, left: number, top: number, width: number, height: number) => {
    const shot = shots.get(name)!, sharp = shot.sharp && project(left, top + height / 2).near * stage.ratio * width / WIDTH > .36 ? shot.sharp : undefined, image = sharp ?? shot.small
    if (image) lay(image, image.width, image.height, left, top, width, height)
  }
  const drawCard = (step: number) => {
    const size = pop(time - appears(step))
    if (size <= 0) return
    const centre = middle(step), left = centre.x - WIDTH / 2 * size, top = centre.y - HEIGHT / 2 * size, width = WIDTH * size, height = HEIGHT * size, reached = time >= done[step], own = steps[step], active = time >= own[0].arrives - 1.6 && !reached
    const tone = reached ? GREEN : active ? AMBER : colours.line, outline = (grow: number, drop: number) => box(left - grow, top - grow + drop, width + 2 * grow, height + 2 * grow, 22 + grow * .6)
    if (shade) lay(shade.levels[0], shade.levels[0].width, shade.levels[0].height, left - SHADE * size, top - SHADE * size, width + 2 * SHADE * size, height + 2 * SHADE * size)
    context.fillStyle = tone === colours.line ? colours.line : blend(tone, colours.card, .5); outline(RIM + 5, 15); context.fill()
    context.fillStyle = tone; outline(RIM + 5, 0); context.fill()
    context.fillStyle = colours.card; outline(RIM, 0); context.fill()
    const seen = views[step], index = Math.max(0, seen.filter(({ from }) => time >= from).length - 1), { shot, from } = seen[index], fresh = index ? ease(share(time, from, from + .42)) : 1
    if (fresh < 1) show(seen[index - 1].shot, left, top, width, height)
    context.globalAlpha = fresh
    show(shot, left + (1 - fresh) * (camera.tilt ? 0 : 26), top, width - (1 - fresh) * (camera.tilt ? 0 : 26), height)
    context.globalAlpha = 1
    if (heads[step]) {
      // Near the card its title keeps to the window, and it makes room for the line above the film. It glides back to its place while the camera rises.
      const risen = ease(camera.tilt * 2), edge = camera.x - (focus.x - 12) / camera.scale, fits = Math.min(size, mix(Math.min(1, (stage.width - 24) / camera.scale / heads[step].width), 1, risen)), at = top - RIM - HEAD * fits
      context.globalAlpha = Math.max(clamp(camera.tilt * 6), clamp((project(left, at).y - room.top + 14) / 12))
      layFitting(heads[step], mix(clamp(edge, left - RIM, left + width + RIM - heads[step].width * fits), left - RIM, risen), at, fits)
      context.globalAlpha = 1
    }
    const reaching = pop(time - done[step])
    if (mark && reaching > 0) { const wide = 104 * reaching; lay(mark.levels[0], mark.levels[0].width, mark.levels[0].height, left + width + RIM - wide * .62, top - RIM - wide * .4, wide, wide) }
  }

  const drawGround = () => {
    const { width, height } = stage, far = Math.hypot(width, height) / camera.scale, step = 110
    context.fillStyle = colours.dot; context.beginPath()
    for (let x = Math.floor((camera.x - far) / step) * step; x < camera.x + far; x += step) for (let y = Math.floor((camera.y - far * 1.5) / step) * step; y < camera.y + far; y += step) {
      const place = project(x, y), size = clamp(3.4 * place.near, .7, 3)
      if (place.x > -60 && place.x < width + 60 && place.y > -60 && place.y < height + 60) context.rect(place.x - size, place.y - size * .7, 2 * size, 1.4 * size)
    }
    context.fill()
    // The way from step to step is a dotted line, and it turns golden where it has been gone.
    context.fillStyle = colours.route; context.beginPath()
    for (let part = 0; part <= 1; part += .0125) { const place = project(route.point(part).x, route.point(part).y), size = 9 * place.near; context.moveTo(place.x + size, place.y); context.arc(place.x, place.y, size, 0, Math.PI * 2) }
    context.fill()
    const gone = steps.reduce((sum, own, index) => index ? sum + (route.passes[index] - route.passes[index - 1]) * ease(share(time, steps[index - 1][steps[index - 1].length - 1].leaves, own[0].arrives)) : 0, 0)
    if (gone <= 0) return
    context.lineCap = 'round'; context.lineJoin = 'round'
    for (const [size, tone] of [[38, faint('#ffd45e', .38)], [18, '#f5b301']] as const) {
      context.strokeStyle = tone; context.lineWidth = size * camera.scale; context.beginPath()
      for (let part = 0; part < gone; part += .01) { const place = project(route.point(part).x, route.point(part).y); context.lineTo(place.x, place.y) }
      const tip = project(route.point(gone).x, route.point(gone).y)
      context.lineTo(tip.x, tip.y); context.stroke()
    }
  }

  /** A golden line is drawn around the place, and a click sends a wave. */
  const drawRing = () => {
    const act = acts.find(({ arrives, leaves }) => time >= arrives - .1 && time < leaves + .3)
    if (!act || act.how === 'look') return
    const [left, top, width, height] = act.place, { scale } = camera, pressed = share(time, act.presses, act.presses + .5), fade = 1 - share(time, act.leaves, act.leaves + .3), { x, y } = project(corners[act.step].x + left + width / 2, corners[act.step].y + top + height / 2)
    const around = (grow: number) => { const [w, h] = [width + 2 * grow, height + 2 * grow]; context.beginPath(); context.roundRect(x - w / 2 * scale, y - h / 2 * scale, w * scale, h * scale, (height < 62 ? h / 2 : 18 + grow) * scale); return 2 * (w + h) * scale }
    if (act.how === 'press' && pressed > 0 && pressed < 1) {
      context.globalAlpha = .28 * (1 - pressed) * fade; context.fillStyle = '#7a3d00'; around(0); context.fill()
      context.globalAlpha = (1 - pressed) * fade; context.strokeStyle = '#ffd45e'; context.lineWidth = 7 * (1 - pressed) + 1; around(12 + 44 * ease(pressed)); context.stroke()
    }
    const drawn = ease(share(time, act.arrives, act.arrives + .5))
    if (drawn <= 0) return
    context.globalAlpha = fade; context.lineCap = 'round'
    for (const [size, tone] of [[9, 'rgb(255 255 255 / 85%)'], [4.5, '#d9480f']] as const) {
      const length = around(11)
      context.strokeStyle = tone; context.lineWidth = size; context.setLineDash([length * drawn, length]); context.stroke()
    }
    context.setLineDash([]); context.globalAlpha = 1
  }

  const drawPlane = () => {
    if (time < ENTERS) return
    const at = (now: number) => { const { x, y, h } = planeAt(now); return project(x, y, h) }, here = planeAt(time), place = at(time), later = at(time + .05), earlier = at(time - .05), speed = Math.hypot(later.x - earlier.x, later.y - earlier.y)
    const unit = clamp(Math.min(stage.width, stage.height) / 620, .78, 1.6), calm = Math.max(here.rest, 1 - speed / 3), act = acts.find(({ presses }) => Math.abs(time - presses - .03) < .16), dip = here.points && act?.how === 'press' ? 1 - Math.abs(time - act.presses - .03) / .16 : 0
    // At rest the nose points at the place, otherwise it points forward.
    const aim = here.points ? -2.3 : -.36, angle = Math.atan2((later.y - earlier.y) / (speed || 1) * (1 - calm) + Math.sin(aim) * calm, (later.x - earlier.x) / (speed || 1) * (1 - calm) + Math.cos(aim) * calm), size = unit * (1 - .14 * dip)
    context.lineCap = 'round'; context.strokeStyle = '#f9b81f'
    let from = place
    for (let back = 1; back < 22 && time - back * .05 > ENTERS; back++) {
      const past = at(time - back * .05)
      context.globalAlpha = .6 * (1 - back / 22); context.lineWidth = 6 * unit * (1 - back / 26)
      context.beginPath(); context.moveTo(from.x, from.y); context.lineTo(past.x, past.y); context.stroke()
      from = past
    }
    context.save(); context.translate(place.x, place.y); context.rotate(angle); context.scale(size, Math.cos(angle) < 0 ? -size : size)
    if (here.points) context.translate(-40 * here.rest - 6 * here.rest * (1 - dip), 0)
    context.globalAlpha = .2; context.fillStyle = '#1d2b36'; context.beginPath(); context.ellipse(-4, 12 + (here.h + 20) * .12, 28, 9, 0, 0, Math.PI * 2); context.fill()
    context.globalAlpha = 1; paperPlane(context)
    context.restore()
  }

  const scatter = (before: number, now: number, seconds: number) => {
    time = now
    const plane = planeAt(now), earlier = planeAt(now - .05), flying = Math.hypot(plane.x - earlier.x, plane.y - earlier.y) > 9, passed = (moment: number) => before < moment && now >= moment
    for (owed = Math.min(40, owed + seconds * (now < ENTERS ? 0 : flying ? 70 : 9)); owed >= 1; owed--) dust.sprinkle(plane, 22, flying ? 60 : 40)
    for (const act of acts) if (act.how === 'press' && passed(act.presses)) dust.sprinkle(seat(act), 20, 210, 30)
    steps.forEach((_, step) => {
      const { x, y } = corners[step]
      if (passed(appears(step))) dust.sprinkle(middle(step), 420, 520, 46)
      if (passed(done[step])) dust.sprinkle(step === 3 ? { x: x + 964, y: y + 200 } : { x: x + WIDTH, y }, 60, 430, step === 3 ? 130 : 60)
    })
    dust.settle(seconds)
  }

  /** The pictures around the present one are kept in full size. */
  const keepSharp = () => {
    const index = acts.filter(({ leaves }) => leaves <= time).length
    if (index === near) return
    near = index
    const wanted = new Set(acts.slice(Math.max(0, index - 1), index + 3).map(({ shot }) => shot))
    for (const [name, shot] of shots) { shot.wanted = wanted.has(name); if (!shot.wanted) { shot.sharp?.close(); shot.sharp = undefined } }
    for (const shot of shots.values()) void sharpen(shot)
  }
  const sharpen = async (shot: Shot) => {
    if (!shot.wanted || shot.sharp || !shot.file) return
    const sharp = await createImageBitmap(shot.file)
    if (shot.sharp || !shot.wanted || stage.signal.aborted) sharp.close()
    else { shot.sharp = sharp; stage.refresh() }
  }
  const fetchShot = async (name: string) => {
    const shot = shots.get(name)!
    if (shot.asked) return
    shot.asked = true
    try {
      const response = await fetch(PICTURES[`./shots/${language}/${name}.webp`], { signal: stage.signal })
      if (!response.ok) return
      const file = await response.blob(), whole = await createImageBitmap(file), small = document.createElement('canvas'), paint = small.getContext('2d')!
      small.width = WIDTH * .42; small.height = HEIGHT * .42
      paint.imageSmoothingQuality = 'high'; paint.drawImage(whole, 0, 0, small.width, small.height); whole.close()
      shot.file = file; shot.small = small
      await sharpen(shot)
      stage.refresh()
    } catch { /* The film goes on with an empty card. */ }
  }

  stage.signal.addEventListener('abort', () => { for (const shot of shots.values()) { shot.wanted = false; shot.sharp?.close(); shot.sharp = undefined } })
  return {
    measured() {
      // Above the cards stands the title of the film, which needs more lines on a phone, and below them its words.
      const { width, height } = stage, top = width > 640 ? 56 : 80, below = height > width ? 200 : Math.min(152, height * .28)
      tall = height > width * 1.05; corners = tall ? TALL : WIDE
      room = { top, width: width - (tall ? 12 : 48), height: height - top - below }; focus = { x: width / 2, y: top + room.height / 2 }; depth = Math.max(900, 1.15 * Math.max(width, height))
      const centres = corners.map((_, step) => middle(step)), [first, , , fourth] = centres
      arrival = curve([{ x: first.x - (tall ? 1500 : 1900), y: first.y + (tall ? -500 : 900) }, ...centres, { x: fourth.x + 500, y: fourth.y - 700 }]); route = curve(centres)
      const far = overview()
      keys = [
        { at: 0, camera: { ...far, scale: far.scale * .94 } }, { at: opening.until - .8, camera: far },
        ...acts.flatMap((act, index) => [{ at: act.arrives, camera: look(act, index && acts[index - 1].step === act.step ? .7 : 0) }, { at: act.presses + .1, camera: look(act, 1) }]),
        { at: ending.at + 1.1, camera: far }, { at: end, camera: { ...far, scale: far.scale * .97 } },
      ]
      colour()
    },
    themed: colour,
    scatter,
    clear() { dust.clear(); owed = 0 },
    draw(now) {
      time = now; camera = cameraAt(now)
      keepSharp()
      stage.flat(); context.clearRect(0, 0, stage.width, stage.height); context.imageSmoothingQuality = 'medium'
      context.translate(focus.x, focus.y); context.rotate(camera.roll); context.translate(-focus.x, -focus.y)
      drawGround()
      for (const step of [0, 1, 2, 3].sort((a, b) => corners[a].y - corners[b].y)) drawCard(step)
      drawRing()
      dust.draw(({ x, y }, h) => project(x, y, h))
      drawPlane()
      stage.flat()
    },
    async load() {
      const covers = views.map(([first]) => first.shot)
      await Promise.all([document.fonts.load(`700 88px ${HAND}`).then(colour, () => undefined), ...covers.map(fetchShot)])
      void (async () => { for (const { shot } of acts) await fetchShot(shot) })()
    },
    lacks(now) {
      const missing = acts.find(({ shot, shown, arrives, leaves }) => now > Math.max(shown, arrives - 1) && now < leaves && !shots.get(shot)!.file)
      // After a jump to a later step its picture goes before all others.
      if (missing) void fetchShot(missing.shot)
      return Boolean(missing)
    },
  }
}

const quickstartFilm = (language: LabelLanguage): Film => {
  const { lines, scenes, end } = QUICKSTART_TIMELINES[language]
  return { copy: QUICKSTART_COPY[language], lines, scenes, end, still: lines.opening.until - 1.4, scenery: stage => createQuickstartScenery(stage, language) }
}
export const QUICKSTART_FILMS: Readonly<Record<LabelLanguage, Film>> = { de: quickstartFilm('de'), en: quickstartFilm('en') }
