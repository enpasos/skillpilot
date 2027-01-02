import type { TeacherCoursePlan } from '../coursePlanTypes'
import { FORMER_SECTION, sourceTitle, type UiGoal } from '../goalTypes'
import type { SaveLearnerLearningPlanBlock } from '../learnerLearningPlanTypes'
import {
  assignAtomicGoalsToLearningBlocks,
  getLearningCoursePlanBlockGoalIds,
  isCoursePlanBlockActive,
  resolveAtomicGoalDescendants,
  resolveLearningCoursePlanBlockAtomicGoals,
} from './localTeacherCoursePlan'

export interface LearnerLearningPlanCopy {
  planLabel: string
  blocks: SaveLearnerLearningPlanBlock[]
  atomicGoalCount: number
}

export type LearnerLearningPlanCopyResult =
  | { ok: true; copy: LearnerLearningPlanCopy }
  | { ok: false; blockId: string; goalId: string }

/** Selected deadline scope remains usable even without a dated learning section. */
export const hasActiveCoursePlanMilestoneScope = (blocks: readonly {
  kind: string
  active?: boolean
  goalId?: string
  goalIds?: readonly string[]
}[]) => blocks.some((block) => block.kind === 'milestone'
  && block.active !== false
  && (block.goalIds ?? (block.goalId ? [block.goalId] : [])).length > 0)

interface NamedBlock {
  kind: string
  goalId?: string
  goalIds?: readonly string[]
  title?: string
}

/**
 * The sections of a plan as the server can read them: instead of a section that no tree shows, its tasks by themselves.
 * `scope` leaves out tasks that the learner's course does not offer.
 */
export function nameTasksOfFormerSections<Block extends NamedBlock>(
  blocks: readonly Block[],
  goals: ReadonlyMap<string, UiGoal>,
  visibleChildren?: ReadonlyMap<string, readonly string[]>,
  scope?: readonly string[],
): Block[] {
  const offered = scope && new Set(scope)
  return blocks.map((block) => {
    const goalIds = block.goalIds ?? (block.goalId ? [block.goalId] : []), former = goalIds.find((id) => goals.get(id)?.[FORMER_SECTION])
    if (!former) return block
    const named = [...new Set(goalIds.flatMap((id) => goals.get(id)?.[FORMER_SECTION]
      ? resolveAtomicGoalDescendants(id, goals, visibleChildren).atomicGoalIds.filter((task) => !offered || offered.has(task)) : [id]))]
    if (!named.length) return block
    // The section keeps its name, which would otherwise be that of its first task.
    return { ...block, ...(block.kind === 'learning' ? { goalId: named[0], title: block.title?.trim() || sourceTitle(goals.get(former)) } : {}), goalIds: named }
  })
}

/**
 * Creates a subject-plan copy from the teacher-owned local draft. Learning
 * blocks use the immutable open-goal assignments captured by the teacher plan.
 * The baseline is consulted only to keep that scope; it is never copied into
 * the request. Mastery, coverage journal, attestations, class reference, and
 * revision history likewise never enter the resulting request document.
 */
export function materializeLearnerLearningPlanCopy({
  plan: draft,
  fallbackPlanLabel,
  goals,
  visibleChildrenByParent,
}: {
  plan: TeacherCoursePlan
  fallbackPlanLabel: string
  goals: ReadonlyMap<string, UiGoal>
  visibleChildrenByParent?: ReadonlyMap<string, readonly string[]>
}): LearnerLearningPlanCopyResult {
  const plan = { ...draft, blocks: nameTasksOfFormerSections(draft.blocks, goals, visibleChildrenByParent, draft.planningBaseline?.scopeAtomicGoalIds) }
  const blocks: SaveLearnerLearningPlanBlock[] = []
  const uniqueAtomicGoalIds = new Set<string>()
  const assignmentResult = assignAtomicGoalsToLearningBlocks(
    plan,
    goals,
    visibleChildrenByParent,
  )
  if (assignmentResult.quality.status !== 'complete') {
    const issue = assignmentResult.quality.issues[0]
    return {
      ok: false,
      blockId: issue?.blockId ?? '',
      goalId: issue?.goalId ?? '',
    }
  }
  const assignmentByBlockId = new Map(
    assignmentResult.assignments.map((assignment) => [assignment.blockId, assignment]),
  )

  for (const block of plan.blocks) {
    const activation = block.active === undefined ? {} : { active: block.active }
    if (block.kind === 'learning') {
      const assignment = assignmentByBlockId.get(block.id)
      const active = isCoursePlanBlockActive(block)
      if (active && !assignment) {
        return { ok: false, blockId: block.id, goalId: block.goalId }
      }
      // Paused work is retained independently of active deduplication. It must
      // still resolve in the selected curriculum before publishing, but cannot
      // reserve atoms or contribute to the active plan's work count.
      const inactiveResolution = active ? null
        : resolveLearningCoursePlanBlockAtomicGoals(block, goals, visibleChildrenByParent)
      if (inactiveResolution && inactiveResolution.quality.status !== 'complete') {
        return {
          ok: false, blockId: block.id,
          goalId: inactiveResolution.quality.issues[0]?.goalId ?? block.goalId,
        }
      }
      const baselineOpen = plan.planningBaseline
        ? new Set(plan.planningBaseline.openAtomicGoalIds) : null
      const atomicGoalIds = active
        ? assignment!.atomicGoalIds
        : inactiveResolution!.atomicGoalIds.filter((goalId) => !baselineOpen || baselineOpen.has(goalId))
      if (active && atomicGoalIds.length === 0) continue
      if (active) atomicGoalIds.forEach((goalId) => uniqueAtomicGoalIds.add(goalId))
      const goalId = getLearningCoursePlanBlockGoalIds(block)[0]!
      const title = block.title?.trim() || sourceTitle(goals.get(goalId))?.trim()
      blocks.push({
        id: block.id,
        kind: 'learning',
        ...activation,
        goalId,
        ...(block.goalIds !== undefined ? { goalIds: [...block.goalIds] } : {}),
        ...(title ? { title } : {}),
        startDate: block.startDate,
        endDate: block.endDate,
        atomicGoalIds: [...atomicGoalIds],
      })
      continue
    }
    if (block.kind === 'buffer') {
      blocks.push({
        id: block.id,
        kind: 'buffer',
        ...activation,
        title: block.title,
        startDate: block.startDate,
        endDate: block.endDate,
      })
      continue
    }
    const milestoneGoalIds = block.goalIds ?? (block.goalId ? [block.goalId] : [])
    for (const goalId of milestoneGoalIds) {
      const resolution = resolveAtomicGoalDescendants(goalId, goals, visibleChildrenByParent)
      if (resolution.quality.status !== 'complete'
        || (block.goalIds !== undefined && resolution.atomicGoalIds.length === 0)) {
        return { ok: false, blockId: block.id, goalId }
      }
    }
    blocks.push({
      id: block.id,
      kind: 'milestone',
      ...activation,
      title: block.title,
      ...(block.goalIds !== undefined
        ? { goalIds: [...block.goalIds] }
        : block.goalId ? { goalId: block.goalId } : {}),
      date: block.date,
    })
  }

  return {
    ok: true,
    copy: {
      planLabel: plan.schoolYearLabel?.trim() || fallbackPlanLabel.trim(),
      blocks,
      atomicGoalCount: uniqueAtomicGoalIds.size,
    },
  }
}
