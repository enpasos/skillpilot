import type { UiGoal } from '../goalTypes'

const SRS_FILTER_EXCLUDE = new Set([
  'structure',
  'root',
  'module',
  'lesson',
  'vocabulary',
  'grammar',
  'practice',
  'memorization',
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
  'C2',
])

/**
 * A flashcard deck goal, by the same rule as the backend (`LearnerService.isSrsGoal`): it names a
 * deck file in `extendedData.vocabularySource`, or it carries an `srs-deck` tag or the
 * `memorization` tag. A course deck needs no `srs-deck:` tag (issue #234).
 */
export function isFlashcardDeckGoal(goal: Pick<UiGoal, 'tags' | 'extendedData'> | null | undefined): boolean {
  if (!goal) return false
  if (typeof goal.extendedData?.vocabularySource === 'string') return true
  return (goal.tags ?? []).some((tag) => typeof tag === 'string' && (tag.startsWith('srs-deck') || tag === 'memorization'))
}

export function getSrsFilterTags(tags?: string[]): string[] {
  const safeTags = Array.isArray(tags) ? tags : []
  const selectTags = safeTags.filter((tag) => tag.startsWith('select:'))
  if (selectTags.length > 0) return selectTags

  return safeTags.filter((tag) => !tag.startsWith('srs-deck') && !SRS_FILTER_EXCLUDE.has(tag))
}

export function getSrsFilterTagsForGoal(goal: UiGoal): string[] {
  return getSrsFilterTags(goal.tags)
}
