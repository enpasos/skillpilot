// SPDX-License-Identifier: Apache-2.0
// Dossier §1.2. Read-only counterprobes. No catalog, projection or receipt is rewritten.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { auditTransitiveMinimality } from '../../../../../../../app/scripts/auditTransitiveMinimality.ts'
import { loadCanonicalCatalog } from '../../../../../../../app/scripts/deriveKnowledgeContext.ts'
import { KnowledgeContextIndex } from '../../../../../../../app/scripts/lib/knowledgeContext.ts'
import { projectSourceViewUnits } from '../../../../../../../app/scripts/lib/viewLearningUnits.ts'
import type { SkillLandscape } from '../../../../../../../app/src/landscapeTypes.ts'

const raw = loadCanonicalCatalog()
const index = new KnowledgeContextIndex(raw)
const math = raw.find(l => l.subject === 'Mathematik')!
const physics = raw.find(l => l.subject === 'Physik')!
const short = (key: string) => key.split(':').at(-1)!.slice(0, 8)
const goal = (id: string) => {
  const found = math.goals.filter(g => short(g.id) === id)
  assert.equal(found.length, 1, id)
  return found[0]
}
const key = (id: string) => index.resolveAtomicGoal(goal(id).id)
const all = raw.flatMap(l => index.graph.atomicKeys(l.landscapeId))
const verify = (catalog: typeof raw) => {
  const audit = auditTransitiveMinimality(catalog, [math.landscapeId, physics.landscapeId])
  assert.deepEqual(audit.findings, [])
  assert.deepEqual(audit.atomicNormalFormFindings, [])
}
verify(raw)

// Compare the work a full answer requires with the points available without it.
function task(id: string, weights: number[]) {
  const exam = goal(id).examData!
  const score = exam.scoring as { maxPoints: number; passingPoints: number; steps: { points: number }[] }
  assert.deepEqual(score.steps.map(s => s.points), weights)
  assert.deepEqual([score.passingPoints, score.maxPoints], [10, 20])
  assert(weights[0] + weights[1] >= score.passingPoints)
  return String(exam.taskContent)
}
assert.match(task('a8525adc', [6, 4, 5, 5]), /Multiplikation mit .*Matrix/s)
for (const y of [-3, 3]) {
  const x = 2
  assert.deepEqual([x*x - y*y - 4*x + 13, 2*x*y - 4*y], [0, 0])
  assert.equal(x*x + y*y, 13)
}
const callCenter = task('c83dc2d1', [7, 4, 4, 5])
assert.match(callCenter, /Poisson-Verteilung.*drei aufeinanderfolgenden Intervallen/s)
assert.doesNotMatch(callCenter, /unabhängig/i)
assert.match(String(goal('c83dc2d1').examData!.solutionContent), /unabhängigen/)
assert((goal('c83dc2d1').examData!.coveredGoalIds as string[]).includes(goal('18293a33').id))
const poisson = (mean: number, n: number): number =>
  n === 0 ? Math.exp(-mean) : poisson(mean, n - 1) * mean / n
const lowerTail = (mean: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => poisson(mean, i)).reduce((a, b) => a + b)
assert.deepEqual([0, 1, 2, 3].map(n => (100 * poisson(2, n)).toFixed(2)), ['13.53', '27.07', '27.07', '18.04'])
assert.equal((100 * (1 - lowerTail(2, 3))).toFixed(2), '14.29')
assert.equal((1 - lowerTail(6, 7)).toFixed(5), '0.25602')
// The same count X repeated in the three intervals has the same marginals, but P(3X >= 8) = P(X >= 3).
assert.equal((1 - lowerTail(2, 2)).toFixed(5), '0.32332')
assert.match(task('e7013f6e', [5, 5, 5, 5]), /Wasserfontäne.*Änderungsrate/s)
assert.match(String(goal('e7013f6e').examData!.solutionContent), /momentane Änderungsrate/)
const height = (x: number) => -.5*x*x + 4*x + 2
assert.deepEqual([2, 4, 6].map(height), [8, 10, 8])
for (const h of [-1, -.5, .5, 1]) assert.equal((height(4 + h) - height(4)) / h, -h / 2)
const polynomial = goal('78f5003e').examData!
assert.match(String(polynomial.taskContent), /Polynomdivision/)
for (const id of ['46166788', '51e80e7b']) {
  assert((polynomial.coveredGoalIds as string[]).includes(goal(id).id))
  assert(!index.securedKeys(key('78f5003e')).includes(key(id)))
}
const polynomialScore = polynomial.scoring as { maxPoints: number; passingPoints: number; steps: { points: number }[] }
assert.deepEqual(polynomialScore.steps.map(s => s.points), [5, 6, 5, 6, 6])
assert.deepEqual([polynomialScore.maxPoints, polynomialScore.passingPoints], [28, 14])
for (const x of [1, 2, 3]) assert.equal(x**3 - 6*x*x + 11*x - 6, 0)

// Keep the authored target set fixed. A changed closure can imply a new preparation
// or remove one. This calculation alone cannot certify a placement or a learner's scope.
const dir = 'curricula/DE/Gymnasium/composition-views/mathematik'
const closure = (targets: Set<string>, ctx: KnowledgeContextIndex) =>
  new Set([...targets].flatMap(k => ctx.securedKeys(k)).filter(k => !targets.has(k)))
