// SPDX-License-Identifier: Apache-2.0
/**
 * The two-language check: an element authored in both languages (German in the main field,
 * English in the `*En` field, the way the Gymnasium carries both) states the same formulas in
 * both. Goal texts, unit labels and promises and link texts compare the set of their formulas;
 * tasks, solutions, rubric steps and cards the multiset, one formula against one. A deck pair
 * (`vocabularySource` and `vocabularySourceEn`) shares its deck id, its card ids in the same
 * order and each card's `originGoalIds`.
 *
 * A formula is the text between `$…$` or `$$…$$` (`splitMath`). Its comparison ignores only what
 * glossary rule 5 of the Linear Algebra edition lets differ: the decimal comma written `{,}` inside
 * a number (`7{,}2` against `7.2`), a semicolon between the components of a tuple that holds such
 * a decimal, the words inside `\text{…}`, spacing, and sentence punctuation at the end. A bare
 * comma stays a separator, so `(1,2)` and `(1.2)` differ, and units inside `\text{…}` stay
 * significant, so `2\,\text{m/s}` and `2\,\text{km/h}` differ.
 */
import { withCatalogLearningUnits, type CatalogUnitLandscape } from '../../src/utils/catalogLearningUnits'
import { splitMath } from '../../src/utils/mathSegments'

export type TwoLanguageElementKind =
  | 'goalText' | 'unitText' | 'linkText' | 'task' | 'solution' | 'rubricStep' | 'card' | 'deck'

export interface TwoLanguageFinding {
  kind: TwoLanguageElementKind
  goalId: string
  /** The field, step, card, unit or link concerned. */
  element: string
  message: string
  /** Formulas, as authored, only in the main (German) text. */
  onlyMain: string[]
  /** Formulas, as authored, only in the English text. */
  onlyEnglish: string[]
}

export interface TwoLanguageCounts {
  goalTexts: number
  goalTextsWithFormulas: number
  goalTextsDiffering: number
  unitTexts: number
  unitTextsDiffering: number
  linkTexts: number
  linkTextsDiffering: number
  exams: number
  examsDiffering: number
  rubricSteps: number
  rubricStepsDiffering: number
  deckPairs: number
  deckPairsDiffering: number
  cards: number
  cardsDiffering: number
}

export interface TwoLanguageLandscapeResult {
  landscapeId: string
  title: string
  path: string
  gate: boolean
  counts: TwoLanguageCounts
  findings: TwoLanguageFinding[]
}

export interface MemoryDeck {
  deckId?: unknown
  cards?: unknown
}

/** Resolves a `vocabularySource` of the landscape to its deck, or `null` when it cannot be read. */
export type DeckResolver = (source: string) => MemoryDeck | null

type JsonObject = Record<string, unknown>

const object = (value: unknown): value is JsonObject =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
const text = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined

/** Unit symbols: inside `\text{…}` they are part of the formula, not words of a language. */
const UNIT_SYMBOLS = new Set([
  'm', 'km', 'dm', 'cm', 'mm', 'µm', 'nm', 'pm', 's', 'ms', 'µs', 'ns', 'min', 'h', 'd', 'a', 'g', 'kg', 'mg', 't',
  'N', 'kN', 'J', 'kJ', 'MJ', 'W', 'kW', 'MW', 'Wh', 'kWh', 'V', 'mV', 'kV', 'A', 'mA', 'Pa', 'hPa', 'kPa', 'bar',
  'Hz', 'kHz', 'MHz', 'mol', 'K', 'L', 'l', 'ml', 'mL', 'C', 'eV', 'keV', 'MeV', 'T', 'Wb', 'F', 'H', 'Ω', 'rad', 'sr',
  'cd', 'lm', 'lx', 'Bq', 'Gy', 'Sv', 'dB', 'u', 'pc', 'ly', 'AU', 'au',
])

