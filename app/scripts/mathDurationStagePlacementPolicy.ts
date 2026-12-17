// SPDX-License-Identifier: Apache-2.0
import { createHash } from 'node:crypto'

interface Node {
  kind: string
  id?: string
  goalId?: string
  children?: Node[]
}
interface Operation {
  parentId: string | null
  index: number
  deleteCount: number
  insertNodeKeys: string[]
}
interface ViewRepair {
  fileName: string
  viewId: string
  generatedSha256: string
  resultSha256: string
  operations: Operation[]
}
export interface MathDurationStagePlacementPolicy {
  schemaVersion: number
  canonicalSha256WithoutLearningUnitLayer: string
  nodes: Record<string, Node>
  views: ViewRepair[]
  /** Authored inputs before the generic source-stage presentation transform.
   * Kept separately from generated outputs so replay never reads its own output. */
  baseViews?: Record<string, unknown>
}

export const mathDurationViewSha256 = (value: unknown): string => createHash('sha256')
  .update(`${JSON.stringify(value, null, 2)}\n`).digest('hex')

export interface MathCoursePrerequisiteDelta {
  currentCatalogSha256WithoutLearningUnits: string
  harmonicAssessmentSha256: string
  beforeHarmonicAssessmentSha256WithoutLearningUnits: string
  beforeOutlookSha256WithoutLearningUnits: string
  previousOrientationByPathId: Record<string, Record<string, string | string[]>>
  previousCatalogSha256WithoutLearningUnits: string
  previousRequiresByGoalId: Record<string, string[]>
  previousDescriptionsByGoalId: Record<string, { description: string; descriptionEn: string }>
  addedAssessmentRequiresByGoalId: Record<string, string[]>
  bavarianPrism: { goalId: string; clusterId: string }
  linearAlgebraDeck: { goalId: string; previousRequires: string[] }
  stochasticsDeck: { goalId: string; previousRequires: string[] }
}

