import { Plus } from 'lucide-react'
import type { CoursePlanCopy } from '../utils/coursePlanCopy'
import type { OpenPlanTopics } from '../utils/coursePlanOpenTopics'
import { plainMathText } from '../utils/plainMathText'
import { InlineMathText } from './InlineMathText'

/** What is not in the plan yet. A click prepares it as the next section. */
export function CoursePlanOpenTopics({ parts, isBusy, copy, onPlan }: {
  parts: readonly OpenPlanTopics[]
  isBusy: boolean
  copy: CoursePlanCopy
  onPlan: (goalId: string) => void
}) {
  return <ul className="tr-plan-open" data-testid="course-plan-open-topics">
    {parts.map(({ id, title, topics }) => <li key={id}>
      {(topics.length > 1 || topics[0].id !== id) && <h4><InlineMathText text={title} /></h4>}
      <div>{topics.map(topic => <button key={topic.id} type="button" className="ls-pill" disabled={isBusy} aria-label={copy.planTopic(plainMathText(topic.title), topic.count)} onClick={() => onPlan(topic.id)}>
        <Plus size={15} aria-hidden="true" /><InlineMathText text={topic.title} /><small>{copy.openGoalsIn(topic.count)}</small>
      </button>)}</div>
    </li>)}
  </ul>
}
