// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import type { SkillLandscape } from '../src/landscapeTypes'
import { KNOWN_JURISDICTIONS } from '../src/utils/jurisdictionMetadata'
import { loadCanonicalCatalog } from './deriveKnowledgeContext'
import { learningFlowInput } from './lib/learningFlowInventory'
import { evaluateLearningFlowQuality, projectionRevision } from './lib/learningFlowQuality'
import { liveVerificationInputs } from './lib/verificationInputSnapshot'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const all = loadCanonicalCatalog(resolve(root, 'curricula/DE/Gymnasium/canonical')) as unknown as SkillLandscape[]

test('Proposed mergers do not erase either endpoint from the baseline', () => {
  const math = all.find(c => c.subject === 'Mathematik')!
  const input = learningFlowInput(root, liveVerificationInputs, 'mathematik', math, all, true)
  const { units } = input.expected
  assert.equal(units.length, 89)
  assert.equal(new Set(units.flatMap(u => u.goalIds)).size, 722)
  const rates = units.find(u => u.id === 'MA2.13')!
  for (const prefix of ['7156558c', '2143e9e8']) assert(rates.goalIds.some(id => id.startsWith(prefix)))
  assert(!evaluateLearningFlowQuality(input).eligible)
})

test('Motion is read in the actual learner projections. The missing end-to-end review prevents acceptance.', () => {
  const physics = all.find(c => c.subject === 'Physik')!
  const files = new Set<string>()
  const inputs = { ...liveVerificationInputs, readText(file: string) {
    files.add(file)
    return liveVerificationInputs.readText(file)
  } }
  const input = learningFlowInput(root, inputs, 'physik', physics, all, true)
  const manifest = resolve(root, 'curricula/unit-learning-materials.json')
  assert(files.has(manifest))
  for (const entry of JSON.parse(liveVerificationInputs.readText(manifest)).materials) {
    assert(files.has(resolve(root, 'curricula', entry)), entry)
  }
  assert.equal(input.expected.units.length, 85)
  assert.equal(new Set(input.expected.units.flatMap(u => u.goalIds)).size, 498)
  const unit = input.actual.units.find(u => u.id === 'S1.06')!
  const profiles = unit.projections
  assert.deepEqual(new Set(profiles.map(p => p.jurisdiction)), new Set(['DE', ...KNOWN_JURISDICTIONS]))
  assert(profiles.some(p => p.key === 'catalog:physik'))
  assert(profiles.some(p => p.key.includes('physics-gk+de-he-gym-sekii-physics-lk')))
  const profile = (view: string) => {
    const matches = profiles.filter(p => p.key.startsWith(view + ':'))
    assert(matches.length, view)
    return matches[0]
  }
  const he = profile('de-he-gym-sekii-physics-gk')
  const by = profile('de-by-gym-seki-physics')
  const be = profile('de-be-gym-sekii-physics-gk')
  const sn = profile('de-sn-gym-seki-physics')
  const sl = profile('de-sl-gym-seki-physics')
  const st = profile('de-st-gym-seki-physics')
  const motion = (prefix: string) => unit.goalIds.find(id => id.startsWith(prefix))!
  const measured = motion('ce431132')
  const tangent = motion('bf8517a9')
  assert(he.requiredGoalIds.includes(tangent) && !he.preparationIds.includes(tangent))
  assert(by.preparationIds.includes(tangent))
  assert(st.preparationIds.includes(measured))
  assert(!st.preparationIds.includes(motion('1e459a1b')))
  assert(!st.assessments.some(row => row.id.startsWith('cd182a3c')))
  assert(he.assessments.some(row => row.id.startsWith('cd182a3c')))
  assert(he.materials.length && he.cards.length)
  // Preserve the live role (also in merged courses) and never transfer a pass or
  // a review to a different capability. A preparation has no own exam.
  const bindings = [
    ['cd182a3c', measured, 12, 10], ['74cc92a7', motion('971beafa'), 12, 10],
    ['092df3f3', motion('1e459a1b'), 12, 10], ['235a6d5f', tangent, 8, 6],
  ] as const
  const offered = (p: typeof he) => p.assessments.map(t => t.id.slice(0, 8)).sort()
  const byUpper = profile('de-by-gym-sekii-physics-gk')
  const national = profiles.find(p => p.key === 'catalog:physik')!
  assert.deepEqual(offered(byUpper), [])
  assert.deepEqual(offered(by), ['092df3f3', '74cc92a7', 'cd182a3c'])
  assert.deepEqual(offered(be), offered(by))
  assert.deepEqual(offered(sn), offered(by))
  assert.deepEqual(offered(sl), ['cd182a3c'])
  assert.deepEqual(sl.requiredGoalIds, [measured])
  assert.deepEqual(sl.preparationIds, [])
  assert.deepEqual(sl.cards.map(c => c.id), ['physics_e1_ts_diagram_reading'])
  assert.deepEqual(sl.blockers, [])
  for (const p of [by, sn]) {
    assert.deepEqual(p.preparationIds, [tangent])
    const places = p.placements.filter(u => 'prepared' in u && (u.prepared as string[]).includes(tangent))
    assert.equal(places.length, 1)
    assert.deepEqual('after' in places[0] && places[0].after, ['physics-motion-cart'])
    assert.equal('order' in places[0] && places[0].order, 1)
  }
  assert(be.preparationIds.includes(tangent))
  assert.deepEqual(offered(he), ['092df3f3', '235a6d5f', '74cc92a7', 'cd182a3c', 'ee7d5f3d'])
  assert.deepEqual(offered(national), offered(he))
  assert(he.materials.some(m => 'part' in m && (m.part as { goalId: string }).goalId.startsWith('ee7d5f3d')))
  assert.equal(he.cards.length, 5)
  assert.equal(he.cards.filter(c => c.originGoalIds.includes(tangent)).length, 1)
  for (const p of [by, be, sn]) {
    assert.deepEqual(p.cards.map(c => c.id).sort(), [
      'physics_e1_ts_diagram_reading', 'physics_e_cov_008', 'physics_motion_signed_area', 'physics_motion_velocity_triangle',
    ])
    assert(!p.cards.some(c => c.originGoalIds.includes(tangent)))
    assert(!p.blockers.includes('check-preparation-card'))
    assert(!p.blockers.includes('missing-practice-cards'))
    assert(!p.blockers.includes('missing-opening'))
    assert(p.materials.length > 0)
  }
  assert(!byUpper.blockers.includes('missing-practice-cards'))
  for (const state of ['sn', 'sl']) {
    const course = `de-${state}-gym-physics-`
    for (const view of [course + 'gk', course + 'lk', course + 'gk+' + course + 'lk']) {
      const p = profile(view)
      assert.deepEqual(offered(p), ['092df3f3', '235a6d5f', '74cc92a7', 'cd182a3c'])
      assert.deepEqual(p.preparationIds, [])
      assert.equal(p.cards.length, 5)
      assert.deepEqual(p.blockers, [])
    }
  }
  for (const p of profiles) {
    for (const [prefix, goal, maximum, threshold] of bindings) {
      const tasks = p.assessments.filter(t => t.id.startsWith(prefix))
      const regular = p.requiredGoalIds.includes(goal) && !p.preparationIds.includes(goal)
      assert.equal(tasks.length, regular ? 1 : 0, p.key + ' ' + prefix)
      if (!regular) continue
      const [task] = tasks
      assert.deepEqual(task.requires, [goal])
      assert.deepEqual(task.examData.coveredGoalIds, [goal])
      assert.deepEqual(task.demonstratedGoalIds, [goal])
      assert.equal(task.performanceIds.length, maximum / 4)
      assert.equal(task.examData.scoring.maxPoints, maximum)
      assert.equal(task.examData.scoring.passingPoints, threshold)
      assert.equal(task.minorSlipCredit, maximum - 0.5)
      assert.equal(task.examData.reviewStatus, 'released')
      if (prefix === 'cd182a3c') assert.deepEqual(task.examData.coveredStrands, ['LI_BEWEGUNG'])
      const places = p.placements.filter(m => 'own' in m && (m.own as string[]).includes(task.id))
      assert.equal(places.length, 1, p.key)
      if (p.jurisdiction === 'DE-SN' || p.jurisdiction === 'DE-SL') {
        const saxony = p.jurisdiction === 'DE-SN'
        const upper = p.key.includes('-sekii-')
        const place = places[0] as { id: string; ancestry: string[]; opening: string; own: string[] }
        if (upper || prefix === '235a6d5f') {
          const expected = prefix === 'cd182a3c'
            ? saxony ? 'physics-sn-q11-topic-ab144bb3aa87' : 'physics-sl-e-topic-c929bd3f033c'
            : saxony ? 'physics-sn-unit-q11' : 'physics-sl-e-topic-a23348c3fbeb'
          assert.equal(place.id, expected, p.key + ' ' + prefix)
        } else {
          const early = prefix === 'cd182a3c'
          const grade = early ? saxony ? 'physics-sn-unit-j6' : 'physics-sl-unit-j7'
            : saxony ? 'physics-sn-unit-j9' : 'physics-sl-unit-e'
          assert(place.ancestry.includes(grade), p.key + ' ' + prefix)
          assert.equal(place.id, early ? 'physics-motion-measurement' : 'physics-motion-cart')
          assert(place.opening.startsWith(early ? '156708d0' : 'd848a3f7'))
          assert(place.own.includes(place.opening) && place.own.includes(goal))
          assert(p.materials.some(m => 'unit' in m && (m.unit as { compositionNodeId: string }).compositionNodeId === place.id))
        }
      }
    }
    const cart = p.assessments.find(t => t.id.startsWith('ee7d5f3d'))
    if (cart) {
      assert.deepEqual(cart.demonstratedGoalIds, [])
      assert.deepEqual(cart.examData.coveredGoalIds, [])
      assert(p.blockers.includes('unconfirmed-cart-performance'))
    }
    assert(!p.blockers.includes('unconfirmed-performance'), p.key)
  }
  const revision = () => projectionRevision(input.landscapeId, unit, he)
  const before = revision()
  const changed = (edit: (p: typeof he) => void) => {
    const copy = structuredClone(he)
    edit(copy)
    assert.notEqual(before, projectionRevision(input.landscapeId, unit, copy))
  }
  for (const task of he.assessments) {
    changed(p => { p.assessments.find(t => t.id === task.id)!.examData.solutionContentEn = 'Different solution' })
    changed(p => { p.assessments.find(t => t.id === task.id)!.examData.scoring.passingPoints -= 0.5 })
  }
  changed(p => { p.preparationIds.push(tangent) })
  changed(p => { p.materials = p.materials.filter(m => !('part' in m)) })
  changed(p => { p.placements.pop() })
  changed(p => { p.demand = 'different course' })
  changed(p => { p.cards.pop() })
  const translation = he.cards[0].en as { back: string }
  const original = translation.back
  translation.back = 'A changed answer'
  assert.notEqual(before, revision())
  translation.back = original
  assert.equal(before, revision())
  const prerequisite = he.goals.find(g => !unit.goalIds.includes(g.id) && g.description)!
  prerequisite.description = 'Different preparation'
  assert.notEqual(before, revision())
  const report = evaluateLearningFlowQuality(input)
  assert(!report.eligible)
  assert(!report.units.some(u => u.accepted))
  assert(!report.units.flatMap(u => u.projections).some(p => p.accepted))
})

