// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'
import type { CompositionChildOrder, CompositionView, CompositionViewNode } from '../../src/utils/authoring/compositionViewAuthoring'

type CircuitDelta = {
  beforeSha256: string
  inserted: number[]
  earlierAcquisitions: number[]
  earlierOrders?: Record<string, CompositionChildOrder>
}
type OfferReceipt = {
  viewStates: Array<{ viewId: string }>
  viewBindings: Array<{ path: string; sha256: string }>
}

const sha256 = (text: string) => createHash('sha256').update(text).digest('hex')
const units = 'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261216-'

function circuitPredecessor(repoRoot: string) {
  const basis = readFileSync(resolve(repoRoot, 'scripts/config/physics-circuit-predecessor.json'), 'utf8')
  assert.equal(sha256(basis), 'f50bf9434fbf5b6d80fb78af13a226134c5d29710a96069601fd818f780fad0e')
  return JSON.parse(basis) as {
    earlierGraph: Record<string, { contains?: string[]; requires?: string[] }>
    views: Record<string, CircuitDelta>
  }
}

// A historical canonicalSubtree must expand to the children of that edition.
// Projection roles follow contains only. Keep the live graph intact for the atlas and its witnesses.
export function physicsContainmentBeforeCircuits(repoRoot: string, goals: ReadonlyMap<string, { contains?: readonly string[] }>) {
  const prior = new Map(goals)
  for (const [id, { contains }] of Object.entries(circuitPredecessor(repoRoot).earlierGraph)) {
    if (!contains) continue
    const children = goals.get(id)?.contains
    assert(children && contains.every(child => children.includes(child)), id)
    prior.set(id, { contains })
  }
  return prior
}

// Compare the previous edition independently of the Python authoring pass.
// Only the first preparation marker for each obsolete prerequisite left.
// Every section, role, reference, sibling order and other flag remains byte-bound.
function restoreCoursePreparations(view: CompositionView): string {
  const missing = new Set([
    '26f668a0-6425-5466-9cf7-6295dd189005',
    'e331a425-e9c6-46eb-89cb-dedf72857974',
  ])
  // The same old target may be a preparation elsewhere. Restore a
  // marker only where the consumer was actually taught and its former
  // requirement is in the support inventory of this course.
  const active = new Set<string>()
  const support = new Set<string>()
  function inspect(nodes: CompositionViewNode[]) {
    for (const node of nodes) {
      if (node.kind === 'structure') inspect(node.children)
      else if (node.kind !== 'landscapeEntry') {
        if (node.projectionRole === 'prerequisiteOnly') support.add(node.goalId)
        if (node.projectionRole !== 'prerequisiteOnly' || node.acquisitionPlacement) active.add(node.goalId)
      }
    }
  }
  inspect(view.rootNodes)
  const centripetal = 'e918b31f-6f39-5dee-ade6-3617080fb24f'
  if (view.scope.stage === 'SekI' && !active.has(centripetal) && !support.has(centripetal)) {
    missing.add('d658e26a-e351-4bca-824e-f346deaa87c5')
  }
  for (const [consumer, prior] of [
    ['727d0946-7019-50ed-8fc6-85db12508733', 'b05da028-65e4-5cd1-a13c-6c1a95b6dfdf'],
    ['d7244ce4-5409-58d1-a1b4-bfae35f391e1', 'ce89fa04-bbd8-53b2-be01-812e3b3044ed'],
    ['6d323d54-0aee-55d0-a9e1-ef2efdea0346', 'ad62f563-4fee-5399-8d9c-03a214658aa9'],
  ]) {
    if (active.has(consumer) && support.has(prior)) missing.add(prior)
  }
  function visit(nodes: CompositionViewNode[]) {
    for (const node of nodes) {
      if (node.kind === 'structure') visit(node.children)
      if (node.kind !== 'goalEntry' || !missing.delete(node.goalId)) continue
      assert.equal(node.projectionRole, 'prerequisiteOnly', node.goalId)
      assert(!Object.hasOwn(node, 'acquisitionPlacement'), node.goalId)
      node.acquisitionPlacement = true
    }
  }
  visit(view.rootNodes)
  assert.equal(missing.size, 0, view.viewId)
  return JSON.stringify(view, null, 2) + '\n'
}

// Sections before a goal repeat its title. The Path A edition holds the title before its correction.
function restoreFormerLabels(nodes: CompositionViewNode[], read: (path: string) => string) {
  const { previousTextByGoalId: texts } = JSON.parse(
    read('app/scripts/config/physics-course-prerequisite-replay-20261217.json')) as { previousTextByGoalId: Record<string, { title?: string }> }
  const visit = (rows: CompositionViewNode[]) => {
    for (const row of rows) {
      if (row.kind !== 'structure') continue
      const title = texts[row.id.slice(-36)]?.title
      if (title) row.label = row.label.slice(0, row.label.indexOf(': ') + 2) + title
      visit(row.children)
    }
  }
  visit(nodes)
}

