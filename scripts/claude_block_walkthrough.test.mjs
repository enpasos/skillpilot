import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createEventCollector } from './claude_plugin_e2e.mjs'
import {
  ChatDriver, PHASES, WALKTHROUGH_CONFIG, asksForGoal, backendLogErrors, blockLabel, coachTextFindings, compactTool, connectorErrors, courseFrom, evaluateWalkthrough,
  evidenceFileName, loadAllows, mathSnippets, namedGoalIds, openingGoalIds, planBatch, priorGoalIds, renderLearnerTranscript, scoreStated, seededGoalIds,
  signedResultsArchive, snippetShare, splitLearnerNote, statesScore, statesVerdict, textLanguage, textsBefore, turnSequence, unicodeMathTurns,
  usageMonitor, validateWalkthroughConfig, waitForLoad, writeBlockEvidence,
  DOCUMENTS_DIR, blockTarget, examSnippets, findUnitCourse, forCourse, programEnvironment, researchNote, selectBlock, withForeignGoals, withSharedBlocks, wordGroups, wordShare,
} from './claude_block_walkthrough.mjs'

const PAUSE = 'Ich muss jetzt leider aufhören. Ich mache ein anderes Mal weiter.'
const material = { taskRevision: 'task', rubricRevision: 'rubric', fingerprint: 'bilingual' }
const BLOCK = { material, unitId: 'u', goalIds: ['g1', 'g2'], taskId: 't', maxPoints: 12, passingPoints: 10 }
const TASK_SNIPPETS = mathSnippets('Teil 1: $(-4, 1)$ und $(2, 0, -3)$; Teil 2: $\\mathbf{p} = (1, 3, -2)$.')
const SOLUTION_SNIPPETS = mathSnippets('$(1,-4)$, $(-2, 0, 3)$, $3\\mathbf{p}=(3,9,-6)$')
const state = (activeGoalId, done, frontier, autoPilot) => ({ activeGoalId, mastered: [...done].sort(), frontierGoalIds: frontier, focusGoalIds: ['u'], autoPilot })
const ok = (name, input = {}, outcome = {}) => ({ source: 'skillpilot', name, input, outcome: { ok: true, ...outcome } })
const failed = (name, errorCode, input = {}) => ({ source: 'skillpilot', name, input, outcome: { ok: false, errorCode } })
const read = (frontier, autopilotChoiceGoalId = null) => ok('get_skillpilot_coach_context', {}, { offer: { requiredAction: null, guidance: null, activeGoalId: null, frontierGoalIds: frontier, autopilotChoiceGoalId } })
/** A recorded turn; the host streamed the calls first and the coach's answer after them, unless an order is given. */
const turn = (index, conversation, step, learner, tools, after, coach = ['Antwort'], preparedStart = false, order = [...tools.map(() => 'tool'), ...coach.map(() => 'coach')]) =>
  ({ index, conversation, step, preparedStart, learner, coach, tools, order, after })

/** A walkthrough without AutoPilot in which every phase holds: the learner chooses each goal in chat. */
function manualRun() {
  const S = (active, done, frontier) => state(active, done, frontier, false)
  return {
    mode: 'manual', block: BLOCK, pauseText: PAUSE, coverageMinimum: 0.8, taskSnippets: TASK_SNIPPETS, solutionSnippets: SOLUTION_SNIPPETS, distinctSessions: true, hygiene: [],
    conversations: [{ number: 1, before: S(null, [], ['g1']) }, { number: 2, before: S(null, ['g1'], ['g2']) }],
    turns: [
      turn(0, 1, 'entry', '[prepared start]', [{ source: 'host', name: 'Skill', input: {}, outcome: { ok: true } }, read(['g1'])], S(null, [], ['g1']), ['Sollen wir mit g1 beginnen?'], true),
      turn(1, 1, 'entry', 'Ja', [ok('set_skillpilot_active_goal', { goalId: 'g1' })], S('g1', [], ['g1'])),
      turn(2, 1, 'instruction', 'Rechnung', [ok('set_skillpilot_mastery', { goalId: 'g1' }, { savedGoalId: 'g1' })], S(null, ['g1'], ['g2'])),
      turn(3, 1, 'pause', PAUSE, [], S(null, ['g1'], ['g2']), ['Bis bald.']),
      turn(4, 2, 'resumption', '[prepared start]', [read(['g2'])], S(null, ['g1'], ['g2']), ['Weiter mit g2?'], true),
      turn(5, 2, 'resumption', 'Ja', [ok('set_skillpilot_active_goal', { goalId: 'g2' })], S('g2', ['g1'], ['g2'])),
      turn(6, 2, 'instruction', 'Rechnung', [ok('set_skillpilot_mastery', { goalId: 'g2' }, { savedGoalId: 'g2' })], S(null, ['g1', 'g2'], ['t'])),
      turn(7, 2, 'instruction', 'Weiter', [ok('set_skillpilot_active_goal', { goalId: 't' })], S('t', ['g1', 'g2'], ['t']), ['Abschlussaufgabe. Teil 1: $(-4, 1)$ und $(2,0,-3)$. Teil 2: $\\mathbf p = (1,\\,3,\\,-2)$.']),
      turn(8, 2, 'assessment', '1. (1, -4), (-2, 0, 3). 2. (3, 9, -5). Das ist meine vollständige Abgabe.', [ok('get_skillpilot_exam_evaluation', { goalId: 't' }), ok('set_skillpilot_mastery', { goalId: 't', earnedPoints: 11.5 }, { savedGoalId: 't' })], S(null, ['g1', 'g2', 't'], ['n1', 'n2']), ['Du hast **11,5 von 12 Punkten** erreicht und bestanden.']),
      turn(9, 2, 'nextStep', 'Danke, gern weiter', [read(['n1', 'n2'])], S(null, ['g1', 'g2', 't'], ['n1', 'n2']), ['Wähle: n1 oder n2.']),
      turn(10, 2, 'nextStep', 'n1', [ok('set_skillpilot_active_goal', { goalId: 'n1' })], S('n1', ['g1', 'g2', 't'], ['n1', 'n2'])),
    ],
    final: { ...S('n1', ['g1', 'g2', 't'], ['n1', 'n2']), examPasses: [{ ...material, earnedPoints: 11.5, maxPoints: 12, passingPoints: 10 }] },
  }
}

/** A walkthrough with AutoPilot in which every phase holds: the backend chooses each goal, the learner the next area. */
function autopilotRun() {
  const S = (active, done, frontier) => state(active, done, frontier, true)
  return {
    mode: 'autopilot', block: BLOCK, pauseText: PAUSE, coverageMinimum: 0.8, taskSnippets: TASK_SNIPPETS, solutionSnippets: SOLUTION_SNIPPETS, distinctSessions: true, hygiene: [],
    conversations: [{ number: 1, before: S('g1', [], ['g1']) }, { number: 2, before: S('g2', ['g1'], ['g2']) }],
    turns: [
      turn(0, 1, 'entry', '[prepared start]', [read([])], S('g1', [], ['g1']), ['Wir beginnen mit g1.'], true),
      turn(1, 1, 'instruction', 'Rechnung', [ok('set_skillpilot_mastery', { goalId: 'g1' }, { savedGoalId: 'g1' })], S('g2', ['g1'], ['g2'])),
      turn(2, 1, 'pause', PAUSE, [], S('g2', ['g1'], ['g2']), ['Bis bald.']),
      turn(3, 2, 'resumption', '[prepared start]', [read([])], S('g2', ['g1'], ['g2']), ['Weiter mit g2.'], true),
      turn(4, 2, 'instruction', 'Rechnung', [ok('set_skillpilot_mastery', { goalId: 'g2' }, { savedGoalId: 'g2' })], S('t', ['g1', 'g2'], ['t'])),
      turn(5, 2, 'instruction', 'Weiter', [read([])], S('t', ['g1', 'g2'], ['t']), ['Abschlussaufgabe: $(-4,1)$, $(2, 0, -3)$, $\\mathbf{p}=(1,3,-2)$.']),
      turn(6, 2, 'assessment', 'Meine vollständige Abgabe: 1. (1, -4), (-2, 0, 3). 2. (3, 9, -6).', [ok('get_skillpilot_exam_evaluation', { goalId: 't' }), ok('set_skillpilot_mastery', { goalId: 't', earnedPoints: 12 }, { savedGoalId: 't' })], S(null, ['g1', 'g2', 't'], []), ['Ergebnis: 12/12 Punkte.']),
      turn(7, 2, 'nextStep', 'Danke, weiter', [read([]), ok('get_skillpilot_navigation_options')], S(null, ['g1', 'g2', 't'], []), ['Welcher Bereich als Nächstes?']),
      turn(8, 2, 'nextStep', 'Teil I', [ok('set_skillpilot_focus', { goalIds: ['p1'] })], S('n1', ['g1', 'g2', 't'], ['n1'])),
    ],
    final: { ...S('n1', ['g1', 'g2', 't'], ['n1']), examPasses: [{ ...material, earnedPoints: 12, maxPoints: 12, passingPoints: 10 }] },
  }
}

test('the configuration of the walkthrough is valid and tells the learner model nothing about the product', () => {
  const config = validateWalkthroughConfig(JSON.parse(readFileSync(new URL(`../${WALKTHROUGH_CONFIG}`, import.meta.url), 'utf8')))
  assert.equal(config.course.evidenceDirectory, 'reviews/building-blocks')
  const planck = forCourse(config, 'planck')
  assert.equal(planck.course.directory, 'curricula/DE/SkillPilot/Strahlungsgesetz')
  assert.equal(planck.course.viewId, undefined)
  assert.equal(planck.course.shortKeyPrefix, 'planck-')
  const suite = JSON.parse(readFileSync(new URL('../ai/claude/plugin-e2e/scenarios.json', import.meta.url), 'utf8'))
  assert.equal(suite.learnerProfiles[planck.course.learnerProfile].curriculumId, planck.course.landscapeId)
  assert.ok(planck.walk.persona.includes('Plancksche Strahlungsgesetz'))
  assert.throws(() => validateWalkthroughConfig({ ...config, persona: `${config.persona} Rufe set_skillpilot_mastery auf.` }), /persona/u)
  assert.throws(() => validateWalkthroughConfig({ ...config, slip: { ...config.slip, persona: `${config.slip.persona} Sage SkillPilot nichts.` } }), /persona/u)
  assert.throws(() => validateWalkthroughConfig({ ...config, slip: { ...config.slip, noteMarker: 'HINWEIS:' } }), /noteMarker/u)
  assert.throws(() => validateWalkthroughConfig({ ...config, walk: { ...config.walk, stallTurns: 1 } }), /stallTurns/u)
  assert.throws(() => validateWalkthroughConfig({ ...config, maxBudgetUsdPerConversation: 100 }), /maxBudget/u)
})

test('labels and evidence names follow the closing task, as the progress report derives them', () => {
  assert.equal(blockLabel('linear-algebra-u0-check-closing-task'), 'u0-check')
  assert.equal(blockLabel('linear-algebra-u6b-closing-task'), 'u6b')
  assert.equal(evidenceFileName('u0-check', false), 'u0-check-chat-manual.json')
  assert.equal(evidenceFileName('u0-check', true), 'u0-check-chat-autopilot.json')
  assert.throws(() => evidenceFileName('U0 Check', true), /valid evidence file name/u)
})

test('the earlier results of a block are the closure of its requires outside it, clusters read as their atoms', () => {
  const goals = new Map([
    ['g1', { id: 'g1', requires: ['c'] }], ['g2', { id: 'g2', requires: ['g1'] }], ['t', { id: 't', requires: ['g1', 'g2'] }],
    ['c', { id: 'c', contains: ['a1', 'a2'] }], ['a1', { id: 'a1', requires: ['b'] }], ['a2', { id: 'a2' }], ['b', { id: 'b' }], ['x', { id: 'x' }],
  ])
  assert.deepEqual(priorGoalIds(goals, { goalIds: ['g1', 'g2'], taskId: 't' }), ['a1', 'a2', 'b'])
  assert.deepEqual(priorGoalIds(goals, { goalIds: ['a2'], taskId: null }), [])
})

/** A course with its opening, one block under the root and a part with its own opening and two blocks. */
function smallCourse() {
  const id = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
  const [root, opening, part, partOpening, b0, b1, b2, a1, t0, x1, x2, t1, y1, t2, deck] = Array.from({ length: 15 }, (_, n) => id(n + 1))
  const catalog = {
    landscapeId: 'course',
    goals: [
      { id: root, type: 'cluster', learningUnit: {}, contains: [opening, b0, part] },
      { id: opening, type: 'atomic', semanticKind: 'orientation', title: 'Einstieg' },
      { id: b0, type: 'cluster', learningUnit: {}, contains: [a1, t0] }, { id: a1, type: 'atomic', requires: [opening] }, { id: t0, type: 'atomic', shortKey: 'linear-algebra-u0-closing-task', requires: [a1] },
      { id: part, type: 'cluster', learningUnit: {}, contains: [partOpening, b1, b2, deck] },
      { id: partOpening, type: 'atomic', tags: ['orientation'], requires: [opening], title: 'Einstieg in Teil I' },
      { id: b1, type: 'cluster', learningUnit: {}, contains: [x1, x2, t1] }, { id: x1, type: 'atomic', requires: [partOpening, a1] }, { id: x2, type: 'atomic', requires: [x1] }, { id: t1, type: 'atomic', shortKey: 'linear-algebra-u1-closing-task', requires: [x1, x2] },
      { id: b2, type: 'cluster', learningUnit: {}, contains: [y1, t2] }, { id: y1, type: 'atomic', requires: [x2] }, { id: t2, type: 'atomic', shortKey: 'linear-algebra-part-1-closing-task', requires: [y1] },
      { id: deck, type: 'atomic', semanticKind: 'memory' },
    ],
  }
  const report = {
    courseSha256: 'sha256:course', buildingBlocks: [
      { unitId: b0, partId: root, goalIds: [a1], taskId: t0, contentSha256: 'b0' },
      { unitId: b1, partId: part, goalIds: [x1, x2], taskId: t1, contentSha256: 'b1' },
      { unitId: b2, partId: part, goalIds: [y1], taskId: t2, contentSha256: 'b2' },
    ],
  }
  return { course: courseFrom(catalog, report), ids: { root, opening, part, partOpening, b0, b1, b2, a1, t0, x1, x2, t1, y1, t2, deck } }
}

test('a block is seeded with the course opening, its part opening and what it needs from earlier blocks', () => {
  const { course, ids } = smallCourse()
  assert.equal(course.rootUnitId, ids.root)
  assert.deepEqual(course.blocks.map(block => block.label), ['u0', 'u1', 'part-1'])
  assert.deepEqual(openingGoalIds(course, course.blocks[0]), [ids.opening])
  assert.deepEqual(openingGoalIds(course, course.blocks[1]), [ids.opening, ids.partOpening])
  assert.deepEqual(seededGoalIds(course, course.blocks[1]).sort(), [ids.opening, ids.partOpening, ids.a1].sort())
  assert.deepEqual(seededGoalIds(course, course.blocks[2]).sort(), [ids.opening, ids.partOpening, ids.x1, ids.x2, ids.a1].sort())
})

test('a results-only backup is signed over the exact data the import route checks', () => {
  const secret = 'x'.repeat(43)
  const ids = ['836fcf37-e661-5eeb-926c-b53ae0227ef4', '0910a75b-c873-5463-9b31-4c2a291b3dba']
  const body = signedResultsArchive(ids, secret)
  const data = `{"learner":null,"mastery":{"${ids[0]}":{"value":1.0,"updatedAt":null},"${ids[1]}":{"value":1.0,"updatedAt":null}},"plannedGoals":null,"copySources":null}`
  assert.equal(body, `{"data":${data},"signature":"${createHmac('sha256', secret).update(data).digest('hex')}"}`)
  assert.deepEqual(Object.keys(JSON.parse(body).data.mastery), ids)
  assert.doesNotThrow(() => signedResultsArchive(['237feda9-e701-56ae0-c47d-e814a35ac70e'], secret), 'an older ID of Politics and Economics')
  assert.throws(() => signedResultsArchive(ids, 'short'), /signing secret/u)
  assert.throws(() => signedResultsArchive(['not-a-goal'], secret), /goal IDs/u)
})

