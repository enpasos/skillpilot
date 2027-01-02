// SPDX-License-Identifier: Apache-2.0
/**
 * Reads a course as a book. A part is a grade, a half-year or a part of the course. It holds folders with their big question
 * and building blocks with their question, their goals and their closing task.
 *
 * The book of a school subject is its shared course without a federal state. The view of the advanced course contains every
 * goal of the other two courses, so it gives the order. A course outside the school is cut in its own landscape.
 *
 * The book says nothing that stands elsewhere: titles, questions and tasks come from the course, goals and pictures from
 * the landscape, comics from the comic index, the federal states from their own views.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { COMICS } from '../../src/generated/comicIndex'
import type { PageKind, Words } from '../../src/utils/goalBook'
import { goalBookLinkMarksSolution } from '../../src/utils/goalBookLinks'
import { goalBookDefinitionByLandscapeId } from '../../src/utils/goalBookPublicationRegistry'
import { curatedImageStatus, englishImageApproved } from '../../src/utils/resourceLinkLanguage'
import { unitCourses } from '../lib/unitCourses'

/** The school subjects with a shared course, each with the view of its advanced course. */
const SCHOOL_COURSES = {
  mathematik: 'de-de-lk', physik: 'de-de-gym-physics-lk', chemie: 'de-de-gym-chemistry-lk', biologie: 'de-de-gym-biology-lk',
  wirtschaft: 'de-de-gym-economics-lk', 'politik-und-wirtschaft': 'de-de-gym-politics-economics-lk',
} as const
export type SchoolCourse = keyof typeof SCHOOL_COURSES
export const SCHOOL_COURSE_NAMES = Object.keys(SCHOOL_COURSES) as SchoolCourse[]

type Link = {
  type?: string; resourceType?: string; role?: string; title?: string; titleEn?: string; url: string; urlEn?: string; altText?: string; altTextEn?: string
  reviewStatus?: string; reviewStatusEn?: string; provider?: string; license?: string; sections?: string[]
}
/** What the landscape says about a goal, as far as the book needs it. */
export type Goal = {
  id: string; title: string; titleEn?: string; description: string; descriptionEn?: string
  nodeKind?: string; semanticKind?: string; sourceRef?: string; requires?: string[]; contains?: (string | { goalId?: string; id?: string })[]
  learningUnit?: { promise: string; promiseEn?: string }; resourceLinks?: Link[]; extendedData?: { applicabilityMappingInheritance?: string }
  examData?: { reviewStatus: string; scoring?: { maxPoints: number; passingPoints: number }; taskContent?: string; taskContentEn?: string }
}
type Landscape = { landscapeId: string; goals: Goal[] }
type ViewNode = { kind: 'structure' | 'goalEntry' | 'canonicalSubtree'; id?: string; label?: string; labelEn?: string; goalId?: string; projectionRole?: string; children?: ViewNode[] }
type CourseBlock = { id: string; from?: string; title: string; titleEn: string; question: string; questionEn: string; idea: string; level: 'I' | 'E' | 'G' | 'L' | 'X' }
type Folder = { id: string; question: string; questionEn: string; children: (string | Folder)[] }
type Paper = { id: string; course: 'seki' | 'gk' | 'lk'; title: string; titleEn: string; minutes: number; passShare: number; parts: { choose: number; taskIds: string[] }[] }
type Course = { blocks: CourseBlock[]; folders: Record<string, Folder[]>; papers: Paper[]; practice: { term: string; kind: string; taskIds: string[] }[] }

