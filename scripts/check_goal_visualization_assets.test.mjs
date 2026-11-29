import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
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
function fixture({ goals, courseFiles, runtimeOverrides = {} }) {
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
