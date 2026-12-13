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
  profile('de-be-gym-sekii-physics-gk')
  const motion = (prefix: string) => unit.goalIds.find(id => id.startsWith(prefix))!
  const measured = motion('ce431132')
  const tangent = motion('bf8517a9')
  assert(he.requiredGoalIds.includes(tangent) && !he.preparationIds.includes(tangent))
  assert(by.preparationIds.includes(tangent))
  for (const state of ['sn', 'st']) {
    const lower = profile(`de-${state}-gym-seki-physics`)
    assert(lower.preparationIds.includes(measured))
    assert(!lower.preparationIds.includes(motion('1e459a1b')))
    assert(!lower.assessments.some(row => row.id.startsWith('cd182a3c')))
  }
  assert(he.assessments.some(row => row.id.startsWith('cd182a3c')))
  assert(he.materials.length && he.cards.length)
  const revision = () => projectionRevision(input.landscapeId, unit, he)
  const before = revision()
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
