const EXTENSION_VIEW_SCHEMA = 'https://skillpilot.com/schemas/composition-view/v1.3/composition-view.schema.json'
const UNITS_VIEW_SCHEMA = 'https://skillpilot.com/schemas/composition-view/v1.4/composition-view.schema.json'

export class UnsupportedCompositionViewFormatError extends Error {}

function includesNodeField(nodes: unknown, field: string): boolean {
  return Array.isArray(nodes) && nodes.some(node =>
    node && typeof node === 'object'
      && (field in node || includesNodeField(node.children, field)),
  )
}

/**
 * Elective-extension views (1.3) require the backend's learner projection; learning units declared on
 * view nodes (1.4) need a lossless package transport that does not exist yet. Both are refused, by header
 * and by any of their fields, also under a relabelled header.
 */
export function assertSupportedCompositionViewFormat(view: unknown, context?: string): void {
  if (!view || typeof view !== 'object') return
  const refuse = (format: string) => {
    const message = `composition view format ${format} is unsupported`
    throw new UnsupportedCompositionViewFormatError(context ? `${context}: ${message}` : message)
  }
  if (('viewFormatVersion' in view && view.viewFormatVersion === '1.4')
      || ('$schema' in view && view.$schema === UNITS_VIEW_SCHEMA)
      || 'learningUnitCoverage' in view
      || ('rootNodes' in view && includesNodeField(view.rootNodes, 'learningUnit'))) {
    refuse('1.4')
  }
  if (('viewFormatVersion' in view && view.viewFormatVersion === '1.3')
      || ('$schema' in view && view.$schema === EXTENSION_VIEW_SCHEMA)
      || 'electionGroups' in view
      || 'historicalAssessmentPlacements' in view
      || ('rootNodes' in view && includesNodeField(view.rootNodes, 'extension'))) {
    refuse('1.3')
  }
}

export class UnsupportedCatalogLearningUnitError extends Error {}

/**
 * A unit declared on a catalog cluster (`learningUnit` on a goal, Product Owner, 1 December 2026) has no lossless
 * package transport yet. A package path refuses the field by name, with its goal and landscape, as it refuses the
 * units of a view (format 1.4).
 */
export function assertNoCatalogLearningUnits(landscape: unknown, context?: string): void {
  if (!landscape || typeof landscape !== 'object' || !('goals' in landscape) || !Array.isArray(landscape.goals)) return
  const landscapeId = 'landscapeId' in landscape ? String(landscape.landscapeId) : '(unknown)'
  for (const goal of landscape.goals) {
    if (!goal || typeof goal !== 'object' || !('learningUnit' in goal) || goal.learningUnit === undefined || goal.learningUnit === null) continue
    const message = `goal ${'id' in goal ? String(goal.id) : '(unknown)'} of landscape ${landscapeId} declares learningUnit on its cluster; `
      + 'this curriculum package format cannot carry a unit declared on a catalog cluster'
    throw new UnsupportedCatalogLearningUnitError(context ? `${context}: ${message}` : message)
  }
}
