import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const checker = path.join(path.dirname(fileURLToPath(import.meta.url)), 'check_goal_visualization_assets.mjs')
const runtimeRoots = ['app/public/assets/goal-visualizations', 'backend/src/main/resources/static/assets/goal-visualizations']
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>\n'

function link(goalId, url, extra = {}) {
  return { type: 'goal-visualization', resourceType: 'image', role: 'primary', skillpilotId: goalId, title: 'Figure', url,
    provider: 'SkillPilot', altText: 'A plain description.', lang: 'en', license: 'CC BY 4.0', reviewStatus: 'pilot', ...extra }
}

// A repository with an empty Gymnasium catalog and one course whose images are deployed to both runtime roots.
function fixture({ goals = [], courseFiles = {}, runtimeOverrides = {}, gymnasiumFiles = {} }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'goal-visualization-check-'))
  const write = (relativePath, content) => {
    fs.mkdirSync(path.dirname(path.join(root, relativePath)), { recursive: true })
    fs.writeFileSync(path.join(root, relativePath), content)
  }
  fs.mkdirSync(path.join(root, 'curricula/DE/Gymnasium/canonical'), { recursive: true })
  fs.mkdirSync(path.join(root, 'curricula/DE/Gymnasium/visualizations'), { recursive: true })
  write('scripts/config/historical-goal-visualization-assets.json', JSON.stringify({ schemaVersion: 1, assets: [] }))
  const course = 'curricula/US/Example/course'
  write(`${course}/json/COURSE.en.json`, JSON.stringify({ landscapeId: 'course', goals }))
  write(`${course}/json/course_u1_deck.en.json`, JSON.stringify({ cards: [] }))
  for (const [relativePath, content] of Object.entries(courseFiles)) {
    write(`${course}/static/assets/goal-visualizations/${relativePath}`, content)
    for (const runtimeRoot of runtimeRoots) {
      write(`${runtimeRoot}/${relativePath}`, runtimeOverrides[relativePath] ?? content)
    }
  }
  for (const [relativePath, content] of Object.entries(gymnasiumFiles)) write(relativePath, content)
  return root
}

function check(root) {
  const result = spawnSync(process.execPath, [checker], { env: { ...process.env, GOAL_VISUALIZATION_CHECK_ROOT: root }, encoding: 'utf8' })
  fs.rmSync(root, { recursive: true, force: true })
  return { status: result.status, output: `${result.stdout}${result.stderr}` }
}

test('a linked course image with identical runtime copies passes, and one figure may serve two goals', () => {
  const result = check(fixture({
    goals: [
      { id: 'g1', resourceLinks: [link('g1', '/assets/goal-visualizations/course/a.png')] },
      { id: 'g2', resourceLinks: [link('g2', '/assets/goal-visualizations/course/graph.svg')] },
      { id: 'g3', resourceLinks: [link('g3', '/assets/goal-visualizations/course/graph.svg')] },
    ],
    courseFiles: { 'course/a.png': 'png bytes', 'course/graph.svg': svg },
  }))
  assert.equal(result.status, 0, result.output)
  assert.match(result.output, /passed for 3 link\(s\)/)
})

test('an unlinked course raster image is an orphan in the course folder and in both runtime copies', () => {
  const result = check(fixture({ goals: [{ id: 'g1' }], courseFiles: { 'course/a.png': 'png bytes' } }))
  assert.equal(result.status, 1)
  assert.equal((result.output.match(/orphan image/g) ?? []).length, 3, result.output)
})

test('a runtime copy that differs from the course asset fails', () => {
  const result = check(fixture({
    goals: [{ id: 'g1', resourceLinks: [link('g1', '/assets/goal-visualizations/course/a.png')] }],
    courseFiles: { 'course/a.png': 'png bytes' },
    runtimeOverrides: { 'course/a.png': 'other bytes' },
  }))
  assert.equal(result.status, 1)
  assert.match(result.output, /asset hashes differ/)
})

test('a course link without alt text, with a foreign skillpilotId or a missing asset fails', () => {
  const result = check(fixture({
    goals: [
      { id: 'g1', resourceLinks: [link('g1', '/assets/goal-visualizations/course/a.png', { altText: ' ' })] },
      { id: 'g2', resourceLinks: [link('other', '/assets/goal-visualizations/course/b.png')] },
    ],
    courseFiles: { 'course/a.png': 'png bytes' },
  }))
  assert.equal(result.status, 1)
  assert.match(result.output, /missing altText/)
  assert.match(result.output, /skillpilotId must equal/)
  assert.match(result.output, /missing course asset/)
})

