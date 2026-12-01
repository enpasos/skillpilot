// SPDX-License-Identifier: Apache-2.0
/**
 * The view rules of learning units declared on structure nodes (composition view 1.4) for
 * `validate:composition-views`: the declaration's fields, connected (rule 1), opening (rule 2),
 * one place (rule 3), the coverage statement and, across the views of a subject and Land, family
 * (rule 4, including one format per family once a view is 1.4). The unit rules of the validator
 * (E1 to E4, R1, R3, R4, LU-E2) run in `validate:learning-units`.
 */
import { readFileSync } from 'node:fs'
import type { SkillLandscape } from '../../src/landscapeTypes'
import { isOrientationGoal } from '../../src/goalTypes'
import { EXTENSION_SELECTIONS, VIEW_UNITS_FORMAT_VERSION, selectCompositionViewExtensions, viewDeclaresLearningUnits } from '../../src/utils/authoring/compositionViewLearningUnits'
import { VIEW_UNIT_RULE_CODES, compareViewUnitFamily, type ViewUnitFamilyMember } from '../../src/utils/compositionViewUnits'
import { projectSourceViewUnits } from './viewLearningUnits'

export interface ViewLearningUnitRuleFinding {
  code: string
  severity: 'error'
  message: string
  viewId: string
  viewPath: string
  landscapeId: string
  goalId?: string
}

export interface ViewLearningUnitRuleInput {
  views: ReadonlyArray<{ path: string; view: Record<string, unknown> }>
  /** The canonical landscape file of a landscape. */
  canonicalPath: (landscapeId: string) => string | undefined
  /** The authoritative semantic kind of a goal, where a ledger records it. */
  semanticKind?: (landscapeId: string, goalId: string) => string | undefined
}

const scopeOf = (view: Record<string, unknown>): Record<string, string> =>
  view.scope && typeof view.scope === 'object' ? view.scope as Record<string, string> : {}

export function collectViewLearningUnitFindings(input: ViewLearningUnitRuleInput): ViewLearningUnitRuleFinding[] {
  const findings: ViewLearningUnitRuleFinding[] = []
  const pathByViewId = new Map(input.views.map(({ path, view }) => [String(view.viewId), path]))
  const canonical = new Map<string, SkillLandscape>()
  const members: ViewUnitFamilyMember[] = []
  for (const { path, view } of input.views) {
    const landscapeId = String(view.landscapeId ?? '')
    const scope = scopeOf(view)
    const rest = Object.entries(scope).filter(([key]) => key !== 'courseProfile').sort()
    const member: ViewUnitFamilyMember = { viewId: String(view.viewId), landscapeId, jurisdiction: scope.jurisdiction,
      ...(scope.courseProfile ? { profileMergeKey: JSON.stringify(rest) } : {}),
      viewFormatVersion: typeof view.viewFormatVersion === 'string' ? view.viewFormatVersion : undefined }
    members.push(member)
    const declares = viewDeclaresLearningUnits(view)
    const format = view.viewFormatVersion
    if (declares && format !== VIEW_UNITS_FORMAT_VERSION) {
      findings.push({ code: VIEW_UNIT_RULE_CODES.declaration, severity: 'error', viewId: member.viewId, viewPath: path, landscapeId,
        message: `learningUnit on a structure node requires view format ${VIEW_UNITS_FORMAT_VERSION}, found ${String(format ?? '1.0')}` })
    }
    if ('learningUnitCoverage' in view && format !== VIEW_UNITS_FORMAT_VERSION) {
      findings.push({ code: VIEW_UNIT_RULE_CODES.declaration, severity: 'error', viewId: member.viewId, viewPath: path, landscapeId,
        message: `learningUnitCoverage requires view format ${VIEW_UNITS_FORMAT_VERSION}, found ${String(format ?? '1.0')}` })
    }
    if (format !== VIEW_UNITS_FORMAT_VERSION) continue
    if (view.learningUnitCoverage !== 'partial' && view.learningUnitCoverage !== 'complete') {
      findings.push({ code: VIEW_UNIT_RULE_CODES.declaration, severity: 'error', viewId: member.viewId, viewPath: path, landscapeId,
        message: 'A view of format 1.4 states learningUnitCoverage "partial" or "complete"' })
    }
    const canonicalPath = input.canonicalPath(landscapeId)
    if (!canonicalPath) continue
    if (!canonical.has(landscapeId)) canonical.set(landscapeId, JSON.parse(readFileSync(canonicalPath, 'utf8')) as SkillLandscape)
    const isOrientation = (goal: Parameters<typeof isOrientationGoal>[0] & { id?: string }) => {
      const kind = goal && 'id' in goal && goal.id ? input.semanticKind?.(landscapeId, goal.id) : undefined
      return kind !== undefined ? kind === 'orientation' : isOrientationGoal(goal)
    }
    // Rules 1 to 3 on the whole authored view (every extension included) and on the view each stored choice
    // leaves (absent, [], "maximum"): removing an extension can remove a preparation override and so expose a
    // second orientation goal or a second place.
    const projection = projectSourceViewUnits(canonical.get(landscapeId)!, selectCompositionViewExtensions(view, 'maximum'), isOrientation)
    member.projection = projection
    const seen = new Set<string>()
    for (const { key, value } of EXTENSION_SELECTIONS) {
      const selected = key === 'maximum' ? projection
        : projectSourceViewUnits(canonical.get(landscapeId)!, selectCompositionViewExtensions(view, value), isOrientation)
      for (const finding of selected.findings) {
        const signature = `${finding.rule}\u0000${finding.message}`
        if (seen.has(signature)) continue
        seen.add(signature)
        findings.push({ code: VIEW_UNIT_RULE_CODES[finding.rule], severity: 'error', viewId: member.viewId, viewPath: path, landscapeId,
          ...(finding.goalId ? { goalId: finding.goalId } : {}), message: key === 'maximum' ? finding.message : `With the choice ${key}: ${finding.message}` })
      }
    }
  }
  for (const finding of compareViewUnitFamily(members)) {
    const member = members.find(candidate => candidate.viewId === finding.viewId)
    findings.push({ code: VIEW_UNIT_RULE_CODES.family, severity: 'error', viewId: finding.viewId,
      viewPath: pathByViewId.get(finding.viewId) ?? '(view family)', landscapeId: member?.landscapeId ?? '',
      ...(finding.goalId ? { goalId: finding.goalId } : {}), message: finding.message })
  }
  return findings
}
