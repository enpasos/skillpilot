// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import type { LearningGoal } from '../src/landscapeTypes'
import { createRouteProfiles } from './generateCurriculumQualityStatus'
import { PHYSICS_ASSESSMENT_REPLAY_PATH, PHYSICS_COURSE_PATH, loadPhysicsQaStageTargets, PHYSICS_QA_KINDS_PATH, PHYSICS_QA_CANONICAL_PATH, PHYSICS_QA_LANDSCAPE_ID, PHYSICS_QA_STAGE_VIEWS } from './lib/physicsQaStageTargets'

function fixture(repositoryRoot: string, suffix = '') {
  const goal = (id: string, contains: string[] = []): LearningGoal => ({
    id: id + suffix, title: id, description: id, weight: 1, requires: [], contains: contains.map(id => id + suffix),
    dimensionTags: { phase: 'GLOBAL' }, tags: ['canonical'],
  })
  const target = goal('explicit-target'), support = goal('support'), inherited = goal('inherited-target')
  const task = { ...goal('course-task'), type: 'atomic', nodeKind: 'exam', requires: [target.id],
    examData: { reviewStatus: 'released', coveredGoalIds: [target.id] } }
  const releasedSha256 = createHash('sha256').update(JSON.stringify(task, null, 2) + '\n').digest('hex')
  const files = new Map<string, unknown>([
    [resolve(repositoryRoot, PHYSICS_ASSESSMENT_REPLAY_PATH), { assessments: [{ goalId: task.id, releasedSha256 }] }],
    [resolve(repositoryRoot, PHYSICS_COURSE_PATH), { subject: 'physik', blocks: [{ level: 'I', goalIds: [target.id], taskId: task.id }] }],
    [resolve(repositoryRoot, PHYSICS_QA_CANONICAL_PATH), {
      landscapeId: PHYSICS_QA_LANDSCAPE_ID,
      goals: [target, support, inherited, goal('support-parent', ['explicit-target', 'support']), goal('target-parent', ['inherited-target']), task],
    }],
    [resolve(repositoryRoot, 'scripts/config/canonical-course-mathematik.json'), { blocks: [] }],
    [resolve(repositoryRoot, 'scripts/config/canonical-course-biologie.json'), { blocks: [] }],
    [resolve(repositoryRoot, 'scripts/config/canonical-course-wirtschaft.json'), { blocks: [] }],
    [resolve(repositoryRoot, 'scripts/config/canonical-course-politik-und-wirtschaft.json'), { blocks: [] }],
    [resolve(repositoryRoot, 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'), {
      landscapeId: '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', goals: [goal('foreign-support')],
    }],
    [resolve(repositoryRoot, 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_CHEMIE.de.json'), {
      landscapeId: 'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0', goals: [goal('chemistry-support')],
    }],
  ])
  const raw = files.get(resolve(repositoryRoot, PHYSICS_QA_CANONICAL_PATH)) as { goals: LearningGoal[] }
  files.set(resolve(repositoryRoot, PHYSICS_QA_KINDS_PATH), {
    sourceLandscapeId: PHYSICS_QA_LANDSCAPE_ID,
    decisions: raw.goals.map(goal => ({ goalId: goal.id, semanticKind: goal.id === task.id ? 'practiceAssessment' : goal.contains.length ? 'curricularArea' : 'curricularAtomic',
      decisionStatus: 'authoritative' })),
  })
  for (const source of PHYSICS_QA_STAGE_VIEWS) files.set(resolve(repositoryRoot, source.path), {
    viewId: source.viewId, landscapeId: PHYSICS_QA_LANDSCAPE_ID,
    scope: { schoolForm: 'Gymnasium', stage: source.stage, ...('jurisdiction' in source ? { jurisdiction: source.jurisdiction } : {}),
      ...('courseProfile' in source ? { courseProfile: source.courseProfile } : {}) },
    rootNodes: [
      { kind: 'canonicalSubtree', goalId: 'support-parent' + suffix, projectionRole: 'prerequisiteOnly' },
      { kind: 'goalEntry', goalId: target.id },
      { kind: 'goalEntry', goalId: support.id, projectionRole: 'prerequisiteOnly' },
      { kind: 'canonicalSubtree', goalId: 'target-parent' + suffix },
      { kind: 'goalEntry', goalId: 'foreign-support' + suffix, projectionRole: 'prerequisiteOnly' },
      { kind: 'goalEntry', goalId: 'chemistry-support' + suffix, projectionRole: 'prerequisiteOnly' },
    ],
  })
  const readText = (path: string) => {
    assert.ok(files.has(path), `missing fixture input: ${path}`)
    return JSON.stringify(files.get(path))
  }
  return { files, readText, target, support, inherited, task }
}

