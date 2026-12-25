// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import {
  mathDurationViewSha256, recordMathGoalEditions, replayEarlierMathCourse, replayMathCoursePrerequisites,
  replayMathDurationStagePlacements,
  type MathCoursePrerequisiteDelta, type MathDurationStagePlacementPolicy,
} from './mathDurationStagePlacementPolicy'

const base = { viewId: 'duration-policy-fixture', rootNodes: [
  { kind: 'structure', id: 'year8', children: [{ kind: 'goalEntry', goalId: 'algebra' }] },
] }
const expected = { viewId: base.viewId, rootNodes: [
  { kind: 'structure', id: 'year8', children: [
    { kind: 'goalEntry', goalId: 'algebra' }, { kind: 'goalEntry', goalId: 'assessment' },
  ] },
] }
const policy: MathDurationStagePlacementPolicy = {
  schemaVersion: 1, canonicalSha256WithoutLearningUnitLayer: 'canonical-fixture',
  nodes: { assessment: { kind: 'goalEntry', goalId: 'assessment' } },
  views: [{ fileName: 'fixture.view.json', viewId: base.viewId,
    generatedSha256: mathDurationViewSha256(base), resultSha256: mathDurationViewSha256(expected),
    operations: [{ parentId: 'year8', index: 1, deleteCount: 0, insertNodeKeys: ['assessment'] }],
  }],
}
const replay = (p = policy, v = base, canonical = 'canonical-fixture', file = 'fixture.view.json') =>
  replayMathDurationStagePlacements(v, file, canonical, p)
const original = structuredClone({ base, policy })
assert.deepEqual(replay(), expected)
assert.deepEqual({ base, policy }, original, 'Replay must not mutate its source or policy')
let negatives = 0
const rejects = (edit: (p: MathDurationStagePlacementPolicy) => void, pattern: RegExp) => {
  const p = structuredClone(policy); edit(p); assert.throws(() => replay(p), pattern); negatives++
}
rejects(p => { p.schemaVersion = 2 }, /policy input/)
assert.throws(() => replay(policy, base, 'changed-canonical'), /policy input/); negatives++
assert.throws(() => replay(policy, base, 'canonical-fixture', 'other.view.json'), /Missing or duplicate/); negatives++
rejects(p => { p.views.push(structuredClone(p.views[0])) }, /Missing or duplicate/)
rejects(p => { p.views[0].viewId = 'wrong-view' }, /Missing or duplicate/)
assert.throws(() => replay(policy, { ...base, rootNodes: [] }), /before stage placements/); negatives++
rejects(p => { p.views[0].operations[0].parentId = 'absent' }, /Invalid stage-placement parent/)
rejects(p => { p.views[0].operations[0].index = -1 }, /Invalid stage-placement splice/)
rejects(p => { p.views[0].operations[0].index = 0.5 }, /Invalid stage-placement splice/)
rejects(p => { p.views[0].operations[0].deleteCount = 2 }, /Invalid stage-placement splice/)
rejects(p => { p.views[0].operations[0].insertNodeKeys = ['absent'] }, /Unknown stage-placement node/)
rejects(p => { p.views[0].resultSha256 = 'wrong-result' }, /stage-placement result/)
// The published calendar predates the new prerequisites. Only the replay copy
// may recover the old graph, and its complete predecessor digest must match.
const stochasticsDeck = { goalId: 'ffbdd7a9-45c6-54f1-988c-58256ca05eeb',
  previousRequires: ['858113c5-e53b-57bb-b01f-ba95c3ddcb6f'] }
const lowerDeckId = '4eefbd04-9e49-41ea-a087-9ad6ac71ec5a'
const originalTags = ['srs-deck', 'memorization']
const linearAlgebraDeck = { goalId: 'bd55594a-3e06-5097-8324-4f2f1349fd2a',
  previousRequires: ['b9bbd2a8-1379-5ffb-817f-41467d48abef'] }
