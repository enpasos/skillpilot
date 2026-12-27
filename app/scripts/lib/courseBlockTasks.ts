// SPDX-License-Identifier: Apache-2.0

export type BlockTasks = {
  taskId?: string
  practiceIds?: string[]
  withdrawnPracticeIds?: string[]
  /** Goals of earlier blocks the closing task needs besides the goals of its own block. They are prepared, not examined. */
  taskPreparationIds?: string[]
}

/**
 * Whether a task belongs to a building block. A task that a new edition has replaced stays with its block as an exercise,
 * or the course names it as withdrawn: no longer offered, but still a registered task with the readings of this block.
 */
export const blockHoldsTask = (block: BlockTasks, taskId: string): boolean =>
  block.taskId === taskId || Boolean(block.practiceIds?.includes(taskId)) || Boolean(block.withdrawnPracticeIds?.includes(taskId))

export type CoursePaper = { id: string; course: 'seki' | 'gk' | 'lk'; passShare: number; parts: { taskIds: string[] }[] }

/** The levels of the building blocks each course teaches. */
export const COURSE_LEVELS: Record<CoursePaper['course'], string> = { seki: 'I', gk: 'IEG', lk: 'IEGLX' }

/**
 * The complete paper a task belongs to. Such a task has no building block: it examines goals of several blocks of the
 * course, and the reading of the whole paper is its review.
 */
export const paperWithTask = (papers: readonly CoursePaper[] | undefined, taskId: string): CoursePaper | undefined =>
  papers?.find(paper => paper.parts.some(part => part.taskIds.includes(taskId)))
