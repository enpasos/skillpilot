// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { readGoalExercises } from './unitLearningMaterialCatalog'
import type { LearningGoal, SkillLandscape } from '../../src/landscapeTypes'
import type { ProjectedCatalogUnit } from '../../src/utils/catalogLearningUnits'
import { fingerprintCurrentCurriculumDocument as digest } from '../currentCurriculumCatalog'
import { linearAlgebraUnitContext, unitReviewGoals } from './linearAlgebraUnitContext'

type Evidence = { file: string; sha256: string }
type Readings = Record<'readerA' | 'readerB' | 'synthesis' | 'visuals' | 'profiles', Evidence>
type FirstUse = { goalId: string; firstUse: Record<string, string> }
interface Claim { goalId: string; performance: string; withheldSteps: string[]; partialCredit?: Record<string, number>; ceiling: number; requiredToPass: boolean }
interface Case { unitId: string; contextSha256: string; readings: Readings; feedback?: { provider?: 'openai-codex'; exchange: Evidence; review: Evidence; backendSources?: Record<string, string> }; entryAndOutcome: string; coreAndExtensions: string
  actions: (FirstUse & { action: string })[]; assessments: (FirstUse & { omissions: Claim[]; validAlternative: string; alternativeCriteria: string[]; minorError: string; minorSlipMaximumDeduction: number })[] }
interface GroupPerformance { goalId: string; criteria: string[]; performanceDe: string; performanceEn: string }
interface GroupChild { unitId: string; openingGoalId: string; promise: string; promiseEn: string
  assessments: { goalId: string; examSha256: string; performances: GroupPerformance[] }[] }
type GroupReading = Evidence & { contextSha256: string }
interface GroupCase { unitId: string; contextSha256: string; readings: { readerA: GroupReading; readerB: GroupReading; followupB?: GroupReading }
  entryAndOutcome: string; coreAndExtensions: string; children: GroupChild[] }
interface Run { schemaVersion: number; backendSources: Record<string, string>; autoPilot: boolean; completedAt: string; sourceFiles: Record<string, string>
  goalBindings: Record<string, string>; goalOrder: string[]; assessments: Record<string, {
    resumedGoalId: string; incompleteScore: number; retryGoalId: string; feedbackGuidanceReturned: boolean
    savedGoalId: string; earnedPoints: number; passingPoints: number; fingerprint: string }>
  practicedCards: string[]; verifiedCards: string[]; masteredGoals: number; courseComplete: boolean }
type Cohort = { schemaVersion: number; landscapeId: string; cases: Case[] }
type Index = { landscapeId: string; reviews: (Readings & { unitId: string; contextSha256: string })[] }
type RunIndex = { runnerSha256: string; manual: Evidence; autopilot: Evidence }
const sha = (bytes: Buffer) => 'sha256:' + createHash('sha256').update(bytes).digest('hex')
const json = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const unique = <T>(items: readonly T[], name: string) => {
  assert.equal(items.length, 1, items.length ? 'Ambiguous ' + name : 'Missing ' + name)
  return items[0]
}
const sameIds = (actual: readonly string[], expected: readonly string[], description: string) =>
  assert.deepEqual([...actual].sort(), [...expected].sort(), description)
function checkedFile(directory: string, evidence: Evidence, expectedName: string) {
  assert.equal(evidence.file, expectedName, 'Unexpected evidence role or filename')
  const value = readFileSync(join(directory, expectedName))
  assert.equal(sha(value), evidence.sha256, 'Stale evidence: ' + expectedName)
  return value.toString('utf8')
}
class HistoricalFeedbackError extends Error {
  readonly historicalEvidence: { sourceCommit: string; exchange: Evidence; independentReview: Evidence; changedBackendSource?: string; observedContextSha256?: string; currentContextSha256?: string }
  constructor(message: string, evidence: HistoricalFeedbackError['historicalEvidence']) {
    super(message)
    this.historicalEvidence = evidence
  }
}
type Inspection<T> = { state: 'verified'; evidence: T; reason?: undefined; historicalEvidence?: undefined }
  | { state: 'open'; evidence?: undefined; reason: string; historicalEvidence?: HistoricalFeedbackError['historicalEvidence'] }
function inspect<T>(operation: () => T): Inspection<T> {
  try { return { state: 'verified' as const, evidence: operation() } }
  catch (error) { return { state: 'open' as const, reason: error instanceof Error ? error.message.split('\n')[0] : String(error),
    ...(error instanceof HistoricalFeedbackError && { historicalEvidence: error.historicalEvidence }) } }
}

function checkAssessments(file: Case, goals: Map<string, LearningGoal>, ids: string[]) {
  sameIds(file.assessments.map(a => a.goalId), ids.filter(id => goals.get(id)!.examData), 'Incomplete assessment inventory')
  return file.assessments.map(record => {
    const goal = goals.get(record.goalId)!
    const exam = goal.examData!
    assert.equal(exam.reviewStatus, 'released', 'Assessment is not released')
    assert(record.validAlternative?.trim() && record.minorError?.trim(), 'Missing alternate method or slip review')
    assert(record.omissions.length, 'Missing omission response')
    const steps = new Map(exam.scoring.steps.map(s => [s.id, s.points]))
    assert.equal(steps.size, exam.scoring.steps.length, 'Duplicate assessment criterion')
    assert.equal([...steps.values()].reduce((a, b) => a + b, 0), exam.scoring.maxPoints, 'Inconsistent rubric')
    const essentialGoals = new Set<string>()
    const omissions = record.omissions.map(claim => {
      assert(claim.performance && claim.withheldSteps.length, 'A response must identify an omitted performance')
      assert.equal(new Set(claim.withheldSteps).size, claim.withheldSteps.length, 'Repeated omitted criterion')
      assert(exam.coveredGoalIds?.includes(claim.goalId), 'Performance belongs to a different goal')
      if (claim.requiredToPass) essentialGoals.add(claim.goalId)
      let ceiling = exam.scoring.maxPoints
      for (const id of claim.withheldSteps) {
        assert(steps.has(id), 'Missing rubric step ' + id)
        ceiling -= steps.get(id)!
      }
      for (const [id, credit] of Object.entries(claim.partialCredit ?? {})) {
        assert(claim.withheldSteps.includes(id) && credit > 0 && credit < steps.get(id)!, 'Invalid partial credit: ' + id)
        ceiling += credit
      }
      assert.equal(ceiling, claim.ceiling, 'Changed score for ' + claim.performance)
      assert.equal(ceiling < exam.scoring.passingPoints, claim.requiredToPass, 'Pass claim contradicted by ' + claim.performance)
      return { ...claim, passingPoints: exam.scoring.passingPoints }
    })
    // An assessment may contain ancillary steps (individual witnesses, a diagonal label or a check).
    // Only the independently reviewed essential performances can be inferred from its threshold.
    assert(essentialGoals.size, 'Missing indispensable performance')
    sameIds([...essentialGoals], exam.coveredGoalIds!, 'Claimed goal lacks an indispensable performance')
    assert(record.alternativeCriteria.length && record.alternativeCriteria.every(id => steps.has(id)), 'Missing alternate method criterion')
    assert.equal(record.minorSlipMaximumDeduction, 0.5, 'Unexpected cap on minor errors')
    assert(exam.taskContent.includes('0,5') && exam.taskContentEn?.includes('0.5'), 'Bilingual minor-slip rule missing')
    return { ...record, omissions, alternativeEarned: record.alternativeCriteria.reduce((sum, id) => sum + steps.get(id)!, 0),
      minimumWithOnlyThatSlip: exam.scoring.maxPoints - record.minorSlipMaximumDeduction }
  })
}

export const coachBackendSources = ['connectors/claude/v1/mcp/ClaudeV1CoachContextProjector.java', 'connectors/claude/v1/mcp/ClaudeV1McpContractAdapter.java',
    'connectors/claude/v1/mcp/ClaudeV1SessionCoordinator.java', 'service/LearnerService.java', 'service/VerifiedExamPassService.java']

const cardSources = ['service/srs/SrsCardScope.java', 'service/srs/SrsCardRelease.java']
const walkSources = [...coachBackendSources, ...cardSources]

/**
 * The recorded 18.06 runs have no school profile, composition view or plan. The
 * new projection exits at the Gymnasium root check. With no national view and
 * no stochastics deck, forCourse returns the old scope, project returns the original
 * card, and cardsForUnderstandingGoals delegates to the original method.
 * Bind these implementations and restore the exact inputs of the earlier
 * checks. Coordinates are zero-based in the pinned source, last hunk first.
 */
