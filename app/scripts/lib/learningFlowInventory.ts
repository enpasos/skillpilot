// SPDX-License-Identifier: Apache-2.0
import { realpathSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { basename, dirname, isAbsolute, resolve, sep } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import type { LearningGoal, SkillLandscape } from '../../src/landscapeTypes'
import type { CompositionView, CompositionViewNode } from '../../src/utils/authoring/compositionViewAuthoring'
import { viewUnitPreparationPlacements } from '../../src/utils/authoring/compositionViewLearningUnits'
import { UnitGraph } from './learningUnitContracts'
import { evaluateLearningFlowQuality, type ExpectedUnit, type LearningFlowInput,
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
  addMeasurementTasks(root, inputs, catalog, rows)
  return rows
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
      && source === entry.sourceArtifact.sha256 && exercise === entry.exercise.sha256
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

function motionCards(root: string, inputs: VerificationInputReader, catalog: SkillLandscape, plan: ExpectedUnit, name: string) {
  type Deck = { deckId: string; landscapeId: string; cards: ProjectionInput['cards'] }
  const deck = (language: 'de' | 'en'): Deck => {
    const file = `de_gymnasium_physics_flashcards_${name}.${language}.json`
    const selected = (path: string) => {
      const { deckId, landscapeId, cards } = JSON.parse(inputs.readText(path)) as Deck
      return { deckId, landscapeId, cards: cards.filter(c => c.originGoalIds?.some(id => plan.goalIds.includes(id))) }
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
    motionCards(root, inputs, catalog, plan, name))
  const candidates = motionTasks(root, inputs, catalog)
  const opening = fullId(catalog, 'd848a3f7')
  const acceleration = fullId(catalog, 'e4b38061')
  const prediction = fullId(catalog, 'ec183d9d')
  const limits = fullId(catalog, 'fb45c7a0')
  const rounding = fullId(catalog, 'b615830a')
  const uncertainty = fullId(catalog, 'f6b1d812')
  const earlyOpening = fullId(catalog, '156708d0')
  const measurement = fullId(catalog, 'ce431132')
  const cartId = fullId(catalog, 'ee7d5f3d')
  const cart = catalog.goals.find(g => g.id === cartId)!
  if (!cart.examData) throw new Error('Missing E.1 cart task')
  candidates.set(cart.id, { ...cart, examData: { ...cart.examData, reviewStatus: cart.examData.reviewStatus ?? '' },
    performanceIds: [], demonstratedGoalIds: [] })
  // The map omits assessment contracts. Bind only the cart part of E.1 when its actual view uses it.
  const e1 = JSON.parse(inputs.readText(resolve(root, gym, 'materials/physics/he-e1-motion-practice.json'))).unit
  const contract = e1.assessmentContract as { revision: string; viewIds: string[]; parts: { goalId: string }[] }
  const cartParts = contract.parts.filter(p => p.goalId === cart.id)
  if (cartParts.length !== 1) throw new Error('Missing or ambiguous E.1 cart part')
  plan.projections.push({ key: stLower, jurisdiction: 'DE-ST',
    requiredGoalIds: ['ce431132', '971beafa', '1e459a1b', 'bf8517a9'].map(id => fullId(catalog, id)) })
  for (const land of upperLands) {
    const expectedAtoms = ['ce431132', '971beafa', '1e459a1b', 'bf8517a9']
    if (estimateLands.includes(land)) expectedAtoms.push('ec183d9d')
    if (land === 'hb') expectedAtoms.push('fb45c7a0')
    for (const key of upperKeys(land)) plan.projections.push({ key, jurisdiction: 'DE-' + land.toUpperCase(),
      requiredGoalIds: expectedAtoms.map(id => fullId(catalog, id)) })
  }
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
    const expected = { key, jurisdiction, requiredGoalIds: [...requiredGoalIds] }
    if (!reviewedKeys.has(key)) plan.projections.push(expected)
    const preparationIds = requiredGoalIds.filter(id => !regular.has(id))
    const mandatory = requiredGoalIds.filter(id => regular.has(id))
    const assessments = [...candidates.values()].filter(task => regular.has(task.id))
      .map(row => localGoal(row, jurisdiction))
    const selected = new Set([...requiredGoalIds, ...assessments.map(t => t.id)])
    // The upper-course review follows the transfer to acceleration. Bind its placement
    // and prerequisites without adding it to this unit's required or assessed goals.
    if (upperProfiles.has(key) && regular.has(acceleration)) selected.add(acceleration)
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
        && (u.opening === opening || u.opening === earlyOpening)))
    const keys = new Set<string>()
    for (const id of [...selected, ...placements.map(u => u.opening)]) {
      if (!id) continue
      const goal = graph.resolve(id, landscapeId)
      keys.add(goal)
      for (const dependency of graph.reach(goal)) keys.add(dependency)
    }
    const goals = [...keys].sort().map(key => {
      const row = localGoal(graph.goal(key), jurisdiction)
      return { ...row, requires: row.requires ?? [], landscapeId: graph.landscapeId(key) }
    })
    // SrsCardScope reserves the geometric tangent for the full extension.
    // Other preparations can still have a counted origin in the learning basis.
    const cards = offeredCards.filter(c => c.originGoalIds.some(id => requiredGoalIds.includes(id))
      && (c.id !== 'physics_e1_secant_tangent' || c.originGoalIds.every(id => mandatory.includes(id))))
    const localMaterials = materials.filter(m => m.unit.landscapeId === landscapeId
      && placements.some(u => u.id === m.unit.compositionNodeId)
      && m.unit.viewIds.some(id => viewIds.includes(id)))
      .map(m => ({ ...m, unit: { ...m.unit, viewIds: m.unit.viewIds.filter(id => viewIds.includes(id)) } }))
    // The Coach uses a shared exercise only when the local material has none for this goal.
    const practice = shared.filter(ex => ex.landscapeId === landscapeId && requiredGoalIds.includes(ex.goalId)
      && !localMaterials.some(m => m.exercises?.some(e => e.goalId === ex.goalId)))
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
    projections.push({ ...expected, requiredGoalIds, preparationIds, goals, assessments, cards,
      ...(extensions.length ? { extensions } : {}),
      // The map adapter adds undefined optional fields for bindings absent in source JSON.
      materials: JSON.parse(JSON.stringify([...localMaterials, ...practice, ...cartContract])),
      placements, demand,
      blockers: [
        ...([...selected].some(id => !placements.some(u => u.own.includes(id) || u.prepared.includes(id)))
          ? ['missing-learning-place'] : []),
        ...(missingOpening ? ['missing-opening'] : []),
        ...(mandatory.some(id => !cards.some(c => c.originGoalIds.includes(id))) ? ['missing-practice-cards'] : []),
        ...(cards.some(c => c.originGoalIds.every(id => preparationIds.includes(id))) ? ['check-preparation-card'] : []),
        ...(cartContract.length && !regular.has(cart.id) ? ['missing-cart-task'] : []),
        ...(assessments.some(t => t.id === cart.id) ? ['unconfirmed-cart-performance'] : []),
        ...(assessments.some(row => row.examData.reviewStatus !== 'released') ? ['unreleased-task'] : []),
        ...(mandatory.some(id => !assessments.some(t => t.demonstratedGoalIds.includes(id)))
          ? ['unconfirmed-performance'] : []),
      ] })
  }
  return { id: plan.id, goalIds: [...plan.goalIds],
    promise: 'Eine Bewegung messen, Gleichförmigkeit prüfen und nach der Umkehr Ortsänderung und Strecke aus Flächen begründen. Die Erweiterung vergleicht mittlere und momentane Geschwindigkeit.',
    projections }
}