// Bind all five national predecessors to the same edition as the Land
// projections. Both saved-plan lookup and these checks read the same bytes.
export function physicsViewAtPathA(repoRoot: string, raw: string): string {
  const view = JSON.parse(raw) as CompositionView
  const read = (path: string) => readFileSync(resolve(repoRoot, path), 'utf8')
  const receipt = (edition: string) => read(units + edition + '-v1/k4-current-offer.successor.actual.json')
  const current = JSON.parse(receipt('path-a')) as OfferReceipt
  // Only the ordered view hashes are relevant here. Changes to other subjects do not change this proof.
  assert.equal(sha256(JSON.stringify(current.viewBindings)),
    '79e511ec240ed0ba957c53d6ba1059b392d2a6e2f413158c63dbc859e0a2c956')
  const index = current.viewStates.findIndex(row => row.viewId === view.viewId)
  assert(index >= 0, view.viewId)
  const binding = current.viewBindings[index]
  assert.equal(JSON.stringify(view, null, 2) + '\n', raw, binding.path)
  if (binding.path.includes('/de-de-gym-')) {
    // The five national courses changed their section tree. Saved plans use
    // this same archive. The Path A receipt authenticates every original byte.
    const archive = readFileSync(resolve(repoRoot, 'backend/src/main/resources/curriculum-compatibility/physik-20261217.json.gz'))
    const saved = JSON.parse(gunzipSync(archive).toString('utf8')) as Record<string, string>
    assert.deepEqual(Object.keys(saved).sort(), current.viewBindings
      .filter(row => row.path.includes('/de-de-gym-')).map(row => basename(row.path)).sort())
    const original = saved[basename(binding.path)]
    assert.equal(sha256(original), binding.sha256, binding.path)
    const previous = JSON.parse(original) as CompositionView
    assert.deepEqual(view.scope, previous.scope, binding.path)
    assert.equal(view.landscapeId, previous.landscapeId, binding.path)
    assert.equal(view.viewId, previous.viewId, binding.path)
    return original
  }
  restoreFormerLabels(view.rootNodes, read)
  const original = restoreCoursePreparations(view)
  assert.equal(sha256(original), binding.sha256, binding.path)
  return original
}

/** Invert the preorder changes of CircuitProjection.source for an exact Path A view.
 * The two offer receipts bind the input and output separately, including sibling order. */
export function physicsViewBeforeCircuits(repoRoot: string, raw: string): string {
  const view = JSON.parse(physicsViewAtPathA(repoRoot, raw)) as CompositionView
  const read = (path: string) => readFileSync(resolve(repoRoot, path), 'utf8')
  const receipt = (edition: string) => read(units + edition + '-v1/k4-current-offer.successor.actual.json')
  const current = JSON.parse(receipt('path-a')) as OfferReceipt
  const index = current.viewStates.findIndex(row => row.viewId === view.viewId)
  const binding = current.viewBindings[index]
  const camera = receipt('camera')
  assert.equal(sha256(camera), '9006ce0fccffce1eb3b503a93689529841d1db1f99e5007d2493e11b9c46c8b5')
  const earlier = JSON.parse(camera) as OfferReceipt
  assert.equal(earlier.viewStates[index].viewId, view.viewId, binding.path)
  const delta = circuitPredecessor(repoRoot).views[view.viewId]
  assert(delta, view.viewId)
  assert.deepEqual(earlier.viewBindings[index], { path: binding.path, sha256: delta.beforeSha256 })

  const rows: CompositionViewNode[] = []
  function visit(nodes: CompositionViewNode[]) {
    for (const node of nodes) {
      rows.push(node)
      if (node.kind === 'structure') visit(node.children)
    }
  }
  visit(view.rootNodes)
  const inserted = new Set(delta.inserted.map(i => {
    assert(rows[i], view.viewId)
    return rows[i]
  }))
  assert.equal(inserted.size, delta.inserted.length)
  for (const i of delta.earlierAcquisitions) {
    const row = rows[i]
    assert(row?.kind === 'goalEntry' && !row.acquisitionPlacement && !inserted.has(row), view.viewId)
    row.acquisitionPlacement = true
  }
  for (const row of rows) {
    if (row.kind !== 'structure') continue
    row.children = row.children.filter(child => !inserted.has(child))
    const order = delta.earlierOrders?.[row.id]
    if (order) row.childOrder = order
  }
  const previous = JSON.stringify(view, null, 2) + '\n'
  assert.equal(sha256(previous), delta.beforeSha256, binding.path)
  return previous
}
