// SPDX-License-Identifier: Apache-2.0
// From the repository root with tsx. An optional file supplies the same pinned predecessor.
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { projectOutLearningUnits, sha256WithoutLearningUnitLayer } from '../../../../../../app/scripts/learningUnitLayerProjection.ts'

const path = 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'
const baseline = 'bf4fad07bcd503536f82f819eb32a5538c97015a'
const prior = process.argv[2] ? readFileSync(process.argv[2]) :
  execFileSync('git', ['show', baseline + ':' + path], { maxBuffer: 32 * 1024 * 1024 })
const previousCatalogSha256WithoutLearningUnits = sha256WithoutLearningUnitLayer(prior)
assert.equal(previousCatalogSha256WithoutLearningUnits, '70ea70eb9d52abac7ebc704a2d8e508a037f15228c51385b515c9a4a4eb7d964')
const parent = '248d7dc3-6d85-55b3-8859-584c79869d75'
const opening = 'd21d3651-bec2-5511-a63b-379438f8d648'
const live = readFileSync(path)
type Goal = { id: string; contains: string[]; requires: string[]; semanticKind?: string }
const catalog = (data: Buffer) => projectOutLearningUnits(JSON.parse(data.toString())) as { goals: Goal[] }
const before = catalog(prior), current = catalog(live)
const added = current.goals.filter(g => g.id === opening)
assert.equal(added.length, 1)
assert.equal(added[0].semanticKind, 'orientation')
assert.deepEqual(added[0].requires, [])
assert(current.goals.every(g => !g.requires.includes(opening)))
const previous = { contains: before.goals.find(g => g.id === parent)!.contains }
const cluster = current.goals.find(g => g.id === parent)!
assert.deepEqual(cluster.contains, [opening, ...previous.contains])
current.goals = current.goals.filter(g => g.id !== opening)
cluster.contains = previous.contains
assert.equal(JSON.stringify(current), JSON.stringify(before), 'Only the opening and its parent may change')
const delta = { previousCatalogSha256WithoutLearningUnits,
  currentCatalogSha256WithoutLearningUnits: sha256WithoutLearningUnitLayer(live),
  addedGoalIds: [opening], changes: [{ goalId: parent, previous, addedFields: [] }] }
writeFileSync(resolve(import.meta.dirname, 'view-catalog-delta.actual.json'), JSON.stringify(delta, null, 2) + '\n')
