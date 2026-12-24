import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { crc32 } from 'node:zlib'
import { parseSubjectExportVisualizationMetadata } from './subjectExportVisualizationMetadata'
import { sanitizeJsonForPackage, selectGoalVisualizationAssets } from './buildSkillpilotExportPackage'

const landscape = JSON.parse(readFileSync(new URL(
  '../../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_BIOLOGIE.de.json', import.meta.url,
), 'utf8'))
const goal = landscape.goals.find((entry: { id: string }) => entry.id === '7008979d-7890-5f7b-ad07-27b8bb597cbe')
assert.ok(goal, 'the regression uses a real native Biology image link')
const original = goal.resourceLinks.find((entry: { type: string }) => entry.type === 'goal-visualization')
assert.ok(original)
const withoutDescription = { ...original }
delete withoutDescription.description
const before = JSON.stringify(withoutDescription)
const issues: string[] = []
const parsed = parseSubjectExportVisualizationMetadata(withoutDescription, 'native Biology link', issues)
assert.deepEqual(issues, [])
assert.equal(parsed?.description, original.altText)
assert.equal(parsed?.altText, original.altText)
assert.equal(parsed?.license, original.license)
assert.equal(parsed?.reviewStatus, original.reviewStatus)
assert.equal(JSON.stringify(withoutDescription), before, 'normalization does not rewrite canonical source metadata')

const explicit = parseSubjectExportVisualizationMetadata({ ...original, description: 'Declared description' }, 'explicit', [])
assert.equal(explicit?.description, 'Declared description')
for (const description of [null, '', '   ', 42]) {
  const errors: string[] = []
  assert.equal(parseSubjectExportVisualizationMetadata({ ...original, description }, 'invalid', errors), null)
  assert.ok(errors.some((error) => error.includes('description')),
    'explicit malformed descriptions cannot be replaced silently')
}
for (const field of ['altText', 'license', 'provider', 'reviewStatus']) {
  const errors: string[] = []
  const invalid = { ...withoutDescription, [field]: '' }
  assert.equal(parseSubjectExportVisualizationMetadata(invalid, 'missing required field', errors), null)
  assert.ok(errors.some((error) => error.includes(field)))
}
const english = { titleEn: 'Visualisation: A leaf', descriptionEn: 'A leaf from below.', altTextEn: 'A leaf with its veins.' }
const bilingual = parseSubjectExportVisualizationMetadata({ ...original, ...english }, 'English texts', [])
assert.deepEqual({ titleEn: bilingual?.titleEn, descriptionEn: bilingual?.descriptionEn, altTextEn: bilingual?.altTextEn }, english)
assert.equal(bilingual?.altText, original.altText, 'the English text stands beside the German one')
assert.deepEqual(Object.keys(parsed ?? {}).filter((field) => field.endsWith('En')), [], 'an image without English texts claims none')
for (const [field, link] of [
  ['titleEn', { ...original, titleEn: ' ' }],
  ['altTextEn', { ...original, ...english, altTextEn: 42 }],
  ['descriptionEn', { ...original, lang: 'en', descriptionEn: english.descriptionEn }],
] as const) {
  const errors: string[] = []
  assert.equal(parseSubjectExportVisualizationMetadata(link, 'invalid English text', errors), null)
  assert.ok(errors.some((error) => error.includes(field)))
}
console.log('Subject-export visualization metadata tests passed: optional description, English texts and strict required fields')

const physics = JSON.parse(readFileSync(new URL(
  '../../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json', import.meta.url,
), 'utf8'))
const jpegGoals = physics.goals.filter((entry: { resourceLinks?: { type?: string; url?: string }[] }) =>
  entry.resourceLinks?.some(link => link.type === 'goal-visualization' && link.url?.endsWith('.jpeg')))
assert(jpegGoals.length > 0, 'exercise current JPEG aliases')
const jpegErrors: string[] = []
const assets = selectGoalVisualizationAssets({ ...physics, goals: jpegGoals }, 'physik', jpegErrors)
assert.deepEqual(jpegErrors, [])
assert.equal(assets.length, jpegGoals.length)
for (const asset of assets) {
  assert.equal(asset.record.mediaType, 'image/jpeg')
  assert(asset.sourcePublicUrl.endsWith('.jpeg') && asset.record.publicUrl.endsWith('.jpg'))
  assert.equal(createHash('sha256').update(readFileSync(asset.sourcePath)).digest('hex'), asset.record.sha256,
    'the JPEG suffix normalization never re-encodes the image')
}
console.log(`Subject-export JPEG aliases passed: ${assets.length} actual .jpeg assets retain byte-exact image/jpeg content.`)

