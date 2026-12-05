// SPDX-License-Identifier: Apache-2.0
/**
 * The course rule for tasks (Product Owner, 5 December 2026): a course offers a task only when everything it requires
 * belongs to the course.
 *
 * The backend decides it once, in the course filter of the learner's projection (`CourseTaskScope` in
 * `backend/src/main/java/com/skillpilot/backend/service/`): a task the learner's one course does not offer is no goal of
 * that learner's Personal Curriculum. The Cockpit follows what the backend delivers; this twin computes the same for
 * the tools that rebuild a learner's scope from the authored view (the learner reading of the unit validator). Both
 * assert the shared fixture `contracts/composition-view/v1.4/examples/course-scope`.
 *
 * - Only a subject scope cut to exactly one course (`GK` or `LK`) is affected; both courses, a wildcard and no course
 *   leave every task, and so does the Bavarian Mathematics view, whose course filter is switched off.
 * - A task is an atomic assessment (`atomicGoalKind`); an understanding goal, an opening and a card deck never are.
 * - Only the task's direct requires count, a required cluster read as its atomic goals (decision E1), and only those of
 *   the task's own subject (decision E6, way a).
 * - Whether a goal belongs to the course is the course filter's own test (`goalMatchesFilter`).
 */
import type { UiGoal } from '../goalTypes'
import { goalMatchesFilter, splitFilterIds } from './goalFilters'
import { atomicGoalKind } from './taskUnitPlacement'

export type CourseProfile = 'GK' | 'LK'

/** The canonical Gymnasium Mathematics catalog, whose Bavarian view switches the course filter off. */
const CANONICAL_MATHEMATICS_ID = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'

type CourseGoal = Pick<UiGoal, 'id' | 'tags' | 'extendedData'> & Partial<Pick<UiGoal, 'contains' | 'requires' | 'applicability'
  | 'personalCurriculumProjection' | 'nodeKind' | 'examData' | 'semanticKind'>>

/** The one course a scope is cut to, from its course filters: `GK` or `LK`; undefined for both, a wildcard or none. */
export function singleCourse(filterIds?: string | string[]): CourseProfile | undefined {
  let course: CourseProfile | undefined
  for (const raw of splitFilterIds(filterIds)) {
    const id = raw.toUpperCase()
    if (id === 'GK' || id === 'LK') {
      if (course && course !== id) return undefined
      course = id
    } else if (id === 'GK+LK' || id === 'ALL') {
      return undefined
    }
  }
  return course
}

/**
 * The course the rule reads for a subject scope, as the backend's course filter has it: only for a canonical Gymnasium
 * subject (framework `canonical-gymnasium-*`), and not for the Bavarian Mathematics view.
 */
export function courseOfTaskRule(landscape: { landscapeId?: string; frameworkId?: string }, courseFilterIds?: string | string[],
  jurisdiction?: string): CourseProfile | undefined {
  if (!landscape.frameworkId?.startsWith('canonical-gymnasium')) return undefined
  if (landscape.landscapeId === CANONICAL_MATHEMATICS_ID && jurisdiction?.trim().toUpperCase() === 'DE-BY') return undefined
  return singleCourse(courseFilterIds)
}

/** Whether the rule reads this goal as a task: an atomic assessment (exam or practice assessment). */
export function isCourseRuleTask(goal: CourseGoal): boolean {
  return !(goal.contains?.length) && atomicGoalKind(goal) === 'assessment'
}

/**
 * Whether this course offers the goal. Every goal that is no task is offered; a task is offered when none of its direct
 * requires of its own subject, clusters resolved to their atomic goals, lies outside the course.
 *
 * @param definitionOf the goal a reference names, also a qualified one (`landscapeId:goalId`); undefined when unknown
 * @param ownSubject whether a required atomic goal belongs to the task's own subject
 */
export function courseOffersGoal(goal: CourseGoal, course: CourseProfile | undefined,
  definitionOf: (reference: string) => CourseGoal | undefined, ownSubject: (goal: CourseGoal) => boolean): boolean {
  if (!course || !isCourseRuleTask(goal) || !goal.requires?.length) return true
  const pending = [...goal.requires]
  const seen = new Set<string>()
  while (pending.length) {
    const required = definitionOf(pending.shift()!)
    if (!required || seen.has(required.id)) continue
    seen.add(required.id)
    if (required.contains?.length) pending.push(...required.contains)
    else if (ownSubject(required) && !goalMatchesFilter(required, course)) return false
  }
  return true
}

/**
 * The tasks of one subject's goals that the course does not offer, among those its course filter keeps. `goals` are the
 * subject's own catalog goals; `otherGoals` may add the goals of other subjects a requirement names (they are read, never
 * checked).
 */
export function tasksOutsideCourse(goals: Iterable<CourseGoal>, course: CourseProfile | undefined,
  otherGoals: Iterable<CourseGoal> = []): Set<string> {
  const outside = new Set<string>()
  if (!course) return outside
  const own = new Map([...goals].map(goal => [goal.id, goal]))
  const all = new Map([...otherGoals].map(goal => [goal.id, goal]))
  own.forEach((goal, id) => all.set(id, goal))
  const definitionOf = (reference: string) => all.get(reference)
    ?? (reference.includes(':') ? all.get(reference.slice(reference.lastIndexOf(':') + 1)) : undefined)
  for (const goal of own.values()) {
    if (!isCourseRuleTask(goal) || !goalMatchesFilter(goal, course)) continue
    if (!courseOffersGoal(goal, course, definitionOf, required => own.has(required.id))) outside.add(goal.id)
  }
  return outside
}
