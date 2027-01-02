import type { CourseWish } from './courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID } from './curriculumDisplay'

/**
 * „Lernkarte erkunden“: the Cockpit without signing in. It starts with the choice of all courses whose map is finished,
 * shows a course with its learning map and its goals, and neither reads nor writes anything about a learner. Every other
 * curriculum opens in the explorer.
 */
type Language = 'de' | 'en'
type Titles = Readonly<Record<Language, string>>
/** How a course looks in the choice of courses (`CourseArt`). */
export type CourseLook = 'biology' | 'chemistry' | 'economics' | 'mathematics' | 'physics' | 'politics' | 'linear-algebra' | 'radiation'

const SCHOOL_SUBJECTS: Readonly<Record<string, Titles & { look: CourseLook }>> = import.meta.env?.MODE === 'package-consumer' ? {} : {
  '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced': { de: 'Mathematik', en: 'Mathematics', look: 'mathematics' },
  '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a': { de: 'Physik', en: 'Physics', look: 'physics' },
  'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0': { de: 'Chemie', en: 'Chemistry', look: 'chemistry' },
  '08a43a1b-d97e-522c-9dfa-c950a493364e': { de: 'Biologie', en: 'Biology', look: 'biology' },
  '605bdaf6-32d5-56fd-8d92-5a80c2fd2901': { de: 'Wirtschaftswissenschaften', en: 'Economics', look: 'economics' },
  '51b60137-46e8-5498-973e-ea38bb32f327': { de: 'Politik und Wirtschaft', en: 'Politics and Economics', look: 'politics' },
}
/** Courses outside the school, each with the school subject it belongs to. The package-consumer edition carries no repository curriculum, so its start page leads to the choice of curricula instead. */
const UNIVERSITY_COURSES: readonly { landscapeId: string; subject: string; look: CourseLook; title: Titles }[] = import.meta.env?.MODE === 'package-consumer' ? [] : [
  { landscapeId: '3bdc6a37-9468-50ab-aee4-0a6180db477b', subject: '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', look: 'linear-algebra', title: { de: 'Lineare Algebra', en: 'Linear Algebra' } },
  { landscapeId: 'aebed442-a0f3-593b-aaa4-8d8bd48c8218', subject: '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a', look: 'radiation', title: { de: 'Das Plancksche Strahlungsgesetz', en: 'Planck’s Radiation Law' } },
]
/** The look of a subject or course, for a box of its map. A subject without one stays neutral. */
export const courseLook = (landscapeId: string | undefined): CourseLook | undefined => landscapeId === undefined ? undefined
  : SCHOOL_SUBJECTS[landscapeId]?.look ?? UNIVERSITY_COURSES.find(course => course.landscapeId === landscapeId)?.look

/** A school subject has three courses without a Land. The address names one as `course`. */
const SCHOOL_COURSES = {
  seki: { stage: 'SekI', filterId: undefined, title: { de: 'Bis Klasse 10', en: 'Up to grade 10' } },
  gk: { stage: 'SekII', filterId: 'GK', title: { de: 'Grundkurs', en: 'Basic course' } },
  lk: { stage: 'SekII', filterId: 'LK', title: { de: 'Leistungskurs', en: 'Advanced course' } },
} as const
export type SchoolLevel = keyof typeof SCHOOL_COURSES
export type CourseLevel = SchoolLevel | 'university'
type SchoolCourse = { landscapeId: string; course: SchoolLevel }

/** The name of a subject that has a course here. */
export const schoolSubjectTitle = (landscapeId: string, language: Language): string | undefined => SCHOOL_SUBJECTS[landscapeId]?.[language]
/** The name of a school subject or of a course outside the school. */
export const courseName = (landscapeId: string, language: Language): string | undefined =>
  schoolSubjectTitle(landscapeId, language) ?? UNIVERSITY_COURSES.find(course => course.landscapeId === landscapeId)?.title[language]
/** The levels of a school subject, each as the setup stores it. */
export const schoolLevels = (language: Language) => (Object.keys(SCHOOL_COURSES) as SchoolLevel[])
  .map(id => ({ id, title: SCHOOL_COURSES[id].title[language] as string, stage: SCHOOL_COURSES[id].stage as string, profile: SCHOOL_COURSES[id].filterId as string | undefined }))

