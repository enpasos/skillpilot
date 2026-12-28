// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { convertLearningGoal } from '../../src/goalTypes'
import type { LearningGoal, SkillLandscape } from '../../src/landscapeTypes'
import { goalInCourse } from '../../src/utils/courseTaskScope'
import { findUnitPracticeExercise } from '../../src/utils/unitLearningMaterial'
import { concreteExamReadinessIssues } from './concreteExamReadiness'
import { assessmentReviewRevisions, UnitGraph } from './learningUnitContracts'
import { blockHoldsTask, COURSE_LEVELS, paperWithTask, type BlockTasks, type CoursePaper } from './courseBlockTasks'
import { checkTwoLanguages } from './twoLanguageCheck'
import { readGoalExercises } from './unitLearningMaterialCatalog'
import { w1Digest as sha } from './w1GoalScopedIndex'

type ReviewBlock = BlockTasks & { id: string; title: string; titleEn: string; goalIds: string[]; level?: string }
type Marking = { steps: [string, number][]; passingPoints: number }
type Edition = { goalId: string; parentId: string; source: string }
  & ({ block: ReviewBlock } | ({ skillId: string } & Marking) | PaperTask)
/** A task of a complete paper covers goals of several blocks. Goals outside its course are covered and never required. */
type PaperTask = { paper: CoursePaper; coveredGoalIds: string[]; outsideCourse: string[] }
type ReviewedEdition = Edition & { review: string; material: string }

const base = 'curricula/DE/Gymnasium/'
const reader = (root: string) => (file: string) => readFileSync(resolve(root, base, file), 'utf8')
const digest = (g: LearningGoal) => sha(JSON.stringify(g, null, 2) + '\n')

/** What withdrawing a task changes: no Land offers it any more. Its texts and its marking stay those of its source. */
const withdrawnOffer = { applicability: { jurisdiction: [] },
  extendedData: { applicabilityProjection: 'excluded', applicabilityMappingInheritance: 'boundary' } }

