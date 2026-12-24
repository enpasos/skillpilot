// SPDX-License-Identifier: Apache-2.0
type Fields = Record<string, unknown>
/** Per goal the earlier value of each edited field. `image` holds those of its one image link, null for a field it did not have. */
export type EarlierGoalFields = Record<string, {
  requires?: string[]; description?: string; descriptionEn?: string; image?: Record<string, string | null>
}>

const ofGoal = new Set(['requires', 'description', 'descriptionEn'])
// What a new drawing or a completed text may change. The title in the main language and the owner stay.
const ofImage = new Set(['url', 'provider', 'license', 'description', 'altText', 'titleEn', 'descriptionEn', 'altTextEn'])

function putBack(target: Fields, fields: Fields, allowed: ReadonlySet<string>): boolean {
  const entries = Object.entries(fields)
  if (!entries.length || entries.some(([key, value]) => !allowed.has(key) || !Object.hasOwn(target, key)
    || JSON.stringify(target[key]) === JSON.stringify(value))) return false
  for (const [key, value] of entries) {
    if (value === null) delete target[key]
    else target[key] = structuredClone(value)
  }
  return true
}

/**
 * Put the edited fields back on a copy of the catalog. The caller compares a digest of the whole earlier catalog
 * afterwards, so a wrong value never passes. `scripts/earlier_goal_fields.py` is the same rule for the Python replays.
 */
export function restoreGoalFields(goals: { id?: string; resourceLinks?: unknown }[], previous: EarlierGoalFields): void {
  for (const [id, { image, ...own }] of Object.entries(previous)) {
    const goal = goals.find(row => row.id === id) as Fields | undefined
    const links = goal?.resourceLinks
    const images = (Array.isArray(links) ? links : []).filter(link => link?.type === 'goal-visualization')
    if (!goal || (!image && !Object.keys(own).length) || (Object.keys(own).length && !putBack(goal, own, ofGoal))
      || (image && !(images.length === 1 && putBack(images[0], image, ofImage)))) {
      throw new Error('Invalid earlier goal: ' + id)
    }
  }
}
