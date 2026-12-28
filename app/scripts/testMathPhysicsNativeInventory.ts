import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { isAbsolute, resolve } from 'node:path'
import type { LearningFlowQuality } from './lib/learningFlowQuality'
import { decodeGoalSetBits, goalSetBits, listRepositorySchoolOfferings } from './reportMathPhysicsNativeInventory'

const root = resolve(import.meta.dirname, '../..')

// Equal cardinality does not prove equal membership; byte and universe boundaries matter.
const universe = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']
assert.notEqual(goalSetBits(universe, new Set(['a', 'i'])), goalSetBits(universe, new Set(['b', 'h'])))
assert.deepEqual(decodeGoalSetBits(universe, 'AQE='), ['a', 'i'])
assert.deepEqual(decodeGoalSetBits(universe, goalSetBits(universe, new Set())), [])
assert.deepEqual(decodeGoalSetBits(universe, goalSetBits(universe, new Set(universe))), universe)
assert.deepEqual(decodeGoalSetBits(universe, goalSetBits(universe, new Set(['h', 'c', 'zz']))), ['c', 'h'],
  'IDs outside the universe are not encoded; decoding keeps universe order')
assert.throws(() => decodeGoalSetBits(universe, 'AQ=='), /wrong universe size/u)
assert.equal(goalSetBits(universe.slice(0, 8), new Set(['a', 'h'])), 'gQ==')
console.log('Goal bitset encode/decode assertions passed.')

const inventoryArgIndex = process.argv.indexOf('--inventory')
const inventoryArg = inventoryArgIndex >= 0 ? process.argv[inventoryArgIndex + 1]
  : process.argv.find((arg) => arg.startsWith('--inventory='))?.slice('--inventory='.length)
if (inventoryArgIndex >= 0) assert(inventoryArg && !inventoryArg.startsWith('--'), '--inventory needs a path')
if (!inventoryArg) {
  console.log('Inventory integrity assertions skipped: pass --inventory <path> (repository-relative or absolute), '
    + 'e.g. --inventory tmp/learning-units/offered-membership.json after running reportMathPhysicsNativeInventory.ts.')
  process.exit(0)
}
const inventoryPath = isAbsolute(inventoryArg) ? inventoryArg : resolve(root, inventoryArg)
assert(existsSync(inventoryPath), `Inventory file not found: ${inventoryPath}`)
const inventory = JSON.parse(readFileSync(inventoryPath, 'utf8'))

type Group = { landscapeId: string; targetBits: string; prerequisiteOnlyBits: string; seedTargetBits: string
  members: string[]; targetCounts: Record<string, number>; seedTargetCounts: Record<string, number>
  prerequisiteOnlyCounts: Record<string, number>
  foreignTargetCount: number; foreignSeedTargetCount: number; foreignPrerequisiteOnlyCount: number }
type Row = {
  key: string; landscapeId: string; viewId: string | null; membershipClass: string
  scope: Record<string, string>; mergedFromViewIds: string[]
}

const pool = inventory.goalUniverseIds as string[]
assert(Array.isArray(pool) && pool.every((id) => typeof id === 'string'), 'goalUniverseIds must be string[]')
assert.deepEqual(pool, [...new Set(pool)].sort(), 'goalUniverseIds must be unique and sorted')
for (const field of ['configurations', 'membershipClasses', 'summary', 'pools', 'decks', 'sources']) {
  assert(inventory[field] !== undefined, `Inventory lacks ${field}`)
}

const rows = inventory.configurations as Row[]
const classes = inventory.membershipClasses as Record<string, Group>
assert.equal(new Set(rows.map(({ key }) => key)).size, rows.length, 'Configuration keys must be unique')
assert.equal(rows.length, inventory.summary.configurations)
assert.equal(Object.keys(classes).length, inventory.summary.membershipClasses)

