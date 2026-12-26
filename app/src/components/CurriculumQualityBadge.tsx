import React from 'react'
import { BadgeCheck, CircleDashed, FlaskConical } from 'lucide-react'
import {
  getCurriculumQualityCopy, isQualityLevel, maturityClass, maturityCopy, maturityOrder,
  buildingBlockProgressText, courseMaturityCopy, qualityStatusBadgeClass, schoolCourseTitles, type CurriculumQualityStatus,
} from '../utils/curriculumQualityPresentation'
import {
  getBuildingBlockProgress, getVerifiedCourseMaturity, type BuildingBlockProgress, type CourseQualityProfile, type SchoolCourseQuality,
} from '../utils/curriculumQualityStatus'

const maturityBadgeClass = (level: keyof typeof maturityClass) =>
  `inline-flex shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold ${maturityClass[level]}`

export const MaturityBadge = ({ level, language = 'de', scope = 'curriculum' }: {
  level: unknown; language?: 'de' | 'en'; scope?: 'curriculum' | 'route'
}): React.ReactElement => {
  const copy = maturityCopy[language]
  if (!isQualityLevel(level)) return <span className="text-xs text-text-secondary">{copy.unknown}</span>
  const description = scope === 'route' ? `${copy.routeLabel}: ${level}`
    : `${copy.label} ${level}: ${copy.legend[level]}`
  return <span data-maturity={level}
    className={maturityBadgeClass(level)}
    aria-label={description} title={description}>{level}</span>
}

