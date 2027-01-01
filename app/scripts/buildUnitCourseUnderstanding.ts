// SPDX-License-Identifier: Apache-2.0
/** Build or check the Planck course's fingerprint-bound P and A evidence. --course-dir accepts a test copy. */
import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import { fingerprintGoal } from './generateCurriculumQualityStatus'
import { parseGoalBookEvidenceReviewRecord } from './goalBookEvidenceReviewLoader'
import { validateSemanticAtomicityRecordShape } from './lib/semanticAtomicityRecordValidation'
import { understandingReviewContext } from './lib/understandingReviewContext'
import { unitCourse } from './lib/unitCourses'
import {
  fingerprintGoalForPositiveEvidence, fingerprintPositiveGoalEvidenceProfile, fingerprintPositiveGoalEvidenceReviewInput,
  hasCompletedPositiveEvidenceReview, POSITIVE_GOAL_EVIDENCE_GOAL_FINGERPRINT_RULE_VERSION,
  POSITIVE_GOAL_EVIDENCE_PROFILE_RULE_VERSION, POSITIVE_GOAL_EVIDENCE_SCHEMA_URL, POSITIVE_GOAL_EVIDENCE_SCHEMA_VERSION,
  validatePositiveGoalEvidenceRecordSemantics, type PositiveGoalEvidenceProfile, type PositiveGoalEvidenceReviewRecord,
} from './positiveGoalEvidenceProfileModel'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const { values } = parseArgs({ options: {
  course: { type: 'string' }, check: { type: 'boolean' }, 'course-dir': { type: 'string' },
} })
assert.equal(values.course, 'planck', 'usage: tsx scripts/buildUnitCourseUnderstanding.ts --course planck [--check] [--course-dir PATH]')
const definition = unitCourse(values.course)
const courseDir = resolve(values['course-dir'] ?? join(root, definition.directory))
const reviewDir = join(courseDir, 'reviews/understanding')
const course: SkillLandscape = JSON.parse(readFileSync(join(courseDir, definition.catalog), 'utf8'))
const { landscapeId } = course
assert.equal(landscapeId, definition.landscapeId)
const byId = new Map(course.goals.map(goal => [goal.id, goal]))
assert.equal(byId.size, course.goals.length, 'duplicate goal ID')
const sha = (bytes: string | Buffer) => 'sha256:' + createHash('sha256').update(bytes).digest('hex')
const criteria = join(root, 'curricula/DE/Gymnasium/quality/goal-evidence/prompts',
  'mathematik-positive-understanding-evidence-profile-criteria-v2.md')
const reviewCriteriaFingerprint = sha(readFileSync(criteria))
const atomicityConfig = { landscapeId, reviewId: definition.shortKeyPrefix + 'atomicity', ruleVersion: 'semantic-atomicity-v1' }

interface Source {
  shortKey: string
  /** Author of the profile, 'Codex' if absent. */
  reviewer?: string
  reviewedAt: string
  reason: string
  atomicity: string
  profile: PositiveGoalEvidenceProfile
}

function collectGoals(goal: LearningGoal, ancestors: Set<string>): LearningGoal[] {
  assert(!ancestors.has(goal.id), 'cyclic containment at ' + goal.shortKey)
  if (goal.semanticKind === 'curricularAtomic') return [goal]
  const path = new Set(ancestors).add(goal.id)
  return (goal.contains ?? []).flatMap(id => {
    const child = byId.get(id)
    assert(child, 'unknown contained goal ' + id)
    return collectGoals(child, path)
  })
}

function buildRecords(source: Source, goal: LearningGoal, batch: string) {
  const { profile } = source
  assert.equal(profile.applicationCaseBriefs.length, 2, source.shortKey + ' needs two cases')
  const images: Record<string, string> = {}
  for (const link of goal.resourceLinks ?? []) {
    if (link.type !== 'goal-visualization') continue
    for (const url of new Set([link.url, link.urlEn ?? link.url])) {
      assert(url.startsWith('/assets/') && !url.includes('..'), 'invalid asset path ' + url)
      images[url] = sha(readFileSync(join(courseDir, 'static' + url)))
    }
  }
  const positive: PositiveGoalEvidenceReviewRecord = {
    $schema: POSITIVE_GOAL_EVIDENCE_SCHEMA_URL, schemaVersion: POSITIVE_GOAL_EVIDENCE_SCHEMA_VERSION,
    reviewId: definition.shortKeyPrefix + batch + '-understanding',
    goalFingerprintRuleVersion: POSITIVE_GOAL_EVIDENCE_GOAL_FINGERPRINT_RULE_VERSION,
    profileRuleVersion: POSITIVE_GOAL_EVIDENCE_PROFILE_RULE_VERSION,
    reviewCriteriaFingerprint, landscapeId, goalId: goal.id,
    goalFingerprint: fingerprintGoalForPositiveEvidence(goal),
    reviewInputFingerprint: fingerprintPositiveGoalEvidenceReviewInput(goal, reviewCriteriaFingerprint, images),
    profileFingerprint: fingerprintPositiveGoalEvidenceProfile(profile),
    status: 'needs_human_review', reviewAuthority: 'ai_candidate', reviewedAt: source.reviewedAt,
    reviewer: source.reviewer ?? 'Codex', reason: source.reason, evidenceLevel: 'E1', maximumClaimScope: 'G1',
    reviewRunIds: [], dissent: [], profile,
  }
  parseGoalBookEvidenceReviewRecord(positive, source.shortKey)
  assert.deepEqual(validatePositiveGoalEvidenceRecordSemantics(positive, goal, images), [])
  assert(hasCompletedPositiveEvidenceReview(positive))
  const atomic = {
    schemaVersion: 1, ...atomicityConfig, goalId: goal.id, status: 'atomic', semanticAtomic: true,
    reason: source.atomicity, fingerprint: fingerprintGoal(goal, atomicityConfig.ruleVersion),
  }
  assert.deepEqual(validateSemanticAtomicityRecordShape(atomic, atomicityConfig), [])
  return { positive, atomic }
}

