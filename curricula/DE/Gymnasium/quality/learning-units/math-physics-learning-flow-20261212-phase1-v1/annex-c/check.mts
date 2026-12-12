// SPDX-License-Identifier: Apache-2.0
// The only writes are to stdout. Changes to "requires" live on independent copies.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { auditTransitiveMinimality } from '../../../../../../../app/scripts/auditTransitiveMinimality.ts'
import { loadCanonicalCatalog } from '../../../../../../../app/scripts/deriveKnowledgeContext.ts'
import { KnowledgeContextIndex } from '../../../../../../../app/scripts/lib/knowledgeContext.ts'
import { projectSourceViewUnits } from '../../../../../../../app/scripts/lib/viewLearningUnits.ts'
import type { SkillLandscape } from '../../../../../../../app/src/landscapeTypes.ts'

const local = (file: string) => new URL(file, import.meta.url)
const draft: {
  revision: string
  transitions: Record<string, { units: [string, string], proposal: string, pair: string[] }>
  units: Record<string, string[]>
} = JSON.parse(readFileSync(local('dossier-1.6.json'), 'utf8'))
assert.deepEqual(Object.keys(draft.transitions), Array.from({ length: 38 }, (_, i) => 'C' + (i + 1)))
const decisions = JSON.parse(readFileSync(local('decisions.json'), 'utf8'))
assert.equal(decisions.revision, draft.revision)
assert.deepEqual(decisions.decisions.map((r: { id: string }) => r.id), Object.keys(draft.transitions))
for (const row of decisions.decisions) {
  assert(['order', 'local', 'candidate', 'defer', 'reverse'].includes(row.decision))
  assert.equal(row.implemented, false)
  assert(row.summary.trim())
  if (!draft.transitions[row.id].pair.length) assert(['order', 'reverse'].includes(row.decision))
}
const catalog = loadCanonicalCatalog()
const physics = catalog.find(doc => doc.subject === 'Physik')!
const baselineAudit = auditTransitiveMinimality(catalog, catalog.map(doc => doc.landscapeId))
assert.deepEqual(baselineAudit.findings, [])
assert.deepEqual(baselineAudit.atomicNormalFormFindings, [])
const initial = new KnowledgeContextIndex(catalog)
const all = catalog.flatMap(doc => initial.graph.atomicKeys(doc.landscapeId))
const short = (key: string) => key.split(':').at(-1)!.slice(0, 8)
const unique = (values: string[]) => [...new Set(values)].sort()
const old = new Map(all.map(k => [k, new Set(initial.securedKeys(k))]))
const relevant = catalog.filter(doc => doc.subject === 'Physik' || doc.subject === 'Mathematik')
  .flatMap(doc => initial.graph.atomicKeys(doc.landscapeId))
const keyOf = new Map(relevant.map(k => [short(k), k]))
assert.equal(keyOf.size, relevant.length, 'Ambiguous shorthand in mathematics and physics')
const key = (id: string) => {
  const full = keyOf.get(id)
  assert(full, id)
  return full
}
const physicsId = (id: string) => {
  const full = key(id)
  assert(full.startsWith(physics.landscapeId + ':'), id)
  return full.split(':')[1]
}
for (const id of Object.values(draft.units).flat()) physicsId(id)

