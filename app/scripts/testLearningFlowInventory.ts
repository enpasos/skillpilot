// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import type { SkillLandscape } from '../src/landscapeTypes'
import type { MapPracticeMaterial } from '../src/components/learningUnitMap/types'
import type { CompositionView, CompositionViewNode } from '../src/utils/authoring/compositionViewAuthoring'
import { KNOWN_JURISDICTIONS } from '../src/utils/jurisdictionMetadata'
import { loadCanonicalCatalog } from './deriveKnowledgeContext'
import { learningFlowInput, learningFlowReport, motionReviews } from './lib/learningFlowInventory'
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

test('Motion evidence applies only to the independently reviewed learner projection.', () => {
  const physics = all.find(c => c.subject === 'Physik')!
  const files = new Set<string>()
  const inputs = { ...liveVerificationInputs, readText(file: string) {
    files.add(file)
    return liveVerificationInputs.readText(file)
  } }
  // Any edit of a block's texts takes its M9 until it is read and walked again. The award is therefore fixed here.
  const cartSections = {
    measurement: '71774e62-0942-5c6c-b518-121a0e797c4a',
    displacement: 'f8e48cda-0bc0-51a9-877f-1602136eb95c',
    speed: '8eafd1ce-aec4-5942-bf1f-f0a8a89a31be',
    prediction: 'e5aeee62-98e5-5e14-a939-1d475ccf2a20',
    limits: '45bba9ee-8538-5222-8926-0d5cd4777dca',
  }
  const nationalBlocks = [cartSections.measurement, cartSections.displacement, cartSections.speed, cartSections.prediction]
  const blockReport = '/school-building-block-quality-status.json'
  const input = learningFlowInput(root, { ...inputs, readText: file => file.endsWith(blockReport)
    ? JSON.stringify({ courses: [{ buildingBlocks: [...nationalBlocks.map(unitId => ({ unitId, awardedM9: true })),
      { unitId: cartSections.limits, awardedM9: false }] }] }) : inputs.readText(file) }, 'physik', physics, all, true)
  assert.deepEqual(input.awardedBlockIds, nationalBlocks)
  const report9 = JSON.parse(liveVerificationInputs.readText(resolve(root, 'docs/qa-ci/status' + blockReport)))
  const known = (report9.courses as { buildingBlocks: { unitId: string }[] }[]).flatMap(c => c.buildingBlocks.map(b => b.unitId))
  assert(nationalBlocks.every(id => known.includes(id)), 'A renamed block would never count')
  const manifest = resolve(root, 'curricula/unit-learning-materials.json')
  assert(files.has(manifest))
  const registry = JSON.parse(liveVerificationInputs.readText(manifest))
  for (const entry of [...registry.materials, ...registry.goalExercises]) {
    assert(files.has(resolve(root, 'curricula', entry)), entry)
  }
  assert.equal(input.expected.units.length, 85)
  assert.equal(new Set(input.expected.units.flatMap(u => u.goalIds)).size, 503)
  for (const [unitId, key] of [['S3.02', '14fc5a25'], ['S3.09', '6d9cfc4f']]) {
    const owners = input.expected.units.filter(u => u.goalIds.some(id => id.startsWith(key + '-')))
    assert.deepEqual(owners.map(u => u.id), [unitId])
  }
  const unit = input.actual.units.find(u => u.id === 'S1.06')!
  const profiles = unit.projections
  const school = (p: typeof profiles[number]) => p.key.startsWith('de-de-gym-')
  const nationalKeys = profiles.filter(school).map(p => p.key).sort()
  assert.equal(nationalKeys.length, 6)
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
  const closingId = 'eb19a416-1df6-5016-b7ef-1f0b99d42c46'
  const measured = motion('ce431132')
  const tangent = motion('bf8517a9')
  assert(he.requiredGoalIds.includes(tangent) && !he.preparationIds.includes(tangent))
  assert(by.preparationIds.includes(tangent))
  const tangentExercise = (m: object) => 'goalId' in m && m.goalId === tangent
  for (const p of profiles) {
    // The exercise follows the role. It can teach a preparation without adding a card or exam.
    assert.equal(p.materials.filter(tangentExercise).length, p.requiredGoalIds.includes(tangent) ? 1 : 0, p.key)
  }
  // The same exercise follows the skill, even when it is preparation only.
  // Local practice (including the earlier measurement) must win exactly once.
  const core = [measured, motion('971beafa'), motion('1e459a1b')]
  for (const p of profiles) for (const id of core) {
    const place = p.placements.find(m => 'own' in m && 'prepared' in m
      && [...m.own as string[], ...m.prepared as string[]].includes(id)) as
      { id: string; ancestry: string[] } | undefined
    const sources = p.materials.filter((m): m is MapPracticeMaterial => 'unit' in m && 'exercises' in m)
    const nearest = place && [place.id, ...place.ancestry.slice().reverse()]
      .map(scope => sources.find(m => m.unit.compositionNodeId === scope)).find(Boolean)
    const local = nearest?.exercises.some(row => row.goalId === id)
    const shared = p.materials.filter(m => 'goalId' in m && m.goalId === id)
    assert.equal(shared.length, p.requiredGoalIds.includes(id) && !local ? 1 : 0, p.key + ':' + id)
  }
  // A mention in the prerequisite appendix is not a teaching place. Check the
  // authored sequence in each constituent course as well as the projected offer.
  const firstAcceleration = physics.goals.find(g => g.id.startsWith('e4b38061'))!
  const mean = physics.goals.find(g => g.id.startsWith('19872eeb'))!
  const laws = physics.goals.find(g => g.id.startsWith('262f807a'))!
  assert(firstAcceleration.requires?.includes(tangent))
  assert(firstAcceleration.requires?.includes(mean.id))
  assert(laws.requires?.includes(firstAcceleration.id))
  const model = [mean.id, tangent, firstAcceleration.id, laws.id]
  const firstUse = (nodes: CompositionViewNode[]): string[] => nodes.flatMap(node => {
    if (node.kind === 'structure') return firstUse(node.children)
    if (node.kind !== 'goalEntry' && node.kind !== 'canonicalSubtree') return []
    if (node.projectionRole === 'prerequisiteOnly' && !node.acquisitionPlacement) return []
    return model.includes(node.goalId) ? [node.goalId] : []
  })
  const upperViews = new Set<string>()
  const viewDirectory = resolve(root, 'curricula/DE/Gymnasium/composition-views/physik')
  for (const file of files) {
    if (dirname(file) !== viewDirectory || !file.endsWith('.view.json')) continue
    const view: CompositionView = JSON.parse(liveVerificationInputs.readText(file))
    if (view.scope.stage === 'SekI') continue
    const steps = firstUse(view.rootNodes)
    // The two inputs may be taught in either order. Each must precede the model exactly once.
    assert.deepEqual(steps.slice(0, 2).sort(), [mean.id, tangent].sort(), view.viewId)
    assert.deepEqual(steps.slice(2), [firstAcceleration.id, laws.id], view.viewId)
    upperViews.add(view.viewId)
  }
  assert.equal(upperViews.size, 34 + 38) // Direct upper entry and full course, including both Hessian durations.

  // The distinction is common to every upper course. The extra examination depends on its role.
  // Enumerate the expected courses independently so a missing view cannot silently drop out.
  for (const jurisdiction of ['DE', ...KNOWN_JURISDICTIONS]) {
    const prefix = (jurisdiction === 'DE' ? 'de-de' : jurisdiction.toLowerCase()) + '-gym-sekii-physics-'
    for (const name of [prefix + 'gk', prefix + 'lk', prefix + 'gk+' + prefix + 'lk']) {
      for (const viewId of name.split('+')) assert(upperViews.has(viewId), viewId)
      const courses = profiles.filter(p => p.key.startsWith(name + ':'))
      assert(courses.length, name)
      for (const p of courses) {
        assert.equal(p.jurisdiction, jurisdiction, p.key)
        assert(p.requiredGoalIds.includes(tangent), p.key)
        const prepared = p.preparationIds.includes(tangent)
        const places = p.placements.filter(m => {
          const ids = (m as { own: string[]; prepared: string[] })[prepared ? 'prepared' : 'own']
          return ids.includes(tangent)
        })
        assert.equal(places.length, 1, p.key)
        assert.equal(p.materials.filter(tangentExercise).length, 1, p.key)
        assert.equal(p.assessments.some(t => t.id.startsWith('235a6d5f')), !prepared && !school(p), p.key)
      }
    }
  }
  assert(!st.preparationIds.includes(measured))
  assert(!st.preparationIds.includes(motion('1e459a1b')))
  assert(st.assessments.some(row => row.id.startsWith('cd182a3c')))
  assert(he.assessments.some(row => row.id.startsWith('cd182a3c')))
  assert(he.materials.length && he.cards.length)
  // Preserve the live role (also in merged courses) and never transfer a pass or
  // a review to a different capability. A preparation has no own exam.
  const bindings = [
    ['cd182a3c', measured, 12, 10], ['74cc92a7', motion('971beafa'), 12, 10],
    ['092df3f3', motion('1e459a1b'), 12, 10], ['235a6d5f', tangent, 8, 6],
    ['13f07a51', motion('ec183d9d'), 20, 17], ['7837d03e', motion('fb45c7a0'), 12, 10],
  ] as const
  const offered = (p: typeof he) => p.assessments.map(t => t.id.slice(0, 8)).sort()
  // The added assessment is required only when all four skills are actual targets.
  // Its immediate prerequisites and the skills evidenced on passing are different sets.
  const combinedSkills = [...core, tangent]
  const combined = profiles.filter(p => combinedSkills.every(id =>
    p.requiredGoalIds.includes(id) && !p.preparationIds.includes(id)))
  assert.equal(combined.length, 49) // 32 physical views, 16 merged pairs and the catalog
  let parentClosings = 0
  for (const p of profiles) {
    const tasks = p.assessments.filter(t => t.id === closingId)
    assert.equal(tasks.length, Number(combined.includes(p)), p.key)
    if (!tasks.length) continue
    const [task] = tasks
    assert.deepEqual(task.requires, combinedSkills.slice(2))
    assert.deepEqual(task.examData.coveredGoalIds, combinedSkills)
    assert.deepEqual(task.demonstratedGoalIds, combinedSkills)
    assert.deepEqual(task.performanceIds, ['own-protocol', 'signed-intervals', 'uniform-model',
      'instantaneous-speed', 'start-from-end', 'frame-count'])
    const { maxPoints, passingPoints, steps } = task.examData.scoring
    assert.deepEqual([maxPoints, passingPoints, task.minorSlipCredit], [60, 51, 59.5])
    assert.equal(steps.length, task.performanceIds.length)
    // Without a Land the closing task of the speed block examines the tangent. Elsewhere it has its own task.
    const single = p.assessments.find(t => t.id.startsWith('235a6d5f'))?.id
    assert.equal(!single, school(p), p.key)
    const places = p.placements.filter(place => 'own' in place && (place.own as string[]).includes(closingId))
    assert.equal(places.length, 1, p.key)
    const place = places[0] as { id: string; own: string[] }
    if (p.key === 'catalog:physik' || p.jurisdiction === 'DE-HE') {
      assert.equal(place.id, p.key === 'catalog:physik' ? '7b025a5d-2fac-5a6c-9713-2ecb7c854c86' : 'physics-e-phase', p.key)
      assert(place.own.includes(single!), p.key)
    } else {
      // Selecting only the speed lesson must not request the whole cart assessment.
      parentClosings++
      const direct = p.jurisdiction === 'DE'
      assert.equal(place.id, direct ? 'physics-motion-cart' : 'physics-motion-and-acceleration', p.key)
      const opening = p.goals.find(g => g.id.startsWith('d848a3f7'))!
      assert.deepEqual(place.own, direct ? [opening.id, closingId] : [closingId], p.key)
      const speed = p.placements.find(m => 'id' in m && m.id === (direct ? cartSections.speed : 'physics-motion-speed'))
      assert(speed && 'own' in speed && 'ancestry' in speed, p.key)
      assert.equal((speed.ancestry as string[]).at(-1), place.id, p.key)
      assert.deepEqual(speed.own, direct ? [tangent] : [single, tangent], p.key)
    }
    const evidence = input.reviews.filter(r => r.row.projectionKeys.includes(p.key))
    if (school(p)) {
      assert.deepEqual(evidence, [], p.key)
      continue
    }
    const assessment = evidence.find(r => r.row.criterion === 'assessment')!.row
    const probe = assessment.scoringProbes!.find(item => item.taskId === closingId)!
    assert.deepEqual(probe.omissions, task.performanceIds.map(performanceId => ({ performanceId, pointsOtherwiseFull: 50 })))
    assert.equal(probe.validAlternative, 60)
    assert.equal(probe.minorSlip, 59.5)
    const runs = evidence.find(r => r.row.criterion === 'chat')!.row.chatRuns!
    const joint = runs.filter(run => run.trace.endsWith('/chat-motion-closing.json'))
    assert.equal(runs.length, 4)
    assert.deepEqual(joint.map(run => run.autoPilot), [false, true])
    assert(runs.every(run => run.chatOnly && run.automated))
  }
  assert.equal(parentClosings, 36) // 24 single views and their 12 merged pairs
  const byUpper = profile('de-by-gym-sekii-physics-gk')
  const national = profiles.find(p => p.key === 'catalog:physik')!
  assert.deepEqual(offered(byUpper), [])
  assert.deepEqual(offered(by), ['092df3f3', '74cc92a7', 'cd182a3c'])
  assert.deepEqual(offered(be), offered(by))
  assert.deepEqual(offered(sn), offered(by))
  assert.deepEqual(offered(st), offered(by))
  assert.deepEqual(offered(sl), ['cd182a3c'])
  assert.deepEqual(sl.requiredGoalIds, [measured])
  assert.deepEqual(sl.preparationIds, [])
  assert.deepEqual(sl.cards.map(c => c.id), ['physics_e1_ts_diagram_reading'])
  assert.deepEqual(sl.blockers, [])
  for (const p of [sn, st]) {
    assert.deepEqual(p.preparationIds, [tangent])
    const places = p.placements.filter(u => 'prepared' in u && (u.prepared as string[]).includes(tangent))
    assert.equal(places.length, 1)
    assert.deepEqual('after' in places[0] && places[0].after, ['physics-motion-cart'])
    assert.equal('order' in places[0] && places[0].order, 1)
  }
  // BY preserves the existing preparation within the new speed section.
  const inside = by.placements.filter(m => 'prepared' in m && (m.prepared as string[]).includes(tangent))
  assert.equal(inside.length, 1)
  assert('id' in inside[0] && inside[0].id === 'physics-required-preparation-physics-by-ph8-3')
  assert('ancestry' in inside[0] && (inside[0].ancestry as string[]).at(-1) === 'physics-motion-speed')
  assert('order' in inside[0] && inside[0].order === 0)
  assert.deepEqual('after' in inside[0] && inside[0].after, [])
  assert.deepEqual(by.preparationIds, [tangent])
  assert(be.preparationIds.includes(tangent))
  assert.deepEqual(offered(he), ['092df3f3', '235a6d5f', '74cc92a7', 'cd182a3c', 'eb19a416', 'ee7d5f3d'])
  assert.deepEqual(offered(national), [...offered(he), '13f07a51', '7837d03e'].sort())
  assert(he.materials.some(m => 'part' in m && (m.part as { goalId: string }).goalId.startsWith('ee7d5f3d')))
  assert.equal(he.cards.length, 5)
  assert.equal(he.cards.filter(c => c.originGoalIds.includes(tangent)).length, 1)
  for (const p of [by, be, sn, st]) {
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
  const upperMotion = profiles.filter(p => /^de-(bb|st|hb|ni|nw|de|mv|sh|sl|sn|hh|rp|th|be)-gym-sekii-physics-/u.test(p.key))
  assert.equal(upperMotion.length, 42)
  const bothStages = profiles.filter(p => /^de-(bb|hb|ni|nw|de|mv|sh|hh|rp|th|be|by|bw)-gym-physics-/u.test(p.key))
  assert.equal(bothStages.length, 39)
  const bw = profile('de-bw-gym-seki-physics')
  const withCart = [...upperMotion, ...bothStages, by, bw]
  // Establish scope independently of the derived goals. An unintended extra goal
  // with a matching exam and card must fail even when internally consistent.
  const extensionScope = (p: typeof he) => ({
    prediction: p === national || (withCart.includes(p) && ['DE', 'DE-NW', 'DE-NI', 'DE-HB'].includes(p.jurisdiction)),
    limits: p === national || (p.jurisdiction === 'DE' && p.key.includes('physics-lk'))
      || (withCart.includes(p) && p.jurisdiction === 'DE-HB'),
  })
  for (const p of withCart) {
    const preparation = ['DE-BB', 'DE-HB', 'DE-NI', 'DE-NW', 'DE-HH', 'DE-TH', 'DE-RP', 'DE-BE', 'DE-BY', 'DE-BW'].includes(p.jurisdiction)
    assert.deepEqual(p.blockers, [], p.key)
    assert.deepEqual(p.preparationIds, preparation ? [tangent] : [])
    const { prediction, limits } = extensionScope(p)
    const direct = p.jurisdiction === 'DE'
    const extra = [...(prediction && !direct ? ['13f07a51'] : []), ...(limits ? ['7837d03e'] : [])]
    const base = direct ? ['eb19a416'] : preparation ? offered(be) : ['092df3f3', '235a6d5f', '74cc92a7', 'cd182a3c', 'eb19a416']
    assert.deepEqual(offered(p), [...base, ...extra].sort())
    if (direct) {
      // Every skill of the cart is learned in one of the four blocks whose M9 is the evidence.
      for (const skill of [...combinedSkills, motion('ec183d9d')]) {
        const places = p.placements.filter(m => 'own' in m && (m.own as string[]).includes(skill)) as unknown as { id: string }[]
        assert(places.length === 1 && nationalBlocks.includes(places[0].id), p.key + ' ' + skill)
      }
    }
    assert.equal(p.cards.length, (preparation ? 4 : 5) + Number(prediction) + Number(limits))
    assert.equal(p.cards.some(c => c.id === 'physics_e1_secant_tangent'), !preparation)
    if (prediction) {
      const rounding = p.goals.find(g => g.id.startsWith('b615830a'))!
      const predictionId = direct ? cartSections.prediction : 'physics-motion-prediction'
      const section = p.placements.find(m => 'id' in m && m.id === predictionId)
      assert(section && 'own' in section && (section.own as string[]).includes(rounding.id), p.key)
      const uncertainty = p.goals.find(g => g.id.startsWith('f6b1d812'))!
      assert(p.placements.some(m => 'own' in m && (m.own as string[]).includes(uncertainty.id)), p.key)
    }
    const cart = p.placements.find(m => 'id' in m && m.id === 'physics-motion-cart')
    assert(cart && 'opening' in cart && String(cart.opening).startsWith('d848a3f7'))
    const speed = p.placements.find(m => 'id' in m && m.id === (direct ? cartSections.speed : 'physics-motion-speed'))
    assert(speed && 'after' in speed)
    if (direct) {
      const displacement = p.placements.find(m => 'id' in m && m.id === cartSections.displacement)
      assert(displacement && 'after' in displacement)
      // The course without a Land takes the velocity at one moment first. The journey with a turn closes the folder.
      assert.deepEqual(speed.after, [cartSections.measurement], p.key)
      assert.deepEqual(displacement.after, [cartSections.speed], p.key)
    } else if (p.jurisdiction === 'DE-BY' || p.jurisdiction === 'DE-BW') {
      // The cart has a local successor. The tangent and model share a later section.
      const bavaria = p.jurisdiction === 'DE-BY'
      const firstYear = bavaria ? 'physics-by-year-8' : 'physics-bw-unit-j7-8'
      const secondYear = bavaria ? 'physics-by-year-10' : 'physics-bw-unit-j9-10'
      assert('ancestry' in cart && (cart.ancestry as string[]).includes(firstYear), p.key)
      assert('ancestry' in speed && (speed.ancestry as string[]).includes(secondYear), p.key)
      assert.deepEqual(speed.after, [], p.key)
      assert('own' in speed && (speed.own as string[]).includes(firstAcceleration.id), p.key)
      assert(p.placements.some(m => 'prepared' in m && (m.prepared as string[]).includes(tangent)
        && 'ancestry' in m && (m.ancestry as string[]).includes(secondYear)), p.key)
      if (bavaria) {
        const practice = p === by ? 'physics-by-practice-10' : 'physics-by-practice-13'
        assert(p.placements.some(m => 'id' in m && m.id === practice && 'own' in m
          && (m.own as string[]).some(id => id.startsWith('9f2f5ab8'))), p.key)
      }
    } else {
      assert.deepEqual(speed.after, [limits ? 'physics-motion-limits' : prediction ? 'physics-motion-prediction' : 'physics-motion-cart'])
    }
    const exercise = p.materials.find(m => 'unit' in m && (m.unit as { compositionNodeId: string })
      .compositionNodeId === 'physics-motion-cart')
    assert(exercise && 'unit' in exercise)
    assert.deepEqual((exercise.unit as { viewIds: string[] }).viewIds, p.key.split(':')[0].split('+'))
  }
  for (const state of ['sn', 'sl', 'st']) {
    const course = `de-${state}-gym-physics-`
    for (const view of [course + 'gk', course + 'lk', course + 'gk+' + course + 'lk']) {
      const p = profile(view)
      assert.deepEqual(offered(p), ['092df3f3', '235a6d5f', '74cc92a7', 'cd182a3c', 'eb19a416'])
      assert.deepEqual(p.preparationIds, [])
      assert.equal(p.cards.length, 5)
      assert.deepEqual(p.blockers, [])
    }
  }
  for (const p of profiles) {
    const { prediction, limits } = extensionScope(p)
    for (const [id, present] of [['ec183d9d', prediction], ['fb45c7a0', limits]] as const) {
      const goal = motion(id)
      assert.equal(p.requiredGoalIds.includes(goal), present, p.key + ' ' + id)
      assert(!p.preparationIds.includes(goal), p.key + ' ' + id)
      assert.equal(p.cards.filter(c => c.originGoalIds.includes(goal)).length, Number(present), p.key)
      assert.equal(p.materials.filter(m => 'goalId' in m && m.goalId === goal).length, Number(present), p.key)
    }
    for (const [prefix, goal, maximum, threshold] of bindings) {
      const tasks = p.assessments.filter(t => t.id.startsWith(prefix))
      const regular = p.requiredGoalIds.includes(goal) && !p.preparationIds.includes(goal)
      // Without a Land the closing tasks of the blocks replace the individual tasks except the one of the extension.
      const own = regular && (!school(p) || prefix === '7837d03e')
      assert.equal(tasks.length, own ? 1 : 0, p.key + ' ' + prefix)
      if (!own) continue
      const [task] = tasks
      assert.deepEqual(task.requires, [goal])
      assert.deepEqual(task.examData.coveredGoalIds, [goal])
      assert.deepEqual(task.demonstratedGoalIds, [goal])
      assert.equal(task.performanceIds.length, prefix === '7837d03e' ? 4 : maximum / 4)
      assert.equal(task.examData.scoring.maxPoints, maximum)
      assert.equal(task.examData.scoring.passingPoints, threshold)
      assert.equal(task.minorSlipCredit, maximum - 0.5)
      assert.equal(task.examData.reviewStatus, 'released')
      if (prefix === 'cd182a3c') assert.deepEqual(task.examData.coveredStrands, ['LI_BEWEGUNG'])
      const places = p.placements.filter(m => 'own' in m && (m.own as string[]).includes(task.id))
      assert.equal(places.length, 1, p.key)
      if (withCart.includes(p) && p.jurisdiction === 'DE') {
        const place = places[0] as { id: string; ancestry: string[] }
        assert.equal(place.id, cartSections.limits, p.key)
        assert(place.ancestry.includes('physics-extensions'), p.key)
      } else if (withCart.includes(p)) {
        const place = places[0] as { id: string; ancestry: string[] }
        const section = prefix === '235a6d5f' ? 'speed'
          : prefix === '13f07a51' ? 'prediction' : prefix === '7837d03e' ? 'limits' : 'cart'
        assert.equal(place.id, 'physics-motion-' + section)
        assert(place.ancestry.includes('physics-motion-and-acceleration'))
      } else if (['DE-SN', 'DE-SL', 'DE-ST'].includes(p.jurisdiction)) {
        const state = p.jurisdiction.slice(3).toLowerCase()
        const upper = p.key.includes('-sekii-')
        const early = prefix === 'cd182a3c'
        const place = places[0] as { id: string; ancestry: string[]; opening: string; own: string[] }
        if (!upper && prefix === '235a6d5f') {
          assert.equal(place.id, 'physics-motion-speed')
          const grade = state === 'sl' ? 'e' : 'j9'
          assert(place.ancestry.includes(`physics-${state}-unit-${grade}`))
          assert(place.ancestry.includes('physics-motion-and-acceleration'))
          assert.deepEqual(place.own, [task.id, goal])
        } else if (upper) {
          const locations = {
            sn: ['physics-sn-q11-topic-ab144bb3aa87', 'physics-sn-unit-q11'],
            sl: ['physics-sl-e-topic-c929bd3f033c', 'physics-sl-e-topic-a23348c3fbeb'],
            st: [null, 'physics-st-j9-topic-c3f9e8323c3a'],
          } as const
          assert(state === 'sn' || state === 'sl' || state === 'st')
          assert.equal(place.id, locations[state][early ? 0 : 1], p.key + ' ' + prefix)
        } else {
          const year = state === 'sl' ? (early ? 'j7' : 'e') : (early ? 'j6' : 'j9')
          const grade = `physics-${state}-unit-${year}`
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
      assert(!p.blockers.includes('unconfirmed-cart-performance'), p.key)
      assert.deepEqual(p.applicationTaskIds, [cart.id])
      for (const [task, goal] of [['cd182a3c', 'ce431132'], ['74cc92a7', '971beafa'],
        ['092df3f3', '1e459a1b'], ['235a6d5f', 'bf8517a9']]) {
        assert(!p.preparationIds.some(id => id.startsWith(goal)))
        assert(p.assessments.some(row => row.id.startsWith(task) && row.demonstratedGoalIds.some(id => id.startsWith(goal))))
      }
      assert.deepEqual(cart.performanceIds, ['motion-model', 'arrival-with-uncertainty', 'control-reading'])
      assert.equal(cart.minorSlipCredit, 17)
      assert.deepEqual(cart.requires.map(id => id.slice(0, 8)), ['971beafa', 'f6b1d812'])
      for (const goal of ['8aff7aac', 'f6b1d812']) {
        assert(p.materials.some(m => 'goalId' in m && String(m.goalId).startsWith(goal)))
        assert(p.materials.some(m => 'originGoalIds' in m && Array.isArray(m.originGoalIds)
          && m.originGoalIds.length === 1 && m.originGoalIds[0].startsWith(goal)))
      }
      assert.equal(p.materials.some(m => 'part' in m), p.jurisdiction === 'DE-HE' && /-sekii-|-g[89]/u.test(p.key))
    }
    assert(!p.blockers.includes('unconfirmed-performance'), p.key)
  }
  assert.equal(profiles.filter(p => p.applicationTaskIds?.length).length, 13)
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
  // English texts that complete a picture after this review leave it valid. Every other text of the picture stays bound.
  type Picture = { type: string; altText?: string; altTextEn?: string }
  const picture = (goals: { id: string }[]) => (goals.find(g => g.id.startsWith('ce431132')) as unknown as { resourceLinks: Picture[] })
    .resourceLinks.find(link => link.type === 'goal-visualization')!
  assert(picture(physics.goals).altTextEn && !('altTextEn' in picture(he.goals)))
  changed(p => { picture(p.goals).altText = 'Ein anderes Bild' })
  const translation = he.cards[0].en as { back: string }
  const original = translation.back
  translation.back = 'A changed answer'
  assert.notEqual(before, revision())
  translation.back = original
  assert.equal(before, revision())
  changed(p => {
    const prerequisite = p.goals.find(g => !unit.goalIds.includes(g.id) && g.description)!
    prerequisite.description = 'Different preparation'
  })
  const report = evaluateLearningFlowQuality(input)
  assert(!report.eligible)
  assert.deepEqual(report.units.filter(u => u.accepted).map(u => u.id), ['S1.06'])
  assert(!report.inventoryComplete && !report.projectionsComplete && !report.pathsComplete)
  const all9 = (result: typeof report) => result.units.flatMap(u => u.projections).filter(p => p.accepted).map(p => p.key)
  // What the reviews of S1.06 decide. The offers without a Land rest on their blocks and are checked separately below.
  const accepted = (result: typeof report) => all9(result).filter(key => !nationalKeys.includes(key))
  const taught = (result: typeof report) => all9(result).filter(key => nationalKeys.includes(key)).sort()
  const upperKeys = withCart.map(p => p.key).sort()
  const returns = profiles.filter(p => /^de-(sn|sl|st)-gym-physics-/u.test(p.key))
  assert.equal(returns.length, 9)
  const secondVisit = returns.map(p => p.key)
  const ramp = /^de-(rp-gym-seki-|(?:by|bw)-gym-sekii-)physics/
  const preparations = profiles.filter(p => ramp.test(p.key))
  assert.equal(preparations.length, 7)
  const ramps = preparations.map(p => p.key)
  for (const p of preparations) {
    assert.deepEqual(p.blockers, [])
    assert.deepEqual(p.requiredGoalIds.slice().sort(), [...core, tangent].sort())
    assert.deepEqual(p.preparationIds, p.requiredGoalIds)
    assert.deepEqual(p.cards, [])
    assert.deepEqual(p.assessments, [])
    const later = p.jurisdiction === 'DE-RP' ? 'dfd2628f' : 'd044ffb0'
    assert(p.goals.some(g => g.id.startsWith(later)))
    assert(p.placements.some(m => 'own' in m && (m.own as string[]).some(id => id.startsWith(later))))
    assert(p.materials.some(m => 'goalId' in m && String(m.goalId).startsWith('e4b38061')))
  }
  const cameraKeys = profiles.filter(p => p.jurisdiction === 'DE-HE' && p.applicationTaskIds?.length).map(p => p.key)
  assert.equal(cameraKeys.length, 12)
  const reviewed = [sn.key, sl.key, st.key, ...upperKeys, ...secondVisit, ...ramps, ...cameraKeys, national.key]
    .filter(key => !nationalKeys.includes(key)).sort()
  assert.equal(reviewed.length, 109)
  assert.deepEqual(accepted(report).sort(), reviewed)
  assert.deepEqual(taught(report), nationalKeys)
  for (const id of nationalBlocks) {
    const fewer = evaluateLearningFlowQuality({ ...input, awardedBlockIds: nationalBlocks.filter(other => other !== id) })
    assert.deepEqual(accepted(fewer).sort(), reviewed)
    assert.deepEqual(taught(fewer), [])
    const { blockers } = fewer.units.find(u => u.id === unit.id)!
    assert.deepEqual(blockers.slice().sort(), nationalKeys.map(key => key + ':building-blocks'))
  }
  // Each idea has a reviewed example. The report still requires every single course proof.
  const blocks = (reviews: typeof input.reviews) => learningFlowReport({ ...input, reviews })
    .units.find(u => u.id === unit.id)!.reviewedBlocks!
  const counted = learningFlowReport(input).units.find(u => u.id === unit.id)!.projections
  const offers = counted.flatMap(p => p.offeringIds!)
  const completeKeys = new Set(combined.map(p => p.key))
  assert.equal(counted.filter(p => completeKeys.has(p.key)).flatMap(p => p.offeringIds!).length, 45)
  const withPractice = (id: string) => counted.filter(p => p.practiceGoalIds!.includes(id)).flatMap(p => p.offeringIds!)
  assert.deepEqual(core.map(id => withPractice(id).length), [115, 114, 114])
  assert.equal(new Set(offers).size, offers.length)
  for (const stage of ['SekII', 'CrossStage']) {
    const choices = offers.filter(key => key.split('|')[2] === stage)
    assert.equal(choices.length, stage === 'SekII' ? 51 : 57, stage)
    assert.deepEqual(withPractice(tangent).filter(key => key.split('|')[2] === stage).sort(), choices.sort(), stage)
    for (const p of counted.filter(p => p.offeringIds!.some(k => k.split('|')[2] === stage))) {
      for (const name of p.key.split(':')[0].split('+')) assert(upperViews.has(name), name)
    }
  }
  for (const profile of [by, sn, sl, st]) {
    assert(counted.find(p => p.key === profile.key)?.offeringIds?.length, profile.key)
  }
  const durations = counted.find(p => p.key.startsWith('de-bw-gym-seki-physics:'))!.offeringIds!
  assert.deepEqual(durations.map(id => id.split('|')[3]).sort(), ['G8', 'G9'])
  assert.deepEqual(counted.find(p => p.key === 'catalog:physik')!.offeringIds, [])
  assert.deepEqual(counted.find(p => p.key.startsWith('de-he-gym-physics-gk:'))!.offeringIds, [])
  // The catalog has its own combined proof but no setup choice.
  assert.equal(counted.filter(p => p.accepted).length, 115)
  assert(counted.find(p => p.key === national.key)!.accepted)
  assert.deepEqual(national.requiredGoalIds.slice().sort(), unit.goalIds.slice().sort())
  assert.deepEqual(national.preparationIds, [])
  assert.equal(national.cards.length, 7)
  assert(!national.materials.some(row => 'part' in row))
  for (const prefix of ['13b338eb', 'e4b38061']) {
    const id = national.goals.find(g => g.id.startsWith(prefix))!.id
    assert(national.materials.some(row => 'goalId' in row && row.goalId === id))
    assert(national.placements.some(row => 'own' in row && (row.own as string[]).includes(id)))
  }
  // Each of the four BW courses has G8 and G9 with the same learning basis.
  assert.equal(counted.filter(p => p.accepted).flatMap(p => p.offeringIds!).length, 115)

  const claims = blocks(input.reviews)
  assert.deepEqual(claims.map(b => b.goalId.slice(0, 8)), ['ce431132', '971beafa', '1e459a1b', 'bf8517a9', 'ec183d9d', 'fb45c7a0'])
  assert(claims.every(b => reviewed.includes(b.projectionKey)))
  const tangentProof = claims.find(b => b.goalId === tangent)!.projectionKey
  assert(tangentProof.startsWith('de-mv-gym-physics-'))
  assert(!profiles.find(p => p.key === tangentProof)!.preparationIds.includes(tangent))
  // The earlier proof must still stand when only the original ST views are in scope.
  const stProof = blocks(input.reviews.filter(r => r.row.projectionKeys.some(key => key.startsWith('de-st-gym-sekii-'))))
  assert(stProof.find(b => b.goalId === tangent)!.projectionKey.startsWith('de-st-gym-sekii-'))
  assert.deepEqual(blocks(input.reviews.filter(r => r.row.projectionKeys.includes(st.key)))
    .map(b => b.goalId.slice(0, 8)), ['ce431132', '971beafa', '1e459a1b'])
  assert.deepEqual(blocks(input.reviews.filter(r => r.row.criterion !== 'assessment')), [])
  assert.deepEqual(accepted(learningFlowReport(input)).sort(), reviewed)
  const otherThan = (key: string) => reviewed.filter(id => id !== key)
  const surviving = (reviews: typeof input.reviews) => {
    const result = evaluateLearningFlowQuality({ ...input, reviews })
    assert.deepEqual(taught(result), nationalKeys)
    return accepted(result).sort()
  }
  // Changing the order while keeping the same set of prerequisite goals invalidates
  // both profiles using the GK view. The earlier order is for replay only.
  const pathReport = '/math-physics-learning-flow-20261216-path-a-v1/motion-paths'
  assert.equal(input.reviews.length, 436)
  // The mathematics revision affects all profiles except the first measurement in Saarland.
  const courseProof = '/kanonischer-kurs-20261217-v1/voraussetzungen/'
  const mathProof = courseProof + 'mathematik/wagenfahrt'
  const withoutMath = motionReviews(root, unit, { ...inputs,
    exists: file => !file.endsWith(mathProof + '.md') && inputs.exists(file) })
  assert.deepEqual(surviving(withoutMath), [sl.key])
  assert.deepEqual(surviving(motionReviews(root, unit, { ...inputs,
    readText: file => inputs.readText(file) + (file.endsWith(mathProof + '.actual.json') ? ' ' : '') })), [])
  const missingPathReview = motionReviews(root, unit, { ...inputs,
    exists: file => !file.endsWith(pathReport + '.md') && inputs.exists(file) })
  assert.equal(missingPathReview.length, 436 - 52)
  assert.equal(surviving(missingPathReview).length, reviewed.length - 52)
  const staleDelta = motionReviews(root, unit, { ...inputs,
    readText: file => inputs.readText(file) + (file.endsWith(pathReport + '.actual.json') ? ' ' : '') })
  assert.deepEqual(surviving(staleDelta), [])
  const reversed = motionReviews(root, unit, { ...inputs, readText(file) {
    const text = inputs.readText(file)
    if (!file.endsWith('/physik/de-ni-gk.view.json')) return text
    const mapping = '2bb4bb91-7929-483a-b735-44275f6b5cdc'
    const ratio = 'c1f50bcc-7848-4e49-b9de-0ec030cc6bca'
    return text.replace(mapping, 'swap-first').replace(ratio, mapping).replace('swap-first', ratio)
  } })
  const independent = reviewed.filter(key => !key.includes('de-ni-gym-physics-gk'))
  assert.equal(independent.length, reviewed.length - 2)
  assert.deepEqual(surviving(reversed), independent)
  // Earlier chat and assessment traces cannot stand in for the combined task or vice versa.
  const partialKeys = profiles.filter(p => !combined.includes(p) && !school(p)).map(p => p.key).sort()
  for (const suffix of ['/chat-motion-closing.json', '/math-physics-learning-flow-20261216-camera-v1/assessment.md']) {
    assert.deepEqual(surviving(motionReviews(root, unit, { ...inputs,
      exists: file => !file.endsWith(suffix) && inputs.exists(file) })), partialKeys, suffix)
  }
  assert.deepEqual(surviving(motionReviews(root, unit, { ...inputs,
    readText: file => file.endsWith('/chat-motion-closing.json')
      ? inputs.readText(file).replace('camera_6', 'camera_5') : inputs.readText(file) })), partialKeys)
  assert.deepEqual(surviving(motionReviews(root, unit, { ...inputs,
    exists: file => !file.endsWith('/math-physics-learning-flow-20261216-camera-v1/review.json') && inputs.exists(file) })), [])
  const without = unit.projections.filter(p => p !== st)
  // A stale exercise link, an incomplete translation or a missing placement earns no sprint credit.
  for (const partial of [
    { ...st, placements: [] },
    { ...st, materials: st.materials.filter(m => !tangentExercise(m)) },
    { ...st, materials: st.materials.map(m => tangentExercise(m) ? { ...m, en: { prompt: 'Only a prompt' } } : m) },
  ]) {
    const checked = learningFlowReport({ ...input, actual: { ...input.actual,
      units: [{ ...unit, projections: [...without, partial] }] } })
    const changed = checked.units.find(u => u.id === unit.id)!.projections.find(p => p.key === st.key)!
    assert(!changed.practiceGoalIds!.includes(tangent))
  }
  // The later cart task in grade 9 must not hide a missing solution in grade 6.
  const earlyGap = structuredClone(st)
  const localMeasurement = (scope: string) => earlyGap.materials
    .find((m): m is MapPracticeMaterial => 'unit' in m
      && (m.unit as MapPracticeMaterial['unit']).compositionNodeId === scope)!
    .exercises.find(e => e.goalId === measured)!
  localMeasurement('physics-motion-measurement').en.solution = ''
  assert(localMeasurement('physics-motion-cart').en.solution)
  const checkedGap = learningFlowReport({ ...input, actual: { ...input.actual,
    units: [{ ...unit, projections: [...without, earlyGap] }] } })
  assert(!checkedGap.units.find(u => u.id === unit.id)!.projections.find(p => p.key === st.key)!
    .practiceGoalIds!.includes(measured))
  const replace = (courses: typeof profiles) => evaluateLearningFlowQuality({ ...input,
    actual: { ...input.actual, units: [{ ...unit, projections: courses }] } })
  const motionResult = (r: typeof report) => r.units.find(u => u.id === unit.id)!
  const extra = replace([...profiles, { ...national, key: 'unreviewed:physik' }])
  assert(motionResult(extra).blockers.includes('unit-inventory'))
  const missingCatalog = evaluateLearningFlowQuality({ ...input,
    reviews: input.reviews.filter(r => !r.row.projectionKeys.includes(national.key)) })
  assert.deepEqual(motionResult(missingCatalog).blockers.slice().sort(),
    ['assessment', 'chat', 'path', 'promise'].map(part => national.key + ':' + part))
  assert(!motionResult(missingCatalog).accepted)
  const withoutCatalog = profiles.filter(p => p !== national)
  for (const broken of [
    { ...national, requiredGoalIds: national.requiredGoalIds.filter(id => !id.startsWith('fb45c7a0')) },
    { ...national, applicationTaskIds: [] },
    { ...national, assessments: national.assessments.filter(t => t.id !== closingId) },
    { ...national, assessments: national.assessments.map(t => t.id.startsWith('ee7d5f3d')
      ? { ...t, demonstratedGoalIds: [measured] } : t) },
  ]) {
    const failed = replace([...withoutCatalog, broken])
    assert(!motionResult(failed).accepted)
    assert.deepEqual(accepted(failed).sort(), otherThan(national.key))
  }
  // Losing the whole view still leaves the independently declared scope in the denominator.
  const lost = replace(without)
  assert(lost.units.find(u => u.id === unit.id)!.blockers.includes(st.key + ':inventory'))
  assert.deepEqual(accepted(replace([...without, { ...st, materials: st.materials.filter(m => !tangentExercise(m)) }])).sort(), otherThan(st.key))
  assert.deepEqual(accepted(replace([...without, { ...st, preparationIds: [] }])).sort(), otherThan(st.key))
  // The standalone lower courses and the two visits in a full course have distinct traces.
  for (const [suffix, removed] of [
    ['/motion_st.md', [st.key]], ['/axes_st.md', [st.key]], ['/review-seki.json', [st.key]],
    ['/chat-seki.json', [sn.key, st.key]], ['/chat-measurement-sl.json', [sl.key]],
    ['/review-measurement-sn.json', [sn.key]], ['/review-measurement-sl.json', [sl.key]],
    ['/motion-coordinates.json', [sn.key, sl.key, ...secondVisit]],
    ['/motion-reading.json', [sn.key, sl.key, ...secondVisit]], ['/first_diagram.md', [sn.key, sl.key, ...secondVisit]],
    ['/mathematik/de-rp-seki-g8.view.json', [profile('de-rp-gym-seki-physics').key]],
    ['/mathematik/de-rp-seki-g9.view.json', [profile('de-rp-gym-seki-physics').key]],
    ['/chat-two-visits.json', secondVisit], ['/chat-ramp.json', ramps], ['/assessment-ramp.md', ramps],
    ['/mathematik/de-sn-lk.view.json', secondVisit.filter(key => key.startsWith('de-sn-'))],
    ['/mathematik/de-sn-seki.view.json', [sn.key]], ['/physik/de-sl-seki.view.json', [sl.key]],
  ] as const) {
    const missing = motionReviews(root, unit, { ...inputs,
      exists: file => !file.endsWith(suffix) && inputs.exists(file) })
    assert.deepEqual(surviving(missing), reviewed.filter(key => !removed.includes(key)), suffix)
  }
  for (const [fileName, from, to] of [
    ['/chat-seki.json', 'displacement_3', 'displacement_1'],
    ['/de-st-seki.view.json', '"id": "math-layout-seki-j5-6"', '"id": "later"'],
    ['/review-seki.json', '"automated": true', '"automated": false'],
    ['/physik/de-st-seki.view.json', mean.id, 'missing-mean-acceleration'],
    ['/mathematik/de-st-seki.view.json', 'a6469c01-6ca3-5eb2-a82c-94f3d0560b32', 'missing-substitution'],
  ]) {
    const altered = motionReviews(root, unit, { ...inputs, readText(file) {
      const text = inputs.readText(file)
      return file.endsWith(fileName) ? text.replace(from, to) : text
    } })
    assert.deepEqual(surviving(altered), fileName === '/chat-seki.json'
      ? reviewed.filter(k => k !== st.key && k !== sn.key) : otherThan(st.key), fileName)
  }
  // The later task must remain bound without counting as an assessment of this preparation.
  const sample = preparations[0]
  const others = profiles.filter(p => p !== sample)
  for (const changed of [
    { ...sample, materials: sample.materials.filter(m => !('goalId' in m && String(m.goalId).startsWith('e4b38061'))) },
    { ...sample, goals: sample.goals.filter(g => !g.id.startsWith('d044ffb0') && !g.id.startsWith('dfd2628f')) },
    { ...sample, cards: by.cards },
    { ...sample, assessments: by.assessments },
  ]) assert.deepEqual(accepted(replace([...others, changed])).sort(), otherThan(sample.key))
  const local = withCart.filter(p => !school(p))
  for (const p of [...local, ...returns]) {
    // Removing a course, its own card or its local term leaves the other signatures intact.
    const missing = profiles.filter(row => row !== p)
    const result = replace(missing)
    assert(result.units.find(u => u.id === unit.id)!.blockers.includes(p.key + ':inventory'))
    assert.deepEqual(accepted(result).sort(), otherThan(p.key))
    const edited = structuredClone(p)
    edited.cards.pop()
    assert.deepEqual(accepted(replace([...missing, edited])).sort(), otherThan(p.key))
    const transfer = structuredClone(p)
    const acceleration = transfer.goals.find(g => g.id.startsWith('e4b38061'))!
    assert(!p.requiredGoalIds.includes(acceleration.id))
    transfer.goals.find(g => g.id === mean.id)!.description = 'Changed preparation'
    assert.deepEqual(accepted(replace([...missing, transfer])).sort(), otherThan(p.key))
    const opening = p.goals.find(g => g.id.startsWith('d848a3f7'))!
    const jurisdictions = (opening.applicability as { jurisdiction: string[] }).jurisdiction
    assert.deepEqual(jurisdictions, [p.jurisdiction])
    const moved = structuredClone(p)
    moved.goals.find(g => g.id === opening.id)!.applicability = { jurisdiction: [] }
    assert.deepEqual(accepted(replace([...missing, moved])).sort(), otherThan(p.key))
  }
  // A missing offer without a Land stays visible, and an open finding in it takes only its own credit.
  for (const p of profiles.filter(school)) {
    const others = nationalKeys.filter(key => key !== p.key)
    const missing = profiles.filter(row => row !== p)
    const lost = replace(missing)
    assert(motionResult(lost).blockers.includes(p.key + ':inventory'))
    const open = replace([...missing, { ...p, blockers: ['missing-opening'] }])
    assert(motionResult(open).blockers.includes(p.key + ':building-blocks'))
    for (const result of [lost, open]) {
      assert.deepEqual(taught(result), others)
      assert.deepEqual(accepted(result).sort(), reviewed)
    }
  }
  for (const [route, group, total] of [
    ['tacho', /^de-((mv|sh)-gym-(sekii-)?|(?:sn|sl)-gym-sekii-)physics-(gk|lk)/, 18],
    ['two_visits', /^de-(st|sn|sl)-gym-physics-/, 9],
    ['acceleration', /^de-(th|hh|rp|be|by|bw)-gym-/, 32],
    ['ramp', ramp, 7],
    ['camera', /^de-he-gym-/, 12],
  ] as const) {
    const unaffected = reviewed.filter(key => !group.test(key) || (route === 'acceleration' && ramp.test(key)))
    assert.equal(unaffected.length, reviewed.length - total)
    for (const suffix of ['/upper_' + route + '.md', '/review-' + route + '.json']) {
      const missing = motionReviews(root, unit, { ...inputs,
        exists: file => !file.endsWith(suffix) && inputs.exists(file) })
      const expected = suffix.endsWith('/upper_camera.md') ? unaffected.filter(k => k !== national.key) : unaffected
      assert.deepEqual(surviving(missing), expected, suffix)
    }
  }
  const differentSource = motionReviews(root, unit, { ...inputs,
    readText: file => file.endsWith('/momentangeschwindigkeit.md')
      ? inputs.readText(file).replace('| Sachsen |', '| Sachsen | geändert') : inputs.readText(file) })
  assert.deepEqual(surviving(differentSource), reviewed.filter(key => !/^de-sn-gym-(sekii-)?physics-/.test(key)))
  // One missing Maths or Physics view affects only the profiles that use it, even when they share the same review.
  for (const [suffix, affected, number] of [
    // The revised answer on reading a graph reaches every profile except those that only prepare the motion.
    [courseProof + 'physik/wagenfahrt-karte.md', /^(?!de-(rp-gym-seki-|(?:by|bw)-gym-sekii-)physics)/, 102],
    [courseProof + 'physik/wagenfahrt-karte.actual.json', /./, 109],
    ['/mathematik/de-be-sekii-gk.view.json', /^de-be-gym-sekii-physics-/, 3],
    ['/mathematik/de-bw-seki.view.json', /^de-bw-gym-seki-physics:/, 1],
    ['/physik/de-by-seki.view.json', /^de-by-gym-seki-physics:/, 1],
    ['/mathematik/de-mv-gk.view.json', /^de-mv-gym-physics-/, 3],
    ['/mathematik/de-hh-sekii-lk.view.json', /^de-hh-gym-sekii-physics-/, 3],
    ['/mathematik/de-he-lk-g8.view.json', /^de-he-gym-physics-.*-g8:/, 3],
    ['/physik/de-he-lk-g9.view.json', /de-he-gym-physics-lk-g9:/, 2],
    ['/chat-camera.json', /^de-he-gym-/, 12],
    ['/chat-catalog.json', /^catalog:/, 1],
    ['/upper_catalog.md', /^catalog:/, 1],
    ['/review-catalog.json', /^catalog:/, 1],
  ] as const) {
    const unaffected = reviewed.filter(key => !affected.test(key))
    assert.equal(unaffected.length, reviewed.length - number)
    const missing = motionReviews(root, unit, { ...inputs,
      exists: file => !file.endsWith(suffix) && inputs.exists(file) })
    assert.deepEqual(surviving(missing), unaffected, suffix)
  }
  for (const land of ['bb', 'st', 'ni', 'nw', 'hb']) {
    const affected = local.filter(p => p.jurisdiction === 'DE-' + land.toUpperCase()).map(p => p.key)
    const unaffected = reviewed.filter(key => !affected.includes(key))
    const shared = land === 'ni' || land === 'nw'
    const chat = '/chat-' + (shared ? 'ni-nw' : land) + '.json'
    const withoutTrace = shared ? reviewed.filter(key => !/^de-(ni|nw)-gym-/.test(key))
      : land === 'st' ? reviewed.filter(key => !/^de-((de|mv|sh)-gym-(sekii-)?|(?:st|sn|sl)-gym-sekii-)physics-(gk|lk)/.test(key))
      : land === 'bb' ? reviewed.filter(key => ramp.test(key) || !/^de-(bb|th|hh|rp|be|by|bw)-gym-/.test(key)) : unaffected
    for (const suffix of ['/upper_' + land + '.md', chat, '/review-' + land + '.json']) {
      const missing = motionReviews(root, unit, { ...inputs,
        exists: file => !file.endsWith(suffix) && inputs.exists(file) })
      assert.deepEqual(surviving(missing), suffix === chat ? withoutTrace : unaffected, suffix)
    }
    for (const stage of land === 'st' ? ['sekii-'] : ['sekii-', '']) {
      const prefix = 'de-' + land + '-gym-' + stage + 'physics-'
      const otherStage = reviewed.filter(key => !key.startsWith(prefix))
      const readView = (level: string) => '/de-' + land + '-' + stage + level + '.view.json'
      const changed = (suffix: string, from: string, to: string) => {
        let changed = false
        const rows = motionReviews(root, unit, { ...inputs, readText(file) {
          const original = inputs.readText(file)
          if (!file.endsWith(suffix)) return original
          assert(original.includes(from), suffix + ' ' + from)
          changed = true
          return original.replace(from, to)
        } })
        assert(changed, suffix)
        return surviving(rows)
      }
      // A stale math course can accompany all three choices, a stale physics course only two.
      for (const level of ['gk', 'lk']) {
        assert.deepEqual(changed('/mathematik' + readView(level), '80c232f1-8f72-5829-9dbe-5a610ccab3be', 'missing-axes'),
          otherStage, prefix + level)
      }
      if (!stage) {
        assert.deepEqual(changed('/physik' + readView('lk'), 'e4b38061-1f28-43ad-8371-a3e7c0e81856', 'missing-transfer'),
          reviewed.filter(k => !k.includes(prefix + 'lk')), prefix)
        continue
      }
      // Moving a prerequisite of acceleration matters even if it is not needed for the measurement.
      const areas = '87c55be5-06a9-41e2-a0d4-c60f7c8b8078'
      const required = [areas, mean.id]
      if (shared || land === 'hb') {
        required.push('b615830a-e8b0-5754-81e0-99da98343a8d', 'f6b1d812-ce8b-5852-b417-e6c29b533c7a')
      }
      for (const prerequisite of required) {
        assert.deepEqual(changed('/physik' + readView('lk'), prerequisite, 'missing-placement'),
          reviewed.filter(k => !k.includes(prefix + 'lk')), land + ':' + prerequisite)
      }
      const early = 'math-acquisition-seki-' + (land === 'st' || land === 'nw' ? 'j5-6' : land === 'ni' ? 'j5' : 'j7')
      for (const [fileName, from, to] of [
        ['/mathematik' + readView('gk'), '"id": "' + early + '"', '"id": "later"'],
        ['/mathematik' + readView('lk'), '2bb4bb91-7929-483a-b735-44275f6b5cdc', 'other-preparation'],
        ['/mathematik' + readView('lk'), areas, 'missing-area-placement'],
      ]) assert.deepEqual(changed(fileName, from, to), otherStage, land + fileName)
      assert.deepEqual(changed(chat, 'displacement_3', 'displacement_1'), withoutTrace)
      assert.deepEqual(changed('/review-' + land + '.json', '"automated": true', '"automated": false'), unaffected)
    }
  }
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
      if (path.endsWith('/independent-d17-successor-b.md')) return 'obsolete application review'
      if (path.endsWith('/displacement.md') || path.endsWith('/camera.md')) return 'obsolete material'
      const text = liveVerificationInputs.readText(path)
      return path.endsWith('/measurement/review.de.md')
        ? text.replace('| gleichfoermig.json |', 'Rejected earlier draft of gleichfoermig.json') : text
    },
  }, 'physik', physics, all, true)
  const catalog = input.actual.units[0].projections.find(p => p.key === 'catalog:physik')!
  assert(catalog.blockers.includes('unconfirmed-performance'))
  assert(catalog.blockers.includes('unconfirmed-cart-performance'))
  assert(catalog.blockers.includes('invalid-motion-closing'))
  assert.deepEqual(catalog.assessments.find(t => t.id.startsWith('eb19a416'))!.demonstratedGoalIds, [])
  assert.deepEqual(catalog.assessments.find(t => t.id.startsWith('ee7d5f3d'))!.performanceIds, [])
  assert.deepEqual(catalog.assessments.find(t => t.id.startsWith('092df3f3'))!.demonstratedGoalIds, [])
  assert.deepEqual(catalog.assessments.find(t => t.id.startsWith('74cc92a7'))!.demonstratedGoalIds, [])
  assert.equal(catalog.assessments.find(t => t.id.startsWith('cd182a3c'))!.demonstratedGoalIds.length, 1)
  assert(!evaluateLearningFlowQuality(input).eligible)
})
