// SPDX-License-Identifier: Apache-2.0
// Read-only comparison. Run from the repository root with tsx.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { auditTransitiveMinimality } from '../../../../../../app/scripts/auditTransitiveMinimality.ts'
import { loadCanonicalCatalog } from '../../../../../../app/scripts/deriveKnowledgeContext.ts'
import { KnowledgeContextIndex } from '../../../../../../app/scripts/lib/knowledgeContext.ts'
import { prepareLandscapeEntries } from '../../../../../../app/src/hooks/useLandscapes.ts'
import type { SkillLandscape } from '../../../../../../app/src/landscapeTypes.ts'
import { collectCompositionProjectionRoleGoalIds, type CompositionView } from '../../../../../../app/src/utils/authoring/compositionViewAuthoring.ts'
import { courseOfTaskRule, tasksOutsideCourse } from '../../../../../../app/src/utils/courseTaskScope.ts'
import { goalMatchesFilters } from '../../../../../../app/src/utils/goalFilters.ts'

const root = 'curricula/DE/Gymnasium/'
const catalog = loadCanonicalCatalog(resolve(root, 'canonical'))
const math = catalog.find(doc => doc.subject === 'Mathematik')!
const base = 'ec0e240b4018601c7e8d73826123b2a5b744892f'
function previous<T>(path: string): T {
  return JSON.parse(execFileSync('git', ['show', base + ':' + path], { maxBuffer: 40e6, encoding: 'utf8' }))
}
const original = previous<typeof math>(root + 'canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json')
const short = (id: string) => id.split(':').at(-1)!.slice(0, 8)
const byId = new Map(math.goals.map(goal => [short(goal.id), goal]))
assert.equal(byId.size, math.goals.length)
const id = (s: string) => byId.get(s)!.id
const key = (s: string) => math.landscapeId + ':' + id(s)
const details = process.argv.includes('--details')

// The replay in build-view-delta.mts reconstructs every pre-split authoring field.
const sha = (v: Buffer | string) => createHash('sha256').update(v).digest('hex')
assert.equal(sha(JSON.stringify(math, null, 2) + '\n'),
  'adc7bd6d321d77a9772ae2b35a2c0b94c055cb9c4651034ce7666a148ba53f33', 'Mathematik nach der Überarbeitung')
const coordinates = 'b2fab23f'
const translation = 'f198e1c7'
const movementTest = '0908a10d'
const rootsTest = 'd4c44697'
const added = [coordinates, translation, movementTest, rootsTest]
const delta: [string, string[], string[]][] = [
  ['22b66c1e', ['304111dd', 'a9ed219d'], [coordinates, '4eeab7d5']],
  ['9a0987cd', ['22b66c1e'], ['22b66c1e', '05012547', '74dc4b0d']],
  ['4f64f771', ['22b66c1e'], [coordinates, 'f8704a7b', '82597dfb']],
  ['5922affd', ['22b66c1e'], ['22b66c1e', '9023226b']],
  ['9b339361', ['8e18154d'], ['22b66c1e', '05012547']],
]
for (const [s, was, now] of delta) {
  assert.deepEqual(byId.get(s)!.requires, now.map(id), s)
  assert.deepEqual(original.goals.find(g => g.id === id(s))!.requires, was.map(id), s)
}
assert.deepEqual(byId.get(coordinates)!.requires, ['25593605', 'f6b13b8e', '71cec9fb'].map(id))
assert.deepEqual(byId.get(translation)!.requires, ['22b66c1e', '94b48b93'].map(id))
assert.deepEqual(byId.get('a7fb1a7a')!.requires, ['4f64f771'].map(id))
assert.deepEqual(math.goals.filter(g => !added.includes(short(g.id))).map(g => g.id), original.goals.map(g => g.id))
assert.equal(sha(JSON.stringify(original, null, 2) + '\n'),
  '48043cceb5b7ca56a7d7cf8dcfe80999d6e59350ee2bcd0d1a67d4b85bd9880b', 'Mathematik ec0e240b40')