/** The content of a `\text{…}`: kept when it is a unit expression, emptied when it holds words. */
const textContentKey = (content: string): string => {
  const tokens = content.match(/[A-Za-zµΩ]+/gu) ?? []
  const unit = tokens.every((token) => UNIT_SYMBOLS.has(token)) && /^[A-Za-zµΩ°%0-9\s/·*^{}()+\-.,_]*$/u.test(content)
  return unit ? content.replace(/\s+/gu, '') : ''
}

/** The comparison form of one formula; see the module comment. */
export function formulaKey(formula: string): string {
  const decimal = formula.includes('{,}')
  const key = formula
    .replace(/\\text\s*\{([^{}]*)\}/gu, (_, content: string) => `\\text{${textContentKey(content)}}`)
    // The astronomical unit has a symbol of its own in German.
    .replace(/\\mathrm\s*\{AE\}/gu, '\\mathrm{AU}')
    .replace(/\\(?:quad|qquad)(?![A-Za-z])|\\[,;:! ]/gu, '')
    .replace(/\s+/gu, '')
    .replace(/(\d)\{,\}(?=\d)/gu, '$1.')
  return (decimal ? key.replace(/;/gu, ',') : key).replace(/[.,;:]+$/u, '')
}

/** The formulas of a text as authored, in order. */
export function authoredFormulas(value: unknown): string[] {
  if (typeof value !== 'string') return []
  return splitMath(value).flatMap((segment) => segment.kind === 'math' ? [segment.value.trim()] : [])
}

/** The comparison forms of all formulas of a text, in order. */
export const formulasOf = (value: unknown): string[] => authoredFormulas(value).map(formulaKey)

/** Compares the formulas of two texts and names those found on one side only, as authored. */
export function compareTexts(main: readonly unknown[], english: readonly unknown[], mode: 'multiset' | 'set') {
  const mainFormulas = main.flatMap(authoredFormulas)
  const englishFormulas = english.flatMap(authoredFormulas)
  const { onlyMain, onlyEnglish } = compareFormulas(
    mainFormulas.map(formulaKey), englishFormulas.map(formulaKey), mode)
  const authored = (formulas: string[], keys: string[]) => {
    const pending = [...keys]
    return formulas.filter((formula) => {
      const index = pending.indexOf(formulaKey(formula))
      if (index < 0) return false
      pending.splice(index, 1)
      return true
    })
  }
  return {
    formulas: mainFormulas.length + englishFormulas.length,
    onlyMain: authored(mainFormulas, onlyMain),
    onlyEnglish: authored(englishFormulas, onlyEnglish),
  }
}

const counts = (values: readonly string[]) => {
  const result = new Map<string, number>()
  for (const value of values) result.set(value, (result.get(value) ?? 0) + 1)
  return result
}

/** Formulas of `left` not matched one by one in `right`. */
function multisetMinus(left: readonly string[], right: readonly string[]): string[] {
  const remaining = counts(right)
  const result: string[] = []
  for (const value of left) {
    const count = remaining.get(value) ?? 0
    if (count > 0) remaining.set(value, count - 1)
    else result.push(value)
  }
  return result
}

/** Compares one by one (`multiset`) or as sets. Returns the formulas found on one side only. */
export function compareFormulas(main: readonly string[], english: readonly string[], mode: 'multiset' | 'set') {
  if (mode === 'set') {
    const mainSet = new Set(main)
    const englishSet = new Set(english)
    return {
      onlyMain: [...mainSet].filter((value) => !englishSet.has(value)),
      onlyEnglish: [...englishSet].filter((value) => !mainSet.has(value)),
    }
  }
  return { onlyMain: multisetMinus(main, english), onlyEnglish: multisetMinus(english, main) }
}

const emptyCounts = (): TwoLanguageCounts => ({
  goalTexts: 0, goalTextsWithFormulas: 0, goalTextsDiffering: 0, unitTexts: 0, unitTextsDiffering: 0,
  linkTexts: 0, linkTextsDiffering: 0, exams: 0, examsDiffering: 0,
  rubricSteps: 0, rubricStepsDiffering: 0, deckPairs: 0, deckPairsDiffering: 0, cards: 0, cardsDiffering: 0,
})