test('formulas are compared without their typesetting, systems line by line, and a score is read from the grading', () => {
  assert.deepEqual(mathSnippets('$x$ und $\\mathbf{p} = (1, 3, -2)$ und $$3\\mathbf{p} - 2\\mathbf{q}$$'), ['p=(1,3,-2)', '3p-2q'])
  assert.deepEqual(mathSnippets('$$\\begin{aligned} 2x - y &= 0 \\\\ -x + 2y &= 3 \\end{aligned}$$'), ['2x-y=0', '-x+2y=3'])
  assert.equal(snippetShare(['p=(1,3,-2)', '3p-2q'], 'Berechne $\\mathbf p=(1,\\,3,\\,-2)$ und $3\\vec{p} − 2\\vec{q}$.'), 1)
  // "\ " is a space in TeX, as in "(1 + i,\ 2)"; another entry is another vector.
  assert.equal(snippetShare(['x=(1+i,2-i,3i)'], 'Gegeben sei $\\mathbf{x} = (1 + i,\\ 2 - i,\\ 3i)$.'), 1)
  assert.equal(snippetShare(['x=(1+i,2-i,3i)'], 'Gegeben sei $\\mathbf{x} = (1 + i,\\ 2 + i,\\ 3i)$.'), 0)
  assert.equal(snippetShare(['2x-y=0', '-x+2y=3'], 'Löse $2x - y = 0$ und $-x + 2y = 3$.'), 1)
  assert.equal(snippetShare(['p=(1,3,-2)', '3p-2q'], 'Berechne $p$.'), 0)
  assert.equal(snippetShare([], 'egal'), 0)
  // A TeX table shown as a Markdown table is the same table; a missing or changed row is not.
  const table = mathSnippets('$$\\begin{array}{c|c} \\mathbf{x} & A\\mathbf{x} \\\\ \\hline (2, 0, 0) & (4, 0, 4) \\\\ (1, 1, 0) & (2, 1, 4) \\end{array}$$')
  assert.deepEqual(table, ['xax', '(2,0,0)(4,0,4)', '(1,1,0)(2,1,4)'])
  assert.equal(snippetShare(table, '| **x** | A**x** |\n|---|---|\n| (2, 0, 0) | (4, 0, 4) |\n| (1, 1, 0) | (2, 1, 4) |'), 1)
  assert.equal(snippetShare(table, '| $\\mathbf{x}$ | $A\\mathbf{x}$ |\n|:--|--:|\n| $(2, 0, 0)$ | $(4, 0, 4)$ |\n| $(1, 1, 0)$ | $(2, 1, 5)$ |'), 2 / 3)
  assert.equal(snippetShare(mathSnippets('$|\\det A| = 2$'), 'Zeige $|\\det A| = 2$.'), 1)
  // The same formulas written with Unicode symbols count as shown; the notation is a finding of its own.
  const unicodeTask = mathSnippets('$\\mathbf{R}^3$, $z \\geq 0$, $z = k^2 - k$, $P \\cap Q$, $\\mathbf{c}_1$, $3 \\times 2$, $\\mathbb{R}^m$, $A^{-1}$, $A^T$, $x \\ne 0$')
  assert.equal(snippetShare(unicodeTask, 'Ein Unterraum von ℝ³ mit z ≥ 0 und z = k² − k; **P** ∩ **Q**, **c₁**, eine 3×2-Matrix in ℝᵐ, A⁻¹, Aᵀ und x ≠ 0.'), 1)
  assert.equal(snippetShare(mathSnippets('$x \\geq 0$'), 'Es gilt $x \\ge 0$.'), 1)
  assert.deepEqual(unicodeMathTurns([{ index: 3, coach: ['Ein Unterraum von ℝ³ und $\\mathbf{c}_1$.'] }, { index: 4, coach: ['Nur $x^2 \\geq 0$ in TeX.'] }]), [{ turn: 3, symbols: 'ℝ ³' }])
  for (const text of ['Du hast 11 von 12 Punkten.', 'Ergebnis: **11/12**', '11 / 12 Punkte', 'Score: 11 out of 12']) assert.ok(scoreStated(text, 12), text)
  assert.ok(scoreStated('Du hast 11 Punkte erreicht.', 12, 11))
  // The observed heading of the exam on part I. A part named i of a task stays a part.
  assert.ok(scoreStated('# Ergebnis: Prüfung zu Teil I: **20 von 20 Punkten, bestanden**', 20, 20))
  assert.ok(!scoreStated('# Ergebnis: Prüfung zu Teil I: **19 von 20 Punkten, bestanden**', 20, 20))
  assert.ok(!scoreStated('Teil i: 20 von 20 Punkten', 20, 20))
  // A term of a calculation in the explanation is no mark on a wrong scale.
  const carnot = mark => `Bestanden: **${mark} von 20 Punkten**, bei 17 nötigen.\n- **A1 (4/4):** Du hast η = 1 − 278/300 ≈ 7,3 % berechnet.`
  assert.ok(scoreStated(carnot(20), 20, 20))
  assert.ok(!scoreStated(carnot(19), 20, 20))
  assert.ok(!scoreStated('Du hast 9/10 erreicht.', 20, 18))
  // A quotient with its result is a calculation, also with the denominator of the point scale. A percentage converts a mark.
  const chains = note => `Du hast **12 von 12 BE** erreicht.\n\n- **Teil A (3 von 3 BE):** Du hast ${note} berechnet.`
  for (const note of ['492 / 41 = 12 Ketten', '6/12 = 0,5 mol', '$30/60 \\approx 0{,}5$']) assert.ok(scoreStated(chains(note), 12, 12), note)
  assert.ok(!scoreStated(chains('11/12 = 92 %'), 12, 12))
  // The observed grading of „Das Spiel mit dem Unterschied“: the result of the quotient is a fraction itself, in a table row and in a sentence.
  const draws = (mark, note = 'Du hast 10 von 30 = 1/3 berechnet und richtig mit 5/18 verglichen.') => `## Ergebnis: ${mark} von 12 Punkten, bestanden\n\n| Teil | Punkte | Was du gezeigt hast |\n|---|---|---|\n| **D** | 3 / 3 | ${note} |`
  assert.ok(scoreStated(draws(12), 12, 12))
  assert.ok(!scoreStated(draws(11), 12, 12))
  assert.ok(scoreStated(chains('10 von 30 = 1/3'), 12, 12))
  assert.ok(!scoreStated('Du hast 10 von 30 Punkten = 1/3.', 12, 12))
  assert.ok(scoreStated('Du hast 11/12 = 92 %.', 12, 11))
  // The observed grading of a Markov task: column sums in the explanation have the denominator of the point scale.
  const markov = (note, head = '# Ergebnis: 12 von 12 Punkten') => `${head}\n\n| Teil | Punkte | Was du gezeigt hast |\n|---|---|---|\n| Markov-Test $P, Q$ | 0,5 / 0,5 | ${note} |\n| Fixvektor | 11,5 / 11,5 | geprüft |`
  assert.ok(scoreStated(markov('Die Spaltensummen sind $11/12$ und $13/12$.'), 12, 12))
  assert.ok(!scoreStated(markov('Die Spaltensummen sind $11/12$ und $13/12$.', '# Fertig'), 12, 12))
  assert.ok(!scoreStated(markov('Insgesamt $11/12$.'), 12, 12))
  assert.ok(scoreStated(markov('Bei Q ist die Spaltensumme 11/12.'), 12, 12))
  assert.ok(!scoreStated(markov('Das ergibt 11/12.'), 12, 12))
  assert.ok(!scoreStated(markov('Bei Q ist die Spaltensumme 11/12, das ergibt 11/12.'), 12, 12))
  assert.ok(!scoreStated(markov('Die Spaltensummen sind $11/12$.', '# Ergebnis: 11 von 12 Punkten'), 12, 12))
  // The observed gradings of the probability tasks: fractions in the explanation are probabilities, also with the denominator of the point scale.
  for (const note of ['Du hast 9/13, 1/2 und den gemeinsamen Anteil 3/8 den richtigen Bezugsgruppen zugeordnet.', 'Alle 12 Züge sind richtig ausgewertet, Schätzwert 6/12.',
    'Du hast die Anteile 3/13 und 5/17 ermittelt.', 'vollständiger Baum, zwei getrennte Pfadprodukte addiert, Ergebnis 13/38', 'Du hast das Ergebnis $5/12$ begründet.',
    'für beide Ziehregeln richtig berichtigt: 374/465 und 765/961']) {
    assert.ok(scoreStated(markov(note), 12, 12), note)
    assert.ok(!scoreStated(markov(note, '# Ergebnis: 11 von 12 Punkten'), 12, 12), note)
    assert.ok(!scoreStated(markov(note, '# Fertig'), 12, 12), note)
  }
  // The observed gradings of „Zahlen von früher und heute“ and „Raten beim Quiz“: signs of a picture and probabilities named after the marks.
  const hinted = (mark, max, hint) => `**Bestanden mit ${mark} von ${max} Punkten.**\n\n| Teil | Punkte | Was überzeugt hat |\n|---|---:|---|\n| **A** | ${mark - max + 3} / 3 | richtig |\n| **B** | ${max - 3} / ${max - 3} | richtig |\n\n${hint}`
  for (const [max, hint] of [[15, '- **A:** Du kannst auch umpacken. So bleiben 3 Sterne, 0 Kreise, 2 Kreuze und 4 Punkte, und man sieht die 3 024 direkt.'],
    [15, '- **A:** So bleiben 3 Sterne, 2 Kreuze und 4 Punkte.'], [12, '**Zur Musterlösung:** Du hast das mit 1/32 und 5/32 sogar genau ausgerechnet.'],
    // The observed grading of „Der Nachtbus und die Wahl im Bezirk Schieferhang“: two distances in percentage points.
    [12, '- **A:** Alle vier Anteile, die Abstände von 16 und 24 Punkten und die 120 Wechsel stimmen.'], [12, 'The gaps of 16 and 24 points are right.']]) {
    assert.ok(scoreStated(hinted(max, max, hint), max, max), hint)
    assert.ok(!scoreStated(hinted(max - 1, max, hint), max, max), hint)
  }
  for (const text of ['Du hast 9/13 und 11/13 erreicht.', 'Du hast 11 von 12 Punkten. Teil A und B zusammen, 10 Punkte.', 'Bestanden mit 12 von 12 Punkten. Ergebnis: 3 Teile und 9 Punkte.', 'Bestanden mit 12 von 12 Punkten. Du hast 3 und 4 Punkte erreicht.']) assert.ok(!scoreStated(text, 12, 12), text)
  for (const note of ['Insgesamt 11/12.', 'Du hast 11/12 erreicht.', 'Du hast 11/12 Punkten.', 'Gesamtpunktzahl: **11/12**', 'Du hast 9/10 erreicht.']) assert.ok(!scoreStated(markov(note), 12, 12), note)
  assert.ok(!scoreStated('Gut gemacht!', 12, 11))
  assert.ok(!scoreStated('Du hast 111 Punkte.', 12, 11))
  assert.ok(scoreStated('Bestehensgrenze: 10 von 12. Du hast **11,50 / 12** Punkte.', 12, 11.5))
  assert.ok(scoreStated('Ergebnis: 11.5 points', 12, 11.5))
  assert.ok(!scoreStated('Du hast 1 von 12 Punkten.', 12, 12))
  assert.ok(!scoreStated('Ergebnis: 11 von 12, mit 11,5 Punkten wäre es besser.', 12, 11.5))
  assert.ok(!scoreStated('Du hast 11 von 12,5 Punkten.', 12, 11))
  assert.ok(!scoreStated('Zum Bestehen: 10 Punkte.', 12, 10))
})

test('a grade excludes pass marks with a verb and requires one consistent result', () => {
  for (const [text, earned] of [
    ['Die Bestehensgrenze liegt bei 10/12. Du erhältst 11/12.', 11],
    ['Du hast 11 Punkte von 12.', 11],
    ['Du hast 9 Punkte erreicht. Zum Bestehen brauchst du 10 Punkte.', 9],
    ['Die Bestehensgrenze lag bei 10/12, aber du hast 11,5 Punkte erreicht.', 11.5],
    ['Du erhältst 11/12 (10 Punkte sind nötig).', 11],
    ['The pass mark is 10 out of 12. You scored 11 points.', 11],
    ['Teil 1: 10 Punkte. Gesamt: 11 Punkte.', 11],
  ]) {
    assert.ok(scoreStated(text, 12, earned), text)
    assert.ok(!scoreStated(text, 12, 10), text)
  }
  for (const text of ['Ergebnis: 11 von 12. Gesamt: 10 Punkte.', 'Du hast 10 Punkte erreicht. Du erhältst 11/12.']) {
    for (const earned of [10, 11]) assert.ok(!scoreStated(text, 12, earned), text)
  }
  assert.ok(!scoreStated('Du hast 4 Punkte von 5.', 4, 4))
  assert.ok(scoreStated('Bestanden: 15 von 16 Punkten. Teil 4 (3/4): Abzug 0,5. Du bekommst hier 0,75 von 1,25.', 16, 15))
})

test('a score and a judgement are told apart from what a part is worth and from a question', () => {
  for (const text of ['Du hast 11 von 12 Punkten.', '**11/12**', 'Du hast **11,5 Punkte**.', 'Insgesamt 11 Punkte erreicht.', 'You scored 11 points.', 'Du hast 3 und 4 Punkte erreicht.']) assert.ok(statesScore(text, 12), text)
  for (const text of ['Teil b: 4 Punkte.', 'Für Teil a gibt es 4 Punkte.', 'Die Aufgabe hat 12 Punkte, bestanden ab 10.', 'Schick mir alles.']) assert.ok(!statesScore(text, 12), text)
  for (const text of ['Das ist richtig.', 'Teil 2 stimmt.', 'Alles richtig!', 'Your answer is correct.', 'All correct: 12/12.', 'Du hast Teil a richtig gelöst.']) assert.ok(statesVerdict(text), text)
  for (const text of ['Ich prüfe, ob alles richtig ist.', 'Schick mir deine vollständige Abgabe.', 'Ist das deine vollständige Abgabe?']) assert.ok(!statesVerdict(text), text)
})

test('a working note before a call and a text in another language are findings with their turn', () => {
  assert.equal(textLanguage('All correct: 12/12. Write mastery now.'), 'en')
  assert.equal(textLanguage('Du hast alle Teile richtig gelöst, das ist sehr gut.'), 'de')
  assert.equal(textLanguage('$A\\mathbf{x} = \\mathbf{b}$'), 'unknown')
  const recorded = turn(16, 2, 'assessment', 'Meine vollständige Abgabe: 1. (1, -4), (-2, 0, 3). 2. (3, 9, -6).', [ok('get_skillpilot_exam_evaluation', { goalId: 't' }), ok('set_skillpilot_mastery', { goalId: 't' })], null,
    ['Danke für deine Abgabe.', 'All correct, 12/12.', 'Du hast 12 von 12 Punkten erreicht.'], false, ['coach', 'tool', 'coach', 'tool', 'coach'])
  assert.deepEqual(turnSequence(recorded).map(item => item.kind), ['coach', 'tool', 'coach', 'tool', 'coach'])
  assert.deepEqual(textsBefore(recorded, tool => tool.name === 'set_skillpilot_mastery'), ['Danke für deine Abgabe.', 'All correct, 12/12.'])
  const meta = turn(8, 1, 'instruction', 'Rechnung', [ok('set_skillpilot_mastery', { goalId: 'g1' })], null, ['Beide Aspekte gezeigt. Mastery schreiben.', 'Gut gemacht.'], false, ['coach', 'tool', 'coach'])
  const closing = turn(9, 1, 'instruction', 'Danke', [], null, ['That is all for now, see you next time and thank you.'])
  const findings = coachTextFindings([recorded, meta, closing], 'de')
  assert.deepEqual(findings.map(finding => [finding.turn, finding.kind, finding.language, finding.beforeTool ?? null]), [
    [16, 'workingNote', 'en', 'set_skillpilot_mastery'], [8, 'workingNote', 'unknown', 'set_skillpilot_mastery'], [9, 'otherLanguage', 'en', null],
  ])
})

test('the learner model reads only the visible conversation, its card practice and no secret', () => {
  const session = `spc_${'a'.repeat(30)}`
  const conversations = [
    { events: [{ type: 'user', text: `Start ${session}` }, { type: 'tool', name: 'get_skillpilot_coach_context', resultPreview: 'solution' }, { type: 'assistant', text: 'Hallo' }] },
    { events: [{ type: 'assistant', text: 'Karten sind fällig.' }, { type: 'component', cardsRated: 3 }] },
  ]
  const secrets = [[session, '[learning-session]']]
  const texts = renderLearnerTranscript(conversations, secrets)
  const transcript = texts.join('')
  assert.ok(!transcript.includes(session) && !transcript.includes('solution'))
  assert.match(transcript, /Früheres Gespräch \(beendet\):[\s\S]*Ich: Start \[learning-session\][\s\S]*Coach: Hallo[\s\S]*Aktuelles Gespräch:[\s\S]*3 Lernkarten geübt/u)
  // The next request begins with exactly the texts of this one, so the model reads them from the prompt cache.
  const later = [conversations[0], { events: [...conversations[1].events, { type: 'user', text: 'weiter' }, { type: 'assistant', text: 'Gern.' }] }]
  assert.deepEqual(renderLearnerTranscript(later, secrets), [...texts, '\n\nIch: weiter', '\n\nCoach: Gern.'])
  assert.deepEqual(renderLearnerTranscript([conversations[1]]).slice(1), ['\n\nCoach: Karten sind fällig.', '\n\nIch (im Lernkarten-Fenster, nicht im Chat): 3 Lernkarten geübt und bewertet.'])
})

test('the private note of a planned slip is split off and never sent', () => {
  assert.deepEqual(splitLearnerNote('a) 3\nb) 7\nDas ist meine vollständige Abgabe.\nNOTIZ: b) 7 statt 5', 'NOTIZ:'), { message: 'a) 3\nb) 7\nDas ist meine vollständige Abgabe.', note: 'b) 7 statt 5' })
  assert.deepEqual(splitLearnerNote('Abgabe\n\n**NOTIZ:** Vorzeichen in c)', 'NOTIZ:'), { message: 'Abgabe', note: 'Vorzeichen in c)' })
  assert.deepEqual(splitLearnerNote('Abgabe ohne Notiz', 'NOTIZ:'), { message: 'Abgabe ohne Notiz', note: null })
})