// Independent of discovery. A missing view or dropped requirement must stay visible as a gap.
// All other observed configurations are provisional until checked against their own curriculum.
const stLower = 'de-st-gym-seki-physics:absent+basis+maximum'
const estimateLands = ['ni', 'nw', 'hb']
const upperLands = ['bb', 'st', ...estimateLands]
function upperKeys(land: string) {
  const view = 'de-' + land + '-gym-sekii-physics-'
  return [view + 'gk', view + 'lk', view + 'gk+' + view + 'lk'].map(ids => ids + ':absent+basis+maximum')
}
const upperProfiles = new Set(upperLands.flatMap(upperKeys))
const reviewedKeys = new Set([stLower, ...upperProfiles])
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
function lowerReviews(root: string, inputs: VerificationInputReader, unit: UnitInput): Review[] {
  const profile = unit.projections.find(p => p.key === stLower)
  if (!profile) return []
  const reference = stMotion + '/review-seki.json'
  const trace = stMotion + '/chat-seki.json'
  const files = [reference, evidence + '/applications/motion_st.md', evidence + '/applications/axes_st.md', trace,
    ...['mathematik', 'physik'].map(subject => gym + '/composition-views/' + subject + '/de-st-seki.view.json')]
  if (!files.every(file => inputs.exists(resolve(root, file)))) return []
  const [report, motion, axes, chat, math, physics] = files.map(file => inputs.readText(resolve(root, file)))
  const { findings, landscapeId, id, projectionKeys, inputRevision, author } = JSON.parse(report) as MotionReview
  if (id !== 'S1.06' || !isDeepStrictEqual(projectionKeys, [stLower]) || findings.length !== 4) return []
  const goals = new Set(profile.goals.filter(g => g.landscapeId !== landscapeId).map(g => g.id))
  // The earlier review also follows the later use of functions for acceleration.
  const view: CompositionView = JSON.parse(math)
  const runs = findings.find(f => f.criterion === 'chat')?.chatRuns
  if (runs?.length !== 2 || !runs.every(run => run.automated === true)) return []
  const steps = (JSON.parse(chat) as { step: string }[]).map(event => event.step)
  return findings.map(({ revision, chatRuns, ...finding }) => {
    const row = { ...finding, landscapeId, id, projectionKeys, inputRevision, author, motionRevision: digest(motion),
      ...(finding.criterion === 'path' && { axesRevision: digest(axes), mathPlaces: [
        motionMathPlaces(view, goals, ['71cec9fb', '09f47964', 'c65ecabf']), motionMathPlaces(JSON.parse(physics), goals),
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
function upperReviews(root: string, inputs: VerificationInputReader, unit: UnitInput, land: string): Review[] {
  const upperMotion = estimateLands.includes(land) ? estimates : evidence + '/math-physics-learning-flow-20261214-upper-motion-v1'
  const reference = upperMotion + '/review-' + land + '.json'
  const traceKey = land === 'ni' || land === 'nw' ? 'ni-nw' : land
  const trace = upperMotion + '/chat-' + traceKey + '.json'
  const files = [reference, evidence + '/applications/upper_' + land + '.md', trace,
    upperMotion + '/assessment.md', upperMotion + '/sources.md']
  if (!files.every(file => inputs.exists(resolve(root, file)))) return []
  const [report, motion, chat, assessment, sources] = files.map(file => inputs.readText(resolve(root, file)))
  const { findings, landscapeId, id, profiles, author } = JSON.parse(report) as UpperReview
  const keys = upperKeys(land)
  if (id !== 'S1.06' || findings.length !== 4 || !isDeepStrictEqual(profiles.map(p => p.key), keys)) return []
  const runs = findings.find(f => f.criterion === 'chat')?.chatRuns
  if (runs?.length !== 2 || !runs.every(run => run.automated === true && run.trace === trace)) return []
  const steps = (JSON.parse(chat) as { step: string }[]).map(event => event.step)
  // Either mathematics course can be selected alongside this Physics profile.
  const views = ['gk', 'lk'].flatMap(level => ['mathematik', 'physik'].map(subject => {
    const file = resolve(root, gym, 'composition-views', subject, 'de-' + land + '-sekii-' + level + '.view.json')
    const view: CompositionView | null = inputs.exists(file) ? JSON.parse(inputs.readText(file)) : null
    return { level, subject, view }
  }))
  return profiles.flatMap(({ key, inputRevision, revisions }) => {
    const profile = unit.projections.find(p => p.key === key)
    if (!profile) return []
    const goals = new Set(profile.goals.filter(g => g.landscapeId !== landscapeId).map(g => g.id))
    const places = views.filter(v => v.subject === 'mathematik' || key.includes('physics-' + v.level))
      .map(v => v.view && motionMathPlaces(v.view, goals, v.subject === 'physik' && estimateLands.includes(land)
        ? ['f6b1d812', 'b615830a', 'ec183d9d', 'fb45c7a0'] : []))
    if (places.some(item => !item)) return []
    return findings.map(({ chatRuns, ...finding }) => {
      const row = { ...finding, landscapeId, id, projectionKeys: [key], inputRevision, author,
        motionRevision: digest(motion),
        ...(finding.criterion === 'path' && { sourcesRevision: digest(sources), mathPlaces: places }),
        ...(finding.criterion === 'assessment' && { assessmentRevision: digest(assessment) }),
        ...(finding.criterion === 'chat' && {
          traceRevision: digest(chat), chatRuns: chatRuns?.map(run => ({ ...run, steps })) ?? [],
        }) }
      return { reference, revision: revisions[finding.criterion], row }
    })
  })
}

export function motionReviews(root: string, unit: UnitInput, inputs: VerificationInputReader): Review[] {
  return [...lowerReviews(root, inputs, unit), ...upperLands.flatMap(land => upperReviews(root, inputs, unit, land))]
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

export function learningFlowStatus(...args: Parameters<typeof learningFlowInput>) {
  return evaluateLearningFlowQuality(learningFlowInput(...args))
}
