import type { ClassSession } from '../trainerTypes'
import { nextWishStep, onStored, wishOf, type CourseWish } from './courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID } from './curriculumDisplay'
import { getOfferedGymnasiumDurationModels, getOfferedGymnasiumStages, normalizeDurationModel, type CurriculumOfferingSource } from './durationModel'
import { getExistingLearnerSubjectIds, isExistingLearnerClassSession } from './existingLearnerClass'
import { KNOWN_JURISDICTIONS, normalizeJurisdictionCode } from './jurisdictionMetadata'
import { applyPersonalizationOption, requestPersonalizationPlan, rewindPersonalization } from './personalCurriculumEditorApi'
import { resolvePersonalCurriculumStageScope, setGlobalStageScopeSelection } from './personalCurriculumStageScope'
import { schoolSubjectTitle } from './publicLearningMap'

/**
 * A course of a teacher answers the same questions as a learner (`CourseWish`): a subject, the Land, the level and, where a Land has
 * both, G8 or G9. So the course in this browser and the SkillPilot IDs that belong to it always get the same answers.
 */

/** What a course teaches, as this browser stores it. */
export type CourseScope = Pick<ClassSession, 'landscapeId' | 'rootLandscapeId' | 'activeFilter' | 'personalConfig'>

const STAGES: Readonly<Record<string, { sek1Selected: boolean; sek2Selected: boolean }>> = {
  SekI: { sek1Selected: true, sek2Selected: false },
  SekII: { sek1Selected: false, sek2Selected: true },
  CrossStage: { sek1Selected: true, sek2Selected: true },
}

const isSchool = (wish: CourseWish) => wish.curriculumId === CANONICAL_GYMNASIUM_ROOT_ID

/** The answers in the form in which a course is stored. */
export function courseScope(wish: CourseWish): CourseScope {
  const { curriculumId, subjects, jurisdiction = 'ALL', stage, durationModel } = wish, subject = subjects?.[0]
  if (!isSchool(wish) || !subject) {
    const landscapeId = subject?.id ?? curriculumId
    return { landscapeId, rootLandscapeId: curriculumId, activeFilter: 'all', personalConfig: { [curriculumId]: { selected: true }, [landscapeId]: { selected: true } } }
  }
  // Up to grade 10 no subject has a basic and an advanced course.
  const profile = stage === 'SekI' ? undefined : subject.profile
  return {
    landscapeId: subject.id,
    rootLandscapeId: curriculumId,
    activeFilter: jurisdiction === 'ALL' ? profile ?? 'all' : jurisdiction,
    personalConfig: setGlobalStageScopeSelection({
      [curriculumId]: { selected: true, filterId: jurisdiction },
      [subject.id]: { selected: true, ...(profile ? { filterId: profile } : {}), ...(durationModel ? { durationModel } : {}) },
    }, STAGES[stage ?? 'CrossStage'], { rootLandscapeId: curriculumId }),
  }
}

const PROFILES = ['GK', 'LK', 'GK+LK']

/** A stored course as answers. A course of an earlier version may lack some of them. */
export function wishOfCourse(session: ClassSession): CourseWish {
  const { landscapeId, rootLandscapeId, personalConfig = {} } = session
  // Somebody with an own ID may have several subjects.
  const ids = isExistingLearnerClassSession(session) ? getExistingLearnerSubjectIds(personalConfig, [], rootLandscapeId) : [landscapeId]
  if (rootLandscapeId !== CANONICAL_GYMNASIUM_ROOT_ID) {
    const parts = ids.filter(id => rootLandscapeId && id !== rootLandscapeId)
    return { curriculumId: rootLandscapeId ?? landscapeId, ...(parts.length ? { subjects: parts.map(id => ({ id })) } : {}) }
  }
  const root = personalConfig[rootLandscapeId], stage = resolvePersonalCurriculumStageScope(personalConfig, { rootLandscapeId, landscapeId })
  return {
    curriculumId: rootLandscapeId,
    subjects: ids.map(id => {
      const profile = (personalConfig[id]?.filterId ?? (id === landscapeId ? session.activeFilter : undefined))?.trim().toUpperCase()
      return profile && PROFILES.includes(profile) && stage !== 'SekI' ? { id, profile } : { id }
    }),
    stage,
    jurisdiction: normalizeJurisdictionCode(root?.filterId) ?? (root?.filterId?.trim().toUpperCase() === 'ALL' ? 'ALL' : undefined),
    durationModel: normalizeDurationModel(personalConfig[landscapeId]?.durationModel ?? root?.durationModel) ?? undefined,
  }
}

