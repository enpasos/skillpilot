import type { StoryPoint } from './storyWorld'

/** A grain lies `h` above its place on the ground. */
type Grain = { x: number; y: number; h: number; vx: number; vy: number; age: number; life: number; size: number; star: boolean; tone: string }

const TONES = ['#ffd45e', '#f5b301', '#ffe9a8', '#f08c00']

/** Golden dust in the coordinates of the picture that it falls on. `fall` moves it down the picture, in units a second. */
export function createStoryDust(context: CanvasRenderingContext2D, fall = 0) {
  let grains: Grain[] = []
  return {
    sprinkle(place: StoryPoint & { h?: number }, spread: number, speed: number, count = 1) {
      for (let grain = 0; grain < count; grain++) {
        const angle = Math.random() * Math.PI * 2, force = Math.random()
        grains.push({ h: 0, ...place, x: place.x + Math.cos(angle) * spread * force, y: place.y + Math.sin(angle) * spread * force,
          vx: Math.cos(angle) * speed * force, vy: Math.sin(angle) * speed * force, age: 0, life: .9 + Math.random() * 1.4,
          size: .8 + Math.random() * 2.2, star: Math.random() < .3, tone: TONES[Math.floor(Math.random() * TONES.length)] })
      }
    },
    settle(seconds: number) {
      const slowing = Math.exp(-1.3 * seconds)
      grains = grains.filter(grain => {
        grain.age += seconds; grain.x += grain.vx * seconds; grain.y += (grain.vy + fall) * seconds
        grain.vx *= slowing; grain.vy *= slowing; grain.h = Math.max(0, grain.h - 32 * seconds)
        return grain.age < grain.life
      })
    },
    clear() { grains = [] },
    /** `project` tells where a grain lies on the stage and how near it is. */
    draw(project: (place: StoryPoint, h: number) => { x: number; y: number; near: number }) {
      for (const grain of grains) {
        const place = project(grain, grain.h), part = grain.age / grain.life, size = grain.size * (.7 + place.near)
        context.globalAlpha = Math.min(1, part * 8) * (1 - part) * (.75 + .25 * Math.sin(grain.age * 14 + grain.size * 9))
        context.fillStyle = grain.tone
        context.beginPath()
        if (grain.star) for (let corner = 0; corner < 8; corner++) {
          const radius = size * (corner % 2 ? .5 : 2.6), angle = corner * Math.PI / 4
          context.lineTo(place.x + Math.cos(angle) * radius, place.y + Math.sin(angle) * radius)
        } else context.arc(place.x, place.y, size, 0, Math.PI * 2)
        context.fill()
      }
      context.globalAlpha = 1
    },
  }
}