export type BookGoal = {
  id: string; title: Words; text: Words
  picture?: { de: string; en?: string; alt: Words }
  comic?: { title: Words; path: Words; sheet: Words }
  lectures?: { title: Words; url: string; from: string; licence: string; passages: { at: string; url: string }[] }[]
  requires: string[]
  /** The federal states whose curriculum has this goal, as `DE-BY`. Without any, the national standards may ask for it. */
  lands: string[]
  standard?: string
}
export type BookTask = { id: string; title: Words; intro: Words; text: Words; points: number; pass: number }
export type BookBlock = {
  id: string; kind?: PageKind; number?: string; title: Words; question?: Words; idea?: Words
  /** Only for the advanced course, or an extension of both. */
  level?: 'lk' | 'x'
  goals: BookGoal[]; tasks: BookTask[]
  /** An examination paper: its time and how many of its tasks are chosen. */
  paper?: { minutes: number; choose: number; passShare: number }
}
export type BookSection = { id: string; title?: Words; question?: Words; path?: Words[]; blocks: BookBlock[] }
export type BookPart = { id: string; short: Words; title: Words; question?: Words; stage?: 'SekI' | 'SekII'; sections: BookSection[] }
export type Book = { bookId: string; landscapeId: string; school?: SchoolCourse; parts: BookPart[] }

const json = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T
const fail = (message: string): never => { throw new Error(`Learning goal book: ${message}`) }
/** A text that exists in German only stays German in the English book, which says so. */
export const germanOnly = new Set<string>()
const words = (de: string | undefined, en: string | undefined, what: string): Words => {
  if (!de?.trim()) return fail(`${what} has no German text`)
  if (!en?.trim()) germanOnly.add(what)
  return { de: de.trim(), en: en?.trim() || de.trim() }
}
const childIds = (goal: Goal) => (goal.contains ?? []).map(child => (typeof child === 'string' ? child : child.goalId ?? child.id ?? '').split(':').at(-1)!)

export type GoalIndex = ReadonlyMap<string, { landscapeId: string; path: string; goal: Goal }>
/** Every goal of the school landscapes and of the courses outside the school. */
export function readGoals(root: string): GoalIndex {
  const folder = 'curricula/DE/Gymnasium/canonical', goals = new Map<string, { landscapeId: string; path: string; goal: Goal }>()
  const paths = [...readdirSync(join(root, folder)).filter(name => name.endsWith('.json')).sort().map(name => `${folder}/${name}`), ...unitCourses.map(({ directory, catalog }) => `${directory}/${catalog}`)]
  for (const path of paths) {
    const landscape = json<Landscape>(join(root, path))
    for (const goal of landscape.goals ?? []) goals.set(goal.id, { landscapeId: landscape.landscapeId, path, goal })
  }
  return goals
}

/** The goals of a view that its course aims at, with every goal below a canonical folder. */
const targetsOf = (nodes: readonly ViewNode[], goals: GoalIndex, into: Set<string>) => {
  const below = (id: string, seen = new Set<string>()) => {
    const goal = goals.get(id)?.goal
    if (!goal || seen.has(id)) return
    seen.add(id)
    if (!goal.contains?.length) into.add(id)
    childIds(goal).forEach(child => below(child, seen))
  }
  for (const node of nodes) {
    if (node.projectionRole === 'prerequisiteOnly') continue
    if (node.goalId) below(node.goalId)
    targetsOf(node.children ?? [], goals, into)
  }
}

/** Every course file by its subject, because the course of Politik und Wirtschaft takes whole blocks from another one. */
const courseFile = (root: string, subject: string) => json<Course>(join(root, `scripts/config/canonical-course-${subject}.json`))
/** A subject and those that share blocks with it. */
export const relativesOf = (root: string, subject: SchoolCourse): SchoolCourse[] => {
  const takes = (from: string, by: string) => courseFile(root, by).blocks.some(block => block.from === from)
  return SCHOOL_COURSE_NAMES.filter(other => other === subject || takes(other, subject) || takes(subject, other))
}

/** Which federal states have a goal in their curriculum: those whose own views aim at it, in any of the subjects that share it. */
export const readLands = (root: string, subjects: readonly string[], goals: GoalIndex): ReadonlyMap<string, string[]> => {
  const lands = new Map<string, Set<string>>()
  for (const subject of subjects) {
    const folder = join(root, 'curricula/DE/Gymnasium/composition-views', subject)
    for (const file of readdirSync(folder).filter(name => name.endsWith('.view.json') && !name.startsWith('de-de-')).sort()) {
      const view = json<{ scope: { jurisdiction?: string }; rootNodes: ViewNode[] }>(join(folder, file)), land = view.scope.jurisdiction
      if (!land) continue
      const targets = new Set<string>()
      targetsOf(view.rootNodes, goals, targets)
      for (const id of targets) lands.set(id, (lands.get(id) ?? new Set()).add(land))
    }
  }
  return new Map([...lands].map(([id, found]) => [id, [...found].sort()]))
}