/** Recover the calendar input on a copy. All digests cover every projected catalog field. */
export function replayMathCoursePrerequisites<T extends {
  goals?: {
    id?: string; type?: string; nodeKind?: string; examData?: unknown; requires?: string[]; contains?: string[]
    description?: string; descriptionEn?: string; semanticKind?: string; extendedData?: unknown
    applicability?: { jurisdiction?: string[] }
  }[]
}>(live: T, delta: MathCoursePrerequisiteDelta): T {
  if (mathDurationViewSha256(live) !== delta.currentCatalogSha256WithoutLearningUnits) {
    throw new Error('Unreviewed Mathematics course catalog')
  }
  const previous = structuredClone(live)
  // Only the released harmonic series task and the last edge of the subject root were appended.
  const harmonicId = '2f4b2db0-c4e6-5229-bc51-6b6f189b21e3'
  const rows = previous.goals ?? []
  const task = rows.at(-1)
  const parent = rows.find(goal => goal.id === 'c01b1ce9-a667-4a46-b251-ec33ae602b15')
  if (task?.id !== harmonicId || task.type !== 'atomic' || task.nodeKind !== 'exam'
    || (task.examData as { reviewStatus?: string } | undefined)?.reviewStatus !== 'released'
    || mathDurationViewSha256(task) !== delta.harmonicAssessmentSha256 || parent?.type !== 'cluster'
    || !Array.isArray(parent.contains) || parent.contains.at(-1) !== task.id) {
    throw new Error('Invalid Mathematics harmonic assessment')
  }
  rows.pop()
  parent.contains.pop()
  if (rows.some(goal => goal.id === harmonicId || goal.contains?.includes(harmonicId))
    || mathDurationViewSha256(previous) !== delta.beforeHarmonicAssessmentSha256WithoutLearningUnits) {
    throw new Error('Mathematics harmonic assessment does not restore the previous catalog')
  }
  const goals = new Map(rows.map(goal => [goal.id, goal] as const))
  // Replay only the changed fields of the Mathematics orientation, preserving path IDs and order.
  const opening = goals.get('71cec9fb-3751-4d61-8b34-c5adbbf6e5f2')
  const data = opening?.extendedData as { orientationOutlook?: { paths?: { id: string }[] } } | undefined
  const paths = data?.orientationOutlook?.paths
  const earlier = delta.previousOrientationByPathId
  if (opening?.semanticKind !== 'orientation' || !Array.isArray(paths) || !paths.length
    || paths.length !== Object.keys(earlier).length || new Set(paths.map(p => p.id)).size !== paths.length) {
    throw new Error('Invalid Mathematics course outlook')
  }
  const fields = ['learningOutlook', 'learningOutlookEn', 'practicalContextsEn', 'entryGoalIds', 'milestoneGoalIds']
  for (const path of paths) {
    const change = earlier[path.id]
    if (!change || Object.keys(change).length !== fields.length || fields.some(k => !Object.hasOwn(change, k))) {
      throw new Error('Invalid Mathematics course outlook change')
    }
    Object.assign(path, structuredClone(change))
  }
  if (mathDurationViewSha256(previous) !== delta.beforeOutlookSha256WithoutLearningUnits) {
    throw new Error('Mathematics course outlook does not restore the previous catalog')
  }
  for (const [id, requires] of Object.entries(delta.previousRequiresByGoalId)) {
    const goal = goals.get(id)
    if (goal?.type !== 'atomic' || goal.nodeKind || goal.examData || !Array.isArray(goal.requires)
      || !Array.isArray(requires) || JSON.stringify(goal.requires) === JSON.stringify(requires)) {
      throw new Error('Invalid Mathematics course prerequisite change: ' + id)
    }
    goal.requires = [...requires]
  }
  // The revised descriptions make three learning goals more precise in both languages.
  for (const [id, text] of Object.entries(delta.previousDescriptionsByGoalId)) {
    const goal = goals.get(id)
    if (![
      'f4df008d-fcd4-5ba3-821b-2ee8bd8a1180', 'c72a8032-71f6-56ed-a896-06ae435ff2ec',
      '8823e26e-694c-581b-9adf-4db7db6f43c9',
    ].includes(id)
      || goal?.type !== 'atomic' || goal.nodeKind || goal.examData || Object.keys(text).length !== 2
      || typeof text.description !== 'string' || typeof text.descriptionEn !== 'string'
      || goal.description === text.description || goal.descriptionEn === text.descriptionEn) {
      throw new Error('Invalid Mathematics course description change: ' + id)
    }
    goal.description = text.description
    goal.descriptionEn = text.descriptionEn
  }
  // The bus model and enclosure tasks gained explicit preparation for the
  // checks and strategy already asked for. Their assessment data stays intact.
  for (const [id, added] of Object.entries(delta.addedAssessmentRequiresByGoalId)) {
    const task = goals.get(id)
    if (!['0c44524c-f617-5076-8acf-729cd5515c14', 'f77b9b40-6afc-5d9e-821e-79903bbbcb94'].includes(id)
      || task?.type !== 'atomic' || !task.examData || !Array.isArray(task.requires)
      || !Array.isArray(added) || !added.length
      || JSON.stringify(task.requires.slice(-added.length)) !== JSON.stringify(added)) {
      throw new Error('Invalid Mathematics assessment prerequisite change: ' + id)
    }
    task.requires = task.requires.slice(0, -added.length)
  }
  // The two decks now wait for the origins of the individual cards. Only
  // the earlier calendar used one prerequisite for the entire deck.
  for (const [deck, id, prerequisite] of [
    [delta.stochasticsDeck, 'ffbdd7a9-45c6-54f1-988c-58256ca05eeb', '858113c5-e53b-57bb-b01f-ba95c3ddcb6f'],
    [delta.linearAlgebraDeck, 'bd55594a-3e06-5097-8324-4f2f1349fd2a', 'b9bbd2a8-1379-5ffb-817f-41467d48abef'],
  ] as const) {
    const cards = goals.get(deck.goalId)
    if (deck.goalId !== id || !Array.isArray(deck.previousRequires) || deck.previousRequires.length !== 1
      || deck.previousRequires[0] !== prerequisite
      || cards?.type !== 'atomic' || cards.nodeKind !== 'memory' || cards.examData != null
      || !Array.isArray(cards.requires) || cards.requires.length !== 0) {
      throw new Error('Invalid Mathematics deck predecessor: ' + id)
    }
    cards.requires = [...deck.previousRequires]
  }
  // The new prerequisite for oblique prisms makes the right prism and
  // its catalog parent applicable in Bavaria. Restore only that projection.
  const { goalId, clusterId } = delta.bavarianPrism
  if (goals.get(goalId)?.type !== 'atomic' || !goals.get(clusterId)?.contains?.includes(goalId)) {
    throw new Error('Invalid Mathematics prism hierarchy')
  }
  for (const id of [goalId, clusterId]) {
    const jurisdictions = goals.get(id)?.applicability?.jurisdiction
    if (jurisdictions?.filter(value => value === 'DE-BY').length !== 1) {
      throw new Error('Unexpected Mathematics prism applicability: ' + id)
    }
    jurisdictions.splice(jurisdictions.indexOf('DE-BY'), 1)
  }
  if (mathDurationViewSha256(previous) !== delta.previousCatalogSha256WithoutLearningUnits) {
    throw new Error('Mathematics course prerequisites do not restore the previous catalog')
  }
  return previous
}