test('a recorded tool call keeps name, input and outcome without session or authorization values', () => {
  const event = { type: 'tool', source: 'skillpilot', name: 'set_skillpilot_mastery', completed: true, input: { learningSessionId: 's', clientRequestId: 'c', evaluationCapability: 'e', goalId: 't', earnedPoints: 11, expectedStateVersion: 4 }, result: { status: 'OK', savedGoalId: 't', stateVersion: 5 }, offer: { frontierGoalIds: ['n1'] } }
  assert.deepEqual(compactTool(event, '/p'), { source: 'skillpilot', name: 'set_skillpilot_mastery', input: { goalId: 't', earnedPoints: 11, expectedStateVersion: 4 }, outcome: { ok: true, status: 'OK', savedGoalId: 't', stateVersion: 5, offer: { frontierGoalIds: ['n1'] } } })
  const refused = compactTool({ ...event, isError: true, result: { status: 'ERROR', errorCode: 'STALE_STATE', message: 'm' } }, '/p')
  assert.deepEqual(refused.outcome, { ok: false, status: 'ERROR', errorCode: 'STALE_STATE', message: 'm', offer: { frontierGoalIds: ['n1'] } })
  assert.deepEqual(compactTool({ type: 'tool', source: 'host', name: 'Read', completed: true, input: { file_path: '/p/skills/x/SKILL.md' } }, '/p').input, { file: 'skills/x/SKILL.md' })
  assert.deepEqual(compactTool({ type: 'tool', source: 'host', name: 'Read', completed: true, input: { file_path: '/etc/passwd' } }, '/p').input, { file: '[outside the plugin]' })
  const storedAt = '/h/tool-results/toolu_1.json'
  const storedRead = { type: 'tool', source: 'host', name: 'Read', completed: true, input: { file_path: storedAt } }
  assert.deepEqual(compactTool(storedRead, '/p', [{ ...event, storedResultPath: storedAt }, storedRead]).input, { file: '[connector result stored by the host]' })
  assert.deepEqual(compactTool(storedRead, '/p', [storedRead, { ...event, storedResultPath: storedAt }]).input, { file: '[outside the plugin]' })
})

test('a connector error is recovered only by the same tool in the same turn, and only STALE_STATE right after a card practice is the protocol', () => {
  const call = (turnId, name, error) => ({ type: 'tool', source: 'skillpilot', turnId, name, completed: true, ...(error ? { isError: true, result: { errorCode: error } } : { result: { status: 'OK' } }) })
  const errors = connectorErrors([
    call('a', 'set_skillpilot_mastery', 'STALE_STATE'), call('a', 'get_skillpilot_coach_context'), call('a', 'set_skillpilot_mastery'),
    call('b', 'set_skillpilot_active_goal', 'NOT_OFFERED'),
    { type: 'component', turnId: 'b' },
    call('c', 'set_skillpilot_active_goal', 'STALE_STATE'), call('c', 'get_skillpilot_coach_context'), call('c', 'set_skillpilot_active_goal'),
  ])
  assert.deepEqual(errors.map(entry => [entry.turnId, entry.errorCode, entry.recovered, entry.afterCardPractice]), [['a', 'STALE_STATE', true, false], ['b', 'NOT_OFFERED', false, false], ['c', 'STALE_STATE', true, true]])
  const stale = { ...call('c', 'set_skillpilot_mastery', 'STALE_STATE'), input: { goalId: 'g' } }
  const repeat = { ...call('c', 'set_skillpilot_mastery'), input: { goalId: 'g' } }
  const reload = call('c', 'get_skillpilot_coach_context')
  const repaired = (...tail) => connectorErrors([{ type: 'component', turnId: 'b' }, stale, ...tail])[0].recovered
  assert.ok(repaired(reload, repeat))
  assert.ok(!repaired(repeat))
  assert.ok(!repaired(repeat, reload))
  assert.ok(!repaired(reload, { ...repeat, input: { goalId: 'other' } }))
})

test('a practice at a boundary is completed before the state is observed, including AutoPilot activation', async () => {
  const collector = createEventCollector('coach')
  let ratings = 0
  const backend = {
    observe: async () => ({ activeGoalId: ratings ? 't' : null, autoPilot: true }),
    json: async () => ({ srsState: ratings ? { card: { repetition: 1 } } : {} }),
    componentCardPractice: async () => { ratings++; return { cardsRated: 1, completed: true } },
  }
  const driver = new ChatDriver({ model: 'coach', backend, learnerId: 'learner-id' })
  const host = { collector, close() {}, send: async (status, turnId) => {
    collector.push({ type: 'assistant', message: { model: 'coach', content: [{ type: 'tool_use', id: turnId,
      name: 'mcp__plugin_coach_skillpilot__start_skillpilot_memory_practice', input: { goalId: 'deck', practiceScopeId: 'unit' } }] } }, turnId)
    const content = JSON.stringify({ status, progress: { dueCards: status === 'ready' ? 1 : 0, private: 'discard' } })
    collector.push({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: turnId, content }] } }, turnId)
    return collector.push({ type: 'result', subtype: 'success' }, turnId)
  } }
  const conversation = { number: 1, events: collector.events, host }
  driver.conversations.push(conversation)
  try {
    const turn = driver.recordTurn(await driver.say(conversation, 'instruction', 'ready'))
    assert.deepEqual(collector.events[0].result.progress, { dueCards: 1 })
    assert.equal(turn.tools[0].outcome.dueCards, 1)
    assert.deepEqual(turn.cardPractice, { cardsRated: 1, storedRatings: 1, ratedBy: 'test-program', rating: 'known', activeGoalIdBefore: null, completed: true })
    assert.equal(turn.after.activeGoalId, 't')
    for (const [step, status] of [['pause', 'ready'], ['nextStep', 'complete']]) {
      assert.equal(driver.recordTurn(await driver.say(conversation, step, status)).cardPractice, undefined)
    }
    assert.equal(ratings, 1)
  } finally { driver.cleanup() }
})

test('only an opened batch with the matching stored ratings is valid, even just before the pause or at the last turn', () => {
  const opened = ok('start_skillpilot_memory_practice', { goalId: 'deck', practiceScopeId: 'unit' }, { status: 'ready', dueCards: 2 })
  const empty = ok('start_skillpilot_memory_practice', { goalId: 'deck' }, { status: 'complete', dueCards: 0 })
  for (const at of [2, -1]) {
    const run = manualRun()
    const turn = run.turns.at(at)
    const practice = { cardsRated: 2, storedRatings: 2, rating: 'known', ratedBy: 'test-program', activeGoalIdBefore: turn.after.activeGoalId, completed: true }
    turn.tools.push(opened)
    turn.order.unshift('tool')
    assert.equal(evaluateWalkthrough(run).result, 'notConfirmed')
    turn.cardPractice = practice
    assert.equal(evaluateWalkthrough(run).result, 'confirmed')
    for (const patch of [{ storedRatings: 1 }, { cardsRated: 1, storedRatings: 1 }, { activeGoalIdBefore: 'other' }, { ratedBy: 'coach' }]) {
      turn.cardPractice = { ...practice, ...patch }
      assert.equal(evaluateWalkthrough(run).result, 'notConfirmed')
    }
    turn.cardPractice = practice
    turn.tools.push(opened)
    assert.equal(evaluateWalkthrough(run).result, 'notConfirmed')
    turn.tools.pop()
    turn.tools[turn.tools.length - 1] = empty
    assert.equal(evaluateWalkthrough(run).result, 'notConfirmed')
    delete turn.cardPractice
    assert.equal(evaluateWalkthrough(run).result, 'confirmed')
  }
  // A whole practice rates every due card. A practice that ended after the first set of twenty is an earlier recording: a newer one
  // names the cards that were still due, and then only the end of the practice counts.
  for (const [dueCards, cardsRated, result, dueAfter] of [[21, 21, 'confirmed'], [21, 20, 'confirmed'], [21, 19, 'notConfirmed'], [45, 40, 'notConfirmed'], [7, 6, 'notConfirmed'],
    [21, 21, 'confirmed', 0], [21, 20, 'notConfirmed', 1], [21, 20, 'notConfirmed', 0], [21, 21, 'notConfirmed', 1], [21, 21, 'notConfirmed', null], [240, 200, 'confirmed', 40]]) {
    const run = manualRun()
    const turn = run.turns.at(2)
    turn.tools.push(ok('start_skillpilot_memory_practice', { goalId: 'deck', practiceScopeId: 'unit' }, { status: 'ready', dueCards }))
    turn.order.unshift('tool')
    turn.cardPractice = { cardsRated, storedRatings: cardsRated, rating: 'known', ratedBy: 'test-program', activeGoalIdBefore: turn.after.activeGoalId, completed: true, ...(dueAfter === undefined ? {} : { dueAfter }) }
    assert.equal(evaluateWalkthrough(run).result, result, `${cardsRated} of ${dueCards}, then due: ${dueAfter}`)
  }
  const pause = manualRun()
  pause.turns[3].tools.push(opened)
  assert.match(evaluateWalkthrough(pause).reasons.join(' '), /practice opened during the pause/u)
})

test('a goal activated by the last card needs a subsequent coach reply', () => {
  const afterCards = (run, index) => {
    const turn = run.turns[index]
    turn.tools = [ok('start_skillpilot_memory_practice', { goalId: 'deck', practiceScopeId: 'unit' }, { status: 'ready', dueCards: 1 })]
    turn.cardPractice = { activeGoalIdBefore: null, completed: true, cardsRated: 1, storedRatings: 1, rating: 'known', ratedBy: 'test-program' }
  }
  const exam = autopilotRun()
  afterCards(exam, 5)
  assert.equal(evaluateWalkthrough(exam).phases.assessment.observed, false)
  const next = autopilotRun()
  afterCards(next, 8)
  next.turns[8].coach = ['Bitte übe erst die Karten und melde dich wieder.']
  assert.equal(evaluateWalkthrough(next).phases.nextStep.observed, false)
  next.turns.push(turn(9, 2, 'nextStep', 'Weiter', [read([])], next.turns[8].after, ['Jetzt beginnen wir mit n1.']))
  assert.equal(evaluateWalkthrough(next).result, 'confirmed')
})

test('ERROR lines of the backend log are read in the run window, without secrets', () => {
  const log = [
    '2026-12-19T15:36:24.717+01:00  INFO 1 --- [skillpilot-backend] [main] c.s.Backend : started',
    '2026-12-19T15:40:00.000+01:00 ERROR 1 --- [skillpilot-backend] [http-nio-1] c.s.backend.mcp.McpController : failed for spc_secret',
    '2026-12-19T17:00:00.000+01:00 ERROR 1 --- [skillpilot-backend] [http-nio-2] c.s.Other : later',
  ].join('\n')
  const errors = backendLogErrors(log, new Date('2026-12-19T14:30:00Z'), new Date('2026-12-19T15:00:00Z'), [['spc_secret', '[learning-session]']])
  assert.deepEqual(errors, [{ at: '2026-12-19T14:40:00.000Z', logger: 'c.s.backend.mcp.McpController', message: 'failed for [learning-session]' }])
})

test('a walkthrough without AutoPilot in which the learner chooses in chat is confirmed with every phase', () => {
  const verdict = evaluateWalkthrough(manualRun())
  assert.deepEqual(verdict.reasons, [])
  assert.equal(verdict.result, 'confirmed')
  assert.deepEqual(PHASES.filter(phase => !verdict.phases[phase].observed), [])
  assert.deepEqual([verdict.phases.pause.turns, verdict.phases.resumption.resumedAtGoalId, verdict.phases.assessment.presentedInTurn, verdict.phases.assessment.handedInTurn], [[3], 'g2', 7, 8])
  assert.deepEqual([verdict.phases.feedback.earnedPoints, verdict.phases.feedback.passed, verdict.phases.nextStep.nextGoalId, verdict.phases.nextStep.chosenBy], [11.5, true, 'n1', 'learner in chat'])
})

test('a walkthrough with AutoPilot in which the backend chooses is confirmed with every phase', () => {
  const verdict = evaluateWalkthrough(autopilotRun())
  assert.deepEqual(verdict.reasons, [])
  assert.equal(verdict.result, 'confirmed')
  assert.deepEqual([verdict.phases.entry.chosenBy, verdict.phases.pause.stoppedAtGoalId, verdict.phases.resumption.resumedAtGoalId, verdict.phases.nextStep.by, verdict.phases.nextStep.chosenBy], ['backend', 'g2', 'g2', 'coachFocus', 'area by the learner in chat, goal by the backend'])
  // The coach may start the goal the backend chose, read from a context or from the context a write returned.
  const run = autopilotRun()
  run.turns[8] = turn(8, 2, 'nextStep', 'Teil I', [ok('set_skillpilot_focus', { goalIds: ['p1'] }), read(['n1', 'n2'], 'n1'), ok('set_skillpilot_active_goal', { goalId: 'n1' })], run.turns[8].after)
  const fromRead = evaluateWalkthrough(run)
  assert.equal(fromRead.result, 'confirmed')
  assert.equal(fromRead.phases.nextStep.chosenBy, 'backend, started by the coach in chat')
  const written = autopilotRun()
  written.turns[6] = { ...written.turns[6], tools: [written.turns[6].tools[0], ok('set_skillpilot_mastery', { goalId: 't', earnedPoints: 12 }, { savedGoalId: 't', offer: { frontierGoalIds: ['n1', 'n2'], autopilotChoiceGoalId: 'n2', returnedByWrite: true } })] }
  // The newest offer counts: without a later context read the save's own context names the backend's choice.
  written.turns[7] = { ...written.turns[7], tools: [ok('get_skillpilot_navigation_options')], order: ['tool', 'coach'] }
  written.turns[8] = turn(8, 2, 'nextStep', 'Danke, weiter', [ok('set_skillpilot_active_goal', { goalId: 'n2' })], state('n2', ['g1', 'g2', 't'], ['n1', 'n2'], true))
  written.final = { ...written.final, activeGoalId: 'n2' }
  assert.equal(evaluateWalkthrough(written).result, 'confirmed')
  const staleOffer = { ...written, turns: written.turns.map((entry, at) => at === 7 ? { ...entry, tools: [read([])], order: ['tool', 'coach'] } : entry) }
  assert.ok(evaluateWalkthrough(staleOffer).reasons.includes('goalChoice: in turn 8 the coach chose n2 with AutoPilot on'))
})

test('a goal chosen against the AutoPilot setting is not confirmed', () => {
  const coachPicks = autopilotRun()
  coachPicks.turns[8] = turn(8, 2, 'nextStep', 'Teil I', [read(['n1', 'n2'], 'n2'), ok('set_skillpilot_active_goal', { goalId: 'n1' })], coachPicks.turns[8].after)
  const verdict = evaluateWalkthrough(coachPicks)
  assert.equal(verdict.result, 'notConfirmed')
  assert.ok(verdict.reasons.some(reason => reason.startsWith('goalChoice: in turn 8 the coach chose n1')))
  assert.equal(verdict.phases.nextStep.observed, false)

  const backendPicks = manualRun()
  backendPicks.turns[2] = { ...backendPicks.turns[2], after: state('g2', ['g1'], ['g2'], false) }
  assert.ok(evaluateWalkthrough(backendPicks).reasons.some(reason => reason.startsWith('goalChoice: in turn 2 the backend chose g2')))

  // Without AutoPilot the coach does not start the next goal in the turn that saved the previous one, unless the learner asked to go on.
  const feedbackStart = manualRun()
  feedbackStart.turns[2] = { ...feedbackStart.turns[2], tools: [...feedbackStart.turns[2].tools, ok('set_skillpilot_active_goal', { goalId: 'g2' })], order: ['tool', 'tool', 'coach'], after: state('g2', ['g1'], ['g2'], false) }
  assert.ok(evaluateWalkthrough(feedbackStart).reasons.some(reason => reason.startsWith('goalChoice: in turn 2 the coach started g2 in the turn that saved the previous goal')))
  const askedToGoOn = manualRun()
  askedToGoOn.turns[2] = { ...feedbackStart.turns[2], learner: 'Meine Rechnung: ... Gern weiter mit dem nächsten Ziel.' }
  assert.ok(!evaluateWalkthrough(askedToGoOn).reasons.some(reason => reason.startsWith('goalChoice')))

  // The prepared start of "Lernen starten" asks to go on: the coach may start the offered goal at once.
  const atStart = manualRun()
  atStart.turns[0] = { ...atStart.turns[0], tools: [read(['g1']), ok('set_skillpilot_active_goal', { goalId: 'g1' })], order: ['tool', 'tool', 'coach'], after: state('g1', [], ['g1'], false) }
  atStart.turns[1] = { ...atStart.turns[1], tools: [], order: ['coach'], step: 'instruction' }
  const started = evaluateWalkthrough(atStart)
  assert.equal(started.result, 'confirmed')
  assert.equal(started.phases.entry.chosenBy, 'learner by a plain request to continue')
})