/** A picture that the Cockpit and the coach show as well. Its English file needs its own approval. */
const isPicture = (link: Link) => (link.type === 'goal-visualization' || link.resourceType === 'goal-visualization') && curatedImageStatus(link.reviewStatus)
export const pictureOf = (goal: Goal): BookGoal['picture'] => {
  const pictures = (goal.resourceLinks ?? []).filter(isPicture), link = pictures.find(({ role }) => role === 'primary') ?? pictures[0]
  return link && { de: link.url, ...englishImageApproved(link) ? { en: link.urlEn } : {},
    alt: words(link.altText, link.altTextEn ?? link.altText, `the picture of ${goal.id}`) }
}
const comicOf = (goalId: string): BookGoal['comic'] => {
  const comic = COMICS.find(entry => entry.goalId === goalId)
  if (!comic) return undefined
  const page = (language: 'de' | 'en') => comic.pages[language] ?? comic.pages[comic.firstLanguage]
  const both = (pick: (entry: ReturnType<typeof page>) => string): Words => ({ de: pick(page('de')), en: pick(page('en')) })
  return { title: both(({ title }) => title), path: both(({ path }) => path), sheet: both(({ pdfPath }) => pdfPath) }
}
/**
 * The lectures of somebody else that explain a goal (`concept`), or what closes a course (`practice`). Every passage leads
 * to its minute. The book never leads to solutions, because the coach uses them to check a learner.
 */
const lecturesOf = (goal: Goal, type: 'concept' | 'practice'): BookGoal['lectures'] => {
  const links = (goal.resourceLinks ?? []).filter(link => link.type === type && link.provider && link.provider !== 'SkillPilot' && !goalBookLinkMarksSolution(`${link.title}`, link.url)), found = new Map<string, NonNullable<BookGoal['lectures']>[number]>()
  for (const link of links.filter(({ resourceType, sections }) => resourceType === 'webpage' && sections?.length)) {
    const name = (title: string | undefined) => title?.replace(/ · (?:Vorlesungsseite|lecture page)$/u, '')
    if (!found.has(link.url)) found.set(link.url, { title: words(name(link.title), name(link.titleEn ?? link.title), `a lecture of ${goal.id}`), url: link.url, from: link.provider!, licence: link.license ?? fail(`${link.url} names no licence`), passages: [] })
    const video = links.find(other => other.resourceType === 'video' && other.sections?.[0] === link.sections![0] && other.title?.startsWith(name(link.title)!))
    if (video) found.get(link.url)!.passages.push({ at: link.sections![0].replace(/\.\d+.*$/u, ''), url: video.url })
  }
  return found.size ? [...found.values()] : undefined
}

/** Makes the goals and tasks of one book. Each stands in it once. */
const entriesOf = (goals: GoalIndex, lands: ReadonlyMap<string, string[]>) => {
  const placed = new Set<string>(), take = (id: string) => {
    if (placed.has(id)) fail(`${id} stands in the book twice`)
    placed.add(id)
    return goals.get(id)?.goal ?? fail(`${id} is unknown`)
  }
  const goalOf = (id: string): BookGoal => {
    const goal = take(id), picture = pictureOf(goal), comic = comicOf(id), lectures = lecturesOf(goal, 'concept')
    return { id, title: words(goal.title, goal.titleEn, `goal ${id}`), text: words(goal.description, goal.descriptionEn, `goal ${id}`),
      ...picture ? { picture } : {}, ...comic ? { comic } : {}, ...lectures ? { lectures } : {}, requires: [...goal.requires ?? []], lands: lands.get(id) ?? [],
      ...!lands.has(id) && goal.sourceRef?.startsWith('Bildungsstandards') ? { standard: goal.sourceRef } : {} }
  }
  const taskOf = (id: string): BookTask => {
    const goal = take(id), exam = goal.examData
    if (exam?.reviewStatus !== 'released' || !exam.scoring) return fail(`task ${id} is not released`)
    if (goal.resourceLinks?.some(({ type }) => type === 'assessment-material')) fail(`task ${id} needs a picture that the book does not show`)
    return { id, title: words(goal.title, goal.titleEn, `task ${id}`), intro: words(goal.description, goal.descriptionEn, `task ${id}`),
      text: words(exam.taskContent, exam.taskContentEn, `task ${id}`), points: exam.scoring.maxPoints, pass: exam.scoring.passingPoints }
  }
  /** The opening of a course or a folder shows what it is good for. It teaches nothing and asks for nothing. */
  const openingOf = (id: string): BookBlock => { const goal = goalOf(id); return { id, kind: 'opening', title: goal.title, goals: [goal], tasks: [] } }
  return { placed, goalOf, taskOf, openingOf }
}

