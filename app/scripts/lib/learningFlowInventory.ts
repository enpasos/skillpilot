// SPDX-License-Identifier: Apache-2.0
import { realpathSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { basename, dirname, isAbsolute, resolve, sep } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import type { LearningGoal, SkillLandscape } from '../../src/landscapeTypes'
import type { GoalExercise, MapPracticeExercise, MapPracticeMaterial } from '../../src/components/learningUnitMap/types'
import { convertLearningGoal } from '../../src/goalTypes'
import { findUnitPracticeExercise, isUnitMaterialSource } from '../../src/utils/unitLearningMaterial'
import type { CompositionView, CompositionViewNode } from '../../src/utils/authoring/compositionViewAuthoring'
import { viewUnitPreparationPlacements } from '../../src/utils/authoring/compositionViewLearningUnits'
import { compareLearnerCompositionScopeMatches, scoreLearnerCompositionScope } from '../../src/utils/learnerCompositionScopeMatching'
import { listRepositorySchoolOfferings } from '../reportMathPhysicsNativeInventory'
import { acceptedExerciseSha256 } from './correctedExercise'
import { UnitGraph } from './learningUnitContracts'
import { withEarlierImageTexts, type ImageTextsByGoalId } from './physicsCoursePredecessor'
import { evaluateLearningFlowQuality, reviewRevision, type ExpectedUnit, type LearningFlowInput,
  type ProjectionInput, type Review, type TaskRow, type UnitInput } from './learningFlowQuality'
import { readGoalExercises, readUnitMapMaterials } from './unitLearningMaterialCatalog'
import type { VerificationInputReader } from './verificationInputSnapshot'
import { checkViewLearningUnits } from './viewLearningUnits'

const dossier = 'docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md'
const gym = 'curricula/DE/Gymnasium'
type Subject = 'mathematik' | 'physik'

function fullId(catalog: SkillLandscape, prefix: string): string {
  const matches = catalog.goals.filter(g => g.id.startsWith(prefix))
  if (matches.length !== 1) throw new Error(`Missing or ambiguous goal ${prefix} in ${catalog.landscapeId}`)
  return matches[0].id
}

/** Read the existing goals, including both sides of any *proposed* consolidation. */
export function expectedUnits(text: string, subject: Subject, catalog: SkillLandscape): ExpectedUnit[] {
  const module = subject === 'physik' ? 'PM' : 'MM'
  const units: ExpectedUnit[] = []
  const assigned = new Set<string>()
  for (const line of text.split('\n')) {
    const cells = line.split(/(?<!\\)\|/u).slice(1, -1).map(s => s.trim().replaceAll('`', ''))
    const [id, group] = cells
    if (!/^(?:M0|S\d+|MA\d+)\.\d\d[a-z]?$/u.test(id) || !group?.startsWith(module)) continue
    const count = Number(cells[3]?.match(/\d+/gu)?.at(-1))
    const goalIds = [...new Set(cells[6]?.match(/\b[a-f0-9]{8}\b/gu))].map(prefix => fullId(catalog, prefix))
    if (cells.length !== 7 || !count || goalIds.length !== count || goalIds.some(key => assigned.has(key))
      || units.some(u => u.id === id)) throw new Error(`Invalid or duplicated learning unit membership in ${id}`)
    goalIds.forEach(key => assigned.add(key))
    units.push({ id, goalIds, projectionsComplete: false, projections: [] })
  }
  if (units.length !== (module === 'PM' ? 85 : 89)) throw new Error(`Incomplete learning flow inventory for ${subject}`)
  return units
}

/** Register all inputs before the pinned package reader runs. The status generator
 * verifies these exact bytes again before publishing the report. */
function verifiedMaterials(directory: string, inputs: VerificationInputReader) {
  const root = realpathSync(directory)
  const manifest = JSON.parse(inputs.readText(resolve(root, 'unit-learning-materials.json')))
  if (manifest.schemaVersion !== 1 || !Array.isArray(manifest.materials)) throw new Error('Invalid material catalog')
  if (manifest.goalExercises !== undefined && !Array.isArray(manifest.goalExercises)) {
    throw new Error('Invalid goal exercise catalog')
  }
  for (const entry of [...manifest.materials, ...(manifest.goalExercises ?? [])]) {
    if (typeof entry !== 'string' || !entry || isAbsolute(entry)) throw new Error('Invalid material path')
    const source = realpathSync(resolve(root, entry))
    if (!source.startsWith(root + sep)) throw new Error('Unit material outside curriculum')
    inputs.readText(source)
  }
  return { materials: readUnitMapMaterials(root), shared: readGoalExercises(root) }
}

/** Only the parts actually checked in the two independent reviews. The superseded
 * combined measurement and the E.1 cart are not substitutes for these four tasks. */
const motionClaims = [
  ['cd182a3c', 'ce431132', 'measurement/messung', ['own-measurement', 'position-graph', 'slope-and-precision']],
  ['74cc92a7', '971beafa', 'measurement/gleichfoermig', ['uniformity', 'measurement-ranges', 'measured-speed']],
  ['092df3f3', '1e459a1b', 'flaechen', ['interval-means', 'signed-areas', 'displacement-and-distance']],
  ['235a6d5f', 'bf8517a9', 'momentan', ['secant', 'tangent-and-comparison']],
] as const

const digest = (text: string) => createHash('sha256').update(text).digest('hex')

function motionTasks(root: string, inputs: VerificationInputReader, catalog: SkillLandscape) {
  const dir = resolve(root, gym, 'quality/learning-units/math-physics-learning-flow-20261213-motion-v1/assessment')
  const rows = new Map<string, TaskRow>()
  for (const [prefix, target, file, performances] of motionClaims) {
    const id = fullId(catalog, prefix)
    const goal = fullId(catalog, target)
    const row = catalog.goals.find(g => g.id === id)!
    const exam = row.examData
    if (!exam) throw new Error(`Missing exam data for ${id}`)
    const reviewed = inputs.readText(resolve(dir, file + '.json'))
    const report = inputs.readText(resolve(dir, dirname(file), 'review.de.md'))
    const snapshot = JSON.parse(reviewed) as LearningGoal
    const checked = snapshot.examData
    if (!checked?.sourceArtifactPath?.startsWith(gym + '/assessments/physik/motion-graphs-20261213-v1/')) {
      throw new Error(`Missing reviewed motion source for ${id}`)
    }
    const source = inputs.readText(resolve(root, checked.sourceArtifactPath))
    // Review status/note were added on release. The assignment, aids, answers, scores,
    // target and DE/EN source text must still be the ones the reviewer saw.
    // Old hashes can also be quoted in the discussion of a rejected draft.
    const attested = (name: string, text: string) => {
      const entries = report.split('\n').map(line => line.split('|').map(cell => cell.trim()))
        .filter(cells => cells[1] === name)
      return entries.length === 1 && entries[0][2] === digest(text)
    }
    // The released measurement adds just the movement strand to the reviewed draft.
    // Keep the draft intact and check all other tasks against their original strands.
    const measurement = prefix === 'cd182a3c'
    const expected = measurement ? { ...checked, coveredStrands: ['LI_BEWEGUNG'] } : checked
    const current = attested(basename(file) + '.json', reviewed)
      && (dirname(file) !== 'measurement' || attested(basename(checked.sourceArtifactPath), source))
      && snapshot.id === id && isDeepStrictEqual(row.requires, [goal]) && isDeepStrictEqual(snapshot.requires, row.requires)
      && isDeepStrictEqual(exam.coveredGoalIds, [goal])
      && (!measurement || isDeepStrictEqual(checked.coveredStrands, []))
      && isDeepStrictEqual(expected, { ...exam, reviewStatus: checked.reviewStatus, reviewNote: checked.reviewNote })
      && [exam.taskContent, exam.taskContentEn, exam.solutionContent, exam.solutionContentEn,
        ...exam.scoring.steps.flatMap(s => [s.description, s.descriptionEn])].every(t => t && source.includes(t))
    rows.set(id, { ...row, examData: { ...exam, reviewStatus: exam.reviewStatus ?? '' },
      sourceRevision: digest(source), assessmentReviewRevision: digest(report),
      performanceIds: current ? [...performances] : [], demonstratedGoalIds: current ? [goal] : [],
      ...(current ? { minorSlipCredit: checked.scoring.maxPoints - 0.5 } : {}) })
  }
  rows.set(combinedId, motionClosing(root, inputs, catalog))
  addMeasurementTasks(root, inputs, catalog, rows)
  return rows
}

// Keep the four individual editions and their claims for partial or earlier assignments.
// This closing task has its own independent review and cannot rescue a stale individual rubric.
const combinedId = 'eb19a416-1df6-5016-b7ef-1f0b99d42c46'
const combinedEvidence = gym + '/quality/learning-units/math-physics-learning-flow-20261216-camera-v1'
const combinedPerformances = ['own-protocol', 'signed-intervals', 'uniform-model', 'instantaneous-speed',
  'start-from-end', 'frame-count']

function motionClosing(root: string, inputs: VerificationInputReader, catalog: SkillLandscape): TaskRow {
  const task = catalog.goals.find(g => g.id === combinedId)
  const exam = task?.examData
  if (!task || !exam) throw new Error('Missing S1.06 closing task')
  const review = inputs.readText(resolve(root, combinedEvidence, 'assessment.md'))
  const source = gym + '/assessments/physik/motion-camera-20261216-v1/camera.md'
  const sourceRevision = digest(inputs.readText(resolve(root, source)))
  const draft = { ...task, examData: { ...exam, reviewStatus: 'draft', reviewNote: 'Independent scoring review pending.' } }
  const draftRevision = digest(JSON.stringify(draft, null, 2) + '\n')
  const goals = motionClaims.map(([, goal]) => fullId(catalog, goal))
  const individuals = motionClaims.map(([prefix]) => fullId(catalog, prefix))
  const current = digest(review) === '06107fbce84de1b54519222d46858482f04cb495c34bc3f30bb81a408fd7efbc'
    && review.includes('| camera-draft.json | ' + draftRevision + ' |')
    && review.includes('| camera.md | ' + sourceRevision + ' |')
    && exam.sourceArtifactPath === source && isDeepStrictEqual(task.requires, goals.slice(2))
    && isDeepStrictEqual(exam.coveredGoalIds, goals)
    && isDeepStrictEqual(task.extendedData?.individualAssessmentGoalIds, individuals)
  return { ...task, examData: { ...exam, reviewStatus: exam.reviewStatus ?? '' },
    sourceRevision, assessmentReviewRevision: digest(review),
    performanceIds: current ? [...combinedPerformances] : [], demonstratedGoalIds: current ? goals : [],
    ...(current ? { minorSlipCredit: exam.scoring.maxPoints - 0.5 } : {}) }
}

const estimateClaims = [
  ['13f07a51', 'ec183d9d', ['plan', 'own-readings', 'model', 'sensitivity', 'judgement']],
  ['7837d03e', 'fb45c7a0', ['estimate', 'minimum', 'maximum', 'judgement']],
] as const

// This review attests to the two new tasks only. A changed exercise, source or
// grading rubric must invalidate the claim even when the goal IDs stay the same.
function addMeasurementTasks(root: string, inputs: VerificationInputReader, catalog: SkillLandscape, rows: Map<string, TaskRow>) {
  type Binding = { path: string; sha256: string }
  const report = inputs.readText(resolve(root, estimates, 'assessment/graded-additions.actual.json'))
  const review = JSON.parse(report) as { reviewAuthority: string; additions: {
    goalId: string; skillGoalId: string; currentExamDataSha256: string
    sourceArtifact: Binding; exercise: Binding; pointsByStep: number[]
  }[] }
  for (const [prefix, target, performances] of estimateClaims) {
    const id = fullId(catalog, prefix)
    const goal = fullId(catalog, target)
    const row = catalog.goals.find(g => g.id === id)!
    const exam = row.examData
    const entries = review.additions.filter(item => item.goalId === id)
    if (!exam || entries.length !== 1) throw new Error('Missing or ambiguous measurement review for ' + id)
    const [entry] = entries
    const source = digest(inputs.readText(resolve(root, entry.sourceArtifact.path)))
    const exercise = digest(inputs.readText(resolve(root, entry.exercise.path)))
    const current = review.reviewAuthority === 'independent-ai-review' && entry.skillGoalId === goal
      && source === entry.sourceArtifact.sha256
      && exercise === acceptedExerciseSha256(entry.exercise, path => inputs.readText(resolve(root, path)))
      && digest(JSON.stringify(exam)) === entry.currentExamDataSha256
      && isDeepStrictEqual(row.requires, [goal]) && isDeepStrictEqual(exam.coveredGoalIds, [goal])
      && entry.pointsByStep.length === performances.length
      && isDeepStrictEqual(entry.pointsByStep, exam.scoring.steps.map(s => s.points))
    rows.set(id, { ...row, examData: { ...exam, reviewStatus: exam.reviewStatus ?? '' },
      sourceRevision: source, assessmentReviewRevision: digest(JSON.stringify(entry)),
      performanceIds: current ? [...performances] : [], demonstratedGoalIds: current ? [goal] : [],
      ...(current ? { minorSlipCredit: exam.scoring.maxPoints - 0.5 } : {}) })
  }
}

// A section with only preparations has no regular unit in the projected tree. Retain
// its teaching place and order separately, including the tangent after the cart.
function motionPreparationPlaces(view: CompositionView, goals: string[]) {
  const places = viewUnitPreparationPlacements(view)
  const result: { id: string; ancestry: string[]; order: number; after: string[]; prepared: string[] }[] = []
  function visit(nodes: CompositionViewNode[], ancestry: string[], pairs: { unit: string; after: string }[]) {
    const sections = nodes.filter(node => node.kind === 'structure')
    for (const [order, node] of sections.entries()) {
      const prepared = (places.get(node.id) ?? []).filter(id => goals.includes(id))
      if (prepared.length) result.push({ id: node.id, ancestry, order, prepared,
        after: pairs.filter(p => p.unit === node.id).map(p => p.after) })
      visit(node.children, [...ancestry, node.id], node.childOrder?.after ?? [])
    }
  }
  visit(view.rootNodes, [], [])
  return result
}

// A new Land can reuse an opening without changing its content in existing courses.
// Keep the full goal, including the actual course membership and any national rule.
function localGoal<T extends object>(row: T, jurisdiction: string): T {
  if (jurisdiction === 'DE') return row
  function localRule(rule: unknown) {
    if (!rule || typeof rule !== 'object' || !('jurisdiction' in rule) || !Array.isArray(rule.jurisdiction)) return rule
    return { ...rule, jurisdiction: rule.jurisdiction.filter(id => id === jurisdiction || !/^DE-[A-Z]{2}$/u.test(id)) }
  }
  const extended = 'extendedData' in row ? row.extendedData : null
  return { ...row,
    ...('applicability' in row && { applicability: localRule(row.applicability) }),
    ...(extended && typeof extended === 'object' && 'applicabilityOverrides' in extended && {
      extendedData: { ...extended, applicabilityOverrides: localRule(extended.applicabilityOverrides) },
    }),
  }
}

function motionCards(root: string, inputs: VerificationInputReader, catalog: SkillLandscape, origins: string[], name: string) {
  type Deck = { deckId: string; landscapeId: string; cards: ProjectionInput['cards'] }
  const deck = (language: 'de' | 'en'): Deck => {
    const file = `de_gymnasium_physics_flashcards_${name}.${language}.json`
    const selected = (path: string) => {
      const { deckId, landscapeId, cards } = JSON.parse(inputs.readText(path)) as Deck
      return { deckId, landscapeId, cards: cards.filter(c => c.originGoalIds?.some(id => origins.includes(id))) }
    }
    const source = selected(resolve(root, gym, 'memory-decks', file))
    if (!isDeepStrictEqual(source, selected(resolve(root, 'app/public/data', file)))) {
      throw new Error(`Published mechanics cards differ from source: ${file}`)
    }
    return source
  }
  const german = deck('de')
  const english = deck('en')
  // The deck keeps its source landscape ID. The canonical catalog binds it via the deck tag.
  const bindings = catalog.goals.filter(g => g.tags?.includes('srs-deck:' + german.deckId))
  if (bindings.length !== 1 || german.deckId !== english.deckId || german.landscapeId !== english.landscapeId) {
    throw new Error('Different mechanics decks in the two languages')
  }
  if (german.cards.length !== english.cards.length) throw new Error('Different mechanics card counts')
  return german.cards.map(card => {
    const matches = english.cards.filter(other => other.id === card.id)
    const en = matches[0]
    if (matches.length !== 1 || !en.front?.trim() || !en.back?.trim() || !card.front?.trim() || !card.back?.trim()
      || JSON.stringify(en.originGoalIds?.toSorted()) !== JSON.stringify(card.originGoalIds.toSorted())) {
      throw new Error(`Missing or inconsistent mechanics card translation: ${card.id}`)
    }
    return { ...card, deckId: german.deckId, deckGoalId: bindings[0].id, en }
  })
}

type MotionPlace = { id: string; ancestry: string[]; own: string[]; prepared: string[] }

function practiceScopes(places: MotionPlace[], id: string) {
  return places.filter(p => p.own.includes(id) || p.prepared.includes(id))
    .map(p => [p.id, ...p.ancestry.slice().reverse()])
}

/** Bind the nearest material on this path. A later unit can repeat a goal. */
function materialAt(viewIds: string[], landscapeId: string, compositionNodeId: string) {
  const compositionViewId = viewIds.length === 1 ? viewIds[0] : 'merged:' + viewIds.join('+')
  return (material: MapPracticeMaterial) => isUnitMaterialSource(material, {
    landscapeId, extendedData: { compositionViewId, compositionNodeId },
  })
}

/**
 * S1.06 is the first real comparison. Derive roles and placements from the learner's tree
 * (including merged courses, stored course differences and the catalog fallback).
 * A section that merely contains a goal is not proof of an assessed canonical unit.
 */
function motion(root: string, inputs: VerificationInputReader, catalog: SkillLandscape,
  graph: UnitGraph, plan: ExpectedUnit): UnitInput {
  const dir = resolve(root, gym, 'composition-views/physik')
  const views = inputs.readDirectory(dir).map(entry => entry.name).filter(name => name.endsWith('.view.json')).sort()
    .map(name => JSON.parse(inputs.readText(resolve(dir, name))) as CompositionView)
  const { landscapeId } = catalog
  const scopes = new Map(views.map(view => [view.viewId, view.scope]))
  const preparationPlaces = new Map(views.map(view => [view.viewId, motionPreparationPlaces(view, plan.goalIds)]))
  const { materials, shared } = verifiedMaterials(resolve(root, 'curricula'), inputs)
  const check = checkViewLearningUnits(views, new Map([[landscapeId, catalog]]), graph, undefined, {
    materials, catalogs: [{ subject: 'physik', landscape: catalog }],
  })
  const translated = ['mechanics_ephase', 'motion_prediction', 'motion_limits'].flatMap(name =>
    motionCards(root, inputs, catalog, plan.goalIds, name))
  const candidates = motionTasks(root, inputs, catalog)
  const combinedSkills = motionClaims.map(([, goal]) => fullId(catalog, goal))
  const opening = fullId(catalog, 'd848a3f7')
  const acceleration = fullId(catalog, 'e4b38061')
  const prediction = fullId(catalog, 'ec183d9d')
  const limits = fullId(catalog, 'fb45c7a0')
  const rounding = fullId(catalog, 'b615830a')
  const uncertainty = fullId(catalog, 'f6b1d812')
  const rate = fullId(catalog, '13b338eb')
  const earlyOpening = fullId(catalog, '156708d0')
  const measurement = fullId(catalog, 'ce431132')
  const cartId = fullId(catalog, 'ee7d5f3d')
  const cart = catalog.goals.find(g => g.id === cartId)!
  if (!cart.examData) throw new Error('Missing E.1 cart task')
  // The E.1 application can pass without A3 or a complete comparison of the two scales.
  // Never infer a whole learning goal from a successful prediction or from its prerequisites.
  const cameraReview = inputs.readText(resolve(root, gym,
    'quality/learning-units/physics-he-e1-planning-release-2026-11-24/independent-d17-successor-b.md'))
  const cameraPreparation = [fullId(catalog, '8aff7aac'), uncertainty]
  const readingCards = motionCards(root, inputs, catalog, cameraPreparation, 'mechanics_ephase')
  const confirmed = digest(JSON.stringify(cart.examData)) === '150252ea97775385d2206b6a615140f6036c51a56ea61218b222223860c68d08'
    && digest(cameraReview) === '69b7efd07f548fb230503e4cc40c40c3a92d2f563b132ea843054e918727acac'
    && isDeepStrictEqual(cart.requires, [fullId(catalog, '971beafa'), uncertainty])
    && isDeepStrictEqual(cart.examData.coveredGoalIds, [])
  candidates.set(cart.id, { ...cart, examData: { ...cart.examData, reviewStatus: cart.examData.reviewStatus ?? '' },
    performanceIds: confirmed ? ['motion-model', 'arrival-with-uncertainty', 'control-reading'] : [],
    assessmentReviewRevision: digest(cameraReview), demonstratedGoalIds: [], ...(confirmed ? { minorSlipCredit: 17 } : {}) })
  // The map omits assessment contracts. Bind only the cart part of E.1 when its actual view uses it.
  const e1 = JSON.parse(inputs.readText(resolve(root, gym, 'materials/physics/he-e1-motion-practice.json'))).unit
  const contract = e1.assessmentContract as { revision: string; viewIds: string[]; parts: { goalId: string }[] }
  const cartParts = contract.parts.filter(p => p.goalId === cart.id)
  // Some pictures got their English texts after the review of S1.06, which saw them with the German ones. The
  // reading of the goal's building block covers the new texts, so the edition of this review is compared here.
  const { previousImageTextsByGoalId: earlierImageTexts = {} } = JSON.parse(inputs.readText(
    resolve(root, 'scripts/config/physics-course-assessment-replay-20261217.json'))) as { previousImageTextsByGoalId?: ImageTextsByGoalId }
  if (cartParts.length !== 1) throw new Error('Missing or ambiguous E.1 cart part')
  for (const land of lowerLands) {
    // The Saarland excerpt ends at the experiment. No grade 9 model or tangent exam there.
    const expectedAtoms = land === 'sl' ? ['ce431132'] : ['ce431132', '971beafa', '1e459a1b', 'bf8517a9']
    plan.projections.push({ key: lowerKey(land), jurisdiction: 'DE-' + land.toUpperCase(),
      requiredGoalIds: expectedAtoms.map(id => fullId(catalog, id)) })
  }
  for (const land of upperLands) {
    const expectedAtoms = ['ce431132', '971beafa', '1e459a1b', 'bf8517a9']
    if (estimateLands.includes(land)) expectedAtoms.push('ec183d9d')
    if (land === 'hb') expectedAtoms.push('fb45c7a0')
    // Without a Land all learners test an arrival prediction in E1. Only a
    // profile including the advanced course has the additional bounds task.
    if (land === 'de') expectedAtoms.push('ec183d9d')
    for (const key of [...transferKeys(land), ...preparationKeys(land)]) {
      const expected = land === 'de' && key.includes('physics-lk') ? [...expectedAtoms, 'fb45c7a0'] : expectedAtoms
      plan.projections.push({ key, jurisdiction: land === 'de' ? 'DE' : 'DE-' + land.toUpperCase(),
        ...(land === 'de' && { applicationTaskIds: [cart.id] }), requiredGoalIds: expected.map(id => fullId(catalog, id)) })
    }
  }
  for (const key of [...cameraCourses, 'catalog:physik']) {
    const whole = key === 'catalog:physik'
    plan.projections.push({ key, jurisdiction: whole ? 'DE' : 'DE-HE', applicationTaskIds: [cart.id],
      requiredGoalIds: (whole ? [...motionClaims, ...estimateClaims] : motionClaims).map(([, goal]) => fullId(catalog, goal)) })
  }
  // Freeze the independently declared scope before reading any learner projection.
  // Quality evaluation compares all keys, roles, applications and required goals.
  // An extra discovered profile must fail the inventory, never author its own expectation.
  plan.projectionsComplete = isDeepStrictEqual(new Set(plan.projections.map(p => p.key)), reviewedKeys)
  const projections: ProjectionInput[] = []
  for (const { label: key, viewIds, projection } of check.configurations) {
    const catalogOnly = check.catalogs.some(c => c.label === key)
    const scope = scopes.get(viewIds[0])
    if (!catalogOnly && !scope) throw new Error(`Unresolved scope ${key}`)
    const jurisdiction = scope?.jurisdiction ?? 'DE'
    const regular = new Set(projection.targetOrder ?? [...projection.units.flatMap(u =>
      u.ownGoalIds.filter(id => !u.preparationGoalIds.includes(id))), ...projection.goalIdsOutsideUnits])
    const preparation = new Set(projection.units.flatMap(u => u.preparationGoalIds))
    // A reference alone creates no demand. Require an actual dependency of a
    // surviving target, and never turn a regular goal into a preparation.
    const separate = viewIds.flatMap(viewId => preparationPlaces.get(viewId) ?? []).flatMap(place => {
      const prepared = place.prepared.filter(id => !regular.has(id) && !preparation.has(id)
        && [...regular].some(target => graph.reach(graph.resolve(target, landscapeId)).has(graph.resolve(id, landscapeId))))
      prepared.forEach(id => preparation.add(id))
      return prepared.length ? [{ ...place, prepared, own: [], closing: [], opening: null }] : []
    })
    const requiredGoalIds = plan.goalIds.filter(id => regular.has(id) || preparation.has(id))
    if (!requiredGoalIds.length) continue
    const preparationIds = requiredGoalIds.filter(id => !regular.has(id))
    const mandatory = requiredGoalIds.filter(id => regular.has(id))
    const assessments = [...candidates.values()].filter(task => regular.has(task.id))
      .map(row => localGoal(row, jurisdiction))
    const combined = combinedSkills.every(id => mandatory.includes(id))
    const selected = new Set([...requiredGoalIds, ...assessments.map(t => t.id)])
    const camera = regular.has(cart.id)
    if (camera) cameraPreparation.forEach(id => selected.add(id))
    // The catalog walk also learns the signed rate in Methods and continues to acceleration.
    if (catalogOnly) {
      selected.add(rate)
      selected.add(acceleration)
    }
    // The upper-course review follows the transfer to acceleration. Bind its placement
    // and prerequisites without adding it to this unit's required or assessed goals.
    if ((upperProfiles.has(key) || cameraCourses.includes(key)) && regular.has(acceleration)) selected.add(acceleration)
    // These courses need the cart at first use, but have no cart exam or deck.
    // Bind the actual acceleration exercise and the later course task without
    // granting either one assessment credit for the preparation.
    const rehearsal = preparationProfiles.has(key)
    const laterTask = rehearsal ? fullId(catalog, jurisdiction === 'DE-RP' ? 'dfd2628f' : 'd044ffb0') : null
    if (laterTask) {
      if (preparation.has(acceleration)) selected.add(acceleration)
      if (regular.has(laterTask)) selected.add(laterTask)
    }
    // The time of first use matters as much as the presence of a prerequisite in the closure.
    if (regular.has(prediction)) selected.add(rounding)
    if (regular.has(prediction) || regular.has(limits)) selected.add(uncertainty)
    if (regular.has(opening)) selected.add(opening)
    if (regular.has(earlyOpening)) selected.add(earlyOpening)
    const offeredCards = translated.filter(card => regular.has(card.deckGoalId))
    for (const card of offeredCards) selected.add(card.deckGoalId)
    const placements = projection.units.map(u => ({
      id: u.id, ancestry: u.ancestry, order: u.order, after: u.after ?? [], opening: u.openingGoalId ?? null,
      own: u.ownGoalIds.filter(id => selected.has(id)),
      prepared: u.preparationGoalIds.filter(id => selected.has(id)),
      closing: (u.closingTaskIds ?? []).filter(id => selected.has(id)),
    })).filter(u => u.own.length || u.prepared.length || u.closing.length)
    placements.push(...separate)
    const missingOpening = (mandatory.some(id => id !== measurement) && !placements.some(u => u.opening === opening))
      || (mandatory.includes(measurement) && !placements.some(u => u.own.includes(measurement)
        && (u.opening === opening || u.opening === earlyOpening
          || (key.startsWith('de-de-gym-') && u.ancestry.at(-1) === 'physics-motion-cart'
            && placements.some(parent => parent.id === 'physics-motion-cart' && parent.opening === opening
              && parent.own.includes(opening))))))
    const keys = new Set<string>()
    for (const id of [...selected, ...placements.map(u => u.opening)]) {
      if (!id) continue
      const goal = graph.resolve(id, landscapeId)
      keys.add(goal)
      for (const dependency of graph.reach(goal)) keys.add(dependency)
    }
    const goals = [...keys].sort().map(key => {
      const goal = graph.goal(key)
      const earlier = earlierImageTexts[goal.id]
      const row = localGoal(earlier ? withEarlierImageTexts(goal, earlier) : goal, jurisdiction)
      return { ...row, requires: row.requires ?? [], landscapeId: graph.landscapeId(key) }
    })
    // SrsCardScope offers the geometric tangent card only with a regular origin.
    // Other preparations can still have a counted origin in the learning basis.
    const cards = offeredCards.filter(c => c.originGoalIds.some(id => requiredGoalIds.includes(id))
      && (c.id !== 'physics_e1_secant_tangent' || c.originGoalIds.every(id => mandatory.includes(id))))
    // The two measurement cards belong to the preparation for this application.
    // Bind both languages here without counting them as additional S1.06 cards.
    const cameraCards = camera ? readingCards.filter(c => regular.has(c.deckGoalId)) : []
    const placementIds = new Set(placements.flatMap(u => [u.id, ...u.ancestry]))
    const localMaterials = materials.filter(m => viewIds.length
      && [...placementIds].some(id => materialAt(viewIds, landscapeId, id)(m)))
      .map(m => ({ ...m, unit: { ...m.unit, viewIds: m.unit.viewIds.filter(id => viewIds.includes(id)) } }))
    const byScope = (id: string) => localMaterials.find(materialAt(viewIds, landscapeId, id))
    const practice = shared.filter(ex => {
      if (ex.landscapeId !== landscapeId || !(requiredGoalIds.includes(ex.goalId)
        || (rehearsal && ex.goalId === acceleration) || (camera && cameraPreparation.includes(ex.goalId))
        || (catalogOnly && (ex.goalId === rate || ex.goalId === acceleration)))) return false
      const goal = convertLearningGoal(catalog.goals.find(g => g.id === ex.goalId)!, { landscapeId })
      const paths = practiceScopes(placements, ex.goalId)
      return !paths.length || paths.some(path => findUnitPracticeExercise(goal, path, byScope, 'de', shared) === ex.de)
    })
    const cartContract = viewIds.some(id => contract.viewIds.includes(id))
      ? [{ unitId: e1.compositionNodeId, revision: contract.revision, part: cartParts[0] }] : []
    const demand = catalogOnly ? 'catalog' : JSON.stringify({
      scope: viewIds.map(id => {
        const { schoolForm, stage, durationModel, courseProfile } = scopes.get(id)!
        return { schoolForm, stage, durationModel, courseProfile }
      }),
      stored: key.match(/:stored (GK|LK)$/u)?.[1],
    })
    const extensions = [
      ...(regular.has(prediction) ? ['Eine Vorhersage an einer digitalen Messung prüfen und ihre Genauigkeit beurteilen.'] : []),
      ...(regular.has(limits) ? ['Den Bereich möglicher Geschwindigkeiten mit Grenzgeraden begründen.'] : []),
    ]
    projections.push({ key, jurisdiction, requiredGoalIds, preparationIds, goals, assessments, cards,
      ...(extensions.length ? { extensions } : {}),
      ...(camera ? { applicationTaskIds: [cart.id] } : {}),
      // The map adapter adds undefined optional fields for bindings absent in source JSON.
      materials: JSON.parse(JSON.stringify([...localMaterials, ...practice, ...cartContract, ...cameraCards])),
      placements, demand,
      blockers: [
        ...([...selected].some(id => !placements.some(u => u.own.includes(id) || u.prepared.includes(id)))
          ? ['missing-learning-place'] : []),
        ...(catalogOnly && ![rate, acceleration].every(id => regular.has(id) && practice.some(ex => ex.goalId === id))
          ? ['incomplete-catalog-transfer'] : []),
        ...(laterTask && (mandatory.length || assessments.length || offeredCards.length || !selected.has(acceleration)
          || !selected.has(laterTask) || !graph.reach(graph.resolve(laterTask, landscapeId)).has(graph.resolve(acceleration, landscapeId))
          || ![...requiredGoalIds, acceleration].every(id => practice.some(ex => ex.goalId === id)))
          ? ['incomplete-motion-preparation'] : []),
        ...(missingOpening ? ['missing-opening'] : []),
        ...(mandatory.some(id => !cards.some(c => c.originGoalIds.includes(id))) ? ['missing-practice-cards'] : []),
        ...(cards.some(c => c.originGoalIds.every(id => preparationIds.includes(id))) ? ['check-preparation-card'] : []),
        ...(cartContract.length && !regular.has(cart.id) ? ['missing-cart-task'] : []),
        ...(camera && (!confirmed || !cameraProfiles.has(key)
          || !motionClaims.every(([task, goal]) => mandatory.includes(fullId(catalog, goal))
            && assessments.some(t => t.id === fullId(catalog, task) && t.demonstratedGoalIds.includes(fullId(catalog, goal))))
          || !cameraPreparation.every(id => practice.some(ex => ex.goalId === id))
          || !cameraPreparation.every(id => cameraCards.some(c => isDeepStrictEqual(c.originGoalIds, [id])))
          || cameraContracts.has(key) !== (cartContract.length === 1))
          ? ['unconfirmed-cart-performance'] : []),
        ...(assessments.some(row => row.examData.reviewStatus !== 'released') ? ['unreleased-task'] : []),
        ...(regular.has(combinedId) !== combined || preparation.has(combinedId)
          || (combined && (placements.filter(p => p.own.includes(combinedId)).length !== 1
            || !isDeepStrictEqual(candidates.get(combinedId)?.demonstratedGoalIds, combinedSkills)))
          ? ['invalid-motion-closing'] : []),
        ...(mandatory.some(id => !assessments.some(t => t.id !== combinedId && t.demonstratedGoalIds.includes(id)))
          ? ['unconfirmed-performance'] : []),
      ] })
  }
  // Setup can reuse one projection for G8 and G9. Internal checks (e.g. the
  // catalog) still count towards QA but are never selectable school courses.
  const overview = JSON.parse(inputs.readText(resolve(root, gym, 'canonical/DE_DEU_S_GYM_CANONICAL_OVERVIEW.de.json')))
  const choices = new Map<string, string[]>()
  const offerings = views.length ? listRepositorySchoolOfferings([catalog], overview) : []
  for (const { key, scope } of offerings) {
    const courses = scope.courseProfile === 'GK+LK' ? ['GK', 'LK'] : [scope.courseProfile]
    const ids = courses.map(courseProfile => {
      const ranked = views.flatMap(view => {
        const match = scoreLearnerCompositionScope(view.scope, { ...scope, courseProfile })
        return match && view.landscapeId === landscapeId ? [{ view, match }] : []
      }).sort((a, b) => compareLearnerCompositionScopeMatches(a.match, b.match))
      if (!ranked.length || (ranked[1] && !compareLearnerCompositionScopeMatches(ranked[0].match, ranked[1].match))) {
        throw new Error('Unresolved learning flow offering ' + key)
      }
      return ranked[0].view.viewId
    })
    // A stored GK on a course-neutral view is another QA case, not a setup choice.
    const viewKey = [...new Set(ids)].sort().join('+')
    const configs = check.configurations.filter(c => c.selections.includes('absent')
      && c.label === viewKey + ':' + c.selections.join('+'))
    if (configs.length !== 1) throw new Error('Ambiguous learning flow projection for ' + key)
    const label = configs[0].label
    choices.set(label, [...(choices.get(label) ?? []), key])
  }
  for (const p of plan.projections) p.offeringIds = choices.get(p.key) ?? []
  return { id: plan.id, goalIds: [...plan.goalIds],
    promise: 'Ich kann eine Fahrt selbst messen, prüfen, ob eine gleichförmige Fahrt zu den Messwerten passt, mittlere und momentane Geschwindigkeit unterscheiden und nach einer Umkehr Ort und Strecke aus dem Geschwindigkeitsdiagramm begründen. Im neuen Gesamtauftrag zeige ich die vier Leistungen in der Kameraaufgabe. Eine reine Vorbereitung hat keine eigene Pflichtprüfung.',
    projections }
}

// Independent of discovery. A missing view or dropped requirement must stay visible as a gap.
// Unknown configurations block the unit until checked against their own curriculum.
const lowerLands = ['st', 'sn', 'sl']
const lowerKey = (land: string) => 'de-' + land + '-gym-seki-physics:absent+basis+maximum'
const estimateLands = ['ni', 'nw', 'hb']
// Reuse a finding only for an identical cart, target role and assessment.
// Pin the actual placement separately for every level and stage combination.
const earlyTransfer = ['by', 'bw']
const cartGroups = { tacho: ['de', 'mv', 'sh', 'sl', 'sn'], acceleration: ['hh', 'rp', 'th', 'be', ...earlyTransfer] }
const upperLands = ['bb', 'st', ...estimateLands, ...Object.values(cartGroups).flat()]
function courseKeys(land: string, stage: '' | 'sekii-', suffix = '') {
  const view = 'de-' + land + '-gym-' + stage + 'physics-'
  const gk = view + 'gk' + suffix, lk = view + 'lk' + suffix
  return [gk, lk, gk + '+' + lk].map(ids => ids + ':absent+basis+maximum')
}
const fullCourseKeys = (land: string) => courseKeys(land, '')
const allCourseKeys = (land: string) => [...courseKeys(land, 'sekii-'), ...fullCourseKeys(land)]
// In BY and BW the transfer belongs to the lower stage, not the upper excerpt.
const transferKeys = (land: string) => earlyTransfer.includes(land) ? [lowerKey(land), ...fullCourseKeys(land)] : allCourseKeys(land)
// The full courses with an early measurement have their own second visit.
const upperKeys = (land: string) => lowerLands.includes(land) ? courseKeys(land, 'sekii-') : transferKeys(land)
const upperProfiles = new Set(upperLands.flatMap(transferKeys))
// The other stage uses the four skills only as preparation for an existing topic.
const preparationKeys = (land: string) => land === 'rp' ? [lowerKey(land)] : earlyTransfer.includes(land) ? courseKeys(land, 'sekii-') : []
const preparationProfiles = new Set(upperLands.flatMap(preparationKeys))
// The six school views are bound to E.1. The duration-neutral views and catalog
// have the same application without that contract. Keep both QA cases explicit.
const cameraContracts = new Set([...courseKeys('he', 'sekii-'), ...courseKeys('he', '', '-g8'), ...courseKeys('he', '', '-g9')])
const cameraCourses = [...cameraContracts, ...fullCourseKeys('he')]
const cameraProfiles = new Set([...cameraCourses, ...allCourseKeys('de'), 'catalog:physik'])
const reviewedKeys = new Set([...lowerLands.map(lowerKey), ...upperProfiles, ...preparationProfiles, ...cameraProfiles])
const evidence = gym + '/quality/learning-units'
const stMotion = evidence + '/math-physics-learning-flow-20261214-st-motion-v1'

type ReviewRow = Review['row']
type MotionReview = Pick<ReviewRow, 'landscapeId' | 'id' | 'projectionKeys' | 'inputRevision' | 'author'> & {
  findings: (Pick<ReviewRow, 'criterion' | 'reviewer' | 'outcome' | 'blockers' | 'finding' | 'scoringProbes'> & {
    revision: string
    chatRuns?: Omit<NonNullable<ReviewRow['chatRuns']>[number], 'steps'>[]
  })[]
}

// Follow the prerequisite closure in both subjects. Physics-only learners use the
// preparations in the physics view. A regular mathematics target can take precedence
// when both subjects are selected. Keep the order and location of just these goals.
const modelTools = ['87c55be5', 'f08d06dc', 'a6469c01']
const modelSteps = ['19872eeb', 'bf8517a9', 'e4b38061', '262f807a']

function motionMathPlaces(view: CompositionView, goals: Set<string>, later: string[] = []) {
  const places: object[] = []
  function visit(nodes: CompositionViewNode[], ancestry: string[], after: object[],
    order: { unit: string; after: string }[] = []) {
    for (const node of nodes) {
      if (node.kind === 'structure') {
        const edges = order.filter(pair => pair.unit === node.id || pair.after === node.id)
        visit(node.children, [...ancestry, node.id], [...after, ...edges], node.childOrder?.after)
      } else if ((node.kind === 'goalEntry' || node.kind === 'canonicalSubtree') && (goals.has(node.goalId) || later.includes(node.goalId.slice(0, 8)))) {
        places.push({ ancestry, after, node })
      }
    }
  }
  visit(view.rootNodes, [], [])
  return { viewId: view.viewId, scope: view.scope, places }
}

/** The review pins the observed input revision, the independent finding and its sources.
 * The two Coach runs replay the same trace in the backend test. Read the actual steps here. */
function lowerReviews(root: string, inputs: VerificationInputReader, unit: UnitInput, land: string): Review[] {
  const key = lowerKey(land)
  const profile = unit.projections.find(p => p.key === key)
  if (!profile) return []
  const initial = land === 'st'
  const applications = evidence + '/applications/'
  const reference = initial ? stMotion + '/review-seki.json' : applications + 'review-measurement-' + land + '.json'
  const trace = land === 'sl' ? applications + 'chat-measurement-sl.json' : stMotion + '/chat-seki.json'
  const files = [reference, applications + (initial ? 'motion_st.md' : 'early_motion.md'),
    applications + (initial ? 'axes_st.md' : 'first_diagram.md'), trace,
    ...['mathematik', 'physik'].map(subject => gym + '/composition-views/' + subject + '/de-' + land + '-seki.view.json')]
  if (!initial) files.push(gym + '/materials/mathematik/motion-coordinates.json', gym + '/materials/physics/motion-reading.json')
  if (!files.every(file => inputs.exists(resolve(root, file)))) return []
  const [report, motion, axes, chat, math, physics, ...exercises] = files.map(file => inputs.readText(resolve(root, file)))
  const { findings, landscapeId, id, projectionKeys, inputRevision, author } = JSON.parse(report) as MotionReview
  if (id !== 'S1.06' || !isDeepStrictEqual(projectionKeys, [key]) || findings.length !== 4) return []
  const goals = new Set(profile.goals.filter(g => g.landscapeId !== landscapeId).map(g => g.id))
  // Preserve the separate functions check. The model uses areas and the mean change
  // in velocity, then the laws require reading and evaluating terms.
  const view: CompositionView = JSON.parse(math)
  const laterMath = land === 'sl' ? [] : ['71cec9fb', '09f47964', 'c65ecabf', ...modelTools]
  const laterPhysics = land === 'sl' ? [] : [...modelTools, ...modelSteps]
  const runs = findings.find(f => f.criterion === 'chat')?.chatRuns
  if (runs?.length !== 2 || !runs.every(run => run.automated === true)) return []
  const steps = (JSON.parse(chat) as { step: string }[]).map(event => event.step)
  return findings.map(({ revision, chatRuns, ...finding }) => {
    const row = { ...finding, landscapeId, id, projectionKeys, inputRevision, author, motionRevision: digest(motion),
      ...(finding.criterion === 'path' && { axesRevision: digest(axes),
        ...(!initial && { exerciseRevisions: exercises.map(digest) }), mathPlaces: [
        motionMathPlaces(view, goals, laterMath), motionMathPlaces(JSON.parse(physics), goals, laterPhysics),
      ] }),
      ...(finding.criterion === 'chat' && {
        traceRevision: digest(chat),
        chatRuns: chatRuns?.map(run => ({ ...run, steps: run.trace === trace ? steps : [] })) ?? [],
      }) }
    return { reference, revision, row }
  })
}

const estimates = evidence + '/math-physics-learning-flow-20261215-measurement-uncertainty-v1'

type UpperReview = Pick<MotionReview, 'landscapeId' | 'id' | 'author'> & {
  findings: Omit<MotionReview['findings'][number], 'revision'>[]
  profiles: { key: string; inputRevision: string; revisions: Record<ReviewRow['criterion'], string> }[]
}

// GK, LK and the combined course each have their own input revision and four independently
// checked findings. They can share wording and a trace only when every run reproduces it.
function upperReviews(root: string, inputs: VerificationInputReader, unit: UnitInput, land: string,
  mode: 'regular' | 'two_visits' | 'ramp' | 'camera' | 'catalog' = 'regular'): Review[] {
  const twoVisits = mode === 'two_visits'
  const ramp = mode === 'ramp'
  const camera = mode === 'camera'
  const catalog = mode === 'catalog'
  const upperMotion = estimateLands.includes(land) ? estimates : evidence + '/math-physics-learning-flow-20261214-upper-motion-v1'
  const shared = catalog ? undefined : Object.entries(cartGroups).find(([, members]) => members.includes(land))
  const route = mode === 'regular' ? shared?.[0] ?? land : mode
  const reference = upperMotion + '/review-' + route + '.json'
  const traceKey = route === 'tacho' ? 'st' : route === 'acceleration' ? 'bb'
    : land === 'ni' || land === 'nw' ? 'ni-nw' : land
  const trace = mode === 'regular' ? upperMotion + '/chat-' + traceKey + '.json'
    : evidence + '/applications/chat-' + mode.replace('_', '-') + '.json'
  const files = [reference, evidence + '/applications/upper_' + route + '.md', trace,
    upperMotion + (ramp ? '/assessment-ramp.md' : '/assessment.md'), upperMotion + '/sources.md']
  if (!files.every(file => inputs.exists(resolve(root, file)))) return []
  const [report, motion, chat, assessment, sources] = files.map(file => inputs.readText(resolve(root, file)))
  const catalogEvidence = catalog ? [estimates + '/assessment.md', evidence + '/applications/upper_camera.md'] : []
  if (!catalogEvidence.every(file => inputs.exists(resolve(root, file)))) return []
  const assessmentEvidence = catalog
    ? JSON.stringify([assessment, ...catalogEvidence.map(file => inputs.readText(resolve(root, file)))]) : assessment
  // The shared task has one review. Only the relevant curriculum evidence is local.
  let sourceEvidence = sources
  if (shared || twoVisits || camera) {
    const file = resolve(root, 'docs/dev/momentangeschwindigkeit.md')
    if (!inputs.exists(file)) return []
    const names: Record<string, string> = { mv: 'Mecklenburg-Vorpommern', sh: 'Schleswig-Holstein',
      sl: 'Saarland', sn: 'Sachsen', st: 'Sachsen-Anhalt', hh: 'Hamburg', rp: 'Rheinland-Pfalz', th: 'Thüringen',
      he: 'Hessen', be: 'Berlin und Brandenburg', by: 'Bayern', bw: 'Baden-Württemberg' }
    const rows = inputs.readText(file).split(/\r?\n/).filter(line => land === 'de'
      ? line.includes('[KMK-Bildungsstandards Physik,') : line.startsWith('| ' + names[land] + ' |'))
    if (rows.length !== 1) return []
    sourceEvidence = JSON.stringify([sources, rows[0]])
  }
  const { findings, landscapeId, id, profiles, author } = JSON.parse(report) as UpperReview
  const keys = catalog ? ['catalog:physik'] : camera ? cameraCourses : ramp ? preparationKeys(land) : twoVisits ? fullCourseKeys(land) : upperKeys(land)
  const expected = ramp ? [...preparationProfiles] : twoVisits ? lowerLands.flatMap(fullCourseKeys)
    : shared ? shared[1].flatMap(upperKeys) : keys
  const preparation = twoVisits ? [evidence + '/applications/first_diagram.md',
    gym + '/materials/mathematik/motion-coordinates.json', gym + '/materials/physics/motion-reading.json'] : []
  if (!preparation.every(file => inputs.exists(resolve(root, file)))) return []
  const exerciseRevisions = preparation.map(file => digest(inputs.readText(resolve(root, file))))
  if (id !== 'S1.06' || findings.length !== 4 || !isDeepStrictEqual(profiles.map(p => p.key), expected)) return []
  const runs = findings.find(f => f.criterion === 'chat')?.chatRuns
  if (runs?.length !== 2 || !runs.every(run => run.automated === true && run.trace === trace)) return []
  const events = JSON.parse(chat)
  const rampTimeline = land === 'rp' ? 'traffic' : land === 'by' ? 'fieldReturn' : 'field'
  const timeline = ramp ? events[rampTimeline] : catalog ? events.manual : events
  const automatic = catalog ? events.autoPilot : timeline
  if (!Array.isArray(timeline) || !Array.isArray(automatic)) return []
  // Either mathematics course can be selected alongside this Physics profile.
  const viewStage = (key: string) => key.includes('-seki-') ? 'seki-' : key.includes('-sekii-') ? 'sekii-' : ''
  const views = catalog ? [] : [...new Set(keys.map(viewStage))].flatMap(stage =>
    (stage === 'seki-' ? ['seki'] : ['gk', 'lk']).flatMap(level => ['mathematik', 'physik'].flatMap(subject => {
      const prefix = land === 'de' && subject === 'physik' ? 'de-de-gym-' + stage + 'physics-' : 'de-' + land + '-' + stage
      const filename = stage === 'seki-' ? 'de-' + land + '-seki' : prefix + level
      // A single lower physics view in RP can be paired with either mathematics duration.
      const durations = camera && !stage ? ['', '-g8', '-g9']
        : land === 'rp' && stage === 'seki-' && subject === 'mathematik' ? ['-g8', '-g9'] : ['']
      return durations.map(duration => {
        const file = resolve(root, gym, 'composition-views', subject, filename + duration + '.view.json')
        const view: CompositionView | null = inputs.exists(file) ? JSON.parse(inputs.readText(file)) : null
        return { stage, level, subject, duration, view }
      })
    })))
  return profiles.filter(p => keys.includes(p.key)).flatMap(({ key, inputRevision, revisions }) => {
    const profile = unit.projections.find(p => p.key === key)
    if (!profile) return []
    const goals = new Set(profile.goals.filter(g => g.landscapeId !== landscapeId).map(g => g.id))
    const stage = viewStage(key)
    const duration = camera ? key.match(/-g[89](?=[:+])/u)?.[0] ?? '' : ''
    const transfer = [...modelSteps, ...modelTools]
    if (camera || land === 'de') transfer.push('8aff7aac', 'f6b1d812', 'ee7d5f3d', ...motionClaims.map(([prefix]) => prefix))
    if (ramp) transfer.push(land === 'rp' ? 'dfd2628f' : 'd044ffb0')
    if (land === 'de' || estimateLands.includes(land)) transfer.push('f6b1d812', 'b615830a', 'ec183d9d', 'fb45c7a0')
    const places = views.filter(v => v.stage === stage && (!camera || v.duration === duration)
      && (v.subject === 'mathematik' || stage === 'seki-' || key.includes('physics-' + v.level)))
      .map(v => v.view && motionMathPlaces(v.view, goals, v.subject === 'physik' ? transfer : modelTools))
    if (places.some(item => !item)) return []
    return findings.map(({ chatRuns, ...finding }) => {
      const row = { ...finding, landscapeId, id, projectionKeys: [key], inputRevision, author,
        motionRevision: digest(motion),
        ...(finding.criterion === 'path' && { sourcesRevision: digest(sourceEvidence), mathPlaces: places,
          ...(twoVisits && { exerciseRevisions }) }),
        ...(finding.criterion === 'assessment' && { assessmentRevision: digest(assessmentEvidence) }),
        ...(finding.criterion === 'chat' && {
          traceRevision: digest(chat), chatRuns: chatRuns?.map(run => ({ ...run,
            steps: (run.autoPilot ? automatic : timeline).map(event => event.step) })) ?? [],
        }) }
      return { reference, revision: revisions[finding.criterion], row }
    })
  })
}

function individualReviews(root: string, unit: UnitInput, inputs: VerificationInputReader): Review[] {
  return [...lowerLands.flatMap(land => lowerReviews(root, inputs, unit, land)),
    ...upperLands.flatMap(land => upperReviews(root, inputs, unit, land)),
    ...lowerLands.flatMap(land => upperReviews(root, inputs, unit, land, 'two_visits')),
    ...upperLands.filter(land => preparationKeys(land).length).flatMap(land => upperReviews(root, inputs, unit, land, 'ramp')),
    ...upperReviews(root, inputs, unit, 'he', 'camera'),
    ...upperReviews(root, inputs, unit, 'de', 'catalog')]
}

type MotionUpdate = {
  id: string
  landscapeId: string
  author: string
  findings: Record<Exclude<ReviewRow['criterion'], 'transfer'>, Pick<ReviewRow, 'reviewer' | 'outcome' | 'blockers' | 'finding'>>
  closing: {
    taskId: string
    scoringProbe: NonNullable<ReviewRow['scoringProbes']>[number]
    chatRuns: Omit<NonNullable<ReviewRow['chatRuns']>[number], 'steps'>[]
  }
  profiles: Record<string, { inputRevision: string; revisions: Record<Exclude<ReviewRow['criterion'], 'transfer'>, string> }>
}

type MotionPathDelta = {
  profiles: Record<string, { previous: string; current: string }>
  previousPlaces: Record<string, (number | { index: number; ancestry?: string[]; after?: object[] })[]>
  reviewSha256: string
}

function motionPathDelta(root: string, inputs: VerificationInputReader) {
  const folder = resolve(root, evidence, 'math-physics-learning-flow-20261216-path-a-v1')
  const file = resolve(folder, 'motion-paths.actual.json')
  const report = resolve(folder, 'motion-paths.md')
  const text = inputs.exists(file) ? inputs.readText(file) : ''
  if (digest(text) !== '1b2f4b2ecedab5b68d4b3f9653337327f74f0ab03d01d16e960f2ebba4b3edd4') return undefined
  const delta = JSON.parse(text) as MotionPathDelta
  return { ...delta, reviewed: inputs.exists(report) && digest(inputs.readText(report)) === delta.reviewSha256 }
}

// Only the 55 path reviews with a changed preparation order need both editions.
// Check the exact current row first, including its order. Rebuild the previous
// order from the same nodes for the original signature check in motionReviews.
function previousMotionReview(review: Review, delta: ReturnType<typeof motionPathDelta>): Review | undefined {
  if (review.row.criterion !== 'path') return review
  if (!delta) return undefined
  const binding = delta.profiles[review.row.projectionKeys[0]]
  if (!binding) return review
  if (!delta.reviewed || review.revision !== binding.previous || reviewRevision(review) !== binding.current) return undefined
  const row = review.row as ReviewRow & { mathPlaces: { viewId: string; places: object[] }[] }
  const mathPlaces = row.mathPlaces.map(view => {
    const order = delta.previousPlaces[view.viewId]
    if (!order) return view
    const places = order.map(position => {
      if (typeof position === 'number') return view.places[position]
      const { index, ...previous } = position
      return { ...view.places[index], ...previous }
    })
    return { ...view, places }
  })
  const prior = { ...row, mathPlaces }
  return { ...review, row: prior }
}

type MotionCourse = {
  reviewSha256: string
  findings: Record<Exclude<ReviewRow['criterion'], 'transfer'>, string>
  profiles: MotionUpdate['profiles']
  measurementProbes?: ReviewRow['scoringProbes']
  // Index identical previous rows. Only changed placements need their former context.
  contexts: { ancestry: string[]; after: object[] }[]
  previousPlaces: Record<string, (number | { context: number; node: number | object })[]>
  // Revision of a shared exercise file, mapped to the one the path was signed with.
  previousExercises?: Record<string, string>
}

function motionCourse(root: string, inputs: VerificationInputReader, subject: string, pin: string, unit = 'wagenfahrt') {
  const name = evidence + '/kanonischer-kurs-20261217-v1/voraussetzungen/' + subject + '/' + unit
  const reference = name + '.md'
  const file = resolve(root, name + '.actual.json')
  const description = resolve(root, reference)
  if (!inputs.exists(file)) return undefined
  const text = inputs.readText(file)
  if (digest(text) !== pin) return undefined
  const data = JSON.parse(text) as MotionCourse
  const reviewed = inputs.exists(description) && digest(inputs.readText(description)) === data.reviewSha256
  return { ...data, reference, reviewed }
}

type CourseRevision = NonNullable<ReturnType<typeof motionCourse>>

// Replay the signed path in its original edition. The new path review separately
// pins every current placement, including the edges to the neighbouring sections.
function previousCoursePath(observed: Review, course: CourseRevision): Review | undefined {
  if (observed.row.criterion !== 'path') return observed
  const row = observed.row as ReviewRow & { mathPlaces: { viewId: string; places: { node: object }[] }[]; exerciseRevisions?: string[] }
  const mathPlaces = []
  for (const view of row.mathPlaces) {
    const order = course.previousPlaces[view.viewId]
    if (!order) {
      mathPlaces.push(view)
      continue
    }
    const places = []
    for (const entry of order) {
      if (typeof entry === 'number') {
        if (!view.places[entry]) return undefined
        places.push(view.places[entry])
      } else {
        const node = typeof entry.node === 'number' ? view.places[entry.node]?.node : entry.node
        if (!node) return undefined
        places.push({ ...course.contexts[entry.context], node })
      }
    }
    mathPlaces.push({ ...view, places })
  }
  const { previousExercises: exercises } = course
  const prior = { ...row, mathPlaces, ...(exercises && row.exerciseRevisions && {
    exerciseRevisions: row.exerciseRevisions.map(revision => exercises[revision] ?? revision) }) }
  return { ...observed, row: prior }
}

// A passing historical review alone cannot certify a revised course. Keep the
// original rubric and trace checks and require a separately issued receipt for
// each changed profile and each criterion. Never sign a value read at runtime.
function courseReview(previous: Review, observed: Review, course: CourseRevision): Review | undefined {
  const { criterion, projectionKeys: [key] } = previous.row
  const binding = course.profiles[key]
  if (!binding) return previous
  if (!course.reviewed || criterion === 'transfer' || previous.revision !== reviewRevision(previous)) return undefined
  const row = {
    ...previous.row,
    inputRevision: binding.inputRevision,
    previousRevision: previous.revision,
    reviewSha256: course.reviewSha256,
    reviewer: 'Unabhängige KI-Gegenprüfung der Kursänderung',
    finding: course.findings[criterion],
    ...(criterion === 'path' && { placementRevision: reviewRevision(observed) }),
  }
  return { reference: course.reference, row, revision: binding.revisions[criterion] }
}

// The national views now offer these separately scored tasks. The targeted
// coach probes are independent of the two complete motion runs per mode.
function measurementEvidence(root: string, inputs: VerificationInputReader, review: Review,
  course: CourseRevision, limits: boolean): Review | undefined {
  const { row } = review
  if (row.criterion === 'assessment') {
    const probes = course.measurementProbes
      ?.filter(p => p.taskId.startsWith('ee7d5f3d') || p.taskId.startsWith('13f07a51')
        || (limits && p.taskId.startsWith('7837d03e')))
    if (probes?.length !== (limits ? 3 : 2)) return undefined
    return { ...review, row: { ...row, scoringProbes: [...(row.scoringProbes ?? []), ...probes] } }
  }
  if (row.criterion !== 'chat') return review
  const supplementalTraces = []
  const probes = [estimates + '/chat-de-prediction.json', evidence + '/applications/chat-de-camera.json']
  if (limits) probes.push(estimates + '/chat-de-limits.json')
  for (const trace of probes) {
    if (!inputs.exists(resolve(root, trace))) return undefined
    supplementalTraces.push({ trace, revision: digest(inputs.readText(resolve(root, trace))) })
  }
  const extended = { ...row, supplementalTraces }
  return { ...review, row: extended }
}

// The original reports still bind the local placements, individual rubrics and chat exercises.
// The new report covers the change once and pins the resulting projection and all four decisions
// separately for every affected profile. The reader never issues its own approval.
export function motionReviews(root: string, unit: UnitInput, inputs: VerificationInputReader): Review[] {
  const reference = combinedEvidence + '/review.json'
  const trace = evidence + '/applications/chat-motion-closing.json'
  const assessment = combinedEvidence + '/assessment.md'
  if (!inputs.exists(resolve(root, reference))) return []
  const update = JSON.parse(inputs.readText(resolve(root, reference))) as MotionUpdate
  if (update.id !== unit.id || update.closing.taskId !== combinedId
    || !isDeepStrictEqual(new Set(Object.keys(update.profiles)), reviewedKeys)) return []
  const combinedInputs = [assessment, trace].every(file => inputs.exists(resolve(root, file)))
  const report = combinedInputs ? inputs.readText(resolve(root, assessment)) : ''
  const chat = combinedInputs ? inputs.readText(resolve(root, trace)) : ''
  const steps = chat ? (JSON.parse(chat) as { step: string }[]).map(event => event.step) : []
  const current = new Map(unit.projections.map(p => [p.key, p]))
  const bothModes = (runs: Omit<NonNullable<ReviewRow['chatRuns']>[number], 'steps'>[]) =>
    [true, false].every(mode => runs.some(run => run.autoPilot === mode))
  const delta = motionPathDelta(root, inputs)
  const math = motionCourse(root, inputs, 'mathematik', 'f8ca34cae65671569db3ade695b671eb66c5caff539ce9a292fb1a8be3ea173e')
  const physics = motionCourse(root, inputs, 'physik', 'aee3f6242bef6b2be205572358f6a08dbbc9c609e78039eaf9ac69db501e9dee')
  const decks = motionCourse(root, inputs, 'physik', '951d44b62fc5b281dbc8d67841849b6927b7926ec2fa866958764aff17532723', 'wagenfahrt-stapel')
  // Two card texts and the neighbours of one exercise folder changed after all placements above.
  const reading = motionCourse(root, inputs, 'physik', '684d0133d800d24a8435b09d652160d0ba3f9d41cdee6078e74f8d8d6cddac51', 'wagenfahrt-karte')
  // Corrected pictures of goals around the unit, one exercise text and the punctuation of one goal.
  const pictures = motionCourse(root, inputs, 'physik', 'bab2e6538a972fde59f985ba1b1121e402144051fce228bb9ff59c8439dd5faf', 'wagenfahrt-bilder')
  // Reworked goals, prerequisites, pictures and two exercises of grades 5 to 10 that prepare the unit.
  const classes = motionCourse(root, inputs, 'physik', 'ee800e98f59c297ea39d52aca8cd581db92ebc100700a74646c0c7f03331971f', 'wagenfahrt-klassen')
  if (!math || !physics || !reading || !pictures || !classes) return []
  return individualReviews(root, unit, inputs).flatMap(today => {
    const newest = previousCoursePath(today, classes)
    if (!newest) return []
    // Every earlier edition is replayed with the neighbours it was signed with.
    const latest = previousCoursePath(newest, pictures)
    if (!latest) return []
    const observed = previousCoursePath(latest, reading)
    if (!observed) return []
    const intermediate = previousCoursePath(observed, physics)
    if (!intermediate) return []
    const path = previousCoursePath(intermediate, math)
    const previous = path && previousMotionReview(path, delta)
    if (!previous) return []
    const { criterion, projectionKeys, landscapeId } = previous.row
    const key = projectionKeys[0]
    const profile = current.get(key)
    const binding = update.profiles[key]
    if (!profile || !binding || criterion === 'transfer' || previous.revision !== reviewRevision(previous)
      || update.landscapeId !== landscapeId || previous.row.id !== update.id || projectionKeys.length !== 1) return []
    const prior = previous.row
    if (prior.outcome !== 'passed' || prior.blockers.length || !prior.finding.trim() || !prior.reviewer.trim()
      || !prior.author.trim() || prior.author.trim().toLowerCase() === prior.reviewer.trim().toLowerCase()) return []
    const combined = profile.assessments.some(row => row.id === combinedId)
    if (combined && !combinedInputs) return []
    const earlierRuns = prior.chatRuns ?? []
    if (criterion === 'chat' && (!bothModes(earlierRuns) || (combined && !bothModes(update.closing.chatRuns)))) return []
    const finding = update.findings[criterion]
    const row = {
      landscapeId, id: update.id, projectionKeys, inputRevision: binding.inputRevision, author: update.author,
      criterion, ...finding, individualRevision: previous.revision,
      ...(criterion === 'assessment' && {
        scoringProbes: [...(prior.scoringProbes ?? []), ...(combined ? [update.closing.scoringProbe] : [])],
        ...(combined && { assessmentRevision: digest(report) }),
      }),
      ...(criterion === 'chat' && {
        ...(combined && { traceRevision: digest(chat) }),
        chatRuns: [...earlierRuns, ...(combined ? update.closing.chatRuns.map(run => ({ ...run,
          steps: run.trace === trace && run.automated === true ? steps : [] })) : [])],
      }),
    }
    const signed = { reference, revision: binding.revisions[criterion], row }
    const priorCourse = courseReview(signed, intermediate, math)
    if (!priorCourse) return []
    const currentReview = courseReview(priorCourse, observed, physics)
    if (!currentReview) return []
    if (key.startsWith('de-de-gym-')) {
      const extended = measurementEvidence(root, inputs, currentReview, physics, key.includes('physics-lk'))
      // Verify the complete previous review, including the individual card traces,
      // before binding the revised deck placements to the same learning path.
      if (!extended || !decks?.profiles[key]) return []
      const placed = courseReview(extended, observed, decks)
      const answered = placed && courseReview(placed, latest, reading)
      const drawn = answered && courseReview(answered, newest, pictures)
      const prepared = drawn && courseReview(drawn, today, classes)
      return prepared ? [prepared] : []
    }
    const answered = courseReview(currentReview, latest, reading)
    const drawn = answered && courseReview(answered, newest, pictures)
    const prepared = drawn && courseReview(drawn, today, classes)
    return prepared ? [prepared] : []
  })
}

export function learningFlowInput(root: string, inputs: VerificationInputReader, subject: Subject,
  catalog: SkillLandscape, all: SkillLandscape[], m7: boolean): LearningFlowInput {
  const units = expectedUnits(inputs.readText(resolve(root, dossier)), subject, catalog)
  const actual = subject === 'physik' ? [motion(root, inputs, catalog, new UnitGraph(all.map(({ landscapeId, goals }) => ({ landscapeId, goals }))),
    units.find(unit => unit.id === 'S1.06')!)] : []
  // Still missing the canonical cuts and an independently enumerated set of Abitur routes.
  return { landscapeId: catalog.landscapeId, m7, expected: { unitsComplete: false, pathsComplete: false, units, paths: [] },
    actual: { units: actual, paths: [] }, reviews: subject === 'physik' ? motionReviews(root, actual[0], inputs) : [] }
}

/** Report a reviewed idea once. Only the explicit goal/task pairs have a one-idea review.
 * An accepted example earns no credit for any other placement, year or course. */
export function learningFlowReport(input: LearningFlowInput) {
  const report = evaluateLearningFlowQuality(input)
  const unit = input.actual.units.find(u => u.id === 'S1.06')
  const result = report.units.find(u => u.id === unit?.id)
  if (!unit || !result) return report
  const plan = input.expected.units.find(u => u.id === unit.id)!
  const choices = new Map(plan.projections.map(p => [p.key, p.offeringIds]))
  const complete = (exercise?: MapPracticeExercise) => exercise
    && [exercise.title, exercise.prompt, exercise.hint, exercise.solution].every(text => typeof text === 'string' && text.trim())
  const practice = new Map(unit.projections.map(p => {
    const local = p.materials.filter((m): m is MapPracticeMaterial => 'unit' in m && 'exercises' in m)
    const shared = p.materials.filter((m): m is GoalExercise => 'landscapeId' in m && 'goalId' in m)
    const viewIds = p.key.split(':')[0].split('+')
    const ids = p.requiredGoalIds.filter(id => {
      const row = p.goals.find(g => g.id === id)
      if (!row || typeof row.landscapeId !== 'string') return false
      const landscapeId = row.landscapeId
      const goal = convertLearningGoal(row as unknown as LearningGoal, { landscapeId })
      const paths = practiceScopes(p.placements as MotionPlace[], id)
      const byScope = (scope: string) => local.find(materialAt(viewIds, landscapeId, scope))
      return paths.length && paths.every(path => (['de', 'en'] as const).every(language =>
        complete(findUnitPracticeExercise(goal, path, byScope, language, shared))))
    })
    return [p.key, ids] as const
  }))
  for (const p of result.projections) {
    p.offeringIds = choices.get(p.key) ?? []
    p.practiceGoalIds = practice.get(p.key) ?? []
  }
  const offered = new Set(result.projections.filter(p => p.accepted && p.offeringIds?.length).map(p => p.key))
  const profiles = unit.projections.filter(p => offered.has(p.key))
    .sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0)
  result.reviewedBlocks = [...motionClaims, ...estimateClaims].flatMap(([taskPrefix, goalPrefix]) => {
    for (const p of profiles) {
      const goal = p.goals.find(g => g.id.startsWith(goalPrefix))
      if (!goal || typeof goal.title !== 'string' || !goal.title.trim() || p.preparationIds.includes(goal.id)) continue
      const task = p.assessments.find(t => t.id.startsWith(taskPrefix)
        && isDeepStrictEqual(t.demonstratedGoalIds, [goal.id]))
      if (!task) continue
      const own = p.placements.some(part => 'own' in part && Array.isArray(part.own)
        && part.own.includes(goal.id) && part.own.includes(task.id))
      if (own && practice.get(p.key)?.includes(goal.id)
        && p.cards.some(card => isDeepStrictEqual(card.originGoalIds, [goal.id]))) {
        return [{ goalId: goal.id, title: goal.title, taskId: task.id, projectionKey: p.key }]
      }
    }
    return []
  })
  return report
}

export function learningFlowStatus(...args: Parameters<typeof learningFlowInput>) {
  return learningFlowReport(learningFlowInput(...args))
}