/** The released task equals its source, examines the goals of its block or paper and has its pass mark: in a block only with every part. */
function checkEdition(read: ReturnType<typeof reader>, { landscapeId, goals }: SkillLandscape, graph: UnitGraph,
  expected: Edition, preparations: string[] = []) {
  const { goalId: id, parentId, source } = expected
  const goal = goals.find(g => g.id === id)
  assert(goal?.examData && 'titleEn' in goal && typeof goal.titleEn === 'string', id)
  const exam = goal.examData
  assert(exam.taskContentEn?.trim() && exam.solutionContentEn?.trim(), id)
  const body = read(source)
  const draft: LearningGoal = JSON.parse(body)
  assert(draft.examData?.reviewStatus === 'draft')
  assert.deepEqual(concreteExamReadinessIssues(draft), ['reviewStatus=draft'])
  assert.equal(exam.reviewStatus, 'released')
  assert.equal(goal.sourceRef, base + source)
  assert.equal(exam.sourceArtifactPath, base + source)
  assert.deepEqual(concreteExamReadinessIssues(goal), [])
  assert.deepEqual(checkTwoLanguages({ goals: [goal] }, () => null).findings, [])

  // Undo precisely the two review fields. The complete goal, including English, must match, for a withdrawn task except its offer.
  const { reviewStatus: draftStatus, reviewNote: draftNote } = draft.examData
  const restored = { ...goal, examData: { ...exam, reviewStatus: draftStatus, reviewNote: draftNote } }
  const closed = 'block' in expected && expected.block.withdrawnPracticeIds?.includes(id)
    && goal.extendedData?.applicabilityProjection === 'excluded'
  assert.deepEqual(restored, closed ? { ...draft, ...withdrawnOffer } : draft, source)
  const receipt = {
    goalId: id, draftStatus, draftNote, draftSha256: digest(restored),
    sourceSha256: sha(body), releasedSha256: digest(goal),
  }

  const key = graph.resolve(id, landscapeId)
  assert.deepEqual(graph.kinds(key), ['assessment'])
  assert.deepEqual(graph.parentKeys(key), [graph.resolve(parentId, landscapeId)])
  assert(graph.isAtomic(key) && !graph.reach(key).has(key))
  const taught = 'block' in expected ? expected.block.goalIds : 'paper' in expected ? expected.coveredGoalIds : [expected.skillId]
  // A former edition without an offer may examine less than its block teaches today.
  const coverage = closed ? exam.coveredGoalIds ?? [] : taught
  assert(coverage.every(target => taught.includes(target)), id)
  const notRequired = 'paper' in expected ? expected.outsideCourse : []
  assert(coverage.length && new Set(coverage).size === coverage.length, id)
  assert.deepEqual(exam.coveredGoalIds?.slice().sort(), [...coverage].sort(), id)
  // Extra prerequisites are independently specified. They never add a coverage claim.
  assert(preparations.every(p => !coverage.includes(p)), id)
  const required = [...coverage.filter(t => !notRequired.includes(t)), ...preparations].map(t => graph.resolve(t, landscapeId))
  for (const target of required) {
    assert(graph.isAtomic(target) && graph.kind(target) === 'ordinary' && graph.reach(key).has(target), target)
  }
  // A goal reached through another target needs no second edge.
  const direct = required.filter(t => !required.some(other => other !== t && graph.reach(other).has(t)))
  assert.deepEqual([...goal.requires].sort(), direct.map(t => graph.goal(t).id).sort(), id)
  assert.deepEqual(graph.directAtomicRequires(key), direct.sort(), id)

  const { maxPoints, passingPoints, steps } = exam.scoring
  if ('steps' in expected) {
    assert.deepEqual(steps.map(s => [s.id, s.points]), expected.steps)
    assert.equal(passingPoints, expected.passingPoints)
  }
  assert.equal(new Set(steps.map(s => s.id)).size, steps.length, id)
  assert(steps.every(s => Number.isSafeInteger(s.points) && s.points > 0), id)
  assert.equal(maxPoints, steps.reduce((sum, s) => sum + s.points, 0))
  // Half points are part of the marking: a detail counts 0.5, so 12.5 of 15 separates five small slips from one missing part.
  assert(Number.isSafeInteger(passingPoints * 2) && passingPoints > 0 && passingPoints <= maxPoints * 0.85, id)
  assert(steps.every(s => s.descriptionEn?.trim()), id)
  if ('paper' in expected) {
    // As in the Abitur, a task of a paper is passed from the first whole point at the share of the paper on. No single part decides it.
    const share = maxPoints * expected.paper.passShare
    assert(passingPoints >= share && passingPoints < share + 1, id + ' / the pass mark is not the share of its paper')
  } else {
    assert(steps.every(s => maxPoints - s.points < passingPoints), id + ' / missing a required part must prevent passing')
    assert(maxPoints - steps.length * 0.5 >= passingPoints, id + ' / one small slip per part')
  }
  return { goal, exam, key, receipt, coverage, passingPoints, maxPoints, titleEn: goal.titleEn }
}

function replayEdition(read: ReturnType<typeof reader>, landscape: SkillLandscape, graph: UnitGraph,
  expected: ReviewedEdition, section: string, preparations: string[] = []) {
  const { goalId: id, source, review } = expected
  const { goal, exam, key, receipt, coverage, passingPoints, maxPoints, titleEn } =
    checkEdition(read, landscape, graph, expected, preparations)
  if ('block' in expected) {
    assert.equal(goal.title, expected.block.title, id)
    assert.equal(titleEn, expected.block.titleEn, id)
  }
  assert(exam.reviewNote?.includes(base + review + 'assessment.md'), id + ' / review reference')
  if ('block' in expected) assert(section.startsWith(expected.block.id.slice(0, 8) + ' · '), id)
  assert(section.includes('[' + goal.title + '](../../../' + source + ')'))
  assert(section.includes('Bestanden ab ' + passingPoints + ' von ' + maxPoints + ' Punkten.'))
  for (const heading of ['Rückwärtsfrage und Deutung', 'Unabhängige Rechnung', 'Kleiner Fehler', 'Fehlende Leistung']) {
    assert(section.includes('**' + heading + '** · '), heading)
  }
  return {
    receipt, coverage,
    binding: { ...assessmentReviewRevisions(graph.goal(key)), reportSha256: sha(section) },
    blindTaskSha256: {
      de: sha('# ' + goal.title + '\n\n' + exam.taskContent + '\n'),
      en: sha('# ' + titleEn + '\n\n' + exam.taskContentEn + '\n'),
    },
  }
}

