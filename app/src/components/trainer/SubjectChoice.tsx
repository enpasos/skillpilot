import { useState } from 'react'
import type { TrainerCopy } from '../../utils/trainerCopy'
import { SubjectSign } from '../courseBox/SubjectSign'
import { subjectSign } from '../courseBox/subjectSigns'

/** Another curriculum may have many parts. The first ones are shown, the others on a click. */
const SHOWN = 12

/** The subjects of somebody with an own ID. One of them is open. */
export function SubjectChoice({ subjects, chosen, copy, onSubject }: {
  subjects: readonly { id: string; name: string }[]
  chosen: string
  copy: TrainerCopy
  onSubject: (landscapeId: string) => void
}) {
  const [showsAll, setShowsAll] = useState(false)
  if (subjects.length < 2) return null
  const shown = showsAll ? subjects : subjects.filter(({ id }, index) => index < SHOWN || id === chosen)
  return <div className="tr-whose" role="group" aria-label={copy.course.subjects}>
    {shown.map(({ id, name }) => {
      const { look, sign } = subjectSign(id, name)
      return <button key={id} type="button" data-look={look ?? 'neutral'} aria-pressed={id === chosen} onClick={() => onSubject(id)}><SubjectSign sign={sign} size={18} />{name}</button>
    })}
    {shown.length < subjects.length && <button type="button" onClick={() => setShowsAll(true)}>{copy.people.moreSubjects(subjects.length - shown.length)}</button>}
  </div>
}
