import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { countLeadingGoals, buildGoalPath, pathClosure, placeGoals, type GoalPathData } from './goalPath'
import { goalPathExamples } from './publicLearningMap'
import { goalPathAddress, goalPathRoute } from './goalPathSource'
import { shouldRunApplicationCore } from './rootRoutePolicy'

const goal = (id: string, requires: string[], stage?: number, subject = 'm', opening?: boolean) =>
  ({ id, title: id, description: id, subject, stage, opening, requires })
const data = (goals: GoalPathData['goals']): GoalPathData => ({ goalId: 'goal', address: '/weg/goal', subjects: [{ id: 'm', title: 'M' }, { id: 'p', title: 'P' }],
  stages: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }], timed: true, goals })

// Between two equally long ways the one in the goal's own subject is the spine; everything else joins where it is needed first.
const path = buildGoalPath(data([
  goal('why', [], undefined, 'm', true), goal('one', ['why'], 0), goal('two', ['one'], 0), goal('other', ['one'], 0, 'p'),
  goal('beside', [], 1), goal('late', [], undefined), goal('goal', ['two', 'other', 'beside', 'late'], 1),
]), 6)!
assert.deepEqual(path.spine, ['why', 'one', 'two', 'goal'])
assert.equal(path.steps.size, 7, 'every goal has its place')
assert.equal(path.steps.get('other')!.spineStep, 3)
assert.equal(path.steps.get('beside')!.onSpine, false)
assert.deepEqual(path.bands.map(band => band.stage), [0, 1])
const stageOf = (id: string) => path.bands.find(band => path.steps.get(id)!.row >= band.firstRow && path.steps.get(id)!.row < band.firstRow + band.rows)!.stage
assert.equal(stageOf('why'), 0, 'an opening stands with the first goal that needs it')
assert.equal(stageOf('late'), 1, 'a goal without a place in the course stands with the goal that needs it')
for (const [id, needs] of path.needs) for (const need of needs) {
  assert.ok(path.steps.get(need)!.row < path.steps.get(id)!.row, `${need} stands before ${id}`)
}
assert.deepEqual([...pathClosure('two', path.needs)].sort(), ['one', 'two', 'why'])
assert.deepEqual([...pathClosure('one', path.neededBy)].sort(), ['goal', 'one', 'other', 'two'])

// A goal the course teaches later than what needs it does not turn the path around.
const late = buildGoalPath(data([goal('early', ['later'], 0), goal('later', [], 1), goal('goal', ['early'], 1)]), 6)!
assert.ok(late.steps.get('later')!.row < late.steps.get('early')!.row)
assert.deepEqual(late.spine, ['later', 'early', 'goal'])

// Names of goals outside the answer are left out; a circle is no path; a goal alone is one.
assert.deepEqual(buildGoalPath(data([goal('goal', ['elsewhere'], 1)]), 6)!.spine, ['goal'])
assert.equal(buildGoalPath(data([goal('goal', ['x'], 1), goal('x', ['goal'], 1)]), 6), null)
assert.equal(buildGoalPath(data([goal('x', [], 1)]), 6), null)

// One row holds the given number beside the spine, and no two goals of a row share a place.
const wide = buildGoalPath(data([...Array.from({ length: 20 }, (_, index) => goal(`side-${index}`, [], 0)),
  goal('goal', Array.from({ length: 20 }, (_, index) => `side-${index}`), 1)]), 6)!
const places = placeGoals(wide, 0.17)
for (let row = 0; row < wide.rowCount; row++) {
  const here = [...wide.steps.values()].filter(step => step.row === row)
  assert.ok(here.filter(step => !step.onSpine).length <= 6)
  assert.equal(new Set(here.map(step => places.get(step.goal.id)!.toFixed(3))).size, here.length)
}
assert.ok([...places.values()].every(x => x >= -1 && x <= 1))

// The button on the map counts what leads to a goal without loading its path.
const needs = new Map([['a', {}], ['b', { requires: ['a'] }], ['c', { requires: ['a', 'b'] }], ['far', { requires: ['c', 'elsewhere'] }], ['unit', { contains: ['a'] }]])
assert.deepEqual(['a', 'b', 'c', 'far', 'unit'].map(id => countLeadingGoals(needs, id)), [0, 1, 2, null, 0])

// The addresses, and the pages that need neither the catalogs nor a learner.
assert.deepEqual(goalPathRoute('/weg/induktionsgesetz-eb1ea150'), { name: 'induktionsgesetz-eb1ea150', language: 'de' })
assert.deepEqual(goalPathRoute('/path/law-of-induction-eb1ea150/'), { name: 'law-of-induction-eb1ea150', language: 'en' })
for (const other of ['/weg', '/weg/', '/weg/a/b', '/wege/a', '/explorer/eb1ea150']) assert.equal(goalPathRoute(other), null, other)
assert.equal(goalPathAddress('eb1ea150-ec6c-5000-bce3-f46c820dccf8', 'en'), '/path/eb1ea150')
assert.equal(goalPathAddress('65ab1087-a09e-5da38-31a0-3fcb04718ac6', 'de'), '/weg/65ab1087', 'some goals of Politics and Economics have a longer third group')
assert.equal(goalPathAddress('mem_de_gym_powi_democracy_law', 'de'), '/weg/mem_de_gym_powi_democracy_law', 'a deck with a name keeps it')
assert.equal(shouldRunApplicationCore('/weg/induktionsgesetz-eb1ea150'), false)
assert.equal(shouldRunApplicationCore('/explorer/eb1ea150'), true)

// Every example is in the sitemap and has its preview pictures.
const sitemap = readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8')
for (const language of ['de', 'en'] as const) {
  assert.equal(goalPathExamples(language).length, 3)
  for (const { path: address } of goalPathExamples(language)) {
    assert.equal(goalPathRoute(address)?.language, language)
    assert.ok(sitemap.includes(`<loc>https://skillpilot.com${address}</loc>`), `${address} is in the sitemap`)
  }
  for (const name of [...goalPathExamples(language).map(({ path: address }) => address.slice(-8)), 'path']) {
    const picture = readFileSync(new URL(`../../public/path-previews/${name}.${language}.jpg`, import.meta.url))
    assert.ok(picture.length > 20_000 && picture.length < 300_000, `${name}.${language}.jpg has the size of a preview picture`)
  }
}
console.log('goalPath: ok')