// Use the shared exercise actually returned by the learner map in each language.
function practiceFor(goal: LearningGoal, landscapeId: string, exercises: ReturnType<typeof readGoalExercises>) {
  const learnerGoal = convertLearningGoal(goal, { landscapeId })
  const practice = (lang: 'de' | 'en') => {
    const exercise = findUnitPracticeExercise(learnerGoal, [], () => undefined, lang, exercises)
    assert(exercise?.title.trim() && exercise.prompt.trim() && exercise.hint.trim() && exercise.solution.trim(),
      goal.id + ' / ' + lang)
    return exercise
  }
  return { goalId: goal.id, de: practice('de'), en: practice('en') }
}

/** Replay one complete JSON draft and its bilingual exercise against the reviewed release. */
export function checkAuthoredAssessment(root: string, landscape: SkillLandscape, expected: ReviewedEdition,
  graph = new UnitGraph([{ landscapeId: landscape.landscapeId, goals: landscape.goals }]),
  exercises = readGoalExercises(resolve(root, 'curricula'))) {
  const { landscapeId, goals } = landscape
  const { review, goalId: id } = expected
  const read = reader(root)
  const sections = read(review + 'assessment.md').split('\n## ').slice(1)
  assert.equal(sections.length, 1)
  const { receipt, binding, blindTaskSha256, coverage } = replayEdition(read, landscape, graph, expected, sections[0].trim())
  assert.deepEqual(JSON.parse(read(review + 'assessments.actual.json')), [receipt])
  const material = read(expected.material)
  const practiceFile = JSON.parse(material)
  assert(Array.isArray(practiceFile.exercises) && practiceFile.exercises.length === 1, expected.material)
  const skill = 'skillId' in expected ? expected.skillId : practiceFile.exercises[0].goalId
  assert(coverage.includes(skill), id)
  assert.deepEqual(practiceFile, {
    schemaVersion: 1, landscapeId, exercises: [practiceFor(goals.find(g => g.id === skill)!, landscapeId, exercises)],
  })
  assert.deepEqual(JSON.parse(read(review + 'review-bindings.actual.json')), {
    assessments: { [id]: binding }, blindTaskSha256,
    exerciseSha256: sha(material),
  })
}

export type AuthoredBlocks = Marking & {
  review: string; material: string; parentId: string
  tasks: { blockId: string; goalId: string; source: string; preparations?: string[] }[]
}

/** Several blocks can share one material file while retaining independent assessment and lesson bindings. */
export function checkAuthoredBlocks(root: string, landscape: SkillLandscape, blocks: ReviewBlock[], series: AuthoredBlocks) {
  const read = reader(root)
  const { receipts, bindings } = authoredBlockBindings(root, landscape, blocks, series)
  assert.deepEqual(JSON.parse(read(series.review + 'assessments.actual.json')), receipts)
  assert.deepEqual(JSON.parse(read(series.review + 'review-bindings.actual.json')), bindings)
}

