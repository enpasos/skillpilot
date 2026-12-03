// SPDX-License-Identifier: Apache-2.0
/**
 * The findings report of the learning units of the views (rule of 3 December 2026: every section of a
 * view that holds a regular target is a learning unit). `validate:learning-units` writes it to
 * `tmp/learning-unit-findings/findings.json` (git-ignored, never committed, no freshness gate) and prints
 * the summary table. Level 1 findings are errors of the validator; levels 2 (blunders) and 3 (course
 * level) are measured here and refuse nothing.
 *
 * Shape (`schemaVersion` 2, since the rule of 3 December 2026 that a task belongs to the unit of what it examines;
 * the units are counted on the learner's tree after that rule, see `src/utils/taskUnitPlacement.ts`; `schemaVersion` 3
 * adds `tasks.staysExaminingNothing` and `catalogs[]`, see the end of this list):
 *
 * - `subjects[]`: one row per subject (the folder of the view under the views root): `views`, `units`,
 *   `unitsOwningGoals` (own ordinary goals), `unitsOwningGoalsWithTask` (of those, the units with a task in their
 *   total scope), `unitsWithOpening`, `unitsWithoutEnglishLabel`, `unitsAboveEight`, `targetsInUnits`,
 *   `targetsOutsideUnits`, `tasks` (the rule's decisions: `total`, `stays` in a section with an understanding goal,
 *   `closesUnitAbove`, `moves`, `staysNoExaminedGoal`, `staysNoCommonUnit`; and `staysExaminingNothing`, the tasks of
 *   `stays` that examine no ordinary goal, a count and no finding), `removedSections` (sections the moves
 *   left without goals, which the Cockpit does not show), `findings` (`level1`, `level2`, `level3`, `byRule` as `"L<level> <rule>"` → count) and
 *   `clusterWhatIf` (oversized units that would fall to at most eight own ordinary goals if every catalog cluster
 *   inside a section were its own unit, and those that would remain above). Counts are taken on each view under its
 *   whole authored content (choice `"maximum"`); rule 4 findings across a family count for the subject of their view.
 * - `views[]`: one row per view with the same counts and `viewFormatVersion`, `jurisdiction`.
 * - `oversizedUnits[]`: each unit above eight own ordinary goals: `ownOrdinaryGoals`, `ownGoalsInClusters`
 *   (inside a catalog cluster of a `canonicalSubtree` entry), `directClusters` and `nestedClusters` (the
 *   clusters it shows), `largestPieceIfClustersWereUnits`.
 * - `configurations[]`: each validated configuration (a view or merged pair of course profiles under the
 *   stored extension choices it stands for) with its unit count, level counts, the rule's task counts and its
 *   removed sections.
 * - `findings`: every finding of levels 1 to 3, grouped by configuration label (a rule 4 finding across a
 *   family under `family:<viewId>`), each a row in the order of `findingColumns`:
 *   `[level, rule, unitId | null, goalId | null, code | null, merged]` (`code`: the unit validator's code, for
 *   example `LU-R1`, `LU-E2`; `merged`: a disagreement of a merged pair of course profiles).
 * - `catalogs[]` (version 3): one row per Gymnasium subject read as delivered without a view, whose catalog clusters
 *   are its units by rule (`src/utils/catalogUnitsByRule.ts`; its configuration `catalog:<subject>` with the choice
 *   `catalog` is among `configurations[]` and `findings`, never among the view rows): `subject`, `landscapeId`, `viewId`
 *   (`catalog-units:<landscapeId>`), `configuration`, `reachesFallback` (some combination of Land and stage has no view
 *   of the subject; one that never reaches it is measured all the same), `scopes` (`total`, `withView`, `withoutView`:
 *   the 16 Länder times lower stage, upper stage and both stages, a view matching as the backend matches a learner),
 *   the counts of a view row (`views` 0), `secondPlaces` (goals and clusters the catalog places more than once:
 *   `lowest` and `first` by the place they keep, `clusters` among them) and `emptiedClusters` (clusters the dropped
 *   places leave without children; like `removedSections` they stay in the learner's tree and the Cockpit does not
 *   show them). The whole catalog is read: the superset of the backend's course and Land filters. An atom that no root of
 *   the catalog reaches has no unit and is a level 2 finding of its configuration (`noCatalogRoot`, code `CU-NO-ROOT`).
 */
