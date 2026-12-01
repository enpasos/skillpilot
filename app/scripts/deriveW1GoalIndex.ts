// SPDX-License-Identifier: Apache-2.0
// Derives the frozen W1 goal index once, at the freeze commit, and checks it
// there against the aggregate hashes of the four W1 receipts and their
// successor. Run from app/: `npx tsx scripts/deriveW1GoalIndex.ts`. It writes
// the index when it is absent and otherwise compares it byte for byte; both
// succeed only while the catalogs are the frozen state.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { normalizeCanonicalLandscape, type CanonicalAuthoringLandscape } from '../src/utils/authoring/canonicalAuthoring'
import { collectCompositionProjectionRoleGoalIds, normalizeCompositionView } from '../src/utils/authoring/compositionViewAuthoring'
import { W1_GOAL_INDEX_PATH, w1Digest, w1RowDigest, type W1GoalIndex, type W1RowSection } from './lib/w1GoalScopedIndex'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const W1 = 'curricula/DE/Gymnasium/quality/learning-units/math-planar-vector-ladder-20261128-v1/'
const receiptPins: Array<[string, string]> = [
  [`${W1}goal-book-w1-catalog-semantic.actual.json`, '3aaca50f9f37ac24b0ddc100937846bf52f48ed4a55997fe7440489c638666fc'],
  [`${W1}goal-book-w1-atlas.actual.json`, '10856250e58af12c2791e1a621c233df873eea0e991dffee46a4267ddb4ebc66'],
  [`${W1}goal-book-w1-cqr104.actual.json`, '514a2493c87e876157a8cb32d1e3aa9da52878eb55adddee132b3d633f032c99'],
  [`${W1}goal-book-w1-applicability.actual.json`, '3e08211fb2558b35d3dbb4c485ccbe360ec3b90579a0400e6e58f38042fa7e4f'],
  [`${W1}round-0336/goal-book-w1-current-inputs.successor.actual.json`, 'a67babc6136e6ef07a61550c31db8df13dbaab987441ba83f12be5f64cc7f263'],
]
const bytes = (path: string) => readFileSync(resolve(root, path))
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- receipts are read as their own recorded shapes
const json = (path: string): any => JSON.parse(bytes(path).toString('utf8'))
type Goal = Record<string, unknown> & { id: string; examData?: unknown }
type PayloadPin = { current: { path: string; sha256: string }; unchangedSha256: string; changed: Array<{ id: string; currentRowSha256: string }> }
for (const [path, sha256] of receiptPins) assert.equal(w1Digest(bytes(path)), sha256, path)
const [catalog, atlas, , , successor] = receiptPins.map(([path]) => json(path))
const frozenFile = (pin: { path: string; sha256: string }) =>
  successor.files.find((file: { path: string }) => file.path === pin.path)?.currentSha256 ?? pin.sha256

function section(pin: PayloadPin, idKey: string, rows: Array<Record<string, unknown>>): W1RowSection {
  assert.equal(w1Digest(bytes(pin.current.path)), frozenFile(pin.current), `${pin.current.path} is not the frozen state`)
  const changed = new Set(pin.changed.map(row => row.id))
  assert.equal(w1Digest(JSON.stringify(rows.filter(row => !changed.has(String(row[idKey]))))), pin.unchangedSha256)
  const entries = rows.map(row => [String(row[idKey]), w1RowDigest(row)!] as [string, string])
  for (const row of pin.changed) {
    const correction = successor.goals.find((goal: { id: string }) => goal.id === row.id)
    assert.equal(entries.find(([id]) => id === row.id)?.[1], correction?.currentRowSha256 ?? row.currentRowSha256, row.id)
  }
  return { path: pin.current.path, sha256: frozenFile(pin.current), idKey, rows: entries }
}

