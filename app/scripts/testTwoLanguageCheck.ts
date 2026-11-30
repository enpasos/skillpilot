// SPDX-License-Identifier: Apache-2.0
/** Tests of the two-language check, with negative cases and the gate's exit code. */
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import { runTwoLanguageCheck } from './checkTwoLanguages'
import {
  checkTwoLanguages,
  formulaKey,
  gateFailures,
  type MemoryDeck,
  type TwoLanguageLandscapeResult,
} from './lib/twoLanguageCheck'

function ensure(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}
const equal = (actual: unknown, expected: unknown, message: string) =>
  ensure(JSON.stringify(actual) === JSON.stringify(expected),
    `${message}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)

type Goal = Record<string, unknown>
const landscape = (goals: Goal[], gate = false) => ({
  landscapeId: 'L', title: 'Test', ...(gate ? { bilingualCheck: 'gate' } : {}), goals,
})
const noDecks = () => null
const run = (goals: Goal[], gate = false, decks: Record<string, MemoryDeck> = {}): TwoLanguageLandscapeResult =>
  checkTwoLanguages(landscape(goals, gate), (source) => decks[source] ?? null)

const exam = (task: string, taskEn: string, solution = '$x=1$', solutionEn = '$x=1$', steps: Goal[] = []) => ({
  id: 'exam', title: 'Prüfung', examData: {
    taskContent: task, taskContentEn: taskEn, solutionContent: solution, solutionContentEn: solutionEn,
    scoring: { maxPoints: 2, passingPoints: 1, steps },
  },
})

// What may differ between the languages compares equal (glossary rule 5).
equal(formulaKey('7{,}2'), formulaKey('7.2'), 'decimal comma with braces')
equal(formulaKey('0,5'), formulaKey('0.5'), 'decimal comma without braces')
equal(formulaKey('(0{,}5;\\ 1{,}5)'), formulaKey('(0.5, 1.5)'), 'semicolon in a tuple with decimals')
equal(formulaKey('25\\,\\text{m}^2/\\text{Tag}'), formulaKey('25\\,\\text{m}^2/\\text{day}'), 'words inside \\text')
equal(formulaKey('\\int f(x)\\,dx'), formulaKey('\\int f(x) dx'), 'spacing')
equal(formulaKey('x = 1.'), formulaKey('x=1'), 'sentence punctuation at the end')
ensure(formulaKey('x^2') !== formulaKey('x^3'), 'a different exponent stays different')
ensure(formulaKey('A = LU') !== formulaKey('A = LR'), 'a different factor name stays different')
ensure(formulaKey('E_\\mathrm{ges}') !== formulaKey('E_\\mathrm{tot}'), 'an index word outside \\text stays different')

// Equal formulas: nothing to report, in every element kind.
{
  const result = run([
    { id: 'g', title: 'Titel $x$', titleEn: 'Title $x$', description: 'Die lernende Person kann $x^2$ und $x^2$ bilden.',
      descriptionEn: 'The learner can form $x^2$.' },
    exam('Berechne $7{,}2 \\cdot 2$.', 'Compute $7.2\\cdot 2$.', '$14{,}4$', '$14.4$',
      [{ id: 'a', points: 2, description: 'Ergebnis $14{,}4$', descriptionEn: 'Result $14.4$' }]),
  ])
  equal(result.findings, [], 'equal formulas in both languages')
  equal([result.counts.goalTexts, result.counts.goalTextsWithFormulas, result.counts.exams, result.counts.rubricSteps],
    [1, 1, 1, 1], 'bilingual elements are counted')
}

// A goal text compares sets: a repeated formula is no difference, a changed one is.
{
  const result = run([{ id: 'g', title: 'T', titleEn: 'T', description: 'Die lernende Person kann $A = LU$ nutzen.',
    descriptionEn: 'The learner can use $A = LR$.' }])
  equal(result.findings.map(({ kind, onlyMain, onlyEnglish }) => [kind, onlyMain, onlyEnglish]),
    [['goalText', ['A = LU'], ['A = LR']]], 'a changed formula in a goal text')
  equal(result.counts.goalTextsDiffering, 1, 'the differing goal text is counted')
}

// Only the fields with an English edition are compared.
equal(run([{ id: 'g', title: 'Titel $x$', titleEn: 'Title $x$', description: 'Nur deutsch $y$.' }]).findings, [],
  'a description without English edition is not compared')

// A task compares one by one: a missing repetition is a difference.
{
  const result = run([exam('Setze $x$ und $x$ ein.', 'Insert $x$.')])
  equal(result.findings.map(({ kind, element, onlyMain }) => [kind, element, onlyMain]),
    [['task', 'taskContent', ['x']]], 'a task loses a formula')
  equal(result.counts.examsDiffering, 1, 'the differing exam is counted')
}

// Solution and rubric steps.
{
  const result = run([exam('$x$', '$x$', '$x=2$', '$x=3$',
    [{ id: 'a', points: 2, description: '$x=2$', descriptionEn: '$x = 3$' }, { id: 'b', points: 1, description: '$y$' }])])
  equal(result.findings.map(({ kind, element }) => [kind, element]),
    [['solution', 'solutionContent'], ['rubricStep', 'step a']], 'a solution and a rubric step differ')
  equal([result.counts.rubricSteps, result.counts.rubricStepsDiffering], [1, 1], 'only a step with English text counts')
}

// Deck pairs: deck id, card ids and order, origins and card formulas.
{
  const card = (id: string, back: string, origins = ['g']) => ({ id, front: `Karte ${id}`, back, originGoalIds: origins })
  const memoryGoal = { id: 'm', title: 'Karten', extendedData: { vocabularySource: '/data/d.de.json', vocabularySourceEn: '/data/d.en.json' } }
  const german = { deckId: 'd', cards: [card('1', '$v = s/t$'), card('2', '$a$', ['g', 'h'])] }

  equal(run([memoryGoal], false, { '/data/d.de.json': german, '/data/d.en.json': {
    deckId: 'd', cards: [card('1', '$v=s/t$'), card('2', '$a$', ['h', 'g'])] } }).findings, [], 'an equal deck pair')

  const order = run([memoryGoal], false, { '/data/d.de.json': german, '/data/d.en.json': {
    deckId: 'other', cards: [card('2', '$a$', ['g', 'h']), card('1', '$v = s/t$')] } })
  equal(order.findings.map(({ kind, message }) => [kind, message]), [
    ['deck', 'deck ids differ: d and other'],
    ['deck', 'card ids or their order differ between the decks'],
  ], 'deck id and card order')
  equal(order.counts.deckPairsDiffering, 1, 'the differing deck pair is counted')

  const cards = run([memoryGoal], false, { '/data/d.de.json': german, '/data/d.en.json': {
    deckId: 'd', cards: [card('1', '$v = d/t$'), card('2', '$a$', ['g'])] } })
  equal(cards.findings.map(({ element, message }) => [element, message]), [
    ['card 1 back', 'formulas differ between the languages'],
    ['card 2', 'originGoalIds differ between the decks'],
  ], 'card formulas and origins')
  equal([cards.counts.cards, cards.counts.cardsDiffering], [2, 2], 'differing cards are counted')

  equal(run([memoryGoal], false, { '/data/d.de.json': german }).findings.map(({ message }) => message),
    ['deck /data/d.en.json cannot be read'], 'an unreadable deck')
}

// Only a declaring landscape gates; a reported landscape never fails.
{
  const differing = [exam('$x^2$', '$x^3$')]
  equal(gateFailures([run(differing)]).length, 0, 'an undeclared landscape is reported only')
  equal(gateFailures([run(differing, true)]).length, 1, 'a declaring landscape fails')
  equal(gateFailures([run([exam('$x^2$', '$x^2$')], true)]).length, 0, 'a declaring landscape in agreement passes')
  equal(checkTwoLanguages(landscape([]), noDecks).gate, false, 'no declaration, no gate')
}

// The command: exit code 1 only for a declaring landscape with a difference.
{
  const root = mkdtempSync(join(tmpdir(), 'two-language-check-'))
  try {
    const directory = join(root, 'curricula/TEST/json')
    mkdirSync(directory, { recursive: true })
    const write = (name: string, value: unknown) => writeFileSync(join(directory, name), JSON.stringify(value))
    const command = () => spawnSync(process.execPath, [...process.execArgv,
      fileURLToPath(new URL('./checkTwoLanguages.ts', import.meta.url)), '--root', root], { encoding: 'utf8' })

    write('reported.json', { ...landscape([exam('$x^2$', '$x^3$')]), landscapeId: 'R' })
    write('gated.json', { ...landscape([exam('$x^2$', '$x^2$')], true), landscapeId: 'G' })
    const passing = command()
    equal(passing.status, 0, `a reported difference does not fail the command: ${passing.stderr}`)
    ensure(passing.stdout.includes('Gate: 1 declaring landscape(s), no difference.'), passing.stdout)
    equal(runTwoLanguageCheck(root).map(({ landscapeId, gate }) => [landscapeId, gate]), [['G', true], ['R', false]],
      'both landscapes are read')

    write('gated.json', { ...landscape([exam('$x^2$', '$x^3$')], true), landscapeId: 'G' })
    const failing = command()
    equal(failing.status, 1, 'a declaring landscape with a difference fails the command')
    ensure(failing.stdout.includes('[GATE] curricula/TEST/json/gated.json') && failing.stdout.includes('only English: $x^3$'),
      failing.stdout)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

// The runtime schema: the closed link schema carries the English link fields and nothing else new,
// a rubric step its English text, and a landscape the gate declaration.
{
  const schema = JSON.parse(readFileSync(resolve(fileURLToPath(new URL('../..', import.meta.url)),
    'docs/landscape-runtime.schema.json'), 'utf8')) as { $defs: Record<string, unknown>; properties: Record<string, unknown> }
  const compile = (fragment: Record<string, unknown>) => new Ajv2020({ allErrors: true, strict: false })
    .compile({ $schema: 'https://json-schema.org/draft/2020-12/schema', ...fragment, $defs: schema.$defs })
  const link = compile({ $ref: '#/$defs/resourceLink' })
  const englishLink = { type: 'goal-visualization', title: 'Abbildung', url: '/assets/a.png', resourceType: 'image',
    altText: 'Bild', titleEn: 'Figure', descriptionEn: 'A figure', altTextEn: 'Image', urlEn: '/assets/a.en.png' }
  ensure(link(englishLink), 'the runtime schema accepts the English link fields')
  ensure(!link({ ...englishLink, titleDe: 'Abbildung' }), 'the link schema stays closed')
  ensure(!link({ ...englishLink, urlEn: 2 }), 'an English link field is text')
  const goal = compile({ $ref: '#/$defs/goal' })
  const examGoal = { id: 'e', title: 'Prüfung', description: 'Die lernende Person kann prüfen.', weight: 1, contains: [], requires: [], dimensionTags: { phase: 'E' },
    examData: { taskContent: '$x$', solutionContent: '$x$', scoring: { maxPoints: 1, passingPoints: 1,
      steps: [{ id: 'a', points: 1, description: 'Ansatz', descriptionEn: 'Approach' }] } } }
  ensure(goal(examGoal), 'the runtime schema accepts an English rubric step')
  const textStep = structuredClone(examGoal)
  textStep.examData.scoring.steps[0].descriptionEn = 2 as unknown as string
  ensure(!goal(textStep), 'an English rubric step is text')
  const gate = compile(schema.properties.bilingualCheck as Record<string, unknown>)
  ensure(gate('gate') && !gate('report') && !gate(true), 'bilingualCheck declares only the gate')
}

console.log('two-language check: ok')
