// SPDX-License-Identifier: Apache-2.0
/** The five M7 checks on the actual standalone course. Run with tsx, add --json for per-goal IDs. */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import { understandingReviewContext } from './lib/understandingReviewContext'
import { loadGoalBookUnitChaptersBuildInputs } from './goalBookModel'
import { fingerprintGoal } from './generateCurriculumQualityStatus'
import { validateSemanticAtomicityRecordShape } from './lib/semanticAtomicityRecordValidation'
import { hasCompletedDeepUnderstandingVisualizationReview, intersectStrictGoalGates } from './reportDeepUnderstandingRollout'
import { hasCompletedPositiveEvidenceReview, type PositiveGoalEvidenceReviewRecord } from './positiveGoalEvidenceProfileModel'

import { courseBookConfig, unitCourse, type UnitCourse } from './lib/unitCourses'

const atomicityRule = 'semantic-atomicity-v1'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const sha = (data: string | Buffer) => 'sha256:' + createHash('sha256').update(data).digest('hex')
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const unique = (ids: string[]) => new Set(ids)
type Evidence = { file: string; sha256: string }
/** Two independent readings of some learning goals. The batch is the file name the readings have kept. */
interface Review {
  batch: string
  goalIds: string[]
  contextSha256: string
  resolvedDescriptions: string[]
  readerA: Evidence
  readerB: Evidence
  synthesis: Evidence
  visuals: Evidence
  profiles: Evidence
  atomicity: Evidence
}
type Course = SkillLandscape & { courseQualityProfile?: { levels: { level: string; status: string }[] } }
type Visual = Parameters<typeof hasCompletedDeepUnderstandingVisualizationReview>[0]
  & { goalId: string; landscapeId: string; imageUrl: string; publicAssetPath: string }
interface Atomicity {
  goalId: string
  fingerprint: string
  status: string
}
function checkedFile(reviewDir: string, reference: Evidence) {
  assert.match(reference.file, /^[a-z0-9][a-z0-9.-]*$/, 'a review file must be in the course evidence folder')
  const bytes = readFileSync(resolve(reviewDir, reference.file))
  assert.equal(sha(bytes), reference.sha256, 'changed review: ' + reference.file)
  return bytes.toString('utf8')
}
function records<T>(text: string): T[] {
  return text.trim().split(/\r?\n/).map(line => JSON.parse(line))
}

export const reviewContext = (goals: Map<string, LearningGoal>, goalIds: readonly string[], definition = unitCourse()) =>
  understandingReviewContext(goals, goalIds, resolve(root, definition.directory))