/** The bindings of the current editions. Everything except the two stored files is checked here. */
export function authoredBlockBindings(root: string, landscape: SkillLandscape, blocks: ReviewBlock[], series: AuthoredBlocks) {
  const { landscapeId, goals } = landscape
  const { review, material, tasks } = series
  const read = reader(root)
  const graph = new UnitGraph([{ landscapeId, goals }])
  const exercises = readGoalExercises(resolve(root, 'curricula'))
  const sections = read(review + 'assessment.md').split('\n## ').slice(1)
  assert(tasks.length && new Set(tasks.map(t => t.goalId)).size === tasks.length)
  assert.equal(sections.length, tasks.length)
  const practice: ReturnType<typeof practiceFor>[] = []
  const rows = tasks.map(({ blockId, goalId, source, preparations }, i) => {
    const matches = blocks.filter(b => b.taskId === goalId)
    assert.equal(matches.length, 1, goalId)
    const block = matches[0]
    assert.equal(block.id, blockId, goalId)
    const { receipt, binding, blindTaskSha256 } = replayEdition(read, landscape, graph,
      { ...series, block, goalId, source }, sections[i].trim(), preparations)
    const lessons = Object.fromEntries(block.goalIds.map(id => {
      const goal = goals.find(g => g.id === id)
      assert(goal && 'titleEn' in goal && 'descriptionEn' in goal, id)
      const texts = [goal.title, goal.titleEn, goal.description, goal.descriptionEn]
      assert(texts.every(text => typeof text === 'string' && text.trim()), id)
      assert.deepEqual(checkTwoLanguages({ goals: [goal] }, () => null).findings, [], id)
      const exercise = practiceFor(goal, landscapeId, exercises)
      practice.push(exercise)
      return [id, sha(JSON.stringify([...texts, goal.requires, exercise]))]
    }))
    return { receipt, binding: { ...binding, blindTaskSha256, lessons } }
  })
  assert.equal(new Set(practice.map(e => e.goalId)).size, practice.length)
  assert.deepEqual(JSON.parse(read(material)), { schemaVersion: 1, landscapeId, exercises: practice })
  return {
    receipts: rows.map(r => r.receipt),
    bindings: { assessments: Object.fromEntries(rows.map(r => [r.receipt.goalId, r.binding])) },
  }
}

type BlockRecord = { unitId: string; criterion: string; result: string; file: string; part?: string }
const blockEvidence = 'quality/building-blocks/physik/'
/** "Pfeile für gerichtete Größen lesen und zeichnen": a task that asks for such arrows may name it beside its block's goals. */
const arrowGoalId = 'b77a7e93-22f9-5722-a4cc-f18a149ab030'
export const physicsBlockRecords = (root: string): BlockRecord[] =>
  JSON.parse(reader(root)(blockEvidence + 'review.json')).records

/** Whether the review folder of a task was written for its present edition and for the present edition of its exercise. */
export function reviewCoversEdition(read: ReturnType<typeof reader>, review: string, taskSha256: string, material: string) {
  if (JSON.parse(read(review + 'assessments.actual.json'))[0].releasedSha256 !== taskSha256) return false
  const { exerciseSha256 } = JSON.parse(read(review + 'review-bindings.actual.json'))
  // Without a bound exercise the complete check reports the incomplete folder.
  return typeof exerciseSha256 !== 'string' || exerciseSha256 === sha(read(material))
}

/**
 * The replay pins the complete raw edition, including the exact parts and passing mark. A task has its review in a
 * folder of its own or, since 22 December 2026, in the readings of its building block. A review folder proves only the
 * edition it was written for: once such a task or its exercise is corrected, the readings of its block have to prove
 * it. A task that a new edition has replaced stays with its block as an exercise. A task of a complete paper belongs to
 * no block; the independent reading of the whole paper proves it.
 */
