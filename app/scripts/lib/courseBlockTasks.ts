// SPDX-License-Identifier: Apache-2.0

/** Whether a task belongs to a building block. A task that a new edition has replaced stays with its block as an exercise. */
export const blockHoldsTask = (block: { taskId?: string; practiceIds?: string[] }, taskId: string): boolean =>
  block.taskId === taskId || Boolean(block.practiceIds?.includes(taskId))