const sources = {
  'HE/lower-secondary/kerncurriculum_mathematik_gymnasium.pdf': 'e9f33cbf4a9c7839670a98ce4b4676abc12d76536c7b7a113782f8c4c1ec05bd',
  'HE/upper-secondary/kerncurriculum_gymnasiale_oberstufe-mathematik.pdf': 'd53bd18522ee045c9b3142a9576eb3fef0a212b6a1e712d50fc084856dae5953',
  'BY/raw/Gymnasium_Mathematik_Jgst_6.pdf': '7946cf013451130b0494b3d27ffcace046aa2ad446409c18a74e77e45d566b87',
  'BY/raw/Gymnasium_Mathematik_Jgst_12_Vertiefungskurs.pdf': '0c999c585ec65ed7f167d0d07b6a40fe12d435cbcffed56c39f44674f684e138',
}
for (const [file, hash] of Object.entries(sources)) {
  assert.equal(sha(readFileSync(root + 'input/' + file)), hash, file)
}

function index(doc: typeof math) {
  const version = catalog.map(g => g === math ? doc : g)
  const audit = auditTransitiveMinimality(version, [math.landscapeId])
  assert.deepEqual(audit.findings, [])
  assert.deepEqual(audit.atomicNormalFormFindings, [])
  return new KnowledgeContextIndex(version)
}
const before = index(original)
const after = index(math)
// A card may leave the course only if no remaining task needs the skill.
// Check expanded cluster requirements in all subjects, including Physics.
const rootsOfUnity = key('8e18154d')
const consumers = catalog.flatMap(subject => after.graph.atomicKeys(subject.landscapeId))
  .filter(goal => after.graph.directAtomicRequires(goal).includes(rootsOfUnity))
assert.deepEqual(consumers, [key(rootsTest)], 'Revisit the course boundary if a later goal needs roots of unity')
// For each context: |W| before/after, regular targets, course exclusions,
// inactive authored preparations. An inactive placement is not learner demand.
const expected: Record<string, number[]> = {
  [coordinates]: [0, 5, 0, 0, 0],
  [translation]: [0, 23, 10, 0, 54],
  [movementTest]: [0, 24, 10, 0, 54],
  [rootsTest]: [0, 67, 2, 0, 54],
  '22b66c1e': [48, 21, 70, 0, 11],
  '9a0987cd': [49, 26, 70, 0, 11],
  '5ba7b5aa': [50, 27, 70, 0, 11],
  '4f64f771': [49, 65, 70, 0, 11],
  'a7fb1a7a': [50, 66, 70, 0, 11],
  '5922affd': [49, 51, 70, 0, 11],
  'eda8580e': [59, 76, 34, 0, 11],
  '8e18154d': [50, 66, 36, 0, 11],
  '9b339361': [51, 25, 2, 0, 98],
  '34dc8c9b': [52, 26, 2, 0, 98],
  'a8525adc': [64, 89, 14, 14, 4],
}
const focus = Object.keys(expected)
const olderTests = ['34dc8c9b', 'a8525adc']
const tests = [...olderTests, movementTest, rootsTest]
const changed = catalog.flatMap(l => after.graph.atomicKeys(l.landscapeId)).filter(k => {
  const a = added.includes(short(k)) ? [] : before.securedKeys(k), b = after.securedKeys(k)
  return a.length !== b.length || a.some((x, i) => x !== b[i])
})
assert.deepEqual(changed.sort(), focus.map(key).sort())
assert.deepEqual(changed.filter(k => after.graph.kind(k) === 'assessment'), tests.map(key).sort())
const tables = ['b5062446', 'f378917f']
const matrix = ['304111dd', ...tables]
let oldPairs = 0, newPairs = 0
for (const s of focus) {
  const was = added.includes(s) ? [] : before.securedKeys(key(s))
  const now = after.securedKeys(key(s))
  assert.deepEqual([was.length, now.length], expected[s].slice(0, 2), s)
  oldPairs += was.length
  newPairs += now.length
  if (s !== coordinates) assert(now.includes(key(coordinates)), s)
  if (details) console.log(s, was.length, now.length, 'lost', was.filter(k => !now.includes(k)).map(short),
    'added', now.filter(k => !was.includes(k)).map(short))
}
function path(ctx: KnowledgeContextIndex, ...ids: string[]) {
  for (let i = 1; i < ids.length; ++i) {
    assert(ctx.graph.directAtomicRequires(key(ids[i - 1])).includes(key(ids[i])), ids.join(' → '))
  }
}
for (const ctx of [before, after]) {
  path(ctx, 'a8525adc', 'eda8580e', '8dc2c87a', '4d331ba0', '6f09c97e', 'b5062446')
}
path(before, '34dc8c9b', '9b339361', '8e18154d', '4f64f771', '22b66c1e')
path(after, '34dc8c9b', '9b339361', '22b66c1e', coordinates)
path(after, translation, '22b66c1e', coordinates)
for (const exam of olderTests) assert(!after.securedKeys(key(exam)).includes(key(translation)))
for (const t of tables) path(before, '22b66c1e', '304111dd', t)
for (const s of ['9a0987cd', '9b339361']) path(after, s, '05012547', '0a6dab2e', 'ee48e811')
for (const s of ['22b66c1e', '9b339361', '34dc8c9b']) {
  for (const t of [...matrix, '9a0987cd', '4f64f771', '8e18154d']) {
    assert(!after.securedKeys(key(s)).includes(key(t)), s + ' needs ' + t)
  }
}

