// SPDX-License-Identifier: Apache-2.0
// Anhang D. Run with tsx from the repository root. Read only the live catalog and its bindings.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { loadCanonicalCatalog } from '../../../../../../../app/scripts/deriveKnowledgeContext.ts'
import { KnowledgeContextIndex } from '../../../../../../../app/scripts/lib/knowledgeContext.ts'
import { projectSourceViewUnits } from '../../../../../../../app/scripts/lib/viewLearningUnits.ts'
import { auditTransitiveMinimality } from '../../../../../../../app/scripts/auditTransitiveMinimality.ts'
import type { SkillLandscape } from '../../../../../../../app/src/landscapeTypes.ts'

const groups = [
  ['781f133a', '31207307', '42e19186'], ['346efb31', 'c74d0c7e', 'c19d1f8f'],
  ['27b63e2e', 'ab720928'], ['d900e0a4', 'c088fd81'], ['82597dfb', 'cdf49335'],
  ['bbef7cf2', '5d17ebb4', '46bdcc16'], ['ea8e3dfb', '895a60ea'], ['56fba457', '7f11ffe0'],
  ['2143e9e8', '7156558c'], ['845440ce', '5518ceb3'], ['623cd47f', '9f2fc0d1'],
  ['f042385e', 'b43a1e45'], ['3401d95d', 'f9fdb733'],
]
const gym = 'curricula/DE/Gymnasium'
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const catalog = loadCanonicalCatalog()
const index = new KnowledgeContextIndex(catalog)
const math = catalog.find(l => l.subject === 'Mathematik')!
const physics = catalog.find(l => l.subject === 'Physik')!
const short = (id: string) => id.split(':').at(-1)!.slice(0, 8)
const byPrefix = new Map<string, typeof math.goals>()
for (const g of [...math.goals, ...physics.goals]) {
  const id = short(g.id)
  byPrefix.set(id, [...byPrefix.get(id) ?? [], g])
}
const goal = (prefix: string) => {
  const found = byPrefix.get(prefix) ?? []
  assert.equal(found.length, 1, prefix)
  return found[0]
}
const key = (prefix: string) => index.resolveAtomicGoal(goal(prefix).id)
const all = groups.flat()
const old = groups.flatMap(([, ...ids]) => ids)
assert.equal(new Set(all).size, 29)
assert.equal(old.length, 16)
for (const id of all) assert.equal(index.graph.kind(key(id)), 'ordinary')
const audit = auditTransitiveMinimality(catalog, [math.landscapeId, physics.landscapeId])
assert.deepEqual(audit.findings, [])
assert.deepEqual(audit.atomicNormalFormFindings, [])

// Assert both fields, including direct preparation with no declared coverage and the converse.
const references = (landscape: typeof math, exams: boolean) => {
  const result: string[] = []
  const ids = new Set(old.map(id => goal(id).id))
  const hits = (refs: unknown) => Array.isArray(refs) ? refs.filter(s => ids.has(s)).map(short).sort().join(',') : ''
  for (const g of landscape.goals) {
    const k = landscape.landscapeId + ':' + g.id
    if (!index.graph.isAtomic(k) || (index.graph.kind(k) === 'assessment') !== exams) continue
    const needs = hits(g.requires)
    const claims = hits(g.examData?.coveredGoalIds)
    if (!needs && !claims) continue
    result.push([short(g.id), needs, claims].join('/'))
    if (exams) {
      assert(g.examData?.taskContent && g.examData?.solutionContent && g.examData?.scoring, k)
      for (const id of claims.split(',').filter(Boolean)) assert(index.securedKeys(k).includes(key(id)), k)
    }
  }
  return result.sort()
}
const matching = [
  'bae1464d/31207307', 'b214caea/42e19186', '843f23ee/c74d0c7e', 'b3249d3b/c19d1f8f',
  'c87597fd/ab720928', '9634bfe1/ab720928', '7b27715c/c088fd81', 'cb567b03/5d17ebb4',
  '967e0b4a/46bdcc16', '9dbb9fd3/7f11ffe0', 'bc53c4e9/7156558c', '632a3837/5518ceb3',
  '90ec67fc/9f2fc0d1', 'ec3467b0/b43a1e45', 'c992f67a/f9fdb733',
]
assert.deepEqual(references(math, true), [
  ...matching.map(pair => pair + '/' + pair.split('/')[1]), 'af7905d0/31207307,c088fd81,c19d1f8f,c74d0c7e/',
  'c9d7546d/7f11ffe0,f9fdb733/', '6634ef12//cdf49335',
].sort())
assert.deepEqual(references(physics, false), [
  '1c430e0a/9f2fc0d1/', 'd03f1cb6/46bdcc16/', 'e160acb4/7f11ffe0/', 'fcf8580c/5d17ebb4/',
])
assert.deepEqual(references(physics, true), [])
assert.equal(references(math, false).length, 16)
const parameterExam = goal('843f23ee').examData!
assert.deepEqual(parameterExam.coveredGoalIds, [goal('c74d0c7e').id])
assert.doesNotMatch(String(parameterExam.taskContent), /Halbwert|Verdopplungs|Verdoppelungs/i)
assert.match(String(goal('346efb31').description), /Halbwert/)
assert.match(String(goal('b3249d3b').examData?.taskContent), /Verdoppelungszeit/)
assert(!index.securedKeys(key('843f23ee')).includes(key('346efb31')))
assert(index.securedKeys(key('fcf8580c')).includes(key('46bdcc16')))
assert(index.securedKeys(key('27b63e2e')).includes(key('3c1d6ce7')))

