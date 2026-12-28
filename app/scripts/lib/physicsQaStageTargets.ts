// SPDX-License-Identifier: Apache-2.0
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import type { SkillLandscape } from '../../src/landscapeTypes'
import { COURSE_LEVELS, paperWithTask, type CoursePaper } from './courseBlockTasks'
import {
  collectCompositionProjectionRoleGoalIds,
  normalizeCompositionView,
} from '../../src/utils/authoring/compositionViewAuthoring'

export const PHYSICS_QA_LANDSCAPE_ID = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
export const PHYSICS_QA_CANONICAL_PATH = 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json'
export const PHYSICS_QA_KINDS_PATH = 'curricula/DE/Gymnasium/quality/release-model/physik.semantic-kinds.json'
const mathPath = 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'
const mathOwner = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
// The common course also uses Chemistry as preparation. A regular
// target must still have a Physics owner, before and after role expansion.
const chemistryPath = 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_CHEMIE.de.json'
const chemistryOwner = 'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0'
export const PHYSICS_QA_STAGE_VIEWS = [
  { path: 'curricula/DE/Gymnasium/composition-views/physik/de-de-gym-seki-physics.view.json', viewId: 'de-de-gym-seki-physics', stage: 'SekI' },
  { path: 'curricula/DE/Gymnasium/composition-views/physik/de-de-gym-sekii-physics-gk.view.json', viewId: 'de-de-gym-sekii-physics-gk', stage: 'SekII', courseProfile: 'GK' },
  { path: 'curricula/DE/Gymnasium/composition-views/physik/de-de-gym-sekii-physics-lk.view.json', viewId: 'de-de-gym-sekii-physics-lk', stage: 'SekII', courseProfile: 'LK' },
  // The Bavarian Ph9.2 assessment is a Sek-I endpoint, although the national
  // stage uses the underlying quantum physics only for preparation. The entire
  // course path must be present. No goal here expands the national selector.
  {
    path: 'curricula/DE/Gymnasium/composition-views/physik/de-by-seki.view.json',
    viewId: 'de-by-gym-seki-physics', stage: 'SekI', jurisdiction: 'DE-BY',
    terminalPath: [
      '93cdaa49-88e8-5e26-8506-656366d9ce3c', // assessment
      '904670af-8e4c-543e-bc9b-e6248d87a10d', // line spectra
      'd2860d7f-32ff-5d74-b2f8-b7bfc8d75aec', // photon energy and momentum
      '4a7cbe83-b694-57d3-85ce-1eeca418daaf', // electromagnetic spectrum
      '5c44b9ba-9b05-4774-95d5-073230d3fc4f', // subject opening
    ],
  },
] as const

export const PHYSICS_COURSE_PATH = 'scripts/config/canonical-course-physik.json'
export const PHYSICS_ASSESSMENT_REPLAY_PATH = 'scripts/config/physics-course-assessment-replay-20261217.json'

/** Every runtime source of this selector, including the role resolver's dependency. */
export const PHYSICS_QA_SELECTOR_INPUT_PATHS = [
  PHYSICS_COURSE_PATH, PHYSICS_ASSESSMENT_REPLAY_PATH,
  PHYSICS_QA_CANONICAL_PATH, PHYSICS_QA_KINDS_PATH, mathPath, chemistryPath, ...PHYSICS_QA_STAGE_VIEWS.map(view => view.path),
  'app/scripts/lib/physicsQaStageTargets.ts',
  'app/src/utils/authoring/compositionViewAuthoring.ts',
  'app/src/utils/authoring/canonicalAuthoring.ts',
] as const

export type PhysicsQaStage = 'SekI' | 'SekII'
const ensure: (condition: unknown, message: string) => asserts condition = (condition, message) => {
  if (!condition) throw new Error(`Physics QA stage targets: ${message}`)
}
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)

