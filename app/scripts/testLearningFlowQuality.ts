// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { KNOWN_JURISDICTIONS } from '../src/utils/jurisdictionMetadata.ts'
import {
  evaluateLearningFlowQuality as check, pathRevision, projectionRevision, reviewRevision,
  type LearningFlowInput, type PathInput, type ProjectionInput, type Review, type TaskRow, type UnitInput,
} from './lib/learningFlowQuality.ts'

// Synthetic reviews exercise the decision rule. No test fixture is a course acceptance.
const landscapeId = 'physics'
const states = ['DE', ...KNOWN_JURISDICTIONS]
const task = (id: string, requires: string[]): TaskRow => ({
  id, requires, demonstratedGoalIds: [...requires], performanceIds: ['displacement', 'distance'], minorSlipCredit: 14.5,
  examData: {
    reviewStatus: 'released', taskContent: 'Vergleiche Ortsänderung und Strecke.',
    taskContentEn: 'Compare displacement and distance.', solutionContent: '1 m und 7 m',
    scoring: { maxPoints: 15, passingPoints: 12.5, steps: [{ id: 'a', points: 8 }, { id: 'b', points: 7 }] },
  },
})
function fixture(): LearningFlowInput {
  const projections = states.map((jurisdiction): ProjectionInput => ({
    jurisdiction, key: jurisdiction + '-basic', requiredGoalIds: ['motion'], preparationIds: [],
    goals: [{ id: 'motion', requires: ['slope'], title: 'Rückweg' }, { id: 'slope', requires: [], title: 'Steigung' }],
    assessments: [task('measurement', ['motion'])],
    cards: [{ id: 'area', originGoalIds: ['motion'], front: 'Vorzeichen?', back: 'Richtung beachten' }],
    placements: [{ chapter: 'motion', own: ['motion'], order: ['slope', 'motion'] }],
    materials: [{ hint: 'Zeichne den Weg.' }], demand: 'basic', blockers: [],
  }))
  const unit: UnitInput = { id: 'S1.06', goalIds: ['motion'], promise: 'Zurück am Ausgangspunkt?', projections }
  const route: PathInput = {
    id: 'kinematics', label: 'Kinematik', unitIds: [unit.id], finalTask: task('new trip', ['motion']),
    comparison: [{
      paper: 'fixture', sat: true, jurisdiction: 'DE-HE', year: 2020, level: 'basic', choice: 'Pflicht',
      materials: 'Diagramm', aids: 'keine', time: '10 min', marking: '15 Punkte', decision: 'Richtung erkennen',
    }], blockers: [],
  }
  const input: LearningFlowInput = {
    landscapeId, m7: true,
    expected: {
      unitsComplete: true, pathsComplete: true,
      units: [{ id: unit.id, goalIds: [...unit.goalIds], projectionsComplete: true,
        projections: projections.map(({ key, jurisdiction, requiredGoalIds }) => ({ key, jurisdiction, requiredGoalIds: [...requiredGoalIds] })) }],
      paths: [{ id: route.id, label: route.label, unitIds: [...route.unitIds] }],
    },
    actual: { units: [unit], paths: [route] }, reviews: [],
  }
  bind(input)
  return input
}

function proof(id: string, criterion: Review['row']['criterion'], projectionKeys: string[], inputRevision: string, tasks: TaskRow[]) {
  const document = {
    reference: 'fixtures/' + criterion + '.json',
    row: {
      landscapeId, id, projectionKeys, criterion, inputRevision, author: 'author', reviewer: 'independent',
      outcome: 'passed', blockers: [], finding: '1 m Ortsänderung und 7 m Strecke korrekt unterschieden.',
      scoringProbes: tasks.map(t => ({
        taskId: t.id, validAlternative: 15, minorSlip: 14.5,
        omissions: t.performanceIds.map(performanceId => ({ performanceId, pointsOtherwiseFull: 11 })),
      })),
      chatRuns: [true, false].map(autoPilot => ({
        autoPilot, automated: true, chatOnly: true, trace: 'fixture/' + autoPilot,
        steps: ['entry', 'learning', 'cards', 'pause', 'resume', 'assessment', 'feedback', 'openAttempt', 'continue'],
      })),
    },
  }
  return { ...document, revision: reviewRevision(document) }
}

