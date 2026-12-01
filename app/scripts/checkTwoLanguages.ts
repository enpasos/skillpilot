// SPDX-License-Identifier: Apache-2.0
/**
 * `npm run check:two-languages`: the two-language check (`lib/twoLanguageCheck.ts`) over every
 * landscape of the repository. A landscape that declares `bilingualCheck: "gate"` fails the check
 * with any difference; every other landscape is reported only, so the Gymnasium, which carries
 * English beside German without a declaration, shows its measured differences without blocking.
 *
 *   tsx scripts/checkTwoLanguages.ts [--root <repository>] [--details]
 *
 * `--details` lists every difference of the reported landscapes; differences of a gated landscape
 * are always listed.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  addCounts,
  checkTwoLanguages,
  gateFailures,
  type MemoryDeck,
  type TwoLanguageCounts,
  type TwoLanguageLandscapeResult,
} from './lib/twoLanguageCheck'

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const CANONICAL_GYMNASIUM = 'curricula/DE/Gymnasium/canonical/'
/** Directories that hold no runtime landscape: sources, evidence, views, images and decks. */
const SKIPPED = new Set([
  'curricula/DE/Gymnasium/quality',
  'curricula/DE/Gymnasium/input',
  'curricula/DE/Gymnasium/mapping',
  'curricula/DE/Gymnasium/composition-views',
  'curricula/DE/Gymnasium/visualizations',
  'curricula/DE/Gymnasium/memory-decks',
  'curricula/DE/Gymnasium/assessments',
  'curricula/DE/Gymnasium/provenance',
])

type JsonObject = Record<string, unknown>
const object = (value: unknown): value is JsonObject =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

function landscapeFiles(root: string): string[] {
  const files: string[] = []
  const walk = (directory: string) => {
    const path = relative(root, directory).split(sep).join('/')
    if (SKIPPED.has(path) || !existsSync(directory)) return
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const child = join(directory, entry.name)
      if (entry.isDirectory()) walk(child)
      else if (entry.isFile() && entry.name.endsWith('.json') && !/deck/iu.test(entry.name)) files.push(child)
    }
  }
  walk(join(root, 'curricula'))
  return files.sort()
}

/** A deck as the backend finds it: `/data/<file>` by file name, any other source by its path. */
function deckResolver(root: string, landscapePath: string) {
  const cache = new Map<string, MemoryDeck | null>()
  return (source: string): MemoryDeck | null => {
    if (cache.has(source)) return cache.get(source)!
    const name = source.replace(/^\/?data\//u, '')
    const candidates = source.startsWith('/data/') || !source.includes('/')
      ? [join(root, 'curricula/DE/Gymnasium/memory-decks', name), join(dirname(landscapePath), name),
        join(root, 'app/public/data', name)]
      : [join(root, source.replace(/^\//u, ''))]
    let deck: MemoryDeck | null = null
    for (const candidate of candidates) {
      if (!existsSync(candidate)) continue
      const parsed: unknown = JSON.parse(readFileSync(candidate, 'utf8'))
      deck = object(parsed) ? parsed as MemoryDeck : null
      break
    }
    cache.set(source, deck)
    return deck
  }
}

export function runTwoLanguageCheck(root = repositoryRoot): TwoLanguageLandscapeResult[] {
  const results: TwoLanguageLandscapeResult[] = []
  for (const file of landscapeFiles(root)) {
    let document: unknown
    try {
      document = JSON.parse(readFileSync(file, 'utf8'))
    } catch {
      continue
    }
    if (!object(document) || typeof document.landscapeId !== 'string' || !Array.isArray(document.goals)) continue
    results.push(checkTwoLanguages(document, deckResolver(root, file), relative(root, file).split(sep).join('/')))
  }
  return results
}

const bilingual = (counts: TwoLanguageCounts) =>
  counts.goalTexts + counts.unitTexts + counts.linkTexts + counts.exams + counts.rubricSteps + counts.deckPairs > 0

const summary = (counts: TwoLanguageCounts) =>
  `goal texts ${counts.goalTextsDiffering} of ${counts.goalTextsWithFormulas} with formulas`
  + ` (${counts.goalTexts} bilingual), unit texts ${counts.unitTextsDiffering} of ${counts.unitTexts},`
  + ` link texts ${counts.linkTextsDiffering} of ${counts.linkTexts}, exams ${counts.examsDiffering} of ${counts.exams},`
  + ` rubric steps ${counts.rubricStepsDiffering} of ${counts.rubricSteps},`
  + ` deck pairs ${counts.deckPairsDiffering} of ${counts.deckPairs} (cards ${counts.cardsDiffering} of ${counts.cards})`

export function formatTwoLanguageReport(results: readonly TwoLanguageLandscapeResult[], details: boolean): string[] {
  const lines = ['Two-language check: formulas and deck pairs of elements authored in both languages.']
  // Every gated landscape, and each reported landscape with a difference.
  const relevant = results.filter((result) => result.gate || result.findings.length > 0)
  for (const result of relevant) {
    const mode = result.gate ? 'GATE' : 'report'
    lines.push(`[${mode}] ${result.path}: ${summary(result.counts)}`)
    if (!result.gate && !details) continue
    for (const finding of result.findings) {
      const formulas = finding.onlyMain.length + finding.onlyEnglish.length > 0
        ? ` (only German: ${finding.onlyMain.map((value) => `$${value}$`).join(' ') || '-'};`
          + ` only English: ${finding.onlyEnglish.map((value) => `$${value}$`).join(' ') || '-'})`
        : ''
      lines.push(`    ${finding.kind} ${finding.goalId} ${finding.element}: ${finding.message}${formulas}`)
    }
  }
  const reported = results.filter((result) => !result.gate && bilingual(result.counts))
  lines.push(`All reported landscapes (${reported.length} with elements in both languages): ${summary(addCounts(reported))}`)
  const gymnasium = results.filter((result) => result.path.startsWith(CANONICAL_GYMNASIUM))
  if (gymnasium.length > 0) {
    lines.push(`Gymnasium (report): ${summary(addCounts(gymnasium))}`)
    const mathPhysics = gymnasium.filter((result) => /_(?:MATHEMATIK|PHYSIK)\./u.test(result.path))
    lines.push(`  of these Mathematics and Physics: ${summary(addCounts(mathPhysics))}`)
  }
  const failures = gateFailures(results)
  const gated = results.filter((result) => result.gate).length
  lines.push(failures.length === 0
    ? `Gate: ${gated} declaring landscape(s), no difference.`
    : `Gate: ${failures.length} of ${gated} declaring landscape(s) differ between their languages.`)
  return lines
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const rootIndex = args.indexOf('--root')
  const root = rootIndex >= 0 ? resolve(args[rootIndex + 1] ?? '') : repositoryRoot
  const results = runTwoLanguageCheck(root)
  for (const line of formatTwoLanguageReport(results, args.includes('--details'))) console.log(line)
  if (gateFailures(results).length > 0) process.exit(1)
}
