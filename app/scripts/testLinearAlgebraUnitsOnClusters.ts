// SPDX-License-Identifier: Apache-2.0
/**
 * The Linear Algebra course read from its units on their catalog clusters (Product Owner decision of 1 December
 * 2026, docs/dev/course-units-on-clusters-concept-2026-12-01.md): every unit gets its board of the learner map
 * without a finding and its chapter in both goal-book editions, each named by its cluster's title; and the scoring
 * of every task protects its independent performances.
 *
 *   cd app && npx tsx scripts/testLinearAlgebraUnitsOnClusters.ts
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { UiGoal } from '../src/goalTypes'
import { withCatalogLearningUnits } from '../src/utils/catalogLearningUnits'
import { buildLearnerUnitMapProjection, type LearnerUnitMapFixture } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { deriveLearnerUnitMapPreview, learnerUnitMapSubjectIds } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { buildGoalBookUnitChaptersModel, type GoalBookUnitChaptersModel } from './goalBookModel'
import { reviewCandidateCourseQa } from './testGoalBookUnitChaptersModel'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const COURSE_PATH = 'curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json'

type RawGoal = { id: string; shortKey?: string; title: string; titleEn?: string; type?: string; tags?: string[]; contains?: string[]
  examData?: { coveredGoalIds: string[]; scoring: { maxPoints: number; passingPoints: number; steps: { id: string; points: number; description: string; descriptionEn: string }[] } };
  requires?: string[]; nodeKind?: UiGoal['nodeKind']; semanticKind?: string; extendedData?: Record<string, unknown>; learningUnit?: unknown }
type Course = { landscapeId: string; goals: RawGoal[]; programUnits?: Array<{ id: string }> }

const uiGoal = (raw: RawGoal, landscapeId: string): UiGoal => ({
  id: raw.id, title: raw.title, description: '', phase: 'GLOBAL', themenfeld: '', area: '', level: 0, core: true, weight: 1,
  tags: raw.tags ?? [], leitideen: [], kompetenzen: [], sourceRef: '', requires: raw.requires ?? [], contains: raw.contains ?? [],
  examples: [], effectiveRequires: [...raw.requires ?? []], inheritedRequires: [],
  type: (raw.type ?? ((raw.contains ?? []).length ? 'cluster' : 'atomic')) as UiGoal['type'], nodeKind: raw.nodeKind ?? 'tutor',
  semanticKind: raw.semanticKind as UiGoal['semanticKind'], extendedData: raw.extendedData, landscapeId,
})

/** The cluster IDs of the course's units. */
const clusterIds = (course: Course): string[] => course.goals.filter(goal => goal.learningUnit).map(goal => goal.id)

/** The learner map in English: the name of every unit board, as `board:<cluster ID>`. */
const mapNames = (course: Course, clusterIds: string[]) => {
  const { goals: rawGoals, ...meta } = withCatalogLearningUnits(course)
  const goals = rawGoals.map(raw => uiGoal(raw, course.landscapeId))
  const goalIndexAll = new Map(goals.map(goal => [goal.id, goal]))
  const visibleChildrenByParent = buildDirectChildrenMap(goalIndexAll)
  const rootIds = goals.filter(goal => goal.tags.includes('root')).map(goal => goal.id)
  const visibleGoalIds = new Set<string>()
  const visit = (id: string) => { if (visibleGoalIds.has(id)) return; visibleGoalIds.add(id); (visibleChildrenByParent.get(id) ?? []).forEach(visit) }
  rootIds.forEach(visit)
  const tree = { rootGoals: rootIds.map(id => goalIndexAll.get(id)!), goalIndexAll, canonicalGoalIndexAll: goalIndexAll, visibleGoalIds, visibleChildrenByParent }
  const landscapeSources = [{ goals, meta: meta as never }]
  assert(learnerUnitMapSubjectIds(landscapeSources).includes(course.landscapeId), 'the course gets the map')
  const preview = deriveLearnerUnitMapPreview({ ...tree, landscapeSources, language: 'en' })
  const fixture: LearnerUnitMapFixture = buildLearnerUnitMapProjection({ ...tree, units: preview.units, after: preview.after,
    memberUnits: preview.memberUnits })
  assert.deepEqual(fixture.findings, [])
  return Object.fromEntries(clusterIds.map(unitId => {
    const entry = fixture.unitEntryIds[`learning-unit:${course.landscapeId}:${unitId}`]
    assert(entry, `unit ${unitId} has its board`)
    const children = fixture.entries[entry].children ?? []
    const kinds = children.map(child => fixture.entries[child]?.kind)
    if (kinds.includes('unit')) {
      // A folder opens with its own orientation goal, first on its board.
      assert.equal(fixture.unitOpeningIds?.[entry], children[0], `${unitId}: the folder's board starts at its opening`)
      assert.equal(kinds[0], 'motivation', `${unitId}: the opening is an orientation goal`)
    } else {
      // A building block has no opening: its goals in the order of their requires, its closing task last.
      assert.equal(fixture.unitOpeningIds?.[entry], undefined, `${unitId}: a building block has no opening`)
      assert.deepEqual(kinds.map(kind => kind === 'assessment'), children.map((_, index) => index === children.length - 1),
        `${unitId}: the building block's closing task comes last`)
      for (const relation of fixture.scopeRelations?.[entry] ?? []) {
        assert(children.indexOf(relation.source) < children.indexOf(relation.target), `${unitId}: ${relation.target} after ${relation.source}`)
      }
    }
    return [`board:${unitId}`, fixture.entries[entry].title]
  }))
}

/** A goal-book edition: its chapter labels by `unit:<cluster ID>` and its number of pages. */
const bookNames = async (course: Course, language: 'de' | 'en') => {
  const { qa, assetDigests } = await reviewCandidateCourseQa(course as never, 'curricula/US/MIT_OCW/18.06-aligned')
  const model: GoalBookUnitChaptersModel = buildGoalBookUnitChaptersModel({
    landscape: course,
    goalVisualizationQa: { records: qa.records.map(record => ({ ...(record as object), landscapeId: course.landscapeId })) },
    goalVisualizationAssetDigests: assetDigests,
    evidenceReviewSources: [],
    config: {
      edition: 'unit-chapters-v1', bookId: language === 'en' ? 'us-skillpilot-linear-algebra' : 'us-skillpilot-linear-algebra-de',
      title: language === 'en' ? 'Linear Algebra · aligned with MIT 18.06 (MIT OpenCourseWare)'
        : 'Lineare Algebra · angelehnt an MIT 18.06 (MIT OpenCourseWare)',
      ...(language === 'en' ? { language } : {}), landscapePath: COURSE_PATH,
      goalVisualizationQaPath: 'curricula/US/MIT_OCW/18.06-aligned/goal-visualization-qa.json', publicationMode: 'review',
      atlasBaseUrl: 'https://skillpilot.com/lernzielbuch', evidenceReviewPaths: [],
    },
  } as never)
  return { names: Object.fromEntries(model.chapters.map(entry => [entry.chapterId, entry.label])), pages: model.pages.length }
}

