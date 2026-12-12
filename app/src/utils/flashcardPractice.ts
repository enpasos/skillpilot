import { cardOriginGoalIds, LEGACY_ORIGIN_GOAL_TAG_PREFIX, type MemoryCardOriginFields } from './memoryCardOrigins'

// The package carries some origins as generated goal tags. As in SrsDeck,
// those tags identify a topic but must never add a card to a tag selection.
const packageMarkers = new Set(['skillpilot:origin-mirror', 'skillpilot:origin-mirror-only'])

function matchesSelection(tags: readonly string[] | undefined, filter: ReadonlySet<string>) {
  if (!filter.size) return true
  if (!tags) return false
  const generated = tags.some(tag => packageMarkers.has(tag))
  return tags.some(tag => filter.has(tag)
    && (!generated || (!packageMarkers.has(tag) && !tag.startsWith(LEGACY_ORIGIN_GOAL_TAG_PREFIX))))
}

/** Existing deck selectors and a topic's actual goal membership are independent filters. */
export function selectPracticeCards<T extends MemoryCardOriginFields>(
  cards: readonly T[], filterTags?: readonly string[], goalIds?: readonly string[],
): T[] {
  const tags = new Set(filterTags)
  const goals = goalIds === undefined ? null : new Set(goalIds)
  return cards.filter(card => matchesSelection(card.tags, tags)
    && (goals === null || cardOriginGoalIds(card).some(id => goals.has(id))))
}

export interface FlashcardPracticeRequest {
  goalId: string
  title: string
  /** Undefined practices the original complete deck; an empty list selects no cards. */
  goalIds?: string[]
}