test('an English image edition with its own review status and identical copies passes', () => {
  const result = check(fixture({
    goals: [{ id: 'g1', resourceLinks: [link('g1', '/assets/goal-visualizations/course/a.png',
      { urlEn: '/assets/goal-visualizations/course/a.en.png', reviewStatusEn: 'pilot', altTextEn: 'An English description.' })] }],
    courseFiles: { 'course/a.png': 'png bytes', 'course/a.en.png': 'english png bytes' },
  }))
  assert.equal(result.status, 0, result.output)
})

test('an English image edition without its own status, with a stray copy or as the main file fails', () => {
  const result = check(fixture({
    goals: [
      { id: 'g1', resourceLinks: [link('g1', '/assets/goal-visualizations/course/a.png',
        { urlEn: '/assets/goal-visualizations/course/a.en.png' })] },
      { id: 'g2', resourceLinks: [link('g2', '/assets/goal-visualizations/course/b.png',
        { urlEn: '/assets/goal-visualizations/course/b.en.png', reviewStatusEn: 'pilot' })] },
      { id: 'g3', resourceLinks: [link('g3', '/assets/goal-visualizations/course/c.png',
        { urlEn: '/assets/goal-visualizations/course/c.png', reviewStatusEn: 'pilot' })] },
    ],
    courseFiles: { 'course/a.png': 'a', 'course/a.en.png': 'a en', 'course/b.png': 'b', 'course/b.en.png': 'b en',
      'course/c.png': 'c' },
    runtimeOverrides: { 'course/b.en.png': 'other english bytes' },
  }))
  assert.equal(result.status, 1)
  assert.match(result.output, /needs its own reviewStatusEn/)
  assert.match(result.output, /asset hashes differ for course\/b\.en\.png/)
  assert.match(result.output, /urlEn must name a file of its own/)
})

const datedGoalId = 'c6059499-0c5f-484d-8be3-3fb882c245ab'
const datedUrl = `/assets/goal-visualizations/physik/${datedGoalId}/${datedGoalId}.he-p3-20261201.png`
const datedBytes = 'fixture image bytes'
const datedHash = `sha256:${createHash('sha256').update(datedBytes).digest('hex')}`

function datedFixture({ goalId = datedGoalId, url = datedUrl, qaUrl = url, qaSubject = 'physik', qaState = 'available',
  hash = datedHash } = {}) {
  const relativePath = url.slice('/assets/goal-visualizations/'.length)
  const gymnasiumFiles = {
    'curricula/DE/Gymnasium/canonical/PHYSIK.json': JSON.stringify({
      subject: 'Physik',
      goals: [{ id: goalId, resourceLinks: [link(goalId, url)] }],
    }),
    'curricula/DE/Gymnasium/quality/goal-visualization-qa/physik.qa.json': JSON.stringify({
      schemaVersion: 1,
      subject: 'physik',
      records: [{
        subject: qaSubject, goalId, imageUrl: qaUrl,
        visualizationState: qaState, assetSha256: hash,
      }],
    }),
    [`curricula/DE/Gymnasium/visualizations/${relativePath}`]: datedBytes,
    [`curricula/DE/Gymnasium/visualizations/${path.dirname(relativePath)}/prompt.de.md`]: 'Fixture prompt',
  }
  for (const runtime of runtimeRoots) gymnasiumFiles[`${runtime}/${relativePath}`] = datedBytes
  return fixture({ gymnasiumFiles })
}

test('a dated Gymnasium image can use its active subject QA binding', () => {
  for (const url of [datedUrl, datedUrl.replace('.png', '.jpg')]) {
    const result = check(datedFixture({ url }))
    assert.equal(result.status, 0, result.output)
  }
})

test('an older goal ID with five characters in its third group keeps its dated image', () => {
  const goalId = '237feda9-e701-56ae0-c47d-e814a35ac70e'
  const result = check(datedFixture({ goalId, url: datedUrl.replaceAll(datedGoalId, goalId) }))
  assert.equal(result.status, 0, result.output)
})

