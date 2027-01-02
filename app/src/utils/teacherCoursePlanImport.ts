import type {
  LearnerCoursePlanLandscapeBaseline,
  TeacherCoursePlan,
  TeacherCoursePlanBlock,
} from '../coursePlanTypes'
import { sourceTitle, type UiGoal } from '../goalTypes'
import type { LearnerLearningPlanBlock, LearnerLearningPlanDetail } from '../learnerLearningPlanTypes'
import {
  createTeacherCoursePlan,
  normalizeLearnerCoursePlanBaseline,
  reviseTeacherCoursePlan,
} from './localTeacherCoursePlan'

/**
 * Why the plan stored for the learner cannot be taken over as a draft of this device:
 * a unit assignment has no place in a draft and would be lost with the next apply, and a section
 * the current curriculum does not hold cannot be planned.
 */
export type StoredLearnerPlanImportObstacle = 'unit-assignment' | 'unknown-topic'

const MAX_PLAN_LABEL_LENGTH = 100

const blockTopicIds = (block: LearnerLearningPlanBlock): string[] => (
  block.kind === 'buffer' ? [] : block.goalIds ?? (block.goalId ? [block.goalId] : [])
)

export const storedLearnerPlanImportObstacle = (
  storedPlan: LearnerLearningPlanDetail,
  goals: ReadonlyMap<string, UiGoal>,
): StoredLearnerPlanImportObstacle | null => {
  if (storedPlan.blocks.some((block) => block.kind === 'learning' && block.unitAssignment)) {
    return 'unit-assignment'
  }
  const unknownTopic = storedPlan.blocks.some((block) => {
    const topicIds = blockTopicIds(block)
    return (block.kind === 'learning' && topicIds.length === 0) || topicIds.some((goalId) => !goals.has(goalId))
  })
  return unknownTopic ? 'unknown-topic' : null
}

/**
 * The planning basis of a draft made from the stored plan. The stored plan fixed its learning goals
 * when it was saved, so a goal it holds stays part of the plan even if the learner has passed it
 * since; every goal that is open today can be planned in addition.
 */
export const planningBaselineForStoredLearnerPlan = (
  storedPlan: LearnerLearningPlanDetail,
  currentScope: LearnerCoursePlanLandscapeBaseline,
): LearnerCoursePlanLandscapeBaseline | null => {
  const stored = new Set(storedPlan.blocks.flatMap((block) => (
    block.kind === 'learning' ? block.atomicGoalIds ?? [] : []
  )))
  const open = new Set(currentScope.openAtomicGoalIds)
  const openAtomicGoalIds = currentScope.scopeAtomicGoalIds.filter((goalId) => open.has(goalId) || stored.has(goalId))
  const baseline = normalizeLearnerCoursePlanBaseline({
    ...currentScope,
    openAtomicGoalIds,
    masteredAtomicGoalCount: currentScope.totalAtomicGoalCount - openAtomicGoalIds.length,
  })
  return baseline?.source === 'learner-planning-landscape-v1' ? baseline : null
}

const draftBlock = (
  block: LearnerLearningPlanBlock,
  goals: ReadonlyMap<string, UiGoal>,
): TeacherCoursePlanBlock => {
  const activation = block.active === false ? { active: false } : {}
  if (block.kind === 'buffer') {
    return { id: block.id, kind: 'buffer', ...activation, title: block.title, startDate: block.startDate, endDate: block.endDate }
  }
  if (block.kind === 'milestone') {
    return {
      id: block.id,
      kind: 'milestone',
      ...activation,
      title: block.title,
      ...(block.goalIds !== undefined ? { goalIds: [...block.goalIds] } : block.goalId ? { goalId: block.goalId } : {}),
      date: block.date,
    }
  }
  const goalId = block.goalId ?? block.goalIds?.[0] ?? ''
  // A title equal to the curriculum title was filled in when the plan was applied; the draft leaves
  // it out so that it follows the curriculum, as a section planned on this device does.
  const title = block.title?.trim()
  const topic = goals.get(goalId), authoredTitle = title && ![topic?.title, sourceTitle(topic)].some((filled) => filled?.trim() === title) ? title : ''
  return {
    id: block.id,
    kind: 'learning',
    ...activation,
    goalId,
    ...(block.goalIds !== undefined ? { goalIds: [...block.goalIds] } : {}),
    ...(authoredTitle ? { title: authoredTitle } : {}),
    startDate: block.startDate,
    endDate: block.endDate,
  }
}

/**
 * A draft of this device with the sections of the plan stored for the learner, so that the plan can
 * be seen and changed where no draft exists. Null when the stored plan cannot be represented.
 */
export const teacherCoursePlanFromStoredLearnerPlan = ({
  classId,
  storedPlan,
  currentScope,
  goals,
  changedOn,
  recordedAt,
}: {
  classId: string
  storedPlan: LearnerLearningPlanDetail
  currentScope: LearnerCoursePlanLandscapeBaseline
  goals: ReadonlyMap<string, UiGoal>
  changedOn: string
  recordedAt: string
}): TeacherCoursePlan | null => {
  if (storedPlan.blocks.length === 0 || storedLearnerPlanImportObstacle(storedPlan, goals)) return null
  const planningBaseline = planningBaselineForStoredLearnerPlan(storedPlan, currentScope)
  const empty = createTeacherCoursePlan({ classId, createdOn: changedOn, recordedAt })
  if (!planningBaseline || !empty) return null
  const planLabel = storedPlan.planLabel?.trim() ?? ''
  return reviseTeacherCoursePlan(empty, {
    blocks: storedPlan.blocks.map((block) => draftBlock(block, goals)),
    planningBaseline,
    ...(planLabel && planLabel.length <= MAX_PLAN_LABEL_LENGTH ? { schoolYearLabel: planLabel } : {}),
    changedOn,
    recordedAt,
  })
}