const sameIds = (left: unknown, right: unknown) => {
  const ids = (value: unknown) => Array.isArray(value) ? [...new Set(value.map(String))].sort() : []
  return JSON.stringify(ids(left)) === JSON.stringify(ids(right))
}

/** Checks every element of one landscape that is authored in both languages. */
export function checkTwoLanguages(
  landscape: JsonObject,
  resolveDeck: DeckResolver,
  path = '',
): TwoLanguageLandscapeResult {
  const result: TwoLanguageLandscapeResult = {
    landscapeId: String(landscape.landscapeId ?? ''),
    title: String(landscape.title ?? ''),
    path,
    gate: landscape.bilingualCheck === 'gate',
    counts: emptyCounts(),
    findings: [],
  }
  const { counts: tally, findings } = result
  const compare = (kind: TwoLanguageElementKind, goalId: string, element: string,
    main: unknown[], english: unknown[], mode: 'multiset' | 'set'): boolean => {
    const { onlyMain, onlyEnglish } = compareTexts(main, english, mode)
    if (onlyMain.length === 0 && onlyEnglish.length === 0) return false
    findings.push({ kind, goalId, element, message: 'formulas differ between the languages', onlyMain, onlyEnglish })
    return true
  }

  /** The fields of a record whose English edition exists, compared as sets. Returns null without one. */
  const compareTextPairs = (kind: TwoLanguageElementKind, owner: string, element: string,
    record: JsonObject, fields: readonly string[]): boolean | null => {
    const pairs = fields.filter((field) => text(record[`${field}En`]) !== undefined)
    if (pairs.length === 0) return null
    return compare(kind, owner, `${element}${pairs.join('+')}`,
      pairs.map((field) => record[field]), pairs.map((field) => record[`${field}En`]), 'set')
  }

  // Unit labels and promises, in both forms: a unit declared on its catalog cluster joins the course model.
  const courseModel = withCatalogLearningUnits(landscape as unknown as CatalogUnitLandscape) as unknown as JsonObject
  for (const unit of Array.isArray(courseModel.programUnits) ? courseModel.programUnits : []) {
    if (!object(unit)) continue
    const differing = compareTextPairs('unitText', String(unit.id ?? ''), 'unit ', unit, ['label', 'promise'])
    if (differing === null) continue
    tally.unitTexts += 1
    if (differing) tally.unitTextsDiffering += 1
  }

  for (const goal of Array.isArray(landscape.goals) ? landscape.goals : []) {
    if (!object(goal)) continue
    const goalId = String(goal.id ?? '')

    // Link texts: title, description and alternative text of each link with English fields.
    const links = Array.isArray(goal.resourceLinks) ? goal.resourceLinks : []
    links.forEach((link, index) => {
      if (!object(link)) return
      const differing = compareTextPairs('linkText', goalId, `link ${index} `, link, ['title', 'description', 'altText'])
      if (differing === null) return
      tally.linkTexts += 1
      if (differing) tally.linkTextsDiffering += 1
    })

    // Goal text: the fields whose English edition exists, compared as sets.
    const pairs = (['title', 'description'] as const).filter((field) => text(goal[`${field}En`]) !== undefined)
    if (pairs.length > 0) {
      tally.goalTexts += 1
      const main = pairs.map((field) => goal[field])
      const english = pairs.map((field) => goal[`${field}En`])
      if (compareTexts(main, english, 'set').formulas > 0) {
        tally.goalTextsWithFormulas += 1
        if (compare('goalText', goalId, pairs.join('+'), main, english, 'set')) tally.goalTextsDiffering += 1
      }
    }

    // Exam: task and solution one by one, and each rubric step with an English text.
    const exam = goal.examData
    if (object(exam)) {
      let bilingualExam = false
      let differing = false
      for (const [field, kind] of [['taskContent', 'task'], ['solutionContent', 'solution']] as const) {
        const english = text(exam[`${field}En`])
        if (english === undefined) continue
        bilingualExam = true
        differing = compare(kind, goalId, field, [exam[field]], [english], 'multiset') || differing
      }
      const steps = object(exam.scoring) && Array.isArray(exam.scoring.steps) ? exam.scoring.steps : []
      for (const step of steps) {
        if (!object(step) || text(step.descriptionEn) === undefined) continue
        tally.rubricSteps += 1
        if (compare('rubricStep', goalId, `step ${String(step.id ?? '?')}`, [step.description],
          [step.descriptionEn], 'multiset')) tally.rubricStepsDiffering += 1
      }
      if (bilingualExam) {
        tally.exams += 1
        if (differing) tally.examsDiffering += 1
      }
    }

    // Deck pair: one deck id, the same cards in the same order, the same origins, the same formulas.
    const extended = object(goal.extendedData) ? goal.extendedData : {}
    const mainSource = text(extended.vocabularySource)
    const englishSource = text(extended.vocabularySourceEn)
    if (mainSource !== undefined && englishSource !== undefined) {
      tally.deckPairs += 1
      if (checkDeckPair(goalId, mainSource, englishSource, resolveDeck, tally, findings)) tally.deckPairsDiffering += 1
    }
  }
  return result
}