/**
 * Replay the authored stage/assessment placements from the separately retained
 * policy, never from the output being checked. Both the ordinary generator result
 * and the repaired result are pinned. The usual goal-set, prerequisite and
 * composition checks still validate the repaired tree before comparing/writing it.
 */
export function replayMathDurationStagePlacements<T extends { viewId: string; rootNodes: unknown[] }>(
  view: T,
  fileName: string,
  canonicalSha256: string,
  policy: MathDurationStagePlacementPolicy,
): T {
  if (policy.schemaVersion !== 1 || policy.canonicalSha256WithoutLearningUnitLayer !== canonicalSha256) {
    throw new Error('Invalid Mathematics duration stage-placement policy input')
  }
  const entries = policy.views.filter(entry => entry.fileName === fileName)
  if (entries.length !== 1 || entries[0].viewId !== view.viewId) {
    throw new Error(`Missing or duplicate Mathematics duration stage-placement policy: ${fileName}`)
  }
  const repair = entries[0]
  if (mathDurationViewSha256(view) !== repair.generatedSha256) {
    throw new Error(`Unexpected Mathematics duration generation before stage placements: ${fileName}`)
  }
  const result = structuredClone(view)
  for (const operation of repair.operations) {
    const rootNodes = result.rootNodes as Node[]
    const parents: Node[] = []
    const visit = (nodes: Node[]): void => {
      for (const node of nodes) {
        if (node.kind !== 'structure') continue
        if (node.id === operation.parentId) parents.push(node)
        visit(node.children ?? [])
      }
    }
    if (operation.parentId !== null) visit(rootNodes)
    if (operation.parentId !== null && parents.length !== 1) {
      throw new Error(`Invalid stage-placement parent ${operation.parentId} in ${fileName}`)
    }
    const children = operation.parentId === null ? rootNodes : parents[0].children!
    if (!Number.isInteger(operation.index) || !Number.isInteger(operation.deleteCount)
      || operation.index < 0 || operation.deleteCount < 0
      || operation.index + operation.deleteCount > children.length) {
      throw new Error(`Invalid stage-placement splice in ${fileName}`)
    }
    const nodes = operation.insertNodeKeys.map(key => {
      if (!Object.hasOwn(policy.nodes, key)) throw new Error(`Unknown stage-placement node ${key}`)
      return structuredClone(policy.nodes[key])
    })
    children.splice(operation.index, operation.deleteCount, ...nodes)
  }
  if (mathDurationViewSha256(result) !== repair.resultSha256) {
    throw new Error(`Unexpected Mathematics duration stage-placement result: ${fileName}`)
  }
  return result
}
