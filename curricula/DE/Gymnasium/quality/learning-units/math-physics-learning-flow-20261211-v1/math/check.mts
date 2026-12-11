// SPDX-License-Identifier: Apache-2.0
// Isolate the one reviewed prerequisite in the current canonical catalog.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadCanonicalCatalog } from '../../../../../../../app/scripts/deriveKnowledgeContext.ts'
import { KnowledgeContextIndex } from '../../../../../../../app/scripts/lib/knowledgeContext.ts'
import { projectSourceViewUnits } from '../../../../../../../app/scripts/lib/viewLearningUnits.ts'
import type { SkillLandscape } from '../../../../../../../app/src/landscapeTypes.ts'

const here = dirname(fileURLToPath(import.meta.url))
const gymnasium = resolve(here, '../../../..')
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const change = read(resolve(here, 'mathematik-katalogaenderung.actual.json'))
const rules = '858113c5-e53b-57bb-b01f-ba95c3ddcb6f'
const current = loadCanonicalCatalog()
const math = current.find(landscape => landscape.subject === 'Mathematik')!
const previous = structuredClone(math)
const goal = previous.goals.find(item => item.id === change.goalId)!
assert.deepEqual(goal.requires, ['b1dcc191-d046-50de-984a-ee5c17157628'])
assert.deepEqual(change.previousRequires, [...goal.requires!, rules])
goal.requires = change.previousRequires
const before = new KnowledgeContextIndex(current.map(landscape => landscape === math ? previous : landscape))
const after = new KnowledgeContextIndex(current)
const key = (id: string) => math.landscapeId + ':' + id
const losses = new Map<string, number>()
for (const landscape of current) {
  for (const id of after.graph.atomicKeys(landscape.landscapeId)) {
    const prior = before.securedKeys(id)
    const next = after.securedKeys(id)
    if (prior.length !== next.length) {
      assert.deepEqual(next, prior.filter(item => item !== key(rules)), id)
      losses.set(id, next.length)
    } else assert.deepEqual(next, prior, id)
  }
}
assert.deepEqual(losses, new Map([
  [key('01acfcc8-7204-5c22-8774-13f6383f4fd4'), 33],
  [key('0404f20e-34cc-5c9b-ae6a-62cc9cf02bae'), 35],
  [key('21676dae-8619-59d1-89e3-a35bb2297e2c'), 36],
  [key('22842d80-de9d-5dad-9819-6ae6e9ca61be'), 37],
  [key('31be24f0-3ab1-54d2-856d-fa9b7f36552f'), 39],
  [key('728fd537-40d3-5fdf-8b08-925cba0b2004'), 37],
  [key('85eda551-cfc1-52c6-a252-4c7394c1f7e6'), 36],
]))
assert(math.goals.find(g => g.id === 'ca708087-71f8-5fae-91c5-b80721a4208f')?.requires?.includes(rules))
for (const language of ['de', 'en']) {
  const deck = read(resolve(gymnasium, 'memory-decks/de_gymnasium_math_flashcards_analysis_core.' + language + '.json'))
  assert.deepEqual(deck.cards.find((card: {id: string}) => card.id === 'math_analysis_c01')?.originGoalIds, [rules])
}

// Use the same view in both projections. Compare demand, not earned credit.
const dir = resolve(gymnasium, 'composition-views/mathematik')
const counts = { target: 0, preparation: 0, absent: 0 }
for (const file of readdirSync(dir).filter(name => name.endsWith('.view.json'))) {
  const view = read(resolve(dir, file))
  const scope = (catalog: typeof math, index: KnowledgeContextIndex) => {
    const projection = projectSourceViewUnits(catalog as SkillLandscape, view, { graph: index.graph })
    const targets = new Set(projection.targetOrder)
    const consumers = [...targets].map(key).filter(id => index.securedKeys(id).includes(key(rules)))
    const taskOrDeck = consumers.some(id => ['assessment', 'memory'].includes(index.graph.kind(id)))
    const role = targets.has(rules) ? 'target' : consumers.length ? 'preparation' : 'absent'
    return { targets, taskOrDeck, role } as const
  }
  const now = scope(math, after)
  assert.deepEqual(now, scope(previous, before), file)
  counts[now.role]++
}
assert.deepEqual(counts, { target: 80, preparation: 6, absent: 14 })
console.log('Verified seven W(g) reductions, both card origins and 100 Mathematics views.', counts)