// Default scopes of the 100 views. Follow the same target, course and cut
// rules as compare-boards.mts, tracking roles separately from authored entries.
function readScope(doc: typeof math, context: KnowledgeContextIndex) {
  const source = doc as SkillLandscape
  const [{ goals }] = prepareLandscapeEntries([structuredClone(source)])
  const goalById = new Map(goals.map(g => [g.id, g]))
  const roots = new Map([[doc.landscapeId, goals.find(g => g.tags?.includes('root'))!.id]])
  return (view: CompositionView) => {
    const { courseProfile, jurisdiction, durationModel } = view.scope
    const course = courseOfTaskRule(source, courseProfile, jurisdiction)
    const filters = [course, jurisdiction, durationModel].filter((s): s is string => !!s)
    const excluded = tasksOutsideCourse(goals, course)
    const { targetGoalIds, prerequisiteOnlyGoalIds } = collectCompositionProjectionRoleGoalIds(view.rootNodes, goalById, roots)
    const offered = new Set([...targetGoalIds].filter(s => {
      const g = goalById.get(s)!
      return !g.contains.length && g.type !== 'cluster' && goalMatchesFilters(g, filters)
    }))
    const targets = new Set([...offered].filter(s => !excluded.has(s)).map(s => doc.landscapeId + ':' + s))
    function closure(start: Iterable<string>) {
      const result = new Set(start)
      for (const k of result) for (const j of context.graph.directAtomicRequires(k)) {
        if (!excluded.has(j.split(':').at(-1)!)) result.add(j)
      }
      return result
    }
    const all = closure(targets)
    const endpoints = [...targets].filter(k => ['assessment', 'memory'].includes(context.graph.kind(k)))
    const reached = closure(endpoints)
    return { targets, all, reached, offered, prerequisiteOnlyGoalIds, endpoints }
  }
}