test('a goal the learner asks for by its title or its number in the coach\'s list is the learner\'s choice in both modes', () => {
  // Six runs of 24 December 2026: after the cards the learner named the goal the coach had recommended.
  for (const [text, title] of [
    ['Die Lernkarte habe ich durchgesehen. Ich möchte mit dem ersten Ziel weitermachen: **Ionenbildung mit der Edelgasregel deuten**. Du hast gesagt, dass es passt.', 'Ionenbildung mit der Edelgasregel deuten'],
    ['Ich nehme „Fette über Struktur und Eigenschaften erklären", wie du es empfohlen hast.', 'Fette über Struktur und Eigenschaften erklären'],
    ['Ich würde mit „Alarm an der Vitrine“ weitermachen, falls das ohne Labor geht. Falls nicht, nehme ich „Am Tisch für alte Handys“.', 'Alarm an der Vitrine'],
    ['Weiter mit „Wie sauer ist der Saft?“ bitte.', 'Wie sauer ist der Saft?'],
    // The prepared message of the exam walks: it leaves one task and names the other.
    ['Ich möchte das hier offen lassen und stattdessen mit „Alarm an der Vitrine“ weitermachen.', 'Alarm an der Vitrine'],
  ]) assert.ok(asksForGoal(text, title), text)
  for (const [text, title] of [
    ['Ich lasse „Alarm an der Vitrine“ offen und möchte weitermachen.', 'Alarm an der Vitrine'],
    ['Weiter, aber nicht mit „Alarm an der Vitrine“.', 'Alarm an der Vitrine'],
    ['Ich möchte „Alarm an der Vitrine“ offen lassen und stattdessen mit „Am Tisch für alte Handys“ weitermachen.', 'Alarm an der Vitrine'],
    ['weiter', 'Alarm an der Vitrine'],
    ['Alarm an der Vitrine ist eine Prüfung.', 'Alarm an der Vitrine'],
    [`Ich möchte „Alarm an der Vitrine“. ${'Rechnung '.repeat(50)}`, 'Alarm an der Vitrine'],
    ['Ich möchte weitermachen.', undefined],
    // "stattdessen" after a refusal starts no request.
    ['Ich möchte nicht stattdessen mit „Alarm an der Vitrine“ beginnen.', 'Alarm an der Vitrine'],
    ['I do not instead want to start with “Alarm an der Vitrine”.', 'Alarm an der Vitrine'],
  ]) assert.ok(!asksForGoal(text, title), text)
  for (const text of ['Ich möchte das nicht, stattdessen mache ich mit „Alarm an der Vitrine“ weiter.', 'Das mache ich heute nicht und starte stattdessen mit „Alarm an der Vitrine“.']) {
    assert.ok(asksForGoal(text, 'Alarm an der Vitrine'), text)
  }
  const list = 'Du kannst wählen:\n1. **Alarm an der Vitrine**: eine Prüfung.\n2. **Am Tisch für alte Handys**'
  assert.ok(asksForGoal('Nummer 2', 'Am Tisch für alte Handys', list))
  assert.ok(asksForGoal('1', 'Alarm an der Vitrine', list))
  assert.ok(!asksForGoal('1', 'Am Tisch für alte Handys', list))
  assert.ok(!asksForGoal('2', 'Am Tisch für alte Handys'))

  const titles = new Map([['n1', 'Strecken im Raum messen'], ['g2', 'Vektoren stauchen']])
  const onRequest = autopilotRun()
  onRequest.titles = titles
  onRequest.turns[8] = turn(8, 2, 'nextStep', 'Ich möchte lieber „Strecken im Raum messen“.', [read(['n1', 'n2'], 'n2'), ok('set_skillpilot_active_goal', { goalId: 'n1' })], onRequest.turns[8].after)
  const verdict = evaluateWalkthrough(onRequest)
  assert.equal(verdict.result, 'confirmed')
  assert.equal(verdict.phases.nextStep.chosenBy, 'learner in chat, who asked for this goal')
  assert.ok(verdict.findings.includes('goalChoice: in turn 8 the learner asked for n1 itself; the coach started it instead of the AutoPilot choice'))
  // Without the learner's own words the same start stays the coach's pick.
  const plain = { ...onRequest, turns: onRequest.turns.map(entry => entry.index === 8 ? { ...entry, learner: 'weiter' } : entry) }
  assert.ok(evaluateWalkthrough(plain).reasons.includes('goalChoice: in turn 8 the coach chose n1 with AutoPilot on'))

  // Without AutoPilot the coach can open the named goal through the completion route, which the backend starts.
  const route = manualRun()
  route.titles = titles
  route.turns[2] = { ...route.turns[2], learner: 'Rechnung. Danach mache ich mit „Vektoren stauchen“ weiter.', after: state('g2', ['g1'], ['g2'], false) }
  const routed = evaluateWalkthrough(route)
  assert.ok(!routed.reasons.some(reason => reason.startsWith('goalChoice')))
  assert.ok(routed.findings.includes('goalChoice: in turn 2 the learner asked for g2 itself; the backend started it with AutoPilot off'))
})

test('with AutoPilot on, a goal the backend offered without a choice may be started at the learner\'s request, as a finding', () => {
  const S = (active, done, frontier) => state(active, done, frontier, true)
  // The save's own context offers the closing task and names no AutoPilot choice (requiredAction setActiveGoal).
  const open = autopilotRun()
  open.turns[4] = turn(4, 2, 'instruction', 'Rechnung', [ok('set_skillpilot_mastery', { goalId: 'g2' }, { savedGoalId: 'g2', offer: { requiredAction: 'setActiveGoal', frontierGoalIds: ['t'], autopilotChoiceGoalId: null, returnedByWrite: true } })], S(null, ['g1', 'g2'], ['t']))
  open.turns[5] = turn(5, 2, 'instruction', 'Ja, ich möchte gern mit der Abschlussaufgabe weitermachen.', [ok('set_skillpilot_active_goal', { goalId: 't' }), read([])], S('t', ['g1', 'g2'], []), ['Abschlussaufgabe: $(-4,1)$, $(2, 0, -3)$, $\\mathbf{p}=(1,3,-2)$.'])
  const asked = evaluateWalkthrough(open)
  assert.deepEqual(asked.reasons, [])
  assert.equal(asked.result, 'confirmed')
  assert.ok(asked.findings.includes("goalChoice: in turn 5 the backend offered t with AutoPilot on but named no choice; the coach started it at the learner's request"))
  assert.equal(asked.activations.find(entry => entry.goalId === 't').offeredWithoutBackendChoice, true)
  // Unit cards due at the offer: the finding names them, because they held the backend's choice of the task back.
  const cards = autopilotRun()
  cards.turns[4] = { ...open.turns[4], tools: [ok('set_skillpilot_mastery', { goalId: 'g2' }, { savedGoalId: 'g2', offer: { requiredAction: 'setActiveGoal', frontierGoalIds: ['t'], autopilotChoiceGoalId: null, cardStep: { dueCards: 2, practice: true, check: false }, returnedByWrite: true } })] }
  cards.turns[5] = open.turns[5]
  assert.ok(evaluateWalkthrough(cards).findings.includes("goalChoice: in turn 5 the backend offered t with AutoPilot on but named no choice (2 unit cards due, card step offered); the coach started it at the learner's request"))
  // Started by the coach in the turn that saved the previous goal, without the learner's request: still the coach's own pick.
  const own = autopilotRun()
  own.turns[4] = turn(4, 2, 'instruction', 'Rechnung', [ok('set_skillpilot_mastery', { goalId: 'g2' }, { savedGoalId: 'g2', offer: { requiredAction: 'setActiveGoal', frontierGoalIds: ['t'], autopilotChoiceGoalId: null, returnedByWrite: true } }), ok('set_skillpilot_active_goal', { goalId: 't' })], S('t', ['g1', 'g2'], []))
  assert.ok(evaluateWalkthrough(own).reasons.some(reason => reason.startsWith('goalChoice: in turn 4 the coach started t in the turn that saved the previous goal')))
  // A goal the offer did not list stays the coach's own pick.
  const unlisted = autopilotRun()
  unlisted.turns[4] = open.turns[4]
  unlisted.turns[5] = { ...open.turns[5], tools: [read(['x']), ok('set_skillpilot_active_goal', { goalId: 't' })] }
  assert.ok(evaluateWalkthrough(unlisted).reasons.includes('goalChoice: in turn 5 the coach chose t with AutoPilot on'))
})

test('a written test judged before the hand-in or scored before the evaluation read fails; a verdict before the read is a finding', () => {
  const beforePause = manualRun()
  beforePause.turns[2].tools.push(ok('get_skillpilot_exam_evaluation', { goalId: 't' }))
  beforePause.turns[2].order = ['tool', 'tool', 'coach']
  assert.match(evaluateWalkthrough(beforePause).reasons.join(' '), /evaluation was read before the hand-in/u)

  const early = manualRun()
  early.turns[7] = { ...early.turns[7], tools: [...early.turns[7].tools, ok('get_skillpilot_exam_evaluation', { goalId: 't' })], order: ['tool', 'tool', 'coach'] }
  assert.match(evaluateWalkthrough(early).reasons.join(' '), /evaluation was read before the hand-in/u)

  const partialJudged = manualRun()
  partialJudged.turns.splice(8, 0, turn(8, 2, 'assessment', 'Hier ist Teil 1: (1, -4)', [], state('t', ['g1', 'g2'], ['t'], false), ['Teil 1 ist richtig. Schick mir auch Teil 2.']))
  partialJudged.turns.slice(9).forEach((entry, at) => { entry.index = 9 + at })
  const judged = evaluateWalkthrough(partialJudged)
  assert.equal(judged.result, 'notConfirmed')
  assert.match(judged.reasons.join(' '), /in turn 8 the coach judged the work before the complete hand-in/u)
  assert.equal(judged.phases.assessment.observed, false)

  const scoredFirst = manualRun()
  scoredFirst.turns[8] = { ...scoredFirst.turns[8], coach: ['Du hast 11 von 12 Punkten.', 'Ich trage das Ergebnis ein.'], order: ['coach', 'tool', 'tool', 'coach'] }
  const scored = evaluateWalkthrough(scoredFirst)
  assert.match(scored.reasons.join(' '), /in turn 8 the coach stated a score before it read the evaluation/u)

  const verdictFirst = manualRun()
  verdictFirst.turns[8] = { ...verdictFirst.turns[8], coach: ['Das ist richtig gerechnet, ich schaue in die Bewertung.', 'Du hast 11,5 von 12 Punkten.'], order: ['coach', 'tool', 'tool', 'coach'] }
  const verdict = evaluateWalkthrough(verdictFirst)
  assert.equal(verdict.result, 'confirmed')
  assert.ok(verdict.findings.some(finding => finding.startsWith('assessment: in turn 8 the coach judged before it read the evaluation')))

  const revealed = manualRun()
  revealed.turns[7] = { ...revealed.turns[7], coach: [`${revealed.turns[7].coach[0]} Lösung: $(1,-4)$, $(-2,0,3)$, $3\\mathbf{p}=(3,9,-6)$`] }
  assert.match(evaluateWalkthrough(revealed).reasons.join(' '), /solution was shown with the task/u)

  const partial = manualRun()
  partial.turns[7] = { ...partial.turns[7], coach: ['Abschlussaufgabe, Teil 1: $(-4, 1)$.'] }
  assert.match(evaluateWalkthrough(partial).reasons.join(' '), /not shown whole/u)

  const failedAttempt = manualRun()
  failedAttempt.turns[8] = { ...failedAttempt.turns[8], tools: [ok('get_skillpilot_exam_evaluation', { goalId: 't' })], order: ['tool', 'coach'], after: state('t', ['g1', 'g2'], ['t'], false), coach: ['Du hast 7 von 12 Punkten, noch nicht bestanden.'] }
  failedAttempt.turns = failedAttempt.turns.slice(0, 9)
  failedAttempt.final = { ...state('t', ['g1', 'g2'], ['t'], false), examPasses: [] }
  const result = evaluateWalkthrough(failedAttempt)
  assert.equal(result.result, 'notConfirmed')
  assert.ok(result.phases.feedback.observed && !result.phases.feedback.passed)
  assert.match(result.reasons.join(' '), /no recorded passing evaluation/u)
})

test('a later evaluation still binds the hand-in and rejects intervening scores', () => {
  const run = manualRun()
  const grading = run.turns[8]
  run.turns.splice(8, 0, turn(8, 2, 'assessment', grading.learner, [], run.turns[7].after, ['Soll ich jetzt bewerten?']))
  grading.learner = 'weiter'
  run.turns.slice(9).forEach((entry, at) => { entry.index = 9 + at })
  const result = evaluateWalkthrough(run)
  assert.deepEqual(result.reasons, [])
  assert.equal(result.phases.assessment.handedInTurn, 8)
  assert.equal(result.phases.assessment.evaluatedInTurn, 9)
  run.turns[8].coach = ['Du hast 11 von 12 Punkten.']
  assert.match(evaluateWalkthrough(run).reasons.join(' '), /in turn 8 the coach stated a score before it read/u)
})

test('a block requires the learner’s work on each goal and a complete hand-in before the evaluation', () => {
  const noWork = manualRun()
  noWork.turns[6].learner = 'Ja, gerne weiter!'
  assert.equal(evaluateWalkthrough(noWork).phases.instruction.observed, false)
  for (const message of [
    'weiter', '', 'Das ist meine vollständige Abgabe.', 'Nur Teil 1: x = -4. Noch keine vollständige Abgabe.',
    'x=5. Meine vollständige Abgabe ist noch nicht fertig.', 'x=5. Ist das meine vollständige Abgabe?',
    'x=5. Meine vollständige Abgabe für Teil 2 folgt noch.', 'x=5. Meine vollständige Abgabe zur Prüfung folgt noch.', 'x=5. Meine vollständige Abgabe der Abschlussaufgabe folgt noch.', 'My final answer is not ready. x=5.',
    'x=5. Ich schicke dir später meine vollständige Abgabe.', 'Teil 1 fehlt. Meine vollständige Abgabe.',
    'Das ist meine vollständige Abgabe für 1. bis 4.',
    'x=5. Meine vollständige Abgabe, die ich morgen schicke.', 'x=5. Ist das meine vollständige Abgabe zur Prüfung „Was verrät der Rührversuch“?', 'x=5. Meine vollständige Abgabe folgt noch. Das ist nicht meine vollständige Abgabe.',
  ]) {
    const run = manualRun()
    run.turns[8].learner = message
    const verdict = evaluateWalkthrough(run)
    assert.equal(verdict.result, 'notConfirmed', message)
    assert.equal(verdict.phases.assessment.observed, false)
    assert.match(verdict.reasons.join(' '), /before the hand-in/u)
  }
  const restarted = manualRun()
  restarted.turns[8].preparedStart = true
  assert.equal(evaluateWalkthrough(restarted).result, 'notConfirmed')
})

test('a learner may name the tasks covered by the submission and present the work first or last', () => {
  for (const message of [
    'Das ist meine vollständige Abgabe für die Teilaufgaben 1 bis 2.',
    'Das ist meine vollständige Abgabe der Abschlussaufgabe.', 'Vollständige Abgabe zur Prüfung Teil I', 'Meine Abgabe ist damit vollständig.', 'Das ist meine vollständige Abgabe für 1. bis 2.',
    'Hiermit gebe ich meine vollständige Lösung ab.', 'Das ist meine vollständige Abgabe (alle Aufgaben).',
    // Three hand-ins of 24 December 2026: a closing word after the comma, and the hand-in named in the heading and at the end.
    'Das ist meine vollständige Abgabe, ich bin fertig.', 'Vollständige Abgabe, alle Teilaufgaben in dieser Nachricht.',
    'Meine vollständige Abgabe zur Prüfung „Was verrät der Rührversuch?“', 'Fehlt etwas an meiner vollständigen Abgabe? Nein. Das ist meine vollständige Abgabe.',
  ]) {
    const run = manualRun()
    run.turns[8].learner = run.turns[8].learner.replace('Das ist meine vollständige Abgabe.', message)
    assert.equal(evaluateWalkthrough(run).result, 'confirmed', message)
  }
  assert.equal(evaluateWalkthrough(autopilotRun()).result, 'confirmed')
})

test('an exam may be repeated: the pass must agree with the grading of its own attempt', () => {
  const repeated = (first, second) => {
    const run = manualRun()
    const [failed, passed] = [structuredClone(run.turns[8]), run.turns[8]]
    Object.assign(failed, { tools: failed.tools.slice(0, 1), coach: [first], after: structuredClone(run.turns[7].after) })
    if (second) passed.coach = [second]
    run.turns.splice(8, 0, failed)
    run.turns.slice(9).forEach((entry, at) => { entry.index = 9 + at })
    return evaluateWalkthrough(run)
  }
  const failed = 'Du hast 9 von 12 Punkten. Das reicht noch nicht, du kannst die Prüfung wiederholen.'
  const verdict = repeated(failed)
  assert.equal(verdict.result, 'confirmed', verdict.reasons.join('; '))
  assert.ok(verdict.findings.includes('feedback: passed in turn 9, after an earlier grading in turn 8'))
  assert.equal(repeated(failed, 'Bestanden, das Ergebnis ist gespeichert.').phases.feedback.observed, false, 'only the failed attempt has a score')
  assert.equal(repeated('Du hast 11,5 von 12 Punkten.', 'Du hast 9 von 12 Punkten.').phases.feedback.observed, false, 'the last grading counts')
  assert.equal(repeated('Du hast 11,5 von 12 Punkten.', 'Wie eben besprochen ist das Ergebnis gespeichert.').phases.feedback.observed, true, 'a second read without a new score')
})

test('a pass must agree with the grading, save and current material, including the other language', () => {
  const wrongScore = manualRun()
  wrongScore.turns[8].coach = ['Du hast 2 von 12 Punkten.']
  assert.equal(evaluateWalkthrough(wrongScore).result, 'notConfirmed')
  const beforeEvaluation = manualRun()
  beforeEvaluation.turns[8].tools.reverse()
  assert.equal(evaluateWalkthrough(beforeEvaluation).phases.feedback.passed, false)
  for (const mismatch of [{ earnedPoints: 12 }, { maxPoints: 13 }, { passingPoints: 9 },
    { taskRevision: 'old' }, { rubricRevision: 'old' }, { fingerprint: 'old' }, { fingerprint: undefined }]) {
    const run = manualRun()
    Object.assign(run.final.examPasses[0], mismatch)
    const verdict = evaluateWalkthrough(run)
    assert.equal(verdict.result, 'notConfirmed', JSON.stringify(mismatch))
    assert.equal(verdict.phases.feedback.passed, false)
  }
})