test('identical dated image copies must still match the active QA digest', () => {
  const result = check(datedFixture({ hash: `sha256:${'0'.repeat(64)}` }))
  assert.equal(result.status, 1)
  assert.match(result.output, /dated edition hash differs from QA/)
})

test('a dated Gymnasium image fails if its scope, path, or QA binding is invalid', () => {
  for (const options of [
    { qaUrl: datedUrl.replace('20261201', '20261202') },
    { qaSubject: 'chemie' },
    { qaState: 'missing' },
    { url: datedUrl.replace('/physik/', '/chemie/') },
    { url: datedUrl.replace('.he-p3-20261201.png', '.he.p3-20261201.png') },
    { url: datedUrl.replace('.png', '.jpeg') },
  ]) {
    const result = check(datedFixture(options))
    assert.equal(result.status, 1, result.output)
    assert.match(result.output, /image filename must be .* or a QA-bound dated edition/)
  }
})

const retiredRelativePath = datedUrl.slice('/assets/goal-visualizations/'.length)
const successorUrl = datedUrl.replace('20261201', '20261202')
const successorRelativePath = successorUrl.slice('/assets/goal-visualizations/'.length)
const archivedReviewPath = 'curricula/DE/Gymnasium/quality/goal-visualization-review/fixture-archive.json'

function retiredDatedFixture({ entryOverrides = {}, witnessOverrides = {}, runtimeBytes = datedBytes,
  omitEntry = false, omitWitness = false } = {}) {
  const root = datedFixture({ url: successorUrl })
  const write = (relativePath, content) => {
    const file = path.join(root, relativePath)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, content)
  }
  const canonical = 'curricula/DE/Gymnasium/visualizations/' + retiredRelativePath
  const publicPath = 'app/public/assets/goal-visualizations/' + retiredRelativePath
  const review = JSON.stringify({
    schemaVersion: 1,
    rows: [{
      goalId: datedGoalId, newCanonical: canonical, newPublic: publicPath,
      newSha256: datedHash, reviewAgainstCurrentWording: { decision: 'keep' }, ...witnessOverrides,
    }],
  })
  if (!omitWitness) write(archivedReviewPath, review)
  const assets = omitEntry ? [] : [{
    path: retiredRelativePath, sha256: datedHash.slice('sha256:'.length),
    supersededBy: successorRelativePath, reviewEvidencePath: archivedReviewPath,
    reviewEvidenceSha256: `sha256:${createHash('sha256').update(review).digest('hex')}`,
    ...entryOverrides,
  }]
  write('scripts/config/historical-goal-visualization-assets.json', JSON.stringify({ schemaVersion: 1, assets }))
  write(canonical, datedBytes)
  for (const runtimeRoot of runtimeRoots) write(`${runtimeRoot}/${retiredRelativePath}`, runtimeBytes)
  return root
}

test('retired dated image stays only with the archived exact positive review and same-goal active successor', () => {
  const result = check(retiredDatedFixture())
  assert.equal(result.status, 0, result.output)
})

test('retired dated image rejects absent, wrong-goal, wrong-path, wrong-hash or rejected archive witnesses', () => {
  for (const changes of [
    { omitWitness: true },
    { witnessOverrides: { goalId: '10000000-0000-0000-0000-000000000000' } },
    { witnessOverrides: { newCanonical: 'curricula/DE/Gymnasium/visualizations/' + successorRelativePath } },
    { witnessOverrides: { newPublic: 'app/public/assets/goal-visualizations/' + successorRelativePath } },
    { witnessOverrides: { newSha256: `sha256:${'0'.repeat(64)}` } },
    { witnessOverrides: { reviewAgainstCurrentWording: { decision: 'reject' } } },
    { entryOverrides: { reviewEvidenceSha256: `sha256:${'0'.repeat(64)}` } },
    { entryOverrides: { sha256: '0'.repeat(64) } },
  ]) {
    const result = check(retiredDatedFixture(changes))
    assert.equal(result.status, 1, result.output)
    assert.match(result.output, /lacks an exact archived positive review/)
  }
})

