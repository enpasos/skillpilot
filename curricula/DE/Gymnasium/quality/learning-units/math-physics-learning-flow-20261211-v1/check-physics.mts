// SPDX-License-Identifier: Apache-2.0
// Phase 0. No catalog writes. Reproduce the proposed LC substitution and the diagram checks.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { auditTransitiveMinimality } from '../../../../../../app/scripts/auditTransitiveMinimality.ts'
import { loadCanonicalCatalog } from '../../../../../../app/scripts/deriveKnowledgeContext.ts'
import { KnowledgeContextIndex } from '../../../../../../app/scripts/lib/knowledgeContext.ts'
import { projectSourceViewUnits } from '../../../../../../app/scripts/lib/viewLearningUnits.ts'
import type { SkillLandscape } from '../../../../../../app/src/landscapeTypes.ts'

const catalog = loadCanonicalCatalog()
const current = new KnowledgeContextIndex(catalog)
const id = (prefix: string) => {
  const found = catalog.flatMap(landscape => landscape.goals.filter(goal => goal.id.startsWith(prefix)))
  assert.equal(found.length, 1, prefix)
  return found[0].id
}
const physics = catalog.find(doc => doc.landscapeId === '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a')!
const key = (prefix: string) => current.resolveAtomicGoal(id(prefix))
const index = (model: KnowledgeContextIndex, prefix: string) => model.securedKeys(key(prefix))
const short = (key: string) => key.split(':').at(-1)!.slice(0, 8)
const circuit = id('ac4ba260')
const comparison = id('a844895e')
const mechanical = id('78cf6eff')
const draft = structuredClone(physics)
const lc = draft.goals.find(goal => goal.id === circuit)!
const both = draft.goals.find(goal => goal.id === comparison)!
assert(lc.requires && lc.requires.includes(mechanical))
assert.deepEqual(both.requires, [circuit])
lc.requires = lc.requires.filter(need => need !== mechanical)
both.requires.push(mechanical)
const proposal = catalog.map(doc => doc === physics ? draft : doc)
const changed = new KnowledgeContextIndex(proposal)
const g17 = auditTransitiveMinimality(proposal, proposal.map(doc => doc.landscapeId))
assert.deepEqual(g17.findings, [])
assert.deepEqual(g17.atomicNormalFormFindings, [])
assert.deepEqual(index(changed, 'a844895e'), index(current, 'a844895e'))
const affected = catalog.flatMap(doc => current.graph.atomicKeys(doc.landscapeId))
  .filter(goal => current.securedKeys(goal).some(need => !changed.securedKeys(goal).includes(need)))
const lost = (prefix: string) => index(current, prefix).filter(k => !index(changed, prefix).includes(k)).map(short)
const lostOnTask = lost('b15f3e47')
for (const prerequisite of ['fcf8580c', 'f8704a7b', 'a6469c01']) assert(lostOnTask.includes(prerequisite))
console.log('Moving the mechanical prerequisite would narrow these contexts', affected.length,
  'including the following losses at the sensor task', lostOnTask)

// Which method may be assumed when reading a diagram? These claims refer to the current catalog.
for (const [goal, preparation, present] of [
  ['677a192d', '13b338eb', true], ['d61ea362', '13b338eb', true],
  ['1e459a1b', 'd6c3fb37', true], ['1e459a1b', '87c55be5', false],
  ['4ca83b3f', 'b77a7e93', true], ['4ca83b3f', '06194412', true],
  ['eb1ea150', 'ae20183e', true], ['eb1ea150', '1e459a1b', false],
] as const) {
  assert.equal(index(current, goal).includes(key(preparation)), present, goal + ' needs ' + preparation)
}

// The measurement draft already changes direction. Neither signed area nor the rate is secured.
const motion = (physics as SkillLandscape).goals.find(goal => goal.id === id('cd182a3c'))!.examData!
assert.equal(motion.reviewStatus, 'needs_review')
assert.deepEqual(motion.coveredGoalIds, [id('ce431132')])
assert.deepEqual(index(current, 'cd182a3c').map(short).sort(), ['25593605', '80c232f1', 'ae67bcf1', 'ce431132'])
assert.match(motion.taskContent!, /Hinweg, eine Pause und ein Rückweg/)
assert.match(motion.taskContent!, /vorzeichenbehaftete Flächen/)
const segments = [...motion.taskContent!.matchAll(/v=(0|[+−]\d+ m\/s) auf \[(\d+);(\d+)\] s/g)]
const changes = segments.map(([, speed, start, end]) =>
  Number(speed.replace('−', '-').split(' ')[0]) * (Number(end) - Number(start)))
assert.deepEqual(changes, [4, 0, -3])
assert.equal(changes.reduce((a, b) => a + b, 0), 1)
assert.equal(changes.reduce((a, b) => a + Math.abs(b), 0), 7)

// A tag alone does not decide whether a task is a target. Inspect the projected units.
const targets = (file: string) => {
  const view = JSON.parse(readFileSync('curricula/DE/Gymnasium/composition-views/physik/' + file + '.view.json', 'utf8'))
  return new Set(projectSourceViewUnits(physics as SkillLandscape, view, { graph: current.graph }).targetOrder)
}
for (const region of ['he', 'by', 'be']) {
  const gk = targets('de-' + region + '-sekii-gk')
  const lk = targets('de-' + region + '-sekii-lk')
  assert.equal(gk.has(id('1659e056')), region !== 'by')
  assert.equal(gk.has(id('1e459a1b')), region !== 'by')
  for (const prefix of ['d350cfa7', 'acf192a8', 'd18d4190', '455c65ca', '5307fc57']) {
    assert(!gk.has(id(prefix)) && lk.has(id(prefix)), region + ' ' + prefix)
  }
  assert(!gk.has(id('677a192d')) && !gk.has(id('7c2a3450')))
  const combined = targets('de-' + region + (region === 'he' ? '-gk-g9' : '-gk'))
  for (const prefix of ['677a192d', '7c2a3450']) assert.equal(combined.has(id(prefix)), region === 'by')
}
console.log('Verified selected physics tasks and preparations in nine views.')