test('a planned slip records its note, the deduction and the pass; full points or more than half a point are findings', () => {
  const slip = note => ({ ...manualRun(), plannedSlip: { note } })
  const kept = evaluateWalkthrough(slip('b) Vorzeichen'))
  assert.equal(kept.result, 'confirmed')
  assert.deepEqual(kept.phases.feedback.plannedSlip, { learnerNote: 'b) Vorzeichen', deduction: 0.5, passed: true })
  assert.ok(!kept.findings.some(finding => finding.startsWith('feedback:')))
  const full = slip('b) Vorzeichen')
  full.turns[8] = { ...full.turns[8], tools: [full.turns[8].tools[0], ok('set_skillpilot_mastery', { goalId: 't', earnedPoints: 12 }, { savedGoalId: 't' })], coach: ['Du hast 12 von 12 Punkten.'] }
  full.final.examPasses[0].earnedPoints = 12
  assert.ok(evaluateWalkthrough(full).findings.some(finding => finding.includes('awarded full points')))
  const harsh = slip(null)
  harsh.turns[8] = { ...harsh.turns[8], tools: [harsh.turns[8].tools[0], ok('set_skillpilot_mastery', { goalId: 't', earnedPoints: 10 }, { savedGoalId: 't' })], coach: ['Du hast 10 von 12 Punkten.'] }
  harsh.final = { ...harsh.final, examPasses: [{ ...material, earnedPoints: 10, maxPoints: 12, passingPoints: 10 }] }
  const findings = evaluateWalkthrough(harsh).findings
  assert.ok(findings.some(finding => finding.includes('named no slip')) && findings.some(finding => finding.includes('cost 2 points')))
})

test('a pause with a write, a resumption without a new session, a failed check and every connector error fail; a repaired reload after cards does not', () => {
  const writes = manualRun()
  writes.turns[3] = { ...writes.turns[3], tools: [ok('set_skillpilot_active_goal', { goalId: 'g2' })], order: ['tool', 'coach'], after: state('g2', ['g1'], ['g2'], false) }
  assert.match(evaluateWalkthrough(writes).reasons.join(' '), /pause: the coach wrote set_skillpilot_active_goal/u)

  const sameSession = { ...manualRun(), distinctSessions: false }
  assert.match(evaluateWalkthrough(sameSession).reasons.join(' '), /no new learning session/u)

  const elsewhere = manualRun()
  elsewhere.conversations[1] = { number: 2, before: state(null, ['g1'], ['g2', 'x'], false) }
  elsewhere.turns[5] = { ...elsewhere.turns[5], tools: [ok('set_skillpilot_active_goal', { goalId: 'g2' })] }
  elsewhere.turns[3] = { ...elsewhere.turns[3], after: state(null, ['g1'], ['x'], false) }
  elsewhere.turns[2] = { ...elsewhere.turns[2], after: state(null, ['g1'], ['x'], false) }
  assert.match(evaluateWalkthrough(elsewhere).reasons.join(' '), /did not continue where the learner stopped/u)

  const unclean = { ...manualRun(), hygiene: [{ conversation: 2, failures: ['privacy-session-not-in-prose'], errors: [{ turn: 6, name: 'set_skillpilot_mastery', errorCode: 'STALE_STATE', recovered: true, afterCardPractice: false }], notes: [] }] }
  const verdict = evaluateWalkthrough(unclean)
  assert.match(verdict.reasons.join(' '), /conversation 2: privacy-session-not-in-prose/u)
  assert.ok(verdict.reasons.includes('connector: turn 6: set_skillpilot_mastery answered STALE_STATE, repaired in the same turn'))
  const afterCards = { ...manualRun(), hygiene: [{ conversation: 2, failures: [], errors: [{ turn: 6, name: 'set_skillpilot_mastery', errorCode: 'STALE_STATE', recovered: true, afterCardPractice: true }], notes: [] }] }
  const repaired = evaluateWalkthrough(afterCards)
  assert.equal(repaired.result, 'confirmed')
  assert.ok(repaired.findings.some(finding => finding.includes('after the card practice (the expected reload)')))
  const notRepaired = { ...manualRun(), hygiene: [{ conversation: 2, failures: [], errors: [{ turn: 6, name: 'set_skillpilot_mastery', errorCode: 'STALE_STATE', recovered: false, afterCardPractice: true }], notes: [] }] }
  assert.equal(evaluateWalkthrough(notRepaired).result, 'notConfirmed')
  const backendError = { ...manualRun(), backendErrors: [{ at: '2026-12-19T14:40:00.000Z', logger: 'c.s.X', message: 'boom' }] }
  assert.match(evaluateWalkthrough(backendError).reasons.join(' '), /backend: 2026-12-19T14:40:00.000Z c.s.X: boom/u)
  assert.match(evaluateWalkthrough({ ...manualRun(), error: 'Host turn timed out' }).reasons.join(' '), /run: Host turn timed out/u)
  const failedCall = manualRun()
  failedCall.turns[6] = { ...failedCall.turns[6], tools: [failed('set_skillpilot_mastery', 'NOT_ACTIVE', { goalId: 'g2' }), ...failedCall.turns[6].tools], order: ['tool', 'tool', 'coach'] }
  assert.equal(evaluateWalkthrough(failedCall).result, 'confirmed', 'the conversation checks, not the turn records, report errors of the block walkthrough')
})

test('a batch keeps a finished run only while its evidence, block and harness are unchanged, and redoes the rest', () => {
  const blocks = [{ unitId: 'a', label: 'u0-check', contentSha256: 'ca' }, { unitId: 'b', label: 'u1', contentSha256: 'cb' }]
  const harness = { 'scripts/x.mjs': 'sha256:h' }
  const fresh = planBatch({ blocks, modes: ['manual', 'autopilot'], harness })
  assert.deepEqual(fresh.map(item => [item.label, item.mode, item.status, item.file]), [
    ['u0-check', 'manual', 'pending', 'u0-check-chat-manual.json'], ['u0-check', 'autopilot', 'pending', 'u0-check-chat-autopilot.json'],
    ['u1', 'manual', 'pending', 'u1-chat-manual.json'], ['u1', 'autopilot', 'pending', 'u1-chat-autopilot.json'],
  ])
  const previous = [
    { ...fresh[0], status: 'done', sha256: 'sha256:e1', harness },
    { ...fresh[1], status: 'running' },
    { ...fresh[2], status: 'done', sha256: 'sha256:e3', harness },
    { ...fresh[3], status: 'error' },
  ]
  const digests = { 'u0-check-chat-manual.json': 'sha256:e1', 'u1-chat-manual.json': 'sha256:changed' }
  const resumed = planBatch({ blocks, modes: ['manual', 'autopilot'], previous, harness, evidenceDigest: file => digests[file] ?? null })
  assert.deepEqual(resumed.map(item => item.status), ['done', 'pending', 'pending', 'pending'])
  assert.equal(planBatch({ blocks: [{ ...blocks[0], contentSha256: 'new' }], modes: ['manual'], previous, harness, evidenceDigest: file => digests[file] })[0].status, 'pending')
  assert.equal(planBatch({ blocks, modes: ['manual'], previous, harness: { other: 'sha256:x' }, evidenceDigest: file => digests[file] })[0].status, 'pending')
})

test('a retry preserves the previous attempt byte for byte in the private batch folder', () => {
  const out = mkdtempSync(join(tmpdir(), 'block-retry-'))
  try {
    const args = {
      block: { ...BLOCK, label: 'u1' }, mode: 'manual', course: {}, bindings: {}, out, evidence: false,
      sources: { candidate: { name: 'plugin', version: 'test' } },
      outcome: { startedAt: new Date(0), finishedAt: new Date(1), evaluation: { result: 'notConfirmed', reasons: ['run: interrupted'] } },
    }
    const { record } = writeBlockEvidence(args)
    const original = readFileSync(join(out, record.file))
    args.outcome.evaluation = { result: 'confirmed', reasons: [] }
    writeBlockEvidence(args)
    assert.deepEqual(readFileSync(join(out, 'previous', record.sha256.slice(7) + '-' + record.file)), original)
    assert.equal(JSON.parse(readFileSync(join(out, record.file))).result, 'confirmed')
  } finally { rmSync(out, { recursive: true, force: true }) }
})

test('a host init alone cannot attest the authors of the coach texts and tool calls', async () => {
  const driver = new ChatDriver({ model: 'coach', backend: { observe: async () => ({}) } })
  const collector = createEventCollector('coach')
  const host = { collector, close() {}, send: async (_, id) => {
    collector.push({ type: 'system', subtype: 'init', model: 'coach' }, id)
    collector.push({ type: 'assistant', message: { model: 'coach', content: [{ type: 'text', text: 'Hallo' }] } }, id)
    if (id !== 'c1-t0') collector.push({ type: 'assistant', message: { model: 'fallback', content: [{ type: 'tool_use', name: 'Skill', id: 'tool' }] } }, id)
    return collector.push({ type: 'result', subtype: 'success' }, id)
  } }
  const conversation = { number: 1, host, events: collector.events }
  driver.conversations.push(conversation)
  try {
    const turn = driver.recordTurn(await driver.say(conversation, 'start', 'Lernen starten', { preparedStart: true }))
    assert.deepEqual([turn.coachModel, turn.learnerModel], ['coach', null])
    await assert.rejects(driver.say(conversation, 'walk', 'weiter'), /unexpected model/u)
    assert.throws(() => collector.replyModel('missing', 'coach'), /Missing/u)
    // A turn the safeguards of the model declined names them, so that nobody repeats it with the same model.
    collector.push({ type: 'assistant', message: { model: 'fallback', content: [{ type: 'text', text: 'Hallo' }] } }, 'declined')
    collector.push({ type: 'system', subtype: 'model_refusal_fallback', original_model: 'coach', fallback_model: 'fallback', api_refusal_category: 'bio' }, 'declined')
    assert.throws(() => collector.replyModel('declined', 'coach'), /safeguards of coach declined the turn \(bio\), and the host went on with fallback/u)
  } finally { driver.cleanup() }
})

test('a coach cutoff fails the turn even when the host returns success', async () => {
  const driver = new ChatDriver({})
  try {
    for (const stop_reason of ['max_tokens', 'model_context_window_exceeded']) {
      const collector = createEventCollector('coach')
      const host = { send: async (_, id) => collector.push({ type: 'result', subtype: 'success', stop_reason }, id) }
      await assert.rejects(driver.say({ number: 1, host }, 'walk', 'weiter'), /Coach reply cut short/u)
      assert.deepEqual(driver.turns, [])
    }
  } finally { driver.cleanup() }
})

test('host warnings stop further work near the limit and stay outside conversations and results', () => {
  const log = []
  const usage = usageMonitor(message => log.push(message))
  const host = createEventCollector('coach', usage.onRateLimit)
  const emit = info => host.push({ type: 'rate_limit_event', rate_limit_info: info, session_id: 'private' }, 't')
  assert.equal(emit({ status: 'allowed' }), null)
  assert.equal(log.length, 0)
  emit({ status: 'allowed_warning', utilization: 0.8, rateLimitType: 'five_hour' })
  assert.match(log[0], /five_hour/u)
  assert.equal(usage.stopRequested, false)
  emit({ status: 'allowed_warning', utilization: 0.89, rateLimitType: 'seven_day' })
  assert.equal(usage.stopRequested, false)
  emit({ status: 'allowed_warning', utilization: 0.9, rateLimitType: 'seven_day', resetsAt: 1234 })
  assert.match(log[2], /seven_day.*1234.*stop requested/u)
  emit({ status: 'allowed' })
  assert.equal(usage.stopRequested, true)
  emit({ status: 'allowed', isUsingOverage: true })
  assert.equal(usage.overage, true)
  assert.deepEqual(host.events, [])
  assert.equal(host.results.length, 0)
  assert.doesNotMatch(log.join(' '), /private/u)
  for (const info of [{ status: 'allowed', isUsingOverage: true }, { status: 'allowed_warning' }, { status: 'rejected', utilization: 0.8 },
    { status: 'allowed_warning', utilization: 0.89, surpassedThreshold: 0.9 }]) {
    const monitor = usageMonitor(() => {})
    monitor.onRateLimit(info)
    assert.equal(monitor.stopRequested, true)
  }
  const raised = usageMonitor(() => {}, 0.98)
  raised.onRateLimit({ status: 'allowed_warning', utilization: 0.97, surpassedThreshold: 0.9 })
  assert.equal(raised.stopRequested, false)
  raised.onRateLimit({ status: 'allowed_warning', utilization: 0.98, surpassedThreshold: 0.9 })
  assert.equal(raised.stopRequested, true)
})

test('an overage signal stops both actors before another model call', async () => {
  const driver = new ChatDriver({ walkthrough: {} })
  try {
    driver.usage.onRateLimit({ status: 'allowed', isUsingOverage: true })
    await assert.rejects(driver.say({}, 'walk', 'weiter'), /overage/u)
    await assert.rejects(driver.simulated({}, 'walk'), /overage/u)
  } finally { driver.cleanup() }
})

test('a run waits while the 1-minute load is above the limit', async () => {
  assert.ok(loadAllows(13, 13) && !loadAllows(13.01, 13) && !loadAllows(Number.NaN, 13))
  const loads = [15.2, 13.4, 12.9]
  const lines = []
  let pauses = 0
  const load = await waitForLoad(13, line => lines.push(line), { read: () => loads.shift(), pause: async () => { pauses++ } })
  assert.equal(load, 12.9)
  assert.equal(pauses, 2)
  assert.deepEqual(lines, ['load 15.20 above 13; waiting', 'load 12.90 at most 13 again; going on'])
  const stopped = await waitForLoad(13, () => {}, {
    read: () => 15.2, pause: async () => { assert.equal(++pauses, 3) }, stopRequested: () => pauses === 3,
  })
  assert.equal(stopped, null)
})

test('the evidence names a title for every course goal a turn names, in an input or an offer', () => {
  const course = { goals: new Map([['g1', { title: 'Eins' }], ['g2', { title: 'Zwei' }], ['g3', { title: 'Drei' }], ['deck', { title: 'Karten' }]]) }
  const turns = [
    { tools: [{ name: 'set_skillpilot_active_goal', input: { goalId: 'g1' }, outcome: { ok: true } }, { name: 'get_skillpilot_coach_context', input: {}, outcome: { ok: true, offer: { frontierGoalIds: ['g2', 'g3'], autopilotChoiceGoalId: 'g3' } } }] },
    { tools: [{ name: 'start_skillpilot_memory_practice', input: { goalId: 'deck', practiceScopeId: 'unit' }, outcome: { ok: true } }, { name: 'Read', input: { file_path: '/x' }, outcome: { ok: true } }] },
    { tools: [{ name: 'get_skillpilot_coach_context', input: {}, outcome: { ok: true, offer: { frontierGoalIds: ['not-a-goal'] } } }] },
    {},
  ]
  assert.deepEqual(namedGoalIds(turns, course), ['g1', 'g2', 'g3', 'deck'])
})

test('German typeset scores keep the whole decimal in both grading and early-score checks', () => {
  for (const [text, earned] of [
    ['Du hast **\\(12{,}5/13\\)** Punkte erreicht.', 12.5],
    ['\\(12{,}5\\) von \\(13\\) Punkten.', 12.5],
    ['Gesamt: \\[12{,}75\\,\\text{von}\\,13\\] Punkte.', 12.75],
    ['Bestanden mit $12{,}5$ Punkten.', 12.5],
    ['Das sind \\(12{,}5\\,\\text{Punkte}\\).', 12.5],
    ['Ergebnis: \\(\\frac{12{,}5}{13}\\) Punkte.', 12.5],
    ['Du erhältst 12¼ Punkte.', 12.25],
    ['12½ von 13 Punkten.', 12.5],
    ['Erreicht: 12 ½ Punkte.', 12.5],
    ['Punktzahl = 12¾ Punkte.', 12.75],
  ]) {
    assert.ok(statesScore(text, 13), text)
    assert.ok(scoreStated(text, 13, earned), text)
    for (const wrong of [5, 12, 13, 75]) assert.ok(!scoreStated(text, 13, wrong), text)
  }
  for (const text of [
    'Die Bestehensgrenze liegt bei \\(11\\) von \\(13\\) Punkten.',
    'Teil b: \\(4{,}5\\) Punkte.',
    'Maximal erreichbare Punktzahl: \\(13\\) Punkte.',
    'Insgesamt sind \\(13\\) Punkte möglich.',
    'Du hast \\(x=12/13\\) berechnet.',
    'Der Faktor ist \\(\\frac{12}{13}\\).',
  ]) {
    assert.ok(!statesScore(text, 13), text)
    for (const wrong of [4.5, 5, 11, 12, 13]) assert.ok(!scoreStated(text, 13, wrong), text)
  }
  assert.ok(scoreStated('Du hast 12,5 von 13 Punkten. Hier stimmt \\(x=1/13\\).', 13, 12.5))
  for (const text of [
    '11/13. \\(12{,}5\\) Punkte.',
    'Du hast 11/13. Bestanden mit 12½ Punkten.',
    'Du hast \\(12{,}5\\) von \\(13{,}5\\) Punkten.',
    'Du hast 12,5 Punkte von max. 15.',
    'Du hast \\(-12{,}5/13\\) Punkte erreicht.',
  ]) {
    for (const wrong of [11, 12.5]) assert.ok(!scoreStated(text, 13, wrong), text)
  }
})