const dimensions = 'f4df008d-fcd4-5ba3-821b-2ee8bd8a1180'
const originalText = { description: 'Prüfen', descriptionEn: 'Check' }
const busModel = '0c44524c-f617-5076-8acf-729cd5515c14'
const coefficient = 'd81bc960-4eff-5c87-90b8-fec8e1cb8b3a'
const variable = '5927ca6a-91d5-4541-84e9-833bbb2cd7df'
const chain = { id: '837b015a-c2a2-5f31-831c-ae16ee2ee6ce', type: 'atomic', requires: [coefficient] }
const oldMetadata = { provider: 'P', description: 'D', altText: 'A', license: 'L' }
const newMetadata = { provider: 'P2', description: 'D2', altText: 'A2', license: 'L2' }
const images = [variable, chain.id, 'd8305a49-6d45-52aa-ab88-9163c3b9f198'].map((id, index) => {
  const prefix = `/assets/goal-visualizations/mathematik/${id}/${id}`
  const common = { type: 'goal-visualization', resourceType: 'image', role: 'primary', skillpilotId: id }
  return {
    id,
    previous: { ...common, url: prefix + (index === 2 ? '.jpg' : '.png'), ...oldMetadata },
    latest: { ...common, url: prefix + '.verteilungen-20261218.png', ...newMetadata },
  }
})
const moments = { id: '6053aeda-84f7-4c2c-98d7-1753a7e26dcc', type: 'atomic', requires: [variable] }
const binomial = '66f432e9-22d3-51a9-8787-35f91db30616'
const normal = '8c32d941-b51c-5663-951c-a610f8900f76'
const approximation = { id: '44dba16e-2e86-56be-974b-a62093ef9211', type: 'atomic', requires: [binomial, normal] }
const originalRequires = [chain.id, binomial, normal, coefficient, variable, moments.id]
const distribution = { id: '9cf020ee-4f6b-554e-97d6-eca3e2aabe99', type: 'atomic', contains: [],
  requires: originalRequires, examData: { reviewStatus: 'released', points: 12, coveredGoalIds: [...originalRequires, 'extra'] } }
const reduced = { ...distribution, requires: [chain.id, approximation.id, moments.id] }
const introId = '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'
const outlook = (value: string) => ({
  learningOutlook: value, learningOutlookEn: value, practicalContextsEn: [value],
  entryGoalIds: [value], milestoneGoalIds: [value],
})
const intro = (prior: boolean) => ({ id: introId, semanticKind: 'orientation', extendedData: {
  orientationOutlook: { paths: [{ id: 'change', ...outlook(prior ? 'old' : 'new') }] },
} })
const harmonic = { id: '2f4b2db0-c4e6-5229-bc51-6b6f189b21e3', type: 'atomic', nodeKind: 'exam',
  examData: { reviewStatus: 'released', points: 12 } }
