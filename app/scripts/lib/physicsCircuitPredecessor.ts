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
  assert.equal(sha256(raw), binding.sha256, binding.path)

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
