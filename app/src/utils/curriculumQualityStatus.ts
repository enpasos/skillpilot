/** Ordered from weakest to strongest evidence; the quality filter reads this order as a ladder. */
export const curriculumQualityStatuses = [
  'experimental', 'machine_qa', 'human_trial_in_progress', 'human_trial_completed',
] as const
export type CurriculumQualityStatus = typeof curriculumQualityStatuses[number]
export type CurriculumQualityFilter = CurriculumQualityStatus | 'all'
export const courseQualityMaturityLevels = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9'] as const
export type CourseQualityMaturityLevel = typeof courseQualityMaturityLevels[number]
export const centralMaturityEvidenceUrl = 'https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/learning-unit-quality-status.json'
export const centralLearningEvidenceUrl = 'https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/building-block-quality-status.json'
/** How many building blocks of a course or subject carry M9. */
export interface BuildingBlockProgress {
  blocks: number
  awardedBlocks: number
}
/** The courses of a school subject: the lower stage, the basic and the advanced course. */
export const schoolCourses = ['seki', 'gk', 'lk'] as const
export type SchoolCourse = typeof schoolCourses[number]
/** A course starts from the level of its subject and reaches M8 and M9 on its own. */
export interface SchoolCourseQuality {
  course: SchoolCourse
  level: 'M0' | CourseQualityMaturityLevel
  buildingBlocks: BuildingBlockProgress | null
}
export interface CourseQualityProfile {
  profileId: 'unit-course-v1'
  scope: 'full' | 'partial'
  bindingStatus: 'current' | 'stale' | 'unavailable'
  highestVerifiedLevel: CourseQualityMaturityLevel | null
  centralAward?: {
    rulesVersion: 'learning-unit-quality-v2'
    offeringId: string
    contentSha256: string
    projectionSha256: string
    evidenceSha256: string
    units: number
    understandingGoals: number
    assessments: number
  } | null
  buildingBlocks?: BuildingBlockProgress | null
  levels: {
    level: CourseQualityMaturityLevel
    status: 'verified' | 'partial' | 'not_evidenced' | 'planned'
    evidence: string[]
  }[]
}

export interface CurriculumHumanTrial {
  state: 'not_started' | 'in_progress' | 'completed'
  scopeLabel: string
  scopeCoverage: 'full' | 'partial'
  requiredGoals: number
  practicedGoals: number
}
export interface CurriculumQualityProjection {
  qualityStatus?: CurriculumQualityStatus | null
  humanTrial?: CurriculumHumanTrial | null
  courseQualityProfile?: CourseQualityProfile | null
}
export interface CurriculumQualityCandidate extends CurriculumQualityProjection {
  curriculumId: string
  qualityMaturity?: string | null
  subjectQuality?: readonly CurriculumQualityProjection[] | null
}
export interface GymnasiumSubjectQualityLike extends CurriculumQualityProjection {
  subject: string
  maturity?: string | null
}
export interface GymnasiumSubjectQualityRow<Quality extends GymnasiumSubjectQualityLike> {
  subject: string
  quality: Quality | null
}
export const CURRICULUM_QUALITY_FILTER_AVAILABLE = true

/** A missing or unknown server status never becomes a quality judgement. */
export const getCurriculumQualityStatus = (
  candidate: { qualityStatus?: unknown } | null | undefined,
): CurriculumQualityStatus | null => {
  const status = candidate?.qualityStatus
  return curriculumQualityStatuses.includes(status as CurriculumQualityStatus)
    ? status as CurriculumQualityStatus : null
}
export const getGymnasiumSubjectQualityStatus = getCurriculumQualityStatus
/** A count that contradicts itself is shown nowhere. */
export const getBuildingBlockProgress = (value: unknown): BuildingBlockProgress | null => {
  const { blocks, awardedBlocks } = (value ?? {}) as Record<string, unknown>
  return typeof blocks === 'number' && Number.isSafeInteger(blocks) && blocks > 0
    && typeof awardedBlocks === 'number' && Number.isSafeInteger(awardedBlocks) && awardedBlocks >= 0
    && awardedBlocks <= blocks ? { blocks, awardedBlocks } : null
}
/** The courses the server reports for a school subject; an unknown course or level leaves all of them out. */
export const getSchoolCourseQualities = (value: unknown): SchoolCourseQuality[] => {
  if (!Array.isArray(value)) return []
  const rows = value.map(({ course, level, buildingBlocks }: Record<string, unknown>) => ({
    course: course as SchoolCourse, level: level as SchoolCourseQuality['level'], buildingBlocks: getBuildingBlockProgress(buildingBlocks) }))
  return rows.every(({ course, level }) => schoolCourses.includes(course) && (level === 'M0' || courseQualityMaturityLevels.includes(level)))
    && new Set(rows.map(({ course }) => course)).size === rows.length ? rows : []
}
/** A subject stands at the lowest level of its courses. */
export const getSubjectLevel = (maturity: string | null | undefined, courses: readonly SchoolCourseQuality[]) =>
  courses.length ? courses.map(({ level }) => level).sort()[0] : maturity