// In a tree, being a target, being in the ordinary knowledge closure of a target,
// and having a unit preparation placement are distinct facts.
const root = 'curricula/DE/Gymnasium/composition-views/physik/'
function projection(doc: typeof physics, model: KnowledgeContextIndex,
  view: Parameters<typeof projectSourceViewUnits>[1]) {
  const p = projectSourceViewUnits(doc as SkillLandscape, view, { graph: model.graph })
  assert(p.targetOrder)
  const basis = new Set<string>()
  for (const id of p.targetOrder) {
    const target = physics.landscapeId + ':' + id
    basis.add(target)
    for (const k of model.securedKeys(target)) basis.add(k)
  }
  return {
    order: p.targetOrder, basis,
    preparations: new Set(p.units.flatMap(u => u.preparationGoalIds)),
    locations: new Map(p.units.flatMap(u => u.ownGoalIds.map(id => [id, u.id] as const))),
  }
}
const views = readdirSync(root).filter(name => name.endsWith('.view.json')).sort().map(file => {
  const view = JSON.parse(readFileSync(root + file, 'utf8'))
  return { name: file.replace('.view.json', ''), view, ...projection(physics, initial, view) }
})
assert.equal(views.length, 90)
function orderOf(a: string, b: string) {
  const first = physicsId(a), second = physicsId(b)
  const both = views.filter(v => v.order.includes(first) && v.order.includes(second))
  return { both: both.length, later: both.filter(v => v.order.indexOf(first) > v.order.indexOf(second)).map(v => v.name) }
}
function compare(edits: string[]) {
  const next = structuredClone(physics)
  const goals = new Map(next.goals.map(g => [g.id, g]))
  const inputs = edits.filter(e => !e.startsWith('-')).map(e => e.split('>')[1])
  for (const edit of edits) {
    const [left, right] = edit.split('>')
    const full = key(left.replace(/^-/, ''))
    const source = full.replace(physics.landscapeId + ':', '')
    const target = goals.get(physicsId(right))!
    const requires = target.requires ?? []
    const existing = requires.find(id => id === full || id === full.split(':')[1])
    assert.equal(existing !== undefined, edit.startsWith('-'), edit)
    target.requires = edit.startsWith('-') ? requires.filter(id => id !== existing) : [...requires, source]
  }
  const version = catalog.map(doc => doc === physics ? next : doc)
  const audit = auditTransitiveMinimality(version, version.map(d => d.landscapeId))
  assert.deepEqual(audit.atomicNormalFormFindings, [])
  assert.deepEqual(audit.explicitTypeMismatchFindings, [])
  const model = new KnowledgeContextIndex(version)
  const contexts: string[] = [], assessments: string[] = []
  let addedEntries = 0
  for (const k of all) {
    const before = old.get(k)!
    const after = model.securedKeys(k)
    assert.equal(after.filter(x => before.has(x)).length, before.size, 'Lost knowledge at ' + k)
    if (after.length === before.size) continue
    addedEntries += after.length - before.size
    assert.equal(key(short(k)), k)
    contexts.push(short(k))
    if (model.graph.kind(k) === 'assessment') assessments.push(short(k))
  }
  const gains = Object.fromEntries(unique(inputs).map(id => {
    const before = old.get(key(id))!
    return [id, model.securedKeys(key(id)).filter(k => !before.has(k)).map(short).sort()]
  }))
  const newRequirements: Record<string, string[]> = {}
  const newPreparations: Record<string, string[]> = {}
  const moved: Record<string, string[]> = {}
  const reordered: string[] = []
  for (const v of views) {
    const p = projection(next, model, v.view)
    assert.deepEqual(new Set(p.order), new Set(v.order), v.name)
    if (!isDeepStrictEqual(p.order, v.order)) reordered.push(v.name)
    const changes = p.order.filter(id => p.locations.get(id) !== v.locations.get(id))
    if (changes.length) moved[v.name] = changes.map(short)
    const more = [...p.basis].filter(k => !v.basis.has(k))
    if (more.length) newRequirements[v.name] = more.map(short).sort()
    assert.equal(p.basis.size, v.basis.size + more.length, v.name)
    const extra = [...p.preparations].filter(id => !v.preparations.has(id))
    if (extra.length) newPreparations[v.name] = extra.map(short).sort()
    assert.equal(p.preparations.size, v.preparations.size + extra.length, v.name)
  }
  return {
    edits, contexts: contexts.sort(), assessments: assessments.sort(), addedEntries, gains,
    redundantPaths: audit.findings.map(f => f.witness.map(short)), newRequirements, newPreparations, moved, reordered,
  }
}
function unitPaths(a: string, b: string) {
  return draft.units[a].flatMap(id => draft.units[b].filter(t => old.get(key(t))!.has(key(id))).map(t => id + '>' + t))
}
const pairs: Record<string, ReturnType<typeof compare>> = {}
const transitions = Object.fromEntries(Object.entries(draft.transitions).map(([name, row]) => {
  const [a, b] = row.units
  const paths = { forward: unitPaths(a, b), reverse: unitPaths(b, a) }
  if (!row.pair.length) {
    assert.match(row.proposal, /after/)
    return [name, paths]
  }
  assert.equal(row.pair.length, 2)
  const [first, second] = row.pair
  assert(draft.units[a].includes(first) && draft.units[b].includes(second))
  const edit = first + '>' + second
  assert(!paths.forward.includes(edit), name + ' is already secured')
  pairs[name] = compare([edit])
  return [name, { ...paths, position: orderOf(first, second), trial: pairs[name] }]
}))
const trials = Object.values(pairs)
assert.equal(trials.length, 30)
const summary = {
  sourceViews: views.length,
  individualPairs: trials.length,
  withRedundancy: trials.filter(t => t.redundantPaths.length).length,
  withAdditionalRequirements: trials.filter(t => Object.keys(t.newRequirements).length).length,
  distinctChangedContexts: unique(trials.flatMap(t => t.contexts)).length,
  distinctChangedAssessments: unique(trials.flatMap(t => t.assessments)).length,
}
// These are counterproposals. Each also starts at the unmodified graph.
const alternatives = {
  narrow: compare([
    '3ed3279e>af0e2efb', '-5c44b9ba>af0e2efb', '37f17e7e>16caf92e',
    '5ea765ac>eb30189c', '5ea765ac>a6e48b88', '-5c44b9ba>a6e48b88',
    '7eeff2de>741774ef', '8da5c981>741774ef', 'bbee4c52>c6355a22', '5ea765ac>c6355a22',
    '6a4c6042>a4681378', '-dd7cdcea>a4681378', '-6a4c6042>3631c8f7',
  ]),
  C29: compare(['bfea7a23>48e3d6c2', '-bfea7a23>4a58df57']),
  C36: compare(['50877233>4c5c7cb1', '7d78da7f>4c5c7cb1', '-ee48e811>4c5c7cb1']),
  C38: compare(['60211ac1>f3dbcafa', 'f6b1d812>f3dbcafa']),
}
for (const trial of Object.values(alternatives)) assert.deepEqual(trial.redundantPaths, [])
const roles = Object.fromEntries(['d1e26b52', '69280706', '09995ab9', '4c5c7cb1', '4e823349',
  '13b338eb', 'd61ea362', '677a192d'].map(id => {
  const full = physicsId(id)
  return [id, {
    authored: views.filter(v => JSON.stringify(v.view.rootNodes).includes('"goalId":"' + full + '"')).map(v => v.name),
    target: views.filter(v => v.order.includes(full)).map(v => v.name),
    onlyInBasis: views.filter(v => !v.order.includes(full) && v.basis.has(key(id))).map(v => v.name),
  }]
}))
const early = Object.fromEntries(['d61ea362', '677a192d'].map(id =>
  [id, physics.goals.find(g => g.id === physicsId(id))!.requires?.map(short).sort()]))
const result = { revision: draft.revision, summary, roles, early, transitions, alternatives }
if (process.argv.includes('--print')) console.log(JSON.stringify(result, null, 2))
else {
  const expected = JSON.parse(readFileSync(local('transitions.actual.json'), 'utf8'))
  // Keep the 38 original counterprobes. C2 changed the relative order of two existing entries only.
  const receipt = JSON.parse(readFileSync(local('../../math-physics-learning-flow-20261212-physics-v1/c2/reference-place-successor.actual.json'), 'utf8'))
  const affected = receipt.views.map((v: {path:string}) => v.path.slice(root.length, -'.view.json'.length))
  assert.deepEqual(affected, ['de-mv-gk', 'de-mv-lk', 'de-mv-seki', 'de-st-gk', 'de-st-lk', 'de-st-seki'])
  assert.deepEqual(expected.transitions.C2.position, {both: 50, later: affected})
  expected.transitions.C2.position.later = []
  assert.deepEqual(result, expected)
  console.log('Annex C verified', summary)
}