const outputs = new Map<string, string>()
const missing: string[] = []
function reading(file: string) {
  const path = join(reviewDir, file)
  if (!existsSync(path)) {
    missing.push(file)
    return undefined
  }
  const bytes = readFileSync(path)
  assert(bytes.toString('utf8').trim(), 'empty reading: ' + file)
  return { file, sha256: sha(bytes) }
}
function jsonl(file: string, records: unknown[]) {
  const bytes = records.map(record => JSON.stringify(record)).join('\n') + '\n'
  outputs.set(file, bytes)
  return { file, sha256: sha(bytes) }
}

const reviews = ['part-1', 'part-2'].map(batch => {
  const unit = course.goals.find(goal => goal.shortKey === definition.shortKeyPrefix + batch)
  assert(unit?.learningUnit, 'missing unit ' + batch)
  const goals = collectGoals(unit, new Set())
  const sources: Source[] = JSON.parse(readFileSync(join(reviewDir, 'source', batch + '.json'), 'utf8'))
  assert(goals.length > 0)
  assert.deepEqual(sources.map(source => source.shortKey), goals.map(goal => goal.shortKey), 'wrong source inventory or order: ' + batch)
  const records = sources.map((source, i) => buildRecords(source, goals[i], batch))
  const goalIds = goals.map(goal => goal.id)
  const readerA = reading(batch + '-review-a.md')
  const readerB = reading(batch + '-review-b.md')
  if (readerA && readerB) assert.notEqual(readerA.sha256, readerB.sha256, 'identical readings: ' + batch)
  return {
    batch, goalIds, contextSha256: understandingReviewContext(byId, goalIds, courseDir),
    resolvedDescriptions: goalIds, readerA, readerB, synthesis: reading(batch + '-synthesis.md'),
    visuals: reading(batch + '-visuals.md'),
    profiles: jsonl(batch + '.jsonl', records.map(row => row.positive)),
    atomicity: jsonl(batch + '-atomicity.jsonl', records.map(row => row.atomic)),
  }
})
const ids = reviews.flatMap(review => review.goalIds)
assert.deepEqual([...ids].sort(), course.goals.filter(goal => goal.semanticKind === 'curricularAtomic').map(goal => goal.id).sort())
const indexFile = 'review-index.json'
if (!missing.length) {
  outputs.set(indexFile, JSON.stringify({ schemaVersion: 2, landscapeId, reviews, followUp: [] }, null, 2) + '\n')
} else {
  console.error('Missing readings: ' + missing.join(', '))
}

if (values.check) {
  const stale = [...outputs].filter(([file, bytes]) => {
    const path = join(reviewDir, file)
    return !existsSync(path) || !readFileSync(path).equals(Buffer.from(bytes))
  }).map(([file]) => file)
  if (stale.length) console.error('Missing or stale evidence: ' + stale.join(', '))
  if (stale.length || missing.length) process.exitCode = 1
} else {
  if (missing.length) rmSync(join(reviewDir, indexFile), { force: true })
  for (const [file, bytes] of outputs) {
    const path = join(reviewDir, file)
    if (existsSync(path) && readFileSync(path).equals(Buffer.from(bytes))) continue
    const temporary = path + '.' + randomUUID() + '.tmp'
    try {
      writeFileSync(temporary, bytes, { flag: 'wx' })
      renameSync(temporary, path)
    } finally {
      rmSync(temporary, { force: true })
    }
  }
}
if (!process.exitCode) console.log('P ' + ids.length + '/' + ids.length + ', A ' + ids.length + '/' + ids.length)