test('Only the movement strand can be added to the independently reviewed measurement', () => {
  const physics = all.find(c => c.subject === 'Physik')!
  const isolated = { ...liveVerificationInputs, readDirectory: () => [] }
  for (const edit of [{ coveredStrands: [] }, { coveredStrands: ['LI_BEWEGUNG', 'LI_ENERGIE'] },
    { solutionContentEn: 'Changed solution.' }]) {
    const changed = structuredClone(physics)
    Object.assign(changed.goals.find(g => g.id.startsWith('cd182a3c'))!.examData!, edit)
    const input = learningFlowInput(root, isolated, 'physik', changed, all.map(c => c === physics ? changed : c), true)
    const catalog = input.actual.units[0].projections.find(p => p.key === 'catalog:physik')!
    assert(catalog.blockers.includes('unconfirmed-performance'))
    assert.deepEqual(catalog.assessments.find(t => t.id.startsWith('cd182a3c'))!.demonstratedGoalIds, [])
  }
})

test('Released tasks still require the current bilingual text and an attestation, not just a quoted historical hash', () => {
  const physics = all.find(c => c.subject === 'Physik')!
  const input = learningFlowInput(root, {
    ...liveVerificationInputs,
    // Catalog fallback only. Keep the actual course, reviewed tasks and both card languages.
    readDirectory: () => [],
    readText: path => {
      if (path.endsWith('/displacement.md')) return 'obsolete material'
      const text = liveVerificationInputs.readText(path)
      return path.endsWith('/measurement/review.de.md')
        ? text.replace('| gleichfoermig.json |', 'Rejected earlier draft of gleichfoermig.json') : text
    },
  }, 'physik', physics, all, true)
  const catalog = input.actual.units[0].projections.find(p => p.key === 'catalog:physik')!
  assert(catalog.blockers.includes('unconfirmed-performance'))
  assert.deepEqual(catalog.assessments.find(t => t.id.startsWith('092df3f3'))!.demonstratedGoalIds, [])
  assert.deepEqual(catalog.assessments.find(t => t.id.startsWith('74cc92a7'))!.demonstratedGoalIds, [])
  assert.equal(catalog.assessments.find(t => t.id.startsWith('cd182a3c'))!.demonstratedGoalIds.length, 1)
  assert(!evaluateLearningFlowQuality(input).eligible)
})
