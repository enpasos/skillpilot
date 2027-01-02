import type { ClassSession } from '../trainerTypes'
import { CANONICAL_GYMNASIUM_ROOT_ID } from './curriculumDisplay'
import { curriculumParts } from './curriculumParts'
import { buildExistingLearnerClassSession, fetchExistingLearnerProfile, parseExistingLearnerPersonalConfig, resolveExistingLearnerRootLandscapeId, type ExistingLearnerProfile } from './existingLearnerClass'
import type { LabelLanguage } from './filterLabels'
import { fetchLandscapeClosureEntries } from './landscapeClosure'

/** Reads the subjects of somebody with an own SkillPilot ID. Nothing changes for the ID. `known` is the course as this browser has it. */
export async function readLinkedLearner(id: string, language: LabelLanguage, known?: ClassSession, signal?: AbortSignal): Promise<ExistingLearnerProfile> {
  const profile = await fetchExistingLearnerProfile(id, signal), root = profile.selectedCurriculum ?? ''
  if (profile.personalCurriculum || root === CANONICAL_GYMNASIUM_ROOT_ID) return profile
  // A curriculum without a choice leaves nothing to store. Its learner learns all of it.
  const parts = known?.rootLandscapeId === root ? Object.keys(known.personalConfig ?? {})
    : [root, ...curriculumParts(root, await fetchLandscapeClosureEntries(root, language, signal)).map(({ meta }) => meta.landscapeId)]
  return { ...profile, personalCurriculum: JSON.stringify(Object.fromEntries(parts.map(part => [part, { selected: true }]))) }
}

/** The course for it. The subject that was open stays open when the learner still has it. */
export function linkedCourse(profile: ExistingLearnerProfile, { alias, title, known }: { alias: string; title: string; known?: ClassSession }): ClassSession {
  if (!profile.personalCurriculum) throw new Error('missing-personalized-subjects')
  const rootLandscapeId = resolveExistingLearnerRootLandscapeId({ profile, personalConfig: parseExistingLearnerPersonalConfig(profile.personalCurriculum), existingRootLandscapeId: known?.rootLandscapeId, fallbackRootLandscapeId: profile.selectedCurriculum })
  return buildExistingLearnerClassSession({ className: title, learnerAlias: alias, profile, landscapes: [], rootLandscapeId, existing: known })
}
