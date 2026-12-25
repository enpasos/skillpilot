// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { brotliDecompressSync, gunzipSync } from 'node:zlib'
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

const archives = new Map<string, Record<string, string>>()

/** The Path A editions of all Physics views. The five national courses changed their section
 * tree and saved plans read the first archive. The course of grades 5 to 10 changed the
 * preparations of every Land, so their former editions are archived as well. */
function physicsViewsOfPathA(repoRoot: string): Record<string, string> {
  let views = archives.get(repoRoot)
  if (!views) {
    const national = readFileSync(resolve(repoRoot, 'backend/src/main/resources/curriculum-compatibility/physik-20261217.json.gz'))
    const lands = readFileSync(resolve(repoRoot, 'app/scripts/config/physics-land-views-20261216.json.br'))
    views = {
      ...JSON.parse(gunzipSync(national).toString('utf8')),
      ...JSON.parse(brotliDecompressSync(lands).toString('utf8')),
    } as Record<string, string>
    archives.set(repoRoot, views)
  }
  return views
}

/** The former edition of a current view. The Path A receipt authenticates every original byte. */
export function physicsViewAtPathA(repoRoot: string, raw: string): string {
  const view = JSON.parse(raw) as CompositionView
  const current = JSON.parse(readFileSync(resolve(repoRoot,
    units + 'path-a-v1/k4-current-offer.successor.actual.json'), 'utf8')) as OfferReceipt
  // Only the ordered view hashes are relevant here. Changes to other subjects do not change this proof.
  assert.equal(sha256(JSON.stringify(current.viewBindings)),
    '79e511ec240ed0ba957c53d6ba1059b392d2a6e2f413158c63dbc859e0a2c956')
  const index = current.viewStates.findIndex(row => row.viewId === view.viewId)
  assert(index >= 0, view.viewId)
  const binding = current.viewBindings[index]
  assert.equal(JSON.stringify(view, null, 2) + '\n', raw, binding.path)
  const saved = physicsViewsOfPathA(repoRoot)
  assert.deepEqual(Object.keys(saved).sort(), current.viewBindings.map(row => basename(row.path)).sort())
  const original = saved[basename(binding.path)]
  assert.equal(sha256(original), binding.sha256, binding.path)
  const previous = JSON.parse(original) as CompositionView
  assert.deepEqual(view.scope, previous.scope, binding.path)
  assert.equal(view.landscapeId, previous.landscapeId, binding.path)
  assert.equal(view.viewId, previous.viewId, binding.path)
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