export const QualityStatusBadge = ({ status, language = 'de' }: {
  status: CurriculumQualityStatus | null; language?: 'de' | 'en'
}): React.ReactElement => {
  const copy = getCurriculumQualityCopy(language)
  if (status == null) return <span className="text-xs text-text-secondary">{copy.unknownLabel}</span>
  const Icon = status === 'human_trial_completed' ? BadgeCheck
    : status === 'experimental' ? FlaskConical : CircleDashed
  return <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${qualityStatusBadgeClass[status]}`}>
    <Icon size={14} aria-hidden="true" /><span>{copy.statusLabels[status]}</span>
  </span>
}

/** How far a subject has come on the way to M9, beside the level it has reached as a whole. */
export const BuildingBlockProgressLine = ({ progress, language = 'de' }: {
  progress: BuildingBlockProgress; language?: 'de' | 'en'
}): React.ReactElement => <span data-testid="building-block-progress" className="text-text-secondary">
  {buildingBlockProgressText(progress, language)}
</span>

/** Each course of a school subject with its own level and the building blocks that carry M9. */
export const SchoolCourseLines = ({ courses, language = 'de' }: {
  courses: readonly SchoolCourseQuality[]; language?: 'de' | 'en'
}): React.ReactElement => <ul className="col-span-full grid min-w-0 gap-1 text-text-secondary" data-testid="school-course-quality">
  {courses.map(({ course, level, buildingBlocks }) => <li key={course} data-course={course} className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
    <span className="min-w-24">{schoolCourseTitles[language][course]}</span>
    <MaturityBadge level={level} language={language} />
    {buildingBlocks && <BuildingBlockProgressLine progress={buildingBlocks} language={language} />}
  </li>)}
</ul>

export const QualityLegend = ({ language = 'de' }: { language?: 'de' | 'en' }): React.ReactElement => (
  <div>
    <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">{maturityCopy[language].legendTitle}</div>
    <dl className="mt-2 grid gap-x-4 gap-y-2 text-xs text-text-secondary sm:grid-cols-2 lg:grid-cols-3">
      {maturityOrder.map((level) => <div key={level} className="flex min-w-0 items-start gap-2">
        <dt><MaturityBadge level={level} language={language} /></dt><dd>{maturityCopy[language].legend[level]}</dd>
      </div>)}
      {(['M8', 'M9'] as const).map((level) => <div key={level} className="flex min-w-0 items-start gap-2" data-maturity-target={level}>
        <dt className="shrink-0">
          <span className={maturityBadgeClass(level)}>{level}</span>
        </dt>
        <dd><span className="font-semibold">{maturityCopy[language].beyond[level]} · </span>{maturityCopy[language].legend[level]}</dd>
      </div>)}
    </dl>
    <p className="mt-3 text-xs text-text-secondary">{getCurriculumQualityCopy(language).trialExplanation}</p>
  </div>
)

export const CourseMaturityBadge = ({ profile, language = 'de' }: {
  profile: CourseQualityProfile; language?: 'de' | 'en'
}): React.ReactElement | null => {
  const level = getVerifiedCourseMaturity(profile)
  if (!level) return null
  const copy = courseMaturityCopy[language]
  const scope = profile.scope === 'partial' ? copy.partialScope : copy.fullScope
  const description = `${copy.label} ${level} · ${scope}: ${copy.legend[level]}`
  return <span data-course-maturity={level}
    className={maturityBadgeClass(level)}
    aria-label={description} title={description}>{level}{profile.scope === 'partial' ? ` · ${copy.partialScope}` : ''}</span>
}

export const CourseQualityLadder = ({ profile, language = 'de' }: {
  profile: CourseQualityProfile; language?: 'de' | 'en'
}): React.ReactElement => {
  const copy = courseMaturityCopy[language]
  const current = getVerifiedCourseMaturity(profile)
  const currentBinding = profile.bindingStatus === 'current'
  const mapStands = current === 'M8' || current === 'M9'
  const blocks = mapStands ? getBuildingBlockProgress(profile.buildingBlocks) : null
  return <section data-testid="unit-course-quality-ladder"
    className="mt-4 rounded-xl border border-border-color bg-white/60 p-3 dark:bg-slate-900/30">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">{copy.title}</h3>
      {current && <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
        {copy.current}: <CourseMaturityBadge profile={profile} language={language} />
        {current === 'M8' && blocks && <BuildingBlockProgressLine progress={blocks} language={language} />}
      </span>}
    </div>
    {!current && <p className="mt-1 text-xs text-text-secondary">
      {profile.bindingStatus === 'stale' ? copy.stale
        : profile.bindingStatus === 'unavailable' ? copy.unavailable : copy.noAward}
    </p>}
    <dl className="mt-3 grid gap-x-4 gap-y-3 text-xs [grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr))]">
      {profile.levels.map(({ level, status, evidence }) => {
        const effectiveStatus = ['M8', 'M9'].includes(level) && !mapStands ? 'planned' : currentBinding ? status : 'not_evidenced'
        const state = effectiveStatus === 'verified' ? copy.verified
          : level === 'M9' && effectiveStatus === 'partial' && blocks ? buildingBlockProgressText(blocks, language)
          : effectiveStatus === 'partial' ? copy.partial
            : effectiveStatus === 'planned' ? copy.planned : copy.notEvidenced
        const links = [...new Set(evidence)].filter((link) => {
          try {
            const url = new URL(link)
            return url.protocol === 'https:' && !url.username && !url.password
          } catch {
            return false
          }
        })
        const evidenceName = (index: number) => `${level}: ${copy.titles[level]} · ${copy.evidence} ${index + 1}/${links.length}`
        return <div key={level} data-course-milestone={level} data-evidence-status={effectiveStatus}
          className="flex min-w-0 flex-col">
          <dt className="flex items-center gap-1.5">
            <span className={maturityBadgeClass(level)}>{level}</span>
            <span className="font-medium text-text-primary">{copy.titles[level]}</span>
          </dt>
          <dd className="mt-1 flex min-w-0 flex-1 flex-col text-text-secondary">
            <span>{copy.legend[level]}</span>
            <div className={`mt-auto flex flex-wrap items-start gap-x-2 gap-y-1 pt-0.5 font-medium ${effectiveStatus === 'partial' ? 'text-amber-800 dark:text-amber-300' : ''}`}>
              {links.length > 0 ? <a href={links[0]} target="_blank" rel="noopener noreferrer"
                aria-label={`${evidenceName(0)} · ${state}`}
                className="underline underline-offset-2">{state}</a> : <span>{state}</span>}
              {links.length > 1 && <details className="min-w-0">
                <summary className="cursor-pointer underline underline-offset-2" aria-label={`${level}: ${copy.moreEvidence} (${links.length - 1})`}>+{links.length - 1}</summary>
                <span className="mt-1 flex flex-wrap gap-2">
                  {links.slice(1).map((link, index) => <a key={link} href={link} target="_blank" rel="noopener noreferrer"
                    aria-label={evidenceName(index + 1)} className="underline underline-offset-2">{copy.evidence} {index + 2}</a>)}
                </span>
              </details>}
            </div>
          </dd>
        </div>
      })}
    </dl>
    <p className="mt-3 border-t border-border-color pt-2 text-xs text-text-secondary">
      {getCurriculumQualityCopy(language).trialExplanation}
    </p>
  </section>
}
