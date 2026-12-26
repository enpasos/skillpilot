import assert from 'node:assert/strict'
import { applyMappingReplacements } from './lib/goalMappingReplacement'

const earlier = {
  name: 'earlier',
  mappings: [{ legacyGoalId: 'row-1', to: 'a' }, { legacyGoalId: 'row-2', to: 'b' }, { legacyGoalId: 'retired', to: 'c' }],
  decisions: [{ sourceGoalId: 'row-1' }, { sourceGoalId: 'row-2' }],
}
const untouched = { name: 'untouched', mappings: [{ legacyGoalId: 'other', to: 'd' }], decisions: [] }
const reading = {
  name: 'reading', replacesEarlierMappings: true,
  mappings: [{ legacyGoalId: 'row-1', to: 'x' }], decisions: [{ sourceGoalId: 'row-1' }, { sourceGoalId: 'row-2' }],
}

// Without a declaration nothing changes, not even the object identity.
assert.deepEqual(applyMappingReplacements([earlier, untouched]), [earlier, untouched])
assert.equal(applyMappingReplacements([earlier])[0], earlier)

// A reading replaces its own rows only, wherever it stands, also a row it decides without a mapping.
for (const files of [[earlier, reading, untouched], [reading, untouched, earlier]]) {
  const result = applyMappingReplacements(files)
  assert.deepEqual(result.find((file) => file.name === 'earlier')?.mappings, [{ legacyGoalId: 'retired', to: 'c' }])
  assert.deepEqual(result.find((file) => file.name === 'earlier')?.decisions, [])
  assert.equal(result.find((file) => file.name === 'reading'), reading)
  assert.equal(result.find((file) => file.name === 'untouched'), untouched)
}
assert.equal(earlier.mappings.length, 3, 'The input stays unchanged')

// A file left without any entry disappears.
assert.deepEqual(applyMappingReplacements([{ name: 'empty', mappings: [{ legacyGoalId: 'row-1', to: 'a' }], decisions: [] }, reading]), [reading])
// A reading with new row IDs names the earlier source it replaces as a whole, and no other source.
const summary = { name: 'summary', sourceLandscapeId: 'old-source', mappings: [{ legacyGoalId: 'summary-1', to: 'a' }], decisions: [] }
const otherSource = { name: 'other source', sourceLandscapeId: 'other', mappings: [{ legacyGoalId: 'summary-1', to: 'a' }], decisions: [] }
const rows = {
  name: 'rows', sourceLandscapeId: 'new-source', replacesEarlierMappings: true, replacesSourceLandscapeIds: ['old-source'],
  mappings: [{ legacyGoalId: 'new-1', to: 'x' }], decisions: [],
}
assert.deepEqual(applyMappingReplacements([summary, rows, otherSource]), [rows, otherSource])
// The names count only in a file that declares the replacement.
const undeclared = { ...rows, replacesEarlierMappings: false }
assert.deepEqual(applyMappingReplacements([summary, undeclared]), [summary, undeclared])
console.log('Goal mapping replacement: passed')