const rootId = 'c01b1ce9-a667-4a46-b251-ec33ae602b15'
const subject = (prior: boolean) => ({ id: rootId, type: 'cluster', contains: prior ? ['cluster'] : ['cluster', harmonic.id] })
const coursePins = (catalog: { goals: { id: string }[] }) => {
  const before = catalog.goals.slice(0, -1).map(goal => goal.id === rootId ? subject(true) : goal)
  return {
    currentCatalogSha256WithoutLearningUnits: mathDurationViewSha256(catalog),
    harmonicAssessmentSha256: mathDurationViewSha256(harmonic),
    beforeHarmonicAssessmentSha256WithoutLearningUnits: mathDurationViewSha256({ goals: before }),
    beforeOutlookSha256WithoutLearningUnits: mathDurationViewSha256({
      goals: before.map(goal => goal.id === introId ? intro(true) : goal),
    }),
  }
}
const late = 'da541e89-01bf-5d65-895d-c1bb86793e1f'
const sample = '1462c189-8679-5f32-bf58-6e81e99e4635'
const events = '71d1fd4d-8471-5f25-94a0-4c531a74783c'
const choices = '1b67aeb4-2a55-531f-94da-283b4e3df5f1'
const lesson = (requires: string[], jurisdiction = ['DE-BY', 'DE-HE'], deck: string[] = [], prior = false) => ({ goals: [
  { id: 'lesson', type: 'atomic', requires },
  { id: 'prism', type: 'atomic', applicability: { jurisdiction: [...jurisdiction] } },
  { id: 'cluster', contains: ['prism'], applicability: { jurisdiction: [...jurisdiction] } },
  { id: dimensions, type: 'atomic', ...(prior ? originalText : { description: 'Einheiten prüfen', descriptionEn: 'Check units' }) },
  { id: busModel, type: 'atomic', nodeKind: 'exam', examData: { points: 2 },
    requires: prior ? ['model'] : ['model', 'check'] },
  ...images.map(({ id, previous }) => ({ ...(id === chain.id ? chain : { id, type: 'atomic' }), resourceLinks: [previous] })),
  moments, approximation, distribution,
  { id: sample, type: 'atomic', requires: ['lesson'] },
  { id: events, type: 'atomic' }, { id: choices, type: 'atomic' },
  { id: linearAlgebraDeck.goalId, type: 'atomic', nodeKind: 'memory',
    requires: prior ? linearAlgebraDeck.previousRequires : [] },
  { id: stochasticsDeck.goalId, type: 'atomic', nodeKind: 'memory', requires: deck, tags: originalTags, extendedData: {} },
  { id: lowerDeckId, type: 'atomic', nodeKind: 'memory', tags: originalTags, extendedData: {} },
  subject(prior), intro(prior), ...(prior ? [] : [harmonic]),
] })
const live = lesson(['new'])
const earlier = lesson(['old'], ['DE-HE'], stochasticsDeck.previousRequires, true)
const delta = {
  ...coursePins(live),
  previousOrientationByPathId: { change: outlook('old') },
  previousCatalogSha256WithoutLearningUnits: mathDurationViewSha256(earlier),
  previousRequiresByGoalId: { lesson: ['old'] },
  bavarianPrism: { goalId: 'prism', clusterId: 'cluster' },
  previousDescriptionsByGoalId: { [dimensions]: originalText },
  addedAssessmentRequiresByGoalId: { [busModel]: ['check'] },
  stochasticsDeck, linearAlgebraDeck,
}
assert.deepEqual(replayEarlierMathCourse(live, delta), earlier)
assert.deepEqual(live, lesson(['new']))
// Even after re-pinning the live catalog, no other tail, parent, task body or prior edit is allowed.
const prefix = live.goals.slice(0, -3)
const root = subject(false)
for (const tail of [
  [root, harmonic, intro(false)], [root, intro(false)], [root, intro(false), harmonic, harmonic],
  [{ ...root, contains: [harmonic.id, 'cluster'] }, intro(false), harmonic],
  [{ ...root, contains: [...root.contains, harmonic.id] }, intro(false), harmonic],
  [{ ...root, id: 'other' }, intro(false), harmonic],
  [root, intro(false), { ...harmonic, examData: { ...harmonic.examData, points: 11 } }],
  [root, intro(false), { ...harmonic, examData: { ...harmonic.examData, reviewStatus: 'draft' } }],
  [root, intro(false), { id: 'extra' }, harmonic],
]) {
  const changed = { goals: [...prefix, ...tail] }
  assert.throws(() => replayEarlierMathCourse(changed, {
    ...delta, currentCatalogSha256WithoutLearningUnits: mathDurationViewSha256(changed),
  }), /harmonic assessment/)
  negatives++
}
assert.throws(() => replayEarlierMathCourse(live, {
  ...delta, beforeHarmonicAssessmentSha256WithoutLearningUnits: 'wrong',
}), /harmonic assessment does not restore/); negatives++
const foreignIntro = intro(false)
foreignIntro.extendedData.orientationOutlook.paths[0].entryGoalIds = ['other']
assert.throws(() => replayEarlierMathCourse({
  goals: [...live.goals.slice(0, -2), foreignIntro, harmonic],
}, delta), /Unreviewed/); negatives++
const invalidOutlooks: MathCoursePrerequisiteDelta['previousOrientationByPathId'][] = [
  { other: outlook('old') }, { change: { ...outlook('old'), title: 'other' } },
  { change: { ...outlook('old'), milestoneGoalIds: ['other'] } },
]
for (const previousOrientationByPathId of invalidOutlooks) {
  assert.throws(() => replayEarlierMathCourse(live, { ...delta, previousOrientationByPathId }),
    /course outlook/); negatives++
}
assert.throws(() => replayEarlierMathCourse(live, {
  ...delta, beforeOutlookSha256WithoutLearningUnits: 'wrong',
}), /course outlook does not restore/); negatives++
for (const change of [{ goalId: 'lesson' }, { previousRequires: ['other'] }]) {
  assert.throws(() => replayEarlierMathCourse(live, {
    ...delta, linearAlgebraDeck: { ...linearAlgebraDeck, ...change },
  }), /deck predecessor/)
  negatives++
  assert.throws(() => replayEarlierMathCourse(live, {
    ...delta, stochasticsDeck: { ...stochasticsDeck, ...change },
  }), /deck predecessor/)
  negatives++
}
const changedTitle = { ...originalText, title: 'other' }
for (const [id, text] of [
  ['lesson', originalText], [dimensions, changedTitle],
  [dimensions, { ...originalText, descriptionEn: 'Check units' }],
] as const) {
  assert.throws(() => replayEarlierMathCourse(live, {
    ...delta, previousDescriptionsByGoalId: { [id]: text },
  }), /Invalid Mathematics course description/)
  negatives++
}
const invalidAssessmentChanges: Record<string, string[]>[] = [
  { lesson: ['new'] }, { [busModel]: ['model'] }, { [busModel]: [] },
]
for (const addedAssessmentRequiresByGoalId of invalidAssessmentChanges) {
  assert.throws(() => replayEarlierMathCourse(live, { ...delta, addedAssessmentRequiresByGoalId }),
    /Invalid Mathematics assessment prerequisite/)
  negatives++
}
const stillRequired = lesson(['new'], undefined, stochasticsDeck.previousRequires)
assert.throws(() => replayEarlierMathCourse(stillRequired, {
  ...delta, ...coursePins(stillRequired),
}), /deck predecessor/); negatives++
assert.throws(() => replayEarlierMathCourse(live, {
  ...delta, bavarianPrism: { ...delta.bavarianPrism, clusterId: 'lesson' },
}), /prism hierarchy/); negatives++
const missingBavaria = lesson(['new'], ['DE-HE'])
assert.throws(() => replayEarlierMathCourse(missingBavaria, {
  ...delta, ...coursePins(missingBavaria),
}), /prism applicability/); negatives++
assert.throws(() => replayEarlierMathCourse(lesson(['drift']), delta), /Unreviewed/); negatives++
const invalidChanges: Record<string, string[]>[] = [{ lesson: ['wrong'] }, { lesson: ['new'] }, { absent: ['old'] }, {}]
for (const previousRequiresByGoalId of invalidChanges) {
  assert.throws(() => replayEarlierMathCourse(live, { ...delta, previousRequiresByGoalId }),
    /Invalid Mathematics course|do not restore/)
  negatives++
}
const task = { goals: [{ ...live.goals[0], examData: {} }, root, intro(false), harmonic] }
assert.throws(() => replayEarlierMathCourse(task, {
  ...delta, ...coursePins(task),
}), /Invalid Mathematics course/); negatives++

