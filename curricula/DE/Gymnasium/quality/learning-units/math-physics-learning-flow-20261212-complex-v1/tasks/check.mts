// SPDX-License-Identifier: Apache-2.0
// Bind the independent assessment review to the exact released materials and predecessor.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { assessmentReviewRevisions } from '../../../../../../../app/scripts/lib/learningUnitContracts.ts'
import { KnowledgeContextIndex } from '../../../../../../../app/scripts/lib/knowledgeContext.ts'

const katex = createRequire(resolve('app/package.json'))('katex')
const local = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const report = local('review.actual.json')
const changes = local('../view-catalog-delta.actual.json').changes
const previous = changes.find(row => row.goalId === report.goal)
const math = local('../../../../canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json')
const live = math.goals.find(g => g.id === report.goal)
const candidate = structuredClone(live)
const legacy = { ...live, ...previous.previous }
for (const k of previous.addedFields) delete legacy[k]
const encode = (d: unknown) => JSON.stringify(d, null, 2) + '\n'
const hash = (s: string) => createHash('sha256').update(s).digest('hex')
const e = candidate.examData
assert.equal(e.reviewStatus, 'released')
// These are the only two fields the publisher changed after the second reading.
e.reviewStatus = 'needs_review'
e.reviewNote = 'Revision v3. Bewertet werden die fünf bisherigen Zielbezüge. Die geometrische Deutung bezieht sich auf Produkt und Quotient. Frühere Ergebnisse bleiben an ihre Aufgabenfassung gebunden.'
assert.equal(hash(encode(candidate)), report.sha['exam/candidate.json'])
// Recreate the exact catalog of the original review. The later applications
// have their own identities and their own independently checked materials.
const applications = ['0908a10d-9b8c-4c09-8e8f-04e236bd2af8', 'd4c44697-d842-4346-be8f-38c3b9a305a4']
  .map(id => math.goals.find(g => g.id === id))
const original = structuredClone(math)
original.goals = original.goals.filter(g => !applications.some(a => g.id === a.id))
  .map(g => g.id === live.id ? legacy : g)
for (const g of original.goals) {
  if (g.id.startsWith('248d7dc3')) g.contains = g.contains.filter(id => !applications.some(a => a.id === id))
  if (g.id.startsWith('1eb0b286')) Object.assign(g, changes.find(row => row.goalId === g.id).previous)
  if (g.id.startsWith('b2fab23f')) g.requires = g.requires.filter(id => !id.startsWith('71cec9fb'))
  if (g.id.startsWith('f198e1c7')) delete g.extendedData
}
assert.equal(hash(encode(original)), report.sha['accessible.json'])
assert.deepEqual(legacy.requires, candidate.requires)
assert.deepEqual(legacy.examData.coveredGoalIds, e.coveredGoalIds)
assert.deepEqual(legacy.examData.scoring, report.legacyScores)
assert.deepEqual(e.coveredStrands, candidate.dimensionTags.guidingIdeas)
assert.deepEqual(candidate.dimensionTags, report.dimensions)
assert.deepEqual(e.scoring.steps.map(s => s.points), [4, 4, 4, 4, 4])
assert.equal(e.scoring.maxPoints, 20)
assert.equal(e.scoring.passingPoints, 17)
const files = ['draft_v3.md', 'solution_v3.md'].map(name => {
  const text = readFileSync(resolve(e.sourceArtifactPath, '..', name), 'utf8')
  assert.equal(hash(text), report.sha['exam/' + name])
  return text
})
const section = (s: string, key: string) => s.split('## ' + key + '\n')[1].split('\n## ')[0].trim()
for (const en of [false, true]) {
  const end = en ? 'En' : ''
  assert.equal(section(files[0], en ? 'Task' : 'Aufgabe'), e['taskContent' + end])
  assert.equal(section(files[1], en ? 'Solution' : 'Lösung'), e['solutionContent' + end])
  const rows = section(files[1], en ? 'Scoring' : 'Bewertung').split('\n')
  assert.equal(rows[0], en ? 'Pass mark 17 out of 20 points.' : 'Bestanden ab 17 von 20 BE.')
  assert.deepEqual(rows.slice(2), e.scoring.steps.map((s, i) => (i + 1) + '. ' + s['description' + end]))
}
const k = new KnowledgeContextIndex([math])
assert.equal(k.context(live.id).securedCount, report.secured)
const W = k.securedKeys(math.landscapeId + ':' + live.id)
assert.equal(W.length, 89)
for (const id of e.coveredGoalIds) {
  assert(W.includes(math.landscapeId + ':' + id))
  const g = k.context(id)
  const assessmentsAndMemory = math.goals.filter(a => {
    const key = math.landscapeId + ':' + a.id
    return k.graph.isAtomic(key) && ['assessment', 'memory'].includes(k.graph.kind(key)) &&
      k.graph.reach(key).has(g.goal.key)
  }).map(a => a.id)
  assert.deepEqual({ title: g.goal.title, count: g.securedCount, buildsOn: g.buildsOn.map(e => e.id),
    assessmentsAndMemory }, report.contexts[id])
}
const translation = { id: 'exercise', examData: local('translation.exercise.json') }
assert.deepEqual(translation.examData.coveredGoalIds, ['f198e1c7-2c58-4c41-a444-7b3b4040b07e'])
assert(!W.includes(math.landscapeId + ':' + translation.examData.coveredGoalIds[0]))
const versions = local('revisions.actual.json')
for (const [label, goal] of Object.entries({prior: legacy, candidate: live, translation})) {
  const {fingerprint, ...revisions} = versions[label]
  assert.deepEqual(assessmentReviewRevisions(goal), revisions)
  assert.match(fingerprint, /^sha256:[a-f0-9]{64}$/)
}
assert.notEqual(versions.prior.fingerprint, versions.candidate.fingerprint)