let checkedMembers = 0
for (const [id, group] of Object.entries(classes)) {
  const targets = decodeGoalSetBits(pool, group.targetBits)
  const support = decodeGoalSetBits(pool, group.prerequisiteOnlyBits)
  const supportSet = new Set(support)
  assert(!targets.some((goalId) => supportSet.has(goalId)), `${id}: target/support overlap`)
  assert.equal(typeof group.seedTargetBits, 'string', `${id}: missing seedTargetBits`)
  const seeds = decodeGoalSetBits(pool, group.seedTargetBits)
  const targetSet = new Set(targets)
  assert(seeds.every((goalId) => targetSet.has(goalId)), `${id}: seed target outside targets`)
  assert(!seeds.some((goalId) => supportSet.has(goalId)), `${id}: seed target/support overlap`)
  assert.equal(Object.values(group.targetCounts).reduce((a, b) => a + b, 0) + group.foreignTargetCount, targets.length,
    `${id}: target role counts do not add up`)
  assert.equal(Object.values(group.seedTargetCounts).reduce((a, b) => a + b, 0) + group.foreignSeedTargetCount, seeds.length,
    `${id}: seed target role counts do not add up`)
  assert.equal(Object.values(group.prerequisiteOnlyCounts).reduce((a, b) => a + b, 0)
    + group.foreignPrerequisiteOnlyCount, support.length, `${id}: support role counts do not add up`)
  assert(group.members.length > 0, `${id}: empty class`)
  assert.deepEqual(group.members, rows.filter((row) => row.membershipClass === id).map(({ key }) => key),
    `${id}: members disagree with configurations`)
  assert(group.members.every((key) => rows.find((row) => row.key === key)?.landscapeId === group.landscapeId),
    `${id}: member of another subject`)
  checkedMembers += group.members.length
}
assert.equal(checkedMembers, rows.length)
// Distinct classes of the same subject must differ in membership, not only in hash.
const membershipKeys = Object.values(classes).map((group) =>
  `${group.landscapeId}|${group.targetBits}|${group.prerequisiteOnlyBits}|${group.seedTargetBits}`)
assert.equal(new Set(membershipKeys).size, membershipKeys.length, 'Two classes share identical membership')

for (const row of rows) {
  assert(classes[row.membershipClass], `${row.key}: missing class`)
  assert(inventory.pools[row.landscapeId], `${row.key}: missing pool`)
  assert(!row.scope.jurisdiction || /^DE-[A-Z]{2}$/u.test(row.scope.jurisdiction))
  if (row.scope.stage === 'SekI') assert.equal(row.scope.courseProfile, undefined)
  if (row.scope.stage === 'SekII') assert.equal(row.scope.durationModel, undefined)
  if (row.scope.courseProfile === 'GK+LK' && row.viewId?.startsWith('merged:')) {
    assert(row.mergedFromViewIds.length > 1, 'Combined native views must retain their actual inputs')
  }
  if (!row.viewId) {
    const local = new Set(inventory.pools[row.landscapeId].goalIds)
    assert.equal(decodeGoalSetBits(pool, classes[row.membershipClass].targetBits).filter((id) => local.has(id)).length, 0,
      `${row.key}: no learner view must never expose the full canonical pool as a substitute`)
  }
}
assert.deepEqual([...inventory.summary.noMatchedView].sort(), rows.filter(({ viewId }) => !viewId).map(({ key }) => key).sort())

if (inventory.summary.bySubject) {
  for (const [landscapeId, subject] of Object.entries(inventory.summary.bySubject as Record<string, {
    configurations: number; configurationsByStage: Record<string, number>; membershipClasses: number }>)) {
    assert.equal(subject.configurations, rows.filter((row) => row.landscapeId === landscapeId).length)
    assert.equal(Object.values(subject.configurationsByStage).reduce((a, b) => a + b, 0), subject.configurations)
    assert.equal(subject.membershipClasses, Object.values(classes).filter((group) => group.landscapeId === landscapeId).length)
  }
}

