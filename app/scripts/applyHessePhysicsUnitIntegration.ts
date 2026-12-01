// SPDX-License-Identifier: Apache-2.0
// Integrates the reviewed Hessian Physics pilot E.1 to E.3 (slice A5, 1 December 2026) into the
// Physics catalog, next to what app/scripts/applyLearningUnitAssessments.mjs writes for its closing
// tasks:
//   - the eleven unit openings of the lane A record, as atomic orientation goals built like
//     b4e95dce (Hesse only through an explicit override), with the image links bound in the
//     image review and the alternative texts of revision 2;
//   - their semantic-kind decisions and the current fingerprints of every changed goal;
//   - one directed-quantity arrow usage decision per new goal and per changed cluster;
//   - one accepted APV-201 row per new opening and closing task (Hesse-only override).
// The openings are authored content; the tool only copies them from the record. Run it after the
// applier; it is idempotent. Usage (from app/): npx tsx scripts/applyHessePhysicsUnitIntegration.ts [--write]
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fingerprintSemanticKindSourceGoal } from './goalBookModel'
import { fingerprintDirectedQuantityArrowContract } from './lib/directedQuantityArrows'

const root = resolve(import.meta.dirname, '../..')
const write = process.argv.includes('--write')
const record = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-e3-units-20261201-v1'
const catalogPath = 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json'
const ledgerPath = 'curricula/DE/Gymnasium/quality/release-model/physik.semantic-kinds.json'
const warningsPath = 'docs/qa-ci/applicability-accepted-warnings.json'
const imageReviewPath = 'curricula/DE/Gymnasium/quality/goal-visualization-review/physik-he-e1-e3-oeffnungen-20261130-v1.json'
const arrowEvidencePath = `${record}/integration/directed-quantity-arrows.actual.json`
const applicabilityReviewPath = `${record}/integration/applicability-review.actual.json`
const landscapeId = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped catalog and evidence JSON, as in the other apply scripts
type Json = Record<string, any>
const readText = (path: string) => readFileSync(resolve(root, path), 'utf8')
const readJson = (path: string) => JSON.parse(readText(path))
const evidenceRows = new Map<string, Map<string, Json>>()
const evidenceRow = (path: string, id: string) => {
  if (!evidenceRows.has(path)) evidenceRows.set(path, new Map(readJson(path).rows.map((row: Json) => [row.goalId, row])))
  return evidenceRows.get(path)!.get(id)
}
const serialize = (value: unknown) => JSON.stringify(value, null, 2) + '\n'
const sha256 = (text: string) => createHash('sha256').update(text).digest('hex')

