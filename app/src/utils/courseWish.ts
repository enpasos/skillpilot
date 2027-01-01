import type { PersonalizationOption, PersonalizationPlan } from './personalCurriculumEditorApi'
import { CANONICAL_GYMNASIUM_ROOT_ID } from './curriculumDisplay'
import { schoolSubjectTitle } from './publicLearningMap'

/** A subject of the wished course. Without `profile` (GK, LK or both) the learner is asked for it, if the subject has one. */
export interface WishedSubject { id: string; profile?: string }

/**
 * What a learner wants to learn, in the learner's order: first the subjects, then the level, then the school. The backend asks in
 * its own order. `nextWishStep` makes its answers equal to the wish, so the page asks only for what the wish does not say.
 *
 * A learner has one curriculum at a time. The Gymnasium is one, with one or several subjects in it. A course outside the
 * school is a curriculum of its own.
 */
export interface CourseWish {
  curriculumId: string
  subjects?: readonly WishedSubject[]
  /** The learner wants subjects that depend on the Land and the stage. They are asked for as soon as both are known. */
  moreSubjects?: true
  stage?: string
  jurisdiction?: string
  durationModel?: string
}

type Answer = (option: PersonalizationOption) => string | null
/** The questions of the Gymnasium. Every other question stays with the general editor. */
const ANSWERS = {
  jurisdiction: option => option.filterId,
  durationModel: option => option.scopeValue,
  stage: option => option.scopeValue,
  subject: option => option.landscapeId,
  subjectProfile: option => option.filterId,
} satisfies Readonly<Record<string, Answer>>
export type CourseQuestionId = keyof typeof ANSWERS

const isCourseQuestion = (groupId: string | null): groupId is CourseQuestionId => groupId !== null && Object.hasOwn(ANSWERS, groupId)
const isChoice = (option: PersonalizationOption) => option.kind !== 'COMPLETE_GROUP'

/** The question the backend asks now, or null when it asks nothing or something this page has no picture for. */
export const courseQuestion = (plan: PersonalizationPlan | null): CourseQuestionId | null =>
  plan && plan.stage !== 'COMPLETE' && plan.stage !== 'INVALID' && isCourseQuestion(plan.groupId) ? plan.groupId : null

function wishedAnswer(wish: CourseWish, question: Exclude<CourseQuestionId, 'subject'>, subjectId: string | null | undefined) {
  return question === 'subjectProfile' ? wish.subjects?.find(({ id }) => id === subjectId)?.profile : wish[question]
}

export function withAnswer(wish: CourseWish, question: Exclude<CourseQuestionId, 'subject'>, answer: string | undefined, subjectId?: string | null): CourseWish {
  if (question === 'subjectProfile') return { ...wish, subjects: wish.subjects?.map(subject => subject.id === subjectId ? { ...subject, profile: answer } : subject) }
  // Up to grade 10 no subject has a basic and an advanced course.
  const subjects = question === 'stage' && answer === 'SekI' && wish.subjects ? { subjects: wish.subjects.map(({ id }) => ({ id })) } : {}
  return { ...wish, ...subjects, [question]: answer }
}

export type WishStep = { kind: 'answer'; optionId: string } | { kind: 'reopen'; rewindId: string }

/** The next call that brings the answers of the backend closer to the wish, or null when they agree or the learner is asked. */
export function nextWishStep(plan: PersonalizationPlan | null, wish: CourseWish | undefined): WishStep | null {
  if (!plan || !wish || wish.curriculumId !== CANONICAL_GYMNASIUM_ROOT_ID || plan.canReopenMigratedPersonalization) return null
  for (const { groupId, selectedOptions, rewindId } of plan.completedDecisions) {
    if (!isCourseQuestion(groupId)) continue
    const wished = groupId === 'subject' ? wish.subjects?.map(({ id }) => id) : [wishedAnswer(wish, groupId, selectedOptions[0]?.landscapeId)]
    // What the wish does not say, or leaves open, contradicts nothing.
    if (!wished?.length || wished.includes(undefined) || (groupId === 'subject' && wish.moreSubjects)) continue
    const given = selectedOptions.map(ANSWERS[groupId])
    if (wished.length !== given.length || !given.every(answer => wished.includes(answer ?? undefined))) return { kind: 'reopen', rewindId }
  }

  const question = courseQuestion(plan)
  if (!question) return null
  const choices = plan.options.filter(isChoice)
  if (question === 'subject') {
    const wished = wish.subjects ?? [], selected = plan.currentSelectedOptions.map(ANSWERS.subject)
    if (!wished.length || wish.moreSubjects) return null
    if (plan.currentRewindId && selected.some(id => !wished.some(subject => subject.id === id))) return { kind: 'reopen', rewindId: plan.currentRewindId }
    const missing = wished.filter(({ id }) => !selected.includes(id)).map(({ id }) => choices.find(({ landscapeId }) => landscapeId === id))
    // A wished subject that is not offered here is a question for the learner.
    if (missing.includes(undefined)) return null
    const next = missing[0] ?? plan.options.find(option => !isChoice(option))
    return next ? { kind: 'answer', optionId: next.optionId } : null
  }
  const wished = wishedAnswer(wish, question, choices[0]?.landscapeId)
  const fitting = choices.find(option => ANSWERS[question](option) === wished)
  if (fitting) return { kind: 'answer', optionId: fitting.optionId }
  // Nobody is asked a question with a single answer. An answer that is not offered stays a question for the learner.
  return wished === undefined && choices.length === 1 ? { kind: 'answer', optionId: choices[0].optionId } : null
}

