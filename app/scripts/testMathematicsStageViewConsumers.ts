// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { PROVISIONAL_STAGE_PLAN_UNITS } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { prepareLandscapeEntries } from '../src/hooks/useLandscapes'
import { applyCompositionViewProjection } from '../src/utils/compositionViewRuntime'
import { collectCompositionProjectionRoleGoalIds, type CompositionViewNode } from '../src/utils/authoring/compositionViewAuthoring'

const root = resolve(import.meta.dirname, '../..')
const directory = resolve(root, process.argv[2] ?? 'curricula/DE/Gymnasium/composition-views/mathematik')
const identities: ReadonlyMap<string, string> = new Map(PROVISIONAL_STAGE_PLAN_UNITS.flatMap(stage =>
  stage.viewNodeIds.map(id => [id, stage.key] as const)))
const checkStage = (node: { id: string; label: string }) => {
  const expected = /^Sekundarstufe II\b/u.test(node.label) ? 'sek2'
    : /^Sekundarstufe I\b/u.test(node.label) ? 'sek1' : undefined
  if (expected) assert.equal(identities.get(node.id), expected,
    `The real map consumer does not recognize stage wrapper ${node.id}: ${node.label}`)
}
// The stage key and the authored wrapper ID are different contracts. This was
// invisible to schema validation and caused complete Sek-II contents to sit
// outside the shared stage board while backend S/L stayed correct.
assert.throws(() => checkStage({ id: 'sek2', label: 'Sekundarstufe II' }), /does not recognize/)
// In the Länder and the previous national course, an explicit preparation
// overrides even a broad target subtree. The new national LK teaches the
// complex plane as a regular goal in its own extension.
const coordinates = 'b2fab23f-4b80-5f94-97a8-4e821a1bb642'
const addition = '22b66c1e-50b1-505f-a388-c39131a4e1c3'
const translation = 'f198e1c7-2c58-4c41-a444-7b3b4040b07e'
const vector = '94b48b93-473f-4bc5-8c93-8c1a5e2cd1a6'
const translationViews = new Set(['by-lk', 'by-sekii-lk', ...['gk', 'lk'].flatMap(course =>
  [`he-${course}`, `he-${course}-g8`, `he-${course}-g9`, `he-sekii-${course}`])].map(id => `de-${id}.view.json`))
const catalog = JSON.parse(readFileSync(resolve(root,
  'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'), 'utf8'))
const entries = prepareLandscapeEntries([catalog])
const byId = new Map(entries[0].goals.map(goal => [goal.id, goal]))
// Historical results stay bound to the mixed task. Neither new task needs
// the other one, and together they account for the original five claims.
const historical = byId.get('a8525adc-fad3-53f5-953f-213bd37b09e8')!
assert.deepEqual(catalog.goals.find((goal: { id: string }) => goal.id === historical.id).extendedData, {
  applicabilityProjection: 'excluded', applicabilityMappingInheritance: 'boundary',
})
const core = byId.get('95445a98-d6c5-53e5-b4d9-b11e8a0ea962')!
const extension = byId.get('29a3514b-f2fa-577f-8888-f0bd6f408194')!
const matrix = byId.get('eda8580e-1f10-5dbd-9aaf-92367f40a6bd')!
const product = '9a0987cd-1e6e-5c09-a602-9fda43b8f655'
const basis = '8dc2c87a-cfc6-5f15-89e5-634107f5c9c7'
assert.deepEqual(new Set(matrix.requires), new Set([product, basis]))
assert.deepEqual(extension.requires, [matrix.id])
assert.deepEqual(extension.examData!.coveredGoalIds, [matrix.id])
assert.deepEqual(core.requires, historical.requires.filter(id => id !== matrix.id))
assert.deepEqual(core.examData!.coveredGoalIds, historical.examData!.coveredGoalIds?.filter(id => id !== matrix.id))
for (const task of [historical, core, extension]) {
  const dependencies = new Set(task.requires)
  for (const id of dependencies) {
    const goal = byId.get(id)!
    for (const next of [...goal.contains, ...goal.requires]) dependencies.add(next)
  }
  assert(!dependencies.has(translation))
  assert(!task.examData!.coveredGoalIds?.includes(translation))
  assert(![historical, core, extension].some(other => dependencies.has(other.id)))
  if (task === core) {
    assert(!dependencies.has(matrix.id) && !dependencies.has(basis))
    assert(dependencies.has(product))
  }
}
assert.deepEqual(new Set(byId.get(translation)!.requires), new Set([addition, vector]))
let preparations = 0
let stages = 0
const files = readdirSync(directory).filter(name => name.endsWith('.view.json'))
assert.equal(files.length, 100)
const published: Record<string, string> = JSON.parse(gunzipSync(readFileSync(resolve(root,
  'backend/src/main/resources/curriculum-compatibility/mathematik-20261217.json.gz'))).toString('utf8'))
