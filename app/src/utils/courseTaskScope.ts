// SPDX-License-Identifier: Apache-2.0
/**
 * The course rule for tasks (Product Owner, 5 December 2026): a course offers a task only when everything it requires
 * belongs to the course.
 *
 * The backend decides it once, in the course filter of the learner's projection (`CourseTaskScope` in
 * `backend/src/main/java/com/skillpilot/backend/service/`): a task the learner's one course does not offer is no goal of
 * that learner's Personal Curriculum. The Cockpit follows what the backend delivers; this twin computes the same for
 * the tools that rebuild a learner's scope from the authored view (the learner reading of the unit validator) and for
 * the progress dashboard's reading. Both assert the shared fixture `contracts/composition-view/v1.4/examples/course-scope`.
 *
 * - Only a subject scope cut to exactly one course (`GK` or `LK`) is affected; both courses, a wildcard and no course
 *   leave every task, and so does the Bavarian Mathematics view, whose course filter is switched off. The course is the
 *   learner's stored course of the subject, as the backend reads it, also where the view itself names no course.
 * - A task is an atomic assessment (`atomicGoalKind`); an understanding goal, an opening and a card deck never are.
 * - Only the task's direct requires count, a required cluster read as its atomic goals (decision E1), and only those of
 *   the task's own subject (decision E6, way a).
 * - Whether a goal belongs to the course is the backend course filter's test (`goalInCourse`: tags and
 *   `release.courseLevel`, not `applicability`).
 * - A task that directly requires a task the course does not offer is not offered either, up to the fixpoint
 *   (`tasksOutsideCourse`). An understanding goal that requires such a task stays; the task does not come back.
 * - A course can teach whole blocks of another subject. It decides their level itself, so their goals count as its own
 *   and always belong to it.
 */
import type { UiGoal } from '../goalTypes'
import { splitFilterIds } from './goalFilters'
import { atomicGoalKind } from './taskUnitPlacement'

export type CourseProfile = 'GK' | 'LK'

/**
 * The framework of the canonical Gymnasium subjects, and the Mathematics catalog, whose Bavarian view switches the course
 * filter off. The package-consumer edition carries no repository curriculum, so the rule applies to no subject there.
 */
const GYMNASIUM = import.meta.env?.MODE === 'package-consumer' ? undefined : { framework: 'canonical-gymnasium', mathematicsId: '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced' }
export const isGymnasiumSubject = ({ frameworkId }: { frameworkId?: string }): boolean => GYMNASIUM !== undefined && frameworkId?.startsWith(GYMNASIUM.framework) === true

type CourseGoal = Pick<UiGoal, 'id' | 'tags' | 'extendedData'> & Partial<Pick<UiGoal, 'contains' | 'requires' | 'applicability'
  | 'personalCurriculumProjection' | 'nodeKind' | 'examData' | 'semanticKind' | 'release'>>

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
  if (!isGymnasiumSubject(landscape)) return undefined
  if (landscape.landscapeId === GYMNASIUM?.mathematicsId && jurisdiction?.trim().toUpperCase() === 'DE-BY') return undefined
  return singleCourse(courseFilterIds)
}

/** Whether the rule reads this goal as a task: an atomic assessment (exam or practice assessment). */
export function isCourseRuleTask(goal: CourseGoal): boolean {
  return !(goal.contains?.length) && atomicGoalKind(goal) === 'assessment'
}

/**
 * Whether a goal belongs to the course, as the backend's course filter reads it (`LearnerService.matchesCourseFilter`):
 * a goal without tags belongs to both courses; otherwise to a course its tags or its release level
 * (`release.courseLevel`) name, and to both when neither names a course. `applicability` is not read.
 */
export function goalInCourse(goal: CourseGoal, course: CourseProfile): boolean {
  const tags = goal.tags ?? []
  if (!tags.length || tags.includes(course)) return true
  const level = goal.release?.courseLevel?.trim().toUpperCase() || undefined
  if (level === course) return true
  return !(tags.includes('GK') || tags.includes('LK') || level)
}

