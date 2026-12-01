import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { GoalMark } from '../src/components/GoalMark'
import { focusRegionLabel, markGlyphFor, markToneColors, resolveMarkState, type MarkInput, type MarkKind,
  type ResolvedMark } from '../src/components/goalKindMarks'
import { buildFocusRegions, focusRegionOf } from '../src/utils/focusRegion'

// The goal-mark scheme (docs/concept/skill-graph/goal-marks.md), kind × state: the glyph always says the kind,
// colour and the corner badge say the state, every mark has a name of kind and state, and nothing is red.

const glyphClass: Record<MarkKind, string> = {
  goal: 'lucide-target', motivation: 'lucide-signpost', assessment: 'lucide-clipboard-list',
  memory: 'lucide-gallery-vertical-end', unit: 'lucide-layers', cluster: 'lucide-layers',
}
const kindName: Record<MarkKind, string> = {
  goal: 'Fachziel', motivation: 'Einstieg', assessment: 'Prüfung', memory: 'Lernkarten', unit: 'Lerneinheit', cluster: 'Bereich',
}
const badgeHook = { plane: 'lucide-send', disc: 'lucide-check', ring: 'lucide-check', pie: 'data-mark-pie' } as const

type Row = { state: string; input: Omit<MarkInput, 'kind' | 'language'>; expect: Pick<ResolvedMark, 'state' | 'tone' | 'badge'>; label: string }
const atomRows: Row[] = [
  { state: 'open', input: { evidence: { explicit: false, credited: false } },
    expect: { state: 'open', tone: 'open', badge: 'none' }, label: 'noch offen' },
  { state: 'active', input: { evidence: { explicit: false, credited: false }, active: true },
    expect: { state: 'active', tone: 'active', badge: 'plane' }, label: 'aktiv' },
  { state: 'own evidence', input: { evidence: { explicit: true, credited: false } },
    expect: { state: 'own', tone: 'own', badge: 'disc' }, label: 'direkt nachgewiesen' },
  { state: 'credited', input: { evidence: { explicit: false, credited: true } },
    expect: { state: 'credited', tone: 'credited', badge: 'ring' }, label: 'fachlich angerechnet' },
  // Decision 1: the active badge wins over evidence; the name carries both.
  { state: 'active with own evidence', input: { evidence: { explicit: true, credited: false }, active: true },
    expect: { state: 'active', tone: 'active', badge: 'plane' }, label: 'aktiv, direkt nachgewiesen' },
  { state: 'active and credited', input: { evidence: { explicit: false, credited: true }, active: true },
    expect: { state: 'active', tone: 'active', badge: 'plane' }, label: 'aktiv, fachlich angerechnet' },
  { state: 'context without a record', input: {},
    expect: { state: 'context', tone: 'dim', badge: 'none' }, label: '' },
]
const groupRows: Row[] = [
  { state: 'open', input: { counts: { total: 12, explicit: 0, implicit: 0 } },
    expect: { state: 'open', tone: 'open', badge: 'none' }, label: 'noch offen' },
  { state: 'partial, own only', input: { counts: { total: 12, explicit: 3, implicit: 0 } },
    expect: { state: 'partial', tone: 'open', badge: 'pie' }, label: '3 von 12 mit Nachweis: 3 direkt nachgewiesen, 0 fachlich angerechnet, 9 offen' },
  { state: 'partial with credit', input: { counts: { total: 12, explicit: 5, implicit: 3 } },
    expect: { state: 'partial', tone: 'open', badge: 'pie' }, label: '8 von 12 mit Nachweis: 5 direkt nachgewiesen, 3 fachlich angerechnet, 4 offen' },
  { state: 'complete, all own', input: { counts: { total: 6, explicit: 6, implicit: 0 } },
    expect: { state: 'complete', tone: 'own', badge: 'disc' }, label: 'abgeschlossen: alle Ziele direkt nachgewiesen' },
  { state: 'complete with credit', input: { counts: { total: 6, explicit: 4, implicit: 2 } },
    expect: { state: 'complete', tone: 'credited', badge: 'ring' }, label: 'abgeschlossen: teils fachlich angerechnet' },
]

// No mark is ever red: no tone is red, in light or dark (hue near 0° with real saturation).
const isRed = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255)
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  if (max - min < 0.15 || max !== r) return false
  const hue = (60 * ((g - b) / (max - min)) + 360) % 360
  return hue < 20 || hue > 340
}
const luminance = (hex: string) => {
  const channel = (index: number) => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}
