import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { CourseBox } from '../courseBox/CourseBox'
import type { OwnCourseCard } from './ownCourseCards'
import type { NextStep } from './useNextStep'

/** The same box as on the start page. While the course is being set up its picture moves, as it does under the pointer. */
export function OwnCourseBox({ card, working }: { card: OwnCourseCard; working?: boolean }) {
  return <div className="lum-course" data-look={card.look} data-level={card.levelId} data-working={working || undefined}>
    <CourseBox look={card.picture} sign={card.sign} place={card.place} name={card.name} level={card.level} levelSign={card.levelSign} />
  </div>
}

/** The course of the map that the learner comes from, beside the own ones. Dashed as everything that is not chosen yet. */
export function OfferedCourseBox({ card, action, sign, disabled, onClick }: { card: OwnCourseCard; action: string; sign: LucideIcon; disabled: boolean; onClick: () => void }) {
  return <button type="button" className="lum-course ls-offer" data-look={card.look} data-testid="map-course-offer" disabled={disabled} onClick={onClick}>
    <CourseBox look={card.picture} sign={card.sign} place={card.level || card.place} name={card.name} level={action} levelSign={sign} />
  </button>
}

/** The goal at which the coach goes on: every learner has a next step. */
export function NextStepCard({ goal, label }: { goal: NonNullable<NextStep['goal']>; label: string }) {
  const [broken, setBroken] = useState(false)
  return <div className="ls-goal ls-card" data-testid="learner-next-step">
    {goal.picture && !broken && <img src={goal.picture} alt="" onError={() => setBroken(true)} />}
    <p><small>{label}</small><strong>{goal.title}</strong></p>
  </div>
}
