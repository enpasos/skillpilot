// SPDX-License-Identifier: Apache-2.0
/**
 * Report, not a gate: the order of a board (Graph Definition §11.5, rule E2) applied to the learner
 * map of the Gymnasium views of Mathematics and Physics. Since 19 December 2026 every board draws the rule,
 * a stage and a Hessian calendar identity included. The boards that do not (a section a learning material
 * binds, a board with a cycle) keep their present arrows; this report says what the rule would change on
 * each of them and where a board breaks it:
 *
 *   implied   drawn arrows that follow from a longer path of the board order (the rule would drop them)
 *   closing   steps of the closing rule that have no arrow today: a closing goal (an own goal of the board
 *             that no child unit follows) comes after every child unit and would hang on the last of them
 *   cycles    boards whose declared order, demand, opening rule and closing rule together are cyclic
 *   uncovered demand between two units of a board that declares an order which that order does not cover (E3)
 *   redundant declared order that already follows from the other declared order (E4)
 *
 * Usage: npm --prefix app run report:board-order -- [--views=<file prefix>] [--detail]
 * The prefix selects view files by name (default `de-he-`, the Hessian views; `--views=` reads all).
 * Boards that draw the rule already (since 3 December 2026 every section of a view that holds a target, and
 * every unit declared on a view node) are measured by `validate:learning-units` (LU-E2, a level 2 finding);
 * they leave the report and are only counted.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { getLearningScopeRelations } from '../src/components/learningUnitMap/scopeRelations'
import type { LearningMapFixture, LearningMapRelation } from '../src/components/learningUnitMap/types'
import { prepareLandscapeEntries, type LandscapeEntry } from '../src/hooks/useLandscapes'
import type { SkillLandscape } from '../src/landscapeTypes'
import type { CompositionView } from '../src/utils/authoring/compositionViewAuthoring'
import { deriveBoardOrder } from '../src/utils/boardOrder'
import { applyCompositionViewProjection } from '../src/utils/compositionViewRuntime'
import { deriveLearnerUnitMapPreview } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { buildLearnerUnitMapProjection, filterLearnerUnitMapToSubjects } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { buildLearnerNavigationProjection, normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'

const root = fileURLToPath(new URL('../../curricula/DE/Gymnasium/', import.meta.url))
const read = <T,>(path: string): T => JSON.parse(readFileSync(root + path, 'utf8')) as T
const subjects = { mathematik: 'canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json', physik: 'canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json' }
const prefix = process.argv.find(argument => argument.startsWith('--views='))?.slice('--views='.length) ?? 'de-he-'
const detail = process.argv.includes('--detail')

/** The learner map of one view, as the Cockpit builds it. */
function projectView(canonical: LandscapeEntry[], view: CompositionView): LearningMapFixture {
  const canonicalGoalIndexAll = new Map(canonical.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const projected = normalizeLearnerProjectedEntries(applyCompositionViewProjection(canonical, view))
  const goals = new Map(projected.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const { childrenByParent: visibleChildrenByParent, navigationGoals: goalIndexAll } = buildLearnerNavigationProjection(goals, buildDirectChildrenMap(goals))
  const rootGoals = [...goalIndexAll.values()].filter(goal => goal.tags?.includes('root'))
  const visibleGoalIds = new Set<string>()
  const visit = (id: string) => {
    if (visibleGoalIds.has(id)) return
    visibleGoalIds.add(id)
    for (const child of visibleChildrenByParent.get(id) ?? []) visit(child)
  }
  rootGoals.forEach(goal => visit(goal.id))
  const input = { rootGoals, goalIndexAll, visibleGoalIds, visibleChildrenByParent, canonicalGoalIndexAll }
  const preview = deriveLearnerUnitMapPreview({ ...input, landscapeSources: canonical })
  const fixture = buildLearnerUnitMapProjection({ ...input, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  return filterLearnerUnitMapToSubjects(fixture, new Set(fixture.subjectIds))
}

const zero = () => ({ views: 0, declaredBoards: 0, boards: 0, boardsWithUnits: 0, boardsDeclaringOrder: 0, drawn: 0, modelled: 0, implied: 0, added: 0,
  boardsChanged: 0, cycleBoards: 0, backward: 0, uncovered: 0, redundant: 0 })
type Totals = ReturnType<typeof zero>
const totals: Record<string, Totals> = {}
const distinct = new Map<string, Map<string, number>>()
const note = (group: string, line: string) => {
  const lines = distinct.get(group) ?? new Map<string, number>()
  distinct.set(group, lines)
  lines.set(line, (lines.get(line) ?? 0) + 1)
}
const pair = (edge: { source: string; target: string }) => `${edge.source}\u0000${edge.target}`

for (const [subject, canonicalPath] of Object.entries(subjects)) {
  const canonical = prepareLandscapeEntries([read<SkillLandscape>(canonicalPath)])
  const files = readdirSync(`${root}composition-views/${subject}`).filter(file => file.endsWith('.view.json') && file.startsWith(prefix)).sort()
  for (const file of files) {
    let fixture: LearningMapFixture
    try {
      fixture = projectView(canonical, read<CompositionView>(`composition-views/${subject}/${file}`))
    } catch (error) {
      console.log(`skipped ${subject}/${file}: ${String(error).slice(0, 120)}`)
      continue
    }
    const total = totals[subject] ??= zero(), view = zero()
    const isUnit = (id: string) => fixture.entries[id].kind === 'unit'
    const title = (id: string) => `${isUnit(id) ? 'unit ' : ''}${fixture.entries[id].title}`.slice(0, 48)
    const shape = (edge: { source: string; target: string }) => `${isUnit(edge.source) ? 'unit' : 'goal'} -> ${isUnit(edge.target) ? 'unit' : 'goal'}`
    for (const board of Object.values(fixture.entries)) {
      const nodes = (board.children ?? []).filter(id => !!fixture.entries[id])
      if (!nodes.length) continue
      if (board.boardOrder) {
        for (const count of [total, view]) count.declaredBoards++
        continue
      }
      const drawn = getLearningScopeRelations(fixture, board.id)
      // The arrows the map lifts from the goals are the demand; arrows of the guided path are no part of the order.
      const order: LearningMapRelation[] = drawn.filter(relation => relation.kind === 'requirement' || relation.kind === 'summary')
      const after = order.filter(relation => relation.unitOrder === 'declared').map(relation => ({ unit: relation.target, after: relation.source }))
      const demand = order.filter(relation => relation.unitOrder !== 'declared' || relation.provenance.length > 0)
      const opening = board.orientationGoalId !== undefined && nodes.includes(board.orientationGoalId) ? board.orientationGoalId : undefined
      const result = deriveBoardOrder({ nodes: nodes.map(id => ({ id, unit: isUnit(id) })), after, demand, ...(opening !== undefined ? { openingId: opening } : {}) })
      const modelled = new Set(result.hasse.map(pair))
      const implied = drawn.filter(relation => !modelled.has(pair(relation)))
      const drawnPairs = new Set(drawn.map(pair))
      const added = result.hasse.filter(edge => !drawnPairs.has(pair(edge)))
      const declaredOnly = deriveBoardOrder({ nodes: nodes.map(id => ({ id })), after })
      const uncovered = after.length ? result.demand.filter(edge => isUnit(edge.source) && isUnit(edge.target) && !declaredOnly.precedes(edge.source, edge.target)) : []
      for (const count of [total, view]) {
        count.boards++
        if (nodes.some(isUnit)) count.boardsWithUnits++
        if (after.length) count.boardsDeclaringOrder++
        count.drawn += drawn.length
        count.modelled += result.hasse.length
        count.implied += implied.length
        count.added += added.length
        if (implied.length || added.length) count.boardsChanged++
        if (result.cycles.length) count.cycleBoards++
        count.backward += drawn.filter(relation => relation.backward).length
        count.uncovered += uncovered.length
        count.redundant += declaredOnly.implied.length
      }
      const where = title(board.id)
      for (const relation of implied) note(`${subject}: implied arrows`, `${where} :: ${title(relation.source)} -> ${title(relation.target)} [${shape(relation)}]`)
      for (const edge of added) note(`${subject}: steps of the closing rule without an arrow`, `${where} :: ${title(edge.source)} -> ${title(edge.target)} [${edge.kinds.join('+')}]`)
      for (const cycle of result.cycles) note(`${subject}: cycles`, `${where} :: ${[...cycle.nodes, cycle.nodes[0]].map(title).join(' -> ')}`)
      for (const edge of uncovered) note(`${subject}: demand the declared order does not cover (E3)`, `${where} :: ${title(edge.source)} -> ${title(edge.target)}`)
      for (const edge of declaredOnly.implied) note(`${subject}: redundant declared order (E4)`, `${where} :: ${title(edge.source)} -> ${title(edge.target)}`)
    }
    total.views++
    console.log(`${subject}/${file}: boards ${view.boards} (with units ${view.boardsWithUnits}, declaring an order ${view.boardsDeclaringOrder}`
      + `${view.declaredBoards ? `; ${view.declaredBoards} drawing the rule` : ''}), `
      + `arrows drawn ${view.drawn}, modelled ${view.modelled}, implied ${view.implied}, closing steps without an arrow ${view.added}, boards with a cycle ${view.cycleBoards}, `
      + `backward ${view.backward}, uncovered demand (E3) ${view.uncovered}, redundant order (E4) ${view.redundant}`)
  }
}

console.log()
for (const [subject, total] of Object.entries(totals)) {
  console.log(`${subject}: ${total.views} views, ${total.boards} boards (${total.boardsWithUnits} with units, ${total.boardsDeclaringOrder} declaring an order`
    + `${total.declaredBoards ? `; ${total.declaredBoards} boards drawing the rule` : ''}); `
    + `${total.drawn} arrows drawn, ${total.implied} implied, ${total.added} steps of the closing rule without an arrow, ${total.boardsChanged} boards would change; `
    + `${total.cycleBoards} board(s) with a cycle, ${total.backward} backward arrow(s), ${total.uncovered} uncovered demand(s) (E3), ${total.redundant} redundant order step(s) (E4)`)
}
for (const [group, lines] of [...distinct].sort(([left], [right]) => left < right ? -1 : 1)) {
  console.log(`\n${group}: ${lines.size} distinct, ${[...lines.values()].reduce((sum, count) => sum + count, 0)} occurrences`)
  if (detail) for (const [line, count] of [...lines].sort(([left], [right]) => left < right ? -1 : 1)) console.log(`  ${count}x ${line}`)
}
console.log('\nReport only: the boards listed keep their arrows, and no finding fails a check.')