// Exercise both catalog transitions. The lesson changes prerequisites only, while
// the dimensions goal changes both descriptions and the decks gain card rules.
const regular = 'srs-deck-rule:regular:math_seki_c13'
const covered = `srs-deck-rule:covered:math_seki_c13:${stochasticsDeck.goalId}:math_stoch_c06`
const closings = ['first', late].map(id => ({
  requires: ['lesson'],
  id, type: 'atomic', nodeKind: 'exam', contains: [],
  examData: { reviewStatus: 'released', coveredGoalIds: ['lesson', dimensions], taskContent: 'Was?',
    scoring: { maxPoints: 4, steps: [{ id: 'A', points: 4, description: 'Alt' }] } },
}))
const updated = live.goals.map(goal => {
  if (goal.id === rootId) return { ...root, contains: [...root.contains, ...closings.map(g => g.id)] }
  if (goal.id === 'lesson') return { ...goal, requires: ['now'] }
  if (goal.id === distribution.id) return reduced
  if (goal.id === dimensions) return { ...goal, description: 'Maße prüfen', descriptionEn: 'Check measurements' }
  if (goal.id === lowerDeckId) return { ...goal, tags: ['srs-deck', regular, 'memorization', covered] }
  if (goal.id === stochasticsDeck.goalId) return { ...goal, tags: [
    ...originalTags, ...['04', '06', '13', '14', '15'].map(n => `srs-deck-rule:regular:math_stoch_c${n}`),
  ] }
  return goal
})
const current = { goals: [...updated, ...closings] }
const currentHash = (id: string) => mathDurationViewSha256(updated.find(g => g.id === id))
const pathB: MathCoursePrerequisiteDelta['pathB'] = {
  previousCatalogSha256WithoutLearningUnits: delta.currentCatalogSha256WithoutLearningUnits,
  assessments: closings.map(g => ({ goalId: g.id, releasedSha256: mathDurationViewSha256(g) })),
  distributionAssessment: { goalId: distribution.id, currentSha256: currentHash(distribution.id), previousRequires: originalRequires },
  skills: {
    lesson: { currentSha256: currentHash('lesson'), previous: { requires: ['new'] } },
    [dimensions]: { currentSha256: currentHash(dimensions), previous: {
      description: 'Einheiten prüfen', descriptionEn: 'Check units',
    } },
  },
  decks: { [stochasticsDeck.goalId]: currentHash(stochasticsDeck.goalId), [lowerDeckId]: currentHash(lowerDeckId) },
}
const finalDelta = { ...delta, currentCatalogSha256WithoutLearningUnits: mathDurationViewSha256(current), pathB }
const unchanged = structuredClone({ current, finalDelta })
assert.deepEqual(replayMathCoursePrerequisites(current, finalDelta), earlier)
assert.deepEqual({ current, finalDelta }, unchanged)
// Even after re-pinning both live goals, only the two specific prerequisites may have been appended.
function replayApplications(lateRequires: string[], sampleRequires: string[], change: object = {}, override: object = {}) {
  const task = { ...closings[1], requires: lateRequires, ...change }
  const draw = { ...current.goals.find(g => g.id === sample)!, requires: sampleRequires }
  const catalog = { goals: current.goals.map(g => g.id === late ? task : g.id === sample ? draw : g) }
  const applicationPreparations = {
    currentSha256ByGoalId: { [late]: mathDurationViewSha256(task), [sample]: mathDurationViewSha256(draw) },
    previousCatalogSha256WithoutLearningUnits: finalDelta.currentCatalogSha256WithoutLearningUnits,
    ...override,
  }
  return replayMathCoursePrerequisites(catalog, {
    ...finalDelta, currentCatalogSha256WithoutLearningUnits: mathDurationViewSha256(catalog),
    pathB: { ...pathB, applicationPreparations },
  })
}
const lateNeeds = ['lesson', events]
const sampleNeeds = ['lesson', choices]
assert.deepEqual(replayApplications(lateNeeds, sampleNeeds), earlier)
for (const [id, other] of [[events, choices], [choices, events]]) {
  for (const needs of [['lesson'], [id, 'lesson'], ['lesson', id, id], ['lesson', 'extra', id], ['lesson', other]]) {
    assert.throws(() => replayApplications(id === events ? needs : lateNeeds, id === choices ? needs : sampleNeeds),
      /Path B application/)
    negatives++
  }
}
assert.throws(() => replayApplications(lateNeeds, sampleNeeds, { examData: { coveredGoalIds: ['lesson', events] } }),
  /Path B applications do not restore/); negatives++
