// SPDX-License-Identifier: Apache-2.0
/**
 * Golden comparison of step S2 (Product Owner decision of 1 December 2026,
 * docs/dev/course-units-on-clusters-concept-2026-12-01.md): the Linear Algebra course read from its units on their
 * catalog clusters gives the learner map and both goal-book editions it gave in the old form.
 *
 *   cd app && npx tsx scripts/testLinearAlgebraUnitsOnClusters.ts            # compare with the snapshot
 *   cd app && npx tsx scripts/testLinearAlgebraUnitsOnClusters.ts --write    # write the snapshot
 *
 * The snapshot (fixtures/linear-algebra-units-before-s2.json) was written from the course in the old form, before
 * its conversion by convertLinearAlgebraUnitsToClusters.ts. It holds, per unit by its cluster ID, every board of the
 * map (hierarchy, order, openings, arrows, paths) and every chapter and page of the German and the English goal book
 * (order, introductions, practice material). A unit's key and name are the only things that may change: the key
 * names the cluster, the name is the cluster's title with its number, and chapter anchors move from `unit:u0` to
 * `unit:<cluster ID>`. After a deliberate change of the map or the book, `--write` takes the snapshot from the
 * current form.
 */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { UiGoal } from '../src/goalTypes'
import { withCatalogLearningUnits } from '../src/utils/catalogLearningUnits'
import { buildLearnerUnitMapProjection, type LearnerUnitMapFixture } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { deriveLearnerUnitMapPreview, learnerUnitMapSubjectIds } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { buildGoalBookUnitChaptersModel, type GoalBookUnitChaptersModel } from './goalBookModel'
import { convertCourseUnitsToClusters, type OldFormCourse } from './lib/courseUnitsOnClusters'
import { reviewCandidateCourseQa } from './testGoalBookUnitChaptersModel'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const COURSE_PATH = 'curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json'
const SNAPSHOT_PATH = 'app/scripts/fixtures/linear-algebra-units-before-s2.json'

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

/** Each unit's cluster ID: the old form's unit IDs through their atom sets, the new form's IDs as they are. */
const clusterIds = (course: Course): Map<string, string> => course.programUnits
  ? convertCourseUnitsToClusters(course as unknown as OldFormCourse).clusterOf
  : new Map(course.goals.filter(goal => goal.learningUnit).map(goal => [goal.id, goal.id]))

/** The learner map in English, every unit board named `board:<cluster ID>`, without unit names. */
const mapShape = (course: Course, clusterOf: Map<string, string>) => {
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
  const renames = [...clusterOf].map(([unitId, clusterId]) => {
    const entry = fixture.unitEntryIds[`learning-unit:${course.landscapeId}:${unitId}`]
    assert(entry, `unit ${unitId} has its board`)
    return [entry, `board:${clusterId}`, fixture.entries[entry].title] as const
  }).sort((left, right) => right[0].length - left[0].length)
  const rename = (value: string) => renames.reduce((text, [entry, name]) =>
    text.replace(new RegExp(`${entry.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}(?![A-Za-z0-9_-])`, 'gu'), name), value)
  const walk = (value: unknown): unknown => typeof value === 'string' ? rename(value)
    : Array.isArray(value) ? value.map(walk)
      : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value)
        .filter(([, entry]) => typeof entry !== 'function').map(([key, entry]) => [rename(key), walk(entry)])) : value
  const { unitEntryIds: _keys, ...rest } = fixture
  void _keys
  const shape = walk(rest) as { entries: Record<string, { kind?: string; title?: string }> }
  for (const entry of Object.values(shape.entries)) if (entry.kind === 'unit') delete entry.title
  return { shape, names: Object.fromEntries(renames.map(([, name, title]) => [name, title])) }
}