function checkDeckPair(goalId: string, mainSource: string, englishSource: string, resolveDeck: DeckResolver,
  tally: TwoLanguageCounts, findings: TwoLanguageFinding[]): boolean {
  const deckFinding = (message: string) => {
    findings.push({ kind: 'deck', goalId, element: englishSource, message, onlyMain: [], onlyEnglish: [] })
    return true
  }
  const main = resolveDeck(mainSource)
  const english = resolveDeck(englishSource)
  if (!main || !english) return deckFinding(`deck ${!main ? mainSource : englishSource} cannot be read`)
  const mainCards = Array.isArray(main.cards) ? main.cards.filter(object) : []
  const englishCards = Array.isArray(english.cards) ? english.cards.filter(object) : []
  let differing = false
  if (main.deckId !== english.deckId) {
    differing = deckFinding(`deck ids differ: ${String(main.deckId)} and ${String(english.deckId)}`)
  }
  const mainIds = mainCards.map((card) => String(card.id))
  const englishIds = englishCards.map((card) => String(card.id))
  if (JSON.stringify(mainIds) !== JSON.stringify(englishIds)) {
    differing = deckFinding('card ids or their order differ between the decks')
  }
  const englishById = new Map(englishCards.map((card) => [String(card.id), card]))
  for (const card of mainCards) {
    const partner = englishById.get(String(card.id))
    if (!partner) continue
    tally.cards += 1
    let cardDiffering = false
    if (!sameIds(card.originGoalIds, partner.originGoalIds)) {
      findings.push({ kind: 'card', goalId, element: `card ${String(card.id)}`,
        message: 'originGoalIds differ between the decks', onlyMain: [], onlyEnglish: [] })
      cardDiffering = true
    }
    for (const side of ['front', 'back'] as const) {
      const { onlyMain, onlyEnglish } = compareTexts([card[side]], [partner[side]], 'multiset')
      if (onlyMain.length > 0 || onlyEnglish.length > 0) {
        findings.push({ kind: 'card', goalId, element: `card ${String(card.id)} ${side}`,
          message: 'formulas differ between the languages', onlyMain, onlyEnglish })
        cardDiffering = true
      }
    }
    if (cardDiffering) {
      tally.cardsDiffering += 1
      differing = true
    }
  }
  return differing
}

/** The sum of several landscapes' counts. */
export function addCounts(results: readonly TwoLanguageLandscapeResult[]): TwoLanguageCounts {
  const total = emptyCounts()
  for (const { counts: item } of results) {
    for (const key of Object.keys(total) as (keyof TwoLanguageCounts)[]) total[key] += item[key]
  }
  return total
}

/** Gated landscapes with findings: these fail the check. */
export const gateFailures = (results: readonly TwoLanguageLandscapeResult[]) =>
  results.filter((result) => result.gate && result.findings.length > 0)