import type { ViewUnitProjection } from '../../src/utils/compositionViewUnits'
import { KNOWN_JURISDICTIONS } from '../../src/utils/jurisdictionMetadata'
import { countTaskUnitPlacement, countTasksExaminingNothing, type TaskUnitRule } from '../../src/utils/taskUnitPlacement'
import type { UnitGraph } from './learningUnitContracts'
import { UNIT_SIZE, type ViewUnitCheck, type ViewUnitReportFinding } from './viewLearningUnits'

export const VIEW_UNIT_FINDINGS_REPORT_PATH = 'tmp/learning-unit-findings/findings.json'

type TaskCounts = Record<TaskUnitRule | 'total' | 'staysExaminingNothing', number>

interface Counts {
  views: number
  units: number
  unitsOwningGoals: number
  unitsOwningGoalsWithTask: number
  unitsWithOpening: number
  unitsWithoutEnglishLabel: number
  unitsAboveEight: number
  targetsInUnits: number
  targetsOutsideUnits: number
  tasks: TaskCounts
  removedSections: number
  findings: { level1: number; level2: number; level3: number; byRule: Record<string, number> }
}

export interface OversizedUnit {
  subject: string
  viewId: string
  unitId: string
  ownOrdinaryGoals: number
  ownGoalsInClusters: number
  directClusters: number
  nestedClusters: number
  largestPieceIfClustersWereUnits: number
}

export interface ViewUnitFindingsReport {
  schemaVersion: 3
  generatedBy: string
  rule: string
  levels: Record<'1' | '2' | '3', string>
  subjects: Array<Counts & { subject: string; clusterWhatIf: { oversizedUnits: number; fallToEightOrLess: number; remainAboveEight: number } }>
  views: Array<Counts & { subject: string; viewId: string; landscapeId: string; jurisdiction?: string; viewFormatVersion: string }>
  oversizedUnits: OversizedUnit[]
  catalogs: CatalogUnitsReportRow[]
  configurations: Array<{ label: string; viewIds: string[]; selections: string[]; units: number; level1: number; level2: number; level3: number
    tasks: TaskCounts; removedSections: string[] }>
  findingColumns: ['level', 'rule', 'unitId', 'goalId', 'code', 'merged']
  findings: Record<string, Array<[number, string, string | null, string | null, string | null, boolean]>>
}

export interface ReportedView { viewId: string; subject: string; landscapeId: string; jurisdiction?: string; viewFormatVersion?: string }

const taskCounts = (projection?: ViewUnitProjection): TaskCounts => {
  const counts = countTaskUnitPlacement(projection?.taskPlacement)
  return { total: Object.values(counts).reduce((sum, count) => sum + count, 0), ...counts,
    staysExaminingNothing: countTasksExaminingNothing(projection?.taskPlacement) }
}
const emptyCounts = (): Counts => ({ views: 0, units: 0, unitsOwningGoals: 0, unitsOwningGoalsWithTask: 0, unitsWithOpening: 0,
  unitsWithoutEnglishLabel: 0, unitsAboveEight: 0, targetsInUnits: 0, targetsOutsideUnits: 0, tasks: taskCounts(), removedSections: 0,
  findings: { level1: 0, level2: 0, level3: 0, byRule: {} } })

function addFinding(counts: Counts, finding: ViewUnitReportFinding) {
  counts.findings[`level${finding.level}` as 'level1' | 'level2' | 'level3']++
  const key = `L${finding.level} ${finding.rule}`
  counts.findings.byRule[key] = (counts.findings.byRule[key] ?? 0) + 1
}

