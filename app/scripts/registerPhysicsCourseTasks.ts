// SPDX-License-Identifier: Apache-2.0
// Registers new tasks and goals of the Physics course once they stand in the catalog: their semantic kind, the decision
// whether they ask for arrows of directed quantities, and the current receipts of both arrow checks.
// Write <folder>/directed-quantity-arrows.actual.json first: one row per new task or goal and per cluster that gained one
// (goalId, usage, representationKinds, basis, rationale) and the paths of the readings under sourceBindings.
// The script fills in the fingerprints. It refuses a catalog change that no row explains.
// Usage (from app/): npx tsx scripts/registerPhysicsCourseTasks.ts --folder <folder under quality/learning-units>
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { buildPhysicsArrowConsumerSuccessor } from '../../scripts/physics_arrow_route_validation'
import { buildCurrentArrowWarningSuccessor } from '../../scripts/physics_arrow_applicability_review'
import { fingerprintSemanticKindSourceGoal } from './goalBookModel'
import { fingerprintDirectedQuantityArrowContract, validateDirectedQuantityArrowEvidence } from './lib/directedQuantityArrows'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>
const root = resolve(import.meta.dirname, '../..')
const { values } = parseArgs({ options: { folder: { type: 'string' } } })
assert(values.folder && /^[a-z0-9-]+$/u.test(values.folder), 'Name the evidence folder with --folder')
const folder = `curricula/DE/Gymnasium/quality/learning-units/${values.folder}`
const canonical = 'curricula/DE/Gymnasium/canonical'
const ledgerPath = 'curricula/DE/Gymnasium/quality/release-model/physik.semantic-kinds.json'
const evidencePath = `${folder}/directed-quantity-arrows.actual.json`
const bytes = (path: string) => readFileSync(resolve(root, path))
const read = (path: string): Json => JSON.parse(bytes(path).toString('utf8'))
const digest = (value: Buffer | string) => `sha256:${createHash('sha256').update(value).digest('hex')}`
const write = (path: string, value: unknown) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`)

const goals: Json[] = read(`${canonical}/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json`).goals
const goalById = new Map(goals.map(goal => [goal.id as string, goal]))

const evidence = read(evidencePath)
evidence.sourceBindings = evidence.sourceBindings.map(({ path }: Json) => ({ path, sha256: digest(bytes(path)) }))
evidence.rows = evidence.rows.map((row: Json) => {
  const goal = goalById.get(row.goalId)
  assert(goal, `${row.goalId} stands in no Physics catalog`)
  return { goalId: row.goalId, contractFingerprint: fingerprintDirectedQuantityArrowContract(goal), usage: row.usage,
    representationKinds: row.representationKinds, basis: row.basis, rationale: row.rationale }
})
write(evidencePath, evidence)
const evidenceSha256 = digest(bytes(evidencePath))

const ledger = read(ledgerPath)
const known = new Map<string, Json>(ledger.decisions.map((decision: Json) => [decision.goalId, decision]))
const rows = new Map<string, Json>(evidence.rows.map((row: Json) => [row.goalId, row]))
ledger.decisions = goals.map(goal => {
  const sourceFingerprint = fingerprintSemanticKindSourceGoal(goal as never)
  const decision = known.get(goal.id)
  const row = rows.get(goal.id)
  if (!row) {
    assert(decision?.sourceFingerprint === sourceFingerprint, `${goal.id} changed without a row in ${evidencePath}`)
    return decision
  }
  assert(decision || goal.examData || (goal.type === 'atomic' && !goal.nodeKind), `${goal.id} is new and neither a task nor an ordinary goal`)
  return {
    goalId: goal.id, sourceFingerprint, semanticKind: decision?.semanticKind ?? (goal.examData ? 'practiceAssessment' : 'curricularAtomic'),
    decisionStatus: 'authoritative',
    decisionBasis: decision?.decisionBasis ?? (goal.examData ? 'reviewed-current-post-split-practice-assessment'
      : 'reviewed-current-semantic-recheck-curricular-atomic'),
    directedQuantityArrows: { usage: row.usage, representationKinds: row.representationKinds,
      evidence: { path: evidencePath, sha256: evidenceSha256, entryId: goal.id } },
  }
})
const counts: Json = Object.fromEntries(Object.keys(ledger.counts).map(kind => [kind, 0]))
for (const decision of ledger.decisions) counts[decision.semanticKind] += 1
ledger.counts = { ...counts, total: ledger.decisions.length }
validateDirectedQuantityArrowEvidence(goals as never,
  new Map(ledger.decisions.map((decision: Json) => [decision.goalId, decision.directedQuantityArrows])), bytes)
write(ledgerPath, ledger)

const catalogs = readdirSync(resolve(root, canonical)).filter(file => file.endsWith('.json')).sort()
  .map(file => read(`${canonical}/${file}`))
const pointersPath = 'scripts/config/physics-arrow-current-receipts.json'
const pointers = read(pointersPath)
pointers.arrowConsumers = `${folder}/arrow-consumers.successor.actual.json`
pointers.k4CurrentOffer = `${folder}/k4-current-offer.successor.actual.json`
write(pointers.arrowConsumers, buildPhysicsArrowConsumerSuccessor(root, catalogs, ledger))
write(pointers.k4CurrentOffer, buildCurrentArrowWarningSuccessor(root))
write(pointersPath, pointers)
console.log(`${ledger.decisions.length} decisions, ${ledger.decisions.length - known.size} of them new; receipts in ${folder}`)
