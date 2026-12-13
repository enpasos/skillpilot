import { realpathSync } from 'node:fs'
import path from 'node:path'
import { liveVerificationInputs, type VerificationInputReader } from './verificationInputSnapshot'
import type { MapPracticeMaterial } from '../../src/components/learningUnitMap/types'

/** Only declared learning material is bundled. Unit assessment receipts are resolved by the backend. */
export function readUnitMapMaterials(curriculaRoot: string, inputs: VerificationInputReader = liveVerificationInputs): MapPracticeMaterial[] {
  const root = realpathSync(curriculaRoot)
  const catalog = JSON.parse(inputs.readText(path.join(root, 'unit-learning-materials.json')))
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.materials)) throw new Error('Invalid unit learning material catalog')
  return catalog.materials.map((entry: unknown) => {
    if (typeof entry !== 'string' || !entry || path.isAbsolute(entry)) throw new Error('Expected a relative unit material path')
    const source = realpathSync(path.join(root, entry))
    if (!source.startsWith(root + path.sep)) throw new Error('Unit material outside curriculum')
    const material = JSON.parse(inputs.readText(source))
    if (Object.hasOwn(material, 'schemaVersion') && ![1, 2, 3, 4].includes(material.schemaVersion)) {
      throw new Error('Unsupported unit learning material version in ' + entry)
    }
    const { unit, intro, guidedStudyOrder, studyRecommendations, individualAssessmentOffers, exercises = [] } = material
    const { landscapeId, compositionNodeId, viewIds, flashcardGoalId, assessmentGoalId, orientationGoalId } = unit
    return { unit: { landscapeId, compositionNodeId, viewIds, flashcardGoalId, assessmentGoalId,
      ...(orientationGoalId ? { orientationGoalId } : {}) }, intro, exercises, ...(guidedStudyOrder && { guidedStudyOrder }),
      ...(studyRecommendations && { studyRecommendations }), ...(individualAssessmentOffers && { individualAssessmentOffers }) }
  })
}