for (const [tone, { light, dark }] of Object.entries(markToneColors)) {
  assert.ok(!isRed(light) && !isRed(dark), `the ${tone} tone is not red`)
  assert.ok((1.05) / (luminance(light) + 0.05) >= 3, `the light ${tone} tone has at least 3:1 on white`)
}
assert.equal(markToneColors.own.light, '#059669', 'one green, light')
assert.equal(markToneColors.own.dark, '#34d399', 'one green, dark')

let checked = 0
const kinds: MarkKind[] = ['goal', 'motivation', 'assessment', 'memory', 'unit', 'cluster']
for (const kind of kinds) {
  // Every grouping node has the one unit glyph (Product Owner, 1 December 2026).
  if (kind === 'unit' || kind === 'cluster') assert.equal(markGlyphFor(kind), markGlyphFor('unit'))
  const rows = kind === 'unit' || kind === 'cluster' ? groupRows : atomRows
  for (const row of rows) {
    const mark = resolveMarkState({ kind, language: 'de', ...row.input })
    const where = `${kind}, ${row.state}`
    assert.deepEqual({ state: mark.state, tone: mark.tone, badge: mark.badge }, row.expect, where)
    assert.ok(mark.label.startsWith(row.label ? `${kindName[kind]}, ${row.label}` : kindName[kind]), `${where}: ${mark.label}`)
    const html = renderToStaticMarkup(<GoalMark mark={mark} />)
    assert.match(html, new RegExp(`class="lucide ${glyphClass[kind]}"`, 'u'), `${where}: the glyph stays`)
    assert.match(html, new RegExp(`role="img" aria-label="${mark.label}"`, 'u'), `${where}: the accessible name`)
    assert.match(html, new RegExp(`data-mark-state="${mark.state}"`, 'u'))
    if (mark.badge === 'none') assert.doesNotMatch(html, /lucide-send|lucide-check|data-mark-pie|mask=/u, `${where}: no badge`)
    else {
      assert.ok(html.includes(badgeHook[mark.badge]), `${where}: the ${mark.badge} badge`)
      assert.match(html, /<g mask="url\(#goal-mark-[\w-]+\)"[ >]/u, `${where}: the badge is cut out of the glyph`)
    }
    assert.doesNotMatch(html, /#ef4444|#f87171|#dc2626|red-/iu, `${where}: no red`)
    assert.match(html, new RegExp(`color:var\\(${markToneColors[mark.tone].token}, ${markToneColors[mark.tone].light}\\)`, 'u'))
    assert.equal(mark.glyphTone, mark.tone, `${where}: without a focus the glyph has the state's tone`)
    checked++

    // The focus region (Product Owner, 1 December 2026, variant C): intensity only. Inside is as without a focus;
    // outside, the glyph of every state takes the one pale neutral and the badge keeps its shape and state colour.
    for (const focus of ['inside', 'outside'] as const) {
      const placed = resolveMarkState({ kind, language: 'de', ...row.input, focus })
      const at = `${where}, ${focus} the focus`
      assert.deepEqual({ state: placed.state, tone: placed.tone, badge: placed.badge, label: placed.label, pie: placed.pie },
        { state: mark.state, tone: mark.tone, badge: mark.badge, label: mark.label, pie: mark.pie }, `${at}: state, badge and name stay`)
      assert.equal(placed.region, focus)
      assert.equal(placed.glyphTone, focus === 'outside' ? 'dim' : mark.tone, `${at}: the glyph tone`)
      const placedHtml = renderToStaticMarkup(<GoalMark mark={placed} description={focusRegionLabel(focus, 'de')} />)
      assert.match(placedHtml, new RegExp(`data-mark-region="${focus}"`, 'u'))
      assert.match(placedHtml, new RegExp(`aria-description="${focusRegionLabel(focus, 'de')}"`, 'u'), `${at}: the region is described`)
      assert.match(placedHtml, new RegExp(`data-mark-glyph="${placed.glyphTone}"`, 'u'))
      assert.match(placedHtml, new RegExp(`^<span[^>]*color:var\\(${markToneColors[mark.tone].token}, `, 'u'), `${at}: the badge keeps the state colour`)
      if (focus === 'outside' && mark.tone !== 'dim') {
        assert.match(placedHtml, /<g mask="[^"]*" data-mark-glyph="dim" style="color:var\(--mark-dim, #76869c\)">|<g data-mark-glyph="dim" style="color:var\(--mark-dim, #76869c\)">/u,
          `${at}: the glyph is pale`)
      }
      // Apart from the glyph's tone, the drawing is the same: the badge's shape, colour and cut-out.
      const drawing = (markup: string) => markup.replace(/ data-mark-region="\w+"| aria-description="[^"]*"| title="[^"]*"| data-mark-glyph="\w+"| style="color:var\(--mark-dim, #76869c\)"/gu, '')
        .replace(/goal-mark-[\w-]+/gu, 'goal-mark-id')
      assertDrawing(drawing(placedHtml), drawing(html), at)
    }
  }
}

function assertDrawing(actual: string, expected: string, where: string) {
  assert.equal(actual, expected, `${where}: the drawing differs only in the glyph's tone`)
}

// The badge never replaces the glyph: the same check path for own evidence and credit (checkHesseE1Preview compares it).
const checkPath = (html: string) => /class="lucide lucide-check"[^>]*>(.*?)<\/svg>/u.exec(html)?.[1]
const own = renderToStaticMarkup(<GoalMark mark={resolveMarkState({ kind: 'goal', language: 'de', evidence: { explicit: true, credited: false } })} />)
const credited = renderToStaticMarkup(<GoalMark mark={resolveMarkState({ kind: 'goal', language: 'de', evidence: { explicit: false, credited: true } })} />)
assert.ok(checkPath(own) && checkPath(own) === checkPath(credited))
assert.match(own, /<circle[^>]*r="7.4" fill="currentColor"/u, 'own evidence: a filled disc')
assert.match(credited, /<circle[^>]*r="6.6" fill="none" stroke="currentColor"/u, 'credit: an open ring')

// Pie shares stay visible and an incomplete set never looks complete.
const tiny = resolveMarkState({ kind: 'unit', language: 'de', counts: { total: 80, explicit: 1, implicit: 0 } })
assert.ok(tiny.pie!.own >= 0.08 && tiny.pie!.credited === 0)
const nearly = resolveMarkState({ kind: 'unit', language: 'de', counts: { total: 80, explicit: 70, implicit: 9 } })
assert.ok(nearly.pie!.own + nearly.pie!.credited <= 0.92 + 1e-9)
assert.ok(nearly.pie!.credited > 0)
// Weighted shares, as the bars draw them, take precedence over counts.
const weighted = resolveMarkState({ kind: 'unit', language: 'de', counts: { total: 4, explicit: 1, implicit: 1, explicitRatio: 0.5, implicitRatio: 0.25 } })
assert.deepEqual(weighted.pie, { own: 0.5, credited: 0.25 })

// English names, and a decorative mark is hidden from assistive technology.
assert.equal(resolveMarkState({ kind: 'assessment', language: 'en', evidence: { explicit: false, credited: true } }).label,
  'Assessment, credited through assessment')
assert.equal(resolveMarkState({ kind: 'unit', language: 'en', counts: { total: 11, explicit: 5, implicit: 1 } }).label,
  'Learning unit, 6 of 11 with evidence: 5 directly demonstrated, 1 credited through assessment, 5 open')
const decorative = renderToStaticMarkup(<GoalMark mark={resolveMarkState({ kind: 'goal', language: 'de', evidence: { explicit: true, credited: false } })} decorative />)
assert.match(decorative, /aria-hidden="true"/u)
assert.doesNotMatch(decorative, /role="img"/u)

// The values of the region rule and their contrast floors on every surface: the glyph at least 3:1, a title at least
// 4.5:1, on the tree, its hovered and selected rows, the map's boxes (resting, hovered, selected), the rails and
// the search results, light and dark. The sheet and the fallbacks name the same values.
const hex = (value: string) => [1, 3, 5].map(index => parseInt(value.slice(index, index + 2), 16))
const mix = (fg: string, bg: string, alpha: number) => `#${hex(fg).map((channel, index) =>
  Math.round(channel * alpha + hex(bg)[index] * (1 - alpha)).toString(16).padStart(2, '0')).join('')}`
const contrast = (a: string, b: string) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}
const sheet = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
const token = (block: ':root' | '.dark', name: string) => [...sheet.matchAll(new RegExp(`^${block.replace('.', '\\.')} \\{([^}]*)\\}`, 'gmu'))]
  .map(match => new RegExp(`${name}: (#[0-9a-f]{6});`, 'u').exec(match[1])?.[1]).find(Boolean)