/** School subjects whose courses follow a rule of their own. The package-consumer edition carries no repository curriculum, so no subject there is one of them. */
const [LATIN, GERMAN, HISTORY, INFORMATICS, BIOLOGY] = import.meta.env?.MODE === 'package-consumer' ? ['latin', 'german', 'history', 'informatics', 'biology'] : [
  '668cf206-941e-51f8-8704-3e8938631235', '67bd301b-e11a-582d-94ba-4f4b1a4cefff', '92406d94-e3c1-58ec-b7c6-12122278d25a', '7d51b38c-a149-5407-bddc-d2ce7878b020', '08a43a1b-d97e-522c-9dfa-c950a493364e',
]

/** The levels a course can have. `both` and `all` are for a teacher who has both courses or every grade in one. */
const LEVELS = {
  seki: { stage: 'SekI', profile: undefined },
  gk: { stage: 'SekII', profile: 'GK' },
  lk: { stage: 'SekII', profile: 'LK' },
  both: { stage: 'SekII', profile: 'GK+LK' },
  all: { stage: 'CrossStage', profile: 'GK+LK' },
  allgk: { stage: 'CrossStage', profile: 'GK' },
  alllk: { stage: 'CrossStage', profile: 'LK' },
} as const
export type CourseLevelId = keyof typeof LEVELS
const LEVEL_IDS = Object.keys(LEVELS) as CourseLevelId[]

/** Over every grade these subjects have one course only. A learner is then asked for no other. */
const hasOneCourse = (subjectId: string | undefined, land: string | undefined) => [LATIN, GERMAN, HISTORY].includes(subjectId ?? '') || (subjectId === BIOLOGY && land === 'DE-SL')
/** And here German has no basic or advanced course at all. */
const hasNoCourse = (subjectId: string | undefined, land: string | undefined) => subjectId === GERMAN && ['DE-BB', 'DE-BE', 'DE-BW', 'DE-BY'].includes(land ?? '')
/** In most Länder computer science has a basic and an advanced course over every grade, but none for both. Then the teacher says which one it is. */
const hasTwoCourses = (subjectId: string | undefined, land: string | undefined) => subjectId === INFORMATICS && !!land && !['ALL', 'DE-BB', 'DE-BE', 'DE-BW', 'DE-BY'].includes(land)

export function levelOfCourse({ stage, subjects, jurisdiction }: CourseWish): CourseLevelId | undefined {
  const [{ id, profile }] = subjects?.length ? subjects : [{ id: '', profile: undefined }]
  return stage === 'CrossStage' && !(hasTwoCourses(id, jurisdiction) && (profile === 'GK' || profile === 'LK')) ? 'all'
    : LEVEL_IDS.find(level => LEVELS[level].stage === stage && LEVELS[level].profile === profile)
}

export const withLevel = (wish: CourseWish, level: CourseLevelId): CourseWish => ({ ...wish, stage: LEVELS[level].stage, subjects: wish.subjects?.map(({ id }) => {
  const profile = level !== 'all' || !hasOneCourse(id, wish.jurisdiction) ? LEVELS[level].profile : hasNoCourse(id, wish.jurisdiction) ? undefined : 'GK'
  return profile ? { id, profile } : { id }
}) })

/** Subjects without a course of their own: what they have without a Land. */
const WITHOUT_LAND: Readonly<Record<string, readonly string[]>> = { [LATIN]: ['SekI', 'CrossStage'], [INFORMATICS]: ['SekI', 'CrossStage'], [GERMAN]: ['CrossStage'], [HISTORY]: ['CrossStage'] }
/** Which Land has G8 and which has G9. A Land that stands nowhere here has one course for both. */
const DURATIONS: Readonly<Record<string, readonly string[]>> = {
  G8: ['DE-HB', 'DE-HE', 'DE-HH', 'DE-MV', 'DE-RP', 'DE-SH', 'DE-SN', 'DE-ST', 'DE-TH'],
  G9: ['DE-BY', 'DE-HE', 'DE-NI', 'DE-NW', 'DE-RP', 'DE-SH', 'DE-SL'],
}

