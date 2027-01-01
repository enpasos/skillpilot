// SPDX-License-Identifier: Apache-2.0
/**
 * M8 "The map stands" and M9 "The learning holds" for the whole courses of a school subject without a Land
 * (docs/concept/curriculum-quality-and-human-trial.en.md, sections 1.5 and 1.6).
 *
 * A subject has three courses: the lower stage, the basic course and the advanced course, which contains the basic one
 * and every extension. The conditions are those of every course (courseMap.ts, buildingBlockQuality.ts). Here stands
 * where a school course keeps its parts: the cut in `scripts/config/canonical-course-<subject>.json`, the requirements
 * beside it, the map in the composition view of its stage, and the recorded readings and walks in the register of its
 * building blocks under the key of the course. M7 for all goals comes on top and is counted where the level is given.
 */
import type { SkillLandscape } from '../../src/landscapeTypes'
import type { CompositionView, CompositionViewNode } from '../../src/utils/authoring/compositionViewAuthoring'
import { fingerprintCurrentCurriculumDocument as digest } from '../currentCurriculumCatalog'
import {
  recorded, type BlockGoal, type EvidenceRecord, type Finding,
} from './buildingBlockQuality'
import { concreteExamReadinessIssues } from './concreteExamReadiness'
import { courseMapConditions, type CourseMapCondition } from './courseMap'
import { closingTask, type SchoolBlock, type SchoolBlockResult, type SchoolCourse } from './schoolBuildingBlocks'

export const wholeCourseKeys = ['seki', 'gk', 'lk'] as const
export type WholeCourseKey = typeof wholeCourseKeys[number]
/** The building blocks of a course. The basic course builds on the lower stage, whose blocks are a course of their own. */
export const wholeCourseLevels: Record<WholeCourseKey, readonly string[]> = {
  seki: ['I'], gk: ['E', 'G'], lk: ['E', 'G', 'L', 'X'],
}
/** The levels of the standards that a course covers. */
const requirementLevels: Record<WholeCourseKey, readonly string[]> = {
  seki: ['seki'], gk: ['grundlegend'], lk: ['grundlegend', 'erhöht'],
}
/** What the course teaches everyone. An extension never carries a requirement alone, and no full paper needs one. */
const coreLevels: Record<WholeCourseKey, readonly string[]> = { seki: ['I'], gk: ['E', 'G'], lk: ['E', 'G', 'L'] }
const terms = ['5', '6', '7', '8', '9', '10', 'E1', 'E2', 'Q1', 'Q2', 'Q3', 'Q4', 'frei']
/** A block needs nothing of a higher course: the basic course no advanced goal, the core no extension. */
const courseRank: Record<string, number> = { I: 0, E: 0, G: 0, L: 1, X: 2 }

/** M7 holds for the goals, M8 for the map and M9 for the learning. Each level needs the one below it. */
export const wholeCourseLevel = <Maturity extends string>(maturity: Maturity, whole: { mapStands: boolean; learningHolds: boolean }) =>
  maturity !== 'M7' || !whole.mapStands ? maturity : whole.learningHolds ? 'M9' as const : 'M8' as const

export const learningConditions = ['buildingBlocks', 'papers', 'walk'] as const
export type LearningCondition = typeof learningConditions[number]

export interface SchoolFolder {
  id: string; title: string; titleEn: string; question: string; questionEn?: string
  /** Building blocks or folders. */
  children: string[]
  closingBlockId: string
}
/** A complete examination: each part offers tasks of the same weight, of which a learner works on `choose`. */
export interface SchoolPaper {
  id: string; course: WholeCourseKey; title: string; titleEn: string
  /** Working time with the time for the choice. */
  minutes: number
  /** The share of the points that passes. */
  passShare: number
  parts: { choose: number; taskIds: string[] }[]
}
export interface SchoolCourseMap extends SchoolCourse {
  folders: Record<WholeCourseKey, SchoolFolder[]>
  papers?: SchoolPaper[]
}
/** One requirement of an official document in own words. Without a goal the reason says why it is not in the course. */
export interface CourseRequirement {
  id: string; document: string; page: number; level: string; requirement: string; goalIds: string[]; reason?: string
}
export interface CourseRequirements {
  schemaVersion: 1; subject: string
  documents: Record<string, { title: string; url?: string; file?: string }>
  requirements: CourseRequirement[]
}
/** Where a goal or closing task is taught, in whichever of the canonical courses. */
export interface GoalPlace { subject: string; block: SchoolBlock }

