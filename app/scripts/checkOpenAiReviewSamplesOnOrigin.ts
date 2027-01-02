// Runs the review page's own sample logic (src/utils/reviewSample.ts) against a live origin: for each
// positive case it prepares a sample, checks that a repeat and a reload create nothing new, prepares the
// case again from scratch, deletes it and checks that no learner is left. It needs no review login,
// because behind the sign-in the page only uses the ordinary first-party calls.
//
// usage (from the repository root): npm --prefix app run check:openai-review-samples -- https://host [P1 P2 …]
// See docs/qa-ci/openai-portal-cases-on-production.md.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { reviewSamples, type ReviewCase } from '../src/utils/reviewSample'
import { withVerifiedSampleDeletion } from './lib/reviewSampleCleanup'

const usage = 'usage: checkOpenAiReviewSamplesOnOrigin.ts https://host [P1 P2 …]'
const [origin = '', ...wanted] = process.argv.slice(2)
if (!/^https:\/\/[a-z0-9.-]+$/u.test(origin)) {
  console.error(usage)
  process.exit(1)
}
const submission = new URL('../../ai/openai plugin/skillpilot-coach/submission/', import.meta.url)
const recipes = JSON.parse(readFileSync(new URL('review-recipes.json', submission), 'utf8')) as Record<string, ReviewCase['recipe'] & { language: ReviewCase['language'] }>
const cases = JSON.parse(readFileSync(new URL('review-cases.json', submission), 'utf8')).cases as { id: string; title: string; reviewPageDe: { title: string; preparedState: string } }[]
// An unknown case id would otherwise leave nothing to check and still pass.
const unknown = wanted.filter(id => !Object.hasOwn(recipes, id))
if (unknown.length > 0) {
  console.error(`${usage}\nno sample recipe for: ${unknown.join(' ')}`)
  process.exit(1)
}

let requests = 0
const fetcher = withVerifiedSampleDeletion((input, init) => {
  requests++
  return fetch(origin + String(input), { ...init, redirect: 'error', signal: AbortSignal.timeout(60_000) })
})
const values = new Map<string, string>()
const storage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => { values.set(key, value) },
  removeItem: (key: string) => { values.delete(key) },
}
const samples = reviewSamples(storage, 'automated-check', fetcher)
const learnerStatus = async (id: string) => (await fetch(origin + '/api/ui/learners/' + encodeURIComponent(id), {
  cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(60_000),
})).status

let failed = false
for (const id of Object.keys(recipes).filter(caseId => wanted.length === 0 || wanted.includes(caseId))) {
  const started = Date.now()
  let item: ReviewCase | undefined
  try {
    const source = cases.find(entry => entry.id === id)
    assert.ok(source, 'case missing: ' + id)
    item = { id, title: source.title, preparedState: '', reviewPageDe: source.reviewPageDe, language: recipes[id].language, recipe: recipes[id] }
    const first = await samples.run('prepare', item)
    const firstId = samples.stored(id)?.id
    assert.ok(first && firstId && samples.stored(id)?.ready, 'prepare produced no ready sample')
    const again = await samples.run('prepare', item)
    assert.ok(samples.stored(id)?.id === firstId && isDeepStrictEqual(again, first), 'a repeated prepare changed the sample')
    const restored = await samples.run('restore', item)
    assert.ok(samples.stored(id)?.id === firstId && isDeepStrictEqual(restored, first), 'a reload changed the sample')
    const reset = await samples.run('reset', item)
    const secondId = samples.stored(id)?.id
    assert.ok(reset && secondId && secondId !== firstId, 'reset did not create a fresh sample')
    assert.ok(isDeepStrictEqual(reset, first), 'the fresh sample differs from the first one')
    assert.equal(await learnerStatus(firstId), 404, 'the replaced sample still exists')
    assert.equal(await samples.run('delete', item), null)
    assert.equal(samples.stored(id), null, 'the tab still remembers a sample')
    assert.equal(await learnerStatus(secondId), 404, 'the deleted sample still exists')
    assert.equal(await samples.run('delete', item), null, 'a second delete must be harmless')
    console.log(`${id} ok  ${Math.round((Date.now() - started) / 100) / 10}s  ${JSON.stringify(first)}`)
  } catch (error) {
    failed = true
    if (item && samples.stored(id)) await samples.run('delete', item).catch(() => {})
    console.log(`${id} FAILED  ${error instanceof Error ? error.message : String(error)}  cleanup ${samples.stored(id) ? 'INCOMPLETE' : 'done'}`)
    if (samples.stored(id)) break
  }
}
console.log(`requests ${requests}; ${failed ? 'FAILED' : 'ALL CASES PASSED'}`)
process.exit(failed ? 1 : 0)
