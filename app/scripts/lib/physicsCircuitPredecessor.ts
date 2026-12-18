// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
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
// Only the first preparation marker for each obsolete maths prerequisite left.
// Every section, role, reference, sibling order and other flag remains byte-bound.
function restoreMathPreparations(view: CompositionView): string {
  const missing = new Set([
    '26f668a0-6425-5466-9cf7-6295dd189005',
    'e331a425-e9c6-46eb-89cb-dedf72857974',
  ])
  // In lower secondary school, centripetal force still needs natural powers.
  const usesCentripetalForce = (nodes: CompositionViewNode[]): boolean => nodes.some(node =>
    node.kind === 'structure' ? usesCentripetalForce(node.children)
      : node.kind !== 'landscapeEntry' && node.goalId === 'e918b31f-6f39-5dee-ade6-3617080fb24f')
  if (view.scope.stage === 'SekI' && !usesCentripetalForce(view.rootNodes)) {
    missing.add('d658e26a-e351-4bca-824e-f346deaa87c5')
  }
  // The new direct prerequisite for powers changes the transitive
  // reduction of one board in each national course. Undo exactly one pair.
  const board = 'physics-required-preparation-physics-' + (view.scope.stage === 'SekII' ? 'e-phase' : 'seki')
  let restored = 0
  function visit(nodes: CompositionViewNode[]) {
    for (const node of nodes) {
      if (view.viewId.startsWith('de-de-gym-') && node.kind === 'structure' && node.id === board) {
        const prefix = 'physics-canonical-board-topic-' + board + '-'
        const pairs = node.childOrder?.after.filter(row =>
          row.unit === prefix + '8dd5199b-f614-4ebd-8819-b5ff37326524-4bc7e415bf'
          && row.after === prefix + '8dd5199b-f614-4ebd-8819-b5ff37326524-d014778ab1')
        assert(pairs && pairs.length === 1, view.viewId)
        pairs[0].unit = prefix + 'de39c9fe-5940-4320-aca8-2be85d6ada8f'
        pairs[0].after = prefix + '86862fe1-d1cc-40b6-b250-0858df508abc-262ab3b436'
        restored++
      }
      if (node.kind === 'structure') visit(node.children)
      if (node.kind !== 'goalEntry' || !missing.delete(node.goalId)) continue
      assert.equal(node.projectionRole, 'prerequisiteOnly', node.goalId)
      assert(!Object.hasOwn(node, 'acquisitionPlacement'), node.goalId)
      node.acquisitionPlacement = true
    }
  }
  visit(view.rootNodes)
  assert.equal(restored, view.viewId.startsWith('de-de-gym-') ? 1 : 0, view.viewId)
  assert.equal(missing.size, 0, view.viewId)
  return JSON.stringify(view, null, 2) + '\n'
}

/** Invert the preorder changes of CircuitProjection.source for an exact Path A view.
 * The two offer receipts bind the input and output separately, including sibling order. */
export function physicsViewBeforeCircuits(repoRoot: string, raw: string): string {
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
  assert.equal(sha256(restoreMathPreparations(view)), binding.sha256, binding.path)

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