function beforeNationalCourse(name: string, source: Buffer): Buffer | undefined {
  const text = source.toString('utf8')
  let lines: string[]
  switch (name) {
    case 'service/CompositionViewService.java':
      // The 18.06 algebra walkthroughs use no Land view or former school preparations.
      if (sha(source) !== 'sha256:85864925adfee181a0a20d70c9960af883d8ae0c1e3f4940096b785066415d86') return undefined
      lines = text.split('\n')
      lines.splice(251, 5)
      lines.splice(241, 1)
      lines.splice(199, 30)
      if (sha(Buffer.from(lines.join('\n'))) !== 'sha256:9d60396c5d29f0255ebe72dd7c93eae112d40e02f3d0e6f26deb5bd70c668eec') return undefined
      lines.splice(167, 115)
      lines.splice(139, 9)
      lines.splice(70, 1)
      lines.splice(28, 2)
      lines.splice(26, 1, 'import java.util.stream.Stream;')
      return Buffer.from(lines.join('\n'))
    case 'service/LearnerLearningPlanService.java':
      // The 18.06 walkthroughs never save a plan or update its course history.
      if (sha(source) !== 'sha256:ce95fabfe8e0fca14cbcf50a5cce2d8ef0b67aa025a74f89ddbe8d6c4939d938') return undefined
      lines = text.split('\n')
      lines.splice(3208, 0,
        '        return List.copyOf(withCurrentSectionFoci(plan.getLearner(), plan.getLandscapeId(), stored));')
      lines.splice(3204, 1, '            stored = List.copyOf(blocks);')
      lines.splice(3195, 4, '        List<LearnerLearningPlanApi.Block> stored;')
      lines.splice(1774, 3, '            return plans.saveAndFlush(plan);')
      lines.splice(1767, 4)
      lines.splice(991, 1)
      lines.splice(867, 1, '        var blocks = new ArrayList<>(readStoredBlocks(plan));')
      return Buffer.from(lines.join('\n'))
    case 'service/srs/SrsDeck.java':
      if (sha(source) !== 'sha256:43911873227dbfe24aed0811f21fb68ca7c64fa3c9fa551f6f49e4c39cdb565c') return undefined
      lines = text.split('\n')
      lines.splice(105, 7)
      return Buffer.from(lines.join('\n'))
    case 'service/srs/SrsCardRelease.java':
      if (sha(source) !== 'sha256:cb2aa9392cea8db147b60e2f14abc7c79b2f62e03820283446be4ff1409b1dae') return undefined
      lines = text.split('\n')
      lines.splice(92, 3,
        '        if (!countsCard(card)) {',
        '            return false;',
        '        }')
      lines.splice(88, 1, '                : cards.stream().filter(this::countsCard).toList();')
      lines.splice(73, 5, '        if (card == null || !scope.includes(card)) return false;')
      lines.splice(19, 2,
        ' * before. Cards without understanding goals stay in the deck. No card state is',
        ' * written for an exclusion.</p>')
      lines.splice(3, 1)
      return Buffer.from(lines.join('\n'))
    case 'service/srs/SrsCardScope.java':
      if (sha(source) !== 'sha256:5ed1f48da8600d90360b16c604f8213e9052dc673ce62d79151b8a877ea792c8') return undefined
      lines = text.split('\n')
      lines.splice(94, 2)
      lines.splice(93, 0, '        if (!wholeDeck && !cards.contains(card.id())) return true;')
      lines.splice(69, 23)
      lines.splice(12, 7, '        Set<String> preparations) {')
      lines.splice(4, 2)
      return Buffer.from(lines.join('\n'))
    case 'service/LearnerService.java':
      // The recorded learners have no saved plans, milestones or imported selections.
      if (sha(source) !== 'sha256:b8b643b395c3a88988c21206c72016ee3e88cbb5d86fbc3d0fe22ce4aaf22596') return undefined
      lines = text.replaceAll('getGoalProjection(learner)',
        'getGoalProjection(learner.getSelectedCurriculum(), learner.getPersonalCurriculum())').split('\n')
      // Restore repeated calls in place so every remaining offset still refers to the pinned source.
      for (const position of [13561, 4774]) lines[position] =
        '            visibleGoals = getFilteredGoals(learner.getSelectedCurriculum(), learner.getPersonalCurriculum());'
      for (const position of [11575, 6512, 4961, 4918]) lines[position] =
        '        GoalProjection projection = getGoalProjection(\n                curriculumId,\n                learner.getPersonalCurriculum());'
      for (const position of [11354, 9684, 9540]) lines[position] =
        '        GoalProjection projection = getGoalProjection(curriculumId, learner.getPersonalCurriculum());'
      for (const position of [7446, 5602]) lines[position] =
        '            GoalProjection projection = getGoalProjection(\n                    learner.getSelectedCurriculum(),\n                    learner.getPersonalCurriculum());'
      for (const position of [6023, 5440, 5035, 5012]) lines[position] =
        '        GoalProjection projection = getGoalProjection(\n                learner.getSelectedCurriculum(), learner.getPersonalCurriculum());'
      lines.splice(18049, 1)
      lines.splice(18037, 1)
      lines.splice(17998, 5)
      lines.splice(17979, 1)
      lines.splice(17977, 1, '        restoreImportedPlannedGoals(existing, data.plannedGoals());')
      lines.splice(17872, 1, '    private List<LearnerLearningPlanApi.Block> readPortableLearningPlanBlocks(')
      lines.splice(17867, 2, '                        readPortableLearningPlanBlocks(plan)))')
      lines.splice(17651, 2,
        '                        plan.landscapeId(), plan.planLabel(), LearnerLearningPlanService.withUnitFoci(plan.blocks(), focusOf)))')
      lines.splice(15757, 12)
      lines.splice(15733, 4)
      lines.splice(15619, 13)
      lines.splice(15324, 1, '                courseExcludedTaskIds, courseExcludedTargets);')
      lines.splice(15286, 5)
      lines.splice(15265, 3,
        '                String course = ignoreCourseFilters || WITHOUT_COURSE_RULE_OF_TASKS.get() ? null',
        '                        : courseOfTaskRule(l, effectiveFilterIds);')
      lines.splice(15192, 1)
      lines.splice(15160, 5)
      lines.splice(14986, 142)
      lines.splice(14952, 1)
      lines.splice(14939, 1)
      lines.splice(14924, 2, '     * suspension for REQUIRES_NEW; it stores no learner/mastery/session state.')
      lines.splice(14917, 2)
      lines.splice(11792, 1,
        '            goalProjection = getGoalProjection(curriculumId, learner.getPersonalCurriculum());')
      lines.splice(11761, 1,
        '                : getGoalProjection(curriculumId, learner.getPersonalCurriculum());')
      lines.splice(11754, 1,
        '            GoalProjection focusProjection = getGoalProjection(',
        '                    curriculumId,',
        '                    learner.getPersonalCurriculum());')
      lines.splice(8850, 3,
        '        GoalProjection projection = getGoalProjection(',
        '                learner.getSelectedCurriculum(),',
        '                projectedConfigJson);')
      lines.splice(7833, 9)
      lines.splice(7829, 1,
        '            finalConfig = SubjectExtensionScope.mergeCockpitSettings(',
        '                    mutablePersonalCurriculumPayload(learner.getPersonalCurriculum()), submitted);')
      lines.splice(7826, 1)
      lines.splice(7669, 1,
        '        GoalProjection projection = getGoalProjection(landscapeId, learner.getPersonalCurriculum());')
      lines.splice(7489, 1,
        '            GoalProjection projection = getGoalProjection(',
        '                    curriculumId,',
        '                    learner.getPersonalCurriculum());')
      lines.splice(7360, 1,
        '            projection = getGoalProjection(curriculumId, learner.getPersonalCurriculum());')
      lines.splice(6056, 3,
        '            atoms.addAll(validateLearningPlanFocus(root, "selected-scope", landscapeId, projection));')
      lines.splice(6049, 5,
        '        GoalProjection projection = getGoalProjection(',
        '                learner.getSelectedCurriculum(), learner.getPersonalCurriculum());')
      lines.splice(5998, 5)
      lines.splice(5988, 1,
        '                    || block.focusGoalIds().isEmpty() || block.focusGoalIds().stream().anyMatch(Objects::isNull)) {')
      lines.splice(5982, 5)
      lines.splice(5972, 2,
        '     * blocks with exactly these foci. This is what a stored or restored plan, or the stored state')
      lines.splice(5935, 13)
      lines.splice(5924, 7)
      lines.splice(5919, 3,
        '        GoalProjection projection = getGoalProjection(',
        '                curriculumId,',
        '                learner.getPersonalCurriculum());',
        '')
      lines.splice(4141, 1, '        return getGoalProjection(curriculumId, learner.getPersonalCurriculum());')
      lines.splice(3665, 1,
        '        GoalProjection projection = getGoalProjection(',
        '                learner.getSelectedCurriculum(),',
        '                learner.getPersonalCurriculum());')
      lines.splice(3627, 1,
        '        GoalProjection projection = getGoalProjection(',
        '                lockedLearner.getSelectedCurriculum(), lockedLearner.getPersonalCurriculum());')
      lines.splice(3365, 1,
        '            cards = SrsCardRelease.all().within(reviewedCardScope(projection, deckId)).countedCards(cards);')
      lines.splice(3356, 2, '            List<SrsCard> byGoal = deck.cardsForUnderstandingGoals(atoms);')
      lines.splice(2303, 10,
        '        var scope = SrsCardScope.forDeck(deck, projection.compositionViewIds(),',
        '                () -> countedCardOriginGoals(projection),',
        '                projection.learningScope() == null ? Set.of() : projection.learningScope().requiredByPaths().keySet());')
      return Buffer.from(lines.join('\n'))
    default: return source
  }
}

function backendSource(courseDir: string, name: string) {
  return sha(readFileSync(resolve(courseDir, '../../../..', 'backend/src/main/java/com/skillpilot/backend', name)))
}

const learnerSource = 'service/LearnerService.java'
const recordedAlgebraCardScope = 'sha256:c5057da09613c790e981ff1ff8932d0ec9fb446b7d285ec4d2f12d743f32c44c'
const currentAlgebraCatalog = 'sha256:c359359ad4ea5e26824dcfae8520cc3805ea78b99dfa76449fe76794b186c220'
const firstAlgebraCatalog = 'sha256:f3c2f71e6ae9f2b03a7b4ae0de491b67c452dd8dc9ed31bea5f4f3caa7981b6d'

/**
 * The school-only deck rules for motion, analysis and complex numbers cannot affect the recorded Linear Algebra course.
 * Both observed editions have the same 211 goal IDs and 19 decks. The caller passes a goal ID.
 * No ID belongs to REVIEWED, so forDeck returns UNCHANGED before it can read views or origins.
 * Neither a new observation nor a replacement for any of the archived source hashes.
 */