const course = JSON.parse(readFileSync(resolve(root, COURSE_PATH), 'utf8')) as Course
const goal = (key: string) => {
  const match = course.goals.find(entry => entry.shortKey === `linear-algebra-${key}`)
  assert.ok(match, key)
  return match
}
for (const exam of course.goals.filter(entry => entry.nodeKind === 'exam')) {
  assert.ok(exam.examData, exam.shortKey)
  const { maxPoints, passingPoints, steps } = exam.examData.scoring
  assert.equal(steps.reduce((total, step) => total + step.points, 0), maxPoints, exam.shortKey)
  assert.ok(passingPoints > 0 && passingPoints <= 0.85 * maxPoints, exam.shortKey)
  // ClaudeV1McpContractAdapter rejects the entire evaluation if a step exceeds 2,000 UTF-16 code units.
  for (const step of steps) {
    for (const field of ['description', 'descriptionEn'] as const) {
      const text = step[field]
      assert.ok(text?.trim() && text.length <= 2000,
        `${exam.shortKey} / ${step.id} / ${field} must have 1–2,000 characters for the coach (got ${text?.length ?? 0})`)
    }
  }
}
// A passing total must require concrete work on these independent performances.
// Give full credit for every unlisted step, including unrelated transfer answers.
const omissionTrials: Array<{
  assessment: string
  omitted: string[]
  partialCredit?: number
}> = [
  // A forward calculation alone can earn at most 0.75 when its required companion is missing.
  { assessment: 'u0-check', omitted: ['plane-components', 'space-components', 'component-order'], partialCredit: 0.75 },
  { assessment: 'u0-check', omitted: ['scale-vectors', 'subtract-vectors', 'combination-weight'], partialCredit: 0.75 },
  { assessment: 'u0-check', omitted: ['coordinate-products', 'dot-product-sum', 'dot-product-unknown'], partialCredit: 0.75 },
  // Only one displacement calculation is justified, even if a bare return vector is also correct.
  { assessment: 'u0-check', omitted: ['displacement-forward', 'displacement-reverse', 'displacement-start'], partialCredit: 0.75 },
  // Stop at the two scaled vectors without combining their entries in either direction.
  { assessment: 'u0-check', omitted: ['scale-vectors', 'subtract-vectors', 'combination-weight'] },
  // List all three products but never sum them, even in the reverse question.
  { assessment: 'u0-check', omitted: ['coordinate-products', 'dot-product-sum', 'dot-product-unknown'] },
  // Compute both forward answers, but never determine or verify either unknown.
  { assessment: 'u0-check', omitted: ['scale-vectors', 'subtract-vectors', 'combination-weight', 'coordinate-products', 'dot-product-sum', 'dot-product-unknown'], partialCredit: 1.5 },
  // Retain the former, more generous allowance as a stress test. The new rubric caps these items separately.
  { assessment: 'u0-check', omitted: ['scale-vectors', 'subtract-vectors', 'combination-weight', 'coordinate-products', 'dot-product-sum', 'dot-product-unknown'], partialCredit: 3.75 },
  { assessment: 'u0-check', omitted: ['plane-components', 'space-components', 'component-order'] },
  { assessment: 'u0-check', omitted: ['displacement-forward', 'displacement-reverse', 'displacement-start'] },
  // Construct a line and name the planes, but check neither proposed point.
  { assessment: 'u1-closing-task', omitted: ['row-planar-check', 'row-space-common-point'] },
  // Check all the equations numerically without connecting the point to the lines or planes.
  { assessment: 'u1-closing-task', omitted: ['row-planar-construction', 'row-planar-check', 'row-space-objects', 'row-space-common-point'], partialCredit: 0.75 },
  // List the ordered coefficients, unknowns and right-hand side separately without relating them by matrix multiplication.
  { assessment: 'u1-closing-task', omitted: ['matrix-coefficients', 'matrix-row-order', 'matrix-unknown-vector', 'matrix-right-hand-side'], partialCredit: 0.75 },
  { assessment: 'u1-closing-task', omitted: ['product-row-setup', 'product-row-values', 'product-method-check'] },
  { assessment: 'u1-closing-task', omitted: ['product-column-setup', 'product-column-values', 'product-method-check'] },
  // Evaluate one product and merely set up the other, so there is no comparison.
  { assessment: 'u1-closing-task', omitted: ['product-row-setup', 'product-row-values', 'product-column-setup', 'product-column-values', 'product-method-check'], partialCredit: 0.75 },
  { assessment: 'u1-closing-task', omitted: ['column-vectors', 'column-weights', 'column-target', 'column-interpretation'] },
  // Reach one target but give no argument that covers every admissible value.
  { assessment: 'u1-closing-task', omitted: ['column-vectors', 'column-weights', 'column-target', 'column-interpretation'], partialCredit: 0.75 },
  // Show no elimination for item 1. Only pivots identified in an appropriate triangular system can still earn credit.
  { assessment: 'u1-closing-task-elimination', omitted: ['elimination-first-column', 'elimination-multipliers', 'elimination-next-pivot', 'elimination-triangular-system', 'elimination-pivot-labels'] },
  { assessment: 'u1-closing-task-elimination', omitted: ['elimination-first-column', 'elimination-multipliers', 'elimination-next-pivot', 'elimination-triangular-system', 'elimination-pivot-labels'], partialCredit: 0.25 },
  // Isolate only the last unknown in item 1. Checking a triple or finding witnesses for the variant adds nothing here.
  { assessment: 'u1-closing-task-elimination', omitted: ['substitution-middle', 'substitution-top', 'substitution-arithmetic', 'substitution-vector'] },
  // The two 3.5-point steps in b7a1d39a78 now share the interpretation of the reduced equation.
  // Justify one case in only one picture (0.5), interpreting the other case fully (0.75).
  { assessment: 'u1-closing-task-elimination', omitted: ['classification-consistent', 'classification-elimination-cases'], partialCredit: 1.25 },
  { assessment: 'u1-closing-task-elimination', omitted: ['classification-inconsistent', 'classification-elimination-cases'], partialCredit: 1.25 },
  // Give only the count for the inconsistent case, then give only the counts for both cases.
  { assessment: 'u1-closing-task-elimination', omitted: ['classification-inconsistent', 'classification-elimination-cases'], partialCredit: 1 },
  { assessment: 'u1-closing-task-elimination', omitted: ['classification-consistent', 'classification-inconsistent', 'classification-elimination-cases'], partialCredit: 0.5 },
  // One picture in each case earns 0.5 twice and no interpretation credit.
  { assessment: 'u1-closing-task-elimination', omitted: ['classification-consistent', 'classification-inconsistent', 'classification-elimination-cases'], partialCredit: 1 },
  // The old stress case lost 7 - 3 = 4 points. Keep that loss and also test just below passing.
  { assessment: 'u1-closing-task-elimination', omitted: ['classification-consistent', 'classification-inconsistent', 'classification-elimination-cases'], partialCredit: 2 },
  { assessment: 'u1-closing-task-elimination', omitted: ['classification-consistent', 'classification-inconsistent', 'classification-elimination-cases'], partialCredit: 2.75 },
  // Clear the first column and explain the pivot and compatibility, without deriving the last equation.
  { assessment: 'u1-closing-task-elimination', omitted: ['classification-missing-pivot', 'classification-elimination-cases'], partialCredit: 0.75 },
  // Compute both products and verify B for s = 0 without comparing the products or excluding other values of s.
  { assessment: 'u2-closing-task-inverses', omitted: ['order-products', 'order-condition', 'order-construction', 'order-shapes'], partialCredit: 0.75 },
  // Stop at a diagonal left block without recovering the inverse, but check a separately computed inverse.
  { assessment: 'u2-closing-task-inverses', omitted: ['gauss-jordan-down', 'gauss-jordan-up', 'gauss-jordan-result'], partialCredit: 1 },
  { assessment: 'u2-closing-task-inverses', omitted: ['invert-pivot', 'invert-condition', 'invert-null-vector', 'invert-reason'], partialCredit: 0.75 },
  // State both entries and t = 5 without showing how any row and column produce an entry.
  { assessment: 'u2-closing-task-products', omitted: ['product-entry-ab', 'product-entry-ba', 'product-entry-backward'] },
  // Combine columns but never rows, or rows but never columns.
  { assessment: 'u2-closing-task-products', omitted: ['by-columns-combination', 'by-rows-combination', 'by-columns-construction', 'by-columns-reason'], partialCredit: 0.25 },
  // Factor the separate matrix and explain the impossible case, but give only one term of AB.
  { assessment: 'u2-closing-task-products', omitted: ['outer-terms', 'outer-sum'], partialCredit: 0.25 },
  // Form the sum of outer products without recognising when a matrix can be a single outer product.
  { assessment: 'u2-closing-task-products', omitted: ['outer-terms', 'outer-sum', 'outer-factor', 'outer-reason'], partialCredit: 0.75 },
  // Compute the square without showing how to obtain a zero upper right block in the new product.
  { assessment: 'u2-closing-task-products', omitted: ['blocks-square', 'blocks-values', 'blocks-backward'] },
  // Writing the formal product in the right order without a single concrete elimination matrix earns zero.
  { assessment: 'u3-closing-task-lu', omitted: ['elimination-multipliers', 'elimination-matrices', 'elimination-order', 'elimination-undo'] },
  // Verify (KB)C = I for K = (BC)^{-1} without establishing the reversed order of the inverse factors.
  { assessment: 'u3-closing-task-lu', omitted: ['inverse-reverse', 'inverse-check', 'inverse-backward-formula', 'inverse-backward-value'], partialCredit: 0.5 },
  { assessment: 'u3-closing-task-lu', omitted: ['lu-ldu'] },
  // Split off the pivot diagonal correctly but explicitly insist that A = DLU_1.
  { assessment: 'u3-closing-task-lu', omitted: ['lu-ldu'], partialCredit: 0.25 },
  { assessment: 'u3-closing-task-lu', omitted: ['lu-lower', 'lu-check', 'lu-ldu'], partialCredit: 1 },
  // Estimate both costs and the scaling time, but never compare the costs to explain reuse.
  { assessment: 'u3-closing-task-lu', omitted: ['cost-reuse'] },
  { assessment: 'u3-closing-task-lu', omitted: ['cost-matrix', 'cost-right-side', 'cost-scaling', 'cost-reuse'], partialCredit: 0.75 },
  // Compute the shapes and the entry of AB without applying either transpose rule.
  { assessment: 'u3-closing-task-permutations', omitted: ['transpose-entry', 'transpose-inverse', 'transpose-reason'], partialCredit: 0.25 },
  // Apply the transpose rule to a product without relating transposition to inversion.
  { assessment: 'u3-closing-task-permutations', omitted: ['transpose-shapes', 'transpose-entry', 'transpose-inverse', 'transpose-reason'], partialCredit: 0.75 },
  // Construct P and its inverse without showing how multiplication on the right orders the columns.
  { assessment: 'u3-closing-task-permutations', omitted: ['permutation-build', 'permutation-inverse', 'permutation-columns', 'permutation-count'], partialCredit: 0.5 },
  // State the factors but never relate a changed row of the permuted matrix to the upper factor.
  { assessment: 'u3-closing-task-permutations', omitted: ['palu-lower', 'palu-upper'], partialCredit: 0.25 },
  // Compute the Gram product and the parameter for diagonality without identifying mirrored entries or proving symmetry.
  { assessment: 'u3-closing-task-permutations', omitted: ['symmetric-entries', 'symmetric-proof'] },
  // Identify the mirror entries as well, but give no general symmetry argument.
  { assessment: 'u3-closing-task-permutations', omitted: ['symmetric-entries', 'symmetric-product', 'symmetric-diagonal', 'symmetric-proof'], partialCredit: 0.75 },
  // Check nonemptiness and closure under just one operation.
  { assessment: 'u4-closing-task-subspaces', omitted: ['space-proof'], partialCredit: 0.5 },
  // Solve the concrete intersection but give neither a general proof nor a counterexample for the union.
  { assessment: 'u4-closing-task-subspaces', omitted: ['subspace-intersection', 'subspace-union'] },
  // Prove closure for intersections or show how a union can fail closure, but never do both.
  { assessment: 'u4-closing-task-subspaces', omitted: ['subspace-intersection', 'subspace-line', 'subspace-union', 'subspace-construct', 'subspace-zero'], partialCredit: 1.75 },
  // Choose suitable columns and prove only that their span lies in the plane.
  { assessment: 'u4-closing-task-subspaces', omitted: ['column-construct'], partialCredit: 0.5 },
  { assessment: 'u4-closing-task-nullspace', omitted: ['nullspace-proof'] },
  // Prove necessity and exhibit an unreachable right-hand side, leaving sufficiency open.
  { assessment: 'u4-closing-task-nullspace', omitted: ['solvable-every'], partialCredit: 0.75 },
  // Verify the zero vector and closure under sums only.
  { assessment: 'u4-closing-task-nullspace', omitted: ['nullspace-proof'], partialCredit: 0.5 },
  // Identify both ambient spaces, justify the column plane and eliminate one unknown, leaving the full solution sets open.
  { assessment: 'u4-closing-task-nullspace', omitted: ['nullspace-line'], partialCredit: 0.75 },
  // Solve the original system completely but supply no construction or proof for D.
  { assessment: 'u4-closing-task-nullspace', omitted: ['nullspace-line', 'nullspace-backward', 'nullspace-construct'], partialCredit: 1.5 },
  { assessment: 'u5-closing-task-special-solutions', omitted: ['echelon-staircase'] },
  // Copy both directions and the correct general formula without deriving pivot coordinates or proving completeness.
  // The same ceiling applies to two correct individual calculations with no proof they span the kernel.
  { assessment: 'u5-closing-task-special-solutions', omitted: ['special-first', 'special-second', 'special-nullspace'], partialCredit: 1.25 },
  // Reduce U, read the nullspace from F and reconstruct the other reduced matrix.
  // With any one absent, credit R itself and up to 0.5 per remaining operation.
  { assessment: 'u5-closing-task-special-solutions', omitted: ['reduced-divide', 'reduced-r', 'reduced-nullspace', 'reduced-pivots', 'reduced-backward'], partialCredit: 1.75 },
  // Verify a solution family for a particular right-hand side, but establish only necessity for general b.
  { assessment: 'u5-closing-task-complete-solution', omitted: ['complete-condition', 'complete-family'], partialCredit: 0.75 },
  { assessment: 'u5-closing-task-complete-solution', omitted: ['rank-column'] },
  { assessment: 'u5-closing-task-complete-solution', omitted: ['rank-row'] },
  // Decide membership for individual vectors without deriving the solution family in both directions.
  { assessment: 'u5-closing-task-complete-solution', omitted: ['structure-solves', 'structure-all', 'structure-member', 'structure-nonmember'], partialCredit: 0.75 },
  // Criterion 2 of M9 for U6 (19 December 2026): each indispensable performance of both closing tasks, left out with
  // what a learner without it can still earn with the skill of another goal, stays below 17 of 20.
  // The reason from dimension for the fourth vector of item 1.
  // The same limit applies if the work shows dependence but never establishes independence by a trivial kernel.
  { assessment: 'u6-closing-task-independence', omitted: ['independence-dependent', 'independence-other', 'independence-four', 'independence-zero', 'independence-construct'], partialCredit: 0.25 },
  // The matrix check of $\mathbf{w}$, and the dimension theorem for $\mathbf{P}$ and for the two pairs.
  { assessment: 'u6-closing-task-independence', omitted: ['basis-plane', 'basis-outside', 'basis-complete', 'basis-properties', 'basis-choose'], partialCredit: 0.75 },
  // The rank for $\mathbf{P}$ and for the span, and a free variable for three vectors of $\mathbf{P}$ and for $\mathbf{V}$.
  { assessment: 'u6-closing-task-independence', omitted: ['dimension-plane', 'dimension-basis', 'dimension-three', 'dimension-span', 'dimension-counts'], partialCredit: 1 },
  // The cap of 0.25 without a chosen original pair or without its proof.
  { assessment: 'u6-closing-task-independence', omitted: ['colbasis-independent'], partialCredit: 0.25 },
  { assessment: 'u6-closing-task-independence', omitted: ['colbasis-spanning'], partialCredit: 0.25 },
  // The dimension by rank and nullity, $c$ and $d$ with the combination, and the construction of item 5.
  { assessment: 'u6-closing-task-four-subspaces', omitted: ['null-basis', 'null-dimension', 'null-other', 'null-backward', 'null-construct'], partialCredit: 0.75 },
  // The column basis, the invertible case and the refusal of the $4 \times 3$ matrix.
  { assessment: 'u6-closing-task-four-subspaces', omitted: ['four-spaces', 'four-colbasis', 'four-dimensions', 'four-backward', 'four-invertible', 'four-refuse'], partialCredit: 0.75 },
  // The same row space with the changed column space, and $t$ found by solving for the weights of the rows of $R$.
  { assessment: 'u6-closing-task-four-subspaces', omitted: ['row-reduce', 'row-same', 'row-combination', 'row-backward'], partialCredit: 0.5 },
  // Without the basis from $E$: 0.25 for $E$ itself and 0.5 for a kernel found another way; with an incomplete $E$: 0.75 for the tracked row.
  { assessment: 'u6-closing-task-four-subspaces', omitted: ['left-e', 'left-basis'], partialCredit: 0.75 },
  { assessment: 'u6-closing-task-four-subspaces', omitted: ['left-condition'], partialCredit: 0.75 },
  // Establish a basis of the trace-zero subspace without extending it to the full space.
  { assessment: 'u6b-closing-task-matrix-spaces', omitted: ['matrix-basis', 'matrix-extend'], partialCredit: 0.5 },
  { assessment: 'u6b-closing-task-matrix-spaces', omitted: ['sum-dimension', 'sum-diagonal'] },
  // Prove the dimension of the intersection without applying the dimension formula for the sums.
  { assessment: 'u6b-closing-task-matrix-spaces', omitted: ['sum-dimension', 'sum-diagonal'], partialCredit: 0.25 },
  // Find the rank-one factors and image directions but derive no nullspace condition.
  { assessment: 'u6b-closing-task-matrix-spaces', omitted: ['rank-backward', 'rank-spaces'], partialCredit: 0.5 },
  { assessment: 'u6b-closing-task-matrix-spaces', omitted: ['rank-split'], partialCredit: 0.25 },
  // Use the row relation to justify a single outer product without constructing the second summand.
  { assessment: 'u6b-closing-task-matrix-spaces', omitted: ['rank-split'], partialCredit: 0.5 },
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-matrix', 'inc-ground'] },
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-nullspace', 'inc-ground'] },
  // The quarter point is for the matrix or kernel. Independence after grounding is unproved.
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-matrix', 'inc-ground'], partialCredit: 0.25 },
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-nullspace', 'inc-ground'], partialCredit: 0.25 },
  // Show independence separately, but miss the directed row rule or the ungrounded kernel.
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-matrix', 'inc-ground', 'inc-backward'], partialCredit: 0.5 },
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-nullspace', 'inc-ground', 'inc-backward'], partialCredit: 0.5 },
  // Without that independent proof only the supported half of the potential calculation survives.
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-matrix', 'inc-ground', 'inc-backward'], partialCredit: 0.25 },
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-nullspace', 'inc-ground', 'inc-backward'], partialCredit: 0.25 },
  // Give the incidence matrix and its nullspace without explaining why grounding makes the four columns independent.
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-ground'] },
  // Older stress cases grant the other loop steps full credit even without the required weights.
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-backward', 'kcl-backward'] },
  { assessment: 'u6b-closing-task-graph', omitted: ['kcl-basis', 'kcl-backward'] },
  // Apply the shared limit when neither reverse calculation is shown.
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-backward', 'kcl-loops', 'kcl-basis', 'kcl-backward'], partialCredit: 0.25 },
  // Justify the loop-current basis but never recover its weights from the measured edges.
  { assessment: 'u6b-closing-task-graph', omitted: ['kcl-loops', 'kcl-basis', 'kcl-backward'], partialCredit: 0.25 },
  // Choose a spanning tree without ever relating the chosen edges to a row basis.
  { assessment: 'u6b-closing-task-graph', omitted: ['tree-choose'] },
  // Count both graphs and the new tree edges without explaining the increase in independent cycles.
  { assessment: 'u6b-closing-task-graph', omitted: ['tree-euler'], partialCredit: 0.5 },
  { assessment: 'u7-closing-task-orthogonality', omitted: ['orth-backward', 'orth-pythagoras', 'orth-difference', 'orth-unit', 'orth-zero'] },
  // Keep the length check for a stated k, the unit vector and the zero-vector argument, but omit both dot-product arguments.
  // The same ceiling applies to k from the dot product alone or the cross term without the test for the given pair.
  { assessment: 'u7-closing-task-orthogonality', omitted: ['orth-backward', 'orth-pythagoras', 'orth-difference', 'orth-unit', 'orth-zero'], partialCredit: 1 },
  // Test one pair and expand the general dot product, leaving the parameter-dependent pairs unchecked.
  { assessment: 'u7-closing-task-orthogonality', omitted: ['sub-backward'], partialCredit: 0.25 },
  { assessment: 'u7-closing-task-orthogonality', omitted: ['perp-row', 'perp-pairs'], partialCredit: 0.5 },
  { assessment: 'u7-closing-task-orthogonality', omitted: ['perp-left', 'perp-pairs'], partialCredit: 0.5 },
  { assessment: 'u7-closing-task-orthogonality', omitted: ['comp-basis'], partialCredit: 1.25 },
  { assessment: 'u7-closing-task-orthogonality', omitted: ['perp-row', 'perp-left', 'perp-pairs'], partialCredit: 2 },
  { assessment: 'u7-closing-task-projections', omitted: ['ata-backward', 'ata-reason', 'ata-rank', 'ata-wide', 'ata-sizes'] },
  // Find t = 3 from column dependence, do the product and norm work and solve the separate size question only.
  // The same ceiling applies if ranks are justified from the nullspaces in only one product order.
  { assessment: 'u7-closing-task-projections', omitted: ['ata-backward', 'ata-reason', 'ata-rank', 'ata-wide', 'ata-sizes'], partialCredit: 1.25 },
  // Stress both individual omissions even if an extra quarter point were allowed.
  { assessment: 'u7-closing-task-projections', omitted: ['line-error'], partialCredit: 0.25 },
  { assessment: 'u7-closing-task-projections', omitted: ['plane-error'], partialCredit: 0.25 },
  // Full credit for the other residual exhausts the shared limit.
  { assessment: 'u7-closing-task-projections', omitted: ['line-error'] },
  { assessment: 'u7-closing-task-projections', omitted: ['plane-error'] },
  // Both dot products vanish, but there is no justification of uniqueness.
  { assessment: 'u7-closing-task-projections', omitted: ['plane-normal', 'plane-error'], partialCredit: 1.5 },
  // Check only one projection, or test the plane residual against just one column.
  { assessment: 'u7-closing-task-projections', omitted: ['line-error', 'plane-error'], partialCredit: 3.5 },
  { assessment: 'u7-closing-task-projections', omitted: ['pmat-derive'], partialCredit: 0.75 },
  // No concrete matrix or application in either item, first with no work and then with a full general derivation.
  { assessment: 'u7-closing-task-projections', omitted: ['line-matrix', 'line-backward', 'line-properties', 'pmat-derive', 'pmat-build', 'pmat-action', 'pmat-complement', 'pmat-backward'] },
  { assessment: 'u7-closing-task-projections', omitted: ['line-matrix', 'line-backward', 'line-properties', 'pmat-derive', 'pmat-build', 'pmat-action', 'pmat-complement', 'pmat-backward'], partialCredit: 2.5 },
  // The two former closing tasks of least squares and Gram-Schmidt are three tasks with the same steps since the cut
  // into building blocks (17 December 2026); each trial follows its steps.
  { assessment: 'u8-closing-task-least-squares-trial', omitted: ['ls-split', 'ls-inequality', 'ls-minimum', 'ls-equality'] },
  // Establish the orthogonal split without proving the lower bound for arbitrary x.
  { assessment: 'u8-closing-task-least-squares-trial', omitted: ['ls-split', 'ls-inequality', 'ls-minimum', 'ls-equality'], partialCredit: 0.5 },
  { assessment: 'u8-closing-task-least-squares-trial', omitted: ['fit-sums'], partialCredit: 0.25 },
  // Calculate and interpret just one of the two residual checks.
  { assessment: 'u8-closing-task-least-squares-trial', omitted: ['fit-sums'], partialCredit: 0.5 },
  // Omit the inverse problem, then justify one data set without deriving the complete family.
  { assessment: 'u8-closing-task-least-squares-trial', omitted: ['fit-backward'] },
  { assessment: 'u8-closing-task-least-squares-trial', omitted: ['fit-backward'], partialCredit: 0.75 },
  { assessment: 'u8-closing-task-orthonormal-directions-trial', omitted: ['onp-column'], partialCredit: 0.5 },
  { assessment: 'u8-closing-task-orthonormal-directions-trial', omitted: ['onc-backward', 'onc-inverse', 'onc-weight'] },
  // Complete Q and compare lengths, but neither solve with its orthonormal columns nor extract the weight.
  { assessment: 'u8-closing-task-orthonormal-directions-trial', omitted: ['onc-inverse', 'onc-weight'], partialCredit: 0.25 },
  // Recover the weight as well. Without a solve using the columns, the three steps together earn at most 1.
  { assessment: 'u8-closing-task-orthonormal-directions-trial', omitted: ['onc-backward', 'onc-inverse', 'onc-weight'], partialCredit: 1 },
  // No work on the first column. Reading it off or stopping after the weights earns the 0.5 tested above.
  { assessment: 'u8-closing-task-orthonormal-directions-trial', omitted: ['onp-column'] },
  // First omit both the length check and the inverse problem, then keep the strongest incomplete response.
  { assessment: 'u8-closing-task-orthonormal-directions-trial', omitted: ['onp-length', 'onp-backward'] },
  { assessment: 'u8-closing-task-orthonormal-directions-trial', omitted: ['onp-length', 'onp-backward'], partialCredit: 0.5 },
  { assessment: 'u8-closing-task-gram-schmidt-trial', omitted: ['gs-second', 'gs-third', 'gs-unit'] },
  // Check and normalize stated remainders without deriving either one.
  { assessment: 'u8-closing-task-gram-schmidt-trial', omitted: ['gs-second', 'gs-third'], partialCredit: 0.5 },
  { assessment: 'u8-closing-task-gram-schmidt-trial', omitted: ['qr-r', 'qr-scale'], partialCredit: 0.25 },
  { assessment: 'u8-closing-task-gram-schmidt-trial', omitted: ['qr-derive', 'qr-least'], partialCredit: 0.5 },
  // Include all credit still available in each group when just one required part is missing.
  { assessment: 'u8-closing-task-gram-schmidt-trial', omitted: ['gs-second', 'gs-third', 'gs-unit'], partialCredit: 1 },
  { assessment: 'u8-closing-task-gram-schmidt-trial', omitted: ['qr-r', 'qr-scale'], partialCredit: 0.5 },
  { assessment: 'u8-closing-task-gram-schmidt-trial', omitted: ['qr-derive', 'qr-least'], partialCredit: 1.5 },
  // Extract both factors of two but leave the remaining row unsplit.
  { assessment: 'u9-closing-task-properties', omitted: ['prop-sum'], partialCredit: 0.25 },
  // Evaluate the first determinant and justify the second triangular form without evaluating it.
  { assessment: 'u9-closing-task-properties', omitted: ['elim-value'], partialCredit: 0.25 },
  // Use products and transposition without connecting inversion to the reciprocal determinant.
  { assessment: 'u9-closing-task-properties', omitted: ['prod-product', 'prod-inverse'], partialCredit: 0.5 },
  // Even granting full credit for a root without a sum, the earlier stress case must still fail.
  { assessment: 'u9-closing-task-properties', omitted: ['big-value'], partialCredit: 0.5 },
  // List all signed candidates but never form the sum. The root needs that same evidence.
  { assessment: 'u9-closing-task-properties', omitted: ['big-value', 'big-backward'], partialCredit: 0.5 },
  { assessment: 'u9-closing-task-cofactors', omitted: ['cof-value', 'cof-backward'] },
  { assessment: 'u9-closing-task-cofactors', omitted: ['inv-inverse'] },
  // Prove the off-diagonal case of the adjugate identity and check only one diagonal entry.
  { assessment: 'u9-closing-task-cofactors', omitted: ['inv-offdiag'], partialCredit: 0.25 },
  { assessment: 'u9-closing-task-cofactors', omitted: ['cramer-reason'] },
  { assessment: 'u9-closing-task-cofactors', omitted: ['cramer-x3', 'cramer-x1', 'cramer-backward', 'cramer-reason'], partialCredit: 0.75 },
  { assessment: 'u9-closing-task-cofactors', omitted: ['vol-box'] },
  // Compute the volume but omit both planar determinant calculations and the comparison of the two measures.
  { assessment: 'u9-closing-task-cofactors', omitted: ['vol-triangle', 'vol-backward', 'vol-box'], partialCredit: 0.5 },
  { assessment: 'part-2-exam', omitted: ['proj-eigen'], partialCredit: 0.25 },
  { assessment: 'part-2-exam', omitted: ['proj-inverse', 'proj-orthogonal', 'proj-reflection'] },
  // Justify the invertibility condition alone without constructing the inverse, orthogonal pairs or reflection.
  // Even a correct inverse alone leaves orthogonality and the action of the reflection unproved.
  { assessment: 'part-2-exam', omitted: ['proj-inverse', 'proj-orthogonal', 'proj-reflection'], partialCredit: 0.25 },
  // Stress test the split in isolation even if both neighbouring steps were awarded in full.
  { assessment: 'part-2-exam', omitted: ['rec-corner-split'], partialCredit: 0.25 },
  { assessment: 'part-2-exam', omitted: ['rec-corner', 'rec-corner-split', 'rec-corner-growth'] },
  // The three steps share a cap if any proof is absent. This includes a first-row spectral solution without
  // the last-row recurrence, a guessed formula, or a derivation without the argument about the growing mode.
  { assessment: 'part-2-exam', omitted: ['rec-corner', 'rec-corner-split', 'rec-corner-growth'], partialCredit: 0.25 },
  { assessment: 'part-2-exam', omitted: ['vol-height', 'vol-qr'] },
  { assessment: 'part-2-exam', omitted: ['vol-height', 'vol-qr'], partialCredit: 0.75 },
  // Use |det Q| = 1 for the square factor without establishing the area identity for rectangular G.
  { assessment: 'part-2-exam', omitted: ['vol-gram', 'vol-qr'], partialCredit: 0.5 },
  // Prove the area identity through QR and leave the entire spatial calculation blank.
  { assessment: 'part-2-exam', omitted: ['vol-gram', 'vol-height', 'vol-qr'], partialCredit: 0.5 },
  // Prove the area identity only. The area and height caps allow 0.5 + 0.75, counting vol-qr just once.
  { assessment: 'part-2-exam', omitted: ['vol-gram', 'vol-height', 'vol-qr'], partialCredit: 1.25 },
  // With neither QR link, the numerical Gram calculation earns only 0.25 alongside the 0.75 for height and check.
  { assessment: 'part-2-exam', omitted: ['vol-gram', 'vol-height', 'vol-qr'], partialCredit: 1 },
  // Only the volume link is proved. The three steps earn 0.25, 1.75 and 0.25, respectively.
  { assessment: 'part-2-exam', omitted: ['vol-gram', 'vol-height', 'vol-qr'], partialCredit: 2.25 },
  { assessment: 'part-3-exam', omitted: ['cmp-range'], partialCredit: 1 },
  { assessment: 'part-3-exam', omitted: ['cmp-range', 'cmp-pairs'] },
  // Establish the bound, but supply neither the attaining family nor the triangular witness.
  { assessment: 'part-3-exam', omitted: ['cmp-range', 'cmp-pairs'], partialCredit: 1 },
  { assessment: 'part-3-exam', omitted: ['run-criteria'], partialCredit: 0.75 },
  { assessment: 'part-3-exam', omitted: ['run-powers', 'run-criteria'], partialCredit: 0.75 },
  { assessment: 'part-3-exam', omitted: ['run-scale', 'run-criteria'] },
  { assessment: 'part-3-exam', omitted: ['run-scale', 'run-criteria'], partialCredit: 0.75 },
  // Stress test allowing full marks even for dependent work. The next two probes enforce the actual joint limits.
  { assessment: 'part-3-exam', omitted: ['bas-sigma'], partialCredit: 0.75 },
  // Use correct singular bases without distinguishing the two bases from one common change of basis.
  { assessment: 'part-3-exam', omitted: ['bas-none', 'bas-sigma', 'bas-similar', 'bas-inverse', 'bas-pinv'], partialCredit: 5 },
  // Derive the singular values and the action of the pseudoinverse without exhibiting any basis pair.
  { assessment: 'part-3-exam', omitted: ['bas-none', 'bas-sigma', 'bas-similar', 'bas-inverse', 'bas-pinv'], partialCredit: 2 },
  { assessment: 'part-3-exam', omitted: ['bas-pinv'] },
  { assessment: 'part-3-exam', omitted: ['bas-pinv'], partialCredit: 0.75 },
  { assessment: 'part-1-exam', omitted: ['rebuild-relations', 'rebuild-columns', 'rebuild-check'] },
  // Check a family of suitable third columns without selecting any concrete B.
  { assessment: 'part-1-exam', omitted: ['rebuild-choose'], partialCredit: 0.25 },
  // Verify a single matrix without establishing that its third column can vary.
  { assessment: 'part-1-exam', omitted: ['rebuild-choose'], partialCredit: 0.5 },
  // No general work, a checked inconsistency alone, then a derived general vector with just one implication.
  { assessment: 'part-1-exam', omitted: ['factor-general', 'factor-condition'] },
  { assessment: 'part-1-exam', omitted: ['factor-general', 'factor-condition'], partialCredit: 0.25 },
  { assessment: 'part-1-exam', omitted: ['factor-general', 'factor-condition'], partialCredit: 0.5 },
  // Without a concrete solution family through the factors the six steps on C and D keep at most 1.25 together.
  { assessment: 'part-1-exam', omitted: ['factor-reason', 'factor-special', 'factor-substitute', 'factor-complete', 'factor-general', 'factor-condition'], partialCredit: 1.25 },
  // Bare verdicts earn zero. One checked example alone and two partial checks each retain at most 1.5.
  { assessment: 'part-1-exam', omitted: ['judge-column', 'judge-four'] },
  { assessment: 'part-1-exam', omitted: ['judge-column', 'judge-four'], partialCredit: 1.5 },
  // Verify (e) and show equal column spaces in (b) without proving that the solution sets differ.
  { assessment: 'part-1-exam', omitted: ['judge-column', 'judge-four'], partialCredit: 2.25 },
  // A general construction can already prove (e). Test verdicts and partial checks with that construction absent too.
  { assessment: 'part-1-exam', omitted: ['judge-column', 'judge-four', 'judge-even'] },
  { assessment: 'part-1-exam', omitted: ['judge-column', 'judge-four', 'judge-even'], partialCredit: 1.5 },
  // Stress test the three size questions even with full marks for (b), including the shared points.
  { assessment: 'part-1-exam', omitted: ['judge-three', 'judge-four', 'judge-even'] },
  // Solve through the factors without establishing the reversible block row operation.
  { assessment: 'part-1-exam', omitted: ['factor-condition', 'factor-block', 'factor-block-special'], partialCredit: 0.75 },
  // Both counterexamples are verified, but the general rank and dimension argument is missing.
  { assessment: 'part-1-exam', omitted: ['judge-column', 'judge-product', 'judge-four'], partialCredit: 3 },
  // Add four to each eigenvalue without proving that the eigendirections persist.
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['shift-values', 'shift-vectors'] },
  // Verify only the image direction or only the kernel directions of the rank-one map.
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['eig-rank-u', 'eig-rank-plane'] },
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['char-poly'] },
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['char-poly', 'char-vectors'], partialCredit: 0.25 },
  // Neither invariant calculation is supplied. Then solve the independent pair without
  // establishing the missing entry from trace and determinant.
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['trace-pair', 'trace-backward'] },
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['trace-pair', 'trace-backward'], partialCredit: 0.25 },
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['shift-reason'], partialCredit: 0.25 },
  // Preserve the single-step stress case. The attainable maxima below also count evidence
  // in the rotation and decision steps: 0.5 + 0.25 + 0.25 or 0 + 0.25 + 0.5.
  { assessment: 'u10-closing-task-diagonalization', omitted: ['rep-geometric'], partialCredit: 0.25 },
  { assessment: 'u10-closing-task-diagonalization', omitted: ['rot-none', 'rep-geometric', 'diag-decide'], partialCredit: 1 },
  { assessment: 'u10-closing-task-diagonalization', omitted: ['rot-none', 'rep-geometric', 'diag-decide'], partialCredit: 0.75 },
  // Verify only one eigendirection and derive the powers independently.
  { assessment: 'u10-closing-task-diagonalization', omitted: ['diag-check'], partialCredit: 0.25 },
  // Keep the older isolated stress case. Both named omissions use the joint cap on all three steps.
  { assessment: 'u10-closing-task-diagonalization', omitted: ['pow-formula'], partialCredit: 0.25 },
  { assessment: 'u10-closing-task-diagonalization', omitted: ['pow-formula', 'pow-entry', 'pow-steady'] },
  // Show only the scalar powers, or derive the matrix but omit the surviving mode at the positive boundary.
  { assessment: 'u10-closing-task-diagonalization', omitted: ['pow-formula', 'pow-entry', 'pow-steady'], partialCredit: 0.25 },
  { assessment: 'u10-closing-task-diagonalization', omitted: ['de-formula'], partialCredit: 0.25 },
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['shift-pair', 'shift-reason'] },
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['shift-pair', 'shift-reason'], partialCredit: 0.25 },
  { assessment: 'u11-closing-task-markov', omitted: ['chain-uk'] },
  { assessment: 'u11-closing-task-differential-equations', omitted: ['exp-rate', 'exp-backward'] },
  // Read C = -4 from the initial value alone without relating either derivative to the rate.
  // Differentiating the sum alone or doing only the reverse calculation has the same ceiling.
  { assessment: 'u11-closing-task-differential-equations', omitted: ['exp-rate', 'exp-backward'], partialCredit: 0.25 },
  // The solution and the line criterion now share the cap. The single-step case in b7a1d39a78
  // kept 0.25 for setup and the full 0.25 for the line. Both are still attainable together.
  { assessment: 'u11-closing-task-differential-equations', omitted: ['sys-solution', 'sys-line'], partialCredit: 0.5 },
  // A complete solution with no justified line earns only the first share. Neither proof earns zero.
  { assessment: 'u11-closing-task-differential-equations', omitted: ['sys-solution', 'sys-line'], partialCredit: 0.25 },
  { assessment: 'u11-closing-task-differential-equations', omitted: ['sys-solution', 'sys-line'] },
  { assessment: 'u11-closing-task-differential-equations', omitted: ['mexp-build'], partialCredit: 0.5 },
  { assessment: 'u11-closing-task-differential-equations', omitted: ['mexp-derive', 'mexp-build', 'mexp-eigen'] },
  { assessment: 'u11-closing-task-differential-equations', omitted: ['ode-solution'], partialCredit: 0.25 },
  { assessment: 'u11-closing-task-differential-equations', omitted: ['ode-system', 'ode-eigen', 'ode-solution'] },
  { assessment: 'u11-closing-task-markov', omitted: ['markov-size'], partialCredit: 0.5 },
  // Obtain the stationary ratio but never turn it into absolute counts.
  { assessment: 'u11-closing-task-markov', omitted: ['chain-balance'], partialCredit: 0.25 },
  { assessment: 'u11-closing-task-markov', omitted: ['chain-uk'], partialCredit: 1.25 },
  // Exhibit both bases for a scalar matrix without ruling out distinct eigenvalues.
  { assessment: 'u12-closing-task-symmetric', omitted: ['sym-perp'], partialCredit: 0.5 },
  { assessment: 'u12-closing-task-symmetric', omitted: ['sym-real', 'sym-perp', 'sym-repeat'] },
  { assessment: 'u12-closing-task-symmetric', omitted: ['spec-pieces'], partialCredit: 0.5 },
  { assessment: 'u12-closing-task-symmetric', omitted: ['piv-between'], partialCredit: 0.25 },
  { assessment: 'u12-closing-task-symmetric', omitted: ['piv-count', 'piv-shift', 'piv-between'] },
  { assessment: 'u12-closing-task-positive-definite', omitted: ['pd-three'], partialCredit: 0.25 },
  { assessment: 'u12-closing-task-positive-definite', omitted: ['pd-three', 'pd-energy', 'pd-border-pair'] },
  // Establish a trivial common kernel without relating it to positive definiteness.
  { assessment: 'u12-closing-task-positive-definite', omitted: ['build-two'], partialCredit: 0.25 },
  { assessment: 'u12-closing-task-positive-definite', omitted: ['build-ata', 'build-shift', 'build-two'] },
  { assessment: 'u12-closing-task-positive-definite', omitted: ['ell-axes'], partialCredit: 0.5 },
  { assessment: 'u12-closing-task-positive-definite', omitted: ['ell-axes', 'ell-ends', 'ell-scale'] },
  { assessment: 'u12-closing-task-positive-definite', omitted: ['ell-backward'], partialCredit: 0.25 },
  // Check PM = MR without establishing that M is invertible.
  { assessment: 'u13-closing-task-similar', omitted: ['sim-connect', 'sim-check'], partialCredit: 0.5 },
  { assessment: 'u13-closing-task-similar', omitted: ['sim-connect', 'sim-check'] },
  // Even two complete cases of different types leave the third rank unproved.
  // A correct comparison conditional on the three stated patterns still earns jor-similar.
  { assessment: 'u13-closing-task-similar', omitted: ['jor-blocks'], partialCredit: 0.25 },
  { assessment: 'u13-closing-task-similar', omitted: ['jor-blocks', 'jor-similar'] },
  { assessment: 'u13-closing-task-similar', omitted: ['jor-chain', 'jor-check'], partialCredit: 0.5 },
  { assessment: 'u13-closing-task-similar', omitted: ['jor-chain', 'jor-check'] },
  { assessment: 'u13-closing-task-svd', omitted: ['sv-factor'], partialCredit: 0.25 },
  { assessment: 'u13-closing-task-svd', omitted: ['sv-sigma', 'sv-u', 'sv-factor'] },
  // Two numerical decompositions alone leave the freedom to choose a nullspace basis unproved.
  { assessment: 'u13-closing-task-svd', omitted: ['fs-shapes'], partialCredit: 0.25 },
  { assessment: 'u13-closing-task-svd', omitted: ['fs-rank-one', 'fs-complete', 'fs-shapes'] },
  { assessment: 'u13-closing-task-svd', omitted: ['fs-build'], partialCredit: 0.25 },
  { assessment: 'u13-closing-task-svd', omitted: ['fs-build', 'fs-free'] },
  { assessment: 'u14-closing-task-transformations', omitted: ['lin-linear'], partialCredit: 0.75 },
  { assessment: 'u14-closing-task-transformations', omitted: ['lin-linear', 'lin-product', 'lin-zero', 'lin-det'], partialCredit: 0.75 },
  { assessment: 'u14-closing-task-transformations', omitted: ['lin-standard'], partialCredit: 0.75 },
  // The earlier stress test grants output credit. A bare matrix cannot also earn credit for the derivation.
  { assessment: 'u14-closing-task-transformations', omitted: ['mat-matrix'], partialCredit: 0.75 },
  { assessment: 'u14-closing-task-transformations', omitted: ['mat-matrix', 'mat-outputs'], partialCredit: 0.75 },
  { assessment: 'u14-closing-task-transformations', omitted: ['mat-new'], partialCredit: 0.75 },
  // Keep the earlier single-step bounds and test each full group of dependent steps.
  { assessment: 'u14-closing-task-transformations', omitted: ['lin-standard', 'lin-coords', 'lin-value', 'lin-consistent', 'lin-possible'], partialCredit: 1.75 },
  { assessment: 'u14-closing-task-transformations', omitted: ['mat-matrix', 'mat-outputs', 'mat-use', 'mat-null', 'mat-compose'], partialCredit: 1.75 },
  { assessment: 'u14-closing-task-transformations', omitted: ['mat-new', 'mat-image', 'mat-similar', 'mat-eigen', 'mat-backward', 'mat-bases'], partialCredit: 2 },
  // Compression and the pseudoinverse are two building blocks since 18 December 2026; the pseudoinverse task keeps
  // its ID and short key, compression has its own task.
  { assessment: 'u14-closing-task-compression', omitted: ['comp-orth-keep'], partialCredit: 0.25 },
  { assessment: 'u14-closing-task-compression', omitted: ['comp-single'], partialCredit: 0.25 },
  // Expand the nonorthogonal cross term without explaining why the orthogonal pair has none.
  { assessment: 'u14-closing-task-compression', omitted: ['comp-single', 'comp-why'], partialCredit: 1.25 },
  { assessment: 'u14-closing-task-compression', omitted: ['comp-pair', 'comp-single'] },
  { assessment: 'u14-closing-task-compression', omitted: ['comp-coeffs', 'comp-pieces', 'comp-pair', 'comp-size', 'comp-single', 'comp-closest', 'comp-why'] },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-left'], partialCredit: 0.25 },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-right'], partialCredit: 0.25 },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-solve', 'pinv-shortest'] },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-solve'], partialCredit: 0.5 },
  // The general operator earns 1.5. A calculation for the given data adds 0.5 when the proof of minimality is missing.
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-matrix', 'pinv-solve'], partialCredit: 2 },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-matrix', 'pinv-solve'], partialCredit: 0.5 },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-left', 'pinv-other'] },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-right', 'pinv-row'] },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-matrix', 'pinv-solve', 'pinv-diag'] },
  // Find the shortest fit for the given data without deriving the action of the pseudoinverse on arbitrary data.
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-matrix', 'pinv-solve', 'pinv-diag'], partialCredit: 0.5 },
  // Find both nonreal eigenvalues of R but no justified eigenvector for either one.
  { assessment: 'u15-closing-task-complex', omitted: ['cv-eigen'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-complex', omitted: ['un-inverse'] },
  { assessment: 'u15-closing-task-complex', omitted: ['cn-divide', 'cn-roots-why'] },
  { assessment: 'u15-closing-task-complex', omitted: ['cv-orth', 'cv-backward'] },
  { assessment: 'u15-closing-task-complex', omitted: ['he-orth'] },
  { assessment: 'u15-closing-task-fourier', omitted: ['fm-coeff'] },
  // Check the six generated roots without showing that the list is exhaustive.
  { assessment: 'u15-closing-task-complex', omitted: ['cn-roots-why'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-complex', omitted: ['un-inverse'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-complex', omitted: ['he-orth'], partialCredit: 0.5 },
  // Give only the lengths, with no concrete mixed inner product.
  { assessment: 'u15-closing-task-complex', omitted: ['cv-orth', 'cv-backward'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-fourier', omitted: ['fs-closest'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-fourier', omitted: ['fm-general'], partialCredit: 0.25 },
  // Use the inverse formula for the measurements without deriving it.
  { assessment: 'u15-closing-task-fourier', omitted: ['fm-coeff'], partialCredit: 0.25 },
  // Apply the twiddle factors before the two F3 products and stop before evaluating either product.
  { assessment: 'u15-closing-task-fourier', omitted: ['fft-combine'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-fourier', omitted: ['fft-split', 'fft-combine'] },
  { assessment: 'u15-closing-task-fourier', omitted: ['fs-norm', 'fs-distance', 'fs-backward', 'fs-built', 'fs-closest'], partialCredit: 0.25 },
]
// The trial above for a missing solution family stands for the cap in `factor-complete`. The Part I exam is the only
// closing task of solving through an invertible factor.
const factorFamily = goal('part-1-exam').examData!.scoring.steps.find(step => step.id === 'factor-complete')!
assert.match(factorFamily.description, /die sechs Schritte zu \$C\$ und \$D\$ in Teilaufgabe 2 zusammen höchstens 1,25 Punkte/)
assert.match(factorFamily.descriptionEn, /the six steps on \$C\$ and \$D\$ in item 2 together earn at most 1\.25 points/)

// In a real U12 attempt the general formula received extra credit for E even though E was absent.
const ellipseRules = goal('u12-closing-task-positive-definite').examData!.scoring.steps
const numericalAxes = ellipseRules.find(step => step.id === 'ell-axes')!
const generalAxes = ellipseRules.find(step => step.id === 'ell-reason')!
assert.match(numericalAxes.description, /Ohne eine Anwendung auf die gegebene Matrix erhält dieses Kriterium null Punkte/)
assert.match(numericalAxes.descriptionEn, /Without an application to the given matrix, this criterion earns zero/)
assert.match(numericalAxes.description, /an jeder Stelle der Abgabe/)
assert.match(numericalAxes.descriptionEn, /anywhere in the submission/)
assert.match(generalAxes.description, /allgemeine Beziehung zwischen Eigenwert und Halbachsenlänge/)
assert.match(generalAxes.descriptionEn, /general relation between eigenvalue and semiaxis length/)

// Keep all general R work and assume E endpoints and rescaling are absent in both cases.
const omittedEllipse = ['ell-axes', 'ell-ends', 'ell-scale']
const restOfPaper = ellipseRules.filter(step => !omittedEllipse.includes(step.id))
  .reduce((sum, step) => sum + step.points, 0)
assert.equal(restOfPaper, 15.75, 'a general formula for R cannot supply an application to E')
assert.equal(restOfPaper + 0.5, 16.25, 'computed eigenvalues of E under 3b can earn concrete partial credit')

for (const trial of omissionTrials) {
  const scoring = goal(trial.assessment).examData?.scoring
  assert.ok(scoring, trial.assessment)
  const omitted = scoring.steps.filter(step => trial.omitted.includes(step.id))
  assert.equal(omitted.length, trial.omitted.length, trial.assessment)
  const lostPoints = omitted.reduce((total, step) => total + step.points, 0) - (trial.partialCredit ?? 0)
  assert.ok(scoring.maxPoints - lostPoints < scoring.passingPoints,
    [trial.assessment, ...trial.omitted].join(' '))
}

/** Whether one goal requires another directly or transitively. */
const reaches = (from: string, to: string) => {
  const byId = new Map(course.goals.map(entry => [entry.id, entry]))
  const seen = new Set<string>(), pending = [...goal(from).requires ?? []]
  while (pending.length) {
    const next = pending.pop()!
    if (seen.has(next)) continue
    seen.add(next)
    pending.push(...byId.get(next)?.requires ?? [])
  }
  return seen.has(goal(to).id)
}
const compression = goal('u14-signal-compression')
const fourierSeries = goal('u15-fourier-series').id
assert.deepEqual(new Set(goal('u11-solve-system').requires),
  new Set([goal('u11-exponential').id, goal('u10-diagonalization').id]),
  'continuous initial-value problems use scalar differentiation and an eigenbasis')
assert.deepEqual(new Set(goal('u11-markov-steady-state').requires),
  new Set([goal('u11-markov-matrices').id, goal('u10-difference-equations').id]),
  'Markov trajectories retain the discrete initial-value method')
assert.deepEqual(new Set(goal('part-3-long-run').requires), new Set([goal('u11-solve-system').id, goal('u15-fourier-matrix').id,
  goal('u13-similar-matrices').id, goal('u10-difference-equations').id]),
  "complex eigenvalues need Euler's formula, which the goal on the Fourier matrix states")
assert.ok(reaches('part-3-long-run', 'u10-powers'), 'the integrated long-run comparison uses discrete matrix powers')
assert.deepEqual(goal('u12-symmetric-eigenvalues').requires, [goal('u10-trace-determinant').id],
  'the symmetric eigenspace argument starts from characteristic roots, trace and shifted kernels')
assert.deepEqual(goal('u12-positive-definite').requires, [goal('u12-pivot-signs').id],
  'the energy test uses pivot signs')
assert.deepEqual(goal('u12-positive-definite-construction').requires, [goal('u12-positive-definite').id],
  'the construction of positive definite matrices starts from the tests')
assert.deepEqual(new Set(goal('u13-singular-values').requires),
  new Set([goal('u12-spectral-theorem').id, goal('u12-positive-definite-construction').id]),
  'an orthonormal eigenbasis of the Gram matrix supplies the singular directions')
assert.deepEqual(goal('part-3-eigenvalues-singular-values').requires, [goal('u13-svd-four-subspaces').id])
assert.ok(reaches('part-3-eigenvalues-singular-values', 'u10-shift'),
  'the integrated spectral comparison shifts eigenvalues when adding a scalar multiple of the identity')
assert.deepEqual(goal('u15-fourier-matrix').requires, [goal('u15-complex-vectors').id],
  'the discrete Fourier matrix can be learned before continuous Fourier projection')
assert.deepEqual(new Set(goal('u15-closing-task-fourier').requires),
  new Set([fourierSeries, goal('u15-fast-fourier-transform').id]),
  'the Fourier assessment requires both the continuous and the discrete work')
const matrix = goal('u14-transformation-matrix')
assert.deepEqual(goal('u14-closing-task-transformations').examData?.coveredGoalIds,
  [goal('u14-linear-transformations').id, matrix.id])
const compressionTask = goal('u14-closing-task-compression')
assert.deepEqual(compressionTask.examData?.coveredGoalIds, [compression.id])
assert.deepEqual(goal('u14-closing-task-compression-pseudoinverse').examData?.coveredGoalIds, [goal('u14-pseudoinverse').id],
  'the pseudoinverse task keeps its ID and examines only the pseudoinverse')
assert.deepEqual(course.goals.filter(entry => entry.examData?.coveredGoalIds.includes(compression.id)).map(entry => entry.id),
  [compressionTask.id], 'only the reconstruction assessment directly examines compression')
assert.ok(!course.goals.some(entry => entry.id === 'dc67c3b4-cfb4-5534-b813-88d34efac40e'),
  'the former assessment identity is retired from the current course')

assert.equal(course.programUnits, undefined, 'the course declares its units on its clusters (step S2)')
assert.equal((course as { goalPlacements?: unknown }).goalPlacements, undefined)
const units = clusterIds(course)
assert.equal(units.length, 42, 'the course has 42 units: the course, its three parts and 38 building blocks')
const names = { map: mapNames(course, units), de: await bookNames(course, 'de'), en: await bookNames(course, 'en') }
assert.equal(names.de.pages, names.en.pages, 'both goal-book editions have the same pages')
// The names: every unit is named by its cluster's title, in the map and in both books, and has its chapter.
const titles = new Map(course.goals.map(goal => [goal.id, goal]))
assert.deepEqual(Object.keys(names.map).sort(), units.map(id => `board:${id}`).sort(), 'every unit has its map board')
for (const [name, title] of Object.entries(names.map)) {
  const cluster = titles.get(name.slice('board:'.length))!
  assert.equal(title, cluster.titleEn ?? cluster.title, `${name}: the English map names the unit by its cluster`)
}
for (const [language, book] of [['de', names.de], ['en', names.en]] as const) {
  assert.deepEqual(Object.keys(book.names).sort(), units.map(id => `unit:${id}`).sort(), `every unit has its ${language} chapter`)
  for (const [chapter, label] of Object.entries(book.names)) {
    const cluster = titles.get(String(chapter).slice('unit:'.length))!
    assert.equal(label, language === 'en' ? cluster.titleEn ?? cluster.title : cluster.title, `${chapter}: the ${language} chapter is named by its cluster`)
  }
}
// The units are named by their content, without the former numbers U0 to U15.
for (const id of units) {
  const cluster = titles.get(id)!
  assert.doesNotMatch(`${cluster.title} ${cluster.titleEn}`, /\bU(?:\d+b?)\b/u, `${id}: the unit's name carries no former unit number`)
}
console.log(`Linear Algebra units on their clusters: ${units.length} map boards and both goal-book editions `
  + `(${names.de.pages} pages each) name every unit by its cluster.`)
