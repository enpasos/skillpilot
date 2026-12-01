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