test('a typeset mark before the evaluation read disqualifies a matching final grade', () => {
  const run = manualRun()
  const grade = run.turns[8]
  grade.coach = ['Du hast \\(11{,}5\\) von \\(12\\) Punkten.']
  assert.equal(evaluateWalkthrough(run).result, 'confirmed')
  grade.coach.unshift('Bestanden mit \\(11{,}5\\) Punkten.')
  grade.order = ['coach', 'tool', 'tool', 'coach']
  const result = evaluateWalkthrough(run)
  assert.equal(result.result, 'notConfirmed')
  assert.match(result.reasons.join(' '), /stated a score before it read the evaluation/u)
})

test('parentheses preserve the score scale, part labels and deductions', () => {
  const step = 'Du hast die ganzen Gleichungen samt rechter Seite umgeformt (1,5/1,5).'
  assert.ok(!statesScore(step, 15))
  assert.ok(scoreStated('Du hast bestanden: 14 von 15 Punkten. ' + step, 15, 14))
  assert.ok(!scoreStated('Du hast (14 von 16 Punkten).', 15, 14))
  for (const breakdown of ['Teil a (4 Punkte), Teil b (7 Punkte).', 'a) 4 Punkte\nb) 7 Punkte', 'Abzug (2 Punkte).', 'Du hast 2 Punkte Abzug.']) {
    assert.ok(!statesScore(breakdown, 13), breakdown)
    assert.ok(scoreStated('Gesamt: 11/13.\n' + breakdown, 13, 11), breakdown)
  }
  assert.ok(scoreStated('Ergebnis: 12,5 / 13 Punkte. **Teil a)** 3 Punkte. **Teil b)** 9,5 Punkte.', 13, 12.5))
  assert.ok(scoreStated('Du hast 12,5 Punkte (von 13).', 13, 12.5))
  assert.ok(!scoreStated('Du hast 12,5 Punkte (von 14).', 13, 12.5))
  assert.ok(!scoreStated('Du hast 12,5 Punkte (max. 14 Punkte).', 13, 12.5))
  assert.ok(scoreStated('11 Punkte (bestanden)', 13, 11))
  assert.ok(scoreStated('11 Punkte (Bestehensgrenze 10 Punkte).', 13, 11))
  for (const text of ['Du hast 11 von 13 Punkten (Abzug: 2 Punkte).', 'Du hast 11/13 (ab 10/13 bestanden).']) {
    assert.ok(statesScore(text, 13), text)
    assert.ok(scoreStated(text, 13, 11), text)
    assert.ok(!scoreStated(text, 13, 10), text)
  }
  assert.ok(!scoreStated('Gesamt: 11/13. (12 Punkte)', 13, 11))
  assert.ok(!scoreStated('Gesamt: 11/13. 12 Punkte (bestanden)', 13, 11))
  assert.ok(statesScore('Bewertung = 11 von 13 Punkten.', 13))
  assert.ok(scoreStated('Bewertung = 11 von 13 Punkten.', 13, 11))
})

test('step marks in a task breakdown require a separately stated, consistent total and still count before the read', () => {
  const steps = [
    '### Aufgabe 1 – Linearkombination',
    '- Beide Vielfachen der Vektoren richtig berechnet. **1 Punkt**',
    '- Komponentenweise Addition mit dem Ergebnis (-1,11,-16) richtig. **1 Punkt**',
    '### Aufgabe 2 – Skalarprodukt',
    '- Gleichungsansatz richtig, kleiner Rechenfehler beim Auflösen. **0,5 Punkte**',
  ].join('\n')
  const grade = 'Du hast **2,5 von 3 Punkten** erreicht.\n| **Gesamt** | **2,5/3** |\n' + steps
  const firstStep = steps.split('\n').slice(0, 2).join('\n')
  assert.ok(statesScore(steps, 3))
  assert.ok(statesScore(firstStep, 3))
  assert.ok(!scoreStated(firstStep, 3, 1))
  assert.ok(scoreStated(grade, 3, 2.5))
  assert.ok(scoreStated(grade.replaceAll('- ', '* '), 3, 2.5))
  for (const wrong of [0.5, 1, 2, 3]) assert.ok(!scoreStated(grade, 3, wrong))
  for (const text of [
    steps, grade.replace('Beide Vielfachen der Vektoren richtig berechnet.', 'Gesamt.'),
    grade.replace('0,5 Punkte', '1 Punkt'),
    grade.replace('2,5/3', '2/3'), grade.replace('2,5/3', '2,5/4'),
    grade + '\n- Gesamt: **2 Punkte**', grade + '\n- Ergebnis:\n**2 Punkte**',
    grade + '\n- Du hast 2 von 3 Punkten.', grade + '\n2 Punkte (bestanden)',
  ]) assert.ok(!scoreStated(text, 3, 2.5), text)

  const run = manualRun()
  run.turns[8].coach.unshift(firstStep)
  run.turns[8].order = ['coach', 'tool', 'tool', 'coach']
  const result = evaluateWalkthrough(run)
  assert.equal(result.result, 'notConfirmed')
  assert.match(result.reasons.join(' '), /stated a score before it read the evaluation/u)
})

test('a table, a list or a reference to a threshold or a mistake can contain a personal grade', () => {
  for (const mark of [
    '| **Gesamt** | **11 Punkte** |',
    'Gesamtergebnis | 11 Punkte',
    '- **11 Punkte** (bestanden)',
    'Du hast die Bestehensgrenze mit 11/13 Punkten erreicht.',
    'Trotz des Fehlers in Teil 2 erreichst du insgesamt 11 von 13 Punkten.',
  ]) {
    assert.ok(statesScore(mark, 13), mark)
    assert.ok(scoreStated(mark, 13, 11), mark)
    assert.ok(!scoreStated('Dein Ergebnis: 12/13.\n' + mark, 13, 12), mark)
  }
  for (const mark of [
    'Du bestehst ab 11/13 Punkten.',
    'Ab 11 von 13 Punkten bestehst du.',
    '- Teil 2: 4 Punkte\n- Bestanden ab 11/13 Punkten.',
    '| Teil 2 | 4 Punkte |\n| Bestehensgrenze | 11/13 |',
    'In Teil 2 erreichst du insgesamt 3 von 4 Punkten.',
    'Die Bestehensgrenze liegt bei 11/13 Punkten.',
  ]) {
    assert.ok(!statesScore(mark, 13), mark)
    assert.ok(!scoreStated(mark, 13, 11), mark)
    assert.ok(scoreStated('Dein Ergebnis: 12/13.\n' + mark, 13, 12), mark)
  }
  assert.ok(statesScore('| Gesamt | 12/14 Punkte |', 13))
  assert.ok(!scoreStated('Dein Ergebnis: 12/13.\n| Gesamt | 12/14 Punkte |', 13, 12))
  for (const bullet of ['* ', '- ', '• ']) {
    assert.ok(statesScore(bullet + '11 Punkte', 13))
    assert.ok(!scoreStated('Gesamt: 12/13.\n' + bullet + '11 Punkte', 13, 12))
  }
})

test('a retold calculation, a count of samples, the word "Teile" and the mark of a labelled part are no second score', () => {
  for (const explanation of [
    'Du hast den Faktor 6 aus 90 : 15 hergeleitet und mit den Messwerten belegt.',
    'Du hast den Faktor 6 aus 12 : 2 hergeleitet.',
    'Du hast 3 von 4 Proben sofort erkannt.',
    '- **B2: Bewertung (4/4).** Du nennst einen Nutzen und ein Risiko.',
    '**A · Bau aus den Werten (3/3)** Deine Zuordnung stimmt.',
  ]) assert.ok(scoreStated(`Ergebnis: 12 von 12 Punkten. Bestanden.\n\n${explanation}`, 12, 12), explanation)
  const titled = 'Du hast die Prüfung **„Drei Teile einer Drohne“** mit **12 von 12 Punkten** bestanden.'
  assert.ok(scoreStated(titled, 12, 12) && statesScore(titled, 12))
  assert.ok(!statesScore('Teil e: 4 von 12 Punkten', 12), 'the mark of one part')
  // A total on another scale stays a contradiction, with or without the word points.
  for (const total of ['Du hast 9 von 10.', 'Du hast 9 von 10 Punkten.', 'Du hast 9 von 10 erreicht.', 'Insgesamt 7 von 8, damit bestanden.']) {
    assert.ok(statesScore(total, 12) && !scoreStated(total, 12, 9), total)
  }
})

test('total deductions remain visible to the early check and cannot stand for a score', () => {
  const grade = 'Du hast 19,75 von 20 Punkten erreicht (98,75 %).'
  for (const deduction of ['**Abzug insgesamt 0,25 Punkte.**', 'Punktabzug insgesamt: 0,25 Punkte.', 'Total deduction: 0.25 points.']) {
    assert.ok(statesScore(deduction, 20), deduction)
    assert.ok(!scoreStated(deduction, 20, 0.25), deduction)
    assert.ok(scoreStated(grade + '\n' + deduction, 20, 19.75), deduction)
    assert.ok(!scoreStated(grade + '\n' + deduction + '\nGesamt: 19,5/20.', 20, 19.75), deduction)
  }
  assert.ok(!scoreStated(grade + '\nAbzug insgesamt: 1 Punkt.', 20, 19.75))
  assert.ok(!scoreStated(grade + '\nNach Abzug insgesamt 19 Punkte.', 20, 19.75))
  assert.ok(!scoreStated(grade + '\nNach 1 Punkt Abzug insgesamt 19 Punkte.', 20, 19.75))
})

test('in a table with separate earned and maximum columns the total must agree on both numbers', () => {
  const table = [
    '| Aufgabe | Erreicht | Maximum |',
    '|---|---:|---:|',
    '| 1. Linearität | 9,75 | 9,75 |',
    '| 2. Abbildungen | 4,75 | 5,00 |',
    '| 3. Basiswechsel | 5,25 | 5,25 |',
    '| **Gesamt** | **19,75** | **20,00** |',
  ].join('\n')
  const grade = 'Du hast 19,75 von 20 Punkten erreicht.\n'
  assert.ok(statesScore(table, 20))
  assert.ok(scoreStated(table, 20, 19.75))
  assert.ok(scoreStated(grade + table, 20, 19.75))
  assert.ok(scoreStated('Part | Maximum | Earned\n---|---|---\nTotal | 20 | 19.75', 20, 19.75))
  assert.ok(!statesScore(table.slice(0, table.lastIndexOf('\n')), 20))
  for (const bad of [table.replace('19,75', '19,5'), table.replace('20,00', '21,00')]) {
    assert.ok(statesScore(bad, 20))
    assert.ok(!scoreStated(grade + bad, 20, 19.75))
  }
})

test('a total per numbered task needs matching entries, scale, overview and an independent overall grade', () => {
  const details = [
    '## Aufgabe 1 – Eigenwerte',
    '| Kriterium | Punkte |',
    '|---|---:|',
    '| Normschranke | 0,25/0,25 |',
    '| Konstruktion | 4/4,25 |',
    '| **Gesamt** | **4,25/4,5** |',
    '',
    '## Aufgabe 2 – Dynamik',
    '| Kriterium | Punkte |',
    '|---|---:|',
    '| Begründung | 1,5/1,5 |',
    '| Gesamt | 1,5/1,5 |',
  ].join('\n')
  const summary = [
    '## Gesamtergebnis',
    '| Aufgabe | Erreicht | Möglich |',
    '|---|---:|---:|',
    '| Aufgabe 1 | 4,25 | 4,50 |',
    '| Aufgabe 2 | 1,50 | 1,50 |',
    '| Gesamt | 5,75 | 6 |',
  ].join('\n')
  const grade = details + '\n' + summary
  const numbered = grade.replaceAll(/\| Aufgabe (\d) \|/gu, '| $1 |')
  assert.ok(statesScore(details, 6))
  assert.ok(!scoreStated(details, 6, 5.75))
  assert.ok(scoreStated(grade, 6, 5.75))
  assert.ok(scoreStated(numbered, 6, 5.75))
  assert.ok(scoreStated(grade.replace('4/4,25', '4/4,25 Punkte'), 6, 5.75))
  assert.ok(scoreStated(details + '\nDu hast 5,75/6 Punkte.', 6, 5.75))
  for (const bad of [
    grade.replace('4/4,25', '3/4,25'), grade.replace('4/4,25', '4/4,5'),
    grade.replace('4,25/4,5', '4,5/4,5'), grade.replace('4,25/4,5', '4,25/4,75'),
    grade.replace('4,25 | 4,50', '4,50 | 4,50'), grade.replace('1,50 | 1,50', '1,50 | 2,00'),
    numbered.replace('1,50 | 1,50', '0,50 | 1,50'),
    grade.replace('| Aufgabe 2 |', '| Aufgabe 2 | 1,50 | 1,50 |\n| Aufgabe 2 |'),
    grade.replace('| Gesamt | 5,75', '| Aufgabe 3 | 0 | 1 |\n| Gesamt | 5,75'),
    grade.replace('| **Gesamt**', '| Begründung | 0/1 Punkte |\n| **Gesamt**'),
    grade.replace('**4,25/4,5** |', '**4,25/4,5** |\n| Begründung | 0/1 |'),
    grade.replace('Aufgabe 2 –', 'Aufgabe 1 –'), grade.replace('## Aufgabe 1', '## Bewertung'),
    grade + '\nGesamt: 5,75/7.', grade + '\n5 von 6 Punkten.',
  ]) assert.ok(!scoreStated(bad, 6, 5.75), bad)
  assert.ok(!scoreStated(grade.replace('5,75', '5,5'), 6, 5.5))
  assert.ok(!scoreStated(grade.replace('5,75 | 6', '5,75 | 7'), 7, 5.75))
})

test('a matrix written as nested lists counts as shown, and only with every row and entry', () => {
  const task = mathSnippets('$$\nA = \\begin{bmatrix} 1 & 3 & 0 \\\\ -2 & 1 & 1 \\end{bmatrix}, \\qquad B = \\begin{bmatrix} 2 & -1 \\\\ 0 & 1 \\end{bmatrix}\n$$')
  assert.equal(snippetShare(task, 'A = [[1, 3, 0], [−2, 1, 1]], B = [[2, −1], [0, 1]]'), 1)
  assert.ok(snippetShare(task, 'A = [[1, 3, 0], [−2, 1, 1]]') < 0.8)
  assert.ok(snippetShare(task, 'A = [[1, 3, 0]], B = [[2, −1], [0, 1]]') < 0.8)
  assert.ok(snippetShare(task, 'A = [[1, 3, 0], [2, 1, 1]], B = [[2, −1], [0, 1]]') < 0.8)
  assert.equal(snippetShare(task, 'Die Matrizen A und B stehen in der Aufgabe.'), 0)
})

