// SPDX-License-Identifier: Apache-2.0

export type BlockTasks = { taskId?: string; practiceIds?: string[]; withdrawnPracticeIds?: string[] }

/**
 * Whether a task belongs to a building block. A task that a new edition has replaced stays with its block as an exercise,
 * or the course names it as withdrawn: no longer offered, but still a registered task with the readings of this block.
 */
export const blockHoldsTask = (block: BlockTasks, taskId: string): boolean =>
  block.taskId === taskId || Boolean(block.practiceIds?.includes(taskId)) || Boolean(block.withdrawnPracticeIds?.includes(taskId))
