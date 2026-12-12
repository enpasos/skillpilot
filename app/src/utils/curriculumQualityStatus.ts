/** Ordered from weakest to strongest evidence; the quality filter reads this order as a ladder. */
export const curriculumQualityStatuses = [
  'experimental', 'machine_qa', 'human_trial_in_progress', 'human_trial_completed',
] as const
export type CurriculumQualityStatus = typeof curriculumQualityStatuses[number]
export type CurriculumQualityFilter = CurriculumQualityStatus | 'all'
export const courseQualityMaturityLevels = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'] as const
export type CourseQualityMaturityLevel = typeof courseQualityMaturityLevels[number]
export interface CourseQualityProfile {
  profileId: 'unit-course-v1'
  scope: 'full' | 'partial'
  bindingStatus: 'current' | 'stale' | 'unavailable'
  highestVerifiedLevel: Exclude<CourseQualityMaturityLevel, 'M8'> | null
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
/** Only an explicit, complete server profile selects the course ladder. */
export const getCourseQualityProfile = (
  candidate: { courseQualityProfile?: unknown } | null | undefined,
): CourseQualityProfile | null => {
  const value = candidate?.courseQualityProfile
  if (!value || typeof value !== 'object') return null
  const profile = value as Record<string, unknown>
  if (profile.profileId !== 'unit-course-v1'
    || !['full', 'partial'].includes(profile.scope as string)
    || !['current', 'stale', 'unavailable'].includes(profile.bindingStatus as string)
    || !(profile.highestVerifiedLevel === null
      || courseQualityMaturityLevels.slice(0, -1).includes(profile.highestVerifiedLevel as CourseQualityMaturityLevel))
    || !Array.isArray(profile.levels) || profile.levels.length !== courseQualityMaturityLevels.length) return null
  const validLevels = profile.levels.every((item: unknown, index: number) => {
    if (!item || typeof item !== 'object') return false
    const row = item as Record<string, unknown>
    return row.level === courseQualityMaturityLevels[index]
      && ['verified', 'partial', 'not_evidenced', 'planned'].includes(row.status as string)
      && (row.level !== 'M8' || row.status === 'planned')
      && Array.isArray(row.evidence) && row.evidence.every((link: unknown) => typeof link === 'string')
  })
  return validLevels ? value as CourseQualityProfile : null
}

/** A stale binding or a gap in earlier evidence cannot display an awarded course level. */
export const getVerifiedCourseMaturity = (
  profile: CourseQualityProfile,
): CourseQualityProfile['highestVerifiedLevel'] => {
  if (profile.bindingStatus !== 'current' || !profile.highestVerifiedLevel) return null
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
