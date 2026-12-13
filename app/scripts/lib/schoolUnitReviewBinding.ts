// SPDX-License-Identifier: Apache-2.0
import { fingerprintCurrentCurriculumDocument as digest } from '../currentCurriculumCatalog'
import type { CompositionView } from '../../src/utils/authoring/compositionViewAuthoring'
import type { ViewUnitProjection } from '../../src/utils/compositionViewUnits'

export interface UnitMaterialDocument {
  unit: Record<string, unknown> & { landscapeId: string; compositionNodeId: string; viewIds: string[]
    assessmentContract?: { viewIds: string[]; [key: string]: unknown }
    sectionAssessmentPolicy?: { additionalVoluntaryAssessmentGoalIdsByView?: Record<string, string[]>; [key: string]: unknown } }
  [key: string]: unknown
}
export type SchoolMaterialSource = { source: string; document: UnitMaterialDocument }

export function schoolMaterialBindings(landscapeId: string, viewId: string, sources: SchoolMaterialSource[]) {
  return sources.flatMap(({ source, document }) => {
    const { viewIds, assessmentContract, sectionAssessmentPolicy, ...unit } = document.unit
    if (unit.landscapeId !== landscapeId || !viewIds.includes(viewId)) return []
    const selected: Record<string, unknown> = { ...unit }
    if (assessmentContract) {
      const { viewIds: contractViews, ...contract } = assessmentContract
      if (contractViews.includes(viewId)) selected.assessmentContract = contract
    }
    if (sectionAssessmentPolicy) {
      const { additionalVoluntaryAssessmentGoalIdsByView, ...policy } = sectionAssessmentPolicy
      selected.sectionAssessmentPolicy = { ...policy,
        additionalVoluntaryAssessmentGoalIds: additionalVoluntaryAssessmentGoalIdsByView?.[viewId] ?? [] }
    }
    return [{ source, unitId: unit.compositionNodeId, sha256: digest({ ...document, unit: selected }) }]
  })
}

export function schoolProjectionBinding(scope: Record<string, string>, view: CompositionView,
  projection: ViewUnitProjection, inventory: { units: { contentBinding: string }[] }, materials: SchoolMaterialSource[]) {
  return digest({ scope, viewId: view.viewId, roles: view.rootNodes, targetOrder: projection.targetOrder,
    paths: projection.targetNodeIds, units: inventory.units.map(u => u.contentBinding),
    materials: schoolMaterialBindings(view.landscapeId, view.viewId, materials) })
}