export function unchangedAlgebraCardBranch(name: string, recorded: string | undefined, source: Buffer,
  course: SkillLandscape, recordedCatalogs: readonly string[]): boolean {
  const previousScope = beforeNationalCourse(name, source)
  if (!previousScope || course.goals.some(goal => goal.id === 'ffbdd7a9-45c6-54f1-988c-58256ca05eeb')
    || name !== 'service/srs/SrsCardScope.java' || course.landscapeId !== '3bdc6a37-9468-50ab-aee4-0a6180db477b'
    || recorded !== recordedAlgebraCardScope
    || sha(previousScope) !== 'sha256:4712ac4b0a6c39b99898b38aee4e86a2e9414f3858e08f0db0f96f3d827b5602') return false
  // The new cards affect only the reviewed mechanics deck. Recover its exact previous scope first.
  const beforeStopping = previousScope.toString('utf8')
    .replace(',\n                            "physics_e1_drop_log", "physics_e_cov_012"', '')
    .replace('        boolean stopping = views.contains("de-bw-gym-seki-physics")\n                || views.contains("de-bw-gym-physics-gk") || views.contains("de-bw-gym-physics-lk")\n                || views.contains("merged:de-bw-gym-physics-gk+de-bw-gym-physics-lk")\n                || views.contains("merged:de-bw-gym-physics-lk+de-bw-gym-physics-gk");\n', '')
    .replace(' || stopping', ' || views.contains("de-bw-gym-seki-physics")\n                        || views.contains("de-bw-gym-physics-gk") || views.contains("de-bw-gym-physics-lk")\n                        || views.contains("merged:de-bw-gym-physics-gk+de-bw-gym-physics-lk")\n                        || views.contains("merged:de-bw-gym-physics-lk+de-bw-gym-physics-gk")')
    .replace('            String traffic = "4a2bf015-052b-4af0-aed7-324259fa1a8a";\n            boolean includeTraffic = stopping && motion.contains(traffic);\n', '')
    .replace('            if (includeTraffic) motion.add(traffic);\n', '')
  if (sha(Buffer.from(beforeStopping)) !== 'sha256:bb7f58297ccef6ffe9d76305c57c78eb869ef624c1cec06b4f382035ae475368') return false
  // The added BW views use the same school-only branch. Reconstruct the exact
  // reviewed implementation before comparing its unchanged algebra domain.
  const beforeBW = beforeStopping.replace(
    ' || views.contains("de-bw-gym-seki-physics")\n'
      + '                        || views.contains("de-bw-gym-physics-gk") || views.contains("de-bw-gym-physics-lk")\n'
      + '                        || views.contains("merged:de-bw-gym-physics-gk+de-bw-gym-physics-lk")\n'
      + '                        || views.contains("merged:de-bw-gym-physics-lk+de-bw-gym-physics-gk")', '')
  if (sha(Buffer.from(beforeBW)) !== 'sha256:f8bf3180c66b6f4a46d99f2e306275da362af19d00ac607ed01b6e104d3b63f6') return false
  // Historical catalogs at 9f3e30ba and 1e4a4b6d. Current content still has to pass every per-unit check.
  if (!recordedCatalogs.length || !recordedCatalogs.every(id =>
    id === firstAlgebraCatalog || id === currentAlgebraCatalog)) return false
  const domain = (goals: LearningGoal[]) => sha(Buffer.from(JSON.stringify(goals.map(g => g.id).sort())))
  if (domain(course.goals) !== 'sha256:ac4900a3d179aa470ef875d3e14d7276f2d27aa4e656a2de6b1a7d552022b137'
    || domain(course.goals.filter(g => g.semanticKind === 'memory')) !==
      'sha256:e81f125738b0ac2bd37f7f3a482849b5d7e88fdf7076f5f975432181ee2b86c5') return false

  // The added Saxony-Anhalt view shares Saxony's branch, after the deck guard.
  // Recover the exact prior implementation before checking all earlier editions.
  const current = beforeBW.replace('\n                        || views.contains("de-st-gym-seki-physics")', '')
  if (sha(Buffer.from(current)) !== 'sha256:ad001e6e12839415aa83f16ae6af787ef1aa09ed305e0c3de19567fdaf1802e8') return false
  const reviewed = [...current.matchAll(/"([0-9a-f-]{36})", new Review\(/g)].map(m => m[1])
  if (reviewed.length !== 3 || course.goals.some(g => reviewed.includes(g.id))) return false
  const previous = current.replace('            "1eb0b286-2dac-5164-8d39-cd36c5704bc4", new Review(\n'
    + '                    Set.of(), Set.of("math_complex_c11"), Set.of()),\n', '')
  if (sha(Buffer.from(previous)) !== 'sha256:effc028585e982d1a6134d8dda800c3755bd22cca3be7f948a4ca32290309d7b') return false
  const text = previous.replace('Set.of("math_analysis_c16", "math_analysis_c20", "math_analysis_c21")',
    'Set.of("math_analysis_c20", "math_analysis_c21")')
  if (sha(Buffer.from(text)) !== 'sha256:fbe079553acd125c3ec3e67e507c7842c2846ca1944fac0bd247b3e281274130') return false
  const start = text.indexOf('        // The new Sek I references')
  const end = text.indexOf('        boolean whole = views.stream()', start)
  const guard = '        Review review = deckId == null ? null : REVIEWED.get(deckId);\n'
    + '        if (review == null) return UNCHANGED;\n'
  return start > 0 && end > start && text.slice(0, start).endsWith(guard)
    && text.slice(start, end).includes('if ("9f2f5ab8-0ae4-5792-b831-82a05af5895c".equals(deckId)')
    && sha(Buffer.from(text.slice(0, start) + text.slice(end))) === recorded
}

/** Only the opt-in exercise lookup was added. Verify the exact implementation,
 * reconstruct the reviewed reader, then check every live exercise below. */
function unchangedUnitReader(courseDir: string): boolean {
  const source = readFileSync(resolve(courseDir, '../../../..',
    'backend/src/main/java/com/skillpilot/backend/service/UnitLearningMaterialService.java'))
  if (sha(source) !== 'sha256:63502078a7b3c2c8b1e9037604dedb3a8ca7400d48a135dc4b327ba04226e3e6') return false
  const previous = source.toString('utf8')
    .replace('    private record UnitExercises(String landscape, Map<String, Exercise> exercises) {}\n', '')
    .replace('        Map<Path, UnitExercises> loaded = new HashMap<>();\n', '')
    .replace('                loaded.put(file, new UnitExercises(landscape, material.exercises()));\n', '')
    .replace(/ {12}if \(inventory.has\("sharedUnitExercises"\)\) \{[\s\S]*?\n {12}\}\n/u, '')
    .replace(/ {4}\/\*\* References select exercises[\s\S]*?\n {4}\}\n\n/u, '')
  return sha(Buffer.from(previous)) === 'sha256:354c4c38f41f071c9fca4686cf881e0b875fb1f44a6ea535b0904765f7b1857b'
}

/** Only the two recorded course editions and the two walks can use this proof.
 * The reviewed fallback returns null for every active goal in the course. Its
 * lookup uses the exact landscape and goal IDs. Re-evaluate the live materials
 * on every check, including the independent feedback for each assessment. */
function unchangedAlgebraPractice(courseDir: string, recorded: string | undefined, source: Buffer, course: SkillLandscape,
  catalogs: string[], revision?: string): boolean {
  if (recorded !== 'sha256:62d677e61bb007e77cb5c8af93e37fbf706b68ac1fe79bb0fec9b891b2e7130b'
    || sha(source) !== 'sha256:ccd04d6feb93b829527a551508c120c2378ee92c46c08fe48f2d9de12577e03a'
    || course.landscapeId !== '3bdc6a37-9468-50ab-aee4-0a6180db477b' || catalogs.length !== 1) return false
  // Walks bind the current course directly. Each exchange also binds its commit.
  const observed = revision === undefined || revision === '1e4a4b6d7d4713e65f8849df2f6ea1cde1aa3a7c' ? currentAlgebraCatalog
    : revision === '9f3e30ba1b42d9ebfc9ab9f72441b82f0712bda9' ? firstAlgebraCatalog : undefined
  if (!observed || catalogs[0] !== observed) return false
  // The only new branch excludes the former combined school exam and, if empty,
  // its archive. It shares the existing retirement check with stored plans. Confirm the
  // exact preceding implementation before checking the shared exercise change.
  const current = source.toString('utf8')
  const exam = 'a8525adc-fad3-53f5-953f-213bd37b09e8'
  if (course.goals.some(g => g.id === exam)
    || !current.includes('CANONICAL_GYMNASIUM_MATH_ID = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";')
    || !current.includes('&& CANONICAL_GYMNASIUM_MATH_ID.equals(landscape.getLandscapeId())')) return false
  const before = current
    .replace('if (catalogRetiredAtom(goal)) {', 'if (goal != null && "atomic".equals(goal.getType()) && goal.getExtendedData() != null\n'
      + '                        && "excluded".equals(goal.getExtendedData().get("applicabilityProjection"))) {')
    .replace('                LearningGoal historical = null;\n', '')
    .replace(/ {20}if \(!ignoreCourseFilters && historicalComplexAssessment\(l, g\)\) \{[\s\S]*?\n {20}\}\n/, '')
    .replace(/ {16}\/\/ A Land may have filtered out every other child[\s\S]*?\n {16}\}\n/, '')
    .replace(/ {4}\/\/ A catalog without a matching view offers every filtered atom[\s\S]*?private static boolean catalogRetiredAtom\(LearningGoal goal\) \{[\s\S]*?\n {4}\}\n\n/, '')
  if (sha(Buffer.from(before)) !== 'sha256:34bb302f3a99fbb5e55b293881137930ad06ff549f9b766234891de8a311e1c1') return false
  const addition = [
    '            if (includeActivities && practiceExercise == null && goal != null && !isSrsGoal(goal)',
    '                    && !isOrientationGoal(goal) && !CompletionProfileCompiler.isAssessment(goal)) {',
    '                practiceExercise = unitLearningMaterialService.goalExercise(landscapeId, activeId, language).orElse(null);',
    '            }',
  ].join('\n') + '\n'
  if (sha(Buffer.from(before.replace(addition, ''))) !== recorded
    || !unchangedUnitReader(courseDir)) return false
  const repository = resolve(courseDir, '../../../..')
  const bytes = readFileSync(join(repository, openAiCatalog))
  if (sha(bytes) !== currentAlgebraCatalog || !isDeepStrictEqual(course, JSON.parse(bytes.toString('utf8')))) return false
  const ids = new Set(course.goals.map(g => g.id))
  return readGoalExercises(join(repository, 'curricula')).every(exercise =>
    exercise.landscapeId !== course.landscapeId && !ids.has(exercise.goalId))
}

/**
 * The two recorded editions have the same closed catalog. Without a matching repository
 * view, DeclaredCourseUnits builds the 21 catalog units. CatalogUnitsByRule excludes this
 * course. Every possible card box in resolveCardContext therefore has a declaration,
 * even at the default focus or after an old focus is cleared. A missing box stays null.
 * Only a view can resume a deferred task. Without a view the same exam or deck triggers
 * one lookup of the same box and the same due check. A missing box cannot hold a goal.
 * With no view, activeGoalIdForUnitCards returns the same resolved ID before checking mastery.
 * This proof covers only the standalone repository runs, never a package or a mixed scope.
 */
function standaloneAlgebra(courseDir: string, course: SkillLandscape): boolean {
  const ids = new Set(course.goals.map(goal => goal.id))
  const units = course.goals.filter(goal => goal.learningUnit)
  if (course.learningUnitCoverage !== 'complete' || ids.size !== 211 || units.length !== 21
    || sha(Buffer.from(JSON.stringify(units.map(goal => goal.id).sort()))) !==
      'sha256:1468ad11f7beb94fbf894d4e17a96ff9bb31a4e64ce653265f68a9884acc9dd7'
    || course.goals.some(goal => Object.hasOwn(goal.extendedData ?? {}, 'individualAssessmentGoalIds')
      || Object.hasOwn(goal.extendedData ?? {}, 'regularOriginCardIds')
      || [...goal.contains, ...goal.requires].some(id => !ids.has(id)))) return false
  // Check the exact previous bindings, including the original deck lookup and both plan services.
  for (const [file, hash] of Object.entries({
    'srs/SrsDeck': '1095ba9e3bdcebc59ffc3fead73ecee72a025b20aa80bc8901918443ed9f7880',
    LearnerLearningPlanService: 'a4e85f0bb94a4b3292e7e425f95840a91e81ae1222b0823affe407bd81b8c7f3',
    CompositionViewService: '9dc8d015b239dcc8a62c081a77da17e7dada5d0b6bb9bfecfefef36a6724059b',
    DeclaredCourseUnits: '0e695d3db9fdd824aed48d6875595b40d6b78cb786f294c414e30dece06be6b7',
    CatalogUnitsByRule: '844725a5f7ac864279671c38894f55774afd64be45d3e6a5b2f8e0f773d65b7f',
    CatalogLearningUnits: '14dd29fbece8701c7ead3a577baec45ae8120ffdffacc0ff6e27ec45e562e155',
  })) {
    const name = 'service/' + file + '.java'
    const bytes = readFileSync(resolve(courseDir, '../../../..', 'backend/src/main/java/com/skillpilot/backend', name))
    const previous = beforeNationalCourse(name, bytes)
    if (!previous || sha(previous) !== 'sha256:' + hash) return false
  }
  if (backendSource(courseDir, 'service/PreparationPlacement.java') !==
      'sha256:43c63051d76fcf627566d1a991b466478b1576079b6863d7824507e1932ab5b0') return false
  // Follow CompositionViewService.loadRepositoryViewIndex, including nested files and ID normalization.
  const noView = (directory: string): boolean => readdirSync(directory, { withFileTypes: true }).every(entry => {
    const file = join(directory, entry.name)
    if (entry.isDirectory()) return noView(file)
    return !entry.name.endsWith('.view.json') || json(file).landscapeId.trim().toUpperCase() !== course.landscapeId.toUpperCase()
  })
  return noView(resolve(courseDir, '../../../..', 'curricula/DE/Gymnasium/composition-views'))
}

/** Both recorded algebra catalogs (9f3e30ba and 1e4a4b6d) have the same closed set
 * of 211 goals. Neither declares individualAssessmentGoalIds or
 * regularOriginCardIds. standaloneAlgebra
 * checks that boundary again on the current catalog. With no plan, no view and
 * no such declaration, neither obligations nor focus waivers can change here.
 * Bind both Java sources before reversing the exact hunks, last first. The
 * unmodified beforePlanRanking then verifies the complete previous file. */