/** The names in an address of what has no ID of its own. */
const PAPER_IDS = { seki: 'klasse-10', gk: 'abitur-gk', lk: 'abitur-lk' } as const, REVIEW = 'unbekannte-probleme', SINGLE_LANDS = 'einzelne-laender'
const GRADE = /^Klasse (\d+)$/u, HALF_YEAR = /^(?:Halbjahr )?([EQ]\d)\b/u
const partName = (node: ViewNode): { id: string; short: Words } => {
  const grade = GRADE.exec(node.label!)?.[1], half = HALF_YEAR.exec(node.label!)?.[1]
  return grade ? { id: grade, short: { de: grade, en: grade } } : half ? { id: half, short: { de: half, en: half } }
    : node.label!.startsWith('Erweiterungen') ? { id: 'X', short: { de: 'Mehr', en: 'More' } } : fail(`the section ${node.label} is no grade and no half-year`)
}

function readSchoolCourse(root: string, subject: SchoolCourse, goals: GoalIndex): Book {
  const view = json<{ landscapeId: string; rootNodes: ViewNode[] }>(join(root, 'curricula/DE/Gymnasium/composition-views', subject, `${SCHOOL_COURSES[subject]}.view.json`))
  const course = courseFile(root, subject), { placed, goalOf, taskOf, openingOf } = entriesOf(goals, readLands(root, relativesOf(root, subject), goals))
  const others = new Map<string, Map<string, CourseBlock>>()
  const blocks = new Map(course.blocks.map(block => {
    if (!block.from) return [block.id, block] as const
    if (!others.has(block.from)) others.set(block.from, new Map(courseFile(root, block.from).blocks.map(own => [own.id, own])))
    return [block.id, { ...others.get(block.from)!.get(block.id) ?? fail(`${block.from} has no block ${block.id}`), level: block.level }] as const
  }))
  const folders = new Map<string, Folder>()
  const readFolder = (folder: string | Folder) => {
    if (typeof folder === 'string') return
    folders.set(folder.id, folder)
    folder.children.forEach(readFolder)
  }
  Object.values(course.folders).flat().forEach(readFolder)

  const kindOf = (id: string) => { const goal = goals.get(id)?.goal; return goal?.examData ? 'task' : goal?.nodeKind === 'memory' ? 'cards' : goal?.semanticKind === 'orientation' ? 'opening' : goal && 'goal' }
  const isTarget = (node: ViewNode, kind: ReturnType<typeof kindOf>) => node.kind === 'goalEntry' && node.projectionRole !== 'prerequisiteOnly' && kindOf(node.goalId!) === kind
  /** An opening without a picture is written for the coach. It names nothing that a reader could look forward to. */
  const isOpening = (node: ViewNode) => isTarget(node, 'opening') && Boolean(pictureOf(goals.get(node.goalId!)!.goal))

  const readPart = (node: ViewNode, stage: BookPart['stage'], openings: BookBlock[]): BookPart => {
    const { id: partId, short } = partName(node), sections: BookSection[] = openings.length ? [{ id: openings[0].id, blocks: openings }] : []
    let count = 0
    const number = () => `${partId === 'X' ? 'M' : partId}.${++count}`
    const blockOf = (entry: ViewNode): BookBlock => {
      const block = blocks.get(entry.id!)!, entries = entry.children ?? []
      return { id: block.id, number: number(), title: words(block.title, block.titleEn, `block ${block.id}`), question: words(block.question, block.questionEn, `block ${block.id}`),
        idea: { de: block.idea.trim(), en: '' }, ...block.level === 'L' ? { level: 'lk' as const } : block.level === 'X' ? { level: 'x' as const } : {},
        goals: entries.filter(child => isTarget(child, 'goal')).map(({ goalId }) => goalOf(goalId!)),
        tasks: entries.filter(child => isTarget(child, 'task')).map(({ goalId }) => taskOf(goalId!)) }
    }
    const read = (entries: readonly ViewNode[], around: Words[], folder?: { id: string; title: Words; question?: Words }) => {
      // Blocks without a folder follow the opening of the course in the same row.
      let open: BookSection | undefined = folder ? undefined : sections.at(-1)
      const add = (block: BookBlock) => {
        if (!open) sections.push(open = folder ? { ...folder, ...around.length ? { path: around } : {}, blocks: [] } : { id: block.id, blocks: [] })
        open.blocks.push(block)
      }
      for (const entry of entries) {
        if (isOpening(entry)) { add(openingOf(entry.goalId!)); continue }
        if (entry.kind !== 'structure') continue
        if (blocks.has(entry.id!)) { add(blockOf(entry)); continue }
        open = undefined
        const known = folders.get(entry.id!), title = words(entry.label, entry.labelEn, `section ${entry.id}`)
        read(entry.children ?? [], folder ? [...around, folder.title] : around,
          { id: entry.id!, title, ...known ? { question: words(known.question, known.questionEn, `folder ${known.id}`) } : {} })
      }
    }
    read(node.children ?? [], [])
    for (const paper of course.papers.filter(({ course: of }) => of === 'seki' && partId === '10')) sections.push({ id: PAPER_IDS.seki, blocks: [paperOf(paper, number)] })
    return { id: partId, short, title: words(node.label, node.labelEn, `part ${partId}`), stage, sections }
  }
  const paperOf = (paper: Paper, number: () => string): BookBlock => ({
    id: PAPER_IDS[paper.course], kind: 'paper', number: number(), title: words(paper.title, paper.titleEn, `paper ${paper.id}`), goals: [], tasks: paper.parts[0].taskIds.map(taskOf),
    paper: { minutes: paper.minutes, choose: paper.parts[0].choose, passShare: paper.passShare },
  })

  const [lower, upper] = view.rootNodes.flatMap(node => node.kind === 'structure' ? node.children ?? [] : []).filter(({ kind }) => kind === 'structure')
  const parts: BookPart[] = []
  for (const [stage, node] of [['SekI', lower], ['SekII', upper]] as const) {
    let openings = (node.children ?? []).filter(isOpening).map(({ goalId }) => openingOf(goalId!))
    for (const child of node.children ?? []) {
      if (child.kind !== 'structure' || child.label === 'Lernkarten') continue
      if (!child.label!.startsWith('Q4')) { parts.push(readPart(child, stage, openings)); openings = []; continue }
      // The last half-year has nothing new: unknown problems and the papers of both courses.
      let count = 0
      const number = () => `Q4.${++count}`
      const review = [...new Set(course.practice.filter(({ term, kind }) => term === 'Q4' && kind === 'review').flatMap(({ taskIds }) => taskIds))]
      parts.push({ id: 'Q4', short: { de: 'Abitur', en: 'Abitur' }, title: words(child.label, child.labelEn, 'part Q4'), stage, sections: [{ id: 'Q4', blocks: [
        ...review.length ? [{ id: REVIEW, kind: 'review' as const, number: number(), title: { de: 'Unbekannte Probleme', en: 'Unfamiliar problems' }, goals: [], tasks: review.map(taskOf) }] : [],
        ...course.papers.filter(({ course: of }) => of !== 'seki').map(paper => paperOf(paper, number)),
      ] }] })
    }
  }
  // A goal that the course leaves out still has its place in the book.
  const single = [...readLands(root, [subject], goals).keys()].filter(id => kindOf(id) === 'goal' && !placed.has(id)).sort((a, b) => goals.get(a)!.goal.title.localeCompare(goals.get(b)!.goal.title, 'de'))
  if (single.length) {
    const more = parts.find(({ id }) => id === 'X') ?? fail(`${single.length} goals of ${subject} have no place`)
    more.sections.push({ id: SINGLE_LANDS, blocks: [{ id: SINGLE_LANDS, kind: 'states', title: { de: 'Lernziele einzelner Bundesländer', en: 'Learning goals of single federal states' }, goals: single.map(goalOf), tasks: [] }] })
  }
  // The extensions belong to the upper secondary, but the book ends with the Abitur.
  parts.sort((a, b) => Number(a.id === 'Q4') - Number(b.id === 'Q4'))
  return { bookId: bookIdOf(view.landscapeId), landscapeId: view.landscapeId, school: subject, parts }
}
const bookIdOf = (landscapeId: string) => goalBookDefinitionByLandscapeId(landscapeId)?.bookId ?? fail(`the course ${landscapeId} has no registered book`)