// The new learning places move seven earlier measurement goals into the
// introductory phase and ten upper goals into Sek I. Keep their previous QA
// obligations as well. This does not add targets to a learner's projection.
export const retainedPhysicsQaTargets = {
  SekI: new Set([
    '691c11d0-fa6a-5d2e-a19c-086e89c3c233', // Digitale Messdaten mit Sensoren erfassen
    '72effc66-87f4-5f5e-8d36-1547677365fb', // Digitale Messdaten auswerten und Unsicherheiten berücksichtigen
    '75b9ca4c-178e-5df2-adc4-f7f78e9d28e5', // Digitale und analoge Messverfahren vergleichen
    '8aff7aac-321b-5172-ac55-877876bfd2cd', // Messabweichungen und Fehlerarten unterscheiden
    'b615830a-e8b0-5754-81e0-99da98343a8d', // Signifikante Stellen korrekt verwenden
    'f23fdfa9-38b6-5157-8301-ed302476c456', // Mittelwert und Streuung aus Messreihen bestimmen
    'f6b1d812-ce8b-5852-b417-e6c29b533c7a', // Messunsicherheiten angeben
  ]),
  SekII: new Set([
    '2084b7d4-300d-5fa0-8b8d-c480c40f853e', // Sperrschicht und Polung am p-n-Übergang erklären
    '3857891b-d328-585b-9936-85c7aff122ee', // Die Strom-Spannungs-Kennlinie einer Diode experimentell bestimmen
    '3b586f2a-60e2-5019-aa08-6a47616a1f1f', // Die Gleichrichterfunktion einer Diodenschaltung erklären
    '3ed3279e-c524-5230-a277-dda89493df6d', // SI-Einheiten in physikalischen Beispielen nutzen
    '5355fee0-0477-5570-a234-561477bf77ba', // Beobachtung und Erklärung unterscheiden
    '68034218-8f3e-5f7f-ae4e-ed057dd4e44e', // Die Funktion eines thermischen Kernreaktors erklären
    '6a4c6042-052b-502b-a39a-0ed8941247ac', // Brechung und optische Hebung qualitativ beschreiben
    '7d4d6a39-0c78-5fb0-b7bf-182ed00972f7', // Einen bipolaren Transistor als Schalter funktional untersuchen
    'd2e6f87d-795b-5631-a7cc-0bfb5dc5142e', // Physikalische Informationen aus Quellen auswerten
    'e5bc2227-d900-585f-8ac0-9d3f1cb40e27', // Funktion physikalischer Modelle erläutern
  ]),
}

