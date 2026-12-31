import { ChevronDown } from 'lucide-react'
import { curriculumDescription, curriculumTitle, curriculumTopics, type CurriculumEntry } from '../../utils/curriculaOverview'
import { getCurriculaViewCopy } from '../../utils/curriculaViewCopy'
import { getCurriculumQualityStatus } from '../../utils/curriculumQualityTrafficLight'
import { QualityStatusBadge } from '../CurriculumQualityBadge'
import { MathText } from '../MathText'

type Language = 'de' | 'en'

export function CurriculumFacts({ curriculum, language }: { curriculum: CurriculumEntry; language: Language }) {
  const description = curriculumDescription(curriculum, language), topics = curriculumTopics(curriculum, language)
  return <>
    {description && <p className="cur-description" data-testid="curriculum-description"><MathText text={description} /></p>}
    {topics.length > 0 && <ul className="cur-topics">{topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>}
  </>
}

/** Everything that stands on no level yet, out of the way until somebody asks for it. */
export function OtherCurricula({ curricula, language }: { curricula: readonly CurriculumEntry[]; language: Language }) {
  const copy = getCurriculaViewCopy(language)
  if (!curricula.length) return null
  return <details className="cur-others" data-testid="other-curricula">
    <summary><span><strong>{copy.otherCurricula(curricula.length)}</strong><small>{copy.otherCurriculaDescription}</small></span><ChevronDown size={20} aria-hidden="true" /></summary>
    <ul>{curricula.map((curriculum) => {
      const status = getCurriculumQualityStatus(curriculum)
      return <li key={curriculum.curriculumId}>
        <details>
          <summary><span><strong>{curriculumTitle(curriculum, language)}</strong>
            {curriculum.totalAtomicGoals > 0 && <small>{copy.goals(curriculum.totalAtomicGoals.toLocaleString(language))}</small>}</span>
            {status && <QualityStatusBadge status={status} language={language} />}
            <ChevronDown size={16} aria-hidden="true" /></summary>
          <CurriculumFacts curriculum={curriculum} language={language} />
        </details>
      </li>
    })}</ul>
  </details>
}
