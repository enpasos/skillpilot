// SPDX-License-Identifier: Apache-2.0
// Reconstruct only the C2 order delta. Both projections use the same live catalog.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { auditTransitiveMinimality } from '../../../../../../../app/scripts/auditTransitiveMinimality.ts'
import { loadCanonicalCatalog } from '../../../../../../../app/scripts/deriveKnowledgeContext.ts'
import { KnowledgeContextIndex } from '../../../../../../../app/scripts/lib/knowledgeContext.ts'
import { checkViewLearningUnits } from '../../../../../../../app/scripts/lib/viewLearningUnits.ts'
import type { SkillLandscape } from '../../../../../../../app/src/landscapeTypes.ts'
import type { CompositionStructureNode, CompositionView, CompositionViewNode } from '../../../../../../../app/src/utils/authoring/compositionViewAuthoring.ts'
import type { ViewUnitProjection } from '../../../../../../../app/src/utils/compositionViewUnits.ts'

const receipt: {
  unitsGoalId: string, massGoalId: string, knowledgeSha256: string
  views: { path: string, viewId: string, previousSha256: string, currentSha256: string,
    parentId: string, previousIndex: number, currentIndex: number }[]
} = JSON.parse(readFileSync(new URL('./reference-place-successor.actual.json', import.meta.url), 'utf8'))
const { unitsGoalId: units, massGoalId: mass } = receipt
const sha = (s: string) => createHash('sha256').update(s).digest('hex')
const catalog = loadCanonicalCatalog()
const physics = catalog.find(doc => doc.subject === 'Physik')!
const model = new KnowledgeContextIndex(catalog)
const audit = auditTransitiveMinimality(catalog, catalog.map(doc => doc.landscapeId))
assert.deepEqual(audit.findings, [])
assert.deepEqual(audit.atomicNormalFormFindings, [])
assert.deepEqual(audit.explicitTypeMismatchFindings, [])
// W(g) compares secured goal ids only. Changes to a task's text or scoring do not change this digest.
const keys = [...model.graph.atomicKeys(physics.landscapeId)].sort()
const knowledge = keys.map(k => [k, [...model.securedKeys(k)].sort()])
assert.equal(sha(JSON.stringify(knowledge)), receipt.knowledgeSha256)
assert(!model.securedKeys(physics.landscapeId + ':' + mass).includes(physics.landscapeId + ':' + units))

function* groups(nodes: CompositionViewNode[]): Generator<CompositionStructureNode> {
  for (const node of nodes) if (node.kind === 'structure') {
    yield node
    yield* groups(node.children)
  }
}
const dir = 'curricula/DE/Gymnasium/composition-views/physik/'
const files = readdirSync(dir).filter(n => n.endsWith('.view.json')).sort().map(n => dir + n)
assert.equal(files.length, 90)
const after: CompositionView[] = files.map(file => JSON.parse(readFileSync(file, 'utf8')))
const before = structuredClone(after)
assert.equal(receipt.views.length, 6)
for (const row of receipt.views) {
  const view = before[files.indexOf(row.path)]
  assert.equal(view.viewId, row.viewId)
  assert.equal(sha(readFileSync(row.path, 'utf8')), row.currentSha256, row.path)
  const parents = [...groups(view.rootNodes)].filter(group => group.id === row.parentId)
  assert.equal(parents.length, 1)
  const children = parents[0].children
  assert(row.currentIndex < row.previousIndex)
  assert.equal(children[row.currentIndex].goalId, units)
  assert.equal(children[row.currentIndex + 1].goalId, mass)
  children.splice(row.previousIndex, 0, ...children.splice(row.currentIndex, 1))
  assert.equal(sha(JSON.stringify(view, null, 2) + '\n'), row.previousSha256, row.path)
}

const landscape = physics as SkillLandscape
const measure = (views: CompositionView[]) => checkViewLearningUnits(views, new Map([[physics.landscapeId, landscape]]),
  model.graph, undefined, { catalogs: [{ subject: 'physik', landscape }] })
const a = measure(before), b = measure(after)
assert.deepEqual(a.report, b.report)
assert.equal(a.configurations.length, 128)
assert.equal(b.configurations.length, 128)
const reversals = (ids: string[]) => new Set(ids.flatMap((id, i) =>
  model.graph.directAtomicRequires(physics.landscapeId + ':' + id)
    .filter(key => ids.indexOf(key.split(':').at(-1)!) > i).map(key => key + '>' + id)))
const placements = (p: ViewUnitProjection) => p.units.map(u => ({
  ...u, ownGoalIds: [...u.ownGoalIds].sort(), preparationGoalIds: [...u.preparationGoalIds].sort(),
}))
const counted = new Set<string>(), changed = new Set<string>()
let both = 0, merged = 0
for (const [i, old] of a.configurations.entries()) {
  const current = b.configurations[i]
  assert.equal(old.label, current.label)
  if (old.viewIds.length === 2) merged++
  const p = old.projection, q = current.projection
  assert.deepEqual(placements(p), placements(q), old.label)
  assert.deepEqual(p.goalIdsOutsideUnits, q.goalIdsOutsideUnits, old.label)
  const prior = p.targetOrder ?? [], now = q.targetOrder ?? []
  const single = old.viewIds.length === 1 && !old.label.includes(':stored ') && !old.label.startsWith('catalog:')
  if (single) {
    counted.add(old.viewIds[0])
    if (prior.includes(units) && prior.includes(mass)) {
      both++
      assert(now.indexOf(units) < now.indexOf(mass), old.label)
    }
  }
  if (isDeepStrictEqual(prior, now)) continue
  assert(single && prior.indexOf(mass) >= 0 && prior.indexOf(units) > prior.indexOf(mass), old.label)
  changed.add(old.viewIds[0])
  const expected = prior.filter(id => id !== units)
  expected.splice(expected.indexOf(mass), 0, units)
  assert.deepEqual(now, expected, old.label)
  assert.deepEqual(reversals(now), reversals(prior), old.label)
}
assert.equal(counted.size, 90)
assert.equal(both, 50)
assert.equal(merged, 36)
assert.deepEqual(changed, new Set(receipt.views.map(row => row.viewId)))
console.log('C2: 6 of 50 shared target pairs reordered, none reversed. 90 views, 128 configurations, G17 and W(g) verified.')