// Opt in a variant to sharing only with an identical learning and assessment revision.
function bind(f: LearningFlowInput) {
  f.reviews = []
  for (const unit of f.actual.units) {
    const groups = new Map<string, ProjectionInput[]>()
    for (const p of unit.projections) {
      const digest = projectionRevision(f.landscapeId, unit, p)
      groups.set(digest, [...(groups.get(digest) ?? []), p])
    }
    for (const [digest, group] of groups) {
      for (const criterion of ['promise', 'path', 'assessment', 'chat'] as const) {
        f.reviews.push(proof(unit.id, criterion, group.map(p => p.key), digest, group[0].assessments))
      }
    }
  }
  for (const path of f.actual.paths) {
    f.reviews.push(proof(path.id, 'transfer', [], pathRevision(f.landscapeId, path, f.actual.units), [path.finalTask]))
  }
}
test('M7 plus complete evidence across all Länder and the country-independent catalog', () => {
  const f = fixture()
  assert.equal(f.reviews.length, 5)
  const result = check(f)
  assert(result.inventoryComplete && result.units[0].accepted && result.paths[0].accepted && result.eligible)
  assert.equal(result.units[0].projections.filter(p => p.accepted).length, 17)
  f.m7 = false
  assert(!check(f).eligible)
})
test('partial coverage remains visible without a complete inventory', () => {
  const f = fixture()
  f.expected.pathsComplete = false
  const result = check(f)
  assert(result.projectionsComplete && result.units[0].accepted && !result.pathsComplete && !result.eligible)
  f.expected.units[0].projectionsComplete = false
  const partial = check(f)
  assert(partial.units[0].projections.every(p => p.accepted))
  assert(!partial.projectionsComplete && !partial.units[0].accepted && !partial.eligible)
})
test('omitted extensions leave a complete core and its own cards', () => {
  const f = fixture()
  const plan = f.expected.units[0], unit = f.actual.units[0], plus = unit.projections[0]
  unit.goalIds.push('acceleration')
  plan.goalIds.push('acceleration')
  plan.projections[0].requiredGoalIds.push('acceleration')
  plus.requiredGoalIds.push('acceleration')
  plus.goals.push({ id: 'acceleration', requires: ['motion'] })
  plus.cards.push({ id: 'speed', originGoalIds: ['acceleration'], front: 'Steigung?', back: 'Beschleunigung' })
  plus.assessments.push(task('change', ['acceleration']))
  plus.placements.push({ own: ['acceleration'] })
  bind(f)
  assert(check(f).eligible)
  unit.projections[1].cards.push(plus.cards[1])
  bind(f)
  assert(!check(f).eligible)
  unit.projections[1].cards.pop()
  unit.projections[1].assessments[0].requires.push('acceleration')
  bind(f)
  assert(!check(f).eligible)
  unit.projections[1].goals.push(plus.goals[2])
  bind(f)
  assert(!check(f).eligible)
})
test('a preparation-only placement does not require the separate exam', () => {
  const f = fixture()
  const p = f.actual.units[0].projections[1]
  p.preparationIds.push('motion')
  p.assessments = []
  p.cards = []
  bind(f)
  assert(check(f).eligible)
  p.assessments = [task('unexpected exam', ['motion'])]
  bind(f)
  assert(!check(f).eligible)
  p.assessments = []
  p.preparationIds = []
  bind(f)
  assert(!check(f).eligible)
})
const badInventory: [string, (f: LearningFlowInput) => void][] = [
  ['empty unit list', f => { f.expected.units = []; f.actual.units = [] }],
  ['empty path list', f => { f.expected.paths = []; f.actual.paths = [] }],
  ['empty path', f => { f.expected.paths[0].unitIds = []; f.actual.paths[0].unitIds = [] }],
  ['empty unit goals', f => { f.expected.units[0].goalIds = []; f.actual.units[0].goalIds = [] }],
  ['empty required subset', f => { f.expected.units[0].projections[0].requiredGoalIds = [] }],
  ['empty projections', f => { f.expected.units[0].projections = []; f.actual.units[0].projections = [] }],
  ['new unit', f => f.actual.units.push({ ...f.actual.units[0], id: 'new' })],
  ['missing unit', f => f.actual.units.pop()],
  ['extra projection', f => f.actual.units[0].projections.push({ ...f.actual.units[0].projections[0], key: 'other' })],
  ['duplicate projection', f => f.actual.units[0].projections.push(f.actual.units[0].projections[0])],
  ['wrong jurisdiction', f => { f.actual.units[0].projections[0].jurisdiction = 'DE-BY' }],
  ['missing projection', f => f.actual.units[0].projections.pop()],
  ['missing national catalog on both sides', f => { f.actual.units[0].projections.shift(); f.expected.units[0].projections.shift() }],
  ['missing path', f => f.actual.paths.pop()],
  ['new path', f => f.actual.paths.push({ ...f.actual.paths[0], id: 'new' })],
]
for (const [label, change] of badInventory) test(label, () => {
  const f = fixture()
  change(f)
  const result = check(f)
  assert(!result.inventoryComplete && !result.eligible)
})