/** The school courses whose map has M8. `testPublicSchoolMapUi.ts` compares the list with the published levels. */
export const FINISHED_SCHOOL_COURSES: readonly SchoolCourse[] = import.meta.env?.MODE === 'package-consumer' ? [] : [
  { landscapeId: '605bdaf6-32d5-56fd-8d92-5a80c2fd2901', course: 'seki' },
  { landscapeId: '605bdaf6-32d5-56fd-8d92-5a80c2fd2901', course: 'gk' },
  { landscapeId: '605bdaf6-32d5-56fd-8d92-5a80c2fd2901', course: 'lk' },
  { landscapeId: '08a43a1b-d97e-522c-9dfa-c950a493364e', course: 'seki' },
  { landscapeId: '08a43a1b-d97e-522c-9dfa-c950a493364e', course: 'gk' },
  { landscapeId: '08a43a1b-d97e-522c-9dfa-c950a493364e', course: 'lk' },
  { landscapeId: '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', course: 'seki' },
  { landscapeId: '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', course: 'gk' },
  { landscapeId: '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', course: 'lk' },
  { landscapeId: '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a', course: 'seki' },
  { landscapeId: '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a', course: 'gk' },
  { landscapeId: '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a', course: 'lk' },
  { landscapeId: 'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0', course: 'seki' },
  { landscapeId: 'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0', course: 'gk' },
  { landscapeId: 'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0', course: 'lk' },
  { landscapeId: '51b60137-46e8-5498-973e-ea38bb32f327', course: 'seki' },
  { landscapeId: '51b60137-46e8-5498-973e-ea38bb32f327', course: 'gk' },
  { landscapeId: '51b60137-46e8-5498-973e-ea38bb32f327', course: 'lk' },
]

/**
 * Three goals whose whole path shows what a skill graph is good for: one of physics that needs a lot of mathematics, one
 * further on, one of the course in linear algebra. The server names these addresses (`GoalPathServiceTest`).
 */
const GOAL_PATH_EXAMPLES: readonly { title: Titles; path: Titles }[] = import.meta.env?.MODE === 'package-consumer' ? [] : [
  { title: { de: 'Induktionsgesetz', en: 'Law of induction' },
    path: { de: '/weg/induktionsgesetz-und-lenzsche-regel-eb1ea150', en: '/path/law-of-induction-and-lenzs-law-eb1ea150' } },
  { title: { de: 'Thomson’sche Schwingungsgleichung', en: 'Thomson’s formula for oscillations' },
    path: { de: '/weg/thomsonsche-schwingungsgleichung-nutzen-f36a5946', en: '/path/use-thomsons-oscillation-equation-f36a5946' } },
  { title: { de: 'Singulärwertzerlegung', en: 'Singular value decomposition' },
    path: { de: '/weg/singulaerwerte-und-singulaervektoren-einer-matrix-bestimmen-dc750adf', en: '/path/find-the-singular-values-and-singular-vectors-of-dc750adf' } },
]
export const goalPathExamples = (language: Language) => GOAL_PATH_EXAMPLES.map(({ title, path }) => ({ title: title[language], path: path[language] }))

/** The path to the step that the story of the start page shows. */
const STORY_PATH: Titles | null = import.meta.env?.MODE === 'package-consumer' ? null
  : { de: '/weg/nullstellen-linearer-funktionen-berechnen-4acca6ef', en: '/path/calculate-roots-of-linear-functions-4acca6ef' }
export const storyPathAddress = (language: Language) => STORY_PATH && STORY_PATH[language]

/** Opens the learning map at once instead of the goal behind it: with `1` on the course of the address, with `courses` on the choice of courses. */
const OPEN_MAP_PARAMETER = 'map', COURSE_CHOICE = 'courses'

/** The learner's own Cockpit with its map opened at a goal. */
export const learnerMapAddress = (goalId: string) => `/learner/${goalId}?${OPEN_MAP_PARAMETER}=1`

/** The start page with the choice of all curricula. */
export const CURRICULUM_CHOICE_PATH = '/?choose=explorer'
/** The way into learning, which „Jetzt lernen“ opens on the start page. */
export const LEARNER_START_PATH = '/?start=coach'