const initial = readScope(original, before)
const current = readScope(math, after)
const dir = root + 'composition-views/mathematik/'
const files = readdirSync(dir).filter(name => name.endsWith('.view.json')).sort()
assert.equal(files.length, 100)
const roles = new Map(focus.map(s => [s, { target: [] as string[], cut: [] as string[], inactive: [] as string[] }]))
const changes: Record<string, string[]> = {}
const by = ['de-by-lk', 'de-by-sekii-lk']
const he = ['gk-g8', 'gk-g9', 'gk', 'lk-g8', 'lk-g9', 'lk', 'sekii-gk', 'sekii-lk'].map(suffix => 'de-he-' + suffix)
const shifted = [...by, ...he]
const basicWithDeck: string[] = []
for (const file of files) {
  const view: CompositionView = JSON.parse(readFileSync(dir + file, 'utf8'))
  const name = file.replace('.view.json', '')
  const prev = initial(previous<CompositionView>(dir + file)), next = current(view)
  if (view.scope.courseProfile === 'GK' && next.targets.has(key('1eb0b286'))) {
    basicWithDeck.push(name)
    assert(!next.all.has(rootsOfUnity), name)
    for (const goal of ['5922affd', '4f64f771']) assert(next.targets.has(key(goal)), name)
  }
  for (const attr of ['all', 'reached'] as const) {
    for (const k of next[attr]) if (!prev[attr].has(k)) (changes[attr + '+' + short(k)] ??= []).push(name)
    for (const k of prev[attr]) if (!next[attr].has(k)) (changes[attr + '-' + short(k)] ??= []).push(name)
  }
  const here = shifted.includes(name)
  const additions = [...(here ? [translation, movementTest] : []), ...(by.includes(name) ? [rootsTest] : [])]
  assert.deepEqual(next.targets, new Set([...prev.targets, ...additions.map(key)]), file)
  const prepared = next.targets.has(key('22b66c1e'))
  assert.equal(next.all.has(key(coordinates)), prepared, file)
  assert.equal(next.prerequisiteOnlyGoalIds.has(id(coordinates)), prepared, file)
  assert.deepEqual(next.offered, new Set([...prev.offered, ...additions.map(id)]), file)
  for (const [s, row] of roles) {
    if (next.targets.has(key(s))) row.target.push(name)
    else if (s !== coordinates) {
      assert(!next.all.has(key(s)), file + ' unexpected preparation ' + s)
      if (next.offered.has(id(s))) row.cut.push(name)
      else if (next.prerequisiteOnlyGoalIds.has(id(s))) row.inactive.push(name)
    }
  }

  // This is a union of paths from available tasks and decks, not a stored completion.
  const lost = new Set(by.includes(name) ? matrix.map(key) : [])
  assert.deepEqual(new Set([...prev.reached].filter(k => !next.reached.has(k))), lost, file)
  for (const k of lost) {
    assert(next.targets.has(k))
    assert.deepEqual(prev.endpoints.filter(e => before.graph.reach(e).has(k)), [key('34dc8c9b')])
  }
  if (name === 'de-he-lk') {
    assert(next.targets.has(key('e4656e83')))
    const claims = byId.get('e4656e83')!.examData!.coveredGoalIds as string[]
    assert(matrix.every(t => claims.includes(id(t)) && after.graph.reach(key('e4656e83')).has(key(t))))
  }
}

