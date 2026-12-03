// SPDX-License-Identifier: Apache-2.0
/**
 * The view rules of learning units for `validate:composition-views`. Since 3 December 2026 every
 * structure node of a view that holds a regular target is a learning unit, in every view format; a
 * `learningUnit` object (format 1.4) only adds authored facts. Each finding has a level:
 *
 * - level 1 (an error): a target under two units (rule 3), a malformed declaration, a coverage statement
 *   that is false or outside format 1.4;
 * - level 2 (blunders, measured): rule 4 across a family (equal sections, one format) and rule 1;
 * - level 3 (course level, measured): the opening (rule 2), the English label and the learning promise.
 *
 * Only level 1 refuses a view. Levels 2 and 3 are counted here and reported in full, with the unit
 * validator's findings, by `validate:learning-units` (`tmp/learning-unit-findings/findings.json`).
 */
import { readFileSync } from 'node:fs'
import type { MapPracticeMaterial } from '../../src/components/learningUnitMap/types'
import type { SkillLandscape } from '../../src/landscapeTypes'
import { isOrientationGoal } from '../../src/goalTypes'
import { EXTENSION_SELECTIONS, VIEW_UNITS_FORMAT_VERSION, selectCompositionViewExtensions, viewDeclaresLearningUnits } from '../../src/utils/authoring/compositionViewLearningUnits'
import { VIEW_UNIT_RULE_CODES, compareViewUnitFamily, type ViewUnitFamilyMember, type ViewUnitFindingLevel, type ViewUnitRule } from '../../src/utils/compositionViewUnits'
import { projectSourceViewUnits } from './viewLearningUnits'

export interface ViewLearningUnitRuleFinding {
  code: string
  /** Level 1 is an error; levels 2 and 3 are measured findings. */
  severity: 'error' | 'finding'
  level: ViewUnitFindingLevel
  rule: ViewUnitRule
  message: string
  viewId: string
  viewPath: string
  landscapeId: string
  unitId?: string
  goalId?: string
}

export interface ViewLearningUnitRuleInput {
  views: ReadonlyArray<{ path: string; view: Record<string, unknown> }>
  /** The canonical landscape file of a landscape. */
  canonicalPath: (landscapeId: string) => string | undefined
  /** The authoritative semantic kind of a goal, where a ledger records it. */
  semanticKind?: (landscapeId: string, goalId: string) => string | undefined
  /** Learning materials that bind a section's opening (`curricula/unit-learning-materials.json`). */
  materials?: readonly MapPracticeMaterial[]
}

/** A learner with both course profiles merges a GK and an LK view of equal scope; a stored `GK+LK` view is no partner. */
const MERGED_PROFILES = new Set(['GK', 'LK'])
const scopeOf = (view: Record<string, unknown>): Record<string, string> =>
  view.scope && typeof view.scope === 'object' ? view.scope as Record<string, string> : {}