test('retired dated image rejects a successor of another goal or an unlinked same-goal successor', () => {
  const mismatch = check(retiredDatedFixture({ entryOverrides: {
    supersededBy: successorRelativePath.replaceAll(datedGoalId, '10000000-0000-0000-0000-000000000000'),
  } }))
  assert.equal(mismatch.status, 1, mismatch.output)
  assert.match(mismatch.output, /successor must belong to the same goal/)
  const unlinked = check(retiredDatedFixture({ entryOverrides: {
    supersededBy: successorRelativePath.replace('20261202', '20261203'),
  } }))
  assert.equal(unlinked.status, 1, unlinked.output)
  assert.match(unlinked.output, /successor chain does not reach the current primary of its goal/)
})

test('retired dated image still demands all three historical copies match the witnessed digest', () => {
  const result = check(retiredDatedFixture({ runtimeBytes: 'tampered runtime bytes' }))
  assert.equal(result.status, 1, result.output)
  assert.match(result.output, /pinned historical asset hash changed/)
})

test('an unbound retired dated image remains an orphan in all three copies', () => {
  const result = check(retiredDatedFixture({ omitEntry: true }))
  assert.equal(result.status, 1, result.output)
  assert.equal((result.output.match(/orphan image/g) ?? []).length, 3, result.output)
})

function chainedRetiredDatedFixture({ cycle = false, missing = false, foreign = false } = {}) {
  const root = retiredDatedFixture()
  const actualUrl = successorUrl.replace('20261202', '20261203')
  const actualPath = actualUrl.slice('/assets/goal-visualizations/'.length)
  const canonicalRoot = 'curricula/DE/Gymnasium/visualizations/'
  const publicRoot = 'app/public/assets/goal-visualizations/'
  const file = (relative) => path.join(root, relative)
  const read = (relative) => JSON.parse(fs.readFileSync(file(relative), 'utf8'))
  const write = (relative, object) => fs.writeFileSync(file(relative), JSON.stringify(object))
  const catPath = 'curricula/DE/Gymnasium/canonical/PHYSIK.json'
  const cat = read(catPath)
  cat.goals[0].resourceLinks[0].url = actualUrl
  write(catPath, cat)
  const qaPath = 'curricula/DE/Gymnasium/quality/goal-visualization-qa/physik.qa.json'
  const qa = read(qaPath)
  qa.records[0].imageUrl = actualUrl
  write(qaPath, qa)
  for (const prefix of [canonicalRoot, ...runtimeRoots.map(root => root + '/')]) {
    fs.copyFileSync(file(prefix + successorRelativePath), file(prefix + actualPath))
  }
  const archive2Path = archivedReviewPath.replace('archive.json', 'archive-2.json')
  const witness2 = {
    schemaVersion: 1, rows: [{
      goalId: foreign ? '10000000-0000-0000-0000-000000000000' : datedGoalId,
      newCanonical: canonicalRoot + successorRelativePath, newPublic: publicRoot + successorRelativePath,
      newSha256: datedHash, reviewAgainstCurrentWording: { decision: 'keep' },
    }],
  }
  write(archive2Path, witness2)
  const manifestPath = 'scripts/config/historical-goal-visualization-assets.json'
  const manifest = read(manifestPath)
  manifest.assets.push({
    path: successorRelativePath, sha256: datedHash.slice('sha256:'.length),
    supersededBy: cycle ? retiredRelativePath : missing ? actualPath.replace('20261203', '20261204') : actualPath,
    reviewEvidencePath: archive2Path,
    reviewEvidenceSha256: `sha256:${createHash('sha256').update(fs.readFileSync(file(archive2Path))).digest('hex')}`,
  })
  write(manifestPath, manifest)
  return root
}

test('a second retirement preserves the first archive and follows a fully witnessed same-goal chain', () => {
  const result = check(chainedRetiredDatedFixture())
  assert.equal(result.status, 0, result.output)
})

test('retired dated successor chains reject cycles, missing links, and a foreign-goal intermediate witness', () => {
  for (const [options, message] of [
    [{ cycle: true }, /successor chain has a cycle/],
    [{ missing: true }, /successor chain does not reach the current primary/],
    [{ foreign: true }, /lacks an exact archived positive review/],
  ]) {
    const result = check(chainedRetiredDatedFixture(options))
    assert.equal(result.status, 1, result.output)
    assert.match(result.output, message)
  }
})