let deckReferences = 0
for (const deck of inventory.decks) for (const reference of deck.references) {
  const actual = JSON.parse(readFileSync(resolve(root, reference.path), 'utf8'))
  assert.equal(reference.deckId, actual.deckId, `${reference.path}: deck ID changed`)
  assert.deepEqual(reference.cardIds, actual.cards.map((card: { id: string }) => card.id), `${reference.path}: cards changed`)
  deckReferences++
}
assert.equal(inventory.decks.length, inventory.summary.memoryGoals)
assert.equal(deckReferences, inventory.summary.deckReferences)
// Keep the 15 earlier decks and 26 references. Two bilingual circuit decks and the
// English edition of Fields Q1 add five references, the English editions of Waves Q2,
// Quantum Q3 and Structure Q4 three more, the lower secondary deck two. Both languages use the same cards.
// The mathematics deck on proofs and number theory adds one deck and two references.
const circuitDecks = [
  // In the order of the course, with the cards of the extensions since 28 December 2026.
  ['69f0038a-6e2b-55b5-8ff0-d2ea8852e793', 'fields_q1', [1, 2, 3, 4, 5, 33, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 34, 21, 40, 23, 25, 26, 27, 28, 29, 36, 37, 30, 31, 35, 38, 39]
    .map(card => 'physics_q1_c' + String(card).padStart(2, '0'))],
  ['616e5896-9ad0-53a4-96ca-4c941aebe431', 'resistance_pairs', ['physics_resistance_pairs_state', 'physics_resistance_pairs_ammeter']],
  // The card review took cards 68 and 82 out before the deck was delivered; their numbers stay free.
  ['d01eab0c-35d5-5b3f-b683-4e591dc19b00', 'seki_core', Array.from({ length: 108 }, (_, i) =>
    'physics_seki_c' + String(i + 1).padStart(2, '0')).filter(id => !['physics_seki_c68', 'physics_seki_c82'].includes(id))],
  ['3701f1c3-aa3d-59e9-8cfc-cac6df053f0c', 'discharge_record', ['physics_discharge_record_tail', 'physics_discharge_record_capacitance']],
] as const
assert.equal(inventory.summary.memoryGoals, 15 + 3 + 1)
assert.equal(inventory.summary.deckReferences, 26 + 5 + 3 + 2 + 2)
for (const [goalId, name, cardIds] of circuitDecks) {
  const decks = inventory.decks.filter((deck: { goalId: string }) => deck.goalId === goalId)
  assert.equal(decks.length, 1, name)
  assert.equal(decks[0].landscapeId, '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a')
  assert.deepEqual(decks[0].references, ['de', 'en'].map(lang => {
    const file = 'de_gymnasium_physics_flashcards_' + name + '.' + lang + '.json'
    return { field: lang === 'de' ? 'vocabularySource' : 'vocabularySourceEn', reference: '/data/' + file,
      path: 'curricula/DE/Gymnasium/memory-decks/' + file, deckId: 'de_gymnasium_physics_' + name, cardIds }
  }), name)
}
const mv = inventory.decks.filter((deck: { goalId: string }) => deck.goalId === '39eb74b9-41fa-5980-87d9-aaf819d9fc8b')
assert.equal(mv.length, 1)
assert.deepEqual(mv[0].references.map((r: { field: string; deckId: string; reference: string }) =>
  [r.field, r.deckId, r.reference]), [
  ['vocabularySource', 'de_gymnasium_physics_mv_q4', '/data/de_gymnasium_physics_flashcards_entanglement_mv.de.json'],
  ['vocabularySourceEn', 'de_gymnasium_physics_mv_q4', '/data/de_gymnasium_physics_flashcards_entanglement_mv.en.json'],
])
// The course without a Land closes a block with its own task (nationalTask) where the Länder have an individual check.
const motionExtensions = [
  { name: 'mean_acceleration', cardId: 'physics_motion_mean_acceleration_sign', deckGoal: '327d1635-b6fe-546d-a779-3c82b57b6f62',
    origin: '19872eeb-cfb0-5251-9a54-faaccb780fe1', task: '3c5bfda6-7bce-5857-ba47-51e2f367a034',
    nationalTask: '8613e5e5-a58a-50e3-be97-59e932c9ca15', lands: ['DE-BY'] },
  { name: 'prediction', cardId: 'physics_motion_prediction_check', deckGoal: 'c1812ded-4ed2-50af-80ae-7f3e52af9b1a',
    origin: 'ec183d9d-9d14-534c-a106-b788f3c8844a', task: '13f07a51-71a4-5d5e-aa41-f50efa800590',
    nationalTask: 'c4b23663-92e2-5c2c-b33d-60a087f9a291', lands: ['DE-HB', 'DE-NI', 'DE-NW'] },
  { name: 'limits', cardId: 'physics_motion_limits_fit_all', deckGoal: '3bf7cf08-daa9-556b-9f02-7c83914be8f6',
    origin: 'fb45c7a0-61e2-553b-aeac-5c815b1870b7', task: '7837d03e-8ab8-5b59-bb0b-db4eb3f83e91',
    nationalTask: '7837d03e-8ab8-5b59-bb0b-db4eb3f83e91', lands: ['DE-HB'] },
]
const physics = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
// A matching total could hide a missing setup choice behind an internal QA
// configuration. Compare the exact backend selections and their actual views.
const catalog = JSON.parse(readFileSync(resolve(root,
  'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json'), 'utf8'))
