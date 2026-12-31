import type { ChampionRole } from '../components/ChampionRoleManager'
import { comicCoursePathForLandscape } from './comicLinks'
import { CANONICAL_GYMNASIUM_ROOT_ID } from './curriculumDisplay'
import { isMaturityLevel, isQualityLevel, levelOrder, type MaturityLevel, type QualityLevel } from './curriculumQualityPresentation'
import {
  buildGymnasiumSubjectQualityRows,
  getBuildingBlockProgress,
  getCourseQualityProfile,
  getCurriculumQualityStatus,
  getGymnasiumSubjectQualityStatus,
  getSchoolCourseQualities,
  getSubjectLevel,
  getVerifiedCourseMaturity,
  type BuildingBlockProgress,
  type CourseQualityProfile,
  type CurriculumHumanTrial,
  type CurriculumQualityStatus,
  type SchoolCourseQuality,
} from './curriculumQualityTrafficLight'
import { goalBookDefinitionForLanguage, goalBookRoute } from './goalBookPublicationRegistry'
import { startPageCourses } from './publicLearningMap'

export interface CurriculumSubjectQuality {
  landscapeId: string
  qualityStatus?: CurriculumQualityStatus | null
  humanTrial?: CurriculumHumanTrial | null
  subject: string
  maturity: MaturityLevel
  goals: number
  atomicGoals: number
  warnings: number
  failures: number
  buildingBlocks?: BuildingBlockProgress | null
  courses?: SchoolCourseQuality[] | null
}

/** A curriculum as `/api/ui/curricula` lists it. */
export interface CurriculumEntry {
  curriculumId: string
  title: string
  titleEn?: string
  description?: string
  descriptionEn?: string
  subject?: string
  totalAtomicGoals: number
  qualityMaturity?: MaturityLevel | null
  courseQualityProfile?: CourseQualityProfile | null
  qualityStatus?: CurriculumQualityStatus | null
  humanTrial?: CurriculumHumanTrial | null
  subjectQuality?: CurriculumSubjectQuality[]
  topLevelTopics?: string[]
  topLevelTopicsEn?: string[]
  champions: ChampionRole[]
}

/** A subject of the Gymnasium or a course of its own, with everything the curricula page tells about it. */
export interface OverviewEntry {
  /** The landscape, which names the look, the goal book and the comics. */
  id: string
  name: string
  goals: number
  level: QualityLevel | null
  status: CurriculumQualityStatus | null
  humanTrial: CurriculumHumanTrial | null
  courses: readonly SchoolCourseQuality[]
  blocks: BuildingBlockProgress | null
  champions: readonly ChampionRole[]
  goalBook: string | null
  comics: string | undefined
  /** Only a course of its own has its curriculum to itself. */
  curriculum: CurriculumEntry | null
}

type Language = 'de' | 'en'
export const curriculumTitle = (curriculum: CurriculumEntry, language: Language) => (language === 'en' && curriculum.titleEn) || curriculum.title
export const curriculumDescription = (curriculum: CurriculumEntry, language: Language) =>
  ((language === 'en' && curriculum.descriptionEn) || curriculum.description || '').trim()
export const curriculumTopics = ({ topLevelTopics = [], topLevelTopicsEn = [] }: CurriculumEntry, language: Language) =>
  language === 'en' && topLevelTopicsEn.length ? topLevelTopicsEn : topLevelTopics

const goalBook = (landscapeId: string, language: Language) => {
  const book = goalBookDefinitionForLanguage(landscapeId, language)
  return book ? goalBookRoute(book.bookId) : null
}

export function curriculaOverview(curricula: readonly CurriculumEntry[], language: Language) {
  const startPage = startPageCourses(language)
  const startPageName = (id: string) => startPage.find(({ landscapeId }) => landscapeId === id)?.name
  /** The order of the start page. What does not stand there follows with the highest level first, then by name. */
  const inOrder = (left: OverviewEntry, right: OverviewEntry) => {
    const [first, second] = [left, right].map((entry) => (startPage.findIndex(({ landscapeId }) => landscapeId === entry.id) + 1 || startPage.length + 1) * levelOrder.length
      - levelOrder.findIndex((level) => level === entry.level))
    return first - second || left.name.localeCompare(right.name, language)
  }
  const school = curricula.find(({ curriculumId }) => curriculumId === CANONICAL_GYMNASIUM_ROOT_ID)
  const subjects = (school ? buildGymnasiumSubjectQualityRows(school.topLevelTopics, school.topLevelTopicsEn, school.subjectQuality, language) : [])
    .map(({ subject, quality }): OverviewEntry => {
      const courses = getSchoolCourseQualities(quality?.courses)
      const level = getSubjectLevel(quality?.maturity, courses)
      const id = quality?.landscapeId ?? subject
      return {
        id, name: startPageName(id) ?? subject, goals: quality?.atomicGoals ?? 0, level: isQualityLevel(level) ? level : null,
        status: getGymnasiumSubjectQualityStatus(quality), humanTrial: quality?.humanTrial ?? null,
        courses, blocks: courses.length ? null : getBuildingBlockProgress(quality?.buildingBlocks),
        // A role names its subject by the subject itself or by its place in the curriculum, whose title is the subject's.
        champions: (school?.champions ?? []).filter(({ topicId, topicTitle }) => topicId === id || topicTitle === (quality?.subject ?? subject)),
        goalBook: goalBook(id, language), comics: comicCoursePathForLandscape(id, language), curriculum: null,
      }
    }).sort(inOrder)
  const ownCourses: OverviewEntry[] = [], others: CurriculumEntry[] = []
  for (const curriculum of curricula) {
    if (curriculum === school) continue
    const id = curriculum.curriculumId, profile = getCourseQualityProfile(curriculum), book = goalBook(id, language)
    if (!profile && !book && !curriculum.champions.length) { others.push(curriculum); continue }
    ownCourses.push({
      id, name: startPageName(id) ?? curriculumTitle(curriculum, language).split(' · ')[0], goals: curriculum.totalAtomicGoals,
      level: profile ? getVerifiedCourseMaturity(profile) : isMaturityLevel(curriculum.qualityMaturity) ? curriculum.qualityMaturity : null,
      status: getCurriculumQualityStatus(curriculum), humanTrial: curriculum.humanTrial ?? null,
      courses: [], blocks: getBuildingBlockProgress(profile?.buildingBlocks), champions: curriculum.champions,
      goalBook: book, comics: comicCoursePathForLandscape(id, language), curriculum,
    })
  }
  ownCourses.sort(inOrder)
  // As on the start page: in English the courses of their own come first, because the Gymnasium belongs to the German-speaking countries.
  const entries = language === 'en' ? [...ownCourses, ...subjects] : [...subjects, ...ownCourses]
  return {
    entries,
    /** What a visitor can open, look into or meet a champion of. Every other subject stands only on its level. */
    cards: entries.filter(({ goalBook, courses, blocks, champions, curriculum }) => goalBook || courses.length || blocks || champions.length || curriculum),
    others: others.sort((left, right) => curriculumTitle(left, language).localeCompare(curriculumTitle(right, language), language)),
    school: school && {
      goals: school.totalAtomicGoals, subjects: subjects.length,
      /** Champions of the whole Gymnasium. */
      champions: school.champions.filter((champion) => !subjects.some(({ champions }) => champions.includes(champion))),
    },
  }
}