/**
 * The cluster split of one unit: its own ordinary goals outside every catalog cluster stay with the
 * section, each other goal goes to its innermost cluster. Returns the largest piece.
 */
function clusterSplit(projection: ViewUnitProjection, ordinary: readonly string[]) {
  const pieces = new Map<string, number>()
  const direct = new Set<string>(), nested = new Set<string>()
  let inClusters = 0
  for (const goalId of ordinary) {
    const clusters = projection.targetClusterIds[goalId] ?? []
    if (clusters.length) inClusters++
    clusters.forEach((cluster, index) => (index === 0 ? direct : nested).add(cluster))
    const piece = clusters.at(-1) ?? ''
    pieces.set(piece, (pieces.get(piece) ?? 0) + 1)
  }
  return { inClusters, direct: direct.size, nested: nested.size, largest: Math.max(0, ...pieces.values()) }
}

export function buildViewUnitFindingsReport(check: ViewUnitCheck, views: readonly ReportedView[], graph: UnitGraph,
  catalogScopesBy: ReadonlyMap<string, CatalogScopes> = new Map()): ViewUnitFindingsReport {
  const viewById = new Map(views.map(view => [view.viewId, view]))
  const subjectOf = (viewId: string) => viewById.get(viewId)?.subject ?? '(unknown)'
  const subjects = new Map<string, ViewUnitFindingsReport['subjects'][number]>()
  const subjectRow = (subject: string) => {
    let row = subjects.get(subject)
    if (!row) subjects.set(subject, row = { subject, ...emptyCounts(), clusterWhatIf: { oversizedUnits: 0, fallToEightOrLess: 0, remainAboveEight: 0 } })
    return row
  }
  const viewRows: ViewUnitFindingsReport['views'] = []
  const oversizedUnits: OversizedUnit[] = []
  const configurationRows: ViewUnitFindingsReport['configurations'] = []
  const byConfiguration = new Map<string, ViewUnitReportFinding[]>()
  for (const finding of check.report) {
    const key = finding.configuration ?? ''
    byConfiguration.set(key, [...byConfiguration.get(key) ?? [], finding])
  }
  for (const configuration of check.configurations) {
    const findings = byConfiguration.get(configuration.label) ?? []
    configurationRows.push({ label: configuration.label, viewIds: configuration.viewIds, selections: configuration.selections,
      units: configuration.projection.units.length, level1: findings.filter(f => f.level === 1).length,
      level2: findings.filter(f => f.level === 2).length, level3: findings.filter(f => f.level === 3).length,
      tasks: taskCounts(configuration.projection), removedSections: [...configuration.projection.taskPlacement?.removedUnitIds ?? []] })
    // The counts of a view are taken on its whole authored content (the configuration that holds "maximum").
    if (configuration.viewIds.length !== 1 || !configuration.selections.includes('maximum')) continue
    const viewId = configuration.viewIds[0]
    const view = viewById.get(viewId)
    const subject = subjectOf(viewId)
    const projection = configuration.projection
    const kind = (goalId: string) => {
      const key = `${view?.landscapeId ?? projection.landscapeId}:${goalId}`
      return graph.has(key) ? graph.kind(key) : 'ordinary'
    }
    const counts = emptyCounts()
    counts.views = 1
    counts.units = projection.units.length
    counts.tasks = taskCounts(projection)
    counts.removedSections = projection.taskPlacement?.removedUnitIds.length ?? 0
    const byId = new Map(projection.units.map(unit => [unit.id, unit]))
    const holdsTask = (unitId: string, seen = new Set<string>()): boolean => {
      const unit = byId.get(unitId)
      if (!unit || seen.has(unitId)) return false
      seen.add(unitId)
      return unit.ownGoalIds.some(goalId => kind(goalId) === 'assessment') || unit.childUnitIds.some(child => holdsTask(child, seen))
    }
    for (const unit of projection.units) {
      const ordinary = unit.ownGoalIds.filter(goalId => kind(goalId) === 'ordinary')
      if (ordinary.length) counts.unitsOwningGoals++
      if (ordinary.length && holdsTask(unit.id)) counts.unitsOwningGoalsWithTask++
      if (unit.openingGoalId) counts.unitsWithOpening++
      if (!unit.labelEn) counts.unitsWithoutEnglishLabel++
      counts.targetsInUnits += unit.ownGoalIds.length
      if (ordinary.length > UNIT_SIZE) {
        counts.unitsAboveEight++
        const split = clusterSplit(projection, ordinary)
        oversizedUnits.push({ subject, viewId, unitId: unit.id, ownOrdinaryGoals: ordinary.length, ownGoalsInClusters: split.inClusters,
          directClusters: split.direct, nestedClusters: split.nested, largestPieceIfClustersWereUnits: split.largest })
        const whatIf = subjectRow(subject).clusterWhatIf
        whatIf.oversizedUnits++
        if (split.largest <= UNIT_SIZE) whatIf.fallToEightOrLess++
        else whatIf.remainAboveEight++
      }
    }
    counts.targetsOutsideUnits = projection.goalIdsOutsideUnits.length
    for (const finding of findings) addFinding(counts, finding)
    viewRows.push({ subject, viewId, landscapeId: view?.landscapeId ?? projection.landscapeId,
      ...(view?.jurisdiction ? { jurisdiction: view.jurisdiction } : {}), viewFormatVersion: view?.viewFormatVersion ?? '1.0', ...counts })
    const row = subjectRow(subject)
    for (const key of ['views', 'units', 'unitsOwningGoals', 'unitsOwningGoalsWithTask', 'unitsWithOpening', 'unitsWithoutEnglishLabel',
      'unitsAboveEight', 'targetsInUnits', 'targetsOutsideUnits', 'removedSections'] as const) row[key] += counts[key]
    for (const key of Object.keys(counts.tasks) as Array<keyof TaskCounts>) row.tasks[key] += counts.tasks[key]
    for (const finding of findings) addFinding(row, finding)
  }
  // Rule 4 across a family has no configuration: it counts for the subject of its view.
  for (const finding of byConfiguration.get('') ?? []) addFinding(subjectRow(subjectOf(finding.viewId)), finding)
  return {
    schemaVersion: 3,
    generatedBy: 'app/scripts/validateLearningUnits.ts',
    rule: 'Every structure node of a composition view that holds a regular target below it is a learning unit, and a task belongs to '
      + 'the unit of what it examines (both 3 December 2026); units are counted on the learner\'s tree after the second rule.',
    levels: {
      1: 'structure: a target under two units, a malformed declaration or coverage statement (an error)',
      2: 'blunders: board order cannot be built, unit without task, unit above eight goals, task that stays without an examined goal '
        + 'or common section or lies outside every unit, rule 4 across a family, merged views that disagree',
      3: 'course level: no opening, LU-R1, LU-R3, no English label, no promise',
    },
    subjects: [...subjects.values()].sort((left, right) => left.subject.localeCompare(right.subject)),
    views: viewRows,
    oversizedUnits,
    catalogs: catalogUnitsReportRows(check, graph, catalogScopesBy),
    configurations: configurationRows,
    findingColumns: ['level', 'rule', 'unitId', 'goalId', 'code', 'merged'],
    findings: Object.fromEntries([...byConfiguration].flatMap(([label, findings]) => {
      const rows = (group: ViewUnitReportFinding[]) => group.map((finding): [number, string, string | null, string | null, string | null, boolean] =>
        [finding.level, finding.rule, finding.unitId ?? null, finding.goalId ?? null, finding.code ?? null, !!finding.merged])
      if (label) return [[label, rows(findings)]]
      const byView = new Map<string, ViewUnitReportFinding[]>()
      for (const finding of findings) byView.set(finding.viewId, [...byView.get(finding.viewId) ?? [], finding])
      return [...byView].map(([viewId, group]) => [`family:${viewId}`, rows(group)])
    })),
  }
}

