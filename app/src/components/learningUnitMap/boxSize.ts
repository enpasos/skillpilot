import { NARROW_NODE_SIZE, NODE_HEIGHT, NODE_WIDTH, OVERVIEW_BOX_LIMIT, type LearningBoxSize } from './layoutTypes'
import { plainMapTitle } from './presentation'

const STANDARD_LINES = 3
const MOST_LINES = 8
/** 12 px at line height 1.3, see `.lum-node-copy > strong` in learningUnitMap.css. */
const LINE_HEIGHT = 15.6
const TITLE_FONT = "600 12px 'Segoe UI', system-ui, -apple-system, sans-serif"
/** What stands beside the title in a box: border, padding, the mark and the arrow that opens it. */
const BESIDE_TITLE = 60
/** Set mathematics is wider than its plain text. */
const FORMULA_STRETCH = 1.3
/** A line that ends inside a word ends after a syllable, so up to this width of it stays empty. */
const SYLLABLE = 24
/** The share of a line that the rest of a broken word can fill: a compound breaks between its parts, and at least six letters move down (`hyphenate-limit-chars`). */
const BROKEN_REST = 0.6

type Measure = (text: string) => number

let context: CanvasRenderingContext2D | null | undefined
const measureTitle: Measure = text => {
  context ??= document.createElement('canvas').getContext('2d')
  if (!context) return text.length * 6.6
  context.font = TITLE_FONT
  return context.measureText(text).width
}

/** The lines a title takes in a box, broken between words, after a hyphen, and inside a word that is longer than a line. */
export function titleLineCount(title: string, lineWidth: number, measure: Measure): number {
  const space = measure(' ')
  let lines = 1, used = 0
  for (const part of title.split(/(\$[^$]+\$)/)) {
    const formula = part.startsWith('$') && part.length > 1
    for (const word of (formula ? plainMapTitle(part) : part).split(/\s+|(?<=-)/).filter(Boolean)) {
      const width = measure(word) * (formula ? FORMULA_STRETCH : 1)
      if (used && used + space + width > lineWidth) { lines++; used = 0 }
      used += (used ? space : 0) + width
      while (used > lineWidth) { lines++; used = Math.max(used - lineWidth + SYLLABLE, lineWidth * BROKEN_REST) }
    }
  }
  // Raised and lowered symbols make their lines higher; one more line has room for them.
  return /\$[^$]*[_^][^$]*\$/.test(title) ? lines + 1 : lines
}

/**
 * The size of every box on a board. A board that is read at a glance makes its boxes as high as its longest title
 * needs; a larger one keeps the standard size, and a longer title ends there in "…".
 */
export function boardBoxSize(titles: readonly string[], narrow: boolean, measure: Measure = measureTitle): LearningBoxSize {
  const standard = narrow ? NARROW_NODE_SIZE : { width: NODE_WIDTH, height: NODE_HEIGHT }
  if (titles.length > OVERVIEW_BOX_LIMIT) return { ...standard, titleLines: STANDARD_LINES }
  const needed = Math.max(0, ...titles.map(title => titleLineCount(title, standard.width - BESIDE_TITLE, measure)))
  const titleLines = Math.min(MOST_LINES, Math.max(STANDARD_LINES, needed))
  return { width: standard.width, height: standard.height + Math.ceil((titleLines - STANDARD_LINES) * LINE_HEIGHT), titleLines }
}