// Only reviewed extraction mappings count here. Resolve each row to its original source goal.
const candidates = new Map(all.map(id => [goal(id).id, id]))
const bindings = new Map(all.map(id => [id, { exact: 0, partial: 0 }]))
const mapping = join(gym, 'mapping')
const reviews = readdirSync(mapping, { recursive: true, encoding: 'utf8' })
  .filter(name => name.endsWith('_to_canonical_math.review.json'))
assert.equal(reviews.length, 31)
for (const file of reviews) {
  const review = read(join(mapping, file))
  assert.equal(review.targetLandscapeId, math.landscapeId)
  const source = read(review.sourceExtractionPath)
  assert.equal(source.sourceLandscapeId, review.sourceLandscapeId)
  const ids = new Set(source.sourceGoals.map((row: {id: string}) => row.id))
  for (const row of review.mappings) {
    const id = candidates.get(row.canonicalGoalId)
    if (!id) continue
    assert(ids.has(row.legacyGoalId), file + ' ' + row.legacyGoalId)
    const type: string = row.matchType
    assert(type === 'partial' || type === 'exact')
    bindings.get(id)![type]++
    if (process.argv.includes('--sources')) console.log(id, type, file, row.legacyGoalId)
  }
}
assert.deepEqual([...bindings].filter(([, b]) => !b.exact && !b.partial).map(([id]) => id), ['3401d95d'])

// The same target may have a different role in a different state or course. Never infer credit here.
const dir = join(gym, 'composition-views/mathematik')
const views = readdirSync(dir).filter(name => name.endsWith('.view.json')).sort()
assert.equal(views.length, 100)
const roles = views.map(file => {
  const projection = projectSourceViewUnits(math as SkillLandscape, read(join(dir, file)), { graph: index.graph })
  const targets = new Set(projection.targetOrder)
  const required = new Set([...targets].flatMap(id => index.securedKeys(math.landscapeId + ':' + id)))
  return (id: string) => targets.has(goal(id).id) ? 'T' : required.has(key(id)) ? 'P' : '-'
})
const consumers = (id: string, subject: typeof math) => {
  const k = key(id)
  return index.graph.atomicKeys(subject.landscapeId).filter(x => index.securedKeys(x).includes(k))
}
console.log('Nr. Alt → Vorschlag | Rollen verschieden / beide Ziele | W(g) alt / neu | Quellen exakt+teilweise alt / neu | Physik direkt und indirekt alt / neu')
const sourceCount = (id: string) => { const b = bindings.get(id)!; return b.exact + '+' + b.partial }
const pairs: {
  proposal: number; from: string; to: string; decision: string; differingRoles: number; bothTargets: number
  sources: { exact: number; partial: number }[]; knowledge: number[]; physicsConsumers: number[]
}[] = []
for (const [i, [to, ...from]] of groups.entries()) {
  for (const id of from) {
    const differences = roles.flatMap((role, n) => role(id) === role(to) ? [] : [views[n] + ' ' + role(id) + '→' + role(to)])
    const both = roles.filter(role => role(id) === 'T' && role(to) === 'T').length
    assert(differences.length, 'Rollen erneut prüfen ' + id)
    pairs.push({
      proposal: i + 1, from: id, to, decision: 'retain', differingRoles: differences.length, bothTargets: both,
      sources: [id, to].map(p => bindings.get(p)!), knowledge: [id, to].map(p => index.securedKeys(key(p)).length),
      physicsConsumers: [id, to].map(p => consumers(p, physics).length),
    })
    console.log(i + 1, id, '→', to, '|', differences.length, '/', both, '|',
      index.securedKeys(key(id)).length, '/', index.securedKeys(key(to)).length, '|',
      sourceCount(id), '/', sourceCount(to), '|', consumers(id, physics).length, '/', consumers(to, physics).length)
    if (process.argv.includes('--details')) {
      for (const prefix of [id, to]) {
        const c = index.context(goal(prefix).id)
        console.log(prefix, c.goal.description, c.buildsOn.map(g => short(g.id)))
      }
      console.log(differences.join(', '))
    }
  }
}

