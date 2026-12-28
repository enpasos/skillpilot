import { clamp, ease, mix, share } from '../landingStory/storyPath'
import { faint, FONT, GOLD, GREEN, HAND, paperPlane } from '../landingStory/storySprites'
import type { StoryPoint } from '../landingStory/storyWorld'
import { LINES, NOTES } from './filmScript'

export const INK = '#25408f', SOFT = '#4a5866', BLUE = '#1f6fb2', AMBER = '#b45309', CORAL = '#dd4b39'

/** Squared paper without an end. All places on it are in units, and one square is 50 units wide. */
const SQUARE = 50
export type Camera = { x: number; y: number; zoom: number }
/** Where the pieces lie, for a wide and for a tall screen. */
export interface PaperPlan {
  width: number; height: number
  column: { x: number; lines: readonly number[]; size: number; extra: number }
  graph: { x: number; y: number }
  hill: { x: number; y: number; minute: number; euro: number; bike: number }
  close: Camera; closer: Camera; whole: Camera; second: Camera
  phone: { x: number; y: number; scale: number }
}
export const WIDE: PaperPlan = {
  width: 1600, height: 800,
  column: { x: 120, lines: [160, 300, 420, 570, 690], size: 100, extra: 452 },
  graph: { x: 930, y: 250 },
  hill: { x: 2200, y: 680, minute: 8, euro: SQUARE / 3, bike: 1 },
  closer: { x: 430, y: 300, zoom: 1.5 }, close: { x: 440, y: 380, zoom: 1.35 }, whole: { x: 800, y: 400, zoom: 1 }, second: { x: 2800, y: 385, zoom: 1 },
  phone: { x: 800, y: 20, scale: 1.27 },
}
export const TALL: PaperPlan = {
  width: 900, height: 1400,
  column: { x: 90, lines: [130, 265, 380, 520, 630], size: 104, extra: 500 },
  graph: { x: 200, y: 900 },
  hill: { x: 1350, y: 1050, minute: 4, euro: SQUARE / 4.5, bike: .86 },
  closer: { x: 420, y: 400, zoom: 1.12 }, close: { x: 420, y: 440, zoom: 1.08 }, whole: { x: 450, y: 700, zoom: 1 }, second: { x: 1650, y: 700, zoom: 1 },
  phone: { x: 450, y: 60, scale: 1.6 },
}

const line = (x: number) => 3 * x - 12
/** One unit of x is two squares wide, two units of y are one square high. */
export const onGraph = ({ graph }: PaperPlan, x: number, y: number): StoryPoint => ({ x: graph.x + x * 2 * SQUARE, y: graph.y - y * SQUARE / 2 })
export const startPoint = (plan: PaperPlan) => onGraph(plan, 0, -12), zeroPoint = (plan: PaperPlan) => onGraph(plan, 4, 0)

/** The moments of the pictures, taken from the lines that are spoken with them. */
const { tries, finished, point, value, aha, again, right, credit, alina, mistake, empty } = LINES
export const MOMENTS = {
  axes: point.at - .5, drawn: point.at + .7, marked: point.at + 1.9, planeComes: value.until - .6, takeOff: aha.at + .5, landing: aha.at + 4.5,
  solved: again.until - .6, leaving: right.until - 1.4, basket: right.until + 1.2, rideStart: credit.until - 2.2, ride: mistake.until - 1.2, rideEnd: empty.until - .9,
} as const

/** How many minutes the bike has been on its way. */
export const minutesAt = (time: number) => 20 * ease(share(time, MOMENTS.rideStart, credit.until + .2)) + 130 * ease(share(time, MOMENTS.ride, MOMENTS.rideEnd))
const euros = (minutes: number) => 27 - .18 * minutes
const onHill = ({ hill }: PaperPlan, minutes: number): StoryPoint => ({ x: hill.x + minutes * hill.minute, y: hill.y - clamp(euros(minutes), 0, 27) * hill.euro })
const WHEELBASE = 124, WHEEL = 37
/** The front wheel stands at the minute that has been reached. */
export function bikeAt(plan: PaperPlan, time: number) {
  const { minute, bike } = plan.hill, minutes = minutesAt(time), front = onHill(plan, minutes), rear = onHill(plan, minutes - WHEELBASE * bike / minute)
  const angle = Math.atan2(front.y - rear.y, front.x - rear.x)
  return { minutes, front, angle, scale: bike, x: (front.x + rear.x) / 2, y: (front.y + rear.y) / 2 }
}
/** The paper plane sits in the basket. */
export function basketAt(plan: PaperPlan, time: number): StoryPoint & { angle: number } {
  const { x, y, angle, scale } = bikeAt(plan, time), [dx, dy] = [74 * scale, -152 * scale]
  return { x: x + dx * Math.cos(angle) - dy * Math.sin(angle), y: y + dx * Math.sin(angle) + dy * Math.cos(angle), angle: angle - .3 }
}