/** The summary table: one line per subject and the total. */
export function formatViewUnitFindingsSummary(report: ViewUnitFindingsReport): string {
  const header = ['subject', 'views', 'units', 'owning', 'withTask', 'opening', 'noLabelEn', '>8', 'L1', 'L2', 'L3', 'tasks', 'stay', 'stayNone',
    'close', 'move', 'stray', 'removed', '>8 by clusters: fall/remain']
  const rows = report.subjects.map(row => [row.subject, row.views, row.units, row.unitsOwningGoals, row.unitsOwningGoalsWithTask, row.unitsWithOpening,
    row.unitsWithoutEnglishLabel, row.unitsAboveEight, row.findings.level1, row.findings.level2, row.findings.level3, row.tasks.total, row.tasks.stays,
    row.tasks.staysExaminingNothing, row.tasks.closesUnitAbove, row.tasks.moves, row.tasks.staysNoExaminedGoal + row.tasks.staysNoCommonUnit, row.removedSections,
    `${row.clusterWhatIf.fallToEightOrLess}/${row.clusterWhatIf.remainAboveEight}`].map(String))
  const total = (index: number) => String(report.subjects.reduce((sum, row) => sum + Number(rows[report.subjects.indexOf(row)][index]), 0))
  if (rows.length > 1) rows.push(['all', ...Array.from({ length: header.length - 2 }, (_, index) => total(index + 1)),
    `${report.subjects.reduce((sum, row) => sum + row.clusterWhatIf.fallToEightOrLess, 0)}/${report.subjects.reduce((sum, row) => sum + row.clusterWhatIf.remainAboveEight, 0)}`])
  const widths = header.map((title, index) => Math.max(title.length, ...rows.map(row => row[index].length)))
  const line = (cells: string[]) => cells.map((cell, index) => index === 0 ? cell.padEnd(widths[index]) : cell.padStart(widths[index])).join('  ')
  return [line(header), ...rows.map(line)].join('\n')
}