const region = {
  light: { glyph: '#76869c', inside: '#0f172a', outside: '#5a697f' },
  dark: { glyph: '#718197', inside: '#f1f5f9', outside: '#91a0b5' },
}
assert.equal(markToneColors.dim.light, region.light.glyph)
assert.equal(markToneColors.dim.dark, region.dark.glyph)
for (const [mode, block] of [['light', ':root'], ['dark', '.dark']] as const) {
  assert.equal(token(block, '--mark-dim'), region[mode].glyph, `${mode}: --mark-dim`)
  assert.equal(token(block, '--focus-ink-inside'), region[mode].inside, `${mode}: --focus-ink-inside`)
  assert.equal(token(block, '--focus-ink-outside'), region[mode].outside, `${mode}: --focus-ink-outside`)
}
assert.doesNotMatch(sheet, /--mark-focus|tree-row-in-focus|mark-dim-text/u, 'the sky row line and its token are gone')
const surfaces = {
  light: { tree: '#f9f9f9', treeHover: '#e2e8f0', treeSelected: '#e0f2fe', box: '#ffffff', boxHover: '#f0f5f9', boxSelected: '#f5faff',
    rail: mix('#ffffff', '#ffffff', 0.95), search: '#ffffff', searchHover: '#f0f5f9', card: '#f9f9f9' },
  dark: { tree: '#202123', treeHover: mix('#1e293b', '#202123', 0.5), treeSelected: mix('#0c4a6e', '#202123', 0.4), box: '#282c33',
    boxHover: '#313740', boxSelected: '#1d3347', rail: mix('#282c33', '#1f2125', 0.95), search: '#282c33', searchHover: '#313740', card: '#202123' },
}
let floors = 0
for (const mode of ['light', 'dark'] as const) for (const [surface, background] of Object.entries(surfaces[mode])) {
  assert.ok(contrast(region[mode].glyph, background) >= 3, `${mode} ${surface}: the pale glyph keeps 3:1 (${contrast(region[mode].glyph, background).toFixed(2)})`)
  for (const title of ['inside', 'outside'] as const) {
    assert.ok(contrast(region[mode][title], background) >= 4.5, `${mode} ${surface}: the ${title} title keeps 4.5:1`)
  }
  floors += 3
}
// No other hue: the pale glyph and both titles are neutrals of the ink's own hue; outside is weaker than inside.
const hsl = (value: string) => {
  const [r, g, b] = hex(value).map(channel => channel / 255)
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const hue = max === min ? 0 : max === r ? 60 * (((g - b) / (max - min)) % 6) : max === g ? 60 * ((b - r) / (max - min) + 2) : 60 * ((r - g) / (max - min) + 4)
  const lightness = (max + min) / 2
  return { hue: (hue + 360) % 360, saturation: max === min ? 0 : (max - min) / (1 - Math.abs(2 * lightness - 1)) }
}
for (const mode of ['light', 'dark'] as const) {
  const ink = hsl(markToneColors.open[mode])
  for (const [name, value] of Object.entries(region[mode])) {
    const colour = hsl(value)
    assert.ok(Math.abs(colour.hue - ink.hue) <= 10 && colour.saturation <= 0.5, `${mode} ${name}: a neutral of the ink's hue, no other hue`)
  }
  const page = mode === 'light' ? '#ffffff' : '#202123'
  assert.ok(contrast(region[mode].glyph, page) < contrast(markToneColors.open[mode], page), `${mode}: the pale glyph is weaker than the open ink`)
  assert.ok(contrast(region[mode].outside, page) < contrast(region[mode].inside, page), `${mode}: the outside title is weaker than the inside title`)
}
assert.deepEqual(['inside', 'outside'].map(focus => focusRegionLabel(focus as 'inside', 'de')), ['Im Lernfokus', 'Außerhalb des Lernfokus'])
assert.deepEqual(['inside', 'outside'].map(focus => focusRegionLabel(focus as 'inside', 'en')), ['In the learning focus', 'Outside the learning focus'])

// The region over a hierarchy: below the focus inside, above it as without a focus, elsewhere outside; a row that
// stands in for a hidden focus counts as its root; without a focus there is no region.
const children = new Map<string, string[]>([['stage', ['e1', 'e2']], ['e1', ['a', 'b']], ['e2', ['c', 'd']], ['d', ['d1']]])
const regions = buildFocusRegions(['stage'], children, new Set(['e2']))
assert.deepEqual(['stage', 'e1', 'a', 'e2', 'c', 'd', 'd1'].map(id => focusRegionOf(regions, id)),
  [undefined, 'outside', 'outside', 'inside', 'inside', 'inside', 'inside'])
assert.equal(regions.get('stage'), 'contains')
const represented = buildFocusRegions(['stage'], children, new Set(['hidden-canonical-focus', 'c']), new Set(['e2']))
assert.deepEqual(['e1', 'e2', 'c', 'd1'].map(id => focusRegionOf(represented, id)), ['outside', 'inside', 'inside', 'inside'])
assert.equal(buildFocusRegions(['stage'], children, new Set()).size, 0)

console.log(`Goal mark tests passed (${checked} kind × state cases, each also inside and outside the focus; ${floors} contrast floors).`)