// Rebuild the graph before D9 in memory. All proposed edits start from the same
// baseline, including the complete redirect, so their counts cannot be added.
type Edits = Record<string, string[]>
function applyEdges(input: typeof catalog, edits: Edits) {
  return input.map(l => l.landscapeId === math.landscapeId ? {
    ...l, goals: l.goals.map(g => edits[short(g.id)]
      ? { ...g, requires: edits[short(g.id)].map(k => goal(k).id) } : g),
  } : l)
}
assert.deepEqual(goal('2143e9e8').requires, [goal('ae20183e').id])
const baseline = applyEdges(catalog, { '2143e9e8': ['b42bdfcc'] })
const original = new KnowledgeContextIndex(baseline)
const keys = baseline.flatMap(subject => original.graph.atomicKeys(subject.landscapeId))
const before = new Map(keys.map(k => [k, new Set(original.securedKeys(k))]))
const declared = new Map<string, string[]>()
for (const landscape of baseline) for (const g of landscape.goals) {
  const covers = g.examData?.coveredGoalIds
  if (Array.isArray(covers)) declared.set(landscape.landscapeId + ':' + g.id, covers)
}

function probe(name: string, version: typeof catalog) {
  const updated = new KnowledgeContextIndex(version)
  const audit = auditTransitiveMinimality(version, version.map(l => l.landscapeId))
  assert.deepEqual(audit.atomicNormalFormFindings, [])
  const delta = keys.flatMap(k => {
    const prior = before.get(k)!
    const next = new Set(updated.securedKeys(k))
    const lost = [...prior].filter(item => !next.has(item))
    const gained = [...next].filter(item => !prior.has(item))
    if (!lost.length && !gained.length) return []
    const coverage = new Set((declared.get(k) ?? []).map(ref => ref.split(':').at(-1)))
    const lostCoverage = lost.filter(item => coverage.has(item.split(':').at(-1)))
    return [{ k, lost, gained, lostCoverage }]
  })
  const exams = delta.filter(row => original.graph.kind(row.k) === 'assessment')
  const displaced = exams.filter(row => row.lostCoverage.length)
  const report = {
    name, contexts: delta.length, physics: delta.filter(row => original.graph.landscapeId(row.k) === physics.landscapeId).length,
    assessments: exams.length, redundantEdges: audit.findings.map(f => [short(f.source), short(f.prerequisite)]),
    displaced: displaced.map(row => ({ exam: short(row.k), goals: row.lostCoverage.map(short).sort() })),
  }
  if (name === 'D9') {
    assert.equal(delta.length, 1)
    assert.equal(delta[0].k, key('2143e9e8'))
    assert.deepEqual(delta[0].lost, [key('b42bdfcc')])
    assert.deepEqual(delta[0].gained, [])
    assert.deepEqual(audit.findings, [])
    assert.equal(exams.length, 0)
  }
  return report
}
const probes = [
  probe('D1', applyEdges(baseline, { '781f133a': ['a8c42ee9', 'c65ecabf', '26f668a0'] })),
  probe('D2', applyEdges(baseline, { '346efb31': ['781f133a', '3c1d6ce7'] })),
  probe('D4', applyEdges(baseline, { 'd900e0a4': ['781f133a', '3c1d6ce7'] })),
  probe('D8', applyEdges(baseline, { '56fba457': ['ea8e3dfb'] })),
  probe('D9', catalog),
  probe('D9-chain', applyEdges(catalog, { 'b42bdfcc': ['2143e9e8'] })),
  probe('D9-following', applyEdges(catalog, { 'b1dcc191': ['2143e9e8'], '7e613c02': ['2143e9e8'] })),
  probe('D11', applyEdges(baseline, { '623cd47f': ['01acfcc8'] })),
]
const replacement = new Map(groups.flatMap(([to, ...from]) => from.map(id => [goal(id).id, goal(to).id] as const)))
const copy = structuredClone(baseline)
for (const landscape of copy) for (const g of landscape.goals) {
  if (g.requires) g.requires = [...new Set(g.requires.map(ref => {
    const id = ref.split(':').at(-1)!
    return replacement.has(id) ? ref.replace(id, replacement.get(id)!) : ref
  }))]
}
const redirect = probe('redirect', copy)
assert.equal(redirect.displaced.length, 16)
assert.equal(redirect.displaced.flatMap(c => c.goals).length, 17)
assert(redirect.redundantEdges.some(([g, r]) => g === 'fcf8580c' && r === 'bbef7cf2'))
probes.push(redirect)
const summary = { schemaVersion: 1, source: 'ab0440ba2c0263612b077db51e518724b5b82c88', views: views.length, pairs, probes }
const expected = new URL('./comparisons.actual.json', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(expected, JSON.stringify(summary, null, 2) + '\n')
else assert.deepEqual(summary, JSON.parse(readFileSync(expected, 'utf8')))
console.log('Anhang D', pairs.length, 'Paare,', probes.length, 'Vergleiche,', views.length, 'Mathematiksichten.')