const stale: [string, (p: ProjectionInput) => void][] = [
  ['placement', p => p.placements.push({ chapter: 'different' })],
  ['prerequisite text', p => { p.goals[1].title = 'Anders' }],
  ['new requirement', p => p.goals[0].requires.push('new')],
  ['task EN', p => { p.assessments[0].examData.taskContentEn = 'Different' }],
  ['rubric', p => { p.assessments[0].examData.scoring.passingPoints = 12 }],
  ['promise of credit', p => p.assessments[0].performanceIds.pop()],
  ['assistance', p => p.materials.push({ hint: 'Another hint' })],
  ['card', p => { p.cards[0].back = 'Other text' }],
  ['level', p => { p.demand = 'advanced' }],
  ['blocking finding', p => p.blockers.push('unreachable')],
]
for (const [label, change] of stale) test('only the changed projection loses credit for ' + label, () => {
  const f = fixture()
  change(f.actual.units[0].projections[0])
  const result = check(f)
  assert.equal(result.units[0].projections.filter(p => p.accepted).length, 16)
  assert(!result.units[0].accepted && !result.paths[0].accepted && !result.eligible)
})
test('independent source rows and reporting handoffs must still match', () => {
  const f = fixture()
  f.reviews[0].row.finding += ' changed'
  assert(!check(f).eligible)
  bind(f)
  f.actual.paths[0].comparison[0].paper = 'new'
  assert(check(f).units[0].accepted && !check(f).paths[0].accepted)
})
const badInputs: [string, (f: LearningFlowInput) => void][] = [
  ['missing prerequisite row', f => f.actual.units[0].projections[0].goals.pop()],
  ['unreleased assessment', f => { f.actual.units[0].projections[0].assessments[0].examData.reviewStatus = 'needs_review' }],
  ['missing rubric', f => { f.actual.units[0].projections[0].assessments[0].examData.scoring.steps = [] }],
  ['a pass mark above 85 percent', f => { f.actual.paths[0].finalTask.examData.scoring.passingPoints = 13 }],
  ['a full point lost for a single minor slip', f => { f.actual.paths[0].finalTask.minorSlipCredit = 14 }],
  ['unknown prerequisite in the final transfer', f => { f.actual.paths[0].finalTask.requires = ['missing'] }],
  ['a task without any prerequisite', f => { f.actual.units[0].projections[0].assessments[0].requires = [] }],
  ['a prerequisite cycle', f => { f.actual.units[0].projections[0].goals[1].requires = ['motion'] }],
  ['a rubric exceeding its total', f => { f.actual.paths[0].finalTask.examData.scoring.steps[0] = { points: 30 } }],
  ['a goal with no regular learning place', f => {
    for (const p of f.actual.units[0].projections) { p.preparationIds.push('motion'); p.assessments = []; p.cards = [] }
  }],
  ['a regular goal with no demonstrated performance', f => {
    const plan = f.expected.units[0], unit = f.actual.units[0]
    plan.goalIds.push('x')
    unit.goalIds.push('x')
    unit.projections[0].goals.push({ id: 'x', requires: [] })
    unit.projections[0].placements.push({ own: ['x'] })
    unit.projections[0].requiredGoalIds.push('x')
    plan.projections[0].requiredGoalIds.push('x')
  }],
  ['empty placement', f => { f.actual.units[0].projections[0].placements = [{}] }],
  ['empty flashcard', f => { f.actual.units[0].projections[0].cards[0].back = '' }],
  ['a sample instead of a paper actually sat', f => { f.actual.paths[0].comparison[0].sat = false }],
  ['no comparable conditions', f => { f.actual.paths[0].comparison[0].aids = '' }],
  ['no Abitur paper', f => { f.actual.paths[0].comparison = [] }],
]
for (const [label, change] of badInputs) test('cannot grant with ' + label + ' despite positive reviews', () => {
  const f = fixture()
  change(f)
  bind(f)
  assert(!check(f).eligible)
})
const badReviews: [string, (r: Review[]) => void][] = [
  ['no records', r => r.splice(0)],
  ['missing criterion', r => r.shift()],
  ['missing transfer', r => r.pop()],
  ['self review', r => { r[0].row.reviewer = 'AUTHOR' }],
  ['foreign landscape', r => { r[0].row.landscapeId = 'other' }],
  ['foreign unit', r => { r[1].row.id = 'foreign' }],
  ['open issue', r => r[1].row.blockers.push('open')],
  ['duplicate', r => r.push(r[0])],
  ['contradiction', r => { const other = structuredClone(r[1]); other.row.outcome = 'failed'; r.push(other) }],
  ['missing omission test', r => r[2].row.scoringProbes![0].omissions.pop()],
  ['core can be omitted', r => { r[2].row.scoringProbes![0].omissions[0].pointsOtherwiseFull = 12.5 }],
  ['alternative rejected', r => { r[2].row.scoringProbes![0].validAlternative = 11 }],
  ['minor error over-penalized', r => { r[2].row.scoringProbes![0].minorSlip = 13 }],
  ['no chat with AutoPilot off', r => { r[3].row.chatRuns![1].autoPilot = true }],
  ['missing replay of open attempt', r => { r[3].row.chatRuns![0].steps.splice(7, 1) }],
  ['mandatory Cockpit visit', r => { r[3].row.chatRuns![1].chatOnly = false }],
  ['contradictory runs', r => r[3].row.chatRuns!.push({ ...r[3].row.chatRuns![0], steps: [] })],
]
for (const [label, change] of badReviews) test('cannot grant with ' + label + ' even if rows are rehashed', () => {
  const f = fixture()
  change(f.reviews)
  for (const r of f.reviews) r.revision = reviewRevision(r)
  assert(!check(f).eligible)
})