test('reviewed explicit stage targets override inherited support without promoting support or inherited targets', () => {
  const root = '/fixture/physics-stage-role'
  const input = fixture(root)
  for (const profile of createRouteProfiles(root, input).filter(profile => profile.profileId.startsWith('canonical-physics-'))) {
    assert.equal(profile.goalSelector(input.target), true)
    assert.equal(profile.clusterSelector(input.target), true)
    assert.equal(profile.goalSelector(input.support), false)
    assert.equal(profile.clusterSelector(input.support), false)
    assert.equal(profile.goalSelector(input.inherited), false)
    assert.equal(profile.inheritedStageTargetSelector!(input.inherited), true)
    for (const excluded of [
      { ...input.target, tags: ['Assessment'] }, { ...input.target, tags: ['Practice'] },
      { ...input.target, nodeKind: 'memory' }, { ...input.target, tags: ['Orientation'] },
    ]) assert.equal(profile.goalSelector(excluded), false)
  }
})

test('each new endpoint needs a released edition in the replay and one matching course block', () => {
  const root = '/fixture/physics-course-assessments'
  const setup = () => {
    const input = fixture(root)
    const plan = input.files.get(resolve(root, PHYSICS_COURSE_PATH)) as { blocks: { level: string; goalIds: string[]; taskId?: string; withdrawnPracticeIds?: string[] }[] }
    const replay = input.files.get(resolve(root, PHYSICS_ASSESSMENT_REPLAY_PATH)) as { assessments: { goalId: string; releasedSha256: string }[] }
    const profiles = () => createRouteProfiles(root, input).filter(p => p.terminalAutonomyGoalIds?.includes(input.task.id))
      .map(p => p.profileId)
    return { ...input, plan, replay, profiles }
  }
  const control = setup()
  assert.deepEqual(control.profiles(), ['canonical-physics-sek1'])
  control.plan.blocks[0].level = 'X'
  assert.deepEqual(control.profiles(), ['canonical-physics-sek2'])
  // A block that grew keeps its withdrawn edition, which examines the goals the block had then. The valid task examines all of them.
  const grown = (block: { goalIds: string[]; taskId?: string; withdrawnPracticeIds?: string[] }, withdrawn: boolean, goalIds: string[]) => {
    block.goalIds = goalIds
    if (withdrawn) { block.withdrawnPracticeIds = [block.taskId!]; delete block.taskId }
  }
  const growing = setup()
  grown(growing.plan.blocks[0], true, [growing.target.id, growing.support.id])
  assert.deepEqual(growing.profiles(), ['canonical-physics-sek1'])
  // Once its offer is closed, a withdrawn edition ends no route. The valid task of a block needs an offer.
  const close = ({ task, replay }: ReturnType<typeof setup>) => {
    Object.assign(task, { extendedData: { applicabilityProjection: 'excluded' } })
    replay.assessments[0].releasedSha256 = createHash('sha256').update(JSON.stringify(task, null, 2) + '\n').digest('hex')
  }
  close(growing)
  assert.deepEqual(growing.profiles(), [])
  const mutations: ((input: ReturnType<typeof setup>) => void)[] = [
    input => { input.task.examData.reviewStatus = 'draft' },
    input => { input.task.title = 'Another edition' },
    input => { input.plan.blocks[0].goalIds = [input.support.id] },
    input => { grown(input.plan.blocks[0], false, [input.target.id, input.support.id]) },
    input => { grown(input.plan.blocks[0], true, [input.support.id]) },
    input => { grown(input.plan.blocks[0], true, [input.target.id, input.target.id]) },
    input => { input.plan.blocks[0].level = 'other' },
    input => { input.plan.blocks.push(input.plan.blocks[0]) },
    input => { input.replay.assessments.push(input.replay.assessments[0]) },
    input => { input.replay.assessments[0].goalId = input.support.id },
    close,
  ]
  for (const change of mutations) {
    const input = setup()
    change(input)
    assert.throws(input.profiles, /Physics QA stage targets:/)
  }
})