/** A goal-book edition: chapters by `unit:<cluster ID>` and pages, without the chapter labels. */
const bookShape = async (course: Course, clusterOf: Map<string, string>, language: 'de' | 'en') => {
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
  const chapterOf = new Map([...clusterOf].map(([unitId, clusterId]) => [`unit:${unitId}`, `unit:${clusterId}`]))
  const chapter = (id: string | null) => id === null ? null : chapterOf.get(id) ?? id
  return {
    shape: {
      chapters: model.chapters.map(entry => ({ chapterId: chapter(entry.chapterId), parentChapterId: chapter(entry.parentChapterId),
        order: entry.order, treeOrder: entry.treeOrder, goalIds: entry.goalIds, pageNumbers: entry.pageNumbers,
        promise: entry.introduction.promise, opening: entry.introduction.opening?.goalId ?? null,
        practiceMaterial: entry.introduction.practiceMaterial.map(({ url, title }) => [url, title]) })),
      pages: model.pages.map(page => ({ pageNumber: page.pageNumber, goalId: page.goalId, title: page.title, anchor: page.anchor,
        chapterIds: page.chapterIds.map(id => chapter(id)) })),
      excluded: model.excludedTargetGoals,
    },
    names: Object.fromEntries(model.chapters.map(entry => [chapter(entry.chapterId), entry.label])),
  }
}

