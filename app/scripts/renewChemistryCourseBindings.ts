// SPDX-License-Identifier: Apache-2.0
/**
 * Renews the digests that bind the catalog of Chemistry, Biology, Economics or Politics and Economics after reviewed
 * edits of goals and closing tasks: the semantic-kind ledger and the current offer receipt of the Physics arrow check,
 * which lists every catalog. It changes no decision and no text.
 *
 *   npx tsx scripts/renewChemistryCourseBindings.ts [--subject biologie|wirtschaft|politik-und-wirtschaft] [--goal <goalId> ...] [--write]
 *
 * Name every goal whose catalog entry changed. An entry that was not named stays as it is, and the graph check reports it.
 * Without a goal it renews the receipt only, which also names the bytes of the Physics catalog.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { SkillLandscape } from '../src/landscapeTypes'
import { buildCurrentArrowWarningSuccessor } from '../../scripts/physics_arrow_applicability_review'
import { fingerprintSemanticKindSourceGoal } from './goalBookModel'

const root = resolve(import.meta.dirname, '../..')
const subjects = ['chemie', 'biologie', 'wirtschaft', 'politik-und-wirtschaft']
const gymnasium = 'curricula/DE/Gymnasium/'
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
const args = process.argv.slice(2)
const named: string[] = []
let write = false
let subject = 'chemie'
while (args.length) {
  const arg = args.shift()
  if (arg === '--write') write = true
  else if (arg === '--goal' && args[0]) named.push(args.shift()!)
  else if (arg === '--subject' && subjects.includes(args[0])) subject = args.shift()!
  else throw new Error('Usage: renewChemistryCourseBindings.ts [--subject biologie|wirtschaft|politik-und-wirtschaft] [--goal <goalId> ...] [--write]')
}

const catalogName = subject.replace('-und-', '').toUpperCase()
const catalog: SkillLandscape = read(gymnasium + `canonical/DE_DEU_S_GYM_CANONICAL_${catalogName}.de.json`)
const goals = new Map(catalog.goals.map(goal => [goal.id, goal]))
const ledgerPath = gymnasium + `quality/goal-book-publication/${subject}.semantic-kinds.json`
const ledger = read(ledgerPath) as {
  counts: Record<string, number>; decisions: ({ goalId: string; sourceFingerprint: string } & Record<string, string>)[]
}
for (const goalId of named) {
  const goal = goals.get(goalId)
  if (!goal) throw new Error(`Not in the catalog: ${goalId}`)
  const sourceFingerprint = fingerprintSemanticKindSourceGoal(goal as unknown as Record<string, unknown>)
  const row = ledger.decisions.find(entry => entry.goalId === goalId)
  if (row) row.sourceFingerprint = sourceFingerprint
  // A new closing task joins the ledger as what it is. Any other new goal needs a decision of its own.
  else if (goal.nodeKind === 'exam') {
    ledger.decisions.push({
      goalId, sourceFingerprint, semanticKind: 'practiceAssessment',
      decisionStatus: 'authoritative', decisionBasis: 'reviewed-current-pilot-practice-assessment',
    })
    ledger.counts.practiceAssessment++
    ledger.counts.total++
  } else throw new Error(`Not in the ledger and no closing task: ${goalId}`)
}
const receiptPath = read('scripts/config/physics-arrow-current-receipts.json').k4CurrentOffer as string

let stale = 0
for (const [path, value] of [[ledgerPath, ledger], [receiptPath, buildCurrentArrowWarningSuccessor(root)]] as [string, unknown][]) {
  const body = JSON.stringify(value, null, 2) + '\n'
  const same = body === readFileSync(resolve(root, path), 'utf8')
  if (!same) stale++
  if (!same && write) writeFileSync(resolve(root, path), body)
  console.log(`${same ? 'current' : write ? 'renewed' : 'stale  '} ${path}`)
}
if (stale && !write) process.exitCode = 1