const E1 = '65ddd780-0323-45d1-8f94-5e31bf28da23'
const E2 = '9340e894-bb0d-45a4-91f2-b90a63ad50a8'
const E3 = '287739a3-6143-55d0-abe7-1a08889e9b49'
const E1_OPENING_ANCHOR = 'b4e95dce-8537-5e38-8aa6-0d9cfaa2b19e'
// Opening, its canonical parent, the record file that holds it, in catalog order.
const openings: Array<[string, string, string]> = [
  ['d848a3f7-b4a8-51f4-8488-709ed645a82e', E1, 'a1-openings.json'],
  ['a8ed16f6-c907-590d-8dc4-0ee08c7b949d', E1, 'a1-openings.json'],
  ['2f16e818-e631-54a8-8da4-c63aa7507550', E1, 'a1-openings.json'],
  ['4efac441-84c2-5f00-8662-b60e187782c1', E2, 'a2-openings.json'],
  ['a470456b-a93c-5668-884b-3621b4bbbc43', E2, 'a2-openings.json'],
  ['7d956a48-cc3f-5edb-80ad-f717d4fdb961', E2, 'a2-openings.json'],
  ['e831c4f3-4b14-5b76-8232-2f084741683f', E2, 'a2-openings.json'],
  ['1e8447ae-a678-5333-8a3f-461111bd2dba', E2, 'a2-openings.json'],
  ['c25dd416-008f-5b33-81b3-abbb57b88464', E2, 'a3-openings.json'],
  ['0df4a2dd-31e9-5e37-8c0b-989ba27ef12b', E2, 'a3-openings.json'],
  ['1e587f49-93ac-5142-8f4b-fedb0ad3b255', E3, 'a4-openings.json'],
]
// Closing tasks written by the applier, with their arrow usage (task, solution and rubric read).
const tasks: Record<string, [string, 'required' | 'notRequired', string, string]> = {
  '13fffbeb-529c-5dd9-8c35-e6b777469f86': ['N4', 'notRequired', 'none', 'The first axiom and inertial frames in words and with signed values on a line; no arrow is drawn or read.'],
  'bec98215-8718-5065-8abb-6401926e143a': ['N5', 'notRequired', 'none', 'The second axiom with signed values on a line and a data table; directions are given by signs and words, no arrow is drawn or read.'],
  'cc941074-42f5-5c0a-8416-adc2ea6ad5c8': ['N6', 'notRequired', 'formulaVector', 'Interaction pairs as signed equations on a chosen axis; the solution may write the pair with vector symbols, no sketch with arrows is asked for (coverage/a2-n6.md).'],
  '90c1eaca-f54d-5d18-8639-d7c6a0d0abf6': ['N7', 'required', 'spatialQuantityArrow', 'Part 5 asks for the horizontal forces on the box as arrows from one point of the box with a force scale and legend, and for why the tip of the friction arrow marks no place; 5fd45dbc requires b77a7e93.'],
  'e4a5a5a3-d97a-5dc6-8386-80fa8f3d5ba3': ['N8', 'notRequired', 'none', 'Reaction and braking distances from time-velocity graphs and their areas; no arrow is drawn or read.'],
  '9ec0f399-1b95-5b4f-8bbe-81b33a3c1b05': ['N9', 'notRequired', 'none', 'Work with its sign from the directions of force and path stated in words, kinetic and potential energy; no arrow is drawn or read.'],
  '367dd1be-5f2d-5d95-878c-7e0c8da57da3': ['K3 edition', 'notRequired', 'none', 'Derivation of the kinetic-energy formula from the work of a constant resultant force on a line; no arrow is drawn or read.'],
  '5aec5059-3d82-581b-82fe-e27ef10c5e9a': ['N10', 'notRequired', 'none', 'Energy balances with system boundaries and friction; no arrow is drawn or read.'],
  '212ef2a4-33ab-5572-8ddd-15a864ff957d': ['N11', 'notRequired', 'none', 'Signed momenta on a line, a force-time table and mean forces; no arrow is drawn or read.'],
  '206ef70e-1e96-5320-8340-bebcd5f59bbf': ['N12', 'notRequired', 'none', 'Collisions on a line with signed velocities and supplied light-gate data; no arrow is drawn or read.'],
  '82b6a779-8126-5090-8ca2-ec1efebe09f9': ['N14', 'notRequired', 'none', 'Derivation of the conservation of momentum with components on one axis; no arrow is drawn or read.'],
  '3bd5cf5e-bf2d-5229-8e48-34dbf843449a': ['N15', 'notRequired', 'none', 'Orbital and angular speed, centripetal force as a resultant and a bend, with directions in words; no arrow is drawn or read.'],
  'ff194dd3-4c7d-509f-89ff-279aaa34957f': ['N16', 'required', 'spatialQuantityArrow', 'Velocities of different frames are drawn as arrows from one point with a velocity scale and chained; the task requires b77a7e93 (coverage/a4-n16.md).'],
}

const catalog = readJson(catalogPath)
const ledger = readJson(ledgerPath)
const warnings = readJson(warningsPath)
const before = [serialize(catalog), serialize(ledger), serialize(warnings)]
const byId = new Map<string, Json>(catalog.goals.map((goal: Json) => [goal.id, goal]))
const imageRows = new Map<string, Json>(readJson(imageReviewPath).rows.map((row: Json) => [row.goalId, row]))

// 1. Openings: the record's goal, the bound image link with the revision-2 alternative text.
for (const [id, parentId, file] of openings) {
  const candidate = (readJson(`${record}/candidates/${file}`).openings as Json[]).find((entry) => entry.goal.id === id)
  assert(candidate, `${id}: missing opening candidate`)
  const { resourceLinks, extendedData, ...goal } = structuredClone(candidate.goal)
  const altText = candidate.plannedResourceLink?.altText ?? resourceLinks?.[0]?.altText
  const bound = imageRows.get(id)?.resourceLink
  assert(typeof altText === 'string' && bound && bound.url === `/assets/goal-visualizations/physik/${id}/${id}.png`, `${id}: image binding`)
  assert.equal(goal.semanticKind, 'orientation')
  assert.deepEqual([goal.requires, goal.contains, goal.applicability], [[], [], { jurisdiction: ['DE-HE'] }])
  const opening = { ...goal, resourceLinks: [{ ...bound, altText }], extendedData }
  if (!byId.has(id)) {
    catalog.goals.push(opening)
    const parent = byId.get(parentId)!
    const at = parentId === E1 ? parent.contains.indexOf(E1_OPENING_ANCHOR) + 1
      : parent.contains.findIndex((child: string) => byId.get(child)?.semanticKind !== 'orientation')
    assert(at >= 0, `${id}: no place in ${parentId}`)
    parent.contains.splice(at, 0, id)
  } else catalog.goals[catalog.goals.indexOf(byId.get(id))] = opening
  byId.set(id, opening)
}

