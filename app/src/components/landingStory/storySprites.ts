import { CARD_HEIGHT, CARD_WIDTH, type StoryCard, type StoryLook } from './storyWorld'

/**
 * Everything on the map is drawn once and then only moved, as in a game. An HTML box would be drawn again for every
 * picture of the flight, because its size changes all the time.
 */
export type Sprite = { levels: HTMLCanvasElement[]; density: number; width: number; height: number }

export interface Palette {
  looks: Readonly<Record<StoryLook, string>>
  card: string; ink: string; line: string; dot: string; arrow: string; route: string; ground: string; shadow: string
}
export const LIGHT: Palette = { looks: { mathematics: '#1f6fb2', physics: '#7a4fd0', chemistry: '#c2570c', biology: '#2a7f38' },
  card: '#ffffff', ink: '#26323d', line: '#d9dfe4', dot: '#d3ccbb', arrow: '#98a5b0', route: '#b3bfc9', ground: '#f4f1e9', shadow: 'rgb(38 50 61 / 34%)' }
export const DARK: Palette = { looks: { mathematics: '#6db0ea', physics: '#b196f5', chemistry: '#f0925a', biology: '#74c883' },
  card: '#2b3440', ink: '#eef2f6', line: '#44505d', dot: '#3b4a53', arrow: '#7d8b96', route: '#66757f', ground: '#1d282d', shadow: 'rgb(0 0 0 / 55%)' }
export const GREEN = '#2f9e44', GOLD = '#f5b301', FONT = "'Segoe UI', system-ui, -apple-system, sans-serif", HAND = "'Caveat', 'Segoe Print', cursive"

const channels = (tone: string) => [1, 3, 5].map(at => Number.parseInt(tone.slice(at, at + 2), 16))
export const blend = (tone: string, other: string, part: number) => {
  const a = channels(tone), b = channels(other)
  return `rgb(${a.map((value, index) => Math.round(value * part + b[index] * (1 - part))).join(' ')})`
}
export const faint = (tone: string, alpha: number) => `rgb(${channels(tone).join(' ')} / ${alpha})`

/** Draws a picture of `width` by `height` units, with smaller versions for the distance. */
export function sprite(width: number, height: number, density: number, smaller: number, paint: (context: CanvasRenderingContext2D) => void): Sprite {
  const make = (scale: number) => {
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(width * scale); canvas.height = Math.ceil(height * scale)
    const context = canvas.getContext('2d')!
    context.imageSmoothingQuality = 'high'
    return { canvas, context }
  }
  const first = make(density)
  first.context.scale(density, density)
  paint(first.context)
  const levels = [first.canvas]
  for (let level = 1; level <= smaller; level++) {
    const next = make(density / 2 ** level)
    next.context.drawImage(levels[level - 1], 0, 0, next.canvas.width, next.canvas.height)
    levels.push(next.canvas)
  }
  return { levels, density, width, height }
}

/** At most three lines; a longer title ends in "…". */
function lines(context: CanvasRenderingContext2D, text: string, width: number) {
  const found: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const longer = line ? `${line} ${word}` : word
    if (line && context.measureText(longer).width > width) { found.push(line); line = word } else line = longer
  }
  found.push(line)
  return found.length > 3 ? [...found.slice(0, 2), `${found[2]} …`] : found
}

export type Picture = { sheet: CanvasImageSource; x: number; y: number; width: number; height: number }

const CARD_MARGIN = 40
/** The shadow of a card. Blurring takes long, so all cards share one. */
export const shadowSprite = (colours: Palette) => sprite(CARD_WIDTH + 2 * CARD_MARGIN, CARD_HEIGHT + 2 * CARD_MARGIN, .5, 0, context => {
  context.shadowColor = colours.shadow; context.shadowBlur = 13; context.shadowOffsetY = 8.5
  context.fillStyle = colours.card; context.beginPath(); context.roundRect(CARD_MARGIN + 6, CARD_MARGIN + 6, CARD_WIDTH - 12, CARD_HEIGHT - 12, 20); context.fill()
})