export function checkPhysicsAssessmentReleases(root: string, physics: SkillLandscape, graph: UnitGraph,
  { blocks, papers = [] }: { blocks: ReviewBlock[]; papers?: CoursePaper[] }, releases: { goalId: string; releasedSha256: string }[],
  records = physicsBlockRecords(root)) {
  assert(releases.length && new Set(releases.map(row => row.goalId)).size === releases.length)
  const tasks = physics.goals.slice(-releases.length)
  assert.deepEqual(tasks.map(g => ({ goalId: g.id, releasedSha256: digest(g) })), releases)
  assert.deepEqual(physics.goals.filter(g => g.sourceRef?.endsWith('/author-assessment.json')).map(g => g.id),
    releases.map(row => row.goalId), 'Missing or unregistered Physics assessment')
  const exercises = readGoalExercises(resolve(root, 'curricula'))
  const confirmed = (task: LearningGoal, rows: BlockRecord[], message: string) => {
    assert(rows.length, task.id + ' / ' + message)
    for (const row of rows) assert(existsSync(resolve(root, base, blockEvidence, row.file)), row.file)
  }
  for (const task of tasks) {
    const matches = blocks.filter(b => blockHoldsTask(b, task.id))
    const paper = paperWithTask(papers, task.id)
    assert.equal(matches.length, paper ? 0 : 1, task.id)
    const source = /^curricula\/DE\/Gymnasium\/assessments\/physik\/(([a-z0-9-]+)-\d{8}-v\d+)\/author-assessment\.json$/u
      .exec(task.sourceRef ?? '')
    assert(source, task.id)
    const [, folder, name] = source
    const place = {
      goalId: task.id, parentId: 'bf980fff-b62b-4ea4-a20d-31681a7ad785',
      source: 'assessments/physik/' + folder + '/author-assessment.json',
    }
    if (paper) {
      const taught = new Set(blocks.filter(b => b.level && COURSE_LEVELS[paper.course].includes(b.level)).flatMap(b => b.goalIds))
      const coveredGoalIds = task.examData?.coveredGoalIds ?? []
      assert(coveredGoalIds.every(id => taught.has(id)), task.id + ' / its course does not teach every covered goal')
      const track = paper.course === 'seki' ? null : paper.course === 'gk' ? 'GK' as const : 'LK' as const
      const outsideCourse = coveredGoalIds.filter(id => track && !goalInCourse(convertLearningGoal(physics.goals.find(g => g.id === id)!,
        { landscapeId: physics.landscapeId }), track))
      const { exam } = checkEdition(reader(root), physics, graph, { ...place, paper, coveredGoalIds, outsideCourse })
      assert(exam.reviewNote?.includes(base + blockEvidence + 'paper.' + paper.id + '.md'), task.id + ' / review reference')
      confirmed(task, records.filter(row => row.unitId === paper.course && row.criterion === 'paper' && row.part === paper.id
        && row.result === 'confirmed'), 'its paper was not read by an independent reader')
      continue
    }
    const [block] = matches
    const edition = { ...place, block }
    const review = 'quality/learning-units/physics-' + folder + '/'
    const material = 'materials/physics/' + name + '.json'
    const ownReview = existsSync(resolve(root, base, review, 'assessment.md'))
    if (ownReview && reviewCoversEdition(reader(root), review, digest(task), material)) {
      checkAuthoredAssessment(root, physics, { ...edition, review, material }, graph, exercises)
      continue
    }
    const preparations = [...(task.requires.includes(arrowGoalId) && !block.goalIds.includes(arrowGoalId) ? [arrowGoalId] : []),
      ...(task.id === block.taskId ? block.taskPreparationIds ?? [] : [])]
    const { exam } = checkEdition(reader(root), physics, graph, edition, preparations)
    // The note of a corrected task still names the review of its first edition; the block below proves the current one.
    assert(exam.reviewNote?.includes(ownReview ? base + review + 'assessment.md' : base + blockEvidence + 'review.json'),
      task.id + ' / review reference')
    confirmed(task, records.filter(row => row.unitId === block.id && row.criterion === 'acceptance' && row.result === 'confirmed'),
      'its building block was not accepted by an independent reader')
  }
}