// The subjects delivered without a view (version 3). A catalog configuration carries the choice `catalog`, so the view
// rows above never count it; its row takes the counts of a view row from the same code, read on that configuration alone.

type CatalogScopes = { total: number; withView: number; withoutView: number }

export type CatalogUnitsReportRow = Counts & { subject: string; landscapeId: string; viewId: string; configuration: string
  reachesFallback: boolean; scopes: CatalogScopes; secondPlaces: { lowest: number; first: number; clusters: number }; emptiedClusters: number }

/** The stages a learner's scope names: lower, upper and both stages. */
export const LEARNER_SCOPE_STAGES = ['SekI', 'SekII', 'CrossStage'] as const

/**
 * The combinations of Land and stage of one subject with and without a view, a view matching as the backend matches a
 * learner's scope (`CompositionViewService.findLearnerScopeView`: school form and stage equal, the view names no
 * jurisdiction or the Land's; course profile and duration model only choose among the matching views).
 */
export function catalogScopes(landscapeId: string, views: readonly { landscapeId?: unknown; scope?: unknown }[]): CatalogScopes {
  const scopes = views.filter(view => String(view.landscapeId) === landscapeId)
    .map(view => view.scope && typeof view.scope === 'object' ? view.scope as Record<string, unknown> : {})
  let withView = 0
  for (const land of KNOWN_JURISDICTIONS) for (const stage of LEARNER_SCOPE_STAGES) {
    if (scopes.some(scope => scope.schoolForm === 'Gymnasium' && scope.stage === stage
      && (scope.jurisdiction === undefined || scope.jurisdiction === land))) withView++
  }
  const total = KNOWN_JURISDICTIONS.length * LEARNER_SCOPE_STAGES.length
  return { total, withView, withoutView: total - withView }
}

