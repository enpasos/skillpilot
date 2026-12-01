// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// The four W1 receipts of the planar vector ladder and their technical
// successor bind whole files and one hash over many rows. The frozen index
// holds one digest per row, derived once at the freeze commit and checked
// there against the receipts (app/scripts/deriveW1GoalIndex.ts). A row that
// still has its digest keeps the receipt statements; a changed row has left
// the proof; a row absent from the index is unbound (decision of 30 November
// 2026, registry V9 model, AGENTS.md §2.2).
export const W1_GOAL_INDEX_PATH =
  'curricula/DE/Gymnasium/quality/learning-units/w1-goal-scoped-reading-20261130-v1/frozen-goal-index.actual.json'
export const W1_GOAL_INDEX_SHA256 = '36c63471094a60d55190acd0eabbbc8826aa95ee2f03a7ab393ec67aa32868a6'
export const W1_SCORED_SUCCESSORS_PATH = 'scripts/config/w1-scored-payload-successors.json'

export const w1Digest = (value: string | Buffer): string => createHash('sha256').update(value).digest('hex')
export const w1RowDigest = (row: unknown): string | null => (row === undefined ? null : w1Digest(JSON.stringify(row)))

export type W1RowSection = { path: string; sha256: string; idKey: string; rows: Array<[string, string]> }
export interface W1GoalIndex {
  schemaVersion: 1
  kind: 'frozenGoalScopedW1Index'
  freezeCommit: string
  receipts: Array<{ path: string; sha256: string }>
  physics: W1RowSection
  mathematics: W1RowSection
  semanticLedger: W1RowSection
  scoredPhysicsPayloads: Array<[string, string]>
  preparationPins: Array<[string, string, string]>
  viewGoalsOfOtherSubjects: string[]
}

export function parseW1GoalIndex(bytes: Buffer, expectedSha256 = W1_GOAL_INDEX_SHA256): W1GoalIndex {
  assert.equal(w1Digest(bytes), expectedSha256, 'the frozen W1 goal index is immutable evidence')
  const index = JSON.parse(bytes.toString('utf8')) as W1GoalIndex
  assert.equal(index.schemaVersion, 1)
  assert.equal(index.kind, 'frozenGoalScopedW1Index')
  return index
}

export const loadW1GoalIndex = (repoRoot: string): W1GoalIndex =>
  parseW1GoalIndex(readFileSync(resolve(repoRoot, W1_GOAL_INDEX_PATH)))

type ReceiptPayloadPin = {
  current: { path: string }; currentCount: number; unchangedCount: number
  changed: Array<{ id: string; currentRowSha256: string }>
}

/** The index section against its receipt pin and the successor's row corrections; reads no live file. */
export function assertW1SectionMatchesReceipt(
  section: W1RowSection, pin: ReceiptPayloadPin, fileSha256: string,
  corrections: ReadonlyArray<{ id: string; previousRowSha256: string; currentRowSha256: string }>,
): void {
  assert.equal(section.path, pin.current.path)
  assert.equal(section.sha256, fileSha256, `${section.path}: index and receipt name different frozen bytes`)
  assert.equal(section.rows.length, pin.currentCount, section.path)
  const digests = new Map(section.rows)
  assert.equal(digests.size, pin.currentCount, `${section.path}: duplicate index row`)
  for (const { id, currentRowSha256 } of pin.changed) {
    const correction = corrections.find(row => row.id === id)
    if (correction) assert.equal(correction.previousRowSha256, currentRowSha256, id)
    assert.equal(digests.get(id), correction?.currentRowSha256 ?? currentRowSha256, `${id}: index digest differs from the receipt`)
  }
  const changedIds = new Set(pin.changed.map(({ id }) => id))
  assert.equal(section.rows.filter(([id]) => !changedIds.has(id)).length, pin.unchangedCount, section.path)
}

/** Per row of the index: equal digest keeps the statements, any other state leaves the proof. */
export function readW1Rows(section: W1RowSection, rows: ReadonlyArray<Record<string, unknown>>) {
  const live = new Map(rows.map(row => [String(row[section.idKey]), row]))
  const kept = new Map<string, Record<string, unknown>>()
  const left: string[] = []
  for (const [id, digest] of section.rows) {
    const row = live.get(id)
    if (row !== undefined && w1RowDigest(row) === digest) kept.set(id, row)
    else left.push(id)
  }
  const frozen = new Set(section.rows.map(([id]) => id))
  return { kept, left, unbound: [...live.keys()].filter(id => !frozen.has(id)) }
}