/** The levels for which a subject has a course there. `trainerCourse.test.ts` compares them and G8 and G9 with the views. */
export function offeredLevels(subjectId: string, land: string | undefined, source: CurriculumOfferingSource): CourseLevelId[] {
  const everywhere = land === 'ALL' && source.mode === 'repository'
  const stages: readonly string[] = everywhere ? WITHOUT_LAND[subjectId] ?? (schoolSubjectTitle(subjectId, 'de') ? Object.keys(STAGES) : []) : getOfferedGymnasiumStages(subjectId, land, source)
  // A course over every grade has a part up to grade 10, but not always one for the upper grades alone.
  const without: readonly CourseLevelId[] = hasTwoCourses(subjectId, land) ? ['all'] : ['allgk', 'alllk']
  return LEVEL_IDS.filter(id => !without.includes(id) && (stages.includes(LEVELS[id].stage) || (id === 'seki' && !everywhere && stages.includes('CrossStage'))))
}

/** The Länder that have a course in this subject, and the whole course without a Land. */
export const offeredLands = (subjectId: string, source: CurriculumOfferingSource): string[] =>
  [...KNOWN_JURISDICTIONS, 'ALL'].filter(land => offeredLevels(subjectId, land, source).length)

/** G8 and G9 as a learner is asked for them, so a course and its SkillPilot IDs always agree. */
export function offeredDurations({ subjects, jurisdiction = '', stage }: CourseWish, source: CurriculumOfferingSource): readonly string[] {
  const subjectId = subjects?.[0]?.id ?? ''
  if (source.mode !== 'repository') return getOfferedGymnasiumDurationModels(subjectId, jurisdiction, source)
  return Object.keys(DURATIONS).filter(model => DURATIONS[model].includes(jurisdiction)
    // In Hesse these two have only G9 up to grade 10.
    && !(model === 'G8' && jurisdiction === 'DE-HE' && stage === 'SekI' && [GERMAN, HISTORY].includes(subjectId)))
}

export type CourseQuestion = 'subject' | 'land' | 'level' | 'duration'

/** The answers that still count after a change, with every question filled in that has a single answer only. */
export function settledWish(wish: CourseWish, source: CurriculumOfferingSource): CourseWish {
  const subjectId = wish.subjects?.[0]?.id
  if (!isSchool(wish) || !subjectId) return wish
  const lands = offeredLands(subjectId, source), jurisdiction = lands.includes(wish.jurisdiction ?? '') ? wish.jurisdiction : lands.length === 1 ? lands[0] : undefined
  const level = levelOfCourse(wish), isOffered = !!level && (!jurisdiction || offeredLevels(subjectId, jurisdiction, source).includes(level))
  const settled: CourseWish = isOffered ? withLevel({ ...wish, jurisdiction }, level) : { ...wish, jurisdiction, stage: undefined, subjects: [{ id: subjectId }] }
  const durations = offeredDurations(settled, source)
  return { ...settled, durationModel: durations.includes(wish.durationModel ?? '') ? wish.durationModel : durations.length === 1 ? durations[0] : undefined }
}

/** The next question of a course, or null when everything is said. */
export function openQuestion(wish: CourseWish, source: CurriculumOfferingSource): CourseQuestion | null {
  if (!isSchool(wish)) return null
  if (!wish.subjects?.length) return 'subject'
  if (!wish.jurisdiction) return 'land'
  if (!levelOfCourse(wish)) return 'level'
  return !wish.durationModel && offeredDurations(wish, source).length > 1 ? 'duration' : null
}

/** What can be changed: every question that has more than one answer. Another curriculum asks for its `part` only. */
export function changeableQuestions(wish: CourseWish, source: CurriculumOfferingSource): (CourseQuestion | 'part')[] {
  const subjectId = wish.subjects?.[0]?.id
  if (!subjectId) return []
  if (!isSchool(wish)) return ['part']
  return ['subject', ...(offeredLands(subjectId, source).length > 1 ? ['land'] as const : []), 'level', ...(offeredDurations(wish, source).length > 1 ? ['duration'] as const : [])]
}

/** One name per line, also „Müller, Anna“. A list from a mail stands in a single line, and there the names are separated. */
export const splitNames = (text: string) => {
  const lines = text.split('\n').map(line => line.trim()).filter(Boolean), [only = ''] = lines
  return lines.length > 1 ? lines : only.split(only.includes(';') ? ';' : ',').map(name => name.trim()).filter(Boolean)
}

const apiBase = (import.meta.env?.VITE_API_BASE ?? '').replace(/\/+$/u, '')
/** A refusal with the status `accepted` is no error. */
const call = async (path: string, init: RequestInit = {}, accepted?: number) => {
  const response = await fetch(`${apiBase}/api/ui/learners${path}`, init)
  if (!response.ok && response.status !== accepted) throw new Error(`Learner request failed (${response.status})`)
  // Some calls answer without a body.
  return JSON.parse(await response.text() || '{}') as Record<string, unknown>
}
const put = (path: string, body: unknown, accepted?: number) => call(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, accepted)