/** What is open, by name. The report shows it to people, so it holds titles and no digests. */
export interface OpenPoint { code: string; title?: string; items?: string[]; autoPilot?: boolean }
export interface WholeCourseResult {
  course: WholeCourseKey
  blocks: number
  awardedBlocks: number
  goals: number
  requirements: number
  folders: number
  /** The seams, the whole route and the final paper, each with and without AutoPilot. */
  walks: number
  /** The six conditions of M8 beside M7 for all goals. */
  map: Record<CourseMapCondition, OpenPoint[]>
  mapStands: boolean
  /** What M9 needs beside M8. */
  learning: Record<LearningCondition, OpenPoint[]>
  learningHolds: boolean
  /** What a record of the course binds, by criterion and part. The report leaves it out. */
  digests: CourseDigests
}
export interface CourseDigests {
  requirements: string | null
  map: string
  papers: Record<string, string>
  walk: Record<string, string>
}

type Goal = BlockGoal
type GoalEntry = Extract<CompositionViewNode, { goalId: string }>
const goalEntries = (nodes: CompositionViewNode[]): GoalEntry[] => nodes.flatMap(node =>
  node.kind === 'structure' ? goalEntries(node.children) : 'goalId' in node ? [node as GoalEntry] : [])
const asks = (text: string | undefined) => !!text?.trim().endsWith('?')
const names = (points: OpenPoint[], code: string, items: string[]) => { if (items.length) points.push({ code, items }) }

/**
 * The parts a learner walks through beside the blocks: the seams between the terms and the final paper. The extensions
 * without a fixed half-year (`frei`) follow Q3: the coach offers them there, and Q4 with its papers comes last.
 */
export const routePart = 'route'
export const finalPart = 'exam'
export function walkParts(blocks: SchoolBlock[]): string[] {
  const present = terms.filter(term => blocks.some(block => block.term === term))
  return [routePart, ...present.slice(1).map((term, index) => `${present[index]}-${term}`), finalPart]
}

/** What a learner sees of the course: titles, big questions, places and order, and the requirements behind the arrows. */
function mapDigest(view: CompositionView, course: SchoolCourseMap, key: WholeCourseKey, blocks: SchoolBlock[], goals: Map<string, Goal>) {
  const node = (entry: CompositionViewNode): unknown => {
    if (entry.kind === 'structure') {
      return { id: entry.id, label: entry.label, labelEn: entry.labelEn ?? null, after: entry.childOrder?.after ?? null,
        children: entry.children.map(node) }
    }
    if (entry.kind === 'landscapeEntry') return entry
    // A preparation belongs to the map of the course that teaches it.
    if (entry.projectionRole === 'prerequisiteOnly') return { preparation: entry.goalId }
    const goal = goals.get(entry.goalId)
    return { goal: entry.goalId, label: entry.displayLabel ?? null, title: goal?.title ?? null, titleEn: goal?.titleEn ?? null,
      requires: [...(goal?.requires ?? [])].sort() }
  }
  const question = (item: { id: string; question: string; questionEn?: string }) => [item.id, item.question, item.questionEn ?? null]
  return digest({ tree: view.rootNodes.map(node), questions: [...course.folders[key], ...blocks].map(question) })
}

/** The other children of a folder that its last building block builds on, directly or through other goals. */
export function connectedChildren(folder: SchoolFolder, folders: Map<string, SchoolFolder>, blocks: Map<string, SchoolBlock>,
  tasks: Map<string, Goal | undefined>, goals: Map<string, Goal>) {
  const within = (id: string): string[] => folders.has(id) ? folders.get(id)!.children.flatMap(within) : [id]
  const last = blocks.get(folder.closingBlockId)
  const needed = new Set<string>()
  const todo = last ? [...last.goalIds, ...(tasks.get(last.id) ? [tasks.get(last.id)!.id] : [])] : []
  while (todo.length) {
    for (const id of goals.get(todo.pop()!)?.requires ?? []) if (!needed.has(id)) { needed.add(id); todo.push(id) }
  }
  const others = folder.children.filter(id => !within(id).includes(folder.closingBlockId))
  return { others, connected: others.filter(id => within(id).some(blockId => blocks.get(blockId)?.goalIds.some(goalId => needed.has(goalId)))) }
}

