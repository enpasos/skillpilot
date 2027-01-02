// SPDX-License-Identifier: Apache-2.0
import type { LandscapeEntry } from '../hooks/useLandscapes'
import { FORMER_SECTION, type UiGoal } from '../goalTypes'
import { courseOfTaskRule, goalInCourse, tasksOutsideCourse } from './courseTaskScope'
import { goalMatchesFilters, NATIONAL_COURSE_TARGET } from './goalFilters'
import { normalizeJurisdictionCode } from './jurisdictionMetadata'
import { placeTasksInLearnerTree, shownSectionsAbove } from './taskUnitPlacement'

const COURSES = ['GK', 'LK', 'GK+LK']

/**
 * The goals of a course below its view. The view of a Land also names goals of the other course and of other Länder. The server leaves
 * them out for a learner (`LearnerService.projectGoals`), so the teacher's tree does the same. What a goal of the course builds on stays.
 *
 * @param filterIds what the course has chosen: the Land, the basic or advanced course, and G8 or G9. What is open is not named.
 */
export function goalsOfCourse(entries: LandscapeEntry[], sources: readonly LandscapeEntry[], landscapeId: string, filterIds: readonly string[]): LandscapeEntry[] {
  const entry = entries.find(({ meta }) => meta.landscapeId === landscapeId), source = sources.find(({ meta }) => meta.landscapeId === landscapeId)
  if (!entry || !source || !entry.meta.frameworkId?.startsWith('canonical-gymnasium')) return entries
  const goals = new Map(entries.flatMap((other) => other.goals).map((goal) => [goal.id, goal])), inTree = new Set<string>()
  const visit = (id: string) => {
    if (inTree.has(id) || !goals.has(id)) return
    inTree.add(id)
    goals.get(id)!.contains.forEach(visit)
  }
  entry.goals.filter(({ tags }) => tags?.includes('root')).forEach(({ id }) => visit(id))
  const atoms = [...inTree].map((id) => goals.get(id)!).filter(({ contains }) => !contains.length)

  const land = filterIds.find((id) => normalizeJurisdictionCode(id)), elsewhere = filterIds.filter((id) => !COURSES.includes(id.trim().toUpperCase()))
  const profile = courseOfTaskRule(entry.meta, [...filterIds], land), everyGoal = sources.flatMap((other) => other.goals)
  const admitted = new Set(atoms.filter((goal) => profile && (goal as { [NATIONAL_COURSE_TARGET]?: string })[NATIONAL_COURSE_TARGET] === profile))
  const tooFar = tasksOutsideCourse(source.goals, profile, everyGoal, admitted), ofSubject = new Set(source.goals.map(({ id }) => id))
  const isOwn = (goal: UiGoal) => goal.type !== 'cluster'
    // A course can take whole blocks of another subject. It decides itself about them, so all of their goals belong to it.
    && (!ofSubject.has(goal.id) || (goalMatchesFilters(goal, elsewhere)
      && (!profile || admitted.has(goal) || (goalInCourse(goal, profile) && !tooFar.has(goal.id)))
      // A goal that names no Land is for the course without a Land only.
      && (!land || !!goal.applicability?.jurisdiction?.length)))
  const catalog = new Map(everyGoal.map((goal) => [goal.id, goal])), needed = new Set<string>()
  const need = (reference: string) => {
    const id = catalog.has(reference) ? reference : reference.slice(reference.lastIndexOf(':') + 1)
    // A task that the course does not offer stays out, whoever builds on it.
    if (needed.has(id) || tooFar.has(id)) return
    needed.add(id)
    ;(catalog.get(id) ?? goals.get(id))?.requires?.forEach(need)
  }
  atoms.filter(isOwn).forEach(({ id }) => need(id))

  // A section that held nothing else leaves with its goals.
  const stays = new Map(atoms.map(({ id }) => [id, needed.has(id)]))
  const hasGoals = (id: string): boolean => {
    const known = stays.get(id)
    if (known !== undefined) return known
    stays.set(id, true)
    const parts = goals.get(id)!.contains.filter((part) => inTree.has(part)), own = !parts.length || parts.map(hasGoals).includes(true)
    stays.set(id, own)
    return own
  }
  const left = new Set([...inTree].filter((id) => !hasGoals(id)))
  if (!left.size) return entries
  const kept = entry.goals.filter(({ id }) => !left.has(id))
    .map((goal) => goal.contains.some((id) => left.has(id)) ? { ...goal, contains: goal.contains.filter((id) => !left.has(id)) } : goal)
  return entries.map((other) => other === entry ? { ...entry, goals: kept } : other)
}

export interface TrainerTree {
  entries: LandscapeEntry[]
  /** Per section that is not shown, the nearest shown one above it (null: none). */
  shownSectionAbove: ReadonlyMap<string, string | null>
  /** The sections that are not shown, with the tasks they held. They stand in no tree, but an older plan can name one. */
  formerSections: readonly UiGoal[]
}

/**
 * The tree of a course as its learners have it: a task stands at the topic that it examines (`taskUnitPlacement.ts`).
 * The server checks a plan against this tree, so a section must hold the same goals here.
 */
export function placeCourseTasks(entries: LandscapeEntry[], sources: readonly LandscapeEntry[]): TrainerTree {
  const placed = placeTasksInLearnerTree(entries, { canonicalGoals: sources.flatMap((entry) => entry.goals) })
  const shownSectionAbove = shownSectionsAbove(placed)
  const formerSections = entries.flatMap((entry) => entry.goals)
    .flatMap((goal) => shownSectionAbove.has(goal.id) ? [{ ...goal, [FORMER_SECTION]: true as const }] : [])
  return { entries: placed.entries, shownSectionAbove, formerSections }
}