/** „Jetzt lernen“ on a map. The course of the map comes along, so nobody chooses it twice. */
export function learnerStartPath(mapSearch: string) {
  if (!hasPublicLearningMap(mapSearch) || opensCourseChoice(mapSearch)) return LEARNER_START_PATH
  const map = new URLSearchParams(mapSearch), course = schoolCourse(mapSearch)?.course
  return `${LEARNER_START_PATH}&l=${map.get('l')}${course ? `&course=${course}` : ''}`
}

/** The course that an address brings along, as the setup knows it. */
export function courseOfAddress(search: string): CourseWish | undefined {
  const school = schoolCourse(search)
  if (school) {
    const { stage, filterId } = SCHOOL_COURSES[school.course]
    return { curriculumId: CANONICAL_GYMNASIUM_ROOT_ID, subjects: [{ id: school.landscapeId, profile: filterId }], stage }
  }
  const landscapeId = new URLSearchParams(search).get('l')
  return landscapeId && UNIVERSITY_COURSES.some(course => course.landscapeId === landscapeId) ? { curriculumId: landscapeId } : undefined
}

export const PUBLIC_LEARNING_MAP_PATH = UNIVERSITY_COURSES.length
  ? `/explorer?l=${UNIVERSITY_COURSES[0].landscapeId}&${OPEN_MAP_PARAMETER}=${COURSE_CHOICE}` : CURRICULUM_CHOICE_PATH

export const asksForCurriculumChoice = (search: string) => new URLSearchParams(search).get('choose') === 'explorer'

function schoolCourse(search: string): SchoolCourse | null {
  const params = new URLSearchParams(search), landscapeId = params.get('l') ?? '', course = params.get('course') ?? ''
  return Object.hasOwn(SCHOOL_SUBJECTS, landscapeId) && Object.hasOwn(SCHOOL_COURSES, course)
    ? { landscapeId, course: course as SchoolCourse['course'] } : null
}

export const hasPublicLearningMap = (search: string) =>
  UNIVERSITY_COURSES.some(({ landscapeId }) => landscapeId === new URLSearchParams(search).get('l')) || schoolCourse(search) !== null

/** The school course in the address as a stored Personal Curriculum names it: a visitor sees the view its learners get. */
export function publicMapCurriculum(search: string): string | null {
  const chosen = schoolCourse(search)
  if (!chosen) return null
  const { stage, filterId } = SCHOOL_COURSES[chosen.course]
  return JSON.stringify({ [CANONICAL_GYMNASIUM_ROOT_ID]: { stage }, [chosen.landscapeId]: { selected: true, filterId } })
}

/** A course in the choice. The filters read the subject and the level. */
export interface PublicCourse {
  path: string
  /** The whole name, as the map of the course carries it. */
  title: string
  /** The name without its level, which the box shows as a sign with its own name. */
  name: string
  /** Where the course belongs, as far as name and level do not say it. */
  place: string
  subject: string
  level: CourseLevel
  look: CourseLook
  /** The course the address names. Its map is loaded already. */
  here: boolean
}

/**
 * The start of the map: every course whose map is finished, in one form, with the subjects and levels to filter them. A
 * school course without M8 is listed nowhere. Its map opens only by its own address, and there it says that it is unfinished.
 */