for (const override of [{ currentSha256ByGoalId: {} }, { other: 'unexpected' },
  { currentSha256ByGoalId: { [late]: 'wrong', [sample]: 'wrong' } }]) {
  assert.throws(() => replayApplications(lateNeeds, sampleNeeds, {}, override), /Path B application/)
  negatives++
}
// A re-pinned link must still name the reviewed version. Its former URL is never a delta field.
function replayImages(wrongUrl?: string, extraField?: string) {
  const links: NonNullable<typeof pathB.visualizations>['links'] = {}
  const catalog = { goals: current.goals.map(goal => {
    const image = images.find(item => item.id === goal.id)
    if (!image) return goal
    const link = image.id === wrongUrl ? { ...image.latest, url: image.previous.url } : image.latest
    const previous = image.id === extraField ? { ...oldMetadata, url: image.previous.url } : oldMetadata
    links[image.id] = { currentSha256: mathDurationViewSha256(link), previous }
    return { ...goal, resourceLinks: [link] }
  }) }
  const visualizations = { links, previousCatalogSha256WithoutLearningUnits: finalDelta.currentCatalogSha256WithoutLearningUnits }
  return replayMathCoursePrerequisites(catalog, {
    ...finalDelta, currentCatalogSha256WithoutLearningUnits: mathDurationViewSha256(catalog),
    pathB: { ...pathB, visualizations },
  })
}
assert.deepEqual(replayImages(), earlier)
for (const { id } of images) {
  assert.throws(() => replayImages(id), /Path B visualization:/); negatives++
  assert.throws(() => replayImages(undefined, id), /Path B visualization:/); negatives++
}
const altered = (id: string, change: object) => current.goals.map(g => g.id === id ? { ...g, ...change } : g)
for (const goals of [
  [...updated, ...closings.slice().reverse()], [...updated, closings[0]],
  altered(rootId, { contains: [...root.contains, late, 'first'] }),
  altered('cluster', { contains: ['prism', 'first'] }),
  altered(late, { examData: { reviewStatus: 'draft' } }),
  altered('first', { title: 'other' }), altered('lesson', { requires: [] }),
  altered(chain.id, { requires: [] }), altered(moments.id, { requires: [coefficient] }),
  altered(distribution.id, { title: 'other' }),
  altered(dimensions, { descriptionEn: 'other' }),
  altered(stochasticsDeck.goalId, { title: 'other' }),
  altered(lowerDeckId, { tags: [...originalTags, regular, covered] }),
]) {
  assert.throws(() => replayMathCoursePrerequisites({ goals }, {
    ...finalDelta, currentCatalogSha256WithoutLearningUnits: mathDurationViewSha256({ goals }),
  }), /Path B/)
  negatives++
}
for (const rules of [[regular], [regular, covered, regular], [regular, covered + '0'],
  [regular, covered, 'srs-deck-rule:other']]) {
  const changed = { goals: altered(lowerDeckId, { tags: [...originalTags, ...rules] }) }
  const sha = mathDurationViewSha256(changed.goals.find(g => g.id === lowerDeckId))
  assert.throws(() => replayMathCoursePrerequisites(changed, {
    ...finalDelta, currentCatalogSha256WithoutLearningUnits: mathDurationViewSha256(changed),
    pathB: { ...pathB, decks: { ...pathB.decks, [lowerDeckId]: sha } },
  }), /Path B deck/)
  negatives++
}
for (const missing of [binomial, normal]) {
  const goals = altered(approximation.id, { requires: approximation.requires.filter(key => key !== missing) })
  assert.throws(() => replayMathCoursePrerequisites({ goals }, {
    ...finalDelta, currentCatalogSha256WithoutLearningUnits: mathDurationViewSha256({ goals }),
  }), /Missing Mathematics Path B distribution prerequisite via/)
  negatives++
}
// Re-pinning the live task cannot authorize editing coverage, marks or another edge.
const change = pathB.distributionAssessment
for (const modified of [
  distribution, { ...reduced, requires: reduced.requires.slice().reverse() }, { ...reduced, requires: [chain.id] },
  { ...reduced, requires: [chain.id, moments.id] },
  { ...reduced, requires: [chain.id, binomial, normal, moments.id] },
  { ...reduced, requires: [...reduced.requires, 'extra'] },
  { ...reduced, examData: { ...reduced.examData, coveredGoalIds: reduced.requires } },
  { ...reduced, examData: { ...reduced.examData, coveredGoalIds: originalRequires } },
  { ...reduced, examData: { ...reduced.examData, points: 11 } },
]) {
  const changed = { goals: altered(distribution.id, modified) }
  assert.throws(() => replayMathCoursePrerequisites(changed, {
    ...finalDelta, currentCatalogSha256WithoutLearningUnits: mathDurationViewSha256(changed),
    pathB: { ...pathB, distributionAssessment: { ...change, currentSha256: mathDurationViewSha256(modified) } },
  }), /Path B distribution|Unreviewed/)
  negatives++
}
const invalidPathB: Partial<typeof pathB>[] = [
  { distributionAssessment: { ...change, goalId: 'other' } },
  { distributionAssessment: { ...change, previousRequires: [...originalRequires, variable] } },
  { distributionAssessment: { ...change, previousRequires: originalRequires.filter(key => key !== variable) } },
  { distributionAssessment: Object.assign({}, change, { examData: distribution.examData }) },
  { assessments: [] }, { assessments: [pathB.assessments[0], pathB.assessments[0]] },
  { skills: { lesson: { ...pathB.skills.lesson, previous: { requires: ['now'] } } } },
  { skills: { [dimensions]: { ...pathB.skills[dimensions], previous: { description: 'Einheiten prüfen' } } } },
  { decks: { [linearAlgebraDeck.goalId]: currentHash(linearAlgebraDeck.goalId) } },
  { skills: {} }, { decks: {} }, { previousCatalogSha256WithoutLearningUnits: 'wrong' },
]
for (const invalid of invalidPathB) {
  assert.throws(() => replayMathCoursePrerequisites(current, {
    ...finalDelta, pathB: { ...pathB, ...invalid },
  }), /Path B|Unreviewed/)
  negatives++
}
assert.throws(() => replayMathCoursePrerequisites(live, finalDelta), /Unreviewed/); negatives++