test('an offer taught by building blocks rests on the M9 of all of them', () => {
  const make = () => {
    const f = fixture()
    f.expected.units[0].projections[0].blockIds = ['cart', 'speed']
    f.awardedBlockIds = ['cart', 'speed', 'other']
    // Its own closing tasks stand in the reviewed blocks, so the four reviews of the unit name the other offers only.
    f.actual.units[0].projections[0].assessments = []
    f.reviews.forEach(r => { r.row.projectionKeys = r.row.projectionKeys.filter(key => key !== 'DE-basic') })
    for (const r of f.reviews) r.revision = reviewRevision(r)
    return f
  }
  const accepted = (f: LearningFlowInput) => check(f).units[0].projections.filter(p => p.accepted).length
  assert.equal(accepted(make()), 17)
  const corruptions: ((f: LearningFlowInput) => void)[] = [
    f => { f.awardedBlockIds = ['cart', 'other'] },
    f => { delete f.awardedBlockIds },
    f => { f.expected.units[0].projections[0].blockIds = [] },
    f => { delete f.expected.units[0].projections[0].blockIds },
    f => f.actual.units[0].projections[0].blockers.push('missing-learning-place'),
    f => f.actual.units[0].projections[0].requiredGoalIds.push('unplanned'),
  ]
  for (const corrupt of corruptions) {
    const f = make()
    corrupt(f)
    assert.equal(accepted(f), 16, corrupt.toString())
    assert(!check(f).units[0].accepted)
  }
})

test('an additional application cannot replace a regular proof, create credit or bypass the rubric', () => {
  const make = () => {
    const f = fixture()
    const p = f.actual.units[0].projections[0]
    f.expected.units[0].projections[0].applicationTaskIds = ['camera']
    p.applicationTaskIds = ['camera']
    const application = task('camera', ['motion'])
    application.demonstratedGoalIds = []
    application.examData.coveredGoalIds = []
    p.assessments.push(application)
    p.placements.push({ own: ['camera'] })
    bind(f)
    return { f, p, application }
  }
  assert(check(make().f).eligible)
  const corruptions: ((t: ReturnType<typeof make>) => void)[] = [
    ({ f }) => { delete f.expected.units[0].projections[0].applicationTaskIds },
    ({ p }) => { delete p.applicationTaskIds },
    ({ p }) => { p.assessments.shift() },
    ({ p }) => { p.assessments.pop() },
    ({ p }) => { p.placements.pop() },
    ({ application: t }) => { t.demonstratedGoalIds.push('motion') },
    ({ application: t }) => { t.examData.coveredGoalIds = ['motion'] },
    ({ application: t }) => { delete t.examData.coveredGoalIds },
    ({ application: t }) => { t.requires = ['slope'] },
    ({ application: t }) => { t.performanceIds = [] },
    ({ application: t }) => { t.minorSlipCredit = 14 },
    ({ application: t }) => { t.examData.reviewStatus = 'draft' },
    ({ application: t }) => { t.examData.scoring.passingPoints = 11 },
    ({ f }) => { f.actual.paths[0].finalTask.demonstratedGoalIds = [] },
    ({ f }) => { f.actual.paths[0].finalTask.id = 'camera' },
    ({ f, p }) => { f.actual.paths[0].finalTask.id = p.assessments[0].id },
  ]
  for (const corrupt of corruptions) {
    const t = make()
    corrupt(t)
    bind(t.f)
    assert(!check(t.f).eligible, corrupt.toString())
  }
})
