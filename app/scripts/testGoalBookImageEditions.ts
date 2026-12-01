// SPDX-License-Identifier: Apache-2.0
/**
 * A goal image in two editions in the goal book: the English book shows the English file only
 * through its own QA record (goal, language `en`, that URL and the digest of its bytes) and, in a
 * public book, only when that record is approved; otherwise the main image with its own record.
 */
import { goalVisualizationQaKey, parseGoalVisualizationQa, primaryVisualization } from './goalBookModel'

function ensure(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}
const equal = (actual: unknown, expected: unknown, message: string) =>
  ensure(JSON.stringify(actual) === JSON.stringify(expected),
    `${message}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)
const throws = (callback: () => unknown, pattern: RegExp, message: string) => {
  try {
    callback()
  } catch (error) {
    ensure(pattern.test(String(error)), `${message}: ${String(error)}`)
    return
  }
  throw new Error(`${message}: expected a failure`)
}

const LANDSCAPE = 'landscape'
const GOAL = 'c0ffee00-0000-5000-8000-000000000001'
const MAIN = `/assets/goal-visualizations/mathematik/${GOAL}/${GOAL}.png`
const ENGLISH = `/assets/goal-visualizations/mathematik/${GOAL}/${GOAL}.en.png`
const MAIN_DIGEST = `sha256:${'a'.repeat(64)}`
const ENGLISH_DIGEST = `sha256:${'b'.repeat(64)}`

const record = (imageUrl: string, assetSha256: string, approved: boolean, language?: 'en') => ({
  goalId: GOAL, landscapeId: LANDSCAPE, ...(language ? { language } : {}), visualizationState: 'available',
  imageUrl, assetSha256, humanApproved: approved ? 'yes' : 'no', humanIssueIdentified: 'no',
  aiApproved: 'yes', aiApprovedAssetSha256: assetSha256,
})
const ledger = (...records: unknown[]) => parseGoalVisualizationQa(
  { records }, LANDSCAPE, { [MAIN]: MAIN_DIGEST, [ENGLISH]: ENGLISH_DIGEST })
const goal = {
  id: GOAL, title: 'Nullstellen', titleEn: 'Roots', description: 'D', contains: [], requires: [],
  resourceLinks: [{ type: 'goal-visualization', role: 'primary', resourceType: 'image', skillpilotId: GOAL,
    title: 'Abbildung: Nullstellen', titleEn: 'Figure: roots', url: MAIN, urlEn: ENGLISH,
    altText: 'Parabel', altTextEn: 'Parabola', reviewStatus: 'approved', reviewStatusEn: 'approved' }],
} as unknown as Parameters<typeof primaryVisualization>[0]

// Both editions with their own approved records: each book shows its own file and digest.
{
  const qa = ledger(record(MAIN, MAIN_DIGEST, true), record(ENGLISH, ENGLISH_DIGEST, true, 'en'))
  ensure(qa.has(goalVisualizationQaKey(GOAL)) && qa.has(goalVisualizationQaKey(GOAL, 'en')), 'one record per edition')
  const german = primaryVisualization(goal, qa, 'public', 'de')
  equal([german?.url, german?.originalDigest, german?.title, german?.altText],
    [MAIN, MAIN_DIGEST, 'Abbildung: Nullstellen', 'Parabel'], 'German book')
  const english = primaryVisualization(goal, qa, 'public', 'en')
  equal([english?.url, english?.originalDigest, english?.title, english?.altText, english?.qaStatus],
    [ENGLISH, ENGLISH_DIGEST, 'Figure: roots', 'Parabola', 'approved'], 'English book')
}

// An English file without its own record never borrows the main record: the main image stays.
{
  const english = primaryVisualization(goal, ledger(record(MAIN, MAIN_DIGEST, true)), 'public', 'en')
  equal([english?.url, english?.originalDigest, english?.title], [MAIN, MAIN_DIGEST, 'Figure: roots'],
    'English book without an English record')
}

// An unapproved English variant: the public English book shows the approved main image; a review
// book shows the English candidate as a candidate, never as approved.
{
  const qa = ledger(record(MAIN, MAIN_DIGEST, true), record(ENGLISH, ENGLISH_DIGEST, false, 'en'))
  const published = primaryVisualization(goal, qa, 'public', 'en')
  equal([published?.url, published?.approvedForPublication], [MAIN, true], 'public English book')
  const review = primaryVisualization(goal, qa, 'review', 'en')
  equal([review?.url, review?.approvedForPublication, review?.qaStatus], [ENGLISH, false, 'review_candidate'],
    'review English book')
}

// A stale English digest is no approval of the current bytes.
{
  const stale = parseGoalVisualizationQa({ records: [record(MAIN, MAIN_DIGEST, true),
    record(ENGLISH, `sha256:${'c'.repeat(64)}`, true, 'en')] }, LANDSCAPE, { [MAIN]: MAIN_DIGEST, [ENGLISH]: ENGLISH_DIGEST })
  equal(primaryVisualization(goal, stale, 'public', 'en')?.url, MAIN, 'a stale English record falls back')
}

// Records that contradict the link fail.
throws(() => primaryVisualization(goal, ledger(record(MAIN, MAIN_DIGEST, true),
  record(MAIN, MAIN_DIGEST, true, 'en')), 'public', 'en'), /English primary visualization URL does not match/,
'an English record for another URL')
throws(() => ledger(record(MAIN, MAIN_DIGEST, true), record(MAIN, MAIN_DIGEST, true)), /duplicate record/,
  'two main records')
throws(() => ledger(record(ENGLISH, ENGLISH_DIGEST, true, 'en'), record(ENGLISH, ENGLISH_DIGEST, true, 'en')),
  /duplicate record for .* \(en\)/, 'two English records')

console.log('goal-book image editions: ok')