/** The stored course as a wish: every view names a course in one form, and a change keeps what it does not touch. */
export function wishOf(plan: PersonalizationPlan | null, curriculumId: string): CourseWish {
  let wish: CourseWish = { curriculumId }
  for (const { groupId, selectedOptions } of plan ? [...plan.completedDecisions, ...plan.preservedDecisions] : []) {
    if (!isCourseQuestion(groupId) || !selectedOptions.length) continue
    wish = groupId === 'subject' ? { ...wish, subjects: selectedOptions.map(({ landscapeId }) => ({ id: landscapeId ?? '' })) }
      : withAnswer(wish, groupId, ANSWERS[groupId](selectedOptions[0]) ?? undefined, selectedOptions[0].landscapeId)
  }
  return wish
}

/** What the course of a map adds to the learner's own: one more subject in the same school, or another curriculum. Undefined when there is nothing to add. */
export function courseFromMap(own: CourseWish | undefined, map: CourseWish | undefined): CourseWish | undefined {
  if (!own || !map) return undefined
  if (own.curriculumId !== map.curriculumId) return map
  const [subject] = map.subjects ?? []
  if (!subject || !own.subjects?.length || own.subjects.some(({ id }) => id === subject.id)) return undefined
  // The school of the learner stays. Only the upper grades have a level.
  return { ...own, subjects: [...own.subjects, own.stage === 'SekI' ? { id: subject.id } : subject] }
}

/** The learner has answered everything. Only the calls are still running, so the next step can already be shown. */
export function isWishSettled(plan: PersonalizationPlan | null, wish: CourseWish | undefined): boolean {
  if (!plan || !wish) return false
  const question = courseQuestion(plan), step = nextWishStep(plan, wish)
  if (!question) return plan.stage === 'COMPLETE' && !step
  // Before the subjects it is still open whether the Land has both G8 and G9 and whether it offers the subjects.
  return step?.kind === 'answer' && (question === 'subject' || question === 'subjectProfile')
    && (wish.stage === 'SekI' || !!wish.subjects?.every(({ profile }) => profile))
}

/** A question that the page asks before the backend does. */
export type PageQuestion = 'level' | 'stage' | 'levels' | 'jurisdiction'

/** A subject with a course of its own has a basic and an advanced course everywhere. For every other subject the backend knows the levels. */
const hasCourse = (subjectId: string) => schoolSubjectTitle(subjectId, 'de') !== undefined

/** What can be answered without the backend: nothing about a learner is stored before the Land is named. */
export function pageQuestion({ curriculumId, subjects = [], moreSubjects, stage, jurisdiction }: CourseWish): PageQuestion | null {
  if (curriculumId !== CANONICAL_GYMNASIUM_ROOT_ID) return null
  if (subjects.length && !moreSubjects) {
    // A single subject is asked for its level as a whole: up to grade 10, basic course, advanced course or everything.
    const level = subjects.length === 1 && hasCourse(subjects[0].id) ? 'level' : null
    if (!stage) return level ?? 'stage'
    if (stage !== 'SekI' && subjects.some(({ id, profile }) => !profile && hasCourse(id))) return stage === 'SekII' && level || 'levels'
  }
  return jurisdiction ? null : 'jurisdiction'
}

/** The answers of a question, also of an earlier one: a plan carries every question that led to it, so looking back changes nothing. */
export function questionOptions(plan: PersonalizationPlan | null, question: CourseQuestionId, subjectId?: string): PersonalizationOption[] {
  if (!plan) return []
  const open = courseQuestion(plan) === question ? [...plan.options, ...plan.currentSelectedOptions] : []
  const options = [...plan.navigationOptions, ...open].filter(option => isChoice(option) && option.groupId === question
    && (question !== 'subjectProfile' || !subjectId || option.landscapeId === subjectId))
  return [...new Map(options.map(option => [ANSWERS[question](option), option])).values()]
}

/** The levels of a subject that a learner can choose. Both together are for somebody who wants every grade. */
export function levelAnswers(plan: PersonalizationPlan | null, { stage }: CourseWish, { id, profile }: WishedSubject): string[] {
  const offered = questionOptions(plan, 'subjectProfile', id).flatMap(({ filterId }) => filterId ?? [])
  return (offered.length ? offered : hasCourse(id) ? ['GK', 'LK', 'GK+LK'] : []).filter(level => level !== 'GK+LK' || stage === 'CrossStage' || level === profile)
}

/** What a learner can change about the stored course. A single subject is asked for its level and its stage at once. */
export function changeableQuestions(plan: PersonalizationPlan | null, course: CourseWish | undefined): ('subject' | PageQuestion)[] {
  const offers = (question: CourseQuestionId) => questionOptions(plan, question).length > 0
  const oneLevel = course?.subjects?.length === 1 && hasCourse(course.subjects[0].id)
  return ([
    ['subject', offers('subject')],
    ['level', oneLevel],
    ['levels', !oneLevel && course?.stage !== 'SekI' && !!course?.subjects?.some(subject => levelAnswers(plan, course, subject).length > 1)],
    ['stage', !oneLevel && offers('stage')],
    ['jurisdiction', offers('jurisdiction')],
  ] as const).flatMap(([question, possible]) => possible ? question : [])
}