const shapeOf = async (course: Course) => {
  const clusterOf = clusterIds(course)
  assert.equal(clusterOf.size, 21, 'the course has 21 units')
  const map = mapShape(course, clusterOf)
  const de = await bookShape(course, clusterOf, 'de'), en = await bookShape(course, clusterOf, 'en')
  return { shape: { map: map.shape, books: { de: de.shape, en: en.shape } }, names: { map: map.names, de: de.names, en: en.names } }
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
}
// A passing total must require concrete work on these independent performances.
// Give full credit for every unlisted step, including unrelated transfer answers.
const omissionTrials: Array<{
  assessment: string
  omitted: string[]
  partialCredit?: number
}> = [
  { assessment: 'u1-closing-task', omitted: ['product-row-setup', 'product-row-values', 'product-method-check'] },
  { assessment: 'u1-closing-task', omitted: ['product-column-setup', 'product-column-values', 'product-method-check'] },
  { assessment: 'u1-closing-task-elimination', omitted: ['substitution-middle', 'substitution-top', 'substitution-arithmetic', 'substitution-vector'] },
  { assessment: 'u1-closing-task-elimination', omitted: ['classification-consistent'], partialCredit: 0.25 },
  { assessment: 'u1-closing-task-elimination', omitted: ['classification-inconsistent'], partialCredit: 0.25 },
  { assessment: 'u1-closing-task-elimination', omitted: ['classification-consistent', 'classification-inconsistent'], partialCredit: 3 },
  { assessment: 'u3-closing-task-lu', omitted: ['lu-ldu'] },
  { assessment: 'u3-closing-task-lu', omitted: ['lu-lower', 'lu-check', 'lu-ldu'], partialCredit: 1 },
  { assessment: 'u4-closing-task-nullspace', omitted: ['nullspace-proof'] },
  { assessment: 'u6b-closing-task-matrix-spaces', omitted: ['matrix-basis', 'matrix-extend'], partialCredit: 0.5 },
  { assessment: 'u6b-closing-task-matrix-spaces', omitted: ['sum-dimension', 'sum-diagonal'] },
  { assessment: 'u6b-closing-task-matrix-spaces', omitted: ['rank-backward', 'rank-spaces'], partialCredit: 0.5 },
  { assessment: 'u6b-closing-task-matrix-spaces', omitted: ['rank-split'], partialCredit: 0.25 },
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-matrix', 'inc-ground'] },
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-nullspace', 'inc-ground'] },
  { assessment: 'u6b-closing-task-graph', omitted: ['inc-backward', 'kcl-backward'] },
  { assessment: 'u6b-closing-task-graph', omitted: ['kcl-basis', 'kcl-backward'] },
  { assessment: 'u6b-closing-task-graph', omitted: ['kcl-loops', 'kcl-basis', 'kcl-backward'], partialCredit: 0.25 },
  { assessment: 'u6b-closing-task-graph', omitted: ['tree-choose'] },
  { assessment: 'u6b-closing-task-graph', omitted: ['tree-euler'], partialCredit: 0.5 },
  { assessment: 'u7-closing-task-orthogonality', omitted: ['orth-backward', 'orth-pythagoras', 'orth-difference', 'orth-unit', 'orth-zero'] },
  { assessment: 'u7-closing-task-orthogonality', omitted: ['sub-backward'], partialCredit: 0.25 },
  { assessment: 'u7-closing-task-orthogonality', omitted: ['perp-row', 'perp-pairs'], partialCredit: 0.5 },
  { assessment: 'u7-closing-task-orthogonality', omitted: ['perp-left', 'perp-pairs'], partialCredit: 0.5 },
  { assessment: 'u7-closing-task-orthogonality', omitted: ['comp-basis'], partialCredit: 1.25 },
  { assessment: 'u7-closing-task-projections', omitted: ['ata-backward', 'ata-reason', 'ata-rank', 'ata-wide', 'ata-sizes'] },
  { assessment: 'u7-closing-task-projections', omitted: ['line-error'], partialCredit: 0.25 },
  { assessment: 'u7-closing-task-projections', omitted: ['plane-error'], partialCredit: 0.25 },
  { assessment: 'u7-closing-task-projections', omitted: ['line-error', 'plane-error'], partialCredit: 3.5 },
  { assessment: 'u7-closing-task-projections', omitted: ['pmat-derive'], partialCredit: 0.75 },
  { assessment: 'u8-closing-task-least-squares', omitted: ['ls-split', 'ls-inequality', 'ls-minimum', 'ls-equality'] },
  { assessment: 'u8-closing-task-least-squares', omitted: ['fit-sums'], partialCredit: 0.25 },
  { assessment: 'u8-closing-task-least-squares', omitted: ['onp-column'], partialCredit: 0.5 },
  { assessment: 'u8-closing-task-gram-schmidt', omitted: ['onc-backward', 'onc-inverse', 'onc-weight'] },
  { assessment: 'u8-closing-task-gram-schmidt', omitted: ['gs-second', 'gs-third', 'gs-unit'] },
  { assessment: 'u8-closing-task-gram-schmidt', omitted: ['qr-r', 'qr-scale'], partialCredit: 0.25 },
  { assessment: 'u8-closing-task-gram-schmidt', omitted: ['qr-derive', 'qr-least'], partialCredit: 0.5 },
  { assessment: 'u9-closing-task-properties', omitted: ['prop-sum'], partialCredit: 0.25 },
  { assessment: 'u9-closing-task-properties', omitted: ['elim-value'], partialCredit: 0.25 },
  { assessment: 'u9-closing-task-properties', omitted: ['prod-product', 'prod-inverse'], partialCredit: 0.5 },
  { assessment: 'u9-closing-task-properties', omitted: ['big-value'], partialCredit: 0.5 },
  { assessment: 'u9-closing-task-cofactors', omitted: ['cof-value', 'cof-backward'] },
  { assessment: 'u9-closing-task-cofactors', omitted: ['inv-inverse'] },
  { assessment: 'u9-closing-task-cofactors', omitted: ['inv-offdiag'], partialCredit: 0.25 },
  { assessment: 'u9-closing-task-cofactors', omitted: ['cramer-reason'] },
  { assessment: 'u9-closing-task-cofactors', omitted: ['cramer-x3', 'cramer-x1', 'cramer-backward', 'cramer-reason'], partialCredit: 0.75 },
  { assessment: 'u9-closing-task-cofactors', omitted: ['vol-box'] },
  { assessment: 'part-2-exam', omitted: ['proj-eigen'], partialCredit: 0.25 },
  { assessment: 'part-2-exam', omitted: ['proj-inverse', 'proj-orthogonal', 'proj-reflection'] },
  { assessment: 'part-2-exam', omitted: ['rec-corner-split'], partialCredit: 0.25 },
  { assessment: 'part-2-exam', omitted: ['rec-corner', 'rec-corner-split', 'rec-corner-growth'] },
  { assessment: 'part-2-exam', omitted: ['vol-height', 'vol-qr'] },
  { assessment: 'part-2-exam', omitted: ['vol-height', 'vol-qr'], partialCredit: 0.75 },
  { assessment: 'part-2-exam', omitted: ['vol-gram', 'vol-qr'], partialCredit: 0.5 },
  { assessment: 'part-3-exam', omitted: ['cmp-range'], partialCredit: 1 },
  { assessment: 'part-3-exam', omitted: ['cmp-range', 'cmp-pairs'] },
  { assessment: 'part-3-exam', omitted: ['run-criteria'], partialCredit: 0.75 },
  { assessment: 'part-3-exam', omitted: ['run-powers', 'run-criteria'], partialCredit: 0.75 },
  { assessment: 'part-3-exam', omitted: ['run-scale', 'run-criteria'] },
  { assessment: 'part-3-exam', omitted: ['bas-sigma'], partialCredit: 0.75 },
  { assessment: 'part-3-exam', omitted: ['bas-pinv'] },
  { assessment: 'part-3-exam', omitted: ['bas-pinv'], partialCredit: 0.75 },
  { assessment: 'part-1-exam', omitted: ['rebuild-relations', 'rebuild-columns', 'rebuild-check'] },
  { assessment: 'part-1-exam', omitted: ['rebuild-choose'], partialCredit: 0.5 },
  { assessment: 'part-1-exam', omitted: ['factor-general', 'factor-condition'], partialCredit: 0.25 },
  { assessment: 'part-1-exam', omitted: ['judge-column', 'judge-four'], partialCredit: 1.5 },
  { assessment: 'part-1-exam', omitted: ['judge-three', 'judge-four', 'judge-even'] },
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['shift-values', 'shift-vectors'] },
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['eig-rank-u', 'eig-rank-plane'] },
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['char-poly'] },
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['char-poly', 'char-vectors'], partialCredit: 0.25 },
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['trace-pair', 'trace-backward'] },
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['shift-reason'], partialCredit: 0.25 },
  { assessment: 'u10-closing-task-diagonalization', omitted: ['rep-geometric'], partialCredit: 0.25 },
  { assessment: 'u10-closing-task-diagonalization', omitted: ['diag-check'], partialCredit: 0.25 },
  { assessment: 'u10-closing-task-diagonalization', omitted: ['pow-formula'], partialCredit: 0.25 },
  { assessment: 'u10-closing-task-diagonalization', omitted: ['pow-formula', 'pow-entry', 'pow-steady'] },
  { assessment: 'u10-closing-task-diagonalization', omitted: ['de-formula'], partialCredit: 0.25 },
  { assessment: 'u10-closing-task-eigenvalues', omitted: ['shift-pair', 'shift-reason'] },
  { assessment: 'u11-closing-task-markov', omitted: ['chain-uk'] },
  { assessment: 'u11-closing-task-differential-equations', omitted: ['exp-rate', 'exp-backward'] },
  { assessment: 'u11-closing-task-differential-equations', omitted: ['sys-solution'], partialCredit: 0.25 },
  { assessment: 'u11-closing-task-differential-equations', omitted: ['mexp-build'], partialCredit: 0.5 },
  { assessment: 'u11-closing-task-differential-equations', omitted: ['mexp-derive', 'mexp-build', 'mexp-eigen'] },
  { assessment: 'u11-closing-task-differential-equations', omitted: ['ode-solution'], partialCredit: 0.25 },
  { assessment: 'u11-closing-task-differential-equations', omitted: ['ode-system', 'ode-eigen', 'ode-solution'] },
  { assessment: 'u11-closing-task-markov', omitted: ['markov-size'], partialCredit: 0.5 },
  { assessment: 'u11-closing-task-markov', omitted: ['chain-balance'], partialCredit: 0.25 },
  { assessment: 'u11-closing-task-markov', omitted: ['chain-uk'], partialCredit: 1.25 },
  { assessment: 'u12-closing-task-symmetric', omitted: ['sym-perp'], partialCredit: 0.5 },
  { assessment: 'u12-closing-task-symmetric', omitted: ['sym-real', 'sym-perp', 'sym-repeat'] },
  { assessment: 'u12-closing-task-symmetric', omitted: ['spec-pieces'], partialCredit: 0.5 },
  { assessment: 'u12-closing-task-symmetric', omitted: ['piv-between'], partialCredit: 0.25 },
  { assessment: 'u12-closing-task-symmetric', omitted: ['piv-count', 'piv-shift', 'piv-between'] },
  { assessment: 'u12-closing-task-positive-definite', omitted: ['pd-three'], partialCredit: 0.25 },
  { assessment: 'u12-closing-task-positive-definite', omitted: ['pd-three', 'pd-energy', 'pd-border-pair'] },
  { assessment: 'u12-closing-task-positive-definite', omitted: ['build-two'], partialCredit: 0.25 },
  { assessment: 'u12-closing-task-positive-definite', omitted: ['build-ata', 'build-shift', 'build-two'] },
  { assessment: 'u12-closing-task-positive-definite', omitted: ['ell-axes'], partialCredit: 0.5 },
  { assessment: 'u12-closing-task-positive-definite', omitted: ['ell-axes', 'ell-ends', 'ell-scale'] },
  { assessment: 'u12-closing-task-positive-definite', omitted: ['ell-backward'], partialCredit: 0.25 },
  { assessment: 'u13-closing-task-similar', omitted: ['sim-connect', 'sim-check'], partialCredit: 0.5 },
  { assessment: 'u13-closing-task-similar', omitted: ['sim-connect', 'sim-check'] },
  { assessment: 'u13-closing-task-similar', omitted: ['jor-blocks'], partialCredit: 0.25 },
  { assessment: 'u13-closing-task-similar', omitted: ['jor-blocks', 'jor-similar'] },
  { assessment: 'u13-closing-task-similar', omitted: ['jor-chain', 'jor-check'], partialCredit: 0.5 },
  { assessment: 'u13-closing-task-similar', omitted: ['jor-chain', 'jor-check'] },
  { assessment: 'u13-closing-task-svd', omitted: ['sv-factor'], partialCredit: 0.25 },
  { assessment: 'u13-closing-task-svd', omitted: ['sv-sigma', 'sv-u', 'sv-factor'] },
  { assessment: 'u13-closing-task-svd', omitted: ['fs-shapes'], partialCredit: 0.25 },
  { assessment: 'u13-closing-task-svd', omitted: ['fs-rank-one', 'fs-complete', 'fs-shapes'] },
  { assessment: 'u13-closing-task-svd', omitted: ['fs-build'], partialCredit: 0.25 },
  { assessment: 'u13-closing-task-svd', omitted: ['fs-build', 'fs-free'] },
  { assessment: 'u14-closing-task-transformations', omitted: ['lin-linear'], partialCredit: 0.75 },
  { assessment: 'u14-closing-task-transformations', omitted: ['lin-linear', 'lin-product', 'lin-zero', 'lin-det'], partialCredit: 0.75 },
  { assessment: 'u14-closing-task-transformations', omitted: ['lin-standard'], partialCredit: 0.75 },
  { assessment: 'u14-closing-task-transformations', omitted: ['mat-matrix'], partialCredit: 0.75 },
  { assessment: 'u14-closing-task-transformations', omitted: ['mat-new'], partialCredit: 0.75 },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['comp-coeffs', 'comp-pieces', 'comp-pair', 'comp-size', 'comp-single', 'comp-closest', 'comp-why'] },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['comp-pair', 'comp-single'], partialCredit: 0.25 },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-left'], partialCredit: 0.25 },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-right'], partialCredit: 0.25 },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-solve', 'pinv-shortest'] },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-solve'], partialCredit: 0.5 },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-matrix', 'pinv-solve'], partialCredit: 0.5 },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['comp-pair', 'comp-single'] },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-left', 'pinv-other'] },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-right', 'pinv-row'] },
  { assessment: 'u14-closing-task-compression-pseudoinverse', omitted: ['pinv-matrix', 'pinv-solve', 'pinv-diag'] },
  { assessment: 'u15-closing-task-complex', omitted: ['un-backward'] },
  { assessment: 'u15-closing-task-complex', omitted: ['un-inverse'] },
  { assessment: 'u15-closing-task-complex', omitted: ['he-eigen', 'he-orth'] },
  { assessment: 'u15-closing-task-complex', omitted: ['cn-divide', 'cn-conj', 'cn-roots', 'cn-roots-why'] },
  { assessment: 'u15-closing-task-complex', omitted: ['cv-orth', 'cv-backward', 'cv-project', 'un-eigen'] },
  { assessment: 'u15-closing-task-complex', omitted: ['he-eigen', 'he-orth', 'he-skew'] },
  { assessment: 'u15-closing-task-fourier', omitted: ['fm-coeff'] },
  { assessment: 'u15-closing-task-complex', omitted: ['cn-roots-why'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-complex', omitted: ['un-backward'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-complex', omitted: ['un-inverse'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-complex', omitted: ['he-orth'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-complex', omitted: ['cv-orth', 'cv-backward', 'cv-project', 'un-eigen'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-fourier', omitted: ['fs-closest'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-fourier', omitted: ['fm-general'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-fourier', omitted: ['fm-coeff'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-fourier', omitted: ['fft-combine'], partialCredit: 0.25 },
  { assessment: 'u15-closing-task-fourier', omitted: ['fft-split', 'fft-combine'] },
  { assessment: 'u15-closing-task-fourier', omitted: ['fs-norm', 'fs-distance', 'fs-backward', 'fs-built', 'fs-closest'], partialCredit: 0.25 },
]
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
assert.equal(restOfPaper, 15.25, 'a general formula for R cannot supply an application to E')
assert.equal(restOfPaper + 0.5, 15.75, 'computed eigenvalues of E under 3b can earn concrete partial credit')

for (const trial of omissionTrials) {
  const scoring = goal(trial.assessment).examData?.scoring
  assert.ok(scoring, trial.assessment)
  const omitted = scoring.steps.filter(step => trial.omitted.includes(step.id))
  assert.equal(omitted.length, trial.omitted.length, trial.assessment)
  const lostPoints = omitted.reduce((total, step) => total + step.points, 0) - (trial.partialCredit ?? 0)
  assert.ok(scoring.maxPoints - lostPoints < scoring.passingPoints,
    [trial.assessment, ...trial.omitted].join(' '))
}

const compression = goal('u14-signal-compression')
const fourierSeries = goal('u15-fourier-series').id
assert.deepEqual(new Set(goal('u11-solve-system').requires),
  new Set([goal('u11-exponential').id, goal('u10-diagonalization').id]),
  'continuous initial-value problems use scalar differentiation and an eigenbasis')
assert.deepEqual(new Set(goal('u11-markov-steady-state').requires),
  new Set([goal('u11-markov-matrices').id, goal('u10-difference-equations').id]),
  'Markov trajectories retain the discrete initial-value method')
assert.ok(goal('part-3-long-run').requires?.includes(goal('u10-powers').id),
  'the integrated long-run comparison uses discrete matrix powers')
assert.deepEqual(goal('u12-symmetric-eigenvalues').requires, [goal('u10-trace-determinant').id],
  'the symmetric eigenspace argument starts from characteristic roots, trace and shifted kernels')
assert.deepEqual(goal('u12-positive-definite').requires, [goal('u12-pivot-signs').id],
  'the energy test uses pivot signs and proves the reciprocal action locally')
assert.deepEqual(goal('u13-singular-values').requires, [goal('u12-spectral-theorem').id],
  'an orthonormal eigenbasis of the Gram matrix supplies the singular directions')
assert.deepEqual(new Set(goal('part-3-eigenvalues-singular-values').requires),
  new Set([goal('u13-svd-four-subspaces').id, goal('u10-shift').id]),
  'the integrated spectral comparison shifts eigenvalues when adding a scalar multiple of the identity')
assert.deepEqual(goal('u15-fourier-matrix').requires, [goal('u15-complex-vectors').id],
  'the discrete Fourier matrix can be learned before continuous Fourier projection')
assert.deepEqual(new Set(goal('u15-closing-task-fourier').requires),
  new Set([fourierSeries, goal('u15-fast-fourier-transform').id]),
  'the Fourier assessment requires both the continuous and the discrete work')
const matrix = goal('u14-transformation-matrix')
assert.deepEqual(goal('u14-closing-task-transformations').examData?.coveredGoalIds,
  [goal('u14-linear-transformations').id, matrix.id])
const compressionTask = goal('u14-closing-task-compression-pseudoinverse')
assert.deepEqual(compressionTask.examData?.coveredGoalIds, [compression.id, goal('u14-pseudoinverse').id])
assert.deepEqual(course.goals.filter(entry => entry.examData?.coveredGoalIds.includes(compression.id)).map(entry => entry.id),
  [compressionTask.id], 'only the reconstruction assessment directly examines compression')
assert.ok(!course.goals.some(entry => entry.id === 'dc67c3b4-cfb4-5534-b813-88d34efac40e'),
  'the former assessment identity is retired from the current course')

const current = await shapeOf(course)
if (process.argv.includes('--write')) {
  writeFileSync(resolve(root, SNAPSHOT_PATH), `${JSON.stringify(current.shape)}\n`)
  console.log(`Wrote ${SNAPSHOT_PATH} from the course in the ${course.programUnits ? 'old' : 'new'} form.`)
} else {
  assert.equal(course.programUnits, undefined, 'the course declares its units on its clusters (step S2)')
  assert.equal((course as { goalPlacements?: unknown }).goalPlacements, undefined)
  const before = JSON.parse(readFileSync(resolve(root, SNAPSHOT_PATH), 'utf8')) as typeof current.shape
  // Compared as the snapshot stores them: as JSON.
  const now = JSON.parse(JSON.stringify(current.shape)) as typeof current.shape
  assert.deepEqual(now.map, before.map, 'reviewed 21 map boards: hierarchy, order, openings, arrows and paths')
  assert.deepEqual(now.books.de, before.books.de, 'reviewed German goal book: chapters, pages, order and material')
  assert.deepEqual(now.books.en, before.books.en, 'reviewed English goal book: chapters, pages, order and material')
  // The names: every unit is named by its cluster's title with its number, in the map and in both books.
  const titles = new Map(course.goals.map(goal => [goal.id, goal]))
  for (const [name, title] of Object.entries(current.names.map)) {
    const cluster = titles.get(name.slice('board:'.length))!
    assert.equal(title, cluster.titleEn ?? cluster.title, `${name}: the English map names the unit by its cluster`)
  }
  for (const [language, names] of [['de', current.names.de], ['en', current.names.en]] as const) {
    for (const [chapter, label] of Object.entries(names)) {
      const cluster = titles.get(String(chapter).slice('unit:'.length))!
      assert.equal(label, language === 'en' ? cluster.titleEn ?? cluster.title : cluster.title, `${chapter}: the ${language} chapter is named by its cluster`)
    }
  }
  const u15 = titles.get('864ba1c6-4412-5295-a85c-6e57f4e05006')!
  assert.match(u15.title, /^U15 · .*und die schnelle Fourier-Transformation$/u)
  assert.match(u15.titleEn!, /^U15 · .*and the fast Fourier transform$/u)
  console.log(`Linear Algebra units on their clusters: ${Object.keys(current.names.map).length} map boards and both goal-book `
    + `editions (${current.shape.books.de.pages.length} pages each) match the reviewed snapshot.`)
}