export function collectViewLearningUnitFindings(input: ViewLearningUnitRuleInput): ViewLearningUnitRuleFinding[] {
  const findings: ViewLearningUnitRuleFinding[] = []
  const pathByViewId = new Map(input.views.map(({ path, view }) => [String(view.viewId), path]))
  const canonical = new Map<string, SkillLandscape>()
  const members: ViewUnitFamilyMember[] = []
  const declaration = (viewId: string, viewPath: string, landscapeId: string, message: string) =>
    findings.push({ code: VIEW_UNIT_RULE_CODES.declaration, severity: 'error', level: 1, rule: 'declaration', viewId, viewPath, landscapeId, message })
  for (const { path, view } of input.views) {
    const landscapeId = String(view.landscapeId ?? '')
    const scope = scopeOf(view)
    const rest = Object.entries(scope).filter(([key]) => key !== 'courseProfile').sort()
    const member: ViewUnitFamilyMember = { viewId: String(view.viewId), landscapeId, jurisdiction: scope.jurisdiction,
      ...(MERGED_PROFILES.has(scope.courseProfile) ? { profileMergeKey: JSON.stringify(rest), courseProfile: scope.courseProfile } : {}),
      viewFormatVersion: typeof view.viewFormatVersion === 'string' ? view.viewFormatVersion : undefined }
    members.push(member)
    const format = view.viewFormatVersion
    if (viewDeclaresLearningUnits(view) && format !== VIEW_UNITS_FORMAT_VERSION) {
      declaration(member.viewId, path, landscapeId, `learningUnit on a structure node requires view format ${VIEW_UNITS_FORMAT_VERSION}, found ${String(format ?? '1.0')}`)
    }
    if ('learningUnitCoverage' in view && format !== VIEW_UNITS_FORMAT_VERSION) {
      declaration(member.viewId, path, landscapeId, `learningUnitCoverage requires view format ${VIEW_UNITS_FORMAT_VERSION}, found ${String(format ?? '1.0')}`)
    }
    if (format === VIEW_UNITS_FORMAT_VERSION && view.learningUnitCoverage !== 'partial' && view.learningUnitCoverage !== 'complete') {
      declaration(member.viewId, path, landscapeId, 'A view of format 1.4 states learningUnitCoverage "partial" or "complete"')
    }
    const canonicalPath = input.canonicalPath(landscapeId)
    if (!canonicalPath) continue
    if (!canonical.has(landscapeId)) canonical.set(landscapeId, JSON.parse(readFileSync(canonicalPath, 'utf8')) as SkillLandscape)
    const isOrientation = (goal: Parameters<typeof isOrientationGoal>[0] & { id?: string }) => {
      const kind = goal && 'id' in goal && goal.id ? input.semanticKind?.(landscapeId, goal.id) : undefined
      return kind !== undefined ? kind === 'orientation' : isOrientationGoal(goal)
    }
    // The gate reads the authored view: the rule that a task belongs to the unit of what it examines shapes the
    // learner's tree only (`validate:learning-units` reports it).
    const options = { isOrientation, materials: input.materials ?? [], taskPlacement: false }
    // The units of the whole authored view (every extension included) and of the view each stored choice
    // leaves (absent, [], "maximum"): removing an extension can remove a preparation override and so expose a
    // second orientation goal or a second place.
    const bySource = new Map<Record<string, unknown>, ReturnType<typeof projectSourceViewUnits>>()
    const seen = new Set<string>()
    // The whole authored view first: a finding of every choice is reported once, without a choice named.
    for (const { key, value } of [...EXTENSION_SELECTIONS].sort((left, right) => Number(right.key === 'maximum') - Number(left.key === 'maximum'))) {
      const selected = selectCompositionViewExtensions(view, value)
      const projection = bySource.get(selected) ?? projectSourceViewUnits(canonical.get(landscapeId)!, selected, options)
      bySource.set(selected, projection)
      if (key === 'maximum') member.projection = projection
      for (const finding of projection.findings) {
        const signature = `${finding.rule}\u0000${finding.message}`
        if (seen.has(signature)) continue
        seen.add(signature)
        findings.push({ code: VIEW_UNIT_RULE_CODES[finding.rule], severity: finding.level === 1 ? 'error' : 'finding', level: finding.level,
          rule: finding.rule, viewId: member.viewId, viewPath: path, landscapeId,
          ...(finding.unitId ? { unitId: finding.unitId } : {}), ...(finding.goalId ? { goalId: finding.goalId } : {}),
          message: key === 'maximum' ? finding.message : `With the choice ${key}: ${finding.message}` })
      }
    }
  }
  for (const finding of compareViewUnitFamily(members)) {
    const member = members.find(candidate => candidate.viewId === finding.viewId)
    findings.push({ code: VIEW_UNIT_RULE_CODES.family, severity: finding.level === 1 ? 'error' : 'finding', level: finding.level, rule: finding.rule,
      viewId: finding.viewId, viewPath: pathByViewId.get(finding.viewId) ?? '(view family)', landscapeId: member?.landscapeId ?? '',
      ...(finding.unitId ? { unitId: finding.unitId } : {}), ...(finding.goalId ? { goalId: finding.goalId } : {}), message: finding.message })
  }
  return findings
}

/** The measured findings (levels 2 and 3) per level and rule, for a one-line summary. */
export function summarizeViewLearningUnitFindings(findings: readonly ViewLearningUnitRuleFinding[]): string {
  const counts = new Map<string, number>()
  for (const finding of findings) if (finding.level > 1) {
    const key = `L${finding.level} ${finding.rule}`
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts].sort(([left], [right]) => left.localeCompare(right)).map(([key, count]) => `${key}: ${count}`).join(', ') || 'none'
}
