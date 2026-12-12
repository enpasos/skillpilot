// SPDX-License-Identifier: Apache-2.0
// Hold the projection code and catalog fixed to isolate the effect of the 21 edited views.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { loadCanonicalCatalog } from '../../../../../../../app/scripts/deriveKnowledgeContext.ts'
import { KnowledgeContextIndex } from '../../../../../../../app/scripts/lib/knowledgeContext.ts'
import { checkViewLearningUnits } from '../../../../../../../app/scripts/lib/viewLearningUnits.ts'
import type { SkillLandscape } from '../../../../../../../app/src/landscapeTypes.ts'
import type { ViewUnitProjection } from '../../../../../../../app/src/utils/compositionViewUnits.ts'

const catalog = loadCanonicalCatalog()
const graph = new KnowledgeContextIndex(catalog).graph
const moves: string[] = []
const sections = (p: ViewUnitProjection) => new Map(p.units.map(u =>
  [u.id, [u.goalId, u.label, u.labelEn, u.parentUnitId, u.openingGoalId]]))
const places = (p: ViewUnitProjection) => new Map(p.units.flatMap(u => [
  ...u.ownGoalIds.map(id => [id, 'target:' + u.id] as const),
  ...u.preparationGoalIds.map(id => [id, 'preparation:' + u.id] as const),
]))
type Capture = { block: { goalId: string, atomicGoalIds: string[] } }

for (const [family, subject, pattern, views, merged] of [
  ['be-math', 'Mathematik', /^de-(bb|be|de|hb|ni)-(gk|lk|seki)\.view\.json$/, 15, 5],
  ['sn-physics', 'Physik', /^de-(de-gym-sekii-physics|sn|sn-sekii)-(gk|lk)\.view\.json$/, 6, 3],
] as const) {
  const fixture = JSON.parse(readFileSync('backend/src/test/resources/fixtures/' + family + '-before-placement-20261212.json', 'utf8'))
  const pending = new Map(Object.entries<Capture>(fixture.cases))
  const dir = 'curricula/DE/Gymnasium/composition-views/' + subject.toLowerCase() + '/'
  const files = readdirSync(dir).filter(name => pattern.test(name)).sort().map(name => dir + name)
  assert.equal(files.length, views)
  const doc = catalog.find(d => d.subject === subject)!
  const measure = (read: (file: string) => string) => checkViewLearningUnits(
    files.map(file => JSON.parse(read(file))), new Map([[doc.landscapeId, doc as SkillLandscape]]), graph,
  ).configurations
  const before = measure(file => execFileSync('git', ['show', fixture.sourceCommit + ':' + file],
    { encoding: 'utf8', maxBuffer: 40e6 }))
  const after = measure(file => readFileSync(file, 'utf8'))
  assert.deepEqual(after.map(row => row.label), before.map(row => row.label))
  assert.equal(after.length, views + merged)
  assert.equal(after.filter(row => row.viewIds.length === 2).length, merged)
  for (const [index, { projection: next, label }] of after.entries()) {
    const old = before[index].projection
    assert.deepEqual(sections(next), sections(old), label)
    assert.deepEqual([...next.structureNodeIds].sort(), [...old.structureNodeIds].sort(), label)
    assert.deepEqual([...next.goalIdsOutsideUnits].sort(), [...old.goalIdsOutsideUnits].sort(), label)
    const a = places(old), b = places(next)
    assert.deepEqual(new Set(b.keys()), new Set(a.keys()), label)
    for (const [id, place] of a) {
      if (b.get(id) === place) continue
      assert.equal(b.get(id)!.split(':')[0], place.split(':')[0], label)
      moves.push(id)
    }
    for (const [key, { block }] of pending) {
      const prefix = 'composition:' + next.viewId + ':structure:'
      if (!block.goalId.startsWith(prefix)) continue
      assert(sections(next).has(block.goalId.slice(prefix.length)), key)
      // A filtered unit list and a stored plan can differ even before an edit.
      const absent = block.atomicGoalIds.filter(id => !b.has(id) && !next.goalIdsOutsideUnits.includes(id))
      if (absent.length) console.log(key, 'outside both unit projections:', absent.join(' '))
      pending.delete(key)
    }
  }
  assert.equal(pending.size, 0)
  console.log(subject, views, 'views +', merged, 'merged courses')
}
assert.deepEqual(moves.sort(), [
  ...Array(13).fill('f9d284a3-1a47-4aaa-bde2-3dac1c3bb0f0'),
  ...Array(16).fill('3d8f5e4c-8f7b-49cf-bd83-1d9876db5bf6'),
  ...Array(6).fill('bbee4c52-4e95-5529-990f-706aa99316a3'),
  ...Array(6).fill('28884133-b448-5eb2-a589-8907a78d7687'),
  ...Array(3).fill('dc7dd287-6eac-574d-818d-65cfb23a2d94'),
].sort())
