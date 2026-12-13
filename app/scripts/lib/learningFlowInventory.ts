// SPDX-License-Identifier: Apache-2.0
import { realpathSync } from 'node:fs'
import { isAbsolute, resolve, sep } from 'node:path'
import type { SkillLandscape } from '../../src/landscapeTypes'
import { UnitGraph } from './learningUnitContracts'
import { evaluateLearningFlowQuality, type ExpectedUnit, type LearningFlowInput,
  type ProjectionInput, type TaskRow, type UnitInput } from './learningFlowQuality'
import { readUnitMapMaterials } from './unitLearningMaterialCatalog'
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
  for (const entry of manifest.materials) {
    if (typeof entry !== 'string' || !entry || isAbsolute(entry)) throw new Error('Invalid material path')
    const source = realpathSync(resolve(root, entry))
    if (!source.startsWith(root + sep)) throw new Error('Unit material outside curriculum')
    inputs.readText(source)
  }
  return readUnitMapMaterials(root)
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
    .map(name => JSON.parse(inputs.readText(resolve(dir, name))) as {
      viewId: string; landscapeId: string; scope: { jurisdiction?: string; courseProfile?: string }
    })
  const { landscapeId } = catalog
  const scopes = new Map(views.map(view => [view.viewId, view.scope]))
  const materials = verifiedMaterials(resolve(root, 'curricula'), inputs)
  const check = checkViewLearningUnits(views, new Map([[landscapeId, catalog]]), graph, undefined, {
    materials, catalogs: [{ subject: 'physik', landscape: catalog }],
  })
  type Deck = { deckId: string; landscapeId: string; cards: ProjectionInput['cards'] }
  const deck = (language: 'de' | 'en'): Deck => JSON.parse(inputs.readText(resolve(root, gym,
    `memory-decks/de_gymnasium_physics_flashcards_mechanics_ephase.${language}.json`)))
  const german = deck('de')
  const english = deck('en')
  // The deck keeps its source landscape ID. The canonical catalog binds it via the deck tag.
  const bindings = catalog.goals.filter(g => g.tags?.includes('srs-deck:' + german.deckId))
  if (bindings.length !== 1 || german.deckId !== english.deckId || german.landscapeId !== english.landscapeId) {
    throw new Error('Different mechanics decks in the two languages')
  }
  const translated = german.cards.filter(card => card.originGoalIds?.some(id => plan.goalIds.includes(id))).map(card => {
    const matches = english.cards.filter(other => other.id === card.id)
    const en = matches[0]
    if (matches.length !== 1 || !en.front?.trim() || !en.back?.trim()
      || JSON.stringify(en.originGoalIds?.toSorted()) !== JSON.stringify(card.originGoalIds.toSorted())) {
      throw new Error(`Missing or inconsistent mechanics card translation: ${card.id}`)
    }
    return { ...card, deckId: german.deckId, deckGoalId: bindings[0].id, en }
  })
  const candidates = ['cd182a3c', 'ee7d5f3d'].map(prefix => fullId(catalog, prefix))
  const projections: ProjectionInput[] = []
  for (const { label: key, viewIds, projection } of check.configurations) {
    const catalogOnly = check.catalogs.some(c => c.label === key)
    const scope = scopes.get(viewIds[0])
    if (!catalogOnly && !scope) throw new Error(`Unresolved scope ${key}`)
    const jurisdiction = scope?.jurisdiction ?? 'DE'
    const regular = new Set(projection.targetOrder ?? [...projection.units.flatMap(u =>
      u.ownGoalIds.filter(id => !u.preparationGoalIds.includes(id))), ...projection.goalIdsOutsideUnits])
    const preparation = new Set(projection.units.flatMap(u => u.preparationGoalIds))
    const requiredGoalIds = plan.goalIds.filter(id => regular.has(id) || preparation.has(id))
    if (!requiredGoalIds.length) continue
    const expected = { key, jurisdiction, requiredGoalIds }
    plan.projections.push(expected)
    const preparationIds = requiredGoalIds.filter(id => !regular.has(id))
    const tasks = candidates.filter(id => regular.has(id))
    const selected = new Set([...requiredGoalIds, ...tasks])
    const placements = projection.units.map(u => ({
      id: u.id, ancestry: u.ancestry, after: u.after ?? [], opening: u.openingGoalId ?? null,
      own: u.ownGoalIds.filter(id => selected.has(id)),
      prepared: u.preparationGoalIds.filter(id => selected.has(id)),
      closing: (u.closingTaskIds ?? []).filter(id => selected.has(id)),
    })).filter(u => u.own.length || u.prepared.length || u.closing.length)
    const keys = new Set<string>()
    for (const id of [...selected, ...placements.map(u => u.opening)]) {
      if (!id) continue
      const goal = graph.resolve(id, landscapeId)
      keys.add(goal)
      for (const dependency of graph.reach(goal)) keys.add(dependency)
    }
    const goals = [...keys].sort().map(key => {
      const row = graph.goal(key)
      return { ...row, requires: row.requires ?? [], landscapeId: graph.landscapeId(key) }
    })
    // Neither the measurement nor the red-line task attests the entire promise.
    // Leave performance claims empty until the independent task review supplies them.
    const assessments = tasks.map((id): TaskRow => {
      const row = catalog.goals.find(g => g.id === id)
      if (!row?.examData) throw new Error(`Missing exam data for ${id}`)
      return { ...row, examData: { ...row.examData, reviewStatus: row.examData.reviewStatus ?? '' },
        performanceIds: [], demonstratedGoalIds: [] }
    })
    const cards = translated.filter(c => c.originGoalIds?.some(id => requiredGoalIds.includes(id)))
    const localMaterials = materials.filter(m => m.unit.landscapeId === landscapeId
      && placements.some(u => u.id === m.unit.compositionNodeId)
      && m.unit.viewIds.some(id => viewIds.includes(id)))
    projections.push({ ...expected, preparationIds, goals, assessments, cards,
      // The map adapter adds undefined optional fields for bindings absent in source JSON.
      materials: JSON.parse(JSON.stringify(localMaterials)),
      placements, demand: catalogOnly ? 'catalog' : viewIds.map(id => scopes.get(id)?.courseProfile ?? 'common').join('+'),
      blockers: [
        ...(!placements.length ? ['missing-learning-place'] : []),
        ...(assessments.some(row => row.examData.reviewStatus !== 'released') ? ['unreleased-task'] : []),
        ...(requiredGoalIds.some(id => regular.has(id) && !assessments.some(t => t.demonstratedGoalIds.includes(id)))
          ? ['unconfirmed-performance'] : []),
      ] })
  }
  return { id: plan.id, goalIds: [...plan.goalIds],
    promise: 'Messwerte auswerten, Momentan- und Durchschnittsgeschwindigkeit unterscheiden und bei Richtungswechsel Ortsänderung und Strecke aus Flächen begründen.',
    projections }
}

export function learningFlowInput(root: string, inputs: VerificationInputReader, subject: Subject,
  catalog: SkillLandscape, all: SkillLandscape[], m7: boolean): LearningFlowInput {
  const units = expectedUnits(inputs.readText(resolve(root, dossier)), subject, catalog)
  const actual = subject === 'physik' ? [motion(root, inputs, catalog, new UnitGraph(all.map(({ landscapeId, goals }) => ({ landscapeId, goals }))),
    units.find(unit => unit.id === 'S1.06')!)] : []
  // Still missing the canonical cuts and an independently enumerated set of Abitur routes.
  return { landscapeId: catalog.landscapeId, m7, expected: { unitsComplete: false, pathsComplete: false, units, paths: [] },
    actual: { units: actual, paths: [] }, reviews: [] }
}

export function learningFlowStatus(...args: Parameters<typeof learningFlowInput>) {
  return evaluateLearningFlowQuality(learningFlowInput(...args))
}