const courseRows = rows.filter(r => r.landscapeId === physics)
assert.deepEqual(courseRows.map(r => r.key).sort(), listRepositorySchoolOfferings([catalog]).map(r => r.key).sort())
const status = JSON.parse(readFileSync(resolve(root, 'docs/qa-ci/status/curriculum-quality-status.json'), 'utf8'))
const flow: LearningFlowQuality = status.curricula.find((c: { landscapeId: string }) => c.landscapeId === physics).learningFlow
const motion = flow.units.find(u => u.id === 'S1.06')!
const byOffer = new Map<string, string>()
for (const p of motion.projections) for (const key of p.offeringIds!) {
  assert(!byOffer.has(key), key)
  byOffer.set(key, p.key.split(':')[0])
}
const measurement = 'ce431132-dfc4-42c2-aff6-bd72035190f8'
const instant = 'bf8517a9-142b-5789-826a-767f3b277998'
const speedExam = '235a6d5f-efc1-5c67-8cf4-c7301c82f6de'
// Fixture for the current extra exam, independent of the common learning goal.
// A change of both roles together must be visible to the reviewer as well.
const motionClosing = 'eb19a416-1df6-5016-b7ef-1f0b99d42c46'
const motionTargets = [measurement, '971beafa-6ba5-4c82-ac8b-7ebf66eec3dd', '1e459a1b-4159-5049-84eb-9928129c1610', instant]
let closingOffers = 0
const speedExamLands = new Set(['DE-HE', 'DE-MV', 'DE-SH', 'DE-SL', 'DE-SN', 'DE-ST'])
for (const row of courseRows) {
  const group = classes[row.membershipClass]
  const targets = new Set(decodeGoalSetBits(pool, group.targetBits))
  const seeds = new Set(decodeGoalSetBits(pool, group.seedTargetBits))
  const upper = row.scope.stage !== 'SekI'
  const region = row.scope.jurisdiction ?? 'DE'
  const ownExam = upper && speedExamLands.has(region)
  if (upper) assert(targets.has(instant), row.key)
  assert.equal(seeds.has(instant), ownExam || upper && region === 'DE', row.key)
  assert.equal(seeds.has(speedExam), ownExam, row.key)
  assert.equal(targets.has(speedExam), ownExam, row.key)
  // Probe the backend after course filtering and prerequisite closure. A practised
  // computation may be required long before the experiment or an independent exam.
  const full = row.scope.stage === 'CrossStage'
  // In the national course the initial experiment belongs to E1, where the block has its own task.
  // The Bavarian excerpt keeps the experiment with its individual check in the lower stage.
  const lab = region === 'DE' ? upper : region === 'DE-BY' && (full || !upper)
  const modelRequired = full || (upper ? !['DE-BW', 'DE-BY'].includes(region)
    : ['DE-BW', 'DE-BY', 'DE-SN', 'DE-ST'].includes(region))
  const modelUsed = upper || modelRequired || region === 'DE-RP'
  const mean = '19872eeb-cfb0-5251-9a54-faaccb780fe1'
  const laws = '262f807a-30d0-503e-986f-856cbd048e8e'
  const handover = '627f0953-1c61-5215-922e-158b39b78428'
  const practical = '7c2a3450-9b82-54e6-b302-358a964b34ec'
  assert.equal(targets.has(mean), modelUsed || lab, row.key)
  assert.equal(seeds.has(mean), lab, row.key)
  assert.equal(targets.has(laws), modelUsed, row.key)
  assert.equal(seeds.has(laws), modelRequired, row.key)
  const support = new Set(decodeGoalSetBits(pool, group.prerequisiteOnlyBits))
  // Use the learner's regular targets. A prerequisite can be present without its own exam.
  const complete = motionTargets.every(goal => seeds.has(goal))
  if (complete) closingOffers++
  for (const [task, expected] of [[motionClosing, complete], [handover, modelRequired], [practical, lab && region !== 'DE']] as const) {
    assert.equal(targets.has(task), expected, row.key)
    assert.equal(seeds.has(task), expected, row.key)
    assert(!support.has(task), row.key)
  }
  if (targets.has(measurement)) {
    const ids = row.mergedFromViewIds.length ? row.mergedFromViewIds : [row.viewId]
    assert.equal(byOffer.get(row.key), ids.join('+'), row.key)
    byOffer.delete(row.key)
  }
}
assert.deepEqual([...byOffer.keys()], [], 'S1.06 reports courses without a measurement in the backend')
assert.equal(closingOffers, 45, 'S1.06 selectable courses with four regular targets')

