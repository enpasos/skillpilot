// SPDX-License-Identifier: Apache-2.0
import reviewedTargets from '../../../backend/src/main/resources/curriculum-compatibility/national-course-targets.json'
import withdrawnTasks from '../../../backend/src/main/resources/curriculum-compatibility/withdrawn-national-tasks-20261225.json'
import type { CompositionView, CompositionViewNode } from '../../src/utils/authoring/compositionViewAuthoring'

export type NationalSubject = 'mathematik' | 'physik' | 'chemie' | 'biologie' | 'wirtschaft' | 'politik-und-wirtschaft'
const viewNames = {
  mathematik: 'math', physik: 'physics', chemie: 'chemistry', biologie: 'biology', wirtschaft: 'economics',
  'politik-und-wirtschaft': 'politics-economics',
} as const
export interface NationalCourse {
  subject: NationalSubject
  blocks: Array<{ id: string; term: string; level: string; goalIds: string[]; plannedGoalIds?: string[]; taskId?: string; practiceIds?: string[] }>
  practice: Array<{ term: string; profiles: string[]; taskIds: string[] }>
  folders: Record<string, Array<{ closingBlockId: string; closingTaskId?: string }>>
  openingIds: { SekI: string; SekII: string }
}

const levels: Record<string, string[]> = {
  seki: ['I'], 'sekii-gk': ['E', 'G'], 'sekii-lk': ['E', 'G', 'L', 'X'],
  gk: ['I', 'E', 'G'], lk: ['I', 'E', 'G', 'L', 'X'],
}

export const midpoint = 'bea0e5a0-4833-5337-b6f1-7251b8cf8089'

/** Older tasks that have left the course without a Land since 25 December 2026, because every block from grade 5 to
 * Q3 closes with a task of its own. They stay in the catalog and in the Länder. The backend reads stored plans
 * without them from the same list, which also names the sections that went with them. */
export const withdrawnNationalTasks: ReadonlySet<string> = new Set(Object.values(withdrawnTasks).flat())

export const isNationalCourseView = (view: Pick<CompositionView, 'viewId' | 'scope'>): boolean =>
  view.viewId.startsWith('de-de-gym-') && !view.scope.jurisdiction

/** Goals a national course teaches although their older course tag names only the other course. The backend admits the
 * same pairs for the learner (`NationalCourseTargets`), so these goals are visible in that view: each as a direct target
 * of the block it was reviewed for, and nowhere else. */
export function admittedNationalGoalIds(view: { viewId?: string; landscapeId?: string; scope?: { courseProfile?: string }
  rootNodes?: CompositionViewNode[] }): ReadonlySet<string> {
  const reviewed = reviewedTargets.find(row => row.landscapeId === view.landscapeId
    && row.courseProfile === view.scope?.courseProfile && Object.values(row.views).includes(view.viewId ?? ''))
  const blockByGoal: Record<string, string | undefined> = reviewed?.blockByGoal ?? {}
  const admitted = new Set<string>()
  const visit = (nodes: CompositionViewNode[], parentId?: string): void => nodes.forEach(node => {
    if (node.kind === 'structure') visit(node.children, node.id)
    else if (node.kind === 'goalEntry' && parentId !== undefined && blockByGoal[node.goalId] === parentId
      && (node.projectionRole === undefined || node.projectionRole === 'target')) admitted.add(node.goalId)
  })
  if (reviewed) visit(view.rootNodes ?? [])
  return admitted
}

/** Independently derive each national offer from the course plan. No other view
 * can replace a task, a target or a learning place required by this course. */
