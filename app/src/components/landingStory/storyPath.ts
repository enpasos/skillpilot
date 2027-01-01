import { STEP_X, STEP_Y, STORY_PATH, STORY_SCENES, STORY_STEP, type StoryPoint, type StoryScene } from './storyWorld'

/** Seconds. The last picture of the story is its first one, so it begins again without a seam. */
export const LENGTHS: Readonly<Record<StoryScene, number>> = { map: 7, path: 8, paper: 5.5, coach: 6.5, done: 7 }
export const STARTS = STORY_SCENES.map((_, index) => STORY_SCENES.slice(0, index).reduce((sum, scene) => sum + LENGTHS[scene], 0))
export const [, PATH, PAPER, COACH, DONE] = STARTS
export const TOTAL = DONE + LENGTHS.done
/** The moment that shows a scene best, for a visitor who chooses it while the story stands still. */
export const STILLS = [3.4, PATH + 5.4, PAPER + 3.4, COACH + 3, DONE + 3.6]
export const TAKE_OFF = .4, ARRIVAL = PAPER - .8, OPENING = .95, REACHED = DONE + .75, NEXT_START = DONE + 1.3, NEXT_LANDING = DONE + 3

export type Place = { x: number; y: number; h: number }
type Camera = { x: number; y: number; scale: number; tilt: number; yaw: number }

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value))
export const ease = (value: number) => { const x = clamp(value); return x * x * (3 - 2 * x) }
export const mix = (from: number, to: number, part: number) => from + (to - from) * part
export const share = (time: number, from: number, to: number) => clamp((time - from) / (to - from))

/** A smooth curve through the points, sampled so that equal shares are equal distances. */
export function curve(points: readonly StoryPoint[]) {
  const at = (index: number) => points[clamp(index, 0, points.length - 1)]
  const samples: StoryPoint[] = []
  for (let index = 0; index < points.length - 1; index++) {
    const [a, b, c, d] = [at(index - 1), at(index), at(index + 1), at(index + 2)]
    for (let step = 0; step < 16; step++) {
      const t = step / 16, blend = (p: number, q: number, r: number, s: number) =>
        .5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t)
      samples.push({ x: blend(a.x, b.x, c.x, d.x), y: blend(a.y, b.y, c.y, d.y) })
    }
  }
  samples.push(points[points.length - 1])
  const lengths = [0]
  for (let index = 1; index < samples.length; index++) lengths.push(lengths[index - 1] + Math.hypot(samples[index].x - samples[index - 1].x, samples[index].y - samples[index - 1].y))
  const length = lengths[lengths.length - 1]
  return {
    samples,
    shares: lengths.map(value => value / length),
    /** The share of the curve at which it passes a point it was made from. */
    passes: points.map((_, index) => lengths[Math.min(index * 16, samples.length - 1)] / length),
    point(part: number): StoryPoint {
      const goal = clamp(part) * length
      let index = lengths.findIndex(value => value >= goal)
      if (index <= 0) index = 1
      const inside = (goal - lengths[index - 1]) / (lengths[index] - lengths[index - 1] || 1)
      return { x: mix(samples[index - 1].x, samples[index].x, inside), y: mix(samples[index - 1].y, samples[index].y, inside) }
    },
  }
}

export const world = ({ x, y }: StoryPoint): StoryPoint => ({ x: x * STEP_X, y: y * STEP_Y })
export const STEPS = STORY_PATH.map(world)
export const ROUTE = curve(STEPS)
const STEP_SHARE = ROUTE.passes[STORY_STEP], NEXT_SHARE = ROUTE.passes[STORY_STEP + 1]
const ARRIVAL_FLIGHT = curve([{ x: 1.7, y: 3.6 }, { x: 3.6, y: 1.9 }, { x: 4.6, y: .1 }, { x: 3.5, y: -1.5 }, { x: 1.6, y: -1.7 }, { x: -.3, y: -.9 }, STORY_PATH[0]].map(world))

