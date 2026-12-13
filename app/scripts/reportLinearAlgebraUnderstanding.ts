// SPDX-License-Identifier: Apache-2.0
/** The five M7 checks on the actual standalone course. Run with tsx, add --json for per-goal IDs. */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import { loadGoalBookUnitChaptersBuildInputs, stableGoalBookJson } from './goalBookModel'
import { fingerprintGoal } from './generateCurriculumQualityStatus'
import { validateSemanticAtomicityRecordShape } from './lib/semanticAtomicityRecordValidation'
import { hasCompletedDeepUnderstandingVisualizationReview, intersectStrictGoalGates } from './reportDeepUnderstandingRollout'
import { hasCompletedPositiveEvidenceReview, type PositiveGoalEvidenceReviewRecord } from './positiveGoalEvidenceProfileModel'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const courseDir = resolve(root, 'curricula/US/MIT_OCW/18.06-aligned')
const reviewDir = resolve(courseDir, 'reviews/understanding')
const courseFile = resolve(courseDir, 'json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json')
const sha = (data: string | Buffer) => 'sha256:' + createHash('sha256').update(data).digest('hex')
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const unique = (ids: string[]) => new Set(ids)
type Evidence = { file: string; sha256: string }
interface Review {
  unitId: string
  contextSha256: string
  resolvedDescriptions: string[]
  readerA: Evidence
  readerB: Evidence
  synthesis: Evidence
  visuals: Evidence
  profiles: Evidence
  atomicity: Evidence
}
type Course = SkillLandscape & { courseQualityProfile: { levels: { level: string; status: string }[] } }
type Visual = Parameters<typeof hasCompletedDeepUnderstandingVisualizationReview>[0]
  & { goalId: string; landscapeId: string; imageUrl: string; publicAssetPath: string }
interface Atomicity {
  goalId: string
  fingerprint: string
  status: string
}
function checkedFile(reference: Evidence) {
  assert.match(reference.file, /^[a-z0-9][a-z0-9.-]*$/, 'a review file must be in the course evidence folder')
  const bytes = readFileSync(resolve(reviewDir, reference.file))
  assert.equal(sha(bytes), reference.sha256, 'changed review: ' + reference.file)
  return bytes.toString('utf8')
}
function records<T>(text: string): T[] {
  return text.trim().split(/\r?\n/).map(line => JSON.parse(line))
}

/** Include the own opening, assessments and prerequisite lessons as read at the time of review.
 * Child units have their own reviews. A later lesson elsewhere cannot stale an earlier unit by itself. */
export function unitContext(goals: Map<string, LearningGoal>, unit: LearningGoal) {
  const members = new Set([unit.id])
  function include(id: string) {
    if (members.has(id)) return
    const goal = goals.get(id)
    assert.ok(goal, 'unresolved prerequisite ' + id)
    members.add(id)
    for (const required of goal.requires ?? []) include(required)
  }
  for (const child of unit.contains ?? []) {
    const goal = goals.get(child)
    assert.ok(goal, 'unresolved child ' + child)
    if (!goal.learningUnit) include(child)
  }
  // The actual course and part openings and their placement govern how a learner reaches this unit.
  const visited = new Set([unit.id])
  let child = unit
  for (;;) {
    const parents = [...goals.values()].filter(g => g.contains?.includes(child.id))
    if (!parents.length) break
    assert.equal(parents.length, 1, 'ambiguous catalog placement: ' + child.id)
    const [parent] = parents
    assert.ok(parent.learningUnit && !visited.has(parent.id), 'cyclic or non-unit ancestor')
    visited.add(parent.id)
    include(parent.id)
    for (const id of parent.contains) if (goals.get(id)?.semanticKind === 'orientation') include(id)
    child = parent
  }
  const context = [...members].sort().map(id => goals.get(id)!)
  const assets = new Map<string, string>()
  for (const goal of context) {
    for (const link of goal.resourceLinks ?? []) {
      if (link.type !== 'goal-visualization') continue
      for (const url of new Set([link.url, link.urlEn ?? link.url])) {
        assert.ok(url.startsWith('/assets/') && !url.includes('..'))
        if (!assets.has(url)) assets.set(url, sha(readFileSync(resolve(courseDir, 'static' + url))))
      }
    }
  }
  return sha(stableGoalBookJson({ goals: context, images: Object.fromEntries(assets) }))
}

