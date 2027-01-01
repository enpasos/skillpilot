import { ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, ChevronDown, GraduationCap, Hammer, School } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { rememberPlace } from '../../hooks/useReturnToPlace'
import type { OverviewEntry } from '../../utils/curriculaOverview'
import { getCurriculaViewCopy } from '../../utils/curriculaViewCopy'
import { buildingBlockProgressText, getCurriculumQualityCopy, schoolCourseTitles } from '../../utils/curriculumQualityPresentation'
import { getCourseQualityProfile, type BuildingBlockProgress } from '../../utils/curriculumQualityTrafficLight'
import { courseLook, startPageCourses } from '../../utils/publicLearningMap'
import type { ChampionRole } from '../ChampionRoleManager'
import { CourseBox } from '../courseBox/CourseBox'
import { LEVEL_SIGNS } from '../courseBox/courseSigns'
import { subjectSign } from '../courseBox/subjectSigns'
import { CourseMaturityBadge, MaturityBadge, QualityStatusBadge } from '../CurriculumQualityBadge'

type Language = 'de' | 'en'
export const GITHUB_ISSUES = 'https://github.com/enpasos/skillpilot/issues'

/** One course of the subject: its level, and how many of its building blocks carry M9. */
function CourseLine({ course, name, sign: Sign, badge, blocks, language }: {
  course: string; name: string; sign: typeof School; badge: React.ReactNode; blocks: BuildingBlockProgress | null; language: Language
}) {
  return <li className="cur-course" data-course={course}>
    <span className="cur-course-name"><Sign size={15} aria-hidden="true" />{name}</span>
    {badge}
    {blocks && <span className="cur-blocks" role="img" data-testid="building-block-progress" title={buildingBlockProgressText(blocks, language)}
      aria-label={buildingBlockProgressText(blocks, language)} style={{ '--share': blocks.awardedBlocks / blocks.blocks } as CSSProperties}>
      <i /><span>{blocks.awardedBlocks} / {blocks.blocks}</span></span>}
  </li>
}

export function ChampionLine({ champion, language, told }: {
  champion: ChampionRole
  language: Language
  /** The status that already stands beside the champion. */
  told?: OverviewEntry['status']
}) {
  const copy = getCurriculaViewCopy(language), { statusLabels } = getCurriculumQualityCopy(language)
  const trial = champion.trial?.state === 'not_started' ? null : champion.trial, certified = trial?.state === 'completed'
  const status = certified ? 'human_trial_completed' : trial?.state === 'in_progress' ? 'human_trial_in_progress' : null
  return <li className="cur-champion">
    <span>
      <a href={`https://github.com/${champion.githubId}`} target="_blank" rel="noopener noreferrer">@{champion.githubId}</a>
      {certified && <BadgeCheck size={15} aria-hidden="true" />}
    </span>
    <span>{copy.learningProgress(champion.masteredCount ?? 0, champion.totalTopicGoals)}</span>
    {trial && <>
      {(!status || status !== told) && <span>{status ? statusLabels[status] : copy.trialPaused}</span>}
      <span>{copy.trialScope}: {trial.scopeLabel}{trial.scopeCoverage === 'partial' && ` · ${copy.partialTrial}`}</span>
      <span>{copy.practiceEvidence(trial.practicedGoals, trial.requiredGoals)}</span>
    </>}
    {champion.skillpilotIdMasked && <span>{copy.learnerId(champion.skillpilotIdMasked)}</span>}
  </li>
}

