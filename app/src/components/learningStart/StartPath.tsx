import { Bot, KeyRound, Map, type LucideIcon } from 'lucide-react'
import type { LearningStartCopy } from '../../utils/learningStartCopy'
import { SubjectSign } from '../courseBox/SubjectSign'
import { breakableName } from '../courseBox/subjectSigns'

/** A way in stations. Those before the present one are passed. */
export function Stations({ label, at, stations }: { label: string; at: number; stations: readonly { id: string; name: string; sign: LucideIcon | string; done?: boolean }[] }) {
  return <ol className="ls-path" aria-label={label}>
    {stations.map(({ id, name, sign, done }, index) => (
      <li key={id} data-done={at > index || done || undefined} data-passed={at > index || undefined} aria-current={index === at ? 'step' : undefined}>
        <span><SubjectSign sign={sign} size={19} /></span><b>{breakableName(name)}</b>
      </li>
    ))}
  </ol>
}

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
  return <Stations label={copy.label} at={here} stations={order.map(station => ({ id: station, ...stations[station], done: station === 'id' && hasId && at !== 'id' }))} />
}