/** A new SkillPilot ID. The server learns neither the name nor the course. */
export async function createLearnerId(signal?: AbortSignal): Promise<string> {
  const answer = await call('', { method: 'POST', signal }), state = answer.state as Record<string, unknown> | undefined
  const id = state?.skillpilotId ?? answer.skillpilotId ?? answer.id
  if (typeof id !== 'string' || !id) throw new Error('Missing SkillPilot ID')
  return id
}

/** More calls than any setup needs. */
const MAX_CALLS = 24

/** `asked`: a question is left that only the learner can answer. `own`: the learner has chosen another course. */
export type SetupResult = 'ready' | 'asked' | 'own'

/** A course that an ID is to get. `before` is the one that the teacher has changed, and `focus` the learning focus that the ID had then. */
export interface SetupChange { wish: CourseWish; before?: CourseWish; focus?: readonly string[] }

const curriculumOf = async (path: string, signal?: AbortSignal) => (await call(path, { cache: 'no-store', signal })).selectedCurriculum
const focusOf = async (path: string) => (await call(`${path}/planned`, { cache: 'no-store' })).goals as string[]
const hasSubjects = ({ subjects = [] }: CourseWish, { subjects: wished = [] }: CourseWish) => wished.every(({ id }) => subjects.some(subject => subject.id === id))

/**
 * Gives a SkillPilot ID the course, so that its learner only enters the ID and begins. `before` is the course that the teacher has just
 * changed: then only what is still as it was changes, because what a learner has decided since counts more (`onStored`). Without it a
 * course that is complete stays as it is and only gets the missing subject. `onBegin` hears what is left when a setup is broken off.
 */
export async function setUpLearner(skillpilotId: string, { wish, before, focus }: SetupChange, onBegin: (rest: SetupChange) => void = () => {}): Promise<SetupResult> {
  const path = `/${encodeURIComponent(skillpilotId)}`, curriculum = await curriculumOf(path)
  if (curriculum && curriculum !== wish.curriculumId) return 'own'
  if (!curriculum) await put(`${path}/curriculum`, { curriculumId: wish.curriculumId })
  let plan = await requestPersonalizationPlan(skillpilotId)
  const stored = wishOf(plan, wish.curriculumId)
  const target = before || plan.stage !== 'COMPLETE' ? onStored({ ...wish, seen: before }, { plan, wish: stored }, !!before)
    : { ...stored, subjects: [...stored.subjects ?? [], ...(wish.subjects ?? []).filter(subject => !hasSubjects(stored, { ...wish, subjects: [subject] }))] }
  let step = nextWishStep(plan, target)
  // With every answer the server makes the whole course the learning focus again. So the present one is kept, unless its subject may leave.
  const kept = focus ?? (step && curriculum && hasSubjects(target, stored) ? await focusOf(path) : undefined)
  if (step) onBegin({ wish: target, before: stored, focus: kept })
  for (let calls = 0; step && calls < MAX_CALLS; calls++, step = nextWishStep(plan, target)) {
    plan = step.kind === 'answer' ? await applyPersonalizationOption(skillpilotId, step.optionId) : await rewindPersonalization(skillpilotId, step.rewindId)
  }
  if (plan.stage !== 'COMPLETE') return 'asked'
  // A learning goal that the changed course does not have is refused, and then the focus is the whole course.
  if (kept?.length && kept.join() !== (await focusOf(path)).join()) await put(`${path}/planned`, { goals: kept }, 409)
  // A curriculum that asks for nothing is there as a whole. Its parts are known to the teacher's course only.
  const now = wishOf(plan, wish.curriculumId)
  return !now.subjects?.length || hasSubjects(now, wish) ? 'ready' : 'own'
}

/** Why the server counts nothing for a SkillPilot ID in this course. `open`: the teacher can still set it up. */
export async function missingSetup(skillpilotId: string, wish: CourseWish, signal?: AbortSignal): Promise<'open' | 'asked' | 'own'> {
  const curriculum = await curriculumOf(`/${encodeURIComponent(skillpilotId)}`, signal)
  if (!curriculum) return 'open'
  if (curriculum !== wish.curriculumId) return 'own'
  const plan = await requestPersonalizationPlan(skillpilotId, { signal })
  return plan.stage === 'COMPLETE' || nextWishStep(plan, onStored(wish, { plan, wish: wishOf(plan, wish.curriculumId) })) ? 'open' : 'asked'
}