function render(s: string) {
  const formulas = /(\$\$|\$)([\s\S]*?)\1/g
  assert(!s.replace(formulas, '').includes('$'))
  return [...s.matchAll(formulas)].map(([, delimiter, tex]) => {
    katex.renderToString(tex, {displayMode: delimiter === '$$', throwOnError: true, strict: 'error'})
    return tex
  }).sort()
}
const sources = [
  'a9515721b5d06251d375738d2b92e247a988e7a2e8b5f305566ed71d6467c9ae',
  'b27226ea69e381b50127d140efccbfa4d9140fd040117fbb7b3312367d2a7288',
]
for (const [i, goal] of applications.entries()) {
  const data = goal.examData
  assert.equal(data.sourceArtifactPath, goal.sourceRef)
  const source = readFileSync(goal.sourceRef, 'utf8')
  assert.equal(hash(source), sources[i])
  const { id, shortKey, title, titleEn, taskContent, taskContentEn, solutionContent, solutionContentEn, scoring } =
    JSON.parse(source).assessment
  assert.deepEqual({ id, shortKey, title, titleEn }, {
    id: goal.id, shortKey: goal.shortKey, title: goal.title, titleEn: goal.titleEn,
  })
  assert.deepEqual({ taskContent, taskContentEn, solutionContent, solutionContentEn, scoring }, {
    taskContent: data.taskContent, taskContentEn: data.taskContentEn,
    solutionContent: data.solutionContent, solutionContentEn: data.solutionContentEn, scoring: data.scoring,
  })
}
for (const task of [e, translation.examData, ...applications.map(g => g.examData)]) {
  for (const [o, key] of [[task, 'taskContent'], [task, 'solutionContent'],
    ...task.scoring.steps.map(step => [step, 'description'])]) {
    assert.deepEqual(render(o[key]), render(o[key + 'En']))
  }
  const { maxPoints, passingPoints, steps } = task.scoring
  assert.equal(steps.length * 4, maxPoints)
  assert(steps.every(s => s.points === 4))
  assert(maxPoints - 4 < passingPoints && passingPoints <= maxPoints * 0.85)
  let count = 0, passed = 0, passWithZero = 0
  for (let n = 0; n < 9 ** steps.length; n++) {
    const scores = steps.map((_, i) => Math.floor(n / 9 ** i) % 9 / 2)
    count++
    if (scores.reduce((a, b) => a + b, 0) >= passingPoints) {
      passed++
      if (scores.includes(0)) passWithZero++
    }
  }
  assert.equal(passWithZero, 0)
  if (task === applications[0].examData) assert.deepEqual([count, passed], [81, 15])
  if (task === applications[1].examData) assert.deepEqual([count, passed], [6561, 210])
  if (task === e) assert.deepEqual({ count, passed, passWithZero }, report.domainHalfPoints)
  console.log({maxPoints, count, passed, passWithZero})
}