/** Who tries the subject out, and how far that reaches. The scope of a trial is told with it, in full after a click. */
function TrialState({ entry, language }: { entry: OverviewEntry; language: Language }) {
  const copy = getCurriculaViewCopy(language), { partialScope } = getCurriculumQualityCopy(language)
  const badge = <QualityStatusBadge status={entry.status} language={language} />
  const partial = entry.humanTrial?.state === 'in_progress' && entry.humanTrial.scopeCoverage === 'partial' ? entry.humanTrial : null
  if (!entry.champions.length && !partial) return <div className="cur-state">{badge}</div>
  const names = [...new Set(entry.champions.map(({ githubId }) => `@${githubId}`))]
  const told = entry.champions.some(({ trial }) => trial?.scopeLabel === partial?.scopeLabel)
  return <details className="cur-state">
    <summary>{badge}<span>{[...names, ...partial ? [partialScope] : []].join(' · ')}<ChevronDown size={14} aria-hidden="true" /></span></summary>
    <ul>
      {partial && !told && <li className="cur-champion"><span>{copy.trialScope}: {partial.scopeLabel}</span></li>}
      {entry.champions.map((champion, index) => <ChampionLine key={champion.id ?? index} champion={champion} language={language} told={entry.status} />)}
    </ul>
  </details>
}

/** A subject as the start page shows it, with its courses, its champions and the way to its goals. The whole card opens the goals. */
export function SubjectCard({ entry, language, details }: {
  entry: OverviewEntry
  language: Language
  /** Evidence and description of a course of its own, which open below the card. */
  details?: { id: string; name: string; open: boolean; toggle: () => void }
}) {
  const copy = getCurriculaViewCopy(language)
  const { look, sign } = subjectSign(entry.id, entry.name)
  const box = startPageCourses(language).find(({ landscapeId }) => landscapeId === entry.id)
  const profile = entry.curriculum && getCourseQualityProfile(entry.curriculum)
  const level = <MaturityBadge level={entry.level} language={language} />
  const [levelTitle, levelSign] = box ? [box.levelTitle, box.level === 'school' ? School : GraduationCap]
    : entry.curriculum ? [copy.independentCourse, GraduationCap] : [copy.inProgress, Hammer]
  return <li id={entry.id} className="lum-course cur-card" data-look={look} data-level={box?.level} data-testid="curricula-subject">
    <div className="cur-head">
      <CourseBox look={courseLook(entry.id)} sign={sign} place={box?.place ?? (entry.curriculum ? entry.curriculum.subject ?? '' : 'Gymnasium')}
        name={entry.name} level={levelTitle} levelSign={levelSign} />
    </div>
    <div className="cur-body">
      {(entry.courses.length > 0 || entry.blocks || profile) && <ul className="cur-courses" data-testid="school-course-quality">
        {entry.courses.map(({ course, level, buildingBlocks }) => <CourseLine key={course} course={course} name={schoolCourseTitles[language][course]}
          sign={LEVEL_SIGNS[course]} badge={<MaturityBadge level={level} language={language} />} blocks={buildingBlocks} language={language} />)}
        {!entry.courses.length && <CourseLine course="all" name={copy.wholeCourse} sign={levelSign} blocks={entry.blocks} language={language}
          badge={profile ? <CourseMaturityBadge profile={profile} language={language} /> : level} />}
      </ul>}
      {!entry.courses.length && !entry.blocks && !profile && level}
      <TrialState entry={entry} language={language} />
      {details && <button type="button" className="cur-details-toggle" aria-expanded={details.open} aria-controls={details.id} onClick={details.toggle}>
        {details.name}<ChevronDown size={15} aria-hidden="true" /></button>}
    </div>
    <div className="cur-foot">
      {entry.goalBook
        ? <Link to={entry.goalBook} className="cur-open" aria-label={`${entry.name}: ${copy.openGoals}`} onClick={() => rememberPlace(entry.id)}>
            {copy.openGoals}<ArrowRight size={17} aria-hidden="true" /></Link>
        : <a href={GITHUB_ISSUES} className="cur-open" target="_blank" rel="noopener noreferrer" aria-label={`${entry.name}: ${copy.otherAction}`}>
            {copy.otherAction}<ArrowUpRight size={17} aria-hidden="true" /></a>}
      {entry.comics && <a href={entry.comics} className="cur-more" data-testid="curriculum-comics-link" onClick={() => rememberPlace(entry.id)}>
        <BookOpen size={15} aria-hidden="true" />{copy.comics}</a>}
    </div>
  </li>
}