export function nationalCourseTargets(subject: NationalSubject, plan: NationalCourse, profile: string,
  goalIds: ReadonlySet<string>) {
  const targets = new Map<string, string>()
  if (subject !== plan.subject || !levels[profile]) throw new Error('Invalid national course identity')
  const add = (id: string, term: string) => {
    if (!goalIds.has(id) || targets.has(id)) throw new Error(`Invalid or repeated national target: ${profile} ${id}`)
    targets.set(id, term)
  }
  for (const block of plan.blocks) {
    if (!levels[profile].includes(block.level)) continue
    for (const id of block.goalIds) {
      if (!goalIds.has(id) && block.plannedGoalIds?.includes(id)) continue
      add(id, block.term)
    }
    for (const id of block.practiceIds ?? []) add(id, block.term)
    if (block.taskId) add(block.taskId, block.term)
  }
  for (const group of plan.practice) {
    if (group.profiles.includes(profile)) for (const id of group.taskIds) add(id, group.term)
  }
  for (const key of ['seki', 'gk', 'lk']) {
    if (key === 'seki' ? profile.startsWith('sekii-') : !profile.endsWith(key)) continue
    for (const folder of plan.folders[key]) {
      if (!folder.closingTaskId) continue
      const closing = plan.blocks.find(block => block.id === folder.closingBlockId)
      if (!closing) throw new Error(`Unknown closing block: ${folder.closingBlockId}`)
      add(folder.closingTaskId, closing.term)
    }
  }
  return targets
}

export function nationalCourseViewIds(subject: NationalSubject): Map<string, string> {
  const name = viewNames[subject]
  const views = new Map<string, string>([[`de-de-gym-seki-${name}`, 'seki']])
  for (const course of ['gk', 'lk']) {
    views.set(`de-de-gym-${name}-${course}`, course)
    views.set(`de-de-gym-sekii-${name}-${course}`, 'sekii-' + course)
  }
  return views
}

export function nationalCoursePlacementIssues(view: CompositionView, profile: string, plan: NationalCourse,
  targets: ReadonlyMap<string, string>, rendered: ReadonlySet<string>, allScheduledIds: ReadonlySet<string>) {
  const errors: string[] = []
  const name = viewNames[plan.subject]
  const course = profile === 'seki' ? undefined : profile.slice(-2).toUpperCase()
  const stage = profile === 'seki' ? 'SekI' : profile.startsWith('sekii-') ? 'SekII' : 'CrossStage'
  if (view.scope.stage !== stage || view.scope.courseProfile !== course || view.scope.jurisdiction
    || view.scope.durationModel || view.scope.schoolForm !== 'Gymnasium') errors.push('Invalid national scope')
  for (const [section, anchor] of Object.entries(plan.openingIds)) {
    if ((stage === section || stage === 'CrossStage') && !rendered.has(anchor)) errors.push(`Missing ${section} opening: ${anchor}`)
  }
  const semesterId = (term: string) => {
    if (term === 'frei') return name + '-extensions'
    if (/^\d+$/.test(term)) return (name !== 'math' ? name + '-j' : stage === 'SekI' ? 'math-layout-seki-j' : 'j') + term
    return name + '-' + term.toLowerCase()
  }
  const places = new Map<string, string[]>()
  const visit = (nodes: CompositionViewNode[], ancestors: string[]) => {
    for (const node of nodes) {
      if (node.kind === 'structure') visit(node.children, [...ancestors, node.id])
      else if (node.kind === 'goalEntry' && node.projectionRole !== 'prerequisiteOnly') {
        if (places.has(node.goalId)) errors.push(`Duplicate target: ${node.goalId}`)
        places.set(node.goalId, ancestors)
      }
    }
  }
  visit(view.rootNodes, [])
  for (const [id, term] of targets) {
    if (!rendered.has(id)) errors.push(`Missing national target: ${id}`)
    if (!places.get(id)?.includes(semesterId(term))) errors.push(`Expected ${id} in ${term}`)
  }
  for (const id of allScheduledIds) {
    if (!targets.has(id) && (places.has(id) || rendered.has(id))) errors.push(`Unexpected national target: ${id}`)
  }
  for (const id of withdrawnNationalTasks) {
    if (places.has(id) || rendered.has(id)) errors.push(`Unexpected national target: ${id}`)
  }
  // The spatial midpoint belongs to E2, where its block closes with a task of its own.
  // The older Baden-Württemberg task stays in the J9 exam collection of the Länder.
  if (name === 'math' && (stage === 'SekI' ? targets.has(midpoint) : targets.get(midpoint) !== 'E2')) {
    errors.push(`Invalid E2 assignment: ${midpoint}`)
  }
  return errors.map(error => `${view.viewId}: ${error}`)
}
