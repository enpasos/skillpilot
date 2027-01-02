import { useState } from 'react'
import type { StudentMapping } from '../../trainerTypes'
import { inParallel } from '../../utils/inParallel'
import { createLearnerId, splitNames } from '../../utils/trainerCourse'

/** A change of the list of learners. It starts from the list as it is stored when it happens, so it takes nothing back that came in between. */
export type PeopleChange = (people: readonly StudentMapping[]) => StudentMapping[]

/** The open form for new learners of a course. `made` counts while their IDs come into being, and `left` are the names that got none. */
export interface NewLearners { text: string; made?: number; of?: number; left?: readonly string[] }

/**
 * New learners. Their forms belong to the whole area: whoever looks at the plan meanwhile finds the typed names again, and the IDs come
 * into being nevertheless. Each learner is stored as soon as the ID exists. Who has got none stays in the form.
 */
export function useNewLearners(onMade: (courseId: string, change: PeopleChange, id: string) => boolean) {
  const [forms, setForms] = useState<Readonly<Record<string, NewLearners | undefined>>>({})
  const setForm = (courseId: string, form?: NewLearners) => setForms(all => ({ ...all, [courseId]: form }))
  const add = async (courseId: string) => {
    const { text = '', made, left } = forms[courseId] ?? {}, names = left ?? splitNames(text)
    if (made !== undefined || !names.length) return
    const places = new Map<string, number>(), missing = new Set(names.keys()), tell = () => setForm(courseId, { text, made: names.length - missing.size, of: names.length })
    tell()
    await inParallel([...names.keys()], async place => {
      const id = await createLearnerId()
      places.set(id, place)
      // The new ones stand behind the others in the order in which they were typed, whoever's ID was there first.
      const isStored = onMade(courseId, people => [...people.filter(other => !places.has(other.id)),
        ...[...people.filter(other => places.has(other.id)), { id, name: names[place] }].sort((one, other) => places.get(one.id)! - places.get(other.id)!)], id)
      if (!isStored) throw new Error('The learner could not be stored')
      missing.delete(place)
      tell()
    }).catch((error: unknown) => console.warn('Could not add every learner', error))
    const still = [...missing].map(place => names[place])
    setForm(courseId, still.length ? { text: still.join('\n'), left: still } : undefined)
  }
  return { forms, setForm, add, hasNames: Object.values(forms).some(form => form?.text.trim()) }
}