const OVERVIEW: Camera = { x: 3.3, y: -.15, scale: .4, tilt: 50, yaw: -14 }
const AT_STEP: Camera = { x: STORY_STEP - .12, y: 0, scale: .86, tilt: 38, yaw: -5 }
const CAMERA: readonly (Camera & { time: number })[] = [
  { time: 0, ...OVERVIEW },
  { time: 1.8, x: 3, y: -.1, scale: .42, tilt: 50, yaw: -13.5 },
  { time: PATH, x: .35, y: .05, scale: .74, tilt: 45, yaw: -10 },
  { time: ARRIVAL, ...AT_STEP },
  { time: REACHED, ...AT_STEP },
  { time: NEXT_LANDING + .4, x: 5.7, y: .1, scale: .78, tilt: 43, yaw: -8 },
  { time: TOTAL, ...OVERVIEW },
]

const PERSPECTIVE = 1500
/** Looks at the map from above and tells where a place of it lies on the screen, and how many pixels one unit has there. */
export function viewAt(time: number, unit: number, focus: StoryPoint) {
  const index = Math.max(1, CAMERA.findIndex(entry => entry.time >= time)), from = CAMERA[index - 1], to = CAMERA[index]
  const part = ease(share(time, from.time, to.time)), of = (key: keyof Camera) => mix(from[key], to[key], part)
  const scale = of('scale') * unit, yaw = of('yaw') * Math.PI / 180, tilt = of('tilt') * Math.PI / 180, x = of('x') * STEP_X, y = of('y') * STEP_Y
  const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw), cosTilt = Math.cos(tilt), sinTilt = Math.sin(tilt)
  return {
    x, y, closeness: of('scale'),
    project(place: StoryPoint, h = 0) {
      const u = (place.x - x) * scale, v = (place.y - y) * scale, up = h * scale
      const across = u * cosYaw - v * sinYaw, along = u * sinYaw + v * cosYaw
      const near = PERSPECTIVE / Math.max(200, PERSPECTIVE - along * sinTilt - up * cosTilt)
      return { x: focus.x + across * near, y: focus.y + (along * cosTilt - up * sinTilt) * near, near: near * scale }
    },
  }
}
export type View = ReturnType<typeof viewAt>

/** The part of the route that has been flown. */
export const routeShare = (time: number) => time < PATH ? 0 : time < NEXT_START ? STEP_SHARE * ease(share(time, PATH, ARRIVAL))
  : mix(STEP_SHARE, NEXT_SHARE, ease(share(time, NEXT_START, NEXT_LANDING)))

/** When a step turns green, and when it shines as the next one. */
export const REACHED_AT = STEPS.map((_, index) => {
  if (index > STORY_STEP) return Infinity
  if (index === STORY_STEP) return REACHED
  let time = PATH
  while (routeShare(time) < ROUTE.passes[index] - .004) time += .02
  return time
})
export const NEXT_AT: Readonly<Record<number, readonly [number, number]>> = { [STORY_STEP]: [ARRIVAL, REACHED], [STORY_STEP + 1]: [NEXT_LANDING, TOTAL] }

export function planeAt(time: number): Place {
  if (time < PATH) {
    const part = share(time, TAKE_OFF, PATH)
    return { ...ARRIVAL_FLIGHT.point(part - Math.sin(part * Math.PI * 2) / (Math.PI * 2) * .35), h: mix(210, 74, ease(part)) }
  }
  const part = routeShare(time), landed = Math.max(ease(share(time, ARRIVAL - .8, ARRIVAL)) * (1 - ease(share(time, NEXT_START, NEXT_START + .5))), ease(share(time, NEXT_LANDING - .5, NEXT_LANDING)))
  const next = ROUTE.passes.findIndex(value => value > part + 1e-6), low = ROUTE.passes[Math.max(0, next - 1)], high = ROUTE.passes[next < 0 ? ROUTE.passes.length - 1 : next]
  const hop = high > low ? Math.sin(clamp((part - low) / (high - low)) * Math.PI) : 0
  const { x, y } = ROUTE.point(part)
  // It lands on the corner of a card, so that its picture stays free.
  return { x: x - 138 * landed, y: y - 112 * landed, h: 74 + 42 * hop - 22 * landed + 5 * Math.sin(time * 2.4) }
}