/** The direct requires of a goal within its own subject, a required cluster read as its atomic goals (decision E1). */
function directOwnAtoms(goal: CourseGoal, definitionOf: (reference: string) => CourseGoal | undefined,
  ownSubject: (goal: CourseGoal) => boolean): CourseGoal[] {
  const atoms: CourseGoal[] = []
  const pending = [...(goal.requires ?? [])]
  const seen = new Set<string>()
  while (pending.length) {
    const required = definitionOf(pending.shift()!)
    if (!required || seen.has(required.id)) continue
    seen.add(required.id)
    if (required.contains?.length) pending.push(...required.contains)
    else if (ownSubject(required)) atoms.push(required)
  }
  return atoms
}

/**
 * Whether this course offers the goal by the base rule. Every goal that is no task is offered; a task is offered when
 * none of its direct requires of its own subject, clusters resolved to their atomic goals, lies outside the course.
 * The fixpoint over tasks that require such a task is `tasksOutsideCourse`.
 *
 * @param definitionOf the goal a reference names, also a qualified one (`landscapeId:goalId`); undefined when unknown
 * @param ownSubject whether a required atomic goal belongs to the task's own subject
 * @param inCourse whether a goal belongs to the course
 */
export function courseOffersGoal(goal: CourseGoal, course: CourseProfile | undefined,
  definitionOf: (reference: string) => CourseGoal | undefined, ownSubject: (goal: CourseGoal) => boolean,
  inCourse: typeof goalInCourse = goalInCourse): boolean {
  if (!course || !isCourseRuleTask(goal)) return true
  return directOwnAtoms(goal, definitionOf, ownSubject).every(required => inCourse(required, course))
}

/**
 * The tasks of one subject's goals that the course does not offer, among those its course filter keeps: those the base
 * rule refuses (`courseOffersGoal`), and, until nothing changes, those that directly require such a task (within the own
 * subject, a required cluster read as its atomic goals). `goals` are the subject's own catalog goals; `otherGoals` may
 * add the goals of other subjects a requirement names (they are read, never checked). `sharedGoals` are the goals and
 * closing tasks of the whole blocks this course takes from another subject.
 */
export function tasksOutsideCourse(goals: Iterable<CourseGoal>, course: CourseProfile | undefined,
  otherGoals: Iterable<CourseGoal> = [], sharedGoals: Iterable<CourseGoal> = []): Set<string> {
  const outside = new Set<string>()
  if (!course) return outside
  const shared = new Map([...sharedGoals].map(goal => [goal.id, goal]))
  const own = new Map([...[...goals].map(goal => [goal.id, goal] as const), ...shared])
  const inCourse: typeof goalInCourse = (goal, profile) => shared.has(goal.id) || goalInCourse(goal, profile)
  const all = new Map([...otherGoals].map(goal => [goal.id, goal]))
  own.forEach((goal, id) => all.set(id, goal))
  const definitionOf = (reference: string) => all.get(reference)
    ?? (reference.includes(':') ? all.get(reference.slice(reference.lastIndexOf(':') + 1)) : undefined)
  const ownSubject = (required: CourseGoal) => own.has(required.id)
  const tasks = [...own.values()].filter(goal => isCourseRuleTask(goal) && inCourse(goal, course))
  for (const task of tasks) {
    if (!courseOffersGoal(task, course, definitionOf, ownSubject, inCourse)) outside.add(task.id)
  }
  for (let grown = outside.size > 0; grown;) {
    grown = false
    for (const task of tasks) {
      if (outside.has(task.id) || !directOwnAtoms(task, definitionOf, ownSubject).some(atom => outside.has(atom.id))) continue
      outside.add(task.id)
      grown = true
    }
  }
  return outside
}