/** A course outside the school: its parts and its building blocks are the learning units of its landscape. */
function readUnitCourse(landscapeId: string, goals: GoalIndex): Book {
  const own = [...goals.values()].filter(entry => entry.landscapeId === landscapeId).map(({ goal }) => goal), { goalOf, taskOf, openingOf } = entriesOf(goals, new Map())
  const inside = new Set(own.flatMap(childIds)), top = own.find(goal => goal.contains?.length && !inside.has(goal.id)) ?? fail(`the course ${landscapeId} has no root`)
  const childrenOf = (goal: Goal) => childIds(goal).map(id => goals.get(id)?.goal ?? fail(`${id} is unknown`)), openingsOf = (goal: Goal) => childrenOf(goal).filter(({ semanticKind }) => semanticKind === 'orientation').map(({ id }) => openingOf(id))
  const nameOf = (goal: Goal) => words(goal.title, goal.titleEn, `unit ${goal.id}`), questionOf = (goal: Goal) => words(goal.learningUnit?.promise, goal.learningUnit?.promiseEn, `unit ${goal.id}`)
  const blockOf = (unit: Goal, number: string): BookBlock => {
    const children = childrenOf(unit)
    return { id: unit.id, number, title: nameOf(unit), question: questionOf(unit),
      goals: children.filter(({ examData, nodeKind }) => !examData && nodeKind !== 'memory').map(({ id }) => goalOf(id)), tasks: children.filter(({ examData }) => examData).map(({ id }) => taskOf(id)) }
  }
  const openings = openingsOf(top), closing = lecturesOf(top, 'practice')
  if (openings[0] && closing) openings[0].goals[0].lectures = closing
  const parts = childrenOf(top).filter(goal => goal.contains?.length).map((node): BookPart => {
    // A unit beside the parts is a part of its own: it refreshes what the course builds on.
    const units = childrenOf(node).filter(goal => goal.contains?.length), id = /^Teil ([IVX]+)\b/u.exec(node.title)?.[1] ?? (units.length ? fail(`the part ${node.title} has no number`) : '0')
    const blocks = [...openings.splice(0), ...openingsOf(node), ...units.length ? units.map((unit, index) => blockOf(unit, `${id}.${index + 1}`)) : [blockOf(node, id)]]
    return { id, short: id === '0' ? { de: 'Start', en: 'Start' } : { de: id, en: id }, title: nameOf(node), ...units.length ? { question: questionOf(node) } : {}, sections: [{ id: node.id, blocks }] }
  })
  return { bookId: bookIdOf(landscapeId), landscapeId, parts }
}

/** All books, in the order of the shelf: the school subjects, then the courses outside the school. */
export const readBooks = (root: string, goals: GoalIndex = readGoals(root)): Book[] => [
  ...SCHOOL_COURSE_NAMES.map(subject => readSchoolCourse(root, subject, goals)), ...unitCourses.map(({ landscapeId }) => readUnitCourse(landscapeId, goals))]

export const bookBlocks = (book: Book) => book.parts.flatMap(part => part.sections.flatMap(section => section.blocks.map(block => ({ part, section, block }))))