const national = files.filter(filename => filename.startsWith('de-de-')).sort()
assert.equal(national.length, 5)
assert.deepEqual(Object.keys(published).sort(), national)
const cases = [
  ...files.map(filename => ({ filename, text: readFileSync(resolve(directory, filename), 'utf8'),
    newCourse: national.includes(filename) })),
  ...Object.entries(published).map(([filename, text]) => ({ filename, text, newCourse: false })),
]
for (const { filename, text, newCourse } of cases) {
  const view = JSON.parse(text)
  const nationalLk = newCourse && filename.endsWith('-lk.view.json')
  const leafOrder: string[] = []
  const visit = (nodes: CompositionViewNode[]) => nodes.forEach(node => {
    if (node.kind !== 'structure') {
      if (node.kind !== 'landscapeEntry') leafOrder.push(node.goalId)
      return
    }
    checkStage(node)
    if (/^Sekundarstufe II?\b/u.test(node.label)) stages += 1
    visit(node.children)
  })
  visit(view.rootNodes)
  const roles = collectCompositionProjectionRoleGoalIds(view.rootNodes, byId)
  if (national.includes(filename)) {
    // Both formerly published GK views included the complex exercises.
    // Their saved sections remain available independently of today's selection.
    // Since 27 December 2026 the blocks of today's course close with their own tasks, so both exercises left it.
    const offered = newCourse ? nationalLk : view.scope.stage !== 'SekI'
    assert.equal(roles.targetGoalIds.has(core.id), !newCourse && offered, filename)
    assert.equal(roles.targetGoalIds.has(extension.id), !newCourse && offered, filename)
    assert.equal(roles.targetGoalIds.has('1eb0b286-2dac-5164-8d39-cd36c5704bc4'), offered, filename)
  }
  if (newCourse) {
    assert.equal(roles.targetGoalIds.has(addition), nationalLk, filename)
    assert.equal(roles.targetGoalIds.has('8e18154d-41d6-592e-ba98-537edad338e8'), nationalLk, filename)
    // The older practice task and the former closing task on roots of unity left the course together.
    for (const id of ['0908a10d-9b8c-4c09-8e8f-04e236bd2af8', 'd4c44697-d842-4346-be8f-38c3b9a305a4']) {
      assert(!roles.targetGoalIds.has(id), filename)
    }
  }
  const needed = !newCourse && roles.targetGoalIds.has(addition)
  assert.equal(roles.targetGoalIds.has(coordinates), nationalLk, filename)
  assert.equal(roles.prerequisiteOnlyGoalIds.has(coordinates), needed, filename)
  const [projected] = applyCompositionViewProjection(entries, view)
  const places = projected.compositionPreparationPlacements?.filter(p => p.goalId === coordinates) ?? []
  assert.equal(places.length, Number(needed), filename)
  const included = nationalLk || translationViews.delete(filename)
  assert.equal(roles.targetGoalIds.has(translation), included, filename)
  assert(!projected.compositionPreparationPlacements?.some(p => p.goalId === translation), filename)
  // Follow only connected children. Unattached canonical goals remain in the
  // lookup table even when the learner has no such goal in this view.
  const projectedById = new Map(projected.goals.map(goal => [goal.id, goal]))
  const reachable = new Set(projected.goals.filter(g => g.tags?.includes('root')).map(g => g.id))
  for (const id of reachable) {
    const children = projectedById.get(id)!.contains
    if (children.includes(translation)) {
      assert.equal(children[children.indexOf(translation) - 1], addition, filename)
    }
    for (const child of children) reachable.add(child)
  }
  assert(!roles.targetGoalIds.has(historical.id) && !roles.prerequisiteOnlyGoalIds.has(historical.id), filename)
  assert(!reachable.has(historical.id), filename)
  assert.equal(reachable.has(translation), included, filename)
  if (newCourse) assert.equal(reachable.has(coordinates), nationalLk, filename)
  if (included) {
    const jurisdiction = nationalLk ? undefined : filename.startsWith('de-he-') ? 'DE-HE' : 'DE-BY'
    assert.equal(view.scope.jurisdiction, jurisdiction, filename)
    if (view.scope.jurisdiction === 'DE-BY') assert.equal(view.scope.courseProfile, 'LK', filename)
    assert.equal(leafOrder.filter(id => id === translation).length, 1, filename)
    assert(leafOrder.includes(vector) && leafOrder.indexOf(vector) < leafOrder.indexOf(coordinates), filename)
    assert(leafOrder.indexOf(coordinates) < leafOrder.indexOf(addition), filename)
    assert.equal(leafOrder.indexOf(translation), leafOrder.indexOf(addition) + 1, filename)
    assert(roles.targetGoalIds.has(vector)
      || projected.compositionPreparationPlacements?.some(p => p.goalId === vector), filename)
  }
  if (needed) {
    preparations++
    assert(!projected.goals.some(goal => goal.contains.includes(coordinates)), filename)
  }
}
assert.equal(preparations, 70)
assert.deepEqual([...translationViews], [])
console.log(`Mathematics source/consumer stage identity: ${files.length} views, ${national.length} published predecessors, ${stages} stage wrappers PASS`)
