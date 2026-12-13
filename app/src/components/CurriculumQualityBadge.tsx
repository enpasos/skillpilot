import React from 'react'
import { BadgeCheck, CircleDashed, FlaskConical } from 'lucide-react'
import {
  getCurriculumQualityCopy, isMaturityLevel, maturityClass, maturityCopy, maturityOrder,
  courseMaturityCopy, qualityStatusBadgeClass, type CurriculumQualityStatus,
} from '../utils/curriculumQualityPresentation'
import { getVerifiedCourseMaturity, type CourseQualityProfile } from '../utils/curriculumQualityStatus'

export const MaturityBadge = ({ level, language = 'de', scope = 'curriculum' }: {
  level: unknown; language?: 'de' | 'en'; scope?: 'curriculum' | 'route'
}): React.ReactElement => {
  const copy = maturityCopy[language]
  if (!isMaturityLevel(level)) return <span className="text-xs text-text-secondary">{copy.unknown}</span>
  const description = scope === 'route' ? `${copy.routeLabel}: ${level}`
    : `${copy.label} ${level}: ${copy.legend[level]}`
  return <span data-maturity={level}
    className={`inline-flex shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold ${maturityClass[level]}`}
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

export const QualityLegend = ({ language = 'de' }: { language?: 'de' | 'en' }): React.ReactElement => (
  <div>
    <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">{maturityCopy[language].legendTitle}</div>
    <dl className="mt-2 grid gap-x-4 gap-y-2 text-xs text-text-secondary sm:grid-cols-2 lg:grid-cols-3">
      {maturityOrder.map((level) => <div key={level} className="flex min-w-0 items-start gap-2">
        <dt><MaturityBadge level={level} language={language} /></dt><dd>{maturityCopy[language].legend[level]}</dd>
      </div>)}
      <div className="flex min-w-0 items-start gap-2" data-maturity-target="M8">
        <dt className="shrink-0">
          <span className="inline-flex rounded-full border border-dashed border-border-color px-2 py-0.5 text-xs font-semibold">M8</span>
        </dt>
        <dd><span className="font-semibold">{maturityCopy[language].planned}: </span>{maturityCopy[language].legend.M8}</dd>
      </div>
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
  const description = `${copy.label} ${level} · ${scope}: ${copy.stages[level].description}`
  return <span data-course-maturity={level}
    className={`inline-flex shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold ${maturityClass[level]}`}
    aria-label={description} title={description}>{level}{profile.scope === 'partial' ? ` · ${copy.partialScope}` : ''}</span>
}

export const CourseQualityLadder = ({ profile, language = 'de' }: {
  profile: CourseQualityProfile; language?: 'de' | 'en'
}): React.ReactElement => {
  const copy = courseMaturityCopy[language]
  const current = getVerifiedCourseMaturity(profile)
  const currentBinding = profile.bindingStatus === 'current'
  return <section data-testid="unit-course-quality-ladder"
    className="mt-4 rounded-xl border border-border-color bg-white/60 p-3 dark:bg-slate-900/30">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">{copy.title}</h3>
      {current && <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
        {copy.current}: <CourseMaturityBadge profile={profile} language={language} />
      </span>}
    </div>
    {!current && <p className="mt-1 text-xs text-text-secondary">
      {profile.bindingStatus === 'stale' ? copy.stale
        : profile.bindingStatus === 'unavailable' ? copy.unavailable : copy.noAward}
    </p>}
    <dl className="mt-3 grid gap-x-4 gap-y-3 text-xs [grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr))]">
      {profile.levels.map(({ level, status, evidence }) => {
        const effectiveStatus = level === 'M8' && current !== 'M8' ? 'planned' : currentBinding ? status : 'not_evidenced'
        const state = effectiveStatus === 'verified' ? copy.verified
          : effectiveStatus === 'partial' ? copy.partial
            : effectiveStatus === 'planned' ? copy.planned : copy.notEvidenced
        const badgeClass = effectiveStatus === 'verified' ? maturityClass[level]
          : effectiveStatus === 'partial'
            ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-200'
            : 'border-border-color text-text-secondary'
        const links = [...new Set(evidence)].filter((link) => {
          try {
            const url = new URL(link)
            return url.protocol === 'https:' && !url.username && !url.password
          } catch {
            return false
          }
        })
        const evidenceName = (index: number) => `${level}: ${copy.stages[level].title} · ${copy.evidence} ${index + 1}/${links.length}`
        return <div key={level} data-course-milestone={level} data-evidence-status={effectiveStatus}
          className="min-w-0">
          <dt className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
            <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${effectiveStatus === 'planned' ? 'border-dashed' : ''} ${badgeClass}`}>{level}</span>
            <span className="font-medium text-text-primary">{copy.stages[level].title}</span>
          </dt>
          <dd className="mt-1 min-w-0 text-text-secondary">
            <span>{copy.stages[level].description}</span>
            <div className={`mt-0.5 flex flex-wrap items-start gap-x-2 gap-y-1 ${effectiveStatus === 'partial' ? 'text-amber-800 dark:text-amber-300' : ''}`}>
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