function beforeBlockAssessment(courseDir: string, source: Buffer): Buffer | undefined {
  const block = resolve(courseDir, '../../../..', 'backend/src/main/java/com/skillpilot/backend/service/BlockAssessment.java')
  if (sha(source) !== 'sha256:bae422c16ab8cbd5667b9839b84630aca0a733c5269a23b04d5afb43812abca5'
    || !existsSync(block) || !lstatSync(block).isFile()
    || sha(readFileSync(block)) !== 'sha256:1fd24c7e41b46d03e76c54c46961175db4dd00763fcd37223b5aa733c0354cce') return undefined
  const lines = source.toString('utf8').split('\n')
  // Neither algebra course has an additional block exam alongside a subject focus.
  lines.splice(4694, 1,
    '                            redundantGoalIds.removeAll(block.voluntary(unit.atoms(), unit.atoms())));')
  lines.splice(4688, 3,
    '                if (unit == null) continue;',
    '                for (String id : unit.atoms()) {')
  lines.splice(4686, 1,
    '                if (!trees.cluster(root) || redundantGoalIds.contains(root)) continue;')
  lines.splice(4679, 4,
    '        // An explicitly ordered exam is additional work if its catalog unit would otherwise waive it.',
    '        if (unitLearningMaterialService != null && orderedGoalIds.stream().filter(redundantGoalIds::contains)',
    '                .map(projection.visibleGoals()::get).anyMatch(CompletionProfileCompiler::isAssessment)) {')
  lines.splice(4667, 1)
  lines.splice(4664, 1,
    '        var trees = projection == null ? CatalogUnitsByRule.Trees.EMPTY : projection.catalogTrees();',
    '        if (trees.isEmpty() || goalIds == null || goalIds.isEmpty() || goals == null || goals.isEmpty()) {')
  if (sha(Buffer.from(lines.join('\n'))) !== 'sha256:784d3fa201f3b91464ed763889f6b7126606f0241d150f0f004b3bcb7e6df569') return undefined
  // Restore the exact previous focus selection before checking the earlier source bindings.
  lines[9433] = '        if (waived.isEmpty() || projection == null || unitLearningMaterialService == null) return waived;'
  lines[9434] = '        var closings = projection.visibleGoals().values().stream().filter(BlockAssessment::declared)'
  lines[9435] = '                .filter(goal -> BlockAssessment.referencesAny(goal, waived)).toList();'
  lines[9440] = '                .flatMap(Optional::stream).filter(block -> !Collections.disjoint(block.individuals(), waived)).toList();'
  lines[11927] = '        Set<String> ordinaryWaivers = ordinary == null ? null'
  if (sha(Buffer.from(lines.join('\n'))) !== 'sha256:73d711d643f2cd388bfb057ddffecaa5646d153149ab630169fdffbc1f2b2849') return undefined
  // The algebra decks have no regular-origin declaration. Restore the exact previous scope reader.
  lines.splice(2306, 16)
  lines[2303] = '        return SrsCardScope.forDeck(deck, projection.compositionViewIds(),'
  if (sha(Buffer.from(lines.join('\n'))) !== 'sha256:a720ee251931b166e8ed624810139acce9c659150ad94b3896f3bdd802fe3684') return undefined
  // A standalone algebra catalog has no catalog tree by rule. Undo only the explicit exam focus branch.
  lines.splice(4663, 17)
  if (sha(Buffer.from(lines.join('\n'))) !== 'sha256:9e75dfab1bee022e5ba69aaa1d765894fdae7bd39bdaf6e5eb1baa22b3e5cf0a') return undefined
  // One-based coordinates in the reconstructed source, including the moved focus reads.
  const restore = (first: number, count: number, ...previous: string[]) => lines.splice(first - 1, count, ...previous)
  restore(11895, 4, '        Set<String> ordinaryWaivers = ordinary == null ? null : ordinary.waived();')
  restore(9658, 4)
  restore(9654, 0, '        Set<String> waived = automaticWaivers == null ? Set.of() : automaticWaivers;',
    '        Set<String> completedWork = requiredRecommendations',
    '                ? completedFrontierWork(allFilteredGoals, effectiveMastery, waived) : Set.of();', '')
  restore(9484, 0, '', '        List<String> projectedFocusIds = resolveRuntimeProjectedFocusIds(',
    '                learner,', '                projection);')
  restore(9481, 2, '        Set<String> waived = frontierCompletion.waived();')
  restore(9399, 33) // focusWaivers
  restore(699, 1, '            var choices = voluntaryAssessments(AUTOMATIC_COMPLETION_PREFIX + root, projection, graph, targets);')
  restore(694, 0, '        var projection = getGoalProjection(learner.getSelectedCurriculum(), learner.getPersonalCurriculum());')
  restore(692, 1)
  restore(690, 1)
  restore(647, 12) // assessmentParts and blockAssessment
  restore(614, 12, '        if (unitLearningMaterialService == null || !unitLearningMaterialService.hasIndividualOfferIn(targets)) return optional;',
    '        var bindings = unitLearningMaterialService.assessmentBindings(projection.compositionViewIds());',
    '        var partIds = bindings.stream().flatMap(binding -> binding.contract().parts().stream())',
    '                .map(UnitAssessmentContract.Part::goalId).collect(Collectors.toSet());')
  restore(608, 5) // capture-aware overload
  return Buffer.from(lines.join('\n'))
}

// The added method ranks a blocked plan's existing choices. The two recorded
// walks have no plan. The new explanation requires adjacent entries in a
// composition view, which standaloneAlgebra rules out for this course.
// Reconstruct the exact pre-change bytes before applying the older checks.
function beforePlanRanking(source: Buffer): Buffer | undefined {
  if (sha(source) !== 'sha256:cc72097f8938232f483c820b2f00fc7639a27a8ff56e1910984ddd021bd1a66a') return undefined
  return Buffer.from(source.toString('utf8')
    .replace(/ {4}\/\*\* Rank an already filtered subject frontier\.[\s\S]*?\n {4}\}\n\n/u, '')
    .replace(/ {8}\/\/ Equal-length witnesses are sorted by ID\.[\s\S]*?\n {8}\}\n/u, '')
    .replace('Authored order for ranking eligible choices and describing the immediate use of a preparation.',
      'Authored order including explicit preparations, for ranking eligible choices only.'))
}

/** A focus in a composition view can now include its missing preparation.
 * Both new calls short-circuit without a view. standaloneAlgebra establishes
 * this for both recorded courses. Bind today's code and reconstruct exactly
 * the source at the previous gate, which still checks every earlier revision. */
