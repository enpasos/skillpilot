import type { UiGoal } from '../goalTypes'
import { buildCoursePlanTopicTree, type CoursePlanTopicTreeNode } from './coursePlanTopicSelection'

export interface OpenPlanTopics {
  /** A part of the course, such as a half-year. */
  id: string
  title: string
  topics: readonly { id: string; title: string; count: number }[]
}

/**
 * What of a course is not in the plan yet, by the parts of the course. A topic that is planned in part is left out,
 * and its subtopics that are still missing stand in its place. So every topic can be planned as it stands here.
 */
export function openPlanTopics(goals: ReadonlyMap<string, UiGoal>, children: ReadonlyMap<string, readonly string[]> | undefined, plannable: ReadonlySet<string>, planned: ReadonlySet<string>): OpenPlanTopics[] {
  const reach = new Map<string, readonly string[]>()
  const goalsOf = (node: CoursePlanTopicTreeNode): readonly string[] => {
    const known = reach.get(node.goalId)
    if (known) return known
    const found = [...new Set(node.children.length ? node.children.flatMap(goalsOf) : plannable.has(node.goalId) ? [node.goalId] : [])]
    reach.set(node.goalId, found)
    return found
  }
  const topicsIn = (node: CoursePlanTopicTreeNode) => node.children.filter(child => child.children.length)
  const visit = (node: CoursePlanTopicTreeNode, isPart: boolean): { id: string; title: string; count: number }[] => {
    const all = goalsOf(node), open = all.filter(id => !planned.has(id)), parts = topicsIn(node)
    if (!open.length) return []
    if (parts.length && (isPart || open.length < all.length)) return parts.flatMap(part => visit(part, false))
    return [{ id: node.goalId, title: goals.get(node.goalId)?.title ?? node.goalId, count: open.length }]
  }
  let level = buildCoursePlanTopicTree(goals, children)
  // A part that stands alone says nothing new about the course.
  while (level.length === 1 && topicsIn(level[0]).length) level = topicsIn(level[0])
  return level.flatMap(node => {
    const topics = visit(node, true)
    return topics.length ? [{ id: node.goalId, title: goals.get(node.goalId)?.title ?? node.goalId, topics }] : []
  })
}
