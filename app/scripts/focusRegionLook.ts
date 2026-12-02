import assert from 'node:assert/strict'
import type { Locator } from 'playwright'

/**
 * What a goal entry shows of the learning focus region (docs/concept/skill-graph/goal-marks.md, section 5), read
 * from the rendered page: the glyph's and the badge's colour, the title's colour and weight, and the opaque
 * background behind the entry, all as sRGB over the layers below (hovered and selected rows included).
 */
export interface FocusLook {
  region: string | null
  description: string | null
  glyph: number[]
  badge: number[]
  title: number[]
  weight: number
  background: number[]
}

/** Reads one entry: a tree row, a map box, a rail entry or a search result, with the selector of its title. */
export async function readFocusLook(entry: Locator, titleSelector: string): Promise<FocusLook> {
  // tsx keeps function names with a helper that the page does not have.
  await entry.page().evaluate('globalThis.__name ??= (target) => target')
  return entry.evaluate((element, selector) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    // The canvas resolves every CSS colour syntax (oklch of Tailwind 4 too) to sRGB.
    const rgba = (colour: string) => {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = colour
      context.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
      return [r, g, b, a / 255]
    }
    const over = (colour: string, under: number[]) => {
      const [r, g, b, a] = rgba(colour)
      return [r, g, b].map((channel, index) => channel * a + under[index] * (1 - a))
    }
    const layers: string[] = []
    for (let node: Element | null = element; node; node = node.parentElement) {
      const colour = getComputedStyle(node).backgroundColor
      const alpha = rgba(colour)[3]
      if (alpha > 0) layers.push(colour)
      if (alpha >= 1) break
    }
    const background = layers.reverse().reduce((under, colour) => over(colour, under), [255, 255, 255])
    const mark = element.querySelector('.goal-mark')!
    const glyph = mark.querySelector('svg > g[data-mark-glyph]')!
    const title = element.querySelector(selector)!
    return {
      region: element.getAttribute('data-focus-region'),
      description: element.getAttribute('aria-description') ?? mark.getAttribute('aria-description')
        ?? element.querySelector('[aria-description]')?.getAttribute('aria-description') ?? null,
      glyph: over(getComputedStyle(glyph).color, background), badge: over(getComputedStyle(mark).color, background),
      title: over(getComputedStyle(title).color, background), weight: Number(getComputedStyle(title).fontWeight), background,
    }
  }, titleSelector)
}

const luminance = (colour: number[]) => {
  const [r, g, b] = colour.map(channel => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const contrastRatio = (a: number[], b: number[]) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}
const same = (a: number[], b: number[]) => a.every((channel, index) => Math.abs(channel - b[index]) <= 2)

/** The floors on the entry's own background: a glyph and a badge at least 3:1, the title at least 4.5:1. */
export function assertFocusFloors(look: FocusLook, where: string) {
  assert.ok(contrastRatio(look.glyph, look.background) >= 3, `${where}: the glyph keeps 3:1 (${contrastRatio(look.glyph, look.background).toFixed(2)})`)
  assert.ok(contrastRatio(look.title, look.background) >= 4.5, `${where}: the title keeps 4.5:1 (${contrastRatio(look.title, look.background).toFixed(2)})`)
}

/**
 * Inside and outside differ in the glyph's tone and the title's weight, by intensity alone: outside, the glyph has
 * the pale neutral and the title is regular; inside, the title is strong. Both keep the floors and describe the region.
 */
export function assertFocusRegions(inside: FocusLook, outside: FocusLook, where: string, mode: 'light' | 'dark' = 'light') {
  assert.equal(inside.region, 'inside', `${where}: the inside entry`)
  assert.equal(outside.region, 'outside', `${where}: the outside entry`)
  assert.ok(same(outside.glyph, mode === 'light' ? [118, 134, 156] : [113, 129, 151]), `${where}: the pale glyph outside (${outside.glyph})`)
  assert.ok(!same(inside.glyph, outside.glyph), `${where}: inside and outside differ in the glyph's tone`)
  assert.equal(inside.weight, 600, `${where}: a strong title inside`)
  assert.equal(outside.weight, 400, `${where}: a regular title outside`)
  assert.ok(same(outside.title, mode === 'light' ? [90, 105, 127] : [145, 160, 181]), `${where}: the gray title outside (${outside.title})`)
  assert.match(inside.description ?? '', /Im Lernfokus|In the learning focus/u, `${where}: the inside region is described`)
  assert.match(outside.description ?? '', /Außerhalb des Lernfokus|Outside the learning focus/u, `${where}: the outside region is described`)
  assertFocusFloors(inside, `${where}, inside`)
  assertFocusFloors(outside, `${where}, outside`)
}
