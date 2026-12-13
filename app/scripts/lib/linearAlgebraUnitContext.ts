// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { LearningGoal } from '../../src/landscapeTypes'
import { fingerprintCurrentCurriculumDocument } from '../currentCurriculumCatalog'

const sha = (data: string | Buffer) => 'sha256:' + createHash('sha256').update(data).digest('hex')

/** Include the own opening, assessments and prerequisite lessons as read at the time of review.
 * Child units have their own reviews. A later lesson elsewhere cannot stale an earlier unit by itself. */
export function unitReviewGoals(goals: Map<string, LearningGoal>, unit: LearningGoal) {
  const members = new Set([unit.id])
  function include(id: string) {
    if (members.has(id)) return
    const goal = goals.get(id)
    assert.ok(goal, 'unresolved prerequisite ' + id)
    members.add(id)
    for (const required of goal.requires ?? []) include(required)
  }
  for (const child of unit.contains ?? []) {
    const goal = goals.get(child)
    assert.ok(goal, 'unresolved child ' + child)
    if (!goal.learningUnit) include(child)
  }
  // The actual course and part openings and their placement govern how a learner reaches this unit.
  const visited = new Set([unit.id])
  let child = unit
  for (;;) {
    const parents = [...goals.values()].filter(g => g.contains?.includes(child.id))
    if (!parents.length) break
    assert.equal(parents.length, 1, 'ambiguous catalog placement: ' + child.id)
    const [parent] = parents
    assert.ok(parent.learningUnit && !visited.has(parent.id), 'cyclic or non-unit ancestor')
    visited.add(parent.id)
    include(parent.id)
    for (const id of parent.contains) if (goals.get(id)?.semanticKind === 'orientation') include(id)
    child = parent
  }
  return [...members].sort().map(id => goals.get(id)!)
}

export function linearAlgebraUnitContext(goals: Map<string, LearningGoal>, unit: LearningGoal, courseDir: string) {
  const context = unitReviewGoals(goals, unit)
  const assets = new Map<string, string>()
  for (const goal of context) {
    for (const link of goal.resourceLinks ?? []) {
      if (link.type !== 'goal-visualization') continue
      for (const url of new Set([link.url, link.urlEn ?? link.url])) {
        assert.ok(url.startsWith('/assets/') && !url.includes('..'))
        if (!assets.has(url)) assets.set(url, sha(readFileSync(resolve(courseDir, 'static' + url))))
      }
    }
  }
  return fingerprintCurrentCurriculumDocument({ goals: context, images: Object.fromEntries(assets) })
}