const views = readdirSync(dir).filter(name => name.endsWith('.view.json')).sort().map(file => {
  const view = JSON.parse(readFileSync(join(dir, file), 'utf8'))
  const p = projectSourceViewUnits(math as SkillLandscape, view, { graph: index.graph })
  const targets = new Set(p.targetOrder.map(id => math.landscapeId + ':' + id))
  return { file, targets, before: closure(targets, index) }
})
assert.equal(views.length, 100)
const probes = [
  { id: '22b66c1e', old: ['304111dd', 'a9ed219d'], exams: ['34dc8c9b', 'a8525adc'], count: 11, size: 48,
    trials: [['', 0, 0, 0], ['2c4830e6', 37, 0, 0], ['4eeab7d5', 18, 0, 0], ['05012547', 21, 0, 0]] },
  { id: '18293a33', old: ['858113c5', 'da95ab35'], exams: ['c83dc2d1'], count: 2, size: 34,
    trials: [['', 0, 0, 2], ['f39c49c7', 1, 36, 2]] },
  { id: '46166788', old: ['1511b39a'], exams: ['e7013f6e'], count: 4, size: 36,
    trials: [['', 0, 0, 0], ['15ce2a7e', 55, 44, 0], ['39fa30f2', 48, 0, 0]] },
] as const
for (const { id, old, trials, exams, count, size } of probes) {
  assert.deepEqual(goal(id).requires, old.map(p => goal(p).id))
  assert.equal(index.securedKeys(key(id)).length, size)
  for (const [trial, expected, additions, losses] of trials) {
    const changed = structuredClone(math)
    changed.goals.find(g => g.id === goal(id).id)!.requires = trial ? [goal(trial).id] : []
    const catalog = raw.map(l => l === math ? changed : l)
    verify(catalog)
    const next = new KnowledgeContextIndex(catalog)
    const rows = all.filter(k => {
      const before = index.securedKeys(k)
      const after = next.securedKeys(k)
      return before.length !== after.length || before.some((v, i) => after[i] !== v)
    })
    assert.equal(rows.length, count)
    assert(rows.every(k => k.startsWith(math.landscapeId + ':')))
    const affected = rows.filter(k => index.graph.kind(k) === 'assessment')
    assert.deepEqual(affected.map(short).sort(), exams)
    for (const k of affected) {
      const claims = index.graph.goal(k).examData?.coveredGoalIds
      assert(Array.isArray(claims))
      for (const claim of claims) {
        const ref = index.resolveAtomicGoal(claim)
        if (index.securedKeys(k).includes(ref)) assert(next.securedKeys(k).includes(ref), claim)
      }
    }
    const secured = (owner: string, need: string) => next.securedKeys(key(owner)).includes(key(need))
    if (id === '22b66c1e') {
      for (const step of ['eda8580e', '8dc2c87a', '4d331ba0']) assert(secured('a8525adc', step))
      assert(!secured('a8525adc', '304111dd'))
      if (trial === '05012547' || trial === '4eeab7d5') {
        assert(secured(id, '4eeab7d5'))
        assert(next.securedKeys(key(id)).every(k => index.securedKeys(key(id)).includes(k)))
        for (const successor of ['9a0987cd', '5ba7b5aa'])
          assert.equal(secured(successor, 'ee48e811'), trial === '05012547')
      }
    } else if (id === '18293a33') {
      assert(secured('c83dc2d1', id) && secured('c83dc2d1', 'da95ab35'))
      assert(!secured('c83dc2d1', '858113c5'))
    } else {
      for (const step of ['ae20183e', 'b1dcc191', 'b42bdfcc', 'c65ecabf']) {
        assert(index.securedKeys(key('e7013f6e')).includes(key(step)))
        assert(!secured('e7013f6e', step))
      }
      assert(secured('78f5003e', 'ae20183e'))
      if (trial) assert(secured(id, '39fa30f2') && secured(id, '959cc50b'))
    }
    let add = 0, drop = 0, touched = 0
    for (const { targets, before, file } of views) {
      if (!rows.some(k => targets.has(k))) continue
      const after = closure(targets, next)
      const plus = [...after].filter(k => !before.has(k))
      const minus = [...before].filter(k => !after.has(k))
      if (plus.length || minus.length) {
        if (minus.length) {
          assert.match(file, /^de-(be|bb)-seki\.view\.json$/)
          assert.deepEqual(minus.map(short).sort(), ['858113c5', 'a8c42ee9', 'ae20183e', 'b42bdfcc', 'c65ecabf', 'da95ab35'])
        }
        if (plus.length) assert.deepEqual(plus, [key(trial)])
        add += Number(plus.length > 0)
        drop += Number(minus.length > 0)
        touched++
        if (process.argv.includes('--views')) console.log(file, '+', plus.map(short), '-', minus.map(short))
      }
    }
    assert.deepEqual([touched, add, drop], [additions + losses, additions, losses])
    assert.equal(next.securedKeys(key(id)).length, expected)
    console.log(id, trial || '∅', 'W', size, '→', next.securedKeys(key(id)).length,
      'affected', rows.length, 'exams', exams, 'views', touched, 'with additions', add, 'with losses', drop)
  }
}