/** No import-time repository reads or cached target sets: the caller owns the input snapshot. */
export function loadPhysicsQaStageTargets(repositoryRoot: string, readText: (path: string) => string) {
  const goals = new Map<string, SkillLandscape['goals'][number]>()
  const ownerByGoalId = new Map<string, string>()
  let physics!: SkillLandscape
  for (const [path, owner] of [
    [PHYSICS_QA_CANONICAL_PATH, PHYSICS_QA_LANDSCAPE_ID], [mathPath, mathOwner], [chemistryPath, chemistryOwner],
  ]) {
    const landscape = JSON.parse(readText(resolve(repositoryRoot, path))) as SkillLandscape
    ensure(landscape.landscapeId === owner && Array.isArray(landscape.goals), `canonical owner/shape mismatch: ${path}`)
    if (owner === PHYSICS_QA_LANDSCAPE_ID) physics = landscape
    for (const goal of landscape.goals) {
      ensure(typeof goal.id === 'string' && goal.id.length > 0 && !goals.has(goal.id), `unknown or ambiguous canonical identity: ${goal.id}`)
      goals.set(goal.id, goal)
      ownerByGoalId.set(goal.id, owner)
    }
  }
  // Role expansion must not silently truncate a missing canonical descendant.
  for (const goal of goals.values()) for (const id of goal.contains ?? []) {
    ensure(goals.has(id), `unknown canonical child: ${goal.id}->${id}`)
  }
  // Some Abitur proposals have no Assessment tag. The authoritative ledger
  // distinguishes practice material from ordinary subject goals.
  const ledger = JSON.parse(readText(resolve(repositoryRoot, PHYSICS_QA_KINDS_PATH))) as unknown
  ensure(record(ledger) && ledger.sourceLandscapeId === PHYSICS_QA_LANDSCAPE_ID && Array.isArray(ledger.decisions),
    'invalid semantic kind ledger')
  const assessed = new Set<string>()
  const classified = new Set<string>()
  for (const row of ledger.decisions) {
    ensure(record(row) && typeof row.goalId === 'string' && !classified.has(row.goalId)
      && ownerByGoalId.get(row.goalId) === PHYSICS_QA_LANDSCAPE_ID && row.decisionStatus === 'authoritative'
      && typeof row.semanticKind === 'string', 'invalid or duplicate semantic kind decision')
    classified.add(row.goalId)
    if (row.semanticKind === 'practiceAssessment') assessed.add(row.goalId)
  }
  ensure(classified.size === physics.goals.length, 'incomplete semantic kind ledger')
  // Only the released additions in the course replay can supplement the reviewed
  // endpoints. Their block sets the stage independently of a view's current contents.
  const plan = JSON.parse(readText(resolve(repositoryRoot, PHYSICS_COURSE_PATH))) as unknown
  const replay = JSON.parse(readText(resolve(repositoryRoot, PHYSICS_ASSESSMENT_REPLAY_PATH))) as unknown
  ensure(record(plan) && plan.subject === 'physik' && Array.isArray(plan.blocks), 'invalid Physics course')
  ensure(record(replay) && Array.isArray(replay.assessments) && replay.assessments.length, 'missing course assessments')
  const courseEndpoints: Record<PhysicsQaStage, string[]> = { SekI: [], SekII: [] }
  const registered = new Set<string>()
  for (const row of replay.assessments) {
    ensure(record(row) && typeof row.goalId === 'string' && !registered.has(row.goalId), 'invalid or repeated course assessment')
    const id = row.goalId
    registered.add(id)
    const task = goals.get(id)
    ensure(task && assessed.has(id) && task.type === 'atomic' && task.nodeKind === 'exam'
      && Array.isArray(task.contains) && !task.contains.length
      && task.examData?.reviewStatus === 'released' && Array.isArray(task.examData.coveredGoalIds)
      && createHash('sha256').update(JSON.stringify(task, null, 2) + '\n').digest('hex') === row.releasedSha256,
    'unreleased or changed course assessment: ' + id)
    // A replaced task keeps the stage of its block, as practice or after it has left the course.
    const blocks = plan.blocks.filter(block => record(block) && (block.taskId === id
      || [block.practiceIds, block.withdrawnPracticeIds].some(ids => Array.isArray(ids) && ids.includes(id))))
    const block = blocks[0]
    const covered = new Set(task.examData.coveredGoalIds)
    const paper = paperWithTask(plan.papers as CoursePaper[] | undefined, id)
    if (paper) {
      const taught = new Set(plan.blocks.filter(row => COURSE_LEVELS[paper.course]?.includes(row.level)).flatMap(row => row.goalIds))
      ensure(!blocks.length && covered.size > 0 && covered.size === task.examData.coveredGoalIds.length
        && [...covered].every(goalId => taught.has(goalId) && classified.has(goalId) && !assessed.has(goalId)),
      'the task of a complete paper does not examine goals of its own course: ' + id)
      courseEndpoints[paper.course === 'seki' ? 'SekI' : 'SekII'].push(id)
      continue
    }
    // A block can grow after its task: a withdrawn edition examines goals the block still teaches, the valid one all of them.
    const complete = !(Array.isArray(block?.withdrawnPracticeIds) && block.withdrawnPracticeIds.includes(id))
    ensure(blocks.length === 1 && ['I', 'E', 'G', 'L', 'X'].includes(block.level)
      && covered.size === task.examData.coveredGoalIds.length
      && Array.isArray(block.goalIds) && covered.size > 0 && new Set(block.goalIds).size === block.goalIds.length
      && [...covered].every(goalId => block.goalIds.includes(goalId))
      && block.goalIds.every((goalId: string) => (covered.has(goalId) || !complete) && classified.has(goalId) && !assessed.has(goalId)),
    'course assessment does not match exactly one block: ' + id)
    // A withdrawn edition whose offer is closed ends no route. The valid task of a block always ends one.
    const closed = task.extendedData?.applicabilityProjection === 'excluded'
    ensure(!closed || !complete, 'the closing task of a block has no offer: ' + id)
    if (!closed) courseEndpoints[block.level === 'I' ? 'SekI' : 'SekII'].push(id)
  }
  const explicitTargetIdsByStage = new Map<PhysicsQaStage, Set<string>>([['SekI', new Set()], ['SekII', new Set()]])
  const allTargetIdsByStage = new Map<PhysicsQaStage, Set<string>>([['SekI', new Set()], ['SekII', new Set()]])
  const coursePathsByStage = new Map<PhysicsQaStage, Map<string, readonly string[]>>()
  for (const source of PHYSICS_QA_STAGE_VIEWS) {
    const raw = JSON.parse(readText(resolve(repositoryRoot, source.path))) as unknown
    ensure(record(raw) && raw.viewId === source.viewId && raw.landscapeId === PHYSICS_QA_LANDSCAPE_ID,
      `view identity/owner mismatch: ${source.path}`)
    const scope = raw.scope
    ensure(record(scope) && scope.schoolForm === 'Gymnasium' && scope.stage === source.stage
      && scope.courseProfile === ('courseProfile' in source ? source.courseProfile : undefined)
      && ('jurisdiction' in source ? scope.jurisdiction === source.jurisdiction
        : scope.jurisdiction === undefined || scope.jurisdiction === 'DE') && scope.durationModel === undefined,
    `view stage/scope mismatch: ${source.path}`)
    ensure(Array.isArray(raw.rootNodes) && raw.rootNodes.length > 0, `missing view roots: ${source.path}`)
    const explicitTargets = new Set<string>()
    const visit = (nodes: unknown[]) => {
      for (const node of nodes) {
        ensure(record(node), `invalid view node: ${source.path}`)
        ensure(node.projectionRole === undefined || node.projectionRole === 'target' || node.projectionRole === 'prerequisiteOnly',
          `invalid projection role: ${source.path}`)
        if (node.kind === 'structure') {
          ensure(Array.isArray(node.children) && node.projectionRole === undefined, `invalid structure: ${source.path}`)
          visit(node.children)
        } else {
          ensure(node.kind === 'goalEntry' || node.kind === 'canonicalSubtree', `unsupported view reference: ${source.path}`)
          ensure(typeof node.goalId === 'string' && goals.has(node.goalId), `unknown view goal: ${String(node.goalId)}`)
          ensure(node.projectionRole === 'prerequisiteOnly' || ownerByGoalId.get(node.goalId) === PHYSICS_QA_LANDSCAPE_ID,
            `foreign target owner: ${node.goalId}`)
          if (node.kind === 'goalEntry' && node.projectionRole !== 'prerequisiteOnly') explicitTargets.add(node.goalId)
        }
      }
    }
    visit(raw.rootNodes)
    const view = normalizeCompositionView(raw)
    const roles = collectCompositionProjectionRoleGoalIds(view.rootNodes, goals)
    if ('terminalPath' in source) {
      const path = source.terminalPath
      if (path.every(id => explicitTargets.has(id) && roles.targetGoalIds.has(id))) {
        const paths = coursePathsByStage.get(source.stage) ?? new Map<string, readonly string[]>()
        paths.set(path[0], path)
        coursePathsByStage.set(source.stage, paths)
      }
      continue
    }
    for (const id of roles.targetGoalIds) {
      ensure(ownerByGoalId.get(id) === PHYSICS_QA_LANDSCAPE_ID, `foreign resolved target owner: ${id}`)
      allTargetIdsByStage.get(source.stage)!.add(id)
      // An explicit goalEntry target overrides an inherited support role. A
      // prerequisiteOnly reference, including an opaque parent, grants no target.
      if (explicitTargets.has(id)) explicitTargetIdsByStage.get(source.stage)!.add(id)
    }
  }
  return { physics, assessed, courseEndpoints, explicitTargetIdsByStage, allTargetIdsByStage, coursePathsByStage }
}