assert.deepEqual(basicWithDeck.sort(), [
  ...['bb', 'be', 'de', 'hb', 'hh'].flatMap(state => ['de-' + state + '-gk', 'de-' + state + '-sekii-gk']),
  ...he.filter(name => name.includes('-gk')),
].sort())
if (details) {
  console.log('Pairs', oldPairs, newPairs, JSON.stringify(changes))
  console.log('roles', [...roles].map(([s,r]) => [s,r.target.length,r.cut.length,r.inactive.length]))
}
const additionScopes = roles.get('22b66c1e')!.target
const examScopes = roles.get('a8525adc')!.target
const upper = (scope: string) => scope.includes('-sekii-')
assert.deepEqual(changes, {
  ['all+' + coordinates]: additionScopes,
  ['all+' + translation]: shifted,
  ['all+' + movementTest]: shifted,
  ['all+' + rootsTest]: by,
  ['reached+' + movementTest]: shifted,
  ['reached+' + rootsTest]: by,
  ['reached+' + translation]: shifted,
  ['reached+' + coordinates]: additionScopes.filter(s => examScopes.includes(s) || shifted.includes(s)),
  'reached+22b66c1e': he.filter(name => name.includes('-gk')),
  'all+82597dfb': additionScopes.filter(upper),
  'reached+82597dfb': additionScopes.filter(s => upper(s) && (examScopes.includes(s) || by.includes(s))),
  'all+74dc4b0d': by,
  ...Object.fromEntries(matrix.map(s => ['reached-' + s, by])),
})
for (const [s, row] of roles) {
  assert.deepEqual([row.target.length, row.cut.length, row.inactive.length], expected[s].slice(2), s)
  if (s === '9b339361' || s === '34dc8c9b') assert.deepEqual(row.target, by)
  if (s === translation || s === movementTest) assert.deepEqual(row.target, shifted)
  if (s === rootsTest) assert.deepEqual(row.target, by)
  if (s === 'a8525adc') {
    assert(row.target.every(v => /^de-(bb|be|de|hb|he|hh)-(sekii-)?lk(-g[89])?$/.test(v)))
    assert.deepEqual(row.cut, row.target.map(v => v.replace('-lk', '-gk')))
  }

}

// Scoring and declared coverage are separate from prerequisite reach.
function task(s: string, passing: number, weights: number[], claims: string[]) {
  const exam = byId.get(s)!.examData!
  const score = exam.scoring as { maxPoints: number; passingPoints: number; steps: { points: number }[] }
  assert.deepEqual(score.steps.map(step => step.points), weights)
  assert.deepEqual([score.passingPoints, score.maxPoints], [passing, weights.reduce((sum, p) => sum + p)])
  assert.deepEqual(exam.coveredGoalIds, claims.map(id))
  assert(claims.every(t => after.securedKeys(key(s)).includes(key(t))))
  return String(exam.taskContent)
}
assert.equal(oldPairs, 571)
assert.equal(newPairs, 657)
for (const [s,target] of [[movementTest, translation], [rootsTest, '8e18154d']]) {
  const goal = byId.get(s)!
  assert.deepEqual(goal.requires, [id(target)])
  assert.deepEqual(new Set(after.securedKeys(key(s))), new Set([key(target), ...after.securedKeys(key(target))]))
  assert.deepEqual(goal.applicability?.jurisdiction, s === movementTest ? ['DE-BY', 'DE-HE'] : ['DE-BY'])
  assert.equal(goal.examData!.reviewStatus, 'released')
}
assert.match(task(movementTest, 6, [4, 4], [translation]), /Ausgangspunkt/)
assert.match(task(rootsTest, 13, [4, 4, 4, 4], ['8e18154d']), /Winkelreihenfolge/)
assert.match(task('13319b05', 3, [6], ['199fe2ed', 'f6b13b8e', '44cb7404', '4eeab7d5']), /Höhenunterschied/)
assert.match(task('1b2bfd22', 3, [6], ['ee48e811', '0a6dab2e', '05012547', '26f668a0']), /Bogenbedarf/)
assert.equal(24.75 - (-8.5), 33.25)
assert(Math.abs(12 * (2/3 + 0.25 + 2**-2) - 14) < 1e-12)
const oldExam = original.goals.find(g => g.id === id('a8525adc'))!
const revised = byId.get('a8525adc')!
assert.deepEqual(oldExam.requires, revised.requires)
assert.deepEqual(oldExam.examData!.coveredGoalIds, revised.examData!.coveredGoalIds)
const legacy = oldExam.examData!.scoring as { passingPoints: number; steps: { points: number }[] }
assert.equal(legacy.passingPoints, 10)
assert.deepEqual(legacy.steps.map(row => row.points), [6, 4, 5, 5])
assert.doesNotMatch(String(oldExam.examData!.taskContent), /Division|Quotient|dividieren/i)
const q4 = task('a8525adc', 17, [4, 4, 4, 4, 4], ['5922affd', 'eda8580e', '9a0987cd', '5ba7b5aa', 'a7fb1a7a'])
assert.match(q4, /konjugierten Zahl.*Bildpunkt.*Division.*Matrix/s)
const software = task('34dc8c9b', 11, [6, 2, 2, 2], ['9b339361'])
assert.match(software, /Screenshot.*Iterationsgrenze.*> 2/s)