test('profile factories read their own repository and current reader on every invocation', () => {
  const a = fixture('/fixture/a', '-a'), b = fixture('/fixture/b', '-b')
  const profile = (root: string, input: ReturnType<typeof fixture>) => createRouteProfiles(root, input)
    .find(profile => profile.profileId === 'canonical-physics-sek2')!
  assert.equal(profile('/fixture/a', a).goalSelector(a.target), true)
  assert.equal(profile('/fixture/a', a).goalSelector(b.target), false)
  assert.equal(profile('/fixture/b', b).goalSelector(b.target), true)
  const view = b.files.get(resolve('/fixture/b', PHYSICS_QA_STAGE_VIEWS[1].path)) as { rootNodes: Array<{ goalId: string; projectionRole?: string }> }
  view.rootNodes.find(node => node.goalId === b.target.id)!.projectionRole = 'prerequisiteOnly'
  const lk = b.files.get(resolve('/fixture/b', PHYSICS_QA_STAGE_VIEWS[2].path)) as typeof view
  lk.rootNodes.find(node => node.goalId === b.target.id)!.projectionRole = 'prerequisiteOnly'
  assert.equal(profile('/fixture/b', b).goalSelector(b.target), false)
})

test('missing inputs, unknown identities, wrong owners, stages and roles fail closed before normalization', () => {
  const root = '/fixture/physics-stage-invalid'
  const viewPath = resolve(root, PHYSICS_QA_STAGE_VIEWS[0].path)
  type MutableView = {
    landscapeId: string; viewId: string; scope: Record<string, string>
    rootNodes: Array<{ kind: string; goalId: string; projectionRole?: string }>
  }
  type MutableLandscape = { landscapeId: string; goals: Array<{ contains: string[] }> }
  const view = (files: Map<string, unknown>) => files.get(viewPath) as MutableView
  const landscape = (files: Map<string, unknown>) => files.get(resolve(root, PHYSICS_QA_CANONICAL_PATH)) as MutableLandscape
  const mutations: Array<(files: Map<string, unknown>) => void> = [
    files => { files.delete(viewPath) },
    files => { files.delete(resolve(root, PHYSICS_QA_KINDS_PATH)) },
    files => { files.set(resolve(root, PHYSICS_QA_KINDS_PATH), { sourceLandscapeId: PHYSICS_QA_LANDSCAPE_ID, decisions: [] }) },
    files => { view(files).landscapeId = 'other-owner' },
    files => { view(files).viewId = 'other-view' },
    files => { view(files).scope.stage = 'SekII' },
    files => { view(files).scope.jurisdiction = 'DE-BY' },
    files => { view(files).scope.courseProfile = 'GK' },
    files => { view(files).rootNodes[1].goalId = 'unknown' },
    files => { view(files).rootNodes[1].projectionRole = 'unreviewed-role' },
    files => { view(files).rootNodes[1].kind = 'unknown' },
    files => { view(files).rootNodes[4].projectionRole = 'target' },
    files => { view(files).rootNodes[5].projectionRole = 'target' },
    files => {
      view(files).rootNodes.pop()
      landscape(files).goals[4].contains.push('chemistry-support')
    },
    files => {
      view(files).rootNodes.splice(4, 1)
      landscape(files).goals[4].contains.push('foreign-support')
    },
    files => { landscape(files).landscapeId = 'wrong-owner' },
    files => { landscape(files).goals[3].contains.push('missing-descendant') },
  ]
  for (const mutate of mutations) {
    const input = fixture(root)
    mutate(input.files)
    assert.throws(() => createRouteProfiles(root, input), /Physics QA stage targets:|missing fixture input/)
  }
})

test('both Physics profiles retain the reviewed positions and cover all subject targets across stages', () => {
  const root = resolve(import.meta.dirname, '../..')
  const { physics, assessed } = loadPhysicsQaStageTargets(root, path => readFileSync(path, 'utf8'))
  const ledger = JSON.parse(readFileSync(resolve(root, PHYSICS_QA_KINDS_PATH), 'utf8')) as {
    decisions: Array<{ goalId: string; semanticKind: string }>
  }
  const ordinary = ledger.decisions.filter(row => row.semanticKind === 'curricularAtomic').map(row => row.goalId).sort()
  const selected = new Set<string>()
  for (const [scope, count, digest] of [
    ['canonical-physics-sek1', 145, '54aab15c1235ec88cf21fbb40b2ca114294f45d72eb5bae970c81193950ca069'],
    ['canonical-physics-sek2', 412, 'c4ab115ac9c65df7647899d522691809baafba78e076d37fdb2928b6baee3fff'],
  ] as const) {
    const profile = createRouteProfiles(root).find(item => item.profileId === scope)!
    const ids = physics.goals.filter(profile.goalSelector).map(goal => goal.id).sort()
    assert.equal(ids.length, count)
    assert.equal(createHash('sha256').update(ids.join('\n')).digest('hex'), digest)
    for (const id of ids) {
      assert(!assessed.has(id))
      selected.add(id)
    }
  }
  assert.equal(ordinary.length, 526)
  assert.deepEqual([...selected].sort(), ordinary)
})