function beforeViewPreparation(source: Buffer): Buffer | undefined {
  if (sha(source) !== 'sha256:374a1adc8ec52b288ff28e405bee4a31a01d0b3566df1495a2f75b052f39254b') return undefined
  return Buffer.from(source.toString('utf8')
    .replace(/ {8}if \(!projection\.compositionViewIds\(\)\.isEmpty\(\)\) \{\n {12}addViewPreparationOptions\(.*?\n {8}\}\n/u, '')
    .replace(/ {12}if \(\(!allowSideEffects \|\| scopeExpansionOptions\.isEmpty\(\)\) && !scopeCompleted\n {20}&& !goalProjection\.compositionViewIds\(\)\.isEmpty\(\)[\s\S]*?\n {12}\}\n/u, '')
    .replace(/ {4}private void addViewPreparationOptions\([\s\S]*?(?= {4}\/\*\*\n {5}\* A strict focus with nothing to start)/u, ''))
}

/** Restore only this card gate. The existing practice proof checks the previous source byte for byte. */
function beforeViewCardGate(source: Buffer): Buffer | undefined {
  if (sha(source) !== 'sha256:9a15a7b840acd6b88d1e7713948e67ba634358846ca9aabb4697d728e12a5844') return undefined
  return Buffer.from(source.toString('utf8')
    .replace(/ {4}\/\/ An import can complete the exam.*?(?= {4}private boolean activeGoalOwnsCardWork\(Learner learner, GoalProjection projection\))/su, '')
    .replace('String activeId = activeGoalIdForUnitCards(learner, projection);',
      'String activeId = resolveGoalIdInVisibleGoals(learner.getActiveGoalId(), projection.visibleGoals(), false);')
    .replace('String activeId = inputs == null ? activeGoalIdForUnitCards(learner, projection)\n'
      + '                : resolveGoalIdInVisibleGoals(inputs.activeGoalId(), projection.visibleGoals(), false);',
      'String activeId = resolveGoalIdInVisibleGoals(inputs == null ? learner.getActiveGoalId() : inputs.activeGoalId(),\n'
        + '                projection.visibleGoals(), false);')
    .replace('() -> autopilotCardBox(learner, projection)', 'nextId -> hasDueUnitCards(learner, projection, nextId)')
    .replace('() -> coachChoiceCardBox(learner, projection, request)',
      'nextId -> hasDueUnitCards(coachChoiceCardBox(learner, projection, request), nextId)')
    .replace('Supplier<UnitCardBox> cardBox)', 'java.util.function.Predicate<String> dueUnitCards)')
    .replace(/ {12}boolean resume = !projection\.compositionViewIds\(\).*?(?=\n {8}\}\n {8}return nextGoal;)/su,
      '            LearningGoal next = projection.visibleGoals().get(nextGoal.id());\n'
        + '            if ((isSrsGoal(next) || isExamGoal(next)) && dueUnitCards.test(nextGoal.id())) return null;')
    .replace(/ {4}private boolean ownsCardWork\(LearningGoal goal\).*?(?= {4}\/\*\* The Cockpit's card gate)/su, '')
    .replace(/ {4}private UnitCardBox autopilotCardBox\(Learner learner, GoalProjection projection\).*?\n {4}\}/su,
      [
        '    private boolean hasDueUnitCards(Learner learner, GoalProjection projection, String nextId) {',
        '        try {',
        '            return hasDueUnitCards(unitCardBox(learner, projection, null, ordinaryGoalMastery(learner),',
        '                    unitEntryPlanningCredits(learner, projection)), nextId);',
        '        } catch (SrsStateUnavailableException unavailable) {',
        '            return false;',
        '        }',
        '    }',
      ].join('\n'))
    .replaceAll('hasDueUnitCards(', 'dueDeclaredUnitCards(')
    .replace('if (projection != null && (!projection.declaredUnits().units().isEmpty()\n'
      + '                || !projection.compositionViewIds().isEmpty())) {',
      'if (projection != null && !projection.declaredUnits().units().isEmpty()) {')
    .replace('return box != null\n                && box.context().section().landscapeId()',
      'return box != null && box.context().section().declaration() != null\n                && box.context().section().landscapeId()'))
}

// Scan the view index once per synchronous review. A new review always reads the current repository.
function backendForCourse(courseDir: string, course: SkillLandscape) {
  const repository = resolve(courseDir, '../../../..')
  let standalone: boolean | undefined
  return (name: string, recorded: string | undefined, recordedCatalogs: string[], revision?: string): boolean => {
    const source = readFileSync(resolve(repository, 'backend/src/main/java/com/skillpilot/backend', name))
    if (sha(source) === recorded) return true
    if (resolve(courseDir) !== resolve(repository, 'curricula/US/MIT_OCW/18.06-aligned')) return false
    if (name === 'service/srs/SrsCardScope.java') return unchangedAlgebraCardBranch(name, recorded, source, course, recordedCatalogs)
    const previousSource = beforeNationalCourse(name, source)
    if (!previousSource) return false
    if (name === 'service/srs/SrsCardRelease.java') {
      const scope = 'service/srs/SrsCardScope.java'
      const bytes = readFileSync(resolve(repository, 'backend/src/main/java/com/skillpilot/backend', scope))
      return sha(previousSource) === recorded && unchangedAlgebraCardBranch(scope,
        recordedAlgebraCardScope, bytes, course, recordedCatalogs)
        && (standalone ??= standaloneAlgebra(courseDir, course))
    }
    if (name !== learnerSource) return false
    const prior = beforeBlockAssessment(courseDir, previousSource)
    const ranked = prior && beforePlanRanking(prior)
    const preparation = ranked && beforeViewPreparation(ranked)
    const previous = preparation && beforeViewCardGate(preparation)
    return previous !== undefined && unchangedAlgebraPractice(courseDir, recorded, previous, course, recordedCatalogs, revision)
      && (standalone ??= standaloneAlgebra(courseDir, course))
  }
}

type BackendCheck = ReturnType<typeof backendForCourse>

export function sameRecordedBackend(courseDir: string, name: string, recorded: string | undefined, course: SkillLandscape,
  recordedCatalogs: string[], revision?: string) {
  return backendForCourse(courseDir, course)(name, recorded, recordedCatalogs, revision)
}

function checkedRun(directory: string, runner: string, backend: BackendCheck, mode: 'manual' | 'autopilot', landscape: SkillLandscape) {
  const index = json(join(directory, 'runs.json')) as RunIndex
  assert.equal(sha(readFileSync(runner)), index.runnerSha256, 'Walkthrough implementation changed')
  const trace: Run = JSON.parse(checkedFile(directory, index[mode], mode + '.json'))
  assert.equal(trace.schemaVersion, 2, 'The walkthrough predates backend source binding')
  sameIds(Object.keys(trace.backendSources ?? {}), walkSources, 'Incomplete walkthrough backend binding')
  for (const name of walkSources) {
    assert(backend(name, trace.backendSources[name],
      ['sha256:' + trace.sourceFiles['json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json']]), 'Walkthrough backend changed: ' + name)
  }
  assert.equal(trace.autoPilot, mode === 'autopilot', 'Wrong AutoPilot mode')
  assert(Number.isFinite(Date.parse(trace.completedAt)), 'Missing run date')
  assert.equal(trace.courseComplete, true, 'Course did not finish')
  assert.equal(trace.masteredGoals, Object.keys(trace.goalBindings).length -
    landscape.goals.filter(g => g.learningUnit).length, 'Incomplete recorded course')
  assert.equal(new Set(trace.goalOrder).size, trace.goalOrder.length, 'Repeated goal in walkthrough')
  return trace
}

function checkUnitWalk(unit: ProjectedCatalogUnit, goals: Map<string, LearningGoal>, trace: Run, courseDir: string) {
  const own = unit.ownGoalIds.map(id => goals.get(id)!)
  const context = unitReviewGoals(goals, goals.get(unit.id)!)
  for (const goal of context) {
    assert.equal(trace.goalBindings[goal.id], digest(goal), 'Walkthrough material changed: ' + goal.shortKey)
  }
  assert.equal('sha256:' + trace.sourceFiles['curriculum_manifest.json'], sha(readFileSync(join(courseDir, 'curriculum_manifest.json'))), 'Course manifest changed')
  const indices = new Map(trace.goalOrder.map((id, i) => [id, i]))
  const opening = unit.openingGoalId
  assert(opening && indices.has(opening), 'Missing unit opening in walkthrough')
  const ancestorOpenings: { goalId: string; step: number }[] = []
  let current = goals.get(unit.id)!
  let childOpening = indices.get(opening)!
  while (true) {
    const parents = [...goals.values()].filter(g => g.contains.includes(current.id))
    if (!parents.length) break
    const parent = unique(parents, 'unit parent')
    const orientation = unique(parent.contains.map(id => goals.get(id)!).filter(g => g.semanticKind === 'orientation'), 'parent orientation')
    const step = indices.get(orientation.id)
    assert(step !== undefined && step < childOpening, 'Nested unit reached before parent opening')
    ancestorOpenings.unshift({ goalId: orientation.id, step: step + 1 })
    current = parent
    childOpening = step
  }
  const steps = own.filter(g => g.nodeKind !== 'memory').map(goal => {
    const i = indices.get(goal.id)
    assert(i !== undefined && i >= indices.get(opening)!, 'Goal not reached after its opening: ' + goal.shortKey)
    const required = (goal.requires ?? []).map(id => {
      const earlier = indices.get(id)
      assert(earlier !== undefined && earlier < i, 'Preparation not shown before ' + goal.shortKey + ': ' + id)
      return { goalId: id, step: earlier + 1 }
    })
    const exam = goal.examData
    const observed = trace.assessments[goal.id]
    if (exam) {
      assert(observed && observed.resumedGoalId === goal.id && observed.retryGoalId === goal.id && observed.savedGoalId === goal.id,
        'Missing pause, resumption, or retry: ' + goal.shortKey)
      assert(observed.feedbackGuidanceReturned && observed.incompleteScore < observed.passingPoints &&
        observed.earnedPoints === observed.passingPoints && observed.passingPoints === exam.scoring.passingPoints, 'Incomplete assessment observation')
      // The pass service binds the German task and solution, the full fractional-point rubric and both English texts.
      const revisions = { taskRevision: digest({ taskContent: exam.taskContent, solutionContent: exam.solutionContent }), rubricRevision: digest(exam.scoring) }
      assert.equal(observed.fingerprint, digest({ ...revisions, ...(exam.taskContentEn != null && { taskContentEn: exam.taskContentEn }),
        ...(exam.solutionContentEn != null && { solutionContentEn: exam.solutionContentEn }) }), 'Wrong material on recorded pass')
    }
    return { goalId: goal.id, step: i + 1, required, ...(exam && { assessment: observed, nextNonCardGoalId: trace.goalOrder[i + 1] ?? null }) }
  })
  const cards = own.filter(g => g.nodeKind === 'memory').flatMap(goal => {
    const deckIds = ['vocabularySource', 'vocabularySourceEn'].map(field => {
      const resource = String(goal.extendedData?.[field] ?? '')
      assert.match(resource, /^\/data\/[\w.-]+\.json$/)
      const name = 'json/' + resource.slice('/data/'.length)
      const bytes = readFileSync(join(courseDir, name))
      assert.equal('sha256:' + trace.sourceFiles[name], sha(bytes), 'Walkthrough deck changed: ' + name)
      return (JSON.parse(bytes.toString()) as { cards: { id: string }[] }).cards.map(card => card.id)
    })
    assert.deepEqual(deckIds[0], deckIds[1], 'Deck editions differ')
    for (const id of deckIds[0]) assert(trace.practicedCards.includes(id) && trace.verifiedCards.includes(id), 'Card practice or verification missing: ' + id)
    return deckIds[0]
  })
  return { completedAt: trace.completedAt, autoPilot: trace.autoPilot, ancestorOpenings, openingStep: indices.get(opening)! + 1, steps, verifiedCardIds: cards }
}

interface FeedbackTurn { learnerMessage: string; coachMessages: string[]; activeGoalId: string | null; verifiedExamPassCount: number }
interface FeedbackRecord { mode: 'manual' | 'autopilot'; assessmentId: string; materialFingerprint: string
  submittedWork: string; feedback: string; retryWork: string; firstScore: number; retryScore: number; observedNextGoalId: string | null; nextFrontierGoalIds: string[]
  turns: FeedbackTurn[] }
interface FeedbackReview { unitId: string; exchangeSha256: string; reviewer: string; authority: 'AI' | 'human'
  decisions: { mode: string; decision: string; scoreRationale: string; individualCorrection: string; nextAction: string }[] }
interface HeadlessExchange extends FeedbackRecord {
  loadedPlugin: { name: string; version: string }; candidateSha256: string; localConnectorConnected: boolean
  savedPass: { earnedPoints: number; passingPoints: number; maxPoints: number; fingerprint: string }
}
interface FeedbackFile { provider?: string; syntheticLearnerInput?: boolean; unitId: string; contextSha256: string; source: string; observer: string; records: FeedbackRecord[]
  hostHarnessSha256?: string; sourceCommit?: string; runtimeDependencies?: Record<string, string> }

function checkFeedbackTurns(exchange: FeedbackRecord) {
  const { turns, assessmentId } = exchange
  assert(Array.isArray(turns) && turns.length, 'Missing the observed conversation')
  const failed = unique(turns.filter(t => t.learnerMessage === exchange.submittedWork), 'observed incomplete submission')
  const passed = unique(turns.filter(t => t.learnerMessage === exchange.retryWork), 'observed corrected submission')
  const start = turns.indexOf(failed)
  const end = turns.indexOf(passed)
  assert(start > 0 && end > start, 'The recorded attempts lack their entry or are out of order')
  assert(failed.coachMessages.includes(exchange.feedback), 'Feedback differs from the delivered coach message')
  const before = turns[start - 1]
  assert.equal(before.activeGoalId, assessmentId, 'The first submission was outside the active assessment')
  assert.equal(turns[end - 1].activeGoalId, assessmentId, 'The corrected submission was outside the active assessment')
  assert(Number.isInteger(before.verifiedExamPassCount) && before.verifiedExamPassCount >= 0, 'Missing initial receipt count')
  assert(turns.slice(start, end).every(t => t.verifiedExamPassCount === before.verifiedExamPassCount),
    'A pass was recorded before the corrected work')
  assert.equal(passed.verifiedExamPassCount, before.verifiedExamPassCount + 1, 'No new receipt on the corrected work')
  assert.equal(turns.at(-1)!.activeGoalId, exchange.observedNextGoalId, 'The reported continuation differs from the observed active goal')
}

/** The model host and the published plugin must still correspond to the observed conversations. */
function checkHeadlessBinding(record: FeedbackFile, courseDir: string, goals: Map<string, LearningGoal>, reference: NonNullable<Case['feedback']>) {
  const backendSources = reference.backendSources
  const repository = resolve(courseDir, '../../../..')
  sameIds(Object.keys(backendSources ?? {}), coachBackendSources, 'Missing the backend sources for the headless exchange')
  for (const name of coachBackendSources) {
    const current = backendSource(courseDir, name)
    const pinned = backendSources![name]
    assert.match(pinned, /^sha256:[a-f0-9]{64}$/, 'Missing backend source digest')
    if (current !== pinned) {
      assert(record.sourceCommit && /^[a-f0-9]{7,40}$/.test(record.sourceCommit), 'Missing original backend revision')
      throw new HistoricalFeedbackError('The observed coach or grading code changed: ' + name, {
        sourceCommit: record.sourceCommit, exchange: reference.exchange, independentReview: reference.review, changedBackendSource: name })
    }
  }
  const harness = join(repository, 'scripts/claude_plugin_e2e.mjs')
  assert.equal(sha(readFileSync(harness)), record.hostHarnessSha256, 'The headless observation harness changed')
  const { readCandidate } = createRequire(import.meta.url)(harness) as {
    readCandidate(root: string): { name: string; version: string; packageSha256: string }
  }
  const candidate = readCandidate(repository)
  for (const exchange of record.records as HeadlessExchange[]) {
    assert(exchange.localConnectorConnected && exchange.loadedPlugin.name === candidate.name &&
      exchange.loadedPlugin.version === candidate.version, 'The observed host did not load the current connected plugin')
    assert.equal(exchange.candidateSha256, 'sha256:' + candidate.packageSha256, 'The observed plugin material changed')
    const scoring = goals.get(exchange.assessmentId)?.examData?.scoring
    assert(scoring && exchange.savedPass.earnedPoints === exchange.retryScore && exchange.savedPass.maxPoints === scoring.maxPoints
      && exchange.savedPass.passingPoints === scoring.passingPoints && exchange.savedPass.fingerprint === exchange.materialFingerprint,
      'The issued exam pass does not support the recorded retry')
  }
}

interface CodexObservation extends FeedbackRecord {
  provider: string; runtime: string; autoPilot: boolean; examGoalId: string; archiveSha256: string; hostVersion: string
  startedAt: string; completedAt: string; entryActiveGoalId: string; entryVerifiedExamPassCount: number
  observer?: string; caseFile?: string; unitId?: string; sourceFiles: Record<string, string>; savedPass: HeadlessExchange['savedPass'] & { taskRevision: string; rubricRevision: string }
  turns: (FeedbackTurn & { phase: string; calls: string[]; verifiedExamPassCountBefore: number; storedScores: number[]; completionChoices: string[] | null })[]
}
const openAiCatalog = 'curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json'
const openAiSources = ['openai/mcp/de/OpenAiDeCoachContextProjector.java', 'openai/mcp/de/v1/OpenAiDeV1McpContractAdapter.java',
  'openai/mcp/de/v1/OpenAiDeV1McpSessionCoordinator.java', 'service/LearnerService.java', 'service/VerifiedExamPassService.java']
const openAiSharedHarness = ['scripts/openai_codex_journey_actor.mjs', 'scripts/openai_live_exam_turn.mjs', 'scripts/openai_live_journey_turn.mjs',
  'scripts/openai_dialog_eval.mjs', 'scripts/openai_plugin_submission.mjs',
  'backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiCodexExamProbe.java']

const u1ObserverSource = 'backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachEndToEndIntegrationTest.java'

/** P5 now checks the additional Hessian preparation. Recover the exact file that ran U1,
 * including its shared setup, helpers and observer. No other edit can use this proof. */
function matchesOpenAiSource(path: string, source: Buffer, recorded: string, revision: string) {
  const current = sha(source)
  if (current === recorded) return true
  if (path !== u1ObserverSource || revision !== '9f3e30ba1b42d9ebfc9ab9f72441b82f0712bda9'
    || recorded !== 'sha256:68accf79020a1c48645bd7f96c069e91ae686232cbf155dad43c9d79e12a5c4f'
    || current !== 'sha256:d6b674567ff543699e349e47e75f033e9397d8ab7cfd162da28f6a7e04fbf87c') return false
  const original = source.toString('utf8').replace(
    'assertThat(before.required("frontier")).hasSize(10);\n'
    + '        assertThat(before.required("frontier").findValuesAsText("goalId"))\n'
    + '                .containsOnlyOnce("c420e0be-1e74-4050-834c-d8da7f41095a");',
    'assertThat(before.required("frontier")).hasSize(9);')
  return sha(Buffer.from(original)) === recorded
}

/** The historical U1 observation and the independently selected case bind their own executed fixtures. */
export function openAiExamHarnessSources(repo: string, unitId: string, observer: string) {
  if (unitId === '7306eed2-7efa-5f27-a91f-af2443aa26ca' && observer === 'OpenAiDeCoachEndToEndIntegrationTest.codexAlgebraU1ExamFeedback') {
    return [...openAiSharedHarness, u1ObserverSource]
  }
  const match = /^OpenAiCodexCaseIntegrationTest\.observeSelectedExam\(([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\)$/.exec(observer)
  assert(match && match[0] === observer && match[1].length <= 48, 'The OpenAI observer is not bound to a local exam fixture')
  const fixture = 'backend/src/test/resources/openai-codex/' + match[1] + '.json'
  const source = join(repo, fixture)
  assert(existsSync(source) && lstatSync(source).isFile(), 'Missing or indirect prepared exam fixture')
  const data = JSON.parse(readFileSync(source, 'utf8')) as PreparedExamCase
  assert.equal(unitId, data.unitId, 'Prepared case belongs to another unit')
  return [...openAiSharedHarness, 'scripts/lib/openai_plugin_config.mjs',
    'backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiCodexCaseIntegrationTest.java',
    'backend/src/test/java/com/skillpilot/backend/openai/de/oauth/OpenAiDeSecureOAuthTestServer.java', fixture]
}

interface PreparedExamCase { unitId: string; examId: string; phaseMessages: Record<string, string> }

/** Bind each delivered synthetic learner turn to the actual case selected by the local runner. */
export function checkPreparedExamTurns(unitId: string, goalId: string, turns: { phase: string; learnerMessage: string }[], fixture: PreparedExamCase) {
  assert.equal(unitId, fixture.unitId, 'Prepared case belongs to another unit')
  assert.equal(goalId, fixture.examId, 'Prepared case belongs to another exam')
  assert.deepEqual(turns.map(turn => [turn.phase, turn.learnerMessage]),
    Object.entries(fixture.phaseMessages), 'Observed learner turns differ from the selected prepared exam case')
}

/** The executed observer supplies these fields independently of the assembled file. */
export function checkSelectedExamSource(exchange: Pick<CodexObservation, 'observer' | 'caseFile' | 'unitId' | 'assessmentId' | 'turns'>,
  observer: string, unitId: string, fixture: string, data: PreparedExamCase) {
  assert.equal(exchange.observer, observer, 'The recorded OpenAI observer differs from the selected runner')
  assert.equal(exchange.caseFile, fixture, 'The recorded OpenAI case source differs from the selected fixture')
  assert.equal(exchange.unitId, unitId, 'The recorded OpenAI case belongs to another unit')
  checkPreparedExamTurns(unitId, exchange.assessmentId, exchange.turns, data)
}

function scoreDecimal(text: string) {
  if (!/^\d+(?:[.,]\d+)?$/.test(text)) return undefined
  const parsed = Number(text.replace(',', '.'))
  return Number.isFinite(parsed) ? parsed : undefined
}

function reportsExamScore(message: string, score: number, maximum: number) {
  const stated = /(?<![\d.,+−-])(\d+(?:[.,]\d+)?)\s*(?:von|\/|out of)\s*(\d+(?:[.,]\d+)?)(?!\d|[.,]\d)/gi
  let statedScore = false
  const tableTotals = new Set<number>()
  let columns: 'earnedAndPossible' | 'pointsPair' | undefined
  let previousCells: string[] = []
  for (const line of message.split('\n')) {
    if (!line.trim().startsWith('|') || !line.trim().endsWith('|')) {
      columns = undefined
      previousCells = []
      if (line.includes('|')) continue
      for (const pair of line.matchAll(stated)) {
        const prefix = line.slice(0, pair.index).replace(/[*_]/g, '').trim()
        if (/(?:Bestehensgrenze|Grenzwert|Schwelle|Teilpunkte|(?:Teil)?aufgabe \d+[a-z]?)\s*(?:liegt bei|beträgt|von)?\s*[:=–-]?$/i.test(prefix)) continue
        if (scoreDecimal(pair[1]) === score && scoreDecimal(pair[2]) === maximum) statedScore = true
      }
      continue
    }
    const cells = line.trim().slice(1, -1).split('|').map(cell => cell.trim().replace(/^\*\*(.+)\*\*$/, '$1'))
    if (cells.every(cell => /^:?-{3,}:?$/.test(cell))) {
      const [task, earned, possible] = previousCells
      columns = undefined
      if (cells.length === 3 && previousCells.length === 3 && earned === 'Erreicht' &&
        ((task === 'Aufgabe' && (possible === 'Möglich' || possible === 'Maximal')) ||
          (task === 'Teilaufgabe' && possible === 'Möglich'))) columns = 'earnedAndPossible'
      if (cells.length === 2 && previousCells.length === 2 && task === 'Bewertung' && earned === 'Punkte') columns = 'pointsPair'
    }
    let points: string[] | undefined
    if (columns === 'earnedAndPossible' && cells.length === 3 && cells[0] === 'Gesamt') points = cells.slice(1)
    if (columns === 'pointsPair' && cells.length === 2 && cells[0] === 'Gesamtergebnis') {
      points = cells[1].split('/').map(value => value.trim())
    }
    if (points?.length === 2 && scoreDecimal(points[1]) === maximum) {
      const earned = scoreDecimal(points[0])
      if (earned !== undefined) tableTotals.add(earned)
    }
    previousCells = cells
  }
  return tableTotals.size ? tableTotals.size === 1 && tableTotals.has(score) : statedScore
}

/** The credential-free exam turns and their independent database reads share one local, authed, model-driven session. */
export function checkCodexExamObservation(exchange: CodexObservation, goal: LearningGoal, next: LearningGoal, archiveSha256: string) {
  assert(exchange.provider === 'openai' && exchange.runtime === 'codex-cli-loopback-h2', 'Missing the native local OpenAI observation')
  assert.match(exchange.hostVersion, /^codex-cli \d+\.\d+\.\d+[\w.-]*$/, 'Missing observed Codex host version')
  assert.equal(exchange.archiveSha256, archiveSha256, 'Observed OpenAI package differs from the verified ZIP')
  assert.equal(exchange.autoPilot, exchange.mode === 'autopilot', 'AutoPilot differs from the local observation')
  assert(Date.parse(exchange.startedAt) < Date.parse(exchange.completedAt), 'Incomplete or unordered OpenAI observation')
  assert(exchange.entryActiveGoalId === goal.id && exchange.examGoalId === goal.id && exchange.entryVerifiedExamPassCount === 0, 'Unexpected OpenAI exam entry')
  assert.deepEqual(exchange.turns.map(t => t.phase), ['present','fail','retry','continue'], 'Missing or out-of-order local exam turn')
  const [present, failed, retried, continued] = exchange.turns
  for (const [i, t] of exchange.turns.entries()) {
    assert.equal(t.calls[0], 'get_skillpilot_context', 'A turn did not begin with a fresh context')
    assert.equal(t.verifiedExamPassCountBefore, i === 0 ? 0 : exchange.turns[i-1].verifiedExamPassCount, 'Disconnected H2 states')
    assert.deepEqual(t.storedScores, i < 2 ? [] : [exchange.retryScore], 'Stored H2 points do not agree with the reported verdict')
  }
  assert(present.activeGoalId === goal.id && failed.activeGoalId === goal.id, 'The failed submission changed the active exam')
  assert(failed.calls.includes('get_skillpilot_exam_evaluation') && !failed.calls.includes('set_skillpilot_mastery'), 'Unsupported failed-attempt grading')
  assert(retried.calls.includes('get_skillpilot_exam_evaluation') && retried.calls.includes('set_skillpilot_mastery'), 'Missing actual rubric or mastery call on retry')
  assert(!continued.calls.includes('set_skillpilot_mastery'), 'Extra exam write after continuation')
  const scoring = goal.examData!.scoring
  const receipt = exchange.savedPass
  assert(receipt.earnedPoints === exchange.retryScore && receipt.maxPoints === scoring.maxPoints && receipt.passingPoints === scoring.passingPoints
    && receipt.fingerprint === exchange.materialFingerprint, 'OpenAI H2 receipt differs from the reviewed exam')
  for (const revision of [receipt.taskRevision, receipt.rubricRevision]) assert.match(revision, /^sha256:[a-f0-9]{64}$/, 'Missing stored exam revision')
  assert(continued.activeGoalId === next.id && (retried.activeGoalId === next.id ||
    (retried.completionChoices?.includes('Weiterlernen: ' + next.title) && continued.calls.includes('choose_skillpilot_completion_route'))),
  'The successor was neither already active nor selected from the observed completion offer')
  assert.deepEqual(exchange.nextFrontierGoalIds, [next.id], 'This direct assessment records only its observed offered continuation')
  for (const [turn, score] of [[failed, exchange.firstScore], [retried, exchange.retryScore]] as const) {
    assert(turn.coachMessages.some(message => reportsExamScore(message, score, scoring.maxPoints)),
      'The reported verdict was not found in the delivered grading text')
  }
}

function checkOpenAiBinding(record: FeedbackFile, courseDir: string, backend: BackendCheck, goals: Map<string, LearningGoal>, reference: NonNullable<Case['feedback']>) {
  assert(record.provider === 'openai-codex' && reference.provider === 'openai-codex' && record.syntheticLearnerInput === true,
    'Missing OpenAI source attribution or identification of the prepared learner work')
  assert(record.sourceCommit && /^[a-f0-9]{40}$/.test(record.sourceCommit), 'Missing the observed curriculum revision')
  const repo = resolve(courseDir, '../../../..')
  const module = join(repo, 'scripts/openai_dialog_eval.mjs')
  const { bindDialogSubmissionPackage } = createRequire(import.meta.url)(module) as { bindDialogSubmissionPackage(): { report: { archiveSha256: string } } }
  const archive = bindDialogSubmissionPackage().report.archiveSha256
  const sourceNames = [...openAiSources.map(n => 'backend/src/main/java/com/skillpilot/backend/' + n), ...openAiExamHarnessSources(repo, record.unitId, record.observer)]
  for (const exchange of record.records as CodexObservation[]) {
    sameIds(Object.keys(exchange.sourceFiles), [openAiCatalog, ...sourceNames], 'Incomplete OpenAI exam source bindings')
    assert.match(exchange.sourceFiles[openAiCatalog], /^sha256:[a-f0-9]{64}$/, 'Missing original full-course digest')
    for (const path of sourceNames) {
      const matches = path === 'backend/src/main/java/com/skillpilot/backend/' + learnerSource
        ? backend(learnerSource, exchange.sourceFiles[path], [exchange.sourceFiles[openAiCatalog]], record.sourceCommit)
        : matchesOpenAiSource(path, readFileSync(join(repo, path)), exchange.sourceFiles[path], record.sourceCommit)
      if (!matches) {
        throw new HistoricalFeedbackError('The observed OpenAI source changed: ' + path, {sourceCommit: record.sourceCommit,
          exchange: reference.exchange, independentReview: reference.review, changedBackendSource: path})
      }
    }
    const fixture = sourceNames.find(path => path.startsWith('backend/src/test/resources/openai-codex/'))
    if (fixture) {
      const prepared = JSON.parse(readFileSync(join(repo, fixture), 'utf8'))
      const unit = goals.get(record.unitId)
      assert(unit?.contains?.includes(exchange.assessmentId), 'The current unit does not contain the observed exam')
      assert.equal(prepared.courseId, JSON.parse(readFileSync(join(repo, openAiCatalog), 'utf8')).landscapeId, 'Prepared case belongs to another course')
      assert.equal(prepared.examTitle, goals.get(exchange.assessmentId)?.title, 'Prepared case names a different exam title')
      checkSelectedExamSource(exchange, record.observer, record.unitId, fixture, prepared)
    }
    const goal = goals.get(exchange.assessmentId), next = goals.get(exchange.observedNextGoalId ?? '')
    assert(goal?.examData && next, 'Missing the observed OpenAI exam or its real continuation')
    checkCodexExamObservation(exchange, goal, next, archive)
  }
  const recordedCatalogs = (record.records as CodexObservation[]).map(r => r.sourceFiles[openAiCatalog])
  sameIds(Object.keys(record.runtimeDependencies ?? {}), cardSources.map(n =>
    'backend/src/main/java/com/skillpilot/backend/' + n), 'Incomplete card runtime binding')
  for (const name of cardSources) {
    const path = 'backend/src/main/java/com/skillpilot/backend/' + name
    if (!backend(name, record.runtimeDependencies?.[path], recordedCatalogs)) {
      throw new HistoricalFeedbackError('Card release differs from the observed backend: ' + name, {
        sourceCommit: record.sourceCommit, exchange: reference.exchange, independentReview: reference.review, changedBackendSource: path })
    }
  }
}

/** An actual exchange has its own source. A rubric instruction, suggested wording or a test-driver score cannot stand in for it. */
function checkFeedback(file: Case, currentContext: string, directory: string, prefix: string, backend: BackendCheck,
  walks: ReturnType<typeof checkUnitWalk>[], goals: Map<string, LearningGoal>, courseDir: string) {
  assert(file.feedback, 'Individual explanatory feedback delivered to a learner was not observed.')
  // A second host can publish a new pair while the first host's replay keeps its original files.
  const openAiPrefix = prefix + '-openai'
  const pairPrefix = file.feedback.provider === 'openai-codex' && file.feedback.exchange.file === openAiPrefix + '-feedback.json'
    ? openAiPrefix : prefix
  const record: FeedbackFile = JSON.parse(checkedFile(directory, file.feedback.exchange, pairPrefix + '-feedback.json'))
  const review: FeedbackReview = JSON.parse(checkedFile(directory, file.feedback.review, pairPrefix + '-feedback-review.json'))
  assert.equal(review.unitId, file.unitId, 'Feedback review belongs to another unit')
  assert.equal(review.exchangeSha256, file.feedback.exchange.sha256, 'Feedback review covers another exchange')
  assert(review.reviewer?.trim() && review.reviewer !== record.observer && ['AI', 'human'].includes(review.authority), 'Independent reviewer missing')
  sameIds(review.decisions.map(d => d.mode), ['manual', 'autopilot'], 'Both observed exchanges require a review')
  for (const decision of review.decisions) assert(decision.decision === 'supported' && decision.scoreRationale?.trim()
    && decision.individualCorrection?.trim() && decision.nextAction?.trim(), 'Open independent feedback finding')
  assert.equal(record.unitId, file.unitId, 'Feedback belongs to a different unit')
  assert(record.source?.trim() && record.observer?.trim(), 'Missing source or observer of the exchange')
  sameIds(record.records.map(s => s.mode), ['manual', 'autopilot'], 'Both AutoPilot settings need an observed exchange')
  for (const exchange of record.records) checkFeedbackTurns(exchange)
  if (record.contextSha256 !== currentContext) {
    assert.match(record.contextSha256, /^sha256:[a-f0-9]{64}$/, 'Missing observed unit context')
    assert(record.sourceCommit && /^[a-f0-9]{7,40}$/.test(record.sourceCommit), 'Missing original feedback revision')
    throw new HistoricalFeedbackError('The observed conversation used an earlier unit context', {
      sourceCommit: record.sourceCommit, exchange: file.feedback.exchange, independentReview: file.feedback.review,
      observedContextSha256: record.contextSha256, currentContextSha256: currentContext,
    })
  }
  assert.equal(record.contextSha256, file.contextSha256, 'Feedback belongs to a different case edition')
  if (file.feedback.provider || record.provider || record.records.some(r => 'sourceFiles' in r || 'archiveSha256' in r)) {
    checkOpenAiBinding(record, courseDir, backend, goals, file.feedback)
  } else if (file.feedback.backendSources || 'hostHarnessSha256' in record || record.records.some(r => 'loadedPlugin' in r)) {
    checkHeadlessBinding(record, courseDir, goals, file.feedback)
  }
  for (const exchange of record.records) {
    const walk = unique(walks.filter(w => w.autoPilot === (exchange.mode === 'autopilot')), 'verified walk in feedback mode')
    const graded = unique(walk.steps.filter(s => s.goalId === exchange.assessmentId && s.assessment), 'assessment in the unit walk')
    assert(exchange.submittedWork?.trim() && exchange.feedback?.trim() && exchange.retryWork?.trim(), 'Missing learner or feedback text')
    assert(exchange.feedback !== exchange.submittedWork && exchange.feedback !== exchange.retryWork, 'Feedback repeats the learner submission')
    assert.equal(exchange.materialFingerprint, graded.assessment!.fingerprint, 'Feedback material differs from the assessed edition')
    assert(Number.isFinite(exchange.firstScore) && exchange.firstScore >= 0 && exchange.firstScore < graded.assessment!.passingPoints, 'Missing incomplete attempt')
    const maximum = goals.get(exchange.assessmentId)!.examData!.scoring.maxPoints
    assert(Number.isFinite(exchange.retryScore) && exchange.retryScore >= graded.assessment!.passingPoints
      && exchange.retryScore <= maximum, 'Retry score outside the passing score range')
    assert(Array.isArray(exchange.nextFrontierGoalIds) && exchange.nextFrontierGoalIds.every(id => goals.has(id)), 'Invalid recorded next frontier')
    assert(exchange.observedNextGoalId === null ? graded.nextNonCardGoalId === null && !exchange.nextFrontierGoalIds.length
      : exchange.nextFrontierGoalIds.includes(exchange.observedNextGoalId) && exchange.observedNextGoalId !== exchange.assessmentId,
    'Missing continuation from the recorded next frontier')
  }
  return { scope: 'one observed exchange per mode and unit', reference: file.feedback, source: record.source,
    observer: record.observer, reviewer: review.reviewer, authority: review.authority,
    observedExchanges: record.records.map(s => ({ mode: s.mode, assessmentId: s.assessmentId, materialFingerprint: s.materialFingerprint })) }
}

function structuralGroup(unit: ProjectedCatalogUnit, goals: Map<string, LearningGoal>) {
  return unit.childUnitIds.length > 0 && unit.ownGoalIds.every(id => {
    const goal = goals.get(id)!
    return !goal.examData && ['orientation', 'memory'].includes(goal.semanticKind ?? '')
  })
}

function checkGroupChildren(file: GroupCase, unit: ProjectedCatalogUnit, units: Map<string, ProjectedCatalogUnit>,
  goals: Map<string, LearningGoal>) {
  sameIds(file.children.map(child => child.unitId), unit.childUnitIds, 'Incomplete group child inventory')
  return file.children.map(child => {
    const offered = units.get(child.unitId)
    assert(offered && offered.parentUnitId === unit.id, 'Missing child placement')
    const declaration = goals.get(child.unitId)!.learningUnit!
    assert(child.promise?.trim() && child.promiseEn?.trim(), 'Missing child promise')
    assert.equal(child.promise, declaration.promise, 'Changed German child promise')
    assert.equal(child.promiseEn, declaration.promiseEn, 'Changed English child promise')
    assert.equal(child.openingGoalId, offered.openingGoalId, 'Changed child opening')
    const exams = offered.ownGoalIds.filter(id => goals.get(id)?.examData)
    sameIds(child.assessments.map(a => a.goalId), exams, 'Incomplete child assessment inventory')
    const assessments = child.assessments.map(assessment => {
      const exam = goals.get(assessment.goalId)!.examData!
      assert.equal(exam.reviewStatus, 'released', 'Child assessment is not released')
      assert.equal(assessment.examSha256, digest(exam), 'Changed child assessment')
      assert(exam.coveredGoalIds?.length, 'Child assessment has no identified performances')
      sameIds(assessment.performances.map(p => p.goalId), exam.coveredGoalIds, 'Missing individual child performance')
      const performances = assessment.performances.map(performance => {
        assert(offered.ownGoalIds.includes(performance.goalId), 'Performance belongs to a different child')
        assert(performance.performanceDe?.trim() && performance.performanceEn?.trim(), 'Missing bilingual performance claim')
        assert(performance.criteria.length && new Set(performance.criteria).size === performance.criteria.length
          && performance.criteria.every(id => exam.scoring.steps.some(step => step.id === id)), 'Missing current performance criterion')
        const listedPoints = exam.scoring.steps.filter(step => performance.criteria.includes(step.id)).reduce((sum, step) => sum + step.points, 0)
        return { ...performance, maximumWithoutListedCriteria: exam.scoring.maxPoints - listedPoints }
      })
      return { ...assessment, performances, maxPoints: exam.scoring.maxPoints, passingPoints: exam.scoring.passingPoints }
    })
    return { ...child, assessments }
  })
}

function checkGroupCase(directory: string, courseDir: string, landscapeId: string, unit: ProjectedCatalogUnit,
  goals: Map<string, LearningGoal>, units: Map<string, ProjectedCatalogUnit>) {
  const cases = json(join(directory, 'groups.json')) as { schemaVersion: number; landscapeId: string; groups: GroupCase[] }
  assert.equal(cases.schemaVersion, 1)
  assert.equal(cases.landscapeId, landscapeId)
  assert(cases.groups.every(c => units.has(c.unitId) && structuralGroup(units.get(c.unitId)!, goals)), 'Group case outside the actual structural inventory')
  const file = unique(cases.groups.filter(c => c.unitId === unit.id), 'structural group case')
  const cluster = goals.get(unit.id)!
  assert.equal(file.contextSha256, linearAlgebraUnitContext(goals, cluster, courseDir), 'Stale group orientation material')
  const prefix = cluster.shortKey!.replace('linear-algebra-', '')
  assert.notEqual(file.readings.readerA.sha256, file.readings.readerB.sha256, 'Duplicate independent group readings')
  assert.equal(file.readings.readerA.contextSha256, file.contextSha256, 'Reader A covered another orientation edition')
  assert.equal((file.readings.followupB ?? file.readings.readerB).contextSha256, file.contextSha256, 'Reader B covered another orientation edition')
  for (const role of ['readerA', 'readerB', 'followupB'] as const) {
    const evidence = file.readings[role]
    if (!evidence && role === 'followupB') continue
    const suffix = {readerA: '-review-a.md', readerB: '-review-b.md', followupB: '-followup-b.md'}[role]
    assert(evidence && checkedFile(directory, evidence, prefix + suffix).trim(), 'Missing group reading')
  }
  assert(file.entryAndOutcome.trim() && file.coreAndExtensions.trim(), 'Missing orientation or scope')
  return { ...file, children: checkGroupChildren(file, unit, units, goals) }
}

export function reviewAlgebraUnits(course: SkillLandscape, units: ProjectedCatalogUnit[], courseDir: string, runner: string) {
  const goals = new Map(course.goals.map(goal => [goal.id, goal]))
  const directory = join(courseDir, 'reviews/units')
  const caseFile = inspect(() => {
    const file = json(join(directory, 'cases.json')) as Cohort
    assert.equal(file.schemaVersion, 1)
    assert.equal(file.landscapeId, course.landscapeId)
    assert(file.cases.every(c => units.some(u => u.id === c.unitId)), 'Case outside the actual unit inventory')
    return file
  })
  const backend = backendForCourse(courseDir, course)
  const run = { manual: inspect(() => checkedRun(directory, runner, backend, 'manual', course)),
    autopilot: inspect(() => checkedRun(directory, runner, backend, 'autopilot', course)) }
  const understanding = join(courseDir, 'reviews/understanding')
  const projectedUnits = new Map(units.map(unit => [unit.id, unit]))
  const results = units.map(unit => {
    const isGroup = structuralGroup(unit, goals)
    const walks = Object.entries(run).map(([mode, result]) => ({ mode, ...inspect(() => {
      assert(result.evidence, result.reason)
      const trace = result.evidence
      const own = checkUnitWalk(unit, goals, trace, courseDir)
      if (!isGroup) return own
      const children = unit.childUnitIds.map(id => {
        const child = projectedUnits.get(id)
        assert(child, 'Child missing from walkthrough inventory')
        const visited = checkUnitWalk(child, goals, trace, courseDir)
        return { unitId: id, openingGoalId: child.openingGoalId, openingStep: visited.openingStep,
          assessmentSteps: visited.steps.filter(step => step.assessment) }
      })
      return { ...own, children }
    }) }))
    if (isGroup) {
      const reviewed = inspect(() => checkGroupCase(directory, courseDir, course.landscapeId, unit, goals, projectedUnits))
      const group = reviewed.evidence
      const notApplicable = (reason: string) => ({ state: 'notApplicable' as const, reason, historicalEvidence: undefined })
      return { unitId: unit.id, role: 'structuralGroup', didacticReview: group && walks.every(w => w.state === 'verified') ? 'accepted' : 'unverified',
        teaching: group ? { state: 'verified', entryAndOutcome: group.entryAndOutcome, coreAndExtensions: group.coreAndExtensions,
          contextSha256: group.contextSha256, evidence: group.readings, children: group.children, profileEvidence: [] }
          : { state: 'open', reason: reviewed.reason },
        firstUse: notApplicable('The group only orients learners. The child goals carry their prerequisites.'),
        assessments: notApplicable('The group has no assessment of its own. Its children retain their separate performance claims.'),
        learnerFeedback: notApplicable('The group has no assessment submission. Feedback is checked at the assessed child units.'),
        walks, childUnitIds: unit.childUnitIds, openChildUnitIds: [] as string[] }
    }
    const reviewed = inspect(() => {
      assert(caseFile.evidence, caseFile.reason)
      const file = unique(caseFile.evidence.cases.filter(c => c.unitId === unit.id), 'didactic case file')
      const index = json(join(understanding, 'review-index.json')) as Index
      assert.equal(index.landscapeId, course.landscapeId)
      const edition = unique(index.reviews.filter(r => r.unitId === unit.id), 'review edition')
      assert.equal(linearAlgebraUnitContext(goals, goals.get(unit.id)!, courseDir), file.contextSha256, 'Stale unit teaching material')
      assert.equal(file.contextSha256, edition.contextSha256, 'Different edition in the readings')
      const prefix = goals.get(unit.id)!.shortKey!.replace('linear-algebra-', '')
      assert.notEqual(file.readings.readerA.sha256, file.readings.readerB.sha256, 'Duplicate independent readings')
      const profileEvidence: { goalId: string; authority: string; status: string; evidenceLevel: string; maximumClaimScope: string }[] = []
      for (const [key, suffix] of Object.entries({ readerA: '-review-a.md', readerB: '-review-b.md', visuals: '-visuals.md',
        synthesis: '-synthesis.md', profiles: '.jsonl' }) as [keyof Readings, string][]) {
        assert.deepEqual(file.readings[key], edition[key], 'Conflicting reading: ' + key)
        const text = checkedFile(understanding, file.readings[key], prefix + suffix)
        if (key === 'profiles') {
          const profiles = text.trim().split(/\r?\n/).map(line => JSON.parse(line))
          sameIds(profiles.map(p => p.goalId), unit.ownGoalIds.filter(id => goals.get(id)?.semanticKind === 'curricularAtomic'), 'Wrong positive case goals')
          for (const profile of profiles) {
            const briefs: { id: string }[] = profile.profile?.applicationCaseBriefs ?? []
            assert(profile.landscapeId === course.landscapeId && briefs.every(b => b.id?.trim()) &&
              new Set(briefs.map(b => b.id)).size >= 2, 'Missing two distinct application cases per goal')
            assert([profile.reviewAuthority, profile.status, profile.evidenceLevel, profile.maximumClaimScope]
              .every(value => typeof value === 'string' && value.trim()), 'Missing declared limits of the application review')
            profileEvidence.push({ goalId: profile.goalId, authority: profile.reviewAuthority, status: profile.status,
              evidenceLevel: profile.evidenceLevel, maximumClaimScope: profile.maximumClaimScope })
          }
        }
      }
      assert(file.entryAndOutcome.trim() && file.coreAndExtensions.trim(), 'Missing promise or unit scope')
      return { ...file, profileEvidence }
    })
    const read = () => { assert(reviewed.evidence, reviewed.reason); return reviewed.evidence }
    const firstUse = inspect(() => {
      const file = read()
      const expected = unit.ownGoalIds.filter(id => goals.get(id)!.semanticKind === 'curricularAtomic')
      sameIds(file.actions.map(a => a.goalId), expected, 'Missing goal-specific first-use analysis')
      assert(file.actions.every(a => a.action?.trim()), 'Missing independent goal action')
      for (const evidence of [...file.actions, ...file.assessments]) {
        sameIds(Object.keys(evidence.firstUse), goals.get(evidence.goalId)!.requires, 'Different prerequisites for ' + evidence.goalId)
        assert(Object.values(evidence.firstUse).every(reason => reason.trim()), 'Missing prerequisite action')
      }
      return file.actions
    })
    const assessments = inspect(() => checkAssessments(read(), goals, unit.ownGoalIds))
    const learnerFeedback = inspect(() => {
      assert(caseFile.evidence, caseFile.reason)
      const file = unique(caseFile.evidence.cases.filter(c => c.unitId === unit.id), 'didactic case file')
      const context = linearAlgebraUnitContext(goals, goals.get(unit.id)!, courseDir)
      const feedback = checkFeedback(file, context, directory, goals.get(unit.id)!.shortKey!.replace('linear-algebra-', ''),
        backend, walks.flatMap(w => w.evidence ? [w.evidence] : []), goals, courseDir)
      read()
      return feedback
    })
    const documented = reviewed.state === 'verified' && firstUse.state === 'verified' && assessments.state === 'verified'
      && walks.every(w => w.state === 'verified')
    const didacticReview = documented && learnerFeedback.state === 'verified'
      ? 'accepted' : documented ? 'reviewedWithOpenFeedback' : 'unverified'
    return { unitId: unit.id, role: unit.childUnitIds.length ? 'includesChildUnits' : 'teachingUnit', didacticReview,
      teaching: reviewed.evidence ? { state: 'verified', entryAndOutcome: reviewed.evidence.entryAndOutcome,
        coreAndExtensions: reviewed.evidence.coreAndExtensions, evidence: reviewed.evidence.readings, profileEvidence: reviewed.evidence.profileEvidence, contextSha256: reviewed.evidence.contextSha256 }
        : { state: 'open', reason: reviewed.reason }, firstUse, assessments, walks,
      learnerFeedback, childUnitIds: unit.childUnitIds, openChildUnitIds: [] as string[] }
  })
  // The actual catalog projection is preorder. Review children before their parent, including mixed
  // sections with their own integrating goals and exams, so a group cannot claim a missing child.
  const byId = new Map(results.map(review => [review.unitId, review]))
  for (const review of [...results].reverse()) {
    review.openChildUnitIds = review.childUnitIds.filter(id => byId.get(id)?.didacticReview !== 'accepted')
    if (review.didacticReview === 'accepted' && review.openChildUnitIds.length) review.didacticReview = 'awaitingChildReviews'
  }
  return results
}