// A reviewed edit of a goal keeps what the goal had before. Its first former value stays through later edits.
const picture = { type: 'goal-visualization', url: '/old.png', altText: 'Alt', provider: 'P' }
const withPicture = (goal: (typeof current.goals)[number], data = picture) => ({ ...goal, resourceLinks: [data] })
const unedited = { goals: current.goals.map(goal => goal.id === chain.id ? withPicture(goal) : goal) }
const edit = (text: string, requires: string[], url: string) => ({ goals: unedited.goals.map(goal => goal.id === chain.id
  ? { ...withPicture(goal, { ...picture, url }), description: text, requires } : goal.id === moments.id ? { ...goal, title: text } : goal) })
const [firstEdit, secondEdit] = [edit('Neu', [], '/new.png'), edit('Neuer', [variable], '/newer.png')]
const describe = (catalog: typeof unedited) => ({ goals: catalog.goals.map(goal => goal.id === chain.id
  ? { description: 'Alt', ...goal } : goal.id === moments.id ? { title: 'Alt', ...goal } : goal) })
const start = describe(unedited)
const firstLayer = recordMathGoalEditions(firstEdit, start, undefined)!
const secondLayer = recordMathGoalEditions(secondEdit, firstEdit, firstLayer)!
assert.deepEqual(firstLayer.goals[chain.id].previous, { description: 'Alt', requires: chain.requires, picture: { url: '/old.png' } })
assert.deepEqual(secondLayer.goals[chain.id].previous, firstLayer.goals[chain.id].previous)
assert.deepEqual(secondLayer.goals[moments.id].previous, { title: 'Alt' })
assert.equal(recordMathGoalEditions(start, secondEdit, secondLayer), undefined)
const editedGoals = altered(chain.id, { requires: [...chain.requires, variable] })
const replayEdition = (previous: object, before = mathDurationViewSha256(current), goals = editedGoals, id = chain.id) => replayMathCoursePrerequisites({ goals }, {
  ...finalDelta, currentCatalogSha256WithoutLearningUnits: mathDurationViewSha256({ goals }),
  goalEditions: {
    goals: { [id]: { currentSha256: mathDurationViewSha256(goals.find(goal => goal.id === id)), previous } }, previousCatalogSha256WithoutLearningUnits: before,
  },
})
assert.deepEqual(replayEdition({ requires: chain.requires }), earlier)
for (const previous of [{}, { requires: [...chain.requires, variable] }, { contains: [] }, { examData: {} }, { picture: {} }, { picture: { role: 'primary' } }]) {
  assert.throws(() => replayEdition(previous), /Invalid Mathematics goal edition/); negatives++
}
assert.throws(() => replayEdition({ requires: [] }), /goal editions do not restore/); negatives++
assert.throws(() => replayEdition({ requires: chain.requires }, 'wrong'), /goal editions do not restore/); negatives++
// An English text that a picture got later is recorded as absent, and the replay takes it off again.
const [{ id: pictured, previous: untranslated }] = images
const translated = altered(pictured, { resourceLinks: [{ ...untranslated, altTextEn: 'Later' }] })
const translation = recordMathGoalEditions({ goals: translated }, current, undefined)!
assert.deepEqual(translation.goals[pictured].previous, { picture: { altTextEn: null } })
assert.deepEqual(replayEdition(translation.goals[pictured].previous, undefined, translated, pictured), earlier)
assert.equal(recordMathGoalEditions(current, { goals: translated }, translation), undefined)
for (const picture of [{ titleEn: null }, { url: null }, { altTextEn: 'Later' }]) {
  assert.throws(() => replayEdition({ picture }, undefined, translated, pictured), /Invalid Mathematics goal edition/); negatives++
}

