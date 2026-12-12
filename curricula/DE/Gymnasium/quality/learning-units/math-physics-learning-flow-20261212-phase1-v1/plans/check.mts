// SPDX-License-Identifier: Apache-2.0
// A device with no draft sends the learner's stored blocks back unchanged.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseLearnerLearningPlanDetail } from '../../../../../../../app/src/utils/learnerLearningPlanApi.ts'
import {
  learnerPlanCopyMatchesServer, loadTeacherLearningPlanActivationSubject, teacherLearningPlanActivationRequest,
} from '../../../../../../../app/src/utils/teacherLearningPlanActivation.ts'

const inputs = [
  ['be-math', '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', ['SekI-J8', 'SekI-J10']],
  ['sn-physics', '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a',
    ['SekII', 'CrossStage'].flatMap(stage => ['GK', 'LK', 'GK+LK'].map(course => stage + '-' + course))],
] as const

for (const [family, landscapeId, cases] of inputs) {
  const path = 'backend/src/test/resources/fixtures/' + family + '-before-placement-20261212.json'
  const fixture = JSON.parse(readFileSync(path, 'utf8'))
  assert.deepEqual(Object.keys(fixture.cases).sort(), [...cases].sort())
  for (const key of cases) {
    // The block is the backend capture. The response envelope and device are test inputs.
    const { block } = fixture.cases[key]
    const { startDate, endDate } = block
    const serverPlan = parseLearnerLearningPlanDetail({
      planId: key, planLabel: 'Lernplan', revision: 1, landscapeId, stale: false, period: { startDate, endDate },
      buffer: { totalWorkdays: 0, remainingWorkdays: 0 }, canContinue: true, continueReason: null,
      currentBlock: null, nextMilestone: null, nextEligibleGoal: null, blocks: [block],
    })
    const subject = await loadTeacherLearningPlanActivationSubject({
      classSession: { id: key, name: family, landscapeId, activeFilter: 'all', students: [] },
      landscapeId, label: family, landscapeEntries: [], runtimeCatalogState: { mode: 'repository' },
      serverPlan, serverAvailable: true, storage: { getItem: () => null },
      fetchImpl: async () => assert.fail('A stored plan without a local draft needs no new view'),
    })
    assert.equal(subject.status, 'cockpit-only', key)
    assert.equal(subject.activationSource, 'server', key)
    assert(subject.copy && learnerPlanCopyMatchesServer(subject.copy, serverPlan), key)
    assert.equal(subject.copy.atomicGoalCount, block.atomicGoalIds.length, key)
    const request = teacherLearningPlanActivationRequest('2026-12-12', [subject])
    assert.deepEqual(request.plans, [{ landscapeId, expectedRevision: 1, planLabel: 'Lernplan', blocks: [block] }], key)
    console.log(family, key, subject.copy.atomicGoalCount)
  }
}