export function publicMapStart(search: string, language: Language) {
  const chosen = schoolCourse(search)
  const isHere = ({ landscapeId, course }: SchoolCourse) => landscapeId === chosen?.landscapeId && course === chosen.course
  const unfinished = !!chosen && !FINISHED_SCHOOL_COURSES.some(isHere)
  // A subject that is still being worked on is no choice yet, unless the address names one of its courses.
  const subjects = Object.entries(SCHOOL_SUBJECTS).filter(([id]) => id === chosen?.landscapeId || FINISHED_SCHOOL_COURSES.some(course => course.landscapeId === id))
    .map(([id, titles]) => ({ id, title: titles[language], look: titles.look }))
    .sort((a, b) => a.title.localeCompare(b.title, language))
  const university = { de: 'Hochschule', en: 'University' }[language]
  const levels: { id: CourseLevel; title: string }[] = [
    ...(['seki', 'gk', 'lk'] as const).map(id => ({ id, title: SCHOOL_COURSES[id].title[language] })), { id: 'university', title: university }]
  const school = (unfinished ? [chosen, ...FINISHED_SCHOOL_COURSES] : FINISHED_SCHOOL_COURSES).map((entry): PublicCourse => ({
    path: `/explorer?l=${entry.landscapeId}&course=${entry.course}&${OPEN_MAP_PARAMETER}=1`,
    title: `${SCHOOL_SUBJECTS[entry.landscapeId][language]} · ${SCHOOL_COURSES[entry.course].title[language]}`,
    name: SCHOOL_SUBJECTS[entry.landscapeId][language], look: SCHOOL_SUBJECTS[entry.landscapeId].look,
    place: unfinished && isHere(entry) ? { de: 'Gymnasium · in Arbeit', en: 'Gymnasium · in progress' }[language] : 'Gymnasium',
    subject: entry.landscapeId, level: entry.course, here: isHere(entry) }))
  const others = UNIVERSITY_COURSES.map(({ landscapeId, subject, look, title }): PublicCourse => ({
    path: `/explorer?l=${landscapeId}&${OPEN_MAP_PARAMETER}=1`, title: title[language], name: title[language], look, place: SCHOOL_SUBJECTS[subject][language],
    subject, level: 'university', here: !chosen && new URLSearchParams(search).get('l') === landscapeId }))
  const position = (course: PublicCourse) => subjects.findIndex(({ id }) => id === course.subject) * levels.length
    + levels.findIndex(({ id }) => id === course.level)
  return {
    unfinished,
    text: unfinished ? { de: `An der Lernkarte „${school[0].title}“ wird noch gearbeitet.`, en: `The learning map “${school[0].title}” is still being worked on.` }[language]
      : { de: 'Hier stehen die Kurse, deren Lernkarte schon fertig ist. Weitere folgen.',
        en: 'These are the courses whose learning map is finished. More will follow.' }[language],
    courses: [...school, ...others].sort((a, b) => position(a) - position(b)), subjects, levels,
    paths: { text: { de: 'Oder sieh dir einen ganzen Weg an:', en: 'Or look at a whole path:' }[language], entries: goalPathExamples(language) },
  }
}

/** A box of the start page: a school subject with all its levels, or a course outside the school. */
export interface StartPageCourse {
  landscapeId: string
  path: string
  name: string
  place: string
  look: CourseLook
  level: 'school' | 'university'
  levelTitle: string
  /** The subject by which the choice of courses is filtered. A single course opens its map at once. */
  subject: string | null
}

/**
 * The courses of the start page. A subject stands there as soon as one of its courses is finished. In English the
 * university courses stand first, because the Gymnasium is a school of the German-speaking countries.
 */
export function startPageCourses(language: Language): StartPageCourse[] {
  const subjects = Object.entries(SCHOOL_SUBJECTS).flatMap(([id, titles]): StartPageCourse[] => {
    const finished = FINISHED_SCHOOL_COURSES.filter(({ landscapeId }) => landscapeId === id)
    if (!finished.length) return []
    const upToAbitur = finished.some(({ course }) => SCHOOL_COURSES[course].stage === 'SekII')
    return [{ landscapeId: id, path: PUBLIC_LEARNING_MAP_PATH, name: titles[language], place: 'Gymnasium', look: titles.look, level: 'school', subject: id,
      levelTitle: upToAbitur ? { de: 'Bis zum Abitur', en: 'Up to the Abitur' }[language] : SCHOOL_COURSES.seki.title[language] }]
  })
  const university = UNIVERSITY_COURSES.map(({ landscapeId, subject, look, title }): StartPageCourse => ({
    landscapeId, path: `/explorer?l=${landscapeId}&${OPEN_MAP_PARAMETER}=1`, name: title[language], place: SCHOOL_SUBJECTS[subject][language], look,
    level: 'university', levelTitle: { de: 'Hochschule', en: 'University' }[language], subject: null }))
  return language === 'en' ? [...university, ...subjects] : [...subjects, ...university]
}

export const opensCourseChoice = (search: string) => new URLSearchParams(search).get(OPEN_MAP_PARAMETER) === COURSE_CHOICE
export const opensLearningMapAtOnce = (search: string) => new URLSearchParams(search).get(OPEN_MAP_PARAMETER) === '1' || opensCourseChoice(search)

export const withoutOpenMapParameter = (search: string) => {
  const params = new URLSearchParams(search)
  params.delete(OPEN_MAP_PARAMETER)
  const rest = params.toString()
  return rest && `?${rest}`
}