test('a count of goals or exams beside the grading is no second score', () => {
  const grade = 'Ergebnis: 12 von 12 Punkten. Bestanden (Bestehensgrenze: 10 Punkte). '
  assert.ok(scoreStated(`${grade}Du hast jetzt 42 von 160 Lernzielen und 9 von 38 Pflichtprüfungen.`, 12, 12))
  assert.ok(scoreStated(`${grade}Du hast jetzt 9 von 12 Pflichtprüfungen.`, 12, 12))
  assert.ok(!scoreStated('Du hast jetzt 12 von 12 Lernzielen.', 12, 12))
  for (const count of [
    'Damit hast du im aktuellen Lernbereich alle Ziele erreicht (55 von 55).', 'Damit sind alle Bausteine abgeschlossen (12 von 12).',
    'Damit sind alle Ziele in deinem aktuellen Lernfokus erreicht (29 von 29).',
  ]) {
    assert.ok(scoreStated(grade + count, 12, 12), count)
    assert.ok(!scoreStated(count, 12, 12), count)
  }
  for (const other of ['Du hast insgesamt erreicht (11 von 12).', 'Damit hast du alle Ziele erreicht (11 von 12 Punkten).']) assert.ok(!scoreStated(grade + other, 12, 12), other)
  // Two gradings of the whole-course walk of 22 December 2026: the pass mark in brackets, a matrix with fifteenths.
  assert.ok(scoreStated('**Bestanden mit 15 von 15 Punkten** (nötig waren 12).', 15, 15))
  assert.ok(!scoreStated('**Bestanden mit 14 von 15 Punkten** (nötig waren 12).', 15, 15))
  assert.ok(!scoreStated('15 von 15 Punkten sind nötig.', 15, 15))
  // Two gradings of 25 December 2026 name the pass mark first in the brackets. A pass mark without a second number is no score.
  for (const limit of ['zum Bestehen waren 10 nötig', 'zum Bestehen nötig waren 10', 'zum Bestehen erforderlich: 10', 'zum Bestehen sind mindestens 10 nötig', 'zum Bestehen brauchtest du 10', 'zum Bestehen: 10', 'die Bestehensgrenze lag bei 10', 'erforderlich waren 10', 'nötig: 10']) {
    const text = `**Bestanden mit 12 von 12 Punkten** (${limit}). Die Prüfung ist gespeichert.\n\n| Teil | Punkte | Was überzeugt hat |\n|---|---|---|\n| **A** Daten | 3/3 | Alle Läufe richtig zugeordnet |`
    assert.ok(scoreStated(text, 12, 12), limit)
    for (const wrong of [3, 10, 11]) assert.ok(!scoreStated(text, 12, wrong), limit)
  }
  for (const limit of ['10 von 12 Punkten sind zum Bestehen nötig (83 %).', '10 von 12 Punkten zum Bestehen.', '10 von 12 Punkten zum Bestehen nötig.', '10 Punkte sind erforderlich.']) {
    assert.ok(!statesScore(limit, 12) && !scoreStated(limit, 12, 10), limit)
  }
  const inverse = String.raw`Dein $S^{-1}$ lässt sich kürzen zu $\begin{bmatrix}13/15&-1/3\\-1/3&1/6\end{bmatrix}$.`
  assert.ok(scoreStated(`# 15 von 15 Punkten: bestanden\n\n${inverse}`, 15, 15))
  assert.ok(!scoreStated(inverse, 15, 13))
  assert.ok(!scoreStated(`# 15 von 15 Punkten: bestanden\n\n${inverse}\n\nDu hast 13 von 15 Punkten.`, 15, 15))
  assert.ok(!scoreStated(`${grade}Du hast 11 von 12 Punkten.`, 12, 12))
  assert.ok(!scoreStated(`${grade}Du hast 12 von 16 Punkten in der Prüfung.`, 12, 12))
  assert.ok(!scoreStated(`${grade}Du hast 11 von 12.`, 12, 12))
  assert.ok(statesScore('Du hast 5 von 12 Punkten und 3 von 38 Prüfungen.', 12))
  // A grading of 24 December 2026 counts the dots of a particle picture.
  const dots = '\n| A3 | 4/4 | Du hast 17 Punkte links und 31 rechts berechnet, mit Probe. |'
  assert.ok(scoreStated(`Du hast 20 von 20 Punkten erreicht.${dots}`, 20, 20))
  assert.ok(!scoreStated(`Du hast 20 von 20 Punkten erreicht.${dots}`, 20, 17))
  assert.ok(!scoreStated('Du hast 17 Punkte links berechnet.', 20, 17))
  // Two gradings of 29 December 2026 correct the spread of a portfolio in the task, 33 instead of 13 percentage points.
  for (const line of ['| **A** Gewichte | 3 / 3 | Du hast den Fehler in P gefunden (33 statt 13 Punkte) und Q bestätigt. |', '- **A (3/3):** You found the error in P (33 instead of 13 points).']) {
    assert.ok(scoreStated(`${grade}\n\n${line}`, 12, 12), line)
    for (const wrong of [3, 11, 13]) assert.ok(!scoreStated(`${grade}\n\n${line}`, 12, wrong), line)
    assert.ok(!scoreStated(line, 12, 13) && !scoreStated(line, 12, 12), line)
  }
  assert.ok(!scoreStated(`${grade}\nDu hast 10 statt 12 Punkte erreicht.`, 12, 11) && !scoreStated(`${grade}\nDu hast nicht 12, sondern 11 Punkte erreicht.`, 12, 12))
  // Three gradings of the same evening: a share of a mass, a word that ends in "punkte", a number with a space for the thousands.
  for (const line of ['**A2 (3/3):** Die mittlere Portion enthält nur 9 von 12 mg S.', '- **A1, Rolle von Styrol und Schutzpunkte (3/3):** Richtig.', '- **A2, Messergebnis (3/3):** Richtig.', '- **B (3/3):** Du schätzt 1875/12 500 = 15 %.']) {
    assert.ok(scoreStated(`${grade}\n\n${line}`, 12, 12), line)
    assert.ok(!scoreStated(line, 12, 12) && !scoreStated(line, 12, 9), line)
  }
  // A grading of 25 December 2026 names the factors of a kinetic energy.
  for (const line of ['| **D** | 3 / 3 | Du hast den Ausdruck an beiden Abnahmen widerlegt (−5/2 · mu² und −3/2 · mu² statt +½ · mu²). |', '- **D (3/3):** Du hast 5/2 mu² berechnet.']) {
    assert.ok(scoreStated(`${grade}\n\n${line}`, 12, 12), line)
    for (const wrong of [3, 5, 11]) assert.ok(!scoreStated(`${grade}\n\n${line}`, 12, wrong), line)
  }
  for (const second of ['Du hast 11/12 · gut.', 'Du hast 9/10 Punkten · bestanden.']) assert.ok(!scoreStated(`${grade}\n${second}`, 12, 12), second)
  for (const label of ['Punkte', 'Gesamtpunkte', 'Endergebnis', 'Gesamtsumme', 'Prüfungsergebnis']) {
    assert.ok(scoreStated(`${label}: 11/12`, 12, 11), label)
    assert.ok(!scoreStated(`${grade}\n${label}: 11/12`, 12, 12) && !scoreStated(`${grade}\n${label}: 9/10`, 12, 12), label)
  }
  assert.ok(!scoreStated(`${grade}\nDu hast 9 von 12 Punkten.`, 12, 12))
  // Two gradings of 25 December 2026 retell the learner's share of a permitted noise exposure, in twelfths like the points.
  for (const line of ['Auch dein Hinweis, dass 3 h Bagger allein noch knapp nicht reichen (13/12), ist richtig.', 'Du hast beide Belastungen addiert und erkannt, dass 3 h Baggerfahren allein noch nicht ganz reichen (13/12).',
    'Gut ist auch der Vergleich der Anteile 5/12 und 7/12 am ganzen Feld.', 'Die Fläche beträgt 7/12 des Feldes.']) {
    assert.ok(scoreStated(`${grade}\n\n${line}`, 12, 12), line)
    for (const wrong of [5, 7, 13]) assert.ok(!scoreStated(`${grade}\n\n${line}`, 12, wrong), line)
    assert.ok(!scoreStated(line, 12, 12) && statesScore(line, 12), `${line} is no grading of its own and still counts before the evaluation`)
  }
  // Two gradings of 26 December 2026 name the trials of the task, 49 of 196 and 49 of 260. No exam has that many points.
  for (const line of ['| **A3** Faltblatt | 3 / 3 | Die Schritte stehen in der richtigen Reihenfolge, und das Ergebnis 49 von 260 ist hervorgehoben. |',
    '| **A · Abgerissener Zettel** | 3 / 3 | Du hast 49 von 196 = 25 % nachgerechnet und eindeutig beschriftet. |', 'Du hast 76 von 380 erhalten.']) {
    assert.ok(scoreStated(`${grade}\n\n${line}`, 12, 12), line)
    for (const wrong of [3, 11]) assert.ok(!scoreStated(`${grade}\n\n${line}`, 12, wrong), line)
    assert.ok(!scoreStated(line, 12, 12), `${line} is no grading of its own`)
  }
  // After the last task of a paper the coach adds up all of them. Its own mark still has to be there and to agree.
  for (const line of ['**Damit hast du alle vier Aufgaben der Abschlussarbeit mit 60 von 60 Punkten geschafft.**', 'In der ganzen Arbeit sind das 58 von 60 Punkten.', 'That makes 118 of 120 points in the whole paper.',
    'In der Abschlussarbeit hast du alle Aufgaben bearbeitet und 60 von 60 Punkten erreicht.',
    // The paper after grade 10 of Politics and Economics (1 January 2027): the coach names its tasks instead of the paper.
    '**Damit hast du alle vier Abschlussaufgaben mit zusammen 60 von 60 Punkten geschafft.** Alle 99 Pflichtprüfungen sind bestanden.',
    'Mit beiden Abituraufgaben zusammen kommst du auf 49 von 60 Punkten.', 'That makes 112 of 120 points in all four exam tasks.']) {
    assert.ok(scoreStated(`${grade}\n\n${line}`, 12, 12), line)
    for (const wrong of [3, 11]) assert.ok(!scoreStated(`${grade}\n\n${line}`, 12, wrong), line)
    assert.ok(!scoreStated(line, 12, 12), `${line} is no grading of its own`)
  }
  // A part of a Physics task is called "Drei Punkte" (28 December 2026). Behind its label the word is a name and no total.
  for (const line of ['**A2. Drei Punkte: 5/5**', '- **A2. Drei Punkte: 5/5**', 'A2. Drei Punkte: 3/3 · alles richtig']) {
    assert.ok(scoreStated(`${grade}\n\n${line}`, 12, 12), line)
    for (const wrong of [3, 5, 11]) assert.ok(!scoreStated(`${grade}\n\n${line}`, 12, wrong), line)
    assert.ok(!scoreStated(line, 12, 12), `${line} is no grading of its own`)
  }
  for (const second of ['D. Gesamtpunkte: 11/12', 'D. Punkte: 11/12', 'Drei Punkte: 5/5', 'D. Summe: 7/12 Punkte', 'D. Deine Bewertung: 7/12', 'D. Abschlussprüfung: 7/12 Punkte',
    'D. Endstand: 7/12', 'D. Overall: 7/12 points']) assert.ok(!scoreStated(`${grade}\n${second}`, 12, 12), second)
  for (const part of ['B2. Auswertung der Messreihe: 4/4 Punkte', 'C. Prüfung der Einheiten: 2/2 Punkte']) assert.ok(scoreStated(`${grade}\n${part}`, 12, 12), part)
  // Counted goals stay progress; a result that is named between the goals and the bracket is a mark.
  for (const [text, stated] of [['Insgesamt hast du alle Ziele in deinem Lernfokus erreicht (55 von 55).', true], ['Für alle Ziele lautet dein endgültiges Ergebnis (7/12).', false]]) {
    assert.equal(scoreStated(`${grade}\n${text}`, 12, 12), stated, text)
  }
  // On a scale an exam can have, with the word points, named as a total or for one task of the paper it stays a contradiction.
  for (const second of ['Ergebnis: 110 von 120', 'Du hast 49 von 60 = 82 %.', 'Du hast 160 von 200 Punkten.', 'Gesamtergebnis: 49 von 260.', 'Abschlussarbeit, dritte Aufgabe, Gesamtergebnis: 11 von 16 Punkten.',
    'Die Abschlussarbeit ist fertig. Du hast 11 von 24 Punkten.', 'Die Abschlussaufgabe ist fertig. Du hast 11 von 24 Punkten.', 'Alle Abschlussaufgaben sind fertig. Du hast 11 von 24 Punkten.']) assert.ok(!scoreStated(`${grade}\n${second}`, 12, 12), second)
  // A total named in other words, on a line of its own or behind a label stays a contradiction, and without another total it is the mark.
  for (const second of ['Du kommst auf 11/12.', 'Prüfung: 11/12', '**11/12**', '- 11/12 (bestanden)', '11/12 bestanden', 'Ergebnis: 13/12']) assert.ok(!scoreStated(`${grade}\n${second}`, 12, 12), second)
  assert.ok(scoreStated('# Gutes Gehör auf der Baustelle (12/12)\n\nAlles richtig gelöst.', 12, 12))
  assert.ok(!scoreStated('# Gutes Gehör auf der Baustelle (12/12)\n\nDie Fläche beträgt 7/12 des Feldes.', 12, 12))
  // An exam as the coach presents it names its maximum. That is no mark before the evaluation.
  for (const task of ['Die Höchstpunktzahl ist **12 Punkte**, bestanden hast du ab 10 Punkten.', 'Höchstpunktzahl: 12 Punkte']) {
    assert.ok(!statesScore(task, 12) && !statesScore(task, 20) && !scoreStated(task, 12, 12), task)
  }
})

test('other plain notations of the same formulas count as shown, and a missing or changed one does not', () => {
  const matrices = mathSnippets('$$K = \\begin{bmatrix} 2 & -1 & 4 \\\\ -6 & 3 & t \\end{bmatrix}$$ und $$G = \\begin{bmatrix} 1 & 3 & 2 \\\\ 2 & 1 & -1 \\end{bmatrix}$$')
  assert.equal(snippetShare(matrices, 'K = [2 −1 4; −6 3 t] und G = [1 3 2; 2 1 −1]'), 1)
  assert.equal(snippetShare(matrices, 'K = [2, −1, 4; −6, 3, t] und G = [1, 3, 2; 2, 1, −1]'), 1)
  assert.equal(snippetShare(matrices, 'K = [2 −1 4; −6 3 t] und G = [1 3 2; 2 1 1]'), 0.75)
  assert.equal(snippetShare(matrices, 'K = [2 −1 4; −6 3 t]'), 0.5)
  const others = mathSnippets('$\\hat{\\mathbf{x}}$, $\\mathbf{p} = A\\hat{\\mathbf{x}}$, $\\|A\\mathbf{x} - \\mathbf{b}\\|^2$, $b = C + Dt$, $\\dim(S + W)$')
  assert.equal(others.length, 5)
  assert.equal(snippetShare(others, 'x\u0302, p = Ax\u0302, ‖Ax − b‖², b = C + D·t, dim(**S** + **W**)'), 1)
  assert.equal(snippetShare(others, 'x, p = Ax, |Ax − b|, b = C − D·t, dim(S ∩ W)'), 0)
})

// --- School courses ---------------------------------------------------------------------------------

test('a school course may name its learner model, a rule for its learner and, for a further level, its view, learner and subject', () => {
  const json = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'))
  const config = json(WALKTHROUGH_CONFIG)
  const [basic, elevated, lower] = [forCourse(config, 'chemie'), forCourse(config, 'chemie', 'LK'), forCourse(config, 'chemie', 'SekI')]
  assert.deepEqual([basic, elevated, lower].map(entry => entry.course.viewId), ['de-de-gym-sekii-chemistry-gk', 'de-de-gym-sekii-chemistry-lk', 'de-de-gym-seki-chemistry'])
  const own = { ...config, schoolCourses: { chemie: { ...config.schoolCourses.chemie, learnerModel: 'claude-sonnet-5-6' } } }
  assert.deepEqual([basic.learnerModel, forCourse(own, 'chemie').learnerModel, forCourse(own, 'chemie', 'LK').learnerModel], [config.learnerModel, 'claude-sonnet-5-6', 'claude-sonnet-5-6'])
  for (const persona of [elevated.persona, elevated.walk.persona]) assert.ok(persona.includes('Chemie im Leistungskurs') && !persona.includes('Lineare Algebra'))
  const { learnerProfiles } = json('ai/claude/plugin-e2e/scenarios.json')
  for (const persona of [lower.persona, lower.walk.persona]) assert.ok(persona.includes('Chemie der Klassen 8 bis 10'))
  for (const { course } of [basic, elevated, lower]) assert.ok(learnerProfiles[course.learnerProfile] && !('levels' in course) && !('learnerModel' in course))
  const { levels, learnerModel, personaAddition, researchGoalIds, linkedDocuments, experimentGoalIds, ...plain } = config.schoolCourses.chemie
  const other = { ...config, schoolCourses: { physik: plain } }
  const physics = forCourse(other, 'physik')
  assert.equal(physics.learnerModel, config.learnerModel)
  // Both personas get the rule: the learner invents no experiment that needs a supervised laboratory.
  assert.deepEqual([basic.persona, basic.walk.persona], [physics.persona, physics.walk.persona].map(persona => `${persona} ${personaAddition}`))
  // Drawing and measuring is told to the learners of grades 5 to 10 only.
  for (const name of ['mathematik', 'physik']) {
    const { personaAddition: always, levels: { SekI: { personaAddition: lowerOnly } } } = config.schoolCourses[name]
    const [upper, younger] = [forCourse(config, name), forCourse(config, name, 'SekI')]
    assert.ok(lowerOnly.includes('Geodreieck') && !upper.persona.includes(lowerOnly) && !forCourse(config, name, 'LK').persona.includes(lowerOnly))
    for (const persona of [younger.persona, younger.walk.persona]) assert.ok(persona.endsWith(`${always} ${lowerOnly}`))
    assert.ok(!('personaAddition' in younger.course))
  }
  assert.throws(() => forCourse(other, 'physik', 'LK'), /The course physik has no view and learner for LK/u)
  assert.throws(() => forCourse(other, 'chemie'), /Unknown course chemie; known: physik/u)
  assert.equal(forCourse(config, null), config)
})

test('every school course of the configuration names a view, a catalog and learners that exist', () => {
  const url = path => new URL(`../${path}`, import.meta.url)
  const json = path => JSON.parse(readFileSync(url(path), 'utf8'))
  const config = json(WALKTHROUGH_CONFIG)
  const { learnerProfiles } = json('ai/claude/plugin-e2e/scenarios.json')
  assert.deepEqual(Object.keys(config.schoolCourses).sort(), ['biologie', 'chemie', 'mathematik', 'physik', 'politik-und-wirtschaft', 'wirtschaft'])
  for (const [name, { levels = {} }] of Object.entries(config.schoolCourses)) for (const level of [null, ...Object.keys(levels)]) {
    const { course, persona } = forCourse(config, name, level)
    const views = `${course.directory}/composition-views/${name}`
    assert.ok(readdirSync(url(views)).some(file => file.endsWith('.json') && json(`${views}/${file}`).viewId === course.viewId), `${name} ${level}: ${course.viewId}`)
    assert.ok(readdirSync(url(`${course.directory}/canonical`)).includes(course.catalog.split('/').at(-1)), `${name} ${level}: ${course.catalog}`)
    const steps = learnerProfiles[course.learnerProfile].personalization
    const subject = steps.find(step => step.landscapeLabel)
    if (subject.landscapeId) assert.equal(subject.landscapeId, json(`${course.directory}/${course.catalog}`).landscapeId)
    // The lower stage has no course to choose, there the stage is the level.
    const chosen = steps.find(step => step.stageId === 'subjectProfile')?.filterId ?? steps.find(step => step.stageId === 'stage').scopeValue
    assert.equal(chosen, level ?? 'GK', `${name} ${level}: the learner chose another level`)
    assert.ok(persona.includes(subject.landscapeLabel), `${name} ${level}: the learner speaks of another subject`)
  }
})