/** A successor record is a JSON record that names the reviewed transition of
 * one task: an object with its `goalId`, `previousExamDataSha256` (the frozen
 * payload) and `currentExamDataSha256` (the reviewed payload), each the
 * SHA-256 of JSON.stringify(examData), with or without a `sha256:` prefix. */
export function recordsW1Transition(record: unknown, goalId: string, previous: string, current: string | null): boolean {
  const bare = (value: unknown) => (typeof value === 'string' ? value.replace(/^sha256:/u, '') : value)
  const stack = [record]
  while (stack.length > 0) {
    const node = stack.pop()
    if (Array.isArray(node)) stack.push(...node)
    else if (node !== null && typeof node === 'object') {
      const row = node as Record<string, unknown>
      if (row.goalId === goalId && bare(row.previousExamDataSha256) === previous
        && (row.currentExamDataSha256 === null ? current === null : bare(row.currentExamDataSha256) === current)) return true
      stack.push(...Object.values(row))
    }
  }
  return false
}

export interface W1ScoredSuccessor {
  goalId: string
  frozenExamDataSha256: string
  currentExamDataSha256: string | null
  successorRecord: { path: string; sha256: string }
}

/** Every frozen scored Physics payload keeps its digest or names its successor record; new tasks are unbound. */
export function assertW1ScoredPayloads(
  repoRoot: string, frozen: ReadonlyArray<[string, string]>,
  goals: ReadonlyArray<Record<string, unknown>>, successors: ReadonlyArray<W1ScoredSuccessor>,
): { unchanged: number; successors: number; unbound: number } {
  const live = new Map(goals.filter(goal => goal.examData).map(goal => [String(goal.id), w1RowDigest(goal.examData)]))
  const frozenById = new Map(frozen)
  const named = new Map(successors.map(entry => [entry.goalId, entry]))
  assert.equal(named.size, successors.length, 'duplicate W1 scored-payload successor entry')
  for (const { goalId } of successors) assert(frozenById.has(goalId), `${goalId}: successor entry names no frozen scored payload`)
  let changed = 0
  for (const [goalId, digest] of frozen) {
    const current = live.get(goalId) ?? null
    const entry = named.get(goalId)
    if (current === digest) {
      assert(!entry, `${goalId}: stale successor entry for an unchanged scored payload`)
      continue
    }
    assert(entry, `${goalId}: scored Physics payload changed without a successor record in ${W1_SCORED_SUCCESSORS_PATH}`)
    assert.equal(entry.frozenExamDataSha256, digest, `${goalId}: successor entry names another frozen payload`)
    assert.equal(entry.currentExamDataSha256, current, `${goalId}: successor entry names another current payload`)
    const record = readFileSync(resolve(repoRoot, entry.successorRecord.path))
    assert.equal(w1Digest(record), entry.successorRecord.sha256, `${goalId}: successor record bytes`)
    let parsed: unknown
    try { parsed = JSON.parse(record.toString('utf8')) } catch { parsed = undefined }
    assert(recordsW1Transition(parsed, goalId, digest, current),
      `${goalId}: successor record does not record the reviewed transition of this task`)
    changed += 1
  }
  return { unchanged: frozen.length - changed, successors: changed, unbound: [...live.keys()].filter(id => !frozenById.has(id)).length }
}

export interface W1RegistryRows {
  retainedPrefixBytes: number
  retainedPrefixSha256: string
  retainedRowCount: number
  retainedRowsSha256: string
  addedRowSha256s: string[]
}

/** The accepted-warnings registry keeps its prefix, its retained rows and the three W1 rows; later rows are unbound. */
export function assertW1RegistryRows(bytes: Buffer, expected: W1RegistryRows): void {
  assert.equal(w1Digest(bytes.subarray(0, expected.retainedPrefixBytes)), expected.retainedPrefixSha256,
    'the accepted-warnings registry keeps its retained prefix')
  const rows = (JSON.parse(bytes.toString('utf8')) as { acceptedWarnings: unknown[] }).acceptedWarnings
  assert.equal(w1Digest(JSON.stringify(rows.slice(0, expected.retainedRowCount))), expected.retainedRowsSha256,
    'the accepted-warnings registry keeps its retained rows')
  const added = rows.slice(expected.retainedRowCount, expected.retainedRowCount + expected.addedRowSha256s.length)
  assert.deepEqual(added.map(row => w1RowDigest(row)), expected.addedRowSha256s,
    'the accepted-warnings registry keeps the three W1 rows')
}