// 2. Semantic-kind ledger: a decision per opening in catalog order, current fingerprints.
const decisionById = new Map<string, Json>(ledger.decisions.map((decision: Json) => [decision.goalId, decision]))
for (const [id] of openings) {
  if (decisionById.has(id)) continue
  const decision = { goalId: id, semanticKind: 'orientation', sourceFingerprint: '', decisionStatus: 'authoritative',
    decisionBasis: 'reviewed-current-pilot-orientation' }
  ledger.decisions.push(decision)
  decisionById.set(id, decision)
  ledger.counts.orientation += 1
  ledger.counts.total += 1
}
const changedFingerprints: string[] = []
for (const decision of ledger.decisions) {
  const current = fingerprintSemanticKindSourceGoal(byId.get(decision.goalId) as never)
  if (decision.sourceFingerprint !== current) {
    decision.sourceFingerprint = current
    changedFingerprints.push(decision.goalId)
  }
}
assert.deepEqual(ledger.decisions.map((decision: Json) => decision.goalId), catalog.goals.map((goal: Json) => goal.id),
  'The ledger follows the catalog order')
assert.equal(ledger.counts.total, catalog.goals.length)

// 3. Arrow usage: every new goal and every goal whose teaching contract changed (the clusters that
// gained a child) gets a row in this integration's evidence; all other decisions keep theirs.
const openingIds = new Set(openings.map(([id]) => id))
const arrowRows: Json[] = []
for (const goal of catalog.goals as Json[]) {
  const decision = decisionById.get(goal.id)!
  const fingerprint = fingerprintDirectedQuantityArrowContract(goal)
  const own = decision.directedQuantityArrows?.evidence?.path === arrowEvidencePath
  if (decision.directedQuantityArrows && !own) {
    const evidence = decision.directedQuantityArrows.evidence
    const row = evidenceRow(evidence.path, evidence.entryId)
    if (row?.contractFingerprint === fingerprint) continue
  }
  let usage: string, kinds: string[], basis: string, rationale: string
  if (openingIds.has(goal.id)) {
    [usage, kinds, basis] = ['notRequired', ['none'], 'A5-integration-opening']
    rationale = 'Unit opening without a subject performance; its image is a scene without arrows (image review row with noArrowOrSolution).'
  } else if (tasks[goal.id]) {
    const [slot, taskUsage, kind, reason] = tasks[goal.id]
    ;[usage, kinds, basis, rationale] = [taskUsage, [kind], 'A5-integration-closing-task', `${slot}: ${reason}`]
  } else {
    assert(goal.type === 'cluster' && (goal.contains?.length ?? 0) > 0, `${goal.id}: unexpected changed arrow contract`)
    ;[usage, kinds, basis] = ['children', ['containedGoals'], 'A5-integration-cluster']
    rationale = 'The cluster gained unit openings or closing tasks of the Hessian pilot; its arrow use is judged at its children.'
  }
  arrowRows.push({ goalId: goal.id, contractFingerprint: fingerprint, usage, representationKinds: kinds, basis, rationale })
}
// A closing task enters the catalog with its release (applyLearningUnitAssessments.mjs); only those present get rows.
const presentTasks = Object.keys(tasks).filter((id) => byId.has(id))
assert.deepEqual(arrowRows.filter((row) => tasks[row.goalId]).length, presentTasks.length, 'every closing task has an arrow decision')
const arrowSources = [`${record}/coverage/a2-n6.md`, `${record}/coverage/a2-n7.md`, `${record}/coverage/a4-n16.md`, imageReviewPath]
const arrowEvidence = {
  schemaVersion: 1,
  documentType: 'directed-quantity-arrow-decisions',
  method: 'Integration of the Hessian pilot E.1 to E.3 (slice A5, 1 December 2026): one usage decision for each new opening and closing task, read from its task, solution and rubric, and one for each cluster that gained a child. Written by app/scripts/applyHessePhysicsUnitIntegration.ts.',
  sourceBindings: arrowSources.map((path) => ({ path, sha256: `sha256:${sha256(readText(path))}` })),
  rows: arrowRows,
}
const arrowText = serialize(arrowEvidence)
for (const row of arrowRows) {
  decisionById.get(row.goalId)!.directedQuantityArrows = { usage: row.usage, representationKinds: row.representationKinds,
    evidence: { path: arrowEvidencePath, sha256: `sha256:${sha256(arrowText)}`, entryId: row.goalId } }
}