/** Blocks that need each other in a circle, or lie between two circles. */
function circles(edges: Map<string, Set<string>>) {
  const left = new Map([...edges].map(([id, needs]) => [id, new Set([...needs].filter(need => edges.has(need)))]))
  for (let changed = true; changed;) {
    changed = false
    const needed = new Set([...left.values()].flatMap(needs => [...needs]))
    for (const [id, needs] of left) {
      if (needs.size && needed.has(id)) continue
      left.delete(id)
      for (const other of left.values()) other.delete(id)
      changed = true
    }
  }
  return new Set(left.keys())
}

/**
 * What the backend offers only on an explicit choice: everything below a catalog group with `release.kind: offer`
 * (`LearnerService.resolveGlobalAssessmentFocus`). A paper of the course stands outside such a group. Those of Politics
 * and Economics stood in one until 1 January 2027, and nothing was on offer after the last block of Q3.
 */
function offeredOnlyOnChoice(catalog: SkillLandscape) {
  const groups = new Map(catalog.goals.map(goal => [goal.id, goal]))
  const found = new Set<string>()
  const todo = catalog.goals.filter(goal => (goal as { release?: { kind?: string } }).release?.kind?.toLowerCase() === 'offer').map(goal => goal.id)
  while (todo.length) {
    const id = todo.pop()!
    if (found.has(id)) continue
    found.add(id)
    todo.push(...groups.get(id)?.contains ?? [])
  }
  return found
}

