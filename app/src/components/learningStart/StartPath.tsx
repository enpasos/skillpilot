import { Bot, KeyRound, Map, type LucideIcon } from 'lucide-react'
import type { LearningStartCopy } from '../../utils/learningStartCopy'
import { SubjectSign } from '../courseBox/SubjectSign'
import { breakableName } from '../courseBox/subjectSigns'

/** The way into learning in three stations, drawn as the story on the start page. The course gives its station the name, the sign and the colour. */
export function StartPath({ at, idFirst, course, hasId, copy }: {
  /** The station the learner stands at. */
  at: 'course' | 'id' | 'coach'
  /** The learner has asked for a new ID, so the way begins with it. */
  idFirst?: boolean
  course?: { name: string; sign: LucideIcon | string }
  /** The learner knows the SkillPilot ID already. */
  hasId: boolean
  copy: LearningStartCopy['path']
}) {
  const order = idFirst ? ['id', 'course', 'coach'] as const : ['course', 'id', 'coach'] as const, here = order.indexOf(at)
  const stations = {
    course: { name: course?.name ?? copy.course, sign: course?.sign ?? Map },
    id: { name: copy.id, sign: KeyRound },
    coach: { name: copy.coach, sign: Bot },
  }
  return <ol className="ls-path" aria-label={copy.label}>
    {order.map((station, index) => {
      const { name, sign } = stations[station]
      return <li key={station} data-done={here > index || (station === 'id' && hasId && at !== 'id') || undefined} data-passed={here > index || undefined} aria-current={index === here ? 'step' : undefined}>
        <span><SubjectSign sign={sign} size={19} /></span><b>{breakableName(name)}</b>
      </li>
    })}
  </ol>
}