// 4. Applicability: one reviewed APV-201 row per new goal with the Hesse-only override.
const newGoals = [...openingIds, ...presentTasks]
const decisions = newGoals.map((id) => {
  const goal = byId.get(id)!
  assert.deepEqual(goal.extendedData?.applicabilityOverrides, { jurisdiction: ['DE-HE'] }, `${id}: Hesse-only override`)
  return {
    goalId: id,
    kind: openingIds.has(id) ? 'opening' : 'closingTask',
    exactWarningKey: `APV-201|${landscapeId}|${id}|jurisdiction|`,
    authoredJurisdictions: ['DE-HE'],
    currentGoalJsonStringifySha256: sha256(JSON.stringify(goal)),
    rationale: openingIds.has(id)
      ? 'Eigener didaktischer Einstieg einer in den acht hessischen Physik-Ansichten deklarierten Lerneinheit (E.1 bis E.3). Die explizite Zuordnung zu DE-HE hält den Umfang der Einheit ein; die bundesweiten Quellenzuordnungen des fachlichen Elternclusters gelten für diesen Einstieg nicht.'
      : 'Eigene SkillPilot-Abschlussaufgabe einer in den acht hessischen Physik-Ansichten deklarierten Lerneinheit (E.1 bis E.3), dort und nur dort platziert. Die explizite Zuordnung zu DE-HE ersetzt die Vereinigung der Länder ihrer Voraussetzungen; sie ist kein amtlicher Prüfungstext.',
  }
})
const reviewText = serialize({
  schemaVersion: 1,
  documentType: 'applicability-warning-review',
  scope: 'APV-201 for the eleven openings and the thirteen closing tasks of the Hessian pilot E.1 to E.3, integrated on 1 December 2026 (slice A5). Each goal is placed only in the eight Hessian Physics views (scripts/generate_hessen_physics_stage_views.py).',
  reviewAuthority: 'ai_review',
  humanApproval: false,
  decisions,
})
const kept = (warnings.acceptedWarnings as Json[]).filter((row) => !(row.code === 'APV-201' && newGoals.includes(row.goalId)
  && row.evidence?.reviewPath === applicabilityReviewPath))
warnings.acceptedWarnings = [...kept, ...decisions.map((decision, index) => ({
  code: 'APV-201', landscapeId, goalId: decision.goalId, dimension: 'jurisdiction', rationale: decision.rationale,
  evidence: { reviewPath: applicabilityReviewPath, reviewFileSha256: sha256(reviewText), rowPointer: `/decisions/${index}`,
    reviewAuthority: 'ai_review', humanApproval: false, reviewedAt: '2026-12-01', exactWarningKey: decision.exactWarningKey,
    authoredJurisdictions: ['DE-HE'], compiledJurisdictions: ['DE-HE'],
    currentGoalJsonStringifySha256: decision.currentGoalJsonStringifySha256 },
}))]

const after = [serialize(catalog), serialize(ledger), serialize(warnings)]
const outputs: Array<[string, string]> = [[catalogPath, after[0]], [ledgerPath, after[1]], [warningsPath, after[2]],
  [arrowEvidencePath, arrowText], [applicabilityReviewPath, reviewText]]
const stale = outputs.filter(([path, text]) => { try { return readText(path) !== text } catch { return true } }).map(([path]) => path)
if (write) for (const [path, text] of outputs) writeFileSync(resolve(root, path), text)
else assert.deepEqual(stale, [], `Stale Hessian unit integration; run with --write: ${stale.join(', ')}`)
console.log(JSON.stringify({ openings: openings.length, tasks: presentTasks.length, arrowRows: arrowRows.length,
  changedFingerprints: changedFingerprints.length, acceptedRows: decisions.length, written: write ? stale : [] }, null, 2))
void before