/** Only an explicit, complete server profile selects the course ladder. */
export const getCourseQualityProfile = (
  candidate: { curriculumId?: string; courseQualityProfile?: unknown } | null | undefined,
): CourseQualityProfile | null => {
  const value = candidate?.courseQualityProfile
  if (!value || typeof value !== 'object') return null
  const profile = value as Record<string, unknown>
  if (profile.profileId !== 'unit-course-v1'
    || !['full', 'partial'].includes(profile.scope as string)
    || !['current', 'stale', 'unavailable'].includes(profile.bindingStatus as string)
    || !(profile.highestVerifiedLevel === null
      || courseQualityMaturityLevels.includes(profile.highestVerifiedLevel as CourseQualityMaturityLevel))
    || !Array.isArray(profile.levels) || profile.levels.length !== courseQualityMaturityLevels.length) return null
  const central = profile.centralAward as Record<string, unknown> | null | undefined
  // M8 and M9 are awarded centrally: the map of the whole course, then the learning in all its building blocks.
  const mapStands = profile.highestVerifiedLevel === 'M8' || profile.highestVerifiedLevel === 'M9'
  const learningHolds = profile.highestVerifiedLevel === 'M9'
  const blocks = getBuildingBlockProgress(profile.buildingBlocks)
  if (learningHolds && (!blocks || blocks.awardedBlocks !== blocks.blocks)) return null
  if (mapStands) {
    if (profile.scope !== 'full' || profile.bindingStatus !== 'current' || !central
      || central.rulesVersion !== 'learning-unit-quality-v2' || !candidate?.curriculumId
      || central.offeringId !== candidate.curriculumId
      || ![central.contentSha256, central.projectionSha256, central.evidenceSha256]
        .every(value => typeof value === 'string' && /^sha256:[0-9a-f]{64}$/.test(value))
      || ![central.units, central.understandingGoals, central.assessments]
        .every(value => typeof value === 'number' && Number.isSafeInteger(value) && value > 0)) return null
  } else if (central != null || profile.buildingBlocks != null) return null
  const validLevels = profile.levels.every((item: unknown, index: number) => {
    if (!item || typeof item !== 'object') return false
    const row = item as Record<string, unknown>
    if (row.level !== courseQualityMaturityLevels[index]
      || !['verified', 'partial', 'not_evidenced', 'planned'].includes(row.status as string)
      || !Array.isArray(row.evidence) || !row.evidence.every((link: unknown) => typeof link === 'string')) return false
    if (row.level === 'M9') return learningHolds
      ? row.status === 'verified' && row.evidence.includes(centralLearningEvidenceUrl)
      : row.status === (mapStands && blocks?.awardedBlocks ? 'partial' : 'planned')
    if (row.level === 'M8') return mapStands
      ? row.status === 'verified' && row.evidence.includes(centralMaturityEvidenceUrl) : row.status === 'planned'
    return !mapStands || (row.status === 'verified' && row.evidence.length > 0)
  })
  return validLevels ? value as CourseQualityProfile : null
}

/** A stale binding or a gap in earlier evidence cannot display an awarded course level. */
export const getVerifiedCourseMaturity = (
  profile: CourseQualityProfile,
): CourseQualityProfile['highestVerifiedLevel'] => {
  if (profile.bindingStatus !== 'current' || !profile.highestVerifiedLevel) return null
  if (['M8', 'M9'].includes(profile.highestVerifiedLevel) && !getCourseQualityProfile({
    curriculumId: profile.centralAward?.offeringId, courseQualityProfile: profile,
  })) return null
  const index = courseQualityMaturityLevels.indexOf(profile.highestVerifiedLevel)
  return profile.levels.slice(0, index + 1).every((item) => item.status === 'verified')
    ? profile.highestVerifiedLevel : null
}
/**
 * The filter names a minimum: a status matches when it is the chosen step or a later one.
 * A missing status is no quality judgement and matches only 'all'.
 */
export const matchesCurriculumQualityFilter = (
  status: CurriculumQualityStatus | null,
  filter: CurriculumQualityFilter,
): boolean => filter === 'all' || (
  status !== null
  && curriculumQualityStatuses.indexOf(status) >= curriculumQualityStatuses.indexOf(filter)
)
export const filterCurriculaByQuality = <Candidate extends CurriculumQualityCandidate>(
  candidates: readonly Candidate[],
  filter: CurriculumQualityFilter,
  currentCurriculumId?: string,
): Candidate[] => candidates.filter((candidate) => (
  candidate.curriculumId === currentCurriculumId
  || matchesCurriculumQualityFilter(getCurriculumQualityStatus(candidate), filter)
  || (candidate.subjectQuality ?? []).some((subject) => (
    matchesCurriculumQualityFilter(getCurriculumQualityStatus(subject), filter)
  ))
))
export const buildGymnasiumSubjectQualityRows = <Quality extends GymnasiumSubjectQualityLike>(
  topLevelTopics: readonly string[] | undefined,
  topLevelTopicsEn: readonly string[] | undefined,
  subjectQuality: readonly Quality[] | undefined,
  language: 'de' | 'en',
): GymnasiumSubjectQualityRow<Quality>[] => {
  if (subjectQuality?.length) {
    return subjectQuality.map((quality) => {
      if (language !== 'en') return { subject: quality.subject, quality }
      // Labels select a translation only; they never determine quality.
      const topicIndex = topLevelTopics?.findIndex((topic) => (
        topic.trim().toLocaleLowerCase('de-DE') === quality.subject.trim().toLocaleLowerCase('de-DE')
      )) ?? -1
      return {
        subject: topicIndex >= 0 ? (topLevelTopicsEn?.[topicIndex] || quality.subject) : quality.subject,
        quality,
      }
    })
  }
  const topics = language === 'en' && topLevelTopicsEn?.length ? topLevelTopicsEn : topLevelTopics
  return (topics ?? []).map((subject) => ({ subject, quality: null }))
}
