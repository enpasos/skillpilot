// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { LearningGoal } from '../../src/landscapeTypes'
import { fingerprintCurrentCurriculumDocument } from '../currentCurriculumCatalog'

const sha = (data: string | Buffer) => 'sha256:' + createHash('sha256').update(data).digest('hex')

/** What the readers of some learning goals saw: the goals, the tasks that examine them, everything these need and
 * all their figures. Where the goals lie in the course belongs to the map (M8), and a later lesson elsewhere changes nothing. */
export function understandingReviewContext(goals: Map<string, LearningGoal>, goalIds: readonly string[], courseDir: string) {
  const members = new Set<string>()
  function include(id: string) {
    if (members.has(id)) return
    const goal = goals.get(id)
    assert.ok(goal, 'unresolved prerequisite ' + id)
    members.add(id)
    for (const required of goal.requires ?? []) include(required)
  }
  goalIds.forEach(include)
  for (const goal of goals.values()) if (goal.examData?.coveredGoalIds?.some(id => goalIds.includes(id))) include(goal.id)
  const context = [...members].sort().map(id => goals.get(id)!)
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