// Independent computations. No pass or new assessment is issued.
type Pair = [number, number]
function times([a, b]: Pair, [x, y]: Pair): Pair { return [a*x - b*y, a*y + b*x] }
function orbit(c: Pair, n: number): Pair[] {
  const points: Pair[] = [[0, 0]]
  for (let j = 0; j < n; ++j) {
    const [x, y] = times(points[j], points[j])
    points.push([x + c[0], y + c[1]])
  }
  return points
}
assert.deepEqual([1/2 - (-1), -3 - 2], [1.5, -5])
assert.deepEqual(times([1, 2], [3, -1]), [5, 5])
assert.deepEqual(times([1, 2], [3, 1]), [1, 7])
assert.deepEqual(times([3, -1], [3, 1]), [10, 0])
assert(Math.abs(Math.hypot(-1, 1) - Math.SQRT2) < 1e-12)
assert(Math.abs(Math.atan2(1, -1) - 3 * Math.PI / 4) < 1e-12)
assert.deepEqual(times([0, 2], [2, 3]), [-6, 4])
assert.deepEqual(times([0, -0.5], [-6, 4]), [2, 3])
for (const y of [-3, 3]) {
  const [a, b] = times([2, y], [2, y])
  assert.deepEqual([a - 8 + 13, b - 4*y], [0, 0])
  assert.equal(2**2 + y**2, 13)
}
assert.equal(Math.atan2(3, 2).toFixed(3), '0.983')
assert.deepEqual(times([0, 1], [1, 0]), [0, 1])
assert.deepEqual(times([0, 1], [0, 1]), [-1, 0])
for (const y of [-2, 2]) {
  const [a, b] = times([-3, y], [-3, y])
  assert.deepEqual([a - 18 + 13, b + 6*y], [0, 0])
}
assert.deepEqual(times([-1, 1], [3, 1]), [-4, 2])
assert.deepEqual(times([-1, 1], [-1, -2]), [3, 1])
assert.deepEqual(times([-2, -2], [1, 0]), [-2, -2])
assert.deepEqual(times([-2, -2], [0, 1]), [2, -2])
assert.deepEqual(times([-2, -2], [2, -1]), [-6, -2])
// The two complementary shifts start at the same point.
assert.deepEqual([2 - 3, -1 + 1], [-1, 0])
assert.deepEqual([2 + 3, -1 - 1], [5, -2])
for (const z of [[1, 0], [0, 1], [-1, 0], [0, -1]] as Pair[]) {
  const q = times(z, z)
  const [x, y] = times(q, q)
  assert(x === 1 && y === 0)
}
assert.deepEqual(orbit([-2, 0], 3), [[0, 0], [-2, 0], [2, 0], [2, 0]])
assert.deepEqual(orbit([1, 1], 2), [[0, 0], [1, 1], [1, 3]])
assert(1**2 + 3**2 > 4)
// A cutoff of ten steps misses this escape. The test is strictly greater than two.
const escape = (c: Pair) => orbit(c, 12).findIndex(([x, y]) => x*x + y*y > 4)
assert.equal(escape([-2, 0]), -1)
assert.equal(escape([-1, 0]), -1)
assert.equal(escape([1, 0]), 3)
assert.equal(escape([0.3, 0]), 12)
console.log('Checked', focus.length, 'contexts,', tests.length, 'assessments,', files.length, 'math views')