function catalogUnitsReportRows(check: ViewUnitCheck, graph: UnitGraph, scopesBy: ReadonlyMap<string, CatalogScopes>): CatalogUnitsReportRow[] {
  if (!check.catalogs.length) return []
  const labels = new Set(check.catalogs.map(catalog => catalog.label))
  // The catalog configurations as views of their own, under the choice whose counts a view row takes.
  const asViews = buildViewUnitFindingsReport({ ...check, catalogs: [],
    configurations: check.configurations.filter(item => labels.has(item.label)).map(item => ({ ...item, selections: ['maximum'] })),
    report: check.report.filter(finding => finding.configuration !== undefined && labels.has(finding.configuration)),
  }, check.catalogs.map(catalog => ({ viewId: catalog.viewId, subject: catalog.subject, landscapeId: catalog.landscapeId })), graph)
  return check.catalogs.map((catalog): CatalogUnitsReportRow => {
    const { subject, landscapeId, viewId, label: configuration, rule } = catalog
    const counts = asViews.views.find(row => row.viewId === viewId)!
    const scopes = scopesBy.get(landscapeId) ?? { total: 0, withView: 0, withoutView: 0 }
    const pick = <K extends keyof Counts>(keys: readonly K[]) => Object.fromEntries(keys.map(key => [key, counts[key]])) as Pick<Counts, K>
    return { subject, landscapeId, viewId, configuration, reachesFallback: scopes.withoutView > 0, scopes,
      ...pick(['units', 'unitsOwningGoals', 'unitsOwningGoalsWithTask', 'unitsWithOpening', 'unitsWithoutEnglishLabel', 'unitsAboveEight',
        'targetsInUnits', 'targetsOutsideUnits', 'tasks', 'removedSections', 'findings'] as const), views: 0,
      secondPlaces: { lowest: rule.secondPlaces.filter(place => place.by === 'lowest').length,
        first: rule.secondPlaces.filter(place => place.by === 'first').length, clusters: rule.secondPlaces.filter(place => place.cluster).length },
      emptiedClusters: rule.emptiedClusterIds.length }
  }).sort((left, right) => left.subject.localeCompare(right.subject))
}

/**
 * The table of the subjects delivered without a view: one line per subject (`reached`: the combinations of Land and stage
 * without a view; `never`: every combination has a view, measured all the same) and the total.
 */
export function formatCatalogUnitsSummary(report: ViewUnitFindingsReport): string {
  if (!report.catalogs.length) return ''
  const header = ['subject (no view)', 'reached', 'units', 'owning', 'withTask', 'opening', 'noLabelEn', '>8', 'L1', 'L2', 'L3', 'tasks', 'stay',
    'stayNone', 'close', 'move', 'stray', 'notShown', '2nd: lowest', 'first', 'emptied']
  const rows = report.catalogs.map(row => [row.subject, row.reachesFallback ? `${row.scopes.withoutView}/${row.scopes.total}` : 'never', row.units,
    row.unitsOwningGoals, row.unitsOwningGoalsWithTask, row.unitsWithOpening, row.unitsWithoutEnglishLabel, row.unitsAboveEight,
    row.findings.level1, row.findings.level2, row.findings.level3, row.tasks.total, row.tasks.stays, row.tasks.staysExaminingNothing,
    row.tasks.closesUnitAbove, row.tasks.moves,
    row.tasks.staysNoExaminedGoal + row.tasks.staysNoCommonUnit, row.removedSections, row.secondPlaces.lowest, row.secondPlaces.first,
    row.emptiedClusters].map(String))
  const sum = (index: number) => String(rows.reduce((total, row) => total + Number(row[index]), 0))
  if (rows.length > 1) rows.push(['all', `${report.catalogs.reduce((total, row) => total + row.scopes.withoutView, 0)}/${report.catalogs.reduce((total, row) => total + row.scopes.total, 0)}`,
    ...Array.from({ length: header.length - 2 }, (_, index) => sum(index + 2))])
  const widths = header.map((title, index) => Math.max(title.length, ...rows.map(row => row[index].length)))
  const line = (cells: string[]) => cells.map((cell, index) => index === 0 ? cell.padEnd(widths[index]) : cell.padStart(widths[index])).join('  ')
  return [line(header), ...rows.map(line)].join('\n')
}