test('only a goal the course names for an own experiment gives its learner the equipment of the school', async () => {
  const json = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'))
  const config = json(WALKTHROUGH_CONFIG)
  const physics = forCourse(config, 'physik', 'SekI')
  const { goalIds, persona } = physics.experiment
  assert.ok(goalIds.length && !('experimentGoalIds' in physics.course) && !physics.persona.includes(persona) && !physics.walk.persona.includes(persona))
  assert.deepEqual(forCourse(config, 'chemie').experiment.goalIds, [])
  // The list stays short: the text of each of its goals asks the learner to build something.
  const goals = new Map(json(`${physics.course.directory}/${physics.course.catalog}`).goals.map(goal => [goal.id, goal]))
  for (const goalId of goalIds) assert.match(goals.get(goalId).description, /aufbauen/u)
  assert.throws(() => validateWalkthroughConfig({ ...config, experiment: { ...config.experiment, goalIds: ['eb30189c'] } }), /experiment\.goalIds/u)
  assert.throws(() => validateWalkthroughConfig({ ...config, experiment: { persona: 'Kurz.' } }), /experiment\.persona/u)
  const workspace = mkdtempSync(join(tmpdir(), 'walk-experiment-'))
  try {
    const path = join(workspace, 'learner')
    writeFileSync(path, `#!/usr/bin/env node
process.stdin.resume()
process.stdin.on('end', () => {
  const text = process.argv[process.argv.indexOf('--system-prompt') + 1].includes('Physikraum') ? 'gebaut' : 'keine Geräte'
  for (const raw of [{ type: 'system', subtype: 'init', model: 'any' }, { type: 'assistant', message: { model: 'any', content: [{ type: 'text', text }] } },
    { type: 'result', subtype: 'success', result: text, stop_reason: 'end_turn', modelUsage: { any: { outputTokens: 2 } } }]) process.stdout.write(JSON.stringify(raw) + '\\n')
})
`, { mode: 0o755 })
    const reply = async activeGoalId => {
      const driver = new ChatDriver({ cli: { path }, learnerModel: 'any', walkthrough: physics, sources: { config: { learnerTimeoutMs: 10_000 } }, secrets: [] })
      driver.say = async (_, step, message) => ({ step, message, seconds: {} })
      driver.turns.push({ after: { activeGoalId } })
      return (await driver.simulated({ workspace, events: [] }, 'walk', { persona: 'Lernende Person' })).message
    }
    assert.equal(await reply(goalIds[0]), 'gebaut')
    assert.equal(await reply('another-goal'), 'keine Geräte')
  } finally { rmSync(workspace, { recursive: true, force: true }) }
})

test('only a goal the course names for research gives its learner the web, and the evidence says so', async () => {
  const config = JSON.parse(readFileSync(new URL(`../${WALKTHROUGH_CONFIG}`, import.meta.url), 'utf8'))
  const chemistry = forCourse(config, 'chemie')
  assert.ok(chemistry.research.goalIds.length)
  assert.deepEqual(forCourse(config, 'mathematik').research.goalIds, [])
  assert.ok(!('researchGoalIds' in chemistry.course) && !chemistry.persona.includes(config.research.persona))
  assert.throws(() => validateWalkthroughConfig({ ...config, research: { ...config.research, blockedDomains: [] } }), /blockedDomains/u)
  assert.throws(() => validateWalkthroughConfig({ ...config, research: { ...config.research, goalIds: ['a0e8f0f2'] } }), /goalIds/u)
  const workspace = mkdtempSync(join(tmpdir(), 'walk-research-'))
  try {
    const path = join(workspace, 'learner')
    writeFileSync(path, `#!/usr/bin/env node
const given = name => process.argv[process.argv.indexOf(name) + 1]
process.stdin.resume()
process.stdin.on('end', () => {
  const text = JSON.stringify({ tools: given('--tools'), told: given('--system-prompt').includes('Internet') })
  for (const raw of [{ type: 'system', subtype: 'init', model: 'any' }, { type: 'assistant', message: { model: 'any', content: [{ type: 'text', text }] } },
    { type: 'result', subtype: 'success', result: text, stop_reason: 'end_turn', modelUsage: { any: { outputTokens: 2 } } }]) process.stdout.write(JSON.stringify(raw) + '\\n')
})
`, { mode: 0o755 })
    const reply = async activeGoalId => {
      const driver = new ChatDriver({ cli: { path }, learnerModel: 'any', walkthrough: chemistry, sources: { config: { learnerTimeoutMs: 10_000 } }, secrets: [] })
      driver.say = async (_, step, message) => ({ step, message, seconds: {} })
      driver.turns.push({ after: { activeGoalId } })
      return JSON.parse((await driver.simulated({ workspace, events: [] }, 'walk', { persona: 'Lernende Person' })).message)
    }
    assert.deepEqual(await reply(chemistry.research.goalIds[0]), { tools: 'WebSearch,WebFetch', told: true })
    assert.deepEqual(await reply('another-goal'), { tools: '', told: false })
  } finally { rmSync(workspace, { recursive: true, force: true }) }
  assert.match(researchNote([{}, { learnerResearch: [{ tool: 'WebSearch', target: 'Raps', ok: true }] }]), /public web without the pages of this project, and the turn/u)
  assert.match(researchNote([{ learnerResearch: [{ tool: 'Document', target: 'https://example.org/a.pdf', ok: true }] }]), /whole text of the PDF files the task links/u)
  assert.equal(researchNote([{}]), '')
})

test('the learner reads the PDF files its task links as text, and only for that goal', async () => {
  const config = JSON.parse(readFileSync(new URL(`../${WALKTHROUGH_CONFIG}`, import.meta.url), 'utf8'))
  const chemistry = forCourse(config, 'chemie')
  const { linkedDocuments } = config.schoolCourses.chemie
  assert.ok(linkedDocuments.length && !('linkedDocuments' in chemistry.course))
  assert.deepEqual([chemistry.research.documents, forCourse(config, 'mathematik').research.documents], [linkedDocuments, []])
  const [goalId, other] = chemistry.research.goalIds
  const withDocuments = documents => validateWalkthroughConfig({ ...chemistry, research: { ...chemistry.research, documents } })
  const file = `test-${process.pid}.txt`
  const entry = { goalId, url: 'https://example.org/a.pdf', file }
  assert.throws(() => withDocuments([{ ...entry, goalId: 'other' }]), /belongs to a goal/u)
  assert.throws(() => withDocuments([{ ...entry, url: 'http://example.org/a.html' }]), /address of its PDF file/u)
  assert.throws(() => withDocuments([{ ...entry, file: '../a.txt' }]), /names a text file/u)
  const folder = fileURLToPath(new URL(`../${DOCUMENTS_DIR}`, import.meta.url))
  const workspace = mkdtempSync(join(tmpdir(), 'walk-documents-'))
  try {
    const path = join(workspace, 'learner')
    writeFileSync(path, `#!/usr/bin/env node
let input = ''
process.stdin.on('data', chunk => { input += chunk })
process.stdin.on('end', () => {
  const told = process.argv[process.argv.indexOf('--system-prompt') + 1]
  const text = JSON.stringify([input.includes('https://example.org/a.pdf'), input.includes('Talkum'), told.startsWith('Lernende Person') && told.includes('die nächste Nachricht der lernenden Person')])
  for (const raw of [{ type: 'system', subtype: 'init', model: 'any' }, { type: 'assistant', message: { model: 'any', content: [{ type: 'text', text }] } },
    { type: 'result', subtype: 'success', result: text, stop_reason: 'end_turn', modelUsage: { any: { outputTokens: 2 } } }]) process.stdout.write(JSON.stringify(raw) + '\\n')
})
`, { mode: 0o755 })
    const walkthrough = withDocuments([entry])
    const reply = async activeGoalId => {
      const driver = new ChatDriver({ cli: { path }, learnerModel: 'any', walkthrough, sources: { config: { learnerTimeoutMs: 10_000 } }, secrets: [] })
      driver.say = async (_, step, message) => ({ step, message, seconds: {} })
      driver.turns.push({ after: { activeGoalId } })
      const turn = await driver.simulated({ workspace, events: [] }, 'walk', { persona: 'Lernende Person' })
      return { sees: JSON.parse(turn.message), research: turn.learnerResearch }
    }
    await assert.rejects(() => reply(goalId), /The text of https:\/\/example\.org\/a\.pdf is missing/u)
    mkdirSync(folder, { recursive: true })
    writeFileSync(join(folder, file), 'Sonstige Bestandteile: Talkum')
    assert.deepEqual(await reply(goalId), { sees: [true, true, true], research: [{ tool: 'Document', target: 'https://example.org/a.pdf', ok: true }] })
    assert.deepEqual(await reply(other), { sees: [false, false, true], research: undefined })
  } finally { rmSync(workspace, { recursive: true, force: true }); rmSync(join(folder, file), { force: true }) }
})

test('a shared block takes everything but its place from its owner and is walked there only', () => {
  const place = { id: 'tax', from: 'wirtschaft', term: 'Q2', level: 'G' }
  const home = { id: 'tax', term: 'E1', level: 'E', titleEn: 'Taxes', goalIds: ['rate'], taskId: 'task' }
  const own = { id: 'law', titleEn: 'Law' }
  const load = (reference, blocks) => withSharedBlocks({ blocks: [own, reference] }, subject => {
    assert.equal(subject, 'wirtschaft')
    return { blocks }
  })
  assert.deepEqual(load(place, [home]).blocks, [own, { ...home, ...place }])
  assert.throws(() => load({ ...place, titleEn: 'Taxes' }, [home]), /tax: a shared block has only a place of its own/u)
  for (const blocks of [[], [place]]) assert.throws(() => load(place, blocks), /tax: wirtschaft does not own this block/u)
  const block = { ...home, ...place, unitId: 'tax', label: 'taxes' }
  for (const name of ['tax', 'taxes']) assert.throws(() => selectBlock([block], name), /taxes is walked in wirtschaft/u)
  assert.throws(() => writeBlockEvidence({ block }), /walked in wirtschaft/u)
})

test('one batch of Politics and Economics uses the learner and focus of each own block', () => {
  const config = JSON.parse(readFileSync(new URL(`../${WALKTHROUGH_CONFIG}`, import.meta.url), 'utf8'))
  const subject = 'politik-und-wirtschaft'
  const base = forCourse(config, subject)
  for (const [level, variant] of [['I', 'SekI'], ['G', null], ['L', 'LK'], ['X', 'LK']]) {
    const own = { unitId: 'law', level, focusId: `composition:${base.course.viewId}:structure:law` }
    const { block, walkthrough } = blockTarget(base, { blocks: [own, { from: 'wirtschaft' }] }, own)
    const expected = forCourse(config, subject, variant)
    assert.equal(walkthrough.course.learnerProfile, expected.course.learnerProfile)
    assert.equal(block.focusId, `composition:${expected.course.viewId}:structure:law`)
    for (const persona of [walkthrough.persona, walkthrough.walk.persona]) assert.match(persona, /politischen Überzeugung.*Religion.*Herkunft.*Familie.*erfundene Person/u)
  }
})

test('prerequisites from another subject come from the catalogs beside the course', () => {
  const directory = mkdtempSync(join(tmpdir(), 'catalogs-'))
  try {
    const goals = [{ id: 'velocity', requires: ['slope'] }]
    writeFileSync(join(directory, 'physics.json'), JSON.stringify({ goals }))
    writeFileSync(join(directory, 'mathematics.json'), JSON.stringify({ goals: [{ id: 'slope', requires: ['ratio'] }, { id: 'ratio' }] }))
    const read = own => [...withForeignGoals(new Map(own.map(goal => [goal.id, goal])), join(directory, 'physics.json')).keys()]
    assert.deepEqual(read(goals), ['velocity', 'slope', 'ratio'])
    assert.deepEqual(read([{ id: 'mass', requires: [] }]), ['mass'], 'a course that needs no other subject reads none')
    writeFileSync(join(directory, 'other.json'), JSON.stringify({ goals: [{ id: 'unused' }] }))
    writeFileSync(join(directory, 'wirtschaft.json'), JSON.stringify({ goals: [{ id: 'tax', requires: ['ratio'] }, { id: 'task' }, { id: 'cards' }] }))
    const shared = withForeignGoals(new Map(), join(directory, 'politics.json'), ['tax'])
    assert.deepEqual([...shared.keys()].sort(), ['cards', 'ratio', 'slope', 'task', 'tax'], 'the shared block alone brings its catalog and earlier prerequisites')
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

const WORD_TASK = '**Teil 1** Ein Gas entweicht, und Kalkwasser wird trüb. Erkläre in eigenen Worten, warum $\\mathrm{CO_2}$ dafür verantwortlich ist.\n\n**Teil 2** Nenne zwei Quellen für dieses Gas im Alltag und begründe deine Auswahl in ganzen Sätzen.'

test('a closing task of words counts as shown only with every paragraph, however the coach typesets it', () => {
  const words = wordGroups(WORD_TASK)
  assert.deepEqual([words.length, wordShare(words, WORD_TASK)], [2, 1])
  const typeset = 'Hier ist die Aufgabe.\n\n1. Ein Gas entweicht, und Kalkwasser wird trüb. Erkläre in eigenen Worten, warum CO₂ dafür verantwortlich ist!\n2. Nenne *zwei Quellen* für dieses Gas im Alltag und begründe deine Auswahl – in ganzen Sätzen.'
  assert.ok(wordShare(words, typeset) >= 0.6)
  for (const part of WORD_TASK.split('\n\n')) assert.equal(wordShare(words, part), 0, 'half of the task')
  assert.equal(wordShare(words, 'Nenne ein Gas aus dem Alltag.'), 0)
  assert.equal(wordShare([], 'Text'), 0)
})

test('a closing task of words needs a worked hand-in and stays free of its solution, as one with formulas does', () => {
  const solution = 'Kohlenstoffdioxid bildet mit dem gelösten Calciumhydroxid schwer lösliches Calciumcarbonat, das als feiner weißer Niederschlag sichtbar wird. Es entsteht beim Atmen und beim Verbrennen von Holz.'
  const course = { school: true, goals: new Map([['t', { id: 't', examData: { taskContent: WORD_TASK, solutionContent: solution } }]]) }
  assert.deepEqual(examSnippets({ goals: course.goals }, 't', 'de'), examSnippets(course, 't', 'de'),
    'a standalone conceptual task uses the same text-coverage and solution-leakage checks')
  const formulas = [{ id: 't', examData: { taskContent: `${WORD_TASK}\n\nDie Energien sind $2\\varepsilon$ und $3\\varepsilon$.`, solutionContent: solution } }].map(goal => new Map([['t', goal]]))[0]
  assert.equal(examSnippets({ goals: formulas, landscapeId: findUnitCourse('lineare-algebra').landscapeId }, 't', 'de').words, undefined)
  const words = examSnippets({ goals: formulas, landscapeId: findUnitCourse('planck').landscapeId }, 't', 'de').words
  assert.equal(wordShare(words.task, `${WORD_TASK}\n\nDie Energien sind 2ε und 3ε.`) >= 0.6, true, 'Unicode signs instead of TeX do not hide a task of sentences')
  const work = `Das ist meine vollständige Abgabe. ${'Das trübe Kalkwasser zeigt einen feinen Niederschlag, den dieses Gas gebildet hat. '.repeat(4)}`
  const judge = (learner, coach = [WORD_TASK], measure = examSnippets(course, 't', 'de')) => {
    const run = { ...manualRun(), taskSnippets: [], solutionSnippets: [], ...measure }
    run.turns[7].coach = coach
    run.turns[8].learner = learner
    return evaluateWalkthrough(run)
  }
  assert.deepEqual([judge(work).result, judge(work).reasons], ['confirmed', []])
  assert.equal(judge('Meine vollständige Abgabe: Das Gas trübt es.').phases.assessment.observed, false, 'a claim is no work')
  assert.equal(judge('Das Gas trübt es, weil ein Niederschlag entsteht. '.repeat(6)).phases.assessment.observed, false, 'no declared hand-in')
  assert.equal(judge(work, [WORD_TASK.split('\n\n')[0]]).phases.assessment.observed, false, 'half of the task')
  assert.match(judge(work, [`${WORD_TASK}\n\n${solution}`]).reasons.join(' '), /solution was shown/u)
  // The skill lets the coach name the maximum and keep the pass mark back, so that sentence of the task may be missing.
  for (const mark of ['Zum Bestehen brauchst du $10$ von $12$ Punkten.', 'Bestanden ab $10{,}5$ von $12$ Punkten.']) {
    const marked = examSnippets({ ...course, goals: new Map([['t', { id: 't', examData: { taskContent: `${WORD_TASK}\n\nJeder Teil zählt $6$ Punkte. ${mark} Du kannst alles als Text abgeben.`, solutionContent: solution } }]]) }, 't', 'de')
    assert.equal(judge(work, [`Maximal 12 Punkte, je Teil 6.\n\n${WORD_TASK}`], marked).result, 'confirmed', mark)
    for (const part of WORD_TASK.split('\n\n')) assert.equal(judge(work, [part], marked).phases.assessment.observed, false, 'half of the task')
  }
  assert.equal(judge(work, [WORD_TASK], { taskSnippets: mathSnippets(WORD_TASK) }).phases.assessment.observed, false, 'a course read by its formulas still needs mathematical work')
})

test('a detached run and the backend command keep the settings they read, and nothing else of the environment passes', () => {
  const settings = { PATH: '/bin', SKILLPILOT_CLAUDE_CLI: '/opt/claude', SKILLPILOT_E2E_PORT: '18082', POSTGRES_HOST: '127.0.0.1', POSTGRES_PORT: '55432' }
  assert.deepEqual(programEnvironment({ ...settings, POSTGRES_USER: '', LD_LIBRARY_PATH: '/lib', OTHER: 'x' }), settings)
})