const fixture = mkdtempSync(join(tmpdir(), 'subject-export-visualization-'))
try {
  const id = '01234567-89ab-4cde-8f01-23456789abcd'
  const otherId = 'c41f4547-9e97-4bf3-aec8-7345b6193608'
  const directory = `/assets/goal-visualizations/physik/${id}`
  const retainedUrl = `${directory}/${id}.png`
  const activeUrl = `${directory}/${id}.he-20261201.png`
  const outputUrl = `${directory}/image.png`
  // Two valid one-pixel PNGs: the retained image is red and its successor is blue.
  const retained = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC', 'base64')
  const current = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNgYPgPAAEDAQAIicLsAAAAAElFTkSuQmCC', 'base64')
  const sha256 = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex')
  function writeImage(url: string, bytes: Buffer) {
    const path = join(fixture, 'app/public', url.slice(1))
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, bytes)
    return path
  }
  const oldSource = writeImage(retainedUrl, retained)
  const source = writeImage(activeUrl, current)
  const binding = {
    subject: 'physik', goalId: id, visualizationState: 'available',
    imageUrl: activeUrl, assetSha256: `sha256:${sha256(current)}`,
  }
  function writeLedger(records: (typeof binding)[]) {
    const path = join(fixture, 'curricula/DE/Gymnasium/quality/goal-visualization-qa/physik.qa.json')
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, JSON.stringify({ schemaVersion: 1, subject: 'physik', records }))
  }
  const activeLink = {
    type: 'goal-visualization', resourceType: 'image', role: 'primary', skillpilotId: id,
    title: 'Color sample', provider: 'Test fixture', description: 'One colored pixel',
    altText: 'One blue pixel', license: 'CC0', reviewStatus: 'pilot', lang: 'en', url: activeUrl,
  }
  const example = { goals: [{ id, resourceLinks: [activeLink] }] }
  const originalExample = structuredClone(example)
  writeLedger([binding])
  const selectionErrors: string[] = []
  const selected = selectGoalVisualizationAssets(example, 'physik', selectionErrors, fixture)
  assert.deepEqual(selectionErrors, [])
  assert.equal(selected.length, 1)
  const [asset] = selected
  assert.equal(asset.sourcePublicUrl, activeUrl)
  assert.equal(asset.sourcePath, source)
  assert.deepEqual(readFileSync(asset.sourcePath), current)
  assert.equal(asset.crc32, crc32(current) >>> 0)
  assert.equal(asset.record.mediaType, 'image/png')
  assert.equal(asset.record.bytes, current.length)
  assert.equal(asset.record.sha256, sha256(current))
  assert.equal(asset.record.packagePath, outputUrl.slice(1))
  assert.equal(asset.record.publicUrl, outputUrl)
  const packaged = sanitizeJsonForPackage(example, 'canonical-landscape', undefined,
    new Map([[asset.sourcePublicUrl, asset.record.publicUrl]]))
  assert.deepEqual(packaged, { goals: [{ id, resourceLinks: [{ ...activeLink, url: outputUrl }] }] })
  assert.deepEqual(example, originalExample)
  assert.deepEqual(readFileSync(oldSource), retained)

  function expectRejected(url: string, records: (typeof binding)[], label: string) {
    writeLedger(records)
    const errors: string[] = []
    const selection = selectGoalVisualizationAssets({ goals: [{ id, resourceLinks: [{ ...activeLink, url }] }] },
      'physik', errors, fixture)
    assert.deepEqual(selection, [], label)
    assert(errors.length > 0, label)
  }
  expectRejected(activeUrl, [], 'an unbound version is rejected')
  expectRejected(activeUrl, [{ ...binding, assetSha256: `sha256:${sha256(retained)}` }], 'a stale digest is rejected')
  expectRejected(activeUrl, [{ ...binding, goalId: otherId }], 'the binding belongs to the containing goal')
  const wrongDirectory = activeUrl.replace(`/${id}/`, `/${otherId}/`)
  const wrongBasename = `${directory}/${otherId}.he-20261201.png`
  for (const url of [wrongDirectory, wrongBasename]) {
    writeImage(url, current)
    expectRejected(url, [{ ...binding, imageUrl: url }], 'both directory and basename belong to the goal')
  }

  writeLedger([binding])
  const duplicateErrors: string[] = []
  const overlapping = selectGoalVisualizationAssets({ goals: [{
    id, resourceLinks: [{ ...activeLink, url: retainedUrl }, activeLink],
  }] }, 'physik', duplicateErrors, fixture)
  assert.equal(overlapping.length, 1, 'two valid source paths cannot create two records for one archive path')
  assert.match(duplicateErrors.join('\n'), /duplicate|collision/iu)
} finally {
  rmSync(fixture, { recursive: true, force: true })
}