export async function reportUnderstanding(indexPath = resolve(reviewDir, 'review-index.json')) {
  const course: Course = read(courseFile)
  const index: { schemaVersion: number; landscapeId: string; reviews: Review[] } = read(indexPath)
  assert.equal(index.schemaVersion, 1)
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
    const configPath = 'app/scripts/config/goal-books/us-linear-algebra-mit-1806-aligned' + suffix + '.json'
    const { config, model } = await loadGoalBookUnitChaptersBuildInputs(configPath, root)
    assert.equal(config.language, suffix ? 'de' : 'en', 'incorrect book language')
    assert.equal(config.bookId, 'us-linear-algebra-mit-1806-aligned' + suffix)
    assert.equal(resolve(root, config.landscapePath), courseFile, 'book must use the served catalog')
    assert.equal(resolve(root, config.goalVisualizationQaPath), resolve(courseDir, 'goal-visualization-qa.json'))
    return { paths: config.evidenceReviewPaths.map(path => resolve(root, path)),
      pages: new Map(model.pages.map(page => [page.goalId, page.evidenceReview])) }
  }))
  const reviewedUnits = new Set<string>()
  const indexedSources = index.reviews.map(review => resolve(reviewDir, review.profiles.file)).sort()
  for (const edition of editions) assert.deepEqual([...edition.paths].sort(), indexedSources,
    'indexed profiles and published book sources must coincide')
  for (const review of index.reviews) {
    const unit = goals.get(review.unitId)
    assert.ok(unit?.learningUnit && !reviewedUnits.has(unit.id), 'unknown or repeated review unit')
    reviewedUnits.add(unit.id)
    assert.equal(unitContext(goals, unit), review.contextSha256, 'stale unit context: ' + unit.shortKey)
    const expected = (unit.contains ?? []).filter(id => scope.has(id)).sort()
    assert.ok(expected.length > 0, 'understanding review has no goals')
    const prefix = unit.shortKey?.replace(/^linear-algebra-/, '')
    for (const [source, ending] of [[review.readerA, '-review-a.md'], [review.readerB, '-review-b.md'],
      [review.synthesis, '-synthesis.md'], [review.visuals, '-visuals.md'], [review.profiles, '.jsonl'],
      [review.atomicity, '-atomicity.jsonl']] as const) {
      assert.equal(source.file, prefix + ending, 'review artifact belongs to another unit or role')
    }
    assert.notEqual(review.readerA.sha256, review.readerB.sha256, 'two distinct independent readings required')
    for (const evidence of [review.readerA, review.readerB, review.synthesis, review.visuals]) checkedFile(evidence)
    assert.equal(unique(review.resolvedDescriptions).size, review.resolvedDescriptions.length)
    for (const id of review.resolvedDescriptions) {
      assert.ok(expected.includes(id), 'description synthesis assigned to the wrong unit')
      gates.D.add(id)
    }
    const profiles = records<PositiveGoalEvidenceReviewRecord>(checkedFile(review.profiles))
    const decisions = records<Atomicity>(checkedFile(review.atomicity))
    assert.deepEqual(profiles.map(p => p.goalId).sort(), expected, 'wrong profile coverage')
    assert.deepEqual(decisions.map(a => a.goalId).sort(), expected, 'wrong atomicity coverage')
    for (const decision of decisions) {
      const goal = goals.get(decision.goalId)!
      const config = { landscapeId: course.landscapeId, reviewId: 'linear-algebra-atomicity', ruleVersion: 'semantic-atomicity-v1' }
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
  const levels = course.courseQualityProfile.levels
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
  const report = await reportUnderstanding()
  console.log(process.argv.includes('--json') ? JSON.stringify(report, null, 2)
    : 'Linear Algebra understanding goals: ' + report.complete.length + '/' + report.expected
      + ' with all five checks; ' + JSON.stringify(report.gates))
}