// The wording of an exam may be corrected in place. Its steps and points stay, any other change needs a new edition.
const formerExam = closings[0].examData
const graded = (points: number, description: string) => ({ maxPoints: 4, steps: [{ id: 'A', points, description }] })
const worded = (exam: object) => altered('first', { examData: { ...formerExam, ...exam } })
const reworded = worded({ taskContent: 'Was? Begründe.', scoring: graded(4, 'Neu') })
const wording = recordMathGoalEditions({ goals: reworded }, current, undefined)!
assert.deepEqual(wording.goals.first.previous, { exam: { taskContent: 'Was?', scoring: formerExam.scoring } })
assert.deepEqual(replayEdition(wording.goals.first.previous, undefined, reworded, 'first'), earlier)
assert.equal(recordMathGoalEditions(current, { goals: reworded }, wording), undefined)
for (const [exam, goals] of [
  [{}, reworded], [{ reviewStatus: 'draft' }, reworded], [{ taskContent: 'Was? Begründe.' }, reworded], [{ solutionContent: 'Weil' }, reworded],
  [{ scoring: graded(4, 'Neu') }, reworded], [{ scoring: formerExam.scoring }, worded({ scoring: graded(3, 'Neu') })],
] as const) {
  assert.throws(() => replayEdition({ exam }, undefined, goals, 'first'), /Invalid Mathematics goal edition/); negatives++
}
assert.throws(() => replayEdition({ exam: { taskContent: 'Was?' } }, undefined, reworded, 'first'), /goal editions do not restore/); negatives++

// Pinning a changed result cannot bypass the caller's existing strict compiler.
// This helper only transports authored tree operations; it does not approve goals.
console.log(`Mathematics duration stage-placement replay passed: immutable successful replay and ${negatives} fail-closed cases.`)
