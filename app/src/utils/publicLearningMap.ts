import { CANONICAL_GYMNASIUM_ROOT_ID } from './curriculumDisplay'

/**
 * „Lernkarte erkunden“: the Cockpit without signing in. It shows a course with its learning map and its goals, and it
 * neither reads nor writes anything about a learner. Every other curriculum opens in the explorer.
 */
const LINEAR_ALGEBRA_LANDSCAPE_ID = '3bdc6a37-9468-50ab-aee4-0a6180db477b'

/** The package-consumer edition carries no repository curriculum, so its start page leads to the choice instead. */
const PUBLIC_MAP_LANDSCAPE_IDS: readonly string[] = import.meta.env?.MODE === 'package-consumer' ? [] : [LINEAR_ALGEBRA_LANDSCAPE_ID]

type Language = 'de' | 'en'
type Titles = Readonly<Record<Language, string>>

const SCHOOL_SUBJECTS: Readonly<Record<string, Titles>> = import.meta.env?.MODE === 'package-consumer' ? {} : {
  '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced': { de: 'Mathematik', en: 'Mathematics' },
  '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a': { de: 'Physik', en: 'Physics' },
  'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0': { de: 'Chemie', en: 'Chemistry' },
  '08a43a1b-d97e-522c-9dfa-c950a493364e': { de: 'Biologie', en: 'Biology' },
}
/** A school subject has three courses without a Land. The address names one as `course`. */
const SCHOOL_COURSES = {
  seki: { stage: 'SekI', filterId: undefined, title: { de: 'Bis Klasse 10', en: 'Up to grade 10' } },
  gk: { stage: 'SekII', filterId: 'GK', title: { de: 'Grundkurs', en: 'Basic course' } },
  lk: { stage: 'SekII', filterId: 'LK', title: { de: 'Leistungskurs', en: 'Advanced course' } },
} as const
type SchoolCourse = { landscapeId: string; course: keyof typeof SCHOOL_COURSES }

/** The school courses whose map has M8. `testPublicSchoolMapUi.ts` compares the list with the published levels. */
export const FINISHED_SCHOOL_COURSES: readonly SchoolCourse[] = import.meta.env?.MODE === 'package-consumer' ? [] : [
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

/** Opens the learning map at once instead of the goal behind it. */
const OPEN_MAP_PARAMETER = 'map'

/** The learner's own Cockpit with its map opened at a goal. */
export const learnerMapAddress = (goalId: string) => `/learner/${goalId}?${OPEN_MAP_PARAMETER}=1`

/** The start page with the choice of all curricula. */
export const CURRICULUM_CHOICE_PATH = '/?choose=explorer'

export const PUBLIC_LEARNING_MAP_PATH = PUBLIC_MAP_LANDSCAPE_IDS.length
  ? `/explorer?l=${PUBLIC_MAP_LANDSCAPE_IDS[0]}&${OPEN_MAP_PARAMETER}=1` : CURRICULUM_CHOICE_PATH

export const asksForCurriculumChoice = (search: string) => new URLSearchParams(search).get('choose') === 'explorer'

function schoolCourse(search: string): SchoolCourse | null {
  const params = new URLSearchParams(search), landscapeId = params.get('l') ?? '', course = params.get('course') ?? ''
  return Object.hasOwn(SCHOOL_SUBJECTS, landscapeId) && Object.hasOwn(SCHOOL_COURSES, course)
    ? { landscapeId, course: course as SchoolCourse['course'] } : null
}

export const hasPublicLearningMap = (search: string) =>
  PUBLIC_MAP_LANDSCAPE_IDS.includes(new URLSearchParams(search).get('l') ?? '') || schoolCourse(search) !== null

/** The school course in the address as a stored Personal Curriculum names it: a visitor sees the view its learners get. */
export function publicMapCurriculum(search: string): string | null {
  const chosen = schoolCourse(search)
  if (!chosen) return null
  const { stage, filterId } = SCHOOL_COURSES[chosen.course]
  return JSON.stringify({ [CANONICAL_GYMNASIUM_ROOT_ID]: { stage }, [chosen.landscapeId]: { selected: true, filterId } })
}

/**
 * What stands above the courses of the map: why there are few, and the other finished ones. A school course without M8
 * is listed nowhere. Its map opens only by its own address, and there it says that it is unfinished.
 */
export function publicMapNote(search: string, language: Language) {
  const here = schoolCourse(search)
  const isHere = ({ landscapeId, course }: SchoolCourse) => landscapeId === here?.landscapeId && course === here.course
  const unfinished = here && !FINISHED_SCHOOL_COURSES.some(isHere)
  return {
    unfinished: !!unfinished,
    text: unfinished ? { de: 'An dieser Lernkarte wird noch gearbeitet.', en: 'This learning map is still being worked on.' }[language]
      : { de: 'Hier stehen die Kurse, deren Lernkarte schon fertig ist. Weitere folgen.',
        en: 'These are the courses whose learning map is finished. More will follow.' }[language],
    others: [
      ...(here && PUBLIC_MAP_LANDSCAPE_IDS.length ? [{ title: { de: 'Lineare Algebra', en: 'Linear Algebra' }[language], path: PUBLIC_LEARNING_MAP_PATH }] : []),
      ...FINISHED_SCHOOL_COURSES.filter(entry => !isHere(entry)).map(({ landscapeId, course }) => ({
        title: `${SCHOOL_SUBJECTS[landscapeId][language]} · ${SCHOOL_COURSES[course].title[language]}`,
        path: `/explorer?l=${landscapeId}&course=${course}&${OPEN_MAP_PARAMETER}=1` })),
    ],
    paths: { text: { de: 'Oder sieh dir einen ganzen Weg an:', en: 'Or look at a whole path:' }[language], entries: goalPathExamples(language) },
  }
}

export const opensLearningMapAtOnce = (search: string) => new URLSearchParams(search).get(OPEN_MAP_PARAMETER) === '1'

export const withoutOpenMapParameter = (search: string) => {
  const params = new URLSearchParams(search)
  params.delete(OPEN_MAP_PARAMETER)
  const rest = params.toString()
  return rest && `?${rest}`
}