/** Something appears a little too large and settles. */
export const pop = (age: number) => age <= 0 ? 0 : 1 - Math.exp(-7 * age) * Math.cos(9 * age)

type Writing = { text: string; x: number; y: number; from: number; until: number; tone: string; gone?: number }

export function createFilmPaper(context: CanvasRenderingContext2D, language: 'de' | 'en') {
  const notes = NOTES[language]
  let plan = WIDE

  const hand = (size: number, weight = 600) => `${weight} ${size}px ${HAND}`
  const path = (points: readonly StoryPoint[], tone: string, thick: number) => {
    context.strokeStyle = tone; context.lineWidth = thick; context.lineCap = 'round'; context.lineJoin = 'round'
    context.beginPath(); for (const { x, y } of points) context.lineTo(x, y); context.stroke()
  }
  const text = (words: string, x: number, y: number, size: number, tone: string, align: CanvasTextAlign = 'left', scale = 1) => {
    if (scale <= 0) return
    context.save(); context.translate(x, y); context.scale(scale, scale)
    context.font = hand(size); context.fillStyle = tone; context.textAlign = align; context.textBaseline = 'alphabetic'
    context.fillText(words, 0, 0); context.restore()
  }
  const dot = ({ x, y }: StoryPoint, radius: number, tone: string) => { context.fillStyle = tone; context.beginPath(); context.arc(x, y, Math.max(0, radius), 0, Math.PI * 2); context.fill() }
  const ring = ({ x, y }: StoryPoint, wide: number, high: number, part: number, tone: string, thick = 6) => {
    if (part <= 0) return
    context.strokeStyle = tone; context.lineWidth = thick; context.lineCap = 'round'
    context.beginPath(); context.ellipse(x, y, wide, high, -.06, -2.4, -2.4 + part * Math.PI * 2.08); context.stroke()
  }

  const drawSquares = (left: number, top: number, right: number, bottom: number) => {
    context.fillStyle = '#fdfcf6'; context.fillRect(left, top, right - left, bottom - top)
    context.strokeStyle = '#ccdaeb'; context.lineWidth = 1.5
    context.beginPath()
    for (let x = Math.ceil(left / SQUARE) * SQUARE; x < right; x += SQUARE) { context.moveTo(x, top); context.lineTo(x, bottom) }
    for (let y = Math.ceil(top / SQUARE) * SQUARE; y < bottom; y += SQUARE) { context.moveTo(left, y); context.lineTo(right, y) }
    context.stroke()
  }

  /** What Mia writes, in the order in which she writes it. */
  const writings = (): Writing[] => {
    const { x, lines, extra } = plan.column, gone = again.at - .7
    return [
      { text: 'f(x) = 3x − 12', x, y: lines[0], from: -2, until: -1, tone: INK },
      { text: 'f(0) = 3 · 0 − 12', x, y: lines[1], from: tries.at + .3, until: tries.until, tone: INK, gone },
      { text: '= −12', x: x + 118, y: lines[2], from: finished.at, until: finished.at + 1, tone: INK, gone },
      { text: notes.wrong, x, y: lines[3], from: finished.at + 1.2, until: finished.until - .4, tone: INK, gone },
      { text: 'f(x) = 0', x, y: lines[4], from: value.at + 1.7, until: value.until - .5, tone: AMBER, gone },
      { text: '3x − 12 = 0', x, y: lines[1], from: again.at, until: again.at + 2.3, tone: INK },
      { text: '| + 12', x: x + extra, y: lines[1], from: again.at + 2.7, until: again.at + 3.4, tone: INK },
      { text: '3x = 12', x: x + 78, y: lines[2], from: again.at + 3.7, until: again.at + 4.7, tone: INK },
      { text: '| : 3', x: x + extra, y: lines[2], from: again.at + 4.9, until: again.at + 5.4, tone: INK },
      { text: 'x = 4', x: x + 112, y: lines[3], from: again.at + 5.7, until: MOMENTS.solved, tone: INK },
    ]
  }
  const widthOf = (words: string) => { context.font = hand(plan.column.size); return context.measureText(words).width }
  /** The pen writes, and moves on to the next line while nothing is written. */
  const penAt = (time: number, all: readonly Writing[]) => {
    const { size } = plan.column, begin = ({ x, y }: Writing) => ({ x, y: y - size * .2 }), end = (entry: Writing) => ({ x: entry.x + widthOf(entry.text), y: entry.y - size * .2 })
    for (let index = 0; index < all.length; index++) {
      const entry = all[index], next = all[index + 1]
      if (time >= entry.from && time < entry.until) {
        const part = share(time, entry.from, entry.until), length = widthOf(entry.text)
        return { x: entry.x + length * part, y: entry.y - size * (.24 + .2 * Math.sin(part * length * .13)), seen: Math.min(1, (time - entry.from) * 5 + (index && entry.from - all[index - 1].until < 1.5 ? 1 : 0)) }
      }
      if (time >= entry.until && next && time < next.from && next.from - entry.until < 1.5) {
        const part = ease(share(time, entry.until, next.from)), a = end(entry), b = begin(next)
        return { x: mix(a.x, b.x, part), y: mix(a.y, b.y, part) - 34 * Math.sin(part * Math.PI), seen: 1 }
      }
      if (time >= entry.until && time < entry.until + .5 && entry.from > 0) { const a = end(entry), part = (time - entry.until) / .5; return { x: a.x + 90 * part, y: a.y + 70 * part, seen: 1 - part } }
    }
    return null
  }
  const drawPen = ({ x, y, seen }: { x: number; y: number; seen: number }) => {
    context.save(); context.globalAlpha *= clamp(seen); context.translate(x, y); context.rotate(-.86)
    context.fillStyle = 'rgb(38 50 61 / 14%)'; context.beginPath(); context.ellipse(130, 26, 120, 11, .12, 0, Math.PI * 2); context.fill()
    context.fillStyle = '#e8d3a8'; context.beginPath(); context.moveTo(0, 0); context.lineTo(34, -13); context.lineTo(34, 13); context.fill()
    context.fillStyle = INK; context.beginPath(); context.moveTo(0, 0); context.lineTo(11, -4.4); context.lineTo(11, 4.4); context.fill()
    const body = context.createLinearGradient(0, -14, 0, 14)
    body.addColorStop(0, '#ffd45e'); body.addColorStop(.5, '#f5a30b'); body.addColorStop(1, '#c97706')
    context.fillStyle = body; context.beginPath(); context.roundRect(34, -14, 190, 28, [3, 12, 12, 3]); context.fill()
    context.fillStyle = '#fff3c9'; context.fillRect(188, -14, 9, 28)
    context.restore()
  }

  const drawColumn = (time: number) => {
    const { x, lines, size } = plan.column, all = writings(), leaving = 1 - share(time, again.at - .7, again.at - .1)
    // The coach looks at what Mia put in for x.
    const put = ease(share(time, point.at + .1, point.at + .9)) * leaving
    if (put > 0) { context.fillStyle = faint('#ffd45e', .55 * put); context.beginPath(); context.roundRect(x - 12, lines[1] - size * .72, mix(0, widthOf('f(0) = 3 · 0') + 24, put), size, 14); context.fill() }
    for (const entry of all) {
      const part = share(time, entry.from, entry.until), alpha = entry.gone ? 1 - share(time, entry.gone, entry.gone + .6) : 1
      if (part <= 0 || alpha <= 0) continue
      context.save()
      if (part < 1) { context.beginPath(); context.rect(entry.x - 10, entry.y - size * 1.1, widthOf(entry.text) * part + 10, size * 1.7); context.clip() }
      context.globalAlpha *= alpha
      text(entry.text, entry.x, entry.y, size, entry.tone)
      context.restore()
    }
    const wrong = ease(share(time, finished.until - .4, finished.until)), length = widthOf(notes.wrong)
    context.save(); context.globalAlpha *= leaving
    if (wrong > 0) for (const down of [16, 27]) path([{ x, y: lines[3] + down }, { x: x + length * wrong, y: lines[3] + down - 5 }], INK, 4)
    const crossed = ease(share(time, value.at + .9, value.at + 1.5))
    if (crossed > 0) path([{ x: x - 10, y: lines[3] - 10 }, { x: mix(x - 10, x + length + 12, crossed), y: mix(lines[3] - 10, lines[3] - 42, crossed) }], CORAL, 7)
    context.restore()
    const golden = ease(share(time, MOMENTS.solved, MOMENTS.solved + .8)), solution = { x: x + 100, y: lines[3] + 22 }, wide = widthOf('x = 4') + 24
    if (golden > 0) for (const [thick, tone] of [[18, faint('#ffd45e', .45)], [7, GOLD]] as const) path([solution, { x: solution.x + wide * golden, y: solution.y - 6 * golden }], tone, thick)
    const praised = pop(time - right.at)
    if (praised > 0) {
      context.save(); context.translate(solution.x + wide + 78, lines[3] - 28); context.scale(praised, praised)
      dot({ x: 0, y: 0 }, 38, GREEN); path([{ x: -17, y: 1 }, { x: -5, y: 14 }, { x: 18, y: -13 }], '#fff', 9); context.restore()
    }
    const pen = penAt(time, all)
    if (pen) drawPen(pen)
  }

  /** The squares become a coordinate system. */
  const drawGraph = (time: number) => {
    const grown = ease(share(time, MOMENTS.axes, MOMENTS.axes + 1.3))
    if (grown <= 0) return
    const at = (x: number, y: number) => onGraph(plan, x, y), zero = at(0, 0), first = startPoint(plan), found = zeroPoint(plan)
    const glow = (from: StoryPoint, to: StoryPoint, strength: number) => { if (strength > 0) for (const [thick, alpha] of [[34, .2], [17, .4]] as const) path([from, to], faint('#ffd45e', alpha * strength), thick) }
    const [left, right_, top, low] = [at(-.8, 0), at(6.5, 0), at(0, 7), at(0, -14.6)]
    glow(top, low, share(time, point.at + 2.6, point.at + 3.1) * (1 - share(time, value.at, value.at + .6)))
    glow(left, right_, share(time, MOMENTS.landing - 1.1, MOMENTS.landing - .5) * (1 - share(time, again.at - 1, again.at)))
    const reach = (to: StoryPoint) => ({ x: mix(zero.x, to.x, grown), y: mix(zero.y, to.y, grown) }), [a, b, c, d] = [left, right_, top, low].map(reach)
    path([a, b], SOFT, 4); path([c, d], SOFT, 4)
    path([{ x: b.x - 18, y: b.y - 11 }, b, { x: b.x - 18, y: b.y + 11 }], SOFT, 4); path([{ x: c.x - 11, y: c.y + 18 }, c, { x: c.x + 11, y: c.y + 18 }], SOFT, 4)
    const labels = share(time, MOMENTS.axes + 1, MOMENTS.axes + 1.5)
    if (labels > 0) {
      context.save(); context.globalAlpha *= labels
      text('x', right_.x + 2, right_.y + 46, 48, SOFT); text('y', top.x - 42, top.y + 22, 48, SOFT)
      for (const x of [1, 2, 3, 4, 5, 6]) { const { y, ...place } = at(x, 0); path([{ ...place, y: y - 8 }, { ...place, y: y + 8 }], SOFT, 3); if (x < 4) text(String(x), place.x, y + 45, 40, SOFT, 'center') }
      for (const y of [4, -4, -8]) { const place = at(0, y); path([{ x: place.x - 8, y: place.y }, { x: place.x + 8, y: place.y }], SOFT, 3); text(String(y).replace('-', '−'), place.x - 18, place.y + 12, 40, SOFT, 'right') }
      context.restore()
    }
    const drawn = ease(share(time, MOMENTS.drawn, MOMENTS.drawn + 1.3))
    if (drawn > 0) path([at(-.6, line(-.6)), at(mix(-.6, 6.1, drawn), line(mix(-.6, 6.1, drawn)))], BLUE, 8)
    // The result of the calculation is a point of the line, though not the one that Mia is looking for.
    const { x, lines } = plan.column, tall = plan === TALL, result = { x: x + 118 + (tall ? -18 : widthOf('= −12') + 14), y: lines[2] - 26 }, sent = ease(share(time, MOMENTS.marked - .9, MOMENTS.marked)), kept = 1 - share(time, value.at + .4, value.at + 1)
    if (sent > 0 && kept > 0) {
      const bend = tall ? { x: -150, y: (result.y + first.y) / 2 } : { x: first.x - 110, y: result.y - 20 }
      const curve = Array.from({ length: 31 }, (_, index) => { const t = index / 30 * sent, u = 1 - t; return { x: u * u * result.x + 2 * u * t * bend.x + t * t * first.x, y: u * u * result.y + 2 * u * t * bend.y + t * t * first.y } })
      context.save(); context.globalAlpha *= kept; context.setLineDash([2, 17]); path(curve, GOLD, 9); context.restore()
    }
    const shown = pop(time - MOMENTS.marked), calm = 1 - share(time, value.until, value.until + 1)
    if (shown > 0) {
      dot(first, (30 + 5 * Math.sin(time * 5)) * Math.min(1, shown) * calm, faint('#ffd45e', .5)); dot(first, 14 * shown, AMBER); dot(first, 7 * shown, '#fff3c9')
      text('(0 | −12)', first.x + 34, first.y + 30, 58, AMBER, 'left', shown)
    }
    const unknown = pop(time - MOMENTS.landing - .5), known = pop(time - MOMENTS.solved - .3)
    if (unknown > 0) {
      const tone = known > 0 ? GREEN : AMBER
      dot(found, 36 * Math.min(1, unknown), faint(known > 0 ? '#69db7c' : '#ffd45e', .4)); dot(found, 14 * unknown, tone); dot(found, 7 * unknown, '#fff')
      if (known > 0) text('(4 | 0)', found.x + 36, found.y + 74, 74, GREEN, 'left', known)
      else text('?', found.x + 34, found.y + 88, 104, AMBER, 'left', unknown)
    }
    const cry = pop(time - aha.at) * (1 - ease(share(time, aha.until - .6, aha.until)))
    if (cry > 0) { context.save(); context.translate(at(3.1, -9.4).x, at(0, -9.4).y); context.rotate(-.07); text(notes.aha, 0, 0, 124, '#d97706', 'left', cry); context.restore() }
  }

  const bubble = (x: number, y: number, wide: number, high: number, tone: string, edge: string) => {
    context.fillStyle = tone; context.strokeStyle = edge; context.lineWidth = 3
    context.beginPath(); context.roundRect(x, y, wide, high, high * .42); context.fill(); context.stroke()
  }
  const drawBike = (time: number) => {
    const { x, y, angle, minutes, scale } = bikeAt(plan, time), turned = minutes * plan.hill.minute / scale / WHEEL
    context.save(); context.translate(x, y); context.rotate(angle); context.scale(scale, scale)
    context.fillStyle = 'rgb(38 50 61 / 16%)'; context.beginPath(); context.ellipse(0, 1, 98, 7, 0, 0, Math.PI * 2); context.fill()
    const [back, front] = [-WHEELBASE / 2, WHEELBASE / 2]
    for (const hub of [back, front]) {
      context.strokeStyle = '#9aa5ae'; context.lineWidth = 1.8; context.beginPath()
      for (let spoke = 0; spoke < 5; spoke++) { const turn = turned + spoke * Math.PI / 5, dx = Math.cos(turn) * WHEEL, dy = Math.sin(turn) * WHEEL; context.moveTo(hub - dx, -WHEEL - 3 - dy); context.lineTo(hub + dx, -WHEEL - 3 + dy) }
      context.stroke()
      context.strokeStyle = '#26323d'; context.lineWidth = 6.5; context.beginPath(); context.arc(hub, -WHEEL - 3, WHEEL - 1, 0, Math.PI * 2); context.stroke()
      dot({ x: hub, y: -WHEEL - 3 }, 5, '#26323d')
    }
    const axle = -WHEEL - 3, crank = { x: -10, y: axle - 3 }, seat = { x: -30, y: -104 }, head = { x: 36, y: -108 }
    path([{ x: back, y: axle }, crank, head, { x: -26, y: -92 }, { x: back, y: axle }], CORAL, 7.5); path([crank, seat], CORAL, 7.5); path([{ x: front, y: axle }, head, { x: 32, y: -128 }], CORAL, 7.5)
    path([{ x: -48, y: -108 }, { x: -14, y: -106 }], '#26323d', 11); path([{ x: 32, y: -128 }, { x: 14, y: -134 }], '#26323d', 7)
    path([{ x: crank.x - 13 * Math.cos(turned * .5), y: crank.y - 13 * Math.sin(turned * .5) }, { x: crank.x + 13 * Math.cos(turned * .5), y: crank.y + 13 * Math.sin(turned * .5) }], '#26323d', 5)
    context.restore()
    if (time >= MOMENTS.basket) { const place = basketAt(plan, time); context.save(); context.translate(place.x, place.y); context.rotate(place.angle); context.scale(scale, scale); paperPlane(context); context.restore() }
    context.save(); context.translate(x, y); context.rotate(angle); context.scale(scale, scale)
    context.fillStyle = '#c98f4e'; context.strokeStyle = '#8f5f2b'; context.lineWidth = 3
    context.beginPath(); context.moveTo(44, -142); context.lineTo(106, -142); context.lineTo(97, -100); context.lineTo(52, -100); context.closePath(); context.fill(); context.stroke()
    context.lineWidth = 2; context.beginPath()
    for (const down of [-128, -114]) { context.moveTo(48, down); context.lineTo(102, down) }
    for (const across of [62, 75, 88]) { context.moveTo(across, -141); context.lineTo(across, -101) }
    context.stroke(); context.restore()
  }
  /** The credit for the bike runs down like a hill. */
  const drawHill = (time: number) => {
    if (time < MOMENTS.leaving) return
    const { x, y, minute } = plan.hill, small = plan === TALL, top = onHill(plan, 0), end = onHill(plan, 150), edge = x - 170 * (small ? .72 : 1), far = end.x + (small ? 90 : 130)
    const grass = context.createLinearGradient(0, top.y, 0, y)
    grass.addColorStop(0, 'rgb(47 158 68 / 30%)'); grass.addColorStop(1, 'rgb(47 158 68 / 9%)')
    context.fillStyle = grass; context.beginPath(); context.moveTo(edge, y); context.lineTo(edge, top.y); context.lineTo(top.x, top.y); context.lineTo(end.x, end.y); context.fill()
    path([{ x: edge, y: top.y }, top], '#7fb98a', 7)
    path([{ x: edge, y }, { x: far, y }], SOFT, 4); path([{ x: far - 18, y: y - 11 }, { x: far, y }, { x: far - 18, y: y + 11 }], SOFT, 4)
    path([{ x, y: y + 12 }, { x, y: top.y - (small ? 190 : 175) }], SOFT, 4); path([{ x: x - 11, y: top.y - (small ? 172 : 157) }, { x, y: top.y - (small ? 190 : 175) }, { x: x + 11, y: top.y - (small ? 172 : 157) }], SOFT, 4)
    path([top, end], BLUE, 8)
    for (const minutes of [50, 100]) { const at = x + minutes * minute; path([{ x: at, y: y - 8 }, { x: at, y: y + 8 }], SOFT, 3); text(String(minutes), at, y + 48, 44, SOFT, 'center') }
    text('min', far, y - 24, 44, SOFT, 'right'); text('€', x - 16, top.y - (small ? 160 : 145), 48, SOFT, 'right')
    const { minutes, front, angle, scale, ...bike } = bikeAt(plan, time), asked = share(time, alina.at + 1.4, alina.at + 1.8) * (1 - share(time, mistake.at, mistake.at + .4))
    if (asked > 0) dot({ x: x - 40, y: top.y + 36 }, 44 + 4 * Math.sin(time * 5), faint('#ffd45e', .6 * asked))
    text('27', x - 40, top.y + 52, 60, AMBER, 'center')
    if (small) text(notes.bike, edge + 8, y + 130, 56, BLUE)
    else text(notes.bike, x + 178, y - 96, 66, BLUE)
    if (front.y < y - 2 && minutes > 1) { context.save(); context.setLineDash([4, 13]); path([front, { x: front.x, y }], faint(AMBER, .8), 4); context.restore(); if (minutes > 6 && Math.abs(minutes - 50) > 14 && Math.abs(minutes - 100) > 14 && minutes < 140) text(String(Math.round(minutes)), front.x, y + 48, 44, AMBER, 'center') }
    drawBike(time)
    // The credit, always above the bike.
    const shown = pop(time - credit.at), place = { x: bike.x + Math.sin(angle) * 190 * scale, y: bike.y - 200 * scale }
    if (shown > 0) {
      context.save(); context.translate(place.x, place.y); context.scale(shown, shown)
      context.shadowColor = 'rgb(180 83 9 / 35%)'; context.shadowBlur = 14; context.shadowOffsetY = 5
      const tone = context.createLinearGradient(0, -32, 0, 32); tone.addColorStop(0, '#ffd45e'); tone.addColorStop(1, '#f5a30b')
      context.fillStyle = tone; context.beginPath(); context.roundRect(-96, -34, 192, 68, 34); context.fill(); context.shadowColor = 'transparent'
      context.font = `700 36px ${FONT}`; context.fillStyle = '#3b2500'; context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillText(notes.credit(euros(minutes)), 0, 2); context.restore()
    }
    const says = pop(time - alina.at) * (1 - ease(share(time, MOMENTS.ride - .3, MOMENTS.ride + .3)))
    if (says > 0) {
      const corner = small ? { x: x + 160, y: top.y - 330 } : { x: x + 520, y: 66 }
      context.font = hand(small ? 62 : 70); const wide = context.measureText(notes.alina).width + 70
      context.save(); context.translate(corner.x + wide, corner.y + 50); context.scale(says, says); context.translate(-wide, -50)
      bubble(0, 0, wide, 100, '#f3e8ff', '#c9a7ee'); context.beginPath(); context.fillStyle = '#f3e8ff'; context.moveTo(wide - 52, 97); context.lineTo(wide + 6, 124); context.lineTo(wide - 20, 82); context.fill()
      text(notes.alina, 35, 70, small ? 62 : 70, '#5b2a86')
      dot({ x: wide + 42, y: 128 }, 34, '#9b5de5'); context.font = `700 32px ${FONT}`; context.fillStyle = '#fff'; context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillText('A', wide + 42, 130)
      context.restore()
    }
    const begins = ease(share(time, mistake.until - 1.7, mistake.until - 1))
    ring({ x: x - 40, y: top.y + 34 }, 56, 42, begins, CORAL)
    if (begins > 0) text(notes.start, x - (small ? 6 : 24), top.y - 26, small ? 56 : 70, CORAL, 'right', pop(time - mistake.until + 1.2))
    const over = pop(time - MOMENTS.rideEnd)
    if (over > 0) { dot(end, 32 * Math.min(1, over), faint('#69db7c', .45)); dot(end, 14 * over, GREEN); dot(end, 7 * over, '#fff'); text(notes.empty, end.x - (small ? 60 : 0), y + (small ? 130 : 90), 84, GREEN, 'center', over) }
  }

  return {
    set(next: PaperPlan) { plan = next },
    /** Paints the paper between these edges, as it is at that moment. */
    draw(time: number, left: number, top: number, right: number, bottom: number) {
      drawSquares(left, top, right, bottom)
      const kept = 1 - share(time, MOMENTS.basket, MOMENTS.basket + .8)
      if (kept > 0) { context.save(); context.globalAlpha *= kept; drawColumn(time); drawGraph(time); context.restore() }
      drawHill(time)
    },
  }
}