const physics: { goals: Goal[] } = json(catalog.physics.current.path)
const mathematics: { goals: Goal[] } = json(catalog.mathematics.current.path)
const chemistry: { goals: Goal[] } = json('curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_CHEMIE.de.json')
const ledger = json(catalog.semanticLedger.current.path)
const scored = physics.goals.filter(goal => goal.examData)
assert.equal(scored.length, catalog.physicsPerformance.count)
assert.equal(w1Digest(JSON.stringify(scored.map(goal => [goal.id, goal.examData]))), catalog.physicsPerformance.sha256)

// The 224 source-stage preparation pins in the order of their receipt chain.
const PREP = 'curricula/DE/Gymnasium/quality/'
const offers = json(`${PREP}assessment-review/physik/e1-current-assessments-20261124-v1/dprime-passmark-successor-20261124/current-stage-offers.actual.json`)
const prepIds = [json(offers.currentSharedPreparation.path).payloads, ...[
  'learning-units/e2-impuls-newton2-bindings-20261125-v1/inventory/current-stage-preparation.successor.actual.json',
  'learning-units/physics-directed-quantity-arrows-20261126-v1/consumers/current-stage-preparation.actual.json',
  'learning-units/physics-e2-forces-20261126-w1/consumers/current-stage-preparation.technical-final.actual.json',
  `${W1.slice(PREP.length)}goal-book-e2-stage-preparation.actual.json`,
].map(path => json(PREP + path).additionalPreparationPayloads)].flat().map((pin: { goalId: string }) => pin.goalId) as string[]
assert.equal(new Set(prepIds).size, 224)
const universe = { ...physics, goals: [...physics.goals, ...mathematics.goals, ...chemistry.goals] }
const rawById = new Map(universe.goals.map(goal => [goal.id, goal]))
const normalizedById = new Map(normalizeCanonicalLandscape(universe as unknown as CanonicalAuthoringLandscape).goals.map(goal => [goal.id, goal]))

const ownIds = new Set([...physics.goals, ...mathematics.goals].map(goal => goal.id))
const otherIds = new Set<string>()
for (const view of atlas.views as Array<{ path: string }>) {
  const roles = collectCompositionProjectionRoleGoalIds(normalizeCompositionView(json(view.path)).rootNodes, rawById as Map<string, { contains?: string[] }>)
  for (const id of [...roles.targetGoalIds, ...roles.prerequisiteOnlyGoalIds]) if (!ownIds.has(id)) otherIds.add(id)
}

const index: W1GoalIndex = {
  schemaVersion: 1,
  kind: 'frozenGoalScopedW1Index',
  freezeCommit: '6b09e5352262b4b6cf30dc16f680c89f160eae01',
  receipts: receiptPins.map(([path, sha256]) => ({ path, sha256 })),
  physics: section(catalog.physics, 'id', physics.goals),
  mathematics: section(catalog.mathematics, 'id', mathematics.goals),
  semanticLedger: section(catalog.semanticLedger, 'goalId', ledger.decisions),
  scoredPhysicsPayloads: scored.map(goal => [goal.id, w1RowDigest(goal.examData)!]),
  preparationPins: prepIds.map(id => [id, w1RowDigest(rawById.get(id))!, w1RowDigest(normalizedById.get(id))!]),
  viewGoalsOfOtherSubjects: [...otherIds].sort(),
}
const text = `${JSON.stringify(index, null, 2).replace(/\[\n(?:\s+"[0-9a-f-]*",?\n)+\s+\]/g, list => JSON.stringify(JSON.parse(list)))}\n`
const target = resolve(root, W1_GOAL_INDEX_PATH)
if (existsSync(target)) assert.equal(readFileSync(target, 'utf8'), text, 'the checked-in index is not the derivation at the freeze state')
else { mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, text) }
console.log(JSON.stringify({ index: W1_GOAL_INDEX_PATH, sha256: w1Digest(text), bytes: Buffer.byteLength(text),
  rows: index.physics.rows.length + index.mathematics.rows.length + index.semanticLedger.rows.length,
  scored: index.scoredPhysicsPayloads.length, preparation: index.preparationPins.length, otherSubjects: otherIds.size }))
