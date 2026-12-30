// SPDX-License-Identifier: Apache-2.0
// A course can teach whole blocks of another subject. Its package names these blocks, so that a reader can check
// that every view takes them whole. The goals themselves stay in the package of the subject that owns them.
import { collectCompositionProjectionRoleGoalIds, type CompositionViewNode } from '../src/utils/authoring/compositionViewAuthoring'
import { foreignTargetProblems, type SchoolBlock } from './lib/schoolBuildingBlocks'

export type SharedBlock = { blockId: string; landscapeId: string; goalIds: string[]; taskId: string }
/** Why a goal of another subject may be a target: its whole block is shared, or it is a deck with the cards of shared goals. */
export type SharedBlockEvidence = { kind: 'block'; blockId: string } | { kind: 'cardDeck' }

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0
const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)
const keysOf = (value: Record<string, unknown>) => Object.keys(value).sort().join()

export const isSharedBlockEvidence = (value: unknown): value is SharedBlockEvidence => isObject(value)
  && (value.kind === 'cardDeck' ? keysOf(value) === 'kind' : value.kind === 'block' && keysOf(value) === 'blockId,kind' && isText(value.blockId))

/** The same reason, whatever the order of its fields. */
export const isSameSharedBlockEvidence = (left: SharedBlockEvidence | undefined, right: SharedBlockEvidence | undefined) =>
  !!left && !!right && left.kind === right.kind && (left.kind !== 'block' || right.kind !== 'block' || left.blockId === right.blockId)

/** The shared blocks a package names. A package of a subject without shared blocks has none. */
export function readSharedBlocks(value: unknown, localGoalIds: ReadonlySet<string>): { blocks: SharedBlock[]; issues: string[] } {
  if (value === undefined) return { blocks: [], issues: [] }
  if (!Array.isArray(value)) return { blocks: [], issues: ['Shared blocks must be an array'] }
  const seen = new Set<string>()
  const issues = value.flatMap((block: unknown) => {
    if (!isObject(block) || keysOf(block) !== 'blockId,goalIds,landscapeId,taskId'
      || !isText(block.blockId) || !isText(block.landscapeId) || !isText(block.taskId)
      || !Array.isArray(block.goalIds) || !block.goalIds.length || !block.goalIds.every(isText)) return ['Malformed shared block']
    return [block.blockId, block.taskId, ...block.goalIds].flatMap(id => {
      const twice = seen.has(id)
      seen.add(id)
      return twice ? [`Shared block names an id twice: ${id}`] : localGoalIds.has(id) ? [`Shared block names a goal of this subject: ${id}`] : []
    })
  })
  return { blocks: issues.length ? [] : value as SharedBlock[], issues }
}

/** The goals of other subjects that a view may teach as targets, each with the reason. */
export function sharedBlockTargets(
  rootNodes: CompositionViewNode[],
  graph: ReadonlyMap<string, { contains?: readonly string[] }>,
  input: { blocks: readonly SharedBlock[]; ownerOf: (goalId: string) => string | null | undefined; isDeck: (goalId: string) => boolean },
): ReadonlyMap<string, SharedBlockEvidence> {
  if (!input.blocks.length) return new Map()
  const { targetGoalIds, prerequisiteOnlyGoalIds } = collectCompositionProjectionRoleGoalIds(rootNodes, graph)
  const blocks = input.blocks.map(({ blockId, landscapeId, goalIds, taskId }) => (
    { id: blockId, title: blockId, from: landscapeId, goalIds, taskId } as SchoolBlock))
  const partial = new Set(foreignTargetProblems('', { schemaVersion: 1, subject: '', blocks }, targetGoalIds, {
    preparations: prerequisiteOnlyGoalIds, subjectOf: id => input.ownerOf(id) ?? undefined, isDeck: input.isDeck,
  }).map(({ goalId }) => goalId))
  const blockOf = new Map(input.blocks.flatMap(block => [...block.goalIds, block.taskId].map(id => [id, block] as const)))
  return new Map([...targetGoalIds].flatMap((id): Array<[string, SharedBlockEvidence]> => {
    const block = blockOf.get(id), owner = input.ownerOf(id)
    if (!owner || partial.has(id)) return []
    if (block) return block.landscapeId === owner ? [[id, { kind: 'block', blockId: block.blockId }]] : []
    return input.isDeck(id) ? [[id, { kind: 'cardDeck' }]] : []
  }))
}