export function evaluateWholeCourse(key: WholeCourseKey, input: {
  course: SchoolCourseMap
  /** The goals of the subject. */
  catalog: SkillLandscape
  /** The goals of every canonical subject. */
  goals: Map<string, BlockGoal>
  /** The view of this course: its stage without the others. */
  view: CompositionView
  /** The evaluated blocks of the subject. */
  results: SchoolBlockResult[]
  /** Every goal and closing task of the canonical courses. A block that this course shares has its place here. */
  places: Map<string, GoalPlace>
  /** Goals that a block of another course teaches by goals of its own (`replacesGoalIds`). */
  taughtElsewhere?: ReadonlySet<string>
  /** Goals of any landscape that need no place, such as the opening of a subject. */
  needsNoPlace: (goalId: string) => boolean
  requirements: CourseRequirements | null
  records: EvidenceRecord[]
  readEvidence: (file: string) => Buffer | null
}): WholeCourseResult {
  const { course, places, goals } = input
  const ownGoals = input.catalog.goals as Goal[]
  const blocks = course.blocks.filter(block => wholeCourseLevels[key].includes(block.level))
  const byId = new Map(course.blocks.map(block => [block.id, block]))
  // The closing task of a shared block stands in the catalog of the subject that owns it.
  const sharedTask = (id: string) => goals.get(input.results.find(result => result.unitId === id)?.taskId ?? '')
  const tasks = new Map(blocks.map(block => [block.id, block.from ? sharedTask(block.id) : closingTask(block, ownGoals)]))
  const own = new Set(blocks.flatMap(block => block.goalIds))
  const results = input.results.filter(result => wholeCourseLevels[key].includes(result.level))
  const title = (id: string) => goals.get(id)?.title ?? id
  const map = Object.fromEntries(courseMapConditions.map(condition => [condition, [] as OpenPoint[]])) as WholeCourseResult['map']
  const learning = Object.fromEntries(learningConditions.map(condition => [condition, [] as OpenPoint[]])) as WholeCourseResult['learning']

  // 1. Every requirement of the standards is in the course or has a reason, and every goal has exactly one place.
  const wanted = input.requirements?.requirements.filter(item => requirementLevels[key].includes(item.level)) ?? []
  const core = new Set(blocks.filter(block => coreLevels[key].includes(block.level)).flatMap(block => block.goalIds))
  if (!wanted.length) map.complete.push({ code: 'noRequirements' })
  const label = (item: CourseRequirement) => item.requirement
  names(map.complete, 'unknownGoal', wanted.filter(item => item.goalIds.some(id => !places.has(id))).map(label))
  names(map.complete, 'notCovered', wanted.filter(item => !item.reason?.trim() && !item.goalIds.some(id => core.has(id))).map(label))
  const counted = new Map<string, number>()
  for (const id of course.blocks.flatMap(block => block.goalIds)) counted.set(id, (counted.get(id) ?? 0) + 1)
  names(map.complete, 'twoPlaces', [...own].filter(id => counted.get(id)! > 1).map(title))
  names(map.complete, 'withoutPlace', ownGoals.map(goal => goal.id)
    .filter(id => !places.has(id) && !input.taughtElsewhere?.has(id) && !input.needsNoPlace(id)).map(title))

  // 2. A building block has one idea, one to eight goals and a closing task of its own that examines exactly these.
  const failing = (test: (block: SchoolBlock) => boolean) => blocks.filter(test).map(block => block.title)
  names(map.buildingBlocks, 'noIdea', failing(block => !block.idea?.trim()))
  names(map.buildingBlocks, 'noQuestion', failing(block => !asks(block.question) || !asks(block.questionEn)))
  names(map.buildingBlocks, 'goalCount', failing(block => !block.goalIds.length || block.goalIds.length > 8))
  names(map.buildingBlocks, 'noClosingTask', failing(block => !tasks.get(block.id)))
  names(map.buildingBlocks, 'taskNotReady', failing(block => !!tasks.get(block.id)
    && concreteExamReadinessIssues(tasks.get(block.id) as never).length > 0))

  // 3. A folder has a bigger question of its own and ends with a building block that connects the others.
  const folders = new Map(course.folders[key].map(folder => [folder.id, folder]))
  names(map.folders, 'noQuestion', [...folders.values()].filter(folder => !asks(folder.question)).map(folder => folder.title))
  names(map.folders, 'noEnglishQuestion', [...folders.values()].filter(folder => !asks(folder.questionEn) || !folder.titleEn?.trim()).map(folder => folder.title))
  const childTitle = (id: string) => folders.get(id)?.title ?? byId.get(id)?.title ?? id
  for (const folder of folders.values()) {
    const { others, connected } = connectedChildren(folder, folders, byId, tasks, goals)
    if (!others.length || connected.length < Math.min(2, others.length)) {
      map.folders.push({ code: 'notConnected', title: folder.title, items: others.filter(id => !connected.includes(id)).map(childTitle) })
    }
  }

  // 4. Nothing is needed before it is taught, also not from another subject or from a higher course.
  const edges = new Map<string, Set<string>>()
  for (const { block } of places.values()) edges.set(block.id, new Set())
  for (const [id, place] of places) {
    for (const need of goals.get(id)?.requires ?? []) {
      const other = places.get(need)?.block.id
      if (other && other !== place.block.id) edges.get(place.block.id)!.add(other)
    }
  }
  const later: string[] = [], higher: string[] = [], homeless: string[] = []
  for (const block of blocks) {
    const members = [...block.goalIds, ...(tasks.get(block.id) ? [tasks.get(block.id)!.id] : [])]
    for (const need of new Set(members.flatMap(id => goals.get(id)?.requires ?? []))) {
      if (members.includes(need)) continue
      const place = places.get(need)
      if (!place) { if (!input.needsNoPlace(need)) homeless.push(`${block.title}: ${title(need)}`); continue }
      const what = `${block.title}: ${place.block.title}${place.subject === course.subject ? '' : ` (${place.subject})`}`
      if (courseRank[place.block.level] > courseRank[block.level]) higher.push(what)
      else if (terms.indexOf(place.block.term) > terms.indexOf(block.term)) later.push(what)
    }
  }
  names(map.order, 'neededLater', [...new Set(later)])
  names(map.order, 'higherCourse', [...new Set(higher)])
  names(map.order, 'needsUnplaced', [...new Set(homeless)])
  const inCircle = circles(edges)
  names(map.order, 'circle', failing(block => inCircle.has(block.id)))
  const placed = new Set<string>(), early: string[] = []
  for (const entry of goalEntries(input.view.rootNodes)) {
    if ((goals.get(entry.goalId)?.requires ?? []).some(id => !placed.has(id))) early.push(title(entry.goalId))
    placed.add(entry.goalId)
  }
  names(map.order, 'beforePrerequisite', early)
  names(map.order, 'notOnMap', failing(block => block.goalIds.some(id => !placed.has(id))))

  // 5 and 6, and the comparison of condition 1: recorded readings, bound to what they looked at.
  const papers = (course.papers ?? []).filter(paper => paper.course === key)
  const block = (item: SchoolBlock) => ({ id: item.id, title: item.title, titleEn: item.titleEn,
    goals: [...item.goalIds, ...(tasks.get(item.id) ? [tasks.get(item.id)!.id] : [])]
      .map(id => ({ id, title: goals.get(id)?.title ?? null, titleEn: goals.get(id)?.titleEn ?? null, requires: [...(goals.get(id)?.requires ?? [])].sort() })) })
  const paperDigest = (paper: SchoolPaper) => digest({ paper, tasks: paper.parts.flatMap(part => part.taskIds)
    .map(id => ({ id, title: title(id), titleEn: goals.get(id)?.titleEn ?? null, examData: goals.get(id)?.examData ?? null })) })
  const mapSha256 = mapDigest(input.view, course, key, blocks, goals)
  const paperDigests = Object.fromEntries(papers.map(paper => [paper.id, paperDigest(paper)]))
  const seam = (part: string) => {
    if (part === finalPart) return digest({ blocks: [], papers: Object.values(paperDigests) })
    return digest({ blocks: part.split('-').map(term => blocks.filter(item => item.term === term).map(block)) })
  }
  const digests: CourseDigests = {
    requirements: wanted.length ? digest(wanted) : null, map: mapSha256, papers: paperDigests,
    walk: Object.fromEntries(walkParts(blocks).map(part => [part, part === routePart ? mapSha256 : seam(part)])),
  }
  const records = input.records.filter(record => record.unitId === key)
  const check = (criterion: EvidenceRecord['criterion'], contentSha256: string, part?: string, autoPilot?: boolean) =>
    recorded(records.filter(record => record.criterion === criterion && record.part === part), { contentSha256 },
      input.readEvidence, [autoPilot]).findings
  /** A missing record is said as such; one that no longer holds says why. */
  const said = (findings: Finding[], missing: string) => [...new Set(findings.map(finding => finding.code === 'noRecord' ? missing : finding.code))]
  if (digests.requirements) for (const code of said(check('requirements', digests.requirements), 'notCompared')) map.complete.push({ code })
  for (const condition of ['readable', 'whole'] as const) {
    for (const code of said(check(condition, mapSha256), 'notRead')) map[condition].push({ code })
  }

  // M9: the blocks, complete examinations, and the way through the whole course in chat.
  const awarded = results.filter(result => result.awardedM9).length
  if (awarded < blocks.length) learning.buildingBlocks.push({ code: 'blocksOpen' })
  if (!papers.length) learning.papers.push({ code: 'noPaper' })
  const onlyOnChoice = offeredOnlyOnChoice(input.catalog)
  for (const paper of papers) {
    const miss = (code: string, items: string[]) => { if (items.length) learning.papers.push({ code, title: paper.title, items }) }
    const listed = paper.parts.flatMap(part => part.taskIds)
    const points = (id: string) => goals.get(id)?.examData?.scoring?.maxPoints
    miss('taskNotReady', listed.filter(id => !goals.get(id) || concreteExamReadinessIssues(goals.get(id) as never).length > 0).map(title))
    miss('taskNotInCourse', listed.filter(id => !placed.has(id)).map(title))
    miss('onlyOnChoice', listed.filter(id => onlyOnChoice.has(id)).map(title))
    const allowed = (id: string) => {
      const place = places.get(id)
      return !place || place.subject !== course.subject || place.block.level === 'I' || coreLevels[key].includes(place.block.level)
    }
    miss('needsExtension', listed.filter(id => [...(goals.get(id)?.requires ?? []), ...(goals.get(id)?.examData?.coveredGoalIds ?? [])]
      .some(need => !allowed(need))).map(title))
    const sound = paper.minutes > 0 && paper.passShare > 0 && paper.passShare <= 0.85 && new Set(listed).size === listed.length
      && paper.parts.every(part => part.choose >= 1 && part.choose <= part.taskIds.length && new Set(part.taskIds.map(points)).size === 1)
    if (!sound) learning.papers.push({ code: 'unevenPaper', title: paper.title })
    for (const code of said(check('paper', paperDigests[paper.id], paper.id), 'paperNotRead')) learning.papers.push({ code, title: paper.title })
  }
  for (const autoPilot of [false, true]) {
    const open = walkParts(blocks).filter(part => check('walk', digests.walk[part], part, autoPilot).length)
    if (open.length) learning.walk.push({ code: 'notWalked', autoPilot, items: open })
  }
  const none = (conditions: Record<string, OpenPoint[]>) => Object.values(conditions).every(points => !points.length)
  return { course: key, blocks: blocks.length, awardedBlocks: awarded, goals: own.size, requirements: wanted.length, folders: folders.size,
    walks: 2 * walkParts(blocks).length,
    map, mapStands: none(map), learning, learningHolds: none(learning), digests }
}