export async function reportUnderstanding(definition: UnitCourse = unitCourse(), indexPath?: string) {
  const courseDir = resolve(root, definition.directory)
  const reviewDir = resolve(courseDir, 'reviews/understanding')
  const courseFile = resolve(courseDir, definition.catalog)
  const course: Course = read(courseFile)
  assert.equal(course.landscapeId, definition.landscapeId)
  const index: { schemaVersion: number; landscapeId: string; reviews: Review[]
    /** Later independent readings of goals whose text changed, in order, each bound to the texts it confirmed.
     * A later round binds a goal anew; an earlier round keeps the text it read. */
    followUp: { reading: Evidence; goals: Record<string, string> }[] } = read(indexPath ?? resolve(reviewDir, 'review-index.json'))
  assert.equal(index.schemaVersion, 2)
  assert.equal(index.landscapeId, course.landscapeId)
  const goals = new Map(course.goals.map(goal => [goal.id, goal]))
  assert.equal(goals.size, course.goals.length, 'duplicate goal in course')
  const scope = unique(course.goals.filter(goal => goal.semanticKind === 'curricularAtomic').map(goal => goal.id))
  assert.ok(scope.size > 0, 'empty understanding-goal inventory')
  const units = course.goals.filter(goal => goal.learningUnit)
  const unitOwners = units.flatMap(unit => (unit.contains ?? []).filter(id => scope.has(id)))
  assert.deepEqual([...unitOwners].sort(), [...scope].sort(), 'each understanding goal needs exactly one owner')
  const { records: visuals }: { records: Visual[] } = read(resolve(courseDir, 'goal-visualization-qa.json'))
  const criteriaSha = sha(readFileSync(resolve(root,
    'curricula/DE/Gymnasium/quality/goal-evidence/prompts/mathematik-positive-understanding-evidence-profile-criteria-v2.md')))
  // This validator checks actual bilingual question/lesson bindings, deck sources, contents and origins.
  execFileSync('python3', [resolve(courseDir, 'reviews/recall/check.py')], { cwd: root })
  const recall: { decisions: { id: string }[] } = read(resolve(courseDir, 'reviews/recall/decisions.json'))
  const gates = { D: new Set<string>(), P: new Set<string>(), A: new Set<string>(), M: unique(recall.decisions.map(d => d.id)), V: new Set<string>() }
  const editions = await Promise.all(['-de', ''].map(async suffix => {
    const configPath = courseBookConfig(definition, suffix ? 'de' : 'en')
    const { config, model } = await loadGoalBookUnitChaptersBuildInputs(configPath, root)
    assert.equal(config.language, suffix ? 'de' : 'en', 'incorrect book language')
    assert.equal(config.bookId, definition.bookId + suffix)
    assert.equal(resolve(root, config.landscapePath), courseFile, 'book must use the served catalog')
    assert.equal(resolve(root, config.goalVisualizationQaPath), resolve(courseDir, 'goal-visualization-qa.json'))
    return { paths: config.evidenceReviewPaths.map(path => resolve(root, path)),
      pages: new Map(model.pages.map(page => [page.goalId, page.evidenceReview])) }
  }))
  assert.ok(Array.isArray(index.followUp), 'follow-up readings must be a list of rounds')
  const followUps = new Map<string, string>()
  for (const round of index.followUp) {
    checkedFile(reviewDir, round.reading)
    for (const [id, fingerprint] of Object.entries(round.goals)) followUps.set(id, fingerprint)
  }
  for (const [id, fingerprint] of followUps) {
    assert.ok(scope.has(id), 'follow-up reading of an unknown goal: ' + id)
    assert.equal(fingerprintGoal(goals.get(id)!, atomicityRule), fingerprint, 'the text changed after its follow-up reading: ' + id)
  }
  const indexedSources = index.reviews.map(review => resolve(reviewDir, review.profiles.file)).sort()
  for (const edition of editions) assert.deepEqual([...edition.paths].sort(), indexedSources,
    'indexed profiles and published book sources must coincide')
  const reviewed = index.reviews.flatMap(review => review.goalIds)
  assert.deepEqual([...reviewed].sort(), [...scope].sort(), 'each understanding goal needs exactly one review')
  for (const review of index.reviews) {
    const expected = [...review.goalIds].sort()
    assert.ok(expected.length > 0, 'understanding review has no goals')
    assert.equal(reviewContext(goals, expected, definition), review.contextSha256, 'stale review context: ' + review.batch)
    for (const [source, ending] of [[review.readerA, '-review-a.md'], [review.readerB, '-review-b.md'],
      [review.synthesis, '-synthesis.md'], [review.visuals, '-visuals.md'], [review.profiles, '.jsonl'],
      [review.atomicity, '-atomicity.jsonl']] as const) {
      assert.equal(source.file, review.batch + ending, 'review artifact belongs to another batch or role')
    }
    assert.notEqual(review.readerA.sha256, review.readerB.sha256, 'two distinct independent readings required')
    for (const evidence of [review.readerA, review.readerB, review.synthesis, review.visuals]) checkedFile(reviewDir, evidence)
    assert.equal(unique(review.resolvedDescriptions).size, review.resolvedDescriptions.length)
    for (const id of review.resolvedDescriptions) {
      assert.ok(expected.includes(id), 'description synthesis assigned to the wrong review')
      gates.D.add(id)
    }
    const profiles = records<PositiveGoalEvidenceReviewRecord>(checkedFile(reviewDir, review.profiles))
    const decisions = records<Atomicity>(checkedFile(reviewDir, review.atomicity))
    assert.deepEqual(profiles.map(p => p.goalId).sort(), expected, 'wrong profile coverage')
    assert.deepEqual(decisions.map(a => a.goalId).sort(), expected, 'wrong atomicity coverage')
    for (const decision of decisions) {
      const goal = goals.get(decision.goalId)!
      const config = { landscapeId: course.landscapeId, reviewId: definition.shortKeyPrefix + 'atomicity', ruleVersion: atomicityRule }
      assert.deepEqual(validateSemanticAtomicityRecordShape(decision, config), [])
      assert.equal(decision.fingerprint, fingerprintGoal(goal, config.ruleVersion))
      if (decision.status === 'atomic') gates.A.add(goal.id)
    }
    for (const profile of profiles) {
      const goal = goals.get(profile.goalId)!
      assert.equal(profile.profileRuleVersion, 'positive-understanding-evidence-v2')
      assert.equal(profile.reviewCriteriaFingerprint, criteriaSha)
      // Both book loaders validate schema, goal, input and profile fingerprints against shipped content.
      for (const edition of editions) {
        const accepted = edition.pages.get(goal.id)
        assert.ok(accepted && accepted.status === profile.status && accepted.profileFingerprint === profile.profileFingerprint)
      }
      if (hasCompletedPositiveEvidenceReview(profile)) gates.P.add(goal.id)
      const images = goal.resourceLinks?.filter(link => link.type === 'goal-visualization') ?? []
      assert.ok(images.length > 0, 'missing visualization for ' + goal.id)
      for (const link of images) {
        for (const url of new Set([link.url, link.urlEn ?? link.url])) {
          const matches = visuals.filter(v => v.landscapeId === course.landscapeId && v.goalId === goal.id && v.imageUrl === url)
          assert.equal(matches.length, 1, 'unique image review required: ' + url)
          const [v] = matches
          assert.ok(url.startsWith('/assets/') && !url.includes('..'))
          const asset = resolve(courseDir, 'static' + url)
          assert.equal(resolve(root, v.publicAssetPath), asset)
          assert.equal(v.assetSha256, sha(readFileSync(asset)), 'changed image: ' + url)
          assert.ok(hasCompletedDeepUnderstandingVisualizationReview(v),
            'unresolved visualization review: ' + url)
        }
      }
      gates.V.add(goal.id)
    }
  }
  const complete = intersectStrictGoalGates(scope, Object.values(gates))
  const levels = course.courseQualityProfile?.levels ?? []
  if (levels.some(level => level.level === 'M7' && level.status === 'verified')) {
    assert.ok(levels.slice(0, 6).every(level => level.status === 'verified') && complete.length === scope.size,
      'M7 requires M6 and current decisions at all five gates for every understanding goal')
  }
  return {
    landscapeId: course.landscapeId, expected: scope.size,
    gates: Object.fromEntries(Object.entries(gates).map(([name, ids]) => [name, ids.size])),
    complete, open: [...scope].filter(id => !complete.includes(id)).sort(),
    units: units.map(unit => ({ unitId: unit.id, name: unit.shortKey,
      expected: (unit.contains ?? []).filter(id => scope.has(id)).length,
      complete: (unit.contains ?? []).filter(id => complete.includes(id)).length })),
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf('--course')
  assert(at < 0 || process.argv[at + 1], '--course requires a key or landscape ID')
  const definition = unitCourse(at < 0 ? undefined : process.argv[at + 1])
  const report = await reportUnderstanding(definition)
  console.log(process.argv.includes('--json') ? JSON.stringify(report, null, 2)
    : definition.title + ' understanding goals: ' + report.complete.length + '/' + report.expected
      + ' with all five checks; ' + JSON.stringify(report.gates))
}
