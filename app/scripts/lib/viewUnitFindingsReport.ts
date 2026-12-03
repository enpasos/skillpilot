// SPDX-License-Identifier: Apache-2.0
/**
 * The findings report of the learning units of the views (rule of 3 December 2026: every section of a
 * view that holds a regular target is a learning unit). `validate:learning-units` writes it to
 * `tmp/learning-unit-findings/findings.json` (git-ignored, never committed, no freshness gate) and prints
 * the summary table. Level 1 findings are errors of the validator; levels 2 (blunders) and 3 (course
 * level) are measured here and refuse nothing.
 *
 * Shape (`schemaVersion` 1):
 *
 * - `subjects[]`: one row per subject (the folder of the view under the views root): `views`, `units`,
 *   `unitsOwningGoals` (own ordinary goals), `unitsWithOpening`, `unitsWithoutEnglishLabel`,
 *   `unitsAboveEight`, `targetsInUnits`, `targetsOutsideUnits`, `findings` (`level1`, `level2`, `level3`,
 *   `byRule` as `"L<level> <rule>"` → count) and `clusterWhatIf` (oversized units that would fall to at most
 *   eight own ordinary goals if every catalog cluster inside a section were its own unit, and those that
 *   would remain above). Counts are taken on each view under its whole authored content (choice
 *   `"maximum"`); rule 4 findings across a family count for the subject of their view.
 * - `views[]`: one row per view with the same counts and `viewFormatVersion`, `jurisdiction`.
 * - `oversizedUnits[]`: each unit above eight own ordinary goals: `ownOrdinaryGoals`, `ownGoalsInClusters`
 *   (inside a catalog cluster of a `canonicalSubtree` entry), `directClusters` and `nestedClusters` (the
 *   clusters it shows), `largestPieceIfClustersWereUnits`.
 * - `configurations[]`: each validated configuration (a view or merged pair of course profiles under the
 *   stored extension choices it stands for) with its unit count and level counts.
 * - `findings`: every finding of levels 1 to 3, grouped by configuration label (a rule 4 finding across a
 *   family under `family:<viewId>`), each a row in the order of `findingColumns`:
 *   `[level, rule, unitId | null, goalId | null, code | null, merged]` (`code`: the unit validator's code, for
 *   example `LU-R1`, `LU-E2`; `merged`: a disagreement of a merged pair of course profiles).
 */
import type { ViewUnitProjection } from '../../src/utils/compositionViewUnits'
import type { UnitGraph } from './learningUnitContracts'
import { UNIT_SIZE, type ViewUnitCheck, type ViewUnitReportFinding } from './viewLearningUnits'

export const VIEW_UNIT_FINDINGS_REPORT_PATH = 'tmp/learning-unit-findings/findings.json'

interface Counts {
  views: number
  units: number
  unitsOwningGoals: number
  unitsWithOpening: number
  unitsWithoutEnglishLabel: number
  unitsAboveEight: number
  targetsInUnits: number
  targetsOutsideUnits: number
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
  schemaVersion: 1
  generatedBy: string
  rule: string
  levels: Record<'1' | '2' | '3', string>
  subjects: Array<Counts & { subject: string; clusterWhatIf: { oversizedUnits: number; fallToEightOrLess: number; remainAboveEight: number } }>
  views: Array<Counts & { subject: string; viewId: string; landscapeId: string; jurisdiction?: string; viewFormatVersion: string }>
  oversizedUnits: OversizedUnit[]
  configurations: Array<{ label: string; viewIds: string[]; selections: string[]; units: number; level1: number; level2: number; level3: number }>
  findingColumns: ['level', 'rule', 'unitId', 'goalId', 'code', 'merged']
  findings: Record<string, Array<[number, string, string | null, string | null, string | null, boolean]>>
}

export interface ReportedView { viewId: string; subject: string; landscapeId: string; jurisdiction?: string; viewFormatVersion?: string }

const emptyCounts = (): Counts => ({ views: 0, units: 0, unitsOwningGoals: 0, unitsWithOpening: 0, unitsWithoutEnglishLabel: 0,
  unitsAboveEight: 0, targetsInUnits: 0, targetsOutsideUnits: 0, findings: { level1: 0, level2: 0, level3: 0, byRule: {} } })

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

export function buildViewUnitFindingsReport(check: ViewUnitCheck, views: readonly ReportedView[], graph: UnitGraph): ViewUnitFindingsReport {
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
      level2: findings.filter(f => f.level === 2).length, level3: findings.filter(f => f.level === 3).length })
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
    for (const unit of projection.units) {
      const ordinary = unit.ownGoalIds.filter(goalId => kind(goalId) === 'ordinary')
      if (ordinary.length) counts.unitsOwningGoals++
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
    for (const key of ['views', 'units', 'unitsOwningGoals', 'unitsWithOpening', 'unitsWithoutEnglishLabel', 'unitsAboveEight',
      'targetsInUnits', 'targetsOutsideUnits'] as const) row[key] += counts[key]
    for (const finding of findings) addFinding(row, finding)
  }
  // Rule 4 across a family has no configuration: it counts for the subject of its view.
  for (const finding of byConfiguration.get('') ?? []) addFinding(subjectRow(subjectOf(finding.viewId)), finding)
  return {
    schemaVersion: 1,
    generatedBy: 'app/scripts/validateLearningUnits.ts',
    rule: 'Every structure node of a composition view that holds a regular target below it is a learning unit (3 December 2026).',
    levels: {
      1: 'structure: a target under two units, a malformed declaration or coverage statement (an error)',
      2: 'blunders: board order cannot be built, unit without task, unit above eight goals, task outside every unit with goals, rule 4 across a family, merged views that disagree',
      3: 'course level: no opening, LU-R1, LU-R3, no English label, no promise',
    },
    subjects: [...subjects.values()].sort((left, right) => left.subject.localeCompare(right.subject)),
    views: viewRows,
    oversizedUnits,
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
  const header = ['subject', 'views', 'units', 'owning', 'opening', 'noLabelEn', '>8', 'L1', 'L2', 'L3', '>8 by clusters: fall/remain']
  const rows = report.subjects.map(row => [row.subject, row.views, row.units, row.unitsOwningGoals, row.unitsWithOpening,
    row.unitsWithoutEnglishLabel, row.unitsAboveEight, row.findings.level1, row.findings.level2, row.findings.level3,
    `${row.clusterWhatIf.fallToEightOrLess}/${row.clusterWhatIf.remainAboveEight}`].map(String))
  const total = (index: number) => String(report.subjects.reduce((sum, row) => sum + Number(rows[report.subjects.indexOf(row)][index]), 0))
  if (rows.length > 1) rows.push(['all', ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(total),
    `${report.subjects.reduce((sum, row) => sum + row.clusterWhatIf.fallToEightOrLess, 0)}/${report.subjects.reduce((sum, row) => sum + row.clusterWhatIf.remainAboveEight, 0)}`])
  const widths = header.map((title, index) => Math.max(title.length, ...rows.map(row => row[index].length)))
  const line = (cells: string[]) => cells.map((cell, index) => index === 0 ? cell.padEnd(widths[index]) : cell.padStart(widths[index])).join('  ')
  return [line(header), ...rows.map(line)].join('\n')
}
