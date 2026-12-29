const EXCLUDED_NODE_KINDS = new Set(['memory', 'exam', 'tutor'])
const EXCLUDED_TAGS = new Set([
  'memorization',
  'motivation',
  'orientation',
  'practice',
  'assessment',
])

const normalizedTags = (goal) => (
  Array.isArray(goal?.tags)
    ? goal.tags
      .filter((tag) => typeof tag === 'string')
      .map((tag) => tag.trim().toLowerCase())
    : []
)

const hasPrimaryVisualization = (goal) => Array.isArray(goal.resourceLinks) && goal.resourceLinks.some((link) => (
  link
  && typeof link === 'object'
  && !Array.isArray(link)
  && link.type === 'goal-visualization'
  && (!link.role || link.role === 'primary')
  && typeof link.url === 'string'
  && link.url.trim().length > 0
))

/**
 * Canonical goal-visualization coverage applies to ordinary atomic learning
 * goals. Motivation/orientation, assessment, memory and tool/runtime nodes
 * have their own presentation or QA lanes and must not inflate this scope.
 * A resting goal keeps its ID for stored results and stands in no view, so it
 * needs no picture. A picture that it already has stays in the register.
 */
export function isOrdinaryAtomicGoalForVisualization(goal) {
  if (!goal || typeof goal !== 'object' || Array.isArray(goal)) return false
  if (Array.isArray(goal.contains) && goal.contains.length > 0) return false
  if (goal.contains !== undefined && goal.contains !== null && !Array.isArray(goal.contains)) return false

  const nodeKind = typeof goal.nodeKind === 'string' ? goal.nodeKind.trim().toLowerCase() : ''
  if (EXCLUDED_NODE_KINDS.has(nodeKind)) return false
  if (goal.examData !== undefined) return false

  const tags = normalizedTags(goal)
  if (tags.some((tag) => EXCLUDED_TAGS.has(tag))) return false
  if (tags.some((tag) => tag.startsWith('srs-deck:'))) return false
  return goal.extendedData?.applicabilityProjection !== 'excluded' || hasPrimaryVisualization(goal)
}

/**
 * A reviewed visualization may remain attached to a stable cluster after an
 * atomicity split when it still gives a useful overview of all children. Such
 * records stay in the QA ledger, but they remain outside ordinary-atomic
 * coverage counts and rollout denominators.
 */
export function isActiveClusterOverviewForVisualization(goal) {
  if (!goal || typeof goal !== 'object' || Array.isArray(goal)) return false
  if (!Array.isArray(goal.contains) || goal.contains.length === 0) return false

  const nodeKind = typeof goal.nodeKind === 'string' ? goal.nodeKind.trim().toLowerCase() : ''
  if (EXCLUDED_NODE_KINDS.has(nodeKind)) return false
  if (goal.examData !== undefined) return false

  const tags = normalizedTags(goal)
  if (tags.some((tag) => EXCLUDED_TAGS.has(tag))) return false
  if (tags.some((tag) => tag.startsWith('srs-deck:'))) return false

  return hasPrimaryVisualization(goal)
}

export function normalizeGoalVisualizationSubject(value) {
  return String(value ?? '')
    .trim()
    .toLocaleLowerCase('de-DE')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
