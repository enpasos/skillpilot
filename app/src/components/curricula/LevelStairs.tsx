import { BadgeCheck, UserRound } from 'lucide-react'
import type { CSSProperties } from 'react'
import type { OverviewEntry } from '../../utils/curriculaOverview'
import { getCurriculaViewCopy } from '../../utils/curriculaViewCopy'
import { courseMaturityCopy, getCurriculumQualityCopy, levelOrder, maturityClass, maturityCopy, type QualityLevel } from '../../utils/curriculumQualityPresentation'
import { SubjectSign } from '../courseBox/SubjectSign'
import { breakableName, subjectSign } from '../courseBox/subjectSigns'

type Language = 'de' | 'en'

function Standing({ entries, language }: { entries: readonly OverviewEntry[]; language: Language }) {
  const copy = getCurriculaViewCopy(language), { statusTitle } = getCurriculumQualityCopy(language)
  return <ul className="cur-standing">{entries.map((entry) => {
    const { look, sign } = subjectSign(entry.id, entry.name)
    return <li key={entry.id} className="cur-chip" data-look={look} data-testid="curriculum-quality-row"
      title={[entry.name, entry.level, statusTitle(entry.status), copy.goals(entry.goals.toLocaleString(language))].filter(Boolean).join(' · ')}>
      <span className="cur-chip-sign"><SubjectSign sign={sign} size={16} /></span>
      <span>{breakableName(entry.name)}</span>
      {entry.status === 'human_trial_in_progress' && <UserRound size={15} role="img" aria-label={copy.humanTrialSign} />}
      {entry.status === 'human_trial_completed' && <BadgeCheck size={15} role="img" aria-label={getCurriculumQualityCopy(language).statusLabels.human_trial_completed} />}
    </li>
  })}</ul>
}

/** The levels M0 to M9 as stairs: what each of them asks, and which subjects and courses stand on it. */
export function LevelStairs({ entries, language }: { entries: readonly OverviewEntry[]; language: Language }) {
  const { legend, beyond } = maturityCopy[language], { titles } = courseMaturityCopy[language]
  const noBaseline = language === 'de' ? 'Noch ohne Prüfstand' : 'No baseline yet'
  const title = (level: QualityLevel) => level === 'M0' ? noBaseline : titles[level]
  const unknown = entries.filter(({ level }) => level === null)
  return <>
    <dl className="cur-stairs">
      {[...levelOrder].reverse().map((level) => {
        const here = entries.filter((entry) => entry.level === level)
        return <div key={level} className="cur-step" data-step={level} data-empty={!here.length || undefined} style={{ '--step': levelOrder.indexOf(level) } as CSSProperties}>
          <dt className={`cur-tread ${maturityClass[level]}`}>{level}</dt>
          <dd className="cur-question"><strong>{title(level)}</strong><span>{level in beyond && <b>{beyond[level as keyof typeof beyond]} · </b>}{legend[level]}</span></dd>
          {here.length > 0 && <dd><Standing entries={here} language={language} /></dd>}
        </div>
      })}
    </dl>
    {unknown.length > 0 && <div className="cur-unknown"><p>{getCurriculaViewCopy(language).noLevel}</p><Standing entries={unknown} language={language} /></div>}
  </>
}