for (const { name, cardId, deckGoal, origin, task: individual, nationalTask, lands } of motionExtensions) {
  const decks = inventory.decks.filter((deck: { goalId: string }) => deck.goalId === deckGoal)
  assert.equal(decks.length, 1)
  assert.equal(decks[0].landscapeId, physics)
  const references = decks[0].references
  assert.equal(references.length, 2)
  for (const [index, lang] of ['de', 'en'].entries()) {
    const reference = references[index]
    const path = '/data/de_gymnasium_physics_flashcards_motion_' + name + '.' + lang + '.json'
    assert.equal(reference.field, index === 0 ? 'vocabularySource' : 'vocabularySourceEn')
    assert.equal(reference.reference, path)
    assert.equal(reference.deckId, 'de_gymnasium_physics_motion_' + name)
    assert.deepEqual(reference.cardIds, [cardId])
    const file = JSON.parse(readFileSync(resolve(root, reference.path), 'utf8'))
    assert.deepEqual(file.cards[0].originGoalIds, [origin])
    assert.deepEqual(JSON.parse(readFileSync(resolve(root, 'app/public' + path), 'utf8')), file)
  }

  // National E1 covers the experiment and the prediction. The limits are an LK extension.
  const early = name === 'mean_acceleration'
  const offered: string[] = []
  for (const row of rows) {
    const { jurisdiction, stage, courseProfile } = row.scope
    if (row.landscapeId !== physics) continue
    const group = classes[row.membershipClass]
    const targets = decodeGoalSetBits(pool, group.targetBits)
    const direct = decodeGoalSetBits(pool, group.seedTargetBits)
    const task = jurisdiction ? individual : nationalTask
    if (task !== individual) assert(!targets.includes(individual), row.key)
    const expected = jurisdiction
      ? stage !== (early ? 'SekII' : 'SekI') && lands.includes(jurisdiction)
      : stage !== 'SekI' && (name !== 'limits' || courseProfile === 'LK' || courseProfile === 'GK+LK')
    if (early) {
      assert.equal(direct.includes('677a192d-8bbe-57fc-bb7a-1c1ed5fba32b'), expected, row.key)
    }
    assert.equal(direct.includes(task), expected, row.key)
    assert.equal(targets.includes(task), expected, row.key)
    assert(!decodeGoalSetBits(pool, group.prerequisiteOnlyBits).includes(task), row.key)
    assert.equal(direct.includes(origin), expected, row.key)
    assert.equal(direct.includes(deckGoal), expected, row.key)
    assert.equal(targets.includes(deckGoal), expected, row.key)
    assert(!decodeGoalSetBits(pool, group.prerequisiteOnlyBits).includes(deckGoal), row.key)
    if (expected) offered.push(stage + '/' + (jurisdiction ?? 'DE') + '/' + (courseProfile ?? '-'))
  }
  const expectedOffers = (early ? ['SekI', 'CrossStage'] : ['SekII', 'CrossStage']).flatMap(stage =>
    lands.flatMap(land => (stage === 'SekI' ? ['-'] : ['GK', 'LK', 'GK+LK'])
      .map(course => stage + '/' + land + '/' + course)))
  for (const stage of ['SekII', 'CrossStage']) {
    for (const course of name === 'limits' ? ['LK', 'GK+LK'] : ['GK', 'LK', 'GK+LK']) {
      expectedOffers.push(stage + '/DE/' + course)
    }
  }
  assert.deepEqual(offered.sort(), expectedOffers.sort())
}
console.log(`Native inventory integrity passed: ${rows.length} configurations, ${Object.keys(classes).length} membership classes, `
  + `${checkedMembers} classified members, ${deckReferences} exact deck references.`)
