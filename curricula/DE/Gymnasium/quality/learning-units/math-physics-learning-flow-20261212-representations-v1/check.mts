// SPDX-License-Identifier: Apache-2.0
// Recover the exact authored delta and check the new places against W(g).
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { loadCanonicalCatalog } from '../../../../../../app/scripts/deriveKnowledgeContext.ts'
import { KnowledgeContextIndex } from '../../../../../../app/scripts/lib/knowledgeContext.ts'
import type { CompositionView, CompositionViewNode } from '../../../../../../app/src/utils/authoring/compositionViewAuthoring.ts'

const base = 'c5277b0affc91b25e27fbe5e0e8fcf5be4c12cda'
const previous = (path: string) => execFileSync('git', ['show', base + ':' + path], { encoding: 'utf8', maxBuffer: 40e6 })
const root = 'curricula/DE/Gymnasium/'
const mathFile = root + 'canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'
assert.equal(readFileSync(mathFile, 'utf8'), previous(mathFile), 'Keep the entire DE/EN catalog and all scoring data')
const catalog = loadCanonicalCatalog()
const math = catalog.find(doc => doc.subject === 'Mathematik')!
const model = new KnowledgeContextIndex(catalog)
const goals = new Map(math.goals.map(goal => [goal.id, goal]))
const key = (id: string) => math.landscapeId + ':' + id
const cases = [
  { preparation: 'f9d284a3-1a47-4aaa-bde2-3dac1c3bb0f0', task: '4553367f-6265-511b-8632-46d99109e69b',
    anchor: 'e09072f9-67d9-412c-b872-24ecbf329232', knowledge: 28, files: /^de-(?:(?:bb|be|hb)-(?:gk|lk|seki)|de-seki)\.view\.json$/ },
  { preparation: '3d8f5e4c-8f7b-49cf-bd83-1d9876db5bf6', task: 'e5055665-89ae-5be6-8fc7-42a9e991d63d',
    anchor: 'e55edcb9-2184-4a24-890e-70cc91028990', knowledge: 34, files: /^de-(?:bb|be|de|ni)-(?:gk|lk|seki)\.view\.json$/ },
]

function atoms(id: string): string[] {
  const goal = goals.get(id)
  assert(goal, id)
  return goal.contains?.length ? goal.contains.flatMap(atoms) : [id]
}

function* entries(children: CompositionViewNode[]): Generator<{
  siblings: CompositionViewNode[], entry: CompositionViewNode, ids: string[], regular: boolean
}> {
  for (const entry of children) {
    if (entry.kind === 'structure') yield* entries(entry.children)
    else if (entry.kind === 'goalEntry' || entry.kind === 'canonicalSubtree') {
      const ids = entry.kind === 'goalEntry' ? [entry.goalId] : atoms(entry.goalId)
      yield { siblings: children, entry, ids, regular: entry.projectionRole !== 'prerequisiteOnly' }
    }
  }
}

const dir = root + 'composition-views/mathematik/'
const files = readdirSync(dir).filter(name => name.endsWith('.view.json')).sort()
assert.equal(files.length, 100)
const moved = new Set<string>()
const totals = [0, 0]
for (const name of files) {
  const view: CompositionView = JSON.parse(previous(dir + name))
  for (const [i, trial] of cases.entries()) {
    if (!trial.files.test(name)) continue
    const refs = [...entries(view.rootNodes)]
    const markers = refs.filter(r => r.entry.goalId === trial.preparation && !r.regular && r.entry.acquisitionPlacement === true)
    const anchors = refs.filter(r => r.regular && r.ids.includes(trial.anchor))
    assert.equal(markers.length, 1, name)
    assert.equal(anchors.length, 1, name)
    const [{ siblings: source, entry: marker }] = markers
    const [{ siblings: dest, entry: anchor }] = anchors
    assert.notEqual(source, dest, name)
    assert(refs.some(r => r.regular && r.entry.goalId === trial.task && r.siblings === source), name)
    source.splice(source.indexOf(marker), 1)
    dest.splice(dest.indexOf(anchor), 0, marker)

    const earlier = new Set<string>()
    for (const ref of entries(view.rootNodes)) {
      if (ref.entry === marker) break
      if (ref.regular || ref.entry.acquisitionPlacement === true) for (const id of ref.ids) earlier.add(key(id))
    }
    const required = model.securedKeys(key(trial.preparation))
    assert.equal(required.length, trial.knowledge)
    assert.deepEqual(required.filter(id => !earlier.has(id)), [], name)
    moved.add(view.viewId)
    totals[i]++
  }
  assert.equal(readFileSync(dir + name, 'utf8'), JSON.stringify(view, null, 2) + '\n', name)
}
assert.deepEqual(totals, [10, 12])
assert.equal(moved.size, 15)
console.log('100 views. Exactly 10 J8 and 12 J10 preparation moves in 15 views. All 28 and 34 secured goals precede them.')