/** A card of the map with the picture of the goal and its title. The first version of it is small and quickly made. */
export const cardSprite = (card: StoryCard, title: string, colours: Palette, density: number, picture: Picture | undefined, shadow: Sprite, reached: boolean) =>
  sprite(CARD_WIDTH + 2 * CARD_MARGIN, CARD_HEIGHT + 2 * CARD_MARGIN, density, density > .6 ? 2 : 0, context => {
    const tone = colours.looks[card.look], edge = reached ? GREEN : blend(tone, colours.line, .42)
    context.drawImage(shadow.levels[0], 0, 0, shadow.width, shadow.height)
    context.translate(CARD_MARGIN, CARD_MARGIN)
    const box = (inset: number, radius: number, top = 0, height = CARD_HEIGHT) => { context.beginPath(); context.roundRect(inset, top + inset, CARD_WIDTH - 2 * inset, height - 2 * inset, radius) }
    context.fillStyle = blend(reached ? GREEN : tone, colours.card, .42); box(4, 20, 11, CARD_HEIGHT); context.fill()
    context.fillStyle = edge; box(0, 22); context.fill()
    context.save(); box(4, 18); context.clip()
    context.fillStyle = blend(tone, colours.card, .1); context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
    context.fillStyle = blend(tone, colours.card, .2); context.fillRect(0, 0, CARD_WIDTH, 197)
    if (picture) context.drawImage(picture.sheet, picture.x, picture.y, picture.width, picture.height, 3, 1, CARD_WIDTH - 6, 196)
    context.fillStyle = colours.ink; context.font = `650 17px ${FONT}`; context.textBaseline = 'middle'
    const text = lines(context, title, CARD_WIDTH - 34)
    text.forEach((line, index) => context.fillText(line, 17, 230 + (index - (text.length - 1) / 2) * 20))
    context.restore()
  })

/** The green mark of a step that is reached. */
export const markSprite = (colours: Palette, density: number) => sprite(66, 66, density, 1, context => {
  context.fillStyle = colours.card; context.beginPath(); context.arc(33, 33, 32, 0, Math.PI * 2); context.fill()
  context.fillStyle = GREEN; context.beginPath(); context.arc(33, 33, 27, 0, Math.PI * 2); context.fill()
  context.strokeStyle = '#fff'; context.lineWidth = 6.5; context.lineCap = 'round'; context.lineJoin = 'round'
  context.beginPath(); context.moveTo(21, 34); context.lineTo(29.5, 42.5); context.lineTo(46, 25); context.stroke()
})

/** The label of the next step. */
export function labelSprite(text: string, density: number) {
  const font = `700 20px ${FONT}`, probe = document.createElement('canvas').getContext('2d')!
  probe.font = font
  const width = Math.ceil(probe.measureText(text).width) + 44
  return sprite(width + 30, 72, density, 1, context => {
    const tone = context.createLinearGradient(0, 12, 0, 52)
    tone.addColorStop(0, '#ffd45e'); tone.addColorStop(1, '#f5a30b')
    context.shadowColor = 'rgb(180 83 9 / 55%)'; context.shadowBlur = 14 * density; context.shadowOffsetY = 6 * density
    context.fillStyle = tone; context.beginPath(); context.roundRect(15, 12, width, 40, 20); context.fill()
    context.shadowColor = 'transparent'; context.fillStyle = '#3b2500'; context.font = font; context.textAlign = 'center'; context.textBaseline = 'middle'
    context.fillText(text, 15 + width / 2, 33)
  })
}

/** The golden light around the next step. */
export const GLOW_MARGIN = 90
export const glowSprite = () => sprite(CARD_WIDTH + 2 * GLOW_MARGIN, CARD_HEIGHT + 2 * GLOW_MARGIN, .5, 0, context => {
  context.fillStyle = '#ffd45e'; context.shadowColor = '#ffcf4d'
  for (const blur of [80, 36]) { context.shadowBlur = blur * .5; context.beginPath(); context.roundRect(GLOW_MARGIN - 4, GLOW_MARGIN - 4, CARD_WIDTH + 8, CARD_HEIGHT + 8, 26); context.fill() }
})

/** The ground of a subject. */
export const haloSprite = (tone: string) => sprite(128, 128, 1, 0, context => {
  const light = context.createRadialGradient(64, 64, 0, 64, 64, 64)
  light.addColorStop(0, faint(tone, .3)); light.addColorStop(.62, faint(tone, .14)); light.addColorStop(1, faint(tone, 0))
  context.fillStyle = light; context.fillRect(0, 0, 128, 128)
})

/** The name of a subject, written on the ground. */
export function nameSprite(text: string, tone: string) {
  const font = `700 156px ${HAND}`, probe = document.createElement('canvas').getContext('2d')!
  probe.font = font
  return sprite(Math.ceil(probe.measureText(text).width) + 60, 220, .75, 1, context => {
    context.font = font; context.fillStyle = faint(tone, .62); context.textBaseline = 'middle'; context.fillText(text, 30, 110)
  })
}

/** The folded sheet of paper in the colours of the sign of SkillPilot. It flies to the right. */
export function paperPlane(context: CanvasRenderingContext2D) {
  for (const [tone, ...points] of [['#b45309', 40, 0, -17, -2, -24, 15, -10, 5], ['#fde08a', 40, 0, -32, -25, -17, -2], ['#f59e0b', 40, 0, -10, 5, -30, 21], ['#fff3c9', 40, 0, -32, -25, -27, -18]] as [string, ...number[]][]) {
    context.fillStyle = tone; context.beginPath()
    for (let index = 0; index < points.length; index += 2) context.lineTo(points[index], points[index + 1])
    context.closePath(); context.fill()
  }
}
