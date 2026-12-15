import { readFileSync, realpathSync } from 'node:fs'
import path from 'node:path'
import type { GoalExercise, MapPracticeMaterial } from '../../src/components/learningUnitMap/types'

function readMaterial(root: string, entry: unknown) {
  if (typeof entry !== 'string' || !entry || path.isAbsolute(entry)) throw new Error('Expected a relative unit material path')
  const source = realpathSync(path.join(root, entry))
  if (!source.startsWith(root + path.sep)) throw new Error('Unit material outside curriculum')
  return JSON.parse(readFileSync(source, 'utf8'))
}

/** Optional exercises follow an existing goal wherever it is taught. Never create a placement. */
export function readGoalExercises(curriculaRoot: string): GoalExercise[] {
  const root = realpathSync(curriculaRoot)
  const catalog = JSON.parse(readFileSync(path.join(root, 'unit-learning-materials.json'), 'utf8'))
  if (catalog.schemaVersion !== 1 || (catalog.goalExercises !== undefined && !Array.isArray(catalog.goalExercises))) {
    throw new Error('Invalid goal exercise catalog')
  }
  const seen = new Set<string>()
  const results: GoalExercise[] = []
  const add = (landscapeId: string, { goalId, de, en }: Omit<GoalExercise, 'landscapeId'>) => {
    const key = JSON.stringify([landscapeId, goalId])
    if (!landscapeId?.trim() || !goalId?.trim() || !de || !en || seen.has(key)) {
      throw new Error('Missing or duplicate goal exercise ' + key)
    }
    seen.add(key)
    results.push({ landscapeId, goalId, de, en })
  }
  for (const entry of catalog.goalExercises ?? []) {
    const data = readMaterial(root, entry)
    const { landscapeId, exercises } = data
    if (data.schemaVersion !== 1 || Object.keys(data).length !== 3 || !landscapeId?.trim()
      || !Array.isArray(exercises) || !exercises.length) throw new Error('Invalid goal exercises in ' + entry)
    for (const exercise of exercises) add(landscapeId, exercise)
  }
  // Reuse only explicitly selected exercises. An introduction, a planning
  // release or a required learning activity never travels with an exercise.
  const grants = catalog.sharedUnitExercises
  if (grants === undefined) return results
  if (!Array.isArray(grants) || !Array.isArray(catalog.materials)) throw new Error('Invalid shared unit exercises')
  const sources = new Set<string>()
  for (const grant of grants) {
    const { material, goalIds } = grant ?? {}
    if (typeof material !== 'string' || !material.trim() || Object.keys(grant).length !== 2
      || catalog.materials.filter((entry: unknown) => entry === material).length !== 1
      || sources.has(material) || !Array.isArray(goalIds) || !goalIds.length) {
      throw new Error('Invalid shared unit exercise source ' + material)
    }
    sources.add(material)
    const source: MapPracticeMaterial = readMaterial(root, material)
    for (const id of goalIds) {
      const matches = source.exercises.filter(row => row.goalId === id)
      if (matches.length !== 1 || matches[0].requiredForRegularLearning) {
        throw new Error('Expected a unique optional exercise for ' + id)
      }
      add(source.unit.landscapeId, matches[0])
    }
  }
  return results
}

/** Only declared learning material is bundled. Unit assessment receipts are resolved by the backend. */
export function readUnitMapMaterials(curriculaRoot: string): MapPracticeMaterial[] {
  const root = realpathSync(curriculaRoot)
  const catalog = JSON.parse(readFileSync(path.join(root, 'unit-learning-materials.json'), 'utf8'))
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.materials)) throw new Error('Invalid unit learning material catalog')
  const locations = new Map<string, boolean>()
  const merged: [string, string, string][] = []
  const materials = catalog.materials.map((entry: unknown) => {
    const material = readMaterial(root, entry)
    if (Object.hasOwn(material, 'schemaVersion') && ![1, 2, 3, 4].includes(material.schemaVersion)) {
      throw new Error('Unsupported unit learning material version in ' + entry)
    }
    const { unit, intro, guidedStudyOrder, studyRecommendations, individualAssessmentOffers, exercises = [] } = material
    const { landscapeId, compositionNodeId, viewIds, flashcardGoalId, assessmentGoalId, orientationGoalId } = unit
    if (Object.hasOwn(unit, 'additionalPlacements')) {
      const extra = unit.additionalPlacements
      if (material.schemaVersion !== 1 || Object.keys(unit).length !== 4 || viewIds.length !== 1
        || !extra || typeof extra !== 'object' || Array.isArray(extra) || !Object.keys(extra).length
        || Object.hasOwn(extra, viewIds[0])) throw new Error('Invalid v1 material placements in ' + entry)
      const views = new Set<string>([...viewIds, ...Object.keys(extra)])
      for (const id of views) {
        if (!id.startsWith('merged:')) continue
        const pair = id.slice(7).split('+')
        if (pair.length !== 2 || pair[0] >= pair[1] || !pair.every(v => views.has(v))) {
          throw new Error('Expected two sorted source placements for ' + id + ' in ' + entry)
        }
      }
    }
    const add = (view: string, node: string) => {
      const key = JSON.stringify([landscapeId, view, node])
      if (locations.has(key)) throw new Error('Duplicate unit material at ' + key)
      locations.set(key, !unit.additionalPlacements)
      if (unit.additionalPlacements && view.startsWith('merged:')) merged.push([landscapeId, view, node])
    }
    for (const view of viewIds) add(view, compositionNodeId)
    for (const [view, node] of Object.entries(unit.additionalPlacements ?? {})) {
      if (typeof node !== 'string' || !node.trim()) throw new Error('Missing material location in ' + entry)
      add(view, node)
    }
    return { unit: { landscapeId, compositionNodeId, viewIds, flashcardGoalId, assessmentGoalId,
      ...(unit.additionalPlacements && { additionalPlacements: unit.additionalPlacements }),
      ...(orientationGoalId ? { orientationGoalId } : {}) }, intro, exercises, ...(guidedStudyOrder && { guidedStudyOrder }),
      ...(studyRecommendations && { studyRecommendations }), ...(individualAssessmentOffers && { individualAssessmentOffers }) }
  })
  for (const [landscape, view, node] of merged) {
    if (view.slice(7).split('+').every(source => locations.get(JSON.stringify([landscape, source, node])))) {
      throw new Error('Overlapping merged material at ' + view + '/' + node)
    }
  }
  return materials
}
